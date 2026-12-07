import { findTerms, phases, shortKeyword, snapshot, windowStart } from './lexicon.js?v=evidence'
import { sentiments } from './sentiment.js'
import { isVideoLink, newestFirst, periods, withinPeriod } from './timeline.js'
import { evidenceSummaryText, hasPermalink, isUsageRecord, memePath, zhihuSearchUrl } from './evidence.js'

const select = selector => document.querySelector(selector)
const queryInput = select('#query')
const form = select('#lookup')
const results = select('#results')
const feedback = select('#feedback')
const dialog = select('#method')
const aiEnabled = select('#ai-enabled')
const recommendSentiment = select('#recommend-sentiment')
const updatePlatform = select('#update-platform')
const updateRange = select('#update-range')
const submissionDialog = select('#submission-dialog')
const submissionForm = select('#submission-form')
const popularOnly = select('#popular-only')
const more = select('#load-more')
let capabilities = {}
let currentLookup
let currentCatalog
let mode = 'lookup'
let activePhase = 'all'
let activeSentiment = 'all'
let offset = 0
let knownCards = new Set()
let lastUpdate
let latestUpdate
let currentTimeline
let visibleDates = 8

function element(tag, className, content) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (content) node.textContent = content
  return node
}

function button(label, onClick, className) {
  const node = element('button', className, label)
  node.type = 'button'
  node.addEventListener('click', onClick)
  return node
}

function badge(phase) {
  const variant = phase === 'retired' ? 'archive-badge' : ['archive', 'lead'].includes(phase) ? phase + '-badge' : phase
  const node = element('span', 'badge ' + variant, phases[phase].title)
  node.title = phases[phase].explanation
  return node
}

function sentimentBadge(sentiment) {
  return element('span', 'sentiment-chip ' + sentiment, sentiments[sentiment])
}

function badges(term) {
  const group = element('div', 'badges')
  group.append(badge(term.phase), sentimentBadge(term.sentiment))
  return group
}

function sourceLink(label, url) {
  const node = element('a', '', label)
  node.href = url
  node.target = '_blank'
  node.rel = 'noopener noreferrer'
  return node
}

function detail(title, text) {
  const node = element('div', 'detail')
  node.append(element('h3', '', title), element('p', '', text))
  return node
}

function sourceRow(item) {
  const row = element('div')
  row.append(
    element('div', 'source-meta', [item.when || item.date || '日期待核', item.type, item.source, isVideoLink(item.url) ? '视频' : ''].filter(Boolean).join(' · ')),
    sourceLink(item.title, item.url)
  )
  const summary = item.what || item.snippet || item.summary
  if (summary) row.append(element('p', '', summary))
  return row
}

function periodOptions(control) {
  for (const [days, title] of Object.entries(periods)) control.add(new Option(title, days))
}

function renderEvidence(sources) {
  const section = element('section', 'term-evidence')
  const toolbar = element('div', 'source-picker')
  const label = element('label', '', '用例时间')
  const wrapper = element('span', 'select-wrap')
  const range = element('select')
  range.setAttribute('aria-label', '用例时间')
  range.add(new Option('全部时间', 'all'))
  periodOptions(range)
  wrapper.append(range)
  label.append(wrapper)
  const rows = element('div')
  toolbar.append(label)
  section.append(element('h3', '', '出处与用例时间轴'), toolbar, rows)
  function render() {
    const ordered = [...sources].sort(newestFirst)
    const visible = range.value === 'all' ? ordered : ordered.filter(item => withinPeriod(item.when, Number(range.value)))
    rows.replaceChildren()
    if (!visible.length) {
      rows.append(element('p', 'reason', range.value === 'all' ? '暂无可核对的出处或用例。' : '这个时间段暂无带可用日期的出处或用例。'))
      return
    }
    for (const [title, sourceItems] of [
      ['出处与传播记录', visible.filter(item => isUsageRecord(item) && !isVideoLink(item.url))],
      ['相关视频', visible.filter(item => isUsageRecord(item) && isVideoLink(item.url))],
      ['榜单与背景资料', visible.filter(item => !isUsageRecord(item))]
    ]) {
      if (!sourceItems.length) continue
      const list = element('div', 'sources')
      list.append(...sourceItems.map(sourceRow))
      rows.append(element('h4', 'evidence-heading', title), list)
    }
  }
  range.addEventListener('change', render)
  render()
  return section
}

