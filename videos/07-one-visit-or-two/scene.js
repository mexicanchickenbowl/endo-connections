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
// a whole small single-rooted tooth, H tall: white enamel crown, smooth cream root, a narrow canal. fill: gutta-percha down the canal, stopping short of the tip, and a small white core
const MT=[[-14,-48],[-5,-50],[5,-50],[14,-48],[20,-40],[21,-30],[17.5,-19],[14.5,-11],[13,3],[9.5,24],[5.2,42],[1.6,50],[-2,50],[-5.6,42],[-10,24],[-13,3],[-14.5,-11],[-17.5,-19],[-21,-30],[-20,-40]],MTc=[[-14,-48],[-5,-50],[5,-50],[14,-48],[20,-40],[21,-30],[17.5,-19],[14.5,-11.5],[7,-16],[-7,-16],[-14.5,-11.5],[-17.5,-19],[-21,-30],[-20,-40]],
 MTg=[[-2.6,-21],[2.6,-21],[2.7,0],[1.9,24],[.6,42.5],[-1.2,42.5],[-2.2,24],[-2.8,0]],MTk=[[-5,-39],[5,-39],[5.6,-27],[3,-19.5],[-3,-19.5],[-5.6,-27]];
const mtS=(q,x,y,H,sm=1)=>G.tf(sm?G.smooth(q):[q],{x,y,s:H/100});
const miniFill=(c,x,y,H)=>{cut(c,mtS(MTg,x,y,H),{color:'#ff9d3c',to:'#d9661a',lift:0,rough:0,rim:.5,th:0});cut(c,mtS(MTk,x,y,H),{color:'#ffffff',to:'#dfe6ee',lift:0,rough:0,rim:.6,th:.6})};
const miniTooth=(c,x,y,H,fill)=>{cut(c,G.offset(mtS(MT,x,y,H),H*.012),{color:'#b06a5c',lift:2.6,rough:0,rim:0,th:1.2});cut(c,mtS(MT,x,y,H),{color:'#f8ecc8',to:'#dcc089',lift:0,rough:.15,rim:.8,th:0});cut(c,mtS(MTc,x,y,H),{color:'#ffffff',to:'#e3e6ea',lift:1.6,rough:.1,rim:1});
 line(c,[[x-11*H/100,y-41*H/100],[x-13*H/100,y-29*H/100]],{color:'#ffffff',w:H*.028,a:.9});
 if(fill)miniFill(c,x,y,H);else{cut(c,mtS(MTg,x,y,H),{color:'#3a1c14',lift:0,rough:0,rim:0,th:0});cut(c,mtS(MTk,x,y,H),{color:'#3a1c14',lift:0,rough:0,rim:0,th:0})}};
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
// a whole lower molar crown, two cusps and marginal ridges, with a conservative access through the central fossa into the chamber
D.openMolar=D.lowerMolar.replace('C-186 -262 -166 -300 -128 -306 C-98 -310 -78 -288 -54 -270 C-34 -290 -14 -300 12 -300 C40 -298 54 -280 74 -264 C94 -286 116 -298 142 -292 C178 -284 192 -246 188 -206','C-187 -250 -180 -286 -160 -296 C-142 -304 -128 -300 -112 -304 C-92 -308 -72 -296 -52 -276 L-50 -272 L56 -272 L58 -276 C78 -296 98 -308 118 -304 C134 -300 148 -304 164 -294 C184 -284 190 -248 188 -206');
D.openMolarDentin=D.lowerMolarDentin.replace('C-88 -246 -70 -226 -50 -214 C-30 -230 -8 -238 14 -238 C38 -236 54 -220 74 -208 C94 -224 114 -236 132 -230 C154 -222 158 -196 154 -170','C-92 -248 -72 -240 -54 -226 L60 -226 C78 -240 98 -248 118 -244 C146 -238 158 -204 154 -170');
D.openMolarPulp='M-84 -74 C-92 -98 -100 -118 -94 -136 C-90 -148 -78 -150 -70 -140 C-64 -132 -58 -128 -50 -126 L-53 -278 L59 -278 L56 -126 C64 -128 70 -132 76 -140 C84 -150 96 -148 100 -136 C104 -118 92 -96 86 -72 C86 -50 98 -26 109 6 C122 58 133 110 134 164 C133 220 128 264 123 298 C120 304 113 304 110 298 C106 260 102 216 95 166 C89 112 78 62 63 14 C58 -10 50 -28 36 -34 C14 -42 -14 -42 -36 -34 C-50 -28 -58 -10 -63 14 C-79 62 -89 112 -92 166 C-95 220 -98 262 -101 298 C-104 304 -110 304 -113 298 C-119 264 -127 220 -128 164 C-127 110 -118 58 -107 6 C-97 -26 -84 -50 -84 -74Z';
// ================= b1: two necrotic molars under one rubber dam: one filled today, one dressed for a second visit =================
{const t1=at('b2','necrotic')-.21,JX=285,JY=985,JS=.76,gap=510/JS,END=t1;
 const fold=S.paper(G.rect(-120,540,1320,560),{color:'#3f7ed8',to:'#17387c',z:0,rough:0,plies:0,lift:0,shadow:0,paint:c=>{const g=c.createRadialGradient(540,760,60,540,820,760);g.addColorStop(0,'#5f97e6');g.addColorStop(.4,'#2f66bd');g.addColorStop(1,'#10275c');c.fillStyle=g;c.fillRect(-120,540,1320,560);
  for(const X of[285,795]){const r=rng(X);c.save();c.beginPath();c.rect(X<540?-120:540,540,X<540?660:700,560);c.clip();for(let i=0;i<15;i++){const a=(-172+i*11.7+(r()-.5)*4)*Math.PI/180,u=[cos(a),sin(a)],n=[-u[1],u[0]],p=[],q=[],w=16+r()*16;for(let j=0;j<=10;j++){const f=j/10,d=lerp(170,520,f),h=w*Math.pow(f,.7)*.5+1,b=sin(f*2.4+i)*8;p.push([X+u[0]*d+n[0]*(b+h),930+u[1]*d+n[1]*(b+h)]);q.push([X+u[0]*d+n[0]*(b-h),930+u[1]*d+n[1]*(b-h)])}cut(c,[p.concat(q.reverse())],{color:'#4f8ade',to:'#1f4793',lift:5,rough:.2,rim:1,a:.55})}c.restore()}}});fold.o.order=0;
 const STEEL=['#f6f9ff','#c6d2e4','#8c9dba','#51607f','#232e4a'];
 const clamps=[285,795].map(X=>free(S,[-260,-420,260,-150],c=>{wire(c,ell(0,-196,204,134,180,360,40),17,STEEL)},{x:X,y:JY,s:JS,order:1,lift:10,res:1.5}));
 const jaw=K.jaw(S,{x:JX,y:JY,s:JS,gap,pulp:'pdl',seed:4});jaw.o.order=2;jaw.kids=jaw.kids.filter(k=>!jaw.parts.teeth.includes(k));
 const adopt=(n,i)=>{n.parent=jaw;S.nodes=S.nodes.filter(q=>q!==n);jaw.kids.splice(i,0,n);return n},lo=G.svg(D.lowerMolar);
 for(const X of[0,gap])for(const[x,y,r,seed,sx,sy,rot]of[[-116,372,66,5,1.16,.9,-14],[128,374,70,9,.92,1.1,18]]){const l=K.lesion(S,{x:X+x,y,r,seed:seed+(X?6:0),s:1});relesion(l,r,seed+(X?6:0),{n:46,cs:1.45,nv:3,res:1.5});l.set(-9,{sx:sx*(X?.94:1),sy:sy*(X?1.05:1),rot:rot*(X?-.6:1)});adopt(l,jaw.kids.indexOf(jaw.parts.gum))}
 adopt(free(S,[-260,20,gap+260,430],c=>{c.save();c.beginPath();c.rect(-300,30,1400,420);c.clip();for(const X of[0,gap])ligament(c,G.tf(lo,{x:X}),9.4,6);c.restore()},{lift:0,shadow:0,tex:.4,res:1.3}),jaw.kids.indexOf(jaw.parts.gum));
 // the dam: one flat stretched sheet at mid-crown, cut through like the teeth; each tooth passes through its own hole
 const DY=-196,XE=176,segs=[[-440,-XE],[XE,gap-XE],[gap+XE,gap+440]];
 jaw.add(free(S,[-450,DY-30,gap+450,DY+44],c=>{for(const[a,b]of segs){const p=[],q=[];for(let x=a;x<=b;x+=8){const e=Math.min(x-a,b-x),up=(a>-430&&e===x-a||b<gap+430&&e===b-x)?10*Math.exp(-e/14):0;p.push([x,DY-up]);q.unshift([x,DY+32-up*.6])}
   cut(c,[[...p,...q]],{color:'#8dbbf8',to:'#2d5fb4',lift:7,th:4,rough:.15,rim:1.6});line(c,p.map(([x,y])=>[x,y+4]),{color:'#e4f0ff',w:2.6,a:.85});line(c,p.map(([x,y])=>[x,y+27]),{color:'#17387c',w:2.4,a:.45})}},{lift:10,res:1.4}));
 const pulpP=G.svg(D.openMolarPulp),part=(X,col,to,above,o={})=>{const b=above?[-100,-284,100,-52]:[-140,-56,146,306];const f=free(S,b,c=>{c.save();c.beginPath();c.rect(-200,above?-290:-56,400,above?(o.yb??-56)+290:400);c.clip();hole(c,pulpP,{color:lt(col,.1),to,depth:4,rough:.3});cut(c,G.offset(pulpP,-3.5),{color:col,to,lift:3,rough:.4,rim:1.3});if(!above)M.lines(c,[[[-96,0],[-114,150],[-110,290]],[[100,10],[113,150],[114,290]]],{color:'#ffffff',w:5,a:.5,taper:.5});else{M.lines(c,[[[-42,-268],[-40,-140]]],{color:'#ffffff',w:6,a:.6})}c.restore()},{x:X,lift:0,shadow:0,tex:.35,res:1.4,dir:above?'down':'down'});return f};
 for(const X of[0,gap])jaw.add(K.tooth(S,{kind:'openMolar',x:X,y:0,s:1,pulp:'pdl'}));
 for(const X of[0,gap])jaw.add(free(S,[-270,DY-70,270,DY+30],c=>{for(const d of[-1,1]){const J=G.tf(G.svg('M168 -6 C170 -22 180 -34 196 -36 L244 -30 C258 -28 262 -16 252 -8 L204 2 C190 4 174 6 168 -6Z'),{sx:d,y:DY-2});cut(c,J,{color:'#f2f6fd',to:'#7389ad',lift:8,rough:.15,th:3.4,rim:1.6});hole(c,G.ellipse(d*226,DY-19,10,7),{color:'#17387c',depth:4,rough:0});line(c,[[d*182,DY-30],[d*240,DY-26]],{color:'#ffffff',w:2.6,a:.8})}},{x:X,lift:12,res:1.5}));
 const gp=part(0,'#f0953a','#b9581a',false),core=part(0,'#fffdf6','#d8dfe8',true),ca=part(gap,'#fbf8f0','#d5cfc2',false),tmp=part(gap,'#cdb9cf','#8f7b9c',true);
 jaw.add(gp,core,ca,tmp);
 const g0=.12,c0=at('b1','may')-.1,w0=at('b1','need')-.05,m0=at('b1','second')-.05;
 gp.from(g0,{wipe:0},1.05,'io');core.from(c0,{y:'-=190',a:0},.38,'in').to(c0+.38,{sy:.97},.05).to(c0+.43,{sy:1},.2);ca.from(w0,{wipe:0},.5,'io');tmp.from(m0,{y:'-=190',a:0},.3,'in');
 S.sfx(g0,'slide',.7).sfx(c0+.36,'tap',.8).sfx(w0,'slide',.7).sfx(m0+.28,'tap',.8);
 const tg=[['1 visit',285,'#e0a438','night'],['2 visits',795,BLU,'enamel']].map(([s,x,col,ink],i)=>{const q=S.tag(s,{x,y:704,size:48,color:col,ink,order:8,lift:16,thick:4});const a=i?m0-.1:c0+.2;q.to(a,{s:1.13},.12,'out').to(a+.12,{s:1},.35,'soft');return q});
 const gl=[[285,1262,0],[795,1262,1]].map(([x,y,ph])=>pulse(x,y+10,230,'#ff5a34',{a:.45,ph,order:1.5}));
 const sh=shade(540,960,420,860,.62,{order:6});
 S.cam.to(-9,{s:1,x:0,y:0},.01).to(.1,{s:1.03,y:4},2.9,'sine');
 live(null,END,fold,clamps,jaw,tg,gl,sh)}
