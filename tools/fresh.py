import json,sys,datetime
repo="."; extra=set(sys.argv[1:])
today=datetime.date.today().isoformat()
cut=(datetime.date.today()-datetime.timedelta(days=30)).isoformat()
p=f'{repo}/index.html'; t=open(p).read(); k='const STORIES='; i=t.index(k)+len(k)
a,e=json.JSONDecoder().raw_decode(t,i)
keep,out=[],[]
for s in a:
  prot=any(s.get(x) for x in ('pin','img','vid','aud','emma','trailer'))
  u=s.get('until')
  stale=(u and u<today) or (not u and s.get('date','')<cut) or s['slug'] in extra
  (out if stale and not prot else keep).append(s)
ap=f'{repo}/data/archive.json'; arc=json.load(open(ap)); arc+=out
json.dump(arc,open(ap,'w'),ensure_ascii=False)
t=t[:i]+json.dumps(keep,ensure_ascii=False).replace('</','<\\/')+t[e:]
open(p,'w').write(t)
print(repo,'archived',[s['slug'] for s in out])
