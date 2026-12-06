export const annual2026 = {
  title: '《咬文嚼字》2026 年十大流行语',
  source: '《咬文嚼字》编辑部',
  url: 'https://news.bjd.com.cn/2026/12/01/12050325.shtml',
  terms: ['词元', '手搓', '××友好型', '新大众××', '夯爆了', '不烧心', '中国购物开箱', '大结果', '一人公司', '中式DNA觉醒']
}

const record = (when, source, title, url, what, type = '传播记录') => ({ when, source, title, url, what, type })
const yearRecord = what => record('2026-12-01', annual2026.source, annual2026.title, annual2026.url, what, '年度记录')

export const trendTerms = [
  {
    id: 'token-ai', term: '词元', aliases: [], phase: 'uncertain', topic: 'AI 与创作',
    gloss: '大语言模型处理文本的基本单位，也叫 token。一个词元可以是一个字、一个词的一部分或标点。',
    tone: '讨论 AI 用量、计费或上下文长度时会用到。不同模型对同一段文字的划分可能不同。',
    example: '这份文档太长，输入用掉了不少词元。',
    reason: '榜单显示这个技术词在公众讨论中受到关注，当前样本不足以判断近期使用频率。',
    evidence: [yearRecord('「词元」位列年度榜单首位，榜单说明它和大语言模型的用量计量有关。')]
  },
  {
    id: 'friendly-pattern', term: '××友好型', aliases: ['XX友好型', '友好型'], phase: 'uncertain', topic: '网络句式',
    gloss: '在「友好型」前面加上目标人群、使用场景或系统，表示某个设计对它更好用、更方便。',
    tone: '可以认真描述对某类人的照顾，也可以在评论区调侃一个功能意外地适合某个群体。',
    example: '打开就能试，这种操作流程对新手很友好，堪称新手友好型。',
    reason: '年度榜单收录的是可替换的句式，单个例子的使用频率需另看。',
    evidence: [yearRecord('榜单把「××友好型」作为一个不断派生新表达的句式收录。')]
  },
  {
    id: 'shiliewo', term: '世另我', aliases: ['世界上的另一个我'], phase: 'recent', topic: '共鸣与自嘲', popular: true,
    gloss: '「世界上的另一个我」的缩写。看到别人经历、想法或习惯跟自己很像时，用来表达强烈共鸣。',
    tone: '适合对相似经历表示认同。对方只是随口说过一个相同爱好时，也可以当轻松夸张。',
    example: '开五个文档最后一个都没写完，你是我的世另我。',
    reason: '2026 年的公开报道有具体用法。当前材料足以说明语义和使用场景，首次出现的时间仍待核对。',
    evidence: [record('2026-07-15', '澎湃新闻', '外国诗人读杜甫读出了“世另我”',
      'https://m.thepaper.cn/newsDetail_forward_33571690', '报道用这个说法描述诗人对杜甫人生境况的跨文化共鸣。', '实际使用')]
  },
  {
    id: 'execute-threshold', term: '斩杀线', aliases: ['美国斩杀线'], phase: 'recent', topic: '游戏术语与公共讨论', popular: true,
    gloss: '游戏里指低于某个血量就可能被一击带走的临界点。公共讨论中也借它比喻跌破某个条件后接连受挫。',
    tone: '先看在谈游戏机制还是社会议题。用于现实场景时是比喻，含义要结合具体语境。',
    example: '这个角色还有大招，你这点血已经进斩杀线了。',
    reason: '2026 年的报道和研究记录了这个词在公共讨论中的新语义。游戏用法早于这轮传播。',
    evidence: [
      record('2026-01-22', '中国新闻网', '东西问：美国“斩杀线”究竟“斩杀”了谁？',
        'https://www.chinanews.com/dxw/2026/01-22/10557217.shtml', '访谈把游戏用法和财务脆弱性的社会隐喻放在同一篇文章中解释。'),
      record('2026-02-26', '中国社会科学网', '跨国想象的重构：“斩杀线”的话语生产及社会隐喻',
        'https://cssn.cn/skgz/bwyc/202602/t20260226_5974167.shtml', '文章讨论这个说法如何从游戏语境进入媒体和公共话题。')
    ]
  },
  {
    id: 'ququ', term: '背后蛐蛐', aliases: ['蛐蛐'], phase: 'recent', topic: '评论区与人际表达', popular: true,
    gloss: '背着当事人小声议论或吐槽。单说「蛐蛐」也有这个用法，具体是开玩笑还是指责要看上下文。',
    tone: '熟人间可能是玩笑。用来评价具体的人时，容易被理解为说闲话或指责。',
    example: '想提意见可以当面说，别在背后蛐蛐。',
    reason: '2026 年节目相关公开帖使用了这一表达。这个用例支持释义，未确定最早出处。',
    evidence: [record('2026-08-26', '微博视频号', '节目花絮评论使用“蛐蛐”',
      'https://weibo.com/2/detail/5336087809753970', '公开帖用「蛐蛐」描述两人在节目花絮里小声吐槽。', '实际使用')]
  },
  {
    id: 'jiangsu-football', term: '苏超', aliases: ['江苏省城市足球联赛'], phase: 'recent', topic: '地方足球与地域玩梗', popular: true,
    gloss: '这里指江苏省城市足球联赛。赛事讨论中出现了「叫南哥」「比赛第一，友谊第十四」等城市间玩笑。',
    tone: '聊天里先看是不是在聊江苏足球。同一个简称在国际足球语境也可能指苏格兰超级联赛。',
    example: '看完苏超，我终于跟上了朋友群里的南哥梗。',
    reason: '2025 年赛事出圈，2026 年报道仍沿用这个称呼，并回访了「叫南哥」的现场人物。',
    evidence: [
      record('2025-07-16', '中国记协网', '“苏超”爆火对媒体融合发展路径的启示',
        'https://www.xinhuanet.com/zgjx/2019v/20250716/486ca528c9944aea8f82f50e57195149/c.html', '回顾赛事称呼和多地球迷围绕「南哥」接梗的背景。'),
      record('2026-05-10', '新华日报', '2026“苏超”丨“叫南哥”那小伙子，当消防员了',
        'https://www.jsxc.gov.cn/jsfb/ztxc/202605/t20260510_92575.shtml', '回访当年在南通比赛看台上喊出「叫南哥」的球迷。', '实际使用')
    ]
  },
  {
    id: 'flower-garden', term: '挖呀挖', aliases: ['挖呀挖呀挖', '小小的花园', '花园种花'], phase: 'uncertain', topic: '儿歌与视频二创',
    gloss: '儿歌和手势舞片段走红后，网友保留重复的节奏，把花园、种花等字眼换成其他场景来改编。',
    tone: '常见于怀旧、模仿或夸张重复某个动作。短视频里的早期表演和更早的歌曲来源可以分别查证。',
    example: '在小小的文件夹里面找呀找呀找。',
    reason: '两篇 2023 年报道都记录了传播和改编。近况缺少足够的可核对用例。',
    evidence: [
      record('2023-05-05', '澎湃号·政务', '太魔性！这个假期，你也“挖呀挖”了吗？',
        'https://www.thepaper.cn/newsDetail_forward_22965711', '报道记下《花园种花》曲名和网民模仿传播的情形。'),
      record('2023-05-07', '澎湃号·湃客', '7天涨粉400万，谁制造了“挖呀挖”？',
        'https://www.thepaper.cn/newsDetail_forward_22992906', '梳理教学视频受到关注后，职场等题材出现的二创。')
    ]
  }
]
