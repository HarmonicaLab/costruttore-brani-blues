"use strict";
/* ───────── Teoria ───────── */
const KEYS=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const ROM=['I','♭II','II','♭III','III','IV','♯IV','V','♭VI','VI','♭VII','VII'];
const QUAL={ '7':{s:'7',t:[0,4,7,9,10],l:'settima (7)'}, maj:{s:'',t:[0,4,7,9,12],l:'maggiore'}, '9':{s:'9',t:[0,4,7,9,10],l:'nona (9)'},
 m7:{s:'m7',t:[0,3,7,10,12],l:'minore settima (m7)'}, m:{s:'m',t:[0,3,7,8,12],l:'minore'}, dim:{s:'°7',t:[0,3,6,9,12],l:'diminuito (°7)'},
 m7b5:{s:'m7♭5',t:[0,3,6,10,12],l:'semidiminuito (m7♭5)'}, aug:{s:'7♯5',t:[0,4,8,10,12],l:'settima aumentata (7♯5)'} };
const isMin=q=>q[0]==='m'&&q!=='maj'||q==='dim';
const mod=(a,n)=>((a%n)+n)%n;
const parse=s=>{const i=s.indexOf('/');return{r:+s.slice(0,i),q:s.slice(i+1)}};
const roman=c=>{let r=ROM[c.r];if(isMin(c.q))r=r.replace(/[IV]+/,m=>m.toLowerCase());return [r,QUAL[c.q].s]};
const chordName=(c,k)=>KEYS[mod(k+c.r,12)]+QUAL[c.q].s;
const same=(a,b)=>a.r===b.r&&a.q===b.q;

const DEG=[
 ['I gradi base',[['0/7','Casa'],['5/7','Quarto'],['7/7','Quinto']]],
 ['Le varianti più usate',[['2/7','Al posto del V-IV, West Coast'],['2/m7','Prima del V, più jazz'],['9/7','Porta al II, turnaround'],['6/dim','Tra IV e I'],['8/7','Scivola sul V'],['7/aug','V teso, West Coast'],['5/m','Il IV che si incupisce'],['10/7','Colore soul e rock blues'],['3/7','Turnaround cromatico'],['1/7','Sostituisce il V']]],
 ['Blues minore',[['0/m7','Casa minore'],['5/m7','Quarto minore'],['7/m7','Quinto minore'],['2/m7b5','Prima del V in minore']]]
];
const G=s=>s.trim().split(/\s+/).map(b=>{let x='';if(b[0]==='!'){x='stop';b=b.slice(1)}return{c:b.split('+').map(parse),x}});
const PRESETS=[
 ['12 battute classico','0/7 0/7 0/7 0/7 5/7 5/7 0/7 0/7 7/7 5/7 0/7 7/7'],
 ['12 con quick change','0/7 5/7 0/7 0/7 5/7 5/7 0/7 0/7 7/7 5/7 0/7 7/7'],
 ['West Coast','0/9 5/9 0/9 0/9 5/9 6/dim 0/9 9/7 2/9 7/aug 0/9+9/7 2/7+7/7'],
 ['Jazz blues','0/7 5/7 0/7 7/m7+0/7 5/7 6/dim 0/7 9/7 2/m7 7/7 0/7+9/7 2/m7+7/7'],
 ['Parte dal quinto','7/7 7/7 0/7 0/7 5/7 5/7 0/7 0/7 7/7 5/7 0/7 7/7'],
 ['8 battute','0/7 7/7 5/7 5/7 0/7 7/7 0/7 7/7'],
 ['8 con IV minore','0/7 0/7 5/7 5/m 0/7 7/7 0/7 7/7'],
 ['16 con stop time','!0/7 !0/7 !0/7 !0/7 0/7 0/7 0/7 0/7 5/7 5/7 0/7 0/7 7/7 5/7 0/7 7/7'],
 ['Minore','0/m7 0/m7 0/m7 0/m7 5/m7 5/m7 0/m7 0/m7 8/7 7/7 0/m7 7/7'],
 ['Un accordo solo','0/7 0/7 0/7 0/7']
];
const STYLES={
 chicago:{n:'Chicago shuffle',d:'Charleston e rullante sul 2 e 4',bpm:112,line:'boogie',snd:'el'},
 double:{n:'Double shuffle',d:'Rullante che spinge su tutto',bpm:126,line:'walk',snd:'el'},
 west:{n:'West Coast swing',d:'Piatto ride, leggero',bpm:138,line:'walk',snd:'up'},
 jump:{n:'Jump blues',d:'Veloce, charleston aperto',bpm:172,line:'walk',snd:'up'},
 slow:{n:'Slow blues 12/8',d:'Lento, in terzine',bpm:60,line:'slow',snd:'el'},
 rumba:{n:'Rumba blues',d:'Tom e bordo, ottavi dritti',bpm:120,line:'rumba',snd:'el'},
 funk:{n:'Blues dritto',d:'Ottavi dritti, soul e funk',bpm:104,line:'funk',snd:'el'}
};
const LINES={auto:'Automatica',walk:'Walking',boogie:'Boogie 1-3-5-6',box:'1-8-♭7-5',two:'In due',slow:'Slow 12/8',rumba:'Rumba',funk:'Dritta funk',root:'Solo fondamentali'};

/* ───────── Stato ───────── */
const DEF={name:'',key:9,bpm:112,style:'chicago',line:'auto',snd:'el',ch:3,count:true,end:true,fill:true,vd:.8,vb:.8,md:false,mb:false,bars:G(PRESETS[0][1])};
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const valid=s=>s&&Array.isArray(s.bars)&&s.bars.every(b=>Array.isArray(b.c)&&b.c.length&&b.c.every(c=>ROM[c.r]&&QUAL[c.q]))&&STYLES[s.style]&&LINES[s.line];
let S=(()=>{const s=LS.get('giriblues.now');return valid(s)?Object.assign({},DEF,s):JSON.parse(JSON.stringify(DEF))})();
let sel=null,half=0,cur={r:7,q:'7'},addN=4,undo=[],redo=[];
const $=id=>document.getElementById(id);

/* ───────── Banco suoni ───────── */
const BANK=JSON.parse($('bank').textContent),BUF={},GRP={};
let bankReady=null;
function loadBank(){
 if(bankReady)return bankReady;
 const oc=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,44100);
 return bankReady=Promise.all(Object.keys(BANK).map(id=>{
  const m=BANK[id],bin=atob(m.d),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);m.d='';
  return new Promise((ok,no)=>{const p=oc.decodeAudioData(u.buffer,ok,no);if(p&&p.catch)p.catch(()=>{})}).then(b=>{
   /* l'mp3 aggiunge un ritardo in testa: riallineo sull'attacco */
   const ch=[];for(let c=0;c<b.numberOfChannels;c++)ch.push(b.getChannelData(c));
   let i=0;const n=b.length;for(;i<n;i++){let a=0;for(const d of ch)a=Math.max(a,Math.abs(d[i]));if(a>.12*.89)break}
   BUF[id]={b,o:Math.max(0,(i-m.c)/b.sampleRate),g:m.g,p:m.p};
  })})).then(()=>{for(const id in BUF){const g=id.slice(0,id.lastIndexOf('.'));(GRP[g]=GRP[g]||[]).push(id)}});
}

/* ───────── Musicista: genera gli eventi ───────── */
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const swing=bpm=>bpm<=140?.667:Math.max(.58,.667-(bpm-140)*.0009);

