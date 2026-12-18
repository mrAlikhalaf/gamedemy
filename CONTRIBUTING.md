# Contributing · المساهمة

<div dir="rtl">

أهلًا بكل تصحيح وكل مصطلح جديد. لا تحتاج إلى خبرة برمجية لإضافة مصطلح.

</div>

Corrections and new terms are welcome. You do not need to be a programmer to add a term.

## 1. Suggest a term · اقترِح مصطلحًا

Open an issue with: the English term, its Arabic name, a one-line explanation, and the chapter it belongs to.

## 2. Add a term yourself · أضِف المصطلح بنفسك

Each chapter can have a file `content/terms/<chapter-id>.json` (chapter ids are listed in `site.json`). Add an entry:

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
- `svg` is optional: the inside of an SVG drawn on a 160×100 board (change it with `"viewBox"`). You can reuse the shared robot with `<use href='#robot' x='..' y='..' width='..' height='..'/>`. Without `svg`, the term's first letter is shown until someone draws it.

Then run `python3 build.py app` and open `build/app.ar.html` to see your card, and open a pull request.

## 3. Rules · القواعد

1. One line that a non-programmer can follow. No jargon inside the explanation of jargon.
2. Original drawings only: nothing traced or taken from a published game, and no brand logos or known characters.
3. Arabic in Modern Standard Arabic (الفصحى); the English term spelled as the industry spells it.
4. Both languages, always. A term with one language is not merged.
5. Tool and product names go stale quickly: describe the kind of tool, and keep named examples to the "examples" list in the AI tools chapter, with the month they were checked.

## 4. Bigger changes · تعديلات أكبر

New chapters, new labs and changes to the build are welcome too — open an issue first so we can agree on the shape before you spend time on it.

By contributing you agree that your code is released under the MIT license and your text and drawings under CC BY 4.0.
