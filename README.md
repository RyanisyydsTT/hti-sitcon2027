# What’s Your Hacker Type? 你是哪種 Hacker？

**16 personalities. Infinite things to build.** · 16 種人格，無限種創作可能。

An MBTI-inspired personality quiz for the **Hack Club booth at SITCON 2027** (Taiwan). Visitors scan a QR code, answer 15 quick scenarios (about 2 minutes), meet their hacker type (each with a Hack Club Orpheus or Heidi mascot), share a generated character card, and show the result to booth staff for a SITCON scavenger hunt (大地遊戲) puzzle piece.

> Just for fun: the Hacker Type Indicator (HTI) is not a scientifically validated psychological assessment, and no type is better than another.

- Traditional Chinese (zh-TW) by default, English one tap away
- No sign-up, no personal data, no backend required, no paid or AI APIs
- Fully static Next.js export: works offline after the first visit (service worker)
- Share cards rendered on the device: Instagram Story 1080×1920 and post 1080×1080 PNG
- Light and dark mode, keyboard navigation, screen-reader labels, reduced-motion support
- Optional booth display (`/booth/`) with opt-in anonymous stats

## Quick start

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # static export to out/ (+ generates out/sw.js)
npm run preview        # serve out/ on http://localhost:3000
npm test               # scoring + content tests (all 32,768 answer combinations)
npm run e2e            # Playwright end-to-end test against out/ (run build first)
```

Requires Node 22+ (tests use Node's built-in TypeScript stripping). `npm run e2e` and `npm run og` need Playwright's Chromium (`npx playwright install chromium`).

| Script | What it does |
|---|---|
| `npm run build` | `next build` (static export) → `scripts/gen-sw.mjs` writes a precaching service worker |
| `npm run og` | Renders the 17 Open Graph images (`public/og/*.png`, under 200 KB each) and PWA icons from the built site. Re-run after changing types or card design, then build again |
| `npm run fonts` | Re-subsets the two typefaces to the characters used in `src/`. **Re-run whenever Chinese copy changes** (needs `pip install fonttools brotli`) |
| `python3 scripts/letters.py` · `lockup.py` | Redraw the outlined letters and the headline as SVG paths (`src/lib/letters.ts`, `src/lib/lockup.ts`). Only needed for new big letters or a new headline |
| `npm run glyphs` | Re-extracts the Hack Club icons the app uses into `src/lib/glyphs.ts`. Re-run after using a new icon name |

## Project structure

```
src/
  app/
    page.tsx, Landing.tsx        Landing page
    quiz/Quiz.tsx                One-question-at-a-time quiz (localStorage progress, keyboard 1/2/←)
    result/[code]/ResultView.tsx Result: reveal animation, staff panel, scores, share studio, profile
    types/Gallery.tsx            All 16 types (filterable by letter)
    types/[code]/TypeDetail.tsx  Per-type detail page
    booth/Booth.tsx              Fullscreen booth display (QR, live distribution)
    og-render/                   Build helper used by scripts/gen-og.mjs
    manifest.ts, sitemap.ts, robots.ts
  components/                    Header, Footer, Critter, Icon, DimensionBars, TypeProfile, ShareStudio, TallyConsent, Providers (locale + theme)
                                 HeroCard (the big 3D card), FoilCard (small cards), Outlined + Lockup (outlined lettering), Phrases (line breaks), Edge (the colour behind the phone's status bar and toolbar)
                                 Kit (Hack Club's drawing of parts: the background of every page, and the window above the questions), Assemble (the fifteen parts lining up at the end)
  lib/
    hti.ts                       Dimensions, the 15 questions, scoring, share-param encoding
    types.ts                     The 16 personalities + Hack Club resources (bilingual)
    strings.ts                   UI copy (zh / en)
    mascots.ts                   Type code → official mascot image
    card.ts                      Canvas renderer for share cards and OG images
    foil.ts                      WebGL2 foil card: geometry, light and rainbow
    card-live.ts, foil-stage.ts  Drives the big card (drag, flip, tilt) and all small cards on a page
    look.ts                      Page colours from a type's accent colour
    kit.json, camera.ts          The fifteen parts of the drawing (generated), and the camera that travels between them
    storage.ts                   localStorage helpers
    glyphs.ts                    Generated Hack Club icon subset
scripts/                         gen-sw, gen-og, serve, subset-font, extract-glyphs, make-kit (traces public/stickers/background.webp into public/kit*.svg and src/lib/kit.json; needs Python with numpy, scipy, Pillow and vtracer), lockup / hacker / swaps (the headline and what the letters of "Hacker" turn into, sources in art-src/swaps)
stats-worker/                    Optional Cloudflare Worker + D1 for booth stats
tests/                           scoring.test.ts (node:test), e2e.mjs (Playwright)
```

## Scoring algorithm (HTI)

Four dimensions, always in this order:

| # | Dimension | Pole A | Pole B | Questions |
|---|---|---|---|---|
| 1 | Motivation 動機 | **B** Builder 建造 | **E** Explorer 探索 | q1, q5, **q9\***, q13 |
| 2 | Thinking 思考 | **L** Logical 邏輯 | **C** Creative 創意 | q2, q6, **q10\***, q14 |
| 3 | Collaboration 協作 | **I** Independent 獨立 | **S** Social 社交 | q3, **q7\***, q11, q15 |
| 4 | Workflow 節奏 | **P** Planner 規劃 | **H** Hacker 即興 | q4, q8, q12 |

\* anchor (tie-breaker) question

- Each question has two options; each option belongs to one pole of the question's dimension (one point).
- Questions are interleaved (Motivation, Thinking, Collaboration, Workflow, …) so consecutive questions never test the same dimension. Which pole is listed first is mixed per question, so "always tap the top answer" does not map to one type.
- **Per dimension:** the pole with more points wins the letter.
- **Ties** can only happen in the 4-question dimensions (2–2). The dimension's **anchor question** decides the tie (q9, q10, q7). Workflow has 3 questions and cannot tie.
- **Percentages** shown on results and cards: `round(poleA / answered × 100)` per dimension, shown from the winning pole's side (so a tie shows 50%).
- The design is symmetric: each of the 16 types is produced by exactly 2,048 of the 32,768 possible answer sets (checked in `tests/scoring.test.ts`).
- Scoring runs entirely in the browser (`score()` in `src/lib/hti.ts`) and is deterministic: same answers, same result.

**Share links never contain answers.** A result URL looks like `/result/BLSH/?s=75-75-25-33`: the type code plus the four per-dimension percentages (aggregates only). The page rejects `s` values that contradict the letters.

## The 16 personalities

| No. | Code | English | 繁體中文 | Tagline | Accent |
|---|---|---|---|---|---|
| 1 | `BLIP` | The Architect | 系統架構師 | Measure twice, ship once. | `#338eda` |
| 2 | `BLIH` | The Tinkerer | 深夜修補匠 | If it’s broken, I’m already holding a screwdriver. | `#ff8c37` |
| 3 | `BLSP` | The Captain | 專案艦長 | Everyone gets a role. Everyone ships. | `#4f5bd5` |
| 4 | `BLSH` | The Hackathon Hero | 黑客松戰神 | 36 hours, 4 friends, 1 wild demo. | `#ec3750` |
| 5 | `BCIP` | The Craftsperson | 細節職人 | Every pixel has a reason. | `#22b98d` |
| 6 | `BCIH` | The Mad Inventor | 瘋狂發明家 | What if… it also shot confetti? | `#a633d6` |
| 7 | `BCSP` | The Game Director | 遊戲總監 | Big worlds need a good map — and a great crew. | `#f1c40f` |
| 8 | `BCSH` | The Party Starter | 揪團發起人 | Let’s build something silly together — right now. | `#ff5fa2` |
| 9 | `ELIP` | The Cartographer | 知識地圖師 | Every rabbit hole deserves a map. | `#0f9e9a` |
| 10 | `ELIH` | The Detective | 除錯偵探 | There’s always a clue. I’ll find it. | `#3fb2d6` |
| 11 | `ELSP` | The Mentor | 社群導師 | We level up faster together. | `#2e9e5b` |
| 12 | `ELSH` | The Pathfinder | 開路先鋒 | Found a new tool. Tried it. Told everyone. | `#c2672e` |
| 13 | `ECIP` | The Worldbuilder | 世界觀設計師 | I’m not making a game. I’m making a universe. | `#3b4bb0` |
| 14 | `ECIH` | The Glitch Artist | 故障藝術家 | Happy accidents are my favorite feature. | `#d63fd0` |
| 15 | `ECSP` | The Curator | 策展人 | Great ideas deserve a great stage. | `#a23b72` |
| 16 | `ECSH` | The Wildcard | 鬼點子王 | No idea is too weird to try with friends. | `#8fbf1f` |

Each type has a description, strengths, challenges, three project ideas and three Hack Club resources (`src/lib/types.ts`), in both languages.

**Mascots** are Hack Club's own characters, Orpheus the dinosaur and Heidi the raccoon, using official Hack Club artwork (mostly from the MIT-licensed sticker catalogue `hackclub/stickers-v3`, plus Summer of Making, hackclub.com and Waypoint). Each type gets the image that best fits its description. The files live in `public/mascots/CODE.webp`, trimmed, resized to 600×600 and centred; `src/lib/mascots.ts` maps a type code to its file, and both the pages and the canvas share cards use them. Sources for every image are in [`public/mascots/CREDITS.md`](public/mascots/CREDITS.md). To swap one, replace its WebP.

**Cards** are real 3D objects drawn with WebGL2 (`src/lib/foil.ts`). `public/cards/` has, per type and language, the printed face (`BLIP-zh.webp`), a map of where the foil and gloss are (`BLIP-zh-map.webp`), smaller versions of both (`-s`) and the groove directions (`BLIP.bin`). Without WebGL the flat picture is shown instead. The words on a card are part of its picture, so a changed name or tagline needs a new card picture.

## Sharing

The share studio (`src/components/ShareStudio.tsx` + `src/lib/card.ts`) draws collectible cards on a canvas (no DOM screenshots). It waits for fonts with `document.fonts.load`, then draws the foil card, the Hack Club flag, a QR code (drawn module by module) and the dimension bars, so exports always contain the right fonts and art, even offline.

- **Share My Result** uses the Web Share API with the PNG when `navigator.canShare({ files })` is true (most mobile browsers). Otherwise a phone shows the picture full screen to press and hold, and a computer downloads it and says so; it never claims to post anywhere.
- **Download** does the same in the browsers inside LINE, Instagram and other apps, because they drop downloads.
- **Copy result link**, **Copy caption** (caption follows the requested template, localized).

## Language

`zh` (Traditional Chinese, Taiwan) is the default; the choice is remembered in localStorage. Copy uses Taiwanese terms (程式, 專案, 軟體, 資料, 網路, 影片, 社群, 黑客松, 大地遊戲), and a test fails if common Mainland terms (项目/視頻/軟件/信息/默認/網絡/用戶…) appear. Type names, four-letter codes and the English headline are identical in both languages.

## Offline support

`scripts/gen-sw.mjs` runs after `next build` and writes `out/sw.js`, which precaches every exported page, the JS/CSS, fonts, mascots and stickers (about 7 MB uncompressed, mostly card pictures; the largest card files and the English foil maps are left out, so offline cards in English are flat). Once a visitor has loaded the site, the quiz, result pages and card generation work with no connection.

The download starts when the page itself has loaded, four files at a time. Every file is checked against its SHA-256, so a copy never mixes two versions. If a file is missing or different (a deploy that is still under way), nothing is installed and the next visit tries again. After a deploy a returning visitor sees the old version once more while the new one is being downloaded. The cache of the version before stays until the next deploy, because a tab that was open during the update still needs its scripts.

## Booth display mode (optional)

Open `/booth/` on the booth TV (there's a **Fullscreen** button). It always shows a large QR code to the quiz and the 16 characters, and switches language every 20 seconds.

For live stats (participants, distribution, most common type), deploy the tiny worker in `stats-worker/`:

```bash
cd stats-worker
npx wrangler d1 create hacker-type-stats          # paste the id into wrangler.toml
npx wrangler d1 execute hacker-type-stats --remote --file=schema.sql
# set ALLOWED_ORIGINS in wrangler.toml to your site's origin(s)
npx wrangler deploy
```

Then build the site with `NEXT_PUBLIC_STATS_URL=https://hacker-type-stats.<you>.workers.dev`.

**Privacy:** nothing is sent unless the visitor taps "Yes, count me anonymously" on their result page. Only the four-letter code is sent; the worker stores 16 counters and nothing else (no answers, IPs, cookies or timestamps). Without `NEXT_PUBLIC_STATS_URL`, the consent box is hidden and no request is ever made.

## Deployment

It's a static site: build command `npm run build`, output directory `out`.

| Env var | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | **Set this in production**, e.g. `https://hackertype.example.org`. Used for canonical/OG URLs, the sitemap and `og-render`. Share links and card QR codes use the live origin at runtime. |
| `NEXT_PUBLIC_STATS_URL` | Optional booth stats worker URL. |
| `NEXT_PUBLIC_BASE_PATH` | Sub-path when not served from a domain root (GitHub Pages project sites). Set automatically by the workflow. Test locally with `NEXT_PUBLIC_BASE_PATH=/x npm run build`, then `NEXT_PUBLIC_BASE_PATH=/x npm run e2e`. |

- **GitHub Pages (set up):** `.github/workflows/deploy.yml` tests, builds and deploys on every push to `main` (or run it by hand under Actions). It reads the Pages URL and sub-path (e.g. `/hti-sitcon2027`) from `actions/configure-pages` and passes them as `NEXT_PUBLIC_BASE_PATH` / `NEXT_PUBLIC_SITE_URL`, so all assets, links, the service worker and share QR codes work under the sub-path. Repo settings → Pages → Source must be **GitHub Actions**. Optional: add `NEXT_PUBLIC_STATS_URL` as a repository *variable* for booth stats. With a custom domain, the base path becomes empty automatically.
- **Cloudflare Pages:** framework preset "None", build command `npm run build`, output `out`, Node 22+. `public/_headers` sets caching (`sw.js` is never cached).
- **Vercel:** import the repo; `output: 'export'` is detected. `vercel.json` sets the same headers.
- **Anything else** (GitHub Pages, Nginx, S3): upload `out/`. Serve with trailing-slash URLs (`/types/BLIP/index.html`).

Before the event: set `NEXT_PUBLIC_SITE_URL`, run `npm run build && npm run og && npm run build` (so the OG images point at the real domain), print the QR for that URL, and open the site once on the booth devices so they're cached offline.

## Accessibility

Semantic headings and landmarks, a skip link, visible focus rings, 44px+ touch targets, `aria-pressed` on answer and toggle buttons, a live region announcing question numbers, focus moved to each new question, labelled progress bar, alt text on generated cards, a hidden data table for the booth chart, and `prefers-reduced-motion` (animations and the reveal are skipped).

## Asset licensing

| Asset | Source | License / terms |
|---|---|---|
| Code, copy | This repo | MIT (see `LICENSE`) |
| Orpheus & Heidi mascot images (`public/mascots/`) | Hack Club and its artists | See `public/mascots/CREDITS.md` |
| Hack Club flag, logo, rounded icon (`public/brand/`) | [hackclub.com/brand](https://hackclub.com/brand/) | © Hack Club, used per the brand guidelines for a Hack Club community event. Not covered by MIT |
| Stickers, creature and sketch background (`public/stickers/`, traced in `public/kit*.svg`) | hackclub.com | © Hack Club and the artists. Hack Club community use only |
| Noto Sans TC (`fonts-src/`, subset in `public/fonts/noto-*.woff2`) | [notofonts/noto-cjk](https://github.com/notofonts/noto-cjk) | SIL Open Font License 1.1 |
| Dela Gothic One (`fonts-src/`, subset in `public/fonts/dela.woff2`) | [syakuzen/DelaGothic](https://github.com/syakuzen/DelaGothic) | SIL Open Font License 1.1. Changed: 揪 and 哪 added from the font's own parts, the gaps in 麼 opened up |
| Card pictures (`public/cards/`) | Made for this site from the mascot images | Mascot art: see `public/mascots/CREDITS.md` |
| Phantom Sans (`public/fonts/PhantomSans-*`, not used by the pages any more) | Hack Club's brand typeface | Licensed to Hack Club; fine for Hack Club projects. If you fork this outside Hack Club, swap it for an open font |
| jf open 粉圓 (`fonts-src/`, subset in `public/fonts/huninn-subset.woff2`, not used by the pages any more) | [justfont/open-huninn-font](https://github.com/justfont/open-huninn-font) | SIL Open Font License 1.1 |
| Icons (`src/lib/glyphs.ts`) | [@hackclub/icons](https://github.com/hackclub/icons) | MIT |
| QR codes | [qrcode](https://github.com/soldair/node-qrcode) | MIT |

## Credits

Built by Hack Clubbers and **APJHIRC** for SITCON 2027. Have fun, and go build something!
