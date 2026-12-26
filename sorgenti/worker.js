"use strict";
let F=null;const SR=11025,mod=(a,n)=>((a%n)+n)%n;
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let l=2;l<=n;l<<=1){const a=-2*Math.PI/l,wr=Math.cos(a),wi=Math.sin(a),h=l>>1;for(let i=0;i<n;i+=l){let r=1,m=0;for(let k=0;k<h;k++){const p=i+k,q=p+h,tr=re[q]*r-im[q]*m,ti=re[q]*m+im[q]*r;re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;const x=r*wr-m*wi;m=r*wi+m*wr;r=x}}}}
const hann=n=>Float32Array.from({length:n},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/n));
const prog=(p,s)=>postMessage({p,s});
function features(x){
 // 44100 -> 11025
 const T=64,h=new Float32Array(T);let s=0;for(let i=0;i<T;i++){const t=i-(T-1)/2,a=Math.PI*t*.23;h[i]=Math.sin(a)/a*(.5-.5*Math.cos(2*Math.PI*(i+.5)/T));s+=h[i]}
 const n=Math.floor((x.length-T)/4),y=new Float32Array(n);for(let i=0;i<n;i++){let a=0,o=i*4;for(let k=0;k<T;k++)a+=x[o+k]*h[k];y[i]=a/s}
 let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(y[i]));if(pk<1e-4)return null;for(let i=0;i<n;i++)y[i]/=pk;
 prog(.15,'Cerco il tempo…');
 // onset
 const N=1024,H=128,w=hann(N),re=new Float64Array(N),im=new Float64Array(N),nf=Math.floor((n-N)/H),on=new Float32Array(nf);let pv=new Float32Array(N/2);
 for(let f=0;f<nf;f++){for(let i=0;i<N;i++){re[i]=y[f*H+i]*w[i];im[i]=0}fft(re,im);let a=0;const m=new Float32Array(N/2);for(let k=2;k<N/2;k++){m[k]=Math.log1p(20*Math.hypot(re[k],im[k]));const d=m[k]-pv[k];if(d>0)a+=d*(k<16?2.5:1)}pv=m;on[f]=f?a:0;if(f%4000===0)prog(.15+.3*f/nf,'Cerco il tempo…')}
 const W=Math.round(.5*SR/H),o2=new Float32Array(nf);let run=0;for(let f=0;f<nf;f++){run+=on[f];if(f>=2*W)run-=on[f-2*W];const c=f-W;if(c>=0)o2[c]=Math.max(0,on[c]-run/Math.min(f+1,2*W))}
 let sd=0;for(const v of o2)sd+=v*v;sd=Math.sqrt(sd/nf)||1;for(let i=0;i<nf;i++)o2[i]/=sd;
 // croma: solo picchi, con stima dell'accordatura
 prog(.5,'Ascolto le note…');
 const M=8192,HM=1024,wm=hann(M),r2=new Float64Array(M),i2=new Float64Array(M),mf=Math.max(1,Math.floor((n-M)/HM)),P=[];let cs=0,sn=0;
 for(let f=0;f<mf;f++){for(let i=0;i<M;i++){r2[i]=y[f*HM+i]*wm[i];i2[i]=0}fft(r2,i2);const m=new Float32Array(1600);let mx=0;for(let k=20;k<1600;k++){m[k]=Math.hypot(r2[k],i2[k]);if(m[k]>mx)mx=m[k]}
  const L=[];for(let k=28;k<1500;k++)if(m[k]>m[k-1]&&m[k]>=m[k+1]&&m[k]>mx*.012){const a=Math.log(m[k-1]+1e-9),b=Math.log(m[k]+1e-9),c=Math.log(m[k+1]+1e-9),d=.5*(a-c)/(a-2*b+c),fr=(k+d)*SR/M,mi=69+12*Math.log2(fr/440);L.push(mi,m[k]);if(fr>180){const z=2*Math.PI*mi;cs+=Math.cos(z)*m[k];sn+=Math.sin(z)*m[k]}}
  P.push(L);if(f%200===0)prog(.5+.4*f/mf,'Ascolto le note…')}
 const tune=Math.atan2(sn,cs)/(2*Math.PI),C=[],B=[];
 for(const L of P){const c=new Float32Array(12),b=new Float32Array(12);for(let i=0;i<L.length;i+=2){const mi=L[i]-tune,r=Math.round(mi),e=1-1.4*Math.abs(mi-r),v=Math.sqrt(L[i+1])*Math.max(0,e);if(mi<51)b[mod(r,12)]+=L[i+1]*(mi<27?.3:1)*Math.max(.2,e);if(mi>=45&&mi<88)c[mod(r,12)]+=v*(mi>76?.6:1)}C.push(c);B.push(b)}
 return{on:o2,C,B,dur:n/SR,fr:SR/H,cf:SR/HM,co:M/2/SR,oo:N/2/SR};
}
function tempo(){const{on,fr}=F,mx=Math.floor(fr*7),ac=new Float32Array(mx);for(let l=8;l<mx;l++){let a=0;for(let i=0;i+l<on.length;i++)a+=on[i]*on[i+l];ac[l]=a/(on.length-l)}
 const at=l=>{const i=Math.floor(l);return i+1<mx?ac[i]+(ac[i+1]-ac[i])*(l-i):0};let best=[-1,100];
 for(let b=46;b<215;b+=.5){const l=60*fr/b,pr=Math.exp(-.5*(Math.log2(b/112)/.75)**2),s=(at(l)+.9*at(2*l)+.5*at(3*l)+1.0*at(4*l))*pr;if(s>best[0])best=[s,b]}return best[1]}
