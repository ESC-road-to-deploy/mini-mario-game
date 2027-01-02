const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');

let score = 0;
let lives = PLAYER_CONFIG.startLives;
let gameState = 'playing'; // 'playing' | 'won' | 'gameover'

const keys = {};

// Kopiranje podataka nivoa da restart radi čisto
let level = JSON.parse(JSON.stringify(LEVEL_1));

const player = {
  x: level.spawn.x,
  y: level.spawn.y,
  w: PLAYER_CONFIG.width,
  h: PLAYER_CONFIG.height,
  vx: 0,
  vy: 0,
  onGround: false
};

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyR') resetGame();
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

function resetPlayer() {
  player.x = level.spawn.x;
  player.y = level.spawn.y;
  player.vx = 0;
  player.vy = 0;
}

function resetGame() {
  score = 0;
  lives = PLAYER_CONFIG.startLives;
  gameState = 'playing';
  level = JSON.parse(JSON.stringify(LEVEL_1));
  updateHUD();
  resetPlayer();
}

function updateHUD() {
  scoreEl.textContent = score;
  livesEl.textContent = lives;
}

function rectIntersect(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function loseLife() {
  SoundFX.hit();
  lives -= 1;
  updateHUD();
  if (lives <= 0) {
    gameState = 'gameover';
  } else {
    resetPlayer();
  }
}

function update() {
  if (gameState !== 'playing') return;

  // Horizontalno kretanje
  player.vx = 0;
  if (keys['ArrowLeft'] || keys['KeyA']) player.vx = -PLAYER_CONFIG.speed;
  if (keys['ArrowRight'] || keys['KeyD']) player.vx = PLAYER_CONFIG.speed;

  // Skok
  if ((keys['Space'] || keys['ArrowUp'] || keys['KeyW']) && player.onGround) {
    player.vy = PLAYER_CONFIG.jumpPower;
    player.onGround = false;
    SoundFX.jump();
  }

  // Gravitacija
  player.vy += GAME_CONFIG.gravity;
  player.x += player.vx;
  player.y += player.vy;

  // Granice ekrana (lijevo/desno)
  if (player.x < 0) player.x = 0;
  if (player.x + player.w > GAME_CONFIG.canvasWidth) {
    player.x = GAME_CONFIG.canvasWidth - player.w;
  }

  // Pad u rupu
  if (player.y > GAME_CONFIG.canvasHeight) {
    loseLife();
  }

  // Kolizija sa platformama
  player.onGround = false;
  for (const p of level.platforms) {
    if (rectIntersect(player, p)) {
      // Sletanje odozgo
      if (player.vy > 0 && player.y + player.h - player.vy <= p.y) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.onGround = true;
      }
    }
  }

  // Skupljanje novčića
  for (const c of level.coins) {
    if (!c.collected) {
      const coinBox = { x: c.x - c.r, y: c.y - c.r, w: c.r * 2, h: c.r * 2 };
      if (rectIntersect(player, coinBox)) {
        c.collected = true;
        score += 100;
        updateHUD();
        SoundFX.coin();
      }
    }
  }

  // Neprijatelji
  for (const en of level.enemies) {
    if (!en.alive) continue;
    en.x += en.vx;
    if (en.x <= en.minX || en.x + en.w >= en.maxX) en.vx *= -1;

    if (rectIntersect(player, en)) {
      // Ako igrač skače na neprijatelja odozgo
      if (player.vy > 0 && player.y + player.h - player.vy <= en.y + 10) {
        en.alive = false;
        player.vy = PLAYER_CONFIG.jumpPower * 0.7;
        score += 200;
        updateHUD();
        SoundFX.coin();
      } else {
        loseLife();
      }
    }
  }

  // Cilj (Zastavica)
  if (rectIntersect(player, level.goal)) {
    gameState = 'won';
    SoundFX.win();
  }
}

function draw() {
  // Nebo
  ctx.fillStyle = GAME_CONFIG.skyColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Platforme
  ctx.fillStyle = COLORS.platform;
  for (const p of level.platforms) {
    ctx.fillRect(p.x, p.y, p.w, p.h);
  }

  // Novčići
  ctx.fillStyle = COLORS.coin;
  for (const c of level.coins) {
    if (!c.collected) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Neprijatelji
  ctx.fillStyle = COLORS.enemy;
  for (const en of level.enemies) {
    if (en.alive) ctx.fillRect(en.x, en.y, en.w, en.h);
  }

  // Cilj (Zastavica)
  ctx.fillStyle = COLORS.flag;
  ctx.fillRect(level.goal.x, level.goal.y, level.goal.w, level.goal.h);

  // Igrač
  ctx.fillStyle = PLAYER_CONFIG.color;
  ctx.fillRect(player.x, player.y, player.w, player.h);

  // Poruke na kraju
  if (gameState === 'won' || gameState === 'gameover') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px Segoe UI';
    ctx.textAlign = 'center';
    ctx.fillText(
      gameState === 'won' ? 'POBJEDA! Nivo 1 završen!' : 'GAME OVER',
      canvas.width / 2,
      canvas.height / 2
    );
    ctx.font = '20px Segoe UI';
    ctx.fillText('Pritisni R za novi početak', canvas.width / 2, canvas.height / 2 + 40);
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();
