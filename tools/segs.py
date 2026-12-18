"""Arabic text segments of an HTML page: text nodes, a few attributes, and JS string literals."""
import re
AR = re.compile(r'[\u0600-\u06FF]')
ATTRS = ('aria-label','title','placeholder','data-p','alt','content','data-tip','data-n','data-t0')
TOK = re.compile(r'(<script\b[^>]*>.*?</script>|<style\b[^>]*>.*?</style>|<!--.*?-->|<[^>]+>)', re.S)
JSSTR = re.compile(r'"((?:[^"\\\n]|\\.)*)"|\'((?:[^\'\\\n]|\\.)*)\'')
ATT = re.compile(r'([\w:-]+)\s*=\s*"([^"]*)"')
def walk(html, fn):
    """fn(kind, text) -> replacement text. Returns rebuilt html."""
    out = []
    for part in TOK.split(html):
        if not part: continue
        if part.startswith('<script'):
            def js(m):
                s = m.group(1) if m.group(1) is not None else m.group(2)
                if not AR.search(s): return m.group(0)
                q = m.group(0)[0]
                return q + fn('js', s) + q
            out.append(JSSTR.sub(js, part))
        elif part.startswith('<style') or part.startswith('<!--'):
            out.append(part)
        elif part.startswith('<'):
            def at(m):
                if m.group(1) in ATTRS and AR.search(m.group(2)):
                    return m.group(1) + '="' + fn('attr', m.group(2)) + '"'
                return m.group(0)
            out.append(ATT.sub(at, part))
        else:
            if AR.search(part) or '¦' in part:  # '¦' alone marks text that is the same in every language
                lead = part[:len(part) - len(part.lstrip())]; trail = part[len(part.rstrip()):]
                core = part.strip()
                out.append(lead + fn('text', core) + trail)
            else: out.append(part)
    return ''.join(out)
def collect(html):
    seen = {}
    def fn(kind, s):
        k = re.sub(r'\s+', ' ', s)
        seen.setdefault(k, kind); return s
    walk(html, fn); return seen
if __name__ == '__main__':
    import sys
    h = open(sys.argv[1], encoding='utf8').read()
    s = collect(h)
    kinds = {}
    for k, v in s.items(): kinds.setdefault(v, []).append(k)
    for v, l in kinds.items(): print(v, len(l), sum(map(len, l)))
    print('total', len(s), sum(map(len, s)))
