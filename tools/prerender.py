"""Step 2 of the build: open the single-file page in a headless browser and write the static site.

Needs:  pip install playwright   (and a Chrome/Chromium; set CHROME=/path/to/chrome if not found)
Set LOCAL=1 to write links that end in index.html, so dist/ can be opened straight from disk.
"""
import hashlib, html, json, os, posixpath, re, shutil, sys
from urllib.parse import urlparse
import build
from build import ROOT, SITE, CHAPTERS, read, write

LOCAL = bool(os.environ.get('LOCAL'))
IDX = 'index.html' if LOCAL else ''
# content/covers.json: a home-page drawing for a chapter whose first block is a lab, not a card
COVERS = json.loads(read('content/covers.json'))
# content/aliases.json: other names people type for a term (English name -> list); search matches them, pages do not show them
ALIASES = {k.lower(): v for k, v in json.loads(read('content/aliases.json')).items()}
# In Arabic text a run such as 160×100, 60-30-10, 16:9 or 9-Slice is drawn right to left and reads reversed.
# Each run is wrapped in the invisible marks U+2066 ... U+2069 so it keeps its own left-to-right order.
RUN = re.compile(r'(?<![\w\u2066.\-])(\d+(?:[.,]\d+)?(?:\s?[×:/–-]\s?\d+(?:[.,]\d+)?)+|\d+-[A-Za-z][\w-]*|[A-Za-z]+-\d+\w*)(?![\w\u2069])')


def isolate(page_html):
    head, sep, body = page_html.partition('<body')
    return head + sep + re.sub(r'>([^<>]+)<', lambda m: '>' + RUN.sub('\u2066\\1\u2069', m.group(1)) + '<', body)


# site.json "clean_urls": true is for a host that strips the trailing slash from every address (company.loloappspro.com):
# relative links would then resolve one folder too high, so every link is written as an absolute path without the slash.
CLEAN = bool(SITE.get('clean_urls') and SITE.get('site_url')) and not LOCAL
BASE = (urlparse(SITE.get('site_url') or '/').path.rstrip('/') + '/') if CLEAN else ''
SKIP = ('http:', 'https:', '//', '#', '/', 'mailto:', 'data:', 'tel:')


def clean(u):
    """A public address in the host's style."""
    return u.rstrip('/') if CLEAN else u


def absolute(page_html, rel):
    """Rewrite the relative href/src of a page that lives at BASE + rel."""
    def fix(m):
        url = m.group(2)
        if not url or url.startswith(SKIP):
            return m.group(0)
        path, sep, frag = url.partition('#')
        return '%s="%s%s%s"' % (m.group(1), posixpath.normpath(posixpath.join(BASE + rel, path)), sep, frag)
    return re.sub(r'\b(href|src)="([^"]*)"', fix, page_html)


def version():
    """A short stamp of everything the browser caches, added to file addresses so a new build is never served stale."""
    h = hashlib.sha1((build.css() + build.js_site() + read('src/js3d/scenes.js')).encode('utf8'))
    for l in SITE['langs']:
        h.update(read('snapshots/%s.json' % l).encode('utf8'))
    for d in ('img', 'img/share', 'vendor'):
        for f in sorted(os.listdir(os.path.join(ROOT, 'src', d))):
            path = os.path.join(ROOT, 'src', d, f)
            if os.path.isfile(path):
                with open(path, 'rb') as fh:
                    h.update(fh.read())
    return h.hexdigest()[:8]


V = '?v=' + version()
# site.json "noindex": true keeps a preview out of search engines until launch
NOINDEX = '<meta name="robots" content="noindex, nofollow">\n' if SITE.get('noindex') else ''
BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'
UTIL = {'home': '', 'az': 'a-z/', 'quiz': 'quiz/', 'brief': 'brief/'}

EXTRACT = r"""
(alt) => {
  function txt(s){return (s||'').replace(/\s+/g,' ').trim();}
  function clean(el){var c=el.cloneNode(true);c.querySelectorAll('.act,.chnav,.rdc').forEach(function(n){n.remove();});
    c.querySelectorAll('.card').forEach(function(n){n.removeAttribute('tabindex');n.removeAttribute('role');n.classList.remove('picked');});return c;}
  // the text of an element without its English tag, which always stands last (the title may hold the same word earlier)
  function less(t,s){var i=s?t.lastIndexOf(s):-1;return i<0?t:t.slice(0,i)+t.slice(i+s.length);}
  var out=[];
  document.querySelectorAll('#main .ch:not(.util)').forEach(function(sec,ci){
    var seen={},slugs={},terms=[],blocks=[],bmap=new Map(),labels=[],hosts=[];
    function add(en,name,host,label){
      en=txt(en);name=txt(name);var k=en.toLowerCase();
      if(!en||seen[k]||en.charAt(0)==='#'||!/[a-z]/i.test(en))return;seen[k]=1;
      var slug=k.replace(/&/g,' and ').replace(/\+/g,' plus ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'term';
      if(slugs[slug]){var n=2;while(slugs[slug+'-'+n])n++;slug+='-'+n;}slugs[slug]=1;
      var card=host.closest('.card'),isCard=!!(card&&card.querySelector('.board')&&host.tagName==='H4');
      var block=isCard?card:(host.closest('.panel')||card),desc='';
      if(isCard){var p=card.querySelector('.meta p');desc=p?txt(p.textContent):'';}
      else if(host.tagName==='LI'){var c=host.cloneNode(true);c.querySelectorAll('b,.en,.act').forEach(function(n){n.remove();});desc=txt(c.textContent);}
      if(!desc&&block){var lead=block.querySelector(':scope > p:not(.note)');desc=lead?txt(lead.textContent):'';}
      var pe=host.closest('[data-p]'),bi=-1;
      if(block){if(!bmap.has(block)){bmap.set(block,blocks.length);blocks.push(block);}bi=bmap.get(block);}
      if(!host.id)host.id='term-'+slug;
      terms.push({en:en,name:name||en,slug:slug,desc:desc,p:pe?pe.getAttribute('data-p'):'',card:isCard,anchor:host.id,b:bi});
      labels.push(label);hosts.push(host);
    }
    sec.querySelectorAll('.en').forEach(function(s){if(s.closest('h2'))return;var host=s.parentNode,name;
      if(host.tagName==='LI'){var b=host.querySelector('b');name=b?b.textContent:'';}else name=less(host.textContent,s.textContent);
      add(s.textContent,name,host,s);});
    sec.querySelectorAll('.chip small, .opt small').forEach(function(s){add(s.textContent,less(s.parentNode.textContent,s.textContent),s.parentNode,s);});
    if(alt){var a=alt[ci]||[];terms.forEach(function(t,i){if(a[i]&&a[i]!==t.en){labels[i].textContent=a[i];labels[i].setAttribute('lang','ar');labels[i].setAttribute('dir','rtl');t.alt=a[i];}});}
    var bh=blocks.map(function(b){var c=clean(b);if(b.classList.contains('card')){var bd=c.querySelector('.board');return bd?bd.outerHTML:'';}return c.outerHTML;});
    terms.forEach(function(t,i){if(!t.card)return;var h=hosts[i],n=h.firstChild;if(n&&n.nodeType===3){var a2=document.createElement('a');a2.className='tl';a2.setAttribute('href','@@'+t.slug+'/');a2.textContent=n.textContent.trim();h.replaceChild(a2,n);h.insertBefore(document.createTextNode(' '),a2.nextSibling);}});
    var h2=sec.querySelector('h2'),e2=h2.querySelector('.en'),intro=sec.querySelector('.ch-head p');
    out.push({id:sec.id,title:txt(less(h2.textContent,e2?e2.textContent:'')),en:e2?txt(e2.textContent):'',intro:intro?txt(intro.textContent):'',
      html:clean(sec).innerHTML,terms:terms,blocks:bh,cover:(function(){var b=sec.querySelector('.card .board')||sec.querySelector('.board');return b?clean(b).outerHTML:'';})()});
  });
  var sug=["t-outline","t-side","p-limited","p-contrast","p-uirules","lab-ease","p-btn"].map(function(id){var el=document.getElementById(id);return el?el.getAttribute('data-p'):'';}).filter(Boolean);
  return {chapters:out,suggest:sug};
}
"""


