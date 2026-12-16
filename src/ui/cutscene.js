import { sfx } from '../audio/sfxSynth.js';
import { buildCutscenePanels, hasCutscene } from '../data/storyData.js';
import { DEFAULT_PILOT_ID } from '../data/gameData.js';
import { t } from '../i18n/i18n.js';

export function createCutsceneController() {
  const elOverlay = document.getElementById('cutscene-screen');
  const elStage = document.getElementById('cutscene-art');
  const elFx = document.getElementById('cutscene-fx');
  const elDots = document.getElementById('cutscene-dots');
  const elChapter = document.getElementById('cutscene-chapter');
  const elChannel = document.getElementById('cutscene-channel');
  const elDialogueBox = document.getElementById('cutscene-dialogue-box');
  const elSpeaker = document.getElementById('cutscene-speaker');
  const elLine = document.getElementById('cutscene-line');
  const elNextBtn = document.getElementById('btn-cutscene-next');
  const elSkipBtn = document.getElementById('btn-cutscene-skip');
  const elCard = document.getElementById('cutscene-card');

  let lastMechId = DEFAULT_PILOT_ID;
  let panels = [];
  let currentIdx = 0;
  let onCompleteCb = null;
  let active = false;

  let fullLine = '';
  let charIdx = 0;
  let typeTimer = null;

  function stopTyping(revealFull = false) {
    if (typeTimer) {
      clearInterval(typeTimer);
      typeTimer = null;
    }
    if (revealFull) {
      charIdx = fullLine.length;
      elLine.textContent = fullLine;
      elNextBtn.classList.add('ready-pulse');
    }
  }

  function startTyping(text) {
    stopTyping(false);
    fullLine = text;
    charIdx = 0;
    elLine.textContent = '';
    elNextBtn.classList.remove('ready-pulse');

    typeTimer = setInterval(() => {
      charIdx += 1;
      elLine.textContent = fullLine.slice(0, charIdx);
      if (charIdx % 2 === 1) sfx.playTypeTick();
      if (charIdx >= fullLine.length) {
        stopTyping(true);
      }
    }, 24);
  }

  function renderDots() {
    if (!elDots) return;
    elDots.innerHTML = panels
      .map((_, idx) => `<span class="c-dot${idx === currentIdx ? ' active' : idx < currentIdx ? ' done' : ''}"></span>`)
      .join('');
  }

  function renderPanel() {
    const p = panels[currentIdx];
    if (!p) return;
    elChapter.textContent = p.chapter;
    if (elChannel) elChannel.textContent = p.channel;
    elSpeaker.textContent = p.speaker;
    elSpeaker.style.color = p.color || '#FBBF24';
    if (elDialogueBox) elDialogueBox.style.borderLeftColor = p.color || '#FBBF24';

    elStage.innerHTML = '';
    const imgEl = document.createElement('img');
    imgEl.src = p.img;
    imgEl.alt = p.alt;
    imgEl.className = `comic-img ken-burns ${currentIdx % 2 === 0 ? 'pan-in' : 'pan-out'}`;
    elStage.appendChild(imgEl);

    if (elFx) elFx.className = `cutscene-fx-layer fx-${p.fx || 'storm'}`;

    elCard.classList.toggle('danger', Boolean(p.danger));
    const btnText = currentIdx === panels.length - 1 ? t('btnLastPanel') : t('btnNextPanel');
    elNextBtn.innerHTML = `${btnText} <span class="key-hint">[SPACE]</span>`;

    renderDots();
    startTyping(p.line);

    sfx.playComicNext(Boolean(p.danger));
    if (p.danger) {
      elCard.classList.remove('shake');
      void elCard.offsetWidth;
      elCard.classList.add('shake');
    }
  }

  function advanceOrFinishTyping() {
    if (!active) return;
    if (charIdx < fullLine.length) {
      stopTyping(true);
      return;
    }
    currentIdx++;
    if (currentIdx >= panels.length) {
      finish();
    } else {
      renderPanel();
    }
  }

  function finish() {
    if (!active) return;
    stopTyping(false);
    active = false;
    elOverlay.classList.add('hidden');
    window.removeEventListener('keydown', keyHandler);
    if (onCompleteCb) onCompleteCb();
  }

  function keyHandler(e) {
    if (!active) return;
    if (e.code === 'Space' || e.key === 'Enter') {
      e.preventDefault();
      advanceOrFinishTyping();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      finish();
    }
  }

  elNextBtn.addEventListener('click', advanceOrFinishTyping);
  elStage.addEventListener('click', advanceOrFinishTyping);
  elDialogueBox?.addEventListener('click', advanceOrFinishTyping);
  elSkipBtn.addEventListener('click', finish);

  return {
    play(mechIdOrCb, maybeCb) {
      const mechId = typeof mechIdOrCb === 'string' ? mechIdOrCb : DEFAULT_PILOT_ID;
      const cb = typeof mechIdOrCb === 'function' ? mechIdOrCb : maybeCb;
      if (!hasCutscene()) {
        if (cb) cb();
        return;
      }
      lastMechId = mechId;
      panels = buildCutscenePanels(mechId);
      if (!panels || panels.length === 0) {
        if (cb) cb();
        return;
      }
      sfx.init();
      onCompleteCb = cb;
      currentIdx = 0;
      active = true;
      elOverlay.classList.remove('hidden');
      renderPanel();
      window.addEventListener('keydown', keyHandler);
    },
    refresh() {
      if (!active || !hasCutscene()) return;
      panels = buildCutscenePanels(lastMechId);
      renderPanel();
    },
    isActive: () => active,
  };
}
