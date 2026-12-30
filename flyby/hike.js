// Share Your Hike: local-first, explicit exchange. No upload or background GPS.
/* Each record is a self-reported observation, not an official SAT report. */
const hikeKinds={checkin:['📍','Check in','Checka in','#64b5f6'],completed:['✓','Completed stage','Genomförd etapp','#68db99'],tip:['💡','Tip','Tips','#f8d45c'],warning:['⚠','Warning','Varning','#ff7967']}
const hikeKey='sat-flyby-hike-v1',hikeMax=250
let hikeOn=params.get('hike')==='1'||params.has('hikeData'),hikeLocal=[],hikeIncoming=[],hikeError='',hikeDraft=null
function hikeText(v,n){return typeof v==='string'?v.trim().slice(0,n):''}
function hikeURL(v){try{let u=new URL(v);return u.protocol==='https:'&& !u.username&&!u.password?u.href:''}catch{return ''}}
function hikeValid(r){
 if(!r||!Object.hasOwn(hikeKinds,r.kind)||!S.some(s=>s.slug===r.stage)||!/^[a-zA-Z0-9-]{8,80}$/.test(r.id||'')||!Array.isArray(r.a)||r.a.length!==2||!r.a.every(Number.isFinite)||Math.abs(r.a[0])>180||Math.abs(r.a[1])>90||typeof r.date!=='string'||!Number.isFinite(Date.parse(r.date)))return null
 const s=S.find(x=>x.slug===r.stage)
 return {id:r.id,kind:r.kind,stage:s.slug,sat_id:s.sat_id||'',a:r.a.map(v=>+v.toFixed(5)),date:new Date(r.date).toISOString().slice(0,10),name:hikeText(r.name,80),profile:hikeURL(hikeText(r.profile,500)),comment:hikeText(r.comment,500),lang:/^[a-z]{2,3}(-[A-Za-z0-9]+)?$/.test(r.lang||'')?r.lang:'und',osm:/^(node|way|relation)\/[1-9]\d*$/.test(r.osm||'')?r.osm:'',qid:/^Q[1-9]\d*$/.test(r.qid||'')?r.qid:'',placeSat:/^sat:[a-z]+:[a-z0-9]+$/i.test(r.placeSat||'')?r.placeSat:'',location:r.location==='gps'?'gps':'map'}
}
function hikeParse(d){
 let rows=Array.isArray(d)?d:d?.type==='FeatureCollection'&&Array.isArray(d.features)?d.features.map(f=>({...f?.properties,a:f?.geometry?.type==='Point'?f.geometry.coordinates:null})):[]
 return [...new Map(rows.slice(0,hikeMax).map(hikeValid).filter(Boolean).map(r=>[r.id,r])).values()]
}
try{hikeLocal=hikeParse(JSON.parse(localStorage.getItem(hikeKey)||'[]'))}catch{hikeError='Local storage unavailable'}
if(params.has('hikeData'))try{let raw=params.get('hikeData');if(raw.length>16000)throw Error();hikeIncoming=hikeParse(JSON.parse(raw));if(!hikeIncoming.length)throw Error()}catch{hikeError='Invalid shared hike data'}
function hikeAll(){return [...new Map([...hikeIncoming,...hikeLocal].map(r=>[r.id,r])).values()].sort((a,b)=>b.date.localeCompare(a.date))}
function hikeSave(rows){
 try{localStorage.setItem(hikeKey,JSON.stringify(rows));hikeLocal=rows;return true}catch{alert(T('Could not save in this browser. Export your data before leaving.','Kunde inte spara i webbläsaren. Exportera dina data innan du lämnar sidan.'));hikeLocal=rows;return false}
}
function hikeStatus(){return hikeAll().length+' '+T('hike entries','vandrarbidrag')}
function hikeLabel(k){let v=hikeKinds[k];return v[0]+' '+T(v[1],v[2])}
function toggleHike(){hikeOn=!hikeOn;redrawHike();layerUI();url();if(hikeOn)openHike();else if(mode==='hike')closePane();else if(mode==='layers')layerList()}
function hikeContext(){
 let a=pos(),osmId='',qid='',placeSat=''
 if(mode==='segment'&&activeWay){let x=segmentMap.get(activeWay);if(x)a=x.a;osmId='way/'+activeWay;qid=wayTags[activeWay]?.wikidata}
 if(mode==='access'){let p=accessPlaces[activePlace];if(p){a=p.a;osmId=p.osm;qid=p.t?.wikidata}}
 if(mode==='detail'){let p=nearby.find(p=>p.id===selected)||P.find(p=>p.id===selected)||O.find(p=>p.id===selected);if(p){a=p.a;osmId=p.osm||'';qid=p.wikidata||p.q||'';placeSat=p.id||''}}
 return {a,osm:osmId,qid,placeSat}
}
function hikePanelMode(){if(playing)toggle();hikeOn=true;mode='hike';panel.hidden=false;selected='';wikiSelected='';grillSelected='';mapiSelected='';markWay();redrawHike();layerUI();url()}
function openHike(){
 hikePanelMode();hikeDraft=null
 let all=hikeAll(),here=all.filter(r=>r.stage===stage.slug),done=new Set(hikeLocal.filter(r=>r.kind==='completed').map(r=>r.stage))
 let incoming=hikeIncoming.filter(r=>!hikeLocal.some(x=>x.id===r.id))
 box('👣 Share Your Hike', '<p class="fine">'+T('POC · self-reported, not official SAT reports. No automatic location sharing or central sync.','POC · egna observationer, inte officiella SAT-rapporter. Ingen automatisk positionsdelning eller central synk.')+'</p>'+
 '<h3>'+esc(stage.title)+'</h3><div class="row hikeActions">'+Object.keys(hikeKinds).map(k=>btn("newHike('"+k+"')",esc(hikeLabel(k)))).join('')+'</div>'+
 '<p>'+T('Saved completed stages (all imported profiles)','Sparade genomförda etapper (alla importerade profiler)')+': '+done.size+' / '+S.length+'</p>'+
 (hikeError?'<p role="status">'+esc(hikeError)+'</p>':'')+
 (incoming.length?'<p>'+incoming.length+' '+T('shared entries (not saved yet)','delade bidrag (inte sparade ännu)')+'</p>'+btn('hikeImportIncoming()',T('Import shared entries','Importera delade bidrag'),'primary'):'')+
 '<h3>'+T('Entries on this stage','Bidrag på etappen')+' ('+here.length+')</h3>'+(here.length?here.map(hikeCard).join(''):'<p class="fine">'+T('No entries yet','Inga bidrag ännu')+'</p>')+
 '<details><summary>'+T('Other stages','Andra etapper')+' ('+(all.length-here.length)+')</summary>'+all.filter(r=>r.stage!==stage.slug).map(hikeCard).join('')+'</details>'+
 '<h3>'+T('Exchange with the test group','Dela med testgruppen')+'</h3><div class="row hikeActions">'+btn('hikeExport()',T('Export saved GeoJSON','Exportera sparad GeoJSON'))+btn("document.getElementById('hikeFile').click()",T('Import GeoJSON','Importera GeoJSON'))+'</div><input hidden type="file" id="hikeFile" accept=".geojson,.json,application/json,application/geo+json" onchange="hikeReadFile(this)"><p class="fine">'+T('A shared link or file contains the selected names, comments, coordinates and dates. Anyone receiving it can forward it.','En delad länk eller fil innehåller namn, kommentarer, koordinater och datum. Den som får den kan vidarebefordra den.')+'</p><p>'+link('https://github.com/salgo60/Stockholm_Archipelago_Trail/issues/151','Share Your Hike #151')+' · '+link('https://github.com/salgo60/Naturreservat-Sverige/issues/225','Doravia #225')+'</p>')
}
function newHike(kind){
 if(!Object.hasOwn(hikeKinds,kind))return
 const context=hikeContext();hikePanelMode();hikeDraft={kind,stage:stage.slug,...context}
 let last={};try{last=JSON.parse(localStorage.getItem(hikeKey+'-profile')||'{}')}catch{}
 box(esc(hikeLabel(kind)),'<p>'+esc(stage.title)+' · '+T('Selected route or object position','Vald position på leden eller objektet')+': '+context.a[1].toFixed(5)+', '+context.a[0].toFixed(5)+'</p><form id="hikeForm" onsubmit="saveHike(event)">'+
 '<label>'+T('Display name (optional)','Visningsnamn (valfritt)')+'<input name="name" maxlength="80" value="'+esc(last.name||'')+'"></label>'+
 '<label>'+T('Doravia or other profile URL (optional)','Doravia eller annan profillänk (valfri)')+'<input name="profile" type="url" maxlength="500" placeholder="https://" value="'+esc(last.profile||'')+'"></label>'+
 '<label>'+T('Observation date','Datum för observation')+'<input name="date" type="date" required value="'+new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)+'"></label>'+
 '<label>'+T('Comment','Kommentar')+'<textarea name="comment" rows="4" maxlength="500" '+(['tip','warning'].includes(kind)?'required':'')+'></textarea></label>'+
 '<label>'+T('Comment language','Kommentarens språk')+'<select name="lang">'+['sv','en','de','fr','fi','no','nl','zh','und'].map(k=>'<option '+(lang===k?'selected':'')+' value="'+k+'">'+k+'</option>').join('')+'</select></label>'+
 (gpsFix&&kind!=='completed'?'<label><input name="gps" type="checkbox"> '+T('Use last GPS fix instead (explicit choice)','Använd senaste GPS-position i stället (aktivt val)')+'</label>':'')+
 '<p class="fine">'+T('Self-reported. Saved on this device until you explicitly share.','Egen uppgift. Sparas på denna enhet tills du aktivt delar.')+'</p><button class="primary" type="submit">'+T('Save','Spara')+'</button> '+btn('openHike()',T('Cancel','Avbryt')).replace('<button','<button type="button"')+'</form>')
}
function saveHike(ev){
 ev.preventDefault();if(!hikeDraft)return
 const f=new FormData(ev.target),gps=f.has('gps')&&gpsFix&&hikeDraft.stage===stage.slug
 let profile=String(f.get('profile')||'').trim();if(profile&&!hikeURL(profile)){alert(T('Use a valid HTTPS profile URL','Använd en giltig HTTPS-profillänk'));return}
 let row=hikeValid({...hikeDraft,id:crypto.randomUUID(),date:f.get('date'),name:f.get('name'),profile,comment:f.get('comment'),lang:f.get('lang'),a:gps?gpsFix.a:hikeDraft.a,location:gps?'gps':'map',...(gps?{osm:'',qid:'',placeSat:''}:{})})
 if(!row)return
 if(hikeLocal.length>=hikeMax){alert(T('Entry limit reached; export and remove old entries.','Gränsen nådd; exportera och ta bort gamla bidrag.'));return}
 try{localStorage.setItem(hikeKey+'-profile',JSON.stringify({name:row.name,profile:row.profile}))}catch{};hikeSave([row,...hikeLocal]);openHike()
}
function hikeCard(r){
 let s=S.find(x=>x.slug===r.stage),local=hikeLocal.some(x=>x.id===r.id)
 let who=r.name||T('Anonymous hiker','Anonym vandrare')
 let actions=btn("focusHike('"+r.id+"')",T('Show on map','Visa på kartan'))+' '+btn("shareHike('"+r.id+"')",T('Share link','Dela länk'))
 if(local)actions+=' '+btn("removeHike('"+r.id+"')",T('Remove locally','Ta bort lokalt'))
 let translation=r.comment?'<p>'+btn("translateHike('"+r.id+"')",T('Translate comment','Översätt kommentar'))+'</p>':''
 return '<article class="hikeCard" style="border-color:'+hikeKinds[r.kind][3]+'"><b>'+esc(hikeLabel(r.kind))+'</b> · '+esc(s.title)+'<p class="fine">'+(r.profile?link(r.profile,who):esc(who))+' · '+r.date.slice(0,10)+' · '+esc(r.lang)+' · '+T('Unverified','Ej verifierad')+'</p>'+(r.comment?'<p class="hikeComment">'+esc(r.comment)+'</p>':'')+translation+(r.osm?link(osm+r.osm,'OSM')+' ':'')+(r.qid?link(wd+r.qid,'Wikidata')+' ':'')+(r.placeSat?link(sat(r.placeSat),'SAT')+' ':'')+'<div class="row hikeActions">'+actions+'</div></article>'
}
function translateHike(id){
 let r=hikeAll().find(x=>x.id===id);if(!r?.comment)return
 if(!confirm(T('Send the comment text (only) to Google Translate?','Skicka endast kommentarstexten till Google Translate?')))return
 let p=new URLSearchParams({sl:r.lang==='und'?'auto':r.lang,tl:lang==='no'?'no':lang,text:r.comment,op:'translate'})
 window.open('https://translate.google.com/?'+p,'_blank','noopener,noreferrer')
}
function focusHike(id){
 let r=hikeAll().find(x=>x.id===id);if(!r)return
 let s=S.find(x=>x.slug===r.stage);if(stage!==s)go(s.order-1)
 let j=track.reduce((k,v,i)=>dist(v,r.a)<dist(track[k],r.a)?i:k,0);if(total)seek(len[j]/total)
 if(map)map.easeTo({center:r.a,zoom:16,duration:500});openHikeEntry(id)
}
function openHikeEntry(id){let r=hikeAll().find(x=>x.id===id);if(!r)return;hikePanelMode();box(esc(hikeLabel(r.kind)),btn('openHike()','← Share Your Hike')+(hikeIncoming.some(x=>x.id===id)&&!hikeLocal.some(x=>x.id===id)?btn('hikeImportIncoming()',T('Import shared entries','Importera delade bidrag'),'primary'):'')+hikeCard(r))}
function removeHike(id){if(!confirm(T('Remove this saved entry from this device?','Ta bort detta sparade bidrag från enheten?')))return;hikeIncoming=hikeIncoming.filter(r=>r.id!==id);hikeSave(hikeLocal.filter(r=>r.id!==id));openHike()}
async function shareHike(id){
 let r=hikeAll().find(x=>x.id===id);if(!r)return
 if(!confirm(T('Share this entry including its date, coordinates, name, profile and comment? Anyone with the link can read and forward it.','Dela bidraget inklusive datum, koordinater, namn, profil och kommentar? Alla med länken kan läsa och skicka vidare.')))return
 let u=new URL(location.href),p=new URLSearchParams(u.hash.slice(1));p.set('stage',r.stage);p.set('hike','1');p.set('hikeData',JSON.stringify([r]));p.delete('way');p.delete('place');p.delete('poi');p.delete('m');u.hash=p.toString()
 try{await navigator.clipboard.writeText(u.href);alert(T('Share link copied','Delningslänk kopierad'))}catch{prompt(T('Copy share link','Kopiera delningslänk'),u.href)}
}
function hikeGeoJSON(rows){return {type:'FeatureCollection',features:rows.map(({a,...properties})=>({type:'Feature',id:properties.id,properties,geometry:{type:'Point',coordinates:a}}))}}
function hikeExport(){if(!hikeLocal.length){alert(T('No saved entries','Inga sparade bidrag'));return}if(!confirm(T('Export all saved entries, including personal details and locations?','Exportera alla sparade bidrag inklusive personuppgifter och platser?')))return;let u=URL.createObjectURL(new Blob([JSON.stringify(hikeGeoJSON(hikeLocal),null,2)],{type:'application/geo+json'})),a=document.createElement('a');a.href=u;a.download='sat-share-your-hike.geojson';a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)}
function hikeImportIncoming(){let merged=[...new Map([...hikeIncoming,...hikeLocal].map(r=>[r.id,r])).values()];if(merged.length>hikeMax){alert(T('Too many entries','För många bidrag'));return}if(hikeSave(merged))hikeIncoming=[];openHike()}
async function hikeReadFile(input){
 let f=input.files[0];if(!f)return
 try{if(f.size>1000000)throw Error();let rows=hikeParse(JSON.parse(await f.text()));if(!rows.length)throw Error();hikeIncoming=[...new Map([...hikeIncoming,...rows].map(r=>[r.id,r])).values()].slice(0,hikeMax);openHike()}catch{alert(T('Invalid or oversized GeoJSON file','Ogiltig eller för stor GeoJSON-fil'))}
}
function hikePoints(){return hikeOn?hikeAll():[]}
function redrawHike(){
 if(flying&&!base)draw()
 if(!map?.getSource('cursor'))return
 let data=hikeGeoJSON(hikePoints()),id='hike-community'
 if(map.getSource(id))map.getSource(id).setData(data);else map.addSource(id,{type:'geojson',data})
 if(!map.getLayer(id))map.addLayer({id,type:'circle',source:id,paint:{'circle-radius':10,'circle-color':['match',['get','kind'],'warning','#ff7967','tip','#f8d45c','completed','#68db99','#64b5f6'],'circle-stroke-width':2,'circle-stroke-color':'white'}})
}
function hikeHit(ev){return hikeOn&&map?.getLayer('hike-community')&&map.queryRenderedFeatures(ev.point,{layers:['hike-community']})[0]}
function canvasHike(g,xy){for(let r of hikePoints()){let [x,y]=xy(r.a);if(x<0||y<0||x>innerWidth||y>innerHeight)continue;g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.fillStyle=hikeKinds[r.kind][3];g.fill();g.strokeStyle='white';g.lineWidth=2;g.stroke();canvasHits.push({x,y,cb:()=>openHikeEntry(r.id)})}}
