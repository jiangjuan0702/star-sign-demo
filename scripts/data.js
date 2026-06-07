// 星座沙雕人设测试 —— 数据层
// 抽象星座生成版:不预设固定星座,根据用户 4 维度答题结果用词库+模板拼出抽象星座
// 维度:energy(能量) / rational(理性) / drama(作精) / social(社交),每项 0-100

const QUESTIONS = [
  {
    q: '周五晚上 10 点,老板微信发"在吗?",你的反应是?',
    options: [
      { text: '秒回:在!(然后开始崩溃)', delta: { energy: 2, rational: -2, drama: 5, social: 3 } },
      { text: '装睡,周一再说', delta: { energy: -3, rational: 3, drama: -2, social: -5 } },
      { text: '已读不回,看他下一句说啥', delta: { energy: 0, rational: 5, drama: 3, social: -3 } },
      { text: '回:在的老板!心里想的是马的', delta: { energy: 3, rational: 0, drama: 4, social: 2 } }
    ]
  },
  {
    q: '朋友群里突然 @ 你,你的第一反应?',
    options: [
      { text: '"咋了咋了??"秒回三连', delta: { energy: 5, rational: -2, drama: 3, social: 8 } },
      { text: '划下去先看是啥事,值不值得回', delta: { energy: -2, rational: 5, drama: 2, social: -3 } },
      { text: '装作没看见,过两小时假装"刚看到"', delta: { energy: -3, rational: 2, drama: 5, social: -5 } },
      { text: '"叫我?"(其实早看到了想被宠)', delta: { energy: 2, rational: 0, drama: 6, social: 5 } }
    ]
  },
  {
    q: '排队时有人插队了,你?',
    options: [
      { text: '立刻拍他肩膀:"哥们儿后面排队"', delta: { energy: 8, rational: 0, drama: 5, social: 3 } },
      { text: '不说话,但全程死亡凝视', delta: { energy: -3, rational: 3, drama: 8, social: -2 } },
      { text: '算了算了,多等两分钟', delta: { energy: -5, rational: 3, drama: -5, social: 0 } },
      { text: '掏出手机开始录视频', delta: { energy: 5, rational: 5, drama: 7, social: 3 } }
    ]
  },
  {
    q: '点奶茶你选哪种?',
    options: [
      { text: '招牌经典款,不踩雷', delta: { energy: -2, rational: 6, drama: -3, social: 0 } },
      { text: '本月新品,做第一个吃螃蟹的人', delta: { energy: 7, rational: -2, drama: 3, social: 5 } },
      { text: '看 15 分钟,最后点了第一眼那杯', delta: { energy: -2, rational: -3, drama: 5, social: 3 } },
      { text: '复杂定制:三分糖去冰加椰果换燕麦奶', delta: { energy: 0, rational: 5, drama: 6, social: -2 } }
    ]
  },
  {
    q: '同事说"那咋了",你下一句最想说?',
    options: [
      { text: '"那咋了嘛~"(真心不觉得有啥,甚至觉得这口头禅挺好玩的)', delta: { energy: 2, rational: 3, drama: -5, social: 3 } },
      { text: '"那也行"(打不过就加入,虽然心里有一丝无语)', delta: { energy: -3, rational: 0, drama: 0, social: 2 } },
      { text: '"那确实"(嘴上认同,心里翻了一百个白眼)', delta: { energy: 0, rational: 4, drama: 6, social: 0 } },
      { text: '"那你说呢?"(直接怼回去,不惯着)', delta: { energy: 7, rational: 2, drama: 6, social: -2 } }
    ]
  },
  {
    q: '周末最理想的安排?',
    options: [
      { text: '睡到自然醒,被窝里刷一天手机', delta: { energy: -8, rational: 0, drama: 2, social: -8 } },
      { text: '约朋友出门,聚会蹦迪 K 歌一条龙', delta: { energy: 8, rational: -3, drama: 3, social: 9 } },
      { text: '一个人去咖啡馆看书拍照', delta: { energy: -2, rational: 5, drama: 4, social: -3 } },
      { text: '出去玩做攻略,精确到分钟', delta: { energy: 3, rational: 8, drama: 2, social: 2 } }
    ]
  },
  {
    q: '前任突然给你发消息说"在吗",你?',
    options: [
      { text: '回了:"什么事？"(没多余情绪,像回一个普通认识的人)', delta: { energy: 0, rational: 7, drama: -5, social: 0 } },
      { text: '已读不回,看他下一句能编出什么花来', delta: { energy: 0, rational: 5, drama: 6, social: -3 } },
      { text: '"在"(然后开始脑补复合后的婚礼场地)', delta: { energy: -2, rational: -5, drama: 9, social: 3 } },
      { text: '"你哪位？"(假装已经删了,甚至真的已经删了)', delta: { energy: 3, rational: 4, drama: 5, social: -3 } }
    ]
  },
  {
    q: '朋友穿了件你觉得很丑的衣服问你好不好看,你?',
    options: [
      { text: '"挺好看的!"(说谎使我快乐)', delta: { energy: 0, rational: 0, drama: 2, social: 5 } },
      { text: '"嗯...有特点"(已尽力)', delta: { energy: -2, rational: 5, drama: 3, social: 0 } },
      { text: '"实话?难看死了"', delta: { energy: 6, rational: 3, drama: 5, social: -2 } },
      { text: '转移话题假装没听见', delta: { energy: -3, rational: 3, drama: 4, social: -3 } }
    ]
  },
  {
    q: '看到群里有人发"砍一刀"链接,你?',
    options: [
      { text: '帮一下,反正举手之劳', delta: { energy: 0, rational: -2, drama: -3, social: 5 } },
      { text: '默默退出群聊', delta: { energy: -3, rational: 5, drama: 5, social: -5 } },
      { text: '装作没看见继续摸鱼', delta: { energy: -3, rational: 3, drama: 0, social: -2 } },
      { text: '@他:"别发了"', delta: { energy: 6, rational: 3, drama: 5, social: 2 } }
    ]
  },
  {
    q: '你最不能忍受的事是?',
    options: [
      { text: '别人不回我消息', delta: { energy: 3, rational: -2, drama: 8, social: 5 } },
      { text: '事情没按计划进行', delta: { energy: 0, rational: 9, drama: 6, social: 0 } },
      { text: '被忽视,被冷落', delta: { energy: 2, rational: -2, drama: 7, social: 7 } },
      { text: '让我做无聊重复的事', delta: { energy: 6, rational: 3, drama: 3, social: 0 } }
    ]
  },
  {
    q: '看到朋友圈有人晒幸福,你?',
    options: [
      { text: '真心点赞,替他开心', delta: { energy: 2, rational: 0, drama: -3, social: 5 } },
      { text: '划过去,内心毫无波动(甚至没看完)', delta: { energy: -3, rational: 5, drama: -5, social: -3 } },
      { text: '有点羡慕,但也是真的替他高兴', delta: { energy: 0, rational: 2, drama: 2, social: 2 } },
      { text: '截图发给闺蜜:"快看这个!"', delta: { energy: 2, rational: -2, drama: 6, social: 5 } }
    ]
  },
  {
    q: '陌生人加你微信,自我介绍是"美女/帅哥你好",你?',
    options: [
      { text: '通过,看他能说出啥花来', delta: { energy: 3, rational: -2, drama: 5, social: 6 } },
      { text: '直接拒绝,删除', delta: { energy: 2, rational: 6, drama: 0, social: -5 } },
      { text: '已读不回挂着', delta: { energy: -3, rational: 3, drama: 3, social: -3 } },
      { text: '回:"麻烦报上姓名学校职业身高体重"', delta: { energy: 5, rational: 8, drama: 7, social: 0 } }
    ]
  },
  {
    q: '聚会上有人讲了个冷笑话全场静默,你?',
    options: [
      { text: '哈哈大笑救场:"哈哈太好笑了!"', delta: { energy: 5, rational: 0, drama: 3, social: 8 } },
      { text: '低头玩手机假装没听见', delta: { energy: -5, rational: 3, drama: 0, social: -7 } },
      { text: '默默吐槽:"这也叫笑话?"', delta: { energy: 2, rational: 5, drama: 5, social: -2 } },
      { text: '我:"我有个更冷的..."', delta: { energy: 6, rational: 0, drama: 5, social: 6 } }
    ]
  },
  {
    q: '你的房间状态通常是?',
    options: [
      { text: '一尘不染,每件物品固定位置', delta: { energy: -2, rational: 9, drama: 5, social: 0 } },
      { text: '看起来乱,但我知道每个东西在哪', delta: { energy: 3, rational: -2, drama: 3, social: 3 } },
      { text: '乱到自己都嫌弃但懒得收', delta: { energy: -5, rational: -5, drama: 0, social: -3 } },
      { text: '每周仪式感大扫除,平时一般乱', delta: { energy: 0, rational: 5, drama: 2, social: 0 } }
    ]
  },
  {
    q: '你和喜欢的人吵架了,你的处理方式?',
    options: [
      { text: '主动认错,只要别冷战', delta: { energy: -2, rational: -3, drama: 7, social: 3 } },
      { text: '冷战到底,看谁先低头', delta: { energy: 0, rational: 5, drama: 9, social: -3 } },
      { text: '心里写好 5000 字小作文,但只说"嗯"', delta: { energy: -3, rational: 3, drama: 8, social: -2 } },
      { text: '直接摊牌:"咱俩聊聊,问题在哪"', delta: { energy: 5, rational: 8, drama: 3, social: 5 } }
    ]
  },
  {
    q: '别人夸你"你真聪明",你的内心 OS?',
    options: [
      { text: '"那当然,我聪明已经不是一天两天了"', delta: { energy: 7, rational: 0, drama: 5, social: 5 } },
      { text: '"过奖过奖,我其实是装的"', delta: { energy: -2, rational: 5, drama: 3, social: 2 } },
      { text: '"他是不是想让我帮他做什么"', delta: { energy: 0, rational: 8, drama: 7, social: -3 } },
      { text: '"啊?真的吗?"(立刻飘了)', delta: { energy: 5, rational: -3, drama: 6, social: 6 } }
    ]
  },
  {
    q: '点外卖时你的状态是?',
    options: [
      { text: '纠结半小时,最后还是下单了常吃的那家', delta: { energy: -3, rational: 0, drama: 4, social: 0 } },
      { text: '五家店横向对比,精算满减组合最优解', delta: { energy: -2, rational: 9, drama: 3, social: -2 } },
      { text: '随便翻,哪个图片看着好吃点哪个', delta: { energy: 5, rational: -5, drama: 0, social: 0 } },
      { text: '把链接发群里:"帮我选一个,求求了"', delta: { energy: -3, rational: -3, drama: 5, social: 5 } }
    ]
  },
  {
    q: '收到一份你完全不喜欢的礼物,你?',
    options: [
      { text: '"哇!太喜欢了!"(脸上笑开花,心里想挂闲鱼)', delta: { energy: 2, rational: 0, drama: 6, social: 5 } },
      { text: '"谢谢..."(放角落,三年后原封不动出现在闲鱼)', delta: { energy: -3, rational: 2, drama: 3, social: 2 } },
      { text: '"这个...我其实不太用得上,可以换吗?"', delta: { energy: 3, rational: 7, drama: 5, social: -2 } },
      { text: '当场拆开脱口而出:"诶这个我好像有了"', delta: { energy: 5, rational: 2, drama: 8, social: -3 } }
    ]
  },
  {
    q: '深夜 12 点,你一般在干嘛?',
    options: [
      { text: '已经睡了三小时了,做梦都在养生', delta: { energy: -5, rational: 7, drama: -3, social: -3 } },
      { text: 'emo 上头,正在翻三年前前前任的朋友圈', delta: { energy: -2, rational: -3, drama: 9, social: -2 } },
      { text: '在外面吃夜宵/喝酒/蹦迪,夜生活刚开始', delta: { energy: 9, rational: -2, drama: 2, social: 8 } },
      { text: '"再看最后一个视频"——已经说了二十遍了', delta: { energy: -2, rational: -5, drama: 2, social: -3 } }
    ]
  },
  {
    q: '被莫名其妙拉进一个"XX项目对接群",你?',
    options: [
      { text: '先看群名和成员,判断是不是正经事再决定退不退', delta: { energy: 0, rational: 7, drama: -3, social: 0 } },
      { text: '秒退群,顺手点个举报', delta: { energy: 5, rational: 5, drama: 2, social: -5 } },
      { text: '设为免打扰,潜水看他们到底要干嘛', delta: { energy: -2, rational: 4, drama: 3, social: -3 } },
      { text: '"谁拉的我?有什么事?"群里直接开麦', delta: { energy: 7, rational: 3, drama: 5, social: 2 } }
    ]
  },
  {
    q: '花钱买了一笔大件之后,你通常会?',
    options: [
      { text: '爽!开心!钱赚来就是花的!', delta: { energy: 7, rational: -5, drama: -2, social: 2 } },
      { text: '立刻打开记账 App,精确计算本月剩余预算', delta: { energy: 0, rational: 9, drama: 3, social: -2 } },
      { text: '半夜醒了开始后悔,第二天申请退款', delta: { energy: 2, rational: 3, drama: 7, social: -2 } },
      { text: '花了多少?不记得了,懒得看账单', delta: { energy: -3, rational: -5, drama: -3, social: 0 } }
    ]
  },
  {
    q: '有人误会你了,你的处理方式是?',
    options: [
      { text: '立刻解释!打电话发语音不能让误会过夜', delta: { energy: 6, rational: 0, drama: 5, social: 5 } },
      { text: '"算了,懂的人不需要解释"(真心不care,说完就忘)', delta: { energy: -2, rational: 5, drama: -5, social: -3 } },
      { text: '嘴上说"没事没事",心里开始默默疏远对方', delta: { energy: -2, rational: 2, drama: 7, social: -3 } },
      { text: '写一篇逻辑严密、证据充分的长文发过去', delta: { energy: 2, rational: 8, drama: 5, social: 3 } }
    ]
  },
  {
    q: '约好一起出门,朋友迟到了 20 分钟,你?',
    options: [
      { text: '"没事没事!我也刚到~"(其实已经到了半小时)', delta: { energy: -2, rational: -2, drama: 6, social: 5 } },
      { text: '"下次注意点哈"(正常表达了不满,说完就翻篇)', delta: { energy: 2, rational: 5, drama: -2, social: 3 } },
      { text: '嘴上说没事,大脑记仇数据库已自动存档', delta: { energy: 0, rational: 5, drama: 7, social: -3 } },
      { text: '已经走了,发消息:"下次别让我等"', delta: { energy: 5, rational: 3, drama: 6, social: -2 } }
    ]
  },
  {
    q: '路边看到一只流浪猫,你的第一反应?',
    options: [
      { text: '"喵喵喵~"(蹲下来试图进行跨物种交流)', delta: { energy: 5, rational: -3, drama: 2, social: 0 } },
      { text: '拍照发群里:"啊啊啊啊快看!好可爱!!!"', delta: { energy: 2, rational: 0, drama: 0, social: 7 } },
      { text: '心里感叹一下好可怜,然后继续走自己的路', delta: { energy: -3, rational: 2, drama: 3, social: -3 } },
      { text: '立刻搜附近宠物医院,开始严肃考虑领养流程', delta: { energy: 3, rational: 7, drama: 3, social: 0 } }
    ]
  },
  {
    q: '手机电量到多少你会开始焦虑?',
    options: [
      { text: '80% 就开始慌了,逢人便问"有充电宝吗"', delta: { energy: 2, rational: 3, drama: 8, social: 3 } },
      { text: '20%,问题不大,这 20% 能撑到地老天荒', delta: { energy: -3, rational: 0, drama: -5, social: -3 } },
      { text: '5%,冲进便利店借充电宝,社交牛逼症瞬间爆发', delta: { energy: 8, rational: -2, drama: 3, social: 7 } },
      { text: '出门标配两个满电充电宝,从不让自己低于 90%', delta: { energy: 0, rational: 8, drama: 6, social: -3 } }
    ]
  },
  {
    q: '去旅行你的风格是?',
    options: [
      { text: 'Excel 行程表精确到分钟,比导游还导游', delta: { energy: 2, rational: 9, drama: 3, social: 0 } },
      { text: '到了再说,迷路也是风景的一部分', delta: { energy: 5, rational: -5, drama: 0, social: 2 } },
      { text: '全程躺酒店,换个城市换个床睡觉罢了', delta: { energy: -8, rational: 0, drama: 2, social: -7 } },
      { text: '一天发八条朋友圈,每个景点至少九宫格', delta: { energy: 3, rational: -2, drama: 5, social: 9 } }
    ]
  },
  {
    q: '有人说"你变了",你的内心反应?',
    options: [
      { text: '"哈哈,人当然会变嘛"(轻松带过,甚至有点开心)', delta: { energy: 3, rational: 3, drama: -3, social: 3 } },
      { text: '"是吗？哪变了？"(好奇追问,想听听对方的观察)', delta: { energy: 2, rational: 5, drama: 1, social: 4 } },
      { text: '"哦。"(内心毫无波动,甚至有点想让他继续说)', delta: { energy: -3, rational: 5, drama: -5, social: -3 } },
      { text: '失眠三天,写五千字日记深度反思人生轨迹', delta: { energy: -3, rational: 0, drama: 9, social: -3 } }
    ]
  },
  {
    q: '面对一个重大决定,你通常怎么做?',
    options: [
      { text: '抛硬币——在硬币飞到空中的瞬间我就知道答案了', delta: { energy: 3, rational: -3, drama: 4, social: 0 } },
      { text: '列利弊清单 + 画决策树 + SWOT 分析,整成 PPT', delta: { energy: -2, rational: 9, drama: 2, social: -3 } },
      { text: '问遍十个朋友,然后选被推荐最多的那个方案', delta: { energy: 0, rational: -3, drama: 3, social: 8 } },
      { text: '拖到 deadline,让命运的洪流替我做选择', delta: { energy: -5, rational: -3, drama: 4, social: -3 } }
    ]
  },
  {
    q: '给喜欢的人打电话之前,你会预演要说的话吗?',
    options: [
      { text: '会!连对方的三种回复都写好剧本了', delta: { energy: 2, rational: 5, drama: 9, social: 2 } },
      { text: '不打,发文字。打电话是反人类操作', delta: { energy: -3, rational: 3, drama: 3, social: -5 } },
      { text: '直接打,即兴发挥,尬了就尬了,谁怕谁', delta: { energy: 7, rational: -3, drama: -2, social: 3 } },
      { text: '打之前先给闺蜜/兄弟模拟一遍,求评分', delta: { energy: 2, rational: -2, drama: 5, social: 7 } }
    ]
  },
  {
    q: '你上一次在别人面前哭是因为什么?',
    options: [
      { text: '昨天。看个 30 秒公益广告,哭到隐形眼镜掉了', delta: { energy: 2, rational: -3, drama: 9, social: 0 } },
      { text: '上个月。被骂完本来没事,同事一句"你还好吗"直接破防', delta: { energy: -2, rational: 0, drama: 7, social: 5 } },
      { text: '记不清了。泪腺是钢铁做的,谢谢', delta: { energy: -3, rational: 7, drama: -5, social: -3 } },
      { text: '从不在人前哭,一个人回家抱着枕头哭成狗', delta: { energy: -3, rational: 3, drama: 8, social: -5 } }
    ]
  },
  {
    q: '"爱和感情"在你生活中实际占多大比重?',
    options: [
      { text: '90%。恋爱脑本脑,没有爱的人生不完整', delta: { energy: 5, rational: -5, drama: 8, social: 3 } },
      { text: '20%。先把这月绩效搞定了再说爱不爱', delta: { energy: -2, rational: 8, drama: -3, social: -2 } },
      { text: '50%。有最好,没有也能活,主打顺其自然', delta: { energy: 0, rational: 3, drama: -3, social: 0 } },
      { text: '0%。已经把所有前任建模分析完,结论:单身最省心', delta: { energy: -2, rational: 9, drama: 5, social: -5 } }
    ]
  },
  {
    q: '如果有个水晶球能告诉你感情的结局,你想知道什么?',
    options: [
      { text: '全部!精确到哪年哪月在哪遇到 ta,GPS 坐标发我', delta: { energy: 6, rational: 3, drama: 7, social: 2 } },
      { text: '不想知道。惊喜和惊吓都是人生体验', delta: { energy: 3, rational: 3, drama: -3, social: 0 } },
      { text: '就问一个问题:我会不会孤独终老', delta: { energy: -3, rational: 0, drama: 9, social: -2 } },
      { text: '不问感情。水晶球能不能告诉我下期彩票号码?', delta: { energy: 0, rational: 7, drama: -3, social: -2 } }
    ]
  },
  {
    q: '看到"月入 3000 如何一年存 10 万"的帖子,你?',
    options: [
      { text: '逐字看完,结论:首先你得有个有钱的爹', delta: { energy: 2, rational: 6, drama: 4, social: -2 } },
      { text: '转发到群:"家人们学习一下"(附狗头)', delta: { energy: 2, rational: -2, drama: 2, social: 7 } },
      { text: '划走。这种标题一年看 800 个,每次看完都想卸载', delta: { energy: -3, rational: 3, drama: 4, social: -2 } },
      { text: '认真做笔记,当晚建了张 Excel 开始规划财务自由', delta: { energy: 3, rational: 9, drama: 3, social: 0 } }
    ]
  },
  {
    q: '工资到账第一天,你的操作是?',
    options: [
      { text: '先转 30% 储蓄,还花呗信用卡,剩下才是生活费——精确到分', delta: { energy: -2, rational: 9, drama: 2, social: -2 } },
      { text: '到账了!立刻清空那个躺了半年的购物车', delta: { energy: 7, rational: -5, drama: 3, social: 2 } },
      { text: '看着余额开心五分钟,然后开始算该请谁吃饭了', delta: { energy: 3, rational: -2, drama: 0, social: 8 } },
      { text: '看一眼,哦到了。继续躺着,钱又不会跑', delta: { energy: -5, rational: 0, drama: -3, social: -3 } }
    ]
  },
  {
    q: '你买的理财突然跌了 30%,你?',
    options: [
      { text: '立刻卖出!止损是成年人最后的底线', delta: { energy: 5, rational: 7, drama: 4, social: 0 } },
      { text: '加仓。别人恐惧我贪婪,别人小亏我破产', delta: { energy: 8, rational: -3, drama: 5, social: 0 } },
      { text: '关掉 App,假装什么都没发生,三个月后再看', delta: { energy: -3, rational: 2, drama: 4, social: -3 } },
      { text: '含泪写千字长文《价值投资者的自我修养》,然后卸载 App', delta: { energy: 3, rational: 0, drama: 9, social: 3 } }
    ]
  }
];
const WORDBANK = {
  energy_high: {
    nouns: ['人来疯', '社交永动机', '显眼包', 'E 人代表', '蹦迪选手', '热场担当', '冲锋号', '行走的麦克风', '永动机', '蹦迪王', '自来熟'],
    actions: ['横冲直撞', '人均破冰', '逢人开麦', '现场喊麦', '拉群摇人']
  },
  energy_low: {
    nouns: ['节能模式', '低电量', '深海贝壳', 'I 人本体', '社恐晚期', '蜷缩生物', '续航 5%', '人形充电宝(没电那种)', '省电版', '被窝精', '低耗能'],
    actions: ['原地装死', '装作没看见', '社交回避', '默默蒸发', '退出群聊']
  },
  rational_high: {
    nouns: ['攻略大师', 'Excel 上瘾者', '计划狂魔', '细节挑刺王', '甲方魂附体', '数据脑', '逻辑怪', '清单侠', '复盘精'],
    actions: ['做足攻略', '列清单', '精确到分钟', '盘逻辑', '挑刺打分']
  },
  rational_low: {
    nouns: ['冲动消费', '直觉型选手', '感性脑', '心情至上', '随缘选手', '今天就是今天', '冲动派', '随缘人', '看心情'],
    actions: ['先下单再说', '凭感觉走', '想啥来啥', '不带脑子']
  },
  drama_high: {
    nouns: ['戏精', '内心戏王者', '玻璃心代言', '情感放大镜', 'emo 制造机', '小作文撰稿人', '心理活动专业户', '记仇本', '玻璃心', 'emo怪', '小作文', '内耗王'],
    actions: ['脑补三季', '内心拍剧', '一秒入戏', '反复琢磨', '阴阳怪气', '越想越气']
  },
  drama_low: {
    nouns: ['佛系玩家', '钝感力 MAX', '心宽体胖', '随便人', '差不多先生', '云淡风轻', '佛系人', '钝感侠', '不计较'],
    actions: ['一笑而过', '算了算了', '不放心上', '左耳进右耳出']
  },
  social_high: {
    nouns: ['搭子王', '群聊话题制造机', '人均联系人', '朋友圈活跃用户', '到处串门', '串门精', '点赞侠', '群宠'],
    actions: ['到处建群', '人均搭子', '连环点赞', '万人迷上线']
  },
  social_low: {
    nouns: ['独行侠', '一人食专业户', '群聊静音员', '已读乱回选手', '消失大师', '神龙见首不见尾', '已读狗', '消失侠', '静默者'],
    actions: ['消失三天', '群聊免打扰', '已读不回', '人间蒸发']
  },
  time: [
    '周二下午', '周三凌晨', '周一早九点', '周五傍晚', '月底最后一天',
    '凌晨三点', '深夜十二点', '上班第一天', '退休前一秒', '发工资前一天',
    '过年回家', '体检前夜', '约会迟到时', '考试前五分钟'
  ],
  scene: [
    '被叫去开会', '被领导找谈话', '被老妈催婚', '被前任艾特', '被甲方改稿',
    '被外卖催评价', '在地铁发呆', '在会议室装忙', '在朋友圈装精致',
    '排队抢演唱会票', '蹲点抢茅台', '深夜下单又退货', '凌晨改 PPT'
  ],
  verbs_abstract: [
    '帮帮', '碎碎念', '咀嚼', '反复横跳', '装睡', '摆烂', '续命', '装忙',
    '报警', '续电', '硬撑', '回血', '掉血', '充电', '断电', '重启'
  ],
  objects: [
    '电子榨菜', '保温杯', '泡面', '火锅', '奶茶', '加班餐', '打工人',
    '工位绿植', '充电宝', '微信红点', '快递盒', '螺蛳粉', '辣条',
    '外卖差评', '凌晨四点的灯', '没充电的手机', '响一半的闹钟'
  ],
  catchphrases: {
    energy_high: ['冲冲冲!', '走起!', '咋了?上!', '我先来!', '开整开整!', '我来了!', '搞起搞起!', '不等了赶紧的!'],
    energy_low: ['别问', '让我躺会儿', '不想动', '电量告急', '想静静', '下次一定', '再说吧', '让我回个血', '能躺着绝不坐着'],
    rational_high: ['先看数据', '我列个清单', '咱先盘一下', '细节决定一切', '这不合理', '我算过了', '等一下我查查', '结论是什么?'],
    rational_low: ['看心情', '随便吧', '先这样吧', '管它呢', '到时候再说', '跟着感觉来', '直觉告诉我', '差不多就行'],
    drama_high: ['你刚才那句话什么意思?', '你是不是在内涵我?', '我都记着呢', '我容易吗我', '你等着', '这事没完', '你怎么不早说?', '越想越亏'],
    drama_low: ['好的好的', '没事没事', '都行都行', '过去就过去了', '没关系啦', '忘了忘了', '不往心里去'],
    social_high: ['一起一起!', '叫上 XX!', '咱搭子约一波', '啥时候聚?', '拉个群!', '带上我!', '来来来!'],
    social_low: ['不去', '我自己去', '群里别 @ 我', '别叫我', '我一个人可以', '免打扰', '下次再说']
  },
  traits: {
    // ========== 格式一：行为预言 —— "你会……" ==========
    behavior: {
      energy_high: [
        '说走就走不是口号——你说完"走"的时候已经在收拾行李了',
        '周五下午说"今晚聚一个"，六点半人已经在饭店了',
        '凌晨三点在群里摇人吃夜宵，居然真的能摇到',
        '出门永远不规划路线，迷路了就当 city walk',
        '朋友说"累了想休息"你说"休息什么休息起来嗨"'
      ],
      energy_low: [
        '手机响了的第一反应：闭眼、翻身、祈祷它自己停',
        '约好的局提前三天开始焦虑，提前一天想好鸽的理由',
        '"下次约"是你最常说的三个字，但"下次"从来没来过',
        '周末最理想的行程：从床到沙发，从沙发到床',
        '被人邀请聚会第一反应是赶紧想一个合理的借口'
      ],
      rational_high: [
        '点外卖前打开三个平台比价，精确计算满减组合最优解',
        '出去玩的攻略比毕业论文还详细，连厕所位置都标注了',
        '朋友说"大概几点到"，你回"预计 14:37 到达"',
        '买了东西必须立刻记账，精确到分',
        '聊天发出去五秒内撤回——改了个错别字'
      ],
      rational_low: [
        '买东西的理由：好看。退货的理由：懒得退',
        '今天立的 flag 明天用来打脸，后天再立一个新的',
        '冲动消费第一名，后悔退货第一名——同一个人',
        '凭感觉做重大决定，理由是"冥冥中觉得"',
        '月初信誓旦旦做预算，第二天忘了预算这回事'
      ],
      drama_high: [
        '能因为外卖少根葱 emo 一下午，但绝不会说出来',
        '对方发"嗯"而不是"嗯嗯"——你已经开始脑补分手了',
        '深夜小作文高产作者，白天装作什么都没发生',
        '别人一句话能反复琢磨三天三夜',
        '已经在脑子里和对方吵完一架了，现实中只说了"没事"'
      ],
      drama_low: [
        '别人骂你你以为是关心，三天后才反应过来',
        '什么事都能"算了算了"过去，佛到身边的人替你着急',
        '记不住仇因为根本没往心里去',
        '被人放鸽子也不生气，自己换个地方继续开心',
        '吵架赢了也不记仇，吵完就问对方要不要一起吃饭'
      ],
      social_high: [
        '通讯录三千人，但深夜想找人聊天还是翻了十分钟',
        '走到哪都能交朋友——地铁保安、快递小哥、便利店阿姨',
        '群聊不冒泡浑身难受，冒了泡没人回直接 emo',
        '聚会上只要有一个不认识的人，三分钟后你们加了微信',
        '人均八百个群，每个群都有不同的人设'
      ],
      social_low: [
        '群聊全部免打扰，@你也不一定看',
        '微信置顶全是外卖商家和快递取件通知',
        '一个人吃火锅是基本操作，一个人唱K是至高享受',
        '朋友圈三天可见，但其实十年前就懒得发了',
        '能打字绝不打电话，能不说话绝不打字'
      ]
    },

    // ========== 格式二：数据标签 —— Spotify 年度总结风 ==========
    stats: {
      energy_high: [
        '今年你共发起聚会 47 次，成功率 83%，人均到场速度超过外卖',
        '你的社交续航：9.7 小时，击败了全国 95% 的用户',
        '年度关键词：「冲」，出现在你的聊天记录里 2,847 次',
        '你今年说"走起"的次数超过了你的年龄',
        '据统计，你平均每天移动距离 = 别人三天的步数'
      ],
      energy_low: [
        '今年你共鸽了 12 次聚会，成功率 100%，理由不重样',
        '你的日均步数：87 步（含从床到厕所）',
        '年度状态：「躺」，一周有五天处于节能模式',
        '社交电池容量：5%，待机三天，使用三十分钟',
        '周末离开床的最远距离：3.5 米（去拿外卖）'
      ],
      rational_high: [
        '本年度共创建 Excel 27 份，其中 19 份用于非工作场景',
        '外卖比价耗时：平均每单 8.5 分钟，年省金额够买一杯奶茶',
        '决策正确率：87%（基于事后 SWOT 复盘分析）',
        '你的手机备忘录里存着 63 条待办，其中 61 条已打过勾',
        '你给朋友发的纠错信息累计 326 条，被拉黑 0 次（朋友惯着你）'
      ],
      rational_low: [
        '冲动消费次数：73 次，其中 68 次第二天后悔',
        '年度计划完成率：3%（全部集中在 1 月 1-3 日）',
        '看心情做决定的次数：无法统计，因为没记录',
        '本年度共立 flag 29 个，存活最长的：4 天',
        '购物车里有 156 件东西，清空后又加了 158 件'
      ],
      drama_high: [
        '深夜小作文产量：年均 48 篇，公开发表率：0%',
        '今年脑补的剧情可拍 7 季连续剧，实际发生对话不超过 3 句',
        '内心戏时长：日均 2.3 小时，主要集中在睡前和看到前任动态时',
        '累计记仇 89 条，其中 72 条对方完全不知道',
        '拉黑-放出的循环次数：16 次（同一个人）'
      ],
      drama_low: [
        '今年你在意过的事：共 3 件，全忘了',
        '钝感力评分：97 分，免疫了 89% 的人际伤害',
        '别人对你说的狠话，记住率：0%',
        '本年度说"算了"的次数：太多，懒得统计',
        '生气持续时间：平均 4 分钟，最久记录：吃完饭就好了'
      ],
      social_high: [
        '微信好友：3,287 人，实际认识约 400 人，深夜能聊的：0 人',
        '年度朋友圈发布：412 条，点赞总数 28,000+，删除数 37 条（没人理）',
        '建群数量：36 个，存活超过一个月的：8 个',
        '你的搭子类型分布：饭搭子 5 人 / 电影搭子 3 人 / 吐槽搭子 12 人',
        '今年你认识的新朋友：127 人，记住名字的：约一半'
      ],
      social_low: [
        '微信好友：86 人，其中 40 个是外卖/快递/物业',
        '年度朋友圈发布：2 条（一条新年快乐，一条转发抽奖）',
        '群聊免打扰数：23 个，@你未读数：正在累积中',
        '今年拒绝的聚会邀请：全部，拒绝方式：已读不回',
        '一个人完成的活动：火锅 ×8、电影 ×15、KTV ×4、旅行 ×2'
      ]
    },

    // ========== 格式三：金句锐评 —— 适合截图传播 ==========
    roast: {
      energy_high: [
        '你不是精力旺盛，你是静不下来的多动症',
        '社交续航比你手机还强——问题是你手机一天三充',
        '人来疯不是病，是你的出厂设置',
        '永动机本机，插电的那种，拔了电还能跑',
        '静不下来的不是屁股，是灵魂'
      ],
      energy_low: [
        '能躺着绝不坐着，能坐着绝不站着，能站着……不可能',
        '你的能量条是 iPhone 用三年的那种——最后 1% 还能撑半天',
        '出门需要心理建设，建设完已经天黑了',
        '别人的日常：早 C 晚 A；你的日常：早困晚困',
        '你的理想周末：当一株植物，只进行光合作用'
      ],
      rational_high: [
        '你的人生没有意外，只有没列入 Excel 的项',
        '连点奶茶都要 SWOT 分析——三分糖还是五分糖是个战略决策',
        '理性是你的人设，挑刺是你的本能',
        '别人旅行用脚，你用 Excel，你的 Excel 比导游还专业',
        '你的大脑是一台永不停机的纠错机器，已经过热警告了'
      ],
      rational_low: [
        '冲动是魔鬼，你是魔鬼的 VIP 客户',
        '做决定靠感觉，后悔也靠感觉，下次还靠感觉',
        '三分钟热度冠军，但每三分钟都很真诚',
        '佛系不是态度，是确实想不清楚',
        '今天立的 flag 明天就变成风筝——飞了，找不到了'
      ],
      drama_high: [
        '内心戏密度堪比甄嬛传第七季',
        '一句话能写三千字读后感，连标点符号都不放过',
        '你不是敏感，你是高精度情绪传感器——分辨率 8K',
        '脑补能力：专业级，可以直接给国产剧当编剧',
        '嘴上说"没事"，心里已经写完遗书并公证了'
      ],
      drama_low: [
        '钝感力是你的超能力，也是你的人设',
        '什么都能"算了算了"——被人插队、被人鸽、被人骂，全都算了',
        '记仇？你连昨天吃了什么都记不住',
        '佛到让人怀疑你是不是真的在地球生活过',
        '世界以痛吻你，你："没事没事，你也不是故意的"'
      ],
      social_high: [
        '通讯录三千人，深夜能说话的只有 ChatGPT',
        '走到哪交到哪——医院候诊、地铁换乘、排队做核酸，处处是社交场',
        '群聊是你的主场，冷场是你的宿敌',
        '朋友圈是你的个人发布会，没人点赞就偷偷删掉重发',
        '社交牛逼症晚期，已放弃治疗，医生都不想管了'
      ],
      social_low: [
        '微信群全静音，包括家庭群——你妈找你只能打电话',
        '一个人吃饭看电影唱K，一个人活成一个团队',
        '社恐不是病，是你的出厂设置，且不打算刷机',
        '朋友圈三天可见，其实三年没更新过了',
        '独行侠不需要解释，需要的是空间和免打扰'
      ]
    },

    // ========== 极端档位专属（|raw| > 80 才入池） ==========
    extreme: {
      energy_high: [
        '你的精力旺盛到连咖啡因都自愧不如',
        '凌晨四点的城市你比环卫工人还熟悉'
      ],
      energy_low: [
        '离开床的最远距离记录保持者：外卖柜',
        '你的运动量主要来自翻身和打哈欠'
      ],
      rational_high: [
        '你的旅游攻略精确到每个景点上午还是下午拍照光线最好',
        '帮朋友分析感情问题会列出 SWOT 矩阵和风险评估报告'
      ],
      rational_low: [
        '同一件东西买了退、退了买，三次之后决定——留着但不拆',
        '你做决策的方法：抛硬币，不是看结果，是看硬币在空中时你希望哪面'
      ],
      drama_high: [
        '已经为还没发生的事写了三版应对方案和两版应急预案',
        '你的黑名单管理得比通讯录还精细——分组、标签、备注一应俱全'
      ],
      drama_low: [
        '就算世界末日，你也会说"算了，反正大家都一起"',
        '生气这件事对你来说太耗能了，不值得，不如睡觉'
      ],
      social_high: [
        '地铁上能和陌生人聊到下车加微信，对方也很迷惑自己怎么加了你',
        '你的生日派对规模堪比小型演唱会，来的人一半你不认识'
      ],
      social_low: [
        '外卖备注永远写"放门口不要敲门不要打电话不要发消息"',
        '有人敲门你装不在家，哪怕电视正放着声音'
      ]
    },

    // ========== 跨维度 combo ==========
    combo: {
      'energy_high+drama_high': [
        '聚会上是 C 位，回家对着天花板 emo 到凌晨三点——双面人生',
        '白天社交牛逼症，深夜网抑云资深会员，切换只需一秒'
      ],
      'energy_high+social_high': [
        '不是在组局就是在去局的路上，网约车司机都认识你了',
        '社交永动机 × 社交牛逼症：双重 buff 叠加，无人能挡'
      ],
      'energy_high+rational_low': [
        '先冲了再说——然后开始后悔，然后继续冲，循环播放',
        '行动力满格，思考力偶尔掉线，但掉线了也不影响行动'
      ],
      'energy_low+drama_high': [
        '肉体在床上一动不动，大脑已经演完一部八十集连续剧',
        '躺在床上脑补完了一生，实际上脚还没沾地'
      ],
      'energy_low+social_low': [
        '微信运动日均 50 步，手机屏幕使用时间 12 小时——纯看，不聊',
        '顶级 i 人，社交圈：自己、手机、外卖员（非必要不交流）'
      ],
      'drama_high+rational_high': [
        '写小作文也要先列提纲，论点论据结论缺一不可，参考文献待补充',
        'emo 也要 emo 得有逻辑，哭之前先做情绪 SWOT 分析'
      ],
      'drama_high+social_high': [
        '群里的每一个瓜你都吃过，每一出戏都有你的角色——最佳配角奖',
        '既是群里的戏精又是群里的瓜农，自产自销，产业链完整'
      ],
      'drama_high+social_low': [
        '一个人默默 emo，emo 完了也没人知道——这正是你喜欢的',
        '内心戏全是独角戏，从不需要观众，有观众反而演不好'
      ],
      'rational_high+social_low': [
        '攻略做得比旅行社还全，但每次都是一个人去——攻略里只写单人份',
        '一个人做的计划比一个部门还详细，执行者也始终只有一个人'
      ],
      'rational_high+drama_low': [
        '朋友哭诉你帮忙分析，分析完给出三步解决方案，忘了安慰',
        '你解决问题的方式：逻辑分析 + 行动计划，不包含情绪安抚模块'
      ],
      'energy_high+rational_high': [
        '做攻略的是你，执行攻略的是你，催人出发的也还是你——全能型选手',
        '效率之王本王，从想到做只需要 3 秒，中间没有犹豫环节'
      ],
      'energy_low+drama_low': [
        '佛系到你妈以为你抑郁了，你说没有，只是真的懒得动',
        '世界内卷，你躺平。世界躺平，你已经睡着了。永远慢世界一步但不在乎'
      ],
      'drama_low+social_high': [
        '随叫随到的体质，不记仇的性格，行走的团建润滑剂',
        '人人都喜欢你，因为你从不生气——其实是懒得生气，生气太累了'
      ],
      'rational_low+social_high': [
        '凭感觉组局，组完局不知道去哪，到了再说——每次都意外地好玩',
        '冲动组局大师，说不清楚为什么聚但就是聚了，而且大家还都来了'
      ],
      'rational_low+drama_high': [
        '明知道冲动会后悔但还是冲，冲完开始 emo，emo 完说下次不了——下次继续',
        '感性驱动行动，行动产生后悔，后悔驱动下一轮感性行动——完美闭环'
      ]
    }
  },
  match_relations: ['最佳战友', '宿敌', '电波同频', '相互沉默', '互相吐槽', '共同发疯', '深夜搭子', '相敬如冰']
};

window.QUESTIONS = QUESTIONS;
window.WORDBANK = WORDBANK;
