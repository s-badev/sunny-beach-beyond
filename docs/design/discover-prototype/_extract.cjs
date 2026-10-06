// One-time read-only content extraction. The prototype consumes only the resulting literal snapshot.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const root=process.cwd(),out=__dirname,cache=new Map();
function read(file){
 file=path.resolve(file);if(cache.has(file))return cache.get(file);
 const exports={};cache.set(file,exports);
 const input=fs.readFileSync(file,'utf8');
 const code=ts.transpileModule(input,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const resolve=spec=>{
  if(spec.endsWith('/mediaSlots'))return {slotIdForEntry:e=>({areas:'area',beaches:'beach',places:'place',night:'evening'}[e.view]+'-'+e.source.id)};
  if(spec.endsWith('/routes'))return {routes:['family-beach-day','history-walk-in-nessebar','sunset-and-dinner-route','party-night-route'].map(id=>({id,stops:[]}))};
  const p=path.resolve(path.dirname(file),spec);
  if(/\.(webp|jpg|png)$/.test(p))return path.relative(out,p).replaceAll('\\','/');
  return read(p+'.ts');
 };
 vm.runInNewContext(code,{exports,require:resolve,console},{filename:file});return exports;
}
const guide=read(path.join(root,'src/lib/guideContent.ts'));
const media=read(path.join(root,'src/data/discoverMedia.ts'));
const copy=read(path.join(root,'src/i18n/copy.ts')).copy;
const entries=guide.discoverEntries.map(e=>{const m=media.mediaForEntry(e);return {id:e.id,view:e.view,areaId:e.areaId,title:{bg:guide.entryTitle(e,'bg'),en:guide.entryTitle(e,'en')},summary:e.summary,detail:e.detail,story:e.areaStory,planRhythm:e.planRhythm,media:m&&{...m,alt:m.alt||{bg:copy.bg[m.altKey],en:copy.en[m.altKey]}}}});
const labels=Object.fromEntries(['bg','en'].map(l=>[l,Object.fromEntries(Object.entries(copy[l]).filter(([k])=>/^(discover\.|area\.|nav\.|footer\.)/.test(k)))]));
fs.writeFileSync(path.join(out,'content.js'),'// Frozen Discover copy/media snapshot from 41a58be. No runtime application imports.\nwindow.PROTOTYPE_CONTENT = '+JSON.stringify({entries,labels},null,2)+';\n');
console.log('Snapshot',entries.length,'records',Object.fromEntries(['areas','beaches','places','night'].map(v=>[v,entries.filter(e=>e.view===v).length])));
