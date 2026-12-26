// Swarm Cannon: pure game simulation (no rendering). Shared by the browser game and the headless balance bots.

export const CFG = {
  laneX: [-3, 0, 3],
  laneHalf: 1.5,
  roadHalf: 4.6,
  zFar: -78,
  lineZ: -1.4,
  swarmZ: 0.2,
  scroll: 4.0, // gates and statues speed (units/s)
  enemySpeed: 5.0, // screen speed; the road scrolls at `scroll`, so the horde marches forward relative to the ground
  bossSpeed: 4.5,
  hordeStart: 6,
  fireInterval: 0.6,
  bulletSpeed: 24,
  bulletRange: 62,
  startWorth: 1,
  topCap: 10, // max bodies of the top level; extra worth makes each stronger
  slot: 0.86,
  unit: 1.35, // visual scale of apprentices
  // pierce count by level (how many horde enemies one bullet can kill)
  pierce: [1, 3, 6, 12, 24, 48],
  streamEvery: 0.7,
  bigGateEvery: 8,
  statueEvery: 12,
  bossEvery: 45,
  firstBoss: 42,
  enemyDensity: (t) => Math.min(9, 0.3 + 0.01 * t), // enemies per unit of road length
  enemyRate: (t) => CFG.enemyDensity(t) * CFG.enemySpeed,
  refDouble: 55,
  addFrac: 0.12,
  multCap: 1.5, // a multiplier gate never gives more than this many reference strengths
  bossHpMul: 30,
  bossDmgMul: 14,
  bossHp: (k) => Math.round(CFG.bossHpMul * ref(CFG.firstBoss + CFG.bossEvery * k + 17)),
  bossDmg: (k) => Math.round(CFG.bossDmgMul * ref(CFG.firstBoss + CFG.bossEvery * k + 17)),
  statueHp: (k) => Math.round(6 * Math.pow(1.13, k)),
};

export const LEVELS = [1, 5, 25, 125, 625, 3125];
export const BOSS_TIERS = ['goblin', 'centaur', 'ogre', 'wyvern', 'dragon'];
export const SCHOOLS = ['fire', 'lightning', 'ice', 'beam'];

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function countsOf(worth) {
  const c = [0, 0, 0, 0, 0, 0];
  let w = Math.max(0, Math.floor(worth));
  for (let i = 0; i < 5; i++) { c[i] = w % 5; w = Math.floor(w / 5); }
  c[5] = w;
  return c;
}

export function createGame(seed = 1) {
  const g = {
    seed, rand: mulberry32(seed), t: 0, over: false, nextId: 1,
    worth: CFG.startWorth, counts: countsOf(CFG.startWorth),
    school: null, schoolLevelBoost: 0,
    swarm: { cx: 0, target: 0, ents: [], hw: 0.4, dirty: true },
    enemies: [], bosses: [], statues: [], gates: [], bullets: [], events: [],
    timers: { stream: 0, big: 4, statue: 6, boss: 0, enemy: 0, rewardGuard: 0 },
    bossIndex: 0, statueIndex: 0, bossesKilled: 0, bossesSpawned: 0, stats: {},
  };
  reconcile(g, true);
  prewarm(g, 16);
  return g;
}

function emit(g, type, data) { g.events.push({ type, ...data }); }

// ---- worth and swarm composition ----
export function setWorth(g, w) {
  const prev = g.counts;
  g.worth = Math.max(0, Math.round(w));
  g.counts = countsOf(g.worth);
  // merge events: a higher level gained while a lower one wrapped
  for (let L = 1; L < 6; L++) {
    if (g.counts[L] > prev[L] && g.counts[L - 1] < prev[L - 1] + 1) {
      emit(g, 'merge', { level: L, x: g.swarm.cx });
    }
  }
  g.swarm.dirty = true;
  reconcile(g, false);
  if (g.worth <= 0 && !g.over) { g.over = true; emit(g, 'gameOver', {}); }
}

