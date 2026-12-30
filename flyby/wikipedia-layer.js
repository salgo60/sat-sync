// Independent, opt-in Wikipedia layer. Candidate identity is Wikidata P14545
// + an actual Wikipedia sitelink; never infer membership from a name or OSM tag.
let wikiOn=params.get('wiki')==='1'||/^Q[1-9]\d*$/.test(params.get('wikidata')||'')
let wikiPending=/^Q[1-9]\d*$/.test(params.get('wikidata')||'')?params.get('wikidata'):'',wikiSelected='',wikiLayerState='idle'
const wikiItems=new Map()
const wikiLayerQuery=`SELECT DISTINCT ?item ?id ?article ?site ?coord ?label ?pic WHERE {
  ?item wdt:P14545 ?id.
  ?article schema:about ?item; schema:isPartOf ?site.
  FILTER(STRENDS(STR(?site), ".wikipedia.org/"))
  OPTIONAL { ?item wdt:P625 ?coord }
  OPTIONAL { ?item rdfs:label ?label FILTER(LANG(?label)="sv") }
  OPTIONAL { ?item wdt:P18 ?pic }
}`
function wikiCoords(value){
 const m=String(value||'').match(/^Point\(\s*([-+\d.eE]+)\s+([-+\d.eE]+)\s*\)$/)
 if(!m)return null
 const a=[+m[1],+m[2]]
 return validWikiCoords(a)?a:null
}
function validWikiCoords(a){return Array.isArray(a)&&a.length===2&&a.every(Number.isFinite)&&Math.abs(a[0])<=180&&Math.abs(a[1])<=90}
function wikiLocal(id,q){
 const all=[...P,...O].filter(p=>p.id===id&&validWikiCoords(p.a))
 const exact=all.filter(p=>p.q===q)
 if(exact.length)return exact[0]
 if(all.some(p=>p.q&&p.q!==q)||(WD[id]||[]).some(row=>row.q!==q))return null
 const unlabeled=all.filter(p=>!p.q)
 if(unlabeled.length&&unlabeled.every(v=>dist(v.a,unlabeled[0].a)<25))return unlabeled[0]
 const section=S.find(s=>s.sat_id===id&&s.wikidata_q===q)
 if(section&&validWikiCoords([section.lon,section.lat]))return {id,q,n:section.title,s:section.slug,c:'Wikipedia',a:[section.lon,section.lat]}
 return null
}
function mergeWikiItem(q,id,article,a,label,pic){
 if(!/^Q[1-9]\d*$/.test(q)||!isValid(id)||!article)return
 let item=wikiItems.get(q)
 if(!item){item={q,ids:new Set,articles:{},coords:[],label:'',pic:''};wikiItems.set(q,item)}
 if(!item.ids.has(id))item.localMatch=null;item.ids.add(id);item.articles[article.code]=article
 if(validWikiCoords(a)&&!item.coords.some(x=>x[0]===a[0]&&x[1]===a[1]))item.coords.push(a)
 if(label)item.label=label
 if(pic&&!item.pic)item.pic=pic
}
function fallbackWikiRows(){
 // The existing audit query independently confirms P14545 and sv/en sitelinks.
 for(const [id,rows] of Object.entries(WD))for(const row of rows)for(const code of ['sv','en']){
  const a=articleFromURL(row[code]);if(a)mergeWikiItem(row.q,id,a,null,'',row.im)
 }
 if(wikiOn)redrawWikipedia()
}
function wikipediaOrder(articles,code=wikiLanguage()){
 return [...new Set([code,'sv','en',...Object.keys(articles).sort()])].map(k=>articles[k]).filter(Boolean)
}
function wikiPoint(q){
 const r=wikiItems.get(q);if(!r)return null
 if(!r.localMatch){const ids=[...r.ids].sort(),matches=ids.map(id=>wikiLocal(id,q)),index=matches.findIndex(Boolean);r.localMatch={ids,local:index>=0?matches[index]:null,id:index>=0?ids[index]:ids[0]};r.localMatch.localOsm=O.find(o=>o.id===r.localMatch.id&&o.q===q)||null}
 const {ids,local,id,localOsm}=r.localMatch
 const article=wikipediaOrder(r.articles)[0],wdCoord=r.coords.length===1?r.coords[0]:null,a=wdCoord||local?.a||null
 return {...local,id,q,a,ids,wikiLayer:true,wikiArticles:r.articles,localOsm,n:article?.title||r.label||local?.n||q,en:article?.title||r.label||local?.en||q,c:local?.c||'Wikipedia',im:local?.im||r.pic,coordinateSource:wdCoord?'Wikidata':local?'SAT / OSM':''}
}
const wikiPoints=()=>[...wikiItems.keys()].map(wikiPoint).filter(Boolean)
const wikiMapped=()=>wikiPoints().filter(p=>validWikiCoords(p.a))
function wikiLayerLabel(){return 'Wikipedia'+(wikiItems.size?' · '+wikiMapped().length.toLocaleString(locale()):'')}
function wikiLayerStatus(){
 let total=wikiItems.size,mapped=wikiMapped().length
 let n=total?mapped.toLocaleString(locale())+' / '+total.toLocaleString(locale())+' '+T('Wikipedia items on map','Wikipedia-objekt på kartan'):''
 if(wikiLayerState==='loading')return (n?n+' · ':'')+T('Loading Wikipedia items…','Läser in Wikipedia-objekt…')
 if(wikiLayerState==='error')return (n?n+' · ':'')+T('Wikidata unavailable · partial results','Wikidata otillgängligt · delresultat')
 if(wikiLayerState==='done')return n||T('No Wikipedia items found','Inga Wikipedia-objekt hittades')
 return n
}
function wikiLayerUI(){
 const row=panel.querySelector('[data-wiki-layer-label]');if(row)row.textContent=wikiLayerLabel()
 const el=$('#wikiLayerInfo');if(!el)return
 if(!wikiOn){el.innerHTML='';return}
 const items=wikiPoints().sort((a,b)=>a.n.localeCompare(b.n,locale()))
 let details=el.querySelector('details'),opened=details?.open
 el.innerHTML='<p class="fine">'+esc(wikiLayerStatus())+' · '+link(wd+'Property:P14545','Wikidata · P14545')+(wikiLayerState==='error'?' · '+btn('startWikiLayer(true)',T('Retry','Försök igen'),'plain'):'')+'</p>'+
 (items.length?'<details '+(opened?'open':'')+'><summary>'+T('Wikipedia items','Wikipedia-objekt')+' ('+items.length+')</summary>'+items.map(p=>btn("openWikiPoint('"+p.q+"',true)",esc(p.n)+' · '+p.q+(!p.a?' · '+esc(T('No coordinates','Koordinater saknas')):''),'listItem')).join('')+'</details>':'')
}
async function startWikiLayer(retry=false){
 if(!wikiOn||wikiLayerState==='loading'||wikiLayerState==='done'||wikiLayerState==='error'&&!retry)return
 wikiLayerState='loading';fallbackWikiRows()
 try{
  const result=await sparql(wikiLayerQuery)
  if(!Array.isArray(result.results?.bindings))throw Error('Missing bindings')
  wikiItems.clear()
  for(const b of result.results.bindings){
   const q=b.item?.value?.split('/').pop(),id=b.id?.value,article=articleFromURL(b.article?.value)
   if(!q||!id)continue
   mergeWikiItem(q,id,article,wikiCoords(b.coord?.value),b.label?.value,b.pic?.value?.split('/').pop())
  }
  wikiLayerState='done'
 }catch{wikiLayerState='error';fallbackWikiRows()}
 redrawWikipedia()
 if(wikiPending&&wikiItems.has(wikiPending)){const q=wikiPending;wikiPending='';openWikiPoint(q,true)}
 else if(wikiPending&&wikiLayerState==='done'){wikiPending='';url()}
}
function toggleWikiLayer(){
 wikiOn=!wikiOn
 if(!wikiOn){wikiPending='';if(wikiSelected){wikiSelected='';closePane()}}
 redrawWikipedia();url()
 if(mode==='layers')layerList()
 if(wikiOn)startWikiLayer(true)
}
function openWikiPoint(q,focus=false){
 const p=wikiPoint(q);if(!p)return
 wikiOn=true;wikiSelected=q;selected=p.id;show('detail');url()
 if(focus&&p.a)focusFeature(p.a)
}
function wikiActivePoint(){return wikiSelected?wikiPoint(wikiSelected):null}
function wikiMarkerImage(){
 const c=document.createElement('canvas');c.width=c.height=64
 const g=c.getContext('2d');g.beginPath();g.arc(32,32,28,0,Math.PI*2);g.fillStyle='#f8f6ec';g.fill();g.lineWidth=4;g.strokeStyle='#26373f';g.stroke()
 g.fillStyle='#14232d';g.font='bold 39px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText('W',32,34)
 return g.getImageData(0,0,64,64)
}
function redrawWikipedia(){
 layerUI();wikiLayerUI()
 if(flying&&!base)draw()
 if(!map?.getSource('cursor'))return
 let data={type:'FeatureCollection',features:wikiOn?wikiMapped().map(p=>point(p.a,{q:p.q})):[]}
 if(map.getSource('wiki-points'))map.getSource('wiki-points').setData(data)
 else map.addSource('wiki-points',{type:'geojson',data})
 if(!map.hasImage('wiki-badge'))map.addImage('wiki-badge',wikiMarkerImage(),{pixelRatio:2})
 if(!map.getLayer('wiki-points')){
  map.addLayer({id:'wiki-points',type:'symbol',source:'wiki-points',layout:{'icon-image':'wiki-badge','icon-size':['interpolate',['linear'],['zoom'],8,0.55,14,0.84,18,1],'icon-allow-overlap':true,'icon-ignore-placement':true}})
  map.on('mouseenter','wiki-points',()=>map.getCanvas().style.cursor='pointer')
  map.on('mouseleave','wiki-points',()=>map.getCanvas().style.cursor='')
 }
}
function wikiHit(ev){return wikiOn&&map?.getLayer('wiki-points')?map.queryRenderedFeatures(ev.point,{layers:['wiki-points']})[0]:null}
function canvasWikipedia(g,xy){
 if(!wikiOn)return
 for(const p of wikiMapped()){
  let [x,y]=xy(p.a);if(x<0||y<0||x>innerWidth||y>innerHeight)continue
  g.save();g.beginPath();g.arc(x,y,11,0,Math.PI*2);g.fillStyle='#f8f6ec';g.fill();g.strokeStyle='#26373f';g.lineWidth=2;g.stroke()
  g.fillStyle='#14232d';g.font='bold 15px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText('W',x,y+1);g.restore()
  canvasHits.push({x,y,cb:()=>openWikiPoint(p.q)})
 }
}
