import * as THREE from 'three';
import { toVector } from './geo.js';

const COLORS = { critical: 0xff3b4e, high: 0xff9f2e, medium: 0x3b8bff, low: 0x8b98a9, unrated: 0xdbeafe };
const dot = new THREE.SphereGeometry(1, 12, 12);
const halo = new THREE.TorusGeometry(2.2, 0.22, 8, 32);

export function createMarkers(parent, camera, canvas, surface, onPick) {
  const group = new THREE.Group();
  parent.add(group);
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  let down = null;
  canvas.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
  canvas.addEventListener('pointerup', e => {
    // A drag rotates the globe; only a still click picks a marker.
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = canvas.getBoundingClientRect();
    mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects([surface, ...group.children], false)[0];
    if (hit && hit.object !== surface) onPick(hit.object.userData.id);
  });
  return function set(list) {
    group.children.forEach(m => m.material.dispose());
    group.clear();
    for (const e of list) {
      if (!Number.isFinite(e.lat) || !Number.isFinite(e.lon)) continue;
      const m = new THREE.Mesh(dot, new THREE.MeshBasicMaterial({ color: COLORS[e.severity || 'unrated'] }));
      m.position.copy(toVector(e.lat, e.lon, 1.022));
      m.scale.setScalar({ critical: 0.022, high: 0.018, medium: 0.012 }[e.severity] || 0.008);
      m.userData.id = e.id;
      group.add(m);
      if (e.watched) {
        const ring = new THREE.Mesh(halo, new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
        ring.position.copy(m.position);
        ring.scale.copy(m.scale);
        ring.lookAt(ring.position.clone().multiplyScalar(2));
        ring.userData.id = e.id;
        group.add(ring);
      }
    }
  };
}
