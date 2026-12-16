import {
  MECHS, WEAPONS, SYNERGY_SETS, SHOP_MODS, WAVES_CONFIG,
  DANGER_TIERS, META_UPGRADES, saveMeta,
  getMechText, getWeaponText, getSynergyText, getModText, getZoneName,
} from '../data/gameData.js';
import { isEn, t, tFamily } from '../i18n/i18n.js';
import { sfx } from '../audio/sfxSynth.js';

export function createShopController() {
  const elShopScreen = document.getElementById('shop-screen');
  const elShopTitle = document.getElementById('shop-wave-title');
  const elNextZone = document.getElementById('shop-next-zone');
  const elChipsVal = document.getElementById('shop-chips');
  const elLoadout = document.getElementById('shop-loadout');
  const elSynergies = document.getElementById('shop-synergies');
  const elGrid = document.getElementById('shop-cards');
  const elRerollBtn = document.getElementById('btn-shop-reroll');
  const elNextWaveBtn = document.getElementById('btn-shop-next');

  let rerollCost = 10;
  let lastCompletedWave = 0;
  let currentOffers = [null, null, null, null];
  let activePlayer = null;
  let activeStrat = null;
  let onContinueCb = null;

  function renderShopHeader() {
    const nextCfg = WAVES_CONFIG[lastCompletedWave] || WAVES_CONFIG[WAVES_CONFIG.length - 1];
    elShopTitle.textContent = t('shopWaveTitle', { wave: lastCompletedWave });
    elNextZone.textContent = t('shopNextZone', { zone: getZoneName(nextCfg) });
    elNextWaveBtn.textContent = t('shopNextWave', { nextWave: lastCompletedWave + 1 });
  }

  function rollOffers() {
    const weaponKeys = Object.keys(WEAPONS);
    const prev = currentOffers;
    const pickedMods = [];

    for (let i = 0; i < 4; i++) {
      const existing = prev[i];
      if (existing && existing.locked && !existing.bought) {
        if (existing.kind === 'mod') pickedMods.push(existing.item.id);
        continue;
      }

      if (i < 2) {
        const wk = weaponKeys[Math.floor(Math.random() * weaponKeys.length)];
        prev[i] = { kind: 'weapon', item: WEAPONS[wk], bought: false, locked: false };
      } else {
        const candidates = SHOP_MODS.filter((m) => !pickedMods.includes(m.id));
        const pool = candidates.length > 0 ? candidates : SHOP_MODS;
        const m = pool[Math.floor(Math.random() * pool.length)];
        pickedMods.push(m.id);
        prev[i] = { kind: 'mod', item: m, bought: false, locked: false };
      }
    }
    currentOffers = prev;
  }

  function renderSynergies() {
    if (!elSynergies || !activePlayer) return;
    const familyCounts = {};
    activePlayer.state.weapons.forEach((w) => {
      const fam = WEAPONS[w.id]?.family;
      if (fam) familyCounts[fam] = (familyCounts[fam] || 0) + 1;
    });

    elSynergies.innerHTML = '';
    SYNERGY_SETS.forEach((s) => {
      const count = familyCounts[s.family] || 0;
      const isActive = count >= s.req;
      const sText = getSynergyText(s);
      const chip = document.createElement('div');
      chip.className = `synergy-pill${isActive ? ' active' : ''}`;
      chip.innerHTML = `
        <span class="synergy-head mono">${sText.label} ${count}/${s.req}${isActive ? ' [ON]' : ''}</span>
        <span class="synergy-desc">${sText.desc}</span>
      `;
      elSynergies.appendChild(chip);
    });
  }

  function renderLoadout() {
    elChipsVal.textContent = `${activePlayer.state.chips}`;
    elLoadout.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const w = activePlayer.state.weapons[i];
      const div = document.createElement('div');
      div.className = `slot-pill${w ? ' filled' : ''}`;
      if (w) {
        const cfg = WEAPONS[w.id];
        const wText = getWeaponText(cfg);
        const stars = '★'.repeat(w.star);
        div.innerHTML = `<span class="slot-fam mono">[${tFamily(cfg.family)}]</span> <span class="slot-name">${wText.name}</span> <span class="slot-stars">${stars}</span>`;
        div.style.borderColor = cfg.color;
      } else {
        div.innerHTML = `<span class="label-muted">${t('emptySlot')}</span>`;
      }
      elLoadout.appendChild(div);
    }
    renderSynergies();
  }

  function renderOffers() {
    elGrid.innerHTML = '';
    elRerollBtn.textContent = t('rerollBtn', { cost: rerollCost });
    elRerollBtn.disabled = activePlayer.state.chips < rerollCost;

    currentOffers.forEach((offer) => {
      const wrap = document.createElement('div');
      wrap.className = `shop-slot${offer.locked ? ' locked' : ''}`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `shop-card${offer.bought ? ' bought' : ''}${offer.locked ? ' locked' : ''}`;

      if (offer.kind === 'weapon') {
        const w = offer.item;
        const wText = getWeaponText(w);
        const famLabel = tFamily(w.family);
        const canMerge = activePlayer.state.weapons.some((ow) => ow.id === w.id && ow.star < 3);
        const fullNoMerge = activePlayer.state.weapons.length >= 4 && !canMerge;
        const badge = canMerge
          ? t('badgeMerge', { family: famLabel })
          : fullNoMerge
            ? t('badgeFull', { family: famLabel })
            : t('badgeTag', { family: famLabel, tag: wText.tag });

        btn.disabled = offer.bought || activePlayer.state.chips < w.price || fullNoMerge;
        btn.innerHTML = `
          <div class="shop-card-top">
            <span class="shop-badge${canMerge ? ' merge' : ''}">${badge}</span>
            <span class="shop-price mono">${w.price}c</span>
          </div>
          <h3 class="shop-title" style="color:${w.color}">${wText.name}</h3>
          <p class="shop-desc">${wText.desc}</p>
        `;
        btn.addEventListener('click', () => {
          if (offer.bought || activePlayer.state.chips < w.price) return;
          const res = activePlayer.addOrMergeWeapon(w.id);
          if (res !== 'FULL') {
            activePlayer.state.chips -= w.price;
            offer.bought = true;
            offer.locked = false;
            sfx.playShopBuy();
            renderLoadout();
            renderOffers();
          }
        });
      } else {
        const m = offer.item;
        const mText = getModText(m);
        btn.disabled = offer.bought || activePlayer.state.chips < m.price;
        btn.innerHTML = `
          <div class="shop-card-top">
            <span class="shop-badge${m.risky ? ' risky' : ''}">${mText.tag}</span>
            <span class="shop-price mono">${m.price}c</span>
          </div>
          <h3 class="shop-title">${mText.name}</h3>
          <p class="shop-desc">${mText.desc}</p>
        `;
        btn.addEventListener('click', () => {
          if (offer.bought || activePlayer.state.chips < m.price) return;
          activePlayer.state.chips -= m.price;
          m.apply(activePlayer.state, activeStrat);
          offer.bought = true;
          offer.locked = false;
          sfx.playShopBuy();
          renderLoadout();
          renderOffers();
        });
      }

      const lockBtn = document.createElement('button');
      lockBtn.type = 'button';
      lockBtn.className = `btn-lock mono${offer.locked ? ' active' : ''}`;
      lockBtn.disabled = offer.bought;
      lockBtn.textContent = offer.bought ? t('lockBought') : offer.locked ? t('lockActive') : t('lockIdle');
      lockBtn.addEventListener('click', () => {
        if (offer.bought) return;
        offer.locked = !offer.locked;
        sfx.playUiClick?.();
        renderOffers();
      });

      wrap.appendChild(btn);
      wrap.appendChild(lockBtn);
      elGrid.appendChild(wrap);
    });
  }

  elRerollBtn.addEventListener('click', () => {
    if (!activePlayer || activePlayer.state.chips < rerollCost) return;
    activePlayer.state.chips -= rerollCost;
    rerollCost += 4;
    sfx.playShopBuy();
    rollOffers();
    renderLoadout();
    renderOffers();
  });

  elNextWaveBtn.addEventListener('click', () => {
    elShopScreen.classList.add('hidden');
    if (onContinueCb) onContinueCb();
  });

  return {
    resetShop() {
      currentOffers = [null, null, null, null];
      rerollCost = 10;
      lastCompletedWave = 0;
    },
    openWaveShop(completedWave, player, stratMgr, onContinue) {
      activePlayer = player;
      activeStrat = stratMgr;
      onContinueCb = onContinue;
      rerollCost = 10;
      lastCompletedWave = completedWave;

      player.state.hp = Math.min(player.state.maxHp, player.state.hp + Math.round(player.state.maxHp * 0.25));

      renderShopHeader();
      rollOffers();
      renderLoadout();
      renderOffers();
      elShopScreen.classList.remove('hidden');
    },
    refresh() {
      if (!activePlayer || lastCompletedWave <= 0) return;
      renderShopHeader();
      renderLoadout();
      renderOffers();
    },
    isOpen: () => !elShopScreen.classList.contains('hidden'),
  };
}

