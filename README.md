# Nyskap

One-page studio website: signature loader, aurora-sky hero with 3D boulders, work, services, case studies, testimonials, FAQ, contact form and footer.

Plain HTML, CSS and JavaScript. Libraries (GSAP, Lenis, three.js) load from a CDN.

## Run locally

```
python -m http.server 5173
```

Then open http://localhost:5173. Add `?skip` to the URL to skip the loader.

## Folders

- `index.html`, `css/`, `js/`, `assets/` — the current site
- `versions/v1-fabric` — earlier hero with the grainy fabric background
- `versions/v2-aurora` — first aurora-sky version, before the hamburger nav and new intro
- `tools/` — script that generated the placeholder project images
