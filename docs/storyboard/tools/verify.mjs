// Verifies the storyboard prototype. Run from the repository root after build.mjs:
//   node docs/storyboard/tools/verify.mjs
// 1. Copy, facts and map geometry are verbatim from src/ (read as text, never imported).
// 2. The prototype pages contain no JavaScript and every local asset exists.
// 3. WCAG contrast of every visible text element in every artboard (EN and BG),
//    measured against the rendered background pixels, photographs included.
// 4. home.html: no horizontal overflow, the coast scene's single progress, reduced motion.
// Revision 2 runs the same checks on its own pages and report without touching revision 1's:
//   SB_INDEX=index-r2.html SB_HOME=home-r2.html SB_REPORT=verification-revision-2.json node docs/storyboard/tools/verify.mjs
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { browser, sleep } from '../../creative-pass/browser.mjs'
import { copy, areas, geo } from './build.mjs'

const repo = process.cwd()
const dir = path.join(repo, 'docs/storyboard')
const INDEX = process.env.SB_INDEX || 'index.html', HOME = process.env.SB_HOME || 'home.html', REPORT = process.env.SB_REPORT || 'verification-revision.json'
const report = { date: new Date().toISOString(), checks: [], perFrame: {}, nameSurfaces: [], handOver: [], continuity: [], contrast: { threshold: 4.5, method: 'text colour vs 5th (dark text) or 95th (light text) percentile background luminance under the element box, text hidden', measured: 0, failures: [], lowest: [] }, scene: [] }
const check = (name, pass, actual) => { report.checks.push({ name, pass: Boolean(pass), actual }); if (!pass) console.error('FAIL', name, JSON.stringify(actual).slice(0, 600)) }

// ---- 1. verbatim sources ----
const copySrc = fs.readFileSync(path.join(repo, 'src/i18n/copy.ts'), 'utf8')
const missingCopy = Object.entries(copy).flatMap(([key, v]) => ['en', 'bg']
  .filter(lang => !copySrc.includes(`'${key}': '${v[lang]}'`) && !copySrc.includes(`'${key}': "${v[lang]}"`)).map(lang => `${lang}:${key}`))
check(`every BG/EN string (${Object.keys(copy).length} keys) is verbatim in src/i18n/copy.ts`, missingCopy.length === 0, missingCopy)
const storySrc = fs.readFileSync(path.join(repo, 'src/data/areaStories.ts'), 'utf8')
const missingStory = []
for (const a of areas) {
  for (const lang of ['en', 'bg']) if (!storySrc.includes(a.chapter[lang])) missingStory.push(`${a.id}.chapter.${lang}`)
  for (const [v, l] of a.facts) for (const lang of ['en', 'bg']) for (const s of [v[lang], l[lang]]) if (!storySrc.includes(s)) missingStory.push(`${a.id}:${s}`)
}
check('area chapters and facts are verbatim in src/data/areaStories.ts', missingStory.length === 0, missingStory)
const mapSrc = fs.readFileSync(path.join(repo, 'src/components/sections/BayMap.tsx'), 'utf8')
const routeSrc = fs.readFileSync(path.join(repo, 'src/components/sections/CoastRoute.tsx'), 'utf8')
const coastPieces = [...mapSrc.matchAll(/^  '([CL][^']+)',?$/gm)].map(m => m[1])
const missingGeo = [geo.sand, geo.marina, ...geo.ridges, ...geo.depths, ...geo.segments].filter(p => !mapSrc.includes(p))
if (coastPieces.join('') !== geo.coast) missingGeo.push('coastline')
for (const a of areas) if (!routeSrc.includes(`map: { x: ${a.map.x}, y: ${a.map.y}, side: '${a.map.side}' }`)) missingGeo.push(`anchor ${a.id}`)
if (!mapSrc.includes('const frame = { x: 60, y: 0, width: 792, height: 640 }')) missingGeo.push('frame')
check('BayMap coastline, relief, route segments, frame and the four anchors are unchanged', missingGeo.length === 0, missingGeo)

