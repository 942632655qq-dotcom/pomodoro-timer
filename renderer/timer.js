// 番茄钟计时器核心逻辑
const WORK_TIME = 25 * 60;       // 25分钟
const BREAK_TIME = 5 * 60;       // 5分钟
const CIRCUMFERENCE = 2 * Math.PI * 88; // ~552.92

const el = {
  timeDisplay: document.getElementById('time-display'),
  modeLabel: document.getElementById('mode-label'),
  progressCircle: document.getElementById('progress-circle'),
  btnStart: document.getElementById('btn-start'),
  btnPause: document.getElementById('btn-pause'),
  btnReset: document.getElementById('btn-reset'),
  btnMin: document.getElementById('btn-min'),
  btnClose: document.getElementById('btn-close')
};

let state = 'IDLE';          // IDLE | WORKING | BREAK | PAUSED
let mode = 'work';           // work | break
let totalSeconds = WORK_TIME;
let remaining = WORK_TIME;
let timerId = null;

// 初始化进度环
el.progressCircle.style.strokeDasharray = CIRCUMFERENCE;
el.progressCircle.style.strokeDashoffset = '0';

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
}

function updateDisplay() {
  el.timeDisplay.textContent = formatTime(remaining);
  const fraction = remaining / totalSeconds;
  el.progressCircle.style.strokeDashoffset = CIRCUMFERENCE * (1 - fraction);
}

function updateBodyClass() {
  document.body.classList.remove('mode-work', 'mode-break');
  document.body.classList.add('mode-' + mode);
}

function updateModeLabel() {
  el.modeLabel.textContent = mode === 'work' ? '专注工作' : '休息一下';
}

function updateButtons() {
  el.btnStart.classList.toggle('disabled', state === 'WORKING' || state === 'BREAK');
  el.btnPause.classList.toggle('disabled', state === 'IDLE' || state === 'PAUSED');
}

function start() {
  if (state === 'WORKING' || state === 'BREAK') return;

  if (state === 'PAUSED') {
    state = mode === 'work' ? 'WORKING' : 'BREAK';
    startTimer();
    return;
  }

  // Fresh start: always begin a work session
  state = 'WORKING';
  mode = 'work';
  remaining = WORK_TIME;
  totalSeconds = WORK_TIME;
  updateBodyClass();
  updateModeLabel();
  updateDisplay();
  updateButtons();
  startTimer();
}

function pause() {
  if (state === 'IDLE' || state === 'PAUSED') return;
  state = 'PAUSED';
  clearInterval(timerId);
  timerId = null;
  updateButtons();
}

function reset() {
  clearInterval(timerId);
  timerId = null;
  state = 'IDLE';
  mode = 'work';
  remaining = WORK_TIME;
  totalSeconds = WORK_TIME;
  updateDisplay();
  updateBodyClass();
  updateModeLabel();
  updateButtons();
}

function startTimer() {
  clearInterval(timerId);
  updateDisplay();
  updateButtons();

  timerId = setInterval(() => {
    remaining--;
    updateDisplay();

    if (remaining <= 0) {
      clearInterval(timerId);
      timerId = null;
      onTimerEnd();
    }
  }, 1000);
}

function onTimerEnd() {
  playBeep();

  if (mode === 'work') {
    mode = 'break';
    remaining = BREAK_TIME;
    totalSeconds = BREAK_TIME;
    state = 'BREAK';
    updateBodyClass();
    updateModeLabel();
    updateDisplay();
    updateButtons();
    showNotification('工作阶段结束', '休息5分钟吧！');
    startTimer();
  } else {
    mode = 'work';
    remaining = WORK_TIME;
    totalSeconds = WORK_TIME;
    state = 'IDLE';
    updateBodyClass();
    updateModeLabel();
    updateDisplay();
    updateButtons();
    showNotification('休息结束', '开始新的番茄钟吧！');
  }
}

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [800, 1000, 1200];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.15);
      osc.stop(ctx.currentTime + i * 0.15 + 0.3);
    });
  } catch (_) { /* 忽略音频播放失败 */ }
}

function showNotification(title, body) {
  if (window.electronAPI) {
    window.electronAPI.showNotification(title, body);
  }
}

// 事件绑定
el.btnStart.addEventListener('click', start);
el.btnPause.addEventListener('click', pause);
el.btnReset.addEventListener('click', reset);

el.btnMin.addEventListener('click', () => {
  if (window.electronAPI) window.electronAPI.minimizeWindow();
});

el.btnClose.addEventListener('click', () => {
  if (window.electronAPI) window.electronAPI.closeWindow();
});

// 初始化
updateDisplay();
updateButtons();