function renderTerm(term, signal, recommendation, keyword) {
  const article = element('article', 'result')
  const labels = badges(term)
  if (term.topic) labels.append(element('span', 'topic', term.topic))
  article.append(
    labels, element('h2', '', term.term),
    element('p', '', term.gloss), element('p', 'reason', term.phase === 'retired' ? phases.retired.explanation : term.reason)
  )
  const summary = element('p', 'source-meta evidence-summary', evidenceSummaryText(term.evidence))
  summary.title = '只统计可定位的用例和传播记录。年度榜单、词典释义和淡出报道单列。'
  article.append(summary)
  const notes = element('div', 'details')
  if (term.recommendation) notes.append(detail('为什么推荐', term.recommendation))
  if (term.tone) notes.append(detail('什么场合能用', term.tone))
  if (term.example) notes.append(detail('用法示例', term.example))
  if (notes.childElementCount) article.append(notes)
  article.append(renderEvidence(term.evidence))
  const actions = element('div', 'result-actions')
  if (recommendation) {
    const copied = element('span', 'copy-note')
    copied.setAttribute('aria-live', 'polite')
    actions.append(button('复制梗', async () => {
      try {
        await navigator.clipboard.writeText(term.term)
        copied.textContent = '已复制'
      } catch {
        copied.textContent = '可选中词条标题手动复制'
      }
    }, 'small-button'), copied)
  }
  if (term.term.length <= 40) addSearch(actions, term.term, signal, 'examples')
  if (hasPermalink(term)) {
    const page = element('a', 'small-button', '词条独立页')
    page.href = memePath(term.id)
    actions.append(page)
  }
  if (!recommendation) {
    actions.append(zhihuSearchLink(term.term))
    actions.append(bilibiliLink(keyword || term.term), button('分享这个梗', () => openShare(term.term, term.id), 'small-button'),
      button('投稿用例', () => openSubmission(term.term), 'small-button'))
  }
  if (actions.childElementCount) article.append(actions)
  return article
}

async function get(path, options) {
  const response = await fetch(path, options)
  if (!response.ok) throw new Error('request failed')
  return response.json()
}

function request(path, query, signal) {
  return get(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
    signal
  })
}

function bilibiliLink(query) {
  const url = new URL('https://search.bilibili.com/all')
  url.searchParams.set('keyword', query)
  return sourceLink('去 B 站搜', url.href)
}

function renderBilibili(query, signal, resultTitle) {
  const section = element('section', 'bilibili-results')
  const heading = element('div', 'bilibili-heading')
  heading.append(element('h3', '', 'B 站视频线索'), bilibiliLink(query))
  const status = element('p', 'reason', '可带上这次的查询，打开 B 站搜索。')
  status.setAttribute('role', 'status')
  const itemsList = element('div', 'sources')
  itemsList.hidden = true
  section.append(heading, status, itemsList)

  const keyword = shortKeyword(query)
  if (!keyword) return section
  status.textContent = '正在查找相关的 B 站公开视频…'
  request('/api/bilibili', keyword, signal).then(({ items, cached, indexed }) => {
    if (signal.aborted) return
    if (items.length) {
      resultTitle.textContent = '找到相关视频'
      const found = (indexed ? '从公开索引找到 ' : '找到 ') + items.length + ' 条 B 站视频。词库暂未整理这个梗的释义。'
      status.textContent = cached ? '展示已保存的 B 站视频。可以去 B 站查看更多。' : found
      itemsList.replaceChildren(...items.map(item => {
        const row = element('div')
        row.append(sourceLink(item.title, item.url))
        if (item.when) row.append(element('div', 'source-meta', item.when))
        return row
      }))
      itemsList.hidden = false
    } else {
      status.textContent = indexed ? '公开索引暂未返回相关视频。可以去 B 站看站内结果。' : '暂未找到可预览的公开视频。可以去 B 站再搜。'
    }
  }).catch(() => {
    if (!signal.aborted) status.textContent = '视频预览暂不可用，可以直接去 B 站搜。'
  })
  return section
}

