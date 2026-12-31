function asset(f){return window.pictures?.[f]||f}
const $=q=>document.querySelector(q),S=DB.s,P=DB.points,O=DB.os,params=new URLSearchParams(location.hash.slice(1)),e=encodeURIComponent,esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),sat=id=>'https://map.stockholmarchipelagotrail.com/?id='+e(id),osm='https://www.openstreetmap.org/',wd='https://www.wikidata.org/wiki/',commons='https://commons.wikimedia.org/wiki/',link=(url,name)=>'<a target="_blank" rel="noopener" href="'+esc(url)+'">'+esc(name)+' ↗</a>',sync='https://salgo60.github.io/sat-sync/',T=(a,b)=>translate(a,b,lang),btn=(f,t,c='')=>'<button class="'+c+'" onclick="'+f+'">'+t+'</button>',dist=(a,b)=>Math.hypot((a[0]-b[0])*111195*Math.cos((a[1]+b[1])*Math.PI/360),(a[1]-b[1])*111195),pad=n=>String(n).padStart(2,0),panel=$('aside')
let lang=validLanguage(params.get('lang')),stage=S.find(x=>x.slug===params.get('stage')||x.sat_id===params.get('id'))||S[9],flying=false,playing=false,at=0,speed=1,three=params.get('view')!=='2d',north=params.get('north')==='1',reverse=params.get('reverse')==='1',track=[],len=[],total=0,map,mode='',nearby=[],selected='',bearing=0,zoom=15.3,frame=0,last=0,source='SAT',base=false,poiOn=params.get('pois')!=='0'
const paths={gps:'M12 2V5M12 19V22M2 12H5M19 12H22M12 5A7 7 0 1 1 12 19A7 7 0 1 1 12 5M12 10A2 2 0 1 1 12 14A2 2 0 1 1 12 10',play:'M6 4L20 12 6 20Z',pause:'M7 5V19M17 5V19',map:'M2 5L9 2 15 5 22 2V19L15 22 9 19 2 22ZM9 2V19M15 5V22',boat:'M2 17L4 12 12 9 20 12 22 17M6 11V5H18V11M12 5V2M2 20Q5 17 9 20T16 20T22 20',audit:'M3 19V10M10 19V5M17 19V13M1 22H22',right:'M5 12H19M13 6L19 12 13 18',left:'M19 12H5M11 6L5 12 11 18',close:'M5 5L19 19M19 5L5 19',menu:'M3 6H21M3 12H21M3 18H21',share:'M5 10V21H19V10M12 14V2M7 7L12 2 17 7',photo:'M2 6H7L9 3H15L17 6H22V20H2ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',pin:'M12 22Q-3 6 12 2Q27 6 12 22M14 9A2 2 0 1 1 10 9A2 2 0 1 1 14 9',star:'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z',logo:'M20 3L14 21 10 14 3 10ZM10 14L20 3M12 2A10 10 0 1 0 22 12'}
function ic(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k=='pause'?4:1.75)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
const circle=(f,k,l)=>'<button class="circle" aria-label="'+l+'" title="'+l+'" onclick="'+f+'">'+(paths[k]?ic(k):k)+'</button>',nav=(k,n)=>btn("show('"+k+"')",n),nm=p=>(lang==='en'?p.en||p.n:p.n||p.en)||categoryLabel(p.c),st=()=>T('Stage','Etapp'),credit=(im,c)=>link(commons+'File:'+im,c?c[0]:'Commons')+' '+(c?link('https://creativecommons.org/'+c[1]+'/',c[1].replace('licenses/','CC ').replace('publicdomain/zero/1.0','CC0').toUpperCase()):T('See original for credit','Se original för upphov'))
function outline(a){let xs=a.map(p=>p[0]*.51),ys=a.map(p=>-p[1]),m=Math.min(...xs),n=Math.min(...ys),f=44/Math.max(Math.max(...xs)-m,Math.max(...ys)-n);return '<svg viewBox="0 0 50 50"><polyline stroke="currentColor" stroke-width="1.5" fill="none" points="'+a.map((p,i)=>(3+(xs[i]-m)*f).toFixed(1)+','+(3+(ys[i]-n)*f).toFixed(1)).join(' ')+'"/></svg>'}
const reserveGuide='https://salgo60.github.io/Stockholm_Archipelago_Trail/Notebook/output/SAT_195_MachineTranslate_latest.html'
const reserveGuideLink=()=>link(reserveGuide,T('Nature reserves along the trail','Naturreservat längs leden'))
function aboutPageLink(label=T('About','Om')){return '<a class="aboutNav" target="_blank" rel="noopener" href="about.html?lang='+e(lang)+'">'+esc(label)+'</a>'}
function render(){
document.documentElement.lang=lang==='zh'?'zh-Hans':lang==='no'?'nb':lang;document.title='SAT FlyBy – '+T('Explore the Stockholm Archipelago','Upptäck Stockholms skärgård')
let menu=nav('stages',T('Stages','Etapper'))+nav('gallery',T('Gallery','Galleri'))+nav('plan',T('Plan Your Journey','Planera resan'))+reserveGuideLink()+nav('audit',T('Open Data Audit','Granskning av öppna data'))+nav('hikeLatest',T('Latest comments','Senaste kommentarer'))
$('header').innerHTML=btn('home()',ic('logo')+'<span>SAT <i>FlyBy</i><small class="releaseVersion">v'+FLYBY_VERSION+'</small></span>','brand')+'<nav>'+menu+'</nav><div class="row">'+globalSearchButton()+aboutPageLink()+languageSelect()+btn("show('guide')",ic('star')+T('Trail Guide','Ledguide'),'desktop circlewide')+circle("show('menu')",'menu',T('Menu','Meny')).replace('circle','circle mobile')+'</div>'
let cards=[9,8,10,4,0,15,7,5,18,1,2,3,6,11,12,13,14,16,17,19]
$('#home').innerHTML='<div class="hero"><div class="label">'+T('Explore the Stockholm Archipelago','Upptäck Stockholms skärgård')+'</div><h1>'+T('270 km.<br>Thousands of stories.<br><em>One connected archipelago.</em>','270 km.<br>Tusentals berättelser.<br><em>En sammanlänkad skärgård.</em>')+'</h1><div class="actions row">'+btn('go(9,true)',ic('play')+T('Start FlyBy','Starta FlyBy'),'primary')+btn('go(9,false)',ic('map')+T('Explore the Trail','Utforska leden'))+'</div><div class="credit">'+ic('pin')+' Björkskär · '+credit('Björkskärs_brygga.jpg',['TheMeanMan','licenses/by-sa/4.0'])+'</div></div><div><div class="between"><small>'+T('Featured stages','Utvalda etapper')+' &nbsp; / &nbsp; 20</small><div class="row">'+btn("show(\'stages\')",T('View all','Visa alla'),'plain')+circle('slide(-1)','left',T('Previous','Föregående'))+circle('slide(1)','right',T('Next','Nästa'))+'</div></div><div class="strip">'+cards.map(i=>{let x=S[i];return btn('go('+i+',true)','<img loading="lazy" alt="" src="'+(x.credit?asset(x.slug+'.png'):x.image?.replace('http:','https:'))+'" onerror="this.remove()"><span>'+st()+' '+pad(i+1)+'</span>'+outline(x.path)+'<div>'+x.title+'<small>'+x.distance_km+' km</small></div>','tile')}).join('')+'</div><footer class="between">'+T('Independent demo · 29 Dec 2026 · Not for navigation','Oberoende demo · 29 dec 2026 · Ej för navigering')+' · SAT FlyBy · '+link(RELEASE_NOTES,'GitHub #535')+' '+aboutPageLink(T('About · Data & sources','Om · Källor och data'))+'</footer></div>'
if(flying)controls()
}
function slide(n){$('.strip').scrollBy({left:n*($('.tile').offsetWidth+15),behavior:'smooth'})}
function language(code){let next=validLanguage(code);if(next===lang)return;let scroll=panel.scrollTop,previous=lang;lang=next;render();if(mode==='picture')openPhoto(photoActive);else if(mode==='segment')openWay(activeWay);else if(mode==='access')openAccess(activePlace);else if(mode==='layers')layerList();else if(mode==='hike')openHike();else if(mode==='hikeLatest')openHikeLatest();else if(mode==='grill')openGrill(grillSelected);else if(mode==='mapillary')openMapillary(mapiSelected);else if(mode==='historic')openHistoricPhoto(historicSelected);else if(mode==='historicGroup')openHistoricGroup(historicGroupIds);else if(mode==='historicCatalog')showHistoricCatalog();else if(mode==='waitingGroup')openWaitingGroup(waitingGroupKeys);else if(mode)show(mode);panel.scrollTop=scroll;if(flying){if(wikiOn)redrawWikipedia();if(grillOn)redrawGrill();if(mapiOn)redrawMapillary();if(historicOn)redrawHistoric();if(waitingOn)redrawWaiting();if(!base)draw();if(reportsOn){if(!$('#reportNotice').hidden)reportNotice();if((previous==='sv')!==(lang==='sv'))refreshReports()}}url()}
function home(){stopGPS(false);playing=flying=false;closePane();document.body.classList.remove('flying');url()}
function closePane(){hikeClearPosition();stopMapillarySync();panel.hidden=true;mode='';selected='';wikiSelected='';grillSelected='';mapiSelected='';historicSelected='';historicGroupIds=[];waitingGroupKeys=[];markWay();url()}
function url(){try{history.replaceState(null,'','#lang='+lang+(flying?'&stage='+stage.slug+'&m='+Math.round(at)+(north?'&north=1':'')+(reverse?'&reverse=1':'')+(three?'':'&view=2d')+layerURL():'')+(selected&&!wikiSelected?'&poi='+e(selected):''))}catch{}}
async function share(){url();try{await navigator.clipboard.writeText(location.href);$('#toast').textContent=T('Link copied','Länk kopierad');setTimeout(()=>$('#toast').textContent='',1900)}catch{prompt('URL',location.href)}}
function controls(){
$('#controls').innerHTML='<div class="tools glass">'+circle('dimension()',three?'2D':'3D','2D / 3D')+'<button id="gpsFollow" class="circle" aria-pressed="false" onclick="toggleGPS()" aria-label="'+esc(T('Follow me','Följ mig'))+'" title="'+esc(T('Follow me','Följ mig'))+'">'+ic('gps')+'</button><div id="gpsStatus" class="glass" hidden><span id="gpsMessage" role="status"></span><button class="plain" id="gpsStop" onclick="stopGPS()">'+esc(T('Stop GPS','Stoppa GPS'))+'</button></div>'+circle('scaleBy(1)','+',T('Zoom in','Zooma in'))+circle('scaleBy(-1)','−',T('Zoom out','Zooma ut'))+circle("show(\'places\')",'pin','POI')+circle("show(\'gallery\')",'photo','Commons')+circle('share()','share','URL')+'</div><div class="glass near"></div><div class="glass dock"><div id="layerBar"></div><div id="layerStats"></div><button id="compass" onclick="orientNorth()" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1L19 21L12 17L5 21Z" fill="currentColor"/><path d="M12 1V17L5 21Z" fill="#699f9b"/></svg><span></span></button><div class="between"><select aria-label="'+esc(T('Stage','Etapp'))+'" onchange="go(+this.value,playing)">'+S.map((x,i)=>'<option value="'+i+'" '+(x===stage?'selected':'')+'>'+pad(i+1)+' · '+x.title+'</option>').join('')+'</select><div class="row">'+circle('step(-1)','left',T('Previous','Föregående'))+'<button id="play" class="primary circle" onclick="toggle()" aria-label="'+esc(T('Play / pause','Spela / pausa'))+'"></button>'+circle('step(1)','right',T('Next','Nästa'))+btn('pace()',speed+'×','circle pace')+'</div></div><div class="row directionRow"><input aria-label="km" type="range" min="0" max="10000" oninput="seek(this.value/10000)"><button id="walkDirection" type="button" onclick="reverseDirection()" aria-pressed="false"></button></div><div class="between fine"><b id="km"></b><span id="src"></span>'+btn("show(\'stageInfo\')",st()+' '+pad(stage.order)+' / 20 · '+T('Info','Info'),'plain')+'</div></div><div class="source">v'+FLYBY_VERSION+' · © '+link(osm+'copyright','OpenStreetMap')+' · '+link(RELEASE_NOTES,'GitHub #535')+' · SAT CC BY 4.0 · Esri World Imagery / Maxar, Earthstar Geographics · AWS Terrain Tiles</div>'
update();near(true);syncCompass();layerUI();gpsUI();directionUI()
}
function scaleBy(d){zoom=Math.max(11,Math.min(17,zoom+d*.65));if(map)map.easeTo({zoom,duration:450});else draw()}
function cameraBearing(){return north||!three?0:gpsFollow&&gpsFix&&gpsHeading!==null?gpsHeading:gpsFollow?0:bearing}
function needle(){
 if(!flying)return
 const el=$('#compass svg')
 if(el)el.style.transform='rotate('+(-(map&&base?map.getBearing():cameraBearing()))+'deg)'
}
function syncCompass(){
 const b=$('#compass')
 b.setAttribute('aria-pressed',String(north))
 b.title=north?T('Follow the trail direction','Följ ledens riktning'):T('Pause and face north','Pausa och visa norr uppåt')
 $('#compass span').textContent=T('North up','Norr upp')+(north?' ✓':'')
 if(map){
  if(north||!three){map.dragRotate.disable();map.touchZoomRotate.disableRotation();map.keyboard.disableRotation?.()}
  else{map.dragRotate.enable();map.touchZoomRotate.enableRotation();map.keyboard.enableRotation?.()}
 }
 needle()
}
function orientNorth(){
 if(!north&&playing)toggle()
 north=!north
 if(!north)three=true
 if(map)map.stop()
 controls();url()
 if(map)map.easeTo({bearing:cameraBearing(),pitch:three?62:0,duration:500})
 if(!base)draw()
}
function dimension(){three=!three;controls();url();if(map)map.easeTo({pitch:three?62:0,bearing:cameraBearing(),duration:750});if(!base)draw()}
function pace(){speed=({1:2,2:4,4:.5,'0.5':1})[speed]||1;$('.pace').textContent=speed+'×'}
function update(){needle();let play=$('#play'),action=playing?'pause':'play'
if(play.dataset.action!==action){play.dataset.action=action;play.innerHTML=ic(action);play.title=playing?T('Pause','Pausa'):T('Play','Spela');play.setAttribute('aria-label',play.title)}$('.dock input').value=at/total*10000;$('#km').textContent=(at/1000).toLocaleString(locale(),{minimumFractionDigits:2,maximumFractionDigits:2})+' / '+(total/1000).toLocaleString(locale(),{minimumFractionDigits:2,maximumFractionDigits:2})+' km';$('#src').textContent=source}
function step(n){go((stage.order-1+n+20)%20,playing)}
function route(path,src,m=0){track=path;source=src;len=[0];for(let i=1;i<path.length;i++)len.push(len[i-1]+dist(path[i],path[i-1]));total=len.at(-1);at=Math.min(m,total);bearing=heading()}
function pos(m=at){let i=1;while(i<len.length-1&&len[i]<m)i++;let t=Math.max(0,Math.min(1,(m-len[i-1])/(len[i]-len[i-1]||1)));return track[i].map((x,k)=>track[i-1][k]*(1-t)+x*t)}
function heading(){const d=reverse?-1:1;let a=pos(at-75*d),b=pos(at+160*d);return Math.atan2((b[0]-a[0])*.51,b[1]-a[1])*180/Math.PI}
function go(i,play=false,m){stopGPS(false);closePane();stage=S[i];flying=true;playing=play;document.body.classList.add('flying');window.scrollTo(0,0);route(stage.real||stage.path,stage.real?'OSM':'SAT',m??0);if(m===undefined&&reverse){at=total;bearing=heading()}nearby=places(stage);zoom=play||at>0?15.3:overview();controls();url();initMap();paint(true);last=performance.now();cancelAnimationFrame(frame);frame=requestAnimationFrame(tick);loadOSM(stage);wiki(stage);loadPhotos(stage);updatePins();fetchSegments();startReports();startWikiLayer();startGrillLayer();startMapillary();redrawHistoric();redrawWaiting();redrawHike()}
function overview(){let d=Math.max(...track.map(p=>dist(p,[stage.lon,stage.lat])));return Math.max(10,Math.min(15,Math.log2(39500*Math.min(innerWidth,innerHeight)/(d*3))))}
function toggle(){if(!flying)return;stopGPS(false);if(!playing&&directionEnded()){at=reverse?total:0;bearing=heading();paint()}playing=!playing;if(playing){setMapillaryFollow(false);if(!north)zoom=Math.max(zoom,15);last=performance.now()}else url();update()}
function seek(t){stopGPS(false);setMapillaryFollow(false);at=t*total;bearing=heading();paint();update();near(true);url()}
function tick(now){if(!flying)return;let dt=Math.min(.09,(now-last)/1000);last=now;if(playing&&!document.hidden){at=Math.max(0,Math.min(total,at+(reverse?-1:1)*dt*speed*55));bearing+=((heading()-bearing+5400+180)%360-180)*dt*1.1;if(directionEnded()){playing=false;url()}paint();update();near()}frame=requestAnimationFrame(tick)}
let prevNear='',nextNear=0
function near(force=false){if(!force&&performance.now()<nextNear)return;nextNear=performance.now()+450;let a=pos();if(playing&&(!atlas().retryAt||Date.now()>atlas().retryAt)&&(!atlas().center||dist(a,atlas().center)>800)){atlas().retryAt=Date.now()+14000;loadPhotos(stage,true)}let pick=choosePicture(a);if(pick>=0){if(force||prevNear!=="photo"+pick)showNearbyPhoto(pick);return}let v=nearby.filter(p=>p.c!='toilet').sort((x,y)=>dist(a,x.a)-dist(a,y.a)),p=v.find(x=>x.credit&&dist(x.a,a)<240)||v.find(x=>x.im&&dist(x.a,a)<300)||v[0];if(!p)return;if(force||prevNear!==p.id){prevNear=p.id;$('.near').innerHTML='<small>'+stage.title+' · <span id="metres"></span></small>'+btn("detail('"+p.id+"')",photo(p)+'<b>'+esc(nm(p))+'</b>','plain')+(p.im?'<div>'+credit(p.im,p.credit)+'</div>':'');hydrate()}$('#metres').textContent=Math.round(dist(p.a,a))+' m'}
function draw(){let c=$('#fallback'),w=c.width=innerWidth,h=c.height=innerHeight,g=c.getContext('2d'),a=gpsFollow&&gpsFix?gpsFix.a:gpsWatch!==null&&gpsFreeCenter?gpsFreeCenter:mapiFollow&&mapiCamera?mapiCamera.a:pos(),k=2**zoom/39500,theta=-cameraBearing()*Math.PI/180
function xy(p){let x=(p[0]-a[0])*57000*k,y=(p[1]-a[1])*111195*k,l=x*Math.cos(theta)+y*Math.sin(theta),v=y*Math.cos(theta)-x*Math.sin(theta),f=three?Math.max(.15,1+v/h):1;return [w/2+l/f,h*.51-v*(three?.59:1)/f]}
g.fillStyle='#092b39';g.fillRect(0,0,w,h);g.lineWidth=1;g.strokeStyle='#174452';for(let i=0;i<Math.max(w,h);i+=55){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);g.stroke()}for(let f of DB.res.features){for(let poly of f.geometry.type=='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates){if(!poly[0].some(p=>dist(p,a)<6500))continue;g.beginPath();for(let ring of poly){g.moveTo(...xy(ring[0]));for(let v of ring)g.lineTo(...xy(v));g.closePath()}g.fillStyle='#13514c';g.fill('evenodd');g.strokeStyle='#217167';g.stroke()}}g.beginPath();track.forEach(p=>g.lineTo(...xy(p)));g.strokeStyle='#d7ff70';g.lineWidth=4;g.stroke();if(photoPins)for(let p of atlas().items){if(p.a&&p.src){g.fillStyle='#cb95ff';g.beginPath();g.arc(...xy(p.a),6,0,7);g.fill()}}canvasSegments(g,xy);canvasWikipedia(g,xy);canvasGrill(g,xy);canvasMapillary(g,xy);canvasHistoric(g,xy);canvasWaiting(g,xy);canvasReports(g,xy);canvasHike(g,xy);g.fillStyle='white';g.beginPath();g.arc(...xy(pos()),9,0,7);g.fill();canvasMapillaryCamera(g,xy);canvasGPS(g,xy,k);g.fillText(T('Trail · green = protected areas · satellite offline','Spår · grönt = skyddad natur · satellitkarta saknas'),15,h-175)}
function paint(reset=false){if(!map||!base)draw();if(!map)return;if(reset&&map.getSource('trail'))layers();let a=pos();if(map.getSource('cursor'))map.getSource('cursor').setData(point(a));if(gpsWatch!==null&&!gpsFollow)return;map.jumpTo({center:gpsFollow&&gpsFix?gpsFix.a:mapiFollow&&mapiCamera?mapiCamera.a:reset&&!playing&&!at&&!reverse?[stage.lon,stage.lat]:a,zoom,pitch:three?62:0,bearing:cameraBearing()})}
const point=(coordinates,properties={})=>({type:'Feature',properties,geometry:{type:'Point',coordinates}})
function poiFeatureCollection(){return {type:'FeatureCollection',features:poiOn?nearby.map(x=>point(x.a,{id:x.id,official:x.sourceFlags?.includes('SAT')?1:0})):[]}}
function layers(){let line={type:'Feature',properties:{},geometry:{type:'LineString',coordinates:track}},pts=poiFeatureCollection();if(map.getSource('trail')){map.getSource('trail').setData(line);map.getSource('poi').setData(pts);return}
for(let [id,data] of Object.entries({trail:line,poi:pts,cursor:point(pos())}))map.addSource(id,{type:'geojson',data})
for(let [id,color,width] of [['edge','#18372b',8],['line','#d7ff70',5]])map.addLayer({id,type:'line',source:'trail',layout:{'line-join':'round','line-cap':'round'},paint:{'line-color':color,'line-width':width}})
for(let id of ['poi','cursor'])map.addLayer({id,type:'circle',source:id,paint:{'circle-radius':id=='poi'?5:10,'circle-color':id=='poi'?['case',['==',['get','official'],1],'#075c81','#ffb65c']:'#cbff45','circle-stroke-width':2,'circle-stroke-color':'white'}})
map.on('click','poi',ev=>{if(!hikePickBlocks(ev)&&poiOn&&!hikeHit(ev)&&!reportHit(ev)&&!grillHit(ev)&&!mapillaryHit(ev)&&!wikiHit(ev)&&!historicHits(ev).length&&!waitingHits(ev).length&&!segmentHit(ev))detail(ev.features[0].properties.id)})}
let started=false
function initMap(){if(started)return;started=true;let script=document.createElement('script'),root='https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.1/dist/maplibre-gl.';script.src=root+'js';document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="'+root+'css">');script.onload=()=>{try{map=new maplibregl.Map({container:'map',center:pos(),zoom,attributionControl:false,style:{version:8,sources:{sat:{type:'raster',tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],tileSize:256,maxzoom:18},dem:{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,maxzoom:14}},layers:[{id:'sea',type:'background',paint:{'background-color':'#073348'}},{id:'aerial',source:'sat',type:'raster',paint:{'raster-saturation':.23}}]}})
map.on('click',hikeTakeMapPick);map.on('sourcedata',v=>{if(v.sourceId=='sat'&&(v.tile?.state=='loaded'||v.sourceDataType=='content'&&v.tile)){base=true;$('#fallback').hidden=true}})
map.on('rotate',needle);map.on('style.load',()=>{if(flying)syncCompass();layers();updatePins();redrawSegments();redrawWikipedia();redrawGrill();redrawMapillary();redrawHistoric();redrawWaiting();redrawReports();redrawHike();redrawMapillaryCamera();redrawGPS();paint(true);map.setTerrain({source:'dem',exaggeration:1.45});hikeFocusAfterLoad()});map.on('zoomend',()=>zoom=map.getZoom());map.on('dragstart',()=>{if(playing)toggle();pauseGPS()})}catch(err){map=null;draw()}};document.head.append(script)}
addEventListener('keydown',v=>{if(v.key=='Escape'){if(hikePicking)hikeFinishPick();else closePane()}if(!hikePicking&&v.code=='Space'&&v.target===document.body&&flying){v.preventDefault();toggle()}})
addEventListener('resize',()=>{if(flying&&!base)draw()})

