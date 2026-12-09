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
const stage=process.argv[2]||'after'
const states=[
 {id:'one',route:'/discover?view=areas&area=nessebar'},
 {id:'two',route:'/discover?view=places&area=nessebar'},
 {id:'three',route:'/discover?view=beaches&area=sunny-beach'},
 {id:'zero',route:'/discover?view=night&area=nessebar'}
]
const widths=[360,390,768,1440]
const langs=['en','bg']
const beforeCases=new Set(['one-en-1440','two-bg-768','three-en-1440','zero-bg-390'])
const report=[]
try{
 for(const width of widths){
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<768})
  for(const language of langs){
   for(const state of states){
    const key=state.id+'-'+language+'-'+width
    if(stage==='before'&&!beforeCases.has(key))continue
    await navigate(state.route)
    await evaluate("document.querySelector('.coast-nav__languages button:nth-child("+(language==='en'?2:1)+")').click()")
    await waitFor("document.documentElement.lang==='"+language+"'")
    await evaluate("(() => {const e=document.querySelector('.guide-page__grid, .guide-page__empty, #discover-empty');e?.scrollIntoView({block:'center'});return !!e})()")
    await sleep(250)
    await screenshot('ux-'+stage+'-'+key+'.png')
    const info=await evaluate("(() => {const g=document.querySelector('.guide-page__grid');const e=document.querySelector('.guide-page__empty, #discover-empty');return {viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,count:document.querySelectorAll('.guide-card').length,columns:g?getComputedStyle(g).gridTemplateColumns:null,gridWidth:g?.getBoundingClientRect().width,cardWidths:[...document.querySelectorAll('.guide-card')].map(x=>Math.round(x.getBoundingClientRect().width)),emptyText:e?.textContent.trim().slice(0,250),links:e?[...e.closest('section').querySelectorAll('a')].map(x=>({text:x.textContent.trim(),href:x.getAttribute('href')})):[]}})()")
    report.push({stage,state:state.id,language,width,...info})
   }
   if(stage==='after'||(width===390&&language==='en')){
    for(const route of ['/', '/discover', '/plan']){
     await navigate(route)
     await evaluate("document.querySelector('.coast-nav__languages button:nth-child("+(language==='en'?2:1)+")').click()")
     await waitFor("document.documentElement.lang==='"+language+"'")
     await evaluate("window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})")
     await sleep(350)
     const name=route==='/'?'home':route.slice(1)
     await screenshot('ux-'+stage+'-bottom-'+name+'-'+language+'-'+width+'.png')
     report.push({stage,bottom:name,language,width,...(await evaluate("({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,scrollY,innerHeight,button:document.querySelector('.back-to-top')?{visible:getComputedStyle(document.querySelector('.back-to-top')).display!=='none',rect:document.querySelector('.back-to-top').getBoundingClientRect().toJSON(),label:document.querySelector('.back-to-top').getAttribute('aria-label')}:null,footer:document.querySelector('footer').getBoundingClientRect().toJSON()})"))})
    }
   }
  }
 }
 fs.writeFileSync(path.join(outDir,'ux-'+stage+'-audit.json'),JSON.stringify(report,null,2))
 console.log(JSON.stringify({stage,screenshots:report.length,overflow:report.filter(x=>x.scrollWidth>x.viewport)}))
}finally{ws.close();chrome.kill()}
