# Astrmira Research Society

The society's bilingual website is built with Astro and TypeScript. Chinese pages start at `/` and their English equivalents at `/en/`. Every public member and preprint has a separate static page.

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
| Navigation, both languages and the shared contact address | [site.ts](src/data/site.ts) |
| Introduction, invitation and membership email copy | [copy.ts](src/data/copy.ts) |
| Society history, activities and goals | [about.ts](src/data/about.ts) |
| Research library and homepage selections | [research.ts](src/data/research.ts) |
| Public academic profiles | [members.ts](src/data/members.ts) |
| Cover, page and illustration design | [Design notes](design/notes.md) |

Bilingual text pairs use Chinese first and English second. The membership page lets visitors open their email client or copy the contact address. There is no application form or automatic email delivery.

### Research

Add a record to `papers` with a stable URL identifier, version-specific DOI, original title, publication date, ordered authors, subject, short illustrated note, research question and findings. Use the optional `cover` array to choose line breaks in the Chinese book title. Select entries on the homepage by editing the ordered `selection` IDs. Entries in the library are sorted by date.

A plain author name preserves the original byline. Add a `member` slug only when the author has a public profile. This also lists the work on that profile. Keep personal preprints credited to the authors.

### Members

Publish only information the researcher approves for public release. A member needs a stable slug, name and research interests. Affiliation, ORCID, website, email, current projects, open questions and collaboration interests are optional. Omitted sections stay hidden.

The repository is public. Keep membership correspondence and unpublished material outside it.
