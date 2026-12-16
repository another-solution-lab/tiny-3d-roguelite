import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// 1. 催命加班狗 (Hound): Bright steel mechanical wolf with flared shoulders, spiked tail & twin alert ears
export function buildHoundGeometries() {
  const hullParts = [];
  const torso = new THREE.BoxGeometry(0.62, 0.38, 1.02).toNonIndexed();
  torso.translate(0, 0.52, 0);
  hullParts.push(torso);

  const chest = new THREE.BoxGeometry(0.76, 0.34, 0.44).toNonIndexed();
  chest.translate(0, 0.58, 0.22);
  hullParts.push(chest);

  const head = new THREE.BoxGeometry(0.46, 0.3, 0.5).toNonIndexed();
  head.rotateX(0.18);
  head.translate(0, 0.68, 0.62);
  hullParts.push(head);

  // Twin pointed mechanical ears
  [-0.17, 0.17].forEach((ex) => {
    const ear = new THREE.ConeGeometry(0.09, 0.28, 4).toNonIndexed();
    ear.rotateZ(ex < 0 ? 0.22 : -0.22);
    ear.translate(ex, 0.92, 0.56);
    hullParts.push(ear);
  });

  // 4 angular legs
  [
    [-0.36, 0.26, 0.34], [0.36, 0.26, 0.34],
    [-0.34, 0.26, -0.36], [0.34, 0.26, -0.36],
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.BoxGeometry(0.16, 0.52, 0.18).toNonIndexed();
    leg.rotateX(lz > 0 ? -0.25 : 0.25);
    leg.translate(lx, ly, lz);
    hullParts.push(leg);
  });

  // Raised antenna tail
  const tail = new THREE.BoxGeometry(0.1, 0.1, 0.48).toNonIndexed();
  tail.rotateX(-0.65);
  tail.translate(0, 0.78, -0.62);
  hullParts.push(tail);

  const glowParts = [];
  const eye = new THREE.BoxGeometry(0.38, 0.12, 0.12).toNonIndexed();
  eye.translate(0, 0.7, 0.86);
  glowParts.push(eye);
  for (let i = 0; i < 3; i++) {
    const fin = new THREE.BoxGeometry(0.14, 0.16, 0.18).toNonIndexed();
    fin.translate(0, 0.78, 0.15 - i * 0.24);
    glowParts.push(fin);
  }
  const tailTip = new THREE.SphereGeometry(0.09, 6, 6).toNonIndexed();
  tailTip.translate(0, 0.95, -0.8);
  glowParts.push(tailTip);

  return { hullGeo: mergeGeometries(hullParts), glowGeo: mergeGeometries(glowParts) };
}

// 2. 高压甩锅雷 (Bomber): Glowing bomb core carrying an unmistakable tilted black iron wok/pan ("大黑锅") on its back!
export function buildBomberGeometries() {
  const hullParts = [];
  // Iron Wok / Pot strapped angled on top!
  const wokRim = new THREE.CylinderGeometry(0.72, 0.52, 0.22, 12).toNonIndexed();
  wokRim.rotateX(-0.28);
  wokRim.translate(0, 0.42, -0.08);
  hullParts.push(wokRim);

  // Distinct long pan handle sticking backward!
  const handle = new THREE.BoxGeometry(0.16, 0.1, 0.82).toNonIndexed();
  handle.rotateX(-0.28);
  handle.translate(0, 0.54, -0.82);
  hullParts.push(handle);

  const glowParts = [];
  const core = new THREE.IcosahedronGeometry(0.54, 1).toNonIndexed();
  glowParts.push(core);
  const fuse = new THREE.CylinderGeometry(0.09, 0.09, 0.34, 8).toNonIndexed();
  fuse.translate(0, 0.62, 0.22);
  glowParts.push(fuse);

  return { hullGeo: mergeGeometries(hullParts), glowGeo: mergeGeometries(glowParts) };
}

// 3. 甲方查岗机 (Drone): Bright X-frame quadcopter with 4 glowing rotors + front scanner lens
export function buildDroneGeometries() {
  const hullParts = [];
  const pod = new THREE.OctahedronGeometry(0.48, 0).toNonIndexed();
  pod.scale(1.15, 0.58, 1.25);
  hullParts.push(pod);

  [
    [-0.62, 0.62], [0.62, 0.62],
    [-0.62, -0.62], [0.62, -0.62],
  ].forEach(([wx, wz]) => {
    const arm = new THREE.BoxGeometry(0.72, 0.08, 0.14).toNonIndexed();
    arm.rotateY(Math.atan2(wx, wz));
    arm.translate(wx * 0.55, 0.06, wz * 0.55);
    hullParts.push(arm);
  });

  const glowParts = [];
  [
    [-0.84, 0.84], [0.84, 0.84],
    [-0.84, -0.84], [0.84, -0.84],
  ].forEach(([wx, wz]) => {
    const rotor = new THREE.TorusGeometry(0.28, 0.055, 6, 14).toNonIndexed();
    rotor.rotateX(Math.PI / 2);
    rotor.translate(wx, 0.12, wz);
    glowParts.push(rotor);
  });
  const eye = new THREE.SphereGeometry(0.22, 8, 8).toNonIndexed();
  eye.translate(0, -0.08, 0.45);
  glowParts.push(eye);

  return { hullGeo: mergeGeometries(hullParts), glowGeo: mergeGeometries(glowParts) };
}

