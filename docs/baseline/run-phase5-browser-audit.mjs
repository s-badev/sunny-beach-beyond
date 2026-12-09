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
const report = []
try {
  for (const width of [360, 390, 768, 1024, 1440]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 })
    for (const route of ['/', '/discover', '/plan']) {
      await navigate(route)
      for (const language of ['en', 'bg']) {
        await evaluate("document.querySelector('.coast-nav__languages button:nth-child(" + (language === 'en' ? 2 : 1) + ")').click()")
        await waitFor("document.documentElement.lang === '" + language + "'")
        const info = await evaluate("(() => ({route:location.pathname,language:document.documentElement.lang,viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,h1:[...document.querySelectorAll('h1')].map(x=>x.textContent.trim()),headings:[...document.querySelectorAll('main h1,main h2,main h3')].map(x=>x.tagName+':'+x.textContent.trim().slice(0,50)),skip:!!document.querySelector('.skip-link[href=\"#main-content\"]'),main:document.querySelectorAll('main').length,images:[...document.querySelectorAll('main img')].filter(x=>getComputedStyle(x).display!=='none').map(x=>({src:x.currentSrc.split('/').pop(),alt:x.alt,loading:x.loading,priority:x.fetchPriority,width:x.width,height:x.height,naturalWidth:x.naturalWidth,naturalHeight:x.naturalHeight}))}))()")
        report.push({ requested: route, width, ...info })
      }
    }
  }
  for (const [width, language] of [[390, 'bg'], [390, 'en'], [1440, 'bg'], [1440, 'en']]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 })
    await navigate('/')
    await evaluate("document.querySelector('.coast-nav__languages button:nth-child(" + (language === 'en' ? 2 : 1) + ")').click()")
    await sleep(300)
    const target = language === 'en' ? 'elenite' : '\u0435\u043b\u0435\u043d\u0438\u0442\u0435'
    const scroll = "(() => { const e=[...document.querySelectorAll('.coast-chapters__chapter')].find(x=>x.querySelector('h3')?.textContent?.toLowerCase().includes('" + target + "')); if(!e)return false;e.scrollIntoView({block:'center'});return true})()"
    if (!(await evaluate(scroll))) throw new Error('Elenite chapter not found')
    await sleep(800)
    const suffix = language + '-' + width + '.png'
    await screenshot('phase-5-elenite-after-' + suffix)
    const label = language === 'en' ? 'Elenite' : '\u0415\u043b\u0435\u043d\u0438\u0442\u0435'
    const replace = width < 768
      ? "(() => { const e=document.querySelector('.coast-chapters__chapter:last-child .coast-chapters__mobile-image');if(!e)return false;e.innerHTML='<div class=\"coast-chapters__type-image\"><span>" + label + "</span></div>';return true})()"
      : "(() => { const e=document.querySelector('.coast-chapters__sticky img:last-of-type');if(!e)return false;const d=document.createElement('div');d.className='coast-chapters__type-image';d.style.zIndex='1';d.style.opacity='1';d.innerHTML='<span>" + label + "</span>';e.replaceWith(d);return true})()"
    if (!(await evaluate(replace))) throw new Error('Old Elenite reconstruction failed')
    await screenshot('phase-5-elenite-before-reconstructed-' + suffix)
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 720, height: 450, deviceScaleFactor: 2, mobile: false })
  for (const route of ['/', '/discover', '/plan']) {
    await navigate(route)
    report.push({ requested: route, zoomSimulation: '1440x900 physical at 200% device scale, 720x450 CSS', ...(await evaluate("({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth})")) })
  }
  fs.writeFileSync(path.join(outDir, 'phase-5-browser-audit.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify({ checks: report.length, overflow: report.filter(x => x.scrollWidth > x.viewport), screenshots: 8 }))
} finally {
  ws.close()
  chrome.kill()
}
