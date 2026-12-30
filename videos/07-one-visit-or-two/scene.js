// One visit or two? Every picture is the tooth, the canal, the culture, the patients or the trials being spoken about.
module.exports=(S,T)=>{
const {K,G,D,E,PAL,mix,lerp,clamp,measure,rng,lit,font,noise1}=T,{cut,hole,plies,line,dot,txt,foil,free}=lit;
const M=require('../kit2/material.js');
S.opts.backdrop=[0,1,2];S.opts.frame=false;S.world('house');
const at=(b,w,n)=>S.at(b,w,n),B=S.B,C=k=>PAL[k]||k,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,dk=(k,u)=>mix(k,'#060a1c',u),lt=(k,u)=>mix(k,'#ffffff',u);
const live=(t0,t1,...q)=>{for(const n of q.flat()){if(t0!=null)n.show(t0);if(t1!=null)n.hide(t1)}return q};
const same=(n,m)=>{n.bake=()=>m.bake();return n};
// a property as a function of time
const drive=(n,o)=>{const g=n.get.bind(n);n.get=(p,t)=>o[p]?o[p](t,g):g(p,t);return n};
const sstep=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
const pulse=(x,y,r,color,{a=.5,k=2.2,ph=0,amp=.25,...o}={})=>drive(S.glow({x,y,r,color,...o}),{a:(t,g)=>g('a',t)*a*(1-amp+amp*sin(t*k+ph))});
// soft darkness toward the edges, one pool of light
const shade=(cx,cy,r0,r1,a,o={})=>S.dyn(c=>{const g=c.createRadialGradient(cx,cy,r0,cx,cy,r1);g.addColorStop(0,'rgba(5,9,26,0)');g.addColorStop(1,`rgba(5,9,26,${a})`);c.fillStyle=g;c.fillRect(-80,560,1240,900)},o);
// a numeral or word cut from thick paper, painted on a sheet
const num=(c,s,x,y,z,{color='navy',to,lift=9,al='center',w=800,th=4,ls=0,rim=.6}={})=>{c.save();c.font=font(z,w);c.textAlign=al;c.textBaseline='alphabetic';if(ls)c.letterSpacing=ls+'px';const m=c.getTransform(),k=Math.hypot(m.a,m.b)||1,col=C(color);
 c.save();c.shadowColor='rgba(4,8,26,.55)';c.shadowBlur=lift*1.7*k;c.shadowOffsetX=lift*.5*k;c.shadowOffsetY=lift*.95*k;c.fillStyle=dk(col,.45);c.fillText(s,x,y);c.restore();
 c.fillStyle=dk(col,.42);for(let i=th;i>0;i-=.7)c.fillText(s,x+i*.45,y+i);
 const g=c.createLinearGradient(x,y-z*.75,x+z*.2,y);g.addColorStop(0,lt(col,.16));g.addColorStop(1,C(to||dk(col,.12)));c.fillStyle='rgba(255,255,255,'+rim+')';c.fillText(s,x-1,y-1.4);c.fillStyle=g;c.fillText(s,x,y);c.restore()};
const blurred=(px,f)=>(c,o)=>{const m=c.getTransform(),k=Math.hypot(m.a,m.b)||1;c.filter=`blur(${px*k}px)`;f(c,o);c.filter='none'};
// draw sharp on a side canvas, then lay it down out of focus
const defocus=(box,draw,px,k=.6)=>c=>{const w=box[2]-box[0],h=box[3]-box[1],cv=T.createCanvas(Math.ceil(w*k),Math.ceil(h*k)),q=cv.getContext('2d');q.scale(k,k);q.translate(-box[0],-box[1]);draw(q);const m=c.getTransform(),s=Math.hypot(m.a,m.b)||1;c.filter=`blur(${px*s}px)`;c.drawImage(cv,box[0],box[1],w,h);c.filter='none'};
// a bacterium in cut paper, smooth all round: slime coat, wall, body and one coiled strand of DNA. Rods, dividing rods, pairs and single cocci
const bug=(kind,seed=1,[A,Bc,Cc]=['#d6bdf0','#7e52d2','#43238c'])=>c=>{const r=rng(seed),one=kind==='one',L=one?0:kind==='pair'?22:34,R=kind==='pair'?28:30,[wk,ww]=kind==='split'?[.25,150]:kind==='pair'?[.36,66]:[0,1];
 const cap=d=>{if(one)return G.blob(0,0,R*1.1-d,R*1.04-d,{seed,amp:.04});const q=R-d,p=[],f=(x,y)=>p.push([x,y*(1-wk*Math.exp(-x*x/ww))]);for(let i=0;i<=16;i++){const a=(-90+i*11.25)*Math.PI/180;f(L+cos(a)*q,sin(a)*q)}for(let i=1;i<24;i++)f(lerp(L,-L,i/24),q);for(let i=0;i<=16;i++){const a=(90+i*11.25)*Math.PI/180;f(-L+cos(a)*q,sin(a)*q)}for(let i=1;i<24;i++)f(lerp(-L,L,i/24),-q);return[p]};
 cut(c,cap(0),{color:A,to:mix(A,'#6a3fa0',.55),lift:0,rough:.2,th:2.6,rim:1.2});cut(c,cap(4.6),{color:mix(A,Bc,.62),to:mix(Bc,Cc,.35),lift:3,rough:.2,rim:1.1});cut(c,cap(9.4),{color:Bc,to:Cc,lift:3.6,rough:.2,rim:1.3});cut(c,cap(16),{color:lt(Bc,.2),to:mix(Bc,Cc,.2),lift:2.4,rough:.2,rim:.8});
 const n=one?120:300,f=one?9:kind==='pair'?17:23,p=[...Array(n+1)].map((_,i)=>{const w=i/n*TAU,x=one?9*cos(w):-(L+2)*cos(w),q=wk*Math.exp(-x*x/ww),y=(one?8:7.4)*sin(w)*(1-q);return[x+3.1*cos(f*w+seed),y+3.1*sin(f*w+seed)*(1-q)]});
 line(c,p.map(([x,y])=>[x+.8,y+1.2]),{color:'#24104f',w:2.4,a:.5});line(c,p,{color:'#b99cec',w:1.5,a:.9});
 for(let i=0;i<(one?8:16);i++)dot(c,(r()-.5)*2*(L+R*.5),(r()-.5)*R*1.1,1+r()*1.1,'#e4d2ff',.55);
 c.save();c.globalAlpha=.85;c.fillStyle='#f6efff';c.beginPath();c.roundRect(-L-R*.34,-R+7.4,one?R*.55:L*.95,5.2,2.6);c.fill();c.restore()};
const BUG=[bug('rod',2),bug('pair',5),bug('split',9),bug('one',12)],bug0=[];
const mkBug=k=>{const b=bug0[k],n=free(S,[-78,-44,78,44],b?()=>{}:BUG[k],{lift:9,tex:.35,res:1.9});if(b)same(n,b);else bug0[k]=n;return n};
// a heaped outline: the outer edge of a ring of puffs, so every bump stays crisp
const heap=(w,h,seed,n=10,qa=.34)=>{const r=rng(seed),m=Math.min(w,h),b=[[0,0,m*.7]];for(let i=0;i<n;i++){const a=(i+r()*.35)/n*TAU,q=m*(qa+.2*r());b.push([cos(a)*(w-q),sin(a)*(h-q),q])}
 return (k,s)=>[...Array(181)].map((_,i)=>{const a=i/180*TAU,cx=cos(a),sy=sin(a);let d=m*.3;for(const[x,y,q0]of b){const X=x*(1-k*.07),Y=y*(1-k*.07),q=q0-k*s,p=X*cx+Y*sy,e=q*q-(X*X+Y*Y-p*p);if(q>0&&e>0)d=Math.max(d,p+Math.sqrt(e))}return[cx*d,sy*d]})};
// an apical lesion in smooth paper: stepped capsule, vessels cut across, round cells with nuclei
const lesionArt=(r,seed,{n=130,cs=1,nv=6}={})=>c=>{const k=r/172,R=rng(seed+90),B=(q,sd=0,amp=.062)=>G.blob(0,0,r*q*1.04,r*q*.98,{seed:seed+sd,amp,lobes:6}),loop=(q,o)=>{const z=B(q)[0];line(c,[...z,z[0]],o)};
 [['#dd9086','#a5464c'],['#d27a70','#9a3d44'],['#c8625b','#8f333b']].forEach(([a,b],i)=>cut(c,B(1-i*.072),{color:a,to:b,lift:i?5*k:0,rough:.4,rim:1.2,th:i?1:2}));
 for(const q of[.966,.896,.822]){loop(q,{color:'#6d1f2a',w:1.5*k,a:.35});loop(q-.012,{color:'#ffd9cd',w:1.1*k,a:.4})}
 hole(c,B(.775,2),{color:'#df6f66',to:'#ab3a3f',depth:10*k,rough:.3,lip:'rgba(255,220,206,.7)'});cut(c,B(.63,4,.09),{color:'#cf544d',to:'#9b2d35',lift:5*k,rough:.4,rim:1.1});cut(c,B(.45,7,.1),{color:'#b93d3f',to:'#84202b',lift:5*k,rough:.4,rim:1.1});
 const P=[],put=(q,t,m)=>{for(let i=0;i<60;i++){const a=R()*TAU,d=Math.sqrt(R())*m*r,x=cos(a)*d*1.04,y=sin(a)*d*.98;if(P.every(([X,Y,s])=>Math.hypot(X-x,Y-y)>q+s+1.3*k))return P.push([x,y,q,t,R()*TAU])}};
 // small vessels cut across, each with a few red cells inside, then the round cells between them
 for(let i=0;i<nv;i++)put((15+R()*5)*k*Math.sqrt(cs),3,.58);
 for(const[x,y,q,t,a]of P){const e=(m,d=0)=>[[...Array(22)].map((_,i)=>{const w=i/22*TAU,u=cos(w)*(q-d)*m,v=sin(w)*(q-d)*.74*m;return[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)]})];cut(c,e(1),{color:'#f3b7ab',to:'#c4666a',lift:3.4*k,rough:.2,rim:.9,th:.8});hole(c,e(1,4.4*k),{color:'#86182a',to:'#5a0c1a',depth:4*k,rough:.2});for(let i=0;i<4;i++){const w=i/4*TAU+.4,u=cos(w)*q*.36,v=sin(w)*q*.24;dot(c,x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),q*.2,'#e2474c');dot(c,x+u*cos(a)-v*sin(a)-q*.05,y+u*sin(a)+v*cos(a)-q*.06,q*.07,'#ffb3a8')}}
 for(let i=0;i<n;i++){const u=R(),t=u<.2?2:u<.55?1:0;put([6.2,8,10.6][t]*k*cs*(.92+R()*.16),t,.71)}
 for(const[x,y,q,t,a]of P){if(t===3)continue;dot(c,x+q*.16,y+q*.3,q*1.04,'#4a0a18',.45);const[f,g]=[['#c9b2ee','#9a7ad4'],['#fff2df','#e6c6a4'],['#ffd2c2','#e39a88']][t];cut(c,G.ellipse(x,y,q),{color:f,to:g,lift:0,rough:0,rim:.7*k+.2,th:0,tex:0});
  if(t===0)dot(c,x+q*.08,y+q*.08,q*.66,'#5b37ab');else if(t===1)for(let j=0;j<3;j++)dot(c,x+cos(a+j*2.1)*q*.36,y+sin(a+j*2.1)*q*.36,q*.33,'#7a4fc4');else{dot(c,x+cos(a)*q*.24,y+sin(a)*q*.24,q*.5,'#a562b4');dot(c,x+cos(a)*q*.62,y+sin(a)*q*.62,q*.26,'#ffd2c2')}
  dot(c,x-q*.36,y-q*.42,q*.17,'#ffffff',.75)}};
