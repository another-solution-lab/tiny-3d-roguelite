import * as THREE from 'three';
import { ARENA_HALF_SIZE } from '../engine/scene.js';
import { t } from '../i18n/i18n.js';
import { sfx } from '../audio/sfxSynth.js';

export function createStratagemManager(scene, particles, flashLightFn, cameraCtrl, postProc, onSynergyBanner, spawnArcFn) {
  function makeStratagem(baseKey, evolvedKey, stats) {
    return {
      get name() { return t(this.evolved ? evolvedKey : baseKey); },
      ...stats,
    };
  }

  function resetStratagemDefs(target) {
    target.q = makeStratagem('stratQTitle', 'stratQTitleEvolved', { cd: 0, maxCd: 7.2, radius: 5.8, damage: 340, color: 0x00f0ff, evolved: false });
    target.e = makeStratagem('stratETitle', 'stratETitleEvolved', { cd: 0, maxCd: 9.5, radius: 14.5, duration: 3.8, color: 0xa855f7, evolved: false });
    target.r = makeStratagem('stratRTitle', 'stratRTitleEvolved', { cd: 0, maxCd: 8.2, radius: 4.4, damage: 185, count: 6, color: 0xff9d00, evolved: false });
  }

  const stratagems = {};
  resetStratagemDefs(stratagems);

  const activeBeacons = [];
  const activeLances = [];
  const activeVortices = [];
  const activeMines = [];
  const activeClusters = [];

  let totalStratagemKills = 0;

  const skyLineGeo = new THREE.CylinderGeometry(0.09, 0.09, 48, 8);
  skyLineGeo.translate(0, 24, 0);
  const ringGeo = new THREE.RingGeometry(0.92, 1.0, 40).rotateX(-Math.PI / 2);
  const helixRingGeo = new THREE.TorusGeometry(2.2, 0.085, 8, 28).rotateX(Math.PI / 2);
  const accretionGeoA = new THREE.TorusGeometry(2.45, 0.11, 10, 40);
  const accretionGeoB = new THREE.TorusGeometry(3.25, 0.075, 8, 44);

  // Live 3D Manual Drag-Aim Preview Reticle (for hold-drag skill aiming on mobile!)
  const aimPreviewGroup = new THREE.Group();
  const aimOuterMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.92, side: THREE.DoubleSide });
  const aimFillMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.18, side: THREE.DoubleSide });
  const aimOuter = new THREE.Mesh(ringGeo, aimOuterMat);
  const aimFill = new THREE.Mesh(new THREE.CircleGeometry(0.92, 32).rotateX(-Math.PI / 2), aimFillMat);
  aimOuter.position.y = 0.09;
  aimFill.position.y = 0.07;
  aimPreviewGroup.add(aimOuter, aimFill);
  aimPreviewGroup.visible = false;
  scene.add(aimPreviewGroup);

  function createBeaconVisual(colorHex, targetRadius) {
    const g = new THREE.Group();
    const beam = new THREE.Mesh(
      skyLineGeo,
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })
    );
    const ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    ring.position.y = 0.06;
    ring.scale.setScalar(targetRadius);

    const puck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.14, 12),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    puck.position.y = 0.1;

    g.add(beam, ring, puck);
    scene.add(g);
    return { g, beam, ring, puck };
  }

  function deployOrbitalLance(x, z, enemyMgr) {
    const cfg = stratagems.q;
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const hasSynergy = activeVortices.some((v) => Math.hypot(v.x - x, v.z - z) < v.radius * 0.85);
    const coreMat = new THREE.MeshBasicMaterial({
      color: hasSynergy ? new THREE.Color(2.2, 1.9, 1.1) : new THREE.Color(1.4, 2.0, 2.2),
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sheathMat = new THREE.MeshBasicMaterial({
      color: hasSynergy ? 0xffd700 : 0x00f0ff,
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const helixMat = new THREE.MeshBasicMaterial({
      color: hasSynergy ? 0xd946ef : 0x67e8f9,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const beamGroups = [];
    const helixRings = [];
    const beamCount = cfg.evolved ? 3 : 1;
    const orbitRadius = cfg.evolved ? 3.8 : 0;

    for (let i = 0; i < beamCount; i++) {
      const sub = new THREE.Group();
      const ang = (i / beamCount) * Math.PI * 2;
      sub.position.set(Math.cos(ang) * orbitRadius, 0, Math.sin(ang) * orbitRadius);

      const core = new THREE.Mesh(new THREE.CylinderGeometry(cfg.evolved ? 0.88 : 1.15, cfg.evolved ? 1.1 : 1.45, 65, 16), coreMat);
      core.position.y = 32.5;
      const sheath = new THREE.Mesh(new THREE.CylinderGeometry(cfg.evolved ? 2.0 : 2.75, cfg.evolved ? 2.5 : 3.4, 65, 18, 1, true), sheathMat);
      sheath.position.y = 32.5;
      sub.add(core, sheath);

      for (let h = 0; h < 4; h++) {
        const hr = new THREE.Mesh(helixRingGeo, helixMat);
        hr.position.y = 1.6 + h * 3.4;
        hr.rotation.z = (h % 2 === 0 ? 1 : -1) * 0.24;
        hr.scale.setScalar(cfg.evolved ? 0.85 : 1.05 + h * 0.12);
        sub.add(hr);
        helixRings.push({ mesh: hr, baseIdx: h, dir: h % 2 === 0 ? 1 : -1 });
      }

      g.add(sub);
      beamGroups.push(sub);
    }
    scene.add(g);

    const effRadius = (cfg.evolved ? cfg.radius * 1.35 : cfg.radius) * (hasSynergy ? 1.25 : 1);
    const effDmg = cfg.damage * (hasSynergy ? 1.6 : 1);

    sfx.playOrbitalLance();
    cameraCtrl.addTrauma(hasSynergy || cfg.evolved ? 0.78 : 0.56);
    postProc.triggerImpact(hasSynergy || cfg.evolved ? 0.032 : 0.021);
    flashLightFn(x, 6.0, z, hasSynergy ? 0xffd700 : 0x00f0ff, 110, 1.05, 48);

    // Multi-layer transparent shockwaves + Blast Sphere + Sky Pillar (Center stays clear!)
    particles.spawnBlastSphere(x, 0.9, z, effRadius * 0.72, hasSynergy ? 0xffd700 : 0x00f0ff, 0.44);
    particles.spawnShockPillar(x, z, effRadius * 0.62, 24, hasSynergy ? 0xd946ef : 0x00f0ff, 0.56);
    particles.spawnRing(x, z, effRadius * 1.55, hasSynergy ? 0xffd700 : 0x00f0ff, 0.55);
    particles.spawnRing(x, z, effRadius * 0.92, 0xffffff, 0.3);
    particles.spawnScorch(x, z, effRadius * 0.72, hasSynergy ? 0xa855f7 : 0x00ccff);
    particles.spawnBurst(x, 1.1, z, hasSynergy ? 0xffd700 : 0x00f0ff, 44, 21, 1.4);

    if (hasSynergy && spawnArcFn) {
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2 + Math.random() * 0.3;
        const rOut = 5.5 + Math.random() * 4.5;
        spawnArcFn(x, 1.8, z, x + Math.cos(ang) * rOut, 0.6, z + Math.sin(ang) * rOut, a % 2 === 0 ? 0xffd700 : 0xd946ef);
      }
    }

    const hits = enemyMgr.damageInRadius(x, z, effRadius, effDmg, 14, true);
    if (hasSynergy && hits > 0) {
      onSynergyBanner(t('synergyQAlert'));
      particles.spawnBurst(x, 2.2, z, 0xffd700, 32, 24, 1.45);
    }

    const totalLife = cfg.evolved ? 2.2 : 1.15;
    activeLances.push({
      g, beamGroups, helixRings, coreMat, sheathMat, helixMat,
      x, z,
      radius: effRadius,
      evolved: cfg.evolved,
      hasSynergy,
      life: totalLife,
      maxLife: totalLife,
      tickTimer: 0.2,
    });
  }

  function deploySingularity(x, z) {
    const cfg = stratagems.e;
    const g = new THREE.Group();
    g.position.set(x, 1.35, z);

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0x03000a })
    );
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(1.42, 20, 20),
      new THREE.MeshBasicMaterial({
        color: cfg.evolved ? new THREE.Color(1.7, 0.35, 2.1) : new THREE.Color(1.3, 0.35, 1.9),
        transparent: true,
        opacity: 0.44,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const accretionA = new THREE.Mesh(
      accretionGeoA,
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 0.4, 2.0), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    accretionA.rotation.set(0.55, 0, 0.22);
    const accretionB = new THREE.Mesh(
      accretionGeoB,
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1.6, 2.0), transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    accretionB.rotation.set(-0.48, 0.3, -0.38);

    const disk = new THREE.Mesh(
      new THREE.RingGeometry(1.3, 3.4, 36).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xd946ef, transparent: true, opacity: 0.65, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    const pullOutline = new THREE.Mesh(
      new THREE.RingGeometry(cfg.radius - 0.16, cfg.radius, 48).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false })
    );
    pullOutline.position.y = -1.28;

    g.add(core, halo, accretionA, accretionB, disk, pullOutline);
    scene.add(g);

    sfx.playSingularityOpen();
    flashLightFn(x, 2.8, z, 0xa855f7, 55, 1.6, 28);
    particles.spawnRing(x, z, cfg.radius, 0xa855f7, 0.55);
    particles.spawnBlastSphere(x, 1.35, z, 4.4, 0xa855f7, 0.36);

    activeVortices.push({
      g, disk, halo, accretionA, accretionB,
      x, z,
      radius: cfg.radius,
      evolved: cfg.evolved,
      life: cfg.duration,
      maxLife: cfg.duration,
      tickTimer: 0.2,
      zapTimer: 0.28,
    });
  }

  function deployGravitonMines(x, z) {
    const cfg = stratagems.r;
    const n = cfg.evolved ? cfg.count + 2 : cfg.count;
    const spreadR = 3.6;

    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2;
      const mx = THREE.MathUtils.clamp(x + Math.cos(ang) * spreadR, -ARENA_HALF_SIZE + 1, ARENA_HALF_SIZE - 1);
      const mz = THREE.MathUtils.clamp(z + Math.sin(ang) * spreadR, -ARENA_HALF_SIZE + 1, ARENA_HALF_SIZE - 1);

      const g = new THREE.Group();
      g.position.set(mx, 0.45, mz);
      const body = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 0.85, 0.15) })
      );
      const glow = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.72, 20).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.88, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      glow.position.y = -0.38;
      g.add(body, glow);
      scene.add(g);

      particles.spawnSpark(mx, 2.2, mz, 0, -6, 0, 0xffaa00, 0.25, 1.1);
      activeMines.push({
        g, body, glow,
        x: mx, z: mz,
        radius: cfg.radius,
        damage: cfg.damage,
        evolved: cfg.evolved,
        armTimer: 0.22,
        fuseTimer: 1.85 + i * 0.12,
      });
    }
    particles.spawnRing(x, z, 4.8, 0xffaa00, 0.35);
    particles.spawnBurst(x, 1.0, z, 0xff9d00, 14, 12, 1.0);
  }

  function spawnClusterBomblets(x, z, damage) {
    for (let i = 0; i < 3; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 2.5 + Math.random() * 2.5;
      const tx = THREE.MathUtils.clamp(x + Math.cos(ang) * dist, -ARENA_HALF_SIZE + 1, ARENA_HALF_SIZE - 1);
      const tz = THREE.MathUtils.clamp(z + Math.sin(ang) * dist, -ARENA_HALF_SIZE + 1, ARENA_HALF_SIZE - 1);
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xff5500 })
      );
      mesh.position.set(x, 0.5, z);
      scene.add(mesh);
      activeClusters.push({
        mesh,
        sx: x, sz: z,
        tx, tz,
        elapsed: 0,
        duration: 0.42 + Math.random() * 0.15,
        damage: damage * 0.72,
      });
    }
  }

  return {
    stratagems,
    getTotalStratagemKills: () => totalStratagemKills,
    addStratagemKill: () => { totalStratagemKills++; },
    showAimPreview(key, tx, tz) {
      const s = stratagems[key?.toLowerCase()];
      if (!s) return;
      const r = key.toLowerCase() === 'e' ? s.radius * 0.45 : s.radius;
      aimOuterMat.color.setHex(s.color);
      aimFillMat.color.setHex(s.color);
      aimPreviewGroup.scale.setScalar(r);
      aimPreviewGroup.position.set(
        THREE.MathUtils.clamp(tx, -ARENA_HALF_SIZE + 2, ARENA_HALF_SIZE - 2),
        0,
        THREE.MathUtils.clamp(tz, -ARENA_HALF_SIZE + 2, ARENA_HALF_SIZE - 2)
      );
      aimPreviewGroup.visible = true;
    },
    hideAimPreview() {
      aimPreviewGroup.visible = false;
    },
    reduceCooldowns(mult) {
      ['q', 'e', 'r'].forEach((k) => {
        stratagems[k].maxCd = Math.max(2.5, stratagems[k].maxCd * mult);
      });
    },
    clearField() {
      ['q', 'e', 'r'].forEach((k) => { stratagems[k].cd = 0; });
      aimPreviewGroup.visible = false;
      activeBeacons.forEach((b) => scene.remove(b.vis.g));
      activeLances.forEach((l) => scene.remove(l.g));
      activeVortices.forEach((v) => scene.remove(v.g));
      activeMines.forEach((m) => scene.remove(m.g));
      activeClusters.forEach((c) => scene.remove(c.mesh));
      activeBeacons.length = 0;
      activeLances.length = 0;
      activeVortices.length = 0;
      activeMines.length = 0;
      activeClusters.length = 0;
    },
    tryCall(key, playerPos, aimWorldPos) {
      const k = key.toLowerCase();
      const s = stratagems[k];
      if (!s || s.cd > 0) return false;

      const dx = aimWorldPos.x - playerPos.x;
      const dz = aimWorldPos.z - playerPos.z;
      const dist = Math.hypot(dx, dz);
      const maxThrow = 24;
      let tx = aimWorldPos.x;
      let tz = aimWorldPos.z;
      if (dist > maxThrow) {
        tx = playerPos.x + (dx / dist) * maxThrow;
        tz = playerPos.z + (dz / dist) * maxThrow;
      }
      tx = THREE.MathUtils.clamp(tx, -ARENA_HALF_SIZE + 2, ARENA_HALF_SIZE - 2);
      tz = THREE.MathUtils.clamp(tz, -ARENA_HALF_SIZE + 2, ARENA_HALF_SIZE - 2);

      s.cd = s.maxCd;
      sfx.playBeaconToss();
      particles.spawnRing(tx, tz, k === 'e' ? 4.2 : s.radius * 0.75, s.color, 0.32);

      const vis = createBeaconVisual(s.color, k === 'e' ? s.radius * 0.4 : s.radius);
      vis.g.position.set(playerPos.x, 0, playerPos.z);

      activeBeacons.push({
        key: k,
        vis,
        startX: playerPos.x,
        startZ: playerPos.z,
        targetX: tx,
        targetZ: tz,
        flightTime: 0.12,
        lockTime: 0.25,
        elapsed: 0,
      });
      return true;
    },
    update(dt, elapsed, enemyMgr) {
      ['q', 'e', 'r'].forEach((k) => {
        if (stratagems[k].cd > 0) {
          stratagems[k].cd = Math.max(0, stratagems[k].cd - dt);
        }
      });

      // Flying / Locking Beacons
      for (let i = activeBeacons.length - 1; i >= 0; i--) {
        const b = activeBeacons[i];
        b.elapsed += dt;
        if (b.elapsed < b.flightTime) {
          const p = b.elapsed / b.flightTime;
          const curX = THREE.MathUtils.lerp(b.startX, b.targetX, p);
          const curZ = THREE.MathUtils.lerp(b.startZ, b.targetZ, p);
          const arcY = Math.sin(p * Math.PI) * 3.5;
          b.vis.g.position.set(curX, 0, curZ);
          b.vis.puck.position.y = 0.1 + arcY;
          b.vis.beam.visible = false;
        } else {
          b.vis.g.position.set(b.targetX, 0, b.targetZ);
          b.vis.puck.position.y = 0.1;
          b.vis.beam.visible = true;
          const lockProgress = (b.elapsed - b.flightTime) / b.lockTime;
          b.vis.ring.scale.setScalar(
            (b.key === 'e' ? stratagems.e.radius * 0.4 : stratagems[b.key].radius) * (1.25 - lockProgress * 0.25)
          );

          if (b.elapsed >= b.flightTime + b.lockTime) {
            scene.remove(b.vis.g);
            activeBeacons.splice(i, 1);

            if (b.key === 'q') deployOrbitalLance(b.targetX, b.targetZ, enemyMgr);
            else if (b.key === 'e') deploySingularity(b.targetX, b.targetZ);
            else if (b.key === 'r') deployGravitonMines(b.targetX, b.targetZ);
          }
        }
      }

      // Active Orbital Lances (Single or 3-Beam Sweeping Matrix + Double Helix Rings!)
      for (let i = activeLances.length - 1; i >= 0; i--) {
        const l = activeLances[i];
        l.life -= dt;
        const ratio = Math.max(0, l.life / l.maxLife);
        if (l.evolved) {
          l.g.rotation.y += dt * 3.4;
        }
        l.beamGroups.forEach((bg) => {
          bg.children[0].scale.set(ratio, 1, ratio);
          bg.children[1].scale.set(0.65 + (1 - ratio) * 0.85, 1, 0.65 + (1 - ratio) * 0.85);
        });
        if (l.helixRings) {
          l.helixRings.forEach((hr) => {
            hr.mesh.rotation.y += dt * 9 * hr.dir;
            hr.mesh.position.y = Math.max(0.25, ((1.6 + hr.baseIdx * 3.4 - (1 - ratio) * 6.5) % 14 + 14) % 14);
            hr.mesh.scale.setScalar((0.7 + ratio * 0.6) * (l.evolved ? 0.88 : 1.05));
          });
        }
        l.coreMat.opacity = ratio;
        l.sheathMat.opacity = ratio * 0.55;
        if (l.helixMat) l.helixMat.opacity = ratio * 0.9;

        l.tickTimer -= dt;
        if (l.tickTimer <= 0 && l.life > 0.15) {
          l.tickTimer = 0.2;
          if (l.evolved) {
            const worldPts = [];
            l.beamGroups.forEach((bg) => {
              const worldPos = new THREE.Vector3();
              bg.getWorldPosition(worldPos);
              worldPts.push(worldPos);
              enemyMgr.damageInRadius(worldPos.x, worldPos.z, 3.6, 110, 5, true);
              particles.spawnBurst(worldPos.x, 0.5, worldPos.z, 0x00f0ff, 8, 10, 0.85);
            });
            if (spawnArcFn && worldPts.length === 3) {
              for (let k = 0; k < 3; k++) {
                const a = worldPts[k];
                const b = worldPts[(k + 1) % 3];
                spawnArcFn(a.x, 2.0, a.z, b.x, 2.0, b.z, 0x67e8f9);
              }
            }
          } else {
            enemyMgr.damageInRadius(l.x, l.z, l.radius * 0.78, 75, 4, true);
            particles.spawnBurst(l.x, 0.5, l.z, l.hasSynergy ? 0xffd700 : 0x00f0ff, 10, 11, 0.95);
          }
        }

        if (l.life <= 0) {
          scene.remove(l.g);
          activeLances.splice(i, 1);
        }
      }

      // Active Singularity Vortices (+ Swirling Accretion Discs, Inward Vortex Dust & Lightning Web!)
      for (let i = activeVortices.length - 1; i >= 0; i--) {
        const v = activeVortices[i];
        v.life -= dt;
        v.disk.rotation.z += dt * 8.5;
        if (v.accretionA) {
          v.accretionA.rotation.y += dt * 5.8;
          v.accretionA.rotation.z += dt * 2.2;
        }
        if (v.accretionB) {
          v.accretionB.rotation.x -= dt * 4.4;
          v.accretionB.rotation.y -= dt * 4.8;
        }
        const nearCollapse = v.life < 0.25 ? Math.max(0.3, v.life / 0.25) : 1 + Math.sin(elapsed * 14) * 0.09;
        v.halo.scale.setScalar(nearCollapse);

        enemyMgr.applyGravityPull(v.x, v.z, v.radius, 12.0, dt);

        if (Math.random() < 0.85) {
          particles.spawnVortexSpark(v.x, v.z, v.radius * 0.78, Math.random() < 0.35 ? 0x00f0ff : 0xd946ef, 0.65, 1.25);
        }

        v.tickTimer -= dt;
        if (v.tickTimer <= 0) {
          v.tickTimer = 0.35;
          enemyMgr.damageInRadius(v.x, v.z, 3.8, 25, 0, true);
        }

        // Lightning web zaps across any nearby trapped targets
        v.zapTimer -= dt;
        if (v.zapTimer <= 0) {
          v.zapTimer = v.evolved ? 0.2 : 0.36;
          const maxZaps = v.evolved ? 4 : 2;
          let zapped = 0;
          const targets = enemyMgr.getAllActiveTargets();
          for (let ti = 0; ti < targets.length && zapped < maxZaps; ti++) {
            const e = targets[ti].e;
            if ((e.x - v.x) ** 2 + (e.z - v.z) ** 2 < 85) {
              const ty = e.type === 'drone' || e.type === 'hive_boss' ? 2.5 : 0.85;
              if (spawnArcFn) spawnArcFn(v.x, 1.5, v.z, e.x, ty, e.z, zapped % 2 === 0 ? 0xe879f9 : 0x67e8f9);
              if (v.evolved) enemyMgr.damageInRadius(e.x, e.z, 1.2, 65, 0, true);
              zapped++;
            }
          }
          if (zapped > 0) sfx.playZap();
        }

        if (v.life <= 0) {
          particles.spawnBlastSphere(v.x, 1.35, v.z, 6.4, v.evolved ? 0xd946ef : 0xa855f7, 0.45);
          particles.spawnShockPillar(v.x, v.z, 3.8, 17, 0xd946ef, 0.48);
          particles.spawnRing(v.x, v.z, 7.8, 0x00f0ff, 0.46);
          particles.spawnRing(v.x, v.z, 5.2, 0xffffff, 0.28);
          particles.spawnBurst(v.x, 1.4, v.z, 0xd946ef, 32, 19, 1.3);
          cameraCtrl.addTrauma(0.32);
          enemyMgr.damageInRadius(v.x, v.z, 5.5, 115, -6, true);
          scene.remove(v.g);
          activeVortices.splice(i, 1);
        }
      }

      // Active Graviton Mines (Volumetric Fireball Spheres + Plasma Pillars + Synergies!)
      for (let i = activeMines.length - 1; i >= 0; i--) {
        const m = activeMines[i];
        m.body.rotation.y += dt * 5;
        m.body.position.y = 0.1 + Math.sin(elapsed * 7 + i) * 0.14;
        if (m.glow) {
          m.glow.scale.setScalar(0.88 + Math.sin(elapsed * 18 + i) * 0.28);
        }

        if (m.armTimer > 0) {
          m.armTimer -= dt;
          continue;
        }
        m.fuseTimer -= dt;

        let triggered = m.fuseTimer <= 0;
        if (!triggered) {
          const targets = enemyMgr.getAllActiveTargets();
          for (let ti = 0; ti < targets.length; ti++) {
            const e = targets[ti].e;
            const r = e.radius > 1.2 ? 3.3 : 2.5;
            if ((e.x - m.x) ** 2 + (e.z - m.z) ** 2 < r * r) {
              triggered = true;
              break;
            }
          }
        }

        if (triggered) {
          const hasSynergy = activeVortices.some((v) => Math.hypot(v.x - m.x, v.z - m.z) < v.radius * 0.85);
          const blastDmg = hasSynergy ? m.damage * 1.45 : m.damage;
          const blastR = hasSynergy ? m.radius * 1.25 : m.radius;

          const hits = enemyMgr.damageInRadius(m.x, m.z, blastR, blastDmg, 16, true);
          particles.spawnBlastSphere(m.x, 0.8, m.z, blastR * 0.95, hasSynergy ? 0xffd700 : 0xff6b00, 0.36);
          particles.spawnShockPillar(m.x, m.z, blastR * 0.52, hasSynergy ? 16 : 10, hasSynergy ? 0xd946ef : 0xff7700, 0.4);
          particles.spawnRing(m.x, m.z, blastR * 1.42, hasSynergy ? 0xffd700 : 0xff9d00, 0.42);
          particles.spawnBurst(m.x, 0.7, m.z, hasSynergy ? 0xffd700 : 0xff8800, 26, 17, 1.25);
          particles.spawnDebris(m.x, 0.6, m.z, 5, 11);
          particles.spawnScorch(m.x, m.z, blastR * 0.55, hasSynergy ? 0xd946ef : 0xff6b00);
          flashLightFn(m.x, 2.5, m.z, hasSynergy ? 0xffd700 : 0xff9d00, 46, 0.35, 24);
          sfx.playGravitonExplosion(hasSynergy ? 1.15 : 0.78);
          cameraCtrl.addTrauma(hasSynergy ? 0.35 : 0.24);
          postProc.triggerImpact(hasSynergy ? 0.022 : 0.012);

          if (hasSynergy && spawnArcFn) {
            for (let a = 0; a < 2; a++) {
              const ang = Math.random() * Math.PI * 2;
              spawnArcFn(m.x, 1.2, m.z, m.x + Math.cos(ang) * 4.5, 0.5, m.z + Math.sin(ang) * 4.5, 0xffd700);
            }
          }

          if (m.evolved) {
            spawnClusterBomblets(m.x, m.z, blastDmg);
          }

          if (hasSynergy && hits >= 4) {
            onSynergyBanner(t('synergyRAlert'));
          }

          scene.remove(m.g);
          activeMines.splice(i, 1);
        }
      }

      // Secondary Cluster Bomblets (Flame Comet Trails!)
      for (let i = activeClusters.length - 1; i >= 0; i--) {
        const c = activeClusters[i];
        c.elapsed += dt;
        const p = Math.min(1, c.elapsed / c.duration);
        const curX = THREE.MathUtils.lerp(c.sx, c.tx, p);
        const curY = 0.35 + Math.sin(p * Math.PI) * 2.8;
        const curZ = THREE.MathUtils.lerp(c.sz, c.tz, p);
        c.mesh.position.set(curX, curY, curZ);
        particles.spawnSpark(curX, curY, curZ, 0, 1.4, 0, 0xffaa00, 0.2, 0.85);
        if (p >= 1) {
          enemyMgr.damageInRadius(c.tx, c.tz, 3.2, c.damage, 10, true);
          particles.spawnBlastSphere(c.tx, 0.5, c.tz, 2.7, 0xff5500, 0.28);
          particles.spawnRing(c.tx, c.tz, 3.6, 0xff5500, 0.3);
          particles.spawnBurst(c.tx, 0.5, c.tz, 0xffaa00, 14, 13, 1.0);
          sfx.playGravitonExplosion(0.5);
          scene.remove(c.mesh);
          activeClusters.splice(i, 1);
        }
      }
    },
    reset() {
      resetStratagemDefs(stratagems);
      aimPreviewGroup.visible = false;
      activeBeacons.forEach((b) => scene.remove(b.vis.g));
      activeLances.forEach((l) => scene.remove(l.g));
      activeVortices.forEach((v) => scene.remove(v.g));
      activeMines.forEach((m) => scene.remove(m.g));
      activeClusters.forEach((c) => scene.remove(c.mesh));
      activeBeacons.length = 0;
      activeLances.length = 0;
      activeVortices.length = 0;
      activeMines.length = 0;
      activeClusters.length = 0;
      totalStratagemKills = 0;
    },
  };
}
