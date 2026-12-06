const select = query => document.querySelector(query)
const form = select('#review-form')
const field = name => form.elements.namedItem(name)
const status = select('#review-status')
const login = select('#review-login')
const logout = select('#review-logout')
let selection
let resultController

function node(tag, text, className) {
  const item = document.createElement(tag)
  if (text) item.textContent = text
  if (className) item.className = className
  return item
}

function makeLink(title, url) {
  const link = node('a', title)
  link.href = url
  link.rel = 'noopener noreferrer'
  link.target = '_blank'
  return link
}

async function api(path, body, signal) {
  const response = await fetch(path, {
    method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined, signal
  })
  return { statusCode: response.status, ...(await response.json()) }
}

function openCandidate(item) {
  resultController?.abort()
  selection = item
  form.reset()
  field('term').value = item.term
  field('gloss').value = item.sources[0]?.note ?? ''
  field('url').value = item.sources[0]?.url ?? ''
  status.textContent = ''
  select('#review-examples').hidden = true
  select('#review-detail').hidden = false
  select('#review-sources').replaceChildren(...item.sources.map(source => {
    const line = node('div')
    line.append(makeLink('查看投稿来源 · ' + source.source, source.url))
    if (source.note) line.append(node('p', source.note))
    return line
  }))
}

async function loadQueue() {
  const message = select('#queue-status')
  try {
    const result = await api('/api/review/queue')
    login.hidden = result.statusCode !== 401
    logout.hidden = result.statusCode !== 200 || !result.requiresLogin
    if (result.statusCode !== 200) {
      if (result.statusCode === 401) {
        resultController?.abort()
        selection = undefined
        select('#review-detail').hidden = true
        select('#review-queue').replaceChildren()
      }
      message.textContent = result.message
      return
    }
    message.textContent = result.items.length ? result.items.length + ' 个待审词' : '目前没有待审词。'
    select('#review-queue').replaceChildren(...result.items.map(item => {
      const button = node('button', '', 'update-card')
      button.type = 'button'
      button.append(node('strong', item.term), node('span', '近 30 天搜索 ' + item.count + ' 次 · 投稿 ' + item.feedbackCount + ' 条'))
      button.addEventListener('click', () => openCandidate(item))
      return button
    }))
  } catch {
    message.textContent = '审核队列暂时不可用。'
  }
}

async function decide(action) {
  if (!selection) return
  const term = selection.term
  const approve = form.querySelector('button[type=submit]')
  const dismiss = select('#dismiss-candidate')
  approve.disabled = dismiss.disabled = true
  try {
    const body = { ...Object.fromEntries(new FormData(form)), action }
    const result = await api('/api/review/decision', body)
    if (result.statusCode === 200) {
      if (selection?.term === term) {
        select('#review-detail').hidden = true
        selection = undefined
      }
      await loadQueue()
      select('#queue-status').textContent = result.message
    } else if (result.statusCode === 401) {
      await loadQueue()
    } else if (selection?.term === term) {
      status.textContent = result.message
    }
  } catch {
    status.textContent = '暂时无法保存审核结果。'
  } finally {
    approve.disabled = dismiss.disabled = false
  }
}

login.addEventListener('submit', async event => {
  event.preventDefault()
  const button = login.querySelector('button[type=submit]')
  const message = select('#queue-status')
  const fields = new FormData(login)
  button.disabled = true
  try {
    const result = await api('/api/review/login', { token: fields.get('token').trim(), remember: fields.has('remember') })
    if (result.statusCode !== 200) {
      message.textContent = result.message
      return
    }
    login.reset()
    await loadQueue()
  } catch {
    message.textContent = '审核登录暂时不可用。'
  } finally {
    button.disabled = false
  }
})
logout.addEventListener('click', async () => {
  logout.disabled = true
  try {
    await api('/api/review/logout', {})
    await loadQueue()
  } catch {
    select('#queue-status').textContent = '退出失败，请稍后再试。'
  } finally {
    logout.disabled = false
  }
})
select('#reload-queue').addEventListener('click', loadQueue)
form.addEventListener('submit', event => {
  event.preventDefault()
  decide('approve')
})
select('#dismiss-candidate').addEventListener('click', () => decide('dismiss'))
select('#search-review').addEventListener('click', async () => {
  if (!selection) return
  resultController?.abort()
  resultController = new AbortController()
  const { signal } = resultController
  const list = select('#review-examples')
  list.hidden = false
  list.replaceChildren(node('p', '正在查找…'))
  try {
    const result = await api('/api/examples', { query: selection.term }, signal)
    if (signal.aborted) return
    list.replaceChildren(...(result.items ?? []).map(source => {
      const line = node('div')
      const use = node('button', '填入出处', 'small-button')
      use.type = 'button'
      use.addEventListener('click', () => {
        field('url').value = source.url
        field('title').value = source.title
        field('when').value = source.when
      })
      line.append(node('p', source.when + ' · ' + source.source), makeLink(source.title, source.url), node('p', source.snippet), use)
      return line
    }))
    if (!list.children.length) list.append(node('p', '暂未找到匹配的公开页面。'))
  } catch {
    if (!signal.aborted) list.replaceChildren(node('p', '在线查找暂时不可用。'))
  }
})
loadQueue()
