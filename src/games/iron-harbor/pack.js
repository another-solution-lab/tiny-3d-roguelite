import { isEn } from '../../i18n/i18n.js';
import scene1Img from '../../assets/scene-1.webp';
import scene2Img from '../../assets/scene-2.webp';
import scene3Img from '../../assets/scene-3.webp';
import scene4Img from '../../assets/scene-4.webp';
import scene5Img from '../../assets/scene-5.webp';

const SCENE_1_BY_MECH = {
  laohuang: {
    zh: { speaker: '机修班长 · 老黄', line: '“台风天凌晨两点还在抢修 4 号龙门吊……这批集装箱焊完，兄弟几个就能收工吃宵夜了。”' },
    en: { speaker: 'Shift Lead · Huang', line: '“2 AM in a typhoon, still welding Crane #4... Finish this container stack and the crew grabs midnight noodles.”' },
    color: '#FBBF24',
  },
  linghu: {
    zh: { speaker: '极速光刃 · 老王', line: '“这破台风夜还压着咱们焊集装箱！说好两点半撤退去吃烧烤的，再不交差炭火都要凉了……”' },
    en: { speaker: 'Flash Blade · Wang', line: '“Welding containers in a gale while the 2:30 AM BBQ spot waits... Wrap this ticket quick or the grill goes cold!”' },
    color: '#67E8F9',
  },
  tiechui: {
    zh: { speaker: '重锤圆锯 · 老张', line: '“外面暴雨刮得集装箱直晃，俺窝在重甲驾驶舱里啃面包……稳稳熬过这班岗，天亮准时撤！”' },
    en: { speaker: 'Saw Bastion · Zhang', line: '“Rain pounding the hull, me snacking inside twelve tons of steel... Hold the line till sunrise and clock out clean.”' },
    color: '#F87171',
  },
  laoxie: {
    zh: { speaker: '高压雷公 · 老谢', line: '“天上打雷正好给我的高压电枪充能！修完最后一个箱门就撤，谁大半夜还在码头硬耗啊？”' },
    en: { speaker: 'Volt Lord · Xie', line: '“Free lightning overhead to top off my arc coil! One last hatch door and we bounce—nobody camps a pier at 2 AM.”' },
    color: '#2DD4BF',
  },
};

const SCENE_3_BY_MECH = {
  laohuang: {
    zh: { speaker: '老黄 · 频道急呼', line: '“老王！老张！老谢！暗巷里全是红眼安保犬，连巡检无人机都围上来了——中控系统彻底失控了！”' },
    en: { speaker: 'Huang · CH-07 Mayday', line: '“Wang! Zhang! Xie! Red-eyed sentry hounds and patrol drones are swarming every alley—Central AI just went rogue!”' },
    color: '#FBBF24',
  },
  linghu: {
    zh: { speaker: '老王 · 频道急呼', line: '“不好了老黄！四面八方围过来几十只机械猎犬！前面还有盾牌保安堵住通道，今天必须杀出一条路！”' },
    en: { speaker: 'Wang · CH-07 Mayday', line: '“Huang, we’re boxed in! Dozens of cyber-hounds closing fast and shield bots blocking the gate—time to carve an exit!”' },
    color: '#67E8F9',
  },
  tiechui: {
    zh: { speaker: '老张 · 频道急呼', line: '“老谢快把电门拉满！这帮铁家伙把俺宵夜箱都撞翻了！哥几个背靠背，先拆掉挡路的铁疙瘩！”' },
    en: { speaker: 'Zhang · CH-07 Mayday', line: '“Xie, crank the voltage! Those tin cans just tipped my lunchbox! Back to back, boys—shred everything in our lane!”' },
    color: '#F87171',
  },
  laoxie: {
    zh: { speaker: '老谢 · 频道急呼', line: '“好家伙，中控把咱们当成异常入侵目标是吧？老黄掩护左翼，我这就给它们全员接通十万伏高压！”' },
    en: { speaker: 'Xie · CH-07 Mayday', line: '“Central flagged us as trespassers?! Huang, cover left flank—I’m wiring a hundred thousand volts through the whole swarm!”' },
    color: '#2DD4BF',
  },
};

