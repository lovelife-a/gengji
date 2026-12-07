import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { findTerms, normalize, phases, terms } from './public/lexicon.js'
import { classifySentiment, reviewedSentiment, sentiments } from './public/sentiment.js'
import { firstDay, localDay, newestFirst, withinPeriod } from './public/timeline.js'
import { publicPost } from './deepseek.mjs'

export const dictionaryUrl = 'https://github.com/re-skylar/chinese-meme-dict/tree/e02f1eaf823000dbfa31ea0427afe920466f3626'
export const sourceNotice = 'chinese-meme-dict · sky（出力）、楠（出 token） · CC BY 4.0'
const dictionary = JSON.parse(gunzipSync(readFileSync(new URL('./data/chinese-meme-dict.json.gz', import.meta.url))))
const slabTags = /^(梗|网络流行语|流行语|口头禅|网络用语|玩梗|热梗|迷因|meme|调侃|谐音梗?|空耳|鬼畜|弹幕|评论区|表情包|反讽|自嘲|名场面|台词|网络黑话|黑话|梗图|土味|句式|吐槽|夸赞|夸人|缩写|拼音缩写|直播梗|抽象|整活|赛博|网络)(梗|台词)?$/i
const galleryTags = /^(角色|游戏|直播|弹幕|饭圈|二次元|影视|社交|职场|游戏术语|球迷|竞技|短视频|抖音|B站|哔哩哔哩|快手)$/i
const exclude = new Set(['在吗', '真的吗', '可以吗', '早上好', '晚上好', '是什么', '能不能', '好不好', '想一想', '不好意思', '对不起', '谢谢你'])

const keyed = new Map()
const openIndex = new Map()
const phraseBuckets = new Map()
for (const term of terms) keyed.set(normalize(term.term), term)
for (const term of terms) {
  for (const spelling of term.aliases) {
    const key = normalize(spelling)
    if (!keyed.has(key)) keyed.set(key, term)
  }
}
for (const item of dictionary.entries) {
  if (typeof item.t !== 'string' || typeof item.m !== 'string' || !Array.isArray(item.tag)) continue
  const term = item.t.trim()
  const key = normalize(term)
  const tags = item.tag.filter(tag => typeof tag === 'string' && tag.length < 22)
  if (key.length < 2 || term.length > 52 || !/[\p{L}\p{N}]/u.test(key) || item.m.trim().length < 12) continue
  if (exclude.has(key) || keyed.has(key) || openIndex.has(key)) continue
  const isSlang = reviewedSentiment(term) || tags.some(tag => slabTags.test(tag))
  const datedCommunityTerm = item.d >= '2025' && tags.length >= 2 && tags.some(tag => galleryTags.test(tag))
  if (!isSlang && !datedCommunityTerm) continue
  const entry = {
    id: 'open:' + key, term, gloss: item.m.trim().slice(0, 230), phase: 'uncertain',
    topic: tags.slice(0, 3).join(' · '), tags, dictionary: true, aliases: [],
    reason: '释义由开放词库提供。语源或最近的流行程度需要核对原文。',
    evidence: [{
      type: '开放词库', title: '查看词库与署名', source: sourceNotice,
      url: dictionaryUrl, what: '上游词库的 AI 撰写释义，梗迹已筛选和去重。'
    }]
  }
  entry.sentiment = classifySentiment(entry)
  openIndex.set(key, entry)
  if (key.length >= 3) {
    const initial = key.slice(0, 2)
    if (!phraseBuckets.has(initial)) phraseBuckets.set(initial, [])
    phraseBuckets.get(initial).push([key, entry])
  }
}
const openEntries = [...openIndex.values()]
const baseEntries = [...terms, ...openEntries]
const baseById = new Map(baseEntries.map(entry => [entry.id, entry]))
const popularCount = terms.filter(term => term.popular).length
export const baseCount = baseEntries.length
export const importedCount = openEntries.length

export function knownCatalogEntry(key) {
  return keyed.get(key) ?? openIndex.get(key)
}

function abbreviate({ id, term, phase, gloss, dictionary, sentiment, discovery }) {
  return { id, term, phase, gloss, dictionary, sentiment, discovery }
}

export function withHistoricalPhase(entry, isHistorical) {
  return isHistorical(entry) ? { ...entry, phase: 'retired' } : entry
}

