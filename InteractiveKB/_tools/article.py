"""python3 _tools/article.py <slug> — собирает <папка страницы>/article.js: полный текст разборов справочника для вкладки «Разбор».
   Берёт разборы по номерам из поля src страницы в plan.json. Источник — локальная копия справочника (views.pkl, tree.json).
   Пока прототип: используется на одной странице."""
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
def clean(h):
    h = re.sub(r'<a href="#[^"]*">(.*?)</a>', r'\1', h, flags=re.S)            # внутренние ссылки справочника — простым текстом
    h = re.sub(r'<a href="(https?://[^"]+)"', r'<a target="_blank" rel="noopener" href="\1"', h)
    return re.sub(r'\s+on\w+="[^"]*"', '', re.sub(r'<script.*?</script>', '', h, flags=re.S))
def article(n):
    k = num[n]; h = views[k][1]
    title = html.unescape(re.sub(r'<[^>]+>', '', re.search(r'<h2[^>]*>(.*?)</h2>', h, re.S).group(1))).strip()
    meta = re.search(r'class="qmeta">(.*?)</p>', h, re.S); meta = html.unescape(meta.group(1)) if meta else ''
    prob = re.search(r'Вероятность (\d+)%', meta); qn = re.search(r'Вопрос №(\d+)', meta)
    secs = []; follow = []; say = ''
    for cls, body in re.findall(r'<section class="(block[^"]*)">(.*?)</section>', h, re.S):
        m = re.match(r'\s*<h3[^>]*>(.*?)</h3>(.*)', body, re.S)
        if not m: continue
        head = html.unescape(re.sub(r'<[^>]+>', '', m.group(1))).strip(); inner = clean(m.group(2))
        if head == 'Что спросят следом':
            for q, a in re.findall(r'<dt>(.*?)</dt>\s*<dd>(.*?)</dd>', inner, re.S):
                follow.append({'q': html.unescape(re.sub(r'<[^>]+>', '', q)).strip(), 'a': a.strip()})
            secs.append({'h': head, 'follow': True}); continue
        if head.startswith('Ответ за 30'): say = inner
        secs.append({'h': head, 'cls': cls.replace('block', '').strip(), 'html': inner})
    return {'num': n, 'title': title, 'prob': int(prob.group(1)) if prob else None, 'qn': int(qn.group(1)) if qn else None, 'say': say, 'secs': secs, 'follow': follow}
if __name__ == '__main__':
    slug = sys.argv[1]; src = next(p for p in paths.plan['pages'] if p['slug'] == slug).get('src', [])
    arts = [article(n) for n in (sys.argv[2:] or src) if n in num and not num[n].startswith('st-')]
    out = '/* Полный текст разборов справочника «Разборы вопросов .NET». Собрано _tools/article.py, руками не править. */\nwindow.ARTICLE = ' + json.dumps(arts, ensure_ascii=False) + ';\n'
    open(paths.file(slug, 'article.js'), 'w', encoding='utf-8').write(out)
    print(slug, [(a['num'], a['title'], len(a['secs']), len(a['follow']), a['prob']) for a in arts], len(out) // 1024, 'КБ')
