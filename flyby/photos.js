// Photos for the currently selected stage. OSM membership and camera location are separate.
const atlases=new Map()
let photoTab='ways',photoPins=true,photoActive=null
function atlas(x=stage){
 if(atlases.has(x))return atlases.get(x)
 let data={items:[],paths:new Map(),state:'',loaded:false,geo:false}
 for(let [id] of x.segments){
  let f=wayImages[id];if(!f)continue
  let p=data.items.find(y=>y.file===f)
  if(!p){p={file:f,ways:[],...seeds[f]};data.items.push(p)}
  p.ways.push(id)
 }
 atlases.set(x,data);return data
}
function rememberWays(x,rel){
 for(let m of rel.members)if(m.type=='way'&&m.geometry?.length)atlas(x).paths.set(m.ref,m.geometry.filter(Boolean).map(v=>[v.lon,v.lat]))
}
const metaFields='&prop=coordinates%7Cimageinfo&colimit=50&iiprop=url%7Cextmetadata&iiurlwidth=500&iiextmetadatafilter=Artist%7CLicenseShortName%7CLicenseUrl%7CGPSLatitude%7CGPSLongitude'
function acceptPage(x,page,onlyGeo=false){
 let ii=page.imageinfo?.[0],m=ii?.extmetadata||{},c=page.coordinates?.[0],file=page.title.slice(5)
 let lat=c?.lat??Number(m.GPSLatitude?.value),lon=c?.lon??Number(m.GPSLongitude?.value)
 let a=Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180?[lon,lat]:null
 let author=clean(m.Artist?.value),license=m.LicenseShortName?.value,lic=m.LicenseUrl?.value
 let d=atlas(x),p=d.items.find(v=>v.file===file)
 if(!p&&(!onlyGeo||!a||!x.path.some(v=>dist(v,a)<150)))return
 if(!ii?.thumburl||!author||!license||!/^https:\/\/(?:upload|thumb)\.wikimedia\.org\//.test(ii.thumburl))return
 if(!p){p={file,ways:[]};d.items.push(p)}
 Object.assign(p,{a:a||p.a,author,license,lic:/^https?:\/\//.test(lic)?lic:p.lic,src:p.src||ii.thumburl})
}
async function loadPhotos(x,extra=false){
 let d=atlas(x)
 if(extra?d.geo:d.loaded)return
 if(extra)d.geo=true;else d.loaded=true
 try{
 if(extra){
 let center=x===stage&&flying?pos():x.path[0]
 let q=await api('action=query&generator=geosearch&ggsnamespace=6&ggsradius=1000&ggslimit=35&ggscoord='+e(center[1]+'|'+center[0])+metaFields)
 if(q.error)throw Error()
 for(let pg of q.query?.pages||[])acceptPage(x,pg,true)
 d.center=center;d.geo=false
 }else{
 let a=d.items.filter(p=>p.ways.length)
 for(let i=0;i<a.length;i+=15){
 if(x!==stage){d.loaded=false;return}
 let batch=a.slice(i,i+15)
 let q=await api('action=query&redirects=1&titles='+e(batch.map(p=>'File:'+p.file).join('|'))+metaFields)
 if(q.error)throw Error()
 for(let pg of q.query?.pages||[])acceptPage(x,pg)
 refreshPictures(x)
 }
 }
 d.state=''
 }catch{if(extra)d.geo=false;else d.loaded=false;d.state=T('Commons request failed. Original links remain available.','Commons svarade inte. Originallänkarna finns kvar.')}
 refreshPictures(x)
}
function refreshPictures(x){
 if(stage!==x)return
 if(mode==='segment'&&$('#wayImage')){let p=atlas(x).items.find(v=>v.ways.includes(activeWay));$('#wayImage').innerHTML=wayPhoto(activeWay,p)}
 updatePins()
 if(mode=='gallery')renderPhotos();if(flying&&!playing&&!mode)near(true)
}
function updatePins(){
 if(!map?.getSource('cursor'))return
 let data={type:'FeatureCollection',features:[]}
 if(photoPins)atlas().items.forEach((p,i)=>{if(p.src&&p.a&&stage.path.some(a=>dist(a,p.a)<500))data.features.push(point(p.a,{i}))})
 if(map.getSource('photos')){map.getSource('photos').setData(data);return}
 map.addSource('photos',{type:'geojson',data})
 map.addLayer({id:'photos',type:'circle',source:'photos',paint:{'circle-radius':7,'circle-color':'#cb95ff','circle-stroke-color':'white','circle-stroke-width':1.7}},'cursor')
 map.on('click','photos',ev=>{if(!reportHit(ev)&&!grillHit(ev)&&!mapillaryHit(ev)&&!wikiHit(ev)&&!segmentHit(ev))openPhoto(+ev.features[0].properties.i)})
}
function attribution(p){
 return '<div class="fine">'+(p.author?esc(p.author)+' · '+(p.lic?link(p.lic,p.license):esc(p.license))+' · ':'')+link(commons+'File:'+e(p.file.replaceAll(' ','_')),'Commons')+'</div>'
}
function locationText(p){
 if(!p.a)return T('Photo coordinates unknown','Bildkoordinater okända')
 let [lon,lat]=p.a;return link(osm+'?mlat='+lat+'&mlon='+lon+'#map=17/'+lat+'/'+lon,lat.toFixed(5)+', '+lon.toFixed(5))
}
function viewImage(p){return p.src?'<img loading="lazy" src="'+esc(p.src)+'" alt="'+esc(p.file)+'" onerror="this.hidden=true">':''}
function photoCard(i){
 let p=atlas().items[i]
 return '<div class="photocard">'+btn('openPhoto('+i+')',viewImage(p)+'<span>'+esc(p.file.replace(/\.(jpe?g|png|webp)$/i,''))+'</span>','plain')+attribution(p)+'<div class="fine">'+locationText(p)+'</div>'+p.ways.map(id=>link(osm+'way/'+id,'OSM '+id)).join(' ')+'</div>'
}
function openPhoto(i){
 let p=atlas().items[i];if(!p)return
 if(playing)toggle()
 mode='picture';markWay();photoActive=i;panel.hidden=false
 box(stage.title,btn("show('gallery')",'← '+T('Atlas','Bildatlas'))+'<div class="bigphoto">'+photoCard(i)+'</div>'+relatedWays(p)+(p.a||p.ways.some(id=>atlas().paths.get(id)?.length)?btn('visitPhoto('+i+')',ic('pin')+T('Nearest trail point','Närmaste ledpunkt'),'primary'):''))
}
function visitPhoto(i){
 let p=atlas().items[i],way=p.ways.map(id=>atlas().paths.get(id)).find(v=>v?.length),a=p.a||way[Math.floor(way.length/2)]
 if(!flying)go(stage.order-1);else closePane()
 zoom=16;let j=track.reduce((k,v,n)=>dist(v,a)<dist(track[k],a)?n:k,0);seek(len[j]/total);showNearbyPhoto(i)
}
function showNearbyPhoto(i){
 let p=atlas().items[i];prevNear='photo'+i
 $('.near').innerHTML='<small>'+stage.title+' · '+(p.ways.length?'OSM':'Commons')+'</small>'+btn('openPhoto('+i+')',viewImage(p),'plain')+attribution(p)+'<div class="fine">'+locationText(p)+'</div>'
}
function choosePicture(a){
 let best=125,i=-1
 atlas().items.forEach((p,j)=>{
 if(!p.src)return
 if(p.a){let m=dist(a,p.a);if(m<best){best=m;i=j}}
 else for(let id of p.ways)for(let v of atlas().paths.get(id)||[]){let m=dist(v,a)+60;if(m<best){best=m;i=j}}
 })
 return i
}
function showPhotos(tab){photoTab=tab;show('gallery')}
function renderPhotos(){
 let root=$('#segmentGallery');if(!root)return
 let d=atlas(),items=d.items,geo=items.filter(p=>p.a&&p.src),ways=items.filter(p=>p.ways.length),count=ways.reduce((n,p)=>n+p.ways.length,0)
 let chosen=photoTab=='geo'?geo:ways
 root.innerHTML='<p><b>'+count+' / '+stage.segments.length+'</b> '+T('segments with a Commons filename','segment med Commons-filnamn')+' · '+ways.length+' '+T('distinct files','unika filer')+'</p><div class="row">'+btn("showPhotos('ways')",'OSM '+ways.length,photoTab=='ways'?'active':'')+btn("showPhotos('geo')",T('Geotagged ','Geotaggade ')+geo.length,photoTab=='geo'?'active':'')+btn("showPhotos('poi')",'POI',photoTab=='poi'?'active':'')+'</div><p class="fine">'+T('Purple dots mark photo coordinates. Nearby photos may show other subjects.','Lila punkter visar bildkoordinater. Bilder i närheten kan ha andra motiv.')+'</p><div class="row">'+btn('photoPins=!photoPins;updatePins();renderPhotos()',photoPins?T('Hide dots','Dölj punkter'):T('Show dots','Visa punkter'))+btn("photoTab='geo';loadPhotos(stage,true);renderPhotos()",d.geo?'…':T('More near here','Fler härifrån'))+'</div><p class="fine">'+esc(d.state)+'</p>'+(photoTab==='poi'?'':'<div class="grid">'+chosen.slice().sort((a,b)=>Number(!!b.src)-Number(!!a.src)).map(p=>photoCard(items.indexOf(p))).join('')+'</div>')
 $('#poiPhotos').hidden=photoTab!='poi'
}
