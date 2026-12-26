// Simple heuristic player used by the balance tool and the in-browser autoplay test hook.
import { CFG } from './sim.js';

const lane = (i) => CFG.laneX[i];

export function smartBot(g) {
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
  for (const b of g.bosses) if (b.z > -62 && (!bossNear || b.z > bossNear.z)) bossNear = b;
  const threat = nearEnemies * 1 + (bossNear ? bossNear.hp / Math.max(1, g.worth) * 4 : 0);
  // 3. statue
  let st = null;
  for (const s of g.statues) if (s.z > -34 && s.z < -4 && (!st || s.z > st.z)) st = s;
  if (best && bestScore >= Math.max(3, g.worth * 0.15) && (best.big)) return best.x;
  if (bossNear && bossNear.z > -62 && bossNear.hp > 0 && !(best && best.big && bestScore > g.worth * 0.6)) return lane(0);
  if (nearEnemies > 6 + g.worth * 0.15) return lane(0);
  if (st && st.hp < g.worth * 12) return st.x;
  if (best) return best.x;
  if (nearEnemies > 3) return lane(0) + 0.8;
  return lane(1);
}