/* Follow me: device position only, never the simulated route cursor or URL. */
let gpsWatch=null,gpsFix=null,gpsFollow=false,gpsHeading=null,gpsFreeCenter=null,gpsError='',gpsGeneration=0
function gpsUI(){
 const b=$('#gpsFollow'),p=$('#gpsStatus'),msg=$('#gpsMessage'),stop=$('#gpsStop')
 if(!b||!p)return
 const active=gpsWatch!==null
 b.setAttribute('aria-pressed',String(gpsFollow))
 b.classList.toggle('gpsActive',active)
 b.title=b.getAttribute('aria-pressed')==='true'?T('Stop GPS','Stoppa GPS'):T('Follow me','Följ mig')
 b.setAttribute('aria-label',b.title)
 p.hidden=!active&&!gpsError
 stop.hidden=!active
 msg.textContent=gpsError?T(gpsError,gpsError==='Location permission denied'?'Platsåtkomst nekad':gpsError==='Location unavailable'?'Position saknas':'Positionen kunde inte hämtas'):!gpsFix?T('Finding your position…','Söker din position…'):(gpsFollow?T('Follow me','Följ mig'):T('GPS – tap target to follow','GPS – tryck på måltavlan för att följa'))+' · ±'+Math.round(gpsFix.accuracy)+' m'
 document.body.classList.toggle('gpsTracking',active)
}
function stopGPS(repaint=true){
 ++gpsGeneration
 if(gpsWatch!==null)navigator.geolocation?.clearWatch(gpsWatch)
 gpsWatch=null;gpsFix=null;gpsFollow=false;gpsHeading=null;gpsFreeCenter=null;gpsError=''
 gpsUI();redrawGPS()
 if(repaint&&flying&&!base)draw()
}
function pauseGPS(){
 if(gpsWatch===null||!gpsFollow)return
 gpsFreeCenter=gpsFix?.a||null;gpsFollow=false;gpsUI()
}
function toggleGPS(){
 if(!flying)return
 if(gpsWatch!==null){
  if(gpsFollow){stopGPS();return}
  gpsFollow=true;gpsFreeCenter=null;setMapillaryFollow(false);gpsUI();centerGPS();return
 }
 if(!navigator.geolocation||!window.isSecureContext){gpsError='Location unavailable';gpsUI();return}
 playing=false;setMapillaryFollow(false);gpsFollow=true;gpsError='';gpsHeading=null;gpsFreeCenter=null;update()
 const generation=++gpsGeneration
 try{
  gpsWatch=navigator.geolocation.watchPosition(v=>{
   if(generation!==gpsGeneration||gpsWatch===null)return
   const c=v.coords,a=[c.longitude,c.latitude]
   if(!a.every(Number.isFinite)||Math.abs(a[0])>180||Math.abs(a[1])>90||!Number.isFinite(c.accuracy)||c.accuracy<0)return
   gpsFix={a,accuracy:c.accuracy};gpsError=''
   if(Number.isFinite(c.heading)&&c.heading>=0&&c.heading<360&&Number.isFinite(c.speed)&&c.speed>=.5)gpsHeading=c.heading
   gpsUI();redrawGPS()
   if(gpsFollow)centerGPS();else if(!base)draw()
  },err=>{
   if(generation!==gpsGeneration)return
   if(err.code===1){stopGPS(false);gpsError='Location permission denied'}
   else{gpsFix=null;gpsHeading=null;gpsError='Location unavailable'}
   gpsUI();redrawGPS();if(flying&&!base)draw()
  },{enableHighAccuracy:true,maximumAge:2000,timeout:15000})
 }catch{stopGPS(false);gpsError='Location unavailable'}
 gpsUI()
}
function centerGPS(){
 if(!gpsFollow||!gpsFix)return
 zoom=Math.max(zoom,15.5)
 if(map?.getSource('cursor'))map.easeTo({center:gpsFix.a,zoom:Math.max(map.getZoom(),15.5),bearing:cameraBearing(),duration:350})
 if(!base)draw()
}
function gpsAccuracyFeature(fix){
 const [lon,lat]=fix.a,r=fix.accuracy/6371000,phi=lat*Math.PI/180,lambda=lon*Math.PI/180
 const ring=Array.from({length:65},(_,i)=>{
  const t=2*Math.PI*i/64,p=Math.asin(Math.sin(phi)*Math.cos(r)+Math.cos(phi)*Math.sin(r)*Math.cos(t)),l=lambda+Math.atan2(Math.sin(t)*Math.sin(r)*Math.cos(phi),Math.cos(r)-Math.sin(phi)*Math.sin(p))
  return [l*180/Math.PI,p*180/Math.PI]
 })
 ring[64]=ring[0]
 return {type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[ring]}}
}
function redrawGPS(){
 if(!map?.getSource('cursor'))return
 const id='sat-gps',data={type:'FeatureCollection',features:gpsFix?[point(gpsFix.a),gpsAccuracyFeature(gpsFix)]:[]}
 if(map.getSource(id))map.getSource(id).setData(data)
 else map.addSource(id,{type:'geojson',data})
 if(!map.getLayer(id+'-accuracy'))map.addLayer({id:id+'-accuracy',source:id,type:'fill',filter:['==',['geometry-type'],'Polygon'],paint:{'fill-color':'#2188ff','fill-opacity':.18,'fill-outline-color':'#72b8ff'}})
 if(!map.getLayer(id))map.addLayer({id,source:id,type:'circle',filter:['==',['geometry-type'],'Point'],paint:{'circle-radius':9,'circle-color':'#2188ff','circle-stroke-width':3,'circle-stroke-color':'white'}})
 if(gpsFix){map.moveLayer(id+'-accuracy');map.moveLayer(id)}
}
function canvasGPS(g,xy,k){
 if(!gpsFix)return
 const [x,y]=xy(gpsFix.a)
 g.save();g.beginPath();g.arc(x,y,Math.max(9,Math.min(2000,gpsFix.accuracy*k)),0,Math.PI*2);g.fillStyle='#2188ff33';g.fill();g.strokeStyle='#72b8ff';g.stroke()
 g.beginPath();g.arc(x,y,9,0,Math.PI*2);g.fillStyle='#2188ff';g.fill();g.strokeStyle='white';g.lineWidth=3;g.stroke();g.restore()
}
window.addEventListener('pagehide',()=>stopGPS(false))

/* Walk either direction without changing canonical OSM route distances or coordinates. */
function directionEnded(){return reverse?at<=0:at>=total}
function directionUI(){
 const b=$('#walkDirection')
 if(!b)return
 const label=reverse?T('Reverse','Bakåt'):T('Forward','Framåt')
 b.setAttribute('aria-pressed',String(reverse))
 b.title=T('Reverse walking direction','Vänd vandringsriktning')
 b.setAttribute('aria-label',b.title+' · '+label)
 b.textContent='⇄ '+label
}
function reverseDirection(){
 if(!flying||!track.length)return
 stopGPS(false);setMapillaryFollow(false)
 reverse=!reverse
 if(directionEnded())at=reverse?total:0
 bearing=heading();last=performance.now()
 if(map)map.stop()
 directionUI();paint();update();near(true)
 const nav=$('.segmentNav')
 if(mode==='segment'&&nav)nav.outerHTML=segmentNavigation(stage,activeWay)
 url()
}

