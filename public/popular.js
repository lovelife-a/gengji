const evidence = (when, source, title, url, what, type = '传播记录') => ({
  when, source, title, url, what, type
})
const bili = (when, id, title, what) =>
  evidence(when, '哔哩哔哩', title, 'https://www.bilibili.com/video/' + id + '/', what, '公开视频')
const languageWeekly = 'https://www.shedunews.sh.cn/shanghai/con/2025-12/17/content_29151.html'
const halfYear = 'https://www.digitaling.com/articles/1561293.html'
const jiaReporting = 'https://news.ifeng.com/c/8yJQubh6BSB'
const shoeReporting = 'https://www.tojoyun.com/news/zixun/6a1e07e8120bf20c83603a4e'
const niuReporting = 'https://static.nfnews.com/content/202608/21/c12744423.html'

// Editorial choices based on the requested searches, public use, and documented spread.
const researched = [
  {
    term: '够童', aliases: [], sentiment: 'negative', phase: 'recent', topic: '游戏与弹幕',
    gloss: '英雄联盟主播圈和 B 站弹幕里的调侃，说一段发言或反应「挺幼稚，像小孩」。其中的「童」和部分观众把 B 站戏称为「童站」的用法有关。',
    tone: '有人跟着弹幕自嘲，也有人用它贬低别人的发言。对陌生人直接说容易变成嘲讽。',
    example: '弹幕看到这段互相告状的整活，刷了一排「够童」。',
    reason: '直播切片标题里有实际用例，游戏社区的问答也记录了它的含义。覆盖范围以游戏和直播社区样本为准。',
    evidence: [
      bili('2026', 'BV1NHJe6RErm', '炫神看出场，弹幕刷「够童」', '视频标题保留了弹幕里的用法。'),
      bili('2026-11', 'BV151p36DEDC', '梗百科：够童到底是什么意思？', '视频把够童与够顺、够辛等接梗放在一起解读。'),
      evidence('2026', '虎扑', '英雄联盟社区的网络梗问答', 'https://bbs.hupu.com/644376194-2.html',
        '回帖把它解释为用小孩般的幼稚来调侃别人。', '社区解释')
    ]
  },
  {
    term: '咕咕嘎嘎', aliases: ['gugugaga', 'goo goo ga ga', '菇菇嘎嘎', '咕咕嘎嘎企鹅'],
    sentiment: 'neutral', phase: 'recent', topic: '音效与二创',
    gloss: '模仿婴儿发出的声音。剪辑常用低沉嗓音制造反差，也有人在「凑企鹅」等二次元视频里用它当企鹅叫声。',
    tone: '主要是在模仿音效、装傻或接二创作品的话，含义取决于原视频。',
    example: '这只动画企鹅一出场，评论区全在接「咕咕嘎嘎」。',
    reason: '2026 年的梗解读记录了婴儿语和企鹅二创两类用法。',
    evidence: [
      evidence('2026-11-23', '梗 Wiki', '咕咕嘎嘎的来历与用法', 'https://cnmeme.wiki/entry/%E5%92%95%E5%92%95%E5%98%8E%E5%98%8E',
        '解读婴儿语模仿、反差配音和企鹅二创。'),
      bili('', 'BV1mm9mY9Eyq', '咕咕嘎嘎二创参考', '梗 Wiki 条目所列的来源视频。')
    ]
  },
  {
    term: '嘉欣', aliases: ['女版嘉豪', '嘉欣梗'], sentiment: 'negative', phase: 'recent', topic: '校园与短视频',
    gloss: '在「嘉豪／嘉欣」的网络模仿语境中，「嘉欣」通常指被调侃刻意耍酷、表演感强的女生形象。有人扮演角色自嘲，也有人拿它给别人贴标签。',
    tone: '这是带刻板印象的称呼，遇到同名的人时要看上下文。对身边的人用，容易被听成嘲笑。',
    example: '这段短剧在演校园梗，台词里的「嘉欣」用来模仿一个中二角色。',
    reason: '已有专门解释这个词的短视频，以及记录两种称呼在校园传播的报道。',
    evidence: [
      evidence('2025', '抖音', '十万个梗库之嘉欣', 'https://www.douyin.com/video/7558770586055380262',
        '标题把「嘉欣」和「嘉豪」放在同一模仿语境中。', '公开视频'),
      evidence('2026', '凤凰网转载南风窗', '课堂上的嘉豪、嘉欣，已不敢举手', jiaReporting,
        '报道讨论这些外号如何从短视频传播到学校。')
    ]
  },
  {
    term: '奶娃', aliases: ['奶蛙', '大笑奶龙'], sentiment: 'neutral', phase: 'recent', topic: '表情包与二创',
    gloss: '在 2026 年的表情包语境里，「奶娃」常指一个被魔改的黄色卡通生物，也写作「奶蛙」。二创常拿它夸张的大笑来配离谱或好笑的场面。日常聊天中，「奶娃」也可按字面指小宝宝。',
    tone: '带图片、动画或笑声时，多半是在接表情包梗。',
    example: '朋友发了张大笑的黄色小怪物，我认出是奶娃了。',
    reason: '同名词条和年度现象报道都记录了黄色角色的二创传播。',
    evidence: [
      evidence('2026', '梗吧词典', '奶娃的出处和用法', 'https://www.geng8.com/word/naiwa-2.html',
        '记录「奶娃／奶蛙」两种写法及短视频中的用法。'),
      evidence('2026', '虎嗅', '奶蛙已经成了一种年度现象', 'https://m.huxiu.com/article/4909439.html',
        '文章把奶蛙作为短视频和表情包文化的传播案例。')
    ]
  },
  {
    term: '嘉豪', aliases: ['嘉豪梗'], sentiment: 'negative', phase: 'recent', topic: '校园与短视频',
    gloss: '网友模仿一种校园里卖力耍帅、表演感强的角色，后来也用「嘉豪」嘲笑别人装酷或装成熟。',
    tone: '短剧里的自嘲和给现实中的人起外号是不同语境。把普通名字当成贬称会冒犯同名的人。',
    example: '短片夸张地模仿了校园「嘉豪」的表演风格。',
    reason: '2026 年盘点给出了相关的二创实例，近期报道也记录了这个叫法的使用。',
    evidence: [
      evidence('2026', '数英', '2026 上半年网络热词 TOP30', halfYear, '盘点记录了模仿短视频和校园二创。'),
      evidence('2026-11', '澎湃新闻', '叫嘉豪，怎么了！玩梗莫过界', 'https://www.thepaper.cn/newsDetail_forward_34516765',
        '讨论用这个梗给同名学生贴标签的具体语境。')
    ]
  },
  {
    term: '拉完了', aliases: ['拉完啦', '拉完了档'], sentiment: 'negative', phase: 'recent', topic: '排名与锐评',
    gloss: '在「从夯到拉」的评级里，指表现差到最末一档。口语里也可用来吐槽一个作品、玩法或结果太糟糕。',
    tone: '语气比「一般」重，常见于带夸张成分的排行和测评。',
    example: '前半段节奏还不错，结尾在我这直接拉完了。',
    reason: '知乎讨论记录了这个等级在网络排行视频中的具体含义和使用场景。',
    evidence: [
      evidence('2026', '知乎', '网络热梗「从夯到拉」的评价体系为何流行？',
        'https://www.zhihu.com/question/2012929183374921871/answer/2014664963768231615',
        '回答说明「拉完了」用于评最差的一档，并列举歌曲、游戏等应用场景。', '社区解释'),
      bili('2026', 'BV1eBuu66EWH', '2026 下半年放置挂机游戏从夯到拉', '将这套评价体系用于实际游戏测评。')
    ]
  },
  {
    term: '招笑', aliases: ['太招笑了', '招笑版', '招笑到不行'], sentiment: 'negative', phase: 'recent', topic: '游戏与评论区',
    gloss: '字面是「让人笑」，在评论区常指某个操作、设定或说法离谱得让人笑出声，带嘲讽意味。',
    tone: '自嘲时比较轻，评别人时比「好笑」更尖锐。既可笑某件事，也常用于锐评。',
    example: '这更新把同一个漏洞修回来了，确实有点招笑。',
    reason: '近一年有多条游戏视频把这个词写进标题，表示嘲讽或自嘲。',
    evidence: [
      bili('2026-09-26', 'BV1ZchQ6HEm4', '招笑版新植物：魅惑菇', '标题用「招笑版」形容恶搞设计。'),
      bili('2026-05-25', 'BV1dyGo6QE92', '游戏技能与漏洞吐槽', '作者在标题声讨迟迟未修的漏洞时使用了「招笑」。')
    ]
  },
  {
    term: '下头', aliases: ['光速下头', '下头瞬间', '下头了'], sentiment: 'negative', phase: 'lasting', topic: '情绪与交往',
    gloss: '原本对某个人、作品或事情有好感，受到一句话或某个行为影响，兴趣迅速消失，甚至转为反感。',
    tone: '常见于评价体验、交往或角色行为。说「这个行为让我下头」侧重自己的感受。',
    example: '开始挺喜欢这个角色，看到他撒谎的那一幕就下头了。',
    reason: '早期已有网络新词研究记录，2026 年视频和讨论仍用它评价交往或角色行为。',
    evidence: [
      evidence('2022', '绵阳师范学院学报', '网络新词「上头」「下头」的语义演变',
        'https://journal.yuanpingjia.com.cn/Journal/ArticleDetails/553766', '研究记录「下头」表达好感消失的转义。'),
      bili('2026-11-30', 'BV1wt19zXEwN', '《爱情岛》片段讨论：男主彻底下头', '标题用「下头」评价节目中人物的表现。')
    ]
  },
  {
    term: '哈基米', aliases: ['哈基咪', '哈基米之歌', '哈基米音乐'], sentiment: 'neutral', phase: 'lasting', topic: '配乐与萌宠',
    gloss: '源自《赛马娘》的哼唱空耳。被配到大量猫咪视频后，也常被当作猫咪昵称或指这类配乐、混音二创。',
    tone: '在音乐区可能指一整类混音。在宠物评论里通常是玩笑式称呼。',
    example: '我看的是猫拆纸箱，结果背景又响起了哈基米。',
    reason: '早期报道已梳理猫咪与音乐用法，近期仍有独立混音和串烧。',
    evidence: [
      evidence('2025-02-20', '17173', '游戏表情包是怎么火的',
        'https://news.17173.com/content/02202025/015404938.shtml', '报道追溯空耳、猫咪视频与后续混音。'),
      bili('2026-05-22', 'BV11XLv6mEKW', '哈基米串烧人叫版', 'B 站作者把这类混音组成了串烧。')
    ]
  },
  {
    term: '圆头耄耋', aliases: ['圆头猫爹', '圆头老登'], sentiment: 'neutral', phase: 'lasting', topic: '萌宠与鬼畜',
    gloss: '从一只因圆头和哈气画面走红的橘猫二创而来。网友也用它称呼其他长相圆、神态很凶的猫咪。',
    tone: '可以是玩笑式昵称，也可带有故意逗猫的恶趣味。先看视频在表达什么。',
    example: '小橘趴下时整个头变成一个球，评论里有人叫它圆头耄耋。',
    reason: '已有较早的传播记录，观测窗口内还能找到游戏二创。',
    evidence: [
      evidence('2025-04-11', '新浪财经', '品牌视频使用圆头耄耋表情包引发讨论',
        'https://finance.sina.com.cn/chanjing/wddc/2025-04-11/doc-inesusvv8336666.shtml', '报道记录了较早的表情包用法。'),
      bili('2025-12-12', 'BV1L6mVBJE25', '三国杀自制武将：圆头耄耋', '将猫咪形象改写为游戏角色。')
    ]
  },
  {
    term: '叮咚鸡', aliases: ['叮咚鸡叮咚鸡', '叮咚鸡大狗叫'], sentiment: 'neutral', phase: 'recent', topic: '空耳与洗脑配乐',
    gloss: '模仿带口音的喊话形成的空耳。后来被截取进配乐、鬼畜和儿歌式二创里，接这个音节本身就是玩梗。',
    tone: '常接声音和节奏，用在视频字幕、表情包和朋友间接龙。',
    example: '这个片段又在循环播叮咚鸡，我现在满脑子都是那个节奏。',
    reason: '2026 年报道记录了它在儿童社交和短视频音频里的实际使用。',
    evidence: [
      evidence('2026', '同城资讯', '“叮咚鸡”“库里库里”如何变成小学生专属暗号？',
        shoeReporting, '报道记录年轻受众会反复哼唱和接梗。'),
      evidence('2026', '梗吧词典', '叮咚鸡的出处和用法', 'https://www.geng8.com/word/dingdongji.html',
        '列出喊话空耳和后来配乐的脉络。')
    ]
  },
  {
    term: '库里库里', aliases: ['大东北库里库里', '大东北库里库里摇'],
    sentiment: 'neutral', phase: 'recent', topic: '空耳与动作模仿',
    gloss: '和「大东北」等词连起来哼的短视频口头禅，常和电摇等动作一起被模仿。接梗时主要是在学节奏和声音。',
    tone: '对方提到篮球运动员库里时，也可能只是叫人名。看看周围有没有配乐或舞蹈语境。',
    example: '视频中间突然响起大东北库里库里，屏幕里的角色开始电摇。',
    reason: '2026 年报道记录了这一段音节在短视频和年轻群体里被反复模仿。',
    evidence: [evidence('2026', '同城资讯', '“叮咚鸡”“库里库里”如何变成小学生专属暗号？',
      shoeReporting, '报道并列记录了哼唱和跟跳。')]
  },
  {
    term: '曼波', aliases: ['诗歌剧曼波', '曼波曼波'], sentiment: 'neutral', phase: 'lasting', topic: '配音与二创',
    gloss: '中文短视频里常指《赛马娘》角色待兼诗歌剧相关的「曼波」发音和二创配音。和舞蹈音乐里的曼波同名时，要看画面和语境。',
    tone: '常用于接音效、表情包或鬼畜片段，语气偏搞怪。',
    example: '这个剪辑的转场突然来了句曼波，评论区立刻接上。',
    reason: '较早的媒体解读记录了这套配音，观测窗口内仍有相关游戏剪辑。',
    evidence: [
      evidence('2025-02-20', '17173', '游戏表情包是怎么火的',
        'https://news.17173.com/content/02202025/015404938.shtml', '报道介绍《赛马娘》里的诗歌剧和「曼波」配音。'),
      evidence('2026-02-27', '游戏矩阵', '在曼波的配音里，哈基米获得了赛博永生',
        'https://www.sohu.com/a/990755382_267123', '文章介绍近期的短视频配音用法。')
    ]
  },
  {
    term: 'SBTI', aliases: ['SBTI测试', 'SBTI人格测试'], sentiment: 'neutral', phase: 'recent', topic: '社交与人格测试',
    gloss: '模仿 MBTI 形式的娱乐测试。结果用夸张甚至滑稽的人格名称给日常反应贴标签，很多人把截图发到群里接梗。',
    tone: '适合聊测试里的夸张结果或自嘲。',
    example: '朋友们做完 SBTI，就开始拿结果互相对号入座。',
    reason: '2026 年多家媒体报道了该测试在朋友圈和群聊传播的现象。',
    evidence: [
      evidence('2026-04-14', '新华每日电讯', 'SBTI 爆火后，如何看待娱乐人格测试？',
        'https://news.bjd.com.cn/2026/04/14/11686691.shtml', '报道测试的社交传播及参与者的用法。'),
      evidence('2026-04', '澎湃新闻', 'SBTI 人格测试为何戳中了你？',
        'https://m.thepaper.cn/newsDetail_forward_32956334', '文章给出讨论娱乐标签的具体场景。')
    ]
  },
  {
    term: '牛来', aliases: ['《牛来》', '牛来二创', '牛来了'],
    sentiment: 'neutral', phase: 'recent', topic: '电影与二创',
    gloss: '同名国产动画在 2026 年走红后，网友用片名和素材开展反差式二创，也用它指这种围绕粗粝画面和简单台词形成的玩梗现象。',
    example: '朋友们讨论完电影，开始给它续写自己的牛来版本。',
    reason: '多家报道记录了电影走红以及观众二次剪辑、模仿的现象。',
    evidence: [
      evidence('2026-08', '北京日报客户端', '国产动画《牛来》反向爆火、二创出圈',
        'https://xinwen.bjd.com.cn/content/s6a803c8ae4b03fa51a82f34a.html', '介绍观众如何模仿和传播动画内容。'),
      evidence('2026-08-21', '南方+', '深圳企业扎堆玩梗《牛来》', niuReporting, '记录把片名改成各式「×来」的具体二创。')
    ]
  },
  {
    term: '××来', aliases: ['鹅来', '宝来', '铁来', '牛来体'], sentiment: 'neutral', phase: 'recent', topic: '电影与二创',
    gloss: '套用动画《牛来》的片名，把「牛」换成自己的产品、动物或角色，做一个一看就知道在接梗的标题。',
    example: '他把工作室的猫画成动画主角，片名就起成《猫来》。',
    reason: '2026 年的报道列出了企业及创作者用「×来」改写片名的案例。',
    evidence: [evidence('2026-08-21', '南方+', '《鹅来》《宝来》《铁来》登场', niuReporting,
      '并列展示了多个现实二创标题。')]
  },
  {
    term: '致敬', aliases: ['致敬弹幕', '给你致敬'], sentiment: 'positive', phase: 'recent', topic: '弹幕与共鸣',
    gloss: '用弹幕表达敬意或感谢，常刷在名场面、回忆或值得肯定的创作片段上。网络上也会出现反着说的调侃用法。',
    example: '看到片尾列出幕后团队，我发了条致敬。',
    reason: 'B 站公布该表达为 2025 年度弹幕，报道记录了发送情况和使用场景。',
    evidence: [evidence('2025-12-27', '新浪科技', 'B 站公布 2025 年度弹幕“致敬”',
      'https://finance.sina.com.cn/tech/roll/2025-12-27/doc-inhefqqi1680727.shtml',
      '报道援引 B 站发布的年度弹幕及平台内发送数据。', '平台年度记录')]
  },
  {
    term: 'AI垃圾宣传', aliases: ['AI 垃圾宣传', 'slopaganda'], sentiment: 'negative', phase: 'recent', topic: 'AI 与网络内容',
    gloss: '批评用生成式 AI 批量制作粗糙宣传材料并广泛传播的做法。日常讨论中，“AI 垃圾”还可泛指其他低质生成内容。',
    example: '这批封面和标题换了个颜色就量产了一百条，评论说像 AI 垃圾宣传。',
    reason: '2026 年媒体用这一译名讨论低质生成内容和自动化传播。',
    evidence: [evidence('2026-12-04', '澎湃新闻·湃客', '牛津给“AI 垃圾宣传”颁了个“奖”',
      'https://www.thepaper.cn/newsDetail_forward_34619721', '文中使用这一译名，并讨论低质内容的扩散案例。')]
  },
  {
    term: '我要擦皮鞋', aliases: ['要擦皮鞋', '擦皮鞋梗'], sentiment: 'neutral', phase: 'recent', topic: '配乐与动作模仿',
    gloss: '一段擦皮鞋的台词被改成洗脑配乐，又与「叮咚鸡」「库里库里」等音节拼接。短视频里常配电摇或角色的重复动作。',
    example: '这群动画角色一跳起来，配乐就是我要擦皮鞋。',
    reason: '2026 年报道记录了改编版配乐的拼接方式，以及用户跟唱和学动作的现象。',
    evidence: [evidence('2026', '同城资讯', '“叮咚鸡”“库里库里”如何变成小学生专属暗号？',
      shoeReporting, '报道列出改编歌曲的接梗结构，并描述跟唱。')]
  }
]

