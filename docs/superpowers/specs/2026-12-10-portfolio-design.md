# Portfolio qnghi13.cv — Design

Date: 2026-12-10 · Owner: Phan Hoàng Quang Nghị

## 1. Intent

A personal portfolio at **https://qnghi13.cv** whose single job is to make recruiters
(HR + technical leads hiring **AI Engineer interns**) want to contact Nghị.
Recruiters skim for 30 s – 2 min, often on a phone. Within the first screen they must
see: who he is, that he is an AI Engineer (LLM agents, RAG, CV), proof (numbers), and
how to contact / get the CV.

The site must also *feel* premium — a 3D, award-style look — because it doubles as a
signal of craft. 3D is the hook, never a blocker to content.

## 2. Goals / Non-goals / Anti-goals

**Goals**
- Hero with an interactive 3D "living neural network" tied to his specialty.
- Projects with concrete metrics; DA-Agent as the flagship.
- Bilingual EN (default) / VI with separate URLs.
- Fast: content readable before 3D loads; Lighthouse Performance ≥ 90 on mobile,
  Accessibility ≥ 95.
- Easy to update: projects are Markdown files.

**Non-goals**
- Blog, CMS, contact form backend, analytics dashboards, dark/light toggle (dark only).

**Anti-goals** (failure even if it "works")
- 3D that delays or hides the name/title/CTA, or janks on a mid-range phone.
- Claims not backed by the CV or repo READMEs (no invented metrics).
- Phone number shown on the public page (it stays only inside the CV PDF).

## 3. Constraints
- Domain `qnghi13.cv` (registrar shows a redirect configured now; expires 2027-12-10).
- Hosting: Vercel free tier; DNS records changed by Nghị at the .cv registrar.
- Content source of truth: `CV-PhanHoangQuangNghi.pdf` + READMEs of
  github.com/qnghi13/{DA-Agent, legal-rag-bot, Fall-Detection-System, VietNorm}.
- Respect `prefers-reduced-motion`; no WebGL → static fallback image/gradient.

## 4. Approaches considered
| | Approach | Trade-off | |
|---|---|---|---|
| **A** | **Astro + Three.js (island) + GSAP** | Static HTML = instant content; built-in i18n routing; Markdown content collections; 3D loads lazily | **Chosen** by Nghị |
| B | Next.js + React Three Fiber | Biggest ecosystem, but heavier JS & more complexity than a portfolio needs | Rejected |
| C | Plain HTML + Three.js | Simplest, but i18n and per-project pages are manual, harder to maintain | Rejected |

## 5. Decided design

### 5.1 Stack
- Astro (latest stable), TypeScript, Tailwind CSS.
- Three.js (vanilla, inside one Astro island, `client:visible`/idle), custom shaders for particles.
- GSAP + ScrollTrigger for scroll choreography; Lenis for smooth scroll.
- Astro i18n routing: `/` (EN), `/vi/` (VI). Language switch keeps the current page.
- Deploy: Vercel (static output).

### 5.2 Visual language
- Dark background (near-black navy), neon accent cyan → violet gradient, white text.
- Font: a modern geometric sans with full Vietnamese diacritic support
  (e.g. "Be Vietnam Pro" or "Inter"), plus a mono font for metrics/code tags.
- Subtle grain/noise, glassmorphism cards, glowing borders on hover.

### 5.3 Page structure (home, single long scroll)
1. **Nav** — logo "QN.", links: Projects · Skills · About · Contact, EN/VI switch, CV button.
2. **Hero** — "Phan Hoàng Quang Nghị", role "AI Engineer Intern", one-liner
   "Building LLM agents & RAG systems that work on real-world data."
   CTAs: View projects · Download CV · GitHub. Right/background: 3D neural network.
3. **Metric strip** — GPA 8.9/10 · +36% correct vs. one-shot baseline · ~$0.002 / question ·
   mAP@50 0.854 · TOEIC 810. Numbers count up on enter.
4. **Projects** — 3D tilt cards (mouse-tilt, glow). DA-Agent large; others standard.
   Each card: title, one-line problem, 2–3 key metrics, tech tags, links (Detail · GitHub).
5. **Skills** — groups from CV (Programming, LLM & Agents, Backend & DB, ML & CV,
   MLOps & Tools) shown as glowing nodes connected like a small graph.
6. **About / Education** — short bio, HCMUS Data Science 2023–2027, GPA, TOEIC.
7. **Contact** — email, GitHub, Download CV. Big closing line; particles converge to a point.
8. **Footer** — © year, "Built with Astro & Three.js".

### 5.4 3D concept: "Living neural network"
- Hero: a layered 3D network of nodes (instanced points) + connecting lines; light pulses
  travel along edges (signals through model layers). Slow auto-rotate; mouse parallax rotates
  it; nodes near cursor brighten.
