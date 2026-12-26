import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { CFG, createGame, step, BOSS_TIERS } from './sim.js';
import { createWorld } from './world.js';
import { createActors } from './actors.js';
import { createFx } from './fx.js';
import { SCHOOL_COLOR } from './models.js';
import { smartBot } from './bot.js';

const params = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const canvas = $('game');
const isTouch = matchMedia('(pointer: coarse)').matches;

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.info.autoReset = false; // total draw calls across all passes
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, 1, 3, 420);

const world = createWorld(scene, renderer);
const fx = createFx(scene, world.glowTex);
const actors = createActors(scene, world, true);

// ---------- quality ----------
let quality = params.has('q') ? +params.get('q') : (isTouch ? 1 : 2);
let pixelScale = 1;
let composer = null, bloom = null, grade = null;
const rtSamples = () => (quality >= 2 ? 4 : 0);

const GRADE = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uFlash: { value: 0 }, uAspect: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uTime; uniform float uFlash; uniform float uAspect;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec3 col = c.rgb;
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      // split tone: cool shadows, warm highlights, slight emerald mids
      col = mix(col, col * vec3(0.88, 0.97, 1.12), smoothstep(0.5, 0.0, l) * 0.55);
      col = mix(col, col * vec3(1.10, 1.02, 0.88), smoothstep(0.4, 0.95, l) * 0.5);
      col = mix(vec3(l), col, 1.08);
      vec2 d = (vUv - 0.5) * vec2(uAspect > 1.0 ? 1.0 : 1.0, 1.0);
      float v = smoothstep(0.85, 0.25, length(d * vec2(1.0, 0.9)));
      col *= mix(0.62, 1.0, v);
      col += (h(vUv * 1024.0) - 0.5) * 0.028;
      col += vec3(1.0, 0.1, 0.05) * uFlash * smoothstep(0.2, 0.9, length(d)) * 0.7;
      gl_FragColor = vec4(col, c.a);
    }`,
};

function buildComposer() {
  if (composer) { composer.dispose(); composer = null; }
  if (quality < 1) return;
  const size = renderer.getSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x * renderer.getPixelRatio(), size.y * renderer.getPixelRatio(), { type: THREE.HalfFloatType, samples: rtSamples() });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.55, 0.65, 0.86);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  grade = new ShaderPass(GRADE); composer.addPass(grade);
}

function applyQuality() {
  const dpr = window.devicePixelRatio || 1;
  const cap = quality >= 2 ? 2 : quality === 1 ? 1.5 : 1;
  const pr = Math.max(0.5, Math.min(dpr, cap) * pixelScale);
  renderer.setPixelRatio(pr);
  renderer.shadowMap.enabled = quality >= 2;
  world.setShadows(quality >= 2);
  world.setPixelRatio(pr); fx.mat.uniforms.uPx.value = pr;
  resize();
  buildComposer();
  // shaders using shadows must be recompiled when the toggle changes
  scene.traverse((o) => { if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => (m.needsUpdate = true)); } });
}

// ---------- camera framing ----------
const camState = { shake: 0, punch: 0 };
function frame() {
  const w = window.innerWidth, h = window.innerHeight; const aspect = w / h;
  const portrait = aspect < 1;
  const vfov = portrait ? 58 : 46;
  camera.fov = vfov; camera.aspect = aspect;
  const P = THREE.MathUtils.degToRad(portrait ? 27 : 21); // view pitch, downward
  const half = THREE.MathUtils.degToRad(vfov / 2);
  const thetaS = P + 0.62 * half; // angle below the horizon at which the swarm should appear (lower part of the screen)
  const hf = 2 * Math.atan(Math.tan(half) * aspect);
  const need = 11.8; // road width plus margin
  const Ds = Math.max(15, (need / 2) / Math.tan(hf / 2)); // distance camera to swarm
  const H = Ds * Math.sin(thetaS), Zc = CFG.swarmZ + Ds * Math.cos(thetaS);
  camera.userData.base = new THREE.Vector3(0, H, Zc);
  camera.userData.dir = new THREE.Vector3(0, -Math.sin(P), -Math.cos(P));
  camera.updateProjectionMatrix();
}
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); }
  if (grade) grade.uniforms.uAspect.value = w / h;
  frame();
}
window.addEventListener('resize', resize);

// ---------- game state ----------
let game = createGame((Math.random() * 1e9) | 0);
let mode = 'ready'; // ready | playing | over
let targetX = 0;
let autoplay = params.has('auto');
let simSpeed = 1;
let time = 0;
const bossesSeen = new Set();

function startGame() {
  game = createGame((Math.random() * 1e9) | 0);
  mode = 'playing'; targetX = 0; $('start').classList.remove('show'); $('over').classList.remove('show');
  $('school').style.display = 'none'; clearBars(); fxClearSchool();
}
$('play').addEventListener('pointerdown', (e) => { e.stopPropagation(); startGame(); });
$('again').addEventListener('pointerdown', (e) => { e.stopPropagation(); startGame(); });

// ---------- input ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
let pointerActive = false;
function pointerToX(clientX, clientY) {
  ndc.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  if (ray.ray.intersectPlane(plane, hit)) return hit.x;
  return targetX;
}
canvas.addEventListener('pointerdown', (e) => { pointerActive = true; try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* synthetic events */ } if (mode === 'playing') targetX = pointerToX(e.clientX, e.clientY); });
canvas.addEventListener('pointermove', (e) => { if (mode === 'playing' && (pointerActive || e.pointerType === 'mouse')) targetX = pointerToX(e.clientX, e.clientY); });
canvas.addEventListener('pointerup', () => { pointerActive = false; });
const keys = {};
window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; if ((e.key === ' ' || e.key === 'Enter') && mode !== 'playing') startGame(); });
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

// ---------- UI helpers (numbers and icons only) ----------
const ui = $('ui');
const worthEl = $('worth');
const fmt = (n) => {
  n = Math.floor(n);
  if (n < 1000) return String(n);
  const u = ['K', 'M', 'B', 'T', 'Q']; let i = -1; let v = n;
  while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; }
  return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)).replace(/\.?0+$/, '') + u[i];
};
const v3 = new THREE.Vector3();
function project(x, y, z) {
  v3.set(x, y, z).project(camera);
  return { x: (v3.x * 0.5 + 0.5) * window.innerWidth, y: (-v3.y * 0.5 + 0.5) * window.innerHeight, behind: v3.z > 1 };
}
function popup(x, y, z, text, cls) {
  const p = project(x, y, z); const el = document.createElement('div');
  el.className = 'pop num ' + cls; el.textContent = text; el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
  ui.appendChild(el); setTimeout(() => el.remove(), 1000);
}
const bars = new Map();
function barFor(key, cls) {
  let b = bars.get(key);
  if (!b) {
    const el = document.createElement('div'); el.className = 'bar ' + cls;
    el.innerHTML = '<div class="n num"></div><div class="t"><div class="f"></div></div>';
    ui.appendChild(el); b = { el, n: el.children[0], f: el.children[1].children[0], last: -1 }; bars.set(key, b);
  }
  return b;
}
function clearBars() { for (const b of bars.values()) b.el.remove(); bars.clear(); }
function syncBars() {
  const seen = new Set();
  for (const b of game.bosses) {
    if (b.z < -64) continue;
    const key = 'b' + b.id; seen.add(key); const bar = barFor(key, 'boss');
    const sc = 3.4 + b.tier * 0.1 + (b.tier >= 3 ? 0.6 : 0);
    const p = project(b.x, sc * (1 + 0.14 * b.cycle) + 0.9, b.z);
    bar.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
    const hp = Math.max(0, Math.ceil(b.hp));
    if (hp !== bar.last) { bar.last = hp; bar.n.textContent = fmt(hp); bar.f.style.transform = `scaleX(${Math.max(0, b.hp / b.maxHp)})`; }
  }
  for (const s of game.statues) {
    if (s.z < -44) continue;
    const key = 's' + s.id; seen.add(key); const bar = barFor(key, 'statue');
    const p = project(s.x, 5.4, s.z);
    bar.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
    const hp = Math.max(0, Math.ceil(s.hp));
    if (hp !== bar.last) { bar.last = hp; bar.n.textContent = fmt(hp); bar.f.style.transform = `scaleX(${Math.max(0, s.hp / s.maxHp)})`; }
  }
  for (const [k, b] of bars) if (!seen.has(k)) { b.el.remove(); bars.delete(k); }
}

const SCHOOL_ICON = {
  fire: '<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500C8.500 12 10 12 10 10c0-2-.5-4 2-8z" fill="#ff8a3a"/></svg>',
  lightning: '<svg viewBox="0 0 24 24"><path d="M13 2 5 14h6l-1 8 9-13h-6z" fill="#ffe65a"/></svg>',
  ice: '<svg viewBox="0 0 24 24" fill="none" stroke="#8aeaff" stroke-width="2.4" stroke-linecap="round"><path d="M12 2v20M3.300 7l17.400 10M3.300 17 20.700 7"/></svg>',
  beam: '<svg viewBox="0 0 24 24" fill="none" stroke="#ff74dc" stroke-width="3" stroke-linecap="round"><path d="M12 3v18"/><circle cx="12" cy="4" r="2" fill="#ff74dc"/></svg>',
};
function setSchoolIcon(s) {
  const el = $('school'); el.style.display = 'flex'; el.innerHTML = SCHOOL_ICON[s]; el.style.color = '#' + SCHOOL_COLOR[s].toString(16).padStart(6, '0');
}
function fxClearSchool() { $('school').innerHTML = ''; }

const BOSS_ICON = [
  '<svg viewBox="0 0 24 24"><path d="M12 4c-3 0-5 2-5 5 0 1 .3 2 1 3-1 1-2 3-2 6h12c0-3-1-5-2-6 .7-1 1-2 1-3 0-3-2-5-5-5zM4 7l3 2M20 7l-3 2"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M3 15c0-3 3-5 7-5l3-4 2 1-1 3c3 0 6 2 6 5v4h-2v-3H9v3H7v-3H5v3H3z"/></svg>',
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.500"/><path d="M5 20c0-6 3-9 7-9s7 3 7 9z"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M2 8c4 0 7 2 10 6 3-4 6-6 10-6-2 3-3 6-3 9l-4-3-3 5-3-5-4 3c0-3-1-6-3-9z"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M2 6c5 0 8 2 10 6 2-4 5-6 10-6-1 4-2 7-5 9l1 5-6-3-6 3 1-5C4 13 3 10 2 6z"/></svg>',
];
function showGameOver() {
  const row = $('boss-icons'); row.innerHTML = '';
  const reached = Math.min(game.bossesKilled, 5);
  for (let i = 0; i < 5; i++) { const d = document.createElement('div'); d.className = 'bi' + (i < Math.max(reached, 0) ? ' on' : ''); d.innerHTML = BOSS_ICON[i]; row.appendChild(d); }
  $('over').classList.add('show');
}

// ---------- event handling ----------
const flashEl = $('flash');
let flashT = 0;
function handleEvents() {
  for (const e of game.events) {
    switch (e.type) {
      case 'kill': fx.burst({ x: e.x, z: e.z, y: 0.5, n: 4, color: 0x7fb4ff, speed: 1.8, up: 1.4, life: 0.5, size: 0.22 }); break;
      case 'boom': fx.burst({ x: e.x, z: e.z, y: 0.5, n: 22, color: 0xff8a3a, speed: e.r * 2.4, up: 2.2, life: 0.6, size: 0.45 }); fx.ring({ x: e.x, z: e.z, color: 0xffc070, speed: e.r * 3.2, n: 24 }); break;
      case 'frost': fx.ring({ x: e.x, z: e.z, color: 0x9deeff, speed: e.r * 2.5, n: 22, size: 0.28 }); break;
      case 'zap': fx.line({ x0: e.x0, z0: e.z0, x1: e.x1, z1: e.z1, color: 0xfff08a, n: 9 }); break;
      case 'beam': actors.fireBeam(e.x, e.z0, e.z1, e.level, SCHOOL_COLOR.beam); break;
      case 'merge': {
        fx.burst({ x: e.x, y: 1.0, z: CFG.swarmZ, n: 40, color: 0xffe08a, speed: 3.5, up: 4, life: 0.9, size: 0.4, spread: 1.2 });
        fx.ring({ x: e.x, z: CFG.swarmZ, y: 0.2, color: 0xffd36a, speed: 6, n: 36, life: 0.6, size: 0.35 });
        camState.punch = Math.max(camState.punch, 0.6 + e.level * 0.12);
        break;
      }
      case 'collect': {
        const c = e.kind === 'mult' ? 0xc07bff : e.big ? 0xffc24d : 0x7ff5e6;
        fx.burst({ x: e.x, y: 1.2, z: CFG.swarmZ - 0.4, n: e.big ? 26 : 5, color: c, speed: e.big ? 4 : 1.6, up: 3, life: 0.7, size: e.big ? 0.4 : 0.25, spread: e.big ? 1.2 : 0.3 });
        if (e.gain > 0 && (e.big || e.gain > 1)) popup(game.swarm.cx, 2.2, CFG.swarmZ, '+' + fmt(e.gain), 'good');
        if (e.big) camState.punch = Math.max(camState.punch, 0.35);
        break;
      }
      case 'familiar': {
        const c = SCHOOL_COLOR[e.school]; setSchoolIcon(e.school);
        fx.burst({ x: game.swarm.cx, y: 1.2, z: CFG.swarmZ, n: 50, color: c, speed: 4, up: 4, life: 1.0, size: 0.45, spread: 1.4 });
        fx.ring({ x: game.swarm.cx, z: CFG.swarmZ, y: 0.2, color: c, speed: 7, n: 40, life: 0.7, size: 0.4 });
        camState.punch = 0.8; break;
      }
      case 'statueHit': break;
      case 'statueBreak': {
        const c = e.content.kind === 'familiar' ? SCHOOL_COLOR[e.content.school] : e.content.kind === 'mult' ? 0xc07bff : 0xffc24d;
        fx.burst({ x: e.x, y: 2, z: e.z, n: 30, color: 0xb8c4e0, speed: 4, up: 5, life: 0.9, size: 0.3, grav: 9, spread: 0.8 });
        fx.burst({ x: e.x, y: 3, z: e.z, n: 30, color: c, speed: 3, up: 4, life: 0.9, size: 0.5, spread: 0.4 });
        camState.shake = Math.max(camState.shake, 0.25); break;
      }
      case 'bossDie': {
        fx.burst({ x: e.x, y: 2, z: e.z, n: 120, color: 0xffd9a0, speed: 8, up: 8, life: 1.3, size: 0.7, spread: 2.2 });
        fx.burst({ x: e.x, y: 2, z: e.z, n: 80, color: 0xff7a4a, speed: 5, up: 6, life: 1.1, size: 0.6, spread: 2 });
        fx.ring({ x: e.x, z: e.z, y: 0.3, color: 0xffe0a0, speed: 12, n: 60, life: 0.9, size: 0.5 });
        camState.shake = 0.7; camState.punch = 1; break;
      }
      case 'damage': {
        fx.burst({ x: e.x, y: 0.8, z: CFG.lineZ + 0.3, n: e.boss ? 40 : 6, color: 0xff5a4a, speed: e.boss ? 5 : 2, up: 2, life: 0.6, size: e.boss ? 0.5 : 0.25, spread: 0.6 });
        if (e.boss) { popup(game.swarm.cx, 2.4, CFG.swarmZ, '-' + fmt(e.n), 'bad'); camState.shake = 0.9; flashT = 1; }
        else if (Math.random() < 0.25) popup(e.x, 1.3, CFG.lineZ, '-1', 'bad');
        if (!e.boss) { flashT = Math.max(flashT, 0.35); camState.shake = Math.max(camState.shake, 0.1); }
        break;
      }
      case 'gameOver': mode = 'over'; setTimeout(showGameOver, 700); break;
      default: break;
    }
  }
  game.events.length = 0;
}

// ---------- main loop ----------
let last = performance.now(), acc = 0;
const perf = { ema: 16.7, frames: 0, slow: 0, fast: 0, calls: 0, tris: 0, longest: 0 };
const debugEl = $('debug');
if (params.has('debug')) debugEl.style.display = 'block';
const lanternBase = world.lights.lantern;

function updateCamera(dt) {
  const b = camera.userData.base, dir = camera.userData.dir;
  camState.shake = Math.max(0, camState.shake - dt * 1.6); camState.punch = Math.max(0, camState.punch - dt * 2.2);
  const sx = (Math.random() - 0.5) * camState.shake * 0.35, sy = (Math.random() - 0.5) * camState.shake * 0.25;
  // follow the swarm slightly for a lively feel
  const follow = game.swarm.cx * 0.18;
  camera.position.set(b.x + follow + sx, b.y + sy - camState.punch * 0.25, b.z + camState.punch * -0.5);
  camera.lookAt(camera.position.x - follow * 0.4 + dir.x * 40, camera.position.y + dir.y * 40, camera.position.z + dir.z * 40);
}

function renderFrame() {
  renderer.info.reset();
  if (composer) { grade.uniforms.uTime.value = time % 10; composer.render(); } else renderer.render(scene, camera);
}

function adapt(dtMs) {
  perf.ema += (dtMs - perf.ema) * 0.05; perf.frames++;
  if (params.has('q')) return;
  if (perf.frames < 120) return;
  if (perf.ema > 24) { perf.slow++; perf.fast = 0; } else if (perf.ema < 13.5) { perf.fast++; perf.slow = Math.max(0, perf.slow - 1); } else { perf.slow = 0; perf.fast = 0; }
  if (perf.slow > 40) {
    perf.slow = 0;
    if (pixelScale > 0.75) pixelScale = Math.max(0.6, pixelScale - 0.15); else if (quality > 0) quality--;
    perf.frames = 60; applyQuality();
  } else if (perf.fast > 600 && (quality < (isTouch ? 1 : 2) || pixelScale < 1)) {
    perf.fast = 0; if (pixelScale < 1) pixelScale = Math.min(1, pixelScale + 0.15); else quality++;
    perf.frames = 60; applyQuality();
  }
}

function tick(now) {
  requestAnimationFrame(tick);
  let dt = (now - last) / 1000; last = now;
  const dtMs = dt * 1000;
  dt = Math.min(dt, 0.1);
  time += dt;
  perf.longest = Math.max(perf.longest * 0.995, dtMs);

  if (mode === 'playing') {
    let tx = targetX;
    if (autoplay) tx = smartBot(game);
    else {
      const kx = (keys['arrowright'] || keys['d'] ? 1 : 0) - (keys['arrowleft'] || keys['a'] ? 1 : 0);
      if (kx) { targetX = game.swarm.cx + kx * 3; tx = targetX; }
    }
    acc += dt * simSpeed;
    let n = 0;
    while (acc >= 1 / 60 && n < 6) { step(game, 1 / 60, tx); handleEvents(); acc -= 1 / 60; n++; if (game.over) break; }
    if (n === 6) acc = 0;
  } else {
    // ambient animation in menus: gentle swarm sway, no simulation
    game.swarm.cx = Math.sin(time * 0.6) * 1.2;
    for (const e of game.swarm.ents) e.x = game.swarm.cx + e.sx;
    if (autoplay && mode === 'ready') startGame();
    handleEvents();
  }

  world.update(dt, time, mode === 'playing' || mode === 'over' ? CFG.scroll : 1.2);
  fx.update(dt);
  actors.sync(game, dt, time, camera);
  updateCamera(dt);

  // lantern light follows the swarm and breathes
  const n = Math.max(1, game.swarm.ents.length);
  lanternBase.position.set(game.swarm.cx, 2.4, CFG.swarmZ + 1);
  lanternBase.intensity = (26 + 9 * Math.sqrt(n)) * (0.95 + 0.05 * Math.sin(time * 9) + 0.03 * Math.sin(time * 23));
  const sc = game.school ? new THREE.Color(SCHOOL_COLOR[game.school]).lerp(new THREE.Color(0xffb066), 0.45) : new THREE.Color(0xffb066);
  lanternBase.color.copy(sc);

  // overlays
  if (mode === 'playing') {
    const p = project(game.swarm.cx, 2.6 + game.swarm.rowsN * 0.1, CFG.swarmZ);
    worthEl.style.opacity = 1; worthEl.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`; worthEl.textContent = fmt(game.worth);
    syncBars();
  } else if (mode === 'over') { worthEl.style.opacity = 0; clearBars(); } else { worthEl.style.opacity = 0; }
  flashT = Math.max(0, flashT - dt * 2.5); flashEl.style.opacity = flashT;
  if (grade) grade.uniforms.uFlash.value = flashT;

  renderFrame();
  adapt(dtMs);
  if (debugEl.style.display === 'block' && perf.frames % 20 === 0) {
    const info = renderer.info.render;
    debugEl.textContent = `fps ${(1000 / perf.ema).toFixed(0)}  (${perf.ema.toFixed(1)}ms, max ${perf.longest.toFixed(0)})\nq${quality} px${renderer.getPixelRatio().toFixed(2)}\ncalls ${info.calls} tris ${(info.triangles / 1000).toFixed(0)}k\nenemies ${game.enemies.length} ents ${game.swarm.ents.length}\nt ${game.t.toFixed(0)}s worth ${game.worth}`;
  }
}