function drumBar(st,t,sw,R,o){ // o:{n,last,phrase,crash,stop,fill}
 const E=[],h=(p,i,v)=>E.push({t:t+p,i,v:Math.max(.05,Math.min(1,v+(R()-.5)*.1))});
 if(o.crash){h(0,'crash',st==='west'||st==='slow'?.45:.8);}
 const f=o.fill?2:4, on=p=>p<f;
 const hat=(p,v,i='hat')=>{if(on(p)&&!(o.crash&&p===0))h(p,i,v)};
 if(st==='chicago'){
  for(let b=0;b<4;b++){hat(b,b%2?.6:.78);hat(b+sw,.42)}
  h(0,'kick',.86);if(on(2))h(2,'kick',.8);if(R()<.45&&on(1+sw))h(1+sw,'kick',.5);if(R()<.3&&on(3+sw))h(3+sw,'kick',.55);
  h(1,'snare',.88);if(on(3))h(3,'snare',.92);if(R()<.35)h(sw,'ghost',.5);if(R()<.35&&on(2+sw))h(2+sw,'ghost',.5);
 }else if(st==='double'){
  for(let b=0;b<4;b++)if(on(b)){hat(b,.6,'ride');hat(b+sw,.4,'ride');h(b,'kick',b%2?.42:.66);h(b,b%2?'snare':'ghost',b%2?.93:.75);h(b+sw,'ghost',.85);if(b%2)h(b,'pedal',.5)}
 }else if(st==='west'){
  for(let b=0;b<4;b++)if(on(b)){hat(b,b%2?.74:.56,'ride');if(b%2)hat(b+sw,.4,'ride');h(b,'kick',b?.26:.42);if(b%2){h(b,'pedal',.75);h(b,'snare',.5)}}
  if(R()<.4)h(1+sw,'ghost',.6);if(R()<.35&&on(2+sw))h(2+sw,'ghost',.6);if(R()<.18&&on(3+sw))h(3+sw,'kick',.6);
 }else if(st==='jump'){
  for(let b=0;b<4;b++){if(b%2){hat(b,.62);hat(b+sw,.45)}else hat(b,.6,'half');if(on(b))h(b,'kick',b%2?.35:.72)}
  h(1,'snare',.9);if(on(3))h(3,'snare',.95);if(R()<.3&&on(2+sw))h(2+sw,'ghost',.7);
 }else if(st==='slow'){
  for(let b=0;b<4;b++)for(let k=0;k<3;k++)hat(b+k/3,k?(k===1?.32:.4):.62);
  h(0,'kick',.8);if(on(2)){h(2,'kick',.72);if(R()<.6)h(1+2/3,'kick',.5)}if(R()<.35&&on(3+2/3))h(3+2/3,'kick',.5);
  h(1,'snare',.72);if(on(3))h(3,'snare',.78);if(R()<.4&&on(2+2/3))h(2+2/3,'ghost',.45);
 }else if(st==='rumba'){
  for(let k=0;k<8;k++)hat(k/2,k%2?.4:.58);
  h(0,'kick',.8);h(1.5,'kick',.62);if(on(2))h(2,'kick',.7);if(on(3))h(3,'kick',.5);
  h(1,'stick',.8);if(on(2.5))h(2.5,'stick',.65);if(on(3)){h(3,'ltom',.62);h(3.5,'htom',.6)}
 }else{
  for(let k=0;k<8;k++)hat(k/2,k%2?.42:.62);
  h(0,'kick',.88);h(1.5,'kick',.58);if(on(2.5))h(2.5,'kick',.78);if(R()<.3&&on(3.5))h(3.5,'kick',.5);
  h(1,'snare',.9);if(on(3))h(3,'snare',.93);if(R()<.5)h(1.75,'ghost',.5);if(R()<.4&&on(2.25))h(2.25,'ghost',.5);
 }
 if(o.fill){
  const tr=st!=='rumba'&&st!=='funk', k=Math.floor(R()*3), sn=st==='slow'||st==='west'?.62:.8;
  h(2,'kick',.65);
  if(tr){const s=[[['snare',2],['ghost',2.333],['snare',2.667],['htom',3],['htom',3.333],['ltom',3.667]],[['snare',2],['snare',2.667],['snare',3],['snare',3.333],['snare',3.667]],[['snare',2.667],['snare',3],['htom',3.333],['ltom',3.667]]][k];
   s.forEach(([i,p],n)=>h(p,i,sn*(.82+.05*n)))}
  else{const s=[[['snare',2],['snare',2.5],['htom',3],['htom',3.25],['ltom',3.5],['ltom',3.75]],[['snare',2.5],['snare',3],['snare',3.25],['snare',3.5]],[['htom',2.5],['htom',3],['ltom',3.5]]][k];
   s.forEach(([i,p],n)=>h(p,i,sn*(.82+.05*n)))}
  h(3,'pedal',.6);
 }else if(o.phrase&&R()<.6&&st!=='rumba')h(3+(st==='funk'?.75:st==='slow'?2/3:sw),'snare',.45);
 return E;
}
const rootNear=(pc,prev)=>{let best=null;for(let m=28;m<=43;m++)if(mod(m,12)===pc){const d=Math.abs(m-prev)+(m>40?2.5:0);if(best===null||d<best[0])best=[d,m]}return best[1]};

