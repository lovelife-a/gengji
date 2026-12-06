export const hasDeepSeek = Boolean(process.env.DEEPSEEK_API_KEY)
export const hasDeepSeekText = hasDeepSeek && process.env.GENGJI_ENABLE_PAID_TEXT_AI === '1'

async function call(path, body, timeout) {
  if (!hasDeepSeek) throw new Error('Paid DeepSeek API is disabled')
  const response = await fetch('https://api.deepseek.com' + path, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.DEEPSEEK_API_KEY, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(timeout),
    body: JSON.stringify(body)
  })
  if (!response.ok) throw new Error('DeepSeek HTTP ' + response.status)
  return response.json()
}

export async function completion(system, data, maxTokens = 450) {
  const result = await call('/chat/completions', {
    model: process.env.DEEPSEEK_MODEL ?? 'deepseek-flash',
    thinking: { type: 'disabled' },
    response_format: { type: 'json_object' },
    max_tokens: maxTokens,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: JSON.stringify(data) }
    ]
  }, 18000)
  return JSON.parse(result.choices[0].message.content)
}

export function textCompletion(system, data, maxTokens) {
  if (!hasDeepSeekText) throw new Error('Paid user text analysis is disabled')
  return completion(system, data, maxTokens)
}

function publishedDate(date) {
  return typeof date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(date) && Number.isFinite(Date.parse(date))
    ? new Date(date).toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' }) : ''
}

const publicSources = [
  { label: '哔哩哔哩', domain: 'bilibili.com', path: /^\/(?:(?:zh-Hans|tr)\/)?(?:video\/(?:BV[\da-z]{10,}|av\d+)|read\/cv\d+|opus\/\d+)\/?$/i },
  { label: '抖音', domain: 'douyin.com', path: /^\/(?:video|note)\/\d+\/?$/ },
  { label: '快手', domain: 'kuaishou.com', path: /^\/(?:short-video|photo|video)\/[\w-]+\/?$/ },
  { label: '微博', domain: 'weibo.com', path: /^\/(?:(?:2\/)?(?:detail|status)\/[\w:-]+|\d{5,}\/[\w-]+|tv\/show\/[\w:-]+)\/?$/ },
  { label: '微博', domain: 'weibo.cn', path: /^\/(?:(?:2\/)?(?:detail|status)\/[\w:-]+|\d{5,}\/[\w-]+)\/?$/ },
  { label: '小红书', domain: 'xiaohongshu.com', path: /^\/(?:explore|discovery\/item|note)\/[a-f\d]{24}\/?$/i, keys: ['xsec_token', 'xsec_source'] },
  { label: '知乎', domain: 'zhihu.com', path: /^\/(?:question\/\d+(?:\/answer\/\d+)?|p\/\d+)\/?$/ },
  { label: '百度贴吧', domain: 'tieba.baidu.com', path: /^\/p\/\d+\/?$/ },
  { label: '微信公众号', domain: 'mp.weixin.qq.com', path: /^\/s(?:\/[\w-]+)?\/?$/, keys: ['__biz', 'mid', 'idx', 'sn'] },
  { label: '媒体报道', domain: 'thepaper.cn', path: /^\/newsDetail_forward_\d+\/?$/ },
  { label: '媒体报道', domain: 'people.com.cn', path: /^\/(?:n[1-8]\/|rmrb(?:hwb|w)?\/|hwbwap\/|[a-z]+\/)?(?:.*\/)?(?:c\d+-\d+|content_\d+)\.html$/i },
  { label: '媒体报道', domain: 'news.cn', path: /^\/(?:[\w-]+\/)*\d{8}\/[a-f\d]{12,}\/c\.html$/i }
]

export const searchPlatforms = [...new Set(publicSources.map(source => source.label))]

export function publicPost(url) {
  if (!URL.canParse(url)) return
  const parsed = new URL(url)
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return
  const source = publicSources.find(({ domain, path }) =>
    (parsed.hostname === domain || parsed.hostname.endsWith('.' + domain)) && path.test(parsed.pathname))
  if (!source) return
  if (source.label === '微信公众号' && /^\/s\/?$/.test(parsed.pathname) &&
      !['__biz', 'mid', 'idx', 'sn'].every(key => parsed.searchParams.get(key))) return
  const keys = source.keys ?? []
  for (const key of new Set(parsed.searchParams.keys())) {
    if (!keys.includes(key)) parsed.searchParams.delete(key)
  }
  parsed.searchParams.sort()
  parsed.hash = ''
  if (source.label === '哔哩哔哩') parsed.pathname = parsed.pathname.replace(/^\/(?:zh-Hans|tr)(?=\/)/i, '')
  if (source.label === '媒体报道' && parsed.hostname === 'm.thepaper.cn') parsed.hostname = 'www.thepaper.cn'
  let identity = parsed.host + parsed.pathname.replace(/\/$/, '') + parsed.search
  if (source.label === '哔哩哔哩') identity = source.label + parsed.pathname.replace(/\/$/, '')
  if (source.label === '微博' || source.label === '小红书') {
    identity = source.label + '/' + parsed.pathname.split('/').filter(Boolean).at(-1)
  }
  return { url: parsed.href, source: source.label, identity }
}

export async function searchPublicPosts(query, since, count = 10, timeout = 19000) {
  const response = await call('/v1/tools/search', {
    query,
    count,
    need_content: false
  }, timeout)
  if (!Array.isArray(response.results)) throw new Error('Unexpected DeepSeek search response')
  const items = new Map()
  const today = publishedDate(new Date().toISOString())
  for (const result of response.results) {
    if (typeof result.url !== 'string' || typeof result.title !== 'string') continue
    const post = publicPost(result.url)
    const date = publishedDate(result.date)
    if (!post || date > today || (since && (!date || date < since)) || items.has(post.identity)) continue
    const title = result.title.split(/_哔哩哔哩|_抖音|_快手|_微博|[-_ ]小红书$/)[0].trim().slice(0, 155)
    const snippet = String(result.snippet || result.summary || '').trim().slice(0, 270)
    if (title) items.set(post.identity, { ...post, title, snippet, when: date })
  }
  return [...items.values()]
}

export function daysAgo(days) {
  return publishedDate(new Date(Date.now() - days * 86_400_000).toISOString())
}