// ================= b2: ten trials, each split into its two groups; then two root tips that heal alike =================
const AU1='#e0a438',BL2='#2f6cb0'; // gold is one visit, blue is two or more, all the way through
{const t0=at('b2','ten')-.36,part=at('b2','necrotic')+.16,cols=[128,334,540,746,952];
 const deal=i=>t0+i*.078;
 for(let i=0;i<10;i++){const r=rng(i+3),row=i<5?0:1,X=cols[i%5],Y=row?1168:818,rot=(r()-.5)*2;
  const q=free(S,[-118,-184,118,190],c=>{boardN(c,198,340,{});
   num(c,String(i+1),0,-78,88,{color:'#fff3d6',to:'#f0cf80',lift:6,th:3,ls:i===9?-4:0});
   miniTooth(c,-46,32,150,1);miniTooth(c,46,32,150,1);
   cut(c,G.rrect(-85,116,78,40,12),{color:AU1,to:'#b87c1e',lift:4,rough:.2});cut(c,G.rrect(7,116,78,40,12),{color:BL2,to:'#1c4680',lift:4,rough:.2});txt(c,'1',-46,147,34,{color:'#14224a',w:800});txt(c,'2+',46,147,34,{color:'#fffaf0',w:800})},{x:X,y:Y,rot,lift:20,order:40});
  q.from(deal(i),{x:'+=760',y:row?'+=240':'-=90',rot:'+=30'},.5,'soft');q.exit(part+(Math.abs(i%5-2))*.035,{y:row?'+=470':'-=470',rot:(r()-.5)*14},.46,'in');if(i%3===0)S.sfx(deal(i)+.05,'slide',.55)}
 {const w=wallN(39,5);w.from(t0-.15,{x:'+=1260'},.5,'soft');w.exit(part+.12,{y:'+=1000'},.45,'in')}
 // two root tips, edge to edge
 const tIn=part-.06,tOut=B.b3.t0+.42,R=172,sc=.8,Yc=930,w0=at('b2','no')-.06,steps=[[w0,.8],[at('b2','clear')-.04,.62],[at('b2','difference')-.04,.45],[at('b2','healing')-.04,.3]];
 const Lk=t=>{let v=1;for(const[a,q]of steps){if(t<a)break;v=lerp(v,q,E.soft(clamp((t-a)/.42)))}return v},hp=t=>(1-Lk(t))/.7;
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
  nb.hide(-9);relesion(p.lesion,R,seed);drive(p.lesion,{x:()=>cx,y:t=>A[1]+4+(R*.5-4)*Lk(t),s:t=>Lk(t)*(1+.012*sin(t*3)),sx:t=>1-(k?.02:.15)*hp(t),sy:t=>1-(k?.13:0)*hp(t),rot:t=>(k?-16:10)*hp(t)});ends.push([X+sc*(cx),t=>Yc+sc*(A[1]+4+(R*.5-4)*Lk(t)+R*.955*Lk(t))]);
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
 // the count of the review, carried over from the boards for the first moment of the close-up
 {const pl=S.group({x:540,y:1000,order:13});pl.add(boardS(640,250,{r:22,lift:26},c=>{num(c,'10 trials',0,-4,112,{color:'#ffd563',to:'#f0b63c',lift:6,th:3.4});num(c,'924 necrotic teeth',0,78,54,{color:'#ffffff',to:'#dfe8f8',lift:3,th:2,w:700})}));pl.from(part-.1,{s:.4,a:0},.34,'back');pl.exit(at('b2','cochrane')-.12,{y:'+=120',a:0},.3,'in');S.sfx(part,'thud',.7)}
 {const q=S.tag('No clear difference',{x:540,y:1218,size:54,color:'#f4ead0',ink:'navy',order:12,lift:16,thick:4});q.from(at('b2','difference')-.04,{s:1.8,a:0},.24,'in');q.exit(B.b3.t0+.02,{a:0},.2);S.sfx(at('b2','difference')+.18,'thud',.7)}
 for(const[a]of steps)S.sfx(a,'tick',.8);
 S.cam.to(t0,{s:1,x:0,y:0},1,'io').to(part,{s:1.07,y:26},B.b3.t0-part+.3,'sine')}
