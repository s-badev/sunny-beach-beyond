// Focused E02 production-preview check. Usage: node docs/creative-pass/verify-hero-motion.mjs
import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const report = { date: new Date().toISOString(), url: 'http://127.0.0.1:4173', browser: '', checks: [], samples: {}, captures: [] }
const b = await browser()
let failures = 0
const check = (name, pass, detail = {}) => {
  report.checks.push({ name, pass: Boolean(pass), ...detail })
  if (!pass) { failures++; console.error('FAIL', name, JSON.stringify(detail)) }
}
const reduce = on => b.send('Emulation.setEmulatedMedia', { features: on ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [] })
const capture = async name => {
  const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 70 })
  fs.writeFileSync(path.join(out, name), Buffer.from(shot.data, 'base64'))
  report.captures.push(name)
}
const state = `(() => {
  const hero = document.querySelector('.coast-hero');
  if (!hero) return null;
  const media = hero.querySelector('.coast-hero__media');
  const zoom = hero.querySelector('.coast-hero__zoom');
  const parallax = hero.querySelector('.coast-hero__parallax');
  const title = hero.querySelector('h1');
  const body = hero.querySelector('.coast-hero__body');
  const actions = [...hero.querySelectorAll('.coast-hero__action')];
  const photo = hero.querySelector('img');
  return {
    lang: document.documentElement.lang, title: title.textContent, titleHeight: title.getBoundingClientRect().height,
    lineHeights: [...title.querySelectorAll('.coast-hero__line')].map(e => e.getBoundingClientRect().height),
    mediaClip: getComputedStyle(media).clipPath, zoomTransform: getComputedStyle(zoom).transform,
    parallax: parallax.style.transform, lineTransforms: [...hero.querySelectorAll('.coast-hero__line-content')].map(e => getComputedStyle(e).transform),
    bodyOpacity: +getComputedStyle(body).opacity, actionOpacity: +getComputedStyle(hero.querySelector('.coast-hero__actions')).opacity,
    animationTimes: [media,zoom,...hero.querySelectorAll('.coast-hero__line-content'),body,hero.querySelector('.coast-hero__actions')].map(e => e.getAnimations().map(a => Math.round(a.currentTime ?? -1))),
    links: actions.map(a => ({ href: a.getAttribute('href'), width: a.getBoundingClientRect().width, height: a.getBoundingClientRect().height })),
    photoLoaded: photo.complete && photo.naturalWidth > 0, photoSrc: photo.currentSrc,
    heroHeight: hero.getBoundingClientRect().height, imageCoversFrame: (() => { const a = parallax.getBoundingClientRect(), m = media.getBoundingClientRect(); return a.top <= m.top + 1 && a.bottom >= m.bottom - 1 })(), scrollY, overflow: document.documentElement.scrollWidth > innerWidth + 1,
    focus: document.activeElement?.outerHTML.slice(0, 140),
  }
})()`
const read = () => b.evaluate(state)
const fresh = async (width, language, height = 900) => {
  await b.viewport(width, height)
  await reduce(false)
  await b.nav('/discover')
  await b.lang(language)
  await b.send('Page.navigate', { url: 'http://127.0.0.1:4173/' })
  await b.wait("!!document.querySelector('.coast-hero h1')")
}
try {
  const version = await b.send('Browser.getVersion')
  report.browser = version.product
  for (const language of ['bg', 'en']) {
    for (const width of [1440, 390]) {
      await fresh(width, language)
      const early = await read()
      await sleep(430)
      const middle = await read()
      if (language === 'bg' && width === 1440) await capture('hero-e02-desktop-intermediate-bg-1440.jpg')
      await sleep(440)
      const atOneSecond = await read()
      await sleep(1450)
      const final = await read()
      if (language === 'bg' && width === 1440) await capture('hero-e02-desktop-final-bg-1440.jpg')
      if (language === 'en' && width === 390) await capture('hero-e02-mobile-final-en-390.jpg')
      const key = `${language}-${width}`
      report.samples[key] = { early, middle, atOneSecond, final }
      check(`${key} opening ran`, early.animationTimes[0].length > 0 && middle.animationTimes[0].length > 0 && middle.mediaClip !== 'none', { early: early.animationTimes, middle: middle.mediaClip })
      check(`${key} primary action visible by one second`, atOneSecond.actionOpacity >= .25, { opacity: atOneSecond.actionOpacity, mediaTime: atOneSecond.animationTimes[0] })
      check(`${key} no hero layout shift or exposed photo edges`, Math.abs(early.heroHeight - final.heroHeight) < 1 && Math.abs(early.titleHeight - final.titleHeight) < 1 && middle.imageCoversFrame && final.imageCoversFrame, { heights: [early.heroHeight, final.heroHeight], titleHeights: [early.titleHeight, final.titleHeight], cover: [middle.imageCoversFrame, final.imageCoversFrame] })
      check(`${key} final full image and copy`, final.mediaClip === 'none', { clip: final.mediaClip })
      check(`${key} actions and layout`, final.links.map(x => x.href).join(',') === '/discover,/plan' && final.links.every(x => x.height >= 44) && !final.overflow && final.bodyOpacity === 1 && final.actionOpacity === 1 && final.photoLoaded, { links: final.links, overflow: final.overflow, photoLoaded: final.photoLoaded })
      check(`${key} localized heading intact`, final.title === (language === 'bg' ? '\u0421\u043b\u044a\u043d\u0447\u0435\u0432 \u0431\u0440\u044f\u0433. \u0418 \u043e\u0442\u0432\u044a\u0434.' : 'Sunny Beach. And beyond.'), { title: final.title })
      check(`${key} heading masks fit`, final.lineHeights.every(x => x > 30) && final.titleHeight >= final.lineHeights.reduce((a, x) => a + x, 0) - 18, { titleHeight: final.titleHeight, lineHeights: final.lineHeights })
    }
  }
  for (const width of [360, 768, 1920]) {
    await fresh(width, 'bg')
    await sleep(1850)
    const s = await read()
    report.samples[`spot-${width}`] = s
    check(`BG ${width} spot framing/layout`, !s.overflow && s.photoLoaded && s.links.every(x => x.height >= 44) && s.titleHeight > 80, { overflow: s.overflow, photoLoaded: s.photoLoaded, titleHeight: s.titleHeight, links: s.links })
    check(`BG ${width} no mobile parallax`, width >= 1024 || !s.parallax, { parallax: s.parallax })
  }
  // Actions remain usable before their visual entrance is complete.
  await fresh(390, 'bg')
  await sleep(200)
  await b.evaluate("document.querySelector('.coast-hero__action--primary').focus()")
  await b.key('Tab')
  const focusDuring = await b.evaluate("({visible:document.activeElement.matches(':focus-visible'), outline:getComputedStyle(document.activeElement).outlineWidth, href:document.activeElement.getAttribute('href')})")
  await sleep(350)
  const actionAt550 = await read()
  check('keyboard focus visible during opening', focusDuring.href === '/plan' && focusDuring.visible && parseFloat(focusDuring.outline) >= 2 && (await b.evaluate("document.activeElement.getAttribute('href')")) === '/plan', focusDuring)
  await b.evaluate("document.querySelector('.coast-hero__action--primary').click()")
  await b.wait("location.pathname === '/discover'")
  check('primary action during opening', actionAt550.actionOpacity > 0 && (await b.evaluate('location.pathname')) === '/discover', { actionOpacity: actionAt550.actionOpacity })
  await b.evaluate('history.back()')
  await b.wait("location.pathname === '/' && !!document.querySelector('.coast-hero')")
  await sleep(800)
  await b.evaluate("scrollTo({top:350,behavior:'instant'})")
  await sleep(160)
  const returnScroll = await b.evaluate('scrollY')
  await b.evaluate("document.querySelector('.coast-hero__action--secondary').click()")
  await b.wait("location.pathname === '/plan'")
  check('secondary action destination', (await b.evaluate('location.pathname')) === '/plan')
  await b.evaluate('history.back()')
  await b.wait("location.pathname === '/' && !!document.querySelector('.coast-hero')")
  await sleep(800)
  const popped = await b.evaluate('scrollY')
  check('Back restores hero scroll', Math.abs(popped - returnScroll) < 3, { before: returnScroll, after: popped })
  // Reduced mode is fully static on first paint and when enabled mid-sequence.
  await reduce(true)
  await b.send('Page.navigate', { url: 'http://127.0.0.1:4173/' })
  await b.wait("!!document.querySelector('.coast-hero h1')")
  await sleep(750) // let the existing route scroll-restoration settle
  await b.evaluate("scrollTo({top:0,behavior:'instant'})")
  await sleep(100)
  const reduced = await read()
  await capture('hero-e02-reduced-bg-390.jpg')
  check('reduced motion initial static', reduced.animationTimes.every(x => x.length === 0) && reduced.mediaClip === 'none' && reduced.actionOpacity === 1 && !reduced.parallax, { reduced })
  await reduce(false)
  await b.send('Page.navigate', { url: 'http://127.0.0.1:4173/' })
  await b.wait("!!document.querySelector('.coast-hero h1')")
  await sleep(200)
  await reduce(true)
  await sleep(100)
  const liveReduced = await read()
  check('live reduced motion cancels opening', liveReduced.animationTimes.every(x => x.length === 0) && liveReduced.mediaClip === 'none' && liveReduced.actionOpacity === 1, { animationTimes: liveReduced.animationTimes, clip: liveReduced.mediaClip, actionOpacity: liveReduced.actionOpacity })
  await reduce(false)
  await sleep(100)
  const liveRestored = await read()
  check('leaving reduced mode does not replay', liveRestored.animationTimes.every(x => x.length === 0) && liveRestored.mediaClip === 'none' && liveRestored.actionOpacity === 1, { animationTimes: liveRestored.animationTimes, clip: liveRestored.mediaClip })
  await fresh(1440, 'en')
  await sleep(1900)
  await b.evaluate("document.querySelector('.coast-hero__action--primary').focus()")
  await b.key('Tab')
  const focus = await b.evaluate("({visible:document.activeElement.matches(':focus-visible'), outline:getComputedStyle(document.activeElement).outlineWidth, href:document.activeElement.getAttribute('href')})")
  check('keyboard focus remains on action', focus.href === '/plan' && focus.visible && parseFloat(focus.outline) >= 2, focus)
  const beforeScroll = await read()
  await b.evaluate("scrollTo({top:Math.round(document.querySelector('.coast-hero').offsetHeight*.95),behavior:'instant'})")
  await sleep(150)
  const scrolled = await read()
  check('desktop photo parallax within 4-8%', Math.abs(parseFloat(scrolled.parallax.match(/, ([0-9.]+)px/)?.[1] ?? '0')) >= beforeScroll.heroHeight * .04 && Math.abs(parseFloat(scrolled.parallax.match(/, ([0-9.]+)px/)?.[1] ?? '0')) <= beforeScroll.heroHeight * .08 && scrolled.imageCoversFrame && !scrolled.overflow, { parallax: scrolled.parallax, heroHeight: beforeScroll.heroHeight })
  await b.evaluate("scrollTo({top:document.querySelector('.coast-route').offsetTop + document.querySelector('.coast-route').offsetHeight + 100,behavior:'instant'})")
  await sleep(150)
  const offscreen1 = await read()
  await b.evaluate("scrollTo({top:scrollY + 350,behavior:'instant'})")
  await sleep(150)
  const offscreen2 = await read()
  check('offscreen photo stops updating', offscreen1.parallax === offscreen2.parallax, { first: offscreen1.parallax, second: offscreen2.parallax })
  check('CoastRoute remains mounted', await b.evaluate("document.querySelectorAll('.coast-route').length === 1"))
  // New render during language and viewport changes keeps the complete heading.
  await b.lang('bg')
  await b.viewport(768)
  await sleep(200)
  const switched = await read()
  check('language and resize no replay', switched.title === '\u0421\u043b\u044a\u043d\u0447\u0435\u0432 \u0431\u0440\u044f\u0433. \u0418 \u043e\u0442\u0432\u044a\u0434.' && switched.animationTimes.every(x => x.length === 0) && !switched.parallax && !switched.overflow, { title: switched.title, times: switched.animationTimes, overflow: switched.overflow })
  // A failed WAAPI setup leaves the default static hero readable.
  const failureHook = await b.send('Page.addScriptToEvaluateOnNewDocument', { source: "{ const original = HTMLElement.prototype.animate; HTMLElement.prototype.animate = function(...args) { if (this.classList.contains('coast-hero__media')) { window.__heroFailureAttempted = true; throw new Error('forced hero animation failure') } return original.apply(this, args) } }" })
  await b.send('Page.navigate', { url: 'http://127.0.0.1:4173/?motion-fallback=1' })
  await b.wait("!!document.querySelector('.coast-hero h1')")
  const fallback = await read()
  check('animation setup failure falls back to static', (await b.evaluate('window.__heroFailureAttempted === true')) && fallback.animationTimes.every(x => x.length === 0) && fallback.mediaClip === 'none' && fallback.bodyOpacity === 1 && fallback.actionOpacity === 1, { times: fallback.animationTimes, clip: fallback.mediaClip, body: fallback.bodyOpacity, actions: fallback.actionOpacity })
  await b.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: failureHook.identifier })
} finally {
  b.close()
  fs.writeFileSync(path.join(out, 'hero-e02-verification.json'), JSON.stringify(report, null, 2) + '\n')
}
console.log(`${report.checks.length - failures}/${report.checks.length} checks passed; ${failures} failed`)
if (failures) process.exitCode = 1
