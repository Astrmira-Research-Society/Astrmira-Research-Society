# Astrmira Research Society

The society’s multilingual website is built with Astro and TypeScript. Every public member and preprint has a separate static page in each language.

## Languages

Unprefixed links such as `/` and `/research/` serve English HTML and Markdown. Link previews and clients without JavaScript see the same English content. In a browser, the site uses the visitor’s last manual selection for 30 days, then tries the browser’s language list in order and falls back to English. Explicit links such as `/en/`, `/ja/`, `/zh/` and `/zh-hant/` keep their language. Opening a link does not save a preference. The language menu can restore automatic selection.

Paper readers keep a single URL and the original text. The controls use the `lang` query parameter or the referring site page’s language, then the same saved and browser preferences as the rest of the site.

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

Member records store one public name, affiliation and project description. The `independent` role uses the interface language. The membership page lets visitors open their email client or copy the contact address.

### Research

The [question index](https://astrmira.org/questions/) preserves the opening of an abstract through its first question, including any setup. It falls back to an interrogative title. Only a monograph's explicit questions are marked as open problems. [JSON](https://astrmira.org/research/questions.json) carries the source links.

The library and member searches share [Wikidata](https://www.wikidata.org/wiki/Wikidata:Data_access) labels (CC0). The build checks new public keywords against English Wikipedia titles and Wikidata labels, keeping matches and misses in [a generated snapshot](src/data/vocabulary.json). An unavailable service leaves the local snapshot and original keywords usable. An unchanged catalogue makes no requests. To refresh labels for already matched items, run `node scripts/vocabulary.mjs --refresh-labels`. The [concept index](https://astrmira.org/research/concepts.json) links each matched term to its source.

An optional `content/<id>/results.json` collects the society's editorial notes on individual results. Each entry has a stable `id` slug, an English `title` and `statement`, and a one-based physical PDF `page` including the front matter. Use `source` for a theorem, table or section label. A `group` starts a new division in a long work. Preserve the scope of the claim and link to the edition that supports it. Keep existing IDs when editing wording so links to `#result-<id>` keep working.

The reader and localized overviews render these notes after the abstract. The [results index](https://astrmira.org/research/results.json) and individual `metadata.json` files include the same statements with separate permalinks and PDF evidence links.

[Records](src/data/records.json) store stable slugs, ordered authors, publication dates, DOIs, licences, version links, archive materials and abstracts. A new release can change the DOI without changing the slug. The external source and its licence govern redistribution. For a record without a local copy, set `pages` to zero and `html` to false. The library then links directly to the repository.

The optional `topic` on a record places the work on the research map. Unclassified works remain searchable by their bibliographic data, keywords and results. A work uses its own SVG when available, with [cover overrides](src/data/covers.json) only for alternate filenames. The cover shows the record’s optional `venue` (a short journal or conference name), defaulting to the localized preprint label. All language editions use the original paper title. The cover wraps it automatically. Each [topic](src/data/topics.ts) has a single title and introduction, and each result group has a single heading. Abstracts come directly from the records. [Research](src/data/research.ts) selects the homepage highlights and groups works by subject. The map reads the declared relationships.

The optional editorial `form` describes how the work is organized, independently of subject and publication status. An article (the default) addresses a central question. A `study` links several results and uses the group headings in its results index for navigation inside the cover. A `monograph` has a book-length structure. The library accepts `?form=article`, `?form=study` or `?form=monograph` together with the usual subject filters.

Each monograph uses `volume.json` for the parts, chapters, front and back matter and open questions. The [Post correspondence volume](content/25578116/volume.json) has one PDF. Its stable chapter links, citations, chapter Markdown files and `chapters.json` use physical PDF page numbers. Section links use the keys and vertical offsets in `pages.json`. For renumbered chapters, `progressKey` in the outline keeps the previous reading history separate from the current chapter number. A repository record released as a book uses `type: "book"` for citation exports, independently of its editorial form.

The [geometry volume](content/25242533/volume.json) has two editions of the same deposit. The expanded PDF lives at `expanded/paper.pdf` with a separate `expanded.json` transcript. Both tables of contents use the same ordered headings. Results can include an `indexId` from the authors’ concordance, an `expandedPage` and an `expandedSource` when the numbering differs. Both page references count PDF pages, including front matter. The expanded reading copy has the same pages as the deposit, with the three ZIP attachments distributed separately under Materials alongside the original Zenodo download. Chapter progress is local to each edition and uses the saved chapter percentage when the DOI changes.

The static reader uses these files for each work with a local edition.

- `public/papers/<id>/paper.pdf` is the unchanged manuscript. The reader and the citation metadata use this URL.
- `content/<id>/pages.json` holds per-page text for search, aspect ratios, an outline and PDF destinations. Page numbers start at one. Destination positions are fractions measured from the top of the page.
- `content/<id>/article.html` is optional, reviewed publishing markup. Never inject raw uploads. The current editions use normalized LaTeX converted with Pandoc or adapted arXiv HTML. Equations in math spans are typeset at build time. Section IDs and page coordinates support internal links and the synchronized PDF pane. Keep original figures beside the PDF.
- [References](src/data/references.json) are extracted from the supplied manuscripts. Their links lead back to the corresponding PDF pages. Use the original when verifying notation, author names and bibliographic details.
- Changes to a PDF should be accompanied by refreshed page information, links, citations and any reflowed edition. Preserve old versions in the record. Keep the existing work ID for incoming links.

The [bibliography](https://astrmira.org/papers/) lists all works by date with plain HTML links, individual citations and combined BibTeX and RIS downloads. Each work has a single primary record for academic crawlers. It is the static reader beside the PDF when available, otherwise the English abstract page. Keep the complete abstract visible and use the source's author order. The abstract for arXiv 2609.09867 comes from [DataCite metadata](https://api.datacite.org/dois/10.48550/arxiv.2609.09867). The full text stays on arXiv.

The reader ships the title, authors, abstract and text in HTML. Papers without a reviewed reflowed edition open in PDF mode and offer page-by-page extracted text. Refer to the original PDF for equations, figures and tables. Reader preferences, reading position, highlights and notes stay in the browser.

The build emits RSS, Atom, [llms.txt](https://astrmira.org/llms.txt) and [JSON records](https://astrmira.org/research/index.json). The `textSource` field distinguishes reviewed typesetting, text extracted from PDF, and abstract-only records. [DOI lookup](https://astrmira.org/research/identifiers.json) uses lowercase identifiers including concept and earlier version DOIs. Use the record's `versions` array to find the specific historical document.

#### Search service configuration

The site works without search service credentials. Existing account owners may provide `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` meta tag values in the build environment. The general sitemap is `https://astrmira.org/sitemap-index.xml`. The separate `https://astrmira.org/sitemap-papers.xml` lists only primary academic records. Both are advertised in robots.txt. For IndexNow, set `INDEXNOW_KEY` during the production build to publish the root verification file. After deployment set the same environment variable locally and pass just the changed paper IDs, for example `npm run indexnow -- 25203424`. This is a manual post-deploy action. Building or previewing the site never sends notifications.

Both sitemaps share [page modification dates](src/data/sitemap.ts) from the same Git history. For a paper, the latest commit changing its own record, manuscript or archived files sets `lastmod`. These are the website's content timestamps in UTC. The publication date and the scholarly version dates stay independent. A new paper, a site rebuild or a CSS edit leaves other papers' timestamps alone.

Use a full Git checkout to reproduce the dates locally. Cloudflare Workers Builds fetches missing history when given a shallow checkout. If history is unavailable, the build warns and omits the optional dates. The sitemap index uses the latest date in each generated child sitemap.

#### Discovery and language variants

The [indexing policy](src/data/indexing.ts) is shared by canonical links and the main sitemap. Localized paper views display the same English abstract and link to the same primary academic record. Each topic has a single canonical English URL. Its other URLs retain the selected interface language and link to that same canonical page.

The site welcomes indexing, AI input and model training via the wildcard group in `robots.txt` and the `Content-Signal` response header. Individual works retain their original licenses. There are no user-agent checks.

#### Static Markdown on Cloudflare

Each page ending in a slash has a sibling `index.md`. Open that file directly on any static host. Neutral Markdown routes use English. Explicit language paths use the matching catalog. The reader's `index.md` includes the editorial results index between the abstract and the paper text when available. Use `paper.md` for the transcription alone. Localized overviews carry the abstract, editorial results and source links.

Cloudflare URL Rewrite Rules handle explicit Markdown requests on the production host. Deploy the static files and [headers](public/_headers) first. Use the following filter in a single rule, with dynamic path `concat(http.request.uri.path, "index.md")` and the query string set to Preserve.

```text
(http.host eq "astrmira.org" and http.request.method in {"GET" "HEAD"} and ends_with(http.request.uri.path, "/") and (lower(http.request.headers["accept"][0]) in {"text/markdown" "text/markdown;charset=utf-8" "text/markdown; charset=utf-8"} or starts_with(lower(http.request.headers["accept"][0]), "text/markdown,") or starts_with(lower(http.request.headers["accept"][0]), "text/markdown;q=1") or starts_with(lower(http.request.headers["accept"][0]), "text/markdown; q=1")))
```

This opt-in matches a leading Markdown preference with the default quality or q=1, including the common UTF-8 form. It does not sort arbitrary weighted Accept lists. Browser navigation, bare wildcards and q=0 use HTML. Direct file URLs stay unchanged. Verify that alternating the two representations returns the right Content-Type and `Vary: Accept`. Disabling the rule leaves the direct Markdown links usable.

```sh
curl -I https://astrmira.org/
curl -I -H 'Accept: text/markdown' https://astrmira.org/papers/25297734/
```

### Members

Publish only information the researcher approves for public release. A member needs a stable slug and a name. Role, affiliation, ORCID, website, email and projects are optional. `featured` lists the member's own paper IDs in display order. The complete works list comes from the author credits in the library.

Set `role` to `'independent'` for the localized independent researcher label. Author credits link to profiles by ORCID or an explicit `member` slug. Names alone never link a paper to a researcher.

The engraved mark defaults to a pattern derived from the slug. To art-direct it, set `motif` on the member record. `points` sets the number of tips, `depth` is the fractional shortening of alternating tips, and `twist` is the phase shift in radians across the engraved lines. An optional `constellation` traces a personal signature through a list of SVG coordinates. The profile, directory and paper byline share the same design at different levels of detail.

The repository is public. Keep membership correspondence and unpublished material outside it.
