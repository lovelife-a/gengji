import { normalize } from './public/lexicon.js'
import { dateBounds, firstDay, localDay, newestFirst, withinPeriod } from './public/timeline.js'
import { publicPost } from './deepseek.mjs'

export function firstTimelineEvidence(evidence) {
  return evidence.filter(source => dateBounds(source.when) && /^https:\/\//.test(source.url) && URL.canParse(source.url) &&
    !['淡出报道', '开放词库'].includes(source.type))
    .sort((a, b) => newestFirst(b, a))[0]
}

export function timelineFeed(days, platform, terms, discoveries) {
  const today = localDay()
  const rows = new Map()
  function add(term, source, foundAt) {
    const key = normalize(term)
    const label = publicPost(source.url)?.source ?? '媒体报道'
    const when = foundAt ? localDay(new Date(foundAt)) : source.when
    if (!rows.has(key)) rows.set(key, {
      when, sourceDate: source.when, url: source.url, title: source.title,
      source: source.source, platform: label, term, type: source.type, automatic: Boolean(foundAt)
    })
  }
  for (const discovery of discoveries) add(discovery.term, discovery, discovery.foundAt)
  for (const term of terms) {
    const source = firstTimelineEvidence(term.evidence)
    if (source) add(term.term, source)
  }
  const result = [...rows.values()].filter(row => withinPeriod(row.when, days, today) &&
    (!platform || platform === row.platform)).sort(newestFirst)
  return { days, from: firstDay(days, today), to: today, total: result.length, items: result.slice(0, 60) }
}
