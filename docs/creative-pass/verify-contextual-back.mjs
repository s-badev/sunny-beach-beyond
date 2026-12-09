import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const b=await browser()
const checks=[]
const check=(name,pass,evidence)=>{checks.push({name,pass:!!pass,evidence});if(!pass)console.error('FAIL',name,JSON.stringify(evidence))}
const click=selector=>b.evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`)
const closed=()=>b.wait("!document.querySelector('dialog')?.open")
const plan=async()=>{await b.wait("document.querySelector('[data-page-path=\"/plan\"]') && !document.querySelector('dialog')");await sleep(400)}
const source=async(language)=>{await b.nav('/discover?view=areas');await b.lang(language);await click('.discover-view[href*="view=beaches"]');await b.wait("document.querySelectorAll('.discover-result').length===6");await b.evaluate("document.querySelector('#guide-trigger-beach-nessebar').scrollIntoView({behavior:'instant',block:'center'})");await sleep(100)}
const open=async()=>{await click('#guide-trigger-beach-nessebar');await b.wait("document.querySelector('dialog')?.open");await sleep(280)}
const toPlan=async()=>{await click('.discover-dialog__plan');await plan()}
const overflow=()=>b.evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth})')
const title=language=>language==='bg'?'Назад към Плажове':'Back to Beaches'
const fallback=language=>language==='bg'?'Открий':'Discover'
try {
  const version=await b.send('Browser.getVersion')
  check('browser version recorded',true,version.product)
  for(const language of ['bg','en'])for(const width of [360,390,768,1440]) {
    const name=`${language}/${width}`
    await b.viewport(width)
    await source(language)
    const before=await b.evaluate('({scroll:scrollY,idx:history.state.idx,length:history.length})')
    await open()
    const dialog=await b.evaluate("(()=>{const d=document.querySelector('dialog'),c=d.querySelector('.discover-dialog__close'),m=c.querySelector('.discover-dialog__return'),x=c.querySelector('.discover-dialog__desktop-close'),r=c.getBoundingClientRect();return {buttons:d.querySelectorAll('button').length,mobile:getComputedStyle(m).display,desktop:getComputedStyle(x).display,label:m.textContent.trim(),width:r.width,height:r.height,detail:new URLSearchParams(location.search).get('detail'),idx:history.state.idx}})()")
    check(name+' dialog one visible close and correct label',dialog.buttons===1&&(width<1024?dialog.mobile!=='none'&&dialog.desktop==='none'&&dialog.label===title(language):dialog.mobile==='none'&&dialog.desktop!=='none'),dialog)
    check(name+' detail pushes one entry',dialog.idx===before.idx+1&&dialog.detail==='beach-nessebar',dialog)
    check(name+' dialog target44',dialog.width>=44&&dialog.height>=44,dialog)
    // Real accessibility tree: hidden desktop/mobile spans do not combine their labels.
    const ax=await b.send('Accessibility.getFullAXTree')
    const buttonNames=ax.nodes.filter(n=>!n.ignored&&n.role?.value==='button').map(n=>n.name?.value)
    check(name+' close accessible name',buttonNames.includes(width<1024?title(language):(language==='bg'?'Скрий подробностите':'Close details')),buttonNames)
    await click('.discover-dialog__close');await closed()
    const close=await b.evaluate('({scroll:scrollY,idx:history.state.idx,detail:new URLSearchParams(location.search).get("detail"),focus:document.activeElement.id})')
    check(name+' UI close consumes entry and returns exact focus/scroll',close.idx===before.idx&&!close.detail&&close.focus==='guide-trigger-beach-nessebar'&&Math.abs(close.scroll-before.scroll)<2,{before,close})
    // Forward reopens the preserved modal entry; browser Back closes it.
    await b.evaluate('history.forward()');await b.wait("document.querySelector('dialog')?.open");await sleep(280)
    await b.evaluate('history.back()');await closed()
    check(name+' browser Back closes dialog',await b.evaluate("location.pathname==='/discover'&&!new URLSearchParams(location.search).has('detail')"))
    await open();await toPlan()
    const origin=await b.evaluate("({idx:history.state.idx,scroll:scrollY,text:document.querySelector('.plan-back__link').textContent.trim(),href:document.querySelector('.plan-back__link').getAttribute('href'),state:history.state.usr})")
    check(name+' Plan pushes one after consuming modal',origin.idx===before.idx+1,origin)
    check(name+' Plan contextual label/from/top',origin.text===title(language)&&origin.href==='/discover?view=beaches'&&origin.state.from===origin.href&&origin.state.focusId==='guide-trigger-beach-nessebar'&&origin.scroll<2,origin)
    const size=await overflow();check(name+' Plan no overflow',size.scroll<=size.width,size)
    await b.send('Page.reload');await plan()
    check(name+' refresh preserves contextual state/link',await b.evaluate(`document.querySelector('.plan-back__link').textContent.trim()===${JSON.stringify(title(language))}&&history.state.usr.from==='/discover?view=beaches'`))
    const planIdx=await b.evaluate('history.state.idx')
    for(const rhythm of ['night','sunset','beach','old-town']) {
      await click(`.guide-page__tabs--rhythm a[href*="rhythm=${rhythm}"]`);await sleep(120)
      check(name+' rhythm '+rhythm+' replace/context',await b.evaluate(`history.state.idx===${planIdx}&&new URLSearchParams(location.search).get('rhythm')==='${rhythm}'&&history.state.usr.from==='/discover?view=beaches'`))
    }
    await b.evaluate("document.querySelector('.plan-back__link').focus()")
    // Keyboard modality, then Shift+Tab back onto the link.
    await b.key('Tab');await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8});await b.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8})
    const focus=await b.evaluate("({link:document.activeElement.classList.contains('plan-back__link'),outline:getComputedStyle(document.activeElement).outlineWidth,height:document.activeElement.getBoundingClientRect().height})")
    check(name+' BackLink visible keyboard focus/44px',focus.link&&parseFloat(focus.outline)>=3&&focus.height>=44,focus)
    await b.key('Enter');await b.wait("document.querySelectorAll('.discover-result').length===6&&!document.querySelector('[data-page-path=\"/plan\"]')");await sleep(450)
    const returned=await b.evaluate('({url:location.pathname+location.search,scroll:scrollY,focus:document.activeElement.id,dialog:document.querySelector("dialog").open,overflow:getComputedStyle(document.body).overflow})')
    check(name+' visible Plan return restores closed Beaches/scroll/card',returned.url==='/discover?view=beaches'&&!returned.dialog&&returned.focus==='guide-trigger-beach-nessebar'&&Math.abs(returned.scroll-before.scroll)<2&&returned.overflow!=='hidden',{before,returned})
    const returnedSize=await overflow();check(name+' returned Discover no overflow',returnedSize.scroll<=returnedSize.width,returnedSize)

    // Natural Back/Forward across pages restores exact positions, not only the UI link.
    await source(language);const popBefore=await b.evaluate('scrollY');await open();await toPlan()
    await b.evaluate("scrollTo({top:700,behavior:'instant'})");await sleep(120)
    const planScroll=await b.evaluate('scrollY')
    await b.evaluate('history.back()');await b.wait("document.querySelectorAll('.discover-result').length===6&&!document.querySelector('[data-page-path=\"/plan\"]')");await sleep(400)
    const pop=await b.evaluate('({scroll:scrollY,focus:document.activeElement.id,dialog:document.querySelector("dialog").open})')
    check(name+' POP from Plan restores closed source/card',Math.abs(pop.scroll-popBefore)<2&&pop.focus==='guide-trigger-beach-nessebar'&&!pop.dialog,{popBefore,pop})
    await b.evaluate('history.forward()');await plan()
    check(name+' Forward restores Plan scroll',Math.abs(await b.evaluate('scrollY')-planScroll)<2,{planScroll,actual:await b.evaluate('scrollY')})
    // Search and area refinements replace, view changes push exactly once.
    await b.nav('/discover?view=areas');await b.lang(language)
    const areasIdx=await b.evaluate('history.state.idx')
    await click('.discover-view[href*="view=beaches"]');await sleep(100)
    const beachIdx=await b.evaluate('history.state.idx')
    check(name+' view pushes once',beachIdx===areasIdx+1)
    for(const area of ['sunny-beach','nessebar','sveti-vlas','elenite']) {
      await click(`.discover-areas a[href*="area=${area}"]`);await sleep(60)
      check(name+' area '+area+' replaces',await b.evaluate(`history.state.idx===${beachIdx}&&new URLSearchParams(location.search).get('area')==='${area}'`))
    }
    for(const query of [language==='bg'?'тих плаж':'quiet beach',language==='bg'?'вечер':'evening']) {
      await b.evaluate(`document.querySelector('#guide-search-input').value=${JSON.stringify(query)};document.querySelector('.discover-search').requestSubmit()`);await sleep(100)
      check(name+' search refinement replaces',await b.evaluate(`history.state.idx===${beachIdx}&&new URLSearchParams(location.search).has('q')`))
    }
    await click('.discover-search-state button');await sleep(60)
    check(name+' clear search replaces',await b.evaluate(`history.state.idx===${beachIdx}&&!new URLSearchParams(location.search).has('q')`))
    await b.evaluate('history.back()');await b.wait("new URLSearchParams(location.search).get('view')==='areas'")
    check(name+' Back skips all refinements to previous VIEW',await b.evaluate("location.search==='?view=areas'&&document.querySelectorAll('.discover-result').length===4"))

    // Directly loaded detail closes by replace; a refreshed owned detail still pops.
    await b.nav('/discover?view=beaches&detail=beach-nessebar');await b.wait("document.querySelector('dialog')?.open");await sleep(280)
    const directIdx=await b.evaluate('history.state.idx');await click('.discover-dialog__close');await closed()
    check(name+' direct detail close replaces entry',await b.evaluate(`history.state.idx===${directIdx}&&!new URLSearchParams(location.search).has('detail')`))
    await open();await b.send('Page.reload');await b.wait("document.querySelector('dialog')?.open");await sleep(280)
    await click('.discover-dialog__close');await closed()
    check(name+' owned detail refresh close pops to base',await b.evaluate(`history.state.idx===${directIdx}&&!new URLSearchParams(location.search).has('detail')`))

    await b.nav('/plan?rhythm=night');await b.lang(language)
    check(name+' direct Plan fallback',await b.evaluate(`document.querySelector('.plan-back__link').getAttribute('href')==='/discover'&&document.querySelector('.plan-back__link').textContent.trim()===${JSON.stringify(fallback(language))}`))
    await click('.plan-back__link');await b.wait("document.querySelector('[data-page-path=\"/discover\"]')&&!document.querySelector('[data-page-path=\"/plan\"]')")
    check(name+' direct fallback stays on site',await b.evaluate("location.pathname==='/discover'&&scrollY<2"))

    // An actual new Chrome tab has no router origin, even in the same browser.
    const created=await b.send('Target.createTarget',{url:'http://127.0.0.1:4173/plan?rhythm=old-town'})
    const attached=await b.send('Target.attachToTarget',{targetId:created.targetId,flatten:true})
    const evaluateTab=async expression=>{const r=await b.send('Runtime.evaluate',{expression,returnByValue:true},attached.sessionId);return r.result?.value}
    let tabReady=false
    for(let i=0;i<100;i++){tabReady=await evaluateTab("!!document.querySelector('.plan-back__link')");if(tabReady)break;await sleep(100)}
    const shared=await evaluateTab("({href:document.querySelector('.plan-back__link')?.getAttribute('href'),text:document.querySelector('.plan-back__link')?.textContent.trim(),state:history.state?.usr})")
    check(name+' shared new tab has safe fallback/no origin',tabReady&&shared.href==='/discover'&&shared.text===fallback(language)&&!shared.state,{shared})
    await evaluateTab("document.querySelector('.plan-back__link').click()")
    let tabPath='';for(let i=0;i<100;i++){tabPath=await evaluateTab('location.pathname');if(tabPath==='/discover')break;await sleep(50)}
    check(name+' new-tab fallback never exits site',await evaluateTab("location.origin==='http://127.0.0.1:4173'&&location.pathname==='/discover'"))
    await b.send('Target.closeTarget',{targetId:created.targetId})

    // Run reduced motion from a fresh document, preserving the existing Framer behavior.
    await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
    await source(language);await open();const reduced=await b.evaluate("getComputedStyle(document.querySelector('.discover-dialog__panel')).transform")
    check(name+' reduced dialog has no transform',reduced==='none'||reduced==='matrix(1, 0, 0, 1, 0, 0)',reduced)
    await toPlan();await click('.plan-back__link');await b.wait("document.querySelectorAll('.discover-result').length===6&&!document.querySelector('[data-page-path=\"/plan\"]')");await sleep(150)
    check(name+' reduced return/focus',await b.evaluate("document.activeElement.id==='guide-trigger-beach-nessebar'&&!document.querySelector('dialog')?.open"))
    await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]})
    console.log('Completed',name)
  }

  for(const language of ['bg','en']) {
    await b.viewport(390);await b.nav('/plan');await b.lang(language)
    for(const from of ['https://example.com/','//example.com/','///example.com/','/\\example.com/','discover?view=beaches','javascript:alert(1)','/\nexample.com']) {
      await b.evaluate(`history.replaceState({...history.state,usr:{from:${JSON.stringify(from)},label:'untrusted label'}},'',location.href);dispatchEvent(new PopStateEvent('popstate'))`);await sleep(50)
      check(language+' unsafe origin rejected '+JSON.stringify(from),await b.evaluate(`document.querySelector('.plan-back__link').getAttribute('href')==='/discover'&&document.querySelector('.plan-back__link').textContent.trim()===${JSON.stringify(fallback(language))}`))
    }
    await b.evaluate("history.replaceState({...history.state,usr:{from:'/discover?view=beaches&detail=beach-nessebar',label:'untrusted label'}},'',location.href);dispatchEvent(new PopStateEvent('popstate'))");await sleep(50)
    check(language+' valid path cleaned and label localized',await b.evaluate(`document.querySelector('.plan-back__link').getAttribute('href')==='/discover?view=beaches'&&document.querySelector('.plan-back__link').textContent.trim()===${JSON.stringify(title(language))}`))
  }
} catch(e){check('harness completion',false,String(e.stack||e))}
finally {
  const report={checkedAt:new Date().toISOString(),settings:'Chrome CDP / production preview :4173 / DPR1 / viewport height900 / no CPU or network throttling',checks,passed:checks.filter(c=>c.pass).length,failed:checks.filter(c=>!c.pass).length,unmeasured:['physical Android Back','physical touch device','screen reader speech output','200% browser zoom','non-Chrome engines','deployed host','Lighthouse or field CWV']}
  fs.writeFileSync(path.join(out,process.env.SUNNY_VERIFY_REPORT || 'contextual-back-verification.json'),JSON.stringify(report,null,2)+'\n')
  console.log(`${report.passed}/${checks.length} passed`);b.close();if(report.failed)process.exitCode=1
}
