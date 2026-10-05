// Focused verification of revision 3 (with the 3b and 3c corrections). Run from the repository root after build-r3.mjs:
//   SB_R3_SCOPE=nessebar node docs/storyboard/tools/verify-r3.mjs → verification-nessebar-approved.json
// (verification-revision-3.json and verification-revision-3b.json are the unchanged reports of 34720ad and 8f007a6.)
// General checks (verbatim copy, BayMap geometry, artboard contrast, coast scene, pause → night) run through
//   SB_INDEX=index-r3.html SB_HOME=home-r3.html SB_REPORT=verification-revision-3-general.json node docs/storyboard/tools/verify.mjs
// Historical reports remain unchanged. Current Nessebar criteria follow the owner's 2026-10-05 decision.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { browser, sleep } from '../../creative-pass/browser.mjs'
import { destinations, groupLabel, nessebar, rejectedNessebar, attempts, handoffSpan } from './build-r3.mjs'
import { copy } from './build.mjs'

const repo = process.cwd(), dir = path.join(repo, 'docs/storyboard')
const focusedNessebar = process.env.SB_R3_SCOPE === 'nessebar'
if (process.env.SB_R3_SCOPE && !focusedNessebar) throw Error('Unknown scope; use nessebar or omit SB_R3_SCOPE')
const reportPath = path.resolve(dir, process.env.SB_R3_REPORT || 'verification-nessebar-approved.json')
if (fs.existsSync(reportPath)) throw Error('Refusing to overwrite evidence: ' + reportPath)
const report = { date: new Date().toISOString(), inputs: { page: 'home-r3.html', scope: focusedNessebar ? 'approved Nessebar interlude only' : 'revision 3 focused checks', ownerDecision: '2026-10-05: final type-only interlude, not whole-homepage approval or implementation authorization', nessebarGeometry: 'no drawing in the live interlude; rejected attempts remain historical evidence only' }, checks: [], measurements: {}, samples: {} }
const check = (group, name, status, actual) => { const s = status === true ? 'pass' : status === false ? 'fail' : status; report.checks.push({ group, name, status: s, ...(s === 'pass' ? {} : { actual }) }); if (s !== 'pass') console.error(s.toUpperCase(), name, JSON.stringify(actual)?.slice(0, 500)) }
const lum = ([r, g, b]) => [r, g, b].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
const round = n => Number(Number(n).toFixed(2))
const inter = (a, b) => a && b ? Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)) : 0

