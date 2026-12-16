<p align="center">
  <img src="assets/logo.svg" alt="LAB-05 Tiny 3D Roguelite Logo" width="84" height="84" />
</p>

<p align="center">
  <code>ANOTHER SOLUTION LAB // LAB-05 · BY GARY</code>
</p>

<h1 align="center">Tiny 3D Roguelite · Ultra-Light Single-File 3D Game Kit</h1>

<p align="center">
  <strong>Zero external 3D models · Single HTML (~747 KB / 198 KB gzip solo) · Clone, edit one `pack.js`, and ship a playable 3D roguelite in minutes.</strong><br />
  <a href="README.md">中文</a> | <a href="README.en.md">English</a>
</p>

---

> **Beyond Default. Turn Sparks into Runnable Solutions.**
>
> Most browser 3D game starters stall on external asset pipelines, mobile touch ergonomics, sound hosting, and deployment glue. `tiny-3d-roguelite` decouples procedural Three.js rendering, synthesized WebAudio, landscape dual-thumb touch controls, wave shop mechanics, and hot-swap EN/ZH i18n into an engine driven by a single declarative `pack.js`.

---

## Live Playable Links

| Target | Notes | Link |
| :--- | :--- | :--- |
| **LAB-05 Portal** | Built-in `Demo-01: Iron Harbor` + `Starter` switcher | [https://another-solution-lab.github.io/tiny-3d-roguelite/](https://another-solution-lab.github.io/tiny-3d-roguelite/) |
| **Starter Template** | Zero images · 3-wave clean loop | [https://another-solution-lab.github.io/tiny-3d-roguelite/?game=starter](https://another-solution-lab.github.io/tiny-3d-roguelite/?game=starter) |
| **Demo-01 Standalone** | Full `Iron Harbor (Saltfall)` EN/ZH build | [https://hjr1391.github.io/saltfall/?lang=en](https://hjr1391.github.io/saltfall/?lang=en) |

---

## Quick Start (Build & Ship in 3 Commands)

```bash
# 1. Run Portal locally
git clone https://github.com/another-solution-lab/tiny-3d-roguelite.git
cd tiny-3d-roguelite && npm install && npm run dev

# 2. Scaffold your own game pack -> preview at http://localhost:5173/?game=cyber-chef
npm run new-game cyber-chef "Cyber Chef Arena"

# 3. Export a standalone single-file HTML bundle (excludes unused demo assets)
GAME=cyber-chef npm run build
```

Drop `dist/index.html` into **Cloudflare Pages / Vercel / itch.io** or push to GitHub using the included `.github/workflows/deploy-pages.yml`. See [`AGENTS.md`](./AGENTS.md) for AI vibe-coding guidelines.

---

## Measured Benchmarks

| Metric | Standard 3D Web Boilerplate | LAB-05 Kit (`tiny-3d-roguelite`) | Measured Output |
| :--- | :--- | :--- | :--- |
| **Solo Starter Bundle** | Multi-asset `.glb` + `.mp3` fetches | `GAME=starter npm run build` -> single `dist/index.html` | `747 KB raw / 198 KB gzip` (`0.61–0.65s` build) |
| **Full Portal Bundle** | External media bundles | `npm run build` (Demo-01 w/ 5 `.webp` + Starter) | `1,216 KB raw / 546 KB gzip` (`0.68s` build) |
| **Controls & I18n** | Desktop-only hardcoded UI | Dual-thumb mobile + ESC Pause + Hot EN/ZH toggle | `0` runtime external assets required |

---

## License & Attribution

MIT License © 2026 [Gary Huang (@hjr1391)](https://github.com/hjr1391) · Demo-01 (*Iron Harbor / Saltfall*) original gameplay showcase credit: **Jingran**.

---

<p align="center">
  <sub><strong>世界不只有一种解法 · Beyond Default. Turn Sparks into Runnable Solutions.</strong></sub><br />
  <sub>An open engineering lab backed by <strong>另一种解 (Another Solution)</strong> · Code IP belongs to respective creators.</sub>
</p>
