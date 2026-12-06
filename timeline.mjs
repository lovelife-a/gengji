import { firstDay, localDay, newestFirst, withinPeriod } from './public/timeline.js'
import { publicPost } from './deepseek.mjs'

export function timelineFeed(days, platform, terms, posts) {
  const today = localDay()
  const result = []
  const seen = new Set()
  function add(source, term) {
    if (!withinPeriod(source.when, days, today)) return
    const label = publicPost(source.url)?.source ?? '媒体报道'
    if (platform && platform !== label) return
    const key = (term ?? '') + '\n' + source.url
    if (seen.has(key)) return
    seen.add(key)
    result.push({
      when: source.when, url: source.url, title: source.title, source: source.source,
      platform: label, term, type: source.type
    })
  }
  for (const term of terms) {
    for (const source of term.evidence) add(source, term.term)
  }
  for (const post of posts) if (post.term) add(post, post.term)
  const used = new Set(result.map(item => item.url))
  for (const post of posts) if (!post.term && !used.has(post.url)) add(post)
  const shownPerBucket = new Map()
  const perBucket = days === 365 ? 5 : 4
  const items = result.sort(newestFirst).filter(item => {
    const bucket = days === 365 ? item.when.slice(0, 7) : item.when
    const count = shownPerBucket.get(bucket) ?? 0
    if (count >= perBucket) return false
    shownPerBucket.set(bucket, count + 1)
    return true
  }).slice(0, 60)
  return { days, from: firstDay(days, today), to: today, total: result.length, items }
}
