/* ===================================================
   app.js — Food Wheel + Emotion Counter
   =================================================== */

/* =====================================================
   1. FOOD WHEEL
   ===================================================== */

const DEFAULT_FOODS = [
  { label: '🍜 拉麵',    emoji: '🍜' },
  { label: '🍱 便當',    emoji: '🍱' },
  { label: '🍕 披薩',    emoji: '🍕' },
  { label: '🥘 火鍋',    emoji: '🥘' },
  { label: '🍣 壽司',    emoji: '🍣' },
  { label: '🍔 漢堡',    emoji: '🍔' },
  { label: '🥗 沙拉',    emoji: '🥗' },
  { label: '🫕 咖哩',    emoji: '🫕' },
];

// Earthy palette for wheel segments
const SEGMENT_COLORS = [
  '#D4B896', // tan
  '#C4897B', // dusty rose
  '#8FA87A', // sage
  '#C46B3A', // terracotta
  '#A87E58', // bark
  '#9E9082', // stone
  '#7A5230', // walnut
  '#5A6B4A', // moss
  '#E8D9BE', // sand
  '#B07A5A', // mid-bark
  '#D4A76A', // warm tan
  '#9BB08A', // light sage
];

let foods = [...DEFAULT_FOODS];
let isSpinning = false;
let currentAngle = 0;

const canvas   = document.getElementById('wheelCanvas');
const ctx      = canvas.getContext('2d');
const spinBtn  = document.getElementById('spinBtn');
const foodTags = document.getElementById('foodTags');
const foodInput= document.getElementById('foodInput');
const addFoodBtn    = document.getElementById('addFoodBtn');
const resetFoodsBtn = document.getElementById('resetFoodsBtn');
const resultBanner  = document.getElementById('resultBanner');
const resultEmoji   = document.getElementById('resultEmoji');
const resultText    = document.getElementById('resultText');

// ---- Draw Wheel ----
function drawWheel(angle) {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const r  = cx - 8;
  const n  = foods.length;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (n === 0) {
    ctx.fillStyle = '#E8D9BE';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7A5230';
    ctx.font = 'bold 1rem Noto Sans TC';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('請先新增食物！', cx, cy);
    return;
  }

  const arc = (Math.PI * 2) / n;

  for (let i = 0; i < n; i++) {
    const startAngle = angle + i * arc - Math.PI / 2;
    const endAngle   = startAngle + arc;

    // Segment fill
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = SEGMENT_COLORS[i % SEGMENT_COLORS.length];
    ctx.fill();

    // Segment border
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Label
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(startAngle + arc / 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    // Text shadow for readability
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = `500 ${n > 8 ? '13px' : '14px'} 'Noto Sans TC', sans-serif`;
    ctx.fillText(foods[i].label, r - 14 + 1, 1);

    ctx.fillStyle = '#FAF6EE';
    ctx.fillText(foods[i].label, r - 14, 0);
    ctx.restore();
  }

  // Center circle (hole for spin button)
  ctx.beginPath();
  ctx.arc(cx, cy, 50, 0, Math.PI * 2);
  ctx.fillStyle = '#F5EFE0';
  ctx.fill();
  ctx.strokeStyle = 'rgba(168, 126, 88, 0.4)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Outer ring
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(168, 126, 88, 0.3)';
  ctx.lineWidth = 6;
  ctx.stroke();
}

// ---- Render Food Tags ----
function renderTags() {
  foodTags.innerHTML = '';
  foods.forEach((f, idx) => {
    const tag = document.createElement('span');
    tag.className = 'food-tag';
    tag.innerHTML = `${f.label} <button class="food-tag-remove" data-idx="${idx}" title="移除">✕</button>`;
    foodTags.appendChild(tag);
  });
}

// ---- Add Food ----
function addFood() {
  const val = foodInput.value.trim();
  if (!val) return;
  // Extract emoji if any at start
  const emojiMatch = val.match(/^(\p{Emoji_Presentation}|\p{Extended_Pictographic})/u);
  const emoji = emojiMatch ? emojiMatch[0] : '🍽️';
  const label = val.startsWith(emoji) ? val : `${emoji} ${val}`;
  foods.push({ label, emoji });
  foodInput.value = '';
  renderTags();
  drawWheel(currentAngle);
}

// ---- Remove Food ----
foodTags.addEventListener('click', (e) => {
  const btn = e.target.closest('.food-tag-remove');
  if (!btn) return;
  const idx = parseInt(btn.dataset.idx, 10);
  foods.splice(idx, 1);
  renderTags();
  drawWheel(currentAngle);
});

// ---- Reset Foods ----
resetFoodsBtn.addEventListener('click', () => {
  foods = [...DEFAULT_FOODS];
  renderTags();
  drawWheel(currentAngle);
  resultBanner.classList.remove('visible');
});

// ---- Spin Logic ----
spinBtn.addEventListener('click', () => {
  if (isSpinning || foods.length === 0) return;
  isSpinning = true;
  spinBtn.disabled = true;
  resultBanner.classList.remove('visible');

  const totalRotation = (Math.random() * 360 + 1440) * (Math.PI / 180); // 4-5 full turns + random
  const duration = 3500 + Math.random() * 1000;
  const startAngle = currentAngle;
  const startTime = performance.now();

  function easeOut(t) {
    // Cubic ease-out
    return 1 - Math.pow(1 - t, 3);
  }

  function animate(now) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1);
    const easedT = easeOut(t);
    currentAngle = startAngle + totalRotation * easedT;
    drawWheel(currentAngle);

    if (t < 1) {
      requestAnimationFrame(animate);
    } else {
      isSpinning = false;
      spinBtn.disabled = false;
      showResult();
    }
  }

  requestAnimationFrame(animate);
});

