// Headless balance bots. Usage: node tools/balance.mjs [maxSeconds] [seeds]
import { createGame, step, CFG } from '../src/sim.js';
import { smartBot } from '../src/bot.js';

const lane = (i) => CFG.laneX[i];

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