function beats(bpm){const{on,fr}=F,p=60*fr/bpm,n=on.length,sc=new Float32Array(n),bk=new Int32Array(n).fill(-1),a=Math.round(p*.55),z=Math.round(p*1.8),sm=new Float32Array(n);
 for(let i=2;i<n-2;i++)sm[i]=(on[i-2]*.3+on[i-1]*.7+on[i]+on[i+1]*.7+on[i+2]*.3)/2;
 for(let i=0;i<n;i++){let m=-1e9,k=-1;for(let d=a;d<=z&&i-d>=0;d++){const q=Math.log(d/p),v=sc[i-d]-100*q*q;if(v>m){m=v;k=i-d}}sc[i]=sm[i]+(k>=0&&m>0?m:0);bk[i]=k>=0&&m>0?k:-1}
 let e=n-1,b=-1;for(let i=Math.max(0,n-Math.round(p*1.5));i<n;i++)if(sc[i]>b){b=sc[i];e=i}
 const t=[];for(let i=e;i>=0;i=bk[i])t.push(i/fr+F.oo);t.reverse();while(t.length&&t[0]-60/bpm>.02)t.unshift(t[0]-60/bpm);return t}
const TP=[[1,0,0,0,.8,0,0,.75,0,.18,.55,0],[1,0,0,.8,0,0,0,.75,0,0,.55,0]],BT=[[1,0,0,0,.35,0,0,.5,0,.25,.25,0],[1,0,0,.35,0,0,0,.5,0,0,.3,0]];
const nrm=v=>{let s=0;for(const x of v)s+=x*x;s=Math.sqrt(s)||1;return v.map(x=>x/s)};const TN=TP.map(nrm),BN=BT.map(nrm);
const PM={'0,0':.40,'5,0':.21,'7,0':.17,'2,0':.03,'2,1':.03,'9,0':.03,'8,0':.012,'10,0':.012,'6,0':.012},Pm={'0,1':.42,'5,1':.22,'7,0':.12,'7,1':.05,'8,0':.05,'5,0':.02,'10,0':.02,'3,0':.02};
const prior=(m,r,q)=>(m?Pm:PM)[r+','+q]||.002;
function barFeat(bt,ph){const bars=[];for(let i=ph;i+4<=bt.length;i+=4){const c=new Array(12).fill(0),b=new Array(12).fill(0);const end=i+4<bt.length?bt[i+4]:bt[i+3]+(bt[i+3]-bt[i+2]);
  const bl=(end-bt[i])/4;for(let f=Math.max(0,Math.round((bt[i]-F.co+.18)*F.cf));f<F.C.length;f++){const t=f/F.cf+F.co;if(t>end-.12)break;const C=F.C[f],B=F.B[f],w1=t<bt[i]+bl*1?3:1;for(let k=0;k<12;k++){c[k]+=C[k];b[k]+=B[k]*w1}}
  const med=[...c].sort((a,b)=>a-b)[3]*.8;bars.push({t:bt[i],c:nrm(c.map(x=>Math.max(0,x-med))),b:nrm(b.map(Math.sqrt)),e:c.reduce((a,b)=>a+b,0)})}return bars}
function emis(bars){return bars.map(b=>{const e=new Float32Array(24);for(let r=0;r<12;r++)for(let q=0;q<2;q++){let a=0,z=0;for(let k=0;k<12;k++){const d=mod(k-r,12);a+=TN[q][d]*b.c[k];z+=BN[q][d]*b.b[k]}e[r+12*q]=17*a+11*z}return e})}
function vit(E,key,m){const n=E.length,lp=new Float64Array(24);for(let s=0;s<24;s++)lp[s]=Math.log(prior(m,mod(s%12-key,12),s>=12?1:0));
 let d=Array.from(lp,(x,s)=>x+E[0][s]);const bk=[];for(let i=1;i<n;i++){let bs=0;for(let s=1;s<24;s++)if(d[s]>d[bs])bs=s;const nd=[],b=[];for(let s=0;s<24;s++){const st=d[s]+Math.log(.5+.5*Math.exp(lp[s])),mv=d[bs]+Math.log(.5)+lp[s];b[s]=st>=mv?s:bs;nd[s]=Math.max(st,mv)+E[i][s]}bk.push(b);d=nd}
 let s=0;for(let k=1;k<24;k++)if(d[k]>d[s])s=k;const sc=d[s],p=[s];for(let i=bk.length-1;i>=0;i--){s=bk[i][s];p.unshift(s)}return{sc:sc/n,p}}
