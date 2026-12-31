import * as THREE from 'three';
import { toVector } from './geo.js';

const CYAN = 0x22d3ee, BLUE = 0x2f8cff;
const line = (points, color, opacity) => new THREE.Line(
  new THREE.BufferGeometry().setFromPoints(points),
  new THREE.LineBasicMaterial({ color, transparent: true, opacity }));

function fader(group) {
  const parts = [];
  group.traverse(o => o.material && parts.push([o.material, o.material.opacity]));
  return f => parts.forEach(([m, o]) => m.opacity = o * f);
}

export function createAtmosphere() {
  return new THREE.Mesh(new THREE.SphereGeometry(1.14, 96, 96), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 p=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-p.xyz);
        gl_Position=projectionMatrix*p; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV;
      void main(){ float a=pow(clamp(-dot(vN,vV)/0.5,0.0,1.0),2.5); gl_FragColor=vec4(0.18,0.6,1.0,a); }`,
  }));
}

// Decorative grid and light points. These are not events.
export function createDataLayer() {
  const group = new THREE.Group();
  for (let lat = -60; lat <= 60; lat += 30)
    group.add(line(Array.from({ length: 181 }, (_, i) => toVector(lat, i * 2, 1.012)), CYAN, 0.13));
  for (let lon = 0; lon < 360; lon += 30)
    group.add(line(Array.from({ length: 91 }, (_, i) => toVector(i * 2 - 90, lon, 1.012)), CYAN, 0.13));
  const n = 420, golden = 137.508;
  const dots = Array.from({ length: n }, (_, i) =>
    toVector(Math.asin(1 - 2 * (i + 0.5) / n) * 180 / Math.PI, i * golden, 1.02));
  group.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(dots),
    new THREE.PointsMaterial({ color: CYAN, size: 0.008, transparent: true, opacity: 0.55 })));
  return { group, setOpacity: fader(group) };
}

export function createOrbits() {
  const group = new THREE.Group();
  const sats = [[1.28, 0.5, 0.2, 1], [1.4, -0.7, 0.5, -0.7], [1.52, 1.15, -0.4, 0.5]].map(([r, x, z, speed]) => {
    const ring = new THREE.Group();
    ring.rotation.set(x, 0, z);
    const at = a => new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
    ring.add(line(Array.from({ length: 181 }, (_, i) => at(i / 180 * Math.PI * 2)), BLUE, 0.4));
    const sat = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.006, 0.01),
      new THREE.MeshBasicMaterial({ color: 0x9fb6d6, transparent: true }));
    ring.add(sat);
    group.add(ring);
    return { sat, at, speed };
  });
  const update = now => sats.forEach(({ sat, at, speed }, i) => sat.position.copy(at(now * 0.00018 * speed + i * 2)));
  update(0);
  return { group, update, setOpacity: fader(group) };
}

export function createStars() {
  const pts = Array.from({ length: 1400 }, () => new THREE.Vector3().randomDirection().multiplyScalar(40 + Math.random() * 30));
  return new THREE.Points(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.PointsMaterial({ color: 0x9cc4ff, size: 1.3, sizeAttenuation: false, transparent: true, opacity: 0.7 }));
}
