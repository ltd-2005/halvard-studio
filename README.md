# Halvard Studio

**Live site: https://ltd2005the1st-source.github.io/halvard-studio/**

The website for Halvard Studio, an architecture and interiors practice on Strandgade in Copenhagen. Eight projects, a studio page, a journal and a short enquiry form, all in one small single-page app.

It is built with Vite and plain TypeScript. Motion runs on GSAP (ScrollTrigger, SplitText, Flip, Draggable, Inertia) with Lenis for smooth scrolling. There is no framework; each page is a small module in `src/pages` with `render`, `mount` and `intro`. The hero is a WebGL reveal that washes a chalk drawing away to show the photograph underneath (`src/components/blueprint.ts`).

## Run it

You need Node 20 or newer.

```bash
npm install
npm run dev      # local dev server
npm run build    # type check and build to dist/
npm run preview  # serve the build on port 4173
```

To check the build exactly as GitHub Pages will serve it, set the base first:

```bash
VITE_BASE=/halvard-studio/ npm run build && npm run preview
# then open http://localhost:4173/halvard-studio/
```

## Hosting on GitHub Pages

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to the link at the top. You can also run it by hand from the Actions tab.

One setting has to be switched once: in the repository go to **Settings, Pages** and set **Source** to **GitHub Actions**. Until that is done the workflow builds but has nowhere to publish.

A few things the setup takes care of:

- The site lives in a sub-folder (`/halvard-studio/`), so the workflow passes the right base to Vite. Asset paths come through `src/lib/base.ts`, and the router strips and re-adds the base, so links also work when opened in a new tab.
- GitHub Pages has no rewrite rules. The workflow copies `index.html` to `404.html`, so a direct visit to something like `/projects/villa-naust` still loads the app and shows the right page.
- With a custom domain, Pages reports an empty base and the same workflow builds for `/` without any change.

### The enquiry form

Pages is static hosting, so there is no server to receive a form post. By default the last step of the form opens the visitor's email app with the enquiry already written out, addressed to the studio. Nothing is stored anywhere.

If you would rather have enquiries arrive without the visitor's email app, create a form at [Formspree](https://formspree.io) (or any service that accepts a JSON post), then add its URL as a repository variable called `FORM_ENDPOINT` under Settings, Secrets and variables, Actions, Variables. The next deploy picks it up and the form posts there instead. For local testing, put `VITE_FORM_ENDPOINT=...` in a `.env.local` file.

### Netlify

`netlify.toml` is still in the repository and still works for a Netlify deploy (base `/`, single-page redirect, cache headers). The old Netlify Forms hookup is gone, so on Netlify the form behaves as described above.

## Where things live

- `docs/image-prompts.md` has an image-generator prompt for each of the 34 photographs the site uses (the hero is separate).
- `src/data.ts` holds every project, article, team member, award and the studio's contact details. Edit copy here.
- `src/styles/base.css` has the colour tokens, type scale and the photo frame style.
- `src/lib/motion.ts` has the motion tokens and the shared scroll reveals.
- Photographs live in `public/photos/` as AVIF (with WebP fallback) at four widths each, plus a tiny blurred preview inlined in `photos.ts`. `primePhotos()` starts each photo about two screens before it comes into view and loads the rest in the background once the page settles. `src/lib/photos.ts` maps each photo's caption to its file, and `ph()` in `src/lib/dom.ts` renders a responsive `img` inside the tinted frame. A caption with no entry falls back to the tinted block, so a new photo needs its files plus one line in `photos.ts`.

## Image workflow

Originals are large PNGs kept outside the repository. The files in `public/photos/` and `public/materials/` are derivatives: AVIF with a WebP fallback, at several widths. `scripts/reexport-photos.py` regenerates them from the originals so they land above a set quality threshold; it needs the source PNG zips next to it. The script is added in the photo re-encode pull request, so if you do not see it yet, that PR has not merged.

The prompts used to generate each photograph are in `docs/image-prompts.md`.

## Accessibility

Reduced motion turns off smooth scrolling, the preloader, pinning and parallax, and swaps every reveal for a plain fade. The menu, lightbox and team panel trap focus and close on Escape. The custom cursor only appears on a fine pointer at 1024px and wider.

## Credits

Design and build by Đạt with Claude. Typefaces are Archivo, Schibsted Grotesk and IBM Plex Mono through Fontsource, icons are Phosphor, and the studio, its people and its projects are fictional.
