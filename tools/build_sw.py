"""Regenerate sw.js with the list of files to keep offline. Run after adding decks or images."""
import os, json, hashlib
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files = ['./', 'index.html', 'manifest.json']
for d in ('css', 'js', 'decks', 'img', 'icons'):
    for base, _, names in os.walk(os.path.join(ROOT, d)):
        for n in sorted(names):
            files.append(os.path.relpath(os.path.join(base, n), ROOT).replace(os.sep, '/'))
h = hashlib.sha1()
for f in files[1:]:
    h.update(open(os.path.join(ROOT, f), 'rb').read())
tpl = open(os.path.join(ROOT, 'tools', 'sw.template.js')).read()
open(os.path.join(ROOT, 'sw.js'), 'w').write(tpl.replace('__VERSION__', h.hexdigest()[:10]).replace('__FILES__', json.dumps(files, indent=0)))
print(len(files), 'files, version', h.hexdigest()[:10])
