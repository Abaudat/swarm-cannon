// GPU-drawn particle pool (additive soft points) used for kills, merges, bursts and debris.
import * as THREE from 'three';

export function createFx(scene, glowTex) {
  const N = 4500;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 4), size = new Float32Array(N);
  const vel = new Float32Array(N * 3), life = new Float32Array(N), maxLife = new Float32Array(N), grav = new Float32Array(N), drag = new Float32Array(N), s0 = new Float32Array(N), base = new Float32Array(N * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uMap: { value: glowTex }, uPx: { value: 1 } },
    vertexShader: `attribute vec4 aColor; attribute float aSize; uniform float uPx; varying vec4 vC;
      void main(){ vC = aColor; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(aSize * uPx * 420.0 / -mv.z, 0.0, 120.0); }`,
    fragmentShader: `uniform sampler2D uMap; varying vec4 vC; void main(){ float a = texture2D(uMap, gl_PointCoord).a; gl_FragColor = vec4(vC.rgb * a * vC.a * 2.0, a * vC.a); }`,
  });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts);
  let head = 0; let active = 0;
  const c = new THREE.Color();

  function spawn(x, y, z, vx, vy, vz, color, sz, lf, g = 0, dr = 0.5) {
    const i = head; head = (head + 1) % N;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz;
    life[i] = lf; maxLife[i] = lf; grav[i] = g; drag[i] = dr; s0[i] = sz;
    c.set(color); base[i * 3] = c.r; base[i * 3 + 1] = c.g; base[i * 3 + 2] = c.b;
    col[i * 4] = c.r; col[i * 4 + 1] = c.g; col[i * 4 + 2] = c.b; col[i * 4 + 3] = 1; size[i] = sz;
  }
  const r = () => Math.random() * 2 - 1;

  const fx = {
    mat,
    burst({ x, y = 0.6, z, n = 10, color = 0xffffff, speed = 3, up = 1.5, life = 0.7, size = 0.35, grav = 4, spread = 0.2 }) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, s = speed * (0.35 + Math.random() * 0.65);
        spawn(x + r() * spread, y + Math.random() * 0.2, z + r() * spread, Math.cos(a) * s, up * (0.3 + Math.random()), Math.sin(a) * s, color, size * (0.6 + Math.random() * 0.8), life * (0.6 + Math.random() * 0.6), grav);
      }
    },
    ring({ x, y = 0.15, z, n = 28, color = 0xffffff, speed = 5, life = 0.5, size = 0.3 }) {
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; spawn(x, y, z, Math.cos(a) * speed, 0.2, Math.sin(a) * speed, color, size, life, 0, 2.2); }
    },
    line({ x0, z0, x1, z1, y = 0.8, n = 10, color = 0xffe65a, size = 0.3, life = 0.25 }) {
      for (let i = 0; i < n; i++) { const t = i / (n - 1); spawn(x0 + (x1 - x0) * t + r() * 0.1, y + r() * 0.1, z0 + (z1 - z0) * t + r() * 0.1, 0, 0, 0, color, size, life, 0, 1); }
    },
    sparkle({ x, y, z, color = 0xffd9a0, size = 0.2, life = 1.2 }) {
      spawn(x + r() * 0.2, y, z + r() * 0.2, r() * 0.2, 0.5 + Math.random() * 0.5, r() * 0.2, color, size, life, -0.2, 0.5);
    },
    update(dt) {
      let any = false;
      for (let i = 0; i < N; i++) {
        if (life[i] <= 0) { if (size[i] !== 0) { size[i] = 0; col[i * 4 + 3] = 0; any = true; } continue; }
        life[i] -= dt; any = true;
        const k = Math.exp(-drag[i] * dt);
        vel[i * 3] *= k; vel[i * 3 + 1] = vel[i * 3 + 1] * k - grav[i] * dt; vel[i * 3 + 2] *= k;
        pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        if (pos[i * 3 + 1] < 0.03 && grav[i] > 0) { pos[i * 3 + 1] = 0.03; vel[i * 3 + 1] *= -0.3; }
        const f = Math.max(0, life[i] / maxLife[i]);
        col[i * 4 + 3] = f * f; size[i] = s0[i] * (0.4 + 0.6 * f);
      }
      if (any) { geo.attributes.position.needsUpdate = true; geo.attributes.aColor.needsUpdate = true; geo.attributes.aSize.needsUpdate = true; }
    },
  };
  return fx;
}
