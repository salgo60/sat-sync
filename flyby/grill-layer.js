// Grillplatser.nu cross-links from Wikidata (CC0) and OpenStreetMap (ODbL).
// No scraping or copying data or images from grillplatser.nu itself.
const GRILL_RADIUS=500,GRILL_CONFLICT=100
const grillHost='https://grillplatser.nu/Grillplats/Visa/'
const validGrillId=id=>typeof id==='string'&&/^[A-Za-zÅÄÖåäö0-9-]+$/.test(id)
let grillPending=validGrillId(params.get('grillid'))?params.get('grillid'):'',grillOn=params.get('grill')==='1'||!!grillPending,grillSelected=''
const grillState={wd:'idle',osm:'idle'},grillGroups=new Map()
let grillPlaces=[],grillTasks={}
const grillQuery=`SELECT DISTINCT ?item ?id ?coord ?sv ?en ?pic WHERE {
 ?item wdt:P14728 ?id.
 OPTIONAL { ?item wdt:P625 ?coord }
 OPTIONAL { ?item rdfs:label ?sv FILTER(LANG(?sv)="sv") }
 OPTIONAL { ?item rdfs:label ?en FILTER(LANG(?en)="en") }
 OPTIONAL { ?item wdt:P18 ?pic }
}`
const grillStageBounds=S.map(s=>({s,minX:Math.min(...s.path.map(a=>a[0])),maxX:Math.max(...s.path.map(a=>a[0])),minY:Math.min(...s.path.map(a=>a[1])),maxY:Math.max(...s.path.map(a=>a[1]))}))
function grillNear(a){
 if(!validWikiCoords(a))return null
 const kx=111195*Math.cos(a[1]*Math.PI/180),ky=111195
 let best=GRILL_RADIUS+0.001,chosen=null
 for(const b of grillStageBounds){
  if(a[0]<b.minX-GRILL_RADIUS/kx||a[0]>b.maxX+GRILL_RADIUS/kx||a[1]<b.minY-GRILL_RADIUS/ky||a[1]>b.maxY+GRILL_RADIUS/ky)continue
  let path=b.s.path
  for(let i=1;i<path.length;i++){
   let x=(path[i-1][0]-a[0])*kx,y=(path[i-1][1]-a[1])*ky,dx=(path[i][0]-path[i-1][0])*kx,dy=(path[i][1]-path[i-1][1])*ky
   let den=dx*dx+dy*dy,t=den?Math.max(0,Math.min(1,-(x*dx+y*dy)/den)):0,d=Math.hypot(x+t*dx,y+t*dy)
   if(d<best){best=d;chosen=b.s}
  }
 }
 return chosen&&best<=GRILL_RADIUS?{stage:chosen,d:best}:null
}
function grillGroup(id){
 if(!validGrillId(id))return null
 if(!grillGroups.has(id))grillGroups.set(id,{id,wd:new Map(),osm:new Map()})
 return grillGroups.get(id)
}
function ingestGrillWD(bindings){
 for(const b of bindings){
  const id=b.id?.value,q=b.item?.value?.split('/').pop(),a=wikiCoords(b.coord?.value)
  if(!/^Q[1-9]\d*$/.test(q||''))continue
  let group=grillGroup(id);if(!group)continue
  let w=group.wd.get(q);if(!w){w={q,coords:[],sv:'',en:'',im:''};group.wd.set(q,w)}
  if(a&&!w.coords.some(c=>c[0]===a[0]&&c[1]===a[1]))w.coords.push(a)
  if(b.sv?.value)w.sv=b.sv.value
  if(b.en?.value)w.en=b.en.value
  if(b.pic?.value&&!w.im)w.im=b.pic.value.split('/').pop()
 }
}
function ingestGrillOSM(elements){
 for(const el of elements){
  const t=el.tags||{},a=el.type==='node'?[el.lon,el.lat]:[el.center?.lon,el.center?.lat]
  if(!['node','way','relation'].includes(el.type)||!Number.isSafeInteger(el.id))continue
  const osmId=el.type+'/'+el.id
  for(const id of String(t['ref:grillplatser.nu']||'').split(';').map(v=>v.trim())){
   let group=grillGroup(id);if(group)group.osm.set(osmId,{osm:osmId,a:validWikiCoords(a)?a:null,t})
  }
 }
}
function grillLabel(p){
 const local=p.local,wdRows=[...p.wd.values()],osmRows=[...p.osm.values()]
 return (lang==='en'?wdRows.find(v=>v.en)?.en||local?.en:'')||osmRows.find(v=>v.t.name)?.t.name||wdRows.find(v=>v.sv)?.sv||local?.n||wdRows.find(v=>v.en)?.en||p.id.replaceAll('-',' ')
}
function reconcileGrill(){
 const result=[]
 for(const group of grillGroups.values()){
  const wdRows=[...group.wd.values()],osmRows=[...group.osm.values()]
  let options=[]
  for(const o of osmRows)if(o.a)options.push({a:o.a,source:'OpenStreetMap',ref:o.osm})
  for(const w of wdRows){
   if(w.coords.length===1)options.push({a:w.coords[0],source:'Wikidata',ref:w.q})
   else if(!w.coords.length){
    const matches=[...P,...O].filter(p=>p.q===w.q&&validWikiCoords(p.a))
    if(matches.length&&matches.every(p=>dist(p.a,matches[0].a)<25))options.push({a:matches[0].a,source:'SAT / OSM',ref:w.q})
   }
  }
  let near=options.map(o=>({...o,near:grillNear(o.a)})).filter(o=>o.near)
  // Prefer tagged OSM geometry, then Wikidata P625, then exact local QID match.
  const rank={'OpenStreetMap':0,'Wikidata':1,'SAT / OSM':2}
  near.sort((a,b)=>rank[a.source]-rank[b.source]||a.near.d-b.near.d||a.ref.localeCompare(b.ref))
  if(!near.length)continue
  const chosen=near[0],maxGap=Math.max(0,...options.map(o=>dist(o.a,chosen.a)))
  const local=[...P,...O].find(p=>p.im&&validWikiCoords(p.a)&&dist(p.a,chosen.a)<GRILL_CONFLICT&&(wdRows.some(w=>w.q===p.q)||osmRows.some(o=>o.osm===p.osm?.replace(':','/'))))
  result.push({...group,a:chosen.a,source:chosen.source,stage:chosen.near.stage,d:chosen.near.d,local,conflict:maxGap>GRILL_CONFLICT||wdRows.some(w=>w.coords.length>1),maxGap})
 }
 grillPlaces=result.sort((a,b)=>a.stage.order-b.stage.order||a.d-b.d||a.id.localeCompare(b.id))
}
function grillStatus(){
 const n=grillPlaces.length.toLocaleString(locale()),states=Object.values(grillState)
 if(states.every(s=>s==='idle'))return ''
 return n+' '+T('Grillplatser.nu places','Grillplatser.nu-platser')+(states.includes('loading')?' · '+T('Loading…','Läser in…'):'')+(states.includes('error')?' · '+T('Partial results','Delresultat'):'')
}
function grillSourceState(k){
 return grillState[k]==='done'?'✓':grillState[k]==='loading'?'…':grillState[k]==='error'?'!':'–'
}
function grillLayerLabel(){return 'Grillplatser.nu'+(Object.values(grillState).some(s=>s!=='idle')?' · '+grillPlaces.length.toLocaleString(locale()):'')}
function grillLayerUI(){
 const label=panel.querySelector('[data-grill-layer-label]');if(label)label.textContent=grillLayerLabel()
 const el=$('#grillLayerInfo');if(!el)return
 if(!grillOn){el.innerHTML='';return}
 const open=el.querySelector('details')?.open
 el.innerHTML='<p class="fine">'+esc(grillStatus())+'<br>'+esc(T('Within 500 m of the trail line, straight-line distance. Not a walking route.','Inom 500 m från ledlinjen, fågelvägen. Inte gångavstånd.'))+'<br>'+link(wd+'Property:P14728','Wikidata · P14728')+' '+grillSourceState('wd')+' · '+link('https://taginfo.openstreetmap.org/keys/ref%3Agrillplatser.nu','OSM · ref:grillplatser.nu')+' '+grillSourceState('osm')+(Object.values(grillState).includes('error')?' · '+btn('startGrillLayer(true)',T('Retry','Försök igen'),'plain'):'')+'</p>'+
 (grillPlaces.length?'<details '+(open?'open':'')+'><summary>'+T('Grillplatser.nu places','Grillplatser.nu-platser')+' ('+grillPlaces.length+')</summary>'+grillPlaces.map(p=>btn("openGrill('"+p.id+"',true)",esc(grillLabel(p))+' · '+esc(p.stage.title)+' · '+Math.round(p.d)+' m','listItem')).join('')+'</details>':'')
}
function afterGrillSource(){
 reconcileGrill();redrawGrill()
 if(grillPending&&grillPlaces.some(p=>p.id===grillPending)){
  const id=grillPending;grillPending='';openGrill(id,true)
 }else if(grillPending&&Object.values(grillState).every(s=>s==='done')){grillPending='';url()}
 if(mode==='grill'&&grillSelected&&grillPlaces.some(p=>p.id===grillSelected))openGrill(grillSelected)
}
async function loadGrillSource(key){
 try{
  if(key==='wd'){
   const data=await sparql(grillQuery)
   if(!Array.isArray(data.results?.bindings))throw Error('Missing bindings')
   for(const g of grillGroups.values())g.wd.clear()
   ingestGrillWD(data.results.bindings)
  }else{
   const b=[Math.min(...grillStageBounds.map(v=>v.minY))-.015,Math.min(...grillStageBounds.map(v=>v.minX))-.03,Math.max(...grillStageBounds.map(v=>v.maxY))+.015,Math.max(...grillStageBounds.map(v=>v.maxX))+.03].map(n=>n.toFixed(5)).join(',')
   const q='[out:json][timeout:25];nwr["ref:grillplatser.nu"]('+b+');out center;'
   const data=await get('https://overpass-api.de/api/interpreter?data='+e(q)).catch(()=>get('https://overpass.kumi.systems/api/interpreter?data='+e(q)))
   if(!Array.isArray(data.elements)||data.remark)throw Error('Incomplete Overpass data')
   for(const g of grillGroups.values())g.osm.clear()
   ingestGrillOSM(data.elements)
  }
  grillState[key]='done'
 }catch{grillState[key]='error'}
 finally{delete grillTasks[key];afterGrillSource()}
}
function startGrillLayer(retry=false){
 if(!grillOn)return
 for(const key of ['wd','osm']){
  if(grillTasks[key]||grillState[key]==='done'||grillState[key]==='error'&&!retry)continue
  grillState[key]='loading';grillTasks[key]=loadGrillSource(key)
 }
 redrawGrill()
}
function toggleGrillLayer(){
 grillOn=!grillOn
 if(!grillOn){grillPending='';if(mode==='grill')closePane()}
 redrawGrill();url()
 if(mode==='layers')layerList()
 if(grillOn)startGrillLayer(true)
}
function openGrill(id,focus=false){
 const p=grillPlaces.find(x=>x.id===id);if(!p)return
 if(playing)toggle()
 grillOn=true;grillSelected=id;wikiSelected='';wikiPending='';selected='';mode='grill';panel.hidden=false;markWay();url()
 const wdRows=[...p.wd.values()],osmRows=[...p.osm.values()]
 const im=p.local||{id:p.id,n:grillLabel(p),c:'Grillplatser.nu',im:wdRows.find(w=>w.im)?.im}
 const wdLinks=wdRows.map(w=>link(wd+w.q,w.q)).join(' · ')
 const osmLinks=osmRows.map(o=>link(osm+o.osm,'OSM '+o.osm)).join(' · ')
 const facts=osmRows.map(o=>{const tags=Object.fromEntries(['amenity','leisure','tourism','fireplace','covered','fuel','access','operator'].filter(k=>o.t[k]!==undefined).map(k=>[k,o.t[k]]));return Object.keys(tags).length?'<div class="item">'+link(osm+o.osm,'OSM '+o.osm)+tagTable(tags)+'</div>':''}).join('')
 box(esc(grillLabel(p)),btn('layerList()','← '+T('Layers','Lager'))+photo(im)+(im.im?credit(im.im,im.credit):'')+
 '<p class="fine">'+esc(p.stage.title)+' · '+Math.round(p.d)+' m '+esc(T('from the trail','från leden'))+' · '+esc(T('Straight-line distance','Fågelvägen'))+'</p>'+
 '<p>'+link(grillHost+e(id),'Grillplatser.nu · '+id)+'</p><p class="fine">'+esc(T('Coordinate source','Koordinatkälla'))+': '+esc(p.source)+' · '+p.a[1].toFixed(5)+', '+p.a[0].toFixed(5)+'</p>'+
 (p.conflict?'<p class="licenseNote">'+esc(T('Source coordinates differ. Check the original sources.','Källornas koordinater skiljer sig. Kontrollera originalkällorna.'))+(p.maxGap>GRILL_CONFLICT?' · '+Math.round(p.maxGap)+' m':'')+'</p>':'')+
 '<div class="item">'+(wdLinks?wdLinks+' · '+link(wd+'Property:P14728','P14728')+'<br>':'')+(osmLinks?osmLinks+' · '+link('https://taginfo.openstreetmap.org/keys/ref%3Agrillplatser.nu','ref:grillplatser.nu'):'')+'</div>'+facts+
 '<p class="fine">'+esc(T('Check facilities, access and local fire restrictions at the original sources.','Kontrollera utrustning, tillgänglighet och lokala eldningsregler i originalkällorna.'))+'</p>'+
 '<div class="row">'+btn("focusGrill('"+id+"')",ic('pin')+T('Nearest trail point','Närmaste ledpunkt'),'primary')+btn('share()',ic('share')+' URL')+'</div>')
 if(focus)focusFeature(p.a)
}
function focusGrill(id){
 const p=grillPlaces.find(x=>x.id===id);if(!p)return
 go(p.stage.order-1)
 const j=track.reduce((k,v,i)=>dist(v,p.a)<dist(track[k],p.a)?i:k,0);zoom=16;seek(len[j]/total)
}
function grillBadge(){
 const c=document.createElement('canvas');c.width=c.height=64
 const g=c.getContext('2d');g.beginPath();g.arc(32,32,28,0,Math.PI*2);g.fillStyle='#ffda65';g.fill();g.lineWidth=4;g.strokeStyle='#25343b';g.stroke()
 g.fillStyle='#283036';g.beginPath();g.moveTo(32,10);g.bezierCurveTo(35,21,46,25,43,38);g.bezierCurveTo(40,52,21,51,20,38);g.bezierCurveTo(19,31,25,26,26,18);g.bezierCurveTo(32,23,30,29,32,30);g.bezierCurveTo(35,24,34,17,32,10);g.fill()
 return g.getImageData(0,0,64,64)
}
function redrawGrill(){
 layerUI();grillLayerUI()
 if(flying&&!base)draw()
 if(!map?.getSource('cursor'))return
 let data={type:'FeatureCollection',features:grillOn?grillPlaces.map(p=>point(p.a,{id:p.id})):[]}
 if(map.getSource('grill-points'))map.getSource('grill-points').setData(data)
 else map.addSource('grill-points',{type:'geojson',data})
 if(!map.hasImage('grill-badge'))map.addImage('grill-badge',grillBadge(),{pixelRatio:2})
 if(!map.getLayer('grill-points')){
  map.addLayer({id:'grill-points',type:'symbol',source:'grill-points',layout:{'icon-image':'grill-badge','icon-size':['interpolate',['linear'],['zoom'],8,0.55,14,0.84,18,1],'icon-allow-overlap':true,'icon-ignore-placement':true}})
  map.on('mouseenter','grill-points',()=>map.getCanvas().style.cursor='pointer')
  map.on('mouseleave','grill-points',()=>map.getCanvas().style.cursor='')
 }
}
function grillHit(ev){return grillOn&&map?.getLayer('grill-points')?map.queryRenderedFeatures(ev.point,{layers:['grill-points']})[0]:null}
function canvasGrill(g,xy){
 if(!grillOn)return
 for(const p of grillPlaces){let [x,y]=xy(p.a);if(x<0||y<0||x>innerWidth||y>innerHeight)continue
  g.save();g.beginPath();g.arc(x,y,11,0,Math.PI*2);g.fillStyle='#ffda65';g.fill();g.lineWidth=2;g.strokeStyle='#25343b';g.stroke();g.fillStyle='#283036';g.font='bold 14px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('♨',x,y);g.restore();canvasHits.push({x,y,cb:()=>openGrill(p.id)})
 }
}
