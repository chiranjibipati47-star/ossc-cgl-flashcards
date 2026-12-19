import re,json
s=open('source/computer/work/clean.txt').read()
s=s.replace('\ufb01','fi').replace('\ufb02','fl').replace('\ufb00','ff').replace('\ufb03','ffi')
s=re.sub(r'www\.ssccglpinnacle\.com|Download Pinnacle Exam Preparation App|Pinnacle\n|Computer Knowledge\n','',s)
tok=[]
for m in re.finditer(r'(?<![\w.])Q\.\s?(\d+)\s?\.',s):tok.append((m.start(),'Q',int(m.group(1)),m.end()))
for m in re.finditer(r'Sol\.\s?(\d+)\s?\.?\s?\(([a-dA-D])\)',s):tok.append((m.start(),'S',int(m.group(1)),m.end(),m.group(2).lower()))
tok.sort()
ch=0;out=[];pending={}
for i,t in enumerate(tok):
    nxt=tok[i+1][0] if i+1<len(tok) else len(s)
    if t[1]=='Q':
        if t[2]==1:ch+=1
        pending[(ch,t[2])]=s[t[3]:nxt]
    else:
        body=pending.pop((ch,t[2]),None)
        out.append(dict(ch=ch,n=t[2],raw=body,ans=t[4],sol=s[t[3]:nxt]))
print(len(out),sum(1 for o in out if o['raw'] is None))
json.dump(out,open('source/computer/work/pyq_raw.json','w'))
