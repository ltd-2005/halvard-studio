# Halvard Studio

The website for Halvard Studio, an architecture and interiors practice on Strandgade in Copenhagen.

Built with Vite and plain TypeScript. Motion runs on GSAP (ScrollTrigger, SplitText, Flip, Draggable, Inertia) with Lenis for smooth scrolling. There is no framework; each page is a small module in `src/pages` with `render`, `mount` and `intro`.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # type check and build to dist/
npm run preview  # serve the build on port 4173
```

## Deploy on Netlify

Connect the repository in Netlify and keep the defaults; `netlify.toml` already sets the build command (`npm run build`), the publish folder (`dist`) and the single-page redirect so routes like `/projects/villa-naust` load directly.

The enquiry form on `/contact` posts to Netlify Forms under the name `enquiry`. Netlify picks it up from the hidden form in `index.html` on the first deploy. Turn on email notifications under Site configuration, Forms, if you want each enquiry sent to the studio inbox. The form only sends on Netlify, so a local build shows the error state with the email fallback.

## Where things live

- `docs/image-prompts.md` has an image-generator prompt for each of the 34 photographs the site uses (the hero is separate).
- `src/data.ts` holds every project, article, team member, award and the studio's contact details. Edit copy here.
- `src/styles/base.css` has the colour tokens, type scale and the placeholder image style.
- `src/lib/motion.ts` has the motion tokens and the shared scroll reveals.
- Images are tinted placeholder blocks made by `ph()` in `src/lib/dom.ts`. To use real photographs, swap that function's inner `div` for an `img` and keep the wrapper, since the reveals and hover effects target the wrapper and `.ph-in`.

## Accessibility

Reduced motion turns off smooth scrolling, the preloader, pinning and parallax, and swaps every reveal for a plain fade. The menu, lightbox and team panel trap focus and close on Escape. The custom cursor only appears on a fine pointer at 1024px and wider.
