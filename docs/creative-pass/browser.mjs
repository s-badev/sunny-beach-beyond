import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
export const out = path.join(process.cwd(), 'docs/creative-pass')
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export async function browser() {
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'sunny-creative-'))
 const chrome=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--disable-gpu','--disable-extensions','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true})
 const portFile=path.join(profile,'DevToolsActivePort')
 for(let i=0;!fs.existsSync(portFile)&&i<100;i++)await sleep(100)
 const port=Number(fs.readFileSync(portFile,'utf8').split(/\r?\n/)[0])
 const pages=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()
 const ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl)
 await new Promise(r=>ws.addEventListener('open',r,{once:true}))
 let id=0;const pending=new Map(),listeners=new Map()
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result)}else if(m.method)listeners.get(m.method)?.(m.params)})
 // Optional CDP event hook (e.g. Page.screencastFrame); pass null to remove.
 const on=(method,handler)=>handler?listeners.set(method,handler):listeners.delete(method)
 const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const token=++id;pending.set(token,{resolve,reject});ws.send(JSON.stringify({id:token,method,params,sessionId}))})
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value}
 const wait=async(expression,ms=10000)=>{for(let i=0;i<ms/100;i++){if(await evaluate(expression))return;await sleep(100)}throw new Error('Timed out: '+expression)}
 const viewport=async(width,height=900)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<768})
 const shot=async(name,full=false)=>{const p={format:'png',captureBeyondViewport:full};if(full){const m=await send('Page.getLayoutMetrics');p.clip={x:0,y:0,width:m.cssContentSize.width,height:m.cssContentSize.height,scale:1}}const r=await send('Page.captureScreenshot',p);fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'))}
 const nav=async(route)=>{await send('Page.navigate',{url:route.startsWith('http')?route:'http://127.0.0.1:4173'+route});await wait("document.querySelector('h1') && !document.querySelector('.app-loading')");await sleep(400)}
 const lang=async language=>{await evaluate(`document.querySelector('.coast-nav__languages button:nth-child(${language==='en'?2:1})').click()`);await wait(`document.documentElement.lang==='${language}'`)}
 const key=async(key,code=key,n=key==='Enter'?13:key==='Tab'?9:key==='Escape'?27:32)=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:n});if(key==='Enter')await send('Input.dispatchKeyEvent',{type:'char',text:'\r',unmodifiedText:'\r',key,code,windowsVirtualKeyCode:n});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:n})}
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable')
 return {send,on,evaluate,wait,viewport,shot,nav,lang,key,close:()=>{ws.close();chrome.kill()}}
}
