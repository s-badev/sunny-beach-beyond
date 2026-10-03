// E19 + E04 homepage integration, local production preview on :4173.
import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const report = { date: new Date().toISOString(), browser: '', viewport: 'DPR 1; local preview; no throttling', checks: [], samples: {}, captures: [] }
const b = await browser()
let failures = 0
const check = (name, pass, detail = {}) => {
  report.checks.push({ name, pass: Boolean(pass), ...detail })
  if (!pass) { failures++; console.error('FAIL', name, JSON.stringify(detail)) }
}
const reduce = on => b.send('Emulation.setEmulatedMedia', { features: on ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [] })
const capture = async name => {
  const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 70 })
  fs.writeFileSync(path.join(out, name), Buffer.from(shot.data, 'base64'))
  report.captures.push(name)
}
const state = `(() => {
  const q=s=>document.querySelector(s), box=s=>{const r=q(s).getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height,left:r.left,right:r.right}};
  const root=q('.coast-home__opening'), stage=q('.coast-home__hero-stage'), picker=q('.rhythm-picker'), route=q('.coast-route');
  return { lang:document.documentElement.lang, scrollY, mode:root.dataset.overlap ?? 'flow', stagePosition:getComputedStyle(stage).position,
    stage:box('.coast-home__hero-stage'), picker:box('.rhythm-picker'), route:box('.coast-route'),
    scale:stage.style.getPropertyValue('--home-overlap-scale'), dim:stage.style.getPropertyValue('--home-overlap-dim'),
    heroActionOpacity:+getComputedStyle(q('.coast-hero__actions')).opacity, heroAnimations:q('.coast-hero__media').getAnimations().length,
    rhythm:[...document.querySelectorAll('.rhythm-picker__choice')].map(x=>({pressed:x.getAttribute('aria-pressed'),h:x.getBoundingClientRect().height})),
    light:route.dataset.light, routeMode:route.dataset.mode, sceneEdge:getComputedStyle(q('.coast-home')).getPropertyValue('--home-scene-edge').trim(), homeDusk:getComputedStyle(q('.coast-home')).getPropertyValue('--home-dusk').trim(),
    storyBackground:getComputedStyle(q('.place-story')).backgroundImage, teaserBackground:getComputedStyle(q('.plan-teaser')).backgroundImage,
    overflow:document.documentElement.scrollWidth>innerWidth+1, bodyLock:getComputedStyle(document.body).overflow
  }
})()`
const read = () => b.evaluate(state)
const fresh = async (width, height, lang) => {
  await b.viewport(width, height)
  await reduce(false)
  await b.nav('/discover')
  await b.lang(lang)
  await b.send('Page.navigate', { url: 'http://127.0.0.1:4173/' })
  await b.wait("!!document.querySelector('.coast-hero h1')")
}
const contrast = (a,b) => {
  const L = c => c.map(v => {v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
  const x=L(a),y=L(b);return +( (Math.max(x,y)+.05)/(Math.min(x,y)+.05) ).toFixed(2)
}
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v*(1-t)+b[i]*t))
try {
  report.browser = (await b.send('Browser.getVersion')).product
  for (const lang of ['bg','en']) for (const width of [1440,390]) {
    await fresh(width,900,lang)
    const early = await read()
    await sleep(950)
    const atSecond = await read()
    await sleep(1000)
    const initial = await read()
    const key=`${lang}-${width}`
    report.samples[key]={early,atSecond,initial}
    check(`${key} fresh hero opening and early CTA`, early.heroAnimations>0 && atSecond.heroActionOpacity>.25, {animations:early.heroAnimations, opacity:atSecond.heroActionOpacity})
    check(`${key} responsive mode and no overflow`, initial.mode===(width>=1024?'active':'flow') && !initial.overflow && initial.rhythm.length===4 && initial.rhythm.every(x=>x.h>=44), {mode:initial.mode, overflow:initial.overflow, targets:initial.rhythm})
    check(`${key} header and first boundary`, Math.abs(initial.stage.top-69)<2 && Math.abs(initial.stage.bottom-initial.picker.top)<2 && Math.abs(initial.picker.bottom-initial.route.top)<2, {stage:initial.stage,picker:initial.picker,route:initial.route})
    if(width===1440) {
      await b.evaluate("scrollTo({top:450,behavior:'instant'})")
      await sleep(140)
      const overlap=await read()
      check(`${key} one bounded overlap and depth`, overlap.stagePosition==='sticky' && overlap.picker.top<overlap.stage.bottom && overlap.picker.top>69 && +overlap.scale<1 && +overlap.scale>.96 && +overlap.dim>0 && +overlap.dim<.16, {stage:overlap.stage,picker:overlap.picker,scale:overlap.scale,dim:overlap.dim})
      if(lang==='bg') await capture('home-narrative-overlap-bg-1440.jpg')
      await b.evaluate("document.querySelector('.coast-hero__action--primary').focus()")
      const focus=await b.evaluate(`(() => {const a=document.activeElement,r=a.getBoundingClientRect(),s=document.querySelector('.coast-home__hero-stage');return {href:a.getAttribute('href'),hit:document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('.coast-hero__action')===a,z:getComputedStyle(s).zIndex,transform:getComputedStyle(s.querySelector('.coast-home__hero-depth')).transform,outline:getComputedStyle(a).outlineWidth}})()`)
      check(`${key} focused hero action stays above sheet`, focus.href==='/discover' && focus.hit && focus.z==='2' && focus.transform==='none' && parseFloat(focus.outline)>=2, focus)
      await b.evaluate("document.querySelector('.rhythm-picker__choice').focus()")
      for(let i=0;i<4;i++) {
        await b.evaluate(`document.querySelectorAll('.rhythm-picker__choice')[${i}].click()`)
        const selected=await b.evaluate(`({selected:document.querySelector('.rhythm-picker').dataset.rhythm,pressed:[...document.querySelectorAll('.rhythm-picker__choice')].map(x=>x.getAttribute('aria-pressed')),plan:document.querySelector('.rhythm-picker__actions a[href^="/plan"]').getAttribute('href')})`)
        check(`${key} rhythm choice ${i}`, selected.pressed.filter(x=>x==='true').length===1 && selected.pressed[i]==='true' && selected.plan.endsWith(selected.selected), selected)
      }
      await b.evaluate("document.querySelectorAll('.rhythm-picker__choice')[0].focus()")
      await b.key('ArrowRight','ArrowRight',39)
      const arrow=await b.evaluate("({selected:document.querySelector('.rhythm-picker').dataset.rhythm,focus:document.activeElement.textContent})")
      check(`${key} rhythm arrow key`, arrow.selected==='old-town' && !!arrow.focus, arrow)
      const geo=await b.evaluate(`(() => {const t=document.querySelector('.coast-route__track'),s=document.querySelector('.coast-route__stage');return {start:t.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(s).top),dist:t.offsetHeight-s.offsetHeight}})()`)
      for(const [label,p,expected] of [['forward',.78,3],['reverse',.27,1],['end',.98,3]]) {
        await b.evaluate(`scrollTo({top:${geo.start+p*geo.dist},behavior:'instant'})`)
        await sleep(700)
        const scene=await read()
        check(`${key} CoastRoute ${label}`, scene.routeMode==='pinned' && ['day','afternoon','sunset','dusk'][expected]===scene.light && scene.picker.bottom<=scene.route.top+2, {mode:scene.routeMode,light:scene.light,pickerBottom:scene.picker.bottom,routeTop:scene.route.top})
      }
      const dusk=await read()
      check(`${key} later atmosphere reads CoastRoute dusk`, dusk.sceneEdge===dusk.homeDusk && dusk.storyBackground.includes('color(srgb') && dusk.teaserBackground.includes('rgb(18, 63, 84)'), {edge:dusk.sceneEdge,story:dusk.storyBackground,teaser:dusk.teaserBackground})
      if(lang==='en') { await b.evaluate("scrollTo({top:5100,behavior:'instant'})"); await sleep(160); await capture('home-narrative-evening-en-1440.jpg') }
    } else {
      await b.evaluate("scrollTo({top:600,behavior:'instant'})")
      await sleep(120)
      const boundary=await read()
      check(`${key} mobile normal-flow boundary`, boundary.mode==='flow' && boundary.stagePosition==='static' && boundary.stage.bottom===boundary.picker.top && !boundary.overflow, {mode:boundary.mode,stage:boundary.stage,picker:boundary.picker})
      if(lang==='bg') await capture('home-narrative-mobile-boundary-bg-390.jpg')
      for(let i=0;i<4;i++) {
        await b.evaluate(`document.querySelectorAll('.rhythm-picker__choice')[${i}].click()`)
        check(`${key} mobile rhythm ${i}`, (await b.evaluate("document.querySelector('.rhythm-picker').dataset.rhythm"))===['beach','old-town','sunset','night'][i])
      }
    }
  }
  // Viewport fallbacks and no trapped content at the bottom of the page.
  for(const [width,height,expected] of [[360,740,'flow'],[768,1024,'flow'],[1366,560,'flow'],[1920,1080,'active']]) {
    await fresh(width,height,'bg'); await sleep(1850)
    const s=await read()
    await b.evaluate("scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})")
    await sleep(140)
    check(`spot ${width}x${height} mode and full-page access`,s.mode===expected && !s.overflow && !(await read()).overflow && (await b.evaluate("document.querySelector('footer').getBoundingClientRect().bottom <= innerHeight+2")),{mode:s.mode,overflow:s.overflow})
  }
  // Live reduced motion, resize, language and a direct hash visit.
  await fresh(1440,900,'en'); await sleep(1850)
  await b.evaluate("scrollTo({top:450,behavior:'instant'})"); await sleep(140)
  const beforeReduce=await read()
  await reduce(true); await sleep(160)
  const reduced=await read()
  check('live reduced motion restores normal flow',beforeReduce.mode==='active' && reduced.mode==='flow' && reduced.stagePosition==='static' && !reduced.scale && !reduced.dim && reduced.scrollY===beforeReduce.scrollY,{before:beforeReduce.mode,after:reduced.mode,position:reduced.stagePosition,scroll:[beforeReduce.scrollY,reduced.scrollY]})
  await capture('home-narrative-reduced-en-1440.jpg')
  await reduce(false); await sleep(160)
  check('normal motion returns without duplicate overlap', (await read()).mode==='active')
  await b.viewport(768,1024); await sleep(160)
  check('resize to tablet clears overlap', (await read()).mode==='flow')
  await b.viewport(1440,900); await sleep(160)
  check('resize back restores one overlap', (await read()).mode==='active')
  await b.lang('bg'); await sleep(100)
  check('language switch retains clean mode', (await read()).lang==='bg' && (await read()).mode==='active')
  await b.send('Page.navigate',{url:'http://127.0.0.1:4173/#rhythm'})
  await b.wait("!!document.querySelector('.rhythm-picker')")
  await sleep(750)
  const hash=await b.evaluate("({hash:location.hash,headingTop:document.querySelector('#rhythm-title').getBoundingClientRect().top,headerBottom:document.querySelector('.coast-nav').getBoundingClientRect().bottom})")
  check('rhythm anchor clears header',hash.hash==='#rhythm' && hash.headingTop>=hash.headerBottom,{...hash})
  await fresh(1440,900,'bg')
  await b.evaluate("document.querySelector('.coast-hero__action--primary').click()")
  await b.wait("location.pathname==='/discover'")
  const heroDestination=await b.evaluate("location.pathname")
  await b.evaluate('history.back()')
  await b.wait("location.pathname==='/' && !!document.querySelector('.coast-home__opening')")
  await sleep(300)
  const heroReturn=await read()
  check('hero CTA and Back return',heroDestination==='/discover' && heroReturn.mode==='active' && heroReturn.scrollY===0 && !heroReturn.overflow,{destination:heroDestination,returnMode:heroReturn.mode,scrollY:heroReturn.scrollY})
  // Force the opening observer to reject setup; CoastRoute's observer is untouched.
  const injection=await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`{const Native=window.IntersectionObserver;window.IntersectionObserver=class extends Native{observe(target){if(target.classList?.contains('coast-home__opening'))throw Error('simulated opening observer failure');return super.observe(target)}}}`})
  await fresh(1440,900,'en'); await sleep(1200)
  const fallback=await read()
  check('overlap setup failure leaves complete normal flow',fallback.mode==='flow' && fallback.stagePosition==='static' && fallback.stage.bottom===fallback.picker.top && fallback.rhythm.length===4 && !fallback.overflow && fallback.bodyLock==='visible',{mode:fallback.mode,stage:fallback.stage,picker:fallback.picker,overflow:fallback.overflow})
  await b.send('Page.removeScriptToEvaluateOnNewDocument',{identifier:injection.identifier})
  // Stable light and dark text surfaces at both ends and the middle of each new gradient.
  const navy=[8,42,60], navy800=[18,63,84], cream=[250,247,239], cream100=[241,233,217], mist=[112,141,150]
  const dusk=mix(cream100,mist,.42)
  const ratios={rhythm:[0,.5,1].map(t=>contrast(navy800,mix(cream,cream100,t))),story:[0,.5,1].map(t=>contrast(navy800,mix(cream,dusk,t))),teaser:[.89,1].map(t=>contrast(cream,mix(dusk,navy800,t))).concat([contrast(cream,navy)]),storyEyebrow:[contrast(navy800,dusk)],teaserEyebrow:[contrast([197,161,100],navy800)]}
  report.samples.contrast=ratios
  check('intermediate gradient contrast >= 4.5',Object.values(ratios).flat().every(x=>x>=4.5),ratios)
  for(const width of [390,1440]){
    await fresh(width,900,'bg')
    const textSurface=await b.evaluate(`(() => {const story=document.querySelector('.place-story'),teaser=document.querySelector('.plan-teaser'),eyebrow=story.querySelector('.home-eyebrow'),hover=story.querySelector('a');return {storyEyebrow:getComputedStyle(eyebrow).color,storyHover:getComputedStyle(hover).color,teaserPad:parseFloat(getComputedStyle(teaser).paddingTop),teaserStop:Math.min(72,Math.max(24,innerWidth*.05))}})()`)
    check(`${width} stable text surfaces past transition`,textSurface.storyEyebrow==='rgb(18, 63, 84)' && textSurface.teaserPad>textSurface.teaserStop,{...textSurface})
    if(width===1440){
      await b.evaluate("document.querySelector('.place-story__body a').scrollIntoView({block:'center',behavior:'instant'})")
      const point=await b.evaluate("(() => {const r=document.querySelector('.place-story__body a').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()")
      await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',...point}); await sleep(80)
      const hoverColor=await b.evaluate("getComputedStyle(document.querySelector('.place-story__body a')).color")
      check('1440 story hover remains legible on dusk',hoverColor==='rgb(18, 63, 84)',{hoverColor})
    }
  }
  await fresh(1440,900,'en')
  await b.evaluate(`window.__shifts=[]; new PerformanceObserver(list => {for(const entry of list.getEntries()) if(!entry.hadRecentInput) window.__shifts.push({time:+entry.startTime.toFixed(1),value:+entry.value.toFixed(4),sources:entry.sources.map(s=>({node:s.node?.className||s.node?.tagName,previous:s.previousRect,current:s.currentRect}))})}).observe({type:'layout-shift',buffered:true})`)
  for(let y=0;y<8;y++){await b.evaluate('scrollBy(0,innerHeight*.9)');await sleep(250)}
  const shifts=await b.evaluate('window.__shifts')
  report.samples.layoutShifts=shifts
  check('1440 scrolling layout shift sum < 0.1',shifts.reduce((sum,s)=>sum+s.value,0)<.1,{shifts})
} finally {
  b.close()
  fs.writeFileSync(path.join(out,'home-narrative-verification.json'),JSON.stringify(report,null,2)+'\n')
}
console.log(`${report.checks.length-failures}/${report.checks.length} checks passed; ${failures} failed`)
if(failures) process.exitCode=1
