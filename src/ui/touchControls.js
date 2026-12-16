import * as THREE from 'three';
import { clientToStagePoint } from '../engine/stageViewport.js';
import { t } from '../i18n/i18n.js';

const SHORT_LABEL_KEYS = {
  q: { base: 'skillQShort', evolved: 'skillQShortEvolved' },
  e: { base: 'skillEShort', evolved: 'skillEShortEvolved' },
  r: { base: 'skillRShort', evolved: 'skillRShortEvolved' },
};

export function createTouchControls({ onDash, onSkillAimStart, onSkillAimMove, onSkillRelease }) {
  const elLayer = document.getElementById('touch-controls');
  const elJoyZone = document.getElementById('touch-joystick-zone');
  const elJoyBase = document.getElementById('joy-base');
  const elJoyStick = document.getElementById('joy-stick');
  const elDashBtn = document.getElementById('btn-touch-dash');
  const elDashFill = document.getElementById('touch-dash-fill');
  const elDashCount = document.getElementById('touch-dash-count');

  const skillUi = {};
  ['q', 'e', 'r'].forEach((k) => {
    skillUi[k] = {
      btn: document.getElementById(`touch-skill-${k}`),
      cdBar: document.getElementById(`touch-${k}-cdbar`),
      cdText: document.getElementById(`touch-${k}-cd`),
      label: document.getElementById(`touch-${k}-label`),
    };
  });

  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  let touchModeActive = isCoarsePointer;
  let joyPointerId = null;
  let originX = 0;
  let originY = 0;
  const maxRadius = 52;
  const moveVec = new THREE.Vector3(0, 0, 0);

  let activeAim = null; // { key, pointerId, startX, startY, isManual, normX, normZ }

  if (touchModeActive) {
    document.body.classList.add('is-touch');
  }

  function enableTouchUI() {
    if (!touchModeActive) {
      touchModeActive = true;
      document.body.classList.add('is-touch');
    }
  }

  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'touch') enableTouchUI();
    },
    { passive: true }
  );

  // Left-half floating joystick
  elJoyZone.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    enableTouchUI();
    if (joyPointerId !== null) return;
    joyPointerId = e.pointerId;
    try {
      elJoyZone.setPointerCapture(e.pointerId);
    } catch (_) {}
    const pt = clientToStagePoint(e.clientX, e.clientY);
    originX = pt.x;
    originY = pt.y;
    elJoyBase.style.left = `${originX}px`;
    elJoyBase.style.top = `${originY}px`;
    elJoyBase.classList.remove('hidden');
    elJoyStick.style.transform = 'translate(-50%, -50%)';
    moveVec.set(0, 0, 0);
  });

  elJoyZone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== joyPointerId) return;
    e.preventDefault();
    const pt = clientToStagePoint(e.clientX, e.clientY);
    const dx = pt.x - originX;
    const dy = pt.y - originY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(maxRadius, dist);
    const angle = Math.atan2(dy, dx);
    const ox = Math.cos(angle) * clamped;
    const oy = Math.sin(angle) * clamped;
    elJoyStick.style.transform = `translate(calc(-50% + ${ox}px), calc(-50% + ${oy}px))`;

    if (dist > 6) {
      moveVec.set(ox / maxRadius, 0, oy / maxRadius);
      if (moveVec.lengthSq() > 1) moveVec.normalize();
    } else {
      moveVec.set(0, 0, 0);
    }
  });

  function endJoystick(e) {
    if (e.pointerId !== joyPointerId) return;
    joyPointerId = null;
    elJoyBase.classList.add('hidden');
    moveVec.set(0, 0, 0);
  }

  elJoyZone.addEventListener('pointerup', endJoystick);
  elJoyZone.addEventListener('pointercancel', endJoystick);

  // Right-thumb Primary Dash button
  elDashBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    enableTouchUI();
    elDashBtn.classList.add('pressed');
    setTimeout(() => elDashBtn.classList.remove('pressed'), 120);
    onDash();
  });

  // Right-thumb 3-Skill Arc (Tap = Auto-Lock Cluster | Hold-Drag = Manual Reticle Aim!)
  ['q', 'e', 'r'].forEach((k) => {
    const btn = skillUi[k].btn;
    if (!btn) return;

    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      enableTouchUI();
      if (activeAim) return;
      try {
        btn.setPointerCapture(e.pointerId);
      } catch (_) {}
      const pt = clientToStagePoint(e.clientX, e.clientY);
      activeAim = {
        key: k,
        pointerId: e.pointerId,
        startX: pt.x,
        startY: pt.y,
        isManual: false,
        normX: 0,
        normZ: 0,
      };
      btn.classList.add('pressed');
      if (onSkillAimStart) onSkillAimStart(k);
    });

    btn.addEventListener('pointermove', (e) => {
      if (!activeAim || activeAim.pointerId !== e.pointerId) return;
      e.preventDefault();
      const pt = clientToStagePoint(e.clientX, e.clientY);
      const dx = pt.x - activeAim.startX;
      const dy = pt.y - activeAim.startY;
      const dist = Math.hypot(dx, dy);
      if (dist > 10) {
        activeAim.isManual = true;
        const aimMax = 54;
        const scale = Math.min(1, dist / aimMax);
        const angle = Math.atan2(dy, dx);
        activeAim.normX = Math.cos(angle) * scale;
        activeAim.normZ = Math.sin(angle) * scale;
        if (onSkillAimMove) onSkillAimMove(activeAim.key, activeAim.normX, activeAim.normZ);
      } else {
        activeAim.isManual = false;
        if (onSkillAimStart) onSkillAimStart(activeAim.key);
      }
    });

    function finishSkill(e) {
      if (!activeAim || activeAim.pointerId !== e.pointerId) return;
      e.preventDefault();
      const { key, isManual, normX, normZ } = activeAim;
      btn.classList.remove('pressed');
      activeAim = null;
      if (onSkillRelease) onSkillRelease(key, isManual, normX, normZ);
    }

    btn.addEventListener('pointerup', finishSkill);
    btn.addEventListener('pointercancel', finishSkill);
  });

  return {
    isTouchMode: () => touchModeActive,
    getMoveVector: () => moveVec,
    show() {
      if (touchModeActive) elLayer.classList.remove('hidden');
    },
    hide() {
      elLayer.classList.add('hidden');
      joyPointerId = null;
      activeAim = null;
      elJoyBase.classList.add('hidden');
      moveVec.set(0, 0, 0);
    },
    updateDashUI(charges, maxCharges, rechargeTimer, rechargeTime) {
      if (!touchModeActive) return;
      elLayer.classList.remove('hidden');
      elDashCount.textContent = `${charges}`;
      if (charges >= maxCharges) {
        elDashFill.style.height = '100%';
        elDashBtn.classList.add('ready');
      } else {
        const pct = Math.min(100, Math.round((rechargeTimer / rechargeTime) * 100));
        elDashFill.style.height = `${pct}%`;
        elDashBtn.classList.toggle('ready', charges > 0);
      }
    },
    updateSkillsUI(stratagems) {
      if (!touchModeActive) return;
      ['q', 'e', 'r'].forEach((k) => {
        const s = stratagems[k];
        const ui = skillUi[k];
        if (!ui || !ui.btn || !s) return;
        const isReady = s.cd <= 0.01;
        ui.btn.classList.toggle('ready', isReady);
        ui.btn.classList.toggle('cooldown', !isReady);
        ui.btn.classList.toggle('evolved', Boolean(s.evolved));
        if (ui.label) {
          const keys = SHORT_LABEL_KEYS[k];
          ui.label.textContent = t(s.evolved ? keys.evolved : keys.base);
        }
        if (isReady) {
          ui.cdBar.style.height = '0%';
          ui.cdText.textContent = '';
        } else {
          const pct = Math.min(100, Math.max(0, (s.cd / s.maxCd) * 100));
          ui.cdBar.style.height = `${pct.toFixed(1)}%`;
          ui.cdText.textContent = `${s.cd.toFixed(1)}`;
        }
      });
    },
  };
}