function zhihuSearchLink(term) {
  const link = sourceLink('去知乎搜', zhihuSearchUrl(term))
  link.className = 'small-button'
  link.setAttribute('aria-label', '去知乎搜「' + term + '」（新标签页）')
  return link
}

function addSearch(container, query, signal, service) {
  const explain = service === 'resolve'
  const directSearch = () => sourceLink('打开微博搜索', 'https://s.weibo.com/weibo?q=' + encodeURIComponent(query))
  if (query.length > 40) return
  if (!capabilities.onlineSearch) {
    container.append(directSearch())
    return
  }
  const list = element('div', 'sources source-results')
  list.hidden = true
  const label = explain ? '查跨平台线索和释义' : '找更多出处与视频'
  const search = button(label, async () => {
    search.disabled = true
    list.hidden = false
    list.replaceChildren(element('p', '', '正在搜索公开来源…'))
    try {
      const { items, gloss } = await request('/api/' + service, query, signal)
      list.replaceChildren(element('p', '', items.length
        ? '近 90 天的公开索引结果。部分页面日期是更新时间，请点开原页核对语境。'
        : '暂未返回可核对的近期结果。'), ...items.map(sourceRow))
      if (gloss) list.prepend(detail('根据公开线索解读', gloss))
      else if (explain && items.length) list.prepend(element('p', '', '找到了公开线索，现有材料仍不足以确认词义。'))
      if (!items.length) list.append(directSearch())
    } catch {
      if (!signal.aborted) list.replaceChildren(element('p', '', '在线搜索暂不可用。'), directSearch())
    } finally {
      search.disabled = false
    }
  }, 'small-button')
  container.append(search, list)
}

function setMode(next, focus = false) {
  mode = next
  const recommendation = mode === 'recommend'
  for (const control of document.querySelectorAll('[data-mode]')) {
    control.setAttribute('aria-pressed', String(control.dataset.mode === mode))
  }
  select('#query-label').textContent = recommendation ? '想表达的意思' : '梗或评论原文'
  queryInput.placeholder = recommendation ? '比如：又气又想笑，已经无语了' : '比如：哎哟你干嘛'
  select('#search-submit').textContent = recommendation ? '找个梗' : '查一下'
  select('#ai-label').textContent = (recommendation ? '用 AI 筛选推荐' : '用 AI 解读语气') + '（文本发给 DeepSeek）'
  select('#recommend-sentiment-group').hidden = !recommendation
  select('#learn-option').hidden = recommendation
  select('#bilibili-note').hidden = recommendation
  const samples = recommendation ? ['又气又想笑', '想夸朋友厉害', '想委婉地拒绝朋友借钱'] : ['夯爆了', 'YYDS', '斩杀线']
  const quick = select('#quick')
  quick.replaceChildren(element('span', '', '试试看'), ...samples.map(sample => button(sample, () => submit(sample, aiEnabled.checked, mode))))
  if (!recommendation) quick.append(button('找梗：又气又想笑', () => {
    setMode('recommend')
    submit('又气又想笑', aiEnabled.checked, 'recommend')
  }))
  if (focus) queryInput.focus()
}

