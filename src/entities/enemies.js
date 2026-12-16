import * as THREE from 'three';
import { ARENA_HALF_SIZE, resolveWorldCollision } from '../engine/scene.js';
import { SKILL_BOOKS, getBossDisplayName, getMobTaunts } from '../data/gameData.js';
import { sfx } from '../audio/sfxSynth.js';
import {
  buildHoundGeometries,
  buildBomberGeometries,
  buildDroneGeometries,
  buildSniperGeometries,
  buildShieldGeometries,
  buildSplitterGeometries,
  buildSplitlingGeometries,
  buildOverseerGeometries,
  buildThiefGeometries,
} from './enemyGeometries.js';

function buildAlphaHoundMesh() {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x2a141c, roughness: 0.35, metalness: 0.75 });
  const spineMat = new THREE.MeshStandardMaterial({ color: 0xff1e44, emissive: 0xff1e44, emissiveIntensity: 3.2 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 2.3), hullMat);
  body.position.y = 1.1;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 1.05), hullMat);
  head.position.set(0, 1.4, 1.35);
  head.castShadow = true;
  group.add(head);

  const eye = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.16), spineMat);
  eye.position.set(0, 1.45, 1.88);
  group.add(eye);

  for (let i = -2; i <= 2; i++) {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 4), spineMat);
    sp.position.set(0, 1.78, i * 0.42);
    group.add(sp);
  }

  const lane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 17).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xff1e44, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
  );
  lane.position.set(0, 0.06, 8.5);
  lane.visible = false;
  group.add(lane);

  return { group, hullMat, lane };
}

function buildHiveCarrierMesh() {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x1d232c, roughness: 0.35, metalness: 0.85 });
  const glowMat = new THREE.MeshStandardMaterial({ color: 0xff9d00, emissive: 0xff8800, emissiveIntensity: 3.2 });

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.4, 1), hullMat);
  core.scale.set(1.2, 0.65, 1.2);
  core.castShadow = true;
  group.add(core);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.15, 8, 24).rotateX(Math.PI / 2), glowMat);
  group.add(ring);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.08, 12), glowMat);
    rotor.position.set(Math.cos(a) * 2.2, 0.25, Math.sin(a) * 2.2);
    group.add(rotor);
  }

  return { group, hullMat, ring };
}

function buildTitanMesh() {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x222a33, roughness: 0.42, metalness: 0.82 });
  const cautionMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.5, metalness: 0.5 });
  const coreMat = new THREE.MeshStandardMaterial({ color: 0xff3b00, emissive: 0xff2800, emissiveIntensity: 3.2 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.8, 0.95), hullMat);
  leftLeg.position.set(-0.9, 0.9, 0);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.8, 0.95), hullMat);
  rightLeg.position.set(0.9, 0.9, 0);
  rightLeg.castShadow = true;
  group.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.1, 1.9), hullMat);
  torso.position.y = 2.8;
  torso.castShadow = true;
  group.add(torso);

  [-1.5, 1.5].forEach((sx) => {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.0, 1.65), cautionMat);
    sh.position.set(sx, 3.35, 0);
    sh.castShadow = true;
    group.add(sh);
  });

  const furnace = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.85, 0.26), coreMat);
  furnace.position.set(0, 2.8, 0.96);
  group.add(furnace);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.24, 0.2), coreMat);
  visor.position.set(0, 3.9, 0.76);
  group.add(visor);

  const clampArm = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.2, 0.8), cautionMat);
  clampArm.position.set(-1.8, 2.1, 0.6);
  clampArm.castShadow = true;
  group.add(clampArm);

  // Sweeping Hyper-Cannon Beam attached to chest!
  const cannonGeo = new THREE.CylinderGeometry(0.45, 0.55, 26, 12).rotateX(Math.PI / 2);
  cannonGeo.translate(0, 0, 13);
  const cannonBeam = new THREE.Mesh(
    cannonGeo,
    new THREE.MeshBasicMaterial({ color: 0xff2244, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending })
  );
  cannonBeam.position.set(0, 2.4, 1.0);
  cannonBeam.visible = false;
  group.add(cannonBeam);

  // Cannon Telegraph Line
  const cannonTele = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 26).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xff1e44, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
  );
  cannonTele.position.set(0, 0.07, 13);
  cannonTele.visible = false;
  group.add(cannonTele);

  return { group, leftLeg, rightLeg, clampArm, hullMat, cannonBeam, cannonTele };
}

