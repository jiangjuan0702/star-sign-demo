// 入口:绑定页面切换按钮

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-start').addEventListener('click', () => {
    window.switchPage('page-quiz');
    window.startQuiz();
  });

  document.getElementById('btn-screenshot').addEventListener('click', () => {
    window.takeScreenshot();
  });

  document.getElementById('btn-restart').addEventListener('click', () => {
    window.switchPage('page-quiz');
    window.startQuiz();
  });
});
