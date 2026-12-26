#!/usr/bin/env python3
"""Draw the brand files into src/img/: icons from the approved logo, one share image per language and one per chapter (src/img/share/).
Run after the logo, a chapter title or a chapter cover changes:  python3 tools/brand.py   (needs Playwright and Chrome, like the full build)"""
import json, os, shutil, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from build import ROOT, SITE, read, write, Tr  # noqa: E402
import prerender  # noqa: E402

CARD = ('<rect x="17" y="13" width="32" height="40" rx="7" fill="#FF7A59" transform="rotate(10 33 33)"/>'
        '<rect x="15" y="12" width="32" height="40" rx="7" fill="#fff" stroke="#3A1D45" stroke-width="2.5" transform="rotate(-7 31 32)"/>'
        '<path d="M26.5 23.5v17l14-8.5z" fill="#3A1D45" stroke="#3A1D45" stroke-width="2" stroke-linejoin="round" transform="rotate(-7 31 32)"/>')


def icon(radius=15):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="%d" fill="#FFC83D"/>%s</svg>' % (radius, CARD))


FONT = ''.join("@font-face{font-family:'%s';font-weight:%s;src:url(file://%s/src/fonts/%s-%s-%s-normal.woff2)}" % (f, w, ROOT, s, sub, w)
               for f, s, ws in (('Alexandria', 'alexandria', ('600', '700')), ('Plex', 'ibm-plex-sans-arabic', ('500',)))
               for w in ws for sub in ('latin', 'arabic'))
ROBOT = ('.r-acc{fill:#FFC83D}.r-body{fill:#2EC4B6}.r-dark{fill:#1B8F86}.r-eye{fill:#fff}.r-ink{fill:#17324D}'
         '.r-line{stroke:#17324D;stroke-width:4;stroke-linecap:round}.r-shadow{fill:rgba(10,20,40,.16)}')


