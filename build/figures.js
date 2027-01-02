/* ---------- a recipe as controls ---------- */
// a control per value that a recipe or a voice names: [label, lowest, highest, unit, true for a scale by ratio]
const DIAL={bpm:['Tempo',60,200,'BPM'],cutoff:['Cutoff',80,8000,'Hz',1],resonance:['Resonance',0,24,'dB'],resonancePercent:['Resonance',0,100,'%'],envmod:['Envelope depth',0,5000,'Hz'],decay:['Envelope decay',.03,1,'s'],pluck:['Decay',.05,2,'s'],glide:['Glide',0,.3,'s'],oscillators:['Voices',1,9,''],detune:['Detune',0,60,'cents'],semitones:['Detune',0,1,'semitones'],wobble:['LFO length',1,8,'sixteenths'],depth:['LFO depth',0,3000,'Hz'],ratio:['Modulator ratio',1,16,''],index:['Modulator depth',0,8,''],drive:['Drive',1,10,''],delay:['Delay',1,6,'sixteenths'],feedback:['Feedback',0,.9,''],bendTime:['Bend time',.01,.5,'s']};
const ORIG={},valueOf=(t,id)=>{const [a,b]=id.split('.');return b?t.voices[a][b]:t[a]},shown=(v,unit)=>`${v<10&&v%1?v.toFixed(2):Math.round(v*10)/10}${unit?' '+(v==1?unit.replace(/^(beat|bar|semitone|sixteenth|cent)s$/,'$1'):unit):''}`;
const turned=(v,[,lo,hi,,ratio])=>ratio?Math.round(Math.log(v/lo)/Math.log(hi/lo)*1000):v,read=(n,[,lo,hi,,ratio])=>ratio?Math.round(lo*(hi/lo)**(n/1000)/10)*10:n;
/** One slider with its name and its value. `attr` says what it moves. */
function slider(attr,id,spec,v){
 const [label,lo,hi,unit,ratio]=spec,span=hi-lo;
 return `<div class="dial"><label for="d-${id}">${label}</label><input id="d-${id}" type="range" ${attr} ${ratio?'min="0" max="1000"':`min="${lo}" max="${hi}" step="${span<=2?.01:unit=='sixteenths'?.5:span<=300?1:50}"`} value="${turned(v,spec)}" aria-valuetext="${shown(v,unit)}"><output>${shown(v,unit)}</output></div>`}
const dial=(t,id)=>slider(`data-dial="${id}"`,id,DIAL[id.split('.').pop()],valueOf(t,id));
/** The values that a recipe line names and that a slider can move. */
const named=(t,text)=>[...text.matchAll(/\{(\w+)(?:\.(\w+))?\}/g)].map(m=>m[2]?`${m[1]}.${m[2]}`:m[1]).filter(id=>DIAL[id.split('.').pop()]&&typeof valueOf(t,id)=='number');
// the voices that keep one filter for the whole pattern, as the player decides it
const mono=v=>v.mono||v.sound=='acid'||v.sound=='reese'||v.sound=='saw'&&v.oscillators===1;
// a change is heard at the next note when the player reads the value per note; otherwise the pattern starts its bar again
const live=(v,param)=>mono(v)?!!v.envmod&&['cutoff','envmod','decay','glide'].includes(param):!['drive','delay','feedback'].includes(param);
const response=new OfflineAudioContext(1,1,44100),HZ=Float32Array.from({length:110},(_,i)=>20*1000**(i/109));
/** The filter of a voice as a curve from 20 Hz to 20 kHz. A dashed curve shows how far its envelope or its LFO opens it. */
function curve(v,part){
 const q=v.resonance??(v.resonancePercent??0)*.2,open=v.envmod?v.cutoff+v.envmod:v.wobble?v.cutoff+v.depth:0,W=520,H=118;
 const db=cut=>{const mag=new Float32Array(110),ph=new Float32Array(110),f=response.createBiquadFilter();f.frequency.value=Math.min(20000,cut);f.Q.value=q;f.getFrequencyResponse(HZ,mag,ph);
  const one=[...mag];if(mono(v)){f.Q.value=0;f.getFrequencyResponse(HZ,mag,ph)}return one.map((m,i)=>20*Math.log10(m*(mono(v)?mag[i]:1)))};
 const px=i=>42+i/109*(W-48),py=d=>8+(24-Math.max(-48,Math.min(24,d)))/72*(H-26),path=cut=>db(cut).map((d,i)=>`${i?'L':'M'}${px(i).toFixed(1)} ${py(d).toFixed(1)}`).join('');
 return `<svg class="curve" data-curve="${part}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Low-pass filter at ${v.cutoff} Hz with ${shown(q,'dB')} of resonance">${[0,-24].map(d=>`<line x1="42" x2="${W-6}" y1="${py(d)}" y2="${py(d)}"/><text x="0" y="${py(d)+4}">${d} dB</text>`).join('')}${[[100,'100 Hz'],[1000,'1 kHz'],[10000,'10 kHz']].map(([f,l])=>`<text x="${px(Math.log(f/20)/Math.log(1000)*109)-14}" y="${H-2}">${l}</text>`).join('')}${open?`<path class="open" d="${path(open)}"/>`:''}<path d="${path(v.cutoff)}"/></svg>`}