const SCENE_4_BY_MECH = {
  laohuang: {
    zh: { speaker: '老黄 // 铁甲焊师', line: '“既然闸门焊死了，那就从正面砸开缺口！焊枪超频改主炮，起重机搓黑洞——今晚见识下重工业的脾气！”' },
    en: { speaker: 'Huang // Iron Welder', line: '“Blast gates welded shut? Then we punch right through! Overclock the plasma torch, spin up a gravity core—heavy industry style!”' },
    color: '#FBBF24',
  },
  linghu: {
    zh: { speaker: '老王 // 极速光刃', line: '“极寒激光炮管解锁过载！推进器限速阀拆了！只要身法够快，漫天红圈弹幕就永远追不上我！”' },
    en: { speaker: 'Wang // Flash Blade', line: '“Cryo-laser safeties off! Thruster limiters stripped! Outrun the red telegraph rings and nothing on this pier can tag me!”' },
    color: '#67E8F9',
  },
  tiechui: {
    zh: { speaker: '老张 // 重锤圆锯', line: '“外挂狂暴电锯，霰弹枪装满爆破射钉！管它前面有多少铁甲拦截，老张一锯劈开一条通途！”' },
    en: { speaker: 'Zhang // Saw Bastion', line: '“Spin up the rip-saw and rack explosive buckshot! No matter how thick the riot wall gets, Zhang saws straight through!”' },
    color: '#F87171',
  },
  laoxie: {
    zh: { speaker: '老谢 // 高压雷公', line: '“特斯拉线圈直连港口高压桩，再抱两箱黑洞震波雷！让这群失控机械体验一下什么叫全自动闪电清场！”' },
    en: { speaker: 'Xie // Volt Lord', line: '“Jacked the Tesla gun straight into dockside high-voltage plus two crates of void mines—time for automated lightning cleanup!”' },
    color: '#2DD4BF',
  },
};

