#!/usr/bin/env python3
"""Build the Game-Making Reference.

    python3 build.py app        # build/app.ar.html + build/app.en.html (single-file interactive pages)
    python3 build.py            # the above, then snapshots/ and the static site in dist/ (needs Playwright + Chrome)
    python3 build.py site       # dist/ again from snapshots/, with no browser (after changing site.json or templates)

Step 1 (this file, no dependencies) assembles one interactive page per language from
content/ and src/. Step 2 (tools/prerender.py) opens that page in a headless browser,
lets its scripts draw every card, and writes the static site: one page per chapter and
one page per term.

Languages: Arabic is the source language. New text is written inline as  عربي¦English .
Older text is translated through i18n/en.json (Arabic string -> English string).
"""
import html, json, os, re, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from segs import walk, AR  # noqa: E402

SEP = '¦'


def read(p):
    with open(os.path.join(ROOT, p), encoding='utf8') as f:
        return f.read()


def write(p, s):
    p = os.path.join(ROOT, p)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf8') as f:
        f.write(s)


def load_json(p, default=None):
    try:
        return json.loads(read(p))
    except FileNotFoundError:
        return default


SITE = load_json('site.json')
CHAPTERS = [c for ph in SITE['phases'] for c in ph['chapters']]


# ---------- languages ----------
def nrm(s):
    return re.sub(r'\s+', ' ', s).strip()


class Tr:
    """Turns the bilingual source into one language and reports what is still untranslated."""

    def __init__(self, lang):
        self.lang = lang
        self.table = {nrm(k): v for k, v in (load_json('i18n/en.json', {}) or {}).items()}
        self.names = load_json('snapshots/names.json', {}) or {}
        self.missing = {}

    def seg(self, kind, s):
        if s.rstrip().endswith(SEP):  # same text in every language
            return s.rstrip()[:-1]
        if SEP in s:
            a, b = s.split(SEP, 1)
            return a.rstrip() if self.lang == 'ar' else b.lstrip()
        if self.lang == 'ar':
            return s
        k = nrm(s)
        t = self.table.get(k)
        if t is None:
            t = self.names.get(k)
        if t is None:
            self.missing.setdefault(k, kind)
            return s
        t = s[:len(s) - len(s.lstrip())] + t + s[len(s.rstrip()):]
        if kind == 'js':
            return t.replace('\\', '\\\\').replace('"', '\\"').replace("'", "\\'")
        if kind == 'attr':
            return html.escape(t, quote=True)
        return t.replace('&', '&amp;').replace('<', '&lt;')

    def __call__(self, text):
        return walk(text, self.seg)

    def s(self, text):
        """One plain string (no markup)."""
        return self.seg('text', text)


# ---------- community terms (content/terms/*.json) ----------
def community_cards(cid):
    items = load_json('content/terms/%s.json' % cid, [])
    if not items:
        return ''
    out = ['<h3 class="sub">مصطلحات من المساهمين¦Community terms</h3>', '<div class="grid">']
    for t in items:
        svg = t.get('svg') or ('<text x="80" y="62" text-anchor="middle" font-size="44" font-weight="700" '
                               'fill="#1F4BFF" direction="ltr">%s</text>' % html.escape(t['en'][:1].upper()))
        d = t['desc']
        desc = html.escape(d['ar']) + SEP + html.escape(d['en'])
        p = t.get('prompt') or {'ar': t['en'] + ': ' + d['ar'], 'en': t['en'] + ': ' + d['en']}
        out.append(
            '<article class="card" data-p="%s"><div class="board"><svg viewBox="%s" role="img" aria-label="%s">%s</svg></div>'
            '<div class="meta"><h4>%s <span class="en">%s</span></h4><p>%s</p></div></article>' % (
                html.escape(p['ar'], True) + SEP + html.escape(p['en'], True), t.get('viewBox', '0 0 160 100'),
                html.escape(t['ar'], True) + SEP + html.escape(t['en'], True), svg,
                html.escape(t['ar']) + SEP + html.escape(t['en']), html.escape(t['en']), desc))
    out.append('</div>')
    return '\n'.join(out)


# ---------- page pieces ----------
def chapter_meta(cid):
    src = read('content/chapters/%s.html' % cid)
    m = re.search(r'<h2>(.*?)<span class="en">(.*?)</span>', src, re.S)
    return {'id': cid, 'title': m.group(1).strip(), 'en': m.group(2).strip(), 'src': src}


def home_inner(href):
    """The chapter tiles of the single-file page. Its script fills each cover and count."""
    out = ['<div class="home-in">']
    for ph in SITE['phases']:
        out.append('<h3 class="sub">%s</h3><div class="tiles">' % ph['title'])
        for cid in ph['chapters']:
            c = chapter_meta(cid)
            out.append('<a class="tile" href="%s" data-ch="%s"><span class="cover"></span><strong>%s</strong><small><i></i></small></a>' % (
                href(cid), cid, c['title']))
        out.append('</div>')
    out.append('<nav class="tools"><a href="%s">الفهرس¦Index</a><a href="%s">اختبار¦Quiz</a><a href="%s">طلبي¦My brief</a></nav></div>' % (
        href('az'), href('quiz'), href('brief')))
    return '\n'.join(out)


