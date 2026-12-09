// Usage (production preview on :4173): node docs/creative-pass/verify-plan-venue-cards.mjs [--fixture]
// --fixture expects a TEMPORARY manifest entry for venue-type-beach-bar-1 and writes a separate report.
import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const fixture = process.argv.includes('--fixture')
const search = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
const VEGA = 'https://www.google.com/maps/place/Vega/@42.6576681,27.7337931,168m/data=!3m1!1e3!4m15!1m8!3m7!1s0x40a69f5d6d18eeab:0x6b0f7338542adf13!2sNessebar!3b1!8m2!3d42.6592159!4d27.7355859!16zL20vMDIwYjZ3!3m5!1s0x40a6a1e003858f85:0x7aea9a249d6dbe61!8m2!3d42.6580284!4d27.7349025!16s%2Fg%2F11d_8_mdt1'
const DIONIS = 'https://www.google.com/maps/place/Dionis/@42.6590162,27.7319392,119m/data=!3m1!1e3!4m15!1m8!3m7!1s0x40a69f5d6d18eeab:0x6b0f7338542adf13!2sNessebar!3b1!8m2!3d42.6592159!4d27.7355859!16zL20vMDIwYjZ3!3m5!1s0x40a69f5fd61702db:0x80f87154c150ab59!8m2!3d42.6590008!4d27.7324547!16s%2Fg%2F11bc7pmry8'
// Independent expectations, not imported from the application data.
const expected = {
  beach: [['Palm Beach Bar & Grill', search('Palm Beach Bar & Grill Sunny Beach Bulgaria'), 'search', 'Слънчев бряг', 'Sunny Beach'], ['Beach Bar KIMBO', search('Beach Bar KIMBO Sunny Beach Bulgaria'), 'search', 'Слънчев бряг', 'Sunny Beach']],
  'old-town': [['Sale Marino', search('Sale Marino Old Nessebar Bulgaria'), 'search', 'Стария Несебър', 'Old Nessebar'], ['Vega', VEGA, 'place', 'Стария Несебър', 'Old Nessebar'], ['Dionis', DIONIS, 'place', 'Стария Несебър', 'Old Nessebar']],
  sunset: [['NOTI Piano Bar', search('NOTI Piano Bar Sveti Vlas Bulgaria'), 'search', 'Свети Влас', 'Sveti Vlas'], ['Soul Beach', search('Soul Beach Sveti Vlas Bulgaria'), 'search', 'Свети Влас', 'Sveti Vlas']],
  night: [['The Funny Pub', search('The Funny Pub Sunny Beach Bulgaria'), 'search', 'Слънчев бряг', 'Sunny Beach'], ['Bedroom Beach Club', search('Bedroom Beach Club Sunny Beach Bulgaria'), 'search', 'Слънчев бряг', 'Sunny Beach']],
}
const expectedIcon = {
  'Palm Beach Bar & Grill': 'lucide-martini', 'Beach Bar KIMBO': 'lucide-martini', 'Sale Marino': 'lucide-wine',
  Vega: 'lucide-utensils', Dionis: 'lucide-utensils', 'NOTI Piano Bar': 'lucide-music', 'Soul Beach': 'lucide-martini',
  'The Funny Pub': 'lucide-beer', 'Bedroom Beach Club': 'lucide-umbrella',
}
const words = { bg: { open: 'Отвори в Google Maps', search: 'търсене', place: 'отваря мястото', title: 'За по питие в района', note: 'Заведенията работят сезонно — провери на място работното време, цените и начина на плащане.', tag: 'Илюстративна снимка' },
  en: { open: 'Open in Google Maps', search: 'search', place: 'opens the place', title: 'A drink in the area', note: 'Venues are seasonal — check opening hours, prices and payment methods on site.', tag: 'Illustrative photo' } }