function bassSeg(line,seg,sw,R,mem){ // seg:{t,len,c,pc,nx,run}
 const E=[],q=QUAL[seg.c.q].t,[ ,T,F,X,Se]=q,mn=isMin(seg.c.q),b7=seg.c.q==='dim'?9:seg.c.q==='maj'?9:10;
 const root=rootNear(seg.pc,mem.root);mem.root=root;
 const n=(p,m,l,v)=>{while(m>52)m-=12;while(m<28)m+=12;E.push({t:seg.t+p,n:m,l,v:Math.max(.1,Math.min(1,v+(R()-.5)*.1))})};
 const nr=seg.nx==null?root:rootNear(seg.nx,root),diff=seg.nx!=null&&seg.nx!==seg.pc;
 const appr=()=>{const r=R();if(nr>root)return r<.6?nr-1:r<.8?nr-2:nr+7-12>=28?nr-5:nr-1;return r<.55?nr+1:r<.8&&nr-1>=28?nr-1:nr+2};
 const L=seg.len;
 if(line==='root'){for(let b=0;b<L;b+=2)n(b,root,1.8,.75);return E}
 if(line==='two'){n(0,root,1.8,.78);if(L>=4)n(2,root+F>47?root+F-12:root+F,diff?.95:1.8,.68);if(diff)n(L-1,appr(),.9,.6);return E}
 if(line==='walk'||line==='slow'){
  let up=mn?[[0,T,F,b7],[0,2,T,F],[0,F,b7,F]]:[[0,T,F,X],[0,T,F,X],[0,2,T,F],[0,F,X,F]],dn=[[12,b7,F,T],[b7,X,F,T],[12,X,F,T]];
  if(mn)dn=[[12,b7,F,T],[b7,F,T,2]];if(seg.c.q==='dim'){up=[[0,3,6,9]];dn=up}
  let pat=(seg.run%2&&root<41)?dn[Math.floor(R()*dn.length)]:up[Math.floor(R()*up.length)];
  if(!(seg.run%2)||L<4)mem.lo=root;
  for(let b=0;b<L;b++){let m=root+pat[b%4],a=b===L-1&&(diff||R()<.35);if(b===0&&seg.run%2===0)m=root;if(a)m=diff?appr():(R()<.5?root+F:root-1>=28?root-1:root+F);
   n(b,m,line==='slow'?.9:.94,b%2?.72:.8);
   if(line==='slow'){if(b%2===0||R()<.3)n(b+2/3,b%2?m:b===0?root:m,.28,.52)}
   else if(R()<.16)n(b+sw,m,.24,.42)}
  return E}
 if(line==='boogie'||line==='box'){
  const seq=line==='box'?[0,12,b7,F]:mn?(seg.run%2?[b7,F,T,F]:[0,T,F,b7]):(seg.run%2?[b7,X,F,T]:[0,T,F,X]);
  for(let b=0;b<L;b++){let m=root+seq[b%4];if(b===0&&seg.run%2===0)m=root;if(b===L-1&&diff&&R()<.55)m=appr();
   n(b,m,sw*.92,b%2?.76:.82);n(b+sw,m,(1-sw)*.85,.55)}
  return E}
 if(line==='rumba'){n(0,root,1.3,.84);if(L>=4){n(1.5,root+T,.45,.66);n(2,root+F,.9,.74);n(3,diff&&R()<.5?appr():root+(mn?b7:X),.9,.7)}else n(1.5,diff?appr():root+F,.45,.66);return E}
 /* funk */
 n(0,root,.8,.88);if(L>=4){n(1,root,.22,.5);n(1.5,root+b7>46?root+b7-12:root+b7,.45,.7);n(2.5,root,.45,.78);n(3,root+F>47?root+F-12:root+F,.4,.62);n(3.5,diff?appr():root+(mn?b7-12>=0?0:F:F),.42,.66)}else n(1.5,diff?appr():root+F,.42,.68);
 return E;
}
function generate(s,o={}){ // battute in quarti; o.loop = senza attacco né finale
 const D=[],B=[],map=[],nb=s.bars.length,ch=o.loop?Math.max(1,o.ch||s.ch):s.ch,sw=swing(s.bpm),line=s.line==='auto'?STYLES[s.style].line:s.line;
 let t=0;
 if(!nb)return{D,B,map,total:0,start:0};
 if(s.count&&!o.loop){for(let i=0;i<4;i++)D.push({t:i,i:'stick',v:.9,cnt:1});t=4}
 const start=t,segs=[];
 for(let c=0;c<ch;c++)for(let i=0;i<nb;i++){
  const b=s.bars[i],R=rng(7919*(c+1)+104729*(i+1)+s.style.length*31),lastBar=i===nb-1,ph=(i%4)===3&&!lastBar;
  map.push({t,ch:c,i});
  if(b.x==='stop'){D.push({t,i:'kick',v:.92},{t,i:'snare',v:.9},{t,i:'half',v:.5},{t:t+.45,i:'pedal',v:.3})}
  else if(b.x!=='mute')D.push(...drumBar(s.style,t,sw,R,{phrase:ph,crash:i===0&&(c>0||o.loop&&false),fill:s.fill&&lastBar&&nb>=4}));
  const L=4/b.c.length;b.c.forEach((x,k)=>segs.push({t:t+k*L,len:L,c:x,pc:mod(s.key+x.r,12),x:b.x}));
  t+=4;
 }
 const mem={root:33};let run=0;
 segs.forEach((g,k)=>{const p=segs[k-1],nx=segs[k+1];run=p&&same(p.c,g.c)&&p.len===g.len&&!g.x&&!p.x?run+1:0;g.run=run;
  g.nx=nx?nx.pc:(o.loop?segs[0].pc:s.key);
  if(g.x==='mute')return;
  if(g.x==='stop'){if(g.t%4===start%4)B.push({t:g.t,n:mem.root=rootNear(g.pc,mem.root),l:.42,v:.92});return}
  B.push(...bassSeg(line,g,sw,rng(6007*(k+3)+line.length*97),mem))});
 if(s.end&&!o.loop){const c=s.bars[0].c[0].r===0?s.bars[0].c[0]:{r:0,q:'7'};D.push({t,i:'kick',v:.95},{t,i:'crash',v:.85},{t,i:'snare',v:.6});B.push({t,n:rootNear(mod(s.key+c.r,12),mem.root),l:3.6,v:.88});t+=4}
 D.sort((a,b)=>a.t-b.t);B.sort((a,b)=>a.t-b.t);
 return{D,B,map,total:t,start};
}

/* ───────── Suono ───────── */
const LV={kick:[.45,.78],snare:[.55,.8],hat:[.45,.72],pedal:[.5],half:[.55],open:[.55],ride:[.45,.66],crash:[.6],ltom:[.5,.75],htom:[.5,.75]};
const DG={kick:1,snare:.95,ghost:1.5,rim:.8,stick:1.05,hat:.95,pedal:1.9,half:2.1,open:1.3,ride:1.7,crash:1.9,ltom:1,htom:.8};
function player(ctx,dDest,bDest){
 let hat=null,bass=null;const rr={},nz=rng(42);
 return{
  drum(e,when){
   const lv=LV[e.i]?LV[e.i].filter(x=>e.v>=x).length+1:1,g=e.i+lv,ids=GRP[g];if(!ids)return;
   let k=rr[g]=((rr[g]??-1)+1)%ids.length;const s=BUF[ids[k]],src=ctx.createBufferSource(),a=ctx.createGain();
   src.buffer=s.b;const top=LV[e.i]?(LV[e.i][lv-1]??1):1;a.gain.value=(e.i==='hat'||e.i==='ride'?s.g**.6*.62:s.g)*DG[e.i]*(.45+.55*Math.min(1,e.v/top))*(e.cnt?1.5:1);
   const lay=e.i==='snare'?.008:e.i==='hat'||e.i==='ride'?-.001:0,tt=Math.max(0,when+(e.cnt?0:lay+(nz()-.5)*.007));
   src.connect(a).connect(dDest);src.start(tt,s.o);
   if(e.i==='hat'||e.i==='pedal'||e.i==='half'||e.i==='open'){if(hat)hat.gain.setTargetAtTime(0,tt,.012);hat=a}
   return src},
  bass(e,when,spb,snd){
   const lv=e.v<.58?1:e.v<.78?2:3;let best=null;
   for(const g in GRP)if(g.startsWith(snd)&&g.endsWith('.'+lv)){const d=Math.abs(+g.slice(2,g.indexOf('.'))-e.n);if(!best||d<best[0])best=[d,g]}
   const g=best[1],ids=GRP[g];const k=rr[g]=((rr[g]??-1)+1)%ids.length,s=BUF[ids[k]],src=ctx.createBufferSource(),a=ctx.createGain();
   src.buffer=s.b;src.playbackRate.value=2**((e.n-s.p)/12);a.gain.value=s.g*(.72+.28*e.v);
   const tt=Math.max(0,when+(nz()-.5)*.008),end=tt+Math.max(.06,e.l*spb);
   src.connect(a).connect(bDest);src.start(tt,s.o);
   if(bass)bass.gain.setTargetAtTime(0,tt,.006);a.gain.setTargetAtTime(0,end,.03);src.stop(end+.35);bass=a;return src}
 }
}
const BUS={d:.62,b:.62},TRIM={west:1.55,slow:1.35,double:1.15,jump:1.15};
const trim=s=>TRIM[s.style]||1;
async function render(s,which){ // 'd' | 'b' | 'mix'
 await loadBank();
 const g=generate(s),spb=60/s.bpm,sr=44100,len=Math.ceil((g.total*spb+(s.end?1.5:.8))*sr);
 const oc=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,len,sr),d=oc.createGain(),b=oc.createGain(),p=player(oc,d,b);
 d.gain.value=BUS.d*trim(s)*(which==='mix'?s.vd/.8:1);b.gain.value=BUS.b*(which==='mix'?s.vb/.8:1);d.connect(oc.destination);b.connect(oc.destination);
 if(which!=='b')g.D.forEach(e=>p.drum(e,.01+e.t*spb));if(which!=='d')g.B.forEach(e=>p.bass(e,.01+e.t*spb,spb,s.snd));
 const buf=await oc.startRendering();
 let pk=0;const L=buf.getChannelData(0),Rr=buf.getChannelData(1);for(let i=0;i<len;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(Rr[i]));
 return{L,R:Rr,sr,gain:pk?(which==='b'?1:1.5)/pk:1,pk};
}
function wav({L,R,sr,gain,lin}){
 const n=L.length,ab=new ArrayBuffer(44+n*4),v=new DataView(ab),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
 w(0,'RIFF');v.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*4,true);
 /* ginocchio morbido: alza il corpo della batteria senza tagliare i colpi */
 const k=x=>{const a=Math.abs(x);return lin?Math.max(-1,Math.min(1,x)):a<.6?x:Math.sign(x)*(.6+.32*Math.tanh((a-.6)/.32))};
 const o=new Int16Array(ab,44);for(let i=0;i<n;i++){o[i*2]=Math.round(k(L[i]*gain)*32767);o[i*2+1]=Math.round(k(R[i]*gain)*32767)}
 return new Blob([ab],{type:'audio/wav'});
}

