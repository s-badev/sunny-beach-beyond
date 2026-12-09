/* Standalone rendering of a frozen content snapshot; no application imports or network requests. */
const {entries,labels}=window.PROTOTYPE_CONTENT;
const params=new URLSearchParams(location.search);
let lang=params.get('lang')==='bg'?'bg':'en';
let view=['areas','beaches','places','night'].includes(params.get('view'))?params.get('view'):'areas';
let mode=params.get('nav')==='photo'?'photo':'text';
let area='all',query='';
const areas=['sunny-beach','nessebar','sveti-vlas','elenite'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=k=>labels[lang][k]||k;
const local=v=>v?.[lang]||'';
const arrow='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
const compass='<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor"><circle cx="16" cy="16" r="14"/><path d="m21 10-3 10-7 3 3-10zM16 4v3"/></svg>';
const url=(v=view,l=lang,n=mode,d='')=>'discover.html?'+new URLSearchParams({view:v,lang:l,nav:n,...(d?{detail:d}:{})});
const count=n=>n+' '+t(n===1?'discover.result':'discover.results');
function photo(e,role='support'){
 const m=e.media;if(!m)return '';
 const variants=m.variants||[{src:m.small,width:m.smallWidth},{src:m.large,width:m.width}];
 // Image roles (GRAMMAR.md): lead anchors a group; support is a shared smaller scale; list is a comparison aid.
 const sizes={list:'(max-width:767px) 112px, 180px',detail:'(max-width:767px) calc(100vw - 56px), 620px',areadetail:'(max-width:767px) calc(100vw - 56px), 750px',area:'(max-width:767px) calc(100vw - 40px), 560px',
  lead:'(max-width:767px) 100vw, 784px',support:'(max-width:767px) calc(100vw - 40px), 368px',night:'(max-width:767px) 78vw, 276px',single:'(max-width:767px) calc(100vw - 40px), 560px'}[role]||'(max-width:767px) calc(100vw - 40px), 368px';
 return `<figure><div class="photo" ${role==='area'?`style="aspect-ratio:${m.width}/${m.height}"`:''}><img src="${esc(m.small)}" srcset="${variants.map(v=>esc(v.src)+' '+v.width+'w').join(', ')}" sizes="${sizes}" width="${m.width}" height="${m.height}" alt="${esc(local(m.alt))}" data-record="${e.id}" data-role="${role}">${m.kind==='illustrative'?`<span class="kind">${esc(t('discover.photoIllustrative'))}</span>`:''}</div></figure>`;
}
function action(e){return `<button class="action" data-open="${e.id}" aria-haspopup="dialog" aria-label="${esc(t('discover.details')+': '+local(e.title))}">${esc(t('discover.details'))}${arrow}</button>`}
function imageButton(e,role){return `<button class="photo-button" data-open="${e.id}" aria-haspopup="dialog" aria-label="${esc(t('discover.details')+': '+local(e.title))}">${photo(e,role)}</button>`}
function entryCopy(e,heading='h2'){return `<div class="entry-copy"><p class="eyebrow">${esc(e.areaId?t('area.'+e.areaId):t('discover.night'))}</p><${heading}>${esc(local(e.title))}</${heading}><p class="summary">${esc(local(e.summary))}</p>${action(e)}</div>`}
// A lead needs a content reason. North and South Sunny Beach are described relative to "the central strip",
// so Central Sunny Beach anchors the Sunny Beach group. No other view has such a reason: Areas are peers,
// Places is comparison-first, and the four Night categories are alternatives (Night Clubs is first only by order).
const groupLead={'sunny-beach':'beach-central'};
const selectedEntries=()=>entries.filter(e=>e.view===view&&(area==='all'||e.areaId===area)&&(!query||(local(e.title)+' '+local(e.summary)+' '+local(e.detail)).toLocaleLowerCase().includes(query.toLocaleLowerCase())));
const card=(e,role,heading='h2')=>`<article class="${role}-item" data-id="${e.id}">${imageButton(e,role)}${entryCopy(e,heading)}</article>`;
// One result never floats alone in a wide field: photograph and text share the row.
const single=e=>`<article class="single-item" data-id="${e.id}">${imageButton(e,'single')}${entryCopy(e)}</article>`;
function results(){
 const selected=selectedEntries();
 if(!selected.length)return `<section class="empty"><h2>${esc(t('discover.searchEmptyTitle'))}</h2><p>${esc(t('discover.searchEmptyBody'))}</p></section>`;
 if(view==='areas')return selected.map(e=>`<article class="area-row" data-id="${e.id}">${imageButton(e,'area')}<div><h2>${esc(local(e.title))}</h2><p class="summary">${esc(local(e.summary))}</p>${action(e)}</div></article>`).join('');
 if(view==='places')return areas.map(a=>{const group=selected.filter(e=>e.areaId===a);return group.length?`<section class="place-group"><h2>${esc(t('area.'+a))}</h2><div>${group.map(e=>`<article class="place-item">${imageButton(e,'list')}<div><h3>${esc(local(e.title))}</h3><p class="summary">${esc(local(e.summary))}</p>${action(e)}</div></article>`).join('')}</div></section>`:''}).join('');
 if(selected.length===1)return single(selected[0]);
 if(view==='beaches'){
  const lead=selected.find(e=>groupLead[e.areaId]===e.id);
  const alternatives=lead?selected.filter(e=>e!==lead&&e.areaId===lead.areaId):[];
  const others=selected.filter(e=>e!==lead&&!alternatives.includes(e));
  const leadGroup=lead?`<section class="lead-group" aria-label="${esc(t('area.'+lead.areaId))}">${card(lead,'lead')}${alternatives.length?`<div class="support-stack">${alternatives.map(e=>card(e,'support','h3')).join('')}</div>`:''}</section>`:'';
  return leadGroup+(others.length?`<section class="support-group">${others.map(e=>card(e,'support',lead?'h3':'h2')).join('')}</section>`:'');
 }
 // Night: four equal alternatives in the navy field; on mobile a native horizontal strip with the next item visible.
 return `<section class="night-set">${selected.map(e=>card(e,'night')).join('')}</section>`;
}
// Review layer only (not site copy): what the current imagery cannot honestly carry.
const notes={
 areas:{en:'All four area photographs are regional (location unverified). Nessebar is a 1500 × 643 panorama: shown whole, never cropped tall.',bg:'Четирите снимки на райони са регионални (мястото не е потвърдено). Несебър е панорама 1500 × 643: показва се цяла, без висок кадър.'},
 beaches:{en:'Asset blockers: Central, North, South and Elenite beach photos are regional and reused from the intro/area images; only Nessebar and Sveti Vlas show the named beach (credited).',bg:'Блокери: снимките на Централния, Северния, Южния плаж и Елените са регионални и повторени от въведението/районите; само Несебър и Свети Влас показват самия плаж (с автор).'},
 places:{en:'Asset blockers: "Simple food pause" and "Old Town Pier" are illustrative stock; four places reuse area photographs.',bg:'Блокери: „Лесна спирка за храна“ и „Пристанът“ са илюстративни; четири места повтарят снимки на райони.'},
 night:{en:'Asset blockers: all four Night photos are generic illustrative stock; "Chill Cocktail Bars" shows a branded Aperol bottle and must be replaced.',bg:'Блокери: и четирите вечерни снимки са общи илюстративни; „Спокойни коктейл барове“ показва марката Aperol и трябва да се замени.'},
};
function render(){
 document.documentElement.lang=lang;
 const navViews=['areas','beaches','places','night'];
 const cue={areas:entries[3],beaches:entries[4],places:entries[13],night:entries[17]};
 document.getElementById('app').innerHTML=`<aside class="reviewbar"><strong>${lang==='bg'?'Визуален прототип · за преглед':'Visual prototype · for review'}</strong><a href="index.html">${lang==='bg'?'Сравнение':'Comparison index'}</a><a href="${url(view,lang,mode==='text'?'photo':'text')}">${lang==='bg'?'Навигация: ':'Navigation: '}${mode==='text'?(lang==='bg'?'A текст → B снимки':'A text → B photo cues'):(lang==='bg'?'B снимки → A текст':'B photo cues → A text')}</a><span class="review-note">${esc(notes[view][lang])}</span></aside>
 <header class="top"><div class="wrap"><a class="brand" href="index.html">${compass}${esc(t('nav.brand'))}</a><nav aria-label="${esc(t('nav.primary'))}"><a href="${url()}">${esc(t('nav.discover'))}</a><a href="index.html#scope">${esc(t('nav.plan'))}</a><div class="languages" aria-label="${esc(t('nav.language'))}">${['bg','en'].map(l=>`<button data-lang="${l}" aria-pressed="${l===lang}">${l.toUpperCase()}</button>`).join('')}</div></nav></div></header>
 <main><section class="intro"><div class="wrap intro-grid"><div><p class="eyebrow">${esc(t('discover.eyebrow'))}</p><h1>${esc(t('discover.title'))}</h1><p>${esc(t('discover.intro'))}</p></div><form class="search"><label for="search">${esc(t('discover.searchLabel'))}</label><input id="search" name="q" value="${esc(query)}" placeholder="${esc(t('discover.searchHint'))}"><button aria-label="${esc(t('discover.searchButton'))}" type="submit">${arrow}</button></form></div></section>
 <section class="browse"><div class="wrap"><nav class="view-nav" data-mode="${mode}" aria-label="${esc(t('discover.viewLabel'))}">${navViews.map(v=>`<a href="${url(v)}" ${v===view?'aria-current="page"':''}>${mode==='photo'?`<img src="${esc(cue[v].media.small)}" alt="">`:''}<span class="name">${esc(t('discover.'+v))}<small>${entries.filter(e=>e.view===v).length}</small></span></a>`).join('')}</nav>${view!=='areas'?`<nav class="filters" aria-label="${esc(t('discover.areaLabel'))}">${['all',...areas].map(a=>`<button data-area="${a}" aria-pressed="${a===area}">${esc(t(a==='all'?'discover.allAreas':'area.'+a))}</button>`).join('')}</nav>`:''}<p class="count">${count(selectedEntries().length)}</p></div></section>
 <section class="field ${view==='areas'?'areas-field':view==='beaches'?'beaches-field':view==='night'?'dark':''}"><div class="wrap" id="results">${results()}</div></section></main>
 <footer class="closing"><div class="wrap"><p class="signoff">${esc(t('footer.signoffLead'))}<em>${esc(t('footer.signoffAccent'))}</em></p><div class="identity">${esc(t('nav.brand'))}<small>${esc(t('footer.coast'))}</small></div></div></footer>`;
 document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{location.href=url(view,b.dataset.lang)});
 document.querySelectorAll('[data-area]').forEach(b=>b.onclick=()=>{area=b.dataset.area;render()});
 document.querySelector('.search').onsubmit=e=>{e.preventDefault();query=new FormData(e.target).get('q').trim();render()};
 document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openDetail(b.dataset.open,b));
}
let origin;
function storyMarkup(s){
 const resolve=(part,fallback)=>part?t(part.key):local(fallback);
 return `<p>${esc(resolve(s.copyParts?.lead,s.lead))}</p>${s.facts.length?`<dl class="facts">${s.facts.map(f=>`<div><dt><a href="${esc(f.source.url)}">${esc(local(f.label))}</a></dt><dd>${esc(local(f.value))}</dd></div>`).join('')}</dl>`:''}<p>${esc(s.copyParts?.profile?s.copyParts.profile.map(p=>t(p.key)).join(' '):local(s.profile))}</p>${s.nightlife?`<h3>${esc(t('discover.areaNightlife'))}</h3><p>${esc(local(s.nightlife.text))}</p>`:''}${s.history?.length?`<h3>${esc(t('discover.areaHistory'))}</h3><ul>${s.history.map(h=>`<li><a href="${esc(h.source.url)}">${esc(local(h.period))}</a> — ${esc(local(h.text))}</li>`).join('')}</ul>`:''}<h3>${esc(t('discover.activities'))}</h3><ul>${(s.copyParts?.todo?s.copyParts.todo.map(p=>t(p.key)):s.todo.map(local)).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${s.forWhom?`<h3>${esc(t('discover.goodFor'))}</h3><p>${esc(resolve(s.copyParts?.forWhom,s.forWhom))}</p>`:''}${s.practicalNote?`<p><strong>${esc(t('discover.areaPractical'))}:</strong> ${esc(resolve(s.copyParts?.practicalNote,s.practicalNote))}</p>`:''}`;
}
function openDetail(id,trigger){
 const e=entries.find(e=>e.id===id);if(!e)return;origin=trigger;
 const d=document.getElementById('detail'),m=e.media,c=m?.credit;
 d.className=e.story?'area-dialog':`compact ${e.view==='night'?'dark':''}`;
 d.innerHTML=`<div class="dialog-bar"><span>${esc(e.areaId?t('area.'+e.areaId):t('discover.night'))}</span><button id="close-detail">${esc(t('discover.closeDetails'))}<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><div class="dialog-grid"><div class="dialog-media">${photo(e,e.story?'areadetail':'detail')}${m?.kind==='regional'?`<p class="caption">${esc(local(m.alt))}</p>`:''}${c?`<p class="credit">${esc(c.author)} · <a href="${esc(c.sourceUrl)}">${esc(c.title)}</a> · <a href="${esc(c.licenseUrl)}">${esc(c.license)}</a><br>${esc(t('discover.photoEdited'))}</p>`:''}</div><div class="dialog-copy"><h2 id="detail-title">${esc(local(e.title))}</h2>${e.story?storyMarkup(e.story):`${e.id==='night-late-food'?'':`<p>${esc(local(e.summary))}</p>`}<p>${esc(local(e.detail))}</p>`}</div></div><footer class="dialog-foot"><a href="index.html#scope">${esc(t('discover.openPlan'))}${arrow}</a></footer>`;
 if(e.story&&m)d.querySelector('.dialog-media').style.maxWidth=(Math.min(750,m.width/2)+64)+'px';
 if(!d.open)d.showModal();d.scrollTop=0;document.getElementById('close-detail').onclick=()=>d.close();
 d.onclose=()=>origin?.focus();d.onclick=ev=>{if(ev.target===d){const r=d.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)d.close()}};
}
render();if(params.get('detail'))openDetail(params.get('detail'));
window.prototypeOpen=openDetail;
