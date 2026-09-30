import fs from 'node:fs';
import postcss from 'postcss';
const read=p=>fs.readFileSync(p,'utf8');
const write=(p,s)=>fs.writeFileSync(p,s.trimEnd()+'\n');
const replace=(p,a,b)=>{let s=read(p);if(!s.includes(a))throw Error('Missing '+p+' / '+a.slice(0,50));write(p,s.replace(a,b))};
replace('src/components/sections/CoastHero.tsx','<motion.div\n          className="coast-hero__copy"\n          initial={false}\n        >','<div className="coast-hero__copy">');
replace('src/components/sections/CoastHero.tsx','        </motion.div>\n      </div>','        </div>\n      </div>');
replace('src/components/sections/CoastHero.tsx',"{text('hero.title')}<em>","{text('hero.title')}{' '}<em>");
replace('src/pages/PlanPage.tsx','<span aria-label={text(\'discover.savedCount\') + \': \' + selectedStops.length + \'/4\'}>{selectedStops.length}<small>/4</small></span>','<p className="guide-saved__count"><span className="sr-only">{text(\'discover.savedCount\')}: {selectedStops.length} {text(\'plan.ofFour\')}</span><span aria-hidden="true">{selectedStops.length}<small>/4</small></span></p>');
replace('src/i18n/copy.ts',"'plan.savedTitle': 'Your saved stops',","'plan.savedTitle': 'Your saved stops',\n    'plan.ofFour': 'of 4',");
replace('src/i18n/copy.ts',"'plan.savedTitle': 'Твоите запазени спирки',","'plan.savedTitle': 'Твоите запазени спирки',\n    'plan.ofFour': 'от 4',");
replace('src/components/sections/PlanTeaser.tsx',"import { useReducedMotion }","import { motion, useReducedMotion }");
replace('src/components/sections/PlanTeaser.tsx','<div key={route.id}>','<motion.div key={route.id} initial={reducedMotion ? false : { x: 10 }} whileInView={{ x: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .42, ease: [0.22, 1, 0.36, 1] }}>');
replace('src/components/sections/PlanTeaser.tsx','              </Link>\n            </div>','              </Link>\n            </motion.div>');
replace('index.html','A modern interactive coastal guide for Sunny Beach, Nessebar, Sveti Vlas and Elenite - beaches, nightlife, local routes and archive-style stories shaped by years around the coast.','A bilingual guide to Sunny Beach, Nessebar, Sveti Vlas and Elenite. Explore coastal areas, choose an example day and collect up to four stops.');
const files=['src/components/layout/Nav.css','src/components/sections/CoastHero.css','src/components/sections/RhythmPicker.css','src/components/sections/CoastChapters.css','src/components/sections/PlaceStory.css','src/components/sections/PlanTeaser.css','src/pages/GuidePages.css'];
for(const p of files){
 let s=read(p);
 if(p.endsWith('CoastHero.css'))s=s.replace('rgba(8, 42, 60, .52) 52%','rgba(8, 42, 60, .72) 52%').replace('rgba(8,42,60,.55) 68%','rgba(8,42,60,.72) 68%').replace('font-weight: 400','font-weight: 500');
 if(p.endsWith('PlaceStory.css'))s=s.replace('#eee4d1','color-mix(in srgb, var(--cream-100) 92%, var(--gold-500))');
 if(p.endsWith('Nav.css'))s=s.replace('.coast-nav__brand:hover .coast-nav__mark svg','.coast-nav__brand:is(:hover, :focus-visible) .coast-nav__mark svg');
 if(p.endsWith('GuidePages.css'))s=s.replace('background: var(--navy-950);\n  color: var(--cream-50);','background: var(--cream-100);\n  color: var(--navy-950);').replace('.guide-page__compass { color: var(--gold-500); }','.guide-page__compass { color: var(--gold-700); }').replace('margin: 0 0 24px; color: var(--gold-500);','margin: 0 0 24px; color: var(--gold-700);').replace(/\.guide-page--discover \.guide-page__intro[^\n]*\n/g,'').replace('.guide-saved__heading > span { font-size: 2rem; white-space: nowrap; }','.guide-saved__count { margin: 0; font-size: 2rem; white-space: nowrap; }').replace('font-size: .65rem','font-size: .75rem');
 s=s.replace(/rgba\(\s*(8,\s*42,\s*60|250,\s*247,\s*239|197,\s*161,\s*100)\s*,\s*([\d.]+)\s*\)/g,(_,rgb,a)=>{const key=rgb.replace(/\s/g,'');const token=key==='8,42,60'?'navy-950':key==='250,247,239'?'cream-50':'gold-500';return 'color-mix(in srgb, var(--'+token+') '+Math.round(Number(a)*100)+'%, transparent)'});
 const root=postcss.parse(s),media=new Map();
 for(const node of [...root.nodes])if(node.type==='atrule'&&node.name==='media'){const key=node.params.replace(/\s/g,'');if(media.has(key)){media.get(key).append(...node.nodes);node.remove()}else{media.set(key,node);node.remove()}}
 for(const node of media.values())root.append(node);
 const merge=container=>{const rules=new Map();for(const node of [...container.nodes]){if(node.type==='atrule'&&node.nodes){merge(node);continue}if(node.type!=='rule')continue;const key=node.selector.replace(/\s+/g,' ').trim(),prev=rules.get(key);if(prev){node.prepend(...prev.nodes);prev.remove()}rules.set(key,node)}for(const node of rules.values()){const seen=new Set();for(const d of [...node.nodes].reverse())if(d.type==='decl'){if(seen.has(d.prop))d.remove();else seen.add(d.prop)}}};
 merge(root);
 write(p,root.toString());
}
console.log('Refinements complete');