def chapters_html():
    out = []
    for n, cid in enumerate(CHAPTERS, 1):
        src = chapter_meta(cid)['src'].replace('{{no}}', '%02d' % n)
        out.append('<section class="ch" id="%s">\n%s\n%s\n</section>' % (cid, src, community_cards(cid)))
    return '\n'.join(out)


def head(lang, title, extra=''):
    return ('<!DOCTYPE html>\n<html lang="%s" dir="%s"%s>\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>%s</title>\n' % (
                lang, 'rtl' if lang == 'ar' else 'ltr', extra, title))


FONT_CDN = 'https://cdn.jsdelivr.net/npm/@fontsource/'
FONTS = ''.join('<link rel="stylesheet" href="%s%s.css">\n' % (FONT_CDN, f) for f in (
    'alexandria@5.3.1/600', 'alexandria@5.3.1/700',
    'ibm-plex-sans-arabic@5.3.1/400', 'ibm-plex-sans-arabic@5.3.1/500', 'ibm-plex-sans-arabic@5.3.1/600'))


def css(fonts=True):
    """All styles. The site serves its own font files; the single-file page links them from a CDN instead."""
    return (read('src/css/fonts.css') if fonts else '') + '\n'.join(read('src/css/%s.css' % f) for f in ('app', 'site', 'theme', 'map', 'ux'))


def js_app():
    order = ['00-helpers', '10-generators', 'app-index', '20-toast', '30-brief', '40-labs', '50-sheet', 'app-shell']
    return ('<script>\n(function(){\n"use strict";\n%s\n})();\n</script>\n<script>\n(function(){\n"use strict";\n%s\n})();\n</script>' % (
        read('src/js/art.js'), '\n'.join(read('src/js/%s.js' % f) for f in order)))


def guard(code, pattern):
    """Wrap each section of a script in try/catch so a page that lacks a lab's elements skips that lab."""
    parts = re.split(pattern, code, flags=re.M)
    out = [parts[0]]
    for i in range(1, len(parts), 2):
        out.append('%s\ntry{%s\n}catch(e){}' % (parts[i], parts[i + 1]))
    return '\n'.join(out)


def js_site():
    """The script of the static site: the same labs, guarded, plus the multi-page shell."""
    art = guard(read('src/js/art.js'), r'^(/\* .*? \*/)$')
    labs = guard(read('src/js/40-labs.js'), r'^(/\* -{5,} .*? -{5,} \*/)$')
    gens = 'try{%s\n}catch(e){}' % read('src/js/10-generators.js')
    body = '\n'.join([read('src/js/00-helpers.js'), gens, read('src/js/20-toast.js'), read('src/js/30-brief.js'),
                      labs, read('src/js/50-sheet.js'), read('src/js/site-shell.js')])
    return '(function(){\n%s\n})();\n(function(){\n%s\n})();\n' % (art, body)


def app_page(lang):
    tr = Tr(lang)
    name = SITE['name']
    doc = [head('ar', name), '<meta name="claude:search" content="%s">\n' % SITE['search_blurb'], FONTS,
           '<style>\n%s\n</style>\n</head>\n<body class="at-home">\n' % css(fonts=False), read('src/shell/defs.html'),
           '<div class="wrap">\n<div class="bar" id="bar">\n<input type="search" id="q" placeholder="%s" aria-label="%s" autocomplete="off">\n</div>\n'
           '<p class="found" id="found" hidden></p>\n<main id="main">\n<section class="ch util on" id="home">\n' % (
               SITE['search_placeholder'], SITE['search_label']),
           read('src/shell/hero.html').replace('{{nch}}', str(len(CHAPTERS))).replace('{{nterms}}', '')
           .replace('<p class="eyebrow">', '<p class="wordmark">%s</p>\n    <p class="eyebrow">' % SITE.get('brand', ''), 1),  # the single page has no top bar brand
           home_inner(lambda c: '#' + c), '</section>\n', chapters_html(),
           read('src/shell/az.html'), read('src/shell/quiz.html'), read('src/shell/brief.html'),
           '</main>\n<p class="foot">%s</p>\n</div>\n' % SITE['foot'], read('src/shell/bottom.html'), js_app(), '\n</body>\n</html>\n']
    out = tr(''.join(doc))
    if lang != 'ar':
        alt = load_json('snapshots/alt.json')
        if alt:  # the Arabic name of each term, shown beside the English one
            out = out.replace('<script>', '<script>window.GMR_ALT=%s;</script>\n<script>' % json.dumps(alt, ensure_ascii=False, separators=(',', ':')), 1)
        out = out.replace('<html lang="ar" dir="rtl">', '<html lang="%s" dir="ltr">' % lang, 1)
        out = out.replace('<pre id="briefOut" dir="rtl"', '<pre id="briefOut" dir="ltr"')
    write('build/app.%s.html' % lang, out)
    write('build/missing.%s.json' % lang, json.dumps(tr.missing, ensure_ascii=False, indent=0))
    left = len(tr.missing)
    print('app.%s.html  %d KB%s' % (lang, len(out.encode()) // 1024, '  (%d untranslated strings)' % left if left else ''))
    return tr


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if what == 'app':
        for lg in sys.argv[2:] or SITE['langs']:
            app_page(lg)
    else:
        import prerender
        prerender.main(from_snapshots=(what == 'site'))