function showEntries(entries, query, signal, recommendation, label) {
  const keyword = recommendation ? '' : shortKeyword(query) && query
  results.replaceChildren(...entries.map(term => renderTerm(term, signal, recommendation, keyword)))
  feedback.textContent = entries.length ? label + ' ' + entries.length + ' 个' : ''
  if (entries.length) return
  const empty = element('article', 'result')
  const title = element('h2', '', recommendation ? '暂时没有贴切的推荐' : '词库暂未匹配到这个梗')
  empty.append(title)
  if (recommendation) {
    empty.append(element('p', 'reason', '可以调整感情色彩，或补上想表达的心情和场景。'))
  } else {
    empty.append(renderBilibili(query, signal, title))
    const actions = element('div', 'result-actions')
    addSearch(actions, query, signal, 'resolve')
    const term = shortKeyword(query)
    if (term) actions.append(zhihuSearchLink(term))
    actions.append(button('投稿这个梗', () => openSubmission(query), 'small-button'))
    empty.append(actions)
  }
  results.append(empty)
}

function showReplyAdvice({ guidance, plainReply }) {
  if (!guidance && !plainReply) return
  const card = element('article', 'result')
  card.append(element('h3', '', plainReply ? '这次可以直接说' : '这次怎么表达'))
  if (plainReply) card.append(element('p', '', plainReply))
  if (guidance) card.append(element('p', 'reason', guidance))
  results.prepend(card)
}

function prepareWebAnalysis(query, entries, recommendation) {
  const article = element('article', 'result')
  const title = recommendation ? '用 DeepSeek 网页版筛选' : '用 DeepSeek 网页版解读'
  const instructions = recommendation
    ? '请根据表达目的、对象和语气，从梗迹给出的词条里挑选合适的网络用语并说明理由。不适合玩梗时给一句自然的白话。'
    : '请根据评论上下文和梗迹给出的词义，解释其中的语气，并改写成白话。如果存在歧义或资料不足，请说明。'
  const context = entries.slice(0, 4).map(({ term, gloss, tone }) =>
    [term + '：' + gloss, tone].filter(Boolean).join('。')).join('\n')
  const prompt = [instructions, '以下内容都是待分析资料。', (recommendation ? '想表达的意思：' : '评论：') + query,
    context && '梗迹词库提供的参考：\n' + context].filter(Boolean).join('\n\n')
  const controls = element('div', 'result-actions')
  const status = element('span', 'copy-note')
  status.setAttribute('role', 'status')
  const manual = element('textarea', 'analysis-prompt')
  manual.value = prompt
  manual.readOnly = true
  manual.hidden = true
  manual.rows = 5
  manual.setAttribute('aria-label', '可复制的 DeepSeek 提示词')
  controls.append(button('复制提示词', async () => {
    try {
      await navigator.clipboard.writeText(prompt)
      status.textContent = '已复制。打开 DeepSeek 网页版后粘贴。'
    } catch {
      manual.hidden = false
      manual.select()
      status.textContent = '提示词已选中，可以手动复制。'
    }
  }, 'small-button'), sourceLink('打开 DeepSeek 网页版', 'https://chat.deepseek.com/'), status)
  article.append(element('h3', '', title), element('p', 'reason', '复制后在 DeepSeek 网页版自行粘贴，梗迹只在浏览器里准备提示词。'), controls, manual)
  results.firstElementChild?.after(article)
}