def chrome():
    for p in (os.environ.get('CHROME'), '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'):
        if p and os.path.exists(p):
            return p
    return None


def extract(browser, lang, alt):
    page = browser.new_page(viewport={'width': 412, 'height': 900})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script('window.GMR_PRERENDER=1')
    page.goto('file://' + os.path.join(ROOT, 'build', 'app.%s.html' % lang))
    page.wait_for_timeout(600)
    data = page.evaluate(EXTRACT, alt)
    page.close()
    if errors:
        raise SystemExit('script errors in app.%s.html: %s' % (lang, errors[:3]))
    return data


def esc(s):
    return html.escape(s, quote=True)


MORE = json.loads(read('content/more.json'))  # longer explanations of the terms people search for most, by English name
PRODUCTS = {'Unity', 'Godot', 'Unreal Engine', 'GameMaker', 'Construct', 'Defold', 'Cocos Creator', 'Phaser', 'itch.io', 'butler'}


def question(lang, chapter, term):
    """The page title of a term as the question people type into a search engine; '' when the name does not fit one (guides, steps)."""
    name, en = term['name'], term['en']
    if chapter in ('guides', 'first-game') or re.search('[?؟:]', name + en):
        return ''
    if lang == 'ar':
        both = name if name.lower() == en.lower() else '%s (%s)' % (name, en)
        return ('ما هو %s؟' % en if en in PRODUCTS else 'ما معنى %s؟' % both) + ' شرح بالصور'
    if en in PRODUCTS:
        return 'What Is %s?' % en
    plural = en.endswith('s') and not re.search(r'(ss|us|is|as|ics|Sports)$|^(Remove|Restore|Apply) ', en)
    return 'What %s %s Mean in %s?' % ('Do' if plural else 'Does', en, 'AI' if chapter.startswith('ai-') else 'Games')


def strip_ids(s):
    return re.sub(r'\sid="[^"]*"', '', s)


