# Portfolio qnghi13.cv Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a bilingual (EN default / VI) static portfolio for an AI Engineer intern at https://qnghi13.cv with an interactive 3D "living neural network".

**Architecture:** Astro static site; all content is HTML at build time (i18n routes `/` and `/vi/`, projects as Markdown content collections). One Three.js island on the home page, loaded after first paint, morphs one particle set between shapes as the user scrolls (GSAP ScrollTrigger). Detail pages have no WebGL.

**Tech Stack:** Astro 5 (TypeScript, static output), Tailwind CSS v4 (`@tailwindcss/vite`), Three.js, GSAP + ScrollTrigger, Lenis, `@astrojs/sitemap`, Vitest (unit), Playwright (e2e), Lighthouse CI, Vercel.

**Spec:** `docs/superpowers/specs/2026-12-10-portfolio-design.md`

## Global Constraints

- Default locale `en` at `/` (no prefix); `vi` at `/vi/…`. `<html lang>` matches locale.
- Dark theme only. Font must support Vietnamese diacritics (Be Vietnam Pro, self-hosted via `@fontsource`).
- Email `bin01677952356@gmail.com`; GitHub `https://github.com/qnghi13`; LinkedIn `https://www.linkedin.com/in/ngh%E1%BB%8B-phan-2557a7391/`; CV `/cv.pdf` (same file for EN and VI).
- **No phone number** anywhere in built HTML/JS (`375885651` must not occur in `dist/**/*.{html,js}`).
- Every metric/claim must come from the CV or repo READMEs (values listed in spec §5.3/§5.5). No invented numbers.
- Three.js must not block first paint; `prefers-reduced-motion` → static frame; no WebGL → CSS gradient fallback.
- Targets: Lighthouse mobile Performance ≥ 90, Accessibility ≥ 95 on `/` and `/vi/`.
- YouTube demo is a config value `youtubeDemoId: string | null`; `null` hides the video block.

## Review Focus

1. Narrow phones (360 px) with long Vietnamese text → no horizontal scroll, nothing clipped (test in Task 5).
2. No WebGL / context creation fails → fallback gradient shown, hero text and CTAs intact, no console error (Task 7).
3. `prefers-reduced-motion: reduce` → no auto-rotation/scroll morph, counters show final values immediately (Task 7, Task 8).
4. Deep link `/vi/projects/da-agent` + language switch keeps the same page; unknown slug → 404 page (Task 4, Task 6).
5. `youtubeDemoId = null` → no iframe/thumbnail rendered, no broken request (Task 6).

---

## File Structure

```
astro.config.mjs            i18n, site URL, sitemap, tailwind vite plugin
src/config/site.ts          SITE constants (name, role, links, cvPath, youtubeDemoId)
src/i18n/en.json, vi.json   UI strings (same keys)
src/i18n/index.ts           t(), getLocale(), localizePath(), switchLocalePath()
src/content.config.ts       projects collection schema
src/content/projects/{en,vi}/{da-agent,legal-rag,fall-detection,vietnorm}.md
src/layouts/BaseLayout.astro   <head> SEO/OG/hreflang, fonts, Nav, Footer
src/components/  Nav, LangSwitch, Footer, Hero, MetricStrip, ProjectCard, Projects,
                 Skills, About, Contact, YouTubeFacade, ModelChart, NeuralCanvas.astro
src/pages/index.astro, vi/index.astro, projects/[slug].astro, vi/projects/[slug].astro, 404.astro
src/scripts/three/capabilities.ts  detectTier()
src/scripts/three/shapes.ts        shape generators → Float32Array
src/scripts/three/scene.ts         initNeuralScene()
src/scripts/motion.ts              initMotion(): Lenis, tilt, counters, reveal
public/cv.pdf, favicon.svg, og.png, robots.txt, projects/<slug>/*
tests/unit/*.test.ts, tests/e2e/*.spec.ts
```

---

### Task 1: Scaffold, tooling, site config

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `src/styles/global.css`, `src/config/site.ts`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `public/cv.pdf` (copy of `CV-PhanHoangQuangNghi.pdf`)
- Test: `tests/unit/site.test.ts`

**Interfaces:**
- Produces: `export const SITE: { name: string; shortName: 'QN'; role: string; email: string; github: string; linkedin: string; cvPath: '/cv.pdf'; youtubeDemoId: string | null; url: 'https://qnghi13.cv' }`
- Produces npm scripts: `dev`, `build`, `preview`, `test` (vitest run), `test:e2e` (playwright, webServer = `npm run build && npm run preview` on port 4321), `check` (astro check).

