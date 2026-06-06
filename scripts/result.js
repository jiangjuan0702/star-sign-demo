// 结果页渲染 + 截图分享

(function () {

  // 加载页文案池(随机抽,营造仪式感)
  const LOADING_LINES = [
    '读取你的混沌指数中...',
    '正在与外星文明同步频率...',
    '检测到 87 个可疑人格碎片...',
    '小作文生成器已启动...',
    '占卜中,星象有点不太对...',
    '正在召唤抽象之神...',
    '匹配你的灵魂坐标...',
    '正在偷看你的微信聊天记录...(误)'
  ];

  let currentSign = null;

  // 显示加载页,2 秒后渲染结果
  function showLoading(scores) {
    switchPage('page-loading');
    const statusEl = document.getElementById('loading-status');
    let i = 0;
    statusEl.textContent = LOADING_LINES[0];
    const timer = setInterval(() => {
      i = (i + 1) % LOADING_LINES.length;
      statusEl.textContent = LOADING_LINES[i];
    }, 600);

    setTimeout(() => {
      clearInterval(timer);
      const sign = window.generateSign(scores);
      renderResult(sign);
      switchPage('page-result');
    }, 2400);
  }

  // 渲染结果页
  function renderResult(sign) {
    currentSign = sign;

    // 抽象星座编号(纯装饰,基于时间戳后 4 位)
    const idEl = document.getElementById('result-id');
    idEl.textContent = String(Math.floor(Math.random() * 9000) + 1000);

    document.getElementById('result-name').textContent = sign.name;
    document.getElementById('result-title').textContent = sign.title;
    document.getElementById('result-tagline').textContent = sign.tagline;
    document.getElementById('result-catchphrase').textContent = '"' + sign.catchphrase + '"';

    // 雷达图(简化为水平条形图,html2canvas 友好)
    const radarEl = document.getElementById('result-radar');
    radarEl.innerHTML = '';
    const dimLabels = {
      energy: '能量',
      rational: '理性',
      drama: '作精',
      social: '社交'
    };
    Object.entries(sign.scores).forEach(([k, v]) => {
      const row = document.createElement('div');
      row.className = 'radar-row';
      row.innerHTML = `
        <span class="radar-label">${dimLabels[k]}</span>
        <span class="radar-bar-bg"><span class="radar-bar-fill" style="width: ${v}%"></span></span>
        <span class="radar-value">${v}</span>
      `;
      radarEl.appendChild(row);
    });

    // 特质
    const traitsEl = document.getElementById('result-traits');
    traitsEl.innerHTML = '';
    sign.traits.forEach(t => {
      const li = document.createElement('li');
      li.textContent = t;
      traitsEl.appendChild(li);
    });

    // 配对
    document.getElementById('result-best').textContent = sign.match.best.name;
    document.getElementById('result-best-relation').textContent = sign.match.best.relation;
    document.getElementById('result-worst').textContent = sign.match.worst.name;
  }

  // 切换页面(供本模块调用)
  function switchPage(pageId) {
    document.querySelectorAll('.page').forEach(p => {
      p.classList.toggle('page-active', p.id === pageId);
    });
    window.scrollTo(0, 0);
  }

  // 截图保存
  async function takeScreenshot() {
    const card = document.getElementById('result-card');
    const btn = document.getElementById('btn-screenshot');
    const original = btn.textContent;
    btn.textContent = '生成中...';
    btn.disabled = true;
    try {
      const canvas = await html2canvas(card, {
        backgroundColor: null,
        scale: 2,
        useCORS: true,
        logging: false
      });
      const dataUrl = canvas.toDataURL('image/png');
      // 触发下载
      const link = document.createElement('a');
      link.download = `抽象星座-${(currentSign && currentSign.name) || '神秘'}-${Date.now()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      btn.textContent = '✓ 已保存到相册/下载';
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
      }, 1500);
    } catch (e) {
      console.error('截图失败:', e);
      btn.textContent = '截图失败,请重试';
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
      }, 1500);
    }
  }

  // 暴露给 main.js / quiz.js
  window.showLoading = showLoading;
  window.takeScreenshot = takeScreenshot;
  window.switchPage = switchPage;
})();
