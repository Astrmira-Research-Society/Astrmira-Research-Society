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

Member and paper records keep the Chinese and English text in that order. For other languages, add an entry in `profiles` keyed by member slug or in `papers` keyed by preprint ID. New records use the English copy until a translation is available. The membership page lets visitors open their email client or copy the contact address.

### Research

Add a record to `papers` with a stable URL identifier, version-specific DOI, original title, publication date, ordered authors, subject, short illustrated note, research question and findings. Use the optional `cover` array to choose line breaks in the Chinese book title. Select entries on the homepage by editing the ordered `selection` IDs. Entries in the library are sorted by date.

A plain author name preserves the original byline. Add a `member` slug only when the author has a public profile. This also lists the work on that profile. Keep personal preprints credited to the authors.

### Members

Publish only information the researcher approves for public release. A member needs a stable slug, name and research interests. Affiliation, ORCID, website, email, current projects, open questions and collaboration interests are optional. Omitted sections stay hidden.

The repository is public. Keep membership correspondence and unpublished material outside it.
