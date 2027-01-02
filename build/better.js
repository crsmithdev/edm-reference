/* ---------- guesses, and a better example for each ---------- */
// The parts of a full entry that can be a guess. Example ids are written as verdict ids are: "groove:Jump-up".
const PARTS={prompt:'Prompt',clip:'Clip',tempo:'Tempo',groove:'Groove',palette:'Palette',origin:'Origin',sketch:'Sketch',form:'Arrangement'};
const RIGHTS=['Not sure','My own work','Free licence','Copyrighted'];
// what the reader gave: {id, at, now, link, text, rights, sent}. D.examples holds those that the build has used.
const given=(()=>{try{return JSON.parse(localStorage.examples||'[]')}catch{return []}})();
const split=id=>[id.slice(0,id.indexOf(':')),id.slice(id.indexOf(':')+1)];
const unsourced=f=>!f[1].length||/^no source/i.test(f[0]);
/** The kind of guess that a part of an entry is, or '' when a source, the reader's ears or the reader's example backs it. */
function guessOf(e,part){
 if(D.examples[`${part}:${e.name}`])return '';
 if(part=='prompt')return tested(e)?'':'unheard';
 if(part=='clip')return !e.clip?'no clip':verdict('clip:'+e.clip)=='fits'?'':'unheard';
 if(part=='sketch'||part=='form')return 'template';
 return {template:'template',silent:'no source',sourced:''}[Object.fromEntries(evidence(e))[part]]}
/** What the entry says now, as text for the one who replaces it. */
const nowOf=(e,part)=>part=='prompt'?e.prompt:part=='clip'?(c=>c?`${c.title} by ${c.artist}`:'No clip')(clips.get(e.clip)):part=='form'?e.structure.map(([n,b])=>`${n} ${b}`).join(', ')
 :part=='sketch'?Object.values(sketchOf(byName.get(e.name)).picks).filter(Boolean).map(t=>t.name).join(', '):e[part].filter(unsourced).map(f=>f[0]).join(' ');
/** The mark of a guess, which takes a better example: a yellow sign, with the reason in its tooltip. Nothing when the part is backed. */
function flag(e,part,why='',kind=guessOf(e,part)){
 const id=`${part}:${e.name}`,last=given.findLast(g=>g.id==id);
 if(D.examples[id])return '<span class="tag">Your example</span>';
 const say=`Guess, ${kind}. ${why?why.replace(/\.$/,'')+'. ':''}${last?last.sent?'Your example is sent. ':'Your example is saved, not sent. ':''}Click to give a better example`;
 return kind?`<button class="flag" data-better="${esc(id)}" aria-label="${esc(say)}" title="${esc(say)}">!</button>`:''}
/** The lines of a field: the sourced ones, then the others with the mark of a guess at their end. */
const guessed=(e,part,cite,more='')=>{
 const bare=e[part].filter(unsourced),backed=e[part].filter(f=>!unsourced(f));
 return facts(backed,cite)+(bare.length?(facts(bare,cite)+(backed.length?'':more)).replace(/<\/p>$/,` ${flag(e,part,'',bare.some(f=>/^no source/i.test(f[0]))?'no source':'template')}</p>`):'')};

/** Hands an example to the project, or throws. This is the one place that knows the host: the shelf that serve.ts puts around the page, which wakes the session that waits. */
async function deliver(x){
 const [part,name]=split(x.id);
 const markdown=`Better example for the ${PARTS[part].toLowerCase()} of **${name}** (\`${x.id}\`), from the EDM reference.\n\n- Now: ${x.now}\n- Link or file: ${x.link||'none'}\n- Rights: ${x.rights}\n- Text: ${x.text||'none'}\n\nFollow \`docs/better-examples.md\` in the edm-reference repository.`;
 const res=await fetch('send',{method:'POST',body:JSON.stringify({markdown,ids:[]})}).catch(()=>null);
 if(!res?.ok)throw new Error(res?`no shelf took it (${res.status})`:'no shelf here')}
const store=()=>{try{localStorage.examples=JSON.stringify(given)}catch{}};
/** Sends each example that has not left this browser. */
async function sendAll(){for(const x of given.filter(x=>!x.sent)){try{await deliver(x);x.sent=true;delete x.why}catch(err){x.why=err.message;break}}store()}

/** Asks for a better example. `about` is the explanation of the part, which a touch screen shows only here. */
function askBetter(id,about=''){
 const [part,name]=split(id),box=$('#better');
 box.innerHTML=`<form method="dialog"><h3>Better ${PARTS[part].toLowerCase()} for ${esc(name)}</h3><p class="note">${esc(nowOf(byName.get(name).full,part))}</p>${about?note(about):''}
 <label>Link or file path<input name="link" autocomplete="off" placeholder="https://"></label>
 <label>Or describe it<textarea name="text" rows="4"></textarea></label>
 <label>Rights<select name="rights">${RIGHTS.map(r=>`<option>${r}</option>`).join('')}</select></label>
 <div class="acts"><button class="btn main" value="send" disabled>Send</button><button class="btn" value="" formnovalidate>Cancel</button></div></form>`;
 const f=$('form',box),said=()=>f.link.value.trim()||f.text.value.trim();
 f.oninput=()=>{$('.main',f).disabled=!said()};
 f.onsubmit=async ev=>{
  if(ev.submitter?.value!='send')return;
  ev.preventDefault();$('.main',f).disabled=true;
  given.push({id,at:new Date().toISOString(),now:nowOf(byName.get(name).full,part),link:f.link.value.trim(),text:f.text.value.trim(),rights:f.rights.value,sent:false});
  await sendAll();
  box.close();keep(()=>byName.get(S.cur)?.full&&drawEntry(byName.get(S.cur)))};
 box.showModal();f.link.focus()}
