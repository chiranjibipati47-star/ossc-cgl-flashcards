"""Rewords exam questions in the computer decks (user asked for questions in our own words, same meaning).
source/computer/reword.tsv: id<TAB>new question[<TAB>fixed answer]. Options lines ("\n(a) ...") are kept.
Card ids never change. Run after computer_core.py."""
import json,glob
rw={}
for l in open('source/computer/reword.tsv',encoding='utf-8'):
    p=l.rstrip('\n').split('\t')
    if len(p)>=2:rw[p[0]]=[x.replace('\\n','\n') for x in p[1:]]
n=0
for f in sorted(glob.glob('decks/c[cx]-*.json')):
    d=json.load(open(f,encoding='utf-8'));ch=0
    for c in d['cards']:
        if c['id'] in rw:
            v=rw[c['id']];i=c['q'].find('\n(a)')
            q=v[0][1:] if v[0].startswith('!') else v[0]+(c['q'][i:] if i>=0 else '')
            if q!=c['q']:c['q']=q;ch=1;n+=1
            if len(v)>1 and v[1] and c['a']!=v[1]:c['a']=v[1];ch=1
    if ch:json.dump(d,open(f,'w',encoding='utf-8'),ensure_ascii=False)
print('reworded',n)