const relesion=(g,r,seed,o)=>{g.kids=g.kids.filter(n=>n!==g.parts.capsule&&n!==g.parts.core);g.add(free(S,[-r*1.16,-r*1.12,r*1.16,r*1.12],lesionArt(r,seed,o),{lift:8,tex:.4,res:o&&o.res||1.15}));return g};
// periodontal ligament: one smooth rose band, no strokes
const outline=(s,step)=>{const p=s[0],L=[0];for(let i=1;i<=p.length;i++){const a=p[i-1],b=p[i%p.length];L.push(L[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}const Z=L[p.length],n=Math.round(Z/step),o=[];let j=1,A=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];A+=p[i][0]*q[1]-q[0]*p[i][1]}const g=A>0?1:-1;for(let i=0;i<n;i++){const d=Z*i/n;while(L[j]<d)j++;const a=p[j-1],b=p[j%p.length],u=(d-L[j-1])/((L[j]-L[j-1])||1),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;o.push([lerp(a[0],b[0],u),lerp(a[1],b[1],u),g*(b[1]-a[1])/l,-g*(b[0]-a[0])/l])}return o};
const ligament=(c,s,w)=>{cut(c,G.add(G.offset(s,w),s),{color:'#e09a8c',to:'#b8656c',lift:0,rough:0,rim:0,th:0});cut(c,G.add(G.offset(s,w*.62),G.offset(s,w*.3)),{color:'#efb9a8',to:'#d98c84',lift:0,rough:0,rim:0,th:0,a:.6})};
// a whole small tooth: white crown, smooth cream root, one canal
const miniTooth=(c,x,y,H,fill)=>{const k=H/80,P=q=>G.tf(G.smooth(q.map(([a,b])=>[a,b*80])),{x,y,s:k});cut(c,P([[-15,-.46],[-5,-.5],[5,-.5],[15,-.46],[17,-.3],[12.5,-.1],[11,.12],[7,.36],[2,.5],[-3,.49],[-8,.34],[-11.5,.1],[-12.5,-.1],[-17,-.3]]),{color:'#ecd09a',to:'#c79a5c',lift:3,rough:.2,th:1.8});cut(c,P([[-15,-.46],[-5,-.5],[5,-.5],[15,-.46],[17,-.3],[13,-.11],[6,-.2],[-6,-.2],[-13,-.11],[-17,-.3]]),{color:'#ffffff',to:'#e6e0d2',lift:2.4,rough:.2});hole(c,P([[-5,-.27],[5,-.27],[5.4,-.05],[3.4,.2],[1.2,.42],[-2,.42],[-4,.2],[-5.4,-.05]]),{color:fill,to:dk(fill,.35),depth:3,rough:0})};
// foil glint that stays on the paper already drawn
const glint=(c,x,y,w,h,o)=>{c.save();c.globalCompositeOperation='source-atop';foil(c,x,y,w,h,o);c.restore()};
const GOLD=['#fff0b8','#f3cd6b','#d99a2e','#a8701c','#7a4d10'];
// a line with shading like a round metal bar or wire
const wire=(c,p,w,k=GOLD)=>{for(const[u,f]of[[1,k[4]],[.84,k[3]],[.62,k[2]],[.36,k[1]]]){c.save();c.translate(-(1-u)*w*.16,-(1-u)*w*.24);line(c,p,{color:f,w:w*u});c.restore()}c.save();c.translate(-w*.14,-w*.2);line(c,p,{color:k[0],w:w*.13,a:.95});c.restore()};
const ell=(cx,cy,rx,ry,a0,a1,n=30)=>[...Array(n+1)].map((_,i)=>{const q=(a0+(a1-a0)*i/n)*Math.PI/180;return[cx+rx*cos(q),cy+ry*sin(q)]});

// ================= shared: navy wall, navy boards with a gold edge, real teeth =================
const NV=['#2b4a86','#12224d'],BLU='#2f6cb0';
const wallN=(order,seed=3)=>free(S,[-80,560,1160,1500],c=>{const g=c.createRadialGradient(540,900,60,540,960,900);g.addColorStop(0,'#33579c');g.addColorStop(.55,'#1c3468');g.addColorStop(1,'#0c1737');c.fillStyle=g;c.fillRect(-100,540,1300,980);
 for(let i=5;i>=0;i--){const k=i/5;cut(c,G.blob(540,980,340+k*420,230+k*330,{seed:seed+i,amp:.05,lobes:7}),{color:mix('#3a61ab','#182c5c',k),to:mix('#24437f','#0f1c41',k),lift:6,rough:1,rim:.9,sh:.4,a:.75})}},{order,lift:34,res:.7});
const boardN=(c,w,h,{r=22,x=0,y=0,a='#294780',b='#101f48',gold=6}={})=>{cut(c,G.rrect(x-w/2,y-h/2,w,h,r),{color:'gold',to:'#a8701c',lift:0,rough:.2,th:5,rim:1.4});cut(c,G.rrect(x-w/2+gold,y-h/2+gold,w-2*gold,h-2*gold,r-4),{color:a,to:b,lift:3,rough:.3,rim:.8});line(c,[...G.rrect(x-w/2+gold+9,y-h/2+gold+9,w-2*gold-18,h-2*gold-18,Math.max(4,r-10))[0].map(p=>p)],{color:'#7fa3df',w:1.4,a:.35})};
const boardS=(w,h,o={},paint)=>free(S,[-w/2-10,-h/2-10,w/2+10,h/2+18],c=>{boardN(c,w,h,o);paint&&paint(c)},{lift:o.lift??24,res:o.res||1});
// an outline tooth, for a group nobody was in
const TH=80,toothO=(x,y,k=1)=>G.tf(G.smooth([[-15,-TH*.46],[-5,-TH*.5],[5,-TH*.5],[15,-TH*.46],[17,-TH*.3],[12.5,-TH*.1],[11,TH*.12],[7,TH*.36],[2,TH*.5],[-3,TH*.49],[-8,TH*.34],[-11.5,TH*.1],[-12.5,-TH*.1],[-17,-TH*.3]]),{x,y,s:k});
const check=(x,y,s=1)=>{const g=S.group({x,y,s});g.add(free(S,[-70,-70,70,74],c=>{cut(c,G.ellipse(0,0,60),{color:'#fffaf0',to:'#dccfb2',lift:0,rough:.4,th:4});line(c,ell(0,0,50,50,0,360,60),{color:'#2f8a4c',w:3.4,a:.8});cut(c,G.tf(G.svg('M-62 4 L-30 -22 L-6 10 L58 -66 L88 -40 L-2 66 Z'),{s:.56,x:-6}),{color:'#54b46a',to:'#23743f',lift:6,rough:.4,th:3})},{lift:16}));return g};
D.openMolar=D.lowerMolar.replace('C-34 -290 -14 -300 12 -300 C40 -298 54 -280 74 -264','C-62 -262 -66 -252 -67 -240 L-76 -120 L84 -120 L76 -240 C76 -252 76 -258 74 -264');
D.openMolarDentin='M-116 -58 C-134 -100 -156 -134 -154 -180 C-152 -218 -134 -240 -112 -244 C-94 -246 -80 -234 -68 -222 L-77 -112 L85 -112 L77 -222 C94 -236 114 -236 132 -230 C154 -222 158 -196 154 -170 C146 -130 132 -96 118 -58 C133 -4 151 66 153 146 C153 216 143 280 127 316 C121 328 112 328 108 316 C98 262 88 192 64 124 C50 82 28 46 0 41 C-28 46 -48 82 -60 124 C-80 192 -84 264 -96 318 C-100 330 -110 330 -115 318 C-136 276 -153 218 -153 146 C-151 66 -133 -4 -116 -58Z';
D.openMolarPulp='M-84 -74 L-80 -112 L-69 -232 L77 -232 L87 -112 L86 -72 C86 -50 98 -26 109 6 C122 58 133 110 134 164 C133 220 128 264 123 298 C120 304 113 304 110 298 C106 260 102 216 95 166 C89 112 78 62 63 14 C58 -10 50 -28 36 -34 C14 -42 -14 -42 -36 -34 C-50 -28 -58 -10 -63 14 C-79 62 -89 112 -92 166 C-95 220 -98 262 -101 298 C-104 304 -110 304 -113 298 C-119 264 -127 220 -128 164 C-127 110 -118 58 -107 6 C-97 -26 -84 -50 -84 -74Z';
// ================= b1: two necrotic molars under one rubber dam: one filled today, one dressed for a second visit =================
{const t1=at('b2','necrotic')-.21,JX=285,JY=1018,JS=.87,gap=510/JS,END=t1;
 const fold=S.paper(G.rect(-120,540,1320,560),{color:'#3f7ed8',to:'#17387c',z:0,rough:0,plies:0,lift:0,shadow:0,paint:c=>{const g=c.createRadialGradient(540,760,60,540,820,760);g.addColorStop(0,'#5f97e6');g.addColorStop(.4,'#2f66bd');g.addColorStop(1,'#10275c');c.fillStyle=g;c.fillRect(-120,540,1320,560);
  for(const X of[285,795]){const r=rng(X);c.save();c.beginPath();c.rect(X<540?-120:540,540,X<540?660:700,560);c.clip();for(let i=0;i<15;i++){const a=(-172+i*11.7+(r()-.5)*4)*Math.PI/180,u=[cos(a),sin(a)],n=[-u[1],u[0]],p=[],q=[],w=16+r()*16;for(let j=0;j<=10;j++){const f=j/10,d=lerp(170,520,f),h=w*Math.pow(f,.7)*.5+1,b=sin(f*2.4+i)*8;p.push([X+u[0]*d+n[0]*(b+h),930+u[1]*d+n[1]*(b+h)]);q.push([X+u[0]*d+n[0]*(b-h),930+u[1]*d+n[1]*(b-h)])}cut(c,[p.concat(q.reverse())],{color:'#4f8ade',to:'#1f4793',lift:5,rough:.2,rim:1,a:.55})}c.restore()}}});fold.o.order=0;
 const clamps=[285,795].map(X=>free(S,[-300,-330,320,20],c=>{const st={color:'#eef4fc',to:'#6d84a8',rough:.15,th:3};
  for(const d of[-1,1]){cut(c,G.tf(G.svg('M96 -92 C130 -104 178 -118 222 -112 C250 -108 258 -92 246 -78 C232 -62 176 -62 134 -62 L104 -58Z'),{sx:d}),{...st,lift:12});hole(c,G.ellipse(d*204,-90,12,9),{color:'#17387c',depth:5,rough:0});line(c,[[d*108,-86],[d*160,-103],[d*222,-105]],{color:'#ffffff',w:3,a:.75})}},{x:X,y:JY,s:JS,order:1,lift:14,res:1.5}));
 const jaw=K.jaw(S,{x:JX,y:JY,s:JS,gap,pulp:'pdl',seed:4});jaw.o.order=2;jaw.kids=jaw.kids.filter(k=>!jaw.parts.teeth.includes(k));
 const adopt=(n,i)=>{n.parent=jaw;S.nodes=S.nodes.filter(q=>q!==n);jaw.kids.splice(i,0,n);return n},lo=G.svg(D.lowerMolar);
 for(const X of[0,gap])for(const[x,y,r,seed]of[[-112,356,60,5],[124,354,64,9]]){const l=K.lesion(S,{x:X+x,y,r,seed,s:1});relesion(l,r,seed,{n:40,cs:1.5,nv:3,res:1.5});adopt(l,jaw.kids.indexOf(jaw.parts.gum));l.sway({s:.012,period:2.2,phase:X?.5:0})}
 adopt(free(S,[-260,20,gap+260,430],c=>{c.save();c.beginPath();c.rect(-300,30,1400,420);c.clip();for(const X of[0,gap])ligament(c,G.tf(lo,{x:X}),9.4,6);c.restore()},{lift:0,shadow:0,tex:.4,res:1.3}),jaw.kids.indexOf(jaw.parts.gum));
 // the cut edge of the dam lies on the gum and tucks in at each neck
 const gy=X=>-34-150*Math.pow(Math.abs(((X/gap+.5)%1+1)%1-.5)*2,3.2),dist=x=>Math.min(Math.abs(x),Math.abs(x-gap),Math.abs(x+gap)),dy=x=>gy(x)-19+16*Math.exp(-(((dist(x)-104)/22)**2));
 jaw.add(free(S,[-340,-190,gap+330,20],c=>{for(const[a,b]of[[-330,-104],[104,gap-104],[gap+104,gap+330]]){const X=[];for(let x=a;x<=b;x+=6)X.push(x);cut(c,[[...X.map(x=>[x,dy(x)]),...X.slice().reverse().map(x=>[x,gy(x)+10+12*Math.exp(-(((dist(x)-104)/22)**2))])]],{color:'#79aef5',to:'#22509f',lift:0,th:3,rough:.2});line(c,X.map(x=>[x,dy(x)+5]),{color:'#d9e9ff',w:3,a:.8})}},{lift:12,res:1.3}));
 const pulpP=G.svg(D.openMolarPulp),part=(X,col,to,above,o={})=>{const b=above?[-100,-236,100,-52]:[-140,-56,146,306];const f=free(S,b,c=>{c.save();c.beginPath();c.rect(-200,above?-240:-56,400,above?(o.yb??-56)+240:400);c.clip();hole(c,pulpP,{color:lt(col,.1),to,depth:4,rough:.3});cut(c,G.offset(pulpP,-3.5),{color:col,to,lift:3,rough:.4,rim:1.3});if(!above)M.lines(c,[[[-96,0],[-114,150],[-110,290]],[[100,10],[113,150],[114,290]]],{color:'#ffffff',w:5,a:.5,taper:.5});else{M.lines(c,[[[-66,-226],[-76,-100]]],{color:'#ffffff',w:6,a:.6})}c.restore()},{x:X,lift:0,shadow:0,tex:.35,res:1.4,dir:above?'down':'down'});return f};
 for(const X of[0,gap])jaw.add(K.tooth(S,{kind:'openMolar',x:X,y:0,s:1,pulp:'pdl'}));
 const gp=part(0,'#f0953a','#b9581a',false),core=part(0,'#fffdf6','#d8dfe8',true),ca=part(gap,'#fbf8f0','#d5cfc2',false),tmp=part(gap,'#cdb9cf','#8f7b9c',true);
 jaw.add(gp,core,ca,tmp);
 const g0=.12,c0=at('b1','may')-.1,w0=at('b1','need')-.05,m0=at('b1','second')-.05;
 gp.from(g0,{wipe:0},1.05,'io');core.from(c0,{y:'-=190',a:0},.38,'in').to(c0+.38,{sy:.97},.05).to(c0+.43,{sy:1},.2);ca.from(w0,{wipe:0},.5,'io');tmp.from(m0,{y:'-=190',a:0},.3,'in');
 S.sfx(g0,'slide',.7).sfx(c0+.36,'tap',.8).sfx(w0,'slide',.7).sfx(m0+.28,'tap',.8);
 const tg=[['1 visit',285,'#e0a438','night'],['2 visits',795,BLU,'enamel']].map(([s,x,col,ink],i)=>{const q=S.tag(s,{x,y:704,size:52,color:col,ink,order:8,lift:16,thick:4});const a=i?m0-.1:c0+.2;q.to(a,{s:1.13},.12,'out').to(a+.12,{s:1},.35,'soft');return q});
 const gl=[[285,1330,0],[795,1330,1]].map(([x,y,ph])=>pulse(x,y,250,'#ff5a34',{a:.5,ph,order:1.5}));
 const sh=shade(540,960,420,860,.62,{order:6});
 S.cam.to(-9,{s:1,x:0,y:0},.01).to(.1,{s:1.03,y:4},2.9,'sine');
 live(null,END,fold,clamps,jaw,tg,gl,sh)}
