import * as THREE from 'three';
import './style.css';
import { sfx } from './audio/sfxSynth.js';
import { createPortScene, ARENA_HALF_SIZE } from './engine/scene.js';
import { createCameraController } from './engine/camera.js';
import { createPostProcessing } from './engine/postprocessing.js';
import { createParticleSystem } from './entities/particles.js';
import { createPlayer } from './entities/player.js';
import { createEnemyManager } from './entities/enemies.js';
import { createStratagemManager } from './stratagems/stratagemManager.js';
import { createHudController } from './ui/hud.js';
import { createCutsceneController } from './ui/cutscene.js';
import { createTouchControls } from './ui/touchControls.js';
import { createShopController, initHangarAndMechPicker } from './ui/shop.js';
import { getStageMetrics, clientToStagePoint } from './engine/stageViewport.js';
import {
  MECHS,
  WAVES_CONFIG,
  SKILL_BOOKS,
  loadMeta,
  saveMeta,
  getBookText,
  getPackSummary,
} from './data/gameData.js';
import { RADIO_CALLS, hasCutscene } from './data/storyData.js';
import { getAllPacks, getActivePack, getPackLabel, buildPackSwitchUrl } from './games/registry.js';
import { isEn, t, toggleLang, onLangChange, applyDomI18n } from './i18n/i18n.js';

const THEME_KEY = 'tiny3d_portal_theme_v1';
function applySavedTheme() {
  let theme = 'paper';
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'paper') theme = saved;
  } catch (_) {}
  document.documentElement.dataset.theme = theme;
}
applySavedTheme();

const canvas = document.getElementById('webgl-canvas');
const gameStage = document.getElementById('game-stage');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

// Core Systems
const meta = loadMeta();
const port = createPortScene();
const packSummaryInit = getPackSummary();
if (packSummaryInit.arenaTheme) {
  port.setArenaTheme(packSummaryInit.arenaTheme);
  port.setZoneTheme(0);
}
const cameraCtrl = createCameraController();
const postProc = createPostProcessing(renderer, port.scene, cameraCtrl.camera);
const particles = createParticleSystem(port.scene);
const hud = createHudController(cameraCtrl.camera);
const cutscene = createCutsceneController();
const shopCtrl = createShopController();

function syncStageViewport() {
  const m = getStageMetrics();
  gameStage.classList.toggle('css-landscape', m.isCssRotated);
  renderer.setSize(m.width, m.height, false);
  cameraCtrl.resize(m.width, m.height);
  postProc.resize(m.width, m.height);
}
syncStageViewport();

let gameState = 'TITLE'; // 'TITLE' | 'CUTSCENE' | 'PLAYING' | 'PAUSED' | 'SHOP' | 'ENDED'
let isPausedByVisibility = false;
let currentWaveIdx = 0;
let waveElapsed = 0;
let waveRemain = 38;
let totalElapsed = 0;
let kills = 0;
let runKillsSinceHeal = 0;
let combo = 1.0;
let comboTimer = 0;
let peakCombo = 1.0;
let spawnTimer = 0;
let bookDropTimer = 15.0;
let waveBossSpawned = false;
let waveThiefSpawned = false;
let frenzyMode = false;
let bossClearGraceTimer = -1;
let bossAlertStrobeTimer = 0;
let victoryPendingTimer = -1;
let pendingRadioEvent = null;

let stratMgr;
const player = createPlayer(port.scene, particles, port.spawnFlashLight);