/** The recipe, with a slider under each line that names a value, then the other values of each voice. */
function recipeView(t){
 const lines=t.recipe.map(([l,v])=>[l,v,t.parts?named(t,v):[]]),said=new Set(lines.flatMap(l=>l[2]));
 const voices=t.parts?Object.entries(t.voices).filter(([n])=>t.parts[n]):[];
 const rest=voices.map(([n,v])=>[n,v,Object.keys(DIAL).filter(k=>typeof v[k]=='number'&&!said.has(`${n}.${k}`)&&!(k=='detune'&&(v.oscillators??1)==1)&&!(k=='oscillators'&&mono(v))).map(k=>`${n}.${k}`)]).filter(([n,v,ids])=>ids.length||v.cutoff&&!DRUMS[n]);
 if(!said.size&&!rest.length)return kv(lines.map(([l,v])=>[l,esc(fill(t,v))]));
 return `<div data-tune="${t.base}"><dl class="kv">${lines.map(([l,v,ids],i)=>`<dt>${esc(l)}</dt><dd><span data-say="${i}">${esc(fill(t,v))}</span>${ids.map(id=>dial(t,id)).join('')}</dd>`).join('')}</dl>
  ${rest.length||!said.has('bpm')?`<h4>The sound that plays here</h4>${said.has('bpm')?'':dial(t,'bpm')}`:''}${rest.map(([n,v,ids])=>`<details ${rest.length<3?'open':''}><summary>${esc(n)}</summary>${ids.map(id=>dial(t,id)).join('')}${v.cutoff&&!DRUMS[n]?curve(v,n)+(v.envmod||v.wobble?note(`The dashed curve is how far ${v.envmod?'the envelope':'the LFO'} opens it.`):''):''}</details>`).join('')}
  <div class="acts">${voices.filter(([n,v])=>v.cutoff&&!DRUMS[n]&&live(v,'cutoff')).slice(0,1).map(([n])=>`<button class="btn sm" data-sweep="${n}">Sweep the ${esc(n)} filter over 8 bars</button>`).join('')}<button class="btn sm" data-restore>Reset the values</button></div>
  ${note('A slider changes the sentence, the curve and the sound together. It does not change the source’s advice. Some changes start the bar again.')}</div>`}
/** Moves one value of a technique. Its variations share its voices, and each control on the page follows. */
function setDial(el,done){
 const box=el.closest('[data-tune]'),t=current(techs.get(box.dataset.tune)),id=el.dataset.dial,[a,b]=id.split('.'),spec=DIAL[b||a],v=read(+el.value,spec);
 ORIG[t.base]??=structuredClone({voices:t.voices,bpm:t.bpm});
 if(b)t.voices[a][b]=v;else for(const o of family(t))o.bpm=v;
 for(const d of $$(`[data-dial="${id}"]`,box)){if(d!=el)d.value=el.value;d.setAttribute('aria-valuetext',shown(v,spec[3]));d.nextElementSibling.textContent=shown(v,spec[3])}
 for(const s of $$('[data-say]',box))s.textContent=fill(t,t.recipe[s.dataset.say][1]);
 for(const c of $$('[data-curve]',box))c.outerHTML=curve(t.voices[c.dataset.curve],c.dataset.curve);
 if(done&&(!b||!live(t.voices[a],b)))again(t.id)}
function restore(b){
 const t=techs.get(b.closest('[data-tune]').dataset.tune),was=ORIG[t.base];if(!was)return;
 for(const [n,v] of Object.entries(was.voices)){for(const k of Object.keys(t.voices[n]))delete t.voices[n][k];Object.assign(t.voices[n],v)}
 for(const o of family(t))o.bpm=was.bpm;
 delete ORIG[t.base];keep(()=>drawEntry(byName.get(S.cur)));again(current(t).id);drawPlayer()}
/** Opens the filter of a line over 8 bars, then sets it back. */
function sweep(b){
 const box=b.closest('[data-tune]'),t=current(techs.get(box.dataset.tune)),v=t.voices[b.dataset.sweep],from=v.cutoff,to=Math.min(8000,from*8),t0=performance.now(),ms=8*240/t.bpm*1000,el=$(`[data-dial="${b.dataset.sweep}.cutoff"]`,box);
 if(P.tech?.id!=t.id)playTech(techOf(t.id));b.disabled=true;
 const put=hz=>{if(el.isConnected){el.value=turned(hz,DIAL.cutoff);setDial(el)}v.cutoff=hz};
 const step=now=>{const f=Math.min(1,(now-t0)/ms);if(f<1&&P.tech?.id==t.id){put(Math.round(from*(to/from)**f));return requestAnimationFrame(step)}put(from);b.disabled=false};
 requestAnimationFrame(step)}

