export const periods = { 7: '近一周', 30: '近一个月', 365: '近一年' }

export function localDay(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(now)
}

export function firstDay(days, today = localDay()) {
  const date = new Date(today + 'T00:00:00Z')
  date.setUTCDate(date.getUTCDate() - days + 1)
  return date.toISOString().slice(0, 10)
}

export function dateBounds(when) {
  if (typeof when !== 'string' || !/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(when)) return
  const start = when.length === 4 ? when + '-01-01' : when.length === 7 ? when + '-01' : when
  const date = new Date(start + 'T00:00:00Z')
  if (!Number.isFinite(+date) || !date.toISOString().startsWith(start)) return
  let end = start
  if (when.length === 4) end = when + '-12-31'
  if (when.length === 7) {
    date.setUTCMonth(date.getUTCMonth() + 1, 0)
    end = date.toISOString().slice(0, 10)
  }
  return { start, end }
}

export function withinPeriod(when, days, today = localDay()) {
  const bounds = dateBounds(when)
  if (!bounds) return false
  return bounds.start >= firstDay(days, today) && bounds.start <= today
}

export function newestFirst(a, b) {
  return (dateBounds(b.when)?.start ?? '').localeCompare(dateBounds(a.when)?.start ?? '')
}

export function isVideoLink(link) {
  let url
  try {
    url = new URL(link)
  } catch {
    return false
  }
  const { hostname, pathname, protocol } = url
  if (protocol !== 'https:') return false
  const on = domain => hostname === domain || hostname.endsWith('.' + domain)
  return (on('bilibili.com') || on('douyin.com') || on('kuaishou.com')) && /\/(?:video|short-video)\//.test(pathname) ||
    on('weibo.com') && pathname.startsWith('/tv/show/')
}
