import json,re,glob,collections
D={}
for f in sorted(glob.glob('/home/user/ossc-cgl-flashcards/decks/comp-[0-9]*.json')):
    d=json.load(open(f));D[int(d['id'][5:])]=d
STOP=set('the a an of in is to which following what for and or are be by on with that this as used from it its at can following called known ms microsoft 365 2010 2016 2019 2007 2013 office word excel powerpoint does do you your computer computers term'.split())
def toks(q):
    q=q.split('\n(a)')[0].lower()
    return set(w for w in re.findall(r'[a-z0-9+#]+',q) if w not in STOP and len(w)>1)
def na(a):return re.sub(r'[^a-z0-9+]','',a.lower())
cards=[]
for ch,d in D.items():
    for c in d['cards']:cards.append(dict(ch=ch,c=c,t=toks(c['q']),a=na(c['a'])))
# clustering (union find)
par=list(range(len(cards)))
def f(i):
    while par[i]!=i:par[i]=par[par[i]];i=par[i]
    return i
byans=collections.defaultdict(list)
for i,x in enumerate(cards):byans[x['a']].append(i)
def jac(a,b):return len(a&b)/max(1,len(a|b))
for i in range(len(cards)):
    for j in range(i+1,len(cards)):
        J=jac(cards[i]['t'],cards[j]['t'])
        if (cards[i]['a']==cards[j]['a'] and cards[i]['a'] and J>=0.34) or J>=0.8:
            par[f(i)]=f(j)
cl=collections.defaultdict(list)
for i in range(len(cards)):cl[f(i)].append(i)
print('cards',len(cards),'clusters',len(cl),'multi',sum(1 for v in cl.values() if len(v)>1))
json.dump({'cards':[{'ch':x['ch'],'id':x['c']['id']} for x in cards],'clusters':list(cl.values())},open('/tmp/w/clusters.json','w'))
big=sorted(cl.values(),key=len,reverse=True)[:8]
for v in big:print(len(v),[cards[i]['c']['a'][:30] for i in v][:4],cards[v[0]]['c']['q'][:80])

# ---- redo clustering: same answer only
par=list(range(len(cards)))
for a,ids in byans.items():
    if not a:continue
    for x in range(len(ids)):
        for y in range(x+1,len(ids)):
            i,j=ids[x],ids[y];J=jac(cards[i]['t'],cards[j]['t'])
            if J>=0.3 or (len(a)>=4 and J>=0.2):par[f(i)]=f(j)
cl=collections.defaultdict(list)
for i in range(len(cards)):cl[f(i)].append(i)
print('same-answer clusters',len(cl),'multi',sum(1 for v in cl.values() if len(v)>1),'dups removed',len(cards)-len(cl))
W={**{c:3 for c in [1,2,5,6,7,8,9,10,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,36,41,42]},**{c:2 for c in [3,4,11,27,28,29,30,31,32,33,34,37,38,39,40]},35:1}
FRAC={3:0.42,2:0.26,1:0.2}
TECH=re.compile(r'8085|8086|8051|8052|8044|microcontroller|opcode|interrupt|pipelin|assembly|getppid|pid\b|semaphore|deadlock|thrash|paging|page replacement|bus width|address line|flip.?flop|mux|decoder|clock cycle|baud|hamming|parity bit|\bnand\b|\bxor\b|turing|lisp|prolog|haskell|cobol|fortran|ternary|octal|hexadecimal|binary number|2.s complement|1.s complement|kernel mode|scheduling|preemptive|cpu burst',re.I)
HOT=re.compile(r'shortcut|ctrl|alt\s*\+|\bf\d{1,2}\b|full form|stands for|abbreviat|virus|worm|malware|phishing|trojan|firewall|spam|ransom|hack|topology|\bosi\b|router|switch|\bhub\b|modem|protocol|http|ftp|smtp|\bpop|imap|\burl\b|dns|domain|ip address|e-?mail|\bcc\b|bcc|outbox|inbox|attachment|mail merge|format painter|macro|wrap text|print area|data validation|table of contents|header|footer|superscript|subscript|vlookup|\bsum\b|count|average|trunc|\bif\b function|normaliz|primary key|foreign key|\bsql\b|algorithm|flowchart|compress|task manager|generation|transistor|integrated circuit|vacuum|\bram\b|\brom\b|cache|register|input device|output device|unicode|ascii|bit\b|byte|supervised|cloud|intranet|extranet|browser|search engine|father|invent|developed by|lan\b|wan\b|man\b|bluetooth|wi-?fi|password|captcha|cookie|blog|hyperlink|slide|animation|transition|chart|pivot|filter|sort|freeze|merge|cell reference|absolute|formula|operating system|windows|recycle bin|taskbar|desktop|file extension|\.docx|\.xlsx|\.pptx|pdf|jpeg|gif|mp3|unit|kilobyte|megabyte|gigabyte|terabyte|nibble',re.I)
res=[]
for k,v in cl.items():
    ch=collections.Counter(cards[i]['ch'] for i in v).most_common(1)[0][0]
    # representative: no options preferred, has exp, shorter question
    rep=min(v,key=lambda i:(('\n(a)' in cards[i]['c']['q'])*1,-('exp' in cards[i]['c']),len(cards[i]['c']['q'])))
    c=cards[rep]['c'];q=c['q']
    s=W[ch]+min(2,len(v)-1)*1.0
    if HOT.search(q+' '+c['a']):s+=1.2
    if TECH.search(q+' '+c['a']):s-=2
    if len(q)>260:s-=1.5
    elif len(q)>170:s-=0.6
    if len(q.split('\n')[0])<95:s+=0.3
    if '\n(a)' in q:s-=0.4
    if re.search(r'assertion|statement|\(i\)|\bI\.\s|1\)',q,re.I):s-=0.8
    if re.match(r'(both|neither|only|all of|none of)',c['a'],re.I):s-=0.5
    if 'exp' not in c:s-=0.3
    res.append(dict(ch=ch,ids=[cards[i]['c']['id'] for i in v],rep=c['id'],s=s))
core=set();bych=collections.defaultdict(list)
for r in res:bych[r['ch']].append(r)
for ch,rs in bych.items():
    rs.sort(key=lambda r:-r['s'])
    n=max(4,round(len(rs)*FRAC[W[ch]]))
    for r in rs[:n]:core.add(r['rep'])
print('core',len(core))
for ch in sorted(bych):print(ch,len(bych[ch]),sum(1 for r in bych[ch] if r['rep'] in core),end=' | ')
json.dump({'core':sorted(core),'res':res},open('/tmp/w/selection.json','w'))
