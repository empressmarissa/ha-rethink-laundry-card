// Assemble a self-contained ES module. Reuse the artwork and visual components,
// never load the mockup or its synthetic data in Home Assistant.
import fs from 'node:fs'
const file=name=>new URL(name,import.meta.url)
const read=name=>fs.readFileSync(file(name),'utf8')
const source=read('../mockups/laundry-room.html')
function part(a,b){
 const start=source.indexOf(a),end=source.indexOf(b,start+1)
 if(start<0||end<0)throw Error(a+' or '+b+' missing')
 return source.slice(start,end)
}
const css=part('<style>','</style>').slice(7).replaceAll(':root[data-mode=dark]',':host([data-mode=dark])').replaceAll(':root',':host')+read('live.css')
const visuals=[
 part('const icons={','const query=').replace('document.body.insertAdjacentHTML','surface.insertAdjacentHTML'),
 part('const kind=m','function eta('),
 part('const models=', 'const base=['),
 part('function setTime(', 'function onCard(').replace(' · in \${durationUntil(target)}',' · \${timeHint()}'),
 part('function dateBanner(', 'const policyText'),
 part('function badge(', 'function paintHome(')
  .replace("function badge(m){","function badge(m){ if(m.canWake)return ['wake','off','Wake '+m.label.toLowerCase()]; if(['Off','Sleep'].includes(m.phase))return ['asleep','lock','Not ready'];")
  .replace("({ready:'Remote Start ready'", "({wake:'Wake to check Remote Start',asleep:'Remote Start unavailable',ready:'Remote Start ready'")
  .replaceAll("m.schedule?", "m.saved?")
  .replace("if(m.schedule)", "if(m.saved)")
  .replace("m.phase==='Standby'?onCard(m):","m.saved||m.skipped||['Standby','Off','Sleep'].includes(m.phase)?onCard(m):"),
 part('function options(m,course)','function allowed('),
 part('function field(key','function review(m)').replace("Object.keys(models[m.k])","m.programmes")
  .replace('<span class="aux">\${icon(\'wifi\')} Preview only</span>','<span class="aux">\${icon(\'wifi\')} Local controls</span>')
  .replace(/<div class="subbar">.*?<\/div>/,'')
  .replace("message?notice(message,'yes','check'):''","''"),
].join('\n')
const js=read('live.js').replace('/* STYLE */',()=>JSON.stringify(css)).replace('/* VISUALS */',()=>visuals)
if(/preview only|simulate|sample time|18\*60\+42|document.body|durationUntil\(/i.test(js))throw Error('Demo in production')
fs.mkdirSync(file('../dist/'),{recursive:true})
fs.writeFileSync(file('../dist/rethink-laundry-card.js'),js)