function reconcile(g, init) {
  const S = g.swarm;
  for (let L = 0; L < 6; L++) {
    const have = S.ents.filter((e) => e.level === L);
    const total = g.counts[L];
    const want = L === 5 ? Math.min(total, CFG.topCap) : total;
    const mult = want > 0 ? total / want : 1;
    for (const e of have) e.mult = mult;
    if (have.length > want) {
      // remove the extras (last created first)
      for (let i = 0; i < have.length - want; i++) {
        const e = have[have.length - 1 - i];
        S.ents.splice(S.ents.indexOf(e), 1);
      }
    } else if (have.length < want) {
      for (let i = 0; i < want - have.length; i++) {
        S.ents.push({ id: g.nextId++, level: L, x: S.cx, z: CFG.swarmZ, sx: S.cx, sz: CFG.swarmZ, cd: g.rand() * CFG.fireInterval, born: init ? -1 : g.t, mult });
      }
    }
  }
  S.dirty = true;
}

function layout(g) {
  const S = g.swarm;
  const ents = S.ents.slice().sort((a, b) => b.level - a.level || a.id - b.id);
  const n = ents.length;
  const cols = Math.max(1, Math.min(8, Math.ceil(Math.sqrt(n * 1.5))));
  const rows = [];
  for (let i = 0; i < n; i += cols) rows.push(ents.slice(i, i + cols));
  let maxw = 0;
  const backZ = CFG.swarmZ + (rows.length - 1) * 0.8;
  rows.forEach((row, ri) => {
    const w = (row.length - 1) * CFG.slot;
    maxw = Math.max(maxw, w);
    row.forEach((e, ci) => {
      e.sx = -w / 2 + ci * CFG.slot;
      e.sz = backZ - ri * 0.8; // highest levels at the back, smallest in front
    });
  });
  S.hw = Math.max(0.5, maxw / 2 + 0.55);
  S.rowsN = rows.length;
  S.dirty = false;
}

// ---- spawning ----
function spawnEnemy(g, z) {
  const x = CFG.laneX[0] + (g.rand() * 2 - 1) * (CFG.laneHalf - 0.2);
  g.enemies.push({ id: g.nextId++, x, z, slow: 0, spd: 0.92 + g.rand() * 0.16, ph: g.rand() * 6.28 });
}

function spawnBoss(g) {
  const k = g.bossIndex++;
  g.bossesSpawned++;
  g.bosses.push({
    id: g.nextId++, k, tier: k % 5, cycle: Math.floor(k / 5),
    x: CFG.laneX[0], z: CFG.zFar, hp: CFG.bossHp(k), maxHp: CFG.bossHp(k), dmg: CFG.bossDmg(k), slow: 0, hitT: 0,
  });
  emit(g, 'bossSpawn', { k });
}

export const ref = (t) => 8 * Math.pow(2, t / CFG.refDouble); // reference strength curve used to scale gate values and bosses

function bigGateType(g) {
  const t = g.t;
  const addV = Math.max(5, Math.round(CFG.addFrac * ref(t)));
  const pool = [
    { kind: 'add', v: addV, w: 4 },
    { kind: 'add', v: Math.round(addV * 2.5), w: 1.5 },
    { kind: 'mult', v: 2, w: 1.2 },
  ];
  if (t > 150) pool.push({ kind: 'mult', v: 3, w: 0.5 });
  if (t > 300) pool.push({ kind: 'mult', v: 4, w: 0.3 });
  let tot = 0; pool.forEach((p) => (tot += p.w));
  let r = g.rand() * tot;
  for (const p of pool) { if ((r -= p.w) <= 0) return { kind: p.kind, v: p.v }; }
  return { kind: 'add', v: addV };
}

function spawnBigGate(g, z) {
  const ty = bigGateType(g);
  g.gates.push({ id: g.nextId++, big: true, kind: ty.kind, v: ty.v, x: CFG.laneX[2] + (g.rand() * 2 - 1) * 0.35, z, half: 1.25 });
  g.timers.rewardGuard = 2.4;
}

function spawnStatue(g, z) {
  const k = g.statueIndex++;
  const famil = g.rand() < 0.45;
  const content = famil ? { kind: 'familiar', school: SCHOOLS[Math.floor(g.rand() * SCHOOLS.length)] } : { kind: 'gate', ...bigGateType(g) };
  const hp = CFG.statueHp(k);
  g.statues.push({ id: g.nextId++, k, x: CFG.laneX[2] + (g.rand() * 2 - 1) * 0.5, z, hp, maxHp: hp, content, hitT: 0 });
  g.timers.rewardGuard = 3.0;
}

