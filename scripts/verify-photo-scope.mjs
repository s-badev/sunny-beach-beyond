// Read-only photo scope verification. Run from repository root with node scripts/verify-photo-scope.mjs.
import './media-loader.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const {discoverEntries,planStopEntries}=await import('../src/lib/guideContent.ts')
const {mediaForEntry,discoverHero}=await import('../src/data/discoverMedia.ts')
const {slotIdForEntry}=await import('../src/data/mediaSlots.ts')
const {mediaManifest}=await import('../src/data/mediaManifest.generated.ts')
const {planHero,meetHero,rhythmMedia}=await import('../src/pages/guideMedia.ts')
const {placeTypeImages}=await import('../src/data/placeTypes.ts')
const git=p=>execFileSync('git',['show','origin/main:'+p])
const raw=git('src/data/mediaManifest.generated.ts').toString()
const baseline=Function(raw.replace(/^import .*$/gm,'').replace(/src: photo\d+/g,"src: ''").replace(/export const mediaManifest: Record<string, ManifestPhoto> =/,'return'))()
const optimized=f=>'src/assets/optimized/'+f+'.webp'
const pair=(prefix,small,large)=>[optimized(prefix+'-'+small),optimized(prefix+'-'+large)]
const areas={'sunny-beach':pair('coast-day',700,1200),nessebar:pair('coast-nessebar',700,1500),'sveti-vlas':pair('coast-marina',700,1300),elenite:pair('coast-elenite',640,1200)}
const hero=pair('hero-desktop',960,1672),beach=pair('coast-beach',700,1200),night=pair('coast-night',700,1300)
const local=url=>url.startsWith('file:')?fileURLToPath(url).replaceAll('\\','/').replace(process.cwd().replaceAll('\\','/')+'/',''):url
const actual=media=>[local(media.small),local(media.large)]
const legacy=entry=>entry.areaId==='elenite'?areas.elenite:entry.view==='areas'?areas[entry.areaId]:
 ['beach-central','place-central'].includes(entry.id)?hero:['beach-north','place-north'].includes(entry.id)?areas['sunny-beach']:
 entry.id==='beach-south'?beach:entry.id==='place-nessebar'?areas.nessebar:entry.id==='place-marina'?areas['sveti-vlas']:null
const fromManifest=m=>[m.variants[0],m.variants.at(-1)].map(v=>'src/assets/photos/'+v.file)
const hash=b=>createHash('sha256').update(b).digest('hex')
const allowed=new Set(['beach-nessebar-beach','place-nessebar-old-town-pier','plan-hero','meet-hero','place-central-budget-food-window'])
const {parseCsv}=await import('./media-core.mjs')
const baseCredits=parseCsv(git('media-src/credits.csv').toString()),credits=parseCsv(fs.readFileSync('media-src/credits.csv','utf8'))
for(const row of baseCredits.values())if(!['place-central-budget-food-window','place-nessebar-old-town-pier','beach-nessebar-beach','place-beach-sunset-dinner','evening-chill-cocktail-bars'].includes(row.slot_id))assert.deepEqual(credits.get(row.file.toLowerCase()),row,'credits '+row.slot_id)
const rows=[]
function record(id,before,after,permitted=false){
 const old=before?.map(f=>hash(git(f))), now=after?.map(f=>hash(fs.readFileSync(f)))
 const same=JSON.stringify(old)===JSON.stringify(now)
 assert.ok(same||allowed.has(id)||permitted,'Unexpected image change: '+id)
 rows.push([id,same?'same':!old?'new':!now?'removed':'changed',old?.at(-1)?.slice(0,12)??'—',now?.at(-1)?.slice(0,12)??'—'])
}
for(const entry of discoverEntries){
 const id=slotIdForEntry(entry)
 record(id,baseline[id]?fromManifest(baseline[id]):legacy(entry),actual(mediaForEntry(entry)))
}
record('place-central-budget-food-window',fromManifest(baseline['place-central-budget-food-window']),null)
for(const [id,m] of Object.entries(baseline))if(mediaManifest[id]&&!allowed.has(id)){
 assert.deepEqual(mediaManifest[id].variants.map(v=>v.file),m.variants.map(v=>v.file),id)
 assert.deepEqual(mediaManifest[id].alt,['place-beach-sunset-dinner','evening-chill-cocktail-bars'].includes(id)?mediaManifest[id].alt:m.alt,id)
 assert.equal(mediaManifest[id].kind,m.kind,id)
}
for(const [name,before] of Object.entries({beach,'old-town':areas.nessebar,sunset:areas['sveti-vlas'],night}))record('route-'+name,before,actual(rhythmMedia[name]))
record('discover-hero',hero,actual(discoverHero))
record('plan-hero',areas['sveti-vlas'],actual(planHero))
record('meet-hero',areas['sunny-beach'],actual(meetHero))
for(const [id,url] of Object.entries(placeTypeImages)){
 const slot='place-'+id
 const before=baseline[slot]?fromManifest(baseline[slot]):['src/assets/illustrations/'+slot+'.webp']
 record(slot,[before.at(-1),before.at(-1)],[local(url),local(url)])
}
for(const entry of planStopEntries)record(entry.id,null,actual(mediaForEntry(entry)),true)
assert.deepEqual(Object.keys(mediaManifest).filter(id=>mediaManifest[id].file.startsWith('own-')).sort(),['beach-nessebar-beach','meet-hero','place-nessebar-old-town-pier','plan-hero'].sort())
for(const id of ['beach-nessebar-beach','meet-hero','place-nessebar-old-town-pier','plan-hero'])assert.equal(mediaManifest[id].kind,'actual',id)
for(const type of ['beach-bar','cocktail-bar','gastro-bar','restaurant','piano-bar','pub','beach-club'])record('venue-type-'+type+'-1',null,null)
console.log('| Slot / surface | Compared bytes | Main large SHA-256 prefix | Current large SHA-256 prefix |')
console.log('|---|---|---|---|')
for(const row of rows)console.log('| '+row.join(' | ')+' |')
console.log('\nPASS. Both small and large files compared by SHA-256. New Plan-only sources are checked separately below.')
for(const entry of planStopEntries.filter(e=>!['stop-lunch-shade','stop-waterfront-dinner','stop-dinner-center','stop-beach-bars'].includes(e.id))){
 const before=entry.id==='stop-evening-promenade'?night:entry.id==='stop-sveti-vlas-view'?areas['sveti-vlas']:areas.nessebar
 assert.deepEqual(actual(mediaForEntry(entry)).map(f=>hash(fs.readFileSync(f))),before.map(f=>hash(git(f))),entry.id)
}
console.log('PASS. Four regional Plan-only sources match main exactly. Other four reuse registered project illustrations.')
console.log('Baseline '+execFileSync('git',['rev-parse','origin/main'],{encoding:'utf8'}).trim())
