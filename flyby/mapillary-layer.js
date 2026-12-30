// Mapillary image references from Wiki­data (CC0) and OpenStreetMap (ODbL).
// A referenced feature's location is not a camera location. Only Graph API
// results with is_pano=true are represented as confirmed 360° photographs.
const MAPI_RADIUS=500, MAPI_LIMIT=2000, MAPI_LIST_LIMIT=100
const mapiApp='https://www.mapillary.com/app/'
const mapiId=v=>typeof v==='string'&&/^[0-9]{1,25}$/.test(v)
const mapiQ=v=>/^Q[1-9]\d*$/.test(v||'')
let mapiUnresolved=false
let mapiPending=mapiId(params.get('mapillaryid'))?params.get('mapillaryid'):''
let mapiOn=params.get('mapillary')==='1'||!!mapiPending,mapiSelected=''
const mapiState={osm:'idle',wd:'idle'},mapiGroups=new Map(),mapiSearch=new Map()
let mapiPlaces=[], mapiSnapshotSize=-1, mapiPoiSeeded=false
const mapiImage=id=>mapiApp+'?focus=photo&pKey='+e(id)
const mapiCoverage=s=>mapiApp+'?lat='+s.lat+'&lng='+s.lon+'&z=15'

// Embed only on explicit user action; no token, no automatic third-party request.
// Mapillary's photo-only embed handles both ordinary photos and panoramic views.
function mapillaryIds(v){return [...new Set(String(v||'').split(';').map(x=>x.trim()).filter(mapiId))]}
function mapillaryViewer(id){
 if(!mapiId(id))return ''
 return '<div class="mapiViewer" data-image-key="'+esc(id)+'"><div class="row mapiViewerActions"><button type="button" onclick="loadMapillaryViewer(this)">'+ic('photo')+esc(T('View interactive image','Visa interaktiv bild'))+'</button>'+'<button type="button" class="primary mapiFollowButton" onclick="mapillarySyncPrompt(this)">'+esc(T('Follow on map','Följ på kartan'))+'</button>'+link(mapiImage(id),T('Open in Mapillary','Öppna i Mapillary'))+'</div><p class="fine">'+esc(T('Mapillary image ID','Mapillary bild-ID'))+': '+esc(id)+' · '+esc(T('Drag to look around if this is a 360° panorama.','Dra i bilden för att se dig omkring om den är ett 360°-panorama.'))+'</p><div class="mapiSyncHost"></div></div>'
}
function loadMapillaryViewer(button){
 const host=button.closest('.mapiViewer'),id=host?.dataset.imageKey
 if(!host||!mapiId(id)||host.querySelector('iframe'))return
 stopMapillarySync()
 const frame=document.createElement('iframe')
 frame.title='Mapillary '+id
 frame.className='mapiEmbed'
 frame.setAttribute('allowfullscreen','')
 frame.setAttribute('allow','fullscreen')
 frame.setAttribute('referrerpolicy','no-referrer')
 frame.setAttribute('loading','lazy')
 frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox')
 frame.src='https://www.mapillary.com/embed?image_key='+e(id)+'&style=photo'
 host.append(frame);button.textContent=T('Hide image','Dölj bilden')
 button.onclick=()=>{frame.remove();button.innerHTML=ic('photo')+esc(T('View interactive image','Visa interaktiv bild'));button.onclick=()=>loadMapillaryViewer(button)}
}
function linkedMapillaryIds(refs){
 const wanted=new Set(refs.filter(Boolean)),ids=new Set()
 for(const g of mapiGroups.values())if([...g.refs.values()].some(r=>wanted.has(r.ref)))ids.add(g.id)
 for(const p of MAPILLARY_POI_SNAPSHOT.objects)if(wanted.has(p.type+'/'+p.id))for(const id of mapillaryIds(p.mapillary))ids.add(id)
 return [...ids]
}
function wayMapillary(id){
 const ids=[...new Set([...mapillaryIds(wayTags[id]?.mapillary),...linkedMapillaryIds(['way/'+id])])]
 if(!ids.length)return ''
 return '<section class="mapiLinked"><h3>Mapillary · '+esc(T('Images linked to the segment','Bilder länkade till segmentet'))+'</h3>'+ids.map(mapillaryViewer).join('')+'<p class="fine">'+esc(T('Image references from OSM mapillary tags. The viewer is loaded from Mapillary when you click.','Bildreferenser från OSM:s mapillary-taggar. Visaren laddas från Mapillary när du klickar.'))+'</p></section>'
}
function poiMapillary(p){
 const o=obj(p),refs=[p.osm,o?.osm].filter(Boolean).map(x=>x.replace(':','/')).concat([p.q,o?.q].filter(Boolean))
 const ids=linkedMapillaryIds(refs)
 return ids.length?'<section class="mapiLinked"><h3>Mapillary</h3>'+ids.map(mapillaryViewer).join('')+'</section>':''
}
function findMapillaryImage(value){
 const id=String(value||'').trim();if(!mapiId(id))return
 if(mapiPlaces.some(p=>p.id===id)){openMapillary(id,true);return}
 mapiOn=true;mapiPending=id;mapiUnresolved=true;layerList(true);url();startMapillary()
}

