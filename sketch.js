let song;

let lines = [];

let chaos = 0;
let structure = 0;

let currentForm = 0;
let nextForm = 1;
let formProgress = 1;

let beat = 0;
let beatTimer = 0;

// ===== ТЕКСТ =====
let titleAlpha = 255;
let titlePhase = 0;

let textSwitchTimer = 0;
let showAltText = false;

// =========================
// LOAD
// =========================

function preload() {
  soundFormats('mp3');
  song = loadSound('kepko.mp3');
}

// =========================
// SETUP
// =========================

function setup() {
  createCanvas(928, 1299);
  pixelDensity(2);
  frameRate(30);

  generateLines();
  textFont('Georgia');
}

// =========================
// AUDIO
// =========================

function mousePressed() {
  userStartAudio();
  if (!song.isPlaying()) song.play();
}

// =========================
// DRAW
// =========================

function draw() {
  background(5);

  // ===== РИТМ =====
  beatTimer++;

  let interval =
    35 +
    sin(frameCount * 0.03) * 6 +
    noise(frameCount * 0.01) * 8;

  if (beatTimer > interval) {
    beat = 1;
    beatTimer = 0;

    nextForm = int(random(0, 5));
    formProgress = 0;
  } else {
    beat *= 0.85;
  }

  // ===== МОРФ =====
  formProgress += 0.04;
  if (formProgress >= 1) {
    currentForm = nextForm;
    formProgress = 1;
  }

  // ===== ПОВЕДЕНИЕ =====
  chaos += 0.02;
  chaos *= 0.97;

  if (beat > 0.7) {
    if (structure > 0.6) {
      structure *= 0.3;
      chaos += 1.2;
    }
  }

  structure += 0.045;
  structure = constrain(structure, 0, 1);

  // ===== СИЛЬНЫЙ DISSOLVE =====
  titlePhase += 0.08;

  let s = sin(titlePhase);
  titleAlpha = map(s, -1, 1, 10, 255);
  titleAlpha = pow(titleAlpha / 255, 1.8) * 255;

  // ===== СМЕНА ТЕКСТА =====
  textSwitchTimer++;
  if (textSwitchTimer > 65) {
    showAltText = !showAltText;
    textSwitchTimer = 0;
  }

  drawLines();
  drawTexts();
  drawBottomBar();
}

// =========================
// ФОРМЫ
// =========================

function getFormPosition(form, l) {
  let cx = width / 2;
  let cy = height / 2;

  if (form === 0) {
    let a = l.id * 0.3;
    let r = 260;
    return {
      x: cx + cos(a) * r,
      y: cy + sin(a) * r
    };
  }

  if (form === 1) {
    return {
      x: map(l.id, 0, lines.length, 100, width - 100),
      y: map(l.id, 0, lines.length, height - 100, 100)
    };
  }

  if (form === 2) {
    return { x: cx, y: cy };
  }

  if (form === 3) {
    return {
      x: cx,
      y: map(l.id, 0, lines.length, 150, height - 150)
    };
  }

  if (form === 4) {
    return {
      x: random(width),
      y: random(height)
    };
  }
}

// =========================
// ЛИНИИ
// =========================

function drawLines() {
  stroke(240);
  strokeCap(PROJECT);

  for (let l of lines) {
    strokeWeight(l.w);

    let posA = getFormPosition(currentForm, l);
    let posB = getFormPosition(nextForm, l);

    let tx = lerp(posA.x, posB.x, formProgress);
    let ty = lerp(posA.y, posB.y, formProgress);

    let chaoticX =
      l.baseX +
      random(-chaos * 60, chaos * 60) +
      noise(frameCount * 0.05 + l.id) * 40;

    let chaoticY =
      l.baseY +
      random(-chaos * 60, chaos * 60) +
      noise(frameCount * 0.05 + l.id + 1000) * 40;

    let x = lerp(chaoticX, tx, structure);
    let y = lerp(chaoticY, ty, structure);

    let angle = atan2(y - l.baseY, x - l.baseX);

    let len = l.len * (1 + chaos * 0.4);

    let x2 = x + cos(angle) * len;
    let y2 = y + sin(angle) * len;

    line(x, y, x2, y2);
  }
}

// =========================
// DATA
// =========================

function generateLines() {
  for (let i = 0; i < 220; i++) {
    lines.push({
      id: i,
      baseX: random(width),
      baseY: random(height),
      len: random(40, 140),
      w: random(2, 4)
    });
  }
}

// =========================
// TEXT (ПОСТЕРНЫЙ)
// =========================

function drawTexts() {
  textAlign(CENTER, CENTER);

  fill(255, titleAlpha);

  // МАКСИМАЛЬНАЯ ПЛАКАТНОСТЬ
  textSize(110);
  text('SEGA BODEGA', width / 2, 150);

  textSize(48);
  text('WORLD TOUR', width / 2, 235);

  textSize(32);
  text('2026', width / 2, height - 190);
}

// =========================
// BOTTOM BAR
// =========================

function drawBottomBar() {
  let barH = 120;

  fill(240);
  rect(0, height - barH, width, barH);

  fill(0);
  textAlign(CENTER, CENTER);

  textSize(36);
  textLeading(36);

  let mainText =
    'I CREATED THE UNIVERSE SO THAT LIFE\nCOULD CREATE A LANGUAGE SO COMPLEX';

  let altText =
    'JUST TO SAY HOW MUCH I LOVE YOU';

  if (showAltText) {
    text(altText, width / 2, height - barH / 2);
  } else {
    text(mainText, width / 2, height - barH / 2);
  }
}