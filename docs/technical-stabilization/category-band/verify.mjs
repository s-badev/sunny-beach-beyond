// Focused production-preview verification for the Discover category band.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { browser, sleep } from '../../creative-pass/browser.mjs'

const output = path.dirname(fileURLToPath(import.meta.url))
const report = { date: new Date().toISOString(), browser: '', assertions: 0, failures: [], cases: [], console: [] }
const check = (name, pass, evidence) => {
  report.assertions += 1
  if (!pass) report.failures.push({ name, evidence })
}
const b = await browser()
b.on('Runtime.exceptionThrown', event => report.console.push({ type: 'exception', text: event.exceptionDetails?.text }))
b.on('Runtime.consoleAPICalled', event => {
  if (['error', 'warning'].includes(event.type)) report.console.push({ type: event.type, text: event.args.map(arg => arg.value ?? arg.description).join(' ') })
})

async function setup(width, language, route = '/discover?view=areas', reduced = false) {
  await b.send('Emulation.setDeviceMetricsOverride', { width, height: width === 390 ? 844 : 900, deviceScaleFactor: 1, mobile: width < 768 })
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] })
  await b.nav(route)
  await b.lang(language)
}

async function pointer(x, y) {
  await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 })
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 })
}

const bandState = () => b.evaluate(`(()=>{
  const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
  const rgb=s=>s.match(/[\\d.]+/g)?.slice(0,3).map(Number),linear=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
  const contrast=(a,b)=>{const x=rgb(a),y=rgb(b);if(!x||!y)return null;const l=x.map(linear),m=y.map(linear),aL=.2126*l[0]+.7152*l[1]+.0722*l[2],bL=.2126*m[0]+.7152*m[1]+.0722*m[2];return(Math.max(aL,bL)+.05)/(Math.min(aL,bL)+.05)};
  const nav=document.querySelector('.discover-views'),heading=document.querySelector('.discover-controls__heading'),plan=heading.querySelector('a');
  const links=[...nav.querySelectorAll('.discover-view')];
  return {viewport:innerWidth,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,nav:box(nav),heading:box(heading),plan:box(plan),planText:plan.textContent.trim(),standalone:{text:document.querySelector('.discover-count').textContent.trim(),hidden:document.querySelector('.discover-count').classList.contains('discover-sr-only'),role:document.querySelector('.discover-count').getAttribute('role')},links:links.map(link=>{const name=link.querySelector('.discover-view__name'),count=link.querySelector('.discover-view__count'),style=getComputedStyle(link),nameStyle=getComputedStyle(name),countStyle=getComputedStyle(count),rect=box(link),nameBox=box(name),countBox=box(count);return{view:link.dataset.view,current:link.getAttribute('aria-current'),text:link.innerText.trim().replace(/\\s+/g,' '),name:name.textContent,count:count.textContent,rect,nameBox,countBox,background:style.backgroundColor,nameColor:nameStyle.color,countColor:countStyle.color,nameSize:parseFloat(nameStyle.fontSize),countSize:parseFloat(countStyle.fontSize),nameContrast:contrast(nameStyle.color,style.backgroundColor),countContrast:contrast(countStyle.color,style.backgroundColor),before:getComputedStyle(link,'::before').opacity,after:{height:getComputedStyle(link,'::after').height,content:getComputedStyle(link,'::after').content}}}),grid:getComputedStyle(nav).gridTemplateColumns}
})()`)