- [ ] **Step 1:** `git init`; `npm create astro@latest . -- --template minimal --typescript strict --no-install`; install `tailwindcss @tailwindcss/vite three gsap lenis @astrojs/sitemap @fontsource/be-vietnam-pro @fontsource/jetbrains-mono` and dev `vitest @playwright/test @types/three`; `npx playwright install chromium`.
- [ ] **Step 2:** `astro.config.mjs`: `site: 'https://qnghi13.cv'`, `i18n: { defaultLocale: 'en', locales: ['en','vi'], routing: { prefixDefaultLocale: false } }`, `integrations: [sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', vi: 'vi' } } })]`, `vite.plugins: [tailwindcss()]`.
- [ ] **Step 3: Write failing test** `tests/unit/site.test.ts`:
```ts
import { SITE } from '../../src/config/site';
test('contact config', () => {
  expect(SITE.email).toBe('bin01677952356@gmail.com');
  expect(SITE.linkedin).toBe('https://www.linkedin.com/in/ngh%E1%BB%8B-phan-2557a7391/');
  expect(SITE.cvPath).toBe('/cv.pdf');
  expect(JSON.stringify(SITE)).not.toMatch(/375885651/);
});
```
- [ ] **Step 4:** `npm test` → FAIL (module not found). Create `src/config/site.ts` with values from Global Constraints, `role: 'AI Engineer Intern'`, `youtubeDemoId: null`. `npm test` → PASS.
- [ ] **Step 5:** `npm run build` → exits 0. Commit `chore: scaffold astro portfolio`.

### Task 2: i18n helpers and strings

**Files:**
- Create: `src/i18n/index.ts`, `src/i18n/en.json`, `src/i18n/vi.json`
- Test: `tests/unit/i18n.test.ts`

**Interfaces:**
- Produces: `type Locale = 'en' | 'vi'`; `t(locale: Locale, key: string): string` (falls back to `en`, then to key); `getLocale(url: URL): Locale`; `localizePath(path: string, locale: Locale): string`; `switchLocalePath(pathname: string, target: Locale): string`.

- [ ] **Step 1: Failing tests**
```ts
expect(getLocale(new URL('https://qnghi13.cv/vi/projects/da-agent'))).toBe('vi');
expect(getLocale(new URL('https://qnghi13.cv/'))).toBe('en');
expect(localizePath('/projects/da-agent', 'vi')).toBe('/vi/projects/da-agent');
expect(localizePath('/', 'en')).toBe('/');
expect(switchLocalePath('/vi/projects/da-agent', 'en')).toBe('/projects/da-agent');
expect(switchLocalePath('/', 'vi')).toBe('/vi/');
expect(Object.keys(vi).sort()).toEqual(Object.keys(en).sort()); // same keys
expect(t('vi', 'missing.key')).toBe('missing.key');
```
- [ ] **Step 2:** Run → FAIL. Implement. Strings cover: nav (projects, skills, about, contact, cv), hero (greeting, tagline "Building LLM agents & RAG systems that work on real-world data.", ctas), metric labels, section titles, project page headings (problem, approach, results, stack, media, links), status badge "In progress"/"Đang phát triển", contact copy, footer, 404. VI is natural translation; tech terms stay English.
- [ ] **Step 3:** Run → PASS. Commit `feat: i18n helpers and strings`.

### Task 3: Project content collection and assets

**Files:**
- Create: `src/content.config.ts`, 8 Markdown files under `src/content/projects/{en,vi}/`, `public/projects/<slug>/…`
- Test: `tests/unit/content.test.ts`

**Interfaces:**
- Produces collection `projects`, entry id `<lang>/<slug>`, data:
  `{ title: string; slug: 'da-agent'|'legal-rag'|'fall-detection'|'vietnorm'; lang: Locale; order: number; featured: boolean; status: 'done'|'in-progress'; summary: string; metrics: {label: string; value: string}[]; tech: string[]; github: string; images: {src: string; alt: string}[]; video: boolean; chart?: {model: string; params: string; latencyMs: number; map50: number; fallRecall: number}[] }`
  Body = Markdown with `## Problem / ## Approach / ## Results` (VI headings translated).

