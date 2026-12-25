#!/usr/bin/env python3
"""Проверка страниц в настоящем браузере (Chromium через Playwright), 1440×900.
   python3 _tools/check.py di-lifetimes      одна страница
   python3 _tools/check.py all               все готовые + оглавление
   Для каждого шага: ошибки консоли, наложение подписей, подписи за краем сцены или поперёк рамки,
   код шире карточки, страница выше экрана. Контактный лист кладёт в _tools/shots/<slug>.jpg.
   Библиотеки берёт из _tools/.vendor/node_modules (или из переменной VENDOR), а если их нет, с CDN:
     cd _tools/.vendor && npm i react@18.3.1 react-dom@18.3.1 @mui/material@5.15.20 @fontsource/roboto"""
import sys, os, re, json, threading, http.server, functools, io
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.environ.get('VENDOR', os.path.join(ROOT, '_tools', '.vendor', 'node_modules'))
LIB = {'react@18.3.1/umd/react.production.min.js': V + '/react/umd/react.production.min.js',
       'react-dom@18.3.1/umd/react-dom.production.min.js': V + '/react-dom/umd/react-dom.production.min.js',
       '@mui/material@5.15.20/umd/material-ui.production.min.js': V + '/@mui/material/umd/material-ui.production.min.js'}
FONT = V + '/@fontsource/roboto/files/'
LOCAL = os.path.exists(list(LIB.values())[0])
def fontcss():
    out = []
    for w in (400, 500, 700):
        for sub, ur in (('cyrillic', 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'), ('latin', 'U+0000-00FF,U+2000-206F,U+2190-21FF')):
            out.append("@font-face{font-family:Roboto;font-weight:%d;src:url(https://fonts.local/roboto-%s-%d-normal.woff2) format('woff2');unicode-range:%s}" % (w, sub, w, ur))
    return '\n'.join(out)
def route(r):
    u = r.request.url
    if u.startswith('http://127.0.0.1'): return r.continue_()
    if not LOCAL: return r.continue_()
    for k, p in LIB.items():
        if u.endswith(k): return r.fulfill(path=p, content_type='application/javascript')
    if 'fonts.googleapis.com' in u: return r.fulfill(body=fontcss(), content_type='text/css')
    if 'fonts.local' in u: return r.fulfill(path=FONT + u.rsplit('/', 1)[1], content_type='font/woff2')
    return r.abort()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a, **k): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/' % port
sys.path.insert(0, os.path.join(ROOT, '_tools')); from paths import PATH, SLUGS
PROBE = """()=>{const s=document.getElementById('stage');const r=s.getBoundingClientRect();
 const shown=el=>{let e=el;while(e&&e!==s){const cs=getComputedStyle(e);if(cs.display==='none'||parseFloat(cs.opacity)<0.5)return false;e=e.parentNode}return true};
 const T=[...s.querySelectorAll('text')].filter(shown).map(t=>{const b=t.getBoundingClientRect();return {t:t.textContent,l:b.left,r:b.right,tp:b.top,bt:b.bottom}});
 const R=[...s.querySelectorAll('rect')].filter(shown).map(t=>t.getBoundingClientRect());
 const hit=[];for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i],c=T[j];if(a.l<c.r-1&&c.l<a.r-1&&a.tp<c.bt-2&&c.tp<a.bt-2)hit.push(a.t+' × '+c.t)}
 const cut=T.filter(a=>a.r>r.right+1||a.l<r.left-1||a.bt>r.bottom+1||a.tp<r.top-1).map(a=>a.t);
 const cross=[];for(const a of T)for(const b of R){const inter=a.l<b.right&&b.left<a.r&&a.tp<b.bottom&&b.top<a.bt;const inside=a.l>=b.left-1&&a.r<=b.right+1;const over=a.l<=b.left&&a.r>=b.right;if(inter&&!inside&&!over)cross.push(a.t)}
 const code=[...document.querySelectorAll('.eng-code')].filter(p=>p.scrollWidth>p.clientWidth+1).length;
 const c=document.querySelector('.MuiCardContent-root');
 return {hit,cut,cross:[...new Set(cross)],code,cardScroll:c.scrollHeight-c.clientHeight,tall:document.documentElement.scrollHeight>innerHeight,title:document.querySelector('h2').textContent}}"""
def check_page(b, slug):
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}); pg = ctx.new_page(); errs = []; bad = 0
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/*', route)
    pg.goto(BASE + PATH[slug] + '/index.html#kod'); pg.wait_for_selector('#stage', timeout=20000)
    n = pg.evaluate('window.PAGE.steps.length'); shots = []
    print('== %s: шагов %d' % (slug, n))
    for i in range(1, n + 1):
        pg.goto(BASE + PATH[slug] + '/index.html#%d' % i); pg.reload(); pg.wait_for_selector('#stage'); pg.wait_for_timeout(3300)
        d = pg.evaluate(PROBE); msg = []
        if d['hit']: msg.append('подписи наложились: ' + '; '.join(d['hit']))
        if d['cut']: msg.append('за краем сцены: ' + '; '.join(d['cut']))
        if d['cross']: msg.append('подпись поперёк рамки: ' + '; '.join(d['cross']))
        if d['code']: msg.append('код шире карточки')
        if d['tall']: msg.append('страница выше экрана')
        note = ' (карточка прокручивается на %dpx)' % d['cardScroll'] if d['cardScroll'] > 0 else ''
        print('  %2d %s %s%s' % (i, 'ОШИБКА' if msg else 'ок    ', d['title'], note))
        for m in msg: print('       ' + m)
        bad += len(msg)
        im = Image.open(io.BytesIO(pg.screenshot())).convert('RGB').crop((16, 56, 1424, 790)); shots.append(im.resize((im.width // 2, im.height // 2), Image.LANCZOS))
    links = pg.evaluate("[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>h.startsWith(location.origin))")
    if errs: print('  консоль:', errs); bad += len(errs)
    ctx.close()
    cols = 2; w, h = shots[0].size; rows = (len(shots) + 1) // 2
    S = Image.new('RGB', (w * cols + 8, h * rows + 8 * (rows - 1)), '#888')
    for k, im in enumerate(shots): S.paste(im, ((k % cols) * (w + 8), (k // cols) * (h + 8)))
    os.makedirs(os.path.join(ROOT, '_tools', 'shots'), exist_ok=True); S.save(os.path.join(ROOT, '_tools', 'shots', slug + '.jpg'), quality=85)
    return bad
def check_index(b):
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.route('**/*', route)
    pg.goto(BASE + 'home.html'); pg.wait_for_selector('#eng-nav', timeout=20000)
    hrefs = pg.evaluate("[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href'))")
    dead = [h for h in hrefs if h.startswith(BASE) and not os.path.exists(os.path.join(ROOT, h[len(BASE):].split('#')[0]))]
    pg.screenshot(path=os.path.join(ROOT, '_tools', 'shots', 'index.png'))
    print('== оглавление: ссылок %d, битых %d, ошибок %d' % (len(hrefs), len(dead), len(errs))); ctx.close()
    return len(dead) + len(errs)
arg = sys.argv[1] if len(sys.argv) > 1 else 'all'
slugs = SLUGS if arg == 'all' else [arg]
with sync_playwright() as p:
    b = p.chromium.launch(); bad = 0
    os.makedirs(os.path.join(ROOT, '_tools', 'shots'), exist_ok=True)
    for s in slugs: bad += check_page(b, s)
    if arg == 'all': bad += check_index(b)
    b.close()
print('ИТОГ: замечаний %d' % bad); sys.exit(1 if bad else 0)