S.headline('b1',{sub:'Necrotic teeth: what the trials show'});
S.headline('b2',{sub:'924 necrotic teeth, 1+ year'});
// ================= b3: bacteria on the canal wall and down its tubules, sampled with a paper point; the two cultures; the share that healed =================
{const t0=B.b3.t0,tIn=t0-.3,go=at('b3','1997')-.2,tOut=B.b4.t0+.4,bw=at('b3','bacteria')-.12,EY=992;
 const coc=(c,x,y,r,k=0)=>{dot(c,x+r*.2,y+r*.34,r*1.1,'#241048',.5);const cs=[['#c2a2f0','#6d44c0'],['#d2b6f6','#8258cf'],['#ab8ae6','#5b36ac']][k%3];cut(c,G.ellipse(x,y,r),{color:cs[0],to:cs[1],lift:0,rough:0,rim:.8,th:0,tex:0});dot(c,x-r*.32,y-r*.36,r*.25,'#ffffff',.8)};
 const rod=(c,x,y,r,a,k=0)=>{c.save();c.translate(x,y);c.rotate(a);c.save();c.globalAlpha*=.5;c.fillStyle='#241048';c.beginPath();c.roundRect(-r*2.1+r*.2,-r+r*.34,r*4.2,r*2.1,r);c.fill();c.restore();const cs=[['#c2a2f0','#6d44c0'],['#b796ec','#5b36ac']][k%2];cut(c,G.rrect(-r*2.1,-r,r*4.2,r*2,r),{color:cs[0],to:cs[1],lift:0,rough:0,rim:.8,th:0,tex:0});c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.roundRect(-r*1.5,-r*.62,r*1.6,r*.34,r*.2);c.fill();c.restore()};
 // a chain of cocci along a gently bending path
 const chain=(c,x,y,n,r,a,seed,bend=.25)=>{const q=rng(seed);let A=a;for(let i=0;i<n;i++){coc(c,x,y,r*(.9+q()*.2),i+seed);A+=(q()-.5)*bend*2;x+=cos(A)*r*1.86;y+=sin(A)*r*1.86}};
 const w0=wallN(14,7);w0.from(tIn,{y:'+=920'},.5,'soft');S.sfx(tIn,'whoosh',.75);
 const CH=[[60,-14],[212,10],[366,-8],[520,12],[676,-10],[830,8],[984,-12]],chan=([x,d],w)=>G.strip([...Array(10)].map((_,i)=>{const u=i/9;return[x+d*u*2.2+9*sin(u*5+x),EY-8+u*470]}),[w,w*.9]);
 const ROW=[[694,.6,56],[764,.72,-6],[846,.86,64],[936,1,-12]],OP=[];for(const[y,s,off]of ROW)for(let x=off-200;x<1300;x+=154*s)OP.push([x,y,s]);
 const blk=S.group({order:15});blk.from(tIn,{y:'+=920'},.5,'soft');
 blk.add(free(S,[-80,630,1160,1480],c=>{
   // the canal wall, seen at a slant: dentin with open tubules, each in its paler ring
   const top=[[-90,668],...[...Array(13)].map((_,i)=>[-90+i*105,EY+6*sin(i*1.3)]).reverse()];top.splice(1,0,[1170,668]);
   cut(c,[[[-90,668],[1170,668],[1170,EY+4],...[...Array(13)].map((_,i)=>[1170-i*105,EY+5*sin(i*1.3)])]],{color:'#f1deb2',to:'#d6b272',lift:0,rough:.6,rim:1.4,th:0});
   {const g=c.createLinearGradient(0,668,0,EY);g.addColorStop(0,'rgba(60,40,30,.42)');g.addColorStop(.6,'rgba(60,40,30,0)');c.fillStyle=g;c.fillRect(-90,668,1260,EY-660)}
   for(const[x,y,s]of OP){cut(c,G.ellipse(x,y,50*s,22*s),{color:'#fff3d4',to:'#e2c48a',lift:3*s,rough:.2,rim:1.4,th:1.4});hole(c,G.ellipse(x,y+1.5*s,35*s,14.5*s),{color:'#5a321a',to:'#1e0d08',depth:8*s,rough:.1,lip:'rgba(255,240,206,.7)'})}
   // the broken face: cream to ochre dentin, the tubules as channels running down from the surface
   cut(c,[[[-90,EY-2],...[...Array(13)].map((_,i)=>[-90+i*105,EY+5*sin((12-i)*1.3)]),[1170,EY],[1170,1490],[-90,1490]]],{color:'#f6e4b8',to:'#c79852',lift:9,rough:.5,rim:1.8,th:0});
   {const r=rng(8);for(let i=0;i<260;i++){const x=-80+r()*1240,y=EY+12+r()*480;c.fillStyle=r()>.5?'rgba(255,248,224,.16)':'rgba(150,104,52,.12)';c.beginPath();c.ellipse(x,y,22+r()*46,5+r()*7,0,0,7);c.fill()}}
   for(const q of CH){cut(c,chan(q,62),{color:'#fff6dc',to:'#ead29c',lift:0,rough:.3,rim:0,th:0});hole(c,chan(q,36),{color:'#b08046',to:'#6e4420',depth:7,rough:.3,lip:'rgba(255,244,214,.75)'});cut(c,G.ellipse(q[0],EY-6,34,13),{color:'#fff3d4',to:'#e2c48a',lift:0,rough:.2,rim:1.2,th:0});hole(c,G.ellipse(q[0],EY-4,19,8),{color:'#4a2814',to:'#1e0d08',depth:5,rough:.1})}
  },{lift:20,res:1,tex:.5}));
 // biofilm on the wall: a thin slime sheet with chains of cocci and short rods, each far smaller than a tubule mouth
 const films=[[150,812,1],[520,770,2],[905,850,3],[330,930,4],[745,948,5]].map(([X,Y,sd],i)=>{const n=free(S,[-230,-110,230,110],c=>{const r=rng(sd*7);c.save();c.scale(1,.52);
    for(let k=0;k<3;k++)cut(c,G.blob((r()-.5)*120,(r()-.5)*60,150-k*26+r()*40,120-k*22,{seed:sd+k,amp:.16,lobes:7}),{color:'#8e68c8',to:'#5a3a96',lift:k?3:0,rough:.5,rim:1,a:.34,th:0});c.restore();
    for(let k=0;k<7;k++)chain(c,(r()-.5)*330,(r()-.5)*130,4+Math.floor(r()*5),7.5+r()*2,(r()-.5)*1.2,sd*20+k,.5);
    for(let k=0;k<9;k++)rod(c,(r()-.5)*360,(r()-.5)*150,6.4+r()*1.6,(r()-.5)*1.6,k)},{x:X,y:Y,lift:5,res:1.5,tex:.2});
   n.from(tIn+.3+i*.03,{a:0},.3);n.to(bw+i*.03,{s:1.06},.14,'out').to(bw+.14+i*.03,{s:1},.3,'soft');n.sway({x:2.5,y:1.2,period:2.1+i*.3,phase:i*.21});return n});
 blk.add(films);
 // and down into four of the tubules
 [[1,250,3],[3,360,5],[4,170,9],[6,300,12]].forEach(([k,dep,sd],i)=>{const[x,d]=CH[k],n=free(S,[x-60,EY-20,x+80,EY+dep+30],c=>{const r=rng(sd);let y=EY-6;while(y<EY+dep){const u=(y-EY+8)/470,cx=x+d*u*2.2+9*sin(u*5+x),f=1-(y-EY)/(dep*1.25);if(r()<.8*f+.2){if(r()>.3)coc(c,cx+(r()-.5)*13,y,8+r()*1.6,Math.floor(r()*3));else rod(c,cx+(r()-.5)*8,y,6.2,1.57+(r()-.5)*.4,i)}y+=13+r()*5}},{lift:3,res:1.5,tex:.2,dir:'down'});
  n.set(-9,{wipe:.45}).to(t0-.1,{wipe:1},1.5,'sine');blk.add(n)});
 // the paper point: a white paper wall in the foreground, its tip on the biofilm, the film wicking up into it
 const TP=[602,886],pp=S.group({x:TP[0],y:TP[1],order:18}),ppS=(()=>{const a=-.5,u=[cos(a),sin(a)],n=[-u[1],u[0]],L=[],Rr=[];for(let i=0;i<=20;i++){const d=i/20*860,h=30+d*.26;L.push([u[0]*d+n[0]*h,u[1]*d+n[1]*h]);Rr.unshift([u[0]*d-n[0]*h,u[1]*d-n[1]*h])}const cap=[...Array(9)].map((_,i)=>{const q=a+Math.PI/2+Math.PI*(i+1)/10;return[cos(q)*30,sin(q)*30]});return[[...Rr,...L.slice().reverse()].concat([]).length?[...L,...Rr,...cap.reverse()]:[]]})();
 pp.add(free(S,[-60,-520,820,130],c=>{cut(c,ppS,{color:'#fffdf7',to:'#cdd3de',lift:0,rough:.5,rim:1.8,th:5});
   c.save();T.trace(c,ppS);c.clip();const a=-.5;c.rotate(a);const g=c.createLinearGradient(0,-240,0,250);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.45,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(40,58,104,.5)');c.fillStyle=g;c.fillRect(-60,-300,1000,600);
   // the rolled paper's seams, and its soft felted surface
   for(let i=0;i<7;i++){const x0=70+i*128;c.strokeStyle='rgba(120,136,170,.32)';c.lineWidth=5;c.beginPath();c.moveTo(x0,-(30+x0*.26)-10);c.quadraticCurveTo(x0+70,0,x0+36,(30+x0*.26)+40);c.stroke();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=3;c.beginPath();c.moveTo(x0-5,-(30+x0*.26)-10);c.quadraticCurveTo(x0+65,0,x0+31,(30+x0*.26)+40);c.stroke()}
   const r=rng(5);for(let i=0;i<520;i++){const x=r()*900,y=(r()-.5)*2*(30+x*.26);c.fillStyle=r()>.5?'rgba(255,255,255,.4)':'rgba(120,134,168,.16)';c.beginPath();c.ellipse(x,y,5+r()*9,2.4+r()*3,r()*.5-.25,0,7);c.fill()}c.restore()},{lift:30,res:1.1,tex:.5}));
 const wick=free(S,[-60,-170,330,110],c=>{c.save();T.trace(c,ppS);c.clip();const g=c.createRadialGradient(-6,6,10,-6,6,300);g.addColorStop(0,'rgba(120,84,190,.86)');g.addColorStop(.42,'rgba(140,106,206,.6)');g.addColorStop(.8,'rgba(170,140,220,.22)');g.addColorStop(1,'rgba(170,140,220,0)');c.fillStyle=g;c.fillRect(-80,-200,420,330);c.restore();
   chain(c,-8,8,5,8,-.75,31,.4);chain(c,30,14,4,8,-.3,32,.4);chain(c,52,-34,5,7.4,-.6,33,.5);rod(c,96,-24,6.4,-.4,0);rod(c,10,-20,6.4,-1.1,1);chain(c,120,-66,4,7,-.5,34,.5);rod(c,150,-34,6,-.3,1)},{lift:0,shadow:0,res:1.5,tex:.2});
 wick.set(-9,{a:0}).to(bw+.02,{a:1},.7,'io');pp.add(wick);
 pp.from(t0-.12,{x:'+=420',y:'-=300'},.46,'out').to(bw-.2,{x:'-=10',y:'+=16'},.2,'io').to(bw+.62,{x:'+=16',y:'-=26'},.5,'io');pp.sway({rot:.35,period:3.1});
 S.sfx(bw-.1,'tap',.7).sfx(bw+.2,'pop',.6);const sh=shade(500,900,400,880,.62,{order:19});
 live(null,go+.5,w0,blk,pp,sh);live(tIn+.3,go+.5,sh);
 // ---- the two cultures in one rack
 const H=590,W=212,TYc=992,hs=[at('b3','94%')-.1,at('b3','68%')-.1],lab=[at('b3','none')-.08,at('b3','some')-.08],cl=at('b3','before')-.1,dp=at('b3','study')-.1,R3=S.group({order:20});
 R3.from(go,{y:'+=920'},.46,'soft');live(null,tOut,R3);S.sfx(go,'whoosh',.8);
 R3.add(free(S,[-80,560,1160,1500],c=>{const g=c.createRadialGradient(480,900,60,540,960,900);g.addColorStop(0,'#34599f');g.addColorStop(.55,'#1b3266');g.addColorStop(1,'#0b1634');c.fillStyle=g;c.fillRect(-100,540,1300,980);
   for(let i=4;i>=0;i--){const k=i/4;cut(c,G.blob(540,960,360+k*400,250+k*320,{seed:9+i,amp:.05,lobes:7}),{color:mix('#3a61ab','#182c5c',k),to:mix('#24437f','#0f1c41',k),lift:6,rough:1,rim:.9,sh:.4,a:.7})}
   // the rack's back rail with its two rings
   cut(c,G.rrect(-100,770,1280,74,10),{color:'#27457f',to:'#0f1d45',lift:14,rough:.3,rim:1.2,th:4});cut(c,G.rect(-100,770,1280,9),{color:'gold',to:'#a8701c',lift:0,rough:.2,rim:1});
   cut(c,G.rrect(-100,1300,1280,60,8),{color:'#0c1736',to:'#070d22',lift:0,rough:.3})},{lift:30,res:.8}));
 const tO=G.svg(`M${-W/2} ${-H/2} L${W/2} ${-H/2} L${W/2} ${H/2-W/2} C${W/2} ${H/2+W*.16} ${-W/2} ${H/2+W*.16} ${-W/2} ${H/2-W/2}Z`),tI=G.offset(tO,-13),MY=-H/2+178,clipI=(c,f)=>{c.save();T.trace(c,tI);c.clip();f();c.restore()};
 [146,676].forEach((X,k)=>{const g=S.group({x:X,y:TYc});R3.add(g);
  // thick glass, clear amber broth with its meniscus
  g.add(free(S,[-W/2-10,-H/2-10,W/2+10,H/2+20],c=>{cut(c,tO,{color:'#e8f2ff',to:'#86a6d2',lift:0,rough:.1,th:3,rim:1.8,a:.95});hole(c,tI,{color:'#2c4c84',to:'#162a58',depth:8,rough:.1});
    clipI(c,()=>{const q=c.createLinearGradient(-W/2,0,W/2,0);q.addColorStop(0,'#c98a26');q.addColorStop(.16,'#f1bc4e');q.addColorStop(.5,'#f9d77c');q.addColorStop(.86,'#e9ad42');q.addColorStop(1,'#b97a1e');c.fillStyle=q;c.fillRect(-W,MY,2*W,H);
     const v=c.createLinearGradient(0,MY,0,H/2);v.addColorStop(0,'rgba(255,246,200,.5)');v.addColorStop(.12,'rgba(255,246,200,0)');v.addColorStop(1,'rgba(120,60,10,.34)');c.fillStyle=v;c.fillRect(-W,MY,2*W,H);
     // the meniscus climbs the glass at both sides
     c.fillStyle='#fff0b8';c.beginPath();c.moveTo(-W/2,MY-16);c.quadraticCurveTo(-W/2+26,MY+8,0,MY+8);c.quadraticCurveTo(W/2-26,MY+8,W/2,MY-16);c.lineTo(W/2,MY+10);c.quadraticCurveTo(0,MY+30,-W/2,MY+10);c.fill();c.fillStyle='rgba(150,84,16,.4)';c.beginPath();c.ellipse(0,MY+24,W/2-18,6,0,0,7);c.fill()})},{lift:18,res:1.2}));
  const p2=S.group({x:k?10:-8,y:H/2-52});p2.add(free(S,[-22,-420,22,6],c=>{const sh=[[[-3.2,0],[3.2,0],[15,-410],[-15,-410]]];cut(c,sh,{color:'#fffdf6',to:'#d9d4c4',cyl:'x',lift:0,rough:.3,rim:1.2,th:1.6});c.save();T.trace(c,sh);c.clip();c.fillStyle='rgba(214,160,60,.42)';c.fillRect(-30,-250,60,260);c.restore()},{lift:5,res:1.4}));p2.from(dp+k*.12,{y:'-=640',a:0},.42,'in');p2.to(dp+.42+k*.12,{rot:k?5:-5},.3,'soft');g.add(p2);
  if(k){// growth: the broth turns milky from the bottom up; fine sediment, a few small colonies on the glass
   const cloud=free(S,[-W/2,MY-20,W/2,H/2+20],c=>clipI(c,()=>{const q=c.createLinearGradient(0,MY,0,H/2);q.addColorStop(0,'rgba(240,228,190,.8)');q.addColorStop(.6,'rgba(226,210,166,.9)');q.addColorStop(1,'rgba(196,174,128,.98)');c.fillStyle=q;c.beginPath();c.moveTo(-W,MY+12);c.quadraticCurveTo(0,MY+30,W,MY+12);c.lineTo(W,H);c.lineTo(-W,H);c.fill();
     const r=rng(4);for(let i=0;i<70;i++){c.fillStyle=`rgba(255,250,232,${.1+r()*.16})`;c.beginPath();c.ellipse((r()-.5)*W,MY+40+r()*(H-240),20+r()*40,12+r()*22,r()*3,0,7);c.fill()}
     for(let i=0;i<260;i++){const u=Math.pow(r(),2.4);c.fillStyle=`rgba(120,96,60,${.25+r()*.3})`;c.beginPath();c.arc((r()-.5)*(W-30),H/2+6-u*120,1.2+r()*2.2,0,7);c.fill()}
     for(const[x,y,q0]of[[-60,-40,9],[44,60,11],[-30,170,8],[62,-120,7],[20,230,9],[-70,110,7]]){cut(c,G.ellipse(x,y,q0),{color:'#fffaf0',to:'#d8c8a0',lift:2,rough:.2,rim:.8,th:0});dot(c,x-q0*.3,y-q0*.3,q0*.25,'#ffffff',.8)}}),{lift:0,shadow:0,res:1.2,dir:'up'});
   cloud.from(cl,{wipe:0},1.25,'io');g.add(cloud)}
  // light on the glass, the label, the screw cap
  g.add(free(S,[-W/2,-H/2,W/2,H/2+20],c=>{c.save();T.trace(c,tO);c.clip();const q=c.createLinearGradient(-W/2,0,W/2,0);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(.1,'rgba(255,255,255,.06)');q.addColorStop(.8,'rgba(255,255,255,0)');q.addColorStop(.93,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(10,20,50,.3)');c.fillStyle=q;c.fillRect(-W,-H,2*W,2*H);
    c.fillStyle='rgba(255,255,255,.62)';c.beginPath();c.moveTo(-W/2+22,-H/2+70);c.quadraticCurveTo(-W/2+12,0,-W/2+26,H/2-90);c.quadraticCurveTo(-W/2+40,H/2-70,-W/2+40,H/2-110);c.quadraticCurveTo(-W/2+30,0,-W/2+38,-H/2+70);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.roundRect(W/2-34,-H/2+90,7,H-250,4);c.fill();c.restore();
    c.save();c.translate(4,-H/2+116);c.rotate(-.03);cut(c,G.rrect(-74,-36,148,72,6),{color:'#fffaf0',to:'#e4dac2',lift:3,rough:.4,rim:1});txt(c,'canal',0,-4,27,{color:'#2b4d80',w:600});txt(c,'sample',0,24,27,{color:'#2b4d80',w:600});c.restore()},{lift:0,shadow:0,res:1.2}));
  g.add(free(S,[-W/2-22,-H/2-66,W/2+22,-H/2+40],c=>{cut(c,G.rrect(-W/2-12,-H/2-56,W+24,86,14),{color:'#4273c8',to:'#122a62',cyl:'x',lift:0,rough:.1,th:4,rim:1.4});for(let i=0;i<12;i++){const x=-W/2+2+i*19.4;cut(c,G.rrect(x,-H/2-46,9,64,4),{color:'#5b8be0',to:'#0f2356',lift:1.5,rough:0,rim:.8,th:0,a:.8})}cut(c,G.rect(-W/2-12,-H/2+20,W+24,8),{color:'gold',to:'#a8701c',lift:0,rough:.1})},{lift:10}).from(dp+.45+k*.12,{y:'-=160',a:0},.28,'in'));
  // the share that healed, on a bar from 0 to 100
  const nx=W/2+152,v=k?68:94,c1=k?'#fff0cf':'#ffd563',n=S.counter({x:nx,y:-20,size:136,suffix:'%',color:c1,from:0});n.set(-9,{v});n.from(hs[k]-.02,{a:0,s:.6},.25,'back');g.add(n);
  const bx=nx-128,bw2=256;g.add(free(S,[bx-8,100,bx+bw2+8,200],c=>{hole(c,G.rrect(bx,112,bw2,38,19),{color:'#0a1534',to:'#0f1f4a',depth:7,rough:.1});txt(c,'0',bx+4,186,30,{color:'#b9cbec',w:700,al:'left'});txt(c,'100',bx+bw2-2,186,30,{color:'#b9cbec',w:700,al:'right'})},{lift:0,shadow:0}));
  const fill=S.paper(G.rrect(bx,112,bw2*v/100,38,k?8:16),{color:k?'#e9d3a0':'#f2bd45',to:k?'#b99754':'#c98a24',lift:3,thick:1,plies:0,rough:.1,dir:'right'});fill.from(hs[k],{wipe:0},.6,'out');g.add(fill);
  const he=S.text('healed',{x:nx,y:62,size:58,color:'#ffffff'});he.from(hs[k]+.12,{a:0,y:'+=20'},.3,'out');g.add(he);
  const tg=S.tag(k?'Growth':'No growth',{x:nx,y:-176,size:46,color:k?'#e6d9b8':'#f4ead0',ink:'navy',lift:14,thick:4});tg.from(lab[k],{s:.3,a:0},.34,'back');g.add(tg);
  S.sfx(dp+.4+k*.12,'drop',.7).sfx(hs[k],'slide',.8).sfx(lab[k],'pop',.6)});
 // the rack's front rail, close and dark
 R3.add(free(S,[-80,1196,1160,1500],blurred(1.2,c=>{cut(c,G.rrect(-100,1212,1280,300,14),{color:'#1c3466',to:'#070d24',lift:0,rough:.4,rim:1.6,th:6});cut(c,G.rect(-100,1212,1280,11),{color:'gold',to:'#8a5a12',lift:0,rough:.2,rim:1.2});for(const X of[146,676])hole(c,G.ellipse(X,1216,W/2+16,13),{color:'#060b1e',depth:6,rough:.1})}),{lift:26,res:.9}));
 R3.add(shade(540,940,430,900,.5));
 S.cam.to(tIn,{s:1,x:0,y:0},.3).to(bw-.3,{s:1.06,y:10},1.4,'io').to(go,{s:1,x:0,y:0},.4)}
S.headline('b3',{sub:'Teeth fully healed at five years'});
// ================= b4: all 55 teeth of the study in the one-visit group; the two-visit group is the same 55 places, empty =================
{const t0=B.b4.t0,tIn=t0-.35,tOut=B.b5.t0+.3,XS=[276,804],TH4=104;
 const w=wallN(38,11);w.from(tIn,{x:'+=1260'},.5,'soft');live(null,tOut,w);S.sfx(tIn,'whoosh',.8);
 const bd=XS.map((X,k)=>{const g=S.group({x:X,y:985,order:39+k});g.add(boardS(516,694,{lift:26}));g.from(tIn,{x:'+=1260'},.5,'soft');live(null,tOut,g);
  const q=S.tag(k?'2 visits':'1 visit',{x:-128,y:-292,size:48,color:k?BLU:'#e0a438',ink:k?'enamel':'night',lift:12,thick:4});g.add(q);return g}),[pA,pB]=bd;
 const TX=i=>-230+(i%11)*46,TY=i=>-178+Math.floor(i/11)*113,t55=at('b4','that')-.05,dt=.016,bx=[-27,-58,27,60],base=free(S,bx,c=>miniTooth(c,0,0,TH4,0),{lift:7,tex:.3,res:1.6}),teeth=[];
 for(let i=0;i<55;i++){const n=i?same(free(S,bx,()=>{},{lift:7}),base):base;n.set(-9,{x:TX(i),y:TY(i)});if(i>10)n.from(t55+(i-11)*dt,{s:.1,y:'+=46'},.34,'back');teeth.push(n)}pA.add(teeth);
 const fill0=at('b4','every')-.1;for(let r=0;r<5;r++){const f=free(S,[-258,-58,258,60],c=>{for(let k=0;k<11;k++)miniFill(c,TX(k),0,TH4)},{lift:0,shadow:0,tex:.2,res:1.6,dir:'right'});f.set(-9,{y:TY(r*11)});f.from(fill0+r*.12,{wipe:0},.42,'io');pA.add(f);if(r)S.sfx(t55+(r-1)*11*dt,'tick',.7)}
 S.sfx(fill0,'slide',.8);
 const n55=S.counter({x:86,y:-292,size:104,color:'#ffd563',lift:4});drive(n55,{v:t=>clamp(Math.floor((t-t55)/dt)+12,11,55)});const l55=S.text('teeth',{x:196,y:-280,size:40,color:'#ffffff'});n55.set(-9,{x:76});n55.show(t55);l55.show(t55);pA.add(n55,l55);
 // nobody was here: the same 55 places as dashed outlines, on the board from its first frame
 const em=free(S,[-258,-250,258,340],c=>{c.save();c.strokeStyle='#9cc0f4';c.lineWidth=2.4;c.setLineDash([7,5]);c.lineCap='round';for(let i=0;i<55;i++){T.trace(c,mtS(MT,TX(i),TY(i),TH4*.96));c.stroke()}c.restore()},{lift:0,shadow:0,tex:0,res:1.6});pB.add(em);
 const tz=at('b4','never')-.12,z0=S.text('0',{x:102,y:-292,size:104,color:'#ffd563'}),lz=S.text('teeth',{x:192,y:-280,size:40,color:'#ffffff'});z0.from(tz,{s:2.2,a:0},.26,'in');lz.from(tz+.1,{a:0},.25);pB.add(z0,lz);S.sfx(tz+.2,'thud',.9);
 // the empty side is looked at on 'never', and stays empty on 'second'
 const gl=pulse(0,30,330,'#8fc0ff',{a:.5,k:3});gl.set(-9,{a:0}).to(tz,{a:1},.3).to(at('b4','second')+.5,{a:.5},.5);pB.kids.splice(1,0,gl);gl.parent=pB;S.nodes=S.nodes.filter(q=>q!==gl);
 em.to(at('b4','second')-.1,{s:1.03},.14,'out').to(at('b4','second')+.04,{s:1},.3,'soft');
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
 // calcium hydroxide: a creamy column that fills the main canal from wall to wall
 const inL=y=>xL(y)+7+4*sin(y/60),inR=y=>xR(y)-7-4*sin(y/70+1),col=[[...ys.map(y=>[inL(y),y]),...ys.slice().reverse().map(y=>[inR(y),y])]],lx=536,ly=812;
 const paste=S.paper(col,{color:'#fdf9ee',to:'#ddd2bc',lift:20,thick:5,rim:1.4,plies:0,rough:1.2,tex:.35,res:1,dir:'down',paint:c=>{
   for(let k=0;k<15;k++){const y=600+k*62,p=[],q=[];for(let i=0;i<=20;i++){const u=i/20,x=lerp(240,840,u);p.push([x,y+66*sin(u*Math.PI)+10*sin(u*9+k)])}cut(c,[[...p,[880,1560],[200,1560]]],{color:mix('#fffdf6','#e8dfca',(k%3)/2.4),to:'#d8ccb2',lift:6,rough:.8,rim:1.5,sh:.32})}
   const r=rng(9);for(let i=0;i<64;i++){const y=600+r()*860,x=lerp(inL(y)+16,inR(y)-16,r());if(Math.abs(y-ly)<74&&Math.abs(x-lx)<190)continue;const q=5+r()*9,a=r()*2;cut(c,[[...Array(6)].map((_,j)=>[x+cos(a+j*1.047)*q,y+sin(a+j*1.047)*q*.86])],{color:'#ffffff',to:'#d9e2ea',lift:3.4,rough:0,rim:1})}
   num(c,'Ca(OH)',lx-17,ly+30,82,{color:'#2b4d80',to:'#14284c',lift:6,th:4,w:800});num(c,'2',lx+142,ly+48,52,{color:'#2b4d80',to:'#14284c',lift:5,th:3,w:800})}});
 drive(paste,{wipe:t=>clamp((front(t)-G.bbox(col).y)/G.bbox(col).h)});paste.show(f0);g.add(paste);
 const tongue=free(S,[-190,-70,190,70],c=>{cut(c,G.smooth([[-172,-60],[172,-60],[168,-6],[120,30],[62,22],[14,56],[-38,40],[-86,48],[-140,20],[-170,-8]]),{color:'#fffdf6',to:'#d8ccb2',lift:0,rough:.8,rim:1.6,th:4});cut(c,G.smooth([[-150,-60],[150,-60],[140,-26],[80,-4],[10,20],[-60,8],[-130,-16]]),{color:'#ffffff',to:'#ece3d0',lift:5,rough:.6})},{lift:18});
 drive(tongue,{x:t=>{const y=front(t);return(inL(y)+inR(y))/2},y:t=>front(t)-2,sx:t=>{const y=front(t);return(inR(y)-inL(y))/340}});tongue.show(f0);tongue.hide(f1+.02);g.add(tongue);S.sfx(f0,'slide',.9).sfx(f0+.5,'drop',.5);
 // in the side tunnels: the ones at the mouths, next to the paste, shrink away as it passes; the ones deep inside keep moving
 const w1=at('b5','reliably')-.1,w2=at('b5','clear')-.08,w3=at('b5','bacteria')-.08,tAt=y=>{let a=f0,b=f1;for(let i=0;i<22;i++){const m=(a+b)/2;front(m)<y?a=m:b=m}return a};
 TU.forEach((q,i)=>{const p=G.smooth(paths[i],false)[0],big=q[2]>70,us=big?[.2,.4,.6,.82]:[.1,.2+.06*(i%3),.42+.07*(i%2)];us.forEach((u,j)=>{const k=Math.round(u*(p.length-1)),v=p[k],w=p[Math.min(p.length-1,k+3)],an=Math.atan2(w[1]-v[1],w[0]-v[0])*57.3,n=mkBug((i+j)%4),s0=q[2]/(big?96:78)*(j?1:.84),near=!big&&j<2;
   n.set(-9,{x:v[0],y:v[1],rot:an,s:s0});n.sway({x:big?9:6,y:2.5,rot:6,period:1.15+.13*((i*3+j)%7),phase:(i*.37+j*.2)%1});
   if(near){const a=tAt(q[1])+.12+j*.28;n.to(a,{s:s0*1.12},.1,'out').to(a+.1,{s:0,a:0},.5,'in');n.hide(a+.62)}else{const a=w1+(i%4)*.07+j*.05;n.to(a,{s:s0*1.2},.16,'out').to(a+.16,{s:s0},.4,'soft')}g.add(n)})});
 // and one comes back to a tunnel mouth
 {const m=paths[2][0],n=mkBug(0);n.set(-9,{x:m[0]+4,y:m[1],rot:8,s:.5});n.from(w3,{x:'-=70',s:.1},.5,'back');n.sway({x:4,y:3,rot:9,period:1.3});g.add(n);const q=pulse(m[0]+6,m[1],90,'#d9b8ff',{a:.8,k:5});q.set(-9,{a:0}).to(w3+.1,{a:1},.3);g.add(q)}
 S.sfx(w1,'tick',.9).sfx(w3,'pop',.9);
 // light finds them
 for(const[x,y,r,k]of[[930,1030,280,0],[90,1000,210,1],[90,760,190,2],[990,760,180,3]]){const q=pulse(x,y,r,'#b98bff',{a:.62,k:4.4,ph:k,amp:.3});q.set(-9,{a:0}).to(w1+k*.04,{a:1},.3);g.add(q)}
 g.add(shade(540,1000,330,820,.72));
 const edge=free(S,[-160,540,1240,1500],defocus([-160,540,1240,1500],c=>{cut(c,G.smooth([[-170,1200],[-60,1230],[40,1330],[150,1420],[180,1520],[-170,1520]]),{color:'#5a3417',to:'#241208',lift:0,rim:3,rough:1});cut(c,G.smooth([[1250,560],[900,560],[960,640],[1050,690],[1090,800],[1250,860]]),{color:'#4c2b13',to:'#1f0f07',lift:0,rim:3,rough:1})},11,.4),{lift:0,shadow:0,tex:.2,res:.6});edge.set(-9,{z:0});edge.sway({x:6,y:4,period:8});g.add(edge);
 g.o.order=41;g.from(tIn,{y:'+=960'},.5,'soft');live(null,tOut,g);S.sfx(tIn,'whoosh',.9);
 g.to(at('b5','calcium')-.4,{s:1.07,y:'-=34'},3.2,'sine');
 // the eight culture studies, one plate each
 {const tb=at('b5','meta-analysis')-.12,bd=S.group({x:540,y:1214,order:41.5});bd.add(boardS(1000,214,{r:22,lift:26},c=>{num(c,'8',-398,46,170,{color:'#ffd563',to:'#f0b63c',lift:6,th:4});num(c,'studies',-212,-2,62,{color:'#ffffff',to:'#dfe8f8',lift:3,th:2,w:700});num(c,'257 cases',-212,52,40,{color:'#b9cbec',to:'#9fb4dc',lift:2,th:1.2,w:700});
   for(let i=0;i<8;i++){const x=-46+i*70,y=-30,tb=G.svg(`M${x-19} ${y-40} L${x+19} ${y-40} L${x+19} ${y+26} C${x+19} ${y+50} ${x-19} ${y+50} ${x-19} ${y+26}Z`);cut(c,tb,{color:'#e8f2ff',to:'#86a6d2',lift:4,rough:.1,rim:1.4,th:2});c.save();T.trace(c,G.offset(tb,-4));c.clip();c.fillStyle='#22407a';c.fillRect(x-30,y-50,60,110);const q=c.createLinearGradient(x-19,0,x+19,0);q.addColorStop(0,'#d99a32');q.addColorStop(.5,'#f9d77c');q.addColorStop(1,'#c98a26');c.fillStyle=q;c.fillRect(x-30,y-12,60,80);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(x-13,y-34,4,70);c.restore();cut(c,G.rrect(x-23,y-54,46,20,5),{color:'#4273c8',to:'#122a62',cyl:'x',lift:2,rough:.1,rim:1})}}));
  bd.from(tb,{y:'+=330'},.42,'back');live(null,tOut,bd);S.sfx(tb+.2,'thud',.7);
  const q=S.tag('not reliably cleared',{x:200,y:52,size:42,color:'#f4ead0',ink:'navy',lift:12,thick:3});q.from(w1,{s:1.9,a:0},.24,'in');bd.add(q);S.sfx(w1+.2,'thud',.6)}
 S.cam.to(tIn+.1,{s:1.02},.6)}
S.headline('b5',{sub:'8 studies, 257 cases'});
// ---- a patient reclined in the dental chair, in profile: chair back and headrest, bib, operating light. tp: when the cheek swells and the hand goes to it
const a38=38*Math.PI/180,u38=[-sin(a38),-cos(a38)],n38=[cos(a38),-sin(a38)],V=(a,b)=>[a*u38[0]+b*n38[0],a*u38[1]+b*n38[1]],rr=(a,b,w,h,r)=>{const[x,y]=V(a,b);return G.tf(G.rrect(-w/2,-h/2,w,h,r),{x,y,rot:-38})};
// the head in profile, upright and facing right; it is tilted back on to the headrest afterwards
const HP=[[-8,-98],[30,-93],[58,-74],[70,-48],[70,-30],[76,-18],[94,4],[90,12],[76,16],[78,26],[84,33],[78,38],[80,46],[74,52],[78,66],[70,84],[48,94],[20,88],[-4,72],[-30,66],[-62,52],[-86,16],[-90,-24],[-76,-62],[-48,-88]],HH=[[-8,-106],[34,-100],[60,-82],[68,-62],[42,-68],[12,-60],[-6,-38],[-10,-10],[-28,4],[-42,28],[-58,60],[-86,38],[-98,-4],[-96,-42],[-80,-76],[-46,-100]];
const sitter=({sk,hair,cl,bun},tp)=>{
  const f=S.group({});
  // the chair: backrest, headrest on its steel bar, the arm
  f.add(free(S,[-330,-330,330,400],c=>{line(c,[V(190,-176),V(300,-176)],{color:'#93a5c4',w:16});line(c,[V(190,-176),V(300,-176)],{color:'#eef4fc',w:5,a:.8});
    cut(c,rr(-60,-176,290,640,110),{color:'#3f6fc0',to:'#15295a',lift:0,rough:.4,th:6,rim:1.6});cut(c,rr(-60,-160,232,580,90),{color:'#4f80d2',to:'#1f3f85',lift:5,rough:.4,rim:1.4});
    for(const a of[-180,-20,120])line(c,[V(a,-268),V(a+6,-52)],{color:'#12265a',w:4,a:.5});
    cut(c,rr(318,-150,170,124,48),{color:'#5a8bdc',to:'#234688',lift:9,rough:.4,th:5,rim:1.8});line(c,[V(318,-200),V(318,-100)],{color:'#12265a',w:3,a:.35})},{lift:24,res:1}));
  // the patient: shoulders and chest under a paper bib, the neck, the head resting back
  f.add(free(S,[-260,-260,360,400],c=>{cut(c,rr(-40,0,208,470,96),{color:cl[0],to:cl[1],lift:8,rough:.5,rim:1.5,th:4});
    cut(c,[[V(214,-34),V(226,44),V(150,62),V(136,-40)]],{color:sk[1],to:mix(sk[1],'#3a1c14',.3),lift:0,rough:.2,rim:.6,th:0});
    cut(c,[[V(150,96),V(132,112),V(-30,112),V(-52,84),V(-40,40),V(150,36)]],{color:'#f4f8fd',to:'#c3d3ea',lift:5,rough:.4,rim:1.4,th:2});line(c,[V(150,96),V(178,58),V(170,8)],{color:'#b7c4d8',w:5});line(c,[V(150,96),V(178,58),V(170,8)],{color:'#ffffff',w:1.6,a:.8})},{lift:16,res:1.1}));
  const hc=V(262,8),hd=S.group({x:hc[0],y:hc[1],rot:-38});f.add(hd);
  hd.add(free(S,[-140,-116,104,104],c=>{if(bun)cut(c,G.ellipse(-98,-56,36,33),{color:lt(hair,.1),to:hair,lift:4,rough:.5,rim:1.2,th:2});
    cut(c,G.smooth(HP),{color:sk[0],to:sk[1],lift:5,rough:.25,rim:1.4,th:2.4});
    {c.save();T.trace(c,G.smooth(HP));c.clip();const q=c.createRadialGradient(60,-30,10,30,0,150);q.addColorStop(0,'rgba(255,240,214,.4)');q.addColorStop(.5,'rgba(255,240,214,0)');q.addColorStop(1,'rgba(60,20,20,.28)');c.fillStyle=q;c.fillRect(-140,-120,260,240);c.restore()}
    cut(c,G.smooth(HH),{color:lt(hair,.14),to:hair,lift:4,rough:.6,rim:1.3,th:2});
    cut(c,G.ellipse(-22,8,13,20),{color:sk[0],to:sk[1],lift:3,rough:.2,rim:1});line(c,ell(-21,8,6,11,-110,80,12),{color:mix(sk[1],'#3a1c14',.45),w:3,a:.8});
    line(c,ell(48,-30,11,8,20,160,10),{color:'#2a1a16',w:4});line(c,[[62,38],[72,38.5],[81,36]],{color:mix(sk[1],'#5a1c20',.6),w:4})},{lift:14,res:1.4}));
  const brow=free(S,[-18,-6,18,6],c=>line(c,[[-14,1],[0,-2],[14,0]],{color:hair,w:6}),{lift:0,shadow:0,res:1.4});brow.set(-9,{x:50,y:-46});if(tp!=null)brow.to(tp,{rot:22,y:-41,x:52},.22,'out');hd.add(brow);
  // the swollen cheek
  const sw=free(S,[-44,-40,44,40],c=>{cut(c,G.blob(0,0,33,29,{seed:3,amp:.04}),{color:mix(sk[0],'#e2584c',.22),to:mix(sk[1],'#b8423c',.3),lift:3,rough:.2,rim:1.2,th:1});c.fillStyle='rgba(255,236,220,.5)';c.beginPath();c.ellipse(-8,-10,13,8,-.5,0,7);c.fill()},{lift:5,res:1.4});sw.set(-9,{x:56,y:60});if(tp!=null){sw.from(tp,{s:0},.5,'back');sw.sway({s:.03,period:.9});hd.add(sw)}
  const gl=pulse(hc[0]+76,hc[1]+14,120,'#ff4a2e',{a:.6,k:5});if(tp!=null){gl.set(-9,{a:0}).to(tp+.1,{a:1},.3);f.add(gl)}
  // upper arm; the forearm lifts and the hand cups the jaw
  const Sh=V(150,62),El=V(6,100),Ck=[hc[0]+84,hc[1]+50],fa=Math.atan2(Ck[1]-El[1],Ck[0]-El[0])*57.2958,FL=Math.hypot(Ck[0]-El[0],Ck[1]-El[1]);
  f.add(free(S,[-60,-140,300,220],c=>{line(c,[Sh,El],{color:dk(cl[1],.25),w:66});line(c,[Sh,El],{color:cl[0],w:58});line(c,[[Sh[0]-6,Sh[1]-10],[El[0]-8,El[1]-12]],{color:lt(cl[0],.25),w:12,a:.6})},{lift:12,res:1}));
  const arm=free(S,[-40,-46,FL+60,46],c=>{const fo=G.smooth([[-6,-25],[FL*.4,-22],[FL-34,-16],[FL-30,16],[FL*.4,21],[-6,24]]);cut(c,fo,{color:sk[0],to:sk[1],lift:0,rough:.2,rim:1.2,th:2});line(c,[[8,-12],[FL-44,-8]],{color:lt(sk[0],.3),w:7,a:.55});
    cut(c,G.tf(G.rrect(-34,-30,58,60,14),{rot:4}),{color:cl[0],to:cl[1],lift:3,rough:.4,rim:1.2,th:2});
    cut(c,G.smooth([[FL-42,-18],[FL-24,-22],[FL-14,-36],[FL-2,-38],[FL+2,-22],[FL+22,-18],[FL+34,-4],[FL+30,13],[FL+10,22],[FL-16,23],[FL-42,18]]),{color:sk[0],to:sk[1],lift:4,rough:.2,rim:1.3,th:2})},{x:El[0],y:El[1],lift:12,res:1.2});
  arm.set(-9,{rot:52});if(tp!=null)arm.to(tp-.05,{rot:fa},.46,'back');f.add(arm);
  // the operating light, close and dark at the top
  f.add(free(S,[-40,-420,300,-150],blurred(1.6,c=>{line(c,[[300,-420],[214,-330]],{color:'#0c1736',w:34});cut(c,G.tf(G.rrect(-104,-44,208,88,34),{x:170,y:-262,rot:-38}),{color:'#1d3468',to:'#080f28',lift:0,rough:.3,th:6,rim:1.8});cut(c,G.tf(G.rrect(-84,-10,168,26,12),{x:150,y:-236,rot:-38}),{color:'#fff3c2',to:'#f0c659',lift:0,rough:.1,rim:1})}),{lift:30,res:.9}));
  f.add(drive(S.glow({x:hc[0]+30,y:hc[1]-10,r:230,color:'#ffe9a8'}),{a:()=>.34}));
  return f};
// ================= b6: two patients in the chair. One review counts more flare-ups after one visit, the other after two or more =================
{const t0=B.b6.t0,tIn=t0-.3,tOut=B.b7.t0+.3,o0=42;
 const w=wallN(o0,13);w.from(tIn,{x:'+=1260'},.46,'soft');live(null,tOut,w);S.sfx(tIn,'whoosh',.8);
 const P=[{X:275,sk:['#efc39c','#c98f64'],hair:'#5a3a22',cl:['#e9b44a','#b47a1c'],bun:0},{X:805,sk:['#b98056','#8a5632'],hair:'#1d1a24',cl:['#5d93e0','#27509c'],bun:1}],ta=[at('b6','reviews')-.12,at('b6','opposite')-.08],we=at('b6','weak')-.12,fl=at('b6','Flare-ups')-.05;
 P.forEach(({X,sk,hair,cl,bun},k)=>{const g=S.group({x:X,y:0,order:o0+.1+k*.1});g.from(tIn,{x:'+=1260'},.46,'soft');live(null,tOut,g);
  const f=sitter({sk,hair,cl,bun},ta[k]);f.set(-9,{x:k?70:-70,y:1052,sx:k?1:-1});g.add(f);
  const tg=S.tag(k?'2+ visits':'1 visit',{x:k?-70:70,y:672,size:48,color:k?BLU:'#e0a438',ink:k?'enamel':'night',lift:14,thick:4});g.add(tg);
  const b=S.group({x:0,y:1222});b.add(boardS(492,138,{r:18,lift:22},c=>{num(c,'More flare-ups',0,-2,54,{color:'#ffd563',to:'#f0b63c',lift:4,th:2.4});num(c,k?'2026 review':'2017 review',0,46,36,{color:'#ffffff',to:'#dfe8f8',lift:3,th:1.6,w:700})}));b.from(ta[k],{y:'+=300'},.42,'back');g.add(b);
  const e=S.tag(k?'Low certainty':'Very weak evidence',{x:0,y:1122,size:40,color:'#f4ead0',ink:'navy',lift:12,thick:3});e.from(we+k*.14,{s:.3,a:0},.34,'back');g.add(e);
  S.sfx(ta[k],'thud',.8).sfx(we+k*.14,'pop',.6)});
 live(tIn,tOut,shade(540,940,430,880,.55,{order:o0+.3}));
 S.cam.to(tIn,{s:1,x:0,y:0},.5).to(t0+.6,{s:1.03,y:8},3.4,'sine')}
// a periapical film of the lower molar: enamel brightest, dentin grey, thin dark canals, the dark ligament line inside the white lamina dura, a soft-edged radiolucency around the mesial root tip
const FX=704,FY=972,FW=600,FH=700,FS=.9,FOY=-40,FROT=3,LES=[-105*FS-2,326*FS+FOY+9];
const filmN=()=>free(S,[-FW/2-12,-FH/2-12,FW/2+12,FH/2+12],c=>{const o=G.svg(D.lowerMolar),dn=G.svg(D.lowerMolarDentin),pu=G.svg(D.lowerMolarPulp),DX=[-392*FS,0,392*FS],T0=(q,dx=0)=>G.tf(q,{x:dx,y:FOY,s:FS}),fill=(sh,f)=>{T.trace(c,sh);c.fillStyle=f;c.fill()},stroke=(sh,f,w)=>{T.trace(c,sh);c.strokeStyle=f;c.lineWidth=w;c.lineJoin='round';c.stroke()};
 cut(c,G.rrect(-FW/2,-FH/2,FW,FH,26),{color:'#27303f',to:'#06080d',lift:0,rough:.2,rim:1.4,th:4});
 c.save();T.trace(c,G.rrect(-FW/2+9,-FH/2+9,FW-18,FH-18,19));c.clip();c.fillStyle='#06080d';c.fillRect(-400,-400,800,800);
 const CY=FOY+6*FS,bone=[[[-330,CY+4],[-250,CY-8],[-200,CY-12],[-150,CY+10],[150,CY+10],[200,CY-12],[250,CY-8],[330,CY+4],[330,400],[-330,400]]];
 blurred(1.5,q=>{fill(bone,'#4d596e');M.trabecle(q,bone,{seed:9,pitch:38,open:1,strut:.3,mid:'#8592a8',mid2:'#667389',deep:'#262e3d',keep:([x,y])=>y>CY+26});
  const g=q.createLinearGradient(0,CY,0,340);g.addColorStop(0,'rgba(200,212,230,.16)');g.addColorStop(.3,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.3)');q.fillStyle=g;q.fillRect(-340,CY-20,680,420);
  // the crest: a brighter cortical line
  q.strokeStyle='#b4c0d2';q.lineWidth=7;q.lineJoin='round';q.beginPath();bone[0].slice(0,8).forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke();
  // lamina dura (white) and the ligament space (dark) round every root
  q.save();q.beginPath();q.rect(-340,CY-2,680,420);q.clip();for(const dx of DX)stroke(G.offset(T0(o,dx),9),'#c6d0de',4.4);for(const dx of DX)stroke(G.offset(T0(o,dx),3.4),'#0a0d13',6.6);q.restore();
  // the lesion: the ligament line widens into a soft dark oval centred on the root tip; no lamina dura there
  {q.save();q.translate(LES[0],LES[1]);q.scale(1.12,1);const r=q.createRadialGradient(0,0,8,0,0,62);r.addColorStop(0,'rgba(5,7,11,1)');r.addColorStop(.62,'rgba(6,8,13,.97)');r.addColorStop(.84,'rgba(8,11,17,.6)');r.addColorStop(1,'rgba(10,13,20,0)');q.fillStyle=r;q.beginPath();q.arc(0,0,62,0,7);q.fill();q.restore()}
  for(const dx of DX){fill(T0(o,dx),'#98a4b7');q.save();q.beginPath();q.rect(-340,-400,680,400+FOY-50*FS);q.clip();fill(T0(o,dx),'#f6f8fb');q.restore();fill(T0(dn,dx),'#98a4b7');
   q.save();T.trace(q,T0(o,dx));q.clip();const g2=q.createLinearGradient(0,FOY,0,FOY+330*FS);g2.addColorStop(0,'rgba(255,255,255,.1)');g2.addColorStop(1,'rgba(10,14,22,.28)');q.fillStyle=g2;q.fillRect(-340,FOY-60,680,420);q.restore();
   fill(T0(pu,dx),'#3c4555')}})(c);
 {const r=rng(3);for(let i=0;i<2600;i++){c.fillStyle=r()>.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.06)';c.fillRect(-300+r()*600,-350+r()*700,2.2,2.2)}const v=c.createRadialGradient(0,0,200,0,0,470);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');c.fillStyle=v;c.fillRect(-400,-400,800,800)}
 c.restore();dot(c,FW/2-40,-FH/2+40,7,'#3a4558');dot(c,FW/2-41,-FH/2+39,3.2,'#8f9db4',.8)},{x:FX,y:FY,lift:26,res:1.2,tex:.15});
