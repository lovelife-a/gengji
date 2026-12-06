import { archive } from './archive.js'
import { videoTerms } from './video-terms.js'
import { classifySentiment } from './sentiment.js'
import { popularTerms } from './popular.js'
import { recentTerms, recentUseByTerm } from './recent-terms.js'
import { trendTerms } from './trend-terms.js'

export const snapshot = '2026-12-05'
export const windowStart = '2025-12-05'

const annual = 'https://nlp.ccnu.edu.cn/conference/15'
const annual25 = 'https://www.cp.com.cn/Content/2025/12-11/1519412222.html'
const annual26 = 'https://www.thepaper.cn/newsDetail_forward_34600004'
const annualEvidence = (year, what) => ({
  when: String(year), type: '年度记录', title: '年度十大网络用语',
  source: '国家语言资源监测与研究网络媒体中心', url: annual, what
})
const report25 = what => ({
  when: '2025-12-12', type: '年度记录', title: '2025 年度十大网络流行语',
  source: '商务印书馆', url: annual25, what
})
const report26 = what => ({
  when: '2026-12-01', type: '年度记录', title: '《咬文嚼字》发布 2026 年十大流行语',
  source: '澎湃新闻', url: annual26, what
})
const use = (when, id, title, what) => ({
  when, type: '实际使用', title, source: '知乎专栏', url: 'https://zhuanlan.zhihu.com/p/' + id, what
})

export const phases = {
  lead: { title: '近期发现', explanation: '收录近 7 天或 30 天有可核对用例的梗，包含已整理的词、重新出现的老梗和待核实的新线索。' },
  recent: { title: '近年流行', explanation: '近 12 个月有实际用例，或有具体传播实例的专题资料。' },
  lasting: { title: '老梗仍在用', explanation: '有更早的记录，观察窗口内仍找得到实际用例。' },
  archive: { title: '已显年代感', explanation: '有历史热度和淡出报道，当前样本缺少近期用例。' },
  uncertain: { title: '热度未定', explanation: '词库已有释义或历史记录，近期用例还不足以判断现在流不流行。' },
  retired: { title: '历史归档', explanation: '已久未补充新记录，且近期站内很少有人查。归档词可按原词搜索。归档状态只影响本站词库的展示。' }
}

