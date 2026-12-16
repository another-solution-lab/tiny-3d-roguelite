import { DISCOVERED_PACKS, BUILD_ONLY_GAME } from 'virtual:lab-packs';
import { isEn } from '../i18n/i18n.js';

export function getAllPacks() {
  return DISCOVERED_PACKS;
}

export function getPackById(id) {
  return DISCOVERED_PACKS.find((p) => p.id === id) || DISCOVERED_PACKS[0];
}

function detectInitialPack() {
  if (BUILD_ONLY_GAME) {
    return getPackById(BUILD_ONLY_GAME);
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('game');
    if (requested) {
      const match = DISCOVERED_PACKS.find((p) => p.id === requested);
      if (match) return match;
    }
  } catch (_) {}
  return DISCOVERED_PACKS[0];
}

const activePack = detectInitialPack();

export function getActivePack() {
  return activePack;
}

export function getPackLabel(pack, field) {
  const val = pack?.[field];
  if (!val) return '';
  if (typeof val === 'string') return val;
  return isEn() ? (val.en || val.zh || '') : (val.zh || val.en || '');
}

export function buildPackSwitchUrl(packId) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('game', packId);
    return url.toString();
  } catch (_) {
    return `?game=${encodeURIComponent(packId)}`;
  }
}
