// Run: node --test flyby/tests/hike-persistence.test.cjs
// Test the shipped browser code with independent tabs and shared localStorage.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const path=require('node:path')
const source=fs.readFileSync(path.join(__dirname,'..','hike.js'),'utf8')
const legacy='sat-flyby-hike-v1',store='sat-flyby-hike-store'
const record=(id='example-a',rating=4,extra={})=>({id,kind:'tip',stage:'ingmarso',a:[18.79836,59.48102],date:'2026-12-31',comment:'Synthetic test',lang:'sv',rating,...extra})
const plain=x=>JSON.parse(JSON.stringify(x))
function browser(storage,shared=[]){
 const alerts=[]
 const context=vm.createContext({
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))},
  params:new URLSearchParams(shared.length?{hikeData:JSON.stringify(shared)}:{}),
  S:[{slug:'ingmarso',order:1,title:'Ingmarsö'}],P:[],O:[],
  T:(en,sv)=>en,URL,URLSearchParams,alert:msg=>alerts.push(msg),confirm:()=>true
 })
 vm.runInContext(source,context)
 const run=code=>vm.runInContext(code,context)
 const rows=()=>plain(run('hikeLocal'))
 const save=(...r)=>{context.input=r;return run('hikeSave(input.map(hikeValid))')}
 const remove=id=>{context.removeId=id;return run('hikeSave([],[removeId])')}
 return {run,rows,save,remove,alerts,context}
}
test('legacy migration keeps 1–5 ratings and pre-rating observations, then reloads',()=>{
 const rows=[...Array.from({length:5},(_,i)=>record('example-'+i,i+1)),record('no-rating',undefined,{rating:undefined})]
 const old=JSON.stringify(rows),storage=new Map([[legacy,old]])
 const a=browser(storage)
 assert.deepEqual(a.rows().map(r=>r.rating),[1,2,3,4,5,null])
 assert.equal(JSON.parse(storage.get(store)).schema,2)
 assert.equal(storage.get(legacy),old)
 // A pre-rating app normalises/saves the same legacy key and drops ratings.
 storage.set(legacy,JSON.stringify(rows.map(({rating,...r})=>r)))
 assert.deepEqual(browser(storage).rows().map(r=>r.rating),[1,2,3,4,5,null])
})
test('unrated old link or old GeoJSON cannot erase an existing rating',()=>{
 const r=record(),storage=new Map([[legacy,JSON.stringify([r])]])
 const old={...r,comment:'Changed old comment',rating:null}
 const a=browser(storage,[old])
 assert.equal(a.run('hikePendingEntries().length'),1)
 assert.equal(a.run('hikeSave(hikePendingEntries())'),true)
 assert.equal(browser(storage).rows()[0].rating,4)
 assert.equal(browser(storage).rows()[0].comment,old.comment)
})
test('older unrated link is not a conflict if all other data matches',()=>{
 const r=record(),storage=new Map([[legacy,JSON.stringify([r])]])
 const a=browser(storage,[{...r,rating:undefined}])
 assert.equal(a.run('hikePendingEntries().length'),0)
})
test('an original rated old link can restore an unrated local entry',()=>{
 const r=record(),storage=new Map([[legacy,JSON.stringify([{...r,rating:null}])]])
 const a=browser(storage,[r])
 assert.equal(a.run('hikeSave(hikePendingEntries())'),true)
 assert.equal(browser(storage).rows()[0].rating,4)
})
test('deliberate rating change and clear survive and stale shares cannot reverse them',()=>{
 const storage=new Map(),a=browser(storage),r=record()
 const early='2026-12-29T12:00:00Z',late='2026-12-30T12:00:00Z'
 assert.equal(a.save({...r,rating:5,ratingUpdatedAt:early}),true)
 assert.equal(a.save({...r,rating:2,ratingUpdatedAt:late}),true)
 assert.equal(a.save({...r,rating:5,ratingUpdatedAt:early}),true)
 assert.equal(a.rows()[0].rating,2)
 assert.equal(a.save({...r,rating:null,ratingUpdatedAt:'2026-12-31T12:00:00Z'}),true)
 assert.equal(a.save({...r,rating:5,ratingUpdatedAt:late}),true)
 assert.equal(a.save(r),true)
 assert.equal(browser(storage).rows()[0].rating,null)
 assert.equal(a.rows()[0].ratingUpdatedAt,'2026-12-31T12:00:00.000Z')
})
test('stale tab only writes affected rows and preserves fields added by future apps',()=>{
 const storage=new Map([[legacy,JSON.stringify([record()])]])
 const a=browser(storage),b=browser(storage)
 assert.equal(b.save(record('example-b',5)),true)
 const current=JSON.parse(storage.get(store));current.entries[1].futureField={value:'keep this'};storage.set(store,JSON.stringify(current))
 assert.equal(a.save(record('example-a',4,{comment:'Changed'})),true)
 assert.equal(browser(storage).rows().length,2)
 assert.equal(browser(storage).rows().find(r=>r.id==='example-b').rating,5)
 assert.deepEqual(JSON.parse(storage.get(store)).entries[1].futureField,{value:'keep this'})
 assert.equal(a.remove('example-a'),true)
 assert.deepEqual(browser(storage).rows().map(r=>r.id),['example-b'])
})
test('rating is serialised in GeoJSON, shared JSON and the edit form record',()=>{
 const storage=new Map(),a=browser(storage)
 a.context.d=record()
 a.context.input={get:k=>({position:'keep',date:'2026-12-31',rating:'3',comment:'Synthetic',lang:'sv'}[k]||''),getAll:()=>[]}
 const changed=plain(a.run("hikeBuildRecord(d,input,null,null,d.id)"))
 assert.equal(changed.rating,3)
 assert.ok(changed.ratingUpdatedAt)
 assert.equal(a.save(changed),true)
 const roundTrip=plain(a.run('hikeParse(hikeGeoJSON(hikeLocal))'))
 assert.deepEqual(roundTrip,a.rows())
 assert.deepEqual(browser(new Map(),roundTrip).run('hikeIncoming[0].rating'),3)
 a.context.d=changed
 a.context.input={get:k=>({position:'keep',date:'2026-12-31',rating:'',comment:'Synthetic',lang:'sv'}[k]||''),getAll:()=>[]}
 const cleared=plain(a.run('hikeBuildRecord(d,input,null,null,d.id)'))
 assert.equal(cleared.rating,null)
 assert.ok(cleared.ratingUpdatedAt)
})
test('unsupported or damaged canonical store is not silently replaced',()=>{
 for(const bad of ['{broken',JSON.stringify({schema:9,entries:[record()]}),JSON.stringify({schema:2,entries:[{id:'bad'}]})]){
  const storage=new Map([[legacy,JSON.stringify([record()])],[store,bad]])
  const a=browser(storage)
  assert.equal(a.save(record('example-b',5)),false)
  assert.equal(storage.get(store),bad)
  assert.equal(a.alerts.length,1)
 }
})
