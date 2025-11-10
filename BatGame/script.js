const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const endScreen = document.getElementById('end-screen');
const gameArea = document.getElementById('game-area');
const batEl = document.getElementById('bat');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const difficultySel = document.getElementById('difficulty');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const timeEl = document.getElementById('time');
const endTitleEl = document.getElementById('end-title');
const endMessageEl = document.getElementById('end-message');
const objectiveEl = document.getElementById('objective');
const objectiveStartEl = document.getElementById('objective-start');

let state = {
  running: false,
  score: 0,
  lives: 3,
  timeLeft: 30,
  targetScore: 10,
  difficulty: 'normal',
  bat: { x: 50, y: 50, w: 32, h: 32, vx: 0, vy: 0, speed: 3.2 },
  timers: { spawnInsect: null, spawnObstacle: null, countdown: null },
  rafId: null,
};

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function rnd(min, max) { return Math.random() * (max - min) + min; }
function rectsOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function showScreen(el) {
  [startScreen, gameScreen, endScreen].forEach(s => s.classList.remove('visible'));
  el.classList.add('visible');
}

function targetScoreForDiff(diff) {
  if (diff === 'easy') return 8;
  if (diff === 'hard') return 12;
  return 10; 
}

function updateObjectiveStart() {
  const diff = difficultySel.value;
  const target = targetScoreForDiff(diff);
  if (objectiveStartEl) {
    objectiveStartEl.textContent = String(target);
  }
}

function startGame() {
  const diff = difficultySel.value;
  state.difficulty = diff;
  if (diff === 'easy') {
    state.lives = 4; state.timeLeft = 35; state.bat.speed = 3.0;
  } else if (diff === 'hard') {
    state.lives = 2; state.timeLeft = 28; state.bat.speed = 3.6;
  } else {
    state.lives = 3; state.timeLeft = 30; state.bat.speed = 3.2;
  }
  state.targetScore = targetScoreForDiff(diff);
  state.running = true;
  state.score = 0;
  state.bat.x = 60; state.bat.y = 80; state.bat.vx = 0; state.bat.vy = 0;
  scoreEl.textContent = state.score;
  livesEl.textContent = state.lives;
  timeEl.textContent = state.timeLeft;
  if (objectiveEl) objectiveEl.textContent = String(state.targetScore);
  gameArea.querySelectorAll('.insect, .obstacle').forEach(el => el.remove());
  showScreen(gameScreen);
  batEl.style.left = state.bat.x + 'px';
  batEl.style.top = state.bat.y + 'px';
  setupSpawners();
  if (state.timers.countdown) clearInterval(state.timers.countdown);
  state.timers.countdown = setInterval(() => {
    if (!state.running) return;
    state.timeLeft -= 1;
    timeEl.textContent = state.timeLeft;
    if (state.timeLeft <= 0) {
      finishGame(false, 'O tempo acabou!');
    }
  }, 1000);
  loop();
}

function setupSpawners() {
  const areaRect = gameArea.getBoundingClientRect();
  const spawnIntervals = {
    easy: { insect: 1200, obstacle: 2100 },
    normal: { insect: 1000, obstacle: 1800 },
    hard: { insect: 900, obstacle: 1500 },
  }[state.difficulty];

  if (state.timers.spawnInsect) clearInterval(state.timers.spawnInsect);
  if (state.timers.spawnObstacle) clearInterval(state.timers.spawnObstacle);

  state.timers.spawnInsect = setInterval(() => {
    if (!state.running) return;
    const el = document.createElement('div');
    el.className = 'insect';
    const x = rnd(20, areaRect.width - 40);
    const y = rnd(20, areaRect.height - 60);
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.addEventListener('mouseover', () => {
      el.style.filter = 'brightness(1.3)';
    });
    el.addEventListener('mouseout', () => {
      el.style.filter = 'brightness(1.0)';
    });
    gameArea.appendChild(el);
    setTimeout(() => el.remove(), 8000);
  }, spawnIntervals.insect);

  state.timers.spawnObstacle = setInterval(() => {
    if (!state.running) return;
    const el = document.createElement('div');
    el.className = 'obstacle';
    const side = Math.random() < 0.5 ? 'left' : 'right';
    const y = rnd(20, areaRect.height - 40);
    el.style.top = y + 'px';
    el.style.left = side === 'left' ? '-40px' : (areaRect.width + 10) + 'px';
    gameArea.appendChild(el);
    const speed = state.difficulty === 'hard' ? 2.6 : state.difficulty === 'easy' ? 1.8 : 2.2;
    const dir = side === 'left' ? 1 : -1;
    let x = parseFloat(el.style.left);
    const moveId = setInterval(() => {
      if (!state.running) { clearInterval(moveId); el.remove(); return; }
      x += dir * speed;
      el.style.left = x + 'px';
      if (x < -60 || x > areaRect.width + 60) { clearInterval(moveId); el.remove(); }
    }, 16);
    setTimeout(() => { clearInterval(moveId); el.remove(); }, 12000);
  }, spawnIntervals.obstacle);
}

