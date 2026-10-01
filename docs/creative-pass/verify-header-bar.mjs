import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const stage = process.argv[2] ?? 'after'
if (stage === 'before' && fs.existsSync(path.join(out, 'header-before-verification.json'))) {
  throw new Error('Historical before evidence already exists; do not overwrite it with the current build')
}
const captureCases = [
  { width: 390, route: '/', language: 'bg', target: '.rhythm-picker__intro', name: 'home-middle' },
  { width: 1440, route: '/', language: 'en', target: '.coast-chapters__intro', name: 'home-chapters' },
  { width: 390, route: '/discover', language: 'bg', target: '.discover-controls__heading', name: 'discover-middle' },
  { width: 1440, route: '/plan#map', language: 'en', target: '#map', name: 'plan-anchor' },
]
const report = { stage, date: new Date().toISOString(), url: 'http://127.0.0.1:4173', checks: [], captures: [] }
const b = await browser()
async function snapshot(label, route, language, width, target) {
  await b.viewport(width)
  await b.nav(route)
  await b.lang(language)
  await sleep(750)
  if (target) {
    await b.evaluate(`document.querySelector(${JSON.stringify(target)})?.scrollIntoView({block:'start',behavior:'instant'})`)
    await sleep(150)
  }
  const data = await b.evaluate(`(() => {
    const header = document.querySelector('.coast-nav');
    const bar = document.querySelector('.coast-nav__bar');
    const target = ${JSON.stringify(target)} ? document.querySelector(${JSON.stringify(target)}) : null;
    const h = header.getBoundingClientRect();
    const t = target?.getBoundingClientRect();
    const cs = getComputedStyle(header);
    return { route: location.pathname + location.search + location.hash, language: document.documentElement.lang,
      width: innerWidth, scrollY, scrollHeight: document.documentElement.scrollHeight,
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
      header: { top:h.top, bottom:h.bottom, height:h.height, width:h.width, position:cs.position, background:cs.backgroundColor },
      inner: {left:bar.getBoundingClientRect().left, right:bar.getBoundingClientRect().right},
      target: t ? {top:t.top,bottom:t.bottom} : null,
      brand: document.querySelector('.coast-nav__brand').getBoundingClientRect().toJSON(),
      languageControl: document.querySelector('.coast-nav__languages').getBoundingClientRect().toJSON(),
      menu: getComputedStyle(document.querySelector('.coast-nav__menu-button')).display,
      heading: document.querySelector('h1')?.getBoundingClientRect().toJSON(),
    }
  })()`)
  report.checks.push({ label, ...data })
  return data
}
try {
  if (stage === 'before' || stage === 'after') for (const entry of captureCases) {
    const data = await snapshot('capture', entry.route, entry.language, entry.width, entry.target)
    const name = `header-${stage}-${entry.name}-${entry.language}-${entry.width}.jpg`
    const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 78, captureBeyondViewport: false })
    fs.writeFileSync(path.join(out, name), Buffer.from(shot.data, 'base64'))
    report.captures.push({ name, target: entry.target, data })
  }
  if (stage === 'after') for (const language of ['bg', 'en']) for (const width of [360, 390, 768, 1440, 1920]) for (const route of ['/', '/discover', '/plan']) {
    const top = await snapshot('top', route, language, width, null)
    const middle = await snapshot('middle', route, language, width, route === '/' ? '.coast-chapters__intro' : route === '/discover' ? '.discover-controls__heading' : '#routes')
    await b.evaluate('window.scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"})')
    await sleep(100)
    const bottom = await b.evaluate(`(() => ({scrollY, scrollHeight:document.documentElement.scrollHeight, overflow:document.documentElement.scrollWidth > innerWidth + 1, headerTop:document.querySelector('.coast-nav').getBoundingClientRect().top, footerTop:document.querySelector('footer')?.getBoundingClientRect().top}))()`)
    report.checks.push({ label: 'bottom', route, language, width, ...bottom })
    if (top.overflow || middle.overflow || bottom.overflow) throw new Error(`Horizontal overflow ${route} ${language} ${width}`)
    if (Math.abs(top.header.top) > 1 || Math.abs(middle.header.top) > 1 || Math.abs(bottom.headerTop) > 1) throw new Error(`Header not sticky ${route} ${language} ${width}`)
    if (!top.heading || top.heading.top < top.header.bottom) throw new Error(`Page heading under header ${route} ${language} ${width}`)
    if (top.target || middle.target?.top < middle.header.bottom + 4) throw new Error(`Target under header ${route} ${language} ${width}`)
    if (!top.header.background.startsWith('rgb(') || top.header.background.endsWith(', 0)')) throw new Error(`Header lacks opaque background ${route} ${language} ${width}`)
  }
  if (stage === 'after' || stage === 'interactions') {
    await b.viewport(390)
    await b.nav('/')
    await b.evaluate(`(() => {
      const button = document.querySelector('.coast-nav__menu-button');
      button.focus(); button.click();
    })()`)
    await b.wait(`!!document.querySelector('#coast-mobile-nav')`)
    const mobile = await b.evaluate(`(() => {
      const button = document.querySelector('.coast-nav__menu-button');
      const menu = document.querySelector('#coast-mobile-nav');
      return {open:button.getAttribute('aria-expanded'),width:menu?.getBoundingClientRect().width,viewport:innerWidth,
        buttonHeight:button.getBoundingClientRect().height,brandHeight:document.querySelector('.coast-nav__brand').getBoundingClientRect().height,
        languageHeights:[...document.querySelectorAll('.coast-nav__languages button')].map(x=>x.getBoundingClientRect().height),
        links:[...menu.querySelectorAll('a')].map(a=>({href:a.getAttribute('href'),height:a.getBoundingClientRect().height}))}
    })()`)
    if (mobile.open !== 'true' || mobile.width !== mobile.viewport || mobile.links.length !== 2 || mobile.links.some(x=>x.height<44) || mobile.buttonHeight<44 || mobile.brandHeight<44 || mobile.languageHeights.some(x=>x<44)) throw new Error('Mobile menu layout/semantics')
    await b.key('Escape')
    await b.wait(`!document.querySelector('#coast-mobile-nav')`)
    const escape = await b.evaluate(`({closed:!document.querySelector('#coast-mobile-nav'),focus:document.activeElement?.className,expanded:document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded'),visible:document.activeElement?.matches(':focus-visible'),outline:getComputedStyle(document.activeElement).outlineWidth})`)
    if (!escape.closed || escape.expanded !== 'false' || escape.focus !== 'coast-nav__menu-button' || !escape.visible || Number.parseFloat(escape.outline)<3) throw new Error('Mobile Escape/focus return or focus visibility: '+JSON.stringify(escape))
    await b.lang('en')
    const translated = await b.evaluate(`({lang:document.documentElement.lang,menuName:document.querySelector('.coast-nav__menu-button').getAttribute('aria-label')})`)
    if (translated.lang !== 'en' || !translated.menuName) throw new Error('Language switch')
    await b.send('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'reduce'}]})
    const reduced = await b.evaluate(`({matches:matchMedia('(prefers-reduced-motion: reduce)').matches,transition:getComputedStyle(document.querySelector('.coast-nav__mark svg')).transitionDuration})`)
    if (!reduced.matches || !reduced.transition.endsWith('s') || Number.parseFloat(reduced.transition) > .001) throw new Error('Reduced motion: ' + JSON.stringify(reduced))
    await b.send('Emulation.setEmulatedMedia', {features:[]})
    await b.viewport(1440)
    await b.nav('/plan')
    const desktop = await b.evaluate(`({active:document.querySelector('.coast-nav__link[href="/plan"]').getAttribute('aria-current'),backTop:document.querySelector('.plan-back__link').getBoundingClientRect().top,headerBottom:document.querySelector('.coast-nav').getBoundingClientRect().bottom})`)
    if (desktop.active !== 'page' || desktop.backTop < desktop.headerBottom) throw new Error('Desktop active link or BackLink obscured')
    await b.evaluate(`document.querySelector('.coast-nav__brand').click()`)
    await b.wait(`location.pathname==='/'`)
    const logo = await b.evaluate(`({path:location.pathname,active:document.querySelector('.coast-nav__brand').getAttribute('aria-current')})`)
    if (logo.path !== '/' || logo.active !== 'page') throw new Error('Logo home navigation')
    report.interactions = {mobile,escape,translated,reduced,desktop,logo}
  }
} finally {
  b.close()
  fs.writeFileSync(path.join(out, `header-${stage}-verification.json`), JSON.stringify(report, null, 2) + '\n')
}
console.log(JSON.stringify({ stage, checks: report.checks.length, captures: report.captures.map(c=>c.name) }))
