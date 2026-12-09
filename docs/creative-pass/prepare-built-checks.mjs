import fs from 'node:fs';const cp=(a,b,change)=>{const s=fs.readFileSync(a,'utf8');fs.writeFileSync(b,change(s))};
cp('docs/creative-pass/verify-final.mjs','docs/creative-pass/verify-built.mjs',s=>s.replaceAll("b.shot('final-","b.shot('built-").replace("'final-interaction-results.json'","'built-interaction-results.json'"));
cp('docs/creative-pass/tasks-contrast-final.mjs','docs/creative-pass/tasks-contrast-built.mjs',s=>s.replaceAll("b.shot('final-","b.shot('built-").replace("'final-tasks-contrast-results.json'","'built-tasks-contrast-results.json'"));
cp('docs/creative-pass/lighthouse.mjs','docs/creative-pass/lighthouse-built.mjs',s=>s.replace("'lighthouse-' + name","'built-lighthouse-' + name"));
console.log('Final-build checks prepared');
