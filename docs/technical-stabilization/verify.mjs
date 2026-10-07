// Production preview must already be available at http://127.0.0.1:4173.
// Run from the repository root: node docs/technical-stabilization/verify.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { browser, sleep } from '../creative-pass/browser.mjs'

const out = path.dirname(fileURLToPath(import.meta.url))
const report = { date: new Date().toISOString(), chrome: '', assertions: 0, failures: [], matrix: [], interactions: {}, console: [], localAssetFailures: [], expectedInjectedFailures: [], expectedInjectedConsole: [] }
const check = (name, pass, evidence) => { report.assertions++; if (!pass) report.failures.push({ name, evidence }) }
const b = await browser()
const requests = new Map()
b.on('Runtime.exceptionThrown', p => report.console.push({ type: 'exception', text: p.exceptionDetails?.text }))
b.on('Runtime.consoleAPICalled', p => { if (['error', 'warning'].includes(p.type)) report.console.push({ type: p.type, text: p.args.map(a => a.value ?? a.description).join(' ') }) })
b.on('Network.requestWillBeSent', p => requests.set(p.requestId, p.request.url))
b.on('Network.responseReceived', p => { if (p.response.url.startsWith('http://127.0.0.1:4173/') && p.response.status >= 400) report.localAssetFailures.push({ url: p.response.url, status: p.response.status }) })
b.on('Network.loadingFailed', p => { const url = requests.get(p.requestId); if (url?.startsWith('http://127.0.0.1:4173/')) report.localAssetFailures.push({ url, error: p.errorText }) })

async function setup(width, height, language, route, reduced = true, dpr = 1) {
  await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: width < 768 })
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] })
  await b.nav(route)
  await b.lang(language)
}
async function screenshot(name) {
  const result = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 76 })
  fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(result.data, 'base64'))
}
const route = view => `/discover?view=${view}`
const expected = { areas: 4, beaches: 6, places: 7, night: 4 }

