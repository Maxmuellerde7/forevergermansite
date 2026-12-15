# ForeverGerman help site

Plain HTML site for help.forevergerman.pro (Support, Privacy Policy, Terms of Use, Delete account).

- Change the support email in `site.config.json` (`supportEmail`), then run `node build.mjs` and push.
- Privacy/Terms/FAQ text comes from the app: run `node export-app-text.mjs <path-to-app>` then `node build.mjs`.
- Hosted with GitHub Pages (branch main, root folder). The `CNAME` file holds the domain.
