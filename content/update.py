"""Rebuild visible HTML from a local CMS export, using only Python 3."""
import argparse
import json
import re
from pathlib import Path
from html import escape
from urllib.parse import urlsplit

here = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument('--verified-only', action='store_true', help='Exclude unconfirmed partners')
parser.add_argument('--source', type=Path, default=here / 'catalog.json')
args = parser.parse_args()
data = json.loads(args.source.read_text(encoding='utf-8'))
page = here.parent / 'v4/index.html'
doc = page.read_text(encoding='utf-8')

def insert(part, value):
    global doc
    a, b = '<!-- ' + part + ' -->', '<!-- /' + part + ' -->'
    if doc.count(a) != 1 or doc.count(b) != 1:
        raise ValueError('Missing template markers for ' + part)
    doc = doc.split(a)[0] + a + '\n' + value + '\n' + b + doc.split(b)[1]

def icon(name):
    return f'<svg class="icon arrow" aria-hidden="true" width="24" height="24"><use href="#i-{name}"/></svg>'

partners = []
for item in data['partners']:
    verified = item.get('verified') is True
    if args.verified_only and not verified:
        continue
    status = 'verified' if verified else 'preview'
    name, category = escape(item['name']), escape(item['category'])
    logo = item.get('logo')
    if logo:
        if not re.fullmatch(r'[a-z0-9-]+[.](?:svg|png|webp)', logo) or not (page.parent / 'images/partners' / logo).is_file():
            raise ValueError(f'Check logo for {name}')
        mark = f'<img src="images/partners/{logo}" alt="{name}" loading="lazy">'
    else:
        mark = name
    bg = ' dark' if item.get('dark') else ''
    partners.append(f'<li data-status="{status}"><span class="mark{bg}">{mark}</span><span>{category}</span></li>')
insert('partners', '\n'.join(partners))
cards, dialogs = [], []
for index, item in enumerate(data['publications']):
    parsed = urlsplit(item['url'])
    if parsed.scheme != 'https' or not parsed.hostname:
        raise ValueError('An HTTPS article URL is required')
    source, title, date, role, lead, detail, url = [
        escape(item[key]) for key in ('source','title','date','role','lead','detail','url')]
    key = f'news-{index}'
    hidden = ' hidden' if index >= 3 else ''
    meta = f'{date} · {role}'
    cards.append(f'''<button data-profile="{key}" aria-haspopup="dialog"{hidden}>
<span class="byline">{source}{icon('plus')}</span><span class="headline">{title}</span>
<span class="abstract">{lead}</span><span class="meta">{meta}</span></button>''')
    dialogs.append(f'''<dialog id="{key}" class="sheet" aria-labelledby="{key}-title">
<button type="button" class="close" aria-label="Закрыть">{icon('x')}</button>
<div class="over">{source}</div><h2 id="{key}-title">{title}</h2><div class="meta">{meta}</div>
<p>{lead} {detail}</p><a class="btn primary" target="_blank" rel="noopener" href="{url}">Открыть оригинал{icon('arrow-up-right')}</a></dialog>''')
insert('articles', '\n'.join(cards))
insert('article-dialogs', '\n'.join(dialogs))
for key, entries in [('partners',partners),('press',cards)]:
    doc = re.sub(f'<section id="{key}"(?: hidden)?>', f'<section id="{key}"'+('' if entries else ' hidden')+'>', doc)
page.write_text(doc, encoding='utf-8')
print(f'Partners: {len(partners)}. Articles: {len(cards)}.')
