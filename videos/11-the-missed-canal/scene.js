// 11 The missed canal. A film-noir case in cut paper: scene of the crime, line-up, the crowd behind the wall, darkroom, stakeout, scales, microscope.
// Colour code: orange canal = filled, black canal = missed, red = lesion. In the line-up the height above the floor IS the odds ratio, from zero.
const M=require('../kit2/material.js');
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font,createCanvas,noise1,hex,rgb,lit})=>{
const {cut,hole,line,dot,txt,foil,free,strips,metal}=lit,mc=M.cut,mh=M.hole,ml=M.lines,TAU=Math.PI*2;
S.world('house');S.opts.frame=false;S.opts.backdrop=[0,0,2];S.opts.glowAt=[470,980];
S.script.cover_headline='Missed canal.\nGuilty?';
const T=(b,w,n)=>S.at(b,w,n),B=S.B;
// ---------- drawing kit ----------
const path=(c,s)=>{if(typeof s==='string')s=G.svg(s);c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
const dense=(p,step=5,closed=true)=>{const q=closed?[...p,p[0]]:p,L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const Z=L[L.length-1],n=Math.max(4,Math.round(Z/step)),o=[];let j=1;for(let i=0;i<(closed?n:n+1);i++){const d=Z*i/n;while(j<L.length-1&&L[j]<d)j++;const u=(d-L[j-1])/((L[j]-L[j-1])||1);o.push([lerp(q[j-1][0],q[j][0],u),lerp(q[j-1][1],q[j][1],u)])}return o};
const near=(P,p)=>{let b=0,d=1e18;for(let i=0;i<P.length;i++){const e=(P[i][0]-p[0])**2+(P[i][1]-p[1])**2;if(e<d){d=e;b=i}}return P[b]};
const soft=(p,n=2)=>{for(let k=0;k<n;k++)p=p.map((v,i)=>{const a=p[(i-1+p.length)%p.length],b=p[(i+1)%p.length];return[(a[0]+2*v[0]+b[0])/4,(a[1]+2*v[1]+b[1])/4]});return p};
const nrm=p=>{let A=0;const n=p.length;for(let i=0;i<n;i++){const q=p[(i+1)%n];A+=p[i][0]*q[1]-q[0]*p[i][1]}const g=A>0?1:-1;return p.map((v,i)=>{const a=p[(i-1+n)%n],b=p[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[g*(b[1]-a[1])/L,-g*(b[0]-a[0])/L]})};
const inside=(s,x,y)=>{let r=false;for(const p of s)for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const sm=p=>G.smooth(p,false)[0],off=(p,d,n=2)=>soft(G.offset([p],d)[0],n);
const once=f=>{let v;return()=>v||(v=f())};
// rounded cells of spongy bone; size(x,y) = cell width there, 0 = solid
const foam=(x0,y0,x1,y1,seed,size,strut=7,tries=9000)=>{const r=rng(seed),P=[],cell=60,grid=new Map(),key=(x,y)=>Math.floor(x/cell)*4096+Math.floor(y/cell);for(let i=0;i<tries;i++){const x=lerp(x0,x1,r()),y=lerp(y0,y1,r()),q=size(x,y);if(!(q>4))continue;let f=true;const n=Math.ceil(q/cell)+1;for(let a=-n;a<=n&&f;a++)for(let b=-n;b<=n&&f;b++){const L=grid.get((Math.floor(x/cell)+a)*4096+Math.floor(y/cell)+b);if(L)for(const p of L)if((p[0]-x)**2+(p[1]-y)**2<((p[2]+q)*.5)**2){f=false;break}}if(f){const p=[x,y,q];P.push(p);const k=key(x,y);grid.has(k)?grid.get(k).push(p):grid.set(k,[p])}}
 const half=(p,nx,ny,k)=>{const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=a[0]*nx+a[1]*ny-k,v=b[0]*nx+b[1]*ny-k;if(u<=0)o.push(a);if(u*v<0){const t=u/(u-v);o.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}return o},chaikin=(p,n)=>{for(;n-->0;)p=p.flatMap((a,i)=>{const b=p[(i+1)%p.length];return[[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]]});return p};
 const out=[];for(const[x,y,q]of P){let poly=[...Array(12)].map((_,i)=>{const a=i/12*TAU+x,R=q*(.66+.22*r());return[x+Math.cos(a)*R,y+Math.sin(a)*R]});for(const[a,b,e]of P){const dx=a-x,dy=b-y;if(Math.abs(dx)>q*3||Math.abs(dy)>q*3)continue;const d=Math.hypot(dx,dy);if(!d||d>q*3)continue;const nx=dx/d,ny=dy/d;poly=half(poly,nx,ny,x*nx+y*ny+d*q/(q+e)-strut/2);if(poly.length<3)break}if(poly.length>2)out.push(chaikin(poly,2))}return out};
// spongy bone painted over a box: marrow, a lower lattice, the upper lattice
const spongy=(c,[x0,y0,x1,y1],{seed=1,size,strut=7,tries=9000,k=1,pal=['#f5e2b9','#c99f61','#b17e42','#5a311e','#7a3d26']}={})=>{const R=G.rect(x0-20,y0-20,x1-x0+40,y1-y0+40),g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,pal[4]);g.addColorStop(1,pal[3]);c.fillStyle=g;c.fillRect(x0-20,y0-20,x1-x0+40,y1-y0+40);const r=rng(seed+9);
 for(let i=0;i<(x1-x0)*(y1-y0)/800;i++){c.fillStyle=r()>.55?'rgba(204,128,66,.34)':'rgba(150,40,34,.32)';c.beginPath();c.ellipse(lerp(x0,x1,r()),lerp(y0,y1,r()),(2+r()*5)*k,(2+r()*4)*k,0,0,7);c.fill()}
 mc(c,[...R,...foam(x0,y0,x1,y1,seed+51,(x,y)=>size(x,y)*1.1,strut*.8,tries)],{color:pal[2],to:mix(pal[2],pal[3],.45),lift:6*k,rough:0,rim:.9,sh:.7});mc(c,[...R,...foam(x0,y0,x1,y1,seed,size,strut,tries)],{color:pal[0],to:pal[1],lift:8*k,rough:0,rim:1.1,sh:.75})};
// a cut-open root: cement with growth lines, three sheets of dentin, tubules, pale rims round every canal. canals = [{pts,w:[a,b],dark}]
const strip=(p,w)=>G.strip(sm(p),w);
// the same with a round end, cut short by a share of its length
const rod=(p,w,cutoff=0)=>{let q=dense(sm(p),3,false);const N=q.length,m=Math.max(4,Math.round(N*(1-cutoff)));q=q.slice(0,m);const we=lerp(w[0],w[1],(m-1)/(N-1)),s=G.strip(q,[w[0],we])[0],a=q[m-1],b=q[m-4],an=Math.atan2(a[1]-b[1],a[0]-b[0]),h=s.length/2,cap=[];for(let i=1;i<8;i++){const t=an-Math.PI/2+i/8*Math.PI;cap.push([a[0]+Math.cos(t)*we/2,a[1]+Math.sin(t)*we/2])}const A=s.slice(0,h),Z=s.slice(h),d=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1]);return[d(A[h-1],cap[0])<d(A[h-1],cap[6])?[...A,...cap,...Z]:[...A,...cap.reverse(),...Z]]};
const rootFace=(c,outline,canals,{cem=[7,15],k=1,yt=-380,yb=0,seed=8,sheets=['#f8e4b8','#e0b26a','#ecc98b','#cb9750','#d9ab65','#b07838']}={})=>{const o=dense(outline,3.4),n=nrm(o),r=rng(seed),b=G.bbox([o]),D0=y=>lerp(cem[0],cem[1],Math.pow(clamp((yb-y)/(yb-yt)),1.5));
 const g=c.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,'#b0824a');g.addColorStop(1,'#deba82');c.fillStyle=g;c.fillRect(b.x-5,b.y-5,b.w+10,b.h+10);
 for(const u of[.2,.42,.62,.82])ml(c,[soft(o.map((v,i)=>[v[0]-n[i][0]*D0(v[1])*u,v[1]-n[i][1]*D0(v[1])*u]),2)].map(p=>[...p,p[0]]),{color:'#6b431a',w:.95*k,a:.42});
 for(let i=0;i<120;i++){const j=Math.floor(r()*o.length),v=o[j],d=D0(v[1])*(.2+r()*.6);if(D0(v[1])<cem[0]+2)continue;c.fillStyle='rgba(74,40,16,.7)';c.beginPath();c.ellipse(v[0]-n[j][0]*d,v[1]-n[j][1]*d,1.4*k,.9*k,Math.atan2(n[j][1],n[j][0])+1.57,0,7);c.fill()}
 const den=soft(o.map((v,i)=>[v[0]-n[i][0]*D0(v[1]),v[1]-n[i][1]*D0(v[1])]),3),cs=canals.map(q=>q.shape||strip(q.pts,q.w)),cd=cs.flatMap(s=>dense(s[0],4)),dc=dense(den,5),dq=dc.map(v=>near(cd,v)),ct=t=>soft(dc.map((p,i)=>[lerp(p[0],dq[i][0],t),lerp(p[1],dq[i][1],t)]),9);
 mh(c,[den],{color:sheets[0],to:sheets[1],depth:6*k,rough:.4,lip:'rgba(255,248,226,.7)'});mh(c,[ct(.33)],{color:sheets[2],to:sheets[3],depth:6*k,rough:.5,lip:'rgba(255,244,214,.8)'});mh(c,[ct(.66)],{color:sheets[4],to:sheets[5],depth:6*k,rough:.5,lip:'rgba(255,240,205,.75)'});
 const tb=dense(den,3.1),ln=tb.map(v=>{const q=near(cd,v),dx=v[0]-q[0],dy=v[1]-q[1],d=Math.hypot(dx,dy);if(d<8)return null;return[...Array(9)].map((_,j)=>{const u=.05+j/8*.93,a=Math.sin(u*TAU)*d*.04;return[q[0]+dx*u-dy/d*a,q[1]+dy*u+dx/d*a]})}).filter(Boolean);ml(c,ln.filter((_,i)=>i%2),{color:'#7a4a1c',w:.95*k,a:.42});ml(c,ln.filter((_,i)=>!(i%2)),{color:'#fff4d8',w:.9*k,a:.5});
 // tubules that run between two canals meet half way
 if(cs.length>1)cs.forEach((s,i)=>{const p=dense(s[0],3.3),nn=nrm(p),ot=cs.flatMap((z,j)=>j===i?[]:dense(z[0],5)),L=[];p.forEach((v,j)=>{const f=ot.filter(w=>(w[0]-v[0])*nn[j][0]+(w[1]-v[1])*nn[j][1]>0);if(!f.length)return;const q=near(f,v),dd=Math.hypot(q[0]-v[0],q[1]-v[1])/2-1.5;if(dd<5||dd>62)return;const e=near(den,v),de=Math.hypot(e[0]-v[0],e[1]-v[1]);if(de<dd)return;const dx=(q[0]-v[0])/2*.96,dy=(q[1]-v[1])/2*.96;L.push([...Array(7)].map((_,m)=>{const u=m/6,a=Math.sin(u*TAU)*dd*.05;return[v[0]+dx*u-dy/dd*a,v[1]+dy*u+dx/dd*a]}))});ml(c,L.filter((_,j)=>j%2),{color:'#6f4218',w:.95*k,a:.46});ml(c,L.filter((_,j)=>!(j%2)),{color:'#ffeec8',w:.9*k,a:.5})});
 for(const d of[17])cs.forEach((s,i)=>mc(c,[off(dense(s[0],4),d*k*1.15,3)],{color:d>20?mix(sheets[4],sheets[2],.4):mix(sheets[2],sheets[0],.4),to:d>20?mix(sheets[5],sheets[3],.3):mix(sheets[3],sheets[1],.4),lift:3*k,rough:.4,rim:1,a:canals[i].plain?0:.85}));
 canals.forEach((q,i)=>{const s=cs[i];mc(c,[off(dense(s[0],3),5*k,1)],{color:'#fdeccb',to:'#e2bd84',lift:3.4*k,rough:.2,rim:1.1});mh(c,s,{color:'#24110f',to:'#120a12',depth:8*k,rough:0,lip:'rgba(255,226,180,.55)',paint:x=>{const bb=G.bbox(s),R=rng(seed+i*7);for(let j=0;j<bb.h/3.2;j++){const X=lerp(bb.x,bb.x+bb.w,R()),Y=lerp(bb.y,bb.y+bb.h,R());x.fillStyle=R()>.4?'rgba(122,78,56,.6)':'rgba(66,40,48,.8)';x.beginPath();x.ellipse(X,Y,(1+R()*2.6)*k,(.8+R()*1.4)*k,R()*3,0,7);x.fill()}}})});return{cs,den}};