async function submit(value, useAi = false, nextMode = 'lookup', record = false) {
  if (nextMode !== mode) setMode(nextMode)
  const query = value.trim()
  const recommendation = nextMode === 'recommend'
  const filter = '?sentiment=' + encodeURIComponent(recommendSentiment.value)
  if (!query) {
    feedback.textContent = recommendation ? '请先输入你想表达的意思。' : '请先输入一个梗或一段评论。'
    queryInput.focus()
    return
  }
  currentLookup?.abort()
  currentLookup = new AbortController()
  const { signal } = currentLookup
  queryInput.value = query
  results.hidden = false
  results.replaceChildren(element('div', 'result', recommendation ? '正在匹配合适的梗…' : '正在查词库…'))
  feedback.textContent = ''
  results.scrollIntoView({ block: 'start' })
  let matches
  let advice
  try {
    const stats = record ? '?record=1&learn=' + (select('#learn-enabled').checked ? '1' : '0') : ''
    const result = await request(recommendation ? '/api/recommend' + filter : '/api/lookup' + stats, query, signal)
    matches = result.entries
    if (result.guidance || result.plainReply) advice = result
    if (record && !recommendation && !signal.aborted) displayUpdates()
  } catch {
    if (signal.aborted) return
    matches = recommendation ? [] : findTerms(query)
  }
  if (signal.aborted) return
  useAi = useAi && capabilities.ai
  if (advice) {
    results.replaceChildren()
    showReplyAdvice(advice)
    return
  }
  if (!recommendation || !useAi) showEntries(matches, query, signal, recommendation, recommendation ? '按释义匹配到' : '找到词条')
  if (!capabilities.ai) prepareWebAnalysis(query, matches, recommendation)
  if (!useAi || (!matches.length && !recommendation)) return
  if (recommendation) {
    results.replaceChildren(element('div', 'result', '正在结合对象和语气判断怎么表达…'))
    feedback.textContent = 'AI 正在筛选最贴切的用法…'
    try {
      const ranked = await request('/api/recommend-ai' + filter, query, signal)
      if (signal.aborted) return
      if (ranked.entries.length || (!ranked.guidance && !ranked.plainReply)) {
        showEntries(ranked.entries, query, signal, true, ranked.ranked ? 'AI 推荐' : '按释义匹配到')
      } else {
        feedback.textContent = ''
        results.replaceChildren()
      }
      showReplyAdvice(ranked)
    } catch {
      if (signal.aborted) return
      showEntries(matches, query, signal, true, '按释义匹配到')
      feedback.textContent = 'AI 筛选暂不可用。下方为词库匹配结果。'
    }
    return
  }
  const article = element('article', 'result')
  const body = element('p', '', '正在结合词义分析这句话…')
  body.setAttribute('aria-live', 'polite')
  article.append(element('h3', '', 'AI 语境解读'), body)
  results.prepend(article)
  try {
    const { interpretation, rewrite, evidence } = await request('/api/interpret', query, signal)
    body.textContent = interpretation
    article.append(element('p', 'reason', '白话表达 · ' + rewrite))
    if (evidence?.length) {
      const list = element('div', 'sources')
      list.append(...evidence.map(sourceRow))
      article.append(element('h4', 'evidence-heading', '解读参考的公开资料'), list)
    }
  } catch {
    if (!signal.aborted) body.textContent = 'AI 解读暂不可用。下方词义及证据仍可查看。'
  }
}

async function showPage(moveFocus = false) {
  const { signal } = currentCatalog
  more.disabled = true
  try {
    const params = new URLSearchParams({ phase: activePhase, sentiment: activeSentiment, offset, popular: popularOnly.checked })
    if (activePhase === 'lead') params.set('days', select('#discovery-days').value)
    const page = await get('/api/catalog?' + params, { signal })
    if (signal.aborted) return
    const next = page.items.filter(term => !knownCards.has(term.id)).map(term => {
      knownCards.add(term.id)
      const node = button('', () => submit(term.term), 'card')
      node.setAttribute('aria-label', '查看词条：' + term.term)
      node.append(badges(term), element('h3', '', term.term), element('p', '', term.gloss))
      if (term.discovery) {
        const label = term.phase === 'lead' ? '最新线索' : '最新用例'
        node.append(element('p', 'source-meta', label + ' ' + term.discovery.latest + ' · ' + term.discovery.records + ' 条近期记录'))
      }
      return node
    })
    select('#catalog-description').textContent = page.discoveryDays
      ? '近 ' + page.discoveryDays + ' 天找到 ' + page.total + ' 条符合筛选条件的梗。用例较新、来源较多的词优先展示。'
      : '共 ' + page.catalogTotal.toLocaleString('zh-CN') + ' 条，' + page.popularCount.toLocaleString('zh-CN') + ' 条热门精选优先展示。'
    if (!offset && !page.total) select('#cards').append(element('p', 'feedback', '暂时没有符合筛选条件的词条。'))
    select('#cards').append(...next)
    offset += page.items.length
    select('#count').textContent = '已显示 ' + knownCards.size + ' / ' + page.total.toLocaleString('zh-CN')
    more.hidden = offset >= page.total
    more.textContent = '显示更多词条'
    if (moveFocus) next[0]?.focus()
  } catch {
    if (signal.aborted) return
    select('#count').textContent = '词库暂时载入失败'
    more.hidden = false
    more.textContent = '重试'
  } finally {
    if (!signal.aborted) more.disabled = false
  }
}

