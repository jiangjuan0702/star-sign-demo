// 答题流程控制
// 负责:渲染题目、收集答案、累加 4 维度分数、结束后调用 generator

(function () {
  const Q = window.QUESTIONS;

  let state = {
    index: 0,
    scores: { energy: 0, rational: 0, drama: 0, social: 0 },
    answers: []
  };

  const elQuestion = document.getElementById('quiz-question');
  const elOptions = document.getElementById('quiz-options');
  const elCurrent = document.getElementById('quiz-current');
  const elTotal = document.getElementById('quiz-total');
  const elBar = document.getElementById('progress-bar');

  function reset() {
    state = {
      index: 0,
      scores: { energy: 0, rational: 0, drama: 0, social: 0 },
      answers: []
    };
    elTotal.textContent = Q.length;
    renderQuestion();
  }

  function renderQuestion() {
    const q = Q[state.index];
    elCurrent.textContent = state.index + 1;
    elBar.style.width = ((state.index) / Q.length * 100) + '%';

    elQuestion.textContent = q.q;
    elOptions.innerHTML = '';
    q.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.textContent = opt.text;
      btn.addEventListener('click', () => selectOption(i));
      elOptions.appendChild(btn);
    });
  }

  function selectOption(optIndex) {
    const opt = Q[state.index].options[optIndex];
    // 选中视觉反馈
    const buttons = elOptions.querySelectorAll('.quiz-option');
    buttons.forEach(b => b.classList.remove('selected'));
    buttons[optIndex].classList.add('selected');

    // 累加分数
    state.scores.energy += opt.delta.energy || 0;
    state.scores.rational += opt.delta.rational || 0;
    state.scores.drama += opt.delta.drama || 0;
    state.scores.social += opt.delta.social || 0;
    state.answers.push(optIndex);

    // 短暂延迟后进入下一题
    setTimeout(() => {
      state.index++;
      if (state.index >= Q.length) {
        finish();
      } else {
        renderQuestion();
      }
    }, 280);
  }

  function finish() {
    elBar.style.width = '100%';
    // 切到加载页,再到结果页
    if (window.showLoading) {
      window.showLoading(state.scores);
    }
  }

  // 暴露给 main.js 调用
  window.startQuiz = reset;
})();