const featured = [
  {
    id: 'hang', term: '夯爆了', aliases: ['夯爆', '从夯到拉', '夯到拉'], phase: 'recent',
    topic: '夸赞与排名', gloss: '把「好到离谱」说得更夸张。排名梗里，「夯」常指最强的一档。',
    tone: '适合朋友聊天或轻松测评。也可能是反讽，先看它在评价什么。',
    example: '这个新版本跑得太顺了，直接夯爆了。',
    reason: '2026 年榜单和知乎测评都记录了这个用法。现有材料支持「这一年流行过」。',
    evidence: [
      use('2026', '2002440161955426427', '2026年流量卡集体倒车，实测几张神卡，直接夯爆！', '测评标题把「夯爆」当作对表现的夸赞。'),
      { when: '2026', type: '社区讨论', title: '网络热梗「从夯到拉」的评价体系为何流行？', source: '知乎问答', url: 'https://www.zhihu.com/question/2012929183374921871/answer/2014664963768231615', what: '社区讨论「夯」在榜单里为何代表顶格评价。' },
      report26('「夯爆了」入选 2026 年度榜单。')
    ]
  },
  {
    id: 'handmade', term: '手搓', aliases: [], phase: 'recent',
    topic: 'AI 与创作', gloss: '亲手动手做出东西。说「手搓 App」时，通常是在强调自己很快做出了一个可用版本。',
    tone: '适合分享创作过程。描述团队成果时可以直接讲清每个人和工具的分工。',
    example: '周末我用 AI 手搓了一个查网梗的网页。',
    reason: '2026 年度榜单和近年技术创作讨论均记录了这个说法。词语本身的历史可以更早。',
    evidence: [
      use('2026-07-09', '2058464937475830653', '爆火极客圈的“手搓神器”，如何成为家庭桌面的“新宠”？', '文章用「手搓」形容极客和普通消费者的动手制作。'),
      report26('「手搓」入选 2026 年度榜单。')
    ]
  },
  {
    id: 'pofang', term: '破防', aliases: ['破大防', '破防了'], phase: 'lasting',
    topic: '情绪表达', gloss: '心理防线被击破。可能是被感动，也可能是被戳中痛处、气到绷不住。',
    tone: '有亲近感时可以用来自嘲。用它评价对方容易被理解为挑衅。',
    example: '看到毕业视频的最后一幕，我一下就破防了。',
    reason: '2021 年已上榜，2026 年的知乎语境仍用它描述被激怒后的反应。',
    evidence: [
      annualEvidence(2021, '「破防」已收录在 2021 年度榜单。'),
      use('2026', '2052009049454011904', '2026年，1800个DeepSeek跟我一起守护艾泽拉斯', '作者谈游戏互动时，用「破防」来描写面对争论的情绪反应。')
    ]
  },
  {
    id: 'mushroom', term: '蓝瘦香菇', aliases: ['蓝瘦，香菇', '蓝瘦 香菇'], phase: 'archive',
    topic: '谐音与怀旧', gloss: '把「难受，想哭」写成谐音。2016 年一段自拍视频带火了这个说法。',
    tone: '用来自嘲会带一点古早互联网的味道。需要安慰别人时，直说感受更妥当。',
    example: '存了一下午的草稿丢了，蓝瘦香菇。',
    reason: '2016 年榜单证明它曾流行；后续报道把它作为淡出的例子。现有样本支持「有年代感」。',
    evidence: [
      annualEvidence(2016, '「蓝瘦香菇」入选 2016 年度榜单。'),
      { when: '2016-11-10', type: '早期报道', title: '另类热词营销能“玩”多久', source: '文汇报', url: 'https://www.whb.cn/zhuzhan/jujiao/20161110/75096.html', what: '报道记录了南宁小伙自拍视频及它被借用的现象。' },
      { when: '2022', type: '淡出报道', title: '网络流行语“流行”在当下', source: '北京日报客户端', url: 'https://xinwen.bjd.com.cn/content/s630ebbc2e4b01fc573cd587c.html', what: '报道以这个词举例说明部分旧热词逐渐淡出。' }
    ]
  },
  {
    id: 'stamina', term: '班味儿', aliases: ['班味'], phase: 'lasting',
    topic: '职场生活', gloss: '用气味打比方，形容人下班后依然显得疲惫、紧绷，或者还在工作状态。',
    tone: '常用于上班族自嘲。对同事当面使用时，注意彼此熟悉程度。',
    example: '放了两天假，我终于把班味儿洗掉了。',
    reason: '2024 年入选年度榜单，2026 年职场文章继续用它形容工作带来的疲惫感。',
    evidence: [
      annualEvidence(2024, '「班味儿」入选 2024 年度榜单。'),
      { when: '2026-01-15', type: '实际使用', source: '8world', title: '“班味”退散！2026打工人生存指南', url: 'https://vibes.8world.com/life/office-stench-3012636', what: '在标题和正文里用「班味」描述上班后的状态。' }
    ]
  },
  {
    id: 'comewealth', term: '来财', aliases: ['八方来财', '来offer', '来 offer'], phase: 'uncertain',
    topic: '音乐与二创', gloss: '借歌曲的记忆点讨个好彩头。把「财」替换成别的事物，也能变成对某种好运的期待。',
    tone: '适合朋友间接龙玩梗。祝福语里根据对方是否熟悉这个梗来决定。',
    example: '论文过了，接下来该来 offer 了。',
    reason: '2025 年底年度榜单有记录。样本需要实际用例来确认近期使用情况。',
    evidence: [report25('榜单把它与歌曲《八方来财》及其衍生句式联系起来。')]
  },
  {
    id: 'rain', term: '雨女无瓜', aliases: ['雨女無瓜'], phase: 'archive',
    topic: '台词与怀旧', gloss: '用谐音说「与你无关」，通常带着故意模仿影视台词的趣味。',
    tone: '适合在熟人之间开玩笑。对陌生人说容易显得敷衍。',
    example: '我买了几杯奶茶？雨女无瓜。',
    reason: '2019 年度榜单收录，后续回顾提到这种说法已较少见。',
    evidence: [
      annualEvidence(2019, '「雨女无瓜」入选 2019 年度榜单。'),
      { when: '2022', type: '淡出报道', title: '过去十年的流行语多有趣', source: 'TOPYS', url: 'https://m.topys.cn/article/33005', what: '回顾文章把它列为较少再见到的旧表达。' }
    ]
  },
  {
    id: 'noburn', term: '不烧心', aliases: [], phase: 'recent',
    topic: '生活用语', gloss: '在网梗里可表示靠谱、让人放心或不踩雷。这个用法与餐饮题材的 AI 漫剧有关。',
    tone: '用来评价产品或服务时可以带点调侃。如果是在描述身体感受，通常按字面理解。',
    example: '这家维修店报价明明白白，贵一点也不烧心。',
    reason: '入选 2026 年度榜单，近期也有独立报道记录了它在 AI 短剧中的具体用法。',
    evidence: [
      report26('「不烧心」入选 2026 年度榜单。'),
      {
        when: '2026-12-04', type: '传播记录', source: '澎湃新闻·湃客',
        title: '“不烧心”在国内火了', url: 'https://www.thepaper.cn/newsDetail_forward_34619721',
        what: '报道记录短剧用这句台词表达吃着舒服和买得放心。'
      }
    ]
  }
]

