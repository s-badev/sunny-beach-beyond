// Frame-sampled continuity checks for the compact Discover card-to-detail handoff.
// Requires `npm.cmd run build` and the production preview on 127.0.0.1:4173.
import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const b = await browser()
const report = { checkedAt: new Date().toISOString(), settings: { preview: 'http://127.0.0.1:4173', widths: [390, 1440], height: 900, dpr: 1, throttling: 'none', sampling: 'requestAnimationFrame, every rendered frame' }, timing: {}, checks: [], screenshots: [] }
const check = (name, pass, actual) => { report.checks.push({ name, pass: !!pass, ...(!pass && actual !== undefined ? { actual } : {}) }); if (!pass) console.error('FAIL', name, JSON.stringify(actual)) }
const click = selector => b.evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`)
const snap = async name => {
  const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 72 })
  fs.writeFileSync(path.join(out, name), Buffer.from(shot.data, 'base64'))
  report.screenshots.push(`docs/creative-pass/${name}`)
}
// One record per rendered frame: both real photographs, the temporary layers and the heading.
const sample = (id, ms) => b.evaluate(`(() => {window.__frames=[];const t0=performance.now();(function tick(){
  const d=document.querySelector('dialog'),src=document.querySelector('#guide-trigger-${id} .media-slot > img'),slot=d.querySelector('.discover-dialog__media .media-slot'),img=slot?.querySelector('img'),
    f=d.querySelector('.discover-dialog__compact-flight'),h=d.querySelector('#discover-dialog-title'),cs=e=>getComputedStyle(e),fr=f?.getBoundingClientRect(),sr=slot?.getBoundingClientRect(),
    fo=f?+cs(f).opacity:0,io=img?+cs(img).opacity:0,standIn=!!slot?.hasAttribute('data-compact-stand-in'),ready=!!(img?.complete&&img.naturalWidth),
    covered=!!(fr&&sr&&fo>=.999&&fr.left<=sr.left+1&&fr.top<=sr.top+1&&fr.right>=sr.right-1&&fr.bottom>=sr.bottom-1),
    placeholder=slot?.querySelector('.media-slot__placeholder'),destShown=standIn||(ready&&io>=.999)||covered;
  window.__frames.push({t:Math.round(performance.now()-t0),open:d.open,mode:d.dataset.compactOpening??d.dataset.compactClosing??null,
    srcVisible:!!src&&cs(src).visibility!=='hidden'&&+cs(src).opacity>=.999,destShown,standIn,ready,flight:!!f,flightOpacity:fo,
    flightBox:fr?[fr.left,fr.top,fr.width,fr.height]:null,slotBox:sr?[sr.left,sr.top,sr.width,sr.height]:null,
    placeholderVisible:!!placeholder&&cs(placeholder).visibility!=='hidden'&&!(ready&&io>=.999)&&!covered,
    titleOpacity:+cs(h).opacity*+cs(h.parentElement).opacity,titleTop:h.offsetTop});
  if(performance.now()-t0<${ms})requestAnimationFrame(tick)})()})()`)
const frames = () => b.evaluate('window.__frames')
const firstT = (list, test) => list.find(test)?.t ?? null
async function prepare(view, id, language, width) {
  await b.viewport(width)
  await b.nav(`/discover?view=${view}`)
  await b.lang(language)
  await b.evaluate(`document.querySelector('#guide-trigger-${id}').scrollIntoView({block:'center',behavior:'instant'})`)
  await b.wait(`document.querySelector('#guide-trigger-${id} img')?.complete && document.querySelector('#guide-trigger-${id} img')?.naturalWidth>0`)
  await sleep(150)
}
const clean = () => b.evaluate("!document.querySelector('.discover-dialog__compact-flight')&&!document.querySelector('[data-compact-stand-in],[data-compact-opening],[data-compact-closing]')&&document.querySelector('dialog').getAnimations({subtree:true}).filter(a=>a.id.startsWith('compact-')).length===0")
// Harness-only cache miss: images created after the mode is set (the dialog photo) request an
// uncached `?delay` URL under emulated latency, or a missing URL. Product srcSet and assets are unchanged.
// React 19 assigns img src/srcset both as attributes and as properties at commit, so both paths are wrapped.
const fixture = mode => b.evaluate(`(() => { window.__imageFixture=${JSON.stringify(mode)}; if (window.__fixture) return; window.__fixture=true;
  const rewrite=(el,name,value)=>window.__imageFixture&&el.tagName==='IMG'&&/^src(set)?$/i.test(name)?String(value).replace(/\\.webp(?!\\?)/g,window.__imageFixture==='fail'?'-missing.webp':'.webp?delay'):value;
  const set=Element.prototype.setAttribute; Element.prototype.setAttribute=function(name,value){ return set.call(this,name,rewrite(this,name,value)) };
  for (const name of ['src','srcset']) { const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,name); Object.defineProperty(HTMLImageElement.prototype,name,{...d,set(value){ d.set.call(this,rewrite(this,name,value)) }}) } })()`)
const latency = ms => b.send('Network.emulateNetworkConditions', { offline: false, latency: ms, downloadThroughput: -1, uploadThroughput: -1 })
try {
  report.browser = (await b.send('Browser.getVersion')).product
  for (const language of ['bg', 'en']) for (const width of [390, 1440]) for (const [view, id] of [['beaches', 'beach-central'], ['night', 'night-clubs']]) {
    const name = `${language}/${width}/${id}`
    await prepare(view, id, language, width)
    const before = await b.evaluate(`({scroll:scrollY,index:history.state.idx,box:document.querySelector('#guide-trigger-${id} .media-slot').getBoundingClientRect().toJSON()})`)
    await sample(id, 900); await click(`#guide-trigger-${id}`)
    if (language === 'en' && width === 1440 && id === 'beach-central') { await sleep(110); await snap('compact-continuity-opening-en-1440.jpg') }
    if (language === 'bg' && width === 390 && id === 'night-clubs') { await sleep(110); await snap('compact-continuity-evening-opening-bg-390.jpg') }
    await sleep(950)
    const open = (await frames()).filter(f => f.mode || f.open)
    const travel = open.filter(f => f.flight)
    const last = travel.at(-1)
    const delta = last ? Math.max(...last.flightBox.map((v, i) => Math.abs(v - last.slotBox[i]))) : null
    const readable = firstT(open, f => f.titleOpacity >= .95), visible = firstT(open, f => f.titleOpacity >= .15), start = open[0]?.t ?? 0
    report.timing[`${name} open`] = { firstFrame: start, flight: [travel[0]?.t, last?.t], headingVisible: visible, headingReadable: readable, standInReleased: firstT(open, (f, i) => i && open[i - 1].standIn && !f.standIn) }
    check(`${name} opening travels`, open.some(f => f.mode === 'travel') && travel.length > 20, open.slice(0, 3))
    check(`${name} source photo stays visible behind backdrop`, open.every(f => f.srcVisible), open.filter(f => !f.srcVisible).map(f => f.t))
    check(`${name} no empty destination or placeholder while opening`, open.every(f => f.destShown && !f.placeholderVisible), open.filter(f => !f.destShown || f.placeholderVisible).map(f => f.t))
    check(`${name} lands on destination bounds without jump`, delta !== null && delta < 1, { delta })
    check(`${name} heading visible within two frames, readable by 260 ms`, visible !== null && visible - start <= 34 && readable !== null && readable - start <= 260, { start, visible, readable })
    check(`${name} heading keeps its layout position`, new Set(open.map(f => f.titleTop)).size === 1, [...new Set(open.map(f => f.titleTop))])
    check(`${name} opening cleans temporary layers`, await clean())
    check(`${name} close button focused, no overflow`, await b.evaluate("document.activeElement?.classList.contains('discover-dialog__close')&&document.documentElement.scrollWidth-innerWidth<=1"))
    await sample(id, 700); await click('.discover-dialog__close')
    if (language === 'en' && width === 1440 && id === 'beach-central') { await sleep(140); await snap('compact-continuity-closing-en-1440.jpg') }
    await b.wait("!document.querySelector('dialog')?.open"); await sleep(400)
    const closing = (await frames()).filter(f => f.mode)
    const back = closing.filter(f => f.flight).at(-1)
    const card = await b.evaluate(`document.querySelector('#guide-trigger-${id} .media-slot').getBoundingClientRect().toJSON()`)
    const returnDelta = back ? Math.max(Math.abs(back.flightBox[0] - card.left), Math.abs(back.flightBox[1] - card.top), Math.abs(back.flightBox[2] - card.width), Math.abs(back.flightBox[3] - card.height)) : null
    report.timing[`${name} close`] = { flight: [closing.find(f => f.flight)?.t, back?.t], closed: firstT(await frames(), f => !f.open) }
    check(`${name} closing returns with source visible every frame`, closing.some(f => f.mode === 'travel') && closing.every(f => f.srcVisible), closing.filter(f => !f.srcVisible).map(f => f.t))
    check(`${name} return lands on card bounds`, returnDelta !== null && returnDelta < 1.5, { returnDelta })
    const after = await b.evaluate(`({scroll:scrollY,index:history.state.idx,focus:document.activeElement?.id,detail:new URLSearchParams(location.search).get('detail'),overflow:document.documentElement.scrollWidth-innerWidth})`)
    check(`${name} close restores focus, scroll, history and URL`, Math.abs(after.scroll - before.scroll) < 2 && after.index === before.index && after.focus === `guide-trigger-${id}` && !after.detail && after.overflow <= 1, after)
    check(`${name} closing cleans temporary layers`, await clean())
  }

  // Early close, rapid reopen, language change and resize during opening.
  await prepare('beaches', 'beach-central', 'en', 1440)
  await sample('beach-central', 700); await click('#guide-trigger-beach-central'); await sleep(120); await b.key('Escape')
  await b.wait("!document.querySelector('dialog')?.open"); await sleep(300)
  const early = (await frames()).filter(f => f.mode || f.open)
  check('early Escape keeps source visible and cleans up', early.every(f => f.srcVisible) && await clean() && await b.evaluate("document.activeElement?.id==='guide-trigger-beach-central'"), early.filter(f => !f.srcVisible).map(f => f.t))
  await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
  check('rapid reopen travels', await b.evaluate("document.querySelector('dialog').dataset.compactOpening==='travel'"))
  await sleep(100); await b.lang('bg'); await sleep(60)
  check('language change mid-opening completes content immediately', await clean() && await b.evaluate("getComputedStyle(document.querySelector('#discover-dialog-title')).opacity==='1'&&document.querySelector('dialog').open"))
  await b.key('Escape'); await b.wait("!document.querySelector('dialog')?.open"); await sleep(300)
  await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')"); await sleep(100)
  await b.viewport(1280); await sleep(80)
  check('resize mid-opening cancels safely', await clean() && await b.evaluate("document.querySelector('dialog').open"))
  await b.key('Escape'); await b.wait("!document.querySelector('dialog')?.open"); await sleep(300)

  // Direct URL and reduced motion.
  await b.viewport(1440)
  // The reveal can finish before navigation settles; record its mode from document start.
  const { identifier } = await b.send('Page.addScriptToEvaluateOnNewDocument', { source: "window.__modes=[];new MutationObserver(r=>r.forEach(m=>{const v=m.target.dataset?.compactOpening;if(v)window.__modes.push(v)})).observe(document,{subtree:true,attributes:true,attributeFilter:['data-compact-opening']})" })
  await b.nav('/discover?view=beaches&detail=beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
  await b.send('Page.removeScriptToEvaluateOnNewDocument', { identifier })
  check('direct URL uses local reveal without temporary layers', await b.evaluate("window.__modes.join()==='reveal'&&!document.querySelector('.discover-dialog__compact-flight,[data-compact-stand-in]')&&getComputedStyle(document.querySelector('#discover-dialog-title')).opacity==='1'"), await b.evaluate('window.__modes'))
  await sleep(500); await b.key('Escape'); await b.wait("!document.querySelector('dialog')?.open")
  check('direct close removes detail', await b.evaluate("!new URLSearchParams(location.search).has('detail')"))
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await prepare('beaches', 'beach-central', 'bg', 390)
  await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
  check('reduced motion shows complete content immediately', await clean() && await b.evaluate("getComputedStyle(document.querySelector('#discover-dialog-title')).opacity==='1'&&getComputedStyle(document.querySelector('.discover-dialog__backdrop')).opacity==='1'"))
  await b.key('Escape'); await b.wait("!document.querySelector('dialog')?.open")
  check('reduced motion closes immediately and cleanly', await clean())
  await b.send('Emulation.setEmulatedMedia', { features: [] })

  // Delayed, failed and stale destination loads.
  await prepare('beaches', 'beach-central', 'bg', 1440)
  await fixture('delay'); await latency(1500)
  await sample('beach-central', 2200); await click('#guide-trigger-beach-central'); await sleep(1000)
  await snap('compact-continuity-delayed-image-bg-1440.jpg')
  await sleep(1400)
  const delayed = (await frames()).filter(f => f.mode || f.open)
  report.timing['delayed destination'] = { flightEnds: delayed.filter(f => f.flight).at(-1)?.t, destReady: firstT(delayed, f => f.ready), standInReleased: firstT(delayed, (f, i) => i && delayed[i - 1].standIn && !f.standIn) }
  check('fixture really delays the destination', report.timing['delayed destination'].destReady > 1000 && await b.evaluate("document.querySelector('dialog .media-slot img').currentSrc.includes('?delay')"), report.timing['delayed destination'])
  check('delayed destination keeps a real photo visible every frame', delayed.every(f => f.destShown && !f.placeholderVisible && f.srcVisible), delayed.filter(f => !f.destShown || f.placeholderVisible).map(f => f.t))
  check('delayed destination releases stand-in only after it loads', report.timing['delayed destination'].standInReleased >= report.timing['delayed destination'].destReady && await clean(), report.timing['delayed destination'])
  await b.key('Escape'); await b.wait("!document.querySelector('dialog')?.open"); await sleep(300)

  await latency(0)
  await prepare('beaches', 'beach-vlas', 'en', 1440)
  await fixture('fail')
  await click('#guide-trigger-beach-vlas'); await sleep(1200)
  check('failed destination falls back to the established placeholder and cleans up', await clean() && await b.evaluate("(() => {const p=document.querySelector('dialog .media-slot__placeholder');const i=document.querySelector('dialog .media-slot img');return document.querySelector('dialog').open&&i.currentSrc.includes('-missing')&&i.complete&&!i.naturalWidth&&getComputedStyle(p).visibility==='visible'&&getComputedStyle(document.querySelector('#discover-dialog-title')).opacity==='1'})()"))
  await b.key('Escape'); await b.wait("!document.querySelector('dialog')?.open"); await sleep(300)

  // Load both card photos first so only the dialog photos are delayed.
  await prepare('beaches', 'beach-vlas', 'en', 1440)
  await b.evaluate("document.querySelector('#guide-trigger-beach-central').scrollIntoView({block:'center',behavior:'instant'})")
  await b.wait("document.querySelector('#guide-trigger-beach-central img')?.complete&&document.querySelector('#guide-trigger-beach-central img').naturalWidth>0"); await sleep(150)
  await fixture('delay'); await latency(1500)
  await click('#guide-trigger-beach-central'); await sleep(650); await b.key('Escape'); await b.wait("!document.querySelector('dialog')?.open"); await sleep(250)
  await b.wait("(() => {const c=document.querySelector('#guide-trigger-beach-vlas'),r=c.querySelector('.media-slot').getBoundingClientRect();if(r.top>=80&&r.bottom<=innerHeight)return true;c.scrollIntoView({block:'center',behavior:'instant'});return false})()"); await sleep(150)
  await click('#guide-trigger-beach-vlas'); await sleep(900)
  check('stale earlier load cannot release the newer stand-in', await b.evaluate("(() => {const s=document.querySelector('dialog .discover-dialog__media .media-slot');return s.dataset.slotId.includes('vlas')&&s.hasAttribute('data-compact-stand-in')})()"))
  await sleep(1200)
  check('newer selection releases after its own load', await clean() && await b.evaluate("(() => {const i=document.querySelector('dialog .media-slot img');return i.complete&&i.naturalWidth>0&&i.currentSrc.includes('?delay')})()"))
  await b.key('Escape'); await b.wait("!document.querySelector('dialog')?.open")
  await fixture(null); await latency(0)

  // Large-area spot check.
  await prepare('areas', 'area-nessebar', 'en', 1440)
  await click('#guide-trigger-area-nessebar'); await b.wait("!!document.querySelector('dialog[open]')")
  check('large area keeps its Astra transition', await b.evaluate("document.querySelector('dialog').dataset.presentation==='drawer'&&document.querySelector('dialog').dataset.areaOpening==='travel'&&!document.querySelector('.discover-dialog__compact-flight,[data-compact-stand-in]')"))
  await sleep(900); await b.key('Escape'); await b.wait("!document.querySelector('dialog')?.open")
  check('large area closes cleanly', await b.evaluate("document.activeElement?.id==='guide-trigger-area-nessebar'&&!new URLSearchParams(location.search).has('detail')"))
} finally {
  report.summary = { passed: report.checks.filter(c => c.pass).length, total: report.checks.length }
  fs.writeFileSync(path.join(out, 'compact-detail-continuity-verification.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(JSON.stringify(report.summary), JSON.stringify(report.timing, null, 1))
  b.close()
}