- [ ] **Step 1: Failing test** (parse front-matter with `gray-matter` from the files directly):
  each slug exists in both `en` and `vi`; `metrics`, `tech`, `github`, `order` identical across languages; exactly one `featured: true` (`da-agent`); `vietnorm.status === 'in-progress'` with empty `metrics`; fall-detection `chart` equals
  `[{YOLOv8n,'3.0M',4.6,0.854,0.930},{YOLOv10n,'2.7M',3.4,0.803,0.803},{RT-DETR,'32.8M',17.9,0.805,0.915}]`; every `images[].src` exists under `public/`.
- [ ] **Step 2:** Run → FAIL. Write content from spec §5.5 (metrics exactly: DA-Agent `60% correct`, `9% abstain`, `~$0.002 / q`, `6 s median`, `+36% vs baseline`, `−69% unanswered`, `Gemma 12B ≈ hosted 20B (66% vs 62%)`; Fall `mAP@50 0.854`, `Recall 0.861 (overall)`, `Fall recall 0.930`). Legal RAG has no numeric metrics — use qualitative metrics (`Exact article & clause citations`, `Hybrid search + rerank`, `Ragas-evaluated`). Download images from the public repos (`DA-Agent/docs/images/{chat,review-spec,operations}.png`, `legal-rag-bot/image/{QA,citation}.png` + architecture SVG in `assets/`) into `public/projects/<slug>/`, converted to `.webp`.
- [ ] **Step 3:** Run → PASS. Commit `feat: project content`.

### Task 4: Layout, Nav, language switch, SEO head, 404

**Files:**
- Create: `src/layouts/BaseLayout.astro`, `src/components/{Nav,LangSwitch,Footer}.astro`, `src/pages/404.astro`, `public/robots.txt`, `public/favicon.svg`
- Test: `tests/e2e/layout.spec.ts`

**Interfaces:**
- Consumes: `SITE`, `t`, `getLocale`, `switchLocalePath`.
- Produces: `BaseLayout` props `{ title: string; description: string; ogImage?: string }`; renders `<html lang={locale}>`, canonical, `<link rel="alternate" hreflang="en|vi|x-default">`, OG/Twitter tags (`og.png` default), skip-link, Nav, `<slot/>`, Footer.

- [ ] **Step 1: Failing e2e:** on `/vi/projects/da-agent` (page stub ok until Task 6 — use `/vi/` here and extend in Task 6): `html[lang=vi]`; hreflang `en` href ends `/`; clicking LangSwitch "EN" navigates to `/`; Nav has links with `href` to `#projects`, `#skills`, `#about`, `#contact` and CV link `href="/cv.pdf"` with `download`; `/does-not-exist` returns status 404 and shows 404 heading.
- [ ] **Step 2:** Run `npm run test:e2e -- layout` → FAIL. Implement (temporary minimal `index.astro` / `vi/index.astro` using the layout). Nav: logo "QN.", links, LangSwitch, CV button; sticky, glass background; mobile: hamburger menu (button with `aria-expanded`).
- [ ] **Step 3:** Run → PASS. Commit `feat: base layout, nav, i18n switch`.

### Task 5: Home page sections

