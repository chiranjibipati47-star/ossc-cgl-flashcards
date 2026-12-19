"""Splits the computer cards into a core set (most useful for OSSC CGL) and an Extra practice set.
Reads decks/comp-*.json (built by build_computer_decks.py) and source/computer/selection.json.
Writes topic decks cc-*.json (core) and cx-*.json (extra), and inventions deck inv-core / inv-extra.
Card ids never change, so progress carries over."""
import json,glob,re,collections
R='decks/'
idx=json.load(open(R+'index.json'))
D={}
for f in sorted(glob.glob('source/computer/built/comp-*.json')):
    d=json.load(open(f));D[d['id']]=d
sel=json.load(open('source/computer/selection.json'));core=set(sel['core'])
GROUPS=[  # (deck key, name, subject, chapters)
 ('basics','Computer Basics & Generations','computer-basics',[1,2,3]),
 ('cpu-mem','CPU, Memory & Storage','computer-basics',[4,6,7,8]),
 ('io','Input & Output Devices','computer-basics',[5]),
 ('sw-os','Software, OS & Windows','computer-basics',[9,10,11,12]),
 ('word','MS Word','ms-office',[13,14,15]),
 ('excel','MS Excel','ms-office',[16,17,18,19,20]),
 ('ppt','MS PowerPoint','ms-office',[21]),
 ('network','Computer Networks','internet',[22]),
 ('web','Internet, URL & Browsers','internet',[23,24,26,27,28]),
 ('email','E-mail','internet',[25]),
 ('ebank','E-Banking & E-Governance','internet',[29,40]),
 ('prog','Programming, Algorithms & HTML','it-concepts',[30,31,32]),
 ('dbms','DBMS & Cloud','it-concepts',[33,34]),
 ('security','Cyber Security','it-concepts',[36]),
 ('ai','AI, IoT & Number System','it-concepts',[35,37,38,39]),
 ('inv','Inventions & Inventors','inventions',[41]),
 ('abbr-q','Full Forms (exam questions)','shortcuts',[42]),
]
KEY=set('ALU API ARPANET ASCII BCC BIOS CAD CAPTCHA CC CD CLI CMOS COBOL CPU CRT DBMS DDR DHCP DNS DOS DPI DRAM DVD E-mail EBCDIC ENIAC FAT FIFO FLOPS FORTRAN FTP GB GIF GIGO GPU GUI HDD HDMI HTML HTTP HTTPS IC ICT IMAP IP IPv4 IPv6 ISP IT JPEG KB LAN LCD LED LIFO MAC MAN MB MICR MIDI MIME MIPS MODEM MPEG NIC OCR OLED OMR OOP OS OTP PAN PDF PNG POP POP3 PPP RAM RDBMS RFID ROM SIM SMTP SQL SSD SSL TB TCP TCP/IP TFT TLD TLS UDP UNIVAC UPS URL USB VDU VGA VIRUS VoIP VPN VLSI WAN WAP Wi-Fi WLAN WWW XML Y2K ZIP AI BASIC IEEE ISO W3C PCB EEPROM EPROM PROM SRAM SDRAM ULSI LSI MSI SSI'.split())
FIX={'AMOLED':['Active-Matrix Organic Light-Emitting Diode'],'CMOS':['Complementary Metal-Oxide Semiconductor'],'HCL':['Hardware Compatibility List']}
DROP={'Light','Metal'}
out={}
def deck(did,name,subj,cards,extra=False):
    d={'id':did,'name':name,'subject':subj,'cards':cards}
    if extra:d['extra']=True
    json.dump(d,open(R+did+'.json','w'),ensure_ascii=False);out[did]=len(cards)
for key,name,subj,chs in GROUPS:
    cc=[];cx=[]
    for ch in chs:
        for c in D[f'comp-{ch:02d}']['cards']:(cc if c['id'] in core else cx).append(c)
    if key=='inv':
        inv=json.load(open('source/computer/inventions.json'))
        cc=[c for c in inv if c.get('core')]+cc;cx=[c for c in inv if not c.get('core')]+cx
        for c in inv:c.pop('core',None)
    deck('cc-'+key,name,subj,cc);deck('cx-'+key,'Extra: '+name,'extra-'+('computer' if subj!='inventions' else 'computer'),cx,True)
# full forms
ab=D['comp-abbr']['cards'];ka=[];xa=[]
for c in ab:
    a=re.sub(r'^Full form of \*\*(.*)\*\*\?$',r'\1',c['q'])
    if a in DROP:continue
    if a in FIX:c['a']=FIX[a][0]
    if a=='DVD':c['q']='Full form of **HD DVD**?'
    (ka if a in KEY else xa).append(c)
deck('cc-abbr','Important Full Forms','shortcuts',ka);deck('cx-abbr','Extra: More Full Forms (A–Z)','extra-computer',xa,True)
# index: replace comp-* with cc/cx
idx['decks']=[f for f in idx['decks'] if not f.startswith(('comp-','cc-','cx-'))]
order=['cc-'+g[0] for g in GROUPS]+['cc-abbr']+['cx-'+g[0] for g in GROUPS]+['cx-abbr']
idx['decks']+= [o+'.json' for o in order]
subs={s['id']:s for s in idx['subjects']}
subs['shortcuts']['desc']='Shortcuts and important full forms'
if 'inventions' not in subs:idx['subjects'].append({'id':'inventions','name':'Inventions & Inventors','group':'Computer','icon':'trophy','desc':'Who invented what in computing'})
if 'extra-computer' not in subs:idx['subjects'].append({'id':'extra-computer','name':'Extra computer practice','group':'Extra','icon':'list','desc':'Less important and repeated questions, kept for extra practice'})
json.dump(idx,open(R+'index.json','w'),ensure_ascii=False,indent=1)
c=sum(v for k,v in out.items() if k.startswith('cc-'));x=sum(v for k,v in out.items() if k.startswith('cx-'))
print('core',c,'extra',x);print(out)
exec(open('tools/apply_reword.py').read())