// ================= b2: ten trials, each split into its two groups; then two root tips that heal alike =================
const AU1='#e0a438',BL2='#2f6cb0'; // gold is one visit, blue is two or more, all the way through
{const t0=at('b2','ten')-.36,part=at('b2','necrotic')+.16,cols=[128,334,540,746,952];
 const deal=i=>t0+i*.078;
 for(let i=0;i<10;i++){const r=rng(i+3),row=i<5?0:1,X=cols[i%5],Y=row?1168:818,rot=(r()-.5)*2;
  const q=free(S,[-118,-184,118,190],c=>{boardN(c,198,340,{});
   num(c,String(i+1),0,-72,92,{color:'#fff3d6',to:'#f0cf80',lift:6,th:3,ls:i===9?-4:0});
   miniTooth(c,-45,28,140,'#ee8f34');miniTooth(c,45,28,140,'#ee8f34');
   cut(c,G.rrect(-84,112,78,38,12),{color:AU1,to:'#b87c1e',lift:4,rough:.2});cut(c,G.rrect(6,112,78,38,12),{color:BL2,to:'#1c4680',lift:4,rough:.2});txt(c,'1',-45,142,32,{color:'#14224a',w:800});txt(c,'2+',45,142,32,{color:'#fffaf0',w:800})},{x:X,y:Y,rot,lift:20,order:40});
  q.from(deal(i),{x:'+=760',y:row?'+=240':'-=90',rot:'+=30'},.5,'soft');q.exit(part+(Math.abs(i%5-2))*.035,{y:row?'+=470':'-=470',rot:(r()-.5)*14},.46,'in');if(i%3===0)S.sfx(deal(i)+.05,'slide',.55)}
 {const w=wallN(39,5);w.from(t0-.15,{x:'+=1260'},.5,'soft');w.exit(part+.12,{y:'+=1000'},.45,'in')}
 // two root tips, edge to edge
 const tIn=part-.06,tOut=B.b3.t0+.42,R=172,sc=.8,Yc=930,w0=at('b2','no')-.06,steps=[[w0,.8],[at('b2','clear')-.04,.62],[at('b2','difference')-.04,.45],[at('b2','healing')-.04,.3]];
 const Lk=t=>{let v=1;for(const[a,q]of steps){if(t<a)break;v=lerp(v,q,E.soft(clamp((t-a)/.42)))}return v};
 const cwOf=fo=>y=>y<62?lerp(8.5,43,Math.pow(clamp((62-y)/440),.66)):lerp(8.5,27,Math.pow(clamp((y-62)/(fo[1]-62)),.8));
 const ribbon=(p,cw,k,yE)=>{const q=p.filter(v=>v[1]<=yE),a=[],b=[];q.forEach((v,i)=>{const u=q[Math.max(0,i-1)],w=q[Math.min(q.length-1,i+1)],d=Math.hypot(w[0]-u[0],w[1]-u[1])||1,h=cw(v[1])*k;a.push([v[0]-(w[1]-u[1])/d*h,v[1]+(w[0]-u[0])/d*h]);b.unshift([v[0]+(w[1]-u[1])/d*h,v[1]-(w[0]-u[0])/d*h])});return[[...a,...b]]};
 const ends=[];
 [[270,1,3],[810,-1,8]].forEach(([X,dir,seed],k)=>{
  const g=K.apex(S,{x:X,y:Yc,s:sc,w:700,h:1090,curve:.17*dir,pulp:'pdl',lesion:R,seed});g.o.order=5;const p=g.parts,A=g.at.apex,cx=A[0]+dir*14;
  // fresh bone in stepped rings, waiting under the lesion
  {const rs=p.root.shape,b=G.bbox(G.offset(rs,24)),lg=free(S,[b.x-4,b.y-4,b.x+b.w+4,b.y+b.h+4],c=>ligament(c,rs,21.5,11),{lift:0,shadow:0,tex:.4});lg.parent=g;S.nodes=S.nodes.filter(q=>q!==lg);g.kids.splice(g.kids.indexOf(p.bone)+1,0,lg)}
  const nb=free(S,[-R-6,-R-6,R+6,R+6],c=>{const bl=q=>G.blob(0,0,R*.99*q,R*.94*q,{seed:seed+2,amp:.07,lobes:6});cut(c,bl(1),{color:'#efd6a6',to:'#cda468',lift:0,rough:.8,rim:.6});
   M.trabecle(c,bl(.985),{seed:seed+4,pitch:46,open:1,strut:.26,mid:'#c79a60',mid2:'#94653a',deep:'#5b2f1d'});
   c.globalCompositeOperation='destination-out';c.save();c.translate(-cx,-(A[1]+R*.5));T.trace(c,G.offset(p.root.shape,44));c.fill();c.restore();c.globalCompositeOperation='source-over'},{x:cx,y:A[1]+R*.5,lift:0,shadow:0});
  nb.parent=g;S.nodes=S.nodes.filter(q=>q!==nb);g.kids.splice(g.kids.indexOf(p.lesion),0,nb);
  nb.hide(-9);relesion(p.lesion,R,seed);drive(p.lesion,{x:()=>cx,y:t=>A[1]+4+(R*.5-4)*Lk(t),s:t=>Lk(t)*(1+.012*sin(t*3))});ends.push([X+sc*(cx),t=>Yc+sc*(A[1]+4+(R*.5-4)*Lk(t)+R*.955*Lk(t))]);
  // fillings: one visit is filled at once; the other is dressed first, then filled
  const cw=cwOf(g.at.foramen),mk=(col,to,hi)=>{const sh=ribbon(g.at.path,cw,.96,118);return S.paper(sh,{color:col,to,lift:2,thick:0,rim:.8,plies:0,rough:.3,tex:.35,res:1.1,dir:'down',paint:c=>{cut(c,G.offset(sh,-5),{color:lt(col,.12),to,lift:3,rough:.3,rim:1.2});const e=g.at.path.filter((v,i)=>i%4===0&&v[1]<40);M.lines(c,[e.map(([x,y])=>[x-cw(y)*.42,y])],{color:hi,w:6,a:.65,taper:.4});M.lines(c,[e.map(([x,y])=>[x+cw(y)*.3,y]),e.map(([x,y])=>[x+cw(y)*.62,y])],{color:dk(to,.3),w:2,a:.4,taper:.4})}})};
  const gp=mk('#e58a30','#b75a1c','#ffe2b0');g.add(gp);gp.set(-9,{wipe:0});
  if(k){const wh=mk('#f7f2e6','#d5cbb6','#ffffff');g.add(wh);wh.set(-9,{wipe:0});const a=at('b2','teeth')-.05,b=at('b2','cochrane')+.1;wh.to(a,{wipe:1},.62,'io').to(b,{wipe:0},.34,'io');gp.to(b+.42,{wipe:1},.6,'io')}
  else gp.to(at('b2','teeth')-.05,{wipe:1},.62,'io');
  live(tIn,tOut,g);
  live(tIn,tOut,pulse(X+sc*cx,Yc+sc*(A[1]+R*.5),260,'#ff5a34',{a:.42,ph:0,order:6}).to(w0,{a:.35},1.6));
 });
 live(tIn,tOut,shade(540,1080,360,800,.7,{order:7}),
  free(S,[528,600,552,1420],c=>{cut(c,G.rect(535,600,10,820),{color:'gold',cyl:'x',lift:0,rough:.2})},{order:8,lift:14}));
 for(const[s,x,col]of[['1 visit',188,AU1],['2+ visits',878,BL2]]){const q=S.tag(s,{x,y:752,size:52,color:col,ink:col===AU1?'night':'enamel',order:12,lift:16,thick:4});q.from(at('b2','teeth')+(x>500?.12:0),{s:.3,a:0},.36,'back');q.exit(B.b3.t0+.02,{a:0},.2)}
 // a level line resting under both lesions: it rises, and stays level
 live(w0-.3,tOut,S.dyn((c,t)=>{const p=E.soft(clamp((t-w0+.3)/.5)),[xa,fa]=ends[0],[xb,fb]=ends[1],ya=fa(t)+10,yb=fb(t)+10;c.save();c.lineCap='round';c.shadowColor='rgba(3,6,20,.8)';c.shadowBlur=9;c.shadowOffsetY=5;c.strokeStyle='#ffd66e';c.lineWidth=6;c.setLineDash([22,15]);c.beginPath();c.moveTo(lerp(540,xa,p),lerp((ya+yb)/2,ya,p));c.lineTo(lerp(540,xb,p),lerp((ya+yb)/2,yb,p));c.stroke();c.setLineDash([]);for(const[x,y]of[[lerp(540,xa,p),ya],[lerp(540,xb,p),yb]]){c.fillStyle='#ffd66e';c.beginPath();c.arc(x,y,12,0,7);c.fill();c.shadowColor='transparent';c.fillStyle='#8a5a12';c.beginPath();c.arc(x,y,5,0,7);c.fill()}c.restore()},{order:11}));
 for(const[a]of steps)S.sfx(a,'tick',.8);
 S.cam.to(t0,{s:1,x:0,y:0},1,'io').to(part,{s:1.07,y:26},B.b3.t0-part+.3,'sine')}