// 4. 背刺冷箭蛛 (Sniper Spider): Violet-steel spider with 4 wide 2-segment legs & long sniper rail barrel
export function buildSniperGeometries() {
  const hullParts = [];
  const body = new THREE.CylinderGeometry(0.48, 0.6, 0.42, 6).toNonIndexed();
  body.translate(0, 0.78, -0.05);
  hullParts.push(body);

  const barrel = new THREE.BoxGeometry(0.18, 0.18, 1.55).toNonIndexed();
  barrel.translate(0, 0.92, 0.62);
  hullParts.push(barrel);

  // 4 wide splayed articulated spider legs
  [
    [-0.58, 0.48], [0.58, 0.48],
    [-0.58, -0.52], [0.58, -0.52],
  ].forEach(([lx, lz]) => {
    const upper = new THREE.BoxGeometry(0.55, 0.14, 0.14).toNonIndexed();
    upper.rotateZ(lx < 0 ? -0.35 : 0.35);
    upper.translate(lx * 0.85, 0.82, lz * 0.85);
    hullParts.push(upper);

    const lower = new THREE.BoxGeometry(0.14, 0.84, 0.14).toNonIndexed();
    lower.rotateZ(lx < 0 ? 0.25 : -0.25);
    lower.translate(lx * 1.38, 0.42, lz * 1.1);
    hullParts.push(lower);
  });

  const glowParts = [];
  [-0.18, 0, 0.18].forEach((ox, idx) => {
    const lens = new THREE.SphereGeometry(0.11, 8, 8).toNonIndexed();
    lens.translate(ox, idx === 1 ? 1.06 : 0.96, 0.48);
    glowParts.push(lens);
  });
  const tip = new THREE.CylinderGeometry(0.12, 0.12, 0.18, 8).toNonIndexed();
  tip.rotateX(Math.PI / 2);
  tip.translate(0, 0.92, 1.38);
  glowParts.push(tip);

  return { hullGeo: mergeGeometries(hullParts), glowGeo: mergeGeometries(glowParts) };
}

// 5. 保安硬钢哥 (Riot Shield Mech): Bright cobalt uniform armor, shoulder pads, security helmet strobe + wide energy shield
export function buildShieldGeometries() {
  const hullParts = [];
  const torso = new THREE.BoxGeometry(1.12, 1.48, 0.82).toNonIndexed();
  torso.translate(0, 1.0, 0);
  hullParts.push(torso);

  [-0.72, 0.72].forEach((sx) => {
    const pad = new THREE.BoxGeometry(0.38, 0.42, 0.74).toNonIndexed();
    pad.translate(sx, 1.56, 0);
    hullParts.push(pad);
  });

  const head = new THREE.BoxGeometry(0.58, 0.48, 0.58).toNonIndexed();
  head.translate(0, 1.94, 0);
  hullParts.push(head);

  const capBrim = new THREE.BoxGeometry(0.64, 0.1, 0.72).toNonIndexed();
  capBrim.translate(0, 2.15, 0.1);
  hullParts.push(capBrim);

  const shieldGeo = new THREE.BoxGeometry(1.78, 1.88, 0.18).toNonIndexed();
  shieldGeo.translate(0, 1.08, 0.82);

  const badgeParts = [];
  const siren = new THREE.CylinderGeometry(0.16, 0.18, 0.22, 10).toNonIndexed();
  siren.translate(0, 2.32, 0);
  badgeParts.push(siren);
  const visor = new THREE.BoxGeometry(0.46, 0.14, 0.12).toNonIndexed();
  visor.translate(0, 1.96, 0.31);
  badgeParts.push(visor);

  return { hullGeo: mergeGeometries(hullParts), shieldGeo, badgeGeo: mergeGeometries(badgeParts) };
}

// 6. 【新怪①】绿光分裂怪 · 无限加需求 (Splitter): Twin bright neon-green plasma cores held by white/emerald pincer brackets
export function buildSplitterGeometries() {
  const hullParts = [];
  const base = new THREE.CylinderGeometry(0.55, 0.68, 0.28, 8).toNonIndexed();
  base.translate(0, 0.28, 0);
  hullParts.push(base);

  // 4 outer claw brackets framing the twin glowing cores
  [-0.58, 0.58].forEach((cx) => {
    const claw = new THREE.BoxGeometry(0.16, 0.76, 0.62).toNonIndexed();
    claw.rotateZ(cx < 0 ? -0.28 : 0.28);
    claw.translate(cx, 0.68, 0);
    hullParts.push(claw);
  });

  const glowParts = [];
  [-0.28, 0.28].forEach((ox) => {
    const orb = new THREE.OctahedronGeometry(0.36, 1).toNonIndexed();
    orb.translate(ox, 0.74, 0);
    glowParts.push(orb);
  });
  [-0.22, 0.22].forEach((ax) => {
    const ant = new THREE.CylinderGeometry(0.04, 0.04, 0.45, 6).toNonIndexed();
    ant.rotateZ(ax < 0 ? 0.3 : -0.3);
    ant.translate(ax, 1.24, 0.1);
    glowParts.push(ant);
  });

  return { hullGeo: mergeGeometries(hullParts), glowGeo: mergeGeometries(glowParts) };
}

