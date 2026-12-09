import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
export const imageExtension = /\.(?:jpe?g|png|webp|svg|gif|avif|tiff?|bmp|ico|heic|heif|jxl|apng)$/i
export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
// These are documented pre-conversion project inputs, not authenticated camera originals.
// Role classification neither supplies a recorded source hash nor establishes asset lineage.
const sourceInputs = new Set([
  'src/assets/sunny-beach-hero.png',
  ...['elenite-coast-aerial.jpg','places-section-bg.png','sunny-beach-archive.png','sunny-beach-beachfront.png',
    'sunny-beach-day-panorama.png','sunny-beach-nightlife.png','vlas-marina.png'].map(f => 'src/assets/section-backgrounds/' + f),
])
export const relative = (root, file) => path.relative(root, file).split(path.sep).join('/')
export function fileRole(root, file, manifest = {}) {
  const name = relative(root, file)
  if (sourceInputs.has(name) || /^media-src\/(inbox|originals)\//.test(name)) return 'source'
  if (/^src\/assets\/(optimized|photos)\//.test(name) || Object.values(manifest).some(item => item.variants.some(v => name === 'src/assets/photos/' + v.file))) return 'derivative'
  return 'unknown'
}
export async function imagesUnder(directory) {
  const entries = await fs.readdir(directory, {withFileTypes:true}).catch(error => {if(error.code==='ENOENT')return [];throw error})
  const found = []
  for (const item of entries) {
    const file = path.join(directory, item.name)
    // Do not follow symlinks/junctions outside the requested roots.
    if (item.isDirectory()) found.push(...await imagesUnder(file))
    else if (item.isFile() && imageExtension.test(item.name)) found.push(file)
  }
  return found.sort()
}
export function observe(bytes, role = 'source') {
  const text = bytes.toString('latin1'), lower = text.toLowerCase()
  const strong = lower.includes('trainedalgorithmicmedia') ? ['trainedAlgorithmicMedia'] : []
  const weak = ['c2pa','jumbf','contentauth'].filter(label => lower.includes(label))
  const blocks = {exif:false,xmp:false,icc:false,jumbfC2pa:false}
  let containerFormat = 'unknown', width, height
  if (bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) {
    containerFormat = 'png'
    for (let offset = 8; offset + 12 <= bytes.length;) {
      const length = bytes.readUInt32BE(offset), type = bytes.toString('ascii', offset+4, offset+8), start = offset+8
      if (start + length + 4 > bytes.length) break
      const chunk = bytes.subarray(start, start+length)
      if (type==='IHDR' && length>=8) {width=chunk.readUInt32BE(0);height=chunk.readUInt32BE(4)}
      if (type==='eXIf') blocks.exif=true
      if (type==='iCCP') blocks.icc=true
      if (['iTXt','tEXt','zTXt'].includes(type) && chunk.toString('latin1').includes('XML:com.adobe.xmp')) blocks.xmp=true
      if (type==='caBX') blocks.jumbfC2pa=true
      offset=start+length+4
      if(type==='IEND') break
    }
  } else if (bytes[0]===0xff && bytes[1]===0xd8) {
    containerFormat = 'jpeg'
    for (let offset=2;offset+4<=bytes.length;) {
      if(bytes[offset]!==0xff)break
      const type=bytes[offset+1];offset+=2
      if(type===0xd9||type===0xda)break
      if(type===0x01||type>=0xd0&&type<=0xd7)continue
      const length=bytes.readUInt16BE(offset), start=offset+2
      if(length<2||offset+length>bytes.length)break
      const chunk=bytes.subarray(start,offset+length), label=chunk.toString('latin1')
      if(type===0xe1&&label.startsWith('Exif\0\0'))blocks.exif=true
      if(type===0xe1&&label.includes('http://ns.adobe.com/xap/'))blocks.xmp=true
      if(type===0xe2&&label.startsWith('ICC_PROFILE\0'))blocks.icc=true
      if(type===0xeb&&label.includes('jumb'))blocks.jumbfC2pa=true
      if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(type)&&chunk.length>=5){height=chunk.readUInt16BE(1);width=chunk.readUInt16BE(3)}
      offset+=length
    }
  } else if(bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP') {
    containerFormat='webp'
    for(let offset=12;offset+8<=bytes.length;){
      const type=bytes.toString('ascii',offset,offset+4),length=bytes.readUInt32LE(offset+4),start=offset+8
      if(start+length>bytes.length)break
      const chunk=bytes.subarray(start,start+length)
      if(type==='EXIF')blocks.exif=true
      if(type==='XMP ')blocks.xmp=true
      if(type==='ICCP')blocks.icc=true
      if(type==='VP8X'&&length>=10){width=chunk.readUIntLE(4,3)+1;height=chunk.readUIntLE(7,3)+1}
      if(type==='VP8 '&&length>=10&&chunk.toString('hex',3,6)==='9d012a'){width=chunk.readUInt16LE(6)&0x3fff;height=chunk.readUInt16LE(8)&0x3fff}
      if(type==='VP8L'&&length>=5&&chunk[0]===0x2f){const bits=chunk.readUInt32LE(1);width=(bits&0x3fff)+1;height=((bits>>>14)&0x3fff)+1}
      offset=start+length+(length%2)
    }
  } else if (/^GIF8[79]a/.test(text) && bytes.length>=10) {containerFormat='gif';width=bytes.readUInt16LE(6);height=bytes.readUInt16LE(8)}
  else if (/<svg[\s>]/i.test(text)) containerFormat='svg'
  // Byte observations, not a signature check or a full metadata/C2PA parser.
  const c2paPresent=weak.length>0||blocks.jumbfC2pa
  const hash = sha256(bytes)
  return {sha256:hash,bytes:bytes.length,...(role==='source'?{sourceSha256:hash,sourceBytes:bytes.length}:{}),containerFormat,width,height,metadataBlocks:blocks,
    aiOriginDeclaration:strong.length?'found':role==='source'?'not-found':'unknown',c2paPresent,
    signatureValidation:'not-performed',signals:{strong,weak},observedAt:new Date().toISOString()}
}
export const unknownProvenance = reason => ({aiOriginDeclaration:'unknown',c2paPresent:false,signatureValidation:'not-performed',reason})
export function completeProvenance(p) {
  return !!p && /^[a-f0-9]{64}$/i.test(p.sourceSha256??'') && Number.isSafeInteger(p.sourceBytes)&&p.sourceBytes>0&&
    ['png','jpeg','webp'].includes(p.containerFormat)&&p.width>0&&p.height>0&&
    ['found','not-found'].includes(p.aiOriginDeclaration)&&typeof p.c2paPresent==='boolean'&&p.signatureValidation==='not-performed'&&
    ['exif','xmp','icc','jumbfC2pa'].every(k=>typeof p.metadataBlocks?.[k]==='boolean')&&Array.isArray(p.signals?.strong)&&Array.isArray(p.signals?.weak)&&!Number.isNaN(Date.parse(p.observedAt))
}
export async function legacyPublished(root) {
  // All optimized delivery assets and public images are conservatively release-gated.
  // A file's hash here is a derivative hash, NEVER a recorded source hash.
  return [...await imagesUnder(path.join(root,'src/assets/optimized')),...await imagesUnder(path.join(root,'public'))]
}
export async function sourceCandidates(root) {
  return [...await imagesUnder(path.join(root,'media-src/inbox')),...await imagesUnder(path.join(root,'media-src/originals')),
    ...[...sourceInputs].map(f=>path.join(root,f)).filter(Boolean)]
}
