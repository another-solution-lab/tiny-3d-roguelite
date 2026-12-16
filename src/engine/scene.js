import * as THREE from 'three';
import { createRainGroundMaterial } from '../shaders/rainGround.js';

export const ARENA_HALF_SIZE = 38.5;

function createCorrugatedTexture(baseHex, accentHex, codeLabel) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Base metallic coat
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 256);

  // Corrugated vertical ribs
  for (let x = 0; x < 512; x += 16) {
    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.fillRect(x, 0, 6, 256);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x + 6, 0, 4, 256);
  }

  // Structural steel frame edges
  ctx.strokeStyle = 'rgba(10, 14, 18, 0.85)';
  ctx.lineWidth = 14;
  ctx.strokeRect(0, 0, 512, 256);

  // Rust & salt-spray weathering streaks
  for (let i = 0; i < 65; i++) {
    const rx = Math.random() * 512;
    const ry = Math.random() * 220;
    const rw = 2 + Math.random() * 14;
    const rh = 12 + Math.random() * 60;
    ctx.fillStyle = `rgba(38, 22, 12, ${0.06 + Math.random() * 0.14})`;
    ctx.fillRect(rx, ry, rw, rh);
  }

  // Hazard stripe band along bottom
  ctx.fillStyle = accentHex;
  ctx.fillRect(14, 212, 484, 14);
  ctx.fillStyle = 'rgba(10,12,16,0.75)';
  for (let sx = 14; sx < 498; sx += 28) {
    ctx.beginPath();
    ctx.moveTo(sx, 212);
    ctx.lineTo(sx + 14, 212);
    ctx.lineTo(sx + 4, 226);
    ctx.lineTo(sx - 10, 226);
    ctx.closePath();
    ctx.fill();
  }

  // Stenciled industrial code
  ctx.fillStyle = 'rgba(228, 238, 248, 0.55)';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(codeLabel, 32, 66);
  ctx.font = 'bold 14px monospace';
  ctx.fillStyle = 'rgba(228, 238, 248, 0.35)';
  ctx.fillText('SECTOR-00 // AUTOMATED FREIGHT', 32, 90);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createRainStreaks() {
  const count = 480;
  const positions = new Float32Array(count * 6);
  const seeds = new Float32Array(count * 2);

  for (let i = 0; i < count; i++) {
    const rx = (Math.random() - 0.5) * 68;
    const ry = Math.random() * 34;
    const rz = (Math.random() - 0.5) * 68;
    const seed = Math.random();

    const idx6 = i * 6;
    positions[idx6] = rx;
    positions[idx6 + 1] = ry;
    positions[idx6 + 2] = rz;
    // Bottom tip slanted by storm wind
    positions[idx6 + 3] = rx - 0.35;
    positions[idx6 + 4] = ry - 1.45;
    positions[idx6 + 5] = rz + 0.18;

    seeds[i * 2] = seed;
    seeds[i * 2 + 1] = 0;
    seeds[i * 2 + 1] = 1;
  }

  // Wait: each vertex needs same seed! Let's store aSeed per vertex (2 vertices per drop)
  const vertexSeeds = new Float32Array(count * 2);
  const vertexEndpoints = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const s = Math.random();
    vertexSeeds[i * 2] = s;
    vertexSeeds[i * 2 + 1] = s;
    vertexEndpoints[i * 2] = 0.0;
    vertexEndpoints[i * 2 + 1] = 1.0;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(vertexSeeds, 1));
  geo.setAttribute('aEnd', new THREE.BufferAttribute(vertexEndpoints, 1));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uCenter: { value: new THREE.Vector3() },
      uMode: { value: 0 }, // 0: rain down, 1: electric sparks, 2: lava embers up
    },
    vertexShader: `
      uniform float uTime;
      uniform vec3 uCenter;
      uniform float uMode;
      attribute float aSeed;
      attribute float aEnd;
      varying float vAlpha;
      varying float vMode;
      void main() {
        vMode = uMode;
        vec3 p = position;
        float speed = uMode < 0.5 ? (34.0 + aSeed * 12.0) : (uMode < 1.5 ? (8.0 + aSeed * 6.0) : (9.0 + aSeed * 8.0));
        float dir = uMode >= 1.5 ? 1.0 : -1.0;
        float yCycle = mod(p.y + dir * uTime * speed, 34.0);
        float dropDrift = (34.0 - yCycle) * (uMode < 0.5 ? 0.18 : 0.06);
        vec3 worldP = vec3(
          uCenter.x + mod(p.x - uCenter.x + 34.0 - dropDrift, 68.0) - 34.0,
          yCycle,
          uCenter.z + mod(p.z - uCenter.z + 34.0 + dropDrift * 0.4, 68.0) - 34.0
        );
        if (aEnd > 0.5) {
          if (uMode < 0.5) worldP += vec3(-0.18, -0.82, 0.09);
          else if (uMode < 1.5) worldP += vec3(0.08, -0.35, 0.08);
          else worldP += vec3(0.12, 0.45, -0.08);
        }
        vAlpha = smoothstep(0.0, 4.0, yCycle) * (1.0 - smoothstep(28.0, 34.0, yCycle)) * (uMode < 0.5 ? (0.065 + aSeed * 0.055) : (0.28 + aSeed * 0.25));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(worldP, 1.0);
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      varying float vMode;
      void main() {
        vec3 col = vMode < 0.5 ? vec3(0.62, 0.82, 0.96) : (vMode < 1.5 ? vec3(0.25, 0.92, 1.0) : vec3(1.0, 0.48, 0.1));
        gl_FragColor = vec4(col, vAlpha);
      }
    `,
  });

  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  return { lines, uniforms: mat.uniforms };
}

