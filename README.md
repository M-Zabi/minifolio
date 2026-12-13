# Minifolio

The portfolio and digital résumé of Zabi, a full-stack software engineer: an editorial site built with Next.js 16, React 19, Tailwind CSS 4, Motion and shadcn/ui (Nova style).

Set in **Petrona** (display) and **Reddit Sans** (text), self-hosted at build time through `next/font`.

## Getting started

The project uses Yarn 4 (pinned in `package.json`; run `corepack enable` once to get it).

```bash
yarn install
yarn dev        # http://localhost:3000
yarn build      # production build (all routes are statically prerendered)
yarn lint
yarn typecheck
```

Set `NEXT_PUBLIC_BASE_URL` (for example `https://zabicode.com`) in production so canonical URLs, the sitemap, JSON-LD and the printed résumé footer use your domain. It is read at build time.

## Deploy (Cloudflare Workers)

Deployed with the [OpenNext Cloudflare adapter](https://opennext.js.org/cloudflare). Config lives in `wrangler.jsonc` and `open-next.config.ts`; every page is prerendered, so they are served from the Worker's static assets with no R2 or KV needed.

- **Automatic (recommended):** connect the GitHub repo in Cloudflare (Workers & Pages → Import a repository). Build command `npx opennextjs-cloudflare build`, deploy command `npx opennextjs-cloudflare deploy`, build variable `NEXT_PUBLIC_BASE_URL=https://zabicode.com`. The Worker name must be `minifolio`, matching `wrangler.jsonc`.
- **Manual:** `yarn deploy` (needs `npx wrangler login` once). OpenNext is not fully supported on Windows; use WSL or the automatic builds.
- **Local check:** `yarn preview` builds the Worker and serves it with Wrangler.

## Where to edit content

| What | File |
| --- | --- |
| Name, email, location, socials, availability, "Now", player-card achievements | `lib/site.ts` |
| Résumé: experience, projects, skills, education | `lib/resume.ts` (entries marked `// sample` are placeholders) |
| Projects: one JSON file each (brief, architecture, decisions, risks and safeguards, phases, lessons, skills, cover colours) | `content/works/*.json` (checked at build time) |
| The intro tile emblem: gold Eye of Horus (light) and ember eye (dark) | `components/home/horus-eye.tsx`, `components/home/ember-eye.tsx` |
| The hieroglyph wall behind the intro tile on hover | `public/hieroglyphs.svg` (outlines from Noto Sans Egyptian Hieroglyphs, SIL OFL 1.1; licence in `public/hieroglyphs-OFL.txt`) |
| 404 memes, one at random | `lib/memes.ts` |
| Blog posts | `content/blog/*.md` (front matter: `title`, `date`, `excerpt`, optional `series` and `part`) |
| Tech stack groups, and the story behind each tool | `lib/stack.ts`, `lib/tech.ts` |
| Navigation (header, footer, command menu, terminal) | `lib/nav.ts` |
| Contact form endpoint (Formspree) | `site.contactFormEndpoint` in `lib/site.ts` |

## Routes

- `/` 12-column bento: intro, player card (level, XP, live presence, achievements, 3D avatar), analog local time, globe with a visitor → Bengaluru arc, selected work, career, music player with waveform, résumé, stack, latest writing, contact, appearance
- `/resume` printable résumé (A4 and Letter) with a contents rail, JSON-LD and **Download PDF** via the print dialog
- `/resume.json` the same résumé in [JSON Resume](https://jsonresume.org/schema) format
- `/works` and `/works/[slug]`: every project gets a page with the brief, an architecture flow, key decisions, "Built with care" (risks and safeguards), the stack as tech chips, delivery phases and what it taught me. Projects without screenshots get a drawn cover in their accent colour (`components/works/work-cover.tsx`). Old `/case-studies` links redirect to `/works`
- `/developer`, `/designer`, `/contact`
- `/about` the engineer-at-heart story: formation tiles (physics & chemistry, electronics & communication, speaking & writing) with live figures, milestones, principles, side quests and a toolbox
- `/blog`, `/blog/[slug]` essays in the site's own style: featured series, searchable list, a short verse and a letter to readers. Essays live in `content/blog/*.md`; add `series` and `part` to the frontmatter to group them. Page copy lives in `lib/writing.ts`
- `/intermini` a small shell for navigating the site (`help`, `ls`, `cd`, `resume`, tab completion, history)

Press <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> anywhere for the command menu.

## Loading, errors and boot

- **Boot loader** (`components/site/boot-loader.tsx`): first visit per browser session only. An inline head script (`lib/boot.ts`) decides before first paint, so there is no flash; it is skipped for reduced motion and can be skipped with any key. Page entrance animations wait for it via `useBooted()`.
- **Route progress**: a vermilion hairline while client navigations load.
- **`app/(main)/loading.tsx`**: page-shaped skeleton. Images use `RevealImage`, which shows a shimmer until the file arrives.
- **`app/(main)/error.tsx`** (500, "misprint"), **`app/global-error.tsx`** (root failures) and **`app/not-found.tsx`** (404, with a random developer meme; press R for another).

## Design system

- Tokens live in `app/globals.css`: OKLCH palette (warm paper light theme, ink dark theme, one vermilion accent), fluid type scale (`text-display`, `text-headline`, `text-title`, `text-lead`), easing curves and print styles.
- UI primitives are shadcn/ui **Nova** (`components.json` → `radix-nova`). Add more with `npx shadcn@latest add <component>`.
- Motion primitives in `components/motion/`: `Reveal`, `RevealGroup`, `SplitText` (wrap words in `*asterisks*` for the italic proof-mark underline), `ProofUnderline`, `ProofCircle`, `Marquee`.
- Sheets: `components/site/paper-sheet.tsx` (Radix Dialog + Motion). Side panel on desktop, drag-to-dismiss bottom sheet on mobile; the page recedes while one is open. Used for the contact sheet (any `ContactLink`), résumé preview, project quick look, experience details, tech stack chips, essay contents (small screens) and the mobile menu.
- Tech stack chips (`TechChip` in `components/stack/tech-sheet.tsx`) open a sheet on how each tool helped; the stories live in `lib/tech.ts`, keyed by the ids in `lib/stack.ts`.
- All motion respects `prefers-reduced-motion`.
- Design principles are recorded in `.impeccable.md`.

## Structure

```
app/            routes (App Router); (main) group holds header/footer chrome
components/
  ui/           shadcn/ui Nova primitives
  site/         header, footer, command menu, theme toggle, shared page parts
  home/         bento tiles
  resume/       résumé sheet and chrome
  motion/       animation primitives
content/        markdown and JSON content
lib/            data, formatting and content loaders
hooks/          client hooks (time, clipboard, scroll-spy, theme transition)
```