// ================= b7: a lesion on the film and a patient with no symptoms; then the treatment itself, in one visit under the dam =================
{const t0=B.b7.t0,tIn=t0-.3,sw=at('b7','recommends')-.3,o0=43;
 const g=S.group({order:o0});g.from(tIn,{y:'-=960'},.46,'soft');live(null,sw+.5,g);S.sfx(tIn,'whoosh',.8);
 g.add(free(S,[-80,560,1160,1500],c=>{const q=c.createRadialGradient(700,950,80,600,960,900);q.addColorStop(0,'#3a61a8');q.addColorStop(.55,'#1c3468');q.addColorStop(1,'#0b1634');c.fillStyle=q;c.fillRect(-100,540,1300,980);
   for(let i=4;i>=0;i--){const k=i/4;cut(c,G.blob(520,980,360+k*400,240+k*320,{seed:15+i,amp:.05,lobes:7}),{color:mix('#3a61ab','#182c5c',k),to:mix('#24437f','#0f1c41',k),lift:6,rough:1,rim:.9,sh:.4,a:.7})}},{lift:30,res:.7}));
 // the patient, calm, behind the viewer
 const pt=sitter({sk:['#efc39c','#c98f64'],hair:'#5a3a22',cl:['#5d93e0','#27509c'],bun:1},null);pt.set(-9,{x:150,y:1058,sx:-.94,sy:.94});g.add(pt);
 // the viewer: a lit panel with the film clipped on it
 const vw=S.group({x:FX,y:FY,rot:FROT});g.add(vw);
 vw.add(free(S,[-350,-400,350,400],c=>{cut(c,G.rrect(-338,-388,676,776,30),{color:'#27457f',to:'#0c1838',lift:0,rough:.3,th:6,rim:1.6});cut(c,G.rrect(-326,-376,652,752,24),{color:'gold',to:'#a8701c',lift:0,rough:.2,rim:1});
   hole(c,G.rrect(-318,-368,636,736,20),{color:'#f4f9ff',to:'#a8c6ee',depth:6,rough:.1})},{lift:30,res:1}));
 vw.add(drive(S.glow({x:0,y:0,r:520,color:'#bcd8ff'}),{a:t=>.3+.02*sin(t*2)}));
 const sc=filmN();sc.set(-9,{x:0,y:0});vw.add(sc);
 vw.add(free(S,[-70,-392,70,-316],c=>{cut(c,G.rrect(-56,-384,112,58,10),{color:'#f2f6fd',to:'#7389ad',lift:0,rough:.15,th:3,rim:1.6});line(c,[[-40,-370],[40,-370]],{color:'#ffffff',w:3,a:.8})},{lift:8}));
 const a1=at('b7','asymptomatic')-.08,l1=at('b7','lesions')-.08,gd=at('b7','2023')-.1,fr=FROT*Math.PI/180,RXY=[FX+LES[0]*cos(fr)-LES[1]*sin(fr),FY+LES[0]*sin(fr)+LES[1]*cos(fr)];
 const t1=S.tag('No symptoms',{x:214,y:690,size:50,color:'#f4ead0',ink:'navy',lift:14,thick:4});t1.from(a1,{s:.3,a:0},.34,'back');g.add(t1);
 const ring=S.dyn((c,t)=>{const u=E.out(clamp((t-l1)/.4));if(!u)return;c.strokeStyle='#ffd563';c.lineWidth=8;c.lineCap='round';c.shadowColor='rgba(2,6,20,.8)';c.shadowBlur=10;c.beginPath();const r=82*(1.4-.4*u);c.ellipse(RXY[0],RXY[1],r,r,0,-1.57,-1.57+6.284*u);c.stroke()});g.add(ring);
 const pq=S.group({x:208,y:1218});pq.add(boardS(384,170,{r:18,lift:22},c=>{num(c,'ESE',0,-10,82,{color:'#ffd563',to:'#f0b63c',lift:5,th:3});num(c,'2023 guideline',0,52,40,{color:'#ffffff',to:'#dfe8f8',lift:3,th:1.6,w:700})}));pq.from(gd,{y:'+=300'},.42,'back');g.add(pq);
 g.add(shade(620,960,460,900,.5));
 S.sfx(a1,'pop',.6).sfx(l1,'pop',.7).sfx(gd,'thud',.8);S.cam.to(tIn,{s:1,x:0,y:0},.4).to(l1,{s:1.025},2.2,'sine').to(sw,{s:1,x:0},.4)}
{const tIn=at('b7','recommends')-.3,tOut=B.b8.t0+.5,cx=540,cy=930,Q=1.2,o0=43.5;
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
 const ACC=G.tf(G.offset(G.smooth([[-236,-120],[-170,-150],[-40,-134],[110,-112],[172,-60],[176,60],[110,116],[-40,138],[-166,158],[-234,124],[-250,0]]),-2),{s}),GRO=[[[-290,-8],[-190,-22],[-90,6],[-30,-14],[70,4],[160,14],[270,40]],[[-90,6],[-86,-110],[-94,-220]],[[70,4],[146,-100],[168,-190]],[[-30,-14],[-44,100],[-34,200]]].map(q=>G.smooth(q.map(([x,y])=>[x*s,y*s]),false)[0]);
 const seal=free(S,[-190,-120,140,120],c=>{cut(c,ACC,{color:'#fffcf4',to:'#ece2cc',lift:0,rough:.4,rim:1.6,th:0});c.save();T.trace(c,ACC);c.clip();const q=c.createRadialGradient(-60,-30,10,-30,0,190);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(150,120,70,.2)');c.fillStyle=q;c.fillRect(-200,-130,360,260);
   for(const p of GRO){line(c,p.map(([x,y])=>[x+1.4,y+2]),{color:'#ffffff',w:5,a:.8});line(c,p,{color:'#a08458',w:4.4,a:.85})}
   c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-96,-52,26,9,-.3,0,7);c.fill();c.restore();line(c,[...ACC[0],ACC[0][0]],{color:'#b9a57e',w:1.6,a:.7})},{lift:0,shadow:0,res:1.5,tex:.3,dir:'right'});seal.from(sl,{wipe:0},.34,'io');tg.add(seal);S.sfx(sl+.2,'tap',.6);
 const ck=check(cx+392,cy+226,1.25);ck.from(ok-.12,{s:2.2,a:0,rot:-20},.14,'in').to(ok+.02,{s:1.15},.06).to(ok+.08,{s:1.25},.3,'soft');all.add(ck);S.sfx(ok+.2,'thud',.9);
 const one=at('b7','one')-.1,pq=S.group({x:540,y:1262});pq.add(boardS(560,116,{r:18,lift:22},c=>{num(c,'ESE 2023:',-118,20,56,{color:'#ffffff',to:'#dfe8f8',lift:3,th:2});num(c,'1 visit',156,22,68,{color:'#ffd563',to:'#f0b63c',lift:4,th:2.6})}));pq.from(one,{y:'+=220',a:0},.4,'back');all.add(pq);S.sfx(one+.1,'thud',.8);
 all.add(shade(cx,cy,380,880,.5));S.cam.to(one,{s:1.025,y:6},2,'sine')}