function mapiNear(a){
 // Reuse the same 500 m point-to-trail-line test as Grillplatser.nu.
 return grillNear(a)
}
function mapiGroup(id){
 if(!mapiId(id))return null
 if(!mapiGroups.has(id))mapiGroups.set(id,{id,refs:new Map(),camera:null})
 return mapiGroups.get(id)
}
function mapiRef(id,r){
 const g=mapiGroup(id);if(!g)return
 const k=r.source+'/'+r.ref+(r.source==='OSM'?'':'/'+(r.a?r.a.join(','):''))
 if(r.snapshot&&g.refs.has(k))return
 g.refs.set(k,r)
}
function mapiOSM(elements){
 for(const el of elements){
  const t=el.tags||{},a=el.type==='node'?[el.lon,el.lat]:[el.center?.lon,el.center?.lat]
  if(!['node','way','relation'].includes(el.type)||!Number.isSafeInteger(el.id))continue
  for(const id of String(t.mapillary||'').split(';').map(x=>x.trim())){
   mapiRef(id,{source:'OSM',ref:el.type+'/'+el.id,name:t.name||t['name:sv']||'',a:validWikiCoords(a)?a:null,q:mapiQ(t.wikidata)?t.wikidata:null})
  }
 }
}
// The bundled way-tag snapshot already contains Mapillary references on SAT
// segments. Use their actual segment midpoints as object anchors, even if
// Overpass is temporarily unavailable; label snapshot provenance explicitly.
function mapiSnapshot(){
 if(!mapiOn)return
 let changed=false
 if(!mapiPoiSeeded){
  mapiPoiSeeded=true
  for(const p of MAPILLARY_POI_SNAPSHOT.objects){
   if(!validWikiCoords(p.a)||!['node','way','relation'].includes(p.type)||!Number.isSafeInteger(p.id))continue
   for(const image of p.mapillary.split(';').map(x=>x.trim())){
    const g=mapiGroup(image),ref=p.type+'/'+p.id
    if(!g||g.refs.has('OSM/'+ref))continue
    mapiRef(image,{source:'OSM',ref,a:p.a,name:p.name||'',q:mapiQ(p.q)?p.q:null,snapshot:MAPILLARY_POI_SNAPSHOT.generatedAt.slice(0,10)})
    changed=true
   }
  }
 }
 if(segmentMap.size!==mapiSnapshotSize){
 mapiSnapshotSize=segmentMap.size
 for(const [id,seg] of segmentMap){
  const t=wayTags[id];if(!t?.mapillary||!validWikiCoords(seg.a))continue
  for(const image of String(t.mapillary).split(';').map(x=>x.trim())){
   const g=mapiGroup(image),ref='way/'+id
   if(!g||g.refs.has('OSM/'+ref))continue
   mapiRef(image,{source:'OSM',ref,a:seg.a,name:t.name||'',q:mapiQ(t.wikidata)?t.wikidata:null,snapshot:'2026-12-29'})
   changed=true
  }
 }
 }
 if(changed)mapiRefresh()
}
function mapiWD(rows){
 for(const b of rows){
  const q=b.item?.value?.split('/').pop(),id=b.id?.value
  if(!mapiId(id)||!mapiQ(q))continue
  let a=wikiCoords(b.coord?.value)
  if(!a){
   const same=[...P,...O].filter(p=>p.q===q&&validWikiCoords(p.a))
   if(same.length&&same.every(p=>dist(p.a,same[0].a)<25))a=same[0].a
  }
  mapiRef(id,{source:'Wikidata',ref:q,a,name:b.label?.value||'',q})
 }
}
function mapiReconcile(){
 const rows=[]
 for(const g of mapiGroups.values()){
  const refs=[...g.refs.values()]
  const anchors=refs.filter(r=>r.a).map(r=>({...r,near:mapiNear(r.a)})).filter(r=>r.near)
  // Prefer a real camera coordinate when discovered, otherwise a source feature.
  anchors.sort((a,b)=>(a.source==='OSM'?0:1)-(b.source==='OSM'?0:1)||a.near.d-b.near.d||a.ref.localeCompare(b.ref))
  const cam=g.camera,cn=cam&&mapiNear(cam.a)
  const anchor=anchors[0],near=cn||anchor?.near,a=cn?cam.a:anchor?.a
  if(!near||!a)continue
  const gap=Math.max(0,...anchors.map(x=>dist(x.a,a)))
  rows.push({...g,refs,anchor,a,stage:near.stage,d:near.d,cameraPosition:!!cn,gap,
    name:anchor?.name||refs.find(r=>r.name)?.name||'Mapillary '+g.id})
 }
 mapiPlaces=rows.sort((a,b)=>a.stage.order-b.stage.order||a.d-b.d||a.id.localeCompare(b.id))
}
function mapiStatus(){
 const states=Object.values(mapiState),n=mapiPlaces.length,panos=mapiPlaces.filter(p=>p.cameraPosition&&p.camera?.pano===true).length
 return n.toLocaleString(locale())+' '+T('Mapillary images','Mapillary-bilder')+(panos?' · '+panos+' 360°':'')+
 (states.includes('loading')?' · '+T('Loading…','Läser in…'):'')+(states.includes('error')?' · '+T('Partial results','Delresultat'):'')
}
function mapiLabel(){return 'Mapillary · '+mapiPlaces.length.toLocaleString(locale())}
function mapiStateMark(k){return {done:'✓',error:'!',loading:'…',idle:'–'}[mapiState[k]]}
function mapiSearchStatus(){
 const st=mapiSearch.get(stage.slug)
 if(!st)return ''
 if(st.state==='loading')return T('Searching for 360° images…','Söker efter 360°-bilder…')
 if(st.state==='error')return T('Mapillary API unavailable. Check your client token and try again.','Mapillary API otillgängligt. Kontrollera klienttoken och försök igen.')
 return st.count+' '+T('confirmed 360° images within 500 m','verifierade 360°-bilder inom 500 m')+(st.partial?' · '+T('Partial results','Delresultat'):'')
}
function mapiLayerUI(){
 const badge=panel.querySelector('[data-mapi-layer-label]');if(badge)badge.textContent=mapiLabel()
 const el=$('#mapiLayerInfo');if(!el)return
 if(!mapiOn){if(el.querySelector('.mapiSDK,.mapiSyncForm'))stopMapillarySync();el.innerHTML='';return}
 if(el.querySelector('.mapiSDK,.mapiSyncForm,.mapiEmbed'))return
 // Do not discard a token someone is currently typing when another source finishes.
 const input=el.querySelector('input[name=mapiToken]')
 const typing=input===document.activeElement&&input?.value
 if(typing)return
 const opened=el.querySelector('details')?.open
 const local=mapiPlaces.filter(p=>p.stage.slug===stage.slug),shown=local.slice(0,MAPI_LIST_LIMIT)
 const other=mapiPlaces.filter(p=>p.stage.slug!==stage.slug)
 const unresolved=mapiUnresolved&&mapiPending?'<div class="item"><p>'+esc(T('Position not found in linked sources.','Position saknas i de länkade källorna.'))+'</p>'+mapillaryViewer(mapiPending)+'</div>':''
 el.innerHTML='<p class="fine">'+esc(mapiStatus())+'<br>'+link(wd+'Property:P1947','Wikidata · P1947')+' '+mapiStateMark('wd')+' · '+link('https://taginfo.openstreetmap.org/keys/mapillary','OSM · mapillary')+' '+mapiStateMark('osm')+'<br>'+mapiPlaces.filter(p=>p.refs.some(r=>r.snapshot)).length+' '+esc(T('linked images from the local OSM tag snapshot','länkade bilder från lokal OSM-taggsnapshot'))+' · '+link(MAPILLARY_POI_SNAPSHOT.source,T('POI report','POI-rapport'))+(Object.values(mapiState).includes('error')?' · '+btn('startMapillary(true)',T('Retry','Försök igen'),'plain'):'')+'</p>'+
 '<p class="fine">'+esc(T('Within 500 m of the trail line. Linked feature coordinates do not identify the camera position.','Inom 500 m från ledlinjen. Länkade objektkoordinater är inte kamerapositioner.'))+'</p>'+
 '<p>'+link(mapiCoverage(stage),T('Explore Mapillary coverage on','Utforska Mapillarys täckning på')+' '+stage.title)+'</p>'+unresolved+
 '<form class="mapiLookup" onsubmit="event.preventDefault();findMapillaryImage(this.elements.imageId.value)"><label for="mapiLookupId">'+esc(T('Find by Mapillary image ID','Sök på Mapillary bild-ID'))+'</label><div class="row"><input id="mapiLookupId" name="imageId" type="text" inputmode="numeric" pattern="[0-9]{1,25}" required placeholder="1245314494002294"><button type="submit">'+esc(T('Find image','Sök bild'))+'</button></div></form>'+
 '<p class="fine"><span class="mapiKey"></span> '+esc(T('Linked image','Länkad bild'))+' · <span class="mapiKey pano"></span> '+esc(T('Confirmed panorama','Verifierat panorama'))+'</p>'+
 '<details '+(opened?'open':'')+'><summary>'+esc(stage.title)+' · '+local.length+' '+T('Mapillary images','Mapillary-bilder')+'</summary>'+
 shown.map(p=>btn("openMapillary('"+p.id+"',true)",(p.cameraPosition?'360° · ':'')+esc(p.name)+(p.name.includes(p.id)?'':' · '+esc(p.id))+' · '+Math.round(p.d)+' m','listItem')).join('')+
 (local.length>shown.length?'<p class="fine">'+esc(T('Showing first 100; all are on the map.','Visar de första 100; alla finns på kartan.'))+'</p>':'')+
 '</details>'+
 (other.length?'<details><summary>'+T('Other stages','Övriga etapper')+' ('+other.length+')</summary>'+S.filter(s=>s!==stage).map(s=>{const n=other.filter(p=>p.stage===s).length;return n?btn('go('+(s.order-1)+');layerList()',esc(s.title)+' · '+n,'listItem'):''}).join('')+'</details>':'')+
 '<div class="item"><h3>360° · '+esc(stage.title)+'</h3><p class="fine">'+esc(T('Search the Mapillary API for confirmed panoramic images on this stage. A Mapillary client access token is required; it is sent only to Mapillary and not saved.','Sök verifierade panoramabilder på aktuell etapp via Mapillarys API. En Mapillary-klienttoken krävs; den skickas endast till Mapillary och sparas inte.'))+'</p>'+
 '<form class="mapiForm" onsubmit="event.preventDefault();searchMapillary360(this.elements.mapiToken.value);this.reset()"><label for="mapiToken">'+esc(T('Client access token','Klienttoken'))+'</label><input id="mapiToken" name="mapiToken" type="password" autocomplete="off" required placeholder="Mapillary client token"><button class="primary" type="submit" '+(mapiSearch.get(stage.slug)?.state==='loading'?'disabled':'')+'>'+T('Find 360° images','Hitta 360°-bilder')+'</button></form>'+
 '<p class="fine">'+esc(mapiSearchStatus())+' · '+link('https://www.mapillary.com/developer/api-documentation/',T('Mapillary API documentation','Mapillary API-dokumentation'))+'</p></div>'
}
function mapiRefresh(){
 mapiReconcile();redrawMapillary()
 if(panel.querySelector('.mapiSDK,.mapiSyncForm'))return
 if(mapiOn&&mapiPending&&mapiPlaces.some(p=>p.id===mapiPending)){
  const id=mapiPending;mapiPending='';mapiUnresolved=false;openMapillary(id,true)
 }else if(mapiOn&&mapiPending&&!mapiUnresolved&&Object.values(mapiState).every(s=>s==='done'||s==='error')){mapiUnresolved=true;if(!mode)layerList(true);else mapiLayerUI()}
 if(mapiOn&&mode==='mapillary'&&mapiSelected&&mapiPlaces.some(p=>p.id===mapiSelected)&&!panel.querySelector('.mapiEmbed,.mapiSDK,.mapiSyncForm'))openMapillary(mapiSelected)
}
function mapiBounds(){
 return [Math.min(...grillStageBounds.map(b=>b.minX))-.02,Math.min(...grillStageBounds.map(b=>b.minY))-.01,Math.max(...grillStageBounds.map(b=>b.maxX))+.02,Math.max(...grillStageBounds.map(b=>b.maxY))+.01]
}
async function loadMapillaryRefs(k){
 mapiState[k]='loading';redrawMapillary()
 try{
  const [w,s,east,n]=mapiBounds()
  if(k==='osm'){
   // Restrict Overpass to the 20 stage bounds instead of the large archipelago box.
   const query=stages=>'[out:json][timeout:18];('+stages.map(b=>'nwr["mapillary"]('+[b.minY-.006,b.minX-.012,b.maxY+.006,b.maxX+.012].map(x=>x.toFixed(5)).join(',')+');').join('')+');out center;'
   const request=async(q)=>{const a=await get('https://overpass-api.de/api/interpreter?data='+e(q));if(!Array.isArray(a.elements)||a.remark)throw Error('Incomplete Overpass response');return a}
   const fallback=async(q)=>{const a=await get('https://overpass.kumi.systems/api/interpreter?data='+e(q));if(!Array.isArray(a.elements)||a.remark)throw Error('Incomplete Overpass response');return a}
   const q=query(grillStageBounds)
   try{const r=await request(q).catch(()=>fallback(q));mapiOSM(r.elements)}catch{
    const local=grillStageBounds.filter(b=>b.s===stage)
    if(local.length){try{const r=await request(query(local)).catch(()=>fallback(query(local)));mapiOSM(r.elements)}catch{}}
    throw Error('Partial Overpass coverage')
   }
  }else{
   // Query geographic coordinates and SAT-linked items (including those lacking P625).
   const q='SELECT DISTINCT ?item ?id ?coord ?label WHERE { { SERVICE wikibase:box { ?item wdt:P625 ?coord . bd:serviceParam wikibase:cornerSouthWest "Point('+w+' '+s+')"^^geo:wktLiteral ; wikibase:cornerNorthEast "Point('+east+' '+n+')"^^geo:wktLiteral . } ?item wdt:P1947 ?id . } UNION { ?item wdt:P14545 ?sat ; wdt:P1947 ?id . OPTIONAL{?item wdt:P625 ?coord} } OPTIONAL{?item rdfs:label ?label FILTER(LANG(?label)="sv")} }'
   const r=await sparql(q)
   if(!Array.isArray(r.results?.bindings))throw Error('Missing WD bindings')
   mapiWD(r.results.bindings)
  }
  mapiState[k]='done'
 }catch{mapiState[k]='error'}finally{mapiRefresh()}
}
function startMapillary(retry=false){
 if(!mapiOn)return
 mapiSnapshot()
 for(const k of ['osm','wd'])if(mapiState[k]==='idle'||mapiState[k]==='error'&&retry)loadMapillaryRefs(k)
 redrawMapillary()
}
function toggleMapillary(){
 mapiOn=!mapiOn
 if(!mapiOn){stopMapillarySync();mapiPending='';mapiUnresolved=false;if(mode==='mapillary')closePane()}
 redrawMapillary();url();if(mode==='layers')layerList()
 if(mapiOn)startMapillary(true)
}
// Each bbox is below the Mapillary API's 0.01 square degree limit.
// Search only the explicitly chosen stage; request only panoramic images.
function mapiBoxes(s){
 const b=grillStageBounds.find(b=>b.s===s)
 if(!b)return []
 const xPad=MAPI_RADIUS/(111195*Math.cos(s.lat*Math.PI/180)),yPad=MAPI_RADIUS/111195
 const w=b.minX-xPad,east=b.maxX+xPad,south=b.minY-yPad,n=b.maxY+yPad,boxes=[]
 for(let x=w;x<east;x+=.07)for(let y=south;y<n;y+=.07)boxes.push([x,y,Math.min(east,x+.07),Math.min(n,y+.07)].map(v=>v.toFixed(6)))
 return boxes
}
async function searchMapillary360(token){
 token=String(token||'').trim();if(!token)return
 const section=stage,key=section.slug
 if(mapiSearch.get(key)?.state==='loading')return
 mapiSearch.set(key,{state:'loading'});mapiLayerUI()
 const ids=new Set(),boxes=mapiBoxes(section);let failures=0,partial=false
 for(const b of boxes){
  try{
   const q=new URLSearchParams({bbox:b.join(','),fields:'id,geometry,computed_geometry,is_pano,captured_at',is_pano:'true',limit:String(MAPI_LIMIT)})
   const r=await fetch('https://graph.mapillary.com/images?'+q,{headers:{Authorization:'OAuth '+token},signal:AbortSignal.timeout(20000),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'})
   if(!r.ok)throw Error('Mapillary API')
   const result=await r.json();if(!Array.isArray(result.data))throw Error('Mapillary data')
   if(result.data.length>=MAPI_LIMIT||result.paging?.next)partial=true
   for(const p of result.data){
    const id=typeof p.id==='string'?p.id:Number.isSafeInteger(p.id)?String(p.id):''
    const a=p.computed_geometry?.coordinates||p.geometry?.coordinates
    if(!mapiId(id)||p.is_pano!==true||!validWikiCoords(a))continue
    const near=mapiNear(a);if(!near||near.stage!==section)continue
    const g=mapiGroup(id);g.camera={a,pano:true,captured:Number.isFinite(p.captured_at)?p.captured_at:null,source:p.computed_geometry?'Mapillary computed_geometry':'Mapillary geometry'}
    ids.add(id)
   }
  }catch{failures++}
  if(boxes.length>1)await delay(400)
 }
 mapiSearch.set(key,{state:failures===boxes.length?'error':'done',count:ids.size,partial:partial||failures>0})
 mapiRefresh()
}
function openMapillary(id,focus=false){
 const p=mapiPlaces.find(x=>x.id===id);if(!p)return
 stopMapillarySync()
 if(playing)toggle()
 mapiOn=true;mapiSelected=id;mapiPending='';mapiUnresolved=false;wikiSelected='';wikiPending='';grillSelected='';grillPending='';selected='';mode='mapillary';panel.hidden=false;markWay();url()
 const refs=p.refs.map(r=>'<p>'+link(r.source==='OSM'?osm+r.ref:wd+r.ref,r.source+' '+r.ref)+(r.snapshot?' · '+esc(T('OSM tag snapshot','OSM-taggsnapshot')+' · '+r.snapshot):'')+(r.name?' · '+esc(r.name):'')+'</p>').join('')
 const camera=p.cameraPosition
 box(esc(p.name),btn('layerList()','← '+T('Layers','Lager'))+
 '<p class="fine">'+esc(p.stage.title)+' · '+Math.round(p.d)+' m '+esc(T('from the trail','från leden'))+' · '+esc(T('Straight-line distance','Fågelvägen'))+'</p>'+
 mapillaryViewer(id)+
 '<p class="fine">'+esc(camera?T('Confirmed panorama · camera position','Verifierat panorama · kameraposition'):T('Linked image · panorama status unknown; marker shows the linked feature, not the camera.','Länkad bild · 360°-status okänd; markören visar det länkade objektet, inte kameran.'))+'</p>'+
 '<p class="fine">'+esc(T('Coordinate source','Koordinatkälla'))+': '+esc(camera?p.camera.source:p.anchor?.snapshot?'OSM · '+p.anchor.snapshot:p.anchor?.source||'')+' · '+p.a[1].toFixed(5)+', '+p.a[0].toFixed(5)+'</p>'+
 (camera&&p.camera.captured?'<p class="fine">'+esc(T('Captured','Fotograferad'))+': '+esc(new Date(p.camera.captured).toLocaleDateString(locale()))+'</p>':'')+
 (p.gap>100?'<p class="licenseNote">'+esc(T('Linked source positions differ by up to','Länkade källpositioner skiljer sig med upp till'))+' '+Math.round(p.gap)+' m</p>':'')+
 '<div class="item">'+refs+link(wd+'Property:P1947','P1947')+' · '+link('https://wiki.openstreetmap.org/wiki/Key:mapillary','mapillary')+'</div>'+
 '<p>'+link(mapiCoverage(p.stage),T('Explore local imagery','Utforska närliggande bilder'))+'</p><p class="fine">'+esc(T('Photos, authors and usage rights are displayed in Mapillary.','Bilder, upphovspersoner och användningsvillkor visas i Mapillary.'))+'</p>'+
 '<div class="row">'+btn("focusMapillary('"+id+"')",ic('pin')+T('Nearest trail point','Närmaste ledpunkt'),'primary')+btn('share()',ic('share')+' URL')+'</div>')
 if(focus)focusFeature(p.a)
}
function focusMapillary(id){
 const p=mapiPlaces.find(x=>x.id===id);if(!p)return
 go(p.stage.order-1);const j=track.reduce((k,v,i)=>dist(v,p.a)<dist(track[k],p.a)?i:k,0);zoom=16;seek(len[j]/total);openMapillary(id)
}
function redrawMapillary(){
 layerUI();mapiLayerUI();if(flying&&!base)draw()
 if(!map?.getSource('cursor'))return
 const data={type:'FeatureCollection',features:mapiOn?mapiPlaces.map(p=>point(p.a,{id:p.id,pano:p.cameraPosition?1:0})):[]}
 if(map.getSource('mapi-points'))map.getSource('mapi-points').setData(data)
 else map.addSource('mapi-points',{type:'geojson',data})
 if(!map.getLayer('mapi-points')){
  map.addLayer({id:'mapi-points',type:'circle',source:'mapi-points',paint:{'circle-color':['case',['==',['get','pano'],1],'#a2ffb5','#21c980'],'circle-stroke-color':'#163b2b','circle-stroke-width':2,'circle-radius':['interpolate',['linear'],['zoom'],8,3,14,6,18,8]}})
  map.on('mouseenter','mapi-points',()=>map.getCanvas().style.cursor='pointer')
  map.on('mouseleave','mapi-points',()=>map.getCanvas().style.cursor='')
 }
}
function mapillaryHit(ev){return mapiOn&&map?.getLayer('mapi-points')?map.queryRenderedFeatures(ev.point,{layers:['mapi-points']})[0]:null}
function canvasMapillary(g,xy){
 if(!mapiOn)return
 for(const p of mapiPlaces){let [x,y]=xy(p.a);if(x<0||y<0||x>innerWidth||y>innerHeight)continue
  g.save();g.beginPath();g.arc(x,y,p.cameraPosition?8:6,0,Math.PI*2);g.fillStyle=p.cameraPosition?'#a2ffb5':'#21c980';g.fill();g.strokeStyle='#163b2b';g.lineWidth=2;g.stroke();g.restore()
  canvasHits.push({x,y,cb:()=>openMapillary(p.id)})
 }
}