// ---- Show Result ----
function showResult() {
  const n = foods.length;
  const arc = (Math.PI * 2) / n;
  // Pointer is at top (−π/2), so we figure out which segment is there
  const normalized = ((currentAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  // Pointer points at top. The first segment starts at (angle - π/2).
  // We find which segment covers 3π/2 in the rotated frame.
  const pointerAngle = (Math.PI * 2 - normalized) % (Math.PI * 2);
  const idx = Math.floor(pointerAngle / arc) % n;
  const food = foods[idx];

  resultEmoji.textContent = food.emoji || '🍽️';
  resultText.textContent  = `今天就吃 ${food.label} 吧！`;

  // Re-trigger emoji bounce
  resultEmoji.style.animation = 'none';
  void resultEmoji.offsetWidth;
  resultEmoji.style.animation = '';

  resultBanner.classList.add('visible');

  // Floating particles
  spawnParticles(food.emoji || '🎉', spinBtn);
}

// ---- Input enter key ----
foodInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addFood();
});
addFoodBtn.addEventListener('click', addFood);

/* =====================================================
   2. EMOTION COUNTER
   ===================================================== */

const EMOTION_CONFIG = {
  like:  { emoji: '🥰', particles: ['💕','✨','🌸','💖'] },
  angry: { emoji: '😤', particles: ['💢','🔥','😤','⚡'] },
  cute:  { emoji: '🐣', particles: ['🌿','🌼','✨','🍀'] },
  hurt:  { emoji: '🥺', particles: ['💧','🌧','😢','💙'] },
};

const EMOTION_KEYS = ['like', 'angry', 'cute', 'hurt'];
let counts = { like: 0, angry: 0, cute: 0, hurt: 0 };

// Load from localStorage
function loadCounts() {
  const saved = localStorage.getItem('emotion-counts');
  if (saved) {
    try { counts = JSON.parse(saved); } catch(e) { /* ignore */ }
  }
}

function saveCounts() {
  localStorage.setItem('emotion-counts', JSON.stringify(counts));
}

function getTotal() {
  return EMOTION_KEYS.reduce((sum, k) => sum + (counts[k] || 0), 0);
}

function updateBars() {
  const total = getTotal();
  EMOTION_KEYS.forEach(key => {
    const bar = document.getElementById(`bar-${key}`);
    if (!bar) return;
    const pct = total > 0 ? ((counts[key] || 0) / total) * 100 : 0;
    bar.style.width = `${pct}%`;
  });
}

function updateSummary() {
  const total = getTotal();
  const summaryText = document.getElementById('summaryText');
  if (total === 0) {
    summaryText.textContent = '還沒有紀錄，快去按按看吧！';
    return;
  }

  // Find the dominant emotion
  let maxKey = EMOTION_KEYS[0];
  EMOTION_KEYS.forEach(k => {
    if ((counts[k] || 0) > (counts[maxKey] || 0)) maxKey = k;
  });

  const dominantLabels = { like: '喜歡', angry: '憤怒', cute: '覺得可愛', hurt: '受傷' };
  const dominantEmojis = { like: '🥰', angry: '😤', cute: '🐣', hurt: '🥺' };

  summaryText.textContent =
    `共 ${total} 次 · 最多是「${dominantLabels[maxKey]}」${dominantEmojis[maxKey]}（${counts[maxKey]}次）`;
}

function renderEmotionCounts() {
  EMOTION_KEYS.forEach(key => {
    const countEl = document.getElementById(`count-${key}`);
    if (countEl) countEl.textContent = counts[key] || 0;
  });
  updateBars();
  updateSummary();
}

// Wire up buttons
EMOTION_KEYS.forEach(key => {
  const btn  = document.getElementById(`btn-${key}`);
  const card = document.getElementById(`card-${key}`);
  const countEl = document.getElementById(`count-${key}`);
  if (!btn) return;

  btn.addEventListener('click', () => {
    counts[key] = (counts[key] || 0) + 1;
    saveCounts();

    // Animate count
    countEl.classList.remove('bump');
    void countEl.offsetWidth;
    countEl.classList.add('bump');

    // Pulse card
    card.classList.remove('pulse');
    void card.offsetWidth;
    card.classList.add('pulse');
    setTimeout(() => card.classList.remove('pulse'), 500);

    // Floating particles
    const cfg = EMOTION_CONFIG[key];
    spawnParticles(cfg.particles[Math.floor(Math.random() * cfg.particles.length)], btn);

    renderEmotionCounts();
  });
});

// Clear
document.getElementById('clearEmotionsBtn').addEventListener('click', () => {
  if (!confirm('確定要清除所有情緒紀錄嗎？')) return;
  counts = { like: 0, angry: 0, cute: 0, hurt: 0 };
  saveCounts();
  renderEmotionCounts();
});

/* =====================================================
   3. FLOATING PARTICLES HELPER
   ===================================================== */
function spawnParticles(emoji, anchorEl) {
  const rect = anchorEl.getBoundingClientRect();
  const count = 4 + Math.floor(Math.random() * 4);

  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'floating-particle';
    el.textContent = emoji;

    const x = rect.left + rect.width / 2 + (Math.random() - 0.5) * 80;
    const y = rect.top  + rect.height / 2 + (Math.random() - 0.5) * 40;

    el.style.left = `${x}px`;
    el.style.top  = `${y}px`;
    el.style.fontSize = `${1 + Math.random() * 0.8}rem`;
    el.style.animationDelay = `${Math.random() * 0.15}s`;

    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }
}

/* =====================================================
   4. INIT
   ===================================================== */
function init() {
  loadCounts();
  renderTags();
  drawWheel(currentAngle);
  renderEmotionCounts();
}

init();
