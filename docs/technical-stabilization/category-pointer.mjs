// Focused real-pointer regression check. Run against the existing production preview:
// node docs/technical-stabilization/category-pointer.mjs before|after
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { browser, sleep } from '../creative-pass/browser.mjs'

const phase = process.argv[2] === 'after' ? 'after' : 'before'
const output = path.join(path.dirname(fileURLToPath(import.meta.url)), `category-pointer-${phase}.json`)
const report = { phase, date: new Date().toISOString(), cases: [], flows: [] }
const b = await browser()
const views = ['areas', 'beaches', 'places', 'night']
const expectedCounts = { areas: 4, beaches: 6, places: 7, night: 4 } // Current discoverEntries, checked separately via the project loader.
const pointer = async (x, y) => {
  await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 })
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 })
}
const state = () => b.evaluate(`(()=>({url:location.pathname+location.search,selected:document.querySelector('.discover-view[aria-current]')?.dataset.view??null,dialog:document.querySelector('.discover-dialog[open]')?.querySelector('#discover-dialog-title')?.textContent??null,results:[...document.querySelectorAll('.discover-result')].map(e=>e.querySelector('.discover-result__trigger')?.id)}))()`)
const hit = (view, location) => b.evaluate(`(()=>{
  const link=document.querySelector('.discover-view[data-view="${view}"]');link.scrollIntoView({behavior:'instant',block:'center'});
  const rect=link.getBoundingClientRect(),x=rect.left+rect.width*${location},y=rect.top+rect.height/2;
  const describe=e=>e?{tag:e.tagName,id:e.id,classes:typeof e.className==='string'?e.className:'',parent:e.parentElement?.className??''}:null;
  const target=document.elementFromPoint(x,y),stack=document.elementsFromPoint(x,y).slice(0,6).map(describe);
  const elenite=document.querySelector('#guide-trigger-area-elenite');
  return {x,y,intended:describe(link),target:describe(target),stack,elenite:elenite?{trigger:elenite.getBoundingClientRect().toJSON(),card:elenite.closest('.discover-result')?.getBoundingClientRect().toJSON(),after:{position:getComputedStyle(elenite,'::after').position,inset:getComputedStyle(elenite,'::after').inset,pointerEvents:getComputedStyle(elenite,'::after').pointerEvents}}:null}
})()`)

try {
  for (const language of ['bg', 'en']) for (const width of [1440, 390]) {
    await b.viewport(width, 900)
    await b.nav('/discover?view=areas')
    await b.lang(language)
    for (const view of views) {
      for (const edge of [0.1, 0.5, 0.9]) {
        const before = await state()
        const point = await hit(view, edge)
        await pointer(point.x, point.y)
        await sleep(250)
        const after = await state()
        report.cases.push({ language, width, view, edge, point, before, after, pass: after.selected === view && after.dialog === null && after.results.length === expectedCounts[view] && new URLSearchParams(after.url.split('?')[1]).get('detail') === null })
        if (after.dialog) {
          await b.key('Escape')
          await sleep(250)
        }
      }
    }
    await b.nav('/discover?view=areas')
    await b.evaluate(`document.querySelector('#guide-trigger-area-elenite').scrollIntoView({behavior:'instant',block:'center'})`)
    await sleep(100)
    const returnPoint = await hit('beaches', 0.5)
    const before = await state()
    await pointer(returnPoint.x, returnPoint.y)
    await sleep(250)
    const after = await state()
    report.cases.push({ language, width, view: 'beaches', edge: 'after-elenite-scroll', point: returnPoint, before, after, pass: after.selected === 'beaches' && after.dialog === null })

    if (phase === 'after') {
      for (const id of ['area-sunny-beach', 'area-nessebar', 'area-sveti-vlas', 'area-elenite']) {
        await b.nav('/discover?view=areas')
        await b.lang(language)
        const card = await b.evaluate(`(()=>{const e=document.querySelector('#guide-trigger-${id}').closest('.discover-result');e.scrollIntoView({behavior:'instant',block:'center'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,at=document.elementFromPoint(x,y);return {x,y,target:at?.id,card:r.toJSON()}})()`)
        await pointer(card.x, card.y)
        await sleep(80)
        const opened = await state()
        report.flows.push({ language, width, kind: 'area card pointer', id, card, opened, pass: opened.url.includes('detail=' + id) && !!opened.dialog })
        await b.key('Escape')
        await b.wait(`!document.querySelector('.discover-dialog[open]')`, 3000)
        const closed = await state()
        const layers = await b.evaluate(`document.querySelectorAll('.discover-dialog__flight,.discover-dialog__compact-flight').length`)
        report.flows.push({ language, width, kind: 'Escape and cleanup', id, closed, layers, pass: !closed.url.includes('detail=') && !closed.dialog && layers === 0 })
        if (id === 'area-elenite') {
          // POP scroll restoration can run just after the dialog closes. Let it settle before
          // deliberately returning to the category row, as a visitor would.
          await sleep(450)
          await b.evaluate(`(window.__pointerLog=[],['pointerdown','click'].forEach(type=>document.addEventListener(type,event=>window.__pointerLog.push({type,target:event.target.id||event.target.className,url:location.pathname+location.search,scrollY}),{capture:true,once:true})))`)
          const next = await hit('night', .5)
          await pointer(next.x, next.y)
          await sleep(100)
          const switched = await state()
          const pointerLog = await b.evaluate(`window.__pointerLog`)
          report.flows.push({ language, width, kind: 'category after Elenite close', next, pointerLog, switched, pass: switched.selected === 'night' && switched.results.length === expectedCounts.night && !switched.dialog })
        }
      }

      await b.nav('/discover?view=areas')
      await b.lang(language)
      for (const view of ['beaches', 'places', 'night']) {
        const point = await hit(view, .5)
        await pointer(point.x, point.y)
      }
      await sleep(120)
      const rapid = await state()
      report.flows.push({ language, width, kind: 'rapid categories', rapid, pass: rapid.selected === 'night' && rapid.results.length === expectedCounts.night && !rapid.dialog })
      await b.evaluate(`history.back()`)
      await b.wait(`document.querySelector('.discover-view[aria-current]')?.dataset.view==='places'`, 3000)
      const back = await state()
      await b.evaluate(`history.forward()`)
      await b.wait(`document.querySelector('.discover-view[aria-current]')?.dataset.view==='night'`, 3000)
      const forward = await state()
      report.flows.push({ language, width, kind: 'Back/Forward', back, forward, pass: back.selected === 'places' && forward.selected === 'night' && !back.dialog && !forward.dialog })

      await b.nav('/discover?view=areas')
      await b.lang(language)
      await b.evaluate(`document.querySelector('.discover-view[data-view="beaches"]').focus()`)
      await b.key('Enter')
      await b.wait(`document.querySelector('.discover-view[aria-current]')?.dataset.view==='beaches'`, 3000)
      const keyboard = await state()
      report.flows.push({ language, width, kind: 'keyboard Enter', keyboard, pass: keyboard.selected === 'beaches' && keyboard.results.length === expectedCounts.beaches && !keyboard.dialog })
    }
  }
} finally {
  b.close()
  fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n')
}
const failures = [...report.cases, ...report.flows].filter(c => !c.pass)
console.log(JSON.stringify({ cases: report.cases.length, flows: report.flows.length, failures: failures.length, sample: failures.slice(0, 3).map(c => ({ language: c.language, width: c.width, view: c.view, kind: c.kind, edge: c.edge, point: c.point, before: c.before, after: c.after, opened: c.opened, card: c.card })) }))
if (failures.length) process.exitCode = 1
