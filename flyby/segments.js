// OSM reference snapshot 2026-12-29. Geometry comes from OSM, never from photo locations.
const segmentMap=new Map(),routeIds=Object.keys(wayTags).map(Number),yesIds=routeIds.filter(id=>wayTags[id].wheelchair==='yes')
let dots=params.get('dots')!=='0',wheel=params.get('wheel')==='1',wheelPOI=params.get('access')==='1',activeWay=0,wayNavPending=0,activePlace=-1,bulkState='',loadingAll=false,canvasHits=[]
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
function layerURL(){return (poiOn?'':'&pois=0')+(dots?'':'&dots=0')+(wheel?'&wheel=1':'')+(wheelPOI?'&access=1':'')+(reportsOn?'&reports=1':'')+(hikeOn?'&hike=1'+(hikeFilter!=='all'?'&hikeFilter='+e(hikeFilter):''):'')+(wikiOn?'&wiki=1':'')+(grillOn?'&grill=1':'')+(mapiOn?'&mapillary=1':'')+(historicOn?'&historic=1':'')+(waitingOn?'&waiting=1':'')+(mode==='historic'&&historicSelected?'&historicid='+e(historicSelected):'')+(mapillaryShareId()?'&mapillaryid='+e(mapillaryShareId()):'')+((mode==='grill'&&grillSelected||grillPending)?'&grillid='+e(mode==='grill'&&grillSelected||grillPending):'')+((mode==='detail'&&wikiSelected||wikiPending)?'&wikidata='+e(mode==='detail'&&wikiSelected||wikiPending):'')+(mode==='segment'?'&way='+activeWay:mode==='access'?'&place='+accessPlaces[activePlace].osm:'')}
function layerUI(){
 let bar=$('#layerBar');if(!bar)return
 let n=segmentMap.size,y=yesIds.filter(id=>segmentMap.has(id)).length
 let chip=(key,active,name,color)=>'<button aria-pressed="'+active+'" onclick="changeLayer(\''+key+'\')" class="chip '+color+'">'+name+'</button>'
 bar.innerHTML=chip('dots',dots,T('Segments','Segment'),'orange')+chip('wheel',wheel,'♿ '+T('Trail','Led'),'cyan') +chip('allpoi',poiOn,'POI','poiBlue')+chip('poi',wheelPOI,'♿ POI','pink')+chip('reports',reportsOn,T('Reports','Problem'),'reportsChip red')+chip('wiki',wikiOn,'Wikipedia','white wikiChip')+chip('grill',grillOn,'Grillplatser.nu','gold grillChip')+chip('mapillary',mapiOn,'Mapillary','mapiGreen mapiChip')+chip('hike',hikeOn,'👣 Share Your Hike','mapiGreen')+btn("layerList()",T('Layers','Lager'),'moreLayers')
 let stats=$('#layerStats')
 if(stats)stats.textContent=(dots?n+'/'+routeIds.length+' '+T('segments','segment')+'  ':'')+(wheel?' · '+y+'/'+yesIds.length+' wheelchair=yes  ':'')+(poiOn?' · '+nearby.length+' POI':'')+(wheelPOI?' · '+accessPlaces.length+' ♿ POI':'')+(reportsOn?' · '+reportStatusText():'')+(wikiOn?' · '+wikiLayerStatus():'')+(grillOn?' · '+grillStatus():'')+(mapiOn?' · '+mapiStatus():'')+(hikeOn?' · '+hikeStatus():'')
 let state=$('#layerReportState');if(state)state.textContent=reportStatusText()
}
function changeLayer(key){
 if(key==='hike')return toggleHike()
 if(key==='reports')return toggleReports()
 if(key==='wiki')return toggleWikiLayer()
 if(key==='grill')return toggleGrillLayer()
 if(key==='mapillary')return toggleMapillary()
 if(key==='historic')return toggleHistoric()
 if(key==='waiting')return toggleWaiting()
 if(key==='dots')dots=!dots
 if(key==='wheel')wheel=!wheel
 if(key==='allpoi'){poiOn=!poiOn;if(map?.getSource('poi'))map.getSource('poi').setData(poiFeatureCollection())}
 if(key==='poi')wheelPOI=!wheelPOI
 if(key==='photos')photoPins=!photoPins
 redrawSegments();updatePins();url()
 if(mode==='layers')layerList()
}
function stageFor(id){return S.find(s=>s.segments.some(v=>v[0]==id))}
// Use the ordered OSM relation members in the stage snapshot, not numeric way IDs.
function segmentSequence(x=stage){const ids=[...new Set(x.segments.map(v=>+v[0]).filter(id=>wayTags[id]))];return reverse?ids.reverse():ids}
function segmentNavigation(x,id){
 const ids=segmentSequence(x),i=ids.indexOf(+id)
 const control=(delta,key,label,disabled,primary=false)=>'<button class="'+(primary?'primary segmentNext':'circle')+'" onclick="moveSegment('+delta+')" title="'+esc(label)+'" aria-label="'+esc(label)+'" '+(disabled?'disabled':'')+'>'+(primary?esc(label):'')+ic(key)+'</button>'
 return '<div class="segmentNav">'+btn('layerList()','← '+T('Layers','Lager'))+'<div class="segmentStep">'+(i>=0?'<span class="segmentCounter" aria-label="'+esc(T('Segment','Segment'))+'">'+(i+1)+' / '+ids.length+'</span>':'')+control(-1,'left',T('Previous segment','Föregående segment'),i<=0)+control(1,'right',T('Next segment','Nästa segment'),i<0||i===ids.length-1,true)+'</div></div>'
}
function moveSegment(delta){
 if(mode!=='segment')return
 const ids=segmentSequence(stage),i=ids.indexOf(+activeWay),target=ids[i+delta]
 if(i<0||!target)return
 openWay(target)
 jumpToSegment(target)
}
function jumpToSegment(id){
 if(mode!=='segment'||activeWay!==id)return
 const p=segmentMap.get(id)?.a
 if(!p||track.length<2||!total){wayNavPending=id;return}
 wayNavPending=0
 // Project the selected segment midpoint onto the flyby route; update route progress as well as the map.
 const scale=111195*Math.cos(p[1]*Math.PI/180),ky=111195
 let best=Infinity,metre=0
 for(let i=1;i<track.length;i++){
  const x=(track[i-1][0]-p[0])*scale,y=(track[i-1][1]-p[1])*ky
  const dx=(track[i][0]-track[i-1][0])*scale,dy=(track[i][1]-track[i-1][1])*ky,den=dx*dx+dy*dy
  const t=den?Math.max(0,Math.min(1,-(x*dx+y*dy)/den)):0,d=Math.hypot(x+t*dx,y+t*dy)
  if(d<best){best=d;metre=len[i-1]+t*(len[i]-len[i-1])}
 }
 zoom=Math.max(16,zoom);seek(Math.max(0,Math.min(1,metre/total)));focusFeature(p)
}
function layerList(preserveMapillary=false){
 if(playing)toggle()
 mode='layers';panel.hidden=false;selected='';wikiSelected='';wikiPending='';grillSelected='';grillPending='';mapiSelected='';historicSelected='';historicGroupIds=[];waitingGroupKeys=[];if(!preserveMapillary&&!mapiUnresolved)mapiPending='';url()
 const opt=(key,label,value,cls)=>'<button class="layerRow '+cls+'" aria-pressed="'+value+'" onclick="changeLayer(\''+key+'\')">'+label+'<b>'+(value?'✓':'○')+'</b></button>'
 box(T('Map layers','Kartlager'),opt('dots',T('Segment midpoints','Segmentens mittpunkter'),dots,'orange')+opt('wheel',T('Trail','Led')+' · wheelchair=yes · '+yesIds.length,wheel,'cyan') +opt('allpoi',T('All POI','Alla POI')+' · '+esc(stage.title)+' · '+nearby.length,poiOn,'poiBlue')+opt('poi','POI · wheelchair=yes · '+accessPlaces.length,wheelPOI,'pink')+opt('photos',T('Photo locations','Bildkoordinater'),photoPins,'purple')+opt('reports',reportLabel(),reportsOn,'red')+opt('wiki','<span data-wiki-layer-label>'+esc(wikiLayerLabel())+'</span>',wikiOn,'white')+'<div id="wikiLayerInfo"></div>'+opt('grill','<span data-grill-layer-label>'+esc(grillLayerLabel())+'</span>',grillOn,'gold')+'<div id="grillLayerInfo"></div>'+opt('mapillary','<span data-mapi-layer-label>'+esc(mapiLabel())+'</span>',mapiOn,'mapiGreen')+'<div id="mapiLayerInfo"></div>'+opt('historic',esc(historicLabelCount()),historicOn,'sepia')+'<div id="historicLayerInfo"></div>'+opt('waiting',esc(waitingLabelCount()),waitingOn,'waitingCyan')+'<div id="waitingLayerInfo"></div>'+opt('hike','👣 Share Your Hike',hikeOn,'mapiGreen')+(hikeOn?btn('openHike()',T('Open hike layer','Öppna vandrarlagret')):'')+btn('openHikeCamping()',T('🌳 ⛺ Find overnight tips','🌳 ⛺ Hitta övernattningstips'))+(reportsOn?'<p><span id="layerReportState">'+esc(reportStatusText())+'</span> · '+nav('reports',T('View reports','Visa rapporter'))+'</p>':'')+'<p class="fine">'+T('OSM tags · 29 Dec 2026. A tagged place or segment does not guarantee a continuous accessible route.','OSM-taggar · 29 dec 2026. En märkt plats eller delsträcka garanterar inte en sammanhängande tillgänglig väg.')+'</p><p id="geoStatus"></p>'+btn('fullExtent()',T('Show entire trail','Visa hela leden'))+'<h3>'+stage.title+'</h3>'+stage.segments.filter(([id])=>wayTags[id]).map(([id])=>wayButton(id)).join('')+'<details><summary>♿ '+T('All segments','Alla segment')+' ('+yesIds.length+')</summary>'+yesIds.map(wayButton).join('')+'</details><details><summary>♿ POI ('+accessPlaces.length+')</summary>'+accessPlaces.map((v,i)=>btn('openAccess('+i+',true)',esc(v.name)+' · '+v.osm,'listItem')).join('')+'</details>')
 geometryStatus();wikiLayerUI();grillLayerUI();mapiLayerUI();historicLayerInfo();waitingLayerInfo()
}
function geometryStatus(){
 let el=$('#geoStatus');if(!el)return
 el.innerHTML=segmentMap.size+' / '+routeIds.length+' '+T('geometries loaded','geometrier inlästa')+(segmentMap.size<routeIds.length?(loadingAll||bulkState==='loading'?' … ':btn('fillMissing()',T('Retry','Försök igen'))):'')
}
function wayButton(id){let w=wayTags[id];return btn('openWay('+id+',true)',(w.wheelchair==='yes'?'♿ ':'')+esc(stageFor(id)?.title)+' · '+id+' · '+esc(w.surface||w.highway||'–'),'listItem')}
function fullExtent(){closePane();if(map)map.fitBounds([[17.83,58.71],[19.17,59.88]],{bearing:0,pitch:0,padding:{top:105,left:40,right:50,bottom:200},duration:850})}
// The OSM Wiki explains the tag; the photo illustrates the documented value, not this segment.
// Sources are curated by exact value (never silently map ambiguous or misspelled tags to another value).
const osmWiki='https://wiki.openstreetmap.org/wiki/'
const highlights={wheelchair:['Wheelchair','Rullstol'],surface:['Surface','Underlag'],highway:['Way type','Vägtyp'],foot:['On foot','Till fots'],width:['Width','Bredd'],smoothness:['Smoothness','Jämnhet'],tracktype:['Track grade','Vägstandard'],sac_scale:['Difficulty','Svårighetsgrad'],trail_visibility:['Visibility','Synlighet'],trailblazed:['Trail marking','Ledmarkering']}
const tagLabels={
 wheelchair:{yes:['Wheelchair accessible','Rullstolstillgänglig'],no:['Not wheelchair accessible','Ej rullstolstillgänglig'],limited:['Limited accessibility','Begränsad tillgänglighet']},
 surface:{compacted:['Compacted gravel','Packat grus'],gravel:['Gravel','Grus'],fine_gravel:['Fine gravel (loose)','Fint, löst grus'],asphalt:['Asphalt','Asfalt'],ground:['Natural ground','Naturligt markunderlag'],dirt:['Bare earth','Jord'],earth:['Earth','Jord'],unpaved:['Unpaved','Obelagt'],grass:['Grass','Gräs'],wood:['Wood','Trä'],rock:['Rock','Sten / berg'],bare_rock:['Bare rock','Berghäll'],sand:['Sand','Sand'],concrete:['Concrete','Betong'],cement:['Cement','Cement'],forest_floor:['Forest floor','Skogsmark'],pebblestone:['Pebbles','Rundad småsten'],unhewn_cobblestone:['Unhewn cobblestone','Obearbetad kullersten']},
 highway:{path:['Path','Stig'],track:['Track','Enklare väg'],footway:['Footway','Gångväg'],service:['Service road','Serviceväg'],residential:['Residential road','Bostadsgata'],unclassified:['Minor road','Mindre väg'],tertiary:['Tertiary road','Tertiär väg'],secondary:['Secondary road','Sekundär väg'],steps:['Steps','Trappor']},
 foot:{designated:['Designated for pedestrians','Avsedd för fotgängare'],yes:['Walking permitted','Gång tillåten'],permissive:['Walking permitted by owner','Gång tillåten av markägaren'],no:['Walking prohibited','Gång förbjuden']},
 sac_scale:{hiking:['Hiking','Vandring'],mountain_hiking:['Mountain hiking','Bergsvandring'],demanding_mountain_hiking:['Demanding mountain hiking','Krävande bergsvandring']},
 trail_visibility:{excellent:['Excellent','Utmärkt'],good:['Good','God'],intermediate:['Intermediate','Måttlig'],bad:['Bad','Dålig'],very_bad:['Very bad','Mycket dålig'],no:['Not visible','Inte synlig']},
 trailblazed:{symbols:['Marked with symbols','Markerad med symboler'],poles:['Marked with poles','Markerad med stolpar'],yes:['Marked','Markerad'],no:['Not marked','Ej markerad']},
 smoothness:{excellent:['Excellent','Utmärkt'],very_good:['Very good','Mycket god'],good:['Good','God'],intermediate:['Intermediate','Måttlig'],bad:['Bad','Dålig'],very_bad:['Very bad','Mycket dålig'],horrible:['Horrible','Mycket svår'],very_horrible:['Very horrible','Extremt svår'],impassable:['Impassable','Ofarbar']},
 tracktype:{grade1:['Grade 1','Klass 1'],grade2:['Grade 2','Klass 2'],grade3:['Grade 3','Klass 3'],grade4:['Grade 4','Klass 4'],grade5:['Grade 5','Klass 5']}
}
// Exact OSM Wiki data-item images; filenames, creators and licences checked on the file pages.
// Static lightweight thumbnails avoid per-segment API requests and remain cacheable.
const tagExamples={
 'surface=compacted':['Compacted_forest_track_no1.jpg','0/06','960','Lukie.80','CC BY-SA 4.0','licenses/by-sa/4.0'],
 'surface=gravel':['Štěrková_cesta_u_Pláštíku.jpg','b/b5','330','ŠJů','CC BY-SA 3.0','licenses/by-sa/3.0'],
 'surface=fine_gravel':['Fine_gravel_path_in_Voltino,_Zagreb.jpg','c/ce','330','Mnalis','CC BY-SA 4.0','licenses/by-sa/4.0'],
 'surface=rock':['Cascade_canyon_trail_teton_20190713_095423_1.jpg','b/b2','330','G. Edward Johnson','CC BY 3.0','licenses/by/3.0'],
 'surface=ground':['Gfp-florida-big-shaols-state-park-forest-trail.jpg','c/c6','330','Yinan Chen','Public domain',null],
 'surface=grass':['Grass_path_on_field_20160719.jpg','f/f2','330','Santeri Viinamäki','CC BY-SA 4.0','licenses/by-sa/4.0'],
 'surface=wood':['Bridge-path-straight-wooden_(24029070260).jpg','8/85','330','www.Pixel.la Free Stock Photos','CC0','publicdomain/zero/1.0'],
 'trailblazed=symbols':['SAT_symbol_band.jpg','3/39','250','Salgo60','CC0','publicdomain/zero/1.0']
}
function wikiKey(k){return osmWiki+'Key:'+e(k)+'?uselang='+wikiLanguage()}
function wikiValue(k,v){
 // The key page is authoritative for trailblazed, trail_visibility and sac_scale values.
 if(['trailblazed','trail_visibility','sac_scale','smoothness','tracktype'].includes(k))return wikiKey(k)
 return osmWiki+'Tag:'+e(k)+'='+e(v)+'?uselang='+wikiLanguage()
}
function exampleImage(k,v){
 let ex=tagExamples[k+'='+v];if(!ex)return ''
 let [file,hash,size,author,license,lic]=ex,encoded=e(file),original=commons+'File:'+encoded
 let src='https://thumb.wikimedia.org/wikipedia/commons/thumb/'+hash+'/'+encoded+'/'+size+'px-'+encoded
 let satExample=k==='trailblazed'
 let caption=satExample?T('SAT marking · example from Arholma','SAT-markering · exempel från Arholma'):T('Example · OSM Wiki (not this segment)','Exempel · OSM Wiki (inte segmentfoto)')
 return '<figure class="tagExample"><a href="'+esc(original)+'" target="_blank" rel="noopener"><img src="'+esc(src)+'" loading="lazy" decoding="async" alt="'+esc(caption)+'" onerror="this.hidden=true"></a><figcaption>'+esc(caption)+'<span>'+link(original,author)+' · '+(lic?link('https://creativecommons.org/'+lic+'/',license):link(original,license))+'</span>'+(satExample?'<span>'+link(wd+'Q131318799#P18','Wikidata · P18')+'</span>':'')+'</figcaption></figure>'
}
function tagValue(k,v,examples){
 if(k==='mapillary'){const ids=mapillaryIds(v);if(ids.length)return ids.map(id=>link(mapiImage(id),id)).join(' · ')}
 let labels=Object.hasOwn(tagLabels,k)?tagLabels[k]:null, label=labels&&Object.hasOwn(labels,v)?labels[v]:null
 if(label)return '<strong>'+esc(T(...label))+'</strong><span class="tagRaw">'+link(wikiValue(k,v),v)+'</span>'+(examples?exampleImage(k,v):'')
 if(/^https?:\/\//i.test(v))return link(v,k==='image'?T('Open image source','Öppna bildkälla'):v)
 return '<span class="tagUntranslated">'+esc(v)+'</span>'
}
function tagTable(t,{segment=false}={}){
 let primary=Object.keys(highlights).filter(k=>t[k]!==undefined),other=Object.keys(t).filter(k=>!Object.hasOwn(highlights,k))
 const makeRows=keys=>'<dl class="osmTags">'+keys.map(k=>'<div><dt>'+esc(highlights[k]?T(...highlights[k]):k)+(highlights[k]?'<small>'+link(wikiKey(k),k)+'</small>':'<small>'+link(wikiKey(k),'OSM Wiki')+'</small>')+'</dt><dd>'+tagValue(k,t[k],segment)+'</dd></div>').join('')+'</dl>'
 if(!segment)return makeRows([...primary,...other])
 return makeRows(primary)+(other.length?'<details class="rawTags"><summary>'+T('Additional OSM tags','Övriga OSM-taggar')+' ('+other.length+')</summary>'+makeRows(other)+'</details>':'')
}
// For raw CC0 OSM image tags, a thumbnail can be shown immediately while Commons metadata loads.
// All other photographs require the existing verified Commons attribution.
function linkedWayPreview(id,p){
 let t=wayTags[id],raw=t?.image
 if(!p?.file||!/^cc-?0$/i.test(t?.['image:license']||'')||!raw)return ''
 let m=raw.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f]\/\w{2})\/([^/?#]+)$/i)
 if(m)return 'https://thumb.wikimedia.org/wikipedia/commons/thumb/'+m[1]+'/'+m[2]+'/960px-'+m[2]
 if(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/i.test(raw))return commons+'Special:FilePath/'+e(p.file.replaceAll(' ','_'))+'?width=500'
 return ''
}
function wayPhoto(id,p){
 if(!p)return wayTags[id]?.image?'<p class="fine">'+link(wayTags[id].image,T('Photo linked in OSM','Bild länkad i OSM'))+'</p>':''
 let src=p.src||linkedWayPreview(id,p)
 let preview=src?'<img loading="lazy" decoding="async" src="'+esc(src)+'" alt="'+esc(p.file)+'" onerror="this.hidden=true">':'<p class="fine">'+T('Preview unavailable · open the original','Förhandsvisning saknas · öppna originalet')+'</p>'
 return '<section class="segmentPhoto"><h3>'+T('Photo linked to this segment in OSM','Foto länkat till segmentet i OSM')+'</h3>'+preview+attribution(p)+(!p.author&&src?'<p class="fine">'+T('CC0 according to the OSM tag · check the original file','CC0 enligt OSM-taggen · se originalfilen')+'</p>':'')+'</section>'
}
function wayInfo(id){
 let t=wayTags[id],seg=segmentMap.get(id)
 let coords=seg?'#map=19/'+seg.a[1]+'/'+seg.a[0]:''
 return '<div class="wayHead">'+link(osm+'way/'+id+coords,'OSM way '+id)+(seg?' · '+Math.round(seg.length)+' m':'')+(t.wheelchair==='yes'?'<b>♿ wheelchair=yes</b>':'')+'</div>'+(seg?'<p class="fine">'+T('Midpoint','Mittpunkt')+' · '+link(osm+'?mlat='+seg.a[1]+'&mlon='+seg.a[0]+coords,seg.a[1].toFixed(6)+', '+seg.a[0].toFixed(6))+'</p>':'<p class="fine">'+T('Geometry unavailable','Geometri saknas för tillfället')+'</p>')+tagTable(t,{segment:true})+(t['image:license']==='CC-9'?'<p class="licenseNote">'+T('CC-9 is the raw OSM value. Check the original file on Commons for the licence.','CC-9 är råvärdet i OSM. Se originalfilen på Commons för bildens licens.')+'</p>':'')
}
function relatedWays(p){
 let a=p.ways.filter(id=>wayTags[id])
 return a.length?'<h3>'+T('Trail properties','Ledegenskaper')+'</h3>'+a.map((id,i)=>'<details '+(!i?'open':'')+'><summary>OSM '+id+(wayTags[id].wheelchair==='yes'?' · ♿':'')+'</summary>'+wayInfo(id)+btn('openWay('+id+',true)',T('Show segment','Visa segment'))+'</details>').join(''):''
}
function focusFeature(a){if(!map||!a)return;map.easeTo({center:a,zoom:Math.max(16,map.getZoom()),offset:innerWidth>850?[-180,0]:[0,-105],duration:550})}
function openWay(id,focus=false){
 if(!wayTags[id])return
 if(playing)toggle()
 let x=stage.segments.some(v=>+v[0]===+id)?stage:stageFor(id)||stage
 if(!flying||stage!==x)go(x.order-1)
 wayNavPending=0;activeWay=+id;mode='segment';panel.hidden=false;selected='';url()
 let p=atlas(x).items.find(v=>v.ways.includes(id))
 box(x.title,segmentNavigation(x,id)+wayMapillary(id)+'<div id="wayImage">'+wayPhoto(id,p)+'</div><h3>'+T('Trail properties','Ledegenskaper')+'</h3><section id="wayInfo">'+wayInfo(id)+'</section>'+btn('share()',ic('share')+' URL'))
 if(focus)focusFeature(segmentMap.get(id)?.a)
 markWay()
}
function openAccess(i,focus=false){
 let v=accessPlaces[i];if(!v)return
 if(playing)toggle()
 activePlace=i;mode='access';panel.hidden=false;selected='';url();markWay()
 box(esc(v.name),btn('layerList()','← '+T('Layers','Lager'))+'<div class="wayHead">'+link(osm+v.osm,'OSM '+v.osm)+'<b>♿ wheelchair=yes</b></div><p>'+esc(categoryLabel(v.cat))+' · '+v.a[1].toFixed(5)+', '+v.a[0].toFixed(5)+'</p>'+(v.t.wikidata?link(wd+v.t.wikidata,'Wikidata'):'')+tagTable(v.t)+btn('share()',ic('share')+' URL'))
 if(focus)focusFeature(v.a)
}
function markWay(){if(map?.getLayer('selected-way'))map.setFilter('selected-way',['==',['get','way'],mode==='segment'?activeWay:-1])}
function redrawSegments(){
 layerUI();geometryStatus();refreshCharacters();mapiSnapshot()
 if(wayNavPending&&mode==='segment'&&activeWay===wayNavPending&&segmentMap.has(wayNavPending))jumpToSegment(wayNavPending)
 if(mode==='segment'&&$('#wayInfo')){let info=$('#wayInfo'),expanded=info.querySelector('.rawTags')?.open;info.innerHTML=wayInfo(activeWay);if(expanded&&info.querySelector('.rawTags'))info.querySelector('.rawTags').open=true}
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
 if(hikePickBlocks(ev))return
 let hh=hikeHit(ev);if(hh){openHikeEntry(hh.properties.id);return}let rep=reportHit(ev);if(rep){openReport(rep.properties.id);return}let gh=grillHit(ev);if(gh){openGrill(gh.properties.id);return}let mh=mapillaryHit(ev);if(mh){openMapillary(mh.properties.id);return}let wait=waitingHits(ev);if(wait.length){waitingMapClick(wait);return}let hist=historicHits(ev);if(hist.length){historicMapClick(hist);return}let wh=wikiHit(ev);if(wh){openWikiPoint(wh.properties.q);return}let hit=segmentHit(ev);if(!hit)return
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
 if(poiOn)for(let p of nearby)dot(p.a,p.sourceFlags?.includes('SAT')?'#075c81':'#ffb65c',5,()=>detail(p.id))
 if(dots)for(let s of segmentMap.values())dot(s.a,'#ff922b',6,()=>openWay(s.id))
 if(wheelPOI)accessPlaces.forEach((v,i)=>dot(v.a,'#ff4cac',9,()=>openAccess(i)))
}
addEventListener('click',ev=>{if(!base&&flying&&!ev.target.closest('button,a,aside,header,.dock,.near,.tools,#hikePickPrompt')){if(hikeTakeFallbackPick(ev)||hikePickBlocks(ev))return;canvasHits.slice().reverse().find(p=>Math.hypot(p.x-ev.clientX,p.y-ev.clientY)<11)?.cb()}})

