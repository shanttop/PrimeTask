/* ═══════════════════════════════════════════════════
   PRIMETASK — APP.JS
═══════════════════════════════════════════════════ */

'use strict';

/* ── SCREEN NAVIGATION ── */
function goTo(screenId) {
  const all = document.querySelectorAll('.screen');
  all.forEach(s => {
    s.classList.remove('active');
    s.style.display = 'none';
  });

  const target = document.getElementById(screenId);
  if (!target) return;

  target.style.display = 'flex';
  // Force reflow then fade in
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      target.classList.add('active');
    });
  });

  // Scroll to top
  const main = target.querySelector('.main-content');
  if (main) main.scrollTop = 0;
}

/* ── AUTH TAB SWITCH ── */
function switchTab(tab) {
  const signinForm = document.getElementById('form-signin');
  const signupForm = document.getElementById('form-signup');
  const tabSignin  = document.getElementById('tab-signin');
  const tabSignup  = document.getElementById('tab-signup');

  if (tab === 'signin') {
    signinForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    tabSignin.classList.add('active');
    tabSignup.classList.remove('active');
  } else {
    signinForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
    tabSignup.classList.add('active');
    tabSignin.classList.remove('active');
  }
}

/* ── FILTER TABS (Tasks) ── */
document.addEventListener('DOMContentLoaded', () => {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
});

/* ── PRIORITY PREVIEW (Add Task) ── */
function updateSliderVal(spanId, val) {
  const el = document.getElementById(spanId);
  if (el) el.textContent = val;
  updatePreview();
}

function updatePreview() {
  const urgency    = parseInt(document.getElementById('urgency-slider')?.value    || 3);
  const importance = parseInt(document.getElementById('importance-slider')?.value || 3);
  const difficulty = parseInt(document.getElementById('difficulty-slider')?.value || 3);
  const estHoursEl = document.getElementById('est-hours-input');
  const titleEl    = document.getElementById('task-title-input');

  const score = (urgency * 2.5) + (importance * 2) + (difficulty * 1.5) + 4;
  const maxScore = 50;
  const pct    = score / maxScore;

  const scoreEl = document.getElementById('pp-score');
  const rankEl  = document.getElementById('pp-rank');
  if (scoreEl) scoreEl.textContent = `${Math.round(score)} / ${maxScore}`;

  if (rankEl) {
    if (pct >= 0.75) {
      rankEl.textContent = '🔥 CRITICAL — Do this immediately';
      rankEl.style.color = '#e85555';
    } else if (pct >= 0.55) {
      rankEl.textContent = '⚡ HIGH PRIORITY — Schedule soon';
      rankEl.style.color = '#e8935a';
    } else if (pct >= 0.35) {
      rankEl.textContent = '📋 MEDIUM — Plan for this week';
      rankEl.style.color = '#d4c45a';
    } else {
      rankEl.textContent = '📌 LOW — Do when time permits';
      rankEl.style.color = '#5ac4a8';
    }
  }

  // Update slider gradients live
  ['urgency', 'importance', 'difficulty'].forEach(name => {
    const slider = document.getElementById(`${name}-slider`);
    if (slider) {
      const v = ((parseInt(slider.value) - 1) / 4) * 100;
      slider.style.background =
        `linear-gradient(to right, #c95c8a 0%, #c95c8a ${v}%, rgba(122,66,109,0.3) ${v}%)`;
    }
  });
}

/* ── SUBMIT TASK ── */
function submitTask() {
  const titleEl = document.getElementById('task-title-input');
  const title   = titleEl ? titleEl.value.trim() : '';
  if (!title) {
    titleEl && titleEl.focus();
    titleEl && (titleEl.style.borderColor = '#e85555');
    setTimeout(() => { titleEl && (titleEl.style.borderColor = ''); }, 2000);
    return;
  }
  showToast('Task added to PrimeTask! ✓');
  goTo('screen-tasks');
}

/* ── TOAST ── */
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ── MARK DONE (Focus Mode) ── */
function markDone() {
  showToast('🎉 Task completed! Great work!');
  setTimeout(() => goTo('screen-tasks'), 1200);
}

/* ══════════════════════════════════════════════════
   POMODORO TIMER
══════════════════════════════════════════════════ */
const WORK_SECS  = 25 * 60;
const BREAK_SECS = 5  * 60;

let timerInterval  = null;
let timerRunning   = false;
let timeLeft       = WORK_SECS;
let isBreak        = false;
let totalTime      = WORK_SECS;

function formatTime(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function updateTimerUI() {
  const display = document.getElementById('timer-display');
  const label   = document.getElementById('timer-label');
  const ring    = document.getElementById('ring-progress');
  const btn     = document.getElementById('btn-start');

  if (display) display.textContent = formatTime(timeLeft);
  if (label)   label.textContent   = isBreak ? 'BREAK' : 'FOCUS';
  if (btn)     btn.textContent     = timerRunning ? '⏸ Pause' : '▶ Start';

  if (ring) {
    const circumference = 2 * Math.PI * 68; // r=68
    const progress      = timeLeft / totalTime;
    ring.style.strokeDasharray  = circumference;
    ring.style.strokeDashoffset = circumference * (1 - progress);
    ring.style.stroke           = isBreak ? '#5ac4a8' : '#c95c8a';
  }
}

function toggleTimer() {
  if (timerRunning) {
    clearInterval(timerInterval);
    timerRunning = false;
  } else {
    timerRunning = true;
    timerInterval = setInterval(() => {
      timeLeft--;
      updateTimerUI();
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        timerRunning = false;
        handleTimerEnd();
      }
    }, 1000);
  }
  updateTimerUI();
}

function handleTimerEnd() {
  isBreak    = !isBreak;
  timeLeft   = isBreak ? BREAK_SECS : WORK_SECS;
  totalTime  = timeLeft;
  const msg  = isBreak ? '☕ Break time! Relax for 5 minutes.' : '⚡ Focus session! Back to work.';
  showToast(msg);
  updateTimerUI();
}

function resetTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
  isBreak      = false;
  timeLeft     = WORK_SECS;
  totalTime    = WORK_SECS;
  updateTimerUI();
}

function skipTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
  handleTimerEnd();
}

/* ── SKILL SLIDERS LIVE UPDATE ── */
document.addEventListener('DOMContentLoaded', () => {
  const skillSliders = document.querySelectorAll('.skill-slider');
  skillSliders.forEach(slider => {
    const valEl = slider.nextElementSibling;
    slider.addEventListener('input', () => {
      if (valEl) valEl.textContent = `${slider.value}/5`;
      updateSliderGradient(slider);
    });
    updateSliderGradient(slider);
  });

  // Init priority preview
  updatePreview();

  // Init timer display
  updateTimerUI();

  // Init landing screen
  const firstScreen = document.getElementById('screen-landing');
  if (firstScreen) {
    firstScreen.style.display = 'flex';
    firstScreen.classList.add('active');
  }
});

function updateSliderGradient(slider) {
  const v = ((parseInt(slider.value) - slider.min) / (slider.max - slider.min)) * 100;
  slider.style.background =
    `linear-gradient(to right, #c95c8a 0%, #c95c8a ${v}%, rgba(122,66,109,0.3) ${v}%)`;
}