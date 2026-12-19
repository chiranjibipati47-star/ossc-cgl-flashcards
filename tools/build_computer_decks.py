"""Writes decks/comp-*.json from source/computer/ (made by computer_parse.py + computer_convert.py from the Pinnacle Computer Awareness PDF)."""
import json,re
NAMES=["Computer Classification & Characteristics","Generations of Computers","Computer Hardware","Central Processing Unit (CPU)","Input & Output Devices","Primary Memory (Main Memory)","Secondary Memory (Storage)","Units of Memory","Software","Operating System & its Features","Types of Operating System","Microsoft Windows","MS Word & its Features","MS Word Commands","Menu Bars & Toolbars in MS Word","MS Excel & its Features","Worksheets in MS Excel","MS Excel Commands","MS Excel Formulas","Functions in MS Excel","MS PowerPoint","Computer Networks","Internet & its Features","URL & IP Address","Electronic Mail (E-mail)","Websites, Search Engines & Browsers","File Extensions","Google Chrome Commands","E-Banking Services","Algorithms & Flowcharts","Programming Languages","Markup Languages","Database Management System (DBMS)","Web Infrastructure & Cloud","Software Testing & Debugging","Computer Security & Cyber Threats","Artificial Intelligence","Number System & Data Representation","IoT, Machine Learning & Robotics","E-Governance & Digital Services","Inventions & Discoveries","Computer Abbreviations"]
def subj(ch):
    if ch in(14,18,28,42):return 'shortcuts'
    if ch<=12 or ch==41:return 'computer-basics'
    if ch<=21:return 'ms-office'
    if ch<=29 or ch==40:return 'internet'
    return 'it-concepts'
def tidy(t):return re.sub(r'[ \t]+\n','\n',t.replace('\ufb01','fi').replace('\ufb02','fl').replace('\ufb03','ffi').replace('\ufb04','ffl')).strip()
cd=json.load(open('source/computer/pyq-cards.json'))['decks']
idx=json.load(open('decks/index.json'))
for s in idx['subjects']:
    if s['id']=='internet':s['desc']='Internet, networks, email, e-banking'
if not any(s['id']=='it-concepts' for s in idx['subjects']):
    idx['subjects'].append({'id':'it-concepts','name':'Programming & IT','group':'Computer','icon':'zap','desc':'Programming, DBMS, cloud, security, AI'})
tot=0
for ch in range(1,43):
    cards=[]
    for c in cd[str(ch)]:
        c={k:(v if k=='id' else tidy(v)) for k,v in c.items()}
        if c['a'] and len(c['q'])>=8:cards.append(c)
    json.dump({'id':f'comp-{ch:02d}','name':NAMES[ch-1],'subject':subj(ch),'cards':cards},open(f'decks/comp-{ch:02d}.json','w'),ensure_ascii=False)
    if f'comp-{ch:02d}.json' not in idx['decks']:idx['decks'].append(f'comp-{ch:02d}.json')
    tot+=len(cards)
ab=json.load(open('source/computer/abbreviations.json'))
cards=[{'id':f'comp-abbr-{i:03d}','q':f'Full form of **{tidy(a)}**?','a':tidy(' / '.join(bs))} for i,(a,bs) in enumerate(ab,1)]
json.dump({'id':'comp-abbr','name':'Computer Full Forms (A–Z)','subject':'shortcuts','cards':cards},open('decks/comp-abbr.json','w'),ensure_ascii=False)
if 'comp-abbr.json' not in idx['decks']:idx['decks'].append('comp-abbr.json')
json.dump(idx,open('decks/index.json','w'),ensure_ascii=False,indent=1)
print(tot,'question cards,',len(cards),'full forms')
