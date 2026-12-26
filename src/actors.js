// Syncs the simulation state to the scene: swarm, horde, bosses, statues, gates, bullets and effects.
import * as THREE from 'three';
import { CFG, LEVELS } from './sim.js';
import { apprenticeGeometry, hordeGeometry, hordeEyesGeometry, LEVEL_STYLE, LEVEL_AURA, buildBoss, animateBoss, buildStatue, buildFamiliar, SCHOOL_COLOR, mat, glowMat } from './models.js';
import { labelTexture, makeBlob } from './textures.js';

const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpP = new THREE.Vector3(), tmpS = new THREE.Vector3(), tmpE = new THREE.Euler(), tmpC = new THREE.Color();
const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

const BULLET_COLORS = [0xaee9ff, 0x9dffc4, 0x9cc8ff, 0xd0aaff, 0xffa8b8, 0xfff2b8];

export function createActors(scene, world, shadowsOn) {
  const A = { shadowsOn };
  const root = new THREE.Group(); scene.add(root);
  const glowTex = world.glowTex;

  // ---- swarm ----
  const swarmMeshes = [];
  const swarmMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.02 });
  for (let L = 0; L < 6; L++) {
    const im = new THREE.InstancedMesh(apprenticeGeometry(L), swarmMat, 64);
    im.castShadow = true; im.receiveShadow = false; im.frustumCulled = false; im.count = 0;
    im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(64 * 3).fill(1), 3);
    root.add(im); swarmMeshes.push(im);
  }
  const lanternMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc070, toneMapped: false }), 400);
  lanternMesh.frustumCulled = false; lanternMesh.count = 0; root.add(lanternMesh);
  const haloMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, color: 0xffffff });
  const haloGeo = new THREE.PlaneGeometry(1, 1);
  const halos = new THREE.InstancedMesh(haloGeo, haloMat, 400);
  halos.frustumCulled = false; halos.count = 0; halos.renderOrder = 3;
  halos.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(400 * 3).fill(1), 3);
  root.add(halos);
  // the camera never rolls, so one fixed billboard orientation is enough
  A.billboardQ = new THREE.Quaternion();

  // blob shadows (horde + swarm)
  const blobMat = new THREE.MeshBasicMaterial({ map: makeBlob(), transparent: true, depthWrite: false, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, color: 0x000010 });
  const blobGeo = new THREE.PlaneGeometry(1, 1); blobGeo.rotateX(-Math.PI / 2);
  const blobs = new THREE.InstancedMesh(blobGeo, blobMat, 2400); blobs.frustumCulled = false; blobs.count = 0; blobs.renderOrder = 1; root.add(blobs);

  // ---- horde ----
  const hordeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, emissive: 0x16205a, emissiveIntensity: 1.0, flatShading: false });
  hordeMat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
      float rim = pow(1.0 - saturate(dot(normalize(normal), normalize(vViewPosition))), 2.6);
      outgoingLight += vec3(0.30, 0.55, 1.10) * rim * 1.6;
      #include <opaque_fragment>`);
  };
  const horde = new THREE.InstancedMesh(hordeGeometry(), hordeMat, 2400); horde.frustumCulled = false; horde.count = 0; root.add(horde);
  const eyes = new THREE.InstancedMesh(hordeEyesGeometry(), new THREE.MeshBasicMaterial({ color: 0x8fe7ff, toneMapped: false }), 2400); eyes.frustumCulled = false; eyes.count = 0; root.add(eyes);

  // ---- bullets ----
  const bulletMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), 600);
  bulletMesh.frustumCulled = false; bulletMesh.count = 0; bulletMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(600 * 3).fill(1), 3); root.add(bulletMesh);

  // ---- small gates (+1) ----
  const tileGeo = new THREE.BoxGeometry(2.5, 0.5, 0.1);
  const tileMat = new THREE.MeshStandardMaterial({ color: 0x57c9c0, emissive: 0x2aa7a0, emissiveIntensity: 1.1, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.7 });
  const tiles = new THREE.InstancedMesh(tileGeo, tileMat, 80); tiles.frustumCulled = false; tiles.count = 0; root.add(tiles);
  const tileLabelMat = new THREE.MeshBasicMaterial({ map: labelTexture('+1', '#ffffff', '#6ff5e6'), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const tileLabels = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.0, 0.5), tileLabelMat, 80); tileLabels.frustumCulled = false; tileLabels.count = 0; tileLabels.renderOrder = 2; root.add(tileLabels);

  // ---- big gates, statues, bosses, familiars: pooled objects keyed by sim id ----
  const live = { gates: new Map(), statues: new Map(), bosses: new Map() };
  const stoneTex = world.stoneTex;

  const panelMat = (color) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uTime: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 uColor; uniform float uTime;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        float edge = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
        float v = 0.35 + 0.65 * vUv.y;
        float runes = step(0.82, h(floor(vec2(vUv.x * 14.0, vUv.y * 7.0 - uTime * 0.7)))) * 0.45;
        float sweep = smoothstep(0.0, 0.5, 0.5 - abs(fract(vUv.y * 0.7 - uTime * 0.35) - 0.5));
        float a = (0.18 + runes + sweep * 0.25) * edge * v;
        gl_FragColor = vec4(uColor * (1.3 + runes * 2.0), a);
        #include <colorspace_fragment>
      }`,
  });
  const gateStyle = {
    add: { color: 0xffc24d, label: '#fff4cf', glow: '#ffb534' },
    mult: { color: 0xc07bff, label: '#fff0ff', glow: '#b66bff' },
  };
  const bigGateGeo = { pillar: new THREE.BoxGeometry(0.34, 3.1, 0.34), panel: new THREE.PlaneGeometry(1, 1) };
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0xa8b6d8, roughness: 0.85 });

  function makeBigGate(g) {
    const grp = new THREE.Group();
    const st = gateStyle[g.kind];
    const w = g.half * 2;
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(bigGateGeo.pillar, stoneMat); p.position.set(s * (g.half + 0.1), 1.55, 0); p.castShadow = true; grp.add(p);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), glowMat(st.color)); orb.position.set(s * (g.half + 0.1), 3.2, 0); grp.add(orb);
    }
    const panel = new THREE.Mesh(bigGateGeo.panel, panelMat(st.color)); panel.scale.set(w, 3.0, 1); panel.position.set(0, 1.55, 0); panel.renderOrder = 2; grp.add(panel);
    const text = (g.kind === 'mult' ? 'x' : '+') + g.v;
    const label = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: labelTexture(text, st.label, st.glow), transparent: true, depthWrite: false, toneMapped: false }));
    label.position.set(0, 1.5, 0.06); label.renderOrder = 4; grp.add(label);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(w + 3, 5), new THREE.MeshBasicMaterial({ map: glowTex, color: st.color, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    halo.position.set(0, 1.6, -0.1); halo.renderOrder = 1; grp.add(halo);
    grp.userData = { panel, label, halo };
    return grp;
  }

  function makeFamiliarObj(g) {
    const f = buildFamiliar(g.school);
    const c = SCHOOL_COLOR[g.school];
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: glowTex, color: c, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    halo.position.set(0, 1.3, 0); halo.renderOrder = 2; f.add(halo);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.78, 28), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; f.add(ring);
    return f;
  }

  const gemGeo = new THREE.OctahedronGeometry(0.28, 0);

  // ---- beams and bolts ----
  const beams = [];
  const beamGeo = new THREE.PlaneGeometry(1, 1); beamGeo.translate(0, 0, -0.5); beamGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xff6ad5, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, map: glowTex }));
    m.visible = false; m.userData.t = 0; m.renderOrder = 3; root.add(m); beams.push(m);
  }
  A.beams = beams;
  A.fireBeam = (x, z0, z1, level, color) => {
    const b = beams.find((m) => !m.visible) || beams[0];
    b.visible = true; b.userData.t = 0.16; b.position.set(x, 0.9, z0); b.scale.set(0.35 + level * 0.12, 1, Math.max(0.1, z0 - z1)); b.material.color.set(color);
  };

  // ---- sync ----
  const sw = { lastCount: 0 };
  A.sync = (g, dt, t, camera) => {
    const S = g.swarm;
    // billboard orientation from camera
    A.billboardQ.copy(camera.quaternion);

    // swarm
    const per = [0, 0, 0, 0, 0, 0];
    const schoolCol = g.school ? new THREE.Color(SCHOOL_COLOR[g.school]) : null;
    let ln = 0;
    for (const e of S.ents) {
      const L = e.level, im = swarmMeshes[L];
      const age = g.t - e.born; const pop = age < 0.35 ? Math.max(0.01, easeOutBack(age / 0.35)) : 1;
      const sc = LEVEL_STYLE[L].scale * CFG.unit * pop;
      const bob = Math.abs(Math.sin(t * 6 + e.id * 1.7)) * 0.07;
      const lean = (S.target - S.cx) * 0.05;
      tmpE.set(lean * 0.4, Math.PI + Math.sin(t * 2 + e.id) * 0.08, -lean); tmpQ.setFromEuler(tmpE);
      tmpP.set(e.x, bob, e.z); tmpS.setScalar(sc);
      tmpM.compose(tmpP, tmpQ, tmpS);
      const i = per[L]++; im.setMatrixAt(i, tmpM);
      if (schoolCol) tmpC.set(0xffffff).lerp(schoolCol, 0.55); else tmpC.set(0xffffff);
      im.setColorAt(i, tmpC);
      // lantern + halo
      const lx = e.x + 0.26 * sc, ly = bob + 0.38 * sc, lz = e.z + 0.05;
      tmpQ.identity(); tmpS.setScalar(sc); tmpP.set(lx, ly, lz); tmpM.compose(tmpP, tmpQ, tmpS); lanternMesh.setMatrixAt(ln, tmpM);
      tmpS.setScalar((0.9 + L * 0.28) * pop * (0.92 + 0.08 * Math.sin(t * 9 + e.id))); tmpP.set(e.x, bob + 0.5 * sc, e.z + 0.1); tmpM.compose(tmpP, A.billboardQ, tmpS); halos.setMatrixAt(ln, tmpM);
      tmpC.set(schoolCol ? schoolCol : LEVEL_AURA[L]); halos.setColorAt(ln, tmpC);
      // blob shadow
      ln++;
    }
    for (let L = 0; L < 6; L++) { const im = swarmMeshes[L]; im.count = per[L]; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
    lanternMesh.count = ln; lanternMesh.instanceMatrix.needsUpdate = true;
    halos.count = ln; halos.instanceMatrix.needsUpdate = true; halos.instanceColor.needsUpdate = true;

    // blob shadows: swarm first, then horde
    let bi = 0;
    for (const e of S.ents) { tmpP.set(e.x, 0.025, e.z); tmpS.set(1.1 * LEVEL_STYLE[e.level].scale * CFG.unit, 1, 1.1 * LEVEL_STYLE[e.level].scale * CFG.unit); tmpM.compose(tmpP, tmpQ.identity(), tmpS); blobs.setMatrixAt(bi++, tmpM); }

    // horde
    let hi = 0;
    for (const en of g.enemies) {
      const k = t * 7 + en.ph;
      const bob = Math.abs(Math.sin(k)) * 0.1;
      tmpE.set(0, Math.sin(k * 0.5) * 0.15, Math.sin(k) * 0.1); tmpQ.setFromEuler(tmpE);
      const sc = (1.0 + Math.sin(en.ph * 7) * 0.12) * 1.25;
      tmpP.set(en.x + Math.sin(t * 1.3 + en.ph) * 0.05, bob, en.z); tmpS.setScalar(sc); tmpM.compose(tmpP, tmpQ, tmpS);
      horde.setMatrixAt(hi, tmpM); eyes.setMatrixAt(hi, tmpM); hi++;
      if (bi < 2400 && en.z > -60) { tmpP.set(en.x, 0.025, en.z); tmpS.set(0.75 * sc, 1, 0.75 * sc); tmpM.compose(tmpP, tmpQ.identity(), tmpS); blobs.setMatrixAt(bi++, tmpM); }
    }
    horde.count = hi; horde.instanceMatrix.needsUpdate = true; eyes.count = hi; eyes.instanceMatrix.needsUpdate = true;
    blobs.count = bi; blobs.instanceMatrix.needsUpdate = true;

    // bullets
    let bn = 0;
    for (const b of g.bullets) {
      if (bn >= 600) break;
      const r = 0.1 + b.level * 0.05;
      tmpP.set(b.x, 1.1, b.z); tmpS.set(r, r, r * 3.2); tmpM.compose(tmpP, tmpQ.identity(), tmpS); bulletMesh.setMatrixAt(bn, tmpM);
      tmpC.set(b.school ? SCHOOL_COLOR[b.school] : BULLET_COLORS[b.level]); bulletMesh.setColorAt(bn, tmpC); bn++;
    }
    bulletMesh.count = bn; bulletMesh.instanceMatrix.needsUpdate = true; if (bn) bulletMesh.instanceColor.needsUpdate = true;

    // small gates
    let tn = 0;
    for (const o of g.gates) {
      if (o.big) continue;
      if (tn >= 80) break;
      const pulse = 1 + Math.sin(t * 5 + o.id) * 0.03;
      tmpP.set(o.x, 0.55, o.z); tmpS.set(pulse, 1, 1); tmpM.compose(tmpP, tmpQ.identity(), tmpS); tiles.setMatrixAt(tn, tmpM);
      tmpP.set(o.x, 0.58, o.z + 0.09); tmpS.setScalar(1); tmpM.compose(tmpP, tmpQ.identity(), tmpS); tileLabels.setMatrixAt(tn, tmpM); tn++;
    }
    tiles.count = tn; tiles.instanceMatrix.needsUpdate = true; tileLabels.count = tn; tileLabels.instanceMatrix.needsUpdate = true;

    // big gates (+ familiars)
    const seen = new Set();
    for (const o of g.gates) {
      if (!o.big) continue; seen.add(o.id);
      let obj = live.gates.get(o.id);
      if (!obj) {
        obj = o.kind === 'familiar' ? makeFamiliarObj(o) : makeBigGate(o);
        root.add(obj); live.gates.set(o.id, obj);
      }
      obj.position.set(o.x, 0, o.z);
      if (o.kind === 'familiar') { const c = obj.userData.core; c.rotation.y = t * 2; c.rotation.x = t * 1.3; c.position.y = 1.25 + Math.sin(t * 3 + o.id) * 0.15; }
      else { obj.userData.panel.material.uniforms.uTime.value = t; obj.userData.label.position.y = 1.5 + Math.sin(t * 2.2 + o.id) * 0.06; }
    }
    for (const [id, obj] of live.gates) if (!seen.has(id)) { root.remove(obj); disposeObj(obj); live.gates.delete(id); }

    // statues
    seen.clear();
    for (const s of g.statues) {
      seen.add(s.id);
      let obj = live.statues.get(s.id);
      if (!obj) {
        obj = buildStatue(stoneTex);
        const c = s.content.kind === 'familiar' ? SCHOOL_COLOR[s.content.school] : (s.content.kind === 'mult' ? 0xc07bff : 0xffc24d);
        const gem = new THREE.Mesh(gemGeo, glowMat(c)); gem.position.set(0, 4.5, 0); obj.add(gem); obj.userData.gem = gem;
        const gh = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: glowTex, color: c, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
        gh.position.set(0, 4.5, 0.2); gh.renderOrder = 2; obj.add(gh); obj.userData.gh = gh;
        root.add(obj); live.statues.set(s.id, obj);
      }
      obj.position.set(s.x, 0, s.z);
      const k = s.hitT > 0 ? 1 + s.hitT * 0.5 : 1;
      obj.scale.set(k, 1 / Math.sqrt(k), k);
      obj.userData.gem.rotation.y = t * 1.6; obj.userData.gem.position.y = 4.5 + Math.sin(t * 2 + s.id) * 0.12;
      obj.userData.gh.quaternion.copy(A.billboardQ);
    }
    for (const [id, obj] of live.statues) if (!seen.has(id)) { root.remove(obj); live.statues.delete(id); }

    // bosses
    seen.clear();
    for (const b of g.bosses) {
      seen.add(b.id);
      let obj = live.bosses.get(b.id);
      if (!obj) { obj = buildBoss(b.tier, b.cycle); obj.userData.baseScale = obj.scale.x; root.add(obj); live.bosses.set(b.id, obj); }
      obj.position.x = b.x; obj.position.z = b.z;
      animateBoss(obj, t, b.id, b.hitT);
      const bs = obj.userData.baseScale * (b.hitT > 0 ? 1 + b.hitT * 0.4 : 1);
      obj.scale.setScalar(bs);
    }
    for (const [id, obj] of live.bosses) if (!seen.has(id)) { root.remove(obj); live.bosses.delete(id); }

    // beams fade
    for (const m of beams) if (m.visible) { m.userData.t -= dt; if (m.userData.t <= 0) m.visible = false; else m.material.opacity = m.userData.t / 0.16; }
  };

  A.bossObj = (id) => live.bosses.get(id);
  A.statueObj = (id) => live.statues.get(id);
  A.root = root;
  return A;
}

function disposeObj(o) {
  o.traverse((c) => { if (c.material && c.material.isShaderMaterial) c.material.dispose(); });
}
