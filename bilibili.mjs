import { publicPost } from './deepseek.mjs'
import { normalize } from './public/lexicon.js'
import { localDay } from './public/timeline.js'

const searchPage = 'https://search.bilibili.com/all'
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

function decodeHtml(text) {
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, value) => {
    if (value[0] !== '#') {
      const name = value.toLowerCase()
      return Object.hasOwn(entities, name) ? entities[name] : entity
    }
    const hex = value[1].toLowerCase() === 'x'
    const code = Number.parseInt(value.slice(hex ? 2 : 1), hex ? 16 : 10)
    return code <= 0x10FFFF ? String.fromCodePoint(code) : entity
  })
}

export function parseBilibiliVideos(html, keyword) {
  const key = normalize(keyword)
  const matches = new Map()
  const cards = html.matchAll(/<a\b([^>]*)>\s*<h3\b([^>]*)>([\s\S]*?)<\/h3>\s*<\/a>/gi)
  for (const [, anchor, heading, content] of cards) {
    if (!heading.includes('bili-video-card__info--tit')) continue
    const href = anchor.match(/\bhref=(?:"([^"]*)"|'([^']*)')/i)
    if (!href) continue
    const target = decodeHtml(href[1] ?? href[2])
    if (!URL.canParse(target, searchPage)) continue
    const url = new URL(target, searchPage)
    if (url.searchParams.has('native_mode') || url.searchParams.has('creative_id')) continue
    const post = publicPost(url.href)
    if (post?.source !== '哔哩哔哩' || !new URL(post.url).pathname.startsWith('/video/') || matches.has(post.identity)) continue
    const title = decodeHtml(content.replace(/<[^>]*>/g, '')).trim().slice(0, 155)
    const exact = normalize(title).includes(key)
    const highlights = [...content.matchAll(/<em\b[^>]*>([^<]+)<\/em>/gi)].map(([, word]) => normalize(decodeHtml(word)))
    const partial = highlights.some(word => word.length >= Math.min(4, key.length) && key.includes(word))
    if (title && (exact || partial)) matches.set(post.identity, { post: { ...post, title }, exact })
  }
  return [...matches.values()].sort((a, b) => Number(b.exact) - Number(a.exact)).slice(0, 5).map(item => item.post)
}

export async function searchBilibili(keyword) {
  const url = new URL(searchPage)
  url.searchParams.set('keyword', keyword)
  const response = await fetch(url, { signal: AbortSignal.timeout(6500), redirect: 'error' })
  if (!response.ok) throw new Error('Bilibili HTTP ' + response.status)
  return parseBilibiliVideos(await response.text(), keyword)
}

export async function searchBilibiliRecentVideos(keyword) {
  const url = new URL('/video', searchPage)
  url.searchParams.set('keyword', keyword)
  url.searchParams.set('order', 'pubdate')
  const response = await fetch(url, { signal: AbortSignal.timeout(6500), redirect: 'error' })
  if (!response.ok) throw new Error('Bilibili HTTP ' + response.status)

  const html = await response.text()
  // Public search embeds video IDs, titles and publish times in its initial page data.
  const rows = html.matchAll(/\bbvid:"(BV[\da-z]{10})",title:("(?:\\.|[^"\\])*")(?:(?!\bbvid:)[^\r\n]){0,1000}?\bpubdate:(\d{10})\b/gi)
  const videos = new Map()
  const now = Date.now()
  const today = localDay(new Date(now))
  const since = localDay(new Date(now - 86_400_000))
  for (const [, id, encodedTitle, seconds] of rows) {
    const published = Number(seconds) * 1000
    if (published > now || videos.has(id)) continue
    const when = localDay(new Date(published))
    if (when < since || when > today) continue
    let title
    try {
      title = decodeHtml(JSON.parse(encodedTitle).replace(/<[^>]*>/g, '')).trim().slice(0, 155)
    } catch {
      continue
    }
    if (!title) continue
    const post = publicPost('https://www.bilibili.com/video/' + id)
    videos.set(id, { ...post, title, when, published, type: '近期公开视频' })
  }
  return [...videos.values()].sort((a, b) => b.published - a.published)
}
