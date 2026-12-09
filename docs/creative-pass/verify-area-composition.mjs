import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const report = { checkedAt: new Date().toISOString(), settings: { url: 'http://127.0.0.1:4173', DPR: 1, throttling: 'none', height: 900 }, checks: [] }
const check = (name, pass, actual) => {
  report.checks.push({ name, pass: Boolean(pass), actual })
  if (!pass) console.error('FAIL', name, JSON.stringify(actual))
}
const b = await browser()
const areas = ['sunny-beach', 'nessebar', 'sveti-vlas', 'elenite']
const open = async area => {
  await b.evaluate(`document.querySelector('#guide-trigger-area-${area}').click()`)
  await b.wait("!!document.querySelector('dialog[open] .discover-area')")
  await sleep(250)
}
const close = async () => {
  await b.evaluate("document.querySelector('.discover-dialog__close').click()")
  await b.wait("!document.querySelector('dialog')?.open && !new URLSearchParams(location.search).has('detail')")
}
const measure = () => b.evaluate(`(() => {
  const d = document.querySelector('dialog'), p = d.querySelector('.discover-dialog__panel'),
    c = d.querySelector('.discover-dialog__content'), r = d.querySelector('.discover-dialog__copy'),
    m = d.querySelector('.discover-dialog__media'), a = d.querySelector('.discover-dialog__plan'),
    x = d.querySelector('.discover-dialog__close');
  const box = element => element.getBoundingClientRect().toJSON();
  return { presentation:d.dataset.presentation, panel:box(p), content:box(c), reading:box(r), photo:box(m),
    close:box(x), action:box(a), copyScrollHeight:r.scrollHeight, copyClientHeight:r.clientHeight,
    contentScrollHeight:c.scrollHeight, contentClientHeight:c.clientHeight,
    copyOverflow:r.scrollWidth-r.clientWidth, contentOverflow:c.scrollWidth-c.clientWidth,
    pageOverflow:document.documentElement.scrollWidth-innerWidth,
    title:d.querySelector('h2')?.textContent.trim(), lead:d.querySelector('.discover-dialog__lead')?.textContent.trim(),
    factCount:d.querySelectorAll('.discover-area__facts > div').length, stripCount:d.querySelectorAll('.discover-area__facts').length,
    imageAlt:d.querySelector('.discover-dialog__media img')?.alt,
    textMinimum:Math.min(...[...d.querySelectorAll('.discover-dialog__copy :is(p,li,dt,a)')].map(e=>parseFloat(getComputedStyle(e).fontSize))),
    buttonCount:d.querySelectorAll('button').length, focused:document.activeElement===x,
    grid:getComputedStyle(c).display,
  }
})()`)
const mouse = (type, x, y) => b.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 })
const pointer = async (x, y) => { await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y) }