function spawnTick(g, dt, z0, scrollBy) {
  const T = g.timers;
  T.stream -= dt; T.big -= dt; T.statue -= dt; T.rewardGuard -= dt; T.boss -= dt; T.enemy += !g.prewarming && g.t >= CFG.hordeStart ? dt * CFG.enemyRate(g.t) : 0;
  while (T.stream <= 0) { T.stream += CFG.streamEvery; g.gates.push({ id: g.nextId++, big: false, kind: 'add', v: 1, x: CFG.laneX[1], z: z0, half: 1.3 }); }
  if (T.big <= 0 && T.rewardGuard <= 0) { T.big = CFG.bigGateEvery * (0.8 + g.rand() * 0.4); spawnBigGate(g, z0); }
  if (T.statue <= 0 && T.rewardGuard <= 0) { T.statue = CFG.statueEvery * (0.8 + g.rand() * 0.4); spawnStatue(g, z0); }
  if (T.boss <= 0 && !g.prewarming) { T.boss = CFG.bossEvery; spawnBoss(g); }
  // horde: spawn in small clusters so it reads as a mass
  while (T.enemy >= 1) { T.enemy -= 1; spawnEnemy(g, z0 - g.rand() * 1.6); }
}

function prewarm(g, secs) {
  // advance spawners and movement only, no combat, so the road is populated at the start
  const dt = 1 / 30;
  g.prewarming = true;
  for (let s = 0; s < secs; s += dt) {
    g.t += dt;
    spawnTick(g, dt, CFG.zFar, 0);
    for (const e of g.enemies) e.z += CFG.enemySpeed * e.spd * dt;
    for (const b of g.bosses) b.z += CFG.bossSpeed * dt;
    for (const o of g.gates) o.z += CFG.scroll * dt;
    for (const o of g.statues) o.z += CFG.scroll * dt;
  }
  g.prewarming = false;
  g.t = 0; g.timers.boss = CFG.firstBoss; g.events.length = 0;
}

// ---- combat ----
function bulletLevel(L) { return Math.pow(5, L); }

function fire(g, e) {
  const L = e.level;
  const school = g.school;
  if (school === 'beam') {
    const half = 0.26 + 0.05 * L;
    const m = e.mult || 1;
    const maxKills = Math.ceil(CFG.pierce[L] * 2 * m);
    const dmg = bulletLevel(L) * m;
    let kills = 0, stopZ = e.z - CFG.bulletRange;
    // find nearest blocker (boss/statue) in the column
    let blocker = null;
    for (const b of g.bosses) if (Math.abs(b.x - e.x) < 1.55 + half && b.z < e.z && b.z > stopZ) { blocker = b; stopZ = b.z; }
    for (const s of g.statues) if (Math.abs(s.x - e.x) < 1.1 + half && s.z < e.z && s.z > stopZ) { blocker = s; stopZ = s.z; }
    const cand = g.enemies.filter((en) => Math.abs(en.x - e.x) < 0.32 + half && en.z < e.z && en.z > stopZ).sort((a, b) => b.z - a.z);
    for (const en of cand) { if (kills >= maxKills) break; killEnemy(g, en); kills++; }
    if (kills >= maxKills && cand.length) stopZ = cand[Math.min(cand.length, kills) - 1].z;
    if (blocker && kills < maxKills) hitBlocker(g, blocker, dmg);
    emit(g, 'beam', { x: e.x, z0: e.z, z1: Math.max(stopZ, e.z - CFG.bulletRange), level: L });
    return;
  }
  g.bullets.push({ id: g.nextId++, x: e.x, z: e.z, zp: e.z, level: L, dmg: bulletLevel(L) * (e.mult || 1), pierce: Math.ceil(CFG.pierce[L] * (e.mult || 1)), r: 0.2 + 0.075 * L, school, hit: new Set(), dist: 0 });
}

function killEnemy(g, en) {
  const i = g.enemies.indexOf(en);
  if (i >= 0) { g.enemies.splice(i, 1); emit(g, 'kill', { x: en.x, z: en.z }); g.stats.kills = (g.stats.kills || 0) + 1; }
}

