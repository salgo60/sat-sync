// Reviewed, published reports only. Never infer absence from an API failure.
const reportHost='https://map.stockholmarchipelagotrail.com'
const reportAPI=reportHost+'/api/reports?status=open&limit=100'
const reportMapAPI=reportHost+'/api/reports/map'
let reportsOn=params.get('reports')==='1',reportStatus='idle',reportMapStatus='idle',reportItems=[],reportPoints=[],reportAreas=[],reportChecked=0,reportSelected='',reportPending=null,reportTimer=0,reportNotifyTimer=0
const reportLabel=()=>T('Reported problems','Rapporterade problem')
const reportID=v=>typeof v==='string'&&/^sat:report:[a-z0-9]+$/i.test(v)?v:''
const reportStr=v=>typeof v==='string'?v:''
function reportTitle(r){return reportStr(r.title)||reportStr(r.name)||reportLabel()}
function reportCoord(a){return Array.isArray(a)&&a.length>=2&&Number.isFinite(a[0])&&Number.isFinite(a[1])&&Math.abs(a[0])<=180&&Math.abs(a[1])<=90}
function reportRing(r){return Array.isArray(r)&&r.length>=4&&r.every(reportCoord)&&r[0][0]===r.at(-1)[0]&&r[0][1]===r.at(-1)[1]}
function reportPolygon(p){return Array.isArray(p)&&p.length>0&&p.every(reportRing)}
function reportArea(g){return g?.type==='Polygon'?reportPolygon(g.coordinates):g?.type==='MultiPolygon'&&Array.isArray(g.coordinates)&&g.coordinates.length>0&&g.coordinates.every(reportPolygon)}
function parseReportMap(d){
 if(d?.type!=='FeatureCollection'||!Array.isArray(d.features))throw Error('Invalid GeoJSON')
 let points=[],areas=[]
 for(const f of d.features){let p=f?.properties||{},id=reportID(p.id)||reportID(f?.id);if(!id)continue
  let properties={id,title:reportTitle(p),impact:reportStr(p.impact),reportType:reportStr(p.report_type),status:reportStr(p.status)}
  if(f.geometry?.type==='Point'&&reportCoord(f.geometry.coordinates))points.push({type:'Feature',properties,geometry:{type:'Point',coordinates:f.geometry.coordinates.slice(0,2)}})
  let a=p.area||f.geometry;if(reportArea(a))areas.push({type:'Feature',properties,geometry:{type:a.type,coordinates:a.coordinates}})
 }
 return {points,areas}
}
async function reportFetch(u){let r=await fetch(u,{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
async function reportCollection(){
 let u=reportAPI+'&lang='+(sv?'sv':'en'),items=[],seen=new Set()
 while(u){
  let parsed=new URL(u,reportHost);if(parsed.origin!==reportHost||parsed.pathname!=='/api/reports'||seen.has(parsed.href)||seen.size>=100)throw Error('Invalid report pagination')
  seen.add(parsed.href);let d=await reportFetch(parsed.href)
  if(d?.type!=='Collection'||!Array.isArray(d.items)||!(d.next===null||typeof d.next==='string')||d.items.some(v=>!v||typeof v!=='object'))throw Error('Invalid collection')
  items.push(...d.items);u=d.next
 }
 return items
}
function reportStatusText(){
 if(reportStatus==='loading'||reportStatus==='idle')return T('Checking reported problems…','Kontrollerar rapporterade problem…')
 if(reportStatus==='error')return T('Report status unavailable','Rapportstatus okänd – API ej tillgängligt')
 return reportItems.length?reportItems.length+' '+T('active reports','aktiva rapporter'):T('No active problems','Inga aktiva problem')
}
function reportNotice(show=true){
 let el=$('#reportNotice');if(!el)return
 clearTimeout(reportNotifyTimer)
 el.hidden=!show
 if(!show)return
 el.innerHTML='<div class="reportNoticeInner"><div class="reportNoticeIcon '+(reportStatus==='ready'&&!reportItems.length?'clear':'warning')+'">'+(reportStatus==='ready'&&!reportItems.length?'✓':'!')+'</div><div><b>'+esc(reportStatusText())+'</b><div class="fine">'+(reportStatus==='ready'?T('SAT checked','SAT kontrollerat')+' '+new Date(reportChecked).toLocaleTimeString(sv?'sv-SE':'en-GB',{hour:'2-digit',minute:'2-digit'}):link(reportAPI,T('Check source','Kontrollera källan')))+'</div>'+((reportStatus==='ready'&&reportItems.length)?btn("show('reports')",T('View reports','Visa rapporter'),'plain'):'')+'</div>'+circle('reportNotice(false)','close',T('Close','Stäng'))+'</div>'
 reportNotifyTimer=setTimeout(()=>{el.hidden=true},6500)
}
async function refreshReports(notify=false){
 if(!reportsOn)return
 if(reportPending)return reportPending
 const old=reportStatusText()
 if(reportStatus==='idle'||reportStatus==='error'){reportStatus='loading';if(notify)reportNotice();layerUI()}
 reportPending=(async()=>{
  let [collection,geometry]=await Promise.allSettled([reportCollection(),reportFetch(reportMapAPI).then(parseReportMap)])
  if(collection.status==='fulfilled'){reportItems=collection.value;reportStatus='ready';reportChecked=Date.now()}else{reportItems=[];reportStatus='error';reportChecked=0}
  if(geometry.status==='fulfilled'&&reportStatus==='ready'){
   // Match current published IDs to avoid showing markers from an older response.
   let ids=new Set(reportItems.map(r=>reportID(r.id)||reportID(r.satId)||reportID(r['@id'])).filter(Boolean))
   reportPoints=geometry.value.points.filter(f=>ids.has(f.properties.id));reportAreas=geometry.value.areas.filter(f=>ids.has(f.properties.id));reportMapStatus='ready'
  }else{reportMapStatus='error';reportPoints=[];reportAreas=[]}
  if(reportsOn){layerUI();redrawReports();if(flying&&!base)draw();if(mode==='reports')renderReportPanel();if(notify||old!==reportStatusText())reportNotice()}
 })()
 try{await reportPending}finally{reportPending=null;clearTimeout(reportTimer);if(reportsOn)reportTimer=setTimeout(pollReports,reportStatus==='error'||reportMapStatus==='error'?180000:60000)}
}
function pollReports(){if(!reportsOn)return;if(document.hidden){reportTimer=setTimeout(pollReports,60000);return}refreshReports()}
function toggleReports(){
 reportsOn=!reportsOn;url();layerUI();redrawReports()
 if(!base&&flying)draw()
 if(reportsOn){reportSelected='';refreshReports(true)}
 else{clearTimeout(reportTimer);reportTimer=0;reportNotice(false)}
 if(mode==='layers')layerList()
}
function startReports(){if(reportsOn&&!reportTimer&&!reportPending)refreshReports(true)}
function reportHit(ev){if(!reportsOn||!map?.getLayer('report-markers'))return null;return map.queryRenderedFeatures(ev.point,{layers:['report-markers','report-area-outline','report-area']})[0]}
function redrawReports(){
 if(!map?.getSource('cursor'))return
 let datasets={reportPoints:reportPoints,reportAreas:reportAreas}
 for(let [id,features] of Object.entries(datasets)){
  let data={type:'FeatureCollection',features:reportsOn?features:[]}
  if(map.getSource(id))map.getSource(id).setData(data);else map.addSource(id,{type:'geojson',data})
 }
 if(!map.getLayer('report-markers')){
  map.addLayer({id:'report-area',type:'fill',source:'reportAreas',paint:{'fill-color':'#ff5362','fill-opacity':.25}})
  map.addLayer({id:'report-area-outline',type:'line',source:'reportAreas',paint:{'line-color':'#ff5362','line-width':3,'line-dasharray':[2,1]}})
  map.addLayer({id:'report-markers',type:'circle',source:'reportPoints',paint:{'circle-color':'#e52e41','circle-radius':10,'circle-stroke-width':3,'circle-stroke-color':'white'}})
  for(let id of ['report-markers','report-area-outline','report-area']){
   map.on('mouseenter',id,()=>map.getCanvas().style.cursor='pointer')
   map.on('mouseleave',id,()=>map.getCanvas().style.cursor='')
  }
 }
}
function canvasReports(g,xy){
 if(!reportsOn)return
 for(let f of reportAreas){let polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates
  for(let polygon of polys){g.beginPath();for(let ring of polygon){g.moveTo(...xy(ring[0]));for(let p of ring.slice(1))g.lineTo(...xy(p));g.closePath()}g.fillStyle='#ff536244';g.fill('evenodd');g.strokeStyle='#ff5362';g.lineWidth=3;g.stroke()}
 }
 for(let f of reportPoints){let [x,y]=xy(f.geometry.coordinates);g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.fillStyle='#e52e41';g.fill();g.strokeStyle='white';g.lineWidth=3;g.stroke();canvasHits.push({x,y,cb:()=>openReport(f.properties.id)})}
}
function reportLink(r){let url=r?.links?.permalink;try{let u=new URL(url,reportHost);if(typeof url==='string'&&u.origin===reportHost)return u.href}catch{}return reportHost+'/report?status=open'}
function reportItemHTML(r){
 let id=reportID(r.id)||reportID(r.satId)||reportID(r['@id']),note=reportStr(r.note)||reportStr(r.description),impact=reportStr(r.impact),status=reportStr(r.status),date=reportStr(r.dateModified)||reportStr(r.updatedAt)||reportStr(r.datePublished)||reportStr(r.dateCreated),type=reportStr(r.reportType)
 let focus=id&&reportPoints.find(f=>f.properties.id===id)
 return '<div class="item"><h3>'+esc(reportTitle(r))+'</h3>'+(id?'<p class="fine">'+esc(id)+'</p>':'')+(note?'<p>'+esc(note)+'</p>':'')+([type,status,impact,date].filter(Boolean).length?'<p class="fine">'+[type,status,impact,date].filter(Boolean).map(esc).join(' · ')+'</p>':'')+link(reportLink(r),T('Public report','Publik rapport'))+(id?' · '+link(reportHost+'/api/objects/'+id,'JSON'):'')+(focus?' <button onclick="focusReport(\''+id+'\')">'+T('Show on map','Visa på kartan')+'</button>':'')+'</div>'
}
function reportPanelHTML(){
 let status='<div class="reportStatus '+(reportStatus==='ready'&&!reportItems.length?'reportClear':'')+'">'+esc(reportStatusText())+'</div>'
 let match=reportSelected&&reportItems.find(r=>(reportID(r.id)||reportID(r.satId)||reportID(r['@id']))===reportSelected)
 return status+(reportStatus==='ready'?'<p class="fine">'+T('Checked at','Kontrollerat')+' '+new Date(reportChecked).toLocaleString(sv?'sv-SE':'en-GB')+'</p>':'')+(reportStatus==='ready'&&reportItems.length&&reportMapStatus==='error'?'<p class="fine">'+T('Map geometry unavailable; list still available.','Kartgeometri saknas för tillfället; listan är tillgänglig.')+'</p>':'')+(match?btn("openReport('')",T('All active reports','Alla aktiva rapporter'))+reportItemHTML(match):reportItems.map(reportItemHTML).join(''))+'<div class="row">'+btn('refreshReports(true)',T('Refresh','Uppdatera'))+link(reportHost+'/report?status=open',T('Open at SAT','Öppna hos SAT'))+'</div><p class="fine">'+link(reportAPI,'JSON · open')+' · '+link(reportHost+'/api/reports?status=all&limit=100','JSON · all')+' · '+link(reportMapAPI,'GeoJSON')+' · '+link(reportHost+'/data-sources',T('Source & terms','Källa och villkor'))+'</p><p class="fine">'+T('Published SAT reports only. An empty list does not guarantee that the trail is free from obstacles.','Endast publicerade SAT-rapporter. En tom lista är ingen garanti för att leden är fri från hinder.')+'</p>'
}
function renderReportPanel(){if(mode==='reports'&&$('#reportPanel'))$('#reportPanel').innerHTML=reportPanelHTML()}
function openReport(id){reportSelected=id;show('reports')}
function focusReport(id){let f=reportPoints.find(v=>v.properties.id===id);if(!f)return;if(!flying)go(S.reduce((best,x,i)=>dist([x.lon,x.lat],f.geometry.coordinates)<dist([S[best].lon,S[best].lat],f.geometry.coordinates)?i:best,0));focusFeature(f.geometry.coordinates);openReport(id)}
function showReports(){if(!reportsOn){reportsOn=true;url();layerUI();redrawReports()}startReports();return '<div id="reportPanel">'+reportPanelHTML()+'</div>'}
