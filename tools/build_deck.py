"""Build deck JSON files from text card lists.

Usage: python3 tools/build_deck.py source/polity polity polity polity
       (source folder, deck id prefix, subject id from decks/index.json, image folder)
Each source file pNN.txt starts with "## Deck title", then one card per line:
    Question || Answer        (use \\n for a line break in the answer)
    Question || IMG:img/path.jpg   (answer is a picture)
    [img/path.jpg] Question || Answer   (picture on the question side)
Card ids come from the line order, so only ever ADD lines at the end of a file.
A "recall the mind map" card is added per page if img/<prefix>/map-NN.jpg exists.
"""
import json, glob, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src, prefix, subject, imgdir = sys.argv[1:5]  # subject = subject id from decks/index.json, e.g. polity
out = []
for f in sorted(glob.glob(os.path.join(ROOT, src, 'p*.txt'))):
    n = int(re.search(r'p(\d+)', os.path.basename(f)).group(1))
    lines = open(f, encoding='utf-8').read().splitlines()
    title = lines[0].lstrip('# ').strip()
    did = f'{prefix}-{n:02d}'
    cards = []
    for i, l in enumerate([l for l in lines[1:] if '||' in l]):
        q, a = [x.strip() for x in l.split('||', 1)]
        c = {'id': f'{did}-{i+1:03d}'}
        if a.startswith('IMG:'):
            c.update(q=q.replace('Picture: ', '', 1), a='', aimg=a[4:])
        else:
            c.update(q=q, a=a.replace('\\n', '\n'))
        m2 = re.match(r'^\[(img/[^\]]+)\]\s*(.*)$', c['q'])
        if m2:
            c['img'], c['q'] = m2.group(1), m2.group(2)
        cards.append(c)
    m = f'img/{imgdir}/map-{n:02d}.jpg'
    if os.path.exists(os.path.join(ROOT, m)):
        cards.append({'id': f'{did}-map', 'q': f'Recall the whole mind map: {title}. Name as many branches as you can, then check.', 'a': '', 'aimg': m})
    for c in cards:
        for k in ('aimg', 'img'):
            if c.get(k) and not os.path.exists(os.path.join(ROOT, c[k])):
                print('MISSING IMAGE', c[k])
    json.dump({'id': did, 'name': title, 'subject': subject, 'cards': cards},
              open(os.path.join(ROOT, 'decks', did + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    out.append(did + '.json')
    print(did, title, len(cards))
idx_path = os.path.join(ROOT, 'decks', 'index.json')
idx = json.load(open(idx_path))
for d in out:
    if d not in idx['decks']:
        idx['decks'].append(d)
json.dump(idx, open(idx_path, 'w'), indent=1)