function hitBlocker(g, tgt, dmg) {
  tgt.hp -= dmg; tgt.hitT = 0.12;
  if (tgt.maxHp !== undefined && g.bosses.includes(tgt)) {
    emit(g, 'bossHit', { id: tgt.id });
    if (tgt.hp <= 0) {
      g.bosses.splice(g.bosses.indexOf(tgt), 1); g.bossesKilled++;
      emit(g, 'bossDie', { x: tgt.x, z: tgt.z, tier: tgt.tier, k: tgt.k });
    }
  } else {
    emit(g, 'statueHit', { id: tgt.id });
    if (tgt.hp <= 0) {
      g.statues.splice(g.statues.indexOf(tgt), 1);
      emit(g, 'statueBreak', { x: tgt.x, z: tgt.z, content: tgt.content });
      const c = tgt.content;
      if (c.kind === 'familiar') g.gates.push({ id: g.nextId++, big: true, kind: 'familiar', school: c.school, x: tgt.x, z: tgt.z, half: 0.9 });
      else g.gates.push({ id: g.nextId++, big: true, kind: c.kind, v: c.v, x: tgt.x, z: tgt.z, half: 1.25 });
    }
  }
}

function stepBullets(g, dt) {
  const keep = [];
  for (const b of g.bullets) {
    b.zp = b.z; b.z -= CFG.bulletSpeed * dt; b.dist += CFG.bulletSpeed * dt;
    let alive = b.dist < CFG.bulletRange;
    // statues and bosses stop bullets
    if (alive) {
      for (const s of g.statues) {
        if (Math.abs(s.x - b.x) < 1.1 + b.r && s.z > b.z - 0.5 && s.z < b.zp + 0.5) { hitBlocker(g, s, b.dmg); alive = false; break; }
      }
    }
    if (alive) {
      for (const bo of g.bosses) {
        if (Math.abs(bo.x - b.x) < 1.55 + b.r && bo.z > b.z - 0.9 && bo.z < b.zp + 0.9) {
          hitBlocker(g, bo, b.dmg); if (b.school === 'ice') bo.slow = 1.5; alive = false; break;
        }
      }
    }
    if (alive) {
      let first = true;
      for (let i = 0; i < g.enemies.length && alive; i++) {
        const en = g.enemies[i];
        if (Math.abs(en.x - b.x) < b.r + 0.32 && en.z > b.z - 0.4 && en.z < b.zp + 0.4 && !b.hit.has(en.id)) {
          b.hit.add(en.id);
          onEnemyHit(g, b, en);
          killEnemy(g, en); i--;
          b.pierce--;
          if (b.school === 'fire') { alive = false; }
          else if (b.pierce <= 0) alive = false;
        }
      }
    }
    if (alive) keep.push(b);
  }
  g.bullets = keep;
}

function onEnemyHit(g, b, en) {
  const L = b.level;
  if (b.school === 'fire') {
    const R = 0.9 + 0.35 * L;
    for (let i = g.enemies.length - 1; i >= 0; i--) {
      const o = g.enemies[i];
      if (o !== en && (o.x - en.x) ** 2 + (o.z - en.z) ** 2 < R * R) killEnemy(g, o);
    }
    emit(g, 'boom', { x: en.x, z: en.z, r: R });
  } else if (b.school === 'lightning') {
    let n = 1 + L, px = en.x, pz = en.z;
    const near = g.enemies.filter((o) => o !== en && (o.x - en.x) ** 2 + (o.z - en.z) ** 2 < 2.4 * 2.4).sort((a, c) => (a.x - en.x) ** 2 + (a.z - en.z) ** 2 - ((c.x - en.x) ** 2 + (c.z - en.z) ** 2));
    for (const o of near) { if (n-- <= 0) break; emit(g, 'zap', { x0: px, z0: pz, x1: o.x, z1: o.z }); px = o.x; pz = o.z; killEnemy(g, o); }
  } else if (b.school === 'ice') {
    const R = 1.4 + 0.2 * L;
    for (const o of g.enemies) if ((o.x - en.x) ** 2 + (o.z - en.z) ** 2 < R * R) o.slow = 2.5;
    emit(g, 'frost', { x: en.x, z: en.z, r: R });
  }
}

