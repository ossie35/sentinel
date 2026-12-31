import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { sunDirection, toVector } from './geo.js';
import { createAtmosphere, createDataLayer, createOrbits, createStars } from './layers.js';
import { createMarkers } from './markers.js';

const HOME = { lat: 28, lon: 20 };
const ease = t => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);

export async function createEarth(stage, textures, onPick) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  stage.prepend(renderer.domElement);

  const loader = new THREE.TextureLoader();
  const [day, night, clouds] = await Promise.all(['day', 'night', 'clouds'].map(async k => {
    const t = await loader.loadAsync(textures[k]);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  const sun = sunDirection(new Date());

  // Day/night follows the real position of the Sun.
  const surface = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 96), new THREE.ShaderMaterial({
    uniforms: { day: { value: day }, night: { value: night }, sun: { value: sun } },
    vertexShader: `varying vec2 vUv; varying vec3 vN;
      void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform sampler2D day, night; uniform vec3 sun; varying vec2 vUv; varying vec3 vN;
      void main(){
        float l=smoothstep(-0.2,0.35,dot(vN,sun));
        vec3 d=texture2D(day,vUv).rgb, n=texture2D(night,vUv).rgb;
        vec3 dark=d*vec3(0.22,0.34,0.55)+n*vec3(1.25,1.05,0.75);
        gl_FragColor=vec4(mix(dark,d*1.15,l),1.0); }`,
  }));
  const cloudMesh = new THREE.Mesh(new THREE.SphereGeometry(1.008, 96, 96),
    new THREE.MeshBasicMaterial({ color: 0xbfd8ff, alphaMap: clouds, transparent: true, opacity: 0.45, depthWrite: false }));
  const atmosphere = createAtmosphere();
  const data = createDataLayer();
  const orbits = createOrbits();
  const earth = new THREE.Group();
  earth.add(surface, cloudMesh, atmosphere, data.group);
  scene.add(createStars(), earth, orbits.group);

  const setEvents = createMarkers(earth, camera, renderer.domElement, surface, onPick);

  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, enablePan: false, autoRotateSpeed: 0.35,
    rotateSpeed: 0.6, minDistance: 1.5, maxDistance: 7 });

  let resumeTimer, interacting = false, flight = null, homeDistance = 3.4;
  controls.addEventListener('start', () => { interacting = true; flight = null; clearTimeout(resumeTimer); });
  controls.addEventListener('end', () => { resumeTimer = setTimeout(() => interacting = false, 2000); });

  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    // Keep the whole globe visible on narrow screens.
    homeDistance = Math.max(3.4, 3.2 / camera.aspect);
    camera.updateProjectionMatrix();
    camera.position.setLength(homeDistance);
  }).observe(stage);
  camera.position.copy(toVector(HOME.lat, HOME.lon, homeDistance));

  let intro = matchMedia('(prefers-reduced-motion: reduce)').matches ? null : { start: null, done: null };
  const calm = !intro;

  function frame(now) {
    cloudMesh.rotation.y += calm ? 0 : 0.00008;
    orbits.update(calm ? 0 : now);
    if (intro && intro.start !== null) {
      const t = (now - intro.start) / 1000;
      earth.scale.setScalar(0.6 + 0.4 * ease((t - 1) / 1.6));
      earth.visible = t > 1;
      data.setOpacity(ease((t - 2.2) / 1.4));
      orbits.setOpacity(ease((t - 2.6) / 1.4));
      camera.position.setLength(THREE.MathUtils.lerp(2.1, homeDistance, ease((t - 2.4) / 2.2)));
      if (t >= 4.8) finishIntro();
    }
    if (flight) {
      camera.position.lerp(flight, 0.07).setLength(camera.position.length());
      if (camera.position.angleTo(flight) < 0.005) flight = null;
    }
    controls.autoRotate = !calm && !intro && !interacting && !flight;
    controls.enabled = !intro;
    controls.update();
    renderer.render(scene, camera);
  }

  function finishIntro() {
    if (!intro) return;
    const { done } = intro;
    intro = null;
    earth.visible = true;
    earth.scale.setScalar(1);
    data.setOpacity(1);
    orbits.setOpacity(1);
    camera.position.setLength(homeDistance);
    done?.();
  }

  renderer.setAnimationLoop(frame);

  return {
    playIntro(done) {
      if (!intro) return done();
      earth.visible = false;
      data.setOpacity(0);
      orbits.setOpacity(0);
      intro = { start: performance.now(), done };
    },
    skipIntro: finishIntro,
    setEvents,
    focusOn(lat, lon) { flight = toVector(lat, lon, camera.position.length()); },
  };
}