/* ---------- the figure of a concept ---------- */
const beats=(n,every,p,v=110)=>Array.from({length:n},(_,i)=>[i*every,1,p,v]),four=(bars=1)=>beats(bars*4,4,36,120);
const box=(W,H,label,body,cls='')=>`<svg class="figure ${cls}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${body}</svg>`;
const txt=(x,y,s,at='')=>`<text x="${x}" y="${y}" ${at}>${esc(s)}</text>`,rule=(x1,y1,x2,y2,o=1)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" opacity="${o}"/>`,block=(x,y,w,h,at='')=>`<rect x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" width="${(+w).toFixed(1)}" height="${(+h).toFixed(1)}" rx="2" ${at}/>`;
const dbOf=x=>10**(x/20),minutes=s=>`${Math.floor(s/60)}:${String(Math.round(s)%60).padStart(2,'0')}`,copyOf=id=>structuredClone({parts:techs.get(id).parts,voices:techs.get(id).voices,bars:techs.get(id).bars,bpm:techs.get(id).bpm});
/** `hits` accents spread as evenly as possible over `steps`: step i holds one when i x hits mod steps is below hits. */
const spread=(hits,steps,turn=0)=>Array.from({length:steps},(_,i)=>((i+turn)%steps)*hits%steps<hits);
const SCALES={minor:['Natural minor',[0,2,3,5,7,8,10]],dorian:['Dorian',[0,2,3,5,7,9,10]],phrygian:['Phrygian',[0,1,3,5,7,8,10]],harmonic:['Harmonic minor',[0,2,3,5,7,8,11]],major:['Major',[0,2,4,5,7,9,11]],mixolydian:['Mixolydian',[0,2,4,5,7,9,10]]};
/** The twelve note names for a scale: a mode takes the sharps or flats of the major or minor key that shares its notes. */
function scaleNames(scale,root){
 const names=[...spell((root+({dorian:7,phrygian:5,mixolydian:5}[scale]||0))%12,scale=='major'||scale=='mixolydian'?'major':'minor')];
 if(scale=='harmonic')names[(root+11)%12]=NOTE[(root+11)%12];
 return names}
/** The hits of a build: each stretch is half as long as the one before it and twice as fast, up to sixteenths. */
function roll(bars,gap){
 const end=bars*16,out=[];let at=0,left=end,step=8;
 while(at<end-gap*4){const until=step==1?end:at+left/2;for(;at<Math.min(until,end-gap*4)-.01;at+=step)out.push(at);left=end-until;if(step>1){at=until;step/=2}}
 return out}
/* A figure: `start` holds its values, `dials` its sliders [key, label, lowest, highest, unit, ratio], `sets` its ready values [label, values],
   `picks` its choices {key: [[value, label]]}, `tech(f)` what plays, and `draw(f)` the drawing with a sentence that states its numbers. */
const FIGURES={
 swing:{start:{share:60},dials:[['share','Swing',50,75,'%']],sets:[50,54,62,66].map(v=>[v+'%',{share:v}]),
  tech:f=>{const t=copyOf('speed-garage-beat');for(const [n,notes] of Object.entries(t.parts))if(n!='kick')t.parts[n]=notes.map(([s,d,p,v])=>{const at=Math.floor(s);return [at%2?at+(f.share-50)/50:at,d,p,v]});return t},
  draw(f){
   const t=this.tech(f),names=Object.keys(t.parts).reverse(),w=29,left=44,h=20,H=names.length*h+16;let s='';
   for(let i=0;i<=16;i++)s+=rule(left+i*w,0,left+i*w,H-16,i%4?.45:1);
   names.forEach((n,r)=>{s+=txt(0,r*h+14,n);for(const [st,,,v] of t.parts[n])if(st<16){if(Math.floor(st)%2&&n!='kick')s+=block(left+Math.floor(st)*w+1.5,r*h+3.5,11,h-7,'class="was"');s+=block(left+st*w+1,r*h+3,12,h-6,`opacity="${v<70?.5:1}"`)}});
   [1,2,3,4].forEach(b=>s+=txt(left+(b-1)*4*w+3,H-3,b));
   const ms=15e3/t.bpm*(f.share-50)/50;
   return [box(left+16*w+4,H,`One bar at ${f.share}% swing`,s),`<b>${f.share==50?'Straight.':f.share>=66&&f.share<=67?'A triplet feel.':'Swung.'}</b> At ${t.bpm} BPM every second sixteenth plays ${Math.round(ms)} ms late. The outlines show the straight positions.`]}},
 euclid:{start:{hits:3,steps:8,turn:0},dials:[['hits','Hits',1,16,''],['steps','Steps',4,16,''],['turn','Turn',0,15,'']],sets:[['Tresillo, 3 in 8',{hits:3,steps:8,turn:0}],['Cinquillo, 5 in 8',{hits:5,steps:8,turn:0}],['5 in 16',{hits:5,steps:16,turn:0}],['7 in 16',{hits:7,steps:16,turn:0}],['Kick, 4 in 16',{hits:4,steps:16,turn:0}]],
  fix:f=>{f.hits=Math.min(f.hits,f.steps);f.turn%=f.steps},
  tech(f){const on=spread(f.hits,f.steps,f.turn);let len=f.steps;while(len%16)len+=f.steps;return {bpm:124,bars:len/16,voices:{kick:{},rim:{}},parts:{kick:four(len/16),rim:Array.from({length:len},(_,i)=>i).filter(i=>on[i%f.steps]).map(i=>[i,1,37,115])}}},
  draw(f){
   const on=spread(f.hits,f.steps,f.turn),R=52,at=(i,r)=>{const a=i/f.steps*2*Math.PI-Math.PI/2;return [66+r*Math.cos(a),62+r*Math.sin(a)]},pts=on.flatMap((v,i)=>v?[at(i,R).map(n=>n.toFixed(1)).join(' ')]:[]),w=Math.min(26,370/f.steps);
   const gaps=on.flatMap((v,i)=>v?[i]:[]).map((s,i,a)=>(a[i+1]??a[0]+f.steps)-s);
   return [box(520,124,`${f.hits} hits in ${f.steps} steps`,`<circle cx="66" cy="62" r="${R}" class="ring"/>${pts.length>1?`<path d="M${pts.join('L')}Z"/>`:''}${on.map((v,i)=>{const [x,y]=at(i,R);return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${v?6:3}" class="${v?'':'rest'}"/>`}).join('')}${on.map((v,i)=>block(140+i*w,46,w-3,30,v?'':'class="rest"')).join('')}`),
    `<b>${f.hits} in ${f.steps}.</b> The gaps are ${gaps.join(', ')} steps.${f.steps%16?` The pattern meets the bar again after ${this.tech(f).bars} ${this.tech(f).bars==1?'bar':'bars'}.`:''}`]}},
 modes:{start:{scale:'phrygian',root:9},picks:{scale:Object.entries(SCALES).map(([k,[n]])=>[k,n]),root:NOTE.map((n,i)=>[i,n])},dials:[],
  tech(f){const up=[...SCALES[f.scale][1],12],low=33+near(+f.root-9);return {bpm:112,bars:2,voices:{lead:{sound:'synth',cutoff:3200,oscillators:2,detune:7,pluck:.5},bass:{sound:'sub',mono:true,wave:'triangle',cutoff:500,glide:.04}},parts:{lead:[...up,...up.slice(0,-1).reverse(),0].map((n,i)=>[i*2,2,low+24+n,SCALES.minor[1].includes(n%12)?92:118]),bass:[[0,32,low,95]]}}},
  draw(f){
   const [name,on]=SCALES[f.scale],r=+f.root,names=scaleNames(f.scale,r),base=SCALES.minor[1],w=42;
   const s=Array.from({length:13},(_,i)=>{const has=on.includes(i%12),was=base.includes(i%12);return block(i*w+1,8,w-4,40,has?was?'':'class="hot"':'class="rest"')+(has?txt(i*w+w/2-1,33,names[(r+i)%12],'text-anchor="middle" class="on"'):was?txt(i*w+w/2-1,33,names[(r+i)%12],'text-anchor="middle"'):'')+txt(i*w+w/2-1,64,i,'text-anchor="middle"')}).join('');
   const moved=on.filter(n=>!base.includes(n)).map(n=>names[(r+n)%12]);
   return [box(13*w,70,`${name} on ${names[r]}`,s),`<b>${names[r]} ${name}.</b> ${moved.length?`${moved.join(' and ')} ${moved.length==1?'is the note':'are the notes'} that natural minor does not have.`:'The scale to compare the others with.'} The numbers count semitones above the key note.`]},
  after:cite=>`<h4>Share of minor keys on released tracks</h4><dl class="nums">${Object.entries(D.measured).filter(m=>m[1].mode).sort((a,b)=>b[1].mode.minor-a[1].mode.minor).map(([n,m])=>`<div><dt>${link(n)}</dt><dd>${m.mode.minor}%<small>${m.mode.n} tracks</small></dd></div>`).join('')}</dl>${note(`Hand-labelled keys.${cite('x-gs-key')}`)}`},
 form:{start:{style:'House',bpm:125},picks:{style:Object.keys(D.measured).filter(n=>D.measured[n].form).map(n=>[n,n])},dials:[['bpm','Tempo',90,180,'BPM']],
  fix:(f,k)=>{if(k=='style')f.bpm=D.measured[f.style].tempo.bpm[0]},
  draw(f){
   const m=D.measured[f.style].form,W=520,x=b=>b/m.track[0]*W,bar=240/f.bpm,drop=m.dropAt[0],parts=[['Intro',0,m.intro[0],.45],['First drop',drop,m.drop[0],1],['Breakdown',drop+m.drop[0],m.breakdown[0],.3],['Outro',m.track[0]-m.outro[0],m.outro[0],.45]];
   return [box(W,92,`The parts of a ${f.style} track`,`${block(0,24,W,26,'class="rest"')}${parts.map(([n,at,len,o])=>block(x(at),24,x(len)-2,26,`opacity="${o}"`)).join('')}${parts.map(([n,at],i)=>txt(Math.min(x(at),W-56),i==2?64:16,n)+txt(Math.min(x(at),W-56),i==2?80:64,minutes(at*bar))).join('')}`),
    `<b>${m.track[0]} bars, ${minutes(m.track[0]*bar)} at ${f.bpm} BPM.</b> The first drop comes at bar ${drop}, ${minutes(drop*bar)} in, and lasts ${m.drop[0]} bars or ${Math.round(m.drop[0]*bar)} s. A build-up lasts ${m.build[0]} bars.`]},
  after:cite=>note(`Medians of tracks from DJ mixes. The middle half of the tracks can differ by 16 bars or more, and the grey stretch is not one part.${cite('x-raveform')}`)},
 build:{start:{bars:8,gap:1,rise:7},dials:[['bars','Length',4,16,'bars'],['gap','Silence',0,4,'beats'],['rise','Pitch rise',0,12,'semitones']],sets:[['Eight bars, one beat of silence',{bars:8,gap:1,rise:7}],['Short: four bars',{bars:4,gap:1,rise:5}],['No silence',{gap:0}]],
  tech(f){const end=f.bars*16,at=roll(f.bars,f.gap);return {bpm:128,bars:f.bars+4,voices:{snare:{},kick:{},clap:{},ohat:{},crash:{},bass:{sound:'saw',cutoff:600,oscillators:1,detune:0}},parts:{snare:at.map(s=>[s,1,Math.round(38+f.rise*s/end),Math.round(45+75*s/end)]),crash:[[end,4,49,115]],kick:four(4).map(([s,...n])=>[s+end,...n]),clap:beats(8,8,39,110).map(([s,...n])=>[s+4+end,...n]),ohat:beats(16,4,46,95).map(([s,...n])=>[s+2+end,...n]),bass:beats(16,4,33,100).map(([s,...n])=>[s+2+end,...n])}}},
  draw(f){
   const at=roll(f.bars,f.gap),end=f.bars*16,W=520,x=s=>s/(end+16)*W,h=s=>12+58*s/end;let s='';
   for(let b=0;b<=f.bars+1;b++)s+=rule(x(b*16),4,x(b*16),80,b%4?.4:1);
   return [box(W,96,`A build of ${f.bars} bars`,`${s}${at.map(a=>block(x(a),80-h(a),Math.max(1.4,x(1)-.8),h(a),`opacity="${(.4+.6*a/end).toFixed(2)}"`)).join('')}${f.gap?block(x(end-f.gap*4),4,x(f.gap*4),76,'class="was"'):''}${[0,4,8,12].map(a=>block(x(end+a),20,x(2),60,'class="hot"')).join('')}${txt(2,94,'Snare')}${txt(x(end),94,'Kick returns')}`),
    `<b>${at.length} hits in ${f.bars} bars, ${(f.bars*240/128).toFixed(1)} s at 128 BPM.</b> Each stretch is half as long as the one before it and twice as fast. ${f.gap?`The last ${f.gap==1?'beat is':`${f.gap} beats are`} silent.`:'The roll runs into the drop.'}`]}},
 filter:{start:{cutoff:320,resonance:14,envmod:2200,decay:.18},dials:['cutoff','resonance','envmod','decay'].map(k=>[k,...DIAL[k]]),sets:[['Closed',{cutoff:200,envmod:600}],['Squelch',{cutoff:320,resonance:16,envmod:2200}],['Open',{cutoff:2500,resonance:6}],['No resonance',{resonance:0}]],
  tech(f){const t=copyOf('acid-line');Object.assign(t.voices.bass,f);return t},
  draw(f){return [curve({sound:'acid',...f},'bass'),`<b>Cutoff ${f.cutoff} Hz, about ${pitchName(Math.round(69+12*Math.log2(f.cutoff/440)))}.</b> Each note opens the filter to ${f.cutoff+f.envmod} Hz, the dashed curve, and lets it fall back.`]}},
 lfo:{start:{length:4,depth:450,bpm:140},dials:[['length','Cycle',1,16,'sixteenths'],['depth',...DIAL.depth],['bpm',...DIAL.bpm]],sets:[['One per beat',{length:4}],['Two per beat',{length:2}],['Triplets',{length:4/3}],['One per bar',{length:16}]],
  tech(f){const t=copyOf('wobble-bass');t.bpm=f.bpm;Object.assign(t.voices.bass,{wobble:f.length,depth:f.depth});return t},
  draw(f){
   const W=520,H=92,y=v=>42-v*30*Math.max(.08,f.depth/1500),line=Array.from({length:261},(_,i)=>`${i?'L':'M'}${i*2} ${y(Math.sin(i/260*16/f.length*2*Math.PI)).toFixed(1)}`).join('');
   return [box(W,H,'One bar of the oscillator',`${[0,1,2,3,4].map(b=>rule(b*W/4,4,b*W/4,78)).join('')}<path d="${line}"/>${[1,2,3,4].map(b=>txt((b-1)*W/4+3,H-3,'Beat '+b)).join('')}`),`<b>${(f.bpm/15/f.length).toFixed(2)} Hz at ${f.bpm} BPM.</b> One bar holds ${+(16/f.length).toFixed(2)} ${f.length==16?'cycle':'cycles'}.`]}},
 detune:{start:{count:7,cents:28},dials:[['count','Voices',1,9,''],['cents','Detune',0,60,'cents']],sets:[['One voice',{count:1}],['Three, close',{count:3,cents:10}],['Supersaw',{count:7,cents:28}],['Too far',{count:7,cents:60}]],
  tech(f){const t=copyOf('supersaw');Object.assign(t.voices.lead,{oscillators:f.count,detune:f.cents});return t},
  draw(f){
   const W=520,x=c=>W/2+c*3.8,all=Array.from({length:f.count},(_,i)=>f.count>1?f.cents*(2*i/(f.count-1)-1):0),beat=440*(2**(f.cents/1200)-2**(-f.cents/1200));
   return [box(W,84,`${f.count} voices`,`${[-60,-30,0,30,60].map(c=>rule(x(c),6,x(c),64,c?.5:1)+txt(x(c),80,c?`${c>0?'+':'−'}${Math.abs(c)}`:'in tune','text-anchor="middle"')).join('')}${all.map(c=>block(x(c)-2.5,12,5,46)).join('')}`),
    `<b>${f.count==1?'One voice, no beating.':`The outer voices sit ${Math.round(2*f.cents)} cents apart.`}</b> ${f.count==1?'':`At A4 they beat ${beat.toFixed(1)} times a second, and an octave lower half as often.`}`]}},
 delay:{start:{bpm:122,length:3,feedback:.55},dials:[['bpm',...DIAL.bpm],['length',...DIAL.delay],['feedback',...DIAL.feedback]],sets:[['Eighth',{length:2}],['Dotted eighth',{length:3}],['Quarter',{length:4}]],
  tech(f){const t=copyOf('dub-chord');t.bpm=f.bpm;Object.assign(t.voices.chord,{delay:f.length,feedback:f.feedback});return t},
  draw(f){
   const W=520,w=W/32,ms=15e3/f.bpm*f.length;let s='',v=1;
   for(let i=0;i<=32;i+=4)s+=rule(i*w,4,i*w,74,i%16?.5:1);
   for(let at=0;at<32&&v>.03;at+=f.length){s+=block(at*w+1,74-64*v,w*.8,64*v,at?`opacity="${(.35+.6*v).toFixed(2)}"`:'class="hot"');v=at?v*f.feedback:1}
   return [box(W,90,'One chord and its echoes over two bars',s+txt(2,88,'Bar 1')+txt(16*w+2,88,'Bar 2')),`<b>${shown(f.length)} sixteenths at ${f.bpm} BPM is ${Math.round(ms)} ms.</b> Each echo keeps ${Math.round(f.feedback*100)}% of the level of the one before it.`]},
  after:(cite,f)=>`<h4>Every length at ${f.bpm} BPM</h4>${numbers(f.bpm,9)}`},
 'kick-bass':{start:{note:33,kick:45,where:2},dials:[['note','Bass note',28,43,'note'],['kick','Kick',35,80,'Hz']],picks:{where:[[0,'Bass on the kick'],[2,'Bass on the off-beat'],[1,'Bass right after the kick']]},sets:[['Tune the kick to the bass',{tie:1}],['A fifth above the bass',{tie:1.5}]],
  fix:f=>{if(f.tie){let k=hz(f.note)*f.tie;while(k<35)k*=2;while(k>80)k/=2;f.kick=Math.round(k);delete f.tie}f.where=+f.where},
  tech(f){return {bpm:126,bars:1,voices:{kick:{tune:f.kick},hat:{},bass:{sound:'sub',mono:true,wave:'triangle',cutoff:500,glide:.02}},parts:{kick:four(),hat:beats(4,4,42,80).map(([s,...n])=>[s+2,...n]),bass:[0,4,8,12].flatMap(b=>f.where==1?[1,2,3].map(s=>[b+s,.8,f.note,100]):[[b+f.where,1.8,f.note,105]])}}},
  draw(f){
   const W=520,x=q=>34+Math.log(q/25)/Math.log(12)*(W-44),low=hz(f.note),apart=Math.abs(12*Math.log2(f.kick/low));
   const peak=(q,h,at)=>`<path ${at} d="M${x(q)-26} 74Q${x(q)-7} 74 ${x(q)} ${74-h}Q${x(q)+7} 74 ${x(q)+26} 74"/>`;
   return [box(W,92,`Kick at ${f.kick} Hz, bass at ${low.toFixed(1)} Hz`,`${[30,50,100,200].map(q=>rule(x(q),6,x(q),74,.6)+txt(x(q),90,q+' Hz','text-anchor="middle"')).join('')}${peak(low,58,'')}${peak(low*2,30,'')}${peak(f.kick,64,'class="hot"')}${txt(Math.min(x(f.kick)+9,W-30),14,'kick')}${txt(x(low*2)+9,40,'bass, 2nd harmonic')}`),
    `<b>${pitchName(f.note)} is ${low.toFixed(1)} Hz, and the kick settles at ${f.kick} Hz.</b> ${apart<1?'They share one pitch':`They are ${apart.toFixed(1)} semitones apart`}${f.where?', and they take turns.':', and they sound at the same time.'}`]}},
 sidechain:{start:{depth:14,release:.75},dials:[['depth','Depth',0,24,'dB'],['release','Release',.1,1,'of a beat']],sets:[['Make room',{depth:4,release:.3}],['Pump',{depth:14,release:.75}],['Heavy',{depth:22,release:.95}]],
  tech(f){const t=copyOf('sidechain-pump');for(const v of Object.values(t.voices))if(v.duck)v.duck={to:dbOf(-f.depth),release:f.release};return t},
  draw(f){
   const W=520,low=dbOf(-f.depth),y=g=>70-62*g,s=[0,1,2,3].map(b=>`${b?'L':'M'}${b*W/4} ${y(low)}L${(b+f.release)*W/4} ${y(1)}L${(b+1)*W/4} ${y(1)}`).join(''),bpm=techs.get('sidechain-pump').bpm;
   return [box(W,88,'Level of the pad over one bar',`${[0,1,2,3].map(b=>rule(b*W/4,4,b*W/4,72)+txt(b*W/4+3,86,'Kick')).join('')}<path d="${s}"/>`),`<b>The kick takes the pad down by ${f.depth} dB, to ${Math.round(low*100)}% of its level.</b> It is back after ${Math.round(6e4/bpm*f.release)} ms at ${bpm} BPM, and a beat lasts ${Math.round(6e4/bpm)} ms.`]}},
 loudness:{start:{lufs:-9,target:-14},dials:[['lufs','Your track',-20,-4,'LUFS'],['target','Player aims at',-20,-10,'LUFS']],
  draw(f){
   const W=520,left=132,x=v=>left+(v+20)/16*(W-left-8),rows=Object.entries(D.loudness).filter(([n],i,a)=>a.findIndex(o=>o[1][4]==a[i][1][4])==i),h=17,H=rows.length*h+20,diff=f.target-f.lufs,near=rows.map(([n,r])=>[Math.abs(r[0]-f.lufs),n,r[0]]).sort((a,b)=>a[0]-b[0])[0];
   return [box(W,H,'Loudness of shop previews by style',`${[-20,-16,-12,-8,-4].map(v=>rule(x(v),0,x(v),H-16,.6)+txt(x(v),H-2,v,'text-anchor="middle"')).join('')}${rows.map(([n,[mid,lo,hi]],i)=>txt(0,i*h+13,n)+block(x(lo),i*h+5,x(hi)-x(lo),8,'opacity=".45"')+`<circle cx="${x(mid)}" cy="${i*h+9}" r="4.5"/>`).join('')}<path class="hot" d="M${x(f.lufs)} 0V${H-16}"/>`),
    `<b>${diff<0?`A player that aims at ${f.target} LUFS turns this track down by ${-diff} dB.`:diff?`The track is ${diff} dB below ${f.target} LUFS. Some players leave a quiet track as it is.`:'The track already sits at the level of the player.'}</b> The nearest style median is ${near[1]}, ${near[2].toFixed(1)} LUFS.`]},
  after:cite=>note(`A bar is the middle half of the shop previews of a style, and the dot is the median.${cite('x-mixgraph')}`)},
};
const F=Object.fromEntries(Object.entries(FIGURES).map(([id,g])=>[id,{...g.start}]));
const unitOf=(id,k,v)=>id=='kick-bass'&&k=='note'?pitchName(v):'';
/** What a figure plays with its present values. It keeps its id, so the deck and the player know it. */
function figureTech(c){
 const g=FIGURES[c.id];if(!g.tech)return null;
 const id='fig:'+c.id,t=g.tech(F[c.id]);
 return sketches[id]={kind:'Concept',tab:'concepts',...t,id,name:c.name,figure:c.name}}
