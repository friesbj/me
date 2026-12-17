# Career Circuit

Björn Fries's portfolio. The home page is a scroll-driven career circuit with Previous and Next controls; `/cv` presents the same evidence as a classic, newest-first CV. Collected pickups last for the current visit and link to their evidence. Without JavaScript, the home page shows a readable checkpoint list. Both views link to prerendered checkpoint and case-study pages.

## Run locally

Use Node.js 24 and npm.

```shell
npm ci
npm run dev
```

`npm run check` checks types, `npm run lint` checks formatting and lint rules, and `npm run format` applies formatting. For browser tests, run `npx playwright install chromium` once, then `npm run test:e2e`. That command builds the site and tests the production preview at desktop and mobile sizes.

## Update the portfolio

Edit [`src/lib/content/career.json`](src/lib/content/career.json). Both views use this file; don't copy the same entry into a component.

- Add a **checkpoint** to `stations` with a stable kebab-case `slug`, `title`, `organization`, `summary`, `start` and `end` in `YYYY-MM` format (`null` for an ongoing role), `tagIds`, and `caseStudySlugs` (use an empty array when none apply). The track and CV sort the dates in opposite directions and generate the detail link automatically.
- Add a **case study** to `caseStudies` with a stable `slug`, a short `label`, `title`, `summary`, ordered `sections` with `heading` and `text`, and `tagIds`. Add `steps` or a public `source` link if applicable. Link it from a checkpoint by adding its slug to that checkpoint's `caseStudySlugs`.
- Add a **tag** under `tags.skills`, `tags.technologies`, or `tags.themes`. Give it a unique `id` and `label`, then reference the ID from at least one checkpoint, case study, or side quest with real evidence. Linked case-study tags are also searchable from the associated checkpoint.

Keep published slugs and tag IDs stable so saved links continue to work. A build checks required fields, date ranges, and cross-references. Follow [AGENTS.md](AGENTS.md) for copy approval and what must stay private.

## Deploy

After enabling branch protection with the required **Website checks** CI job, Björn connects the repo to Vercel using the SvelteKit preset and Node.js 24. Configure `main` as the sole production branch. Use non-production branches for previews; do not connect production until `main` rejects direct pushes. The Vercel adapter emits prerendered pages, with no application API endpoints required.

## License

The code is MIT-licensed. Björn's personal content in `src/lib/content/` is excluded from MIT and is all rights reserved. See [LICENSE](LICENSE).
