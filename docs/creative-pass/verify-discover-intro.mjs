// Focused production-preview audit for the Discover introduction.
// Start `npm.cmd run preview -- --host 127.0.0.1` before running this script.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, sleep } from './browser.mjs'

const output = path.join(process.cwd(), 'docs/creative-pass/discover-intro/verification.json')
const cases = []
const failures = []
const b = await browser()

function luminance([r, g, blue]) {
  const linear = [r, g, blue].map(v => {
    const c = v / 255
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4
  })
  return .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2]
}
function contrast(a, c) {
  const [lighter, darker] = [luminance(a), luminance(c)].sort((x, y) => y - x)
  return (lighter + .05) / (darker + .05)
}
function rgb(value) {
  const match = value.match(/rgba?\((\d+)[ ,]+(\d+)[ ,]+(\d+)/)
  if (!match) throw new Error(`Cannot parse color ${value}`)
  return match.slice(1, 4).map(Number)
}
async function check(condition, label) {
  if (!condition) failures.push(label)
}
async function visualCase(lang, width) {
  const height = width === 390 ? 844 : 900
  await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: width < 768 })
  await b.send('Network.clearBrowserCache')
  await b.nav('/discover?view=areas')
  await b.lang(lang)
  await b.wait("document.querySelector('.discover-intro__photo img')?.complete")
  await sleep(120)
  const data = await b.evaluate(`(() => {
    const pick = s => document.querySelector(s)
    const box = s => { const r=pick(s).getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom} }
    const color = s => getComputedStyle(pick(s)).color
    const font = s => parseFloat(getComputedStyle(pick(s)).fontSize)
    const targets = [...document.querySelectorAll('.discover-search input,.discover-search button,.discover-examples a,.discover-view')].map(e => ({name:e.textContent.trim()||e.getAttribute('aria-label')||'search input',width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))
    const image=pick('.discover-intro__photo img')
    return {lang:document.documentElement.lang,width:innerWidth,dpr:devicePixelRatio,intro:box('.discover-intro'),photo:box('.discover-intro__photo'),heading:box('.discover-intro h1'),lead:box('.discover-intro__lead'),search:box('.discover-search'),views:box('.discover-views'),results:box('.discover-results'),src:image.currentSrc.split('/').at(-1),srcset:image.srcset,sizes:image.sizes,alt:image.alt,imageCount:document.querySelectorAll('.discover-intro__photo img').length,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),colors:{eyebrow:color('.discover-intro__eyebrow'),heading:color('.discover-intro h1'),accent:color('.discover-intro h1 .accent-word'),lead:color('.discover-intro__lead'),example:color('.discover-examples a')},fonts:{eyebrow:font('.discover-intro__eyebrow'),heading:font('.discover-intro h1'),lead:font('.discover-intro__lead'),example:font('.discover-examples a')},bounds:{eyebrow:box('.discover-intro__eyebrow'),heading:box('.discover-intro h1'),lead:box('.discover-intro__lead'),example:box('.discover-examples')},targets}
  })()`)
  // Hide only the foreground to sample the actual composited photo/scrim/navy pixels.
  await b.evaluate("document.querySelector('.discover-intro__text').style.visibility='hidden'")
  const shot = await b.send('Page.captureScreenshot', {format:'png', captureBeyondViewport:false})
  await b.evaluate("document.querySelector('.discover-intro__text').style.visibility=''")
  if (process.argv.includes('--capture') && ((lang === 'bg' && width === 390) || (lang === 'en' && width === 1440))) {
    const settled = await b.send('Page.captureScreenshot', {format:'png', captureBeyondViewport:false})
    await sharp(Buffer.from(settled.data,'base64')).jpeg({quality:82,mozjpeg:true}).toFile(path.join(process.cwd(),`docs/creative-pass/discover-intro/after-${lang}-${width}.jpg`))
  }
  const bitmap = sharp(Buffer.from(shot.data,'base64'))
  const {data:pixels,info} = await bitmap.removeAlpha().raw().toBuffer({resolveWithObject:true})
  const sample = (rect, fg) => {
    const ratios=[]
    for(let y=rect.y+3;y<Math.min(rect.bottom-2,900);y+=7) for(let x=rect.x+3;x<rect.x+rect.width-2;x+=7) {
      const px=Math.floor(x*data.dpr), py=Math.floor(y*data.dpr)
      if(px<0||py<0||px>=info.width||py>=info.height)continue
      const i=(py*info.width+px)*info.channels
      ratios.push(contrast(rgb(fg),[pixels[i],pixels[i+1],pixels[i+2]]))
    }
    return Number(Math.min(...ratios).toFixed(2))
  }
  data.contrast = {
    eyebrow:sample(data.bounds.eyebrow,data.colors.eyebrow),
    heading:sample(data.bounds.heading,data.colors.heading),
    headingAccent:sample(data.bounds.heading,data.colors.accent),
    lead:sample(data.bounds.lead,data.colors.lead),
    examples:sample(data.bounds.example,data.colors.example),
  }
  cases.push(data)
  for(const [name, ratio] of Object.entries(data.contrast)) await check(ratio>=4.5,`${lang} ${width}: ${name} contrast ${ratio}`)
  await check(data.overflow===0,`${lang} ${width}: horizontal overflow ${data.overflow}`)
  await check(Object.values(data.fonts).every(size=>size>=12),`${lang} ${width}: text below 12 px`)
  await check(data.targets.every(t=>t.height>=44&&t.width>=44),`${lang} ${width}: touch target below 44 px`)
  await check(data.imageCount===1&&data.alt.length>0,`${lang} ${width}: image semantics`)
  await check(data.views.y<900&&data.results.y<900,`${lang} ${width}: controls or result below first screen`)
  return data
}