S.headline('b1',{sub:'Necrotic teeth: what the trials show'});
S.headline('b2',{sub:'924 necrotic teeth, 1+ year'});
// ================= b3: bacteria on the canal wall, sampled with a paper point; the culture tubes; the share that healed =================
{const t0=B.b3.t0,tIn=t0-.3,go=at('b3','1997')-.2,tOut=B.b4.t0+.4,bw=at('b3','bacteria')-.12;
 const w0=wallN(14,7);w0.from(tIn,{y:'+=920'},.5,'soft');S.sfx(tIn,'whoosh',.75);
 const cw=K.canalWall(S,{x:540,y:1068,s:1.28,fluid:null,film:null});cw.o.order=15;cw.from(tIn,{y:'+=920'},.5,'soft');
 const spot=[[150,800,.95,20,0],[270,872,1.05,-30,1],[372,790,.85,60,2],[440,900,1.1,10,0],[610,985,.9,-50,3],[735,880,1.05,35,2],[800,925,1,-20,1],[890,820,.9,70,0],[985,900,1,15,2],[330,960,.8,-10,3],[760,770,.8,-40,0],[120,930,.9,45,2]].map(([x,y,s,rot,k],i)=>{const n=mkBug(k);n.o.order=16;n.set(-9,{x,y,s,rot});n.from(tIn+.42+i*.025,{s:0},.34,'back');n.to(bw+i*.02,{s:s*1.18},.14,'out').to(bw+.14+i*.02,{s},.3,'soft');n.sway({x:5,y:3,rot:8,period:1.3+i*.11,phase:i*.23});return n});
 // the paper point touches the wall and lifts away with bacteria on its damp tip
 const pp=S.group({x:560,y:936,s:2.3,rot:30,order:18});const pt=K.paperPoint(S,{x:0,y:0,s:1,wet:0});pt.set(-9,{sx:2});pp.add(pt);pp.from(t0+.02,{x:'+=360',y:'-=700'},.44,'out').to(bw+.12,{x:'+=26',y:'-=6'},.14,'io').to(bw+.26,{x:'-=14',y:'-=26'},.16,'io');
 [[-26,2,.4,20,0],[26,-30,.36,-50,2],[-12,-84,.32,80,1]].forEach(([x,y,s,rot,k],i)=>{const n=mkBug(k);n.set(-9,{x,y,s,rot});n.from(bw+.05+i*.06,{s:0},.3,'back');pp.add(n)});
 S.sfx(bw-.1,'tap',.7).sfx(bw+.2,'pop',.6);const sh=shade(540,900,380,860,.6,{order:19});
 live(null,go+.55,w0,cw,spot,pp,sh);live(tIn+.3,go+.55,sh);
 // two culture tubes on two boards
 const w1=wallN(20,9);w1.from(go,{y:'+=920'},.46,'soft');live(null,tOut,w1);S.sfx(go,'whoosh',.8);
 const H=520,hs=[at('b3','94%')-.1,at('b3','68%')-.1],lab=[at('b3','none')-.08,at('b3','some')-.08],cl=at('b3','before'),dp=at('b3','study')-.1;
 [275,805].forEach((X,k)=>{const g=S.group({x:X,y:985,order:21+k});g.from(go+.05+k*.08,{y:'+=920',rot:k?3:-3},.52,'soft');live(null,tOut,g);
  g.add(boardS(500,690,{lift:26}));
  const tx=-150,ty=30,W=126,o=G.svg(`M${-W/2} ${-H/2} L${W/2} ${-H/2} L${W/2} ${H/2-60} C${W/2} ${H/2+8} ${-W/2} ${H/2+8} ${-W/2} ${H/2-60}Z`),io=G.offset(o,-9),clip=(c,f)=>{c.save();T.trace(c,io);c.clip();f();c.restore()};
  g.add(free(S,[-W/2-8,-H/2-8,W/2+8,H/2+14],c=>{cut(c,o,{color:'#dcecfb',to:'#7da2d2',lift:0,rough:.1,th:3,rim:1.6,a:.92});hole(c,io,{color:'#35598f',to:'#1a3163',depth:6,rough:.1});clip(c,()=>{const q=c.createLinearGradient(-W/2,0,W/2,0);q.addColorStop(0,'#fff3c4');q.addColorStop(.5,'#f3dc98');q.addColorStop(1,'#cfae62');c.fillStyle=q;c.fillRect(-W,-H/2+120,2*W,H);c.fillStyle='rgba(255,252,230,.9)';c.fillRect(-W,-H/2+118,2*W,6)})},{x:tx,y:ty,lift:18,res:1.2}));
  if(k){const cloud=free(S,[-W/2,-H/2,W/2,H/2+8],c=>clip(c,()=>{const q=c.createLinearGradient(0,-H/2+120,0,H/2);q.addColorStop(0,'#cdb8dc');q.addColorStop(1,'#7b5aa6');c.fillStyle=q;c.fillRect(-W,-H/2+122,2*W,H);const r=rng(4);for(let i=0;i<34;i++)cut(c,G.blob((r()-.5)*W,-H/2+150+r()*(H-140),14+r()*22,10+r()*14,{seed:i,amp:.12}),{color:r()>.5?'#b99ad4':'#8f6bb8',to:'#6d4a9a',lift:2,rough:.4,rim:.6,a:.55})}),{x:tx,y:ty,lift:0,shadow:0});cloud.set(-9,{a:0}).to(cl,{a:1},.7,'io');g.add(cloud);
   [[-22,-70,.5,30,0],[20,10,.55,-40,2],[-14,96,.5,70,1],[18,170,.55,10,0]].forEach(([x,y,s,rot,b],i)=>{const n=mkBug(b);n.set(-9,{x:tx+x,y:ty+y,s,rot});n.from(cl+.15+i*.1,{s:0},.35,'back');n.sway({x:4,y:7,rot:10,period:1.6+i*.2,phase:i*.3});g.add(n)})}
  const p2=S.group({x:tx+(k?8:-6),y:ty+H/2-26});p2.add(K.paperPoint(S,{x:0,y:0,s:.8,wet:.5,tint:k?'#8f6bbd':'#e2c56e'}));p2.from(dp+k*.12,{y:'-=560',a:0},.42,'in');p2.to(dp+.42+k*.12,{rot:k?5:-5},.3,'soft');g.add(p2);
  g.add(free(S,[-W/2-14,-H/2-54,W/2+14,-H/2+24],c=>{cut(c,G.rrect(-W/2-8,-H/2-46,W+16,62,12),{color:'#3a68b8',to:'#142c63',cyl:'x',lift:0,rough:.1,th:3});for(let i=0;i<13;i++)line(c,[[-W/2+2+i*10.3,-H/2-38],[-W/2+2+i*10.3,-H/2+8]],{color:'#0c1c46',w:2.4,a:.5})},{x:tx,y:ty,lift:10}).from(dp+.45+k*.12,{y:'-=120',a:0},.28,'in'));
  g.add(free(S,[-W/2,-H/2,W/2,H/2],c=>{c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.roundRect(-W/2+14,-H/2+40,11,H-130,6);c.fill()},{x:tx,y:ty,lift:0,shadow:0}));
  // the share that healed, on a bar from 0 to 100
  const nx=78,v=k?68:94,c1=k?'#fff0cf':'#ffd563',n=S.counter({x:nx,y:60,size:140,suffix:'%',color:c1,from:0});n.set(-9,{v});n.from(hs[k]-.02,{a:0,s:.6},.25,'back');g.add(n);
  const bx=nx-128,bw2=256;g.add(free(S,[bx-8,170,bx+bw2+8,224],c=>{hole(c,G.rrect(bx,178,bw2,36,18),{color:'#0a1534',to:'#0f1f4a',depth:7,rough:.1})},{lift:0,shadow:0}));
  const fill=S.paper(G.rrect(bx,178,bw2*v/100,36,k?6:14),{color:k?'#e9d3a0':'#f2bd45',to:k?'#b99754':'#c98a24',lift:3,thick:1,plies:0,rough:.1,dir:'right'});fill.from(hs[k],{wipe:0},.6,'out');g.add(fill);
  const he=S.text('healed',{x:nx,y:138,size:58,color:'#ffffff'});he.from(hs[k]+.12,{a:0,y:'+=20'},.3,'out');g.add(he);
  const tg=S.tag(k?'Growth':'No growth',{x:nx,y:-190,size:46,color:k?'#8f6bbd':'#f4ead0',ink:k?'#ffffff':'navy',lift:14,thick:4});tg.from(lab[k],{s:.3,a:0},.34,'back');g.add(tg);
  S.sfx(dp+.4+k*.12,'drop',.7).sfx(hs[k],'slide',.8).sfx(lab[k],'pop',.6)});
 S.cam.to(tIn,{s:1,x:0,y:0},.3).to(bw-.3,{s:1.07,y:14},1.2,'io').to(go,{s:1,x:0,y:0},.4)}
S.headline('b3',{sub:'Teeth fully healed at five years'});
// ================= b4: all 55 teeth of the study in the one-visit group; the two-visit group is empty =================
{const t0=B.b4.t0,tIn=t0-.35,tOut=B.b5.t0+.3,XS=[276,804];
 const w=wallN(38,11);w.from(tIn,{x:'+=1260'},.5,'soft');live(null,tOut,w);S.sfx(tIn,'whoosh',.8);
 const bd=XS.map((X,k)=>{const g=S.group({x:X,y:985,order:39+k});g.add(boardS(508,690,{lift:26}));g.from(tIn+.05+k*.08,{x:'+=1200'},.55,'soft');live(null,tOut,g);
  const q=S.tag(k?'2 visits':'1 visit',{x:0,y:-280,size:52,color:k?BLU:'#e0a438',ink:k?'enamel':'night',lift:12,thick:4});g.add(q);return g}),[pA,pB]=bd;
 const tooth=(c)=>{cut(c,toothO(0,0),{color:'#e8c98c',to:'#c4985a',lift:0,rough:.2,th:1.6});cut(c,G.smooth([[-15,-TH*.46],[-5,-TH*.5],[5,-TH*.5],[15,-TH*.46],[17,-TH*.3],[13,-TH*.11],[6,-TH*.2],[-6,-TH*.2],[-13,-TH*.11],[-17,-TH*.3]]),{color:'#fffaf0',to:'#e6dcc6',lift:2,rough:.2});hole(c,G.smooth([[-5,-TH*.27],[5,-TH*.27],[5.4,-TH*.05],[3.4,TH*.2],[1.2,TH*.42],[-2,TH*.42],[-4,TH*.2],[-5.4,-TH*.05]]),{color:'#3a1c14',to:'#1c0c0a',depth:3,rough:0})};
 const TX=i=>-212+(i%11)*42.4,TY=i=>-184+Math.floor(i/11)*84,t55=at('b4','that')-.05,dt=.016,base=free(S,[-22,-52,22,54],tooth,{lift:7,tex:.4,res:1.5}),teeth=[];
 for(let i=0;i<55;i++){const n=i?same(free(S,[-22,-52,22,54],()=>{},{lift:7}),base):base;n.set(-9,{x:TX(i),y:TY(i)});n.from(t55+i*dt,{s:.1,y:'+=46'},.34,'back');teeth.push(n)}pA.add(teeth);
 const fill0=at('b4','every')-.1;for(let r=0;r<5;r++){const f=free(S,[-245,-52,245,54],c=>{for(let k=0;k<11;k++){c.save();c.translate(TX(k),0);cut(c,G.smooth([[-4.6,-TH*.28],[4.6,-TH*.28],[5,-TH*.05],[3.2,TH*.2],[1.2,TH*.4],[-2,TH*.4],[-3.8,TH*.2],[-5,-TH*.05]]),{color:'#ffb24d',to:'#e0701e',lift:2.4,rough:0,rim:1});c.restore()}},{lift:0,shadow:0,tex:.3,res:1.5,dir:'right'});f.set(-9,{y:TY(r*11)});f.from(fill0+r*.12,{wipe:0},.42,'io');pA.add(f);S.sfx(t55+r*11*dt,'tick',.7)}
 S.sfx(fill0,'slide',.8);
 const n55=S.counter({x:-78,y:272,size:120,color:'#ffd563',lift:4});drive(n55,{v:t=>clamp(Math.floor((t-t55)/dt)+1,0,55)});n55.show(t55);const l55=S.text('teeth',{x:88,y:280,size:60,color:'#ffffff'});l55.show(t55);pA.add(n55,l55);
 // nobody was here: the same places, drawn as dashed outlines
 const tn=at('b4','never')-.1,em=free(S,[-250,-250,250,210],c=>{c.save();c.strokeStyle='#8fb4ee';c.lineWidth=2.2;c.setLineDash([6,5]);c.globalAlpha=.85;for(let i=0;i<55;i++){T.trace(c,toothO(TX(i),TY(i),.94));c.stroke()}c.restore()},{lift:0,shadow:0,tex:0,res:1.5,dir:'right'});em.from(tn,{wipe:0},.6,'io');pB.add(em);
 const tz=at('b4','second')-.12,z0=S.text('0',{x:-64,y:272,size:120,color:'#ffd563'}),lz=S.text('teeth',{x:66,y:280,size:60,color:'#ffffff'});z0.from(tz,{s:2,a:0},.26,'in');lz.from(tz+.1,{a:0},.25);pB.add(z0,lz);S.sfx(tn,'slide',.6).sfx(tz+.2,'thud',.9);
 S.cam.to(tIn,{s:1,x:0,y:0},.4)}
