# orquis.org

The website for [Orqis Studio V2](https://github.com/RandithaK/orqis), the open-source native
Rust & GPUI AI workspace for Windows, Linux, and macOS. Built with [Astro](https://astro.build)
and [Tailwind CSS](https://tailwindcss.com); the output is plain static HTML.

## Develop

Requires Node.js 22.23 or newer.

```powershell
npm install
npm run dev       # http://localhost:4321
npm run build     # type-check, then build to dist/
npm run preview   # serve dist/ locally
```

## Structure

| Path | What it holds |
|---|---|
| `src/config.ts` | Names, links, repository, founder metadata, requirements and navigation |
| `src/data/faq.ts` | FAQ text, also emitted as FAQPage structured data |
| `src/pages/` | `index` (home), `download`, `404`, and `guide/[...slug]` for the user guide |
| `src/content/guide/` | User guide pages in MDX, one file per page |
| `src/components/guide/` | `Screenshot` (annotated screenshots), `Callout`, `Kbd`, `GuideCards` |
| `src/assets/guide/`, `src/data/guide-shots.json` | Guide screenshots and the positions of their highlights |
| `src/components/` | Page sections and small building blocks |
| `src/scripts/github.ts` | Reads releases and repository stats from the GitHub API in the browser |
| `src/styles/global.css` | Design tokens (shared with the Orqis Studio theme) and base styles |
| `public/` | Favicon, icons, share image, `CNAME`, `robots.txt` |
| `scripts/og.html` | Source of the share image `public/og.png` |
| `scripts/capture-app.cjs`, `scripts/guide-shots.config.cjs` | Captures guide screenshots from the Orqis app |

## User guide

Each page is an `.mdx` file in `src/content/guide/` with a title, description, sidebar section and
order in its front matter. Write for someone who has never used AI tools: short steps, the app's
exact button names in **bold**, and one task per section. Components you can use in a page:

```mdx
<Screenshot name="tools" />              {/* all highlights */}
<Screenshot name="models" only={[1, 2]} /> {/* some highlights, renumbered */}
<Callout type="tip">…</Callout>           {/* tip | note | warning */}
<Kbd keys="Ctrl+Shift+Space" />
<ol class="steps"><li>…</li></ol>         {/* numbered steps */}
```

### Update the screenshots

The existing captures in `src/assets/guide/` are preserved from the V1 UI layout for reference.
`scripts/capture-app.cjs` targets the archived legacy Electron app (`legacy/apps/desktop`), since
V2.0.0 runs as a native Rust + GPUI binary without Demo Mode.

## Downloads

The download card asks the GitHub API (`RandithaK/orqis`) for the newest non-draft release,
classifies every individual package across Windows (`x64`/`ARM64`: `.exe`, `.msi`, `.zip`),
Linux (`x64`/`ARM64`: `.deb`, `.rpm`, `.AppImage`, `.tar.gz`), and macOS Apple Silicon
(`.dmg`, `.tar.gz`), and pairs each file with its `.sha256` checksum and `SHA256SUMS.txt`.
New releases appear on the site without a rebuild.

## Deploy

The live site (www.orquis.org) is deployed by Vercel from `main`. `vercel.json` turns on clean
URLs, so `/download` is served from `download.html`.

## Share image

`public/og.png` (1200×630) is rendered from `scripts/og.html`. After editing it, run from this folder:

```powershell
& "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe" --headless=new --hide-scrollbars --allow-file-access-from-files --window-size=1200,630 --screenshot="$PWD\public\og.png" "$PWD\scripts\og.html"
```

## Keep it accurate

Copy comes from the Orqis repository's `README.md`, `docs/features.md` and `docs/packaging.md`.
When requirements, features or install steps change there, update `src/config.ts`,
`src/data/faq.ts` and the page text.

## License

Apache-2.0, the same as Orqis.