function figureBody(c){const [art,says]=FIGURES[c.id].draw(F[c.id]);return `${art}<p class="says" aria-live="polite">${says}</p>`}
function figureView(c,cite){
 const g=FIGURES[c.id],f=F[c.id],t=figureTech(c);
 return `<div data-fig="${c.id}"><div class="stage">${figureBody(c)}</div>
  ${Object.entries(g.picks||{}).map(([k,opts])=>`<label class="dial"><span>${{scale:'Scale',root:'Key',style:'Style',where:'Timing'}[k]}</span><select data-choose="${k}">${opts.map(([v,l])=>`<option value="${v}" ${v==f[k]?'selected':''}>${esc(l)}</option>`).join('')}</select><span></span></label>`).join('')}
  ${g.dials.map(([k,...spec])=>slider(`data-turn="${k}"`,k,spec,f[k]).replace(/<output>.*?<\/output>/,m=>unitOf(c.id,k,f[k])?`<output>${unitOf(c.id,k,f[k])}</output>`:m)).join('')}
  <div class="acts">${t?`<button class="btn sm main" data-sketch="${t.id}" data-label>${ICON.play}<span>Play</span></button>`:''}${(g.sets||[]).map(([l],i)=>`<button class="btn sm" data-set="${i}">${esc(l)}</button>`).join('')}</div>
  <div class="after">${g.after?.(cite,f)||''}</div>${note(`<b>Listen for.</b> ${esc(c.listen)}`)}</div>`}