// Splitling child (fast single-core neon lime swarmer)
export function buildSplitlingGeometries() {
  const hullParts = [];
  [-0.28, 0.28].forEach((cx) => {
    const pincer = new THREE.ConeGeometry(0.09, 0.42, 4).toNonIndexed();
    pincer.rotateX(Math.PI / 2);
    pincer.translate(cx, 0.42, 0.28);
    hullParts.push(pincer);
  });
  const core = new THREE.OctahedronGeometry(0.32, 0).toNonIndexed();
  core.translate(0, 0.48, 0);
  return { hullGeo: mergeGeometries(hullParts), glowGeo: core };
}

// 7. 【新怪②】金紫大喇叭 · 画饼监工车 (Overseer): Royal hover-cart topped with a giant unmistakable conical MEGAPHONE!
export function buildOverseerGeometries() {
  const hullParts = [];
  const deck = new THREE.CylinderGeometry(0.88, 0.96, 0.36, 8).toNonIndexed();
  deck.translate(0, 0.45, 0);
  hullParts.push(deck);

  [-0.92, 0.92].forEach((sx) => {
    const fin = new THREE.BoxGeometry(0.24, 0.32, 1.15).toNonIndexed();
    fin.translate(sx, 0.56, 0);
    hullParts.push(fin);
  });

  const post = new THREE.CylinderGeometry(0.18, 0.24, 0.65, 8).toNonIndexed();
  post.translate(0, 0.92, 0);
  hullParts.push(post);

  // Giant conical megaphone tilted forward/up!
  const horn = new THREE.CylinderGeometry(0.56, 0.16, 1.05, 14, 1, true).toNonIndexed();
  horn.rotateX(Math.PI / 2 - 0.18);
  horn.translate(0, 1.48, 0.28);
  hullParts.push(horn);

  const glowParts = [];
  const hornRim = new THREE.TorusGeometry(0.54, 0.075, 8, 18).toNonIndexed();
  hornRim.rotateX(-0.18);
  hornRim.translate(0, 1.56, 0.78);
  glowParts.push(hornRim);

  const centerBeacon = new THREE.OctahedronGeometry(0.26, 0).toNonIndexed();
  centerBeacon.translate(0, 1.98, 0);
  glowParts.push(centerBeacon);

  return { hullGeo: mergeGeometries(hullParts), glowGeo: mergeGeometries(glowParts) };
}

// 8. 【新怪③】发光逃跑怪 · 年终奖小偷 (Thief): Nimble golden mech rat lugging an oversized gleaming GOLD INGOT backpack!
export function buildThiefGeometries() {
  const hullParts = [];
  const body = new THREE.BoxGeometry(0.58, 0.46, 0.84).toNonIndexed();
  body.rotateX(0.2);
  body.translate(0, 0.56, 0.08);
  hullParts.push(body);

  const snout = new THREE.ConeGeometry(0.24, 0.42, 4).toNonIndexed();
  snout.rotateX(Math.PI / 2);
  snout.translate(0, 0.58, 0.62);
  hullParts.push(snout);

  [-0.24, 0.24].forEach((lx) => {
    const leg = new THREE.BoxGeometry(0.14, 0.44, 0.16).toNonIndexed();
    leg.translate(lx, 0.24, 0.05);
    hullParts.push(leg);
  });

  const glowParts = [];
  // Oversized gleaming Gold Ingot ("大金元宝") treasure pack on its back!
  const ingotBase = new THREE.CylinderGeometry(0.52, 0.36, 0.42, 6).toNonIndexed();
  ingotBase.scale(1.2, 1.0, 0.85);
  ingotBase.rotateX(-0.15);
  ingotBase.translate(0, 0.98, -0.2);
  glowParts.push(ingotBase);

  const ingotBump = new THREE.SphereGeometry(0.26, 10, 8).toNonIndexed();
  ingotBump.scale(1.2, 0.85, 0.8);
  ingotBump.translate(0, 1.24, -0.2);
  glowParts.push(ingotBump);

  // Floating overhead gold beacon diamond so you never lose sight of the Thief!
  const diamond = new THREE.OctahedronGeometry(0.22, 0).toNonIndexed();
  diamond.translate(0, 1.92, 0);
  glowParts.push(diamond);

  return { hullGeo: mergeGeometries(hullParts), glowGeo: mergeGeometries(glowParts) };
}