/* un solo download con le due tracce: i browser spesso bloccano il secondo file */
async function zip(fs){
 const T=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n}),out=[],cd=[];let off=0;
 for(const[n,b]of fs){const u=new Uint8Array(await b.arrayBuffer()),nm=new TextEncoder().encode(n);let c=-1;for(let i=0;i<u.length;i++)c=T[(c^u[i])&255]^c>>>8;c=(c^-1)>>>0;
  const h=(sig,x)=>{const v=new DataView(new ArrayBuffer(x?46:30));let o=0;const w=(k,z)=>{z===4?v.setUint32(o,k,true):v.setUint16(o,k,true);o+=z};w(sig,4);if(x)w(20,2);w(20,2);w(0x800,2);w(0,2);w(0,2);w(0x5C21,2);w(c,4);w(u.length,4);w(u.length,4);w(nm.length,2);w(0,2);if(x){w(0,2);w(0,2);w(0,2);w(0,4);w(off,4)}return v.buffer};
  out.push(h(0x04034b50),nm,u);cd.push(h(0x02014b50,1),nm);off+=30+nm.length+u.length}
 const sz=cd.reduce((a,x)=>a+x.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,fs.length,true);e.setUint16(10,fs.length,true);e.setUint32(12,sz,true);e.setUint32(16,off,true);
 return new Blob([...out,...cd,e.buffer],{type:'application/zip'});
}

/* ───────── Ascolto dal vivo ───────── */
let AC=null,LIM,busD,busB,PL=null,play=null;
function vols(){if(!AC)return;const t=AC.currentTime;busD.gain.setTargetAtTime(S.md?0:BUS.d*trim(S)*S.vd/.8,t,.02);busB.gain.setTargetAtTime(S.mb?0:BUS.b*S.vb/.8,t,.02);if(T.d){T.d.gain.setTargetAtTime(S.md?0:S.vd/.8,t,.02);T.b.gain.setTargetAtTime(S.mb?0:S.vb/.8,t,.02)}}
function audio(){
 if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();busD=AC.createGain();busB=AC.createGain();LIM=AC.createDynamicsCompressor();LIM.threshold.value=-3;LIM.ratio.value=12;LIM.attack.value=.002;busD.connect(LIM);busB.connect(LIM);LIM.connect(AC.destination)}
 return AC}
async function start(){
 if(!S.bars.length)return say('Aggiungi almeno una battuta per ascoltare.');
 audio();stopTake();
 AC.resume();stopSong();$('play').textContent='Carico…';await loadBank();vols();
 PL=player(AC,busD,busB);const spb=60/S.bpm;play={g:generate(S,{loop:true}),bpm:S.bpm,t0:AC.currentTime+.12,di:0,bi:0,loop:0,src:[]};
 if(S.count){for(let i=0;i<4;i++)play.src.push(PL.drum({t:i,i:'stick',v:.9,cnt:1},play.t0+i*spb));play.t0+=4*spb}
 play.tm=setInterval(tick,30);tick();raf();ui();
}
const beatNow=()=>(AC.currentTime-play.t0)*play.bpm/60;
function tick(){
 if(!play)return;const spb=60/play.bpm,hor=AC.currentTime+.16;
 for(;;){const g=play.g,d=g.D[play.di],b=g.B[play.bi],td=d?play.t0+d.t*spb:1e9,tb=b?play.t0+b.t*spb:1e9,te=play.t0+g.total*spb,m=Math.min(td,tb,te);
  if(m>hor)break;
  if(m===te&&td>=te&&tb>=te){play.t0=te;play.di=play.bi=0;continue}
  const src=td<=tb?PL.drum(g.D[play.di++],td):PL.bass(g.B[play.bi++],tb,spb,S.snd);if(src)play.src.push(src)}
 if(play.src.length>80)play.src=play.src.slice(-60);
}
function stop(){if(!play)return;clearInterval(play.tm);for(const s of play.src)if(s)try{s.stop()}catch(e){}play=null;mark(-1);ui()}
function replan(){ // ogni modifica mentre suona entra subito, senza fermarsi
 if(!play)return;if(!S.bars.length)return stop();
 const nowB=beatNow();if(S.bpm!==play.bpm){play.t0=AC.currentTime-nowB*60/S.bpm;play.bpm=S.bpm}
 play.g=generate(S,{loop:true});let b=nowB;if(b>=play.g.total){b=mod(b,play.g.total);play.t0=AC.currentTime-b*60/play.bpm}
 const from=b+.17*play.bpm/60;play.di=play.g.D.findIndex(e=>e.t>=from);if(play.di<0)play.di=play.g.D.length;play.bi=play.g.B.findIndex(e=>e.t>=from);if(play.bi<0)play.bi=play.g.B.length;
}
let lastMark=-1;
function mark(i){if(i===lastMark)return;lastMark=i;document.querySelectorAll('.bar.now').forEach(e=>e.classList.remove('now'));if(i>=0){const e=$('grid').children[i];if(e)e.classList.add('now')}}
function raf(){if(!play)return;const b=beatNow();if(b>=0){const m=play.g.map[Math.floor(b/4)];if(m){mark(m.i);$('pos').textContent='Giro '+(m.ch+1)+' · battuta '+(m.i+1)+' · '+(Math.floor(b%4)+1)}}else $('pos').textContent='Attacco '+(5+Math.floor(b));requestAnimationFrame(raf)}