const enemyMgr = createEnemyManager(
  port.scene,
  particles,
  port.spawnFlashLight,
  (wx, wy, wz, val, isStrat) => hud.spawnDamagePop(wx, wy, wz, val, isStrat),
  (enemyType, isStrat) => {
    kills += 1;
    if (isStrat) stratMgr.addStratagemKill();
    combo = Math.min(9.9, combo + (isStrat ? 0.3 : 0.1));
    comboTimer = 4.0;
    if (combo > peakCombo) peakCombo = combo;

    if (player.state.vampOnKill > 0) {
      runKillsSinceHeal += 1;
      if (runKillsSinceHeal >= 5) {
        runKillsSinceHeal = 0;
        if (player.state.hp > 0 && player.state.hp < player.state.maxHp) {
          player.state.hp = Math.min(player.state.maxHp, player.state.hp + player.state.vampOnKill);
          hud.spawnDamagePop(player.state.pos.x, 2.5, player.state.pos.z, `+${player.state.vampOnKill} HP`, true);
        }
      }
    }

    if (enemyType === 'thief') {
      cameraCtrl.addTrauma(0.35);
      hud.showAlert(t('thiefKillAlert'), 'cyan', 2600);
    } else if (enemyType === 'alpha_boss' || enemyType === 'hive_boss') {
      cameraCtrl.addTrauma(0.55);
      if (frenzyMode) bossClearGraceTimer = 2.0;
      hud.showAlert(t('bossKillAlert'), 'cyan', 2400);
    } else if (enemyType === 'boss') {
      cameraCtrl.addTrauma(0.85);
      postProc.triggerImpact(0.032);
      hud.showAlert(t('finalBossKillAlert'), 'cyan', 2400);
      victoryPendingTimer = 2.0;
    }
  },
  (wx, wy, wz, text) => hud.spawnTauntPop(wx, wy, wz, text)
);

stratMgr = createStratagemManager(
  port.scene,
  particles,
  port.spawnFlashLight,
  cameraCtrl,
  postProc,
  (bannerText) => hud.showAlert(bannerText, 'cyan', 2200),
  player.spawnLightningArc
);

// Touch & Mouse Input
const keys = new Set();
const mouseNdc = new THREE.Vector2(0, 0);
const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.0);
const aimWorldPos = new THREE.Vector3(0, 0, 10);
let isMouseDown = false;
let lastMouseMoveTime = 0;

function getCombinedMoveVector() {
  const tv = touchCtrl.getMoveVector();
  if (tv.lengthSq() > 0.001) {
    return tv.clone();
  }
  const vec = new THREE.Vector3(0, 0, 0);
  if (keys.has('w') || keys.has('arrowup')) vec.z -= 1;
  if (keys.has('s') || keys.has('arrowdown')) vec.z += 1;
  if (keys.has('a') || keys.has('arrowleft')) vec.x -= 1;
  if (keys.has('d') || keys.has('arrowright')) vec.x += 1;
  if (vec.lengthSq() > 0) vec.normalize();
  return vec;
}

function triggerStratagemKey(k, preferAutoLock = false) {
  if (gameState !== 'PLAYING') return;
  const useSmart = preferAutoLock || touchCtrl.isTouchMode() || performance.now() - lastMouseMoveTime > 900;
  const target = useSmart
    ? enemyMgr.findBestClusterTarget(player.state.pos.x, player.state.pos.z)
    : aimWorldPos.clone();
  stratMgr.tryCall(k, player.state.pos, target);
}

const touchCtrl = createTouchControls({
  onDash() {
    if (gameState !== 'PLAYING') return;
    player.tryDash(getCombinedMoveVector());
  },
  onSkillAimStart(k, isManual, normX, normZ) {
    if (gameState !== 'PLAYING') return;
    if (isManual) {
      const tx = player.state.pos.x + normX * 14;
      const tz = player.state.pos.z + normZ * 14;
      stratMgr.updateAimPreview(k, { x: tx, z: tz });
    } else {
      stratMgr.hideAimPreview();
    }
  },
  onSkillAimMove(k, isManual, normX, normZ) {
    if (gameState !== 'PLAYING') return;
    if (isManual) {
      const tx = player.state.pos.x + normX * 14;
      const tz = player.state.pos.z + normZ * 14;
      stratMgr.updateAimPreview(k, { x: tx, z: tz });
    } else {
      stratMgr.hideAimPreview();
    }
  },
  onSkillRelease(k, isManual, normX, normZ) {
    stratMgr.hideAimPreview();
    if (gameState !== 'PLAYING') return;
    const target = isManual
      ? new THREE.Vector3(player.state.pos.x + normX * 14, 0, player.state.pos.z + normZ * 14)
      : enemyMgr.findBestClusterTarget(player.state.pos.x, player.state.pos.z);
    stratMgr.tryCall(k, player.state.pos, target);
  },
});
syncStageViewport();

const hangarCtrl = initHangarAndMechPicker(meta, (updated) => {
  player.applyMechSetup(updated.selectedMech, updated.upgrades);
});
player.applyMechSetup(meta.selectedMech, meta.upgrades);

