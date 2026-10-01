// Detector/rules/transaction tests only. No browser, download or signature validator.
import fs from 'node:fs/promises'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import sharp from 'sharp'
import { root,inbox,originals,photos,csvPath,manifestPath,columns,mediaSlots,parseCsv,readManifest,renderManifest,sync,check,stageBackfills,aiIllustrativeSlots,exists,list } from './media-core.mjs'
import { observe,sha256,imagesUnder,relative,completeProvenance } from './media-provenance.mjs'

const primary='place-central-budget-food-window', secondary='place-nessebar-old-town-pier', extra='evening-live-music', illustration='venue-type-pub-1'
const beforeCsv=await fs.readFile(csvPath),beforeManifest=await fs.readFile(manifestPath),baseManifest=await readManifest()
const checks=[],logs=[],owned=new Set(),beforeImages=new Map()
const reportPath=path.join(root,'docs/media-provenance-self-test.json')
const assert=(name,pass,evidence)=>{checks.push({name,pass:!!pass,...(evidence===undefined?{}:{evidence})});if(!pass)throw Error(name)}
const credit=(file,kind='actual',note='')=>({file,kind,author:'SYNTHETIC TEST ONLY',license:'own',source_url:'local synthetic fixture',changes:'Temporary detector/rules fixture only',alt_bg:'Синтетична тестова повърхност',alt_en:'Synthetic test surface',provenance_note:note})
const csvCell=value=>'"'+String(value??'').replaceAll('"','""')+'"'
async function setCredits(rows){await fs.writeFile(csvPath,Buffer.concat([beforeCsv,Buffer.from((beforeCsv.toString().endsWith('\n')?'':'\n')+rows.map(row=>columns.map(key=>csvCell(row[key])).join(',')).join('\n')+'\n')]))}
async function put(file,buffer){const target=path.join(inbox,file);if(await exists(target)&&!owned.has(target))throw Error('Existing fixture target: '+file);owned.add(target);await fs.writeFile(target,buffer,{flag:await exists(target)?'w':'wx'});return target}
async function remove(file){if(!owned.has(file))throw Error('Refusing cleanup of an unowned file');await fs.unlink(file).catch(error=>{if(error.code!=='ENOENT')throw error})}
function reserveOutputs(id,file,buffer){
  owned.add(path.join(originals,file))
  for(const width of [640,960,1280,1600])owned.add(path.join(photos,`${id}-${sha256(buffer).slice(0,12)}-${width}.webp`))
}
async function credits(){return parseCsv(await fs.readFile(csvPath,'utf8'))}
async function intake(manifest=baseManifest){return sync(structuredClone(manifest),await credits())}
function cli(args){const result=spawnSync(process.execPath,['scripts/media.mjs',...args],{cwd:root,encoding:'utf8',windowsHide:true});logs.push({command:'node scripts/media.mjs '+args.join(' '),exit:result.status,output:result.stdout+result.stderr});return result}
async function noStage(){return !(await fs.readdir(photos)).some(name=>name.startsWith('.media-stage-'))&&!(await fs.readdir(path.dirname(manifestPath))).some(name=>/^mediaManifest\.generated\.ts\..+\.tmp$/.test(name))}
async function writeManifest(manifest){await fs.writeFile(manifestPath,renderManifest(manifest))}