/* ───────── Interfaccia ───────── */
let sayT;function say(m,bad){const e=$('msg');e.textContent=m;e.className='on'+(bad?' bad':'');clearTimeout(sayT);sayT=setTimeout(()=>e.className='',4200)}
function commit(fn){undo.push(JSON.stringify(S.bars));if(undo.length>80)undo.shift();redo=[];fn();changed()}
function changed(){if(sel!==null&&sel>=S.bars.length)sel=null;LS.set('giriblues.now',S);ui();replan()}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rom=c=>{const[r,q]=roman(c);return r+(q?'<sup>'+q+'</sup>':'')};
const pills=(id,items,cur,cb)=>{const e=$(id);e.innerHTML=items.map(([k,l])=>`<button type="button" class="pill" data-k="${k}" aria-pressed="${String(k)===String(cur)}">${l}</button>`).join('');e.onclick=ev=>{const b=ev.target.closest('[data-k]');if(b)cb(b.dataset.k)}};
function gridUI(){
 $('grid').innerHTML=S.bars.map((b,i)=>`<button type="button" class="bar${b.x?' '+b.x:''}${sel===i?' sel':''}${b.c.length>1?' two':''}" data-i="${i}" aria-label="Battuta ${i+1}, ${b.c.map(c=>chordName(c,S.key)).join(' e ')}${b.x==='stop'?', stop':b.x?', vuota':''}"><i>${i+1}</i>${b.x==='stop'?'<em>stop</em>':b.x?'<em>vuota</em>':''}<span class="hs">${b.c.map((c,h)=>`<span class="h${sel===i&&b.c.length>1&&half===h?' hsel':''}" data-h="${h}"><b class="${c.r===0?'t':c.r===5||c.r===7?'':'v'}">${rom(c)}</b><small>${chordName(c,S.key)}</small></span>`).join('')}</span></button>`).join('')||'<p class="empty">Il giro è vuoto. Scegli un grado, quante battute, e premi Aggiungi.</p>';
 lastMark=-1;
}
function ui(){
 gridUI();
 $('len').textContent=S.bars.length+(S.bars.length===1?' battuta':' battute');
 $('deg').innerHTML=DEG.map(([t,l])=>`<h3>${t}</h3><div class="degs">${l.map(([k,d])=>{const c=parse(k);return`<button type="button" class="deg" data-k="${k}" aria-pressed="${same(c,cur)}"><b>${rom(c)}</b><small>${chordName(c,S.key)}</small><span>${d}</span></button>`}).join('')}</div>`).join('');
 $('oR').value=cur.r;$('oQ').value=cur.q;
 $('addN').textContent=addN;$('addL').innerHTML=(addN===1?'battuta':'battute')+' di <b>'+rom(cur)+'</b>';
 $('put').hidden=sel===null;if(sel!==null)$('put').textContent='Scrivi dalla '+(sel+1);
 $('hint').textContent=sel===null?'Tocca una battuta per modificarla.':'Battuta '+(sel+1)+' scelta: tocca un grado per cambiarla.';
 for(const b of document.querySelectorAll('#tools [data-a]')){const a=b.dataset.a;b.disabled=a==='undo'?!undo.length:a==='redo'?!redo.length:a==='clear'?!S.bars.length:sel===null;
  if(sel!==null&&S.bars[sel]){if(a==='split')b.textContent=S.bars[sel].c.length>1?'Unisci':'Dividi in due';if(a==='stop')b.setAttribute('aria-pressed',S.bars[sel].x==='stop');if(a==='mute')b.setAttribute('aria-pressed',S.bars[sel].x==='mute')}}
 pills('keys',KEYS.map((k,i)=>[i,k]),S.key,k=>{S.key=+k;changed()});
 $('styles').innerHTML=Object.entries(STYLES).map(([k,s])=>`<button type="button" class="sty" data-k="${k}" aria-pressed="${k===S.style}"><b>${s.n}</b><span>${s.d}</span></button>`).join('');
 pills('lines',Object.entries(LINES),S.line,k=>{S.line=k;changed()});
 pills('snd',[['up','Contrabbasso'],['el','Elettrico']],S.snd,k=>{S.snd=k;changed()});
 for(const k of['count','fill','end'])$(k).setAttribute('aria-pressed',S[k]);
 $('md').setAttribute('aria-pressed',S.md);$('mb').setAttribute('aria-pressed',S.mb);
 if(document.activeElement!==$('bpm'))$('bpm').value=S.bpm;$('vd').value=S.vd;$('vb').value=S.vb;$('chN').textContent=S.ch;
 const beats=S.bars.length*4*S.ch+(S.count?4:0)+(S.end?4:0),sec=Math.round(beats*60/S.bpm);
 $('dur').textContent=S.bars.length?`${S.ch} ${S.ch===1?'giro':'giri'} da ${S.bars.length} battute in ${KEYS[S.key]}, ${S.bpm} BPM: ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`:'';
 $('play').textContent=play?'Ferma':'Ascolta';$('play').classList.toggle('on',!!play);if(!play)$('pos').textContent=KEYS[S.key]+' · '+STYLES[S.style].n;
 savedUI();
}
function savedUI(){const l=LS.get('giriblues.saved')||[];$('saved').innerHTML=l.filter(valid).map((s,i)=>`<li><button type="button" class="open" data-o="${i}"><b>${esc(s.name)}</b><small>${KEYS[s.key]} · ${STYLES[s.style].n} · ${s.bars.length} battute · ${+s.bpm} BPM</small></button><button type="button" class="pill" data-d="${i}" aria-label="Elimina ${esc(s.name)}">Elimina</button></li>`).join('')||'<li class="empty">Ancora nessun giro salvato.</li>'}
const setBpm=v=>{S.bpm=Math.max(40,Math.min(260,Math.round(v)||S.bpm));changed()};
function pick(c){cur=c;if(sel!==null){const b=S.bars[sel],h=Math.min(half,b.c.length-1);commit(()=>{b.c[h]={...c}})}else ui()}
function bind(){
 $('oR').innerHTML=ROM.map((r,i)=>`<option value="${i}">${r}</option>`).join('');$('oQ').innerHTML=Object.entries(QUAL).map(([k,q])=>`<option value="${k}">${q.l}</option>`).join('');
 $('oR').onchange=$('oQ').onchange=()=>pick({r:+$('oR').value,q:$('oQ').value});
 $('presets').innerHTML=PRESETS.map(([n],i)=>`<button type="button" class="pill" data-p="${i}">${n}</button>`).join('');
 $('presets').onclick=e=>{const b=e.target.closest('[data-p]');if(b){sel=null;commit(()=>S.bars=G(PRESETS[+b.dataset.p][1]))}};
 $('grid').onclick=e=>{const b=e.target.closest('.bar');if(!b)return;const i=+b.dataset.i,h=e.target.closest('.h'),k=h?+h.dataset.h:0;if(sel===i&&(S.bars[i].c.length<2||half===k))sel=null;else{sel=i;half=k;cur={...S.bars[i].c[Math.min(k,S.bars[i].c.length-1)]}}ui()};
 $('deg').onclick=e=>{const b=e.target.closest('[data-k]');if(b)pick(parse(b.dataset.k))};
 $('nm').onclick=()=>{addN=Math.max(1,addN-1);ui()};$('np').onclick=()=>{addN=Math.min(24,addN+1);ui()};
 const mk=()=>Array.from({length:addN},()=>({c:[{...cur}],x:''}));
 $('add').onclick=()=>{if(S.bars.length+addN>64)return say('Il giro può avere al massimo 64 battute.',1);sel=null;commit(()=>S.bars.push(...mk()))};
 $('put').onclick=()=>{const i=sel;if(i+addN>64)return say('Il giro può avere al massimo 64 battute.',1);commit(()=>S.bars.splice(i,addN,...mk()));};
 $('tools').onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,x=S.bars[sel];
  if(a==='undo'||a==='redo'){const[f,t]=a==='undo'?[undo,redo]:[redo,undo];t.push(JSON.stringify(S.bars));S.bars=JSON.parse(f.pop());return changed()}
  if(a==='dup'&&S.bars.length>=64)return say('Il giro può avere al massimo 64 battute.',1);
  commit(()=>{if(a==='clear'){S.bars=[];sel=null}
   if(a==='split'){x.c=x.c.length>1?[x.c[0]]:[x.c[0],{...x.c[0]}];half=x.c.length-1}
   if(a==='stop'||a==='mute')x.x=x.x===a?'':a;
   if(a==='dup'){S.bars.splice(sel+1,0,JSON.parse(JSON.stringify(x)));sel++}
   if(a==='del'){S.bars.splice(sel,1);sel=S.bars.length?Math.min(sel,S.bars.length-1):null}
   const d=a==='left'?-1:a==='right'?1:0,j=sel+d;if(d&&j>=0&&j<S.bars.length){[S.bars[sel],S.bars[j]]=[S.bars[j],S.bars[sel]];sel=j}})};
 $('styles').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const o=STYLES[S.style],n=STYLES[b.dataset.k];S.style=b.dataset.k;if(S.bpm===o.bpm||n===STYLES.slow||o===STYLES.slow)S.bpm=n.bpm;if(S.snd===o.snd)S.snd=n.snd;vols();changed()};
 $('bpm').onchange=()=>{setBpm(+$('bpm').value);$('bpm').value=S.bpm};$('bm').onclick=()=>setBpm(S.bpm-2);$('bp').onclick=()=>setBpm(S.bpm+2);
 let taps=[];$('tap').onclick=()=>{const n=performance.now();if(taps.length&&n-taps[taps.length-1]>2000)taps=[];taps.push(n);if(taps.length>8)taps.shift();if(taps.length>2)setBpm(60000*(taps.length-1)/(n-taps[0]))};
 $('cm').onclick=()=>{S.ch=Math.max(1,S.ch-1);changed()};$('cp').onclick=()=>{S.ch=Math.min(20,S.ch+1);changed()};
 for(const k of['count','fill','end'])$(k).onclick=()=>{S[k]=!S[k];changed()};
 for(const k of['md','mb'])$(k).onclick=()=>{S[k]=!S[k];vols();LS.set('giriblues.now',S);ui()};
 for(const k of['vd','vb'])$(k).oninput=()=>{S[k]=+$(k).value;vols();LS.set('giriblues.now',S)};
 $('play').onclick=()=>play?stop():start().catch(e=>{console.error(e);stop();ui();say('Non riesco a far partire l’audio su questo browser.',1)});
 document.addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea'))return;if(e.code==='Space'&&!e.target.closest('button,summary,a')){e.preventDefault();$('play').click()}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();document.querySelector(`#tools [data-a=${e.shiftKey?'redo':'undo'}]`).click()}if((e.key==='Delete'||e.key==='Backspace')&&sel!==null)document.querySelector('#tools [data-a=del]').click()});
 $('dl').onclick=async e=>{const b=e.target.closest('[data-w]');if(!b)return;if(!S.bars.length)return say('Il giro è vuoto.',1);
  const all=[...document.querySelectorAll('#dl button')],txt=b.textContent;all.forEach(x=>x.disabled=true);b.textContent='Preparo…';
  try{const W=b.dataset.w.split(','),fs=[];for(const w of W)fs.push([fname()+'_'+({d:'batteria',b:'basso',mix:'mix'})[w]+'.wav',wav(await render(S,w))]);
   const [n,f]=fs.length>1?[fname()+'_tracce.zip',await zip(fs)]:fs[0],u=URL.createObjectURL(f),a=document.createElement('a');
   a.href=u;a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
   say('Fatto: lo trovi nei download.')}catch(x){console.error(x);say('Non sono riuscito a creare il file. Prova con meno giri.',1)}
  all.forEach(x=>x.disabled=false);b.textContent=txt};
 $('save').onsubmit=e=>{e.preventDefault();const n=$('sname').value.trim();if(!n)return say('Scrivi un nome per il giro.',1);const l=(LS.get('giriblues.saved')||[]).filter(s=>valid(s)&&s.name!==n);l.unshift({...JSON.parse(JSON.stringify(S)),name:n});if(LS.set('giriblues.saved',l)){S.name=n;say('Salvato: '+n)}else say('Il browser non permette di salvare qui.',1);savedUI()};
 $('saved').onclick=e=>{const o=e.target.closest('[data-o]'),d=e.target.closest('[data-d]'),l=(LS.get('giriblues.saved')||[]).filter(valid);if(o){undo.push(JSON.stringify(S.bars));redo=[];S=Object.assign({},DEF,JSON.parse(JSON.stringify(l[+o.dataset.o])));sel=null;$('sname').value=S.name;vols();changed()}if(d){l.splice(+d.dataset.d,1);LS.set('giriblues.saved',l);savedUI()}};
 $('print').onclick=()=>window.print();
 const th=d=>{document.body.classList.toggle('dark',d);$('tl').setAttribute('aria-pressed',!d);$('td').setAttribute('aria-pressed',d);LS.set('giriblues.dark',d)};$('tl').onclick=()=>th(false);$('td').onclick=()=>th(true);th(LS.get('giriblues.dark')===true);
 songBind();takeBind();
}
const fname=(s=S)=>((s.name||'giro-blues').normalize('NFD').replace(/[^\w -]/g,'').trim().replace(/\s+/g,'-')||'giro-blues')+'_'+KEYS[s.key].replace('♭','b').replace('♯','diesis')+'_'+s.bpm+'bpm';