**Files:**
- Create: `src/components/{Hero,MetricStrip,ProjectCard,Projects,Skills,About,Contact}.astro`
- Modify: `src/pages/index.astro`, `src/pages/vi/index.astro` (both render one shared `src/components/HomePage.astro` with `locale` prop)
- Test: `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `projects` collection filtered by `lang`, sorted by `order`; `SITE`; `t`.
- Produces: section ids `hero`, `projects`, `skills`, `about`, `contact`; each section has `data-morph="network|cube|graph|point"` (consumed by Task 7); metric numbers rendered as `<span data-count-to="8.9" data-decimals="1">8.9</span>` (final value in HTML; Task 8 animates).

- [ ] **Step 1: Failing e2e** for `/` and `/vi/`:
  h1 contains "Phan Hoàng Quang Nghị"; text "AI Engineer Intern"; MetricStrip shows `8.9`, `+36%`, `$0.002`, `0.854`, `810`; 4 project cards, first is DA-Agent and has class/attr `data-featured`; VietNorm card shows the in-progress badge; Skills shows the 5 CV groups (Programming; LLM & Agents; Backend & Databases; Machine Learning & CV; MLOps & Tools) with their items from the CV; Contact has `mailto:bin01677952356@gmail.com`, GitHub, LinkedIn, `/cv.pdf`; page HTML does not contain `375885651`.
  Review Focus #1: at viewport 360×740 on `/vi/`, `document.documentElement.scrollWidth <= 360`.
- [ ] **Step 2:** Run → FAIL. Implement per spec §5.2/§5.3. Hero right side reserves the canvas slot (`<div id="hero-visual">` containing the CSS gradient fallback, network SVG motif). About: bio from CV "About me", HCMUS Data Science 2023–2027, GPA 8.9/10, TOEIC 810.
- [ ] **Step 3:** Run → PASS. Commit `feat: home page sections`.

### Task 6: Project detail pages, YouTube facade, model chart

**Files:**
- Create: `src/pages/projects/[slug].astro`, `src/pages/vi/projects/[slug].astro` (shared `src/components/ProjectPage.astro`), `src/components/{YouTubeFacade,ModelChart}.astro`
- Test: `tests/e2e/project.spec.ts`

**Interfaces:**
- Consumes: collection entries; `SITE.youtubeDemoId`.
- Produces: `YouTubeFacade` props `{ id: string; title: string }` — renders thumbnail `https://i.ytimg.com/vi/<id>/hqdefault.jpg` + play button; on click replaces with `youtube-nocookie.com/embed/<id>?autoplay=1` iframe. `ModelChart` props `{ rows: chart }` — pure SVG/CSS bars (no chart library), bars for mAP@50 and fall recall, latency as label.

