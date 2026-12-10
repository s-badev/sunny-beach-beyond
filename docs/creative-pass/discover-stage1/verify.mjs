import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, sleep } from '../browser.mjs'

const out = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(.:)/, '$1'))
const report = { date: '2026-10-07', chrome: '', assertions: 0, failures: [], profiles: {}, interactions: {}, quality: [], contrast: [] }
const assert = (condition, label, detail = '') => {
  report.assertions += 1
  if (!condition) report.failures.push({ label, detail })
}
const b = await browser()
const channel = value => { const match = value.match(/[\d.]+/g); return match ? match.slice(0, 3).map(Number) : [0, 0, 0] }
const luminance = rgb => rgb.map(value => { const s = value / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4 }).reduce((n, value, i) => n + value * [.2126, .7152, .0722][i], 0)
const contrast = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + .05) / (lo + .05) }

async function setup(width, height, language, route, reduced = true, dpr = 1) {
  await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: width < 768 })
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] })
  await b.nav(route)
  await b.lang(language)
  await b.wait('document.fonts.status === "loaded"')
  await sleep(180)
}

async function inspect(name, width, height, language) {
  await setup(width, height, language, '/discover?view=beaches')
  const value = await b.evaluate(`(()=>{
    const rect=s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),c=getComputedStyle(e);return {x:r.x,y:r.y,w:r.width,h:r.height,size:parseFloat(c.fontSize),line:c.lineHeight,color:c.color}}
    const visible=e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth}
    const targets=[...document.querySelectorAll('.discover-intro a,.discover-intro button,.discover-intro input,.discover-switch a,.discover-switch button,.shoreline-rail button')].filter(visible).map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height]})
    return {innerWidth,scale:visualViewport.scale,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
      intro:rect('.discover-intro'),h1:rect('.discover-intro h1'),lead:rect('.discover-intro__lead'),view:rect('.discover-view__name'),firstTitle:rect('.discover-beach-result h2'),first:rect('.discover-beach-result'),
      body:rect('.discover-beach-result .discover-result__summary'),targets,order:[...document.querySelectorAll('.discover-beach-result h2')].map(e=>e.textContent.trim()),
      rail:[...document.querySelectorAll('.shoreline-rail__dots button')].map(e=>e.getAttribute('aria-label')),current:document.querySelector('.shoreline-rail [aria-current]')?.getAttribute('aria-label'),
      eager:[...performance.getEntriesByType('resource')].filter(e=>/hero-desktop/.test(e.name)).map(e=>e.name)}
  })()`)
  report.profiles[name] = value
  const shot = await b.send('Page.captureScreenshot', { format: 'png' })
  const pixels = await sharp(Buffer.from(shot.data, 'base64')).raw().toBuffer({ resolveWithObject: true })
  const sample = rect => {
    const x = Math.max(1, Math.round(rect.x - 8)), y = Math.max(1, Math.round(rect.y + rect.h / 2)), offset = (y * pixels.info.width + x) * pixels.info.channels
    return [...pixels.data.subarray(offset, offset + 3)]
  }
  const sampled = { name, heading: +contrast(channel(value.h1.color), sample(value.h1)).toFixed(2), body: +contrast(channel(value.lead.color), sample(value.lead)).toFixed(2) }
  report.contrast.push(sampled)
  assert(sampled.heading >= 4.5 && sampled.body >= 4.5, name + ' sampled intro contrast >=4.5', JSON.stringify(sampled))
  assert(value.overflow <= 1, name + ' overflow', String(value.overflow))
  assert(value.scale === 1, name + ' visual scale', String(value.scale))
  assert(value.h1.size >= (width === 390 ? 44 : width >= 1024 ? 72 : 44), name + ' intro heading size', String(value.h1.size))
  if (width === 390) assert(value.firstTitle.y < height, name + ' first result title visible', String(value.firstTitle.y))
  if (width >= 1024) {
    assert(value.view.size >= 28, name + ' view name size', String(value.view.size))
    assert(value.firstTitle.size >= 44, name + ' beach title size', String(value.firstTitle.size))
    assert(value.body.size >= 17, name + ' beach body size', String(value.body.size))
  }
  assert(value.targets.every(([w, h]) => w >= 44 && h >= 44), name + ' visible targets >=44px', JSON.stringify(value.targets.filter(([w,h])=>w<44||h<44)))
  assert(JSON.stringify(value.order) === JSON.stringify(value.rail), name + ' rail follows rendered order')
  assert(value.current === value.order[0], name + ' first marker active', value.current)
  assert(new Set(value.eager).size === value.eager.length, name + ' no duplicate hero URL', JSON.stringify(value.eager))
}

