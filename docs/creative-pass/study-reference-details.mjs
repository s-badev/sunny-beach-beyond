import fs from 'node:fs'
import path from 'node:path'
import {browser,out,sleep} from './browser.mjs'
const b=await browser(),results=[]
try{for(const [name,url] of [['son-daven','https://sondaven.com/en'],['tandjung','https://www.tandjungsarihotel.com/'],['era','https://www.era-residence.com/'],['kube','https://www.kubehotel-saint-tropez.com/fr'],['pier88','https://pier88coast.com/'],['layers','https://www.getlayers.ai/']]){
 await b.viewport(1440);await b.send('Page.navigate',{url});await sleep(11000)
 await b.evaluate("[...document.querySelectorAll('button,a')].find(x=>/^(Reject all|Deny|Decline)$/i.test(x.textContent.trim()))?.click()")
 await b.shot('reference-'+name+'-settled-1440')
 for(let i=0;i<3;i++){await b.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:1000,y:700,deltaX:0,deltaY:650});await sleep(1000)}
 await b.shot('reference-'+name+'-detail-1440')
 const info=await b.evaluate("({title:document.title,scrollY,visibleText:document.body.innerText.slice(0,500),links:[...document.querySelectorAll('a')].filter(x=>x.getBoundingClientRect().top>=0&&x.getBoundingClientRect().top<innerHeight).slice(0,8).map(x=>({text:x.textContent.trim().slice(0,80),transition:getComputedStyle(x).transition}))})")
 await b.viewport(390);await b.shot('reference-'+name+'-detail-390');results.push({name,...info});console.log(name,info.scrollY)
}fs.writeFileSync(path.join(out,'reference-details.json'),JSON.stringify(results,null,2))}finally{b.close()}