function recentDiscoveries(catalog, days) {
  const today = localDay()
  const week = firstDay(7, today)
  const skipped = new Set(['年度记录', '社区释义', '开放词库', '淡出报道'])
  const entries = []
  for (const entry of catalog) {
    if (entry.dictionary || entry.phase === 'retired') continue
    const seen = new Set()
    const evidence = entry.evidence.filter(source => {
      if (source.when?.length !== 10 || !withinPeriod(source.when, days, today) ||
          skipped.has(source.type) || /cnmeme\.wiki\//.test(source.url)) return false
      const key = publicPost(source.url)?.identity ?? source.url
      if (seen.has(key)) return false
      seen.add(key)
      return true
    }).sort(newestFirst)
    if (!evidence.length) continue
    const latest = evidence[0].when
    const platforms = new Set(evidence.map(source => publicPost(source.url)?.source ?? source.source)).size
    const score = Math.min(evidence.length, 4) * 2 + Math.min(platforms, 3) * 3 +
      (latest >= week ? 7 : 0) + (entry.popular ? 2 : 0) + (entry.phase === 'lead' ? 0 : 1)
    entries.push({ ...entry, discovery: { latest, records: evidence.length }, score })
  }
  return entries.sort((a, b) => b.score - a.score || b.discovery.latest.localeCompare(a.discovery.latest))
}

function mergeEditorial(leads) {
  const supplemental = new Map(leads.map(entry => [normalize(entry.term), entry]))
  const editorial = terms.map(entry => supplemental.get(normalize(entry.term)) ?? entry)
  const editorialKeys = new Set(terms.map(entry => normalize(entry.term)))
  const uniqueAdditions = leads.filter(entry => !editorialKeys.has(normalize(entry.term)))
  return [...editorial, ...uniqueAdditions]
}

export function documentedEntries(leads) {
  return mergeEditorial(leads).filter(entry => entry.phase !== 'lead')
}

export function withStableEntryId(entry) {
  const key = normalize(entry.term)
  const original = keyed.get(key)
  return original && original.id !== entry.id && normalize(original.term) === key
    ? { ...entry, id: original.id }
    : entry
}

export function findEntryById(id, leads) {
  const exact = leads.find(entry => entry.id === id)
  if (exact) return exact
  const original = baseById.get(id)
  const replacement = leads.find(entry => entry.reviewedOn && (id === 'community:' + normalize(entry.term) ||
    (original?.dictionary && normalize(entry.term) === normalize(original.term))))
  return replacement ?? original
}

export function catalogPage(phase, offset, leads, sentiment, popularOnly = false, isHistorical = () => false, days = 30) {
  const activeKeys = new Set(leads.map(lead => normalize(lead.term)))
  const liveKeysInDictionary = leads.filter(lead => openIndex.has(normalize(lead.term))).length
  const catalog = [...mergeEditorial(leads), ...openEntries.filter(entry => !activeKeys.has(normalize(entry.term)))]
    .map(entry => withHistoricalPhase(entry, isHistorical))
  const filterPhase = Object.hasOwn(phases, phase)
  const filterSentiment = Object.hasOwn(sentiments, sentiment)
  const view = phase === 'lead' ? recentDiscoveries(catalog, days) :
    catalog.filter(entry => filterPhase ? entry.phase === phase : entry.phase !== 'retired')
  const bucket = view.filter(entry => (!filterSentiment || entry.sentiment === sentiment) && (!popularOnly || entry.popular))
  return {
    total: bucket.length, catalogTotal: catalog.length, popularCount, discoveryDays: phase === 'lead' ? days : undefined,
    original: terms.length, imported: importedCount - liveKeysInDictionary,
    items: bucket.slice(offset, offset + 12).map(abbreviate)
  }
}

export function findEntries(query, leads = []) {
  const normalized = normalize(query)
  if (!normalized) return []
  const lead = leads.find(entry => normalize(entry.term) === normalized)
  const base = keyed.get(normalized)
  const supplemented = base && leads.find(entry => normalize(entry.term) === normalize(base.term))
  const exact = supplemented ?? base ?? lead ?? openIndex.get(normalized)
  if (exact) return [exact]

  const sourceTerms = findTerms(query)
  const liveByKey = new Map(leads.map(entry => [normalize(entry.term), entry]))
  const hits = sourceTerms.map(entry => liveByKey.get(normalize(entry.term)) ?? entry)
  const included = new Set(hits.map(entry => normalize(entry.term)))
  hits.push(...leads.filter(entry => !included.has(normalize(entry.term)) && normalize(entry.term).length >= 3 && normalized.includes(normalize(entry.term))))
  // Prefer a complete phrase, such as “焯了个DJ”, over a shorter piece of the same hit.
  for (let start = 0; start < normalized.length - 2; start += 1) {
    const candidates = phraseBuckets.get(normalized.slice(start, start + 2)) ?? []
    const found = candidates.filter(([key]) => normalized.startsWith(key, start))
      .sort(([a], [b]) => b.length - a.length)[0]
    if (found && !hits.some(entry => entry.id === found[1].id || normalize(entry.term).includes(found[0]))) {
      hits.push(found[1])
      start += found[0].length - 1
    }
  }
  return hits.slice(0, 8)
}

const intents = [
  [/无语|服了|离谱|绷不住|又气又好笑|又气又想笑|哭笑不得/, ['多少有点离谱', '我也是醉了', '难绷', '你干嘛，哎哟', '还有这种操作', '好家伙'], ['无语', '离谱', '哭笑不得', '无奈']],
  [/佩服|厉害|称赞|真棒|太棒|好强|做得好|夸赞|夸人|太强/, ['夯爆了', '厉害了我的哥', '硬核', 'YYDS', '绝绝子', '偏偏你最争气'], ['赞美', '夸赞', '佩服', '厉害']],
  [/感动|感慨|哭了|想哭|忍不住哭|难受|委屈/, ['破防', '心理委员，俺不得劲', '爱你老己，明天见', '敬自己一杯', '哭哭马'], ['感动', '委屈', '难受', '眼泪']],
  [/尴尬|丢人|脚趾抠|社会性死亡|聊不下去/, ['尬聊', '画面太美我不敢看', '社死', '我看不懂，但我大受震撼'], ['尴尬', '冷场', '无地自容']],
  [/上班|打工|下班|同事|加班|不想干/, ['班味儿', '青梅牛马', '躺平', '上班如上坟'], ['打工', '上班', '下班', '同事', '职场']],
  [/羡慕|嫉妒|酸了|好运|运气|祈福|许愿/, ['柠檬精', '锦鲤', '来财'], ['羡慕', '好运', '嫉妒']],
  [/想笑|好笑|憋笑|笑死|搞笑/, ['难绷', '好家伙', '笑不活了', '我看不懂，但我大受震撼'], ['好笑', '绷不住', '憋笑']],
  [/拒绝|回避|不想答|不方便说|敷衍|不想回答/, ['不知道，我的身材很曼妙', '如何呢又能怎', '且行且珍惜'], ['回避', '婉拒', '敷衍']],
  [/回忆|小时候|以前|童年|怀旧|青春/, ['爷青回', '友谊的小船', '蓝瘦香菇'], ['回忆', '怀旧', '童年']],
  [/安慰|鼓励|撑住|打气|坚持|加油/, ['助我破鼎', '奥利给', '爱你老己，明天见', '打call', '敬自己一杯'], ['安慰', '鼓励', '打气', '加油']]
]
const scanText = entry => normalize([entry.term, entry.gloss, entry.tone, entry.topic, ...(entry.tags ?? [])].filter(Boolean).join(' '))
const textById = new Map(baseEntries.map(entry => [entry.id, scanText(entry)]))
const tagSet = new Map(openEntries.map(entry => [entry.id, new Set(entry.tags.map(normalize))]))

export function replyAdvice(query) {
  const text = normalize(query)
  if (!/借钱|借款|借给/.test(text) || !/(?:^|想|怎么|如何|帮我|礼貌|委婉)地?(?:拒绝|婉拒)/.test(text)) return
  return {
    guidance: '借钱涉及双方的期待，玩梗可能让对方误会。可以直接说明边界。',
    plainReply: '不好意思，我这次不方便借钱，希望你理解。'
  }
}

export function suggestEntries(query, sentiment, reviewed = [], isHistorical = () => false) {
  const text = normalize(query).slice(0, 100)
    .replace(/^(我想表达|想表达|怎么形容|如何表达|形容|表示|有没有梗能|想找个梗表达)/, '')
  if (text.length < 2) return []
  const relevant = intents.filter(([test]) => test.test(text))
  const preferred = new Map()
  for (const [, words] of relevant) {
    words.forEach((word, index) => preferred.set(normalize(word), 40 - index * 2))
  }
  const clues = new Set([...relevant.flatMap(([, , keys]) => keys), ...text.match(/[a-z0-9]{2,}/g) ?? []])
  for (let i = 0; i < text.length - 1; i += 1) {
    const bigram = text.slice(i, i + 2)
    if (!/^(我想|就是|有点|一点|自己|的时|但是|怎么|时候|一种|表达|感觉)$/.test(bigram)) clues.add(bigram)
  }
  const reviewedKeys = new Set(reviewed.map(entry => normalize(entry.term)))
  const corpus = [...reviewed, ...baseEntries.filter(entry => !reviewedKeys.has(normalize(entry.term)))]
  const desiredSentiment = Object.hasOwn(sentiments, sentiment) ? sentiment
    : /^(?:我?想|怎么|如何|帮我|我?要)夸/.test(text) ? 'positive' : undefined
  const entries = corpus.filter(entry => (!desiredSentiment || entry.sentiment === desiredSentiment) && !isHistorical(entry))
  return entries.map(entry => {
    const searchable = (entry.reviewedOn ? undefined : textById.get(entry.id)) ?? scanText(entry)
    const tags = tagSet.get(entry.id)
    let points = preferred.get(normalize(entry.term)) ?? 0
    if (searchable.includes(text)) points += 15
    for (const clue of clues) {
      if (tags?.has(clue)) points += 6
      else if (searchable.includes(clue)) points += clue.length
    }
    return { entry, points }
  }).filter(({ points }) => points >= 4)
    .sort((a, b) => b.points - a.points || Number(a.entry.dictionary ?? false) - Number(b.entry.dictionary ?? false))
    .slice(0, 18).map(({ entry }) => entry)
}
