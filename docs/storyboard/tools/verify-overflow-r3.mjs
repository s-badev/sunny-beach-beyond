// Run from the repo root: node docs/storyboard/tools/verify-overflow-r3.mjs before|after|compare
// Live home-r3.html only. Existing Chrome/CDP helper; no dependency or application mutation.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { browser, sleep } from '../../creative-pass/browser.mjs'

const phase = process.argv[2]
if (!['before', 'after', 'compare'].includes(phase)) throw Error('Use before | after | compare (new task-specific reports only)')
const dir = path.resolve('docs/storyboard'), file = path.join(dir, 'home-r3.html')
const prefix = process.env.SB_OVERFLOW_PREFIX || 'overflow-r3'
const focusedNessebar = process.env.SB_OVERFLOW_SCOPE === 'nessebar'
if (process.env.SB_OVERFLOW_SCOPE && !focusedNessebar) throw Error('Unknown scope; use nessebar or omit SB_OVERFLOW_SCOPE')
if (focusedNessebar && phase !== 'after') throw Error('Focused recheck uses after only; historical before/compare evidence remains unchanged')
if (!/^[a-zA-Z0-9-]+$/.test(prefix)) throw Error('Evidence prefix must contain only letters, digits or hyphens')
if (phase === 'compare') {
  const before = JSON.parse(fs.readFileSync(path.join(dir, `${prefix}-before.json`), 'utf8'))
  const after = JSON.parse(fs.readFileSync(path.join(dir, `${prefix}-after.json`), 'utf8'))
  const checks = []
  for (const geometry of after.geometry) {
    const previous = before.geometry.find(g=>g.language===geometry.language&&g.mode===geometry.mode&&g.requestedWidth===geometry.requestedWidth)
    checks.push({ name: `${geometry.language}/${geometry.mode}/${geometry.requestedWidth}: map rect, SVG viewBox, paths and label rectangles unchanged`, pass: !!previous && JSON.stringify(previous) === JSON.stringify(geometry) })
    checks.push({ name: `${geometry.language}/${geometry.mode}/${geometry.requestedWidth}: all four destination names stay inside the CSS viewport`, pass: geometry.labels.length === 4 && geometry.labels.every(label=>label.left>=0&&label.right<=geometry.requestedWidth) })
  }
  checks.push({ name: 'all strict viewport/scroll samples pass', pass: after.rows.length===164&&after.rows.every(row=>row.pass) })
  checks.push({ name: 'horizontal scroll attempt cannot move the page', pass: after.rows.filter(row=>row.horizontalMovement!==undefined).length===6&&after.rows.filter(row=>row.horizontalMovement!==undefined).every(row=>row.horizontalMovement===0) })
  checks.push({ name: 'all measured keyboard focus outlines remain visible', pass: after.focus.length===6&&after.focus.every(row=>row.pass) })
  checks.push({ name: 'clipped overview contains no interactive controls', pass: after.focus.every(row=>row.overviewControls===0) })
  checks.push({ name: 'type-only Nessebar fallback retained', pass: fs.readFileSync(file,'utf8').includes('ns-story--type') })
  const output = path.join(dir, `${prefix}-integrity.json`)
  if (fs.existsSync(output)) throw Error('Refusing to overwrite evidence: '+output)
  const report = { checkedDate: '2026-10-05', method: 'Compare complete pre/post live geometry measurements; no screenshot-width inference', checks, pass: checks.filter(c=>c.pass).length, fail: checks.filter(c=>!c.pass).length }
  fs.writeFileSync(output, JSON.stringify(report,null,2)+'\n')
  console.log(JSON.stringify(report,null,2))
  process.exit(report.fail ? 1 : 0)
}
const reportPath = path.join(dir, `${prefix}-${phase}.json`)
if (fs.existsSync(reportPath)) throw Error('Refusing to overwrite evidence: ' + reportPath)
const profiles = [
  { width: 360, height: 900, mobile: true, mode: 'mobile' },
  { width: 390, height: 900, mobile: false, mode: 'desktop' },
  { width: 390, height: 900, mobile: true, mode: 'mobile' },
  { width: 768, height: 1024, mobile: false, mode: 'desktop' },
  { width: 1024, height: 900, mobile: false, mode: 'desktop' },
  { width: 1440, height: 900, mobile: false, mode: 'desktop' },
].filter(profile=>!focusedNessebar||[390,768].includes(profile.width))
const report = { checkedDate: '2026-10-05', phase, page: 'docs/storyboard/home-r3.html', settings: { dpr: 1, throttling: 'none', desktop: 'CDP desktop-mode viewport, mobile:false; overlay-style scrollbars hidden via Emulation.setScrollbarsHidden; document scroll dimensions remain measurable', mobile: 'mobile:true with width=device-width, initial-scale=1 meta', browserWindow: 'Exact CSS viewport override in headless Chrome; native physical browser window not tested' }, rows: [], diagnostics: [], focus: [], captures: [], geometry: [] }
const b = await browser()
const metrics = `(() => { const d=document.documentElement; return { scrollWidth:d.scrollWidth, clientWidth:d.clientWidth, innerWidth, visualViewportScale:visualViewport?.scale??null, visualViewportWidth:visualViewport?.width??null, scrollX, scrollY, viewportMeta:document.querySelector('meta[name="viewport"]')?.content } })()`
const identify = `el => { const parts=[]; for(let n=el;n&&n!==document.documentElement;n=n.parentElement){ const cls=typeof n.className==='string'?n.className:n.className?.baseVal??''; let s=n.tagName.toLowerCase()+(n.id?'#'+n.id:cls.trim()?'.'+cls.trim().split(/\\s+/).join('.'):''); const siblings=n.parentElement?[...n.parentElement.children].filter(x=>x.tagName===n.tagName):[]; if(siblings.length>1)s+=':nth-of-type('+(siblings.indexOf(n)+1)+')';parts.unshift(s); }return parts.join(' > ') }`
const offenders = `(() => { const id=${identify}, width=document.documentElement.clientWidth, out=[];
  for(const el of document.querySelectorAll('*')){ if(!el.getClientRects().length||el.closest('defs')||getComputedStyle(el).visibility==='hidden')continue; const r=el.getBoundingClientRect();if(r.width<=0||(r.left>=-1&&r.right<=width+1))continue;
    let left=r.left,right=r.right;const clippedBy=[];
    for(let p=el.parentElement;p;p=p.parentElement){const c=getComputedStyle(p),box=p.getBoundingClientRect();if(c.overflowX!=='visible'||c.clipPath!=='none'){clippedBy.push({selector:id(p),overflowX:c.overflowX,clipPath:c.clipPath});left=Math.max(left,box.left);right=Math.min(right,box.right)}}
    out.push({selector:id(el),left:r.left,right:r.right,width:r.width,documentClientWidth:width,clippedBy,extendsPageAfterAncestorClipping:Math.max(0,right-width)>1||left<-1,description:el.closest('.sb-coastm__overview .sb-map')?'overview map negative-margin bleed / visible SVG drawing':clippedBy.length?'already clipped local decoration or hidden accessible text':'unclipped box'})
  }return out })()`