- [ ] **Step 1: Failing e2e:** `/projects/da-agent` and `/vi/projects/da-agent` render title, Problem/Approach/Results headings in their language, all metrics, tech tags, GitHub link `https://github.com/qnghi13/DA-Agent`; screenshots have non-empty `alt`; with `youtubeDemoId = null` no element `[data-youtube]` and no request to `youtube` (Review Focus #5); `/projects/fall-detection` shows 3 chart rows with `0.854`, `0.803`, `0.805`; LangSwitch on `/vi/projects/da-agent` → `/projects/da-agent` (Review Focus #4); `/projects/nope` → 404; no `canvas` element on detail pages.
- [ ] **Step 2:** Unit test for facade visibility logic is covered by e2e; additionally temporarily set id via env `PUBLIC_YT_ID` in a second Playwright project to assert the thumbnail renders and clicking inserts an iframe. (`site.ts`: `youtubeDemoId: import.meta.env.PUBLIC_YT_ID ?? null`.)
- [ ] **Step 3:** Run → FAIL; implement; run → PASS. Commit `feat: project detail pages`.

### Task 7: 3D neural network island

**Files:**
- Create: `src/scripts/three/{capabilities,shapes,scene}.ts`, `src/components/NeuralCanvas.astro`
- Modify: `src/components/HomePage.astro` (mount NeuralCanvas)
- Test: `tests/unit/shapes.test.ts`, `tests/unit/capabilities.test.ts`, `tests/e2e/three.spec.ts`

**Interfaces:**
- Produces:
  - `type Tier = 'off' | 'static' | 'low' | 'high'`
  - `detectTier(env: { webgl: boolean; reducedMotion: boolean; isMobile: boolean; cores: number }): Tier` — `!webgl → 'off'`; `reducedMotion → 'static'`; `isMobile || cores <= 4 → 'low'`; else `'high'`.
  - `particleCount(tier: Tier): number` — high 5000, low 1800, static 1800, off 0.
  - `generateNetwork(n: number, seed: number): { positions: Float32Array; edges: Uint32Array }` (layered: 5 layers along x, nodes in each layer on a disc; edges connect a node to its 3 nearest nodes in the next layer).
  - `generateCube(n, seed)`, `generateGraph(n, seed)`, `generatePoint(n, seed)` → `Float32Array` of length `n*3`.
  - `initNeuralScene(canvas: HTMLCanvasElement, tier: Tier): { setMorph(index: number, t: number): void; setPointer(x: number, y: number): void; dispose(): void }` — one `THREE.Points` with custom ShaderMaterial; attributes `aFrom`, `aTo`; uniform `uProgress`; `LineSegments` for edges (high tier only), pulses as a uniform `uTime`-driven brightness along edge param. Pauses on `visibilitychange`. Throws-safe: returns `null` if renderer creation fails.

- [ ] **Step 1: Failing unit tests:** `detectTier` table for the four rules; each generator returns length `n*3`, all finite, bounded within `[-3,3]`, deterministic for same seed; `generateNetwork(500,1).edges.length % 2 === 0` and every index `< 500`.
- [ ] **Step 2:** Run → FAIL; implement `capabilities.ts`, `shapes.ts`; run → PASS.
- [ ] **Step 3: Failing e2e:** on `/` after load, `canvas#neural` exists and hero h1 was visible before the canvas script loaded (assert the Three chunk is requested only after `load`: record request order via `page.on('request')`); with `page.emulateMedia({ reducedMotion: 'reduce' })` the canvas renders once and `uProgress`-driven morph is disabled (expose `window.__neural.tier === 'static'`); Review Focus #2: launch context with `--disable-webgl` / override `HTMLCanvasElement.prototype.getContext` to return null → no canvas, `#hero-visual` fallback visible, no `pageerror`.
- [ ] **Step 4:** Implement `NeuralCanvas.astro` (inline script: detect tier, `requestIdleCallback` → dynamic `import('../scripts/three/scene')`); fixed full-viewport canvas behind content, opacity 1 in hero, 0.35 after; ScrollTrigger on each `[data-morph]` section calls `setMorph(i, progress)`; pointer parallax + near-cursor glow via `setPointer`.
- [ ] **Step 5:** Run → PASS; manual check in browser at desktop and DevTools mobile emulation (smooth ≥ 50 fps on high tier). Commit `feat: 3d neural network`.

### Task 8: Motion polish

**Files:**
- Create: `src/scripts/motion.ts`
- Modify: `src/components/HomePage.astro`, `src/components/ProjectCard.astro`
- Test: `tests/e2e/motion.spec.ts`

**Interfaces:**
- Produces: `initMotion(opts: { reducedMotion: boolean }): void` — Lenis smooth scroll (skipped when reduced motion or touch device), section reveal (fade/translate), counters from 0 to `data-count-to`, card tilt (max 10°, glow follows pointer, pointer devices only).

- [ ] **Step 1: Failing e2e:** after scrolling to metrics, `[data-count-to="8.9"]` text is `8.9` within 2 s; with reduced motion the text is `8.9` immediately and cards have no `transform` on hover (Review Focus #3); hovering the DA-Agent card on desktop sets a non-`none` transform.
- [ ] **Step 2:** Run → FAIL; implement; run → PASS. Commit `feat: motion polish`.

### Task 9: SEO assets, performance gate

**Files:**
- Create: `public/og.png` (1200×630, dark, name + role + network motif — render from `scripts/og.html` via Playwright screenshot), `scripts/og.html`, `lighthouserc.json`
- Test: `tests/e2e/seo.spec.ts`, Lighthouse CI

- [ ] **Step 1: Failing e2e:** `/` has `meta[property="og:image"]` absolute `https://qnghi13.cv/og.png`, title and description non-empty and different between `/` and `/vi/`; `/sitemap-index.xml` responds 200; `/robots.txt` references sitemap; built `dist/**/*.{html,js}` contain no `375885651` (Node fs scan inside the spec).
- [ ] **Step 2:** Run → FAIL; implement; run → PASS.
- [ ] **Step 3:** `npx @lhci/cli autorun` with `lighthouserc.json` (urls `/`, `/vi/`, preset mobile, assertions performance ≥ 0.9, accessibility ≥ 0.95). Fix until it passes (typical levers: font subsetting/preload, image sizes, deferring Three chunk). Commit `feat: seo assets and perf gate`.

### Task 10: Deploy and domain

- [ ] **Step 1:** Ask Nghị before any outward action: create a GitHub repo (`qnghi13/portfolio`) and push, **or** deploy with `npx vercel` from local. Wait for his choice and login.
- [ ] **Step 2:** Deploy to Vercel (framework preset Astro, build `npm run build`, output `dist`). Verify the `*.vercel.app` URL loads `/`, `/vi/`, a project page, and `/cv.pdf`.
- [ ] **Step 3:** In Vercel → Domains add `qnghi13.cv` and `www.qnghi13.cv`; give Nghị the exact DNS records Vercel shows (expected: apex A record, `www` CNAME) and the instruction to remove the existing redirect at the .cv registrar.
- [ ] **Step 4:** After DNS propagates, verify `https://qnghi13.cv` serves the site with a valid certificate and `www` redirects to apex. Re-run Lighthouse against production.
