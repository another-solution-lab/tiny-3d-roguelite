<p align="center">
  <img src="assets/logo.svg" alt="LAB-05 Tiny 3D Roguelite Logo" width="84" height="84" />
</p>

<p align="center">
  <code>ANOTHER SOLUTION LAB // LAB-05 · BY GARY</code>
</p>

<h1 align="center">Tiny 3D Roguelite · 极简单文件 3D 肉鸽套件</h1>

<p align="center">
  <strong>零外部模型资产 · 单文件 `~747 KB` 直出可玩 · 让任何人 3 分钟改出并上线一套 3D 动作肉鸽。</strong><br />
  <sub>Zero external 3D models · ~747 KB single-file HTML output · Built for anyone & AI agents to reskin and ship a 3D roguelite in minutes.</sub><br />
  <a href="README.md">中文</a> | <a href="README.en.md">English</a>
</p>

---

> **不做概念玩具 · 把人还给灵感。**
>
> 开发网页 3D 小游戏通常被模型资源、音频 CDN、手机触控适配和复杂构建链路卡死。`tiny-3d-roguelite` 把 Three.js 程序化建模、WebAudio 实时合成、横屏双摇杆、商店羁绊与中英双语拆成极简底座——你（或你的 AI）只需编辑一个 `pack.js`，一行命令就能打包出离线双击即玩的单 HTML 游戏。

---

## 在线直玩（Live Playable Links）

| 入口 | 说明 | 直达链接 |
| :--- | :--- | :--- |
| **LAB-05 完整大厅** | 内置 `Demo-01 铁甲零号港` + `Starter 模板` 切换 | [https://another-solution-lab.github.io/tiny-3d-roguelite/](https://another-solution-lab.github.io/tiny-3d-roguelite/) |
| **Starter 极简模板** | 零图片 · 3 波轻肉鸽闭环体验 | [https://another-solution-lab.github.io/tiny-3d-roguelite/?game=starter](https://another-solution-lab.github.io/tiny-3d-roguelite/?game=starter) |
| **Demo-01 独立版** | 完整版《铁甲零号港》英文/中文独立站 | [https://hjr1391.github.io/saltfall/](https://hjr1391.github.io/saltfall/) |
| **国内加速镜像** | 百度云直连节点 | [http://182.61.61.245/saltfall/](http://182.61.61.245/saltfall/) |

---

## 30 秒创建并上线你的游戏（Quick Start）

```bash
# 1. 克隆并启动（同时预览内置 Demo-01 与 Starter 模板）
git clone https://github.com/another-solution-lab/tiny-3d-roguelite.git
cd tiny-3d-roguelite && npm install && npm run dev

# 2. 一行新建你自己的小游戏骨架 -> 打开 ?game=my-roguelite 即刻试玩
npm run new-game my-roguelite "My Arena"

# 3. 单独打包成 1 个极轻单 HTML 文件（不含无关示例资源）
GAME=my-roguelite npm run build
```

将生成的 `dist/index.html` 直接拖入 **Cloudflare Pages / Vercel / itch.io**，或推到 GitHub 启用仓库自带的 `.github/workflows/deploy-pages.yml`，即可自动上线 HTTPS 地址。更多 AI 自动改写规则见 [`AGENTS.md`](./AGENTS.md)。

---

## 核心机制与实测指标（How It Works & Benchmarks）

| 维度 | 传统网页 3D 游戏开发 | LAB-05 本套件解法 | 实测指标 |
| :--- | :--- | :--- | :--- |
| **极简新游构建** | 手写场景/实体/UI 循环 | `npm run new-game` 生成单配置 `pack.js`（自动发现注册） | `747 KB / gzip 198 KB`（`GAME=starter`，构建耗时 `0.61–0.65s`） |
| **旗舰示例全包** | 外部贴图 + `.glb` 模型库 | Three.js 程序化建模 + WebAudio 实时波形合成 | `1,216 KB / gzip 546 KB`（含 5 张漫画 WebP，单 HTML 全内联） |
| **多端与双语** | 桌面键鼠硬编码中文 | 自动适配横屏双拇指摇杆、ESC 暂停、中/英实时热切换 | `0` 运行时依赖 · 离线双击即可游玩 |
| **UI 家族规范** | 杂乱主题色 | Swiss Paper 启动大厅 + Dark Terminal 局内 HUD | 严格对齐 [design-system](https://github.com/another-solution-lab/design-system) |

---

## 内置游戏包结构（Built-in Game Packs）

- **`src/games/iron-harbor/pack.js` (`DEMO-01 · 铁甲零号港`)**：4 位重工机师、6 种武器（焊枪/特斯拉/霰弹/导弹/激光/磁轨）、3 类 Boss、5 幕过场漫画。感谢 Demo-01 原创制作人 **景然 (Jingran)**。
- **`src/games/starter/pack.js` (`TEMPLATE · 克莱因协议`)**：零外部图片、无开场剧情直入战斗、2 位机体 + 3 波闭环，最适合直接复制二次开发。

---

## 许可证与归属（License & Attribution）

MIT License © 2026 [Gary Huang (@hjr1391)](https://github.com/hjr1391) · Demo-01《铁甲零号港》内容与剧情版权归原共创作者 [景然 (Jingran)](https://github.com/hjr1391) 所有。

---

<p align="center">
  <sub><strong>世界不只有一种解法 · Beyond Default. Turn Sparks into Runnable Solutions.</strong></sub><br />
  <sub>An open engineering lab backed by <strong>另一种解 (Another Solution)</strong> · Code IP belongs to respective creators.</sub>
</p>