S.headline('b4',{gold:['two']});
// ================= b5: extreme close-up. Inside the canal: the dressing fills the main space, bacteria live on in the side tunnels =================
{const t0=B.b5.t0,tIn=B.b5.t0-.32,tOut=B.b6.t0+.5,g=S.group({px:540,py:1000,order:0}),nz=noise1(17),R0=[-100,540,1180,1490];
 const xL=y=>318+30*sin(y/165+.6)+nz(y/46)*9,xR=y=>752+32*sin(y/185+2.4)+nz(y/42+40)*9,ys=[...Array(48)].map((_,i)=>520+i*21),band=(d)=>[[...ys.map(y=>[xL(y)-d,y]),...ys.slice().reverse().map(y=>[xR(y)+d,y])]];
 // side tunnels: [side, y at the canal, width, bend, y drift outward]
 const TU=[[-1,700,36,16,-34],[-1,802,44,-20,14],[-1,912,34,18,-10],[-1,1016,48,22,30],[-1,1128,36,-16,18],[-1,1236,44,18,44],[1,712,40,-18,-30],[1,820,34,16,-8],[1,972,86,-34,150],[1,1138,34,14,62],[1,1246,46,-18,60]];
 const run=([d,y,w,b,dr])=>{const x0=d<0?xL(y)+16:xR(y)-16,x1=d<0?-130:1210;return[...Array(9)].map((_,i)=>{const u=i/8;return[lerp(x0,x1,u),y+dr*u*u+b*sin(u*4.6)]})},paths=TU.map(run);
 const wall=free(S,R0,c=>{const g0=c.createLinearGradient(0,540,300,1490);g0.addColorStop(0,'#d7a662');g0.addColorStop(.5,'#b67f42');g0.addColorStop(1,'#7c4c22');c.fillStyle=g0;c.fillRect(-120,520,1330,1000);
   const f=noise1(4),A=[],Bk=[];for(let i=0;i<150;i++){const y=540+i*6.4;for(const d of[-1,1]){const x0=d<0?-110:1190,p=[...Array(16)].map((_,k)=>{const u=k/15,x=lerp(d<0?xL(y):xR(y),x0,u);return[x,y+f(i*.13+u*2.2+(d>0?30:0))*17+u*u*(d>0?46:10)]});(i%2?A:Bk).push(p)}}M.lines(c,A,{color:'#5f3614',w:2,a:.42});M.lines(c,Bk,{color:'#ffe6b4',w:1.8,a:.42});
   for(const[d,a,b,dp]of[[128,'#e0b673','#b8823f',15],[74,'#ecca8d','#cb9650',13],[34,'#f8e3b6','#dcb473',12]]){hole(c,band(d),{color:a,to:b,depth:dp,rough:1.3,lip:'rgba(255,246,220,.8)'});c.save();T.trace(c,band(d-2));c.clip();M.lines(c,A,{color:'#6b4018',w:1.7,a:.30});M.lines(c,Bk,{color:'#fff3d2',w:1.6,a:.42});c.restore()}
   // tunnels with their bright collars
   TU.forEach((q,i)=>{const p=paths[i],w=q[2];cut(c,G.strip(p,[w+30,w+18]),{color:'#fff0cd',to:'#dcb67a',lift:7,rough:.7,rim:1.5});cut(c,G.strip(p,[w+15,w+9]),{color:'#efd29a',to:'#c4925a',lift:4,rough:.5,rim:1.2})});
   hole(c,band(0),{color:'#3a1826',to:'#160811',depth:30,rough:1});
   TU.forEach((q,i)=>{const p=paths[i],w=q[2],s=q[0]<0?1:-1;hole(c,G.strip([[p[0][0]+s*26,p[0][1]],...p],[w,w*.74]),{color:'#3b1a2c',to:'#1b0a16',depth:9,rough:.5})});
   // damp floor of the canal: shed debris and slime
   const r=rng(31);for(let i=0;i<420;i++){const y=560+r()*900,x=lerp(xL(y)+14,xR(y)-14,r()),q=2+r()*6;c.fillStyle=r()>.6?'rgba(150,96,150,.30)':'rgba(92,46,72,.55)';c.beginPath();c.ellipse(x,y,q*1.5,q*.8,r()*3,0,7);c.fill()}},{lift:0,shadow:0,res:1,tex:.5});
 // biofilm clinging to both walls
 const film=free(S,R0,c=>{for(const d of[-1,1])for(const[k,col,to,l]of[[0,'#5a3a7e','#3a2358',9],[1,'#7a55a6','#523378',7],[2,'#9d78c8','#6d4a9a',5]]){const f=noise1(50+k+d),p=ys.map((y,i)=>{const x=d<0?xL(y):xR(y),W=(46-k*14)*(1+.42*f(i/2.6));return[x-d*W,y]}),e=ys.slice().reverse().map(y=>[(d<0?xL(y):xR(y))+d*3,y]);cut(c,[[...G.smooth(p,false)[0],...e]],{color:col,to,lift:l,rough:1,rim:1.4,sh:.5})}
   const r=rng(77);for(let i=0;i<120;i++){const y=560+r()*880,d=r()>.5?1:-1,x=(d<0?xL(y):xR(y))-d*(5+r()*24),a=r()*3;c.save();c.translate(x,y);c.rotate(a);cut(c,G.rrect(-9,-3.6,18,7.2,3.6),{color:r()>.4?'#cdb0ee':'#a27fd8',lift:2,rough:0,rim:.7});c.restore()}},{lift:6,res:.9,tex:.45});
 g.add(wall,film);
 // the bacteria: a few baked bodies used many times
 const f0=at('b5','calcium')-.16,f1=at('b5','between')+.1,front=t=>lerp(560,1470,E.sine(clamp((t-f0)/(f1-f0))));
 const rr=rng(6);for(let i=0;i<15;i++){const y=664+(i%5)*146+rr()*50,x=lerp(xL(y)+96,xR(y)-96,((i*2)%3)/2*.9+rr()*.1),n=mkBug(i%4),s0=.62+rr()*.42;n.set(-9,{x,y,rot:rr()*360});n.sway({x:9,y:8,rot:8,period:2.3+rr()*1.6,phase:rr()});const seen=tt=>clamp((front(tt)-y+6)/60);drive(n,{s:t=>s0*(1-E.in(seen(t)))});g.add(n)}
 // calcium hydroxide: a creamy column that never touches the walls or the tunnels
 const inL=y=>xL(y)+50+10*sin(y/60),inR=y=>xR(y)-50-10*sin(y/70+1),col=[[...ys.map(y=>[inL(y),y]),...ys.slice().reverse().map(y=>[inR(y),y])]],lx=536,ly=812;
 const paste=S.paper(col,{color:'#fdf9ee',to:'#ddd2bc',lift:20,thick:5,rim:1.4,plies:0,rough:1.2,tex:.35,res:1,dir:'down',paint:c=>{
   for(let k=0;k<15;k++){const y=600+k*62,p=[],q=[];for(let i=0;i<=20;i++){const u=i/20,x=lerp(280,800,u);p.push([x,y+66*sin(u*Math.PI)+10*sin(u*9+k)])}cut(c,[[...p,[840,1560],[240,1560]]],{color:mix('#fffdf6','#e8dfca',(k%3)/2.4),to:'#d8ccb2',lift:6,rough:.8,rim:1.5,sh:.32})}
   const r=rng(9);for(let i=0;i<64;i++){const y=600+r()*860,x=lerp(inL(y)+16,inR(y)-16,r());if(Math.abs(y-ly)<74&&Math.abs(x-lx)<190)continue;const q=5+r()*9,a=r()*2;cut(c,[[...Array(6)].map((_,j)=>[x+cos(a+j*1.047)*q,y+sin(a+j*1.047)*q*.86])],{color:'#ffffff',to:'#d9e2ea',lift:3.4,rough:0,rim:1})}
   num(c,'Ca(OH)',lx-17,ly+30,82,{color:'#2b4d80',to:'#14284c',lift:6,th:4,w:800});num(c,'2',lx+142,ly+48,52,{color:'#2b4d80',to:'#14284c',lift:5,th:3,w:800})}});
 drive(paste,{wipe:t=>clamp((front(t)-G.bbox(col).y)/G.bbox(col).h)});paste.show(f0);g.add(paste);
 const tongue=free(S,[-190,-70,190,70],c=>{cut(c,G.smooth([[-172,-60],[172,-60],[168,-6],[120,30],[62,22],[14,56],[-38,40],[-86,48],[-140,20],[-170,-8]]),{color:'#fffdf6',to:'#d8ccb2',lift:0,rough:.8,rim:1.6,th:4});cut(c,G.smooth([[-150,-60],[150,-60],[140,-26],[80,-4],[10,20],[-60,8],[-130,-16]]),{color:'#ffffff',to:'#ece3d0',lift:5,rough:.6})},{lift:18});
 drive(tongue,{x:t=>{const y=front(t);return(inL(y)+inR(y))/2},y:t=>front(t)-2,sx:t=>{const y=front(t);return(inR(y)-inL(y))/338}});tongue.show(f0);tongue.hide(f1+.02);g.add(tongue);S.sfx(f0,'slide',.9).sfx(f0+.5,'drop',.5);
 // survivors in the tunnels
 const w1=at('b5','reliably')-.1,w2=at('b5','clear')-.08,w3=at('b5','bacteria')-.08,surv=[];
 TU.forEach((q,i)=>{const p=G.smooth(paths[i],false)[0],big=q[2]>70,us=big?[.17,.36,.58,.80]:[.20+.07*(i%3),.62+.05*(i%2)];us.forEach((u,j)=>{const k=Math.round(u*(p.length-1)),v=p[k],w=p[Math.min(p.length-1,k+3)],an=Math.atan2(w[1]-v[1],w[0]-v[0])*57.3,n=mkBug((i+j)%4),s0=q[2]/(big?88:72);
   n.set(-9,{x:v[0],y:v[1],rot:an,s:s0});const a=w1+(i%4)*.07+j*.05;n.to(a,{s:s0*1.2},.16,'out').to(a+.16,{s:s0},.4,'soft');n.sway({x:big?9:6,y:2.5,rot:6,period:1.15+.13*((i*3+j)%7),phase:(i*.37+j*.2)%1});
   if(j===0&&i%2===0||big&&j<2){const m=p[Math.round((big&&j?.135:.012)*(p.length-1))];n.to(w2+(i%3)*.06,{x:m[0]+(q[0]<0?20:-20),y:m[1]},.5,'io')}surv.push(n);g.add(n)})});
 // two of them come back out on to the dressing
 [[-1,3,.86],[1,8,1.12],[1,10,.8]].forEach(([d,i,s0],j)=>{const m=paths[i][0],n=mkBug(j*2%4);n.set(-9,{x:m[0]-d*66,y:m[1]-14+j*10,rot:-30+j*50});n.from(w3+j*.07,{x:'+='+d*70,s:.2},.4,'back');n.sway({x:5,y:4,rot:9,period:1.3+j*.2});n.set(-9,{s:s0});g.add(n)});
 S.sfx(w1,'tick',.9).sfx(w2,'pop',.7).sfx(w3,'pop',.9);
 // light finds them
 for(const[x,y,r,k]of[[900,1010,300,0],[150,1010,230,1],[160,770,200,2],[930,770,190,3],[930,1240,210,4],[150,1220,200,5]]){const q=pulse(x,y,r,'#b98bff',{a:.62,k:4.4,ph:k,amp:.3});q.set(-9,{a:0}).to(w1+k*.04,{a:1},.3);g.add(q)}
 g.add(shade(540,1000,330,820,.72));
 const edge=free(S,[-160,540,1240,1500],defocus([-160,540,1240,1500],c=>{cut(c,G.smooth([[-170,1200],[-60,1230],[40,1330],[150,1420],[180,1520],[-170,1520]]),{color:'#5a3417',to:'#241208',lift:0,rim:3,rough:1});cut(c,G.smooth([[1250,560],[900,560],[960,640],[1050,690],[1090,800],[1250,860]]),{color:'#4c2b13',to:'#1f0f07',lift:0,rim:3,rough:1})},11,.4),{lift:0,shadow:0,tex:.2,res:.6});edge.set(-9,{z:0});edge.sway({x:6,y:4,period:8});g.add(edge);
 g.o.order=41;g.from(tIn,{y:'+=960'},.5,'soft');live(null,tOut,g);S.sfx(tIn,'whoosh',.9);
 S.cam.to(tIn+.1,{s:1.02},.6).to(at('b5','didn')-.1,{s:1.16,x:62,y:20},1.5,'io')}
