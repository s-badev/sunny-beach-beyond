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
const report={}
async function tap(selector){
 await evaluate("document.querySelector("+JSON.stringify(selector)+").scrollIntoView({block:'center'})")
 await sleep(100)
 const rect=await evaluate("document.querySelector("+JSON.stringify(selector)+").getBoundingClientRect().toJSON()")
 const x=Math.round(rect.left+rect.width/2),y=Math.round(rect.top+rect.height/2)
 await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
 await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
}
try{
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:true})
 await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
 await navigate('/discover?view=night&area=nessebar')
 await tap('.guide-page__empty a[href="/discover?view=places&area=nessebar"]')
 await waitFor("location.search==='?view=places&area=nessebar'")
 report.filter=await evaluate("({url:location.search,count:document.querySelectorAll('.guide-card').length})")
 await tap('.guide-card button')
 await waitFor("document.querySelector('.guide-card button').getAttribute('aria-expanded')==='true'")
 report.details=await evaluate("document.querySelector('.guide-card button').getAttribute('aria-expanded')")
 await tap('.guide-detail__actions button')
 await waitFor("document.querySelector('.guide-page__topline a').textContent.includes('1/4')")
 report.saved=await evaluate("document.querySelector('.guide-page__topline a').textContent.trim()")
 await evaluate("window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})")
 await waitFor("!!document.querySelector('.back-to-top')")
 await tap('.back-to-top')
 await waitFor("scrollY===0&&!document.querySelector('.back-to-top')")
 report.top=await evaluate("({scrollY,focus:document.activeElement.className})")
 console.log(JSON.stringify(report))
}finally{ws.close();chrome.kill()}

