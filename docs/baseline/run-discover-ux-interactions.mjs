import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
const outDir = path.join(process.cwd(), 'docs/baseline')
const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'sunny-browser-'))
const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-extensions', '--no-first-run',
  '--remote-debugging-port=0', '--user-data-dir=' + userData,
  '--host-resolver-rules=MAP fonts.googleapis.com ~NOTFOUND,MAP fonts.gstatic.com ~NOTFOUND',
  'about:blank'
], { stdio: 'ignore', windowsHide: true })
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const portFile = path.join(userData, 'DevToolsActivePort')
let port
for (let i = 0; i < 100; i++) {
  if (fs.existsSync(portFile)) { port = Number(fs.readFileSync(portFile, 'utf8').split(/\r?\n/)[0]); break }
  await sleep(100)
}
if (!port) throw new Error('Chrome port unavailable')
const pages = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json()
const ws = new WebSocket(pages.find(page => page.type === 'page').webSocketDebuggerUrl)
await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }) })
let id = 0
const pending = new Map()
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data)
  if (!m.id) return
  const task = pending.get(m.id)
  if (!task) return
  pending.delete(m.id)
  if (m.error) task.reject(new Error(JSON.stringify(m.error)))
  else task.resolve(m.result)
})
function send(method, params = {}) {
  const token = ++id
  return new Promise((resolve, reject) => { pending.set(token, { resolve, reject }); ws.send(JSON.stringify({ id: token, method, params })) })
}
async function evaluate(expression) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text)
  return r.result.value
}
async function waitFor(expression, max = 10000) {
  for (let i = 0; i < max / 100; i++) {
    if (await evaluate(expression)) return
    await sleep(100)
  }
  throw new Error('Timeout: ' + expression)
}
async function navigate(route) {
  await send('Page.navigate', { url: 'http://127.0.0.1:4173' + route })
  await waitFor("document.querySelector('h1') !== null && !document.querySelector('.app-loading')")
  await sleep(200)
}
async function screenshot(name) {
  const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
  fs.writeFileSync(path.join(outDir, name), Buffer.from(r.data, 'base64'))
}
await send('Page.enable')
await send('Runtime.enable')
await send('Network.enable')
await send('Network.setBlockedURLs', { urls: ['*fonts.googleapis.com*', '*fonts.gstatic.com*'] })
const report={combinations:[],empty:[],navigation:{},details:{},saved:{},backToTop:[]}
const views=['areas','beaches','places','night']
const areas=['all','sunny-beach','nessebar','sveti-vlas','elenite']
const expected={areas:[4,1,1,1,1],beaches:[6,3,1,1,1],places:[7,3,2,1,1],night:[4,2,0,1,0]}
async function press(key,code,vk){
 await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:vk})
 if(key==='Enter')await send('Input.dispatchKeyEvent',{type:'char',text:'\r',unmodifiedText:'\r',key,code,windowsVirtualKeyCode:vk})
 await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk})
}
try{
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:true})
 for(const view of views)for(let ai=0;ai<areas.length;ai++){
  const area=areas[ai]
  const route='/discover?view='+view+(area==='all'?'':'&area='+area)
  await navigate(route)
  const actual=await evaluate("({url:location.pathname+location.search,count:document.querySelectorAll('.guide-card').length,empty:!!document.querySelector('.guide-page__empty'),view:document.querySelector('.guide-page__tab[aria-current=\"page\"]')?.textContent.trim(),area:document.querySelector('.guide-page__filter[aria-current=\"page\"]')?.textContent.trim()})")
  report.combinations.push({view,area,expected:expected[view][ai],...actual})
  if(actual.count!==Math.min(6,expected[view][ai])||actual.empty!==(expected[view][ai]===0))throw Error('Wrong combination '+route+' '+JSON.stringify(actual))
  if(expected[view][ai]===0){
   const links=await evaluate("[...document.querySelectorAll('.guide-page__empty a')].map(x=>({text:x.textContent.trim(),href:x.getAttribute('href')}))")
   report.empty.push({view,area,links})
  }
 }
 await navigate('/discover?view=areas&area=nessebar')
 await evaluate("document.querySelector('.guide-page__tab[href=\"/discover?view=night&area=nessebar\"]').click()")
 await waitFor("location.search==='?view=night&area=nessebar'")
 report.navigation.zero=await evaluate("({url:location.href,count:document.querySelectorAll('.guide-card').length})")
 await evaluate("document.querySelector('.guide-page__empty a[href=\"/discover?view=places&area=nessebar\"]').click()")
 await waitFor("location.search==='?view=places&area=nessebar'")
 report.navigation.alternate=await evaluate("({url:location.search,count:document.querySelectorAll('.guide-card').length})")
 await evaluate("history.back()")
 await waitFor("location.search==='?view=night&area=nessebar'")
 report.navigation.back=await evaluate("({url:location.search,empty:!!document.querySelector('.guide-page__empty')})")
 await evaluate("history.forward()")
 await waitFor("location.search==='?view=places&area=nessebar'")
 report.navigation.forward=await evaluate("({url:location.search,count:document.querySelectorAll('.guide-card').length})")
 await send('Page.reload')
 await waitFor("document.querySelectorAll('.guide-card').length===2")
 report.navigation.refresh=await evaluate("({url:location.search,count:document.querySelectorAll('.guide-card').length})")
 await evaluate("document.querySelector('.guide-card button').focus()")
 await press('Enter','Enter',13)
 await waitFor("document.querySelector('.guide-card button').getAttribute('aria-expanded')==='true'")
 report.details.open=await evaluate("({expanded:document.querySelector('.guide-card button').getAttribute('aria-expanded'),visible:!document.querySelector('.guide-detail').hidden})")
 await evaluate("document.querySelector('.guide-detail__actions button').focus()")
 await press('Enter','Enter',13)
 await waitFor("document.querySelector('.guide-page__topline a').textContent.includes('1/4')")
 report.details.saved=await evaluate("document.querySelector('.guide-page__topline a').textContent.trim()")
 await navigate('/discover?view=places')
 report.saved.counts=[]
 for(let i=0;i<6;i++){
  await evaluate("document.querySelectorAll('.guide-card')["+i+"]?.querySelector('.guide-card__actions button')?.click()")
  await sleep(70)
  await evaluate("document.querySelectorAll('.guide-card')["+i+"]?.querySelector('.guide-detail__actions button:not([disabled])')?.click()")
  await sleep(100)
  report.saved.counts.push(await evaluate("document.querySelector('.guide-page__topline a').textContent.trim()"))
 }
 report.saved.limit=await evaluate("({notice:!!document.querySelector('.guide-page__notice'),disabled:[...document.querySelectorAll('.guide-detail__actions button')].filter(x=>x.disabled).length})")
 await evaluate("document.querySelector('.guide-page__topline a').click()")
 await waitFor("location.pathname==='/plan'&&document.querySelectorAll('.guide-saved-list li').length===4")
 report.saved.plan=await evaluate("document.querySelectorAll('.guide-saved-list li').length")
 for(const route of ['/','/discover','/plan']){
  await navigate(route)
  await evaluate("document.querySelector('.coast-nav__languages button:first-child').click()")
  await waitFor("document.documentElement.lang==='bg'")
  report.backToTop.push({route,top:await evaluate("({scrollY,button:!!document.querySelector('.back-to-top')})")})
  await evaluate("window.scrollTo({top:899,behavior:'instant'})")
  await sleep(100)
  report.backToTop.push({route,beforeThreshold:await evaluate("({scrollY,button:!!document.querySelector('.back-to-top')})")})
  await evaluate("window.scrollTo({top:901,behavior:'instant'})")
  await waitFor("!!document.querySelector('.back-to-top')")
  report.backToTop.push({route,afterThreshold:await evaluate("({scrollY,label:document.querySelector('.back-to-top').getAttribute('aria-label')})")})
  await evaluate("window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})")
  await sleep(100)
  report.backToTop.push({route,footer:await evaluate("({buttonBottom:document.querySelector('.back-to-top').getBoundingClientRect().bottom,footerTop:document.querySelector('footer').getBoundingClientRect().top})")})
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await evaluate("document.querySelector('.back-to-top').click()")
  await waitFor("scrollY===0&&!document.querySelector('.back-to-top')")
  report.backToTop.push({route,reduced:await evaluate("({scrollY,focus:document.activeElement.className,button:!!document.querySelector('.back-to-top')})")})
  await send('Emulation.setEmulatedMedia',{features:[]})
 }
 await navigate('/plan')
 await evaluate("window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})")
 await waitFor("!!document.querySelector('.back-to-top')")
 await evaluate("document.querySelector('footer nav a:last-child').focus()")
 await press('Tab','Tab',9)
 report.focus=await evaluate("({className:document.activeElement.className,visible:document.activeElement.matches(':focus-visible'),outline:getComputedStyle(document.activeElement).outlineWidth})")
 await evaluate("window.__scrollCalls=[];window.__oldScroll=window.scrollTo.bind(window);window.scrollTo=(arg)=>{window.__scrollCalls.push(arg.behavior);window.__oldScroll(arg)}")
 await press('Enter','Enter',13)
 await waitFor("scrollY===0&&!document.querySelector('.back-to-top')")
 report.smooth=await evaluate("window.__scrollCalls")
 report.smoothTop=await evaluate("({scrollY,focus:document.activeElement.className})")
 fs.writeFileSync(path.join(outDir,'ux-interaction-audit.json'),JSON.stringify(report,null,2))
 console.log(JSON.stringify({combinations:report.combinations.length,empty:report.empty,navigation:report.navigation,saved:report.saved,focus:report.focus,smooth:report.smooth,backToTop:report.backToTop}))
}finally{ws.close();chrome.kill()}