const priorityTerms = new Set([
  '夯爆了', '手搓', '破防', '班味儿', '来财', '不烧心', '只因', '你干嘛，哎哟', '牢大', '鸡你太美',
  '断货了，厉娜', '中式DNA觉醒', '养龙虾', '进城办事', '奥德赛时期', '难绷', '爱你老己，明天见',
  '做完你的，做你的', '大结果', '活人感', '搭子', '显眼包', '电子榨菜', '××基础，××不基础',
  '不知道，我的身材很曼妙', '心理委员，俺不得劲', '青梅牛马', '赛博对账'
])

export const terms = [
  ...trendTerms,
  ...recentTerms,
  ...popularTerms,
  ...featured,
  ...videoTerms,
  ...archive.filter(term => term.phase === 'recent'),
  ...archive.filter(term => term.phase !== 'recent')
].map(term => ({
  ...term,
  evidence: [...(recentUseByTerm.get(term.term) ?? []), ...term.evidence],
  popular: term.popular ?? priorityTerms.has(term.term),
  sentiment: term.sentiment ?? classifySentiment(term)
})).sort((a, b) => Number(b.popular) - Number(a.popular))

export const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu, '')

export function shortKeyword(value) {
  const term = typeof value === 'string' ? value.trim().normalize('NFKC') : ''
  return normalize(term).length >= 2 && term.length <= 24 &&
    /^[\p{Script=Han}a-z\d ×,、.!?"'·-]+$/iu.test(term) &&
    /[\p{Script=Han}a-z]/iu.test(term) && !/\d{5,}/.test(term) ? term : ''
}

const indexedTerms = terms.map(entry => ({
  entry, phrases: [...new Set([entry.term, ...entry.aliases].map(normalize))]
}))

export function findTerms(query) {
  const normalized = normalize(query)
  if (!normalized) return []
  const exact = indexedTerms.find(({ entry }) => normalize(entry.term) === normalized) ??
    indexedTerms.find(({ phrases }) => phrases.includes(normalized))
  if (exact) return [exact.entry]
  const templates = {
    '××基础，××不基础': /基础\s*[，,、；;]\s*[^，,。！？!?；;]{1,14}不基础/,
    '我们不说××，可以说××': /我们不说[^，,。！？!?；;]{1,16}[，,、；;]\s*(?:但|我们)?可以说[^，,。！？!?；;]{1,16}/
  }
  const matches = indexedTerms.flatMap(({ entry, phrases }) => {
    const phrase = phrases.filter(value => !/^\d+$/.test(value) && normalized.includes(value)).sort((a, b) => b.length - a.length)[0]
    if (phrase) return [{ entry, index: normalized.indexOf(phrase), length: phrase.length }]
    const template = Object.hasOwn(templates, entry.term) ? templates[entry.term].exec(query) : null
    if (template) {
      return [{ entry, index: normalize(query.slice(0, template.index)).length, length: template[0].length }]
    }
    return []
  })
  return matches.sort((a, b) => a.index - b.index || b.length - a.length).map(item => item.entry)
}
