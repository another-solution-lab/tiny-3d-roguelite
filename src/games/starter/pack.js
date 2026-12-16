import { isEn } from '../../i18n/i18n.js';

export const GAME_PACK = {
  id: 'starter',
  slot: 'TEMPLATE',
  badge: { zh: 'STARTER · 极简零图片模板', en: 'STARTER · ZERO-IMAGE TEMPLATE' },
  storageKey: 'tiny3d_starter_meta_v1',
  defaultPilotId: 'klein_unit',
  name: { zh: '克莱因协议 · 极简起手模板', en: 'KLEIN PROTOCOL · STARTER' },
  subtitle: { zh: '极简起手模板', en: 'STARTER TEMPLATE' },
  tagline: {
    zh: '0 张外部图片 · 3 波轻肉鸽闭环 · 复制即改的黄金起手骨架',
    en: '0 external images · 3-wave roguelite loop · Clone-ready minimal starter',
  },
  lead: {
    zh: '专为快速二创裁切：仅 1 个 pack.js 配置文件即可定义主角、武器、波次与数值，单文件打包仅 ~480 KB。',
    en: 'Engineered for rapid forks: define heroes, weapons, waves & credits in one pack.js (~480 KB singlefile solo).',
  },
  totalWaves: 3,
  credits: {
    show: true,
    authorLabel: { zh: '模板作者：', en: 'Template By: ' },
    authorName: { zh: 'GARY', en: 'GARY' },
    noteLabel: { zh: '仓库规范：', en: 'Lab Spec: ' },
    noteValue: 'ANOTHER SOLUTION LAB // LAB-05',
    invite: {
      zh: '修改 src/games/starter/pack.js 或运行 npm run new-game <slug> 即可启动你的 3D 肉鸽。',
      en: 'Edit src/games/starter/pack.js or run npm run new-game <slug> to ship your own 3D roguelite.',
    },
  },
  arenaTheme: {
    fogColors: [0x0b0f19, 0x091638, 0x160b16],
    beamColors: [0x67e8f9, 0x7c9bff, 0xfbbf24],
  },
  pilots: {
    klein_unit: {
      id: 'klein_unit',
      name: '01 号原型机 · 克莱因脉冲',
      nameEn: 'Unit 01 · Klein Pulse',
      shortName: '01 // 克莱因脉冲',
      shortNameEn: 'UNIT 01 // KLEIN PULSE',
      role: '精准光束',
      roleEn: 'Precision Beam',
      colorHex: 0x002fa7,
      accentHex: 0x67e8f9,
      cssColor: '#002FA7',
      cssColorDark: '#7C9BFF',
      startWeapon: 'pulse_rifle',
      baseHp: 100,
      baseSpeed: 11.0,
      critChance: 0.18,
      dashCd: 1.7,
      dmgMult: 1.08,
      startSaws: 0,
      shockwaveOnBook: { radius: 5.5, dmg: 90, colorHex: 0x67e8f9 },
      passiveDesc: '高频克莱因射线；拾技能书震爆 5.5m 冰青脉冲',
      passiveDescEn: 'Rapid Klein pulse; Skill Tomes trigger a 5.5m ice-cyan shockwave',
    },
    cyan_guard: {
      id: 'cyan_guard',
      name: '02 号防卫机 · 冰青壁垒',
      nameEn: 'Unit 02 · Cyan Bastion',
      shortName: '02 // 冰青壁垒',
      shortNameEn: 'UNIT 02 // CYAN BASTION',
      role: '近战圆锯',
      roleEn: 'Orbital Bastion',
      colorHex: 0x0d9488,
      accentHex: 0x67e8f9,
      cssColor: '#0D9488',
      cssColorDark: '#2DD4BF',
      startWeapon: 'arc_caster',
      baseHp: 120,
      baseSpeed: 9.6,
      critChance: 0.14,
      dashCd: 2.0,
      dmgMult: 1.0,
      startSaws: 1,
      bonusChainArcs: 1,
      passiveDesc: '120 高护甲 + 护体圆锯 + 额外连锁电弧',
      passiveDescEn: '120 Armor + orbiting sawblade + bonus arc lightning',
    },
  },
  weapons: {
    pulse_rifle: {
      id: 'pulse_rifle',
      archetype: 'welder',
      name: '克莱因脉冲枪',
      nameEn: 'Klein Pulse Gun',
      family: '雷电',
      tag: '速射',
      tagEn: 'Rapid',
      desc: '高速冰青能量弹幕，手感轻快。',
      descEn: 'High-RPM ice-cyan kinetic bolts.',
      price: 20,
      fireRate: 5.6,
      damage: 26,
      color: '#67E8F9',
    },
    arc_caster: {
      id: 'arc_caster',
      archetype: 'tesla',
      name: '冰青电弧塔',
      nameEn: 'Cyan Arc Emitter',
      family: '雷电',
      tag: '连锁',
      tagEn: 'Chain',
      desc: '自动锁定周围敌群并多次弹射。',
      descEn: 'Auto-locks nearby clusters with bouncing arcs.',
      price: 28,
      fireRate: 2.3,
      damage: 32,
      color: '#7C9BFF',
    },
    grid_lance: {
      id: 'grid_lance',
      archetype: 'laser',
      name: '线性光束刃',
      nameEn: 'Grid Beam Lance',
      family: '光束',
      tag: '贯穿',
      tagEn: 'Pierce',
      desc: '瞬发贯穿射线，适合成排清怪。',
      descEn: 'Instant piercing line beam for lined-up swarms.',
      price: 30,
      fireRate: 1.6,
      damage: 54,
      color: '#67E8F9',
    },
    blast_pod: {
      id: 'blast_pod',
      archetype: 'scatter',
      name: '菱形爆破弹',
      nameEn: 'Prism Blast Pod',
      family: '爆破',
      tag: '范围',
      tagEn: 'Blast',
      desc: '扇形散射爆破弹头，撕开重盾。',
      descEn: 'Wide-arc explosive shells to crack heavy fronts.',
      price: 26,
      fireRate: 2.0,
      damage: 22,
      color: '#FBBF24',
    },
  },
  synergies: [
    { family: '雷电', req: 2, label: 'VOLT · 雷电 2 件', labelEn: 'VOLT · 2x Arc', desc: '全武器附加 +2 道连锁闪电', descEn: 'All weapons chain +2 arcs' },
    { family: '爆破', req: 2, label: 'BLAST · 爆破 2 件', labelEn: 'BLAST · 2x AoE', desc: '爆炸范围 +35% · 伤害 +20%', descEn: 'Blast AoE +35% · DMG +20%' },
    { family: '光束', req: 2, label: 'BEAM · 光束 2 件', labelEn: 'BEAM · 2x Crit', desc: '暴击率 +20% · 暴伤 +45%', descEn: 'Crit +20% · Crit DMG +45%' },
  ],
  shopMods: [
    {
      id: 'starter_dmg',
      name: '精密火控固件',
      nameEn: 'Precision Firmware',
      tag: '输出强化',
      tagEn: 'DMG Up',
      desc: '全伤 +22%，无副作用。',
      descEn: '+22% All Damage, clean boost.',
      price: 22,
      apply(p) {
        p.dmgMult += 0.22;
      },
    },
    {
      id: 'starter_armor',
      name: '瑞士网格护板',
      nameEn: 'Grid Armor Plate',
      tag: '耐久修复',
      tagEn: 'Hull Up',
      desc: '最大生命 +30 并回满当前耐久。',
      descEn: '+30 Max HP & full hull repair.',
      price: 20,
      apply(p) {
        p.maxHp += 30;
        p.hp = p.maxHp;
      },
    },
    {
      id: 'starter_haste',
      name: '高频冷却总线',
      nameEn: 'Clock Bus Haste',
      tag: '技能急速',
      tagEn: 'Haste',
      desc: 'Q / E / R 技能冷却 -20%。',
      descEn: 'Q / E / R cooldowns -20%.',
      price: 24,
      apply(p, strat) {
        strat.reduceCooldowns(0.8);
      },
    },
    {
      id: 'starter_saw',
      name: '伴飞防卫刃',
      nameEn: 'Orbit Guard Blade',
      tag: '近战护身',
      tagEn: 'Orbit',
      desc: '护体旋转圆锯 +1。',
      descEn: '+1 orbiting defense blade.',
      price: 24,
      apply(p) {
        p.sawCount = Math.min(6, p.sawCount + 1);
      },
    },
  ],
  skillBooks: [
    {
      id: 'starter_book_q',
      title: '《三联激光协议》',
      titleEn: '«Tri-Beam Protocol»',
      effect: 'Q 进化为三束扫荡光束！',
      effectEn: 'Q evolves into Tri-Beam Sweep!',
      colorHex: 0x67e8f9,
      apply(p, strat) {
        if (!strat.stratagems.q.evolved) strat.stratagems.q.evolved = true;
        else strat.stratagems.q.damage = Math.round(strat.stratagems.q.damage * 1.25);
      },
    },
    {
      id: 'starter_book_e',
      title: '《克莱因奇点模组》',
      titleEn: '«Klein Singularity Mod»',
      effect: 'E 进化为高能雷暴黑洞！',
      effectEn: 'E evolves into Storm Singularity!',
      colorHex: 0x7c9bff,
      apply(p, strat) {
        if (!strat.stratagems.e.evolved) strat.stratagems.e.evolved = true;
        else strat.stratagems.e.radius += 2.5;
      },
    },
    {
      id: 'starter_book_heal',
      title: '《快速自检补丁》',
      titleEn: '«Hotfix Repair»',
      effect: '回复 40% 耐久 · 全伤 +12%',
      effectEn: 'Heal 40% HP · DMG +12%',
      colorHex: 0x2dd4bf,
      apply(p) {
        p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.4));
        p.dmgMult += 0.12;
      },
    },
  ],
  waves: [
    { wave: 1, zone: 0, zoneName: 'A 区 · 外围测试场', zoneNameEn: 'Sector A · Grid Yard', duration: 30, enemies: ['hound', 'splitter'], spawnInterval: 1.35, packSize: 3, bossTime: -1, bossType: null },
    { wave: 2, zone: 1, zoneName: 'B 区 · 克莱因主节点', zoneNameEn: 'Sector B · Klein Core', duration: 38, enemies: ['hound', 'bomber', 'drone', 'sniper'], spawnInterval: 1.1, packSize: 4, bossTime: -1, bossType: null },
    { wave: 3, zone: 2, zoneName: 'C 区 · 终极校验台', zoneNameEn: 'Sector C · Final Bench', duration: 48, enemies: ['hound', 'bomber', 'drone', 'shield', 'overseer'], spawnInterval: 1.0, packSize: 4, bossTime: 8, bossType: 'titan' },
  ],
  dangerTiers: [
    { level: 1, zh: { title: '标准校准 1', desc: '1.0x 强度 · 适合快速试玩与调参' }, en: { title: 'CALIBRATION 1', desc: '1.0x Threat · Ideal for quick playtests' } },
    { level: 2, zh: { title: '高压校准 2', desc: '+35% 敌血 / +14% 速 · +35% 芯片' }, en: { title: 'CALIBRATION 2', desc: '+35% Enemy HP / +14% Spd · +35% Chips' } },
    { level: 3, zh: { title: '极限校准 3', desc: '+80% 敌血 / +26% 速 · +75% 芯片' }, en: { title: 'CALIBRATION 3', desc: '+80% Enemy HP / +26% Spd · +75% Chips' } },
  ],
  metaUpgrades: [
    { key: 'hp', zh: { name: '结构装甲强化', desc: '每级 +15 生命上限' }, en: { name: 'Chassis Armor', desc: '+15 Max HP per level' }, baseCost: 20 },
    { key: 'dmg', zh: { name: '输出核心超频', desc: '每级 +10% 全伤' }, en: { name: 'Core Output', desc: '+10% All Damage per level' }, baseCost: 25 },
    { key: 'spd', zh: { name: '机动矢量步进', desc: '每级 +6% 移速与冲刺回充' }, en: { name: 'Vector Thrusters', desc: '+6% Move & Recharge per level' }, baseCost: 20 },
    { key: 'greed', zh: { name: '碎片吸附倍率', desc: '每级 +15% 芯片收益' }, en: { title: 'Magnet Collector', name: 'Magnet Collector', desc: '+15% Chip Gain per level' }, baseCost: 15 },
  ],
  bossNames: {
    alpha_boss: { zh: '[哨兵 BOSS] 原型猎犬', en: '[SECTOR BOSS] Prototype Hound' },
    hive_boss: { zh: '[核心 BOSS] 矩阵母舰', en: '[CORE BOSS] Matrix Carrier' },
    titan_boss: { zh: '[终极 BOSS] 校验泰坦', en: '[FINAL BOSS] Benchmark Titan' },
  },
  taunts: null, // Clean template disables comedy taunts by default; add strings here to enable!
  story: {
    panels: null, // Zero cutscene panels: jumps directly from Start to Wave 1!
    radioCalls: {
      wave1() {
        return isEn()
          ? ['LAB-05 Starter', '#67E8F9', 'Minimal 3-wave template live! Walk over glowing Skill Tomes to evolve Q/E ults.']
          : ['LAB-05 模板', '#67E8F9', '极简 3 波模板已启动！踩地上的技能书可秒进化大招，第 3 波迎战校验泰坦。'];
      },
      get titanBoss() {
        return isEn()
          ? ['LAB-05 Telemetry', '#F87171', '[BENCHMARK TITAN] Online! Clear this boss to win the 3-wave starter run.']
          : ['LAB-05 系统告警', '#F87171', '【校验泰坦】登场！击破它即可打通本套 3 波示范模板。'];
      },
    },
  },
};

export default GAME_PACK;
