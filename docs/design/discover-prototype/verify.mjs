// Run from the repository root: node docs/design/discover-prototype/verify.mjs
// Opens the standalone prototype via file:// in the existing headless-Chrome helper. It captures review frames
// and records basic checks plus a photograph table (DPR 1 and 2). It proves nothing about application motion,
// URL/history, focus trapping, browser compatibility or device performance.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import sharp from 'sharp';
import {browser,sleep} from '../../creative-pass/browser.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),out=path.join(dir,'evidence');fs.mkdirSync(out,{recursive:true});
const b=await browser(),checks=[],photos=[];let width,height,dpr;
const assert=(name,pass,detail)=>{checks.push({name,pass:!!pass,detail});if(!pass)console.log('FAIL',name,JSON.stringify(detail).slice(0,300))};
const viewport=async(w,d)=>{width=w;height=w===1440?900:844;dpr=d;await b.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:d,mobile:w===390})};
// Full composition (first screen and continuation) at half scale, or the first screen only.
async function shot(name,full=true){const h=full?await b.evaluate('document.documentElement.scrollHeight'):height;const r=await b.send('Page.captureScreenshot',{format:'jpeg',quality:77,captureBeyondViewport:full,clip:{x:0,y:0,width,height:h,scale:.5}});fs.writeFileSync(path.join(out,name+'.jpg'),Buffer.from(r.data,'base64'))}
async function nav(view,lang,mode='text',detail=''){await b.send('Page.navigate',{url:pathToFileURL(path.join(dir,'discover.html')).href+'?'+new URLSearchParams({view,lang,nav:mode,...(detail?{detail}:{})})});await b.wait('!!document.querySelector(".view-nav")');await b.evaluate('Promise.all([...document.images].map(i=>i.decode().catch(()=>null)))');await sleep(120)}
async function inspect(key,expected,detail=false){
 const s=await b.evaluate(`(() => {const scope=${detail?'document.querySelector("dialog")':'document'};const visible=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
  const text=[...scope.querySelectorAll('*')].filter(e=>visible(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
  const controls=[...scope.querySelectorAll('button,a,input')].filter(visible).filter(e=>!e.closest('.night-set')||e.getBoundingClientRect().right<=innerWidth);
  const clipped=text.filter(e=>{const c=getComputedStyle(e);if(e.clientWidth<=1||c.clipPath!=="none")return false;return c.display!=='inline'&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+2&&c.overflow!=='visible')}).map(e=>e.tagName+':'+e.textContent.slice(0,40));
  return {overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,broken:[...scope.querySelectorAll('img')].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src),
   tiny:text.filter(e=>parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.tagName+':'+e.textContent.slice(0,50)),smallControls:controls.filter(e=>e.getBoundingClientRect().height<43.9).map(e=>({text:e.textContent.slice(0,50),h:e.getBoundingClientRect().height})),
   clipped,count:document.querySelectorAll('#results article').length,
   images:[...scope.querySelectorAll('img[data-record]')].map(i=>{const r=i.getBoundingClientRect();return {id:i.dataset.record,role:i.dataset.role,src:i.currentSrc,w:Math.round(r.width),h:Math.round(r.height),fit:getComputedStyle(i).objectFit}})}})()`);
 assert(key+' no horizontal overflow',s.overflow<=0,s.overflow);assert(key+' images load',!s.broken.length,s.broken);assert(key+' text >= 12px',!s.tiny.length,s.tiny);assert(key+' controls >= 44px',!s.smallControls.length,s.smallControls);assert(key+' no clipped text',!s.clipped.length,s.clipped);if(!detail)assert(key+' all records shown',s.count===expected,s.count);
 for(const i of s.images){const meta=await sharp(fileURLToPath(i.src)).metadata();const scale=i.fit==='contain'?Math.min(i.w/meta.width,i.h/meta.height):Math.max(i.w/meta.width,i.h/meta.height);
  photos.push({key,width,dpr,id:i.id,role:i.role,variant:path.basename(fileURLToPath(i.src)),variantSize:[meta.width,meta.height],displayed:[i.w,i.h],visibleShare:[+Math.min(1,i.w/(meta.width*scale)).toFixed(2),+Math.min(1,i.h/(meta.height*scale)).toFixed(2)],sourcePerPhysical:+(1/(scale*dpr)).toFixed(2)})}
}
const views=[['areas',4],['beaches',6],['places',7],['night',4]];
try{
 for(const w of [1440,390]){await viewport(w,2);
  for(const lang of ['bg','en']){
   for(const [view,n] of views){await nav(view,lang);await inspect(`${view}-${lang}-${w}`,n);await shot(`${view}-${lang}-${w}`);await shot(`${view}-${lang}-${w}-first`,false)}
   // Navigation alternatives A (text-led) and B (restrained photographic cue), first screen.
   for(const mode of ['text','photo']){await nav('beaches',lang,mode);await inspect(`nav-${mode}-${lang}-${w}`,6);await shot(`nav-${mode}-${lang}-${w}`,false)}
   for(const [id,view,name] of [['area-nessebar','areas','area'],['beach-nessebar','beaches','beach'],['night-cocktails','night','night']]){await nav(view,lang,'text',id);await inspect(`detail-${name}-${lang}-${w}`,0,true);await shot(`detail-${name}-${lang}-${w}`,false);await b.key('Escape');assert(`${id}-${lang}-${w} Escape closes`,await b.evaluate('!document.querySelector("dialog").open'))}
  }
 }
 // Photograph table at DPR 1 (the browser may choose a smaller variant).
 for(const w of [1440,390]){await viewport(w,1);for(const [view,n] of views){await nav(view,'en');await inspect(`${view}-en-${w}-dpr1`,n)}for(const [id,view] of [['area-nessebar','areas'],['night-cocktails','night'],['beach-nessebar','beaches']]){await nav(view,'en','text',id);await inspect(`detail-${id}-en-${w}-dpr1`,0,true)}}
 // Two still states of the card-to-detail handoff (endpoints only).
 await viewport(1440,2);await nav('areas','en');await b.evaluate('document.querySelector("[data-id=area-nessebar]").scrollIntoView({block:"center"});document.querySelector("[data-id=area-nessebar] .photo").classList.add("handoff-source");true');
 // Clip in page coordinates at the current scroll position (the viewport the reviewer sees).
 let r=await b.send('Page.captureScreenshot',{format:'jpeg',quality:77,clip:{x:0,y:await b.evaluate('scrollY'),width,height,scale:.5}});fs.writeFileSync(path.join(out,'handoff-origin.jpg'),Buffer.from(r.data,'base64'));
 await b.evaluate('document.querySelector("[data-id=area-nessebar] .photo-button").click();true');await sleep(150);await b.evaluate('document.querySelector("dialog .photo").classList.add("handoff-source");true');
 r=await b.send('Page.captureScreenshot',{format:'jpeg',quality:77,clip:{x:0,y:await b.evaluate('scrollY'),width,height,scale:.5}});fs.writeFileSync(path.join(out,'handoff-destination.jpg'),Buffer.from(r.data,'base64'));
 await b.key('Escape');await b.wait('!document.querySelector("dialog").open');await sleep(100);assert('prototype dialog returns focus to its trigger',await b.evaluate('document.activeElement.matches("[data-id=area-nessebar] .photo-button")'));
 await b.evaluate('document.querySelector(".view-nav a").focus();true');await b.key('Tab');const focus=await b.evaluate('({visible:document.activeElement.matches(":focus-visible"),style:getComputedStyle(document.activeElement).outlineStyle,width:getComputedStyle(document.activeElement).outlineWidth})');assert('keyboard focus visible',focus.visible&&focus.style!=='none'&&parseFloat(focus.width)>=3,focus);
 const version=await b.send('Browser.getVersion');fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify({date:new Date().toISOString(),browser:version.product,note:'Static prototype checks only; frames are the evidence.',checks,photos},null,2)+'\n');
 console.log(JSON.stringify({passed:checks.filter(x=>x.pass).length,total:checks.length},null,2));
}finally{b.close()}