try {
  // Never run intake tests alongside pending owner uploads or into an existing reserved slot.
  if((await list(inbox)).length)throw Error('Inbox must be empty before synthetic self-test')
  for(const id of [primary,secondary,extra,illustration])if(baseManifest[id])throw Error('Fixture slot already published: '+id)
  for(const directory of ['src/assets','public','media-src'])for(const file of await imagesUnder(path.join(root,directory)))beforeImages.set(file,sha256(await fs.readFile(file)))
  for(const directory of [inbox,originals,photos])await fs.mkdir(directory,{recursive:true})
  for(const id of [primary,secondary,extra,illustration])for(const directory of [inbox,originals])if(await exists(path.join(directory,id+'.png')))throw Error('Fixture filename already exists: '+id)
  const fixture=await sharp({create:{width:1600,height:1200,channels:3,background:{r:63,g:114,b:142}}}).withMetadata().png().toBuffer()
  const raw=observe(fixture,'source')
  assert('markerless synthetic source observation',raw.aiOriginDeclaration==='not-found'&&!raw.c2paPresent&&raw.signatureValidation==='not-performed'&&raw.sourceSha256===sha256(fixture)&&raw.sourceBytes===fixture.length&&raw.width===1600&&raw.height===1200&&raw.containerFormat==='png'&&raw.metadataBlocks.exif&&raw.metadataBlocks.icc&&completeProvenance(raw),raw)
  const injected=Buffer.concat([fixture,Buffer.from('\nhttp://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia\n','latin1')])
  assert('raw IPTC label found without pretending to validate a signature',observe(injected).aiOriginDeclaration==='found'&&observe(injected).signatureValidation==='not-performed')
  assert('markerless derivative and unknown role never not-found',observe(fixture,'derivative').aiOriginDeclaration==='unknown'&&observe(fixture,'unknown').aiOriginDeclaration==='unknown'&&!observe(fixture,'derivative').sourceSha256)
  const file=primary+'.png'
  for(const [kind,note] of [['actual',''],['regional',''],['regional','Owner note does not authorize publication']]){
    await put(file,injected);await setCredits([credit(file,kind,note)])
    const manifestSnapshot=await fs.readFile(manifestPath),result=await intake()
    assert(`same injected bytes HELD: ${kind}${note?' with provenance_note':''}`,result.held.some(item=>item.file===file&&item.provenance.aiOriginDeclaration==='found'&&item.provenanceNote===note)&&!result.published.length&&!result.errors.length,result)
    assert('held original and manifest byte-identical',sha256(await fs.readFile(path.join(inbox,file)))===sha256(injected)&&Buffer.compare(await fs.readFile(manifestPath),manifestSnapshot)===0)
    await remove(path.join(inbox,file))
  }
  for(const scope of ['area','beach','place','venue']){
    const slot=mediaSlots.find(s=>s.scope===scope&&!baseManifest[s.id]),name=slot.id+'.png'
    await put(name,fixture);await setCredits([credit(name,'ai-generated')]);const result=await intake()
    assert(`markerless declared ai-generated REJECTED: ${scope}`,result.rejected.some(item=>item.file===name)&&!result.published.length,result.rejected)
    await remove(path.join(inbox,name))
  }
  await put(illustration+'.png',fixture);await setCredits([credit(illustration+'.png','ai-generated')]);const heldAI=await intake()
  assert('markerless AI illustrative HELD pending separate UI',heldAI.held.some(item=>item.futureIllustrativeSlot)&&!heldAI.published.length,heldAI.held)
  assert('exactly seven future illustrative slots, none enabled',aiIllustrativeSlots.length===7,aiIllustrativeSlots)
  await remove(path.join(inbox,illustration+'.png'))
  await put(file,fixture);reserveOutputs(primary,file,fixture);await setCredits([credit(file)])
  const passed=await intake()
  assert('markerless synthetic intake passes with four variants',passed.published.length===1&&passed.published[0].widths.join(',')==='640,960,1280,1600'&&!passed.errors.length,passed.published)
  const published=await readManifest(),entry=published[primary]
  assert('source archived unchanged, complete observations retained before stripping',sha256(await fs.readFile(path.join(originals,file)))===sha256(fixture)&&entry.sourceSha256===sha256(fixture)&&entry.provenance.sourceSha256===sha256(fixture)&&entry.provenance.metadataBlocks.exif&&entry.intakeVersion===2&&completeProvenance(entry.provenance),entry.provenance)
  for(const variant of entry.variants){const metadata=await sharp(path.join(photos,variant.file)).metadata();assert('stripped derivative '+variant.width,!metadata.exif&&!metadata.xmp&&!metadata.iptc&&observe(await fs.readFile(path.join(photos,variant.file)),'derivative').aiOriginDeclaration==='unknown')}
  assert('fresh intake default check passes',!(await check(published,await credits())).errors.length)
  const missing=structuredClone(published);delete missing[primary].provenance
  assert('version2 publication without provenance fails', (await check(missing,await credits())).errors.some(error=>error.includes('lacks complete provenance')))
  const badAI=structuredClone(published);badAI[primary].kind='ai-generated'
  assert('published declared AI fails', (await check(badAI,await credits())).errors.some(error=>error.includes('declared kind ai-generated')))
  const badFound=structuredClone(published);badFound[primary].provenance.aiOriginDeclaration='found'
  assert('published AI-origin declaration found fails', (await check(badFound,await credits())).errors.some(error=>error.includes('AI-origin declaration found')))
  const firstVariant=path.join(photos,entry.variants[0].file),originalDerivative=await fs.readFile(firstVariant)
  await fs.writeFile(firstVariant,Buffer.concat([originalDerivative,Buffer.from('trainedAlgorithmicMedia','latin1')]))
  assert('raw marker in published derivative fails with exact detector terminology',(await check(published,await credits())).errors.some(error=>error.includes('published AI-origin declaration found')))
  await fs.writeFile(firstVariant,originalDerivative)

  // Valid earlier file is staged before the corrupt later file. Entire batch must roll back.
  const corrupt=Buffer.from(fixture)
  for(let offset=8;offset+12<=corrupt.length;){const length=corrupt.readUInt32BE(offset);if(corrupt.toString('ascii',offset+4,offset+8)==='IDAT'){corrupt.fill(0,offset+8,offset+8+length);break}offset+=length+12}
  assert('corrupt fixture metadata still readable before decode failure',(await sharp(corrupt).metadata()).width===1600)
  await put(extra+'.png',fixture);await put(secondary+'.png',corrupt);reserveOutputs(extra,extra+'.png',fixture);reserveOutputs(secondary,secondary+'.png',corrupt)
  await setCredits([credit(file),credit(extra+'.png'),credit(secondary+'.png')])
  const beforeFailure=await fs.readFile(manifestPath),beforeOutputs=await fs.readdir(photos),failure=await intake(published)
  assert('corrupt conversion actually fails',failure.errors.some(item=>item.error.includes('Conversion failed')),failure.errors)
  assert('failed batch publishes nothing including the valid staged member',!failure.published.length&&failure.held.some(item=>item.file===extra+'.png'),failure.held)
  assert('failure previous manifest byte-identical',Buffer.compare(await fs.readFile(manifestPath),beforeFailure)===0)
  assert('failure all source bytes intact',sha256(await fs.readFile(path.join(inbox,secondary+'.png')))===sha256(corrupt)&&sha256(await fs.readFile(path.join(inbox,extra+'.png')))===sha256(fixture))
  assert('failure no partial output/archive or temporary file',JSON.stringify(await fs.readdir(photos))===JSON.stringify(beforeOutputs)&&!await exists(path.join(originals,extra+'.png'))&&!await exists(path.join(originals,secondary+'.png'))&&await noStage())
  await remove(path.join(inbox,secondary+'.png'));await remove(path.join(inbox,extra+'.png'))

  const weak=Buffer.concat([fixture,Buffer.from('\nc2pa jumbf contentauth\n','latin1')])
  await put(extra+'.png',weak);reserveOutputs(extra,extra+'.png',weak);await setCredits([credit(file)])
  const weakMissing=await intake(published)
  assert('weak-only label cannot publish without complete credits',weakMissing.held.some(item=>item.file===extra+'.png'&&item.reason==='Missing credits row')&&!weakMissing.published.length)
  await setCredits([credit(file),credit(extra+'.png')])
  const weakResult=await intake(published),withWeak=await readManifest()
  assert('weak-only labels publish with complete credits and warning',weakResult.published.length===1&&weakResult.warnings.some(w=>w.includes('signatures not validated'))&&withWeak[extra].provenance.aiOriginDeclaration==='not-found'&&withWeak[extra].provenance.c2paPresent,weakResult)
  await setCredits([credit(file),credit(extra+'.png')])
  const legacy=structuredClone(withWeak)
  delete legacy[primary].provenance;delete legacy[primary].intakeVersion;delete legacy[primary].sourceSha256;delete legacy[primary].originalFile
  await writeManifest(legacy)
  const derivativeFile=path.join(photos,entry.variants[0].file),derivativeHash=sha256(await fs.readFile(derivativeFile))
  const defaultResult=cli(['check','--json']),releaseResult=cli(['check','--release','--json'])
  assert('legacy default CLI exit0 lists provenance unknown (legacy)',defaultResult.status===0&&JSON.parse(defaultResult.stdout).provenanceUnknownLegacy.includes('src/assets/photos/'+entry.variants[0].file))
  assert('legacy --release CLI exit1',releaseResult.status===1&&JSON.parse(releaseResult.stdout).errors.some(error=>error.includes('provenance unknown (legacy)')))
  assert('legacy derivative is never rewritten',sha256(await fs.readFile(derivativeFile))===derivativeHash)
  const withoutHash=await stageBackfills(legacy)
  assert('available source without recorded original hash never backfilled',!withoutHash.backfilled.some(item=>item.slot===primary)&&withoutHash.unknown.some(item=>item.slot===primary)&&!withoutHash.candidate[primary].provenance)
  for(const [label,hash] of [['mismatched candidate','0'.repeat(64)],['derivative hash',derivativeHash]]){
    const mismatch=structuredClone(legacy);mismatch[primary].sourceSha256=hash
    const result=await stageBackfills(mismatch)
    assert(label+' cannot authorize backfill',!result.backfilled.some(item=>item.slot===primary)&&result.unknown.some(item=>item.slot===primary)&&!result.candidate[primary].provenance)
  }
  const injectedOriginal=path.join(originals,'provenance-self-test-original.png')
  if(await exists(injectedOriginal))throw Error('Fixture original already exists')
  owned.add(injectedOriginal);await fs.writeFile(injectedOriginal,injected,{flag:'wx'})
  const mappedFound=structuredClone(legacy);mappedFound[primary].sourceSha256=sha256(injected)
  const foundCheck=await check(mappedFound,await credits())
  assert('hash-matched original declaration fails check before backfill',foundCheck.errors.some(error=>error.includes('AI-origin declaration found in hash-matched recorded original')))
  const snapshotFound=await fs.readFile(manifestPath);let blocked=false
  try{await intake(mappedFound)}catch(error){blocked=error.message.includes('AI-origin declaration found')}
  assert('known found original blocks publication and leaves previous manifest intact',blocked&&Buffer.compare(await fs.readFile(manifestPath),snapshotFound)===0)
  await remove(injectedOriginal)
  const mapped=structuredClone(legacy);mapped[primary].sourceSha256=sha256(fixture)
  await writeManifest(mapped);const backfill=await intake(mapped),backfilled=await readManifest()
  assert('matching recorded original hash atomically backfills observations',backfill.backfilled.some(item=>item.slot===primary)&&backfilled[primary].provenance.sourceSha256===sha256(fixture)&&backfilled[primary].provenance.aiOriginDeclaration==='not-found'&&completeProvenance(backfilled[primary].provenance),backfill.backfilled)
  assert('backfill does not compare or rewrite derivative',derivativeHash!==sha256(fixture)&&sha256(await fs.readFile(derivativeFile))===derivativeHash)
  assert('backfill no temporary file retained',await noStage())
} catch(error) {checks.push({name:'self-test execution',pass:false,evidence:error.stack});process.exitCode=1}
finally {
  // Restore only the exact snapshots of this test's edits, never Git restore/reset.
  await fs.writeFile(csvPath,beforeCsv);await fs.writeFile(manifestPath,beforeManifest)
  for(const file of owned){const target=path.resolve(file);if(![inbox,originals,photos].some(dir=>target.startsWith(path.resolve(dir)+path.sep)))throw Error('Unsafe fixture cleanup path');if(beforeImages.has(target))throw Error('Refusing removal of a pre-existing image');await remove(file)}
  assert('CSV restored byte-for-byte',Buffer.compare(await fs.readFile(csvPath),beforeCsv)===0)
  assert('manifest restored byte-for-byte',Buffer.compare(await fs.readFile(manifestPath),beforeManifest)===0)
  const afterImages=new Map();for(const directory of ['src/assets','public','media-src'])for(const file of await imagesUnder(path.join(root,directory)))afterImages.set(file,sha256(await fs.readFile(file)))
  assert('all existing images unchanged, all synthetic images removed',afterImages.size===beforeImages.size&&[...beforeImages].every(([file,hash])=>afterImages.get(file)===hash),{before:beforeImages.size,after:afterImages.size})
  assert('no transaction temporary files remain',await noStage())
  const finalCheck=cli(['check','--json']);assert('restored real repository default check exit0',finalCheck.status===0)
  await fs.writeFile(reportPath,JSON.stringify({checkedAt:new Date().toISOString(),scope:'Synthetic byte detector, intake policy and transactional failure tests only; no C2PA signature validation, browser, accessibility or visual tests.',tools:{node:process.version,sharp:sharp.versions.sharp},checks,logs,artifactsRemoved:true},null,2)+'\n')
  console.log(`${checks.filter(c=>c.pass).length}/${checks.length} checks passed; exact snapshots restored; all synthetic images removed. ${relative(root,reportPath)}`)
}