function loop() {
  if (!state.running) return;
  const areaRect = gameArea.getBoundingClientRect();
  state.bat.x = clamp(state.bat.x + state.bat.vx, 4, areaRect.width - state.bat.w - 4);
  state.bat.y = clamp(state.bat.y + state.bat.vy, 4, areaRect.height - state.bat.h - 4);
  batEl.style.left = state.bat.x + 'px';
  batEl.style.top = state.bat.y + 'px';
  checkCollisions();

  state.rafId = requestAnimationFrame(loop);
}

function checkCollisions() {
  const batRect = batEl.getBoundingClientRect();
  const insects = [...gameArea.querySelectorAll('.insect')];
  const obstacles = [...gameArea.querySelectorAll('.obstacle')];
  insects.forEach(insect => {
    const r = insect.getBoundingClientRect();
    if (rectsOverlap(batRect, r)) {
      insect.remove();
      state.score += 1;
      scoreEl.textContent = state.score;
      if (state.score >= state.targetScore) {
        finishGame(true, `Você coletou ${state.score} insetos!`);
      }
    }
  });

  // Obstáculos
  obstacles.forEach(ob => {
    const r = ob.getBoundingClientRect();
    if (rectsOverlap(batRect, r)) {
      ob.remove();
      state.lives -= 1;
      livesEl.textContent = state.lives;
      batEl.style.filter = 'brightness(1.6)';
      setTimeout(() => batEl.style.filter = 'brightness(1.0)', 150);
      triggerDamageFlash();
      if (state.lives <= 0) {
        finishGame(false, 'Você perdeu todas as vidas!');
      }
    }
  });
}

function finishGame(victory, message) {
  state.running = false;
  cancelAnimationFrame(state.rafId);
  Object.values(state.timers).forEach(t => t && clearInterval(t));

  endTitleEl.textContent = victory ? 'Vitória!' : 'Derrota!';
  endMessageEl.textContent = message + ` | Insetos: ${state.score}`;
  showScreen(endScreen);
  if (victory) {
    showConfetti(endScreen);
  }
}

function triggerDamageFlash() {
  gameArea.classList.add('damage');
  setTimeout(() => gameArea.classList.remove('damage'), 300);
}

function showConfetti(container = endScreen) {
  const colors = ['#140f07', '#212f4f', '#5962a6', '#a49ff9', '#ffe7f4'];
  const count = 80;
  const width = container.clientWidth || window.innerWidth;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti';
    piece.style.left = Math.floor(Math.random() * width) + 'px';
    piece.style.top = '-12px';
    piece.style.background = colors[i % colors.length];
    piece.style.transform = `rotate(${Math.floor(Math.random()*360)}deg)`;
    piece.style.animationDelay = (Math.random() * 0.8).toFixed(2) + 's';
    piece.style.animationDuration = (2.2 + Math.random() * 0.8).toFixed(2) + 's';
    container.appendChild(piece);
    setTimeout(() => piece.remove(), 3500);
  }
}

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', () => showScreen(startScreen));
startBtn.addEventListener('mouseover', () => {
  startBtn.style.boxShadow = '0 8px 20px rgba(51,71,240,0.5)';
});
startBtn.addEventListener('mouseout', () => {
  startBtn.style.boxShadow = 'none';
});

const keys = new Set();
function updateVelocity() {
  const s = state.bat.speed;
  const left = keys.has('ArrowLeft') || keys.has('a');
  const right = keys.has('ArrowRight') || keys.has('d');
  const up = keys.has('ArrowUp') || keys.has('w');
  const down = keys.has('ArrowDown') || keys.has('s');
  state.bat.vx = (left ? -s : 0) + (right ? s : 0);
  state.bat.vy = (up ? -s : 0) + (down ? s : 0);
}

document.addEventListener('keydown', (e) => {
  if (!state.running) return;
  const k = e.key;
  keys.add(k);
  updateVelocity();
});

document.addEventListener('keyup', (e) => {
  const k = e.key;
  keys.delete(k);
  updateVelocity();
});

document.addEventListener('keypress', (e) => {
  if (!state.running) return;
  if (e.key === ' ') {
    state.bat.vy -= 1.2;
  }
});

showScreen(startScreen);
updateObjectiveStart();
difficultySel.addEventListener('change', updateObjectiveStart);