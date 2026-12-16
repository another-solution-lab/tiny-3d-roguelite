import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

function labGamePackPlugin() {
  const virtualModuleId = 'virtual:lab-packs';
  const resolvedId = '\0' + virtualModuleId;
  const onlyGame = (process.env.GAME || '').trim();

  return {
    name: 'lab-game-packs',
    resolveId(id) {
      if (id === virtualModuleId) return resolvedId;
    },
    load(id) {
      if (id !== resolvedId) return;
      if (onlyGame) {
        return `
import * as singleMod from '/src/games/${onlyGame}/pack.js';
const pack = singleMod.default || singleMod.GAME_PACK;
export const DISCOVERED_PACKS = pack ? [pack] : [];
export const BUILD_ONLY_GAME = ${JSON.stringify(onlyGame)};
`;
      }
      return `
const modules = import.meta.glob('/src/games/*/pack.js', { eager: true });
const ORDER = ['iron-harbor', 'starter'];
export const DISCOVERED_PACKS = Object.values(modules)
  .map((m) => m.default || m.GAME_PACK)
  .filter(Boolean)
  .sort((a, b) => {
    const ia = ORDER.indexOf(a.id);
    const ib = ORDER.indexOf(b.id);
    if (ia !== -1 || ib !== -1) return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    return a.id.localeCompare(b.id);
  });
export const BUILD_ONLY_GAME = '';
`;
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [labGamePackPlugin(), viteSingleFile()],
  build: {
    target: 'esnext',
    minify: 'esbuild',
    cssCodeSplit: false,
    assetsInlineLimit: 100000000,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
});
