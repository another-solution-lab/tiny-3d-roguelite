import * as THREE from 'three';
import { MECHS, WEAPONS, WAVES_CONFIG, getMechText, getWeaponText, getZoneName, getPackCredits } from '../data/gameData.js';
import { sfx } from '../audio/sfxSynth.js';
import { isEn, t } from '../i18n/i18n.js';
import { getStageMetrics } from '../engine/stageViewport.js';

export function createHudController(camera) {
  const elHud = document.getElementById('hud');
  const elStart = document.getElementById('start-screen');
  const elDebrief = document.getElementById('debrief-screen');
  const elPause = document.getElementById('pause-modal');
  const elFloatLayer = document.getElementById('floating-layer');
  const elLowHpVignette = document.getElementById('low-hp-vignette');
  const elBossStrobe = document.getElementById('boss-red-strobe');
  const elQuickGuide = document.getElementById('quick-guide-toast');
  const elCommsBar = document.getElementById('comms-radio-bar');
  const elCommsSpeaker = document.getElementById('comms-speaker');
  const elCommsText = document.getElementById('comms-text');

  const elZoneLabel = document.getElementById('hud-zone-label');
  const elWave = document.getElementById('hud-wave');
  const elDangerTag = document.getElementById('hud-danger-tag');
  const elTimerPanel = document.getElementById('hud-timer-panel');
  const elTimer = document.getElementById('hud-timer');
  const elTimerSub = document.getElementById('hud-timer-sub');
  const elKills = document.getElementById('hud-kills');
  const elChips = document.getElementById('hud-chips');
  const elComboBox = document.getElementById('hud-combo-box');
  const elCombo = document.getElementById('hud-combo');

  const elMechName = document.getElementById('hud-mech-name');
  const elHpText = document.getElementById('hud-hp-text');
  const elHpFill = document.getElementById('hud-hp-fill');
  const elDashPips = document.getElementById('hud-dash-pips').children;
  const elDashCdFill = document.getElementById('hud-dash-cd-fill');
  const elDashCdText = document.getElementById('hud-dash-cd-text');
  const elWeaponPills = document.getElementById('hud-weapon-pills');

  // Compact mobile landscape vitals strip
  const elMobMechName = document.getElementById('m-hud-mech-name');
  const elMobHpText = document.getElementById('m-hud-hp-text');
  const elMobHpFill = document.getElementById('m-hud-hp-fill');
  const elMobWeaponPills = document.getElementById('m-hud-weapon-pills');

  const elBossBox = document.getElementById('boss-bar-container');
  const elBossName = document.getElementById('boss-name');
  const elBossHpText = document.getElementById('boss-hp-text');
  const elBossHpFill = document.getElementById('boss-hp-fill');

  const elAlert = document.getElementById('alert-banner');
  const elAlertText = document.getElementById('alert-text');
  let alertTimeout = null;
  let guideTimeout = null;
  let commsTimeout = null;
  let heartbeatTimer = 0;

  const stratEls = {
    q: { card: document.getElementById('strat-q'), title: document.getElementById('strat-q-title'), status: document.getElementById('strat-q-status'), bar: document.getElementById('strat-q-bar') },
    e: { card: document.getElementById('strat-e'), title: document.getElementById('strat-e-title'), status: document.getElementById('strat-e-status'), bar: document.getElementById('strat-e-bar') },
    r: { card: document.getElementById('strat-r'), title: document.getElementById('strat-r-title'), status: document.getElementById('strat-r-status'), bar: document.getElementById('strat-r-bar') },
  };

  const tmpVec = new THREE.Vector3();
  let lastPopTime = 0;
  let tauntCount = 0;
  let lastDebrief = null;
  let lastGuideTouch = false;
  let activeRadioFn = null;

  function renderDebriefCredits() {
    const elCredits = document.getElementById('debrief-credits');
    if (!elCredits) return;
    const credits = getPackCredits();
    if (!credits || credits.show === false) {
      elCredits.classList.add('hidden');
      return;
    }
    elCredits.classList.remove('hidden');
    const en = isEn();
    const aLabel = en ? credits.authorLabel?.en : credits.authorLabel?.zh;
    const aName = en ? credits.authorName?.en : credits.authorName?.zh;
    const nLabel = en ? credits.noteLabel?.en : credits.noteLabel?.zh;
    const invite = en ? credits.invite?.en : credits.invite?.zh;

    const elRow = document.getElementById('debrief-credit-row');
    const elInvite = document.getElementById('debrief-credit-invite');
    if (elRow) {
      elRow.innerHTML = `
        <span>${aLabel || ''}<strong>${aName || 'GARY'}</strong></span>
        <span class="creator-sep" aria-hidden="true">|</span>
        <span>${nLabel || ''}<code class="mono">${credits.noteValue || 'ANOTHER SOLUTION LAB // LAB-05'}</code></span>
      `;
    }
    if (elInvite) {
      elInvite.textContent = invite || '';
    }
  }

  function renderDebriefContent() {
    if (!lastDebrief) return;
    const { victory, stats } = lastDebrief;
    const total = WAVES_CONFIG.length;
    const badge = document.getElementById('debrief-badge');
    const title = document.getElementById('debrief-title');
    const desc = document.getElementById('debrief-desc');

    if (victory) {
      badge.textContent = t('debriefVicBadge', { danger: stats.danger || 1 });
      badge.className = 'debrief-badge mono';
      title.textContent = t('debriefVicTitle');
      const unlockMsg = stats.unlockedNextDanger
        ? t('debriefVicUnlock', { next: stats.unlockedNextDanger })
        : '';
      desc.textContent = t('debriefVicDesc', {
        mech: getMechText(MECHS[stats.mechId])?.name || stats.mechId,
        total,
        chips: stats.earnedMetaChips,
        unlock: unlockMsg,
      });
    } else {
      badge.textContent = t('debriefDefBadge', { danger: stats.danger || 1 });
      badge.className = 'debrief-badge mono kia';
      title.textContent = t('debriefDefTitle');
      desc.textContent = t('debriefDefDesc', {
        wave: stats.wave,
        total,
        chips: stats.earnedMetaChips,
      });
    }

    document.getElementById('end-time').textContent = t('debriefWaveVal', { wave: stats.wave, total });
    document.getElementById('end-kills').textContent = stats.kills;
    document.getElementById('end-combo').textContent = `x${stats.peakCombo.toFixed(1)}`;
    document.getElementById('end-strat').textContent = isEn() ? `+${stats.earnedMetaChips} Chips` : `+${stats.earnedMetaChips} 芯片`;
    renderDebriefCredits();
  }

  return {
    showStart() {
      elStart.classList.remove('hidden');
      elHud.classList.add('hidden');
      elDebrief.classList.add('hidden');
      elPause?.classList.add('hidden');
      elLowHpVignette.classList.add('hidden');
      elBossStrobe.classList.add('hidden');
      if (elQuickGuide) elQuickGuide.classList.add('hidden');
      if (elCommsBar) elCommsBar.classList.add('hidden');
    },
    hideStart() {
      elStart.classList.add('hidden');
    },
    showPlaying() {
      elStart.classList.add('hidden');
      elDebrief.classList.add('hidden');
      elPause?.classList.add('hidden');
      elHud.classList.remove('hidden');
    },
    setPaused(paused) {
      elPause?.classList.toggle('hidden', !paused);
    },
    showQuickGuide(isTouch) {
      if (!elQuickGuide) return;
      lastGuideTouch = Boolean(isTouch);
      elQuickGuide.textContent = t(lastGuideTouch ? 'guideTouch' : 'guideDesktop');
      elQuickGuide.classList.remove('hidden');
      if (guideTimeout) clearTimeout(guideTimeout);
      guideTimeout = setTimeout(() => elQuickGuide.classList.add('hidden'), 4200);
    },
    showRadioComms(speaker, color, text, durationMs = 4200, keepFn = false) {
      if (!elCommsBar || !speaker || !text) return;
      if (!keepFn) activeRadioFn = null;
      elCommsSpeaker.textContent = speaker;
      elCommsSpeaker.style.color = color || '#67E8F9';
      elCommsBar.style.borderLeftColor = color || '#67E8F9';
      elCommsText.textContent = text;
      elCommsBar.classList.remove('hidden');
      sfx.playRadioChirp();
      if (commsTimeout) clearTimeout(commsTimeout);
      commsTimeout = setTimeout(() => {
        elCommsBar.classList.add('hidden');
        activeRadioFn = null;
      }, durationMs);
    },
    showRadioCommsFrom(callFn, durationMs = 4200) {
      const payload = typeof callFn === 'function' ? callFn() : null;
      if (!payload || !payload[0]) return;
      activeRadioFn = callFn;
      const [speaker, color, text] = payload;
      this.showRadioComms(speaker, color, text, durationMs, true);
    },
    refreshActiveOverlays() {
      if (elQuickGuide && !elQuickGuide.classList.contains('hidden')) {
        elQuickGuide.textContent = t(lastGuideTouch ? 'guideTouch' : 'guideDesktop');
      }
      if (activeRadioFn && elCommsBar && !elCommsBar.classList.contains('hidden')) {
        const payload = activeRadioFn();
        if (payload && payload[0]) {
          const [speaker, color, text] = payload;
          elCommsSpeaker.textContent = speaker;
          elCommsSpeaker.style.color = color || '#67E8F9';
          elCommsBar.style.borderLeftColor = color || '#67E8F9';
          elCommsText.textContent = text;
        }
      }
    },
    showAlert(text, variant = 'amber', durationMs = 2600) {
      elAlertText.textContent = text;
      elAlert.className = `alert-banner ${variant}`;
      elAlert.classList.remove('hidden');
      if (alertTimeout) clearTimeout(alertTimeout);
      alertTimeout = setTimeout(() => elAlert.classList.add('hidden'), durationMs);
    },
    setBossEntranceStrobe(active) {
      elBossStrobe.classList.toggle('hidden', !active);
    },
    spawnDamagePop(wx, wy, wz, val, isStratagem) {
      const now = performance.now();
      if (!isStratagem && now - lastPopTime < 55) return;
      if (elFloatLayer.childElementCount > 18) return;
      lastPopTime = now;

      tmpVec.set(wx, wy, wz).project(camera);
      if (tmpVec.z > 1) return;
      const metrics = getStageMetrics();
      const sx = (tmpVec.x * 0.5 + 0.5) * metrics.width;
      const sy = (-tmpVec.y * 0.5 + 0.5) * metrics.height;

      const div = document.createElement('div');
      div.className = `dmg-pop${isStratagem ? ' synergy' : val >= 45 ? ' crit' : ''}`;
      div.textContent = val;
      div.style.left = `${sx + (Math.random() - 0.5) * 18}px`;
      div.style.top = `${sy}px`;
      elFloatLayer.appendChild(div);
      setTimeout(() => div.remove(), 650);
    },
    spawnTauntPop(wx, wy, wz, text) {
      if (tauntCount >= 3 || !text) return;
      tmpVec.set(wx, wy, wz).project(camera);
      if (tmpVec.z > 1) return;
      const metrics = getStageMetrics();
      const sx = (tmpVec.x * 0.5 + 0.5) * metrics.width;
      const sy = (-tmpVec.y * 0.5 + 0.5) * metrics.height;
      if (sx < 40 || sx > metrics.width - 40 || sy < 50 || sy > metrics.height - 60) return;

      tauntCount += 1;
      const bubble = document.createElement('div');
      bubble.className = 'mob-taunt';
      bubble.textContent = text;
      bubble.style.left = `${sx}px`;
      bubble.style.top = `${sy}px`;
      elFloatLayer.appendChild(bubble);
      setTimeout(() => {
        tauntCount = Math.max(0, tauntCount - 1);
        bubble.remove();
      }, 1500);
    },
    showDebrief(victory, stats) {
      elHud.classList.add('hidden');
      elPause?.classList.add('hidden');
      elLowHpVignette.classList.add('hidden');
      elBossStrobe.classList.add('hidden');
      elDebrief.classList.remove('hidden');
      lastDebrief = { victory, stats };
      renderDebriefContent();
    },
    refreshDebrief() {
      if (elDebrief.classList.contains('hidden')) return;
      renderDebriefContent();
    },
    update(dt, waveCfg, waveRemainSec, kills, combo, playerState, stratMgr, activeBoss, opts = {}) {
      const danger = opts.danger || 1;
      const total = WAVES_CONFIG.length;
      elZoneLabel.textContent = getZoneName(waveCfg);
      elWave.textContent = `${t('wavePrefix')} 0${waveCfg.wave} / 0${total}`;
      if (elDangerTag) {
        elDangerTag.textContent = isEn() ? `D${danger}` : `难度${danger}`;
        elDangerTag.className = `danger-tag lvl-${danger}`;
      }

      const isFrenzy = Boolean(opts.isFrenzy);
      const hasBoss = Boolean(activeBoss && activeBoss.active);
      if (isFrenzy) {
        elTimer.textContent = t('timerFrenzy');
        if (elTimerSub) elTimerSub.textContent = t('timerSubFrenzy');
      } else {
        elTimer.textContent = `${Math.max(0, waveRemainSec).toFixed(1)}s`;
        if (elTimerSub) elTimerSub.textContent = t(hasBoss ? 'timerSubBoss' : 'timerSubDefault');
      }
      elTimer.classList.toggle('frenzy', isFrenzy);
      if (elTimerPanel) elTimerPanel.classList.toggle('frenzy', isFrenzy);

      elKills.textContent = kills;
      elChips.textContent = `${playerState.chips}`;

      elCombo.textContent = `x${combo.toFixed(1)}`;
      elComboBox.classList.toggle('hot', combo >= 2.5);

      const mech = MECHS[playerState.mechId];
      const mechText = getMechText(mech);
      const darkAccent = mech.cssColorDark || mech.cssColor;
      elMechName.textContent = mechText.shortName;
      elMechName.style.color = darkAccent;

      // Prominent HP Bar & Low-HP Red Vignette Pulse
      const hpPct = Math.max(0, (playerState.hp / playerState.maxHp) * 100);
      elHpText.textContent = `${Math.ceil(playerState.hp)} / ${playerState.maxHp}`;
      elHpFill.style.width = `${hpPct}%`;
      const isLowHp = hpPct > 0 && hpPct <= 35;
      elHpFill.classList.toggle('low', isLowHp);
      elLowHpVignette.classList.toggle('hidden', !isLowHp);

      if (elMobMechName) {
        elMobMechName.textContent = mechText.name.split('·')[0].trim();
        elMobMechName.style.color = darkAccent;
        elMobHpText.textContent = `${Math.ceil(playerState.hp)}/${playerState.maxHp}`;
        elMobHpFill.style.width = `${hpPct}%`;
        elMobHpFill.classList.toggle('low', isLowHp);
      }
      if (isLowHp) {
        heartbeatTimer -= dt;
        if (heartbeatTimer <= 0) {
          heartbeatTimer = 1.05;
          sfx.playHeartbeat();
        }
      } else {
        heartbeatTimer = 0;
      }

      // Prominent Thruster Dash CD Bar
      for (let i = 0; i < elDashPips.length; i++) {
        elDashPips[i].classList.toggle('active', i < playerState.dashCharges);
      }
      if (playerState.dashCharges >= playerState.maxDashCharges) {
        elDashCdFill.style.width = '100%';
        elDashCdText.textContent = t('dashFull');
      } else {
        const pct = Math.min(100, (playerState.dashRechargeTimer / playerState.dashRechargeTime) * 100);
        elDashCdFill.style.width = `${pct}%`;
        const left = Math.max(0, playerState.dashRechargeTime - playerState.dashRechargeTimer);
        elDashCdText.textContent = `${left.toFixed(1)}s`;
      }

      // Compact Live Equipped Weapon Pills (Desktop & Mobile strip)
      const pillsHtml = playerState.weapons
        .map((w) => `<span class="w-pill" style="border-color:${WEAPONS[w.id].color}">${getWeaponText(WEAPONS[w.id]).name} <em style="color:#FBBF24">${'★'.repeat(w.star)}</em></span>`)
        .join('');
      elWeaponPills.innerHTML = pillsHtml;
      if (elMobWeaponPills) elMobWeaponPills.innerHTML = pillsHtml;

      // Stratagem Rack
      ['q', 'e', 'r'].forEach((k) => {
        const s = stratMgr.stratagems[k];
        const ui = stratEls[k];
        ui.title.textContent = s.name;
        const evolvedCls = s.evolved ? ' evolved' : '';
        if (s.cd <= 0.01) {
          ui.card.className = `strat-card ready${evolvedCls}`;
          ui.status.textContent = t('ready');
          ui.bar.style.transform = 'scaleX(1)';
        } else {
          ui.card.className = `strat-card cooldown${evolvedCls}`;
          ui.status.textContent = `${s.cd.toFixed(1)}s`;
          ui.bar.style.transform = `scaleX(${Math.max(0, 1 - s.cd / s.maxCd)})`;
        }
      });

      if (activeBoss && activeBoss.active) {
        elBossBox.classList.remove('hidden');
        elBossName.textContent = activeBoss.name;
        const bPct = Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100);
        elBossHpFill.style.width = `${bPct}%`;
        elBossHpText.textContent = `${Math.ceil(bPct)}%`;
      } else {
        elBossBox.classList.add('hidden');
      }
    },
  };
}
