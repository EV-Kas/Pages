"""python3 _tools/bank.py — собирает assets/bank.js: общий банк вопросов для страницы «Тренировка» (train.html).
   Открытые вопросы — из справочника (главный вопрос разбора и его «что спросят следом»), вопросы с вариантами — из тестов схем.
   Каждая запись справочника входит один раз и привязана к первой странице сайта, где она показана."""
import sys, os, re, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paths, article
P = {p['slug']: p for p in paths.plan['pages']}
items = []; top = []; seen = set()
for p in paths.plan['pages']:
    for n in p.get('src', []):
        if n not in article.num or n in seen: continue
        seen.add(n); a = article.article(n)
        if a['kind'] == 'q' and a['say']:
            items.append({'id': n + ':0', 'k': 'o', 'q': 'Расскажи: ' + a['title'], 'a': a['say'], 'art': n, 'lv': 0, 's': p['slug']})
            if a['prob'] is not None: top.append({'num': n, 't': a['title'], 'p': a['prob'], 's': p['slug'], 'f': len(a['follow'])})
        for i, f in enumerate(a['follow']):
            items.append({'id': '%s:%d' % (n, i + 1), 'k': 'o', 'q': f['q'], 'a': f['a'], 'art': n, 'lv': 1, 's': p['slug']})
js = "const fs=require('fs');const out={};for(const [slug,f] of JSON.parse(process.argv[1])){global.window={};try{require(f);const P=window.PAGE;if(P&&P.quiz)out[slug]=P.quiz;}catch(e){out[slug]='ERR '+e.message}}console.log(JSON.stringify(out))"
quiz = json.loads(subprocess.check_output(['node', '-e', js, json.dumps([[s, paths.file(s)] for s in paths.SLUGS])]))
bad = [s for s, v in quiz.items() if isinstance(v, str)]
for s, qs in quiz.items():
    if isinstance(qs, str): continue
    for i, z in enumerate(qs):
        it = {'id': '%s#%d' % (s, i), 'k': 'c', 'q': z['q'], 'opts': z['opts'], 'ok': z['ok'], 'why': z.get('why', ''), 's': s}
        if z.get('code'): it['code'] = z['code']
        items.append(it)
weak = []
wf = paths.file('route-weak-spots')
if os.path.exists(wf):
    weak = list(dict.fromkeys(s for s in re.findall(r'\[\[([a-z0-9-]+)\]\]', open(wf, encoding='utf-8').read()) if s in P))
top.sort(key=lambda x: -x['p'])
out = {'items': items, 'top': top, 'weak': weak}
open(os.path.join(paths.ROOT, 'assets', 'bank.js'), 'w', encoding='utf-8').write('/* Банк вопросов тренажёра. Собрано _tools/bank.py, руками не править. */\nwindow.BANK = ' + json.dumps(out, ensure_ascii=False) + ';\n')
print('вопросов: %d (открытых %d, с вариантами %d), разборов с частотой: %d, страниц из списка ошибок: %d, не прочитано тестов: %s, размер %.1f МБ' % (
    len(items), sum(1 for x in items if x['k'] == 'o'), sum(1 for x in items if x['k'] == 'c'), len(top), len(weak), bad, os.path.getsize(os.path.join(paths.ROOT, 'assets', 'bank.js')) / 1e6))
