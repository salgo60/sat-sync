/* Global search of the bundled stage and POI snapshots. No new API calls. */
const searchLabels={
 sv:['Sök','Sök i hela leden','Namn, kategori, etapp, SAT-ID, OSM-ID eller QID','Etapper','Platser','träffar','Skriv för att söka i hela leden.','Inga träffar. Prova t.ex. Möja, toalett eller ett ID.','Visa fler','Rensa','Alla etapper','Visar'],
 en:['Search','Search the entire trail','Name, category, stage, SAT ID, OSM ID or QID','Stages','Places','matches','Type to search the entire trail.','No matches. Try a place, category or ID.','Show more','Clear','All stages','Showing'],
 de:['Suche','Den gesamten Weg durchsuchen','Name, Kategorie, Etappe, SAT-ID, OSM-ID oder QID','Etappen','Orte','Treffer','Suchbegriff eingeben.','Keine Treffer. Name, Kategorie oder ID versuchen.','Mehr anzeigen','Löschen','Alle Etappen','Angezeigt'],
 fr:['Rechercher','Rechercher sur tout le sentier','Nom, catégorie, étape, ID SAT, OSM ou QID','Étapes','Lieux','résultats','Saisissez une recherche.','Aucun résultat. Essayez un nom, une catégorie ou un ID.','Voir plus','Effacer','Toutes les étapes','Affichage'],
 fi:['Haku','Hae koko reitiltä','Nimi, luokka, etappi, SAT-ID, OSM-ID tai QID','Etapit','Paikat','osumaa','Kirjoita hakusana.','Ei osumia. Kokeile nimeä, luokkaa tai tunnistetta.','Näytä lisää','Tyhjennä','Kaikki etapit','Näytetään'],
 no:['Søk','Søk langs hele stien','Navn, kategori, etappe, SAT-ID, OSM-ID eller QID','Etapper','Steder','treff','Skriv for å søke.','Ingen treff. Prøv navn, kategori eller ID.','Vis flere','Tøm','Alle etapper','Viser'],
 nl:['Zoeken','Zoek op het hele pad','Naam, categorie, etappe, SAT-ID, OSM-ID of QID','Etappes','Plaatsen','resultaten','Typ om te zoeken.','Geen resultaten. Probeer naam, categorie of ID.','Meer tonen','Wissen','Alle etappes','Getoond'],
 zh:['搜索','搜索整条步道','名称、类别、路段、SAT ID、OSM ID 或 QID','路段','地点','条结果','输入关键词搜索。','没有结果，请尝试名称、类别或 ID。','显示更多','清除','全部路段','显示']
};
const gsText=i=>(searchLabels[lang]||searchLabels.en)[i];
const gsNorm=v=>String(v??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function gsQuery(v){
 const s=String(v??'').trim();
 try{const u=new URL(s);if(/(^|\.)openstreetmap\.org$/.test(u.hostname))return gsNorm(u.pathname);if(/(^|\.)wikidata\.org$/.test(u.hostname))return gsNorm(u.pathname.split('/').pop());if(/(^|\.)stockholmarchipelagotrail\.com$/.test(u.hostname))return gsNorm(u.searchParams.get('id')||decodeURIComponent(u.pathname.split('/').pop()));}catch{}
 return gsNorm(s);
}
function globalSearchButton(){return '<button type="button" class="globalSearchButton" aria-label="'+esc(gsText(0))+'" title="'+esc(gsText(1))+'" onclick="show(\'globalSearch\')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><span>'+esc(gsText(0))+'</span></button>'}
let gsValue='',gsLimit=50,gsResultRows=[],gsCacheLanguage='',gsIndex=[];
function gsBuild(){
 if(gsCacheLanguage===lang)return gsIndex;
 const stageMap=new Map(S.map((s,i)=>[s.slug,{s,i}]));
 const all=S.map((s,i)=>({kind:'stage',i,title:s.title,stage:s.title,id:s.sat_id,ids:[s.sat_id,s.wikidata_q,'relation/'+s.osm_relation],terms:[s.title,s.slug,gsText(3)]}));
 for(const p of POI_CATALOG.rows){
  const stageInfo=stageMap.get(p.s),pair=POI_CATEGORIES[p.c]||[],categories=[p.c,...pair,categoryLabel(p.c)];
  if(p.c==='toilet'||p.c==='Toalett')categories.push('wc');
  if(['Badplats','beach'].includes(p.c))categories.push('bada badplatser beach swimming');
  if(['Dricksvatten','water'].includes(p.c))categories.push('dricksvatten vatten drinking water');
  if(['Väderskydd vid hållplats','Övrigt väderskydd'].includes(p.c))categories.push('väntkur waiting shelter');
  all.push({kind:'poi',id:p.id,title:nm(p),stage:stageInfo?.s.title||'',stageIndex:stageInfo?.i,category:categoryLabel(p.c),source:p.sourceFlags.join(' + '),ids:[p.id,p.osm,p.q,...p.osms,...p.qs,...p.refs.filter(r=>r!=='unknown')],terms:[p.n,p.en,p.s,stageInfo?.s.title,...categories,p.co,p.wp]});
 }
 gsIndex=all.map(r=>({...r,ids:r.ids.filter(Boolean),titleNorm:gsNorm(r.title),idsNorm:r.ids.filter(Boolean).map(gsNorm),words:gsNorm([...r.terms,...r.ids].filter(Boolean).join(' '))}));
 gsCacheLanguage=lang;return gsIndex;
}
function gsMatches(value){
 const q=gsQuery(value),tokens=q.split(' ').filter(Boolean);
 const idx=gsBuild();if(!tokens.length)return idx.filter(r=>r.kind==='stage').map(r=>({...r,score:0}));
 return idx.filter(r=>tokens.every(t=>r.words.includes(t))).map(r=>({...r,score:r.idsNorm.includes(q)?1000:r.titleNorm===q?(r.kind==='stage'?910:900):r.titleNorm.startsWith(q)?700:r.titleNorm.includes(q)?500:r.kind==='stage'?400:100})).sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title,locale())||a.id.localeCompare(b.id));
}
function openGlobalSearch(){
 mode='globalSearch';markWay();panel.hidden=false;if(playing)toggle();selected='';wikiSelected='';grillSelected='';mapiSelected='';
 box(esc(gsText(1)),'<div class="globalSearchForm"><label for="globalSearchInput" class="fine">'+esc(gsText(2))+'</label><div class="row"><input id="globalSearchInput" type="search" autocomplete="off" placeholder="'+esc(gsText(0))+'…" value="'+esc(gsValue)+'" oninput="globalSearchChanged(this.value)" aria-controls="globalSearchResults"><button type="button" onclick="clearGlobalSearch()">'+esc(gsText(9))+'</button></div><p class="fine">'+S.length+' '+esc(gsText(3).toLowerCase())+' · '+POI_CATALOG.rows.length.toLocaleString(locale())+' '+esc(gsText(4).toLowerCase())+'</p></div><p id="globalSearchCount" role="status" aria-live="polite"></p><div id="globalSearchResults"></div>');
 renderGlobalResults();url();$('#globalSearchInput').focus({preventScroll:true});
}
function globalSearchChanged(v){gsValue=v;gsLimit=50;renderGlobalResults()}
function clearGlobalSearch(){gsValue='';gsLimit=50;$('#globalSearchInput').value='';renderGlobalResults();$('#globalSearchInput').focus()}
function moreGlobalResults(){gsLimit+=50;renderGlobalResults()}
function renderGlobalResults(){
 const all=gsMatches(gsValue),typing=Boolean(gsQuery(gsValue));gsResultRows=all.slice(0,gsLimit);
 $('#globalSearchCount').textContent=typing?all.length.toLocaleString(locale())+' '+gsText(5)+(all.length>gsLimit?' · '+gsText(11)+' '+gsLimit:''):gsText(6);
 $('#globalSearchResults').innerHTML=gsResultRows.length?gsResultRows.map((r,i)=>'<button type="button" class="globalResult" onclick="openGlobalResult('+i+')"><span class="globalResultIcon" aria-hidden="true">'+ic(r.kind==='stage'?'map':'pin')+'</span><span class="globalResultText"><strong>'+esc(r.title)+'</strong><span class="fine">'+esc(r.kind==='stage'?gsText(3)+' · '+S[r.i].distance_km+' km':[r.stage,r.category,r.source].filter(Boolean).join(' · '))+'</span><span class="fine globalResultId">'+esc(r.id)+'</span></span><span aria-hidden="true">›</span></button>').join('')+(all.length>gsLimit?'<button class="globalMore" type="button" onclick="moreGlobalResults()">'+esc(gsText(8))+'</button>':''):'<p class="fine">'+esc(gsText(7))+'</p>';
}
function openGlobalResult(i){
 const r=gsResultRows[i];if(!r)return;
 if(r.kind==='stage'){go(r.i,false);return}
 const p=poiCatalogGet(r.id);if(!p)return;
 closePane();
 if(p.a)focusPoi(p.id);else if(!flying&&r.stageIndex!==undefined)go(r.stageIndex,false);
 detail(p.id);
}