const widths = [360, 390, 768, 1440, 1920]
const report = { date: new Date().toISOString(), url: 'http://127.0.0.1:4173', mode: fixture ? 'temporary image fixture' : 'real data', checks: [] }
const check = (name, pass, actual) => { report.checks.push({ name, pass: Boolean(pass), actual }); if (!pass) console.log('FAIL', name, JSON.stringify(actual)) }
const b = await browser()
report.browser = (await b.send('Browser.getVersion')).product

const snapshot = `(() => {
  const iconClass = svg => [...svg.classList].find(name => name.startsWith('lucide-'))
  const parse = c => { const m = c.match(/[\\d.]+/g).map(Number); return c.startsWith('color(') ? [m[0]*255, m[1]*255, m[2]*255, m[3] ?? 1] : [m[0], m[1], m[2], m[3] ?? 1] }
  const lum = c => c.slice(0,3).map(x => { const s = x/255; return s <= .04045 ? s/12.92 : ((s+.055)/1.055)**2.4 }).reduce((t,x,i) => t + x*[.2126,.7152,.0722][i], 0)
  const backdrop = el => { for (let n = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c[3] === 1) return c } return [255,255,255,1] }
  const section = document.querySelector('.guide-venues')
  const texts = [...section.querySelectorAll('.guide-venues__eyebrow, h2, h3, .venue-card__type, .venue-card__area, .venue-card__description, .venue-card__maps, .venue-card__operator, .guide-venues__note, .media-slot__kind')]
  const type = texts.map(el => { const s = getComputedStyle(el), a = lum(parse(s.color)), z = lum(backdrop(el)); return { cls: el.className || el.tagName, size: parseFloat(s.fontSize), contrast: +((Math.max(a,z)+.05)/(Math.min(a,z)+.05)).toFixed(2) } })
  const cards = [...section.querySelectorAll('.guide-venues__item')].map(li => { const r = li.getBoundingClientRect(), a = li.querySelector('.venue-card__maps'), m = li.querySelector('.media-slot'), mr = m.getBoundingClientRect(), img = m.querySelector('img'), placeholderSvg = m.querySelector('.media-slot__placeholder svg'), icon = placeholderSvg.getBoundingClientRect(), chipSvg = li.querySelector('.venue-card__type svg'), body = li.querySelector('.venue-card__body').getBoundingClientRect()
    return { name: li.querySelector('h3').textContent, left: Math.round(r.left), top: Math.round(r.top + scrollY), width: Math.round(r.width), height: Math.round(r.height), href: a.getAttribute('href'), kind: a.dataset.mapsKind, label: a.getAttribute('aria-label'), visible: a.textContent.trim(), mapsHeight: a.getBoundingClientRect().height,
      area: li.querySelector('.venue-card__area').textContent, description: li.querySelector('.venue-card__description').textContent, chip: li.querySelector('.venue-card__type').textContent,
      slot: m.dataset.slotId, ratio: +(mr.width / mr.height).toFixed(2), horizontal: body.left >= mr.right - 1, medallion: [Math.round(icon.width), Math.round(icon.height)], placeholderIcon: iconClass(placeholderSvg), chipIcon: iconClass(chipSvg),
      image: img ? { alt: img.getAttribute('alt'), srcset: img.getAttribute('srcset'), src: img.currentSrc, natural: img.naturalWidth } : null, tag: m.querySelector('.media-slot__kind')?.textContent ?? null,
      operator: li.querySelector('.venue-card__operator')?.getAttribute('href') ?? null, radius: getComputedStyle(li.querySelector('.venue-card')).borderTopLeftRadius,
      nested: !!li.querySelector('.venue-card').closest('a, button'), opacity: getComputedStyle(li).opacity } })
  return { title: section.querySelector('h2').textContent, eyebrowIcon: !!section.querySelector('.guide-venues__eyebrow svg'), note: section.querySelector('.guide-venues__note').textContent, lists: section.querySelectorAll('ul').length, cards, type,
    numbers: [...section.querySelectorAll('*')].filter(el => !el.children.length && /^\\s*\\d{1,2}\\s*(\\/\\s*\\d+)?\\s*$/.test(el.textContent)).length + [...section.querySelectorAll('*')].filter(el => /counter|\\d/.test(getComputedStyle(el, '::before').content.replace('none','')) ).length,
    overflow: document.documentElement.scrollWidth > innerWidth, sectionBg: getComputedStyle(section).backgroundColor, patternOpacity: getComputedStyle(section, '::before').opacity, text: section.innerText }
})()`
const load = async (width, language, rhythm, route = '/plan') => { await b.viewport(width); await b.nav(`${route}?rhythm=${rhythm}`); await b.lang(language); await sleep(250) }
const settle = () => sleep(750)

