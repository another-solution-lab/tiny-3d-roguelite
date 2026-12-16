#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const rawSlug = process.argv[2];
const rawTitle = process.argv.slice(3).join(' ').trim();

if (!rawSlug || !/^[a-z0-9][a-z0-9-]{1,30}$/.test(rawSlug)) {
  console.error('Usage: npm run new-game <slug> [Optional Title]');
  console.error('Example: npm run new-game cyber-chef "Cyber Chef Arena"');
  process.exit(1);
}

if (rawSlug === 'starter' || rawSlug === 'iron-harbor') {
  console.error(`Error: "${rawSlug}" is a built-in pack. Pick a new slug.`);
  process.exit(1);
}

const targetDir = path.join(rootDir, 'src', 'games', rawSlug);
const targetPack = path.join(targetDir, 'pack.js');
if (fs.existsSync(targetDir)) {
  console.error(`Error: Game pack directory already exists: ${targetDir}`);
  process.exit(1);
}

const starterPath = path.join(rootDir, 'src', 'games', 'starter', 'pack.js');
let template = fs.readFileSync(starterPath, 'utf8');

const prettyTitle = rawTitle || rawSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

template = template
  .replace(`id: 'starter'`, `id: '${rawSlug}'`)
  .replace(`slot: 'TEMPLATE'`, `slot: 'CUSTOM'`)
  .replace(
    `badge: { zh: 'STARTER · 极简零图片模板', en: 'STARTER · ZERO-IMAGE TEMPLATE' }`,
    `badge: { zh: 'CUSTOM · ${prettyTitle}', en: 'CUSTOM · ${prettyTitle}' }`
  )
  .replace(`storageKey: 'tiny3d_starter_meta_v1'`, `storageKey: 'tiny3d_${rawSlug.replace(/-/g, '_')}_v1'`)
  .replace(
    `name: { zh: '克莱因协议 · 极简起手模板', en: 'KLEIN PROTOCOL · STARTER' }`,
    `name: { zh: '${prettyTitle}', en: '${prettyTitle}' }`
  )
  .replace(
    `subtitle: { zh: '极简起手模板', en: 'STARTER TEMPLATE' }`,
    `subtitle: { zh: '${prettyTitle}', en: '${prettyTitle}' }`
  );

fs.mkdirSync(targetDir, { recursive: true });
fs.writeFileSync(targetPack, template, 'utf8');

console.log(`\n✅ Created new 3D roguelite game pack: src/games/${rawSlug}/pack.js\n`);
console.log(`Next steps:`);
console.log(`  1. Play immediately:   npm run dev  -> open http://localhost:5173/?game=${rawSlug}`);
console.log(`  2. Edit config:        src/games/${rawSlug}/pack.js (pilots, weapons, waves, theme)`);
console.log(`  3. Build 1-file HTML:  GAME=${rawSlug} npm run build\n`);
