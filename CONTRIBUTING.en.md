<div align="center">

<a href="CONTRIBUTING.md"><img src="docs/img/lang-ar-off.png" alt="اقرأ هذه الصفحة بالعربية" height="44"></a>&nbsp;&nbsp;<a href="CONTRIBUTING.en.md"><img src="docs/img/lang-en-on.png" alt="English (current language)" height="44"></a>

</div>

# Contributing to Gamedemy

Corrections and new terms are welcome. You do not need to be a programmer to add a term.

## 1. Suggest a term

Open a [new issue](https://github.com/mrAlikhalaf/gamedemy/issues/new/choose) with: the English term, its Arabic name, a one-line explanation, and the chapter it belongs to.

## 2. Add a term yourself

Each chapter can have a file `content/terms/<chapter-id>.json` (chapter ids are listed in `site.json`). Add an entry like this:

```json
{
  "en": "Coyote Time",
  "ar": "مهلة القفز",
  "desc": {
    "ar": "لحظات قصيرة يُسمح فيها بالقفز بعد مغادرة الحافّة.",
    "en": "A short grace period to jump after leaving a ledge."
  },
  "prompt": {
    "ar": "أضِف Coyote Time مقداره 0.1 ثانية.",
    "en": "Add 0.1 seconds of Coyote Time."
  },
  "svg": "<rect x='10' y='70' width='70' height='10' fill='#5DBB63'/>"
}
```

- `prompt` is optional: the ready phrase a reader copies into their AI tool. If you leave it out, the description is used.
- `svg` is optional: the inside of an SVG drawn on a 160×100 board (change the size with `viewBox`). You can reuse the shared robot with `<use href='#robot' x='..' y='..' width='..' height='..'/>`. Without `svg`, the term's first letter is shown until someone draws it.

Then run `python3 build.py app`, open `build/app.ar.html` to see your card, and open a pull request.

## 3. Rules

1. One line that a non-programmer can follow. No jargon inside the explanation of jargon.
2. Original drawings only: nothing traced or taken from a published game, and no brand logos or known characters.
3. Arabic in simple Modern Standard Arabic; the English term spelled as the industry spells it.
4. Both languages, always. A term in one language is not merged.
5. Tool and product names go stale quickly: describe the kind of tool, and keep named examples in the examples list of the AI tools chapter, with the month they were checked. No prices and no version numbers.
6. No secrets, keys or private files in any contribution.

## 4. Bigger changes

New chapters, new labs and changes to the build are welcome too. Open an issue first so we can agree on the shape before you spend time on it.

Before sending a big change, run `LOCAL=1 python3 build.py` and then `python3 tools/check.py`; the check must print `problems: 0`.

## License

By contributing you agree that your code is released under the MIT license and your text and drawings under CC BY 4.0.
