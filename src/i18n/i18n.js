const LANG_KEY = 'saltfall_lang_v1';

let currentLang = detectInitialLang();
const listeners = new Set();

function detectInitialLang() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('lang');
    if (q === 'en' || q === 'zh') return q;
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch (_) {}
  const nav = (navigator.language || 'zh').toLowerCase();
  return nav.startsWith('zh') ? 'zh' : 'en';
}

export function getLang() {
  return currentLang;
}

export function isEn() {
  return currentLang === 'en';
}

export function setLang(next) {
  const normalized = next === 'en' ? 'en' : 'zh';
  if (currentLang === normalized) return;
  currentLang = normalized;
  try {
    localStorage.setItem(LANG_KEY, normalized);
  } catch (_) {}
  applyDomI18n();
  listeners.forEach((cb) => {
    try {
      cb(normalized);
    } catch (err) {
      console.error('onLangChange listener error:', err);
    }
  });
}

export function toggleLang() {
  setLang(currentLang === 'en' ? 'zh' : 'en');
  return currentLang;
}

export function onLangChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function pickText(zh, en) {
  return currentLang === 'en' ? en : zh;
}

const UI_STRINGS = {
  zh: {
    pageTitle: 'LAB-05 · Tiny 3D Roguelite // 另一种解 Lab',
    labEyebrow: 'ANOTHER SOLUTION LAB // LAB-05 · BY GARY',
    labSlogan: '世界不只有一种解法 · 不做概念玩具',
    btnLinks: '在线体验链接',
    linksTitle: 'LAB-05 在线可玩与快速部署链接',
    linksSub: '单文件 3D 肉鸽底座：点击直玩内置示例与起手模板，或一键复制到浏览器分享。',
    btnCloseLinks: '收起',
    joyHint: '左指滑动移动',
    skillQShort: '激光',
    skillQShortEvolved: '三激光',
    skillEShort: '黑洞',
    skillEShortEvolved: '雷黑洞',
    skillRShort: '爆雷',
    skillRShortEvolved: '集束雷',
    dashLabel: '冲刺',
    wavePrefix: 'WAVE',
    chipsLabel: '芯片',
    killsLabel: '击毁',
    comboLabel: '连杀',
    bossWarn: 'BOSS 威胁',
    timerFrenzy: '狂暴追猎',
    timerSubFrenzy: '! 击杀当前 BOSS 后方可进入下一波',
    timerSubBoss: '倒计时归零将触发 BOSS 狂暴',
    timerSubDefault: '本波倒计时',
    dashWord: '冲刺',
    dashFull: '满格',
    skillBookTip: '拾取技能书即时进化大招',
    autoAimOn: '自动索敌',
    on: '开',
    off: '关',
    rackHeader: '战术技能 · 自动锁群',
    stratQTitle: '天基激光炮',
    stratQTitleEvolved: '三束扫地激光',
    stratETitle: '克莱因黑洞',
    stratETitleEvolved: '高能雷暴黑洞',
    stratRTitle: '连环震爆雷',
    stratRTitleEvolved: '双级集束爆雷',
    ready: 'READY',
    cardTag: 'LAB-05 // 单文件 3D 肉鸽底座 · 中英双语 · 双端自适应',
    pickHero: '选择出战单位',
    startTips: '自动开火 · Q/E/R 战术大招',
    btnDeploy: '立即出击',
    btnHangarPrefix: '机库强化 (持有芯片: ',
    btnHangarSuffix: ')',
    btnStory: '观看开场漫画 (5 幕)',
    hangarTitle: '机库永久强化终端',
    hangarSub: '每局结算自动回收芯片，永久提升基础属性',
    hangarHeld: '可用芯片：',
    hangarClose: '保存并返回大厅',
    btnSkip: '跳过剧情',
    btnNextPanel: '下一幕 ▶',
    btnLastPanel: '进入战场 ▶',
    shopSublabel: '当前武装（4 槽上限 · 同名自动二合一升星）',
    shopWalletLabel: '当前芯片：',
    emptySlot: '空武装槽',
    rerollBtn: '刷新军械 (-{cost} 芯片)',
    shopWaveTitle: '第 {wave} 波清除 // 补给终端',
    shopNextZone: '下一战区：{zone}',
    shopNextWave: '推进第 {nextWave} 波',
    badgeMerge: '★ {family} · 升星',
    badgeFull: '{family} · 已满',
    badgeTag: '{family} · {tag}',
    lockBought: '已装备',
    lockActive: '已锁定 (保留至下波)',
    lockIdle: '锁定栏位',
    debriefStatWave: '推进波次',
    debriefStatKills: '累计击毁',
    debriefStatCombo: '峰值连杀',
    debriefStatChips: '回收芯片',
    debriefWaveVal: '第 {wave} / {total} 波',
    btnRedeploy: '返回实验大厅 / 重开',
    btnDebriefHangar: '前往机库升级',
    pauseBadge: 'SIMULATION PAUSED // 战术暂停',
    pauseTitle: '战局已暂停',
    pauseControls: 'WASD 移动 · SPACE 冲刺 · Q/E/R 释放大招 · F 切换自动索敌 · ESC 继续',
    pauseResume: '继续战斗 [ESC]',
    pauseRestart: '重开本局',
    pauseQuit: '返回 Lab 启动大厅',
    guideTouch: '左指拖动走位 · 自动开火 · 右键短按锁群 / 长按拖圈瞄准',
    guideDesktop: 'WASD 移动 · SPACE 冲刺 · Q/E/R 战术大招 · F 自动索敌 · ESC 暂停',
    debriefVicBadge: '难度 {danger} 通关 // VICTORY',
    debriefVicTitle: '全波次防线肃清完成',
    debriefVicUnlock: ' 已解锁【难度 {next}】！',
    debriefVicDesc: '{mech} 突破全部 {total} 波敌潮，回收 +{chips} 芯片。{unlock}',
    debriefDefBadge: '难度 {danger} 中断 // OFFLINE',
    debriefDefTitle: '机体过载停机',
    debriefDefDesc: '推进至第 {wave} / {total} 波，带回 +{chips} 芯片用于永久改装。',
    waveAlert: '{prefix}第 {wave} / {total} 波交战开始',
    zoneAlert3: 'SECTOR SHIFT · 电磁反应堆 // ',
    zoneAlert5: 'FINAL SECTOR · 熔炉干船坞 // ',
    thiefSpawnAlert: '[BONUS] 奖金运输机已切入战场，击破掉落海量芯片与技能书',
    thiefKillAlert: '[JACKPOT] 目标已爆仓，速拾金芯片与技能书',
    bossSpawnAlert: '[WARNING] 高危首领机体空降进场',
    bossKillAlert: '[CONFIRMED] 区域首领击破，拾取技能书完成进化',
    finalBossKillAlert: '[CLEAR] 终极首领已摧毁，正在建立撤离信标',
    frenzyAlert: '[OVERTIME] 倒计时结束，首领进入狂暴状态，斩杀即可过关',
    bookDropAlert: '[SUPPLY] 战术技能书已空投至战场，经过即可吸收进化',
    bookPickAlert: '[UPGRADE] {title} · {effect}',
    synergyQAlert: '[SYNERGY] 引力奇点 + 天基激光触发星云聚变爆',
    synergyRAlert: '[SYNERGY] 引力奇点 + 震爆地雷触发聚变清场',
  },
  en: {
    pageTitle: 'LAB-05 · Tiny 3D Roguelite // Another Solution Lab',
    labEyebrow: 'ANOTHER SOLUTION LAB // LAB-05 · BY GARY',
    labSlogan: 'Beyond Default · Runnable 1MB Solutions',
    btnLinks: 'Live URLs',
    linksTitle: 'LAB-05 Live Playable Links & Fast Deploy',
    linksSub: 'One codebase builds both the full Demo and minimal Starter into zero-dependency single HTML bundles.',
    btnCloseLinks: 'Close',
    joyHint: 'Drag Left to Move',
    skillQShort: 'BEAM',
    skillQShortEvolved: 'TRI-BEAM',
    skillEShort: 'VOID',
    skillEShortEvolved: 'STORM',
    skillRShort: 'MINE',
    skillRShortEvolved: 'CLUSTER',
    dashLabel: 'DASH',
    wavePrefix: 'WAVE',
    chipsLabel: 'CHIPS',
    killsLabel: 'KILLS',
    comboLabel: 'COMBO',
    bossWarn: 'BOSS THREAT',
    timerFrenzy: 'OVERTIME',
    timerSubFrenzy: '! ELIMINATE THE BOSS TO ADVANCE',
    timerSubBoss: 'OVERTIME TRIGGERS BOSS FRENZY',
    timerSubDefault: 'WAVE CLOCK',
    dashWord: 'DASH',
    dashFull: 'FULL',
    skillBookTip: 'Collect Skill Tomes on ground to evolve',
    autoAimOn: 'AUTO-AIM',
    on: 'ON',
    off: 'OFF',
    rackHeader: 'STRATAGEMS · AUTO-LOCK',
    stratQTitle: 'Orbital Laser',
    stratQTitleEvolved: 'Tri-Beam Sweep',
    stratETitle: 'Flux Singularity',
    stratETitleEvolved: 'Storm Singularity',
    stratRTitle: 'Cluster Mines',
    stratRTitleEvolved: 'Cluster Barrage',
    ready: 'READY',
    cardTag: 'LAB-05 // SINGLEFILE 3D ROGUELITE KIT · EN/ZH · DUAL-THUMB',
    pickHero: 'SELECT UNIT',
    startTips: 'Auto-Fire Active · Q/E/R Stratagems',
    btnDeploy: 'DEPLOY UNIT',
    btnHangarPrefix: 'HANGAR UPGRADES (CHIPS: ',
    btnHangarSuffix: ')',
    btnStory: 'REPLAY INTRO COMIC (5P)',
    hangarTitle: 'PERMANENT HANGAR TERMINAL',
    hangarSub: 'Salvaged chips persist after every run for permanent stats',
    hangarHeld: 'CHIPS: ',
    hangarClose: 'SAVE & RETURN',
    btnSkip: 'SKIP INTRO',
    btnNextPanel: 'NEXT ▶',
    btnLastPanel: 'ENTER ARENA ▶',
    shopSublabel: 'ARSENAL (4 SLOTS · MATCHING WEAPONS AUTO-MERGE ★)',
    shopWalletLabel: 'CHIPS: ',
    emptySlot: 'EMPTY SLOT',
    rerollBtn: 'REROLL (-{cost} CHIPS)',
    shopWaveTitle: 'WAVE {wave} CLEARED // SUPPLY TERMINAL',
    shopNextZone: 'NEXT SECTOR: {zone}',
    shopNextWave: 'DEPLOY WAVE {nextWave}',
    badgeMerge: '★ {family} · MERGE',
    badgeFull: '{family} · FULL',
    badgeTag: '{family} · {tag}',
    lockBought: 'EQUIPPED',
    lockActive: 'LOCKED (KEPT)',
    lockIdle: 'LOCK SLOT',
    debriefStatWave: 'WAVE REACHED',
    debriefStatKills: 'TOTAL KILLS',
    debriefStatCombo: 'PEAK COMBO',
    debriefStatChips: 'SALVAGE CHIPS',
    debriefWaveVal: 'WAVE {wave} / {total}',
    btnRedeploy: 'RETURN TO LAB / RETRY',
    btnDebriefHangar: 'OPEN HANGAR UPGRADES',
    pauseBadge: 'SIMULATION PAUSED // TACTICAL HOLD',
    pauseTitle: 'SIMULATION PAUSED',
    pauseControls: 'WASD Move · SPACE Dash · Q/E/R Ults · F Auto-Aim · ESC Resume',
    pauseResume: 'RESUME [ESC]',
    pauseRestart: 'RESTART RUN',
    pauseQuit: 'EXIT TO LAB PORTAL',
    guideTouch: 'Left Thumb Move · Auto-Fire On · Tap Ult to Snap / Hold-Drag to Aim',
    guideDesktop: 'WASD Move · SPACE Dash · Q/E/R Ults · F Auto-Aim · ESC Pause',
    debriefVicBadge: 'DANGER {danger} CLEARED // VICTORY',
    debriefVicTitle: 'ALL SECTORS SECURED',
    debriefVicUnlock: ' Unlocked [DANGER {next}].',
    debriefVicDesc: '{mech} cleared all {total} waves. Salvaged +{chips} chips.{unlock}',
    debriefDefBadge: 'DANGER {danger} LOST // OFFLINE',
    debriefDefTitle: 'CHASSIS OVERLOADED',
    debriefDefDesc: 'Reached Wave {wave} / {total}. Salvaged +{chips} chips for Hangar upgrades.',
    waveAlert: '{prefix}WAVE {wave} / {total} ENGAGED',
    zoneAlert3: 'SECTOR SHIFT · FLUX REACTOR // ',
    zoneAlert5: 'FINAL SECTOR · FORGE DRYDOCK // ',
    thiefSpawnAlert: '[BONUS] Loot carrier spotted — intercept for gold chips & Tomes',
    thiefKillAlert: '[JACKPOT] Loot carrier cracked — collect chips & Skill Tome',
    bossSpawnAlert: '[WARNING] High-threat Sector Boss dropping into arena',
    bossKillAlert: '[CONFIRMED] Sector Boss eliminated — grab dropped upgrades',
    finalBossKillAlert: '[CLEAR] Apex Boss neutralised — extraction beacon active',
    frenzyAlert: '[OVERTIME] Wave clock expired — Boss enraged, eliminate to advance',
    bookDropAlert: '[SUPPLY] Skill Tome dropped — step over it to evolve weapons',
    bookPickAlert: '[UPGRADE] {title} · {effect}',
    synergyQAlert: '[SYNERGY] Singularity + Orbital Laser fusion blast',
    synergyRAlert: '[SYNERGY] Singularity + Cluster Mine fusion nova',
  },
};