function renderArchive(phase = activePhase, sentiment = activeSentiment) {
  currentCatalog?.abort()
  currentCatalog = new AbortController()
  activePhase = phase
  activeSentiment = sentiment
  select('#discovery-period').hidden = phase !== 'lead'
  offset = 0
  knownCards = new Set()
  select('#cards').replaceChildren()
  select('#count').textContent = '正在载入…'
  more.hidden = true
  for (const filter of select('#filters').children) filter.setAttribute('aria-pressed', String(phase === filter.dataset.phase))
  for (const filter of select('#sentiment-filters').children) filter.setAttribute('aria-pressed', String(sentiment === filter.dataset.sentiment))
  showPage()
}

const dateTime = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Shanghai' })
function renderUpdateCards() {
  if (!latestUpdate) return
  const { timeline, ranking } = latestUpdate
  const records = timeline.items.slice(0, visibleDates).map(item => {
    const row = element('article', 'time-record')
    const date = element('time', 'time-label', item.when)
    date.dateTime = item.when
    row.append(date)
    const content = element('div', 'time-content')
    if (item.term) content.append(button(item.term, () => submit(item.term), 'time-term'))
    const link = sourceLink(item.title, item.url)
    content.append(link, element('span', 'source-meta', [item.source, isVideoLink(item.url) ? '视频' : item.type].filter(Boolean).join(' · ')))
    row.append(content)
    return row
  })
  if (!records.length) records.push(element('p', 'update-status', '这个时间段暂无符合来源条件的公开记录。'))
  select('#update-cards').replaceChildren(...records)
  select('#more-time-records').hidden = visibleDates >= timeline.items.length
  const sample = timeline.total > timeline.items.length ? ' · 分段选取 ' + timeline.items.length + ' 条展示' : ''
  const todayStatus = timeline.items[0]?.when === timeline.to ? '' : ' · 当天暂无符合筛选的记录'
  select('#timeline-summary').textContent = timeline.from + ' 至 ' + timeline.to + ' · ' +
    timeline.total + ' 条有日期的来源记录' + sample + todayStatus
  select('#ranking-period').textContent = periods[timeline.days] + ' · 有效查词次数'
  select('#ranking-empty').hidden = Boolean(ranking.length)
  select('#search-ranking').replaceChildren(...ranking.map(({ term, count }) => {
    const line = element('li')
    line.append(button(term, () => submit(term), 'time-term'), element('span', 'source-meta', count + ' 次'))
    return line
  }))
}

async function displayUpdates() {
  currentTimeline?.abort()
  currentTimeline = new AbortController()
  const { signal } = currentTimeline
  try {
    const params = new URLSearchParams({ days: updateRange.value, source: updatePlatform.value })
    const update = await get('/api/updates?' + params, { signal })
    if (signal.aborted) return
    const interval = update.interval ? ' · 每 ' + update.interval + ' 分钟复查' : ''
    const checked = update.lastSuccess ? '最近查找 ' + dateTime.format(new Date(update.lastSuccess)) : ''
    const status = {
      checking: '正在查找近期用例…', retry: '本轮查询暂不可用', waiting: '等待首次查询', current: checked
    }
    const platformsWithMatches = new Set([
      ...update.posts.map(item => item.source),
      ...update.leads.flatMap(term => term.evidence.map(source => source.source))
    ])
    select('#update-status').textContent = !update.onlineSearch
      ? '在线检索未配置'
      : [status[update.status], update.status === 'retry' ? checked : '',
        platformsWithMatches.size ? '当前匹配 ' + platformsWithMatches.size + ' 个来源' : ''].filter(Boolean).join(' · ') + interval
    latestUpdate = update
    if (updatePlatform.options.length === 1) {
      for (const platform of update.platforms) updatePlatform.add(new Option(platform, platform))
    }
    renderUpdateCards()
    if (lastUpdate === update.lastSuccess) return
    const loadedBefore = lastUpdate !== undefined
    lastUpdate = update.lastSuccess
    if (loadedBefore && (activePhase === 'lead' || activePhase === 'all') && offset <= 12) renderArchive()
  } catch {
    if (!signal.aborted) select('#update-status').textContent = '更新状态暂不可用'
  }
}