// gutta-percha poured into a canal shape
const gutta=(c,s,ctr,w,k=1)=>{mc(c,s,{color:'#f58a34',to:'#d9601c',lift:1.5*k,rough:.1,rim:.8,tex:.3});mc(c,G.offset(s,-3.4*k),{color:'#ffb066',to:'#f07a2c',lift:2.2*k,rough:.1,rim:1.1,tex:.3});const p=sm(ctr),N=p.length,q=(f)=>p.map(([x,y],i)=>[x+lerp(w[0],w[1],i/(N-1))*f,y]);ml(c,[q(-.2)],{color:'rgba(255,246,222,.95)',w:3*k,a:.7,taper:.5});ml(c,[q(.14)],{color:'#a04a14',w:1.2*k,a:.4,taper:.4});ml(c,[q(.28)],{color:'#8a3c10',w:1.6*k,a:.34,taper:.4})};
// one sprite, out of focus: for things close to the lens
const blur=(n,px)=>{const b=n.bake;let d;n.bake=()=>{const q=b();if(!d){d=1;const c=createCanvas(q.face.width,q.face.height),x=c.getContext('2d');x.filter=`blur(${(px*q.face.width/q.w).toFixed(2)}px)`;x.drawImage(q.face,0,0);q.face=c}return q};return n};
// a set = everything that belongs to one picture, shown between two times
const set=(t0,t1,o={})=>{const g=S.group({order:0,...o});g.t0=t0;g.t1=t1;return g};
// light and dark over the whole stage, painted once at a quarter of the size. mode multiply darkens, screen lights
const wash=(t0,t1,fn,{mode='multiply',order=44,...o}={})=>{const cv=once(()=>{const c=createCanvas(270,480),x=c.getContext('2d');x.scale(.25,.25);fn(x);return c}),n=S.dyn(c=>{c.globalCompositeOperation=mode;c.drawImage(cv(),0,0,1080,1920);c.globalCompositeOperation='source-over'},{hud:true,order,...o});n.t0=t0;n.t1=t1;return n};
const pool=(x,cx,cy,r0,r1,st)=>{const g=x.createRadialGradient(cx,cy,r0,cx,cy,r1);for(const[o,v]of st)g.addColorStop(o,v);x.fillStyle=g;x.fillRect(-200,-200,1500,2400)};
// hard light: a cone from (x0,y0) to an ellipse on the subject
const beam=(x,x0,y0,x1,y1,w0,w1,a,col='255,226,160')=>{const d=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/d,uy=(y1-y0)/d,g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.7,`rgba(${col},${a*.55})`);g.addColorStop(1,`rgba(${col},${a*.12})`);x.save();x.filter='blur(3px)';x.fillStyle=g;x.beginPath();x.moveTo(x0-uy*w0,y0+ux*w0);x.lineTo(x1-uy*w1,y1+ux*w1);x.lineTo(x1+uy*w1,y1-ux*w1);x.lineTo(x0+uy*w0,y0-ux*w0);x.closePath();x.fill();x.restore()};
const ringS=(x,y,R,r)=>[G.ellipse(x,y,R,R)[0],G.ellipse(x,y,r,r)[0]];
const words=(str,o)=>S.text(str,{size:42,weight:600,color:'enamel',ls:-.01,lh:1.12,lift:5,thick:1,...o});
// big numbers in brass: real metal bands, thick edge
const brass=(x,r)=>{const w=x.canvas.width,h=x.canvas.height,g=x.createLinearGradient(0,h*.12,w*.22,h*.9);[['0','#fff0b8'],['.2','#f8d264'],['.47','#e0a02e'],['.5','#fbe08a'],['.56','#f3c552'],['.86','#b8761c'],['1','#d99c34']].forEach(([a,b])=>g.addColorStop(+a,b));x.fillStyle=g;x.fillRect(0,0,w,h);const f=x.createLinearGradient(w*.1,0,w*.75,h);f.addColorStop(.3,'rgba(255,255,240,0)');f.addColorStop(.42,'rgba(255,255,240,.5)');f.addColorStop(.5,'rgba(255,255,240,0)');x.fillStyle=f;x.fillRect(0,0,w,h)};
const numO=(size,o)=>({size,weight:800,ls:-.035,color:'gold',lift:14,thick:Math.max(3,size*.024),tex:.3,lit:.2,...o,paint:brass}),num=(str,size,o={})=>S.text(str,numO(size,o)),count=(size,o={})=>S.counter(numO(size,{from:0,suffix:'%',...o}));
// a rubber stamp in red, ink missing here and there
const stampS=(t,w,h,size,o={})=>free(S,[-w/2-14,-h/2-14,w/2+14,h/2+14],c=>{c.save();const R=rng(8),X=w/2,Y=h/2;line(c,[[-X,-Y],[X,-Y],[X,Y],[-X,Y],[-X,-Y]],{color:o.ink||'#e2503f',w:11});txt(c,t,0,size*.343,size,{color:o.ink||'#e2503f',w:800,press:false});c.globalCompositeOperation='destination-out';for(let i=0;i<w*1.2;i++){c.globalAlpha=.5+R()*.5;c.beginPath();c.arc((R()-.5)*(w+28),(R()-.5)*(h+32),.6+R()*2.4,0,7);c.fill()}c.restore()},{lift:3,tex:.2,...o});
// a group whose children are cut off by a shape (kept in the group's own units)
const clipG=(shape,o={})=>{const kids=[],n=S.dyn((c,t)=>{const sv=[S._cx,S._cy,S._cz,S._cr],A=c.globalAlpha;path(c,typeof shape==='function'?shape(t):shape);c.clip('evenodd');S._cx=S._cy=S._cz=0;S._cr=n._scr.slice();for(const k of kids)S._node(c,k,t,[1,0,0,1,0,0],A,0);[S._cx,S._cy,S._cz,S._cr]=sv},o);n.put=(...k)=>{for(const q of k){S.nodes=S.nodes.filter(z=>z!==q);kids.push(q)}return n};return n};
// a cone of lamp light in the world of a set: brightens paper, leaves black black
const cone=(w0,w1,h,o={})=>{const cv=once(()=>{const W=w1+160,c=createCanvas(Math.ceil(W/4),Math.ceil((h+80)/4)),x=c.getContext('2d');x.scale(.25,.25);x.translate(W/2,0);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgba(${o.col||'255,232,184'},.95)`);g.addColorStop(.75,`rgba(${o.col||'255,232,184'},.62)`);g.addColorStop(1,`rgba(${o.col||'255,232,184'},.5)`);x.fillStyle=g;x.filter='blur(4px)';x.beginPath();x.moveTo(-w0/2,-30);x.lineTo(w0/2,-30);x.lineTo(w1/2,h);x.ellipse(0,h,w1/2,26,0,0,Math.PI);x.closePath();x.fill();return c});return S.dyn((c,t,n)=>{const q=cv(),a=c.globalAlpha;c.globalCompositeOperation='overlay';c.globalAlpha=a*(o.k??.9);c.drawImage(q,-(w1+160)/2,0,w1+160,h+80);c.globalCompositeOperation='screen';c.globalAlpha=a*(o.k2??.13);c.drawImage(q,-(w1+160)/2,0,w1+160,h+80);c.globalCompositeOperation='source-over';c.globalAlpha=a},o)};
// the detective, seen from behind: hat, raised collar, shoulders. Always close to the lens, always dark. 0,0 = under the brim
const gumshoe=(o={})=>free(S,[-250,-215,250,470],c=>{const D0='#111a33',D1='#080d1e',e=(s,q={})=>cut(c,s,{color:D0,to:D1,lift:7,rough:.7,rim:1.5,th:2,...q});
 e('M-250 470 C-246 330 -214 232 -120 178 C-60 146 60 146 120 178 C214 232 246 330 250 470Z',{lift:0,paint:q=>{ml(q,[sm([[-18,150],[-14,300],[-20,470]])],{color:'#2b3a62',w:3,a:.8});for(let i=0;i<60;i++)ml(q,[[[-240+i*8.2,470],[-200+i*6.8,170]]],{color:'#2a3860',w:1,a:.28})}});
 e('M-72 20 L72 20 L84 170 L-84 170Z',{color:'#4a2f28',to:'#1c1218'});
 e('M-112 176 C-116 104 -100 52 -84 26 L-40 96 L0 178 L-14 240 C-54 226 -96 208 -112 176Z');e('M112 176 C116 104 100 52 84 26 L40 96 L0 178 L14 240 C54 226 96 208 112 176Z');
 e('M-218 44 C-222 26 -204 10 -168 -4 C-120 -22 -56 -30 0 -30 C56 -30 120 -22 168 -4 C204 10 222 26 218 44 C214 62 196 66 176 62 C124 50 60 42 0 42 C-60 42 -124 50 -176 62 C-196 66 -214 62 -218 44Z',{lift:9});
 e('M-118 0 C-126 -78 -112 -166 -70 -192 C-40 -210 -22 -180 0 -178 C24 -180 42 -210 72 -192 C112 -166 126 -78 118 0 C60 14 -60 14 -118 0Z',{color:'#18233f',lift:5,paint:q=>ml(q,[sm([[-4,-178],[-10,-120],[-2,-60]])],{color:'#04070f',w:7,a:.7,taper:.7})});
 cut(c,'M-120 6 C-122 -18 -122 -34 -121 -50 C-60 -36 60 -36 121 -50 C122 -34 122 -18 120 6 C60 20 -60 20 -120 6Z',{color:'#6e2320',to:'#2c0f18',lift:3,rough:.4});
 ml(c,[sm([[-214,34],[-196,14],[-150,-8],[-60,-24],[20,-27]]),sm([[-116,-60],[-110,-140],[-72,-186],[-44,-194]]),sm([[-240,400],[-214,268],[-160,206],[-118,182]])],{color:'#ffd68a',w:3.4,a:.75,taper:.6})},{lift:30,res:1.1,...o});

// zoom a set, not the camera: the header's shadows stay put. X,Y = what the lens points at, off the middle (540,960)
const look=(X,Y,s)=>({x:540-(540+X)*s,y:960-(960+Y)*s,s});
// a line of light that runs along a path
const trace=(pts,t0,d,o={})=>{const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const Z=L[L.length-1];return S.dyn((c,t)=>{const p=(o.e||E.sine)(clamp((t-t0)/d))*Z;if(p<=0)return;const go=(w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(...pts[0]);let i=1;for(;i<pts.length&&L[i]<=p;i++)c.lineTo(...pts[i]);c.stroke()};c.lineCap=c.lineJoin='round';const w=o.w||4,q=o.col||'150,226,255';go(w*5,`rgba(${q},.13)`);go(w*2.8,`rgba(${q},.24)`);go(w,o.core||'#eafaff')},o)};
// ---------- the tooth of the case: upper molar cut open from the mesial. Facial left, palatal right, roots up, y 0 at the neck ----------
const BODY=G.svg('M-168 -6 C-180 -70 -188 -150 -183 -225 C-179 -290 -168 -340 -148 -368 C-135 -388 -112 -391 -96 -386 C-84 -383 -74 -383 -64 -385 C-42 -388 -24 -376 -17 -346 C-9 -300 -2 -240 12 -190 C20 -160 34 -130 56 -124 C80 -126 96 -158 106 -200 C116 -250 122 -310 138 -356 C148 -392 178 -398 192 -372 C214 -330 228 -260 222 -190 C216 -120 186 -60 170 -6 C174 40 168 96 150 134 C132 168 106 172 84 148 C58 120 26 106 0 106 C-26 106 -56 120 -82 146 C-104 170 -128 168 -144 134 C-162 94 -172 40 -168 -6Z')[0];
const ENAMEL='M-166 -18 C-196 20 -209 70 -198 116 C-186 166 -152 206 -118 207 C-86 206 -60 168 -32 152 C-12 142 10 142 30 152 C56 168 82 212 116 213 C154 210 188 168 200 118 C210 70 200 20 168 -18Z';
const CORE='M-118 -24 C-127 4 -126 34 -116 60 C-104 58 -92 62 -82 74 C-70 84 -60 108 -58 170 C-46 158 -38 154 -32 152 C-12 142 10 142 30 152 C40 157 50 164 60 173 C62 108 72 86 86 76 C96 66 108 62 119 66 C128 36 128 4 118 -20 C92 -36 62 -38 30 -30 C6 -26 -14 -26 -34 -32 C-62 -40 -94 -38 -118 -24Z';
const MB1={pts:[[-104,-10],[-120,-110],[-136,-220],[-135,-310],[-122,-394]],w:[44,17]},MB2={pts:[[-40,-14],[-44,-110],[-54,-220],[-54,-305],[-43,-396]],w:[40,17]},PAL_={pts:[[92,-10],[132,-104],[166,-206],[181,-300],[166,-402]],w:[46,18]};
// barrier tape: gold and night, a little twist in it
const tape=(w,h,seed,o={})=>free(S,[-w/2-6,-h,w/2+6,h],c=>{const f=noise1(seed),X=[];for(let x=-w/2;x<=w/2;x+=16)X.push(x);const y=x=>Math.sin(x/w*5+seed)*h*.16+f(x/120)*5,a=X.map(x=>[x,y(x)-h/2]),b=X.map(x=>[x,y(x)+h/2]).reverse();cut(c,[[...a,...b]],{color:'#f2c04a',to:'#c98a22',lift:0,rough:.5,th:3,paint:q=>{for(let x=-w/2-h;x<w/2+h;x+=h*1.36){q.fillStyle='#141d38';q.beginPath();q.moveTo(x,h);q.lineTo(x+h*.68,h);q.lineTo(x+h*1.9,-h);q.lineTo(x+h*1.22,-h);q.closePath();q.fill()}for(const[u,v]of[[-.24,.5],[.2,.34],[.36,.55]]){const g=q.createLinearGradient(w*(u-.09),0,w*(u+.09),0);g.addColorStop(0,'rgba(4,8,26,0)');g.addColorStop(.5,`rgba(4,8,26,${v})`);g.addColorStop(.56,'rgba(255,250,226,.32)');g.addColorStop(1,'rgba(255,250,226,0)');q.fillStyle=g;q.fillRect(-w/2,-h,w,h*2)}for(const d of[-1,1])line(q,X.map(x=>[x,y(x)+d*(h/2-6)]),{color:'rgba(255,244,206,.65)',w:1.6})}})},{lift:26,...o});
// manila evidence tag, string end at 0,0
const tag=(t,sub,o={})=>free(S,[-14,-60,250,74],c=>{cut(c,'M40 -52 L228 -52 Q240 -52 240 -40 L240 54 Q240 66 228 66 L40 66 L6 30 L6 -16Z',{color:'#f0d9a6',to:'#cfa565',lift:0,rough:.8,th:3,paint:q=>{line(q,[[48,-40],[228,-40],[228,54],[48,54]],{color:'#a4763a',w:1.6,a:.7})}});cut(c,ringS(34,7,17,8),{color:'#b5472f',to:'#8c2f22',lift:2,rough:.2});txt(c,t,139,18,58,{color:'#5a1a18',w:800,press:false});txt(c,sub,139,50,30,{color:'#5a1a18',w:700,press:false})},{lift:16,...o});
// spongy bone round the case tooth: whole lamina dura, even ligament
const outD=dense(BODY,6),boneSize=(x,y)=>{if(inside([BODY],x,y))return 0;const q=near(outD,[x,y]),d=Math.hypot(q[0]-x,q[1]-y);if(d<30)return 0;return lerp(15,58,clamp((d-30)/120))};
const boneArt=c=>{spongy(c,[-400,-640,440,150],{seed:12,size:boneSize,strut:7,tries:9000,k:.62});
  mc(c,[off(BODY,25)],{color:'#dcb679',to:'#b98748',lift:7,rough:.5,rim:1.2});mc(c,[off(BODY,17.5)],{color:'#f3dcb0',to:'#dab67c',lift:5,rough:.4,rim:1.2});mc(c,[off(BODY,11.5)],{color:'#fff3d8',to:'#ecd3a4',lift:4,rough:.3,rim:1.3});mh(c,[off(BODY,8)],{color:'#6e3527',to:'#33150f',depth:7,rough:.2});
  // the ligament: one smooth band, faint even bundles tied at both ends (loose strokes read as hair)
  mc(c,[off(BODY,6.9)],{color:'#e8a48d',to:'#c47361',lift:1.4,rough:.1,rim:.8});const o=dense(BODY,3),n=nrm(o);ml(c,o.map((v,i)=>v[1]>-20||i%3?null:[[v[0]+n[i][0]*.6,v[1]+n[i][1]*.6],[v[0]+n[i][0]*6.2,v[1]+n[i][1]*6.2]]).filter(Boolean),{color:'#fff0e2',w:1.1,a:.22})};
// the tooth itself: facial and palatal canals filled, the second facial canal dark
const orange=c=>{for(const q of[MB1,PAL_])gutta(c,rod(q.pts,q.w.map(v=>v*.93),.045),q.pts,q.w,.62)},toothArt=(c,cs=[MB1,MB2,PAL_],fill=orange)=>{mc(c,[BODY],{color:'#c79a5c',lift:0,rough:.3,rim:1});c.save();path(c,[BODY]);c.clip();rootFace(c,BODY,cs,{k:.6,yb:-40});fill(c);c.restore();
  mc(c,ENAMEL,{color:'#fdfbf5',to:'#dccfb2',lift:4,rough:.4});mc(c,CORE,{color:'#dfe6ec',to:'#a9b8c8',lift:3,rough:.4})},caseTooth=(o={})=>free(S,[-216,-404,232,222],c=>toothArt(c),{res:2.05,lift:13,tex:.4,...o});
{const t0=-1,t1=T('b2')-.03,tM=T('b1','missed'),tC=T('b1','canal'),tBl=T('b1','blame'),tL=T('b1','lesion');
 S.headline('b1',{text:'Missed canal.\nGuilty?'});
 const g=set(t0,t1,{x:560,y:1512,s:1.74,rot:-5});
 const bone=free(S,[-400,-640,440,150],c=>boneArt(c),{res:1.75,shadow:0,z:-60,tex:.4,lift:0});
 const les=K.lesion(S,{x:-68,y:-412,s:1,r:97,kind:'granuloma',seed:5,bed:true});
 const tooth=caseTooth();
 // the empty canal, black, and the gold line the lamp draws round it
 const void_=free(S,[-90,-404,10,0],c=>{const p=rod(MB2.pts,MB2.w.map(v=>v*.98),.012);mh(c,p,{color:'#0b0710',to:'#1c0d12',depth:9,rough:0,lip:'rgba(255,214,150,.5)',paint:x=>{const R=rng(4);for(let j=0;j<120;j++){const y=-385+R()*380,X=-48+Math.sin(y/90)*6+(R()-.5)*26;x.fillStyle=R()>.5?'rgba(122,70,54,.5)':'rgba(60,34,52,.8)';x.beginPath();x.ellipse(X,y,.8+R()*2,.7+R(),R()*3,0,7);x.fill()}}})},{res:2.05,shadow:0,lift:0});
 const ring=free(S,[-140,-420,60,20],c=>{const s=rod(MB2.pts,[56,31],.0),o=[...s,...G.offset(s,-4.6)];c.save();c.shadowColor='rgba(255,196,76,1)';c.shadowBlur=24;cut(c,o,{color:'gold',lift:0,rough:.1,th:1.6});c.restore();cut(c,o,{color:'gold',lift:0,rough:.1,th:1.6})},{res:1.9,shadow:0});
 ring.from(tM-.1,{a:0,s:1.1},.3,'back').sfx(tM-.08,'tick',.6);
 g.add(bone,les,tooth);g.to(0,{s:1.8,rot:-3.6},3.2,'sine');
 les.to(tL-.06,{s:1.07},.16,'out').to(tL+.14,{s:1},.5,'soft').sfx(tL-.05,'thud',.5);
 // the lamp: a hard cone from the upper right; the rest of the room sinks into navy
 const cone=(x,a)=>{x.beginPath();x.moveTo(1010-a,230);x.lineTo(1100+a,330);x.lineTo(560+a*1.2,1500+a);x.lineTo(60-a,1220+a);x.lineTo(110-a*1.4,640-a);x.closePath();x.fill()};
 wash(t0,t1,x=>{x.fillStyle='#fff';x.fillRect(0,0,1080,1920);const d=createCanvas(270,480),q=d.getContext('2d');q.scale(.25,.25);q.fillStyle='rgba(15,22,58,.9)';q.fillRect(0,0,1080,1920);q.globalCompositeOperation='destination-out';q.filter='blur(16px)';q.fillStyle='rgba(0,0,0,.34)';cone(q,120);q.filter='blur(5px)';q.fillStyle='rgba(0,0,0,.93)';cone(q,0);x.drawImage(d,0,0,1080,1920)});
 const hot=wash(t0,t1,x=>{x.fillStyle='#808080';x.fillRect(0,0,1080,1920);x.filter='blur(8px)';x.fillStyle='rgb(158,146,130)';cone(x,0);x.filter='none';pool(x,430,900,0,420,[[0,'rgba(255,238,206,.36)'],[1,'rgba(255,238,206,0)']])},{mode:'overlay',order:44.1,a:.72});hot.to(tM-.1,{a:1},.18,'out');
 const g2=set(t0,t1,{x:560,y:1512,s:1.74,rot:-5,order:44.2});g2.to(0,{s:1.8,rot:-3.6},3.2,'sine');g2.add(ring,void_);
 // evidence tag on a red string
 const tg=S.group({x:-38,y:-232,s:.6,rot:9,z:26});const str=free(S,[-4,-14,170,70],c=>{ml(c,[sm([[0,0],[50,38],[104,36],[150,20]])],{color:'#c9402f',w:4.2,emboss:.4})},{lift:5});const tt=tag('MB2','missed',{x:120,y:22});tg.add(str,tt);g2.add(tg);tg.from(tC-.12,{rot:60,a:0},.5,'spring').sfx(tC-.1,'flip',.6);tg.sway({rot:1.6,period:2.6});
 const tp=blur(tape(980,92,3,{x:905,y:1262,rot:-31,z:80,order:44.3,t0,t1}),2.2);tp.sway({rot:.5,y:5,period:4});
}
// the iris closes in on the tip of the black canal, waits a moment, shuts; the next room starts in the dark
{const b=T('b2'),a=b-.66,X=425,Y=832,R_=t=>t<b-.24?lerp(840,138,E.io(clamp((t-a)/.42))):lerp(138,0,E.in(clamp((t-b+.13)/.1))),n=S.dyn((c,t)=>{const R=R_(t),q=1-clamp((t-b-.03)/.16);if(R>838)return;c.beginPath();c.rect(-10,400,1100,1100);if(R>2)c.arc(X,Y,R,0,TAU,true);c.fillStyle=`rgba(3,5,16,${q})`;c.fill('evenodd');if(R>2){for(const[d,w,col]of[[9,16,'#141c38'],[3,6,'#d9a74a']]){c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.arc(X,Y,R+d,0,TAU);c.stroke()}}},{hud:true,order:44.7});n.t0=a;n.t1=b+.25;S.sfx(a+.04,'whoosh',.5);S.sfx(b-.08,'snip',.7)}
S.coverAt=T('b1','lesion')+.2;S.coverCam={s:1.04,x:0,y:60};
// ---------- the line-up. One long wall; FY = floor, U = height of 1x. Heights are true odds ratios from zero ----------
const FY=1250,U=84,X0=232,X1=792,X2=1180,X3=1482,X4=1772;
const topOf=p=>Math.min(...p.map(v=>v[1])),SUS=(()=>{const p=dense(G.svg('M-62 14 C-44 -4 -22 0 -6 10 C8 18 24 -4 50 0 C80 4 94 42 100 92 C110 170 118 270 122 360 C124 392 128 410 134 430 C152 470 160 520 152 570 C144 620 114 650 80 650 C50 648 26 612 0 606 C-26 612 -50 650 -80 650 C-114 648 -146 616 -152 566 C-158 516 -150 468 -132 428 C-126 408 -124 392 -122 360 C-118 262 -112 168 -104 92 C-98 44 -86 22 -62 14Z')[0],4),y=topOf(p);return p.map(v=>[v[0],v[1]-y])})();
const SA={pts:[[-44,470],[-53,320],[-57,190],[-54,84],[-47,-12]],w:[46,23]},SB={pts:[[46,470],[51,320],[54,190],[50,84],[45,-12]],w:[46,23]};
// kind: a and b say how far each canal is filled (share cut off at the tip), null = empty. A suspect is the same root every time; only the canals differ
const susArt=(c,a,b)=>{mc(c,[SUS],{color:'#c79a5c',lift:0,rough:.2,rim:1});c.save();path(c,[SUS]);c.clip();rootFace(c,SUS,[SA,SB],{k:.8,yt:0,yb:440,cem:[8,17]});
 [[SA,a],[SB,b]].forEach(([q,f])=>{if(f===null)mh(c,rod(q.pts,q.w.map(v=>v*.98)),{color:'#0b0710',to:'#1c0d12',depth:9,rough:0,lip:'rgba(255,214,150,.55)',paint:x=>{const R=rng(6);for(let j=0;j<150;j++){x.fillStyle=R()>.5?'rgba(122,70,54,.5)':'rgba(60,34,52,.8)';x.beginPath();x.ellipse(q.pts[2][0]+(R()-.5)*40,R()*460,.8+R()*2.4,.8+R(),R()*3,0,7);x.fill()}}});else{gutta(c,rod(q.pts,q.w.map(v=>v*.93),f),q.pts,q.w,.85);if(!f)mc(c,G.ellipse(q.pts[4][0],14,24,14),{color:'#ffb066',to:'#e0702a',lift:3,rough:.5})}});
 mc(c,'M-62 446 C-74 500 -82 580 -98 668 L98 668 C82 580 74 500 62 446 C36 430 -36 430 -62 446Z',{color:'#e8eef2',to:'#a9b8c8',lift:5,rough:.4});c.restore();
 for(const d of[-1,1])mc(c,G.tf(G.svg('M131 414 C158 462 169 530 160 604 L156 670 L100 670 C106 604 108 540 119 492 C124 462 128 440 131 414Z'),{sx:d}),{color:'#fffdf8',to:'#d9ccb0',lift:4,rough:.3,rim:1.3,paint:x=>ml(x,[...Array(16)].map((_,i)=>[[d*100,470+i*13],[d*172,456+i*14]]),{color:'#b99a68',w:1,a:.3})})};
const suspect=(a,b,o={})=>free(S,[-164,-6,164,668],c=>susArt(c,a,b),{res:2,lift:18,tex:.4,...o});
const room=set(T('b2')-.03,T('b6','snapshots')-.02,{});
const wall=S.group({});room.add(wall); // the wall and all that hangs on it: lifts away in one piece
wall.add(free(S,[-160,480,2180,FY+6],c=>{const w=2340;
 c.fillStyle=(()=>{const g=c.createLinearGradient(0,480,0,FY);g.addColorStop(0,'#14224a');g.addColorStop(.5,'#26406f');g.addColorStop(1,'#1a2c54');return g})();c.fillRect(-160,480,w,FY-474);
 // tall pressed panels between fluted pilasters
 for(const x of[-150,520,1010,1960])for(let i=0;i<5;i++)cut(c,G.rect(x+i*11,480,8,FY-520),{color:'#3a5790',to:'#22365f',lift:1.6,rough:.3,rim:.8});
 for(const[a,b]of[[-84,508],[588,998],[1078,1948],[2028,2176]]){hole(c,G.rrect(a,520,b-a,FY-612,10),{color:'#2c4576',to:'#20345e',depth:7,rough:.4,lip:1});ml(c,[[[a+12,534],[b-12,534],[b-12,FY-104],[a+12,FY-104],[a+12,534]]],{color:'#d6a03e',w:1.6,a:.4})}
 // height lines, cut into the wall and laid with brass
 for(let k=1;k<=7;k++){const y=FY-k*U;ml(c,[[[-160,y+2.4],[2180,y+2.4]]],{color:'#0a1430',w:4.4,a:.7});ml(c,[[[-160,y],[2180,y]]],{color:k===1?'#ffd874':'#c9973c',w:k===1?4:2.4,a:k===1?.95:.62})}
 // skirting
 cut(c,G.rect(-170,FY-84+44,2360,14),{color:'#4c6ba6',to:'#304a7c',lift:3,rough:.4});cut(c,G.rect(-170,FY-27,2360,34),{color:'#33508a',to:'#1a2b52',lift:4,rough:.4});
 const r=rng(5);for(let i=0;i<1600;i++){c.fillStyle=r()>.5?'rgba(255,255,255,.035)':'rgba(0,4,20,.06)';c.beginPath();c.ellipse(-160+r()*w,480+r()*(FY-480),2+r()*9,1+r()*4,r()*3,0,7);c.fill()}},{res:1,shadow:0,lift:0,tex:.5}));
// rulers with cut brass numerals
for(const x of[66,966])for(let k=1;k<=7;k++){const n=S.text(k+'x',{size:k===1?46:40,weight:800,color:'gold',align:'left',x,y:FY-k*U-24,lift:3,thick:1.6,res:1.4});wall.add(n)}
// floor of dark boards, and the brass-edged slots the suspects come up through
const floor=free(S,[-160,FY-6,2180,1470],c=>{const g=c.createLinearGradient(0,FY,0,1460);g.addColorStop(0,'#3c4a73');g.addColorStop(1,'#141c38');c.fillStyle=g;c.fillRect(-160,FY-6,2340,240);const r=rng(9);for(let i=0;i<44;i++){const x=-300+i*62;ml(c,[[[x,FY-4],[(x-1010)*1.5+1010,1470]]],{color:'#070d20',w:3,a:.7});ml(c,[[[x+4,FY-4],[(x+4-1010)*1.5+1010,1470]]],{color:'#7f95c8',w:1.2,a:.35})}for(let i=0;i<260;i++){const x=-160+r()*2340,y=FY+r()*200;ml(c,[[[x,y],[x+(x-1010)*.1,y+30+r()*50]]],{color:r()>.5?'#0a1126':'#5a6da0',w:1,a:.3})}},{res:.9,shadow:0,lift:0});
wall.add(floor);
wall.add(free(S,[-160,1440,2180,1500],c=>{cut(c,G.rect(-170,1446,2360,46),{color:'#5a6fa6',to:'#22335f',lift:0,rough:.3,th:4,cyl:'y'});cut(c,G.rect(-170,1478,2360,14),{color:'#f0c45a',to:'#9c6a1c',lift:4,rough:.2,th:3});for(let x=-140;x<2180;x+=96)dot(c,x,1462,5,'#ffe2a0',.8)},{lift:34,res:.9}));
const slotBack=(x,w)=>free(S,[-w-6,-22,w+6,26],c=>{cut(c,`M${16-w} -18 L${w-16} -18 L${w} 20 L${-w} 20Z`,{color:'brass',lift:0,rough:.2,th:2});hole(c,`M${30-w} -11 L${w-30} -11 L${w-17} 14 L${17-w} 14Z`,{color:'#060a18',to:'#101a35',depth:8,rough:0})},{x,y:FY,shadow:0,lift:0}),
 lip=(x,t,w)=>free(S,[-w-6,2,w+6,64],c=>{cut(c,`M${16-w} 9 L${w-16} 9 L${w-14} 18 L${14-w} 18Z`,{color:'gold',lift:0,rough:.1,th:2});cut(c,G.rrect(8-w,17,w*2-16,45,8),{color:'#e2b04a',to:'#a8701c',lift:3,rough:.4,th:3,paint:q=>{const f=q.createLinearGradient(-172,0,172,40);f.addColorStop(.2,'rgba(255,250,220,0)');f.addColorStop(.42,'rgba(255,250,220,.5)');f.addColorStop(.6,'rgba(255,250,220,0)');q.fillStyle=f;q.fillRect(-172,10,344,60)}});txt(c,t,0,52,36,{color:'#2a1408',w:800})},{x,y:FY,lift:7});
const stand=(x,txt_,a,b,h0,w=180)=>{const back=slotBack(x,w),pit=clipG(G.rect(-900,-1600,1800,1600+13),{x,y:FY}),sh=S.dyn((c,t)=>{const y=-Math.max(0,root.get('y',t)*-1);if(y>-4)return;c.globalCompositeOperation='multiply';c.filter='none';c.globalAlpha*=.5;c.translate(46,6);c.beginPath();const s=SUS;s.forEach(([X,Y],i)=>{const q=Math.min(0,Y+y);i?c.lineTo(X,q):c.moveTo(X,q)});c.closePath();c.fillStyle='#0a1330';c.fill();c.globalCompositeOperation='source-over'},{}),root=suspect(a,b,{y:-h0*U});pit.put(root);const g=S.group({});sh.k.x=[{t:-1e9,d:0,a:x,b:x,e:E.lin}];sh.k.y=[{t:-1e9,d:0,a:FY,b:FY,e:E.lin}];const f=lip(x,txt_,w);wall.add(sh,back,pit,f);return{root,lip:f,rise:(t,h,d=.7,e='soft')=>root.to(t,{y:-h*U},d,e)}};
// police photograph of a suspect against the height lines
const shot=(c,x,y,rot,k,a,b)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);cut(c,G.rrect(-122,-160,244,320,7),{color:'#fffdf7',to:'#e3dccb',lift:9,rough:.5,th:2});c.save();c.beginPath();c.roundRect(-104,-142,208,252,3);c.clip();const g=c.createLinearGradient(0,-142,0,110);g.addColorStop(0,'#2c4a86');g.addColorStop(1,'#15234a');c.fillStyle=g;c.fillRect(-110,-150,220,270);for(let i=0;i<6;i++)line(c,[[-104,-118+i*42],[104,-118+i*42]],{color:'#d9a74a',w:2,a:.7});c.save();c.translate(0,-86);c.scale(.62,.62);susArt(c,a,b);c.restore();const v=c.createRadialGradient(0,-30,60,0,-20,190);v.addColorStop(0,'rgba(8,12,34,0)');v.addColorStop(1,'rgba(8,12,34,.62)');c.fillStyle=v;c.fillRect(-110,-150,220,270);c.restore();line(c,[[-70,132],[70,132]],{color:'#8a8272',w:3,a:.6});c.restore()};
const clip=(c,x,y,rot)=>{c.save();c.translate(x,y);c.rotate(rot);c.lineCap='round';for(const[dx,dy,col,w]of[[3,5,'rgba(40,16,6,.5)',9],[0,0,'#8fa0bc',8],[-1.4,-1.4,'#f4f8ff',2.6]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(-14+dx,46+dy);c.lineTo(-14+dx,-34+dy);c.arc(dx,-34+dy,14,Math.PI,0);c.lineTo(14+dx,34+dy);c.arc(4+dx,34+dy,10,0,Math.PI);c.lineTo(-6+dx,-22+dy);c.stroke()}c.restore()};
// a case file: folder, sheets, cover; photographs of the suspects clipped to the front
const fileBack=c=>{cut(c,'M-384 278 L-384 -236 L-352 -262 L-330 -306 L-92 -306 L-66 -262 L352 -262 L384 -236 L384 278Z',{color:'#b5803f',to:'#7f5324',lift:0,rough:.8,th:4});};
const fileCover=(c,q)=>{cut(c,G.rrect(-396,-196,792,492,16),{color:'#e8bd76',to:'#a9743a',lift:11,rough:.9,th:5,paint:x=>{const R=rng(5);for(let i=0;i<900;i++){x.strokeStyle=R()>.5?'rgba(110,64,22,.16)':'rgba(255,240,206,.16)';x.lineWidth=1.2;const a=-396+R()*792,b=-196+R()*492,an=R()*3;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(an)*12,b+Math.sin(an)*12);x.stroke()}ml(x,[[...G.rrect(-376,-176,752,452,10)[0],G.rrect(-376,-176,752,452,10)[0][0]]],{color:'#7a4a1a',w:2,a:.55});ml(x,[[[-396,-120],[396,-128]],[[-396,226],[396,232]]],{color:'#6b3f16',w:2,a:.28,emboss:.4});
  // a ring left by a cup
  for(const[R0,w,a]of[[74,7,.3],[66,2,.2]]){x.strokeStyle=`rgba(84,40,14,${a})`;x.lineWidth=w;x.beginPath();x.arc(-300,232,R0,.2,5.6);x.stroke()}
  (q.stamps||[]).forEach(([X,Y,R1,col,rot])=>{x.save();x.translate(X,Y);x.rotate(rot);x.globalAlpha=.6;x.strokeStyle=x.fillStyle=col;x.lineWidth=5;x.beginPath();x.arc(0,0,R1,0,TAU);x.stroke();x.lineWidth=2.4;x.beginPath();x.arc(0,0,R1-10,0,TAU);x.stroke();for(let i=0;i<16;i++){const a=i/16*TAU;x.beginPath();x.arc(Math.cos(a)*(R1-5),Math.sin(a)*(R1-5),1.6,0,7);x.fill()}x.fillRect(-R1*.82,-7,R1*1.64,14);path(x,G.star?G.star(0,-R1*.44,R1*.2,R1*.09,5):G.ellipse(0,-R1*.44,R1*.16,R1*.16));x.fill();x.restore()})}});
 for(const[x,y,a]of[[-396,-196,0],[396,-196,Math.PI/2],[396,296,Math.PI],[-396,296,-Math.PI/2]]){c.save();c.translate(x,y);c.rotate(a);cut(c,'M-3 -3 L58 -3 L-3 58Z',{color:'gold',lift:3,rough:.1,th:2});c.restore()}
 txt(c,q.year,q.yx||-166,64,q.ys||176,{color:'#4a1a10',w:800});txt(c,q.sub,q.yx||-166,146,q.fs||58,{color:'#4a1a10',w:700});
 q.shots.forEach(([x,y,rot,k,a,b])=>shot(c,x,y,rot,k,a,b));q.clips.forEach(([x,y,rot])=>clip(c,x,y,rot))};
const caseFile=(q,o)=>free(S,[-430,-400,430,320],c=>{const r=rng(q.n+3);fileBack(c);
 for(let i=q.n;i>0;i--){c.save();c.translate((r()-.5)*34,-i*q.dy);c.rotate((r()-.5)*.05);cut(c,G.rect(-350,-222,700,440),{color:i%2?'#fbf5e6':'#e6edf6',to:'#c9bd9f',lift:4,rough:.6,th:1.8,paint:x=>{ml(x,[[[-326,-206],[-326+190+r()*170,-206]]],{color:'#3c4a72',w:6,a:.85});for(let k=0;k<6;k++)ml(x,[[[-326,-190+k*11],[lerp(80,320,r()),-190+k*11]]],{color:'#7b86a0',w:2.6,a:.5})}});c.restore()}
 fileCover(c,q)},{res:1.15,tex:.4,...o});
// one printed paper, standing on its foot so that a hand of them can fan out
const page=(i,o)=>free(S,[-196,-648,200,-60],c=>{const r=rng(i+21);cut(c,G.rect(-190,-640,380,560),{color:i%2?'#fdf8ea':'#eaf0f8',to:'#d5c9ac',lift:0,rough:.6,th:2.2,paint:x=>{x.fillStyle=['#8c2f2a','#21407c','#2c6a4c','#a8701c'][i%4];x.fillRect(-190,-640,380,11);for(let k=0;k<2;k++)ml(x,[[[-164,-604+k*22],[k?20+r()*90:150,-604+k*22]]],{color:'#2a3354',w:9,a:.9});ml(x,[[[-164,-556],[-40+r()*80,-556]]],{color:'#7b86a0',w:4,a:.8});for(const X of[-164,10])for(let k=0;k<22;k++)ml(x,[[[X,-530+k*15],[X+(k%7===6?70:150),-530+k*15]]],{color:'#6c7690',w:3,a:.6})}})},{res:1,tex:.4,...o});
{const t0=T('b2')-.03,t25=T('b2','2025'),tMe=T('b2','meta'),tG=T('b2','guilty'),tA=T('b2','about'),t7=T('b2','seven'),tO=T('b2','odds'),tEnd=T('b3','raw');
 const lRef=cone(150,440,706,{x:X0,y:560,a:.5,k:1,k2:.2}),lSus=cone(170,480,706,{x:X1,y:560,a:.2,k:1,k2:.24});
 wall.add(lRef,lSus);
 const ref=stand(X0,'No missed canal',.03,.03,-.1),sus=stand(X1,'Missed canal',.03,null,-.1);
 // the file on the case: eight pooled studies fan out of one folder, the suspect's photograph on the front
 const file=S.group({x:540,y:1012,rot:-4,z:46,s:.9});room.add(file);file.add(free(S,[-400,-320,400,300],fileBack,{lift:34,tex:.4}));
 for(let i=0;i<8;i++){const u=i/7*2-1,d=Math.abs(u)*.12,n=page(i,{y:372,rot:u*1.5,lift:6});file.add(n);n.to(tMe-.08+d,{y:252,rot:u*21},.5,'back');if(i%2)S.sfx(tMe-.02+d*1.5,'flip',.4)}
 file.add(free(S,[-420,-215,430,320],c=>fileCover(c,{year:'2025',sub:'8 studies',yx:-158,ys:164,fs:64,shots:[[222,6,.09,1.18,.03,null]],clips:[[196,-172,.12]]}),{lift:12,tex:.4,res:1.15}));
 file.from(t0+.04,{s:2.5,y:'+=160',rot:14},t25+.16-t0,'in').sfx(t25+.18,'thud',.9);
 file.to(t25+.2,{sy:.97},.05,'out').to(t25+.25,{sy:1},.3,'soft');
 // the word lands as a stamp
 const gl=stampS('GUILTY?',474,134,104,{x:140,y:212,rot:-7,s:1,ink:'#d8372c'});file.add(gl);gl.from(tG-.12,{s:2.2,a:0},.16,'in').sfx(tG+.03,'thud',1);file.to(tG+.03,{s:.88},.05,'out').to(tG+.08,{s:.9},.3,'soft');
 file.to(tA-.2,{x:-560,y:1260,rot:-32},.42,'in').hide(tA+.24);S.sfx(tA-.16,'whoosh',.7);
 // both step up together. One stops at the first line; the suspect goes on through all seven
 lRef.to(tA+.3,{a:.28},.5);lSus.to(tA-.1,{a:1},.14,'out').sfx(tA-.06,'snip',.5);
 ref.rise(tA-.3,1,.45,'out');sus.rise(tA-.34,7.17,t7-tA+.6,'io');for(let k=2;k<=7;k++)S.sfx(tA+.12+(k-2)*(t7-tA+.05)/6,'tick',.35+k*.06);S.sfx(t7+.3,'thud',.9);
 const n7=num('7.2x',214,{x:372,y:842,z:18});wall.add(n7);n7.from(t7-.08,{s:1.5,a:0},.34,'back').sfx(t7+.12,'drop',.7);
 const l7=words('the odds, crude',{size:46,x:372,y:972});wall.add(l7);l7.from(tO-.1,{y:'+=26',a:0},.35);
 // the detective watches
 const man=gumshoe({x:1070,y:1172,s:1,z:70,order:43});man.t1=T('b3','those');man.from(tA+.02,{x:'+=300'},.8,'out').sway({x:4,y:3,rot:.5,period:5});man.exit(tEnd-.1,{x:'+=360'},.5,'in');
 S.cam.to(t0-.01,{s:1.05,x:0,y:0},.01,'lin').to(tA-.1,{s:1},t7-tA+.5,'io');
 wash(t0,T('b6')+.6,x=>{x.fillStyle='#fff';x.fillRect(0,0,1080,1920);const d=createCanvas(270,480),q=d.getContext('2d');q.scale(.25,.25);q.fillStyle='rgba(9,14,44,.8)';q.fillRect(0,0,1080,1920);q.globalCompositeOperation='destination-out';pool(q,560,960,180,800,[[0,'rgba(0,0,0,1)'],[.5,'rgba(0,0,0,.8)'],[1,'rgba(0,0,0,0)']]);x.drawImage(d,0,0,1080,1920)});
}
// ---------- behind the wall: one hundred teeth with no missed canal, 56 of them with a lesion ----------
const lesionSprite=(r,seed)=>c=>{const k=r/60;mc(c,G.blob(0,0,r*1.17,r*1.14,{seed,amp:.03}),{color:'#2c100e',to:'#14070a',lift:0,rough:0,rim:.5});mc(c,G.blob(0,0,r,r*.98,{seed,amp:.05}),{color:'#a92230',to:'#6a0f1c',lift:3*k,rough:.2,rim:1.1});mc(c,G.blob(0,0,r*.86,r*.84,{seed:seed+2,amp:.07}),{color:'#ef5a4a',to:'#a71f2e',lift:4*k,rough:.2,rim:1.4});const g=c.createRadialGradient(-r*.24,-r*.3,0,-r*.1,-r*.1,r*.8);g.addColorStop(0,'rgba(255,206,170,.85)');g.addColorStop(.35,'rgba(255,120,92,.4)');g.addColorStop(1,'rgba(255,90,80,0)');c.save();path(c,G.blob(0,0,r*.86,r*.84,{seed:seed+2,amp:.07}));c.clip();c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);const R=rng(seed);for(let i=0;i<34;i++){const a=R()*TAU,q=Math.sqrt(R())*r*.76;dot(c,Math.cos(a)*q,Math.sin(a)*q,(1.2+R()*2.6)*k,R()>.45?'#ffd9c0':'#7a1626',.75)}for(let i=0;i<4;i++)M.vessels(c,{from:[Math.cos(i*1.7)*r*.84,Math.sin(i*1.7)*r*.82],dir:i*97+190,len:r*.5,w:3*k,color:'#7c0f1e',seed:seed+i,depth:2,lift:0,a:.6});c.restore()};
{const t0=T('b3','comparison'),tL=T('b3','those')-.16,tM=T('b3','most'),tTe=T('b3','teeth'),tHad=T('b3','had'),tLe=T('b3','lesions'),t1=T('b4')+.3;
 const st=set(t0,t1,{order:-2});
 const PX=1080,rows=[[24,.205,926],[22,.228,990],[20,.255,1060],[18,.287,1140],[16,.325,1228]],R=rng(11),men=[];
 rows.forEach(([n,s,y],r)=>{for(let i=0;i<n;i++){const u=(i-(n-1)/2)/((n-1)/2);men.push({r,i,x:540+u*(PX/2-26-(4-r)*4)+(R()-.5)*6,y:y+u*u*(16+r*7)+(R()-.5)*13,s:s*(.95+R()*.11),rot:u*3+(R()-.5)*6,k:R(),v:Math.floor(R()*4)})}});
 // exactly 56, spread over every row
 const idx=men.map((_,i)=>i),rr=rng(29);for(let i=idx.length-1;i>0;i--){const j=Math.floor(rr()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}const hero=men.findIndex(m=>m.r===4&&m.i===8),pick=[hero,...idx.filter(i=>i!==hero)].slice(0,56),order=pick.slice().sort((a,b)=>Math.abs(men[a].x-men[hero].x)+(4-men[a].r)*60-(Math.abs(men[b].x-men[hero].x)+(4-men[b].r)*60));order.forEach((q,j)=>men[q].on=j/55);
 const span=tLe-tTe,T0=m=>m.on===undefined?1e9:tTe+.12+m.on*span*1.05;
 const back=free(S,[-160,480,1240,1500],c=>{const g=c.createLinearGradient(0,480,0,1450);g.addColorStop(0,'#1d1220');g.addColorStop(.35,'#3a1c26');g.addColorStop(1,'#141a35');c.fillStyle=g;c.fillRect(-160,480,1400,1020);for(let i=0;i<9;i++){const x=-120+i*165;cut(c,'M0 480 L120 480 L104 1000 L16 1000Z'.replace(/(-?\d+) (-?\d+)/g,(m,a,b)=>(+a+x)+' '+b),{color:'#5a2630',to:'#241022',lift:5,rough:.6})}for(let r=0;r<5;r++){const y=rows[r][2]+70+r*9;cut(c,[[...[...Array(29)].map((_,i)=>{const X=-160+i*50,u=(X-540)/540;return[X,y+u*u*(18+r*8)]}),[1240,1500],[-160,1500]]],{color:mix('#4a2a34','#26345e',r/4),to:'#10152c',lift:7,rough:.4})}},{shadow:0,lift:0,res:.8,z:-120});
 st.add(back);
 const N56=count(236,{x:540,y:726,z:-20}),l56=words('no missed canal, lesion anyway',{size:44,x:540,y:840,z:-10});st.add(N56,l56);
 // one root for all; the front rows use a sharper one
 // four builds of root, four shades of paper, so that no two neighbours look alike
 const mk=([sx,sh,col,a])=>once(()=>{const n=free(S,[-190,-6,190,668],c=>{c.save();c.transform(sx,0,sh,1,-sh*330,0);susArt(c,.03,.03);c.restore();c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=a;c.fillStyle=col;c.fillRect(-200,-10,400,690);c.restore()},{res:1.3,lift:18,tex:.35});S.nodes.pop();return n.bake()}),kin=[[1,0,'#fff',0],[1.12,.05,'#8a5a2a',.2],[.88,-.05,'#fff3d2',.2],[1.04,.09,'#5a5470',.17]].map(mk),
 lesB=once(()=>{const n=free(S,[-74,-74,74,74],lesionSprite(60,4),{res:1.8,tex:.3});S.nodes.pop();return n.bake()});
 const crowd=S.dyn((c,t)=>{for(let r=0;r<5;r++){for(const m of men){if(m.r!==r)continue;const pop=E.back(clamp((t-(T0(m)))/.34)),b=kin[m.v](),bob=Math.sin(t*1.7+m.k*9)*1.6;c.save();c.translate(m.x,m.y+bob);c.rotate(m.rot*Math.PI/180);c.scale(m.k>.5?-m.s:m.s,m.s);
   if(m.on!==undefined&&t>T0(m)){const L=lesB(),q=2.1*pop;c.save();c.translate(4,-6);c.scale(q,q);c.globalAlpha=.6;c.drawImage(L.sh[1].c,L.x-L.sh[1].p+3,L.y-L.sh[1].p+5,L.sh[1].w,L.sh[1].h);c.globalAlpha=1;c.drawImage(L.face,L.x,L.y,L.w,L.h);c.restore()}
   c.globalAlpha=.55;c.drawImage(b.sh[2].c,b.x-b.sh[2].p+10,b.y-b.sh[2].p+16,b.sh[2].w,b.sh[2].h);c.globalAlpha=1;const H=Math.min(1,(1470-m.y)/m.s/b.h);c.drawImage(b.face,0,0,b.face.width,b.face.height*H,b.x,b.y,b.w,b.h*H);
   c.restore()}
  // air between the rows
  if(r<4){const y=rows[r][2],g=c.createLinearGradient(0,y-46,0,y+90),q=r<2?'52,24,46':'22,24,58',k=.52-.1*r;g.addColorStop(0,`rgba(${q},0)`);g.addColorStop(1,`rgba(${q},${k})`);c.fillStyle=g;c.fillRect(-200,y-46,1480,700)}}},{});
 st.add(crowd);
 // the wall goes up like a stage flat
 wall.to(tL,{y:-1000},.5,'in').sfx(tL,'whoosh',.8);
 st.to(tL+.1,look(-150,262,2.55),.02,'lin').to(tL+.13,look(-150,262,2.35),tM-tL-.5,'sine').to(tM-.36,look(0,0,1),.98,'io');
 N56.from(tTe-.06,{s:.6,a:0},.3,'back').to(tTe+.12,{v:56},span*1.05,'lin').to(tTe+.12+span*1.05,{s:1.12},.1,'out').to(tTe+.22+span*1.05,{s:1},.4,'soft').sfx(tTe+.12+span*1.05,'drop',.8);l56.from(tLe-.1,{y:'+=22',a:0},.32);
 for(let i=0;i<9;i++)S.sfx(tTe+.12+i*span/9,'pop',.28);
 // the stamp on the number: this was the raw comparison
 const stamp=stampS('RAW',352,140,134,{x:560,y:712,s:.74,rot:-10,z:22});
 wall.add(stamp);stamp.from(T('b3','raw')-.1,{s:2.3,a:0},.16,'in').sfx(T('b3','raw')+.04,'thud',1);
}
// ---------- the second line-up: the wall comes down again, moved on to the next station; the 2025 suspect still stands at its full height ----------
{const DX=830,t0=T('b4'),tLa=T('b4','larger'),tW=T('b4','weighed'),tS=T('b4','several'),tTo=T('b4','together'),tLd=T('b4','landed'),t3=T('b4','three'),tOd=T('b4','odds'),
 u0=T('b5'),uS=T('b5','short'),uF=T('b5','filling'),uL=T('b5','looked'),uA=T('b5','about'),uG=T('b5','guilty'),tD=T('b3','too')+.34;
 wall.set(tD-.3,{x:-DX});wall.to(tD,{y:0},.44,'in').to(tD+.44,{y:-14},.07,'out').to(tD+.51,{y:0},.1,'in').sfx(tD+.4,'thud',1);
 const c2=cone(120,330,706,{x:X2,y:560,a:.22,k:1,k2:.24}),c3=cone(120,330,706,{x:X3,y:560,a:.22,k:1,k2:.24}),c4=cone(120,320,706,{x:X4,y:560,a:.22,k:1,k2:.2});wall.add(c2,c3,c4);
 const a=stand(X2,'Missed canal',.03,null,-.1,146),b=stand(X3,'Short filling',.24,.27,-.1,146),d=stand(X4,'Long filling',0,0,-.1,146);
 // the bigger file, thick with sheets and stamps from many countries
 const Q={year:'2026',sub:'15,981 teeth',yx:-184,ys:156,fs:48,n:15,dy:8.4,stamps:[[-318,-116,46,'#8c1f28',-.4],[-206,-124,40,'#21407c',.3],[-94,-114,46,'#2c6a4c',.2],[-60,214,48,'#8c1f28',-.15],[66,220,42,'#21407c',.25]],shots:[],clips:[]},
  PH_=[[140,6,-.12],[206,26,.02],[280,2,.14]],tF=tLa,t26=T('b4','2026'),tFa=T('b4','factors'),F={x:540,y:996,s:1.04,rot:3},F2={x:880,y:792,s:.41,rot:4},
  onFile=(f,[x,y,r],k=.78)=>{const a=f.rot*Math.PI/180;return{x:f.x+(x*Math.cos(a)-y*Math.sin(a))*f.s,y:f.y+(x*Math.sin(a)+y*Math.cos(a))*f.s,rot:f.rot+r*180/Math.PI,s:f.s*k}};
 const file=caseFile(Q,{...F,z:46,lift:38,order:3});room.add(file);file.t0=t0;file.from(tF-.2,{s:1.4,y:'+=860',rot:-26},.4,'out').sfx(tF+.14,'thud',1).to(tF+.2,{sy:.97},.05,'out').to(tF+.25,{sy:1},.3,'soft');
 file.to(tW-.02,{x:-600,y:1240,rot:-26},.46,'in').hide(tW+.46);S.sfx(tW,'whoosh',.5);
 // three factors, three photographs: clipped to the file, then side by side on the wall
 const WP=[[918,866,3,0,0],[631,848,-2,.24,.27],[344,868,-4,.03,null]].map(([x,y,rot,a,b],i)=>{const n=free(S,[-130,-168,130,170],c=>shot(c,0,0,0,1,a,b),{res:1.7,lift:14,tex:.3,z:47+i,order:4,...onFile(F,PH_[i])}),h=t26+.02+i*.17,g=[tFa-.1,tS-.08,tW-.02][i];room.add(n);
  n.from(h,{s:'+=.5',a:0},.14,'in').sfx(h+.15,'tap',.6);n.to(g,{x,y,rot,s:1.08},.46,'soft').sfx(g+.05,'flip',.6);
  n.to(tLd-.08+i*.03,onFile(F2,PH_[i]),.4,'io').hide(tLd+.36+i*.03);
  const pin=free(S,[-20,-20,26,26],c=>{cut(c,G.ellipse(0,0,15,15),{color:'#d8372c',to:'#8c1a1e',lift:0,rough:0,th:3});cut(c,G.ellipse(-3,-4,7,7),{color:'#ffb09a',to:'#e2503f',lift:1,rough:0})},{x:x+3,y:y-157,z:52,order:6,lift:10});room.add(pin);pin.from(g+.34,{s:2.6,a:0},.14,'in').sfx(g+.44,'tap',.5);pin.t1=tLd-.08;return[x+3,y-157]});
 // weighed together: one red string round all three pins
 {const[r_,m_,l_]=WP,q=sm([[l_[0]-1,l_[1]],[lerp(l_[0],m_[0],.5),l_[1]+30],m_]).concat(sm([m_,[lerp(m_[0],r_[0],.5),r_[1]+26],r_])),str=free(S,[180,620,1100,780],c=>{ml(c,[q.map(([x,y])=>[x+3,y+8])],{color:'rgba(6,8,26,.5)',w:7});ml(c,[q],{color:'#e23a2e',w:7,emboss:.5});for(let i=0;i<q.length;i+=2)dot(c,q[i][0],q[i][1]-1.4,1.7,'#ffb3a0',.8)},{shadow:0,lift:0,dir:'right',z:51,order:5});room.add(str);str.from(tTo-.1,{wipe:0},.42,'io').sfx(tTo-.06,'slide',.8);str.t1=tLd-.08}
 // back into the file, up on the wall, while the three step out
 const f2=caseFile({...Q,shots:PH_.map(([x,y,r],i)=>[x,y,r,.78,...[[0,0],[.24,.27],[.03,null]][i]])},{...F2,z:10,order:3});room.add(f2);f2.from(tLd-.16,{x:'+=420',rot:16},.4,'out').sfx(tLd-.1,'slide',.5).to(u0-.14,{y:'-=420',x:'+=300',rot:20},.45,'in').hide(u0+.32);
 for(const q of[c2,c3,c4])q.to(tTo-.1,{a:.72},.2,'out');
 [a,b,d].forEach((q,i)=>{q.rise(tTo-.04+i*.09,1,.42,'back');S.sfx(tTo+.06+i*.09,'thud',.3)});
 a.rise(tLd-.05,2.91,.8,'soft');b.rise(tLd+.03,2.83,.8,'soft');d.rise(tLd+.08,1.74,.7,'soft');
 c2.to(tLd,{a:1},.4);c3.to(tLd,{a:.3},.4);c4.to(tLd,{a:.2},.4);S.sfx(tLd+.25,'tick',.5);S.sfx(tLd+.6,'tick',.6);S.sfx(t3+.14,'thud',.7);
 const n9=num('2.9x',186,{x:X2+86,y:812,z:18});wall.add(n9);n9.from(t3-.08,{s:1.5,a:0},.34,'back').sfx(t3+.12,'drop',.7);
 const l9=words('the odds, 54 countries',{size:42,x:X2+86,y:930});wall.add(l9);l9.from(tOd-.12,{y:'+=26',a:0},.32);
 // b5: closer, on two suspects of the same height
 S.cam.to(u0-.12,{x:X2/2+X3/2-DX-540,y:98,s:1.42},.75,'io');
 n9.to(u0-.12,{s:.62,x:X2-6,y:888},.7,'io');l9.to(u0-.12,{s:.66,x:X2-8,y:957},.7,'io');
 c3.to(uS-.06,{a:1},.14,'out').sfx(uS-.05,'snip',.5);c2.to(uS-.06,{a:.62},.3);
 const n8=num('2.8x',186,{x:X3+8,y:888,s:.62,z:18});wall.add(n8);n8.from(uL-.08,{s:1,a:0},.34,'back').sfx(uL+.12,'drop',.7);
 const l8=words('the odds, short filling',{size:42,x:X3+10,y:957,s:.66});wall.add(l8);l8.from(uL+.12,{y:'+=20',a:0},.3);
 // a spirit level across both tips: almost no tilt
 const dy=(2.91-2.83)*U,L0=X3-X2,lev=free(S,[-262,-34,262,8],c=>{cut(c,G.rrect(-256,-28,512,30,5),{color:'#f0c45a',to:'#a8701c',lift:0,rough:.2,th:3,cyl:'y'});for(const x of[-196,196])hole(c,G.rrect(x-26,-22,52,18,9),{color:'#3a2208',depth:3,rough:0});hole(c,G.rrect(-54,-23,108,20,10),{color:'#dff08a',to:'#8fae3a',depth:4,rough:0});cut(c,G.ellipse(-5,-14,15,7),{color:'#fbffe4',to:'#d8ec9a',lift:1,rough:0});for(const x of[-22,18])line(c,[[x,-23],[x,-4]],{color:'#2a3a10',w:2})},{x:(X2+X3)/2,y:FY-(2.91+2.83)/2*U+1,rot:Math.atan2(dy,L0)*180/Math.PI,lift:10,res:2,z:0});
 wall.add(lev);lev.from(uA-.08,{y:'-=170',rot:-7,a:0},.4,'in').sfx(uA+.3,'thud',.6);
}
// ---------- snapshots: the police photographer's flash, then the darkroom ----------
// the same tooth as a radiograph, in greys. treated = canals filled; pulp = untouched canals
const bonePat=once(()=>foam(-360,-640,360,230,31,(x,y)=>24+10*Math.sin(x/70)*Math.cos(y/60),4,6400));
const xray=(c,{treated=true,mb2=null,lesion=0,bone='#77797f',dim=1}={})=>{const g=c.createLinearGradient(-300,-540,300,180);g.addColorStop(0,'#5d5f66');g.addColorStop(.5,bone);g.addColorStop(1,'#4a4c54');c.fillStyle=g;c.fillRect(-360,-640,720,870);
 c.save();c.filter='blur(1.2px)';for(const q of bonePat()){path(c,[q]);c.fillStyle='rgba(18,19,26,.42)';c.fill();c.strokeStyle='rgba(226,228,236,.34)';c.lineWidth=1.6;c.stroke()}c.restore();
 const o=[BODY],soft_=(s,col,px)=>{c.save();c.filter=`blur(${px}px)`;path(c,s);c.fillStyle=col;c.fill('evenodd');c.restore()};
 path(c,G.offset(o,13));c.strokeStyle='rgba(250,250,255,.8)';c.lineWidth=4.5;c.save();c.filter='blur(1px)';c.stroke();c.restore();
 if(lesion){const B_=k=>G.blob(LES[0],LES[1],LES[2]*k,LES[2]*.96*k,{seed:5,amp:.025});soft_(B_(1.2),`rgba(96,98,106,${lesion})`,5);soft_(B_(1.035),`rgba(196,198,206,${.5*lesion})`,2);soft_(B_(1),`rgba(8,8,14,${.95*lesion})`,1.6)}
 soft_(G.offset(o,7),'rgba(10,10,16,.9)',1.6);
 const d=c.createLinearGradient(0,-390,0,200);d.addColorStop(0,'#9a9ca4');d.addColorStop(.6,'#c3c5cc');d.addColorStop(1,'#d2d4da');path(c,o);c.fillStyle=d;c.fill();
 c.save();path(c,o);c.clip();for(const k of[4,10,18,28])lines_(c,[[...off(BODY,-k,3),off(BODY,-k,3)[0]]],'rgba(60,62,72,.24)',2);
 soft_([G.svg('M56 -132 C40 -110 30 -60 20 0 L100 0 C90 -60 78 -112 56 -132Z')[0]],'rgba(70,72,82,.5)',10);
 for(const q of[MB1,MB2,PAL_])soft_(rod(q.pts,q.w.map(v=>v*.72)),q===MB2&&mb2?mb2:'rgba(28,29,38,.9)',1.2);
 if(!treated)soft_(CORE,'rgba(28,29,38,.86)',2);
 if(treated)for(const q of[MB1,PAL_])soft_(rod(q.pts,q.w.map(v=>v*.62),.045),'#ffffff',.8);c.restore();
 soft_(ENAMEL,'#eef0f5',1);if(treated)soft_(CORE,'#f8f9fc',1)};
const LES=[-68,-412,97],lines_=(c,l,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';for(const p of l){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}};
// photographic print 480x620 with a white border; art drawn in tooth units through a window
const PW=480,PH=620,PK=.84,inPrint=(c,f)=>{c.save();c.beginPath();c.roundRect(-PW/2+26,-PH/2+26,PW-52,PH-124,5);c.clip();c.translate(10,200);c.scale(PK,PK);f(c);c.restore()};
const print=(cap,art,o)=>free(S,[-PW/2-4,-PH/2-4,PW/2+6,PH/2+8],c=>{cut(c,G.rrect(-PW/2,-PH/2,PW,PH,8),{color:'#fffdf8',to:'#e2dccf',lift:0,rough:.4,th:3});c.save();c.beginPath();c.roundRect(-PW/2+26,-PH/2+26,PW-52,PH-124,5);c.fillStyle='#e9e4da';c.fill();c.restore();if(art)inPrint(c,art);if(cap)txt(c,cap,0,PH/2-34,46,{color:'#2a1210',w:700,press:false})},{lift:16,tex:.4,res:1.2,...o});
{const tF=T('b6','snapshots')-.03,t1=T('b7')+.42,u0=T('b6'),tL=T('b6','lesion'),tM=T('b6','may'),tH=T('b6','have'),tBe=T('b6','been'),tTh=T('b6','there'),tB=T('b6','before'),tTr=T('b6','treatment');
 // the press camera comes up in front of the line-up
 const cam=blur(free(S,[-400,-370,330,420],c=>{
  strips&&cut(c,G.rrect(-262,-150,54,560,14),{color:'steel',cyl:'x',lift:0,rough:.1,th:3});for(let i=0;i<16;i++)line(c,[[-262,30+i*15],[-208,30+i*15]],{color:'#18233f',w:4,a:.55});
  cut(c,G.ellipse(-235,-210,136,136),{color:'steel',lift:12,rough:.2,th:3});for(const[r,a]of[[116,'#eef4fb'],[92,'#aebdd2'],[66,'#dfe8f3'],[36,'#8496b2']])cut(c,G.ellipse(-235,-210,r,r),{color:a,to:'#7384a0',lift:4,rough:.2});
  cut(c,G.rrect(-170,-120,470,520,26),{color:'#1c2540',to:'#090e1f',lift:16,rough:.6,th:4,paint:q=>{const r=rng(4);for(let i=0;i<2600;i++){q.fillStyle=r()>.5?'rgba(130,150,200,.10)':'rgba(0,0,0,.3)';q.beginPath();q.arc(-170+r()*470,-120+r()*520,1+r()*2.4,0,7);q.fill()}}});
  cut(c,G.rrect(-138,-88,406,440,14),{color:'#2a3558',to:'#131b35',lift:5,rough:.4});hole(c,G.rrect(-96,-44,322,300,8),{color:'#0a1020',to:'#1b2a50',depth:12,rough:.2,paint:q=>{foil(q,-96,-44,322,300,{a:.14})}});
  for(const[x,y]of[[-150,-100],[280,-100]])cut(c,G.ellipse(x,y,11,11),{color:'gold',lift:2,rough:0});cut(c,G.rrect(-120,-176,360,14,5),{color:'brass',lift:4,rough:.1});for(const x of[-112,222])cut(c,G.rect(x,-170,10,60),{color:'brass',lift:2,rough:.1});cut(c,G.rrect(120,-150,110,36,8),{color:'#3a4a78',to:'#1a2444',lift:5,rough:.3})},{x:690,y:1240,z:72,order:43,rot:-3,lift:30,t0:u0-.14,t1:tF+.02}),1.4);
 cam.from(u0-.14,{y:'+=760',rot:7},.6,'soft');
 const flash=S.dyn((c,t)=>{const k=t<tF?clamp((t-tF+.06)/.06):1-clamp((t-tF-.05)/.5);if(k<=0)return;const g=c.createRadialGradient(440,1010,20,440,1010,1500);g.addColorStop(0,`rgba(255,255,255,${k})`);g.addColorStop(.5,`rgba(255,250,236,${k*.96})`);g.addColorStop(1,`rgba(255,236,200,${k*.8})`);c.fillStyle=g;c.fillRect(-100,-100,1300,2200)},{hud:true,order:44.6});flash.t0=tF-.08;flash.t1=tF+.6;S.sfx(tF-.02,'snip',1);S.sfx(tF,'pop',1);
 const st=set(tF,t1,{order:1});
 st.add(free(S,[-160,470,1240,1500],c=>{const g=c.createLinearGradient(0,480,900,1450);g.addColorStop(0,'#6b4a3c');g.addColorStop(1,'#3a2a2a');c.fillStyle=g;c.fillRect(-160,470,1400,1030);const r=rng(6);for(let i=0;i<9;i++){cut(c,G.rect(-170,470+i*118,1420,112),{color:mix('#8a5f48','#6b4838',r()),to:'#4c342c',lift:4,rough:.8,paint:q=>{for(let k=0;k<16;k++){const y=474+i*118+r()*104;ml(q,[[...Array(12)].map((_,j)=>[-170+j*130,y+Math.sin(j*.9+k)*5])],{color:r()>.5?'#2c1a16':'#b98a68',w:1.4,a:.4})}}})}},{shadow:0,lift:0,res:.8,z:-60}));
 // developer tray, print still blank
 const tray=S.group({x:752,y:1022,rot:5});st.add(tray);
 tray.add(free(S,[-344,-430,352,440],c=>{cut(c,G.rrect(-336,-420,672,840,54),{color:'#f4f1ec',to:'#bdb4ac',lift:0,rough:.5,th:7});hole(c,G.rrect(-300,-384,600,768,38),{color:'#d8d0c8',to:'#a89c94',depth:20,rough:.3});for(const y of[-384,384])for(const x of[-240,240])dot(c,x,y,5,'#8d827a',.6)},{lift:26}));
 const pr=S.group({x:-8,y:-6,rot:-3});tray.add(pr);
 const blank=print('before treatment?',null,{lift:7}),im=print('',null,{lift:0,shadow:0});im.bake=once(()=>{const n=free(S,[-PW/2,-PH/2,PW/2,PH/2],c=>inPrint(c,q=>xray(q,{treated:false})),{shadow:0,res:1.2,tex:.3});S.nodes.pop();return n.bake()});
 const im2=print('',null,{lift:0,shadow:0});im2.bake=once(()=>{const n=free(S,[-PW/2,-PH/2,PW/2,PH/2],c=>inPrint(c,q=>xray(q,{treated:false,lesion:1})),{shadow:0,res:1.2,tex:.3});S.nodes.pop();return n.bake()});
 pr.add(blank,im,im2);im.from(tF+.5,{a:0},tL-tF-.2,'sine');im2.from(tH-.02,{a:0},.6,'sine');pr.sway({x:5,y:4,rot:.7,period:2.7});
 // liquid: ripples that pass over the paper
 const rip=S.dyn((c,t)=>{c.beginPath();c.roundRect(-300,-384,600,768,38);c.clip();c.fillStyle='rgba(255,226,214,.10)';c.fillRect(-300,-384,600,768);c.lineCap='round';for(let i=0;i<11;i++){const y=-370+i*76+Math.sin(t*1.2+i)*9;c.beginPath();for(let x=-300;x<=300;x+=20){const Y=y+Math.sin(x/64+t*1.7+i*1.3)*9+Math.sin(x/27-t*2.3+i)*2.6;x===-300?c.moveTo(x,Y):c.lineTo(x,Y)}c.lineWidth=2.4;c.strokeStyle='rgba(255,248,240,.42)';c.stroke();c.translate(0,3);c.lineWidth=2;c.strokeStyle='rgba(40,8,10,.22)';c.stroke();c.translate(0,-3)}});tray.add(rip);
 // the finished shot, out of the tray
 const A=print('on the scan',q=>xray(q,{lesion:1}),{x:272,y:948,rot:-7,z:14,lift:26});st.add(A);A.from(tF,{x:'-=60',rot:-15},.8,'soft').sway({rot:.4,period:5});
 // red string from the one lesion to the other
 const spot=(cx,cy,deg,u,v)=>{const a=deg*Math.PI/180,x=10+(LES[0]+u)*PK,y=200+(LES[1]+v)*PK;return[cx+x*Math.cos(a)-y*Math.sin(a),cy+x*Math.sin(a)+y*Math.cos(a)]},tc=(()=>{const a=5*Math.PI/180;return[752-8*Math.cos(a)+6*Math.sin(a),1022-8*Math.sin(a)-6*Math.cos(a)]})();
 const a0=spot(272,948,-7,74,-30),b0=spot(tc[0],tc[1],2,-84,-16),a1=spot(272,948,-7,0,0),b1=spot(tc[0],tc[1],2,0,0);
 for(const[p,t,sd]of[[a1,tL-.1,3],[b1,tH+.3,9]]){const R=LES[2]*PK*1.16,f=noise1(sd),rg=free(S,[-R-24,-R-24,R+24,R+24],c=>{const L=[];for(let i=0;i<=64;i++){const a=-1.9+i/64*(TAU*1.09),q=R*(1+f(i/9)*.05+i*.0009);L.push([Math.cos(a)*q*1.03,Math.sin(a)*q])}ml(c,[L],{color:'#ff2d22',w:9,taper:.3})},{x:p[0],y:p[1],shadow:0,lift:0,z:19,rot:-20});st.add(rg);rg.from(t,{s:1.35,a:0},.26,'out').sfx(t,'slide',.5)}
 const str=free(S,[100,640,900,1000],c=>{const p=sm([a0,[lerp(a0[0],b0[0],.35),Math.max(a0[1],b0[1])+54],[lerp(a0[0],b0[0],.7),Math.max(a0[1],b0[1])+48],b0]);ml(c,[p.map(([x,y])=>[x+3,y+7])],{color:'rgba(20,2,4,.5)',w:7});ml(c,[p],{color:'#ff3b2f',w:7,emboss:.5});for(let i=0;i<p.length;i+=2)dot(c,p[i][0],p[i][1]-1.4,1.7,'#ffb3a0',.8)},{shadow:0,lift:0,dir:'right',z:20});st.add(str);str.from(tTh-.1,{wipe:0},.5,'io').sfx(tTh-.05,'slide',.7);
 for(const[p,t]of[[a0,tTh-.16],[b0,tTh+.36]]){const pin=free(S,[-24,-24,30,30],c=>{cut(c,G.ellipse(0,0,19,19),{color:'gold',lift:0,rough:0,th:3});cut(c,G.ellipse(-2,-3,11,11),{color:'#fff0b8',to:'#e0a02e',lift:2,rough:0})},{x:p[0],y:p[1],z:22,lift:12});st.add(pin);pin.from(t,{s:2.4,a:0},.18,'in').sfx(t+.14,'tap',.7)}
 // safelight: everything goes red except the bright paper
 wash(tF,t1,x=>{x.fillStyle='#ff5a44';x.fillRect(0,0,1080,1920);pool(x,560,900,60,620,[[0,'#ffab94'],[1,'rgba(255,120,96,0)']]);const g=x.createRadialGradient(560,930,320,560,930,1000);g.addColorStop(0,'rgba(60,2,12,0)');g.addColorStop(1,'rgba(44,2,14,.92)');x.fillStyle=g;x.fillRect(0,0,1080,1920)},{order:44});
 // tongs, close to the lens
 const tongs=blur(free(S,[-70,-430,70,430],c=>{for(const d of[-1,1])cut(c,G.strip(sm([[d*10,-420],[d*20,-300],[d*46,0],[d*40,420]]),[22,40]),{color:'dark',lift:10,rough:.2,th:4,cyl:'x'});for(const d of[-1,1])cut(c,G.rrect(d*12-15,-424,30,64,12),{color:'#8c2f2a',to:'#3a0f14',lift:4,rough:.3})},{x:1146,y:1400,rot:-24,z:70,order:43,lift:34,t0:tF,t1}),1.8);tongs.from(tF+.1,{x:'+=260',y:'+=220'},.8,'soft').sway({rot:1,x:4,period:3});
 S.cam.to(tF-.01,{x:0,y:0,s:1.045},.01,'lin').to(tF+.02,{s:1},3.2,'sine');
}
// ---------- the stakeout. One block: ten windows in the tower, 33 x 12 = 396 below. A root in every window: 406 ----------
const TW=[...Array(10)].map((_,i)=>[540+(i%5-2)*62,i<5?764:874]),MW=[...Array(396)].map((_,i)=>[540+(i%33-16)*29.7,962+Math.floor(i/33)*31.6]);
// 30 of the 396, spread by chance; no two side by side
const BAD=(()=>{const r=rng(23),o=[];while(o.length<30){const i=Math.floor(r()*396),a=i%33,b=Math.floor(i/33);if(o.some(j=>Math.abs(j%33-a)<2&&Math.abs(Math.floor(j/33)-b)<2))continue;o.push(i)}return o})();
// a small root for a window: w wide, h tall, tip up. block = the canal ends in chalk half way
const winRoot=(c,w,h,block)=>{const o=G.svg(`M${-w*.36} ${h} C${-w*.42} ${h*.6} ${-w*.36} ${h*.24} ${-w*.14} ${h*.05} C${-w*.06} ${-h*.02} ${w*.08} ${-h*.02} ${w*.16} ${h*.05} C${w*.38} ${h*.24} ${w*.42} ${h*.6} ${w*.36} ${h}Z`),k=w/26;mc(c,o,{color:'#f7e6c0',to:'#c99b58',lift:2.2*k,rough:0,rim:.9});mc(c,G.offset(o,-3.4*k),{color:'#ecc98e',to:'#c08a48',lift:1.2*k,rough:0,rim:.6});if(block){mh(c,G.strip([[0,h],[0,h*.52]],[7*k,5*k]),{color:'#2a120e',depth:2*k,rough:0});ml(c,[[[0,h*.5],[1*k,h*.28],[0,h*.06]]],{color:'#6a3a1c',w:1*k,a:.9});for(const[x,y,r]of[[0,.5,3.6],[-1.6,.44,3],[1.8,.41,2.6],[0,.36,2.2]])mc(c,G.ellipse(x*k,h*y,r*k,r*k*.9),{color:'#fffaf0',to:'#cdbb98',lift:1*k,rough:0,rim:.8})}else{mc(c,G.strip([[0,h],[0,h*.12]],[6.4*k,2.6*k]),{color:'#ffa24e',to:'#dd6420',lift:1*k,rough:0,rim:.7})}};
const pane=(w,h,bad,block,res,lamp=['#ffd772','#e68d22'])=>once(()=>{const n=free(S,[-w/2-7,-h/2-7,w/2+7,h/2+9],c=>{const f=w/19,arch=block?w/2:2.4;cut(c,G.rrect(-w/2-3.4,-h/2-3.4,w+6.8,h+6.8,arch+3),{color:'#33406a',to:'#1a2447',lift:0,rough:.1,th:1.4});hole(c,G.rrect(-w/2,-h/2,w,h,arch),{color:bad?(block?'#5e1020':'#ff4a3a'):lamp[0],to:bad?(block?'#2a0612':'#8a0d20'):lamp[1],depth:2.4*Math.sqrt(f),rough:0,paint:q=>{const g=q.createRadialGradient(0,-h*.12,0,0,-h*.12,h*.72);g.addColorStop(0,bad?(block?'rgba(214,52,44,.5)':'rgba(255,150,120,.75)'):'rgba(255,246,196,.9)');g.addColorStop(1,'rgba(255,220,150,0)');q.fillStyle=g;q.fillRect(-w,-h,w*2,h*2);const rw=w*.66,rh=h*.62,ty=h*.5-rh;q.save();q.translate(0,ty);if(bad&&block){const R=rw*.6;q.translate(0,-R*.2);lesionSprite(R,7)(q);q.translate(0,R*.2)}else if(bad){const R=rw*.5;for(const[m,a,b]of[[1.2,'#4a0f16','#2a070d'],[1,'#d23a38','#8a1622'],[.68,'#ff8c74','#cf3f3e']])mc(q,G.ellipse(0,-R*.12,R*m,R*m*.96),{color:a,to:b,lift:1.4*Math.sqrt(f),rough:0,rim:.8})}winRoot(q,rw,rh,block);q.restore()}});if(!block){line(c,[[0,-h/2],[0,-h*.32]],{color:'#2a3560',w:1.2});}cut(c,G.rect(-w/2-4.6,h/2+1,w+9.2,3.4*Math.sqrt(f)),{color:'#5a6da6',to:'#2c3a68',lift:1.2,rough:0})},{res,tex:.25});S.nodes.pop();return n.bake()});
const B0=T('b7')-.08,W0=T('b7','followed')-.3,CUT=T('b9')+.5;
let mark,mkS=null;
const city=set(W0-.02,CUT,{order:2});
{const tCo=T('b7','cohort'),tSt=T('b7','started'),tHe=T('b7','healthy'),tFo=T('b7','followed'),tYe=T('b7','years'),z0=T('b8'),tOn=T('b8','only'),tHa=T('b8','had'),tA=T('b8','all'),tTen=T('b8','ten',1),tDe=T('b8','developed'),tLe=T('b8','lesions'),tFew=T('b8','few'),tOth=T('b8','others');
 // sky in layers, a moon that crosses it seven and a half times
 const sky=free(S,[-160,470,1240,1480],c=>{const g=c.createLinearGradient(0,480,0,1400);g.addColorStop(0,'#0a1236');g.addColorStop(.34,'#1b2f68');g.addColorStop(.62,'#5a5590');g.addColorStop(1,'#a87a78');c.fillStyle=g;c.fillRect(-160,470,1400,1010);const r=rng(14);for(let i=0;i<150;i++){const x=-160+r()*1400,y=480+r()*430;dot(c,x,y,.8+r()*1.9,r()>.7?'#ffe6a8':'#dfe8ff',.35+r()*.6)}const cl=(y,a,col,sd)=>{const f=noise1(sd),p=[];for(let x=-180;x<=1260;x+=18)p.push([x,y-Math.abs(f(x/150))*a-Math.abs(f(x/52+9))*a*.35]);cut(c,[[...p,[1260,1500],[-180,1500]]],{color:col,to:mix(col,'#0c1434',.5),lift:9,rough:.6,rim:1.3})};cl(820,110,'#263f7c',3);cl(905,100,'#1d3064',8)},{shadow:0,lift:0,res:.8,z:-160});
 city.add(sky);
 const u0=tFo-.12,u1=tYe+.44,AR=[...Array(8)].map((_,i)=>i<7?330+i*46:292),AT=i=>u0+(u1-u0)*(i/8.4);
 city.add(S.dyn((c,t)=>{c.lineCap='round';AR.forEach((r,i)=>{const p=E.sine(clamp((t-AT(i))/.42))*(i<7?1:.5);if(p<=0)return;const a0=Math.PI*1.02,a1=a0+Math.PI*.96*p;for(const[w,col,d]of[[5,'rgba(4,8,30,.55)',3],[2.6,'#f3cf7c',0]]){c.lineWidth=w;c.strokeStyle=col;c.globalAlpha=i<7?.62:.95;c.beginPath();c.arc(540,944+d,r,a0,a1);c.stroke()}})},{z:-130}));
 const moon=S.group({x:540,y:944-292,z:-130}),halo=S.glow({x:0,y:0,r:190,color:'#ffe9b0',a:.6}),disc=free(S,[-46,-46,46,46],c=>{cut(c,G.ellipse(0,0,40,40),{color:'#fff8dc',to:'#e6c67e',lift:0,rough:.4,th:2});for(const[x,y,r]of[[-13,-10,9],[10,7,12],[14,-16,5],[-14,16,6]])hole(c,G.ellipse(x,y,r,r*.9),{color:'#ead49c',depth:2,rough:.3})},{lift:14});moon.add(halo,disc);city.add(moon);
 moon.get=(g=>function(p,t){if(p!=='x'&&p!=='y')return g.call(this,p,t);let i=0;for(let k=0;k<8;k++)if(t>=AT(k))i=k;const q=E.sine(clamp((t-AT(i))/.42))*(i<7?1:.5),a=Math.PI*(1.02+.96*q);return p==='x'?540+Math.cos(a)*AR[i]:944+Math.sin(a)*AR[i]})(moon.get);
 // far blocks without a single light, so nothing but the data shines
 const far=(sd,y,col,z)=>free(S,[-160,480,1240,1480],c=>{const r=rng(sd);let x=-170;while(x<1240){const w=70+r()*110,h=r()*150;cut(c,[[[x,1480],[x,y-h],[x+w*.3,y-h],...(r()>.5?[[x+w*.34,y-h-34],[x+w*.6,y-h-34]]:[]),[x+w*.66,y-h],[x+w,y-h],[x+w,1480]]],{color:col,to:mix(col,'#070c22',.5),lift:7,rough:.4});for(let j=0;j<5;j++)for(let i=0;i<Math.floor(w/18)-1;i++)hole(c,G.rect(x+10+i*18,y-h+18+j*30,9,16),{color:mix(col,'#050a1c',.5),depth:1.6,rough:0});x+=w+4}},{lift:0,shadow:0,res:.8,z});
 city.add(far(5,850,'#1a2a5a',-120),far(9,890,'#101b42',-80));
 // the block: tower, two roof signs on scaffolds, twelve floors
 const block=free(S,[-30,664,1110,1480],c=>{
  cut(c,'M352 1000 L352 716 L380 716 L380 700 L420 700 L420 684 L660 684 L660 700 L700 700 L700 716 L728 716 L728 1000Z',{color:'#3f5390',to:'#1e2b57',lift:0,rough:.3,th:4});for(let i=0;i<5;i++)cut(c,G.rect(348+i*8,714+i*0,5,220),{color:'#5068aa',to:'#2a3a6e',lift:1.6,rough:.1});for(let i=0;i<5;i++)cut(c,G.rect(692+i*8,714,5,220),{color:'#5068aa',to:'#2a3a6e',lift:1.6,rough:.1});cut(c,G.rect(344,924,392,12),{color:'#c9973c',to:'#8a5c1a',lift:4,rough:.2});
  // brick courses
  const brick=(x0,y0,x1,y1)=>{const r=rng(x0+y0);for(let y=y0;y<y1;y+=6.4){line(c,[[x0,y],[x1,y]],{color:'#0c1433',w:.9,a:.32});for(let x=x0+((y/6.4)&1)*7;x<x1;x+=14)if(r()>.35)line(c,[[x,y],[x,y+6.4]],{color:'#0c1433',w:.8,a:.26})}};
  brick(392,712,688,920);
  cut(c,'M22 1480 L22 946 L1058 946 L1058 1480Z',{color:'#33457f',to:'#141e44',lift:9,rough:.3,th:4});brick(30,952,1050,1420);cut(c,G.rect(10,930,1060,20),{color:'#d2a046',to:'#8a5c1a',lift:6,rough:.2,th:3});for(let i=0;i<44;i++)cut(c,G.rect(18+i*24,950,12,9),{color:'#4d62a2',to:'#273768',lift:2,rough:0});for(const x of[22,1040])cut(c,G.rect(x,946,18,540),{color:'#4a5f9e',to:'#1c2850',lift:4,rough:.2});
  for(let j=0;j<12;j++)line(c,[[40,978.6+j*31.6],[1040,978.6+j*31.6]],{color:'#6b80bd',w:1.4,a:.4})},{lift:26,res:1.7,tex:.4});
 city.add(block);
 const scaf=x=>free(S,[-160,-20,160,60],c=>{for(let i=0;i<6;i++){const X=-140+i*56;line(c,[[X,-14],[X,34]],{color:'#0c1433',w:6});line(c,[[X,-14],[X,34]],{color:'#6a7db4',w:2.4});if(i<5){line(c,[[X,-10],[X+56,32]],{color:'#24325e',w:3});line(c,[[X+56,-10],[X,32]],{color:'#24325e',w:3})}}cut(c,G.rect(-152,-18,304,8),{color:'#7a8ec8',to:'#3a4c84',lift:3,rough:.1})},{x,y:900,lift:8,res:1.5});
 city.add(scaf(196),scaf(884));
 // windows: state per window is only light, dark or red
 const wT=pane(50,94,false,true,3.6),wTr=pane(50,94,true,true,3.6),wMs=[['#ffd772','#e68d22'],['#ffe7a0','#f0a836'],['#ffc65c','#d47718']].map(l=>pane(19,23,false,false,3.2,l)),wMr=pane(19,23,true,false,3.2);
 const rk=MW.map(([x,y],i)=>{const r=rng(i*7+3);return r()}),blit=(c,m,x,y,s=1)=>c.drawImage(m.face,x+m.x*s,y+m.y*s,m.w*s,m.h*s);
 const isBad=new Map(BAD.map((i,k)=>[i,k])),tLit=i=>W0-1+rk[i]*.5;
 city.add(S.dyn((c,t)=>{const gs=wMs.map(f=>f()),b=wMr(),A=c.globalAlpha,quiet=clamp((t-tFew+.1)/.4)*.34;MW.forEach(([x,y],i)=>{const on=clamp((t-tLit(i))/.12);const k=isBad.get(i),red=k===undefined?0:clamp((t-(tFew-.06+k/30*.5))/.1);if(red<1){blit(c,gs[Math.floor(rk[i]*97)%3],x,y);const dk=Math.max((1-on)*.86,quiet);if(dk>0){c.globalAlpha=A*dk;c.fillStyle='#0d1636';c.fillRect(x-9.5,y-11.5,19,23);c.globalAlpha=A}}if(red>0){c.globalAlpha=A*red;const s=1.12+.55*Math.max(0,1-(t-(tFew-.06+k/30*.5))/.3);blit(c,b,x,y,s);c.globalAlpha=A}});const G0=wT(),R0=wTr();TW.forEach(([x,y],i)=>{const tr=tA-.04+i*((tLe+.1-tA)/10),red=clamp((t-tr)/.09),on=1;if(red<1){blit(c,G0,x,y);if(on<1){c.globalAlpha=A*(1-on)*.86;c.fillStyle='#0d1636';c.fillRect(x-25,y-47,50,94);c.globalAlpha=A}}if(red>0){c.globalAlpha=A*red;blit(c,R0,x,y,1+.16*Math.max(0,1-(t-tr)/.3));c.globalAlpha=A}})
  // red light spills on to the bricks
  c.globalCompositeOperation='screen';for(const[list,f,R]of[[TW.map((p,i)=>[p,tA-.04+i*((tLe+.1-tA)/10)]),.34,74],[BAD.map((i,k)=>[MW[i],tFew-.06+k/30*.5]),.72,40]])for(const[[x,y],t0]of list)if(t>t0){const q=c.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(255,60,44,${f})`);q.addColorStop(1,'rgba(255,60,44,0)');c.fillStyle=q;c.fillRect(x-R,y-R,2*R,2*R)}c.globalCompositeOperation='source-over'},{}));
 city.add(S.glow({x:540,y:1130,r:640,color:'#ffb84a',a:.3}));
 // roof signs: number over a word
 const sign=(x,a,b,sub,fs=56)=>{const g=S.group({x,y:0});g.add(num(a,150,{y:704,res:1.5}),words(b,{size:fs,weight:700,y:sub?791:806,color:'#ffe2a0'}));if(sub)g.add(words(sub,{size:35,y:846,color:'enamel'}));city.add(g);return g};
 const s1=sign(198,'0.0','years','average follow-up'),s2=sign(884,'406','roots','');
 // years run up on the sign with the moon
 {const old=s1.kids[0],cn=S.counter({from:0,dp:1,size:150,weight:800,ls:-.035,color:'gold',lift:14,thick:4,tex:.3,lit:.2,y:704,paint:old.o.paint});s1.kids[0]=cn;S.nodes=S.nodes.filter(n=>n!==cn);cn.parent=s1;cn.to(u0,{v:7.5},u1-u0,'sine');for(let i=1;i<=7;i++)S.sfx(u0+(u1-u0)*Math.acos(1-2*i/7.5)/Math.PI,'tick',.5);S.sfx(u1,'thud',.6)}
 s2.from(T('b7','them')-.05,{s:1.3,a:0},.32,'back').sfx(T('b7','them')+.1,'tap',.6);
 s1.exit(z0-.02,{a:0,y:'-=30'},.22);s2.exit(z0+.02,{a:0,y:'-=30'},.22);
 const s3=sign(196,'10','of 10',''),s4=sign(888,'30','of 396 others','',50);s3.from(tFew-.34,{s:1.35,a:0},.34,'back').sfx(tFew-.22,'tap',.5);s4.from(tOth-.12,{s:1.35,a:0},.34,'back').sfx(tOth+.04,'drop',.7);
 // the marquee under the tower counts them
 const mq=S.group({x:540,y:962});mq.add(free(S,[-122,-27,122,29],c=>{cut(c,G.rrect(-116,-22,232,44,6),{color:'#c9973c',to:'#7c5216',lift:0,rough:.1,th:2});hole(c,G.rrect(-110,-17,220,34,4),{color:'#141c3e',to:'#070b1e',depth:3,rough:0});for(let i=0;i<20;i++)for(const y of[-19.5,19.5])dot(c,-107+i*11.26,y,1.9,'#fff0b4')},{lift:9,res:5}),num('10 of 10',34,{y:1,res:6,lift:2,thick:1}));city.add(mq);mq.from(tTen-.02,{y:'-=46',a:0},.34,'back').sfx(tTen+.16,'thud',.6).exit(tFew-.46,{y:'-=40',a:0},.2,'in');
 city.set(W0-.03,look(0,0,1.08)).to(W0,look(0,0,1),1.3,'sine');
 // night: darker edges
 wash(W0-.02,CUT,x=>{x.fillStyle='#fff';x.fillRect(0,0,1080,1920);const g=x.createRadialGradient(540,1010,330,540,960,960);g.addColorStop(0,'rgba(10,14,46,0)');g.addColorStop(1,'rgba(8,12,42,.84)');x.fillStyle=g;x.fillRect(0,0,1080,1920)});
 // he waits with them, close to the lens; the zoom to the tower leaves him behind
 const he=blur(gumshoe({x:846,y:1236,s:1,z:0,order:43}),1.6);he.t0=W0;he.t1=z0+.5;he.set(W0-.02,{x:846,y:1236}).sway({x:5,y:3,rot:.6,period:5}).to(z0-.02,{x:1420,y:1720,s:2.1},.46,'in');
 // in on the ten windows of the tower, through one of them, back out, then the whole block again
 city.to(z0+.04,look(0,-122,2.52),.62,'io').to(tHa-.3,look(TW[2][0]-540,TW[2][1]-960,27),.42,'in').to(tA-.42,look(0,-122,2.58),.46,'out').to(tA+.06,look(0,-122,2.52),1.1,'sine').to(tFew-.46,look(0,0,1),.72,'io');
 mark=S.dyn((c,t,n)=>{mkS=n._scr.slice()},{x:TW[2][0],y:TW[2][1]});city.add(mark);
}
// ---------- first the binoculars: three lit windows, a healthy tooth in each, bone tight round every root ----------
{const tY=T('b7','2026'),tC=T('b7','cohort'),tSt=T('b7','started'),tH=T('b7','healthy'),tAn=T('b7','and'),P=446,R=402,CX=[298,782],CY=984;
 // the outline of two joined lenses of radius R
 const uniR=R=>{const h=Math.sqrt(R*R-242*242),a=Math.atan2(h,242),o=[];for(let i=0;i<=60;i++){const t=a+i/60*(TAU-2*a);o.push([CX[0]+Math.cos(t)*R,CY+Math.sin(t)*R])}for(let i=0;i<=60;i++){const t=Math.PI+a+i/60*(TAU-2*a);o.push([CX[1]+Math.cos(t)*R,CY+Math.sin(t)*R])}return o},uni=uniR(R);
 const card=S.group({order:44.55});card.t0=B0;card.t1=W0+.6;
 const view=clipG([uni]);card.add(view);
 const pan=S.group({x:250,y:0});view.put(pan);
 const win=x=>dense(G.svg(`M${x-190} 1460 L${x-190} 790 C${x-190} 684 ${x-110} 634 ${x} 634 C${x+110} 634 ${x+190} 684 ${x+190} 790 L${x+190} 1460Z`)[0],9),X3=[-1,0,1].map(i=>540+i*P);
 const jaw=K.jaw(S,{x:540,y:1078,s:1.12,z:-60,upper:true,pulp:'red'});pan.add(jaw);
 // the lamps go on one after the other
 const on=[tY-.02,tC-.06,tH-.1];pan.add(S.dyn((c,t)=>{X3.forEach((x,i)=>{const u=t-on[i],k=u<0?1:u<.05?.35:u<.11?.8:Math.max(0,1-(u-.11)/.14)*.4;path(c,[win(x)]);if(k>0){c.fillStyle=`rgba(7,12,40,${.9*k})`;c.fill()}if(u>0){c.save();c.clip();const g=c.createRadialGradient(x,840,40,x,900,520);g.addColorStop(0,'rgba(255,224,150,.42)');g.addColorStop(1,'rgba(255,190,96,0)');c.globalCompositeOperation='overlay';c.fillStyle=g;c.fillRect(x-200,560,400,860);c.restore()}})},{}));on.forEach(t=>S.sfx(t,'snip',.45));
 pan.add(free(S,[-420,480,1500,1500],c=>{cut(c,[G.rect(-420,480,1920,1020)[0],...X3.map(win)],{color:'#2c3e78',to:'#131d42',lift:0,rough:.3,th:5,paint:q=>{const r=rng(8);for(let j=0;j<34;j++){const y=486+j*30;line(q,[[-420,y],[1500,y]],{color:'#080e26',w:3,a:.6});line(q,[[-420,y+3],[1500,y+3]],{color:'#5a70b4',w:1.2,a:.35});for(let x=-420+(j&1)*32;x<1500;x+=64){line(q,[[x,y],[x,y+30]],{color:'#080e26',w:3,a:.55});if(r()>.7){q.fillStyle=r()>.5?'rgba(120,140,220,.10)':'rgba(0,0,10,.22)';q.fillRect(x+2,y+3,60,25)}}}}});
  for(const x of X3){const o=win(x),s=soft(G.offset([o],16)[0],1);cut(c,[s,o],{color:'gold',lift:9,rough:.1,th:4});cut(c,[soft(G.offset([o],5)[0],1),o],{color:'#fff0bc',to:'#d79a34',lift:3,rough:0});cut(c,'M'+(x-34)+' 640 L'+x+' 592 L'+(x+34)+' 640 L'+(x+20)+' 662 L'+(x-20)+' 662Z',{color:'gold',lift:6,rough:.1,th:3})}},{res:1,lift:26}));
 pan.to(B0+.1,{x:70},tC-B0,'io').to(tC+.1,{x:-250},tH-tC+.25,'io');
 // housing, glass and range marks
 card.add(free(S,[-250,440,1330,1530],c=>{const O=uniR(R+124);
  cut(c,[O,uni],{color:'#18213f',to:'#070b1c',lift:0,rough:.3,th:4,rim:2.4,paint:q=>{for(const x of CX){for(const[d,w,col]of[[106,3,'rgba(150,170,226,.5)'],[96,2,'rgba(0,0,0,.6)'],[66,8,'rgba(4,7,20,.8)'],[60,1.6,'rgba(150,170,226,.35)']]){q.lineWidth=w;q.strokeStyle=col;q.beginPath();q.arc(x,CY,R+d,0,TAU);q.stroke()}q.lineWidth=2.4;q.strokeStyle='rgba(140,160,214,.28)';q.beginPath();for(let i=0;i<150;i++){const a=i/150*TAU;q.moveTo(x+Math.cos(a)*(R+72),CY+Math.sin(a)*(R+72));q.lineTo(x+Math.cos(a)*(R+92),CY+Math.sin(a)*(R+92))}q.stroke()}}});
  for(const[d,a,b]of[[30,'#1d274c','#0a1026'],[17,'#33406e','#141b38'],[6,'#8794bd','#3a466e']])cut(c,[soft(G.offset([uni],d)[0],1),uni],{color:a,to:b,lift:5,rough:0,th:2})},{res:.9,shadow:0,lift:0}));
 card.add(S.dyn(c=>{c.lineCap='round';for(const x of CX){for(const[r,a0,a1,w,al]of[[R-26,-2.5,-1.86,15,.17],[R-54,-2.42,-2.12,7,.13]]){c.strokeStyle=`rgba(214,230,255,${al})`;c.lineWidth=w;c.beginPath();c.arc(x,CY,r,a0,a1);c.stroke()}}path(c,[uni]);c.clip();for(const x of CX){const g=c.createRadialGradient(x,CY,R*.62,x,CY,R);g.addColorStop(0,'rgba(4,8,30,0)');g.addColorStop(1,'rgba(4,8,30,.62)');c.fillStyle=g;x<540?c.fillRect(-140,440,680,1100):c.fillRect(540,440,680,1100)}},{}));
 card.from(B0,{y:960},.44,'out').sfx(B0,'whoosh',.8).sway({x:5,y:4,rot:.25,period:3.6});
 card.to(W0,{y:1040,rot:-6},.5,'in').sfx(W0,'whoosh',.7);
}
// ---------- extreme close-up: the tip of a file, ten times the width of the stage, stopped dead by chalk ----------
{const z0=T('b8'),tHa=T('b8','had'),tCa=T('b8','canal'),tCo=T('b8',"couldn't"),tNe=T('b8','negotiated'),tA=T('b8','all'),v0=tHa-.24,v1=tA-.06;
 const pin=()=>{if(!mkS)return[[[0,0],[1,0],[1,1]]];const s=Math.hypot(mkS[0],mkS[1]),x=mkS[4],y=mkS[5],m=clamp((s-10)/8)*260;return[G.rrect(x-25*s-m,y-47*s-m,50*s+2*m,94*s+2*m,25*s+m)[0]]};
 const scr=clipG(pin,{hud:true,order:30});scr.t0=v0;scr.t1=v1;
 const big=S.group({x:560,y:960,rot:0,s:1});scr.put(big);
 // the picture arrives small, inside the window, and grows with it
 big.set(v0,{s:.5,rot:0}).to(v0,{s:1,rot:24},.42,'out').to(v0+.44,{s:1.07,rot:21.5},tA-.5-v0-.44,'sine').to(tA-.42,{s:.5,rot:0},.36,'in');
 // canal, in local units: y up is towards the root tip. cw = half width
 const cxl=y=>Math.sin(y/360)*26,cw=y=>lerp(70,116,clamp((y+120)/900)),edge=(d,y0=-80,sd=0)=>{const f=noise1(40+sd),a=[],b=[];for(let y=y0;y<=1010;y+=14){a.push([cxl(y)-cw(y)-d-f(y/70)*d*.16,y]);b.push([cxl(y)+cw(y)+d+f(y/80+40)*d*.16,y])}const top=[];const h=cw(y0)+d;for(let i=1;i<10;i++){const t=Math.PI+i/10*Math.PI;top.push([cxl(y0)+Math.cos(t)*h,y0+Math.sin(t)*h*.8])}return[...a.reverse(),...top,...b]};
 big.add(free(S,[-1010,-1010,1010,1010],c=>{const g=c.createLinearGradient(-900,0,900,0);g.addColorStop(0,'#a9793f');g.addColorStop(.5,'#e7c68a');g.addColorStop(1,'#9a6a34');c.fillStyle=g;c.fillRect(-1010,-1010,2020,2020);
  // growth lines, far out
  for(let k=0;k<15;k++){const d=330+k*46,f=noise1(k);for(const s of[-1,1])ml(c,[[...Array(48)].map((_,i)=>{const y=-1010+i*43;return[s*(d+cw(y))+cxl(y)*.6+f(i/7)*20,y]})],{color:k%3?'#6d431b':'#fbe9c4',w:k%3?2.2:3.4,a:.4})}
  // tubules: each one a cut channel, running out from the canal
  const r=rng(12);for(const s of[-1,1])for(let i=0;i<150;i++){const y=-900+i*13+r()*5,x0=s*(cw(y)+24+(y<-150?-60:0)),L=[];for(let j=0;j<=9;j++){const u=j/9;L.push([x0+s*u*880,y-u*110+Math.sin(u*TAU)*22+r()*2])}ml(c,[L],{color:i%2?'#6a3f17':'#fff1cf',w:i%2?2.6:2,a:i%2?.44:.5});}
  // stepped sheets down to the canal
  [[232,'#d9ab66','#ad7737'],[168,'#ecca8e','#c4914c'],[112,'#f6dfb0','#d8ab68'],[60,'#fdf0d0','#e9c78e']].forEach(([d,a,b],i)=>mh(c,[edge(d,-60-d*.3,i)],{color:a,to:b,depth:17-i*2,rough:1,lip:'rgba(255,250,232,.8)',paint:q=>{const R=rng(i+3);for(const s of[-1,1])for(let k=0;k<120;k++){const y=-240+k*11,x=cxl(y)+s*(cw(y)+8);ml(q,[[[x,y],[x+s*(d+20),y-18+R()*9]]],{color:k%2?'#7c4e1e':'#fffaf0',w:1.8,a:.42})}}}));
  // the canal: open below, then chalk
  mh(c,[edge(0,-20)],{color:'#2a120e',to:'#0d060c',depth:30,rough:.5,lip:'rgba(255,240,210,.9)',paint:q=>{const R=rng(21);for(let i=0;i<340;i++){const y=-90+R()*1080,x=cxl(y)+(R()*2-1)*cw(y);q.fillStyle=R()>.45?'rgba(150,78,56,.42)':'rgba(70,40,64,.6)';q.beginPath();q.ellipse(x,y,2+R()*8,1.5+R()*5,R()*3,0,7);q.fill()}for(let k=0;k<7;k++)M.vessels(q,{from:[cxl(980)+(k-3)*24,980],dir:-90+(k-3)*3,len:560+R()*260,w:5,color:k%2?'#7a1d28':'#5a2a3c',seed:k+3,depth:3,lift:0,a:.55})}});
  // what is left of the canal beyond: a hair
  const hair=[...Array(24)].map((_,i)=>{const y=-150-i*36;return[cxl(y)*.8+Math.sin(i*.8)*4,y]});ml(c,[hair],{color:'#fff3d6',w:19,a:.85,emboss:.3});ml(c,[hair],{color:'#38170f',w:7.5,a:.95,taper:.5});
  // chalk: stones with growth rings, packed into the lumen
  const st=[],R=rng(9);for(let i=0;i<900&&st.length<46;i++){const y=-205+R()*255,w=y<-60?lerp(24,74,clamp((y+205)/145)):78,x=cxl(y)+(R()*2-1)*w,q=16+R()*R()*44;if(st.every(p=>Math.hypot(p[0]-x,p[1]-y)>(p[2]+q)*.68))st.push([x,y,q])}
  mc(c,[G.blob(cxl(-70),-76,86,132,{seed:4,amp:.1})[0]],{color:'#d8c8a4',to:'#a89066',lift:8,rough:1});
  st.sort((a,b)=>a[2]-b[2]).forEach(([x,y,q],i)=>{mc(c,G.blob(x,y,q,q*.94,{seed:i,amp:.07}),{color:'#fffdf4',to:'#cdbd98',lift:9,rough:.5,rim:1.4});for(const u of[.74,.48,.24])ml(c,[[...G.blob(x,y,q*u,q*u*.94,{seed:i+3,amp:.08})[0],G.blob(x,y,q*u,q*u*.94,{seed:i+3,amp:.08})[0][0]]],{color:'#a58c5c',w:1.7,a:.6})})},{res:.95,shadow:0,lift:0,tex:.6}));
 // the file: a square wire twisted into flutes. Tip at 0,0, drawn once, then bent slice by slice
 const FL=980,fw=y=>y<70?lerp(5,37,Math.pow(y/70,.92)):lerp(37,76,(y-70)/FL);
 const wire=once(()=>{const n=free(S,[-96,-14,96,FL],c=>{const L=[],Rr=[];for(let y=0;y<=FL;y+=7){const q=fw(y)*(1+(y>60?.05*Math.sin(y/11):0));L.push([-q,y]);Rr.push([q,y])}const O=[[...L.reverse(),[-3,-7],[3,-7],...Rr]];cut(c,O,{color:'#7f90ac',to:'#38465f',lift:0,rough:0,th:3,cyl:'x'});c.save();path(c,O);c.clip();
   for(let y=78;y<FL+120;){const p=lerp(52,78,clamp(y/FL)),w=fw(clamp(y,0,FL))*1.12,s=(o,k)=>[...Array(13)].map((_,j)=>{const u=j/12;return[lerp(-w,w,u)*k,y+o+p*1.35*(u-.5)+Math.sin(u*TAU)*-p*.13]});const A=s(0,1),Z=s(p*.56,1).reverse();mc(c,[[...A,...Z]],{color:'#f4f8fd',to:'#93a4be',lift:6,rough:.1,rim:1.6,paint:q=>{const g=q.createLinearGradient(-w,0,w,0);g.addColorStop(0,'rgba(20,30,56,.62)');g.addColorStop(.22,'rgba(255,255,255,.1)');g.addColorStop(.4,'rgba(255,255,255,.85)');g.addColorStop(.56,'rgba(190,206,228,.1)');g.addColorStop(1,'rgba(16,24,50,.7)');q.fillStyle=g;q.fillRect(-120,y-120,240,300)}});ml(c,[s(p*.56,.98)],{color:'#1c2740',w:3.4,a:.75});y+=p}
   mc(c,'M0 -9 L-40 74 L-8 88 L4 40Z',{color:'#ffffff',to:'#c3cfe0',lift:2,rough:0,rim:1.2});mc(c,'M0 -9 L4 40 L-8 88 L42 66Z',{color:'#8e9fba',to:'#4d5d7a',lift:2,rough:0,rim:.8});c.restore()},{res:1.3,tex:.25});S.nodes.pop();return n.bake()});
 const shade=once(()=>{const f=wire().face,c=createCanvas(Math.ceil(f.width/4),Math.ceil(f.height/4)),x=c.getContext('2d');x.filter='blur(3px)';x.drawImage(f,0,0,c.width,c.height);x.filter='none';x.globalCompositeOperation='source-in';x.fillStyle='#0a0510';x.fillRect(0,0,c.width,c.height);return c});
 const bend=t=>{const q=(a,h,d)=>{const u=t-a;return u<0?0:u<.07?h*(u/.07):h*(d+(1-d)*Math.exp(-(u-.07)*5)*Math.cos((u-.07)*26))};return q(tCo+.02,-30,0)+q(tNe+.02,44,.55)};
 const fl=S.dyn((c,t)=>{const m=wire(),sd=shade(),b=bend(t),k=m.face.width/m.w,H=8,A=c.globalAlpha;for(const[im,sc,dx,dy,a]of[[sd,k/4,20,22,.62],[m.face,k,0,0,1]]){c.globalAlpha=A*a;for(let y=m.y;y<m.y+m.h;y+=H){const u=clamp(y/760),o=Math.sin(u*Math.PI)*b+cxl(fl.yy+y)*(.8-.8*0);const sh=Math.min(H,m.y+m.h-y);c.drawImage(im,0,(y-m.y)*sc,m.w*sc,sh*sc,m.x+o+dx,y+dy,m.w,sh+.7)}}c.globalAlpha=A},{x:0,y:560});fl.yy=560;
 fl.get=(g=>function(p,t){const v=g.call(this,p,t);if(p==='y')fl.yy=v;return v})(fl.get);
 big.add(fl);fl.set(v0,{y:640}).to(tCa-.16,{y:62},tCo-tCa+.16,'in').to(tCo+.12,{y:150},.26,'out').to(tNe-.16,{y:58},.18,'in').to(tNe+.3,{y:64},.6,'soft');
 S.sfx(tCo,'thud',.9);S.sfx(tNe+.02,'thud',1);S.sfx(tCa-.1,'slide',.6);
 // chalk dust at each blow
 big.add(S.dyn((c,t)=>{for(const[h,sd,n]of[[tCo+.02,3,34],[tNe+.02,8,54]]){const u=t-h;if(u<0||u>1.1)continue;const r=rng(sd);for(let i=0;i<n;i++){const a=Math.PI*(.08+.84*r()),v=140+r()*420,x=cxl(40)+Math.cos(a)*v*u*.36*(1.4-u),y=40+Math.sin(a)*v*u*.5+u*u*260,q=(2+r()*8)*(1-u*.4);c.globalAlpha=clamp(1.1-u);c.fillStyle='rgba(20,8,10,.5)';c.beginPath();c.ellipse(x+3,y+4,q,q*.8,i,0,7);c.fill();c.fillStyle=r()>.3?'#fffaf0':'#dccba4';c.beginPath();c.ellipse(x,y,q,q*.8,i,0,7);c.fill()}}},{}));
 // light: warm on the tip, dark at the rim of the window
 const lt=wash(v0,v1,x=>{x.fillStyle='#fff';x.fillRect(0,0,1080,1920);const g=x.createRadialGradient(560,900,170,560,950,800);g.addColorStop(0,'rgba(22,10,34,0)');g.addColorStop(.55,'rgba(22,10,34,.34)');g.addColorStop(1,'rgba(14,6,30,.95)');x.fillStyle=g;x.fillRect(0,0,1080,1920)},{order:31});S.nodes=S.nodes.filter(n=>n!==lt);scr.put(lt);
}
// ---------- the same tooth once more, on a CBCT screen: the same dark canal, and whole bone round it ----------
{const c0=T('b9')-.04,tIn=T('b9','in'),t22=T('b9','2022'),tMa=T('b9','many'),tRo=T('b9','roots'),tUn=T('b9','unfilled'),tM2=T('b9','mb2'),tLo=T('b9','looked'),tHe=T('b9','healthy'),tW=T('b9','weigh'),Z=2.42,TX=560,TY=1752,out=tW-.36;
 const line_=t=>lerp(540,1500,E.io(clamp((t-c0)/.62))),scr=clipG(t=>[G.rect(-200,480,1480,line_(t)-480)[0]],{hud:true,order:33});scr.t0=c0;scr.t1=out+.62;S.sfx(c0,'slide',.9);
 const pic=S.group({x:540,y:960,s:1.07});scr.put(pic);pic.to(c0,{s:1},tW-c0,'sine');
 const slice=cs=>free(S,[-700,-480,700,560],c=>{c.save();c.translate(TX-540,TY-960);c.scale(Z,Z);boneArt(c);toothArt(c,cs,()=>{});c.restore();
  // everything in one colour: silver blue, a little darker in the marrow
  c.save();c.globalCompositeOperation='color';c.fillStyle='#5f97dc';c.fillRect(-700,-480,1400,1040);c.globalCompositeOperation='multiply';c.fillStyle='#b9d2f2';c.fillRect(-700,-480,1400,1040);c.restore();
  // fillings are the whitest thing on a scan
  c.save();c.translate(TX-540,TY-960);c.scale(Z,Z);for(const q of[MB1,PAL_]){const r=rod(q.pts,q.w.map(v=>v*.93),.045);c.save();c.shadowColor='rgba(225,242,255,.9)';c.shadowBlur=26;mc(c,r,{color:'#ffffff',to:'#dfeaf8',lift:2,rough:.1,rim:1.2});c.restore();ml(c,[sm(q.pts).map(([x,y])=>[x+q.w[0]*.12,y])],{color:'#a9bed8',w:1.4,a:.5,taper:.4})}
  if(cs.length>2){const r=rod(MB2.pts,MB2.w.map(v=>v*.98),.012);mh(c,r,{color:'#040711',to:'#0c1424',depth:9,rough:0,lip:'rgba(200,228,255,.7)'})}c.restore()},{res:.95,shadow:0,lift:0,tex:.4});
 // scrolling through the slices: the second facial canal comes into view on the word
 const s1=slice([MB1,PAL_]),s2=slice([MB1,MB2,PAL_]);pic.add(s1,s2);s2.from(tUn-.12,{a:0},.34,'sine');
 const loc=([x,y])=>[(x*Z+TX-540),(y*Z+TY-960)];
 // cross lines slide to the root tip
 const HX=-46*Z+TX-540,HY=-300*Z+TY-960;
 const cr=S.dyn((c,t,n)=>{const u=E.io(clamp((t-tIn)/.7)),v=E.io(clamp((t-tUn+.3)/.5)),X=lerp(lerp(420,-330,u),HX,v),Y=lerp(-260,HY+60,u);c.lineWidth=2;c.strokeStyle='rgba(120,214,255,.55)';c.beginPath();c.moveTo(X,-480);c.lineTo(X,560);c.moveTo(-700,Y);c.lineTo(700,Y);c.stroke();c.strokeStyle='rgba(190,240,255,.9)';c.lineWidth=3;c.beginPath();c.arc(X,Y,24,0,TAU);c.stroke();c.lineWidth=2;c.strokeStyle='rgba(150,222,255,.6)';c.beginPath();for(let i=0;i<34;i++){const y=-330+i*22;c.moveTo(-520,y);c.lineTo(-520+(i%5?10:22),y)}c.stroke()},{});pic.add(cr);cr.exit(tLo-.1,{a:0},.25);
 // ring round the dark canal
 const rg=free(S,[-560,-480,0,560],c=>{const s=rod(MB2.pts,[58,33],.0).map(p=>p.map(loc)),o=[...s,...G.offset(s,-7)];c.save();c.shadowColor='rgba(255,200,84,1)';c.shadowBlur=26;cut(c,o,{color:'gold',lift:0,rough:.1,th:1.6});c.restore();cut(c,o,{color:'gold',lift:0,rough:.1,th:1.6})},{shadow:0,res:1});pic.add(rg);rg.from(tM2-.1,{a:0,s:1.08},.26,'back').sfx(tM2-.06,'tick',.6);
 // light runs round the unbroken bone line
 const ld=dense(off(BODY,16),3),L0=ld.map((p,i)=>[p,i]).filter(([p])=>p[1]<-168&&p[0]<30),st=L0.findIndex(([p,i],k)=>k&&i-L0[k-1][1]>3),LD=(st>0?[...L0.slice(st),...L0.slice(0,st)]:L0).map(([p])=>loc(p));if(LD[0][0]>LD[LD.length-1][0])LD.reverse();
 pic.add(trace(LD,tHe-.12,.75,{w:6}));S.sfx(tHe-.1,'slide',.6);
 // readout: 100 notches, 37 of them lit
 const pan=S.group({x:822,y:1068});scr.put(pan);pan.from(tMa-.2,{x:'+=420'},.5,'out').sfx(tMa-.18,'slide',.5);
 pan.add(free(S,[-236,-226,236,240],c=>{c.save();c.globalAlpha=.9;cut(c,G.rrect(-224,-214,448,440,14),{color:'#0f1c3c',to:'#070d22',lift:0,rough:.2,th:2});c.restore();line(c,[...G.rrect(-214,-204,428,420,9)[0],G.rrect(-214,-204,428,420,9)[0][0]],{color:'#7fd2ff',w:2,a:.7});for(let i=0;i<100;i++)hole(c,G.rect(-198+i*3.98,30,2.6,i%10?36:46),{color:'#22355f',depth:1,rough:0})},{lift:26,res:1.5}));
 const lit37=tRo-.08,n37=count(196,{y:-82});n37.to(tMa-.02,{v:37},tUn-tMa,'out');pan.add(n37);
 pan.add(S.dyn((c,t)=>{const n=Math.round(37*E.out(clamp((t-tMa+.02)/(tUn-tMa))));for(let i=0;i<n;i++){c.fillStyle='#ffd15e';c.fillRect(-198+i*3.98,30,2.7,i%10?36:46)}},{}));S.sfx(tUn-.05,'drop',.6);
 const l1=words('unfilled MB2,',{size:42,y:118}),l2=words('healthy on CBCT',{size:42,y:170});pan.add(l1,l2);l1.from(tM2-.1,{y:'+=20',a:0},.28);l2.from(tHe-.12,{y:'+=20',a:0},.28);
 // cold light, dark edges
 const lt=wash(c0,out+.62,x=>{x.fillStyle='#fff';x.fillRect(0,0,1080,1920);const g=x.createRadialGradient(420,900,250,470,960,860);g.addColorStop(0,'rgba(3,8,26,0)');g.addColorStop(1,'rgba(3,8,26,.9)');x.fillStyle=g;x.fillRect(0,0,1080,1920)},{order:33.1});S.nodes=S.nodes.filter(n=>n!==lt);scr.put(lt);scr.put(...[pan].map(p=>p)); // the readout sits above the shade
 // the scan line itself
 const sl=S.dyn((c,t)=>{const y=line_(t);if(y>1420)return;const g=c.createLinearGradient(0,y-150,0,y+16);g.addColorStop(0,'rgba(120,220,255,0)');g.addColorStop(.88,'rgba(150,230,255,.42)');g.addColorStop(.9,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(150,230,255,0)');c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(0,y-150,1080,166);c.globalCompositeOperation='source-over'},{hud:true,order:44.6});sl.t0=c0;sl.t1=c0+.66;
 // the screen drops out of the picture
 scr.to(out,{y:1080,rot:3},.44,'in').sfx(out,'whoosh',.8);
}
// ---------- the scales: three things to weigh, and a verdict that is never passed ----------
{const tW=T('b9','weigh'),tS=T('b9','symptoms'),tH=T('b9','healing'),tR=T('b9','restorability'),tB=T('b9','before'),tRe=T('b9','retreat'),q0=tW-.2,q1=T('b10')+.55;
 const ct=set(q0,q1,{order:4});ct.set(q0,look(0,26,1.05)).to(q0,look(0,0,1),q1-q0,'sine');
 ct.add(free(S,[-160,470,1240,1480],c=>{const g=c.createLinearGradient(0,470,0,1400);g.addColorStop(0,'#3a1a1c');g.addColorStop(1,'#1c0c14');c.fillStyle=g;c.fillRect(-160,470,1400,1010);
  const grain=(q,x0,y0,x1,y1,sd)=>{const r=rng(sd),f=noise1(sd);for(let i=0;i<(x1-x0)/7;i++){const x=x0+r()*(x1-x0);ml(q,[[...Array(14)].map((_,j)=>[x+f(j*.6+i)*7,lerp(y0,y1,j/13)])],{color:r()>.5?'#1a0a0e':'#a8654a',w:1+r()*1.6,a:.12+r()*.24})}};
  // tall panels between pilasters
  for(const[x,w]of[[-150,250],[130,250],[410,260],[700,250],[980,250]]){cut(c,G.rect(x-14,470,w+28,850),{color:'#6e3426',to:'#451d1c',lift:6,rough:.4,paint:q=>grain(q,x-14,470,x+w+14,1320,x+400)});hole(c,G.rrect(x+16,520,w-32,320,8),{color:'#57271f',to:'#34141a',depth:9,rough:.3,paint:q=>grain(q,x+16,520,x+w-16,840,x+7)});cut(c,G.rrect(x+38,542,w-76,276,6),{color:'#7c3d2b',to:'#4c211e',lift:7,rough:.4,paint:q=>grain(q,x+38,542,x+w-38,818,x+77)});hole(c,G.rrect(x+16,872,w-32,410,8),{color:'#57271f',to:'#34141a',depth:9,rough:.3,paint:q=>grain(q,x+16,872,x+w-16,1282,x+17)});cut(c,G.rrect(x+38,894,w-76,366,6),{color:'#7c3d2b',to:'#4c211e',lift:7,rough:.4,paint:q=>grain(q,x+38,894,x+w-38,1260,x+87)});for(const[a,b,h]of[[x+46,550,260],[x+46,902,350]])ml(c,[[[a,b],[a+w-92,b],[a+w-92,b+h],[a,b+h],[a,b]]],{color:'#e0a848',w:2.4,a:.75})}
},{res:.95,shadow:0,lift:0,z:-60}));
 // light through a blind: warm slats across wall and scales
 const bal=K.balance(S,{x:540,y:1122,s:1.165});ct.add(bal);
 ct.add(free(S,[-170,1284,1250,1500],c=>{const grain=(q,x0,y0,x1,y1,sd)=>{const r=rng(sd);for(let i=0;i<46;i++)ml(q,[[...Array(12)].map((_,j)=>[-170+j*130,y0+r()*(y1-y0)])],{color:r()>.5?'#2a0f12':'#c07a56',w:1.6,a:.22})};
  cut(c,G.rect(-170,1292,1420,220),{color:'#4a1f1e',to:'#1c0a10',lift:0,rough:.4,paint:q=>grain(q,0,1340,0,1480,4)});cut(c,G.rect(-170,1290,1420,44),{color:'#a65f40',to:'#5e2a22',lift:12,rough:.5,th:4,paint:q=>grain(q,0,1292,0,1332,3)});cut(c,G.rect(-170,1288,1420,6),{color:'gold',lift:0,rough:.2})},{lift:30,res:.95,z:14}));
 const slats=(q,g=0)=>{for(let i=0;i<9;i++){const y=560+i*104;q.beginPath();q.moveTo(-60,y+150-g);q.lineTo(1140,y-70-g);q.lineTo(1140,y-10+g);q.lineTo(-60,y+210+g);q.closePath();q.fill()}};
 wash(q0,q1,x=>{x.fillStyle='#fff';x.fillRect(0,0,1080,1920);const d=createCanvas(270,480),q=d.getContext('2d');q.scale(.25,.25);q.fillStyle='rgba(18,8,34,.6)';q.fillRect(0,0,1080,1920);q.globalCompositeOperation='destination-out';q.filter='blur(5px)';q.fillStyle='rgba(0,0,0,.92)';slats(q);q.filter='none';q.globalCompositeOperation='source-over';const g=q.createRadialGradient(540,940,300,540,960,900);g.addColorStop(0,'rgba(18,8,34,0)');g.addColorStop(1,'rgba(12,4,22,.72)');q.fillStyle=g;q.fillRect(0,0,1080,1920);x.drawImage(d,0,0,1080,1920)},{order:43.5});
 wash(q0,q1,x=>{x.fillStyle='#808080';x.fillRect(0,0,1080,1920);x.filter='blur(4px)';x.fillStyle='rgb(222,196,150)';slats(x,2);x.filter='none';pool(x,540,900,0,560,[[0,'rgba(255,232,190,.3)'],[1,'rgba(255,232,190,0)']])},{mode:'overlay',order:43.6});
 // right pan: the tooth, and the question cut into the brass
 const L=bal.parts.left,Rr=bal.parts.right;
 const tt=K.tooth(S,{kind:'upperMolar',x:0,y:200-298*.42,s:.42,z:2,pulp:'orange'});Rr.add(tt);
 Rr.add(free(S,[-118,-34,118,40],c=>cut(c,G.rrect(-108,-29,216,58,14),{color:'#24407c',to:'#13234a',lift:6,th:3,rough:.3}),{y:236,lift:6,res:2}));Rr.add(S.text('Retreat?',{size:42,weight:800,color:'#fff3d6',y:236,lift:1.5,thick:1,res:2.4}));
 bal.tilt(q0-.01,8.5,.01);
 // left pan: three weights
 const weight=(w,c0_,c1)=>free(S,[-122,-74,122,8],c=>{cut(c,G.rrect(-34,-72,68,18,8),{color:c0_,to:c1,lift:0,rough:.1,th:3});cut(c,'M-104 -60 L104 -60 L114 0 L-114 0Z',{color:c0_,to:c1,lift:4,rough:.2,th:4,paint:q=>{const f=q.createLinearGradient(-110,0,110,0);f.addColorStop(0,'rgba(40,16,0,.4)');f.addColorStop(.26,'rgba(255,252,230,.66)');f.addColorStop(.4,'rgba(255,252,230,.08)');f.addColorStop(.8,'rgba(40,16,0,.1)');f.addColorStop(1,'rgba(40,16,0,.46)');q.fillStyle=f;q.fillRect(-120,-70,240,80)}});line(c,[[-104,-52],[104,-52]],{color:'#fff2c4',w:1.4,a:.7});txt(c,w,0,-16,w.length>10?33.5:38,{color:'#241006',w:800})},{res:2.2,lift:10,z:3});
 [['Symptoms',tS,'#f0c258','#b07a22'],['Healing',tH,'#e9ecf2','#8e9ab0'],['Restorability',tR,'#e89a68','#a4552e']].forEach(([w,t,a,b],i)=>{const n=weight(w,a,b);n.o.y=0;L.add(n);n.set(0,{y:206-i*61});n.from(t-.3,{y:'-=620',rot:i%2?7:-7},.3,'in').sfx(t-.02,'thud',.7+i*.12);bal.tilt(t-.02,[4.6,1.6,-.6][i],.75);n.to(t,{sy:.94},.05,'out').to(t+.05,{sy:1},.3,'soft')});
 // it hangs, and does not settle
 bal.tilt(tB,1.5,.7);bal.tilt(tB+.72,-.9,.8);bal.tilt(tB+1.5,.6,.8);
 // the gavel stays up, close to the lens
 const gv=blur(free(S,[-190,-90,330,330],c=>{c.save();c.rotate(.62);cut(c,G.rrect(40,-17,330,34,15),{color:'#5a2a22',to:'#1c0a12',lift:6,rough:.2,cyl:'y'});c.restore();c.save();c.rotate(.62-Math.PI/2);cut(c,G.rrect(-138,-62,276,124,20),{color:'#6e3426',to:'#260e16',lift:14,rough:.3,cyl:'y',th:4});for(const x of[-96,78])cut(c,G.rect(x,-66,18,132),{color:'#c9973c',to:'#6a4418',lift:3,rough:.1,cyl:'y'});c.restore()},{x:1062,y:1196,s:.84,z:84,order:43.7,lift:34,t0:q0,t1:q1}),2.6);gv.from(q0+.1,{x:'+=300',y:'+=180',rot:18},.8,'soft').sway({rot:2.2,y:6,period:3.2}).exit(T('b10')-.1,{x:'+=320',y:'+=200'},.4,'in');
}
// ---------- under the microscope: find the second canal before anything is filled ----------
{const m0=T('b10')-.12,tBt=T('b10','better'),tFi=T('b10','find'),tM2=T('b10','mb2'),tFir=T('b10','first'),tUn=T('b10','under'),tMg=T('b10','magnification'),tBe=T('b10','before'),tOb=T('b10','obturate'),CX=540,CY=985,RF=590;
 const ph=t=>E.io(clamp((t-m0)/.62)),R=t=>lerp(0,RF,ph(t)),cx=t=>lerp(894,CX,ph(t)),cy=t=>lerp(900,CY,ph(t));
 // barrel of the eyepiece
 const bar=S.dyn((c,t)=>{const r=R(t);if(r<2)return;const w=ph(t);c.beginPath();c.arc(cx(t),cy(t),r+40+w*1400,0,TAU);c.arc(cx(t),cy(t),r,0,TAU,true);c.fillStyle='#04060f';c.fill('evenodd');for(const[d,wd,col]of[[34,16,'#141c38'],[20,14,'#2a3762'],[8,12,'#0c1228'],[3,5,'#d9a74a']]){c.lineWidth=wd*Math.min(1,.4+w);c.strokeStyle=col;c.beginPath();c.arc(cx(t),cy(t),r+d,0,TAU);c.stroke()}},{hud:true,order:36});bar.t0=m0;S.sfx(m0,'whoosh',.9);
 const fld=clipG(t=>[G.ellipse(cx(t),cy(t),Math.max(.5,R(t)),Math.max(.5,R(t)))[0]],{hud:true,order:36.1});fld.t0=m0;
 // rubber dam, stretched tight round the tooth
 fld.put(free(S,[-60,360,1140,1620],c=>{cut(c,G.rect(-70,350,1220,1280),{color:'#3568b4',to:'#1c3a78',lift:0,rough:.2,paint:q=>{const r=rng(3);for(let i=0;i<64;i++){const a=i/64*TAU+r()*.05;ml(q,[[...Array(6)].map((_,j)=>{const d=380+j*90;return[560+Math.cos(a+j*.012)*d,985+Math.sin(a+j*.012)*d]})],{color:i%2?'#122858':'#7fa8e6',w:3+r()*5,a:.35,emboss:.4,taper:.6})}}})},{shadow:0,lift:0,res:.8}));
 const occ=S.group({x:598,y:1012,s:1.42,rot:-6});fld.put(occ);
 const oc=K.occlusal(S,{x:0,y:0,s:1,upper:true,canals:4,access:true});occ.add(oc);
 occ.to(m0,{s:1.5,rot:-3},tUn-m0,'sine');
 // the shelf of dentin that hides the second canal, worn away in three bites
 const SH=[['M-206 -58 C-186 -66 -160 -60 -136 -56 C-108 -50 -94 -34 -96 -12 C-98 12 -110 28 -132 34 C-152 38 -168 34 -178 26 C-190 4 -200 -28 -206 -58Z','#d8ae70','#a97838'],['M-204 -54 C-184 -58 -160 -52 -142 -46 C-118 -40 -108 -28 -110 -10 C-112 8 -124 20 -142 23 C-158 26 -170 22 -178 14 C-190 -8 -198 -30 -204 -54Z','#e9c98e','#c39250'],['M-200 -50 C-180 -50 -164 -44 -150 -38 C-130 -32 -124 -22 -126 -10 C-128 2 -138 10 -152 11 C-166 12 -174 8 -180 0 C-190 -16 -196 -32 -200 -50Z','#f6e2b8','#dab377']];
 const sh=SH.map(([d,a,b],i)=>{const n=free(S,[-214,-74,-80,46],c=>{cut(c,d,{color:a,to:b,lift:0,rough:1.2,th:1.6,paint:q=>{const r=rng(i+2);for(let k=0;k<70;k++)ml(q,[[[-210+k*2,-70],[-196+k*2+r()*6,46]]],{color:k%2?'#8a5a26':'#fff4d8',w:.6,a:.3});for(let k=0;k<40;k++)dot(q,-206+r()*120,-60+r()*100,.6+r()*1.2,'#8a5a26',.5)}})},{res:3,lift:5-i,shadow:1});occ.add(n);return n});
 const bite=[tFi+.02,tFi+.26,tM2+.22];[2,1,0].forEach((k,i)=>{sh[k].to(bite[i],{s:.55,a:0,x:-18,y:-6},.24,'in');S.sfx(bite[i]+.04,'snip',.5)});
 const us=K.ultrasonicTip(S,{x:-118,y:-22,s:.62,rot:46});occ.add(us);us.from(tBt-.1,{x:'+=420',y:'-=420'},.62,'soft').to(bite[0]-.04,{x:-146,y:-26},.2,'io').to(bite[1]-.04,{x:-122,y:-8},.2,'io').to(bite[2]-.06,{x:-134,y:-30},.24,'io').to(bite[2]+.4,{x:300,y:-440},.5,'in');us.buzz&&us.buzz(bite[0]-.1,bite[2]+.3);
 // dentin dust
 occ.add(S.dyn((c,t)=>{bite.forEach((h,j)=>{const u=t-h;if(u<0||u>.9)return;const r=rng(j+5);for(let i=0;i<26;i++){const a=r()*TAU,v=20+r()*74,q=(.8+r()*2.2)*(1-u*.6);c.globalAlpha=clamp(1.1-u*1.2);c.fillStyle=r()>.4?'#fff3d4':'#c99a5c';c.beginPath();c.ellipse(-138+Math.cos(a)*v*(1-Math.exp(-u*4)),-16+Math.sin(a)*v*(1-Math.exp(-u*4)),q,q*.8,i,0,7);c.fill()}})},{}));
 // where to look: beside the line from MB1 to the palatal canal
 const D0=[...Array(20)].map((_,i)=>{const u=.169+i*.0413;return[lerp(-168,-52,u),lerp(-92,132,u)]}).filter(([x,y])=>Math.hypot(x+168,y+92)>37&&Math.hypot(x+138,y+14)>40.5&&Math.hypot(x+52,y-132)>47);
 occ.add(S.dyn((c,t)=>{D0.forEach(([x,y],i)=>{const k=clamp((t-tMg-.55-i*.035)/.12);if(!k)return;for(const[d,r,col]of[[1.2,2.9*k,'rgba(40,16,6,.6)'],[0,2.5*k,'#ffd968'],[-.6,1*k,'#fff6cf']]){c.fillStyle=col;c.beginPath();c.arc(x+d,y+d,r,0,7);c.fill()}})},{}));
 // gold ring on the find
 const rg=free(S,[-60,-60,60,60],c=>{const o=ringS(0,0,38,32);c.save();c.shadowColor='rgba(255,200,84,1)';c.shadowBlur=30;cut(c,o,{color:'gold',lift:0,rough:.1,th:1.6});c.restore();cut(c,o,{color:'gold',lift:0,rough:.1,th:1.4})},{x:-138,y:-14,res:3,shadow:0});occ.add(rg);rg.from(tFir-.2,{s:2.1,a:0},.32,'back').sfx(tFir-.05,'drop',.8);
 // the turret clicks: closer
 occ.to(tMg-.1,{x:628,y:960,s:2.42,rot:0},.55,'io').sfx(tMg+.02,'tick',1).sfx(tMg+.1,'whoosh',.5);
 // orifices: fill colour rises in each, the second facial canal with the rest
 const O=[[-168,-92,21],[86,-78,20],[-52,132,28],[-138,-14,13]];O.forEach(([x,y,r],i)=>{const g=free(S,[-34,-34,34,34],c=>{cut(c,G.blob(0,0,r,r*.92,{seed:i,amp:.03}),{color:'#ffab5c',to:'#dc641f',lift:0,rough:.3,th:1.6});cut(c,G.blob(-1,-1,r*.62,r*.56,{seed:i+4,amp:.04}),{color:'#ffc48a',to:'#f08436',lift:2,rough:.2});line(c,[[-r*.5,-r*.42],[-r*.1,-r*.62]],{color:'#fff4dc',w:2.4,a:.9})},{x,y,res:3.4,lift:2});occ.add(g);const t=tOb+.02+i*.14;g.from(t,{s:.2,a:0},.26,'back').sfx(t+.05,'pop',.45+i*.1)});
 // three labels on the calm floor
 const lab=(s,x,y,o={})=>{const n=S.text(s,{size:58,weight:800,color:'enamel',ls:-.02,lift:7,thick:2,res:1,...o});fld.put(n);n.set(0,{x,y});return n};
 const l1=lab('MB1',384,694,{size:66}),l2=lab('MB2',452,926,{size:84,color:'gold'}),l3=lab('P',648,1252,{size:66});
 [[l2,tMg+.42],[l1,tMg+.6],[l3,tMg+.74]].forEach(([n,t])=>n.from(t,{s:.6,a:0},.28,'back').sfx(t+.06,'tap',.4));
 rg.to(tBe,{s:1.2},.14,'out').to(tBe+.14,{s:1},.4,'soft');
 // light of the scope: bright in the middle, dark at the rim
 const lt=wash(m0,1e9,x=>{x.fillStyle='#fff';x.fillRect(0,0,1080,1920);const g=x.createRadialGradient(500,930,240,540,980,640);g.addColorStop(0,'rgba(10,6,24,0)');g.addColorStop(.7,'rgba(10,6,24,.3)');g.addColorStop(1,'rgba(6,4,18,.95)');x.fillStyle=g;x.fillRect(0,0,1080,1920)},{order:36.05});S.nodes=S.nodes.filter(n=>n!==lt);const ks=[l1,l2,l3];fld.put(lt);fld.put(...ks);
}
};
