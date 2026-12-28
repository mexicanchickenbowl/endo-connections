// Antibiotics or not. One abscess under a dial that is half day, half night: day = it can be treated now, night = it has to wait.
// The answer is an enamel medallion that hangs on the dial; it flips, or it refuses to.
const M=require('../kit2/material.js');
module.exports=(S,T)=>{
 const {K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font,createCanvas,trace}=T;
 const B=S.B,at=(b,w,n)=>S.at(b,w,n)-.09,R=Math.PI/180,TAU=Math.PI*2,LO=+(process.env.KIT_LO||1);
 S.world('house');S.opts.frame=false;

 // ================= tools =================
 // many small lit pieces painted into one sprite; its silhouette and its shadow come from what was drawn
 const art=(x,y,w,h,draw,o={})=>{const n=S.paper(G.rect(x,y,w,h),{thick:0,rim:0,rough:0,lift:12,...o});n.bake=()=>{if(n.sp)return n.sp;const res=(o.res||1)*LO,cw=Math.ceil(w*res),ch=Math.ceil(h*res);let f=createCanvas(cw,ch),c=f.getContext('2d');c.scale(res,res);c.translate(-x,-y);c.save();draw(c);c.restore();
   if(o.blur){const g=createCanvas(cw,ch),q=g.getContext('2d');q.filter=`blur(${o.blur*res}px)`;q.drawImage(f,0,0);f=g}
   const sh=[];if(o.shadow!==0){const k=.25/res;for(const b of[5,14,34]){const p=Math.ceil(b*.75),t=createCanvas(Math.ceil(cw*k)+p*2,Math.ceil(ch*k)+p*2),q=t.getContext('2d');q.filter=`blur(${b*.25}px)`;q.drawImage(f,p,p,cw*k,ch*k);q.filter='none';q.globalCompositeOperation='source-in';q.fillStyle='#030920';q.fillRect(0,0,t.width,t.height);sh.push({c:t,p:p*4,w:t.width*4,h:t.height*4})}}
   return n.sp={face:f,sh,x,y,w,h,b:{x,y,w,h}}};return n};
 // one picture = one group with its own place in the pile, so a new picture always covers the old one completely
 const picture=(i,o={})=>{const g=S.group({order:-560+i*50,px:540,py:1000,...o});g.layer=(z=0,q={})=>{const l=S.group({z,px:540,py:1000,...q});g.add(l);return l};return g};
 const lin=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,v])=>g.addColorStop(o,v));return g};
 const rad=(c,x,y,r0,r1,st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);st.forEach(([o,v])=>g.addColorStop(o,v));return g};
 const ring=(x,y,a,b,e=1)=>G.add(G.ellipse(x,y,a,a*e,120),G.ellipse(x,y,b,b*e,120));
 const pol=(x,y,a,r,e=1)=>[x+Math.cos(a)*r,y+Math.sin(a)*r*e];
 const inP=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
 const near=(p,x,y)=>{let d=1e18;for(let i=0;i<p.length;i++){const e=(p[i][0]-x)**2+(p[i][1]-y)**2;if(e<d)d=e}return Math.sqrt(d)};
 const dense=(p,g=6)=>p.flatMap((a,i)=>{const b=p[(i+1)%p.length],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/g));return[...Array(n)].map((_,k)=>[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])});
 const normals=p=>p.map((v,i)=>{const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[1]-a[1])/d,-(b[0]-a[0])/d]});
 const clip=(c,s,f)=>{c.save();trace(c,s);c.clip('evenodd');f(c);c.restore()};
 const throb=(n,t0,t1,k=.05,p=.62)=>{for(let t=t0;t<t1-.1;t+=p){n.to(t,{s:1+k},p*.32,'out');n.to(t+p*.32,{s:1},p*.62,'io')}return n};
 const follow=(n,t,d,pts,o={})=>{const N=o.n||pts.length-1;for(let i=0;i<N;i++){const p=pts[i+1],q=pts[i];n.to(t+d*i/N,{x:p[0],y:p[1],...(o.rot===false?{}:{rot:Math.atan2(p[1]-q[1],p[0]-q[0])/R+(o.off||0)}),...(o.s?{s:lerp(o.s[0],o.s[1],(i+1)/N)}:{})},d/N,'lin')}return n};
 const bez=(a,b,c,d,n=24)=>[...Array(n+1)].map((_,i)=>{const t=i/n,u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]});
 // spongy bone with cells of any size: size(x,y) = width of the cell there, 0 = solid
 const foam=(x0,y0,x1,y1,seed,size,strut,tries=9000)=>{const r=rng(seed),P=[],q0=60,grid=new Map(),key=(x,y)=>Math.floor(x/q0)*4096+Math.floor(y/q0);for(let i=0;i<tries;i++){const x=lerp(x0,x1,r()),y=lerp(y0,y1,r()),q=size(x,y);if(!(q>5))continue;let ok=true;const n=Math.ceil(q/q0)+1;for(let a=-n;a<=n&&ok;a++)for(let b=-n;b<=n&&ok;b++){const L=grid.get((Math.floor(x/q0)+a)*4096+Math.floor(y/q0)+b);if(L)for(const p of L)if((p[0]-x)**2+(p[1]-y)**2<((p[2]+q)*.5)**2){ok=false;break}}if(ok){const p=[x,y,q],k=key(x,y);P.push(p);grid.has(k)?grid.get(k).push(p):grid.set(k,[p])}}
  const half=(p,nx,ny,k)=>{const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=a[0]*nx+a[1]*ny-k,v=b[0]*nx+b[1]*ny-k;if(u<=0)o.push(a);if(u*v<0){const t=u/(u-v);o.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}return o},soft=(p,n)=>{for(;n-->0;)p=p.flatMap((a,i)=>{const b=p[(i+1)%p.length];return[[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]]});return p};
  const out=[];for(const[x,y,q]of P){let g=[...Array(12)].map((_,i)=>{const a=i/12*TAU+x,k=q*(.66+.22*r());return[x+Math.cos(a)*k,y+Math.sin(a)*k]});for(const[a,b,e]of P){const dx=a-x,dy=b-y;if(Math.abs(dx)>q*3||Math.abs(dy)>q*3)continue;const d=Math.hypot(dx,dy);if(!d||d>q*3)continue;const nx=dx/d,ny=dy/d;g=half(g,nx,ny,x*nx+y*ny+d*q/(q+e)-(typeof strut==='function'?strut(x,y):strut)/2);if(g.length<3)break}if(g.length>2)out.push(soft(g,2))}return out};
 // two plates of spongy bone over the marrow: heat(c) may tint the marrow
 const sponge=(c,x0,y0,x1,y1,seed,size,o={})=>{const up=foam(x0,y0,x1,y1,seed,size,o.strut||9,o.tries||9000),lo=foam(x0,y0,x1,y1,seed+7,(x,y)=>size(x,y)*.8,(o.strut||9)*.8,o.tries||9000);
  M.hole(c,up,{color:o.mid||'#c08d4e',to:o.mid2||'#9a6534',depth:o.depth||8,rough:0,lip:'rgba(255,246,218,.6)',tex:.35,paint:q=>{o.heat&&o.heat(q,.5);M.hole(q,lo,{color:o.deep||'#6b3a22',to:o.deep2||'#3c1d12',depth:(o.depth||8)*.8,rough:0,lip:'rgba(255,214,160,.35)',tex:.3,paint:u=>o.heat&&o.heat(u,1)})}})};
 // carved gold star or ray: a light facet and a dark facet for every point
 const facet=(c,x,y,r0,r1,n,o={})=>{const a0=(o.rot??-90)*R;for(let i=0;i<n;i++){const a=a0+i/n*TAU,q=r1*(o.alt&&i%2?o.alt:1),tip=pol(x,y,a,q),l=pol(x,y,a-Math.PI/n,r0),m=pol(x,y,a,o.in??0),k=pol(x,y,a+Math.PI/n,r0),dk=.5+.5*Math.cos(a+2.2);
   M.cut(c,[[m,l,tip,k]],{color:o.c||'#e9b44a',lift:o.lift??3,rim:.6,rough:0,tex:.3});c.save();c.beginPath();c.moveTo(...m);c.lineTo(...l);c.lineTo(...tip);c.closePath();c.fillStyle=`rgba(255,246,206,${.25+.4*dk})`;c.fill();c.beginPath();c.moveTo(...m);c.lineTo(...k);c.lineTo(...tip);c.closePath();c.fillStyle=`rgba(96,48,6,${.42-.22*dk})`;c.fill();c.restore()}};
 const beads=(c,x,y,r,w,n,a='#ffe3a0',b='#c98d28')=>{for(let i=0;i<n;i++){const p=pol(x,y,i/n*TAU,r);M.cut(c,G.tf(G.ellipse(0,0,w*.66,w*.46,14),{x:p[0],y:p[1],rot:i/n*360+52}),{color:i%2?a:b,lift:1.6,rim:.9,rough:0,tex:.2})}};
 const cloud=(c,x,y,s,cols,o={})=>{const P=[[-1.5,.18,.52],[-.8,-.18,.7],[0,-.42,.86],[.86,-.14,.72],[1.52,.2,.5]];for(const[X,Y,r]of(o.back?[...P].reverse():P))cols.forEach((v,i)=>{const q=r*s*(1-i*.24);if(q>4)M.cut(c,[[...Array(33)].map((_,k)=>pol(x+X*s,y+Y*s,Math.PI+k/32*Math.PI,q)).concat([[x+X*s+q,y+s*(o.base||.6)],[x+X*s-q,y+s*(o.base||.6)]])],{color:v,lift:i?2.4:6,rim:.8,rough:.4,tex:.4})})};
 const stars=(c,list)=>{for(const[x,y,q,p=4]of list)facet(c,x,y,q*.24,q,p,{lift:2,c:'#ffe08a'})};
 const wood=(c,x,y,w,h,a,b,seed=1,o={})=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=o.v?lin(c,x,0,x+w,0,[[0,a],[1,b]]):lin(c,0,y,0,y+h,[[0,a],[1,b]]);c.fillRect(x,y,w,h);const N=noise1(seed),n=Math.round((o.v?w:h)/(o.g||9)),L=[],H=[];for(let i=0;i<n;i++){const k=(i+.5)/n,p=[];for(let j=0;j<=24;j++){const u=j/24,q=N(u*2.6+i*.09)*7+N(i*.7+u*.8)*5;p.push(o.v?[x+k*w+q,y+u*h]:[x+u*w,y+k*h+q])}(i%3?L:H).push(p)}M.lines(c,L,{color:'#140a05',w:1.3,a:o.a||.34});M.lines(c,H,{color:'#ffd9a0',w:1,a:.14});c.restore()};

 // ================= the capsule and the answer medallion =================
 const drawCap=(c,l,h,A,Bc)=>{const half=(d,col,k)=>{const s=[(d<0?G.rrect(-l/2,-h/2+k,l*.9,h-2*k,h/2-k)[0]:G.rrect(-l*.42,-h/2+k,l*.92,h-2*k,h/2-k)[0]).map(([x,y])=>[d<0?Math.min(x,l*.03):Math.max(x,-l*.05),y])];
   M.cut(c,s,{color:col,to:mix(col,'ink',.18),lift:d<0?0:5,rough:0,rim:1,tex:.25,paint:q=>{q.fillStyle=lin(q,0,-h/2,0,h/2,[[0,'rgba(255,255,255,.18)'],[.16,'rgba(255,255,255,.55)'],[.3,'rgba(255,255,255,.05)'],[.6,'rgba(10,14,40,.10)'],[.86,'rgba(10,14,40,.44)'],[1,'rgba(255,255,255,.10)']]);q.fillRect(-l,-h,l*2,h*2)}})};
  half(-1,A,h*.035);half(1,Bc,0);for(const x of[-l*.05+h*.10,-l*.05+h*.17])M.lines(c,[[[x,-h*.46],[x+h*.02,0],[x,h*.46]]],{color:'#5a3206',w:h*.025,a:.4});
  c.save();c.globalAlpha=.85;c.fillStyle='#fffdf2';c.beginPath();c.ellipse(-l*.27,-h*.27,l*.13,h*.055,-.02,0,7);c.fill();c.beginPath();c.ellipse(l*.24,-h*.29,l*.15,h*.06,.01,0,7);c.fill();c.restore()};
 const capsule=(l=168,h=70,o={})=>art(-l/2-8,-h/2-8,l+16,h+16,c=>drawCap(c,l,h,o.A||'#3f7fd6',o.B||'#f5bd45'),{lift:9,res:1.5,...o});
 const ENAM={no:['#d23c46','#7c1522'],yes:['#47ad69','#17603c'],tx:['#3f7fd6','#17346f']};
 const medalFace=k=>art(-172,-172,344,344,c=>{M.cut(c,G.ellipse(0,0,150,150,120),{color:'#f0bd55',to:'#8e5a18',lift:7,rough:.3});M.foil(c,-150,-150,300,300,{a:.5,angle:-40});beads(c,0,0,141,14,54);
  M.cut(c,G.ellipse(0,0,133,133,120),{color:'#7b4a12',lift:0,rim:.5,rough:0});M.cut(c,ring(0,0,131,101),{color:ENAM[k][0],to:ENAM[k][1],lift:3,rough:.2,rim:1.3});
  for(let i=0;i<36;i++){const p=pol(0,0,i/36*TAU,116);M.cut(c,G.ellipse(p[0],p[1],i%3?1.8:3.4,i%3?1.8:3.4,12),{color:'#ffe9b4',lift:1,rough:0,rim:.4,tex:0})}
  M.hole(c,G.ellipse(0,0,102,102,120),{color:'#fff6e0',to:'#e8d1a2',depth:9,rough:0,paint:q=>{for(let j=0;j<7;j++){const P=[];for(let i=0;i<=240;i++){const a=i/240*TAU,r=58+j*2+30*Math.sin(a*9+j*.45);P.push(pol(0,0,a,r))}M.lines(q,[P],{color:k==='no'?'#b98a4a':k==='tx'?'#8a94b4':'#8d9a55',w:.9,a:.34})}}})},{lift:16,res:1.4});
 const slash=()=>art(-140,-140,280,280,c=>{const s=G.tf(G.rrect(-118,-19,236,38,8),{rot:45});M.cut(c,s,{color:'#e2525a',to:'#8b1826',lift:9,rough:.4,rim:1.4});M.cut(c,G.tf(G.rrect(-112,-9,224,18,5),{rot:45}),{color:'#ef7274',to:'#b32d39',lift:3,rough:.4})},{lift:6,res:1.4});
 const checkS=()=>art(-130,-120,260,240,c=>{const s=G.tf(G.svg(D.check),{x:2,y:6,s:.72});M.cut(c,G.offset(s,11),{color:'#fff8e6',to:'#ecd9ac',lift:7,rough:.4});M.cut(c,s,{color:'#58c57b',to:'#1d6d45',lift:5,rough:.4,rim:1.4});M.cut(c,G.offset(s,-9),{color:'#7ddb98',to:'#2f8a58',lift:3,rough:.4})},{lift:8,res:1.4});
 // a medallion with .turn(t,face): it flips over like a coin
 const medal=(o={},first='no')=>{const g=S.group(o),c=S.group({}),F={};g.add(c);for(const k of['no','yes']){const f=S.group({});f.face=medalFace(k);f.cap=capsule(150,64,{x:k==='no'?0:-8,y:k==='no'?0:-12,rot:-32});f.mark=k==='no'?slash():checkS();if(k==='yes')f.mark.set(-3,{x:46,y:44});f.add(f.face,f.cap,f.mark);F[k]=f;c.add(f);f.set(-2,{a:k===first?1:0})}
  g.F=F;g.c=c;g.cur=first;g.turn=(t,k,d=.55,sf=.7)=>{const h=d*.4;c.to(t,{flip:89,s:1.08},h,'in');F[g.cur].set(t+h,{a:0});F[k].set(t+h,{a:1});c.set(t+h,{flip:-89});c.to(t+h,{flip:0,s:1},d-h,'back');g.cur=k;if(sf)S.sfx(t,'flip',sf);return g};return g};
 // the cord or chain a medallion hangs from (drawn upwards from 0,0)
 const cord=(len,o={})=>art(-24,-len,48,len+34,c=>{const n=Math.round(len/17);for(let i=0;i<n;i++){const y=-len+i*17+8;if(i%2)M.cut(c,G.add(G.ellipse(0,y,8,12,24),G.ellipse(0,y,3.6,7.4,20)),{color:'#ffd97c',to:'#a86a1c',lift:3,rough:0,rim:.8});else M.cut(c,G.rrect(-2.6,y-11,5.2,22,2.6),{color:'#e2a83e',to:'#8a5212',lift:2,rough:0,rim:.7})}M.cut(c,G.add(G.ellipse(0,8,20,20,40),G.ellipse(0,8,12,12,30)),{color:'#ffdf8c',to:'#a2641a',lift:4,rough:0,rim:1})},{lift:9,py:-len,px:0,...o});

 // ================= the abscess =================
 // a neutrophil with its lobed nucleus, and the bacteria it hunts
 const cell=(c,x,y,r,a=0)=>{M.cut(c,G.blob(x,y,r,r*.95,{seed:Math.round(x+y),amp:.09,lobes:6}),{color:'#fff4cf',to:'#e9b85c',lift:r*.2,rough:.2,rim:1});for(let i=0;i<3;i++){const p=pol(x,y,a+i*1.5,r*.40);M.cut(c,G.ellipse(p[0],p[1],r*.30,r*.25,20),{color:'#8f68c9',to:'#4d3186',lift:r*.08,rough:0,rim:.7});if(i<2){const q=pol(x,y,a+(i+.5)*1.5,r*.34);M.cut(c,G.ellipse(q[0],q[1],r*.13,r*.11,12),{color:'#7a55b4',lift:0,rough:0,rim:0})}}
  if(r>12)for(let i=0;i<7;i++){const p=pol(x,y,i*2.4+a,r*(.62+.14*Math.sin(i*5)));c.fillStyle='rgba(178,98,24,.55)';c.beginPath();c.arc(p[0],p[1],r*.05,0,7);c.fill()}};
 const germ=(c,x,y,l,a,col='#2f8f86')=>{M.cut(c,G.tf(G.rrect(-l/2,-l*.2,l,l*.4,l*.2),{x,y,rot:a/R}),{color:mix(col,'white',.2),to:mix(col,'ink',.3),lift:l*.09,rough:0,rim:.9});M.cut(c,G.tf(G.rrect(-l*.34,-l*.11,l*.5,l*.07,l*.03),{x,y,rot:a/R}),{color:'#eafff8',lift:0,rough:0,rim:0,a:.55,tex:0})};
 // the pit in the bone, cut down step by step from the lit rim to the glowing floor
 const HOTPIT=[['#6e1f1a','#350d0e'],['#b5332f','#6f1519'],['#e0592f','#a8301e'],['#f59a3c','#d4621f']],CALM=[['#8a5a4a','#5a342c'],['#c98a78','#945a4e'],['#e2ae98','#bd8070'],['#f0ccb6','#d8a48e']];
 const pit=(c,x,y,rx,ry,k,seed=5,rag=1,H=HOTPIT)=>{const bl=(g,s=0,amp=1)=>{const p=[];for(let i=0;i<140;i++){const a=i/140*TAU,q=g*(1+rag*amp*(.045*Math.sin(a*3+s*.7+seed)+.03*Math.sin(a*5-s+1)+.022*Math.sin(a*11+s*2)+.014*Math.sin(a*19+seed+s)));p.push([x+Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.88)*rx*q,y+Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.88)*ry*(1-(1-q)*1.1)])}return[p]};
  M.cut(c,bl(1.17),{color:'#fff2d4',to:'#dcb078',lift:5*k,rough:1.1,rim:1.4});M.lines(c,[bl(1.11)[0]],{color:'#9a6a34',w:1.6*k,a:.35});
  M.hole(c,bl(1.05),{color:H[0][0],to:H[0][1],depth:11*k,rough:1.2,lip:'rgba(255,240,205,.8)'});
  M.hole(c,bl(.93,1),{color:H[1][0],to:H[1][1],depth:8*k,rough:1,lip:'rgba(255,170,150,.5)',paint:q=>{const r=rng(seed+3);for(let i=0;i<22;i++){const a=i/22*TAU+r()*.2,p=pol(x,y,a,rx*.95,ry/rx);M.vessels(q,{from:p,dir:Math.atan2(y-p[1],x-p[0])/R+(r()-.5)*60,len:rx*.17,w:3.4*k,color:i%3?'#ff6a55':'#5b6fd0',seed:i+seed,depth:3,curl:1.4,lift:2})}}});
  M.hole(c,bl(.77,2),{color:H[2][0],to:H[2][1],depth:8*k,rough:1,lip:'rgba(255,196,150,.6)',paint:q=>{const L=[];for(let i=0;i<70;i++){const a=i/70*TAU;L.push([pol(x,y,a,rx*.76,ry/rx*.97),pol(x,y,a+.05,rx*.66,ry/rx*.95)])}M.lines(q,L,{color:'#7c1a14',w:1.5*k,a:.4,taper:true})}});
  M.hole(c,bl(.63,3),{color:H[3][0],to:H[3][1],depth:7*k,rough:.9,lip:'rgba(255,222,160,.7)'})};
 const pusArt=(rx,ry,k,seed,n,g,o={})=>art(-rx-16*k,-ry-16*k,2*rx+32*k,2*ry+32*k,c=>{const bl=(q,s=0)=>G.blob(0,0,rx*q,ry*q,{seed:seed+s,amp:o.amp||.075,lobes:o.lobes||7});M.cut(c,bl(1),{color:'#f5a83c',to:'#c9641f',lift:6*k,rough:.8,rim:1.5});M.cut(c,bl(.85,1),{color:'#eec04a',to:'#d98a2a',lift:4*k,rough:.8,rim:1.2});M.cut(c,bl(.68,2),{color:'#e9d466',to:'#d9a636',lift:4*k,rough:.8,rim:1.1});M.cut(c,bl(.44,5),{color:'#f0e58c',to:'#e2bd4c',lift:3*k,rough:.8,rim:1});
   const r=rng(seed+11),P=[];for(let i=0;i<900&&P.length<n;i++){const a=r()*TAU,d=Math.sqrt(r())*.86,q=g*(.72+r()*.5),X=Math.cos(a)*d*rx,Y=Math.sin(a)*d*ry;if(P.some(p=>Math.hypot(p[0]-X,p[1]-Y)<(p[2]+q)*1.06))continue;P.push([X,Y,q,r()*6])}if(!o.bare)P.forEach((p,i)=>o.plain?M.cut(c,G.ellipse(p[0],p[1],p[2],p[2]*.92,18),{color:i%3?'#fff3c4':'#ffb04a',to:i%3?'#f2b850':'#d9682a',lift:p[2]*.35,rough:0,rim:.8,tex:.2}):i%5===4?germ(c,p[0],p[1],p[2]*1.5,p[3]):cell(c,...p));
   for(let i=0;i<n*3;i++){const a=r()*TAU,d=Math.sqrt(r())*.9;c.fillStyle=r()>.5?'rgba(255,255,240,.8)':'rgba(186,92,20,.45)';c.beginPath();c.arc(Math.cos(a)*d*rx,Math.sin(a)*d*ry,k*(1+r()*2.2),0,7);c.fill()}
   c.save();c.globalAlpha=.75;c.lineCap='round';c.strokeStyle='#fffbe6';c.lineWidth=5*k;c.beginPath();c.ellipse(0,0,rx*.9,ry*.86,0,Math.PI*1.12,Math.PI*1.36);c.stroke();c.lineWidth=3*k;c.beginPath();c.ellipse(0,0,rx*.9,ry*.86,0,Math.PI*1.40,Math.PI*1.45);c.stroke();c.restore()},{lift:7,...o});
 const cellArt=(r,seed,o={})=>art(-r*1.3,-r*1.3,r*2.6,r*2.6,c=>seed%5===4?germ(c,0,0,r*1.7,seed):cell(c,0,0,r,seed*1.3),{lift:6,res:1.3,...o});
 const softGlow=(x,y,r,color,a,o={})=>S.glow({x,y,r,color,a,...o});
 // a sheet that is shown only inside a growing circle (heat that spreads, bone that heals)
 const loose=n=>{S.nodes.splice(S.nodes.indexOf(n),1);return n};
 const iris=(n,x,y,rf,o={})=>{loose(n);return S.dyn((c,t)=>{const r=rf(t);if(r<2)return;const sp=n.bake();c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.save();c.clip();c.drawImage(sp.face,sp.x,sp.y,sp.w,sp.h);c.restore();const w=o.w?o.w(t):0;if(w>0){c.lineWidth=w;c.strokeStyle=o.color||'rgba(255,226,150,.9)';c.stroke()}c.restore()})};
 // folded tissue: a labyrinth grown from noise, traced to closed outlines (brain folds). keep(x,y) = 1 inside, 0 outside
 const folds=(x0,y0,x1,y1,g,wave,seed,keep,n=26,bias=.16)=>{const W=Math.ceil((x1-x0)/g)+1,H=Math.ceil((y1-y0)/g)+1,r=rng(seed);let f=new Float32Array(W*H);const K0=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){K0[j*W+i]=keep(x0+i*g,y0+j*g);f[j*W+i]=r()*2-1}
  const blur=(a,sg)=>{const R=Math.ceil(sg*2.4),w=[];let q=0;for(let k=-R;k<=R;k++){const v=Math.exp(-k*k/(2*sg*sg));w.push(v);q+=v}const run=(u,dx,dy)=>{const o=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){let v=0;for(let k=-R;k<=R;k++){const X=Math.min(W-1,Math.max(0,i+k*dx)),Y=Math.min(H-1,Math.max(0,j+k*dy));v+=u[Y*W+X]*w[k+R]}o[j*W+i]=v/q}return o};return run(run(a,1,0),0,1)};
  const s1=wave/g*.20,s2=s1*1.9;for(let k=0;k<n;k++){const a=blur(f,s1),b=blur(f,s2);for(let i=0;i<f.length;i++)f[i]=K0[i]?Math.tanh((a[i]-b[i])*9+bias):-1}f=blur(f,wave/g*.17);for(let i=0;i<f.length;i++)f[i]=Math.min(f[i]*1.5,K0[i]*2-1);
  return th=>{const at_=(i,j)=>i<0||j<0||i>=W||j>=H?-1:f[j*W+i],nx=new Map(),P=(x,y)=>[x0+x*g,y0+y*g],id=(i,j,v)=>((j+1)*(W+3)+i+1)*2+v;const seg=(a,b)=>nx.set(a[2],[a,b]);
   for(let j=-1;j<H;j++)for(let i=-1;i<W;i++){const a=at_(i,j)-th,b=at_(i+1,j)-th,c=at_(i+1,j+1)-th,d=at_(i,j+1)-th,m=(a>0?1:0)|(b>0?2:0)|(c>0?4:0)|(d>0?8:0);if(!m||m===15)continue;const T_=[i+a/(a-b),j,id(i,j,0)],R_=[i+1,j+b/(b-c),id(i+1,j,1)],B_=[i+d/(d-c),j+1,id(i,j+1,0)],L_=[i,j+a/(a-d),id(i,j,1)];const E={1:[[L_,T_]],2:[[T_,R_]],3:[[L_,R_]],4:[[R_,B_]],5:[[L_,T_],[R_,B_]],6:[[T_,B_]],7:[[L_,B_]],8:[[B_,L_]],9:[[B_,T_]],10:[[T_,R_],[B_,L_]],11:[[B_,R_]],12:[[R_,L_]],13:[[R_,T_]],14:[[T_,L_]]}[m];for(const e of E)seg(...e)}
   const out=[];while(nx.size){let[k,[a,b]]=nx.entries().next().value;const ring_=[];while(true){nx.delete(k);ring_.push(P(a[0],a[1]));k=b[2];const q=nx.get(k);if(!q)break;[a,b]=q}if(ring_.length>9)out.push(ring_.map((v,i)=>{const A=ring_[(i+ring_.length-1)%ring_.length],C=ring_[(i+1)%ring_.length];return[(A[0]+v[0]*2+C[0])/4,(A[1]+v[1]*2+C[1])/4]}))}return out}};
 // decay: stained rim, brown affected dentin, ragged infected dentin, the open void; k = size of the detail in px
 const decay=(c,path,k,outline,o={})=>{const P0=dense(path,5*k),ragg=(d,am,sd,fq=1)=>{const p=dense(d?G.offset([dense(path,9*k)],d*k)[0]:P0,5*k),nn=normals(p),N1=noise1(sd),N2=noise1(sd+5);return[p.map(([x,y],i)=>{const q=am*k*(N1(i*.11*fq)*1.1+N2(i*.41*fq)*.6);return[x+nn[i][0]*q,y+nn[i][1]*q]})]},b=G.bbox([P0]),t=o.tip;
  clip(c,[outline],u=>{M.cut(u,ragg(22,5,3),{color:'#e2bd7e',to:'#b98849',lift:2*k,rough:.4*k,rim:.9,a:.9});M.cut(u,ragg(11,6,8),{color:'#c08a48',to:'#8a5526',lift:3*k,rough:.5*k,rim:1});
   M.hole(u,ragg(0,8,14),{color:'#8a5226',to:'#4f2a12',depth:12*k,rough:.8*k,lip:'rgba(255,232,190,.75)',paint:q=>{const r=rng(8);for(let i=0;i<220;i++){q.fillStyle=r()>.45?'rgba(24,10,4,.5)':'rgba(214,150,82,.5)';q.beginPath();q.ellipse(b.x+r()*b.w,b.y+r()*b.h,(1.4+r()*4.4)*k,(1.2+r()*3.2)*k,r()*3,0,7);q.fill()}}});
   M.hole(u,ragg(-13,8,21,1.4),{color:'#5a3015',to:'#2a1206',depth:11*k,rough:k,lip:'rgba(232,166,98,.6)',paint:q=>{const r=rng(9);for(let i=0;i<40;i++){const z=(4+r()*9)*k;M.cut(q,G.blob(b.x+r()*b.w,b.y+r()*b.h,z,z*.8,{seed:i,amp:.2,lobes:5}),{color:i%3?'#7a4a22':'#a0692f',to:'#3c1d0a',lift:3*k,rough:.5*k,rim:.8})}}});
   M.hole(u,ragg(-31,6,27,1.2),{color:'#241006',to:'#0b0402',depth:13*k,rough:.8*k,lip:'rgba(196,124,66,.5)'})})};
 // the same lesion on every picture of the premolar: broken wall, wide front under the enamel, a cone to the pulp horn
 const cariesArt=(x,y,s,o={})=>{const L=(a,b)=>`${((a/4-130)/.92).toFixed(1)} ${((b/4-317)/.92).toFixed(1)}`,d=`M${L(1010,318)}C${L(960,352)} ${L(930,380)} ${L(900,366)}C${L(868,356)} ${L(842,366)} ${L(818,388)}C${L(786,400)} ${L(754,416)} ${L(744,452)}C${L(738,490)} ${L(736,524)} ${L(716,560)}C${L(702,590)} ${L(684,618)} ${L(664,652)}C${L(700,656)} ${L(728,650)} ${L(752,666)}C${L(776,690)} ${L(800,718)} ${L(828,710)}C${L(852,698)} ${L(852,662)} ${L(872,638)}C${L(894,614)} ${L(940,604)} ${L(1010,590)}Z`,P=G.tf(G.svg(d),{x,y,s})[0],OUT=dense(G.tf(G.svg(D.premolar),{x,y,s})[0],3);return art(x+10*s,y-290*s,130*s,200*s,c=>decay(c,P,.42*s/.92,OUT),{shadow:0,res:2,...o})};
 const ease=u=>u*u*(3-2*u),ramp=(t,a,d)=>ease(clamp((t-a)/d));

 // ================= picture 1: one abscess, a dial that is half day and half night =================
 const CX=540,CY=902,SX=320,SY=-120,TX=540,TY=917,TS=.92;
 const dial=mirror=>art(-520,-520,1040,800,c=>{const X=d=>mirror?-d:d;
  M.cut(c,G.ellipse(0,0,506,506,200),{color:'#e8b34e',to:'#7c4b14',lift:0,rough:.3});M.foil(c,-506,-506,1012,1012,{a:.45,angle:-35});
  M.cut(c,G.ellipse(0,0,484,484,200),{color:'#3a2410',lift:0,rim:.6,rough:0});
  c.save();c.beginPath();c.arc(0,0,481,0,TAU);c.clip();
  c.save();c.beginPath();c.rect(mirror?0:-540,-540,540,1080);c.clip();const sx=X(-SX);c.fillStyle=rad(c,sx,SY,60,620,[[0,'#ffd980'],[.3,'#f5b04b'],[.62,'#de7f3b'],[1,'#9c4530']]);c.fillRect(-540,-540,1080,1080);
  for(let i=0;i<26;i++){const a=i/26*TAU+.05,h=TAU/26*.27;M.cut(c,[[pol(sx,SY,a-h*.5,150),pol(sx,SY,a-h,800),pol(sx,SY,a+h,800),pol(sx,SY,a+h*.5,150)]],{color:i%2?'#ffcf72':'#f7a94a',to:i%2?'#ef9a45':'#cf6a34',lift:5,sh:.35,rough:.5,rim:.8,a:.86})}
  for(const[r,v]of[[232,'#f6a13f'],[210,'#ffc55f']])M.cut(c,G.ellipse(sx,SY,r,r,120),{color:v,to:mix(v,'rust',.2),lift:7,rough:.6});
  cloud(c,X(-150),66,64,['#ffdca2','#f9c074','#eda352'],{back:1});cloud(c,X(-300),128,86,['#ffe7bd','#ffd495','#f7b569']);cloud(c,X(-452),196,88,['#fff0d2','#ffdca6','#f8c07a']);c.restore();
  c.save();c.beginPath();c.rect(mirror?-540:0,-540,540,1080);c.clip();const nx=X(SX);c.fillStyle=rad(c,nx,SY,60,640,[[0,'#4f86d2'],[.28,'#2f5aa8'],[.62,'#1a3170'],[1,'#0c1638']]);c.fillRect(-540,-540,1080,1080);
  [390,340,292,248,212].forEach((r,i)=>M.cut(c,G.blob(nx,SY,r,r,{seed:i+3,amp:.018,lobes:7}),{color:['#1d3a7e','#24468f','#2c55a4','#376ab8','#4c84cf'][i],to:['#142a5f','#1a3573','#224387','#2c569b','#3b70b6'][i],lift:7,rough:.8}));
  const r=rng(11),st=[];for(let i=0;i<60;i++){const x=X(22+r()*450),y=-300+r()*400;if(Math.hypot(x-nx,y-SY)<200||Math.hypot(x,y)>466||st.some(q=>Math.hypot(q[0]-x,q[1]-y)<46))continue;st.push([x,y,6+r()*r()*20])}stars(c,st);
  cloud(c,X(150),70,64,['#4c80cc','#3666b0','#284f94'],{back:1});cloud(c,X(300),130,86,['#5e93dc','#4377c4','#2f5ba6']);cloud(c,X(452),198,88,['#7aaaea','#5489d4','#3a6ab6']);c.restore();
  c.restore();M.cut(c,G.rect(-3.5,-500,7,900),{color:'#ffdf8c',to:'#a2641a',lift:3,rough:.2});
  for(let i=0;i<96;i++){const a=i/96*TAU,b=i%4===0;M.lines(c,[[pol(0,0,a,487),pol(0,0,a,b?503:496)]],{color:'#4a2a08',w:b?4:1.8,a:.8,emboss:true})}
  // the sun carries one answer, the moon the other
  facet(c,X(-SX),SY,146,206,24,{alt:.86,lift:6,in:120,c:'#f2b63f'});
  M.cut(c,G.add(G.ellipse(X(SX),SY,178,178,120),G.ellipse(X(SX)+X(20),SY-18,152,152,120)),{color:'#f4f8ff',to:'#93b3e2',lift:8,rough:.5,paint:q=>{const r=rng(5);for(let i=0;i<24;i++){const a=(mirror?-20:95)+r()*110,p=pol(X(SX),SY,a*R,158+r()*16),k=2+r()*6;M.hole(q,G.ellipse(p[0],p[1],k,k*.9,16),{color:'#a9c2e8',depth:2,rough:0})}}});
 },{lift:20,shadow:0});

 // the jaw, cut through and rounded like the top of a small planet
 const drop=(x,r=640)=>{const d=Math.min(Math.abs(x-540),r*.985);return r-Math.sqrt(r*r-d*d)};
 const ROOT=dense(G.tf(G.svg(D.premolar),{x:TX,y:TY,s:TS})[0],5),AX=542,AY=1262,ARX=158,ARY=98;
 const gumY=x=>876+drop(x)-15*Math.exp(-(((Math.abs(x-540)-86)/28)**2)),crestY=x=>942+drop(x)*1.02;
 const XS=[...Array(66)].map((_,i)=>-110+i*20);
 const under=(f,y1=1660)=>[[...XS.map(x=>[x,f(x)]),[1190,y1],[-110,y1]]],band=(f,g)=>[[...XS.map(x=>[x,f(x)]),...[...XS].reverse().map(x=>[x,g(x)])]];
 const jawArt=(o={})=>art(-80,800,1240,770,c=>{const lesion=o.lesion!==false;
  M.cut(c,under(crestY),{color:'#fff3d8',to:'#dcb67c',lift:9,rough:.9,rim:1.6});M.cut(c,under(x=>crestY(x)+13),{color:'#f3d9a8',to:'#cda063',lift:6,rough:.9,rim:1.2});M.cut(c,under(x=>crestY(x)+27),{color:'#eed0a0',to:'#c3945a',lift:5,rough:.9,rim:1.1});
  const size=(x,y)=>{const d0=y-crestY(x)-40;if(d0<0||inP(ROOT,x,y))return 0;const d1=near(ROOT,x,y)-26;if(d1<0)return 0;const d2=lesion?Math.hypot((x-AX)/1.0,(y-AY)*ARX/ARY)-ARX*1.26:99;if(d2<0)return 0;return lerp(26,76,clamp(Math.min(d0,d1,d2*.8)/150))};
  clip(c,under(x=>crestY(x)+30),q=>sponge(q,-90,890,1170,1590,21,size,{strut:8.5,depth:8,tries:8800,heat:lesion?(u,k)=>{u.fillStyle=rad(u,AX,AY,60,330,[[0,`rgba(226,58,30,${.85*k})`],[.45,`rgba(190,40,30,${.5*k})`],[1,'rgba(120,20,20,0)']]);u.fillRect(-90,890,1260,700)}:null}));
  // socket: lamina dura, ligament space, fibres
  clip(c,under(x=>crestY(x)+3),q=>{M.cut(q,G.offset([ROOT],19),{color:'#fff6de',to:'#e8c990',lift:6,rough:.6,rim:1.3});M.hole(q,G.offset([ROOT],9),{color:'#7a3526',to:'#3d1812',depth:6,rough:.3});const n=normals(ROOT),L=[[],[]];ROOT.forEach((p,i)=>{if(p[1]<940||p[1]>1220)return;L[i%2].push([[p[0]-n[i][0],p[1]-n[i][1]],[p[0]+n[i][0]*9.5,p[1]+n[i][1]*9.5-5]])});M.lines(q,L[0],{color:'#eda087',w:1.5,a:.95});M.lines(q,L[1],{color:'#c65f4a',w:1.3,a:.9})});
  if(lesion)pit(c,AX,AY,ARX,ARY,1,5);
  // gum: a lit margin, stippled attached tissue, the deep vessels
  M.cut(c,band(gumY,x=>crestY(x)+10+5*Math.sin(x/37)),{color:'#eaa3a8',to:'#b4495a',lift:11,rough:.8,rim:1.6,paint:q=>{q.fillStyle=lin(q,0,840,0,1240,[[0,'rgba(255,210,205,.35)'],[.35,'rgba(120,24,44,.0)'],[1,'rgba(90,14,34,.45)']]);q.fillRect(-90,800,1260,640);const r=rng(4);for(let i=0;i<1500;i++){const x=-80+r()*1240,y=gumY(x)+14+r()*48;q.fillStyle=i%2?'rgba(120,28,46,.28)':'rgba(255,228,222,.4)';q.beginPath();q.ellipse(x,y,1.2+r()*1.4,1+r(),0,0,7);q.fill()}for(let i=0;i<13;i++){const x=-40+i*98,y=crestY(x)+6;M.vessels(q,{from:[x,y],dir:-90+(x-540)*.05,len:34,w:4,color:i%3===1?'#4a62b8':'#c22f3c',seed:i+3,depth:4,spread:1.5,lift:1.4})}}});
  M.cut(c,band(gumY,x=>gumY(x)+15),{color:'#f9c3c2',to:'#dd8389',lift:4,rough:.8,rim:1.4});
 },{shadow:0});
 const P1=picture(1);{
  const L0=P1.layer(-420),L1=P1.layer(-200,{px:CX,py:CY}),L2=P1.layer(0),L3=P1.layer(14);
  L0.add(art(-80,540,1240,880,c=>{c.fillStyle='#0b142e';c.fillRect(-80,540,1240,880);for(let i=0;i<5;i++)M.cut(c,G.add(G.rect(-200,300,1500,1500),G.ellipse(CX,CY,700-i*36,700-i*36,200)),{color:mix('#0d1735','#2c4a8c',i/5),to:mix('#0a1128','#1c3266',i/5),lift:12,rough:.8})},{shadow:0,res:.8}));
  const F1=S.group({x:CX,y:CY}),F2=S.group({x:CX,y:CY}),spin=S.group({px:CX,py:CY});spin.add(F1,F2);L1.add(spin);F1.add(dial(false));F2.add(dial(true));F2.set(-2,{a:0});
  const m=[medal({x:-SX,y:SY,s:.92},'no'),medal({x:SX,y:SY,s:.92},'yes'),medal({x:-SX,y:SY,s:.92},'yes'),medal({x:SX,y:SY,s:.92},'no')];F1.add(m[0],m[1]);F2.add(m[2],m[3]);
  const jaw=jawArt(),tooth=S.group({px:TX,py:TY+80});tooth.add(K.tooth(S,{kind:'premolar',x:TX,y:TY,s:TS,pulp:'pdl'}),cariesArt(TX,TY,TS));
  const pus=S.group({x:AX,y:AY+6}),core=pusArt(ARX*.66,ARY*.66,1,9,22,9.5,{res:1.8,amp:.13,lobes:9});pus.add(core);
  const g1=softGlow(AX,AY,330,'#ff7a2a',.55),g2=softGlow(AX,AY,170,'#ffd070',.55);
  L2.add(jaw,g1);L3.add(pus,tooth,g2);
  const t0=B.b1.t0,ab=at('b1','abscess'),an=at('b1','antibiotic'),as=at('b1','answer'),fl=at('b1','flip');
  m.forEach((q,i)=>q.sway({rot:2.2,period:3.1,phase:i*.23}));
  throb(pus,-.2,ab-.05,.05,.7);pus.to(ab,{s:1.22},.18,'out').to(ab+.2,{s:1},.5,'spring');throb(pus,ab+.75,B.b2.t0+.4,.05,.62);
  for(const q of[g1,g2]){for(let t=-.2;t<B.b2.t0;t+=.7)q.to(t,{s:1.12},.22,'out').to(t+.24,{s:1},.4,'io');q.to(ab,{s:1.45},.2,'out').to(ab+.22,{s:1},.5,'io')}
  tooth.to(at('b1','patient'),{y:-8,s:1.012},.16,'out').to(at('b1','patient')+.17,{y:0,s:1},.42,'bounce');S.sfx(at('b1','patient'),'tick',.5);S.sfx(ab,'thud',.6);
  m[0].to(an,{s:1.0},.16,'out').to(an+.18,{s:.92},.4,'spring');m[1].to(an+.12,{s:1.0},.16,'out').to(an+.3,{s:.92},.4,'spring');S.sfx(an,'pop',.6);S.sfx(an+.12,'pop',.5);
  // the whole dial turns over: what was a yes is now a no
  spin.to(as,{flip:-16},fl-as-.02,'io');spin.to(fl,{flip:89,s:1.03},.2,'in');F1.set(fl+.2,{a:0});F2.set(fl+.2,{a:1});spin.set(fl+.2,{flip:-89});spin.to(fl+.2,{flip:0,s:1},.42,'back');S.sfx(fl-.02,'whoosh',.8);S.sfx(fl+.3,'flip',.9);S.sfx(fl+.5,'thud',.5);
  P1.dive=[g1,g2,pus];P1.m=m;
 }
 S.coverAt=at('b1','abscess')+.72;S.coverCam={s:1.06,x:0,y:50};

 // ================= picture 2: inside the abscess. The canal is opened, the pus drains, no antibiotic =================
 const P2=picture(2);{
  const A=[562,1186],RX=385,RY=186,t0=B.b2.t0,tr=at('b2','treat'),lo=at('b2','localized'),ab=at('b2','abscess'),vi=at('b2','this'),gu=at('b2','guideline'),no=at('b2','no'),an=at('b2','antibiotic');
  const L0=P2.layer(-120),L1=P2.layer(0),L2=P2.layer(30),LF=P2.layer(70);
  const ap=K.apex(S,{x:540,y:868,s:1.2,w:1080,h:1160,curve:.16,pulp:'pdl',seed:7}),q=ap.parts;L0.add(ap);
  // the chamber sits between the bone and the root
  const C=S.group({x:A[0],y:A[1]}),bed=art(-RX*1.28,-RY*1.5,RX*2.56,RY*3,c=>{c.fillStyle=rad(c,0,0,RX*.6,RX*1.28,[[0,'rgba(120,20,16,.75)'],[.5,'rgba(120,20,16,.42)'],[1,'rgba(120,20,16,0)']]);c.save();c.scale(1,RY/RX*1.12);c.beginPath();c.arc(0,0,RX*1.27,0,7);c.fill();c.restore();pit(c,0,0,RX,RY,2.3,5,.62)},{shadow:0,res:1.1});
  const pus=S.group({}),body=pusArt(RX*.60,RY*.62,2.4,9,19,27,{res:1.2,bare:true});pus.add(body);const hot=softGlow(0,0,430,'#ff8a30',.5),hot2=softGlow(0,10,240,'#ffe08a',.45);const calm=iris(art(-RX*1.28,-RY*1.5,RX*2.56,RY*3,c=>{pit(c,0,0,RX,RY,2.3,5,.62,CALM);
   // young tissue grows over the floor: wavy fibres, spindle cells, thin new vessels
   c.save();c.beginPath();c.ellipse(0,0,RX*.60,RY*.60,0,0,TAU);c.clip();const F=[];for(let i=0;i<26;i++){const y=-RY*.62+i*RY*.05,p=[];for(let j=0;j<=30;j++){const x=-RX*.66+j*RX*.044;p.push([x,y+7*Math.sin(j*.55+i*.8)+4*Math.sin(j*.23+i*1.7)])}F.push(p)}M.lines(c,F,{color:'#b97a68',w:2,a:.42,emboss:.55});const r=rng(12);for(let i=0;i<34;i++){const x=(r()-.5)*RX*1.12,y=(r()-.5)*RY*1.08,a=(r()-.5)*24;M.cut(c,G.tf(G.svg('M-26 0C-12 -9 12 -9 26 0C12 9 -12 9 -26 0Z'),{x,y,rot:a,s:.8+r()*.4}),{color:'#fbe3d2',to:'#d79c86',lift:3,rough:.2,rim:1});M.cut(c,G.tf(G.ellipse(0,0,8,4.4,14),{x,y,rot:a}),{color:'#9a6bb8',to:'#5f3d86',lift:1,rough:0,rim:.6})}for(let i=0;i<7;i++)M.vessels(c,{from:[-RX*.5+i*RX*.17,RY*.62],dir:-90+(i-3)*7,len:92,w:6,color:i%2?'#e2554d':'#d8453f',seed:i+60,depth:4,spread:1.2,lift:2.4});c.restore()},{shadow:0,res:1.1}),10,-60,t=>ramp(t,vi+1.0,1.5)*560);C.add(bed,calm,hot,pus,hot2);
  L0.add(C);L0.kids=[ap,C];const root=S.group({x:540,y:868,s:1.2});root.add(q.root,q.canal);L1.add(root);
  // the pus sheet first fills the screen (the camera has dived into the abscess), then falls back to its chamber
  const D0=t0-.22,cut=t0+.12;P2.show(cut);
  const dive=pusArt(RX*.60,RY*.62,2.4,9,19,27,{res:1.2,bare:true,x:AX,y:AY+6,order:44,shadow:0});dive.set(-2,{s:ARX*.66/(RX*.60)});dive.show(D0);dive.to(D0,{s:4.1,x:540,y:1000},cut-D0,'in');dive.hide(cut);
  P1.to(D0,{s:2.6,y:-420},cut-D0+.05,'in');P1.hide(cut);
  pus.set(-2,{s:4.1,y:-190});pus.to(cut,{s:1,y:0},.62,'out');C.set(-2,{s:1.25});C.to(cut,{s:1},.8,'out');root.set(-2,{y:700,s:1.5});root.to(cut,{y:868,s:1.2},.75,'out');S.sfx(D0,'whoosh',.9);S.sfx(cut+.1,'thud',.4);
  for(let t=cut+.7;t<vi-.2;t+=.72)pus.to(t,{s:1.045},.24,'out').to(t+.25,{s:1},.42,'io');hot.sway({x:8,y:5,period:2.3});
  // localized: a gold band closes round it
  const ringP=(()=>{const p=[];for(let i=0;i<=90;i++){const a=(-100+i*4)*R;p.push([Math.cos(a)*RX*1.13*(1+.02*Math.sin(a*3)),Math.sin(a)*RY*1.24])}return p})();
  const band=S.paper(G.strip(ringP,18),{color:'#ffd36a',to:'#b9781f',lift:12,thick:3,plies:0,rough:.3,along:ringP,alongW:60,res:1.1,paint:c=>{const L=[];for(let i=0;i<ringP.length-1;i++){const p=ringP[i],n=ringP[i+1];for(const u of[0,.5]){const x=lerp(p[0],n[0],u),y=lerp(p[1],n[1],u),a=Math.atan2(n[1]-p[1],n[0]-p[0]);L.push([[x+Math.cos(a+1)*9,y+Math.sin(a+1)*9],[x-Math.cos(a+1)*9,y-Math.sin(a+1)*9]])}}M.lines(c,L,{color:'#7a4610',w:2.4,a:.55,emboss:true})}});C.add(band);
  band.set(-2,{reveal:0}).show(lo-.02).to(lo,{reveal:1},.62,'io');S.sfx(lo,'slide',.6);S.sfx(lo+.6,'tick',.7);C.to(ab,{s:1.02},.14,'out').to(ab+.15,{s:1},.4,'spring');
  // treat: the file comes down the canal, then pus drains the way it came
  const file=K.file(S,{x:553,y:958,s:3.1,color:'steel'});const FG=S.group({px:540,py:300,z:8});FG.add(file);L1.add(FG);FG.show(tr-.05);FG.set(-2,{y:-760});FG.to(tr-.05,{y:0},.5,'out');for(let i=0;i<4;i++)file.to(tr+.5+i*.22,{y:'+=16',rot:i%2?1.2:-1.2},.11,'io').to(tr+.61+i*.22,{y:'-=16',rot:0},.11,'io');S.sfx(tr+.05,'slide',.8);S.sfx(tr+.46,'tap',.7);
  FG.to(vi-.32,{y:-900},.42,'in');FG.hide(vi+.2);
  const P=[...ap.at.path].reverse(),fo=P[0],run=[[fo[0]+22,fo[1]+78],[fo[0]+17,fo[1]+54],[fo[0]+9,fo[1]+27],...P.filter((_,i)=>i%4===0)];
  const wid=run.map((p,i)=>i<3?[5,24,25][i]:lerp(18,74,Math.pow(i/run.length,.8)));
  const wf=u=>{const k=u*(wid.length-1),j=Math.min(wid.length-2,Math.floor(k));return lerp(wid[j],wid[j+1],k-j)},drain=S.paper(G.strip(run,wf),{x:0,y:0,px:0,py:0,color:'#ffc650',to:'#ee8f2b',lift:4,plies:0,rough:.4,along:run,alongW:150,cap:'round',dir:'down',paint:c=>{const r=rng(3);for(let i=0;i<60;i++){const k=Math.floor(r()*(run.length-1)),p=run[k],w=wid[k];c.fillStyle=i%3?'rgba(255,246,206,.85)':'rgba(200,84,24,.6)';c.beginPath();c.arc(p[0]+(r()-.5)*w*.6,p[1],1.5+r()*w*.07,0,7);c.fill()}M.lines(c,[run.map((p,i)=>[p[0]-wid[i]*.28,p[1]])],{color:'#fff3c4',w:5,a:.6})}});root.add(drain);drain.set(-2,{reveal:0}).show(vi).to(vi+.02,{reveal:1},.75,'io').to(gu-.15,{wipe:0},.75,'io');drain.hide(gu+.62);S.sfx(vi,'drop',.7);
  // the cells of the pus go with it, one after the other
  const r9=rng(41),spots=[];for(let i=0;i<900&&spots.length<17;i++){const a=r9()*TAU,d=Math.sqrt(r9())*.84,X=Math.cos(a)*d*RX*.58,Y=Math.sin(a)*d*RY*.58;if(spots.every(p=>Math.hypot(p[0]-X,p[1]-Y)>56))spots.push([X,Y,20+r9()*13])}
  spots.sort((a,b)=>Math.hypot(a[0]-10,a[1]+110)-Math.hypot(b[0]-10,b[1]+110));
  const up=run.map(([x,y])=>[540+x*1.2-A[0],868+y*1.2-A[1]]).filter((_,i)=>i%3===0||i<2);
  spots.forEach((p,i)=>{const n=cellArt(p[2],i,{x:p[0],y:p[1]});n.sway({x:5+i%3*2,y:4,rot:9,period:2.6+i%5*.4,phase:i*.17});C.add(n);n.set(-2,{x:p[0]*4.1,y:p[1]*4.1-190,s:3.4}).to(cut,{x:p[0],y:p[1],s:1},.62,'out');
   const t=vi+.12+i*.082,d=.46;n.to(t,{x:up[0][0],y:up[0][1]-6,s:.7},d,'in');for(let k=1;k<up.length;k++)n.to(t+d+(k-1)*.055,{x:up[k][0],y:up[k][1],s:lerp(.42,1.0,Math.pow(k/up.length,.8))},.055,'lin');n.hide(t+d+up.length*.055+.02)});
  // drops keep running up while the chamber empties and pales
  const beadsUp=S.dyn((c,t)=>{for(let i=0;i<9;i++){const u=((t-vi)*.62+i/9)%1,k=u*(run.length-1),j=Math.floor(k),p=run[j],n=run[Math.min(run.length-1,j+1)],x=lerp(p[0],n[0],k-j),y=lerp(p[1],n[1],k-j),r=lerp(5,17,u);c.globalAlpha=Math.min(1,u*5);c.fillStyle='#ffe9a4';c.beginPath();c.ellipse(x,y,r*.8,r*1.15,0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(x-r*.25,y-r*.4,r*.2,0,7);c.fill()}});root.add(beadsUp);beadsUp.show(vi+.4);beadsUp.to(gu-.2,{a:0},.5,'io');beadsUp.hide(gu+.4);
  pus.to(vi+.05,{s:.86},.35,'io').to(vi+.45,{s:.66,y:14},.7,'io').to(vi+1.25,{s:0,y:10},.8,'in');pus.hide(vi+2.1);hot.to(vi+.3,{a:0},1.6,'io');hot2.to(vi+.3,{a:.12},1.6,'io');
  const day=softGlow(560,640,620,'#ffcf7a',.0);L2.add(day);day.to(vi,{a:.42},.8,'io');
  // the answer hangs in front: no antibiotic
  const H=S.group({x:838,y:560,z:0}),md=medal({y:300,s:1.18},'no');H.add(cord(330,{y:128}),md);LF.add(H);md.F.no.mark.set(-2,{a:0,s:2.4});H.show(gu-.05);H.set(-2,{y:-60,rot:-9});H.to(gu-.05,{y:560},.6,'back');for(let i=0,k=6.5;i<6;i++,k*=-.62)H.to(gu+.2+i*.34,{rot:k},.34,'io');S.sfx(gu,'whoosh',.6);S.sfx(gu+.35,'tick',.6);
  md.F.no.mark.to(no-.03,{a:1},.05,'lin').to(no-.03,{s:1},.17,'in');md.to(no+.13,{s:1.1},.07,'out').to(no+.2,{s:1.18},.5,'spring');S.sfx(no+.13,'thud',1);
  md.F.no.cap.to(an,{y:6,shade:.34,s:.94},.3,'back');S.sfx(an,'tick',.5);
  // dark bone in front, out of focus
  LF.add(art(-120,1090,420,420,c=>{M.cut(c,G.smooth([[-110,1130],[20,1180],[96,1290],[190,1360],[270,1460],[260,1520],[-120,1520]]),{color:'#2b1610',to:'#120807',lift:10,rough:2});M.cut(c,G.smooth([[-110,1190],[-10,1240],[60,1330],[140,1400],[190,1520],[-120,1520]]),{color:'#1c0e0a',to:'#0b0504',lift:8,rough:2})},{blur:3,z:30}));
  P2.L={L0,L1,LF};
 }

 // ================= picture 3: night over a range of teeth. The abscess glows like magma under its mountain =================
 const P3=picture(3,{px:540,py:2300});{
  const t0=B.b3.t0,has=at('b3','has'),wa=at('b3','wait'),su=at('b3','suggests'),an=at('b3','antibiotic'),ri=at('b3','right'),ur=at('b3','urgent'),rf=at('b3','referral');
  const MX=742,MY=806,HX=452,HY=1086,HS=.60;
  const L0=P3.layer(-420),L1=P3.layer(-300),L2=P3.layer(-160),L3=P3.layer(0),L4=P3.layer(40),L5=P3.layer(90);
  L0.add(art(-120,440,1320,1000,c=>{c.fillStyle='#0a1233';c.fillRect(-120,440,1320,1000);const cols=['#0e1a44','#132457','#19306c','#204085','#2a539f','#3869b8','#4c84cd'],rs=[760,620,500,400,316,246,196];rs.forEach((r,i)=>M.cut(c,G.blob(MX,MY,r,r,{seed:i+4,amp:.028,lobes:8}),{color:cols[i],to:mix(cols[i],'#060b22',.34),lift:11,rough:1}));
   const r=rng(23),st=[];for(let i=0;i<400&&st.length<30;i++){const x=20+r()*1040,y=600+r()*330;if(Math.hypot(x-MX,y-MY)<230||st.some(q=>Math.hypot(q[0]-x,q[1]-y)<62))continue;st.push([x,y,6+r()*r()*18])}stars(c,st)},{shadow:0,res:.9}));
  const moon=art(MX-180,MY-180,360,360,c=>{M.cut(c,G.ellipse(MX,MY,148,148,120),{color:'#f7faff',to:'#a9c3ea',lift:16,rough:.5,rim:1.6,paint:q=>{const cr=[[-52,-46,34],[30,-70,20],[56,6,30],[-20,34,42],[-86,20,17],[36,72,24],[-60,92,16],[86,-46,13],[4,-20,11],[96,54,12],[-112,-34,10],[-10,104,11]];for(const[x,y,k]of cr){M.hole(q,G.blob(MX+x,MY+y,k,k*.92,{seed:k,amp:.06}),{color:'#c4d6f2',to:'#dde9fb',depth:k*.22,rough:.4,lip:'rgba(255,255,255,.9)',sh:.42});M.hole(q,G.blob(MX+x+k*.1,MY+y+k*.1,k*.62,k*.56,{seed:k+3,amp:.07}),{color:'#b3c9ea',depth:k*.12,rough:.3,lip:'rgba(255,255,255,.6)',sh:.35})}q.fillStyle=rad(q,MX-60,MY-70,20,240,[[0,'rgba(255,255,255,.5)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(40,70,130,.5)']]);q.fillRect(MX-180,MY-180,360,360)}})},{lift:18,res:1.2});
  const mg=softGlow(MX,MY,430,'#9cc4ff',.42);L0.add(mg,moon);
  // far ranges: rows of crowns, paler and bluer with distance
  const crown=(c,x,y,w,h,seed,face,snow)=>{const r=rng(seed),k=[[-.5,1.3],[-.52,.5],[-.44,.16],[-.26,0],[-.10,.10+r()*.05],[.04,.16+r()*.05],[.18,.05],[.32,.02+r()*.05],[.46,.20],[.52,.55],[.5,1.3]].map(([a,b])=>[x+a*w,y+b*h]);const s=G.smooth(k);M.cut(c,s,{color:face[0],to:face[1],lift:9,rough:1.2,rim:1.2,paint:q=>{for(let i=1;i<4;i++)M.cut(q,G.tf(s,{y:i*h*.13}),{color:mix(face[0],face[1],i*.26),to:face[1],lift:4,rough:1.4,rim:.9});
    // enamel lies on the peaks like snow
    const e=[];for(let i=0;i<=24;i++){const u=i/24;e.push([x+(u-.5)*w*1.14,y+h*(.30+.07*Math.sin(u*19+seed)+.05*Math.sin(u*37+seed*2)+(Math.abs(u-.5)*.42))])}M.cut(q,[[[x-w,y-h],[x+w,y-h],...e.reverse()]],{color:snow[0],to:snow[1],lift:5,rough:1.2,rim:1.3});M.lines(q,[[[x-w*.05,y+h*.1],[x-w*.02,y+h*.3],[x-w*.06,y+h*.44]]],{color:'#17264f',w:2,a:.35,taper:true})}})};
  L1.add(art(-120,840,1320,600,c=>{[[-20,948,190,200,1],[150,930,170,220,2],[316,952,180,200,3],[486,938,200,210,4],[660,960,170,200,5],[830,944,190,210,6],[1010,952,200,210,7],[1150,940,180,210,8]].forEach(([x,y,w,h,s])=>crown(c,x,y,w,h,s,['#335a9e','#1d3a75'],['#7fa7de','#4d78bd']));M.cut(c,[[[-120,1060],...[...Array(34)].map((_,i)=>[-120+i*40,1052+16*Math.sin(i*.9)]),[1200,1440],[-120,1440]]],{color:'#24457f',to:'#12244d',lift:9,rough:1.4})},{shadow:0,res:.9}));
  // the hill with the clinic
  const CLX=872,CLY=1040;
  L2.add(art(480,860,720,580,c=>{const h=G.smooth([[470,1210],[600,1130],[740,1064],[860,1040],[960,1050],[1080,1100],[1200,1130],[1200,1500],[470,1500]]);M.cut(c,h,{color:'#3b5f9c',to:'#15284f',lift:14,rough:1.6,rim:1.4});M.plies(c,h,{n:3,step:22,color:'#2f4f88',to:'#1c3565',lift:5});
   // path
   M.lines(c,[bez([CLX-6,CLY+2],[CLX-50,CLY+54],[CLX+44,CLY+86],[CLX-70,CLY+190])],{color:'#8fb0e4',w:12,a:.55});
   const W=(x,y,w,h,o)=>M.cut(c,G.rect(CLX+x,CLY+y,w,h),{lift:7,rough:.5,rim:1.2,...o});
   W(-98,-104,196,112,{color:'#dfe9fb',to:'#8fabd8'});W(-58,-164,116,64,{color:'#eef4ff',to:'#a3bce4'});M.cut(c,G.poly([[CLX-112,CLY-102],[CLX+112,CLY-102],[CLX+98,CLY-118],[CLX-98,CLY-118]]),{color:'#6f93cd',to:'#3a5c98',lift:5,rough:.4});M.cut(c,G.poly([[CLX-70,CLY-162],[CLX+70,CLY-162],[CLX+58,CLY-178],[CLX-58,CLY-178]]),{color:'#6f93cd',to:'#3a5c98',lift:5,rough:.4});
   M.cut(c,G.svg(`M${CLX-9} ${CLY-158} h18 v13 h13 v18 h-13 v13 h-18 v-13 h-13 v-18 h13Z`),{color:'#e2525a',to:'#a51f2e',lift:3,rough:.2});
   for(const x of[-84,-50,34,68])M.hole(c,G.rrect(CLX+x-8,CLY-84,22,30,3),{color:'#28427a',to:'#182b57',depth:3,rough:0});for(const x of[-84,68])M.hole(c,G.rrect(CLX+x-8,CLY-42,22,28,3),{color:'#28427a',to:'#182b57',depth:3,rough:0});M.hole(c,G.rrect(CLX-17,CLY-54,34,60,4),{color:'#28427a',to:'#182b57',depth:4,rough:0});
   for(const[x,y,s]of[[CLX-140,CLY+18,1],[CLX+130,CLY+16,1.15],[CLX+160,CLY+34,.8],[CLX-170,CLY+44,.75]])for(let i=0;i<3;i++)M.cut(c,G.poly([[x-24*s*(1-i*.22),y-i*20*s],[x+24*s*(1-i*.22),y-i*20*s],[x,y-(i*20+42)*s]]),{color:mix('#2f5a8c','#4c80b8',i/3),to:'#183663',lift:4,rough:.8})},{shadow:0,res:1.1}));
  const lit=art(CLX-104,CLY-180,208,190,c=>{for(const x of[-84,-50,34,68])M.cut(c,G.rrect(CLX+x-8,CLY-84,22,30,3),{color:'#ffe9a8',to:'#ffb84a',lift:0,rough:0});for(const x of[-84,68])M.cut(c,G.rrect(CLX+x-8,CLY-42,22,28,3),{color:'#ffe9a8',to:'#ffb84a',lift:0,rough:0});M.cut(c,G.rrect(CLX-17,CLY-54,34,60,4),{color:'#fff4c8',to:'#ffc65e',lift:0,rough:0})},{shadow:0,res:1.4}),lg=softGlow(CLX,CLY-40,240,'#ffc65e',.75);L2.add(lit,lg);
  // the near ridge: gum by moonlight, bone below, the tooth of the story in the middle of it
  const top=x=>1048+22*Math.sin((x-250)/190)+(x>640?(x-640)*.22:0)-14*Math.exp(-(((Math.abs(x-HX)-60)/22)**2)),cre=x=>top(x)+44,XR=[...Array(70)].map((_,i)=>-130+i*20),und=(f,y1=1520)=>[[...XR.map(x=>[x,f(x)]),[1260,y1],[-130,y1]]];
  const RT=dense(G.tf(G.svg(D.premolar),{x:HX,y:HY,s:HS})[0],4),EX=HX+3,EY=HY+345*HS+16;
  const ridgeArt=hot=>art(-130,960,1340,480,c=>{M.cut(c,und(cre),{color:'#8c93b8',to:'#2d3565',lift:8,rough:1,rim:1.3});M.cut(c,und(x=>cre(x)+12),{color:'#6b74a4',to:'#252c58',lift:5,rough:1,rim:1});
   clip(c,und(x=>cre(x)+18),q=>sponge(q,-130,1060,1210,1450,31,(x,y)=>{const a=y-cre(x)-28;if(a<0||inP(RT,x,y))return 0;const b=near(RT,x,y)-16,d=Math.hypot(x-EX,(y-EY)*1.5)-104;if(b<0||d<0)return 0;return lerp(20,54,clamp(Math.min(a,b,d*.8)/110))},{strut:7,depth:6,tries:9000,mid:'#4a5286',mid2:'#2f3768',deep:'#1d2349',deep2:'#0f1430',heat:(u,k)=>{u.fillStyle=rad(u,EX,EY,40,hot?640:300,[[0,`rgba(255,${hot?176:106},${hot?70:40},${.95*k})`],[hot?.34:.3,`rgba(${hot?246:214},${hot?92:52},34,${(hot?.9:.62)*k})`],[hot?.7:.6,`rgba(200,40,40,${(hot?.5:.2)*k})`],[1,'rgba(120,20,40,0)']]);u.fillRect(-130,1000,1340,440)}}));
   clip(c,und(x=>cre(x)+2),q=>{M.cut(q,G.offset([RT],11),{color:'#c9cfe8',to:'#7e88b6',lift:4,rough:.5});M.hole(q,G.offset([RT],5.5),{color:'#4a1e2c',to:'#25101c',depth:4,rough:.2})});pit(c,EX,EY,92,58,.62,5);
   M.cut(c,[[...XR.map(x=>[x,top(x)]),...[...XR].reverse().map(x=>[x,cre(x)+7+3*Math.sin(x/31)])]],{color:'#9a86c4',to:'#4b3a7e',lift:9,rough:.9,rim:1.7,paint:q=>{const r=rng(6);for(let i=0;i<900;i++){const x=-120+r()*1320,y=top(x)+10+r()*34;q.fillStyle=i%2?'rgba(36,24,80,.32)':'rgba(214,206,250,.32)';q.beginPath();q.ellipse(x,y,1.3+r(),1+r()*.6,0,0,7);q.fill()}}});M.cut(c,[[...XR.map(x=>[x,top(x)]),...[...XR].reverse().map(x=>[x,top(x)+10])]],{color:'#d3c6f4',to:'#8b78bd',lift:3,rough:.8,rim:1.4})},{lift:hot?0:20,shadow:hot?0:undefined,res:1.1});
  const ridge=S.group({}),rh=ridgeArt(true);ridge.add(ridgeArt(false),rh);rh.set(-2,{a:0}).to(wa,{a:1},.9,'out');for(let t=wa+1;t<B.b3.end;t+=.62)rh.to(t,{a:.72},.36,'io').to(t+.36,{a:1},.2,'out');L3.add(ridge);
  // neighbours stand on the ridge as moonlit peaks
  const peaks=art(-130,840,1340,330,c=>{crown(c,196,896,176,232,11,['#8ea9dc','#3c5794'],['#f3f8ff','#a9c3ee']);crown(c,24,934,170,220,12,['#7d98cd','#334d88'],['#e4eeff','#93b0e2']);crown(c,684,908,212,232,13,['#8ea9dc','#3c5794'],['#f3f8ff','#a9c3ee'])},{lift:14});L3.add(peaks);L3.kids=[peaks,ridge];
  const hero=K.tooth(S,{kind:'premolar',x:HX,y:HY,s:HS,pulp:'pdl'});hero.parts.outer.set(-2,{shade:.16});const hc=cariesArt(HX,HY,HS);hc.set(-2,{shade:.1});L3.add(hero,hc);
  const eg=softGlow(EX,EY,300,'#ff6a24',.8),ember=pusArt(50,31,.7,9,8,4,{res:2,plain:true,x:EX,y:EY+3}),eg2=softGlow(EX,EY,120,'#ffd27a',.75);L3.add(eg,ember,eg2);L3.kids=[...L3.kids.filter(q=>q!==hero&&q!==eg2&&q!==hc),hero,hc,eg2];
  // the answer hangs from the sky and turns over
  const H=S.group({x:216,y:560}),md=medal({y:196,s:.90},'no');H.add(cord(230,{y:62}),md);L4.add(H);H.sway({rot:1.6,period:3.4});
  // night comes in like the next sector of the dial
  P3.show(t0-.3);P3.set(-2,{rot:-40}).to(t0-.3,{rot:0},.62,'out');P2.hide(t0+.34);S.sfx(t0-.3,'whoosh',.9);S.sfx(t0+.26,'thud',.4);
  moon.set(-2,{y:260}).to(t0+.1,{y:0},1.0,'out');mg.set(-2,{y:MY+260}).to(t0+.1,{y:MY},1.0,'out');
  for(const n of[eg,eg2]){for(let t=t0+.3;t<wa-.3;t+=.7)n.to(t,{s:1.12},.22,'out').to(t+.24,{s:1},.42,'io');n.to(wa,{s:1.75},.9,'back');for(let t=wa+1;t<B.b3.end;t+=.62)n.to(t,{s:1.95},.2,'out').to(t+.22,{s:1.7},.36,'io')}
  ember.to(wa,{s:1.35},.9,'back');for(let t=wa+1;t<B.b3.end;t+=.62)ember.to(t,{s:1.45},.2,'out').to(t+.22,{s:1.32},.36,'io');S.sfx(wa,'drop',.7);
  md.turn(su,'yes',.62);md.to(an,{s:1.04},.14,'out').to(an+.15,{s:.90},.5,'spring');S.sfx(an,'pop',.7);
  // right away: the capsule shoots across the sky to the tooth
  const co=S.group({}),cap=capsule(132,56),tail=S.dyn((c,t)=>{const u=clamp((t-ri+.12)/.2);c.globalAlpha*=u;for(let i=0;i<3;i++){c.fillStyle=lin(c,-60-190*u,0,-40,0,[[0,'rgba(255,200,90,0)'],[1,['rgba(255,214,120,.55)','rgba(255,232,170,.7)','rgba(255,250,226,.85)'][i]]]);c.beginPath();c.moveTo(-44,-24+i*7);c.lineTo(-250*u-20,0);c.lineTo(-44,24-i*7);c.fill()}});co.add(tail,cap);L4.add(co);
  const arc=bez([216,756],[300,560],[470,640],[HX+2,HY-306*HS-24],20);co.show(ri-.12);co.set(-2,{x:216,y:756,s:.9});follow(co,ri-.12,.62,arc);co.hide(ri+.52);S.sfx(ri-.1,'whoosh',.7);S.sfx(ri+.5,'pop',.6);hero.to(ri+.5,{y:HY+7},.07,'out').to(ri+.57,{y:HY},.4,'spring');hc.to(ri+.5,{y:7},.07,'out').to(ri+.57,{y:0},.4,'spring');
  const burst=S.group({x:HX,y:HY-306*HS-14});for(let i=0;i<9;i++){const a=(-170+i*20)*R,n=S.paper(G.star(0,0,3,11+i%3*5,4),{color:'#ffd97c',to:'#e09a2c',lift:4,plies:0,thick:1});burst.add(n);n.show(ri+.48);n.to(ri+.48,{x:Math.cos(a)*(90+i%2*36),y:Math.sin(a)*(80+i%2*30),rot:120},.7,'out').to(ri+.86,{a:0},.3,'lin')}L4.add(burst);
  // referral: a slip folds into a plane and crosses the moon to the lit clinic
  const plane=(o={})=>art(-104,-70,208,140,c=>{M.cut(c,G.poly([[92,-6],[-92,-58],[-46,6]]),{color:'#a9c8f7',to:'#6f9ae0',lift:0,rough:.2,rim:1.3});M.cut(c,G.poly([[92,-6],[-46,6],[-60,58],[-26,22]]),{color:'#3f6fc0',to:'#1d3f86',lift:4,rough:.2,rim:1.1});M.cut(c,G.poly([[92,-6],[-46,6],[-84,38]]),{color:'#e8f1ff',to:'#a5c3f0',lift:5,rough:.2,rim:1.4});M.lines(c,[[[84,-6],[-44,5]]],{color:'#2b4f93',w:2,a:.5});M.cut(c,G.poly([[4,-2],[-28,1],[-42,18],[-12,11]]),{color:'#e2525a',to:'#b02534',lift:0,rough:.1,rim:.6})},{lift:12,res:1.5,...o});
  const pl=S.group({}),pp=plane();pl.add(pp);L5.add(pl);const pa=bez([HX+20,1040],[520,700],[800,600],[CLX+2,CLY-26],26);pl.show(ur-.1);pl.set(-2,{x:HX+20,y:1040,s:1.3,rot:-50});follow(pl,ur-.1,rf-ur+.62,pa,{s:[1.75,.34]});pl.exit(rf+.52,{s:.1,a:0},.16,'in');pp.set(-2,{sy:.1}).to(ur-.1,{sy:1},.22,'back');S.sfx(ur-.1,'flip',.7);S.sfx(ur+.05,'whoosh',.7);
  lit.set(-2,{a:0}).to(rf+.52,{a:1},.14,'out');lg.set(-2,{a:0}).to(rf+.52,{a:.85},.25,'out').to(rf+.8,{a:.6},.4,'io');S.sfx(rf+.54,'pop',.8);
  // a dark crown and gum in front
  const near_=art(820,1200,720,300,c=>{M.cut(c,G.smooth([[846,1520],[870,1440],[930,1386],[990,1362],[1040,1378],[1090,1356],[1170,1366],[1300,1400],[1520,1420],[1520,1520]]),{color:'#101a3c',to:'#070c20',lift:12,rough:1.4,rim:1.4})},{blur:2.4});L5.add(near_);near_.show(t0+.08);near_.set(-2,{y:190}).to(t0+.08,{y:0},.6,'out');
  S.planeArt=plane;P3.H=H;
 }

 // ================= picture 4: an old pharmacy. Treated teeth in both pans, penicillin added to one =================
 const jar=(c,x,y,w,h,o={})=>{const g=o.glass||['#5b86a8','#1f3d58'],s=G.svg(`M${x-w/2} ${y-6} Q${x-w/2} ${y} ${x-w/2+8} ${y} L${x+w/2-8} ${y} Q${x+w/2} ${y} ${x+w/2} ${y-6} L${x+w/2} ${y-h*.66} C${x+w/2} ${y-h*.80} ${x+w*.27} ${y-h*.80} ${x+w*.27} ${y-h*.90} L${x-w*.27} ${y-h*.90} C${x-w*.27} ${y-h*.80} ${x-w/2} ${y-h*.80} ${x-w/2} ${y-h*.66}Z`);
  M.cut(c,s,{color:g[0],to:g[1],lift:10,rough:.5,rim:1.4,paint:q=>{const f=o.fill||['#d9b36a','#8a5a24'],fy=y-h*(o.level||.42);M.cut(q,G.poly([[x-w/2-4,fy],[x-w*.1,fy-6],[x+w/2+4,fy+4],[x+w/2+4,y+4],[x-w/2-4,y+4]]),{color:f[0],to:f[1],lift:3,rough:.8});const r=rng(x|0);if(o.pills)for(let i=0;i<26;i++){q.save();q.translate(x+(r()-.5)*w*.92,fy+6+r()*(y-fy-8));q.rotate(r()*3);drawCap(q,w*.20,w*.085,i%2?'#3f7fd6':'#d8dce8',i%2?'#f5bd45':'#c9512f');q.restore()}else for(let i=0;i<130;i++){q.fillStyle=i%2?'rgba(255,246,214,.4)':'rgba(40,20,6,.3)';q.beginPath();q.arc(x+(r()-.5)*w,fy+r()*(y-fy),1+r()*2,0,7);q.fill()}
   q.fillStyle=lin(q,x-w/2,0,x+w/2,0,[[0,'rgba(255,255,255,.12)'],[.1,'rgba(255,255,255,.5)'],[.2,'rgba(255,255,255,.08)'],[.7,'rgba(6,10,26,.05)'],[.93,'rgba(6,10,26,.55)'],[1,'rgba(255,255,255,.18)']]);q.fillRect(x-w,y-h*1.1,w*2,h*1.2)}});
  if(o.label!==false){const lw=w*.72,lh=h*.27,ly=y-h*.48;M.cut(c,G.rrect(x-lw/2,ly,lw,lh,6),{color:'#f6e7c4',to:'#d3b27c',lift:4,rough:.6});M.lines(c,[G.rrect(x-lw/2+5,ly+5,lw-10,lh-10,4)[0]],{color:'#7a4a1c',w:1.6,a:.7});if(o.icon==='sun')facet(c,x,ly+lh/2,lh*.14,lh*.32,12,{lift:1,c:'#c98d28'});else if(o.icon==='moon')M.cut(c,G.add(G.ellipse(x,ly+lh/2,lh*.28,lh*.28,30),G.ellipse(x+lh*.11,ly+lh/2-lh*.05,lh*.23,lh*.23,30)),{color:'#3d6ab0',lift:1,rough:0});else for(let i=0;i<3;i++)M.lines(c,[[[x-lw*.3,ly+lh*(.32+i*.18)],[x+lw*(.3-(i%2)*.14),ly+lh*(.32+i*.18)]]],{color:'#5a3412',w:2,a:.55})}
  const L=o.lid||['#e2ae4e','#80500f'];M.cut(c,G.rrect(x-w*.32,y-h*.955,w*.64,h*.075,5),{color:L[0],to:L[1],lift:5,rough:.3});M.cut(c,G.ellipse(x,y-h*.985,w*.12,h*.05,24),{color:mix(L[0],'white',.2),to:L[1],lift:4,rough:.2})};
 // a brass name plate on two short links; it hangs from whatever it names
 const plate=(txt,o={})=>{const z=o.size||40,L=txt.split('\n'),w=Math.max(...L.map(l=>measure(l,z,700)))+z*1.45,h=z*1.12*L.length+z*.42,g=S.group(o),n=art(-w/2-8,-h/2-40,w+16,h+54,c=>{if(o.links!==false)for(const d of[-1,1])M.lines(c,[[[d*w*.32,-h/2-34],[d*w*.32,-h/2+6]]],{color:'#c08a2c',w:4,a:1});M.cut(c,G.rrect(-w/2,-h/2,w,h,12),{color:'#ffe6ae',to:'#d29a45',lift:8,rough:.4,rim:1.6});M.lines(c,[G.rrect(-w/2+6,-h/2+6,w-12,h-12,8)[0].concat([G.rrect(-w/2+6,-h/2+6,w-12,h-12,8)[0][0]])],{color:'#7a4a1c',w:1.6,a:.6});c.fillStyle='#2a1608';c.font=font(z,700);c.textAlign='center';c.textBaseline='alphabetic';L.forEach((l,i)=>c.fillText(l,0,(i-(L.length-1)/2)*z*1.12+z*.34))},{lift:12,res:1.5});g.add(n);return g};
 const P4=picture(4);{
  const t0=B.b4.t0,re=at('b4','review'),tw=at('b4','two'),sm=at('b4','small'),ad=at('b4','added'),pe=at('b4','penicillin'),tt=at('b4','treatment'),nc=at('b4','no'),df=at('b4','difference');
  const L0=P4.layer(-380),L1=P4.layer(-160),L2=P4.layer(0),L4=P4.layer(90);
  // the shelves, lit by one lamp
  L0.add(art(-120,440,1320,1000,c=>{wood(c,-120,440,1320,1000,'#5b371d','#2a170b',3,{v:1,g:13});for(let i=0;i<8;i++)M.lines(c,[[[-120+i*176,440],[-120+i*176,1440]]],{color:'#0d0603',w:5,a:.7,emboss:.2});
   const shelf=y=>{c.save();c.fillStyle=lin(c,0,y+24,0,y+90,[[0,'rgba(6,2,0,.7)'],[1,'rgba(6,2,0,0)']]);c.fillRect(-120,y+24,1320,70);c.restore();M.cut(c,G.rect(-140,y,1360,28),{color:'#a56c36',to:'#5c3515',lift:12,rough:.7,rim:1.4,paint:q=>wood(q,-140,y,1360,28,'#a56c36','#5c3515',y,{g:7,a:.4})})};
   shelf(886);const J=(x,w,h,o)=>jar(c,x,888,w,h,o);
   J(8,120,250,{glass:['#3c6fb4','#142c5a'],icon:'moon',fill:['#c9d6ee','#5d78ad']});J(138,104,206,{glass:['#b06a2c','#4a230b'],fill:['#f0c878','#a86a24']});J(262,118,262,{glass:['#4f8f8a','#173d3f'],pills:1,level:.5});J(388,98,190,{glass:['#8a94b4','#363e5c'],icon:'sun',fill:['#f6e3b2','#c09448']});J(692,100,196,{glass:['#b06a2c','#4a230b'],icon:'moon',fill:['#e8d6b0','#94693a']});J(818,120,258,{glass:['#3c6fb4','#142c5a'],pills:1,level:.46});J(944,102,214,{glass:['#4f8f8a','#173d3f'],icon:'sun',fill:['#f2d28a','#a86a24']});J(1068,118,250,{glass:['#a5493a','#481612'],fill:['#ecc9a0','#9c5a34']});
   shelf(1196);for(let i=0;i<5;i++){const x=-60+i*252;M.cut(c,G.rrect(x-112,960,224,224,8),{color:'#7a4a24',to:'#3f2310',lift:7,rough:.7,rim:1.3,paint:q=>wood(q,x-112,960,224,224,'#7d4c26','#43260f',i+20,{g:10})});M.lines(c,[G.rrect(x-94,978,188,188,6)[0].concat([G.rrect(x-94,978,188,188,6)[0][0]])],{color:'#1a0c04',w:4,a:.6,emboss:.4});M.cut(c,G.add(G.ellipse(x,1092,17,17,40),G.ellipse(x,1092,8,8,30)),{color:'#ffd97c',to:'#8e5a18',lift:6,rough:0});M.cut(c,G.rrect(x-46,1006,92,44,5),{color:'#f3e0b6',to:'#c49c62',lift:3,rough:.5})}
   c.fillStyle=rad(c,540,880,120,820,[[0,'rgba(255,190,96,.30)'],[.34,'rgba(120,60,20,.05)'],[.7,'rgba(14,6,4,.52)'],[1,'rgba(8,3,4,.86)']]);c.fillRect(-120,440,1320,1000)},{shadow:0,res:.9,blur:1.3}));
  const lamp=softGlow(540,820,560,'#ffb45a',.30);L1.add(lamp);
  // counter
  L1.add(art(-140,1238,1360,210,c=>{M.cut(c,G.rect(-160,1246,1400,58),{color:'#c58a4a',to:'#7a4a20',lift:16,rough:.6,rim:1.8,paint:q=>wood(q,-160,1246,1400,58,'#cf9553','#8a5626',41,{g:8,a:.42})});M.cut(c,G.rect(-160,1300,1400,170),{color:'#6a3f1e',to:'#2e190b',lift:7,rough:.6,rim:1.3,paint:q=>wood(q,-160,1300,1400,170,'#70441f','#321b0c',42,{g:9})});M.cut(c,G.rect(-160,1302,1400,15),{color:'#8a5628',to:'#4a2a10',lift:4,rough:.5});M.lines(c,[[[-160,1384],[1240,1384]]],{color:'#150903',w:4,a:.6,emboss:.35})},{lift:20}));
  const W=K.balance(S,{x:540,y:1002,s:1.12});L2.add(W);
  // what is weighed: the same treated tooth on both sides, one capsule each
  const load=(p,kind)=>{const g=S.group({y:200}),t=K.tooth(S,{kind:'premolar',x:-26,y:-106,s:.315,pulp:'cream'}),f=K.file(S,{x:-24,y:-50,s:.5,color:kind==='pen'?'gold':'steel'}),c=kind==='pen'?capsule(118,50,{x:60,y:-34,rot:-62}):capsule(118,50,{x:60,y:-34,rot:-62,A:'#dfe3ec',B:'#fbf7ee'});g.add(f,t,c);const k=p.kids.slice();p.add(g);p.kids=[k[0],g,k[1]];return{g,t,f,c}};
  const a=load(W.parts.left,'pen'),b=load(W.parts.right,'pla');
  const pa=plate('Penicillin',{y:348}),pb=plate('Placebo',{y:348});W.parts.left.add(pa);W.parts.right.add(pb);
  // the number hangs on the post like a shop sign
  const sign=S.group({x:540,y:842}),sg=art(-170,-30,340,350,c=>{for(const d of[-1,1])M.lines(c,[[[d*8,-26],[d*104,36]]],{color:'#d9a243',w:5,a:1});M.cut(c,G.rrect(-156,30,312,276,26),{color:'#e8b34e',to:'#7c4b14',lift:14,rough:.4,rim:1.6});M.foil(c,-156,30,312,276,{a:.4});M.cut(c,G.rrect(-144,42,288,252,18),{color:'#23407c',to:'#101f45',lift:0,rough:.4,rim:1,paint:q=>{for(let i=0;i<26;i++)M.lines(q,[[[-150,46+i*9],[150,46+i*9+Math.sin(i)*3]]],{color:i%2?'#6f93cd':'#060c22',w:1,a:.16})}});M.lines(c,[G.rrect(-134,52,268,232,12)[0]],{color:'#e8b34e',w:2.4,a:.85})},{lift:22,res:1.3}),n62=S.text('62',{size:172,color:'cream',y:134,thick:5,lift:10}),n2=S.text('people in\n2 trials',{size:38,color:'gold',y:240,lh:1.06,lift:4});sign.add(sg,n62,n2);
  const PV=S.group({px:540,py:640});PV.add(sign);L2.add(PV);PV.show(tw-.12);PV.set(-2,{y:-420,rot:4}).to(tw-.12,{y:0},.42,'bounce');for(let i=0,k=3;i<5;i++,k*=-.6)PV.to(tw+.32+i*.3,{rot:k},.3,'io');S.sfx(tw+.05,'thud',.8);n62.to(sm,{s:1.14},.13,'out').to(sm+.14,{s:1},.45,'spring');S.sfx(sm,'tick',.6);
  // two short stacks of paper: two small trials
  // penicillin goes in, the beam dips, then finds its level again
  a.c.show(pe-.18);a.c.set(-2,{y:-560,rot:-160}).to(pe-.18,{y:-34,rot:-62},.36,'in');b.c.show(pe+.32);b.c.set(-2,{y:-560,rot:-160}).to(pe+.32,{y:-34,rot:-62},.36,'in');S.sfx(pe+.17,'thud',.8);S.sfx(pe+.67,'thud',.6);
  W.tilt(pe+.16,-7.5,.32,'out');W.tilt(pe+.66,5,.42,'io');W.tilt(pe+1.08,-3,.42,'io');W.tilt(pe+1.5,1.8,.42,'io');W.tilt(Math.max(pe+1.92,nc),-1,.36,'io');W.tilt(Math.max(pe+2.28,nc+.36),.5,.34,'io');W.tilt(Math.max(pe+2.62,df),0,.5,'spring');
  const co=at('b4','Cochrane');[[a,co-.02,-6],[b,co+.34,5]].forEach(([q,t,k],i)=>{for(const n of[q.t,q.f]){const y=n===q.t?-106:-50;n.show(t-.3);n.set(-2,{y:y-620}).to(t-.3,{y},.3,'in');n.to(tt+i*.08,{y:y-12},.12,'out').to(tt+.12+i*.08,{y},.4,'bounce')}W.tilt(t,k,.3,'out');S.sfx(t,'thud',.7)});W.tilt(co+.66,-3,.36,'io');W.tilt(co+1.02,1.6,.34,'io');W.tilt(co+1.36,0,.4,'io');
  const zero=softGlow(540,700,150,'#ffe2a0',0);L4.add(zero);zero.to(df-.05,{a:.85},.2,'out').to(df+.4,{a:.45},.6,'io');S.sfx(df,'tick',.8);
  // glass in front, out of focus
  L4.add(art(930,1090,300,360,c=>jar(c,1088,1480,210,380,{glass:['#1a2c4c','#070d1c'],label:false,fill:['#22314e','#0a1224'],lid:['#3a2a16','#130b05']}),{blur:3.4}),art(-150,1200,280,260,c=>{M.cut(c,G.svg('M-120 1270 L96 1270 C100 1360 70 1440 40 1480 L-80 1480 C-120 1420 -130 1340 -120 1270Z'),{color:'#2b2019',to:'#0c0806',lift:8,rough:.8});M.cut(c,G.tf(G.rrect(-14,-150,28,190,13),{x:40,y:1270,rot:28}),{color:'#3a2a1e',to:'#120b07',lift:8,rough:.6})},{blur:3.2}));
  // cupboard doors close on the night and open on the shelves
  const door=v=>art(v<0?-80:540,440,620,1000,c=>{const x0=v<0?-80:540,cx=v<0?250:830;M.cut(c,G.rect(x0,440,620,1000),{color:'#2b4a86',to:'#12213f',lift:0,rough:.5,rim:1.8,paint:q=>wood(q,x0,440,620,1000,'#2f5192','#142650',v<0?8:9,{v:1,g:16,a:.3})});for(const[y,h]of[[600,300],[950,400]]){M.hole(c,G.rrect(cx-200,y,400,h,10),{color:'#1c3364',to:'#0e1a38',depth:9,rough:.4,paint:q=>{for(let r=20;r<330;r+=17)M.lines(q,[G.ellipse(cx,y+h/2,r,r*.8,80)[0]],{color:'#6f93cd',w:1.4,a:.22})}});M.lines(c,[G.rrect(cx-186,y+14,372,h-28,8)[0]],{color:'#e8b34e',w:3,a:.8})}
    if(v<0)facet(c,cx,750,60,104,16,{alt:.8,lift:6});else M.cut(c,G.add(G.ellipse(cx,750,92,92,80),G.ellipse(cx+26,738,76,76,80)),{color:'#f4f8ff',to:'#93b3e2',lift:7,rough:.4});M.cut(c,G.add(G.ellipse(v<0?488:592,940,24,34,40),G.ellipse(v<0?488:592,940,12,21,40)),{color:'#ffdf8c',to:'#a2641a',lift:9,rough:0})},{lift:26,px:v<0?-80:1160,res:.9});
  const DG=S.group({order:-338}),d1=door(-1),d2=door(1);DG.add(d1,d2);DG.show(t0-.34);DG.hide(t0+.62);for(const d of[d1,d2]){d.set(-2,{flip:88,shade:.3});d.to(t0-.34,{flip:0,shade:0},.3,'in');d.to(t0+.06,{flip:87,shade:.35},.54,'io')}S.sfx(t0-.3,'whoosh',.7);S.sfx(t0-.05,'thud',.9);S.sfx(t0+.1,'slide',.5);
  P4.show(t0-.03);P3.hide(t0-.03);P4.to(t0,{s:1.06},.01).to(t0+.04,{s:1},.9,'out');
  S.jar=jar;
 }

 // ================= picture 5: the drawer for the abscess that waits is empty; the advice rests on experts' hands =================
 const P5=picture(5);{
  const t0=B.b5.t0,wt=at('b5','waits'),no=at('b5','no'),pl=at('b5','placebo'),tr=at('b5','trials'),th=at('b5','That',1),ex=at('b5','expert'),ju=at('b5','judgment');
  const L0=P5.layer(0),L1=P5.layer(0),L2=P5.layer(26),L3=P5.layer(46);
  const ZX=540,ZY=900,zero=(a=0)=>G.add(G.rrect(ZX-170+a,ZY-216+a,340-2*a,432-2*a,170-a),G.rrect(ZX-74-a,ZY-120-a,148+2*a,240+2*a,74+a));
  const box=art(-120,470,1320,980,c=>{wood(c,-120,470,1320,980,'#5b371d','#2a170b',5,{g:12});
   M.cut(c,G.rect(22,540,1036,830),{color:'#a96f38',to:'#6b3f1b',lift:18,rough:.6,rim:2,paint:q=>{wood(q,22,540,60,830,'#b57a40','#7a4a20',11,{v:1,g:8});wood(q,998,540,60,830,'#b57a40','#6b3f1b',12,{v:1,g:8});wood(q,22,540,1036,64,'#b57a40','#8a5626',13,{g:8});wood(q,22,1290,1036,84,'#c08546','#7a4a20',14,{g:9});
     // dovetails
     for(const x of[22,998])for(let i=0;i<5;i++)M.cut(q,G.poly(x<100?[[x,640+i*140],[x+60,626+i*140],[x+60,694+i*140],[x,680+i*140]]:[[x+60,640+i*140],[x,626+i*140],[x,694+i*140],[x+60,680+i*140]]),{color:'#d29a58',to:'#93602c',lift:3,rough:.3,rim:.9})}});
   M.hole(c,G.rrect(84,604,912,686,10),{color:'#1d3872',to:'#0f1f47',depth:34,rough:.4,sh:.9,paint:q=>{
     // the lining: moons and stars pressed into blue paper
     for(let j=0;j<8;j++)for(let i=0;i<11;i++){const x=110+i*88+(j%2)*44,y=640+j*88;if((i+j)%2){M.cut(q,G.add(G.ellipse(x,y,17,17,40),G.ellipse(x+7,y-4,13.4,13.4,40)),{color:'#3f68b4',to:'#2a4b8c',lift:1.4,rough:0,rim:.7,a:.85})}else facet(q,x,y,3,11,4,{lift:1.2,c:'#3f68b4'})}
     q.fillStyle=rad(q,540,900,80,640,[[0,'rgba(130,176,250,.28)'],[.6,'rgba(20,40,90,0)'],[1,'rgba(3,6,22,.65)']]);q.fillRect(84,604,912,686)}});
   // the figure is cut right through the floor
   for(let i=3;i>0;i--)M.cut(c,zero(-i*7),{color:['#4d7bd0','#3b66b6','#2b519a'][3-i],to:['#3259a4','#254a8c','#1c3b76'][3-i],lift:5,rough:.5,rim:1.4});
   M.hole(c,zero(0),{color:'#060a1a',to:'#02040c',depth:26,rough:.4,sh:.95,lip:'rgba(214,230,255,.95)',paint:q=>{q.fillStyle=lin(q,0,ZY-240,0,ZY+240,[[0,'rgba(0,0,0,.5)'],[1,'rgba(52,86,158,.34)']]);q.fillRect(200,600,700,700);for(let i=0;i<9;i++)M.lines(q,[[[300,ZY-190+i*52],[780,ZY-196+i*52]]],{color:'#2c4a8c',w:2,a:.22})}});
   // a small web says how long nobody has looked in here
   const W=[],o=[992,608];for(let i=0;i<7;i++){const a=(92+i*14.5)*R;W.push([o,pol(o[0],o[1],a,150-Math.abs(i-3)*7)])}for(let k=1;k<6;k++){const p=[];for(let i=0;i<7;i++){const a=(92+i*14.5)*R,r=k*25-(i%2)*4;p.push(pol(o[0],o[1],a,r));if(i<6)p.push(pol(o[0],o[1],a+7.2*R,r*.9))}W.push(p)}M.lines(c,W,{color:'#dfe9ff',w:1.5,a:.62});
   M.cut(c,G.rect(22,1290,1036,84),{color:'#c98e4e',to:'#7a4a20',lift:20,rough:.6,rim:2,paint:q=>wood(q,22,1290,1036,84,'#d09756','#7f4e23',14,{g:8})})},{lift:30});
  L0.add(box);
  // the cut-out falls away like a trapdoor
  const plug=S.paper(zero(1),{color:'#24468a',to:'#152c60',lift:4,thick:2,plies:0,py:ZY-216,paint:c=>{for(let j=0;j<7;j++)for(let i=0;i<6;i++){const x=374+i*88+(j%2)*44-22,y=728+j*88;facet(c,x,y,3,11,4,{lift:1.2,c:'#3f68b4'})}}});L1.add(plug);plug.to(no-.02,{fold:86,shade:.75},.34,'in');plug.hide(no+.32);S.sfx(no,'slide',.7);S.sfx(no+.3,'thud',.9);
  const puff=S.group({x:ZX,y:ZY+30});for(let i=0;i<14;i++){const r=rng(i+70),a=r()*TAU,n=S.paper(G.blob(0,0,5+r()*8,4+r()*6,{seed:i,amp:.2}),{color:'#a9bfe6',lift:3,thick:0,plies:0});puff.add(n);n.show(no+.26);n.set(-2,{x:Math.cos(a)*120,y:Math.sin(a)*170,a:.9}).to(no+.26,{x:Math.cos(a)*(250+r()*120),y:Math.sin(a)*(230+r()*60)-40,a:0},1+r()*.5,'out')}L1.add(puff);
  const la=plate('placebo trials\nwithout treatment',{x:540,y:1205,size:46,links:false});L1.add(la);la.from(pl-.06,{y:1420,rot:-5},.4,'back');S.sfx(pl+.1,'thud',.6);la.to(tr,{s:1.05},.12,'out').to(tr+.13,{s:1},.4,'spring');
  // a moth is all that comes out
  const mo=S.group({}),wing=(m,big)=>{const n=art(m<0?-74:-6,-70,80,140,c=>{const f=s=>G.tf(G.svg(s),{sx:m,sy:1});M.cut(c,f('M2 0C10 -40 44 -66 66 -58C74 -40 60 -8 40 4C24 10 8 8 2 0Z'),{color:'#e9d3aa',to:'#a87a44',lift:5,rough:.5,rim:1.3,paint:q=>{M.lines(q,[f('M4 -2C20 -26 40 -44 62 -54Z')[0].slice(0,9),f('M4 0C24 -14 44 -26 62 -34Z')[0].slice(0,9)],{color:'#6b4420',w:2,a:.6});M.cut(q,G.ellipse(m*44,-36,9,9,20),{color:'#6b4420',to:'#3a220f',lift:1,rough:0});M.cut(q,G.ellipse(m*44,-36,4,4,14),{color:'#ffe9b8',lift:0,rough:0})}});M.cut(c,f('M2 4C16 6 40 10 46 30C44 52 24 58 12 44C6 32 2 18 2 4Z'),{color:'#d9ba86',to:'#8f6233',lift:5,rough:.5,rim:1.2})},{lift:8,res:1.6});return n},w1=wing(-1),w2=wing(1),bo=art(-14,-44,28,92,c=>{M.cut(c,G.svg('M0 -30C8 -26 9 -8 8 8C7 26 4 40 0 44C-4 40 -7 26 -8 8C-9 -8 -8 -26 0 -30Z'),{color:'#c79a5c',to:'#6b4420',lift:5,rough:.6,rim:1.2});for(let i=0;i<5;i++)M.lines(c,[[[-8,-8+i*10],[8,-8+i*10]]],{color:'#3a220f',w:2,a:.5});M.lines(c,[bez([-2,-28],[-6,-36],[-10,-38],[-12,-42],8),bez([2,-28],[6,-36],[10,-38],[12,-42],8)],{color:'#3a220f',w:2})},{lift:7,res:1.6});mo.add(w1,w2,bo);L3.add(mo);mo.show(no+.1);
  follow(mo,no+.1,1.5,bez([ZX,ZY+60],[ZX+330,ZY-60],[ZX-120,ZY-250],[ZX+470,ZY-420],30),{n:18,rot:false,s:[.5,1.35]});mo.set(-2,{x:ZX,y:ZY+60,s:.5,rot:20});mo.to(no+.1,{rot:-14},.5,'io').to(no+.6,{rot:26},.5,'io').to(no+1.1,{rot:52},.5,'io');mo.hide(no+1.7);for(let t=no+.1;t<no+1.7;t+=.14)for(const w of[w1,w2])w.to(t,{flip:62},.07,'io').to(t+.07,{flip:4},.07,'io');
  // the advice comes down over the gap, and nothing carries it
  const H=S.group({x:540,y:ZY-6}),md=medal({s:1.12},'yes');H.add(md);L3.add(H);H.show(th-.08);H.set(-2,{y:300,s:1.5}).to(th-.08,{y:ZY-6,s:1},.5,'out');S.sfx(th,'whoosh',.6);
  for(let t=th+.45,k=6;t<ex+.05;t+=.2,k*=-1)H.to(t,{rot:k,x:540+k*1.6,s:.95},.2,'io');H.to(ex+.12,{rot:0,x:540,s:1},.22,'out');
  // hands: sleeve, cuff, palm and fingers under the rim, thumb over it
  const hand=(skin,cloth,kind)=>{const dk=mix(skin,'#5a2414',.34),lt=mix(skin,'#fff2dc',.3),fing=(c,pts,w)=>{M.cut(c,G.strip(pts,w),{color:mix(skin,'#fff2dc',.12),to:mix(skin,dk,.5),lift:5,rough:.3,rim:1.2});const e=pts[pts.length-1],q=pts[pts.length-2];M.cut(c,G.ellipse(e[0],e[1],w[w.length-1]*.5,w[w.length-1]*.5,24),{color:mix(skin,'#fff2dc',.12),to:mix(skin,dk,.4),lift:0,rough:0,rim:0})};
   const under=art(-120,-240,240,800,c=>{for(let i=0;i<4;i++){const x=-45+i*30;fing(c,[[x,-70],[x*1.12,-130],[x*1.2,-176+Math.abs(i-1.4)*10]],[33,31,27])}
     M.cut(c,G.smooth([[-46,92],[-50,40],[-64,-6],[-66,-60],[-52,-98],[0,-108],[52,-98],[66,-64],[64,-10],[50,40],[46,92]]),{color:lt,to:mix(skin,dk,.35),lift:9,rough:.5,rim:1.6,paint:q=>{M.lines(q,[bez([-50,-30],[-20,-62],[22,-60],[56,-44]),bez([-56,0],[-18,-30],[20,-26],[34,40]),bez([-34,-84],[-30,-30],[-22,8],[-26,60])],{color:dk,w:3,a:.42,emboss:.35,taper:.6});q.fillStyle=lin(q,-60,0,66,0,[[0,'rgba(255,240,220,.18)'],[.55,'rgba(120,50,30,0)'],[1,'rgba(90,30,20,.32)']]);q.fillRect(-120,-140,240,260)}});
     M.cut(c,G.poly([[-62,70],[62,70],[78,560],[-78,560]]),{color:cloth[0],to:cloth[1],lift:14,rough:.7,rim:1.7,paint:q=>{M.lines(q,[[[-30,90],[-38,300],[-34,560]],[[18,120],[26,330],[20,560]],[[46,100],[52,240],[58,420]]],{color:'#0a1230',w:5,a:.22,emboss:.25,taper:.5});if(kind==='scrub')M.lines(q,[[[-70,102],[70,102]]],{color:'#0a1230',w:2.4,a:.4,emboss:.4})}});
     M.cut(c,G.rrect(-70,62,140,44,8),{color:mix(cloth[0],'white',.16),to:mix(cloth[1],'white',.05),lift:8,rough:.5,rim:1.6});if(kind==='coat')for(const y of[84])M.cut(c,G.ellipse(44,y,8,8,20),{color:'#f4d27c',to:'#a2641a',lift:3,rough:0})},{lift:16,res:1.1}),
   thumb=art(-110,-230,220,290,c=>{const T0=G.smooth([[34,24],[26,-10],[36,-58],[36,-98],[24,-136],[15,-164],[20,-184],[34,-188],[46,-176],[56,-148],[72,-108],[82,-62],[80,-16],[64,22],[48,34]]);M.cut(c,T0,{color:mix(skin,'#fff2dc',.16),to:mix(skin,dk,.45),lift:7,rough:.4,rim:1.4,paint:q=>{q.fillStyle=lin(q,16,0,84,0,[[0,'rgba(255,244,226,.28)'],[.5,'rgba(120,50,30,0)'],[1,'rgba(90,30,20,.30)']]);q.fillRect(-20,-200,130,250)}});M.cut(c,G.tf(G.ellipse(0,0,10,14,24),{x:31,y:-174,rot:-26}),{color:'#fff1e4',to:'#e6bfa8',lift:2,rough:0,rim:1});M.lines(c,[bez([45,-120],[54,-116],[62,-118],[66,-122],8),bez([44,-128],[52,-124],[60,-126],[64,-130],8)],{color:dk,w:2.4,a:.45})},{lift:12,res:1.1});return{under,thumb}};
  const HU=S.group({}),HT=S.group({});L2.add(HU);L3.add(HT);L3.kids=[mo,H,HT];
  [[-57,'#f0c6a0',['#f2f5fb','#b9c6dc'],'coat',1],[57,'#8f5a3a',['#3f9d95','#1c5a58'],'scrub',-1],[-126,'#c98d5e',['#3f73c4','#1d3f86'],'scrub',1],[126,'#e2ab82',['#f2f5fb','#b9c6dc'],'coat',-1]].forEach(([rot,skin,cloth,kind,mir],i)=>{const h=hand(skin,cloth,kind),a=(rot+90)*R,far=640,nearR=172*1.12+128,t=ex-.10+i*.07;for(const[n,grp]of[[h.under,HU],[h.thumb,HT]]){const g=S.group({x:540,y:ZY-6,rot}),m=S.group({});m.add(n);g.add(m);grp.add(g);m.set(-2,{y:nearR+far,sx:mir});g.show(t-.02);m.to(t,{y:nearR},.36,'out');m.to(ju,{y:nearR-6},.12,'out').to(ju+.13,{y:nearR},.4,'spring')}});
  S.sfx(ex-.08,'slide',.7);S.sfx(ex+.2,'tap',.8);S.sfx(ex+.3,'tap',.6);md.to(ju,{s:1.18},.13,'out').to(ju+.14,{s:1.12},.45,'spring');S.sfx(ju,'pop',.6);
  // the drawer is pulled towards us
  P5.show(t0-.32);P5.set(-2,{y:900}).to(t0-.32,{y:0},.55,'out');P4.to(t0-.32,{s:1.05},.5,'io');P4.hide(t0+.3);S.sfx(t0-.3,'slide',.9);S.sfx(t0+.2,'thud',.6);
  box.to(wt,{y:-5},.1,'out').to(wt+.11,{y:0},.35,'bounce');S.hand=hand;
 }

 // ================= picture 6: a hundred capsules in foil, sixty-six turn; the watch is chained to the sheet =================
 const P6=picture(6);{
  const t0=B.b6.t0,we=at('b6','Welsh'),two=at('b6','two-thirds'),wi=at('b6','without'),sp=at('b6','spreading'),ti=at('b6','Time'),lk=at('b6','linked');
  const L0=P6.layer(-200),L1=P6.layer(0,{px:540,py:1000}),L2=P6.layer(40);
  L0.add(art(-120,440,1320,1000,c=>{wood(c,-120,440,1320,1000,'#28406f','#101b38',7,{g:15,a:.28})},{shadow:0,res:.7}));
  const X0=120,DX=92,Y0=856,DY=46.5,CW=79,CH=34;
  const sheet=art(-40,600,1160,860,c=>{const f=G.rrect(-10,622,1100,800,34);M.cut(c,f,{color:'#dfe6ef',to:'#8d9bb0',lift:18,rough:.5,rim:2.2,paint:q=>{M.foil(q,-10,622,1100,800,{a:.55,angle:-24});for(let i=0;i<150;i++)M.lines(q,[[[-10+i*7.6,622],[-10+i*7.6,1430]]],{color:i%2?'#ffffff':'#4a5a76',w:1,a:.13});for(let i=0;i<110;i++)M.lines(q,[[[-10,622+i*7.6],[1100,622+i*7.6]]],{color:i%2?'#ffffff':'#4a5a76',w:1,a:.13})}});
   // the maker's stamp: small teeth and capsules pressed into the foil
   for(let j=0;j<3;j++)for(let i=0;i<13;i++){const x=28+i*86+(j%2)*43,y=658+j*62;if((i+j)%2){c.save();c.translate(x,y);c.rotate(-.5);M.hole(c,G.rrect(-19,-8.5,38,17,8.5),{color:'#b9c6d8',to:'#d6dfea',depth:2.4,rough:0,sh:.5,lip:'rgba(255,255,255,.75)',tex:.1});M.lines(c,[[[0,-8],[0,8]]],{color:'#6d7f9c',w:1.6,a:.6});c.restore()}else M.hole(c,G.tf(G.svg(D.lowerMolar),{x,y:y+6,s:.085}),{color:'#b9c6d8',to:'#d6dfea',depth:2.4,rough:0,sh:.5,lip:'rgba(255,255,255,.75)',tex:.1})}
   M.lines(c,[[[-20,824],[1100,824]]],{color:'#51617d',w:3,a:.7,emboss:.7});for(let i=0;i<46;i++){c.fillStyle='rgba(50,64,92,.5)';c.beginPath();c.arc(12+i*23.4,824,2.6,0,7);c.fill()}
   for(let j=0;j<10;j++)for(let i=0;i<10;i++){const x=X0+i*DX+10,y=Y0+j*DY+4;M.hole(c,G.rrect(x-CW/2-5,y-CH/2-5,CW+10,CH+10,(CH+10)/2),{color:'#66789a',to:'#a9b7cc',depth:6,rough:0,sh:.8,lip:'rgba(255,255,255,.95)',tex:.25})}},{lift:26,res:1.1});
  L1.add(sheet);
  // exactly 100 capsules; 66 of them turn over from steel to gold, top to bottom
  const bakeCap=(A,Bc)=>{const k=1.5*LO,cv=createCanvas(Math.ceil(96*k),Math.ceil(52*k)),c=cv.getContext('2d');c.scale(k,k);c.translate(48,26);drawCap(c,CW,CH,A,Bc);return cv};let cA,cB;const T66=66,ord=(()=>{const r=rng(12),o=[...Array(100)].map((_,i)=>[i,Math.floor(i/10)*1.0+r()*2.2]);const first=o.slice(0,T66),rest=o.slice(T66);return{when:new Map(first.sort((a,b)=>a[1]-b[1]).map(([i],k)=>[i,k])),rest}})();
  const caps=S.dyn((c,t)=>{cA=cA||bakeCap('#8fa3bf','#c4d0e0');cB=cB||bakeCap('#d8442f','#ffc544');for(let i=0;i<100;i++){const x=X0+(i%10)*DX+10,row=Math.floor(i/10),y=Y0+row*DY+4,k=ord.when.get(i),ta=we-.16+row*.062+(i%10)*.014,ua=clamp((t-ta)/.22);if(ua<=0)continue;const inn=1+Math.sin(ua*Math.PI)*.34;let u=k===undefined?0:clamp((t-two-k*.0135)/.30),sy=Math.abs(Math.cos(u*Math.PI)),up=Math.sin(u*Math.PI);if(k!==undefined&&t>wi&&t<wi+.8){const q=clamp((t-wi-(i%10)*.028)/.3);up+=Math.sin(q*Math.PI)*.35}c.save();c.translate(x,y-up*12);c.globalAlpha=Math.min(1,ua*3);c.scale((1+up*.14)*inn,Math.max(.03,u>0&&u<1?sy:1)*(1+up*.1)*inn);c.drawImage(u>=.5?cB:cA,-48,-26,96,52);c.restore()}});
  L1.add(caps);
  // clear domes over them
  L1.add(art(-40,840,1160,560,c=>{for(let j=0;j<10;j++)for(let i=0;i<10;i++){const x=X0+i*DX+10,y=Y0+j*DY+4;c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.6;c.beginPath();c.roundRect(x-CW/2-4,y-CH/2-4,CW+8,CH+8,(CH+8)/2);c.stroke();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(x-CW*.30,y-CH*.42);c.lineTo(x+CW*.10,y-CH*.42);c.stroke()}},{shadow:0,res:1}));
  // the count is pressed into the foil
  const num=S.counter({size:190,color:'rust',suffix:'%',x:270,y:722,thick:6,lift:12,weight:800}),lab=S.text('no evidence\nof spread',{size:52,color:'navy',align:'left',x:500,y:722,lh:1.1,lift:6});L1.add(num,lab);
  for(let i=0;i<10;i++)S.sfx(we-.1+i*.062,'tick',.3);num.show(two-.05);num.set(-2,{v:0}).to(two,{v:66},1.15,'out');num.to(two+1.15,{s:1.07},.12,'out').to(two+1.28,{s:1},.4,'spring');S.sfx(two,'slide',.6);for(let i=0;i<9;i++)S.sfx(two+.05+i*.12,'tick',.35);S.sfx(two+1.15,'thud',.7);lab.from(wi-.05,{x:600,a:0},.35,'out');
  const gl=S.dyn((c,t)=>{const u=((t-t0)/5.2)%1,x=lerp(-500,1500,u);c.save();c.beginPath();c.rect(-10,622,1100,800);c.clip();c.globalCompositeOperation='screen';c.globalAlpha=.5;c.fillStyle=lin(c,x,900,x+300,1000,[[0,'rgba(255,255,255,0)'],[.5,'rgba(255,255,255,.55)'],[1,'rgba(255,255,255,0)']]);c.fillRect(-10,600,1100,840);c.restore()});L1.add(gl);
  // time pressure: a pocket watch swings in on its chain, and the chain is hooked to the sheet
  const WX=828,WY=1112,WG=S.group({x:WX,y:470}),ck=K.clock(S,{x:0,y:WY-470,s:.86}),bow=art(-60,WY-470-292,120,150,c=>{M.cut(c,G.add(G.ellipse(0,WY-470-240,34,36,60),G.ellipse(0,WY-470-240,21,23,50)),{color:'#ffdf8c',to:'#9a5e18',lift:7,rough:0,rim:1.5});M.cut(c,G.rrect(-21,WY-470-212,42,36,8),{color:'#e8b34e',to:'#7c4b14',lift:6,rough:.2,rim:1.4});for(let i=0;i<5;i++)M.lines(c,[[[-15+i*7.5,WY-470-208],[-15+i*7.5,WY-470-182]]],{color:'#5a3206',w:2,a:.5})},{lift:14,res:1.3});
  const slice=S.dyn((c,t)=>{const u=clamp((t-ti-.1)/1.5),a0=-Math.PI/2-1.35,a1=a0+1.35*u;c.save();c.translate(0,WY-470);c.scale(.86,.86);c.globalAlpha=.62;c.fillStyle='#e6464f';c.beginPath();c.moveTo(0,0);c.arc(0,0,150,a1,-Math.PI/2);c.closePath();c.fill();c.restore()});
  WG.add(cord(520,{y:WY-470-280,s:1.15}),bow,ck,slice);L2.add(WG);WG.show(ti-.3);WG.set(-2,{rot:-62}).to(ti-.3,{rot:7},.46,'io').to(ti+.16,{rot:-4.5},.42,'io').to(ti+.58,{rot:2.6},.42,'io').to(ti+1,{rot:0},.4,'io');S.sfx(ti-.25,'whoosh',.8);
  ck.parts.min&&ck.parts.min.set(-2,{rot:-77}).to(ti+.1,{rot:0},1.5,'lin');ck.parts.hour&&ck.parts.hour.set(-2,{rot:-32}).to(ti+.1,{rot:-26},1.5,'lin');for(let i=0;i<7;i++)S.sfx(ti+.1+i*.22,'tick',.6);
  const link=[[WX-70,WY+150],[WX-190,WY+214],[WX-340,WY+176],[WX-470,WY+206],[WX-560,WY+150]].map(p=>p),chain=S.dyn((c,t)=>{const u=clamp((t-lk+.12)/.34),e=1-Math.pow(1-u,3),q=clamp((t-lk-.2)/.24),sag=lerp(1,.12,q*q*(3-2*q));const A0=[WX-96,WY+104],A1=[58,1318],N=44;for(let i=0;i<=N*e;i++){const k=i/N,x=lerp(A0[0],A1[0],k),y=lerp(A0[1],A1[1],k)+Math.sin(k*Math.PI)*120*sag,k2=(i+1)/N,x2=lerp(A0[0],A1[0],k2),y2=lerp(A0[1],A1[1],k2)+Math.sin(k2*Math.PI)*120*sag;c.save();c.translate(x,y);c.rotate(Math.atan2(y2-y,x2-x));c.lineWidth=5;c.strokeStyle='rgba(8,14,34,.45)';c.beginPath();c.ellipse(3,6,11,i%2?2.4:6,0,0,7);c.stroke();c.strokeStyle=i%2?'#a86a1c':'#ffd97c';c.beginPath();c.ellipse(0,0,11,i%2?2.4:6,0,0,7);c.stroke();c.restore()}});
  L2.add(chain);L2.kids=[chain,WG];chain.show(lk-.12);S.sfx(lk-.1,'slide',.7);S.sfx(lk+.3,'tap',.9);
  const eye=art(10,1270,96,96,c=>{M.cut(c,ring(58,1318,26,11),{color:'#ffdf8c',to:'#9a5e18',lift:6,rough:0,rim:1.5})},{lift:10,res:1.3});L1.add(eye);
  L1.to(lk+.26,{rot:1.6,x:10},.12,'out').to(lk+.38,{rot:.5,x:3},.5,'spring');
  // the sheet slides in over the drawer
  P6.show(t0-.32);P6.set(-2,{x:1140,rot:5}).to(t0-.32,{x:0,rot:0},.55,'out');P5.hide(t0+.3);S.sfx(t0-.3,'slide',.9);S.sfx(t0+.18,'tap',.5);
 }

 // ================= picture 7: a pulpitis at arm's length. The dial turns from day to night, the answer does not turn =================
 const P7=picture(7);{
  const t0=B.b7.t0,pu=at('b7','pulpitis'),an=at('b7','answer'),fl=at('b7','flip'),no=at('b7','No'),ab=at('b7','antibiotic'),ev=at('b7','even'),wt=at('b7','waits');
  const WX=742,WY=1070,TX7=404,TY7=1318,K7=2.2,AXX=868,AXY=802;
  const L0=P7.layer(-360),L1=P7.layer(-120),L2=P7.layer(0),L3=P7.layer(40),L4=P7.layer(90);
  // a full wheel this time: day on top, night below
  const dx=AXX-WX,dy=AXY-WY,wheel=art(-760,-760,1520,1520,c=>{M.cut(c,G.ellipse(0,0,752,752,200),{color:'#e8b34e',to:'#7c4b14',lift:0,rough:.3});M.cut(c,G.ellipse(0,0,724,724,200),{color:'#3a2410',lift:0,rim:.6,rough:0});for(let i=0;i<144;i++){const a=i/144*TAU,b=i%4===0;M.lines(c,[[pol(0,0,a,728),pol(0,0,a,b?748:738)]],{color:'#4a2a08',w:b?4:2,a:.8,emboss:true})}
   const half=(night)=>{c.save();if(night)c.rotate(Math.PI);c.beginPath();c.arc(0,0,720,Math.PI,TAU);c.closePath();c.clip();if(!night){c.fillStyle=rad(c,dx,dy,60,900,[[0,'#ffdf90'],[.3,'#f7b550'],[.6,'#df803b'],[1,'#96402e']]);c.fillRect(-760,-760,1520,800);for(let i=0;i<34;i++){const a=i/34*TAU+.04,h=TAU/34*.27;M.cut(c,[[pol(dx,dy,a-h*.6,200),pol(dx,dy,a-h,1300),pol(dx,dy,a+h,1300),pol(dx,dy,a+h*.6,200)]],{color:i%2?'#ffcf72':'#f7a94a',to:i%2?'#ef9a45':'#cf6a34',lift:6,sh:.35,rough:.6,rim:.9,a:.86})}for(const[r,v]of[[300,'#f49a3a'],[268,'#ffc055']])M.cut(c,G.ellipse(dx,dy,r,r,140),{color:v,to:mix(v,'rust',.2),lift:8,rough:.7});facet(c,dx,dy,190,262,28,{alt:.88,lift:7,in:160,c:'#f2b63f'});cloud(c,dx+170,-70,110,['#fff0d2','#ffdca6','#f8c07a']);cloud(c,dx-250,-60,120,['#ffe7bd','#ffd495','#f7b569'])}
    else{c.fillStyle=rad(c,dx,dy,60,900,[[0,'#4f86d2'],[.26,'#2c56a2'],[.6,'#18306c'],[1,'#0b1434']]);c.fillRect(-760,-760,1520,800);[520,440,370,310,262].forEach((r,i)=>M.cut(c,G.blob(dx,dy,r,r,{seed:i+3,amp:.02,lobes:7}),{color:['#1d3a7e','#24468f','#2c55a4','#376ab8','#4c84cf'][i],to:['#142a5f','#1a3573','#224387','#2c569b','#3b70b6'][i],lift:8,rough:.9}));const r=rng(19),st=[];for(let i=0;i<300&&st.length<34;i++){const x=-560+r()*1140,y=-680+r()*640;if(Math.hypot(x,y)>690||Math.hypot(x-dx,y-dy)<250||st.some(q=>Math.hypot(q[0]-x,q[1]-y)<74))continue;st.push([x,y,8+r()*r()*20])}stars(c,st);M.cut(c,G.add(G.ellipse(dx,dy,226,226,140),G.ellipse(dx+24,dy-22,194,194,140)),{color:'#f4f8ff',to:'#93b3e2',lift:9,rough:.5});cloud(c,dx+170,-70,110,['#7aaaea','#5489d4','#3a6ab6']);cloud(c,dx-250,-60,120,['#5e93dc','#4377c4','#2f5ba6'])}c.restore()};half(false);half(true)},{shadow:0,res:.85,x:WX,y:WY});
  L0.add(wheel);
  // jaw round the tooth, cropped
  const mol=dense(G.tf(G.svg(D.lowerMolar),{x:TX7,y:TY7,s:K7})[0],10);
  L1.add(art(-120,1130,1320,330,c=>{const X=[...Array(68)].map((_,i)=>-130+i*20),gy=x=>1212+26*Math.sin((x-880)/120)+(x<0?20:0)-34*Math.exp(-(((x-842)/34)**2)),by=x=>gy(x)+106;const u=(f,y1=1500)=>[[...X.map(x=>[x,f(x)]),[1220,y1],[-130,y1]]];M.cut(c,u(by),{color:'#fff3d8',to:'#dcb67c',lift:9,rough:.9,rim:1.6});clip(c,u(x=>by(x)+26),q=>sponge(q,560,1300,1220,1480,17,(x,y)=>{const a=y-by(x)-44,b=near(mol,x,y)-46;return a<0||b<0||inP(mol,x,y)?0:lerp(34,80,clamp(Math.min(a,b)/120))},{strut:10,tries:3000}));
   clip(c,u(x=>by(x)+2),q=>{M.cut(q,G.offset([mol],30),{color:'#fff6de',to:'#e8c990',lift:6});M.hole(q,G.offset([mol],14),{color:'#7a3526',to:'#3d1812',depth:8,rough:.3})});
   M.cut(c,[[...X.map(x=>[x,gy(x)]),...[...X].reverse().map(x=>[x,by(x)+14+6*Math.sin(x/40)])]],{color:'#eaa3a8',to:'#b4495a',lift:12,rough:.9,rim:1.9,paint:q=>{const r=rng(4);for(let i=0;i<1500;i++){const x=560+r()*640,y=gy(x)+24+r()*78;q.fillStyle=i%2?'rgba(120,28,46,.28)':'rgba(255,228,222,.42)';q.beginPath();q.ellipse(x,y,2+r()*2,1.6+r()*1.4,0,0,7);q.fill()}for(let i=0;i<6;i++)M.vessels(q,{from:[880+i*56,by(880)+8],dir:-90,len:56,w:6,color:i%3===1?'#4a62b8':'#c22f3c',seed:i+3,depth:4,spread:1.4,lift:2})}});M.cut(c,[[...X.map(x=>[x,gy(x)]),...[...X].reverse().map(x=>[x,gy(x)+24])]],{color:'#f9c3c2',to:'#dd8389',lift:5,rough:.9,rim:1.6})},{lift:20}));
  // the crown, larger than the stage, its pulp swollen and red
  const tooth=K.tooth(S,{kind:'lowerMolar',x:TX7,y:TY7,s:K7,pulp:'red'});for(const n of[tooth.parts.outer,tooth.parts.dentin,tooth.parts.pulp])n.o.res=2.2;const TG=S.group({px:TX7,py:1200});TG.add(tooth);L2.add(TG);
  const PX=TX7,PY=TY7-118*K7,g1=softGlow(PX,PY,430,'#ff5a3a',.55),g2=softGlow(PX,PY+10,230,'#ffb09a',.35);L2.add(g1,g2);
  // caries: a small break in the enamel over the fissure, a wide undermined front along the junction, a cone that points at the pulp horn
  const CAR=G.svg('M226 640C232 690 240 716 236 742C228 768 196 776 164 784C132 792 112 806 116 826C120 846 146 852 160 872C176 896 184 924 200 950C216 930 226 906 252 886C284 862 336 858 366 840C388 824 372 804 350 794C330 784 322 764 326 742C328 716 338 690 346 640Z')[0],ragg=(d,am,sd,fq=1)=>{const p=dense(d?G.offset([dense(CAR,9)],d)[0]:CAR,5),nn=normals(p),N1=noise1(sd),N2=noise1(sd+5);let L=0;return[p.map(([x,y],i)=>{const k=am*(N1(i*.11*fq)*1.1+N2(i*.41*fq)*.6);return[x+nn[i][0]*k,y+nn[i][1]*k]})]};
  L2.add(art(60,600,360,380,c=>clip(c,[mol],u=>{
   M.cut(u,ragg(22,5,3),{color:'#e2bd7e',to:'#b98849',lift:2,rough:.4,rim:.9,a:.9});M.cut(u,ragg(11,6,8),{color:'#c08a48',to:'#8a5526',lift:3,rough:.5,rim:1});
   M.hole(u,ragg(0,8,14),{color:'#8a5226',to:'#4f2a12',depth:12,rough:.8,lip:'rgba(255,232,190,.75)',paint:q=>{const L=[];for(let i=0;i<40;i++){const a=(200+i*4)*R;L.push([pol(200,962,a,40),pol(200,962,a+.05,260)])}M.lines(q,L,{color:'#2c1407',w:2,a:.38});const r=rng(8);for(let i=0;i<260;i++){q.fillStyle=r()>.45?'rgba(24,10,4,.5)':'rgba(214,150,82,.5)';q.beginPath();q.ellipse(100+r()*290,640+r()*320,1.4+r()*4.4,1.2+r()*3.2,r()*3,0,7);q.fill()}}});
   M.hole(u,ragg(-13,8,21,1.4),{color:'#5a3015',to:'#2a1206',depth:11,rough:1,lip:'rgba(232,166,98,.6)',paint:q=>{const r=rng(9);for(let i=0;i<46;i++){const x=110+r()*270,y=640+r()*290,z=4+r()*9;M.cut(q,G.blob(x,y,z,z*.8,{seed:i,amp:.2,lobes:5}),{color:i%3?'#7a4a22':'#a0692f',to:'#3c1d0a',lift:3,rough:.5,rim:.8})}}});
   M.hole(u,ragg(-31,6,27,1.2),{color:'#241006',to:'#0b0402',depth:13,rough:.8,lip:'rgba(196,124,66,.5)'});
   // the front is alive
   for(const[x,y,a]of[[186,868,.9],[204,892,1.5],[222,872,2.2],[164,838,.5],[252,858,2.7],[300,838,.2],[196,918,1.6],[148,816,2.4]])germ(u,x,y,23,a)}),{shadow:0,res:1.5}));
  // throbbing from the first frame; stronger on "pulpitis"
  for(const g of[g1,g2])for(let t=t0-.3;t<B.b7.end+.2;t+=.68){const k=t>pu-.1&&t<pu+.6?1.5:1.16;g.to(t,{s:k},.2,'out').to(t+.21,{s:1},.42,'io')}
  const beat=tooth.parts.pulp;S.sfx(pu,'thud',.6);S.sfx(pu+.66,'thud',.4);TG.to(pu,{s:1.012},.12,'out').to(pu+.13,{s:1},.4,'io');
  const rings=S.dyn((c,t)=>{c.save();c.globalCompositeOperation='screen';for(let i=0;i<2;i++){const u=((t-t0)/1.36+i/2)%1,r0=.44+u*.62,g=c.createRadialGradient(0,0,0,0,0,1);const w=.10;[[r0-w,0],[r0,1],[r0+w*.6,0]].forEach(([o,v])=>g.addColorStop(clamp(o),`rgba(255,120,92,${v*.55*(1-u)*Math.min(1,u*5)})`));c.save();c.translate(PX,PY);c.scale(430,330);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}c.restore()});L2.add(rings);
  // the medallion starts to turn and thinks better of it
  const H=S.group({x:AXX,y:470}),md=medal({y:AXY-470,s:1.12},'no');H.add(cord(230,{y:AXY-470-166}),md);L3.add(H);H.sway({rot:1.2,period:3.6});
  md.c.to(an,{flip:-10},fl-an-.02,'io').to(fl-.02,{flip:58,shade:.2},.26,'out').to(fl+.26,{flip:-26},.26,'io').to(fl+.52,{flip:13},.24,'io').to(fl+.76,{flip:-5},.22,'io').to(fl+.98,{flip:0},.24,'io');S.sfx(fl,'flip',.6);S.sfx(fl+.28,'thud',.8);
  md.to(no,{s:1.24},.13,'out').to(no+.14,{s:1.12},.45,'spring');S.sfx(no,'thud',.8);
  // a capsule tries, bounces off the crown and drops out of the picture
  const cp=capsule(216,92,{x:1180,y:560,res:1.4});L4.add(cp);cp.show(ab-.36);cp.set(-2,{rot:40}).to(ab-.36,{x:560,rot:-50},.36,'lin').to(ab,{x:700,rot:150},.7,'lin');cp.to(ab-.36,{y:690},.36,'in').to(ab,{y:640},.2,'out').to(ab+.2,{y:1560},.52,'in');cp.hide(ab+.74);S.sfx(ab,'tap',.9);TG.to(ab,{y:8},.06,'out').to(ab+.07,{y:0},.4,'spring');
  // day turns to night behind it, the answer hangs still
  wheel.to(ev-.03,{rot:186},Math.max(.7,wt-ev+.1),'io').to(ev-.03+Math.max(.7,wt-ev+.1),{rot:180},.5,'soft');S.sfx(ev,'whoosh',.7);S.sfx(wt+.05,'thud',.4);const cool=softGlow(900,760,620,'#5f95ff',0);L1.add(cool);cool.to(ev+.2,{a:.35},.7,'io');
  md.to(wt+.12,{s:1.2},.14,'out').to(wt+.27,{s:1.12},.5,'spring');S.sfx(wt+.12,'tick',.7);
  // the foil sheet is pulled away and shows it
  P7.show(t0-.30);P7.set(-2,{y:-880}).to(t0-.30,{y:0},.52,'out');P6.to(t0-.30,{y:260},.5,'io');P6.hide(t0+.3);S.sfx(t0-.28,'whoosh',.8);S.sfx(t0+.2,'thud',.5);
 }

 // ================= picture 8: the whole patient. Heat rings, a cheek that swells, nodes that rise under the skin =================
 // everything on the head is drawn in one frame (facing left); the group HG moves it
 const HEAD=G.svg('M440 500C384 540 346 604 336 676C333 700 331 722 333 742C335 760 350 772 351 790C352 806 340 826 328 848C308 884 282 914 262 938C250 953 252 972 272 980C292 987 316 985 334 992C340 1000 332 1012 322 1022C308 1034 300 1044 308 1054C314 1060 328 1061 334 1064C326 1068 312 1074 311 1086C310 1098 330 1102 336 1112C342 1124 328 1138 324 1156C319 1184 332 1212 362 1226C396 1242 446 1238 486 1244C528 1250 552 1276 556 1316C560 1360 548 1410 530 1460L930 1460C900 1400 884 1330 906 1236C924 1160 986 1080 990 940C994 760 920 560 760 486C660 440 520 450 440 500Z');
 const FACE=G.svg('M440 500C384 540 346 604 336 676C333 700 331 722 333 742C335 760 350 772 351 790C352 806 340 826 328 848C308 884 282 914 262 938C250 953 252 972 272 980C292 987 316 985 334 992C340 1000 332 1012 322 1022C308 1034 300 1044 308 1054C314 1060 328 1061 334 1064C326 1068 312 1074 311 1086C310 1098 330 1102 336 1112C342 1124 328 1138 324 1156C319 1184 332 1212 362 1226C430 1244 530 1222 606 1176C660 1142 688 1104 700 1050L790 900L840 560L640 470C560 460 480 480 440 500Z');
 const SK=['#f3c8a2','#cf8f66','#a9643f','#fbe3c8'];
 const headArt=()=>art(200,430,840,1040,c=>{
  // neck, in the shade of the jaw
  M.cut(c,HEAD,{color:mix(SK[1],'#e2a67c',.4),to:'#9a5a3a',lift:10,rough:.5,rim:1.8,paint:q=>{q.fillStyle=lin(q,540,0,920,0,[[0,'rgba(255,226,196,.30)'],[.16,'rgba(160,84,50,.0)'],[.62,'rgba(255,220,186,.16)'],[1,'rgba(70,24,16,.42)']]);q.fillRect(200,430,900,1060);
   // the long muscle of the neck, cut in three plies
   for(const[d,a]of[[0,'#e0a47a'],[13,'#e8b189'],[26,'#efbf99']])M.cut(q,G.smooth([[772-d*.2,1040],[812-d,1064+d],[770-d*.9,1180],[700-d*.7,1330],[640-d*.4,1470],[566+d,1470],[604+d,1350],[660+d,1220],[708+d*.8,1100]]),{color:a,to:mix(a,SK[2],.42),lift:4,rough:.6,rim:1.1});
   M.lines(q,[bez([574,1322],[584,1296],[606,1300],[612,1330],14),bez([566,1376],[590,1386],[612,1380],[626,1360],14)],{color:SK[2],w:3,a:.4,emboss:.4,taper:.6})}});
  // face and jaw as a second sheet
  M.cut(c,FACE,{color:SK[0],to:SK[1],lift:20,rough:.5,rim:2,paint:q=>{
   q.fillStyle=rad(q,470,980,40,420,[[0,'rgba(255,238,214,.55)'],[.5,'rgba(255,214,180,.05)'],[1,'rgba(120,52,30,.34)']]);q.fillRect(200,430,700,840);
   // contour plies: the face as a relief map
   M.plies(q,FACE,{n:4,step:13,color:mix(SK[0],SK[1],.22),to:'#f9d8b6',lift:3.4,rough:.7});
   // cheekbone, eye socket, jaw
   for(let i=0;i<3;i++)M.cut(q,G.smooth([[404+i*20,944+i*10],[470+i*6,916+i*12],[560-i*10,900+i*14],[640-i*28,880+i*22],[650-i*34,930+i*4],[590-i*20,1000-i*14],[500-i*6,1024-i*22],[430+i*14,1000-i*14]]),{color:mix('#f7d6b6','#ffe6cd',i/2),to:mix('#e9b48c','#f4cba6',i/2),lift:3,rough:.4,rim:.8});
   M.hole(q,G.smooth([[366,790],[392,762],[448,758],[502,782],[512,820],[478,850],[418,856],[380,836]]),{color:'#e3ad88',to:'#f3c8a4',depth:8,rough:.6,lip:'rgba(255,240,220,.5)',sh:.34,tex:.3});
   M.lines(q,[bez([330,986],[356,1010],[366,1040],[362,1078],18),bez([330,1116],[352,1112],[372,1120],[386,1134],14)],{color:SK[2],w:4,a:.42,emboss:.45,taper:.6});
   M.cut(q,G.smooth([[336,1150],[352,1132],[380,1138],[404,1168],[412,1204],[388,1214],[356,1204],[338,1180]]),{color:'#fbe0c4',to:'#efc09a',lift:2.4,rough:.4,rim:.7,tex:.3})}});
  // nostril and wing of the nose
  M.cut(c,G.smooth([[290,944],[318,934],[342,950],[346,976],[326,988],[300,982],[284,966]]),{color:'#f7d3b1',to:'#d99a70',lift:4,rough:.4,rim:1.2});M.hole(c,G.tf(G.ellipse(0,0,17,8,24),{x:294,y:976,rot:14}),{color:'#6d2f22',to:'#401510',depth:5,rough:.2,lip:'rgba(255,220,196,.6)'});
  // lips, a little open round the thermometer
  M.cut(c,G.svg('M330 1010C318 1024 302 1036 306 1050C312 1062 340 1062 372 1066C366 1048 350 1022 330 1010Z'),{color:'#d77468',to:'#a8443f',lift:4,rough:.3,rim:1.3});M.cut(c,G.svg('M372 1068C346 1066 322 1068 312 1080C308 1094 322 1104 338 1106C354 1100 368 1086 372 1068Z'),{color:'#e58a7c',to:'#b5504a',lift:4,rough:.3,rim:1.3});M.lines(c,[bez([318,1090],[326,1096],[338,1094],[346,1086],10)],{color:'#ffd6c8',w:4,a:.6,taper:.5});
  // ear: scroll upon scroll
  const e=s=>G.tf(G.svg(s),{x:716,y:912,s:1.12,rot:8});M.cut(c,e('M-44 -18C-52 -62 -26 -104 18 -104C62 -104 78 -62 66 -20C58 10 38 28 28 54C20 78 4 96 -16 90C-36 84 -38 58 -38 34C-38 14 -42 2 -44 -18Z'),{color:'#f3c39c',to:'#c9845a',lift:10,rough:.3,rim:1.7});M.hole(c,e('M-28 -18C-36 -54 -16 -86 16 -86C48 -86 58 -56 48 -24C42 -4 24 10 14 32C6 44 -10 40 -14 24C-18 8 -24 0 -28 -18Z'),{color:'#c97f57',to:'#9b5534',depth:8,rough:.3,lip:'rgba(255,230,206,.6)'});M.cut(c,e('M-6 -66C16 -76 38 -58 34 -30C30 -8 12 2 6 20C2 28 -6 22 -4 10C0 -8 18 -18 18 -36C18 -50 6 -56 -8 -50C-18 -46 -16 -60 -6 -66Z'),{color:'#f0bb92',to:'#d3916a',lift:5,rough:.3,rim:1.2});M.hole(c,e('M-26 -6C-20 -18 -2 -18 0 -4C2 10 -8 20 -16 16C-24 12 -30 2 -26 -6Z'),{color:'#6d2f22',to:'#3b140e',depth:6,rough:.2,lip:'rgba(255,214,186,.4)'});M.cut(c,e('M-44 -8C-34 -12 -26 -4 -28 8C-30 18 -40 18 -42 10Z'),{color:'#f3c39c',to:'#d3916a',lift:4,rough:.2});
 },{lift:26,res:1.15});
 // hair: quilled strands from the parting over the skull
 const hairArt=()=>art(360,400,720,860,c=>{const base=G.svg('M440 500C408 520 396 560 404 596C430 560 474 566 508 612C540 654 548 720 582 770C612 814 640 838 650 900C654 926 668 934 676 906C684 868 676 820 708 796C756 776 806 806 812 866C816 930 790 984 798 1050C806 1120 852 1180 906 1236C924 1160 1004 1080 1006 940C1010 740 930 540 760 470C660 430 520 440 440 500Z');M.cut(c,base,{color:'#4a2418',to:'#1f0d0a',lift:14,rough:.7,rim:1.4});
  const ends=[[660,918],[676,880],[694,826],[740,792],[790,812],[812,880],[806,960],[800,1040],[814,1110],[850,1170],[904,1232]],N=46;const r=rng(6);
  for(let i=N;i>=0;i--){const u=i/N,k=u*(ends.length-1),j=Math.min(ends.length-2,Math.floor(k)),e=[lerp(ends[j][0],ends[j+1][0],k-j)+(r()-.5)*8,lerp(ends[j][1],ends[j+1][1],k-j)+(r()-.5)*10],s=[lerp(452,800,u*.72),lerp(500,452,Math.sin(u*Math.PI*.6))],b=lerp(.10,1,u);
   const p=bez(s,[lerp(500,980,b),lerp(520,470,b)],[lerp(600,1080,b),lerp(700,860,b)],e,16);M.cut(c,G.strip(p,t=>lerp(30,5,t*t)),{color:['#6b3522','#83462c','#572a1c','#9a5836'][(i*7)%4],to:['#3a190f','#4a2214','#2c120b','#5a2c18'][(i*7)%4],lift:3.4,rough:.3,rim:1})}
  for(let i=0;i<12;i++){const u=i/11,p=bez([540+u*90,470],[520+u*120,560],[560+u*96,700],[lerp(596,664,u),lerp(790,930,u)-(i%2)*18],14);M.cut(c,G.strip(p,t=>lerp(30,4,t*t)),{color:['#7a4128','#5e2e1e','#94522f'][i%3],to:['#41200f','#321509','#55290f'][i%3],lift:3.6,rough:.3,rim:1})}
  // a front wave that falls over the hairline
  for(let i=0;i<19;i++){const u=i/18,p=bez([470+u*150,466],[404+u*96,506+u*10],[410+u*110,566+u*20],[lerp(424,596,u)+(i%3)*6,lerp(606,792,u)+(i%2)*10],14);M.cut(c,G.strip(p,t=>lerp(25,4,t)),{color:['#8a4a2e','#9a5836','#6b3522'][i%3],to:['#4a2214','#5a2c18','#3a190f'][i%3],lift:4,rough:.3,rim:1.1})}
 },{lift:16,res:1.1});
 // the eye, seen from the side; the lid is its own sheet
 const eyeArt=()=>art(360,740,170,130,c=>{M.hole(c,G.svg('M382 812C396 790 436 782 478 806C446 836 404 838 382 812Z'),{color:'#fbf4ea',to:'#d9cdc6',depth:7,rough:.2,sh:.6,lip:'rgba(120,56,34,.6)',paint:q=>{q.fillStyle='#4a7a5e';q.beginPath();q.ellipse(398,810,11,20,0,0,7);q.fill();q.fillStyle='#0d1420';q.beginPath();q.ellipse(395,810,6,11,0,0,7);q.fill();q.fillStyle='#fff';q.beginPath();q.arc(394,803,3.4,0,7);q.fill()}});M.lines(c,[bez([384,816],[404,838],[446,836],[480,808],14)],{color:'#8a4a34',w:3,a:.7,emboss:.4});
  M.cut(c,G.strip(bez([366,762],[400,734],[456,728],[506,752],18),t=>lerp(17,6,t)),{color:'#6b3522',to:'#3a190f',lift:4,rough:.8})},{shadow:0,res:1.6});
 const lidArt=()=>art(350,770,150,90,c=>{M.cut(c,G.svg('M374 822C376 790 436 770 486 804C466 822 412 828 374 822Z'),{color:'#f3c39c',to:'#d2946c',lift:4,rough:.2,rim:1.1});M.lines(c,[bez([392,800],[418,788],[452,788],[478,800],12)],{color:'#a9643f',w:2.4,a:.6,emboss:.4});M.lines(c,[bez([374,822],[412,830],[462,824],[486,804],14)],{color:'#3a190f',w:5.5,a:.95});for(let i=0;i<8;i++)M.lines(c,[bez([376+i*11,823+i*.4],[368+i*11,829+i*.6],[358+i*11,832+i*.8],[352+i*11.4,830+i*1.2],8)],{color:'#2a110b',w:3.2,a:.95,taper:.7})},{shadow:0,res:1.6,px:430,py:786});
 // a lymph node: capsule, follicles, hilum with its vessels
 const nodeArt=(r,seed)=>art(-r*1.7,-r*1.5,r*3.4,r*3,c=>{const b=k=>G.tf(G.svg('M-40 -4C-42 -30 -12 -36 12 -30C40 -24 48 4 34 24C22 38 8 24 -4 28C-24 34 -38 20 -40 -4Z'),{s:r/40*k});M.cut(c,b(1.18),{color:'#ffd6a8',to:'#d9724a',lift:r*.18,rough:.3,rim:1.3});M.cut(c,b(1),{color:'#e2574a',to:'#9c2230',lift:r*.1,rough:.3,rim:1.1,paint:q=>{const n=11;for(let i=0;i<n;i++){const a=i/n*TAU+seed,p=pol(0,-r*.06,a,r*.66,.72);M.cut(q,G.ellipse(p[0],p[1],r*.17,r*.15,18),{color:'#ffb59a',to:'#e0705a',lift:r*.06,rough:0,rim:.8});M.cut(q,G.ellipse(p[0],p[1],r*.08,r*.07,12),{color:'#fff0de',lift:0,rough:0,rim:0})}M.vessels(q,{from:[r*.02,r*.62],dir:-84,len:r*.7,w:r*.13,color:'#ffd9b8',seed:seed+2,depth:2,spread:1.5,lift:1.5})}})},{lift:6,res:1.5});
 const heat=hot=>art(-120,440,1320,1010,c=>{const A=hot?['#5a1020','#8a1c26','#b8322a','#dc5a2c','#f28a38','#ffb754','#ffd98a']:['#0d1838','#132350','#1b3270','#24468f','#2f5aa8','#3f74c4','#5a93da'],Z=hot?['#3a0816','#66121e','#931f22','#bc3f24','#d8662a','#ef9440','#ffc266']:['#08102a','#0d1a3e','#142858','#1b3873','#24498c','#3160a8','#467cc2'];c.fillStyle=A[0];c.fillRect(-120,440,1320,1010);[720,600,490,392,306,228].forEach((r,i)=>M.cut(c,G.blob(400,850,r*1.12,r,{seed:i+4,amp:.045,lobes:7}),{color:A[i+1],to:Z[i+1],lift:12,rough:1.1,rim:1.5,paint:q=>{const L=[];for(let k=1;k<4;k++)L.push(G.blob(400,850,(r-k*20)*1.12,r-k*20,{seed:i+4,amp:.045,lobes:7})[0]);M.lines(q,L,{color:hot?'#ffe0a8':'#9cc4f4',w:1.6,a:.22})}}))},{shadow:0,res:.85});
 const P8=picture(8);let HG,HN;{
  const t0=B.b8.t0,fe=at('b8','Fever'),ma=at('b8','malaise'),ce=at('b8','cellulitis'),sw=at('b8','swollen'),nd=at('b8','nodes'),ch=at('b8','change'),tr=at('b8','treatment'),pl=at('b8','plus'),ab=at('b8','antibiotic'),u0=B.b9.t0-.12;
  const L0=P8.layer(-300),L1=P8.layer(0),L2=P8.layer(40);P8.L=[L0,L1,L2];
  const cool=heat(false),hot=heat(true);L0.add(cool);
  const wave=iris(hot,400,850,t=>lerp(0,1150,1-Math.pow(1-clamp((t-fe+.04)/.75),3))*(1-ramp(t,u0-.3,.5)),{w:t=>16*(1-clamp((t-fe+.04)/.75))+3});L0.add(wave);
  HG=S.group({x:-44,px:700,py:1420});L1.add(HG);
  const glow=softGlow(420,860,560,'#ff9a4a',0);L0.add(glow);glow.to(fe,{a:.5},.4,'out').to(u0-.3,{a:0},.4,'io');
  const head=headArt(),hair=hairArt(),eye=eyeArt(),lid=lidArt();
  // the swelling: skin pushed outwards, then red spreading over it in plies
  const cheek=S.group({px:480,py:1150}),SWP=[[398,1112],[440,1064],[506,1040],[580,1046],[634,1078],[652,1130],[640,1190],[604,1246],[556,1290],[500,1312],[438,1306],[396,1280],[372,1240],[380,1190],[404,1156]];
  const bulge=art(290,1010,390,330,c=>{for(let i=0;i<3;i++)M.cut(c,G.smooth(SWP.map(([x,y],k)=>[x+(486-x)*(i*.045-.02),y+(1172-y)*(i*.045-.02)])),{color:mix('#eebb95','#f5b79a',i/2),to:mix('#c98a66','#dc7f64',i/2),lift:i?4:5,rough:.8,rim:i?1.4:.8});c.globalCompositeOperation='destination-in';c.fillStyle=lin(c,0,1040,0,1150,[[0,'rgba(0,0,0,0)'],[1,'#000']]);c.fillRect(280,1000,420,340)},{lift:6,res:1.1,px:480,py:1160});
  const FX=508,FY=1186,ply=k=>G.smooth(SWP.map(([x,y],i)=>[FX+(x-FX)*k*(1+.035*Math.sin(i*2.1+k*9)),FY+(y-FY)*k*(1+.035*Math.cos(i*1.7+k*7))])),RC=[['#efae8c','#d3835f'],['#ec977c','#cf6d55'],['#e67c69','#c2544a'],['#d95f55','#ad3f3f'],['#c64545','#8f2833'],['#ad2f38','#701826']];
  const reds=RC.map(([a,z],i)=>art(290,1010,390,330,c=>{M.cut(c,ply([.93,.78,.62,.46,.31,.17][i]),{color:a,to:z,lift:[4,5,5,5,4.4,4][i],rough:.45,rim:1.2,paint:q=>{const r=rng(31+i);for(let k=0;k<[260,220,150,90,40,0][i];k++){const p=pol(FX,FY,r()*TAU,Math.sqrt(r())*150);q.fillStyle=k%3?'rgba(110,22,26,.26)':'rgba(255,226,208,.34)';q.beginPath();q.arc(p[0],p[1],1+r()*1.5,0,7);q.fill()}
    if(i===2)for(let k=0;k<10;k++)M.vessels(q,{from:pol(FX,FY,k*.63,58),dir:k*36,len:54,w:3.4,color:'#a82a34',seed:k+3,depth:3,lift:0,spread:1.2})}});
   // stretched skin shines
   if(i===4){c.save();c.filter='blur(5px)';c.globalAlpha=.5;c.strokeStyle='#ffe6da';c.lineWidth=9;c.lineCap='round';c.beginPath();c.ellipse(FX-4,FY-4,64,44,-.5,Math.PI*1.02,Math.PI*1.45);c.stroke();c.restore()}
   if(i<2){c.globalCompositeOperation='destination-in';c.fillStyle=lin(c,0,i?1062:1046,0,i?1128:1140,[[0,'rgba(0,0,0,0)'],[1,'#000']]);c.fillRect(280,1000,420,340)}},{shadow:0,res:1.1,px:FX,py:FY}));
  cheek.add(bulge,...reds);bulge.set(-2,{s:.72,a:0}).to(ce-.08,{a:1},.08).to(ce-.08,{s:1},.5,'back');reds.forEach((n,i)=>{const t=ce+.02+(5-i)*.075;n.show(t);n.set(-2,{s:.35}).to(t,{s:1},.4,'back')});S.sfx(ce,'pop',.7);S.sfx(ce+.2,'thud',.6);
  for(let t=ce+.95;t<u0-.2;t+=.7)cheek.to(t,{s:1.02},.24,'out').to(t+.25,{s:1},.4,'io');
  // nodes along the jaw and the neck, joined by lymph vessels
  const NP=[[694,1092,27],[742,1158,36],[690,1206,33],[728,1268,31],[668,1306,27]],lymph=art(620,1050,200,300,c=>{for(const[a,b,s]of[[0,1,1],[1,2,-1],[2,3,1],[3,4,-1]])M.lines(c,[bez(NP[a],[lerp(NP[a][0],NP[b][0],.3),NP[a][1]+18*s],[lerp(NP[a][0],NP[b][0],.7),NP[b][1]-16*s],NP[b],16)],{color:'#ffe2a0',w:6,a:.9,emboss:.3})},{shadow:0,res:1.1});
  const nodes=S.group({});nodes.add(lymph);lymph.set(-2,{a:0}).to(sw-.05,{a:1},.3,'out');NP.forEach(([x,y,r],i)=>{const g=S.group({x,y});g.add(softGlow(0,0,r*2.2,'#ff8a4a',.6),nodeArt(r,i+1));nodes.add(g);const t=sw-.04+i*.07;g.show(t);g.set(-2,{s:.2}).to(t,{s:.8},.26,'back').to(nd-.03+i*.04,{s:1.22},.18,'out').to(nd+.17+i*.04,{s:1},.45,'spring');S.sfx(t,'pop',.35)});
  HN={head,hair,eye,lid,cheek,nodes};
  // thermometer between the lips, the column climbs with the heat
  const TH=S.group({x:330,y:1066,rot:-5}),tube=art(-330,-26,350,52,c=>{M.cut(c,G.rrect(-322,-20,330,40,20),{color:'#f4f8ff',to:'#a9bddb',lift:8,rough:.2,rim:1.6,paint:q=>{q.fillStyle=lin(q,0,-20,0,20,[[0,'rgba(255,255,255,.9)'],[.3,'rgba(255,255,255,.1)'],[.8,'rgba(40,60,110,.35)'],[1,'rgba(255,255,255,.3)']]);q.fillRect(-330,-26,350,52)}});M.hole(c,G.rrect(-300,-6.5,292,13,6.5),{color:'#dfe6f4',to:'#c3cfe4',depth:3,rough:0});for(let i=0;i<16;i++)M.lines(c,[[[-292+i*16,-18],[-292+i*16,i%4?-11:-8]]],{color:'#22345e',w:i%4?2:3,a:.85})},{lift:10,res:1.3});
  const merc=S.dyn((c,t)=>{const u=clamp((t-fe+.05)/.8),k=lerp(.24,.9,u*u*(3-2*u)),x=lerp(-14,-298,k);c.lineCap='round';c.lineWidth=11;c.strokeStyle='#8c1420';c.beginPath();c.moveTo(-10,1);c.lineTo(x,1);c.stroke();c.lineWidth=9;c.strokeStyle='#ea3b3f';c.beginPath();c.moveTo(-10,0);c.lineTo(x,0);c.stroke();c.lineWidth=2.4;c.strokeStyle='rgba(255,210,200,.8)';c.beginPath();c.moveTo(-14,-2.6);c.lineTo(x,-2.6);c.stroke()});
  TH.add(tube,merc);const flush=softGlow(500,985,150,'#ff5a4a',0),sore=softGlow(500,1140,260,'#ff4a3a',0),sweat=[[392,640,1],[430,700,.8],[366,706,.7]].map(([x,y,k],i)=>{const n=art(x-16,y-22,32,44,c=>{M.cut(c,G.svg(`M${x} ${y-18}C${x+4} ${y-6} ${x+11} ${y} ${x+11} ${y+7}C${x+11} ${y+15} ${x+5} ${y+18} ${x} ${y+18}C${x-5} ${y+18} ${x-11} ${y+15} ${x-11} ${y+7}C${x-11} ${y} ${x-4} ${y-6} ${x} ${y-18}Z`),{color:'#cfeaff',to:'#4f9be0',lift:4,rough:0,rim:1.2});c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.ellipse(x-4,y+6,2.4,4,.3,0,7);c.fill()},{lift:5,res:1.6});n.show(fe+.25+i*.16);n.from(fe+.25+i*.16,{s:0,y:-20},.26,'back');n.to(ma+.3+i*.2,{y:26+i*8,x:-4},1.6,'soft');return n});flush.to(fe+.1,{a:.42},.5,'out');sore.to(ce,{a:.42},.4,'out');HG.add(TH,head,flush,sore,cheek,nodes,eye,lid,...sweat,hair);TH.from(t0+.02,{x:120,y:1090},.26,'back');S.sfx(t0+.1,'tap',.4);HN.TH=TH;S.sfx(fe,'whoosh',.6);
  HG.to(fe,{s:1.012},.16,'out').to(fe+.17,{s:1},.4,'io');
  // malaise: the head sinks, the lid comes down
  HG.to(ma-.02,{rot:-4,x:-30,y:12},.55,'io');lid.set(-2,{sy:.52}).to(ma,{sy:1.06},.42,'io');S.sfx(ma,'slide',.35);
  // the answer changes; treatment goes on top of it, on the same chain
  const RX=905,H=S.group({x:RX,y:470}),md=medal({y:0,s:.88},'no'),lo=S.group({y:330});lo.add(cord(620,{y:-128}),md);H.add(lo);L2.add(H);H.set(-2,{y:140}).to(t0+.12,{y:470},.55,'back');S.sfx(t0+.3,'tick',.4);md.sway({rot:1.8,period:3.3});
  md.turn(ch,'yes',.55,.8);S.sfx(ch+.4,'thud',.5);
  const tx=S.group({y:-300}),tm=S.group({s:.88}),ft=S.group({}),tt=K.tooth(S,{kind:'premolar',x:0,y:26,s:.215,pulp:'cream'}),tf=K.file(S,{x:1,y:38,s:.335,color:'gold'});ft.add(medalFace('tx'),tf,tt);tm.add(ft);tx.add(tm);H.add(tx);
  lo.to(tr-.16,{y:706},.4,'back');tx.show(tr-.16);tx.to(tr-.14,{y:322},.46,'back');S.sfx(tr+.1,'thud',.8);
  const plus=S.paper(G.add(G.svg('M-15 -46L15 -46L15 -15L46 -15L46 15L15 15L15 46L-15 46L-15 15L-46 15L-46 -15L-15 -15Z')),{color:'gold',x:0,y:514,lift:12,thick:4});H.add(plus);plus.from(pl-.04,{s:0,rot:-90},.36,'back');S.sfx(pl,'pop',.7);
  md.to(ab,{s:1.0},.13,'out').to(ab+.14,{s:.88},.45,'spring');tm.to(ab+.06,{s:.95},.13,'out').to(ab+.2,{s:.88},.45,'spring');S.sfx(ab,'thud',.7);
  // names beside the signs
  const nm=(s,x,y,t,size=46)=>{const n=S.text(s,{size,color:'cream',x,y,align:'left',lift:8});L2.add(n);n.from(t-.02,{x:x-70,a:0},.32,'back');n.to(u0-.36,{a:0,x:x-60},.24,'in');return n};
  const shade=art(-60,560,520,420,c=>{c.fillStyle=rad(c,96,720,30,250,[[0,'rgba(96,22,12,.62)'],[.55,'rgba(104,26,12,.34)'],[1,'rgba(110,30,14,0)']]);c.fillRect(-60,560,520,420)},{shadow:0,res:.4});L2.add(shade);shade.set(-2,{a:0}).to(fe,{a:1},.3,'out').to(u0-.36,{a:0},.24,'in');
  nm('Fever',40,672,fe);nm('Malaise',40,742,ma);nm('Cellulitis',40,1184,ce);nm('Swollen\nnodes',40,1262,sw);
  // the page with the patient falls in from the right like the next leaf of a calendar
  P8.show(t0-.32);P8.set(-2,{x:1170,rot:4}).to(t0-.32,{x:0,rot:0},.52,'out');P7.to(t0-.32,{x:-240},.5,'io');P7.hide(t0+.26);S.sfx(t0-.3,'whoosh',.8);
  P8.H=H;
 }

 // ================= picture 9: the skin opens like a page. Jaw, throat and voice box, cut through the middle =================
 {
  const SKIN=['#f3c8a2','#c98a62'],FATC=['#f7dda0','#d9a95e'],BONEC=['#fff0d2','#d9b27a'],MUS=['#d9655c','#8e2b32'];
  const bone=(c,s,o={})=>M.cut(c,s,{color:BONEC[0],to:BONEC[1],lift:o.lift??5,rough:.5,rim:1.4,paint:q=>{if(o.sp){const b=G.bbox(s);sponge(q,b.x,b.y,b.x+b.w,b.y+b.h,o.sp,(x,y)=>{const d=near(dense(s[0],8),x,y)-(o.wall||9);return d<0||!inP(s[0],x,y)?0:o.cell||16},{strut:4,depth:4,tries:2500})}}});
  // brain: folded paper gyri, cerebellum with its tree, brain stem and cord
  const HEADL=[HEAD[0].map(([x,y])=>[x,y>1452?1600:y])];
  const sectionArt=()=>art(200,430,840,1150,c=>{
   M.cut(c,HEADL,{color:SKIN[0],to:SKIN[1],lift:10,rough:.5,rim:1.8});M.cut(c,G.offset(HEADL,-13),{color:FATC[0],to:FATC[1],lift:3,rough:1.1,rim:1.1,paint:q=>{const r=rng(3);for(let i=0;i<520;i++){const a=HEAD[0][(r()*HEAD[0].length)|0],x=a[0]+(r()-.5)*44,y=a[1]+(r()-.5)*44;M.cut(q,G.ellipse(x,y,5+r()*4,4+r()*3,12),{color:'#ffe9b8',to:'#eec174',lift:1.2,rough:0,rim:.5,tex:.2})}}});
   clip(c,G.offset(HEADL,-27),q=>{
    // everything deep starts as dark muscle red
    q.fillStyle=lin(q,300,600,900,1460,[[0,'#7c2430'],[.6,'#8f2f36'],[1,'#5b1822']]);q.fillRect(200,430,900,1180);
    // skull: vault, sinus, floor
    const vault=G.svg('M338 800C334 740 352 640 420 560C500 470 640 450 760 500C900 560 976 760 968 930C964 990 930 1040 890 1060L872 1030C912 990 936 930 932 850C924 700 850 590 740 545C640 510 530 530 464 600C414 656 392 730 392 800Z');bone(q,vault,{sp:5,cell:13,wall:7,lift:7});
    M.hole(q,G.smooth([[356,716],[372,690],[392,700],[396,744],[384,780],[362,776]]),{color:'#5d2a24',to:'#2c0f0e',depth:7,rough:.6,lip:'rgba(255,240,205,.7)'});
    const inner=G.svg('M396 800C396 730 418 660 468 604C534 534 640 514 738 549C846 592 918 704 926 850C930 930 906 986 868 1026C840 1040 806 1030 780 1008C752 986 700 960 664 926C634 900 600 884 566 872C510 858 440 836 396 800Z');
    M.hole(q,inner,{color:'#4b1a30',to:'#2a0c1c',depth:9,rough:.5,lip:'rgba(255,240,205,.6)'});
    clip(q,G.offset(inner,-6),k=>{const cer=(x,y)=>Math.hypot((x-856)/92,(y-922)/96)<1,mid=(x,y)=>Math.hypot((x-650)/150,(y-806)/92)<1&&y>722,IN=G.offset(inner,-9)[0];k.fillStyle='#5a1f3a';k.fillRect(380,500,600,560);
     const F=folds(384,500,944,1010,5,46,7,(x,y)=>inP(IN,x,y)&&!cer(x,y)&&!mid(x,y)&&!(y>892&&x<600)?1:0,34,.10),f1=F(-.95),f2=F(-.25),f3=F(.6);M.cut(k,f1,{color:'#e79aa8',to:'#b45a74',lift:7,rough:.2,rim:1.5});M.cut(k,f2,{color:'#f2b1b9',to:'#cc7488',lift:3.4,rough:.2,rim:1.1});M.cut(k,f3,{color:'#fbcfd0',to:'#e296a2',lift:2,rough:.2,rim:.8,tex:.4});
     // corpus callosum, thalamus, stem
     M.cut(k,G.strip([[520,806],[540,752],[610,722],[700,732],[760,776],[772,816]],[30,26]),{color:'#fff0e0',to:'#e2b8a2',lift:7,rough:.4,rim:1.4});M.cut(k,G.smooth([[590,800],[640,768],[704,780],[728,826],[690,858],[628,850]]),{color:'#e8a0a8',to:'#b8647a',lift:6,rough:.5});
     M.cut(k,G.svg('M676 850C706 836 742 848 752 880C764 914 768 950 790 990C806 1020 812 1060 816 1100L772 1100C764 1056 744 1010 716 976C688 946 664 880 676 850Z'),{color:'#ffe2cf',to:'#d69a88',lift:7,rough:.5,rim:1.5});
     M.cut(k,G.ellipse(856,922,82,86,60),{color:'#d98a9a',to:'#9c4662',lift:8,rough:1.3,rim:1.5,paint:u=>{for(let i=0;i<9;i++)M.lines(u,[G.ellipse(856+i*2,922,80-i*8,84-i*8.6,50)[0]],{color:'#7c2c4a',w:2.2,a:.42,emboss:.35});M.vessels(u,{from:[786,930],dir:4,len:86,w:12,color:'#fff0e0',seed:9,depth:4,spread:1.3,lift:2})}})});
    // spine: bodies, discs, cord behind them
    M.cut(q,G.svg('M786 1000C816 1040 830 1100 836 1180C842 1280 850 1380 874 1600L826 1600C808 1380 800 1290 794 1190C790 1120 780 1060 758 1010Z'),{color:'#ffe9c8',to:'#d7a878',lift:4,rough:.4,rim:1.4});
    for(let i=0;i<8;i++){const y=1052+i*76,x=758+i*9;M.cut(q,G.rrect(x-37,y+26,74,24,10),{color:'#a8c4e6',to:'#5d80b4',lift:4,rough:.4,rim:1.2});bone(q,G.tf(G.svg('M-36 -26C-20 -32 20 -32 36 -26C32 -8 32 8 36 26C20 32 -20 32 -36 26C-32 8 -32 -8 -36 -26Z'),{x,y,rot:5}),{sp:30+i,cell:12,wall:6});bone(q,G.tf(G.svg('M-20 -14C10 -26 44 -14 62 10C58 26 34 26 14 18C-4 14 -20 6 -20 -14Z'),{x:x+126,y:y+18,rot:14}),{lift:5})}
    bone(q,G.svg('M716 962C738 958 752 972 752 994L748 1030L716 1030C708 1004 706 984 716 962Z'),{lift:5});
    // airway: nose, throat, larynx, windpipe - one continuous dark cut-out
    const air=G.svg('M276 968C300 940 330 900 352 852C366 826 400 812 440 822C510 838 580 862 622 906C660 950 676 1010 682 1080C688 1150 686 1220 672 1282C662 1322 650 1360 648 1400L644 1600L574 1600C584 1410 586 1370 580 1336C586 1316 604 1306 610 1284C616 1258 612 1226 604 1204C622 1170 626 1130 618 1092C610 1050 590 1016 556 1000C500 986 400 992 352 990C326 988 300 986 276 968Z');
    M.hole(q,air,{color:'#3a0f1c',to:'#1b0610',depth:13,rough:.6,lip:'rgba(255,196,184,.8)'});
    // the lining, turbinates as scrolls
    for(const[x,y,w,h]of[[498,858,64,20],[474,902,84,25],[462,950,100,27]]){M.cut(q,G.tf(G.svg('M-100 6C-70 -34 40 -40 92 -14C108 -4 104 16 88 14C40 4 -30 6 -58 26C-84 40 -112 26 -100 6Z'),{x,y,sx:w/100,sy:h/26,rot:7}),{color:'#f2a39c',to:'#bf5058',lift:8,rough:.5,rim:1.5});M.lines(q,[bez([x-w*.7,y],[x-w*.2,y-h*.7],[x+w*.3,y-h*.7],[x+w*.7,y],12)],{color:'#ffd9d0',w:3,a:.6,taper:.5})}
    // hard palate, upper incisor, soft palate and uvula
    bone(q,G.svg('M344 1000C400 992 480 992 552 1002C560 1010 556 1022 546 1024C480 1020 420 1022 384 1034C364 1040 348 1034 344 1022Z'),{sp:11,cell:9,wall:4});M.cut(q,G.svg('M548 998C594 1000 628 1024 638 1060C642 1082 632 1098 620 1094C610 1090 612 1074 600 1056C586 1036 566 1030 544 1026Z'),{color:'#f3a6a0',to:'#c0525a',lift:8,rough:.5,rim:1.6});
    M.cut(q,G.svg('M352 1024C368 1020 380 1030 380 1046C378 1066 370 1080 358 1088C348 1084 346 1050 352 1024Z'),{color:'#ffffff',to:'#d8d2c2',lift:5,rough:.2,rim:1.4});
    // back wall of the throat, gullet
    M.cut(q,G.strip([[668,940],[694,1040],[702,1160],[694,1290],[682,1600]],[16,30]),{color:'#e58a86',to:'#a13c46',lift:5,rough:.6,rim:1.3});M.lines(q,[[[690,1320],[684,1400],[680,1600]]],{color:'#4d1420',w:5,a:.8,emboss:.4});
    // windpipe rings
    for(let i=0;i<9;i++)M.cut(q,G.rrect(560-i*.8,1384+i*24,26,16,7),{color:'#b9d2ee',to:'#6a8dbd',lift:4,rough:.3,rim:1.2});M.cut(q,G.svg('M566 1262C552 1280 548 1310 552 1352C566 1360 578 1354 578 1340C574 1314 578 1290 586 1272C584 1260 574 1256 566 1262Z'),{color:'#b9d2ee',to:'#6a8dbd',lift:5,rough:.4,rim:1.3})})
  },{lift:20,res:1.15});
  // the part that should open: lower jaw, tooth, tongue, floor of the mouth
  const LOW=G.svg('M334 1064C326 1068 312 1074 311 1086C310 1098 330 1102 336 1112C342 1124 328 1138 324 1156C319 1184 332 1212 362 1226C396 1242 446 1238 486 1244C514 1248 536 1262 548 1284C566 1284 590 1262 604 1232C622 1190 622 1130 596 1092C566 1052 500 1044 440 1052C404 1056 372 1062 334 1064Z');
  const lowArt=()=>art(290,1020,350,300,c=>{M.cut(c,LOW,{color:SKIN[0],to:SKIN[1],lift:7,rough:.4,rim:1.6});clip(c,LOW,q=>{M.cut(q,G.offset(LOW,-10),{color:FATC[0],to:FATC[1],lift:2,rough:.8,rim:.9});
    M.cut(q,G.svg('M330 1074C318 1078 314 1090 322 1098C334 1104 350 1098 354 1084C352 1074 340 1070 330 1074Z'),{color:'#e58a7c',to:'#b5504a',lift:3,rough:.3});
    M.cut(q,G.svg('M392 1098C400 1070 450 1050 510 1052C570 1056 606 1096 610 1146C612 1196 590 1244 552 1272C520 1262 480 1246 440 1240C420 1220 398 1160 392 1098Z'),{color:MUS[0],to:MUS[1],lift:6,rough:.5,rim:1.5,paint:u=>{const L=[];for(let i=0;i<26;i++){const a=(-86+i*4.7)*R;L.push(bez([396,1196],[430+i*3,1180-i*1.5],[396+Math.cos(a)*120,1196+Math.sin(a)*96],[396+Math.cos(a)*220,1196+Math.sin(a)*146],12))}M.lines(u,L,{color:'#ffb8a6',w:2.2,a:.42});M.lines(u,L.map(p=>p.map(([x,y])=>[x+4,y+4])),{color:'#5b1420',w:2,a:.35})}});
    M.cut(q,G.strip(bez([396,1092],[430,1044],[566,1036],[608,1136],24),[13,13]),{color:'#f6b0a8',to:'#d2666a',lift:4,rough:.5,rim:1.2,paint:u=>{const r=rng(5);for(let i=0;i<120;i++){u.fillStyle=i%2?'rgba(255,230,224,.6)':'rgba(150,40,50,.4)';u.beginPath();u.arc(400+r()*210,1050+r()*70,1+r()*1.6,0,7);u.fill()}}});
    M.cut(q,G.strip([[392,1206],[450,1226],[510,1240],[546,1258]],[20,15]),{color:'#c9544f',to:'#7d2029',lift:4,rough:.5,rim:1.2});
    bone(q,G.svg('M356 1112C374 1106 390 1116 394 1140C398 1172 394 1204 378 1214C360 1216 346 1196 344 1170C342 1146 344 1120 356 1112Z'),{sp:21,cell:11,wall:6,lift:6});M.cut(q,G.svg('M360 1066C372 1062 380 1072 380 1088C380 1106 376 1130 370 1146C362 1140 356 1096 360 1066Z'),{color:'#ffffff',to:'#d8d2c2',lift:5,rough:.2,rim:1.4});
    M.cut(q,G.ellipse(536,1262,17,13,24),{color:'#fff0d2',to:'#d9b27a',lift:5,rough:.3,rim:1.3})})},{lift:9,res:1.25,px:706,py:930});
  // epiglottis and vocal folds: small parts that move
  const epi=()=>art(560,1170,80,120,c=>M.cut(c,G.svg('M580 1282C570 1256 580 1212 610 1184C624 1180 628 1194 622 1208C606 1236 602 1262 598 1284Z'),{color:'#ffe08a',to:'#c98a32',lift:6,rough:.4,rim:1.6}),{lift:7,res:1.4,px:588,py:1282});
  const fold=(y,k)=>art(570,y-16,100,40,c=>{M.cut(c,G.svg(`M578 ${y-10}C604 ${y-12} 634 ${y-6} 650 ${y+4}C634 ${y+12} 602 ${y+12} 580 ${y+14}Z`),{color:'#fff3ec',to:'#eab0a6',lift:6,rough:.3,rim:1.5})},{lift:6,res:1.4,px:578,py:y});
  const t0=B.b9.t0-.12,tr=Math.max(at('b9','Trismus'),B.b9.t0-.02),ts=at('b9','trouble'),sw=at('b9','swallowing'),vo=at('b9','voice'),cg=at('b9','change'),me=at('b9','means'),ur=at('b9','urgent'),rf=at('b9','referral'),t1=B.b9.t1;
  const sec=S.group({}),body=sectionArt(),low=lowArt(),ep=epi(),v1=fold(1326,1);
  // swelling under the tongue and beside the throat narrows the way down
  const sweA=art(420,1150,220,150,c=>{for(let i=0;i<4;i++)M.cut(c,G.smooth([[440+i*14,1214+i*4],[480+i*8,1180+i*9],[546,1172+i*11],[600-i*12,1190+i*8],[612-i*14,1232],[570-i*8,1268-i*9],[500+i*4,1262-i*8]]),{color:['#ef8d72','#e2604f','#cf3c40','#ac2130'][i],to:['#d9624f','#bd3d3c','#9d222d','#74101f'][i],lift:5,rough:1.2,rim:1.3})},{lift:7,res:1.3,px:530,py:1220}),sweB=art(620,1040,110,250,c=>{for(let i=0;i<4;i++)M.cut(c,G.smooth([[706,1052+i*18],[664+i*8,1090+i*12],[640+i*11,1150+i*4],[650+i*10,1214-i*8],[690+i*3,1272-i*18],[714,1240-i*14],[716,1120+i*8]]),{color:['#ef8d72','#e2604f','#cf3c40','#ac2130'][i],to:['#d9624f','#bd3d3c','#9d222d','#74101f'][i],lift:5,rough:1.2,rim:1.3})},{lift:7,res:1.3,px:712,py:1160});
  sec.add(body,ep,v1,low,sweA,sweB);HG.add(sec);sec.show(t0-.36);sec.hide(t1+2);
  // the skin of the last picture is the page that turns: hinge at the back of the head
  const page=S.group({px:940,py:1000}),HP=[HN.head,HN.hair,HN.eye,HN.lid,HN.cheek,HN.nodes];const rest=HG.kids.filter(k=>!HP.includes(k)&&k!==sec);page.add(HN.head,HN.cheek,HN.nodes,HN.eye,HN.lid,HN.hair);HG.add(page);HG.kids=[HN.TH,sec,page,...rest.filter(k=>k!==HN.TH)];rest.forEach(k=>{if(k!==HN.TH)k.to(t0-.4,{a:0},.12,'out')});
  page.to(t0-.32,{flip:-87},.46,'io');page.hide(t0+.15);S.sfx(t0-.32,'flip',.9);HN.TH.to(t0-.42,{x:-320,rot:-40,a:0},.3,'in');
  P8.H.to(t0-.42,{y:-420},.4,'in');HG.to(t0-.34,{rot:0,x:-24,y:-78},.6,'io');
  // trismus: the jaw starts to open and locks
  low.to(tr-.02,{rot:-3.4},.16,'out').to(tr+.15,{rot:-2.2},.07,'io').to(tr+.23,{rot:-3.2},.07,'io').to(tr+.31,{rot:-2.4},.06,'io').to(tr+.38,{rot:-2.8},.1,'io');S.sfx(tr+.08,'thud',.9);
  const lock=softGlow(560,1050,190,'#ff4a3a',0);sec.add(lock);lock.to(tr+.04,{a:.85},.1,'out').to(tr+.5,{a:0},.5,'io');
  sweA.set(-2,{s:.3,a:0}).to(ts-.12,{a:1},.06).to(ts-.12,{s:1},.6,'back');sweB.set(-2,{sx:.2,a:0}).to(ts+.02,{a:1},.06).to(ts+.02,{sx:1},.6,'back');S.sfx(ts,'pop',.5);
  // three drops of water that cannot get past
  const drops=[0,1,2].map(i=>{const n=art(-19,-25,38,50,c=>{M.cut(c,G.svg('M0 -22C5 -8 14 0 14 9C14 18 7 22 0 22C-7 22 -14 18 -14 9C-14 0 -5 -8 0 -22Z'),{color:'#d5eeff',to:'#3f8fe0',lift:5,rough:0,rim:1.4});c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(-5,8,3,5,.3,0,7);c.fill()},{lift:7,res:1.5}),t=ts+.06+i*.17;n.show(t);follow(n,t,.42,bez([410,1046],[500,1012],[590,1020],[629-i*17,1126-i*42],14),{rot:false,n:8});for(let k=0;k<3;k++)n.to(t+.5+k*.24,{y:1126-i*42+7},.1,'out').to(t+.6+k*.24,{y:1126-i*42},.13,'io');n.set(-2,{x:410,y:1046});sec.add(n);return n});S.sfx(sw,'drop',.6);
  // the voice: arcs that come out thin and flat
  const wv=S.dyn((c,t)=>{const u=clamp((t-vo+.06)/.45);if(u<=0)return;const h=clamp((t-cg+.05)/.3);c.save();c.translate(322,1068);c.lineCap=c.lineJoin='round';for(let j=0;j<4;j++){const k=clamp(u*2.2-j*.3);if(k<=0)continue;const r=(44+j*40)*(1-.12*h);c.globalAlpha=k*(1-j*.05);for(const[dx,dy,v,w]of[[4,6,'rgba(6,10,34,.55)',2],[0,0,h>.5?'#ff8a62':'#ffd35e',0],[-1.5,-2.5,h>.5?'rgba(255,226,206,.75)':'rgba(255,250,220,.8)',-7]]){c.lineWidth=Math.max(2,13-j*1.5+w);c.strokeStyle=v;c.beginPath();for(let i=0;i<=44;i++){const a=Math.PI*(.74+.52*i/44),q=r+h*(9+j*3)*Math.sin(i*1.9+j*2+Math.floor(t*14)*1.7)*Math.sin(i/44*Math.PI);i?c.lineTo(Math.cos(a)*q+dx,Math.sin(a)*q+dy):c.moveTo(Math.cos(a)*q+dx,Math.sin(a)*q+dy)}c.stroke()}}c.restore()});sec.add(wv);
  v1.to(vo-.05,{rot:-7},.1,'io');for(let t=vo+.05,k=7;t<me;t+=.1,k*=-.86)v1.to(t,{rot:k},.1,'io');v1.to(me,{rot:0},.2,'out');const vg=softGlow(612,1326,96,'#ffcf6a',0);sec.add(vg);vg.to(vo-.05,{a:.8},.14,'out').to(me,{a:.25},.4,'io');S.sfx(vo,'pop',.5);
  const nm=(txt,y,t)=>{const n=S.text(txt,{size:46,color:'cream',x:40,y,align:'left',lift:8});P8.L[2].add(n);n.from(t-.03,{x:-40,a:0},.3,'back');return n};nm('Trismus',1176,tr);nm('Trouble swallowing',1230,ts);nm('Voice change',1284,vo);
  // the way out: the house with the cross, its doors open, the paper plane flies in
  const HX2=846,house=S.group({x:0}),wall=art(596,520,560,920,c=>{
   M.cut(c,G.rect(640,640,620,820),{color:'#f3ead6',to:'#b9a98c',lift:16,rough:.5,rim:2.2,paint:q=>{for(let j=0;j<17;j++)for(let i=0;i<7;i++){const x=640+i*92-(j%2)*46,y=648+j*48;M.cut(q,G.rrect(x+2,y+2,88,44,4),{color:mix('#fbf3e0','#e6d8bd',((i*7+j*5)%9)/9),to:mix('#dccdb0','#c4b290',((i*3+j)%7)/7),lift:1.6,rough:.4,rim:.9,tex:.4})}q.fillStyle=lin(q,640,0,1100,0,[[0,'rgba(255,240,206,.18)'],[1,'rgba(20,26,60,.42)']]);q.fillRect(600,600,600,900)}});
   for(const[y,h,x0]of[[606,42,612],[584,30,632]])M.cut(c,G.rect(x0,y,640,h),{color:'#3f73c4',to:'#1d3f86',lift:12,rough:.5,rim:2});for(let i=0;i<16;i++)M.lines(c,[[[620+i*32,610],[620+i*32,644]]],{color:'#0f2456',w:3,a:.5,emboss:.3});
   M.cut(c,G.ellipse(HX2,734,66,66,60),{color:'#ffffff',to:'#dfe6f2',lift:9,rough:.3,rim:1.7});M.cut(c,G.tf(G.svg('M-13 -42L13 -42L13 -13L42 -13L42 13L13 13L13 42L-13 42L-13 13L-42 13L-42 -13L-13 -13Z'),{x:HX2,y:734,s:1.05}),{color:'#ea4a50',to:'#a31b2b',lift:6,rough:.3,rim:1.6});
   for(const x of[700,992]){M.cut(c,G.rrect(x-42,684,84,108,8),{color:'#2b4a86',to:'#152a56',lift:7,rough:.3,rim:1.5});for(const[dx,dy]of[[-18,-24],[18,-24],[-18,24],[18,24]])M.hole(c,G.rrect(x+dx-15,738+dy-21,30,42,3),{color:'#ffe9a8',to:'#f0a63f',depth:4,rough:.2})}
   // door frame, dark opening
   M.cut(c,G.svg(`M${HX2-150} 1440L${HX2-150} 1040C${HX2-150} 990 ${HX2-90} 966 ${HX2} 966C${HX2+90} 966 ${HX2+150} 990 ${HX2+150} 1040L${HX2+150} 1440Z`),{color:'#3f73c4',to:'#1d3f86',lift:12,rough:.4,rim:2});M.hole(c,G.svg(`M${HX2-122} 1440L${HX2-122} 1052C${HX2-122} 1014 ${HX2-74} 994 ${HX2} 994C${HX2+74} 994 ${HX2+122} 1014 ${HX2+122} 1052L${HX2+122} 1440Z`),{color:'#fff3c4',to:'#f2a63c',depth:16,rough:.3,paint:q=>{q.fillStyle=rad(q,HX2,1200,20,240,[[0,'rgba(255,255,240,.95)'],[1,'rgba(255,190,90,0)']]);q.fillRect(HX2-160,980,320,480);for(let i=0;i<5;i++)M.cut(q,G.poly([[HX2-122+i*17,1440],[HX2-122+i*17,1290+i*14],[HX2-100+i*17,1290+i*14],[HX2-100+i*17,1440]]),{color:'#e8963a',to:'#b8641e',lift:3,a:.5});M.cut(q,G.svg(`M${HX2-22} 1300C${HX2-22} 1276 ${HX2+22} 1276 ${HX2+22} 1300L${HX2+30} 1440L${HX2-30} 1440Z`),{color:'#c97a30',to:'#8f4a18',lift:4,a:.75});M.cut(q,G.ellipse(HX2,1256,19,23,24),{color:'#d98a40',to:'#a65a22',lift:4,a:.8})}})},{lift:34,res:1});
  const leaf=v=>{const x0=v<0?HX2-122:HX2,n=art(x0,994,122,450,c=>{const s=v<0?G.svg(`M${HX2-122} 1440L${HX2-122} 1052C${HX2-122} 1014 ${HX2-74} 994 ${HX2} 994L${HX2} 1440Z`):G.svg(`M${HX2+122} 1440L${HX2+122} 1052C${HX2+122} 1014 ${HX2+74} 994 ${HX2} 994L${HX2} 1440Z`);M.cut(c,s,{color:'#2f5aa8',to:'#142c5e',lift:0,rough:.3,rim:1.8});const cx=v<0?HX2-60:HX2+60;M.hole(c,G.rrect(cx-34,1056,68,120,8),{color:'#ffe9a8',to:'#f0a63f',depth:7,rough:.3});M.cut(c,G.rrect(cx-34,1206,68,170,8),{color:'#3a6abc',to:'#1b3873',lift:5,rough:.3,rim:1.4});M.cut(c,G.rrect(v<0?HX2-20:HX2+10,1180,10,74,5),{color:'#ffdf8c',to:'#a2641a',lift:5,rough:0})},{lift:8,px:v<0?HX2-122:HX2+122,res:1});return n},d1=leaf(-1),d2=leaf(1);
  const board=plate('ED or\noral surgeon',{x:HX2,y:884});
  const spill=softGlow(HX2,1200,460,'#ffd27a',0);house.add(wall,spill,d1,d2,board);P8.L[2].add(house);house.show(me-.16);house.set(-2,{x:560}).to(me-.16,{x:0},.46,'back');HG.to(me-.16,{x:-118},.5,'io');S.sfx(me-.1,'slide',.8);S.sfx(me+.22,'thud',.8);board.to(rf,{s:1.08},.13,'out').to(rf+.14,{s:1},.45,'spring');
  for(const[d,v]of[[d1,1],[d2,-1]])d.to(ur-.1,{flip:74*v,shade:.2},.36,'io');spill.to(ur,{a:.8},.4,'out');S.sfx(ur-.05,'flip',.7);
  const pl2=S.planeArt(),PG=S.group({});PG.add(pl2);P8.L[2].add(PG);PG.show(me+.06);PG.set(-2,{x:430,y:1120,s:.4,rot:-20});follow(PG,me+.06,rf+.1-me-.06,bez([430,1100],[300,760],[640,900],[HX2,1210],22),{n:16,off:S.planeOff||0,s:[1.7,.5]});PG.hide(rf+.12);S.sfx(me+.1,'whoosh',.7);S.sfx(rf+.1,'pop',.6);spill.to(rf+.1,{a:1,s:1.2},.16,'out').to(rf+.28,{a:.8,s:1},.4,'io');
  P8.sec=sec;P8.K={t0,me,ur,rf,t1};
 }

 // ================= picture 10: the tooth stands on its own small planet; the answers circle behind it =================
 const P10=picture(10);{
  const t0=B.b10.t0+.12,wh=at('b10','Whatever'),an=at('b10','answer'),tr=at('b10','treat'),to=at('b10','tooth'),ab=at('b10','antibiotic'),ne=at('b10','never'),re=at('b10','replaces'),th=at('b10','that');
  const WX=540,WY=930,PX=540,PY=1168,PR=270,KX=540,KY=898,KS=.80,LX=541,LY=1178,A=[[176,884],[906,760],[906,1066]];
  const L0=P10.layer(-300),L1=P10.layer(-200),L2=P10.layer(-60),L3=P10.layer(0),L4=P10.layer(50);
  L0.add(art(-80,440,1240,1000,c=>{c.fillStyle='#0b142e';c.fillRect(-80,440,1240,1000)},{shadow:0,res:.3}));L0.show(t0+.2);
  // the wheel with three skies: day, night, fever
  const wheel=art(-700,-700,1400,1400,c=>{M.cut(c,G.ellipse(0,0,690,690,200),{color:'#e8b34e',to:'#7c4b14',lift:0,rough:.3});M.foil(c,-690,-690,1380,1380,{a:.4,angle:-35});M.cut(c,G.ellipse(0,0,664,664,200),{color:'#3a2410',lift:0,rim:.6,rough:0});for(let i=0;i<120;i++){const a=i/120*TAU,b=i%4===0;M.lines(c,[[pol(0,0,a,668),pol(0,0,a,b?686:678)]],{color:'#4a2a08',w:b?4:2,a:.8,emboss:true})}
   const sector=(a0,a1,f)=>{c.save();c.beginPath();c.moveTo(0,0);c.arc(0,0,660,a0,a1);c.closePath();c.clip();f();c.restore()},q=A.map(([x,y])=>[x-WX,y-WY]),hz=4*R;
   sector(Math.PI/2,Math.PI*1.5,()=>{const[x,y]=q[0];c.fillStyle=rad(c,x,y,60,760,[[0,'#ffe08e'],[.3,'#f7b550'],[.62,'#df803b'],[1,'#a24a30']]);c.fillRect(-700,-700,1400,1400);for(let i=0;i<30;i++){const a=i/30*TAU+.03,h=TAU/30*.27;M.cut(c,[[pol(x,y,a-h*.6,150),pol(x,y,a-h,1200),pol(x,y,a+h,1200),pol(x,y,a+h*.6,150)]],{color:i%2?'#ffcf72':'#f7a94a',to:i%2?'#ef9a45':'#cf6a34',lift:6,sh:.35,rough:.6,rim:.9,a:.86})}for(const[r,v]of[[232,'#f49a3a'],[204,'#ffc055']])M.cut(c,G.ellipse(x,y,r,r,120),{color:v,to:mix(v,'rust',.2),lift:8,rough:.7});facet(c,x,y,146,200,24,{alt:.88,lift:7,in:120,c:'#f2b63f'});cloud(c,x+190,y+352,104,['#ffe7bd','#ffd495','#f7b569'],{base:5});cloud(c,x-60,y+404,112,['#fff0d2','#ffdca6','#f8c07a'],{base:5})});
   sector(-Math.PI/2,hz,()=>{const[x,y]=q[1];c.fillStyle=rad(c,x,y,60,760,[[0,'#4f86d2'],[.28,'#2c56a2'],[.62,'#18306c'],[1,'#0b1434']]);c.fillRect(-700,-700,1400,1400);[430,366,308,256,212].forEach((r,i)=>M.cut(c,G.blob(x,y,r,r,{seed:i+3,amp:.02,lobes:7}),{color:['#1d3a7e','#24468f','#2c55a4','#376ab8','#4c84cf'][i],to:['#142a5f','#1a3573','#224387','#2c569b','#3b70b6'][i],lift:8,rough:.9}));const r=rng(23),st=[];for(let i=0;i<200&&st.length<20;i++){const X=16+r()*580,Y=-420+r()*400;if(Math.hypot(X,Y)>640||Math.hypot(X-x,Y-y)<196||st.some(s=>Math.hypot(s[0]-X,s[1]-Y)<58))continue;st.push([X,Y,8+r()*r()*18])}stars(c,st);M.cut(c,G.add(G.ellipse(x,y,176,176,120),G.ellipse(x+20,y-18,150,150,120)),{color:'#f4f8ff',to:'#93b3e2',lift:9,rough:.5})});
   sector(hz,Math.PI/2,()=>{const[x,y]=q[2];c.fillStyle='#5a1020';c.fillRect(-700,-700,1400,1400);[470,392,322,262,212].forEach((r,i)=>M.cut(c,G.blob(x,y,r*1.06,r,{seed:i+4,amp:.045,lobes:7}),{color:['#8a1c26','#b8322a','#dc5a2c','#f28a38','#ffb754'][i],to:['#66121e','#931f22','#bc3f24','#d8662a','#ef9440'][i],lift:9,rough:1.1,rim:1.4}));facet(c,x,y,150,182,40,{alt:.9,lift:5,in:120,c:'#f07a34'})});
   for(const a of[-Math.PI/2,hz,Math.PI/2]){const p=pol(0,0,a,662);M.lines(c,[[[0,0],p]],{color:'#e2a83e',w:9,a:1,emboss:.5})}
  },{shadow:0,res:.95});
  const wg=S.group({x:WX,y:WY});wg.add(wheel);L1.add(wg);
  const ord=S.group({x:WX,y:WY});L2.add(ord);
  const mk=(i,kind,name)=>{const g=S.group({x:A[i][0]-WX,y:A[i][1]-WY}),up=S.group({}),m=medal({s:i?.76:.98},kind),p=plate(name,{y:i===2?174:i?150:196,size:36});up.add(p,m);g.add(up);ord.add(g);return{g,up,m,p}},ans=[mk(0,'no','Treat now'),mk(1,'yes','Must wait'),mk(2,'yes','Systemic\nsigns')];
  // roll in from the right, one full turn on "Whatever the answer", then stand still
  const spin=(t,rot,d,e)=>{wg.to(t,{rot},d,e);ord.to(t,{rot},d,e);ans.forEach(a=>a.up.to(t,{rot:-rot},d,e))};wg.set(-2,{rot:120});ord.set(-2,{rot:120});ans.forEach(a=>a.up.set(-2,{rot:-120}));
  S.headline('b10',{sub:'The antibiotic is only an add-on'});P10.show(t0-.34);P10.set(-2,{x:1240}).to(t0-.34,{x:0},.56,'out');spin(t0-.34,14,.56,'out');spin(t0+.23,-366,Math.max(.6,tr-t0-.05),'io');spin(t0+.23+Math.max(.6,tr-t0-.05),-360,.4,'soft');P8.hide(t0+.26);S.sfx(t0-.3,'whoosh',.8);S.sfx(t0+.3,'whoosh',.5);S.sfx(t0+.25+Math.max(.6,tr-t0-.05),'thud',.7);
  // the planet: gum for its crust, bone inside, one tooth planted in it
  const RT=dense(G.tf(G.svg(D.premolar),{x:KX,y:KY,s:KS})[0],5),globe=les=>art(PX-PR-20,PY-PR-30,2*PR+40,2*PR+50,c=>{const wob=(r,s=0)=>[[...Array(160)].map((_,i)=>{const a=i/160*TAU,k=Math.exp(-(((Math.atan2(Math.sin(a+Math.PI/2),Math.cos(a+Math.PI/2))*r-0)/60)**2)),q=r+3*Math.sin(a*5+s)+2*Math.sin(a*9+s);return pol(PX,PY,a,q)})];
   M.cut(c,wob(PR),{color:'#f2aeb0',to:'#a83c50',lift:14,rough:.8,rim:2,paint:q=>{const r=rng(4);for(let i=0;i<900;i++){const a=r()*TAU,d=PR-14-r()*38,p=pol(PX,PY,a,d);q.fillStyle=i%2?'rgba(120,28,46,.28)':'rgba(255,228,222,.42)';q.beginPath();q.ellipse(p[0],p[1],1.6+r()*1.8,1.3+r()*1.2,0,0,7);q.fill()}for(let i=0;i<16;i++){const a=i/16*TAU+.1,p=pol(PX,PY,a,PR-60);M.vessels(q,{from:p,dir:a/R,len:34,w:5,color:i%3===1?'#4a62b8':'#c22f3c',seed:i+3,depth:4,spread:1.5,lift:1.6})}}});M.lines(c,[wob(PR-13,1)[0].concat([wob(PR-13,1)[0][0]])],{color:'#ffd9d6',w:5,a:.55});
   M.cut(c,wob(PR-58,2),{color:'#fff3d8',to:'#dcb67c',lift:10,rough:.9,rim:1.7});M.cut(c,wob(PR-72,3),{color:'#f3d9a8',to:'#cda063',lift:6,rough:.9,rim:1.3});
   const size=(x,y)=>{const d0=PR-88-Math.hypot(x-PX,y-PY);if(d0<0||inP(RT,x,y))return 0;const d1=near(RT,x,y)-24;if(d1<0)return 0;const d2=les?Math.hypot(x-LX,(y-LY)*1.55)-128:99;if(d2<0)return 0;return lerp(22,54,clamp(Math.min(d0,d1,d2)/110))};
   clip(c,wob(PR-76,3),q=>sponge(q,PX-PR,PY-PR,PX+PR,PY+PR,les?21:22,size,{strut:7.5,depth:7,tries:5000,heat:les?(u,k)=>{u.fillStyle=rad(u,LX,LY,40,240,[[0,`rgba(236,72,30,${.9*k})`],[.5,`rgba(190,40,30,${.45*k})`],[1,'rgba(120,20,20,0)']]);u.fillRect(200,800,700,700)}:null}));
   clip(c,wob(PR-56,2),q=>{M.cut(q,G.offset([RT],17),{color:'#fff6de',to:'#e8c990',lift:6,rough:.6,rim:1.3});M.hole(q,G.offset([RT],8),{color:'#7a3526',to:'#3d1812',depth:6,rough:.3});const n=normals(RT),L=[[],[]];RT.forEach((p,i)=>{if(p[1]<930||p[1]>1130)return;L[i%2].push([[p[0]-n[i][0],p[1]-n[i][1]],[p[0]+n[i][0]*8.5,p[1]+n[i][1]*8.5-4]])});M.lines(q,L[0],{color:'#eda087',w:1.4,a:.95});M.lines(q,L[1],{color:'#c65f4a',w:1.2,a:.9})});
   if(les)pit(c,LX,LY,106,68,.8,5)},{lift:30,res:1.25});
  const sick=globe(true),well=globe(false),heal=iris(well,LX,LY,t=>ramp(t,to+.05,.6)*292,{w:t=>12*(1-ramp(t,to+.05,.6)),color:'rgba(255,232,160,.95)'});
  const g1=softGlow(LX,LY,230,'#ff7a2a',.6),g2=softGlow(LX,LY,120,'#ffd070',.5),pus=S.group({x:LX,y:LY+4});pus.add(pusArt(58,38,.8,9,13,5,{res:1.6,plain:true}));
  for(const g of[g1,g2]){for(let t=t0;t<tr;t+=.7)g.to(t,{s:1.12},.22,'out').to(t+.24,{s:1},.4,'io');g.to(to-.05,{a:0,s:.4},.5,'io')}throb(pus,t0,tr,.06,.7);pus.to(to-.12,{s:0},.34,'in');pus.hide(to+.24);
  const tooth=K.tooth(S,{kind:'premolar',x:KX,y:KY,s:KS,pulp:'pdl'}),TG=S.group({px:KX,py:1150}),clean=art(KX-70,KY-240,140,540,c=>{const s=G.tf(G.svg(D.premolarPulp),{x:KX,y:KY,s:KS});M.hole(c,s,{color:'#fbe7c4',to:'#e3bd84',depth:9,rough:.3,lip:'rgba(255,250,235,.8)'})},{shadow:0,res:1.6});
  const topY=x=>Math.min(...RT.filter(p=>Math.abs(p[0]-x)<5&&p[1]<KY).map(p=>p[1])),lid=[...Array(13)].map((_,i)=>{const x=KX-32+i*64/12;return[x,topY(x)+3]});
  // access through the crown, cleaned canal, gutta-percha from the tip up, build-up on top
  const acc=art(KX-60,KY-270,120,150,c=>M.hole(c,[[...lid.map(([x,y])=>[x,y-3]),[KX+24,KY-136],[KX-24,KY-136]]],{color:'#c9ad84',to:'#fbe7c4',depth:9,rough:.4,lip:'rgba(255,250,235,.9)'}),{shadow:0,res:1.5});
  const gp=art(KX-60,KY-150,120,440,c=>{const s=G.offset(G.tf(G.svg(D.premolarPulp),{x:KX,y:KY,s:KS}),-1.5);clip(c,[s[0].map(([x,y])=>[x,Math.max(y,KY-120)])],q=>{q.fillStyle=lin(q,KX-30,0,KX+30,0,[[0,'#ff9f6a'],[.35,'#ffb98a'],[.7,'#e06a3c'],[1,'#a8401f']]);q.fillRect(KX-80,KY-160,160,480);for(let i=0;i<20;i++)M.lines(q,[[[KX-60,KY-120+i*22],[KX+60,KY-112+i*22]]],{color:'#8c3216',w:1.6,a:.35,emboss:.3})})},{shadow:0,res:1.6,dir:'up'});
  const core=art(KX-60,KY-290,120,190,c=>{M.cut(c,[[...lid,[KX+24,KY-128],[KX+12,KY-118],[KX-12,KY-118],[KX-24,KY-128]]],{color:'#8fc0f6',to:'#3f74c4',lift:6,rough:.3,rim:1.7,paint:q=>{for(let i=0;i<6;i++)M.lines(q,[[[KX-50,KY-216+i*17],[KX+50,KY-212+i*17]]],{color:'#ffffff',w:2,a:.3})}})},{lift:6,res:1.6});
  TG.add(tooth,clean,acc,gp,core);clean.set(-2,{a:0}).to(tr+.12,{a:1},.12);acc.set(-2,{a:0}).to(tr+.02,{a:1},.06);gp.set(-2,{wipe:0}).to(to-.02,{wipe:1},.42,'io');core.show(to+.3);core.from(to+.3,{y:-120},.26,'bounce');S.sfx(to,'slide',.6);S.sfx(to+.5,'thud',.7);
  const file=K.file(S,{x:KX,y:KY-760,s:1.05,color:'red'});file.show(tr-.1);file.to(tr-.1,{y:KY+252},.22,'in').to(tr+.13,{y:KY+214},.09,'io').to(tr+.22,{y:KY+256},.09,'io').to(tr+.31,{y:KY-760},.26,'in');file.hide(tr+.58);S.sfx(tr+.02,'scratch',.6);S.sfx(tr+.2,'scratch',.5);
  L3.add(sick,heal,g1,pus,file,TG,g2);
  const halo=softGlow(KX,KY-60,430,'#ffd98a',0);L2.add(halo);halo.to(to+.3,{a:.75},.5,'out');TG.to(to+.52,{s:1.03},.12,'out').to(to+.65,{s:1},.4,'spring');
  // an antibiotic tries to stand in for the tooth, and is sent off
  const cg=S.group({x:1200,y:520,rot:-10}),cp=capsule(330,140,{res:1.5});cg.add(cp);L4.add(cg);cg.show(ab-.3);cg.to(ab-.3,{x:KX+6,y:KY-90,rot:-84},.46,'back').to(ne-.02,{x:KX+22},.2,'io').to(re-.04,{x:KX-14},.08,'in').to(re+.05,{x:1330,y:380,rot:210},.5,'out');cg.hide(re+.56);S.sfx(ab-.1,'whoosh',.5);S.sfx(ab+.15,'thud',.6);S.sfx(re,'thud',.9);S.sfx(re+.08,'whoosh',.6);
  TG.to(re-.03,{s:1.09},.1,'out').to(re+.08,{s:1},.5,'spring');halo.to(re,{a:1},.12,'out').to(re+.14,{a:.7},.6,'io');
  ans.forEach((a,i)=>{a.m.to(th+.05+i*.09,{s:(i?.76:.98)*1.07},.12,'out').to(th+.18+i*.09,{s:i?.76:.98},.4,'spring');S.sfx(th+.05+i*.09,'tick',.45)});
 }
};
