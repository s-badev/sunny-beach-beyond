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
try {
  for (const width of [390,1440]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<768})
    await navigate('/plan')
    await evaluate("document.querySelector('#map').scrollIntoView({block:'center'})")
    await sleep(300)
    await screenshot('phase-5-plan-map-after-en-'+width+'.png')
    await evaluate("(() => { const s=document.querySelector('#map');s.className='guide-page__section guide-panel';s.querySelector('h2').textContent='Coast overview';s.querySelectorAll('p')[0].textContent='Schematic only. Not a geographic map or navigation directions.';s.querySelectorAll('p')[1].textContent='Map links will appear only after individual destinations are checked.';const u=s.querySelector('ul');const o=document.createElement('ol');o.className='guide-schematic';o.innerHTML=u.innerHTML;o.style.display='grid';o.style.gridTemplateColumns=innerWidth<768?'1fr':'repeat(4,minmax(0,1fr))';o.style.gap='16px';o.querySelectorAll('li').forEach(x=>x.style.borderColor='var(--sea-mist)');u.replaceWith(o);s.scrollIntoView({block:'center'});return true})()")
    await sleep(300)
    await screenshot('phase-5-plan-map-before-reconstructed-en-'+width+'.png')
  }
  console.log('Plan map before/after screenshots: 390 and 1440 px')
} finally {ws.close();chrome.kill()}