export const GAME_PACK = {
  id: 'iron-harbor',
  slot: 'DEMO-01',
  badge: { zh: 'DEMO-01 · 旗舰完整示例', en: 'DEMO-01 · FLAGSHIP DEMO' },
  storageKey: 'saltfall_meta_v4',
  defaultPilotId: 'laohuang',
  name: { zh: '铁甲零号港 · SALTFALL', en: 'IRON HARBOR · SALTFALL' },
  subtitle: { zh: '铁甲零号港', en: 'IRON HARBOR' },
  tagline: {
    zh: '5波Boss攻防 · 4位重工机师 · 5幕剧情漫画 · 单文件 1.1MB',
    en: '5-Wave Boss Rush · 4 Heavy Pilots · 5-Panel Comic · 1.1MB Singlefile',
  },
  lead: {
    zh: '选定机甲即刻出击：自动锁敌射爆、走位规避红圈、拾取技能书进化大招。',
    en: 'Pick a mech & deploy: auto-aim combat, red-zone evasion, and real-time Skill Tome evolutions.',
  },
  totalWaves: 5,
  credits: {
    show: true,
    authorLabel: { zh: '示例作者：', en: 'Demo Author: ' },
    authorName: { zh: '景然', en: 'Jingran' },
    noteLabel: { zh: '开源底座：', en: 'Open Kit: ' },
    noteValue: 'ANOTHER SOLUTION LAB // LAB-05',
    invite: {
      zh: '本示例完整展示 5 波 Boss 攻防、5 幕过场与武器羁绊写法。',
      en: 'Flagship showcase demonstrating 5 waves, cutscenes, and weapon synergies.',
    },
  },
  pilots: {
    laohuang: {
      id: 'laohuang',
      name: '老黄 · 铁甲焊师',
      nameEn: 'Huang · Iron Welder',
      shortName: '老黄 // 铁甲焊师',
      shortNameEn: 'HUANG // IRON WELDER',
      role: '火力全开',
      roleEn: 'Heavy Firepower',
      colorHex: 0xf59e0b,
      accentHex: 0x67e8f9,
      cssColor: '#D97706',
      cssColorDark: '#FBBF24',
      startWeapon: 'welder',
      baseHp: 100,
      baseSpeed: 10.2,
      critChance: 0.12,
      dashCd: 2.1,
      dmgMult: 1.12,
      startSaws: 0,
      shockwaveOnBook: { radius: 6.2, dmg: 110, colorHex: 0xf59e0b },
      passiveDesc: '全伤+12%；拾技能书炸6m冲击波“按点收工！”',
      passiveDescEn: 'DMG +12%; Skill Tomes trigger a 6m blast — "Clocking out!"',
    },
    linghu: {
      id: 'linghu',
      name: '老王 · 极速光刃',
      nameEn: 'Wang · Flash Blade',
      shortName: '老王 // 极速光刃',
      shortNameEn: 'WANG // FLASH BLADE',
      role: '激光身法',
      roleEn: 'Laser Speedster',
      colorHex: 0x002fa7,
      accentHex: 0x67e8f9,
      cssColor: '#002FA7',
      cssColorDark: '#7C9BFF',
      startWeapon: 'laser',
      baseHp: 82,
      baseSpeed: 12.2,
      critChance: 0.28,
      dashCd: 1.35,
      dmgMult: 1.0,
      startSaws: 0,
      passiveDesc: '穿透激光+高暴击，冲刺CD-35%，“快到碰不到！”',
      passiveDescEn: 'Piercing laser + high crit, Dash CD -35% — "Too fast to touch!"',
    },
    tiechui: {
      id: 'tiechui',
      name: '老张 · 重锤圆锯',
      nameEn: 'Zhang · Saw Bastion',
      shortName: '老张 // 重锤圆锯',
      shortNameEn: 'ZHANG // SAW BASTION',
      role: '重甲防线',
      roleEn: 'Armor Tank',
      colorHex: 0xdc2626,
      accentHex: 0xfbbf24,
      cssColor: '#DC2626',
      cssColorDark: '#F87171',
      startWeapon: 'scatter',
      baseHp: 125,
      baseSpeed: 9.0,
      critChance: 0.1,
      dashCd: 2.3,
      dmgMult: 1.05,
      startSaws: 1,
      passiveDesc: '125高护甲+自带护体圆锯，“稳得像座山！”',
      passiveDescEn: '125 Armor + orbiting sawblade — "Steady as bedrock!"',
    },
    laoxie: {
      id: 'laoxie',
      name: '老谢 · 高压雷公',
      nameEn: 'Xie · Volt Lord',
      shortName: '老谢 // 高压雷公',
      shortNameEn: 'XIE // VOLT LORD',
      role: '连锁电弧',
      roleEn: 'Chain Arcs',
      colorHex: 0x0d9488,
      accentHex: 0x67e8f9,
      cssColor: '#0D9488',
      cssColorDark: '#2DD4BF',
      startWeapon: 'tesla',
      baseHp: 94,
      baseSpeed: 10.6,
      critChance: 0.22,
      dashCd: 1.85,
      dmgMult: 1.04,
      startSaws: 0,
      bonusChainArcs: 2,
      critVamp: true,
      passiveDesc: '特斯拉电枪+2道闪电链，每3次暴击回1血',
      passiveDescEn: 'Tesla Coilgun +2 chains; restores 1 HP every 3 crits',
    },
  },
  weapons: {
    welder: {
      id: 'welder',
      archetype: 'welder',
      name: '等离子焊枪',
      nameEn: 'Plasma Welder',
      family: '雷电',
      tag: '速射',
      tagEn: 'Rapid',
      desc: '高射速蓝白离子弹。',
      descEn: 'High-RPM cyan ion bolts.',
      price: 22,
      fireRate: 5.4,
      damage: 25,
      color: '#67E8F9',
    },
    tesla: {
      id: 'tesla',
      archetype: 'tesla',
      name: '特斯拉电枪',
      nameEn: 'Tesla Coilgun',
      family: '雷电',
      tag: '连锁',
      tagEn: 'Chain',
      desc: '高压 3D 闪电链弹射 4 个目标。',
      descEn: '3D arc lightning bouncing 4 foes.',
      price: 32,
      fireRate: 2.2,
      damage: 30,
      color: '#7C9BFF',
    },
    scatter: {
      id: 'scatter',
      archetype: 'scatter',
      name: '爆破霰弹',
      nameEn: 'Blast Scatter',
      family: '爆破',
      tag: '散射',
      tagEn: 'Spread',
      desc: '4 枚高爆射钉扇形轰击。',
      descEn: '4 explosive flechette shells in an arc.',
      price: 28,
      fireRate: 1.9,
      damage: 20,
      color: '#FBBF24',
    },
    missile: {
      id: 'missile',
      archetype: 'missile',
      name: '追踪导弹',
      nameEn: 'Seeker Pods',
      family: '爆破',
      tag: '制导',
      tagEn: 'Homing',
      desc: '自动拐弯追怪，绕盾爆破。',
      descEn: 'Guided missiles curving around shields.',
      price: 35,
      fireRate: 1.65,
      damage: 46,
      color: '#F87171',
    },
    laser: {
      id: 'laser',
      archetype: 'laser',
      name: '极寒激光',
      nameEn: 'Cryo Lance',
      family: '光束',
      tag: '贯穿',
      tagEn: 'Pierce',
      desc: '瞬间穿透整条直线所有敌人。',
      descEn: 'Instant beam piercing full enemy lines.',
      price: 34,
      fireRate: 1.45,
      damage: 56,
      color: '#67E8F9',
    },
    cannon: {
      id: 'cannon',
      archetype: 'cannon',
      name: '重型磁轨炮',
      nameEn: 'Heavy Railgun',
      family: '光束',
      tag: '穿甲',
      tagEn: 'AP Slug',
      desc: '超高速穿甲重炮，击穿 3 个目标。',
      descEn: 'Hyper-velocity slug piercing 3 armor targets.',
      price: 30,
      fireRate: 2.3,
      damage: 42,
      color: '#7C9BFF',
    },
  },
  synergies: [
    { family: '雷电', req: 2, label: 'VOLT · 雷电 2 件', labelEn: 'VOLT · 2x Arc', desc: '全武器附加 +2 道连锁闪电', descEn: 'All weapons chain +2 arcs' },
    { family: '爆破', req: 2, label: 'BLAST · 爆破 2 件', labelEn: 'BLAST · 2x AoE', desc: '爆炸范围 +35% · 伤害 +20%', descEn: 'Blast AoE +35% · DMG +20%' },
    { family: '光束', req: 2, label: 'BEAM · 光束 2 件', labelEn: 'BEAM · 2x Crit', desc: '暴击率 +20% · 暴伤 +45%', descEn: 'Crit +20% · Crit DMG +45%' },
  ],
  shopMods: [
    {
      id: 'mod_glass',
      name: '玻璃大炮核心',
      nameEn: 'Glass Cannon Core',
      tag: '高风险赌局',
      tagEn: 'High Risk',
      risky: true,
      desc: '全伤 +45%，但装甲上限 -25。',
      descEn: 'DMG +45%, but Max HP -25.',
      price: 26,
      apply(p) {
        p.dmgMult += 0.45;
        p.maxHp = Math.max(40, p.maxHp - 25);
        p.hp = Math.min(p.hp, p.maxHp);
      },
    },
    {
      id: 'mod_vamp',
      name: '嗜血纳米核心',
      nameEn: 'Leech Nanocore',
      tag: '续航代价',
      tagEn: 'Life Pact',
      risky: true,
      desc: '每杀 5 怪回 2 血，但受击伤害 +25%。',
      descEn: 'Heal 2 HP per 5 kills, +25% DMG taken.',
      price: 28,
      apply(p) {
        p.vampOnKill += 1;
        p.takenDmgMult += 0.25;
      },
    },
    {
      id: 'mod_overclock',
      name: '狂暴超频阀',
      nameEn: 'Frenzy Overclock',
      tag: '极限火力',
      tagEn: 'Max ROF',
      risky: true,
      desc: '全武器射速 +28%，移速 -10%。',
      descEn: 'Fire Rate +28%, Move Speed -10%.',
      price: 26,
      apply(p) {
        p.fireRateMult += 0.28;
        p.moveSpeed *= 0.9;
      },
    },
    {
      id: 'mod_armor',
      name: '重型复合装甲',
      nameEn: 'Heavy Composite',
      tag: '生存加固',
      tagEn: 'Armor Up',
      desc: '装甲上限 +30 并立即回满血。',
      descEn: '+30 Max HP & full hull repair.',
      price: 24,
      apply(p) {
        p.maxHp += 30;
        p.hp = p.maxHp;
      },
    },
    {
      id: 'mod_sat',
      name: '天基冷却芯片',
      nameEn: 'Orbital Cooling',
      tag: '大招急速',
      tagEn: 'Ult Haste',
      desc: 'Q / E / R 大招冷却 -22%。',
      descEn: 'Q / E / R cooldowns -22%.',
      price: 28,
      apply(p, strat) {
        strat.reduceCooldowns(0.78);
      },
    },
    {
      id: 'mod_saw',
      name: '外挂切割圆锯',
      nameEn: 'Auxiliary Saw',
      tag: '近身绞杀',
      tagEn: 'Melee Spin',
      desc: '额外加装 +1 把护体旋转圆锯。',
      descEn: '+1 orbiting defense sawblade.',
      price: 30,
      apply(p) {
        p.sawCount = Math.min(6, p.sawCount + 1);
      },
    },
  ],
  skillBooks: [
    {
      id: 'book_saw',
      title: '《圆锯改装书》',
      titleEn: '«Sawblade Mod»',
      effect: '护体旋转圆锯 +1',
      effectEn: '+1 Orbiting Sawblade',
      colorHex: 0xfbbf24,
      apply(p) {
        p.sawCount = Math.min(6, p.sawCount + 1);
        p.sawDamage += 12;
      },
    },
    {
      id: 'book_arc',
      title: '《电弧秘籍》',
      titleEn: '«Arc Codex»',
      effect: '暴击 +10% · 附加闪电链',
      effectEn: 'Crit +10% · Bonus Lightning Chains',
      colorHex: 0x67e8f9,
      apply(p) {
        p.critChance = Math.min(0.85, p.critChance + 0.1);
        p.bonusChainArcs += 2;
      },
    },
    {
      id: 'book_q',
      title: '《卫星超频卷》',
      titleEn: '«Orbital Overclock»',
      effect: 'Q 进化为三束扫地大激光！',
      effectEn: 'Q evolves into Tri-Beam Sweep!',
      colorHex: 0x7c9bff,
      apply(p, strat) {
        if (!strat.stratagems.q.evolved) {
          strat.stratagems.q.evolved = true;
        } else {
          strat.stratagems.q.damage = Math.round(strat.stratagems.q.damage * 1.25);
        }
      },
    },
    {
      id: 'book_e',
      title: '《雷暴黑洞图》',
      titleEn: '«Storm Singularity»',
      effect: 'E 进化为劈紫雷的黑洞风暴！',
      effectEn: 'E evolves into Lightning Vortex!',
      colorHex: 0x67e8f9,
      apply(p, strat) {
        if (!strat.stratagems.e.evolved) {
          strat.stratagems.e.evolved = true;
        } else {
          strat.stratagems.e.radius += 2.5;
        }
      },
    },
    {
      id: 'book_r',
      title: '《集束雷配方》',
      titleEn: '«Cluster Blueprint»',
      effect: 'R 进化为二次连爆集束弹！',
      effectEn: 'R evolves into Double Cluster Bombs!',
      colorHex: 0xfbbf24,
      apply(p, strat) {
        if (!strat.stratagems.r.evolved) {
          strat.stratagems.r.evolved = true;
        } else {
          strat.stratagems.r.damage = Math.round(strat.stratagems.r.damage * 1.25);
        }
      },
    },
    {
      id: 'book_repair',
      title: '《装甲急救箱》',
      titleEn: '«Field Medkit»',
      effect: '回复 35% 装甲 · 全伤 +12%',
      effectEn: 'Heal 35% HP · DMG +12%',
      colorHex: 0x2dd4bf,
      apply(p) {
        p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.35));
        p.dmgMult += 0.12;
      },
    },
  ],
  waves: [
    { wave: 1, zone: 0, zoneName: '零号暴雨港', zoneNameEn: 'Rain Dock', duration: 38, enemies: ['hound', 'bomber', 'splitter'], spawnInterval: 1.25, packSize: 3, bossTime: 18, bossType: 'alpha' },
    { wave: 2, zone: 0, zoneName: '零号暴雨港', zoneNameEn: 'Rain Dock', duration: 48, enemies: ['hound', 'bomber', 'splitter', 'drone', 'overseer', 'sniper'], spawnInterval: 1.05, packSize: 4, bossTime: -1, bossType: null },
    { wave: 3, zone: 1, zoneName: '电磁反应堆', zoneNameEn: 'Flux Reactor', duration: 55, enemies: ['hound', 'bomber', 'splitter', 'drone', 'overseer', 'sniper', 'shield'], spawnInterval: 1.0, packSize: 4, bossTime: 24, bossType: 'hive' },
    { wave: 4, zone: 1, zoneName: '电磁反应堆', zoneNameEn: 'Flux Reactor', duration: 60, enemies: ['hound', 'bomber', 'splitter', 'drone', 'overseer', 'sniper', 'shield'], spawnInterval: 0.85, packSize: 5, bossTime: -1, bossType: null },
    { wave: 5, zone: 2, zoneName: '熔炉干船坞', zoneNameEn: 'Forge Drydock', duration: 75, enemies: ['hound', 'bomber', 'splitter', 'drone', 'overseer', 'sniper', 'shield'], spawnInterval: 0.9, packSize: 5, bossTime: 8, bossType: 'titan' },
  ],
  dangerTiers: [
    { level: 1, zh: { title: '危险 1 · 零号港口', desc: '1.0x 强度 · 标准收益' }, en: { title: 'DANGER 1 · PORT ZERO', desc: '1.0x Threat · Standard Chips' } },
    { level: 2, zh: { title: '危险 2 · 高压围剿', desc: '+35% 敌血 / +14% 速 · 芯片 +35%' }, en: { title: 'DANGER 2 · HIGH VOLTAGE', desc: '+35% Enemy HP / +14% Spd · +35% Chips' } },
    { level: 3, zh: { title: '危险 3 · 炼狱狂潮', desc: '+80% 敌血 / +26% 速 · 芯片 +75%' }, en: { title: 'DANGER 3 · INFERNO SURGE', desc: '+80% Enemy HP / +26% Spd · +75% Chips' } },
  ],
  metaUpgrades: [
    { key: 'hp', zh: { name: '反应堆装甲', desc: '每级 +15 装甲上限' }, en: { name: 'Reactor Plating', desc: '+15 Max HP per level' }, baseCost: 25 },
    { key: 'dmg', zh: { name: '超频火控核心', desc: '每级 +10% 全伤' }, en: { name: 'Overclocked Core', desc: '+10% All Damage per level' }, baseCost: 30 },
    { key: 'spd', zh: { name: '纳米推进模组', desc: '每级 +6% 速与回充' }, en: { name: 'Nano Thrusters', desc: '+6% Move & Recharge per level' }, baseCost: 25 },
    { key: 'greed', zh: { name: '废铁磁力回收', desc: '每级 +15% 芯片倍率' }, en: { name: 'Scrap Magnet', desc: '+15% Chip Gain per level' }, baseCost: 20 },
  ],
  bossNames: {
    alpha_boss: { zh: '[第1波 BOSS] 狂飙犬王 · 安保总监', en: '[WAVE 1 BOSS] Alpha Hound · Security Lead' },
    hive_boss: { zh: '[第3波 BOSS] 甲方母舰 · 需求堡垒', en: '[WAVE 3 BOSS] Scope Carrier · Client Fortress' },
    titan_boss: { zh: '[最终 BOSS] 钢铁泰坦 · 终极监工', en: '[FINAL BOSS] Iron Overseer · Apex Warden' },
  },
  taunts: {
    zh: {
      hound: ['方案呢?!', '今晚加班!', '紧急消息!', '收到请回复!'],
      bomber: ['这锅你背!', '压力过大!', '倒计时321!'],
      drone: ['改回第一版!', '字再放大!', '五彩斑斓黑!'],
      sniper: ['考核锁定!', '注意走位!', '远距瞄准!'],
      shield: ['请出示工牌!', '非请莫入!', '禁止通行!'],
      splitter: ['加个小需求!', '顺便改下!', '就改一行!'],
      splitling: ['再加俩需求!', '刚又想到!', '顺带测测!'],
      overseer: ['未来可期!', '年底翻倍!', '格局打开!'],
      thief: ['奖金归我啦!', '追不上我!', '先走一步!'],
    },
    en: {
      hound: ['ETA?!', 'OT Tonight!', 'Urgent Ping!', 'Pls Respond!'],
      bomber: ['Your Fault!', 'Crunch Mode!', 'Hotfix 3-2-1!'],
      drone: ['Revert to v1!', 'Bigger Logo!', 'Make It Pop!'],
      sniper: ['KPI Locked!', 'Watch Step!', 'Long-Range QA!'],
      shield: ['Badge Pls!', 'No Entry!', 'Firewall Up!'],
      splitter: ['Tiny Tweak!', 'Quick Favor!', 'Just 1 Line!'],
      splitling: ['2 More Tweaks!', 'Oh Also...!', 'Re-test Pls!'],
      overseer: ['Synergy!!', '2x Next Qtr!', 'Big Picture!'],
      thief: ['My Bonus!', 'Too Slow!', 'Catch Me!'],
    },
  },
  story: {
    panels(mechId = 'laohuang') {
      const en = isEn();
      const pick = (entry) => ({ color: entry.color, ...(en ? entry.en : entry.zh) });
      const s1 = pick(SCENE_1_BY_MECH[mechId] || SCENE_1_BY_MECH.laohuang);
      const s3 = pick(SCENE_3_BY_MECH[mechId] || SCENE_3_BY_MECH.laohuang);
      const s4 = pick(SCENE_4_BY_MECH[mechId] || SCENE_4_BY_MECH.laohuang);
      return [
        {
          chapter: en ? '01 / 05 // TYPHOON NIGHT · PORT ZERO' : '01 / 05 // 台风夜班 · 零号港',
          channel: en ? 'CH-07 · Dock Maintenance Comms' : 'CH-07 · 码头维修频道',
          speaker: s1.speaker, color: s1.color, line: s1.line, danger: false, fx: 'storm', img: scene1Img,
          alt: en ? 'Typhoon night at Port Zero as a heavy engineering mech welds cargo containers' : '台风夜零号港口，工程机甲在暴雨集装箱间焊接抢修',
        },
        {
          chapter: en ? '02 / 05 // LOCKDOWN · ROGUE CORE' : '02 / 05 // 闸门焊死 · 中控叛变',
          channel: en ? 'SECTOR-WIDE SECURITY OVERRIDE' : '全港最高安保广播',
          speaker: en ? 'Central Security AI' : '中控 AI 警报系统',
          color: '#F87171',
          line: en
            ? '“[OMEGA LOCKDOWN] All blast doors sealed! Night crew flagged as hostile anomalies—lethal force authorized for all security bots!”'
            : '“【最高安保指令】全港防爆闸门已强制落锁！系统误判夜间作业人员为异常目标，安保机械群限杀令已解除！”',
          danger: true, fx: 'red-alert', img: scene2Img,
          alt: en ? 'Control tower flashing crimson warning lights as blast gates slam down' : '控制塔亮起猩红警报灯，防爆闸门重重砸落火花四溅',
        },
        {
          chapter: en ? '03 / 05 // SWARM AMBUSH · NO ESCAPE' : '03 / 05 // 群狼围猎 · 失控总攻',
          channel: en ? 'CH-07 · Squad Encrypted Line' : 'CH-07 · 四兄弟加密频道',
          speaker: s3.speaker, color: s3.color, line: s3.line, danger: true, fx: 'lightning', img: scene3Img,
          alt: en ? 'Packs of red-eyed cyber hounds closing in through dark container alleys' : '集装箱暗巷中成群红眼机械犬扑面围杀而来',
        },
        {
          chapter: en ? '04 / 05 // OVERCLOCKED · FIGHT BACK' : '04 / 05 // 暴力爆改 · 重工反击',
          channel: en ? 'WEAPON SAFETIES DISENGAGED' : '机甲火力过载解锁',
          speaker: s4.speaker, color: s4.color, line: s4.line, danger: false, fx: 'power', img: scene4Img,
          alt: en ? 'Engineering mech overclocking its plasma cannon and gravity core' : '工程机甲右臂亮蓝过载等离子主炮、左钳紧握紫色黑洞核心',
        },
        {
          chapter: en ? '05 / 05 // ORBITAL LINK · BREAKOUT' : '05 / 05 // 强接卫星 · 杀出重围',
          channel: en ? 'CH-07 · Extraction T-Minus 03:00' : 'CH-07 · 救援倒计时 03:00',
          speaker: en ? 'Huang · Wang · Zhang · Xie' : '老黄 · 老王 · 老张 · 老谢',
          color: '#67E8F9',
          line: en
            ? '“Orbital defense beam hijacked! Rescue shuttle drops in 5 waves—cut through the iron tide and make it home in one piece!”'
            : '“近地防空激光权限强行接管成功！救援穿梭机即将在零号港破雨降落——杀穿 5 波狂潮，全员平安归队！”',
          danger: false, fx: 'finale', img: scene5Img,
          alt: en ? 'Engineering mech facing the mechanical horde under an orbital laser strike' : '工程机甲迎战机械狂潮，天基卫星激光贯通暴雨劈落',
        },
      ];
    },
    radioCalls: {
      wave1(mechId) {
        const en = isEn();
        const map = en
          ? {
              laohuang: ['Wang · Comms', '#67E8F9', 'Gates are sealed! Warm up on these cyber-hounds, Huang—step on glowing Skill Tomes to evolve!'],
              linghu: ['Huang · Comms', '#FBBF24', 'Quit flexing the thruster speed, Wang—grab dropped Skill Tomes on the ground to overdrive your ult!'],
              tiechui: ['Xie · Comms', '#2DD4BF', 'Push forward with that rip-saw, Zhang! Walk over dropped Skill Tomes to upgrade mid-fight!'],
              laoxie: ['Huang · Comms', '#FBBF24', 'Keep that Tesla coil hot, Xie! Dodge red circles and drop Void Cores to clump bots together!'],
            }
          : {
              laohuang: ['老王·频道喊话', '#67E8F9', '防爆门锁死了！老黄先拿这波机械猎犬热身，踩地上的发光技能书能直接进化！'],
              linghu: ['老黄·频道喊话', '#FBBF24', '老王别光顾着飙速躲子弹，踩地上亮光的技能书就能当场进化大招！'],
              tiechui: ['老谢·频道喊话', '#2DD4BF', '老张拿你的圆锯往前顶！技能书空投落地上直接踩过去就能强化，不用停！'],
              laoxie: ['老黄·频道喊话', '#FBBF24', '老谢电枪接好了！别站桩吃红圈，多利用右下角大招黑洞把怪聚一块儿电！'],
            };
        return map[mechId] || map.laohuang;
      },
      get alphaBoss() {
        return isEn()
          ? ['Mayday Comms', '#F87171', '[ALPHA HOUND] Air-dropped in! Strafe outside red dash lines and drop it before the frenzy clock hits zero!']
          : ['对讲机急呼', '#F87171', '【红脊犬王】空降进场！贴红线外侧走位，倒计时归零前没拿下它会进入狂暴追杀！'];
      },
      get wave3Zone() {
        return isEn()
          ? ['Zhang · Radio', '#FBBF24', 'Cleared the Outer Pier! Shield Mechs ahead in the [Flux Reactor]—flank behind them or drop mines!']
          : ['老张·电台播报', '#FBBF24', '穿出外码头了！前方『电磁反应堆』有举蓝盾的守卫机甲，记得绕背或丢雷轰！'];
      },
      get hiveBoss() {
        return isEn()
          ? ['Xie · Radar Alert', '#7C9BFF', '[SCOPE CARRIER] surfaced! Bullets thicker than last-minute change requests—pull mobs into Void and focus the core!']
          : ['老谢·雷达告警', '#7C9BFF', '【甲方母舰】从地底钻出来了！弹幕密得跟改稿需求一样，开黑洞吸小怪，集火核心！'];
      },
      get wave5Zone() {
        return isEn()
          ? ['Wang · Full Burn', '#67E8F9', 'Final stretch: [Forge Drydock]! Shuttle inbound—stack 2 matching weapons to trigger Synergy overdrive!']
          : ['老王·全力推进', '#67E8F9', '冲进最后『熔炉干船坞』！穿梭机准备接应，配齐 2 件同系武器触发羁绊秒清场！'];
      },
      get titanBoss() {
        return isEn()
          ? ['All-Hands Channel', '#F87171', '[IRON OVERSEER] deployed! Everything we’ve got—scrap this titan and we punch out on time!']
          : ['全员合体频道', '#F87171', '中控最终王牌【钢铁泰坦】压轴登场！全火力倾泻，干翻它咱们准点收工！'];
      },
    },
  },
};

export default GAME_PACK;