/* ───────── Da un brano ───────── */
let W=null,song=null;
function stopSong(){const a=$('aud');if(!a.paused)a.pause()}
function songBind(){
 const f=$('file'),dz=$('drop'),a=$('aud');
 f.onchange=()=>{if(f.files[0])load(f.files[0]);f.value=''};
 dz.ondragover=e=>{e.preventDefault();dz.classList.add('over')};dz.ondragleave=()=>dz.classList.remove('over');dz.ondrop=e=>{e.preventDefault();dz.classList.remove('over');if(e.dataTransfer.files[0])load(e.dataTransfer.files[0])};
 $('sk').innerHTML=KEYS.map((k,i)=>`<option value="${i}">${k}</option>`).join('');
 $('sk').onchange=()=>re({key:+$('sk').value});
 $('sbpm').onchange=()=>{const v=+$('sbpm').value;if(v>=35&&v<=280)re({bpm:v,key:null})};
 $('s2').onclick=()=>re({bpm:song.bpm*2,key:null});$('sh').onclick=()=>re({bpm:song.bpm/2,key:null});
 $('sl').onclick=()=>re({shift:-1});$('sr').onclick=()=>re({shift:1});
 $('splay').onclick=()=>{if(a.paused){stop();stopTake();a.play().catch(()=>say('Non riesco a riprodurre questo file.',1))}else a.pause()};
 a.onplay=a.onpause=()=>{$('splay').textContent=a.paused?'Ascolta il brano':'Ferma il brano'};
 const mv=()=>{if(song){let i=-1;const t=a.currentTime;for(let k=0;k<song.bars.length;k++)if(song.bars[k].t<=t+.02)i=k;const g=$('sgrid');if(g._n!==i){g._n=i;[...g.children].forEach((e,k)=>e.classList.toggle('now',k===i&&!a.paused))}}if(!a.paused)requestAnimationFrame(mv)};a.addEventListener('play',mv);
 $('sgrid').onclick=e=>{const b=e.target.closest('.bar');if(!b)return;song.from=+b.dataset.i;a.currentTime=song.bars[song.from].t;songUI()};
 $('fm').onclick=()=>{song.n=Math.max(1,song.n-1);songUI()};$('fp').onclick=()=>{song.n=Math.min(64,song.n+1);songUI()};
 $('take').onclick=()=>{const l=song.bars.slice(song.from,song.from+song.n).map(b=>({c:[{r:mod(b.pc-song.key,12),q:b.m?'m7':'7'}],x:''}));if(!l.length)return;sel=null;S.key=song.key;S.bpm=Math.max(40,Math.min(260,Math.round(song.bpm)));S.name=song.name.replace(/\.[^.]+$/,'');$('sname').value=S.name;stopSong();commit(()=>S.bars=l);$('giro').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});say('Ecco il giro: '+l.length+' battute in '+KEYS[S.key]+'. Ora correggilo pure.')};
}
function worker(){if(W)return W;W=new Worker(URL.createObjectURL(new Blob([$('wk').textContent],{type:'text/javascript'})));
 W.onmessage=({data:m})=>{if(m.p!==undefined){$('sbar').style.width=m.p*100+'%';$('sst').textContent=m.s;return}
  if(m.err){$('sprog').hidden=true;$('sst').textContent=m.err;return}
  $('sprog').hidden=true;$('sst').textContent='';Object.assign(song,m,{from:m.start,n:m.form});$('sres').hidden=false;songUI()};
 W.onerror=()=>{$('sprog').hidden=true;$('sst').textContent='Non sono riuscito ad analizzare questo brano.'};return W}
