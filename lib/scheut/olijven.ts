import * as THREE from "three";

/** Een bak olijven die echt over elkaar rollen. Je duwt ze opzij met muis of vinger. */
export function maakOlijven(n: number, bx: number, bz: number, blik: { x: number; z: number; b: number; d: number }) {
  const R = 0.2, geo = new THREE.SphereGeometry(1, 18, 14), gp = geo.attributes.position;
  for (let i = 0; i < gp.count; i++) { const y = gp.getY(i), f = 1 - 0.1 * y; gp.setXYZ(i, gp.getX(i) * f * 0.185, y * 0.245 + (y > 0.95 ? 0.012 : 0), gp.getZ(i) * f * 0.185); } geo.computeVertexNormals();
  const m = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25 }), n), K = new THREE.Color(), kleuren = ["#7d9a22", "#93a92c", "#5f7d1c", "#6d3a4e", "#472036", "#2b1626", "#a3ad3c", "#7a5a3a"];
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  const p = new Float32Array(n * 3), o = new Float32Array(n * 3), q = Array.from({ length: n }, () => new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6))), wacht = new Float32Array(n);
  const zet = () => { for (let i = 0; i < n; i++) { p[i * 3] = o[i * 3] = (Math.random() - 0.5) * 2 * (bx - 0.4); p[i * 3 + 1] = 8 + Math.random() * 3; o[i * 3 + 1] = p[i * 3 + 1] + 0.05; p[i * 3 + 2] = o[i * 3 + 2] = (Math.random() - 0.5) * 2 * (bz - 0.3); wacht[i] = (i / n) * 1.7; } };
  for (let i = 0; i < n; i++) m.setColorAt(i, K.set(kleuren[Math.floor(Math.random() ** 1.3 * kleuren.length)]).multiplyScalar(0.8 + Math.random() * 0.4)); zet();
  const C = R * 2, nx = Math.ceil((bx * 2) / C) + 1, nz = Math.ceil((bz * 2) / C) + 1, ny = 32, kop = new Int32Array(nx * nz * ny), next = new Int32Array(n), M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), as = new THREE.Vector3(), dq = new THREE.Quaternion();
  const vinger = { x: 0, z: 0, aan: 0 }; let over = 0;
  const cel = (v: number, half: number, m2: number) => Math.max(0, Math.min(m2 - 1, Math.floor((v + half) / C)));
  function tel(h: number) {
    for (let i = 0; i < n; i++) { if (wacht[i] > 0) { wacht[i] -= h; continue; } for (let k = 0; k < 3; k++) { const a = i * 3 + k, v = (p[a] - o[a]) * (k === 1 ? 0.998 : 0.985); o[a] = p[a]; p[a] += Math.max(-0.17, Math.min(0.17, v)) - (k === 1 ? 26 * h * h : 0); } }
    for (let ronde = 0; ronde < 2; ronde++) {
      kop.fill(-1); for (let i = 0; i < n; i++) { if (wacht[i] > 0) continue; const c = cel(p[i * 3], bx, nx) + nx * (cel(p[i * 3 + 2], bz, nz) + nz * Math.max(0, Math.min(ny - 1, Math.floor(p[i * 3 + 1] / C)))); next[i] = kop[c]; kop[c] = i; }
      for (let i = 0; i < n; i++) {
        if (wacht[i] > 0) continue; const a = i * 3, cx = cel(p[a], bx, nx), cz = cel(p[a + 2], bz, nz), cy = Math.max(0, Math.min(ny - 1, Math.floor(p[a + 1] / C)));
        for (let X = Math.max(0, cx - 1); X <= Math.min(nx - 1, cx + 1); X++) for (let Z = Math.max(0, cz - 1); Z <= Math.min(nz - 1, cz + 1); Z++) for (let Y = Math.max(0, cy - 1); Y <= Math.min(ny - 1, cy + 1); Y++) for (let j = kop[X + nx * (Z + nz * Y)]; j >= 0; j = next[j]) {
          if (j <= i) continue; const b = j * 3, dx = p[a] - p[b], dy = p[a + 1] - p[b + 1], dz = p[a + 2] - p[b + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 >= C * C || d2 < 1e-9) continue;
          const d = Math.sqrt(d2), f = ((C - d) / d) * 0.46; p[a] += dx * f; p[a + 1] += dy * f; p[a + 2] += dz * f; p[b] -= dx * f; p[b + 1] -= dy * f; p[b + 2] -= dz * f;
          // Wrijving: olijven die elkaar raken remmen elkaar af, anders glijdt elke berg weg
          for (let k = 0; k < 3; k++) { const v = ((p[a + k] - o[a + k]) - (p[b + k] - o[b + k])) * 0.07; o[a + k] += v; o[b + k] -= v; }
        }
        // Het blik staat ertussen
        const kx = p[a] - blik.x, kz = p[a + 2] - blik.z, ux = blik.b / 2 + R - Math.abs(kx), uz = blik.d / 2 + R - Math.abs(kz); if (ux > 0 && uz > 0 && p[a + 1] < 3.5) { if (ux < uz) p[a] += Math.sign(kx) * ux; else p[a + 2] += Math.sign(kz) * uz; }
        if (vinger.aan > 0.05) { const vx = p[a] - vinger.x, vz = p[a + 2] - vinger.z, vd = Math.hypot(vx, vz), r = 0.95 * vinger.aan; if (vd < r && vd > 1e-4) { const f = ((r - vd) / vd) * 0.32; p[a] += vx * f; p[a + 2] += vz * f; p[a + 1] += (r - vd) * 0.05; } }
        if (p[a + 1] < R) { p[a + 1] = R; o[a] += (p[a] - o[a]) * 0.24; o[a + 2] += (p[a + 2] - o[a + 2]) * 0.24; }
        const X = bx - R, Z = bz - R; if (p[a] < -X) p[a] = -X; if (p[a] > X) p[a] = X; if (p[a + 2] < -Z) p[a + 2] = -Z; if (p[a + 2] > Z) p[a + 2] = Z;
      }
    }
  }
  function schrijf(dt: number) {
    for (let i = 0; i < n; i++) { const a = i * 3, dx = p[a] - o[a], dz = p[a + 2] - o[a + 2], s = Math.hypot(dx, dz); if (s > 0.0015 && dt) q[i].premultiply(dq.setFromAxisAngle(as.set(dz / s, 0, -dx / s), Math.min(0.5, (s / R) * 1.2))); m.setMatrixAt(i, M.compose(P.set(p[a], wacht[i] > 0 ? 60 : p[a + 1], p[a + 2]), q[i], S)); } m.instanceMatrix.needsUpdate = true;
  }
  schrijf(0);
  return { mesh: m, vinger, opnieuw: zet, stap(dt: number) { over = Math.min(over + dt, 0.034); while (over >= 1 / 90) { tel(1 / 90); over -= 1 / 90; } schrijf(dt); } };
}
