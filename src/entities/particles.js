import * as THREE from 'three';

export function createParticleSystem(scene) {
  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  // 1. Velocity-aligned Glowing Sparks (InstancedMesh, also supports Black Hole Vortex Spirals!)
  const MAX_SPARKS = 900;
  const sparkGeo = new THREE.BoxGeometry(0.08, 0.08, 0.52);
  const sparkMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, MAX_SPARKS);
  sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  sparkMesh.frustumCulled = false;
  scene.add(sparkMesh);

  const sparks = Array.from({ length: MAX_SPARKS }, () => ({
    active: false,
    vortex: false,
    cx: 0, cz: 0,
    x: 0, y: 0, z: 0,
    vx: 0, vy: 0, vz: 0,
    life: 0, maxLife: 1,
    scale: 1,
  }));
  let sparkCursor = 0;

  // 2. Tumbling Metallic Debris Shards
  const MAX_DEBRIS = 220;
  const debrisGeo = new THREE.TetrahedronGeometry(0.24, 0);
  const debrisMat = new THREE.MeshStandardMaterial({
    color: 0x26313d,
    roughness: 0.4,
    metalness: 0.85,
  });
  const debrisMesh = new THREE.InstancedMesh(debrisGeo, debrisMat, MAX_DEBRIS);
  debrisMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  debrisMesh.frustumCulled = false;
  scene.add(debrisMesh);

  const debris = Array.from({ length: MAX_DEBRIS }, () => ({
    active: false,
    x: 0, y: 0, z: 0,
    vx: 0, vy: 0, vz: 0,
    rx: 0, ry: 0, rz: 0,
    vrx: 0, vry: 0,
    life: 0, maxLife: 1,
    scale: 1,
  }));
  let debrisCursor = 0;

  // 3. Expanding Ground Shockwave Rings
  const MAX_RINGS = 40;
  const ringGeo = new THREE.RingGeometry(0.76, 1.0, 40);
  ringGeo.rotateX(-Math.PI / 2);
  const ringPool = Array.from({ length: MAX_RINGS }, () => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(ringGeo, mat);
    m.visible = false;
    scene.add(m);
    return { mesh: m, mat, active: false, life: 0, maxLife: 0.5, maxRadius: 5 };
  });

  // 4. Molten Ground Scorch Decals
  const MAX_SCORCH = 18;
  const scorchGeo = new THREE.CircleGeometry(1.0, 24);
  scorchGeo.rotateX(-Math.PI / 2);
  const scorchPool = Array.from({ length: MAX_SCORCH }, () => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xff6b00,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const m = new THREE.Mesh(scorchGeo, mat);
    m.visible = false;
    scene.add(m);
    return { mesh: m, mat, active: false, life: 0, maxLife: 5.0 };
  });
  let scorchCursor = 0;

  // 4.5 Expanding Volumetric HDR Blast Spheres (Clear center, neon shock shell!)
  const MAX_BLAST_SPHERES = 14;
  const blastGeo = new THREE.SphereGeometry(1, 20, 16);
  const blastSpherePool = Array.from({ length: MAX_BLAST_SPHERES }, () => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xff8800,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide,
    });
    const m = new THREE.Mesh(blastGeo, mat);
    m.visible = false;
    scene.add(m);
    return { mesh: m, mat, active: false, life: 0, maxLife: 0.45, maxRadius: 4 };
  });

  // 4.6 Rising Vertical Energy Shock Pillars (Hollow open-ended plasma tubes!)
  const MAX_PILLARS = 14;
  const pillarGeo = new THREE.CylinderGeometry(0.55, 1.0, 1.0, 18, 1, true);
  pillarGeo.translate(0, 0.5, 0);
  const pillarPool = Array.from({ length: MAX_PILLARS }, () => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(pillarGeo, mat);
    m.visible = false;
    scene.add(m);
    return { mesh: m, mat, active: false, life: 0, maxLife: 0.55, maxRadius: 3, height: 18 };
  });

  // 5. Collectible Data Shards (XP)
  const MAX_SHARDS = 260;
  const shardGeo = new THREE.OctahedronGeometry(0.24, 0);
  const shardMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.95,
  });
  const shardMesh = new THREE.InstancedMesh(shardGeo, shardMat, MAX_SHARDS);
  shardMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  shardMesh.frustumCulled = false;
  scene.add(shardMesh);

  const shards = Array.from({ length: MAX_SHARDS }, () => ({
    active: false,
    x: 0, y: 0, z: 0,
    value: 10,
    phase: Math.random() * 6.28,
    magnetized: false,
  }));
  let shardCursor = 0;

  // Initialize hidden matrices
  dummy.scale.set(0, 0, 0);
  dummy.updateMatrix();
  for (let i = 0; i < MAX_SPARKS; i++) {
    sparkMesh.setMatrixAt(i, dummy.matrix);
    sparkMesh.setColorAt(i, tmpColor.setHex(0xffffff));
  }
  for (let i = 0; i < MAX_DEBRIS; i++) debrisMesh.setMatrixAt(i, dummy.matrix);
  for (let i = 0; i < MAX_SHARDS; i++) {
    shardMesh.setMatrixAt(i, dummy.matrix);
    shardMesh.setColorAt(i, tmpColor.setHex(0x00f0ff));
  }

  function spawnSpark(x, y, z, vx, vy, vz, colorHex, life = 0.45, scale = 1.0) {
    const idx = sparkCursor;
    const s = sparks[idx];
    sparkCursor = (sparkCursor + 1) % MAX_SPARKS;
    s.active = true;
    s.vortex = false;
    s.x = x; s.y = y; s.z = z;
    s.vx = vx; s.vy = vy; s.vz = vz;
    s.life = life;
    s.maxLife = life;
    s.scale = scale;
    tmpColor.setHex(colorHex);
    sparkMesh.setColorAt(idx, tmpColor);
    if (sparkMesh.instanceColor) sparkMesh.instanceColor.needsUpdate = true;
  }

  function spawnVortexSpark(cx, cz, radius, colorHex, life = 0.72, scale = 1.15) {
    const idx = sparkCursor;
    const s = sparks[idx];
    sparkCursor = (sparkCursor + 1) % MAX_SPARKS;
    const ang = Math.random() * Math.PI * 2;
    const r = radius * (0.65 + Math.random() * 0.45);
    s.active = true;
    s.vortex = true;
    s.cx = cx; s.cz = cz;
    s.x = cx + Math.cos(ang) * r;
    s.y = 0.35 + Math.random() * 1.1;
    s.z = cz + Math.sin(ang) * r;
    s.vx = -Math.sin(ang) * 12;
    s.vy = 0.6;
    s.vz = Math.cos(ang) * 12;
    s.life = life;
    s.maxLife = life;
    s.scale = scale;
    tmpColor.setHex(colorHex);
    sparkMesh.setColorAt(idx, tmpColor);
    if (sparkMesh.instanceColor) sparkMesh.instanceColor.needsUpdate = true;
  }

  function spawnBurst(x, y, z, colorHex, count = 16, speed = 12, scale = 1.0) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.85);
      const vy = 2.0 + Math.random() * speed * 0.65;
      spawnSpark(
        x, y, z,
        Math.cos(ang) * spd, vy, Math.sin(ang) * spd,
        colorHex,
        0.25 + Math.random() * 0.35,
        scale * (0.7 + Math.random() * 0.7)
      );
    }
  }

  function spawnDebris(x, y, z, count = 6, force = 9) {
    for (let i = 0; i < count; i++) {
      const d = debris[debrisCursor];
      debrisCursor = (debrisCursor + 1) % MAX_DEBRIS;
      d.active = true;
      d.x = x + (Math.random() - 0.5) * 0.4;
      d.y = y + 0.3;
      d.z = z + (Math.random() - 0.5) * 0.4;
      const ang = Math.random() * Math.PI * 2;
      const spd = force * (0.4 + Math.random() * 0.8);
      d.vx = Math.cos(ang) * spd;
      d.vy = 4 + Math.random() * force * 0.7;
      d.vz = Math.sin(ang) * spd;
      d.rx = Math.random() * 6;
      d.ry = Math.random() * 6;
      d.rz = Math.random() * 6;
      d.vrx = (Math.random() - 0.5) * 14;
      d.vry = (Math.random() - 0.5) * 14;
      d.life = 1.1 + Math.random() * 0.6;
      d.maxLife = d.life;
      d.scale = 0.7 + Math.random() * 0.9;
    }
  }

  function spawnRing(x, z, maxRadius, colorHex, duration = 0.42) {
    const r = ringPool.find((item) => !item.active) || ringPool[0];
    r.active = true;
    r.life = duration;
    r.maxLife = duration;
    r.maxRadius = maxRadius;
    r.mat.color.setHex(colorHex);
    r.mat.opacity = 0.95;
    r.mesh.position.set(x, 0.08, z);
    r.mesh.scale.setScalar(0.3);
    r.mesh.visible = true;
  }

  function spawnScorch(x, z, radius, colorHex = 0xff5500) {
    const s = scorchPool[scorchCursor];
    scorchCursor = (scorchCursor + 1) % MAX_SCORCH;
    s.active = true;
    s.life = 4.5;
    s.maxLife = 4.5;
    s.mat.color.setHex(colorHex);
    s.mat.opacity = 0.55;
    s.mesh.position.set(x, 0.03, z);
    s.mesh.scale.setScalar(radius);
    s.mesh.visible = true;
  }

  function spawnBlastSphere(x, y, z, maxRadius, colorHex, duration = 0.42) {
    const bs = blastSpherePool.find((b) => !b.active) || blastSpherePool[0];
    bs.active = true;
    bs.life = duration;
    bs.maxLife = duration;
    bs.maxRadius = maxRadius;
    bs.mat.color.setHex(colorHex).multiplyScalar(1.35);
    bs.mat.opacity = 0.72;
    bs.mesh.position.set(x, y, z);
    bs.mesh.scale.setScalar(0.35);
    bs.mesh.visible = true;
  }

  function spawnShockPillar(x, z, maxRadius, height, colorHex, duration = 0.55) {
    const p = pillarPool.find((item) => !item.active) || pillarPool[0];
    p.active = true;
    p.life = duration;
    p.maxLife = duration;
    p.maxRadius = maxRadius;
    p.height = height;
    p.mat.color.setHex(colorHex).multiplyScalar(1.4);
    p.mat.opacity = 0.65;
    p.mesh.position.set(x, 0.04, z);
    p.mesh.scale.set(0.4, height * 0.4, 0.4);
    p.mesh.visible = true;
  }

  function spawnShard(x, z, value = 6, isGold = false) {
    const sh = shards[shardCursor];
    const idx = shardCursor;
    shardCursor = (shardCursor + 1) % MAX_SHARDS;
    sh.active = true;
    sh.x = x + (Math.random() - 0.5) * 0.6;
    sh.y = 0.45;
    sh.z = z + (Math.random() - 0.5) * 0.6;
    sh.value = value;
    sh.magnetized = false;
    tmpColor.setHex(isGold ? 0xffbb00 : 0x00f0ff);
    shardMesh.setColorAt(idx, tmpColor);
    if (shardMesh.instanceColor) shardMesh.instanceColor.needsUpdate = true;
  }

  // 6. Dropped 3D Skill Books (Non-interruptive Upgrade Pickups!)
  const skillBooks = [];
  const bookBodyGeo = new THREE.BoxGeometry(0.65, 0.85, 0.24);
  const bookPillarGeo = new THREE.CylinderGeometry(0.18, 0.32, 13, 10, 1, true);
  bookPillarGeo.translate(0, 6.5, 0);
  const bookRingGeo = new THREE.RingGeometry(0.85, 1.05, 24).rotateX(-Math.PI / 2);

  function spawnSkillBook(x, z, bookDef) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const col = bookDef.colorHex || 0xffd700;

    const bookMesh = new THREE.Mesh(
      bookBodyGeo,
      new THREE.MeshBasicMaterial({ color: col })
    );
    bookMesh.position.y = 1.1;

    const pillar = new THREE.Mesh(
      bookPillarGeo,
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
    );
    const ring = new THREE.Mesh(
      bookRingGeo,
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    ring.position.y = 0.06;

    g.add(bookMesh, pillar, ring);
    scene.add(g);
    skillBooks.push({ g, bookMesh, ring, x, z, def: bookDef, phase: Math.random() * 6.28 });
  }

  return {
    spawnSpark,
    spawnVortexSpark,
    spawnBurst,
    spawnDebris,
    spawnRing,
    spawnScorch,
    spawnBlastSphere,
    spawnShockPillar,
    spawnShard,
    spawnSkillBook,
    update(dt, elapsed, playerPos, pickupRadius, onCollectChip, onCollectBook) {
      // Sparks (Ballistic + Black Hole Spiral Vortexes)
      let anySpark = false;
      for (let i = 0; i < MAX_SPARKS; i++) {
        const s = sparks[i];
        if (!s.active) continue;
        anySpark = true;
        s.life -= dt;
        if (s.life <= 0) {
          s.active = false;
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          sparkMesh.setMatrixAt(i, dummy.matrix);
          continue;
        }
        if (s.vortex) {
          const dx = s.cx - s.x;
          const dz = s.cz - s.z;
          const dist = Math.hypot(dx, dz) || 0.05;
          const nx = dx / dist;
          const nz = dz / dist;
          s.vx = nx * 16 - nz * 15;
          s.vz = nz * 16 + nx * 15;
          s.vy = (1.35 - s.y) * 3.5;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.z += s.vz * dt;
        } else {
          s.vy -= 26 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.z += s.vz * dt;
          if (s.y < 0.06) {
            s.y = 0.06;
            s.vy = Math.abs(s.vy) * 0.45;
            s.vx *= 0.72;
            s.vz *= 0.72;
          }
        }
        const ratio = s.life / s.maxLife;
        dummy.position.set(s.x, s.y, s.z);
        dummy.lookAt(s.x + s.vx, s.y + s.vy, s.z + s.vz);
        dummy.scale.set(s.scale * ratio, s.scale * ratio, s.scale * (0.5 + ratio * 1.55));
        dummy.updateMatrix();
        sparkMesh.setMatrixAt(i, dummy.matrix);
      }
      if (anySpark) sparkMesh.instanceMatrix.needsUpdate = true;

      // Debris
      let anyDebris = false;
      for (let i = 0; i < MAX_DEBRIS; i++) {
        const d = debris[i];
        if (!d.active) continue;
        anyDebris = true;
        d.life -= dt;
        if (d.life <= 0) {
          d.active = false;
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          debrisMesh.setMatrixAt(i, dummy.matrix);
          continue;
        }
        d.vy -= 28 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        d.rx += d.vrx * dt;
        d.ry += d.vry * dt;
        if (d.y < 0.14) {
          d.y = 0.14;
          d.vy = Math.abs(d.vy) * 0.35;
          d.vx *= 0.65;
          d.vz *= 0.65;
        }
        const ratio = Math.min(1, (d.life / d.maxLife) * 2.2);
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(d.rx, d.ry, d.rz);
        dummy.scale.setScalar(d.scale * ratio);
        dummy.updateMatrix();
        debrisMesh.setMatrixAt(i, dummy.matrix);
      }
      if (anyDebris) debrisMesh.instanceMatrix.needsUpdate = true;

      // Shockwave Rings
      for (let i = 0; i < MAX_RINGS; i++) {
        const r = ringPool[i];
        if (!r.active) continue;
        r.life -= dt;
        if (r.life <= 0) {
          r.active = false;
          r.mesh.visible = false;
          continue;
        }
        const p = 1 - r.life / r.maxLife;
        const easeOut = 1 - Math.pow(1 - p, 3);
        r.mesh.scale.setScalar(0.3 + easeOut * r.maxRadius);
        r.mat.opacity = (1 - p) * 0.92;
      }

      // Blast Spheres
      for (let i = 0; i < MAX_BLAST_SPHERES; i++) {
        const bs = blastSpherePool[i];
        if (!bs.active) continue;
        bs.life -= dt;
        if (bs.life <= 0) {
          bs.active = false;
          bs.mesh.visible = false;
          continue;
        }
        const p = 1 - bs.life / bs.maxLife;
        const easeOut = 1 - Math.pow(1 - p, 3);
        bs.mesh.scale.setScalar(0.35 + easeOut * bs.maxRadius);
        bs.mat.opacity = Math.pow(1 - p, 1.5) * 0.72;
      }

      // Shock Pillars
      for (let i = 0; i < MAX_PILLARS; i++) {
        const pl = pillarPool[i];
        if (!pl.active) continue;
        pl.life -= dt;
        if (pl.life <= 0) {
          pl.active = false;
          pl.mesh.visible = false;
          continue;
        }
        const p = 1 - pl.life / pl.maxLife;
        const rScale = 0.5 + (1 - Math.pow(1 - p, 2)) * pl.maxRadius;
        const hScale = pl.height * (0.45 + p * 0.85);
        pl.mesh.scale.set(rScale, hScale, rScale);
        pl.mat.opacity = Math.pow(1 - p, 1.4) * 0.65;
      }

      // Scorch Decals
      for (let i = 0; i < MAX_SCORCH; i++) {
        const sc = scorchPool[i];
        if (!sc.active) continue;
        sc.life -= dt;
        if (sc.life <= 0) {
          sc.active = false;
          sc.mesh.visible = false;
          continue;
        }
        sc.mat.opacity = Math.min(0.45, (sc.life / sc.maxLife) * 0.6);
      }

      // Data Shards
      let anyShard = false;
      const pickR2 = pickupRadius * pickupRadius;
      for (let i = 0; i < MAX_SHARDS; i++) {
        const sh = shards[i];
        if (!sh.active) continue;
        anyShard = true;
        const dx = playerPos.x - sh.x;
        const dz = playerPos.z - sh.z;
        const dist2 = dx * dx + dz * dz;
        if (dist2 < pickR2) sh.magnetized = true;

        if (sh.magnetized) {
          const dist = Math.sqrt(dist2) || 0.01;
          const pullSpeed = 24;
          sh.x += (dx / dist) * pullSpeed * dt;
          sh.z += (dz / dist) * pullSpeed * dt;
          if (dist < 0.85) {
            sh.active = false;
            dummy.scale.set(0, 0, 0);
            dummy.updateMatrix();
            shardMesh.setMatrixAt(i, dummy.matrix);
            onCollectChip(sh.value);
            continue;
          }
        }
        dummy.position.set(sh.x, sh.y + Math.sin(elapsed * 4 + sh.phase) * 0.14, sh.z);
        dummy.rotation.set(elapsed * 1.5, elapsed * 2.5 + sh.phase, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        shardMesh.setMatrixAt(i, dummy.matrix);
      }
      if (anyShard) shardMesh.instanceMatrix.needsUpdate = true;

      // Update Dropped 3D Skill Books
      for (let i = skillBooks.length - 1; i >= 0; i--) {
        const sb = skillBooks[i];
        sb.bookMesh.rotation.y = elapsed * 2.4 + sb.phase;
        sb.bookMesh.position.y = 1.05 + Math.sin(elapsed * 3.5 + sb.phase) * 0.2;
        sb.ring.scale.setScalar(1 + Math.sin(elapsed * 6 + sb.phase) * 0.12);

        const dx = playerPos.x - sb.x;
        const dz = playerPos.z - sb.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < 3.6) {
          scene.remove(sb.g);
          skillBooks.splice(i, 1);
          spawnRing(sb.x, sb.z, 5.2, sb.def.colorHex || 0xffd700, 0.45);
          spawnBurst(sb.x, 1.2, sb.z, sb.def.colorHex || 0xffd700, 24, 15, 1.2);
          if (onCollectBook) onCollectBook(sb.def);
        }
      }
    },
    reset() {
      dummy.scale.set(0, 0, 0);
      dummy.updateMatrix();
      sparks.forEach((s, i) => { s.active = false; sparkMesh.setMatrixAt(i, dummy.matrix); });
      debris.forEach((d, i) => { d.active = false; debrisMesh.setMatrixAt(i, dummy.matrix); });
      shards.forEach((sh, i) => { sh.active = false; shardMesh.setMatrixAt(i, dummy.matrix); });
      ringPool.forEach((r) => { r.active = false; r.mesh.visible = false; });
      scorchPool.forEach((s) => { s.active = false; s.mesh.visible = false; });
      blastSpherePool.forEach((b) => { b.active = false; b.mesh.visible = false; });
      pillarPool.forEach((p) => { p.active = false; p.mesh.visible = false; });
      skillBooks.forEach((sb) => scene.remove(sb.g));
      skillBooks.length = 0;
      sparkMesh.instanceMatrix.needsUpdate = true;
      debrisMesh.instanceMatrix.needsUpdate = true;
      shardMesh.instanceMatrix.needsUpdate = true;
    },
  };
}