function re(o){if(song&&song.bars){worker().postMessage({re:1,bpm:o.bpm||song.bpm,shift:o.shift||0,key:o.key===undefined?song.key:o.key})}}
async function load(file){
 stop();stopTake();stopSong();$('sres').hidden=true;$('sprog').hidden=false;$('sbar').style.width='4%';$('sst').textContent='Apro '+file.name+'…';
 try{const ab=await file.arrayBuffer(),oc=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100);
  const b=await new Promise((ok,no)=>{const p=oc.decodeAudioData(ab,ok,no);if(p&&p.catch)p.catch(no)});
  if(b.duration<8)throw new Error('corto');
  const n=Math.min(b.length,44100*600),x=new Float32Array(n);for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)x[i]+=d[i]/b.numberOfChannels}
  if(song&&song.url)URL.revokeObjectURL(song.url);song={name:file.name,url:URL.createObjectURL(file)};$('aud').src=song.url;$('sname2').textContent=file.name;
  worker().postMessage({x},[x.buffer]);
 }catch(e){$('sprog').hidden=true;$('sst').textContent=e.message==='corto'?'Il brano è troppo corto: servono almeno 8 secondi.':'Non riesco ad aprire questo file. Prova con un MP3, un WAV o un M4A.'}
}
function songUI(){
 $('sk').value=song.key;$('sbpm').value=Math.round(song.bpm);$('fn').textContent=song.n;
 $('sgrid').innerHTML=song.bars.map((b,i)=>{const c={r:mod(b.pc-song.key,12),q:b.m?'m7':'7'};return`<button type="button" class="bar mini${i>=song.from&&i<song.from+song.n?' in':''}${b.u?' unsure':''}" data-i="${i}" aria-label="Battuta ${i+1}, ${chordName(c,song.key)}${b.u?', da verificare':''}"><i>${i+1}</i><b class="${c.r===0?'t':c.r===5||c.r===7?'':'v'}">${rom(c)}</b></button>`}).join('');$('sgrid')._n=-2;
 $('fl').textContent='battute dalla '+(song.from+1);
}
/* ───────── Registra sopra ───────── */
const T={mode:'',take:null,lat:LS.get('giriblues.lat')}; // mode: '' | 'prep' | 'rec' | 'play' | 'cal'
const WL=`registerProcessor('cap',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0;this.f=0}process(i){const c=i[0];if(!this.n)this.f=currentFrame;for(let k=0;k<128;k++){let v=0;if(c)for(const x of c)v+=x[k]||0;this.b[this.n+k]=c&&c.length?v/c.length:0}this.n+=128;if(this.n===2048){this.port.postMessage({f:this.f,b:this.b},[this.b.buffer]);this.b=new Float32Array(2048);this.n=0}return true}})`;
const latDef=()=>Math.min(.4,(AC&&(AC.outputLatency||AC.baseLatency)||.02)+(T.inLat||.01));
const lat=()=>T.lat==null?latDef():T.lat;
async function openMic(){
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.AudioWorkletNode)throw new Error('nomic');
 audio();await AC.resume();const id=$('mic').value;
 T.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,...(id?{deviceId:{exact:id}}:{})}});
 const tr=T.stream.getAudioTracks()[0];T.inLat=(tr.getSettings&&tr.getSettings().latency)||.01;
 try{const l=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId),cur=tr.getSettings().deviceId;$('mic').replaceChildren(...l.map((d,i)=>new Option(d.label||'Microfono '+(i+1),d.deviceId,false,d.deviceId===cur)));$('micL').hidden=l.length<2}catch(e){}
 if(!T.wl){await AC.audioWorklet.addModule('data:text/javascript,'+encodeURIComponent(WL));T.wl=1}
 T.chunks=[];T.src=AC.createMediaStreamSource(T.stream);T.cap=new AudioWorkletNode(AC,'cap',{numberOfOutputs:1});const z=AC.createGain();z.gain.value=0;
 T.src.connect(T.cap).connect(z).connect(AC.destination);
 T.cap.port.onmessage=({data})=>{T.chunks.push(data);let p=0;for(const v of data.b)p=Math.max(p,Math.abs(v));$('lev').style.width=Math.min(100,Math.max(0,100+20*Math.log10(p+1e-5)*1.8))+'%';$('lev').classList.toggle('hot',p>.97)};
}
function closeMic(){if(T.src){T.src.disconnect();T.cap.port.onmessage=null;T.cap.disconnect();T.src=T.cap=null}if(T.stream){T.stream.getTracks().forEach(t=>t.stop());T.stream=null}$('lev').style.width='0'}
/* i campioni presi dal microfono, a partire da un istante preciso */
function grab(from,len){const o=new Float32Array(len);for(const{f,b}of T.chunks){const p=f-from;if(p>=len||p+b.length<=0)continue;for(let i=Math.max(0,-p);i<b.length&&p+i<len;i++)o[p+i]=b[i]}return o}
const abuf=(L,R,sr)=>{const b=AC.createBuffer(2,L.length,sr);b.copyToChannel(L,0);b.copyToChannel(R,1);return b};
async function base(s){const d=await render(s,'d'),b=await render(s,'b');return{d:abuf(d.L,d.R,d.sr),b:abuf(b.L,b.R,b.sr),g:generate(s)}}
function run(B,when,from){T.nodes=[];for(const[k,buf]of[['d',B.d],['b',B.b]]){const n=AC.createBufferSource();n.buffer=buf;T[k]=AC.createGain();n.connect(T[k]).connect(LIM);n.start(when,from);T.nodes.push(n)}T.d.gain.value=S.md?0:S.vd/.8;T.b.gain.value=S.mb?0:S.vb/.8;T.t0=when-from}
const micErr=e=>say(e.message==='nomic'?'Questo browser non permette di registrare. Prova con Chrome o Safari aggiornati.':e.name==='NotAllowedError'?'Il microfono è bloccato: dai il permesso al sito nelle impostazioni del browser.':e.name==='NotFoundError'?'Non trovo nessun microfono collegato.':'Non riesco ad aprire il microfono. Controlla che non lo stia usando un altro programma.',1);
async function record(){
 if(!S.bars.length)return say('Aggiungi almeno una battuta prima di registrare.',1);
 stop();stopTake();stopSong();T.mode='prep';takeUI();
 try{await openMic();const s=JSON.parse(JSON.stringify(S)),B=await base(s);if(T.mode!=='prep')return closeMic();
  T.s=s;T.B=B;T.chunks=[];T.mode='rec';run(B,AC.currentTime+.25,0);T.nodes[0].onended=()=>{if(T.mode==='rec')setTimeout(()=>T.mode==='rec'&&stopTake(),450)};takeUI();takeRaf();
 }catch(e){console.error(e);closeMic();T.mode='';takeUI();micErr(e)}
}
function stopTake(){
 const m=T.mode;if(!m)return;
 for(const n of T.nodes||[]){n.onended=null;try{n.stop()}catch(e){}}T.nodes=[];T.mode='';mark(-1);
 if(m==='rec'){const sr=AC.sampleRate,f0=Math.round(T.t0*sr),beats=(AC.currentTime-T.t0)*T.s.bpm/60;
  /* tengo mezzo secondo di margine prima e dopo, così il ritocco non taglia nulla */
  if(beats>(T.s.count?4:0)+1){const pad=Math.round(.5*sr),x=grab(f0-pad,Math.round(T.B.d.duration*sr)+2*pad);let p=0;for(const v of x)p=Math.max(p,Math.abs(v));
   T.take={x,sr,pad:.5,pk:p,s:T.s,B:T.B,saved:false};T.off=0;
   say(p<.004?'Non ho sentito quasi nulla: controlla il microfono.':p>.985?'Registrata, ma il volume d’ingresso era troppo alto: abbassalo e rifalla.':'Registrata. Riascoltala insieme alla base.',p<.004||p>.985)}
  else say('Registrazione annullata.')}
 closeMic();takeUI();ui();
}
/* la registrazione allineata alla base, togliendo il ritardo del dispositivo */
function aligned(sr=44100){const k=T.take,o=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,Math.round(k.B.d.duration*sr),sr),b=o.createBuffer(1,k.x.length,k.sr);b.copyToChannel(k.x,0);const n=o.createBufferSource();n.buffer=b;n.connect(o.destination);n.start(0,Math.max(0,k.pad+lat()));return o.startRendering().then(r=>r.getChannelData(0))}
const tGain=()=>T.take.pk>.004?Math.min(12,.6/T.take.pk):1;
function voice(){if(T.v)try{T.v.stop()}catch(e){}const k=T.take,b=AC.createBuffer(1,k.x.length,k.sr),at=Math.max(0,AC.currentTime+.03-T.t0);b.copyToChannel(k.x,0);T.v=AC.createBufferSource();T.v.buffer=b;T.vg=AC.createGain();T.vg.gain.value=tGain()*+$('vt').value;T.v.connect(T.vg).connect(LIM);T.v.start(T.t0+at,at+Math.max(0,k.pad+lat()));T.nodes=T.nodes.filter(n=>n!==T.vOld);T.vOld=T.v;T.nodes.push(T.v)}
function playTake(){stop();stopTake();stopSong();audio().resume();T.mode='play';T.s=T.take.s;T.B=T.take.B;run(T.take.B,AC.currentTime+.12,0);voice();T.nodes[0].onended=()=>{if(T.mode==='play')stopTake()};takeUI();takeRaf()}
function takeRaf(){if(T.mode!=='rec'&&T.mode!=='play')return;const g=T.B.g,b=(AC.currentTime-T.t0-.01)*T.s.bpm/60,m=g.map[Math.floor((b-g.start)/4)];
 if(b<g.start)$('pos').textContent='Attacco '+Math.max(1,1+Math.floor(b));else if(m){if(JSON.stringify(S.bars)===JSON.stringify(T.s.bars))mark(m.i);$('pos').textContent=(T.mode==='rec'?'Registro · ':'')+'Giro '+(m.ch+1)+' di '+T.s.ch+' · battuta '+(m.i+1)}else $('pos').textContent='Finale';requestAnimationFrame(takeRaf)}
