// Stage character: snapshot OSM tags, length weighting only with complete geometry.
const statisticsURL='https://salgo60.github.io/Stockholm_Archipelago_Trail/Notebook/output/SAT299_statistik.html'
const statisticsIssue='https://github.com/salgo60/Stockholm_Archipelago_Trail/issues/299'
const characterLabels={
 surface:{asphalt:['Asphalt','Asfalt'],compacted:['Compacted aggregate','Packat grus/stenmaterial'],gravel:['Gravel','Grus'],fine_gravel:['Fine gravel','Fingrus'],ground:['Natural ground','Naturmark'],dirt:['Dirt','Jord'],earth:['Earth','Jord'],rock:['Rock','Berg'],bare_rock:['Bare rock','Berghäll'],forest_floor:['Forest floor','Skogsmark'],sand:['Sand','Sand'],grass:['Grass','Gräs'],wood:['Wood','Trä'],concrete:['Concrete','Betong'],cement:['Cement','Cement'],unpaved:['Unpaved','Obelagt'],pebblestone:['Pebbles','Rundsten'],unhewn_cobblestone:['Rough cobblestone','Ojämn gatsten']},
 highway:{path:['Path','Stig'],track:['Track','Körväg'],footway:['Footway','Gångväg'],residential:['Residential road','Bostadsgata'],unclassified:['Minor road','Mindre väg'],tertiary:['Tertiary road','Tertiär väg'],secondary:['Secondary road','Sekundär väg'],service:['Service road','Serviceväg'],steps:['Steps','Trappor']}
}
const characterColors={
 asphalt:'#9baec1',compacted:'#dabe85',gravel:'#e7a65d',fine_gravel:'#f2cf9a',ground:'#94c47a',dirt:'#a18160',earth:'#a18160',rock:'#b2a1d9',bare_rock:'#7c9fbc',forest_floor:'#448d70',sand:'#e6d5aa',grass:'#96e294',wood:'#b47752',concrete:'#b8c5cc',cement:'#b8c5cc',unpaved:'#8ba780',path:'#8dcc8b',track:'#d6aa70',footway:'#6fbada',residential:'#a4a9cc',unclassified:'#f1cf82',tertiary:'#e2919e',secondary:'#c08bd8',service:'#80b9ae',steps:'#ef8178'
}
function characterLabel(k,v){if(!v)return T('Unknown','Okänt');return characterLabels[k][v]?T(...characterLabels[k][v]):v}
function characterStats(x,k){
 const ids=[...new Set(x.segments.map(([id])=>id).filter(id=>wayTags[id]))]
 const loaded=ids.filter(id=>segmentMap.get(id)?.length>0).length
 const useLength=ids.length>0&&loaded===ids.length
 let groups=new Map(),length=0
 for(const id of ids){
  const v=wayTags[id][k]||'',m=useLength?segmentMap.get(id).length:0
  let row=groups.get(v)||{v,count:0,m:0}
  row.count++;row.m+=m;groups.set(v,row);length+=m
 }
 const denom=useLength?length:ids.length
 const rows=[...groups.values()].map(r=>({...r,percent:denom?100*(useLength?r.m:r.count)/denom:0})).sort((a,b)=>b.percent-a.percent||a.v.localeCompare(b.v))
 return {ids,loaded,useLength,length,rows}
}
const statNumber=(n,d=1)=>n.toLocaleString(locale(),{minimumFractionDigits:d,maximumFractionDigits:d})
function characterChart(x,k){
 const r=characterStats(x,k),title=k==='surface'?T('Surface','Underlag'):T('Way type','Vägtyp')
 const color=v=>v?(characterColors[v]||'#638ca0'):'#5b7080'
 const part=r.rows.map(a=>'<span style="flex:0 0 '+a.percent+'%;background:'+color(a.v)+'" title="'+esc(characterLabel(k,a.v)+' · '+statNumber(a.percent)+'%')+'"></span>').join('')
 const list=r.rows.map(a=>{
 let name=characterLabel(k,a.v),raw=a.v&&name!==a.v?' <code>'+esc(a.v)+'</code>':''
 let u='https://wiki.openstreetmap.org/wiki/'+(a.v&&!/[;,]/.test(a.v)?'Tag:'+e(k+'='+a.v):'Key:'+k)+'?uselang='+wikiLanguage()
 return '<div class="characterRow"><span><i style="background:'+color(a.v)+'"></i>'+link(u,name)+raw+'</span><span>'+(r.useLength?statNumber(a.m/1000,2)+' km':a.count+' '+T('seg.','seg.'))+'</span><b>'+statNumber(a.percent)+'%</b></div>'
 }).join('')
 return '<div class="characterChart"><h4>'+title+' <code>'+k+'=*</code></h4><div class="characterBar" role="img" aria-label="'+esc(title)+'">'+part+'</div>'+list+'</div>'
}
function characterBody(x){
 const r=characterStats(x,'surface')
 return '<div class="characterMeta fine">'+(r.useLength?T('Approx. {n} km · length-weighted','Ca {n} km · längdviktat').replace('{n}',statNumber(r.length/1000,2)):T('By number of segments · lengths unavailable','Efter antal segment · längd saknas')+' ('+r.loaded+'/'+r.ids.length+' '+T('geometries loaded','geometrier inlästa')+')')+' · '+T('tags: 29 Dec 2026','taggar: 29 dec 2026')+'</div>'+characterChart(x,'surface')+characterChart(x,'highway')
}
function characterPreview(x){
 const r=characterStats(x,'surface')
 return '<span class="fine">'+T('Surface','Underlag')+' · '+r.rows.slice(0,3).map(a=>esc(characterLabel('surface',a.v))+' '+statNumber(a.percent,0)+'%').join(' · ')+' · '+(r.useLength?T('by length','av längd'):T('by segment count','av segment'))+'</span>'
}
function characterSource(){return '<p class="fine">'+link(statisticsURL,T('SAT statistics and map','SAT-statistik och karta'))+' · '+link(statisticsIssue,'GitHub #299')+'</p>'}
function characterBlock(x){return '<div data-character="'+x.slug+'">'+characterBody(x)+'</div>'}
function refreshCharacters(){
 if(!['stages','stageInfo','plan'].includes(mode))return
 document.querySelectorAll('[data-character]').forEach(el=>{let x=S.find(s=>s.slug===el.dataset.character);if(x)el.innerHTML=characterBody(x)})
 document.querySelectorAll('[data-character-preview]').forEach(el=>{let x=S.find(s=>s.slug===el.dataset.characterPreview);if(x)el.innerHTML=characterPreview(x)})
}