S.headline('b5',{sub:'8 studies, 257 cases'});
// ================= b6: two patients. One review counts more flare-ups after one visit, the other after two or more =================
{const t0=B.b6.t0,tIn=t0-.35,tOut=B.b7.t0+.35,o0=42;
 const w=wallN(o0,13);w.from(tIn,{x:'+=1260'},.5,'soft');live(null,tOut,w);S.sfx(tIn,'whoosh',.8);
 const P=[{X:275,skin:'tan',hair:'short',hairColor:'brown',clothes:'#d59a2c'},{X:805,skin:'brown',hair:'bun',hairColor:'black',clothes:'#3d74c4'}],ta=[at('b6','reviews')-.12,at('b6','opposite')-.08],we=at('b6','weak')-.12,fl=at('b6','Flare-ups')-.05;
 P.forEach(({X,...o},k)=>{const g=S.group({x:X,y:0,order:o0+.1+k*.1});g.from(tIn+.06+k*.08,{x:'+=1200'},.55,'soft');live(null,tOut,g);
  // chair and headrest
  g.add(free(S,[-250,740,250,1480],c=>{cut(c,G.rrect(-215,1010,430,520,90),{color:'#3f6fc0',to:'#183267',lift:0,rough:.4,th:5,rim:1.4});cut(c,G.rrect(-150,800,300,250,70),{color:'#5a8bdc',to:'#254a92',lift:8,rough:.4,rim:1.6})},{lift:22}));
  const p=K.person(S,{x:0,y:1440,s:1.04,mood:'calm',pose:'rest',...o});if(k)p.set(-9,{sx:-1.04});p.nod(fl+.05,3,.6);p.mood(ta[k],'pain');p.pose(ta[k],'cheek',.4);g.add(p);
  const gl=pulse((k?-62:62),1000,120,'#ff4a2e',{a:.75,k:5});gl.set(-9,{a:0}).to(ta[k]+.1,{a:1},.3);g.add(gl);
  const tg=S.tag(k?'2+ visits':'1 visit',{x:0,y:700,size:54,color:k?BLU:'#e0a438',ink:k?'enamel':'night',lift:14,thick:4});g.add(tg);
  const b=S.group({x:0,y:1238});b.add(boardS(470,190,{r:18,lift:22},c=>{num(c,'More flare-ups',0,-18,58,{color:'#ffd563',to:'#f0b63c',lift:4,th:2.4});num(c,k?'2026 review':'2017 review',0,54,44,{color:'#ffffff',to:'#dfe8f8',lift:3,th:1.6,w:700})}));b.from(ta[k],{y:'+=260',a:0},.42,'back');g.add(b);
  const e=S.tag(k?'Low certainty':'Very weak evidence',{x:0,y:1106,size:40,color:'#f4ead0',ink:'navy',lift:12,thick:3});e.from(we+k*.14,{s:.3,a:0},.34,'back');g.add(e);
  S.sfx(ta[k],'thud',.8).sfx(we+k*.14,'pop',.6)});
 S.cam.to(tIn,{s:1,x:0,y:0},.5).to(t0+.6,{s:1.03,y:8},3.4,'sine')}
// a periapical film: blue bone, pale tooth, a clean-edged dark lesion at the mesial root tip
const FX=790,FY=985,FS=.78,RX=[[FX-105*FS,FY-20+352*FS,74]];
const filmN=()=>free(S,[-250,-345,250,345],c=>{const W=436,H=620,win=G.rrect(-W/2,-H/2,W,H,14),T0=(q,dx=0)=>G.tf(q,{x:dx,y:-20,s:FS}),o=G.svg(D.lowerMolar),dn=G.svg(D.lowerMolarDentin),pu=G.svg(D.lowerMolarPulp);
 cut(c,G.rrect(-W/2-18,-H/2-18,W+36,H+36,26),{color:'#f2f6fb',to:'#a9bbd4',lift:0,rough:.4,th:5});
 hole(c,win,{color:'#0b1428',to:'#060c1c',depth:9,rough:.2,paint:q=>{const bone=[[[-300,-2],[-160,-8],[-120,14],[120,14],[160,-8],[300,-2],[300,400],[-300,400]]],les=G.blob(-105*FS,-20+352*FS,60,54,{seed:5,amp:.07,lobes:6});
  cut(q,bone,{color:'#5f86bd',to:'#33547f',lift:0,rough:.8,rim:.8});M.trabecle(q,bone,{seed:9,pitch:44,open:1,strut:.24,mid:'#3a5d92',mid2:'#274470',deep:'#14264a',keep:([x,y])=>y>20});
  hole(q,les,{color:'#101c38',to:'#070d1e',depth:7,rough:.3});
  for(const dx of[-398*FS,0,398*FS]){cut(q,G.offset(T0(o,dx),6),{color:'#0d1933',lift:0,rim:0,rough:0,th:0});cut(q,T0(o,dx),{color:'#eaf3fd',to:'#b7cbe4',lift:4,rough:.2,rim:1});cut(q,T0(dn,dx),{color:'#a9c1de',to:'#7f9dc4',lift:2,rough:.2,rim:.8});hole(q,T0(pu,dx),{color:'#2b4470',to:'#1a2d52',depth:4,rough:.1})}}})},{x:FX,y:FY,lift:22,res:1.15});
