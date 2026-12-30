// OSM reference snapshot 2026-12-29. Geometry comes from OSM, never from photo locations.
const segmentMap=new Map(),routeIds=Object.keys(wayTags).map(Number),yesIds=routeIds.filter(id=>wayTags[id].wheelchair==='yes')
let dots=params.get('dots')!=='0',wheel=params.get('wheel')==='1',wheelPOI=params.get('access')==='1',activeWay=0,activePlace=-1,bulkState='',loadingAll=false,canvasHits=[]
function midpoint(line){
 let ds=line.slice(1).map((p,i)=>dist(line[i],p)),length=ds.reduce((a,b)=>a+b,0),left=length/2
 for(let i=0;i<ds.length;i++){
  if(ds[i]>0&&left<=ds[i])return {length,a:line[i].map((v,k)=>v+(line[i+1][k]-v)*left/ds[i])}
  left-=ds[i]
 }
 return {length,a:line[0]}
}
function registerWay(id,geom){
 if(!wayTags[id]||!geom||geom.length<2||geom.some(p=>!p||!Number.isFinite(p.lon)||!Number.isFinite(p.lat)))return
 let path=geom.map(v=>[v.lon,v.lat])
 segmentMap.set(+id,{id:+id,path,...midpoint(path)})
}
function ingestMembers(rel){
 for(let m of rel.members)if(m.type==='way')registerWay(m.ref,m.geometry)
 redrawSegments()
}
async function fetchSegments(){
 if(bulkState)return
 bulkState='loading'
 try{
 let q='[out:json][timeout:35];rel(19012437);rel(r);way(r);out geom;'
 let d=await get('https://overpass-api.de/api/interpreter?data='+e(q))
 for(let m of d.elements)if(m.type==='way')registerWay(m.id,m.geometry)
 }catch{}
 bulkState='done';redrawSegments()
 if(segmentMap.size<routeIds.length)await fillMissing()
}
async function fillMissing(){
 if(loadingAll)return
 loadingAll=true
 try{
 for(let x of [stage,...S.filter(s=>s!==stage)]){
 if(!x.segments.some(([id])=>wayTags[id]&&!segmentMap.has(id)))continue
 try{
 let d=await get('https://api.openstreetmap.org/api/0.6/relation/'+x.osm_relation+'/full.json')
 let nodes=new Map(d.elements.filter(v=>v.type==='node').map(v=>[v.id,v]))
 for(let m of d.elements)if(m.type==='way')registerWay(m.id,m.nodes.map(n=>nodes.get(n)))
 redrawSegments()
 }catch{break}
 }
 }finally{loadingAll=false;redrawSegments()}
}
function layerURL(){return (dots?'':'&dots=0')+(wheel?'&wheel=1':'')+(wheelPOI?'&access=1':'')+(reportsOn?'&reports=1':'')+(mode==='segment'?'&way='+activeWay:mode==='access'?'&place='+accessPlaces[activePlace].osm:'')}
function layerUI(){
 let bar=$('#layerBar');if(!bar)return
 let n=segmentMap.size,y=yesIds.filter(id=>segmentMap.has(id)).length
 let chip=(key,active,name,color)=>'<button aria-pressed="'+active+'" onclick="changeLayer(\''+key+'\')" class="chip '+color+'">'+name+'</button>'
 bar.innerHTML=chip('dots',dots,T('Segments','Segment'),'orange')+chip('wheel',wheel,'♿ '+T('Trail','Led'),'cyan')+chip('poi',wheelPOI,'♿ POI','pink')+chip('reports',reportsOn,T('Reports','Problem'),'reportsChip red')+btn("layerList()",T('Layers','Lager'),'moreLayers')
 let stats=$('#layerStats')
 if(stats)stats.textContent=(dots?n+'/'+routeIds.length+' '+T('segments','segment')+'  ':'')+(wheel?' · '+y+'/'+yesIds.length+' wheelchair=yes  ':'')+(wheelPOI?' · '+accessPlaces.length+' POI':'')+(reportsOn?' · '+reportStatusText():'')
 let state=$('#layerReportState');if(state)state.textContent=reportStatusText()
}
function changeLayer(key){
 if(key==='reports')return toggleReports()
 if(key==='dots')dots=!dots
 if(key==='wheel')wheel=!wheel
 if(key==='poi')wheelPOI=!wheelPOI
 if(key==='photos')photoPins=!photoPins
 redrawSegments();updatePins();url()
 if(mode==='layers')layerList()
}
function stageFor(id){return S.find(s=>s.segments.some(v=>v[0]==id))}
function layerList(){
 if(playing)toggle()
 mode='layers';panel.hidden=false;selected='';url()
 const opt=(key,label,value,cls)=>'<button class="layerRow '+cls+'" aria-pressed="'+value+'" onclick="changeLayer(\''+key+'\')">'+label+'<b>'+(value?'✓':'○')+'</b></button>'
 box(T('Map layers','Kartlager'),opt('dots',T('Segment midpoints','Segmentens mittpunkter'),dots,'orange')+opt('wheel',T('Trail','Led')+' · wheelchair=yes · '+yesIds.length,wheel,'cyan')+opt('poi','POI · wheelchair=yes · '+accessPlaces.length,wheelPOI,'pink')+opt('photos',T('Photo locations','Bildkoordinater'),photoPins,'purple')+opt('reports',reportLabel(),reportsOn,'red')+(reportsOn?'<p><span id="layerReportState">'+esc(reportStatusText())+'</span> · '+nav('reports',T('View reports','Visa rapporter'))+'</p>':'')+'<p class="fine">'+T('OSM tags · 29 Dec 2026. A tagged place or segment does not guarantee a continuous accessible route.','OSM-taggar · 29 dec 2026. En märkt plats eller delsträcka garanterar inte en sammanhängande tillgänglig väg.')+'</p><p id="geoStatus"></p>'+btn('fullExtent()',T('Show entire trail','Visa hela leden'))+'<h3>'+stage.title+'</h3>'+stage.segments.filter(([id])=>wayTags[id]).map(([id])=>wayButton(id)).join('')+'<details><summary>♿ '+T('All segments','Alla segment')+' ('+yesIds.length+')</summary>'+yesIds.map(wayButton).join('')+'</details><details><summary>♿ POI ('+accessPlaces.length+')</summary>'+accessPlaces.map((v,i)=>btn('openAccess('+i+',true)',esc(v.name)+' · '+v.osm,'listItem')).join('')+'</details>')
 geometryStatus()
}
function geometryStatus(){
 let el=$('#geoStatus');if(!el)return
 el.innerHTML=segmentMap.size+' / '+routeIds.length+' '+T('geometries loaded','geometrier inlästa')+(segmentMap.size<routeIds.length?(loadingAll||bulkState==='loading'?' … ':btn('fillMissing()',T('Retry','Försök igen'))):'')
}
function wayButton(id){let w=wayTags[id];return btn('openWay('+id+',true)',(w.wheelchair==='yes'?'♿ ':'')+esc(stageFor(id)?.title)+' · '+id+' · '+esc(w.surface||w.highway||'–'),'listItem')}
function fullExtent(){closePane();if(map)map.fitBounds([[17.83,58.71],[19.17,59.88]],{bearing:0,pitch:0,padding:{top:105,left:40,right:50,bottom:200},duration:850})}
const highlights={wheelchair:['Wheelchair','Rullstol'],width:['Width','Bredd'],surface:['Surface','Underlag'],smoothness:['Smoothness','Jämnhet'],highway:['Way type','Vägtyp'],foot:['On foot','Till fots'],tracktype:['Track grade','Vägstandard'],sac_scale:['Difficulty','Svårighetsgrad'],trail_visibility:['Visibility','Synlighet'],trailblazed:['Markering','Ledmarkering']}
function tagTable(t){
 let rows=[...Object.keys(highlights),...Object.keys(t).filter(k=>!highlights[k])].filter(k=>t[k]!==undefined)
 return '<dl class="osmTags">'+rows.map(k=>'<div><dt>'+esc(highlights[k]?T(...highlights[k]):k)+(highlights[k]?'<small>'+esc(k)+'</small>':'')+'</dt><dd>'+(/^https?:\/\//i.test(t[k])?link(t[k],t[k]):esc(t[k]))+'</dd></div>').join('')+'</dl>'
}
function wayInfo(id){
 let t=wayTags[id],seg=segmentMap.get(id)
 return '<div class="wayHead">'+link(osm+'way/'+id,'OSM way '+id)+(seg?' · '+Math.round(seg.length)+' m':'')+(t.wheelchair==='yes'?'<b>♿ wheelchair=yes</b>':'')+'</div>'+(seg?'<p class="fine">'+T('Midpoint','Mittpunkt')+' · '+link(osm+'?mlat='+seg.a[1]+'&mlon='+seg.a[0]+'#map=19/'+seg.a[1]+'/'+seg.a[0],seg.a[1].toFixed(6)+', '+seg.a[0].toFixed(6))+'</p>':'<p class="fine">'+T('Geometry unavailable','Geometri saknas för tillfället')+'</p>')+tagTable(t)+(t['image:license']==='CC-9'?'<p class="licenseNote">'+T('CC-9 is the raw OSM value. Check the original file on Commons for the licence.','CC-9 är råvärdet i OSM. Se originalfilen på Commons för bildens licens.')+'</p>':'')
}
function relatedWays(p){
 let a=p.ways.filter(id=>wayTags[id])
 return a.length?'<h3>'+T('Trail properties','Ledegenskaper')+'</h3>'+a.map((id,i)=>'<details '+(!i?'open':'')+'><summary>OSM '+id+(wayTags[id].wheelchair==='yes'?' · ♿':'')+'</summary>'+wayInfo(id)+btn('openWay('+id+',true)',T('Show segment','Visa segment'))+'</details>').join(''):''
}
function focusFeature(a){if(!map||!a)return;map.easeTo({center:a,zoom:Math.max(16,map.getZoom()),offset:innerWidth>850?[-180,0]:[0,-105],duration:550})}
function openWay(id,focus=false){
 if(!wayTags[id])return
 if(playing)toggle()
 let x=stageFor(id)||stage
 if(!flying||stage!==x)go(x.order-1)
 activeWay=id;mode='segment';panel.hidden=false;selected='';url()
 let p=atlas(x).items.find(v=>v.ways.includes(id))
 box(x.title,btn('layerList()','← '+T('Layers','Lager'))+'<div id="wayImage">'+(p?viewImage(p)+attribution(p):'')+'</div><h3>'+T('Trail properties','Ledegenskaper')+'</h3><section id="wayInfo">'+wayInfo(id)+'</section>'+btn('share()',ic('share')+' URL'))
 if(focus)focusFeature(segmentMap.get(id)?.a)
 markWay()
}
function openAccess(i,focus=false){
 let v=accessPlaces[i];if(!v)return
 if(playing)toggle()
 activePlace=i;mode='access';panel.hidden=false;selected='';url();markWay()
 box(esc(v.name),btn('layerList()','← '+T('Layers','Lager'))+'<div class="wayHead">'+link(osm+v.osm,'OSM '+v.osm)+'<b>♿ wheelchair=yes</b></div><p>'+esc(v.cat)+' · '+v.a[1].toFixed(5)+', '+v.a[0].toFixed(5)+'</p>'+(v.t.wikidata?link(wd+v.t.wikidata,'Wikidata'):'')+tagTable(v.t)+btn('share()',ic('share')+' URL'))
 if(focus)focusFeature(v.a)
}
function markWay(){if(map?.getLayer('selected-way'))map.setFilter('selected-way',['==',['get','way'],mode==='segment'?activeWay:-1])}
function redrawSegments(){
 layerUI();geometryStatus();refreshCharacters()
 if(mode==='segment'&&$('#wayInfo'))$('#wayInfo').innerHTML=wayInfo(activeWay)
 if(flying&&!base)draw()
 if(!map?.getSource('cursor'))return
 let lines=[],mids=[],places=[]
 for(let s of segmentMap.values()){
 let props={way:s.id,yes:wayTags[s.id].wheelchair==='yes'}
 lines.push({type:'Feature',properties:props,geometry:{type:'LineString',coordinates:s.path}})
 mids.push(point(s.a,props))
 }
 accessPlaces.forEach((v,i)=>places.push(point(v.a,{i})))
 for(let [id,features] of Object.entries({osmWays:lines,midpoints:mids,accessPoints:places})){
 let data={type:'FeatureCollection',features}
 if(map.getSource(id))map.getSource(id).setData(data);else map.addSource(id,{type:'geojson',data})
 }
 if(!map.getLayer('midpoints')){
 for(let [id,color,width,filter] of [['wheel-trail','#10edff',9,['==',['get','yes'],true]],['selected-way','#ffe298',6,['==',['get','way'],-1]]])map.addLayer({id,type:'line',source:'osmWays',filter,layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':color,'line-width':width}},'poi')
 for(let [id,color,size] of [['midpoints','#ff922b',6],['accessPoints','#ff4cac',9]]){
 map.addLayer({id,type:'circle',source:id,paint:{'circle-color':color,'circle-stroke-width':1.7,'circle-stroke-color':'white','circle-radius':['interpolate',['linear'],['zoom'],8,3,15,size,19,size+2]}})
 map.on('mouseenter',id,()=>map.getCanvas().style.cursor='pointer')
 map.on('mouseleave',id,()=>map.getCanvas().style.cursor='')
 }
 map.on('click',ev=>{
 let rep=reportHit(ev);if(rep){openReport(rep.properties.id);return}let hit=segmentHit(ev);if(!hit)return
 if(hit.layer.id==='accessPoints')openAccess(+hit.properties.i);else openWay(+hit.properties.way)
 })
 }
 for(let [id,on] of [['wheel-trail',wheel],['midpoints',dots],['accessPoints',wheelPOI]])map.setLayoutProperty(id,'visibility',on?'visible':'none')
 markWay()
}
function segmentHit(ev){return map.getLayer('midpoints')&&map.queryRenderedFeatures(ev.point,{layers:['accessPoints','midpoints','wheel-trail']})[0]}
function canvasSegments(g,xy){
 canvasHits=[]
 if(wheel||mode==='segment')for(let s of segmentMap.values()){
 let selected=mode==='segment'&&s.id===activeWay
 if(!selected&&!(wheel&&wayTags[s.id].wheelchair==='yes'))continue
 g.beginPath();s.path.forEach(p=>g.lineTo(...xy(p)));g.strokeStyle=selected?'#ffe298':'#10edff';g.lineWidth=8;g.stroke()
 }
 function dot(a,color,r,cb){let [x,y]=xy(a);if(x<0||y<0||x>innerWidth||y>innerHeight)return;g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=color;g.fill();g.strokeStyle='white';g.lineWidth=1.5;g.stroke();canvasHits.push({x,y,cb})}
 if(dots)for(let s of segmentMap.values())dot(s.a,'#ff922b',6,()=>openWay(s.id))
 if(wheelPOI)accessPlaces.forEach((v,i)=>dot(v.a,'#ff4cac',9,()=>openAccess(i)))
}
addEventListener('click',ev=>{if(!base&&flying&&!ev.target.closest('button,a,aside,header,.dock,.near,.tools'))canvasHits.slice().reverse().find(p=>Math.hypot(p.x-ev.clientX,p.y-ev.clientY)<11)?.cb()})
