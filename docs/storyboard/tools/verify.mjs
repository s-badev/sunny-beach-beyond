// Verifies the storyboard prototype. Run from the repository root after build.mjs:
//   node docs/storyboard/tools/verify.mjs
// 1. Copy, facts and map geometry are verbatim from src/ (read as text, never imported).
// 2. The prototype pages contain no JavaScript and every local asset exists.
// 3. WCAG contrast of every visible text element in every artboard (EN and BG),
//    measured against the rendered background pixels, photographs included.
// 4. home.html: no horizontal overflow, the coast scene's single progress, reduced motion.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { browser, sleep } from '../../creative-pass/browser.mjs'
import { copy, areas, geo } from './build.mjs'

const repo = process.cwd()
const dir = path.join(repo, 'docs/storyboard')
const report = { date: new Date().toISOString(), checks: [], perFrame: {}, contrast: { threshold: 4.5, method: 'text colour vs 5th (dark text) or 95th (light text) percentile background luminance under the element box, text hidden', measured: 0, failures: [], lowest: [] }, scene: [] }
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
for (const page of ['index.html', 'home.html']) {
  const html = fs.readFileSync(path.join(dir, page), 'utf8')
  check(`${page}: no script element or inline event handler`, !/<script\b/i.test(html) && !/\son[a-z]+\s*=/i.test(html), null)
  const refs = [...new Set([...html.matchAll(/(?:src|href)="([^"#:]+?)"/g)].map(m => m[1]))]
  const missing = refs.filter(r => !fs.existsSync(path.join(dir, r)))
  check(`${page}: every local file reference exists (${refs.length})`, missing.length === 0, missing)
}

// ---- 3. contrast ----
const lum = ([r, g, b]) => [r, g, b].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
const b = await browser()
try {
  report.browser = (await b.send('Browser.getVersion')).product
  for (const lang of ['en', 'bg']) {
    await b.viewport(1900, 1000)
    await b.send('Page.navigate', { url: pathToFileURL(path.join(dir, 'index.html')).href })
    await b.wait("document.readyState === 'complete'")
    await b.evaluate(`(() => { const s = document.createElement('style'); s.textContent = '.ab{--z:1 !important}.no-text *{color:transparent !important;-webkit-text-fill-color:transparent !important}.no-text .ab-note{display:none !important}'; document.head.append(s); ${lang === 'bg' ? "document.querySelector('#lang-bg').checked = true;" : ''} })()`)
    await b.evaluate('document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r }))))')
    await sleep(300)
    const frames = await b.evaluate(`[...document.querySelectorAll('.fr')].map(f => f.id)`)
    for (const id of frames) {
      const data = await b.evaluate(`(() => {
        const ab = document.querySelector('#${id} .ab'), box = ab.getBoundingClientRect(), out = [];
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
              out.push({ text: node.textContent.trim().slice(0, 40), cls: String(el.className).slice(0, 40), color: parse(cs.color), size: parseFloat(cs.fontSize), x: x0 - box.left, y: y0 - box.top, w: x1 - x0, h: y1 - y0 });
            }
          }
        }
        return { box: { x: box.left + scrollX, y: box.top + scrollY, w: box.width, h: box.height }, items: out };
      })()`)
      await b.evaluate(`document.querySelector('#${id} .ab').classList.add('no-text')`)
      const shot = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: data.box.x, y: data.box.y, width: data.box.w, height: data.box.h, scale: 1 } })
      await b.evaluate(`document.querySelector('#${id} .ab').classList.remove('no-text')`)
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
        const row = { lang, frame: id, text: it.text, cls: it.cls, size: it.size, contrast: Number(c.toFixed(2)) }
        report.contrast.lowest.push(row)
        const pf = report.perFrame[id] ??= { minContrast: 99, minSize: 99 }
        pf.minContrast = Math.min(pf.minContrast, row.contrast); pf.minSize = Math.min(pf.minSize, it.size)
        if (c < report.contrast.threshold) report.contrast.failures.push(row)
      }
    }
  }
  report.minTextSize = Math.min(...Object.values(report.perFrame).map(f => f.minSize))
  check(`minimum rendered text size ≥ 12 px (${report.minTextSize})`, report.minTextSize >= 12, report.minTextSize)
  report.contrast.lowest = report.contrast.lowest.sort((p, q) => p.contrast - q.contrast).slice(0, 15)
  check(`text contrast ≥ 4.5:1 for every measured text element (${report.contrast.measured})`, report.contrast.failures.length === 0, report.contrast.failures.slice(0, 25))

  // ---- 4. home.html ----
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    await b.viewport(w, h)
    await b.send('Emulation.setEmulatedMedia', { features: [] })
    await b.send('Page.navigate', { url: pathToFileURL(path.join(dir, 'home.html')).href })
    await b.wait("document.readyState === 'complete'"); await sleep(600)
    const o = await b.evaluate('document.documentElement.scrollWidth - innerWidth')
    const height = await b.evaluate('document.documentElement.scrollHeight')
    check(`home.html ${w}×${h}: no horizontal overflow (page ${height}px = ${(height / h).toFixed(1)} screens)`, o <= 0, { overflow: o, height })
    if (w === 1440) {
      const top = await b.evaluate("document.querySelector('.sb-scene__track').getBoundingClientRect().top + scrollY")
      const len = await b.evaluate("document.querySelector('.sb-scene__track').offsetHeight - document.querySelector('.sb-scene__track .sb-stage').offsetHeight")
      for (const f of [0, .25, .5, .75, 1]) {
        await b.evaluate(`scrollTo({ top: ${top} - 68 + ${len} * ${f}, behavior: 'instant' })`); await sleep(250)
        const s = await b.evaluate(`(() => { const st = document.querySelector('.sb-scene__track .sb-stage'), r = st.getBoundingClientRect(); return { k: Number(getComputedStyle(st).getPropertyValue('--k')), top: Math.round(r.top) } })()`)
        report.scene.push({ fraction: f, ...s })
      }
      const ks = report.scene.map(s => s.k)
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
  fs.writeFileSync(path.join(dir, 'verification.json'), JSON.stringify(report, null, 2) + '\n')
}
console.log(JSON.stringify({ checks: report.checks.length, failed: report.checks.filter(c => !c.pass).map(c => c.name), measured: report.contrast.measured, lowest: report.contrast.lowest.slice(0, 8) }, null, 1))
if (report.checks.some(c => !c.pass)) process.exitCode = 1