S.headline('b7',{sub:'Asymptomatic lesions only'});
// ================= b8: the ten trials again, in their own colours. Seven are marked high risk of bias; then the pooled result itself, to scale =================
{const t0=B.b8.t0,tIn=t0-.1,tOut=B.b9.t0+.3,o0=44,BAD=[0,1,3,4,6,7,9],m0=at('b8','most')-.05,m1=at('b8','risk')+.1,ft=k=>m0+(m1-m0)*k/6,so=at('b8','so')-.12;
 const w=wallN(o0,17);w.from(tIn,{x:'-=1260'},.46,'soft');live(null,tOut,w);S.sfx(tIn,'whoosh',.8);
 const BG=S.group({px:540,py:636,order:o0+.1});BG.from(tIn,{x:'-=1260'},.46,'soft');live(null,tOut,BG);BG.to(so,{s:.77},.45,'io');
 const face=i=>c=>{boardN(c,190,206,{r:18});num(c,String(i+1),0,-50,50,{color:'#fff3d6',to:'#f0cf80',lift:4,th:2,ls:i===9?-2:0});miniTooth(c,-36,8,92,1);miniTooth(c,36,8,92,1);
   cut(c,G.rrect(-70,62,62,30,10),{color:AU1,to:'#b87c1e',lift:3,rough:.2});cut(c,G.rrect(8,62,62,30,10),{color:BL2,to:'#1c4680',lift:3,rough:.2});txt(c,'1',-39,86,25,{color:'#14224a',w:800});txt(c,'2+',39,86,25,{color:'#fffaf0',w:800})};
 for(let i=0;i<10;i++){const q=S.group({x:128+(i%5)*206,y:i<5?750:972});q.add(free(S,[-102,-112,102,122],face(i),{lift:16}));const k=BAD.indexOf(i);
  if(k>=0){const u=ft(k);// the board dims and a cream paper band is pasted across it
   const d=free(S,[-98,-106,98,106],c=>{c.fillStyle='rgba(6,10,28,.5)';c.beginPath();c.roundRect(-95,-103,190,206,18);c.fill()},{lift:0,shadow:0,tex:0});d.from(u,{a:0},.2);q.add(d);
   const b=free(S,[-124,-62,124,62],c=>{c.rotate(-.27);cut(c,G.rrect(-116,-25,232,50,5),{color:'#fffaf0',to:'#e6dcc4',lift:6,rough:.5,rim:1.2,th:1.6});txt(c,'High risk',0,12,35,{color:'#14224a',w:800})},{lift:10,res:1.3});b.set(-9,{y:8});b.from(u,{s:1.7,a:0,rot:-14},.2,'in');q.add(b);S.sfx(u+.16,'tap',.7)}
  BG.add(q)}
 const cn=S.group({x:540,y:1212,order:o0+.3});cn.add(boardS(960,210,{r:22,lift:22}));cn.from(m0-.2,{y:'+=420'},.4,'soft');live(null,tOut,cn);
 const nm=S.group({}),n7=S.counter({x:-262,y:0,size:170,color:'#ffd563',lift:6});n7.set(-9,{v:0});BAD.forEach((_,k)=>n7.set(ft(k)+.16,{v:k+1}));nm.from(m0+.05,{a:0,y:'+=40'},.35,'back');for(let k=0;k<7;k++)n7.to(ft(k)+.16,{s:1.12},.05,'out').to(ft(k)+.21,{s:1},.1);
 nm.add(n7,S.text('of 10 trials',{x:70,y:-34,size:64,color:'#ffffff'}),S.text('high risk of bias',{x:98,y:42,size:58,color:'#ffd563'}));cn.add(nm);
 cn.exit(so,{a:0},.3);
 // the pooled result for failure, drawn to scale: a ratio of 1 means no difference
 const PX=v=>(v-1)*720,ch=S.group({x:540,y:1160,order:o0+.4});live(null,tOut,ch);ch.from(so+.1,{y:'+=420'},.42,'soft');S.sfx(so+.1,'slide',.7);
 ch.add(boardS(940,330,{r:22,lift:24},c=>{
   for(const d of[-1,1]){miniTooth(c,d*416,-100,92,1);txt(c,'fewer failures',d*254,-62,30,{color:'#dfe8f8',w:700});const ax=d*128;line(c,[[ax,-124],[ax-d*44,-124]],{color:'#dfe8f8',w:5});line(c,[[ax-d*28,-136],[ax-d*46,-124],[ax-d*28,-112]],{color:'#dfe8f8',w:5})}
   // the axis from 0.5 to 1.5
   line(c,[[PX(.5),40],[PX(1.5),40]],{color:'#9fb4dc',w:4});for(const v of[.5,1,1.5]){line(c,[[PX(v),28],[PX(v),52]],{color:'#9fb4dc',w:4});txt(c,v===1?'1':String(v),PX(v),86,32,{color:'#b9cbec',w:700})}
   hole(c,G.rrect(PX(.5),-8,720,24,12),{color:'#0a1534',to:'#0f1f4a',depth:5,rough:.1});
   line(c,[[0,-58],[0,54]],{color:'#fff3d6',w:5});txt(c,'no difference',0,-70,34,{color:'#fff3d6',w:800})}));
 for(const[d,s0,col,ink]of[[-1,'1 visit',AU1,'night'],[1,'2+ visits',BL2,'enamel']])ch.add(S.tag(s0,{x:d*268,y:-124,size:40,color:col,ink,lift:10,thick:3}));
 const b1=at('b8','one')-.12,bar=S.paper(G.rrect(PX(.61),-8,PX(1.14)-PX(.61),24,12),{color:'#ffd563',to:'#d99a2e',lift:4,thick:1.5,plies:0,rough:.1,dir:'right'});bar.from(b1,{wipe:0},.5,'out');ch.add(bar);S.sfx(b1,'slide',.7);
 const dt=free(S,[-26,-26,26,26],c=>{cut(c,G.ellipse(0,0,20),{color:'#fffaf0',to:'#e6dcc4',lift:0,rough:.1,rim:1.2,th:2});cut(c,G.ellipse(0,0,10),{color:'#14224a',lift:0,rough:0,rim:0,th:0})},{lift:8,res:1.5});dt.set(-9,{x:PX(.83),y:4});dt.from(b1+.34,{s:0},.3,'back');ch.add(dt);
 const vals=[[.61,'0.61'],[.83,'0.83'],[1.14,'1.14']].map(([v,s0])=>{const q=S.text(s0,{x:PX(v)+(v===.61?-6:v>1?12:0),y:-28,size:32,color:'#ffd563'});q.from(b1+.4,{a:0,y:'+=10'},.25);return q});ch.add(vals);
 const pv=at('b8','isn')-.1,vt=S.tag('Wide interval: not proven equal',{x:0,y:128,size:42,color:'#f4ead0',ink:'navy',lift:12,thick:3});vt.from(pv,{s:1.8,a:0},.24,'in');ch.add(vt);S.sfx(pv+.2,'thud',.9);
 S.cam.to(tIn,{s:1,x:0,y:0},.5)}
