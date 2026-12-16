# Astrmira Research Society

The society’s multilingual website is built with Astro and TypeScript. Every public member and preprint has a separate static page in each language.

## Languages

Unprefixed links such as `/` and `/research/` use the visitor’s last manual selection for 30 days, then try the browser’s language list in order. English is the fallback. Explicit links such as `/zh/`, `/zh-hant/`, `/en/` and `/ja/` always open in that language. Opening a link does not save a preference. The language menu can restore automatic selection.

Each language has a [catalog](src/i18n). Register its path, language tag and native name in [site.ts](src/data/site.ts). Translations are rendered at build time. The browser does not contact a translation service.

## Local development

Use Node.js 24 and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local address printed by Astro. To check the source and preview the generated site, run the following commands.

```sh
npm run check
npm run build
npm run preview
```

The build produces a self-contained `dist/` directory for static hosting. The browser loads the website's own fonts and artwork. The site does not require a server runtime, an API or a hosted database.

## Editing content

| Area | Source |
| --- | --- |
| Language registry and shared contact address | [site.ts](src/data/site.ts) |
| Navigation, society pages, interface text and translations | [Language catalogs](src/i18n) |
| Research library and homepage selections | [research.ts](src/data/research.ts) |
| Public academic profiles | [members.ts](src/data/members.ts) |
| Cover, page and illustration design | [Design notes](design/notes.md) |

Member records keep the Chinese and English text in that order. For other languages, add an entry in `profiles` keyed by member slug. New records use the English copy until a translation is available. The membership page lets visitors open their email client or copy the contact address.

### Research

[Records](src/data/records.json) store stable slugs, ordered authors, publication dates, DOIs, licences, version links, archive materials and abstracts. A new release can change the DOI without changing the slug. The external source and its licence govern redistribution. For a record without a local copy, set `pages` to zero and `html` to false. The library then links directly to the repository.

[Covers](src/data/covers.json) assign a topic and an illustration to each work. The cover shows the record’s optional `venue` (a short journal or conference name), defaulting to the localized preprint label. Opening a book reveals its title and links to the paper details and full text. Optional translated titles live under `titles` in each language catalog, keyed by work ID. The original title is the fallback. Abstracts come directly from the records. [Research](src/data/research.ts) selects the homepage highlights and groups works by subject. The map reads the declared relationships.

The static reader uses these files for each work with a local edition.

- `public/papers/<id>/paper.pdf` is the unchanged manuscript. The reader and the citation metadata use this URL.
- `content/<id>/pages.json` holds per-page text for search, aspect ratios, an outline and PDF destinations. Page numbers start at one. Destination positions are fractions measured from the top of the page.
- `content/<id>/article.html` is optional, reviewed publishing markup. Never inject raw uploads. The current editions use normalized LaTeX converted with Pandoc or adapted arXiv HTML. Equations in math spans are typeset at build time. Section IDs and page coordinates support internal links and the synchronized PDF pane. Keep original figures beside the PDF.
- [References](src/data/references.json) are extracted from the supplied manuscripts. Their links lead back to the corresponding PDF pages. Use the original when verifying notation, author names and bibliographic details.
- Changes to a PDF should be accompanied by refreshed page information, links, citations and any reflowed edition. Preserve old versions in the record. Keep the existing work ID for incoming links.

The build emits per-work Markdown, metadata and citation downloads, RSS and Atom, a dedicated paper sitemap and public JSON indexes under `/research/`. PDF-derived text is intended for search. Use the facsimile for complex typesetting. Reader preferences, reading position, highlights and notes live in the visitor's browser.

#### Search service configuration

The site works without search service credentials. Existing account owners may provide `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` meta tag values in the build environment and submit `https://astrmira.org/sitemap-papers.xml` in their consoles. For IndexNow, set `INDEXNOW_KEY` during the production build to publish the root verification file. After deployment set the same environment variable locally and pass just the changed paper IDs, for example `npm run indexnow -- 25203424`. This is a manual post-deploy action. Building or previewing the site never sends notifications.

### Members

Publish only information the researcher approves for public release. A member needs a stable slug, name and research interests. Affiliation, ORCID, website, email, current projects, open questions and collaboration interests are optional. Omitted sections stay hidden.

The repository is public. Keep membership correspondence and unpublished material outside it.
