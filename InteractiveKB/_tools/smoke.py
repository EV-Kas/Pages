#!/usr/bin/env python3
"""Быстрая проверка всех страниц: загрузка, ошибки консоли, шаг с прогнозом, шаг теста (ширина кода, ответы на все вопросы). python3 smoke.py [с] [по]"""
import sys, os, json
os.environ.setdefault('VENDOR', '/home/claude/vendor/node_modules')
src = open('/home/claude/site/dotnet/_tools/check.py').read(); g = {'__file__': '/home/claude/site/dotnet/_tools/check.py', '__name__': 'chk'}
exec(src[:src.find('def check_page')], g)
from playwright.sync_api import sync_playwright
plan = [p['slug'] for p in json.load(open('/home/claude/site/dotnet/_tools/plan.json'))['pages']]
a = int(sys.argv[1]) if len(sys.argv) > 1 else 0; b = int(sys.argv[2]) if len(sys.argv) > 2 else len(plan)
bad = 0
with sync_playwright() as p:
    br = p.chromium.launch(); ctx = br.new_context(viewport={'width': 1440, 'height': 900}); pg = ctx.new_page(); pg.route('**/*', g['route'])
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    for slug in plan[a:b]:
        errs.clear(); msg = []
        pg.goto(g['BASE']+g['PATH'][slug]+ '/index.html#kod'); pg.wait_for_selector('#stage', timeout=20000)
        info = pg.evaluate('({n: window.PAGE.steps.length, quiz: (window.PAGE.quiz||[]).length, ask: window.PAGE.steps.findIndex(s => s.ask) + 1, last: window.PAGE.steps[window.PAGE.steps.length-1].quiz === true})')
        if slug.startswith('route-') and not info['quiz']:   # маршруты: только ссылки, теста нет
            if errs: bad += 1; print(slug, '— консоль:', '; '.join(errs[:2]))
            continue
        if not info['quiz'] or not info['last']: msg.append('нет шага теста')
        if info['ask']:
            pg.goto(g['BASE']+g['PATH'][slug]+ '/index.html#%d' % info['ask']); pg.reload(); pg.wait_for_selector('.eng-ask', timeout=8000)
            pg.locator('.eng-ask button').first.click(); pg.wait_for_timeout(120)
            if pg.evaluate('document.documentElement.scrollHeight > innerHeight + 2'): msg.append('шаг с прогнозом выше экрана')
        pg.goto(g['BASE']+g['PATH'][slug]+ '/index.html#%d' % info['n']); pg.reload(); pg.wait_for_selector('.eng-quiz', timeout=8000)
        n = pg.locator('.eng-quiz > div').count()
        if n != info['quiz']: msg.append('вопросов на экране %d из %d' % (n, info['quiz']))
        for i in range(n): pg.locator('.eng-quiz > div').nth(i).locator('button').first.click()
        pg.wait_for_timeout(150)
        wide = pg.evaluate("[...document.querySelectorAll('.eng-quiz pre')].filter(p => p.scrollWidth > p.clientWidth + 1).length")
        if wide: msg.append('код в тесте шире блока: %d' % wide)
        done = pg.evaluate("document.querySelector('.MuiCardContent-root').innerText")
        import re as _re
        if not _re.search(r'\d из \d', done) or 'Пройти заново' not in done: msg.append('нет итога теста')
        if errs: msg.append('консоль: ' + '; '.join(errs[:2]))
        if msg: bad += 1; print(slug, '—', ' | '.join(msg))
print('проверено', len(plan[a:b]), 'страниц; с замечаниями', bad)
