import { readFile, writeFile, rename, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { normalize, shortKeyword } from './public/lexicon.js'
import { classifySentiment } from './public/sentiment.js'
import { dateBounds, firstDay, localDay } from './public/timeline.js'
import { publicPost } from './deepseek.mjs'

const directory = resolve(process.env.GENGJI_DATA_DIR ?? '.gengji')
const path = resolve(directory, 'community.json')
const empty = () => ({ counters: {}, submissions: [], entries: [] })
let data = empty()
let writes = Promise.resolve()
let lastMaintenanceDay
const throttles = new Map()

export async function loadCommunity() {
  try {
    const saved = JSON.parse(await readFile(path, 'utf8'))
    if (saved.counters && Array.isArray(saved.submissions) && Array.isArray(saved.entries)) data = saved
  } catch (error) {
    if (error.code !== 'ENOENT') console.warn('Community data unavailable:', error.name)
  }
}

function save(mutator) {
  const operation = writes.catch(() => {}).then(async () => {
    const next = structuredClone(data)
    const result = mutator(next)
    if (!result?.changed) return result?.value
    await mkdir(directory, { recursive: true })
    const temporary = path + '.' + process.pid + '.tmp'
    await writeFile(temporary, JSON.stringify(next), 'utf8')
    await rename(temporary, path)
    data = next
    return result.value
  })
  writes = operation
  return operation
}

function allowed(key, time, max) {
  const now = Date.now()
  for (const [id, record] of throttles) {
    if (now >= record.until) throttles.delete(id)
  }
  if (throttles.size >= 3500 && !throttles.has(key)) return false
  const record = throttles.get(key) ?? { until: now + time, count: 0 }
  if (record.count >= max) return false
  record.count += 1
  throttles.set(key, record)
  return true
}

export function recordSearch(query, entries, address, includeMissing) {
  const queryKey = normalize(query)
  const matches = entries.filter(entry =>
    [entry.term, ...(entry.aliases ?? [])].some(term => normalize(term) === queryKey))
  const terms = matches.length ? matches.map(entry => entry.term) : !entries.length && includeMissing ? [shortKeyword(query)].filter(Boolean) : []
  if (!terms.length || !allowed('lookups:' + address, 60_000, 40)) return
  const accepted = terms.filter(term => allowed('count:' + address + ':' + normalize(term), 30_000, 1))
  if (!accepted.length) return
  return save(next => {
    const today = localDay()
    for (const term of accepted) {
      const key = normalize(term)
      if (!Object.hasOwn(next.counters, key) && Object.keys(next.counters).length >= 5000) continue
      const item = Object.hasOwn(next.counters, key) ? next.counters[key] : { term, known: false, days: {} }
      item.known ||= Boolean(matches.length)
      item.days[today] = (item.days[today] ?? 0) + 1
      Object.defineProperty(next.counters, key, { value: item, enumerable: true, configurable: true, writable: true })
    }
    return { changed: true }
  })
}

function countSince(record, start) {
  return Object.entries(record?.days ?? {}).reduce((count, [date, value]) => date >= start ? count + value : count, 0)
}

export function searchRanking(days) {
  const start = firstDay(days)
  return Object.values(data.counters).filter(record => record.known)
    .map(record => ({ term: record.term, count: countSince(record, start) }))
    .filter(record => record.count).sort((a, b) => b.count - a.count || a.term.localeCompare(b.term, 'zh-CN')).slice(0, 20)
}

export function submissionEntries() {
  return data.entries
}

export function historicalFilter(today = localDay()) {
  const threshold = new Date(today + 'T00:00:00Z')
  threshold.setUTCFullYear(threshold.getUTCFullYear() - 3)
  const cutoff = threshold.toISOString().slice(0, 10)
  const recentSearches = firstDay(365, today)
  const hasYearOfSearchHistory = Boolean(data.trackingSince && data.trackingSince <= recentSearches)
  return entry => {
    if (entry.dictionary || entry.popular || entry.phase === 'lead' || entry.reviewedOn >= cutoff) return false
    if (entry.phase !== 'archive' && !hasYearOfSearchHistory) return false
    const dates = entry.evidence.flatMap(source => dateBounds(source.when)?.end ?? [])
    if (!dates.length || dates.some(end => end >= cutoff)) return false
    const key = normalize(entry.term)
    return !Object.hasOwn(data.counters, key) || countSince(data.counters[key], recentSearches) < 3
  }
}

export async function maintainCommunity(today = localDay()) {
  if (lastMaintenanceDay === today) return
  lastMaintenanceDay = today
  try {
    await save(next => {
      let changed = !next.trackingSince
      next.trackingSince ??= today
      const counterCutoff = firstDay(365, today)
      for (const [key, record] of Object.entries(next.counters)) {
        for (const day of Object.keys(record.days)) {
          if (day >= counterCutoff) continue
          delete record.days[day]
          changed = true
        }
        if (!Object.keys(record.days).length) {
          delete next.counters[key]
          changed = true
        }
      }
      const receiptCutoff = firstDay(90, today)
      const active = next.submissions.filter(item => item.status === 'pending' || (item.resolvedOn ?? item.when) >= receiptCutoff)
      changed ||= active.length !== next.submissions.length
      next.submissions = active
      return { changed }
    })
  } catch (error) {
    lastMaintenanceDay = undefined
    throw error
  }
}

function candidatePool() {
  const candidates = new Map()
  const start = firstDay(30)
  for (const record of Object.values(data.counters)) {
    if (record.known) continue
    const count = countSince(record, start)
    if (count) candidates.set(normalize(record.term), { term: record.term, count, sources: [] })
  }
  for (const post of data.submissions) {
    if (post.status !== 'pending') continue
    let candidate = candidates.get(post.key)
    if (!candidate) {
      candidate = { term: post.term, count: countSince(Object.hasOwn(data.counters, post.key) ? data.counters[post.key] : null, start), sources: [] }
      candidates.set(post.key, candidate)
    }
    candidate.sources.push(post)
  }
  return [...candidates.values()].sort((a, b) => (b.count + b.sources.length * 3) - (a.count + a.sources.length * 3))
}

export function discoveryCandidates() {
  return candidatePool().filter(item => item.count >= 3 || item.sources.length).slice(0, 12)
}

export function reviewQueue() {
  return candidatePool().slice(0, 80).map(candidate => ({
    ...candidate, feedbackCount: candidate.sources.length, sources: candidate.sources.slice(0, 12)
  }))
}

function clean(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export function submissionStatus(id) {
  const receipt = data.submissions.find(item => item.id === id)
  if (receipt) return { term: receipt.term, status: receipt.status }
}

export async function addSubmission(body, address, isKnown) {
  const term = shortKeyword(body?.term)
  const link = clean(body?.url, 1400)
  const post = publicPost(link)
  const note = clean(body?.note, 280)
  const key = normalize(term)
  if (!term || !post) return { status: 400, message: '请输入 2 到 24 字的梗，并附上受支持平台的公开详情页。' }
  if (!allowed('submit:' + address, 60_000, 5)) return { status: 429, message: '投稿太频繁，请稍后再试。' }
  return save(next => {
    if (next.entries.some(entry => normalize(entry.term) === key && entry.evidence.some(source => source.url === post.url))) {
      return { value: { status: 200, message: '这条来源已收录。' } }
    }
    if (next.submissions.some(item => item.key === key && item.status === 'pending' && item.identity === post.identity)) {
      return { value: { status: 200, message: '这条来源已在队列中，等待审核。' } }
    }
    if (next.submissions.filter(item => item.status === 'pending').length >= 1200) {
      return { value: { status: 429, message: '待审核投稿较多，请稍后再试。' } }
    }
    const id = randomUUID()
    next.submissions.push({
      id, key, term, note, url: post.url, identity: post.identity, source: post.source,
      alreadyKnown: isKnown, when: localDay(), status: 'pending'
    })
    return { changed: true, value: { status: 201, id, message: '投稿已收到，等待审核。' } }
  })
}

export async function reviewDecision(body, findTerm) {
  const term = shortKeyword(body?.term)
  const key = normalize(term)
  const action = body?.action
  const gloss = clean(body?.gloss, 200)
  const link = publicPost(clean(body?.url, 1400))
  const when = clean(body?.when, 10)
  const title = clean(body?.title, 120) || '投稿核验来源'
  if (!term || !['approve', 'dismiss'].includes(action) ||
      action === 'approve' && (!link || !gloss || when && (!dateBounds(when) || dateBounds(when).start > localDay()))) {
    return { status: 400, message: '请填写词语、核验过的公开链接和释义。日期可留空。' }
  }
  return save(next => {
    const pending = next.submissions.filter(item => item.key === key && item.status === 'pending')
    const counter = Object.hasOwn(next.counters, key) ? next.counters[key] : null
    if (!pending.length && !(counter && !counter.known)) return { value: { status: 409, message: '这个候选已被处理。' } }
    const today = localDay()
    if (action === 'approve') {
      const current = next.entries.find(entry => normalize(entry.term) === key) ?? findTerm(term)
      const entry = {
        id: 'community:' + key, term: current?.term ?? term, aliases: current?.aliases ?? [],
        sentiment: current?.sentiment ?? classifySentiment({ term, gloss }),
        phase: current && current.phase !== 'lead' ? current.phase : 'uncertain', topic: current?.topic ?? '投稿整理',
        example: current?.example, tone: current?.tone, popular: current?.popular,
        gloss, reviewedOn: today, reason: '由投稿或查词需求发现，已核验所列的公开出处。近期热度需结合实际用例。',
        evidence: [
          { when, source: link.source, title, url: link.url, type: '投稿核验', what: '审核时核对的公开页面。' },
          ...(current?.evidence ?? []).filter(source => source.url !== link.url)
        ].slice(0, 8)
      }
      next.entries = next.entries.filter(item => normalize(item.term) !== normalize(entry.term))
      next.entries.unshift(entry)
      if (counter) counter.known = true
    } else if (counter && !counter.known) {
      delete next.counters[key]
    }
    const status = action === 'approve' ? 'accepted' : 'dismissed'
    next.submissions = next.submissions.map(post => post.status === 'pending' && post.key === key
      ? { id: post.id, term: post.term, status, resolvedOn: today } : post)
    return { changed: true, value: { status: 200, message: action === 'approve' ? '已写入词库。' : '已移出待审列表。' } }
  })
}