function renderPortalHeroAndSwitcher() {
  const s = getPackSummary();
  const elBadge = document.getElementById('pack-badge');
  const elTagline = document.getElementById('pack-tagline');
  const elTitle = document.getElementById('pack-title');
  const elSub = document.getElementById('pack-subtitle');
  const elLead = document.getElementById('pack-lead');
  const elStoryBtn = document.getElementById('btn-watch-story');

  if (elBadge) elBadge.textContent = s.badge;
  if (elTagline) elTagline.textContent = s.tagline;
  if (elTitle) elTitle.textContent = s.name;
  if (elSub) elSub.textContent = `${s.totalWaves} ${isEn() ? 'WAVES' : '波'} · ${s.slot}`;
  if (elLead) elLead.textContent = s.lead;
  if (elStoryBtn) elStoryBtn.classList.toggle('hidden', !hasCutscene());

  const elSwitcher = document.getElementById('pack-switcher');
  if (elSwitcher) {
    const packs = getAllPacks();
    const activeId = getActivePack().id;
    elSwitcher.innerHTML = '';
    packs.forEach((p) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `pack-pill mono${p.id === activeId ? ' active' : ''}`;
      pill.textContent = `${p.slot || p.id.toUpperCase()} · ${getPackLabel(p, 'subtitle') || p.id}`;
      pill.addEventListener('click', () => {
        if (p.id === activeId) return;
        window.location.href = buildPackSwitchUrl(p.id);
      });
      elSwitcher.appendChild(pill);
    });
  }
}

function renderLinksModalList() {
  const elList = document.getElementById('links-list');
  if (!elList) return;
  const en = isEn();
  const entries = [
    {
      label: en ? 'LAB-05 Portal (Demo + Starter)' : 'LAB-05 在线主站（完整示例 + 模板）',
      url: 'https://another-solution-lab.github.io/tiny-3d-roguelite/',
    },
    {
      label: en ? 'Starter Minimal Template (?game=starter)' : '极简起手模板直达（零图片 · ~480KB）',
      url: 'https://another-solution-lab.github.io/tiny-3d-roguelite/?game=starter',
    },
    {
      label: en ? 'Demo-01 Standalone Mirror (Saltfall)' : 'Demo-01 独立在线试玩（铁甲零号港）',
      url: 'https://hjr1391.github.io/saltfall/',
    },
    {
      label: en ? 'CN Fast Mirror (Baidu Cloud)' : '国内直连镜像（百度云节点）',
      url: 'http://182.61.61.245/saltfall/',
    },
    {
      label: en ? 'Another Solution Lab Org' : '另一种解 Lab 开源组织主页',
      url: 'https://github.com/another-solution-lab/tiny-3d-roguelite',
    },
  ];

  elList.innerHTML = '';
  entries.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'link-row';
    const urlEsc = item.url;
    row.innerHTML = `
      <div class="link-meta">
        <div class="link-title">${item.label}</div>
        <a class="link-url mono" href="${urlEsc}" target="_blank" rel="noopener">${urlEsc}</a>
      </div>
      <div class="link-btns">
        <button type="button" class="btn-secondary mono btn-copy-url">${en ? 'Copy' : '复制'}</button>
        <a class="btn-primary mono btn-open-url" href="${urlEsc}" target="_blank" rel="noopener">${en ? 'Open' : '打开'} ↗</a>
      </div>
    `;
    const copyBtn = row.querySelector('.btn-copy-url');
    copyBtn?.addEventListener('click', () => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(urlEsc).catch(() => {});
      }
      copyBtn.textContent = en ? 'Copied' : '已复制';
      setTimeout(() => { copyBtn.textContent = en ? 'Copy' : '复制'; }, 1500);
    });
    elList.appendChild(row);
  });
}

window.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') {
    syncStageViewport();
  }
}, { passive: true });

window.addEventListener('mousemove', (e) => {
  const pt = clientToStagePoint(e.clientX, e.clientY);
  mouseNdc.x = (pt.x / pt.metrics.width) * 2 - 1;
  mouseNdc.y = -(pt.y / pt.metrics.height) * 2 + 1;
  lastMouseMoveTime = performance.now();
});

window.addEventListener('mousedown', (e) => {
  if (e.button === 0 && gameState === 'PLAYING') isMouseDown = true;
});
window.addEventListener('mouseup', (e) => {
  if (e.button === 0) isMouseDown = false;
});

