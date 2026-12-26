// Headless balance bots. Usage: node tools/balance.mjs [maxSeconds] [seeds]
import { createGame, step, CFG } from '../src/sim.js';

const lane = (i) => CFG.laneX[i];

function smartBot(g) {
  const cx = g.swarm.cx;
  const zS = CFG.swarmZ;
  // 1. imminent valuable items
  let best = null, bestScore = 0;
  for (const o of g.gates) {
    if (o.z < -16 || o.z > zS + 1) continue;
    const eta = (zS - o.z) / CFG.scroll;
    const need = Math.max(0, Math.abs(o.x - cx) - o.half) / 14;
    if (need > eta) continue;
    let val = 0;
    if (o.kind === 'familiar') val = g.school ? 3 : 9;
    else if (o.kind === 'mult') val = g.worth * (o.v - 1);
    else if (o.big) val = o.v;
    else val = 1;
    if (!o.big) val = 1;
    if (val > bestScore) { bestScore = val; best = o; }
  }
  // 2. threat
  let nearEnemies = 0;
  for (const e of g.enemies) if (e.z > -16) nearEnemies++;
  let bossNear = null;
  for (const b of g.bosses) if (b.z > -30 && (!bossNear || b.z > bossNear.z)) bossNear = b;
  const threat = nearEnemies * 1 + (bossNear ? bossNear.hp / Math.max(1, g.worth) * 4 : 0);
  // 3. statue
  let st = null;
  for (const s of g.statues) if (s.z > -34 && s.z < -4 && (!st || s.z > st.z)) st = s;
  if (best && bestScore >= Math.max(3, g.worth * 0.15) && (best.big)) return best.x;
  if (bossNear && bossNear.z > -22 && bossNear.hp > 0) return lane(0);
  if (nearEnemies > 6 + g.worth * 0.15) return lane(0);
  if (st && st.hp < g.worth * 12) return st.x;
  if (best) return best.x;
  if (nearEnemies > 3) return lane(0) + 0.8;
  return lane(1);
}

const BOTS = {
  'lane1 only (spam shots)': () => lane(0),
  'lane2 only (stream)': () => lane(1),
  'lane3 only (rewards)': () => lane(2),
  'smart switcher': smartBot,
};

const maxT = +(process.argv[2] || 900);
const seeds = +(process.argv[3] || 5);
for (const [name, bot] of Object.entries(BOTS)) {
  const rows = [];
  for (let sd = 1; sd <= seeds; sd++) {
    const g = createGame(sd);
    const dt = 1 / 60;
    let maxEnemies = 0; const traj = [];
    while (!g.over && g.t < maxT) {
      step(g, dt, bot(g));
      g.events.length = 0;
      if (g.enemies.length > maxEnemies) maxEnemies = g.enemies.length;
      if (sd === 1 && Math.abs(g.t % 60) < dt) traj.push(Math.round(g.t) + ':' + Math.round(g.worth) + '/b' + g.bossesKilled);
    }
    if (traj.length) console.log('   traj', traj.join(' '));
    rows.push({ t: g.t, boss: g.bossesKilled, worth: g.worth, over: g.over, maxEnemies, school: g.school });
  }
  const fmt = (v) => (v >= 1e6 ? v.toExponential(1) : Math.round(v));
  console.log(name.padEnd(26), 'survive[s]:', rows.map((r) => r.t.toFixed(0) + (r.over ? '' : '+')).join(' '),
    '| bosses:', rows.map((r) => r.boss).join(' '), '| final worth:', rows.map((r) => fmt(r.worth)).join(' '), '| maxEnemies', Math.max(...rows.map((r) => r.maxEnemies)));
}
