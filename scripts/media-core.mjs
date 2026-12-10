import './media-loader.mjs'
import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { observe, sha256, completeProvenance, legacyPublished, sourceCandidates, relative } from './media-provenance.mjs'
sharp.cache(false)
export const { mediaSlots, approvedAiIllustrationSlots } = await import('../src/data/mediaSlots.ts')
export const root = fileURLToPath(new URL('../',import.meta.url))
export const inbox=path.join(root,'media-src/inbox'), originals=path.join(root,'media-src/originals'), photos=path.join(root,'src/assets/photos')
export const csvPath=path.join(root,'media-src/credits.csv'), manifestPath=path.join(root,'src/data/mediaManifest.generated.ts')
export const extensions=/\.(jpg|jpeg|png|webp)$/i
export const columns=['file','kind','author','license','source_url','changes','alt_bg','alt_en','provenance_note','slot_id','rights_status','source_platform','intended_scope']
export const exists=async p=>fs.access(p).then(()=>true,()=>false)
export const list=async p=>await exists(p)?(await fs.readdir(p,{withFileTypes:true})).filter(r=>r.isFile()).map(r=>r.name).sort():[]
export function parseCsv(raw) {
  const rows=[];let row=[],cell='',quoted=false
  raw=raw.replace(/^\uFEFF/,'')
  for(let i=0;i<raw.length;i++){
    const c=raw[i]
    if(c==='"'){if(quoted&&raw[i+1]==='"'){cell+='"';i++}else quoted=!quoted}
    else if(!quoted&&(c===','||c==='\n')){row.push(cell);cell='';if(c==='\n'){rows.push(row);row=[]}}
    else if(c!=='\r'||quoted)cell+=c
  }
  if(quoted)throw Error('Unclosed CSV quote')
  if(cell||row.length)rows.push([...row,cell])
  const header=rows.shift(),base=columns.slice(0,8),withNote=columns.slice(0,9)
  if(!header||![base.join(','),withNote.join(','),columns.join(',')].includes(header.join(',')))throw Error('Unsupported credits.csv header (provenance_note and academic-demo fields are optional)')
  const result=new Map()
  for(const row of rows.filter(r=>r.some(Boolean))){
    if(row.length!==header.length)throw Error('CSV row has wrong column count: '+row[0])
    const credit=Object.fromEntries(header.map((c,i)=>[c,row[i].trim()])),key=credit.file.toLowerCase()
    if(path.basename(credit.file)!==credit.file||!extensions.test(credit.file))throw Error('Unsafe/unsupported credit filename: '+credit.file)
    if(result.has(key))throw Error('Duplicate credit row: '+credit.file)
    result.set(key,credit)
  }
  return result
}
export function isPartialDemo(credit){
  return credit?.rights_status==='partial'&&credit.source_platform==='Pexels'&&credit.intended_scope==='academic demo'
}
export function invalid(credit){
  if(!['actual','regional','illustrative','ai-generated'].includes(credit.kind))return 'missing/invalid kind'
  if(!['own','CC0','CC BY','CC BY-SA','Unsplash','Pexels','Pexels License','other'].includes(credit.license))return 'missing/unsupported license'
  if(credit.slot_id&&!mediaSlots.some(slot=>slot.id===credit.slot_id))return 'unknown slot_id'
  if(credit.rights_status||credit.source_platform||credit.intended_scope){
    if(!isPartialDemo(credit))return 'invalid partial academic-demo declaration'
    if(credit.kind!=='illustrative'||credit.author!=='unknown'||credit.license!=='Pexels License'||credit.source_url||!credit.slot_id||!credit.alt_bg||!credit.alt_en||!credit.provenance_note)return 'partial academic-demo record must retain unknown author/source and explicit scope, slot, alt and provenance note'
    return null
  }
  if(!credit.author||!credit.source_url)return 'author and source are required'
  if(credit.license!=='own'){try{const s=new URL(credit.source_url);if(!['http:','https:'].includes(s.protocol)||s.username||s.password)return 'source must be a public HTTP(S) URL'}catch{return 'source must be a public HTTP(S) URL'}}
  if(credit.license==='other'&&!credit.changes)return 'other license needs conditions in changes'
  return null
}
export const slotFor=(file,credit)=>mediaSlots.find(s=>s.id===(credit?.slot_id||path.parse(file).name.toLowerCase()))
export const aiIllustrativeSlots=mediaSlots.filter(s=>s.scope==='venue-type'&&s.expectedKind==='illustrative').map(s=>s.id)
export function intakeRule(slot,row,observation){
  if(row?.kind==='ai-generated'){
    if(approvedAiIllustrationSlots.has(slot.id))return {status:'eligible'}
    return ['area','beach','place','venue'].includes(slot.scope)
      ?{status:'rejected',reason:'Declared ai-generated is rejected from every named-place slot'}
      :{status:'held',reason:'All ai-generated files are HELD pending a separate BG/EN UI labeling/alt task',futureIllustrativeSlot:aiIllustrativeSlots.includes(slot.id)}
  }
  if(observation.aiOriginDeclaration==='found')return {status:'held',reason:'AI-origin declaration found; owner review required; provenance_note never changes this HOLD'}
  return {status:'eligible'}
}
export function altFor(credit,slot){
  const prefix=credit.kind==='regional'?{bg:'Регионална крайбрежна снимка за ',en:'Regional coastal photograph for '}:credit.kind==='illustrative'?{bg:'Илюстративна снимка за ',en:'Illustrative photograph for '}:credit.kind==='ai-generated'?{bg:'Илюстрация за ',en:'Illustration for '}:{bg:'',en:''}
  return {bg:credit.alt_bg||prefix.bg+slot.label.bg,en:credit.alt_en||prefix.en+slot.label.en}
}
function requiredCredit(credit,slot,checkedAt,changes){
  if(!['CC BY','CC BY-SA'].includes(credit.license)&&!(credit.license==='other'&&/attribution:required/i.test(credit.changes)))return undefined
  const explicit=credit.changes.match(/https:\/\/creativecommons\.org\/licenses\/[a-z-]+\/\d\.\d\//)?.[0],version=explicit?.match(/\/(\d\.\d)\/$/)?.[1]
  const licenseUrl=explicit||(credit.license==='CC BY-SA'?'https://creativecommons.org/licenses/by-sa/':credit.license==='CC BY'?'https://creativecommons.org/licenses/by/':credit.source_url)
  return {title:slot.label.en,author:credit.author,license:credit.license+(version?' '+version:''),licenseUrl,sourceUrl:credit.source_url,checkedAt,changes}
}
export async function readManifest(){return (await import(new URL('../src/data/mediaManifest.generated.ts?read='+randomUUID(),import.meta.url).href)).mediaManifest}
export function renderManifest(manifest){
  const imports=[];let i=0
  const records=Object.entries(manifest).sort(([a],[b])=>a.localeCompare(b)).map(([id,item])=>{
    const variants=item.variants.map(v=>{if(path.basename(v.file)!==v.file)throw Error('Unsafe manifest asset');const variable=`photo${i++}`;imports.push(`import ${variable} from '../assets/photos/${v.file}'`);return `{ src: ${variable}, file: ${JSON.stringify(v.file)}, width: ${v.width}, height: ${v.height} }`})
    const metadata={...item};delete metadata.variants
    return `  ${JSON.stringify(id)}: { ...${JSON.stringify(metadata)}, variants: [${variants.join(', ')}] },`
  })
  return `// Generated by media:sync. Do not edit by hand.\nimport type { ManifestPhoto } from './mediaTypes'\n${imports.join('\n')}${imports.length?'\n':''}export const mediaManifest: Record<string, ManifestPhoto> = {\n${records.join('\n')}${records.length?'\n':''}}\n`
}
async function validateVariant(file,variant){
  const buffer=await fs.readFile(file),m=await sharp(buffer).metadata(),raw=observe(buffer,'derivative')
  if(raw.aiOriginDeclaration==='found')throw Error(variant.file+': published AI-origin declaration found')
  if(m.width!==variant.width||m.height!==variant.height||Math.abs(m.width/m.height-1.5)>.005||m.exif||m.xmp||m.iptc)throw Error(variant.file+': dimensions/aspect/metadata mismatch')
}
export async function check(manifest,credits,{release=false,stagedFiles=new Map()}={}){
  const errors=[],warnings=[],legacy=[],expected=new Set()
  // A byte-identifiable recorded original may expose a declaration even before backfill.
  // No inference from derivative bytes/filenames and no manifest mutation here.
  const bound=await stageBackfills(manifest)
  for(const [id,item] of Object.entries(manifest)){
    const slot=mediaSlots.find(s=>s.id===id),row=credits.get(item.file.toLowerCase()),p=item.provenance
    if(!slot||item.slotId!==id||!row||invalid(row)||row.kind!==item.kind||row.author!==item.author||row.license!==item.license||row.source_url!==item.sourceUrl||!item.alt.bg||!item.alt.en||
      (row.rights_status||undefined)!==item.rightsStatus||(row.source_platform||undefined)!==item.sourcePlatform||(row.intended_scope||undefined)!==item.intendedScope)errors.push(id+': invalid slot/credits/alt/kind/rights')
    if(slot&&row&&JSON.stringify(altFor(row,slot))!==JSON.stringify(item.alt))errors.push(id+': alt does not match credits')
    if(!approvedAiIllustrationSlots.has(id)&&(item.kind==='ai-generated'||row?.kind==='ai-generated'))errors.push(id+': published declared kind ai-generated is forbidden pending UI integration')
    if(!approvedAiIllustrationSlots.has(id)&&p?.aiOriginDeclaration==='found')errors.push(id+': published AI-origin declaration found')
    else if(!approvedAiIllustrationSlots.has(id)&&bound.candidate[id]?.provenance?.aiOriginDeclaration==='found')errors.push(id+': published AI-origin declaration found in hash-matched recorded original')
    if(item.intakeVersion===2&&!completeProvenance(p))errors.push(id+': media:sync version2 publication lacks complete provenance fields')
    if(item.intakeVersion===2&&item.sourceSha256!==p?.sourceSha256)errors.push(id+': recorded original source hash fields disagree')
    if(p?.signatureValidation&&p.signatureValidation!=='not-performed')errors.push(id+': signatureValidation must be not-performed')
    if(!p||!completeProvenance(p))for(const v of item.variants)legacy.push('src/assets/photos/'+v.file)
    if(p?.c2paPresent)warnings.push(id+': C2PA/JUMBF label observed; signatures not validated')
    if(release&&item.rightsStatus==='partial')errors.push(`Release blocked: partial rights: ${id} (${item.file})`)
    if(!item.variants.length)errors.push(id+': no variants')
    for(const v of item.variants){
      if(path.basename(v.file)!==v.file||!v.file.endsWith('.webp')){errors.push(id+': unsafe asset filename');continue}
      if(expected.has(v.file))errors.push(id+': duplicate asset')
      expected.add(v.file)
      try{await validateVariant(stagedFiles.get(v.file)??path.join(photos,v.file),v)}catch(error){errors.push(error.message)}
    }
    for(const v of item.retainedVariants??[]){
      if(path.basename(v.file)!==v.file||!v.file.endsWith('.webp')||!v.file.startsWith(id+'-')){errors.push(id+': unsafe retained asset filename');continue}
      if(expected.has(v.file))errors.push(id+': duplicate retained asset')
      expected.add(v.file)
      try{await validateVariant(path.join(photos,v.file),v)}catch(error){errors.push(error.message)}
    }
  }
  for(const file of await list(photos))if(!expected.has(file))errors.push('Unmanifested asset: '+file)
  // Legacy imports/public files are outside the generated manifest, but are still published assets.
  for(const file of await legacyPublished(root)){
    const raw=observe(await fs.readFile(file),'derivative'),name=relative(root,file)
    legacy.push(name)
    if(raw.aiOriginDeclaration==='found')errors.push(name+': published AI-origin declaration found')
    if(raw.c2paPresent)warnings.push(name+': C2PA/JUMBF label observed; signatures not validated')
  }
  if(release&&legacy.length)errors.push('Release blocked: provenance unknown (legacy): '+legacy.join(', '))
  return {publishedSlots:Object.keys(manifest).length,assets:expected.size,provenanceUnknownLegacy:[...new Set(legacy)].sort(),warnings,errors,release}
}
export async function stageBackfills(manifest){
  const candidate={...manifest},backfilled=[],unknown=[]
  const sources=await sourceCandidates(root),cache=new Map()
  for(const [id,item] of Object.entries(manifest)){
    if(completeProvenance(item.provenance))continue
    const recorded=item.sourceSha256??item.provenance?.sourceSha256
    if(!item.file||!(/^[a-f0-9]{64}$/i.test(recorded??''))){unknown.push({slot:id,reason:'No recorded original SHA-256 with source-to-asset mapping'});continue}
    let match
    for(const source of sources){
      if(!cache.has(source)){const bytes=await fs.readFile(source).catch(error=>{if(error.code==='ENOENT')return null;throw error});cache.set(source,bytes)}
      const bytes=cache.get(source)
      if(bytes&&sha256(bytes)===recorded.toLowerCase()){match={source,provenance:observe(bytes,'source')};break}
    }
    if(!match){unknown.push({slot:id,reason:'No available original matches the recorded original SHA-256'});continue}
    if(!completeProvenance(match.provenance)){unknown.push({slot:id,reason:'Matched source cannot supply complete container/dimensions/provenance observations'});continue}
    candidate[id]={...item,provenance:match.provenance}
    backfilled.push({slot:id,source:relative(root,match.source),sourceSha256:recorded,aiOriginDeclaration:match.provenance.aiOriginDeclaration})
  }
  return {candidate,backfilled,unknown}
}
async function removeOwnStage(stage){
  if(path.dirname(stage)!==photos||!path.basename(stage).startsWith('.media-stage-'))throw Error('Unsafe staging cleanup path')
  await fs.rm(stage,{recursive:true,force:true})
}
export async function sync(manifest,credits){
  const preflight=await check(manifest,credits)
  if(preflight.errors.length)throw Error(preflight.errors.join('\n'))
  const backfill=await stageBackfills(manifest),candidate=backfill.candidate
  const report={published:[],held:[],rejected:[],unmatched:[],warnings:[],errors:[],backfilled:[],provenanceUnknownLegacy:preflight.provenanceUnknownLegacy,backfillUnknown:backfill.unknown}
  const prepared=[],ownedOutputs=[],ownedArchives=[]
  const token=randomUUID(),stage=path.join(photos,'.media-stage-'+token),tempManifest=manifestPath+'.'+token+'.tmp'
  let committed=false
  await fs.mkdir(inbox,{recursive:true});await fs.mkdir(originals,{recursive:true});await fs.mkdir(photos,{recursive:true})
  try{
    for(const file of await list(inbox)){
      const row=credits.get(file.toLowerCase()),slot=extensions.test(file)?slotFor(file,row):null
      if(!slot){report.unmatched.push({file,suggestions:closestSlots(file)});continue}
      const input=path.join(inbox,file),buffer=await fs.readFile(input),observation=observe(buffer,'source')
      const rule=intakeRule(slot,row,observation)
      if(rule.status!=='eligible'){report[rule.status].push({file,slot:slot.id,...rule,provenance:observation,provenanceNote:row?.provenance_note??''});continue}
      if(!row||invalid(row)||candidate[slot.id]){report.held.push({file,reason:!row?'Missing credits row':invalid(row)||'Slot already published or staged; replacement needs review',provenance:observation});continue}
      if(observation.c2paPresent)report.warnings.push(file+': C2PA/JUMBF label observed; no trainedAlgorithmicMedia label detected; signatures not validated')
      try{
        const m=await sharp(buffer).metadata(),rotated=[5,6,7,8].includes(m.orientation),w=rotated?m.height:m.width,h=rotated?m.width:m.height
        if(!w||!h||!completeProvenance(observation))throw Error('Cannot record original dimensions/container/provenance')
        if(w<slot.minWidth)report.warnings.push(file+`: ${w}px below ${slot.minWidth}px minimum`)
        if(h>w)report.warnings.push(file+': portrait source, 3:2 crop needs review')
        const available=Math.floor(Math.min(w,h*1.5)),widths=[640,960,1280,1600].filter(v=>v<=available)
        if(!widths.length)widths.push(available)
        await fs.mkdir(stage,{recursive:true})
        const variants=[]
        for(const width of widths){
          const filename=`${slot.id}-${observation.sourceSha256.slice(0,12)}-${width}.webp`,height=Math.round(width/1.5),output=path.join(stage,filename)
          if(await exists(path.join(photos,filename))||await exists(output))throw Error('Refusing to overwrite '+filename)
          try{await sharp(buffer).rotate().resize(width,height,{fit:'cover',withoutEnlargement:true}).webp({quality:82}).toFile(output)}catch(error){throw Error('Conversion failed: '+error.message)}
          const variant={src:'',file:filename,width,height};await validateVariant(output,variant);variants.push(variant)
        }
        let archive=path.join(originals,file)
        if(await exists(archive))archive=path.join(originals,`${path.parse(file).name}-${observation.sourceSha256.slice(0,12)}${path.extname(file)}`)
        if(await exists(archive))throw Error('Original archive collision; source remains in inbox')
        const checkedAt=new Date().toISOString().slice(0,10),changes=[row.changes,'Orientation normalized; centre crop3:2; resize; WebP quality82; EXIF/GPS stripped.'].filter(Boolean).join(' ')
        candidate[slot.id]={slotId:slot.id,file,kind:row.kind,author:row.author,license:row.license,sourceUrl:row.source_url,alt:altFor(row,slot),checkedAt,changes,
          verification:isPartialDemo(row)?'owner statement; academic-demo partial rights; exact depiction not independently verified':'owner declaration; rights and exact location not independently verified',
          rightsStatus:row.rights_status||undefined,sourcePlatform:row.source_platform||undefined,intendedScope:row.intended_scope||undefined,
          intakeVersion:2,sourceSha256:observation.sourceSha256,originalFile:relative(root,archive),provenance:observation,provenanceNote:row.provenance_note??'',variants,credit:requiredCredit(row,slot,checkedAt,changes)}
        prepared.push({file,slot:slot.id,input,archive,variants,sourceSha256:observation.sourceSha256})
      }catch(error){report.errors.push({file,error:error.message})}
    }
    // Whole-batch transaction: a conversion error publishes nothing and leaves all sources/previous manifest intact.
    if(report.errors.length){report.held.push(...prepared.map(p=>({file:p.file,reason:'Batch rolled back after conversion/check failure'})));return report}
    if(!prepared.length&&!backfill.backfilled.length)return report
    const stagedFiles=new Map(prepared.flatMap(p=>p.variants.map(v=>[v.file,path.join(stage,v.file)])))
    const finalChecks=await check(candidate,credits,{stagedFiles})
    if(finalChecks.errors.length){report.errors.push(...finalChecks.errors.map(error=>({error})));return report}
    const serialized=renderManifest(candidate)
    await fs.writeFile(tempManifest,serialized,{flag:'wx'})
    const handle=await fs.open(tempManifest,'r+');try{await handle.sync()}finally{await handle.close()}
    for(const p of prepared){
      if(sha256(await fs.readFile(p.input))!==p.sourceSha256)throw Error('Source changed during intake: '+p.file)
      // Exclusive hard links on the same project volume preserve sources and never overwrite.
      await fs.link(p.input,p.archive);ownedArchives.push(p.archive)
      for(const v of p.variants){const dest=path.join(photos,v.file);await fs.link(path.join(stage,v.file),dest);ownedOutputs.push(dest)}
    }
    // Also recheck the recorded original hash for every staged backfill before commit.
    for(const item of backfill.backfilled)if(sha256(await fs.readFile(path.join(root,item.source)))!==item.sourceSha256.toLowerCase())throw Error('Backfill source changed: '+item.source)
    await fs.rename(tempManifest,manifestPath);committed=true;Object.assign(manifest,candidate)
    report.backfilled=backfill.backfilled
    for(const p of prepared){report.published.push({file:p.file,slot:p.slot,widths:p.variants.map(v=>v.width),sourceSha256:p.sourceSha256,original:relative(root,p.archive)});await fs.unlink(p.input).catch(error=>report.warnings.push(p.file+': committed; original also retained in inbox: '+error.message))}
  }catch(error){report.errors.push({error:error.message})}
  finally{
    if(!committed){for(const file of [...ownedOutputs,...ownedArchives])await fs.unlink(file);await fs.unlink(tempManifest).catch(error=>{if(error.code!=='ENOENT')throw error})}
    await removeOwnStage(stage)
  }
  return report
}

function replacementCredit(credits,sourceFile,slotId){
  const exact=credits.get(sourceFile.toLowerCase())
  if(exact)return exact
  const matches=[...credits.values()].filter(row=>row.slot_id===slotId)
  return matches.length===1?matches[0]:undefined
}

function replacementSource(source){
  const resolved=path.resolve(root,source),allowed=[inbox,originals].some(directory=>resolved.startsWith(path.resolve(directory)+path.sep))
  if(!allowed)throw Error('Replacement source must be inside media-src/inbox or media-src/originals')
  if(!extensions.test(resolved))throw Error('Replacement source must be JPG, JPEG, PNG or WebP')
  return resolved
}

export async function replacePublished(manifest,credits,{slotId,source}){
  const previous=manifest[slotId],slot=mediaSlots.find(item=>item.id===slotId)
  if(!slot||!previous)throw Error('Replacement requires an explicitly named, already-published slot: '+slotId)
  const preflight=await check(manifest,credits)
  if(preflight.errors.length)throw Error(preflight.errors.join('\n'))
  const input=replacementSource(source),file=path.basename(input),row=replacementCredit(credits,file,slotId)
  if(!await exists(input))throw Error('Replacement source does not exist: '+relative(root,input))
  if(!row)throw Error('Missing credits row for replacement source and slot: '+slotId)
  if(slotFor(file,row)?.id!==slotId)throw Error('Replacement source credits do not target slot: '+slotId)
  const invalidReason=invalid(row)
  if(invalidReason)throw Error('Replacement credits invalid: '+invalidReason)

  const buffer=await fs.readFile(input),observation=observe(buffer,'source'),rule=intakeRule(slot,row,observation)
  const report={replaced:[],held:[],rejected:[],warnings:[],errors:[],provenanceUnknownLegacy:preflight.provenanceUnknownLegacy}
  if(rule.status!=='eligible'){
    report[rule.status].push({file,slot:slot.id,...rule,provenance:observation,provenanceNote:row.provenance_note??''})
    return report
  }
  if(observation.sourceSha256===previous.sourceSha256){
    report.held.push({file,slot:slot.id,reason:'Replacement source matches the currently published source',provenance:observation})
    return report
  }
  if(observation.c2paPresent)report.warnings.push(file+': C2PA/JUMBF label observed; no trainedAlgorithmicMedia label detected; signatures not validated')

  const token=randomUUID(),stage=path.join(photos,'.media-stage-'+token),tempManifest=manifestPath+'.'+token+'.tmp'
  const ownedOutputs=[],ownedArchives=[]
  let committed=false
  try{
    const m=await sharp(buffer).metadata(),rotated=[5,6,7,8].includes(m.orientation),w=rotated?m.height:m.width,h=rotated?m.width:m.height
    if(!w||!h||!completeProvenance(observation))throw Error('Cannot record original dimensions/container/provenance')
    if(w<slot.minWidth)report.warnings.push(file+`: ${w}px below ${slot.minWidth}px minimum`)
    if(h>w)report.warnings.push(file+': portrait source, 3:2 crop needs review')
    const available=Math.floor(Math.min(w,h*1.5)),widths=[640,960,1280,1600].filter(width=>width<=available)
    if(!widths.length)widths.push(available)
    await fs.mkdir(stage,{recursive:true});await fs.mkdir(originals,{recursive:true});await fs.mkdir(photos,{recursive:true})
    const variants=[]
    for(const width of widths){
      const filename=`${slot.id}-${observation.sourceSha256.slice(0,12)}-${width}.webp`,height=Math.round(width/1.5),output=path.join(stage,filename)
      if(await exists(path.join(photos,filename))||await exists(output))throw Error('Refusing to overwrite '+filename)
      try{await sharp(buffer).rotate().resize(width,height,{fit:'cover',withoutEnlargement:true}).webp({quality:82}).toFile(output)}catch(error){throw Error('Conversion failed: '+error.message)}
      const variant={src:'',file:filename,width,height};await validateVariant(output,variant);variants.push(variant)
    }

    let archive=input
    if(!input.startsWith(path.resolve(originals)+path.sep)){
      archive=path.join(originals,file)
      if(await exists(archive))archive=path.join(originals,`${path.parse(file).name}-${observation.sourceSha256.slice(0,12)}${path.extname(file)}`)
      if(await exists(archive))throw Error('Original archive collision; source remains in place')
    }
    const checkedAt=new Date().toISOString().slice(0,10),changes=[row.changes,'Orientation normalized; centre crop3:2; resize; WebP quality82; EXIF/GPS stripped.'].filter(Boolean).join(' ')
    const retainedVariants=[...(previous.retainedVariants??[]),...previous.variants.map(({file,width,height})=>({file,width,height}))]
      .filter((variant,index,all)=>all.findIndex(item=>item.file===variant.file)===index)
    const candidate={...manifest,[slotId]:{slotId,file:row.file,kind:row.kind,author:row.author,license:row.license,sourceUrl:row.source_url,alt:altFor(row,slot),checkedAt,changes,
      verification:isPartialDemo(row)?'owner statement; academic-demo partial rights; exact depiction not independently verified':'owner declaration; rights and exact location not independently verified',
      rightsStatus:row.rights_status||undefined,sourcePlatform:row.source_platform||undefined,intendedScope:row.intended_scope||undefined,
      intakeVersion:2,sourceSha256:observation.sourceSha256,originalFile:relative(root,archive),provenance:observation,provenanceNote:row.provenance_note??'',variants,retainedVariants,credit:requiredCredit(row,slot,checkedAt,changes)}}
    const stagedFiles=new Map(variants.map(variant=>[variant.file,path.join(stage,variant.file)]))
    const finalChecks=await check(candidate,credits,{stagedFiles})
    if(finalChecks.errors.length)throw Error(finalChecks.errors.join('\n'))
    await fs.writeFile(tempManifest,renderManifest(candidate),{flag:'wx'})
    const handle=await fs.open(tempManifest,'r+');try{await handle.sync()}finally{await handle.close()}
    if(sha256(await fs.readFile(input))!==observation.sourceSha256)throw Error('Source changed during replacement: '+relative(root,input))
    if(archive!==input){await fs.link(input,archive);ownedArchives.push(archive)}
    for(const variant of variants){const destination=path.join(photos,variant.file);await fs.link(path.join(stage,variant.file),destination);ownedOutputs.push(destination)}
    await fs.rename(tempManifest,manifestPath);committed=true;Object.assign(manifest,candidate)
    report.replaced.push({file:row.file,slot:slot.id,widths:variants.map(variant=>variant.width),sourceSha256:observation.sourceSha256,original:relative(root,archive),retainedVariants:retainedVariants.map(variant=>variant.file)})
    if(input.startsWith(path.resolve(inbox)+path.sep))await fs.unlink(input).catch(error=>report.warnings.push(file+': committed; original also retained in inbox: '+error.message))
  }catch(error){report.errors.push({file,error:error.message})}
  finally{
    if(!committed){for(const file of [...ownedOutputs,...ownedArchives])await fs.unlink(file);await fs.unlink(tempManifest).catch(error=>{if(error.code!=='ENOENT')throw error})}
    await removeOwnStage(stage)
  }
  return report
}
function distance(a,b){let previous=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const current=[i];for(let j=1;j<=b.length;j++)current[j]=Math.min(current[j-1]+1,previous[j]+1,previous[j-1]+(a[i-1]!==b[j-1]));previous=current}return previous[b.length]}
export function closestSlots(file){return mediaSlots.map(s=>({id:s.id,d:distance(path.parse(file).name.toLowerCase(),s.id)})).sort((a,b)=>a.d-b.d).slice(0,3).map(s=>s.id)}
