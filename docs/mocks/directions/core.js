// What the three directions share: lookup, search, the blend, the clip player and the keys. A page gives draw() and frame().
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`),key=s=>s.trim().toLowerCase();
const by=new Map(G.map(x=>[x.n,x])),ORDER=[...G].sort((a,b)=>a.bpm-b.bpm||a.n.localeCompare(b.n));
ORDER.forEach((x,i)=>{x.no=i+1;x.hay=key([x.n,x.g,x.p,x.where].join(' '))});
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/** 160 loudness steps of a clip from 0 to 1, lifted so that quiet passages show. */
const wave=x=>x.w??=x.clip?[...x.clip.w].map(c=>(B64.indexOf(c)/63)**2.2):null;
const S={cur:'Acid house',q:'',fam:'',blend:['Acid house','Dub techno']};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const found=()=>{const w=key(S.q).split(/\s+/).filter(Boolean);return ORDER.filter(x=>(!S.fam||x.g==S.fam)&&w.every(t=>x.hay.includes(t))).sort((a,b)=>w.length?rank(b)-rank(a):0)};
const rank=x=>2*(key(x.n)==key(S.q))+key(x.n).startsWith(key(S.q));
/** The blend: one item from each genre in turn, repeats skipped, only the first tempo and key kept. */
function weave(){
 const seen=new Set,out=[],had={},kind=t=>/\bbpm\b/i.test(t)?'t':/^[a-g](#|b| sharp| flat)? (major|minor)$/i.test(t)?'k':'';
 const lists=S.blend.map(n=>by.get(n).p.split(',').map(t=>t.trim()).filter(t=>{const k=kind(t);if(k&&had[k])return false;if(k)had[k]=1;return t}));
 for(let i=0;i<Math.max(0,...lists.map(l=>l.length));i++)lists.forEach((l,j)=>{if(l[i]&&!seen.has(key(l[i]))){seen.add(key(l[i]));out.push([l[i],S.blend[j]])}});
 return out}
const audio=new Audio;audio.preload='none';let playing='';
const at=()=>audio.duration?audio.currentTime/audio.duration:0;
/** Plays the clip of a genre, or pauses it when it is the one that plays. */
function play(n=S.cur,from){
 const x=by.get(n);if(!x.clip)return;
 if(playing==n&&from==null){audio.paused?audio.play():audio.pause();return draw()}
 if(playing!=n){playing=n;audio.src='/clips/'+encodeURIComponent(x.clip.f)}
 if(from!=null)audio.readyState?audio.currentTime=from*audio.duration:audio.addEventListener('loadedmetadata',()=>audio.currentTime=from*audio.duration,{once:true});
 audio.play().catch(()=>{});draw()}
const live=n=>playing==n&&!audio.paused;
for(const e of ['play','pause','ended'])audio.addEventListener(e,()=>draw());
function open(n){if(!by.has(n))return;const was=live(playing)&&playing!=n;S.cur=n;history.replaceState(null,'','#'+encodeURIComponent(n));if(was&&by.get(n).clip)play(n);draw()}
function toggle(n=S.cur){S.blend=S.blend.includes(n)?S.blend.filter(b=>b!=n):[...S.blend,n].slice(-3);draw()}
async function copyPrompt(b){const t=weave().map(w=>w[0]).join(', ');try{await navigator.clipboard.writeText(t)}catch{const a=document.body.appendChild(Object.assign(document.createElement('textarea'),{value:t}));a.select();document.execCommand('copy');a.remove()}
 const was=b.textContent;b.textContent='Copied';setTimeout(()=>b.textContent=was,1200)}
const mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
document.addEventListener('click',e=>{const d=e.target.closest('[data-open],[data-play],[data-blend],[data-copy]')?.dataset;if(!d)return;
 if('open' in d)open(d.open);else if('play' in d)play();else if('blend' in d)toggle(d.blend||S.cur);else copyPrompt(e.target.closest('[data-copy]'))});
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.target.matches('input,select')){if(e.key=='Escape')e.target.blur();if(e.key=='Enter'){const x=found()[0];if(x)open(x.n);e.target.blur()}return}
 const row=found(),i=row.findIndex(x=>x.n==S.cur),step={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
 if(step){e.preventDefault();const x=row[Math.max(0,Math.min(row.length-1,i+step))];if(x)open(x.n)}
 else if(e.key=='/'){e.preventDefault();$('#q').focus()}else if(e.key=='b')toggle();
 else if(e.key==' '&&!e.target.matches('button')){e.preventDefault();(window.space||play)()}});
const sharp=c=>{const r=c.getBoundingClientRect(),d=devicePixelRatio||1,w=Math.round(r.width*d),h=Math.round(r.height*d);if(c.width!=w||c.height!=h){c.width=w;c.height=h}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,r.width,r.height);return [g,r.width,r.height]};
function start(){const n=decodeURIComponent(location.hash.slice(1));if(by.has(n))S.cur=n;draw();addEventListener('resize',()=>draw());addEventListener('hashchange',()=>open(decodeURIComponent(location.hash.slice(1))));$('#q')?.addEventListener('input',e=>{S.q=e.target.value;draw()})}