// ---- 2. static only, assets exist ----
for (const page of [INDEX, HOME]) {
  const html = fs.readFileSync(path.join(dir, page), 'utf8')
  check(`${page}: no script element or inline event handler`, !/<script\b/i.test(html) && !/\son[a-z]+\s*=/i.test(html), null)
  const refs = [...new Set([...html.matchAll(/(?:src|href)="([^"#:]+?)"/g)].map(m => m[1]))]
  // Root-relative hrefs are application routes (unwired in the prototype), not files.
  const missing = refs.filter(r => !r.startsWith('/') && !fs.existsSync(path.join(dir, r)))
  check(`${page}: every local file reference exists (${refs.length})`, missing.length === 0, missing)
}

for (const page of [INDEX, HOME]) {
  const html = fs.readFileSync(path.join(dir, page), 'utf8')
  const indices = [...html.matchAll(/>\s*0\d\s*\/\s*0\d\s*</g)].length
  check(`${page}: no decorative indices ("0X / 04") in any composition`, indices === 0 && !html.includes('class="sb-mono"'), indices)
}
{
  const html = fs.readFileSync(path.join(dir, HOME), 'utf8')
  const marks = (html.match(/class="sb-choice__mark"><svg class="coast-mark"/g) || []).length
  check(`${HOME}: the four rhythm choices carry the existing CoastMark icons (no numerals)`, marks === 4, marks)
  const story = fs.readFileSync(path.join(repo, 'src/components/sections/BayMap.tsx'), 'utf8')
  const pieces = ['C205 450 214 470 230 486C242 498 256 504 270 506', 'L296 506C300 498 312 494 328 494C344 494 357 499 360 507C362 516 352 524 334 526C316 528 302 523 296 515L272 516', 'C258 520 246 530 236 542C222 560 204 578 182 592']
  // Scoped to the Nessebar pause itself: the coast-scene map on the same page also contains these pieces,
  // so searching the whole page would be a false positive. A pause without a drawing is not applicable.
  const storyStart = html.indexOf('<section class="sb-story'), storyHtml = html.slice(storyStart, html.indexOf('</section>', storyStart))
  const storyDrawing = storyHtml.replace(/<svg class="sb-arrow"[\s\S]*?<\/svg>/g, '')
  if (!/<path\b/.test(storyDrawing)) check('Nessebar pause drawing: not applicable (the pause has no drawing; it does not use the BayMap path)', true, null)
  else check('Nessebar pause drawing uses verbatim BayMap coastline pieces (inside the pause)', pieces.every(x => geo.coast.includes(x) && storyHtml.includes(x)), pieces.filter(x => !storyHtml.includes(x)))
}

// ---- 3. contrast ----
const lum = ([r, g, b]) => [r, g, b].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
const b = await browser()
try {
  report.browser = (await b.send('Browser.getVersion')).product
  for (const lang of ['en', 'bg']) {
    await b.viewport(1900, 1000)
    await b.send('Page.navigate', { url: pathToFileURL(path.join(dir, INDEX)).href })
    await b.wait("document.readyState === 'complete'")
    await b.evaluate(`(() => { const s = document.createElement('style'); s.textContent = '.ab{--z:1 !important}.no-text *{color:transparent !important;-webkit-text-fill-color:transparent !important}.no-text .ab-note{display:none !important}'; document.head.append(s); ${lang === 'bg' ? "document.querySelector('#lang-bg').checked = true;" : ''} })()`)
    await b.evaluate('document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r }))))')
    await sleep(300)
    const frames = await b.evaluate(`[...document.querySelectorAll('.ab[data-frame]')].map(ab => ab.dataset.frame)`)
    for (const id of frames) {
      const data = await b.evaluate(`(() => {
        const ab = document.querySelector('.ab[data-frame="${id}"]'), box = ab.getBoundingClientRect(), out = [];
        const parse = c => { const m = c.match(/[0-9.]+/g).map(Number); return c.startsWith('color(') ? m.slice(0, 3).map(x => x * 255) : m.slice(0, 3) };
        const content = ab.querySelector('.ab__content').getBoundingClientRect();
        for (const el of ab.querySelectorAll('*')) {
          if (el.closest('.ab-note')) continue;
          const nodes = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim());
          if (!nodes.length) continue;
          const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue;
          let op = 1, n = el; while (n && n !== ab) { op *= Number(getComputedStyle(n).opacity); n = n.parentElement }
          if (op < .99) continue;
          // Visible window: the artboard content and every clipping ancestor (overflow or clip-path).
          const inNav = !!el.closest('.sb-nav');
          let win = inNav ? box : content;
          win = { left: win.left, top: win.top, right: win.right, bottom: win.bottom };
          for (let p = el.parentElement; p && p !== ab; p = p.parentElement) {
            const pcs = getComputedStyle(p);
            if (pcs.overflow !== 'visible' || pcs.clipPath !== 'none') { const pr = p.getBoundingClientRect(); win = { left: Math.max(win.left, pr.left), top: Math.max(win.top, pr.top), right: Math.min(win.right, pr.right), bottom: Math.min(win.bottom, pr.bottom) } }
          }
          for (const node of nodes) {
            const range = document.createRange(); range.selectNodeContents(node);
            for (const r of range.getClientRects()) {
              const x0 = Math.max(r.left, win.left), y0 = Math.max(r.top, win.top), x1 = Math.min(r.right, win.right), y1 = Math.min(r.bottom, win.bottom);
              // Ignore lines that are cut off by a frame edge or a closed mask.
              if (x1 - x0 < 4 || (y1 - y0) < r.height * .6) continue;
              const item = { text: node.textContent.trim().slice(0, 40), cls: String(el.className).slice(0, 40), color: parse(cs.color), size: parseFloat(cs.fontSize), x: x0 - box.left, y: y0 - box.top, w: x1 - x0, h: y1 - y0 };
              const nameBox = el.closest('.sb-name, .sb-chapter__name');
              const photo = nameBox && (el.closest('.sb-stage')?.querySelector('.sb-photo') || el.closest('.sb-chapter')?.querySelector('.sb-chapter__photo'));
              if (photo) {
                const edge = photo.getBoundingClientRect().bottom - box.top;
                if (edge > item.y + 3) out.push({ ...item, surface: 'photograph', h: Math.min(item.h, edge - item.y) });
                if (edge < item.y + item.h - 3) out.push({ ...item, surface: 'field', y: Math.max(item.y, edge), h: item.y + item.h - Math.max(item.y, edge) });
              } else out.push(item);
            }
          }
        }
        return { box: { x: box.left + scrollX, y: box.top + scrollY, w: box.width, h: box.height }, items: out };
      })()`)
      await b.evaluate(`document.querySelector('.ab[data-frame="${id}"]').classList.add('no-text')`)
      const shot = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: data.box.x, y: data.box.y, width: data.box.w, height: data.box.h, scale: 1 } })
      await b.evaluate(`document.querySelector('.ab[data-frame="${id}"]').classList.remove('no-text')`)
      const { data: px, info } = await sharp(Buffer.from(shot.data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true })
      for (const it of data.items) {
        const ls = []
        for (let y = Math.floor(it.y); y < Math.min(info.height, it.y + it.h); y += 2) for (let x = Math.floor(it.x); x < Math.min(info.width, it.x + it.w); x += 2) {
          const i = (y * info.width + x) * 3; ls.push(lum([px[i], px[i + 1], px[i + 2]]))
        }
        if (!ls.length) continue
        ls.sort((p, q) => p - q)
        const tl = lum(it.color), worst = tl > .18 ? ls[Math.floor((ls.length - 1) * .95)] : ls[Math.floor((ls.length - 1) * .05)]
        const c = ratio(tl, worst)
        report.contrast.measured++
        const row = { lang, frame: id, text: it.text, cls: it.cls, size: it.size, contrast: Number(c.toFixed(2)), ...(it.surface ? { surface: it.surface } : {}) }
        if (it.surface) report.nameSurfaces.push(row)
        report.contrast.lowest.push(row)
        const pf = report.perFrame[id] ??= { minContrast: 99, minSize: 99 }
        pf.minContrast = Math.min(pf.minContrast, row.contrast); pf.minSize = Math.min(pf.minSize, it.size)
        if (c < report.contrast.threshold) report.contrast.failures.push(row)
      }
    }
  }
  const surf = name => Math.min(...report.nameSurfaces.filter(r => r.surface === name).map(r => r.contrast))
  // An index without area-name artboards (revision 2 shows only the opening) has nothing to measure here;
  // the live page's names are still checked through the hand-overs below.
  if (!report.nameSurfaces.length && INDEX !== 'index.html') check(`area names over both surfaces: not applicable (no area-name artboards in ${INDEX})`, true, null)
  else check(`area names measured separately over the photograph (min ${surf('photograph')}) and the field (min ${surf('field')})`, surf('photograph') >= 4.5 && surf('field') >= 4.5 && report.nameSurfaces.some(r => r.surface === 'photograph'), { photograph: surf('photograph'), field: surf('field') })
  report.minTextSize = Math.min(...Object.values(report.perFrame).map(f => f.minSize))
  check(`minimum rendered text size ≥ 12 px (${report.minTextSize})`, report.minTextSize >= 12, report.minTextSize)
  report.contrast.lowest = report.contrast.lowest.sort((p, q) => p.contrast - q.contrast).slice(0, 15)
  check(`text contrast ≥ 4.5:1 for every measured text element (${report.contrast.measured})`, report.contrast.failures.length === 0, report.contrast.failures.slice(0, 25))

  // ---- 4. home.html ----
  // Overlay-style scrollbars keep the requested CSS viewport exact; scrollWidth still exposes overflow.
  await b.send('Emulation.setScrollbarsHidden', { hidden: true })
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    await b.viewport(w, h)
    await b.send('Emulation.setEmulatedMedia', { features: [] })
    await b.send('Page.navigate', { url: pathToFileURL(path.join(dir, HOME)).href })
    await b.wait("document.readyState === 'complete'"); await sleep(600)
    const viewport = await b.evaluate('({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, innerWidth, scale: visualViewport.scale })')
    const o = viewport.scrollWidth - viewport.clientWidth
    const height = await b.evaluate('document.documentElement.scrollHeight')
    check(`${HOME} ${w}×${h}: no horizontal overflow or viewport shrink-to-fit (page ${height}px = ${(height / h).toFixed(1)} screens)`, o <= 1 && viewport.clientWidth === w && viewport.innerWidth === w && Math.abs(viewport.scale - 1) < .001, { ...viewport, overflow: o, height })
    // The Nessebar pause hands over to the night section without a light band.
    {
      const edge = await b.evaluate("(() => { const s = document.querySelector('.sb-story'); const y = s.getBoundingClientRect().bottom + scrollY; scrollTo({ top: y - innerHeight / 2, behavior: 'instant' }); return y })()")
      await sleep(250)
      const mid = await b.evaluate("document.querySelector('.sb-story').getBoundingClientRect().bottom")
      const shot = await b.send('Page.captureScreenshot', { format: 'png' })
      const { data: px, info } = await sharp(Buffer.from(shot.data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true })
      let worst = 0
      for (let y = Math.max(0, Math.round(mid - 40)); y < Math.min(info.height, Math.round(mid + 40)); y++) { let sum = 0; for (let x = 0; x < info.width; x += 4) { const i = (y * info.width + x) * 3; sum += lum([px[i], px[i + 1], px[i + 2]]) } worst = Math.max(worst, sum / Math.ceil(info.width / 4)) }
      report.continuity.push({ width: w, boundaryY: Math.round(edge), brightestRowLuminance: Number(worst.toFixed(3)) })
      check(`${HOME} ${w}: Nessebar pause → night with no light band (brightest row luminance ${worst.toFixed(3)} within ±40 px)`, worst < .08, worst)
    }
    if (w === 1440) {
      const top = await b.evaluate("document.querySelector('.sb-scene__track').getBoundingClientRect().top + scrollY")
      const len = await b.evaluate("document.querySelector('.sb-scene__track').offsetHeight - document.querySelector('.sb-scene__track .sb-stage').offsetHeight")
      for (const f of [0, .25, .5, .75, 1]) {
        await b.evaluate(`scrollTo({ top: ${top} - 68 + ${len} * ${f}, behavior: 'instant' })`); await sleep(250)
        const s = await b.evaluate(`(() => { const st = document.querySelector('.sb-scene__track .sb-stage'), r = st.getBoundingClientRect(); return { k: Number(getComputedStyle(st).getPropertyValue('--k')), top: Math.round(r.top) } })()`)
        report.scene.push({ fraction: f, ...s })
      }
      const ks = report.scene.map(s => s.k)
      // Names stay readable through every hand-over: sample k inside each one.
      await b.evaluate(`document.head.append(Object.assign(document.createElement('style'), { textContent: '.no-text *{color:transparent !important;-webkit-text-fill-color:transparent !important}' }))`)
      for (const k of [0.62, 0.66, 0.7, 0.8, 0.86, 0.92, 1.62, 1.66, 1.7, 1.8, 1.86, 1.92, 2.62, 2.66, 2.7, 2.8, 2.86, 2.92]) {
        await b.evaluate(`scrollTo({ top: ${top} - 68 + ${len} * ${(k + 1) / 4.6}, behavior: 'instant' })`); await sleep(220)
        const lines = await b.evaluate(`(() => { const st = document.querySelector('.sb-scene__track .sb-stage'), out = [];
          for (const h of st.querySelectorAll('.sb-name h3')) { const clip = h.parentElement.getBoundingClientRect();
            for (const node of [...h.querySelectorAll('span')].filter(s => s.offsetParent)) { const range = document.createRange(); range.selectNodeContents(node);
              for (const r of range.getClientRects()) { const y0 = Math.max(r.top, clip.top), y1 = Math.min(r.bottom, clip.bottom); if (y1 - y0 >= 6) out.push({ text: node.textContent, x: r.left, y: y0, w: r.width, h: y1 - y0 }) } } }
          return out })()`)
        await b.evaluate("document.querySelector('.sb-scene__track .sb-stage').classList.add('no-text')")
        const shot = await b.send('Page.captureScreenshot', { format: 'png' })
        await b.evaluate("document.querySelector('.sb-scene__track .sb-stage').classList.remove('no-text')")
        const { data: px, info } = await sharp(Buffer.from(shot.data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true })
        for (const it of lines) {
          const ls = []
          for (let y = Math.floor(it.y); y < Math.min(info.height, it.y + it.h); y += 2) for (let x = Math.max(0, Math.floor(it.x)); x < Math.min(info.width, it.x + it.w); x += 2) { const i = (y * info.width + x) * 3; ls.push(lum([px[i], px[i + 1], px[i + 2]])) }
          if (!ls.length) continue
          ls.sort((p, q) => p - q)
          report.handOver.push({ k, text: it.text, visibleHeight: Math.round(it.h), contrast: Number(ratio(lum([8, 42, 60]), ls[Math.floor((ls.length - 1) * .05)]).toFixed(2)) })
        }
      }
      const hoMin = Math.min(...report.handOver.map(r => r.contrast))
      check(`names readable through all three hand-overs (${report.handOver.length} visible name samples, min ${hoMin})`, [1, 2, 3].every(i => report.handOver.some(r => r.k > i - .4 && r.k < i)) && hoMin >= 4.5, report.handOver.filter(r => r.contrast < 4.5))
      check('scene: one progress runs −1 → 3.6 while the stage stays pinned under the header', Math.abs(ks[0] + 1) < .06 && Math.abs(ks.at(-1) - 3.6) < .06 && ks.every((k, i) => !i || k > ks[i - 1]) && report.scene.every(s => s.top === 68), report.scene)
      await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await sleep(200)
      const rm = await b.evaluate(`({ pinned: getComputedStyle(document.querySelector('.sb-scene__track')).display, staticStages: [...document.querySelectorAll('.sb-scene__static .sb-stage')].filter(s => s.offsetHeight > 0).length })`)
      check('reduced motion: no pin, five static stages', rm.pinned === 'none' && rm.staticStages === 5, rm)
      await b.send('Emulation.setEmulatedMedia', { features: [] })
    } else {
      const m = await b.evaluate(`({ desktopScene: getComputedStyle(document.querySelector('.sb-scene')).display, chapters: [...document.querySelectorAll('.sb-coastm .sb-chapter')].filter(c => c.offsetHeight > 0).length, heroImg: [...document.querySelectorAll('.sb-hero__img')].filter(i => i.offsetWidth > 0).map(i => i.getAttribute('src').split('/').pop()) })`)
      check('mobile: no pinned scene, four chapters in flow, portrait hero source', m.desktopScene === 'none' && m.chapters === 4 && m.heroImg.join() === 'hero-mobile-640.webp', m)
    }
  }
} finally {
  b.close()
  fs.writeFileSync(path.resolve(dir, REPORT), JSON.stringify(report, null, 2) + '\n')
}
console.log(JSON.stringify({ checks: report.checks.length, failed: report.checks.filter(c => !c.pass).map(c => c.name), measured: report.contrast.measured, lowest: report.contrast.lowest.slice(0, 8) }, null, 1))
if (report.checks.some(c => !c.pass)) process.exitCode = 1