/** Moves the values of the open figure. A sound that can follow does, and the bar starts again when it cannot. */
function turn(id,values,key,done){
 const g=FIGURES[id],c=D.concepts.find(c=>c.id==id),f=Object.assign(F[id],values),wrap=$(`[data-fig="${id}"]`);g.fix?.(f,key);
 const old=sketches['fig:'+id],t=figureTech(c);
 if(old&&P.tech?.id==old.id&&!done){for(const [n,v] of Object.entries(t.voices))Object.assign(old.voices[n]||{},v);sketches[old.id]=old}
 $('.stage',wrap).innerHTML=figureBody(c);
 for(const [k,...spec] of g.dials){const el=$(`[data-turn="${k}"]`,wrap),text=unitOf(id,k,f[k])||shown(f[k],spec[3]);if(document.activeElement!=el||done)el.value=turned(f[k],spec);el.setAttribute('aria-valuetext',text);el.nextElementSibling.textContent=text}
 if(done){if(g.after?.length>1)$('.after',wrap).innerHTML=g.after(null,f);again('fig:'+id);drawPlayer()}}
function slide(el,done){const id=el.closest('[data-fig]').dataset.fig,k=el.dataset.turn;turn(id,{[k]:read(+el.value,FIGURES[id].dials.find(d=>d[0]==k).slice(1))},k,done)}
function conceptParts(c,cite){
 const seen=c.see.map(id=>techs.get(id)),pats=seen.filter(t=>t.parts),gens=[...new Set(seen.flatMap(t=>usedIn(t)))].map(e=>byName.get(e.name)).sort((a,b)=>(b.clip?1:0)-(a.clip?1:0)||a.n.localeCompare(b.n));
 return [...(FIGURES[c.id]?[['Try it',figureView(c,cite),'wide']]:[]),...(c.knobs?[['Steps',`<ol class="knobs">${c.knobs.map(([k,v,why])=>`<li><b>${esc(k)}</b><span>${esc(v)}</span><small>${esc(why)}</small></li>`).join('')}</ol>${note(`<b>Listen for.</b> ${esc(c.listen)}<br>${esc(c.silent)}`)}`,'wide']]:[]),['What the sources say',`${said(c.facts,cite)}${c.knobs?'':note(esc(c.silent))}`],
  ['Hear it in',seen.map(t=>kitRow(byName.get(t.name),about(t))).join('')],
  ...(gens.length?[['Genres that use these patterns',`${flow(gens.slice(0,24).map(x=>link(x.n)))}`,'',tipped(`${gens.length} genres link one of the patterns above${gens.length>24?', and 24 show here':''}. The link is between the genre and the pattern, and no source says that each genre leans on the idea.`)]]:[])]}