class Site:
    def __init__(self, lang, data, tr):
        self.lang, self.data, self.tr = lang, data, tr
        self.other = [l for l in SITE['langs'] if l != lang]
        self.name = tr.s(SITE['name'])
        self.brand = tr.s(SITE.get('brand') or 'Gamedemy¦')  # short name for inner page titles
        self.defs = read('src/shell/defs.html')
        self.bottom = tr(read('src/shell/bottom.html'))
        self.count = sum(len(c['terms']) for c in data['chapters'])

    def T(self, s):
        return self.tr.s(s)

    def link(self, root, rel):
        return root + rel + IDX if (rel or IDX) else (root or './')

    def url(self, rel):
        return clean(SITE['site_url'].rstrip('/') + '/' + rel)

    def crumbs(self, *steps):
        """Breadcrumb list for structured data: (name, rel) pairs, the last one being the page itself."""
        items = [{'@type': 'ListItem', 'position': 1, 'name': self.brand, 'item': self.url(self.lang + '/')}]
        for name, rel in steps:
            items.append({'@type': 'ListItem', 'position': len(items) + 1, 'name': name, 'item': self.url(rel)})
        return {'@type': 'BreadcrumbList', 'itemListElement': items}

    def page(self, rel, title, desc, content, tab='', cls='', attrs='', cur='', ld=None):
        lang, T = self.lang, self.T
        root = '../' * rel.count('/')
        L = lambda r: self.link(root, r)  # noqa: E731
        self._root = root
        sub = rel[len(lang) + 1:]
        head = [build.head(lang, esc(title), ' data-root="%s" data-v="%s"' % (BASE if CLEAN else root, V[3:])), '<meta name="description" content="%s">\n' % esc(desc[:300])]
        if SITE.get('site_url'):
            base = SITE['site_url'].rstrip('/') + '/'
            head.append('<link rel="canonical" href="%s">\n' % clean(base + rel))
            for l in SITE['langs']:
                head.append('<link rel="alternate" hreflang="%s" href="%s">\n' % (l, clean('%s%s/%s' % (base, l, sub))))
            head.append('<link rel="alternate" hreflang="x-default" href="%s">\n' % clean('%s%s/%s' % (base, SITE['langs'][0], sub)))
        # optional visit statistics: one script file of the host site (site.json "analytics_src"); never in a build opened from disk
        if SITE.get('analytics_src') and not os.environ.get('LOCAL'):
            head.append('<script src="%s" defer></script>\n' % esc(SITE['analytics_src']))
        # the personal brief page has no content of its own: never indexed, and left out of the sitemap
        head.append(NOINDEX or ('<meta name="robots" content="noindex, follow">\n' if sub == 'brief/' else ''))
        # every page has exactly one h1: a page whose title was written as h2 (chapters, A-Z, quiz) gets it promoted
        if '<h1' not in content:
            content = re.sub(r'<h2(\b[^>]*)>(.*?)</h2>', r'<h1\1>\2</h1>', content, count=1, flags=re.S)
        img = root + 'assets/img/'
        head.append('<link rel="icon" href="%sfavicon.svg%s" type="image/svg+xml">\n<link rel="icon" href="%sfavicon-32.png%s" sizes="32x32" type="image/png">\n'
                    '<link rel="apple-touch-icon" href="%sapple-touch-icon.png%s">\n<meta name="theme-color" content="#FFCFA8" media="(prefers-color-scheme: light)">\n'
                    '<meta name="theme-color" content="#4A2140" media="(prefers-color-scheme: dark)">\n<script src="%sassets/theme.js%s"></script>\n' % (img, V, img, V, img, V, root, V))
        head.append('<meta property="og:type" content="website">\n<meta property="og:site_name" content="Gamedemy">\n<meta property="og:title" content="%s">\n'
                    '<meta property="og:description" content="%s">\n<meta property="og:locale" content="%s">\n<meta name="twitter:card" content="summary_large_image">\n' % (
                        esc(title), esc(desc[:200]), {'ar': 'ar_AR', 'en': 'en_US'}.get(lang, lang)))
        if SITE.get('site_url'):
            # a chapter and its terms share the picture of the chapter (tools/brand.py), every other page the general one
            shot = 'share/%s-%s.jpg' % (cur, lang)
            if not cur or not os.path.isfile(os.path.join(ROOT, 'src', 'img', shot)):
                shot = 'share-%s.png' % lang
            head.append('<meta property="og:url" content="%s">\n<meta property="og:image" content="%sassets/img/%s%s">\n'
                        '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n' % (
                            clean(SITE['site_url'].rstrip('/') + '/' + rel), SITE['site_url'].rstrip('/') + '/', shot, V))
        head.append('<link rel="stylesheet" href="%sassets/site.css%s">\n</head>\n' % (root, V))
        bottom = self.bottom
        for k, v in UTIL.items():
            bottom = bottom.replace('href="#%s"' % k, 'href="%s"' % L(lang + '/' + v))
        bottom = bottom.replace(' class="on"', '').replace('data-t="%s"' % tab, 'data-t="%s" class="on"' % tab)
        langs = ''.join('<a class="lang" href="%s" hreflang="%s" lang="%s">%s</a>' % (
            L(o + '/' + sub), o, o, {'ar': 'العربية', 'en': 'English'}.get(o, o)) for o in self.other)
        # light / dark switch: the moon shows in light mode, the sun in dark mode (CSS), the choice is kept by assets/theme.js
        langs += ('<button type="button" class="sbtn thm" data-thm aria-pressed="false" aria-label="%s">'
                  '<svg viewBox="0 0 24 24" class="i-moon" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5z"/></svg>'
                  '<svg viewBox="0 0 24 24" class="i-sun" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg>'
                  '</button>' % esc(T('الوضع الداكن¦Dark mode')))
        repo = SITE.get('repo_url')
        # the publisher's own site, in the reader's language
        by = '<a class="by" href="https://company.loloappspro.com%s">%s</a>' % (
            '/ar' if lang == 'ar' else '/', T('مشروع من لولو ابس للبرمجيات¦A project by Lolo Apps Software'))
        foot = '<p class="foot">%s<br>%s<br><a href="%s">%s</a>%s</p>' % (
            T(SITE['foot']), by, L(lang + '/contribute/'), T('ساهِم في المرجع · الترخيص¦Contribute · License'),
            (' · <a href="%s">GitHub</a>' % esc(repo) if repo else '') +
            ' · <button type="button" class="thm-t" data-thm><span class="thm-d">%s</span><span class="thm-l">%s</span></button>' % (
                T('الوضع الداكن¦Dark mode'), T('الوضع الفاتح¦Light mode')))
        body = ['<body class="%s"%s>\n' % (cls, attrs), self.defs, self.sidebar(L, cur, tab, langs), '<div class="wrap">\n<div class="bar" id="bar">\n<div class="bar-top"><a class="brand" href="%s">%s</a>%s</div>\n' % (
            L(lang + '/'), self.brand_html(L), langs +
            '<button type="button" class="sbtn" id="sBtn" aria-label="%s"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg></button>' % esc(T('بحث¦Search'))),
            '<input type="search" id="q" placeholder="%s" aria-label="%s" autocomplete="off">\n</div>\n<div id="results" class="results" hidden></div>\n' % (
                esc(T(SITE['search_placeholder'])), esc(T(SITE['search_label']))),
            '<main id="main">\n', content, '\n</main>\n', foot, '\n</div>\n', bottom,
            '<script src="%sassets/site.%s.js%s" defer></script>\n</body>\n</html>\n' % (root, lang, V)]
        doc = ''.join(head) + ''.join(body)
        if lang == 'ar':
            doc = isolate(doc)
        doc = absolute(doc, rel) if CLEAN else doc
        if ld and SITE.get('site_url'):
            # structured data goes in last, so the direction marks and link rewriting above never touch it
            data = json.dumps({'@context': 'https://schema.org', '@graph': ld(self)}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
            doc = doc.replace('</head>', '<script type="application/ld+json">%s</script>\n</head>' % data, 1)
        write('dist/' + rel + 'index.html', doc)

    # ----- pages -----
    def home(self):
        lang, T, tr = self.lang, self.T, self.tr
        by = {c['id']: c for c in self.data['chapters']}
        xs = [73, 50, 27, 50] if lang == 'ar' else [27, 50, 73, 50]
        total, y, k, rows, chips, pts = len(CHAPTERS), 0, 0, [], [], []
        here = '<span class="here %%s" aria-hidden="true"><svg viewBox="0 0 120 120"><use href="#robot"/></svg><em>%s</em></span>' % T('أنت هنا¦You are here')
        # Phone: one road. The heights below (58 banner, 170 stop, 24 gap) are fixed in ux.css, so the road can be drawn here.
        for wi, ph in enumerate(SITE['phases']):
            nodes = []
            y += 58
            for cid in ph['chapters']:
                c = by[cid]
                x = xs[k % 4]
                k += 1
                pts.append((x * 3.9, y + 46))
                n = len(c['terms'])
                nodes.append('<a class="node%s" href="%s/%s" data-ch="%s" data-no="%d" data-title="%s" style="--x:%d%%"><b class="no">%d</b>%s<strong>%s</strong><small>%d %s</small>%s</a>' % (
                    ' now' if k == 1 else '', cid, IDX, cid, k, esc(c['title']), x, k, self.cover(c), esc(c['title']), n,
                    T('مصطلحات¦terms') if 3 <= n <= 10 else T('مصطلحًا¦terms'), here % ('r' if x <= 50 else 'l')))
                y += 170
            y += 24
            rows.append('<section class="wrow" id="w%d"><h2 class="world"><span><i>%d</i>%s</span><small>%s</small></h2><div class="wtrack">%s</div></section>' % (
                wi + 1, wi + 1, T(ph['title']), T('%s من %s¦%s of %s') % ('<b data-wd="%s">0</b>' % ','.join(ph['chapters']), '<b>%d</b>' % len(ph['chapters'])), ''.join(nodes)))
            chips.append('<a href="#w%d"><i>%d</i>%s</a>' % (wi + 1, wi + 1, T(ph['title'])))

        def seg(a, b):
            m = (b[1] - a[1]) / 2
            return '<path d="M%.0f %.0f C%.0f %.0f %.0f %.0f %.0f %.0f"/>' % (a[0], a[1], a[0], a[1] + m, b[0], b[1] - m, b[0], b[1])
        segs = ''.join(seg(a, b) for a, b in zip(pts, pts[1:]))
        road = '<svg class="road" viewBox="0 0 390 %d" preserveAspectRatio="none" aria-hidden="true" style="height:%dpx">%s</svg>' % (
            y, y, ''.join('<g class="r%d">%s</g>' % (i, segs) for i in range(4)))
        first = by[SITE['phases'][0]['chapters'][0]]
        how = '<ol class="how"><li><b>1</b><span>%s</span></li><li><b>2</b><span>%s</span></li><li><b>3</b><span>%s</span></li></ol>' % (
            T('اختر مصطلحًا¦Pick a term'), T('انسخ جملته الجاهزة¦Copy its ready phrase'), T('الصقها في أداة الذكاء الاصطناعي¦Paste it into your AI tool'))
        entry = ('<div class="entry"><a class="e new" href="%s/%s"><span class="b">%s</span><span><small>%s</small><strong>%s</strong></span></a>'
                 '<a class="e cont" id="goA" href="%s/%s"><span class="b" id="goC">%s</span><span><small>%s</small><strong id="goT">%s</strong><span class="pbar"><i id="goB"></i></span></span></a></div>' % (
                     first['id'], IDX, self.cover(first), T('أنا جديد تمامًا¦I am completely new'), esc(first['terms'][0]['name']),
                     first['id'], IDX, self.cover(first), T('تابع من محطّتك: %s من %s¦Continue from your stop: %s of %s') % ('<b id="goN">1</b>', '<b>%d</b>' % total), esc(first['title'])))
        tools = '<nav class="tools"><a href="a-z/%s">%s</a><a href="quiz/%s">%s</a><a href="contribute/%s">%s</a></nav>' % (
            IDX, T('الفهرس¦Index'), IDX, T('اختبار¦Quiz'), IDX, T('ساهِم¦Contribute'))
        hero = tr(read('src/shell/hero.html')).replace('{{nch}}', str(total)).replace('{{nterms}}', str(self.count))
        self.page(lang + '/', self.name, T('قاموس مصوَّر مجاني للمبتدئين: أكثر من %d مصطلح في صناعة الألعاب بالذكاء الاصطناعي، لكل مصطلح رسم وشرح في سطر وجملة جاهزة تنسخها إلى أداة الذكاء الاصطناعي.¦A free picture dictionary for beginners: more than %d terms of making games with AI, each with a drawing, a short explanation and a ready phrase for your AI tool.') % (self.count // 100 * 100),
                  '<section class="ch util on" id="home">\n<div class="home-top"><div class="home-side">%s\n%s</div>\n%s</div>\n<nav class="wjump" aria-label="%s">%s</nav>\n'
                  '<div class="map" id="map">%s%s</div>\n%s\n</section>' % (
                      hero, how, entry, esc(T('العوالم¦Worlds')), ''.join(chips), road, ''.join(rows), tools), 'home', 'at-home', ld=lambda S: [{
            '@type': 'WebSite', '@id': S.url(lang + '/') + '#site', 'name': S.brand, 'alternateName': S.name, 'url': S.url(lang + '/'),
            'description': T(SITE['tagline']), 'inLanguage': lang,
            'publisher': {'@type': 'Organization', 'name': T('لولو ابس للبرمجيات¦Lolo Apps Software'), 'url': 'https://company.loloappspro.com'}}])

    def cover(self, c):
        cv = COVERS.get(c['id'])
        if cv:
            return ('<div class="board flush"><svg viewBox="0 0 120 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="%s">%s</svg></div>'
                    % (esc(self.T(cv['label'])), cv['svg']))
        return strip_ids(c.get('cover') or '<div class="board"></div>').replace(' banner', '')

    def sidebar(self, L, cur, tab, langs):
        """The fixed side panel of wide screens: brand, search slot, main pages, and the worlds with their progress."""
        lang, T = self.lang, self.T
        by = {c['id']: c for c in self.data['chapters']}
        nav = ''.join('<a href="%s"%s><svg viewBox="0 0 24 24" aria-hidden="true">%s</svg><span>%s</span>%s</a>' % (
            L(lang + '/' + rel), ' class="on"' if tab == key else '', icon, T(label), '<b class="bn" hidden>0</b>' if key == 'brief' else '')
            for key, rel, label, icon in (
                ('home', '', 'الخريطة¦Map', '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z"/><path d="M9 4v14M15 6v14"/>'),
                ('az', 'a-z/', 'الفهرس الأبجدي¦A–Z index', '<path d="M4 18l4-11 4 11M5.5 14h5M14 8h6l-6 9h6"/>'),
                ('quiz', 'quiz/', 'اختبر نفسك¦Quiz', '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1 1-1.1 1.8M12 16.5v.2"/>'),
                ('brief', 'brief/', 'طلبي¦My brief', '<rect x="5" y="4" width="14" height="16" rx="2.5"/><path d="M9 9h6M9 13h6M9 17h3"/>')))
        ws = []
        for wi, ph in enumerate(SITE['phases']):
            is_open = cur in ph['chapters']
            ws.append('<a class="w%s" href="%s#w%d"><i>%d</i><span>%s</span><small><b data-wd="%s">0</b>/<b>%d</b></small></a>' % (
                ' open' if is_open else '', L(lang + '/'), wi + 1, wi + 1, T(ph['title']), ','.join(ph['chapters']), len(ph['chapters'])))
            if is_open:
                ws.append('<div class="wc">%s</div>' % ''.join('<a%s href="%s" data-ch="%s">%s</a>' % (
                    ' class="on"' if x == cur else '', L('%s/%s/' % (lang, x)), x, esc(by[x]['title'])) for x in ph['chapters']))
        return ('<aside class="side2"><a class="brand" href="%s">%s</a><div class="find-slot"></div><nav class="snav">%s</nav>'
                '<p class="slbl">%s</p><nav class="wl">%s</nav><div class="side-foot">%s</div></aside>\n' % (
                    L(lang + '/'), self.brand_html(L), nav, T('العوالم¦Worlds'), ''.join(ws), langs))

    def brand_html(self, L):
        return '<img src="%sassets/img/favicon.svg%s" alt="" width="30" height="30">%s' % (self._root, V, self.T(SITE.get('brand') or 'Gamedemy¦').replace(
            'Gamedemy', '<span dir="ltr">Game<i>demy</i></span>'))

    def chapters(self):
        lang, T = self.lang, self.T
        chs = self.data['chapters']
        ids = set(CHAPTERS)
        for i, c in enumerate(chs):
            body = c['html'].replace('href="@@', 'href="')
            if LOCAL:
                body = re.sub(r'(class="tl" href="[^"]*/)"', r'\1index.html"', body)
            body = re.sub(r'href="#(\w+)"', lambda m: 'href="../%s%s"' % (m.group(1) + '/' if m.group(1) in ids else UTIL[m.group(1)], IDX)
                          if (m.group(1) in ids or m.group(1) in UTIL) else m.group(0), body)
            tl = ''.join('<li><a href="%s/%s"><span class="nm">%s</span><span class="en"%s>%s</span></a></li>' % (
                             t['slug'], IDX, esc(t['name']), ' lang="ar" dir="rtl"' if t.get('alt') else '', esc(t.get('alt') or t['en']))
                         if t['name'].lower() != t['en'].lower() or t.get('alt') else
                         '<li><a href="%s/%s"><span class="nm">%s</span></a></li>' % (t['slug'], IDX, esc(t['en'])) for t in c['terms'])
            # An ordered index instead of a cloud of pills: equal cells in the order of the chapter, folded until asked for.
            terms = '<details class="cidx"><summary><span>%s</span><b>%d</b></summary><ul class="tlist">%s</ul></details>' % (
                T('فهرس مصطلحات الفصل¦Chapter index'), len(c['terms']), tl)
            pv, nx = (chs[i - 1] if i else None), (chs[i + 1] if i + 1 < len(chs) else None)
            nav = '<nav class="chnav">%s%s</nav>' % (
                '<a href="../%s/%s"><small>%s</small>%s</a>' % (pv['id'], IDX, T('السابق¦Previous'), esc(pv['title'])) if pv else
                '<a href="../%s"><small>%s</small>%s</a>' % (IDX, T('رجوع¦Back'), T('الخريطة¦Map')),
                '<a class="nx" href="../%s/%s"><small>%s</small>%s</a>' % (nx['id'], IDX, T('التالي¦Next'), esc(nx['title'])) if nx else '')
            wi, ph = next((j, p) for j, p in enumerate(SITE['phases']) if c['id'] in p['chapters'])
            by = {x['id']: x for x in chs}
            top = '<div class="ch-top"><a class="pillb" href="../%s" aria-label="%s">%s</a><span class="wchip">%s</span></div>' % (
                IDX, esc(T('الخريطة¦Map')), BACK, T('العالم %s · %s¦World %s · %s') % ('<b>%d</b>' % (wi + 1), T(ph['title'])))
            stops = '<div class="stops">%s</div><p class="seen">%s</p>' % (
                ''.join('<a class="%s" href="../%s/%s" data-ch="%s" title="%s" aria-label="%s"></a>' % (
                    'n' if x == c['id'] else '', x, IDX, x, esc(by[x]['title']), esc(by[x]['title'])) for x in ph['chapters']),
                T('المصطلحات المقروءة: %s من %s¦Terms read: %s of %s') % ('<b id="seenN">0</b>', '<b>%d</b>' % len(c['terms'])))
            body = body.replace('</div>', '</div>\n' + stops, 1)
            body = body.replace('<div class="grid"', '<p class="tip2">%s</p>\n<div class="grid"' % T('اضغط أيّ بطاقة لترى شرحها وجملتها الجاهزة.¦Tap any card to see its explanation and ready phrase.'), 1)
            body = body.replace('<ul class="terms"', '<p class="tip2">%s</p>\n<ul class="terms"' % T('اضغط أيّ سطر ليظهر شرحه وجملته.¦Tap any row to see its explanation and phrase.'), 1)
            self.page('%s/%s/' % (lang, c['id']), T('%s: مصطلحات الألعاب بالصور — %s¦%s: game terms in pictures — %s') % (
                          c['title'] if c['title'] != c['en'] else c['en'], self.brand), c['intro'],
                      '<section class="ch on" id="%s">\n%s\n%s\n%s\n%s\n</section>' % (c['id'], top, body, terms, nav), 'home', '', ' data-ch="%s"' % c['id'], c['id'],
                      ld=lambda S, c=c: [{
                          '@type': 'DefinedTermSet', '@id': S.url('%s/%s/' % (lang, c['id'])) + '#set', 'name': c['title'], 'description': c['intro'],
                          'inLanguage': lang, 'url': S.url('%s/%s/' % (lang, c['id'])),
                          'hasDefinedTerm': [{'@type': 'DefinedTerm', 'name': x['name'], 'url': S.url('%s/%s/%s/' % (lang, c['id'], x['slug']))} for x in c['terms']]},
                          S.crumbs((c['title'], '%s/%s/' % (lang, c['id'])))])

    def terms(self):
        lang, T = self.lang, self.T
        flat = [(c, t) for c in self.data['chapters'] for t in c['terms']]
        twice = {}  # a term that stands in two chapters carries the chapter in its title, so no two titles are the same
        for c, t in flat:
            twice[t['en'].lower()] = twice.get(t['en'].lower(), 0) + 1
        for n, (c, t) in enumerate(flat):
            second = t.get('alt') or (t['en'] if t['name'].lower() != t['en'].lower() else '')
            h1 = '%s%s' % (esc(t['name']), ' <span class="en"%s>%s</span>' % (' lang="ar" dir="rtl"' if t.get('alt') else '', esc(second)) if second else '')
            desc = t['desc'] or t['p'] or c['intro']
            more = MORE.get(t['en'])
            extra = ('<section class="more"><h2>%s</h2><p>%s</p><h3>%s</h3><p>%s</p><h3>%s</h3><p>%s</p></section>' % (
                esc(T(more['title'])), esc(T(more['answer'])), T('مثال¦Example'), esc(T(more['example'])), T('متى تستعمله؟¦When to use it'), esc(T(more['when'])))) if more else ''
            block = c['blocks'][t['b']] if t['b'] >= 0 else ''
            if block and t['card']:
                block = '<div class="card solo">%s</div>' % block
            elif block:
                block = '<p class="note">%s</p>%s' % (T('يظهر هذا المصطلح في اللوحة التالية:¦This term appears in the panel below:'), block)
            phrase = ('<div class="phrase-box" data-p="%s"><h2>%s</h2><p class="phrase">%s</p></div>' % (
                esc(t['p']), T('الجملة الجاهزة للذكاء الاصطناعي¦Ready phrase for your AI tool'), esc(t['p'])) if t['p'] else '')
            sib = [x for x in c['terms'] if x is not t and (x['b'] == t['b'] if not t['card'] else x['card'])]
            if t['card']:
                k = [x for x in c['terms'] if x['card']]
                j = k.index(t)
                sib = (k[max(0, j - 3):j] + k[j + 1:j + 4])
            rel = ''.join('<li><a href="../%s/%s"><span class="nm">%s</span></a></li>' % (x['slug'], IDX, esc(x['name'])) for x in sib[:10])
            related = '<h2>%s</h2><ul class="tlist">%s</ul>' % (T('مصطلحات قريبة¦Related terms'), rel) if rel else ''
            pv, nx = (flat[n - 1] if n else None), (flat[n + 1] if n + 1 < len(flat) else None)

            def tl(x, cls, lab):
                th = ''
                if cls and x[1]['card'] and x[1]['b'] >= 0:
                    th = '<span class="th">%s</span>' % strip_ids(x[0]['blocks'][x[1]['b']])
                return '<a%s href="../../%s/%s/%s">%s<span><small>%s</small>%s</span></a>' % (cls, x[0]['id'], x[1]['slug'], IDX, th, lab, esc(x[1]['name']))
            nav = '<nav class="chnav">%s%s</nav>' % (tl(pv, '', T('السابق¦Previous')) if pv else '<span></span>',
                                                   tl(nx, ' class="nx"', T('التالي¦Next')) if nx else '')
            top = '<div class="ch-top"><a class="pillb" href="../%s" aria-label="%s">%s</a><a class="wchip" href="../%s">%s</a></div>' % (
                IDX, esc(c['title']), BACK, IDX, T('%s · %s من %s¦%s · %s of %s') % (esc(c['title']), '<b>%d</b>' % (c['terms'].index(t) + 1), '<b>%d</b>' % len(c['terms'])))
            content = ('<article class="term">\n%s\n%s\n<h1>%s</h1>\n<p class="tdesc">%s</p>\n%s\n%s\n<p><a class="btn ghost" href="../%s#%s">%s</a></p>\n%s\n%s\n</article>' % (
                           top, block if t['card'] else '', h1, esc(desc), phrase + extra, '' if t['card'] else block, IDX, t['anchor'],
                           T('اعرضه داخل الفصل¦See it in the chapter'), related, nav))
            both = t['name'] + (' (%s)' % t['en'] if t['name'].lower() != t['en'].lower() else '')
            ask = T(more['title']) if more else question(lang, c['id'], t)
            title = '%s — %s' % (ask or both, c['title'] if twice[t['en'].lower()] > 1 or not ask else self.brand)
            if len(title) > 65 and twice[t['en'].lower()] == 1:
                title = ask or '%s — %s' % (both, self.brand)
            if len(title) > 65:
                title = title.replace(' شرح بالصور', '')
            # the search snippet: the term itself first, so terms that share one panel text still differ, then where it belongs
            meta = T(more['answer']) if more else '%s: %s' % (both, desc)
            sep = ' ' if meta[-1] in '.!?؟…' else '. '
            for suf in (T('من فصل «%s» في Gamedemy، قاموس صناعة الألعاب بالذكاء الاصطناعي.¦From the %s chapter of Gamedemy, the dictionary of making games with AI.'),
                        T('من فصل «%s» في قاموس Gamedemy.¦From the %s chapter of Gamedemy.')):
                if len(meta) + len(sep) + len(suf % c['title']) <= 160:
                    meta += sep + suf % c['title']
                    break
            if len(meta) > 160:
                meta = meta[:157].rsplit(' ', 1)[0].rstrip('،,;:.') + '…'
            self.page('%s/%s/%s/' % (lang, c['id'], t['slug']), title, meta, content, 'home', '', ' data-ch="%s" data-term="%s"' % (c['id'], t['slug']), c['id'],
                      ld=lambda S, c=c, t=t, desc=desc: [dict({
                          '@type': 'DefinedTerm', '@id': S.url('%s/%s/%s/' % (lang, c['id'], t['slug'])) + '#term', 'name': t['name'], 'description': T(MORE[t['en']]['answer']) if t['en'] in MORE else desc,
                          'inLanguage': lang, 'url': S.url('%s/%s/%s/' % (lang, c['id'], t['slug'])),
                          'inDefinedTermSet': {'@type': 'DefinedTermSet', '@id': S.url('%s/%s/' % (lang, c['id'])) + '#set', 'name': c['title'], 'url': S.url('%s/%s/' % (lang, c['id']))}},
                          **({'alternateName': t['en']} if t['name'].lower() != t['en'].lower() else {})),
                          S.crumbs((c['title'], '%s/%s/' % (lang, c['id'])), (t['name'], '%s/%s/%s/' % (lang, c['id'], t['slug'])))])

    def az(self):
        lang, T = self.lang, self.T
        flat = sorted(((t['en'].lower(), c, t) for c in self.data['chapters'] for t in c['terms']), key=lambda x: x[0])
        letters, items, last = [], [], ''
        for k, c, t in flat:
            L1 = t['en'][0].upper() if re.match(r'[A-Za-z]', t['en']) else '#'
            key = 'num' if L1 == '#' else L1
            if L1 != last:
                last = L1
                letters.append((L1, key))
                items.append('<li class="az-l" id="azl-%s">%s</li>' % (key, L1))
            items.append('<li><a href="../%s/%s/%s"><b>%s</b><span class="en">%s</span><small>%s</small></a></li>' % (
                c['id'], t['slug'], IDX, esc(t['name']), esc(t.get('alt') or t['en']), esc(c['title'])))
        bar = ''.join('<a href="#azl-%s">%s</a>' % (k, l) for l, k in letters)
        content = ('<section class="ch util on" id="az"><div class="ch-head plain"><h2>%s <span class="en">A–Z</span></h2><p>%s</p></div>'
                   '<div class="az-bar" id="azBar">%s</div><ul class="az-list" id="azList">%s</ul></section>' % (
                       T('الفهرس الأبجدي¦Index'), T('كل المصطلحات مرتّبة بحروفها الإنجليزية، ولكلٍّ منها صفحة.¦Every term in alphabetical order, each with its own page.'),
                       bar, ''.join(items)))
        self.page(lang + '/a-z/', '%s — %s' % (T('الفهرس الأبجدي لمصطلحات صناعة الألعاب¦A–Z index of game-making terms'), self.brand), T('كل مصطلحات صناعة الألعاب في Gamedemy مرتّبة أبجديًّا بالعربية والإنجليزية: %d مصطلح، ولكل واحد صفحة برسم وشرح.¦Every game-making term in Gamedemy in alphabetical order, in Arabic and English: %d terms, each with its own page, drawing and explanation.') % self.count, content, 'az')

    def tools(self):
        lang, T, tr = self.lang, self.T, self.tr
        quiz = tr(read('src/shell/quiz.html')).replace('class="ch util"', 'class="ch util on"').replace(
            '</div>\n  </div>\n</section>', '<a class="btn ghost" id="quizMore" href="#" hidden>%s</a></div>\n  </div>\n</section>' % T('صفحة المصطلح¦Term page'))
        self.page(lang + '/quiz/', '%s — %s' % (T('اختبر نفسك في مصطلحات صناعة الألعاب¦Game-making terms quiz'), self.brand), T('اختبار سريع في مصطلحات صناعة الألعاب: صورة وأربعة أسماء، اختر المصطلح الصحيح وتعلّم من كل إجابة.¦A quick quiz on game-making terms: a picture and four names. Pick the right term and learn from every answer.'),
                  quiz + '<script src="../cards.js%s"></script>' % V, 'quiz')
        brief = tr(read('src/shell/brief.html')).replace('class="ch util"', 'class="ch util on"')
        if lang != 'ar':
            brief = brief.replace('dir="rtl"', 'dir="ltr"')
        self.page(lang + '/brief/', '%s — %s' % (T('طلبي¦My brief'), self.brand), T('اجمع الجمل الجاهزة في طلب واحد للذكاء الاصطناعي.¦Collect ready phrases into one brief for your AI tool.'),
                  brief + '<script src="../suggest.js%s"></script>' % V, 'brief')
        contrib = tr(read('src/pages/contribute.html')).replace('{{repo}}', esc(SITE.get('repo_url') or '#'))
        self.page(lang + '/contribute/', '%s — %s' % (T('ساهِم في المرجع¦Contribute'), self.brand), T('Gamedemy مرجع مفتوح المصدر: كيف تضيف مصطلحًا جديدًا أو تصحّح خطأ أو تحسّن ترجمة، وما ترخيص المحتوى والرسوم.¦Gamedemy is an open-source reference: how to add a term, fix a mistake or improve a translation, and how the content and drawings are licensed.'),
                  '<section class="ch util on" id="contribute">%s</section>' % contrib, '')

    def data_files(self):
        lang = self.lang
        terms, cards = [], []
        for c in self.data['chapters']:
            for t in c['terms']:
                path = clean('%s/%s/%s' % (c['id'], t['slug'], IDX))
                row = [t['en'], t['name'], c['title'], path, (t.get('alt') or '')]
                if t['en'].lower() in ALIASES:
                    row.append(ALIASES[t['en'].lower()])
                terms.append(row)
                if t['card'] and t['b'] >= 0:
                    cards.append([t['name'], t['desc'], strip_ids(c['blocks'][t['b']]), path])
        # the chapter's cover stands in as the thumbnail of a term that has no card of its own
        covers = {c['title']: self.cover(c) for c in self.data['chapters']}
        write('dist/%s/search.js' % lang, 'window.GMR_TERMS=%s;\nwindow.GMR_CH=%s;\n' % (
            json.dumps(terms, ensure_ascii=False, separators=(',', ':')), json.dumps(covers, ensure_ascii=False, separators=(',', ':'))))
        write('dist/%s/cards.js' % lang, 'window.GMR_CARDS=%s;\n' % json.dumps(cards, ensure_ascii=False, separators=(',', ':')))
        write('dist/%s/suggest.js' % lang, 'window.GMR_SUGGEST=%s;\n' % json.dumps(self.data['suggest'], ensure_ascii=False))
        js = self.tr('<script>' + build.js_site() + '</script>')
        write('dist/assets/site.%s.js' % lang, js[len('<script>'):-len('</script>')])

    def all(self):
        self.home(), self.chapters(), self.terms(), self.az(), self.tools(), self.data_files()
        n = sum(len(c['terms']) for c in self.data['chapters'])
        print('dist/%s: %d chapters, %d term pages' % (self.lang, len(self.data['chapters']), n))


def main(from_snapshots=False):
    """Write dist/. With from_snapshots=True no browser is needed: the pages are rebuilt from snapshots/."""
    shutil.rmtree(os.path.join(ROOT, 'dist'), ignore_errors=True)
    langs = SITE['langs']
    if from_snapshots:
        sites = [Site(l, json.loads(read('snapshots/%s.json' % l)), build.Tr(l)) for l in langs]
    else:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=chrome())
            tr = build.app_page('ar')
            ar = extract(browser, 'ar', None)
            names, alt = {}, {}
            for c in ar['chapters']:
                for t in c['terms']:
                    names.setdefault(build.nrm(t['name']), t['en'])
                    if t['name'] != t['en']:
                        alt.setdefault(t['en'].lower(), t['name'])
            write('snapshots/names.json', json.dumps(names, ensure_ascii=False, indent=0))
            write('snapshots/alt.json', json.dumps(alt, ensure_ascii=False, separators=(',', ':')))
            sites = [Site('ar', ar, tr)]
            for lang in langs[1:]:
                tr = build.app_page(lang)
                data = extract(browser, lang, [[t['name'] for t in c['terms']] for c in ar['chapters']])
                for a, b in zip(ar['chapters'], data['chapters']):
                    assert len(a['terms']) == len(b['terms']), 'term lists differ in ' + a['id']
                sites.append(Site(lang, data, tr))
            browser.close()
        for s in sites:
            write('snapshots/%s.json' % s.lang, json.dumps(s.data, ensure_ascii=False, separators=(',', ':')))
    for s in sites:
        s.all()
    write('dist/assets/site.css', build.css())
    # runs in <head> before the first paint: applies the reader's stored light/dark choice (no choice = follow the device)
    write('dist/assets/theme.js', '(function(){try{var t=localStorage.getItem("gmr-theme");if(t!=="dark"&&t!=="light")return;'
          'document.documentElement.setAttribute("data-theme",t);var m=document.querySelectorAll(\'meta[name="theme-color"]\'),i;'
          'for(i=0;i<m.length;i++)m[i].setAttribute("content",t==="dark"?"#4A2140":"#FFCFA8");}catch(e){}})();\n')
    shutil.copytree(os.path.join(ROOT, 'src', 'fonts'), os.path.join(ROOT, 'dist', 'assets', 'fonts'))
    shutil.copytree(os.path.join(ROOT, 'src', 'img'), os.path.join(ROOT, 'dist', 'assets', 'img'))
    # live 3D scenes: an ES module and the three.js bundle beside it, fetched only by pages that have a scene
    # The bundle is cached for a year by the host, so its file name carries a stamp of its content.
    scenes, vend = read('src/js3d/scenes.js'), os.path.join(ROOT, 'src', 'vendor')
    os.makedirs(os.path.join(ROOT, 'dist', 'assets', 'vendor'), exist_ok=True)
    for f in sorted(os.listdir(vend)):
        with open(os.path.join(vend, f), 'rb') as fh:
            data = fh.read()
        name = f.replace('.min.js', '.%s.min.js' % hashlib.sha1(data).hexdigest()[:8]) if f.endswith('.min.js') else f
        with open(os.path.join(ROOT, 'dist', 'assets', 'vendor', name), 'wb') as fh:
            fh.write(data)
        scenes = scenes.replace('./vendor/' + f, './vendor/' + name)
    write('dist/assets/scenes.js', scenes)
    first = langs[0]
    to = (lambda l: BASE + l) if CLEAN else (lambda l: '%s/%s' % (l, IDX))  # noqa: E731
    write('dist/index.html', build.head(first, esc(sites[0].name)) + '<meta http-equiv="refresh" content="0; url=%s">\n'
          '<link rel="canonical" href="%s">\n%s</head>\n<body>\n<p>%s</p>\n<script src="%sassets/lang.js%s"></script>\n</body>\n</html>\n' % (
              to(first), clean(SITE['site_url'].rstrip('/') + '/' + first + '/') if SITE.get('site_url') else to(first), NOINDEX, ' · '.join('<a href="%s">%s</a>' % (to(l), {'ar': 'العربية', 'en': 'English'}.get(l, l)) for l in langs), BASE, V))
    # scripts are files, never inline: the site must work under a strict Content-Security-Policy (script-src 'self')
    write('dist/assets/lang.js', 'try{var l=(navigator.language||"").slice(0,2);if(%s.indexOf(l)>-1&&l!=="%s")location.replace(%s);}catch(e){}\n' % (
        json.dumps(langs), first, '"%s"+l' % BASE if CLEAN else 'l+"/%s"' % IDX))
    write('dist/robots.txt', 'User-agent: *\nDisallow: /\n' if SITE.get('noindex') else 'User-agent: *\nAllow: /\n' + ('Sitemap: %s/sitemap.xml\n' % SITE['site_url'].rstrip('/') if SITE.get('site_url') else ''))
    if SITE.get('site_url'):
        base = SITE['site_url'].rstrip('/') + '/'
        urls = []
        for dp, dn, fn in os.walk(os.path.join(ROOT, 'dist')):
            if 'index.html' in fn:
                rel = os.path.relpath(dp, os.path.join(ROOT, 'dist')).replace(os.sep, '/')
                if rel == '.' or rel.split('/')[-1] == 'brief':   # the root only redirects; the brief page is noindex
                    continue
                urls.append(clean(base + rel + '/'))
        write('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n%s\n</urlset>\n' %
              '\n'.join('<url><loc>%s</loc></url>' % u for u in sorted(urls)))
    for s in sites:
        if s.tr.missing:
            write('build/missing.%s.json' % s.lang, json.dumps(s.tr.missing, ensure_ascii=False, indent=0))
            print('  %s: %d strings still untranslated (see build/missing.%s.json)' % (s.lang, len(s.tr.missing), s.lang))


if __name__ == '__main__':
    main()