try {
  report.browser = (await b.send('Browser.getVersion')).product
  for (const language of ['bg', 'en']) for (const width of [390, 1440]) {
    await b.viewport(width)
    await b.nav('/discover?view=areas')
    await b.lang(language)
    for (const area of areas) {
      const before = await b.evaluate('({scroll:scrollY,idx:history.state.idx})')
      await open(area)
      const value = await measure()
      const label = `${language}/${width}/${area}`
      check(`${label}: content, modal controls and viewport fit`, value.presentation === 'drawer' && !!value.title && !!value.lead && !!value.imageAlt && value.focused && value.buttonCount === 1 && value.textMinimum >= 12 && value.panel.left >= 0 && value.panel.right <= width && value.panel.top >= 0 && value.panel.bottom <= 900 && value.close.top >= 0 && value.close.bottom <= 900 && value.action.top >= 0 && value.action.bottom <= 900 && value.pageOverflow <= 1 && value.copyOverflow <= 1 && value.contentOverflow <= 1, value)
      check(`${label}: facts only when recorded`, area === 'elenite' ? value.factCount === 0 && value.stripCount === 0 : value.factCount === 3 && value.stripCount === 1, { facts: value.factCount, strip: value.stripCount })
      if (width === 1440) {
        check(`${label}: centered 42/58 columns`, value.grid === 'grid' && value.panel.width >= 1100 && Math.abs((value.photo.width / value.content.width) - .42) < .025 && value.reading.left >= value.photo.right - 1 && value.panel.left >= 24 && width - value.panel.right >= 24, value)
        const photoBefore = value.photo
        await b.evaluate("document.querySelector('.discover-dialog__copy').scrollTo({top:9999,behavior:'instant'})")
        const scrolled = await b.evaluate("({scroll:document.querySelector('.discover-dialog__copy').scrollTop,photo:document.querySelector('.discover-dialog__media').getBoundingClientRect().toJSON(),bar:document.querySelector('.discover-dialog__bar').getBoundingClientRect().toJSON(),action:document.querySelector('.discover-dialog__plan').getBoundingClientRect().toJSON()})")
        check(`${label}: reading scroll keeps photo, close and Plan visible`, (value.copyScrollHeight <= value.copyClientHeight + 1 || scrolled.scroll > 0) && Math.abs(scrolled.photo.top-photoBefore.top)<1 && Math.abs(scrolled.photo.bottom-photoBefore.bottom)<1 && scrolled.bar.top>=0 && scrolled.action.bottom<=900, scrolled)
      } else {
        check(`${label}: full-screen stacked with bounded photo`, value.grid !== 'grid' && value.panel.width === width && value.photo.top >= value.content.top && value.reading.top >= value.photo.bottom - 1 && value.photo.height <= 280 && value.action.bottom <= 900, value)
      }
      await b.key('Escape')
      await b.wait("!document.querySelector('dialog')?.open && !new URLSearchParams(location.search).has('detail')")
      const returned = await b.evaluate(`({focus:document.activeElement.id,scroll:scrollY,idx:history.state.idx})`)
      check(`${label}: Escape and focus/scroll/history return`, returned.focus === `guide-trigger-area-${area}` && Math.abs(returned.scroll-before.scroll)<2 && returned.idx===before.idx, returned)
    }
  }

  for (const [width, height] of [[768, 900], [1440, 600]]) {
    await b.viewport(width, height)
    await b.nav('/discover?view=areas')
    await open('nessebar')
    const value = await measure()
    check(`${width}x${height}: readable stacked fallback`, value.grid !== 'grid' && value.panel.left>=0 && value.panel.right<=width && value.panel.top>=0 && value.panel.bottom<=height && value.photo.height<=220 && value.reading.top>=value.photo.bottom-1 && value.action.bottom<=height && value.pageOverflow<=1, value)
    await close()
  }

  await b.viewport(1024, 900)
  await b.nav('/discover?view=areas')
  await open('nessebar')
  const narrow = await b.evaluate("(() => { const d=document.querySelector('dialog'),c=d.querySelector('.discover-dialog__copy'),values=[...d.querySelectorAll('.discover-area__facts dd')].map(e=>({box:e.getBoundingClientRect().toJSON(),text:e.querySelector('[aria-hidden]')?.getBoundingClientRect().toJSON()}));return {copyOverflow:c.scrollWidth-c.clientWidth,values,viewportOverflow:document.documentElement.scrollWidth-innerWidth} })()")
  check('1024 desktop: fact values fit own columns', narrow.copyOverflow<=1 && narrow.viewportOverflow<=1 && narrow.values.every((value,index)=>value.text.right<=value.box.right+1 && (index===narrow.values.length-1 || value.text.right<=narrow.values[index+1].box.left+1)), narrow)
  await close()

  await b.viewport(1440)
  await b.nav('/discover?view=areas')
  const openedAt = await b.evaluate("(() => { document.querySelector('#guide-trigger-area-nessebar').click(); return performance.now() })()")
  await b.wait("!!document.querySelector('dialog[open] .discover-area')")
  const openingOutside = await b.evaluate("(() => {const p=document.querySelector('.discover-dialog__panel').getBoundingClientRect();return {x:Math.round(p.left/2),y:Math.round(p.top+p.height/2)}})()")
  const openingElapsed = await b.evaluate(`performance.now()-${openedAt}`)
  if (openingElapsed < 150) {
    await pointer(openingOutside.x, openingOutside.y)
    check('opening click guard ignores immediate backdrop press', await b.evaluate("document.querySelector('dialog').open"), { elapsedMs: openingElapsed })
  } else report.unmeasured = [...(report.unmeasured ?? []), `opening guard pointer timing: setup took ${openingElapsed.toFixed(0)} ms`]
  await sleep(250)
  const point = await b.evaluate("(() => { const p=document.querySelector('.discover-dialog__panel').getBoundingClientRect(), r=document.querySelector('.discover-dialog__copy p').getBoundingClientRect(), m=document.querySelector('.discover-dialog__media').getBoundingClientRect(); return { outside:{x:Math.round(p.left/2),y:Math.round(p.top+p.height/2)}, text:{x:Math.round(r.left+20),y:Math.round(r.top+10)}, photo:{x:Math.round(m.left+m.width/2),y:Math.round(m.top+m.height/2)} } })()")
  await pointer(point.photo.x, point.photo.y)
  check('desktop: photo click does not close', await b.evaluate("document.querySelector('dialog').open"))
  const scrollEdge = await b.evaluate("(() => {const r=document.querySelector('.discover-dialog__copy').getBoundingClientRect();return {x:Math.floor(r.right-2),y:Math.round(r.top+Math.min(100,r.height/2))}})()")
  await pointer(scrollEdge.x, scrollEdge.y)
  check('desktop: reading scrollbar edge does not close', await b.evaluate("document.querySelector('dialog').open"))
  await b.evaluate("document.querySelector('.discover-dialog__plan').focus()")
  await b.key('Tab')
  check('desktop: keyboard Tab wraps to visible close', await b.evaluate("document.activeElement.classList.contains('discover-dialog__close') && parseFloat(getComputedStyle(document.activeElement).outlineWidth)>=3"))
  await b.key('Tab', 'Tab', 9)
  check('desktop: keyboard moves into dialog links', await b.evaluate("document.querySelector('dialog').contains(document.activeElement)"))
  await mouse('mousePressed', point.text.x, point.text.y)
  await mouse('mouseMoved', point.outside.x, point.outside.y)
  await mouse('mouseReleased', point.outside.x, point.outside.y)
  check('desktop: drag from text to backdrop does not close', await b.evaluate("document.querySelector('dialog').open"))
  await pointer(point.outside.x, point.outside.y)
  await b.wait("!document.querySelector('dialog')?.open")
  check('desktop: full backdrop press/release closes', await b.evaluate("!new URLSearchParams(location.search).has('detail')"))

  await b.viewport(390)
  await b.nav('/discover?view=areas')
  await open('sunny-beach')
  const mobileClose = await b.evaluate("(() => {const d=document.querySelector('dialog'),x=d.querySelector('.discover-dialog__close'),desktop=d.querySelector('.discover-dialog__desktop-close');return {back:getComputedStyle(d.querySelector('.discover-dialog__return')).display,desktop:getComputedStyle(desktop).display,height:x.getBoundingClientRect().height}})()")
  await pointer(2, 450)
  check('mobile: one back control and no artificial outside close', mobileClose.back!=='none' && mobileClose.desktop==='none' && mobileClose.height>=44 && await b.evaluate("document.querySelector('dialog').open"), mobileClose)
  await close()
  check('mobile: back control restores originating card focus', await b.evaluate("document.activeElement.id==='guide-trigger-area-sunny-beach'"))
  await b.viewport(1440)

  for (const [view, id] of [['beaches','beach-central'], ['places','place-pier'], ['night','night-clubs']]) {
    await b.nav(`/discover?view=${view}`)
    await b.evaluate(`document.querySelector('#guide-trigger-${id}').click()`)
    await b.wait("!!document.querySelector('dialog[open]')")
    const value = await measure()
    check(`${view}: compact dialog unchanged`, value.presentation === 'compact' && value.panel.width <= 620 && value.panel.left>0 && value.panel.right<1440 && value.grid !== 'grid', value)
    await close()
  }

  await b.nav('/discover?view=areas&detail=area-elenite')
  await b.wait("!!document.querySelector('dialog[open]')")
  const direct = await b.evaluate('history.state.idx')
  await close()
  check('direct URL: close replaces detail without leaving site', await b.evaluate(`history.state.idx===${direct} && location.pathname==='/discover' && !new URLSearchParams(location.search).has('detail')`))
  await open('elenite')
  await b.send('Page.reload')
  await b.wait("!!document.querySelector('dialog[open]')")
  await b.evaluate('history.back()')
  await b.wait("!document.querySelector('dialog')?.open")
  await b.evaluate('history.forward()')
  await b.wait("!!document.querySelector('dialog[open]')")
  check('refresh + Back/Forward retain URL-owned detail', await b.evaluate("new URLSearchParams(location.search).get('detail')==='area-elenite'"))
  await close()

  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await open('sveti-vlas')
  check('reduced motion: content visible and panel settled', await b.evaluate("(() => {const p=document.querySelector('.discover-dialog__panel');return getComputedStyle(p).opacity==='1' && ['none','matrix(1, 0, 0, 1, 0, 0)'].includes(getComputedStyle(p).transform) && !!document.querySelector('.discover-area__todo li')})()"))
  await close()
  await b.send('Emulation.setEmulatedMedia', { features: [] })

  await b.nav('/discover?view=areas')
  await open('nessebar')
  await b.evaluate("document.querySelector('.discover-dialog__plan').click()")
  await b.wait("location.pathname==='/plan' && !!document.querySelector('.plan-back__link')")
  check('area Plan action keeps contextual Discover return', await b.evaluate("document.querySelector('.plan-back__link')?.getAttribute('href')?.startsWith('/discover?view=areas')"))
  await b.evaluate("document.querySelector('.plan-back__link').click()")
  await b.wait("location.pathname==='/discover' && !!document.querySelector('.discover-results')")
  check('Plan BackLink returns to closed area view', await b.evaluate("!new URLSearchParams(location.search).has('detail') && new URLSearchParams(location.search).get('view')==='areas'"))
} catch (error) { check('harness completion', false, String(error.stack ?? error)) }
finally {
  b.close()
  report.passed = report.checks.filter(item => item.pass).length
  report.failed = report.checks.length - report.passed
  fs.writeFileSync(path.join(out, 'area-composition-verification.json'), JSON.stringify(report, null, 2) + '\n')
}
console.log(`${report.passed}/${report.checks.length} passed`)
if (report.failed) process.exitCode = 1