function setPausedState(pauseOn) {
  if (pauseOn && gameState === 'PLAYING') {
    gameState = 'PAUSED';
    isMouseDown = false;
    touchCtrl.hide();
    hud.setPaused(true);
  } else if (!pauseOn && gameState === 'PAUSED') {
    gameState = 'PLAYING';
    hud.setPaused(false);
    touchCtrl.show();
    lastTime = performance.now();
  }
}

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys.add(k);

  if (gameState === 'TITLE' && e.key === 'Enter') {
    const elLinks = document.getElementById('links-modal');
    if (elLinks && !elLinks.classList.contains('hidden')) return;
    if (elHangarModal && !elHangarModal.classList.contains('hidden')) return;
    beginIntroAndStart();
    return;
  }
  if (gameState === 'ENDED' && e.key === 'Enter') {
    returnToHangar();
    return;
  }
  if (e.key === 'Escape') {
    const elLinks = document.getElementById('links-modal');
    if (elLinks && !elLinks.classList.contains('hidden')) {
      elLinks.classList.add('hidden');
      return;
    }
    if (elHangarModal && !elHangarModal.classList.contains('hidden')) {
      elHangarModal.classList.add('hidden');
      return;
    }
    if (gameState === 'PLAYING') {
      e.preventDefault();
      setPausedState(true);
      return;
    }
    if (gameState === 'PAUSED') {
      e.preventDefault();
      setPausedState(false);
      return;
    }
  }
  if (gameState !== 'PLAYING') return;

  if (e.code === 'Space') {
    e.preventDefault();
    player.tryDash(getCombinedMoveVector());
  } else if (k === 'q' || k === 'e' || k === 'r') {
    triggerStratagemKey(k, false);
  } else if (k === 'f') {
    toggleAutoFire();
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.key.toLowerCase());
});

// UI Button Bindings
const elHangarModal = document.getElementById('hangar-modal');
const elLinksModal = document.getElementById('links-modal');

document.getElementById('btn-deploy').addEventListener('click', beginInstantDeploy);
document.getElementById('btn-redeploy').addEventListener('click', returnToHangar);
document.getElementById('btn-open-hangar')?.addEventListener('click', () => {
  hangarCtrl.refresh();
  elHangarModal?.classList.remove('hidden');
});
document.getElementById('btn-close-hangar')?.addEventListener('click', () => {
  elHangarModal?.classList.add('hidden');
  if (gameState === 'ENDED') returnToHangar();
});
document.getElementById('btn-debrief-hangar')?.addEventListener('click', () => {
  hangarCtrl.refresh();
  elHangarModal?.classList.remove('hidden');
});
document.getElementById('btn-open-links')?.addEventListener('click', () => {
  renderLinksModalList();
  elLinksModal?.classList.remove('hidden');
});
document.getElementById('btn-close-links')?.addEventListener('click', () => {
  elLinksModal?.classList.add('hidden');
});

document.getElementById('btn-watch-story')?.addEventListener('click', () => {
  if (gameState !== 'TITLE' || !hasCutscene()) return;
  sfx.init();
  elHangarModal?.classList.add('hidden');
  elLinksModal?.classList.add('hidden');
  if (touchCtrl.isTouchMode() && window.screen?.orientation?.lock) {
    window.screen.orientation.lock('landscape').catch(() => {});
  }
  hud.hideStart();
  gameState = 'CUTSCENE';
  cutscene.play(meta.selectedMech, () => {
    meta.storySeen = true;
    saveMeta(meta);
    startNewRun();
  });
});

document.getElementById('btn-hud-pause')?.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  setPausedState(true);
});
document.getElementById('btn-pause-resume')?.addEventListener('click', () => setPausedState(false));
document.getElementById('btn-pause-restart')?.addEventListener('click', () => {
  hud.setPaused(false);
  startNewRun();
});
document.getElementById('btn-pause-quit')?.addEventListener('click', returnToHangar);

const SVG_SPEAKER_ON = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2.5 6.2H5.2L9 3V13L5.2 9.8H2.5V6.2Z"/><path d="M11.3 5.2C12.2 6.1 12.2 9.9 11.3 10.8"/><path d="M13 3.5C14.7 5.4 14.7 10.6 13 12.5"/></svg>';
const SVG_SPEAKER_OFF = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2.5 6.2H5.2L9 3V13L5.2 9.8H2.5V6.2Z"/><path d="M11.5 5.8L14.5 10.2M14.5 5.8L11.5 10.2"/></svg>';

