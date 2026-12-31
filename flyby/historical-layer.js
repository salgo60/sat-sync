// DigitaltMuseum photographs are indexed by Commons page ID, not inferred place IDs.
const historicalRows=HISTORICAL_DATA.rows;
const historyById=new Map(historicalRows.map(p=>[p.id,p]));
const historyMapped=historicalRows.filter(p=>Array.isArray(p.a)&&p.a.length===2&&p.a.every(Number.isFinite));
const historyPositions=new Map();
for(const p of historyMapped){const k=p.a.join(',');if(!historyPositions.has(k))historyPositions.set(k,{id:p.id,a:p.a,ids:[]});historyPositions.get(k).ids.push(p.id)}
const historyGroups=[...historyPositions.values()],historyGroupIndex=new Map(historyGroups.map(g=>[g.id,g]));
let historicSelected='',historicGroupIds=[],historicOn=params.get('historic')==='1'||historyById.has(params.get('historicid')||'');
const historicalWikiMap='https://wikimap.toolforge.org/?cat=SAT_Digitalt_Museum&subcats=true&subcatdepth=3&cluster=false';
const historicalCategory='https://commons.wikimedia.org/wiki/Category:SAT_Digitalt_Museum';
const historicalIssue='https://github.com/salgo60/Stockholm_Archipelago_Trail/issues/307';
function historicLabel(){return T('Historical images','Historiska bilder')}
function historicStatus(){return historyMapped.length+'/'+historicalRows.length+' '+historicLabel()}
function historicLabelCount(){return historicLabel()+' · '+historyMapped.length}
function historyTitle(p){return p.file.replace(/\.[a-z0-9]+$/i,'')}
function historicLayerInfo(){
 const el=$('#historicLayerInfo');if(!el)return;
 el.innerHTML=historicOn?'<p class="fine">'+esc(historicStatus())+' · '+historyGroups.length+' '+esc(T('map positions','kartpositioner'))+' · '+(historicalRows.length-historyMapped.length)+' '+esc(T('without coordinates','utan koordinater'))+'<br>'+esc(T('Coordinates from Commons, not verified positions of the photographer.','Koordinater från Commons, inte verifierade fotograferingsplatser.'))+'<br>'+esc(T('Updated','Uppdaterat'))+' '+esc(HISTORICAL_DATA.date.slice(0,10))+' · '+link(historicalWikiMap,'Wikimap')+' · '+link(historicalCategory,'Commons')+' · '+link(historicalIssue,'GitHub #307')+'</p>'+btn('showHistoricCatalog()',T('Browse all images','Visa alla bilder')):'';
}
function toggleHistoric(){
 historicOn=!historicOn;
 if(!historicOn&&['historic','historicGroup','historicCatalog'].includes(mode))closePane();
 redrawHistoric();url();if(mode==='layers')layerList();
}
function historicPreview(p){
 // Only display a Commons thumbnail whose license and credited author are provided.
 if(!p.thumb||!p.artist||!p.license||!p.licenseUrl)return '<p>'+esc(T('Open the original for rights and image.','Öppna originalet för bild och rättigheter.'))+'</p>';
 return '<a href="'+esc(p.commons)+'" target="_blank" rel="noopener"><img class="historicPhoto" loading="lazy" src="'+esc(p.thumb)+'" alt="'+esc(historyTitle(p))+'" onerror="this.hidden=true"></a><p class="fine">'+esc(p.artist)+' · '+link(p.licenseUrl,p.license)+' · '+link(p.commons,'Wikimedia Commons')+'</p>';
}
function historicPhotoRow(p){
 return '<div class="item">'+btn("openHistoricPhoto('"+p.id+"',true)",esc(historyTitle(p)),'listItem')+'<p class="fine">'+esc(p.date||p.desc.slice(0,95)||T('Date not specified','Datum saknas'))+(p.a?'':' · '+esc(T('No coordinates','Koordinater saknas')))+' · '+esc(p.license)+'</p></div>'
}
function historicOpenState(m){if(playing)toggle();historicOn=true;selected='';wikiSelected='';wikiPending='';grillSelected='';grillPending='';mapiSelected='';mapiPending='';mode=m;panel.hidden=false;markWay();redrawHistoric();url()}
function showHistoricCatalog(){
 historicSelected='';historicGroupIds=[];historicOpenState('historicCatalog');
 const all=historicalRows.slice().sort((a,b)=>a.file.localeCompare(b.file,locale()));
 box(esc(historicLabel()),btn('layerList()','← '+T('Layers','Lager'))+'<p>'+esc(historicStatus())+' · '+historyGroups.length+' '+esc(T('map positions','kartpositioner'))+' · '+(historicalRows.length-historyMapped.length)+' '+esc(T('without coordinates','utan koordinater'))+'</p><p>'+link(historicalWikiMap,'Wikimap')+' · '+link(historicalCategory,'Commons')+' · '+link(historicalIssue,'GitHub #307')+'</p><input placeholder="'+esc(T('Search historical images','Sök historiska bilder'))+'" oninput="filterList(this.value)"><section>'+all.map(historicPhotoRow).join('')+'</section>');
}
function historicNearest(a){
 let best=Infinity,which=stage;
 if(!a)return which;
 for(const s of S)for(const b of s.path){const v=dist(a,b);if(v<best){best=v;which=s}}
 return which;
}
function focusHistoric(a){
 if(!a)return;
 const s=historicNearest(a);
 if(!flying||stage!==s)go(s.order-1,false);
 if(track.length&&total){let j=track.reduce((k,v,i)=>dist(v,a)<dist(track[k],a)?i:k,0);zoom=Math.max(16,zoom);seek(len[j]/total)}
 focusFeature(a);
}
function openHistoricPhoto(id,focus=false){
 const p=historyById.get(String(id));if(!p)return;
 historicOn=true;
 if(focus&&p.a)focusHistoric(p.a);
 historicSelected=p.id;historicGroupIds=[];historicOpenState('historic');
 const source=p.source.map(u=>link(u,'DigitaltMuseum')).join(' · ');
 const group=p.a?historyPositions.get(p.a.join(',')):null;
 const others=group?.ids.filter(id=>id!==p.id)||[];
 box(esc(historyTitle(p)),btn('showHistoricCatalog()','← '+historicLabel())+' '+btn('layerList()',T('Layers','Lager'))+
 historicPreview(p)+(p.desc?'<p>'+esc(p.desc)+'</p>':'')+'<p class="fine">'+esc(T('Date in structured Commons metadata','Datum i strukturerad Commons-metadata'))+': '+esc(p.date||T('Not stated; see original caption','Saknas; se originalets bildtext'))+'<br>'+esc(T('Location in Commons','Plats i Commons'))+': '+esc(p.a?p.a[1].toFixed(6)+', '+p.a[0].toFixed(6):T('No coordinates','Koordinater saknas'))+'</p>'+
 '<div class="item"><b>'+esc(T('Original archive and rights','Originalarkiv och rättigheter'))+'</b><p>'+source+' · '+link(p.commons,'Commons')+' · '+link(p.licenseUrl,p.license)+'</p><p class="fine">'+esc(p.artist)+(p.credit&&!p.source.includes(p.credit)?' · '+esc(p.credit):'')+'</p></div>'+
 (p.a?'<div class="row">'+btn("focusHistoricPhoto('"+p.id+"')",T('Show on map','Visa på kartan'),'primary')+btn('share()',ic('share')+' URL')+'</div>':'<div class="row">'+btn('share()',ic('share')+' URL')+'</div>')+
 (others.length?'<h3>'+esc(T('More images at this position','Fler bilder på samma position'))+' ('+others.length+')</h3>'+others.map(id=>historicPhotoRow(historyById.get(id))).join(''):''));
}
function focusHistoricPhoto(id){openHistoricPhoto(id,true)}
function openHistoricGroup(ids){
 const list=[...new Set(ids.map(String))].map(id=>historyById.get(id)).filter(Boolean);
 if(!list.length)return;if(list.length===1)return openHistoricPhoto(list[0].id);
 historicSelected='';historicGroupIds=list.map(p=>p.id);historicOpenState('historicGroup');
 box(esc(historicLabel())+' ('+list.length+')',btn('showHistoricCatalog()','← '+T('All images','Alla bilder'))+'<p>'+esc(T('Several images share this map position or overlap at this zoom.','Flera bilder har samma kartposition eller överlappar vid denna zoomnivå.'))+'</p><section>'+list.map(historicPhotoRow).join('')+'</section>');
}
function historyBadge(n){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
 g.beginPath();g.arc(32,32,28,0,Math.PI*2);g.fillStyle='#d9b182';g.fill();g.strokeStyle='#3d291b';g.lineWidth=4;g.stroke();
 g.fillStyle='#3d291b';g.font='bold 30px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText(n===1?'H':String(n),32,33);
 return g.getImageData(0,0,64,64)
}
function redrawHistoric(){
 layerUI();historicLayerInfo();if(flying&&!base)draw();
 if(!map?.getSource('cursor'))return;
 const data={type:'FeatureCollection',features:historicOn?historyGroups.map(g=>point(g.a,{id:g.id,badge:'historic-badge-'+g.ids.length})):[]};
 if(map.getSource('historic-points'))map.getSource('historic-points').setData(data);else map.addSource('historic-points',{type:'geojson',data});
 for(const n of new Set(historyGroups.map(g=>g.ids.length)))if(!map.hasImage('historic-badge-'+n))map.addImage('historic-badge-'+n,historyBadge(n),{pixelRatio:2});
 if(!map.getLayer('historic-points')){
  map.addLayer({id:'historic-points',type:'symbol',source:'historic-points',layout:{'icon-image':['get','badge'],'icon-size':['interpolate',['linear'],['zoom'],8,.55,14,.85,18,1],'icon-allow-overlap':true,'icon-ignore-placement':true}});
  map.on('mouseenter','historic-points',()=>map.getCanvas().style.cursor='pointer');
  map.on('mouseleave','historic-points',()=>map.getCanvas().style.cursor='');
 }
}
function historicHits(ev){return historicOn&&map?.getLayer('historic-points')?map.queryRenderedFeatures(ev.point,{layers:['historic-points']}):[]}
function historicMapClick(hits){openHistoricGroup(hits.flatMap(hit=>historyGroupIndex.get(String(hit.properties.id))?.ids||[]))}
function canvasHistoric(g,xy){
 if(!historicOn)return;
 const visible=[];
 for(const p of historyGroups){
  const [x,y]=xy(p.a);if(x<0||y<0||x>innerWidth||y>innerHeight)continue;
  g.save();g.beginPath();g.arc(x,y,11,0,Math.PI*2);g.fillStyle='#d9b182';g.fill();g.lineWidth=2;g.strokeStyle='#3d291b';g.stroke();g.fillStyle='#3d291b';g.font='bold 14px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText(p.ids.length===1?'H':String(p.ids.length),x,y);g.restore();
  visible.push({x,y,p})
 }
 for(const v of visible)canvasHits.push({x:v.x,y:v.y,cb:()=>openHistoricGroup(visible.filter(w=>Math.hypot(w.x-v.x,w.y-v.y)<=18).flatMap(w=>w.p.ids))});
}