function fromReport(title, url, source, when, rows) {
  return rows.map(([term, gloss, example, sentiment = 'neutral', aliases = []]) => ({
    term, aliases, sentiment, example, gloss, phase: 'recent', topic: '网络流行语',
    reason: '盘点记录了该说法的传播场景和可核对的用例。',
    evidence: [evidence(when, source, title, url, '查看盘点中「' + term + '」的相关段落。', '热词盘点')]
  }))
}

const ranked2026 = fromReport('2026 上半年网络热词 TOP30', halfYear, '数英', '2026', [
  ['野生狗奶', '整蛊道具的包装写着永不过期，网友拿夸张的长生设定做二创。', '冰箱里的牛奶不能真当野生狗奶，开封久了还是要扔。'],
  ['胆子肥嘟嘟的', '源于一段外卖聊天截图，把「胆子很大」说成带可爱语气的假装质问。', '你敢把最后一个包子偷吃了，胆子肥嘟嘟的。', 'neutral', ['胆子真是肥嘟嘟的啊', '你的胆子真是肥嘟嘟的啊']],
  ['我就带你去吃刘文祥', '短剧中用请对方吃麻辣烫来安慰人，因郑重承诺和日常小事的反差被模仿。', '今天谁再为加班难过，我就带你去吃刘文祥。', 'positive', ['如果全世界都指责你我就带你去吃刘文祥']],
  ['来杯好茶摇一摇', '茶饮和游戏联名曲的片段，经混音成了二创配乐，常配角色摇摆的动作。', '我给人物走路动画配上了来杯好茶摇一摇。', 'neutral', ['茶需慢慢摇']],
  ['我们不说××，可以说××', '把网络口头禅换成正式词汇的套句，网友常用这种反差做二创。', '我们不说卡死了，可以说程序暂缓响应。', 'neutral', ['我们不说但可以说', '我们不说包的']],
  ['已读乱回', '明明看完了问题，却故意回复一句毫不相干的话。常用来逃避尴尬问题或接搞笑台词。', '问他几点到，他回我「天气不错」，典型的已读乱回。'],
  ['我chovy', '来自直播切片的空耳。常用作突然受气、又要故作镇定的搞怪感叹。', '我chovy，又把咖啡吸管拿成筷子了。', 'neutral', ['我超威', '我 chovy']],
  ['富婆哦，不讲不讲', '把夸别人有钱与故意卖关子两段网络口头禅拼在一起，常用来玩笑接话。', '午饭哪来的龙虾？富婆哦，不讲不讲。', 'neutral', ['富公哦不讲不讲']],
])