const btnMute = document.getElementById('btn-mute-toggle');
function syncMuteBtn() {
  if (!btnMute) return;
  const muted = sfx.isMuted();
  btnMute.innerHTML = muted ? SVG_SPEAKER_OFF : SVG_SPEAKER_ON;
  btnMute.classList.toggle('muted', muted);
}
btnMute?.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  sfx.toggleMute();
  syncMuteBtn();
});
syncMuteBtn();

const btnAutofire = document.getElementById('btn-autofire');
function syncAutofireBtn() {
  if (!btnAutofire) return;
  btnAutofire.classList.toggle('active', player.state.autoFire);
  btnAutofire.innerHTML = `<span class="dot"></span> ${t('autoAimOn')} <span class="key-hint">[F]</span>: ${t(player.state.autoFire ? 'on' : 'off')}`;
}
function toggleAutoFire() {
  player.state.autoFire = !player.state.autoFire;
  syncAutofireBtn();
}
btnAutofire.addEventListener('click', toggleAutoFire);

document.getElementById('btn-theme-toggle')?.addEventListener('click', () => {
  const cur = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'paper';
  const next = cur === 'dark' ? 'paper' : 'dark';
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (_) {}
  sfx.playUiClick?.();
  applyDomI18n();
});

document.querySelectorAll('.lang-toggle-btn').forEach((btn) => {
  btn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
  });
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    sfx.playUiClick?.();
    toggleLang();
  });
});

onLangChange(() => {
  applyDomI18n();
  renderPortalHeroAndSwitcher();
  hangarCtrl.refresh();
  shopCtrl.refresh();
  cutscene.refresh();
  hud.refreshDebrief();
  hud.refreshActiveOverlays();
  syncAutofireBtn();
  if (elLinksModal && !elLinksModal.classList.contains('hidden')) renderLinksModalList();
});

applyDomI18n();
renderPortalHeroAndSwitcher();
syncAutofireBtn();

['q', 'e', 'r'].forEach((k) => {
  const btn = document.getElementById(`strat-${k}`);
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    triggerStratagemKey(k, true);
  });
});

function beginInstantDeploy() {
  if (gameState !== 'TITLE') return;
  sfx.init();
  elHangarModal?.classList.add('hidden');
  elLinksModal?.classList.add('hidden');
  if (touchCtrl.isTouchMode() && window.screen?.orientation?.lock) {
    window.screen.orientation.lock('landscape').catch(() => {});
  }
  hud.hideStart();
  if (hasCutscene() && !meta.storySeen) {
    gameState = 'CUTSCENE';
    cutscene.play(meta.selectedMech, () => {
      meta.storySeen = true;
      saveMeta(meta);
      startNewRun();
    });
  } else {
    startNewRun();
  }
}

function beginIntroAndStart() {
  beginInstantDeploy();
}

function returnToHangar() {
  gameState = 'TITLE';
  elHangarModal?.classList.add('hidden');
  elLinksModal?.classList.add('hidden');
  hud.setPaused(false);
  touchCtrl.hide();
  hangarCtrl.refresh();
  port.setZoneTheme(0);
  hud.showStart();
}

function startNewRun() {
  sfx.init();
  shopCtrl.resetShop();
  player.resetRun(meta.selectedMech, meta.upgrades);
  stratMgr.reset();
  kills = 0;
  runKillsSinceHeal = 0;
  combo = 1.0;
  comboTimer = 0;
  peakCombo = 1.0;
  victoryPendingTimer = -1;
  bossClearGraceTimer = -1;
  startWave(0);
  hud.showQuickGuide(touchCtrl.isTouchMode());
}