try {
  await b.send('Network.setCacheDisabled',{cacheDisabled:true})
  for(const lang of ['bg','en']) for(const width of [360,390,768,1440]) await visualCase(lang,width)
  await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true})
  await b.nav('/discover?view=beaches')
  const direct = await b.evaluate("location.search.includes('view=beaches') && !!document.querySelector('.discover-view[data-view=beaches][aria-current=page]')")
  await check(direct,'direct view URL')
  await b.evaluate("document.querySelector('.discover-view[data-view=night]').click()")
  await b.wait("location.search.includes('view=night')")
  const switched = await b.evaluate("!!document.querySelector('.discover-view[data-view=night][aria-current=page]')")
  await check(switched,'view switching')
  await b.evaluate("document.querySelector('.discover-search input').value='zzq-no-match'; document.querySelector('.discover-search').requestSubmit()")
  await b.wait("location.search.includes('q=zzq-no-match')")
  const searched = await b.evaluate("!!document.querySelector('.discover-empty') && document.querySelector('.discover-search input').value==='zzq-no-match'")
  await check(searched,'search and zero-result state')
  await b.evaluate("document.querySelector('.discover-examples a').click()")
  await b.wait("!location.search.includes('zzq-no-match')")
  await check(await b.evaluate("new URLSearchParams(location.search).has('q')"),'example query')
  await b.key('Tab','Tab',9)
  await b.evaluate("document.querySelector('.discover-search input').focus()")
  const focus = await b.evaluate("(() => {const e=document.querySelector('.discover-search input');const c=getComputedStyle(e);return {visible:e.matches(':focus-visible'),width:parseFloat(c.outlineWidth),style:c.outlineStyle}})()")
  await check(focus.visible&&focus.width>=3&&focus.style!=='none','keyboard focus visibility')
  const searchColors = await b.evaluate("(() => {const css=s=>getComputedStyle(document.querySelector(s));return {field:css('.discover-search').backgroundColor,input:css('.discover-search input').color,placeholder:css('.discover-search input').getPropertyValue('--navy-800'),button:css('.discover-search button').backgroundColor,buttonText:css('.discover-search button').color}})()")
  const searchContrast = {input:Number(contrast(rgb(searchColors.input),rgb(searchColors.field)).toFixed(2)),button:Number(contrast(rgb(searchColors.buttonText),rgb(searchColors.button)).toFixed(2))}
  await check(searchContrast.input>=4.5&&searchContrast.button>=4.5,'search input or button contrast')
  await b.evaluate("document.querySelector('.discover-view[data-view=places]').focus()")
  const viewFocus = await b.evaluate("(() => {const e=document.querySelector('.discover-view[data-view=places]');return e.matches(':focus-visible') && parseFloat(getComputedStyle(e).outlineWidth)>=3})()")
  await check(viewFocus,'keyboard view focus visibility')
  await b.key('Enter')
  await b.wait("location.search.includes('view=places')")
  await b.wait("!!document.querySelector('.discover-view[data-view=places][aria-current=page]')")
  const keyboardView = await b.evaluate("!!document.querySelector('.discover-view[data-view=places][aria-current=page]')")
  await check(keyboardView,'keyboard view activation')
  await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await b.nav('/discover?view=areas')
  const reduced = await b.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches && getComputedStyle(document.querySelector('.discover-intro h1')).visibility==='visible' && document.querySelector('.discover-intro h1').getBoundingClientRect().height>0")
  await check(reduced,'reduced-motion content visibility')
  const report = {date:'2026-10-06',browser:'Chrome headless production Vite preview',url:'http://127.0.0.1:4173',deviceScaleFactor:2,throttling:'none',cases,interactions:{direct,switched,searched,focus,searchContrast,viewFocus,keyboardView,reduced},failures}
  fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')
  console.log(JSON.stringify({cases:cases.map(({lang,width,src,contrast,overflow,views,results})=>({lang,width,src,contrast,overflow,viewsY:views.y,resultsY:results.y})),interactions:report.interactions,failures},null,2))
  if(failures.length)process.exitCode=1
} finally {b.close()}
