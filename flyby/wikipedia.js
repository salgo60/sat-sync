// Short, attributed Wikipedia lead excerpts on demand. No bulk article downloads.
// SAT IDs are reconciled via P14545; the exact Wikidata item or explicit OSM
// wikipedia tag supplies the sitelink. Original article text is not translated.
const wikiResolved=new Map()
const wikipediaSites=Object.values(LANGS).map(l=>l.wiki)
function articleFromURL(raw){
 try{let u=new URL(raw),m=u.hostname.match(/^([a-z][a-z0-9-]*)\.wikipedia\.org$/)
  if(u.protocol!=='https:'||!m||!u.pathname.startsWith('/wiki/'))return null
  return {code:m[1],title:decodeURIComponent(u.pathname.slice(6)).replaceAll('_',' '),url:u.origin+u.pathname}
 }catch{return null}
}
function articleFromTitle(code,title){
 if(!/^[a-z][a-z0-9-]*$/.test(code)||typeof title!=='string'||!title.trim())return null
 return {code,title,url:'https://'+code+'.wikipedia.org/wiki/'+e(title.replaceAll(' ','_'))}
}
function wikiCandidates(p,q,w){
 let out={...p.wikiArticles}
 for(let code of wikipediaSites){let a=articleFromURL(w?.[code]);if(a&&a.code===code)out[code]=a}
 let wp=p.wikiLayer?null:obj(p)?.wp||p.wp
 if(typeof wp==='string'){let k=wp.indexOf(':'),a=articleFromTitle(wp.slice(0,k),wp.slice(k+1));if(a&&!out[a.code])out[a.code]=a}
 return out
}
function preferredWikiLink(p,q,w){
 const cached=wikiResolved.get((p.q||p.id)+'|'+lang);if(cached)return cached.url
 let a=wikiCandidates(p,q,w)
 return wikipediaOrder(a)[0]?.url
}
async function resolveWiki(p,chosen){
 let o=obj(p),rows=WD[p.id]||[],q=p.q||o?.q||(rows.length===1?rows[0].q:null)
 let w=rows.find(x=>x.q===q),candidates=wikiCandidates(p,q,w)
 const order=[...new Set([LANGS[chosen].wiki,'sv','en'])]
 // If no already-confirmed preferred sitelink, obtain all eight in one
 // cached Wikidata request and verify that the entity carries this SAT ID.
 if(!candidates[order[0]]&&(!p.wikiLayer||wikiLayerState!=='done')&&/^Q[1-9]\d*$/.test(q||'')){
  try{
   let url='https://www.wikidata.org/w/api.php?origin=*&action=wbgetentities&format=json&props=claims%7Csitelinks&sitefilter='+e(wikipediaSites.map(code=>code+'wiki').join('|'))+'&ids='+e(q)
   let entity=(await get(url)).entities?.[q]
   let confirmed=entity?.claims?.P14545?.some(c=>c.rank!=='deprecated'&&c.mainsnak?.datavalue?.value===p.id)
   if(confirmed||w)for(let code of wikipediaSites){let a=articleFromTitle(code,entity?.sitelinks?.[code+'wiki']?.title);if(a)candidates[code]=a}
  }catch{}
 }
 return wikipediaOrder(candidates,order[0])
}
async function wikipediaExtract(article){
 let u='https://'+article.code+'.wikipedia.org/w/api.php?origin=*&action=query&format=json&formatversion=2&redirects=1&prop=extracts%7Cinfo&inprop=url&exintro=1&explaintext=1&exsentences=2&titles='+e(article.title)+(article.code==='zh'?'&variant=zh-hans':'')
 let response=await get(u),page=response.query?.pages?.[0]
 if(!page||page.missing||typeof page.extract!=='string'||!page.extract.trim())return null
 let canonical=articleFromURL(page.fullurl)||article
 return {...canonical,title:page.title||article.title,extract:page.extract.trim()}
}
async function hydrateWikipedia(){
 let root=panel.querySelector('.wikiExcerpt');if(!root||root.dataset.loading||mode!=='detail')return
 let p=wikiActivePoint()||P.find(x=>x.id===root.dataset.poi)||O.find(x=>x.id===root.dataset.poi)
 if(!p)return
 let chosen=lang;root.dataset.loading='1'
 try{
  let articles=await resolveWiki(p,chosen)
  if(!root.isConnected||lang!==chosen||mode!=='detail'||selected!==p.id)return
  if(!articles.length)return
  for(let article of articles){
   let result
   try{result=await wikipediaExtract(article)}catch{continue}
   if(!root.isConnected||lang!==chosen||mode!=='detail'||selected!==p.id)return
   if(!result)continue
   wikiResolved.set((p.q||p.id)+'|'+chosen,result)
   let sourceLang=LANGS[result.code]?.name||result.code,history=result.url+'?action=history'
   root.innerHTML='<h3>'+esc(T('From Wikipedia','Från Wikipedia'))+'</h3><p lang="'+esc(result.code==='zh'?'zh-Hans':result.code)+'">'+esc(result.extract)+'</p><p>'+link(result.url,T('Read more','Läs mer')+' · '+result.title)+'</p><div class="fine">'+esc(T('Source language','Källspråk'))+': '+esc(sourceLang)+' · '+link(history,T('Wikipedia contributors','Wikipedias bidragsgivare'))+' · '+link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')+'</div>'
   root.hidden=false
   let links=panel.querySelector('.poiSourceLinks');if(links)links.innerHTML=sources(p)
   return
  }
  if(root.isConnected){root.innerHTML='<p class="fine">'+esc(T('Wikipedia excerpt unavailable','Wikipedia-utdrag ej tillgängligt'))+' · '+link(articles[0].url,'Wikipedia')+'</p>';root.hidden=false}
 }finally{if(root.isConnected)delete root.dataset.loading}
}