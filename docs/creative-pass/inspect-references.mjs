import fs from 'node:fs'
import path from 'node:path'
import {browser,out,sleep} from './browser.mjs'
const b=await browser(),results=[]
const references=[['son-daven','https://sondaven.com/en'],['faith','https://faithibiza.com/'],['white-desert','https://white-desert.com/'],['pier88','https://pier88coast.com/'],['velaa','https://www.velaaprivateisland.com/'],['kube','https://www.kubehotel-saint-tropez.com/fr'],['tandjung','https://www.tandjungsarihotel.com/'],['era','https://era-residence.com'],['layers','https://www.getlayers.ai/']]
try{
 for(const [name,url] of references){
  await b.viewport(1440);const nav=await b.send('Page.navigate',{url});await sleep(4500)
  const info=await b.evaluate("({url:location.href,title:document.title,text:document.body.innerText.slice(0,2400),headings:[...document.querySelectorAll('h1,h2')].slice(0,12).map(x=>x.textContent.trim())})")
  await b.shot('reference-'+name+'-1440');await b.evaluate('window.scrollTo(0,innerHeight*.9)');await sleep(900);await b.shot('reference-'+name+'-scroll-1440')
  await b.viewport(390);await b.evaluate('window.scrollTo(0,0)');await sleep(600);await b.shot('reference-'+name+'-390')
  results.push({name,...nav,...info});console.log(name,info.title,nav.errorText||'loaded')
 }
 fs.writeFileSync(path.join(out,'references.json'),JSON.stringify(results,null,2))
}finally{b.close()}
