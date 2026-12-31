import urllib.request,urllib.parse,json,time,re,html,collections,datetime
from pathlib import Path
from html.parser import HTMLParser
API='https://commons.wikimedia.org/w/api.php'
def api(**kv):
 q={'format':'json','formatversion':2,'maxlag':5,**kv}
 r=urllib.request.urlopen(urllib.request.Request(API+'?'+urllib.parse.urlencode(q),headers={'User-Agent':'SAT-FlyBy/1.8.1 (https://github.com/salgo60/sat-sync)','Accept':'application/json'}),timeout=45)
 data=json.load(r)
 if 'error'in data: raise RuntimeError(data['error'])
 time.sleep(1)
 return data
queue=[('Category:SAT Digitalt Museum',0)];seen=set();files={}
while queue:
 cat,depth=queue.pop(0)
 if cat in seen:continue
 seen.add(cat);p={'action':'query','list':'categorymembers','cmtitle':cat,'cmtype':'file|subcat','cmlimit':'max'}
 while True:
  d=api(**p)
  for m in d['query']['categorymembers']:
   if m['ns']==6:files[m['pageid']]=m['title']
   if m['ns']==14 and depth<3:queue.append((m['title'],depth+1))
  if 'continue' not in d:break
  p.update(d['continue'])
print('categories',len(seen),'files',len(files),flush=True)
rows=[]
for i in range(0,len(files),35):
 d=api(action='query',pageids='|'.join(map(str,list(files)[i:i+35])),prop='coordinates|imageinfo',coprimary='all',colimit='max',iiprop='url|extmetadata|mime',iiurlwidth=480,iiextmetadatafilter='Artist|Credit|LicenseShortName|LicenseUrl|DateTimeOriginal|DateTime|ImageDescription|ObjectName|UsageTerms|Attribution',iilimit=1)
 for p in d['query']['pages']:rows.append(p)
 print('read',len(rows),flush=True)
if not rows or len(rows)!=len(files):raise RuntimeError('Incomplete category read; previous snapshot retained')
d={'categories':list(seen),'files':rows}
import json,re,html,datetime
from html.parser import HTMLParser
from urllib.parse import urlparse
class Plain(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.parts=[];self.href=[]
 def handle_data(self,d):self.parts.append(d)
 def handle_starttag(self,tag,attrs):
  if tag in ('br','p','div','li'):self.parts.append(' ')
  if tag=='a':self.href += [v for k,v in attrs if k=='href' and v]
def parse(v):
 p=Plain();p.feed(v or '');return re.sub(r'\s+',' ',' '.join(p.parts)).strip(),p.href
def domain(u):
 try:return urlparse(u).hostname or ''
 except:return ''
rows=[]
for p in d['files']:
 i=p['imageinfo'][0];m=i['extmetadata']
 def value(k):return m.get(k,{}).get('value','')
 def plain(k):return parse(value(k))[0]
 orig=[u for u in parse(value('Credit'))[1] if domain(u) in ('digitaltmuseum.se','digitaltmuseum.org','digitaltmuseum.no','www.digitaltmuseum.se','www.digitaltmuseum.org','www.digitaltmuseum.no')]
 if not orig:
  orig=[u.rstrip('.,)') for u in re.findall(r'https?://[^\s<>"\']+',value('Credit')) if domain(u) in ('digitaltmuseum.se','digitaltmuseum.org','digitaltmuseum.no')]
 coords=[c for c in p.get('coordinates',[]) if c.get('globe','earth')=='earth']
 coords.sort(key=lambda c:not c.get('primary',False))
 a=[coords[0]['lon'],coords[0]['lat']] if coords else None
 row={'id':str(p['pageid']),'file':p['title'][5:],'a':a,'title':plain('ObjectName') or p['title'][5:], 'desc':plain('ImageDescription'),'date':plain('DateTimeOriginal'),'artist':plain('Artist'),'credit':plain('Attribution') or plain('Credit'),'license':plain('LicenseShortName'),'licenseUrl':value('LicenseUrl'),'source':orig,'thumb':i['thumburl'].split('?')[0],'commons':i['descriptionurl']}
 rows.append(row)
out={'date':datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),'root':'Category:SAT Digitalt Museum','categoryCount':len(d['categories']),'rows':rows}
target=Path(__file__).with_name('historical-data.js')
tmp=target.with_suffix('.tmp')
tmp.write_text('/* Commons SAT Digitalt Museum: metadata snapshot, image rights per file. */\nconst HISTORICAL_DATA='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
tmp.replace(target)
print(f'Published snapshot: {len(rows)} files, {sum(bool(r["a"]) for r in rows)} with coordinates')
