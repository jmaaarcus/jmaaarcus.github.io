# Anh Quốc

[Portfolio](https://jmaaarcus.github.io/) · [Projects](https://jmaaarcus.github.io/#projects) · [Writings](https://jmaaarcus.github.io/#writing)

## Run locally

Use Node.js 24 and npm. Each site has its own lockfile.

```sh
npm ci
npm ci --prefix sites/lilypad
npm run dev
```

Both `npm run dev` and `npm run build` build the Lilypad site. Run `npm run build:lilypad` to refresh the local copy after editing Lilypad. To test the full static site, run `npm run build`, then `npm run preview`.

## Update the portfolio

- Edit the profile and projects in [src/portfolio.ts](src/portfolio.ts). Each project has a unique ID, title, summary, color, and link. Without an artwork model, its first letter appears on the card.
- Edit sharing metadata and fallback HTML in [index.html](index.html). The portfolio, Koala, and Lilypad share [styles](sites/lilypad/src/portfolio.css), a [footer](sites/lilypad/src/components/SiteFooter.tsx), and an [email address](sites/lilypad/src/content/site.ts).
- [models.ts](src/models.ts) builds the objects. [scene.ts](src/scene.ts) handles lighting and motion. [transition.ts](src/transition.ts) ties the camera and rotation to scrolling. [project.tsx](src/project.tsx) handles navigation and zoom transitions.

Drag the computer or use the arrow keys to rotate it. Click, tap, or press Enter to change its expression. Press Home to reset. The site respects the system setting for reduced motion.

On desktop, a small scroll zooms through the monitor to Projects and Writings. Scroll up to return. The transition follows normal scrolling on phones and whenever the content needs more than one screen.

[Koala](https://jmaaarcus.github.io/koala/) and [Lilypad](https://jmaaarcus.github.io/lilypad-website/) open directly from the cards. **Back to homepage** returns to the project list. Previously shared project fragments and older Vietnamese links still work.

## Product examples

The four product pages share the interactive example layout, the essay links and the list of other apps in [ProductGuide.tsx](sites/lilypad/src/components/ProductGuide.tsx). Keep the app-specific controls beside their respective pages. Use synthetic examples and preserve the links to the original worksheets and notebook.

The seven example PDFs use the same [reader](sites/lilypad/src/reader/Reader.tsx) as Janzen–Connell. Register each file and its page count in [samples.ts](sites/lilypad/src/reader/samples.ts). Use `SampleLink` or `SampleActions` for a page link such as `/koala/#sample/ab-spin-system/2`. Set `mixedSizes` for notebooks with both portrait and landscape pages.

Each page links to a short essay with a title page, a linked table of contents and two chapters. Edit the XeLaTeX sources in [examples](examples). Run `./examples/build.sh` from the project root to regenerate the four PDFs, first-chapter previews and Yeet source archive. This uses TeX Live, Poppler, zip and unzip. Yeet shares its diagram with `public/tours/yeet/disk-spectrum.zip`. Commit the generated files with their sources. The Pages builds use those files directly.

## Update Koala

The Koala card opens [the product page](https://jmaaarcus.github.io/koala/) in the same tab. The portfolio build includes [koala/index.html](koala/index.html) as a second entry. Edit the [Koala components](src/koala) to change the copy, illustration, or sample orders. The demo runs entirely in the page. **Open Koala** links to the separately hosted app.

## Publish Lilypad

The Lilypad card opens [the product site](https://jmaaarcus.github.io/lilypad-website/) in the same tab. Keep `/lilypad-website/` and its subpaths intact. App Store links use those URLs.

[sites/lilypad](sites/lilypad) is a Git subtree of the [Lilypad website repo](https://github.com/jmaaarcus/lilypad-website). Both Pages builds serve the same product files. After committing changes, pull any updates from the separate repo, build, and sync both deployments.

```sh
git subtree pull --prefix=sites/lilypad https://github.com/jmaaarcus/lilypad-website.git main --squash
npm run build
git subtree push --prefix=sites/lilypad https://github.com/jmaaarcus/lilypad-website.git main
git push origin main
```

Changes to `main` trigger GitHub Pages. Only commit material intended for public release.

## Add a paper

The [reader](https://jmaaarcus.github.io/#writing/janzen-connell) supports page turns by click, swipe, or arrow key. The page counter shows the visible spread on larger screens and a single page on phones. Copy the current URL to share that page or download the [original PDF](https://jmaaarcus.github.io/docs/essay.pdf).

Put a uniquely named PDF in `docs/` and two preview images in `src/essay/`. Import them in [writings.ts](src/essay/writings.ts) and add an entry with a unique lowercase slug, publication date, language code, and page count. The card uses that count, while the reader gets the count from the PDF.

## Resource

The [practice sets](https://jmaaarcus.github.io/#resource) use the same PDF reader as Writings. The catalog in `src/resources/catalog.json` lists the approved PDFs in `public/resources/`. Each entry includes a content version for cache invalidation. The Mac publisher manages those two locations. Source documents and solutions stay local.
