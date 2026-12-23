# Print each shot's start frame and length from story.ts + words.json (checks the 1-3 s cut rule).
import json,re
W=json.load(open('src/ep/words.json')); by={}
for w in W: by.setdefault(w['line'],[]).append(w)
src=open('src/ep/story.ts').read()
fr=[]
for m in re.finditer(r'S\((0|W\((\d+), (\d+)\) - (\d+)), "([^"]+)"',src):
    f=0 if m.group(1)=='0' else round(by[int(m.group(2))][int(m.group(3))]['s']*30)-int(m.group(4))
    fr.append((f,m.group(5)))
T=round((W[-1]['e']+1.4)*30); fr.append((T,'END'))
for (a,n),(b,_) in zip(fr,fr[1:]): print(f"{a:5d} {n:18s} {(b-a)/30:4.2f}s", "<1" if b-a<30 else (">3" if b-a>90 else ""))
print("TOTAL",T, T/30)
