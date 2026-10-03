import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

// Focused owner correction: E19 normal flow; E02/E04 and CoastRoute smoke checks.
const report = { date: new Date().toISOString(), browser: '', profile: 'production preview :4173; DPR 1; no throttling', checks: [], captures: [] }
const b = await browser()
let failures = 0
const check = (name, pass, detail = {}) => {
  report.checks.push({ name, pass: Boolean(pass), ...detail })
  if (!pass) { failures++; console.error('FAIL', name, JSON.stringify(detail)) }
}
const reduce = on => b.send('Emulation.setEmulatedMedia', { features: on ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [] })
const read = () => b.evaluate(`(() => {
  const hero=document.querySelector('.coast-hero'),picker=document.querySelector('.rhythm-picker'),route=document.querySelector('.coast-route');
  const h=hero.getBoundingClientRect(),p=picker.getBoundingClientRect(),r=route.getBoundingClientRect();
  return {scrollY,hero:{top:h.top,bottom:h.bottom},picker:{top:p.top,bottom:p.bottom},routeTop:r.top,
    heroPosition:getComputedStyle(hero).position,pickerPosition:getComputedStyle(picker).position,
    pickerRadius:getComputedStyle(picker).borderTopLeftRadius,pickerShadow:getComputedStyle(picker).boxShadow,
    gradient:getComputedStyle(hero.querySelector('.coast-hero__photo-fade')).backgroundImage,
    gradientHeight:parseFloat(getComputedStyle(hero.querySelector('.coast-hero__photo-fade')).height),
    ctaOpacity:+getComputedStyle(hero.querySelector('.coast-hero__actions')).opacity,
    openingAnimations:hero.querySelector('.coast-hero__media').getAnimations().length+hero.querySelector('.coast-hero__zoom').getAnimations().length,
    parallax:getComputedStyle(hero.querySelector('.coast-hero__parallax')).transform,
    pressed:[...picker.querySelectorAll('.rhythm-picker__choice')].map(x=>x.getAttribute('aria-pressed')),
    routeLight:route.dataset.light,routeMode:route.dataset.mode,
    overflow:document.documentElement.scrollWidth>innerWidth+1,
    removedController:!document.querySelector('.coast-home__opening,[data-overlap]')}
})()`)
const shot = async name => {
  const data=await b.send('Page.captureScreenshot',{format:'jpeg',quality:70})
  fs.writeFileSync(path.join(out,name),Buffer.from(data.data,'base64'))
  report.captures.push(name)
}
try {
  report.browser=(await b.send('Browser.getVersion')).product
  for(const lang of ['bg','en']) for(const width of [390,1440]) {
    const height=width===390?844:900
    const key=`${lang}-${width}`
    await b.viewport(width,height); await reduce(false)
    await b.nav('/discover'); await b.lang(lang); await b.nav('/'); await sleep(550)
    let s=await read()
    check(`${key} opening CTA and normal flow`,s.ctaOpacity>.45 && s.openingAnimations>0 && s.heroPosition==='relative' && s.pickerPosition==='static' && s.removedController && !s.overflow,{opacity:s.ctaOpacity,hero:s.heroPosition,picker:s.pickerPosition,overflow:s.overflow})
    check(`${key} cream photo fade only`,s.gradient.includes('linear-gradient') && s.gradientHeight>=(width===390?35:80) && s.gradientHeight<=(width===390?37:113),{gradient:s.gradient,height:s.gradientHeight})
    const boundaryY=await b.evaluate(`document.querySelector('.coast-hero').getBoundingClientRect().bottom+scrollY-innerHeight*.55`)
    await b.evaluate(`scrollTo({top:${boundaryY},behavior:'instant'})`); await sleep(120)
    const boundary=await read()
    check(`${key} direct boundary without modal treatment`,Math.abs(boundary.hero.bottom-boundary.picker.top)<1 && boundary.pickerRadius==='0px' && boundary.pickerShadow==='none' && boundary.picker.top>69 && !boundary.overflow,{heroBottom:boundary.hero.bottom,pickerTop:boundary.picker.top,radius:boundary.pickerRadius,shadow:boundary.pickerShadow})
    check(`${key} E02 photo parallax ownership`,width===1440?boundary.parallax!=='none':boundary.parallax==='none',{transform:boundary.parallax})
    if(lang==='bg' && width===1440) await shot('home-boundary-normal-bg-1440.jpg')
    if(lang==='bg' && width===390) await shot('home-boundary-normal-bg-390.jpg')
    await b.evaluate(`scrollTo({top:${boundaryY+220},behavior:'instant'})`); await sleep(110)
    const down=await read()
    await b.evaluate(`scrollTo({top:${boundaryY-180},behavior:'instant'})`); await sleep(110)
    const up=await read()
    check(`${key} bidirectional native scroll`,Math.abs((down.hero.top-boundary.hero.top)+220)<2 && Math.abs((up.hero.top-boundary.hero.top)-180)<2 && Math.abs(down.hero.bottom-down.picker.top)<1 && Math.abs(up.hero.bottom-up.picker.top)<1,{first:boundary.hero.top,down:down.hero.top,up:up.hero.top})
    for(let i=0;i<4;i++) {
      await b.evaluate(`document.querySelectorAll('.rhythm-picker__choice')[${i}].click()`)
      const state=await read()
      check(`${key} rhythm ${i}`,state.pressed.filter(x=>x==='true').length===1 && state.pressed[i]==='true')
    }
    await b.evaluate(`document.querySelectorAll('.rhythm-picker__choice')[0].focus()`)
    await b.key('ArrowRight','ArrowRight',39)
    check(`${key} rhythm keyboard`,(await read()).pressed[1]==='true')
    await b.evaluate(`document.querySelector('.coast-hero__action--primary').focus()`)
    await b.key('Tab')
    const focus=await b.evaluate(`({href:document.activeElement.getAttribute('href'),visible:document.activeElement.matches(':focus-visible'),outline:getComputedStyle(document.activeElement).outlineWidth})`)
    check(`${key} hero keyboard focus`,focus.href==='/plan' && focus.visible && parseFloat(focus.outline)>=2,focus)
    await b.evaluate(`scrollTo({top:${boundaryY},behavior:'instant'})`); await sleep(70)
    const beforeReduce=await read()
    await reduce(true); await sleep(130)
    const reduced=await read()
    check(`${key} live reduced motion no jump`,Math.abs(reduced.scrollY-beforeReduce.scrollY)<2 && reduced.heroPosition==='relative' && reduced.pickerPosition==='static' && Math.abs(reduced.hero.bottom-reduced.picker.top)<1 && reduced.openingAnimations===0,{before:beforeReduce.scrollY,after:reduced.scrollY,hero:reduced.heroPosition})
    await reduce(false); await sleep(130)
    check(`${key} normal preference still flow`,(await read()).pickerPosition==='static')
    for(const [selector,target] of [['.coast-hero__action--primary','/discover'],['.coast-hero__action--secondary','/plan']]) {
      await b.evaluate(`document.querySelector('${selector}').click()`)
      await b.wait(`location.pathname==='${target}'`)
      check(`${key} CTA ${target}`,await b.evaluate(`location.pathname==='${target}'`))
      await b.evaluate('history.back()'); await b.wait("location.pathname==='/' && !!document.querySelector('.coast-hero')")
      // Let the existing POP scroll-restoration settle before scene assertions.
      await sleep(950)
    }
    if(width===1440){
      const geo=await b.evaluate(`(() => {const t=document.querySelector('.coast-route__track'),s=document.querySelector('.coast-route__stage');return {start:t.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(s).top),dist:t.offsetHeight-s.offsetHeight}})()`)
      await b.evaluate(`scrollTo({top:${geo.start+.7*geo.dist},behavior:'instant'})`); await sleep(700)
      const forward=await read()
      await b.evaluate(`scrollTo({top:${geo.start+.2*geo.dist},behavior:'instant'})`); await sleep(700)
      const reverse=await read()
      check(`${key} E04 scene forward and reverse`,forward.routeMode==='pinned' && forward.routeLight==='sunset' && reverse.routeLight==='day',{forward:forward.routeLight,reverse:reverse.routeLight})
    }else{
      await b.evaluate(`document.querySelector('.coast-route__map').scrollIntoView({block:'center',behavior:'instant'})`); await sleep(180)
      check(`${key} mobile CoastRoute remains flow`,(await read()).routeMode==='flow')
    }
    await b.evaluate(`document.querySelectorAll('.bay-map__point')[3].click()`); await sleep(width===390?1000:1450)
    const map=await b.evaluate(`({active:[...document.querySelectorAll('[data-area-panel]')].findIndex(x=>x.dataset.active==='true'),current:document.querySelectorAll('.bay-map__point')[3].getAttribute('aria-current')})`)
    check(`${key} CoastRoute map selection`,map.active===3 && map.current==='true',map)
    if(width===1440){const light=await b.evaluate(`(() => {const s=getComputedStyle(document.querySelector('.coast-home'));return {edge:s.getPropertyValue('--home-scene-edge').trim(),dusk:s.getPropertyValue('--home-dusk').trim()}})()`);check(`${key} E04 dusk continues beyond scene`,light.edge===light.dusk,light)}
    check(`${key} no horizontal overflow`,!(await read()).overflow)
  }
} finally {
  b.close()
  report.summary={total:report.checks.length,passed:report.checks.filter(x=>x.pass).length,failed:failures}
  fs.writeFileSync(path.join(out,'home-boundary-verification.json'),JSON.stringify(report,null,2)+'\n')
}
console.log(JSON.stringify(report.summary),report.captures)
if(failures) process.exitCode=1
