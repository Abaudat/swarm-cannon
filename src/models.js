// Procedural models: apprentices (6 levels), horde silhouettes, bosses (5 creatures), statues, gates, familiars.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const matCache = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.7, metalness: o.metal ?? 0.05, emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1, flatShading: !!o.flat, map: o.map ?? null });
  matCache.set(key, m);
  return m;
}
export const glowMat = (color) => {
  const key = 'glow' + color; if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false }); matCache.set(key, m); return m;
};

// ---- helpers for merged, vertex-coloured geometry ----
function part(geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scl));
  g.applyMatrix4(m);
  const c = new THREE.Color(color), n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.deleteAttribute('uv');
  return g;
}
const merge = (parts) => { const g = mergeGeometries(parts); g.computeVertexNormals(); return g; };

// ---- apprentices ----
export const LEVEL_STYLE = [
  { robe: 0x3fb8a8, hat: 0x2a8f86, scale: 1.0 },
  { robe: 0x35a85f, hat: 0x25803f, scale: 1.1 },
  { robe: 0x3f78e0, hat: 0x2c56a8, scale: 1.2 },
  { robe: 0x8a56e0, hat: 0x5f3aa8, scale: 1.32 },
  { robe: 0xd13c58, hat: 0x982b41, scale: 1.45 },
  { robe: 0xf4dc92, hat: 0xcaa24a, scale: 1.6 },
];
export const LEVEL_AURA = [0xffd9a0, 0x8bffb4, 0x8bc0ff, 0xc9a0ff, 0xff9aa8, 0xfff0b0];

export function apprenticeGeometry(level) {
  const st = LEVEL_STYLE[level];
  const P = [];
  P.push(part(new THREE.ConeGeometry(0.3, 0.64, 11, 1), st.robe, [0, 0.32, 0]));
  P.push(part(new THREE.CylinderGeometry(0.31, 0.32, 0.06, 11), 0xe9c46a, [0, 0.03, 0]));
  P.push(part(new THREE.SphereGeometry(0.16, 10, 8), 0xf0c8a0, [0, 0.72, 0]));
  P.push(part(new THREE.ConeGeometry(0.2, 0.46 + level * 0.04, 10, 1), st.hat, [0, 1.0 + level * 0.02, 0], [-0.12, 0, 0.1]));
  P.push(part(new THREE.CylinderGeometry(0.27 + level * 0.01, 0.27 + level * 0.01, 0.03, 12), st.hat, [0, 0.82, 0]));
  P.push(part(new THREE.CylinderGeometry(0.014, 0.014, 0.85, 5), 0x6b4a2e, [-0.3, 0.42, 0.02]));
  P.push(part(new THREE.SphereGeometry(0.055, 8, 6), 0xffe9a8, [-0.3, 0.88, 0.02]));
  P.push(part(new THREE.CylinderGeometry(0.05, 0.05, 0.18, 6), st.robe, [0.2, 0.4, 0.1], [0, 0, -0.8]));
  if (level >= 1) P.push(part(new THREE.ConeGeometry(0.1, 0.3, 7), 0xf2f2ff, [0, 0.55, 0.12], [Math.PI, 0, 0]));
  if (level >= 2) P.push(part(new THREE.CylinderGeometry(0.34, 0.34, 0.025, 14), st.hat, [0, 0.83, 0]));
  if (level >= 3) P.push(part(new THREE.ConeGeometry(0.36, 0.62, 9, 1, true), st.hat, [0, 0.36, -0.1], [-0.15, 0, 0], [1, 1, 0.4]));
  if (level >= 4) P.push(part(new THREE.TorusGeometry(0.17, 0.025, 6, 14), 0xffd36a, [0, 0.9, 0], [Math.PI / 2, 0, 0]));
  if (level >= 5) {
    P.push(part(new THREE.TorusGeometry(0.46, 0.02, 6, 24), 0xffd36a, [0, 0.55, 0], [Math.PI / 2.3, 0.2, 0]));
    P.push(part(new THREE.SphereGeometry(0.05, 6, 5), 0xfff4c0, [0.45, 0.6, 0.0]));
    P.push(part(new THREE.SphereGeometry(0.05, 6, 5), 0xfff4c0, [-0.4, 0.7, 0.2]));
  }
  return merge(P);
}