// ================= b9: the decision at the chair. Dry canal: finish today. Wet canal: dress and rebook =================
{const t0=B.b9.t0,tIn=t0-.12,XA=282,XB=798,YC=970,BW=500,BH=660,ts=.95,TX=-72,TY=-92,o0=44.8,pull=at('b9','if')-.3;
 const G9=S.group({order:o0});G9.from(tIn,{x:'+=1260'},.46,'soft');S.sfx(tIn,'whoosh',.9);const add=(...n)=>{G9.add(...n);return n[0]};
 add(free(S,[-80,560,1160,1500],c=>{const g=c.createRadialGradient(420,940,80,540,960,900);g.addColorStop(0,'#33579c');g.addColorStop(.55,'#1a3166');g.addColorStop(1,'#0b1634');c.fillStyle=g;c.fillRect(-100,540,1300,980);
   for(let i=4;i>=0;i--){const k=i/4;cut(c,G.blob(560,980,360+k*400,240+k*320,{seed:25+i,amp:.05,lobes:7}),{color:mix('#3a61ab','#182c5c',k),to:mix('#24437f','#0f1c41',k),lift:6,rough:1,rim:.9,sh:.4,a:.7})}},{lift:30,res:.7}));
 // the patient at the chair: no acute symptoms
 {const pt=sitter({sk:['#e9bd92','#c0875c'],hair:'#2a2026',cl:['#e9b44a','#b47a1c'],bun:0},null);pt.set(-9,{x:1016,y:1262,s:1.5});add(pt);
  const nt=S.tag('No acute symptoms',{x:806,y:686,size:42,color:'#f4ead0',ink:'navy',lift:12,thick:3});const tq=at('b9','no')-.1;nt.to(tq,{s:1.14},.14,'out').to(tq+.14,{s:1},.36,'soft');add(nt);S.sfx(tq,'pop',.6);
  live(null,pull+.6,pt,nt)}
 // a premolar in its socket, crown cropped by the window: one enamel layer over dentin, cream root, ligament, bone, the lesion round the tip
 const TT={x:TX,y:TY,s:ts},RT=G.tf(G.svg(D.premolar),TT),DN=G.tf(G.svg(D.premolarDentin),TT),PS=G.tf(G.svg(D.premolarPulp),TT),ACC=G.tf(G.smooth([[-34,-262],[0,-238],[34,-262],[30,-170],[26,-96],[-26,-96],[-30,-170]]),TT),WN=G.rrect(-232,-240,464,556,16),ty=v=>TY+v*ts,
  inP=(sh,x,y)=>{let r=false;for(const p of sh)for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[u,v]=p[j];if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)r=!r}return r},AP=[TX-2*ts,ty(344)];
 const scene=q=>{for(let i=4;i>=0;i--){const k=i/4;cut(q,G.ellipse(TX,60,150+k*230,300+k*230,70),{color:mix('#3d66ab','#1a2f60',k),to:mix('#24427c','#101c44',k),lift:i<4?6:0,rough:.8,rim:.8,sh:.35})}
   const cr=ty(34),BB=[[[-260,cr+8],[-200,cr-6],[-150,cr+2],[TX-66,cr+26],[TX,cr+40],[TX+66,cr+26],[10,cr+2],[60,cr-6],[150,cr+4],[260,cr+8],[260,340],[-260,340]]],solid=G.offset(RT,22);
   cut(q,BB,{color:'#ecd3a4',to:'#b98d5c',lift:10,rough:1,rim:1.6,th:3,paint:p=>M.trabecle(p,BB,{seed:7,pitch:40,open:1,strut:.11,mid:'#c08a55',mid2:'#8d5a35',deep:'#5a2222',keep:([x,y])=>y>cr+24&&!inP(solid,x,y)})});
   q.save();q.beginPath();q.rect(-270,cr+10,560,400);q.clip();cut(q,G.offset(RT,16),{color:'#f6e2b8',to:'#c79a62',lift:3,rough:.3,rim:1.2});ligament(q,RT,10,7);
   hole(q,G.blob(AP[0],AP[1]+26,52,46,{seed:4,amp:.06,lobes:6}),{color:'#6a2024',to:'#3a0f14',depth:7,rough:.5});q.save();q.translate(AP[0],AP[1]+26);lesionArt(44,6,{n:30,cs:1.7,nv:2})(q);q.restore();q.restore();
   // gum on the crest, either side of the neck
   for(const d of[-1,1]){const gx=x=>TX+d*x;cut(q,G.smooth([[gx(60),ty(-64)],[gx(88),ty(-54)],[gx(150),ty(-34)],[gx(260),ty(-30)],[gx(260),cr+12],[gx(140),cr+6],[gx(84),cr+30],[gx(66),ty(0)]]),{color:'#e08a92',to:'#a3485a',lift:6,rough:.6,rim:1.5,th:3,paint:p=>{const r=rng(5+d);for(let i=0;i<90;i++){const x=gx(70+r()*190),y=ty(-50)+r()*70;dot(p,x,y,1.2,'#7d2f42',.4);dot(p,x-.8,y-.9,.8,'#ffd9d6',.5)}}})}
   // the tooth: cream root, white enamel above the neck, dentin inside, the necrotic canal and the access
   cut(q,RT,{color:'#f3e2b8',to:'#d6b77c',lift:7,rough:.3,rim:1.4,th:3});q.save();q.beginPath();q.rect(-300,-400,600,400+ty(-58));q.clip();cut(q,RT,{color:'#ffffff',to:'#e2e6ec',lift:0,rough:.2,rim:1.6,th:0});q.restore();
   cut(q,DN,{color:'#f6e3b6',to:'#dcba7a',lift:2,rough:.3,rim:1});
   {q.save();T.trace(q,DN);q.clip();const g=q.createLinearGradient(TX-90,0,TX+90,0);g.addColorStop(0,'rgba(255,250,230,.35)');g.addColorStop(.5,'rgba(255,250,230,0)');g.addColorStop(1,'rgba(120,80,30,.25)');q.fillStyle=g;q.fillRect(-300,-300,600,700);q.restore()}
   hole(q,ACC,{color:'#4a2c1c',to:'#241210',depth:8,rough:.3});hole(q,PS,{color:'#4a2c1c',to:'#20100c',depth:8,rough:.3})};
 const page=(n,band)=>{const g=S.group({});g.add(free(S,[-BW/2-8,-BH/2-8,BW/2+8,BH/2+16],c=>{cut(c,G.rrect(-BW/2,-BH/2,BW,BH,22),{color:'#2b4a86',to:'#101f48',lift:0,rough:.3,rim:1.2,th:4});
    cut(c,[[[-BW/2,-BH/2+22],[-BW/2+22,-BH/2],[BW/2-22,-BH/2],[BW/2,-BH/2+22],[BW/2,-BH/2+76],[-BW/2,-BH/2+76]]],{color:lt(band,.06),to:dk(band,n==='DRY'?.08:.3),lift:4,rough:0});
    num(c,n,0,-BH/2+62,60,{color:n==='DRY'?'#14224a':'#fff6e2',to:n==='DRY'?'#0b1431':'#dfe8f8',lift:4,th:2.2,ls:5});
    hole(c,WN,{color:'#1d3568',to:'#0c1738',depth:16,rough:.5,lip:1,paint:scene});cut(c,G.add(G.rrect(-240,-248,480,572,22),WN),{color:'gold',to:'#a8701c',lift:5,rough:.4,rim:1.5})},{lift:28,res:1.1,tex:.4}));return g};
 // a layer in the canal and access, clipped at the window's top edge
 const CB=[TX-64,-238,TX+64,ty(322)],lay=(g,paint,o={})=>{const q=free(S,CB,paint,{lift:0,shadow:0,tex:.3,res:1.4,dir:o.dir||'down'});g.add(q);return q},both=(c,f)=>{f(ACC);f(PS)};
 const cleanP=c=>both(c,sh=>hole(c,sh,{color:'#c3d1e2',to:'#6c84a8',depth:10,rough:.2,lip:'rgba(255,255,255,.95)'})),fillP=(a,b,hi)=>c=>{both(c,sh=>{hole(c,sh,{color:lt(a,.1),to:b,depth:3,rough:.2});cut(c,G.offset(sh,-3.2),{color:a,to:b,lift:2.4,rough:.3,rim:1.2})});M.lines(c,[[[TX-12,ty(-120)],[TX-11,ty(40)],[TX-6,ty(200)],[TX-2,ty(300)]]],{color:hi,w:5,a:.55,taper:.4})};
 const clipTo=(y0,y1,f)=>c=>{c.save();c.beginPath();c.rect(-300,y0,600,y1-y0);c.clip();f(c);c.restore()},orf=ty(-92);
 const point=(g,wet)=>{const L=430,q=free(S,[-20,-L-6,20,8],c=>{const sh=[[[-3.4,0],[3.4,0],[13,-L],[-13,-L]]];cut(c,sh,{color:'#ffffff',to:'#dcdfe6',cyl:'x',lift:0,rough:.3,rim:1.4,th:1.6});if(wet){c.save();T.trace(c,sh);c.clip();const w=c.createLinearGradient(0,0,0,-190);w.addColorStop(0,'rgba(47,108,176,.95)');w.addColorStop(.7,'rgba(90,160,226,.8)');w.addColorStop(1,'rgba(90,160,226,0)');c.fillStyle=w;c.fillRect(-30,-200,60,210);c.restore()}},{lift:6,res:1.5});q.set(-9,{x:TX-1,y:ty(300)});g.add(q);return q};
 // the window's upper lip hides whatever is pulled out through the crown
 const lipN=(g,n,band)=>g.add(free(S,[-BW/2,-BH/2,BW/2,-240],c=>{cut(c,[[[-BW/2,-BH/2+70],[BW/2,-BH/2+70],[BW/2,-240],[-BW/2,-240]]],{color:'#27457f',to:'#1d3a70',lift:0,rough:.3,rim:0,th:0});cut(c,[[[-BW/2,-BH/2+22],[-BW/2+22,-BH/2],[BW/2-22,-BH/2],[BW/2,-BH/2+22],[BW/2,-BH/2+76],[-BW/2,-BH/2+76]]],{color:lt(band,.06),to:dk(band,n==='DRY'?.08:.3),lift:4,rough:0});num(c,n,0,-BH/2+62,60,{color:n==='DRY'?'#14224a':'#fff6e2',to:n==='DRY'?'#0b1431':'#dfe8f8',lift:4,th:2.2,ls:5});cut(c,G.rect(-240,-248,480,8),{color:'gold',to:'#a8701c',lift:0,rough:.3,rim:1})},{lift:0,shadow:0,tex:.4,res:1.1}));
 // ---- DRY: clean, the point comes out dry, filled and restored today
 const pA=page('DRY','#ffd05c');pA.set(-9,{x:XA,y:YC});add(pA);
 const tc=at('b9','clean')-.12,td=at('b9','dry')-.12,tf=at('b9','finishing')-.14,tt=at('b9','today')+.02,tr=at('b9','reasonable')-.08;
 const cA=lay(pA,cleanP);cA.set(-9,{wipe:0}).to(tc,{wipe:1},.4,'io');
 const pa=point(pA,false);pa.from(tc+.3,{y:'-=560'},.34,'out').to(td,{y:'-=236'},.5,'io').to(tf-.3,{y:'-=520'},.3,'in');pa.hide(tf+.02);
 const gA=lay(pA,clipTo(orf,400,fillP('#f0953a','#b9581a','#ffe2b0')));gA.set(-9,{wipe:0}).to(tf,{wipe:1},.5,'io');
 const kA=lay(pA,clipTo(-300,orf,fillP('#fffdf6','#d5dbe4','#ffffff')));kA.from(tt,{y:'-=120',a:0},.26,'in');
 lipN(pA,'DRY','#ffd05c');
 const dry=S.tag('Dry',{x:TX+150,y:ty(60),size:44,color:'#f4ead0',ink:'navy',lift:12,thick:3});dry.from(td+.3,{s:.3,a:0},.3,'back');dry.exit(tf-.1,{a:0,s:.6},.2);pA.add(dry);
 pA.add(live(td+.3,tf-.1,S.dyn(c=>{c.strokeStyle='#f4ead0';c.lineWidth=3;c.beginPath();c.moveTo(TX+12,ty(60));c.lineTo(TX+96,ty(60));c.stroke()}))[0]);
 const fin=S.tag('Finish today',{x:104,y:150,size:40,color:AU1,ink:'night',lift:14,thick:4});fin.from(tt+.1,{s:1.9,a:0,rot:-8},.24,'in');pA.add(fin);
 const ck=check(150,8,1);ck.from(tr,{s:2.2,a:0,rot:-20},.22,'in').to(tr+.22,{s:.92},.06).to(tr+.28,{s:1},.3,'soft');pA.add(ck);
 S.sfx(tc,'slide',.6).sfx(td,'whoosh',.5).sfx(tf,'slide',.8).sfx(tt+.26,'tap',.8).sfx(tr+.2,'thud',.8);
 // ---- WET: the point comes out wet, so the canal is dressed, closed and rebooked
 const pB=page('WET','#2f6cb0');pB.set(-9,{x:XB,y:YC});add(pB);pB.from(pull,{x:'+=640'},.5,'soft');S.sfx(pull,'slide',.8);
 const tw=at('b9','won')-.16,ds=at('b9','dress')-.12,tb=at('b9','rebook')-.1;
 lay(pB,cleanP);const wB=lay(pB,clipTo(ty(60),400,c=>{c.save();T.trace(c,G.offset(PS,-2));c.clip();const g=c.createLinearGradient(0,ty(60),0,ty(320));g.addColorStop(0,'#8cc4f4');g.addColorStop(1,'#2f6cb0');c.fillStyle=g;c.fillRect(-300,-300,600,800);c.fillStyle='rgba(255,255,255,.8)';c.fillRect(-300,ty(60),600,5);c.restore()}));
 const pb=point(pB,true);pb.to(tw,{y:'-=236'},.5,'io').to(ds-.32,{y:'-=520'},.3,'in');pb.hide(ds);
 const dB=lay(pB,clipTo(orf,400,fillP('#fdf9ee','#d5cbb6','#ffffff')));dB.set(-9,{wipe:0}).to(ds,{wipe:1},.42,'io');
 const sB=lay(pB,clipTo(-300,orf,fillP('#d9c3da','#9a82a8','#f6eaf6')));sB.from(ds+.36,{y:'-=120',a:0},.24,'in');
 lipN(pB,'WET','#2f6cb0');
 const lb=S.tag('Ca(OH)₂',{x:TX+176,y:ty(60),size:40,color:'enamel',ink:'navy',lift:12,thick:3});lb.from(ds+.3,{s:.3,a:0},.34,'back');pB.add(lb);
 pB.add(live(ds+.4,null,S.dyn(c=>{c.strokeStyle='#fffaf0';c.lineWidth=3;c.beginPath();c.moveTo(TX+10,ty(60));c.lineTo(TX+84,ty(60));c.stroke();c.fillStyle='#fffaf0';c.beginPath();c.arc(TX+10,ty(60),6,0,7);c.fill()}))[0]);
 const v2=S.tag('Visit 2',{x:112,y:150,size:44,color:BL2,ink:'enamel',lift:14,thick:4});v2.from(tb,{s:2.2,a:0,rot:-10},.26,'in').to(tb+.26,{s:.93},.06).to(tb+.32,{s:1},.3,'soft');pB.add(v2);
 S.sfx(tw,'whoosh',.5).sfx(ds,'slide',.8).sfx(tb+.22,'thud',.9);
 add(live(tIn,null,shade(540,960,470,900,.45))[0]);
 S.cam.to(tIn,{s:1,x:0,y:0},.3)}
S.headline('b9',{sub:'Finish only with no acute symptoms'});
S.coverAt=2.75;
};
