export const sentiments = {
  positive: '褒义',
  neutral: '中性',
  negative: '贬义'
}

const reviewed = {
  positive: [
    '夯爆了', '高端大气上档次', '喜大普奔', '萌萌哒', '厉害了我的哥',
    '打call', '真香', 'YYDS', '绝绝子', '硬核', '奥利给', '锦鲤',
    '情绪价值', '偏偏你最争气', '含金量还在上升', '爱你老己，明天见',
    '敬自己一杯', '来财', '不烧心', '助我破鼎', '泰裤辣', '烟火气', '松弛感',
    '牛逼', '牛批', '牛掰', '太顶了', '稳了', '666'
  ],
  neutral: [
    '只因', '牢大', '鸡你太美', '破防', '显眼包', '搭子', '佛系', '躺平',
    '吃瓜群众', '手搓', '班味儿', '云监工', '主打一个', '谷子', '电子榨菜',
    '官宣', 'C位', '难绷', '啊对对对', '好家伙', '老铁', '我佛了', '抽象',
    '从从容容、游刃有余', '是个狠人', '还有这种操作', '有钱就是任性',
    'XX文学', '杀疯了', '绷不住了', '上头', '入坑', '哈人', '逆天',
    '你干嘛，哎哟'
  ],
  negative: [
    '杠精', '油腻', '辣眼睛', '尬聊', '我也是醉了', '柠檬精', '下头',
    '扎心了，老铁', '伤害性不高，侮辱性极强', '画面太美我不敢看',
    '然并卵', '没救了', '酸鸡', '普信男', '普信女', '韭菜', '割韭菜',
    '牛马', '阴阳怪气', '无语子', '无语', '缝合怪', '玻璃心', '乐子人'
  ]
}
const overrides = new Map(Object.entries(reviewed).flatMap(([sentiment, terms]) =>
  terms.map(term => [term.toLowerCase(), sentiment])))

const tags = {
  positive: /^(褒义|正面|正向|夸赞|夸奖|夸人|赞美|称赞|赞赏|欣赏|喜欢|喜爱|鼓励|打气|祝福|祝贺|感谢|安慰|认可|好评|应援)$/u,
  negative: /^(贬义|负面|嘲讽|嘲笑|讽刺|反讽|鄙视|嫌弃|反感|厌恶|不满|挖苦|辱骂|骂人|侮辱|攻击|冒犯|指责|批评|贬低|羞辱|阴阳怪气)$/u
}
const cues = {
  positive: /表达(?:喜爱|欣赏|肯定|赞赏|赞美|敬佩|认同|美好祝愿|祝福|感谢)|(?:用来|用于|常用来|可以|用以)(?:夸(?!张|大|口|耀)|称赞|赞美|表扬|打气|祝福|鼓励)|(?:是|带有)(?:一个)?(?:明显的|很强的)?(?:褒义|正面评价)|最高评价|最高赞誉/u,
  negative: /表达(?:不满|鄙视|不屑|嫌弃|轻蔑|反感|嘲讽)|(?:用来|用于|常用来|用以)(?:嘲讽|嘲笑|挖苦|贬低|鄙视|骂人|侮辱|指责|批评|抱怨)|(?:是|带有)(?:一个)?(?:明显的|很强的)?(?:贬义|负面评价)|有(?:很强的)?(?:攻击性|冒犯性)|调侃(?:别人的)?(?:失败|无能|小气|愚蠢)/u
}
const mixed = /褒贬皆可|可褒可贬|亦褒亦贬|褒贬不一|褒贬都有|视语境|看语境|取决于语境|既.{0,32}(?:夸|赞美|表扬).{0,32}(?:也|又).{0,15}(?:损|讽|踩|贬|吐槽|反话)|可(?:以)?(?:夸|赞美).{0,32}(?:也|又).{0,15}(?:损|讽|踩|贬|吐槽|反话)/u

export function reviewedSentiment(term) {
  return overrides.get(term.toLowerCase())
}

export function classifySentiment({ term, gloss = '', tone = '', tags: labels = [] }) {
  const override = reviewedSentiment(term)
  if (override) return override

  const text = gloss + ' ' + tone
  if (mixed.test(text)) return 'neutral'
  const positive = labels.some(tag => tags.positive.test(tag)) || cues.positive.test(text)
  const negative = labels.some(tag => tags.negative.test(tag)) || cues.negative.test(text)
  if (positive === negative) return 'neutral'
  return positive ? 'positive' : 'negative'
}