function startWave(waveIdx) {
  currentWaveIdx = waveIdx;
  const cfg = WAVES_CONFIG[waveIdx];
  const total = WAVES_CONFIG.length;
  waveElapsed = 0;
  waveRemain = cfg.duration;
  spawnTimer = 0.5;
  bookDropTimer = 15.0;
  waveBossSpawned = false;
  waveThiefSpawned = false;
  frenzyMode = false;
  bossClearGraceTimer = -1;
  bossAlertStrobeTimer = 0;

  enemyMgr.reset();
  particles.reset();
  stratMgr.clearField();
  player.resetWavePositions();
  port.setZoneTheme(cfg.zone);

  gameState = 'PLAYING';
  hud.showPlaying();
  touchCtrl.show();

  const prefix = cfg.wave === 3 ? t('zoneAlert3') : cfg.wave === 5 ? t('zoneAlert5') : '';
  hud.showAlert(t('waveAlert', { prefix, wave: cfg.wave, total }), cfg.zone === 2 ? 'danger' : 'amber', 2200);

  pendingRadioEvent = null;
  if (cfg.wave === 1 && RADIO_CALLS.wave1(meta.selectedMech)) {
    pendingRadioEvent = { timer: 2.2, resolve: () => RADIO_CALLS.wave1(meta.selectedMech) };
  } else if (cfg.wave === 3 && RADIO_CALLS.wave3Zone) {
    pendingRadioEvent = { timer: 1.8, resolve: () => RADIO_CALLS.wave3Zone };
  } else if (cfg.wave === 5 && RADIO_CALLS.wave5Zone) {
    pendingRadioEvent = { timer: 1.8, resolve: () => RADIO_CALLS.wave5Zone };
  }

  for (let i = 0; i < 6; i++) {
    spawnWaveEnemy(cfg);
  }
}

function spawnWaveEnemy(cfg) {
  const angle = Math.random() * Math.PI * 2;
  const dist = 21 + Math.random() * 9;
  const sx = THREE.MathUtils.clamp(player.state.pos.x + Math.cos(angle) * dist, -ARENA_HALF_SIZE + 2, ARENA_HALF_SIZE - 2);
  const sz = THREE.MathUtils.clamp(player.state.pos.z + Math.sin(angle) * dist, -ARENA_HALF_SIZE + 2, ARENA_HALF_SIZE - 2);

  const pool = cfg.enemies;
  const type = pool[Math.floor(Math.random() * pool.length)];
  const dLevel = meta.danger || 1;
  const dHpMult = dLevel === 3 ? 1.8 : dLevel === 2 ? 1.35 : 1.0;
  const dSpdMult = dLevel === 3 ? 1.26 : dLevel === 2 ? 1.14 : 1.0;

  const hpScale = (1 + (cfg.wave - 1) * 0.28) * dHpMult;
  const speedScale = (1 + (cfg.wave - 1) * 0.06) * dSpdMult;
  enemyMgr.spawnEnemyByType(type, sx, sz, hpScale, speedScale);
}

function endRun(victory) {
  gameState = 'ENDED';
  isMouseDown = false;
  touchCtrl.hide();
  hud.setBossEntranceStrobe(false);
  const danger = meta.danger || 1;
  const chipBonus = danger === 3 ? 1.75 : danger === 2 ? 1.35 : 1.0;
  const earnedMetaChips = Math.max(
    15,
    Math.round((kills * 0.7 + (currentWaveIdx + 1) * 18 + (victory ? 80 : 0)) * chipBonus)
  );
  meta.chips += earnedMetaChips;

  let unlockedNextDanger = 0;
  if (victory && danger >= (meta.maxDangerUnlocked || 1) && (meta.maxDangerUnlocked || 1) < 3) {
    meta.maxDangerUnlocked = Math.min(3, (meta.maxDangerUnlocked || 1) + 1);
    unlockedNextDanger = meta.maxDangerUnlocked;
  }
  saveMeta(meta);

  hud.showDebrief(victory, {
    mechId: player.state.mechId,
    wave: currentWaveIdx + 1,
    kills,
    peakCombo,
    earnedMetaChips,
    danger,
    unlockedNextDanger,
  });
}

