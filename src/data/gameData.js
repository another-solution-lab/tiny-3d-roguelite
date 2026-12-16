import { isEn } from '../i18n/i18n.js';
import { getActivePack, getPackLabel } from '../games/registry.js';

const pack = getActivePack();

export const MECHS = pack.pilots;
export const WEAPONS = pack.weapons;
export const SYNERGY_SETS = pack.synergies;
export const SHOP_MODS = pack.shopMods;
export const SKILL_BOOKS = pack.skillBooks;
export const WAVES_CONFIG = pack.waves;
export const DANGER_TIERS = pack.dangerTiers;
export const META_UPGRADES = pack.metaUpgrades;
export const DEFAULT_PILOT_ID = pack.defaultPilotId || Object.keys(pack.pilots)[0];

export function getDefaultPilot() {
  return MECHS[DEFAULT_PILOT_ID] || Object.values(MECHS)[0];
}

export function getMechText(m) {
  if (!m) return null;
  if (!isEn()) return m;
  return {
    ...m,
    name: m.nameEn || m.name,
    shortName: m.shortNameEn || m.shortName,
    role: m.roleEn || m.role,
    passiveDesc: m.passiveDescEn || m.passiveDesc,
  };
}

export function getWeaponText(w) {
  if (!w) return null;
  if (!isEn()) return w;
  return {
    ...w,
    name: w.nameEn || w.name,
    tag: w.tagEn || w.tag,
    desc: w.descEn || w.desc,
  };
}

export function getSynergyText(s) {
  if (!isEn()) return s;
  return { ...s, label: s.labelEn || s.label, desc: s.descEn || s.desc };
}

export function getModText(m) {
  if (!isEn()) return m;
  return { ...m, name: m.nameEn || m.name, tag: m.tagEn || m.tag, desc: m.descEn || m.desc };
}

export function getBookText(b) {
  if (!isEn()) return b;
  return { ...b, title: b.titleEn || b.title, effect: b.effectEn || b.effect };
}

export function getZoneName(cfg) {
  return isEn() ? (cfg.zoneNameEn || cfg.zoneName) : cfg.zoneName;
}

export function getMobTaunts(type) {
  if (!pack.taunts) return null;
  const table = isEn() ? pack.taunts.en : pack.taunts.zh;
  return table?.[type] || null;
}

export function getBossDisplayName(bossId) {
  const entry = pack.bossNames?.[bossId];
  if (!entry) return bossId;
  return isEn() ? (entry.en || entry.zh) : (entry.zh || entry.en);
}

export function getPackCredits() {
  return pack.credits || null;
}

export function getPackSummary() {
  return {
    id: pack.id,
    slot: pack.slot,
    badge: getPackLabel(pack, 'badge'),
    name: getPackLabel(pack, 'name'),
    subtitle: getPackLabel(pack, 'subtitle'),
    tagline: getPackLabel(pack, 'tagline'),
    lead: getPackLabel(pack, 'lead'),
    totalWaves: pack.totalWaves || pack.waves.length,
    arenaTheme: pack.arenaTheme || null,
  };
}

const META_KEY = pack.storageKey || `tiny3d_${pack.id}_meta_v1`;

export function loadMeta() {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        chips: Number(parsed.chips || 0),
        selectedMech: MECHS[parsed.selectedMech] ? parsed.selectedMech : DEFAULT_PILOT_ID,
        danger: Math.max(1, Math.min(3, Number(parsed.danger || 1))),
        maxDangerUnlocked: Math.max(1, Math.min(3, Number(parsed.maxDangerUnlocked || 1))),
        storySeen: Boolean(parsed.storySeen),
        upgrades: {
          hp: Number(parsed.upgrades?.hp || 0),
          dmg: Number(parsed.upgrades?.dmg || 0),
          spd: Number(parsed.upgrades?.spd || 0),
          greed: Number(parsed.upgrades?.greed || 0),
        },
      };
    }
  } catch (_) {}
  return {
    chips: 0,
    selectedMech: DEFAULT_PILOT_ID,
    danger: 1,
    maxDangerUnlocked: 1,
    storySeen: false,
    upgrades: { hp: 0, dmg: 0, spd: 0, greed: 0 },
  };
}

export function saveMeta(meta) {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch (_) {}
}