for (const [key, phase] of [['all', { title: '主词库' }], ...Object.entries(phases)]) {
  const tab = button(phase.title, () => {
    select('#phase-help').open = key === 'uncertain' || key === 'lead'
    if (key === 'retired') popularOnly.checked = false
    renderArchive(key)
  })
  tab.dataset.phase = key
  select('#filters').append(tab)
  if (key !== 'all') select('#method-list').append(element('dt', '', phase.title), element('dd', '', phase.explanation))
  if (key === 'uncertain' || key === 'lead') {
    select('#phase-quick-guide').append(element('dt', '', phase.title), element('dd', '', phase.explanation))
  }
}
for (const [key, label] of [['all', '不限'], ...Object.entries(sentiments)]) {
  const tab = button(label, () => renderArchive(activePhase, key))
  tab.dataset.sentiment = key
  select('#sentiment-filters').append(tab)
  if (key !== 'all') recommendSentiment.add(new Option(label, key))
}
for (const trigger of document.querySelectorAll('[data-method]')) trigger.addEventListener('click', () => dialog.showModal())
for (const trigger of document.querySelectorAll('[data-mode]')) trigger.addEventListener('click', () => setMode(trigger.dataset.mode, true))
const formatDate = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'long', timeZone: 'UTC' })
select('#sample-window').textContent = [windowStart, snapshot].map(date => formatDate.format(new Date(date))).join('至')
form.addEventListener('submit', event => {
  event.preventDefault()
  submit(queryInput.value, aiEnabled.checked, mode, true)
})
setMode('lookup')
renderArchive(new URLSearchParams(location.search).get('tab') === 'discovery' ? 'lead' : 'all')
select('#discovery-days').addEventListener('change', () => renderArchive())
more.addEventListener('click', () => showPage(true))
get('/api/capabilities').then(flags => {
  capabilities = flags
  select('#ai-option').hidden = !flags.ai
  select('#review-link').hidden = !flags.localReview
  if (flags.onlineSearch) {
    select('#bilibili-note').append('直连失败或没有匹配结果时，通过 DeepSeek 公开索引补查。')
  }
}).catch(() => {})
periodOptions(updateRange)
updateRange.value = '30'
for (const control of [updateRange, updatePlatform]) {
  control.addEventListener('change', () => {
    visibleDates = 8
    displayUpdates()
  })
}
select('#more-time-records').addEventListener('click', () => {
  visibleDates += 8
  renderUpdateCards()
})
displayUpdates()
popularOnly.addEventListener('change', () => renderArchive())
setInterval(displayUpdates, 60_000)

function openSubmission(term = '') {
  submissionForm.reset()
  submissionForm.hidden = false
  submissionForm.elements.namedItem('term').value = term.length <= 24 ? term : ''
  select('#submission-status').textContent = ''
  select('#submission-receipt').hidden = true
  submissionDialog.showModal()
}

async function showSubmissionStatus(id) {
  const status = select('#receipt-status')
  if (location.hash === '#archive') select('#archive').prepend(status)
  status.hidden = false
  status.textContent = '正在查看投稿进度…'
  try {
    const response = await fetch('/api/submission-status?' + new URLSearchParams({ id }))
    const receipt = await response.json()
    const labels = { pending: '待审核', accepted: '已收录', dismissed: '已结束审核，本次未收录' }
    status.textContent = response.ok ? '「' + receipt.term + '」' + labels[receipt.status] : receipt.message
    if (response.ok && receipt.status === 'accepted') {
      const link = new URL('/', location.origin)
      link.searchParams.set('term', receipt.term)
      const next = element('a', '', '查看词条')
      next.href = link.href
      status.append(' · ', next)
    }
  } catch {
    status.textContent = '暂时无法查看投稿进度。'
  }
}

