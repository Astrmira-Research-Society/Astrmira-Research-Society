# Astrmira Research Society

The society’s website introduces its members and their research in Chinese and English. The site is built with HTML, CSS and JavaScript. It includes the fonts and illustrations needed for offline reading.

## Preview

Open [index.html](index.html) in a browser. No installation or build step is required.

To preview the site over HTTP, run the following command from the repository root with Python 3 installed.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open the [Chinese homepage](http://127.0.0.1:8000/) or the [English homepage in dark mode](http://127.0.0.1:8000/?lang=en&theme=dark#home).

## Editing the site

| File | Contents |
| --- | --- |
| [collection.js](collection.js) | Member profiles, preprints, author credits and reading notes |
| [society.js](society.js) | Bilingual page copy, navigation and search |
| [society.css](society.css) and [theme.js](theme.js) | Typography, responsive layouts and theme preferences |
| [plates.js](plates.js) | Geometric illustrations for publications and members |
| [assets/](assets/) | Site images, icons, local fonts and font licenses |

The [design notes](design/notes.md) describe how to regenerate the book and star atlas illustrations. The rendered images are included in the repository.

## Preview status

Profiles marked “Sample” are fictional. The membership page lets visitors draft and copy an introduction locally. It does not send applications. The site currently requests that search engines skip indexing it.
