// The enchanted winter road: sky, terrain, road, forest, mountains, snowfall. All procedural.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeCobble, makeSnow, makeGlow, makeStone } from './textures.js';
import { CFG } from './sim.js';

function rng(seed) {
  let a = seed | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const FOG_COLOR = 0x0f1b36;

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = normalize(position);
  vec4 p = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * p;
  gl_Position.z = gl_Position.w * 0.9999;
}`;

const SKY_FRAG = /* glsl */ `
precision highp float;
varying vec3 vDir;
uniform float uTime;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
void main(){
  vec3 d = normalize(vDir);
  // the visible sky is only a thin strip above the horizon, so the gradient is stretched
  float h = clamp(d.y * 6.0, 0.0, 1.5);
  vec3 horizon = vec3(0.16, 0.27, 0.46);
  vec3 mid = vec3(0.05, 0.10, 0.26);
  vec3 zen = vec3(0.015, 0.03, 0.12);
  vec3 col = mix(horizon, mid, smoothstep(0.0, 0.55, h));
  col = mix(col, zen, smoothstep(0.4, 1.3, h));
  // stars
  vec2 sp = vec2(atan(d.z, d.x) * 90.0, d.y * 520.0);
  vec2 cell = floor(sp); float st = hash(cell);
  float twinkle = 0.6 + 0.4 * sin(uTime * (1.5 + st * 3.0) + st * 40.0);
  float star = step(0.985, st) * smoothstep(0.55, 0.05, length(fract(sp) - 0.5)) * twinkle;
  col += vec3(0.8, 0.9, 1.0) * star * smoothstep(0.02, 0.35, h);
  // aurora curtains
  vec2 ap = vec2(atan(d.z, d.x) * 3.2, d.y * 7.0);
  float band = fbm(vec2(ap.x * 1.3 + uTime * 0.05, ap.y * 0.9 - uTime * 0.02));
  float curtain = smoothstep(0.35, 0.8, band) * smoothstep(0.02, 0.35, h) * (1.0 - smoothstep(0.85, 1.5, h));
  float rays = 0.65 + 0.35 * sin(ap.x * 16.0 + uTime * 0.4 + band * 6.0);
  vec3 aur = mix(vec3(0.10, 0.95, 0.60), vec3(0.15, 0.65, 0.95), smoothstep(0.3, 0.9, h + band * 0.3));
  aur = mix(aur, vec3(0.65, 0.35, 0.95), smoothstep(0.9, 1.4, h + band * 0.4) * 0.6);
  col += aur * curtain * rays * 0.75;
  // moon
  vec3 md = normalize(vec3(-0.38, 0.05, -0.92));
  float m = dot(d, md);
  float disk = smoothstep(0.99935, 0.99965, m);
  float halo = pow(max(m, 0.0), 220.0) * 0.55 + pow(max(m, 0.0), 24.0) * 0.12;
  col += vec3(1.0, 0.97, 0.88) * disk * 1.6 + vec3(0.55, 0.7, 1.0) * halo;
  // below the horizon: matched to the fog colour
  col = mix(col, vec3(0.06, 0.105, 0.21), smoothstep(0.02, -0.04, d.y));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

function pineGeometry() {
  const parts = [];
  const tiers = [{ r: 1.25, h: 1.7, y: 0.9 }, { r: 0.98, h: 1.5, y: 1.85 }, { r: 0.7, h: 1.3, y: 2.7 }, { r: 0.42, h: 1.0, y: 3.45 }];
  const trunk = new THREE.CylinderGeometry(0.16, 0.24, 1.0, 6); trunk.translate(0, 0.5, 0); parts.push(trunk);
  const rn = rng(5);
  for (const t of tiers) {
    const g = new THREE.ConeGeometry(t.r, t.h, 8, 1, false);
    g.translate(0, t.y + t.h * 0.5 - 0.1, 0);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { // organic wobble
      const x = pos.getX(i), z = pos.getZ(i);
      const k = 1 + (rn() - 0.5) * 0.18;
      pos.setX(i, x * k); pos.setZ(i, z * k);
    }
    parts.push(g);
  }
  const g = mergeGeometries(parts.map((p) => p.toNonIndexed()));
  // vertex colours: green underside, snow on the upper surfaces
  const pos = g.attributes.position, nor = g.attributes.normal; g.computeVertexNormals();
  const col = new Float32Array(pos.count * 3);
  const green = new THREE.Color(0x16342f), snow = new THREE.Color(0xd6e4ff), bark = new THREE.Color(0x2b1d17), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), ny = g.attributes.normal.getY(i);
    if (y < 1.0) c.copy(bark);
    else c.copy(green).lerp(snow, THREE.MathUtils.clamp(0.25 + ny * 1.4 + (y - 1.0) * 0.05, 0, 1));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

function mountainGeometry(seed, tint) {
  const r = rng(seed);
  const g = new THREE.ConeGeometry(1, 1, 7, 6, true);
  g.translate(0, 0.5, 0);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const k = 1 + (r() - 0.5) * 0.5 * (1 - y);
    pos.setX(i, pos.getX(i) * k); pos.setZ(i, pos.getZ(i) * k);
    pos.setY(i, y + (r() - 0.5) * 0.08 * (1 - y));
  }
  const ng = g.toNonIndexed(); ng.computeVertexNormals();
  const p2 = ng.attributes.position; const col = new Float32Array(p2.count * 3);
  const rock = new THREE.Color(0x1d2a4a).lerp(tint, 0.35), snow = new THREE.Color(0x93a8d6), c = new THREE.Color();
  for (let i = 0; i < p2.count; i++) {
    const y = p2.getY(i), ny = ng.attributes.normal.getY(i);
    c.copy(rock).lerp(snow, THREE.MathUtils.clamp((y - 0.38) * 3.2 + ny * 0.35, 0, 1));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  ng.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return ng;
}

export function createWorld(scene, renderer) {
  const world = { scroll: 0, quality: 2 };
  scene.background = new THREE.Color(FOG_COLOR);
  scene.fog = new THREE.FogExp2(FOG_COLOR, 0.0185);

  // sky
  const skyMat = new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: { uTime: { value: 0 } }, side: THREE.BackSide, depthWrite: false, fog: false });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyMat);
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

  // lights (key moon light, sky fill, warm lantern light that follows the swarm)
  const hemi = new THREE.HemisphereLight(0x6a8fd8, 0x35395c, 1.35); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xa9c2ff, 2.1);
  moon.position.set(-14, 24, -6); moon.target.position.set(0, 0, -6);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  const sc = moon.shadow.camera; sc.left = -9; sc.right = 9; sc.top = 20; sc.bottom = -14; sc.near = 4; sc.far = 70;
  moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.035; moon.shadow.radius = 4;
  scene.add(moon, moon.target);
  const lantern = new THREE.PointLight(0xffb066, 38, 15, 1.6); lantern.position.set(0, 2.2, 1); scene.add(lantern);
  world.lights = { hemi, moon, lantern };

  const cobble = makeCobble();
  const snowTex = makeSnow();
  const stone = makeStone();
  world.stoneTex = stone;

  // ground (snow). A big plane scrolled via texture offset, so there is no geometry streaming.
  snowTex.repeat.set(40, 40);
  const groundMat = new THREE.MeshStandardMaterial({ map: snowTex, color: 0xcfdcff, roughness: 0.92, metalness: 0 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.35, -170); ground.receiveShadow = true;
  scene.add(ground);

  // road: slightly raised slab with a cobbled top
  cobble.map.repeat.set(3, 100); cobble.bump.repeat.set(3, 100);
  const roadW = CFG.roadHalf * 2 + 0.4, roadL = 320;
  const roadMat = new THREE.MeshStandardMaterial({ map: cobble.map, bumpMap: cobble.bump, bumpScale: 2.2, color: 0xffffff, roughness: 0.78, metalness: 0.02 });
  roadMat.color.setScalar(1.55);
  const road = new THREE.Mesh(new THREE.BoxGeometry(roadW, 0.4, roadL), roadMat);
  road.position.set(0, -0.2, -roadL / 2 + 30); road.receiveShadow = true; scene.add(road);
  world.cobble = cobble;

  // lane dividers: thin glowing rune strips, lifted above the road to avoid z-fighting
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x7fb4ff, transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: true });
  const lineTex = (() => {
    const c = document.createElement('canvas'); c.width = 16; c.height = 128; const x = c.getContext('2d');
    x.clearRect(0, 0, 16, 128); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(5, 6, 6, 52); x.fillRect(5, 72, 6, 12); x.fillRect(5, 96, 6, 26);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 80); return t;
  })();
  lineMat.map = lineTex; lineMat.alphaMap = null;
  for (const x of [-1.5, 1.5]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, roadL), lineMat);
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, -roadL / 2 + 30); m.renderOrder = 1; scene.add(m);
  }
  world.lineTex = lineTex;

  // curbs (static low walls along the road edges, periodic motifs live in the scrolling group)
  const curbMat = new THREE.MeshStandardMaterial({ map: stone, color: 0xbac6e6, roughness: 0.85 });
  for (const s of [-1, 1]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, roadL), curbMat);
    curb.position.set(s * (CFG.roadHalf + 0.45), 0.05, -roadL / 2 + 30); curb.castShadow = false; curb.receiveShadow = true; scene.add(curb);
  }

  // scrolling decor: two copies of a periodic layout so that it loops seamlessly
  const L = 120;
  const scrollA = new THREE.Group(), scrollB = new THREE.Group();
  scene.add(scrollA, scrollB);
  world.scrollGroups = [scrollA, scrollB]; world.period = L;

  const build = (mk) => { const a = mk(0), b = mk(1); scrollA.add(a); scrollB.add(b); };

  // forest
  const pine = pineGeometry();
  const pineMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: false });
  const treeCount = 380;
  const rt = rng(77);
  const tm = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3(), eu = new THREE.Euler();
  const treeData = [];
  for (let i = 0; i < treeCount; i++) {
    const side = rt() < 0.5 ? -1 : 1;
    const dist = 7.4 + Math.pow(rt(), 1.6) * 58;
    treeData.push({ x: side * dist, z: -rt() * L, s: 0.75 + Math.pow(rt(), 1.5) * 1.1, ry: rt() * 6.28, lean: (rt() - 0.5) * 0.12 });
  }
  build(() => {
    const im = new THREE.InstancedMesh(pine, pineMat, treeCount);
    treeData.forEach((d, i) => {
      eu.set(d.lean, d.ry, d.lean * 0.6); q.setFromEuler(eu); sv.setScalar(d.s); pv.set(d.x, -0.3, d.z); tm.compose(pv, q, sv); im.setMatrixAt(i, tm);
    });
    im.castShadow = false; im.frustumCulled = false; return im;
  });

  // snow drifts and rocks
  const driftGeo = new THREE.SphereGeometry(1, 10, 6); driftGeo.scale(1, 0.32, 1);
  const driftMat = new THREE.MeshStandardMaterial({ color: 0xe0eaff, roughness: 0.95 });
  const rd = rng(33); const driftN = 90; const drifts = [];
  for (let i = 0; i < driftN; i++) { const side = rd() < 0.5 ? -1 : 1; drifts.push({ x: side * (5.6 + rd() * 22), z: -rd() * L, sx: 1 + rd() * 3.5, sz: 1 + rd() * 3, ry: rd() * 3 }); }
  build(() => {
    const im = new THREE.InstancedMesh(driftGeo, driftMat, driftN);
    drifts.forEach((d, i) => { eu.set(0, d.ry, 0); q.setFromEuler(eu); sv.set(d.sx, 1, d.sz); pv.set(d.x, -0.3, d.z); tm.compose(pv, q, sv); im.setMatrixAt(i, tm); });
    im.frustumCulled = false; return im;
  });

  // lamp posts every 12 units, with a warm halo (a lit lantern at each post)
  const glowTex = makeGlow();
  world.glowTex = glowTex;
  const postGeo = mergeGeometries([
    (() => { const g = new THREE.CylinderGeometry(0.07, 0.1, 2.6, 6); g.translate(0, 1.3, 0); return g; })(),
    (() => { const g = new THREE.BoxGeometry(0.34, 0.42, 0.34); g.translate(0, 2.75, 0); return g; })(),
    (() => { const g = new THREE.ConeGeometry(0.28, 0.3, 4); g.translate(0, 3.1, 0); return g; })(),
  ]);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x2a2236, roughness: 0.6, metalness: 0.5 });
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffc27a, toneMapped: false });
  const lampGeo = new THREE.BoxGeometry(0.22, 0.28, 0.22); lampGeo.translate(0, 2.75, 0);
  const haloMat = new THREE.SpriteMaterial({ map: glowTex, color: 0xffa95a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85 });
  const spacing = 12; const lampN = (L / spacing) * 2;
  build(() => {
    const g = new THREE.Group();
    const posts = new THREE.InstancedMesh(postGeo, postMat, lampN), lamps = new THREE.InstancedMesh(lampGeo, lampMat, lampN);
    let k = 0;
    for (let s = -1; s <= 1; s += 2) for (let z = 0; z < L; z += spacing) {
      eu.set(0, 0, 0); q.setFromEuler(eu); sv.setScalar(1); pv.set(s * (CFG.roadHalf + 0.5), 0.3, -z - (s > 0 ? 6 : 0)); tm.compose(pv, q, sv); posts.setMatrixAt(k, tm); lamps.setMatrixAt(k, tm);
      const h = new THREE.Sprite(haloMat); h.position.set(pv.x, 3.05, pv.z); h.scale.setScalar(3.2); g.add(h);
      k++;
    }
    posts.frustumCulled = false; lamps.frustumCulled = false; g.add(posts, lamps); return g;
  });

  // mountain ranges (static, far; fog disabled and tinted by hand for atmospheric perspective)
  const mountains = new THREE.Group(); scene.add(mountains);
  const rm = rng(101);
  const layers = [{ z: -250, n: 12, h: [30, 52], tint: 0x3a4f80, w: 70 }, { z: -205, n: 11, h: [20, 38], tint: 0x2a3d68, w: 55 }, { z: -170, n: 9, h: [12, 24], tint: 0x1c2c52, w: 44 }];
  for (const ly of layers) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, fog: false, emissive: 0x08122a, emissiveIntensity: 0.5, flatShading: true });
    for (let i = 0; i < ly.n; i++) {
      const m = new THREE.Mesh(mountainGeometry(1 + i * 7 + ly.z, new THREE.Color(ly.tint)), mat);
      const h = ly.h[0] + rm() * (ly.h[1] - ly.h[0]); const w = ly.w * (0.7 + rm() * 0.8);
      m.scale.set(w, h, w * 0.8); m.position.set(-150 + (i / (ly.n - 1)) * 300 + (rm() - 0.5) * 24, -2, ly.z + rm() * 14); m.rotation.y = rm() * 6;
      mountains.add(m);
    }
  }

  // snowfall (GPU animated points)
  const flakeN = 2400;
  const fg = new THREE.BufferGeometry();
  const fp = new Float32Array(flakeN * 3), fs = new Float32Array(flakeN * 2);
  const rf = rng(5);
  for (let i = 0; i < flakeN; i++) {
    fp[i * 3] = (rf() - 0.5) * 70; fp[i * 3 + 1] = rf() * 26; fp[i * 3 + 2] = -rf() * 90 + 12;
    fs[i * 2] = 0.6 + rf() * 1.6; fs[i * 2 + 1] = rf();
  }
  fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('aSpeed', new THREE.BufferAttribute(fs, 2));
  const snowMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uScroll: { value: 0 }, uPx: { value: 1 }, uMap: { value: glowTex } },
    vertexShader: /* glsl */ `
      attribute vec2 aSpeed; uniform float uTime; uniform float uScroll; uniform float uPx; varying float vA;
      void main(){
        vec3 p = position;
        p.y = mod(p.y - uTime * (1.2 + aSpeed.x), 26.0);
        p.x += sin(uTime * 0.6 + aSpeed.y * 20.0) * 0.8 + uTime * 0.35;
        p.x = mod(p.x + 35.0, 70.0) - 35.0;
        p.z = mod(p.z + uScroll * 0.25 + 78.0, 90.0) - 78.0 + 12.0;
        vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float s = (0.05 + aSpeed.x * 0.045) * uPx * 340.0 / -mv.z;
        gl_PointSize = clamp(s, 1.0, 14.0);
        vA = smoothstep(95.0, 30.0, -mv.z) * (0.5 + 0.5 * aSpeed.y);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; varying float vA;
      void main(){ float a = texture2D(uMap, gl_PointCoord).a; gl_FragColor = vec4(vec3(0.85, 0.92, 1.0), a * vA * 0.85); }`,
  });
  const flakes = new THREE.Points(fg, snowMat); flakes.frustumCulled = false; flakes.renderOrder = 5; scene.add(flakes);

  world.update = (dt, time, scrollSpeed) => {
    world.scroll += scrollSpeed * dt;
    const m = world.scroll % L;
    scrollA.position.z = m; scrollB.position.z = m - L;
    // textures: the road moves toward the camera (+z), so the uv offset decreases
    cobble.map.offset.y = world.scroll * 100 / roadL;
    cobble.bump.offset.y = cobble.map.offset.y;
    lineTex.offset.y = world.scroll * 80 / roadL;
    snowTex.offset.y = world.scroll * 40 / 520;
    skyMat.uniforms.uTime.value = time;
    snowMat.uniforms.uTime.value = time; snowMat.uniforms.uScroll.value = world.scroll;
  };
  world.setPixelRatio = (pr) => { snowMat.uniforms.uPx.value = pr; };
  world.setShadows = (on) => { moon.castShadow = on; };
  return world;
}