let last=null;
const TPL={12:[[0],[0,5],[0],[0],[5],[5,6],[0],[0,9],[7,2],[5,7],[0],[0,7,2]],8:[[0],[7,0],[5],[5],[0],[7],[0],[7,0]]};
// quanto la sequenza somiglia a una forma blues, e dove comincia
function form(p,key){const deg=p.map(s=>mod(s%12-key,12));let fb={v:0,s:0,n:12};
 for(const n of[12,8])for(let o=0;o<n;o++){if(deg.length-o<n)continue;let g=0,c=0;for(let i=o;i<deg.length;i++){const t=TPL[n][(i-o)%n],w=(t.length>1?.5:1)*(t[0]===0?.6:1.4);g+=t.includes(deg[i])?w:0;c+=w}const v=g/c-(n===8?.08:0)-(o?.01:0);if(v>fb.v+.001)fb={v,s:o,n}}return fb}
function solve(bpm,phase,key){
 const bt=beats(bpm);if(bt.length<8)return null;let best=null;
 for(let ph=0;ph<4;ph++){if(phase!=null&&ph!==phase)continue;const bars=barFeat(bt,ph);if(!bars.length)continue;const E=emis(bars);
  let nov=0;for(let i=1;i<bars.length;i++){let d=0;for(let k=0;k<12;k++)d+=bars[i].c[k]*bars[i-1].c[k]+bars[i].b[k]*bars[i-1].b[k];nov+=2-d}nov/=bars.length;let b=null;
  for(let k=0;k<12;k++){if(key!=null&&k!==key)continue;for(let m=0;m<2;m++){const v=vit(E,k,m);if(!b||v.sc>b.sc)b={sc:v.sc,p:v.p,E,bars,key:k,m,ph}}}
  b.fb=form(b.p,b.key);
  // i giri si ripetono: ogni battuta impara dalle sue gemelle
  if(b.fb.v>.6){const n=b.fb.n,E2=E.map((e,i)=>{const a=new Float32Array(24);let c=0;for(let j=i%n;j<E.length;j+=n){for(let s=0;s<24;s++)a[s]+=E[j][s];c++}return a.map((x,s)=>.5*e[s]+.5*x/c)}),v=vit(E2,b.key,b.m);b.p=v.p;b.E=E2;b.fb=form(b.p,b.key)}
  b.sc+=.6*nov+3*b.fb.v;if(!best||b.sc>best.sc)best=b}
 if(!best)return null;
 const med=best.bars.map(b=>b.e).sort((a,b)=>a-b)[best.bars.length>>1];
 const out=best.bars.map((b,i)=>{const s=best.p[i],e=best.E[i];let o=-1e9;for(let k=0;k<24;k++)if(k%12!==s%12)o=Math.max(o,e[k]);return{t:b.t,pc:s%12,m:s>=12?1:0,u:e[s]-o<.5||b.e<med*.25}});
 const fb=best.fb,ok=fb.v>.7,iv=[];for(let i=4;i<bt.length;i++)iv.push((bt[i]-bt[i-4])/4);iv.sort((a,b)=>a-b);
 return{bars:out,key:best.key,bpm:60/iv[iv.length>>1],start:ok?fb.s:0,form:Math.min(out.length,ok?fb.n:12),v:fb.v,q:bpm,ph:best.ph};
}
function auto(){const t=tempo();let b=null;for(const k of[1,.5,2]){const q=t*k;if(q<44||q>230)continue;const r=solve(q);if(r&&(k===1||out2(r))){const s=r.v+(k===1?.08:0);if(!b||s>b.s)b={s,r}}}return b&&b.r}
const out2=r=>r.bars.length>=12;
onmessage=({data:d})=>{try{let r;if(d.x){last=null;F=features(d.x);if(!F)return postMessage({err:'Questo file sembra muto.'});prog(.93,'Riconosco i gradi…');r=auto()}
 else{const sameB=last&&Math.abs(d.bpm-last.bpm)<2.5,b=sameB?last.q:d.bpm;r=solve(b,sameB?mod(last.ph+d.shift,4):null,d.key)}
 if(r)last={bpm:r.bpm,q:r.q,ph:r.ph};postMessage(r||{err:'Non trovo un tempo chiaro in questo brano.'})}catch(e){postMessage({err:'Non sono riuscito ad analizzare questo brano.'})}};
