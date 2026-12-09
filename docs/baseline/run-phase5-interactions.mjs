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
const results = {}
try {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await navigate('/')
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
  results.skipFirstFocus = await evaluate("document.activeElement.className")
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
  results.skipDestination = await evaluate("({hash:location.hash,active:document.activeElement.id})")
  await evaluate("document.querySelector('.coast-nav__menu-button').click()")
  results.menuOpen = await evaluate("document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded')")
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await sleep(100)
  results.menuEscape = await evaluate("({expanded:document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded'),focus:document.activeElement.className})")
  results.rhythms = []
  for (let i = 0; i < 4; i++) {
    await evaluate("document.querySelectorAll('.rhythm-picker__choice')[" + i + "].click()")
    await sleep(100)
    results.rhythms.push(await evaluate("({pressed:[...document.querySelectorAll('.rhythm-picker__choice')].map(x=>x.getAttribute('aria-pressed')),plan:document.querySelector('.rhythm-picker__actions a:last-child').getAttribute('href')})"))
  }
  await evaluate("document.querySelector('.rhythm-picker__choice').focus()")
  await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39})
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39})
  await sleep(100)
  results.rhythmArrow=await evaluate("({focus:[...document.querySelectorAll('.rhythm-picker__choice')].indexOf(document.activeElement),pressed:[...document.querySelectorAll('.rhythm-picker__choice')].findIndex(x=>x.getAttribute('aria-pressed')==='true')})")
  await navigate('/discover?view=areas&area=sveti-vlas')
  results.quietTask = await evaluate("({active:[...document.querySelectorAll('[aria-current=\"page\"]')].map(x=>x.textContent.trim()),cards:[...document.querySelectorAll('.guide-card h2')].map(x=>x.textContent.trim())})")
  await navigate('/discover?view=places&area=nessebar')
  results.walkTask = await evaluate("({cards:[...document.querySelectorAll('.guide-card h2')].map(x=>x.textContent.trim())})")
  await navigate('/plan?rhythm=night')
  results.nightTask = await evaluate("({title:document.querySelector('#plan-example-title')?.textContent,return:document.querySelector('.guide-page__example .guide-page__notice')?.textContent})")
  await navigate('/discover')
  await evaluate("document.querySelector('#guide-search-input').focus()")
  await send('Input.insertText',{text:'Nessebar'})
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13})
  await send('Input.dispatchKeyEvent',{type:'char',text:'\r',unmodifiedText:'\r',key:'Enter',code:'Enter',windowsVirtualKeyCode:13})
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13})
  await waitFor("new URLSearchParams(location.search).get('q')==='Nessebar'")
  results.searchEnter=await evaluate("({query:new URLSearchParams(location.search).get('q'),count:document.querySelectorAll('.guide-card').length})")
  results.search = []
  for (const query of ['Nessebar', 'quiet', 'night', 'zzzxnevermatch']) {
    await evaluate("(() => {const x=document.querySelector('#guide-search-input');x.value='" + query + "';x.closest('form').requestSubmit()})()")
    await sleep(200)
    results.search.push(await evaluate("({query:new URLSearchParams(location.search).get('q'),count:document.querySelectorAll('.guide-card').length,empty:!!document.querySelector('#discover-empty')})"))
  }
  await navigate('/discover?view=places')
  results.saved = []
  for (let i = 0; i < 6; i++) {
    const count = await evaluate("document.querySelectorAll('.guide-card').length")
    if (i >= count) break
    await evaluate("document.querySelectorAll('.guide-card')[" + i + "]?.querySelector('.guide-card__actions button')?.click()")
    await sleep(80)
    await evaluate("document.querySelectorAll('.guide-card')[" + i + "]?.querySelector('.guide-detail__actions button:not([disabled])')?.click()")
    await sleep(120)
    results.saved.push(await evaluate("document.querySelector('.guide-page__topline a')?.textContent.trim()"))
  }
  results.limit = await evaluate("({notice:!!document.querySelector('.guide-page__notice'),disabled:[...document.querySelectorAll('.guide-detail__actions button')].filter(x=>x.disabled).length})")
  await evaluate("document.querySelector('.guide-page__topline a').click()")
  await waitFor("location.pathname === '/plan'")
  results.planSaved = await evaluate("document.querySelectorAll('.guide-saved-list li').length")
  await evaluate("document.querySelector('.guide-saved-list button')?.click()")
  await waitFor("document.querySelectorAll('.guide-saved-list li').length === 3")
  results.afterRemove = await evaluate("document.querySelectorAll('.guide-saved-list li').length")
  const aliases = {'/vibes':'/#rhythm','/areas':'/discover?view=areas','/beaches':'/discover?view=beaches','/nightlife':'/discover?view=night','/notes':'/plan#tips','/map':'/plan#map','/places':'/discover?view=places','/routes':'/plan#routes','/archive':'/discover?view=areas&area=nessebar'}
  results.aliases = []
  for (const [alias, expected] of Object.entries(aliases)) {
    await navigate(alias)
    await waitFor("location.pathname !== '" + alias + "'")
    results.aliases.push({alias,expected,actual:await evaluate("location.pathname+location.search+location.hash"),h1:await evaluate("document.querySelector('h1')?.textContent")})
  }
  results.bgKeyboard=[]
  for(const route of ['/','/discover','/plan']){
    await navigate(route)
    await evaluate("document.querySelector('.coast-nav__languages button:first-child').click()")
    await waitFor("document.documentElement.lang==='bg'")
    await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9})
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9})
    const first=await evaluate("({className:document.activeElement.className,label:document.activeElement.textContent.trim()})")
    await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13})
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13})
    const main=await evaluate("({active:document.activeElement.id,heading:document.querySelector('h1')?.textContent.trim()})")
    results.bgKeyboard.push({route,first,main})
  }
  fs.writeFileSync(path.join(outDir,'phase-5-interaction-audit.json'),JSON.stringify(results,null,2))
  console.log(JSON.stringify(results))
} finally { ws.close(); chrome.kill() }