const ranked2025 = fromReport('《语言文字周报》2025 十大网络流行语', languageWeekly, '上海教育新闻网', '2025-12-17', [
  ['邪修', '借玄幻小说里的修炼说法，形容某个做法看着走野路子，却意外好用。', '用电饭煲做一整桌饭，这招有点邪修。', 'neutral', ['邪修做饭', '邪修做法']],
  ['魔丸', '借《哪吒》系列角色设定，说一个人的作风有点反常规、不按套路来。', '白天安静听课，游戏里全队的魔丸都是我。'],
  ['灵珠', '与「魔丸」成对使用，形容安静、温和或表现规矩的形象。', '他们一起策划活动，一个点子多，一个像灵珠一样稳。', 'positive'],
  ['高雅人士', '在企鹅跳舞二创里，用很讲究的称呼配滑稽画面，幽默地维持体面。', '哪怕报告还没写完，高雅人士也要先摆正咖啡杯。', 'neutral', ['高雅人士视察中']],
  ['误闯天家', '把偶然走进高门槛的圈子比作闯进天宫，经常用来自嘲不太适应。', '旁边一桌都是做了二十年研究的专家，我只能感叹误闯天家。'],
  ['当个事儿办', '一本正经地答应处理一件小事，利用事情大小和口气的反差逗趣。', '抢最后一块西瓜这件事，我会当个事儿办。', 'neutral', ['当个事办']],
  ['拼好饭', '本来是低价拼单外卖。网友也借「拼好×」造句，调侃把需求合起来省钱。', '票钱太贵，三个人商量了一下，准备拼好票。', 'neutral', ['拼好票', '拼好×']],
])

export const popularTerms = [...researched, ...ranked2026, ...ranked2025].map(term => ({
  id: 'popular:' + term.term, popular: true, ...term
}))
