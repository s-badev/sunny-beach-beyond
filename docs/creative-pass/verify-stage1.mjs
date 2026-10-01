import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, out, sleep } from './browser.mjs'

const b = await browser()
const checks = []
const captures = []
const check = (name, pass, evidence) => {
  checks.push({ name, pass: Boolean(pass), evidence })
  if (!pass) console.error('FAIL', name, JSON.stringify(evidence))
}
const rgb = value => [...value.matchAll(/[\d.]+/g)].slice(0, 3).map(match => Number(match[0]))
const luminance = color => {
  const channels = color.map(value => {
    const normalized = value / 255
    return normalized <= .04045 ? normalized / 12.92 : ((normalized + .055) / 1.055) ** 2.4
  })
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722
}
const contrast = (first, second) => {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a)
  return (light + .05) / (dark + .05)
}
async function capture(name) {
  const result = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 78, captureBeyondViewport: false })
  const file = path.join(out, `${name}.jpg`)
  fs.writeFileSync(file, Buffer.from(result.data, 'base64'))
  captures.push({ path: `docs/creative-pass/${name}.jpg`, bytes: fs.statSync(file).size })
}
async function photoTextContrast(route) {
  const selector = route === '/' ? '.coast-hero__content' : '.discover-hero__content'
  const samples = await b.evaluate(`(() => {
    const root = document.querySelector('${selector}')
    const items = [root.querySelector('h1'), root.querySelector('h1 + p'), root.querySelector('p')]
    const result = items.filter(Boolean).flatMap(element => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      const parts = []
      while (walker.nextNode()) {
        const node = walker.currentNode
        if (!node.textContent.trim()) continue
        const range = document.createRange()
        range.selectNodeContents(node)
        for (const r of range.getClientRects()) parts.push({ text: node.textContent.trim().slice(0, 28), color: getComputedStyle(node.parentElement).color, x: r.x, y: r.y, width: r.width, height: r.height })
      }
      return parts
    })
    root.style.visibility = 'hidden'
    return result
  })()`)
  await sleep(50)
  const image = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
  await b.evaluate(`document.querySelector('${selector}').style.visibility = ''`)
  const { data, info } = await sharp(Buffer.from(image.data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  return samples.map(sample => {
    let minimum = Infinity
    const left = Math.max(0, Math.floor(sample.x))
    const top = Math.max(0, Math.floor(sample.y))
    const right = Math.min(info.width, Math.ceil(sample.x + sample.width))
    const bottom = Math.min(info.height, Math.ceil(sample.y + sample.height))
    const foreground = rgb(sample.color)
    for (let y = top; y < bottom; y += 5) for (let x = left; x < right; x += 5) {
      const offset = (y * info.width + x) * info.channels
      minimum = Math.min(minimum, contrast(foreground, [...data.subarray(offset, offset + 3)]))
    }
    return { text: sample.text, minimum: Number(minimum.toFixed(2)), sampledPixels: (right - left) * (bottom - top) }
  })
}

try {
  const version = await b.send('Browser.getVersion')
  const worstPill = [8, 42, 60].map(channel => .78 * channel + .22 * 255)
  const pillContrast = contrast([250, 247, 239], worstPill)
  const activeContrast = contrast([8, 42, 60], [250, 247, 239])
  check('nav cream on 78% navy over white ≥4.5', pillContrast >= 4.5, { pillContrast, activeContrast })

  for (const language of ['bg', 'en']) for (const width of [360, 390, 768, 1440, 1920]) {
    await b.viewport(width)
    for (const route of ['/', '/discover', '/plan']) {
      await b.nav(route)
      await b.lang(language)
      await b.evaluate('document.fonts.ready')
      const state = await b.evaluate(`(() => {
        const header = document.querySelector('.coast-nav'), nav = header.getBoundingClientRect()
        const h1 = document.querySelector('main h1'), title = h1.getBoundingClientRect()
        const brand = document.querySelector('.coast-nav__brand'), languages = [...document.querySelectorAll('.coast-nav__languages button')]
        const controls = [brand, ...languages, ...(innerWidth < 768 ? [document.querySelector('.coast-nav__menu-button')] : [...document.querySelectorAll('.coast-nav__desktop a')])]
        return { width: innerWidth, scrollWidth: document.documentElement.scrollWidth, navPosition: getComputedStyle(header).position,
          navBottom: nav.bottom, titleTop: title.top, h1: h1.textContent.trim(), accent: h1.querySelectorAll('.accent-word').length,
          controls: controls.map(element => { const r=element.getBoundingClientRect(); return { width:r.width, height:r.height, visible:getComputedStyle(element).display!=='none' } }),
          footer: document.querySelector('.coast-footer__signoff').textContent.trim(), areas: document.querySelector('.coast-footer__areas').textContent.trim(),
          links: [...document.querySelectorAll('.coast-footer nav a')].map(element => element.getAttribute('href')),
          navBackground: getComputedStyle(brand).backgroundColor,
          brandCurrent: brand.getAttribute('aria-current'), activeNav: header.querySelector('.coast-nav__desktop a[aria-current="page"]')?.getAttribute('href') ?? null,
          brandTextVisible: getComputedStyle(brand.lastElementChild).display !== 'none'
        }
      })()`)
      check(`${language}/${width}${route} no overflow`, state.scrollWidth <= state.width, state)
      check(`${language}/${width}${route} fixed pills and 44px controls`, state.navPosition === 'fixed' && state.controls.every(control => control.visible && control.width >= 44 && control.height >= 44), state)
      check(`${language}/${width}${route} intro below pills`, state.titleTop >= state.navBottom - 1, state)
      check(`${language}/${width}${route} one display accent`, state.accent === 1, state)
      check(`${language}/${width}${route} footer content and links`, state.footer === (language === 'bg' ? 'Черно море, отблизо.' : 'The Black Sea, up close.') && state.areas.split(' · ').length === 4 && state.links.includes('/discover') && state.links.includes('/plan'), state)
      check(`${language}/${width}${route} brand text breakpoint`, state.brandTextVisible === (width >= 640), state)
      check(`${language}/${width}${route} active navigation`, route === '/' ? state.brandCurrent === 'page' && state.activeNav === null : state.brandCurrent === null && state.activeNav === route, state)

      if (route !== '/plan') {
        const samples = await photoTextContrast(route)
        check(`${language}/${width}${route} sampled text-over-photo contrast`, samples.length >= 2 && samples.every(sample => sample.minimum >= 4.5), samples)
      }
      const shotName = ({ 'bg/360/': 'stage1-home-bg-360-top', 'en/1440/': 'stage1-home-en-1440-top', 'bg/390/discover': 'stage1-discover-bg-390-top', 'en/1920/discover': 'stage1-discover-en-1920-top', 'bg/768/plan': 'stage1-plan-bg-768-top' })[`${language}/${width}${route}`]
      if (shotName) await capture(shotName)
      await b.evaluate('window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })')
      await sleep(75)
      const footerState = await b.evaluate(`(() => { const r=document.querySelector('.coast-footer').getBoundingClientRect(),n=document.querySelector('.coast-nav').getBoundingClientRect();return {footerTop:r.top,footerBottom:r.bottom,navTop:n.top,navBottom:n.bottom,scrollWidth:document.documentElement.scrollWidth,width:innerWidth} })()`)
      check(`${language}/${width}${route} footer reachable`, footerState.footerTop < 900 && footerState.scrollWidth <= footerState.width, footerState)
      if (language === 'en' && width === 1440 && route === '/plan') await capture('stage1-plan-en-1440-footer')
    }
    if (width < 768) {
      await b.nav('/')
      await b.lang(language)
      await b.evaluate("document.querySelector('.coast-nav__menu-button').click()")
      const menu = await b.evaluate("({open:!!document.querySelector('#coast-mobile-nav'),links:[...document.querySelectorAll('#coast-mobile-nav a')].map(a=>{const r=a.getBoundingClientRect();return {width:r.width,height:r.height}})})")
      check(`${language}/${width} mobile menu`, menu.open && menu.links.length === 2 && menu.links.every(link => link.width >= 44 && link.height >= 44), menu)
      if (language === 'bg' && width === 360) await capture('stage1-mobile-menu-bg-360')
      await b.key('Escape')
      check(`${language}/${width} Escape focus return`, await b.evaluate("!document.querySelector('#coast-mobile-nav') && document.activeElement.classList.contains('coast-nav__menu-button')"))
    }
  }

  for (const language of ['bg', 'en']) for (const width of [390, 1440]) {
    await b.viewport(width)
    await b.nav('/discover?view=beaches')
    await b.lang(language)
    await b.evaluate("document.querySelector('#guide-trigger-beach-nessebar').click()")
    await b.wait("document.querySelector('dialog')?.open")
    await sleep(300)
    check(`${language}/${width} detail URL`, await b.evaluate("new URLSearchParams(location.search).get('detail')==='beach-nessebar'"))
    if (language === 'en' && width === 390) await capture('stage1-detail-en-390')
    await b.evaluate("document.querySelector('.discover-dialog__close').click()")
    await b.wait("!document.querySelector('dialog')?.open")
    check(`${language}/${width} detail close + focus`, await b.evaluate("!new URLSearchParams(location.search).has('detail') && document.activeElement.id==='guide-trigger-beach-nessebar'"))
    await b.evaluate("document.querySelector('#guide-trigger-beach-nessebar').click()")
    await b.wait("document.querySelector('dialog')?.open")
    await b.evaluate("document.querySelector('.discover-dialog__plan').click()")
    await b.wait("location.pathname==='/plan' && !!document.querySelector('.plan-back__link')")
    check(`${language}/${width} contextual Plan link`, await b.evaluate("!!document.querySelector('.plan-back__link') && document.querySelector('.plan-back__link').getAttribute('href').startsWith('/discover')"))
    await b.evaluate("document.querySelector('.plan-back__link').click()")
    await b.wait("location.pathname==='/discover' && !!document.querySelector('.guide-page--discover')")
    check(`${language}/${width} contextual return`, await b.evaluate("!document.querySelector('dialog')?.open && new URLSearchParams(location.search).get('view')==='beaches'"))
  }

  for (const language of ['bg', 'en']) {
    await b.viewport(360)
    await b.nav('/plan')
    await b.lang(language)
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    const reduced = await b.evaluate("({matches:matchMedia('(prefers-reduced-motion: reduce)').matches,duration:getComputedStyle(document.querySelector('main h1')).animationDuration})")
    check(`${language} reduced motion`, reduced.matches && Number.parseFloat(reduced.duration) <= .00001, reduced)
    await b.send('Emulation.setEmulatedMedia', { features: [] })
    const historyLength = await b.evaluate('history.length')
    await b.evaluate("document.querySelector('#plan-rhythm-beach').focus()")
    await b.key('ArrowRight', 'ArrowRight', 39)
    await b.wait("new URLSearchParams(location.search).get('rhythm')==='old-town' && document.querySelector('#plan-rhythm-old-town')?.getAttribute('aria-selected')==='true'")
    const rhythmAfter = await b.evaluate("({length:history.length,rhythm:new URLSearchParams(location.search).get('rhythm'),selected:document.querySelector('#plan-rhythm-old-town').getAttribute('aria-selected'),focus:document.activeElement?.id})")
    check(`${language} rhythm arrow and replace history`, rhythmAfter.length === historyLength && rhythmAfter.rhythm === 'old-town' && rhythmAfter.selected === 'true', { historyLength, rhythmAfter })
    await b.evaluate("document.querySelector('.coast-nav__brand').focus()")
    await b.key('Tab')
    const focused = await b.evaluate("({tag:document.activeElement.tagName,outline:getComputedStyle(document.activeElement).outlineStyle})")
    check(`${language} keyboard focus visible`, focused.outline !== 'none', focused)
  }

  await b.viewport(1440)
  await b.nav('/discover')
  await b.lang('bg')
  await b.lang('en')
  const entranceStart = await b.evaluate("({name:getComputedStyle(document.querySelector('main h1')).animationName,opacity:Number(getComputedStyle(document.querySelector('main h1')).opacity)})")
  await sleep(750)
  const entranceEnd = await b.evaluate("Number(getComputedStyle(document.querySelector('main h1')).opacity)")
  check('language-keyed CSS heading entrance runs and settles', entranceStart.name === 'coast-rise' && entranceStart.opacity < entranceEnd && entranceEnd > .99, { entranceStart, entranceEnd })
} catch (error) {
  check('harness completion', false, String(error.stack ?? error))
} finally {
  b.close()
  const result = { checkedAt: new Date().toISOString(), browser: 'Chrome via local CDP', profile: 'DPR 1, height 900, local production preview :4173, no throttling', checks, captures,
    passed: checks.filter(item => item.pass).length, failed: checks.filter(item => !item.pass).length,
    unmeasured: ['physical mobile devices', 'screen-reader speech', 'other browser engines', 'deployed server behavior'] }
  fs.writeFileSync(path.join(out, 'stage1-verification.json'), JSON.stringify(result, null, 2) + '\n')
  console.log(`${result.passed}/${checks.length} passed; ${captures.length} screenshots`)
  if (result.failed) process.exitCode = 1
}
