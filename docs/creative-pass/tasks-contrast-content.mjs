import fs from 'node:fs'
import path from 'node:path'
import {browser,out,sleep} from './browser.mjs'
const b=await browser(),r={tasks:[],rhythms:[],chapters:[],heroContrast:[],semantics:[]}
const check=(v,m)=>{if(!v)throw Error(m)}
async function click(s){await b.evaluate('document.querySelector('+JSON.stringify(s)+').click()');await sleep(700)}
try{
 for(const lang of ['bg','en']){
  await b.viewport(390)
  for(const start of ['home','nav'])for(const task of ['quiet','old-town','night']){
   await b.nav('/');await b.lang(lang)
   if(start==='nav'){
    await click('.coast-nav__menu-button')
    await click('.coast-nav__mobile a[href="'+(task==='quiet'?'/discover':'/plan')+'"]')
   }else if(task==='quiet')await click('.coast-hero__action--primary')
   else await click('.rhythm-picker__choice:nth-child('+(task==='old-town'?2:4)+')')
   if(task==='quiet')await click('.guide-page__filter[href="/discover?view=areas&area=sveti-vlas"]')
   else if(start==='home')await click('.rhythm-picker__actions a[href="/plan?rhythm='+task+'"]')
   else await click('.guide-page__tab[href="/plan?rhythm='+task+'"]')
   const destination=await b.evaluate("({url:location.pathname+location.search,title:document.querySelector('.guide-card h2,.guide-page__example h2')?.textContent,returnNote:document.querySelector('.guide-page__example .guide-page__notice')?.textContent})")
   check(destination.url===(task==='quiet'?'/discover?view=areas&area=sveti-vlas':'/plan?rhythm='+task),'task')
   r.tasks.push({lang,start,task,contentChoices:2,...destination})
  }
  for(const rhythm of ['beach','old-town','sunset','night']){
   await b.nav('/plan?rhythm='+rhythm)
   check(await b.evaluate("document.querySelector('.guide-page__tab[aria-current=page]').getAttribute('href')==='/plan?rhythm="+rhythm+"'"),'plan rhythm')
   r.rhythms.push({lang,rhythm,returnNote:await b.evaluate("document.querySelector('.guide-page__example .guide-page__notice').textContent")})
  }
  for(const width of [360,390,768,1440]){
   await b.viewport(width);await b.nav('/')
   await b.evaluate("Promise.race([document.querySelector('.coast-hero img').decode(),new Promise(r=>setTimeout(r,2500))])");await b.evaluate("Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,8000))])");await sleep(400)
   const rects=await b.evaluate("['h1','.coast-hero__eyebrow','.coast-hero__copy > p:last-of-type'].map(s=>{let e=document.querySelector('.coast-hero '+s),r=e.getBoundingClientRect(),c=getComputedStyle(e);return{selector:s,x:r.x,y:r.y,w:r.width,h:r.height,color:c.color,fontSize:c.fontSize}})")
   await b.evaluate("document.querySelector('.coast-hero__copy').style.visibility='hidden'")
   const shot=await b.send('Page.captureScreenshot',{format:'png'})
   const measured=await b.evaluate("(async()=>{const im=new Image();im.src='data:image/png;base64,"+shot.data+"';await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);const lum=a=>a.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);return "+JSON.stringify(rects)+".map(r=>{let min=99;const text=lum(r.color.match(/[\\d.]+/g).slice(0,3).map(Number));for(let y=Math.ceil(r.y);y<Math.min(c.height,r.y+r.h);y+=4)for(let x=Math.ceil(r.x);x<Math.min(c.width,r.x+r.w);x+=4){const bg=lum([...ctx.getImageData(x,y,1,1).data].slice(0,3));min=Math.min(min,(Math.max(text,bg)+.05)/(Math.min(text,bg)+.05))}return{...r,conservativeMinContrast:min}})})()")
   await b.evaluate("document.querySelector('.coast-hero__copy').style.visibility=''")
   r.heroContrast.push({lang,width,measured})
   if(width===390||width===1440){
    for(let i=0;i<4;i++){
     await b.evaluate("document.querySelectorAll('.coast-chapters__chapter')["+i+"].scrollIntoView({block:'center'})");await sleep(700)
     await b.shot('content-final-chapter-'+i+'-'+lang+'-'+width)
     r.chapters.push({lang,width,index:i,activeImages:await b.evaluate("[...document.querySelectorAll('.coast-chapters__sticky > img')].filter(i=>Number(getComputedStyle(i).opacity)>.9).map(i=>i.getAttribute('alt'))")})
    }
   }
   for(const route of ['/','/discover','/plan']){
    await b.nav(route)
    const info=await b.evaluate("({lang:document.documentElement.lang,h1:document.querySelectorAll('h1').length,main:document.querySelectorAll('main').length,skip:!!document.querySelector('.skip-link'),overflow:document.documentElement.scrollWidth>innerWidth,unnamed:[...document.querySelectorAll('a,button')].filter(e=>!e.textContent.trim()&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')).length})")
    check(!info.overflow&&info.h1===1&&info.main===1&&info.skip&&!info.unnamed,'semantics')
    r.semantics.push({width,route,...info})
   }
  }
 }
 r.pass=true
}catch(e){r.error=e.stack;process.exitCode=1;console.error(e)}
finally{fs.writeFileSync(path.join(out,'content-final-tasks-contrast-results.json'),JSON.stringify(r,null,2));b.close()}