// ---- horde ----
export function hordeGeometry() {
  const P = [];
  P.push(part(new THREE.ConeGeometry(0.27, 0.66, 6), 0x0b1024, [0, 0.33, 0]));
  P.push(part(new THREE.SphereGeometry(0.18, 6, 4), 0x10162e, [0, 0.76, 0]));
  P.push(part(new THREE.ConeGeometry(0.05, 0.2, 3), 0x10162e, [0.12, 0.96, 0], [0, 0, -0.5]));
  P.push(part(new THREE.ConeGeometry(0.05, 0.2, 3), 0x10162e, [-0.12, 0.96, 0], [0, 0, 0.5]));
  P.push(part(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 3), 0x0b1024, [0.27, 0.45, 0.05], [0.4, 0, -0.5]));
  P.push(part(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 3), 0x0b1024, [-0.27, 0.45, 0.05], [0.4, 0, 0.5]));
  return merge(P);
}
export function hordeEyesGeometry() {
  return merge([part(new THREE.SphereGeometry(0.05, 4, 3), 0xffffff, [0.08, 0.78, 0.16]), part(new THREE.SphereGeometry(0.05, 4, 3), 0xffffff, [-0.08, 0.78, 0.16])]);
}

// ---- bosses ----
const BOSS_NAMES = ['goblin', 'centaur', 'ogre', 'wyvern', 'dragon'];

function shiftColor(hex, cycle) { const c = new THREE.Color(hex); if (cycle) c.offsetHSL(cycle * 0.14, 0.05, 0); return c; }

function B(parent, geo, color, pos, o = {}) {
  const m = new THREE.Mesh(geo, o.glow ? glowMat(color) : mat(color, o));
  m.position.set(...pos); if (o.rot) m.rotation.set(...o.rot); if (o.scale) m.scale.set(...o.scale);
  m.castShadow = !o.glow; m.receiveShadow = false;
  parent.add(m); return m;
}