// ---- collection ----
function collect(g, o) {
  if (o.kind === 'familiar') {
    g.school = o.school;
    emit(g, 'familiar', { school: o.school, x: o.x });
    return;
  }
  const before = g.worth;
  const after = o.kind === 'mult' ? before + Math.min(before * (o.v - 1), CFG.multCap * ref(g.t)) : before + o.v;
  emit(g, 'collect', { kind: o.kind, v: o.v, big: o.big, x: o.x, z: o.z, gain: after - before });
  setWorth(g, after);
}

function damage(g, n, x, boss) {
  emit(g, 'damage', { n, x, boss: !!boss });
  setWorth(g, g.worth - n);
}

// ---- main step ----
export function step(g, dt, targetX) {
  if (g.over) return;
  g.t += dt;
  const S = g.swarm;
  if (S.dirty) layout(g);
  // swarm movement
  const lim = CFG.roadHalf - S.hw;
  S.target = Math.max(-lim, Math.min(lim, targetX));
  const k = 1 - Math.exp(-12 * dt);
  const dx = (S.target - S.cx) * k;
  const maxMove = 16 * dt;
  S.cx += Math.max(-maxMove, Math.min(maxMove, dx));
  for (const e of S.ents) {
    e.x += (S.cx + e.sx - e.x) * (1 - Math.exp(-14 * dt));
    e.z += (e.sz - e.z) * (1 - Math.exp(-14 * dt));
  }

  spawnTick(g, dt, CFG.zFar, 0);

  // movement
  for (const e of g.enemies) { e.slow = Math.max(0, e.slow - dt); e.z += CFG.enemySpeed * e.spd * (e.slow > 0 ? 0.4 : 1) * dt; }
  for (const b of g.bosses) { b.slow = Math.max(0, b.slow - dt); b.hitT = Math.max(0, b.hitT - dt); b.z += CFG.bossSpeed * (b.slow > 0 ? 0.55 : 1) * dt; }
  for (const o of g.statues) { o.hitT = Math.max(0, o.hitT - dt); o.z += CFG.scroll * dt; }
  for (const o of g.gates) o.z += CFG.scroll * dt;

  // shooting
  for (const e of S.ents) {
    e.cd -= dt;
    if (e.cd <= 0) { e.cd += CFG.fireInterval; fire(g, e); }
  }
  stepBullets(g, dt);

  // line crossings
  for (let i = g.enemies.length - 1; i >= 0; i--) {
    const en = g.enemies[i];
    if (en.z >= CFG.lineZ) { g.enemies.splice(i, 1); damage(g, 1, en.x, false); if (g.over) return; }
  }
  for (let i = g.bosses.length - 1; i >= 0; i--) {
    const b = g.bosses[i];
    if (b.z >= CFG.lineZ) { g.bosses.splice(i, 1); emit(g, 'bossHitSwarm', { x: b.x, tier: b.tier }); damage(g, b.dmg, b.x, true); if (g.over) return; }
  }

  // gates and content: collected when any part of the swarm overlaps while crossing the swarm band
  const zLo = CFG.swarmZ - 0.9, zHi = CFG.swarmZ + 0.9 + (S.rowsN || 1) * 0.8;
  for (let i = g.gates.length - 1; i >= 0; i--) {
    const o = g.gates[i];
    if (o.z >= zLo && o.z <= zHi) {
      // overlap with any entity
      let hit = false;
      for (const e of S.ents) { if (Math.abs(e.x - o.x) < o.half + 0.3) { hit = true; break; } }
      if (hit) { g.gates.splice(i, 1); collect(g, o); if (g.over) return; continue; }
    }
    if (o.z > zHi + 2.5) { g.gates.splice(i, 1); if (o.big) emit(g, 'missed', { kind: o.kind }); }
  }
  for (let i = g.statues.length - 1; i >= 0; i--) {
    const s = g.statues[i];
    if (s.z > zHi + 2.5) { g.statues.splice(i, 1); emit(g, 'missed', { kind: 'statue' }); }
  }
  // clean up anything far past
  g.events.length > 400 && g.events.splice(0, g.events.length - 400);
}

export function bossName(tier) { return BOSS_TIERS[tier]; }
