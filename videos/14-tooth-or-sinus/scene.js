// Sinus or tooth?  Two lanterns in a face: one sinus is clear night-blue air, the other is packed with amber cloud that a dead tooth is feeding.
const M=require('../kit2/material.js');
module.exports=(S,T)=>{
const {K,G,D,PAL,mix,lerp,clamp,rng,noise1,E,createCanvas,measure}=T,{cut,hole,plies,lines,vessels,foil}=M;
const at=(b,w,n)=>S.at(b,w,n),B=S.B,P=c=>PAL[c]||c,LO=+(process.env.KIT_LO||1);
S.opts.backdrop=[3,4,1];S.opts.frame=false;S.world('house');

// ---------- geometry ----------
const dense=(p,step=5,closed=true)=>{const q=closed?[...p,p[0]]:p,L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const Z=L[L.length-1],n=Math.max(4,Math.round(Z/step)),o=[];let j=1;for(let i=0;i<(closed?n:n+1);i++){const d=Z*i/n;while(j<L.length-1&&L[j]<d)j++;const u=(d-L[j-1])/((L[j]-L[j-1])||1);o.push([lerp(q[j-1][0],q[j][0],u),lerp(q[j-1][1],q[j][1],u)])}return o};
const soft=(p,n=2,closed=true)=>{for(;n-->0;)p=p.map((v,i)=>{const a=p[(i-1+p.length)%p.length],b=p[(i+1)%p.length];return!closed&&(i===0||i===p.length-1)?v:[(a[0]+2*v[0]+b[0])/4,(a[1]+2*v[1]+b[1])/4]});return p};
const nrm=p=>{let A=0;const n=p.length;for(let i=0;i<n;i++){const q=p[(i+1)%n];A+=p[i][0]*q[1]-q[0]*p[i][1]}const g=A>0?1:-1;return p.map((v,i)=>{const a=p[(i-1+n)%n],b=p[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[g*(b[1]-a[1])/L,-g*(b[0]-a[0])/L]})};
const inside=(s,x,y)=>{let r=false;for(const p of s)for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
// grow (+) or shrink (-) an outline in small safe steps
const inset=(s,d)=>s.map(p=>{let q=dense(p,6);const n=Math.max(1,Math.ceil(Math.abs(d)/7)),h=d/n;for(let k=0;k<n;k++){const v=nrm(q);q=dense(soft(q.map((a,i)=>[a[0]+v[i][0]*h,a[1]+v[i][1]*h]),2),6)}return q});
const mir=s=>s.map(p=>p.map(([x,y])=>[1080-x,y])),sym=r=>G.smooth([...r,...r.slice().reverse().map(([x,y])=>[1080-x,y])]),off=G.offset,line=p=>G.smooth(p,false)[0];
const trace=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
const wob=(x,y,a,b,s=0)=>{const n=Math.max(14,Math.min(44,Math.round((a+b)*.55))),p=[];for(let i=0;i<n;i++){const q=i/n*6.2832,k=1+.022*Math.sin(q*3+s*7)+.014*Math.sin(q*7+s*13)+.008*Math.sin(q*13+s*3);p.push([x+Math.cos(q)*a*k,y+Math.sin(q)*b*k])}return[p]};
const N0={thick:0,rim:0,shadow:0,lift:0,plies:0},SHEET={plies:0,rough:.7,tex:.4};
// everything added between clipOn and clipOff in a group is seen only inside the shape
const clipOn=(g,shape)=>{const f=typeof shape==='function'?shape:()=>shape;g.add(S.dyn((c,t,n)=>{c.restore();c.save();c.setTransform(...n._scr);trace(c,f(t));c.clip('evenodd');c.save()}));return g};
const clipOff=g=>{g.add(S.dyn(c=>{c.restore();c.restore();c.save()}));return g};

// one small piece of paper, light enough to use by the thousand (no grain pattern of its own)
const snip=(c,shape,o={})=>{const s=typeof shape==='string'?G.svg(shape):shape,b=G.bbox(s);if(!(b.w>0&&b.h>0))return;const m=c.getTransform(),k=Math.hypot(m.a,m.b)||1,f=o.lift??4;c.save();c.globalAlpha*=o.a??1;if(f>0){c.shadowColor=`rgba(3,8,28,${o.sh??.5})`;c.shadowBlur=f*1.5*k;c.shadowOffsetX=f*.5*k;c.shadowOffsetY=f*.8*k}
 let v=P(o.color||'cream');if(o.to){const g=o.round?c.createRadialGradient(b.x+b.w*.36,b.y+b.h*.3,b.w*.05,b.x+b.w*.5,b.y+b.h*.5,Math.max(b.w,b.h)*.62):c.createLinearGradient(b.x+b.w*.1,b.y,b.x+b.w*.35,b.y+b.h);g.addColorStop(0,v);g.addColorStop(1,P(o.to));v=g}
 trace(c,s);c.fillStyle=v;c.fill('evenodd');c.shadowColor='rgba(0,0,0,0)';c.shadowBlur=0;c.shadowOffsetX=c.shadowOffsetY=0;const e=(o.rim??1)*Math.min(2,.5+Math.min(b.w,b.h)*.04);if(e>.2){c.clip('evenodd');c.lineJoin='round';c.lineWidth=e*2;c.save();c.translate(e*.62,e*.8);trace(c,s);c.strokeStyle=`rgba(255,252,240,${o.hi??.5})`;c.stroke();c.restore();c.save();c.translate(-e*.62,-e*.8);trace(c,s);c.strokeStyle=`rgba(4,9,30,${o.lo??.3})`;c.stroke();c.restore()}c.restore()};

// ---------- cloud: rows of scalloped banks, every bank a stack of sheets following the same billows, bright on top and dark where the next one covers it ----------
const billow=(c,x,y,r,w,{hi,mid,lo,edge='#ffedb0',n=3,sq=.94,lift=5})=>{const s=r/34;for(let i=0;i<n;i++){const q=r*(1-i*.31),X=x-i*r*.13,Y=y-i*r*.17,sh=wob(X,Y,q,q*sq,w*9+i),m=c.getTransform(),k=Math.hypot(m.a,m.b)||1,f=Math.max(1.4,(lift-i*1.4)*s);
  c.save();c.shadowColor=`rgba(48,16,4,${i?.42:.62})`;c.shadowBlur=f*1.7*k;c.shadowOffsetX=f*.5*k;c.shadowOffsetY=f*.8*k;const g=c.createLinearGradient(X-q*.5,Y-q,X+q*.4,Y+q);g.addColorStop(0,mix(hi,'#fff6cf',i*.1));g.addColorStop(.5,mix(mid,hi,i*.1));g.addColorStop(1,mix(lo,mid,i*.12));c.fillStyle=g;trace(c,sh);c.fill();c.shadowColor='rgba(0,0,0,0)';c.shadowBlur=0;c.shadowOffsetX=c.shadowOffsetY=0;
  c.clip();const e=Math.min(2.2,.6+r*.028);c.lineWidth=e*2;c.translate(e*.6,e*.85);trace(c,sh);c.strokeStyle=edge;c.globalAlpha*=.62-i*.1;c.stroke();c.restore()}};
const bank=(x0,x1,top,bot,{r=34,seed=1,rows=4,cols=['#ffe7a6','#f6bd4c','#c9791f','#7a3c10'],edge='#fff0bd',grow=.12,n=4,gap=1.25,sq=.94,deep=.55,pitch=.78,line=.6}={})=>{const R=rng(seed),f=typeof top==='function'?top:()=>top,Q=[],rowsQ=[];
 for(let k=0;k<rows;k++){const q=r*(1+grow*k),row=[];let x=x0-q+R()*q;while(x<x1+q){const u=R(),rr=q*(.62+.62*u);row.push({x,y:f(clamp(x,x0,x1))+q*.95+k*q*pitch+(R()-.5)*q*.22,r:rr,k,w:R()});x+=rr*gap*(.72+.4*R())}rowsQ.push(row);Q.push(...row)}
 const hgt=(row,d,x)=>{let y=1e9;for(const p of row){const q=p.r-d;if(q>0&&Math.abs(x-p.x)<q)y=Math.min(y,p.y-Math.sqrt(q*q-(x-p.x)**2)*sq)}return y},step=Math.max(2,r/14);
 const edgeOfRow=(row,d,base)=>{const o=[];for(let x=x0-4;x<=x1+4;x+=step){const y=hgt(row,d,x);o.push([x,Math.min(y,base)])}return o};
 const base0=row=>{const m=row.reduce((a,p)=>a+p.y,0)/row.length;return m+r*.1},env=edgeOfRow(rowsQ[0],0,base0(rowsQ[0])),shape=[[...env,[x1,bot],[x0,bot]]],yT=Math.min(...env.map(p=>p[1])),[a,b,c0,d]=cols;
 const paint=c=>{const m=c.getTransform(),K=Math.hypot(m.a,m.b)||1;c.fillStyle=d;c.fillRect(x0-20,yT-20,x1-x0+40,bot-yT+40);
  rowsQ.forEach((row,k)=>{const q=r*(1+grow*k),B=base0(row),y0=B-q*1.25,y1=B+q*pitch*1.55,v=clamp((B-yT)/Math.max(1,bot-yT))*deep/.55,H=mix(a,b,clamp(v)*.9),I=mix(b,c0,clamp(v)*.8),L=mix(c0,d,.35+clamp(v)*.55);
   for(let i=0;i<n;i++){const e=edgeOfRow(row,i*q*.2,B+i*q*.05+(i?q*.16:0)),p=[[...e.map(([x,y])=>[x-i*q*.03,y+i*q*.035]),[x1+6,bot+10],[x0-6,bot+10]]],F=(i?3.2:7.5)*Math.max(.7,r/40);c.save();c.shadowColor=`rgba(44,14,4,${i?.34:.6})`;c.shadowBlur=F*1.8*K;c.shadowOffsetX=F*.2*K;c.shadowOffsetY=-F*.12*K;
    const g=c.createLinearGradient(0,y0+i*q*.14,0,y1);g.addColorStop(0,mix(H,'#fffdf0',i===0?.34:.02));g.addColorStop(.42,mix(I,H,i*.1));g.addColorStop(1,L);c.fillStyle=g;trace(c,p);c.fill();c.shadowColor='rgba(0,0,0,0)';c.shadowBlur=0;c.shadowOffsetX=c.shadowOffsetY=0;
    c.lineWidth=Math.min(2.4,.7+r*.022)*(i?.75:1.1);c.strokeStyle=edge;c.globalAlpha*=(i?.42:.85)*line/.6;c.lineJoin='round';c.beginPath();e.forEach(([x,y],j)=>{const X=x-i*q*.03+.6,Y=y+i*q*.035+.9;j?c.lineTo(X,Y):c.moveTo(X,Y)});c.stroke();c.restore()}})};
 return{shape,paint,puffs:Q,env}};
// a veil of dusk over a picture with pools of light left open; spots [x,y,r,strength]
const dusk=(spots,{a=.8,color='#2b2550',x=-200,y=420,w=1480,h=1120,z=34,q=5,blend='multiply'}={})=>{const w1=Math.ceil(w/q),h1=Math.ceil(h/q),cv=createCanvas(w1,h1),c=cv.getContext('2d');c.fillStyle=color;c.fillRect(0,0,w1,h1);c.globalCompositeOperation='destination-out';for(const[sx,sy,r,k]of spots){const X=(sx-x)/q,Y=(sy-y)/q,g=c.createRadialGradient(X,Y,0,X,Y,r/q);g.addColorStop(0,`rgba(0,0,0,${k})`);g.addColorStop(.4,`rgba(0,0,0,${k*.78})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w1,h1)}
 return S.dyn(d=>{d.globalAlpha*=a;d.globalCompositeOperation=blend;d.drawImage(cv,x,y,w,h);d.globalCompositeOperation='source-over'},{z})};
// a number carved into the sheet it stands on: dark floor, shadow falling in from the upper left, light on the lower lip
const glyphs=(d,txt,x,y,size,ls)=>{for(const g of[...txt]){d.fillText(g,x,y);x+=measure(g,size,700,0)+ls}};
const carve=(c,txt,x,y,size,{color='#4a1d0a',to='#7c3c10',depth=13,lip='#ffefb8',ls=-.035,sh=.9,glow}={})=>{const m=c.getTransform(),k=Math.hypot(m.a,m.b)||1,L=ls*size,w=measure(txt,size,700,L),pad=size*.16,cw=Math.ceil((w+2*pad)*k),ch=Math.ceil(size*1.24*k),mk=()=>{const q=createCanvas(cw,ch),d=q.getContext('2d');d.scale(k,k);d.font=T.font(size,700);d.textBaseline='alphabetic';return[q,d]},bx=pad,by=size*.92;
 const[A,a]=mk();a.fillStyle='#fff';glyphs(a,txt,bx,by,size,L);const tint=v=>{const[q,d]=mk();d.setTransform(1,0,0,1,0,0);d.drawImage(A,0,0);d.globalCompositeOperation='source-in';d.fillStyle=v;d.fillRect(0,0,cw,ch);return q};
 const[I,n]=mk();n.setTransform(1,0,0,1,0,0);n.fillStyle='#000';n.fillRect(0,0,cw,ch);n.globalCompositeOperation='destination-out';n.drawImage(A,0,0);
 const[F,f]=mk();f.setTransform(1,0,0,1,0,0);f.drawImage(A,0,0);f.globalCompositeOperation='source-in';const g=f.createLinearGradient(0,0,cw*.2,ch);g.addColorStop(0,color);g.addColorStop(1,to);f.fillStyle=g;f.fillRect(0,0,cw,ch);f.globalCompositeOperation='source-atop';if(glow){const r=f.createRadialGradient(cw*.5,ch*.95,0,cw*.5,ch*.95,cw*.6);r.addColorStop(0,glow);r.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=r;f.fillRect(0,0,cw,ch)}
 f.shadowColor=`rgba(12,2,0,${sh})`;f.shadowBlur=depth*1.5*k;f.shadowOffsetX=depth*.55*k;f.shadowOffsetY=depth*.95*k;f.drawImage(I,0,0);f.shadowBlur=depth*.4*k;f.shadowOffsetX=depth*.2*k;f.shadowOffsetY=depth*.3*k;f.drawImage(I,0,0);
 const X=x-w/2-pad,Y=y-size*.36-size*.2,put=(q,dx,dy,al=1)=>{c.save();c.globalAlpha*=al;c.drawImage(q,X+dx,Y+dy,cw/k,ch/k);c.restore()},e=Math.max(1,size*.011);put(tint(lip),e*1.1,e*1.7,.95);put(tint('#2a0c04'),-e*.8,-e*1.1,.6);put(F,0,0);return w};
// words set in the sheet's own ink, centred
const inkText=(c,txt,x,y,size,color='#3a1608',{a=1,w=600,ls=-.01,al='center'}={})=>{c.save();c.globalAlpha*=a;c.font=T.font(size,w);c.fillStyle=P(color);c.textBaseline='alphabetic';let W=0;for(const g of[...txt])W+=measure(g,size,w,0)+ls*size;x-=al==='center'?W/2:al==='right'?W:0;for(const g of[...txt]){c.fillText(g,x,y);x+=measure(g,size,w,0)+ls*size}c.restore()};
// every picture is one group; it is on stage only between its two times
const stage=(t0,t1,o={})=>{const g=S.group({px:540,py:960,...o});g.t0=t0;g.t1=t1;return g};
// a drawing with no paper edge of its own, baked once and laid down like a transfer
const decal=(x,y,w,h,paint,{res=1.25,...o}={})=>{let cv;const n=S.dyn(d=>{if(!cv){const k=res*LO;cv=createCanvas(Math.ceil(w*k),Math.ceil(h*k));const c=cv.getContext('2d');c.scale(k,k);c.translate(-x,-y);paint(c)}d.drawImage(cv,x,y,w,h)},o);return n};
// a true circle, and struck gold: light runs round it
const circ=(r,n=140)=>[[...Array(n)].map((_,i)=>[Math.cos(i/n*6.2832)*r,Math.sin(i/n*6.2832)*r])],sheen=(c,r,a0,k=1)=>{const g=c.createConicGradient(a0,0,0),st=[[0,'#fff6cc'],[.07,'#f6d27a'],[.16,'#b97d24'],[.27,'#f0c25e'],[.36,'#fff2bb'],[.45,'#d49a37'],[.58,'#85530f'],[.7,'#d9a03c'],[.79,'#fff0b2'],[.88,'#c98c2c'],[1,'#fff6cc']];for(const[u,v]of st)g.addColorStop(u,mix(v,'#e2ab48',1-k));c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r)};

// ========== PICTURE A: the face, cut open like a coronal slice ==========
// upper molar cut from facial to palatal: palatal root toward the midline, facial root outside (drawn crown up, the kit flips it)
D.coronal='M-118 -52 C-142 -92 -168 -140 -166 -196 C-164 -252 -132 -300 -96 -300 C-62 -300 -40 -258 -6 -232 C26 -258 52 -306 92 -306 C134 -304 160 -250 158 -196 C156 -142 142 -92 120 -52 C132 0 144 84 144 164 C144 232 134 292 118 322 C110 336 98 336 92 322 C82 262 70 196 48 130 C36 92 20 54 2 48 C-18 54 -38 96 -54 142 C-74 204 -88 268 -104 322 C-110 338 -124 338 -132 324 C-150 290 -162 230 -160 160 C-158 84 -136 4 -118 -52Z';
D.coronalDentin='M-112 -48 C-128 -86 -138 -124 -134 -168 C-130 -212 -114 -238 -94 -238 C-66 -238 -42 -206 -6 -188 C28 -206 54 -244 88 -244 C116 -242 130 -208 128 -168 C126 -124 126 -86 114 -48 C126 4 137 86 137 164 C137 226 128 282 113 312 C107 322 101 320 98 310 C88 256 76 192 54 126 C40 86 22 46 2 41 C-20 46 -44 90 -60 138 C-80 200 -94 262 -110 312 C-114 322 -120 322 -126 312 C-143 280 -154 224 -153 160 C-151 86 -130 6 -112 -48Z';
D.coronalPulp='M-66 -62 C-78 -98 -88 -130 -88 -160 C-74 -140 -58 -122 -36 -114 C-16 -108 10 -108 30 -114 C52 -122 68 -144 82 -168 C84 -136 76 -98 68 -62 C74 -30 88 20 97 76 C108 140 112 210 108 306 C100 250 90 190 76 130 C62 74 44 12 24 -14 C10 -26 -14 -26 -28 -12 C-50 14 -72 74 -88 130 C-102 188 -110 250 -118 308 C-126 240 -124 172 -114 110 C-102 44 -76 -14 -66 -62Z';
for(const k of['','Dentin','Pulp'])D['coronalL'+k]=G.svg(D['coronal'+k]).map(p=>p.map(([x,y])=>[-x,y]).reverse());

const FTX=802,FTY=1184,FTS=.41,TIP=[FTX+105*FTS,FTY-330*FTS];
const sinR=G.smooth([[690,812],[736,794],[806,787],[880,792],[942,808],[970,842],[966,890],[943,934],[919,974],[901,1014],[882,1044],[848,1036],[818,1062],[788,1060],[754,1040],[722,1050],[700,1020],[689,970],[683,910],[682,856]]),sinL=mir(sinR);
const noseS=sym([[540,596],[560,604],[577,640],[588,690],[600,742],[620,802],[641,870],[652,936],[650,996],[630,1030],[590,1040],[540,1042]]);
const skinS=sym([[540,430],[700,440],[860,480],[968,560],[1028,668],[1056,790],[1058,900],[1042,1010],[1018,1120],[986,1230],[934,1350],[862,1460],[700,1540],[540,1560]]);
const boneS=sym([[540,500],[700,500],[860,520],[944,570],[985,650],[1004,740],[1010,820],[992,884],[956,922],[936,962],[932,1020],[938,1080],[932,1130],[908,1168],[866,1174],[802,1150],[742,1172],[712,1160],[694,1120],[676,1084],[646,1064],[600,1054],[540,1052]]);
const mouthS=sym([[540,1070],[640,1080],[700,1130],[760,1160],[880,1150],[930,1130],[946,1112],[956,1180],[946,1260],[920,1340],[880,1430],[700,1520],[540,1530]]);
const orbR=G.smooth([[694,640],[730,600],[800,586],[866,596],[908,634],[914,684],[884,734],[820,758],[748,752],[704,716],[688,676]]);
const ostR=G.tf(G.rrect(-30,-8,60,16,8),{x:663,y:846,rot:-20});
const lob=(c,shape,g,seed,{a='#f7dca0',b='#dba95a',lift=2.2}={})=>{const bb=G.bbox(shape),Q=[[],[],[]];M.cells(bb.x-g,bb.y-g,bb.w+2*g,bb.h+2*g,g,seed,{strut:g*.12,jit:.9}).forEach((q,i)=>Q[(i*7+i%5)%3].push(q.q));c.save();trace(c,shape);c.clip('evenodd');Q.forEach((s,i)=>s.length&&snip(c,s,{color:mix(a,b,i*.28),to:mix(a,b,.55+i*.2),lift,rim:.55}));c.restore()};
const stipple=(c,shape,n,seed,dk='rgba(110,24,36,.22)',lt='rgba(255,230,222,.35)')=>{const b=G.bbox(shape),r=rng(seed);for(let i=0;i<n;i++){const x=lerp(b.x,b.x+b.w,r()),y=lerp(b.y,b.y+b.h,r());if(!inside(shape,x,y))continue;const q=.9+r()*1.3;c.fillStyle=dk;c.beginPath();c.ellipse(x,y,q*1.25,q,0,0,7);c.fill();c.fillStyle=lt;c.beginPath();c.ellipse(x+.8,y+1.2,q*.9,q*.6,0,0,7);c.fill()}};
const paintHead=c=>{const both=(f)=>{f(s=>s);f(s=>mir(s))};
 // skin, in stepped sheets
 const g=c.createLinearGradient(0,560,0,1420);g.addColorStop(0,'#d9967a');g.addColorStop(.5,'#c57a68');g.addColorStop(1,'#8d4a52');c.fillStyle=g;c.fillRect(-20,400,1120,1200);
 lines(c,[4,8,12].map(d=>{const p=inset(skinS,-d)[0];return[...p,p[0]]}),{color:'#6e2f3a',w:1.1,a:.35,emboss:.4});
 // fat, a honeycomb of lobules
 const fat=inset(skinS,-17);hole(c,fat,{color:'#c98f45',to:'#8d5a33',depth:7,lip:'rgba(255,226,196,.6)'});lob(c,fat,17,3,{a:'#f3cf8c',b:'#cf9a50'});
 // muscle with its fibres
 const mus=inset(skinS,-43);hole(c,mus,{color:'#a03a42',to:'#5e1d2c',depth:9,lip:'rgba(255,210,180,.5)'});
 const F=[],F2=[];for(const d of[-1,1])for(let i=0;i<54;i++){const u=i/53,x0=lerp(520,372,u),x1=lerp(470,330,u),p=[];for(let k=0;k<=10;k++){const v=k/10;p.push([540+d*(lerp(x0,x1,v)-26*Math.sin(v*3)),lerp(880,1440,v)])}(i%2?F:F2).push(p)}c.save();trace(c,mus);c.clip('evenodd');lines(c,F,{color:'#3f1020',w:2.2,a:.5});lines(c,F2,{color:'#e98a80',w:1.6,a:.42});c.restore();
 // mouth: the cheek lining first, then the dark
 cut(c,inset(mouthS,12),{color:'#d98088',to:'#8d3b4c',lift:5,rough:.6});hole(c,mouthS,{color:'#2c1226',to:'#120a1a',depth:16,lip:'rgba(255,190,186,.35)'});
 // bone plate
 cut(c,boneS,{color:'#f2dcb2',to:'#d5ab6c',lift:9,rough:.6,rim:1.3});
 const holes=[sinR,sinL,noseS,orbR,mir(orbR)],hz=holes.map(h=>dense(h[0],9)),tR=G.tf(G.svg(D.coronal),{x:FTX,y:FTY,s:FTS,sy:-FTS}),tL=mir(tR),tz=[tR,tL].map(h=>dense(h[0],9)),bz=dense(boneS[0],9),near=(L,x,y)=>{let d=1e9;for(const p of L)d=Math.min(d,(p[0]-x)**2+(p[1]-y)**2);return Math.sqrt(d)};
 M.trabecle(c,boneS,{seed:11,pitch:23,open:.93,strut:.26,keep:([x,y])=>inside(boneS,x,y)&&!holes.some(h=>inside(h,x,y))&&near(bz,x,y)>15&&hz.every(h=>near(h,x,y)>19)&&tz.every(h=>near(h,x,y)>17)&&(Math.abs(x-540)>66||y>1000)});
 lines(c,[-5,-9].map(d=>{const p=inset(boneS,d)[0];return[...p,p[0]]}),{color:'#8c5f2c',w:1,a:.32});
 // each opening: a bright cortical rim, then the pink lining
 for(const h of[sinR,sinL,noseS]){cut(c,G.add(inset(h,14),h),{color:'#fff1d2',to:'#e6c48c',lift:4,rough:.5,rim:1.2});cut(c,G.add(inset(h,6.5),h),{color:'#f0a5a4',to:'#c0606c',lift:3,rough:.4,rim:1})}
 both(m=>{hole(c,m(ostR),{color:'#1a1f45',to:'#33508f',depth:5,rough:.3});
  // ethmoid air cells beside the nose
  for(const[x,y,a,b,s]of[[642,628,17,21,2],[622,676,13,17,5],[652,680,15,19,7],[634,726,13,15,9],[664,734,14,15,4],[612,634,9,13,3]]){const q=m(G.blob(x,y,a,b,{seed:s,amp:.14}));cut(c,inset(q,4),{color:'#f3b0ab',to:'#c9707a',lift:2,rough:.3});hole(c,q,{color:'#121c42',to:'#3d6ab4',depth:6,rough:.3})}
  // orbit: bony rim, fat, the straight muscles of the eye
  const o=m(orbR);cut(c,inset(o,9),{color:'#fff1d2',to:'#e6c48c',lift:4,rough:.5});hole(c,o,{color:'#c98a4a',to:'#8d5333',depth:10});lob(c,inset(o,-3),20,m([[[0,0]]])[0][0][0]?6:8,{a:'#f5c98a',b:'#d08d4c'});
  for(const[x,y,a,b]of[[802,604,37,10],[802,741,37,10],[709,674,10,31],[895,674,10,31],[732,617,13,10]]){const q=m(G.ellipse(x,y,a,b)),X=G.bbox(q),v=b>a,L=[];cut(c,q,{color:'#c9474a',to:'#7f2230',lift:4,rough:.5});for(let i=1;i<5;i++)L.push(v?[[X.x+X.w*i/5,X.y+5],[X.x+X.w*i/5,X.y+X.h-5]]:[[X.x+6,X.y+X.h*i/5],[X.x+X.w-6,X.y+X.h*i/5]]);lines(c,L,{color:'#ffb3a0',w:1.1,a:.6})}
  // socket: lamina dura, then the ligament space round the roots
  const t=m(tR),sk=d=>[soft(dense(off(t,d)[0].map(([x,y])=>[x,Math.min(y,FTY-12)]),6),2)];cut(c,sk(13),{color:'#fff0d0',to:'#e2bf86',lift:4,rough:.4});hole(c,sk(5.5),{color:'#6e3527',to:'#3d1c15',depth:5,rough:.2})});
};
const face=S.group({px:540,py:960}),fa=(...n)=>{face.add(...n);return n[0]};
// the clear cave: night air in receding arches, a pale light far at the back
const cave=(shape,cols,back,seed)=>{const g=S.group(),b=G.bbox(shape),cx=b.x+b.w/2,cy=b.y+b.h/2;clipOn(g,inset(shape,3));const box=G.rect(b.x-90,b.y-90,b.w+180,b.h+180);
 g.wall=S.paper(box,{color:back[0],to:back[1],z:-260,...N0,paint:c=>{const q=c.createRadialGradient(cx,cy-20,10,cx,cy,b.w*.62);q.addColorStop(0,back[0]);q.addColorStop(1,back[1]);c.fillStyle=q;c.fillRect(b.x-90,b.y-90,b.w+180,b.h+180);for(let i=0;i<4;i++)vessels(c,{from:[cx+(i-1.5)*60,b.y+b.h*.96],dir:-90+(i-1.5)*16,len:78,w:3.4,depth:4,seed:seed+i,color:back[2],a:.5,lift:1})}});g.add(g.wall);
 g.rings=cols.map((k,i)=>{const n=cols.length,j=n-1-i,h=inset(shape,-(j+.35)*b.w*.062).map(p=>soft(p,j*26));const s=S.paper(G.add(box,h),{color:k,to:mix(k,'#060a1e',.35),z:-46*(j+1),lift:12,thick:3,...SHEET,rough:1.1,rim:1.2});g.add(s);return s});return g};
const NIGHT=['#4d82cf','#2f5fae','#1f4488','#152f63','#0e1f46'],AMB=['#e08c22','#b96a18','#8a4a14','#5e3014','#3a1d14'];
const cL=cave(sinL,NIGHT,['#9cc6f7','#4f83cc','#7fa9e6'],3);clipOff(cL);
const cR=cave(sinR,AMB,['#fff0b8','#f0a93a','#c96a28'],9);
// the same cave with its own clear night, only lit at the end
const blueR=(()=>{const g=cave(sinR,NIGHT,['#b4d6ff','#5b92da','#7fa9e6'],5),L=g.kids.slice(1);g.kids.length=0;g.t1=-1;cR.add(...L);L.forEach(n=>n.set(-9,{a:0}));return L})();
// the cloud: far banks are lit from behind, near banks are deep amber
const LEV=[[800,['#fff0b0','#f8bf4a','#d4831f','#8a4512'],27,-215],[842,['#ffe392','#f2ac36','#c4731a','#7c3b10'],29,-170],[892,['#ffd673','#e99b28','#b36315','#6d320e'],31,-124],[942,['#fcc658','#dc8a1f','#9f5312','#5c290d'],32,-80],[992,['#f3b242','#c97718','#8a4510','#4c210c'],33,-40]];
const banks=LEV.map(([y,cols,r,z],i)=>{const q=bank(640,1010,x=>y+10*Math.sin(x/47+i*1.7),1150,{r,seed:i*5+3,rows:Math.ceil((1090-y)/(r*1.05)),cols}),n=S.paper(q.shape,{color:cols[1],to:cols[3],z,lift:11,thick:3,...SHEET,rough:.5,res:1.5,paint:q.paint});cR.add(n);n.sway({x:4+i,y:2.4,period:4.4+i*.6,phase:i*.23});return n});
clipOff(cR);fa(cL,cR);
// nose: a rose cave with its own arches, septum and scrolls
const cN=S.group();clipOn(cN,inset(noseS,2));cN.add(S.paper(G.rect(400,560,280,520),{color:'#6d4460',to:'#3b2340',z:-150,...N0}));
[['#53304f',-46,-104],['#3b2140',-27,-66],['#271630',-11,-32]].forEach(([k,d,z])=>cN.add(S.paper(G.add(G.rect(380,540,320,560),inset(noseS,d)),{color:k,to:mix(k,'#0a0616',.3),z,lift:11,thick:3,...SHEET})));
clipOff(cN);fa(cN);
fa(S.paper(G.add(skinS,sinR,sinL,noseS),{color:'#cf8a72',to:'#8d4a52',lift:14,thick:6,plies:0,rough:.7,res:1.5,tex:.4,paint:paintHead}));
fa(S.paper(sym([[546,590],[549,700],[551,820],[550,930],[555,1046]]),{color:'#f1c9b6',to:'#c98078',z:6,lift:12,thick:3,...SHEET,res:1.5,paint:c=>{const s=sym([[541.5,600],[543.5,700],[544.5,820],[544,930],[547,1042]]);cut(c,s,{color:'#fff0d2',to:'#e4c18a',lift:2,rough:.3});for(const d of[-1,1])for(let i=0;i<7;i++)vessels(c,{from:[540+d*8,640+i*58],dir:80,len:36,w:1.6,depth:3,seed:i+3,color:'#a83c4c',a:.7,lift:0})}}));
const TURB=['M656 876 C630 868 600 876 587 904 C575 932 580 970 602 985 C622 996 643 984 642 963 C640 946 622 944 615 956 C609 934 619 916 640 915 C648 914 654 916 658 918Z','M592 708 C573 728 564 770 569 808 C574 842 598 854 612 839 C622 826 614 807 601 810 C596 788 602 758 618 740 C613 726 604 714 592 708Z','M578 648 C566 662 561 688 567 706 C573 717 585 712 585 701 C580 692 582 676 590 664 C588 656 584 651 578 648Z'];
for(const d of TURB)for(const m of[s=>s,mir]){const s=m(G.svg(d)),b=G.bbox(s);fa(S.paper(s,{color:'#e58f97',to:'#a8485a',z:10,lift:13,thick:4,...SHEET,res:1.6,paint:c=>{plies(c,s,{n:2,step:5,color:'#f0a9ac',to:'#fbd3cc',lift:2.5});for(let i=0;i<4;i++)vessels(c,{from:[b.x+b.w*(.3+.13*i),b.y+b.h*.12],dir:84,len:b.h*.4,w:2,depth:3,seed:i+7,color:'#a83c4c',a:.65,lift:0});stipple(c,s,160,4)}}))}
// tongue
const tongS=sym([[540,1150],[590,1146],[650,1164],[690,1204],[700,1270],[690,1360],[660,1480],[540,1520]]);
fa(S.paper(tongS,{color:'#d4757a',to:'#7e3344',z:-6,lift:16,thick:5,...SHEET,res:1.3,paint:c=>{plies(c,tongS,{n:3,step:15,color:'#db8183',to:'#eeaaa3',lift:4});const r=rng(8);for(let i=0;i<900;i++){const x=lerp(400,680,r()),y=lerp(1160,1420,r());if(!inside(inset(tongS,-14),x,y))continue}lines(c,[line([[540,1176],[536,1240],[541,1310],[538,1420]])],{color:'#7a2b3a',w:7,a:.5,emboss:.35,taper:.3});stipple(c,tongS,2600,5,'rgba(120,30,44,.30)','rgba(255,226,216,.55)')}}).sway({y:2.5,period:4.5}));
// gum and the lining of the palate
const gumS=sym([[540,1048],[600,1050],[646,1061],[678,1084],[697,1122],[716,1158],[742,1172],[802,1160],[866,1174],[908,1166],[930,1130],[938,1090],[960,1096],[958,1132],[940,1168],[908,1198],[866,1212],[840,1206],[802,1196],[762,1206],[738,1212],[706,1196],[680,1160],[656,1118],[620,1094],[580,1086],[540,1086]]);
fa(S.paper(gumS,{color:'#e79ca5',to:'#b9566a',z:8,lift:11,thick:4,...SHEET,res:1.5,paint:c=>{plies(c,gumS,{n:2,step:7,color:'#ee aab0'.replace(' ',''),to:'#fbd0cc',lift:3});for(let i=0;i<14;i++)vessels(c,{from:[lerp(150,930,i/13),1070+((i*37)%60)],dir:70+i*9,len:44,w:2.2,depth:3,seed:i+2,color:'#a83c4c',a:.55,lift:0});stipple(c,gumS,3000,6)}}));
// eyes: the globe in section, sclera, choroid, retina, then the clear gel
const eyes=[mir(orbR),orbR].map((o,i)=>{const x=i?802:278,d=i?-1:1,C=(r,dx=0,dy=0)=>wob(dx,dy,r,r,r);const g=S.paper(C(60),{x,y:673,z:14,px:0,py:0,color:'#fdf7ea',to:'#cfc3b4',lift:12,thick:4,...SHEET,res:1.7,paint:c=>{lines(c,[56.5,54.6].map(r=>{const p=C(r)[0];return[...p,p[0]]}),{color:'#a99b8c',w:.8,a:.5});hole(c,C(52),{color:'#7d2c3c',to:'#4e1a2c',depth:3,rough:.2});snip(c,C(49.5),{color:'#dd8a72',to:'#a9505a',lift:1.5});hole(c,C(46),{color:'#a4c8f0',to:'#6f9edb',depth:5,rough:.2});[[38.5,'#6d9cd9','#4a7bc0'],[30.5,'#4675bb','#30589c'],[22,'#2c5095','#1c3a78'],[13.5,'#172c60','#0c1a42']].forEach(([r,a,b],k)=>hole(c,C(r,d*k*.9,k*.6),{color:a,to:b,depth:4.5,rough:.2}));
   for(const[a0,l]of[[-52,36],[-20,30],[24,31],[58,35]])vessels(c,{from:[d*20,2],dir:i?180-a0:a0,len:l*.8,w:1.7,depth:2,seed:a0+90,color:'#e08a86',a:.5,lift:0});
   lines(c,[[...Array(12)].map((_,k)=>{const q=(200+k*6)*Math.PI/180;return[Math.cos(q)*41,Math.sin(q)*41]})],{color:'#ffffff',w:3.6,a:.75,taper:.3})}});fa(g);return g});
// teeth, and the focus of infection at the facial root tip of the right one
const les=S.group({x:TIP[0]+2,y:TIP[1]-4,z:12});les.glow=S.glow({x:0,y:0,r:120,color:'#ff4a2c',a:.75});les.body=K.lesion(S,{x:0,y:0,r:37,kind:'granuloma',seed:5});les.add(les.glow,les.body);fa(les);
const tL=K.tooth(S,{kind:'coronalL',upper:true,x:1080-FTX,y:FTY,s:FTS,z:16,pulp:'pulp'}),tR=K.tooth(S,{kind:'coronal',upper:true,x:FTX,y:FTY,s:FTS,z:16,pulp:'pdl'});fa(tL,tR);
const lampA=S.glow({x:816,y:930,r:330,color:'#ff9a24',a:.55,z:20,blend:'soft-light'});fa(lampA);
const dk=dusk([[826,960,430,1],[828,1190,240,.95],[256,910,300,.85],[256,1180,190,.6],[540,900,300,.45]],{a:.66});fa(dk);
const glR=S.glow({x:TIP[0],y:TIP[1]-6,r:110,color:'#ff3b1e',a:.6,z:36});fa(glR);
// the front of the face, folded away to both sides
const fold=(side,dx,z,a,b,seed)=>{const nz=noise1(seed),L=[],m=x=>side>0?1080-x:x;for(let y=470;y<=1500;y+=14)L.push([m(dx+nz(y/150)*26+18*Math.sin(y/210+seed)+nz(y/34)*4),y]);const sh=[[...L,[m(-190),1500],[m(-190),470]]];return S.paper(sh,{color:a,to:b,z,lift:26,thick:6,...SHEET,rough:1,paint:c=>{plies(c,sh,{n:3,step:15,color:mix(a,'#2a1a3a',.25),to:mix(a,'#0a0a20',.45),lift:6});lines(c,[L.map(([x,y])=>[x+(side>0?7:-7),y])],{color:'#e8b45e',w:1.6,a:.75})}})};
fa(fold(-1,26,58,'#4a2a48','#241634',4),fold(1,26,58,'#4a2a48','#241634',9));
// headlines and the spoken moments of the first two beats
S.headline('b1',{sub:'Check the teeth under a cloudy sinus',width:930,size:116});S.headline('b2',{sub:'134 ENT patients, one side affected'});
const tTo1=at('b1','tooth')-.12,tInf=at('b1','infect')-.1,tSin=at('b1','sinus')-.15,tAb=at('b1','above')-.05,tOne=at('b2','one')-.05,tCom=at('b2','completely')-.1,tOp=at('b2','opaque')-.12,t45=Math.max(at('b2','45%')-.1,tOp+.55),tDen=at('b2','dental')-.1,tTum=at('b2','tumors')-.1;
// how full the right sinus is: share of the way each bank still has to rise
const LOW=[118,96,70,42,16],level=(t,k,d=.9,e='soft')=>banks.forEach((b,i)=>{b.to(t+(4-i)*.07,{y:LOW[i]*k},d,e)});
banks.forEach((b,i)=>b.set(-9,{y:LOW[i]}));
// 'tooth': the dead tooth knocks once; 'infect': the focus swells and pus bursts through the floor; 'sinus': the cloud climbs
tR.to(tTo1,{s:FTS*1.09,rot:-2.5},.16,'out').to(tTo1+.16,{s:FTS,rot:0},.55,'back');S.sfx(tTo1,'tap',.7);
les.to(tInf-.12,{s:.86},.12,'io').to(tInf,{s:1.24},.2,'out').to(tInf+.2,{s:1.06},.5,'back');S.sfx(tInf,'snip',.6);
const jet=[[0,0,30],[-34,-22,24],[26,-34,26],[-12,-62,30],[-52,-70,24],[14,-96,26],[-40,-118,28]].map(([dx,dy,r],i)=>{const q=S.paper(wob(0,0,r,r*.94,i),{x:TIP[0]+dx,y:TIP[1]-30+dy,px:0,py:0,color:'#f3ad38',to:'#8a4512',z:-26,lift:9,thick:2,plies:0,rough:.4,paint:c=>billow(c,0,0,r,i*.17,{hi:'#ffe08a',mid:'#eea02c',lo:'#9a5012'})});q.from(tInf+.02+i*.07,{x:TIP[0]-4,y:TIP[1]+16,s:.15},.42,'back');q.to(tSin+.2+i*.04,{y:'-=26',a:0},.7,'io');q.t1=tSin+1;return q});
{const e=cR.kids.pop();cR.add(jet);cR.kids.push(e)}
level(tSin,.34,.95,'back');S.sfx(tSin,'whoosh',.45);
// 'completely': the last of the air is closed off
level(tCom,-.06,.62,'soft');S.sfx(tCom+.4,'thud',.8);
S.cam.to(-1,{x:0,y:0,s:1.02},.01).to(.05,{s:1.06},1.1,'io').to(tTo1-.1,{x:150,y:64,s:1.24},1.0,'soft').to(tSin-.05,{x:196,y:-26,s:1.36},1.3,'io')
 .to(B.b2.t0-.12,{x:-236,y:-6,s:1.42},1.5,'io').to(tOne-.25,{x:226,y:-14,s:1.5},1.25,'io').to(tCom,{s:1.62},.9,'io');
S.coverAt=.6;

// ========== PICTURE B: inside the packed sinus, a core sample cut to scale ==========
// 100 % of the cases = 700 px, y 640 to 1340: dental 45 = 315, other inflammation 36 = 252, tumors 19 = 133
const tDive=Math.max(tOp-.06,tCom+.6),tB=tDive+.36,tB9=B.b3.t0-.2;
face.to(tB,{a:0},.01);
// the cloud climbs over the lens
{const q=bank(-160,1240,x=>30*Math.sin(x/170),1250,{r:128,seed:77,rows:9,cols:['#ffdf86','#eda22e','#b56616','#66300d'],n:4,deep:.4,grow:.03}),w=S.paper(q.shape,{x:0,y:420,px:0,py:0,color:'#eda22e',to:'#66300d',hud:true,order:40,lift:40,thick:6,plies:0,rough:.5,res:.8,tex:.4,paint:q.paint});w.set(-9,{y:1500}).to(tDive,{y:470},.38,'in');w.t0=tDive;w.t1=tB+.03;S.sfx(tDive,'whoosh',.7)}
S.cam.set(tB,{x:0,y:0,s:1.05,z:0}).to(tB+.02,{s:1.0},2.2,'soft').to(tDen-.1,{x:16,y:10,s:1.05},1.2,'io').to(tTum-.1,{x:0,y:-14,s:1.05},.9,'io');
const core=stage(tB,tB9+.45);{const add=(...n)=>{core.add(...n);return n[0]};
 // the cave behind everything
 add(S.paper(G.rect(-120,560,1320,900),{color:'#2a1530',to:'#120a1c',z:-220,...N0}));
 // tumors: a dense, knobbly growth that hangs from the roof, with its own vessels
 const tq=bank(-150,1230,x=>1400-773-6+10*Math.sin(x/61)+7*Math.sin(x/23),900,{r:29,seed:57,rows:9,cols:['#e7b6ee','#a765bd','#6a3080','#2f1040'],edge:'#fbe4ff',n:4,deep:.5,grow:.02,gap:1.02,pitch:.66});
 const tm=S.paper(tq.shape.map(p=>p.map(([x,y])=>[x,1400-y])),{color:'#a765bd',to:'#5b2a72',z:-70,px:540,py:600,lift:22,thick:5,plies:0,rough:.4,tex:.4,paint:c=>{c.save();c.translate(0,1400);c.scale(1,-1);tq.paint(c);c.restore();for(let i=0;i<13;i++)vessels(c,{from:[-90+i*98+(i*37)%30,628],dir:90+(i*53)%40-20,len:62,w:4.6,depth:4,seed:i+11,color:'#7d1440',a:.8,lift:1.5,hi:'rgba(255,190,220,.5)'})}});
 // other inflammation: slate-blue folds and polyps
 const sq=bank(-140,1220,x=>773-8+7*Math.sin(x/90),1420,{r:42,seed:19,rows:9,cols:['#d3e3f8','#8aabd8','#456aa6','#1c3260'],edge:'#eef5ff',n:4,deep:.5,grow:.03});
 const sl=S.paper(sq.shape,{color:'#86a7d3',to:'#243c6c',z:-40,lift:18,thick:4,plies:0,rough:.5,paint:sq.paint});
 // dental: amber, with the figure carved into it
 const am=bank(-160,1240,x=>1025-10+8*Math.sin(x/120+1),2200,{r:50,seed:41,rows:26,cols:['#ffe493','#f3ae38','#c4741a','#66300e'],n:4,deep:.34,grow:.01});
 const den=S.paper(am.shape,{px:540,py:1200,color:'#f0a832',to:'#6d330f',z:0,lift:26,thick:5,plies:0,rough:.5,res:1.15,paint:c=>{am.paint(c);const g=c.createRadialGradient(450,1190,40,450,1190,420);g.addColorStop(0,'rgba(244,172,58,.7)');g.addColorStop(.55,'rgba(238,160,48,.45)');g.addColorStop(1,'rgba(236,158,48,0)');c.fillStyle=g;c.fillRect(-160,760,1400,900);carve(c,'45%',452,1186,288,{depth:16})}});
 add(tm,sl,den);
 den.set(-9,{y:-470}).to(tB,{y:-540},.16,'out').to(tB+.16,{y:0},.52,'in').to(tB+.68,{y:-16},.12,'out').to(tB+.8,{y:0},.16,'in');S.sfx(tB+.66,'thud',.9);
 sl.set(-9,{y:-150}).to(tB+.2,{y:0},.56,'io');
 tm.set(-9,{sy:.5}).to(tTum,{sy:1.14},.42,'back').to(tTum+.42,{sy:1},.4,'io');S.sfx(tTum,'pop',.6);
 // brass staff, 0 at the floor and 100 at the roof
 const st=S.paper(G.rrect(-26,-720,52,760,10),{x:96,y:1340,px:0,py:0,z:20,color:'#f3cd6a',to:'#9a6420',lift:20,thick:6,plies:0,rough:.4,paint:c=>{foil(c,-26,-720,52,760,{a:.5,angle:-60});hole(c,G.rrect(-15,-712,9,724,4),{color:'#5a3410',to:'#3a1f0a',depth:3,rough:.2});const L=[],l=[];for(let i=0;i<=100;i+=2.5)(i%10?l:L).push([[i%10?6:-4,-i*7],[22,-i*7]]);lines(c,l,{color:'#4c2a0c',w:2,a:.8,emboss:.6});lines(c,L,{color:'#3a1d08',w:4,a:.95,emboss:.6})}});
 const pt=S.paper(G.poly([[-34,-23],[20,-23],[52,0],[20,23],[-34,23]]),{x:96,y:1340,px:0,py:0,z:24,color:'#ff7a52',to:'#b22f22',lift:12,thick:4,plies:0,rough:.4});pt.to(tB+.72,{y:1340-315},.6,'back');S.sfx(tB+1.1,'tick',.7);add(st,pt);
 // bone floor with the root breaking through it, focus at its tip
 const fl=[[...[...Array(66)].map((_,i)=>{const x=-120+i*20;return[x,1348-5*Math.sin(x/70)-34*Math.exp(-(((x-905)/92)**2))]}),[1200,1500],[-140,1500]]];
 const lz=S.group({x:906,y:1160,z:18});lz.add(S.glow({x:0,y:0,r:230,color:'#ff5a2a',a:.7}),K.lesion(S,{x:0,y:0,r:84,kind:'granuloma',seed:8}));add(lz);
 const rt=K.tooth(S,{kind:'coronal',upper:true,x:1098,y:1716,s:1.62,z:26,pulp:'pdl'});
 rt.set(-9,{y:2160}).to(tDen,{y:1716},.42,'back');lz.set(-9,{s:.1,y:1420}).to(tDen+.1,{y:1160,s:1},.5,'back');lz.t0=tDen+.08;S.sfx(tDen,'thud',.8);
 add(rt,S.paper(fl,{color:'#f6dfb2',to:'#c08f50',z:20,lift:16,thick:5,plies:0,rough:.9,paint:c=>{M.trabecle(c,fl,{seed:6,pitch:44,open:.9,strut:.24,keep:([x,y])=>y>1376});cut(c,G.add([[...fl[0].slice(0,66),...fl[0].slice(0,66).reverse().map(([x,y])=>[x,y+13])]]),{color:'#f3a7a6',to:'#bd5b69',lift:4,rough:.5})}}));
 // names
 const t1=S.tag('dental',{x:905,y:1046,z:60,size:46,color:'#fff3cf',ink:'#4a1d0a'}).from(tDen+.22,{s:.5,a:0},.34,'back'),t2=S.tag('tumor',{x:905,y:706,z:60,size:42,color:'#f6def9',ink:'#43185a'}).from(tTum+.2,{s:.5,a:0},.34,'back'),t3=S.tag('other inflammation',{x:760,y:884,z:60,size:36,color:'#e4eefc',ink:'#20386a'}).from(tB+1.2,{a:0,y:'+=14'},.4,'soft');add(t1,t2,t3);
 // the cut wall of the cave, close to the lens
 const wall=(sd,z,a,b,seed,dx)=>{const nz=noise1(seed),m=x=>sd>0?1080-x:x,L=[];for(let y=540;y<=1520;y+=12)L.push([m(dx+nz(y/120)*24+nz(y/30)*5),y]);const s=[[...L,[m(-220),1520],[m(-220),540]]];return S.paper(s,{color:a,to:b,z,lift:28,thick:6,...SHEET,paint:c=>{for(const[d,p,q]of[[7,'#f3a7a6','#b65765'],[24,'#fbe7c0','#d9b277'],[42,'#5a2840','#2a1230']])cut(c,[[...L.map(([x,y])=>[x-(sd>0?-d:d),y]),[m(-220),1520],[m(-220),540]]],{color:p,to:q,lift:5,rough:.6})}})};
 add(wall(-1,62,'#d9777f','#7a2c3f',5,34),wall(1,62,'#d9777f','#7a2c3f',8,26));
 add(dusk([[520,1130,560,1],[905,1200,300,.8],[540,850,520,.55]],{a:.62,z:64}));
}

// ========== PICTURE C: the reading room, four films on one light box ==========
const t3=B.b3.t0-.2,tMis=at('b3','missed')-.1,tRad=at('b3','2025')-.15,tFlg=at('b3','flagged')-.1,tOne3=at('b3','one')-.1,tFour=at('b3','four')-.05,tC9=B.b4.t0-.3;
S.headline('b3',{sub:'105 confirmed cases, four centers'});
// the same face, printed by the scanner: air black, soft tissue grey, bone white
let ctPic=null;const CTK=.525,CTY=985,ctArt=()=>{if(ctPic)return ctPic;const q=1.45,w=520,h=370,cv=createCanvas(w*q,h*q),c=cv.getContext('2d');c.scale(q,q);c.translate(w/2,h/2);c.scale(CTK,CTK);c.translate(-540,-CTY);
 c.fillStyle='#04060a';c.fillRect(-100,400,1300,1300);const hs=[sinR,sinL,noseS];
 snip(c,skinS,{color:'#8d949d',to:'#6b727c',lift:8,rim:.8});snip(c,inset(skinS,-14),{color:'#3b414a',to:'#2a2f38',lift:3,rim:.4});const mu=inset(skinS,-44);snip(c,mu,{color:'#7e858f',to:'#5d646e',lift:4,rim:.6});
 {c.save();trace(c,mu);c.clip('evenodd');const F=[];for(const d of[-1,1])for(let i=0;i<30;i++)F.push([[540+d*lerp(520,372,i/29),880],[540+d*lerp(440,320,i/29),1440]]);lines(c,F,{color:'#2c323b',w:2,a:.4});c.restore()}
 hole(c,mouthS,{color:'#07090e',to:'#020306',depth:10});snip(c,inset(boneS,6),{color:'#ffffff',to:'#dfe5ea',lift:7,rim:1});hole(c,inset(boneS,-9),{color:'#aeb5bd',to:'#8b929b',depth:4});
 {c.save();trace(c,inset(boneS,-9));c.clip('evenodd');const Q=M.cells(40,480,1000,720,22,5,{strut:6,jit:.95}).map(o=>o.q);snip(c,Q,{color:'#6d747d',to:'#565d67',lift:0,rim:.3,a:.7});c.restore()}
 for(const o of[orbR,mir(orbR)]){snip(c,inset(o,10),{color:'#ffffff',to:'#dde3e8',lift:3});hole(c,o,{color:'#3a4049',to:'#2b3038',depth:6});const x=o===orbR?802:278;snip(c,wob(x,673,60,60,2),{color:'#a9b0b9',to:'#7f868f',lift:4});for(const[a,b,e,f]of[[0,-69,37,10],[0,68,37,10],[-93,1,10,31],[93,1,10,31]])snip(c,G.ellipse(x+a,673+b,e,f),{color:'#9097a0',to:'#747b84',lift:2})}
 for(const m of[s=>s,mir])for(const[x,y,a,b,s]of[[642,628,17,21,2],[622,676,13,17,5],[652,680,15,19,7],[634,726,13,15,9],[664,734,14,15,4]]){const e=m(G.blob(x,y,a,b,{seed:s,amp:.14}));snip(c,inset(e,4),{color:'#f3f6f8',lift:1.5});hole(c,e,{color:'#04060a',depth:4,rough:.3})}
 for(const s of hs)snip(c,inset(s,13),{color:'#ffffff',to:'#dce2e7',lift:4,rim:1});hole(c,sinL,{color:'#06080d',to:'#020306',depth:11});hole(c,noseS,{color:'#06080d',to:'#020306',depth:11});
 hole(c,sinR,{color:'#9aa1aa',to:'#747b85',depth:7,paint:d=>{const b=bank(640,1010,x=>800+6*Math.sin(x/40),1150,{r:34,seed:4,rows:8,cols:['#c3c9d0','#a0a7b0','#7f868f','#5d646d'],edge:'#e7ebef',n:3,line:.35});b.paint(d)}});
 for(const m of[s=>s,mir]){hole(c,m(ostR),{color:'#0a0d13',depth:3});for(const d of TURB)snip(c,m(G.svg(d)),{color:'#b9c0c8',to:'#828993',lift:5,rim:.9})}
 snip(c,sym([[540,590],[545,700],[546,820],[545,930],[549,1046]]),{color:'#ffffff',to:'#d5dbe0',lift:3});snip(c,tongS,{color:'#9298a1',to:'#6b727b',lift:7});snip(c,gumS,{color:'#a5acb4',to:'#7c838c',lift:5});
 for(const m of[s=>s,mir]){const tf=k=>m(G.tf(G.svg(D['coronal'+k]),{x:FTX,y:FTY,s:FTS,sy:-FTS}));cut(c,[soft(dense(off(tf(''),12)[0],6),2)],{color:'#ffffff',to:'#e2e7eb',lift:2,rough:.2});hole(c,[soft(dense(off(tf(''),6)[0],6),2)],{color:'#20242b',depth:2,rough:.2});snip(c,tf(''),{color:'#ffffff',to:'#eef1f4',lift:3});snip(c,tf('Dentin'),{color:'#d7dce1',to:'#c3c9cf',lift:0,rim:.4});hole(c,tf('Pulp'),{color:'#4a5059',to:'#363c45',depth:3,rough:.2})}
 // the clue: a dark halo at the root tip that has eaten through the white line of the floor
 hole(c,G.blob(TIP[0]+3,TIP[1]-2,43,40,{seed:6,amp:.12}),{color:'#1a1e25',to:'#0d1015',depth:6,rough:.6,lip:'rgba(255,255,255,.25)'});snip(c,G.tf(G.svg('M-9 60 C-8 30 -5 8 0 0 C6 8 10 30 12 60Z'),{x:TIP[0],y:TIP[1]+4}),{color:'#f4f7f9',to:'#d9dfe4',lift:2});
 const v=c.createRadialGradient(540,CTY,200,540,CTY,640);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,4,12,.62)');c.fillStyle=v;c.fillRect(-100,400,1300,1300);return ctPic=cv};
const room=stage(t3,tC9+.5);{const add=(...n)=>{room.add(...n);return n[0]};room.from(t3,{x:1240,rot:2.2},.5,'soft');S.sfx(t3,'slide',.8);
 S.cam.to(t3+.3,{x:0,y:0,s:1.0},.01).to(t3+.35,{s:1.045},2.2,'io').to(tRad,{x:26,y:-6,s:1.03},1.4,'io').to(tOne3-.35,{x:-34,y:20,s:1.1},1.3,'io');
 add(S.paper(G.rect(-140,520,1360,1000),{color:'#1b2230',to:'#0c111b',z:-120,...N0,shadow:0}));
 // light box: bronze frame, milk glass
 const box=G.rrect(-50,610,1180,840,26);add(S.paper(box,{color:'#7a5327',to:'#3d2714',z:-60,lift:26,thick:6,plies:0,rough:.5,paint:c=>{foil(c,-50,610,1180,840,{a:.35,angle:-40});hole(c,G.rrect(-18,632,1116,800,14),{color:'#eef6fb',to:'#b9cfdf',depth:9,rough:.3,paint:d=>{for(const[x,y]of[[272,826],[808,826],[272,1212],[808,1212]]){const g=d.createRadialGradient(x,y,120,x,y,420);g.addColorStop(0,'#ffffff');g.addColorStop(1,'rgba(170,200,225,0)');d.fillStyle=g;d.fillRect(-60,600,1200,860)}}})}}));
 const POS=[[272,826,1],[808,826,-1],[272,1212,1],[808,1212,-1]],W3=512,H3=364;
 const films=POS.map(([x,y,m],i)=>{const g=S.group({x,y,z:4,px:0,py:0}),f=S.paper(G.rrect(-W3/2,-H3/2,W3,H3,14),{color:'#11151c',to:'#05070b',lift:13,thick:3,plies:0,rough:.4,res:1.3,px:0,py:0,tex:.15,paint:c=>{c.save();c.scale(m,1);c.drawImage(ctArt(),-260,-185,520,370);c.restore();const s=c.createLinearGradient(-W3/2,-H3/2,W3/2,H3/2);s.addColorStop(0,'rgba(255,255,255,.13)');s.addColorStop(.3,'rgba(255,255,255,0)');s.addColorStop(.62,'rgba(255,255,255,0)');s.addColorStop(.7,'rgba(255,255,255,.07)');s.addColorStop(.78,'rgba(255,255,255,0)');c.fillStyle=s;c.fillRect(-W3/2,-H3/2,W3,H3)}});
  const clip=dx=>S.paper(G.rrect(dx-26,-H3/2-15,52,27,6),{color:'#d9b06a',to:'#8b5f28',z:4,lift:6,thick:2,plies:0,rough:.3});g.add(f,clip(-150),clip(150));g.f=f;f.set(-9,{shade:.8});
  // the box flickers on, film by film
  const u=t3+.42+i*.1;f.to(u,{shade:.15},.05,'lin').to(u+.05,{shade:.62},.05,'lin').to(u+.12,{shade:0},.16,'out');add(g);return g});S.sfx(t3+.45,'tick',.5);
 // the clue is on all four films: a coral ring lights on each, then is overlooked
 const LX=(TIP[0]-540)*CTK,LY=(TIP[1]-CTY)*CTK,ring=POS.map(([x,y,m],i)=>{const g=S.group({x:x+m*LX,y:y+LY,z:14});g.add(S.glow({x:0,y:0,r:110,color:'#ff4a2c',a:.6}),S.paper(G.add(G.ellipse(0,0,45),G.ellipse(0,0,36)),{px:0,py:0,color:'#ff8a66',to:'#d63a28',lift:9,thick:3,plies:0,rough:.5}));const u=t3+.62+i*.11;g.from(u,{s:1.9,a:0},.26,'out');S.sfx(u,'tick',.35);if(i!==2)g.to(tMis+i*.07,{a:0,s:.7},.34,'in');else g.to(tMis+.14,{a:0,s:.7},.34,'in').to(tFlg-.05,{a:1,s:1},.3,'back');add(g);return g});S.sfx(tMis,'drop',.5);
 // the reader's loupe goes from film to film
 const lp=K.magnifier(S,{x:1300,y:760,r:104,z:62,rot:-34});lp.set(-9,{x:1330,y:700,rot:-20}).to(tRad-.1,{x:808-LX+18,y:826+LY-4,rot:-34},.62,'soft').to(tRad+.72,{x:272+LX+16,y:826+LY,rot:-30},.55,'io').to(tFlg-.12,{x:1290,y:1330,rot:-60},.7,'io');lp.t1=tFlg+.8;add(lp);S.sfx(tRad-.05,'whoosh',.3);
 // one film gets a flag
 const fx=272+LX,fy=1212+LY,flag=S.group({x:fx,y:fy,z:34,px:0,py:0});const pole=S.paper(G.poly([[-5,-440],[5,-440],[4,0],[0,10],[-4,0]]),{px:0,py:0,color:'#f0cf84',to:'#8b5f28',lift:14,thick:3,plies:0,rough:.3}),knob=S.paper(G.ellipse(0,-448,12),{px:0,py:0,color:'#ffe6a4',to:'#b27a2c',lift:8,thick:2,plies:0,rough:.3});
 const PN=G.smooth([[4,-430],[120,-442],[250,-424],[380,-434],[476,-424],[430,-336],[476,-244],[380,-254],[250,-242],[120,-260],[4,-248]]).map(p=>p),pn=S.paper([[[4,-432],[70,-440],[150,-440],[240,-430],[330,-426],[410,-430],[486,-440],[440,-344],[486,-246],[410,-238],[330,-234],[240,-238],[150,-248],[70,-248],[4,-240]]],{px:4,py:-340,color:'#ffd564',to:'#d08a26',lift:22,thick:5,plies:0,rough:.6,res:1.5,paint:c=>{foil(c,0,-450,500,220,{a:.3,angle:-8});const L=[0,1].map(k=>[...Array(20)].map((_,i)=>{const x=14+i*22;return[x,(k?-254:-424)+6*Math.sin(x/75)]}));lines(c,L,{color:'#8b5216',w:2.4,a:.6,emboss:.5});carve(c,'23.8%',222,-352,126,{depth:8});inkText(c,'flagged',222,-262,40,'#4a1d0a',{w:700})}});
 pn.from(tOne3,{sx:0},.5,'back').sway({rot:.9,period:2.6});flag.add(pole,knob,pn);flag.from(tFlg,{y:fy-560,rot:8},.34,'in');flag.to(tFlg+.34,{rot:-3},.09,'out').to(tFlg+.43,{rot:0},.35,'back');S.sfx(tFlg+.32,'thud',.8);S.sfx(tOne3,'whoosh',.4);add(flag);
 films.forEach((g,i)=>{if(i!==2)g.f.to(tFour+i*.05,{shade:.74},.4,'io')});S.sfx(tFour,'tap',.4);
 // the dark edge of the room, close to the lens
 add(S.paper([[[-160,1500],[-160,560],[26,560],[4,700],[22,860],[-2,1040],[20,1220],[8,1500]]],{color:'#0d1420',to:'#05080f',z:76,lift:30,thick:6,...SHEET}),S.paper([[[1240,1500],[1240,560],[1058,560],[1078,720],[1060,900],[1082,1080],[1062,1260],[1076,1500]]],{color:'#0d1420',to:'#05080f',z:76,lift:30,thick:6,...SHEET}));
}

// ========== PICTURE D: a calm face at night, with a lantern burning in the cheek ==========
const t4=B.b4.t0-.3,tAch=at('b4','toothache')-.1,tFoul=at('b4','foul')-.1,tPus=at('b4','pus')-.1,tEnd=at('b4','endoscopy')-.35,tTo=at('b4','points')-.05,tHit=at('b4','tooth.')-.05;
const night=stage(t4,tPus+.02);{const add=(...n)=>{night.add(...n);return n[0]};
 // the night: rings of moonlight
 const sky=S.paper(G.rect(-200,480,1480,1100),{color:'#1a2a58',to:'#0a1128',z:-160,...N0,shadow:0,paint:c=>{const g=c.createRadialGradient(40,760,40,40,760,900);g.addColorStop(0,'#5f82c4');g.addColorStop(.35,'#2c4584');g.addColorStop(1,'#0c1430');c.fillStyle=g;c.fillRect(-200,480,1480,1100);for(let i=6;i>=0;i--)cut(c,wob(40,760,120+i*82,120+i*82,i),{color:mix('#8fb0ea','#14204a',Math.min(1,.16+i*.15)),to:mix('#5b7fc4','#0e1738',Math.min(1,.2+i*.14)),lift:9,rough:1.2,rim:.9});cut(c,wob(40,760,96,96,9),{color:'#f3f6ff',to:'#b9cdf4',lift:10,rough:.8})}});add(sky);
 night.from(t4,{y:-1000},.46,'soft');S.sfx(t4,'slide',.7);
 S.cam.to(t4+.4,{x:0,y:0,s:1.0},.01).to(t4+.42,{x:10,s:1.05},2.4,'io');
 const P4=[[372,470],[338,560],[318,632],[300,688],[300,716],[322,748],[312,782],[280,832],[238,880],[196,914],[178,938],[186,962],[214,974],[252,984],[268,1004],[256,1030],[238,1050],[230,1068],[262,1084],[240,1098],[240,1120],[270,1146],[264,1180],[266,1216],[290,1250],[346,1274],[432,1300],[520,1346],[556,1430],[566,1560]];
 const headS=[[...G.smooth(P4,false)[0],[1260,1560],[1260,470]]];
 const WIN=G.smooth([[392,904],[440,874],[520,866],[596,884],[640,930],[642,990],[616,1040],[600,1090],[574,1128],[508,1140],[440,1134],[404,1108],[388,1056],[376,990]]);
 const strand=(u,j=0)=>{const A=[[380,470],[520,470],[690,480],[870,520],[1030,600],[1160,720],[1270,880]],M=[[560,640],[650,600],[810,604],[950,690],[1040,850],[1070,1080],[1080,1560]],Bq=[[738,842],[742,800],[800,744],[886,770],[930,900],[918,1140],[880,1560]];return A.map((a,i)=>{const m=M[i],b=Bq[i],v=u<.5?[lerp(a[0],m[0],u*2),lerp(a[1],m[1],u*2)]:[lerp(m[0],b[0],u*2-1),lerp(m[1],b[1],u*2-1)];return[v[0]+j*Math.sin(i*1.9+u*40),v[1]+j*Math.cos(i*1.3+u*31)]})};
 const hd=S.paper(headS,{color:'#c07a72',to:'#5c3350',z:0,lift:26,thick:6,plies:0,rough:.6,res:1.4,tex:.4,paint:c=>{const g=c.createLinearGradient(180,600,1100,1300);g.addColorStop(0,'#c58a96');g.addColorStop(.3,'#c17a72');g.addColorStop(.62,'#8e4f5c');g.addColorStop(1,'#432743');c.fillStyle=g;c.fillRect(0,400,1300,1200);
  plies(c,headS,{n:5,step:13,first:.9,color:'#b88ba8',to:'#cf8878',lift:5,rough:.8});
  // cheek and jaw as a relief map round the lantern
  const L=[[250,.0],[205,.16],[162,.34],[122,.52],[86,.72],[54,.9]];const base=G.smooth([[392,904],[520,846],[640,900],[690,1000],[640,1110],[520,1170],[410,1140],[366,1010]]);c.save();trace(c,[inset(headS,-62)[0]]);c.clip();for(const[d,v]of L)snip(c,inset(base,d*.78),{color:mix('#b56a6a','#f6b979',v),to:mix('#7f4557','#dd8c5c',v),lift:7,rim:1.1,sh:.4});c.restore();
  // jaw line, neck shadow
  snip(c,G.smooth([[350,1282],[470,1300],[600,1290],[720,1236],[790,1130],[812,1010],[830,1140],[820,1300],[760,1560],[560,1560],[546,1430],[506,1350],[430,1306]]),{color:'#6d3a52',to:'#331c38',lift:9,rim:.8,sh:.5});
  // brow, closed lid, lashes
  snip(c,G.smooth([[318,770],[340,744],[388,738],[436,760],[424,794],[372,810],[330,800]]),{color:'#dba09a',to:'#a5606a',lift:5,rim:1.1});snip(c,G.smooth([[322,776],[344,756],[388,752],[426,768],[412,792],[368,803],[332,796]]),{color:'#e9b5a6',to:'#bd7674',lift:4,rim:1});lines(c,[line([[320,752],[350,732],[396,728],[446,754]])],{color:'#6b3247',w:3.4,a:.6,taper:.5,emboss:.35});
  lines(c,[line([[322,794],[350,806],[386,804],[430,776]])],{color:'#2a1226',w:6,a:.95});const Z=[];for(let i=0;i<13;i++){const u=i/12,x=lerp(324,428,u),y=796+13*Math.sin(u*2.6)-20*u*u;Z.push(line([[x,y],[x-9+u*13,y+13],[x-20+u*34,y+20+6*Math.sin(u*3)]]))}lines(c,Z,{color:'#2a1226',w:4,a:.95,taper:.7});
  const Bw=[];for(let i=0;i<30;i++){const u=i/29,x=lerp(306,452,u),y=704-26*Math.sin(u*2.1)+u*14;Bw.push(line([[x,y+9-u*4],[x+13,y-1],[x+30,y-7+u*9]]))}lines(c,Bw,{color:'#371a34',w:5,a:.9,taper:.6});
  // wing of the nose, nostril
  snip(c,G.smooth([[232,914],[262,898],[290,918],[292,952],[272,976],[240,974],[222,950]]),{color:'#d79890',to:'#a4606a',lift:5,rim:1.1});hole(c,G.smooth([[200,957],[216,945],[240,946],[256,960],[240,971],[216,971]]),{color:'#2b0f24',to:'#120612',depth:6,rough:.3});
  // lips at rest
  snip(c,G.smooth([[238,1052],[260,1042],[288,1062],[322,1080],[296,1088],[262,1086],[232,1072]]),{color:'#b9525f',to:'#7f3049',lift:4,rim:1});snip(c,G.smooth([[262,1088],[296,1090],[320,1084],[302,1110],[272,1126],[244,1120],[240,1100]]),{color:'#d0707a',to:'#94405a',lift:4,rim:1});lines(c,[line([[236,1078],[270,1087],[300,1087],[334,1074]])],{color:'#4a1630',w:3.4,a:.9,taper:.5});
  // hair, strand by strand
  const HB=[[...G.smooth(strand(0),false)[0],...G.smooth(strand(1),false)[0].reverse()]];snip(c,HB,{color:'#2b1b45',to:'#140c26',lift:12});const R=rng(5);for(let i=0;i<=70;i++){const u=i/70,k=R();snip(c,G.strip(G.smooth(strand(u,5+k*4),false)[0],9+k*9),{color:mix('#5b3f86','#2a1a48',k),to:mix('#2e1d50','#120a24',k),lift:4,rim:.9,hi:.38})}
  const ear=G.smooth([[772,812],[802,776],[850,782],[880,826],[874,892],[846,944],[812,984],[786,972],[782,930],[768,880]]);cut(c,ear,{color:'#c37b7c',to:'#7c4258',lift:12,rough:.5});plies(c,ear,{n:2,step:9,color:'#cf8a86',to:'#dd9d92',lift:4});hole(c,G.smooth([[800,834],[826,812],[852,834],[848,884],[826,920],[806,910],[812,876],[800,858]]),{color:'#6a2f49',to:'#421c33',depth:7,rough:.4});snip(c,G.smooth([[790,862],[812,866],[820,892],[804,910],[790,896]]),{color:'#cc8582',to:'#97546a',lift:4});
  // the lantern window
  cut(c,inset(WIN,13),{color:'#ffe2ae',to:'#e59c5c',lift:5,rough:.5});cut(c,inset(WIN,6),{color:'#f0a5a4',to:'#c0606c',lift:3,rough:.4});hole(c,WIN,{color:'#7a3a12',to:'#3a1a12',depth:13,rough:.4})}});
 add(hd);
 // inside the window: packed sinus above, the upper back teeth below, one root tip glowing
 const w=S.group();clipOn(w,inset(WIN,-1));w.add(S.paper(G.rect(330,820,360,360),{color:'#ffd98a',to:'#a85a18',z:-60,...N0,paint:c=>{const g=c.createRadialGradient(515,930,10,515,960,210);g.addColorStop(0,'#fff0bb');g.addColorStop(.5,'#eda436');g.addColorStop(1,'#7a3a12');c.fillStyle=g;c.fillRect(330,820,360,360)}}));
 for(const[y,r,z,k]of[[884,21,-44,['#fff2c0','#fbc95a','#dd8f28','#8a4512']],[918,22,-28,['#ffe59a','#f3b03c','#cb7a1e','#7a3a10']],[958,23,-12,['#ffd673','#e79a2a','#b46617','#66300e']]]){const q=bank(350,670,x=>y+5*Math.sin(x/30+y),1180,{r,seed:y,rows:6,cols:k});w.add(S.paper(q.shape,{color:k[1],to:k[3],z,lift:9,thick:2,plies:0,rough:.4,res:1.7,paint:q.paint}).sway({x:3,y:1.6,period:3.6+z/40,phase:y/50}))}
 const fl=G.smooth([[330,1012],[400,1008],[440,1016],[486,1004],[530,1016],[580,1004],[640,1010],[700,1004],[700,1200],[330,1200]]);
 w.add(S.paper([[[330,1016],...line([[330,1016],[392,1010],[432,1020],[480,1006],[528,1020],[584,1006],[640,1012],[700,1006]]),[700,1100],[330,1100]]],{color:'#f6dfb2',to:'#cf9f5e',z:2,lift:8,thick:2,plies:0,rough:.5,res:1.8,paint:c=>{const Q=M.cells(320,1000,390,110,15,4,{strut:4}).map(o=>o.q).filter(q=>q[0][1]>1022);hole(c,Q,{color:'#9a6a3a',to:'#6f4422',depth:2.5,rough:0})}}));
 w.add(S.paper(G.smooth([[330,1064],[400,1066],[440,1072],[480,1064],[522,1074],[564,1064],[620,1072],[700,1064],[700,1086],[620,1092],[564,1082],[522,1092],[480,1084],[440,1092],[400,1086],[330,1086]]),{color:'#ea9ba4',to:'#c0606f',z:12,lift:4,thick:2,plies:0,rough:.4,res:1.6}));
 const tw=[['premolar',412,.21],['upperMolar',480,.225],['upperMolar',563,.225]].map(([k,x,s],i)=>{const q=K.tooth(S,{kind:k,upper:k==='premolar',x,y:1076,s,z:14,pulp:i===1?'pdl':'pulp',cut:true});w.add(q);return q});
 const hot=S.group({x:455,y:1000,z:12});hot.add(S.glow({x:0,y:0,r:120,color:'#ff3a1e',a:.95}),K.lesion(S,{x:0,y:0,r:21,kind:'granuloma',seed:5}),S.glow({x:0,y:0,r:52,color:'#ff5a30',a:.8}));for(let k=0;k<4;k++)hot.to(t4+.7+k*.9,{s:1.16},.42,'io').to(t4+1.12+k*.9,{s:1},.42,'io');w.add(hot);clipOff(w);add(w);
 const lamp=S.glow({x:512,y:985,r:430,color:'#ff9d2e',a:.62,z:20,blend:'soft-light'}),lamp2=S.glow({x:512,y:950,r:250,color:'#ffb84a',a:.4,z:21});add(lamp,lamp2);for(let k=0;k<4;k++)lamp2.to(t4+.6+k*1.1,{a:.55},.5,'io').to(t4+1.15+k*1.1,{a:.36},.5,'io');
 add(dusk([[500,985,520,1],[300,900,300,.5],[60,760,320,.7]],{a:.6,z:24,color:'#232050'}));
 // the ache that is not there: the bolt breaks and drops away
 const bolt=(pts,rx,vx,vr)=>{const q=S.paper([pts],{z:46,color:'#ffcf4a',to:'#e2572a',lift:20,thick:5,plies:0,rough:.6,paint:c=>{plies(c,[pts],{n:1,step:9,color:'#ffe48a',lift:3})}});q.from(t4+.55,{s:.3,a:0},.3,'back');q.to(tAch-.32,{x:'-=10',y:'-=8'},.1,'io').to(tAch-.2,{x:'+=10',y:'+=8'},.1,'io');q.to(tAch,{shade:.72},.18,'lin').to(tAch+.02,{x:vx,rot:vr},.95,'lin').to(tAch+.021,{y:'-=40'},.18,'out').to(tAch+.2,{y:900},.75,'in');q.t1=tAch+1;return q};
 const BT=k=>k.map(([x,y])=>[lerp(716,x,1.2),lerp(1196,y,1.2)]);add(bolt(BT([[742,1086],[636,1198],[697,1207],[736,1168],[796,1086]]),0,-120,-75),bolt(BT([[697,1207],[644,1326],[806,1174],[736,1168]]),0,120,80));S.sfx(t4+.55,'pop',.4);S.sfx(tAch,'snip',.7);
 // the smell: olive ribbons curling out of the nostril
 const curl=(p,cx,cy,r,a0,turns,dir)=>{const o=p.slice();const n=Math.round(turns*14);for(let i=1;i<=n;i++){const u=i/n,q=a0+dir*u*turns*6.283,R=r*(1-u*.8);o.push([cx+Math.cos(q)*R,cy+Math.sin(q)*R])}return line(o)};
 [[curl([[228,956],[186,966],[140,960],[104,930],[86,890]],128,852,56,2.5,1.25,1),23,0],[curl([[230,962],[180,1004],[116,1032],[44,1026]],44,968,58,1.57,1.2,1),21,.16],[curl([[232,966],[204,1020],[164,1076],[110,1112],[48,1130]],46,1186,56,-1.57,1.15,-1),24,.26],[curl([[224,952],[196,914],[180,868],[190,820],[176,772]],134,772,42,0,1.2,-1),16,.36]].forEach(([q,wd,d],i)=>{const n=q.length,L=[],R=[],D=[0];for(let j=1;j<n;j++)D.push(D[j-1]+Math.hypot(q[j][0]-q[j-1][0],q[j][1]-q[j-1][1]));q.forEach((v,j)=>{const a=q[Math.max(0,j-1)],b=q[Math.min(n-1,j+1)],Z=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=D[j]/D[n-1],h=wd*.5*Math.pow(Math.sin(Math.PI*Math.min(1,.05+u*.95)),.62);L.push([v[0]-(b[1]-a[1])/Z*h,v[1]+(b[0]-a[0])/Z*h]);R.unshift([v[0]+(b[1]-a[1])/Z*h,v[1]-(b[0]-a[0])/Z*h])});
  const s=S.paper([[...L,...R]],{color:'#dcd56e',to:'#7c8629',z:40+i*8,lift:15,thick:3,plies:0,rough:.35,along:q.filter((_,j)=>j%3===0),alongW:60,paint:c=>{lines(c,[q.map(([x,y])=>[x-wd*.16,y-wd*.2])],{color:'#faf7bd',w:wd*.18,a:.75,taper:.4});lines(c,[q.map(([x,y])=>[x+wd*.2,y+wd*.24])],{color:'#454e14',w:wd*.14,a:.5,taper:.4})}});s.set(-9,{reveal:0}).to(tFoul+d*.8,{reveal:1},.8,'out');s.t0=tFoul+d*.8;s.sway({x:7,y:9,rot:2.4,period:2.4+i*.5,phase:i*.27});add(s)});S.sfx(tFoul,'whoosh',.5);
 // window frame, dark and close
 add(S.paper([[[1240,480],[1050,480],[1066,640],[1044,820],[1070,1000],[1050,1200],[1072,1500],[1240,1500]]],{color:'#1a1636',to:'#0a0818',z:80,lift:30,thick:6,...SHEET}));
}

// ========== PICTURE E: through the endoscope, pus in the middle meatus ==========
// an iris that closes on a point and opens again
const iris=(t0,dIn,hold,dOut,x0,y0,x1,y1,R=900)=>{const r=t=>t<t0+dIn?R*(1-E.in(clamp((t-t0)/dIn))):t<t0+dIn+hold?0:R*E.out(clamp((t-t0-dIn-hold)/dOut)),n=S.dyn((c,t)=>{const q=Math.max(0,r(t)),b=t>=t0+dIn+hold*.5,x=b?x1:x0,y=b?y1:y0;c.fillStyle='#07040c';c.beginPath();c.rect(-200,300,1500,1400);if(q>1){c.moveTo(x+q,y);c.arc(x,y,q,0,6.2832,true)}c.fill('evenodd');if(q>1){c.lineWidth=16;c.strokeStyle='rgba(7,4,12,.55)';c.beginPath();c.arc(x,y,q+6,0,6.2832);c.stroke()}},{hud:true,order:41});n.t0=t0;n.t1=t0+dIn+hold+dOut;return n};
const tE=tPus-.36;iris(tE,.32,.06,.3,214,952,540,1000,860);S.cam.to(tE-.02,{x:-250,y:-20,s:2.1},.36,'in');S.sfx(tE,'whoosh',.6);
night.t1=tE+.35;const tE0=tE+.34,tE9=tTo+.42;
const CX=540,CY=1000,scope=stage(tE0,tE9,{px:CX,py:CY});{const add=(...n)=>{scope.add(...n);return n[0]},disc=wob(CX,CY,530,530,1);
 S.cam.set(tE0,{x:0,y:0,s:1,z:-70}).to(tE0+.01,{z:70},tE9-tE0,'out');
 clipOn(scope,G.ellipse(CX,CY,528));
 const wet=(c,L)=>{for(const[x,y,a,b,r]of L){c.save();c.translate(x,y);c.rotate(r||0);const g=c.createRadialGradient(0,0,0,0,0,1);c.scale(a,b);const h=c.createRadialGradient(0,0,.1,0,0,1);h.addColorStop(0,'rgba(255,255,255,.95)');h.addColorStop(.5,'rgba(255,246,240,.6)');h.addColorStop(1,'rgba(255,240,236,0)');c.fillStyle=h;c.beginPath();c.arc(0,0,1,0,6.2832);c.fill();c.restore()}};
 const flesh=(sh,{a,b,z,lift=24,n=4,st=20,ca,cb,seed=3,ves=[],shine=[],res=1.15})=>S.paper(sh,{color:a,to:b,z,lift,thick:6,plies:0,rough:.8,res,tex:.35,paint:c=>{plies(c,sh,{n,step:st,color:ca,to:cb,lift:6,rough:1});for(const v of ves)vessels(c,{depth:4,w:5,len:150,color:'#a02438',a:.6,lift:1.2,...v,clip:sh});stipple(c,sh,1500,seed,'rgba(120,20,36,.2)','rgba(255,232,226,.35)');wet(c,shine)}});
 // far away: the dark way back to the throat
 add(S.paper(G.rect(-60,400,1200,1200),{color:'#3a1424',to:'#14060f',z:-420,...N0,paint:c=>{const g=c.createRadialGradient(436,1090,30,436,1090,420);g.addColorStop(0,'#050206');g.addColorStop(.35,'#1c0812');g.addColorStop(1,'#7c3344');c.fillStyle=g;c.fillRect(-60,400,1200,1200)}}));
 const ringH=(k,z,a,b)=>{const h=wob(430,1080,150+k*62,190+k*74,k*3);return S.paper(G.add(G.rect(-120,360,1320,1300),h),{color:a,to:b,z,lift:20,thick:5,...SHEET,rough:1.4})};
 add(ringH(-.7,-370,'#5a1c2c','#30101c'),ringH(.2,-320,'#7f2f40','#481624'),ringH(1.2,-265,'#a5475a','#64222f'),ringH(2.4,-210,'#c96070','#7f2f3f'));
 // floor of the nose and the lower turbinate
 add(flesh(G.smooth([[620,1180],[760,1110],[920,1090],[1140,1120],[1140,1640],[560,1640],[540,1420],[566,1270]]),{a:'#ec8a8e',b:'#a83f50',z:-120,ca:'#ef9596',cb:'#fcc0b4',seed:4,ves:[{from:[1080,1180],dir:170,seed:3},{from:[1040,1320],dir:190,seed:8,len:180}],shine:[[700,1200,60,13,-.5],[820,1150,34,9,-.25]]}));
 // the outer wall with its small sill
 add(flesh(G.smooth([[1160,380],[870,380],[838,540],[806,700],[800,840],[822,980],[880,1090],[1000,1140],[1160,1130]]),{a:'#e67c84',b:'#9c3a4c',z:-90,ca:'#ea888b',cb:'#fab4a8',seed:5,ves:[{from:[1080,620],dir:200,seed:5},{from:[1060,860],dir:175,seed:9}],shine:[[846,760,11,60,.06],[868,930,9,30,-.3]]}));
 add(flesh(G.smooth([[880,560],[826,640],[790,760],[786,880],[812,960],[846,930],[842,820],[860,700],[900,600]]),{a:'#f59f9c',b:'#c0525e',z:-60,n:2,st:13,ca:'#f9b0a8',cb:'#ffd2c4',seed:6,shine:[[806,800,7,52,.08]]}));
 // pus: thick and slow, out of the gap beside the middle turbinate, over the lower one and down its face
 const PS=G.smooth([[640,820],[700,800],[748,770],[786,800],[800,862],[806,940],[838,1000],[882,1052],[900,1098],[884,1142],[846,1164],[838,1210],[828,1270],[806,1292],[784,1268],[782,1206],[770,1176],[748,1186],[744,1250],[748,1330],[738,1400],[712,1424],[686,1400],[684,1320],[690,1240],[680,1190],[656,1182],[646,1214],[628,1222],[614,1196],[620,1140],[640,1080],[656,1010],[650,930],[634,870]]);
 const pus=S.paper(PS,{color:'#f2ab30',to:'#a85c12',z:-34,px:730,py:800,lift:24,thick:6,plies:0,rough:.5,res:1.3,tex:.25,paint:c=>{plies(c,PS,{n:3,step:15,color:'#f3ad34',to:'#ffcf62',lift:5,rough:.8});lines(c,[line([[700,860],[704,960],[716,1050],[712,1130],[716,1240],[714,1360]]),line([[750,850],[758,950],[790,1030],[812,1090],[808,1180]])],{color:'#9a5a12',w:7,a:.32,emboss:.6,taper:.4});for(const[x,y,q]of[[742,900,7],[690,1080,6],[770,1080,9],[716,1190,6],[822,1110,6],[704,1330,7]]){snip(c,wob(x,y,q,q,x),{color:'#fff3c4',to:'#e8a93a',lift:1.5,rim:.8})}wet(c,[[688,930,7,58,.05],[700,1300,6,60,0],[858,1078,24,8,.7],[794,1240,5,34,.02],[640,1130,6,30,.15]])}});
 pus.set(-9,{sy:.3,sx:.8}).to(tE0+.15,{sy:.56,sx:.95},.75,'io').to(tEnd+.1,{sy:1,sx:1},1.05,'io');add(pus);S.sfx(tE0+.2,'drop',.4);
 const dr=G.svg('M0 -62 C9 -30 27 -8 27 16 C27 38 15 50 0 50 C-15 50 -27 38 -27 16 C-27 -8 -9 -30 0 -62Z'),drip=S.paper(dr,{x:806,y:1262,px:0,py:-56,z:-20,color:'#ffe08a',to:'#c0781e',lift:14,thick:4,plies:0,rough:.3,paint:c=>{plies(c,dr,{n:1,step:9,color:'#ffeeb0',lift:2});wet(c,[[-9,16,5,14,.2]])}});drip.from(tEnd+.75,{s:.2},.5,'back');add(drip);S.sfx(tEnd+.75,'drop',.6);
 // the middle turbinate, a big club of tissue hanging from the roof
 add(flesh(G.smooth([[450,380],[700,380],[716,520],[700,680],[704,820],[690,950],[650,1050],[590,1096],[524,1070],[486,970],[478,820],[470,640],[446,500]]),{a:'#f39a98',b:'#b84c5c',z:-10,n:5,st:22,ca:'#f7a6a0',cb:'#ffd9c8',seed:7,ves:[{from:[600,420],dir:92,len:220,w:7,seed:4},{from:[560,520],dir:84,len:200,seed:12},{from:[640,640],dir:100,len:150,seed:21}],shine:[[528,880,13,80,.1],[560,1010,40,13,.7],[520,660,9,60,.02]]}));
 // the septum, close on the left
 add(flesh(G.smooth([[-160,360],[300,360],[330,520],[306,720],[330,900],[300,1100],[318,1300],[270,1660],[-160,1660]]),{a:'#ffc6b6',b:'#c06a70',z:44,lift:34,n:3,st:18,ca:'#ffcab8',cb:'#ffe4d2',seed:8,ves:[{from:[110,560],dir:70,len:240,w:7,seed:6},{from:[60,900],dir:20,len:210,w:6,seed:15},{from:[170,1180],dir:-60,len:180,w:5,seed:22}],shine:[[296,700,8,70,.05],[306,1010,8,60,-.05]]}));
 // the light of the scope: bright in the middle, falling off to the rim
 const lite=S.glow({x:620,y:940,r:460,color:'#fff1d8',a:.55,z:60,blend:'soft-light'});add(lite,dusk([[620,960,600,1],[560,980,420,.6]],{a:.82,z:62,color:'#3a1430'}));clipOff(scope);
 const rim=S.dyn((c,t)=>{c.fillStyle='#07040c';c.beginPath();if(t<tTo-.07)c.rect(-260,200,1600,1600);else c.arc(CX,CY,590,0,6.2832);c.moveTo(CX+526,CY);c.arc(CX,CY,526,0,6.2832,true);c.fill('evenodd');for(const[r,w,v]of[[526,9,'#2b2330'],[521,3,'rgba(214,178,120,.75)']]){c.lineWidth=w;c.strokeStyle=v;c.beginPath();c.arc(CX,CY,r,0,6.2832);c.stroke()}c.fillStyle='#07040c';c.beginPath();c.moveTo(CX-26,CY-530);c.lineTo(CX+26,CY-530);c.lineTo(CX,CY-484);c.fill()},{z:0});scope.rim=rim;add(rim);
}

// ========== PICTURE A again, close: the lit trail from the scope back to the root ==========
{const t0=tTo-.06,q=S.group({z:0});
 face.to(t0,{a:1},.01);S.cam.set(t0+.02,{x:206,y:60,s:1.7,z:0}).to(t0+.03,{x:232,y:82,s:1.56},1.5,'soft');
 // the porthole shrinks to the tip of the scope
  scope.to(t0,{s:.034,x:646-CX,y:884-CY},.44,'io');scope.t1=t0+.46;
 const sc=S.paper([[[0,-13],[6,-15],[900,-104],[900,104],[6,15],[0,13]]],{x:642,y:890,px:0,py:0,rot:128,z:66,color:'#c9d3e2',to:'#5f6f88',lift:28,thick:5,plies:0,rough:.25,res:1.3,tex:.2,paint:c=>{const N=22,pf=v=>{const st=[[0,'#273247'],[.12,'#66758f'],[.26,'#dfe7f2'],[.36,'#ffffff'],[.48,'#c2cddd'],[.66,'#7c8ba4'],[.82,'#46536b'],[.93,'#8a98ae'],[1,'#2a3448']];for(let i=1;i<st.length;i++)if(v<=st[i][0])return mix(st[i-1][1],st[i][1],(v-st[i-1][0])/(st[i][0]-st[i-1][0]));return st[8][1]};for(let i=0;i<N;i++){const f=v=>[[0,lerp(15,-15,v)],[900,lerp(104,-104,v)]],a=f(i/N),b=f((i+1.3)/N);c.fillStyle=pf((i+.5)/N);c.beginPath();c.moveTo(...a[0]);c.lineTo(...a[1]);c.lineTo(...b[1]);c.lineTo(...b[0]);c.fill()}
  const band=(x,w,v,to)=>{const h=q=>15+q*.0989;snip(c,[[[x,-h(x)-1.5],[x+w,-h(x+w)-1.5],[x+w,h(x+w)+1.5],[x,h(x)+1.5]]],{color:v,to,lift:2,rim:.6,a:.92})};band(26,8,'#1f2a3f','#0f1626');for(let i=1;i<7;i++)band(26+i*62,4,'#33415a','#1c2538');band(500,30,'#e6bd62','#8d5a1e');band(548,8,'#e6bd62','#8d5a1e');snip(c,G.ellipse(3,0,7,13),{color:'#fffbe2',to:'#ffd86e',lift:1.5})}});
 sc.from(t0+.06,{x:470,y:1120},.4,'soft');const P0=line([[668,850],[706,866],[746,898],[786,936],[818,974],[840,1008]]),nA=8;
 // small paper arrows walk from the drain back to the root
 const chev=G.poly([[-13,-15],[3,-15],[17,0],[3,15],[-13,15],[1,0]]);for(let i=0;i<nA;i++){const j=Math.round((i+.2)/nA*(P0.length-1)),v=P0[j],u=P0[Math.min(P0.length-1,j+2)],o=P0[Math.max(0,j-2)],w=S.paper(chev,{x:v[0],y:v[1],px:0,py:0,rot:Math.atan2(u[1]-o[1],u[0]-o[0])*57.3,z:44,color:'#fffbe4',to:'#ffd45e',lift:11,thick:3,plies:0,rough:.3,res:1.7}),ta=tTo+.24+i*Math.max(.07,(tHit-tTo-.45)/nA);w.from(ta,{s:.2,a:0},.24,'back');w.to(ta+.4,{s:1.18},.16,'io').to(ta+.56,{s:1},.2,'io');w.t1=B.b5.t0+.3;fa(w)}
 const L=S.group({});
 const hitR=S.group({x:TIP[0]+2,y:TIP[1]-2,z:48});hitR.add(S.glow({x:0,y:0,r:150,color:'#ff5a2a',a:.8}),S.paper(G.add(G.ellipse(0,0,62),G.ellipse(0,0,51)),{px:0,py:0,color:'#ffe08a',to:'#d8902a',lift:9,thick:3,plies:0,rough:.4}));hitR.from(tHit-.12,{s:2.1,a:0},.26,'out');
 for(const k of[sc,L,hitR]){k.t0=Math.max(k.t0,t0+.05);k.t1=B.b5.t0+.3;fa(k)}S.sfx(tTo+.2,'slide',.4);
 tR.to(tHit,{s:FTS*1.1,rot:-2.5},.14,'out').to(tHit+.14,{s:FTS,rot:0},.5,'back');S.sfx(tHit,'thud',.7);
 face.to(B.b5.t0+.3,{a:0},.01)}

// ========== PICTURE F: the upper back teeth, close; cold outside, CBCT inside, and a film that misses it ==========
const t5=B.b5.t0-.28,tC1=Math.max(at('b5','Cold')+.02,t5+.72),tC2=Math.max(at('b5','upper')+.02,tC1+.6),tC3=Math.max(at('b5','teeth')+.02,tC2+.6),tCB=Math.max(at('b5','CBCT')-.15,tC3+.55),tFi=at('b5','films')-.3,tMi=Math.max(at('b5','miss')+.1,tFi+.75),tLe=at('b5','lesions')-.1,t5e=B.b6.t0-.28;
// the cold pellet in its pliers, smoking (tip of the pellet at 0,0)
const pliers=(z=52)=>{const pl=S.group({z,px:0,py:0});
 const tine=(d,k)=>{const sh=[[[-6,d*20],[60,d*46],[330,d*70+150],[760,d*66+420],[760,d*22+430],[340,d*30+176],[70,d*18],[0,d*4]]];return S.paper(sh,{px:0,py:0,z:k,color:'#aebccf',to:'#56657f',lift:22,thick:5,plies:0,rough:.25,tex:.2,res:1.4,paint:c=>{plies(c,sh,{n:3,step:5,first:.8,color:'#8f9fb8',to:'#fbfdff',lift:3,rough:.4});foil(c,-20,-80,800,600,{a:.28,angle:60});for(let i=0;i<11;i++)lines(c,[[[300+i*16,d*50+112+i*9],[318+i*16,d*50+138+i*9]]],{color:'#26334b',w:4,a:.7,emboss:1})}})};
 const puffy=(()=>{const R=rng(12),Q=[];for(let i=0;i<34;i++){const a=R()*6.28,q=Math.sqrt(R())*52;Q.push([Math.cos(a)*q,Math.sin(a)*q*.9,17+R()*12,R()])}Q.sort((a,b)=>a[1]-b[1]);return S.paper(wob(0,0,74,68,3),{px:0,py:0,z:6,color:'#f4f9ff',to:'#a9c8ea',lift:20,thick:4,plies:0,rough:.8,res:1.6,paint:c=>{c.fillStyle='#c6dcf3';c.fillRect(-90,-90,180,180);for(const[x,y,r,w]of Q)billow(c,x,y,r,w,{hi:'#ffffff',mid:'#e9f2fc',lo:'#a9c6e6',edge:'#ffffff',n:3,lift:4});
  for(let i=0;i<30;i++){const a=R()*6.28,q=20+R()*46,x=Math.cos(a)*q,y=Math.sin(a)*q,s=5+R()*8,L=[];for(let k=0;k<3;k++){const b=k*1.047+R();L.push([[x-Math.cos(b)*s,y-Math.sin(b)*s],[x+Math.cos(b)*s,y+Math.sin(b)*s]])}lines(c,L,{color:i%2?'#ffffff':'#7fb4ea',w:1.8,a:.95})}}})})();
 const smoke=[0,1,2,3].map(i=>{const n=decal(-90,-250,180,260,c=>{const p=line([[0,0],[-20-i*5,-52],[18,-108],[-14,-166],[14+i*8,-226]]);p.forEach(([x,y],j)=>{const u=j/p.length,r=10+22*u,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(226,240,255,${.2*(1-u)})`);g.addColorStop(1,'rgba(200,225,255,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)})},{x:-36+i*25,y:-40,z:2-i});n.sway({rot:8,x:5,period:1.7+i*.35,phase:i*.3});return n});
 pl.add(...smoke,tine(-1,0),puffy,tine(1,8));return pl};
const cold=stage(t5,t5e+.5);{const add=(...n)=>{cold.add(...n);return n[0]},TX=[246,548,938,1328],Y0=1085,KS=.98;
 cold.from(t5,{y:1000},.46,'soft');S.sfx(t5,'slide',.7);S.cam.set(t5+.02,{x:232,y:82,s:1.56}).to(t5+.03,{x:-120,y:150,s:1.1},.5,'soft').to(tC1+.12,{x:60},tC2-tC1,'io').to(tC2+.12,{x:330,s:1.14},tC3-tC2+.1,'io').to(tCB-.1,{x:372,y:-26,s:1.12},.95,'io').to(tFi,{x:372,y:-10,s:1.14},1.2,'io');
 // inside: the section with the focus under the lining
 const sec=K.sinus(S,{x:938,y:Y0,s:KS,z:-14,pulp:'pdl',seed:4,swell:.62});add(sec);
 const lx=938-116*KS,ly=Y0-352*KS,fo=S.group({x:lx+4,y:ly+6,z:-6});fo.add(S.glow({x:0,y:0,r:210,color:'#ff4422',a:.8}),K.lesion(S,{x:0,y:0,r:66,kind:'granuloma',seed:5}));add(fo);
 // outside: lining, gum and crowns, one sheet that the scan opens
 // the gum line: a scallop over each crown and a papilla filling every space between them
 const crown=G.svg(D.upperMolar),half=i=>(i?172:108)*KS,margin=x=>{let q=1e9,w=1,c=0;TX.forEach((v,i)=>{const d=Math.abs(x-v)/half(i);if(d<q){q=d;w=half(i);c=i}});const u=Math.min(1.25,q);return Y0+44+2*Math.sin(x/19)+(u<1?74*Math.pow(u,3.4)+16*Math.pow(u,12):90+10*Math.sin(x/9))};
 const O=S.group({z:0}),TS=Math.max(.55,Math.min(.85,tFi-tCB-.15)),sweepX=t=>lerp(1640,-160,E.io(clamp((t-tCB)/TS)));clipOn(O,t=>G.rect(-300,300,Math.max(1,sweepX(t)+300),1500));
 O.add(S.paper(G.rect(-200,480,1900,1100),{color:'#24122a',to:'#0d0712',z:-4,...N0,shadow:0}));
 const crowns=TX.map((x,i)=>{const n=i?K.tooth(S,{kind:'upperMolar',cut:false,x,y:Y0,s:KS,z:2}):K.tooth(S,{kind:'premolar',cut:false,upper:true,x,y:Y0-4,s:KS*.94,z:2});O.add(n);
  // light on wet enamel, warm at the neck, cool and clear at the edge
  O.add(decal(-200,20,400,300,c=>{const sh=(i?crown:G.svg(D.premolar).map(p=>p.map(([a,b])=>[a*.94,-b*.94])));c.scale(KS,KS);c.save();trace(c,sh);c.clip('evenodd');let g=c.createLinearGradient(0,40,0,170);g.addColorStop(0,'rgba(196,140,70,.5)');g.addColorStop(1,'rgba(220,170,100,0)');c.fillStyle=g;c.fillRect(-200,20,400,180);g=c.createLinearGradient(0,210,0,300);g.addColorStop(0,'rgba(120,160,215,0)');g.addColorStop(1,'rgba(120,160,215,.42)');c.fillStyle=g;c.fillRect(-200,200,400,120);g=c.createRadialGradient(i?-70:-40,140,20,0,180,i?230:150);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.45,'rgba(255,252,242,.12)');g.addColorStop(1,'rgba(70,50,90,.42)');c.fillStyle=g;c.fillRect(-200,20,400,300);
   for(const[a,b,r1,r2,q,al]of i?[[-104,150,10,58,.2,.95],[-86,226,16,10,.3,.7],[52,146,8,50,.1,.75],[118,190,5,34,-.2,.5]]:[[-46,150,9,56,.16,.95],[-34,222,12,8,.3,.6],[62,170,5,36,-.14,.5]]){c.save();c.translate(a,b);c.rotate(q);c.scale(r1,r2);const h=c.createRadialGradient(0,0,.1,0,0,1);h.addColorStop(0,`rgba(255,255,255,${al})`);h.addColorStop(.6,`rgba(255,255,255,${al*.6})`);h.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=h;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()}c.restore()},{x,y:Y0,z:2}));return n});
 const Mg=[];for(let x=-200;x<=1700;x+=6)Mg.push([x,margin(x)]);const gumO=[[...Mg,[1700,460],[-200,460]]];
 O.add(S.paper(gumO,{color:'#f09aa0',to:'#a8485c',z:10,lift:20,thick:6,plies:0,rough:.4,res:1.05,tex:.35,paint:c=>{const g=c.createLinearGradient(0,700,0,1180);g.addColorStop(0,'#5e1a34');g.addColorStop(.3,'#a23e54');g.addColorStop(.5,'#d3717e');g.addColorStop(1,'#f4aeb0');c.fillStyle=g;c.fillRect(-200,440,1900,860);
  const jn=x=>944+17*Math.sin(x/74)+11*Math.sin(x/31+1);for(let i=0;i<22;i++)vessels(c,{from:[-180+i*88,690+((i*53)%40)],dir:90+((i*47)%36)-18,len:200,w:9,depth:4,seed:i+3,color:i%3?'#6d1029':'#4a4f98',a:.7,lift:2});
  for(let i=0;i<9;i++)vessels(c,{from:[-100+i*200,930],dir:-70-((i*29)%40),len:120,w:5,depth:3,seed:i+60,color:'#ff9f9a',a:.45,lift:1.5});
  // the attached gum, a thicker sheet with a stippled face; the roots lift it in low ridges
  const at0=[[...[...Array(97)].map((_,i)=>{const x=-200+i*20;return[x,jn(x)]}),...Mg.slice().reverse()]];snip(c,at0,{color:'#f2a3a8',to:'#e58d97',lift:11,rim:1.3});c.save();trace(c,at0);c.clip();
  for(const[i,q]of TX.entries())for(const d of i?[-102,96]:[0]){for(const[dx,v]of[[-16,'255,224,214'],[34,'120,24,52']]){c.save();c.translate(q+d*KS+dx,1000);c.scale(1,3.1);const h=c.createRadialGradient(0,0,2,0,0,52);h.addColorStop(0,`rgba(${v},${dx<0?.5:.26})`);h.addColorStop(1,`rgba(${v},0)`);c.fillStyle=h;c.fillRect(-60,-60,120,120);c.restore()}}
  c.restore();stipple(c,at0,7600,9,'rgba(122,24,46,.3)','rgba(255,236,228,.5)');
  // free gum: the rolled edge, sheet over sheet
  for(const[d,a,b,l]of[[44,'#f5b0b3','#e8949d',5],[27,'#fac0c0','#ee9fa6',5],[12,'#ffd6d0','#f5b0b0',4]])snip(c,[[...Mg.map(([x,y])=>[x,y-d]),...Mg.slice().reverse()]],{color:a,to:b,lift:l,rim:1.1});
  // a wet shine on the edge
  const W=[];for(let i=0;i<TX.length;i++)for(const[u0,u1]of[[-.72,-.3],[.05,.3]]){const p=[];for(let k=0;k<=8;k++){const x=TX[i]+lerp(u0,u1,k/8)*half(i);p.push([x,margin(x)-6])}W.push(line(p))}lines(c,W,{color:'#ffffff',w:5,a:.75,taper:.5})}}));
 for(const[i,x]of TX.entries())O.add(S.paper(G.smooth([[-190,150],[-178,60],[-128,18],[-70,8],[-20,30],[24,12],[90,10],[150,36],[186,90],[192,150]]).map(p=>p.map(([a,b])=>[a,b])),{x:x-190,y:1392,px:0,py:0,z:34,color:'#5a4a66',to:'#241a34',lift:22,thick:5,plies:0,rough:.8,paint:c=>{plies(c,G.smooth([[-190,150],[-178,60],[-128,18],[-70,8],[-20,30],[24,12],[90,10],[150,36],[186,90],[192,150]]),{n:3,step:13,color:'#66547a',to:'#7a6790',lift:4})}}));
 {const L=[];for(let x=-260;x<=1760;x+=20)L.push([x,812+26*Math.sin(x/230+.6)+14*Math.sin(x/93)]);const lip=[[...L,[1760,300],[-260,300]]];O.add(S.paper(lip,{color:'#8c3a56',to:'#451a35',z:40,lift:34,thick:7,plies:0,rough:.7,res:.9,paint:c=>{for(const[d,a,b]of[[14,'#a24a66','#5a2440'],[40,'#7c304c','#40182f'],[78,'#5e2340','#331328']])snip(c,[[...L.map(([x,y])=>[x,y-d-6*Math.sin(x/50+d)]),[1760,280],[-260,280]]],{color:a,to:b,lift:8,rim:1.1});for(let i=0;i<14;i++)vessels(c,{from:[-200+i*140,560],dir:80+((i*31)%30),len:120,w:5,depth:3,seed:i+40,color:'#d06a80',a:.35,lift:0})}}))}
 O.add(dusk([[158,1240,340,1],[548,1240,340,1],[938,1240,340,1],[540,1010,700,.45],[1100,1010,600,.45]],{a:.66,x:-300,w:2100,z:44}));
 add(O);clipOff(O);
 // the sheet of light that opens it
 const fan=S.dyn((c,t)=>{const x=sweepX(t);if(t<tCB||x<-140)return;const g=c.createLinearGradient(x-150,0,x+26,0);g.addColorStop(0,'rgba(150,215,255,0)');g.addColorStop(.72,'rgba(170,225,255,.34)');g.addColorStop(.85,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(150,215,255,0)');c.fillStyle=g;c.fillRect(x-150,440,180,1100)},{z:20});add(fan);S.sfx(tCB,'whoosh',.6);
 const PX=[TX[0]+2,TX[1]+10,TX[2]+4],PY=Y0+178;const pl=pliers();pl.set(-9,{x:PX[0]+260,y:PY+330}).to(t5+.12,{x:PX[0]+50,y:PY+66},tC1-t5-.26,'soft').to(tC1-.14,{x:PX[0],y:PY},.14,'in').to(tC1+.14,{x:PX[0]+90,y:PY+84},.3,'out').to(tC2-.34,{x:PX[1]+46,y:PY+62},.2,'io').to(tC2-.14,{x:PX[1],y:PY},.14,'in').to(tC2+.14,{x:PX[1]+96,y:PY+84},.3,'out').to(tC3-.4,{x:PX[2]+46,y:PY+62},.26,'io').to(tC3-.14,{x:PX[2],y:PY},.14,'in').to(tC3+.4,{x:PX[2]+560,y:PY+420},.6,'in');pl.t1=tC3+1.02;add(pl);
 // two teeth answer, one is silent
 [[0,tC1],[1,tC2]].forEach(([i,u])=>{S.sfx(u,'tap',.6);const g=S.group({x:PX[i],y:PY,z:30});g.add(S.glow({x:0,y:0,r:250,color:'#ffd36b',a:.8}));for(let k=0;k<2;k++){const q=S.paper(G.add(G.ellipse(0,0,100),G.ellipse(0,0,86)),{px:0,py:0,color:'#ffe79c',to:'#d8902a',lift:9,thick:3,plies:0,rough:.4});q.from(u+k*.13,{s:.55,a:0},.2,'out').to(u+.22+k*.13,{s:1.95,a:0},.55,'out');g.add(q)}for(let k=0;k<9;k++){const a=k/9*6.283-.3,q=S.paper(G.poly([[-5,-22],[5,-22],[0,24]]),{x:Math.cos(a)*120,y:Math.sin(a)*112,px:0,py:0,rot:a*57.3-90,color:'#fff0b8',to:'#e39a2c',lift:7,thick:2,plies:0,rough:.3});q.from(u+.02,{x:Math.cos(a)*60,y:Math.sin(a)*56,s:.2},.2,'out').to(u+.3,{x:Math.cos(a)*178,y:Math.sin(a)*166,a:0},.4,'out');g.add(q)}g.t0=u;g.t1=u+.9;add(g)});
 S.sfx(tC3,'tap',.35);crowns[2].parts.outer.to(tC3+.05,{shade:.42},.5,'io');
 {const fr=decal(-200,20,400,300,c=>{const sh=crown.map(p=>p.map(([a,b])=>[a*KS,b*KS]));trace(c,sh);c.clip('evenodd');const g=c.createRadialGradient(4,178,10,4,178,190);g.addColorStop(0,'rgba(176,214,255,.85)');g.addColorStop(1,'rgba(120,170,235,.12)');c.fillStyle=g;c.fillRect(-200,20,400,300);const R=rng(21);for(let i=0;i<64;i++){const a=R()*6.28,q=16+Math.pow(R(),.7)*128,x=4+Math.cos(a)*q,y=178+Math.sin(a)*q*.86,s=(15+R()*22)*(1-q/200),L=[];for(let k=0;k<3;k++){const b=k*1.047+i;L.push([[x-Math.cos(b)*s,y-Math.sin(b)*s],[x+Math.cos(b)*s,y+Math.sin(b)*s]]);for(const h of[-.55,.55])L.push([[x+Math.cos(b)*s*h,y+Math.sin(b)*s*h],[x+Math.cos(b+.6)*s*h*1.5,y+Math.sin(b+.6)*s*h*1.5]])}lines(c,L,{color:'#ffffff',w:2.1,a:.9})}},{x:TX[2],y:Y0,z:4});fr.from(tC3,{a:0},.45,'out');O.add(fr);const e=O.kids.pop();O.kids.splice(O.kids.indexOf(crowns[2])+2,0,e)}
 // the periapical film: a moving window in which the same place is seen in grey, and the focus is not
 const F0=[486,560,900,860],zy=(()=>{const L=[],R=[];for(let i=0;i<=40;i++){const u=i/40,x=lerp(640,1290,u),y=640+170*Math.pow(Math.sin(u*Math.PI),.8);L.push([x,y-34]);R.unshift([x,y+22])}return[[...L,...R]]})();
 const ra=decal(...F0,c=>{const[x0,y0,w,h]=F0;let g=c.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,'#3d434b');g.addColorStop(.3,'#565d66');g.addColorStop(1,'#15181d');c.fillStyle=g;c.fillRect(x0,y0,w,h);const fY=x=>Y0+sec.at.floor?.((x-938)/KS)*KS||Y0-355;const X=[];for(let x=x0-10;x<=x0+w+10;x+=10)X.push(x);
  const bone=[[...X.map(x=>[x,fY(x)]),[x0+w+10,Y0-14],...X.slice().reverse().map(x=>[x,Y0-22+16*Math.cos((x-938)/390*6.283)])]];snip(c,bone,{color:'#878e97',to:'#6d747d',lift:0,rim:.5});c.save();trace(c,bone);c.clip();const Q=M.cells(x0,y0,w,560,26,7,{strut:7,jit:.95}).map(o=>o.q);snip(c,Q,{color:'#6a717a',to:'#5b626b',lift:0,rim:.4,a:.75});c.restore();
  lines(c,[X.map(x=>[x,fY(x)])],{color:'#e9edf0',w:5,a:.85});
  for(const q of TX.slice(1)){const o=G.tf(G.svg(D.upperMolar),{x:q,y:Y0,s:KS}),de=G.tf(G.svg(D.upperMolarDentin),{x:q,y:Y0,s:KS}),pu=G.tf(G.svg(D.upperMolarPulp),{x:q,y:Y0,s:KS});snip(c,inset(o,11),{color:'#dfe4e8',lift:0,rim:0,a:.8});snip(c,inset(o,6),{color:'#3f454d',lift:0,rim:0,a:.9});snip(c,o,{color:'#eef1f3',to:'#ffffff',lift:3,rim:.6});snip(c,de,{color:'#c6ccd3',to:'#b2b9c1',lift:0,rim:.3});hole(c,pu,{color:'#838a93',to:'#6c737c',depth:2,rough:.2})}
  // the cheekbone's shadow falls right across the root tips
  c.save();c.globalAlpha=.78;snip(c,zy,{color:'#f6f8fa',to:'#cfd5da',lift:5,rim:1});c.restore();c.save();c.globalAlpha=.34;c.fillStyle='#e9edf0';trace(c,[[...zy[0].slice(0,41),[1290,520],[640,520]]]);c.fill();c.restore();
  g=c.createRadialGradient(936,900,200,936,900,640);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,4,12,.6)');c.fillStyle=g;c.fillRect(x0,y0,w,h)},{z:0,res:1.15});
 const FW=770,FH=560,fmX=S.group({x:912,y:872,px:0,py:0,z:26});fmX.set(-9,{x:2050,y:900}).to(tFi,{x:912,y:872},.62,'soft').to(tLe+.3,{x:940,y:872},.12,'io').to(tLe+.42,{x:-420,y:880},.62,'in');fmX.t1=tLe+1.06;
 const fg=S.group({z:26});clipOn(fg,t=>G.rrect(fmX.get('x',t)-FW/2,fmX.get('y',t)-FH/2,FW,FH,20));fg.add(ra);clipOff(fg);fg.t0=tFi;fg.t1=tLe+1.06;
 fmX.add(S.paper(G.add(G.rrect(-FW/2-22,-FH/2-22,FW+44,FH+44,34),G.rrect(-FW/2,-FH/2,FW,FH,20)),{px:0,py:0,color:'#2a313b',to:'#0b0e13',lift:26,thick:6,plies:0,rough:.4,paint:c=>{foil(c,-420,-320,840,640,{a:.22,angle:-30});snip(c,G.ellipse(-FW/2+2,FH/2+2,9),{color:'#59636f',to:'#1a2028',lift:2})}}));fmX.t0=tFi;add(fg,fmX);S.sfx(tFi,'slide',.7);S.sfx(tLe+.42,'slide',.5);
 // where it should be: a dashed ring finds nothing
 {const g=S.group({x:lx+4,y:ly+6,z:28});for(let i=0;i<12;i++)g.add(S.paper(G.arc?G.strip([...Array(6)].map((_,k)=>{const a=(i+k/5*.55)/12*6.283;return[Math.cos(a)*92,Math.sin(a)*92]}),9):G.rect(-8,-96,16,9),{px:0,py:0,color:'#ff8a66',to:'#d63a28',lift:7,thick:2,plies:0,rough:.3}));g.from(tFi+.62,{s:1.6,a:0,rot:-50},.34,'out').to(tFi+.98,{rot:40},Math.max(.4,tLe+.3-tFi-.98),'lin').to(tLe+.32,{a:0,s:.7},.12,'in');g.t1=tLe+.46;add(g);S.sfx(tFi+.66,'tick',.5)}
 fo.to(tLe+.5,{s:1.3},.2,'out').to(tLe+.72,{s:1.06},.45,'back');S.sfx(tLe+.6,'pop',.5);
 // about four in ten: the count, on a strip of film mount
 {const g=S.group({x:912,y:1164,px:0,py:0,z:40});g.add(S.paper(G.rrect(-340,-88,680,176,22),{px:0,py:0,color:'#f8efdc',to:'#dcc9a4',lift:26,thick:6,plies:0,rough:.6,res:1.5,paint:c=>{plies(c,G.rrect(-340,-88,680,176,22),{n:1,step:9,color:'#fdf6e6',lift:3});carve(c,'~40%',-122,-16,116,{depth:8,color:'#1c2c55',to:'#35559a',lip:'#ffffff'});for(let i=0;i<10;i++){const x=112+(i%5)*47,y=-46+(i>4)*52;if(i<4){snip(c,wob(x,y,19,19,i),{color:'#ff9a7a',to:'#c4281c',lift:4,rim:1.1});snip(c,wob(x-2,y-2,11,11,i+3),{color:'#ffc4ab',to:'#e2553c',lift:2})}else hole(c,wob(x,y,17,17,i),{color:'#b7ab93',to:'#9d9078',depth:4,rough:.3})}inkText(c,'of CBCT lesions seen on film',0,69,38,'#2a1c30',{w:600})}}));g.from(tMi,{y:1500,rot:3},.42,'back');add(g);S.sfx(tMi,'tap',.7)}
}

// ========== PICTURE G: ninety-six patients, ninety-six windows ==========
const t6=B.b6.t0-.28,tRes=at('b6','resolved')-.1,t77=at('b6','77%')-.1,tExt=at('b6','extraction')-.12,tPull=Math.min(at('b6','symptoms')-.05,tRes-.7),t6e=B.b7.t0-.3,t7o=t6e;
S.headline('b6',{sub:'96 patients, tooth extracted'});
// one beak and handle of the extraction forceps
const jaw=(d,pv)=>S.paper(G.smooth([[d*20,150],[d*70,120],[d*112,40],[d*104,-40],[d*70,-96],[d*52,-88],[d*62,-40],[d*60,20],[d*30,80],[d*-14,130],[d*-64,260],[d*-120,460],[d*-60,480],[d*-10,330]]),{px:0,py:140,y:70,z:pv,color:'#eef3fa',to:'#64738c',lift:24,thick:6,plies:0,rough:.35,res:1.2,paint:c=>{foil(c,-170,-110,340,620,{a:.75,angle:20*d});for(let i=0;i<8;i++)lines(c,[[[d*56,-84+i*11],[d*70,-86+i*11]]],{color:'#2f3b50',w:3,a:.55,emboss:.5});if(pv>4){snip(c,G.ellipse(0,140,24),{color:'#f7dc8c',to:'#8d5f20',lift:4});lines(c,[[[-12,132],[12,148]]],{color:'#5a3410',w:4,a:.8})}}});
const wall96=stage(t6,t6e+.5);{const add=(...n)=>{wall96.add(...n);return n[0]},COL=12,ROW=8,CW=90.5,CH=85,GX=540-CW*(COL-1)/2,GY=692,K6=.236,cells6=[];
 for(let j=0;j<ROW;j++)for(let i=0;i<COL;i++)cells6.push({x:GX+i*CW,y:GY+j*CH,m:i%2?1:-1,k:j*COL+i});
 const bs=G.bbox(sinR),mini=G.tf(sinR.map(p=>p.map(([x,y])=>[x-bs.x-bs.w/2,y-bs.y-bs.h/2])),{x:0,y:0,s:K6*1.02}),mk=m=>m>0?mini:mini.map(p=>p.map(([x,y])=>[-x,y]).reverse());
 wall96.from(t6,{x:-1500},.44,'soft');S.sfx(t6,'slide',.8);
 // one window first, then the whole wall
 S.cam.set(t6-.01,{x:372,y:-10,s:1.14}).to(t6+.01,{x:GX+7*CW-540,y:GY+3*CH-960,s:3.7},.4,'soft').to(t6+.5,{x:0,y:0,s:1.03},Math.max(.7,tPull-t6-.55),'io').to(tRes,{s:1.0},2.6,'io');
 // night air behind every opening
 add(S.paper(G.rect(-60,600,1200,880),{color:'#1f4488',to:'#0e1f46',z:-26,...N0,shadow:0,res:1.25,paint:c=>{c.fillStyle='#0c1838';c.fillRect(-60,600,1200,880);for(const q of cells6){c.save();c.translate(q.x,q.y);const s=mk(q.m);['#132a58','#1d4183','#2f60ae','#5a8fd8'].forEach((v,i)=>{snip(c,inset(s,-1-i*7).map(p=>soft(p,i*3)),{color:v,to:mix(v,'#0a1230',.3),lift:2.2,rim:.7})});const g=c.createRadialGradient(-3,-6,1,-3,-6,24);g.addColorStop(0,'rgba(214,234,255,.9)');g.addColorStop(1,'rgba(150,196,255,0)');c.fillStyle=g;c.fillRect(-40,-40,80,80);c.restore()}}}));
 // the cloud in each, one drawing used 96 times
 const pb=[-1,1].map(m=>{const s=inset(mk(m),2.5),q=bank(-52,52,x=>-46+3*Math.sin(x/9),60,{r:10,seed:m+7,rows:11,cols:['#fff4bd','#ffc23f','#e58a1c','#8a4410'],n:3,gap:1.2}),n=S.paper(s,{px:0,py:0,color:'#f8bb44',to:'#a85c16',lift:4,thick:1.4,plies:0,rough:.3,res:1.9,paint:c=>{q.paint(c);const g=c.createRadialGradient(0,-8,2,0,-8,46);g.addColorStop(0,'rgba(255,236,150,.6)');g.addColorStop(1,'rgba(150,60,8,.22)');c.fillStyle=g;c.fillRect(-60,-60,120,120)}});n.t0=1e9;return n});
 const stay=new Set();for(let k=74;k<96;k++)stay.add(k);const amber=cells6.map(q=>{const p=pb[q.m>0?1:0],n=S.paper(p.shape,{...p.o,x:q.x,y:q.y,z:-13,t0:undefined});n.t0=-1e9;n.bake=()=>p.bake();add(n);return n});
 // the wall itself: bone, with a lit rim round every window
 add(S.paper([G.rect(-60,600,1200,880)[0],...cells6.flatMap(q=>mk(q.m).map(p=>p.map(([x,y])=>[x+q.x,y+q.y])))],{color:'#8c7888',to:'#4a3f62',z:0,lift:9,thick:4,plies:0,rough:.4,res:1.25,paint:c=>{const g=c.createRadialGradient(560,960,80,560,960,760);g.addColorStop(0,'#a58f98');g.addColorStop(.55,'#7b6783');g.addColorStop(1,'#443a5e');c.fillStyle=g;c.fillRect(-60,600,1200,880);const all=cells6.map(q=>[q,mk(q.m).map(p=>p.map(([x,y])=>[x+q.x,y+q.y]))]);
  const Q=M.cells(-60,600,1200,880,14,9,{strut:4.4,jit:.95}).map(o=>o.q).filter(p=>{const[x,y]=p[0],u=(((x-GX)/CW+.5)%1+1)%1-.5,v=(((y-GY)/CH+.5)%1+1)%1-.5;return Math.abs(u)>.43||Math.abs(v)>.44});hole(c,Q,{color:'#4b3d5e',to:'#2f2645',depth:2.4,rough:0,a:.85,lip:'rgba(230,214,240,.35)'});
  for(const[,s]of all){snip(c,G.add(inset(s,6.5),s),{color:'#fff6df',to:'#e8c994',lift:3.2,rim:1});snip(c,G.add(inset(s,3),s),{color:'#f3aaa6',to:'#bf5f6b',lift:1.6,rim:.7})}}}));
 // the tooth comes out first: forceps, large and close
 const fx=S.group({x:800,y:1020,z:64,px:0,py:0});
 const mol=K.tooth(S,{kind:'coronal',upper:true,x:0,y:0,s:.66,z:2,pulp:'pdl'}),mg=S.glow({x:70,y:-220,r:120,color:'#ff4a26',a:.85});fx.add(jaw(-1,0),mol,mg,jaw(1,6));fx.set(-9,{x:700,y:1900,rot:18}).to(tPull-.5,{y:1010,x:770,rot:3},.46,'soft').to(tPull,{rot:-9},.16,'io').to(tPull+.16,{rot:10},.18,'io').to(tPull+.36,{x:900,y:1980,rot:30},.62,'in');fx.t0=tPull-.52;fx.t1=tPull+1;add(fx);S.sfx(tPull+.36,'snip',.8);
 // exactly 74 windows clear, in reading order from the point where the tooth left; 22 stay packed
 const order=[...Array(74).keys()].sort((a,b)=>{const f=k=>{const q=cells6[k];return Math.hypot(q.x-900,(q.y-1360)*1.1)};return f(a)-f(b)});order.forEach((k,i)=>{const n=amber[k],u=tRes+i/74*Math.max(.7,t77-tRes+.25);n.to(u,{wipe:0},.42,'io');n.t1=u+.43});S.sfx(tRes,'whoosh',.6);S.sfx(tRes+.5,'drop',.4);
 // the figure, raised over the cleared windows
 const num=S.group({x:540,y:890,z:46,px:0,py:0});num.add(S.glow({x:0,y:20,r:470,color:'#0a1638',a:.9,blend:'source-over'}),S.text('77%',{x:0,y:10,size:310,color:'#fff7e2',to:'#e3c78f',lift:26,thick:9,res:1.4}));num.from(t77,{s:.6,a:0,y:940},.42,'back');num.to(t7o-.3,{a:0,s:1.25},.22,'in');add(num);S.sfx(t77,'thud',.8);
 const lb=S.tag('full relief, extraction',{x:540,y:1078,z:50,size:44,color:'#fff3cf',ink:'#16244c'});lb.from(tExt,{s:.6,a:0},.32,'back');lb.to(t7o-.3,{a:0,s:1.25},.22,'in');add(lb);S.sfx(tExt,'tap',.6);
 amber.forEach((n,k)=>{if(stay.has(k)){n.to(tExt+.1,{lift:10,z:-4},.4,'io')}});
 add(S.glow({x:540,y:980,r:640,color:'#ffb54a',a:.35,z:51,blend:'soft-light'}),dusk([[540,960,800,1]],{a:.5,z:52,color:'#2a1c40'}));
}

// ========== PICTURE H: inside the root, the last few millimetres under a window that stayed packed ==========
const t7=B.b7.t0-.3,tFil=at('b7','treat')-.1,tGP=at('b7','first,')-.05,tSur=at('b7','surgery')-.3,tPer=at('b7','persist.')-.1,t7e=B.b8.t0-.28;
S.headline('b7',{sub:'Position statement, 2018'});
// a coin with a figure struck in it: the order of the steps
const coin=(n,o={})=>S.paper(circ(o.r||66,80),{px:0,py:0,color:'#eec05a',to:'#8a5a16',lift:20,thick:8,plies:0,rough:.1,res:1.8,tex:.2,...o,paint:c=>{const r=o.r||66;sheen(c,r+4,-2.3);const L=[];for(let i=0;i<64;i++){const a=i/64*6.2832;L.push([[Math.cos(a)*(r-.5),Math.sin(a)*(r-.5)],[Math.cos(a)*(r-5),Math.sin(a)*(r-5)]])}lines(c,L,{color:'#5e3a0a',w:2,a:.55});snip(c,G.add(circ(r-6,80),circ(r-10,80)),{color:'#fffbe0',to:'#a8701c',lift:2,rim:.8});hole(c,circ(r-13,80),{color:'#dca544',to:'#a06c1c',depth:4,rough:.1,lip:'rgba(255,250,220,.8)',paint:d=>{d.save();d.globalAlpha=.8;sheen(d,r,-2.1,.7);d.restore()}});carve(c,String(n),0,2,r*1.3,{depth:5,color:'#4a2208',to:'#8d4c12',lip:'#fff6cc'})}});
// the scope: a steel tube with depth bands and a glass tip
const steelOne=o=>S.paper([[[0,-30],[10,-38],[900,-62],[900,62],[10,38],[0,30]]],{px:0,py:0,color:'#c9d3e2',to:'#5f6f88',lift:34,thick:7,plies:0,rough:.25,res:1.1,tex:.2,paint:c=>{const st=[[0,'#273247'],[.12,'#66758f'],[.26,'#dfe7f2'],[.36,'#ffffff'],[.48,'#c2cddd'],[.66,'#7c8ba4'],[.82,'#46536b'],[.93,'#8a98ae'],[1,'#2a3448']],N=22,h=q=>38+q*.0267,pf=v=>{for(let i=1;i<st.length;i++)if(v<=st[i][0])return mix(st[i-1][1],st[i][1],(v-st[i-1][0])/(st[i][0]-st[i-1][0]));return st[8][1]};for(let i=0;i<N;i++){const y=(x,v)=>lerp(-h(x),h(x),v);c.fillStyle=pf((i+.5)/N);trace(c,[[[0,y(0,i/N)],[900,y(900,i/N)],[900,y(900,(i+1.3)/N)],[0,y(0,(i+1.3)/N)]]]);c.fill()}
  const band=(x,w,v,to)=>snip(c,[[[x,-h(x)-2],[x+w,-h(x+w)-2],[x+w,h(x+w)+2],[x,h(x)+2]]],{color:v,to,lift:3,rim:.8,a:.94});band(44,14,'#1f2a3f','#0f1626');for(let i=1;i<6;i++)band(44+i*84,6,'#33415a','#1c2538');band(560,40,'#e6bd62','#8d5a1e');snip(c,G.ellipse(6,0,12,30),{color:'#7d90ad',to:'#26334b',lift:2});snip(c,G.ellipse(5,-4,7,17),{color:'#cfe2ff',to:'#5f7ba6',lift:1.5})},...o});
// one drawing of the scope's steel tube, used in every picture that needs it
let steel0=null;const steel=o=>{const n=steelOne(o);if(!steel0)steel0=n;else n.bake=()=>steel0.bake();return n};
const apexP=stage(t7+.3,t7e+.5);{const add=(...n)=>{apexP.add(...n);return n[0]},AX=500,AY=1236,AS=1.34;
 // dive into one window that stayed packed; behind it, the cloud and the root that feeds it
 const wq={x:540-90.5*5.5+90.5*8,y:692+85*6};S.cam.to(t7-.02,{x:wq.x-540,y:wq.y-960-8,s:13},.36,'in');S.sfx(t7,'whoosh',.7);wall96.t1=t7+.34;
 S.cam.set(t7+.34,{x:70,y:-250,s:2.5}).to(t7+.35,{x:0,y:0,s:1.05},Math.max(.5,Math.min(.95,tFil-t7-.3)),'soft').to(tFil+.2,{x:-14,y:18,s:1.1},Math.max(.8,tSur-tFil-.2),'io').to(tSur,{x:26,y:-24,s:1.04},1.1,'io').to(tPer,{x:34,y:-30,s:1.07},1.2,'io');
 const fl=S.group({x:AX,y:AY,px:0,py:0,sy:-AS,sx:AS}),ap=K.apex(S,{x:0,y:0,s:1,curve:.16,pulp:'pdl',fill:.7,lesion:84,seed:7,w:1040,h:800});fl.add(ap);add(fl);
 const W=([x,y])=>[AX+x*AS,AY-y*AS],tip=W(ap.at.constriction),les=W([ap.at.foramen[0]+14,ap.at.foramen[1]+58]);
 const fl7=x=>812+9*Math.sin(x/120+1)+5*Math.sin(x/47)-118*Math.exp(-Math.pow((x-les[0])/150,2)),X=[];for(let x=-120;x<=1200;x+=8)X.push(x);
 const cav=[[[-120,440],[1200,440],...X.slice().reverse().map(x=>[x,fl7(x)])]],strip=(a,b)=>[[...X.map(x=>[x,fl7(x)+a]),...X.slice().reverse().map(x=>[x,fl7(x)+b])]];
 // the cave above: night air at the back, and cloud
 clipOn(apexP,cav);
 add(S.paper(G.rect(-140,430,1360,460),{color:'#4d82cf',to:'#0e1f46',z:-120,...N0,shadow:0,paint:c=>{const g=c.createRadialGradient(560,700,20,560,700,700);g.addColorStop(0,'#a9cdf7');g.addColorStop(.4,'#4f86d2');g.addColorStop(1,'#102450');c.fillStyle=g;c.fillRect(-140,430,1360,460);['#5b93dc','#3f74c0','#2b579c','#1b3a74'].forEach((v,i)=>{const p=[];for(let x=-140;x<=1220;x+=20)p.push([x,470+i*-6+(46+i*16)*Math.pow(Math.abs((x-560)/700),2)*4+8*Math.sin(x/90+i*2)]);snip(c,[[...p.map(([x,y])=>[x,y+62-i*18]),[1220,300],[-140,300]]],{color:v,to:mix(v,'#0a1230',.35),lift:9,rim:1})})}}));
 const mkB=(y,s,r,z,cols)=>{const q=bank(-140,1220,x=>y+16*Math.sin(x/150+s)+(fl7(x)-812)*.35,960,{r,seed:s,rows:4,cols,n:4});return add(S.paper(q.shape,{color:cols[1],to:cols[3],z,px:540,py:800,lift:16,thick:4,...SHEET,rough:.5,res:1.1,paint:q.paint}))};
 const c1=mkB(566,21,50,-80,['#fff3bd','#ffd062','#e59a2b','#8a4a14']),c2=mkB(626,34,54,-50,['#ffe89c','#f9b93c','#d0801e','#7c3b10']),c3=mkB(706,47,50,-24,['#ffd873','#eb9f2a','#b56616','#6d320e']);
 const gC=S.glow({x:les[0],y:700,r:520,color:'#ffd267',a:.0,z:-10});add(gC);clipOff(apexP);
 // the lining over the focus, and the thin floor of bone
 add(S.paper(strip(-2,24),{color:'#fff3d8',to:'#dcb87c',z:3,lift:9,thick:3,plies:0,rough:.5,paint:c=>{lines(c,[X.map(x=>[x,fl7(x)+9]),X.map(x=>[x,fl7(x)+16])],{color:'#a87a40',w:1.4,a:.5})}}));
 const mem=add(S.paper(strip(-46,3),{color:'#ef8f94',to:'#a83e52',z:8,lift:16,thick:5,plies:0,rough:.7,res:1.2,paint:c=>{snip(c,strip(-40,-20),{color:'#ffc3ba',to:'#ea8f92',lift:5});snip(c,strip(-22,3),{color:'#dd7480',to:'#a63c50',lift:5});const L=[],D0=[];for(let x=-116;x<1200;x+=6.5){const y=fl7(x),s=(fl7(x+4)-fl7(x-4))/8;L.push([[x,y-36],[x+s*11,y-49-3*Math.sin(x)]]);D0.push([x+s*4,y-30])}lines(c,L,{color:'#ffe4d8',w:2.2,a:.9});c.fillStyle='rgba(122,24,48,.62)';for(const[x,y]of D0){c.beginPath();c.ellipse(x,y,1.9,3.2,0,0,7);c.fill()}for(let i=0;i<12;i++)vessels(c,{from:[-60+i*112,fl7(-60+i*112)-8],dir:i%2?8:172,len:84,w:3.6,depth:3,seed:i+5,color:'#8d1f36',a:.6,lift:1})}}));
 const heat=S.glow({x:les[0],y:les[1],r:230,color:'#ff4a22',a:.75,z:10});add(heat);heat.to(t7+1,{a:.55},.5,'io');
 // the file works to length, twice, and brings the debris out
 const FS=2.1,file=S.group({x:tip[0],y:tip[1]+16,px:0,py:0,rot:180-1.5,z:12});const kf=K.file(S,{x:0,y:0,s:FS,color:'red',len:360,iso:''});file.add(kf);
 clipOn(apexP,G.rect(-140,440,1400,1300));add(file);clipOff(apexP);
 const y0=tip[1]+18,stp=Math.max(.16,(tGP-tFil-.42)/4);file.set(-9,{y:y0+760}).to(tFil-.12,{y:y0},.4,'soft');for(let k=0;k<2;k++)file.to(tFil+.3+k*2*stp,{y:y0+96,rot:178.5+3},stp,'io').to(tFil+.3+(k*2+1)*stp,{y:y0,rot:178.5-2},stp,'io');file.to(tGP-.1,{y:y0+800},.34,'in');file.t0=tFil-.14;file.t1=tGP+.26;S.sfx(tFil,'slide',.5);S.sfx(tFil+.3+stp,'tick',.4);S.sfx(tFil+.3+3*stp,'tick',.4);
 for(let i=0;i<16;i++){const R=rng(i+50),u=tFil+.36+(i%8)*stp*.42+(i>7?.1:0),x0=tip[0]+(R()-.5)*50+8,q=S.paper(G.blob(0,0,7+R()*8,5+R()*6,{seed:i,amp:.25}),{x:x0,y:tip[1]+130+R()*120,px:0,py:0,z:14,color:i%3?'#6b4a34':'#c79a5c',to:'#2f1c18',lift:6,thick:2,plies:0,rough:.4});q.from(u,{a:0,s:.4},.08).to(u+.08,{y:1420+R()*40,x:x0+(R()-.5)*120,rot:(R()-.5)*300},.55,'in');q.t0=u;q.t1=u+.66;add(q)}
 // the filling rises to the end of the root
 const f=ap.parts.fill;f.from(tGP,{wipe:0},Math.max(.45,Math.min(.75,tSur-tGP-.35)),'io');S.sfx(tGP,'slide',.5);
 const seal=S.glow({x:tip[0],y:tip[1]+20,r:150,color:'#ffd27a',a:0,z:16});seal.set(tGP,{a:0}).to(tGP+.55,{a:.9},.18,'out').to(tGP+.8,{a:.15},.7,'io');add(seal);S.sfx(tGP+.58,'pop',.5);
 heat.to(tGP+.7,{a:.18},.8,'io');ap.parts.lesion.to(tGP+.7,{s:.9},.9,'io');
 const b1=coin(1,{x:236,y:1120,z:56});b1.from(tGP+.02,{s:.2,a:0,rot:-90},.4,'back');S.sfx(tGP+.04,'tap',.6);
 // the cloud starts to sink; what is left is what surgery is for
 const tSk=tGP+.75;c1.to(tSk,{y:300},Math.max(.9,tPer-tSk-.2),'io');c2.to(tSk+.12,{y:150},Math.max(.9,tPer-tSk-.2),'io');c3.to(tSk+.2,{y:18},.9,'io').to(tPer,{sy:1.1,y:0},.35,'back');gC.to(tPer,{a:.7},.3,'out').to(tPer+.35,{a:.35},.7,'io');
 // the sinus scope comes to the opening, and waits
 const tube=steel({px:0,py:0});
 const sc7=S.group({x:1500,y:560,px:0,py:0,rot:-14,z:26}),beam=S.dyn((c,t)=>{const x=sc7.get('x',t),y=sc7.get('y',t);c.save();c.translate(x,y);c.rotate(-14*Math.PI/180);const g=c.createLinearGradient(0,0,-640,0);g.addColorStop(0,'rgba(255,250,222,.34)');g.addColorStop(.5,'rgba(255,240,186,.16)');g.addColorStop(1,'rgba(255,236,170,0)');c.fillStyle=g;for(let i=0;i<4;i++){const k=1-i*.2;c.beginPath();c.moveTo(0,-26*k);c.lineTo(-640,40-190*k);c.lineTo(-640,40+190*k);c.lineTo(0,26*k);c.fill()}c.restore()},{z:26});beam.set(-9,{a:0}).to(tPer,{a:1},.16,'out');beam.t0=tPer-.02;clipOn(apexP,[[[-120,440],[1200,440],...X.slice().reverse().map(x=>[x,fl7(x)-44])]]);add(beam);clipOff(apexP);sc7.add(tube);sc7.to(tSur,{x:842,y:690},.55,'soft').to(tPer,{x:786,y:704},.5,'soft');sc7.t0=tSur-.02;S.sfx(tSur,'slide',.6);S.sfx(tPer,'tick',.6);
 const b2=coin(2,{x:938,y:890,z:66});b2.from(tSur+.42,{s:.2,a:0,rot:-90},.4,'back').to(tPer,{s:1.16},.16,'out').to(tPer+.16,{s:1},.3,'back');S.sfx(tSur+.44,'tap',.6);
 // dark bone close in front, left and right
 const fg7=[];for(const d of[-1,1]){const p=G.smooth([[-240,560],[-120,600],[-40,700],[-86,820],[-20,930],[-74,1060],[8,1180],[60,1330],[40,1500],[-240,1500]]).map(q=>q.map(([x,y])=>d<0?[x+44,y+20]:[1080-x-30,y+150]));fg7.push(S.paper(p,{color:'#4a3148',to:'#1c1226',z:84,lift:40,thick:8,plies:0,rough:1,res:.9,paint:c=>{plies(c,p,{n:4,step:19,first:.8,color:'#5a3d55',to:'#7a566c',lift:7,rough:1.4})}}))}
 add(S.glow({x:560,y:650,r:620,color:'#ffcf5a',a:.5,z:49,blend:'soft-light'}),dusk([[590,960,640,1],[520,1240,420,.7],[330,640,460,.95],[800,640,460,.95]],{a:.7,z:50}),S.glow({x:les[0],y:960,r:520,color:'#ffd9a0',a:.42,z:50,blend:'soft-light'}),...fg7,sc7,b1,b2);
}

// ========== PICTURE I: one engraved plate, torn down the middle ==========
const t8=B.b8.t0-.28,tSp=at('b8','split')-.15,tDe=at('b8','dental')-.12,tOt=at('b8','other')-.05,tSu=at('b8','surgery')-.12,t8e=B.b9.t0-.28,tEq=Math.min(tSu+.3,t8e-.3);
S.headline('b8',{sub:'Both small and retrospective',text:'Two studies\nsplit'});
let half8=[];const plate8=stage(t8,t8e+.7);{const add=(...n)=>{plate8.add(...n);return n[0]};
 const tx=(y,k=0)=>lerp(600,484,(y-540)/960)+(k?0:15*Math.sin(y/67)+9*Math.sin(y/25+1)+5*Math.sin(y/9.5+2)+3*Math.sin(y/4.3)),Y=[];for(let y=470;y<=1580;y+=5)Y.push(y);
 const LH=[[[-150,470],...Y.map(y=>[tx(y),y]),[-150,1580]]],RH=[[[1230,470],[1230,1580],...Y.slice().reverse().map(y=>[tx(y),y])]];
 add(S.paper(G.rect(-140,440,1360,1200),{color:'#2a1630',to:'#0b0610',z:-120,...N0,shadow:0,paint:c=>{const g=c.createRadialGradient(560,760,20,560,900,700);g.addColorStop(0,'#5a2236');g.addColorStop(.5,'#2c1430');g.addColorStop(1,'#0b0610');c.fillStyle=g;c.fillRect(-140,440,1360,1200)}}));
 // what is printed on it: a molar on one side, a sinus on the other, and the engraver's lines running out from both until they meet
 const TS8=.9,TO=[296,1078],tooth8=G.tf(G.svg(D.upperMolar),{x:TO[0],y:TO[1],s:TS8}),SB=G.bbox(sinR),SK=1.6,SO=[808,1034],sin8=G.tf(sinR.map(p=>p.map(([x,y])=>[x-SB.x-SB.w/2,y-SB.y-SB.h/2])),{x:SO[0],y:SO[1],s:SK});
 const rings=(s,n,st)=>{const o=[];let q=[soft(dense(inset(s,16)[0],9),8)];for(let i=0;i<n;i++){o.push(q[0]);q=[soft(dense(inset(q,st)[0],10),3)]}return o},RL=rings(tooth8,34,15),RR=rings(sin8,34,15);
 const print=(c,half)=>{c.save();trace(c,half);c.clip();const g=c.createLinearGradient(0,560,1080,1420);g.addColorStop(0,'#fbecc9');g.addColorStop(.5,'#f3dcae');g.addColorStop(1,'#d6bf9d');c.fillStyle=g;c.fillRect(-160,460,1400,1130);
  c.save();trace(c,half);c.clip();const L=half===LH,q=L?RL:RR,ink=L?'#a8442a':'#24498f';lines(c,q.filter((_,i)=>i%2).map(p=>[...p,p[0]]),{color:ink,w:1.5,a:.42,emboss:.5});lines(c,q.filter((_,i)=>!(i%2)).map(p=>[...p,p[0]]),{color:ink,w:2.7,a:.5,emboss:.6});
  // short burin strokes between the lines
  const S1=[],R=rng(L?5:9);q.forEach((p,i)=>{const nn=nrm(p);for(let k=(i*3)%7;k<p.length;k+=7){if(R()<.25)continue;const[x,y]=p[k],[a,b]=nn[k];S1.push([[x+a*3,y+b*3],[x+a*(8+R()*3),y+b*(8+R()*3)]])}});lines(c,S1,{color:ink,w:1.3,a:.4});c.restore();
  const v=c.createRadialGradient(540,960,260,540,960,860);v.addColorStop(0,'rgba(90,40,20,0)');v.addColorStop(1,'rgba(70,30,20,.42)');c.fillStyle=v;c.fillRect(-160,460,1400,1130);c.restore()};
 const whole=S.paper(G.rect(-150,470,1380,1110),{color:'#f6e2b8',to:'#d3b98d',z:0,lift:22,thick:5,plies:0,rough:.35,res:1.1,tex:.4,paint:c=>{print(c,LH);print(c,RH)}});whole.set(-9,{a:1}).to(tSp-.17,{a:0},.01);add(whole);
 const sheet=(half,z)=>{const n=sheet1(half,z);n.set(-9,{a:0}).to(tSp-.17,{a:1},.01);return n},sheet1=(half,z)=>S.paper(half,{color:'#f6e2b8',to:'#d3b98d',z,lift:22,thick:5,plies:0,rough:.35,res:1.1,tex:.4,paint:c=>print(c,half)});
 // the white core of the paper, only seen once it is torn
 const core=(d)=>{const R=rng(d>0?3:4),a=[],b=[];for(const y of Y){a.push([tx(y)+d*(9+13*R()+7*Math.sin(y/33+d)),y]);b.push([tx(y)-d*26,y])}const p=[[...a,...b.reverse()]];const n=S.paper(p,{color:'#fffdf6',to:'#e6dcc8',z:-1,lift:13,thick:2,plies:0,rough:1,res:1.4,paint:c=>{const F=[];for(let i=0;i<260;i++){const y=480+R()*1090,x=tx(y)+d*(R()*20-4);F.push([[x,y],[x+d*(6+R()*12),y+(R()-.5)*16]])}lines(c,F,{color:'#b8a88c',w:1.2,a:.5});lines(c,F.slice(0,120).map(q=>q.map(([x,y])=>[x+2,y+3])),{color:'#ffffff',w:1.4,a:.9})}});n.set(-9,{a:0}).to(tSp-.02,{a:1},.02);return n};
 const gl=S.group({px:540,py:1580}),gr=S.group({px:540,py:1580});half8=[gl,gr];
 // left half: the tooth, its canals filled
 const mol8=K.tooth(S,{kind:'upperMolar',x:TO[0],y:TO[1],s:TS8,z:10,pulp:'pdl'}),fil8=G.tf(G.svg(D.upperMolarPulp),{x:TO[0],y:TO[1],s:TS8}),gp8=S.paper(fil8,{color:'#ffb057',to:'#d2541f',z:11,lift:3,thick:1,plies:0,rough:.3,res:1.4,paint:c=>{const yc=TO[1]+34*TS8;c.fillStyle='#f28a35';c.fillRect(TO[0]-200,TO[1]-340,400,520);plies(c,fil8,{n:1,step:6,color:'#ffb469',to:'#f07a2c',lift:2.5});c.save();trace(c,fil8);c.clip('evenodd');snip(c,[[[TO[0]-160,yc+6],[TO[0]-60,yc-6],[TO[0]+20,yc+5],[TO[0]+160,yc-4],[TO[0]+160,yc+190],[TO[0]-160,yc+190]]],{color:'#fdf7e8',to:'#d9ceb8',lift:6,rim:1.2});for(let i=0;i<5;i++)lines(c,[[[TO[0]-110,yc+22+i*13],[TO[0]+110,yc+18+i*13]]],{color:'#b9a886',w:1.4,a:.5,emboss:.5});c.restore()}});
 const leG=S.glow({x:TO[0]-116*TS8,y:TO[1]-332*TS8,r:92,color:'#ff5a2a',a:.85,z:12});
 gl.add(core(1),sheet(LH,0),S.glow({x:TO[0],y:TO[1],r:380,color:'#fff0c4',a:.6,z:2}),mol8,gp8,leG);
 const yr=(txt,x,y,ink,to)=>decal(x-190,y-90,380,180,c=>{carve(c,txt,x,y,122,{depth:8,color:ink,to,lip:'#fff8e0'})},{z:3,res:1.5});gl.add(yr('2021',292,694,'#7a2412','#c0512c'));
 // right half: the sinus as a window in the plate, scope at the door
 const cav8=inset(sin8,3),b8=bank(SO[0]-250,SO[0]+250,x=>SO[1]+40+9*Math.sin(x/40),SO[1]+260,{r:36,seed:17,rows:5,cols:['#ffe9a4','#f9bc42','#d0801e','#7c3b10'],n:4});
 gr.add(core(-1),sheet(RH,0),S.paper(G.add(inset(sin8,30),sin8),{color:'#fff3d6',to:'#d9b67c',z:3,lift:13,thick:4,plies:0,rough:.6,res:1.2,paint:c=>{M.trabecle(c,G.add(inset(sin8,24),inset(sin8,11)),{seed:4,pitch:15,open:.8,strut:.3});snip(c,G.add(inset(sin8,11),sin8),{color:'#f3a3a3',to:'#b85262',lift:5});snip(c,G.add(inset(sin8,5),sin8),{color:'#ffc8be',to:'#d97c86',lift:3})}}));
 clipOn(gr,cav8);const bx8=G.rect(SO[0]-280,SO[1]-270,560,540);gr.add(S.paper(bx8,{color:'#0c1838',z:-40,...N0,shadow:0,paint:c=>{const g=c.createRadialGradient(SO[0]-20,SO[1]-40,10,SO[0],SO[1],270);g.addColorStop(0,'#d3e8ff');g.addColorStop(.4,'#6ea3e2');g.addColorStop(1,'#2b579c');c.fillStyle=g;c.fillRect(SO[0]-280,SO[1]-270,560,540);['#3b70bd','#2b579c','#1d4183','#132a58'].forEach((v,i)=>{const h=inset(sin8,-(64-i*17)).map(p=>soft(p,30-i*8));snip(c,G.add(bx8,h),{color:v,to:mix(v,'#060a1e',.4),lift:11,rim:1.1})})}}));
 const cl8=S.paper(b8.shape,{color:'#f9bc42',to:'#7c3b10',z:-16,lift:14,thick:3,...SHEET,rough:.5,res:1.3,paint:b8.paint}),bm8=S.dyn(c=>{c.save();c.translate(876,1016);c.rotate(-11*Math.PI/180);const g=c.createLinearGradient(0,0,-430,0);g.addColorStop(0,'rgba(255,250,222,.36)');g.addColorStop(.5,'rgba(255,240,186,.2)');g.addColorStop(1,'rgba(255,236,170,0)');c.fillStyle=g;for(let i=0;i<4;i++){const k=1-i*.2;c.beginPath();c.moveTo(0,-24*k);c.lineTo(-440,20-170*k);c.lineTo(-440,20+170*k);c.lineTo(0,24*k);c.fill()}c.restore()});bm8.set(-9,{a:0}).to(tSu,{a:1},.16,'out');gr.add(cl8,bm8);clipOff(gr);
 cl8.to(tSu+.1,{y:70},.7,'io');gr.add(yr('2024',822,694,'#14306b','#3f74c0'));
 const sc8=steel({x:1330,y:930,px:0,py:0,rot:-11,z:30,s:.86});sc8.to(tOt,{x:876,y:1016},.5,'soft');sc8.t0=tOt-.02;gr.add(sc8);
 // two gloved hands hold the plate and pull
 const th=G.smooth([[10,-2],[2,-36],[-32,-60],[-88,-70],[-150,-86],[-280,-120],[-280,120],[-150,80],[-92,66],[-36,54],[2,32]]),thumb=(x,y,rot,m,a,b,d)=>S.paper(m>0?th:th.map(p=>p.map(([u,v])=>[-u,v]).reverse()),{x,y,px:0,py:0,rot,z:58,color:a,to:b,lift:34,thick:7,plies:0,rough:.4,res:1.3,tex:.5,paint:c=>{c.save();c.scale(m,1);plies(c,th,{n:3,step:12,first:.8,color:mix(a,'#ffffff',.12),to:mix(b,a,.6),lift:5,rough:.9});const nl=G.smooth([[-4,-4],[-12,-24],[-34,-32],[-58,-28],[-66,-4],[-56,18],[-32,22],[-12,16]]);snip(c,nl,{color:mix(a,'#ffffff',.34),to:mix(a,'#ffffff',.04),lift:3,rim:1.2});lines(c,[line([[-104,-52],[-112,-20],[-108,14],[-98,46]]),line([[-122,-56],[-132,-18],[-128,20],[-116,54]]),line([[-90,-50],[-96,-24],[-93,4]]),line([[-190,-70],[-210,0],[-196,70]])],{color:d,w:3.4,a:.5,emboss:.7,taper:.6});c.restore();}});
 const tL8=thumb(112,1236,-14,1,'#c96a62','#6a2638','#4a1626'),tR8=thumb(990,1236,14,-1,'#4f7fc4','#1c2f66','#101c42');tL8.set(-9,{s:1.3});tR8.set(-9,{s:1.3});gl.add(tL8);gr.add(tR8);
 // shade for the half that is not being spoken of
 const veil=(half,g)=>{const n=S.dyn(c=>{c.globalCompositeOperation='multiply';const q=c.createLinearGradient(0,600,0,1420);q.addColorStop(0,'#4a4470');q.addColorStop(1,'#2e2850');c.fillStyle=q;trace(c,inset2(half));c.fill();c.globalCompositeOperation='source-over'},{z:31});n.set(-9,{a:0});g.add(n);return n},inset2=h=>h.map(p=>p.map(([x,y])=>[x,y]));
 const vL=veil(LH,gl),vR=veil(RH,gr);vL.to(tDe,{a:0},.01).to(tOt,{a:.52},.3,'io').to(tEq,{a:0},.3,'io');vR.to(tDe,{a:.52},.3,'io').to(tOt,{a:0},.3,'io');
 leG.to(tDe+.35,{a:0},.6,'io');add(gl,gr);
 // the plate lands, is gripped, and rips from the top
 plate8.from(t8,{y:1000,rot:-3},.46,'soft');S.sfx(t8,'slide',.8);
 for(const[g,d]of[[gl,-1],[gr,1]]){g.to(tSp-.16,{rot:d*-.35,x:-d*2},.14,'io').to(tSp-.01,{rot:d*4.3,x:d*13},.32,'out').to(tSp+.34,{rot:d*3.3,x:d*11},.5,'io');g.to(tSp+.9,{rot:d*3.7},Math.max(.6,t8e-tSp-1),'io')}S.sfx(tSp-.02,'tear',1);
 S.cam.set(t8+.44,{x:0,y:0,s:1.02}).to(t8+.45,{s:1.0},1,'io').to(tSp,{s:1.03},.2,'out').to(tSp+.2,{s:1.0},.6,'io').to(tDe,{x:-14,s:1.03},.7,'io').to(tOt,{x:14,s:1.03},.7,'io').to(tEq,{x:0,s:1.0},.6,'io');
 // the treatment on each side
 gp8.from(tDe,{wipe:0},.6,'io').set(-9,{});mol8.to?.(tDe,{s:TS8*1.05},.18,'out').to(tDe+.18,{s:TS8},.4,'back');gp8.to(tDe,{s:1.05},.18,'out').to(tDe+.18,{s:1},.4,'back');S.sfx(tDe,'pop',.6);S.sfx(tOt,'slide',.5);S.sfx(tSu,'tick',.6);
 add(dusk([[300,1000,560,1],[800,1000,560,1]],{a:.5,z:52,color:'#3a2140'}));
}

// ========== PICTURE J: the coin nobody tossed, then two jars with both kinds of tooth in each ==========
const tLev=at('b9','Neither')-.15,tRan=at('b9','randomized')-.1,tBo=at('b9','both')-.12,tLu=at('b9','lumped')-.05,tRC=at('b9','root')-.05,tEx9=at('b9','extraction')+.02,t9e=B.b10.t0-.12;
const toss=stage(tLev-.05,tBo+.5);{const add=(...n)=>{toss.add(...n);return n[0]},CX9=540,CY9=996,R9=308;
 // the two halves are drawn aside like curtains
 half8[0].to(tLev,{x:-800,rot:-9},.46,'in');half8[1].to(tLev,{x:800,rot:9},.46,'in');S.sfx(tLev,'whoosh',.7);plate8.t1=tLev+.5;
 S.cam.to(tLev+.42,{x:0,y:0,s:1.0},.01).to(tLev+.45,{s:1.05},tBo-tLev-.3,'io');
 // behind the coin: the engraver's rosette, line over line
 add(S.paper(G.rect(-140,440,1360,1200),{color:'#2a1630',to:'#0b0610',z:-160,...N0,shadow:0,res:1.1,paint:c=>{const g=c.createRadialGradient(CX9,CY9,40,CX9,CY9,780);g.addColorStop(0,'#a8453f');g.addColorStop(.42,'#6a2440');g.addColorStop(1,'#1b0a22');c.fillStyle=g;c.fillRect(-140,440,1360,1200);
  for(const[r0,A,n,m,v,w,a]of[[640,190,12,18,'#ffcf7a',1.6,.42],[500,120,18,16,'#ff9d72',1.5,.5],[800,150,20,16,'#e58aa0',1.5,.36],[410,56,24,14,'#ffe0a0',1.5,.55]]){const L=[];for(let k=0;k<m;k++){const p=[];for(let i=0;i<=360;i++){const q=i/360*6.2832,r=r0+A*.5*Math.sin(n*q+k/m*6.2832)*(.6+.4*Math.cos(k/m*6.2832));p.push([CX9+Math.cos(q)*r,CY9+Math.sin(q)*r])}L.push(p)}lines(c,L,{color:v,w,a,emboss:.5})}
  const h=c.createRadialGradient(CX9,CY9+20,300,CX9,CY9,430);h.addColorStop(0,'rgba(20,4,16,.75)');h.addColorStop(1,'rgba(20,4,16,0)');c.fillStyle=h;c.fillRect(-140,440,1360,1200)}}));
 // the coin: a molar on one face, a sinus on the other
 const face9=(k)=>S.paper(circ(R9),{px:0,py:0,x:CX9,y:CY9,z:0,color:'#e9b850',to:'#7d5216',lift:46,thick:26,plies:0,rough:.12,res:1.3,tex:.16,paint:c=>{sheen(c,R9+8,-2.4);
  const mill=[];for(let i=0;i<180;i++){const a=i/180*6.2832;mill.push([[Math.cos(a)*(R9-1),Math.sin(a)*(R9-1)],[Math.cos(a)*(R9-17),Math.sin(a)*(R9-17)]])}lines(c,mill,{color:'#5e3a0a',w:4,a:.55,emboss:1});
  c.save();trace(c,circ(R9-20));c.clip();sheen(c,R9,-1.9);c.restore();snip(c,G.add(circ(R9-19),circ(R9-31)),{color:'#fff3bd',to:'#a8701c',lift:6,rim:1.6});
  for(let i=0;i<80;i++){const a=i/80*6.2832;snip(c,G.ellipse(Math.cos(a)*(R9-46),Math.sin(a)*(R9-46),6.6),{color:'#fffbe0',to:'#9a6416',lift:3,rim:1,round:1})}
  hole(c,circ(R9-62),{color:'#c8932f',to:'#7f5211',depth:11,rough:.1,lip:'rgba(255,248,214,.9)',paint:d=>{d.save();d.globalAlpha=.85;sheen(d,R9,-2.2,.8);d.restore()}});
  const rays=[];for(let i=0;i<120;i++){const a=i/120*6.2832,q=i%2?.62:.44;rays.push([[Math.cos(a)*(R9-72),Math.sin(a)*(R9-72)],[Math.cos(a)*(R9-72)*(1-q),Math.sin(a)*(R9-72)*(1-q)]])}lines(c,rays,{color:'#5e3a0a',w:2.6,a:.42,emboss:1,taper:.8});
  const A1='#fffbe2',A2='#c08a2c',B1='#fff0b0',B2='#a87220';
  if(!k){const o=G.tf(G.svg(D.upperMolar),{x:0,y:8,s:.76}),de=G.tf(G.svg(D.upperMolarDentin),{x:0,y:8,s:.76}),pu=G.tf(G.svg(D.upperMolarPulp),{x:0,y:8,s:.76});c.save();c.globalAlpha=.5;snip(c,inset(o,12),{color:'#5e3a0a',to:'#4a2d08',lift:10,rim:0});c.restore();snip(c,o,{color:A1,to:A2,lift:18,rim:2.2});snip(c,inset(o,-8),{color:B1,to:B2,lift:4,rim:1.4});snip(c,inset(o,-15),{color:'#ffe594',to:'#c8932f',lift:4,rim:1.3});snip(c,de,{color:A1,to:'#d09a38',lift:6,rim:1.6});plies(c,de,{n:2,step:8,color:'#f6d27a',to:'#fff3c0',lift:4});hole(c,pu,{color:'#7f5211',to:'#4a2d08',depth:9,rough:.1,lip:'#fff6cc'})}
  else{const b=G.bbox(sinR),o=G.tf(sinR.map(p=>p.map(([x,y])=>[x-b.x-b.w/2,y-b.y-b.h/2])),{x:0,y:4,s:1.46});c.save();c.globalAlpha=.5;snip(c,inset(o,30),{color:'#5e3a0a',to:'#4a2d08',lift:10,rim:0});c.restore();snip(c,inset(o,20),{color:A1,to:A2,lift:18,rim:2.2});snip(c,inset(o,10),{color:B1,to:B2,lift:5,rim:1.5});hole(c,o,{color:'#9a6416',to:'#5e3a0a',depth:16,rough:.1,lip:'#fff6cc',paint:d=>{const q=bank(-230,230,x=>10+10*Math.sin(x/36),260,{r:40,seed:5,rows:5,cols:['#fff6cc','#efc45f','#b27a22','#5e3a0a'],edge:'#fffbe2',n:4});trace(d,q.shape);d.save();d.clip();q.paint(d);d.restore()}})}}});
 const f0=face9(0),f1=face9(1),cn=S.group({px:CX9,py:CY9});cn.add(f0,f1);add(S.glow({x:CX9,y:CY9,r:560,color:'#ff9f5a',a:.4,z:-40}),cn);
 // it spins, showing one face and then the other
 const HF=(tRan-tLev-.34)/5,u0=tLev+.3;f0.set(-9,{sx:0});f1.set(-9,{sx:0});f1.set(-9,{a:0});f0.to(u0,{sx:1},HF,'out').to(u0+HF,{sx:0},HF*.9,'in');f1.to(u0+HF*1.9,{a:1},.01).to(u0+HF*1.92,{sx:1},HF*.9,'out').to(u0+HF*2.9,{sx:0},HF*.9,'in').to(u0+HF*3.8,{a:0},.01);f0.to(u0+HF*3.82,{sx:1},HF*1.1,'out');f0.t1=1e9;const H2=Math.max(.2,(tBo+.2-tRan-.3)/4);f0.to(tRan+.3,{sx:0},H2,'in');f1.to(tRan+.3+H2,{a:1},.01).to(tRan+.3+H2+.01,{sx:1},H2,'out').to(tRan+.3+2*H2+.02,{sx:0},H2,'in');f0.to(tRan+.3+3*H2+.03,{sx:1},H2,'out');
 cn.from(tLev+.1,{y:520,s:.8},.62,'out');cn.to(tRan+.02,{rot:-7,s:.975},.1,'out').to(tRan+.12,{rot:3,s:1},.5,'back');for(let i=0;i<3;i++)S.sfx(u0+HF*(i*1.9),'tick',.35);
 // struck out: it was never tossed
 const RB=370,WB=52,barS=[[[-RB+8,-29],[RB-8,-29],[RB-8,29],[-RB+8,29]]],no9=S.group({x:CX9,y:CY9,px:0,py:0,z:46}),red=(sh,rot,lift)=>S.paper(sh,{px:0,py:0,rot,color:'#ff7f5e',to:'#b3202a',lift,thick:9,plies:0,rough:.35,res:1.2,paint:c=>{const o=inset(sh,-9);snip(c,o,{color:'#ff9470',to:'#d23a33',lift:5,rim:1.4});}});
 no9.add(red(barS,-38,30),red(G.add(circ(RB),circ(RB-WB)),0,34));no9.from(tRan,{s:1.7,a:0,rot:-16},.17,'in');no9.to(tRan+.17,{s:.965},.08,'out').to(tRan+.25,{s:1},.3,'back');add(no9);S.sfx(tRan+.14,'thud',.9);
 
}
// two specimen jars, one for each study; a flat with a shelf comes down over the coin
const jars=stage(tBo-.02,t9e+.5);{const add=(...n)=>{jars.add(...n);return n[0]},SY=1322,JX=[284,796];
 jars.from(tBo,{y:-1000},.46,'soft');jars.to(tBo+.46,{y:-10},.09,'out').to(tBo+.55,{y:0},.22,'in');S.sfx(tBo,'slide',.7);S.sfx(tBo+.44,'thud',.6);
 S.cam.to(tBo+.3,{x:0,y:0,s:1.02},.4,'io').to(tRC-.2,{x:0,y:-6,s:1.05},Math.max(1,tEx9-tRC),'io');
 const arch=(x,g=0)=>G.svg(`M${x-226-g} 1330 L${x-226-g} ${800-g*.3} C${x-222-g} ${640-g} ${x-110} ${592-g} ${x} ${588-g} C${x+110} ${592-g} ${x+222+g} ${640-g} ${x+226+g} ${800-g*.3} L${x+226+g} 1330Z`);
 add(S.paper(G.rect(-140,430,1360,1200),{color:'#1f4a55',to:'#0b1f2c',z:-90,...N0,shadow:0,res:1.1,paint:c=>{const g=c.createRadialGradient(540,900,40,540,960,800);g.addColorStop(0,'#2f6f78');g.addColorStop(.5,'#1d4a57');g.addColorStop(1,'#0a1a27');c.fillStyle=g;c.fillRect(-140,430,1360,1200);
  const L=[];for(let x=-130;x<1220;x+=14){const p=[];for(let y=430;y<=1340;y+=30)p.push([x+5*Math.sin(y/130+x/60),y]);L.push(p)}lines(c,L,{color:'#071521',w:1.6,a:.4,emboss:.4});
  for(const x of JX){snip(c,G.add(arch(x,26),arch(x,10)),{color:'#e8c27a',to:'#8a5a22',lift:12,rim:1.5});snip(c,arch(x,10),{color:'#123440',to:'#071721',lift:0,rim:0});[['#1a4b58',0],['#23606b',-22],['#2f7a80',-46],['#4a9a98',-74]].forEach(([v,d],i)=>hole(c,i?inset(arch(x),d).map(p=>soft(p,i*10)):arch(x),{color:v,to:mix(v,'#06121c',.55),depth:11,rough:.3}));const h=c.createRadialGradient(x-30,900,10,x,960,330);h.addColorStop(0,'rgba(255,244,200,.62)');h.addColorStop(1,'rgba(255,230,160,0)');c.fillStyle=h;c.save();trace(c,arch(x));c.clip();c.fillRect(x-300,560,600,800);c.restore()}}}));
 // shelf
 const shf=[[[-160,SY-14],[1240,SY-14],[1240,SY+150],[-160,SY+150]]];add(S.paper(shf,{color:'#9a6233',to:'#4c2a17',z:-10,lift:26,thick:8,plies:0,rough:.5,paint:c=>{const g=c.createLinearGradient(0,SY-14,0,SY+90);g.addColorStop(0,'#d29a5a');g.addColorStop(.22,'#a86c38');g.addColorStop(1,'#4c2a17');c.fillStyle=g;c.fillRect(-170,SY-20,1420,180);const L=[],R=rng(6);for(let i=0;i<34;i++){const y=SY-8+i*4.6,p=[];for(let x=-160;x<=1240;x+=40)p.push([x,y+3*Math.sin(x/170+i*.7)+2*Math.sin(x/61+i)]);L.push(p)}lines(c,L,{color:'#3a1d0c',w:1.5,a:.4,emboss:.4})}}));
 const body=G.svg('M-150 -604 C-150 -574 -212 -560 -212 -500 L-212 -46 C-212 -12 -196 0 -166 0 L166 0 C196 0 212 -12 212 -46 L212 -500 C212 -560 150 -574 150 -604Z'),inn9=inset(body,-9),hits=[tRC+.3,tEx9-.3],LV=-476;
 // a tooth with filled canals, and one that has been pulled
 const pt=(s,k)=>G.tf(G.svg(D['upperMolar'+k]),{x:0,y:0,s}),TK=.6,rct=()=>{const g=S.group({px:0,py:0}),q=pt(TK,'Pulp');g.add(K.tooth(S,{kind:'upperMolar',x:0,y:0,s:TK,pulp:'pdl'}),S.paper(q,{px:0,py:0,color:'#ffb057',to:'#d2541f',z:1,lift:2,thick:1,plies:0,rough:.2,res:1.7,paint:c=>{const yc=34*TK;c.fillStyle='#f28a35';c.fillRect(-130,-230,260,340);plies(c,q,{n:1,step:4,color:'#ffb469',to:'#f07a2c',lift:2});c.save();trace(c,q);c.clip('evenodd');snip(c,[[[-110,yc+4],[-40,yc-4],[14,yc+3],[110,yc-3],[110,yc+130],[-110,yc+130]]],{color:'#fdf7e8',to:'#d9ceb8',lift:4,rim:1.1});c.restore()}}));return g};
 const pulled=()=>{const g=S.group({px:0,py:0}),q=pt(TK,'');g.add(K.tooth(S,{kind:'upperMolar',cut:false,x:0,y:0,s:TK}),decal(-150,-215,300,420,c=>{c.save();trace(c,q);c.clip('evenodd');const L=[];for(let i=0;i<26;i++)L.push(line([[-116*TK+i*9.2*TK*.9,-300*TK],[-100*TK+i*8.4*TK,-120*TK],[-70*TK+i*5.8*TK,30*TK]]));lines(c,L,{color:'#8a5a2c',w:1.2,a:.3,emboss:.4});const R=rng(3);for(const rx of[-116,-8,114]){const g=c.createRadialGradient(rx*TK,-322*TK,2,rx*TK,-322*TK,64);g.addColorStop(0,'rgba(196,70,72,.62)');g.addColorStop(1,'rgba(196,70,72,0)');c.fillStyle=g;c.fillRect(rx*TK-70,-322*TK-20,140,120)}
  // shreds of ligament still on the roots
  for(const[n,v,w]of[[110,'#a8393f',2.4],[90,'#ee9a8c',1.8]]){const F=[];for(let i=0;i<n;i++){const rx=[-116,-8,114][i%3]*TK,u=R(),x=rx*(1-u*.4)+(R()-.5)*46,y=(-324+u*270)*TK,d=(R()-.5)*8;F.push([[x,y],[x+d*.5,y+7],[x+d*1.4,y+13+R()*6]])}lines(c,F,{color:v,w,a:.62,taper:.6})}
const h=c.createLinearGradient(0,60*TK,0,90*TK);h.addColorStop(0,'rgba(190,40,50,.0)');h.addColorStop(.5,'rgba(190,40,50,.5)');h.addColorStop(1,'rgba(190,40,50,0)');c.fillStyle=h;c.fillRect(-150,58*TK,300,34*TK);c.restore()},{z:1,res:1.7}));return g};
 JX.forEach((x,j)=>{const J=S.group({x,y:SY,px:0,py:0});
  J.add(S.paper(body,{px:0,py:0,color:'#8fc7cf',to:'#2c5a6c',a:.5,z:0,lift:24,thick:4,plies:0,rough:.2,paint:c=>{const g=c.createLinearGradient(-212,0,212,0);g.addColorStop(0,'#0f2f3c');g.addColorStop(.2,'#6fb2ba');g.addColorStop(.6,'#3a7a88');g.addColorStop(1,'#0c2632');c.fillStyle=g;c.fillRect(-230,-620,460,640)}}));
  // the fluid, with a surface that answers every splash
  const sur=(t,x)=>{let y=LV+2*Math.sin(x/38+t*2.4+j);for(const h of hits){const u=t-h;if(u>0)y+=26*Math.exp(-u*2.1)*Math.sin(x/34*(1+.2*j)-u*11)*Math.min(1,u*8)}return y};
  J.add(S.dyn((c,t)=>{const p=[];for(let q=-203;q<=203;q+=7)p.push([q,sur(t,q)]);c.save();trace(c,inn9);c.clip();const g=c.createLinearGradient(0,LV,0,0);g.addColorStop(0,'rgba(196,240,236,.62)');g.addColorStop(.5,'rgba(120,200,204,.5)');g.addColorStop(1,'rgba(24,84,104,.78)');c.fillStyle=g;c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.lineTo(210,10);c.lineTo(-210,10);c.fill();c.lineWidth=5;c.strokeStyle='rgba(240,255,252,.9)';c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke();c.restore()}));
  clipOn(J,G.svg('M-203 -1400 L203 -1400 L203 -20 L-203 -20Z'));
  const a1=rct(),b1=pulled(),sgn=j?-1:1,X1=-86*sgn,X2=80*sgn;
  a1.set(-9,{x:X1,y:-1150,rot:-24*sgn}).to(tRC-.12,{y:LV+30},.42,'in').to(tRC+.3,{y:-256,rot:-7*sgn},.5,'out').to(tRC+.8,{y:-284,rot:-12*sgn},.7,'io').to(tRC+1.5,{y:-277,rot:-10.5*sgn},.9,'io');a1.t0=tRC-.14;
  const fj=[jaw(-1,0),jaw(1,6)].map(n=>{const g=S.group({px:0,py:0});g.add(n);return g}),yG=-486,dn=n=>{n.set(-9,{x:X2,y:-1250,rot:180}).to(tEx9-.62,{y:yG},.55,'soft');n.t0=tEx9-.64;return n};
  fj.forEach((g,i)=>{dn(g).set(-9,{s:.86});g.to(tEx9,{rot:180+(i?7:-7)},.1,'out').to(tEx9+.14,{y:-1300},.42,'in');g.t1=tEx9+.6});
  dn(b1).to(tEx9+.03,{y:-262,rot:180-18*sgn},.5,'io').to(tEx9+.53,{y:-286,rot:180-11*sgn},.6,'io');J.add(a1,fj[0],b1,fj[1]);
  // bubbles
  for(const[hi,h]of hits.entries())for(let i=0;i<8;i++){const R=rng(i*3+j*31+hi*7),q=S.paper(G.ellipse(0,0,4+R()*8),{x:(hi?92:-84)*sgn+(R()-.5)*150,y:-120-R()*150,px:0,py:0,color:'#f4ffff',to:'#9fd8dc',a:.85,lift:2,thick:1,plies:0,rough:.1});const u=h+.1+R()*.7;q.from(u,{a:0,s:.3},.12,'out').to(u+.12,{y:LV+14,x:'+=10'},.6+R()*.5,'in').to(u+.7,{a:0},.12);q.t0=u;q.t1=u+1.3;J.add(q)}
  clipOff(J);
  // drops thrown up by the splash
  for(const[hi,h]of hits.entries())for(let i=0;i<7;i++){const a=(-150+i*20)*Math.PI/180,q=S.paper(G.svg('M0 -11 C4 -4 7 0 7 5 C7 10 4 12 0 12 C-4 12 -7 10 -7 5 C-7 0 -4 -4 0 -11Z'),{x:(hi?80:-80)*sgn,y:LV,px:0,py:0,color:'#eaffff',to:'#8ccdd4',lift:4,thick:1,plies:0,rough:.1});const dx=Math.cos(a)*120,dy=Math.sin(a)*130;q.to(h,{x:'+='+dx,y:LV+dy},.26,'out').to(h+.26,{y:LV+20,x:'+='+dx*.5},.3,'in');q.t0=h;q.t1=h+.54;J.add(q)}
  // front of the glass
  J.add(decal(-222,-660,444,670,c=>{c.save();trace(c,body);c.clip();for(const[a,w,o]of[[-196,30,.5],[-158,9,.42],[150,14,.28],[182,8,.5]]){const g=c.createLinearGradient(a,0,a+w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.4,`rgba(255,255,255,${o})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(a,-540,w,500)}const b=c.createLinearGradient(0,-54,0,0);b.addColorStop(0,'rgba(220,250,250,0)');b.addColorStop(.5,'rgba(220,250,250,.5)');b.addColorStop(1,'rgba(10,40,52,.6)');c.fillStyle=b;c.fillRect(-212,-54,424,54);c.restore();lines(c,[[...body[0],body[0][0]]],{color:'#e8fbfb',w:4,a:.85});snip(c,G.rrect(-172,-650,344,50,22),{color:'#e9fbfb',to:'#5f9fae',lift:9,rim:1.6,a:.92});snip(c,G.rrect(-160,-641,320,13,6),{color:'#ffffff',to:'#cfeef0',lift:0,rim:.4,a:.7})},{res:1.3}));
  // its label
  J.add(S.paper(G.rrect(-142,-134,284,112,12),{px:0,py:-78,z:4,rot:j?1.2:-1.4,color:'#fbf1da',to:'#dcc79c',lift:14,thick:4,plies:0,rough:.7,res:1.6,paint:c=>{lines(c,[G.rrect(-132,-124,264,92,7)[0]].map(p=>[...p,p[0]]),{color:'#8a5a22',w:2.2,a:.7});carve(c,j?'2024':'2021',0,-80,98,{depth:6,color:j?'#14306b':'#7a2412',to:j?'#3f74c0':'#c0512c',lip:'#fffdf2'})}}));
  J.to(tBo+.46,{rot:j?1.6:-1.6},.08,'out').to(tBo+.54,{rot:0},.4,'back');for(const h of hits)J.to(h,{y:SY+4},.06,'out').to(h+.06,{y:SY},.25,'back');add(J);});
 for(const h of hits)S.sfx(h,'drop',.8);S.sfx(tRC-.1,'whoosh',.4);S.sfx(tEx9-.6,'slide',.4);S.sfx(tEx9,'tick',.6);
 add(S.glow({x:540,y:900,r:620,color:'#ffdf9a',a:.4,z:50,blend:'soft-light'}),dusk([[284,1000,400,1],[796,1000,400,1]],{a:.62,z:51,color:'#22304f'}));
}
// the same two curtains frame the coin and the jars
{const g=stage(tLev-.05,t9e+.5);g.add(fold(-1,30,70,'#5a2440','#210c22',14),fold(1,30,70,'#5a2440','#210c22',19))}

// ========== PICTURE K: the face again, and what to do with it ==========
const t10=B.b10.t0-.12,tClo=at('b10','cloudy')-.05,tTe=at('b10','teeth')-.05,tENT=at('b10','ENT')-.3,tCon=at('b10','confirm')-.15,tCl=at('b10','clears')-.1;
{face.to(t10-.02,{a:1},.01);
 // the flat with the jars is flown out, and the face is behind it
 jars.to(t10,{y:-1050},.5,'in');S.sfx(t10,'whoosh',.6);
 S.cam.to(t10,{x:36,y:16,s:1.06},.02).to(t10+.05,{x:70,y:16,s:1.12},Math.max(1.2,tTe-t10-.2),'io').to(tTe-.1,{x:96,y:44,s:1.17},1,'io').to(tENT+.5,{x:40,y:14,s:1.07},Math.max(.7,Math.min(1.3,tCl+.6-tENT-.5)),'io');
 // 'cloudy': the packed side glows
 lampA.to(tClo,{a:.95},.25,'out').to(tClo+.25,{a:.6},.7,'io');banks.forEach((b,i)=>b.to(tClo+i*.03,{sy:1.05},.2,'out').to(tClo+.2+i*.03,{sy:1},.45,'back'));S.sfx(tClo,'drop',.4);
 // 1: cold on the tooth below it
 const TT=[FTX-2,FTY+76],pK=pliers(60);pK.set(-9,{x:1240,y:1500,s:.62}).to(tTe-.42,{x:TT[0]+16,y:TT[1]+16},.42,'soft').to(tTe,{x:TT[0],y:TT[1]},.12,'in');pK.t0=tTe-.44;
 const fr=S.glow({x:TT[0],y:TT[1],r:130,color:'#a8d8ff',a:.0,z:40});fr.set(tTe,{a:0}).to(tTe+.1,{a:.8},.12,'out').to(tTe+.22,{a:.35},.6,'io');tR.to(tTe+.1,{s:FTS*1.07},.12,'out').to(tTe+.22,{s:FTS},.4,'back');S.sfx(tTe+.1,'tap',.7);
 const k1=coin(1,{x:1000,y:1226,z:70});k1.from(tTe+.16,{s:.2,a:0,rot:-90},.4,'back');S.sfx(tTe+.18,'tap',.5);
 // 2: the scope at the drain
 const sK=steel({x:642,y:890,px:0,py:0,rot:128,z:62,s:.72});sK.set(-9,{x:330,y:1290}).to(tENT,{x:646,y:886},.5,'soft');sK.t0=tENT-.02;S.sfx(tENT,'slide',.5);
 const lt=S.glow({x:656,y:872,r:120,color:'#fff0c0',a:0,z:63});lt.to(tENT+.46,{a:.9},.14,'out').to(tENT+.6,{a:.55},.5,'io');
 const k2=coin(2,{x:352,y:1118,z:70});k2.from(tENT+.34,{s:.2,a:0,rot:-90},.4,'back');S.sfx(tENT+.36,'tap',.5);
 // 3: look again, and it is clear
 const k3=coin(3,{x:972,y:748,z:70});k3.from(tCon,{s:.2,a:0,rot:-90},.4,'back');S.sfx(tCon+.02,'tap',.5);
 const rg=S.paper([[...inset(sinR,30)[0]],[...inset(sinR,19)[0]]],{x:0,y:0,px:826,py:925,z:46,color:'#ffe79c',to:'#c8862a',lift:12,thick:3,plies:0,rough:.4});rg.from(tCon+.1,{s:1.35,a:0},.36,'out').to(tCl+.6,{s:1.05},.16,'out').to(tCl+.76,{s:1},.35,'back');
 level(tCl,5,.8,'io');blueR.forEach(n=>n.to(tCl+.1,{a:1},.7,'io'));lampA.to(tCl+.1,{a:0},.6,'io');les.to(tCl,{s:.3,a:0},.8,'io');glR.to(tCl,{a:0},.6,'io');S.sfx(tCl,'whoosh',.5);S.sfx(tCl+.65,'pop',.6);
 const lb=S.glow({x:816,y:900,r:300,color:'#bfe0ff',a:0,z:44,blend:'soft-light'});lb.to(tCl+.3,{a:.8},.5,'io');
 fa(fr,lb,rg);face.kids.splice(face.kids.indexOf(rg),1);face.kids.splice(face.kids.indexOf(les),0,rg);fa(pK,sK,lt,k1,k2,k3)}
};
