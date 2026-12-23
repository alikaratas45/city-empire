import * as THREE from "three";

export function createScene(canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xbad8ef);
  scene.fog = new THREE.Fog(0xbad8ef, 75, 175);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 400);
  camera.position.set(38, 34, 38);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const hemi = new THREE.HemisphereLight(0xe6f4ff, 0x55704b, 2.2);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d2, 3.2);
  sun.position.set(-35, 55, 25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -65;
  sun.shadow.camera.right = 65;
  sun.shadow.camera.top = 65;
  sun.shadow.camera.bottom = -65;
  scene.add(sun);

  const terrain = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100, 40, 40),
    new THREE.MeshStandardMaterial({ color: 0x7cab62, roughness: 0.95 })
  );
  terrain.rotation.x = -Math.PI / 2;
  terrain.receiveShadow = true;
  scene.add(terrain);

  const grid = new THREE.GridHelper(100, 100, 0x758f68, 0x91ad7f);
  grid.material.transparent = true;
  grid.material.opacity = 0.24;
  scene.add(grid);

  addNaturalDetails(scene);

  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener("resize", resize);

  function update(delta, state) {
    const hour = state.hour;
    const daylight = THREE.MathUtils.clamp(Math.sin(((hour - 6) / 24) * Math.PI * 2) * 1.2 + 0.65, 0.12, 1);
    hemi.intensity = 0.35 + daylight * 1.85;
    sun.intensity = 0.15 + daylight * 3.05;
    sun.position.set(Math.cos(((hour - 6) / 24) * Math.PI * 2) * 55, 25 + daylight * 35, 28);
    const night = THREE.MathUtils.smoothstep(daylight, 0.15, 0.5);
    scene.background.setRGB(0.15 + night * 0.58, 0.28 + night * 0.58, 0.38 + night * 0.56);
    scene.fog.color.copy(scene.background);
  }

  return { scene, camera, renderer, terrain, grid, update };
}

function addNaturalDetails(scene) {
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5a3d27, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f7042, roughness: 0.9 });
  const positions = [[-38,-25],[-34,-29],[-41,-31],[34,29],[38,24],[42,31],[27,-36],[31,-38]];
  for (const [x,z] of positions) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,1.7,7), trunkMat);
    trunk.position.y=.85; trunk.castShadow=true;
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(.95,1), leafMat);
    crown.position.y=2.05; crown.castShadow=true;
    tree.add(trunk,crown); tree.position.set(x,0,z); scene.add(tree);
  }

  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 100),
    new THREE.MeshStandardMaterial({ color: 0x397f91, roughness:.25, metalness:.15 })
  );
  river.rotation.x=-Math.PI/2; river.position.set(-46,.018,0); river.receiveShadow=true; scene.add(river);
}