function updateDirector(dt) {
  const cfg = WAVES_CONFIG[currentWaveIdx];
  waveElapsed += dt;
  waveRemain = Math.max(0, cfg.duration - waveElapsed);

  if (bossAlertStrobeTimer > 0) {
    bossAlertStrobeTimer -= dt;
    if (bossAlertStrobeTimer <= 0) hud.setBossEntranceStrobe(false);
  }

  if (pendingRadioEvent) {
    pendingRadioEvent.timer -= dt;
    if (pendingRadioEvent.timer <= 0) {
      const ev = pendingRadioEvent;
      pendingRadioEvent = null;
      hud.showRadioCommsFrom(ev.resolve);
    }
  }

  // Bonus Loot Thief Spawn
  const thiefTime = cfg.wave === 1 ? 11 : 21;
  if (!waveThiefSpawned && waveElapsed >= thiefTime) {
    waveThiefSpawned = true;
    const ang = Math.random() * Math.PI * 2;
    const tx = THREE.MathUtils.clamp(player.state.pos.x + Math.cos(ang) * 14, -ARENA_HALF_SIZE + 4, ARENA_HALF_SIZE - 4);
    const tz = THREE.MathUtils.clamp(player.state.pos.z + Math.sin(ang) * 14, -ARENA_HALF_SIZE + 4, ARENA_HALF_SIZE - 4);
    enemyMgr.spawnEnemyByType('thief', tx, tz, 1 + currentWaveIdx * 0.25, 1);
    sfx.playSkillBook();
    hud.showAlert(t('thiefSpawnAlert'), 'amber', 2800);
  }

  // Boss Entrance Trigger
  if (cfg.bossType && !waveBossSpawned && waveElapsed >= cfg.bossTime) {
    waveBossSpawned = true;
    bossAlertStrobeTimer = 2.0;
    hud.setBossEntranceStrobe(true);
    enemyMgr.spawnBossWithEntrance(cfg.bossType, player.state.pos.x, player.state.pos.z);
    hud.showAlert(t('bossSpawnAlert'), 'danger', 2800);
    hud.showRadioCommsFrom(
      () => (cfg.bossType === 'alpha' ? RADIO_CALLS.alphaBoss : cfg.bossType === 'hive' ? RADIO_CALLS.hiveBoss : RADIO_CALLS.titanBoss),
      4600
    );
    cameraCtrl.addTrauma(0.5);
  }

  // Periodic Battlefield Skill Book Drop
  bookDropTimer -= dt;
  if (bookDropTimer <= 0) {
    bookDropTimer = 17.5;
    const book = SKILL_BOOKS[Math.floor(Math.random() * SKILL_BOOKS.length)];
    const ang = Math.random() * Math.PI * 2;
    const bx = THREE.MathUtils.clamp(player.state.pos.x + Math.cos(ang) * 9, -ARENA_HALF_SIZE + 4, ARENA_HALF_SIZE - 4);
    const bz = THREE.MathUtils.clamp(player.state.pos.z + Math.sin(ang) * 9, -ARENA_HALF_SIZE + 4, ARENA_HALF_SIZE - 4);
    particles.spawnSkillBook(bx, bz, book);
    hud.showAlert(t('bookDropAlert'), 'cyan', 2200);
  }

  if (victoryPendingTimer > 0) {
    victoryPendingTimer -= dt;
    if (victoryPendingTimer <= 0) {
      endRun(true);
      return;
    }
  }

  const hasBossAlive = enemyMgr.hasActiveBoss();

  if (waveRemain <= 0 && hasBossAlive) {
    if (!frenzyMode) {
      frenzyMode = true;
      bossAlertStrobeTimer = 2.2;
      hud.setBossEntranceStrobe(true);
      hud.showAlert(t('frenzyAlert'), 'danger', 3000);
      cameraCtrl.addTrauma(0.45);
    }
  }

  if (bossClearGraceTimer > 0) {
    bossClearGraceTimer -= dt;
    if (bossClearGraceTimer > 0) return;
  }

  if (waveRemain <= 0 && !hasBossAlive && victoryPendingTimer < 0) {
    if (currentWaveIdx >= WAVES_CONFIG.length - 1) {
      endRun(true);
    } else {
      gameState = 'SHOP';
      isMouseDown = false;
      touchCtrl.hide();
      hud.setBossEntranceStrobe(false);
      shopCtrl.openWaveShop(cfg.wave, player, stratMgr, () => {
        startWave(currentWaveIdx + 1);
      });
    }
    return;
  }

  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    const isOnboardingRamp = currentWaveIdx === 0 && waveElapsed < 6.0;
    const count = isOnboardingRamp
      ? 2
      : frenzyMode
      ? Math.max(1, Math.floor(cfg.packSize * 0.5))
      : cfg.packSize;
    for (let i = 0; i < count; i++) {
      spawnWaveEnemy(cfg);
    }
    spawnTimer = isOnboardingRamp ? cfg.spawnInterval * 1.45 : frenzyMode ? cfg.spawnInterval * 1.45 : cfg.spawnInterval;
  }
}

