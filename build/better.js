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
/** Marks a part as a guess of a kind and offers to replace it. Without a kind the part comes back as it is. */
function guess(e,part,html,kind=guessOf(e,part)){
 const id=`${part}:${e.name}`,last=given.findLast(g=>g.id==id);
 if(D.examples[id])return `${html}<p><span class="tag">Your example</span></p>`;
 return kind?`<div class="guess">${html}<div class="ask"><span class="tag">Guess, ${kind}</span><button class="btn sm" data-better="${esc(id)}">Better example</button>${last?`<span class="note">${last.sent?'Sent':`Saved, not sent: ${esc(last.why||'')}`}</span>`:''}</div></div>`:html}
/** The lines of a field: the sourced ones as they are, then the others as a guess, even beside a sourced line. */
const guessed=(e,part,cite,more='')=>{
 const bare=e[part].filter(unsourced),backed=e[part].filter(f=>!unsourced(f));
 return facts(backed,cite)+(bare.length?guess(e,part,facts(bare,cite)+(backed.length?'':more),bare.some(f=>/^no source/i.test(f[0]))?'no source':'template'):'')};

/** Hands an example to the project, or throws. This is the one place that knows the host: today the shelf, which wakes the session that waits. */
async function deliver(x){
 if(!location.pathname.startsWith('/shelf/i/'))throw new Error('open the page on the shelf to send');
 const [part,name]=split(x.id);
 const markdown=`Better example for the ${PARTS[part].toLowerCase()} of **${name}** (\`${x.id}\`), from the EDM reference.\n\n- Now: ${x.now}\n- Link or file: ${x.link||'none'}\n- Rights: ${x.rights}\n- Text: ${x.text||'none'}\n\nFollow \`docs/better-examples.md\` in the edm-reference repository.`;
 const res=await fetch('send',{method:'POST',body:JSON.stringify({markdown,ids:[]})});
 if(!res.ok)throw new Error(res.status==401?'pair this browser with the shelf: aleph ui pair':`the shelf answered ${res.status}`)}
const store=()=>{try{localStorage.examples=JSON.stringify(given)}catch{}};
/** Sends each example that has not left this browser. */
async function sendAll(){for(const x of given.filter(x=>!x.sent)){try{await deliver(x);x.sent=true;delete x.why}catch(err){x.why=err.message;break}}store()}

function askBetter(id){
 const [part,name]=split(id),box=$('#better');
 box.innerHTML=`<form method="dialog"><h3>Better ${PARTS[part].toLowerCase()} for ${esc(name)}</h3><p class="note">Now: ${esc(nowOf(byName.get(name).full,part))}</p>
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