def share(lang, data):
    T = Tr(lang).s
    by = {c['id']: c for c in data['chapters']}
    ids = [c for ph in SITE['phases'] for c in ph['chapters']][:3]
    xs, ys = [250, 130, 250], [70, 250, 430]
    covers = json.loads(read('content/covers.json'))
    nodes = ''
    for cid, x, y in zip(ids, xs, ys):
        cv = by[cid].get('cover') or ''
        if cid in covers:
            cv = '<svg viewBox="0 0 120 100" preserveAspectRatio="xMidYMid slice">%s</svg>' % covers[cid]['svg']
        nodes += '<div class="n" style="left:%dpx;top:%dpx">%s</div>' % (x, y, prerender.strip_ids(cv))
    n_terms = sum(len(c['terms']) for c in data['chapters'])
    return ('<!DOCTYPE html><html lang="%s" dir="%s"><meta charset="utf-8"><style>%s%s'
            "*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:linear-gradient(#FFCFA8,#FFE9D6 70%%,#FFF6EE);color:#3A1D45;font-family:'Plex'}"
            ".t{position:absolute;inset-inline-start:72px;top:74px;width:640px}.lk{display:flex;align-items:center;gap:16px;direction:ltr;justify-content:flex-%s}"
            ".lk svg{width:72px;height:72px}.lk b{font:700 44px 'Alexandria'}.lk i{font-style:normal;color:#C2410C}"
            "h1{font:700 62px/1.3 'Alexandria';margin-top:44px}h1 em{font-style:normal;color:#A3320B;display:block}"
            "p{font:500 28px/1.6 'Plex';color:#6A4A6E;margin-top:22px}.m{position:absolute;inset-inline-end:40px;top:24px;width:420px;height:630px}"
            ".m>svg{position:absolute;inset:0}.n{position:absolute;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%%;border:8px solid #fff;overflow:hidden;box-shadow:0 8px 0 rgba(58,29,69,.16);background:#FFE7D6}"
            ".n .board{width:100%%;height:100%%}.n svg{width:170px;height:142px;margin:-4px -18px;display:block}.m>svg.bot{inset:auto;left:300px;top:310px;width:130px;height:130px}"
            '</style><body>%s<div class="t"><div class="lk">%s<b>Game<i>demy</i></b></div><h1>%s<em>%s</em></h1><p>%s</p></div>'
            '<div class="m"><svg viewBox="0 0 420 630"><path d="M250 -40C250 60 250 20 250 70C250 160 130 160 130 250C130 340 250 340 250 430C250 520 250 560 250 680" fill="none" stroke="#fff" stroke-width="46" stroke-linecap="round"/>'
            '<path d="M250 -40C250 60 250 20 250 70C250 160 130 160 130 250C130 340 250 340 250 430C250 520 250 560 250 680" fill="none" stroke="#FF7A59" stroke-width="28" stroke-linecap="round"/>'
            '<path d="M250 -40C250 60 250 20 250 70C250 160 130 160 130 250C130 340 250 340 250 430C250 520 250 560 250 680" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="3 18" stroke-linecap="round"/></svg>'
            '%s<svg class="bot" viewBox="0 0 120 120"><use href="#robot"/></svg></div></body></html>') % (
        lang, 'rtl' if lang == 'ar' else 'ltr', FONT, ROBOT, 'end' if lang == 'ar' else 'start', read('src/shell/defs.html'), icon(),
        T('صناعة الألعاب¦Making games'), T('بالذكاء الاصطناعي¦with AI'),
        T('قاموس المبتدئين: أكثر من %d مصطلح بالصور.¦The beginner\'s dictionary: more than %d terms in pictures.') % (n_terms // 100 * 100), nodes)


def share_chapter(lang, ch, covers):
    """One chapter: its name beside its whole cover (never cropped), standing on the road of the map."""
    T = Tr(lang).s
    svg = covers[ch['id']]['svg'] if ch['id'] in covers else ''
    cv = '<svg viewBox="0 0 120 100" preserveAspectRatio="xMidYMid slice">%s</svg>' % svg if svg else prerender.strip_ids(ch['cover'])
    road = 'M250 -40C250 90 120 120 190 315C260 510 330 560 300 680'
    line = '<path d="%s" fill="none" stroke="%%s" stroke-width="%%s" stroke-linecap="round" %%s/>' % road
    return ('<!DOCTYPE html><html lang="%s" dir="%s"><meta charset="utf-8"><style>%s%s'
            "*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:linear-gradient(#FFCFA8,#FFE9D6 70%%,#FFF6EE);color:#3A1D45;font-family:'Plex'}"
            ".t{position:absolute;inset-inline-start:64px;top:0;height:630px;width:530px;display:flex;flex-direction:column;justify-content:center}"
            ".lk{display:flex;align-items:center;gap:14px;direction:ltr;justify-content:flex-%s}.lk svg{width:64px;height:64px}.lk b{font:700 40px 'Alexandria'}.lk i{font-style:normal;color:#C2410C}"
            "h1{font:700 70px/1.28 'Alexandria';margin-top:36px;color:#A3320B;text-wrap:balance}p{font:500 29px/1.55 'Plex';color:#6A4A6E;margin-top:18px}"
            ".m{position:absolute;inset-inline-end:0;top:0;width:580px;height:630px}.m>svg.rd{position:absolute;left:60px;top:0;width:420px;height:630px}"
            ".c{position:absolute;left:44px;top:114px;width:492px;height:412px;border:10px solid #fff;border-radius:44px;overflow:hidden;background:#20264A;box-shadow:0 12px 0 rgba(58,29,69,.16)}"
            ".c .board{width:100%%;height:100%%}.c svg{width:100%%;height:100%%;display:block}.c svg[viewBox='0 0 120 120']{padding:22px}"
            '</style><body>%s<div class="t"><div class="lk">%s<b>Game<i>demy</i></b></div><h1>%s</h1><p>%s</p></div>'
            '<div class="m"><svg class="rd" viewBox="0 0 420 630">%s</svg><div class="c">%s</div></div>'
            "<script>var h=document.querySelector('h1'),s=70;document.fonts.ready.then(function(){while(s>40&&(h.offsetHeight>s*1.28*2+4||h.scrollWidth>h.clientWidth)){s-=2;h.style.fontSize=s+'px'}})</script></body></html>") % (
        lang, 'rtl' if lang == 'ar' else 'ltr', FONT, ROBOT, 'end' if lang == 'ar' else 'start', read('src/shell/defs.html'), icon(),
        ch['title'].replace('Step-by-step', '<span style="white-space:nowrap">Step-by-step</span>'),
        T('شرح مبسّط بالصور للمبتدئين في صناعة الألعاب بالذكاء الاصطناعي¦A simple picture guide for beginners making games with AI'),
        line % ('#fff', 46, '') + line % ('#FF7A59', 28, '') + line % ('#fff', 4, 'stroke-dasharray="3 18"'), cv)


def main():
    from playwright.sync_api import sync_playwright
    write('src/img/favicon.svg', icon())
    tmp = os.path.join(ROOT, 'build', '_brand.html')
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=prerender.chrome())
        for name, size, radius in (('favicon-32.png', 32, 15), ('icon-192.png', 192, 15), ('icon-512.png', 512, 15), ('apple-touch-icon.png', 180, 0)):
            write('build/_brand.html', '<html><body style="margin:0;background:transparent">%s</body></html>' % icon(radius).replace('<svg ', '<svg width="%d" height="%d" ' % (size, size)))
            pg = b.new_page(viewport={'width': size, 'height': size})
            pg.goto('file://' + tmp)
            pg.screenshot(path=os.path.join(ROOT, 'src', 'img', name), omit_background=True)
            pg.close()
        for lang in SITE['langs']:
            write('build/_brand.html', share(lang, json.loads(read('snapshots/%s.json' % lang))))
            pg = b.new_page(viewport={'width': 1200, 'height': 630})
            pg.goto('file://' + tmp)
            pg.wait_for_timeout(400)
            pg.screenshot(path=os.path.join(ROOT, 'src', 'img', 'share-%s.png' % lang))
            pg.close()
        out = os.path.join(ROOT, 'src', 'img', 'share')
        shutil.rmtree(out, ignore_errors=True)
        os.makedirs(out)
        covers = json.loads(read('content/covers.json'))
        pg = b.new_page(viewport={'width': 1200, 'height': 630})
        for lang in SITE['langs']:
            for ch in json.loads(read('snapshots/%s.json' % lang))['chapters']:
                write('build/_brand.html', share_chapter(lang, ch, covers))
                pg.goto('file://' + tmp)
                pg.wait_for_timeout(250)
                pg.screenshot(path=os.path.join(out, '%s-%s.jpg' % (ch['id'], lang)), type='jpeg', quality=88)
        b.close()
    os.remove(tmp)
    print('src/img:', ', '.join(sorted(os.listdir(os.path.join(ROOT, 'src', 'img')))))


if __name__ == '__main__':
    main()