if (fixture) {
  for (const language of ['bg', 'en']) for (const width of [390, 1440]) {
    await load(width, language, 'beach'); await b.evaluate("document.querySelector('.guide-venues').scrollIntoView({block:'center',behavior:'instant'})"); await settle()
    await b.wait("document.querySelector('.guide-venues img')?.complete")
    const s = await b.evaluate(snapshot), id = `${language}/${width} fixture`
    check(`${id}: first card shows the published image with srcSet`, s.cards[0].image && s.cards[0].image.natural > 0 && /\d+w, .+ \d+w/.test(s.cards[0].image.srcset), s.cards[0].image)
    check(`${id}: generic type image is decorative alt=""`, s.cards[0].image?.alt === '', s.cards[0].image?.alt)
    check(`${id}: illustrative corner tag`, s.cards[0].tag === words[language].tag, s.cards[0].tag)
    check(`${id}: same slot is not repeated in one rhythm (second card placeholder)`, s.cards[1].slot === s.cards[0].slot && s.cards[1].image === null && s.cards[1].tag === null, s.cards[1])
    check(`${id}: tag text >= 12px and contrast >= 4.5`, s.type.filter(t => t.cls === 'media-slot__kind').every(t => t.size >= 12 && t.contrast >= 4.5), s.type.filter(t => t.cls === 'media-slot__kind'))
    check(`${id}: no horizontal overflow`, !s.overflow, s.overflow)
    if (width === 1440) {
      const p = await b.evaluate("(() => {const r=document.querySelector('.venue-card').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+60}})()")
      await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y }); await sleep(450)
      const hover = await b.evaluate("({card:getComputedStyle(document.querySelector('.venue-card')).transform, img:getComputedStyle(document.querySelector('.venue-card img')).transform})")
      check(`${id}: hover lifts 4px and zooms image 1.025`, hover.card === 'matrix(1, 0, 0, 1, 0, -4)' && hover.img === 'matrix(1.025, 0, 0, 1.025, 0, 0)', hover)
      await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 })
    }
  }
} else {
  for (const language of ['bg', 'en']) for (const width of widths) {
    for (const rhythm of Object.keys(expected)) {
      await load(width, language, rhythm); await settle()
      const s = await b.evaluate(snapshot), id = `${language}/${width}/${rhythm}`, want = expected[rhythm], w = words[language]
      check(`${id}: exact venues in order`, JSON.stringify(s.cards.map(c => c.name)) === JSON.stringify(want.map(v => v[0])) && s.lists === 1, s.cards.map(c => c.name))
      check(`${id}: exact Maps URL and kind`, s.cards.every((c, i) => c.href === want[i][1] && c.kind === want[i][2]), s.cards.map(c => [c.href, c.kind]))
      check(`${id}: Maps label starts with visible text and states search/place`, s.cards.every((c, i) => c.visible === w.open && c.label === `${w.open} — ${w[want[i][2]]}: ${want[i][0]}, ${want[i][language === 'bg' ? 3 : 4]}`), s.cards.map(c => c.label))
      check(`${id}: title, eyebrow icon and shared note`, s.title === w.title && s.eyebrowIcon && s.note === w.note, [s.title, s.note])
      check(`${id}: no index numbers`, s.numbers === 0, s.numbers)
      check(`${id}: placeholders only, 56px medallion, no image or tag`, s.cards.every(c => c.image === null && c.tag === null && c.medallion[0] === 56 && c.medallion[1] === 56 && c.slot.startsWith('venue-type-')), s.cards.map(c => [c.slot, c.medallion, c.image]))
      check(`${id}: placeholder and chip use the same exact venue-type icon`, s.cards.every(c => c.placeholderIcon === c.chipIcon && c.chipIcon === expectedIcon[c.name]), s.cards.map(c => [c.name, c.chipIcon, c.placeholderIcon]))
      check(`${id}: text >= 12px and contrast >= 4.5`, s.type.every(t => t.size >= 12 && t.contrast >= 4.5), { minSize: Math.min(...s.type.map(t => t.size)), minContrast: Math.min(...s.type.map(t => t.contrast)) })
      check(`${id}: Maps action >= 44px, 12px radius, card not nested, visible`, s.cards.every(c => c.mapsHeight >= 44 && c.radius === '12px' && !c.nested && c.opacity === '1'), s.cards.map(c => [c.mapsHeight, c.radius, c.opacity]))
      check(`${id}: no horizontal overflow`, !s.overflow, s.overflow)
      const tops = [...new Set(s.cards.map(c => c.top))], lefts = [...new Set(s.cards.map(c => c.left))]
      if (width < 768) check(`${id}: stacked on mobile`, lefts.length === 1 && tops.length === s.cards.length && s.cards.every(c => !c.horizontal), { tops, lefts })
      else if (want.length === 2) check(`${id}: two balanced columns`, lefts.length === 2 && tops.length === 1 && s.cards[0].width === s.cards[1].width && s.cards[0].height === s.cards[1].height, s.cards.map(c => [c.left, c.width, c.height]))
      else if (width >= 1024) check(`${id}: three equal columns`, lefts.length === 3 && tops.length === 1 && new Set(s.cards.map(c => c.width)).size === 1, s.cards.map(c => [c.left, c.width]))
      else check(`${id}: two columns plus full-width horizontal third`, s.cards[0].top === s.cards[1].top && s.cards[2].top > s.cards[0].top && s.cards[2].horizontal && !s.cards[0].horizontal && Math.abs(s.cards[2].width - (s.cards[1].left + s.cards[1].width - s.cards[0].left)) <= 1, s.cards.map(c => [c.left, c.top, c.width, c.horizontal]))
      check(`${id}: vertical media about 16:10`, s.cards.filter(c => !c.horizontal).every(c => Math.abs(c.ratio - 1.6) < .02), s.cards.map(c => c.ratio))
      if (rhythm === 'old-town') {
        check(`${id}: Sale Marino keeps operator address; Vega and Dionis locality only`, s.cards[0].area === 'ул. „Жана Чимбулева“ 6, Стария Несебър' && s.cards.slice(1).every(c => c.area === want[1][language === 'bg' ? 3 : 4]), s.cards.map(c => c.area))
        check(`${id}: Vega and Dionis neutral sentence, no operator link`, s.cards.slice(1).every(c => c.description === (language === 'bg' ? 'Ресторант в Стария Несебър.' : 'A restaurant in Old Nessebar.') && c.operator === null), s.cards.map(c => [c.description, c.operator]))
        check(`${id}: no address, coordinates, rating, hours or price in Vega/Dionis text`, !/Kraybrejna|Крайбрежна|Aleksand|Александ|\d{2}[.:]\d{2}|★|лв|BGN|€|42\.6|рейтинг|rating|review|отзив/i.test(s.text.replace(/Жана Чимбулева“ 6/, '')), null)
      }
      if (rhythm === 'night') {
        await load(width, language, 'beach'); const day = await b.evaluate(snapshot)
        check(`${id}: darker evening band with quieter pattern`, s.sectionBg !== day.sectionBg && Number(s.patternOpacity) < Number(day.patternOpacity), [s.sectionBg, day.sectionBg, s.patternOpacity, day.patternOpacity])
      }
    }
    // Rhythm changes: replace history, only the venue list remounts, latest selection wins.
    await load(width, language, 'beach'); await settle()
    const id = `${language}/${width}`
    const before = await b.evaluate("(window.__itinerary=document.querySelector('.guide-itinerary'), window.__venues=document.querySelector('.guide-venues'), history.length)")
    await b.evaluate("document.getElementById('plan-rhythm-old-town').click()")
    await b.wait("document.querySelectorAll('.guide-venues__item').length===3"); await sleep(40)
    const motion = await b.evaluate("({names:[...document.querySelectorAll('.guide-venues__item')].map(li=>getComputedStyle(li).animationName), delays:[...document.querySelectorAll('.guide-venues__item')].map(li=>getComputedStyle(li).animationDelay), sameItinerary:window.__itinerary===document.querySelector('.guide-itinerary'), sameSection:window.__venues===document.querySelector('.guide-venues'), page:getComputedStyle(document.querySelector('.guide-page')).opacity, history:history.length, url:location.search})")
    check(`${id}: rise utility with 60ms stagger`, motion.names.every(n => n === 'coast-rise') && motion.delays.join() === '0s,0.06s,0.12s', motion)
    check(`${id}: itinerary not remounted, no whole-page fade, replace history`, motion.sameItinerary && motion.sameSection && motion.page === '1' && motion.history === before && motion.url === '?rhythm=old-town', motion)
    await b.evaluate("['sunset','beach','old-town','night','sunset','night'].forEach(r=>document.getElementById('plan-rhythm-'+r).click())")
    await b.wait("location.search==='?rhythm=night'"); await settle()
    const rapid = await b.evaluate(snapshot)
    check(`${id}: rapid changes leave only the latest rhythm's venues`, rapid.lists === 1 && JSON.stringify(rapid.cards.map(c => c.name)) === JSON.stringify(expected.night.map(v => v[0])) && rapid.cards.every(c => c.opacity === '1'), rapid.cards.map(c => [c.name, c.opacity]))
    check(`${id}: history length unchanged after rapid changes`, (await b.evaluate('history.length')) === before, await b.evaluate('history.length'))
    // Reduced motion: latest cards immediately.
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await b.evaluate("document.getElementById('plan-rhythm-old-town').click()")
    await b.wait("document.querySelectorAll('.guide-venues__item').length===3")
    const reduced = await b.evaluate("[...document.querySelectorAll('.guide-venues__item')].map(li=>[getComputedStyle(li).animationName,getComputedStyle(li).opacity,getComputedStyle(li).transform])")
    check(`${id}: reduced motion shows latest cards immediately`, reduced.every(r => r[0] === 'none' && r[1] === '1' && r[2] === 'none'), reduced)
    await b.send('Emulation.setEmulatedMedia', { features: [] })
    // Keyboard: tabs keep arrow keys; card links take a visible focus ring; back link remains.
    await b.evaluate("document.getElementById('plan-rhythm-old-town').focus()")
    await b.key('ArrowRight', 'ArrowRight', 39); await b.wait("location.search==='?rhythm=sunset' && !!document.querySelector('#plan-rhythm-sunset[aria-selected=true]') && document.querySelectorAll('.guide-venues__item').length===2"); await settle()
    check(`${id}: arrow key moves rhythm tab and focus`, await b.evaluate("document.activeElement.id==='plan-rhythm-sunset' && document.activeElement.getAttribute('aria-selected')==='true'"), await b.evaluate('document.activeElement.id'))
    await b.evaluate("document.getElementById('tips').focus()"); await b.key('Tab'); await sleep(350)
    const focus = await b.evaluate("(() => {const a=document.activeElement,s=getComputedStyle(a);return {cls:a.className,visible:a.matches(':focus-visible'),outline:s.outlineStyle+' '+s.outlineWidth,lift:a.closest('.venue-card')?getComputedStyle(a.closest('.venue-card')).transform:null}})()")
    check(`${id}: keyboard reaches Maps action with visible ring and lifted card`, focus.cls === 'venue-card__maps' && focus.visible && focus.outline === 'solid 3px' && focus.lift === 'matrix(1, 0, 0, 1, 0, -4)', focus)
    check(`${id}: back link present and 44px`, await b.evaluate("(() => {const a=document.querySelector('.plan-back__link');return !!a && a.getBoundingClientRect().height>=44})()"), null)
    if ([390, 1440].includes(width)) {
      const shared = []
      for (const [route, trigger, expectedClass] of [
        ['/discover?view=beaches', '#guide-trigger-beach-central', 'lucide-waves-horizontal'],
        ['/discover?view=places', '#guide-trigger-place-pier', 'lucide-landmark'],
        ['/discover?view=areas', '#guide-trigger-area-sunny-beach', 'lucide-landmark'],
        ['/discover?view=night', '#guide-trigger-night-clubs', 'lucide-moon'],
      ]) {
        await b.nav(route); await b.lang(language)
        shared.push(await b.evaluate(`(() => { const p=document.querySelector('${trigger} .media-slot__placeholder'),svg=p.querySelector('svg');return {expected:'${expectedClass}',actual:[...svg.classList].find(name=>name.startsWith('lucide-')),decorative:p.getAttribute('aria-hidden'),alt:p.parentElement.querySelector('img')?.getAttribute('alt')??null} })()`))
      }
      check(`${id}: unrelated shared placeholders retain their default icons and decorative semantics`, shared.every(item => item.actual === item.expected && item.decorative === 'true'), shared)
    }
    // Fallback layouts with DOM test data (not guide content).
    await load(width, language, 'beach'); await settle()
    const geometry = "[...document.querySelectorAll('.guide-venues__item')].map(li=>{const r=li.getBoundingClientRect(),m=li.querySelector('.media-slot').getBoundingClientRect(),c=li.querySelector('.venue-card__body').getBoundingClientRect(),l=li.parentElement.getBoundingClientRect();return {left:Math.round(r.left),top:Math.round(r.top+scrollY),width:Math.round(r.width),list:Math.round(l.width),horizontal:c.left>=m.right-1}})"
    await b.evaluate("(() => {const ul=document.querySelector('.guide-venues__list');ul.lastElementChild.remove();ul.dataset.count='1'})()")
    const one = await b.evaluate(geometry)
    check(`${id}: fallback 1 = one full-width row${width >= 768 ? ', horizontal' : ''}`, one.length === 1 && one[0].width === one[0].list && one[0].horizontal === (width >= 768) && !(await b.evaluate('document.documentElement.scrollWidth>innerWidth')), one)
    await b.evaluate("(() => {const ul=document.querySelector('.guide-venues__list');for(let i=0;i<3;i++)ul.append(ul.firstElementChild.cloneNode(true));ul.dataset.count='4'})()")
    await settle() // cloned test cards replay the entrance; measure after it ends
    const four = await b.evaluate(geometry)
    check(`${id}: fallback 4 = ${width >= 768 ? '2×2' : 'stacked'}, no empty slot`, four.length === 4 && (width >= 768 ? four[0].top === four[1].top && four[2].top === four[3].top && four[2].top > four[0].top && four[0].left === four[2].left : new Set(four.map(c => c.top)).size === 4) && !(await b.evaluate('document.documentElement.scrollWidth>innerWidth')), four)
  }
  report.contextualNote = 'Full focus/scroll restoration is covered by the reused verify-discover-primary-views.mjs suite; see baseline.'
}
report.summary = { total: report.checks.length, passed: report.checks.filter(c => c.pass).length }
fs.writeFileSync(path.join(out, fixture ? 'plan-venue-cards-fixture-verification.json' : 'plan-venue-cards-verification.json'), JSON.stringify(report, null, 2) + '\n')
console.log(JSON.stringify(report.summary))
b.close()
if (report.summary.passed !== report.summary.total) process.exitCode = 1