// ================= b7: a lesion on the film and a patient with no symptoms; then the treatment itself, in one visit under the dam =================
{const t0=B.b7.t0,tIn=t0-.35,sw=at('b7','recommends')-.3,o0=43;
 const w=wallN(o0,15);w.from(tIn,{y:'+=920'},.5,'soft');live(null,sw+.5,w);S.sfx(tIn,'whoosh',.8);
 const g=S.group({order:o0+.1});g.from(tIn+.05,{y:'+=920'},.52,'soft');live(null,sw+.5,g);
 g.add(free(S,[20,740,520,1480],c=>{cut(c,G.rrect(55,1010,430,520,90),{color:'#3f6fc0',to:'#183267',lift:0,rough:.4,th:5,rim:1.4});cut(c,G.rrect(120,800,300,250,70),{color:'#5a8bdc',to:'#254a92',lift:8,rough:.4,rim:1.6})},{lift:22}));
 const p=K.person(S,{x:270,y:1440,s:1.04,skin:'light',hair:'long',hairColor:'brown',clothes:'#4c86d6',mood:'calm',pose:'rest'});p.nod(at('b7','asymptomatic'),4,.7);g.add(p);
 const sc=filmN();g.add(sc);sc.from(tIn+.12,{rot:8},.6,'soft');
 const a1=at('b7','asymptomatic')-.08,l1=at('b7','lesions')-.08,gd=at('b7','2023')-.1;
 const t1=S.tag('No symptoms',{x:270,y:700,size:50,color:'#f4ead0',ink:'navy',lift:14,thick:4});t1.from(a1,{s:.3,a:0},.34,'back');g.add(t1);
 const ring=S.dyn((c,t)=>{const u=E.out(clamp((t-l1)/.4));if(!u)return;c.strokeStyle='#ffd563';c.lineWidth=7;c.shadowColor='rgba(2,6,20,.8)';c.shadowBlur=10;for(const x of RX){c.beginPath();c.ellipse(x[0],x[1],x[2]*(1.4-.4*u),x[2]*(1.4-.4*u),0,-1.57,-1.57+6.284*u);c.stroke()}});g.add(ring);
 const pq=S.group({x:270,y:1236});pq.add(boardS(440,180,{r:18,lift:22},c=>{num(c,'ESE',0,-8,84,{color:'#ffd563',to:'#f0b63c',lift:5,th:3});num(c,'2023 guideline',0,56,44,{color:'#ffffff',to:'#dfe8f8',lift:3,th:1.6,w:700})}));pq.from(gd,{y:'+=260',a:0},.42,'back');g.add(pq);
 S.sfx(a1,'pop',.6).sfx(l1,'pop',.7).sfx(gd,'thud',.8);S.cam.to(tIn,{s:1,x:0,y:0},.4).to(l1,{s:1.025},2.2,'sine').to(sw,{s:1,x:0},.4)}
{const tIn=at('b7','recommends')-.3,tOut=B.b8.t0+.3,cx=540,cy=930,Q=1.2,o0=43.5;
 const all=S.group({order:o0});all.from(tIn,{y:'-=960'},.5,'soft');live(null,tOut,all);S.sfx(tIn,'whoosh',.9).sfx(tIn+.42,'thud',.6);
 all.add(free(S,[-80,540,1160,1500],c=>{const g=c.createRadialGradient(cx,cy,120,cx,cy,820);g.addColorStop(0,'#3f6fe0');g.addColorStop(.4,'#2449ae');g.addColorStop(1,'#0d1d5c');c.fillStyle=g;c.fillRect(-90,520,1260,1000);
  const r=rng(14),n=18;for(let i=0;i<n;i++){const a=(i+r()*.6)/n*TAU,w=.09+r()*.07,r0=290+r()*70,l=i%2===0,p=[[cx+cos(a)*r0*1.1,cy+sin(a)*r0*.95],[cx+cos(a+w)*980,cy+sin(a+w)*980],[cx+cos(a-w*.7)*980,cy+sin(a-w*.7)*980]];cut(c,[p],{color:l?'#4777e2':'#1d3b98',to:l?'#1c3c9c':'#0c1a52',lift:l?6:3,rough:.5,rim:.6,sh:.25,a:.6})}
  cut(c,G.add(G.ellipse(cx-2,cy,268*Q,216*Q,90),G.ellipse(cx-2,cy,238*Q,186*Q,90)),{color:'#5b8bf2',to:'#1a378f',lift:9,rough:.4,rim:1.6,th:3})},{lift:34,res:.9,tex:.5}));
 const wr=[-1,1].map(d=>free(S,d<0?[-60,540,120,1500]:[960,540,1140,1500],c=>{const X=d<0?18:1062;wire(c,[...Array(20)].map((_,i)=>[X+d*-14*sin(i/19*Math.PI),540+i*50]),26,['#f4f8ff','#c2cfe2','#8597b5','#4c5c7c','#222d49'])},{lift:18}));all.add(wr);
 const tg=S.group({x:cx,y:cy});all.add(tg);const s=.565*Q;tg.add(K.occlusal(S,{x:0,y:0,s}));
 const ig=S.group({s:Q}),O=[[-184,-100,25,25],[-180,90,25,25],[113,2,30,42]],f0=at('b7','treatment')-.12,sl=at('b7','done')+.02,ok=at('b7','properly')-.02;
 O.forEach(([x,y,a,b],i)=>{const q=free(S,[-60,-60,60,60],c=>{cut(c,G.ellipse(0,0,a*s*1.05,b*s*1.05),{color:'#f0953a',to:'#b9581a',lift:3,rough:.2,th:2});cut(c,G.ellipse(-1,-1,a*s*.62,b*s*.62),{color:'#ffc27a',to:'#e0812c',lift:2,rough:.2})},{lift:4});q.set(-9,{x:x*s,y:y*s});q.from(f0+i*.12,{s:0},.26,'back');tg.add(q);S.sfx(f0+i*.12,'tap',.6)});
 tg.add(ig);ig.add(free(S,[-300,-260,320,260],c=>{const st={color:'steel',rough:.3};cut(c,G.smooth([[140,-206],[196,-184],[234,-112],[246,0],[234,112],[196,184],[140,206],[136,172],[178,148],[202,90],[211,0],[202,-90],[178,-148],[136,-172]]),{...st,lift:0,th:5});line(c,ell(136,0,92,176,-60,60,30),{color:'#ffffff',w:5,a:.6});
  for(const q of[-1,1]){cut(c,G.tf(G.smooth([[-196,-150],[-170,-196],[-96,-232],[20,-240],[128,-226],[176,-186],[158,-158],[96,-176],[60,-160],[24,-182],[-40,-184],[-78,-166],[-110,-176],[-166,-140]]),{sy:-q}),{...st,lift:9,th:6,rim:1.6});for(const X of[-62,78])hole(c,G.ellipse(X,q*208,15,12),{color:'#12307f',to:'#081748',depth:6,rough:.1})}},{lift:16}));
 // irrigation first, canal by canal
 const nd=S.group({x:O[0][0]*s,y:O[0][1]*s+16,rot:32}),n0=tIn+.42;nd.add(K.needle(S,{x:0,y:0,s:.95}));nd.from(n0,{x:'+=420',y:'-=560'},.34,'out').to(n0+.62,{x:O[2][0]*s,y:O[2][1]*s+16},.26,'io').to(n0+1.02,{x:'+=460',y:'-=620'},.3,'in');nd.hide(n0+1.33);tg.add(nd);S.sfx(n0+.3,'slide',.6).sfx(n0+.6,'drop',.5);
 const seal=S.paper(G.smooth([[-138,-78],[-60,-86],[40,-84],[96,-62],[104,0],[96,66],[34,76],[-60,86],[-136,78],[-146,0]]),{x:-6,y:0,color:'#fbf4e2',to:'#ddd0b2',lift:3,thick:1.5,rough:.5,px:-20,py:0,plies:0,step:12,paint:c=>{for(const p of[[[-120,-6],[-60,6],[0,-4],[80,4]],[[-52,-70],[-58,-20],[-54,60]],[[34,-70],[26,-20],[32,62]]])M.lines(c,[G.smooth(p,false)[0]],{color:'#8f7f5c',w:6,a:.75,taper:.4})}});seal.from(sl,{s:1.5,a:0},.24,'in');ig.add(seal);S.sfx(sl+.2,'thud',.6);
 const ck=check(cx+268,cy+170,1.3);ck.from(ok,{s:2.6,a:0,rot:-20},.22,'in').to(ok+.22,{s:1.2},.06).to(ok+.28,{s:1.3},.3,'soft');all.add(ck);S.sfx(ok+.2,'thud',.9);
 const one=at('b7','one')-.1,pq=S.group({x:540,y:1262});pq.add(boardS(560,116,{r:18,lift:22},c=>{num(c,'ESE 2023:',-118,20,56,{color:'#ffffff',to:'#dfe8f8',lift:3,th:2});num(c,'1 visit',156,22,68,{color:'#ffd563',to:'#f0b63c',lift:4,th:2.6})}));pq.from(one,{y:'+=220',a:0},.4,'back');all.add(pq);S.sfx(one+.1,'thud',.8);
 all.add(shade(cx,cy,380,880,.5));S.cam.to(one,{s:1.025,y:6},2,'sine')}
S.headline('b7',{sub:'Asymptomatic lesions only'});
// ================= b8: the ten trials again. Seven are marked high risk of bias; the comparison stays open =================
{const t0=B.b8.t0,tIn=t0-.35,tOut=B.b9.t0+.3,o0=44,BAD=[0,1,3,4,6,7,9],m0=at('b8','most')-.05,m1=at('b8','risk')+.1,ft=k=>m0+(m1-m0)*k/6;
 const w=wallN(o0,17);w.from(tIn,{x:'-=1260'},.5,'soft');live(null,tOut,w);S.sfx(tIn,'whoosh',.8);
 const face=(i,bad)=>c=>{boardN(c,190,206,bad?{a:'#f3b844',b:'#cf8420',r:18}:{r:18});miniTooth(c,-34,-34,112,'#ee8f34');miniTooth(c,34,-34,112,'#ee8f34');if(bad){cut(c,G.rrect(-82,30,164,56,12),{color:'#1b2c5c',to:'#101c40',lift:4,rough:.2});num(c,'High risk',0,69,34,{color:'#ffd563',lift:2,th:1.2})}else{cut(c,G.rrect(-68,42,60,32,10),{color:AU1,to:'#b87c1e',lift:3,rough:.2});cut(c,G.rrect(8,42,60,32,10),{color:BL2,to:'#1c4680',lift:3,rough:.2})}};
 const pl=[];for(let i=0;i<10;i++){const q=S.group({x:128+(i%5)*206,y:i<5?750:972,order:o0+.1+i*.01});q.from(tIn+.05+(i%5)*.03,{x:'-=1200'},.52,'soft');const a=free(S,[-102,-112,102,122],face(i,false),{lift:16});q.add(a);const k=BAD.indexOf(i);if(k>=0){const b=free(S,[-102,-112,102,122],face(i,true),{lift:18}),u=ft(k);a.to(u-.1,{flip:90},.1,'in');a.hide(u);b.from(u,{flip:-90},.24,'back');q.add(b);S.sfx(u,'flip',.7)}pl.push(q)}
 live(null,tOut,pl);
 const so=at('b8','so')-.1,cn=S.group({x:540,y:1212,order:o0+.3});cn.add(boardS(960,210,{r:22,lift:22}));cn.from(tIn+.2,{y:'+=420'},.5,'soft');live(null,tOut,cn);
 const nm=S.group({}),n7=S.counter({x:-262,y:0,size:170,color:'#ffd563',lift:6});n7.set(-9,{v:7});nm.from(m0+.05,{a:0,y:'+=40'},.35,'back');for(let k=3;k<7;k++)n7.to(ft(k),{s:1.12},.05,'out').to(ft(k)+.05,{s:1},.1);
 nm.add(n7,S.text('of 10 trials',{x:70,y:-34,size:64,color:'#ffffff'}),S.text('high risk of bias',{x:98,y:42,size:58,color:'#ffd563'}));cn.add(nm);
 // one visit and two or more: is it equal? Nobody has shown that
 nm.exit(so,{x:'-=900'},.32,'in');
 const eq=S.group({});eq.from(so+.2,{x:'+=980'},.45,'soft');cn.add(eq);
 for(const[d,s,col,ink]of[[-1,'1 visit','#e0a438','night'],[1,'2+ visits',BLU,'enamel']]){eq.add(S.tag(s,{x:d*330,y:0,size:52,color:col,ink,lift:12,thick:4}));const t=K.tooth(S,{kind:'premolar',x:d*150,y:-6,s:.285,pulp:'orange'});eq.add(t)}
 const e1=S.text('=',{x:-28,y:0,size:120,color:'#ffffff'}),e2=S.text('?',{x:40,y:0,size:130,color:'#ffd563'}),pv=at('b8','isn')-.08;e2.from(pv,{s:2.4,a:0},.26,'in');eq.add(e1,e2);S.sfx(so,'whoosh',.6).sfx(pv+.2,'thud',.9);
 S.cam.to(tIn,{s:1,x:0,y:0},.5)}
