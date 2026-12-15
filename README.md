# Farabi

Turkish dictionary and thesaurus built with Next.js App Router and React. The homepage is static. The Vercel deployment generates additional dictionary pages on demand. The standalone static export does not require a database or server runtime.

## Development

Use Node.js 22 or later with npm. The production build and tests were verified with Node.js 26.

- Run `npm ci` to install locked dependencies.
- Run `npm run dev` to start the development server.
- Run `npm test` to test dictionary rules, route compatibility, the data and layer boundaries.
- Install the headless Chromium browser once with `npx playwright install chromium --only-shell`. Run `npm run test:browser` to check recent words and Back navigation. Playwright builds the production routes in `.next-browser/` and starts a temporary server on `127.0.0.1:3100`.
- Run `npm run build` and serve the contents of `out/` at the web root using HTTP. Serve all three .bin files as ordinary binary files. Their gzip compression is decoded in the browser. Do not attach an extra Content-Encoding header unless the server compresses them again.

For offline reading use the separately distributed standalone HTML edition. Changes to this Next.js app do not regenerate that edition.

## Architecture

- `domain/` contains plain JavaScript for search, spelling, relations, daily words, and flashcard review. It imports no browser, React or Next.js modules.
- `application/` interprets dictionary routes and selects the view and search destination. It depends on domain rules.
- `infrastructure/` provides HTTP data loading, browser history and preference storage. Its adapters are wired into React at `app/Client.jsx`.
- `components/` renders the interface and handles interactions, animation, and accessibility.
- `app/` provides the root page, metadata, styling, and composition. `public/` contains local fonts, artwork and data.

## Data contract

The original source is Farabi, Büyük Türkçe Sözlük, version 1.0. The source describes the dictionary as free of charge. Automated text extraction can contain errors. Some relations are editorial additions. Keep definition links distinct from direct synonyms and opposites.

Each entry is stored as a JSON array of headword, first PDF page, and definitions. Entry indices are persistent IDs. Preserve their order when updating the data. The relations map uses source and target IDs with an edge type and optional evidence pair of entry ID and zero-based definition number. Edge types 0–4 represent opposites, synonyms and near-synonyms, definition connections, cross-references, and direct definition equivalents.

Preserve the browser keys `farabi`, `recent` and `night`. Old URLs use #w/ID, #saved, #l/letter, #t/term, #q/term, #p/phrase and #d/definition. All lookups run locally after the initial data load.

## Search performance

The static home page renders with a small set of daily and discovery entries. Public word pages render on the server with one entry and its related links. Older #w/ID bookmarks request the same data from /entry/ID and switch to the permanent URL when available. The full dictionary loads for search, collection views and older history that needs labels. The recent-labels key keeps up to ten local names for return visits. Turkish letter navigation uses separate buckets for I and İ. Word and definition searches each keep one ordered candidate list, reused only when the next normalized query extends the previous one. Phrase search checks compound headwords. The browser adapter schedules definition indexing in short idle batches when supported. Opening definition search early finishes the same index synchronously. The optimized normalization path is checked against the original Unicode implementation for every headword and definition in the test suite.

All artwork is SVG. The panorama is preloaded at high priority. The book and favicon are external SVGs, and the icons, gulls and water reflections use inline SVG. The font files use WOFF2.

## Usage and comparison

The optional examples-v1.bin file holds original text excerpts for 22,221 entry IDs. Each record contains the sentence, the starting character offset and the exclusive end offset of the highlighted word or inflection. The reader omits the block for missing IDs. Direct pages include only their own record. Local navigation loads the compressed data on demand. Sentence text stays separate from the search index. Automatic matches do not guarantee the intended word sense.

The thesaurus overlays reciprocal editorial pairs from domain/thesaurus.mjs without replacing existing edges. Selected pairs have one-based sense numbers for comparison. Recheck these numbers when editing definitions.

## Search indexing

Only deployments with `VERCEL_ENV=production` allow indexing. Set that environment variable for both build and runtime when testing the public version with `npm run build` and `npx next start`. Preview deployments and local static exports remain excluded from indexing. The canonical origin is configured in `infrastructure/site.mjs`.

The sitemap index at `/sitemap.xml` references files of up to 25,000 URLs each. Word pages include a stable numeric entry ID and a Turkish spelling normalized for URLs. Invalid slugs and headwords without definitions return 404. The app keeps its existing hash routes for interactive searches and bookmarks. The static export includes four example word pages and uses hash links throughout.

## Releases

Use [Conventional Commits](https://www.conventionalcommits.org/) for commit subjects. For example, `feat(search): add phrase filters` introduces a feature and `fix(search): preserve Turkish spelling` corrects behavior.

Follow [Semantic Versioning](https://semver.org/). Increment the major version for breaking changes such as incompatible bookmark IDs or routes, the minor version for backward-compatible features, and the patch version for backward-compatible fixes. Identify breaking changes with a `!` or a `BREAKING CHANGE` footer.

Before tagging a release, update the package and lockfile versions together, update CHANGELOG.md, and run `npm test` and `npm run build`. Use an annotated tag matching the package version, prefixed with `v`.
