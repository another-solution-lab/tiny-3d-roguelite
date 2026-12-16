import * as THREE from 'three';
import { resolveWorldCollision, pointHitsObstacle } from '../engine/scene.js';
import { MECHS, WEAPONS, DEFAULT_PILOT_ID, getDefaultPilot } from '../data/gameData.js';
import { sfx } from '../audio/sfxSynth.js';

export function createPlayer(scene, particles, flashLightFn) {
  const group = new THREE.Group();
  scene.add(group);

  const primaryMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.36, metalness: 0.45 });
  const gunmetalMat = new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.45, metalness: 0.8 });
  const cautionDarkMat = new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.6, metalness: 0.5 });
  const plasmaMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 3.4 });
  const beaconMat = new THREE.MeshStandardMaterial({ color: 0xffaa00, emissive: 0xff8800, emissiveIntensity: 3.8 });

  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.96, 0.78), primaryMat);
  torso.position.y = 1.25;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.56), gunmetalMat);
  cockpit.position.set(0, 1.56, 0.14);
  cockpit.castShadow = true;
  bodyGroup.add(cockpit);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.12), plasmaMat);
  visor.position.set(0, 1.58, 0.42);
  bodyGroup.add(visor);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 0.68), primaryMat);
  roof.position.set(0, 1.88, 0.05);
  roof.castShadow = true;
  bodyGroup.add(roof);

  const strobePivot = new THREE.Group();
  strobePivot.position.set(-0.28, 2.02, -0.05);
  strobePivot.add(
    new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.18, 10), beaconMat),
    new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.06), beaconMat)
  );
  bodyGroup.add(strobePivot);

  const selfGlow = new THREE.PointLight(0xffaa22, 7.0, 10, 1.5);
  selfGlow.position.set(0, 2.2, 0);
  bodyGroup.add(selfGlow);

  [-0.72, 0.72].forEach((sx) => {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.68), primaryMat);
    sh.position.set(sx, 1.54, 0);
    sh.rotation.z = sx < 0 ? 0.22 : -0.22;
    sh.castShadow = true;
    bodyGroup.add(sh);
  });

  [-0.24, 0.24].forEach((bx) => {
    const cell = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.72, 10), plasmaMat);
    cell.position.set(bx, 1.28, -0.46);
    bodyGroup.add(cell);
  });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.78, 0.42), gunmetalMat);
  leftLeg.position.set(-0.3, 0.4, 0);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.78, 0.42), gunmetalMat);
  rightLeg.position.set(0.3, 0.4, 0);
  rightLeg.castShadow = true;
  bodyGroup.add(leftLeg, rightLeg);

  const clampArm = new THREE.Group();
  clampArm.position.set(-0.74, 1.15, 0.25);
  const clampShaft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.65), cautionDarkMat);
  const clawA = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.42), primaryMat);
  clawA.position.set(-0.1, 0, 0.42);
  clawA.rotation.y = -0.22;
  const clawB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.42), primaryMat);
  clawB.position.set(0.1, 0, 0.42);
  clawB.rotation.y = 0.22;
  clampArm.add(clampShaft, clawA, clawB);
  bodyGroup.add(clampArm);

  const gunGroup = new THREE.Group();
  gunGroup.position.set(0.74, 1.18, 0.25);
  const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 1.05), primaryMat);
  gunBody.position.z = 0.32;
  gunBody.castShadow = true;
  const gunCore = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.92), plasmaMat);
  gunCore.position.set(0, 0.13, 0.42);
  gunGroup.add(gunBody, gunCore);
  bodyGroup.add(gunGroup);

  const flameGeo = new THREE.ConeGeometry(0.22, 1.05, 8).rotateX(-Math.PI / 2);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
  const thrusterL = new THREE.Mesh(flameGeo, flameMat);
  thrusterL.position.set(-0.28, 1.15, -0.82);
  const thrusterR = new THREE.Mesh(flameGeo, flameMat);
  thrusterR.position.set(0.28, 1.15, -0.82);
  bodyGroup.add(thrusterL, thrusterR);

  // Diegetic Foot Ring + Aim Arrow + Flashlight
  const footGroup = new THREE.Group();
  footGroup.position.y = 0.04;
  group.add(footGroup);

  const ringMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.62, side: THREE.DoubleSide });
  const ringMesh = new THREE.Mesh(new THREE.RingGeometry(1.08, 1.2, 36).rotateX(-Math.PI / 2), ringMat);
  const aimArrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.46, 4).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.9 })
  );
  aimArrow.position.set(0, 0.02, 1.5);
  footGroup.add(ringMesh, aimArrow);

  const laserGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0.74, 1.18, 1.0),
    new THREE.Vector3(0.74, 1.18, 16.0),
  ]);
  const laserLine = new THREE.Line(laserGeo, new THREE.LineBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.25 }));
  bodyGroup.add(laserLine);

  const flashlight = new THREE.SpotLight(0xdaf4ff, 68, 30, Math.PI / 4.8, 0.52, 1.25);
  flashlight.position.set(-0.55, 1.85, 0.35);
  const flashTarget = new THREE.Object3D();
  flashTarget.position.set(0, 0.1, 13);
  bodyGroup.add(flashlight, flashTarget);
  flashlight.target = flashTarget;

  // Orbiting Engineering Sawblades
  const sawGroup = new THREE.Group();
  sawGroup.position.y = 0.85;
  group.add(sawGroup);

  const sawMeshes = [];
  const sawBladeGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.06, 16);
  const sawTeethGeo = new THREE.BoxGeometry(1.52, 0.04, 0.22);
  const sawMat = new THREE.MeshBasicMaterial({ color: 0xff6a00 });
  const sawCoreMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });

  for (let i = 0; i < 6; i++) {
    const sg = new THREE.Group();
    const disc = new THREE.Mesh(sawBladeGeo, sawMat);
    const tooth1 = new THREE.Mesh(sawTeethGeo, sawCoreMat);
    const tooth2 = new THREE.Mesh(sawTeethGeo, sawCoreMat);
    tooth2.rotation.y = Math.PI / 2;
    sg.add(disc, tooth1, tooth2);
    sg.visible = false;
    sawGroup.add(sg);
    sawMeshes.push({ mesh: sg, hitCooldown: new Map() });
  }

  // Cyber Dash Afterimage Ghosts Pool (Zero-GC neon trails during dash!)
  const MAX_GHOSTS = 9;
  const ghostGeo = new THREE.BoxGeometry(1.12, 1.48, 0.85);
  const ghostPool = Array.from({ length: MAX_GHOSTS }, () => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(ghostGeo, mat);
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, mat, life: 0, maxLife: 0.34 };
  });
  let ghostCursor = 0;
  let ghostSpawnTimer = 0;

  function spawnDashGhost() {
    const g = ghostPool[ghostCursor];
    ghostCursor = (ghostCursor + 1) % MAX_GHOSTS;
    const mCfg = MECHS[state.mechId] || getDefaultPilot();
    g.life = 0.34;
    g.maxLife = 0.34;
    g.mat.color.setHex(mCfg.accentHex || mCfg.colorHex).multiplyScalar(1.3);
    g.mat.opacity = 0.68;
    g.mesh.position.set(state.pos.x, 1.18, state.pos.z);
    g.mesh.rotation.y = state.aimAngle;
    g.mesh.scale.setScalar(1.0);
    g.mesh.visible = true;
  }

  // Real 3D Jagged Chain Lightning Visual Pool
  const MAX_ARCS = 24;
  const arcPool = Array.from({ length: MAX_ARCS }, () => {
    const pts = Array.from({ length: 6 }, () => new THREE.Vector3());
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: 0x66ffff, transparent: true, opacity: 0 });
    const line = new THREE.Line(geo, mat);
    line.visible = false;
    line.frustumCulled = false;
    scene.add(line);
    return { line, geo, mat, life: 0 };
  });

  function spawnLightningArc(x1, y1, z1, x2, y2, z2, colorHex = 0x66ffff) {
    const slot = arcPool.find((a) => a.life <= 0) || arcPool[0];
    const posAttr = slot.geo.getAttribute('position');
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const jitter = i === 0 || i === 5 ? 0 : 0.68;
      posAttr.setXYZ(
        i,
        THREE.MathUtils.lerp(x1, x2, t) + (Math.random() - 0.5) * jitter,
        THREE.MathUtils.lerp(y1, y2, t) + (Math.random() - 0.5) * jitter * 0.6,
        THREE.MathUtils.lerp(z1, z2, t) + (Math.random() - 0.5) * jitter
      );
    }
    posAttr.needsUpdate = true;
    slot.mat.color.setHex(colorHex);
    slot.life = 0.16;
    slot.mat.opacity = 1;
    slot.line.visible = true;
  }

  // Piercing Laser Beams Pool
  const MAX_BEAMS = 10;
  const beamGeo = new THREE.CylinderGeometry(0.14, 0.14, 28, 8).rotateX(Math.PI / 2);
  beamGeo.translate(0, 0, 14);
  const beamPool = Array.from({ length: MAX_BEAMS }, () => {
    const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
    const mesh = new THREE.Mesh(beamGeo, mat);
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, mat, life: 0 };
  });

  function spawnLaserBeam(sx, sz, angle, widthScale = 1.0) {
    const slot = beamPool.find((b) => b.life <= 0) || beamPool[0];
    slot.mesh.position.set(sx, 1.18, sz);
    slot.mesh.rotation.y = angle;
    slot.mesh.scale.set(widthScale, widthScale, 1);
    slot.mat.opacity = 0.95;
    slot.life = 0.18;
    slot.mesh.visible = true;
  }

  // Standard Bullets & Scatter Projectiles Pool (InstancedMesh)
  const MAX_BULLETS = 220;
  const bulletGeo = new THREE.BoxGeometry(0.15, 0.15, 1.05);
  const bulletMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96 });
  const bulletMesh = new THREE.InstancedMesh(bulletGeo, bulletMat, MAX_BULLETS);
  bulletMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  bulletMesh.frustumCulled = false;
  scene.add(bulletMesh);

  const dummy = new THREE.Object3D();
  const tmpCol = new THREE.Color();
  dummy.scale.set(0, 0, 0);
  dummy.updateMatrix();
  for (let i = 0; i < MAX_BULLETS; i++) {
    bulletMesh.setMatrixAt(i, dummy.matrix);
    bulletMesh.setColorAt(i, tmpCol.setHex(0x55ffff));
  }

  const bullets = Array.from({ length: MAX_BULLETS }, () => ({
    active: false,
    x: 0, y: 1.18, z: 0,
    vx: 0, vz: 0,
    life: 0,
    damage: 30,
    pierce: 0,
    explosive: false,
    isCrit: false,
    hitIds: new Set(),
  }));
  let bulletCursor = 0;

  // Homing Micro-Missiles Pool (InstancedMesh)
  const MAX_MISSILES = 48;
  const missileGeo = new THREE.ConeGeometry(0.18, 0.72, 6).rotateX(Math.PI / 2);
  const missileMat = new THREE.MeshBasicMaterial({ color: 0xff6b4a });
  const missileMesh = new THREE.InstancedMesh(missileGeo, missileMat, MAX_MISSILES);
  missileMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  missileMesh.frustumCulled = false;
  scene.add(missileMesh);
  for (let i = 0; i < MAX_MISSILES; i++) missileMesh.setMatrixAt(i, dummy.matrix);

  const missiles = Array.from({ length: MAX_MISSILES }, () => ({
    active: false,
    x: 0, y: 1.4, z: 0,
    vx: 0, vz: 0,
    speed: 24,
    life: 2.2,
    damage: 56,
    sparkTimer: 0,
  }));
  let missileCursor = 0;

  // Player State
  const state = {
    mechId: DEFAULT_PILOT_ID,
    pos: new THREE.Vector3(0, 0, 0),
    vel: new THREE.Vector3(0, 0, 0),
    aimAngle: 0,
    hp: 120,
    maxHp: 120,
    chips: 0,
    moveSpeed: 10.2,
    fireRateMult: 1.0,
    dmgMult: 1.2,
    critChance: 0.12,
    pickupRadius: 6.5,
    bonusChainArcs: 0,
    vampOnKill: 0,
    critVamp: false,
    critVampCount: 0,
    takenDmgMult: 1.0,
    sawCount: 0,
    sawSpeed: 3.9,
    sawDamage: 48,
    dashShockwave: false,
    dashCharges: 3,
    maxDashCharges: 3,
    dashRechargeTimer: 0,
    dashRechargeTime: 2.1,
    dashActiveTimer: 0,
    dashDir: new THREE.Vector3(),
    invulnTimer: 0,
    hitFlashTimer: 0,
    walkPhase: 0,
    sawOrbitAngle: 0,
    autoFire: true,
    weapons: [{ id: 'welder', star: 1, timer: 0 }],
  };

  function spawnBullet(x, z, angle, damage, pierce, explosive, colorHex, isCrit) {
    const idx = bulletCursor;
    const b = bullets[idx];
    bulletCursor = (bulletCursor + 1) % MAX_BULLETS;
    const speed = explosive ? 36 : 45;
    b.active = true;
    b.x = x; b.y = 1.18; b.z = z;
    b.vx = Math.sin(angle) * speed;
    b.vz = Math.cos(angle) * speed;
    b.life = explosive ? 0.52 : 0.88;
    b.damage = damage;
    b.pierce = pierce;
    b.explosive = explosive;
    b.isCrit = isCrit;
    b.hitIds.clear();
    bulletMesh.setColorAt(idx, tmpCol.setHex(colorHex));
    if (bulletMesh.instanceColor) bulletMesh.instanceColor.needsUpdate = true;
  }

  function spawnMissile(x, z, angle, damage) {
    const m = missiles[missileCursor];
    missileCursor = (missileCursor + 1) % MAX_MISSILES;
    m.active = true;
    m.x = x; m.y = 1.4; m.z = z;
    m.speed = 25;
    m.vx = Math.sin(angle) * m.speed;
    m.vz = Math.cos(angle) * m.speed;
    m.life = 2.0;
    m.damage = damage;
    m.sparkTimer = 0;
  }

  function getSynergyStatus() {
    const counts = { 雷电: 0, 爆破: 0, 光束: 0 };
    state.weapons.forEach((w) => {
      const fam = WEAPONS[w.id]?.family;
      if (fam) counts[fam] = (counts[fam] || 0) + 1;
    });
    return {
      counts,
      electro: counts['雷电'] >= 2,
      blast: counts['爆破'] >= 2,
      beam: counts['光束'] >= 2,
    };
  }

  function fireWeaponSlot(wSlot, enemyMgr) {
    const cfg = WEAPONS[wSlot.id];
    const syn = getSynergyStatus();
    const starMult = wSlot.star === 1 ? 1.0 : wSlot.star === 2 ? 1.55 : 2.35;
    const effCrit = state.critChance + (syn.beam ? 0.2 : 0);
    const isCrit = Math.random() < effCrit;
    if (isCrit && state.critVamp) {
      state.critVampCount += 1;
      if (state.critVampCount >= 3) {
        state.critVampCount = 0;
        if (state.hp > 0 && state.hp < state.maxHp) {
          state.hp = Math.min(state.maxHp, state.hp + 1);
        }
      }
    }
    const critMult = syn.beam ? 2.2 : 1.75;
    const blastMult = syn.blast && cfg.family === '爆破' ? 1.2 : 1.0;
    const dmg = cfg.damage * starMult * state.dmgMult * blastMult * (isCrit ? critMult : 1.0);
    const muzzleX = state.pos.x + Math.sin(state.aimAngle) * 1.05 + Math.cos(state.aimAngle) * 0.55;
    const muzzleZ = state.pos.z + Math.cos(state.aimAngle) * 1.05 - Math.sin(state.aimAngle) * 0.55;

    const arch = cfg.archetype || wSlot.id;
    const wHex = cfg.color ? parseInt(cfg.color.replace('#', ''), 16) : 0x67e8f9;

    if (arch === 'welder') {
      const bolts = wSlot.star >= 3 ? 3 : wSlot.star === 2 ? 2 : 1;
      for (let i = 0; i < bolts; i++) {
        const off = bolts === 1 ? 0 : (i - (bolts - 1) * 0.5) * 0.08;
        spawnBullet(muzzleX, muzzleZ, state.aimAngle + off, dmg, wSlot.star >= 3 ? 1 : 0, false, wHex, isCrit);
      }
      particles.spawnBurst(muzzleX, 1.18, muzzleZ, wHex, 3, 7, 0.55);
      sfx.playCoilgunShot((state.pos.x - muzzleX) * -0.04);
    } else if (arch === 'cannon') {
      const shots = wSlot.star >= 3 ? 2 : 1;
      for (let i = 0; i < shots; i++) {
        const off = shots === 1 ? 0 : (i - 0.5) * 0.06;
        spawnBullet(muzzleX, muzzleZ, state.aimAngle + off, dmg, 3 + wSlot.star, false, wHex, isCrit);
      }
      particles.spawnBurst(muzzleX, 1.18, muzzleZ, wHex, 5, 9, 0.7);
      sfx.playSniperShot();
    } else if (arch === 'scatter') {
      const pellets = 3 + wSlot.star;
      for (let i = 0; i < pellets; i++) {
        const off = (i - (pellets - 1) * 0.5) * 0.14 + (Math.random() - 0.5) * 0.04;
        spawnBullet(muzzleX, muzzleZ, state.aimAngle + off, dmg, 0, true, wHex, isCrit);
      }
      particles.spawnBurst(muzzleX, 1.18, muzzleZ, wHex, 6, 9, 0.7);
      sfx.playCoilgunShot((state.pos.x - muzzleX) * -0.04);
    } else if (arch === 'missile') {
      const count = wSlot.star >= 2 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const side = i === 0 ? -0.45 : 0.45;
        spawnMissile(state.pos.x, state.pos.z, state.aimAngle + side, dmg);
      }
      sfx.playMissileLaunch();
    } else if (arch === 'tesla') {
      const jumps = 3 + wSlot.star + state.bonusChainArcs + (syn.electro ? 2 : 0);
      const hitFirst = enemyMgr.findNearestEnemy(state.pos.x, state.pos.z, 19);
      if (hitFirst) {
        const ty = hitFirst.type === 'drone' || hitFirst.type === 'hive_boss' ? 2.6 : 0.8;
        spawnLightningArc(muzzleX, 1.25, muzzleZ, hitFirst.x, ty, hitFirst.z, wHex);
        enemyMgr.damageSingleTarget(hitFirst, dmg, isCrit);
        enemyMgr.triggerChainLightning(hitFirst.x, ty, hitFirst.z, dmg * 0.85, jumps, spawnLightningArc, hitFirst.id);
        sfx.playZap();
      }
    } else if (arch === 'laser') {
      spawnLaserBeam(muzzleX, muzzleZ, state.aimAngle, 0.8 + wSlot.star * 0.35);
      enemyMgr.damageLineRay(muzzleX, muzzleZ, Math.sin(state.aimAngle), Math.cos(state.aimAngle), 27, 1.35, dmg, isCrit);
      particles.spawnBurst(muzzleX, 1.18, muzzleZ, wHex, 5, 9, 0.65);
      flashLightFn(muzzleX, 1.4, muzzleZ, wHex, 8, 0.08, 12);
      sfx.playSniperShot();
    }
  }

  return {
    state,
    group,
    bullets,
    spawnLightningArc,
    getSynergyStatus,
    applyMechSetup(mechId, metaUpgrades) {
      const m = MECHS[mechId] || getDefaultPilot();
      state.mechId = m.id;
      primaryMat.color.setHex(m.colorHex);
      plasmaMat.color.setHex(m.accentHex);
      plasmaMat.emissive.setHex(m.accentHex);
      ringMat.color.setHex(m.colorHex);
      selfGlow.color.setHex(m.colorHex);

      state.maxHp = m.baseHp + (metaUpgrades?.hp || 0) * 15;
      state.hp = state.maxHp;
      state.moveSpeed = m.baseSpeed * (1 + (metaUpgrades?.spd || 0) * 0.06);
      state.critChance = m.critChance;
      state.bonusChainArcs = m.bonusChainArcs || 0;
      state.critVamp = Boolean(m.critVamp);
      state.critVampCount = 0;
      state.dashRechargeTime = m.dashCd * Math.pow(0.94, metaUpgrades?.spd || 0);
      state.dmgMult = m.dmgMult + (metaUpgrades?.dmg || 0) * 0.1;
      state.sawCount = m.startSaws;
      state.weapons = [{ id: m.startWeapon, star: 1, timer: 0 }];
    },
    addOrMergeWeapon(weaponId) {
      // Check if an existing ★1 or ★2 weapon can merge!
      const sameStar1 = state.weapons.find((w) => w.id === weaponId && w.star === 1);
      if (sameStar1) {
        sameStar1.star = 2;
        const twoStarCount = state.weapons.filter((w) => w.id === weaponId && w.star === 2).length;
        if (twoStarCount >= 2) {
          // Collapse two ★2 into ★3
          let removed = 0;
          state.weapons = state.weapons.filter((w) => {
            if (w.id === weaponId && w.star === 2 && removed === 0) {
              removed++;
              return false;
            }
            return true;
          });
          const rem = state.weapons.find((w) => w.id === weaponId && w.star === 2);
          if (rem) rem.star = 3;
        }
        sfx.playMergeStar();
        return 'MERGED';
      }
      if (state.weapons.length < 4) {
        state.weapons.push({ id: weaponId, star: 1, timer: 0 });
        sfx.playShopBuy();
        return 'ADDED';
      }
      // If 4 slots full, try upgrading lowest star matching weapon or fail
      const sameStar2 = state.weapons.find((w) => w.id === weaponId && w.star === 2);
      if (sameStar2) {
        sameStar2.star = 3;
        sfx.playMergeStar();
        return 'MERGED';
      }
      return 'FULL';
    },
    resetRun(mechId, metaUpgrades) {
      state.pos.set(0, 0, 0);
      state.vel.set(0, 0, 0);
      state.chips = 0;
      state.fireRateMult = 1.0;
      state.pickupRadius = 6.8;
      state.bonusChainArcs = 0;
      state.vampOnKill = 0;
      state.takenDmgMult = 1.0;
      state.sawSpeed = 3.9;
      state.sawDamage = 48;
      state.dashShockwave = false;
      state.dashCharges = 3;
      state.dashRechargeTimer = 0;
      state.dashActiveTimer = 0;
      state.invulnTimer = 0;
      state.hitFlashTimer = 0;
      this.applyMechSetup(mechId, metaUpgrades);
      this.resetWavePositions();
    },
    resetWavePositions() {
      state.pos.set(0, 0, 0);
      state.vel.set(0, 0, 0);
      state.dashCharges = state.maxDashCharges;
      state.dashRechargeTimer = 0;
      state.dashActiveTimer = 0;
      state.invulnTimer = 0;
      group.position.copy(state.pos);
      sawMeshes.forEach((s) => { s.mesh.visible = false; s.hitCooldown.clear(); });
      arcPool.forEach((a) => { a.life = 0; a.line.visible = false; });
      beamPool.forEach((b) => { b.life = 0; b.mesh.visible = false; });
      ghostPool.forEach((g) => { g.life = 0; g.mesh.visible = false; });
      ghostSpawnTimer = 0;
      dummy.scale.set(0, 0, 0);
      dummy.updateMatrix();
      bullets.forEach((b, i) => { b.active = false; bulletMesh.setMatrixAt(i, dummy.matrix); });
      missiles.forEach((m, i) => { m.active = false; missileMesh.setMatrixAt(i, dummy.matrix); });
      bulletMesh.instanceMatrix.needsUpdate = true;
      missileMesh.instanceMatrix.needsUpdate = true;
    },
    tryDash(moveInput) {
      if (state.dashCharges <= 0 || state.dashActiveTimer > 0) return false;
      state.dashCharges -= 1;
      state.dashActiveTimer = 0.2;
      state.invulnTimer = Math.max(state.invulnTimer, 0.34);

      if (moveInput.lengthSq() > 0.01) {
        state.dashDir.copy(moveInput).normalize();
      } else {
        state.dashDir.set(Math.sin(state.aimAngle), 0, Math.cos(state.aimAngle));
      }

      sfx.playDash();
      ghostSpawnTimer = 0.045;
      spawnDashGhost();
      particles.spawnRing(state.pos.x, state.pos.z, 2.8, MECHS[state.mechId].colorHex, 0.26);
      particles.spawnBurst(state.pos.x, 0.9, state.pos.z, 0x00f0ff, 14, 11, 0.85);
      flashLightFn(state.pos.x, 1.3, state.pos.z, 0x00f0ff, 12, 0.16, 13);
      return true;
    },
    takeDamage(amount) {
      if (state.invulnTimer > 0 || state.hp <= 0) return false;
      state.hp = Math.max(0, state.hp - Math.round(amount * state.takenDmgMult));
      state.invulnTimer = 0.58;
      state.hitFlashTimer = 0.16;
      sfx.playDamageTaken();
      particles.spawnBurst(state.pos.x, 1.2, state.pos.z, 0xff284b, 14, 10, 0.9);
      return true;
    },
    update(dt, moveInput, aimWorldPos, useAutoAim, isFiringPressed, obstacles, enemyMgr) {
      if (state.invulnTimer > 0) state.invulnTimer -= dt;
      if (state.hitFlashTimer > 0) state.hitFlashTimer -= dt;
      strobePivot.rotation.y += dt * 11.0;

      // Dash Recharge with real-time progress
      if (state.dashCharges < state.maxDashCharges) {
        state.dashRechargeTimer += dt;
        if (state.dashRechargeTimer >= state.dashRechargeTime) {
          state.dashRechargeTimer = 0;
          state.dashCharges += 1;
        }
      }

      // Update Dash Afterimage Ghosts
      for (let i = 0; i < MAX_GHOSTS; i++) {
        const g = ghostPool[i];
        if (g.life <= 0) continue;
        g.life -= dt;
        if (g.life <= 0) {
          g.mesh.visible = false;
        } else {
          const r = g.life / g.maxLife;
          g.mat.opacity = r * 0.68;
          g.mesh.scale.set(0.95 + (1 - r) * 0.2, 1.0, 0.95 + (1 - r) * 0.2);
        }
      }

      // Movement / Dash
      if (state.dashActiveTimer > 0) {
        state.dashActiveTimer -= dt;
        ghostSpawnTimer -= dt;
        if (ghostSpawnTimer <= 0) {
          ghostSpawnTimer = 0.048;
          spawnDashGhost();
        }
        const dashSpeed = 29.0;
        state.pos.x += state.dashDir.x * dashSpeed * dt;
        state.pos.z += state.dashDir.z * dashSpeed * dt;
        flameMat.opacity = 0.95;
        if (state.dashShockwave && state.dashActiveTimer <= 0) {
          particles.spawnRing(state.pos.x, state.pos.z, 5.4, 0xf59e0b, 0.35);
          enemyMgr.damageInRadius(state.pos.x, state.pos.z, 5.4, 65 * state.dmgMult, 12.0, false);
        }
      } else {
        flameMat.opacity = 0;
        const targetVx = moveInput.x * state.moveSpeed;
        const targetVz = moveInput.z * state.moveSpeed;
        const accel = 1 - Math.exp(-16 * dt);
        state.vel.x = THREE.MathUtils.lerp(state.vel.x, targetVx, accel);
        state.vel.z = THREE.MathUtils.lerp(state.vel.z, targetVz, accel);
        state.pos.x += state.vel.x * dt;
        state.pos.z += state.vel.z * dt;
      }

      resolveWorldCollision(state.pos, 0.78, obstacles);
      group.position.copy(state.pos);

      // Smart Auto-Aim (for mobile/touch or idle mouse) vs Manual Mouse Aim
      let targetAimX = aimWorldPos.x;
      let targetAimZ = aimWorldPos.z;
      if (useAutoAim) {
        const nearest = enemyMgr.findNearestEnemy(state.pos.x, state.pos.z, 30);
        if (nearest) {
          targetAimX = nearest.x;
          targetAimZ = nearest.z;
        } else if (moveInput.lengthSq() > 0.01) {
          targetAimX = state.pos.x + moveInput.x * 10;
          targetAimZ = state.pos.z + moveInput.z * 10;
        }
      }

      const dx = targetAimX - state.pos.x;
      const dz = targetAimZ - state.pos.z;
      if (dx * dx + dz * dz > 0.01) {
        state.aimAngle = Math.atan2(dx, dz);
      }
      bodyGroup.rotation.y = state.aimAngle;
      footGroup.rotation.y = state.aimAngle;

      const speedMag = Math.hypot(state.vel.x, state.vel.z);
      if (speedMag > 0.5) {
        state.walkPhase += dt * speedMag * 1.15;
        leftLeg.rotation.x = Math.sin(state.walkPhase) * 0.42;
        rightLeg.rotation.x = -Math.sin(state.walkPhase) * 0.42;
        torso.position.y = 1.25 + Math.abs(Math.sin(state.walkPhase)) * 0.06;
      } else {
        leftLeg.rotation.x *= 0.85;
        rightLeg.rotation.x *= 0.85;
        torso.position.y = 1.25;
      }

      if (state.hitFlashTimer > 0) {
        visor.material.emissive.setHex(0xff284b);
      } else if (state.hp < state.maxHp * 0.35) {
        visor.material.emissive.setHex(0xff3b00);
      } else {
        visor.material.emissive.setHex(MECHS[state.mechId].accentHex);
      }

      // Orbiting Saws
      if (state.sawCount > 0) {
        state.sawOrbitAngle += dt * state.sawSpeed;
        const orbitR = 3.15;
        for (let i = 0; i < 6; i++) {
          const sItem = sawMeshes[i];
          if (i >= state.sawCount) {
            sItem.mesh.visible = false;
            continue;
          }
          sItem.mesh.visible = true;
          const ang = state.sawOrbitAngle + (i / state.sawCount) * Math.PI * 2;
          const lx = Math.cos(ang) * orbitR;
          const lz = Math.sin(ang) * orbitR;
          sItem.mesh.position.set(lx, 0, lz);
          sItem.mesh.rotation.y -= dt * 22;

          for (const [eid, cd] of sItem.hitCooldown.entries()) {
            if (cd - dt <= 0) sItem.hitCooldown.delete(eid);
            else sItem.hitCooldown.set(eid, cd - dt);
          }

          const wx = state.pos.x + lx;
          const wz = state.pos.z + lz;
          const sliced = enemyMgr.sliceWithSaw(wx, wz, 1.35, state.sawDamage * state.dmgMult, sItem.hitCooldown);
          if (sliced > 0) {
            particles.spawnBurst(wx, 0.85, wz, 0xffaa00, 6, 9, 0.75);
            sfx.playSawHit();
          }
        }
      }

      // Fade 3D Lightning Arcs & Beams
      for (let i = 0; i < MAX_ARCS; i++) {
        const a = arcPool[i];
        if (a.life > 0) {
          a.life -= dt;
          a.mat.opacity = Math.max(0, a.life / 0.16);
          if (a.life <= 0) a.line.visible = false;
        }
      }
      for (let i = 0; i < MAX_BEAMS; i++) {
        const b = beamPool[i];
        if (b.life > 0) {
          b.life -= dt;
          b.mat.opacity = Math.max(0, b.life / 0.18);
          if (b.life <= 0) b.mesh.visible = false;
        }
      }

      // Multi-Weapon Firing
      const shouldFire = state.autoFire || isFiringPressed;
      for (let i = 0; i < state.weapons.length; i++) {
        const w = state.weapons[i];
        if (w.timer > 0) w.timer -= dt;
        if (shouldFire && w.timer <= 0) {
          const cfg = WEAPONS[w.id];
          w.timer = 1 / (cfg.fireRate * state.fireRateMult);
          fireWeaponSlot(w, enemyMgr);
        }
      }

      // Update Standard Bullets
      let anyBullet = false;
      for (let i = 0; i < MAX_BULLETS; i++) {
        const b = bullets[i];
        if (!b.active) continue;
        anyBullet = true;
        b.life -= dt;
        b.x += b.vx * dt;
        b.z += b.vz * dt;

        if (b.life <= 0 || pointHitsObstacle(b.x, b.z, obstacles)) {
          if (pointHitsObstacle(b.x, b.z, obstacles)) {
            particles.spawnBurst(b.x, b.y, b.z, b.explosive ? 0xff8800 : 0x00f0ff, 5, 7, 0.55);
          }
          b.active = false;
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          bulletMesh.setMatrixAt(i, dummy.matrix);
          continue;
        }

        const syn = getSynergyStatus();
        const chainBonus = state.bonusChainArcs + (syn.electro ? 2 : 0);
        const hitResult = enemyMgr.checkBulletHit(b, chainBonus, spawnLightningArc);
        if (hitResult) {
          if (b.explosive) {
            const expR = syn.blast ? 3.25 : 2.4;
            particles.spawnRing(b.x, b.z, expR, 0xff7700, 0.24);
            particles.spawnBurst(b.x, 0.9, b.z, 0xff9d00, 10, 11, 0.85);
            enemyMgr.damageInRadius(b.x, b.z, expR, b.damage * 0.65, 6, false);
          }
          if (b.pierce <= 0) {
            b.active = false;
            dummy.scale.set(0, 0, 0);
            dummy.updateMatrix();
            bulletMesh.setMatrixAt(i, dummy.matrix);
            continue;
          } else {
            b.pierce -= 1;
          }
        }

        dummy.position.set(b.x, b.y, b.z);
        dummy.lookAt(b.x + b.vx, b.y, b.z + b.vz);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        bulletMesh.setMatrixAt(i, dummy.matrix);
      }
      if (anyBullet) bulletMesh.instanceMatrix.needsUpdate = true;

      // Update Homing Micro-Missiles
      let anyMissile = false;
      for (let i = 0; i < MAX_MISSILES; i++) {
        const m = missiles[i];
        if (!m.active) continue;
        anyMissile = true;
        m.life -= dt;

        // Curve toward nearest active enemy!
        const target = enemyMgr.findNearestEnemy(m.x, m.z, 26);
        if (target) {
          const tdx = target.x - m.x;
          const tdz = target.z - m.z;
          const td = Math.hypot(tdx, tdz) || 0.01;
          const desiredVx = (tdx / td) * m.speed;
          const desiredVz = (tdz / td) * m.speed;
          const turn = 1 - Math.exp(-7.5 * dt);
          m.vx = THREE.MathUtils.lerp(m.vx, desiredVx, turn);
          m.vz = THREE.MathUtils.lerp(m.vz, desiredVz, turn);
        }

        m.x += m.vx * dt;
        m.z += m.vz * dt;
        m.sparkTimer -= dt;
        if (m.sparkTimer <= 0) {
          m.sparkTimer = 0.05;
          particles.spawnSpark(m.x, m.y, m.z, -m.vx * 0.15, 1, -m.vz * 0.15, 0xff7700, 0.22, 0.7);
        }

        let exploded = m.life <= 0;
        if (!exploded && target) {
          const dist = Math.hypot(target.x - m.x, target.z - m.z);
          if (dist < (target.radius || 0.7) + 0.65) exploded = true;
        }

        if (exploded) {
          const synM = getSynergyStatus();
          const mRadius = synM.blast ? 4.05 : 3.0;
          m.active = false;
          particles.spawnRing(m.x, m.z, mRadius, 0xff5500, 0.3);
          particles.spawnBurst(m.x, 1.0, m.z, 0xff8800, 16, 13, 1.0);
          flashLightFn(m.x, 1.8, m.z, 0xff7700, 18, 0.18, 15);
          enemyMgr.damageInRadius(m.x, m.z, mRadius, m.damage, 8, false);
          sfx.playGravitonExplosion(0.42);
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          missileMesh.setMatrixAt(i, dummy.matrix);
          continue;
        }

        dummy.position.set(m.x, m.y, m.z);
        dummy.lookAt(m.x + m.vx, m.y, m.z + m.vz);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        missileMesh.setMatrixAt(i, dummy.matrix);
      }
      if (anyMissile) missileMesh.instanceMatrix.needsUpdate = true;
    },
  };
}