export function createPortScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090f17);
  scene.fog = new THREE.FogExp2(0x0a111a, 0.0105);

  // 1. Brighter Hemisphere & Key Light for crystal-clear tactical map readability
  const hemi = new THREE.HemisphereLight(0x4a739c, 0x151e28, 1.55);
  scene.add(hemi);

  const dirLight = new THREE.DirectionalLight(0xaad4f5, 1.75);
  dirLight.position.set(22, 38, 18);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  dirLight.shadow.camera.near = 5;
  dirLight.shadow.camera.far = 110;
  const d = 44;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight);

  // Distant storm lightning light
  const lightningLight = new THREE.DirectionalLight(0xc2e6ff, 0);
  lightningLight.position.set(-30, 45, -25);
  scene.add(lightningLight);

  // 2. Wet Puddle Dock Floor
  const { material: groundMat, uniforms: groundUniforms } = createRainGroundMaterial();
  const groundGeo = new THREE.PlaneGeometry(140, 140);
  groundGeo.rotateX(-Math.PI / 2);
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  // Central Extraction Pad Ring (Glowing subtle cyan ring at 0, 0)
  const padGeo = new THREE.RingGeometry(4.2, 4.45, 48);
  padGeo.rotateX(-Math.PI / 2);
  const padMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
  });
  const padRing = new THREE.Mesh(padGeo, padMat);
  padRing.position.y = 0.025;
  scene.add(padRing);

  // 3. Industrial Shipping Containers & Obstacles
  const containerStyles = [
    { base: '#1e2c3a', accent: '#d97706', label: 'SALT-01' },
    { base: '#2c1f24', accent: '#dc2626', label: 'HAZ-99' },
    { base: '#1f2924', accent: '#eab308', label: 'CARGO-7' },
    { base: '#262b33', accent: '#0284c7', label: 'CORP-04' },
  ];

  const containerMaterials = containerStyles.map((s) => {
    const tex = createCorrugatedTexture(s.base, s.accent, s.label);
    return new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.42,
      metalness: 0.65,
    });
  });

  const beaconGeo = new THREE.BoxGeometry(0.28, 0.2, 0.28);
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xff3b00,
    emissive: 0xff3300,
    emissiveIntensity: 3.0,
  });

  const obstacles = [];
  const zoneObstacleSets = [[], [], []];
  const zoneGroups = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
  zoneGroups.forEach((zg, idx) => {
    zg.visible = idx === 0;
    scene.add(zg);
  });

  const containerDefs = [
    { x: -13, z: -11, w: 6.4, h: 2.8, d: 2.6, stack: true, style: 0 },
    { x: 14, z: -12, w: 2.6, h: 2.8, d: 6.4, stack: false, style: 1 },
    { x: -15, z: 13, w: 2.6, h: 2.8, d: 6.4, stack: false, style: 2 },
    { x: 13, z: 12, w: 6.4, h: 2.8, d: 2.6, stack: true, style: 3 },
    { x: -26, z: -2, w: 2.6, h: 2.8, d: 7.2, stack: true, style: 1 },
    { x: 26, z: 2, w: 2.6, h: 2.8, d: 7.2, stack: true, style: 0 },
    { x: 0, z: -25, w: 7.2, h: 2.8, d: 2.6, stack: false, style: 3 },
    { x: 0, z: 25, w: 7.2, h: 2.8, d: 2.6, stack: false, style: 2 },
    { x: -24, z: -24, w: 6.4, h: 2.8, d: 2.6, stack: true, style: 0 },
    { x: 24, z: -24, w: 6.4, h: 2.8, d: 2.6, stack: false, style: 1 },
    { x: -24, z: 24, w: 6.4, h: 2.8, d: 2.6, stack: false, style: 3 },
    { x: 24, z: 24, w: 6.4, h: 2.8, d: 2.6, stack: true, style: 2 },
  ];

  const beaconMeshes = [];

  const containerRimMat = new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.55 });
  const containerFloorTrimMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.42 });

  // ZONE 0 Obstacles: Shipping Containers with glowing tactical edge outlines
  containerDefs.forEach((c) => {
    const geo = new THREE.BoxGeometry(c.w, c.h, c.d);
    const mat = containerMaterials[c.style];
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(c.x, c.h * 0.5, c.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    zoneGroups[0].add(mesh);

    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), containerRimMat);
    edges.position.copy(mesh.position);
    zoneGroups[0].add(edges);

    const baseRim = new THREE.Mesh(new THREE.BoxGeometry(c.w + 0.16, 0.06, c.d + 0.16), containerFloorTrimMat);
    baseRim.position.set(c.x, 0.04, c.z);
    zoneGroups[0].add(baseRim);

    let topY = c.h;
    if (c.stack) {
      const topMesh = new THREE.Mesh(geo, containerMaterials[(c.style + 1) % containerMaterials.length]);
      topMesh.position.set(c.x + 0.15, c.h * 1.5, c.z - 0.1);
      topMesh.rotation.y = 0.04;
      topMesh.castShadow = true;
      topMesh.receiveShadow = true;
      zoneGroups[0].add(topMesh);
      topY = c.h * 2;
    }

    const bMesh = new THREE.Mesh(beaconGeo, beaconMat.clone());
    bMesh.position.set(c.x + c.w * 0.36, topY + 0.1, c.z + c.d * 0.36);
    zoneGroups[0].add(bMesh);
    beaconMeshes.push(bMesh);

    zoneObstacleSets[0].push({
      x: c.x, z: c.z, halfW: c.w * 0.5, halfD: c.d * 0.5,
      minX: c.x - c.w * 0.5, maxX: c.x + c.w * 0.5,
      minZ: c.z - c.d * 0.5, maxZ: c.z + c.d * 0.5,
      height: topY,
    });
  });

  // ZONE 1 Obstacles: Electromagnetic Reactor Pylons
  const pylonHullMat = new THREE.MeshStandardMaterial({ color: 0x162230, roughness: 0.3, metalness: 0.85 });
  const pylonGlowMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
  [
    [-14, -14], [14, -14], [-14, 14], [14, 14],
    [-25, 0], [25, 0], [0, -25], [0, 25],
  ].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.1, 6.2, 8), pylonHullMat);
    col.position.set(px, 3.1, pz);
    col.castShadow = true;
    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.16, 8, 16).rotateX(Math.PI / 2), pylonGlowMat);
    coreRing.position.set(px, 3.8, pz);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.3, 8), pylonGlowMat);
    cap.position.set(px, 6.2, pz);
    const baseRing = new THREE.Mesh(new THREE.RingGeometry(2.05, 2.25, 16).rotateX(-Math.PI / 2), pylonGlowMat);
    baseRing.position.set(px, 0.05, pz);
    zoneGroups[1].add(col, coreRing, cap, baseRing);
    zoneObstacleSets[1].push({
      x: px, z: pz, halfW: 2.0, halfD: 2.0,
      minX: px - 2.0, maxX: px + 2.0,
      minZ: pz - 2.0, maxZ: pz + 2.0,
      height: 6.2,
    });
  });

  // ZONE 2 Obstacles: Molten Forge Blast Walls & Furnaces
  const forgeMat = new THREE.MeshStandardMaterial({ color: 0x241715, roughness: 0.55, metalness: 0.72 });
  const lavaMat = new THREE.MeshBasicMaterial({ color: 0xff5500 });
  [
    { x: -16, z: 0, w: 2.4, d: 9.0 },
    { x: 16, z: 0, w: 2.4, d: 9.0 },
    { x: 0, z: -18, w: 9.0, d: 2.4 },
    { x: 0, z: 18, w: 9.0, d: 2.4 },
    { x: -24, z: -22, w: 4.5, d: 4.5 },
    { x: 24, z: -22, w: 4.5, d: 4.5 },
    { x: -24, z: 22, w: 4.5, d: 4.5 },
    { x: 24, z: 22, w: 4.5, d: 4.5 },
  ].forEach((fw) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(fw.w, 4.2, fw.d), forgeMat);
    wall.position.set(fw.x, 2.1, fw.z);
    wall.castShadow = true;
    const strip = new THREE.Mesh(new THREE.BoxGeometry(fw.w + 0.1, 0.35, fw.d + 0.1), lavaMat);
    strip.position.set(fw.x, 3.6, fw.z);
    const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(fw.w + 0.16, 0.06, fw.d + 0.16), lavaMat);
    baseTrim.position.set(fw.x, 0.04, fw.z);
    zoneGroups[2].add(wall, strip, baseTrim);
    zoneObstacleSets[2].push({
      x: fw.x, z: fw.z, halfW: fw.w * 0.5, halfD: fw.d * 0.5,
      minX: fw.x - fw.w * 0.5, maxX: fw.x + fw.w * 0.5,
      minZ: fw.z - fw.d * 0.5, maxZ: fw.z + fw.d * 0.5,
      height: 4.2,
    });
  });

  function syncActiveObstacles(zoneIdx) {
    obstacles.length = 0;
    zoneObstacleSets[zoneIdx].forEach((o) => obstacles.push(o));
  }
  syncActiveObstacles(0);

  // Arena Perimeter Hazard Beams
  const borderMat = new THREE.MeshBasicMaterial({
    color: 0xff284b,
    transparent: true,
    opacity: 0.45,
  });
  const borderLen = ARENA_HALF_SIZE * 2;
  const barHGeo = new THREE.BoxGeometry(borderLen, 0.12, 0.12);
  const barVGeo = new THREE.BoxGeometry(0.12, 0.12, borderLen);
  [
    [0, 0.35, -ARENA_HALF_SIZE, barHGeo],
    [0, 0.35, ARENA_HALF_SIZE, barHGeo],
    [-ARENA_HALF_SIZE, 0.35, 0, barVGeo],
    [ARENA_HALF_SIZE, 0.35, 0, barVGeo],
  ].forEach(([bx, by, bz, g]) => {
    const m = new THREE.Mesh(g, borderMat);
    m.position.set(bx, by, bz);
    scene.add(m);
  });

  // 4. Corner Gantry Towers & Rotating Volumetric Searchlights
  const towerMat = new THREE.MeshStandardMaterial({ color: 0x161c24, roughness: 0.5, metalness: 0.8 });
  const coneGeo = new THREE.ConeGeometry(8.5, 28, 20, 1, true);
  coneGeo.translate(0, -14, 0);
  coneGeo.rotateX(-Math.PI / 2);
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0x8ad8ff,
    transparent: true,
    opacity: 0.048,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const searchlights = [];
  const towerPositions = [
    [-35, -35],
    [35, -35],
    [-35, 35],
    [35, 35],
  ];

  towerPositions.forEach(([tx, tz], i) => {
    const mast = new THREE.Mesh(new THREE.BoxGeometry(1.1, 15, 1.1), towerMat);
    mast.position.set(tx, 7.5, tz);
    mast.castShadow = true;
    scene.add(mast);

    const headPivot = new THREE.Group();
    headPivot.position.set(tx, 14.5, tz);
    scene.add(headPivot);

    const spot = new THREE.SpotLight(i % 2 === 0 ? 0x9be2ff : 0xffcc88, 95, 68, Math.PI / 6.5, 0.55, 1.3);
    spot.position.set(0, 0, 0);
    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(0, -14.5, 18);
    headPivot.add(spot);
    headPivot.add(spotTarget);
    spot.target = spotTarget;

    const coneMatInst = coneMat.clone();
    const cone = new THREE.Mesh(coneGeo, coneMatInst);
    cone.lookAt(spotTarget.position);
    headPivot.add(cone);

    // Lamp bulb glow
    const bulbMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xb4eeff : 0xffd599 });
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 8, 8),
      bulbMat
    );
    headPivot.add(bulb);

    searchlights.push({
      pivot: headPivot,
      spot,
      coneMat: coneMatInst,
      bulbMat,
      origColor: i % 2 === 0 ? 0x9be2ff : 0xffcc88,
      baseAngle: Math.atan2(-tx, -tz),
      phase: i * 1.6,
      speed: 0.45 + i * 0.08,
    });
  });

  // 4.5 Inner Dock Lamp Posts (Casting warm sodium & cyan reflections across wet puddles)
  const dockLights = [
    { x: -10, z: -10, col: 0xffaa33 },
    { x: 11, z: -10, col: 0x00d8ff },
    { x: -11, z: 10, col: 0x00d8ff },
    { x: 10, z: 10, col: 0xffaa33 },
  ];
  dockLights.forEach((dl) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7.5, 8), towerMat);
    pole.position.set(dl.x, 3.75, dl.z);
    pole.castShadow = true;
    scene.add(pole);

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.2, 0.4),
      new THREE.MeshBasicMaterial({ color: dl.col })
    );
    head.position.set(dl.x, 7.45, dl.z);
    scene.add(head);

    const pLight = new THREE.PointLight(dl.col, 24, 24, 1.4);
    pLight.position.set(dl.x, 7.1, dl.z);
    scene.add(pLight);
  });

  // 4.6 Distant Harbor Gantry Crane Silhouettes beyond Arena Perimeter
  [
    { x: -52, z: -22, rot: 0.15 },
    { x: 54, z: 14, rot: -0.2 },
    { x: 0, z: -56, rot: 1.57 },
  ].forEach((cr) => {
    const crane = new THREE.Group();
    crane.position.set(cr.x, 0, cr.z);
    crane.rotation.y = cr.rot;
    const legA = new THREE.Mesh(new THREE.BoxGeometry(1.6, 26, 1.6), towerMat);
    legA.position.set(-6, 13, 0);
    const legB = new THREE.Mesh(new THREE.BoxGeometry(1.6, 26, 1.6), towerMat);
    legB.position.set(6, 13, 0);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(28, 1.8, 2.2), towerMat);
    boom.position.set(2, 25, 0);
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.set(14, 26.2, 0);
    crane.add(legA, legB, boom, beacon);
    scene.add(crane);
  });

  // 5. Dynamic PointLight Pool for zero-stutter illumination of explosions/beams
  const lightPool = [];
  for (let i = 0; i < 8; i++) {
    const pl = new THREE.PointLight(0x00f0ff, 0, 26, 1.6);
    pl.position.set(0, -50, 0);
    scene.add(pl);
    lightPool.push({ light: pl, life: 0, maxLife: 1, peakIntensity: 0 });
  }

  function spawnFlashLight(x, y, z, color, intensity, duration, distance = 26) {
    let slot = lightPool.find((l) => l.life <= 0);
    if (!slot) {
      slot = lightPool.reduce((a, b) => (a.life < b.life ? a : b));
    }
    slot.light.color.setHex(color);
    slot.light.distance = distance;
    slot.light.position.set(x, y, z);
    slot.light.intensity = intensity;
    slot.peakIntensity = intensity;
    slot.life = duration;
    slot.maxLife = duration;
  }

  // 6. GPU Rain Streaks
  const rain = createRainStreaks();
  scene.add(rain.lines);

  let lightningTimer = 7;
  let lightningVal = 0;
  let currentAlertWave = 1;
  let customArenaTheme = null;

  function setArenaTheme(theme) {
    customArenaTheme = theme || null;
  }

  function setZoneTheme(zoneIdx) {
    groundUniforms.uZone.value = zoneIdx;
    rain.uniforms.uMode.value = zoneIdx;
    zoneGroups.forEach((zg, idx) => {
      zg.visible = idx === zoneIdx;
    });
    syncActiveObstacles(zoneIdx);

    const fogHex = customArenaTheme?.fogColors?.[zoneIdx];
    const beamHex = customArenaTheme?.beamColors?.[zoneIdx];

    if (zoneIdx === 2) {
      currentAlertWave = 5;
      scene.fog.color.setHex(fogHex ?? 0x160708);
      searchlights.forEach((s) => {
        s.spot.color.setHex(beamHex ?? 0xff2244);
        s.coneMat.color.setHex(beamHex ?? 0xff3322);
        s.coneMat.opacity = 0.085;
        s.bulbMat.color.setHex(beamHex ?? 0xff2244);
      });
    } else if (zoneIdx === 1) {
      currentAlertWave = 3;
      scene.fog.color.setHex(fogHex ?? 0x05101d);
      searchlights.forEach((s) => {
        s.spot.color.setHex(beamHex ?? 0x00e5ff);
        s.coneMat.color.setHex(beamHex ?? 0x00e5ff);
        s.coneMat.opacity = 0.065;
        s.bulbMat.color.setHex(beamHex ?? 0x00f0ff);
      });
    } else {
      currentAlertWave = 1;
      scene.fog.color.setHex(fogHex ?? 0x080d14);
      searchlights.forEach((s) => {
        s.spot.color.setHex(beamHex ?? s.origColor);
        s.coneMat.color.setHex(beamHex ?? 0x8ad8ff);
        s.coneMat.opacity = 0.048;
        s.bulbMat.color.setHex(beamHex ?? s.origColor);
      });
    }
  }

  return {
    scene,
    obstacles,
    spawnFlashLight,
    setArenaTheme,
    setZoneTheme,
    setAlertLevel: setZoneTheme,
    update(dt, elapsed, focusPos) {
      groundUniforms.uTime.value = elapsed;
      rain.uniforms.uTime.value = elapsed;
      rain.uniforms.uCenter.value.copy(focusPos);

      // Animate rotating searchlight towers (faster during Red Alert Wave 3)
      const speedMult = currentAlertWave >= 3 ? 2.1 : 1.0;
      searchlights.forEach((s) => {
        s.pivot.rotation.y = s.baseAngle + Math.sin(elapsed * s.speed * speedMult + s.phase) * 0.65;
      });

      // Strobe container warning beacons
      beaconMeshes.forEach((b, idx) => {
        const pulse = Math.sin(elapsed * 4.5 + idx * 1.1) > 0.35 ? 3.5 : 0.2;
        b.material.emissiveIntensity = pulse;
      });

      // Occasional distant storm lightning
      lightningTimer -= dt;
      if (lightningTimer <= 0) {
        lightningVal = 2.6;
        lightningTimer = 8 + Math.random() * 14;
      }
      if (lightningVal > 0) {
        lightningVal = Math.max(0, lightningVal - dt * 9.5);
        lightningLight.intensity = lightningVal;
      }

      // Decay dynamic point light pool
      for (let i = 0; i < lightPool.length; i++) {
        const slot = lightPool[i];
        if (slot.life > 0) {
          slot.life -= dt;
          const ratio = Math.max(0, slot.life / slot.maxLife);
          slot.light.intensity = slot.peakIntensity * ratio;
          if (slot.life <= 0) slot.light.intensity = 0;
        }
      }
    },
  };
}

