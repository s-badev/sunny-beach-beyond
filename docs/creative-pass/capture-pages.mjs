import fs from 'node:fs'
import path from 'node:path'
import {browser,out,sleep} from './browser.mjs'
const b=await browser(),stage=process.argv[2]||'after',results=[]
try{
 await b.send('Network.setBlockedURLs',{urls:['*fonts.googleapis.com*','*fonts.gstatic.com*']})
 for(const width of [360,390,768,1440])for(const language of ['bg','en'])for(const route of ['/','/discover','/plan']){
  await b.viewport(width);await b.nav(route);await b.lang(language)
  await b.evaluate("Promise.race([Promise.all([...document.images].filter(i=>i.loading!=='lazy').map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,3000))])")
  for(let y=0;y<await b.evaluate('document.documentElement.scrollHeight');y+=750){await b.evaluate(`window.scrollTo({top:${y},behavior:'instant'})`);await sleep(40)}
  await sleep(450);await b.evaluate("window.scrollTo({top:0,behavior:'instant'})");await sleep(300)
  const name=route==='/'?'home':route.slice(1),prefix=`${stage}-${name}-${language}-${width}`
  await b.shot(prefix,true);await b.shot(prefix+'-top')
  const info=await b.evaluate("({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,h1:document.querySelector('h1').textContent,words:document.querySelector('main').innerText.trim().split(/\\s+/).length})")
  results.push({route,language,...info});console.log(prefix,info.height,info.scrollWidth>info.width?'OVERFLOW':'ok')
 }
 fs.writeFileSync(path.join(out,stage+'-viewports.json'),JSON.stringify(results,null,2))
}finally{b.close()}