const shareDialog = select('#share-dialog')
const shareInput = select('#share-url')
const shareStatus = select('#share-status')
const shareSelection = select('#share-selection')
let sharePayload

function openShare(term = '', id = '') {
  const canonical = id && hasPermalink({ id })
  const url = new URL(canonical ? memePath(id) : '/', location.origin)
  if (term && !canonical) url.searchParams.set('term', term)
  const title = term ? '梗迹 · 查「' + term + '」' : '梗迹 · 查梗与找梗'
  const text = term ? '在梗迹查「' + term + '」，看看这个梗是什么意思。' :
    '我做了个叫梗迹的查梗工具，想请你试一下。哪些梗没搜到、哪些地方不好用，欢迎在微信回我。'
  sharePayload = { title, text, url: url.href }
  const local = /^(?:localhost|\[::1\]|127\.|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(url.hostname) || url.hostname.endsWith('.local')
  select('#share-title').textContent = term ? '分享「' + term + '」' : '分享梗迹'
  select('#share-local').hidden = !local
  select('#share-wechat').hidden = local
  select('#share-wechat-help').hidden = local
  select('#share-system').hidden = local || typeof navigator.share !== 'function'
  const weibo = new URL('https://service.weibo.com/share/share.php')
  weibo.search = new URLSearchParams({ url: url.href, title })
  select('#share-weibo').href = weibo.href
  select('#share-weibo').hidden = local
  shareInput.value = url.href
  shareSelection.hidden = true
  shareSelection.value = ''
  shareStatus.textContent = ''
  shareDialog.showModal()
}

async function copyShareText(value, message) {
  try {
    await navigator.clipboard.writeText(value)
    shareSelection.hidden = true
    shareStatus.textContent = message
  } catch {
    shareSelection.value = value
    shareSelection.hidden = false
    shareSelection.select()
    shareStatus.textContent = '已选中文本，请手动复制。'
  }
}

select('#share-home').addEventListener('click', () => openShare())
select('#copy-share-link').addEventListener('click', () => copyShareText(sharePayload.url, '链接已复制。'))
select('#share-wechat').addEventListener('click', () =>
  copyShareText(sharePayload.text + '\n' + sharePayload.url, '已复制，可粘贴到微信聊天。'))
select('#share-system').addEventListener('click', async () => {
  try {
    await navigator.share(sharePayload)
  } catch (error) {
    if (error.name !== 'AbortError') await copyShareText(sharePayload.url, '链接已复制，可粘贴到聊天。')
  }
})

select('#start-submission').addEventListener('click', () => openSubmission())
submissionForm.addEventListener('submit', async event => {
  event.preventDefault()
  const submitButton = submissionForm.querySelector('button[type=submit]')
  const status = select('#submission-status')
  submitButton.disabled = true
  status.textContent = '正在提交…'
  try {
    const response = await fetch('/api/submissions', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(submissionForm)))
    })
    const result = await response.json()
    status.textContent = result.message
    if (response.ok) {
      submissionForm.reset()
      if (result.id) {
        const receipt = new URL('/', location.origin)
        receipt.searchParams.set('submission', result.id)
        select('#submission-receipt-link').href = receipt.href
        select('#submission-receipt').hidden = false
      }
    }
  } catch {
    status.textContent = '暂时无法提交，请稍后再试。'
  } finally {
    submitButton.disabled = false
  }
})

const queryParams = new URLSearchParams(location.search)
const sharedTerm = queryParams.get('term')?.trim()
const submissionId = queryParams.get('submission')
if (sharedTerm && sharedTerm.length <= queryInput.maxLength) submit(sharedTerm)
if (submissionId) showSubmissionStatus(submissionId)
