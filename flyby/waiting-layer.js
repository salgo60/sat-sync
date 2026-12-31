// Explicit OSM shelter_type=public_transport; other shelters are not inferred.
let waitingOn=params.get('waiting')==='1',waitingGroupKeys=[];
const waitingRows=WAITING_SHELTERS.rows,waitingIndex=new Map(waitingRows.map(p=>[p.key,p]));
function waitingLabel(){return T('Waiting shelter','Väntkur')}
function waitingName(w){return w.name||T('Unnamed waiting shelter','Namnlös väntkur')}
function waitingLabelCount(){return waitingLabel()+' · '+waitingRows.length}
function waitingListRow(w){
 const stageName=S.find(s=>s.slug===w.stage)?.title||'';
 return '<div class="item">'+btn("openWaitingShelter('"+w.key+"',true)",esc(waitingName(w)),'listItem')+'<p class="fine">'+esc(stageName)+' · '+link(osm+w.osm.replace(':','/'),'OSM '+w.osm.replace(':','/'))+(w.tags.wheelchair==='yes'?' · ♿ yes':w.tags.wheelchair==='no'?' · ♿ no':'')+'</p></div>'
}
function waitingLayerInfo(){
 const el=$('#waitingLayerInfo');if(!el)return;
 if(!waitingOn){el.innerHTML='';return}
 const current=waitingRows.filter(p=>p.stage===stage.slug);
 const other=waitingRows.filter(p=>p.stage!==stage.slug).sort((a,b)=>a.stage.localeCompare(b.stage)||waitingName(a).localeCompare(waitingName(b),locale()));
 el.innerHTML='<p class="fine">'+esc(T('Places to wait for public transport, mapped in OSM. Not a guarantee of ferry service or access.','Väderskydd vid hållplats enligt OSM. Ingen garanti för båttrafik eller tillträde.'))+'<br>'+waitingRows.length+' '+esc(T('shelters','väntkurar'))+' · '+esc(T('Source','Källa'))+' '+esc(WAITING_SHELTERS.generatedAt.slice(0,10))+' · '+link('https://github.com/salgo60/sat-sync/blob/main/flyby/WAITING-SHELTERS.md',T('Method and source','Metod och källa'))+' · '+link(WAITING_SHELTERS.source,'OSM ref-rapport')+' · '+link('https://wiki.openstreetmap.org/wiki/Tag:shelter_type%3Dpublic_transport','shelter_type=public_transport')+' · '+link(osm+'copyright','© OSM · ODbL')+'</p>'+
 '<details '+(current.length?'open':'')+'><summary>'+esc(stage.title)+' ('+current.length+')</summary>'+(current.length?current.map(waitingListRow).join(''):'<p class="fine">'+esc(T('None in this snapshot','Inga i detta datautdrag'))+'</p>')+'</details><details><summary>'+esc(T('Other stages','Övriga etapper'))+' ('+other.length+')</summary>'+other.map(waitingListRow).join('')+'</details>';
}
function toggleWaiting(){
 waitingOn=!waitingOn;if(!waitingOn&&mode==='waitingGroup')closePane();redrawWaiting();url();if(mode==='layers')layerList()
}
function waitingShelterInfo(p){
 const w=waitingIndex.get(p.id);if(!w)return '';
 const tagLinks=link('https://wiki.openstreetmap.org/wiki/Tag:amenity%3Dshelter','amenity=shelter')+' · '+link('https://wiki.openstreetmap.org/wiki/Tag:shelter_type%3Dpublic_transport','shelter_type=public_transport');
 const tagValue=k=>w.tags[k]===undefined?T('Not recorded','Saknas i OSM'):w.tags[k];
 return '<div class="item"><b>'+esc(waitingLabel())+' · OSM</b><p>'+tagLinks+'</p>'+
 '<p class="fine">♿ '+esc(T('Wheelchair access','Rullstol'))+': '+esc(tagValue('wheelchair'))+'<br>'+esc(T('Bench','Bänk'))+': '+esc(tagValue('bench'))+'<br>'+esc(T('Access','Tillträde'))+': '+esc(tagValue('access'))+
 (w.tags.check_date?'<br>'+esc(T('OSM check date','Kontrolldatum i OSM'))+': '+esc(w.tags.check_date):'')+'</p>'+
 (w.nearestPier?'<p class="fine">'+esc(T('Nearest mapped ferry stop (straight-line, not a confirmed connection)','Närmaste kartlagda färjeläge (fågelvägen, inte verifierad koppling)'))+': '+link(osm+w.nearestPier.osm,w.nearestPier.name)+' · '+w.nearestPier.d+' m</p>':'')+
 '<p class="fine">'+esc(T('Check the current timetable and conditions.','Kontrollera aktuell tidtabell och förhållanden.'))+'</p></div>';
}
function openWaitingShelter(key,focus=false){
 const w=waitingIndex.get(key),p=poiCatalogGet(key);if(!w||!p)return;
 waitingOn=true;
 if(focus){
  const target=S.find(s=>s.slug===p.s)||stage;if(!flying||target!==stage)go(target.order-1,false);
  if(track.length&&total){let j=track.reduce((k,v,i)=>dist(v,p.a)<dist(track[k],p.a)?i:k,0);zoom=Math.max(16,zoom);seek(len[j]/total)}
 }
 detail(key);redrawWaiting();url();if(focus)focusFeature(p.a)
}
function openWaitingGroup(keys){
 const rows=[...new Set(keys)].map(k=>waitingIndex.get(k)).filter(Boolean);if(!rows.length)return;if(rows.length===1)return openWaitingShelter(rows[0].key);
 if(playing)toggle();waitingGroupKeys=rows.map(p=>p.key);mode='waitingGroup';panel.hidden=false;selected='';wikiSelected='';wikiPending='';grillSelected='';grillPending='';mapiSelected='';markWay();url();
 box(esc(waitingLabel())+' ('+rows.length+')',btn('layerList()','← '+T('Layers','Lager'))+'<p>'+esc(T('Multiple shelters overlap at this zoom level.','Flera väntkurar överlappar vid denna zoomnivå.'))+'</p>'+rows.map(waitingListRow).join(''))
}
function waitingBadge(){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.beginPath();g.arc(32,32,28,0,Math.PI*2);g.fillStyle='#8fe2fa';g.fill();g.strokeStyle='#14364a';g.lineWidth=4;g.stroke();
 g.fillStyle='#14364a';g.beginPath();g.moveTo(12,28);g.lineTo(32,13);g.lineTo(52,28);g.closePath();g.fill();g.fillRect(18,28,5,21);g.fillRect(41,28,5,21);g.fillRect(26,39,12,4);return g.getImageData(0,0,64,64)
}
function redrawWaiting(){
 layerUI();waitingLayerInfo();if(flying&&!base)draw();
 if(!map?.getSource('cursor'))return;
 const data={type:'FeatureCollection',features:waitingOn?waitingRows.map(p=>point(p.a,{id:p.key})):[]};
 if(map.getSource('waiting-points'))map.getSource('waiting-points').setData(data);else map.addSource('waiting-points',{type:'geojson',data});
 if(!map.hasImage('waiting-badge'))map.addImage('waiting-badge',waitingBadge(),{pixelRatio:2});
 if(!map.getLayer('waiting-points')){
  map.addLayer({id:'waiting-points',type:'symbol',source:'waiting-points',layout:{'icon-image':'waiting-badge','icon-size':['interpolate',['linear'],['zoom'],8,.55,14,.9,18,1.05],'icon-allow-overlap':true,'icon-ignore-placement':true}});
  map.on('mouseenter','waiting-points',()=>map.getCanvas().style.cursor='pointer');map.on('mouseleave','waiting-points',()=>map.getCanvas().style.cursor='')
 }
}
function waitingHits(ev){return waitingOn&&map?.getLayer('waiting-points')?map.queryRenderedFeatures(ev.point,{layers:['waiting-points']}):[]}
function waitingMapClick(hits){openWaitingGroup(hits.map(hit=>String(hit.properties.id)))}
function canvasWaiting(g,xy){
 if(!waitingOn)return;
 const visible=[];
 for(const p of waitingRows){const [x,y]=xy(p.a);if(x<0||y<0||x>innerWidth||y>innerHeight)continue;
 g.save();g.beginPath();g.arc(x,y,11,0,Math.PI*2);g.fillStyle='#8fe2fa';g.fill();g.strokeStyle='#14364a';g.lineWidth=2;g.stroke();g.fillStyle='#14364a';
 g.beginPath();g.moveTo(x-8,y-1);g.lineTo(x,y-7);g.lineTo(x+8,y-1);g.closePath();g.fill();g.fillRect(x-6,y-1,2,8);g.fillRect(x+4,y-1,2,8);g.fillRect(x-3,y+3,6,2);g.restore();visible.push({x,y,key:p.key})}
 for(const v of visible)canvasHits.push({x:v.x,y:v.y,cb:()=>openWaitingGroup(visible.filter(w=>Math.hypot(w.x-v.x,w.y-v.y)<=18).map(w=>w.key))})
}
