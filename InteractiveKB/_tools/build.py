#!/usr/bin/env python3
"""Собирает манифест и оболочки страниц.
   python3 _tools/build.py
   Читает _tools/plan.json: разделы (sections) с темами и страницы (у каждой sec и topic).
   Страница лежит в <папка раздела>/<папка темы>/<slug>/ и считается готовой, если там есть page.js.
   Пишет assets/pages.js, оболочку index.html для каждой готовой страницы и точку входа home.html в корне."""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
plan = json.load(open(os.path.join(ROOT, '_tools', 'plan.json'), encoding='utf-8'))
SHELL = '''<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s · .NET по шагам</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap">
<link rel="stylesheet" href="../../../assets/engine.css">
</head>
<body>
<div id="root"><p id="fallback">Этой странице нужны скрипты, а здесь они не запускаются. Открой страницу в браузере.</p></div>
<script src="../../../assets/pages.js"></script>
<script src="page.js"></script>
<script src="../../../assets/engine.js"></script>
</body>
</html>
'''
HOME = SHELL.replace('../../../', '').replace('<script src="page.js"></script>\n', '').replace('%(title)s · ', '')
dirs = {(s['id'], t['id']): s['dir'] + '/' + t['dir'] for s in plan['sections'] for t in s['topics']}
slugs = {p['slug'] for p in plan['pages']}
pages, ready = [], 0
for p in plan['pages']:
    for n in p.get('needs', []):
        if n not in slugs: sys.exit('plan.json: %s ссылается на неизвестную страницу %s' % (p['slug'], n))
    if (p['sec'], p['topic']) not in dirs: sys.exit('plan.json: у %s неизвестная тема %s/%s' % (p['slug'], p['sec'], p['topic']))
    path = dirs[(p['sec'], p['topic'])] + '/' + p['slug']
    js = os.path.join(ROOT, path, 'page.js')
    e = {k: p[k] for k in ('slug', 'sec', 'topic', 'kind', 'title', 'about', 'needs', 'prio')}
    e['path'] = path
    if p.get('confuse'): e['confuse'] = p['confuse']
    if p.get('hidden'): e['hidden'] = True   # скрыта: нет в дереве, поиске и тренировке, файлы на месте
    e['ready'] = os.path.exists(js)
    if e['ready']:
        ready += 1
        src = open(js, encoding='utf-8').read()
        e['steps'] = len(re.findall(r'\{\s*tag:', src))
        # слова для поиска похожих тем: заголовки шагов и подзаголовок страницы
        kw = re.findall(r'\b(?:title|sub):\s*"((?:[^"\\\\]|\\\\.)*)"', src)
        e['kw'] = ' '.join(dict.fromkeys(k for k in kw if k not in ('Итог', 'Проверь себя', p['title'])))[:700]
        if ('slug: "%s"' % p['slug']) not in src: sys.exit('%s/page.js: slug не совпадает с папкой' % p['slug'])
        for link in re.findall(r'\[\[([a-z][a-z0-9-]*)(?:\||\]\])', src):
            if link not in slugs: sys.exit('%s/page.js: ссылка [[%s]] на неизвестную страницу' % (p['slug'], link))
        shell = SHELL % {'title': p['title']}
        if os.path.exists(os.path.join(ROOT, path, 'article.js')):   # полный текст разборов: включает режимы «Разбор» и «Тренировка»
            shell = shell.replace('<script src="page.js"></script>', '<script src="page.js"></script>\n<script src="article.js"></script>')
        if os.path.exists(os.path.join(ROOT, path, 'map.js')):   # вся картина темы: включает вкладку «Схема»
            shell = shell.replace('<script src="page.js"></script>', '<script src="page.js"></script>\n<script src="map.js"></script>')
        open(os.path.join(ROOT, path, 'index.html'), 'w', encoding='utf-8').write(shell)
    pages.append(e)
known = {e['path'] for e in pages}
for base, ds, fs in os.walk(ROOT):
    rel = os.path.relpath(base, ROOT).replace(os.sep, '/')
    if 'page.js' in fs and rel not in known: sys.exit('Папка %s есть, а в plan.json её нет (или она лежит не в своей теме)' % rel)
open(os.path.join(ROOT, 'home.html'), 'w', encoding='utf-8').write(HOME)
if os.path.exists(os.path.join(ROOT, 'assets', 'bank.js')):   # страница «Тренировка»: та же оболочка, что у главной, плюс банк вопросов (собирает bank.py)
    open(os.path.join(ROOT, 'train.html'), 'w', encoding='utf-8').write(HOME.replace('<script src="assets/engine.js', '<script src="assets/bank.js"></script>\n<script src="assets/engine.js').replace('<title>', '<title>Тренировка · '))
site = {'title': plan['title'], 'sub': plan['sub'], 'sections': plan['sections'], 'pages': pages}
if plan.get('corpus'): site['corpus'] = plan['corpus']
open(os.path.join(ROOT, 'assets', 'pages.js'), 'w', encoding='utf-8').write(
    '/* Сгенерировано _tools/build.py из _tools/plan.json. Руками не править. */\nwindow.SITE = ' + json.dumps(site, ensure_ascii=False, indent=1) + ';\n')
print('Страниц в плане: %d, готово: %d' % (len(pages), ready))