function wingGeometry(span, chord) {
  const g = new THREE.BufferGeometry();
  const v = [0, 0, 0, span, 0.1, -chord * 0.1, span * 0.55, 0.0, chord, 0, 0, chord * 0.6, span * 0.85, -0.05, chord * 0.5];
  const idx = [0, 1, 4, 0, 4, 2, 0, 2, 3];
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function buildBoss(tier, cycle = 0) {
  const root = new THREE.Group(); const parts = {};
  const col = (h) => shiftColor(h, cycle);
  const eye = cycle ? 0xff5555 : 0xffe14a;
  if (tier === 0) { // goblin chief
    const skin = col(0x6aa63a), dark = col(0x3c6a22);
    parts.body = B(root, new THREE.SphereGeometry(1, 14, 10), skin, [0, 1.35, 0], { scale: [1.05, 0.95, 0.9] });
    B(root, new THREE.SphereGeometry(1, 12, 8), col(0x8fc653), [0, 1.2, 0.5], { scale: [0.72, 0.62, 0.4] });
    parts.head = B(root, new THREE.SphereGeometry(0.62, 14, 10), skin, [0, 2.55, 0.1]);
    for (const s of [-1, 1]) {
      B(root, new THREE.ConeGeometry(0.2, 1.0, 6), skin, [s * 0.85, 2.7, 0.05], { rot: [0, 0, -s * 1.35] });
      B(root, new THREE.SphereGeometry(0.11, 8, 6), eye, [s * 0.25, 2.65, 0.55], { glow: true });
      B(root, new THREE.ConeGeometry(0.06, 0.22, 5), 0xf3efe0, [s * 0.2, 2.2, 0.6], { rot: [Math.PI, 0, 0] });
      B(root, new THREE.ConeGeometry(0.14, 0.55, 6), 0xb0b8c8, [s * 0.5, 3.15, 0.1], { rot: [0, 0, -s * 0.5], metal: 0.7, rough: 0.35 });
    }
    B(root, new THREE.CylinderGeometry(0.58, 0.64, 0.3, 10), 0x8c95a8, [0, 3.0, 0.08], { metal: 0.7, rough: 0.35 });
    B(root, new THREE.BoxGeometry(0.4, 0.14, 0.2), dark, [0, 2.25, 0.58]);
    parts.armR = new THREE.Group(); parts.armR.position.set(1.0, 1.9, 0); root.add(parts.armR);
    B(parts.armR, new THREE.CylinderGeometry(0.2, 0.17, 1.0, 8), skin, [0.1, -0.4, 0], { rot: [0, 0, 0.3] });
    B(parts.armR, new THREE.CylinderGeometry(0.14, 0.22, 1.9, 8), 0x6b4a2e, [0.4, -0.1, 0.5], { rot: [0.25, 0, 0.15] });
    B(parts.armR, new THREE.SphereGeometry(0.36, 8, 6), 0x7a5a3a, [0.5, 0.95, 0.65], { scale: [1, 1.4, 1] });
    parts.armL = new THREE.Group(); parts.armL.position.set(-1.0, 1.9, 0); root.add(parts.armL);
    B(parts.armL, new THREE.CylinderGeometry(0.2, 0.17, 1.0, 8), skin, [-0.1, -0.4, 0], { rot: [0, 0, -0.3] });
    parts.legL = B(root, new THREE.CylinderGeometry(0.28, 0.22, 0.95, 8), dark, [-0.45, 0.45, 0]);
    parts.legR = B(root, new THREE.CylinderGeometry(0.28, 0.22, 0.95, 8), dark, [0.45, 0.45, 0]);
    B(root, new THREE.CylinderGeometry(0.8, 0.95, 0.5, 10), 0x7a4b2a, [0, 0.95, 0.05]);
  } else if (tier === 1) { // centaur
    const hide = col(0x8a5a3a), skin = col(0xc9926a);
    parts.body = B(root, new THREE.CapsuleGeometry(0.85, 1.7, 6, 12), hide, [0, 1.45, -0.1], { rot: [Math.PI / 2, 0, 0], scale: [1, 1, 1.0] });
    parts.legs = [];
    for (const [x, z] of [[-0.5, 0.75], [0.5, 0.75], [-0.5, -0.9], [0.5, -0.9]]) {
      const g = new THREE.Group(); g.position.set(x, 1.0, z); root.add(g);
      B(g, new THREE.CylinderGeometry(0.15, 0.1, 1.1, 7), hide, [0, -0.5, 0]);
      B(g, new THREE.CylinderGeometry(0.12, 0.13, 0.14, 7), 0x2a2018, [0, -1.1, 0]);
      parts.legs.push(g);
    }
    B(root, new THREE.CapsuleGeometry(0.2, 0.9, 4, 8), col(0x5a3a22), [0, 1.9, -1.3], { rot: [-0.9, 0, 0] });
    parts.torso = new THREE.Group(); parts.torso.position.set(0, 2.1, 0.75); root.add(parts.torso);
    B(parts.torso, new THREE.CapsuleGeometry(0.42, 0.8, 5, 10), skin, [0, 0.55, 0]);
    B(parts.torso, new THREE.CylinderGeometry(0.46, 0.5, 0.7, 10), 0x2f8f93, [0, 0.4, 0]);
    parts.head = B(parts.torso, new THREE.SphereGeometry(0.3, 12, 8), skin, [0, 1.35, 0.05]);
    B(parts.torso, new THREE.SphereGeometry(0.33, 10, 6), col(0x4a2e1a), [0, 1.42, -0.06], { scale: [1, 0.9, 1] });
    for (const s of [-1, 1]) B(parts.torso, new THREE.SphereGeometry(0.05, 6, 5), eye, [s * 0.1, 1.38, 0.3], { glow: true });
    B(parts.torso, new THREE.TorusGeometry(0.9, 0.04, 6, 24, Math.PI), 0xcaa26a, [0.55, 0.9, 0.25], { rot: [0, 0.2, Math.PI / 2] });
    B(parts.torso, new THREE.CylinderGeometry(0.17, 0.17, 0.26, 6), 0x7a5a3a, [-0.38, 0.1, 0.1]);
  } else if (tier === 2) { // ogre
    const skin = col(0x93a06a), dark = col(0x5b6b3e);
    parts.body = B(root, new THREE.SphereGeometry(1, 16, 12), skin, [0, 1.75, 0], { scale: [1.45, 1.4, 1.2] });
    B(root, new THREE.SphereGeometry(1, 12, 8), col(0xb6c286), [0, 1.5, 0.55], { scale: [1.0, 0.95, 0.55] });
    parts.head = B(root, new THREE.SphereGeometry(0.55, 12, 9), skin, [0, 3.3, 0.35]);
    B(root, new THREE.BoxGeometry(0.62, 0.16, 0.3), dark, [0, 3.15, 0.8]);
    for (const s of [-1, 1]) {
      B(root, new THREE.SphereGeometry(0.1, 8, 6), eye, [s * 0.22, 3.4, 0.82], { glow: true });
      B(root, new THREE.ConeGeometry(0.1, 0.36, 5), 0xf0ead8, [s * 0.26, 3.05, 0.85], { rot: [0.3, 0, 0] });
      parts['arm' + (s < 0 ? 'L' : 'R')] = (() => { const g = new THREE.Group(); g.position.set(s * 1.55, 2.5, 0); root.add(g); B(g, new THREE.CylinderGeometry(0.42, 0.34, 1.4, 9), skin, [s * 0.15, -0.6, 0], { rot: [0, 0, s * 0.2] }); return g; })();
    }
    B(parts.armR, new THREE.CylinderGeometry(0.2, 0.3, 2.8, 8), 0x6b4a2e, [0.6, -0.2, 0.7], { rot: [0.35, 0, 0.1] });
    B(parts.armR, new THREE.SphereGeometry(0.6, 10, 8), 0x7a5a3a, [0.8, 1.2, 1.0], { scale: [1, 1.5, 1] });
    parts.legL = B(root, new THREE.CylinderGeometry(0.5, 0.42, 1.0, 9), dark, [-0.65, 0.5, 0]);
    parts.legR = B(root, new THREE.CylinderGeometry(0.5, 0.42, 1.0, 9), dark, [0.65, 0.5, 0]);
    B(root, new THREE.CylinderGeometry(1.2, 1.35, 0.7, 12), 0x5c3a24, [0, 1.15, 0.05]);
  } else { // wyvern (3) and dragon (4)
    const dragon = tier === 4;
    const skin = col(dragon ? 0xb3342b : 0x2f8a82), belly = col(dragon ? 0xe9b06a : 0x9ad8c0), horn = 0xf1e6cf;
    parts.body = B(root, new THREE.SphereGeometry(1, 16, 12), skin, [0, 1.8, -0.1], { scale: [1.0, 0.95, 1.5] });
    B(root, new THREE.SphereGeometry(1, 12, 8), belly, [0, 1.55, 0.35], { scale: [0.7, 0.7, 1.0] });
    parts.neck = new THREE.Group(); parts.neck.position.set(0, 2.25, 1.05); root.add(parts.neck);
    B(parts.neck, new THREE.CylinderGeometry(0.3, 0.5, 1.3, 9), skin, [0, 0.35, 0.15], { rot: [-0.45, 0, 0] });
    parts.head = B(parts.neck, new THREE.SphereGeometry(0.55, 12, 9), skin, [0, 1.05, 0.5], { scale: [1, 0.9, 1.15] });
    B(parts.neck, new THREE.BoxGeometry(0.5, 0.28, 0.62), belly, [0, 0.9, 1.0]);
    for (const s of [-1, 1]) {
      B(parts.neck, new THREE.SphereGeometry(0.11, 8, 6), dragon ? 0xffb02e : eye, [s * 0.3, 1.2, 0.85], { glow: true });
      B(parts.neck, new THREE.ConeGeometry(0.13, 0.75, 6), horn, [s * 0.32, 1.65, 0.2], { rot: [-0.7, 0, -s * 0.3] });
    }
    parts.wings = [];
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * 0.7, 2.5, -0.2); root.add(g);
      const w = new THREE.Mesh(wingGeometry(dragon ? 3.6 : 3.0, dragon ? 2.8 : 2.2), new THREE.MeshStandardMaterial({ color: col(dragon ? 0x8c2620 : 0x226a64), side: THREE.DoubleSide, roughness: 0.8 }));
      w.scale.x = s; w.castShadow = true; g.add(w);
      B(g, new THREE.CylinderGeometry(0.06, 0.09, dragon ? 3.5 : 2.9, 6), skin, [s * (dragon ? 1.75 : 1.45), 0.05, 0], { rot: [0, 0, Math.PI / 2 - s * 0.05] });
      g.userData.side = s; parts.wings.push(g);
    }
    for (let i = 0; i < 6; i++) B(root, new THREE.ConeGeometry(0.42 - i * 0.05, 1.1, 7), skin, [0, 1.55 - i * 0.12, -1.0 - i * 0.78], { rot: [-Math.PI / 2 - 0.08, 0, 0] });
    B(root, new THREE.ConeGeometry(0.22, 0.7, 5), horn, [0, 1.35, -5.8], { rot: [-Math.PI / 2, 0, 0] });
    parts.legL = B(root, new THREE.CylinderGeometry(0.3, 0.2, 1.1, 7), skin, [-0.55, 0.65, 0.3]);
    parts.legR = B(root, new THREE.CylinderGeometry(0.3, 0.2, 1.1, 7), skin, [0.55, 0.65, 0.3]);
    for (let i = 0; i < 5; i++) B(root, new THREE.ConeGeometry(0.1, 0.32, 4), horn, [0, 2.9 - i * 0.12, 0.55 - i * 0.55], { rot: [0.1, 0, 0] });
    if (dragon) B(root, new THREE.SphereGeometry(0.42, 10, 8), 0xff8a2a, [0, 1.75, 1.15], { glow: true });
  }
  root.userData = { parts, tier, name: BOSS_NAMES[tier] };
  root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const sc = [1.2, 1.1, 1.1, 1.05, 1.15][tier] * (1 + 0.14 * cycle);
  root.scale.setScalar(sc);
  return root;
}