export function initHangarAndMechPicker(meta, onUpdateMeta) {
  const elMechGrid = document.getElementById('mech-picker-grid');
  const elDangerPicker = document.getElementById('danger-picker');
  const elMetaChips = document.getElementById('meta-chips-val');
  const elHangarChips = document.getElementById('hangar-chips-val');
  const elMetaGrid = document.getElementById('meta-upgrades-grid');

  function render() {
    const en = isEn();
    const maxUnlocked = meta.maxDangerUnlocked || 1;
    if ((meta.danger || 1) > maxUnlocked) {
      meta.danger = maxUnlocked;
    }

    if (elMetaChips) elMetaChips.textContent = `${meta.chips}`;
    if (elHangarChips) elHangarChips.textContent = `${meta.chips}`;
    const pilots = Object.values(MECHS);
    elMechGrid.classList.toggle('two-col', pilots.length <= 2);
    elMechGrid.innerHTML = '';
    pilots.forEach((m) => {
      const mText = getMechText(m);
      const wText = getWeaponText(WEAPONS[m.startWeapon]);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `mech-card${meta.selectedMech === m.id ? ' selected' : ''}`;
      card.style.setProperty('--mech-accent', m.cssColor);
      card.style.setProperty('--mech-accent-dark', m.cssColorDark || m.cssColor);
      card.innerHTML = `
        <div class="mech-top">
          <span class="mech-name">${mText.name}</span>
          <span class="mech-role mono">${mText.role}</span>
        </div>
        <div class="mech-stats mono">HP ${m.baseHp} · ${en ? 'SPD' : '移速'} ${m.baseSpeed} · ${wText.name}</div>
        <p class="mech-passive">${mText.passiveDesc}</p>
      `;
      card.addEventListener('click', () => {
        meta.selectedMech = m.id;
        saveMeta(meta);
        render();
        if (onUpdateMeta) onUpdateMeta(meta);
      });
      elMechGrid.appendChild(card);
    });

    if (elDangerPicker) {
      elDangerPicker.innerHTML = '';
      DANGER_TIERS.forEach((tier) => {
        const unlocked = tier.level <= maxUnlocked;
        const selected = (meta.danger || 1) === tier.level;
        const tText = en ? tier.en : tier.zh;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `danger-card${selected ? ' selected' : ''}${!unlocked ? ' locked' : ''}`;
        btn.disabled = !unlocked;
        btn.innerHTML = `
          <div class="danger-title mono">${unlocked ? tText.title : (en ? `LOCKED · TIER ${tier.level}` : `未解锁 · 难度 ${tier.level}`)}</div>
          <div class="danger-desc">${unlocked ? tText.desc : (en ? `Clear Tier ${tier.level - 1} to unlock` : `通关难度 ${tier.level - 1} 后解锁`)}</div>
        `;
        btn.addEventListener('click', () => {
          if (!unlocked) return;
          meta.danger = tier.level;
          saveMeta(meta);
          sfx.playUiClick?.();
          render();
          if (onUpdateMeta) onUpdateMeta(meta);
        });
        elDangerPicker.appendChild(btn);
      });
    }

    elMetaGrid.innerHTML = '';
    META_UPGRADES.forEach((def) => {
      const dText = en ? def.en : def.zh;
      const lv = meta.upgrades[def.key] || 0;
      const cost = def.baseCost + lv * 15;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'meta-btn';
      btn.disabled = meta.chips < cost || lv >= 6;
      btn.innerHTML = `
        <div class="meta-top">
          <span>${dText.name} <em class="mono">Lv.${lv}/6</em></span>
          <span class="mono meta-cost">${lv >= 6 ? 'MAX' : `${cost}c`}</span>
        </div>
        <div class="meta-desc">${dText.desc}</div>
      `;
      btn.addEventListener('click', () => {
        if (meta.chips < cost || lv >= 6) return;
        meta.chips -= cost;
        meta.upgrades[def.key] = lv + 1;
        saveMeta(meta);
        sfx.playShopBuy();
        render();
        if (onUpdateMeta) onUpdateMeta(meta);
      });
      elMetaGrid.appendChild(btn);
    });
  }

  render();
  return { refresh: render };
}
