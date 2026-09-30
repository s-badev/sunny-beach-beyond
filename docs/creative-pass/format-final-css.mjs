import fs from 'node:fs';import postcss from 'postcss';
const files=['src/components/layout/Nav.css','src/components/sections/CoastHero.css','src/components/sections/RhythmPicker.css','src/components/sections/CoastChapters.css','src/components/sections/PlaceStory.css','src/components/sections/PlanTeaser.css','src/pages/GuidePages.css'];
for(const p of files){
 let s=fs.readFileSync(p,'utf8');
 if(p.endsWith('GuidePages.css')){
  s=s.replace('margin: 24px 0 32px; margin-top: 16px;','margin: 16px 0 32px;');
  s=s.replace('margin-bottom: 8px;\n  color: var(--gold-700);\n  font-size: .75rem; display: grid;', 'color: var(--gold-700);\n  font-size: .75rem; display: grid;');
  s=s.replace('border-left: 4px solid var(--gold-500);\n  padding: 24px 28px; border: 1px', 'padding: 24px 28px; border: 1px');
 }
 const root=postcss.parse(s);
 function fmt(node,depth){
  if(node.type==='decl'){node.raws.before='\n'+'  '.repeat(depth);node.raws.between=': ';return}
  if(node.type==='comment'){node.raws.before='\n\n'+'  '.repeat(depth);return}
  if(node.type==='rule'||node.type==='atrule'){node.raws.before='\n'+'  '.repeat(depth);node.raws.between=' ';if(node.nodes){for(const child of node.nodes)fmt(child,depth+1);node.raws.after='\n'+'  '.repeat(depth);node.raws.semicolon=true}}
 }
 for(const n of root.nodes)fmt(n,0);
 root.raws.after='\n';
 fs.writeFileSync(p,root.toString().trimStart());
}
console.log('CSS declarations consolidated and formatted');