async function open(profile, language, hideScrollbars=true) {
  await b.send('Emulation.setScrollbarsHidden', { hidden: hideScrollbars })
  await b.send('Emulation.setDeviceMetricsOverride', { width: profile.width, height: profile.height, deviceScaleFactor: 1, mobile: profile.mobile })
  await b.send('Page.navigate', { url: 'about:blank' })
  await b.send('Page.navigate', { url: pathToFileURL(file).href + (language === 'bg' ? '#bg' : '#en') })
  await b.wait("document.readyState==='complete'")
  await b.evaluate('document.fonts.ready')
  await sleep(950)
}
async function positions(width) {
  return b.evaluate(`(() => { const top=q=>document.querySelector(q).getBoundingClientRect().top+scrollY;
    const p=[{name:'top',y:0},{name:'rhythm-start',y:top('.sb-rhythm')-68}];
    if(${width}>=1024){ const track=document.querySelector('.sb-scene__track'),stage=track.querySelector('.sb-stage'),start=top('.sb-scene__track')-68,len=track.offsetHeight-stage.offsetHeight;
      for(let i=0;i<4;i++)for(const [state,k] of [['start',i===0?-.26:i-.4],['settled',i+.3]])p.push({name:['sunny-beach','nessebar','sveti-vlas','elenite'][i]+'-'+state,y:start+len*(k+1)/4.6,expectedK:k});
    }else{ p.push({name:'coast-overview',y:top('.sb-coastm__overview')-68});[...document.querySelectorAll('.sb-coastm .sb-chapter')].forEach((c,i)=>{const y=c.getBoundingClientRect().top+scrollY;for(const state of ['start','settled'])p.push({name:['sunny-beach','nessebar','sveti-vlas','elenite'][i]+'-'+state,y:y-68+(state==='settled'?120:0)})}); }
    p.push({name:'nessebar-type-fallback',y:top('.sb-story')-68},{name:'evening',y:top('.sb-evening')-68},{name:'bottom',y:document.documentElement.scrollHeight-innerHeight});return p })()`)
}
try {
  report.browser = await b.send('Browser.getVersion')
  for (const profile of profiles) for (const language of ['bg', 'en']) {
    await open(profile, language)
    const samples = (await positions(profile.width)).filter(position=>!focusedNessebar||['top','coast-overview','nessebar-type-fallback','evening','bottom'].includes(position.name))
    for (const position of samples) {
      await b.evaluate(`scrollTo({left:0,top:${position.y},behavior:'instant'})`)
      await sleep(position.name.endsWith('settled') ? 750 : 80)
      const actual = await b.evaluate(metrics)
      const pass = actual.scrollWidth <= actual.clientWidth + 1 && actual.clientWidth === profile.width && actual.innerWidth === profile.width && Math.abs(actual.visualViewportScale - 1) < .001
      report.rows.push({ language, requestedWidth: profile.width, mode: profile.mode, position: position.name, requestedScrollY: position.y, ...actual, pass })
      if (position.name === 'coast-overview' && [390, 768].includes(profile.width)) {
        report.diagnostics.push({ language, requestedWidth: profile.width, mode: profile.mode, offenders: await b.evaluate(offenders) })
        const geometry = await b.evaluate(`(() => { const map=document.querySelector('.sb-coastm__overview .sb-map'),r=map.getBoundingClientRect();return {mapRect:{left:r.left,right:r.right,width:r.width},svgViewBox:map.querySelector('svg').getAttribute('viewBox'),paths:[...map.querySelectorAll('path')].map(p=>({class:p.getAttribute('class'),d:p.getAttribute('d')})),labels:[...map.querySelectorAll('.sb-map__name')].map(n=>{const box=n.getBoundingClientRect();return {text:[...n.querySelectorAll('[data-l]')].find(s=>getComputedStyle(s).display!=='none')?.textContent,left:box.left,right:box.right,width:box.width}})} })()`)
        report.geometry.push({ language, requestedWidth: profile.width, mode: profile.mode, ...geometry })
        await b.evaluate('scrollTo({left:999,top:scrollY,behavior:"instant"})')
        report.rows.at(-1).horizontalMovement = await b.evaluate('scrollX')
        await b.evaluate('scrollTo({left:0,top:scrollY,behavior:"instant"})')
        await b.key('Tab')
        await b.evaluate("document.querySelector('.cp-brand').focus({preventScroll:true})")
        const focus = await b.evaluate(`(()=>{const a=document.activeElement,r=a.getBoundingClientRect(),c=getComputedStyle(a);return {selector:a.className,outline:c.outlineStyle,outlineWidth:c.outlineWidth,left:r.left,right:r.right,withinViewport:r.left>=6&&r.right<=document.documentElement.clientWidth-6,overviewControls:document.querySelectorAll('.sb-coastm__overview :is(a,button,input,[tabindex])').length}})()`)
        report.focus.push({ language, requestedWidth: profile.width, mode: profile.mode, ...focus, pass: focus.outline === 'solid' && focus.withinViewport })
        if (!focusedNessebar && language === 'bg' && profile.mode === 'desktop') {
          const name = `frames/${prefix}-${phase}-bg-${profile.width}.jpg`
          const destination = path.join(dir, name)
          if (fs.existsSync(destination)) throw Error('Refusing to overwrite capture: '+destination)
          const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 78, captureBeyondViewport: false })
          fs.writeFileSync(destination, Buffer.from(shot.data, 'base64'))
          report.captures.push(name)
        }
      }
    }
  }
  // Reproduce the original 768 px diagnostic with the standard 15 px vertical scrollbar.
  const classic = { width: 768, height: 1024, mobile: false, mode: 'desktop-classic-scrollbar' }
  await open(classic, 'bg', false)
  const actual = await b.evaluate(metrics)
  report.classicScrollbarDiagnostic = { ...actual, oldDiagnosticScrollWidthMinusInnerWidth: actual.scrollWidth - actual.innerWidth, strictOverflow: actual.scrollWidth - actual.clientWidth }
} finally {
  b.close()
  report.summary = { rows: report.rows.length, pass: report.rows.filter(r=>r.pass).length, fail: report.rows.filter(r=>!r.pass).length, focusPass: report.focus.filter(r=>r.pass).length, focusTotal: report.focus.length }
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2)+'\n')
  for (const row of report.rows) console.log(JSON.stringify({language:row.language,requestedWidth:row.requestedWidth,mode:row.mode,position:row.position,scrollWidth:row.scrollWidth,clientWidth:row.clientWidth,innerWidth:row.innerWidth,visualViewportScale:row.visualViewportScale,pass:row.pass}))
  console.log(JSON.stringify({ report: reportPath, ...report.summary }))
}
if (report.summary.fail || report.summary.focusPass !== report.summary.focusTotal) process.exitCode=1