// ================= b9: the decision. The paper point chooses the page =================
{const t0=B.b9.t0,tIn=t0-.4,w=524,h=760,y0=662,XA=274,XB=806,G9=S.group({px:540,py:1000,order:44.8}),Z=1.6,PX=172,pull=at('b9','if')-.34,dn=at('b9','no')-.55,up=at('b9','finishing')-.45;
 // starts close on the first page, then pulls back to both
 const zk=t=>1-E.io(clamp((t-pull)/.85)),arr=t=>1-E.soft(clamp((t-tIn)/.52));
 drive(G9,{s:t=>1+(Z-1+.035*sstep(t,t0,pull))*zk(t)+.012*sstep(t,pull+.8,S.dur),x:t=>426*zk(t)+1420*arr(t),y:t=>(-160-80*sstep(t,t0,dn+.4)+70*sstep(t,up,up+.7))*zk(t),rot:t=>5*arr(t)});
 const add=(...n)=>{G9.add(...n);return n[0]};
 add(free(S,[-260,540,1340,1500],c=>{const g=c.createLinearGradient(0,560,1080,1470);g.addColorStop(0,'#27406b');g.addColorStop(1,'#0b1330');c.fillStyle=g;c.fillRect(-280,520,1640,1000);for(let i=0;i<20;i++)cut(c,G.rect(-266+i*82,520,76,1000),{color:mix('#2d4676','#152249',(i*7%5)/5),to:'#0f1937',lift:3,rough:.4,rim:.5})},{lift:40,res:.8}));
 add(pulse(XB,1040,420,'#7fb0ff',{a:.3,k:1.5}));
 // bone, ligament and gum round the root, with a small lesion at the tip
 const RT=G.tf(G.svg(D.premolar),{x:-106,y:373,s:.82}),inP=(s,x,y)=>{let r=false;for(const p of s)for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[u,v]=p[j];if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)r=!r}return r};
 const BB=G.smooth([[-270,342],[-214,336],[-172,346],[-106,372],[-42,346],[-6,334],[30,346],[48,390],[40,452],[54,520],[44,590],[60,652],[54,730],[-110,744],[-270,730]]),solid=G.offset(RT,21);
 const socket=q=>{cut(q,BB,{color:'#ecd3a4',to:'#b98d5c',lift:12,rough:1.2,rim:1.8,th:4,paint:p=>M.trabecle(p,BB,{seed:7,pitch:37,open:1,strut:.105,mid:'#c08a55',mid2:'#8d5a35',deep:'#5a2222',keep:([x,y])=>y>372&&!inP(solid,x,y)})});
  q.save();q.beginPath();q.rect(-300,352,700,400);q.clip();cut(q,G.offset(RT,15),{color:'#f6e2b8',to:'#c79a62',lift:3,rough:.3,rim:1.2});ligament(q,RT,9.5,7);
  hole(q,G.blob(-103,656,62,54,{seed:4,amp:.06,lobes:6}),{color:'#6a2024',to:'#3a0f14',depth:7,rough:.5});q.save();q.translate(-103,655);lesionArt(50,6,{n:34,cs:1.75,nv:2})(q);q.restore();q.restore();
  for(const g of[[[-54,302],[-34,300],[-6,312],[26,330],[50,356],[38,372],[4,360],[-24,358],[-46,366],[-52,340]],[[-158,302],[-178,300],[-206,312],[-236,322],[-272,326],[-272,362],[-226,358],[-190,358],[-166,366],[-160,340]]])cut(q,G.smooth(g),{color:'#e08a92',to:'#a3485a',lift:7,rough:.6,rim:1.6,th:3,paint:p=>{const r=rng(5);for(let i=0;i<130;i++){const x=-272+r()*324,y=300+r()*66;dot(p,x,y,1.2,'#7d2f42',.4);dot(p,x-.8,y-.9,.8,'#ffd9d6',.5)}}})};
 // a page with a deep window in it
 const WN=G.rrect(-238,112,476,560,16),pageB=(n,band)=>{const g=S.group({px:0,py:44}),shp=G.rrect(-w/2,12,w,h,22);
  g.add(S.paper(shp,{color:'#2b4a86',to:'#101f48',lift:28,thick:4,plies:0,rough:.3,tex:.4,paint:c=>{
   cut(c,[[[-w/2-9,0],[w/2+9,0],[w/2+9,94],[-w/2-9,94]]],{color:lt(band,.06),to:dk(band,n==='DRY'?.08:.3),lift:5,rough:0});
   num(c,n,0,80,62,{color:n==='DRY'?'#14224a':'#fff6e2',to:n==='DRY'?'#0b1431':'#dfe8f8',lift:4,th:2.2,ls:5});
   hole(c,WN,{color:'#1d3568',to:'#0c1738',depth:18,rough:.5,lip:1,paint:q=>{for(let i=4;i>=0;i--){const k=i/4;cut(q,G.ellipse(-104,392,120+k*220,300+k*230,70),{color:mix('#3d66ab','#1a2f60',k),to:mix('#24427c','#101c44',k),lift:i<4?6:0,rough:.8,rim:.8,sh:.35})}socket(q)}});
   cut(c,G.add(G.rrect(-247,103,494,578,22),WN),{color:'gold',to:'#a8701c',lift:5,rough:.4,rim:1.5})}}));return g};
 const pA=pageB('DRY','#ffd05c');pA.set(-9,{x:XA,y:y0});add(pA);
 const pB=pageB('WET','#2f6cb0'),tb=at('b9','rebook')-.1;pB.set(-9,{x:XB,y:y0});
 // a premolar cut open, with its access
 const PS=G.svg(D.premolarPulp),acc=G.smooth([[-34,-262],[0,-238],[34,-262],[30,-170],[26,-96],[-26,-96],[-30,-170]]),ts=.82,TY=y0+373;
 const mkT=(X)=>{const g=S.group({x:X,y:TY,s:ts});g.add(K.tooth(S,{kind:'premolar',x:0,y:0,s:1,pulp:'pdl'}));const cav=free(S,[-46,-280,46,-60],c=>hole(c,acc,{color:'#4a2c1c',to:'#241210',depth:9,rough:.4}),{lift:0,shadow:0});g.add(cav);
  const lay=(col,to,o={})=>{const q=S.paper(PS,{color:col,to,lift:o.lift??0,thick:0,rim:.7,shadow:0,plies:0,rough:.2,tex:.35,res:1.4,dir:'down',paint:c=>{o.p?o.p(c):(cut(c,G.offset(PS,-3.4),{color:lt(col,.14),to,lift:3,rough:.3,rim:1.2}),M.lines(c,[[[-14,-120],[-13,40],[-7,200],[-1,300]]],{color:'#ffffff',w:5,a:.55,taper:.4}))}});q.set(-9,{wipe:0});g.add(q);return q};
  return{g,lay}};
 const cleanP=c=>{hole(c,PS,{color:'#f8e8c6',to:'#dcb87e',depth:9,rough:.2});for(let i=0;i<30;i++)line(c,[[-30,-150+i*16],[30,-146+i*16]],{color:'#b98a4a',w:1,a:.3})};
 const plug=(col,to)=>S.paper(G.offset(acc,-1.5),{color:col,to,lift:6,thick:2,rough:.5,plies:2,step:8});
 const pp=(X,wet)=>{const q=S.group({x:X,y:y0+640});const k=K.paperPoint(S,{x:0,y:0,s:1.16,wet:wet?.44:0,...(wet?{tint:'#4f9be0'}:{})});k.set(-9,{sx:1.5});q.add(k);q.k9=k;return q};
 // ---- first page: clean, dry, quiet, filled
 const A=mkT(XA-106);add(A.g);const cA=A.lay('#f8e8c6','#dcb87e',{p:cleanP}),fA=A.lay('#f0953a','#b9581a'),tc=at('b9','clean')-.12,td=at('b9','dry')-.1,tq=at('b9','no')-.1,tf=at('b9','finishing')-.14,tt=at('b9','today')+.08;
 cA.to(tc,{wipe:1},.4,'io');fA.to(tf,{wipe:1},.5,'io');const sA=plug('#fffdf6','#ddd6c4');sA.from(tt,{y:'-=150',a:0},.28,'in').to(tt+.28,{sy:.92},.05).to(tt+.33,{sy:1},.2);A.g.add(sA);
 const pA1=pp(XA+PX,false),inA=t=>1-E.io(clamp((t-td)/.55));drive(pA1,{x:t=>lerp(XA+PX,XA-105,inA(t)),y:t=>y0+640-20*inA(t)-150*sin(Math.PI*clamp((t-td)/.55))*.9,rot:t=>7*sin(Math.PI*clamp((t-td)/.55))});add(pA1);
 // the patient has no acute symptoms
 {const c0=S.group({x:XA+100,y:y0+440,px:0,py:0});c0.add(free(S,[-84,-84,84,90],c=>{cut(c,G.ellipse(0,0,80),{color:'gold',to:'#a8701c',lift:0,rough:.1,th:4});cut(c,G.ellipse(0,0,73),{color:'#5a8bdc',to:'#1d3b7a',lift:3,rough:.1})},{lift:16}));const pe=K.person(S,{x:0,y:66,s:.2,skin:'tan',hair:'short',hairColor:'black',clothes:'#d59a2c',mood:'calm',pose:'rest'});pe.nod(tq+.35,4,.6);c0.add(pe);const nt=S.tag('No acute symptoms',{x:-22,y:112,size:26,color:'#f4ead0',ink:'navy',lift:8,thick:2});nt.from(at('b9','acute')-.05,{s:.3,a:0},.3,'back');c0.add(nt);c0.from(tq,{s:0},.36,'back').to(tf+.1,{s:0},.24,'in');c0.hide(tf+.36);add(c0)}
 // glint down the dry point
 add(drive(S.dyn((c,t)=>{const u=(t-td-.6)/.7;if(u<0||u>1)return;const y=-500+u*480;c.save();c.scale(.44,1);const g=c.createRadialGradient(0,y,2,0,y,64);g.addColorStop(0,'rgba(255,250,220,.95)');g.addColorStop(1,'rgba(255,240,190,0)');c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(-80,y-80,160,160);c.restore()},{x:XA+PX,y:y0+640}),{}));
 const ck=S.group({x:XA+52,y:y0+512}),tr=at('b9','reasonable')-.08;ck.add(free(S,[-70,-70,70,74],c=>{cut(c,G.ellipse(0,0,60),{color:'#fffaf0',to:'#dccfb2',lift:0,rough:.4,th:4});line(c,ell(0,0,50,50,0,360,60),{color:'#2f8a4c',w:3.4,a:.8});cut(c,G.tf(G.svg('M-62 4 L-30 -22 L-6 10 L58 -66 L88 -40 L-2 66 Z'),{s:.56,x:-6}),{color:'#54b46a',to:'#23743f',lift:6,rough:.4,th:3})},{lift:16}));ck.from(tr,{s:2.2,a:0,rot:-20},.24,'in').to(tr+.24,{s:.92},.06).to(tr+.3,{s:1},.3,'soft');add(ck);
 S.sfx(tc,'slide',.6).sfx(td,'whoosh',.5).sfx(tq,'pop',.6).sfx(tf,'slide',.8).sfx(tt+.26,'tap',.8).sfx(tr+.22,'thud',.8);
 // ---- second page: the canal weeps, so it is dressed and rebooked
 const RG=S.group({});add(RG);RG.add(pB);RG.from(pull-.02,{x:'+=620'},.8,'soft');const Bt=mkT(XB-106);RG.add(Bt.g);const cB=Bt.lay('#f8e8c6','#dcb87e',{p:cleanP}),wB=Bt.lay('#6fb0ea','#2f6cb0'),dB=Bt.lay('#fdf9ee','#d5cbb6'),tw=at('b9','won')-.16,ds=at('b9','dress')-.12;cB.set(-8,{wipe:1});wB.set(-8,{wipe:1});
 {const g=wB.get.bind(wB);wB.get=(p,t)=>p==='a'?.72+.12*sin(t*3):g(p,t)}
 dB.to(ds,{wipe:1},.42,'io');const sB=plug('#e9dfe6','#b7a7b8');sB.from(ds+.36,{y:'-=150',a:0},.24,'in');Bt.g.add(sB);
 const pB1=pp(XB+194,true),inB=t=>1-E.io(clamp((t-tw)/.55));drive(pB1,{x:t=>lerp(XB+194,XB-105,inB(t)),y:t=>y0+626-10*inB(t)-150*sin(Math.PI*clamp((t-tw)/.55))*.9,rot:t=>7*sin(Math.PI*clamp((t-tw)/.55))});RG.add(pB1);
 // a drop gathers and falls from the wet tip
 const drop=free(S,[-18,-34,18,20],c=>{cut(c,G.svg('M0 -30 C4 -16 14 -6 14 4 C14 12 8 17 0 17 C-8 17 -14 12 -14 4 C-14 -6 -4 -16 0 -30 Z'),{color:'#8cc4f4',to:'#2f6cb0',lift:0,rough:.1,rim:1.4});dot(c,-5,3,3.4,'#ffffff',.9)},{lift:7});const dT=tw+1.65+Math.ceil((tb+.7-tw-1.65)/1.7)*1.7,dU=t=>t>=dT?.95:((t-tw-.7)%1.7+1.7)%1.7;drive(drop,{x:()=>XB+194,y:t=>{const u=dU(t);return y0+636+(u<1?4*u:4+260*(u-1)*(u-1)*2)},s:t=>{const u=dU(t);return 1.45*(u<1?.2+.8*E.out(u):1)},a:t=>{const u=dU(t);return u>1.34?0:1}});drop.show(tw+.7);RG.add(drop);
 const lb=S.tag('Ca(OH)₂',{x:XB+62,y:y0+616,size:40,color:'enamel',ink:'navy',lift:14,thick:3});lb.from(ds+.3,{s:.3,a:0},.36,'back');add(lb);
 S.sfx(tw,'whoosh',.5).sfx(tw+.75,'drop',.7).sfx(ds,'slide',.8).sfx(tb+.22,'thud',.9);
 const v2=S.tag('Visit 2',{x:XB+62,y:y0+530,size:46,color:'gold',ink:'night',lift:16,thick:4});v2.from(tb,{s:2.2,a:0,rot:-10},.26,'in').to(tb+.26,{s:.93},.06).to(tb+.32,{s:1},.3,'soft');add(v2);
 G9.show(tIn);S.sfx(tIn,'whoosh',.9);
 S.cam.to(t0-.1,{s:1,x:0,y:0},.5)}
S.headline('b9',{sub:'Finish only with no acute symptoms'});
S.coverAt=2.75;
};
