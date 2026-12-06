import { dateBounds, localDay, newestFirst, withinPeriod } from './timeline.js'

export const memePath = id => '/meme/' + encodeURIComponent(id)
export const hasPermalink = entry => !entry.id.startsWith('live:')
export const zhihuSearchUrl = term => 'https://www.zhihu.com/search?' + new URLSearchParams({ type: 'content', q: term })

const background = new Set(['年度记录', '开放词库', '社区释义', '淡出报道'])

export const isUsageRecord = item => !background.has(item.type)

export function evidenceSummary(sources, today = localDay()) {
  const dated = sources.filter(item => {
    const date = dateBounds(item.when)
    return date && date.start <= today && isUsageRecord(item)
  }).sort(newestFirst)
  const recent = new Map(dated.filter(item => withinPeriod(item.when, 365, today)).map(item => [item.url, item]))
  return {
    latest: dated[0]?.when,
    recentCount: recent.size,
    platforms: new Set([...recent.values()].map(item => item.source)).size
  }
}

export function evidenceSummaryText(sources) {
  const { latest, recentCount, platforms } = evidenceSummary(sources)
  if (!latest) return '当前材料没有可计入的带日期用例或传播记录。'
  return '最新可核记录 ' + latest + '。近一年找到 ' + recentCount + ' 条记录，涉及 ' + platforms + ' 个来源。'
}