// ---- Nessebar: current approved type-only composition ----
{
  const home = fs.readFileSync(path.join(dir, 'home-r3.html'), 'utf8')
  const storyHtml = home.slice(home.indexOf('<section class="sb-story'), home.indexOf('</section>', home.indexOf('<section class="sb-story')))
  const drawing = storyHtml.replace(/<svg class="sb-arrow"[\s\S]*?<\/svg>/g, '')
  check('nessebar', 'approved type-only interlude: no illustration or outline of any revision (link arrow retained)', storyHtml.includes('ns-story--type') && !/<svg|<path/i.test(drawing) && !storyHtml.includes(rejectedNessebar) && !storyHtml.includes(nessebar.peninsula), null)
  check('nessebar', 'no reference pixels, raster images, map labels, roads or POIs in the interlude', !/<image|<img|google|maps\.|<text|data:image/i.test(storyHtml), null)
  check('nessebar', 'the aerial reference is not in the repository', !fs.readdirSync(dir, { recursive: true }).some(n => /nessebar-aerial/i.test(String(n))), null)
  const viewer = fs.readFileSync(path.join(dir, 'index-r3.html'), 'utf8')
  check('nessebar', 'current viewer has neutral interlude labels and explicitly limits approval to this composition', !/fallback candidate|not approved.*type-only/i.test(viewer) && viewer.includes('Nessebar interlude') && viewer.includes('whole homepage not approved'), null)
}
// Shape analysis of a path sampled in the browser. Same thresholds as revision 3 for elongation, causeway,
// asymmetry and ellipse; new explicit tests for the harbour lobe and the southern indentation. The rejected
// rounded outline is analysed as a control, so the tests are shown to discriminate.
function analyse(pts) {
  const xs = pts.map(p => p[0]), minX = Math.min(...xs), maxX = Math.max(...xs)
  const poly = [...pts, pts[0]]
  const hits = x => { const ys = []; for (let i = 0; i < poly.length - 1; i++) { const [x1, y1] = poly[i], [x2, y2] = poly[i + 1]; if ((x1 <= x && x2 > x) || (x2 <= x && x1 > x)) ys.push(y1 + (x - x1) / (x2 - x1) * (y2 - y1)) } return ys }
  const cols = Array.from({ length: 300 }, (_, i) => minX + (i + .5) * (maxX - minX) / 300).map(x => { const ys = hits(x); return { x, top: Math.min(...ys), bottom: Math.max(...ys), ext: ys.length ? Math.max(...ys) - Math.min(...ys) : 0 } })
  const maxExt = Math.max(...cols.map(c => c.ext))
  const junction = cols.find(c => c.ext >= .35 * maxExt).x
  const causewayCols = cols.filter(c => c.x < junction && c.x > minX + (junction - minX) * .05).map(c => c.ext).sort((p, q) => p - q)
  const causeway = causewayCols.length ? causewayCols[Math.floor(causewayCols.length / 2)] : 0
  const body = pts.filter(p => p[0] >= junction), bx = body.map(p => p[0]), by = body.map(p => p[1])
  const W = Math.max(...bx) - Math.min(...bx), H = Math.max(...by) - Math.min(...by), top = Math.min(...by), bottom = Math.max(...by)
  const mid = (top + bottom) / 2, cx = (Math.max(...bx) + Math.min(...bx)) / 2
  const inner = cols.filter(c => c.x > junction + W * .05 && c.x < junction + W * .95)
  const asym = inner.reduce((s, c) => s + Math.abs((mid - c.top) - (c.bottom - mid)), 0) / inner.length / H
  const dev = Math.max(...body.map(([x, y]) => Math.abs(Math.hypot((x - cx) / (W / 2), (y - mid) / (H / 2)) - 1)))
  const south = inner.filter(c => c.x > cx - W * .1).map(c => c.bottom).sort((p, q) => p - q)
  const southMedian = south[Math.floor(south.length / 2)]
  const lowest = body.reduce((m, p) => p[1] > m[1] ? p : m)
  const lobeDepth = (lowest[1] - southMedian) / H
  const area = ps => Math.abs(ps.reduce((s, p, i) => { const q = ps[(i + 1) % ps.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0)) / 2
  const hull = (() => {
    const ps = [...body].sort((p, q) => p[0] - q[0] || p[1] - q[1]), cr = (o, a2, b2) => (a2[0] - o[0]) * (b2[1] - o[1]) - (a2[1] - o[1]) * (b2[0] - o[0]), lo = [], up = []
    for (const p of ps) { while (lo.length > 1 && cr(lo.at(-2), lo.at(-1), p) <= 0) lo.pop(); lo.push(p) }
    for (const p of ps.reverse()) { while (up.length > 1 && cr(up.at(-2), up.at(-1), p) <= 0) up.pop(); up.push(p) }
    return [...lo.slice(0, -1), ...up.slice(0, -1)]
  })()
  const solidity = area(body) / area(hull)
  const bodyCols = cols.filter(c => c.x >= junction).map(c => c.ext).sort((p, q) => p - q)
  const medianWidth = bodyCols[Math.floor(bodyCols.length / 2)]
  return { W: round(W), H: round(H), bboxRatio: round(W / H), medianWidth: round(medianWidth), ratio: round(W / medianWidth), causeway: round(causeway), causewayRatio: round(causeway / H), asym: round(asym), ellipseDeviation: round(dev), lobe: { x: round(lowest[0]), inWesternHalf: lowest[0] < cx, depthBelowSouthShore: round(lobeDepth) }, solidity: round(solidity), eastTip: round(Math.max(...bx)) }
}
const identity = (g, record) => {
  const tests = [
    [`main body longer east–west than north–south (length ${g.W} / median cross-section ${g.medianWidth} = ${g.ratio} : 1; needs > 1.4; bounding box incl. the harbour lobe ${g.bboxRatio} : 1)`, g.ratio > 1.4],
    [`western causeway narrower than the body (${g.causewayRatio} of the body height; needs < 0.4)`, g.causeway > 0 && g.causewayRatio < .4],
    [`northern and southern shores visibly asymmetric (mean half-width difference ${Math.round(g.asym * 100)}% of the height; needs ≥ 10%)`, g.asym >= .1],
    [`not an ellipse or capsule (max deviation from the fitted ellipse ${g.ellipseDeviation}; needs ≥ 0.15)`, g.ellipseDeviation >= .15],
    [`south-western harbour projection (lowest point in the western half, ${Math.round(g.lobe.depthBelowSouthShore * 100)}% of the height below the south shore; needs ≥ 20%)`, g.lobe.inWesternHalf && g.lobe.depthBelowSouthShore >= .2],
    [`principal southern indentation (solidity ${g.solidity}: area / convex hull; needs ≤ 0.92)`, g.solidity <= .92],
  ]
  if (record) for (const [name, pass] of tests) check('nessebar', name, pass, g)
  return tests.map(([, pass]) => pass)
}

// ---- Live pages ----
const css = fs.readFileSync(path.join(dir, 'storyboard-r3.css'), 'utf8')
const failurePage = focusedNessebar ? null : (() => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-r3-fail-'))
  const html = fs.readFileSync(path.join(dir, 'home-r3.html'), 'utf8').replace('<head>', `<head><base href="${pathToFileURL(dir).href}/">`).replace('<link rel="stylesheet" href="storyboard-r3.css">', `<style>${css.replace('@supports (animation-timeline: scroll())', '@supports (animation-timeline: unsupported-timeline-for-test())')}</style>`)
  fs.writeFileSync(path.join(tmp, 'failure.html'), html); return path.join(tmp, 'failure.html')
})()
const b = await browser()
const ready = 'document.fonts.ready.then(() => Promise.all([...document.images].filter(i => i.offsetWidth).map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r }))))'
// Via about:blank so a same-URL #bg navigation is a real load (a fragment navigation would keep test styles).
const open = async (file, w, h, lang) => { await b.viewport(w, h); await b.send('Page.navigate', { url: 'about:blank' }); await sleep(50); await b.send('Page.navigate', { url: pathToFileURL(file).href + (lang === 'bg' ? '#bg' : '') }); await b.wait("document.readyState === 'complete'"); await b.evaluate(ready); await sleep(1300) }
const svh = n => b.evaluate(`(() => { const d = document.createElement('div'); d.style.height = '${n}svh'; document.body.append(d); const h = d.offsetHeight; d.remove(); return h })()`)
const R = 'r => r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null'
const state = `(() => { const R = ${R}, q = s => document.querySelector(s), op = el => { let o = 1; for (let n = el; n && n !== document.documentElement; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return o };
  const vis = el => el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const comp = q('.cp-compass'), mark = q('.cp-mark'), group = q('.cp-group');
  const texts = [...document.querySelectorAll('.cp-hero :is(.sb-hero__eyebrow, .sb-hero__line > span, .sb-hero__body, .sb-hero__actions a)')].filter(vis).map(el => { const line = el.parentElement.classList.contains('sb-hero__line'), range = document.createRange(); range.selectNodeContents(el);
    let r = el.tagName === 'A' ? el.getBoundingClientRect() : range.getBoundingClientRect(); if (line) { const c = el.parentElement.getBoundingClientRect(); const y0 = Math.max(r.top, c.top), y1 = Math.min(r.bottom, c.bottom); r = { left: r.left, top: y0, width: r.width, height: Math.max(0, y1 - y0) } }
    return { el: el.className || 'heading line', r: R(r), o: op(el) } }).filter(t => t.r.w * t.r.h > 0);
  return { h: Number(getComputedStyle(q('.sb-root')).getPropertyValue('--h')), scroll: scrollY, compass: vis(comp) ? { r: R(comp.getBoundingClientRect()), o: op(comp) } : { r: null, o: 0 }, group: vis(group) ? R(group.getBoundingClientRect()) : null,
    hero: R(q('.cp-hero').getBoundingClientRect()), mark: { r: R(mark.getBoundingClientRect()), o: op(mark) }, needle: getComputedStyle(q('.cp-needle')).rotate,
    labels: [...document.querySelectorAll('.cp-label')].map(el => ({ dir: el.dataset.dir, r: R(el.getBoundingClientRect()), o: vis(el) ? op(el) : 0 })), texts, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth } })()`
// Text contrast against the rendered background with the text hidden (as verify.mjs).
async function textContrast(selector) {
  const items = await b.evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].filter(e => e.getClientRects().length).flatMap(el => { const out = [];
    for (const node of [...el.querySelectorAll('*'), el].flatMap(e => [...e.childNodes]).filter(n => n.nodeType === 3 && n.textContent.trim() && n.parentElement.getClientRects().length)) { const range = document.createRange(); range.selectNodeContents(node);
      for (const r of range.getClientRects()) if (r.width > 3 && r.top >= 0 && r.bottom <= innerHeight) out.push({ text: node.textContent.trim().slice(0, 30), color: getComputedStyle(node.parentElement).color.match(/[0-9.]+/g).slice(0, 3).map(Number), x: r.left, y: r.top, w: r.width, h: r.height }) }
    return out })`)
  await b.evaluate(`document.head.append(Object.assign(document.createElement('style'), { id: 'no-text', textContent: '*{color:transparent !important;-webkit-text-fill-color:transparent !important}' }))`)
  const shot = await b.send('Page.captureScreenshot', { format: 'png' })
  await b.evaluate("document.getElementById('no-text').remove()")
  const { data: px, info } = await sharp(Buffer.from(shot.data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  return items.map(it => { const ls = []; for (let y = Math.max(0, Math.floor(it.y)); y < Math.min(info.height, it.y + it.h); y += 2) for (let x = Math.max(0, Math.floor(it.x)); x < Math.min(info.width, it.x + it.w); x += 2) { const i = (y * info.width + x) * 3; ls.push(lum([px[i], px[i + 1], px[i + 2]])) }
    ls.sort((p, q) => p - q); const tl = lum(it.color); return { text: it.text, contrast: round(ratio(tl, tl > .18 ? ls[Math.floor((ls.length - 1) * .95)] : ls[Math.floor((ls.length - 1) * .05)])) } })
}
// Classify the photograph under the compass (compass group hidden): sea = blue/teal water pixels.
async function seaFraction(centre, radius) {
  await b.evaluate("document.head.append(Object.assign(document.createElement('style'), { id: 'no-cp', textContent: '.cp-layer{visibility:hidden !important}' }))")
  const shot = await b.send('Page.captureScreenshot', { format: 'png' })
  await b.evaluate("document.getElementById('no-cp').remove()")
  const { data: px, info } = await sharp(Buffer.from(shot.data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  let sea = 0, all = 0
  for (let y = Math.round(centre[1] - radius); y < centre[1] + radius; y += 2) for (let x = Math.round(centre[0] - radius); x < centre[0] + radius; x += 2) {
    if (x < 0 || y < 0 || x >= info.width || y >= info.height || Math.hypot(x - centre[0], y - centre[1]) > radius) continue
    const i = (y * info.width + x) * 3, [r, g, bl] = [px[i], px[i + 1], px[i + 2]]; all++
    if (bl > r + 35 && g > r + 10) sea++
  }
  return all ? sea / all : 0
}
async function verifyApprovedInterlude(w, h, lang) {
  const tag = `${lang}/${w}`, file = path.join(dir, 'home-r3.html')
  await b.send('Emulation.setScrollbarsHidden', { hidden: true })
  await open(file, w, h, lang)
  const ns = await b.evaluate(`(() => {
    const s=document.querySelector('.sb-story'); s.scrollIntoView({block:'start',behavior:'instant'});
    const title=s.querySelector('.ns-title'), p=s.querySelector('.sb-story__body p'), a=s.querySelector('.sb-link'), eyebrow=s.querySelector('.sb-eyebrow');
    const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}}, sr=rect(s);
    const visible=e=>e.getClientRects().length&&getComputedStyle(e).display!=='none';
    const texts=[...s.querySelectorAll('.sb-eyebrow,.ns-title,p,.sb-link')].filter(visible).map(e=>({text:e.innerText,fontSize:parseFloat(getComputedStyle(e).fontSize),lineHeight:getComputedStyle(e).lineHeight,...rect(e)}));
    const glyphs=[...s.querySelectorAll('*')].flatMap(e=>[...e.childNodes]).filter(n=>n.nodeType===3&&n.textContent.trim()&&visible(n.parentElement)).flatMap(n=>{const r=document.createRange();r.selectNodeContents(n);return [...r.getClientRects()].map(x=>({text:n.textContent.trim(),left:x.left,right:x.right,top:x.top,bottom:x.bottom}))});
    const d=document.documentElement, c=getComputedStyle(a), tc=getComputedStyle(title), pc=getComputedStyle(p);
    return {viewport:{scrollWidth:d.scrollWidth,clientWidth:d.clientWidth,innerWidth,scale:visualViewport.scale},section:sr,texts,glyphs,
      copy:{label:eyebrow.querySelector('[data-l="${lang}"]').textContent,title:[...title.querySelector('[data-l="${lang}"]').children].map(e=>e.textContent).join(' '),body:p.querySelector('[data-l="${lang}"]').textContent,action:a.querySelector('[data-l="${lang}"]').textContent,href:a.getAttribute('href')},
      hierarchy:{headline:parseFloat(tc.fontSize),paragraph:parseFloat(pc.fontSize),link:parseFloat(c.fontSize),eyebrow:rect(eyebrow).top,title:rect(title).top,body:rect(p).top,action:rect(a).top},
      underline:{style:c.borderBottomStyle,width:parseFloat(c.borderBottomWidth),color:c.borderBottomColor},drawings:[...s.querySelectorAll('svg')].filter(e=>!e.classList.contains('sb-arrow')).length,
      nextSection:s.nextElementSibling.className,background:getComputedStyle(s).backgroundImage,eveningBackground:getComputedStyle(s.nextElementSibling).backgroundColor}
  })()`)
  report.measurements[tag] = ns
  const expected = Object.fromEntries(['label','title','body','action'].map(key=>[key,copy['story.'+key][lang]]))
  check('nessebar', `${tag}: exact existing BG/EN copy and unchanged prototype link destination`, Object.entries(expected).every(([key,value])=>ns.copy[key]===value)&&ns.copy.href==='#', ns.copy)
  check('nessebar', `${tag}: headline dominant within interlude, clear reading hierarchy`, ns.hierarchy.headline>ns.hierarchy.paragraph*2&&ns.hierarchy.headline>ns.hierarchy.link*2&&ns.hierarchy.eyebrow<ns.hierarchy.title&&ns.hierarchy.body<ns.hierarchy.action&&(w>=1024||ns.hierarchy.title<ns.hierarchy.body), ns.hierarchy)
  check('nessebar', `${tag}: all visible text at least 12 px, no glyph clipping or horizontal overflow`, ns.texts.every(t=>t.fontSize>=12)&&ns.glyphs.length>0&&ns.glyphs.every(r=>r.left>=-1&&r.right<=w+1&&r.top>=ns.section.top-1&&r.bottom<=ns.section.bottom+1)&&ns.viewport.scrollWidth<=ns.viewport.clientWidth+1&&ns.viewport.clientWidth===w&&ns.viewport.innerWidth===w&&Math.abs(ns.viewport.scale-1)<.001, ns)
  check('nessebar', `${tag}: no decorative contour; intended link underline preserved; evening follows`, ns.drawings===0&&ns.underline.style==='solid'&&ns.underline.width>=1&&ns.nextSection.includes('sb-evening'), ns)
  const contrasts=await textContrast('.sb-story :is(.sb-eyebrow,.ns-title,p,.sb-link)')
  report.measurements[tag].renderedTextContrast=contrasts
  check('nessebar', `${tag}: rendered dusk text and link contrast at least 4.5:1`, contrasts.length>3&&contrasts.every(c=>c.contrast>=4.5), contrasts)
  await b.key('Tab'); await b.evaluate("document.querySelector('.sb-story .sb-link').focus({preventScroll:true})")
  const focus=await b.evaluate(`(()=>{const a=document.activeElement,c=getComputedStyle(a),r=a.getBoundingClientRect();return {link:a.matches('.sb-story .sb-link'),focusVisible:a.matches(':focus-visible'),outline:c.outlineStyle,width:parseFloat(c.outlineWidth),color:c.outlineColor,top:r.top,bottom:r.bottom,left:r.left,right:r.right}})()`)
  // Native outline:auto is painted by Chrome; computed color/width alone cannot establish visibility.
  // Compare the rendered outer ring with the same pixels after blur (no new evidence image).
  const scroll=await b.evaluate('({x:scrollX,y:scrollY})')
  const clip={x:Math.floor(focus.left+scroll.x)-4,y:Math.floor(focus.top+scroll.y)-4,width:Math.ceil(focus.right-focus.left)+8,height:Math.ceil(focus.bottom-focus.top)+8,scale:1}
  const focused=await sharp(Buffer.from((await b.send('Page.captureScreenshot',{format:'png',clip})).data,'base64')).removeAlpha().raw().toBuffer({resolveWithObject:true})
  await b.evaluate('document.activeElement.blur()')
  const unfocused=await sharp(Buffer.from((await b.send('Page.captureScreenshot',{format:'png',clip})).data,'base64')).removeAlpha().raw().toBuffer()
  const ring=[]
  for(let y=0;y<focused.info.height;y++)for(let x=0;x<focused.info.width;x++){
    if(x>=4&&x<focused.info.width-4&&y>=4&&y<focused.info.height-4)continue
    const i=(y*focused.info.width+x)*3,A=[...focused.data.subarray(i,i+3)],B=[...unfocused.subarray(i,i+3)]
    if(A.some((v,k)=>Math.abs(v-B[k])>8))ring.push(ratio(lum(A),lum(B)))
  }
  focus.paintedRing={changedOuterPixels:ring.length,pixelsAtLeast3to1:ring.filter(r=>r>=3).length,maxContrast:ring.length?round(Math.max(...ring)):null,method:'Focused versus blurred outer 4 px ring, same rendered dusk background'}
  report.measurements[tag].keyboardFocus=focus
  check('nessebar', `${tag}: keyboard focus ring visibly painted and within viewport`, focus.link&&focus.focusVisible&&focus.outline!=='none'&&focus.width>0&&focus.paintedRing.pixelsAtLeast3to1>=20&&focus.top>=68&&focus.bottom<=h&&focus.left>=4&&focus.right<=w-4, focus)
  // Actual scrolling in both directions; geometry is diagnostic, not a visual-smoothness assertion.
  const positions=await b.evaluate(`(()=>{const s=document.querySelector('.sb-story'),e=document.querySelector('.sb-evening'),c=e.querySelector('.sb-evening__copy');return {start:s.offsetTop,boundary:e.offsetTop,eveningCopy:c.getBoundingClientRect().top+scrollY}})()`)
  const samples=[]
  for(const y of [positions.start,positions.boundary-h*.6,positions.boundary-180,positions.eveningCopy-120,positions.boundary-180,positions.start]){
    await b.evaluate(`scrollTo({top:${y},behavior:'instant'})`);await sleep(100)
    samples.push(await b.evaluate("({scrollY,scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth})"))
  }
  report.samples[tag]={positions,scrollTraversal:samples,visualJudgment:'not determined by automated geometry or a row-by-row pixel statistic; inspect the scrollable page',motionSmoothness:'unmeasured without video'}
  await b.evaluate("document.querySelector('.sb-evening__copy').scrollIntoView({block:'center',behavior:'instant'})")
  const eveningContrast=await textContrast('.sb-evening h2')
  report.measurements[tag].eveningHeadingContrast=eveningContrast
  check('nessebar', `${tag}: evening heading readable, rendered contrast at least 4.5:1`, eveningContrast.length>=2&&eveningContrast.every(c=>c.contrast>=4.5), eveningContrast)
  if(process.env.SB_R3_CAPTURES==='1'&&((w===1440&&lang==='bg')||(w===390&&lang==='en'))){
    await b.evaluate(`scrollTo({top:${positions.start+80},behavior:'instant'});document.activeElement.blur()`);await sleep(100)
    const name=`frames/nessebar-approved-${lang}-${w}.jpg`, destination=path.join(dir,name)
    if(fs.existsSync(destination))throw Error('Refusing to overwrite capture: '+destination)
    const shot=await b.send('Page.captureScreenshot',{format:'jpeg',quality:78,captureBeyondViewport:false})
    fs.writeFileSync(destination,Buffer.from(shot.data,'base64'))
    report.measurements[tag].capture=name
  }
}
try {
  report.browser = (await b.send('Browser.getVersion')).product
  if (focusedNessebar) {
    report.settings={dpr:1,throttling:'none',viewports:'390x844 mobile:true; 1440x900 mobile:false; CDP exact CSS viewport, scrollbar chrome hidden without hiding overflow',contrastMethod:'Existing rendered-background screenshot sampler, glyphs hidden; 95th-percentile background luminance beneath light text; not field data',linkLimitation:'Existing static prototype href="#" is preserved; no application destination is wired by this decision sync'}
    for(const [w,h]of [[390,844],[1440,900]])for(const lang of ['bg','en'])await verifyApprovedInterlude(w,h,lang)
  } else {
  {
    await b.send('Page.navigate', { url: 'about:blank' }); await sleep(100)
    const sample = d => b.evaluate(`(() => { const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path'); p.setAttribute('d', ${JSON.stringify(d)}); svg.append(p); document.body.append(svg); const L = p.getTotalLength(), out = []; for (let i = 0; i <= 2400; i++) { const q = p.getPointAtLength(L * i / 2400); out.push([q.x, q.y]) } svg.remove(); return out })()`)
    // Recorded for transparency only: the attempts' shape metrics passed, but the owner's visual criteria
    // did not, which is why metrics alone are not sufficient. No check claims the illustration is fulfilled.
    const g = analyse(await sample(nessebar.peninsula)), old = analyse(await sample(rejectedNessebar))
    report.measurements['attempts: shared peninsula path (rejected visually)'] = { ...g, metricTests: identity(g, false), anchors: nessebar.anchorCount }
    report.measurements['rounded outline of revisions 1–3 (rejected; control)'] = { ...old, metricTests: identity(old, false) }
    // The attempts' size, margins and contrast at 1440, from their artboards (1440 × 900).
    await b.viewport(1900, 1000)
    await b.send('Page.navigate', { url: pathToFileURL(path.join(dir, 'index-r3.html')).href }); await b.wait("document.readyState === 'complete'")
    await b.evaluate("document.head.append(Object.assign(document.createElement('style'), { textContent: '.ab{--z:1 !important}' }))"); await b.evaluate(ready); await sleep(400)
    for (const [frame, id] of [['d-n3', 'a1'], ['d-n2', 'a2']]) {
      const m = await b.evaluate(`(() => { const ab = document.querySelector('.ab[data-frame="${frame}"]'), A = ab.getBoundingClientRect(), svg = ab.querySelector('.ns-map'), r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, k = r.width / vb.width;
        const land = getComputedStyle(svg.querySelector('.ns-land')).fill, coast = getComputedStyle(svg.querySelector('.ns-coast')).stroke;
        const P = (x, y) => [A.left + scrollX + (r.left - A.left) + (x - vb.x) * k, A.top + scrollY + (r.top - A.top) + (y - vb.y) * k];
        return { box: { x: r.left - A.left, y: r.top - A.top - 68, w: r.width, h: r.height }, land, coast, landPt: P(760, 230), seaPt: P(700, 440), abTop: A.top + scrollY, abLeft: A.left + scrollX } })()`)
      const px = async ([x, y]) => { const shot = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: Math.round(x), y: Math.round(y), width: 1, height: 1, scale: 1 } }); const { data } = await sharp(Buffer.from(shot.data, 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true }); return [data[0], data[1], data[2]] }
      const landRgb = await px(m.landPt), seaRgb = await px(m.seaPt), coastRgb = m.coast.match(/[0-9.]+/g).slice(0, 3).map(Number)
      report.measurements[`attempt ${id} at 1440`] = { note: attempts[id].note, widthOfViewport: round(m.box.w / 1440), marginLeft: round(m.box.x / 1440), marginRight: round((1440 - m.box.x - m.box.w) / 1440), heightPx: Math.round(m.box.h), landVsSea: round(ratio(lum(landRgb), lum(seaRgb))), coastlineVsSea: round(ratio(lum(coastRgb), lum(seaRgb))), verdict: 'rejected on visual inspection' }
    }
  }
  // Load entrance, timed: the real CSS animation sampled through the Animation API.
  {
    await open(path.join(dir, 'home-r3.html'), 1440, 900, 'en')
    const timing = await b.evaluate("(() => { const a = document.getAnimations().find(x => x.animationName === 'cp-open'); return a ? { end: a.effect.getComputedTiming().endTime, duration: a.effect.getComputedTiming().duration } : null })()")
    const samples = []
    for (const t of [0, 100, 212, 300, 425, 637, 850]) {
      samples.push(await b.evaluate(`(() => { const a = document.getAnimations().find(x => x.animationName === 'cp-open'); a.pause(); a.currentTime = ${t}; const q = s => document.querySelector(s), m = q('.cp-hero .sb-hero__media'), r = m.getBoundingClientRect(), clip = getComputedStyle(m).clipPath.match(/[0-9.]+/g).map(Number), img = [...document.querySelectorAll('.cp-hero .sb-hero__img')].find(i => i.offsetWidth);
        const band = r.height * (1 - (clip[0] + clip[2]) / 100); return { t: ${t}, o: Number(getComputedStyle(q('.sb-root')).getPropertyValue('--o')), visiblePanorama: Math.round(band), imageLoaded: !!(img && img.complete && img.naturalWidth), shade: Number(getComputedStyle(q('.cp-hero .sb-hero__shade')).opacity).toFixed(2), heading: (q('.sb-hero__line:first-child > span').getBoundingClientRect().top - q('.sb-hero__line:first-child').getBoundingClientRect().top).toFixed(1), body: getComputedStyle(q('.sb-hero__body')).opacity, actions: getComputedStyle(q('.sb-hero__actions')).opacity, compass: Number(getComputedStyle(q('.cp-group')).opacity).toFixed(2) } })()`))
    }
    await b.evaluate("document.getAnimations().find(x => x.animationName === 'cp-open').finish()")
    report.samples['load entrance (timed)'] = samples
    check('motion', `load entrance is a ${timing?.duration} ms time-based animation that settles at ${timing?.end} ms`, timing && timing.end === 850, timing)
    check('motion', `panorama exists from the first frame (t = 0: ${samples[0].visiblePanorama} px of photograph visible, image loaded)`, samples[0].imageLoaded && samples[0].visiblePanorama > 150, samples[0])
    check('motion', 'hero text appears during the entrance and is complete at 850 ms', samples.at(-1).o === 1 && samples.at(-1).body === '1' && samples.at(-1).actions === '1' && Math.abs(Number(samples.at(-1).heading)) < .5 && samples.some(x => x.t < 850 && Number(x.body) > 0), samples)
    // Scroll is available immediately: scroll during the opening and read the handoff progress.
    await b.send('Page.navigate', { url: 'about:blank' }); await sleep(50)
    await b.send('Page.navigate', { url: pathToFileURL(path.join(dir, 'home-r3.html')).href })
    await b.wait("document.getAnimations().some(x => x.animationName === 'cp-open')", 5000)
    const early = await b.evaluate("(() => { const a = document.getAnimations().find(x => x.animationName === 'cp-open'); const t = a ? a.currentTime : null; scrollTo({ top: 150, behavior: 'instant' }); return new Promise(r => requestAnimationFrame(() => r({ openingTime: t, scrollY, h: Number(getComputedStyle(document.querySelector('.sb-root')).getPropertyValue('--h')), heroTop: Math.round(document.querySelector('.cp-hero').getBoundingClientRect().top) }))) })()")
    report.samples['scroll during the opening'] = early
    check('motion', `scrolling is available immediately (scrolled to ${early.scrollY} px while the opening was at ${Math.round(early.openingTime)} ms); the hero moves with the page (no pin)`, early.scrollY === 150 && early.openingTime !== null && early.openingTime < 850 && early.h > 0 && early.heroTop === 68 - 150, early)
  }

  for (const [w, h, kind, lang] of [[1440, 900, 'd', 'en'], [1440, 900, 'd', 'bg'], [390, 844, 'm', 'en'], [390, 844, 'm', 'bg'], [768, 1024, 'm', 'bg'], [1920, 1080, 'd', 'bg']]) {
    const tag = `${w} ${lang.toUpperCase()}`, spot = w === 768 || w === 1920
    await open(path.join(dir, 'home-r3.html'), w, h, lang)
    const s0 = await b.evaluate(state)
    const c = s0.compass.r, centre = [c.x + c.w / 2, c.y + c.h / 2]
    // Placement
    const sea = await seaFraction(centre, c.w * .42)
    report.measurements[`${tag} sea under the dial`] = round(sea)
    if (kind === 'd') check('compass', `${tag}: dial predominantly over the sea (${Math.round(sea * 100)}% sea pixels under the dial)`, sea >= .7, sea)
    else if (w === 390) check('compass', `${tag}: with crop A the dial sits predominantly over water (${Math.round(sea * 100)}% sea pixels under the dial; needs ≥ 50%)`, sea >= .5, sea)
    else report.measurements[`${tag} placement note`] = 'tablet uses the mobile composition; spot check only'
    if (kind === 'd') check('compass', `${tag}: group on the right (centre at ${Math.round(centre[0] / w * 100)}% of the width), heading on the left`, centre[0] / w >= .7, centre[0] / w)
    const L = s0.labels, ring = l => ({ x: l.r.x - 6, y: l.r.y - 6, w: l.r.w + 12, h: l.r.h + 12 })
    const rightGap = w - Math.max(...L.map(l => l.r.x + l.r.w))
    report.measurements[`${tag} label clearance`] = { rightEdgeGap: Math.round(rightGap), leftEdgeGap: Math.round(Math.min(...L.map(l => l.r.x))), widest: Math.round(Math.max(...L.map(l => l.r.w))) }
    check('compass', `${tag}: four labels and their 3 px + 3 px focus outlines inside the viewport and below the header; right label ${Math.round(rightGap)} px from the edge`, L.length === 4 && L.every(l => { const r = ring(l); return r.x >= 0 && r.x + r.w <= w && r.y >= 68 && l.r.w >= 44 && l.r.h >= 44 }) && rightGap >= 24, L)
    const pairs = L.flatMap((a, i) => L.slice(i + 1).map(z => inter(a.r, z.r)))
    check('compass', `${tag}: destination targets ≥ 44 px and not overlapping`, pairs.every(a => a === 0), pairs)
    if (spot) {
      await open(path.join(dir, 'home.html'), w, h, lang)
      const r1Overflow = await b.evaluate('document.documentElement.scrollWidth - innerWidth')
      report.measurements[`${tag} overflow`] = { revision3: s0.overflow, revision1: r1Overflow, note: r1Overflow > 0 ? 'pre-existing in revision 1 (coast scene overview map), unchanged by revision 3' : '' }
      check('compass', `${tag} (spot check): no new horizontal overflow (revision 3 ${s0.overflow} px, revision 1 ${r1Overflow} px); compass elements inside the viewport; nothing crosses the heading`, s0.overflow <= Math.max(0, r1Overflow) && [c, ...L.map(l => l.r)].every(r => r.x >= 0 && r.x + r.w <= w) && s0.texts.every(t => [c, ...L.map(l => l.r)].every(r => inter(r, t.r) === 0)), { overflow: s0.overflow, r1Overflow })
      continue
    }

    // Opening: sample the 850 ms sequence by fixing --o (the timed animation is replaced for sampling).
    const openingCross = []
    for (const o of [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1]) {
      await b.evaluate(`(() => { let s = document.getElementById('fix-o'); if (!s) { s = document.createElement('style'); s.id = 'fix-o'; document.head.append(s) } s.textContent = '.sb-root[data-page]{animation:none !important;--o:${o} !important;--h:0 !important}' })()`); await sleep(60)
      const st = await b.evaluate(state)
      if (o === 0) check('compass', `${tag}: first frame of the opening shows the panorama (horizon band), not a navy frame`, await b.evaluate("(() => { const m = document.querySelector('.cp-hero .sb-hero__media'), r = m.getBoundingClientRect(); return getComputedStyle(m).clipPath.startsWith('inset') && r.height > 0 && [...document.querySelectorAll('.cp-hero .sb-hero__img')].some(i => i.offsetWidth && i.complete && i.naturalWidth) })()"), null)
      for (const t of st.texts.filter(t => t.o > .05)) for (const a of [st.compass.o > .05 ? st.compass.r : null, ...st.labels.filter(l => l.o > .05).map(l => l.r)].filter(Boolean)) if (inter(a, t.r) > 0) openingCross.push({ o, t: t.el })
    }
    await open(path.join(dir, 'home-r3.html'), w, h, lang) // fresh load: removing the override would replay the opening
    // Handoff: real scrolling.
    const total = await svh(handoffSpan[kind] * 100), samples = []
    for (let i = 0; i <= 50; i++) { await b.evaluate(`scrollTo({ top: ${total} * ${i / 50}, behavior: 'instant' })`); await sleep(40); samples.push(await b.evaluate(state)) }
    report.samples[tag] = samples.map(s => ({ h: round(s.h), y: Math.round(s.scroll), compass: round(s.compass.o), mark: round(s.mark.o) }))
    const handoffCross = samples.flatMap(s => s.texts.filter(t => t.o > .05).flatMap(t => [s.compass.o > .05 ? s.compass.r : null, ...s.labels.filter(l => l.o > .05).map(l => l.r)].filter(Boolean).filter(a => inter(a, t.r) > 0).map(() => ({ h: round(s.h), t: t.el }))))
    check('compass', `${tag}: heading, copy and actions never overlap the compass or a label (opening and handoff)`, openingCross.length + handoffCross.length === 0, [...openingCross, ...handoffCross].slice(0, 6))
    const none = samples.filter(s => Math.max(s.compass.o, s.mark.o) < .8)
    check('compass', `${tag}: no frame without a visible compass (max of compass and header mark ≥ 0.8 in ${samples.length} samples, lowest ${round(Math.min(...samples.map(s => Math.max(s.compass.o, s.mark.o))))})`, none.length === 0, none.map(s => ({ h: s.h, c: s.compass.o, m: s.mark.o })))
    const both = samples.filter(s => s.compass.o >= .5 && s.mark.o >= .5).map(s => s.scroll)
    const bothPx = both.length ? Math.max(...both) - Math.min(...both) + total / 50 : 0
    report.measurements[`${tag} both compasses ≥ 50% opacity`] = `${Math.round(bothPx)} px of scrolling`
    check('compass', `${tag}: two compasses at ≥ 50% opacity only briefly (${Math.round(bothPx)} px of scrolling ≤ 45 px)`, bothPx <= 45, bothPx)
    // No flight: the group's position relative to the hero changes by the local rise only.
    const rel = samples.filter(s => s.group && s.compass.o > .02).map(s => ({ dx: s.group.x - s.hero.x, dy: s.group.y - s.hero.y }))
    const drift = Math.max(...rel.map(r => Math.hypot(r.dx - rel[0].dx, r.dy - rel[0].dy)))
    check('compass', `${tag}: no flight across the screen (group moves ${Math.round(drift)} px relative to the photograph; ≤ 30 px)`, drift <= 30, drift)
    const overlapNeedle = samples.filter(s => s.compass.o > .02 && s.mark.o > .02).map(s => s.needle)
    check('compass', `${tag}: needle matches the header glyph's north-east angle during the overlap`, overlapNeedle.length > 0 && overlapNeedle.every(n => n === '45deg'), overlapNeedle)
    check('compass', `${tag}: completed state keeps only the header mark; brand, links and language controls unchanged`, samples.at(-1).compass.o === 0 && samples.at(-1).mark.o === 1, samples.at(-1))
    check('compass', `${tag}: no horizontal overflow in any sample`, samples.every(s => s.overflow <= 0), null)

    // Contrast at the settled position (top of the page).
    await b.evaluate('scrollTo({ top: 0, behavior: "instant" })'); await sleep(250)
    const lc = await textContrast('.cp-label')
    report.measurements[`${tag} label contrast`] = Math.min(...lc.map(x => x.contrast))
    check('compass', `${tag}: destination labels ≥ 4.5:1 (min ${Math.min(...lc.map(x => x.contrast))})`, lc.length >= 4 && lc.every(x => x.contrast >= 4.5), lc)
    {
      // Meaningful lines (rose and needle) against the actual pixels beneath them (sea + halo).
      const clip = { x: c.x, y: c.y, width: c.w, height: c.h, scale: 1 }
      await b.evaluate("document.querySelectorAll('.cp-orbit').forEach(e => e.style.visibility = 'hidden')")
      const A = await sharp(Buffer.from((await b.send('Page.captureScreenshot', { format: 'png', clip })).data, 'base64')).removeAlpha().raw().toBuffer()
      await b.evaluate("document.querySelectorAll('.cp-svg').forEach(e => e.style.visibility = 'hidden')")
      const B = await sharp(Buffer.from((await b.send('Page.captureScreenshot', { format: 'png', clip })).data, 'base64')).removeAlpha().raw().toBuffer()
      await b.evaluate("document.querySelectorAll('.cp-svg, .cp-orbit').forEach(e => e.style.visibility = '')")
      const rs = []; for (let i = 0; i < A.length; i += 3) { const la = lum([A[i], A[i + 1], A[i + 2]]), lb = lum([B[i], B[i + 1], B[i + 2]]); if (la - lb > .02) rs.push(ratio(la, lb)) }
      rs.sort((p, q) => p - q); const pct = q => round(rs[Math.floor((rs.length - 1) * q)])
      report.measurements[`${tag} compass lines vs sea (rose + needle)`] = { pixels: rs.length, p10: pct(.1), median: pct(.5), p90: pct(.9), method: 'pixels the dial makes lighter, against the same pixel (sea + halo) without the dial' }
      check('compass', `${tag}: meaningful compass lines ≥ 3:1 against the actual sea (median ${pct(.5)}:1)`, pct(.5) >= 3, report.measurements[`${tag} compass lines vs sea (rose + needle)`])
    }
    // Interaction priority: pointing only in the stable state; scroll owns the needle afterwards.
    // Keyboard modality first (as a keyboard user): programmatic focus alone does not match :focus-visible.
    await b.key('Tab'); await b.evaluate(`document.querySelector('.cp-label[data-dir="right"]').focus()`); await sleep(520)
    const pointed = await b.evaluate("({ rotate: getComputedStyle(document.querySelector('.cp-needle')).rotate, outline: getComputedStyle(document.activeElement).outlineStyle, url: location.href })")
    await b.evaluate(`scrollTo({ top: ${total} * .5, behavior: 'instant' })`); await sleep(250)
    const scrolled = await b.evaluate("getComputedStyle(document.querySelector('.cp-needle')).rotate")
    check('compass', `${tag}: focus points the needle in the stable state (${pointed.rotate}); once scrolling, scroll owns it (${scrolled})`, pointed.rotate === '90deg' && pointed.outline === 'solid' && !/discover/.test(pointed.url) && scrolled === '45deg', { pointed, scrolled })
    await b.evaluate('document.activeElement.blur(); scrollTo({ top: 0, behavior: "instant" })')
    check('compass', `${tag}: group label "${groupLabel[lang]}" on the destination links; compass SVG aria-hidden`, await b.evaluate(`(() => { const n = document.querySelector('.cp-dest'), l = document.getElementById(n.getAttribute('aria-labelledby')); return [...l.querySelectorAll('[data-l]')].some(s => s.offsetParent !== null || getComputedStyle(s).display !== 'none') && l.textContent.includes(${JSON.stringify(groupLabel[lang])}) && document.querySelector('.cp-compass').getAttribute('aria-hidden') === 'true' && [...n.querySelectorAll('a')].map(a => a.getAttribute('href')).join() === ${JSON.stringify(destinations.map(d => d.href).join())} })()`), null)

    // Reduced motion and initialization failure.
    for (const [kindName, file] of [['reduced motion', path.join(dir, 'home-r3.html')], ['initialization failure', failurePage]]) {
      if (kindName === 'reduced motion') await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
      await open(file, w, h, lang)
      const st = await b.evaluate("({ layer: getComputedStyle(document.querySelector('.cp-layer')).display, mark: getComputedStyle(document.querySelector('.cp-mark')).opacity, links: [...document.querySelectorAll('.cp-dest-static')].filter(n => n.offsetWidth).flatMap(n => [...n.querySelectorAll('a')].map(a => a.offsetHeight)), texts: [...document.querySelectorAll('.cp-hero :is(.sb-hero__eyebrow, .sb-hero__body, .sb-hero__actions)')].map(e => getComputedStyle(e).opacity) })")
      check('compass', `${tag}: ${kindName} shows the completed hero, the header mark and four static destination links`, st.layer === 'none' && st.mark === '1' && st.links.length === 4 && st.links.every(x => x >= 44) && st.texts.every(o => o === '1'), st)
      if (kindName === 'reduced motion') await b.send('Emulation.setEmulatedMedia', { features: [] })
    }

    await verifyApprovedInterlude(w, h, lang)
  }
  }
} finally {
  b.close()
  const by = s => report.checks.filter(c => c.status === s).length
  report.summary = { pass: by('pass'), fail: by('fail'), blocked: by('blocked'), total: report.checks.length }
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 1) + '\n')
  console.log(JSON.stringify(report.summary))
}
if (report.checks.some(c => c.status === 'fail')) process.exitCode = 1
