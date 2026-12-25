#!/usr/bin/env python3
"""Быстрая проверка всех страниц по шагам: ошибки консоли, страница выше экрана, шапка не помещается, прокрутка карточки. python3 quick.py a b"""
import sys, os, json
os.environ.setdefault('VENDOR', '/home/claude/vendor/node_modules')
C='/home/claude/site/dotnet/_tools/check.py'; src=open(C).read(); src=src[:src.find('def check_page')]
g={'__file__':C,'__name__':'chk'}; exec(src,g)
plan=[p['slug'] for p in json.load(open('/home/claude/site/dotnet/_tools/plan.json'))['pages']]
a,b=int(sys.argv[1]),int(sys.argv[2]); bad=0
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_context(viewport={'width':1440,'height':900}).new_page(); pg.route('**/*',g['route'])
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    for slug in plan[a:b]:
        try:
            pg.goto(g['BASE']+g['PATH'][slug]+'/index.html#kod'); pg.wait_for_selector('#stage',timeout=20000)
        except Exception as e:
            print(slug,'НЕ ОТКРЫЛАСЬ',str(e)[:80]); bad+=1; continue
        n=pg.evaluate('window.PAGE.steps.length'); out=[]
        for i in range(1,n+1):
            if i>1: pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(130)
            d=pg.evaluate("(()=>{const c=document.querySelector('.MuiCardContent-root');const tb=document.querySelector('.MuiToolbar-root');return {s:c?c.scrollHeight-c.clientHeight:0,h:document.documentElement.scrollHeight-innerHeight,t:tb?tb.scrollWidth-tb.clientWidth:0,last:%d}})()"%(1 if i>=n-1 else 0))
            if d['h']>8: out.append('%d:страница+%d'%(i,d['h']))
            if d['t']>2: out.append('%d:шапка+%d'%(i,d['t']))
            if d['s']>60 and i<n-1: out.append('%d:карточка+%d'%(i,d['s']))
            if d['s']>12 and i>=n-1: out.append('%d:итог+%d'%(i,d['s']))
        if out or errs: print(slug,' '.join(out),('ОШИБКА '+errs[0][:120]) if errs else ''); bad+=1
        errs.clear()
print('проверено',b-a if b<len(plan) else len(plan)-a,'с замечаниями',bad)
