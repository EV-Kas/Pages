"""python3 _tools/article.py all | <slug>… — собирает <папка страницы>/article.js: полный текст разборов и статей справочника
   «Разборы вопросов .NET» для вкладки «Разбор». Берёт записи по номерам из поля src страницы в plan.json.
   Источник — выгрузка справочника: views.pkl и tree.json в каталоге $CORPUS (по умолчанию /home/claude/src).
   Текст не пересказывается: разделы переносятся как есть. Внутренние ссылки справочника становятся ссылками на страницы сайта."""
import sys, os, re, json, pickle, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paths
SRC = os.environ.get('CORPUS', '/home/claude/src')
views = pickle.load(open(SRC + '/views.pkl', 'rb')); tree = json.load(open(SRC + '/tree.json'))
num = {}
for bn, bt, A in tree:
    for an, aid, at, P in A:
        num[an] = aid
        for pn, pid, pt in P: num[pn] = pid
for i, k in enumerate(['oop', 'encapsulation', 'inheritance', 'virtual-methods', 'abstract-vs-interface', 'interface-members', 'access-modifiers', 'lsp', 'solid', 'dry-kiss-yagni', 'namespace', 'datetime', 'duck-typing', 'git'], 1): num['10.%d' % i] = k
byid = {v: k for k, v in num.items()}
home = {}                                  # id записи справочника → первая страница сайта, где она показана
for p in paths.plan['pages']:
    for n in p.get('src', []):
        if n in num: home.setdefault(num[n], p['slug'])
def plain(h): return html.unescape(re.sub(r'<[^>]+>', '', h)).strip()
def clean(h):
    def link(m):
        s = home.get(m.group(1)); return ('<a href="@@%s">%s</a>' % (s, m.group(2))) if s else m.group(2)
    h = re.sub(r'<a href="#([^"]*)"[^>]*>(.*?)</a>', link, h, flags=re.S)
    h = re.sub(r'<a href="(https?://[^"]+)"', r'<a target="_blank" rel="noopener" href="\1"', h)
    h = re.sub(r'<button[^>]*>(.*?)</button>', r'\1', h, flags=re.S).replace('</span><span', '</span> <span')
    return re.sub(r'\s+on\w+="[^"]*"', '', re.sub(r'<script.*?</script>', '', h, flags=re.S)).strip()
def article(n):
    k = num[n]; h = views[k][1]; isart = k.startswith('st-')
    title = plain(re.sub(r'<span class="an">.*?</span>', '', re.search(r'<h2[^>]*>(.*?)</h2>', h, re.S).group(1)))
    meta = re.search(r'class="qmeta">(.*?)</p>', h, re.S); meta = html.unescape(meta.group(1)) if meta else ''
    prob = re.search(r'Вероятность (\d+)%', meta); qn = re.search(r'Вопрос №(\d+)', meta)
    secs = []; follow = []; say = ''
    for cls, body in re.findall(r'<section class="((?:block|sec|qlinks)[^"]*)"[^>]*>(.*?)</section>', h, re.S):
        m = re.match(r'\s*<h3[^>]*>(.*?)</h3>(.*)', body, re.S)
        if not m: continue
        head = plain(m.group(1)); inner = clean(m.group(2))
        if head == 'Что спросят следом':
            qa = re.findall(r'<dt>(.*?)</dt>\s*<dd>(.*?)</dd>', inner, re.S)
            if qa:
                follow += [{'q': plain(q), 'a': a.strip()} for q, a in qa]; secs.append({'h': head, 'follow': True}); continue
        if head.startswith('Ответ за 30') or head == 'Коротко': say = inner
        secs.append({'h': head, 'cls': re.sub(r'\b(block|sec|deep|short)\b', '', cls).strip(), 'html': inner})
    return {'num': n, 'kind': 'st' if isart else 'q', 'title': title, 'prob': int(prob.group(1)) if prob else None, 'qn': int(qn.group(1)) if qn else None, 'say': say, 'secs': secs, 'follow': follow}
def build(slug):
    src = next(p for p in paths.plan['pages'] if p['slug'] == slug).get('src', [])
    arts = [article(n) for n in src if n in num]
    arts.sort(key=lambda a: (a['kind'] != 'q', [int(x) for x in a['num'].split('.')]))   # сначала разборы вопросов, потом статьи
    f = paths.file(slug, 'article.js')
    if not arts:
        if os.path.exists(f): os.remove(f)
        return 0, 0
    out = '/* Полный текст разборов и статей справочника «Разборы вопросов .NET». Собрано _tools/article.py, руками не править. */\nwindow.ARTICLE = ' + json.dumps(arts, ensure_ascii=False) + ';\n'
    open(f, 'w', encoding='utf-8').write(out); return len(arts), len(out)
if __name__ == '__main__':
    slugs = paths.SLUGS if sys.argv[1:] == ['all'] else sys.argv[1:]
    tot = [build(s) for s in slugs]
    print('страниц с текстом: %d из %d, записей: %d, объём: %.1f МБ' % (sum(1 for a, b in tot if a), len(slugs), sum(a for a, b in tot), sum(b for a, b in tot) / 1e6))
    if sys.argv[1:] == ['all']:
        shown = {num[n] for p in paths.plan['pages'] for n in p.get('src', []) if n in num}
        print('записей справочника с номером: %d, показано на сайте: %d, не показано: %s' % (len(set(num.values())), len(shown), sorted(set(num.values()) - shown)))
