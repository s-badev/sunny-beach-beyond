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
try{
 for(const item of [
  {width:1440,route:'/discover?view=beaches&area=sunny-beach',name:'three-detail-en-1440',detail:true},
  {width:390,route:'/discover?view=places&area=nessebar',name:'two-detail-en-390',detail:true},
  {width:1440,route:'/discover?view=places',name:'seven-en-1440',more:true}
 ]){
  await send('Emulation.setDeviceMetricsOverride',{width:item.width,height:900,deviceScaleFactor:1,mobile:item.width<768})
  await navigate(item.route)
  await evaluate("document.querySelector('.coast-nav__languages button:nth-child(2)').click()")
  if(item.more){
   await evaluate("document.querySelector('.guide-page__more button').click()")
   await waitFor("document.querySelectorAll('.guide-card').length===7")
   await evaluate("document.querySelector('.guide-card:last-child').scrollIntoView({block:'center'})")
  }else{
   await evaluate("document.querySelector('.guide-card button').click()")
   await waitFor("document.querySelector('.guide-card button').getAttribute('aria-expanded')==='true'")
   await evaluate("document.querySelector('.guide-card').scrollIntoView({block:'center'})")
  }
  await sleep(200)
  await screenshot('ux-after-'+item.name+'.png')
  console.log(JSON.stringify({name:item.name,metrics:await evaluate("({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,count:document.querySelectorAll('.guide-card').length,last:document.querySelector('.guide-card:last-child')?.getBoundingClientRect().toJSON()})")}))
 }
}finally{ws.close();chrome.kill()}
