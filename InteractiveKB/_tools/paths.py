"""Где лежит страница: <папка раздела>/<папка темы>/<slug>. Раскладка задана в plan.json (sections, у страницы sec и topic)."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
plan = json.load(open(os.path.join(ROOT, '_tools', 'plan.json'), encoding='utf-8'))
_dirs = {(s['id'], t['id']): s['dir'] + '/' + t['dir'] for s in plan['sections'] for t in s['topics']}
PATH = {p['slug']: _dirs[(p['sec'], p['topic'])] + '/' + p['slug'] for p in plan['pages']}
SLUGS = [p['slug'] for p in plan['pages']]
def path(slug): return PATH[slug]
def file(slug, name='page.js'): return os.path.join(ROOT, PATH[slug], name)
