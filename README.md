<div dir="rtl">

# Gamedemy

**Gamedemy** قاموس المبتدئين في صناعة الألعاب بالذكاء الاصطناعي: مرجع بصري مفتوح المصدر، بالعربية والإنجليزية، لكل من يصنع لعبة هاتف دون أن يكتب الكود بنفسه.
لكل مصطلح رسم أو مختبر حيّ يُجرَّب باللمس، وشرح في سطر، وجملة جاهزة تُنسخ إلى أداة الذكاء الاصطناعي.

- **26 فصلًا** بترتيب صناعة اللعبة: أدلّة عملية ومحرّكات الألعاب، ثم العمل مع الذكاء الاصطناعي، ثم الفكرة والفنّ والواجهة والبناء والنشر.
- **أكثر من 500 مصطلح**، لكلٍّ منها صفحة خاصّة.
- بحث، وفهرس أبجدي، واختبار، وصفحة «طلبي» تجمع الجمل في طلب واحد.
- موقع ثابت بلا خادم ولا قاعدة بيانات: يُرفع إلى أيّ استضافة أو مجلّد.

</div>

# Gamedemy

**Gamedemy** is the beginner's dictionary of making games with AI: an open-source visual reference, in Arabic and English, for anyone making a mobile game without writing the code themselves.
Every term has a drawing or a hands-on lab, a one-line explanation, and a ready phrase to paste into an AI tool.

- **26 chapters** in the order a game is made: step-by-step guides and game engines, then working with AI, then idea, art, interface, build and launch.
- **500+ terms**, each with its own page.
- Search, an A–Z index, a quiz, and a "My brief" page that collects phrases into one prompt.
- A static site: no server, no database. It can be uploaded to any host or folder.

## Build

Requirements: Python 3.9+. A full rebuild after content changes also needs [Playwright](https://playwright.dev/python/) with Chrome or Chromium.

```bash
python3 build.py site         # dist/ from the committed snapshots/ — no dependencies, enough to deploy
python3 build.py app          # build/app.ar.html and build/app.en.html (single-file pages, no dependencies)

pip install playwright
python3 build.py              # full build after changing content: refreshes snapshots/ and dist/
LOCAL=1 python3 build.py      # same, with links that open straight from disk
python3 tools/check.py        # phone-width checks on a LOCAL=1 build
tools/deploy.sh /path/to/site/folder
```

Set `CHROME=/path/to/chrome` if the browser is not found.
Before publishing, put the site address in `site.json` (`site_url`, for canonical links, `hreflang` and the sitemap) and the repository address (`repo_url`). All links inside the site are relative, so `dist/` works at a domain root or in any sub-folder.

## How it is organised

| Path | What it holds |
| --- | --- |
| `site.json` | Site name, languages, and the order of chapters |
| `content/chapters/*.html` | One file per chapter: its panels, labs and card grids |
| `content/terms/*.json` | Community terms, one file per chapter — the easiest place to contribute |
| `content/covers.json` | Home-page cover drawings for chapters that open with a lab instead of a card |
| `src/js/art.js` | The drawings: a small helper language that builds each card's SVG |
| `src/js/40-labs.js` | The interactive labs |
| `src/css/` | Styles |
| `i18n/en.json` | English for the older Arabic text (Arabic string → English string) |
| `snapshots/` | The rendered chapters and terms, so the site can be rebuilt without a browser |
| `build.py`, `tools/` | The build, checks and deploy script |

Arabic is the source language. New text is written inline as `عربي¦English`; the build keeps the left side for Arabic and the right side for English.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The short version: add an entry to `content/terms/<chapter>.json` and open a pull request, or open an issue with the term you think is missing.

## License

Code: [MIT](LICENSE). Text and drawings: [CC BY 4.0](LICENSE-CONTENT.md).
All drawings were made for this reference; none is taken from a published game.