export function animateBoss(root, t, id, hit) {
  const p = root.userData.parts, tier = root.userData.tier, k = t * 5.2 + id;
  const bob = Math.abs(Math.sin(k)) * 0.12;
  root.children.forEach((c) => (c.position.y += 0)); // keep reference
  root.position.y = bob * (tier >= 3 ? 0.6 : 1) + (tier >= 3 ? 0.35 + Math.sin(t * 2 + id) * 0.18 : 0);
  root.rotation.z = Math.sin(k) * 0.025;
  if (p.legL) { p.legL.rotation.x = Math.sin(k) * 0.5; p.legR.rotation.x = -Math.sin(k) * 0.5; }
  if (p.armR) p.armR.rotation.x = -0.35 + Math.sin(k + 1) * 0.35;
  if (p.armL) p.armL.rotation.x = Math.sin(k) * 0.3;
  if (p.legs) p.legs.forEach((g, i) => (g.rotation.x = Math.sin(k * 1.6 + (i % 2 ? 0 : Math.PI) + (i > 1 ? 1 : 0)) * 0.55));
  if (p.torso) p.torso.rotation.z = Math.sin(k * 0.8) * 0.05;
  if (p.wings) p.wings.forEach((g) => { g.rotation.z = g.userData.side * (Math.sin(t * 3.2 + id) * 0.55 + 0.25); });
  if (p.neck) p.neck.rotation.x = Math.sin(t * 1.4 + id) * 0.08;
  if (p.head) p.head.rotation.y = Math.sin(t * 1.1 + id) * 0.12;
  // hit flash
  root.traverse((o) => { if (o.isMesh && o.material && o.material.emissive && !o.material.isMeshBasicMaterial) { /* flash handled via scale pulse below */ } });
  const pulse = hit > 0 ? 1 + hit * 0.25 : 1;
  root.userData.pulse = pulse;
}