try {
  report.chrome = await b.evaluate('navigator.userAgent')
  for (const language of ['bg', 'en']) for (const [width, height] of [[360, 800], [390, 844], [768, 900], [1024, 900], [1440, 900], [1440, 600]]) {
    for (const view of Object.keys(expected)) {
      await setup(width, height, language, route(view))
      const completePhotos = width === 390 || width === 1440 && height === 900
      if (completePhotos) await b.evaluate(`(async()=>{for(const slot of document.querySelectorAll('.discover-results .media-slot')){slot.scrollIntoView({block:'center',inline:'center'});await new Promise(r=>setTimeout(r,100))}scrollTo(0,0)})()`)
      const state = await b.evaluate(`(()=>{
        const field=document.querySelector('.discover-field'),switcher=document.querySelector('.discover-switch'),rail=document.querySelector('.shoreline-rail'),nav=document.querySelector('.coast-nav');
        return {view:'${view}',width:innerWidth,scale:visualViewport.scale,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
          results:document.querySelectorAll('.discover-result').length,photos:[...document.querySelectorAll('.discover-results .media-slot')].map(e=>({slot:e.dataset.slotId,failed:e.dataset.unavailable==='true',loaded:!!e.querySelector('img')?.naturalWidth,kind:e.dataset.kind})),
          introCompass:document.querySelectorAll('.discover-intro__compass').length,fieldBg:getComputedStyle(field).backgroundColor,switchBg:getComputedStyle(switcher).backgroundColor,
          rail:rail?.dataset.orientation,railTop:rail?.getBoundingClientRect().top,headerBottom:nav?.getBoundingClientRect().bottom,
          railOrder:[...document.querySelectorAll('.shoreline-rail__dots button')].map(e=>e.getAttribute('aria-label')),
          resultOrder:[...document.querySelectorAll('.discover-beach-result h2')].map(e=>e.textContent.trim())}
      })()`)
      const key = `${language}/${width}x${height}/${view}`
      report.matrix.push({ key, ...state })
      check(key + ' record count', state.results === expected[view], state.results)
      check(key + ' no overflow or auto scaling', state.overflow <= 1 && state.scale === 1 && state.width === width, { width: state.width, scale: state.scale, overflow: state.overflow })
      check(key + ' no intro compass', state.introCompass === 0)
      check(key + ' intended theme', view === 'night' ? state.fieldBg === state.switchBg && state.fieldBg !== 'rgb(250, 247, 239)' : state.fieldBg === state.switchBg, { field: state.fieldBg, controls: state.switchBg })
      if (completePhotos) check(key + ' published images decode', state.photos.length === expected[view] && state.photos.every(p => p.loaded && !p.failed), state.photos)
      if (view === 'beaches') {
        check(key + ' rail order follows rows', JSON.stringify(state.railOrder) === JSON.stringify(state.resultOrder), { rail: state.railOrder, rows: state.resultOrder })
        check(key + ' rail breakpoint', state.rail === (width >= 1024 && height >= 660 ? 'vertical' : 'horizontal'), state.rail)
      }
    }
  }
  await setup(1440, 900, 'bg', route('beaches'))
  await b.evaluate(`document.querySelector('#guide-trigger-beach-central').closest('.discover-result').scrollIntoView({block:'center'})`)
  await sleep(250)
  const rail = await b.evaluate(`(()=>{const rail=document.querySelector('.shoreline-rail'),nav=document.querySelector('.coast-nav');return {rail:rail.getBoundingClientRect().toJSON(),header:nav.getBoundingClientRect().toJSON(),overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,scale:visualViewport.scale,buttons:[...rail.querySelectorAll('button')].map(e=>{const r=e.getBoundingClientRect(),at=document.elementFromPoint(r.left+22,r.top+22);return {name:e.getAttribute('aria-label'),visible:r.top>=nav.getBoundingClientRect().bottom,hit:e===at||e.contains(at),width:r.width,height:r.height}})}})()`)
  report.interactions.desktopRail = rail
  check('desktop rail stays below header and receives pointer hits', rail.overflow <= 1 && rail.scale === 1 && rail.buttons.every(x => x.visible && x.hit && x.width >= 44 && x.height >= 44), rail)
  await screenshot('01-beaches-rail-after-desktop')
  await setup(390, 844, 'en', route('beaches'))
  await b.evaluate(`document.querySelector('#guide-trigger-beach-central').scrollIntoView({block:'center'})`)
  await sleep(150)
  const mobileRail = await b.evaluate(`(()=>{const rail=document.querySelector('.shoreline-rail'),r=rail.getBoundingClientRect(),h=document.querySelector('.coast-nav').getBoundingClientRect();return {top:r.top,headerBottom:h.bottom,buttons:[...rail.querySelectorAll('button')].map(e=>{const v=e.getBoundingClientRect(),at=document.elementFromPoint(v.left+v.width/2,v.top+v.height/2);return {hit:e===at||e.contains(at),width:v.width,height:v.height}})}})()`)
  report.interactions.mobileRail = mobileRail
  check('mobile rail below header and usable', mobileRail.top >= mobileRail.headerBottom - 1 && mobileRail.buttons.every(x => x.hit && x.width >= 44 && x.height >= 44), mobileRail)
  await screenshot('02-beaches-rail-after-mobile')

  await setup(1440, 900, 'bg', route('night'))
  await screenshot('03-evening-after-desktop')
  await setup(390, 844, 'en', route('places'))
  await b.evaluate(`document.querySelector('#guide-trigger-place-simple-food').scrollIntoView({block:'center'})`)
  await sleep(160)
  await screenshot('04-places-after-mobile')

  await setup(1440, 900, 'en', route('beaches'), false)
  await b.evaluate(`document.querySelector('#guide-trigger-beach-central').closest('.discover-result').scrollIntoView({block:'center'})`)
  await b.wait(`document.querySelector('#guide-trigger-beach-central').closest('.discover-result').querySelector('img')?.naturalWidth>0`)
  await sleep(1200)
  report.interactions.travelSource = await b.evaluate(`(()=>{const card=document.querySelector('#guide-trigger-beach-central').closest('.discover-result'),i=card.querySelector('.media-slot img'),r=i.closest('.media-slot').getBoundingClientRect(),s=getComputedStyle(i);return {complete:i.complete,natural:i.naturalWidth,rect:r.toJSON(),viewport:[innerWidth,innerHeight],transform:s.transform,hits:[[r.left+2,r.top+2],[r.right-2,r.bottom-2]].map(([x,y])=>card.contains(document.elementFromPoint(x,y)))}})()`)
  await b.evaluate(`document.querySelector('#guide-trigger-beach-central').click()`)
  await b.wait(`!!document.querySelector('dialog[open]')`)
  const opening = await b.evaluate(`({detail:new URLSearchParams(location.search).get('detail'),mode:document.querySelector('dialog').dataset.compactOpening,flight:document.querySelectorAll('.discover-dialog__compact-flight').length,focus:document.activeElement?.className})`)
  report.interactions.opening = opening
  check('beach opening uses card photo and URL', opening.detail === 'beach-central' && opening.mode === 'travel' && opening.flight === 1, opening)
  await b.key('Escape')
  await b.wait(`!document.querySelector('dialog[open]')`)
  check('Escape restores actual trigger', await b.evaluate(`document.activeElement?.id==='guide-trigger-beach-central' && !new URLSearchParams(location.search).has('detail')`))
  await b.evaluate(`document.querySelector('#guide-trigger-beach-central').click()`)
  await b.wait(`!!document.querySelector('dialog[open]')`)
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await b.key('Escape')
  await b.wait(`!document.querySelector('dialog[open]')`)
  check('live reduced motion cancels temporary layers', await b.evaluate(`!document.querySelector('.discover-dialog__compact-flight,.discover-dialog__flight')`))

  await setup(390, 844, 'en', '/discover?view=night&area=nessebar')
  check('zero result filter stays selected', await b.evaluate(`!!document.querySelector('.discover-empty') && !!document.querySelector('.discover-areas [aria-current]')`))
  await b.evaluate(`document.querySelector('.discover-view[data-view="places"]').click()`)
  await b.wait(`new URLSearchParams(location.search).get('view')==='places'`)
  check('primary view resets area in one URL', await b.evaluate(`!new URLSearchParams(location.search).has('area')`))
  await b.evaluate(`history.back()`)
  await b.wait(`new URLSearchParams(location.search).get('view')==='night'`)
  check('Back restores prior view and area', await b.evaluate(`new URLSearchParams(location.search).get('area')==='nessebar'`))

  await setup(390, 844, 'bg', '/discover?view=places&q=bar')
  check('direct search populates input', await b.evaluate(`document.querySelector('#guide-search-input').value==='bar'`))
  await b.evaluate(`history.replaceState(history.state,'','/discover?view=places&q=beach');dispatchEvent(new PopStateEvent('popstate'))`)
  await b.wait(`document.querySelector('#guide-search-input').value==='beach'`)
  check('search input follows external URL', await b.evaluate(`document.querySelector('#guide-search-input').value==='beach'`))
  await b.send('Page.reload', { ignoreCache: false })
  await b.wait(`document.querySelector('#guide-search-input')?.value==='beach'`)
  check('refresh preserves search URL', await b.evaluate(`document.querySelector('#guide-search-input').value==='beach'`))

  for (const view of ['areas', 'places', 'night']) {
    await setup(1440, 900, 'en', route(view), false)
    await b.evaluate(`document.querySelector('.discover-result__trigger').click()`)
    await b.wait(`!!document.querySelector('dialog[open]')`)
    check(view + ' detail opens', await b.evaluate(`!!document.querySelector('dialog h2')`))
    await b.key('Escape')
    await b.wait(`!document.querySelector('dialog[open]')`)
    check(view + ' detail returns focus', await b.evaluate(`document.activeElement?.matches('.discover-result__trigger')`))
  }

  await setup(390, 844, 'en', '/discover?view=areas&detail=area-nessebar')
  await b.wait(`!!document.querySelector('dialog[open]')`)
  check('direct detail URL opens without card interaction', await b.evaluate(`document.querySelector('#discover-dialog-title')?.textContent.length>0`))
  await b.send('Page.reload', { ignoreCache: false })
  await b.wait(`!!document.querySelector('dialog[open]')`)
  check('direct detail refresh keeps the modal', await b.evaluate(`new URLSearchParams(location.search).get('detail')==='area-nessebar'`))
  await b.evaluate(`document.querySelector('dialog').querySelectorAll('button:not([disabled]),a[href],[tabindex="0"]')[document.querySelector('dialog').querySelectorAll('button:not([disabled]),a[href],[tabindex="0"]').length-1].focus()`)
  await b.key('Tab', 'Tab', 9)
  check('dialog Tab wraps from last control to close', await b.evaluate(`document.activeElement?.matches('.discover-dialog__close')`))
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', modifiers: 8, windowsVirtualKeyCode: 9 })
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', modifiers: 8, windowsVirtualKeyCode: 9 })
  check('dialog Shift+Tab wraps from close to last control', await b.evaluate(`document.activeElement===document.querySelector('dialog').querySelectorAll('button:not([disabled]),a[href],[tabindex="0"]')[document.querySelector('dialog').querySelectorAll('button:not([disabled]),a[href],[tabindex="0"]').length-1]`))
  await b.key('Escape')
  await b.wait(`!document.querySelector('dialog[open]')`)
  check('direct detail close removes detail query', await b.evaluate(`!new URLSearchParams(location.search).has('detail')`))

  await setup(1440, 900, 'en', route('areas'), false)
  await b.evaluate(`document.querySelector('.discover-result').scrollIntoView({block:'center'})`)
  await b.evaluate(`document.querySelector('.discover-result__trigger').click()`)
  await b.wait(`!!document.querySelector('dialog[open]')`)
  await b.key('Escape')
  await b.wait(`!document.querySelector('dialog[open]')`)
  check('early area close releases modal and body lock', await b.evaluate(`!document.querySelector('.discover-dialog__flight,.discover-dialog__compact-flight') && document.body.style.overflow!=='hidden'`))
  await b.evaluate(`document.querySelector('.discover-result__trigger').click()`)
  await b.wait(`!!document.querySelector('dialog[open]')`)
  await b.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await sleep(120)
  check('resize cancels travel and leaves detail readable', await b.evaluate(`!!document.querySelector('dialog[open] #discover-dialog-title') && !document.querySelector('.discover-dialog__flight')`))
  await b.key('Escape')
  await b.wait(`!document.querySelector('dialog[open]')`)

  await setup(390, 844, 'en', route('night'))
  await b.evaluate(`document.querySelector('.discover-view[data-view="areas"]').click()`)
  await b.wait(`new URLSearchParams(location.search).get('view')==='areas'`)
  await b.evaluate(`document.querySelector('.discover-view[data-view="night"]').click()`)
  await b.wait(`new URLSearchParams(location.search).get('view')==='night'`)
  await b.evaluate(`document.querySelector('.discover-view[data-view="places"]').click()`)
  await b.wait(`new URLSearchParams(location.search).get('view')==='places'`)
  check('rapid view changes settle on current light theme', await b.evaluate(`getComputedStyle(document.querySelector('.discover-switch')).backgroundColor===getComputedStyle(document.querySelector('.discover-field')).backgroundColor && document.querySelector('.guide-page--discover').dataset.layout==='places'`))

  await setup(390, 844, 'en', route('beaches'))
  await b.evaluate(`document.querySelector('.coast-nav__menu-button').click()`)
  check('mobile menu opens', await b.evaluate(`document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded')==='true'`))
  await b.key('Escape')
  check('mobile menu Escape returns focus', await b.evaluate(`document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded')==='false' && document.activeElement?.matches('.coast-nav__menu-button')`))

  const priorFallbackConsole = report.console.length, priorFallbackAssets = report.localAssetFailures.length
  await b.send('Network.setCacheDisabled', { cacheDisabled: true })
  await b.send('Network.setBlockedURLs', { urls: ['*evening-night-clubs*1280*'] })
  await setup(1440, 900, 'en', route('night'), true, 2)
  await b.evaluate(`document.querySelector('#guide-trigger-night-clubs').closest('.discover-result').scrollIntoView({block:'center'})`)
  await b.wait(`document.querySelector('#guide-trigger-night-clubs').closest('.discover-result').querySelector('img')?.naturalWidth>0`)
  await b.evaluate(`document.querySelector('#guide-trigger-night-clubs').click()`)
  await b.wait(`!!document.querySelector('dialog[open]')`)
  await b.wait(`document.querySelector('dialog .media-slot img')?.complete && document.querySelector('dialog .media-slot img')?.naturalWidth>0`)
  const fallback = await b.evaluate(`(()=>{const slot=document.querySelector('dialog .media-slot'),image=slot.querySelector('img');return {unavailable:slot.dataset.unavailable??false,source:image.currentSrc,loaded:image.naturalWidth>0}})()`)
  report.interactions.baseVariantFallback = fallback
  check('failed responsive variant retries published base once', fallback.loaded && !fallback.unavailable && fallback.source.includes('night-clubs') && fallback.source.includes('640'), fallback)
  await b.key('Escape')
  await b.wait(`!document.querySelector('dialog[open]')`)
  report.expectedInjectedFailures.push(...report.localAssetFailures.splice(priorFallbackAssets))
  report.expectedInjectedConsole.push(...report.console.splice(priorFallbackConsole))
  await b.send('Network.setBlockedURLs', { urls: [] })
  await b.send('Network.setCacheDisabled', { cacheDisabled: false })

  const priorConsole = report.console.length, priorAssets = report.localAssetFailures.length
  await b.send('Network.setCacheDisabled', { cacheDisabled: true })
  await b.send('Network.setBlockedURLs', { urls: ['*evening-night-clubs*'] })
  await setup(1440, 900, 'en', route('night'))
  await b.evaluate(`document.querySelector('#guide-trigger-night-clubs').scrollIntoView({block:'center'})`)
  await b.wait(`document.querySelector('[data-slot-id="evening-night-clubs"]')?.dataset.unavailable==='true'`)
  const failed = await b.evaluate(`(()=>{const card=document.querySelector('#guide-trigger-night-clubs').closest('.discover-result'),slot=card.querySelector('.media-slot');return {slot:slot.dataset.unavailable,media:getComputedStyle(card.querySelector('.discover-result__media')).display,grid:getComputedStyle(card).gridTemplateColumns,title:card.querySelector('h2')?.textContent,summary:card.querySelector('.discover-result__summary')?.textContent,action:!!card.querySelector('.discover-result__trigger')}})()`)
  report.interactions.failedImage = failed
  check('permanent failure leaves complete typographic result', failed.slot === 'true' && failed.media === 'none' && !!failed.title && !!failed.summary && failed.action, failed)
  report.expectedInjectedFailures.push(...report.localAssetFailures.splice(priorAssets))
  report.expectedInjectedConsole.push(...report.console.splice(priorConsole))
  await b.send('Network.setBlockedURLs', { urls: [] })
  await b.send('Network.setCacheDisabled', { cacheDisabled: false })
  await setup(1440, 900, 'en', '/plan?rhythm=night')
  check('Plan venue images remain available', await b.evaluate(`document.querySelectorAll('.venue-card').length===2 && [...document.querySelectorAll('.venue-card .media-slot img')].every(i=>i.complete&&i.naturalWidth>0)`))
  await setup(390, 844, 'bg', '/')
  check('Home hero remains present', await b.evaluate(`!!document.querySelector('.coast-hero img') || !!document.querySelector('.hero img')`))
  await setup(1440, 900, 'en', route('areas'), false)
  await b.evaluate(`document.querySelector('.discover-result__trigger').click()`)
  await b.wait(`!!document.querySelector('dialog[open]')`)
  await b.evaluate(`history.pushState({},'', '/plan');dispatchEvent(new PopStateEvent('popstate'))`)
  await b.wait(`!!document.querySelector('[data-page-path="/plan"]')`)
  await sleep(700)
  check('route unmount removes modal, travel layer and scroll lock', await b.evaluate(`!document.querySelector('dialog[open],.discover-dialog__flight,.discover-dialog__compact-flight') && document.body.style.overflow!=='hidden'`))
  const denied = await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('storage denied','SecurityError')}})` })
  await setup(390, 844, 'en', route('places'))
  check('denied localStorage does not stop initial render', await b.evaluate(`!!document.querySelector('.discover-result') && document.documentElement.lang==='en'`))
  await b.lang('bg')
  check('language switch works in memory when storage is denied', await b.evaluate(`document.documentElement.lang==='bg' && document.querySelector('.discover-view__name')?.textContent.includes('Райони')`))
  await b.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: denied.identifier })
} catch (error) { report.failures.push({ name: 'harness exception', evidence: String(error.stack ?? error) }) }
finally {
  b.close()
  fs.writeFileSync(path.join(out, 'verification.json'), JSON.stringify(report, null, 2) + '\n')
}
console.log(JSON.stringify({ assertions: report.assertions, failures: report.failures.length, console: report.console.length, localAssetFailures: report.localAssetFailures.length, expectedInjectedFailures: report.expectedInjectedFailures.length }, null, 2))
if (report.failures.length || report.console.length || report.localAssetFailures.length) process.exitCode = 1