- Scroll: the same particle set morphs between target shapes per section
  (network → data cube near Projects → loose graph near Skills → single point/glow near Contact),
  driven by ScrollTrigger. The canvas is fixed behind content with reduced opacity
  after the hero so text stays readable.
- Performance tiers: desktop full (~4–6k particles); mobile/low-end reduced count and no
  post-processing; `prefers-reduced-motion` → static frame; no WebGL → CSS gradient fallback.
  Canvas pauses when tab hidden.
- *(Builder's call, settled)* The full 3D scene lives on the **home page only**, as one island.
  Project detail pages use a lightweight CSS/SVG gradient + static network motif — no
  persistent canvas across navigations.
- *(Builder's call, settled)* Three.js is loaded **after** first paint (on idle / hero visible),
  never blocking HTML/CSS. The Lighthouse ≥ 90 mobile target is measured with this deferred
  loading in place; on mobile the reduced tier loads after idle.

### 5.5 Project detail pages (`/projects/<slug>`, `/vi/projects/<slug>`)
Sections: Problem · Approach/architecture · Results (metrics) · Tech stack · Media · Links.
Content per project (only from CV/README):
- **DA-Agent** (flagship): messy CSV/Excel/SQLite → reviewed typed dataset → answers in EN/VI
  with sandboxed SQL. 60% correct / 9% abstain on 150 held-out questions, ~$0.002 & 6 s median;
  +36% correct & −69% unanswered vs one-shot text-to-SQL; Gemma 12B on vLLM (RTX 5090) matches
  hosted 20B (66% vs 62%). Reliability: Postgres checkpoints, budgets, circuit breaker,
  record/replay, code-checked answers, OpenTelemetry, Prometheus SLOs.
  Media: demo video as a **YouTube embed** (lightweight facade: thumbnail + play button,
  iframe loads on click); URL is one config value — Nghị will upload and send it; until then
  the video block is hidden. Screenshots from repo `docs/images/` (chat, review-spec, operations).
- **Legal RAG Assistant**: Vietnamese labor law chatbot citing exact article/clause; crawl &
  split by article/clause; hybrid ChromaDB + BM25 + reranker; Neo4j law-relation graph;
  query rewriting, chat memory; Ragas eval. Media: QA.png, citation.png, architecture SVG.
- **Real-time Fall Detection**: compared YOLOv8n / YOLOv10n / RT-DETR; chose YOLOv8n
  (mAP@50 0.854); integrated into Python backend for real-time video.
  Small bar chart comparing the three models, figures from the GitHub profile README table:
  YOLOv8n 3.0M params / 4.6 ms / mAP@50 0.854 · YOLOv10n 2.7M / 3.4 ms / 0.803 ·
  RT-DETR 32.8M / 17.9 ms / 0.805. Recall shown with its label: **overall recall 0.861**
  and **fall-class recall 0.930** (YOLOv8n); chart can include fall recall for all three
  (0.930 / 0.803 / 0.915).
- **VietNorm** (badge "In progress"): normalising Vietnamese social-media text; comparing
  BARTpho/ViT5 vs QLoRA-tuned Qwen2.5. No result numbers until README publishes them.
Assets are copied from the public repos into `public/projects/<slug>/`.

### 5.6 Content & i18n
- All UI strings in `src/i18n/{en,vi}.json`; projects as `src/content/projects/{en,vi}/<slug>.md`.
- EN copy derived from CV; VI is a natural translation (not literal), technical terms kept in English.
- CV served at `/cv.pdf` (copy of the provided English PDF), used by **both** EN and VI pages
  (no Vietnamese CV exists).
- LinkedIn: https://www.linkedin.com/in/ngh%E1%BB%8B-phan-2557a7391/ (shown in Nav/Hero socials
  and Contact; config value).
- Contact email: `bin01677952356@gmail.com` (one config value, easy to swap later).
  **No phone number on the site.**

### 5.7 SEO & sharing
- Per-page title/description, `hreflang` EN/VI, sitemap, robots.txt.
- Open Graph image (1200×630, dark, name + role + network motif) for LinkedIn/Messenger previews.
- Favicon "QN".

### 5.8 Deployment
- Vercel project from local repo (git init the folder) or Vercel CLI.
- DNS at registrar: apex `qnghi13.cv` A record → Vercel; `www` CNAME → `cname.vercel-dns.com`;
  remove the existing redirect. Exact values taken from Vercel's domain screen at deploy time.

## 6. Left to the builder
- Exact colors, font pairing, shader details, particle counts, animation timings.
- Component breakdown and file layout within Astro conventions.
- Wording polish of the copy, as long as every claim traces to CV/README.
- Choice of Lenis vs native smooth scroll if Lenis hurts mobile feel.
