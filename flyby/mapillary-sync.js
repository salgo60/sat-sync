// Interactive MapillaryJS camera tracking, distinct from linked OSM/Wikidata coordinates.
// The ordinary embed remains available without credentials. Never embed a client token in source or URLs.
let mapiSDK=null,mapiSDKHost=null,mapiSDKLoading=null,mapiSDKGeneration=0,mapiCamera=null,mapiCurrentID='',mapiFollow=false
function mapillaryShareId(){
 const initial=mode==='mapillary'&&mapiSelected||mapiPending
 return mapiCurrentID&&initial&&mapiSDKHost?.closest('.mapiViewer')?.dataset.imageKey===initial?mapiCurrentID:initial
}
function loadMapillarySDK(){
 if(window.mapillary?.Viewer)return Promise.resolve(window.mapillary.Viewer)
 if(mapiSDKLoading)return mapiSDKLoading
 mapiSDKLoading=new Promise((resolve,reject)=>{
  const root='https://unpkg.com/mapillary-js@4.1.2/dist/mapillary.'
  if(!document.getElementById('mapillarySDKCss')){const css=document.createElement('link');css.id='mapillarySDKCss';css.rel='stylesheet';css.href=root+'css';document.head.append(css)}
  const script=document.createElement('script');script.src=root+'js';script.async=true
  script.onload=()=>window.mapillary?.Viewer?resolve(window.mapillary.Viewer):reject(new Error('SDK unavailable'))
  script.onerror=()=>{script.remove();reject(new Error('SDK unavailable'))}
  document.head.append(script)
 }).catch(error=>{mapiSDKLoading=null;throw error})
 return mapiSDKLoading
}
function stopMapillarySync(){
 ++mapiSDKGeneration
 const viewer=mapiSDK,host=mapiSDKHost,hadCamera=!!mapiCamera
 mapiSDK=null;mapiSDKHost=null;mapiCamera=null;mapiCurrentID='';mapiFollow=false
 try{viewer?.remove()}catch{}
 if(host)host.replaceChildren()
 if(hadCamera){redrawMapillaryCamera();if(flying&&!base)draw()}
}
function mapillarySyncPrompt(button){
 const host=button.closest('.mapiViewer')?.querySelector('.mapiSyncHost')
 if(!host)return
 if(mapiSDKHost===host){stopMapillarySync();url();return}
 stopMapillarySync()
 mapiSDKHost=host
 host.innerHTML='<form class="mapiSyncForm" onsubmit="event.preventDefault();startMapillarySync(this)">'+
  '<p class="fine">'+esc(T("Mapillary client token required. It stays in this tab's memory while the viewer is open; it is not saved or included in links.","Mapillary-klienttoken krävs. Den behålls i flikens minne medan visaren är öppen; sparas inte och ingår inte i länkar."))+'</p>'+
  '<label>'+esc(T('Client access token','Klienttoken'))+'<input name="clientToken" type="password" autocomplete="off" required placeholder="Mapillary client token"></label>'+
  '<button class="primary" type="submit">'+esc(T('Start synchronized viewer','Starta synkroniserad visare'))+'</button>'+
  '<p class="fine">'+link('https://www.mapillary.com/dashboard/developers','Mapillary · Developers')+' · '+link('https://mapillary.github.io/mapillary-js/docs/intro/try/','MapillaryJS')+'</p></form>'
 host.querySelector('input')?.focus()
}
async function startMapillarySync(form){
 const card=form.closest('.mapiViewer'),host=card?.querySelector('.mapiSyncHost'),id=card?.dataset.imageKey
 let token=String(form.elements.clientToken.value||'').trim();form.elements.clientToken.value=''
 if(!host||!mapiId(id)||!token)return
 // Close the separate cross-origin embed if open. The SDK is the only active viewer.
 const embed=card.querySelector('.mapiEmbed')
 if(embed){const toggle=card.querySelector('.mapiViewerActions button');if(toggle)toggle.click();else embed.remove()}
 stopMapillarySync()
 mapiSDKHost=host
 const generation=mapiSDKGeneration
 if(playing)toggle()
 mapiFollow=true
 host.innerHTML='<div class="mapiSDK"></div><div class="mapiSyncControls"><label><input class="mapiFollowCheck" type="checkbox" checked onchange="setMapillaryFollow(this.checked)"> '+esc(T('Center map on camera','Centrera kartan på kameran'))+'</label><button type="button" onclick="stopMapillarySync();url()">'+esc(T('Stop synchronized viewer','Stäng synkroniserad visare'))+'</button></div><p class="fine mapiCurrentStatus" role="status">'+esc(T('Loading MapillaryJS…','Läser in MapillaryJS…'))+'</p><p class="fine"><a class="mapiCurrentLink" target="_blank" rel="noopener" href="'+esc(mapiImage(id))+'">'+esc(T('Current image','Aktuell bild'))+' · '+esc(id)+' ↗</a></p>'
 const status=host.querySelector('.mapiCurrentStatus')
 try{
  const Viewer=await loadMapillarySDK()
  if(generation!==mapiSDKGeneration||!host.isConnected)return
  const viewer=new Viewer({accessToken:token,container:host.querySelector('.mapiSDK'),component:{sequence:{visible:true}}})
  token='';mapiSDK=viewer
  const onImage=image=>{if(generation===mapiSDKGeneration&&host.isConnected&&image)updateMapillaryCamera(image)}
  viewer.on('image',event=>onImage(event.image))
  // moveTo returns the initial image; subsequent navigation/playback emits image events.
  let image=await viewer.moveTo(id)
  if(!mapiCurrentID)onImage(image)
 }catch{
  if(generation!==mapiSDKGeneration||!host.isConnected)return
  try{mapiSDK?.remove()}catch{}
  mapiSDK=null;mapiCamera=null;mapiCurrentID='';redrawMapillaryCamera()
  if(flying&&!base)draw()
  status.textContent=T('Could not open synchronized viewer. Check the client token and network.','Kunde inte öppna synkroniserad visare. Kontrollera klienttoken och nätverk.')
 }finally{token=''}
}
function updateMapillaryCamera(image){
 const id=String(image?.id||'')
 if(!mapiId(id))return
 mapiCurrentID=id
 // lngLat is MapillaryJS's computed location (or original GPS). Never substitute OSM coordinates.
 const a=[image.lngLat?.lng,image.lngLat?.lat]
 mapiCamera=Number.isFinite(a[0])&&Number.isFinite(a[1])&&Math.abs(a[0])<=180&&Math.abs(a[1])<=90?{id,a}:null
 const status=mapiSDKHost?.querySelector('.mapiCurrentStatus'),current=mapiSDKHost?.querySelector('.mapiCurrentLink')
 if(status){
  status.replaceChildren()
  if(mapiCamera){const key=document.createElement('span');key.className='mapiCurrentKey';key.setAttribute('aria-hidden','true');status.append(key,T('Camera position','Kameraposition')+' · '+a[1].toFixed(6)+', '+a[0].toFixed(6)+' · Mapillary')}
  else status.textContent=T('Camera position unavailable','Kameraposition saknas')
 }
 if(current){current.href=mapiImage(id);current.textContent=T('Current image','Aktuell bild')+' · '+id+' ↗'}
 redrawMapillaryCamera()
 if(mapiFollow&&mapiCamera)centerMapillaryCamera()
 else if(flying&&!base)draw()
 url()
}
function centerMapillaryCamera(){
 if(!mapiCamera)return
 if(map?.getSource('cursor')){
  const offset=innerWidth>850?[-Math.min(panel.offsetWidth/2,innerWidth/4),0]:[0,-Math.min(panel.offsetHeight/3,innerHeight/4)]
  map.easeTo({center:mapiCamera.a,zoom:Math.max(map.getZoom(),15.5),offset,duration:280})
 }else if(flying){zoom=Math.max(zoom,15.5);draw()}
}
function setMapillaryFollow(value){
 if(value&&gpsWatch!==null)stopGPS(false)
 mapiFollow=!!value
 const check=mapiSDKHost?.querySelector('.mapiFollowCheck')
 if(check)check.checked=mapiFollow
 if(mapiFollow){if(playing)toggle();centerMapillaryCamera()}else if(flying&&!base)draw()
}
function redrawMapillaryCamera(){
 if(!map?.getSource('cursor'))return
 const data={type:'FeatureCollection',features:mapiCamera?[point(mapiCamera.a,{id:mapiCamera.id})]:[]}
 const source='mapi-live-camera'
 if(map.getSource(source))map.getSource(source).setData(data)
 else map.addSource(source,{type:'geojson',data})
 if(!map.getLayer(source+'-halo'))map.addLayer({id:source+'-halo',type:'circle',source,paint:{'circle-radius':16,'circle-color':'#142b21','circle-stroke-width':2,'circle-stroke-color':'white','circle-opacity':.88}})
 if(!map.getLayer(source))map.addLayer({id:source,type:'circle',source,paint:{'circle-radius':8,'circle-color':'#13df96','circle-stroke-color':'white','circle-stroke-width':2}})
 if(mapiCamera){map.moveLayer(source+'-halo');map.moveLayer(source)}
}
function canvasMapillaryCamera(g,xy){
 if(!mapiCamera)return
 const [x,y]=xy(mapiCamera.a)
 g.save();g.beginPath();g.arc(x,y,16,0,Math.PI*2);g.fillStyle='#142b21';g.fill();g.strokeStyle='white';g.lineWidth=2;g.stroke();g.beginPath();g.arc(x,y,8,0,Math.PI*2);g.fillStyle='#13df96';g.fill();g.stroke();g.restore()
}
