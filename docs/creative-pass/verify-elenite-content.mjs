import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import ts from 'typescript'
import sharp from 'sharp'
import { browser, out, sleep } from './browser.mjs'

const report = { checkedAt: '2026-10-02', runAt: new Date().toISOString(), settings: { url: 'http://127.0.0.1:4173', height: 900, DPR: 1, throttling: 'none' }, checks: [], captures: [] }
const check = (name, pass, actual) => { report.checks.push({ name, pass: Boolean(pass), actual }); if (!pass) console.error('FAIL', name, JSON.stringify(actual)) }
const loadCopy = async () => (await import('data:text/javascript;base64,' + Buffer.from(ts.transpileModule(fs.readFileSync('src/i18n/copy.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText).toString('base64'))).copy
const copy = await loadCopy()
async function loadStories(source) {
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText.replace(/import \{ copy \} from ['"]\.\.\/i18n\/copy['"];?/, `const copy=${JSON.stringify(copy)};`)
  return (await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'))).areaStories
}
const stories = await loadStories(fs.readFileSync('src/data/areaStories.ts', 'utf8'))
const old = await loadStories(execFileSync('git', ['show', '9d2b0b0:src/data/areaStories.ts'], { encoding: 'utf8' }))
for (const [area, story] of Object.entries(stories)) check(`${area}: existing chapter/fact/summary preserved`, ['chapter', 'fact', 'summary'].every(key => JSON.stringify(story[key]) === JSON.stringify(old[area][key])))
const elenite = stories.elenite
const parts = [elenite.copyParts.lead, ...elenite.copyParts.profile, ...elenite.copyParts.todo, elenite.copyParts.forWhom, elenite.copyParts.practicalNote]
check('Elenite: no facts or count targets', elenite.facts.length === 0)
check('Elenite: every visible claim has own dated source in data', parts.length === 9 && parts.every(part => part.sources.length > 0 && part.sources.every(source => source.checkedAt === '2026-10-02' && elenite.sources.some(s => s.url === source.url))), parts)
check('Elenite: suited-to comparison is explicitly editorial', elenite.copyParts.forWhom.kind === 'editorial')
check('Elenite: all copy comes from BG/EN keys', ['bg', 'en'].every(language =>
  elenite.lead[language] === copy[language][elenite.copyParts.lead.key] &&
  elenite.profile[language] === elenite.copyParts.profile.map(part => copy[language][part.key]).join(' ') &&
  JSON.stringify(elenite.todo.map(item => item[language])) === JSON.stringify(elenite.copyParts.todo.map(part => copy[language][part.key]))))

const b = await browser()
const open = async () => { await b.evaluate("document.querySelector('#guide-trigger-area-elenite').scrollIntoView({block:'center',behavior:'instant'})"); await sleep(70); const before = await b.evaluate('({scroll:scrollY,idx:history.state.idx})'); await b.evaluate("document.querySelector('#guide-trigger-area-elenite').click()"); await b.wait("!!document.querySelector('dialog[open] .discover-area')"); return before }
const close = async () => { await b.evaluate("document.querySelector('.discover-dialog__close').click()"); await b.wait("!document.querySelector('dialog')?.open && !new URLSearchParams(location.search).has('detail')") }
async function capture() {
  const r = await b.evaluate("document.querySelector('.discover-dialog__panel').getBoundingClientRect().toJSON()")
  const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 76, captureBeyondViewport: false })
  return sharp(Buffer.from(shot.data, 'base64')).extract({ left: Math.round(r.left), top: 0, width: Math.round(r.width), height: 900 }).jpeg({ quality: 78 }).toBuffer()
}
async function sheet(language, width, top, bottom) {
  const label = 28
  const outWidth = width < 1024 ? width : 620
  const svg = row => Buffer.from(`<svg width="${outWidth}" height="${label}"><rect width="100%" height="100%" fill="#082a3c"/><text x="12" y="20" fill="white" font-size="15" font-family="Arial">Elenite / ${language} / ${width}px / ${row}</text></svg>`)
  const file = `elenite-content-${language}-${width}.jpg`
  await sharp({ create: { width: outWidth, height: 2 * (900 + label), channels: 3, background: '#faf7ef' } }).composite([
    { input: svg('top'), left: 0, top: 0 }, { input: top, left: 0, top: label },
    { input: svg('bottom'), left: 0, top: 900 + label }, { input: bottom, left: 0, top: 900 + 2 * label },
  ]).jpeg({ quality: 78 }).toFile(path.join(out, file))
  report.captures.push(file)
}
try {
  report.browser = (await b.send('Browser.getVersion')).product
  for (const language of ['bg', 'en']) for (const width of [360, 390, 768, 1440, 1920]) {
    await b.viewport(width); await b.nav('/discover?view=areas'); await b.lang(language)
    const before = await open(); await sleep(300)
    const name = `${language}/${width}`
    const actual = await b.evaluate(`(() => { const d=document.querySelector('dialog'),p=d.querySelector('.discover-dialog__panel'),sc=d.querySelector('.discover-dialog__content'),cta=d.querySelector('.discover-dialog__plan').getBoundingClientRect(); const text=s=>d.querySelector(s)?.textContent.trim(); return {
      lead:text('.discover-dialog__lead'),profile:text('.discover-area__profile'),todo:[...d.querySelectorAll('.discover-area__todo li')].map(x=>x.textContent.trim()),forWhom:text('#discover-area-for-whom + p'),practical:text('.discover-area__practical'),facts:d.querySelectorAll('.discover-area__facts').length,hasList:getComputedStyle(d.querySelector('.discover-area__todo')).listStyleType,
      countTargets:d.querySelectorAll('[data-count-to]').length, detail:new URLSearchParams(location.search).get('detail'),idx:history.state.idx,closeCount:d.querySelectorAll('button').length,focusOutline:getComputedStyle(d.querySelector('.discover-dialog__close')).outlineWidth,
      panel:p.getBoundingClientRect().toJSON(),pageOverflow:document.documentElement.scrollWidth-innerWidth,innerOverflow:sc.scrollWidth-sc.clientWidth,minimumText:Math.min(...[...d.querySelectorAll('.discover-dialog__copy :is(p,li,dt,a)')].map(x=>parseFloat(getComputedStyle(x).fontSize))),cta:{top:cta.top,bottom:cta.bottom,height:cta.height},practicalLast:d.querySelector('.discover-area').lastElementChild.classList.contains('discover-area__practical')
    } })()`)
    check(`${name}: all localized content`, actual.lead === elenite.lead[language] && actual.profile === elenite.profile[language] && JSON.stringify(actual.todo) === JSON.stringify(elenite.todo.map(x => x[language])) && actual.forWhom === elenite.forWhom[language] && actual.practical === `${copy[language]['discover.areaPractical']}: ${elenite.practicalNote[language]}`, actual)
    check(`${name}: zero-fact layout, two real list items, one last practical note`, actual.facts === 0 && actual.countTargets === 0 && actual.todo.length === 2 && actual.hasList === 'disc' && actual.practicalLast, actual)
    check(`${name}: no unsupported numbers, distance, quiet or recovery claim`, !/1985|\b\d+\s*(km|км)|quiet|calm|тих|спокой|recovery|възстанов|най-източната точка/i.test([actual.lead, actual.profile, actual.todo.join(' '), actual.forWhom, actual.practical].join(' ')), actual)
    check(`${name}: URL/history, pinned action and one close`, actual.detail === 'area-elenite' && actual.idx === before.idx + 1 && actual.closeCount === 1 && actual.cta.height >= 44 && actual.cta.top >= 0 && actual.cta.bottom <= 900)
    check(`${name}: no overflow, readable text, drawer geometry`, actual.pageOverflow <= 1 && actual.innerOverflow <= 1 && actual.minimumText >= 12 && Math.abs(actual.panel.width - (width < 1024 ? width : 620)) < 1)
    if ([390, 1440].includes(width)) {
      const top = await capture()
      await b.evaluate("document.querySelector('.discover-dialog__content').scrollTo({top:9999,behavior:'instant'})"); await sleep(100)
      const bottom = await capture()
      await sheet(language, width, top, bottom)
    }
    await b.evaluate("document.querySelector('.discover-dialog__plan').focus()"); await b.key('Tab')
    check(`${name}: keyboard focus wraps visibly to close`, await b.evaluate("document.activeElement.classList.contains('discover-dialog__close') && parseFloat(getComputedStyle(document.activeElement).outlineWidth)>=3"))
    await b.key('Escape'); await b.wait("!document.querySelector('dialog')?.open")
    check(`${name}: Escape restores card focus, scroll and history`, await b.evaluate(`document.activeElement.id==='guide-trigger-area-elenite' && Math.abs(scrollY-${before.scroll})<2 && history.state.idx===${before.idx} && !new URLSearchParams(location.search).has('detail')`))
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await open(); await sleep(100)
    check(`${name}: reduced motion has static no-fact content`, await b.evaluate("!document.querySelector('.discover-area__facts') && ['none','matrix(1, 0, 0, 1, 0, 0)'].includes(getComputedStyle(document.querySelector('.discover-dialog__panel')).transform)"))
    await close(); await b.send('Emulation.setEmulatedMedia', { features: [] })
    console.log('Completed', name)
  }
  for (const language of ['bg', 'en']) for (const width of [390, 1440]) {
    await b.viewport(width); await b.nav('/discover?view=areas&detail=area-elenite'); await b.lang(language); await b.wait("!!document.querySelector('dialog[open]')")
    const directIdx = await b.evaluate('history.state.idx'); await close()
    check(`${language}/${width}: direct detail close replaces URL`, await b.evaluate(`history.state.idx===${directIdx}`))
    await open(); await b.send('Page.reload'); await b.wait("!!document.querySelector('dialog[open]')")
    await b.evaluate('history.back()'); await b.wait("!document.querySelector('dialog')?.open")
    check(`${language}/${width}: refreshed session detail Back closes`, await b.evaluate("!new URLSearchParams(location.search).has('detail')"))
    await b.evaluate('history.forward()'); await b.wait("!!document.querySelector('dialog[open]')")
    check(`${language}/${width}: Forward reopens detail`, await b.evaluate("new URLSearchParams(location.search).get('detail')==='area-elenite'"))
    await close()
  }
  for (const language of ['bg', 'en']) for (const width of [390, 1440]) {
    await b.viewport(width); await b.nav('/discover?view=areas'); await b.lang(language)
    for (const area of ['sunny-beach', 'nessebar', 'sveti-vlas']) {
      await b.evaluate(`document.querySelector('#guide-trigger-area-${area}').click()`)
      await b.wait("!!document.querySelector('dialog[open] .discover-area')")
      const rendered = await b.evaluate("(() => {const d=document.querySelector('dialog');return {lead:d.querySelector('.discover-dialog__lead')?.textContent.trim(),profile:d.querySelector('.discover-area__profile')?.textContent.trim(),todo:[...d.querySelectorAll('.discover-area__todo li')].map(x=>x.textContent.trim()),facts:d.querySelectorAll('[data-fact]').length}})()")
      const prior = old[area]
      check(`${language}/${width}/${area}: prior area detail content still renders`, rendered.lead === prior.lead[language] && rendered.profile === prior.profile[language] && JSON.stringify(rendered.todo) === JSON.stringify(prior.todo.map(x => x[language])) && rendered.facts === prior.facts.length, rendered)
      await close()
    }
  }
} catch (error) { check('harness completion', false, String(error.stack ?? error)) }
finally {
  b.close()
  report.passed = report.checks.filter(x => x.pass).length
  report.failed = report.checks.length - report.passed
  fs.writeFileSync(path.join(out, 'elenite-content-verification.json'), JSON.stringify(report, null, 2) + '\n')
}
console.log(`${report.passed}/${report.checks.length} passed`)
if (report.failed) process.exitCode = 1