try {
  report.chrome = await b.evaluate('navigator.userAgent')
  for (const language of ['bg', 'en']) {
    await inspect(`${language}-390`, 390, 844, language)
    await inspect(`${language}-1440`, 1440, 900, language)
  }
  for (const width of [360, 768, 1920]) await inspect(`bg-${width}`, width, width === 360 ? 800 : 900, 'bg')
  await inspect('en-1440-short', 1440, 650, 'en')

  await setup(1440, 900, 'en', '/discover?view=beaches')
  report.interactions.rail = []
  for (const index of [0, 3, 5, 1]) {
    await b.evaluate(`document.querySelectorAll('.shoreline-rail__dots button')[${index}].click()`)
    await sleep(100)
    report.interactions.rail.push(await b.evaluate(`({index:${index},active:document.querySelector('.shoreline-rail [aria-current]')?.getAttribute('aria-label'),scrollY})`))
  }
  assert(new Set(report.interactions.rail.map(x => x.active)).size === 4, 'rail forward/reverse updates active record', JSON.stringify(report.interactions.rail))

  await b.nav('/discover?view=beaches&area=sveti-vlas')
  const filtered = await b.evaluate(`({rows:document.querySelectorAll('.discover-beach-result').length,dots:document.querySelectorAll('.shoreline-rail__dots button').length,label:document.querySelector('.shoreline-rail [aria-current]')?.getAttribute('aria-label')})`)
  report.interactions.filtered = filtered
  assert(filtered.rows === 1 && filtered.dots === 1, 'filtered rail contains only present rows', JSON.stringify(filtered))

  await setup(1440, 900, 'en', '/discover?view=beaches')
  await b.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await sleep(180)
  const resized = await b.evaluate(`({order:[...document.querySelectorAll('.discover-beach-result h2')].map(e=>e.textContent.trim()),rail:[...document.querySelectorAll('.shoreline-rail__dots button')].map(e=>e.getAttribute('aria-label')),active:document.querySelector('.shoreline-rail [aria-current]')?.getAttribute('aria-label'),focus:document.activeElement?.tagName})`)
  report.interactions.resize = resized
  assert(JSON.stringify(resized.order) === JSON.stringify(resized.rail) && resized.active === resized.order[0], 'live resize recalculates mobile rail mapping', JSON.stringify(resized))

  await setup(390, 844, 'en', '/discover?view=beaches')
  await b.evaluate(`document.querySelector('.discover-view').focus()`)
  await b.key('ArrowRight')
  assert(await b.evaluate(`document.activeElement===document.querySelectorAll('.discover-view')[1]`), 'view ArrowRight focus')
  const focusStyle = await b.evaluate(`(()=>{const c=getComputedStyle(document.activeElement);return {style:c.outlineStyle,width:parseFloat(c.outlineWidth),color:c.outlineColor}})()`)
  report.interactions.focusStyle = focusStyle
  assert(focusStyle.style !== 'none' && focusStyle.width >= 3, 'view keyboard focus is visibly outlined', JSON.stringify(focusStyle))
  await b.evaluate(`(()=>{const i=document.querySelector('#guide-search-input');i.focus();const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;s.call(i,'beach');i.dispatchEvent(new Event('input',{bubbles:true}));i.form.requestSubmit()})()`)
  await b.wait(`location.search.includes('q=beach')`)
  await b.wait(`!!document.querySelector('.discover-results[data-view="search"]')`)
  const search = await b.evaluate(`({focus:document.activeElement?.id,current:document.querySelectorAll('.discover-view[aria-current]').length,total:parseInt(document.querySelector('.discover-count').textContent),sum:[...document.querySelectorAll('.discover-view small')].reduce((n,e)=>n+Number(e.childNodes[0].textContent),0)})`)
  report.interactions.search = search
  assert(search.focus === 'guide-search-input', 'search submission retains input focus', JSON.stringify(search))
  assert(search.current === 0, 'mixed search marks no view current')
  assert(search.total === search.sum, 'mixed search view counts sum to result count', JSON.stringify(search))
  await b.send('Page.reload', { ignoreCache: false }); await b.wait(`document.querySelector('#guide-search-input')?.value==='beach'`)
  assert(await b.evaluate(`document.querySelector('#guide-search-input').value==='beach'`), 'direct refresh synchronizes search value')

  await setup(390, 844, 'en', '/discover?view=beaches')
  await b.evaluate(`document.querySelector('.discover-view[data-view="places"]').click()`)
  await b.wait(`new URLSearchParams(location.search).get('view')==='places'`)
  await b.evaluate(`history.back()`)
  await b.wait(`new URLSearchParams(location.search).get('view')==='beaches'`)
  await b.evaluate(`history.forward()`)
  await b.wait(`new URLSearchParams(location.search).get('view')==='places'`)
  assert(true, 'view Back/Forward history')

  await b.nav('/discover?view=night&area=nessebar')
  const empty = await b.evaluate(`({button:document.querySelector('.discover-empty button')?.textContent.trim(),body:document.querySelector('.discover-empty p')?.textContent.trim(),area:[...document.querySelectorAll('.discover-areas a')].find(a=>a.getAttribute('aria-current'))?.textContent.trim()})`)
  report.interactions.empty = empty
  assert(!!empty.area, 'zero-result selected filter stays visible', JSON.stringify(empty))

  await setup(1440, 900, 'bg', '/discover?view=beaches')
  await b.evaluate(`(()=>{const t=document.querySelector('.discover-result__trigger');t.scrollIntoView({block:'center'});t.click()})()`)
  await b.wait(`!!document.querySelector('dialog[open]')`)
  const detailId = await b.evaluate(`new URLSearchParams(location.search).get('detail')`)
  await b.key('Escape')
  await b.wait(`!document.querySelector('dialog[open]')`)
  const returned = await b.evaluate(`({detail:new URLSearchParams(location.search).get('detail'),focus:document.activeElement?.id})`)
  report.interactions.beachDetail = { detailId, returned }
  assert(!!detailId && !returned.detail && returned.focus === 'guide-trigger-' + detailId, 'beach detail URL/Escape/focus return', JSON.stringify({detailId,returned}))

  await setup(1440, 900, 'en', '/discover?view=beaches', false)
  await b.evaluate(`(()=>{const t=document.querySelector('.discover-result__trigger');t.scrollIntoView({block:'center'});t.click()})()`)
  await b.wait(`!!document.querySelector('dialog[open]')`)
  const handoff = await b.evaluate(`({mode:document.querySelector('dialog').dataset.compactOpening,animations:document.getAnimations().map(a=>a.id).filter(Boolean)})`)
  report.interactions.handoff = handoff
  assert(handoff.mode === 'travel' && handoff.animations.includes('compact-photo-travel'), 'beach photo handoff remains active', JSON.stringify(handoff))
  await b.key('Escape'); await b.wait(`!document.querySelector('dialog[open]')`)

  for (const [route, label] of [['/discover?view=areas', 'area'], ['/discover?view=places', 'compact']]) {
    await b.nav(route); await b.evaluate(`document.querySelector('.discover-result').click()`); await b.wait(`!!document.querySelector('dialog[open]')`); await b.key('Escape'); await b.wait(`!document.querySelector('dialog[open]')`); assert(true, label + ' detail regression')
  }

  await setup(1440, 900, 'en', '/discover?view=beaches', false)
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await sleep(100)
  const reduced = await b.evaluate(`({transition:getComputedStyle(document.querySelector('.shoreline-rail__progress')).transitionDuration,animations:document.getAnimations().filter(a=>a.playState==='running').length})`)
  report.interactions.reducedMotion = reduced
  assert(parseFloat(reduced.transition) <= .001, 'live reduced-motion removes rail interpolation', JSON.stringify(reduced))

  await setup(1440, 900, 'en', '/discover?view=beaches', true, 2)
  await b.evaluate(`scrollTo(0,document.documentElement.scrollHeight)`); await sleep(300)
  report.quality = await b.evaluate(`Promise.all([...document.querySelectorAll('.discover-intro img,.discover-beach-result img')].map(async i=>{const r=i.getBoundingClientRect(),raw=await createImageBitmap(await (await fetch(i.currentSrc)).blob());return {slot:i.closest('[data-slot-id]')?.dataset.slotId||'discover-intro',currentSrc:i.currentSrc,variant:[raw.width,raw.height],css:[Math.round(r.width),Math.round(r.height)],fit:getComputedStyle(i).objectFit,densityDpr1:+Math.min(raw.width/r.width,raw.height/r.height).toFixed(2),densityDpr2:+(Math.min(raw.width/r.width,raw.height/r.height)/2).toFixed(2)}}))`)
  assert(report.quality.every(x => x.densityDpr2 >= .99), 'enlarged photographs meet DPR2 density target', JSON.stringify(report.quality))
} finally {
  b.close()
  fs.writeFileSync(path.join(out, 'verification.json'), JSON.stringify(report, null, 2))
}

console.log(JSON.stringify({ assertions: report.assertions, failures: report.failures, report: path.join(out, 'verification.json') }, null, 2))
if (report.failures.length) process.exitCode = 1
