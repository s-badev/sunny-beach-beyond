// Focused DPR 2 production-preview check for the Discover desktop photo reach.
// Run after `npm.cmd run preview -- --host 127.0.0.1`.
// `node docs/creative-pass/verify-discover-intro-reach.mjs before|after`
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, sleep } from './browser.mjs'

const phase = process.argv[2]
if (!['before', 'after'].includes(phase)) throw new Error('Expected before or after')
const dir = path.join(process.cwd(), 'docs/creative-pass/discover-intro-reach')
fs.mkdirSync(dir, { recursive: true })
const rows = []
const b = await browser()
const rgb = c => c.match(/\d+/g).slice(0, 3).map(Number)
const lum = c => c.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }).reduce((sum, value, i) => sum + value * [.2126,.7152,.0722][i],0)
const contrast = (a,c) => {const v=[lum(a),lum(c)].sort((x,y)=>y-x);return (v[0]+.05)/(v[1]+.05)}

try {
  await b.send('Network.setCacheDisabled',{cacheDisabled:true})
  for (const [lang,width,height] of [['bg',390,844],['en',390,844],['bg',768,900],['en',768,900],['bg',1440,900],['en',1440,900],['bg',1920,900],['en',1920,900]]) {
    await b.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:2,mobile:width<768})
    await b.send('Network.clearBrowserCache')
    await b.nav('/discover?view=areas')
    await b.lang(lang)
    await b.wait("document.querySelector('.discover-intro__photo img')?.complete")
    await sleep(750)
    const data = await b.evaluate(`(() => {
      const pick=s=>document.querySelector(s)
      const box=s=>{const r=pick(s).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}}
      const image=pick('.discover-intro__photo img')
      return {lang:document.documentElement.lang,width:innerWidth,dpr:devicePixelRatio,intro:box('.discover-intro'),photo:box('.discover-intro__photo'),heading:box('.discover-intro h1'),search:box('.discover-search'),views:box('.discover-views'),results:box('.discover-results'),src:image.currentSrc.split('/').at(-1),alt:image.alt,srcset:image.srcset,sizes:image.sizes,fit:getComputedStyle(image).objectFit,navy:getComputedStyle(pick('.discover-intro')).backgroundColor,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),text:{},focus:{}}
    })()`)
    const capture = (phase === 'before' && lang === 'en' && width === 1920) || (phase === 'after' && ((lang === 'en' && width === 1920) || (lang === 'bg' && width === 390)))
    const diagnostic = phase === 'after' && process.argv.includes('--diagnostics') && width >= 1440 && !(lang === 'en' && width === 1920)
    if (capture || diagnostic) {
      const shot=await b.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false})
      await sharp(Buffer.from(shot.data,'base64')).jpeg({quality:80,mozjpeg:true}).toFile(path.join(dir,`${diagnostic ? '.diagnostic-' : ''}${phase}-${lang}-${width}.jpg`))
    }
    const reading=await b.evaluate(`(() => {
      const selectors={eyebrow:'.discover-intro__eyebrow',heading:'.discover-intro h1',accent:'.discover-intro h1 .accent-word',lead:'.discover-intro__lead',examples:'.discover-examples'}
      return Object.fromEntries(Object.entries(selectors).map(([key,s])=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return [key,{x:r.x,y:r.y,width:r.width,height:r.height,color:getComputedStyle(e).color}]}))
    })()`)
    await b.evaluate("document.querySelector('.discover-intro__text').style.visibility='hidden'")
    const shot=await b.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false})
    await b.evaluate("document.querySelector('.discover-intro__text').style.visibility=''")
    const {data:pixels,info}=await sharp(Buffer.from(shot.data,'base64')).removeAlpha().raw().toBuffer({resolveWithObject:true})
    const pixel=(x,y)=>{const px=Math.floor(x*2),py=Math.floor(y*2);if(px<0||py<0||px>=info.width||py>=info.height)return null;const i=(py*info.width+px)*info.channels;return [pixels[i],pixels[i+1],pixels[i+2]]}
    data.contrast={}
    for(const [key,r] of Object.entries(reading)){
      let minimum=Infinity
      for(let y=r.y+3;y<Math.min(r.y+r.height-2,height);y+=7) for(let x=r.x+3;x<r.x+r.width-2;x+=7){const p=pixel(x,y);if(p)minimum=Math.min(minimum,contrast(rgb(r.color),p))}
      data.contrast[key]=Number(minimum.toFixed(2))
    }
    data.photoReach={}
    for(const fraction of [.4,.55,.7]){
      const y=data.intro.y+data.intro.height*fraction
      const base=rgb(data.navy)
      let first=null
      for(let x=data.intro.width*.4;x<data.intro.width-8;x+=2){
        const samples=[0,4,8].map(offset=>pixel(x+offset,y))
        if(samples.every(p=>p&&Math.hypot(...p.map((v,i)=>v-base[i]))>18)){first=Math.round(x);break}
      }
      data.photoReach[fraction]=first
    }
    const dimensions=data.src.includes('1672')?[1672,941]:[960,540]
    const scale=Math.max(data.photo.width/dimensions[0],data.photo.height/dimensions[1])
    data.sourcePixelsPerPhysicalPixel=Number((1/(scale*2)).toFixed(2))
    await b.key('Tab','Tab',9)
    data.focus=await b.evaluate(`(() => Object.fromEntries(Object.entries({search:'.discover-search input',example:'.discover-examples a',view:'.discover-view'}).map(([key,selector])=>{
      const e=document.querySelector(selector);e.focus();const c=getComputedStyle(e),r=e.getBoundingClientRect();return [key,{visible:e.matches(':focus-visible'),outline:parseFloat(c.outlineWidth),left:r.left,right:r.right}]
    })))()`)
    rows.push(data)
  }
  fs.writeFileSync(path.join(dir,`${phase}.json`),JSON.stringify({phase,date:'2026-10-06',profile:'Chrome headless, DPR 2, 390/768/1440/1920 CSS px, cache disabled, no throttling',rows},null,2)+'\n')
  console.log(JSON.stringify(rows.map(({lang,width,photoReach,sourcePixelsPerPhysicalPixel,src,contrast,views,results,overflow})=>({lang,width,photoReach,sourcePixelsPerPhysicalPixel,src,contrast,viewsY:views.y,resultsY:results.y,overflow})),null,2))
  if(rows.some(row=>row.overflow||Object.values(row.contrast).some(value=>value<4.5)||Object.values(row.focus).some(value=>!value.visible||value.outline<3||value.left<8||value.right>row.width-8)))process.exitCode=1
} finally {b.close()}
