// The two screens that take the place of the list and the entry: genres side by side, and all genres by year and tempo.
// They run with app.js in one script and use its helpers.

/* ---------- compare ---------- */
const LET='ABC',FEEL={'Four-on-the-floor':'#ffcb6b','Broken beat':'#82aaff','Half-time':'#c3e88d','':'#676e95'};
const compareAt=names=>'#compare='+names.map(encodeURIComponent).join('|');
/** How two genres are tied in the lineage data, as a sentence. */
function tieOf(a,b){
 if(a.parents.includes(b.n))return `${a.n} came from ${b.n}.`;
 if(b.parents.includes(a.n))return `${b.n} came from ${a.n}.`;
 const both=a.parents.filter(p=>b.parents.includes(p));
 return both.length?`Both came from ${both.join(' and ')}.`:`The data holds no lineage link between ${a.n} and ${b.n}.`}
/** Two or three genres side by side. What they share is said once, and what differs is drawn on one scale. */
function drawCompare(names){
 const xs=names.map(n=>byName.get(n)),n=xs.length,same=f=>xs.every(x=>f(x)==f(xs[0]))&&f(xs[0]);
 const letter=i=>`<span class="let" style="--c:${HUES[i]}" aria-hidden="true">${LET[i]}</span>`;
 const cols=f=>`<div class="cols">${xs.map((x,i)=>`<div style="--c:${HUES[i]}">${letter(i)}${f(x,i)}</div>`).join('')}</div>`;
 const row=(label,under,body)=>`<div class="row"><h3>${label}${under?`<small>${under}</small>`:''}</h3>${body}</div>`;
 const lane=(x,i,body,text)=>`<div class="lane" style="--c:${HUES[i]}">${letter(i)}${body}<span class="txt">${text}</span></div>`;
 for(const x of xs)sketchOf(x);
 const tab=t=>TABS.findIndex(a=>a[0]==t.tab),kits=xs.map(x=>new Set(x.full.techniques)),union=[...new Set(xs.flatMap(x=>x.full.techniques))].map(i=>techs.get(i)).sort((a,b)=>tab(a)-tab(b)),shared=union.filter(t=>kits.every(k=>k.has(t.id)));
 const words=xs.map(x=>items(x.p).filter(w=>!/\bbpm\b/i.test(w)&&!/^[A-G](#|♯|b|♭)? (major|minor)$/i.test(w)).map(key)),common=words[0].filter(w=>words.every(l=>l.includes(w)));
 const all=[same(x=>x.g)&&['Family',xs[0].g],same(x=>x.feel)&&['Groove',xs[0].feel],same(x=>x.k)&&['Prompt key',xs[0].k],same(x=>era(x.year))&&['Began in the',era(xs[0].year)],...shared.map(t=>[TAB[t.tab][1],t.name]),...common.map(w=>['Prompt word',w])].filter(Boolean);
 const total=x=>x.full.structure.reduce((a,s)=>a+s[1],0),most=Math.max(...xs.map(total));
 const beats=LANES.map((parts,r)=>`<span class="lab">${['Hats','Snare, clap or rim','Kick'][r]}</span>${xs.map((x,i)=>{
  const vel=Array(16).fill(0);for(const part of parts)for(const [s,,,v] of x.beat?.parts[part]||[])if(s<16)vel[Math.floor(s)]=Math.max(vel[Math.floor(s)],v);
  return letter(i)+vel.map((v,s)=>`<i class="${v?v<70?'ghost':'on':''} ${s&&s%4==0?'beat':''}" style="--c:${HUES[i]}"></i>`).join('')}).join('')}`).join('');
 const pattern=(x,tab)=>{const [t,own]=offers(x,tab)[0]||[];return t?`<div class="pat"><button class="pl" data-tech="${t.id}" aria-label="Play ${esc(t.name)}">${ICON.play}</button>${link(t.name)}<span class="pre">${mini(t)}</span></div>${note(about(t)+(own?'':', common in the family'))}`:note('No pattern linked')};
 const text=k=>cols(x=>x.full[k].map(f=>`<p>${esc(f[0])}${unsourced(f)?' <span class="tag hot">Guess</span>':''}</p>`).join(''));
 $('#screen').innerHTML=`<div class="cmp" style="--n:${n}"><div class="heads">${xs.map((x,i)=>`<div class="head" style="--c:${HUES[i]}">${letter(i)}${link(x.n)}${x.clip?`<button class="pl" data-clip="${esc(x.n)}" aria-label="Play the clip of ${esc(x.n)}" title="Clip, key ${i+1}">${ICON.play}</button>`:'<span class="pl off"></span>'}<button class="btn sm" data-sketch="sketch:${esc(x.n)}" data-label>${ICON.play}<span>Play sketch</span></button>${n>2?`<button class="ib" data-drop="${i}" aria-label="Remove ${esc(x.n)}">${ICON.x}</button>`:''}</div>`).join('')}
 ${n>2?'':`<label class="addg">${ICON.add}<input list="names" id="addg" placeholder="Add a genre" aria-label="Add a genre to compare"></label>`}</div>
 ${row('Same in all',`${all.length} ${all.length==1?'thing':'things'}`,`<div class="same">${all.map(([l,v])=>`<span class="tag"><small>${l}</small>${esc(v)}</span>`).join('')||note('Nothing that the data holds is the same in all of them.')}</div>`)}
 ${row('Tempo','60 to 200 BPM',`<div>${xs.map((x,i)=>lane(x,i,`<div class="track">${x.range?`<u style="left:${at(x.range[0])}%;width:${Math.max(1,at(x.range[1])-at(x.range[0]))}%"></u>`:''}<b style="left:${at(x.bpm)}%"></b></div>`,x.range?`<b>${x.range[0]} to ${x.range[1]}</b>, prompt ${x.bpm}`:`prompt <b>${x.bpm}</b>, no sourced range`)).join('')}
  <div class="axis"><span></span><div>${[60,80,100,120,140,160,180,200].map(t=>`<span style="left:${at(t)}%">${t}</span>`).join('')}</div><span></span></div>${note('The band is a range that a source gives. The dot is the tempo of the prompt.')}</div>`)}
 ${row('Groove','one bar, 16 steps',`<div><div class="grid">${beats}</div>${cols(x=>x.beat?note(`${esc(x.feel)}: ${link(x.beat.name)}${x.lent?', common in the family':''}`):note('No beat linked'))}</div>`)}
 ${row('Bass','',cols(x=>pattern(x,'basslines')))}${row('Chords','',cols(x=>pattern(x,'chords')))}
 ${row('Arrangement','a guess, to one scale, in bars',`<div>${xs.map((x,i)=>lane(x,i,`<div class="bars" style="width:${total(x)/most*100}%">${x.full.structure.map(([name,b])=>`<i style="--b:${b}" title="${esc(name)}, ${b} bars">${esc(name)}</i>`).join('')}</div>`,`<b>${total(x)} bars</b>, ${(total(x)*4/x.bpm).toFixed(1)} min`)).join('')}${note('<span class="tag">Template</span> The bar counts are written for this reference. No source gives them.')}</div>`)}
 ${row('Toolkit',`${union.length} linked, ${shared.length} shared`,`<div class="mat"><span></span>${xs.map((x,i)=>`<span class="dot">${letter(i)}</span>`).join('')}${union.map(t=>`<span>${link(t.name)}&nbsp;<span class="note">${TAB[t.tab][1]}</span></span>${kits.map((k,i)=>`<span class="dot ${k.has(t.id)?'':'no'}" style="--c:${HUES[i]}" title="${esc(xs[i].n)}: ${k.has(t.id)?'linked':'not linked'}"><i></i></span>`).join('')}`).join('')}</div>`)}
 ${row('Prompt words','only in one',cols((x,i)=>`<p class="only">${items(x.p).filter(w=>words[i].includes(key(w))&&!words.some((l,j)=>j!=i&&l.includes(key(w)))).map(w=>`<u>${esc(w)}</u>`).join(', ')||'<em>None</em>'}</p>`))}
 ${row('Lineage','',`<div>${xs.flatMap((a,i)=>xs.slice(i+1).map(b=>`<p>${esc(tieOf(a,b))}</p>`)).join('')}${cols(x=>note(`Came from ${x.parents.map(esc).join(', ')||'nothing listed'}`))}</div>`)}
 ${row('What it is','',text('definition'))}${row('Origin','',text('origin'))}${row('Palette','',text('palette'))}
 ${note('Sources are in each entry. Open a name to read them.')}</div>`}

/* ---------- map ---------- */
const M={family:'',hue:'family',at:''},Y0=1968,Y1=2027,B0=60,B1=200,pad={l:44,r:62,t:16,b:26};
let spots=new Map;
/** Every genre as a dot: across, the year that a script read in its origin text; up, the tempo of its prompt. A chosen genre shows its lineage. */
function drawPlot(){
 const box=$('#plot'),W=Math.max(720,box.clientWidth),H=Math.max(300,box.clientHeight-4),cell=9,taken=new Set;
 const fx=y=>pad.l+(Math.max(Y0,Math.min(Y1,y))-Y0)/(Y1-Y0)*(W-pad.l-pad.r),fy=b=>pad.t+(1-(Math.max(B0-6,Math.min(B1+8,b))-B0+6)/(B1-B0+14))*(H-pad.t-pad.b);
 // a free place for each dot near its true one, so that genres of one year and tempo sit side by side
 spots=new Map;
 for(const x of [...genres].sort((a,b)=>(a.year||9999)-(b.year||9999)||a.bpm-b.bpm||a.n.localeCompare(b.n))){
  const gx=Math.round((x.year?fx(x.year):W-28)/cell),gy=Math.round(fy(x.bpm)/cell);
  search:for(let r=0;r<40;r++)for(let dx=-r;dx<=r;dx++)for(const dy of r?[-(r-Math.abs(dx)),r-Math.abs(dx)]:[0]){
   const k=`${gx+dx},${gy+dy}`;if(taken.has(k))continue;taken.add(k);spots.set(x.n,[(gx+dx)*cell,(gy+dy)*cell]);break search}}
 const cur=byName.get(M.at),kin=cur?new Set([...cur.parents,...cur.kids]):new Set,shown=x=>!M.family||x.g==M.family,tint=x=>M.hue=='feel'?FEEL[x.feel]:FAMS[x.g][1];
 const edge=(a,b,c)=>{const p=spots.get(a),q=spots.get(b);return p&&q?`<path class="${c}" d="M${p[0]} ${p[1]}C${(p[0]+q[0])/2} ${p[1]},${(p[0]+q[0])/2} ${q[1]},${q[0]} ${q[1]}"/>`:''};
 // names: the chosen genre and its lineage, or the genres with the most links when none is chosen
 const ties=x=>x.parents.length+x.kids.length,year=n=>byName.get(n).year||0,boxes=[];
 const names=(cur?[cur.n,...[...kin].filter(n=>spots.has(n)).sort((a,b)=>year(a)-year(b))]:genres.filter(shown).sort((a,b)=>ties(b)-ties(a)).slice(0,14).map(x=>x.n)).map(n=>{
  const [px,py]=spots.get(n),w=n.length*6.4+8,left=px+w+10>W,bx=left?px-8-w:px+8,hit=boxes.some(b=>bx<b[0]+b[2]&&bx+w>b[0]&&Math.abs(py-b[1])<13);
  if(hit&&n!=cur?.n)return '';boxes.push([bx,py,w]);return `<text class="name" x="${left?px-8:px+8}" y="${py+4}" ${left?'text-anchor="end"':''}>${esc(n)}</text>`}).join('');
 box.innerHTML=`<svg width="${W}" height="${H}"><rect class="band" x="${W-pad.r+8}" y="${pad.t}" width="${pad.r-12}" height="${H-pad.t-pad.b}" rx="8"/><text x="${W-pad.r+14}" y="${H-8}">no year</text>
 <g class="lines">${[60,80,100,120,140,160,180,200].map(b=>`<line x1="${pad.l}" x2="${W-pad.r}" y1="${fy(b)}" y2="${fy(b)}"/><text x="${pad.l-8}" y="${fy(b)+4}" text-anchor="end">${b}</text>`).join('')}${[1970,1980,1990,2000,2010,2020].map(y=>`<line x1="${fx(y)}" x2="${fx(y)}" y1="${pad.t}" y2="${H-pad.b}"/><text x="${fx(y)}" y="${H-8}" text-anchor="middle">${y}</text>`).join('')}<text x="4" y="${pad.t+2}">BPM</text></g>
 ${cur?cur.parents.map(p=>edge(p,cur.n,'from')).join('')+cur.kids.map(k=>edge(cur.n,k,'to')).join(''):''}
 ${genres.map(x=>{const [px,py]=spots.get(x.n),on=shown(x)&&(!cur||x==cur||kin.has(x.n));return `<circle cx="${px}" cy="${py}" r="${x==cur?6.5:4}" style="--c:${tint(x)}" class="${on?'':'dim'} ${x==cur?'at':''}" data-g="${esc(x.n)}"/>`}).join('')}${names}</svg>`;
 $('#screen .count').innerHTML=`<b>${genres.filter(shown).length} genres</b> by year and tempo${cur?' <button class="link" data-none>Show all</button>':''}`;
 $('#key').innerHTML=M.hue=='feel'?Object.entries(FEEL).map(([l,c])=>`<span><i style="--c:${c}"></i>${l||'No beat linked'}</span>`).join(''):cur?'<span><u class="from"></u>came from</span><span><u class="to"></u>led to</span>':'<span>A dot is a genre in the colour of its family. Click one to draw its lineage.</span>';
 for(const c of $$('#screen .chip'))c.classList.toggle('on',!!$('select',c)?.selectedIndex)}
function drawSide(){
 const x=byName.get(M.at),side=$('#side');
 if(!x){side.innerHTML=`<h2>All genres</h2>${note(`Across: the year a genre began, or the middle of the years that its source gives. Up: the tempo of the prompt. ${genres.filter(g=>!g.year).length} genres with no year stand at the right. Dots that share a place sit side by side.`)}${note('The names are the genres with the most lineage links.')}`;return}
 const kin=a=>a.length?`<ul>${a.slice(0,10).map(n=>`<li>${node(n)}</li>`).join('')}${a.length>10?`<li class="note">and ${a.length-10} more</li>`:''}</ul>`:note('None listed in the sources'),parent=x.parents.find(p=>byName.get(p)?.full);
 sketchOf(x);side.style.setProperty('--l',mark(x)[1]);side.scrollTop=0;
 side.innerHTML=`<h2>${esc(x.n)}</h2>${note(esc(x.g))}${vitals(x)}
 <div class="acts">${x.clip?`<button class="btn sm main" data-clip="${esc(x.n)}" data-label>${ICON.play}<span>Play clip</span></button>`:''}<button class="btn sm ${x.clip?'':'main'}" data-sketch="sketch:${esc(x.n)}" data-label>${ICON.play}<span>Play sketch</span></button>${addBtn(x)}</div>
 <p>${esc(x.full.definition[0][0])}</p><p class="flow"><a class="link" href="${address(x.n)}">Open the entry</a>${parent?`<a class="link" href="${compareAt([x.n,parent])}">Compare with ${esc(parent)}</a>`:''}</p>
 <h3>Came from</h3>${kin(x.parents)}<h3>Led to, or includes</h3>${kin([...x.kids].sort((a,b)=>(byName.get(a)?.year||9999)-(byName.get(b)?.year||9999)))}`}
function drawMap(name){
 M.at=byName.get(name)?.full?name:'';
 if(!$('#plot'))$('#screen').innerHTML=`<div class="map"><div class="filt"><span class="count"></span>
 <label class="chip">Family<select id="mapfam" aria-label="Family"><option value="">Any</option>${Object.keys(FAMS).filter(f=>genres.some(x=>x.g==f)).map(f=>`<option ${f==M.family?'selected':''}>${f}</option>`).join('')}</select></label>
 <label class="chip">Colour<select id="maphue" aria-label="Colour the dots by"><option value="family">Family</option><option value="feel" ${M.hue=='feel'?'selected':''}>Groove</option></select></label>
 <label class="chip"><input list="names" id="find" placeholder="Find a genre" aria-label="Find a genre"></label><span id="key"></span></div>
 <div id="plot" role="img" aria-label="Every genre by year and tempo. The list holds the same data as text."></div><aside id="side" aria-label="The chosen genre"></aside></div>`;
 drawPlot();drawSide()}

/* ---------- about the evidence ---------- */
/** What the reference knows and how well: the coverage per field, the measured sets, and the verdicts of the reader. */
function drawAbout(){
 const {coverage,early,dated,outside,links,sources}=D.status,[ids,cite]=citer(),mine={...D.review,...kept},ruled=Object.entries(mine).filter(v=>v[1]),of=kind=>ruled.filter(([id])=>id.startsWith(kind+':'));
 const flat=['clip','prompt','pattern'].map(k=>[of(k).length,k]).filter(a=>a[0]).map(([n,k])=>`${n} ${k}${n==1?'':'s'}`).join(', ');
 const title=id=>{const [kind,...rest]=id.split(':'),name=rest.join(':');return kind=='clip'?`${clips.get(name)?.title}, clip`:kind=='pattern'?`${techs.get(name)?.name}, pattern`:`${name}, prompt`};
 const parts=[['How well each field is sourced',`<div class="cov">${Object.entries(coverage).map(([field,counts])=>`<span>${field[0].toUpperCase()+field.slice(1)}</span><span class="stack">${counts.map((c,i)=>c?`<i class="k${i}" style="--b:${c}" title="${c} ${['sourced','written as a template','with no source found'][i]}"></i>`:'').join('')}</span><span class="num">${Math.round(counts[0]/genres.length*100)}%</span>`).join('')}</div>
  <p class="note legend"><i class="k0"></i>sourced<i class="k1"></i>a template of this reference<i class="k2"></i>searched, no source found</p>${note(`${genres.length} genres in depth and ${sources.toLocaleString('en')} sources. The ${D.short.length} short entries hold a prompt and sample songs only.`)}`],
 ['Lineage and years',`<p>${genres.filter(x=>x.year).length} genres have a year and ${genres.filter(x=>x.full.began?.where?.length).length} a place, each with its source. ${early} of the ${dated.toLocaleString('en')} lineage links with two years put a genre before its parent, so at least one of the two years is wrong there. ${outside} of ${links.toLocaleString('en')} parents have no entry of their own.</p>`],
 ['Measured numbers',`<p>${Object.values(D.measured).filter(m=>m.form).length} styles have section lengths, ${Object.values(D.measured).filter(m=>m.tempo).length} a tempo, ${Object.values(D.measured).filter(m=>m.mode).length} a share of minor keys and ${Object.keys(D.loudness).length} a loudness. A genre shows the numbers of another style only when its entry names that style as a parent.</p>${bullets([`Sections and tempo: Raveform, CC BY 4.0.${cite('x-raveform')}`,`Tempo of the styles that Raveform lacks: GiantSteps, CC BY-SA 4.0.${cite('x-gs-tempo')} Listeners had reported a wrong tempo in the shop for these tracks, so they are no fair sample.`,`Keys: GiantSteps MTG, CC BY-SA 4.0.${cite('x-gs-key')}`,`Loudness: Mixgraph.${cite('x-mixgraph')}`])}`],
 ['Drum samples',`<p>A pattern can play ${Object.keys(D.kit.sounds).length} recorded sounds of a Roland TR-808 in place of the synthesized drums. ${out(D.kit.from.match(/https.*/)[0],'Michael Fischer’s sample set, 1994')}, CC0. The switch starts on the samples where a genre or a pattern names the machine.</p>`],
 ['Your verdicts',`<p>${ruled.length?`Judged: ${flat}.`:'None yet. An entry asks for one under its clip, its prompt and its patterns.'}</p>${ruled.length?`<div class="acts"><button class="btn" data-export>${ICON.down}Save review.json</button></div>${note('The verdicts stay in this browser. Put the saved file in the data folder of the project and build the page again to keep them.')}${bullets(ruled.map(([id,v])=>`${esc(title(id))}: <b>${v=='fits'?'fits':'does not fit'}</b>`))}`:''}`],
 ['Guesses',`<p>A tinted box with a dashed edge marks a part that no source backs, or that nobody has checked by ear. Its button takes a better example.</p>${kv(Object.entries(PARTS).map(([part,label])=>[label,`${genres.filter(x=>guessOf(x.full,part)).length} of ${genres.length}`]))}`],
 ...(given.length?[['Your better examples',`${bullets(given.map(g=>`${PARTS[split(g.id)[0]]}, ${esc(split(g.id)[1])}: ${esc(g.link||g.text)}. <b>${g.sent?'Sent':'Not sent'}</b>`))}<div class="acts">${given.some(g=>!g.sent)?'<button class="btn" data-resend>Send the rest</button>':''}<button class="btn" data-examples>${ICON.down}Save better-examples.json</button></div>`]]:[]),
 ['Keys',kv([['/','Search. “acid house vs acid techno” compares two genres.'],['Up, Down','Move through the list'],['1 to 4','Change the way to read a genre. On the compare screen, 1 to 3 play the clips.'],['Space','Play or stop'],['S','Play the sketch'],['A','Add to the blend']])]];
 $('#entry').innerHTML=`${back}<h2>About the evidence</h2><p class="prompt">Each statement of this reference is sourced, measured, computed by a named rule, or marked as a template.</p>${secs(sourced(ids,parts))}`}
