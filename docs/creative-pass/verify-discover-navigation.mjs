import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'
const b = await browser()
const checks=[]
const metrics=[]
const check=(name,pass,evidence)=>{checks.push({name,pass:!!pass,evidence});if(!pass)console.error('FAIL',name,JSON.stringify(evidence))}
const legacy={ '/vibes':'/#rhythm','/areas':'/discover?view=areas','/beaches':'/discover?view=beaches','/nightlife':'/discover?view=night','/notes':'/plan#tips','/map':'/plan#map','/places':'/discover?view=places','/routes':'/plan#routes','/archive':'/discover?view=areas&area=nessebar' }
try {
  const version=await b.send('Browser.getVersion')
  metrics.push({browser:version.product})
  for(const language of ['bg','en']) for(const width of [360,1440]) {
    await b.viewport(width)
    for(const [from,to] of Object.entries(legacy)) {
      await b.nav(from);await b.lang(language)
      const state=await b.evaluate("({url:location.pathname+location.search+location.hash,anchor:location.hash?!!document.getElementById(location.hash.slice(1)):true,width:innerWidth,scroll:document.documentElement.scrollWidth})")
      check(`${language}/${width} legacy ${from}`,state.url===to&&state.anchor&&state.scroll<=state.width,state)
    }
    for(const [route,id,rhythm] of [['/discover?view=beaches','beach-central','beach'],['/discover?q='+encodeURIComponent(language==='bg'?'Старият Несебър':'Old Nessebar'),'place-nessebar','old-town'],['/discover?view=night','night-clubs','night']]) {
      await b.nav(route);await b.lang(language)
      await b.evaluate(`document.querySelector('#guide-trigger-${id}').click()`)
      await b.wait("document.querySelector('dialog').open")
      await sleep(260)
      await b.evaluate("document.querySelector('.discover-dialog__plan').click()")
      await b.wait("document.querySelector('[data-page-path=\"/plan\"]') && !document.querySelector('dialog')")
      check(`${language}/${width} core task ${rhythm}`,await b.evaluate(`location.pathname==='/plan' && new URLSearchParams(location.search).get('rhythm')==='${rhythm}' && getComputedStyle(document.body).overflow!=='hidden'`))
    }
    await b.nav('/discover?view=beaches');await b.lang(language)
    // Read the actual production image selected by Chrome, with decoded dimensions.
    await b.evaluate("document.querySelector('.discover-results').scrollIntoView({block:'start'})")
    await sleep(500)
    await b.evaluate('Promise.all([...document.images].filter(i=>i.complete&&i.naturalWidth).map(i=>i.decode()))')
    const images=await b.evaluate("[...document.querySelectorAll('.discover-result img')].map(i=>{const r=i.getBoundingClientRect(),timing=performance.getEntriesByName(i.currentSrc).at(-1);return {src:i.currentSrc,naturalWidth:i.naturalWidth,naturalHeight:i.naturalHeight,renderedWidth:r.width,renderedHeight:r.height,transferSize:timing?.transferSize,encodedBodySize:timing?.encodedBodySize,duration:timing?.duration,caption:i.parentElement.textContent.trim()}})")
    metrics.push({language,width,images})
    check(`${language}/${width} delivered image ratio`,images.every(i=>i.renderedHeight>0&&Math.abs(i.renderedWidth/i.renderedHeight-1.5)<.01),images)
  }
  for(const language of ['bg','en']) for(const width of [360,390,768,1440,1920]) {
    await b.viewport(width);await b.nav('/discover?view=areas');await b.lang(language)
    const targets=await b.evaluate("[...document.querySelectorAll('.guide-page--discover > header a, .guide-page--discover > header button, .guide-page--discover > header input, .discover-views a, .discover-controls__heading a')].map(e=>{const r=e.getBoundingClientRect();return {name:e.getAttribute('aria-label')||e.textContent||e.name,width:r.width,height:r.height}})")
    check(`${language}/${width} new control 44px targets`,targets.every(t=>t.width>=44&&t.height>=44),targets)
    await b.evaluate("document.querySelector('#guide-trigger-area-nessebar').scrollIntoView({block:'center',behavior:'instant'})")
    await sleep(100)
    const trigger=await b.evaluate("(()=>{const r=document.querySelector('#guide-trigger-area-nessebar').getBoundingClientRect();return {x:r.x+r.width/2,y:Math.min(innerHeight-10,Math.max(10,r.y+r.height/2)),scroll:scrollY}})()")
    await b.send('Input.dispatchMouseEvent',{type:'mousePressed',x:trigger.x,y:trigger.y,button:'left',clickCount:1})
    await b.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:trigger.x,y:trigger.y,button:'left',clickCount:1})
    await b.wait("document.querySelector('dialog').open");await sleep(260)
    const before=await b.evaluate("(()=>{const p=document.querySelector('.discover-dialog__panel');return {scroll:scrollY,height:p.clientHeight,content:p.scrollHeight,close:p.querySelector('button').getBoundingClientRect().top}})()")
    await b.evaluate("document.querySelector('.discover-dialog__panel').scrollTo(0,10000)")
    await sleep(100)
    const after=await b.evaluate("(()=>{const p=document.querySelector('.discover-dialog__panel'),r=p.querySelector('button').getBoundingClientRect();return {scroll:scrollY,panelScroll:p.scrollTop,closeTop:r.top,closeBottom:r.bottom,closeHeight:r.height,closeWidth:r.width}})()")
    check(`${language}/${width} pointer opens and background stays`,after.scroll===trigger.scroll&&after.scroll===before.scroll,{trigger,before,after})
    check(`${language}/${width} long dialog own scroll/sticky close`,before.content>before.height&&after.panelScroll>0&&after.closeTop>=0&&after.closeBottom<900&&after.closeHeight>=44,{before,after})
    await b.key('Escape');await b.wait("!document.querySelector('dialog').open")
    check(`${language}/${width} pointer trigger exact return`,await b.evaluate("document.activeElement.id==='guide-trigger-area-nessebar'"))
  }
} catch(e){check('harness completion',false,String(e.stack||e))}
finally {
  const result={checkedAt:new Date().toISOString(),checks,metrics,passed:checks.filter(c=>c.pass).length,failed:checks.filter(c=>!c.pass).length,unmeasured:['deployed HTTP redirects','field performance','screen reader','physical devices']}
  fs.writeFileSync(path.join(out,'discover-navigation-verification.json'),JSON.stringify(result,null,2)+'\n')
  console.log(`${result.passed}/${checks.length} passed`);b.close();if(result.failed)process.exitCode=1
}
