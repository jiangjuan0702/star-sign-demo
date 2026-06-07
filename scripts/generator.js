// 抽象星座生成器
// 输入:用户答题累计的 4 维度向量 {energy, rational, drama, social}
// 输出:一个抽象星座对象,包含 name(座名)、title(称号)、tagline、traits、catchphrase、match、scores

(function () {
  const W = window.WORDBANK;

  // ============================================================
  // 工具:从数组随机抽一个
  // ============================================================
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // 从数组随机抽 n 个不重复
  function pickN(arr, n) {
    const copy = arr.slice();
    const out = [];
    for (let i = 0; i < n && copy.length; i++) {
      const idx = Math.floor(Math.random() * copy.length);
      out.push(copy.splice(idx, 1)[0]);
    }
    return out;
  }

  // ============================================================
  // 维度 -> 档位(high / low / mid)
  // 35 题各 delta 累加,理论范围约 -160~+160,用 ±40 作为 mid 阈值
  // ============================================================
  function tier(v) {
    if (v > 40) return 'high';
    if (v < -40) return 'low';
    return 'mid';
  }

  // 取该维度高分还是低分的词库子集 key
  function bucketKey(dim, t) {
    if (t === 'mid') return null;
    return `${dim}_${t}`;
  }

  // 把维度分数归一到 0-100(给雷达图用)
  // 输入范围约 -160~+160,映射到 0~100
  function normalize(v) {
    const n = Math.round(((v + 160) / 320) * 100);
    return Math.max(0, Math.min(100, n));
  }

  // ============================================================
  // 生成抽象星座座名
  // 星座名控制在 ≤6 字(含『』座 3 字符,内容 ≤3 字)
  // 模板: 短名词 / X系 / N度 / X者 / 叠字
  // ============================================================
  function generateName(dims) {
    const sorted = Object.entries(dims)
      .map(([k, v]) => ({ dim: k, val: v, abs: Math.abs(v) }))
      .sort((a, b) => b.abs - a.abs);

    const top = sorted[0];
    const topKey = bucketKey(top.dim, tier(top.val));
    const topBucket = topKey ? W[topKey] : null;

    const MAX_LEN = 6; // 『』座 = 3 chars, content ≤ 3
    const candidates = [];

    // 1. 短名词(≤3字): 『戏精』座 / 『独行侠』座 / 『emo怪』座
    if (topBucket) {
      const shortNouns = topBucket.nouns.filter(function (n) { return n.length <= 3; });
      for (var si = 0; si < Math.min(shortNouns.length, 4); si++) {
        candidates.push('『' + shortNouns[si] + '』座');
      }
    }

    // 2. X系: 『佛系』座 / 『卷系』座 / 『浪系』座
    var styleTags = ['佛', '卷', '浪', '宅', '丧', '摆', '摸', '野', '奶', '盐', '酷', '甜', '躺', '牛'];
    candidates.push('『' + pick(styleTags) + '系』座');

    // 3. N度: 『37度』座 / 『99度』座
    var degrees = [9, 25, 36, 37, 42, 45, 52, 66, 72, 88, 99];
    candidates.push('『' + pick(degrees) + '度』座');

    // 4. 单字+者: 『摆者』座 / 『卷者』座
    var actTags = ['摆', '卷', '摸', '装', '躺', '冲', '熬', '蹲', '浪', '佛', '宅', '牛'];
    candidates.push('『' + pick(actTags) + '者』座');

    // 5. 叠字: 『呜呜』座 / 『哈哈』座
    var redupTags = ['呜', '哈', '啧', '嗯', '嗐', '嘻'];
    candidates.push('『' + pick(redupTags) + pick(redupTags) + '』座');

    // 6. 中二单字: 『燃』座 / 『废』座
    var soloTags = ['燃', '废', '稳', '浪', '宅', '野', '佛', '卷', '摆', '冰', '酷'];
    candidates.push('『' + pick(soloTags) + '』座');

    // mid 维度加通用选项
    if (tier(top.val) === 'mid') {
      candidates.push('『人间』座');
      candidates.push('『平均』座');
      candidates.push('『随便』座');
    }

    // 过滤 ≤6 字,随机选一个
    var valid = candidates.filter(function (s) { return s.length <= MAX_LEN; });
    if (valid.length > 0) return pick(valid);
    return '『抽象』座'; // 兜底, 正好 5 字
  }

  // ============================================================
  // 生成称号(title)— 一句短的人设标签
  // ============================================================
  function generateTitle(dims, tiers) {
    // 取最极端的两维拼
    const sorted = Object.entries(dims)
      .map(([k, v]) => ({ dim: k, val: v, abs: Math.abs(v) }))
      .sort((a, b) => b.abs - a.abs)
      .filter(x => tier(x.val) !== 'mid');

    if (sorted.length >= 2) {
      const a = bucketKey(sorted[0].dim, tier(sorted[0].val));
      const b = bucketKey(sorted[1].dim, tier(sorted[1].val));
      let n1 = pick(W[a].nouns);
      let n2 = pick(W[b].nouns);
      // 防止两个相同(不同 bucket 几乎不可能撞,但 a/b 同维度不同档位则可能,保险起见)
      let safety = 5;
      while (n2 === n1 && safety-- > 0) n2 = pick(W[b].nouns);
      return `${n1} × ${n2}`;
    }
    if (sorted.length === 1) {
      const a = bucketKey(sorted[0].dim, tier(sorted[0].val));
      return `资深${pick(W[a].nouns)}`;
    }
    return '人间平均型选手';
  }

  // ============================================================
  // 生成 tagline(一句锐评)
  // ============================================================
  function generateTagline(dims) {
    // 每个维度档位多条锐评,随机抽取,保证同样底色的人每次看到不同话术
    const pool = {
      energy_high: [
        '精力旺盛得像吃了三杯美式,连人带魂都在线。',
        '人类永动机代名词,社交续航比你手机还久。',
        '不是在搞事情,就是在去搞事情的路上。'
      ],
      energy_low: [
        '日常电量 5%,充电要充三天,放电只用十分钟。',
        '别人早起是学习,你早起是重启系统。',
        '能躺绝不坐,能坐绝不站,能站...不可能的。'
      ],
      rational_high: [
        '做啥都要列清单,连点奶茶都能整出 Excel。',
        '攻略写得比毕业论文还认真,出去玩像在做项目汇报。',
        '你的人生信条:没有数据就没有发言权。'
      ],
      rational_low: [
        '凭直觉做决定,然后凭直觉后悔。',
        '买东西的逻辑:好看 → 下单 → 然后呢?不知道。',
        '今天立的 flag,明天用来打自己的脸。'
      ],
      drama_high: [
        '内心戏密度堪比甄嬛传第七季,每句话都能写三千字读后感。',
        '一句话能脑补出一部 80 集连续剧,还自带前情提要。',
        '深夜小作文高产作者,白天装作没事发生。',
        '已经在脑子里跟对方吵完一整架了,现实中只说了 "嗯"。'
      ],
      drama_low: [
        '什么大事都能"算了算了"过去,佛系到亲妈着急。',
        '钝感力是你的超能力,80% 的人际伤害直接免疫。',
        '记不住仇,因为根本没往心里去,主打一个心大。'
      ],
      social_high: [
        '通讯录三千人,但深夜想哭只能找 ChatGPT。',
        '走到哪都能交个朋友,包括小区保安和快递小哥。',
        '群聊不冒泡浑身难受,冒了泡没人回直接 emo。'
      ],
      social_low: [
        '群聊全静音,@我也不一定看,你别有意见。',
        '微信置顶全是外卖商家和取件通知。',
        '一个人吃火锅是基本操作,一个人唱 K 是至高享受。'
      ]
    };

    const lines = [];
    ['energy', 'rational', 'drama', 'social'].forEach(function (d) {
      const t = tier(dims[d]);
      if (t !== 'mid' && pool[d + '_' + t]) {
        lines.push(pick(pool[d + '_' + t]));
      }
    });

    if (lines.length === 0) {
      return '中庸是你最大的特点,平均到让 AI 都不知道夸你啥。';
    }
    // 随机挑 1-2 句拼起来
    const n = lines.length >= 2 ? 2 : 1;
    return pickN(lines, n).join(' ');
  }

  // ============================================================
  // ============================================================
  // 生成 traits 数组(3 条特质)
  // 方案D: 三格式分层 + combo + 极端档位
  // ============================================================
  function generateTraits(dims) {
    var dimOrder = ['energy', 'rational', 'drama', 'social'];
    var tiers = {};
    dimOrder.forEach(function(d) { tiers[d] = tier(dims[d]); });

    var extreme = dimOrder.filter(function(d) { return tiers[d] !== 'mid'; });

    // 分格式收集池子
    var pools = { behavior: [], stats: [], roast: [] };

    dimOrder.forEach(function(d) {
      var t = tiers[d];
      if (t === 'mid') return;
      var key = d + '_' + t;
      if (W.traits.behavior[key]) {
        pools.behavior.push.apply(pools.behavior, W.traits.behavior[key]);
      }
      if (W.traits.stats[key]) {
        pools.stats.push.apply(pools.stats, W.traits.stats[key]);
      }
      if (W.traits.roast[key]) {
        pools.roast.push.apply(pools.roast, W.traits.roast[key]);
      }
      // 极端分数(|raw|>80)混入extreme条目到stats池
      if (Math.abs(dims[d]) > 80 && W.traits.extreme && W.traits.extreme[key]) {
        pools.stats.push.apply(pools.stats, W.traits.extreme[key]);
      }
    });

    // 从每个格式各抽一条
    var behavior = pick(pools.behavior);
    var stats = pick(pools.stats);
    var roast = pick(pools.roast);

    // Combo: 2+ 个非 mid 维度时, 40% 概率把 stats 位替换成跨维度 combo
    if (extreme.length >= 2 && W.traits.combo && Math.random() < 0.4) {
      var shuffled = extreme.slice().sort(function() { return Math.random() - 0.5; });
      var found = false;
      for (var i = 0; i < shuffled.length - 1 && !found; i++) {
        for (var j = i + 1; j < shuffled.length && !found; j++) {
          var key1 = shuffled[i] + '_' + tiers[shuffled[i]] + '+' + shuffled[j] + '_' + tiers[shuffled[j]];
          var key2 = shuffled[j] + '_' + tiers[shuffled[j]] + '+' + shuffled[i] + '_' + tiers[shuffled[i]];
          var comboPool = W.traits.combo[key1] || W.traits.combo[key2];
          if (comboPool) {
            stats = pick(comboPool);
            found = true;
          }
        }
      }
    }

    // 兜底
    var fallbacks = [
      '日常状态：看上去很正常，内心其实很抽象',
      '人生信条：差不多得了，差太多也得了',
      '社交风格：你猜我下一句要说啥，我自己也不知道'
    ];
    var result = [];
    result.push(behavior || fallbacks[0]);
    result.push(stats || fallbacks[1]);
    result.push(roast || fallbacks[2]);
    return result;
  }

  // ============================================================
  // 生成口头禅
  // ============================================================
  function generateCatchphrase(dims) {
    const sorted = Object.entries(dims)
      .map(([k, v]) => ({ dim: k, val: v, abs: Math.abs(v) }))
      .sort((a, b) => b.abs - a.abs);
    const top = sorted[0];
    const key = bucketKey(top.dim, tier(top.val));
    if (key && W.catchphrases[key]) return pick(W.catchphrases[key]);
    return '随便吧。';
  }

  // ============================================================
  // 生成最配/最不配的"另一个抽象星座"
  // 直接用名字模板随机生成两个,加上关系标签
  // ============================================================
  function generatePartner(dims, invert) {
    // 反向维度生成"互补/相反"星座名
    const flipped = invert
      ? {
          energy: -dims.energy,
          rational: -dims.rational,
          drama: -dims.drama,
          social: -dims.social
        }
      : dims;
    return generateName(flipped);
  }

  // ============================================================
  // 主入口
  // ============================================================
  function generateSign(rawDims) {
    // rawDims 是 35 题 delta 累加分,每维度约 -160~+160
    const tiers = {
      energy: tier(rawDims.energy),
      rational: tier(rawDims.rational),
      drama: tier(rawDims.drama),
      social: tier(rawDims.social)
    };

    return {
      name: generateName(rawDims),
      title: generateTitle(rawDims, tiers),
      tagline: generateTagline(rawDims),
      traits: generateTraits(rawDims),
      catchphrase: generateCatchphrase(rawDims),
      match: {
        best: { name: generatePartner(rawDims, false), relation: pick(W.match_relations) },
        worst: { name: generatePartner(rawDims, true), relation: '相看两厌' }
      },
      // 雷达图用归一化的 0-100 分
      scores: {
        energy: normalize(rawDims.energy),
        rational: normalize(rawDims.rational),
        drama: normalize(rawDims.drama),
        social: normalize(rawDims.social)
      },
      tiers: tiers,
      raw: rawDims
    };
  }

  window.generateSign = generateSign;
})();
