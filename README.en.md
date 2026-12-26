<div align="center">

<a href="https://company.loloappspro.com/gamedemy/en"><img src="docs/img/hero-en.webp" alt="Gamedemy: the beginner's dictionary of making games with AI" width="100%"></a>

<a href="README.md"><img src="docs/img/lang-ar-off.png" alt="اقرأ هذه الصفحة بالعربية" height="44"></a>&nbsp;&nbsp;<a href="README.en.md"><img src="docs/img/lang-en-on.png" alt="English (current language)" height="44"></a>

</div>

# The beginner's dictionary of making games with AI

You want to make a game with AI tools, but you do not know the words for what you want?
This dictionary gives you the right word: every term has an original drawing, a one-line explanation, and a ready phrase to copy into your AI tool.

It is free and open source, in Arabic and English, and designed for phones first.

<div align="center">

<a href="https://company.loloappspro.com/gamedemy/en"><img src="docs/img/open-en.png" alt="Open the dictionary" height="60"></a>

</div>

## How it works

1. **Pick your term** from the map or from search.
2. **Copy its ready phrase** with one tap.
3. **Paste it into the AI tool** you work with.

<div align="center">

<img src="docs/img/tour-en.webp" alt="Three screens of the dictionary: the chapter map, picture cards, and a term page with a ready phrase" width="100%">

</div>

## What is inside

- **More than 900 terms** in 30 chapters, each with its own page and an original drawing.
- **One map** that puts the chapters in the order a game is made, from the idea to the store.
- **A ready phrase for every term**, and a "My brief" page that collects the phrases you picked into one prompt.
- **Live 3D scenes** the reader controls: the robot, the camera, the lighting and the motion.
- **Search in Arabic and English** with picture results and spelling suggestions.
- **Step-by-step guides**, an A-Z index and a short quiz.
- **Light and dark modes**, and a layout made for wide screens.

<div align="center">

<img src="docs/img/features-en.webp" alt="Three more screens: search results, a live 3D scene, and dark mode" width="100%">

</div>

## The chapter map

There are 30 chapters in 7 worlds, in the order a game is made:

| World | Chapters |
| --- | --- |
| 1. Start here | Step-by-step guides, Your first complete game, Game engines, Game jams and fast prototypes |
| 2. Working with AI | Working with AI, Prompt patterns, AI tools |
| 3. Idea and planning | Game genres, Game design, Level design, Working documents |
| 4. Art | Art styles, Characters, Environment, 3D models, Lighting, Camera, Colours |
| 5. Interface and feel | Interface, Motion, Audio |
| 6. Build and test | Delivery files, Tech, Enemy AI, Roblox for beginners, Testing |
| 7. Launch and growth | Store and launch, Monetization, Metrics, Running the live game |

## Who it is for

- Anyone making a first game with AI tools without writing the code themselves.
- Anyone who knows what they want but not what it is called: the picture comes first, then the name.
- Anyone working with an artist or a programmer who wants to speak their language.

## Privacy

The site is static pages: no account and no sign-up.
The site itself runs no AI model and sends nothing the reader types to any service.
Search and the "My brief" page work inside the browser.

## Run it on your computer

Python 3.9 or newer is enough. A local copy needs no other package:

```bash
git clone https://github.com/mrAlikhalaf/gamedemy.git
cd gamedemy
LOCAL=1 python3 build.py site
python3 -m http.server --directory dist 8000
```

Then open `http://localhost:8000/en/index.html` in your browser.

The other commands:

| Command | What it does |
| --- | --- |
| `python3 build.py site` | Builds the `dist` folder, ready to publish, from `snapshots`, with no browser |
| `python3 build.py app` | Builds two single-file pages in `build` for a quick preview |
| `python3 build.py` | Full build after changing content or drawings; needs [Playwright](https://playwright.dev/python/) with Chrome |
| `LOCAL=1 python3 build.py` | The same full build, with links that work on your computer |
| `python3 tools/check.py` | Checks for errors and for anything wider than a phone screen, after a `LOCAL=1` build |
| `tools/deploy.sh /path/to/site/folder` | Copies `dist` to the site folder |

Before publishing, put your site address in `site.json` (`site_url`) and the repository address (`repo_url`), then run `python3 build.py site`. They produce the canonical and hreflang links and `sitemap.xml`.

## How the project is organised

| Path | What it holds |
| --- | --- |
| `site.json` | Name, description, languages, and the order of chapters inside the worlds |
| `content/chapters/` | One file per chapter: its panels and card grids |
| `content/terms/` | Community terms, the easiest way to add a term |
| `content/aliases.json` | Other common names of terms, so that search finds them |
| `src/js/art.js` | The drawings: small functions that build each card's SVG |
| `src/js3d/scenes.js` | The live 3D scenes, built on Three.js |
| `src/css/` | The look: colours in `theme.css`, the map in `map.css` |
| `i18n/en.json` | English for the older Arabic text |
| `snapshots/` | The rendered chapters and terms, so the site builds without a browser |
| `build.py` and `tools/` | Build, checks and deploy |
| `docs/img/` | The pictures on this page |

Arabic is the source language. New text is written as `عربي¦English`: the build takes the first part for Arabic and the second for English.

## Contributing

Every correction and every new term is welcome, and you do not need to be a programmer to add a term.
Read the [contributing guide](CONTRIBUTING.en.md), or open a [new issue](https://github.com/mrAlikhalaf/gamedemy/issues/new/choose) with the term you think is missing.

## License

- Code: [MIT](LICENSE).
- Text and drawings: [CC BY 4.0](LICENSE-CONTENT.md).

Every drawing was made for this reference; none is taken from a published game.

## About

Gamedemy is a project by [Lolo Apps Software](https://company.loloappspro.com).

- Product page: [company.loloappspro.com/products/gamedemy](https://company.loloappspro.com/products/gamedemy)
- Contact: [ali@loloappspro.com](mailto:ali@loloappspro.com)
