import { evidenceSummaryText, hasPermalink, isUsageRecord, memePath, zhihuSearchUrl } from './public/evidence.js'
import { phases } from './public/lexicon.js'
import { sentiments } from './public/sentiment.js'
import { newestFirst } from './public/timeline.js'
import { annual2026 } from './public/trend-terms.js'

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = text => String(text ?? '').replace(/[&<>"']/g, char => entities[char])

function sourceUrl(value) {
  if (!URL.canParse(value)) return
  const url = new URL(value)
  if (url.protocol === 'https:' && !url.username && !url.password) return url.href
}

export const indexableMeme = entry => !entry.dictionary && hasPermalink(entry) &&
  entry.evidence.some(source => sourceUrl(source.url) && source.type !== '开放词库')

function layout({ title, description, canonical, indexable = true, body }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)} | 梗迹</title>
  <meta name="description" content="${escape(description)}">
  <meta property="og:title" content="${escape(title)} | 梗迹">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:type" content="website">
  ${canonical ? `<link rel="canonical" href="${escape(canonical)}"><meta property="og:url" content="${escape(canonical)}">` : ''}
  ${indexable ? '' : '<meta name="robots" content="noindex,follow">'}
  <link rel="icon" href="/favicon.ico" type="image/x-icon">
  <link rel="stylesheet" href="/style.css?v=evidence">
</head>
<body>
  <header class="header"><div class="shell header-inner">
    <a class="brand" href="/" aria-label="梗迹首页"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>梗迹</a>
    <nav aria-label="主导航"><a href="/#archive">逛梗库</a><a href="/coverage">榜单核验</a></nav>
  </div></header>
  <main class="shell detail-page">${body}</main>
</body>
</html>`
}

function evidenceRow(item) {
  const url = sourceUrl(item.url)
  if (!url) return ''
  const label = [item.when || '日期待核', item.type, item.source].filter(Boolean).join(' · ')
  return `<li><p class="source-meta">${escape(label)}</p><a href="${escape(url)}" rel="noreferrer">${escape(item.title)}</a>
    ${item.what ? `<p>${escape(item.what)}</p>` : ''}</li>`
}

function evidenceGroup(title, items) {
  const rows = items.map(evidenceRow).join('')
  return rows ? `<h3>${title}</h3><ul class="sources meme-sources">${rows}</ul>` : ''
}

export function renderMeme(entry, origin) {
  const path = memePath(entry.id)
  const primaryTitle = entry.term + '是什么意思'
  const aliases = entry.aliases?.filter(alias => alias !== entry.term) ?? []
  const lookup = '/?' + new URLSearchParams({ term: entry.term })
  const sources = [...entry.evidence].sort(newestFirst)
  const evidence = evidenceGroup('用例与传播记录', sources.filter(isUsageRecord)) +
    evidenceGroup('榜单与背景资料', sources.filter(item => !isUsageRecord(item)))
  const phase = phases[entry.phase]
  const detail = (label, content) => content ? `<div class="detail"><h2>${label}</h2><p>${escape(content)}</p></div>` : ''
  const body = `
    <article class="result">
      <div class="badges"><span class="topic">${escape(phase.title)}</span><span class="topic">${escape(sentiments[entry.sentiment])}</span></div>
      <h1>${escape(primaryTitle)}</h1>
      <p class="meme-definition">${escape(entry.gloss)}</p>
      ${aliases.length ? `<p class="reason">也写作 ${escape(aliases.join('、'))}</p>` : ''}
      <div class="details">${detail('什么场合能用', entry.tone)}${detail('用法示例', entry.example)}</div>
      <section class="meme-evidence">
        <h2>流行阶段与依据</h2>
        <p>${escape(entry.phase === 'retired' ? phase.explanation : entry.reason)}</p>
        <p>${escape(evidenceSummaryText(entry.evidence))}</p>
        <p class="reason">年度榜单、词典释义和淡出报道单独列出。样本量反映本站找到的记录。</p>
      </section>
      <section class="meme-evidence"><h2>出处与用例时间轴</h2>
        ${evidence || '<p class="reason">暂无可核对的来源。</p>'}
      </section>
      <div class="result-actions"><a class="primary-action" href="${escape(lookup)}">到梗迹继续查证</a><a href="${escape(zhihuSearchUrl(entry.term))}" target="_blank" rel="noopener noreferrer">去知乎搜</a><a href="/coverage">查看年度榜单核验</a></div>
    </article>`
  return layout({ title: primaryTitle, description: entry.gloss, canonical: origin + path, indexable: indexableMeme(entry), body })
}

export function renderCoverage(entries, origin) {
  const byTerm = new Map(entries.map(entry => [entry.term, entry]))
  const rows = annual2026.terms.map(term => ({ term, entry: byTerm.get(term) }))
  const covered = rows.filter(({ entry }) => entry && indexableMeme(entry)).length
  const list = rows.map(({ term, entry }) => entry && indexableMeme(entry)
    ? `<li><a href="${escape(memePath(entry.id))}">${escape(term)}</a><span class="source-meta">已收录</span></li>`
    : `<li><span>${escape(term)}</span><span class="source-meta">待补充</span></li>`).join('')
  const body = `<article class="result">
    <h1>年度流行语榜单核验</h1>
    <p class="meme-definition">${escape(annual2026.title)}已收录 <strong>${covered} / ${rows.length}</strong></p>
    <p class="reason">逐项核对榜单，统计有独立释义和公开来源的词条。该数字对应这份榜单。</p>
    <a href="${escape(annual2026.url)}" rel="noreferrer">查看榜单原文</a>
    <ol class="coverage-list">${list}</ol>
  </article>`
  return layout({ title: '年度流行语榜单核验', description: annual2026.title + '词条收录进度。', canonical: origin + '/coverage', body })
}

export function renderMemeNotFound() {
  return layout({ title: '找不到这个词条', description: '返回梗迹查词。', indexable: false,
    body: '<article class="result"><h1>找不到这个词条</h1><p>试试用词名或别名重新搜索。</p><a href="/">返回梗迹查词</a></article>' })
}

export function sitemap(entries, origin) {
  const paths = ['/', '/coverage', ...new Set(entries.filter(indexableMeme).map(entry => memePath(entry.id)))]
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map(path => '  <url><loc>' + escape(origin + path) + '</loc></url>').join('\n') + '\n</urlset>\n'
}
