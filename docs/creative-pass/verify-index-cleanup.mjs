import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const b = await browser()
const checks = []
const check = (name, pass, evidence) => { checks.push({ name, pass: !!pass, evidence }); if (!pass) console.error('FAIL', name, JSON.stringify(evidence)) }
const click = selector => b.evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`)
const settled = () => sleep(650)
const numbers = () => b.evaluate(`(()=>{
  const leaves=[...document.querySelectorAll('main *')].filter(e=>!e.children.length&&!e.closest('.guide-route-list')&&!['SCRIPT','STYLE'].includes(e.tagName));
  const labels=leaves.filter(e=>/^0[1-9](?:\\s*\\/\\s*0[1-9])?$/.test(e.textContent.trim())).map(e=>({tag:e.tagName,text:e.textContent}));
  const fractions=/0[1-9]\\s*\\/\\s*0[1-9]/.test(document.querySelector('main').innerText);
  const pseudo=[...document.querySelectorAll('main *')].flatMap(e=>['::before','::after'].map(p=>getComputedStyle(e,p).content)).filter(t=>/^['"]?0[1-9](?:\\s*\\/\\s*0[1-9])?['"]?$/.test(t));
  return {labels,fractions,pseudo,width:innerWidth,scrollWidth:document.documentElement.scrollWidth};
})()`)
const capture = async name => {
  if (process.argv.includes('--no-captures')) return
  const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 70 })
  fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(shot.data, 'base64'))
}
const showSection = async selector => {
  await b.evaluate(`scrollTo({top:scrollY+document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect().top-document.querySelector('.coast-nav').getBoundingClientRect().height-20,behavior:'instant'})`)
  await sleep(500)
}
// Refresh the same eight filenames with the heading below the fixed navigation;
// do not regenerate the functional report or create intermediate captures.
if (process.argv.includes('--captures-only')) {
  try {
    for (const [language, width, rhythm] of [['bg',390,null],['en',1440,null],['bg',360,'old-town'],['bg',768,'old-town'],['en',390,'old-town'],['en',1440,'old-town'],['en',768,'beach'],['bg',1440,'night']]) {
      await b.viewport(width); await b.nav(rhythm ? '/plan?rhythm=' + rhythm : '/'); await b.lang(language)
      await showSection(rhythm ? '.guide-venues' : '.coast-chapters__chapter')
      await capture(rhythm ? `index-cleanup-plan-${rhythm}-${language}-${width}` : `index-cleanup-home-${language}-${width}`)
    }
  } finally { b.close() }
  process.exit(0)
}
try {
  const version = await b.send('Browser.getVersion')
  check('Chrome version', true, version.product)
  for (const language of ['bg', 'en']) for (const width of [360, 390, 768, 1440]) {
    const name = `${language}/${width}`
    await b.viewport(width); await b.nav('/'); await b.lang(language)
    const chapters = await b.evaluate("[...document.querySelectorAll('.coast-chapters__chapter')].map(e=>({title:e.querySelector('h3').textContent,body:e.querySelector('p').textContent,fact:e.querySelector('.coast-chapters__fact')?.textContent,href:e.querySelector('a').getAttribute('href')}))")
    check(name + ' four chapter titles and links retained', chapters.length === 4 && chapters.every(c => c.title && c.href.startsWith('/discover?view=areas&area=')), chapters)
    check(name + ' homepage sand length updated', chapters[0].body.toLowerCase().includes(language === 'bg' ? 'над 6 км' : 'over 6 km') && chapters[0].fact.includes(language === 'bg' ? 'над 6 км' : 'over 6 km'), chapters[0])
    const homeNumbers = await numbers()
    check(name + ' homepage no decorative numbers or overflow', !homeNumbers.labels.length && !homeNumbers.fractions && !homeNumbers.pseudo.length && homeNumbers.scrollWidth <= homeNumbers.width, homeNumbers)
    for (let i = 0; i < 4; i++) {
      await b.evaluate(`document.querySelectorAll('.rhythm-picker__choice')[${i}].click()`)
      const picker = await b.evaluate("({pressed:[...document.querySelectorAll('.rhythm-picker__choice')].map(e=>e.getAttribute('aria-pressed')),marks:document.querySelectorAll('.rhythm-picker__choice-mark .coast-mark').length,selected:document.querySelector('.rhythm-picker').dataset.rhythm})")
      check(name + ' homepage picker ' + i, picker.pressed.filter(p => p === 'true').length === 1 && picker.pressed[i] === 'true' && picker.marks === 4, picker)
    }
    await b.evaluate("document.querySelector('.rhythm-picker__choice').focus()")
    await b.key('ArrowRight', 'ArrowRight', 39)
    check(name + ' homepage picker keyboard retained', await b.evaluate("document.querySelector('.rhythm-picker').dataset.rhythm==='old-town'&&document.activeElement===document.querySelectorAll('.rhythm-picker__choice')[1]"))
    if ((language === 'bg' && width === 390) || (language === 'en' && width === 1440)) {
      await showSection('.coast-chapters__chapter')
      await capture(`index-cleanup-home-${language}-${width}`)
    }

    await b.nav('/discover?view=areas&area=sunny-beach'); await b.lang(language)
    await click('#guide-trigger-area-sunny-beach'); await b.wait("document.querySelector('dialog')?.open"); await sleep(260)
    const detail = await b.evaluate("document.querySelector('.discover-dialog__copy').textContent.toLowerCase()")
    const sandFigure = language === 'bg' ? 'над 6 км' : 'over 6 km'
    check(name + ' Discover profile and fact updated', detail.split(sandFigure).length - 1 === 2 && !/8\s*(км|km)/.test(detail), detail)
    await b.key('Escape'); await b.wait("!document.querySelector('dialog')?.open")

    await b.nav('/discover?view=beaches'); await b.lang(language)
    await b.evaluate("document.querySelector('#guide-trigger-beach-nessebar').scrollIntoView({block:'center',behavior:'instant'})")
    const before = await b.evaluate('scrollY')
    await click('#guide-trigger-beach-nessebar'); await b.wait("document.querySelector('dialog')?.open"); await sleep(260)
    await click('.discover-dialog__plan'); await b.wait("document.querySelector('[data-page-path=\"/plan\"]')&&!document.querySelector('dialog')"); await settled()
    check(name + ' contextual backlink retained', await b.evaluate(`document.querySelector('.plan-back__link').getAttribute('href')==='/discover?view=beaches'&&document.querySelector('.plan-back__link').textContent.trim()===${JSON.stringify(language === 'bg' ? 'Назад към Плажове' : 'Back to Beaches')}`))
    const idx = await b.evaluate('history.state.idx')
    for (const [rhythm, count] of [['beach', 2], ['old-town', 1], ['sunset', 2], ['night', 2]]) {
      await click(`#plan-rhythm-${rhythm}`); await settled()
      const state = await b.evaluate(`(()=>{
        const tabs=[...document.querySelectorAll('[role="tab"]')], list=document.querySelector('.guide-venues__list'), rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,width:r.width,height:r.height,bottom:r.bottom}};
        return {url:location.search,idx:history.state.idx,from:history.state.usr.from,tabs:tabs.map(t=>({text:t.textContent.trim(),selected:t.getAttribute('aria-selected'),index:t.tabIndex,control:t.getAttribute('aria-controls')})),panel:document.querySelector('#routes').getAttribute('role'),label:document.querySelector('#routes').getAttribute('aria-labelledby'),count:list.children.length,listTag:list.tagName,list:rect(list),items:[...list.children].map(e=>({tag:e.tagName,rect:rect(e),identity:rect(e.querySelector('.guide-venues__identity')),description:rect(e.querySelector('.guide-venues__description')),maps:rect(e.querySelector('.guide-venues__maps')),name:e.querySelector('h3').textContent})),stops:[...document.querySelectorAll('.guide-route-list li > span')].map(e=>e.textContent),maps:[...list.querySelectorAll('a')].map(e=>({href:e.href,kind:e.dataset.mapsKind,label:e.getAttribute('aria-label')}))};
      })()`)
      check(name + ' ' + rhythm + ' URL/history/context', state.url === '?rhythm=' + rhythm && state.idx === idx && state.from === '/discover?view=beaches', state)
      check(name + ' ' + rhythm + ' tab semantics', state.tabs.length === 4 && state.tabs.filter(t => t.selected === 'true').length === 1 && state.tabs.filter(t => t.index === 0).length === 1 && state.tabs.every(t => t.control === 'routes') && state.panel === 'tabpanel' && state.label === 'plan-rhythm-' + rhythm, state.tabs)
      check(name + ' ' + rhythm + ' venue counts/list/maps', state.count === count && state.listTag === 'UL' && state.items.every(t => t.tag === 'LI') && state.maps.every(m => m.kind === 'search' && m.href.startsWith('https://www.google.com/maps/search/?api=1&query=') && m.label), state)
      check(name + ' ' + rhythm + ' ordered itinerary numbering retained', state.stops.length > 0 && state.stops.every((s, i) => s === String(i + 1).padStart(2, '0')), state.stops)
      if (count === 1) {
        const item = state.items[0]
        const row = width < 768 ? item.description.top >= item.identity.bottom && item.maps.top >= item.description.bottom : item.identity.right <= item.description.left && item.description.right <= item.maps.left
        check(name + ' single full-width identity/description/action layout', Math.abs(item.rect.width - state.list.width) < 1 && row && item.maps.height >= 44 && item.name === 'Sale Marino', item)
      } else if (width >= 768) check(name + ' ' + rhythm + ' two balanced columns', Math.abs(state.items[0].rect.width - state.items[1].rect.width) < 1 && Math.abs(state.items[0].rect.top - state.items[1].rect.top) < 1, state.items)
      const labels = await numbers()
      check(name + ' ' + rhythm + ' no decorative labels or overflow', !labels.labels.length && !labels.fractions && !labels.pseudo.length && labels.scrollWidth <= labels.width, labels)
      const shot = rhythm === 'old-town' && ((language === 'bg' && [360, 768].includes(width)) || (language === 'en' && [390, 1440].includes(width)))
        || rhythm === 'beach' && language === 'en' && width === 768 || rhythm === 'night' && language === 'bg' && width === 1440
      if (shot) {
        await showSection('.guide-venues')
        await capture(`index-cleanup-plan-${rhythm}-${language}-${width}`)
      }
    }
    await b.evaluate("document.querySelector('#plan-rhythm-night').focus()")
    await b.key('Home', 'Home', 36); await settled()
    check(name + ' tab Home selects first with focus', await b.evaluate("new URLSearchParams(location.search).get('rhythm')==='beach'&&document.activeElement.id==='plan-rhythm-beach'"))
    await b.key('ArrowRight', 'ArrowRight', 39); await settled()
    check(name + ' tab ArrowRight selects next with focus', await b.evaluate("new URLSearchParams(location.search).get('rhythm')==='old-town'&&document.activeElement.id==='plan-rhythm-old-town'"))
    await b.key('End', 'End', 35); await settled()
    check(name + ' tab End selects last with focus', await b.evaluate("new URLSearchParams(location.search).get('rhythm')==='night'&&document.activeElement.id==='plan-rhythm-night'&&history.state.usr.from==='/discover?view=beaches'"))
    await b.send('Page.reload'); await b.wait("!!document.querySelector('.plan-back__link')"); await settled()
    check(name + ' refresh preserves selected tab/back state', await b.evaluate("document.querySelector('#plan-rhythm-night').getAttribute('aria-selected')==='true'&&history.state.usr.from==='/discover?view=beaches'"))
    await click('.plan-back__link'); await b.wait("document.querySelectorAll('.discover-result').length===6&&!document.querySelector('[data-page-path=\"/plan\"]')"); await settled()
    const returned = await b.evaluate("({scroll:scrollY,focus:document.activeElement.id,dialog:document.querySelector('dialog').open,url:location.pathname+location.search})")
    check(name + ' back link restores scroll/card/closed dialog', Math.abs(returned.scroll - before) < 2 && returned.focus === 'guide-trigger-beach-nessebar' && !returned.dialog && returned.url === '/discover?view=beaches', { before, returned })
    const discoverNumbers = await numbers()
    check(name + ' returned Discover no decorative labels or overflow', !discoverNumbers.labels.length && !discoverNumbers.fractions && !discoverNumbers.pseudo.length && discoverNumbers.scrollWidth <= discoverNumbers.width, discoverNumbers)

    // Counts3/4 are CSS fixtures cloned from existing venue DOM, not new site records.
    await b.nav('/plan?rhythm=beach'); await b.lang(language)
    for (const count of [3, 4]) {
      const fixture = await b.evaluate(`(()=>{const l=document.querySelector('.guide-venues__list');while(l.children.length<${count})l.append(l.children[0].cloneNode(true));l.dataset.count='${count}';const r=l.getBoundingClientRect();return {list:{left:r.left,right:r.right},items:[...l.children].map(e=>{const a=e.getBoundingClientRect();return {left:a.left,right:a.right,top:a.top,width:a.width}}),width:innerWidth,scrollWidth:document.documentElement.scrollWidth}})()`)
      const groups = Object.groupBy(fixture.items, i => Math.round(i.top))
      const filled = Object.values(groups).every(row => Math.abs(row[0].left - fixture.list.left) < 1 && Math.abs(row.at(-1).right - fixture.list.right) < 1)
      check(name + ' CSS fixture count ' + count + ' no empty slots/overflow', fixture.items.length === count && filled && fixture.scrollWidth <= fixture.width, fixture)
    }
    await b.nav('/plan')
    check(name + ' direct Plan fallback retained', await b.evaluate("document.querySelector('.plan-back__link').getAttribute('href')==='/discover'"))
    console.log('Completed', name)
  }
} catch (error) { check('harness completion', false, String(error.stack || error)) }
finally {
  const report = { checkedAt: new Date().toISOString(), settings: 'Chrome CDP / production preview :4173 / height900 / DPR1 / mobile below768 / no throttling', checks, passed: checks.filter(c => c.pass).length, failed: checks.filter(c => !c.pass).length, unmeasured: ['screen reader speech', 'physical touch devices', '200% browser zoom', 'non-Chrome engines', 'deployed host', 'Lighthouse or field CWV'] }
  fs.writeFileSync(path.join(out, 'index-cleanup-verification.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(`${report.passed}/${checks.length} passed`); b.close(); if (report.failed) process.exitCode = 1
}