// ---- statue ----
export function buildStatue(stoneTex) {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0xaebbd8, roughness: 0.88 });
  const add = (geo, pos, rot, scl) => { const m = new THREE.Mesh(geo, stone); m.position.set(...pos); if (rot) m.rotation.set(...rot); if (scl) m.scale.set(...scl); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  add(new THREE.BoxGeometry(2.0, 0.5, 2.0), [0, 0.25, 0]);
  add(new THREE.BoxGeometry(1.6, 0.35, 1.6), [0, 0.67, 0]);
  add(new THREE.ConeGeometry(0.7, 1.9, 10), [0, 1.85, 0]);
  add(new THREE.SphereGeometry(0.34, 10, 8), [0, 3.0, 0]);
  add(new THREE.ConeGeometry(0.4, 0.9, 10), [0, 3.5, 0], [-0.12, 0, 0.1]);
  add(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 12), [0, 3.12, 0]);
  add(new THREE.CylinderGeometry(0.06, 0.07, 2.6, 6), [0.85, 1.75, 0.2]);
  add(new THREE.SphereGeometry(0.2, 8, 6), [0.85, 3.1, 0.2]);
  add(new THREE.ConeGeometry(0.34, 0.8, 8), [-0.6, 2.0, 0.1], [0, 0, 0.9]);
  // frost caps
  const frost = new THREE.MeshStandardMaterial({ color: 0xeaf2ff, roughness: 0.6 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 4, 0, Math.PI * 2, 0, 0.9), frost); cap.position.set(0, 3.25, 0); cap.scale.set(1, 0.4, 1); g.add(cap);
  const cap2 = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 1.7), frost); cap2.position.set(0, 0.88, 0); g.add(cap2);
  g.userData.gem = null;
  return g;
}

// ---- familiars ----
export const SCHOOL_COLOR = { fire: 0xff7a2a, lightning: 0xffe65a, ice: 0x7fe8ff, beam: 0xff6ad5 };
export function buildFamiliar(school) {
  const c = SCHOOL_COLOR[school];
  const g = new THREE.Group();
  let geo;
  if (school === 'fire') geo = new THREE.ConeGeometry(0.42, 1.0, 7);
  else if (school === 'lightning') geo = new THREE.IcosahedronGeometry(0.5, 0);
  else if (school === 'ice') geo = new THREE.OctahedronGeometry(0.55, 0);
  else geo = new THREE.TorusGeometry(0.42, 0.14, 8, 18);
  const core = new THREE.Mesh(geo, glowMat(c)); core.position.y = 1.3; g.add(core);
  g.userData.core = core;
  return g;
}