export function createEnemyManager(scene, particles, flashLightFn, onDamagePop, onKillEvent, onTauntPop = () => {}) {
  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();
  let tauntTimer = 2.0;

  // 1. Hound Pool (Bright Steel Mechanical Wolf + Crimson Fangs/Fins)
  const MAX_HOUNDS = 220;
  const { hullGeo: houndHullGeo, glowGeo: houndGlowGeo } = buildHoundGeometries();
  const houndHullMesh = new THREE.InstancedMesh(houndHullGeo, new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.5 }), MAX_HOUNDS);
  const houndGlowMesh = new THREE.InstancedMesh(houndGlowGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.25, 0.42) }), MAX_HOUNDS);
  houndHullMesh.castShadow = true;
  houndHullMesh.frustumCulled = false;
  houndGlowMesh.frustumCulled = false;
  scene.add(houndHullMesh, houndGlowMesh);

  // 2. Bomber Roller Pool (Glowing Bomb Core + Tilted Iron Wok/Pot!)
  const MAX_BOMBERS = 60;
  const { hullGeo: bomberHullGeo, glowGeo: bomberGlowGeo } = buildBomberGeometries();
  const bomberHullMesh = new THREE.InstancedMesh(bomberHullGeo, new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.65 }), MAX_BOMBERS);
  const bomberMesh = new THREE.InstancedMesh(bomberGlowGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }), MAX_BOMBERS);
  bomberHullMesh.frustumCulled = false;
  bomberMesh.frustumCulled = false;
  scene.add(bomberHullMesh, bomberMesh);

  // 3. Drone Pool (Bright White-Silver Quadcopter + Cyan/Amber Glowing Rotors)
  const MAX_DRONES = 70;
  const { hullGeo: droneHullGeo, glowGeo: droneGlowGeo } = buildDroneGeometries();
  const droneHullMesh = new THREE.InstancedMesh(droneHullGeo, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.45 }), MAX_DRONES);
  const droneGlowMesh = new THREE.InstancedMesh(droneGlowGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.65, 0.2) }), MAX_DRONES);
  droneHullMesh.castShadow = true;
  droneHullMesh.frustumCulled = false;
  droneGlowMesh.frustumCulled = false;
  scene.add(droneHullMesh, droneGlowMesh);

  // 4. Sniper Spider Pool (Bright Indigo-Steel 4-Legged Spider + Ruby Tri-Scope)
  const MAX_SNIPERS = 24;
  const { hullGeo: sniperHullGeo, glowGeo: sniperGlowGeo } = buildSniperGeometries();
  const sniperHullMesh = new THREE.InstancedMesh(sniperHullGeo, new THREE.MeshStandardMaterial({ color: 0x818cf8, roughness: 0.34, metalness: 0.55 }), MAX_SNIPERS);
  const sniperGlowMesh = new THREE.InstancedMesh(sniperGlowGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 0.14, 0.3) }), MAX_SNIPERS);
  sniperHullMesh.castShadow = true;
  sniperHullMesh.frustumCulled = false;
  sniperGlowMesh.frustumCulled = false;
  scene.add(sniperHullMesh, sniperGlowMesh);

  const sniperLasers = Array.from({ length: MAX_SNIPERS }, () => {
    const pts = [new THREE.Vector3(), new THREE.Vector3()];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: 0xff1e44, transparent: true, opacity: 0.78 });
    const line = new THREE.Line(geo, mat);
    line.visible = false;
    line.frustumCulled = false;
    scene.add(line);
    return { line, geo, mat };
  });

  // 5. Riot Shield Mech Pool (Cobalt Security Armor + Flashing Amber Siren + Wide Cyan Barrier)
  const MAX_SHIELDS = 30;
  const { hullGeo: shieldHullGeo, shieldGeo, badgeGeo: shieldBadgeGeo } = buildShieldGeometries();
  const shieldHullMesh = new THREE.InstancedMesh(shieldHullGeo, new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.32, metalness: 0.5 }), MAX_SHIELDS);
  const shieldBarrierMesh = new THREE.InstancedMesh(shieldGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.55, 3.6), transparent: true, opacity: 0.72 }), MAX_SHIELDS);
  const shieldBadgeMesh = new THREE.InstancedMesh(shieldBadgeGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.2, 0.25) }), MAX_SHIELDS);
  shieldHullMesh.castShadow = true;
  shieldHullMesh.frustumCulled = false;
  shieldBarrierMesh.frustumCulled = false;
  shieldBadgeMesh.frustumCulled = false;
  scene.add(shieldHullMesh, shieldBarrierMesh, shieldBadgeMesh);

  // 5.5 【新怪①】绿光分裂怪 & 分裂子体 (Twin-Core Emerald Scope-Creep Splitter + Fast Splitlings!)
  const MAX_SPLITTERS = 36;
  const { hullGeo: splitterHullGeo, glowGeo: splitterGlowGeo } = buildSplitterGeometries();
  const splitterHullMesh = new THREE.InstancedMesh(splitterHullGeo, new THREE.MeshStandardMaterial({ color: 0xa7f3d0, roughness: 0.28, metalness: 0.4 }), MAX_SPLITTERS);
  const splitterGlowMesh = new THREE.InstancedMesh(splitterGlowGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 3.2, 0.95) }), MAX_SPLITTERS);
  splitterHullMesh.castShadow = true;
  splitterHullMesh.frustumCulled = false;
  splitterGlowMesh.frustumCulled = false;
  scene.add(splitterHullMesh, splitterGlowMesh);

  const MAX_SPLITLINGS = 90;
  const { hullGeo: splitlingHullGeo, glowGeo: splitlingGlowGeo } = buildSplitlingGeometries();
  const splitlingHullMesh = new THREE.InstancedMesh(splitlingHullGeo, new THREE.MeshStandardMaterial({ color: 0x6ee7b7, roughness: 0.3, metalness: 0.4 }), MAX_SPLITLINGS);
  const splitlingGlowMesh = new THREE.InstancedMesh(splitlingGlowGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 3.0, 0.9) }), MAX_SPLITLINGS);
  splitlingHullMesh.frustumCulled = false;
  splitlingGlowMesh.frustumCulled = false;
  scene.add(splitlingHullMesh, splitlingGlowMesh);

  // 5.6 【新怪②】金紫大喇叭 · 画饼监工车 (Overseer Buffer Cart + 6.4m Rotating Buff Aura Ring!)
  const MAX_OVERSEERS = 16;
  const { hullGeo: overseerHullGeo, glowGeo: overseerGlowGeo } = buildOverseerGeometries();
  const overseerHullMesh = new THREE.InstancedMesh(overseerHullGeo, new THREE.MeshStandardMaterial({ color: 0xc084fc, roughness: 0.26, metalness: 0.6 }), MAX_OVERSEERS);
  const overseerGlowMesh = new THREE.InstancedMesh(overseerGlowGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.9, 1.85, 0.25) }), MAX_OVERSEERS);
  const overseerAuraGeo = new THREE.RingGeometry(6.15, 6.5, 44).rotateX(-Math.PI / 2);
  const overseerAuraMesh = new THREE.InstancedMesh(
    overseerAuraGeo,
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.6, 2.6), transparent: true, opacity: 0.55, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
    MAX_OVERSEERS
  );
  overseerHullMesh.castShadow = true;
  overseerHullMesh.frustumCulled = false;
  overseerGlowMesh.frustumCulled = false;
  overseerAuraMesh.frustumCulled = false;
  scene.add(overseerHullMesh, overseerGlowMesh, overseerAuraMesh);

  // 5.7 【新怪③】发光逃跑怪 · 年终奖小偷 (Golden Ingot Loot Thief!)
  const MAX_THIEFS = 8;
  const { hullGeo: thiefHullGeo, glowGeo: thiefGlowGeo } = buildThiefGeometries();
  const thiefHullMesh = new THREE.InstancedMesh(thiefHullGeo, new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.24, metalness: 0.6 }), MAX_THIEFS);
  const thiefGlowMesh = new THREE.InstancedMesh(thiefGlowGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.5, 0.22) }), MAX_THIEFS);
  thiefHullMesh.castShadow = true;
  thiefHullMesh.frustumCulled = false;
  thiefGlowMesh.frustumCulled = false;
  scene.add(thiefHullMesh, thiefGlowMesh);

  // 6. Telegraph Hazard Blasts
  const MAX_HAZARDS = 32;
  const hazardRingGeo = new THREE.RingGeometry(0.88, 1.0, 32).rotateX(-Math.PI / 2);
  const hazardFillGeo = new THREE.CircleGeometry(1.0, 32).rotateX(-Math.PI / 2);
  const hazards = Array.from({ length: MAX_HAZARDS }, () => {
    const g = new THREE.Group();
    const border = new THREE.Mesh(hazardRingGeo, new THREE.MeshBasicMaterial({ color: 0xff3b00, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
    const fill = new THREE.Mesh(hazardFillGeo, new THREE.MeshBasicMaterial({ color: 0xff2200, transparent: true, opacity: 0.24, side: THREE.DoubleSide }));
    fill.scale.setScalar(0.01);
    g.add(border, fill);
    g.visible = false;
    scene.add(g);
    return { active: false, group: g, fill, x: 0, z: 0, radius: 2.2, timer: 0, duration: 1.1, damage: 14 };
  });

  function spawnHazardBlast(x, z, radius, duration, damage) {
    const h = hazards.find((item) => !item.active);
    if (!h) return;
    h.active = true;
    h.x = x; h.z = z; h.radius = radius; h.timer = duration; h.duration = duration; h.damage = damage;
    h.group.position.set(x, 0.05, z);
    h.group.scale.setScalar(radius);
    h.fill.scale.setScalar(0.05);
    h.group.visible = true;
  }

  // 7. Boss Homing Missiles Pool (Dodgable glowing red-orange rockets!)
  const MAX_BOSS_MISSILES = 20;
  const bMissileGeo = new THREE.ConeGeometry(0.24, 0.95, 6).rotateX(Math.PI / 2);
  const bMissileMat = new THREE.MeshBasicMaterial({ color: 0xff3b00 });
  const bMissileMesh = new THREE.InstancedMesh(bMissileGeo, bMissileMat, MAX_BOSS_MISSILES);
  bMissileMesh.frustumCulled = false;
  scene.add(bMissileMesh);
  const bossMissiles = Array.from({ length: MAX_BOSS_MISSILES }, () => ({
    active: false, x: 0, y: 1.5, z: 0, vx: 0, vz: 0, speed: 12.5, life: 2.8, damage: 18,
  }));
  let bMissileCursor = 0;

  function spawnBossMissile(x, z, angle) {
    const m = bossMissiles[bMissileCursor];
    bMissileCursor = (bMissileCursor + 1) % MAX_BOSS_MISSILES;
    m.active = true;
    m.x = x; m.y = 2.2; m.z = z;
    m.speed = 13.5;
    m.vx = Math.sin(angle) * m.speed;
    m.vz = Math.cos(angle) * m.speed;
    m.life = 2.6;
    m.damage = 16;
  }

  // 7.5 High-Contrast Glowing Crimson Enemy Bullet Orbs (Bullet-Hell Dodging!)
  const MAX_ENEMY_ORBS = 120;
  const orbCoreGeo = new THREE.SphereGeometry(0.24, 10, 10);
  const orbCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const orbHaloGeo = new THREE.SphereGeometry(0.42, 10, 10);
  const orbHaloMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 0.15, 0.38), transparent: true, opacity: 0.72 });
  const orbCoreMesh = new THREE.InstancedMesh(orbCoreGeo, orbCoreMat, MAX_ENEMY_ORBS);
  const orbHaloMesh = new THREE.InstancedMesh(orbHaloGeo, orbHaloMat, MAX_ENEMY_ORBS);
  orbCoreMesh.frustumCulled = false;
  orbHaloMesh.frustumCulled = false;
  scene.add(orbHaloMesh, orbCoreMesh);

  const enemyOrbs = Array.from({ length: MAX_ENEMY_ORBS }, () => ({
    active: false, x: 0, z: 0, vx: 0, vz: 0, life: 0, damage: 12,
  }));
  let orbCursor = 0;

  function spawnEnemyOrb(x, z, angle, speed = 13.5, damage = 12) {
    const o = enemyOrbs[orbCursor];
    orbCursor = (orbCursor + 1) % MAX_ENEMY_ORBS;
    o.active = true;
    o.x = x; o.z = z;
    o.vx = Math.sin(angle) * speed;
    o.vz = Math.cos(angle) * speed;
    o.life = 3.6;
    o.damage = damage;
  }

  function spawnOrbRing(x, z, count, baseAngle, speed = 13.5, damage = 14) {
    for (let i = 0; i < count; i++) {
      spawnEnemyOrb(x, z, baseAngle + (i / count) * Math.PI * 2, speed, damage);
    }
  }

  // 8. Boss Entrance Visuals (Drop-Pod / Subterranean Drill)
  const entranceGroup = new THREE.Group();
  entranceGroup.visible = false;
  const dropPodMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 1.8, 4.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.35 })
  );
  const dropPodRing = new THREE.Mesh(
    new THREE.RingGeometry(4.2, 4.7, 36).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xff1e44, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
  );
  dropPodRing.position.y = 0.08;
  entranceGroup.add(dropPodMesh, dropPodRing);
  scene.add(entranceGroup);

  const pendingBossEntrance = {
    active: false,
    type: null,
    mode: 'POD', // 'POD' | 'DRILL'
    x: 0, z: 0,
    timer: 0,
    duration: 1.4,
  };

  // State Arrays
  const hounds = Array.from({ length: MAX_HOUNDS }, (_, i) => ({
    id: `h_${i}`, type: 'hound', active: false, x: 0, z: 0, vx: 0, vz: 0, angle: 0,
    hp: 40, maxHp: 40, speed: 6.4, radius: 0.65, flash: 0, phase: Math.random() * 6.28,
  }));

  const bombers = Array.from({ length: MAX_BOMBERS }, (_, i) => ({
    id: `b_${i}`, type: 'bomber', active: false, x: 0, z: 0, vx: 0, vz: 0, angle: 0,
    hp: 26, maxHp: 26, speed: 7.4, radius: 0.62, flash: 0, phase: Math.random() * 6.28,
  }));

  const drones = Array.from({ length: MAX_DRONES }, (_, i) => ({
    id: `d_${i}`, type: 'drone', active: false, x: 0, y: 2.8, z: 0, vx: 0, vz: 0, angle: 0,
    hp: 65, maxHp: 65, speed: 5.2, radius: 0.85, flash: 0, attackTimer: 2.5, phase: Math.random() * 6.28,
  }));

  const snipers = Array.from({ length: MAX_SNIPERS }, (_, i) => ({
    id: `s_${i}`, type: 'sniper', active: false, x: 0, z: 0, vx: 0, vz: 0, angle: 0,
    hp: 60, maxHp: 60, speed: 4.5, radius: 0.8, flash: 0, aimTimer: 0, cooldown: 2.0, lockX: 0, lockZ: 0,
  }));

  const shields = Array.from({ length: MAX_SHIELDS }, (_, i) => ({
    id: `sh_${i}`, type: 'shield', active: false, x: 0, z: 0, vx: 0, vz: 0, angle: 0,
    hp: 150, maxHp: 150, speed: 3.8, radius: 1.0, flash: 0,
  }));

  const splitters = Array.from({ length: MAX_SPLITTERS }, (_, i) => ({
    id: `sp_${i}`, type: 'splitter', active: false, x: 0, z: 0, vx: 0, vz: 0, angle: 0,
    hp: 72, maxHp: 72, speed: 4.8, radius: 0.9, flash: 0, phase: Math.random() * 6.28,
  }));

  const splitlings = Array.from({ length: MAX_SPLITLINGS }, (_, i) => ({
    id: `sl_${i}`, type: 'splitling', active: false, x: 0, z: 0, vx: 0, vz: 0, angle: 0,
    hp: 22, maxHp: 22, speed: 8.6, radius: 0.55, flash: 0, phase: Math.random() * 6.28,
  }));

  const overseers = Array.from({ length: MAX_OVERSEERS }, (_, i) => ({
    id: `ov_${i}`, type: 'overseer', active: false, x: 0, z: 0, vx: 0, vz: 0, angle: 0,
    hp: 135, maxHp: 135, speed: 4.4, radius: 1.15, flash: 0, phase: Math.random() * 6.28,
  }));

  const thiefs = Array.from({ length: MAX_THIEFS }, (_, i) => ({
    id: `th_${i}`, type: 'thief', active: false, x: 0, z: 0, vx: 0, vz: 0, angle: 0,
    hp: 120, maxHp: 120, speed: 10.6, radius: 0.85, flash: 0, life: 17.0, phase: Math.random() * 6.28,
  }));

  // Boss Objects
  const alphaVis = buildAlphaHoundMesh();
  alphaVis.group.visible = false;
  scene.add(alphaVis.group);
  const alphaBoss = {
    id: 'alpha_boss', type: 'alpha_boss',
    get name() { return getBossDisplayName('alpha_boss'); },
    active: false, x: 0, z: -20, angle: 0, hp: 1150, maxHp: 1150, speed: 7.0, radius: 1.45, flash: 0,
    state: 'CHASE', stateTimer: 2.2, chargeDirX: 0, chargeDirZ: 1,
  };

  const hiveVis = buildHiveCarrierMesh();
  hiveVis.group.visible = false;
  scene.add(hiveVis.group);
  const hiveBoss = {
    id: 'hive_boss', type: 'hive_boss',
    get name() { return getBossDisplayName('hive_boss'); },
    active: false, x: 0, z: -20, angle: 0, hp: 2100, maxHp: 2100, speed: 4.1, radius: 2.1, flash: 0,
    attackTimer: 2.2, missileTimer: 4.0,
  };

  const titanVisual = buildTitanMesh();
  titanVisual.group.visible = false;
  scene.add(titanVisual.group);
  const boss = {
    id: 'titan_boss', type: 'boss',
    get name() { return getBossDisplayName('titan_boss'); },
    active: false, x: 0, z: -22, angle: 0, hp: 5200, maxHp: 5200, speed: 3.4, radius: 2.2, flash: 0,
    walkPhase: 0, cannonState: 'IDLE', cannonTimer: 3.5, sweepAngle: 0, missileTimer: 5.0,
  };

  // Init hidden matrices
  dummy.scale.set(0, 0, 0);
  dummy.updateMatrix();
  for (let i = 0; i < MAX_HOUNDS; i++) { houndHullMesh.setMatrixAt(i, dummy.matrix); houndGlowMesh.setMatrixAt(i, dummy.matrix); houndHullMesh.setColorAt(i, tmpColor.setHex(0xffffff)); }
  for (let i = 0; i < MAX_BOMBERS; i++) { bomberHullMesh.setMatrixAt(i, dummy.matrix); bomberMesh.setMatrixAt(i, dummy.matrix); bomberMesh.setColorAt(i, tmpColor.setHex(0xff3300)); }
  for (let i = 0; i < MAX_DRONES; i++) { droneHullMesh.setMatrixAt(i, dummy.matrix); droneGlowMesh.setMatrixAt(i, dummy.matrix); droneHullMesh.setColorAt(i, tmpColor.setHex(0xffffff)); }
  for (let i = 0; i < MAX_SNIPERS; i++) { sniperHullMesh.setMatrixAt(i, dummy.matrix); sniperGlowMesh.setMatrixAt(i, dummy.matrix); sniperHullMesh.setColorAt(i, tmpColor.setHex(0xffffff)); }
  for (let i = 0; i < MAX_SHIELDS; i++) { shieldHullMesh.setMatrixAt(i, dummy.matrix); shieldBarrierMesh.setMatrixAt(i, dummy.matrix); shieldBadgeMesh.setMatrixAt(i, dummy.matrix); shieldHullMesh.setColorAt(i, tmpColor.setHex(0xffffff)); }
  for (let i = 0; i < MAX_SPLITTERS; i++) { splitterHullMesh.setMatrixAt(i, dummy.matrix); splitterGlowMesh.setMatrixAt(i, dummy.matrix); splitterHullMesh.setColorAt(i, tmpColor.setHex(0xffffff)); }
  for (let i = 0; i < MAX_SPLITLINGS; i++) { splitlingHullMesh.setMatrixAt(i, dummy.matrix); splitlingGlowMesh.setMatrixAt(i, dummy.matrix); splitlingHullMesh.setColorAt(i, tmpColor.setHex(0xffffff)); }
  for (let i = 0; i < MAX_OVERSEERS; i++) { overseerHullMesh.setMatrixAt(i, dummy.matrix); overseerGlowMesh.setMatrixAt(i, dummy.matrix); overseerAuraMesh.setMatrixAt(i, dummy.matrix); overseerHullMesh.setColorAt(i, tmpColor.setHex(0xffffff)); }
  for (let i = 0; i < MAX_THIEFS; i++) { thiefHullMesh.setMatrixAt(i, dummy.matrix); thiefGlowMesh.setMatrixAt(i, dummy.matrix); thiefHullMesh.setColorAt(i, tmpColor.setHex(0xffffff)); }
  for (let i = 0; i < MAX_BOSS_MISSILES; i++) bMissileMesh.setMatrixAt(i, dummy.matrix);
  for (let i = 0; i < MAX_ENEMY_ORBS; i++) { orbCoreMesh.setMatrixAt(i, dummy.matrix); orbHaloMesh.setMatrixAt(i, dummy.matrix); }

  function spawnEnemyByType(type, x, z, hpScale = 1, speedScale = 1) {
    if (type === 'hound') {
      const h = hounds.find((o) => !o.active);
      if (!h) return;
      h.active = true; h.x = x; h.z = z; h.vx = 0; h.vz = 0;
      h.maxHp = Math.round(40 * hpScale); h.hp = h.maxHp; h.speed = (5.8 + Math.random() * 1.4) * speedScale; h.flash = 0;
    } else if (type === 'bomber') {
      const b = bombers.find((o) => !o.active);
      if (!b) return;
      b.active = true; b.x = x; b.z = z; b.vx = 0; b.vz = 0;
      b.maxHp = Math.round(24 * hpScale); b.hp = b.maxHp; b.speed = 7.2 * speedScale; b.flash = 0;
    } else if (type === 'drone') {
      const d = drones.find((o) => !o.active);
      if (!d) return;
      d.active = true; d.x = x; d.y = 2.8; d.z = z; d.vx = 0; d.vz = 0;
      d.maxHp = Math.round(64 * hpScale); d.hp = d.maxHp; d.flash = 0; d.attackTimer = 1.8 + Math.random() * 1.5;
    } else if (type === 'sniper') {
      const s = snipers.find((o) => !o.active);
      if (!s) return;
      s.active = true; s.x = x; s.z = z; s.vx = 0; s.vz = 0;
      s.maxHp = Math.round(58 * hpScale); s.hp = s.maxHp; s.flash = 0; s.aimTimer = 0; s.cooldown = 1.6;
    } else if (type === 'shield') {
      const sh = shields.find((o) => !o.active);
      if (!sh) return;
      sh.active = true; sh.x = x; sh.z = z; sh.vx = 0; sh.vz = 0;
      sh.maxHp = Math.round(145 * hpScale); sh.hp = sh.maxHp; sh.flash = 0;
    } else if (type === 'splitter') {
      const sp = splitters.find((o) => !o.active);
      if (!sp) return;
      sp.active = true; sp.x = x; sp.z = z; sp.vx = 0; sp.vz = 0;
      sp.maxHp = Math.round(74 * hpScale); sp.hp = sp.maxHp; sp.speed = 4.9 * speedScale; sp.flash = 0;
    } else if (type === 'splitling') {
      const sl = splitlings.find((o) => !o.active);
      if (!sl) return;
      sl.active = true; sl.x = x; sl.z = z; sl.vx = 0; sl.vz = 0;
      sl.maxHp = Math.round(22 * hpScale); sl.hp = sl.maxHp; sl.speed = 8.4 * speedScale; sl.flash = 0;
    } else if (type === 'overseer') {
      const ov = overseers.find((o) => !o.active);
      if (!ov) return;
      ov.active = true; ov.x = x; ov.z = z; ov.vx = 0; ov.vz = 0;
      ov.maxHp = Math.round(130 * hpScale); ov.hp = ov.maxHp; ov.speed = 4.3 * speedScale; ov.flash = 0;
    } else if (type === 'thief') {
      const th = thiefs.find((o) => !o.active);
      if (!th) return;
      th.active = true; th.x = x; th.z = z; th.vx = 0; th.vz = 0;
      th.maxHp = Math.round(115 * hpScale); th.hp = th.maxHp; th.speed = 10.4 * Math.min(1.2, speedScale); th.life = 17.5; th.flash = 0;
    }
  }

  function spawnBossWithEntrance(type, px, pz) {
    const ang = Math.random() * Math.PI * 2;
    const tx = THREE.MathUtils.clamp(px + Math.cos(ang) * 14, -ARENA_HALF_SIZE + 4, ARENA_HALF_SIZE - 4);
    const tz = THREE.MathUtils.clamp(pz + Math.sin(ang) * 14, -ARENA_HALF_SIZE + 4, ARENA_HALF_SIZE - 4);
    pendingBossEntrance.active = true;
    pendingBossEntrance.type = type;
    pendingBossEntrance.mode = type === 'hive' ? 'DRILL' : 'POD';
    pendingBossEntrance.x = tx;
    pendingBossEntrance.z = tz;
    pendingBossEntrance.timer = 1.35;
    pendingBossEntrance.duration = 1.35;

    entranceGroup.position.set(tx, 0, tz);
    dropPodMesh.position.y = type === 'hive' ? -2.5 : 42;
    entranceGroup.visible = true;
    sfx.playRedAlert();
  }

  function finishBossEntrance() {
    const { type, x, z } = pendingBossEntrance;
    pendingBossEntrance.active = false;
    entranceGroup.visible = false;

    sfx.playDropPodSlam();
    flashLightFn(x, 4, z, 0xff2244, 65, 1.0, 38);
    particles.spawnRing(x, z, 10.5, 0xff1e44, 0.65);
    particles.spawnBurst(x, 1.5, z, 0xff5500, 36, 20, 1.4);
    particles.spawnDebris(x, 1.2, z, 18, 16);

    if (type === 'alpha') {
      alphaBoss.active = true; alphaBoss.x = x; alphaBoss.z = z; alphaBoss.hp = alphaBoss.maxHp;
      alphaBoss.state = 'CHASE'; alphaBoss.stateTimer = 2.6;
      alphaVis.lane.visible = false;
      alphaVis.group.position.set(x, 0, z); alphaVis.group.visible = true;
    } else if (type === 'hive') {
      hiveBoss.active = true; hiveBoss.x = x; hiveBoss.z = z; hiveBoss.hp = hiveBoss.maxHp;
      hiveBoss.attackTimer = 2.0; hiveBoss.missileTimer = 3.2;
      hiveVis.group.position.set(x, 3.2, z); hiveVis.group.visible = true;
    } else if (type === 'titan') {
      boss.active = true; boss.x = x; boss.z = z; boss.hp = boss.maxHp;
      boss.cannonState = 'IDLE'; boss.cannonTimer = 3.0; boss.missileTimer = 4.2;
      titanVisual.cannonBeam.visible = false; titanVisual.cannonTele.visible = false;
      titanVisual.group.position.set(x, 0, z); titanVisual.group.visible = true;
    }
  }

  function dropRandomSkillBook(x, z) {
    const book = SKILL_BOOKS[Math.floor(Math.random() * SKILL_BOOKS.length)];
    particles.spawnSkillBook(x, z, book);
  }

  function killEnemy(e, idx, isStratagem = false) {
    e.active = false;
    if (e.type === 'hound') {
      dummy.scale.set(0, 0, 0); dummy.updateMatrix();
      houndHullMesh.setMatrixAt(idx, dummy.matrix); houndGlowMesh.setMatrixAt(idx, dummy.matrix);
      particles.spawnBurst(e.x, 0.55, e.z, isStratagem ? 0x00f0ff : 0xff6600, 9, 10, 0.8);
      particles.spawnDebris(e.x, 0.4, e.z, 3, 7);
      particles.spawnShard(e.x, e.z, 2, isStratagem);
    } else if (e.type === 'bomber') {
      dummy.scale.set(0, 0, 0); dummy.updateMatrix();
      bomberHullMesh.setMatrixAt(idx, dummy.matrix); bomberMesh.setMatrixAt(idx, dummy.matrix);
      particles.spawnRing(e.x, e.z, 4.6, 0xff5500, 0.35);
      particles.spawnBurst(e.x, 0.8, e.z, 0xff4400, 18, 14, 1.1);
      flashLightFn(e.x, 1.6, e.z, 0xff4400, 22, 0.25, 16);
      sfx.playGravitonExplosion(0.55);
      particles.spawnShard(e.x, e.z, 3, true);
      setTimeout(() => damageInRadius(e.x, e.z, 4.6, 58, 12, true), 0);
    } else if (e.type === 'drone') {
      dummy.scale.set(0, 0, 0); dummy.updateMatrix();
      droneHullMesh.setMatrixAt(idx, dummy.matrix); droneGlowMesh.setMatrixAt(idx, dummy.matrix);
      particles.spawnBurst(e.x, 2.5, e.z, 0xffaa00, 14, 12, 1.0);
      particles.spawnShard(e.x, e.z, 3, true);
    } else if (e.type === 'sniper') {
      dummy.scale.set(0, 0, 0); dummy.updateMatrix();
      sniperHullMesh.setMatrixAt(idx, dummy.matrix); sniperGlowMesh.setMatrixAt(idx, dummy.matrix);
      sniperLasers[idx].line.visible = false;
      particles.spawnBurst(e.x, 0.9, e.z, 0xff1e44, 16, 13, 1.0);
      particles.spawnShard(e.x, e.z, 4, true);
      if (Math.random() < 0.34) dropRandomSkillBook(e.x, e.z);
    } else if (e.type === 'shield') {
      dummy.scale.set(0, 0, 0); dummy.updateMatrix();
      shieldHullMesh.setMatrixAt(idx, dummy.matrix); shieldBarrierMesh.setMatrixAt(idx, dummy.matrix); shieldBadgeMesh.setMatrixAt(idx, dummy.matrix);
      particles.spawnBurst(e.x, 1.2, e.z, 0x3b82f6, 18, 14, 1.15);
      particles.spawnDebris(e.x, 1.0, e.z, 7, 10);
      particles.spawnShard(e.x, e.z, 5, true);
      if (Math.random() < 0.38) dropRandomSkillBook(e.x, e.z);
    } else if (e.type === 'splitter') {
      dummy.scale.set(0, 0, 0); dummy.updateMatrix();
      splitterHullMesh.setMatrixAt(idx, dummy.matrix); splitterGlowMesh.setMatrixAt(idx, dummy.matrix);
      particles.spawnRing(e.x, e.z, 3.2, 0x34d399, 0.32);
      particles.spawnBurst(e.x, 0.8, e.z, 0x34d399, 16, 12, 1.0);
      particles.spawnShard(e.x, e.z, 3, false);
      // Split into 2 agile splitling copies kicking outward!
      [-1, 1].forEach((side) => {
        const ang = e.angle + side * 1.4;
        const nx = THREE.MathUtils.clamp(e.x + Math.sin(ang) * 1.1, -ARENA_HALF_SIZE + 1.5, ARENA_HALF_SIZE - 1.5);
        const nz = THREE.MathUtils.clamp(e.z + Math.cos(ang) * 1.1, -ARENA_HALF_SIZE + 1.5, ARENA_HALF_SIZE - 1.5);
        const sl = splitlings.find((o) => !o.active);
        if (sl) {
          sl.active = true; sl.x = nx; sl.z = nz; sl.vx = Math.sin(ang) * 12; sl.vz = Math.cos(ang) * 12;
          sl.maxHp = Math.max(16, Math.round(e.maxHp * 0.32)); sl.hp = sl.maxHp; sl.speed = 8.4; sl.flash = 0;
        }
      });
    } else if (e.type === 'splitling') {
      dummy.scale.set(0, 0, 0); dummy.updateMatrix();
      splitlingHullMesh.setMatrixAt(idx, dummy.matrix); splitlingGlowMesh.setMatrixAt(idx, dummy.matrix);
      particles.spawnBurst(e.x, 0.5, e.z, 0x6ee7b7, 8, 9, 0.75);
      particles.spawnShard(e.x, e.z, 2, isStratagem);
    } else if (e.type === 'overseer') {
      dummy.scale.set(0, 0, 0); dummy.updateMatrix();
      overseerHullMesh.setMatrixAt(idx, dummy.matrix); overseerGlowMesh.setMatrixAt(idx, dummy.matrix); overseerAuraMesh.setMatrixAt(idx, dummy.matrix);
      particles.spawnRing(e.x, e.z, 6.5, 0xc084fc, 0.45);
      particles.spawnBurst(e.x, 1.3, e.z, 0xfbbf24, 24, 15, 1.25);
      particles.spawnShard(e.x, e.z, 5, true);
      particles.spawnShard(e.x + 0.6, e.z - 0.5, 4, true);
      if (Math.random() < 0.35) dropRandomSkillBook(e.x, e.z);
    } else if (e.type === 'thief') {
      dummy.scale.set(0, 0, 0); dummy.updateMatrix();
      thiefHullMesh.setMatrixAt(idx, dummy.matrix); thiefGlowMesh.setMatrixAt(idx, dummy.matrix);
      particles.spawnRing(e.x, e.z, 5.2, 0xffd700, 0.45);
      particles.spawnBurst(e.x, 1.1, e.z, 0xffd700, 34, 18, 1.35);
      flashLightFn(e.x, 2.5, e.z, 0xffd700, 36, 0.35, 22);
      for (let s = 0; s < 10; s++) {
        particles.spawnShard(e.x + (Math.random() - 0.5) * 3.5, e.z + (Math.random() - 0.5) * 3.5, 4, true);
      }
      dropRandomSkillBook(e.x, e.z);
      sfx.playSkillBook();
    } else if (e.type === 'alpha_boss' || e.type === 'hive_boss') {
      if (e.type === 'alpha_boss') alphaVis.group.visible = false;
      else hiveVis.group.visible = false;
      particles.spawnRing(e.x, e.z, 10, 0xff9d00, 0.7);
      particles.spawnBurst(e.x, 1.8, e.z, 0xff5500, 40, 20, 1.5);
      for (let s = 0; s < 6; s++) particles.spawnShard(e.x + (Math.random() - 0.5) * 4, e.z + (Math.random() - 0.5) * 4, 4, true);
      dropRandomSkillBook(e.x, e.z);
      sfx.playGravitonExplosion(1.2);
    } else if (e.type === 'boss') {
      titanVisual.group.visible = false;
      particles.spawnRing(e.x, e.z, 14, 0xff9d00, 0.85);
      particles.spawnBurst(e.x, 2.2, e.z, 0xff7700, 55, 22, 1.8);
      particles.spawnDebris(e.x, 2.0, e.z, 26, 18);
      flashLightFn(e.x, 4.0, e.z, 0xff8800, 65, 0.9, 45);
      sfx.playGravitonExplosion(1.6);
    }

    sfx.playHitTick(true);
    onKillEvent(e.type, isStratagem);
  }

  function applyDamage(e, idx, amount, kx = 0, kz = 0, isStratagem = false, isCrit = false) {
    if (!e.active) return;
    e.hp -= amount;
    e.flash = 0.08;
    if (e.type === 'hound' || e.type === 'bomber' || e.type === 'drone' || e.type === 'splitter' || e.type === 'splitling' || e.type === 'thief') {
      e.vx += kx; e.vz += kz;
    }
    const popY = e.type === 'drone' || e.type === 'hive_boss' ? 2.8 : e.type === 'boss' ? 4.2 : 1.1;
    onDamagePop(e.x, popY, e.z, Math.round(amount), isStratagem || isCrit);

    if (e.hp <= 0) killEnemy(e, idx, isStratagem);
    else sfx.playHitTick(false);
  }

  function getAllActiveTargets() {
    const list = [];
    hounds.forEach((h, i) => h.active && list.push({ e: h, idx: i }));
    bombers.forEach((b, i) => b.active && list.push({ e: b, idx: i }));
    drones.forEach((d, i) => d.active && list.push({ e: d, idx: i }));
    snipers.forEach((s, i) => s.active && list.push({ e: s, idx: i }));
    shields.forEach((sh, i) => sh.active && list.push({ e: sh, idx: i }));
    splitters.forEach((sp, i) => sp.active && list.push({ e: sp, idx: i }));
    splitlings.forEach((sl, i) => sl.active && list.push({ e: sl, idx: i }));
    overseers.forEach((ov, i) => ov.active && list.push({ e: ov, idx: i }));
    thiefs.forEach((th, i) => th.active && list.push({ e: th, idx: i }));
    [alphaBoss, hiveBoss, boss].forEach((b) => b.active && list.push({ e: b, idx: 0 }));
    return list;
  }

  function findNearestEnemy(px, pz, maxRange = 30) {
    let best = null;
    let bestD2 = maxRange * maxRange;
    const all = getAllActiveTargets();
    for (let i = 0; i < all.length; i++) {
      const { e } = all[i];
      const d2 = (e.x - px) ** 2 + (e.z - pz) ** 2;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = e;
      }
    }
    return best;
  }

  function findBestClusterTarget(px, pz) {
    const activeBoss = getActiveBossInfo();
    if (activeBoss) return new THREE.Vector3(activeBoss.x, 0, activeBoss.z);
    const all = getAllActiveTargets();
    if (all.length === 0) return new THREE.Vector3(px, 0, pz - 6);
    let best = all[0].e;
    let bestScore = -1;
    for (let i = 0; i < Math.min(all.length, 40); i++) {
      const a = all[i].e;
      if ((a.x - px) ** 2 + (a.z - pz) ** 2 > 576) continue;
      let neighbors = 0;
      for (let j = 0; j < Math.min(all.length, 40); j++) {
        const b = all[j].e;
        if ((a.x - b.x) ** 2 + (a.z - b.z) ** 2 < 49) neighbors++;
      }
      if (neighbors > bestScore) {
        bestScore = neighbors;
        best = a;
      }
    }
    return new THREE.Vector3(best.x, 0, best.z);
  }

  function damageInRadius(cx, cz, radius, damage, knockback = 0, isStratagem = false) {
    let hitCount = 0;
    const r2 = radius * radius;
    const all = getAllActiveTargets();
    for (let i = 0; i < all.length; i++) {
      const { e, idx } = all[i];
      const dx = e.x - cx;
      const dz = e.z - cz;
      const effR = radius + (e.radius > 1.2 ? e.radius : 0);
      if (dx * dx + dz * dz <= effR * effR) {
        const d = Math.hypot(dx, dz) || 0.1;
        applyDamage(e, idx, damage, (dx / d) * knockback, (dz / d) * knockback, isStratagem);
        hitCount++;
      }
    }
    return hitCount;
  }

  function damageLineRay(sx, sz, dirX, dirZ, length, width, damage, isCrit = false) {
    const all = getAllActiveTargets();
    for (let i = 0; i < all.length; i++) {
      const { e, idx } = all[i];
      const ex = e.x - sx;
      const ez = e.z - sz;
      const proj = ex * dirX + ez * dirZ;
      if (proj < -0.5 || proj > length) continue;
      const perp = Math.abs(ex * dirZ - ez * dirX);
      if (perp <= width + e.radius) {
        particles.spawnBurst(e.x, 1.0, e.z, 0x38bdf8, 6, 8, 0.7);
        applyDamage(e, idx, damage, 0, 0, false, isCrit);
      }
    }
  }

  function triggerChainLightning(fromX, fromY, fromZ, damage, maxJumps, spawnArcFn, excludeId) {
    if (maxJumps <= 0) return;
    let curX = fromX; let curY = fromY; let curZ = fromZ;
    const hitSet = new Set([excludeId]);
    let jumped = false;
    const all = getAllActiveTargets();

    for (let step = 0; step < maxJumps; step++) {
      let best = null; let bestIdx = -1; let bestD2 = 81;
      for (let i = 0; i < all.length; i++) {
        const { e, idx } = all[i];
        if (!e.active || hitSet.has(e.id)) continue;
        const d2 = (e.x - curX) ** 2 + (e.z - curZ) ** 2;
        if (d2 < bestD2) { bestD2 = d2; best = e; bestIdx = idx; }
      }
      if (!best) break;
      hitSet.add(best.id);
      const ty = best.type === 'drone' || best.type === 'hive_boss' ? 2.6 : 0.85;
      if (spawnArcFn) spawnArcFn(curX, curY, curZ, best.x, ty, best.z);
      particles.spawnBurst(best.x, ty, best.z, 0x55ffff, 6, 8, 0.65);
      applyDamage(best, bestIdx, damage * 0.85, 0, 0, true);
      curX = best.x; curY = ty; curZ = best.z;
      jumped = true;
    }
    if (jumped) sfx.playZap();
  }

  function getActiveBossInfo() {
    if (boss.active) return boss;
    if (hiveBoss.active) return hiveBoss;
    if (alphaBoss.active) return alphaBoss;
    return null;
  }

  function hasActiveBoss() {
    return pendingBossEntrance.active || alphaBoss.active || hiveBoss.active || boss.active;
  }

  return {
    hounds, bombers, drones, snipers, shields,
    splitters, splitlings, overseers, thiefs,
    alphaBoss, hiveBoss, boss,
    getActiveBossInfo,
    hasActiveBoss,
    getAllActiveTargets,
    findNearestEnemy,
    findBestClusterTarget,
    spawnEnemyByType,
    spawnBossWithEntrance,
    damageInRadius,
    damageLineRay,
    triggerChainLightning,
    damageSingleTarget(target, dmg, isCrit = false) {
      const idx = Number(target.id.split('_')[1]) || 0;
      applyDamage(target, idx, dmg, 0, 0, false, isCrit);
    },
    sliceWithSaw(wx, wz, radius, damage, cooldownMap) {
      let hits = 0;
      const all = getAllActiveTargets();
      for (let i = 0; i < all.length; i++) {
        const { e, idx } = all[i];
        if (cooldownMap.has(e.id)) continue;
        const r = radius + e.radius * 0.6;
        if ((e.x - wx) ** 2 + (e.z - wz) ** 2 <= r * r) {
          cooldownMap.set(e.id, 0.24);
          applyDamage(e, idx, damage, (e.x - wx) * 4, (e.z - wz) * 4, false);
          hits++;
        }
      }
      return hits;
    },
    applyGravityPull(cx, cz, radius, pullForce, dt) {
      const r2 = radius * radius;
      let pulled = 0;
      const pullArr = [...hounds, ...bombers, ...drones, ...snipers, ...shields, ...splitters, ...splitlings, ...overseers, ...thiefs];
      for (let i = 0; i < pullArr.length; i++) {
        const e = pullArr[i];
        if (!e.active) continue;
        const dx = cx - e.x; const dz = cz - e.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < r2 && d2 > 0.35) {
          const d = Math.sqrt(d2);
          const nx = dx / d; const nz = dz / d;
          e.x += (nx * pullForce - nz * pullForce * 0.45) * dt;
          e.z += (nz * pullForce + nx * pullForce * 0.45) * dt;
          pulled++;
        }
      }
      return pulled;
    },
    checkBulletHit(b, bonusChainArcs, spawnArcFn) {
      const all = getAllActiveTargets();
      for (let i = 0; i < all.length; i++) {
        const { e, idx } = all[i];
        if (!e.active || b.hitIds.has(e.id)) continue;
        const hitR = e.radius + 0.22;
        if ((b.x - e.x) ** 2 + (b.z - e.z) ** 2 < hitR * hitR) {
          b.hitIds.add(e.id);
          let dmg = b.damage;
          // Riot Shield front damage reduction!
          if (e.type === 'shield') {
            const bLen = Math.hypot(b.vx, b.vz) || 1;
            const dot = (b.vx / bLen) * Math.sin(e.angle) + (b.vz / bLen) * Math.cos(e.angle);
            if (dot < -0.25) {
              dmg *= 0.45; // Hitting front shield!
              particles.spawnBurst(b.x, 1.1, b.z, 0x3b82f6, 5, 7, 0.55);
            }
          }
          particles.spawnBurst(b.x, 0.9, b.z, 0x00f0ff, 4, 7, 0.55);
          applyDamage(e, idx, dmg, b.vx * 0.06, b.vz * 0.06, false, b.isCrit);
          if (bonusChainArcs > 0) {
            triggerChainLightning(e.x, 0.9, e.z, dmg * 0.65, bonusChainArcs, spawnArcFn, e.id);
          }
          return true;
        }
      }
      return false;
    },
    update(dt, elapsed, player, obstacles, frenzyMult = 1.0) {
      const px = player.state.pos.x;
      const pz = player.state.pos.z;

      // Pending Boss Entrance Sequence!
      if (pendingBossEntrance.active) {
        pendingBossEntrance.timer -= dt;
        const p = 1 - Math.max(0, pendingBossEntrance.timer / pendingBossEntrance.duration);
        if (pendingBossEntrance.mode === 'POD') {
          dropPodMesh.position.y = THREE.MathUtils.lerp(42, 1.5, p * p);
          particles.spawnSpark(pendingBossEntrance.x, dropPodMesh.position.y, pendingBossEntrance.z, (Math.random() - 0.5) * 4, 5, (Math.random() - 0.5) * 4, 0xff5500, 0.25, 1.1);
        } else {
          dropPodMesh.position.y = THREE.MathUtils.lerp(-2.5, 1.6, p);
          dropPodMesh.rotation.y += dt * 16;
        }
        dropPodRing.scale.setScalar(1.2 - p * 0.3);
        if (pendingBossEntrance.timer <= 0) {
          finishBossEntrance();
        }
      }

      // Precompute active Overseer buff aura centers once per frame!
      const activeOverseers = [];
      for (let i = 0; i < MAX_OVERSEERS; i++) {
        if (overseers[i].active) activeOverseers.push(overseers[i]);
      }
      function applyOverseerBuff(e) {
        for (let oi = 0; oi < activeOverseers.length; oi++) {
          const ov = activeOverseers[oi];
          if ((e.x - ov.x) ** 2 + (e.z - ov.z) ** 2 <= 42.25) {
            if (e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + 5.0 * dt);
            return 1.32;
          }
        }
        return 1.0;
      }

      // 1. Update Hounds (Zig-zag Flankers!)
      let hDirty = false;
      for (let i = 0; i < MAX_HOUNDS; i++) {
        const h = hounds[i];
        if (!h.active) continue;
        const dx = px - h.x; const dz = pz - h.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        const nx = dx / dist; const nz = dz / dist;
        const weave = dist > 3.2 ? Math.sin(elapsed * 5.2 + h.phase) * 1.45 : 0;
        const buffMult = applyOverseerBuff(h);
        h.angle = Math.atan2(dx, dz);
        h.x += (nx * h.speed * frenzyMult * buffMult - nz * weave + h.vx) * dt;
        h.z += (nz * h.speed * frenzyMult * buffMult + nx * weave + h.vz) * dt;
        h.vx *= Math.exp(-10 * dt); h.vz *= Math.exp(-10 * dt);
        const tmp = { x: h.x, z: h.z };
        resolveWorldCollision(tmp, h.radius, obstacles);
        h.x = tmp.x; h.z = tmp.z;
        if (dist < 1.2) player.takeDamage(11);

        dummy.position.set(h.x, Math.abs(Math.sin(elapsed * 12 + h.phase)) * 0.16, h.z);
        dummy.rotation.set(Math.sin(elapsed * 12 + h.phase) * 0.14, h.angle, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        houndHullMesh.setMatrixAt(i, dummy.matrix);
        houndGlowMesh.setMatrixAt(i, dummy.matrix);
        tmpColor.setRGB(h.flash > 0 ? 3.5 : 1, h.flash > 0 ? 3.5 : 1, h.flash > 0 ? 3.5 : 1);
        if (h.flash > 0) h.flash -= dt;
        houndHullMesh.setColorAt(i, tmpColor); hDirty = true;
      }
      houndHullMesh.instanceMatrix.needsUpdate = true;
      houndGlowMesh.instanceMatrix.needsUpdate = true;
      if (hDirty && houndHullMesh.instanceColor) houndHullMesh.instanceColor.needsUpdate = true;

      // 2. Update Bombers (Rolling "Back-Pot" Bombs + Proximity Frenzy Surge!)
      let bDirty = false;
      for (let i = 0; i < MAX_BOMBERS; i++) {
        const b = bombers[i];
        if (!b.active) continue;
        const dx = px - b.x; const dz = pz - b.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        const nearPlayer = dist < 6.5;
        const buffMult = applyOverseerBuff(b);
        const surgeMult = (nearPlayer ? 1.42 : 1.0) * frenzyMult * buffMult;
        b.angle = Math.atan2(dx, dz);
        b.x += ((dx / dist) * b.speed * surgeMult + b.vx) * dt;
        b.z += ((dz / dist) * b.speed * surgeMult + b.vz) * dt;
        b.vx *= Math.exp(-10 * dt); b.vz *= Math.exp(-10 * dt);
        const tmp = { x: b.x, z: b.z };
        resolveWorldCollision(tmp, b.radius, obstacles);
        b.x = tmp.x; b.z = tmp.z;

        if (dist < 1.35) {
          b.active = false;
          dummy.scale.set(0, 0, 0); dummy.updateMatrix();
          bomberHullMesh.setMatrixAt(i, dummy.matrix);
          bomberMesh.setMatrixAt(i, dummy.matrix);
          particles.spawnRing(b.x, b.z, 2.8, 0xff2200, 0.3);
          particles.spawnBurst(b.x, 0.7, b.z, 0xff3300, 14, 12, 1.0);
          sfx.playGravitonExplosion(0.5);
          player.takeDamage(14);
          continue;
        }
        const pulseScale = nearPlayer ? 1.18 + Math.sin(elapsed * 20) * 0.14 : 1.0;
        dummy.position.set(b.x, 0.56 + Math.abs(Math.sin(elapsed * 10 + b.phase)) * 0.12, b.z);
        dummy.rotation.set(0, b.angle, Math.sin(elapsed * 14 + b.phase) * 0.18);
        dummy.scale.setScalar(pulseScale);
        dummy.updateMatrix();
        bomberHullMesh.setMatrixAt(i, dummy.matrix);
        dummy.rotation.set(elapsed * (nearPlayer ? 14 : 8) + b.phase, b.angle, 0);
        dummy.updateMatrix();
        bomberMesh.setMatrixAt(i, dummy.matrix);
        const flashPulse = Math.sin(elapsed * (nearPlayer ? 26 : 16) + b.phase) > 0 ? 0xff2200 : 0xffaa00;
        tmpColor.setHex(b.flash > 0 ? 0xffffff : flashPulse);
        if (b.flash > 0) b.flash -= dt;
        bomberMesh.setColorAt(i, tmpColor); bDirty = true;
      }
      bomberHullMesh.instanceMatrix.needsUpdate = true;
      bomberMesh.instanceMatrix.needsUpdate = true;
      if (bDirty && bomberMesh.instanceColor) bomberMesh.instanceColor.needsUpdate = true;

      // Ambient Overhead Meme Bubbles (Throttled to keep screen crisp!)
      tauntTimer -= dt;
      if (tauntTimer <= 0) {
        tauntTimer = 2.0 + Math.random() * 0.8;
        const nearPool = [];
        hounds.forEach((o) => { if (o.active && (o.x - px) ** 2 + (o.z - pz) ** 2 < 260) nearPool.push({ e: o, y: 1.55 }); });
        bombers.forEach((o) => { if (o.active && (o.x - px) ** 2 + (o.z - pz) ** 2 < 260) nearPool.push({ e: o, y: 1.45 }); });
        drones.forEach((o) => { if (o.active && (o.x - px) ** 2 + (o.z - pz) ** 2 < 320) nearPool.push({ e: o, y: 3.45 }); });
        snipers.forEach((o) => { if (o.active && (o.x - px) ** 2 + (o.z - pz) ** 2 < 360) nearPool.push({ e: o, y: 1.8 }); });
        shields.forEach((o) => { if (o.active && (o.x - px) ** 2 + (o.z - pz) ** 2 < 260) nearPool.push({ e: o, y: 2.35 }); });
        splitters.forEach((o) => { if (o.active && (o.x - px) ** 2 + (o.z - pz) ** 2 < 280) nearPool.push({ e: o, y: 1.75 }); });
        overseers.forEach((o) => { if (o.active && (o.x - px) ** 2 + (o.z - pz) ** 2 < 340) nearPool.push({ e: o, y: 2.35 }); });
        thiefs.forEach((o) => { if (o.active && (o.x - px) ** 2 + (o.z - pz) ** 2 < 400) nearPool.push({ e: o, y: 2.25 }); });
        if (nearPool.length > 0) {
          const pick = nearPool[Math.floor(Math.random() * nearPool.length)];
          const lines = getMobTaunts(pick.e.type);
          if (lines && lines.length > 0) {
            onTauntPop(pick.e.x, pick.y, pick.e.z, lines[Math.floor(Math.random() * lines.length)]);
          }
        }
      }

      // 3. Update Drones
      let dDirty = false;
      for (let i = 0; i < MAX_DRONES; i++) {
        const d = drones[i];
        if (!d.active) continue;
        const dx = px - d.x; const dz = pz - d.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        d.angle = Math.atan2(dx, dz);
        const mult = dist > 11 ? 1 : dist < 7 ? -0.6 : 0.15;
        const strafe = Math.sin(elapsed * 1.6 + d.phase) * 2.4;
        d.x += ((dx / dist) * d.speed * mult - (dz / dist) * strafe + d.vx) * dt;
        d.z += ((dz / dist) * d.speed * mult + (dx / dist) * strafe + d.vz) * dt;
        d.vx *= Math.exp(-8 * dt); d.vz *= Math.exp(-8 * dt);
        d.x = THREE.MathUtils.clamp(d.x, -ARENA_HALF_SIZE, ARENA_HALF_SIZE);
        d.z = THREE.MathUtils.clamp(d.z, -ARENA_HALF_SIZE, ARENA_HALF_SIZE);
        d.attackTimer -= dt;
        if (d.attackTimer <= 0 && dist < 24) {
          d.attackTimer = 3.1 + Math.random() * 1.1;
          spawnHazardBlast(px + (Math.random() - 0.5) * 1.8, pz + (Math.random() - 0.5) * 1.8, 2.2, 1.05, 14);
          // 3-way glowing crimson bullet spread!
          for (let k = -1; k <= 1; k++) {
            spawnEnemyOrb(d.x, d.z, d.angle + k * 0.24, 12.5 * frenzyMult, 12);
          }
        }
        dummy.position.set(d.x, 2.6 + Math.sin(elapsed * 4.5 + d.phase) * 0.25, d.z);
        dummy.rotation.set(0.16, d.angle, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        droneHullMesh.setMatrixAt(i, dummy.matrix);
        droneGlowMesh.setMatrixAt(i, dummy.matrix);
        tmpColor.setRGB(d.flash > 0 ? 3.5 : 1, d.flash > 0 ? 3.5 : 1, d.flash > 0 ? 3.5 : 1);
        if (d.flash > 0) d.flash -= dt;
        droneHullMesh.setColorAt(i, tmpColor); dDirty = true;
      }
      droneHullMesh.instanceMatrix.needsUpdate = true;
      droneGlowMesh.instanceMatrix.needsUpdate = true;
      if (dDirty && droneHullMesh.instanceColor) droneHullMesh.instanceColor.needsUpdate = true;

      // 4. Update Sniper Spiders (Laser Aim Sight!)
      let sDirty = false;
      for (let i = 0; i < MAX_SNIPERS; i++) {
        const s = snipers[i];
        if (!s.active) continue;
        const dx = px - s.x; const dz = pz - s.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        const laser = sniperLasers[i];

        if (s.aimTimer > 0) {
          s.aimTimer -= dt;
          if (s.aimTimer > 0.35) {
            s.lockX = px; s.lockZ = pz;
            s.angle = Math.atan2(s.lockX - s.x, s.lockZ - s.z);
          }
          const posAttr = laser.geo.getAttribute('position');
          posAttr.setXYZ(0, s.x, 0.9, s.z);
          posAttr.setXYZ(1, s.lockX, 0.9, s.lockZ);
          posAttr.needsUpdate = true;
          laser.line.visible = true;
          laser.mat.opacity = s.aimTimer < 0.35 ? 1.0 : 0.45;

          if (s.aimTimer <= 0) {
            laser.line.visible = false;
            sfx.playSniperShot();
            particles.spawnBurst(s.lockX, 0.9, s.lockZ, 0xff1e44, 12, 11, 0.9);
            if (Math.hypot(px - s.lockX, pz - s.lockZ) < 1.35) {
              player.takeDamage(18);
            }
            s.cooldown = 3.2;
          }
        } else {
          laser.line.visible = false;
          s.angle = Math.atan2(dx, dz);
          if (dist > 18) {
            s.x += (dx / dist) * s.speed * dt;
            s.z += (dz / dist) * s.speed * dt;
          }
          const tmp = { x: s.x, z: s.z };
          resolveWorldCollision(tmp, s.radius, obstacles);
          s.x = tmp.x; s.z = tmp.z;
          s.cooldown -= dt;
          if (s.cooldown <= 0 && dist < 25) {
            s.aimTimer = 1.55;
            s.lockX = px; s.lockZ = pz;
          }
        }
        dummy.position.set(s.x, 0, s.z);
        dummy.rotation.set(0, s.angle, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        sniperHullMesh.setMatrixAt(i, dummy.matrix);
        sniperGlowMesh.setMatrixAt(i, dummy.matrix);
        tmpColor.setRGB(s.flash > 0 ? 3.5 : 1, s.flash > 0 ? 3.5 : 1, s.flash > 0 ? 3.5 : 1);
        if (s.flash > 0) s.flash -= dt;
        sniperHullMesh.setColorAt(i, tmpColor); sDirty = true;
      }
      sniperHullMesh.instanceMatrix.needsUpdate = true;
      sniperGlowMesh.instanceMatrix.needsUpdate = true;
      if (sDirty && sniperHullMesh.instanceColor) sniperHullMesh.instanceColor.needsUpdate = true;

      // 5. Update Riot Shield Mechs
      let shDirty = false;
      for (let i = 0; i < MAX_SHIELDS; i++) {
        const sh = shields[i];
        if (!sh.active) continue;
        const dx = px - sh.x; const dz = pz - sh.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        const buffMult = applyOverseerBuff(sh);
        sh.angle = Math.atan2(dx, dz);
        sh.x += (dx / dist) * sh.speed * frenzyMult * buffMult * dt;
        sh.z += (dz / dist) * sh.speed * frenzyMult * buffMult * dt;
        const tmp = { x: sh.x, z: sh.z };
        resolveWorldCollision(tmp, sh.radius, obstacles);
        sh.x = tmp.x; sh.z = tmp.z;
        if (dist < 1.45) player.takeDamage(12);

        dummy.position.set(sh.x, 0, sh.z);
        dummy.rotation.set(0, sh.angle, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        shieldHullMesh.setMatrixAt(i, dummy.matrix);
        shieldBarrierMesh.setMatrixAt(i, dummy.matrix);
        shieldBadgeMesh.setMatrixAt(i, dummy.matrix);
        tmpColor.setRGB(sh.flash > 0 ? 3.5 : 1, sh.flash > 0 ? 3.5 : 1, sh.flash > 0 ? 3.5 : 1);
        if (sh.flash > 0) sh.flash -= dt;
        shieldHullMesh.setColorAt(i, tmpColor); shDirty = true;
      }
      shieldHullMesh.instanceMatrix.needsUpdate = true;
      shieldBarrierMesh.instanceMatrix.needsUpdate = true;
      shieldBadgeMesh.instanceMatrix.needsUpdate = true;
      if (shDirty && shieldHullMesh.instanceColor) shieldHullMesh.instanceColor.needsUpdate = true;

      // 5.5 Update Scope-Creep Splitters (Twin Green Plasma Cores -> Splits into 2!)
      let spDirty = false;
      for (let i = 0; i < MAX_SPLITTERS; i++) {
        const sp = splitters[i];
        if (!sp.active) continue;
        const dx = px - sp.x; const dz = pz - sp.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        const buffMult = applyOverseerBuff(sp);
        sp.angle = Math.atan2(dx, dz);
        sp.x += ((dx / dist) * sp.speed * frenzyMult * buffMult + sp.vx) * dt;
        sp.z += ((dz / dist) * sp.speed * frenzyMult * buffMult + sp.vz) * dt;
        sp.vx *= Math.exp(-8 * dt); sp.vz *= Math.exp(-8 * dt);
        const tmp = { x: sp.x, z: sp.z };
        resolveWorldCollision(tmp, sp.radius, obstacles);
        sp.x = tmp.x; sp.z = tmp.z;
        if (dist < 1.35) player.takeDamage(12);

        dummy.position.set(sp.x, Math.sin(elapsed * 5 + sp.phase) * 0.12, sp.z);
        dummy.rotation.set(0, sp.angle + Math.sin(elapsed * 3 + sp.phase) * 0.25, 0);
        dummy.scale.setScalar(1 + Math.sin(elapsed * 8 + sp.phase) * 0.07);
        dummy.updateMatrix();
        splitterHullMesh.setMatrixAt(i, dummy.matrix);
        splitterGlowMesh.setMatrixAt(i, dummy.matrix);
        tmpColor.setRGB(sp.flash > 0 ? 3.5 : 1, sp.flash > 0 ? 3.5 : 1, sp.flash > 0 ? 3.5 : 1);
        if (sp.flash > 0) sp.flash -= dt;
        splitterHullMesh.setColorAt(i, tmpColor); spDirty = true;
      }
      splitterHullMesh.instanceMatrix.needsUpdate = true;
      splitterGlowMesh.instanceMatrix.needsUpdate = true;
      if (spDirty && splitterHullMesh.instanceColor) splitterHullMesh.instanceColor.needsUpdate = true;

      // 5.6 Update Splitlings (Fast Mini Neon Swarmers)
      let slDirty = false;
      for (let i = 0; i < MAX_SPLITLINGS; i++) {
        const sl = splitlings[i];
        if (!sl.active) continue;
        const dx = px - sl.x; const dz = pz - sl.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        const buffMult = applyOverseerBuff(sl);
        sl.angle = Math.atan2(dx, dz);
        sl.x += ((dx / dist) * sl.speed * frenzyMult * buffMult + sl.vx) * dt;
        sl.z += ((dz / dist) * sl.speed * frenzyMult * buffMult + sl.vz) * dt;
        sl.vx *= Math.exp(-7 * dt); sl.vz *= Math.exp(-7 * dt);
        const tmp = { x: sl.x, z: sl.z };
        resolveWorldCollision(tmp, sl.radius, obstacles);
        sl.x = tmp.x; sl.z = tmp.z;
        if (dist < 1.05) player.takeDamage(8);

        dummy.position.set(sl.x, Math.abs(Math.sin(elapsed * 16 + sl.phase)) * 0.18, sl.z);
        dummy.rotation.set(0, sl.angle, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        splitlingHullMesh.setMatrixAt(i, dummy.matrix);
        splitlingGlowMesh.setMatrixAt(i, dummy.matrix);
        tmpColor.setRGB(sl.flash > 0 ? 3.5 : 1, sl.flash > 0 ? 3.5 : 1, sl.flash > 0 ? 3.5 : 1);
        if (sl.flash > 0) sl.flash -= dt;
        splitlingHullMesh.setColorAt(i, tmpColor); slDirty = true;
      }
      splitlingHullMesh.instanceMatrix.needsUpdate = true;
      splitlingGlowMesh.instanceMatrix.needsUpdate = true;
      if (slDirty && splitlingHullMesh.instanceColor) splitlingHullMesh.instanceColor.needsUpdate = true;

      // 5.7 Update Overseer Megaphone Buff Carts (Ranged Support + 6.5m Buff Ring!)
      let ovDirty = false;
      for (let i = 0; i < MAX_OVERSEERS; i++) {
        const ov = overseers[i];
        if (!ov.active) continue;
        const dx = px - ov.x; const dz = pz - ov.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        ov.angle = Math.atan2(dx, dz);
        // Hover at mid-range 10..15m behind mob pack!
        const moveSign = dist > 14 ? 1 : dist < 8.5 ? -0.7 : 0.1;
        const orbit = Math.cos(elapsed * 1.4 + ov.phase) * 2.2;
        ov.x += ((dx / dist) * ov.speed * moveSign - (dz / dist) * orbit) * dt;
        ov.z += ((dz / dist) * ov.speed * moveSign + (dx / dist) * orbit) * dt;
        const tmp = { x: ov.x, z: ov.z };
        resolveWorldCollision(tmp, ov.radius, obstacles);
        ov.x = tmp.x; ov.z = tmp.z;

        dummy.position.set(ov.x, Math.sin(elapsed * 4 + ov.phase) * 0.14, ov.z);
        dummy.rotation.set(0, ov.angle, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        overseerHullMesh.setMatrixAt(i, dummy.matrix);
        overseerGlowMesh.setMatrixAt(i, dummy.matrix);

        dummy.position.set(ov.x, 0.1, ov.z);
        dummy.rotation.set(0, elapsed * 1.8 + ov.phase, 0);
        dummy.scale.setScalar(0.96 + Math.sin(elapsed * 5 + ov.phase) * 0.05);
        dummy.updateMatrix();
        overseerAuraMesh.setMatrixAt(i, dummy.matrix);

        tmpColor.setRGB(ov.flash > 0 ? 3.5 : 1, ov.flash > 0 ? 3.5 : 1, ov.flash > 0 ? 3.5 : 1);
        if (ov.flash > 0) ov.flash -= dt;
        overseerHullMesh.setColorAt(i, tmpColor); ovDirty = true;
      }
      overseerHullMesh.instanceMatrix.needsUpdate = true;
      overseerGlowMesh.instanceMatrix.needsUpdate = true;
      overseerAuraMesh.instanceMatrix.needsUpdate = true;
      if (ovDirty && overseerHullMesh.instanceColor) overseerHullMesh.instanceColor.needsUpdate = true;

      // 5.8 Update Bonus Loot Thiefs (Flees from Player + Drops Gold Spark Trail!)
      let thDirty = false;
      for (let i = 0; i < MAX_THIEFS; i++) {
        const th = thiefs[i];
        if (!th.active) continue;
        th.life -= dt;
        if (th.life <= 0) {
          th.active = false;
          dummy.scale.set(0, 0, 0); dummy.updateMatrix();
          thiefHullMesh.setMatrixAt(i, dummy.matrix); thiefGlowMesh.setMatrixAt(i, dummy.matrix);
          particles.spawnRing(th.x, th.z, 2.5, 0xffd700, 0.35);
          continue;
        }
        const dx = th.x - px; const dz = th.z - pz;
        const dist = Math.hypot(dx, dz) || 0.01;
        // Blend flee-away vector with circular perimeter orbit so thief doesn't wedge on walls
        let fx = dx / dist;
        let fz = dz / dist;
        const edgePull = (Math.abs(th.x) > ARENA_HALF_SIZE - 6 || Math.abs(th.z) > ARENA_HALF_SIZE - 6) ? 1 : 0;
        const tangent = th.phase > 3.14 ? 1 : -1;
        fx = fx * (1 - edgePull * 0.65) - fz * (0.45 + edgePull * 0.55) * tangent;
        fz = fz * (1 - edgePull * 0.65) + (dx / dist) * (0.45 + edgePull * 0.55) * tangent;
        if (edgePull) {
          fx -= Math.sign(th.x) * 0.45;
          fz -= Math.sign(th.z) * 0.45;
        }
        const fLen = Math.hypot(fx, fz) || 1;
        th.angle = Math.atan2(fx, fz);
        th.x += ((fx / fLen) * th.speed + th.vx) * dt;
        th.z += ((fz / fLen) * th.speed + th.vz) * dt;
        th.vx *= Math.exp(-8 * dt); th.vz *= Math.exp(-8 * dt);
        const tmp = { x: th.x, z: th.z };
        resolveWorldCollision(tmp, th.radius, obstacles);
        th.x = tmp.x; th.z = tmp.z;

        if (Math.random() < 0.45) {
          particles.spawnSpark(th.x, 0.7, th.z, (Math.random() - 0.5) * 2, 2.2, (Math.random() - 0.5) * 2, 0xffd700, 0.32, 0.9);
        }

        dummy.position.set(th.x, Math.abs(Math.sin(elapsed * 14 + th.phase)) * 0.22, th.z);
        dummy.rotation.set(0, th.angle, Math.sin(elapsed * 14 + th.phase) * 0.14);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        thiefHullMesh.setMatrixAt(i, dummy.matrix);
        thiefGlowMesh.setMatrixAt(i, dummy.matrix);
        tmpColor.setRGB(th.flash > 0 ? 3.5 : 1, th.flash > 0 ? 3.5 : 1, th.flash > 0 ? 3.5 : 1);
        if (th.flash > 0) th.flash -= dt;
        thiefHullMesh.setColorAt(i, tmpColor); thDirty = true;
      }
      thiefHullMesh.instanceMatrix.needsUpdate = true;
      thiefGlowMesh.instanceMatrix.needsUpdate = true;
      if (thDirty && thiefHullMesh.instanceColor) thiefHullMesh.instanceColor.needsUpdate = true;

      // 6. Update Alpha Hound Boss
      if (alphaBoss.active) {
        alphaBoss.stateTimer -= dt;
        const dx = px - alphaBoss.x; const dz = pz - alphaBoss.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        if (alphaBoss.state === 'CHASE') {
          alphaBoss.angle = Math.atan2(dx, dz);
          alphaBoss.x += (dx / dist) * alphaBoss.speed * frenzyMult * dt;
          alphaBoss.z += (dz / dist) * alphaBoss.speed * frenzyMult * dt;
          if (alphaBoss.stateTimer <= 0 && dist < 18) {
            alphaBoss.state = 'TELEGRAPH'; alphaBoss.stateTimer = 0.72;
            alphaBoss.chargeDirX = dx / dist; alphaBoss.chargeDirZ = dz / dist;
            alphaVis.lane.visible = true;
          }
        } else if (alphaBoss.state === 'TELEGRAPH') {
          if (alphaBoss.stateTimer <= 0) {
            alphaBoss.state = 'CHARGE'; alphaBoss.stateTimer = 0.55;
            alphaVis.lane.visible = false;
            sfx.playDash();
          }
        } else if (alphaBoss.state === 'CHARGE') {
          alphaBoss.x += alphaBoss.chargeDirX * 28 * frenzyMult * dt;
          alphaBoss.z += alphaBoss.chargeDirZ * 28 * frenzyMult * dt;
          particles.spawnBurst(alphaBoss.x, 0.5, alphaBoss.z, 0xff1e44, 3, 6, 0.6);
          if (alphaBoss.stateTimer <= 0) {
            alphaBoss.state = 'CHASE'; alphaBoss.stateTimer = 2.4;
            spawnOrbRing(alphaBoss.x, alphaBoss.z, 8, alphaBoss.angle, 13.5 * frenzyMult, 13);
          }
        }
        const tmpA = { x: alphaBoss.x, z: alphaBoss.z };
        resolveWorldCollision(tmpA, alphaBoss.radius, obstacles);
        alphaBoss.x = tmpA.x; alphaBoss.z = tmpA.z;
        alphaVis.group.position.set(alphaBoss.x, 0, alphaBoss.z);
        alphaVis.group.rotation.y = alphaBoss.angle;
        alphaVis.hullMat.emissive.setHex(alphaBoss.flash > 0 ? 0xffffff : 0x000000);
        alphaVis.hullMat.emissiveIntensity = alphaBoss.flash > 0 ? 0.85 : 0;
        if (alphaBoss.flash > 0) alphaBoss.flash -= dt;
        if (dist < alphaBoss.radius + 0.85) player.takeDamage(15);
      }

      // 7. Update Hive Boss (Mortar + Homing Missiles!)
      if (hiveBoss.active) {
        const dx = px - hiveBoss.x; const dz = pz - hiveBoss.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        hiveBoss.angle = Math.atan2(dx, dz);
        if (dist > 10) {
          hiveBoss.x += (dx / dist) * hiveBoss.speed * dt;
          hiveBoss.z += (dz / dist) * hiveBoss.speed * dt;
        }
        hiveBoss.x = THREE.MathUtils.clamp(hiveBoss.x, -ARENA_HALF_SIZE + 3, ARENA_HALF_SIZE - 3);
        hiveBoss.z = THREE.MathUtils.clamp(hiveBoss.z, -ARENA_HALF_SIZE + 3, ARENA_HALF_SIZE - 3);
        hiveVis.group.position.set(hiveBoss.x, 3.2 + Math.sin(elapsed * 2.5) * 0.35, hiveBoss.z);
        hiveVis.ring.rotation.z += dt * 3.5;
        hiveVis.hullMat.emissive.setHex(hiveBoss.flash > 0 ? 0xffffff : 0x000000);
        hiveVis.hullMat.emissiveIntensity = hiveBoss.flash > 0 ? 0.8 : 0;
        if (hiveBoss.flash > 0) hiveBoss.flash -= dt;

        hiveBoss.attackTimer -= dt;
        if (hiveBoss.attackTimer <= 0) {
          hiveBoss.attackTimer = 2.8;
          for (let m = 0; m < 5; m++) {
            const ang = (m / 5) * Math.PI * 2 + elapsed;
            spawnHazardBlast(px + Math.cos(ang) * 3.2, pz + Math.sin(ang) * 3.2, 2.3, 1.15, 16);
          }
          spawnOrbRing(hiveBoss.x, hiveBoss.z, 8, elapsed * 1.5, 13.0 * frenzyMult, 14);
        }
        hiveBoss.missileTimer -= dt;
        if (hiveBoss.missileTimer <= 0) {
          hiveBoss.missileTimer = 4.6;
          sfx.playMissileLaunch();
          for (let k = -1; k <= 1; k++) {
            spawnBossMissile(hiveBoss.x, hiveBoss.z, hiveBoss.angle + k * 0.45);
          }
        }
      }

      // 8. Update Titan Boss (Sweeping Hyper-Cannon + Homing Missiles!)
      if (boss.active) {
        const dx = px - boss.x; const dz = pz - boss.z;
        const dist = Math.hypot(dx, dz) || 0.01;

        if (boss.cannonState === 'IDLE') {
          boss.angle = Math.atan2(dx, dz);
          boss.x += (dx / dist) * boss.speed * dt;
          boss.z += (dz / dist) * boss.speed * dt;
          boss.cannonTimer -= dt;
          if (boss.cannonTimer <= 0) {
            boss.cannonState = 'TELEGRAPH';
            boss.cannonTimer = 1.05;
            boss.sweepAngle = boss.angle - 0.7;
            titanVisual.cannonTele.visible = true;
          }
        } else if (boss.cannonState === 'TELEGRAPH') {
          boss.angle = boss.sweepAngle;
          boss.cannonTimer -= dt;
          if (boss.cannonTimer <= 0) {
            boss.cannonState = 'FIRING';
            boss.cannonTimer = 1.4;
            titanVisual.cannonTele.visible = false;
            titanVisual.cannonBeam.visible = true;
            sfx.playBossCannon();
          }
        } else if (boss.cannonState === 'FIRING') {
          boss.angle += dt * 1.1; // Sweeping 90 degrees across battlefield!
          boss.cannonTimer -= dt;
          const beamDirX = Math.sin(boss.angle);
          const beamDirZ = Math.cos(boss.angle);
          const ex = px - boss.x; const ez = pz - boss.z;
          const proj = ex * beamDirX + ez * beamDirZ;
          if (proj > 0 && proj < 26) {
            const perp = Math.abs(ex * beamDirZ - ez * beamDirX);
            if (perp < 1.2) player.takeDamage(20);
          }
          if (boss.cannonTimer <= 0) {
            boss.cannonState = 'IDLE';
            boss.cannonTimer = 4.2;
            titanVisual.cannonBeam.visible = false;
          }
        }

        boss.missileTimer -= dt;
        if (boss.missileTimer <= 0) {
          boss.missileTimer = 5.2;
          sfx.playMissileLaunch();
          for (let m = 0; m < 5; m++) {
            spawnBossMissile(boss.x, boss.z, boss.angle + (m - 2) * 0.35);
          }
        }

        const tmpB = { x: boss.x, z: boss.z };
        resolveWorldCollision(tmpB, boss.radius, obstacles);
        boss.x = tmpB.x; boss.z = tmpB.z;
        boss.walkPhase += dt * 4.0;
        titanVisual.leftLeg.rotation.x = Math.sin(boss.walkPhase) * 0.35;
        titanVisual.rightLeg.rotation.x = -Math.sin(boss.walkPhase) * 0.35;
        titanVisual.clampArm.rotation.x = -0.3 + Math.sin(boss.walkPhase * 0.7) * 0.2;
        titanVisual.group.position.set(boss.x, Math.abs(Math.sin(boss.walkPhase)) * 0.12, boss.z);
        titanVisual.group.rotation.y = boss.angle;
        titanVisual.hullMat.emissive.setHex(boss.flash > 0 ? 0xffffff : 0x000000);
        titanVisual.hullMat.emissiveIntensity = boss.flash > 0 ? 0.8 : 0;
        if (boss.flash > 0) boss.flash -= dt;
        if (dist < boss.radius + 0.85) player.takeDamage(20);
      }

      // 9. Update Boss Homing Missiles
      let anyBM = false;
      for (let i = 0; i < MAX_BOSS_MISSILES; i++) {
        const m = bossMissiles[i];
        if (!m.active) continue;
        anyBM = true;
        m.life -= dt;
        const dx = px - m.x; const dz = pz - m.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        const turn = 1 - Math.exp(-3.2 * dt);
        m.vx = THREE.MathUtils.lerp(m.vx, (dx / dist) * m.speed, turn);
        m.vz = THREE.MathUtils.lerp(m.vz, (dz / dist) * m.speed, turn);
        m.x += m.vx * dt; m.z += m.vz * dt;
        particles.spawnSpark(m.x, m.y, m.z, 0, 1, 0, 0xff4400, 0.18, 0.7);

        if (m.life <= 0 || dist < 1.15) {
          m.active = false;
          particles.spawnRing(m.x, m.z, 2.5, 0xff3b00, 0.28);
          particles.spawnBurst(m.x, 1.0, m.z, 0xff5500, 12, 10, 0.9);
          sfx.playGravitonExplosion(0.45);
          if (dist < 1.6) player.takeDamage(m.damage);
          dummy.scale.set(0, 0, 0); dummy.updateMatrix();
          bMissileMesh.setMatrixAt(i, dummy.matrix);
          continue;
        }
        dummy.position.set(m.x, m.y, m.z);
        dummy.lookAt(m.x + m.vx, m.y, m.z + m.vz);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        bMissileMesh.setMatrixAt(i, dummy.matrix);
      }
      if (anyBM) bMissileMesh.instanceMatrix.needsUpdate = true;

      // 9.5 Update Glowing Enemy Bullet Orbs
      let anyOrb = false;
      for (let i = 0; i < MAX_ENEMY_ORBS; i++) {
        const o = enemyOrbs[i];
        if (!o.active) continue;
        anyOrb = true;
        o.life -= dt;
        o.x += o.vx * dt;
        o.z += o.vz * dt;
        const dist = Math.hypot(px - o.x, pz - o.z);
        if (dist < 0.95) {
          o.active = false;
          player.takeDamage(o.damage);
          particles.spawnBurst(o.x, 1.0, o.z, 0xff1e44, 8, 8, 0.8);
          dummy.scale.set(0, 0, 0); dummy.updateMatrix();
          orbCoreMesh.setMatrixAt(i, dummy.matrix); orbHaloMesh.setMatrixAt(i, dummy.matrix);
          continue;
        }
        if (o.life <= 0 || Math.abs(o.x) > ARENA_HALF_SIZE || Math.abs(o.z) > ARENA_HALF_SIZE) {
          o.active = false;
          dummy.scale.set(0, 0, 0); dummy.updateMatrix();
          orbCoreMesh.setMatrixAt(i, dummy.matrix); orbHaloMesh.setMatrixAt(i, dummy.matrix);
          continue;
        }
        dummy.position.set(o.x, 1.05, o.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        orbCoreMesh.setMatrixAt(i, dummy.matrix);
        orbHaloMesh.setMatrixAt(i, dummy.matrix);
      }
      if (anyOrb) {
        orbCoreMesh.instanceMatrix.needsUpdate = true;
        orbHaloMesh.instanceMatrix.needsUpdate = true;
      }

      // 10. Update Hazards
      for (let i = 0; i < MAX_HAZARDS; i++) {
        const h = hazards[i];
        if (!h.active) continue;
        h.timer -= dt;
        h.fill.scale.setScalar(Math.max(0.05, 1 - Math.max(0, h.timer / h.duration)));
        if (h.timer <= 0) {
          h.active = false; h.group.visible = false;
          particles.spawnRing(h.x, h.z, h.radius * 1.15, 0xff4400, 0.35);
          particles.spawnBurst(h.x, 0.5, h.z, 0xff6600, 14, 10, 0.9);
          flashLightFn(h.x, 1.5, h.z, 0xff4400, 16, 0.22, 14);
          sfx.playGravitonExplosion(0.55);
          if ((px - h.x) ** 2 + (pz - h.z) ** 2 <= h.radius * h.radius) player.takeDamage(h.damage);
        }
      }
    },
    reset() {
      dummy.scale.set(0, 0, 0); dummy.updateMatrix();
      hounds.forEach((o, i) => { o.active = false; houndHullMesh.setMatrixAt(i, dummy.matrix); houndGlowMesh.setMatrixAt(i, dummy.matrix); });
      bombers.forEach((o, i) => { o.active = false; bomberHullMesh.setMatrixAt(i, dummy.matrix); bomberMesh.setMatrixAt(i, dummy.matrix); });
      drones.forEach((o, i) => { o.active = false; droneHullMesh.setMatrixAt(i, dummy.matrix); droneGlowMesh.setMatrixAt(i, dummy.matrix); });
      snipers.forEach((o, i) => { o.active = false; sniperHullMesh.setMatrixAt(i, dummy.matrix); sniperGlowMesh.setMatrixAt(i, dummy.matrix); sniperLasers[i].line.visible = false; });
      shields.forEach((o, i) => { o.active = false; shieldHullMesh.setMatrixAt(i, dummy.matrix); shieldBarrierMesh.setMatrixAt(i, dummy.matrix); shieldBadgeMesh.setMatrixAt(i, dummy.matrix); });
      splitters.forEach((o, i) => { o.active = false; splitterHullMesh.setMatrixAt(i, dummy.matrix); splitterGlowMesh.setMatrixAt(i, dummy.matrix); });
      splitlings.forEach((o, i) => { o.active = false; splitlingHullMesh.setMatrixAt(i, dummy.matrix); splitlingGlowMesh.setMatrixAt(i, dummy.matrix); });
      overseers.forEach((o, i) => { o.active = false; overseerHullMesh.setMatrixAt(i, dummy.matrix); overseerGlowMesh.setMatrixAt(i, dummy.matrix); overseerAuraMesh.setMatrixAt(i, dummy.matrix); });
      thiefs.forEach((o, i) => { o.active = false; thiefHullMesh.setMatrixAt(i, dummy.matrix); thiefGlowMesh.setMatrixAt(i, dummy.matrix); });
      bossMissiles.forEach((o, i) => { o.active = false; bMissileMesh.setMatrixAt(i, dummy.matrix); });
      enemyOrbs.forEach((o, i) => { o.active = false; orbCoreMesh.setMatrixAt(i, dummy.matrix); orbHaloMesh.setMatrixAt(i, dummy.matrix); });
      hazards.forEach((hz) => { hz.active = false; hz.group.visible = false; });
      pendingBossEntrance.active = false; entranceGroup.visible = false;
      alphaBoss.active = false; hiveBoss.active = false; boss.active = false;
      alphaVis.group.visible = false; hiveVis.group.visible = false; titanVisual.group.visible = false;
      titanVisual.cannonBeam.visible = false; titanVisual.cannonTele.visible = false;
      [houndHullMesh, houndGlowMesh, bomberHullMesh, bomberMesh, droneHullMesh, droneGlowMesh, sniperHullMesh, sniperGlowMesh, shieldHullMesh, shieldBarrierMesh, shieldBadgeMesh, splitterHullMesh, splitterGlowMesh, splitlingHullMesh, splitlingGlowMesh, overseerHullMesh, overseerGlowMesh, overseerAuraMesh, thiefHullMesh, thiefGlowMesh, bMissileMesh, orbCoreMesh, orbHaloMesh].forEach((m) => {
        m.instanceMatrix.needsUpdate = true;
      });
    },
  };
}
