# Nyskap

Studio website: home page, services, case studies and a 404 page.

Plain HTML, CSS and JavaScript. Libraries (Lenis, three.js) load from a CDN.

## Run locally

```
python tools/serve.py
```

Then open http://localhost:5173. Add `?skip` to the URL to skip the loader.

## Going live

Vercel is connected to this repository: every push to `main` builds and updates the live site. The settings are in `vercel.json`; no choices are needed in the dashboard. The build (`node tools/build.mjs`) writes the site to `dist/`.

After adding or changing the domain in Vercel, redeploy once so the sharing links and the sitemap use it.

Client logos, stills and films load from Firebase Hosting, not from Vercel. After changing a file in `assets/`, run `npx firebase-tools deploy --only hosting --project nyskap-a276a`.

## Contact forms

Both forms post to `api/contact.mjs`, which emails nyskap2026@gmail.com through Resend. In Vercel, add the environment variable `RESEND_API_KEY` and redeploy. Without it, or on localhost, the visitor gets the message ready to send from Gmail or their email app.

Without a verified domain, Resend only delivers to the address the Resend account was created with. Once the domain is verified there, set `CONTACT_FROM` to a sender on it.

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
