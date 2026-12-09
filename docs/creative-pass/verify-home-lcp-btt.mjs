// Focused production-preview lab. BASE defaults to :4173. PHASE=before|after.
// Uses the exact 2026-10-05 mobile profile from verify-home-redesign.mjs.
import fs from 'node:fs'
import path from 'node:path'
import { browser, sleep } from './browser.mjs'

const phase = process.env.PHASE || 'before'
if (!['before', 'after'].includes(phase)) throw Error('PHASE must be before or after')
const reportLabel = process.env.REPORT_LABEL || phase
if (!/^[a-z-]+$/.test(reportLabel)) throw Error('REPORT_LABEL must contain letters or hyphens')
const base = process.env.BASE || 'http://127.0.0.1:4173'
const out = path.resolve('docs/creative-pass/home-lcp-btt')
fs.mkdirSync(out, { recursive: true })
const output = path.join(out, `${reportLabel}.json`)
if (fs.existsSync(output)) throw Error(`Refusing to overwrite ${output}`)
const b = await browser()
const { send, evaluate } = b
const observer = `(() => {
  window.__taskPerf={lcp:[],cls:0,shifts:[],longTasks:[]};
  new PerformanceObserver(l=>{for(const e of l.getEntries())window.__taskPerf.lcp.push({t:e.startTime,url:e.url,id:e.id,size:e.size,tag:e.element?.tagName,cls:e.element?.className,source:e.element?.currentSrc})}).observe({type:'largest-contentful-paint',buffered:true});
  new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput){window.__taskPerf.cls+=e.value;window.__taskPerf.shifts.push({t:e.startTime,v:e.value})}}).observe({type:'layout-shift',buffered:true});
  new PerformanceObserver(l=>{for(const e of l.getEntries())window.__taskPerf.longTasks.push({t:e.startTime,d:e.duration})}).observe({type:'longtask',buffered:true});
})()`
const diagnostic = `(() => {const animate=Element.prototype.animate;Element.prototype.animate=function(frames,options){const instance=animate.call(this,frames,options);if(this.closest?.('.coast-hero'))instance.finish();return instance}})()`
const data={phase,date:new Date().toISOString(),base,profile:{viewport:'390x844',dpr:2,mobile:true,cpuThrottle:4,latencyMs:150,downloadBps:1638.4*1024/8,uploadBps:675*1024/8,cacheDisabled:true,waitMs:7000},runs:[],openingDisabled:[],collision:{},visual:[]}
const setMedia=async(w,h,dpr=1,mobile=w<768,reduced=false)=>{
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:dpr,mobile})
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]})
}
async function runLab(disableOpening,i){
  await send('Network.setCacheDisabled',{cacheDisabled:true})
  await send('Network.clearBrowserCache')
  await send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1638.4*1024/8,uploadThroughput:675*1024/8})
  await send('Emulation.setCPUThrottlingRate',{rate:4})
  await setMedia(390,844,2,true)
  const oid=(await send('Page.addScriptToEvaluateOnNewDocument',{source:observer})).identifier
  const did=disableOpening?(await send('Page.addScriptToEvaluateOnNewDocument',{source:diagnostic})).identifier:null
  await send('Page.navigate',{url:'about:blank'})
  await sleep(150)
  await send('Page.navigate',{url:`${base}/?task=${phase}-${disableOpening?'no-opening':'normal'}-${i}`})
  await b.wait("document.querySelector('.coast-hero img') && !document.querySelector('.app-loading')",60000)
  await sleep(7000)
  const result=await evaluate(`(() => {
    const p=performance, n=p.getEntriesByType('navigation')[0], img=document.querySelector('.coast-hero img'), src=img.currentSrc;
    const r=p.getEntriesByType('resource'), hero=r.find(x=>x.name===src), lcp=window.__taskPerf.lcp.at(-1);
    const lines=r.filter(x=>x.name.includes('.css')||x.name.includes('.js')||x.name.includes('fonts.googleapis')||x.name.includes('fonts.gstatic')).map(x=>({name:x.name,start:x.startTime,end:x.responseEnd,transferBytes:x.transferSize,duration:x.duration}));
    const box=img.getBoundingClientRect();
    return {lcp,cls:window.__taskPerf.cls,shifts:window.__taskPerf.shifts,longTasks:window.__taskPerf.longTasks,
      navigation:{start:n.startTime,ttfb:n.responseStart,domContentLoaded:n.domContentLoadedEventEnd,load:n.loadEventEnd,transferBytes:n.transferSize},
      hero:{url:src,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,renderedWidth:box.width,renderedHeight:box.height,loading:img.loading,priority:img.fetchPriority,complete:img.complete,resource:hero?{start:hero.startTime,responseStart:hero.responseStart,responseEnd:hero.responseEnd,transferBytes:hero.transferSize,encodedBytes:hero.encodedBodySize,decodedBytes:hero.decodedBodySize}:null},
      competing:lines,ready:document.querySelector('.coast-hero').dataset.ready,compass:document.querySelector('.coast-hero').dataset.compass,
      tasksTotal:window.__taskPerf.longTasks.reduce((a,t)=>a+t.d,0)}
  })()`)
  result.parts=result.hero.resource&&result.lcp?{
    ttfb:result.navigation.ttfb,
    requestDelay:result.hero.resource.start-result.navigation.ttfb,
    resourceDuration:result.hero.resource.responseEnd-result.hero.resource.start,
    transferPhase:result.hero.resource.responseEnd-result.hero.resource.responseStart,
    renderDelay:result.lcp.t-result.hero.resource.responseEnd,
  }:null
  if(did)await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:did})
  await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:oid})
  return result
}
const rect='e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}}'
async function inspectCollision(lang,w,h,reduced=false){
  await send('Emulation.setCPUThrottlingRate',{rate:1})
  await send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1})
  await send('Network.setCacheDisabled',{cacheDisabled:false})
  await setMedia(w,h,1,w<768,reduced)
  const lid=(await send('Page.addScriptToEvaluateOnNewDocument',{source:`try{localStorage.setItem('sunny-beach-language','${lang}')}catch{}`})).identifier
  await send('Page.navigate',{url:'about:blank'})
  await send('Page.navigate',{url:`${base}/?collision=${phase}-${lang}-${w}-${reduced}`})
  await b.wait("document.querySelector('.plan-teaser__all') && !document.querySelector('.app-loading')",30000)
  await sleep(1000)
  const y=await evaluate("(() => {const a=document.querySelector('.plan-teaser__all'),r=a.getBoundingClientRect();return r.top+scrollY})()")
  const rows=[]
  for(const offset of [-h+60,-h+100,-h+140,-h+180,-h+220,-h+260,-h+300,-h+340,-h+380,-h+420,-h+460,-h+500,-h+540,-h+580,-h+620,-h+660,0,100]){
    await evaluate(`scrollTo({top:${y+offset},behavior:'instant'})`);await sleep(90)
    rows.push(await evaluate(`(() => {const r=${rect},button=document.querySelector('.back-to-top'),cta=document.querySelector('.plan-teaser__all'),b=r(button),a=r(cta),footer=r(document.querySelector('.coast-footer'));
      const overlap=a&&b?Math.max(0,Math.min(a.right,b.right)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)):0;
      return {scrollY,button:b,cta:a,footer,overlap,buttonFocused:button===document.activeElement,buttonName:button?.getAttribute('aria-label'),buttonVisible:!!button&&getComputedStyle(button).visibility!=='hidden',ctaHit:a?document.elementFromPoint(Math.min(innerWidth-28,a.x+a.w-28),Math.max(0,Math.min(innerHeight-5,a.y+a.h/2)))?.closest('a')===cta:false,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}
    })()`))
  }
  await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:lid})
  return rows
}
try {
  data.browser=(await send('Browser.getVersion')).product
  for(let i=0;i<3;i++)data.runs.push(await runLab(false,i))
  if(phase==='before')for(let i=0;i<2;i++)data.openingDisabled.push(await runLab(true,i))
  const median=rows=>[...rows].sort((a,b)=>a.lcp.t-b.lcp.t)[Math.floor(rows.length/2)].lcp.t
  data.medianLcp=median(data.runs)
  if(data.openingDisabled.length)data.diagnosticMedian=median(data.openingDisabled)
  for(const lang of ['bg','en'])data.collision[`${lang}-390`]=await inspectCollision(lang,390,844)
  for(const w of [360,768,1440])for(const lang of ['bg','en'])data.collision[`${lang}-${w}`]=await inspectCollision(lang,w,w===768?1024:900)
}finally{
  b.close()
  fs.writeFileSync(output,JSON.stringify(data,null,2)+'\n')
  console.log(JSON.stringify({output,runs:data.runs.map(x=>x.lcp?.t),medianLcp:data.medianLcp,diagnostic:data.openingDisabled.map(x=>x.lcp?.t),collisions:Object.fromEntries(Object.entries(data.collision).map(([k,v])=>[k,v.filter(r=>r.overlap>0).map(r=>({scrollY:r.scrollY,area:r.overlap,cta:r.cta,button:r.button})).slice(0,3)]))},null,2))
}
