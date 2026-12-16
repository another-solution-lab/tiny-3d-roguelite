# AGENTS.md — AI Coding Guide for LAB-05 (`tiny-3d-roguelite`)

This repository is engineered so human developers and AI coding agents (Claude Code, Codex, Cursor, Antigravity) can ship a complete, zero-asset single-file 3D roguelite in **one file edit**.

## 1. Fastest Workflow to Build a New Game

```bash
npm run new-game <slug> "<Display Title>"
npm run dev
# Open http://localhost:5173/?game=<slug>
# When ready, build a standalone single-file HTML (only ~747 KB / 198 KB gzip):
GAME=<slug> npm run build
```

You **do not need to register your game manually**. `vite.config.js` auto-discovers every `src/games/*/pack.js`.

## 2. Game Pack Contract (`src/games/<slug>/pack.js`)

Only modify `src/games/<slug>/pack.js` when creating/reskinning a roguelite unless changing core 3D mechanics:

- **`id`, `slot`, `storageKey`, `defaultPilotId`**: Unique ID matching folder name and isolated `localStorage` save slot.
- **`arenaTheme`** *(optional)*: `{ fogColors: [hex0, hex1, hex2], beamColors: [hex0, hex1, hex2] }`.
- **`pilots`**: Map of 2–4 playable heroes. Fields:
  - `startWeapon`: Any key defined in `pack.weapons`
  - `colorHex` / `accentHex`: Three.js mesh & trail colors
  - `cssColor` / `cssColorDark`: Light-paper text accent & Dark-terminal HUD callsign accent
  - Optional passives: `shockwaveOnBook: { radius, dmg, colorHex }`, `bonusChainArcs`, `critVamp`, `startSaws`
- **`weapons`**: Any custom weapon ID using one of the 6 engine `archetype` handlers:
  - `'welder'` (rapid forward bolts), `'laser'` (instant piercing beam), `'scatter'` (explosive cone), `'tesla'` (3D chain lightning), `'cannon'` (high-velocity pierce slug), `'missile'` (homing pods)
  - `family`: Must be `'雷电'` (`VOLT`), `'爆破'` (`BLAST`), or `'光束'` (`BEAM`) to activate synergy counters.
- **`waves`**: 3–5 waves specifying `zone` (`0 | 1 | 2`), `enemies` (`['hound', 'bomber', 'drone', 'sniper', 'shield', 'splitter', 'overseer']`), `bossType` (`'alpha' | 'hive' | 'titan' | null`).
- **`story`**: Set `panels: null` to skip cutscene and deploy directly into Wave 1. Provide `radioCalls` (`wave1(mechId)`, `alphaBoss`, `wave3Zone`, `wave5Zone`, `hiveBoss`, `titanBoss`) if desired.

## 3. Do Not Break Engine Invariants

1. **Preserve synergy keys**: `WEAPONS[id].family` keeps internal keys `'雷电' | '爆破' | '光束'` (`tFamily()` handles UI localization).
2. **Keep single-file constraints**: Avoid large external binaries/models (`vite-plugin-singlefile` inlines JS/CSS/images directly into `dist/index.html`).
3. **Lab Design System**: Keep Launcher/Portal components aligned with Swiss Paper (`#FAFAF8`) × Klein Blue (`#002FA7`) and in-game HUD in Dark Terminal (`#0B0F19` × `#67E8F9`). See `github.com/another-solution-lab/design-system`.
