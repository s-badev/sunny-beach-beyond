import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import ts from 'typescript'
import sharp from 'sharp'
import { browser, out, sleep } from './browser.mjs'

const report = { checkedAt:'2026-10-02', runAt:new Date().toISOString(), settings:{url:'http://127.0.0.1:4173',height:900,DPR:1,throttling:'none'}, checks:[], facts:[], history:[], captures:[] }
const check=(name,pass,actual)=>{report.checks.push({name,pass:Boolean(pass),actual});if(!pass)console.error('FAIL',name,JSON.stringify(actual))}
async function stories(source) {
  const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText
  return (await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))).areaStories
}
const current=await stories(fs.readFileSync('src/data/areaStories.ts','utf8'))
const old=await stories(execFileSync('git',['show','d0eb44d:src/data/areaStories.ts'],{encoding:'utf8'}))
for(const [area,story] of Object.entries(current)) {
  check(`${area}: homepage/Plan fields unchanged`,['chapter','fact','summary'].every(key=>JSON.stringify(story[key])===JSON.stringify(old[area][key])))
  check(`${area}: up to three sourced facts`,story.facts.length<=3 && story.facts.every(f=>f.source.url && f.source.checkedAt==='2026-10-02' && story.sources.some(s=>s.url===f.source.url)))
  for(const fact of story.facts) {
    report.facts.push({area,...fact})
    if(fact.countTo!==undefined) check(`${area}/${fact.id}: exact standalone integer count`,Number.isSafeInteger(fact.countTo) && String(fact.countTo)===fact.value.bg && String(fact.countTo)===fact.value.en && area==='sveti-vlas')
  }
  for(const item of story.history??[]) report.history.push({area,...item})
  for(const language of ['bg','en']) check(`${area}/${language}: profile <=110 words`,!story.profile || story.profile[language].split(/\s+/).length<=110)
}
const b=await browser()
const widths=[360,390,768,1440,1920]
const sheets=new Map()
const click=selector=>b.evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`)
const open=async area=>{await click(`#guide-trigger-area-${area}`);await b.wait("!!document.querySelector('dialog[open] .discover-area')")}
const close=async()=>{await click('.discover-dialog__close');await b.wait("!document.querySelector('dialog')?.open && !new URLSearchParams(location.search).has('detail')");await sleep(230)}
async function snapshot() {
  const r=await b.evaluate("(() => {const r=document.querySelector('.discover-dialog__panel').getBoundingClientRect();return {left:Math.round(r.left),width:Math.round(r.width)}})()")
  const shot=await b.send('Page.captureScreenshot',{format:'jpeg',quality:78,captureBeyondViewport:false})
  return sharp(Buffer.from(shot.data,'base64')).extract({left:r.left,top:0,width:r.width,height:900}).resize({width:340}).jpeg({quality:80}).toBuffer()
}
async function makeSheets() {
  for(const [name,views] of sheets) {
    const sizes=await Promise.all(views.map(async x=>({top:(await sharp(x.top).metadata()).height,bottom:(await sharp(x.bottom).metadata()).height})))
    const height=Math.max(...sizes.flatMap(x=>[x.top,x.bottom]))
    const inputs=[]
    for(let i=0;i<views.length;i++) {
      for(const [row,key] of ['top','bottom'].entries()) {
        const svg=Buffer.from(`<svg width="340" height="28"><rect width="340" height="28" fill="#082a3c"/><text x="10" y="20" font-size="15" fill="white" font-family="Arial">${widths[i]} px / ${name} / ${key}</text></svg>`)
        inputs.push({input:svg,left:i*340,top:row*(height+28)},{input:views[i][key],left:i*340,top:row*(height+28)+28})
      }
    }
    const file=`area-content-${name}.jpg`
    await sharp({create:{width:1700,height:(height+28)*2,channels:3,background:'#faf7ef'}}).composite(inputs).jpeg({quality:83}).toFile(path.join(out,file))
    report.captures.push(file)
  }
}
try {
  report.browser=(await b.send('Browser.getVersion')).product
  for(const language of ['bg','en']) for(const width of widths) {
    await b.viewport(width);await b.nav('/discover?view=areas');await b.lang(language)
    for(const [area,story] of Object.entries(current)) {
      const name=`${language}/${width}/${area}`
      await b.evaluate(`document.querySelector('#guide-trigger-area-${area}').scrollIntoView({block:'center',behavior:'instant'})`);await sleep(100)
      const before=await b.evaluate('({scroll:scrollY,idx:history.state.idx})')
      await open(area);await sleep(120)
      const early=await b.evaluate("[...document.querySelectorAll('.discover-area__facts dd > span[aria-hidden]')].map(x=>x.textContent)")
      await sleep(1250)
      const actual=await b.evaluate(`(() => {
        const d=document.querySelector('dialog'),p=d.querySelector('.discover-dialog__panel'),sc=d.querySelector('.discover-dialog__content'),plan=d.querySelector('.discover-dialog__plan'),close=d.querySelector('.discover-dialog__close'),rect=plan.getBoundingClientRect();
        const text=s=>d.querySelector(s)?.textContent.trim();
        return {lead:text('.discover-dialog__lead'),profile:text('.discover-area__profile'),forWhom:text('#discover-area-for-whom + p'),todo:[...d.querySelectorAll('.discover-area__todo li')].map(x=>x.textContent.trim()),history:[...d.querySelectorAll('.discover-area__history li')].map(x=>x.textContent.trim()),historySources:[...d.querySelectorAll('.discover-area__history a')].map(x=>x.getAttribute('href')),nightlife:text('.discover-area__nightlife p'),practical:text('.discover-area__practical'),
          facts:[...d.querySelectorAll('[data-fact]')].map(x=>({id:x.dataset.fact,value:x.querySelector('dd > span[aria-hidden]').textContent,label:x.querySelector('dt').textContent,source:x.querySelector('a').getAttribute('href'),countTo:x.querySelector('[data-count-to]')?.dataset.countTo})),
          overflow:document.documentElement.scrollWidth-innerWidth,innerOverflow:sc.scrollWidth-sc.clientWidth,panelWidth:p.getBoundingClientRect().width,
          mobileClose:getComputedStyle(close.querySelector('.discover-dialog__return')).display,desktopClose:getComputedStyle(close.querySelector('.discover-dialog__desktop-close')).display,closeCount:d.querySelectorAll('button').length,
          detail:new URLSearchParams(location.search).get('detail'),idx:history.state.idx,
          action:{top:rect.top,bottom:rect.bottom,height:rect.height},listStyle:getComputedStyle(d.querySelector('.discover-area__todo')??d).listStyleType,
          minimumText:Math.min(...[...d.querySelectorAll('.discover-dialog__copy :is(p,li,dt,a)')].map(x=>parseFloat(getComputedStyle(x).fontSize))),
          practicalLast:!d.querySelector('.discover-area__practical')||d.querySelector('.discover-area').lastElementChild.classList.contains('discover-area__practical'),
          scroller:{height:sc.clientHeight,content:sc.scrollHeight}};})()`)
      check(`${name}: localized lead/profile/todo`,actual.lead===story.lead[language] && actual.profile===story.profile?.[language] && actual.forWhom===story.forWhom?.[language] && JSON.stringify(actual.todo)===JSON.stringify(story.todo.map(x=>x[language])),actual)
      check(`${name}: facts/source links/count targets`,actual.facts.length===story.facts.length && actual.facts.every((f,i)=>f.value===story.facts[i].value[language] && f.label===story.facts[i].label[language] && f.source===story.facts[i].source.url && f.countTo===(story.facts[i].countTo===undefined?undefined:String(story.facts[i].countTo))),actual.facts)
      check(`${name}: only intended counts animate`,story.facts.some(f=>f.countTo!==undefined) ? Number(early[0])>=0 && Number(early[0])<300 : JSON.stringify(early)===JSON.stringify(story.facts.map(f=>f.value[language])),early)
      check(`${name}: mobile/desktop single close and pinned action`,actual.closeCount===1 && (width<1024?actual.mobileClose!=='none'&&actual.desktopClose==='none':actual.desktopClose!=='none'&&actual.mobileClose==='none') && actual.action.height>=44 && actual.action.top>=0 && actual.action.bottom<=900)
      check(`${name}: dialog URL pushes once`,actual.detail===`area-${area}` && actual.idx===before.idx+1)
      check(`${name}: layout/type/list semantics`,actual.overflow<=1 && actual.innerOverflow<=1 && actual.minimumText>=12 && Math.abs(actual.panelWidth-(width<1024?width:620))<1 && (!story.todo.length || actual.listStyle==='disc'))
      const legibility=await b.evaluate(`(() => {
        const luminance=color=>{const rgb=color.match(/[\\d.]+/g).slice(0,3).map(x=>Number(x)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722};
        const pairs=[...document.querySelectorAll('.discover-dialog__copy :is(h2,h3,p,li,dt,dd,a), .discover-dialog__close, .discover-dialog__plan')].map(x=>{let el=x,bg;while(el){bg=getComputedStyle(el).backgroundColor;if(bg!=='rgba(0, 0, 0, 0)'&&bg!=='transparent')break;el=el.parentElement}const fg=getComputedStyle(x).color,a=luminance(fg),b=luminance(bg);return {foreground:fg,background:bg,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)}});
        const bounded=[...document.querySelectorAll('.discover-area__facts dd > span[aria-hidden]')].every(x=>{const p=x.parentElement.getBoundingClientRect(),r=new Range();r.selectNodeContents(x);return [...r.getClientRects()].every(t=>t.left>=p.left-1&&t.right<=p.right+1)});
        return {minimumContrast:Math.min(...pairs.map(x=>x.ratio)),pairs:[...new Map(pairs.map(x=>[x.foreground+x.background,x])).values()],bounded};})()`)
      check(`${name}: text contrast >=4.5 and fact values stay in columns`,legibility.minimumContrast>=4.5 && legibility.bounded,legibility)
      check(`${name}: specific blocks and <=one practical line`,actual.nightlife===story.nightlife?.text[language] && JSON.stringify(actual.history)===JSON.stringify((story.history??[]).map(x=>`${x.period[language]} — ${x.text[language]}`)) && JSON.stringify(actual.historySources)===JSON.stringify((story.history??[]).map(x=>x.source.url)) && actual.practicalLast && (actual.practical?actual.practical.endsWith(story.practicalNote?.[language]):!story.practicalNote))
      if(area==='elenite') check(`${name}: only geographic lead/facts`,actual.todo.length===0 && !actual.profile && !actual.nightlife && !actual.history.length && !actual.practical && !await b.evaluate("!!document.querySelector('#discover-area-for-whom')"))
      const top=await snapshot()
      await b.evaluate("document.querySelector('.discover-dialog__content').scrollTo({top:document.querySelector('.discover-dialog__content').scrollHeight,behavior:'instant'})");await sleep(100)
      const bottom=actual.scroller.content>actual.scroller.height?await snapshot():top
      const key=`${area}-${language}`;if(!sheets.has(key))sheets.set(key,[]);sheets.get(key).push({top,bottom})
      const pinned=await b.evaluate("({top:document.querySelector('.discover-dialog__plan').getBoundingClientRect().top,bottom:document.querySelector('.discover-dialog__plan').getBoundingClientRect().bottom,barTop:document.querySelector('.discover-dialog__bar').getBoundingClientRect().top})")
      check(`${name}: action/close remain pinned at content end`,pinned.top>=0 && pinned.bottom<=900 && pinned.barTop===0,pinned)
      await b.evaluate("document.querySelector('.discover-dialog__plan').focus()");await b.key('Tab')
      const focus=await b.evaluate("({close:document.activeElement.classList.contains('discover-dialog__close'),outline:getComputedStyle(document.activeElement).outlineWidth})")
      check(`${name}: keyboard trap/visible close focus`,focus.close && parseFloat(focus.outline)>=3,focus)
      await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8});await b.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8})
      check(`${name}: reverse focus trap`,await b.evaluate("document.activeElement.classList.contains('discover-dialog__plan')"))
      await b.key('Escape');await b.wait("!document.querySelector('dialog')?.open && !new URLSearchParams(location.search).has('detail')");await sleep(230)
      const returned=await b.evaluate('({scroll:scrollY,focus:document.activeElement.id,idx:history.state.idx})')
      check(`${name}: Escape restores history/scroll/card`,returned.focus===`guide-trigger-area-${area}` && returned.idx===before.idx && Math.abs(returned.scroll-before.scroll)<2,returned)
      await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
      await open(area);await sleep(120)
      const reduced=await b.evaluate("({values:[...document.querySelectorAll('.discover-area__facts dd > span[aria-hidden]')].map(x=>x.textContent),transform:getComputedStyle(document.querySelector('.discover-dialog__panel')).transform})")
      check(`${name}: reduced motion static final facts`,JSON.stringify(reduced.values)===JSON.stringify(story.facts.map(f=>f.value[language])) && ['none','matrix(1, 0, 0, 1, 0, 0)'].includes(reduced.transform),reduced)
      await close();await b.send('Emulation.setEmulatedMedia',{features:[]})
    }
    console.log('Completed',language,width)
  }
  await makeSheets()
  for(const language of ['bg','en']) {
    await b.viewport(390);await b.nav('/discover?view=areas');await b.lang(language);await open('sveti-vlas');await sleep(1400)
    await b.evaluate("document.querySelector('.discover-dialog__content').scrollTo({top:9999,behavior:'instant'})");await b.lang(language==='bg'?'en':'bg');await sleep(100)
    check(`${language}: same open counter does not restart on scroll/language change`,await b.evaluate("document.querySelector('[data-count-to=\"300\"]').textContent==='300'"))
    await close();await open('sveti-vlas');await sleep(120);await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await sleep(120)
    check(`${language}: live reduced motion completes active counter`,await b.evaluate("document.querySelector('[data-count-to=\"300\"]').textContent==='300'"));await close();await b.send('Emulation.setEmulatedMedia',{features:[]})
  }
  // Area-specific return flow and direct/refresh/back handling, with pinned action.
  for(const language of ['bg','en']) for(const width of [390,1920]) {
    await b.viewport(width);await b.nav('/discover?view=areas');await b.lang(language)
    await b.evaluate("document.querySelector('#guide-trigger-area-elenite').scrollIntoView({block:'center',behavior:'instant'})");await sleep(100)
    const scroll=await b.evaluate('scrollY')
    await open('elenite');await sleep(250);await click('.discover-dialog__plan');await b.wait("location.pathname==='/plan' && !!document.querySelector('.plan-back__link')");await sleep(350)
    const link=await b.evaluate("({href:document.querySelector('.plan-back__link').getAttribute('href'),label:document.querySelector('.plan-back__link').textContent.trim()})")
    check(`${language}/${width}: contextual area BackLink`,link.href==='/discover?view=areas' && link.label===(language==='bg'?'Назад към Райони':'Back to Areas'),link)
    await b.send('Page.reload');await b.wait("!!document.querySelector('.plan-back__link')");await sleep(300)
    check(`${language}/${width}: refresh retains origin`,await b.evaluate("document.querySelector('.plan-back__link').getAttribute('href')==='/discover?view=areas'"))
    await click('.plan-back__link');await b.wait("location.pathname==='/discover' && !document.querySelector('dialog')?.open");await sleep(350)
    check(`${language}/${width}: Plan returns closed area/scroll/focus`,await b.evaluate(`document.activeElement.id==='guide-trigger-area-elenite' && Math.abs(scrollY-${scroll})<2 && !new URLSearchParams(location.search).has('detail')`))
    await b.nav('/discover?view=areas&detail=area-nessebar');await b.wait("!!document.querySelector('dialog[open] .discover-area')")
    const idx=await b.evaluate('history.state.idx');await close()
    check(`${language}/${width}: direct detail closes by replace`,await b.evaluate(`history.state.idx===${idx}`))
    await open('nessebar');await b.send('Page.reload');await b.wait("!!document.querySelector('dialog[open] .discover-area')");await sleep(250)
    await b.evaluate('history.back()');await b.wait("!document.querySelector('dialog')?.open");await sleep(250)
    check(`${language}/${width}: refreshed dialog Back closes`,await b.evaluate(`history.state.idx===${idx} && !new URLSearchParams(location.search).has('detail')`))
    await b.evaluate('history.forward()');await b.wait("!!document.querySelector('dialog[open] .discover-area')")
    check(`${language}/${width}: Forward reopens URL detail`,await b.evaluate("new URLSearchParams(location.search).get('detail')==='area-nessebar'"));await close()
  }
} catch(error) { check('harness completion',false,String(error.stack??error)) }
finally {
  b.close();report.passed=report.checks.filter(x=>x.pass).length;report.failed=report.checks.length-report.passed
  fs.writeFileSync(path.join(out,'area-content-verification.json'),JSON.stringify(report,null,2)+'\n')
}
console.log(`${report.passed}/${report.checks.length} passed`)
if(report.failed)process.exitCode=1