try {
  report.browser = await b.evaluate('navigator.userAgent')
  for (const language of ['bg', 'en']) for (const width of [390, 768, 1440, 1920]) {
    await setup(width, language)
    const initial = await bandState()
    report.cases.push({ language, width, kind: 'layout', initial })
    const rows = new Set(initial.links.map(link => Math.round(link.rect.y))).size
    const columns = new Set(initial.links.map(link => Math.round(link.rect.x))).size
    check(`${language}/${width} responsive band`, initial.links.length === 4 && rows === (width < 768 ? 2 : 1) && columns === (width < 768 ? 2 : 4) && Math.max(...initial.links.map(link => link.rect.width)) - Math.min(...initial.links.map(link => link.rect.width)) <= 1, initial)
    check(`${language}/${width} readable hierarchy`, initial.links.every(link => link.nameSize >= 24 && link.countSize >= 13 && link.countSize <= 14 && link.countBox.y >= link.nameBox.bottom && link.nameBox.right <= link.rect.right && link.countBox.right <= link.rect.right), initial.links)
    check(`${language}/${width} contrast and active indicator`, initial.links.every(link => link.nameContrast >= 4.5 && link.countContrast >= 4.5) && initial.links.filter(link => link.current).length === 1 && initial.links.find(link => link.current).after.height === '3px', initial.links)
    check(`${language}/${width} heading, plan link and overflow`, initial.heading.bottom <= initial.nav.y && initial.plan.width >= 44 && initial.plan.height >= 44 && initial.plan.right <= width && initial.overflow <= 1, initial)
    check(`${language}/${width} default count announcement only`, initial.standalone.hidden && initial.standalone.role === 'status', initial.standalone)
    const hoverLink = initial.links.find(link => link.view === 'night')
    await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: hoverLink.rect.x + hoverLink.rect.width / 2, y: hoverLink.rect.y + hoverLink.rect.height / 2 })
    const hover = await b.evaluate(`(()=>{const link=document.querySelector('.discover-view[data-view="night"]'),style=getComputedStyle(link);return{background:style.backgroundColor,transform:style.transform}})()`)
    check(`${language}/${width} restrained inactive hover`, hover.background !== hoverLink.background && hover.transform === 'none', { before: hoverLink.background, hover })

    const observedCounts = {}
    for (const view of ['areas', 'beaches', 'places', 'night']) {
      const point = await b.evaluate(`(()=>{const link=document.querySelector('.discover-view[data-view="${view}"]'),count=link.querySelector('.discover-view__count');link.scrollIntoView({behavior:'instant',block:'center'});const r=count.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,target=document.elementFromPoint(x,y);return{x,y,inside:link===target||link.contains(target)}})()`)
      await pointer(point.x, point.y)
      await sleep(130)
      const selected = await b.evaluate(`(()=>({view:document.querySelector('.discover-view[aria-current]')?.dataset.view,url:location.pathname+location.search,dialog:!!document.querySelector('.discover-dialog[open]'),results:document.querySelectorAll('.discover-result').length,label:document.querySelector('.discover-view[data-view="${view}"] .discover-view__count').textContent.trim()}))()`)
      observedCounts[view] = selected.results
      check(`${language}/${width} ${view} real pointer`, point.inside && selected.view === view && selected.url === `/discover?view=${view}` && !selected.dialog && Number.parseInt(selected.label, 10) === selected.results, { point, selected })
    }
    report.cases.push({ language, width, kind: 'pointer totals', observedCounts })

    await setup(width, language)
    await b.evaluate(`document.querySelector('.discover-controls__heading a').focus()`)
    await b.key('Tab')
    await b.key('ArrowRight')
    const focused = await b.evaluate(`(()=>{const link=document.activeElement,r=link.getBoundingClientRect(),s=getComputedStyle(link);return{view:link.dataset.view,visible:link.matches(':focus-visible'),outline:s.outlineStyle,width:parseFloat(s.outlineWidth),offset:parseFloat(s.outlineOffset),inside:r.left-7>=0&&r.right+7<=innerWidth}})()`)
    await b.key('Enter')
    await b.wait(`document.querySelector('.discover-view[aria-current]')?.dataset.view==='beaches'`, 3000)
    check(`${language}/${width} keyboard focus and activation`, focused.view === 'beaches' && focused.visible && focused.outline !== 'none' && focused.width >= 3 && focused.inside, focused)
  }

  await setup(1440, 'en', '/discover?view=beaches&area=nessebar')
  const filtered = await bandState()
  check('filtered standalone count visible', !filtered.standalone.hidden && filtered.standalone.text.startsWith('1 ') && filtered.links.map(link => Number.parseInt(link.count, 10)).join(',') === '4,6,7,4', filtered)

  await setup(1440, 'bg', '/discover?view=places&q=no-such-coastal-record')
  const emptySearch = await bandState()
  check('zero-result search count visible and category counts dynamic', !emptySearch.standalone.hidden && emptySearch.standalone.text === '0 резултата' && emptySearch.links.every(link => link.count === '0 резултата'), emptySearch)

  await setup(1440, 'en')
  for (const view of ['beaches', 'places']) {
    const point = await b.evaluate(`(()=>{const r=document.querySelector('.discover-view[data-view="${view}"]').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})()`)
    await pointer(point.x, point.y)
    await sleep(100)
  }
  await b.evaluate('history.back()')
  await b.wait(`document.querySelector('.discover-view[aria-current]')?.dataset.view==='beaches'`, 3000)
  const back = await bandState()
  await b.evaluate('history.forward()')
  await b.wait(`document.querySelector('.discover-view[aria-current]')?.dataset.view==='places'`, 3000)
  const forward = await bandState()
  check('Back/Forward restores category band state', back.links.find(link => link.current)?.view === 'beaches' && forward.links.find(link => link.current)?.view === 'places', { back, forward })

  await setup(1440, 'en', '/discover?view=places')
  const detailPoint = await b.evaluate(`(()=>{const e=document.querySelector('.discover-result__trigger'),r=e.getBoundingClientRect();e.scrollIntoView({behavior:'instant',block:'center'});const q=e.getBoundingClientRect();return{x:q.left+q.width/2,y:q.top+q.height/2}})()`)
  await pointer(detailPoint.x, detailPoint.y)
  await b.wait(`!!document.querySelector('.discover-dialog[open]')`, 3000)
  await b.key('Escape')
  await b.wait(`!document.querySelector('.discover-dialog[open]')`, 3000)
  const afterDetail = await b.evaluate(`({dialog:!!document.querySelector('.discover-dialog[open]'),flight:document.querySelectorAll('.discover-dialog__flight,.discover-dialog__compact-flight').length,view:document.querySelector('.discover-view[aria-current]')?.dataset.view})`)
  check('detail open/close leaves navigation clear', !afterDetail.dialog && afterDetail.flight === 0 && afterDetail.view === 'places', afterDetail)

  await setup(390, 'en', '/discover?view=night', true)
  const reduced = await bandState()
  const animations = await b.evaluate(`document.getAnimations().filter(animation=>animation.playState==='running').length`)
  check('reduced motion keeps complete band', reduced.links.length === 4 && animations === 0 && reduced.overflow <= 1, { reduced, animations })
} finally {
  b.close()
  fs.writeFileSync(path.join(output, 'verification.json'), JSON.stringify(report, null, 2) + '\n')
}

console.log(JSON.stringify({ assertions: report.assertions, failures: report.failures.length, console: report.console.length }))
if (report.failures.length || report.console.length) process.exitCode = 1