window.addEventListener('resize', syncStageViewport);
window.addEventListener('orientationchange', () => {
  setTimeout(syncStageViewport, 120);
});

document.addEventListener('visibilitychange', () => {
  isPausedByVisibility = document.visibilityState === 'hidden';
  lastTime = performance.now();
});

gameStage.addEventListener('contentvisibilityautostatechange', (e) => {
  isPausedByVisibility = e.skipped;
  lastTime = performance.now();
});

let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  if (isPausedByVisibility) {
    lastTime = now;
    return;
  }

  const rawDt = (now - lastTime) / 1000;
  lastTime = now;
  const dt = Math.min(0.05, Math.max(0.001, rawDt));
  totalElapsed += dt;

  if (gameState === 'TITLE' || gameState === 'CUTSCENE') {
    cameraCtrl.updateTitleOrbit(dt);
    port.update(dt, totalElapsed, new THREE.Vector3(0, 0, 0));
    postProc.update(dt);
    postProc.composer.render();
    return;
  }

  if (gameState === 'PLAYING') {
    raycaster.setFromCamera(mouseNdc, cameraCtrl.camera);
    raycaster.ray.intersectPlane(groundPlane, aimWorldPos);

    const moveVec = getCombinedMoveVector();
    const useAutoAim = player.state.autoFire && (touchCtrl.isTouchMode() || now - lastMouseMoveTime > 1200);

    player.update(dt, moveVec, aimWorldPos, useAutoAim, isMouseDown, port.obstacles, enemyMgr);

    if (player.state.hp <= 0) {
      endRun(false);
      return;
    }

    updateDirector(dt);
    if (gameState !== 'PLAYING') return;

    const frenzyMult = frenzyMode ? 1.45 : (meta.danger === 3 ? 1.12 : meta.danger === 2 ? 1.05 : 1.0);
    enemyMgr.update(dt, totalElapsed, player, port.obstacles, frenzyMult);
    stratMgr.update(dt, totalElapsed, enemyMgr);

    const chipMult = 1 + (meta.upgrades.greed || 0) * 0.15;
    particles.update(
      dt,
      totalElapsed,
      player.state.pos,
      player.state.pickupRadius,
      (val) => {
        player.state.chips += Math.max(1, Math.round(val * chipMult));
        sfx.playShardPickup(combo);
      },
      (bookDef) => {
        bookDef.apply(player.state, stratMgr);
        sfx.playSkillBook();
        const bText = getBookText(bookDef);
        hud.showAlert(t('bookPickAlert', { title: bText.title, effect: bText.effect }), 'cyan', 2400);
        const shock = MECHS[player.state.mechId]?.shockwaveOnBook;
        if (shock) {
          particles.spawnRing(player.state.pos.x, player.state.pos.z, shock.radius, shock.colorHex || 0x67e8f9, 0.45);
          enemyMgr.damageInRadius(player.state.pos.x, player.state.pos.z, shock.radius, shock.dmg * player.state.dmgMult, 16, true);
          cameraCtrl.addTrauma(0.32);
        }
      }
    );

    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 1.0;
    }

    cameraCtrl.updateFollow(dt, player.state.pos, aimWorldPos);
    port.update(dt, totalElapsed, player.state.pos);
    hud.update(
      dt,
      WAVES_CONFIG[currentWaveIdx],
      waveRemain,
      kills,
      combo,
      player.state,
      stratMgr,
      enemyMgr.getActiveBossInfo(),
      {
        danger: meta.danger || 1,
        isFrenzy: frenzyMode,
        hasBoss: enemyMgr.hasActiveBoss(),
      }
    );
    touchCtrl.updateDashUI(player.state.dashCharges, player.state.maxDashCharges, player.state.dashRechargeTimer, player.state.dashRechargeTime);
    touchCtrl.updateSkillsUI(stratMgr.stratagems);
  } else if (gameState === 'PAUSED') {
    postProc.composer.render();
    return;
  } else {
    port.update(dt * 0.25, totalElapsed, player.state.pos);
  }

  postProc.update(dt);
  postProc.composer.render();
}

hud.showStart();
requestAnimationFrame(animate);