/**
 * Resolves circle-vs-AABB collision smoothly against containers & arena boundaries.
 */
export function resolveWorldCollision(pos, radius, obstacles) {
  const limit = ARENA_HALF_SIZE - radius;
  pos.x = Math.max(-limit, Math.min(limit, pos.x));
  pos.z = Math.max(-limit, Math.min(limit, pos.z));

  for (let i = 0; i < obstacles.length; i++) {
    const ob = obstacles[i];
    const cx = Math.max(ob.minX, Math.min(pos.x, ob.maxX));
    const cz = Math.max(ob.minZ, Math.min(pos.z, ob.maxZ));
    const dx = pos.x - cx;
    const dz = pos.z - cz;
    const distSq = dx * dx + dz * dz;
    if (distSq < radius * radius) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = radius - dist;
        pos.x += (dx / dist) * push;
        pos.z += (dz / dist) * push;
      } else {
        // Fallback push out along shallowest axis
        const penX = Math.min(Math.abs(pos.x - ob.minX), Math.abs(ob.maxX - pos.x));
        const penZ = Math.min(Math.abs(pos.z - ob.minZ), Math.abs(ob.maxZ - pos.z));
        if (penX < penZ) {
          pos.x = pos.x < ob.x ? ob.minX - radius : ob.maxX + radius;
        } else {
          pos.z = pos.z < ob.z ? ob.minZ - radius : ob.maxZ + radius;
        }
      }
    }
  }
}

export function pointHitsObstacle(x, z, obstacles) {
  if (Math.abs(x) > ARENA_HALF_SIZE || Math.abs(z) > ARENA_HALF_SIZE) return true;
  for (let i = 0; i < obstacles.length; i++) {
    const ob = obstacles[i];
    if (x >= ob.minX && x <= ob.maxX && z >= ob.minZ && z <= ob.maxZ) return true;
  }
  return false;
}