async function calibrate(){
 stop();stopTake();stopSong();T.mode='cal';takeUI();
 try{await openMic();const sr=AC.sampleRate,n=8,b=AC.createBuffer(1,Math.round(.012*sr),sr),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=.9*Math.sin(2*Math.PI*1800*i/sr)*(1-i/d.length);
  await new Promise(r=>setTimeout(r,500));const t0=AC.currentTime+.2;T.nodes=[];for(let i=0;i<n;i++){const s=AC.createBufferSource();s.buffer=b;s.connect(LIM);s.start(t0+i*.6);T.nodes.push(s)}
  await new Promise(r=>setTimeout(r,(n*.6+.7)*1000));if(T.mode!=='cal')return;
  const D=[];for(let i=0;i<n;i++){const x=grab(Math.round((t0+i*.6)*sr),Math.round(.55*sr));let p=0,q=0;for(const v of x){p=Math.max(p,Math.abs(v));q+=v*v}if(p<.003||p<6*Math.sqrt(q/x.length))continue;let k=0;while(Math.abs(x[k])<p*.35)k++;D.push(k/sr)}
  D.sort((a,b)=>a-b);const m=D[D.length>>1],ok=D.filter(v=>Math.abs(v-m)<.006);
  if(ok.length>=5){T.lat=ok[ok.length>>1];LS.set('giriblues.lat',T.lat);say('Fatto: il ritardo del tuo dispositivo è '+Math.round(T.lat*1000)+' millisecondi, lo tolgo io.')}
  else say('Non ho sentito bene i colpi. Alza il volume, avvicina la cuffia al microfono e riprova.',1);
 }catch(e){console.error(e);micErr(e)}
 T.nodes=[];T.mode='';closeMic();takeUI();
}
function takeUI(){
 const m=T.mode,k=T.take;$('rec').textContent=m==='rec'?'Ferma':m==='prep'?'Preparo…':k?'Rifai la registrazione':'Registra';$('rec').classList.toggle('live',m==='rec');$('rec').disabled=m==='prep'||m==='cal';
 $('cal').disabled=!!m;$('cal').textContent=m==='cal'?'Ascolto i colpi…':'Tara il ritardo';
 $('trk').hidden=!k||m==='rec'||m==='prep';if(k)$('tinfo').textContent='Registrata su '+k.s.ch+(k.s.ch===1?' giro in ':' giri in ')+KEYS[k.s.key]+', '+k.s.bpm+' BPM.';
 $('tplay').textContent=m==='play'?'Ferma':'Riascolta con la base';$('ofs').value=Math.round(lat()*1000);$('ofsN').textContent=Math.round(lat()*1000)+' ms';
}
function takeBind(){
 $('rec').onclick=()=>T.mode==='rec'?stopTake():record();$('cal').onclick=calibrate;$('tplay').onclick=()=>T.mode==='play'?stopTake():playTake();
 $('vt').oninput=()=>{if(T.vg&&T.mode==='play')T.vg.gain.setTargetAtTime(tGain()*+$('vt').value,AC.currentTime,.02)};
 $('ofs').oninput=()=>{T.lat=+$('ofs').value/1000;$('ofsN').textContent=$('ofs').value+' ms'};$('ofs').onchange=()=>{LS.set('giriblues.lat',T.lat);if(T.mode==='play')voice()};
 $('tdl').onclick=async e=>{const b=e.target.closest('[data-t]');if(!b)return;const w=b.dataset.t,txt=b.textContent,all=[...document.querySelectorAll('#tdl button')];all.forEach(x=>x.disabled=true);b.textContent='Preparo…';
  try{const k=T.take,x=await aligned(),n=fname(k.s),s={...k.s,vd:S.md?0:S.vd,vb:S.mb?0:S.vb};let f,name;
   let pk=1e-4;for(const v of x)pk=Math.max(pk,Math.abs(v));const solo=()=>wav({L:x,R:x,sr:44100,gain:Math.min(12,.89/pk),lin:1});
   if(w==='t'){f=solo();name=n+'_registrazione.wav'}
   else if(w==='all'){f=await zip([[n+'_batteria.wav',wav(await render(k.s,'d'))],[n+'_basso.wav',wav(await render(k.s,'b'))],[n+'_registrazione.wav',solo()]]);name=n+'_tre-tracce.zip'}
   else{const r=await render(s,'mix'),g=tGain()*+$('vt').value;let p=1e-4;for(let i=0;i<r.L.length;i++){const v=(x[i]||0)*g;r.L[i]+=v;r.R[i]+=v;p=Math.max(p,Math.abs(r.L[i]),Math.abs(r.R[i]))}f=wav({L:r.L,R:r.R,sr:44100,gain:.89/p,lin:1});name=n+'_provino.wav'}
   const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);k.saved=true;say('Fatto: lo trovi nei download.')
  }catch(x){console.error(x);say('Non sono riuscito a creare il file.',1)}
  all.forEach(x=>x.disabled=false);b.textContent=txt};
 addEventListener('beforeunload',e=>{if(T.take&&!T.take.saved||T.mode==='rec')e.preventDefault()});
 takeUI();
}
bind();ui();setTimeout(()=>loadBank().catch(e=>console.error(e)),50);