export function t(key, vars = {}) {
  const dict = UI_STRINGS[currentLang] || UI_STRINGS.zh;
  let str = dict[key] ?? UI_STRINGS.zh[key] ?? key;
  Object.entries(vars).forEach(([k, v]) => {
    str = str.replaceAll(`{${k}}`, String(v));
  });
  return str;
}

const FAMILY_EN = { 雷电: 'VOLT', 爆破: 'BLAST', 光束: 'BEAM' };
export function tFamily(fam) {
  return currentLang === 'en' ? (FAMILY_EN[fam] || fam) : fam;
}

export function applyDomI18n() {
  document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
  document.documentElement.dataset.lang = currentLang;
  document.title = t('pageTitle');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });

  document.querySelectorAll('.lang-toggle-btn').forEach((btn) => {
    btn.textContent = currentLang === 'en' ? '中文 / EN' : 'EN / 中文';
    btn.title = currentLang === 'en' ? '切换到中文' : 'Switch to English';
  });

  const theme = document.documentElement.dataset.theme || 'paper';
  document.querySelectorAll('.theme-toggle-btn').forEach((btn) => {
    if (currentLang === 'en') {
      btn.textContent = theme === 'dark' ? 'DARK' : 'PAPER';
    } else {
      btn.textContent = theme === 'dark' ? '暗黑终端' : '纸白主题';
    }
  });
}
