# Nyskap

One-page studio website: signature loader, aurora-sky hero with 3D boulders, work, services, case studies, testimonials, FAQ, contact form and footer.

Plain HTML, CSS and JavaScript. Libraries (GSAP, Lenis, three.js) load from a CDN.

## Run locally

```
python tools/serve.py
```

Then open http://localhost:5173. Add `?skip` to the URL to skip the loader.

## Folders

- `index.html`, `css/`, `js/`, `assets/` — the current site
- `versions/v1-fabric` — earlier hero with the grainy fabric background
- `versions/v2-aurora` — first aurora-sky version, before the hamburger nav and new intro
- `tools/` — script that generated the placeholder project images

## Logos and videos (Firebase)

The site loads them from Firebase Hosting (`media` in `js/data.js`). To add or change one, put it in `assets/` and run:

    npx firebase-tools deploy --only hosting --project nyskap-a276a

Each upload replaces everything that is online, so run it only from a computer that has all the films in `assets/video`. They are not in git.

Firebase keys go in `.env` (see `.env.example`), which git ignores. No page uses them.
