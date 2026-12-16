import { getActivePack } from '../games/registry.js';

export function hasCutscene() {
  const pack = getActivePack();
  return typeof pack.story?.panels === 'function';
}

export function buildCutscenePanels(mechId) {
  const pack = getActivePack();
  if (typeof pack.story?.panels !== 'function') return [];
  return pack.story.panels(mechId || pack.defaultPilotId);
}

export const RADIO_CALLS = {
  wave1(mechId) {
    const fn = getActivePack().story?.radioCalls?.wave1;
    return typeof fn === 'function' ? fn(mechId) : null;
  },
  get alphaBoss() {
    return getActivePack().story?.radioCalls?.alphaBoss || null;
  },
  get wave3Zone() {
    return getActivePack().story?.radioCalls?.wave3Zone || null;
  },
  get hiveBoss() {
    return getActivePack().story?.radioCalls?.hiveBoss || null;
  },
  get wave5Zone() {
    return getActivePack().story?.radioCalls?.wave5Zone || null;
  },
  get titanBoss() {
    return getActivePack().story?.radioCalls?.titanBoss || null;
  },
};
