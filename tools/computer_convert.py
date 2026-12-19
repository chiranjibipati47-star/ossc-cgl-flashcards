import json,re,collections
o=json.load(open('source/computer/work/pyq_raw.json'))
NAMES=["Computer Classification & Characteristics","Generations of Computers","Computer Hardware","Central Processing Unit (CPU)","Input & Output Devices","Primary Memory (Main Memory)","Secondary Memory (Storage)","Units of Memory","Software","Operating System & its Features","Types of Operating System","Microsoft Windows","MS Word & its Features","MS Word Commands","Menu Bars & Toolbars in MS Word","MS Excel & its Features","Worksheets in MS Excel","MS Excel Commands","MS Excel Formulas","Functions in MS Excel","MS PowerPoint","Computer Networks","Internet & its Features","URL & IP Address","Electronic Mail (E-mail)","Websites, Search Engines & Browsers","File Extensions","Google Chrome Commands","E-Banking Services","Algorithms & Flowcharts","Programming Languages","Markup Languages","Database Management System (DBMS)","Web Infrastructure & Cloud","Software Testing & Debugging","Computer Security & Cyber Threats","Artificial Intelligence","Number System & Data Representation","IoT, Machine Learning & Robotics","E-Governance & Digital Services","Inventions & Discoveries","Computer Abbreviations"]
def subj(ch):
    if ch in(14,18,28,42):return 'shortcuts'
    if ch<=12 or ch==41:return 'computer-basics'
    if ch<=21:return 'ms-office'
    if ch<=29 or ch==40:return 'internet'
    return 'it-concepts'
SRC=re.compile(r'^.*\b\d{1,2}/\d{1,2}/\d{2,4}\b.*$|^.*\b(RRB|SSC|NTPC|CHSL|CGL|DSSSB|IBPS|SBI|Shift|Tier|CBT|MTS|CPO|Const)\b.*\d{4}.*$',re.M)
def clean(t):
    t=re.sub(r'@@PAGE \d+','',t)
    t=re.sub(r'\s*[●➨➽•]\s*','\n• ',t)
    lines=[l.strip() for l in t.split('\n')]
    out=''
    for l in lines:
        if not l:continue
        if l.startswith('• '):out+='\n'+l
        else:out+=(' ' if out and not out.endswith('\n') else '')+l
    out=re.sub(r'[ \t]{2,}',' ',out).replace(' ,',',').replace(' ?','?').strip()
    return out
NEEDOPT=re.compile(r'\b(NOT|not|EXCEPT|except|incorrect|INCORRECT|false|FALSE|true|TRUE|correct|CORRECT|statement|Statement|match|Match|pair|order|arrange|odd one|sequence|Assertion|following options|following statements)\b|\(i\)|\b1\.\s',)
WEAKANS=re.compile(r'^(all of (the )?(above|these)|none of (the )?(above|these)|both\b|only\b|neither\b|either\b|\(i+\)|[abcd],|\d( and \d)+|[1-4]\s*,)',re.I)
seen=set();decks=collections.defaultdict(list);skipped=[]
for x in o:
    if not x['raw']:skipped.append((x['ch'],x['n'],'noq'));continue
    raw=re.sub(r'@@PAGE \d+','',x['raw'])
    m=re.search(r'\(a\)',raw)
    if not m:skipped.append((x['ch'],x['n'],'noopt'));continue
    qpart,opart=raw[:m.start()],raw[m.start():]
    src=SRC.findall(qpart)
    qpart=SRC.sub('',qpart)
    q=clean(qpart)
    pos=[]
    for L in 'abcd':
        for mm in re.finditer(r'\('+L+r'\)',opart):
            pre=opart[:mm.start()].rstrip();post=opart[mm.end():].lstrip()
            if re.search(r'(\bBoth|\band|\bor|&|,)$',pre,re.I) or re.match(r'(and|or|&|,)\b',post,re.I):continue
            pos.append((L,mm.start()));break
    pos.sort(key=lambda t:t[1])
    opts={}
    for i,(L,k) in enumerate(pos):
        e=pos[i+1][1] if i+1<len(pos) else len(opart)
        opts[L]=clean(opart[k+3:e])
    if x['ans'] not in opts or len(opts)<2:skipped.append((x['ch'],x['n'],'opts'));continue
    ans=opts[x['ans']]
    if re.search(r'\([a-d]\)',ans):
        ex=re.sub(r'\(([a-d])\)',lambda m:'“'+opts.get(m.group(1),m.group(0)).rstrip('.')+'”' if m.group(1)!=x['ans'] else m.group(0),ans)
        ans=ex
    sol=clean(re.split(r'Previous Year Questions',x['sol'])[0])
    # strip repeated answer at start
    a0=ans.rstrip('.').lower()
    if a0 and sol.lower().startswith(a0) and sol[len(a0):len(a0)+1] in ('.',':'):sol=sol[len(a0)+1:].lstrip(' .:-–')
    if len(sol)>520:
        cut=sol[:520];k=max(cut.rfind('. '),cut.rfind('.\n'))
        sol=cut[:k+1] if k>200 else cut.rstrip()+'…'
    show=bool(NEEDOPT.search(q)) or bool(WEAKANS.match(ans))
    front=q
    if show:front+='\n'+'\n'.join(f'({k}) {v}' for k,v in sorted(opts.items()))
    key=re.sub(r'\W','',(q+ans).lower())
    if key in seen:skipped.append((x['ch'],x['n'],'dup'));continue
    seen.add(key)
    if len(q)<8:skipped.append((x['ch'],x['n'],'short'));continue
    c={'id':f"comp-{x['ch']:02d}-{x['n']:03d}",'q':front,'a':ans}
    if sol and len(sol)>15:c['exp']=sol
    decks[x['ch']].append(c)
json.dump({'decks':{k:v for k,v in decks.items()},'skipped':skipped},open('source/computer/work/cards.json','w'),ensure_ascii=False,indent=0)
print(sum(len(v) for v in decks.values()),len(skipped),collections.Counter(s[2] for s in skipped))
print(sum(1 for v in decks.values() for c in v if '\n(a)' in c['q']),'with options')
