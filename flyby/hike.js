// Share Your Hike: local-first, explicit exchange. No upload or background GPS.
/* Each record is a self-reported observation, not an official SAT report. */
const hikeKinds={checkin:['📍','Check in','Checka in','#64b5f6'],completed:['✓','Completed stage','Genomförd etapp','#68db99'],tip:['💡','Tip','Tips','#f8d45c'],warning:['⚠','Warning','Varning','#ff7967']}
const hikeCampTypes={hammock:['🌳','Hammock','Hängmatta','#42d3c8'],tent:['⛺','Tent','Tält','#ba9bff']}
// Stable language-independent topic IDs; POI categories can supply matching topics.
const hikeTopics={water:['💧','Water','Vatten'],swimming:['🏖️','Swimming spots','Badplatser'],toilet:['🚻','Toilet','Toalett'],restaurant:['🍴','Restaurant / café','Restaurang / café'],groceries:['🛒','Groceries','Handla mat'],lodging:['🛏','Accommodation','Boende'],tent:hikeCampTypes.tent,hammock:hikeCampTypes.hammock,cycling:['🚲','Cycling','Cykel'],running:['🏃','Running','Jogga'],dog:['🐕','Dog','Hund']}
const hikeCampFilters=['all','camp','hammock','tent']
const hikeCampColors={hammock:'#42d3c8',tent:'#ba9bff',both:'#f5a65b'}
// The legacy key is shared by v1.7.2–1.7.5. v1.7.2 drops fields it does not know on save.
// Isolate the durable store from old cached tabs; never change this key for a FlyBy release.
const hikeKey='sat-flyby-hike-v1',hikeStoreKey='sat-flyby-hike-store',hikeSchema=2,hikeMax=250
let hikeOn=params.get('hike')==='1'||params.has('hikeData'),hikeLocal=[],hikeIncoming=[],hikeError='',hikeStorageDetail='',hikePendingSave=null,hikeDraft=null,hikeOwn=new Set(),hikePOIs=[],hikePOIChoice='',hikeFilter=hikeCampFilters.includes(params.get('hikeFilter'))?params.get('hikeFilter'):'all'
let hikeBaseline=[],hikeOverlay=[],hikeDb=null,hikeDbStatus='pending',hikeDbReason='',hikeSaving=false,hikeDbRevision=0
let hikeLatestStage='all',hikeLatestTopic=hikeFilter,hikeLatestKind='all',hikePicking=false,hikePickEvent=null,hikePreview=null,hikeFocusTarget=null
function hikeTopicIDs(v){return Array.isArray(v)?Object.keys(hikeTopics).filter(k=>v.includes(k)):[]}
function hikePOITopics(c){
 const v=String(c||'').toLowerCase().trim()
 if(/^(water|dricksvatten|drinking_water)$/.test(v))return ['water']
 if(/^(beach|badplats|badplatser|swimming_area|bathing_place|swimming spot|swimming spots|badställe|bathing_site)$/.test(v))return ['swimming']
 if(/^(toilet|toilets|toalett|wc)$/.test(v))return ['toilet']
 if(/^(restaurant|restaurang|restaurang \/ café|café|cafe|matställe|food|kafé|äta|äta & dricka|mat och dryck|mat & dryck|food and drink)$/.test(v))return ['restaurant']
 if(/^(shop|groceries|grocery|grocery store|handla mat|matbutik|livsmedel|livsmedelsbutik|lanthandel|supermarket|convenience|greengrocer|bakery|bageri|butcher|fishmonger|seafood|deli)$/.test(v))return ['groceries']
 if(/^(lodging|boende|accommodation|hotel|hostel|vandrarhem)$/.test(v))return ['lodging']
 if(/^(camp_site|camping|tältplats|tält)$/.test(v))return ['tent']
 return []
}
function hikeTopicLabel(k){const c=hikeTopics[k];return c?c[0]+' '+T(c[1],c[2]):k==='camp'?hikeCampLabel(k):T('All categories','Alla kategorier')}
function hikeRecordTopics(r){
 const p=poiCatalogGet(r.placeSat)||poiCatalogGet('osm:'+String(r.osm||'').replace('/',':'))||null
 return hikeTopicIDs([...(r.topics||[]),...hikeCamping(r.camping),...hikePOITopics(p?.c||r.poiCategory)])
}
function hikeLatestMatch(r,stageFilter=hikeLatestStage,topic=hikeLatestTopic,kind=hikeLatestKind){
 const tags=hikeRecordTopics(r)
 return (stageFilter==='all'||r.stage===stageFilter)&&(kind==='all'||r.kind===kind)&&(topic==='all'||(topic==='camp'?tags.some(k=>k==='tent'||k==='hammock'):tags.includes(topic)))
}
try{let own=JSON.parse(localStorage.getItem(hikeKey+'-own')||'[]');if(Array.isArray(own))hikeOwn=new Set(own.filter(v=>typeof v==='string'))}catch{}
function hikeText(v,n){return typeof v==='string'?v.trim().slice(0,n):''}
function hikeURL(v){try{let u=new URL(v);return u.protocol==='https:'&& !u.username&&!u.password?u.href:''}catch{return ''}}
function hikeOSM(v){let m=typeof v==='string'&&v.match(/^(node|way|relation)[:/]([1-9]\d*)$/);return m?m[1]+'/'+m[2]:''}
function hikeQID(v){return typeof v==='string'&&/^Q[1-9]\d*$/.test(v)?v:''}
function hikeSAT(v){return typeof v==='string'&&/^sat:(?:poi|pier):[a-z0-9]+$/i.test(v)?v:''}
function hikeRating(v){return (typeof v==='number'||typeof v==='string'&&/^[1-5]$/.test(v))&&Number.isInteger(+v)&&+v>=1&&+v<=5?+v:null}
function hikeCreated(v){return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(v)&&Number.isFinite(Date.parse(v))?new Date(v).toISOString():''}
function hikeCamping(v){return Array.isArray(v)?Object.keys(hikeCampTypes).filter(k=>v.includes(k)):[]}
function hikeValid(r){
 if(!r||!Object.hasOwn(hikeKinds,r.kind)||!S.some(s=>s.slug===r.stage)||!/^[a-zA-Z0-9-]{8,80}$/.test(r.id||'')||!Array.isArray(r.a)||r.a.length!==2||!r.a.every(Number.isFinite)||Math.abs(r.a[0])>180||Math.abs(r.a[1])>90||typeof r.date!=='string'||!Number.isFinite(Date.parse(r.date)))return null
 const s=S.find(x=>x.slug===r.stage)
 return {id:r.id,kind:r.kind,stage:s.slug,sat_id:s.sat_id||'',a:r.a.map(v=>+v.toFixed(5)),date:new Date(r.date).toISOString().slice(0,10),createdAt:hikeCreated(r.createdAt),name:hikeText(r.name,80),profile:hikeURL(hikeText(r.profile,500)),comment:hikeText(r.comment,500),lang:/^[a-z]{2,3}(-[A-Za-z0-9]+)?$/.test(r.lang||'')?r.lang:'und',osm:hikeOSM(r.osm),qid:hikeQID(r.qid),placeSat:hikeSAT(r.placeSat),placeName:hikeText(r.placeName,120),poiName:hikeText(r.poiName,120),poiCategory:hikeText(r.poiCategory,80),rating:hikeRating(r.rating),ratingUpdatedAt:r.rating===null||hikeRating(r.rating)!==null?hikeCreated(r.ratingUpdatedAt):'',camping:hikeCamping([...(Array.isArray(r.camping)?r.camping:[]),...hikeTopicIDs(r.topics)]),topics:hikeTopicIDs(r.topics),location:['gps','poi','free'].includes(r.location)?r.location:'map'}
}
function hikeParse(d){
 let rows=Array.isArray(d)?d:d?.type==='FeatureCollection'&&Array.isArray(d.features)?d.features.map(f=>({...f?.properties,a:f?.geometry?.type==='Point'?f.geometry.coordinates:null})):[]
 return hikeMergeRows([],rows.slice(0,hikeMax).map(hikeValid).filter(Boolean))
}
// Missing/null in old links is not evidence that a rating was deliberately removed.
// Only a dated rating change can replace a newer dated rating (including an explicit clear).
function hikeMergeRating(old,next){
 if(!old)return next
 const oldTime=old.ratingUpdatedAt||'',newTime=next.ratingUpdatedAt||''
 if((oldTime&&(!newTime||newTime<=oldTime))||(!newTime&&old.rating!==null&&old.rating!==undefined))
  return {...next,rating:old.rating,ratingUpdatedAt:oldTime}
 return next
}
function hikeMergeRows(old,updates){
 const byId=new Map(old.map(r=>[r.id,r]))
 for(const row of updates)byId.set(row.id,hikeMergeRating(byId.get(row.id),row))
 return [...byId.values()]
}
// Read without rewriting. A malformed individual entry must not prevent editing a
// different, valid entry. Unsupported/malformed whole stores remain untouched.
function hikeStorageSnapshot(){
 const raw=localStorage.getItem(hikeStoreKey)
 if(raw!==null){
  const data=JSON.parse(raw)
  if(data?.schema!==hikeSchema||!Array.isArray(data.entries))throw Error('Unsupported hike storage schema')
  return data
 }
 const old=localStorage.getItem(hikeKey),entries=old===null?[]:JSON.parse(old)
 if(!Array.isArray(entries))throw Error('Invalid legacy hike storage')
 return {schema:hikeSchema,entries}
}
function hikeStoredRows(entries){return hikeMergeRows([],entries.map(hikeValid).filter(Boolean))}
function hikeApplyOverlay(base,ops){
 const rows=new Map(base.map(r=>[r.id,r]))
 for(const op of ops){
  if(op.removed)rows.delete(op.id)
  else{const r=hikeValid(op.entry);if(r&&r.id===op.id)rows.set(r.id,hikeMergeRating(rows.get(r.id),r))}
 }
 return [...rows.values()]
}
function hikeReadBaseline(){
 try{hikeBaseline=hikeStoredRows(hikeStorageSnapshot().entries);return true}
 catch(err){console.warn('SAT FlyBy hike read:',err?.name||'Error');return false}
}
function hikeReadLatest(){hikeReadBaseline();return hikeApplyOverlay(hikeBaseline,hikeOverlay)}
function hikeRefreshLocal(){
 const readable=hikeReadBaseline()
 hikeLocal=hikeApplyOverlay(hikeBaseline,hikeOverlay)
 if(readable||hikeOverlay.length){if(!hikePendingSave){hikeError='';hikeStorageDetail=''};return true}
 if(!hikePendingSave)hikeError=T('Saved entries could not be read.','Sparade bidrag kunde inte läsas.')
 return false
}
// New writes go to IndexedDB, one durable record per ID. Earlier localStorage
// data remains readable and untouched; an overlay (including deletion markers)
// prevents old cached FlyBy tabs from reverting a saved rating.
function hikeOpenDatabase(){
 return new Promise((resolve,reject)=>{
  let request,done=false
  const finish=(error,db)=>{if(done){db?.close();return}done=true;clearTimeout(timer);if(error)reject(error);else resolve(db)}
  const timer=setTimeout(()=>finish(new Error('IndexedDB open timeout')),4000)
  try{
   request=indexedDB.open('sat-flyby-hike-durable-v1',1)
   request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('entries'))db.createObjectStore('entries',{keyPath:'id'})}
   request.onsuccess=()=>finish(null,request.result)
   request.onerror=()=>finish(request.error||new Error('IndexedDB open failed'))
   request.onblocked=()=>finish(new Error('IndexedDB upgrade blocked'))
  }catch(err){finish(err)}
 })
}
function hikeReadDatabase(db){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('entries','readonly'),req=tx.objectStore('entries').getAll()
  tx.oncomplete=()=>resolve(req.result||[])
  tx.onabort=()=>reject(tx.error||req.error||new Error('IndexedDB read aborted'))
  tx.onerror=()=>reject(tx.error||req.error||new Error('IndexedDB read failed'))
 })
}
function hikeRefreshVisible(){
 if(!flying||hikeSaving)return
 redrawHike();if(typeof layerUI==='function')layerUI()
 if(mode==='hikeLatest')openHikeLatest()
 else if(mode==='hike'&&!$('#hikeForm')){
  const list=$('[data-hike-save-notice]');if(list)openHike()
 }else if(['detail','segment','access'].includes(mode)){
  const section=$('.hikeRelated');if(section)section.outerHTML=hikeRelatedPanel()
 }
}
hikeRefreshLocal()
const hikeDbReady=hikeOpenDatabase().then(async db=>{
 try{
  hikeOverlay=await hikeReadDatabase(db);hikeDb=db;hikeDbStatus='ready';hikeDbReason=''
  db.onversionchange=()=>{db.close();hikeDb=null;hikeDbStatus='unavailable';hikeDbReason='VersionChange'}
  hikeRefreshLocal();try{hikeRefreshVisible()}catch{};return db
 }catch(err){db.close();hikeDb=null;hikeDbStatus='unavailable';hikeDbReason=hikeErrorInfo(err);return null}
},err=>{hikeDbStatus='unavailable';hikeDbReason=err?.name||'Error';return null})
async function hikeReloadDatabase(){
 if(!hikeDb||hikeSaving)return
 const revision=hikeDbRevision
 try{const ops=await hikeReadDatabase(hikeDb);if(revision===hikeDbRevision&&!hikeSaving){hikeOverlay=ops;hikeRefreshLocal();hikeRefreshVisible()}}catch{}
}
let hikeChannel=null
try{hikeChannel=new BroadcastChannel('sat-flyby-hike-updates');hikeChannel.onmessage=()=>hikeReloadDatabase()}catch{}
addEventListener('focus',hikeReloadDatabase)
if(params.has('hikeData'))try{let raw=params.get('hikeData');if(raw.length>16000)throw Error();hikeIncoming=hikeParse(JSON.parse(raw));if(!hikeIncoming.length)throw Error()}catch{hikeError='Invalid shared hike data'}
function hikePendingEntries(){
 return hikeIncoming.filter(r=>{let old=hikeLocal.find(x=>x.id===r.id);return !old||JSON.stringify(old)!==JSON.stringify(hikeMergeRating(old,r))})
}
function hikeAll(){return [...new Map([...hikeIncoming,...hikeLocal].map(r=>[r.id,r])).values()].sort((a,b)=>hikeActivityDate(b).localeCompare(hikeActivityDate(a)))}
function hikeActivityDate(r){return [r.createdAt||r.date,r.ratingUpdatedAt||''].sort().pop()}
// Compatibility fallback only when IndexedDB is not available. Never rewrite a
// legacy entry for a different ID, or mask an existing durable overlay.
function hikeSaveLegacy(normalized,removed){
  const snapshot=hikeStorageSnapshot(),fresh=hikeStoredRows(snapshot.entries)
  const rows=hikeMergeRows(fresh,normalized).filter(r=>!removed.includes(r.id))
  if(rows.length>hikeMax&&rows.length>fresh.length)throw new RangeError('Entry limit')
  const next=new Map(rows.map(r=>[r.id,r])),affected=new Set([...normalized.map(r=>r.id),...removed]),seen=new Set(),entries=[]
  for(const raw of snapshot.entries){
   const id=raw?.id
   if(!affected.has(id)){entries.push(raw);continue}
   if(seen.has(id)||!hikeValid(raw))throw Error('Ambiguous or invalid affected ID')
   seen.add(id)
   if(next.has(id))entries.push({...raw,...next.get(id)})
  }
  for(const r of normalized)if(!seen.has(r.id)&&next.has(r.id)){entries.push(next.get(r.id));seen.add(r.id)}
  localStorage.setItem(hikeStoreKey,JSON.stringify({...snapshot,schema:hikeSchema,entries}))
  hikeBaseline=hikeStoredRows(entries);hikeLocal=hikeApplyOverlay(hikeBaseline,hikeOverlay);return true

}
function hikeSaveDatabase(db,normalized,removed){
 return new Promise((resolve,reject)=>{
  let error=null,newOps=[]
  const tx=db.transaction('entries','readwrite'),store=tx.objectStore('entries'),req=store.getAll()
  tx.oncomplete=()=>resolve(newOps)
  tx.onabort=()=>reject(error||tx.error||req.error||new Error('IndexedDB write aborted'))
  tx.onerror=()=>reject(error||tx.error||req.error||new Error('IndexedDB write failed'))
  req.onsuccess=()=>{
   try{
    // Re-read both stores at transaction time: two tabs cannot overwrite an
    // unrelated entry or a newer rating with an older in-memory copy.
    hikeReadBaseline()
    const previous=req.result||[],fresh=hikeApplyOverlay(hikeBaseline,previous),rows=hikeMergeRows(fresh,normalized).filter(r=>!removed.includes(r.id))
    if(rows.length>hikeMax&&rows.length>fresh.length)throw new RangeError('Entry limit')
    const next=new Map(rows.map(r=>[r.id,r])),ops=new Map(previous.map(op=>[op.id,op]))
    // Copy any still-unmigrated valid legacy records without changing localStorage.
    for(const entry of fresh)if(!ops.has(entry.id)&&!removed.includes(entry.id)){const op={id:entry.id,entry,removed:false};store.put(op);ops.set(op.id,op)}
    for(const record of normalized){
     const entry=next.get(record.id);if(!entry)continue
     const op={id:entry.id,entry,removed:false}
     store.put(op);ops.set(op.id,op)
    }
    for(const id of removed){const op={id,removed:true};store.put(op);ops.set(id,op)}
    newOps=[...ops.values()]
   }catch(err){error=err;try{tx.abort()}catch{reject(err)}}
  }
 })
}
async function hikeSave(updates,removed=[]){
 if(hikeSaving)return false
 hikeSaving=true;hikeDbRevision++;hikeStorageDetail=''
 const formButton=$('#hikeForm button[type=submit]');if(formButton)formButton.disabled=true
 let reason=''
 try{
  const normalized=updates.map(hikeValid)
  if(normalized.some(r=>!r))throw new Error('Invalid update')
  await hikeDbReady
  if(hikeDb){
   try{
    hikeOverlay=await hikeSaveDatabase(hikeDb,normalized,removed)
    hikeLocal=hikeApplyOverlay(hikeBaseline,hikeOverlay);hikeError='';hikeStorageDetail=''
    try{hikeChannel?.postMessage('changed')}catch{}
    return true
   }catch(err){if(err?.name==='RangeError')throw err;reason='IndexedDB: '+hikeErrorInfo(err)}
  }else reason='IndexedDB: '+(hikeDbReason||'Unavailable')
  // Writing only localStorage after a durable overlay exists would falsely
  // report success while a more recent overlay continues to win on reload.
  if(hikeOverlay.length||hikeDbStatus==='ready')throw new Error('Durable store unavailable')
  try{hikeSaveLegacy(normalized,removed);hikeError='';hikeStorageDetail='';return true}
  catch(err){reason+=(reason?' · ':'')+'localStorage: '+hikeErrorInfo(err);throw err}
 }catch(err){
  hikeStorageDetail=reason||hikeErrorInfo(err)
  console.warn('SAT FlyBy hike save:',hikeStorageDetail)
  hikeError=err?.name==='RangeError'?T('Entry limit reached. Export and remove old entries.','Gränsen nådd. Exportera och ta bort gamla bidrag.'):T('Not saved. Try again.','Inte sparat. Försök igen.')
  hikeShowSaveNotice();return false
 }finally{hikeSaving=false;if(formButton?.isConnected)formButton.disabled=false}
}
function hikeErrorInfo(err){return (err?.name||'Error')+(err?.message?': '+String(err.message).slice(0,160):'')}
function hikeSaveNotice(inForm=false){
 if(!hikeError&&!hikePendingSave)return ''
 const r=hikePendingSave?.row
 return '<div class="hikeSaveNotice" role="status"><b>'+esc(hikeError||T('Not saved. Try again.','Inte sparat. Försök igen.'))+'</b>'+
 (r?'<p>'+esc(T('Your unsaved entry is still in this tab.','Ditt osparade bidrag finns kvar i den här fliken.'))+(r.rating?' · '+('★'.repeat(r.rating))+' '+r.rating+'/5':'')+'</p><div class="row">'+
 (!inForm?'<button type="button" class="primary" onclick="hikeRetryPending()">'+esc(T('Try again','Försök igen'))+'</button>':'')+
 '<button type="button" onclick="hikeDownloadPending()">'+esc(T('Download unsaved entry','Spara kopia av bidraget'))+'</button>'+(!inForm?'<button type="button" onclick="hikeDiscardPending()">'+esc(T('Discard draft','Kasta utkast'))+'</button>':'')+'</div>':'')+(hikeStorageDetail?'<details class="fine"><summary>'+esc(T('Technical details','Teknisk information'))+'</summary>'+esc(hikeStorageDetail)+'</details>':'')+'</div>'
}
function hikeShowSaveNotice(){
 const el=$('[data-hike-save-notice]')
 if(el)el.innerHTML=hikeSaveNotice(!!$('#hikeForm'))
 else if($('#toast')){const t=$('#toast');t.textContent=hikeError;setTimeout(()=>{if(t.textContent===hikeError)t.textContent=''},4000)}
}
function hikeDiscardPending(){if(!hikePendingSave||!confirm(T('Discard the unsaved draft?','Vill du kasta det osparade utkastet?')))return;hikePendingSave=null;hikeError='';hikeShowSaveNotice()}
function hikeDownloadPending(){
 const r=hikePendingSave?.row;if(!r)return
 const url=URL.createObjectURL(new Blob([JSON.stringify(hikeGeoJSON([r]),null,2)],{type:'application/geo+json'})),a=document.createElement('a')
 a.href=url;a.download='sat-hike-unsaved.geojson';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function hikeAfterSave(row,editing,returnPOI=''){
 if(hikePendingSave?.row.id===row.id)hikePendingSave=null
 if(!editing){hikeOwn.add(row.id);hikeRememberOwn();try{localStorage.setItem(hikeKey+'-profile',JSON.stringify({name:row.name,profile:row.profile}))}catch{}}
 if(!hikeCampMatch(row))hikeFilter='all'
 if(mode==='hikeLatest'){openHikeLatest();return}
 if(returnPOI&&hikeRecordKey(row)===returnPOI&&row.stage===stage.slug){hikeDraft=null;detail(returnPOI);return}
 if(row.location==='free')focusHike(row.id);else openHikeEntry(row.id)
}
async function hikeRetryPending(){
 const p=hikePendingSave;if(!p)return
 if(await hikeSave([p.row]))hikeAfterSave(p.row,p.editing,p.returnPOI)
}
// Explicitly removing an entry should also remove its legacy recovery copy.
function hikeRemoveLegacy(id){
 try{const raw=localStorage.getItem(hikeKey);if(raw!==null){const old=JSON.parse(raw);if(Array.isArray(old))localStorage.setItem(hikeKey,JSON.stringify(old.filter(r=>r?.id!==id)))}}catch{}
}
function hikeProfile(){try{let p=JSON.parse(localStorage.getItem(hikeKey+'-profile')||'{}');return {name:hikeText(p?.name,80),profile:hikeURL(p?.profile)}}catch{return {name:'',profile:''}}}
function hikeRememberOwn(){
 try{localStorage.setItem(hikeKey+'-own',JSON.stringify([...hikeOwn]))}catch{}
}
function hikeOwnership(r){
 return hikeOwn.has(r.id)?T('Created in this browser','Skapat i denna webbläsare'):hikeLocal.some(x=>x.id===r.id)?T('Saved local copy','Sparad lokal kopia'):T('Shared entry','Delat bidrag')
}
function hikeCampLabel(k){const c=hikeCampTypes[k];return c?c[0]+' '+T(c[1],c[2]):k==='camp'?T('Overnight tips','Övernattningstips'):T('All entries','Alla bidrag')}
function hikeCampMatch(r,filter=hikeFilter){
 const tags=hikeRecordTopics(r).filter(k=>k==='tent'||k==='hammock')
 return filter==='all'||(filter==='camp'?tags.length>0:tags.includes(filter))
}
function hikeVisible(){return hikeAll().filter(r=>hikeCampMatch(r))}
function hikeStatus(){return hikeVisible().length+' '+T('hike entries','vandrarbidrag')+(hikeFilter!=='all'?' · '+hikeCampLabel(hikeFilter):'')}
function hikeCampNote(){return T('Hikers’ observations, not a guarantee that overnight stays are permitted. Check local restrictions and respect nature and residents.','Vandrarnas observationer, ingen garanti för att övernattning är tillåten. Kontrollera lokala regler och visa hänsyn till natur och boende.')}
function hikeFilterPanel(){
 const rows=hikeAll()
 return '<div class="hikeCampFilters"><div class="row hikeActions">'+hikeCampFilters.map(k=>'<button type="button" class="hikeFilterBtn" aria-pressed="'+(k===hikeFilter)+'" onclick="changeHikeFilter(\''+k+'\')">'+esc(hikeCampLabel(k))+' ('+rows.filter(r=>hikeCampMatch(r,k)).length+')</button>').join('')+'</div>'+
 (hikeFilter!=='all'?'<p class="fine">'+esc(hikeCampNote())+'</p><div class="fine hikeCampLegend"><span style="color:'+hikeCampColors.hammock+'">●</span> '+esc(hikeCampLabel('hammock'))+' · <span style="color:'+hikeCampColors.tent+'">●</span> '+esc(hikeCampLabel('tent'))+' · <span style="color:'+hikeCampColors.both+'">●</span> '+T('Both','Båda')+' · <span style="color:#ff7967">●</span> '+T('Warning','Varning')+'</div>':'')+'</div>'
}
function changeHikeFilter(k){
 if(!hikeCampFilters.includes(k))return
 hikeFilter=k;hikeOn=true
 if(mode==='hikeLatest'||mode==='layers'){hikeLatestTopic=k;openHikeLatest()}else openHike()
}
function openHikeCamping(){hikeFilter='camp';hikeLatestStage='all';hikeLatestTopic='camp';hikeLatestKind='all';openHikeLatest()}
function openHikeLatestAll(){hikeFilter='all';hikeLatestStage='all';hikeLatestTopic='all';hikeLatestKind='all';openHikeLatest()}
function changeHikeLatest(){
 hikeLatestStage=$('#hikeLatestStage').value;hikeLatestTopic=$('#hikeLatestTopic').value;hikeLatestKind=$('#hikeLatestKind').value
 // Camping shortcuts can limit the map; the broader topic filters apply to this list only.
 hikeFilter=hikeCampFilters.includes(hikeLatestTopic)?hikeLatestTopic:'all'
 openHikeLatest()
}
function hikeLatestFilters(){
 const option=(id,label,current)=>'<option value="'+esc(id)+'" '+(id===current?'selected':'')+'>'+esc(label)+'</option>'
 return '<div class="hikeLatestFilters"><label>'+T('Stage','Etapp')+'<select id="hikeLatestStage" onchange="changeHikeLatest()">'+option('all',T('All stages','Alla etapper'),hikeLatestStage)+S.map(s=>option(s.slug,s.order+' · '+s.title,hikeLatestStage)).join('')+'</select></label>'+
 '<label>'+T('Category / activity','Kategori / aktivitet')+'<select id="hikeLatestTopic" onchange="changeHikeLatest()">'+['all','camp',...Object.keys(hikeTopics)].map(k=>option(k,hikeTopicLabel(k),hikeLatestTopic)).join('')+'</select></label>'+
 '<label>'+T('Entry type','Typ av bidrag')+'<select id="hikeLatestKind" onchange="changeHikeLatest()">'+option('all',T('All types','Alla typer'),hikeLatestKind)+Object.keys(hikeKinds).map(k=>option(k,hikeLabel(k),hikeLatestKind)).join('')+'</select></label>'+
 '<button type="button" onclick="openHikeLatestAll()">'+T('Clear filters','Rensa filter')+'</button></div>'
}
function hikeCampActions(){return '<div class="row hikeActions"><button type="button" onclick="newHike(\'tip\',\'hammock\')">'+esc(T('🌳 Add hammock tip','🌳 Tipsa om hängmatta'))+'</button><button type="button" onclick="newHike(\'tip\',\'tent\')">'+esc(T('⛺ Add tent tip','⛺ Tipsa om tältplats'))+'</button></div>'}
function hikeCampBadges(r){return hikeCamping(r.camping).map(k=>'<span class="hikeCampBadge" style="border-color:'+hikeCampTypes[k][3]+'">'+esc(hikeCampLabel(k))+'</span>').join('')}
function hikeMarkerColor(r){
 if(r.kind==='warning')return hikeKinds.warning[3]
 const tags=hikeRecordTopics(r).filter(k=>k==='tent'||k==='hammock')
 return tags.length===2?hikeCampColors.both:tags.length===1?hikeCampColors[tags[0]]:hikeKinds[r.kind][3]
}
function hikeLabel(k){let v=hikeKinds[k];return v[0]+' '+T(v[1],v[2])}
function toggleHike(){hikeOn=!hikeOn;redrawHike();layerUI();url();if(hikeOn)openHike();else if(mode==='hike'||mode==='hikeLatest')closePane();else if(mode==='layers')layerList()}
function hikePOI(p){
 if(!p||!Array.isArray(p.a)||p.a.length!==2||!p.a.every(Number.isFinite))return null
 const id=hikeSAT(p.id),matches=id?O.filter(o=>o.id===id):[]
 const unique=k=>{let v=[...new Set(matches.map(o=>o[k]).filter(Boolean))];return v.length===1?v[0]:''}
 const name=hikeText(nm(p),120)||id
 return {poiKey:p.id,placeSat:id,poiName:name,a:p.a.slice(),osm:hikeOSM(p.osm||(!p.conflict?unique('osm'):'')),qid:hikeQID(p.q||p.wikidata||(!p.conflict?unique('q'):'')),category:categoryLabel(p.c),poiCategory:p.c||'',topics:hikePOITopics(p.c),alt:p.en||p.n||''}
}
function hikeCandidates(slug,existing){
 const x=S.find(s=>s.slug===slug),byID=new Map;
 if(!x)return [];
 for(const p of POI_CATALOG.rows){
  if(p.s!==slug&&p.id!==existing)continue;
  const v=hikePOI(p);
  if(v&&(v.placeSat||v.osm||v.qid))byID.set(v.poiKey,v);
 }
 return [...byID.values()].sort((a,b)=>a.poiName.localeCompare(b.poiName,lang==='no'?'nb':lang));
}
function hikeRecordKey(r){return r.poiKey||r.placeSat||(r.osm?'osm:'+r.osm.replace('/',':'):'') }
function hikeContext(){
 let a=pos(),osmId='',qid='',placeSat='',poiName='',poiKey='',location='map'
 if(mode==='segment'&&activeWay){let x=segmentMap.get(activeWay);if(x)a=x.a;osmId='way/'+activeWay;qid=wayTags[activeWay]?.wikidata}
 if(mode==='access'){
  let p=accessPlaces[activePlace];if(p){a=p.a;osmId=p.osm;qid=p.t?.wikidata;let match=P.filter(o=>hikeOSM(o.osm)===hikeOSM(p.osm));if(match.length===1){const v=hikePOI(match[0]);placeSat=v.placeSat;poiName=v.poiName}}
 }
 if(mode==='detail'){
  let p=wikiActivePoint()||nearby.find(p=>p.id===selected)||poiCatalogGet(selected)||P.find(p=>p.id===selected)||O.find(p=>p.id===selected)
  let v=hikePOI(p)
  if(v){a=v.a;osmId=v.osm;qid=v.qid;placeSat=v.placeSat;poiName=v.poiName;poiKey=v.poiKey;location='poi'}
 }
 return {a,osm:hikeOSM(osmId),qid:hikeQID(qid),placeSat,poiName,poiKey,location}
}
function hikePanelMode(){hikePreview=null;hikeFocusTarget=null;if(playing)toggle();hikeOn=true;mode='hike';panel.hidden=false;selected='';wikiSelected='';grillSelected='';mapiSelected='';markWay();redrawHike();layerUI();url()}
function openHike(){
 hikeRefreshLocal();hikePanelMode();hikeDraft=null
 let profile=hikeProfile(),all=hikeVisible(),here=all.filter(r=>r.stage===stage.slug),done=new Set(hikeLocal.filter(r=>r.kind==='completed').map(r=>r.stage))
 let incoming=hikePendingEntries()
 box('👣 Share Your Hike', '<p class="fine">'+T('POC · self-reported, not official SAT reports. No automatic location sharing or central sync.','POC · egna observationer, inte officiella SAT-rapporter. Ingen automatisk positionsdelning eller central synk.')+'</p>'+
 '<p class="fine">'+T('Local browser profile','Lokal webbläsarprofil')+': '+esc(profile.name||T('Not set','Ej angiven'))+(profile.profile?' · '+link(profile.profile,T('Profile','Profil')):'')+' · '+T('Self-reported identity (not signed in)','Självuppgiven identitet (ingen inloggning)')+'</p><h3>'+esc(stage.title)+'</h3><div class="row hikeActions">'+Object.keys(hikeKinds).map(k=>btn("newHike('"+k+"')",esc(hikeLabel(k)))).join('')+'</div>'+
 hikeCampActions()+'<p>'+T('Saved completed stages (all imported profiles)','Sparade genomförda etapper (alla importerade profiler)')+': '+done.size+' / '+S.length+'</p>'+
 ('<div data-hike-save-notice>'+hikeSaveNotice()+'</div>')+
 (incoming.length?'<p>'+incoming.length+' '+T('new or changed shared entries','nya eller ändrade delade bidrag')+'</p>'+btn('hikeImportIncoming()',T('Import shared entries','Importera delade bidrag'),'primary'):'')+
 '<p>'+btn('openHikeLatestAll()',T('Latest comments','Senaste kommentarer'))+' '+btn('openHikeCamping()',T('Find overnight tips','Hitta övernattningstips'))+'</p>'+hikeFilterPanel()+'<h3>'+T('Entries on this stage','Bidrag på etappen')+' ('+here.length+')</h3>'+(here.length?here.map(hikeCard).join(''):'<p class="fine">'+T('No matching entries yet','Inga matchande bidrag ännu')+'</p>')+
 '<details><summary>'+T('Other stages','Andra etapper')+' ('+(all.length-here.length)+')</summary>'+all.filter(r=>r.stage!==stage.slug).map(hikeCard).join('')+'</details>'+
 '<h3>'+T('Exchange with the test group','Dela med testgruppen')+'</h3><div class="row hikeActions">'+btn('hikeExport()',T('Export saved GeoJSON','Exportera sparad GeoJSON'))+btn("document.getElementById('hikeFile').click()",T('Import GeoJSON','Importera GeoJSON'))+'</div><input hidden type="file" id="hikeFile" accept=".geojson,.json,application/json,application/geo+json" onchange="hikeReadFile(this)"><p class="fine">'+T('A shared link or file contains the selected names, comments, coordinates and dates. Anyone receiving it can forward it.','En delad länk eller fil innehåller namn, kommentarer, koordinater och datum. Den som får den kan vidarebefordra den.')+'</p><p>'+link('https://github.com/salgo60/Stockholm_Archipelago_Trail/issues/151','Share Your Hike #151')+' · '+link('https://github.com/salgo60/Naturreservat-Sverige/issues/225','Doravia #225')+'</p>')
}
function openHikeLatest(){
 hikeRefreshLocal();hikePanelMode();mode='hikeLatest';hikeDraft=null
 const rows=hikeAll().filter(r=>(r.comment||hikeRating(r.rating)!==null||hikeLatestTopic!=='all'||hikeLatestKind!=='all')&&hikeLatestMatch(r))
 const info=T('Newest first · creation or rating update. Only this browser and opened shared links.','Nyast först · skapade bidrag eller uppdaterade betyg. Endast denna webbläsare och öppnade delningslänkar.')
 box(esc(T('Latest comments','Senaste kommentarer')),'<p class="fine">'+esc(info)+'</p>'+('<div data-hike-save-notice>'+hikeSaveNotice()+'</div>')+hikeLatestFilters()+(['camp','hammock','tent'].includes(hikeLatestTopic)?'<p class="fine">'+esc(hikeCampNote())+'</p>':'')+(flying?hikeCampActions():'')+'<p>'+rows.length+' '+T('matching entries','matchande bidrag')+(rows.length>50?' · '+T('showing the latest 50','visar de senaste 50'):'')+'</p>'+(flying?btn('openHike()','← Share Your Hike'):'')+(rows.length?rows.slice(0,50).map(hikeCard).join(''):'<p>'+T('No matching comments yet','Inga matchande kommentarer ännu')+'</p>'))
}
function newHike(kind,camp='',fromPOI=false){
 if(!Object.hasOwn(hikeKinds,kind))return
 if(!flying)go(stage.order-1)
 const context=hikeContext(),returnPOI=fromPOI&&mode==='detail'?hikeRecordKey(context):'';hikePanelMode();hikeDraft={kind,stage:stage.slug,createdAt:new Date().toISOString(),...context,returnPOI,camping:hikeCamping([camp])}
 renderHikeForm()
}
function editHike(id){
 hikeRefreshLocal();const r=hikeLocal.find(x=>x.id===id);if(!r)return
 // Editing is local only. An imported name is not an authenticated identity.
 hikePanelMode();hikeDraft={...r,a:r.a.slice()};renderHikeForm()
}
function hikeFindPOI(id){return hikePOIs.find(p=>p.poiKey===id)}
function hikeSearchPOIs(q){
 const raw=String(q||'').trim(),exact=raw.match(/sat:(?:poi|pier):[a-z0-9]+/i)
 if(exact)return hikePOIs.filter(p=>p.poiKey.toLowerCase()===exact[0].toLowerCase())
 const needle=raw.toLowerCase(),normalized=hikeOSM(raw)
 return hikePOIs.filter(p=>!needle||[p.poiName,p.alt,p.category,p.poiKey,p.placeSat,p.osm,p.qid].some(v=>String(v||'').toLowerCase().includes(needle))||normalized&&p.osm===normalized).sort((a,b)=>Number(b.poiName.toLowerCase()===needle)-Number(a.poiName.toLowerCase()===needle))
}
function hikeRenderPOIs(){
 let sel=$('#hikePOISelect'),search=$('#hikePOISearch');if(!sel||!search)return
 const found=hikeSearchPOIs(search.value),choice=hikeFindPOI(hikePOIChoice)
 let rows=found.slice(0,100);if(choice&&!rows.some(p=>p.poiKey===choice.poiKey))rows.unshift(choice)
 sel.innerHTML='<option value="">'+esc(T('No POI selected','Ingen POI vald'))+'</option>'+rows.map(p=>'<option value="'+esc(p.poiKey)+'">'+esc(p.poiName+(p.category?' · '+p.category:'')+' · '+p.poiKey)+'</option>').join('')
 sel.value=choice?.poiKey||''
 $('#hikePOICount').textContent=found.length+' '+T('matching POI','matchande POI')+(found.length>100?' · '+T('showing first 100','visar de första 100'):'')
 hikeUpdatePosition()
}
function hikeSelectPOI(){
 hikePOIChoice=$('#hikePOISelect').value
 const p=hikeFindPOI(hikePOIChoice)
 if($('#hikePosition').value!=='free')$('#hikePosition').value=p?'poi':'keep'
 hikeUpdatePosition()
}
function hikeCoordString(a){return a?a[1].toFixed(5)+', '+a[0].toFixed(5):''}
function hikeParseCoords(value){
 const t=String(value??'').trim(),decimal='[+-]?(?:\\d+(?:[.,]\\d+)?|[.,]\\d+)'
 const m=t.match(new RegExp('^('+decimal+')\\s*;\\s*('+decimal+')$'))||t.match(new RegExp('^('+decimal+')\\s+('+decimal+')$'))||t.match(/^([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)$/)
 if(!m)return null
 const lat=Number(m[1].replace(',','.')),lon=Number(m[2].replace(',','.'))
 return Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180?[lon,lat]:null
}
function hikePickBlocks(ev){return hikePicking||Boolean(hikePickEvent&&hikePickEvent===(ev.originalEvent||ev))}
function hikeStartPick(){
 if(!hikeDraft||!$('#hikeForm'))return
 if(playing)toggle()
 pauseGPS();setMapillaryFollow(false);three=false
 if(map){map.stop();map.jumpTo({pitch:0,bearing:0})}
 controls();url();if(!base)draw()
 hikePicking=true;document.body.classList.add('hikePicking');panel.hidden=true
 const prompt=$('#hikePickPrompt');prompt.innerHTML='<strong>'+esc(T('Click the map to place your marker','Klicka på kartan för att placera markeringen'))+'</strong><span>'+esc(T('Pan or zoom first if needed. Your form is preserved.','Dra eller zooma kartan först vid behov. Formuläret behålls.'))+(!base?' · '+esc(T('Offline map: approximate point.','Reservkarta: ungefärlig punkt.')):'')+'</span><button type="button" onclick="hikeFinishPick()">'+esc(T('Cancel','Avbryt'))+'</button>'
 prompt.hidden=false
}
function hikeFinishPick(a){
 if(!hikePicking)return
 hikePicking=false;document.body.classList.remove('hikePicking');$('#hikePickPrompt').hidden=true
 panel.hidden=false
 if(a&&$('#hikeForm')){
  $('#hikePosition').value='free';$('#hikeFreeCoords').value=hikeCoordString(a);hikeUpdatePosition()
 }
 $('#hikePickButton')?.focus({preventScroll:true})
}
function hikeTakeMapPick(ev){
 if(!hikePicking)return
 if(!base)return // The fallback drawing has its own projection and DOM click listener.
 hikePickEvent=ev.originalEvent||ev
 const a=[((ev.lngLat.lng+180)%360+360)%360-180,ev.lngLat.lat]
 if(a.every(Number.isFinite)&&Math.abs(a[1])<=90)hikeFinishPick(a)
}
function hikeTakeFallbackPick(ev){
 if(!hikePicking||base)return false
 hikePickEvent=ev
 const a=gpsWatch!==null&&gpsFreeCenter?gpsFreeCenter:pos(),k=2**zoom/39500
 const target=[a[0]+(ev.clientX-innerWidth/2)/(57000*k),a[1]+(innerHeight*.51-ev.clientY)/(111195*k)]
 if(target.every(Number.isFinite)&&Math.abs(target[0])<=180&&Math.abs(target[1])<=90)hikeFinishPick(target)
 return true
}
function hikeDrawPreview(){
 if(!map?.getSource('cursor'))return
 const id='hike-preview',data={type:'FeatureCollection',features:hikePreview?[point(hikePreview)]:[]}
 if(map.getSource(id))map.getSource(id).setData(data);else map.addSource(id,{type:'geojson',data})
 if(!map.getLayer(id))map.addLayer({id,type:'circle',source:id,paint:{'circle-radius':13,'circle-color':'#d7ff70','circle-opacity':.6,'circle-stroke-width':3,'circle-stroke-color':'white'}})
}
function hikeClearPosition(){if(hikePicking)hikeFinishPick();hikePreview=null;hikeFocusTarget=null;hikeDrawPreview();if(flying&&!base)draw()}
function hikeUpdatePosition(){
 const posEl=$('#hikePosition'),info=$('#hikePOIInfo'),where=$('#hikePositionInfo');if(!posEl||!hikeDraft)return
 const p=hikeFindPOI(hikePOIChoice),o=posEl.querySelector('option[value="poi"]')
 o.disabled=!p
 if(posEl.value==='poi'&&!p)posEl.value='keep'
 const free=posEl.value==='free',field=$('#hikeFreeCoords')
 $('#hikeFreeFields').hidden=!free;field.disabled=!free
 const a=free?hikeParseCoords(field.value):posEl.value==='poi'&&p?p.a:posEl.value==='gps'&&gpsFix?gpsFix.a:hikeDraft.a
 field.setCustomValidity(free&&!a?T('Enter latitude and longitude, e.g. 59.48102, 18.79836','Ange latitud och longitud, t.ex. 59.48102, 18.79836'):'')
 hikePreview=free?a:null;hikeDrawPreview();if(flying&&!base)draw()
 info.innerHTML=p?[p.placeSat?link(sat(p.placeSat),p.placeSat):'',p.osm?link(osm+p.osm,'OSM '+p.osm):'',p.qid?link(wd+p.qid,p.qid):''].filter(Boolean).join(' · '):hikeDraft.placeSat&&!hikeFindPOI(hikeDraft.placeSat)?esc(T('Existing POI link retained; object missing from the stage data.','Befintlig POI-länk behålls; objektet saknas i etappens data.'))+' '+link(sat(hikeDraft.placeSat),hikeDraft.placeSat):''
 where.textContent=(a?hikeCoordString(a):T('Invalid coordinates','Ogiltiga koordinater'))+(posEl.value==='poi'&&p?' · '+p.poiName:'')
}
function renderHikeForm(){
 const d=hikeDraft,editing=Boolean(d.id),s=S.find(x=>x.slug===d.stage),last=editing?d:hikeProfile()
 hikePOIs=hikeCandidates(d.stage,hikeRecordKey(d));hikePOIChoice=hikeFindPOI(hikeRecordKey(d))?hikeRecordKey(d):''
 // A pasted SAT link in an old comment is a search suggestion, never an automatic assignment.
 const suggested=!hikePOIChoice&&typeof d.comment==='string'?d.comment.match(/sat:(?:poi|pier):[a-z0-9]+/i)?.[0]||'':''
 const localDate=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
 const gpsOption=gpsFix&&d.stage===stage.slug&&d.kind!=='completed'
 box(esc((editing?T('Edit local entry','Redigera lokalt bidrag')+' · ':'')+hikeLabel(d.kind)),'<p>'+esc(s.title)+'</p><form id="hikeForm" onsubmit="saveHike(event)">'+
 '<fieldset class="hikePOIField hikeCampField"><legend>'+T('Categories / activities (optional)','Kategorier / aktiviteter (valfritt)')+'</legend><div class="row hikeActions">'+Object.keys(hikeTopics).map(k=>'<label class="hikeCampCheck"><input type="checkbox" name="topics" value="'+k+'" '+(hikeTopicIDs([...(d.topics||[]),...hikeCamping(d.camping)]).includes(k)?'checked':'')+'> '+esc(hikeTopicLabel(k))+'</label>').join('')+'</div><p class="fine">'+esc(T('Select one or more. A linked POI can also supply a category.','Välj en eller flera. En kopplad POI kan också ge en kategori.'))+'</p><p class="fine">'+esc(hikeCampNote())+'</p></fieldset>'+
 '<label>'+T('Place name (optional)','Platsnamn (valfritt)')+'<input name="placeName" maxlength="120" placeholder="'+esc(T('E.g. lunch spot','T.ex. lunchställe'))+'" value="'+esc(d.placeName||'')+'"></label>'+
 '<fieldset class="hikePOIField"><legend>'+T('Link to a POI (optional)','Knyt till en POI (valfritt)')+'</legend>'+
 '<label>'+T('Search this stage by name, ID or SAT URL','Sök på etappen efter namn, ID eller SAT-länk')+'<input id="hikePOISearch" type="search" value="'+esc(suggested)+'" oninput="hikeRenderPOIs()" placeholder="'+esc(T('E.g. accommodation or SAT ID','T.ex. boende eller SAT ID'))+'"></label>'+
 '<p id="hikePOICount" class="fine"></p><label>'+T('Choose POI','Välj POI')+'<select id="hikePOISelect" onchange="hikeSelectPOI()"></select></label><p id="hikePOIInfo" class="fine"></p></fieldset>'+
 '<label>'+T('Marker position','Markeringens position')+'<select id="hikePosition" name="position" onchange="hikeUpdatePosition()">'+
 '<option value="keep" '+(editing||d.location!=='poi'?'selected':'')+'>'+T(editing?'Keep saved position':'Keep current route/object position',editing?'Behåll sparad position':'Behåll aktuell led-/objektposition')+'</option>'+
 '<option value="poi" '+(!hikePOIChoice?'disabled':!editing&&d.location==='poi'?'selected':'')+'>'+T('Use selected POI coordinates','Använd vald POI:s koordinater')+'</option>'+
 '<option value="free">'+T('Enter own coordinates','Ange egna koordinater')+'</option>'+
 (gpsOption?'<option value="gps">'+T('Use last GPS fix (explicit choice)','Använd senaste GPS-position (aktivt val)')+'</option>':'')+'</select></label><button class="primary" type="button" id="hikePickButton" onclick="hikeStartPick()">📍 '+T('Click on map','Klicka på kartan')+'</button>'+
 '<div id="hikeFreeFields" hidden><label>'+T('Coordinates (latitude, longitude · WGS84)','Koordinater (latitud, longitud · WGS84)')+'<input id="hikeFreeCoords" name="freeCoords" type="text" inputmode="text" placeholder="59.48102, 18.79836" oninput="hikeUpdatePosition()" value="'+esc(hikeCoordString(d.a))+'"></label><p class="fine">'+T('Independent of the trail or a linked POI.','Oberoende av leden eller en kopplad POI.')+'</p></div><p id="hikePositionInfo" class="fine" aria-live="polite"></p>'+
 '<label>'+T('Rating (optional)','Betyg (valfritt)')+'<select name="rating"><option value="">'+T('No rating','Inget betyg')+'</option>'+[1,2,3,4,5].map(n=>'<option value="'+n+'" '+(n===d.rating?'selected':'')+'>'+n+'/5 · '+'★'.repeat(n)+'</option>').join('')+'</select></label>'+
 '<label>'+T('Display name (optional)','Visningsnamn (valfritt)')+'<input name="name" maxlength="80" value="'+esc(last.name||'')+'"></label>'+
 '<label>'+T('Doravia or other profile URL (optional)','Doravia eller annan profillänk (valfri)')+'<input name="profile" type="url" maxlength="500" placeholder="https://" value="'+esc(last.profile||'')+'"></label>'+
 '<label>'+T('Observation date','Datum för observation')+'<input name="date" type="date" required value="'+esc(d.date||localDate)+'"></label>'+
 '<label>'+T('Comment','Kommentar')+'<textarea name="comment" rows="4" maxlength="500" '+(d.kind==='warning'?'required':'')+'>'+esc(d.comment||'')+'</textarea></label>'+
 '<label>'+T('Comment language','Kommentarens språk')+'<select name="lang">'+['sv','en','de','fr','fi','no','nl','zh','und'].map(k=>'<option '+((d.lang||lang)===k?'selected':'')+' value="'+k+'">'+k+'</option>').join('')+'</select></label>'+
 '<p class="fine">'+T('Self-reported identity. Saved in this browser until you explicitly share. Editing affects only your local copy.','Självuppgiven identitet. Sparas i webbläsaren tills du aktivt delar. Redigering ändrar endast din lokala kopia.')+'</p><div data-hike-save-notice>'+hikeSaveNotice(true)+'</div><button class="primary" type="submit">'+T('Save','Spara')+'</button> '+btn('openHike()',T('Cancel','Avbryt')).replace('<button','<button type="button"')+'</form>')
 hikeRenderPOIs()
}
function hikeBuildRecord(d,f,p,gps,id){
 const position=f.get('position'),usePOI=position==='poi'&&p,useGPS=position==='gps'&&gps,free=position==='free'?hikeParseCoords(f.get('freeCoords')):null
 if(position==='free'&&!free)return null
 const topics=hikeTopicIDs(typeof f.getAll==='function'?[...f.getAll('topics'),...f.getAll('camping')]:[])
 const rating=hikeRating(f.get('rating')),ratingUpdatedAt=rating!==hikeRating(d.rating)?new Date().toISOString():hikeCreated(d.ratingUpdatedAt)
 // Object and point location are independent. Changing an object's ID must not leave the old object's OSM/QID.
 const linked=p?{placeSat:p.placeSat,poiName:p.poiName,poiCategory:p.poiCategory||'',osm:p.osm,qid:p.qid}:(free||hikeRecordKey(d)&&hikeFindPOI(hikeRecordKey(d)))?{placeSat:'',poiName:'',poiCategory:'',osm:'',qid:''}:{placeSat:d.placeSat||'',poiName:d.poiName||'',poiCategory:d.poiCategory||'',osm:d.osm||'',qid:d.qid||''}
 const a=free|| (usePOI?p.a:useGPS?gps.a:d.a)
 const location=free?'free':usePOI?'poi':useGPS?'gps':d.location==='free'?'free':d.location==='gps'?'gps':d.location==='poi'&&p&&p.poiKey===hikeRecordKey(d)?'poi':'map'
 return hikeValid({...d,...linked,id,date:f.get('date'),name:f.get('name'),profile:String(f.get('profile')||'').trim(),comment:f.get('comment'),lang:f.get('lang'),placeName:f.get('placeName'),rating,ratingUpdatedAt,camping:hikeCamping(topics),topics,a,location})
}
async function saveHike(ev){
 ev.preventDefault();if(!hikeDraft||hikeSaving)return
 const f=new FormData(ev.target),editing=Boolean(hikeDraft.id),gps=gpsFix&&hikeDraft.stage===stage.slug?gpsFix:null,choice=hikeFindPOI(hikePOIChoice)
 const fail=(a,b)=>{hikeError=T(a,b);hikeShowSaveNotice()}
 let profile=String(f.get('profile')||'').trim();if(profile&&!hikeURL(profile))return fail('Use a valid HTTPS profile URL','Använd en giltig HTTPS-profillänk')
 if(f.get('position')==='gps'&&!gps)return fail('GPS fix no longer available','GPS-position saknas nu')
 if(f.get('position')==='poi'&&!choice)return fail('Select a POI first','Välj en POI först')
 if(f.get('position')==='free'&&!hikeParseCoords(f.get('freeCoords')))return fail('Invalid coordinates','Ogiltiga koordinater')
 const id=hikeDraft.id||hikeDraft.pendingId||crypto.randomUUID()
 if(hikePendingSave&&hikePendingSave.row.id!==id)return fail('Save the previous unsaved entry first','Spara det tidigare osparade bidraget först')
 const row=hikeBuildRecord(hikeDraft,f,choice,gps,id)
 if(!row)return fail('Check the entry details','Kontrollera uppgifterna')
 if(row.kind==='tip'&&!row.rating&&!row.comment)return fail('Add a comment or rating','Skriv en kommentar eller välj ett betyg')
 const returnPOI=hikeDraft.returnPOI||'';hikeDraft.pendingId=id;hikePendingSave={row,editing,returnPOI}
 if(!await hikeSave([row]))return
 hikeAfterSave(row,editing,returnPOI)
}
// Use identity rather than geographic proximity. Older comments sometimes contain
// only an explicit SAT-ID/link; treat a single unambiguous reference as associated.
function hikeRelatedMatch(r,c){
 const satId=hikeSAT(c.placeSat).toLowerCase(),recordId=hikeSAT(r.placeSat).toLowerCase()
 if(satId&&recordId)return satId===recordId
 if(c.osm&&r.osm&&hikeOSM(c.osm)===hikeOSM(r.osm))return true
 if(c.qid&&r.qid&&hikeQID(c.qid)===hikeQID(r.qid))return true
 if(!recordId&&satId){
  const refs=[...new Set((String(r.comment||'').match(/sat:(?:poi|pier):[a-z0-9]+/gi)||[]).map(x=>x.toLowerCase()))]
  return refs.length===1&&refs[0]===satId
 }
 return false
}
function hikeRelatedPanel(){
 const c=hikeContext();if(!c.placeSat&&!c.osm&&!c.qid)return ''
 hikeRefreshLocal()
 const rows=hikeAll().filter(r=>hikeRelatedMatch(r,c)&&(r.comment||hikeRating(r.rating)!==null))
 return '<section class="hikeRelated"><h3>'+esc(T('Comments and ratings','Kommentarer och betyg'))+' ('+rows.length+')</h3>'+
 (mode==='detail'&&(c.placeSat||c.osm||c.qid)?'<div class="row hikeActions">'+btn("newHike('tip','',true)",esc(T('Write comment / rate','Skriv kommentar / sätt betyg')),'primary')+'</div>':'')+
 '<div data-hike-save-notice>'+hikeSaveNotice()+'</div>'+
 (rows.length?rows.map(hikeCard).join(''):'<p class="fine">'+esc(T('No comments or ratings for this place yet.','Inga kommentarer eller betyg för platsen ännu.'))+'</p>')+'</section>'
}
function hikeCard(r){
 let s=S.find(x=>x.slug===r.stage),local=hikeLocal.some(x=>x.id===r.id)
 let who=r.name||T('Anonymous hiker','Anonym vandrare')
 let actions=btn("focusHike('"+r.id+"')",T('Show on map','Visa på kartan'))+' '+btn("shareHike('"+r.id+"')",T('Share link','Dela länk'))
 if(local)actions+=' '+btn("editHike('"+r.id+"')",hikeOwn.has(r.id)?T('Edit','Redigera'):T('Edit local copy','Redigera lokal kopia'))+' '+btn("removeHike('"+r.id+"')",T('Remove locally','Ta bort lokalt'))
 let p=r.placeSat&&(P.find(p=>p.id===r.placeSat)||O.find(p=>p.id===r.placeSat))
 let poiLabel=r.poiName||(p?nm(p):r.placeSat),place=r.placeName?'<p><b>'+esc(r.placeName)+'</b></p>':'',poiLink=r.placeSat?'<p>'+T('Linked POI','Kopplad POI')+': '+link(sat(r.placeSat),poiLabel||r.placeSat)+'</p>':r.poiName?'<p>'+esc(r.poiName)+'</p>':''
 let score=hikeRating(r.rating),rating=score?'<p class="hikeRating" aria-label="'+esc(T('Rating','Betyg')+' '+score+'/5')+'">'+('★'.repeat(score)+'☆'.repeat(5-score))+' · '+score+'/5</p>':''
 let translation=r.comment?'<p>'+btn("translateHike('"+r.id+"')",T('Translate comment','Översätt kommentar'))+'</p>':''
 return '<article class="hikeCard" style="border-color:'+hikeMarkerColor(r)+'"><b>'+esc(hikeLabel(r.kind))+'</b> · '+esc(s.title)+(hikeRecordTopics(r).length?'<div class="row hikeCampBadges">'+hikeRecordTopics(r).map(k=>'<span class="hikeCampBadge" style="border-color:'+ (hikeCampTypes[k]?.[3]||'#688b93')+'">'+esc(hikeTopicLabel(k))+'</span>').join('')+'</div>':'')+rating+place+poiLink+(r.location==='free'?'<p class="fine">'+T('Own map position','Egen kartposition')+': '+esc(hikeCoordString(r.a))+'</p>':'')+'<p class="fine">'+(r.profile?link(r.profile,who):esc(who))+' · '+r.date.slice(0,10)+' · '+esc(r.lang)+' · '+T('Self-reported, not verified','Självuppgiven, ej verifierad')+' · '+hikeOwnership(r)+'</p>'+(r.comment?'<p class="hikeComment">'+esc(r.comment)+'</p>':'')+translation+(r.osm?link(osm+r.osm,'OSM')+' ':'')+(r.qid?link(wd+r.qid,'Wikidata')+' ':'')+(r.placeSat?link(sat(r.placeSat),'SAT')+' ':'')+'<div class="row hikeActions">'+actions+'</div></article>'
}
function translateHike(id){
 let r=hikeAll().find(x=>x.id===id);if(!r?.comment)return
 if(!confirm(T('Send the comment text (only) to Google Translate?','Skicka endast kommentarstexten till Google Translate?')))return
 let p=new URLSearchParams({sl:r.lang==='und'?'auto':r.lang,tl:lang==='no'?'no':lang,text:r.comment,op:'translate'})
 window.open('https://translate.google.com/?'+p,'_blank','noopener,noreferrer')
}
function focusHike(id){
 let r=hikeAll().find(x=>x.id===id);if(!r)return
 if(!hikeCampMatch(r))hikeFilter='all'
 let s=S.find(x=>x.slug===r.stage);if(!flying||stage!==s)go(s.order-1)
 let j=track.reduce((k,v,i)=>dist(v,r.a)<dist(track[k],r.a)?i:k,0);if(total)seek(len[j]/total)
 openHikeEntry(id);hikeFocusTarget=r.a.slice();hikeFocusAfterLoad()
}
function hikeFocusAfterLoad(){if(!hikeFocusTarget||!map?.getSource('cursor'))return;map.easeTo({center:hikeFocusTarget,zoom:16,duration:500});hikeFocusTarget=null
}
function openHikeEntry(id){let r=hikeAll().find(x=>x.id===id);if(!r)return;hikePanelMode();box(esc(hikeLabel(r.kind)),btn('openHike()','← Share Your Hike')+(hikePendingEntries().some(x=>x.id===id)?'<p class="fine">'+T('A new or changed shared entry is available.','Ett nytt eller ändrat delat bidrag finns.')+'</p>'+btn('hikeImportIncoming()',T('Import shared entries','Importera delade bidrag'),'primary'):'')+hikeCard(r))}
async function removeHike(id){if(!confirm(T('Remove this saved entry from this device?','Ta bort detta sparade bidrag från enheten?')))return;if(!await hikeSave([],[id]))return;if(!hikeDb)hikeRemoveLegacy(id);hikeIncoming=hikeIncoming.filter(r=>r.id!==id);hikeOwn.delete(id);hikeRememberOwn();openHike()}
async function shareHike(id){
 let r=hikeAll().find(x=>x.id===id);if(!r)return
 if(!confirm(T('Share this entry including its date, coordinates, name, profile, rating and comment? Anyone with the link can read and forward it.','Dela bidraget inklusive datum, koordinater, namn, profil, betyg och kommentar? Alla med länken kan läsa och skicka vidare.')))return
 let u=new URL(location.href),p=new URLSearchParams(u.hash.slice(1));p.set('stage',r.stage);p.set('hike','1');p.set('hikeData',JSON.stringify([r]));p.delete('way');p.delete('place');p.delete('poi');p.delete('m');p.delete('hikeFilter');u.hash=p.toString()
 try{await navigator.clipboard.writeText(u.href);alert(T('Share link copied','Delningslänk kopierad'))}catch{prompt(T('Copy share link','Kopiera delningslänk'),u.href)}
}
function hikeGeoJSON(rows){return {type:'FeatureCollection',features:rows.map(({a,...properties})=>({type:'Feature',id:properties.id,properties,geometry:{type:'Point',coordinates:a}}))}}
function hikeExport(){hikeRefreshLocal();if(!hikeLocal.length){alert(T('No saved entries','Inga sparade bidrag'));return}if(!confirm(T('Export all saved entries, including personal details and locations?','Exportera alla sparade bidrag inklusive personuppgifter och platser?')))return;let u=URL.createObjectURL(new Blob([JSON.stringify(hikeGeoJSON(hikeLocal),null,2)],{type:'application/geo+json'})),a=document.createElement('a');a.href=u;a.download='sat-share-your-hike.geojson';a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)}
async function hikeImportIncoming(){
 if(!hikeRefreshLocal())return
 let pending=hikePendingEntries(),conflicts=pending.filter(r=>hikeLocal.some(x=>x.id===r.id))
 if(conflicts.length&&!confirm(T('Import changed shared copies? Existing ratings are kept unless a dated newer rating change is included. Identity is not verified.','Importera ändrade delade kopior? Befintliga betyg behålls om inte en nyare daterad betygsändring följer med. Identiteten är inte verifierad.')))return
 if(await hikeSave(pending)){
  for(const r of conflicts)hikeOwn.delete(r.id);hikeRememberOwn();hikeIncoming=[];openHike()
 }
}
async function hikeReadFile(input){
 let f=input.files[0];if(!f)return
 try{if(f.size>1000000)throw Error();let rows=hikeParse(JSON.parse(await f.text()));if(!rows.length)throw Error();hikeIncoming=hikeMergeRows(hikeIncoming,rows).slice(0,hikeMax);openHike()}catch{alert(T('Invalid or oversized GeoJSON file','Ogiltig eller för stor GeoJSON-fil'))}
}
function hikePoints(){return hikeOn?hikeVisible():[]}
function redrawHike(){
 if(flying&&!base)draw()
 if(!map?.getSource('cursor'))return
 let data=hikeGeoJSON(hikePoints()),id='hike-community'
 data.features.forEach(f=>{f.properties.markerColor=hikeMarkerColor(f.properties)})
 if(map.getSource(id))map.getSource(id).setData(data);else map.addSource(id,{type:'geojson',data})
 if(!map.getLayer(id))map.addLayer({id,type:'circle',source:id,paint:{'circle-radius':10,'circle-color':['get','markerColor'],'circle-stroke-width':2,'circle-stroke-color':'white'}})
 hikeDrawPreview()
}
function hikeHit(ev){return hikeOn&&map?.getLayer('hike-community')&&map.queryRenderedFeatures(ev.point,{layers:['hike-community']})[0]}
function canvasHike(g,xy){for(let r of hikePoints()){let [x,y]=xy(r.a);if(x<0||y<0||x>innerWidth||y>innerHeight)continue;g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.fillStyle=hikeMarkerColor(r);g.fill();g.strokeStyle='white';g.lineWidth=2;g.stroke();canvasHits.push({x,y,cb:()=>openHikeEntry(r.id)})}if(hikePreview){g.beginPath();g.arc(...xy(hikePreview),13,0,Math.PI*2);g.fillStyle='#d7ff70';g.fill();g.strokeStyle='white';g.lineWidth=3;g.stroke()}}