// test hooks (used for exploratory testing in a browser)
window.__swarm = {
  get game() { return game; }, get mode() { return mode; }, perf, renderer, scene, camera, composer: () => composer,
  start: startGame, setAuto(v) { autoplay = v; },
  bench(n = 120) { // CPU cost per frame of simulation + scene sync (excludes GPU work)
    const t0 = performance.now(); let simMs = 0, syncMs = 0;
    for (let i = 0; i < n; i++) { const a = performance.now(); if (!game.over) { step(game, 1 / 60, smartBot(game)); handleEvents(); } const b = performance.now(); fx.update(1 / 60); actors.sync(game, 1 / 60, time, camera); const c = performance.now(); simMs += b - a; syncMs += c - b; }
    return { simMs: simMs / n, syncMs: syncMs / n, enemies: game.enemies.length, bullets: game.bullets.length, ents: game.swarm.ents.length, worth: game.worth, t: game.t };
  },
  advance(sec, bot = true) { if (mode !== 'playing') startGame(); const n = Math.round(sec * 60); for (let i = 0; i < n && !game.over; i++) { step(game, 1 / 60, bot ? smartBot(game) : targetX); handleEvents(); } }, setSpeed(v) { simSpeed = v; },
  setQuality(q) { quality = q; applyQuality(); }, quality: () => quality,
  shot(w = 480, q = 0.8) { actors.sync(game, 0.5, time, camera); actors.sync(game, 0.016, time, camera); updateCamera(0); renderFrame(); const c = document.createElement('canvas'); const r = canvas.height / canvas.width; c.width = w; c.height = Math.round(w * r); c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); },
};

applyQuality();
frame();
requestAnimationFrame((t) => { last = t; tick(t); });
setTimeout(() => { const b = $('boot'); b.style.opacity = 0; setTimeout(() => b.remove(), 700); }, 300);
