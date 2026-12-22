# Yunseong Bae Portfolio

React + Vite portfolio with a local paper-review archive.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Production build: `npm run build`.
UI verification (requires Google Chrome): `node scripts/check-ui.mjs`.
Home, comparison and navigation verification: `node scripts/check-experience.mjs`.
Section navigation: `node scripts/check-navigation.mjs`.
Project case-study verification: `node scripts/check-project-pages.mjs`.
Set `TEST_URL` to use a different local or deployed base URL.

Project details open in the same tab at `#/projects/run-a-b`, `#/projects/dual-brain`
and `#/projects/speaki`. Each page includes a service-flow study, development
notes, labeled troubleshooting, benchmark sources and next validation steps.
Section URLs such as `#/projects/speaki/troubleshooting` support direct loading.

The home page opens with a pausable three-project intro. The next screen combines a pre-rendered point field (`node scripts/render-wave.mjs`),
a three-cap pilot chart, a gallery/list switch and selected reading notes.
Speaki and Run a B link to original project captures from the case studies.
Earlier visual components are retained in the source directory.
Source revision and license are recorded in `src/components/react-bits/NOTICE.md`.

## Deployment

Repository: https://github.com/iris112-sung/yunseong-portfolio

Production: https://iris112-sung.github.io/yunseong-portfolio/

GitHub Actions builds and deploys `dist/` to GitHub Pages on every push to `main`.
The workflow can also be started manually from the Actions tab.
Vercel is not used by this deployment.

`blog/` is a separate checkout of the existing GitHub Pages repository.
Notion source exports in `content/notion/` are local-only and ignored by Git.
`npm run import:reviews` converts that export into blog posts and the React
archive, downloading expiring Notion images into permanent local assets.
