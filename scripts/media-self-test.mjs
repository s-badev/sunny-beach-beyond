// Historical browser-intake suite, adapted for the optional provenance_note column.
// Authorized synthetic artifacts only. No downloaded or owner-provided files touched.
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import sharp from 'sharp'
sharp.cache(false)
import { browser, sleep } from '../docs/creative-pass/browser.mjs'
const root = fileURLToPath(new URL('../', import.meta.url)), slot = 'place-central-budget-food-window'
const csv = path.join(root, 'media-src/credits.csv'), manifest = path.join(root, 'src/data/mediaManifest.generated.ts')
const inbox = path.join(root, 'media-src/inbox'), originals = path.join(root, 'media-src/originals'), photos = path.join(root, 'src/assets/photos')
const files = [slot + '.PNG', 'sunny-self-test-unknown.png', 'evening-live-music.png']
const beforeCsv = await fs.readFile(csv), beforeManifest = await fs.readFile(manifest)
await fs.mkdir(photos,{recursive:true})
const beforePhotos = new Set(await fs.readdir(photos)), created = [], checks = [], logs = []
let b
const check = (name, pass, evidence) => { checks.push({name, pass: !!pass, evidence}); if (!pass) throw Error(name + ': ' + JSON.stringify(evidence)) }
function run(args) {
  const r = spawnSync(process.execPath, args, {cwd:root,encoding:'utf8',windowsHide:true})
  logs.push({command:['node',...args].join(' '),exit:r.status,output:r.stdout+r.stderr})
  check(args.join(' ')+' exit',r.status===0,r.stdout+r.stderr); return r.stdout
}
async function ownRemove(file) {
  const resolved = path.resolve(file)
  if (![inbox, originals, photos].some(dir => resolved.startsWith(path.resolve(dir)+path.sep))) throw Error('Unsafe fixture cleanup path')
  for(let attempt=0;attempt<10;attempt++) {
    try { await fs.unlink(resolved); return } catch(e) {
      if(e.code==='ENOENT') return
      if(e.code!=='EBUSY'||attempt===9)throw e
      await sleep(200)
    }
  }
}
try {
  await fs.mkdir(inbox,{recursive:true}); await fs.mkdir(originals,{recursive:true})
  for(const file of files) for(const dir of [inbox, originals]) {
    if(await fs.stat(path.join(dir,file)).then(()=>true,()=>false)) throw Error('Fixture name already exists: '+file)
  }
  const fixture = await sharp({create:{width:1600,height:1200,channels:3,background:{r:60,g:120,b:150}}}).withMetadata().png().toBuffer()
  for(const file of files) {const p=path.join(inbox,file);await fs.writeFile(p,fixture);created.push(p)}
  b=await browser(); await b.viewport(390); await b.nav('/discover?view=places'); await b.lang('en')
  const geometry = () => b.evaluate("(()=>{const e=document.querySelector('#guide-trigger-place-simple-food .media-slot'),r=e.getBoundingClientRect();return {w:r.width,h:r.height}})()")
  const before = await geometry()
  const noteColumn = beforeCsv.toString().split(/\r?\n/)[0].endsWith(',provenance_note') ? ',' : ''
  await fs.appendFile(csv, `${beforeCsv.toString().endsWith('\n')?'':'\n'}${files[0]},illustrative,SYNTHETIC TEST ONLY,own,local synthetic fixture,Temporary self-test only,Синтетична тестова повърхност,Synthetic test surface${noteColumn}\n`)
  const output=run(['scripts/media.mjs','sync']), report=JSON.parse(output.slice(output.indexOf('{')))
  check('published case-insensitive slot', report.published.length===1&&report.published[0].slot===slot,report)
  check('unknown left untouched with suggestions',report.unmatched.some(f=>f.file===files[1]&&f.suggestions.length===3),report)
  check('missing credits held',report.held.some(f=>f.file===files[2]&&f.reason==='Missing credits row'),report)
  for(const file of files.slice(1)) check(file+' unchanged',Buffer.compare(await fs.readFile(path.join(inbox,file)),fixture)===0)
  created.push(path.join(originals,files[0]))
  const generated=(await fs.readdir(photos)).filter(f=>!beforePhotos.has(f))
  check('four WebP variants',generated.length===4&&generated.every(f=>f.startsWith(slot+'-')&&f.endsWith('.webp')),generated)
  for(const file of generated) {created.push(path.join(photos,file));const m=await sharp(path.join(photos,file)).metadata();check(file+' stripped EXIF',!m.exif&&!m.xmp&&!m.iptc,m)}
  run(['scripts/media.mjs','check'])
  const built=spawnSync('cmd.exe',['/d','/s','/c','npm.cmd run build'],{cwd:root,encoding:'utf8',windowsHide:true})
  logs.push({command:'npm.cmd run build (synthetic)',exit:built.status,output:built.stdout+built.stderr});check('synthetic production build',built.status===0,built.stderr)
  await b.nav('/discover?view=places');await b.lang('en');await sleep(400)
  const after=await geometry();check('slot geometry unchanged',Math.abs(before.w-after.w)<.1&&Math.abs(before.h-after.h)<.1,{before,after})
  for(const language of ['bg','en']) for(const width of [360,1440]) {
    await b.viewport(width);await b.nav('/discover?view=places');await b.lang(language)
    await b.evaluate("document.querySelector('#guide-trigger-place-simple-food').scrollIntoView({block:'center'})")
    await b.wait("document.querySelector('#guide-trigger-place-simple-food img')?.naturalWidth>0")
    const card=await b.evaluate("(()=>{const i=document.querySelector('#guide-trigger-place-simple-food img');return {naturalWidth:i.naturalWidth,widths:[...i.srcset.matchAll(/(\\d+)w(?=,|$)/g)].map(m=>Number(m[1])),alt:i.alt}})()")
    check(`${language}/${width} delivered card`,card.naturalWidth>0&&card.widths.join(',')==='640,960,1280,1600'&&card.alt.includes(language==='bg'?'Синтетична':'Synthetic'),card)
    await b.evaluate("document.querySelector('#guide-trigger-place-simple-food').click()")
    await b.wait("document.querySelector('dialog')?.open");await sleep(300)
    await b.wait("document.querySelector('dialog img')?.naturalWidth>0")
    check(`${language}/${width} delivered dialog`,await b.evaluate("document.querySelector('dialog img').naturalWidth>0&&[...document.querySelector('dialog img').srcset.matchAll(/(\\d+)w(?=,|$)/g)].map(m=>Number(m[1])).join(',')==='640,960,1280,1600'"))
  }
} catch(error) { checks.push({name:'self-test error',pass:false,evidence:error.message}); process.exitCode=1 }
finally {
  b?.close()
  // The only restored files are exact byte snapshots of this self-test's two edits.
  await fs.writeFile(csv,beforeCsv);await fs.writeFile(manifest,beforeManifest)
  const leftover=(await fs.readdir(photos)).filter(f=>!beforePhotos.has(f)&&f.startsWith(slot+'-'))
  for(const file of leftover) created.push(path.join(photos,file))
  for(const file of new Set(created)) await ownRemove(file)
  check('CSV restored byte-for-byte',Buffer.compare(await fs.readFile(csv),beforeCsv)===0)
  check('manifest restored byte-for-byte',Buffer.compare(await fs.readFile(manifest),beforeManifest)===0)
  check('no fixture assets retained',(await fs.readdir(photos)).every(f=>beforePhotos.has(f)))
  run(['scripts/media.mjs','check'])
  await fs.writeFile(path.join(root,'docs/creative-pass/media-self-test.json'),JSON.stringify({date:new Date().toISOString(),tool:{node:process.version,sharp:sharp.versions.sharp},checks,logs},null,2)+'\n')
  console.log(`${checks.filter(c=>c.pass).length}/${checks.length} self-test checks; fixture artifacts removed`)
}
