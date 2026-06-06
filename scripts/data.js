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
      { text: '"那也行"(打不过就加入)', delta: { energy: -3, rational: 0, drama: -2, social: 2 } },
      { text: '"那确实"(嘴上认同心里翻白眼)', delta: { energy: 0, rational: 5, drama: 6, social: 0 } },
      { text: '"那 nm"(嘴上不说心里已经说了)', delta: { energy: 3, rational: 2, drama: 8, social: -3 } },
      { text: '直接开喷,谁怕谁', delta: { energy: 9, rational: -3, drama: 7, social: 0 } }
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
      { text: '"不在"然后拉黑', delta: { energy: 3, rational: 5, drama: 9, social: -3 } },
      { text: '"在"(开始脑补复合现场)', delta: { energy: -2, rational: -5, drama: 8, social: 3 } },
      { text: '已读不回,看他能编出啥', delta: { energy: 0, rational: 6, drama: 7, social: -2 } },
      { text: '"你哪位?"(假装真的忘了)', delta: { energy: 2, rational: 3, drama: 8, social: 0 } }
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
      { text: '默默关掉,有点羡慕', delta: { energy: -3, rational: 0, drama: 5, social: -2 } },
      { text: '截图发给闺蜜:"看看这个"', delta: { energy: 0, rational: 0, drama: 8, social: 3 } },
      { text: '心想:装啥呢', delta: { energy: 0, rational: 5, drama: 7, social: -2 } }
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
      { text: '秒退群,顺手点个举报', delta: { energy: 6, rational: 5, drama: 2, social: -5 } },
      { text: '潜水蹲守,等有人开始发广告再截图挂人', delta: { energy: -2, rational: 6, drama: 5, social: -3 } },
      { text: '发个"暗中观察.jpg",然后设为免打扰', delta: { energy: 0, rational: 2, drama: 0, social: 3 } },
      { text: '群里直接开麦:"谁拉的我?有什么事吗?"', delta: { energy: 7, rational: 3, drama: 5, social: 2 } }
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
      { text: '"算了,懂我的人不需要解释"(然后深夜 emo)', delta: { energy: -3, rational: -2, drama: 8, social: -3 } },
      { text: '嘴上说"没事没事",心里开始冷暴力', delta: { energy: -2, rational: 3, drama: 6, social: -2 } },
      { text: '写一篇逻辑严密、证据充分的长文发过去', delta: { energy: 2, rational: 8, drama: 6, social: 3 } }
    ]
  },
  {
    q: '约好一起出门,朋友迟到了 20 分钟,你?',
    options: [
      { text: '"没事没事!我也刚到~"(其实已经到了半小时)', delta: { energy: -2, rational: -2, drama: 5, social: 6 } },
      { text: '精确记录迟到分钟数,默默存入大脑记仇数据库', delta: { energy: 0, rational: 6, drama: 7, social: -2 } },
      { text: '已经走了,并发消息:"你猜我在哪"', delta: { energy: 6, rational: 0, drama: 8, social: -3 } },
      { text: '每五分钟一个夺命连环 call:"到了吗到了吗"', delta: { energy: 7, rational: 0, drama: 6, social: 2 } }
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
      { text: '"我当然变了,我又不是化石——你也变了"', delta: { energy: 6, rational: 3, drama: 2, social: 0 } },
      { text: '失眠三天,写五千字日记深度反思人生轨迹', delta: { energy: -3, rational: 0, drama: 9, social: -3 } },
      { text: '"哦。"(内心毫无波动,甚至有点想让他继续说)', delta: { energy: -3, rational: 3, drama: -3, social: -3 } },
      { text: '"你才变了!你全家都变了!!"(立刻开怼)', delta: { energy: 8, rational: -2, drama: 8, social: -2 } }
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
    energy_high: [
      '说走就走指的是真的下一秒就出门了',
      '看到新东西眼睛发光,五分钟后已经在搜下一个',
      '聚会必当 C 位,主动买单不是大方是面子',
      '一进群三秒就开始活跃,没人理也照样自嗨'
    ],
    energy_low: [
      '社交电量 10%,只有遇到同类能续到 200%',
      '说"约个时间"实际上是想再拖一年',
      '"在吗"是世界上最让人焦虑的两个字',
      '出门前要心理建设半小时'
    ],
    rational_high: [
      '出去玩的攻略写得比毕业论文还认真',
      '点外卖备注 200 字,不放葱不放姜不要香菜微辣多醋',
      '看到歪掉的画框会偷偷扶正',
      '聊天发完 5 秒内自己撤回改错别字'
    ],
    rational_low: [
      '冲动消费第一名,后悔退货第一名',
      '装备买齐了,然后再也没碰过',
      '凭感觉做决定,理由是"我觉得"',
      '今天立志当律师,明天想去摆摊'
    ],
    drama_high: [
      '能因为外卖少根葱 emo 一下午',
      '别人一句话能反复琢磨三天三夜',
      '深夜文学创作者,白天装作没事发生',
      '黑名单管理大师,谁都跑不掉',
      '内心戏全是宫斗剧'
    ],
    drama_low: [
      '别人骂你你以为是关心你',
      '什么大事都能"算了算了"过去',
      '记不住仇,因为根本没在乎',
      '钝感力让你避开了 80% 的人际伤害'
    ],
    social_high: [
      '通讯录三千人,每个都说"我们改天约"',
      '朋友圈每天三条,每条都点赞过百',
      '走到哪都能交个朋友,包括地铁站保安',
      '群聊不冒泡会浑身难受'
    ],
    social_low: [
      '微信置顶都是外卖商家',
      '朋友圈三天可见,实际是十年前就懒得发了',
      '群聊全部免打扰,@我也不一定看',
      '一个人吃火锅是基本操作'
    ]
  },
  match_relations: ['最佳战友', '宿敌', '电波同频', '相互沉默', '互相吐槽', '共同发疯', '深夜搭子', '相敬如冰']
};

window.QUESTIONS = QUESTIONS;
window.WORDBANK = WORDBANK;
