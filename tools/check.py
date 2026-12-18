"""Quick quality check of dist/ on a phone-sized screen. Needs Playwright and a LOCAL=1 build.

    LOCAL=1 python3 build.py && python3 tools/check.py

Opens every chapter and a sample of term pages in both languages and reports script errors,
sideways overflow and duplicate ids. Exit code 1 if anything is wrong.
"""
import glob, os, random, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'dist')
CHROME = next((p for p in (os.environ.get('CHROME'), '/usr/bin/google-chrome', '/usr/bin/chromium') if p and os.path.exists(p)), None)
bad = 0
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=CHROME, args=['--allow-file-access-from-files'])
    for lang in sorted(os.listdir(D)):
        if not os.path.isdir(os.path.join(D, lang)) or lang == 'assets':
            continue
        pages = [lang + '/index.html'] + sorted(glob.glob(lang + '/*/index.html', root_dir=D))
        random.seed(7)
        pages += random.sample(sorted(glob.glob(lang + '/*/*/index.html', root_dir=D)), 25)
        for width in (320, 390):
            page = browser.new_page(viewport={'width': width, 'height': 800})
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)[:160]))
            for u in pages:
                errors.clear()
                page.goto('file://' + os.path.join(D, u))
                page.wait_for_timeout(300)
                sw = page.evaluate('document.documentElement.scrollWidth')
                dup = page.evaluate('(()=>{var s={},d=[];document.querySelectorAll("[id]").forEach(e=>{if(s[e.id])d.push(e.id);s[e.id]=1});return d.slice(0,3)})()')
                if errors or sw > width or dup:
                    bad += 1
                    print('%s @%d  width=%d  dup=%s  %s' % (u, width, sw, dup, errors[:2]))
            page.close()
        print('%s: checked %d pages at 320 and 390' % (lang, len(pages)))
    browser.close()
print('problems: %d' % bad)
sys.exit(1 if bad else 0)
