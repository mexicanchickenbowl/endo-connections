// Apical patency. An upper root stands tip up, so a root is a chimney and the patency file is the sweep's rod.
// Two worlds: BONE (warm, what happens in the tissue) and ROOFTOPS (night, what the studies found).
// Rule: what comes out of the chimney is the argument. Red = pain, chips = debris, dark hollow = lesion, gold collar = the foramen, and the collar never changes size.
module.exports=(S,T)=>{
 const{K,G,D,E,PAL,mix,lerp,clamp,rng,noise1,measure,font}=T,P=require('../kit2/paper.js'),M=require('../kit2/material.js'),{createCanvas}=P,LO=+(process.env.KIT_LO||1),TAU=Math.PI*2;
 const at=(b,w,n)=>S.at(b,w,n),B=S.B;
 S.world('house');S.opts.frame=false;S.opts.glowAt=[540,900];
 S.headline('b1',{sub:'A small file, just through',text:'Patency:\nhelp or harm?'});

 // ================= geometry =================
 const svg=s=>typeof s==='string'?G.svg(s):s;
 const dense=(p,step=5,closed=true)=>{const q=closed?[...p,p[0]]:p,L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const Z=L[L.length-1],n=Math.max(4,Math.round(Z/step)),o=[];let j=1;for(let i=0;i<(closed?n:n+1);i++){const d=Z*i/n;while(j<L.length-1&&L[j]<d)j++;const u=(d-L[j-1])/((L[j]-L[j-1])||1);o.push([lerp(q[j-1][0],q[j][0],u),lerp(q[j-1][1],q[j][1],u)])}return o};
 const soft=(p,n=2,closed=true)=>{for(let k=0;k<n;k++)p=p.map((v,i)=>{const a=p[(i-1+p.length)%p.length],b=p[(i+1)%p.length];return!closed&&(i===0||i===p.length-1)?v:[(a[0]+2*v[0]+b[0])/4,(a[1]+2*v[1]+b[1])/4]});return p};
 const nrm=p=>{let A=0;const n=p.length;for(let i=0;i<n;i++){const q=p[(i+1)%n];A+=p[i][0]*q[1]-q[0]*p[i][1]}const g=A>0?1:-1;return p.map((v,i)=>{const a=p[(i-1+n)%n],b=p[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[g*(b[1]-a[1])/L,-g*(b[0]-a[0])/L]})};
 const near=(pts,x,y)=>{let b=0,d=1e18;for(let i=0;i<pts.length;i++){const e=(pts[i][0]-x)**2+(pts[i][1]-y)**2;if(e<d){d=e;b=i}}return b};
 const inside=(s,x,y)=>{let r=false;for(const p of s)for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
 // monotone curve through [t,v] pairs
 const curve=k=>t=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const[a,b]=k[i-1],[c,d]=k[i],u=(t-a)/(c-a),m=j=>j<=0||j>=k.length-1?(j<=0?(k[1][1]-k[0][1])/(k[1][0]-k[0][0]):(k[j][1]-k[j-1][1])/(k[j][0]-k[j-1][0])):(k[j+1][1]-k[j-1][1])/(k[j+1][0]-k[j-1][0]),h=c-a,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*b+(u3-2*u2+u)*h*m(i-1)+(-2*u3+3*u2)*d+(u3-u2)*h*m(i)}return k[k.length-1][1]};
 const ribbon=(pts,w)=>{const a=[],b=[],n=pts.length;for(let i=0;i<n;i++){const q=pts[Math.max(0,i-1)],r=pts[Math.min(n-1,i+1)],d=Math.hypot(r[0]-q[0],r[1]-q[1])||1,h=w(i/(n-1),i);a.push([pts[i][0]-(r[1]-q[1])/d*h,pts[i][1]+(r[0]-q[0])/d*h]);b.unshift([pts[i][0]+(r[1]-q[1])/d*h,pts[i][1]-(r[0]-q[0])/d*h])}return[[...a,...b]]};
 // spongy bone: packed cells, each cut back by its neighbours and rounded. size(x,y)=0 leaves the plate solid
 const foam=(x0,y0,x1,y1,{seed=1,size,strut=10,tries=5000})=>{const r=rng(seed),P0=[],cl=80,grid=new Map(),ky=(a,b)=>a*4096+b;
  for(let i=0;i<tries;i++){const x=lerp(x0,x1,r()),y=lerp(y0,y1,r()),q=size(x,y);if(!(q>6))continue;let ok=true;const n=Math.ceil(q/cl)+1,I=Math.floor(x/cl),J=Math.floor(y/cl);for(let a=-n;a<=n&&ok;a++)for(let b=-n;b<=n&&ok;b++){const L=grid.get(ky(I+a,J+b));if(L)for(const p of L)if((p[0]-x)**2+(p[1]-y)**2<((p[2]+q)*.5)**2){ok=false;break}}if(ok){const p=[x,y,q];P0.push(p);const k=ky(I,J);grid.has(k)?grid.get(k).push(p):grid.set(k,[p])}}
  const out=[];for(const[x,y,q]of P0){const st=strut*(.7+r()*.7);let poly=[...Array(12)].map((_,i)=>{const a=i/12*TAU+x,R=q*(.62+.26*r());return[x+Math.cos(a)*R,y+Math.sin(a)*R]});for(const[a,b,e]of P0){const dx=a-x,dy=b-y,d=Math.hypot(dx,dy);if(!d||d>q*3)continue;const nx=dx/d,ny=dy/d,k=x*nx+y*ny+d*q/(q+e)-st/2,o=[];for(let i=0;i<poly.length;i++){const u=poly[i],v=poly[(i+1)%poly.length],fu=u[0]*nx+u[1]*ny-k,fv=v[0]*nx+v[1]*ny-k;if(fu<=0)o.push(u);if(fu*fv<0){const t=fu/(fu-fv);o.push([lerp(u[0],v[0],t),lerp(u[1],v[1],t)])}}poly=o;if(poly.length<3)break}
   if(poly.length>2){for(let k=0;k<3;k++)poly=poly.flatMap((a,i)=>{const b=poly[(i+1)%poly.length];return[[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]]});out.push(poly)}}return out};

 // contour lines of a height field f(x,y) at height v, as closed loops
 const relief=(f,x0,y0,x1,y1,s)=>{const nx=Math.ceil((x1-x0)/s),ny=Math.ceil((y1-y0)/s),F=new Float32Array((nx+1)*(ny+1));for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)F[j*(nx+1)+i]=i&&j&&i<nx&&j<ny?f(x0+i*s,y0+j*s):1e6;
  return v=>{const V=(i,j)=>F[j*(nx+1)+i]-v,N=nx+2,ad=new Map(),pt=new Map(),X=(i,j,k)=>{const id=(j*N+i)*2+k;if(!pt.has(id)){const a=V(i,j),b=k?V(i,j+1):V(i+1,j),u=clamp(a/(a-b));pt.set(id,k?[x0+i*s,y0+(j+u)*s]:[x0+(i+u)*s,y0+j*s])}return id},ln=(a,b)=>{ad.has(a)?ad.get(a).push(b):ad.set(a,[b]);ad.has(b)?ad.get(b).push(a):ad.set(b,[a])};
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=V(i,j)<0,b=V(i+1,j)<0,c=V(i+1,j+1)<0,e=V(i,j+1)<0,E=[];if(a!==b)E.push(X(i,j,0));if(b!==c)E.push(X(i+1,j,1));if(c!==e)E.push(X(i,j+1,0));if(e!==a)E.push(X(i,j,1));if(E.length===2)ln(E[0],E[1]);else if(E.length===4){ln(E[0],E[1]);ln(E[2],E[3])}}
   const seen=new Set(),out=[];for(const k of ad.keys()){if(seen.has(k))continue;const L=[];let q=k,p=-1;while(q!==undefined&&!seen.has(q)){seen.add(q);L.push(pt.get(q));const n=ad.get(q).find(z=>z!==p&&!seen.has(z));p=q;q=n}if(L.length>8)out.push(L)}return out}};

 // ================= sheets =================
 // a bitmap painted once
 const DROP=[];
 const pic=(x0,y0,x1,y1,res,draw,{blur=0}={})=>{let b;const f=()=>b||(b=(()=>{const r=res*LO,w=Math.ceil((x1-x0)*r),h=Math.ceil((y1-y0)*r);let cv=createCanvas(w,h);const c=cv.getContext('2d');c.scale(r,r);c.translate(-x0,-y0);draw(c);if(blur){const d=createCanvas(w,h),q=d.getContext('2d');q.filter=`blur(${blur*r}px)`;q.drawImage(cv,0,0);cv=d}return{cv,x:x0,y:y0,w:w/r,h:h/r}})());f.drop=()=>{b=null};return f};
 const show=(p,o={})=>{const n=S.dyn(c=>{const b=p();c.drawImage(b.cv,b.x,b.y,b.w,b.h)},o);n.drop=p.drop;return n};
 // free-form sheet: whatever draw(c) leaves on clear air is the paper, with its own shadow
 const free=(x0,y0,x1,y1,draw,o={})=>{const n=S.paper(G.rect(x0,y0,x1-x0,y1-y0),{px:0,py:0,lift:8,...o});n.bake=()=>n.sp||(n.sp=(()=>{const res=(o.res||1.2)*LO,pad=12,cw=Math.ceil((x1-x0+pad*2)*res),ch=Math.ceil((y1-y0+pad*2)*res);let f=createCanvas(cw,ch);const c=f.getContext('2d');c.scale(res,res);c.translate(pad-x0,pad-y0);draw(c);if(o.blur){const d=createCanvas(cw,ch),q=d.getContext('2d');q.filter=`blur(${o.blur*res}px)`;q.drawImage(f,0,0);f=d}
  const sh=[];if(o.shadow!==0){const k=.25/res;for(const b of[5,14,34]){const p=Math.ceil(b*.75),t=createCanvas(Math.ceil(cw*k)+p*2,Math.ceil(ch*k)+p*2),q=t.getContext('2d');q.filter=`blur(${b*.25}px)`;q.drawImage(f,p,p,cw*k,ch*k);q.filter='none';q.globalCompositeOperation='source-in';q.fillStyle='#030920';q.fillRect(0,0,t.width,t.height);sh.push({c:t,p:p*4,w:t.width*4,h:t.height*4})}}
  return{face:f,sh,x:x0-pad,y:y0-pad,w:cw/res,h:ch/res,b:{x:x0,y:y0,w:x1-x0,h:y1-y0},hole:null}})());return n};
 const dof=(n,px)=>{const b=n.bake;n.bake=()=>n.sz||(n.sz=(()=>{const m=b(),r=m.face.width/m.w,cv=createCanvas(m.face.width,m.face.height),q=cv.getContext('2d');q.filter=`blur(${px*r}px)`;q.drawImage(m.face,0,0);n.sp=null;return{...m,face:cv}})());return n};
 const same=(n,m)=>{n.bake=()=>m.bake();return n};
 const trace=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 // pool of light: dark falls in from the edges (source-atop inside a sheet, or over a whole set)
 const fall=(c,x,y,r0,r1,col,a,box=[-300,300,1700,1400])=>{const g=c.createRadialGradient(x,y,r0,x,y,r1),q=P.hex(col);for(const u of[0,.25,.5,.75,1])g.addColorStop(u,P.rgb(q,a*u*u*(3-2*u)));c.fillStyle=g;c.fillRect(...box)};
 const pool=(x,y,r0,r1,col,a,o={})=>show(pic(-60,420,1140,1480,.25,c=>fall(c,x,y,r0,r1,col,a)),o);

 // ---------- twisted steel: a square blank turned into a file, lit from the upper left. tip at 0,0, body runs down. w(d)=half width at distance d
const RAMP=['#141a2a','#2b364d','#4b5a75','#73839d','#9dabc0','#c6d0dd','#e9eef4','#ffffff'].map(P.hex);
 const STREAK=noise1(404);
 const steel=(c,w,L,{edge=d=>w(d)*3.2,tip=14,ph=.4,res=2.4,dark=1,bounce}={})=>{const k=res*LO,R1=Math.max(w(0),w(L))+2,W=Math.ceil(R1*2*k),H=Math.max(4,Math.ceil(L*k)),cv=createCanvas(W,H),q=cv.getContext('2d'),im=q.createImageData(W,H),D=im.data;let th=ph;
  for(let j=0;j<H;j++){const d=(j+.5)/k,R=w(d)*(d<tip?Math.sqrt(clamp(d/tip))*.9+.1:1);th+=(1/k)/edge(d)*Math.PI/2;const cs=[];for(let i=0;i<4;i++){const a=th+i*Math.PI/2;cs.push([Math.sin(a),Math.cos(a),a])}
   for(let i=0;i<W;i++){const x=((i+.5)/k-R1)/R;let best=null;for(let f=0;f<4;f++){const A=cs[f],B=cs[(f+1)%4],m=A[2]+Math.PI/4;if(Math.cos(m)<=.02)continue;if(x>=A[0]&&x<=B[0]){best=[(x-A[0])/((B[0]-A[0])||1e-6),m,B[0]-A[0],f];break}}if(!best)continue;
    const[u,m,wd,f]=best,n=m+(u-.5)*.7,l=clamp(Math.cos(n+.72)),sp=Math.pow(clamp(Math.cos(n+.5)),18);let v=.10+.52*l+.42*sp+(.5-u)*.12+(STREAK((u*9+f*3.1)*3)-.5)*.13+(STREAK(d*k*.05+u*4)-.5)*.05;const e=u*wd,g=(1-u)*wd;if(e<.09)v+=.42*(1-e/.09);if(g<.2)v-=.36*(1-g/.2);v-=.20*Math.pow(clamp(x),2);v+=.10*Math.pow(clamp(x-.55)/.45,2);
    const t=clamp(v)*6.999,a=Math.floor(t),z=t-a,o=(j*W+i)*4,p0=RAMP[a],p1=RAMP[Math.min(7,a+1)],ed=Math.min(1,(1-Math.abs(x))*R*k+.35),wb=bounce?bounce(d)*clamp(.25+.75*Math.abs(x)):0;D[o]=lerp(lerp(p0[0],p1[0],z)*dark,255*(.35+.65*v),wb);D[o+1]=lerp(lerp(p0[1],p1[1],z)*dark,176*(.3+.7*v),wb);D[o+2]=lerp(lerp(p0[2],p1[2],z)*dark,84*(.3+.7*v),wb);D[o+3]=255*clamp(ed)}}
  q.putImageData(im,0,0);c.drawImage(cv,-R1,0,W/k,H/k)};

 // ================= BONE: the giant root in its socket. Local origin = foramen, y runs down the root, MM px per mm =================
 const rootHalf=curve([[0,.21],[.05,.40],[.14,.60],[.32,.86],[.6,1.08],[1.1,1.31],[1.8,1.50],[2.8,1.70],[4,1.90],[5.5,2.14],[8,2.45]]);
 const canalHalf=curve([[-.05,.205],[0,.185],[.12,.155],[.3,.130],[.5,.122],[.8,.135],[1.4,.165],[2.4,.205],[3.6,.25],[5.5,.33],[8,.42]]);
 const profile=(f,mm,y0,y1,st=.04)=>{const L=[],R=[];for(let y=y0;y<=y1+1e-6;y+=y<.8?st*.6:st*2.4){const w=f(y);L.push([-w*mm,y*mm]);R.unshift([w*mm,y*mm])}return[...L,...R]};
 const fileHalf=mm=>d=>(.05+.01*d/mm)*mm; // size 10, 2 percent taper: 0.10 mm at the tip

 // the root alone, cut open from tip to base, tip up. local origin = foramen
 const rootCut=({mm,seed=4,deep=5.4,z=0,Y1=9999,L=[-20,40],out,can,r0=240,r1=880,dark='#2a1322',da=.62,after,...o})=>{out=out||dense(profile(rootHalf,mm,0,deep),6);can=can||dense(profile(canalHalf,mm,-.05,deep),6);
  // 4 the root, cut open: cementum, then dentin in terraces down to the canal
  const inn=(t,k=7)=>soft(out.map((v,i)=>{const q=can[nearC[i]];return[lerp(v[0],q[0],t),lerp(v[1],q[1],t)]}),k),nearC=out.map(v=>near(can,...v)),n0=nrm(out),cem=v=>mm*lerp(.17,.085,clamp(v[1]/mm/3)),den=soft(out.map((v,i)=>[v[0]-n0[i][0]*cem(v),v[1]-n0[i][1]*cem(v)]),3);
  return S.paper([out],{color:'#c99a58',z,lift:16,thick:6,rim:1.2,rough:.6,plies:0,res:1.5,tex:.4,seed:seed+5,...o,paint:c=>{const r=rng(seed+8),gr=c.createLinearGradient(-300,-40,320,Y1);gr.addColorStop(0,'#e7c186');gr.addColorStop(1,'#9a6a38');c.fillStyle=gr;c.fillRect(-900,-200,1800,2400);
   for(const u of[.16,.34,.52,.7,.86])M.lines(c,[soft(out.map((v,i)=>[v[0]-n0[i][0]*cem(v)*u,v[1]-n0[i][1]*cem(v)*u]),2)],{color:'#5f3a16',w:1.6,a:.4});
   for(let i=0;i<260;i++){const k=Math.floor(r()*out.length),v=out[k],d=cem(v)*(.15+r()*.7);if(v[1]>2.4*mm)continue;c.fillStyle='rgba(66,34,14,.75)';c.beginPath();c.ellipse(v[0]-n0[k][0]*d,v[1]-n0[k][1]*d,3,1.7,Math.atan2(n0[k][1],n0[k][0])+1.57,0,7);c.fill()}
   M.hole(c,[den],{color:'#f6dfae',to:'#cf9c58',depth:9,rough:.6,lip:'rgba(255,250,232,.75)'});
   // colour deepens toward the canal without steps, then two crisp terraces
   c.save();trace(c,[den]);c.clip();for(let i=1;i<=16;i++){const u=i/17;c.globalAlpha=.16;c.fillStyle=mix('#eccb8e','#8a5526',u);trace(c,[inn(u*.94,6)]);c.fill()}c.globalAlpha=1;
   // S-curved tubules, dense, broken up in patches so the wall never looks ruled
   const tb=dense(den,3.6),nz=noise1(seed+77),nq=noise1(seed+91),bins=[[],[],[],[]];tb.forEach((v,i)=>{if(v[1]>Y1+60)return;const q=can[near(can,v[0]*.2,v[1]+Math.max(0,34-v[1]*.05))],dx=v[0]-q[0],dy=v[1]-q[1],d=Math.hypot(dx,dy);if(d<16)return;const sg=Math.sign(v[0])||1,u0=.02+.34*r()*r(),u1=1-.4*r()*r(),ln=[];for(let j=0;j<=10;j++){const u=lerp(u0,u1,j/10),w=Math.sin(u*TAU*.92)*d*.052+Math.sin(u*9+nz(i*.05)*8)*1.2;ln.push([q[0]+dx*u+dy/d*w*sg,q[1]+dy*u-dx/d*w*sg])}bins[(nq(i*.09)>.52?0:1)+(i%2?2:0)].push(ln)});
   M.lines(c,bins[0],{color:'#5d3411',w:1.5,a:.5});M.lines(c,bins[1],{color:'#5d3411',w:1.1,a:.24});M.lines(c,bins[2],{color:'#fff3d2',w:1.4,a:.55});M.lines(c,bins[3],{color:'#fff3d2',w:1,a:.28});
   for(const u of[.13,.27,.44])M.lines(c,[inn(u,6)],{color:'#7a4a1e',w:1.5,a:.2});c.restore();
   M.hole(c,[inn(.62,7)],{color:'#dcae6c',to:'#a56f36',depth:8,rough:.7,a:.42,lip:'rgba(255,240,205,.8)'});M.hole(c,[inn(.84,8)],{color:'#b9803f',to:'#6e411f',depth:8,rough:.7,a:.6,lip:'rgba(255,240,205,.8)'});
   M.lines(c,bins[2].filter((_,i)=>i%2).map(l=>l.slice(0,6)),{color:'#fff0c8',w:1.3,a:.4});M.lines(c,bins[0].filter((_,i)=>i%2).map(l=>l.slice(0,6)),{color:'#4f2a0e',w:1.3,a:.4});
   M.cut(c,[soft(G.offset([can],7)[0],2)],{color:'#ffeccb',to:'#d9b070',lift:4,rough:.4,rim:1.3});M.hole(c,[can],{color:'#40190f',to:'#1a0a0e',depth:16,rough:.4,lip:'rgba(255,226,180,.5)'});
   fall(c,L[0]-60,L[1],r0,r1,dark,da,[-900,-200,1800,2400]);if(after)after(c,{out,can,den})}});
 };
 const boneSet=({mm=170,x=540,y=850,seed=4,L=[540,900],deep=5.4,cavity=1.25,cy0=.30,box=[-140,420,1220,1480],cells=1,open=false,rimw=.16}={})=>{
  const[x0,y0,x1,y1]=box,O=[x,y],loc=p=>[p[0]-x,p[1]-y],g=S.group({}),p={};
  const out=dense(profile(rootHalf,mm,0,deep),6),can=dense(profile(canalHalf,mm,-.05,deep),6),pdl=.13*mm,ld=.42*mm;
  const Y1=y1-y,dist=(X,Y)=>{if(inside([out],X,Y))return 0;const q=out[near(out,X,Y)];return Math.hypot(q[0]-X,q[1]-Y)},cav=(X,Y)=>Math.hypot(X,(Y+cy0*mm)*1.02)/mm;
  const bx=[x0-x,y0-y,x1-x,y1-y];
  // 1 marrow, far below
  p.marrow=S.paper(G.rect(bx[0]-60,bx[1]-40,bx[2]-bx[0]+120,bx[3]-bx[1]+80),{color:'#3a2747',to:'#141a3a',z:-420,shadow:0,thick:0,rim:0,rough:0,plies:0,res:.7,tex:.5,seed:seed+1,paint:c=>{const r=rng(seed+3);
   for(let i=0;i<420;i++){const X=lerp(bx[0],bx[2],r()),Y=lerp(bx[1],bx[3],r()),q=8+r()*22;M.cut(c,G.ellipse(X,Y,q,q*(.8+r()*.3),14),{color:mix('#4b3560','#22305e',r()),lift:4,rough:0,rim:.8,a:.35+.4*r()})}
   for(let i=0;i<9;i++)M.vessels(c,{from:[lerp(bx[0],bx[2],(i+.5)/9),i%2?bx[1]:bx[3]],dir:i%2?80+r()*20:-100+r()*20,len:330,w:15,color:i%3?'#b5383f':'#4a66b4',seed:seed*3+i,depth:4,lift:5});
   fall(c,...loc(L),220,900,'#0b0f26',.75,[bx[0]-80,bx[1]-80,bx[2]-bx[0]+160,bx[3]-bx[1]+160])}});
  // 2 and 3 two sheets of trabeculae with real openings
  const lattice=(z,sd,k,strut,cols,o={})=>{const sh=[G.rect(bx[0]-50,bx[1]-40,bx[2]-bx[0]+100,bx[3]-bx[1]+80)[0],...(open&&!o.all?[cavShape]:[]),...foam(bx[0]-60,bx[1]-60,bx[2]+60,bx[3]+60,{seed:sd,strut,tries:4200,size:(X,Y)=>{const d=dist(X,Y),h=cav(X,Y);if(!o.all&&(d<ld+10||h<cavity+rimw))return 0;return k*lerp(.5,1.12,clamp((Math.min(d-ld,(h-cavity)*mm))/(1.5*mm)))*(.82+.36*noise1(sd)(X/190+Y/260))}})];
   return S.paper(sh,{color:cols[0],to:cols[1],z,lift:o.lift??26,thick:o.thick??7,rim:1.3,rough:.7,plies:0,res:1,tex:.45,seed:sd,paint:c=>{M.plies(c,sh,{n:2,step:strut*.2,first:.8,color:cols[2],to:cols[3],lift:3,rough:.5});const r=rng(sd+9),A=[];for(let i=0;i<900;i++){const X=lerp(bx[0],bx[2],r()),Y=lerp(bx[1],bx[3],r()),a=r()*3.14;A.push([[X-Math.cos(a)*4,Y-Math.sin(a)*4],[X+Math.cos(a)*4,Y+Math.sin(a)*4]])}M.lines(c,A,{color:'#5a3214',w:1.8,a:.38});if(o.paint)o.paint(c);fall(c,...loc(L),o.r0??240,o.r1??760,o.dark||'#1a0b1c',o.a??.88,[bx[0]-80,bx[1]-80,bx[2]-bx[0]+160,bx[3]-bx[1]+160])}})};
  p.mid=lattice(-230,seed*7+1,74*cells,13,['#9a6636','#6b3f28','#b27a42','#c08a4e'],{all:true,a:.8,lift:18,thick:4});
  const cavShape=soft(dense(G.blob(0,-(cy0+.04)*mm,cavity*mm,cavity*mm*.98,{seed:seed+2,amp:.07})[0],10),2);
  p.bone=lattice(-90,seed*5+2,118*cells,21*cells,['#d49b54','#ad7238','#ecbd78','#ffe2ac'],{lift:34,thick:9,paint:c=>{
   // lamina dura in three bright plates, broken where the tissue is inflamed
   const off=d=>[soft(dense(G.offset([out],d)[0],8),3)];M.cut(c,off(ld),{color:'#d9b377',to:'#a87a45',lift:9,rough:1,rim:1.4});M.cut(c,off(ld*.72),{color:'#f0d6a6',to:'#c99c60',lift:7,rough:.8,rim:1.4});M.cut(c,off(ld*.48),{color:'#fff0d0',to:'#e2c08a',lift:6,rough:.6,rim:1.5});
   M.hole(c,off(pdl),{color:'#6a2d25',to:'#34151a',depth:14,rough:.4});
   const o=dense(out,5.5),n=nrm(o),r=rng(seed),A=[],C=[];o.forEach((v,i)=>{if(v[1]>Y1+40)return;const t=-13*Math.abs(n[i][0]),e=[v[0]+n[i][0]*(pdl+2),v[1]+n[i][1]*(pdl+2)-t];(i%3?A:C).push([[v[0]-n[i][0]*3,v[1]-n[i][1]*3],[(v[0]+e[0])/2+(r()-.5)*4,(v[1]+e[1])/2+(r()-.5)*4],e])});M.lines(c,A,{color:'#e2907a',w:2.8,a:.95});M.lines(c,C,{color:'#ffd2b8',w:1.8,a:.9})}});
  // the opening in the bone round the tip
  p.cav=S.paper([cavShape],{color:'#5f1f22',to:'#2a0e18',z:-88,lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,res:1,paint:c=>M.hole(c,[cavShape],{color:'#7a2a28',to:'#34111b',depth:26,rough:1.4,lip:'rgba(255,224,180,.6)'})});
  p.root=rootCut({mm,seed,deep,z:-34,Y1,L:[L[0]-x,L[1]-y],out,can});
  for(const k of['marrow','mid','bone','cav','root']){p[k].o.px=0;p[k].px=0;p[k].py=0;p[k].k.x=[{t:-1e9,d:0,a:x,b:x,e:E.lin}];p[k].k.y=[{t:-1e9,d:0,a:y,b:y,e:E.lin}];g.add(p[k])}g.parts=p;g.geo={out,can,mm,pdl,ld};g.x0=x;g.y0=y;return g};

 // ---------- gold collar round the foramen (never changes size). back half and front half, so the file passes through it
 const collar=(g,x,y,rx,o={})=>{const ry=rx*(o.k||.3),th=rx*(o.th||.42),half=(a,b)=>{const O=[],I=[];for(let i=0;i<=40;i++){const q=lerp(a,b,i/40);O.push([Math.cos(q)*(rx+th*.5),Math.sin(q)*(ry+th*.42)]);I.unshift([Math.cos(q)*(rx-th*.5),Math.sin(q)*(ry-th*.42)])}return[[...O,...I]]};
  const mk=(sh,z,up)=>S.paper(sh,{x,y,px:0,py:0,z,color:'#ffcf4d',to:'#b9781a',edge:'#7d4a0c',thick:up?3:8,lift:up?3:10,rim:1.6,rough:.2,plies:0,res:2,tex:.25,paint:c=>{M.foil(c,-rx-th,-ry-th,2*(rx+th),2*(ry+th),{a:.75});c.lineWidth=2;c.strokeStyle='rgba(255,247,214,.9)';c.beginPath();c.ellipse(0,-th*.16,rx+th*.1,ry+th*.08,0,0,TAU);c.stroke();c.strokeStyle='rgba(96,52,8,.55)';c.lineWidth=1.6;c.beginPath();c.ellipse(0,0,rx-th*.34,ry-th*.3,0,0,TAU);c.stroke()}});
  const bk=mk(half(Math.PI,TAU),o.zb??-24,1),fr=mk(half(0,Math.PI),o.zf??-6,0);g.add(bk);g.add(fr);return{bk,fr,all:[bk,fr]}};
 // ---------- inflamed tissue: petals of hot paper round the tip. pale rose tissue is always underneath
 const halo=(g,x,y,R,{seed=5,z=-80,dz=7}={})=>{const L=[['#7d1024','#43091d'],['#a8161f','#640d20'],['#d4261c','#8c1120'],['#f2481c','#b81d1c'],['#ff7d22','#e23a18'],['#ffd45e','#ff8a24']],rs=[1,.84,.68,.52,.37,.23],r=rng(seed),out=[];
  L.forEach(([a,b],i)=>{const n=26-i*2,rr=R*rs[i],p=[];for(let k=0;k<n;k++){const q=k/n*TAU+i*.4,w=1+(r()-.5)*.16;p.push([Math.cos(q)*rr*w,Math.sin(q)*rr*w*.98]);p.push([Math.cos(q+Math.PI/n)*rr*.93*w,Math.sin(q+Math.PI/n)*rr*.93*w])}const sh=G.smooth(p);
   out.push(S.paper(sh,{x,y,px:0,py:0,z:z+i*dz,color:a,to:b,lift:12,thick:4,rim:1.1,rough:.8,plies:0,res:1.1,tex:.45,seed:seed+i,paint:c=>{const gr=c.createRadialGradient(0,rr*.12,0,0,0,rr*1.06);gr.addColorStop(0,mix(a,'#ffe08a',.55));gr.addColorStop(.55,mix(a,'#ff9a3a',.12));gr.addColorStop(1,b);c.fillStyle=gr;c.fillRect(-rr*1.4,-rr*1.4,rr*2.8,rr*2.8);M.plies(c,sh,{n:2,step:rr*.045,first:.75,color:mix(a,'#ff7a3a',.10),to:mix(a,'#ff9a4a',.26),lift:5,rough:.8});if(i===5){const g5=c.createRadialGradient(0,rr*.2,0,0,0,rr);g5.addColorStop(0,'#fffdf0');g5.addColorStop(.4,'#ffe98f');g5.addColorStop(1,'#ff9a30');c.fillStyle=g5;c.fillRect(-rr*1.4,-rr*1.4,rr*2.8,rr*2.8);M.lines(c,[...Array(26)].map((_,k)=>{const q=k/26*TAU;return[[Math.cos(q)*rr*.52,Math.sin(q)*rr*.52],[Math.cos(q)*rr*(.74+.12*(k%2)),Math.sin(q)*rr*(.74+.12*(k%2))]]}),{color:'#ff7a1e',w:3,a:.55})}
    if(i<4)for(let k=0;k<7-i;k++){const q=(k+.3*r())/(7-i)*TAU;M.vessels(c,{from:[Math.cos(q)*rr*.98,Math.sin(q)*rr*.98],dir:q*57.3+180+(r()-.5)*50,len:rr*.5,w:rr*.035,color:i%2?'#ff7a4a':'#5d0f20',seed:seed*9+i*13+k,depth:3,lift:3})}
    for(let k=0;k<(i>4?0:24+i*2);k++){const q=r()*TAU,d=rr*(.66+.30*r()),e=5+r()*5;M.cut(c,G.ellipse(Math.cos(q)*d,Math.sin(q)*d,e,e*.9,10),{color:mix(a,'#fff0dc',.55),lift:3,rough:0,rim:.7,a:.85});c.fillStyle='rgba(74,14,44,.8)';c.beginPath();c.arc(Math.cos(q)*d-1,Math.sin(q)*d,e*.36,0,7);c.fill();c.beginPath();c.arc(Math.cos(q)*d+e*.36,Math.sin(q)*d+e*.2,e*.3,0,7);c.fill()}}}))});out.forEach(n=>g.add(n));return out};
 const wash=(g,x,y,r0,r1,col,a,blend='multiply',o={})=>{const p=pic(-60,420,1140,1480,.25,c=>{const q=P.hex(col),k=c.createRadialGradient(x,y,r0,x,y,r1);for(const u of[0,.25,.5,.75,1])k.addColorStop(u,P.rgb(q,(o.inv?1-u*u*(3-2*u):u*u*(3-2*u))*a));c.fillStyle=k;c.fillRect(-60,420,1200,1060)}),n=S.dyn(c=>{const b=p();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation=blend;c.drawImage(b.cv,b.x,b.y,b.w,b.h);c.globalCompositeOperation='source-over'},o);n.drop=p.drop;g.add(n);return n};
 // big struts close to the lens, out of focus: each is a list of points with a width
 const struts=(L,o={})=>free(-260,400,1340,1560,c=>{for(const[pts,w0,w1]of L){const p=dense(G.smooth(pts,false)[0].length?G.smooth(pts,false)[0]:G.smooth(pts,false),14,false),rb=ribbon(p,u=>lerp(w0,w1,u));M.cut(c,rb,{color:o.color||'#4a2c36',to:o.to||'#170a1a',lift:14,rough:1.2,rim:0});M.lines(c,[p.map((q,i)=>[q[0]-lerp(w0,w1,i/p.length)*.72,q[1]-lerp(w0,w1,i/p.length)*.28])],{color:o.rim||'#d79a62',w:9,a:.5})}},{res:.45,blur:o.blur??8,z:o.z??100,shadow:0,...o});
 // ---------- a slim file: steel shaft, tip at 0,0, runs down
 const fileN=(mm,L,o={})=>free(-mm*.6,-6,mm*.6,L,c=>steel(c,o.w||fileHalf(mm),L,{tip:mm*.1,edge:o.edge||(d=>mm*(.30+.035*d/mm)),res:o.sres||2.4,bounce:o.bounce}),{lift:o.lift??10,res:o.res||1.6,...o});
 // ---------- dark, soft bone in front of everything
 const fore=(seed,keep,o={})=>{const b=[-160,440,1240,1500];return free(...b,c=>{const cs=foam(b[0]-100,b[1]-100,b[2]+100,b[3]+100,{seed,strut:46,tries:1600,size:()=>250});c.fillStyle=o.color||'#1d0f1c';c.fillRect(...[b[0],b[1],b[2]-b[0],b[3]-b[1]]);c.globalCompositeOperation='destination-out';for(const p of cs){trace(c,[p]);c.fill()}
   const g=c.createRadialGradient(keep[0],keep[1],keep[2],keep[0],keep[1],keep[3]);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(b[0],b[1],b[2]-b[0],b[3]-b[1])},{res:.4,blur:7,z:90,order:40,shadow:0,...o})};

 // ================= stagecraft =================
 // a group can carry a mask: n.mask(t) returns null (hide), true (no mask) or a function that traces the window it is seen through
 const proto=P.Scene.prototype._node;S._node=function(c,n,t,A,a,z){if(n.mask&&t>=n.t0&&t<n.t1){const m=n.mask(t);if(!m)return;if(m!==true){c.save();c.setTransform(1,0,0,1,0,0);c.beginPath();m(c);c.clip();proto.call(this,c,n,t,A,a,z);c.restore();return}}
  // n.window: a hole in paper coordinates that moves with the camera
  if(n.window&&t>=n.t0&&t<n.t1){const Zz=z+n.get('z',t),mu=(m,k)=>[m[0]*k[0]+m[2]*k[1],m[1]*k[0]+m[3]*k[1],m[0]*k[2]+m[2]*k[3],m[1]*k[2]+m[3]*k[3],m[0]*k[4]+m[2]*k[5]+m[4],m[1]*k[4]+m[3]*k[5]+m[5]],Fo=1700,rel=(Fo-Zz)/Math.max(200,Fo-Zz-this._cz),ps=Fo/Math.max(200,Fo-Zz-this._cz);c.save();c.setTransform(...mu(this._cr,mu([rel,0,0,rel,540-540*rel-this._cx*ps,960-960*rel-this._cy*ps],A)));c.beginPath();n.window(c,t);c.clip();proto.call(this,c,n,t,A,a,z);c.restore();return}
  return proto.call(this,c,n,t,A,a,z)};
 const seg=(t,a,d,e='io')=>E[e](clamp((t-a)/d));
 // only the sets on stage keep their baked sheets; the rest are let go and cut again if they return
 const SETS=[],stage=(order,t0,t1,o={})=>{const g=S.group({order,t0,t1,px:540,py:900,...o});SETS.push(g);return g};
 const letGo=n=>{n.sp=n.sz=n._dk=n._tc=null;n._lk=undefined;if(n.drop)n.drop();if(n.kids)n.kids.forEach(letGo)};
 {const R=S.render;S.render=function(c,t,o){for(const g of SETS){const on=t>g.t0-.1&&t<(g.t2??g.t1)+.1&&(!g.away||!g.away(t));if(on)g.hot=true;else if(g.hot){g.hot=false;letGo(g)}}return R.call(this,c,t,o)}}
 const loop=(n,p,t0,t1,per,amp,base,ph=0)=>{let up=true;for(let t=t0+ph;t<t1;t+=per/2){n.to(t,{[p]:base+(up?amp:-amp)},per/2,'sine');up=!up}return n};
 // the collar as an iris: the picture changes through the gold ring
 const iris=(g,t,d,x,y,{r0=0,r1=1320,order=30,k=.9,x1=x,y1=y,e='io'}={})=>{const R=q=>lerp(r0,r1,seg(q,t,d,e)),X=q=>lerp(x,x1,seg(q,t,d,e)),Y=q=>lerp(y,y1,seg(q,t,d,e)),old=g.mask;const inn=r1>r0;
  g.mask=q=>{const o=old?old(q):true;if(inn?q>=t+d:q<t)return o;const r=R(q);if(r<2)return null;return c=>c.ellipse(X(q),Y(q),r,r*k,0,0,TAU)};
  S.dyn((c,q)=>{const r=R(q);if(r<4)return;const w=clamp(r*.16,5,44);c.setTransform(1,0,0,1,0,0);const el=(a,lw,col)=>{c.lineWidth=lw;c.strokeStyle=col;c.beginPath();c.ellipse(X(q),Y(q),r+a,(r+a)*k,0,0,TAU);c.stroke()};c.save();c.shadowColor='rgba(6,4,16,.75)';c.shadowBlur=w*1.1;c.shadowOffsetX=w*.3;c.shadowOffsetY=w*.5;el(w*.5,w,'#9a5f12');c.restore();el(w*.42,w*.72,'#e2a52f');el(w*.26,w*.3,'#ffe08a');el(w*.2,w*.1,'#fffbe6')},{order:order+.4,t0:t,t1:t+d})};

 // plain dark paper far beyond the edges, so a set that starts small never shows where its sheets end
 const backing=(g,c0,c1,x=540,y=900)=>{const n=show(pic(-1600,-700,2680,2700,.05,c=>{const q=c.createRadialGradient(x,y,200,x,y,1500);q.addColorStop(0,c0);q.addColorStop(1,c1);c.fillStyle=q;c.fillRect(-1600,-700,4280,3400)}),{z:-470});g.add(n);g.kids.unshift(g.kids.pop());return n};

 // ================= A · the root in its bone (b1 and b10) =================
 const MA=170,AX=540,AY=868;
 const tA=B.b1.t0-9,endA=B.b2.t0+.35,b10=B.b10.t0;
 const A=stage(4,-9,1e9,{px:AX,py:AY}),bone=boneSet({mm:MA,x:AX,y:AY,L:[520,900]}),bp=bone.parts;
 A.mask=t=>t<endA+.05||t>b10-.9?true:null;A.away=t=>t>endA+.2&&t<b10-1;
 const at0=n=>{A.add(n);return n};
 at0(dof(bp.marrow,5));at0(dof(bp.mid,2));at0(bp.bone);at0(bp.cav);
 // healthy tissue: pale rose, always underneath the red
 at0(S.paper(G.blob(AX,AY-.32*MA,1.27*MA,1.25*MA,{seed:9,amp:.05}),{color:'#d98a78',to:'#a8505a',z:-86,lift:0,shadow:0,thick:0,rim:0,plies:0,rough:.8,res:1,tex:.4,paint:c=>{const r=rng(31),sh=G.blob(AX,AY-.32*MA,1.27*MA,1.25*MA,{seed:9,amp:.05});M.plies(c,sh,{n:3,step:20,first:.7,color:'#c97070',to:'#efb7a0',lift:5,rough:.8});for(let i=0;i<14;i++){const q=i/14*TAU+.2;M.vessels(c,{from:[AX+Math.cos(q)*MA*1.24,AY-.32*MA+Math.sin(q)*MA*1.22],dir:q*57.3+180+(r()-.5)*40,len:MA*.8,w:7,color:i%2?'#f6c9b4':'#a33b46',seed:70+i,depth:3,lift:3})}}}));
 const spill=wash(A,AX,AY-60,150,470,'#ff4a22',.62,'multiply',{inv:true});
 const hot=halo(A,AX,AY-.16*MA,1.26*MA,{});
 const core=S.glow({x:AX,y:AY-46,r:250,color:'#ff9a2e',a:.62,z:-40});at0(core);
 at0(bp.root);
 const fA=fileN(MA,900);const FY=mm=>AY-mm*MA;fA.set(-9,{x:AX,y:FY(.16),z:-22});
 const ring=collar(A,AX,AY+3,.262*MA,{});A.kids.splice(A.kids.indexOf(ring.fr),1);at0(fA);A.kids.push(ring.fr);
 const gA=S.glow({x:AX,y:AY-10,r:210,color:'#ff6a2c',a:.34,z:-10});at0(gA);wash(A,500,930,330,800,'#2a1030',.72);
 const goldA=S.glow({x:AX,y:AY,r:190,color:'#ffd25a',a:0,z:0});at0(goldA);
 const fgA=struts([[[[-210,960],[-70,1120],[30,1290],[40,1520]],52,40],[[[-160,1330],[10,1300],[120,1262]],34,12],[[[1250,740],[1130,900],[1090,1090],[1140,1290],[1130,1520]],46,58],[[[1120,1010],[1040,1086],[985,1100]],24,8]],{color:'#2c1822',to:'#12081a',rim:'#8a5a4a',blur:13});at0(fgA);
 // b1
 const th=at('b1','through'),fo=at('b1','foramen'),pu=at('b1','purpose'),le=at('b1','less');
 A.set(-9,{s:1.05,rot:-5});A.to(0,{s:1.0},th+.3,'io');
 hot.forEach((h,i)=>{loop(h,'s',0,le-.1,1.25,.022,1,i*.07);h.to(le+i*.03,{s:[.36,.40,.46,.55,.70,.92][i]},.75,'back');if(i<4)h.to(le+.30+i*.05,{a:0},.45,'in')});
 gA.to(le,{a:.06},.8);core.to(le,{a:.10},.8);spill.to(le,{a:.10},.8);loop(core,'a',0,le-.2,1.25,.10,.62);
 fA.to(th-.22,{y:FY(.5)},.52,'back').sfx(th-.2,'slide',.8);
 ring.all.forEach(n=>{n.from(fo-.12,{s:2.1,a:0},.36,'back')});S.sfx(fo,'tick',.9);goldA.to(fo,{a:.75},.12,'out').to(fo+.2,{a:.12},.7);
 fA.to(pu,{y:FY(.12)},.24,'io').to(pu+.28,{y:FY(.5)},.36,'back').sfx(pu+.05,'tick',.7);
 S.sfx(le,'drop',.8);
 S.coverAt=le-.12;S.coverCam={s:1.12,x:0,y:36};

 // ================= B · the foramen as a landscape: extreme close-up (b2, first sentence) =================
 const MB=960,CX=540,CY=1048,KB=.36,RF=.205*MB,RC=.122*MB,DEEP=.62*MB*.36;
 const tB=B.b2.t0-.34,mo=at('b2','most');
 const Bs=stage(6,tB,mo+.42,{px:CX,py:CY});
 (()=>{const r=rng(61),EL=(rx,cy,n=100,am=0,sd=1,k=KB)=>{const N=noise1(sd),o=[];for(let i=0;i<n;i++){const a=i/n*TAU,w=1+am*(N(Math.cos(a)*1.3+5)+N(Math.sin(a)*1.3+9)-1);o.push([CX+Math.cos(a)*rx*w,cy+Math.sin(a)*rx*k*w])}return[o]};
  // tissue behind: deep red distance with soft vessels
  Bs.add(show(pic(-160,420,1240,1300,.5,c=>{const g=c.createRadialGradient(560,760,40,560,820,820);g.addColorStop(0,'#c4524a');g.addColorStop(.4,'#7c2434');g.addColorStop(1,'#260d22');c.fillStyle=g;c.fillRect(-160,420,1400,900);for(let i=0;i<11;i++)M.vessels(c,{from:[-140+i*138,i%2?420:900],dir:i%2?70+r()*40:-60-r()*50,len:520,w:26,color:i%3?'#b03842':'#5a3f7a',seed:40+i,depth:3,lift:8})},{blur:5}),{z:-420}));
  // ligament fibres standing on the horizon, three rows deep
  const reeds=(sd,n,yb,h,cols,z,w)=>Bs.add(free(-140,380,1220,yb+330,c=>{const q=rng(sd),L=[];for(let i=0;i<n;i++){const x=-130+(i+q()*.9)/n*1340,le=(x-CX)/540,H=h*(.85+q()*.55),lean=le*.42+(q()-.5)*.34;L.push([x,H,lean,q()])}L.sort((a,b)=>b[1]-a[1]);for(const[x,H,lean,k]of L){const yb1=yb+Math.pow(Math.abs(x-CX)/540,2.2)*70,pts=[];for(let j=0;j<=14;j++){const u=j/14;pts.push([x+lean*H*u+Math.sin(u*5+k*9)*9*u,yb1+60-(H+60)*u])}M.cut(c,ribbon(pts,u=>w*Math.max(.02,(1-u*.6)*(.8+k*.5)*(u>.9?(1-u)*10:1))),{color:mix(cols[0],cols[1],k),to:mix(cols[2],cols[0],k*.5),lift:7,rough:.6,rim:1.2});M.lines(c,[pts.slice(1,12).map(p=>[p[0]-w*.22,p[1]])],{color:'#ffe3cf',w:1.8,a:.35})}},{z,lift:16,res:1}));
  reeds(5,42,800,430,['#7a2436','#93303c','#3d1226'],-300,15);reeds(9,34,840,330,['#b04a48','#c96456','#6e2233'],-230,17);
  // the root tip: a hill of cementum with the shaft in the middle
  const hill=soft(EL(1010,CY+250,160,.05,7,.47)[0],3);
  Bs.add(S.paper([hill],{color:'#c68f4f',to:'#6b4022',z:-130,lift:22,thick:8,rim:2,rough:1.4,plies:0,res:1.1,tex:.5,seed:62,paint:c=>{
   const gr=c.createRadialGradient(CX-60,CY-30,60,CX,CY+60,760);gr.addColorStop(0,'#ffe3a6');gr.addColorStop(.4,'#f0b465');gr.addColorStop(.75,'#b06a34');gr.addColorStop(1,'#4c2a1c');c.fillStyle=gr;c.fillRect(-600,500,2300,1400);
   // fibre bundles run down the slope as long broken ridges
   const A=[[],[],[],[]];for(let i=0;i<760;i++){const a=r()*TAU,q0=RF*(1.12+4.2*Math.pow(r(),.8)),q1=q0+RF*(.12+.5*r()),p=[];for(let j=0;j<=5;j++){const q=lerp(q0,q1,j/5),b=a+Math.sin(j*1.3+i)*.012;p.push([CX+Math.cos(b)*q,CY+Math.sin(b)*q*KB+Math.pow(Math.max(0,q-RF)/RF,1.6)*7])}A[i%4].push(p)}
   M.lines(c,A[0],{color:'#4a2612',w:3.2,a:.42});M.lines(c,A[1],{color:'#fff0cc',w:2.4,a:.5});M.lines(c,A[2],{color:'#7a4a22',w:5,a:.26});M.lines(c,A[3],{color:'#ffe2ac',w:4,a:.22});
   // terraces of cementum, each a real cut edge
   [[4.3,.10,54],[3.35,.09,34],[2.6,.08,20],[2.05,.065,11],[1.62,.05,5]].forEach(([m,am,dy],i)=>{const e=EL(RF*m,CY+dy,150,am,30+i),u=i/4;c.save();M.cut(c,e,{color:mix('#a9723c','#f4d398',u),to:mix('#6f4424','#cf9a55',u),lift:15-i*1.5,rough:1.8,rim:2,a:.62});c.restore();
    const L1=[],L2=[],n=150;for(let j=0;j<n;j++){const a=j/n*TAU+r()*.03,q0=RF*m*(.97-.05*r()),q1=q0-RF*(.10+.30*r());const p=[0,.5,1].map(v=>{const q=lerp(q0,q1,v);return[CX+Math.cos(a+v*.01)*q,CY+dy*(1-v*.3)+Math.sin(a+v*.01)*q*KB]});(j%2?L1:L2).push(p)}M.lines(c,L1,{color:'#4f2a12',w:2.6,a:.36});M.lines(c,L2,{color:'#fff4d8',w:2.2,a:.42});
    for(let j=0;j<15;j++){const a=r()*TAU,q=RF*m*(.80+.14*r()),X=CX+Math.cos(a)*q,Y=CY+dy+Math.sin(a)*q*KB,w=9+r()*8;M.hole(c,G.ellipse(X,Y,w,w*.46,14),{color:'#6a3a1c',to:'#32170c',depth:5,rough:.6})}});
   // the shaft, ring under ring, each cut off by the lip in front of it
   const D0=[[1,0],[.92,.06],[.83,.14],[.75,.24],[.68,.36],[.62,.50],[.595,.62]];c.save();D0.forEach(([m,dz],i)=>{const cy=CY+dz*MB*.36,e=EL(RF*m,cy,120,.012,20+i),u=i/(D0.length-1);trace(c,e);c.clip();const gx=c.createLinearGradient(CX-RF*m,0,CX+RF*m,0);gx.addColorStop(0,mix('#8a5426','#27100f',u));gx.addColorStop(.5,mix('#d09a58','#4e2416',u));gx.addColorStop(1,mix('#ffe2a6','#91592c',u));c.fillStyle=gx;c.fillRect(CX-RF*1.2,CY-RF,RF*2.4,RF*4);
     const La=[],Lb=[];for(let j=0;j<84;j++){const a=Math.PI+(j+.3*r())/84*Math.PI,q=RF*m,x0=CX+Math.cos(a)*q,y0=cy+Math.sin(a)*q*KB;(j%2?La:Lb).push([[x0,y0+4],[x0*.985+CX*.015,y0+MB*.028+r()*8]])}M.lines(c,La,{color:'#fff0cc',w:2.2,a:.34*(1-u*.7)});M.lines(c,Lb,{color:'#3a1a0c',w:2.4,a:.34});
     c.save();c.shadowColor='rgba(10,3,8,.95)';c.shadowBlur=24;c.shadowOffsetX=9;c.shadowOffsetY=12;c.lineWidth=40;c.strokeStyle='#120608';c.beginPath();c.ellipse(CX,cy,RF*m+20,(RF*m+20)*KB+5,0,0,TAU);c.stroke();c.restore();c.lineWidth=3;c.strokeStyle='rgba(255,238,200,'+(.55*(1-u))+')';c.beginPath();c.ellipse(CX,cy+2,RF*m-2,(RF*m-2)*KB,0,Math.PI*1.03,Math.PI*1.97);c.stroke()});
   trace(c,EL(RC,CY+DEEP,90,.01,3));c.clip();c.fillStyle='#0c0408';c.fillRect(0,0,1400,1800);c.restore();
   fall(c,CX-50,CY-60,430,1000,'#190818',.85,[-600,500,2300,1400])}}));
 })();
 // the collar, the file, and the ligament in front
 const gB=S.group({px:CX,py:CY,z:-96});Bs.add(gB);
 const ringB=S.paper([...G.ellipse(CX,CY+3,RF*1.36,RF*1.36*KB+16,110),...G.ellipse(CX,CY-3,RF*1.03,RF*1.03*KB,110)],{px:0,py:0,color:'#ffd457',to:'#b06f10',edge:'#80490a',lift:16,thick:15,rim:2.4,rough:.2,plies:0,res:1.5,tex:.22,paint:c=>{M.foil(c,CX-300,CY-130,600,260,{a:.85});const e=(q,dy,w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.ellipse(CX,CY+dy,RF*q,RF*q*KB+(q-1)*30,0,0,TAU);c.stroke()};e(1.20,-2,7,'rgba(255,251,226,.95)');e(1.27,4,3,'rgba(124,66,6,.45)');e(1.09,0,4,'rgba(110,56,6,.55)');for(let i=0;i<72;i++){const a=i/72*TAU,q=1.31;M.lines(c,[[[CX+Math.cos(a)*RF*(q-.03),CY+3+Math.sin(a)*(RF*(q-.03)*KB+9)],[CX+Math.cos(a)*RF*(q+.02),CY+3+Math.sin(a)*(RF*(q+.02)*KB+13)]]],{color:i%2?'#8a5209':'#fff1b8',w:2.4,a:.7})}}});gB.add(ringB);
 const fB=S.group({z:-92}),fBs=free(-92,-10,92,1100,c=>steel(c,fileHalf(MB),1090,{tip:58,edge:d=>MB*.135+d*.03,res:1.7,bounce:d=>.5*Math.exp(-Math.pow((d-520)/150,2))}),{lift:26,res:1.4,sh:.75});fB.add(fBs);Bs.add(fB);
 // the shaft hides the lower part of the file: the window ends at the front lip of the narrowest ring
 fB.window=c=>{c.rect(-400,-800,2000,800+CY);c.ellipse(CX,CY,RF*1.02,RF*1.02*KB,0,0,TAU)};
 const pa=at('b2','patency'),sm=at('b2','small'),TB=mm=>CY-mm*MB*.93;
 fBs.set(-9,{x:CX,y:TB(-.30)});fBs.to(tB+.15,{y:TB(.03)},.6,'soft').to(pa-.18,{y:TB(.5)},.62,'back').sfx(pa-.15,'slide',.9);
 const goldB=S.glow({x:CX,y:CY,r:460,color:'#ffcf5a',a:.12});gB.add(goldB);goldB.to(pa+.1,{a:.42},.15,'out').to(pa+.3,{a:.14},.8);
 const tagB=S.tag('size 10 file',{size:46,color:'#6d4bb0',ink:'enamel',align:'left',x:640,y:744,z:30,lift:16});tagB.from(sm-.1,{x:760,a:0,rot:5},.42,'back').sfx(sm-.05,'tap',.7);
 const ptr=S.paper(G.poly([[596,736],[650,722],[650,766]]),{color:'#6d4bb0',z:29,lift:12,thick:2});ptr.from(sm-.02,{x:80,a:0},.42,'back');Bs.add(ptr);Bs.add(tagB);
 // ligament in front, soft and dark
 Bs.add(free(-200,1000,1280,1560,c=>{const q=rng(17);for(let i=0;i<30;i++){const L=i<15,x=L?-170+q()*330:920+q()*330,H=200+q()*330,p=[];for(let j=0;j<=12;j++){const u=j/12;p.push([x+(L?1:-1)*(u*u*70)+Math.sin(u*4+i)*16,1540-H*u])}M.cut(c,ribbon(p,u=>26*(1-u*.7)),{color:'#4d1629',to:'#25091d',lift:8,rough:.5,rim:1})}},{z:110,blur:6,res:.5,shadow:0}));
 backing(Bs,'#8a3040','#2a0e22',540,760);Bs.set(-9,{s:.70});Bs.to(tB,{s:1},.72,'io').to(tB+.8,{s:1.07},2.6,'sine');
 A.to(tB-.06,{s:3.4},.62,'in');iris(Bs,tB,.6,AX,AY,{x1:540,y1:900,r1:1250,order:20,e:'io'});S.sfx(tB,'whoosh',.9);

 // ================= C · a night city whose chimneys are tooth roots (b2, 73 of 100) =================
 const glowDab=(c,x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r),q=P.hex(col);g.addColorStop(0,P.rgb(q,a));g.addColorStop(.3,P.rgb(q,a*.5));g.addColorStop(.65,P.rgb(q,a*.14));g.addColorStop(1,P.rgb(q,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
 // one root, tip up, standing on a roof. x,y = middle of its foot
 const rootShape=(x,y,h,w,b=0)=>{const L=[],R=[];for(let i=0;i<=22;i++){const u=i/22,v=Math.pow(u,1.5),hw=w*.5*(v<.04?.24+v*3:.34+.66*Math.pow(v,.8)),yy=y-h+h*v,dx=b*Math.pow(1-v,1.7)*w;L.push([x-hw+dx,yy+(u<.05?2:0)]);R.unshift([x+hw+dx,yy+(u<.05?2:0)])}return[[...L,...R]]};
 const chim=(c,x,y,h,w,pal,sd)=>{const r=rng(sd*97+3),b=(r()-.5)*.8,s=rootShape(x,y,h,w,b),tx=x+b*w;M.cut(c,s,{color:pal[0],to:pal[1],lift:w*.13,rough:.4,rim:Math.max(.7,w*.022)});c.save();trace(c,s);c.clip();const g=c.createLinearGradient(x-w*.5,0,x+w*.5,0);g.addColorStop(0,P.rgb(P.hex(pal[2]),.55));g.addColorStop(.3,P.rgb(P.hex(pal[2]),0));g.addColorStop(.62,P.rgb(P.hex(pal[3]),0));g.addColorStop(1,P.rgb(P.hex(pal[3]),.72));c.fillStyle=g;c.fillRect(x-w,y-h-4,w*2,h+8);const A=[];for(let i=0;i<5;i++){const yy=y-h*(.12+.17*i),k=w*.6;A.push([[x-k,yy+w*.10],[x,yy+w*.17],[x+k,yy+w*.08]])}M.lines(c,A,{color:pal[3],w:Math.max(.8,w*.022),a:.45});c.restore();
  c.fillStyle=pal[4];c.beginPath();c.ellipse(tx,y-h+w*.035,w*.145,w*.062,0,0,TAU);c.fill();c.lineWidth=Math.max(.8,w*.03);c.strokeStyle=pal[5];c.beginPath();c.ellipse(tx,y-h+w*.035,w*.15,w*.066,0,0,TAU);c.stroke();return tx};
 const DIM=['#6a7fa8','#34456f','#a9bbdc','#131c3b','#0a1028','rgba(170,190,225,.55)'],LIT=['#ffedbd','#e2a04a','#fffdf0','#8a4415','#ffcf5f','rgba(255,250,220,.95)'];
 // a terrace of roofs with a row of roots on it
 const roofs=(c,x0,x1,y,dep,cols,sd,tile=16)=>{const r=rng(sd),p=[[x0,y+dep]];let x=x0,up=false;p.push([x0,y+4]);while(x<x1){const w=70+r()*90;p.push([x+w*.12,y+(up?9:0)+r()*3]);p.push([x+w*.92,y+(up?9:0)+r()*3]);x+=w;up=!up}p.push([x1,y+4],[x1,y+dep]);
  M.cut(c,[p],{color:cols[0],to:cols[1],lift:9,rough:.8,rim:1.3});c.save();trace(c,[p]);c.clip();for(let j=0;j*tile*.62<dep;j++){const A=[],yy=y+8+j*tile*.62;for(let X=x0-tile+(j&1?tile/2:0);X<x1;X+=tile)A.push([...Array(7)].map((_,k)=>[X+tile*k/6,yy+Math.sin(k/6*Math.PI)*tile*.42]));M.lines(c,A,{color:cols[2],w:1.5,a:.5});M.lines(c,A.map(l=>l.map(q=>[q[0],q[1]+1.8])),{color:cols[3],w:1.1,a:.28})}
  const g=c.createLinearGradient(0,y,0,y+dep);g.addColorStop(0,P.rgb(P.hex(cols[3]),.25));g.addColorStop(.2,P.rgb(P.hex(cols[1]),0));g.addColorStop(1,P.rgb(P.hex(cols[2]),.85));c.fillStyle=g;c.fillRect(x0,y-10,x1-x0,dep+20);c.restore();
  M.lines(c,[p.slice(1,-1)],{color:cols[3],w:2.6,a:.65})};
 // a small house: gable to the street (k=0) or roof to the street (k=1). y = ridge
 const win=(c,x,y,w,h,on,fr)=>{M.hole(c,[[[x-w/2,y+h],[x-w/2,y+w*.3],[x-w*.32,y+w*.06],[x,y-w*.08],[x+w*.32,y+w*.06],[x+w/2,y+w*.3],[x+w/2,y+h]]],{color:on?'#fff1b0':'#0a1026',to:on?'#ff9f38':'#18214a',depth:on?1.5:4,rough:.2,lip:on?'rgba(255,246,205,.9)':'rgba(150,170,215,.4)'});M.lines(c,[[[x,y],[x,y+h]],[[x-w/2,y+h*.5],[x+w/2,y+h*.5]]],{color:fr,w:Math.max(1.2,w*.09),a:.95})};
 const house=(c,x,y,w,k,pal,r)=>{const[A,Z,lo,hi]=pal,H=w*1.5,e=w*.06;
  if(k){const p=[[x-w*.44,y],[x+w*.44,y],[x+w*.53,y+w*.36],[x-w*.53,y+w*.36]];M.cut(c,[[[x-w*.46,y+w*.3],[x+w*.46,y+w*.3],[x+w*.46,y+H],[x-w*.46,y+H]]],{color:mix(A,Z,.45),to:lo,lift:6,rough:.4,rim:1});M.cut(c,[p],{color:A,to:Z,lift:7,rough:.5,rim:1.3});c.save();trace(c,[p]);c.clip();const t=w*.115;for(let j=0;j<5;j++){const yy=y+w*.03+j*w*.08,L=[];for(let X=x-w*.6+(j&1?t/2:0);X<x+w*.6;X+=t)L.push([...Array(6)].map((_,q)=>[X+t*q/5,yy+Math.sin(q/5*Math.PI)*w*.045]));M.lines(c,L,{color:lo,w:1.5,a:.6});M.lines(c,L.map(l=>l.map(q=>[q[0],q[1]+1.7])),{color:hi,w:1,a:.32})}c.restore();M.lines(c,[[[x-w*.45,y],[x+w*.45,y]]],{color:hi,w:2.6,a:.8})}
  else{const g=[[x-w*.40,y+w*.40],[x,y+w*.02],[x+w*.40,y+w*.40],[x+w*.40,y+H],[x-w*.40,y+H]];M.cut(c,[g],{color:mix(A,Z,.3),to:lo,lift:6,rough:.4,rim:1});c.save();trace(c,[g]);c.clip();const L=[];for(let j=0;j<9;j++)L.push([[x-w*.5,y+w*(.12+j*.085)],[x+w*.5,y+w*(.12+j*.085)]]);M.lines(c,L,{color:lo,w:1.2,a:.4});c.restore();
   const b=[[[x-w*.54,y+w*.43],[x,y-e],[x+w*.54,y+w*.43],[x+w*.48,y+w*.50],[x,y+w*.085],[x-w*.48,y+w*.50]]];M.cut(c,b,{color:mix(A,'#ffffff',.14),to:A,lift:7,rough:.4,rim:1.4});M.lines(c,[[[x-w*.51,y+w*.44],[x,y-e*.2],[x+w*.51,y+w*.44]]],{color:hi,w:1.8,a:.7})}};
 // row = roofs with cold roots, the lit ones over them, their files behind, their light on top
 const cityRow=(g,{y,h,w,sp,xs,on,cols,sd,dep=150,z=0,res=1.25,ft=.34,edge=1})=>{const o={},x0=xs[0]-sp*1.7,x1=xs[xs.length-1]+sp*1.7,k=xs.map((_,i)=>(i+sd)%2),r0=rng(sd+5),hx=xs.map((x,i)=>x+(k[i]?-.10:.22)*sp*-1),ry=xs.map((_,i)=>y+(k[i]?0:-sp*.10)+(r0()-.5)*sp*.06),fy=xs.map((x,i)=>ry[i]+(k[i]?sp*.10:sp*.30)),ty=xs.map((x,i)=>x+((rng((sd+i)*97+3)()-.5)*.8)*w),top=i=>fy[i]-h;
  const tone=i=>{const q=rng(sd*3+i)(),m=[['#2f4a86','#1a2a5a'],['#4a3f80','#2a2456'],['#2c5a80','#173452'],['#3a3a78','#201f4c']][Math.floor(q*4)];return[mix(m[0],cols[0],.55),mix(m[1],cols[1],.55),cols[2],cols[3]]};
  o.files=free(x0,y-h*1.8,x1,y+h*.2,c=>{xs.forEach((x,i)=>{if(!on[i])return;const fw=Math.max(2.4,w*.075);c.save();c.translate(ty[i],top(i)-h*ft);steel(c,d=>fw*(.62+d/(h*2)),h*ft+h*.25,{tip:fw*2,edge:()=>fw*3.4,res:3});c.restore()})},{lift:3,res:1.8,shadow:0,z});g.add(o.files);
  o.base=free(x0,y-h*1.3,x1,y+dep,c=>{if(edge){house(c,hx[0]-sp,y+4,sp,1,tone(-1),r0);house(c,hx[hx.length-1]+sp,y+4,sp,1,tone(77),r0)}
   for(const pass of[0,1])xs.forEach((x,i)=>{if(k[i]===pass)return;chim(c,x,fy[i]+h*.06,h*1.06,w,DIM.map((q,j)=>j<4?mix(q,cols[0],.25):q),sd+i);M.cut(c,G.rrect(x-w*.62,fy[i]-h*.05,w*1.24,h*.13,2),{color:'#7a4a4e',to:'#3c2540',lift:3,rough:.3,rim:.8});house(c,hx[i],ry[i],sp,k[i],tone(i),r0);k[i]?0:win(c,hx[i],ry[i]+sp*.30,sp*.20,sp*.25,false,cols[1]);k[i]?(M.cut(c,[[[hx[i]+sp*.06,ry[i]+sp*.34],[hx[i]+sp*.06,ry[i]+sp*.13],[hx[i]+sp*.21,ry[i]+sp*.01],[hx[i]+sp*.36,ry[i]+sp*.13],[hx[i]+sp*.36,ry[i]+sp*.34]]],{color:tone(i)[0],to:tone(i)[1],lift:4,rough:.3,rim:1.2}),win(c,hx[i]+sp*.21,ry[i]+sp*.13,sp*.17,sp*.17,false,cols[1])):0});
   const q=c.createLinearGradient(0,y+sp*.3,0,y+dep*.75);q.addColorStop(0,P.rgb(P.hex(cols[2]),0));q.addColorStop(1,P.rgb(P.hex(cols[2]),.8));c.globalCompositeOperation='source-atop';c.fillStyle=q;c.fillRect(x0,y,x1-x0,dep)},{lift:12,res,z});g.add(o.base);
  o.lit=free(x0,y-h*1.3,x1,y+h,c=>xs.forEach((x,i)=>{if(!on[i])return;c.save();c.beginPath();c.rect(x-w*2,y-h*2,w*4,fy[i]-h*.05-(y-h*2));c.clip();chim(c,x,fy[i]+h*.06,h*1.06,w,LIT,sd+i);c.restore();k[i]?win(c,hx[i]+sp*.21,ry[i]+sp*.13,sp*.17,sp*.17,true,'#7a3d12'):win(c,hx[i],ry[i]+sp*.30,sp*.20,sp*.25,true,'#7a3d12')}),{lift:4,res,shadow:0,dir:'right',z});g.add(o.lit);
  const gl=pic(x0,y-h*2.2,x1,y+h*1.6,.4,c=>xs.forEach((x,i)=>{if(!on[i])return;glowDab(c,ty[i],top(i),h*.95,'#ffb545',.66);glowDab(c,x,fy[i]-h*.35,h*.7,'#ff9a3a',.2);k[i]?glowDab(c,hx[i]+sp*.21,ry[i]+sp*.2,h*.5,'#ff9a3a',.5):glowDab(c,hx[i],ry[i]+sp*.4,h*.6,'#ff9a3a',.5)}));o.glow=S.dyn(c=>{const b=gl();c.globalCompositeOperation='screen';c.drawImage(b.cv,b.x,b.y,b.w,b.h);c.globalCompositeOperation='source-over'},{z});o.glow.drop=gl.drop;g.add(o.glow);o.tx=ty;o.top=top;return o};
 const nightSky=(g,hy,cols=['#0c1434','#2a2558','#7b3f5e','#ee9450'],o={})=>{g.add(show(pic(-160,360,1240,1500,.5,c=>{const q=c.createLinearGradient(0,440,0,hy+30);cols.forEach((k,i)=>q.addColorStop([0,.42,.8,1][i],k));c.fillStyle=q;c.fillRect(-160,360,1400,1140);const r=rng(o.sd||8);for(let i=0;i<120;i++){const y=400+Math.pow(r(),1.5)*(hy-460),x=-160+r()*1400,s=.8+r()*2.2;c.fillStyle=`rgba(255,244,214,${.25+.6*r()})`;c.beginPath();c.arc(x,y,s,0,7);c.fill()}}),{z:-460}))};
 const cloud=(g,y,col,to,z,sd,o={})=>{const r=rng(sd),p=[[-220,y+240]];let x=-220;while(x<1300){const w=60+r()*130,h=(o.h||50)*(.4+r()*.9);for(let j=0;j<=8;j++)p.push([x+w*j/8,y-Math.sin(j/8*Math.PI)*h+Math.sin(x*.004+sd)*22]);x+=w}p.push([1300,y+240]);const n=S.paper([p],{color:col,to,z,lift:16,thick:4,rim:1.4,rough:1,res:.9,sh:.5,paint:c=>M.plies(c,[p],{n:2,step:15,first:.8,color:mix(col,'#ffffff',.02),to:mix(col,'#ffb98a',.10),lift:5,rough:1})});g.add(n);return n};

 const tC=mo-.30,b3t=B.b3.t0;
 const Cs=stage(5,tC,b3t+.75,{px:540,py:1100});
 nightSky(Cs,830);
 cloud(Cs,700,'#29305f','#3d3a6e',-420,3,{h:46});cloud(Cs,760,'#4a3c70','#7a4a6c',-380,14,{h:40});
 // far roofs in haze
 Cs.add(free(-140,740,1220,960,c=>{const r=rng(3);let p=[[-140,960]],x=-140;while(x<1220){const w=16+r()*34,h=22+r()*58;p.push([x,846-h*.5],[x+w*.5,846-h*.5-w*.42],[x+w,846-h*.5]);x+=w}p.push([1220,960]);M.cut(c,[p],{color:'#8a5468',to:'#5c4170',lift:6,rough:.4,rim:1});p=[[-140,960]];x=-140;while(x<1220){const w=22+r()*40,h=10+r()*44;p.push([x,870-h*.5],[x+w*.4,870-h*.5-w*.34],[x+w*.9,870-h*.5]);x+=w}p.push([1220,960]);M.cut(c,[p],{color:'#5f4a78',to:'#43406f',lift:6,rough:.4,rim:1})},{z:-330,lift:8,shadow:0}));
 // the sign: numbers on a scaffold
 const SG=S.group({px:540,py:860,z:-250});Cs.add(SG);
 SG.add(free(220,690,860,960,c=>{const A=[],B1=[],X=[268,404,540,676,812];X.forEach(x=>A.push([[x,700],[x,950]]));[742,806,870,934].forEach(y=>A.push([[256,y],[824,y]]));for(let i=0;i<4;i++)for(let j=0;j<4;j++){B1.push([[X[i],742+(j-1)*64],[X[i+1],742+j*64]]);B1.push([[X[i+1],742+(j-1)*64],[X[i],742+j*64]])}const bar=(L,w,a,b)=>L.forEach(l=>{const[p,q]=l,d=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=-(q[1]-p[1])/d*w/2,ny=(q[0]-p[0])/d*w/2;M.cut(c,[[[p[0]+nx,p[1]+ny],[q[0]+nx,q[1]+ny],[q[0]-nx,q[1]-ny],[p[0]-nx,p[1]-ny]]],{color:a,to:b,lift:3,rough:.2,rim:.8})});bar(B1,5,'#6b4a5c','#3a2a4a');bar(A,10,'#94606a','#4d3558');for(const x of X)for(const y of[742,806,870])M.cut(c,G.ellipse(x,y,7,7,12),{color:'#e8b27a',to:'#8a5a4a',lift:2,rough:0,rim:.6})},{lift:9,res:1.3}));
 const back73=S.counter({size:206,weight:800,color:'#6b3a16',suffix:'%',x:548,y:653,z:10,lift:18,thick:12,res:1.2});SG.add(back73);
 const n73=S.counter({size:206,weight:800,color:'#ffe07a',to:'#f0a428',suffix:'%',x:540,y:642,z:12,lift:8,thick:5,res:1.2});SG.add(n73);
 const pl73=S.tag('of 46 schools that replied',{size:39,color:'#101638',ink:'#fff6e0',x:540,y:770,z:24,lift:10,r:10});SG.add(pl73);
 const glS=S.glow({x:540,y:650,r:520,color:'#ffb24a',a:.10,z:-20});SG.add(glS);
 // ten terraces of ten. 73 light up
 const per=[7,8,7,7,8,7,7,8,7,7],RW=[],r73=rng(73);
 for(let i=0;i<10;i++){const u=i/9,y=872+(1340-872)*Math.pow(u,1.1),sp=lerp(90,102,u),hz=lerp(.78,0,Math.pow(u,.7)),q=[...Array(10).keys()].sort(()=>r73()-.5).slice(0,per[i]),on=[...Array(10)].map((_,k)=>q.includes(k)),xs=on.map((_,k)=>540+(k-4.5+(i%2?.25:-.25))*sp);if(i===6&&!on[4]){on[4]=true;on[on.findIndex((v,k)=>v&&k!==4)]=false}
  const cols=['#33477c','#1c2850','#0b1230','#8ea6da'].map((k,j)=>mix(k,['#8a6a90','#6a5486','#4a3c6a','#e8b4a0'][j],hz));const h=lerp(56,86,u);RW.push({...cityRow(Cs,{y,h,w:lerp(29,43,u),sp,xs,on,cols,sd:301+i*21,z:lerp(-240,20,u)}),xs,on,y,h})}
 const seed=RW[6],SX=seed.tx[4],SY=seed.top(4);
 [6,5,7,4,8,3,9,2,1,0].forEach((i,k)=>{const R=RW[i],t=at('b2','most')+.62+k*.235;if(k){R.lit.set(-9,{wipe:0});R.lit.to(t,{wipe:1},.5,'sine')}else{R.lit.set(-9,{wipe:0});R.lit.to(t-.3,{wipe:1},.5,'sine')}R.glow.set(-9,{a:0});R.glow.to(t+.12,{a:1},.5);R.files.set(-9,{y:R.h*.42});R.files.to(t+.2,{y:0},.5,'back');S.sfx(t+.1,'tick',.45);
  const te=at('b2','teach');R.files.to(te+k*.035,{y:-R.h*.14},.16,'out').to(te+.17+k*.035,{y:0},.4,'bounce')});
 for(const n of[n73,back73]){n.set(-9,{v:4});n.from(mo+.42,{s:.5,a:0},.4,'back');n.to(mo+.50,{v:73},2.40,'io')}S.sfx(mo+.45,'pop',.6);glS.to(mo+.6,{a:.34},2.3);S.sfx(at('b2','teach'),'pop',.8);
 pl73.from(at('b2','survey')-.1,{fold:88,a:0},.45,'back').sfx(at('b2','survey'),'flip',.7);
 // the picture we just left shrinks into one chimney of the city
 Cs.k.x=undefined;delete Cs.k.x;Cs.set(-9,{s:2.7,x:(540-SX)*2.7*0,y:0});Cs.px=SX;Cs.py=SY;Cs.set(-9,{x:540-SX,y:930-SY,s:2.7});Cs.to(tC+.08,{x:0,y:0,s:1},.85,'io');
 Bs.to(tC,{s:.12},.62,'in');iris(Bs,tC,.62,540,930,{r0:1250,r1:9,x1:540,y1:930,order:21,e:'io'});S.sfx(tC,'whoosh',.8);

 // ================= D · the worry: soot out of the chimney (b3, first sentence) =================
 const pushT=at('b3','pushing'),deb=at('b3','debris'),lab=at('b3','lab'),settled=at('b3','settled');
 const tD=b3t-.30,Ds=stage(7,tD,lab+.35,{px:SX,py:SY});
 const MD=290,DX=418,DY=1012;
 nightSky(Ds,1240,['#0b1130','#231f52','#5c3a66','#c46a4c'],{sd:19});
 // moon, cut in rings
 (()=>{const mx=742,my=846,m=S.paper(G.ellipse(mx,my,262,262,90),{color:'#ffe7b0',to:'#f2b567',z:-400,lift:20,thick:4,rim:1.6,rough:.6,plies:0,res:1,paint:c=>{const r=rng(12);[[.86,'#ffeec6'],[.70,'#fff4d8'],[.52,'#fff9e8']].forEach(([k,q],i)=>M.cut(c,G.blob(mx-12*i,my-10*i,262*k,262*k,{seed:5+i,amp:.03}),{color:q,to:'#ffd996',lift:7,rough:1,rim:1.4}));for(let i=0;i<16;i++){const a=r()*TAU,q=230*Math.sqrt(r()),w=9+r()*30;M.hole(c,G.blob(mx+Math.cos(a)*q,my+Math.sin(a)*q,w,w*.9,{seed:30+i,amp:.12}),{color:'#f0bd74',to:'#e3a45c',depth:4,rough:.6,a:.8})}}});Ds.add(m);Ds.add(S.glow({x:mx,y:my,r:560,color:'#ffb866',a:.34,z:-405}))})();
 cloud(Ds,1010,'#3a2f63','#6a4468',-360,41,{h:44});
 // roofs below, close and dark
 {const mk=(y,h,w,sp,n,off,z,hz,sd)=>{const xs=[...Array(n)].map((_,i)=>540+(i-(n-1)/2)*sp+off);return cityRow(Ds,{y,h,w,sp,xs,on:xs.map(()=>false),cols:['#2f3f72','#18224a','#0a0f28','#7f96cc'].map((k,j)=>mix(k,['#7a4a6a','#4a3560','#33264e','#d09a90'][j],hz)),sd,z,dep:260})};
  const a=mk(1120,70,36,120,9,20,-300,.55,511),b=mk(1196,96,50,165,7,-30,-220,.25,523);[a,b].forEach(q=>{q.lit.hide(0);q.glow.hide(0);q.files.hide(0)})}
 const Dg=S.group({px:DX,py:DY,rot:7,z:0});Ds.add(Dg);
 const rootD=rootCut({mm:MD,seed:14,deep:3.4,z:0,L:[60,120],r0:220,r1:640,dark:'#1a1236',da:.80,x:DX,y:DY,px:0,py:0,lift:26,after:(c,{out})=>{const n=nrm(out);M.lines(c,[out.filter((v,i)=>v[0]>0&&v[1]>6).map(v=>[v[0]-5,v[1]+3])],{color:'#ffd89a',w:8,a:.55});M.lines(c,[out.filter(v=>v[0]<0&&v[1]>6).map(v=>[v[0]+4,v[1]+2])],{color:'#8fa6e6',w:5,a:.4})}});Dg.add(rootD);
 // a cloud: round lobes meeting in creases
 const cumulus=(R,n,sd,sq=.84)=>{const r=rng(sd),w=[...Array(n)].map(()=>.7+r()*.7),T=w.reduce((a,b)=>a+b),p=[];let a=r()*6;for(const k of w){const da=k/T*TAU,h=.15+.10*r();for(let j=0;j<14;j++){const u=j/14,q=R*(.86+h*Math.sqrt(Math.sin(Math.PI*(u*.96+.02))));p.push([Math.cos(a+da*u)*q,Math.sin(a+da*u)*q*sq])}a+=da}return[p]};
 const chipsC=['#f2dcae','#d9b071','#b98548','#8a5a30','#5a3522','#efe0c0'],chip=(r,s)=>{const n=5+Math.floor(r()*3),p=[];for(let i=0;i<n;i++){const a=i/n*TAU+r()*.5,q=s*(.6+r()*.55);p.push([Math.cos(a)*q,Math.sin(a)*q*.72])}return[p]};
 // packed debris rides up on the file and leaves through the mouth
 const plugG=S.group({});plugG.window=c=>{c.rect(DX-90,DY-4,180,900)};Dg.add(plugG);
 const plug=free(-64,-10,64,330,c=>{const r=rng(88);for(let i=0;i<190;i++){const y=r()*318,w=canalHalf(.05+y/MD)*MD*.92,x=(r()*2-1)*w;M.cut(c,G.add?chip(r,7+r()*10).map(p=>p.map(q=>[q[0]+x,q[1]+y])):0,{color:chipsC[Math.floor(r()*6)],lift:3,rough:.3,rim:.9})}},{lift:5,res:1.6});plugG.add(plug);
 const fD=free(-60,-8,60,900,c=>steel(c,fileHalf(MD),890,{tip:24,edge:d=>MD*(.17+.03*d/MD),res:2.2}),{lift:12,res:1.6});Dg.add(fD);
 const yD=mm=>DY-mm*MD;plug.set(-9,{x:DX,y:yD(-.12)});fD.set(-9,{x:DX,y:yD(-1.16)});
 fD.to(tD+.5,{y:yD(-1.02)},.7,'io');plug.to(tD+.5,{y:yD(-.03)},.7,'io');
 fD.to(pushT-.05,{y:yD(.26)},.78,'back').sfx(pushT-.02,'slide',1);plug.to(pushT-.05,{y:yD(1.2)},.62,'in');
 // soot: puffs of dusty paper behind, chips in front
 const puffs=S.group({});Dg.add(puffs);
 [[-120,-150,150,.0],[150,-210,190,.06],[20,-290,170,.12],[-240,-270,120,.2],[330,-300,130,.2],[260,-90,100,.26]].forEach(([dx,dy,R0,d],i)=>{const p=S.paper(cumulus(R0*1.08,9+i%3,700+i),{px:0,py:0,x:DX+dx,y:DY+dy,color:mix('#8a5f4a','#6b4658',i/6),to:mix('#4d2f3c','#3a2442',i/6),lift:16,thick:4,rim:1.8,rough:1.2,res:.9,z:-30+i*8,seed:200+i,paint:c=>{const sh=cumulus(R0*1.08,9+i%3,700+i);M.plies(c,sh,{n:4,step:R0*.12,first:.8,color:mix('#a87a5a','#8a5a66',i/6),to:'#e8bd8c',lift:6,rough:1.2});const r=rng(i+50);for(let k=0;k<34;k++){const a=r()*TAU,q=R0*.8*Math.sqrt(r());M.cut(c,chip(r,3+r()*6).map(z=>z.map(v=>[v[0]+Math.cos(a)*q,v[1]+Math.sin(a)*q*.8])),{color:chipsC[Math.floor(r()*6)],lift:2,rough:.2,rim:.7,a:.9})}}});puffs.add(p);
  p.from(deb-.14+d,{x:DX,y:DY+10,s:.06,rot:-40},.62,'out').to(deb+.5+d,{x:DX+dx*1.16+18,y:DY+dy*1.1-14,s:1.08,rot:6},1.6,'sine')});
 {const r=rng(321);for(let i=0;i<40;i++){const a=-Math.PI/2+(r()-.40)*2.3,q=120+r()*400,s=11+r()*24,n=S.paper(chip(r,s),{px:0,py:0,color:chipsC[i%6],to:mix(chipsC[i%6],'#3a2030',.35),lift:14,thick:3,rim:1.3,rough:.5,res:1.6,z:10+i*4,plies:0}),X=DX+Math.cos(a)*q*1.15,Y=DY-20+Math.sin(a)*Math.min(q,330)*.95;n.set(-9,{x:X,y:Y});Dg.add(n);const t0=deb-.16+r()*.34;n.from(t0,{x:DX+(r()-.5)*30,y:DY+20,rot:-200+r()*400,s:.5},.55,'out');n.to(t0+.55,{y:Y+10+r()*16,x:X+8,rot:'+=20'},1.4,'sine')}}
 S.sfx(deb-.05,'tear',.8);S.sfx(deb+.12,'whoosh',.5);
 Ds.add(S.paper(G.rect(-200,1262,1500,300),{color:'#141a40',to:'#070a20',z:-150,shadow:0,thick:0,rim:0,rough:0,plies:0,res:.5}));Ds.kids.splice(Ds.kids.indexOf(Dg),0,Ds.kids.pop());
 {const n0=Ds.kids.length,xs=[...Array(7)].map((_,i)=>540+(i-3)*216+64),q=cityRow(Ds,{y:1302,h:128,w:66,sp:216,xs,on:xs.map(()=>false),cols:['#26346a','#121b42','#070b22','#6f88c4'],sd:541,z:-140,dep:260});q.lit.hide(0);q.glow.hide(0);q.files.hide(0);Ds.kids.splice(Ds.kids.indexOf(Dg),0,...Ds.kids.splice(n0))}
 // a neighbour's chimney, close and out of focus
 Ds.add(free(820,1000,1320,1560,c=>{chim(c,1070,1560,500,250,['#2b2f63','#12143a','#6f7fc4','#05061a','#04050f','rgba(150,165,225,.5)'],8)},{z:110,blur:7,res:.5,shadow:0}));
 // out of the town, into one chimney
 Cs.to(tD-.05,{s:3.1,x:540-SX,y:1010-SY},.75,'in');
 backing(Ds,'#4a3264','#0b1130',540,1100);Ds.k.s=[{t:-1e9,d:0,a:.72,b:.72,e:E.lin}];Ds.to(tD,{s:1},.62,'io');
 iris(Ds,tD,.60,540,960,{r1:1300,order:22,e:'io'});S.sfx(tD,'whoosh',.8);

 // ================= E · the lab balance that never settles (b3, second sentence) =================
 const b4t=B.b4.t0,tE=lab+.10,Es=stage(8,tE,b4t+.42);
 // soot rolls past the lens and the room behind it changes
 const smokeWipe=(t,d,order,cols,sd)=>{const g=S.group({order,t0:t,t1:t+d+.12});cols.forEach(([a,b,z],i)=>{const r=rng(sd+i),edge=(x,dir)=>{const o=[];let y=dir>0?360:1500;while(dir>0?y<1500:y>360){const h=90+r()*150,x0=x+(r()-.5)*90;for(let j=0;j<=12;j++)o.push([x0+Math.sin(j/12*Math.PI)*h*.62*dir,y+dir*h*j/12]);y+=dir*h}return o},p=[[...edge(1330,1),...edge(-250,-1)]];
   const n=S.paper(p,{px:0,py:0,color:a,to:b,lift:26,thick:6,rim:2,rough:1.4,res:.7,z,paint:c=>{M.plies(c,p,{n:2,step:30,first:.8,color:mix(a,'#d9a878',.18),to:mix(a,'#f0c896',.40),lift:9,rough:1.4});
     for(let j=0;j<8;j++){const X=1190-j*188,e=[];let y=330;while(y<1520){const h=70+r()*150,x0=X+(r()-.5)*96,m=.5+r()*.24;for(let q=0;q<=14;q++)e.push([x0+Math.sin(q/14*Math.PI)*h*m,y+h*q/14]);y+=h}const s=[[[-600,330],...e,[-600,1540]]],u=(j%3)/2;M.cut(c,s,{color:mix(a,['#c98f68','#8a5a5c','#e0b184'][j%3],.46),to:mix(b,'#6a4454',.35),lift:26,rough:1.2,rim:2.4});c.save();trace(c,s);c.clip();for(const[w,k]of[[44,.18],[92,.12]]){c.lineWidth=2.6;c.strokeStyle='rgba(255,226,186,'+k*1.7+')';c.beginPath();e.forEach((q,i)=>i?c.lineTo(q[0]-w,q[1]):c.moveTo(q[0]-w,q[1]));c.stroke()}for(let i=0;i<5;i++){const cx=X-60+r()*70,cy=380+r()*1060,R0=20+r()*34,L=[];for(let q=0;q<22;q++){const an=q*.42,f=R0*(.12+q*.04);L.push([cx+Math.cos(an)*f,cy+Math.sin(an)*f*.86])}M.lines(c,[L],{color:'#ffe0b4',w:2.4,a:.22})}c.restore()}
     for(let k=0;k<130;k++){const s=6+r()*17,x=-200+r()*1480,y=400+r()*1050;M.cut(c,chip(r,s).map(q=>q.map(v=>[v[0]+x,v[1]+y])),{color:chipsC[Math.floor(r()*6)],lift:4,rough:.4,rim:1})}}});g.add(n);n.set(-9,{x:1720});n.to(t+i*.05,{x:-1800},d,'lin')});return g};
 smokeWipe(lab-.30,.80,30,[['#4a3044','#2e1d38',10],['#8a6250','#573a44',50]],61);S.sfx(lab-.25,'whoosh',.7);
 Ds.t1=tE+.02;
 (()=>{const r=rng(77),jar=(c,x,y,w,h,k)=>{M.cut(c,G.rrect(x-w/2,y-h,w,h,w*.18),{color:'#7fb0a4',to:'#2f5f62',lift:5,rough:.4,rim:1.4,a:.75});c.save();trace(c,G.rrect(x-w/2+4,y-h+4,w-8,h-8,w*.14));c.clip();const n=2+Math.floor(r()*3);for(let i=0;i<n;i++){const X=x+(r()-.5)*w*.5,Y=y-10-r()*h*.35,q=w*.13+r()*5,a=(r()-.5)*1.6;c.save();c.translate(X,Y);c.rotate(a);M.cut(c,G.svg(`M${-q} ${-q*.9} C${-q*1.1} ${-q*2} ${q*1.1} ${-q*2} ${q} ${-q*.9} C${q} ${q*.6} ${q*.5} ${q*2.1} 0 ${q*2.3} C${-q*.5} ${q*2.1} ${-q} ${q*.6} ${-q} ${-q*.9}Z`),{color:'#f3e6c4',to:'#c99f63',lift:3,rough:.3});c.restore()}c.restore();c.fillStyle='rgba(255,255,255,.20)';c.fillRect(x-w*.36,y-h*.9,w*.10,h*.74);M.cut(c,G.rrect(x-w*.42,y-h-w*.16,w*.84,w*.22,5),{color:k%2?'#b98a4a':'#5a3a34',to:'#3b2330',lift:4,rough:.3});if(k%3===0){M.cut(c,G.rrect(x-w*.3,y-h*.56,w*.6,h*.2,3),{color:'#f1dfb4',lift:2,rough:.5})}};
  Es.add(show(pic(-160,400,1240,1500,.6,c=>{const g=c.createLinearGradient(0,560,0,1300);g.addColorStop(0,'#1f4a4c');g.addColorStop(1,'#0c222e');c.fillStyle=g;c.fillRect(-160,400,1400,1100);for(let i=0;i<13;i++){M.cut(c,G.rect(-160+i*112,400,108,1100),{color:mix('#23514f','#17393f',r()),to:'#0d2731',lift:4,rough:.6,rim:1})}
   for(const[y,h]of[[812,150],[1046,168],[1270,160]]){let x=-130;while(x<1230){const w=62+r()*62,q=h*(.5+r()*.42);jar(c,x+w/2,y,w,q,Math.floor(r()*6));x+=w+10+r()*30}M.cut(c,G.rect(-200,y,1500,26),{color:'#8a5c3a',to:'#4a2d28',lift:12,rough:.6,rim:1.6})}
   fall(c,420,840,240,860,'#041018',.86,[-200,380,1500,1150])},{blur:2.6}),{z:-330}));
  Es.add(S.glow({x:330,y:760,r:620,color:'#ffcf7a',a:.30,z:-300}));
  // bench
  Es.add(S.paper(G.rect(-200,1286,1500,480),{color:'#8c5a38',to:'#3f2426',z:-60,lift:20,thick:8,rim:2,rough:.8,plies:0,res:1,paint:c=>{const A=[],B1=[];for(let i=0;i<26;i++){const y=1290+i*7+r()*3;(i%2?A:B1).push([...Array(16)].map((_,k)=>[-200+k*100,y+Math.sin(k*.9+i*1.7)*2.6]))}M.lines(c,A,{color:'#2c1518',w:2,a:.5});M.lines(c,B1,{color:'#dca06a',w:1.6,a:.35});fall(c,540,1290,300,800,'#0c0a14',.6,[-200,1200,1500,220]);for(let i=0;i<6;i++){const x=-150+i*232,y=1420;M.cut(c,G.rect(x-14,y-22,232,360),{color:'#6a3f2c',to:'#3a2024',lift:0,rough:.3,rim:1});for(const[k,hh]of[[0,146],[166,146]]){M.cut(c,G.rrect(x,y+k,204,hh,8),{color:'#a56c42',to:'#6b4030',lift:9,rough:.6,rim:2});M.lines(c,G.rrect(x+12,y+k+12,180,hh-24,5).map(p=>[...p,p[0]]),{color:'#3f2220',w:2.4,a:.55});M.cut(c,G.rrect(x+64,y+k+26,76,34,4),{color:'#ffe9bd',to:'#d9ae72',lift:4,rough:.4,rim:1.4});M.cut(c,G.ellipse(x+102,y+k+98,15,15,20),{color:'#ffd873',to:'#a86f1c',lift:7,rough:.1,rim:1.8})}}}}))})();
 const bal=K.balance(S,{x:540,y:1030,s:1.12,z:-10});Es.add(bal);
 // the bench model of these studies: a tooth held through a stopper, whatever comes out of the root collects below
 const vial=(side,pat)=>{const v=free(-82,-250,82,8,c=>{const r=rng(pat?5:6);M.cut(c,G.rrect(-50,-150,100,154,26),{color:'#a9cfc6',to:'#4c8584',lift:6,rough:.2,rim:1.6,a:.55});c.save();trace(c,G.rrect(-46,-146,92,146,22));c.clip();const g=c.createLinearGradient(0,-90,0,0);g.addColorStop(0,'rgba(170,220,215,.55)');g.addColorStop(1,'rgba(70,140,150,.75)');c.fillStyle=g;c.fillRect(-60,-92,120,100);c.strokeStyle='rgba(235,255,250,.8)';c.lineWidth=2.4;c.beginPath();c.moveTo(-60,-92);c.quadraticCurveTo(0,-86,60,-92);c.stroke();c.restore();
    if(pat){c.save();c.translate(0,-30);c.scale(1,-1);steel(c,d=>1.7+d*.012,120,{tip:3,edge:()=>7,res:4});c.restore()}
    M.cut(c,G.svg('M-25 -160 C-27 -120 -20 -70 -8 -46 C-4 -40 4 -40 8 -46 C20 -70 27 -120 25 -160Z'),{color:'#f1d59b',to:'#b98545',lift:4,rough:.4,rim:1.3});M.lines(c,[[[-14,-150],[-9,-90],[-3,-52]],[[10,-150],[7,-100]]],{color:'#8a5a28',w:1.6,a:.5});
    M.cut(c,G.svg('M-34 -166 C-42 -206 -34 -226 -20 -224 C-10 -222 -8 -212 0 -212 C8 -212 10 -222 20 -224 C34 -226 42 -206 34 -166Z'),{color:'#fffaf0',to:'#d9cfc0',lift:5,rough:.4,rim:1.4});M.cut(c,G.rrect(-54,-170,108,30,8),{color:'#8d3f45',to:'#4b2030',lift:6,rough:.3,rim:1.4});
    if(pat){M.cut(c,G.rrect(-7,-250,14,30,5),{color:'#8f63c9',to:'#5a3a92',lift:4,rough:.2})}
    for(let i=0;i<22;i++){const s=3+r()*4,x=(r()*2-1)*34,y=-5-r()*r()*22;M.cut(c,chip(r,s).map(q=>q.map(z=>[z[0]+x,z[1]+y])),{color:chipsC[Math.floor(r()*5)],lift:2,rough:.2,rim:.8})}
    c.fillStyle='rgba(255,255,255,.42)';c.beginPath();c.roundRect(-40,-134,9,112,5);c.fill();c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.roundRect(28,-128,14,104,6);c.fill()},{lift:10,res:1.8});v.set(-9,{y:203});side.add(v);return v};
 vial(bal.parts.left,true);vial(bal.parts.right,false);
 const tl=S.tag('patency',{size:38,color:'#123237',ink:'enamel',r:8,z:20,lift:8,y:322}),tr=S.tag('no patency',{size:38,color:'#123237',ink:'enamel',r:8,z:20,lift:8,y:322});bal.parts.left.add(tl);bal.parts.right.add(tr);
 const tg=S.tag('extracted teeth',{size:44,color:'cream',ink:'night',r:8,x:540,y:1196,z:24,lift:14});Es.add(tg);tg.from(at('b3','studies')-.05,{fold:88,a:0},.4,'back').sfx(at('b3','studies'),'tap',.6);
 // rocks one way, then the other, and is still rocking when the picture leaves
 bal.tilt(-8,-5,0,'lin');{let q=1;for(let t=tE-.1;t<b4t+.3;t+=.68){bal.tilt(t,q*(8.5-(t-tE)*1.1),.68,'sine');S.sfx(t+.5,'tick',.35);q=-q}}
 Es.add(free(860,1120,1300,1560,c=>{M.cut(c,G.rrect(930,1190,300,460,60),{color:'#2b5a5c',to:'#0c2530',lift:10,rough:.4,rim:2});M.cut(c,G.rrect(990,1120,180,90,14),{color:'#7a4c33',to:'#3a2226',lift:8,rough:.4,rim:2})},{z:120,blur:8,res:.5,shadow:0}));

 // ================= F · two chimneys and a turning sky: the pain trials (b4, b5) =================
 const b5t=B.b5.t0,b6t=B.b6.t0,tF=b4t-.34,Fs=stage(7.5,tF,b6t+.40,{px:540,py:1250});
 Es.to(tF,{y:-1300,rot:-2},.58,'in');Es.t1=tF+.59;S.sfx(tF,'whoosh',.7);
 // the sky is one big paper disc, half night, half day. One full turn is one day
 const sky=S.group({x:540,y:1230,z:-430});Fs.add(sky);
 (()=>{const R=985,b=pic(-R,-R,R,R,.62,c=>{const g=c.createConicGradient(0,0,0),st=[[0,'#f2a066'],[.06,'#f6c98c'],[.14,'#f3e2b4'],[.25,'#a8d6cf'],[.36,'#f3e2b4'],[.44,'#f0a878'],[.50,'#b9586a'],[.55,'#4c3a78'],[.63,'#1b2356'],[.75,'#0e1740'],[.87,'#1b2356'],[.95,'#5a3f78'],[1,'#d9756a']];st.forEach(([o,k])=>g.addColorStop(o,k));c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,TAU);c.fill();const r=rng(44);
   for(let i=0;i<170;i++){const a=-Math.PI/2+(r()-.5)*2.3,q=430+r()*540,s=1+r()*2.8;c.fillStyle=`rgba(255,246,214,${.35+.6*r()})`;c.beginPath();c.arc(Math.cos(a)*q,Math.sin(a)*q,s,0,7);c.fill()}
   // sun, with rays cut in two layers
   c.save();c.translate(0,520);const ray=(n,r0,r1,w)=>{const p=[];for(let i=0;i<n;i++){const a=i/n*TAU;p.push([Math.cos(a-w)*r0,Math.sin(a-w)*r0],[Math.cos(a)*r1,Math.sin(a)*r1],[Math.cos(a+w)*r0,Math.sin(a+w)*r0])}return[p]};M.cut(c,ray(24,120,262,.10),{color:'#ffd884',to:'#f2a94e',lift:9,rough:.8,rim:1.6,a:.9});M.cut(c,ray(24,112,206,.12),{color:'#ffe7a6',to:'#f6b85c',lift:8,rough:.8,rim:1.6});M.cut(c,G.ellipse(0,0,122,122,60),{color:'#ffcf5e',to:'#ee8f33',lift:12,rough:.6,rim:2});M.cut(c,G.ellipse(-4,-4,92,92,60),{color:'#ffe08a',to:'#f6a744',lift:7,rough:.6,rim:1.6});M.cut(c,G.ellipse(-8,-8,60,60,60),{color:'#fff0b8',to:'#fbc263',lift:6,rough:.6,rim:1.6});c.restore();
   // moon
   c.save();c.translate(0,-520);c.rotate(.4);M.cut(c,G.svg('M34 -112 C-52 -112 -112 -56 -112 6 C-112 70 -54 116 26 112 C-26 88 -52 48 -52 0 C-52 -48 -20 -92 34 -112Z'),{color:'#fff3cf',to:'#e9b874',lift:12,rough:.6,rim:2});M.cut(c,G.svg('M6 -92 C-58 -84 -94 -40 -94 6 C-94 52 -56 86 0 90 C-42 66 -66 38 -66 0 C-66 -42 -36 -76 6 -92Z'),{color:'#fffbe8',to:'#f3cf90',lift:5,rough:.6,rim:1.4});c.restore();
   // paper clouds ride on the disc
   const cl=(a,q,s,col,to,sd)=>{c.save();c.translate(Math.cos(a)*q,Math.sin(a)*q);if(a>0)c.rotate(Math.PI);const q0=rng(sd),n0=5;for(const k of[0,1]){for(let i=0;i<n0;i++){const u=(i+.5)/n0,x=(u*2-1)*s*.74,R=s*(.20+.26*Math.sin(u*Math.PI))*(.86+q0()*.28)*(k?.72:1);M.cut(c,G.ellipse(x,-R*.34+(k?s*.05:0),R,R,40),{color:k?mix(col,'#ffffff',.35):col,to,lift:k?4:9,rough:.5,rim:1.5})}M.cut(c,G.rrect(-s*(k?.80:.98),-s*(k?.08:.12),s*(k?1.6:1.96),s*(k?.20:.30),s*.12),{color:k?mix(col,'#ffffff',.25):mix(col,to,.35),to,lift:k?0:5,rough:.5,rim:1.4})}c.restore()};
   cl(Math.PI/2-.42,610,120,'#fff4d8','#e7c08c',21);cl(Math.PI/2+.46,690,140,'#fdeccb','#dfa878',22);cl(Math.PI/2+.30,470,86,'#fff8e6','#ecc894',23);cl(Math.PI/2-.70,480,96,'#fbe0b4','#d99a72',24);cl(-Math.PI/2-.5,640,130,'#3a3f7c','#23285c',25);cl(-Math.PI/2+.52,560,110,'#454684','#2a2c62',26);cl(-Math.PI/2+.28,760,120,'#33387a','#1f2456',27);
   // dial: twenty-four notches
   c.lineWidth=5;c.strokeStyle='rgba(255,222,140,.55)';c.beginPath();c.arc(0,0,840,0,TAU);c.stroke();for(let i=0;i<96;i++){const a=i/96*TAU,L=i%4?12:30;M.lines(c,[[[Math.cos(a)*840,Math.sin(a)*840],[Math.cos(a)*(840-L),Math.sin(a)*(840-L)]]],{color:'#ffe19a',w:i%4?3:5.5,a:.7})}});sky.add(show(b,{}))})();
 // the town behind
 [[1088,64,34,112,11,14,-300,.62,611],[1150,84,44,150,8,-22,-230,.36,633]].forEach(([y,h,w,sp,n,off,z,hz,sd])=>{const xs=[...Array(n)].map((_,i)=>540+(i-(n-1)/2)*sp+off),q=cityRow(Fs,{y,h,w,sp,xs,on:xs.map(()=>false),cols:['#36457c','#1c264f','#0b1030','#8ea6da'].map((k,j)=>mix(k,['#9a6a86','#6a4a78','#46346a','#ecb0a0'][j],hz)),sd,z,dep:240});q.lit.hide(0);q.glow.hide(0);q.files.hide(0)});
 const MF=106,TY=936,LX=258,RX=822;
 // red paper smoke is pain. size shows more or less, never a measured amount
 const plume=(x,y,sd,dir)=>{const g=S.group({px:x,py:y,z:-10}),r=rng(sd);[[10,-404,126],[-44,-330,140],[46,-262,128],[-34,-190,108],[26,-124,86],[-6,-66,60],[2,-24,36]].forEach(([dx,dy,R0],i,A)=>{const u=1-i/(A.length-1),sh=cumulus(R0,10-(i>4?2:0),sd+i,.86),a=mix('#ff9a54','#a3202f',Math.pow(u,.65)),z=mix('#e2452e','#57122a',Math.pow(u,.65)),p=S.paper(sh,{px:0,py:0,x:x+dx*dir,y:y+dy,color:a,to:z,lift:20,thick:5,rim:2,rough:1.1,res:1,z:i*9-30,seed:sd+i,paint:c=>{M.plies(c,sh,{n:4,step:R0*.125,first:.8,color:mix(a,'#ffcf9a',.10),to:mix(a,'#ffe0b0',.52),lift:7,rough:1.1});const L=[];for(let k=0;k<5;k++){const q0=r()*6,s=[];for(let j=0;j<16;j++){const q=q0+j*.42,e=R0*(.10+j*.022);s.push([Math.cos(q)*e+(k-2)*R0*.22,Math.sin(q)*e*.8+((k*37)%5-2)*R0*.13])}L.push(s)}M.lines(c,L,{color:mix(z,'#2a0818',.4),w:2.4,a:.35})}});g.add(p);p.sway({rot:3.2,x:7,y:5,period:3.4+i*.37,phase:i*.17+sd*.1})});return g};
 const PL=plume(LX,TY,41,1),PR=plume(RX,TY,57,-1);Fs.add(PL);Fs.add(PR);
 const redL=S.glow({x:LX,y:TY-150,r:360,color:'#ff4a30',a:0,z:-20}),redR=S.glow({x:RX,y:TY-150,r:360,color:'#ff4a30',a:0,z:-20});Fs.add(redL);Fs.add(redR);
 const twin=(x,sd,mm)=>{const g=S.group({px:x,py:TY});Fs.add(g);const rt=rootCut({mm:MF,seed:sd,deep:3.6,z:0,x,y:TY,px:0,py:0,L:[-30,40],r0:150,r1:430,dark:'#1a1236',da:.74,res:1.9,lift:20,after:(c,{out})=>M.lines(c,[out.filter(v=>v[0]<0&&v[1]>4).map(v=>[v[0]+3,v[1]+1.5])],{color:'#fff0cc',w:3,a:.5})});g.add(rt);const f=fileN(MF,520,{res:2,sres:3,lift:6});f.set(-9,{x,y:TY-mm*MF});g.add(f);const c=collar(g,x,TY+2,.275*MF,{});g.kids.splice(g.kids.indexOf(c.bk),1);g.kids.splice(g.kids.indexOf(f),0,c.bk);return{g,f,c}};
 const tL=twin(LX,4,.5),tR=twin(RX,8,-1.0);
 // the weathervane
 const vane=S.group({px:540,py:1200,y:-34,z:26});Fs.add(vane);
 const mast=free(470,700,610,1240,c=>{M.cut(c,G.rect(533,770,14,460),{color:'#e8b64a',to:'#8a5a16',lift:6,rough:.2,rim:1.4});M.foil(c,533,770,14,460,{a:.5});for(const y of[846,1010,1130]){M.cut(c,G.ellipse(540,y,17,17,24),{color:'#ffd873',to:'#a86f1c',lift:5,rough:.2,rim:1.6})}M.cut(c,G.svg('M518 752 C510 726 516 708 528 710 C534 711 536 717 540 717 C544 717 546 711 552 710 C564 708 570 726 562 752 C560 764 556 776 553 786 C550 776 546 768 540 768 C534 768 530 776 527 786 C524 776 520 764 518 752Z'),{color:'#ffe28e',to:'#c1841f',lift:6,rough:.3,rim:1.8})},{lift:12,res:1.6});vane.add(mast);
 const arrow=free(-250,-70,250,70,c=>{const f=(sh,a='#ffd564',b='#b77a1c')=>{M.cut(c,sh,{color:a,to:b,lift:7,rough:.3,rim:1.8})};c.save();c.translate(150,0);c.rotate(Math.PI/2);steel(c,()=>11,290,{tip:1,edge:()=>34,res:3,bounce:()=>.35});c.restore();f([[[120,-46],[238,0],[120,46],[144,0]]]);f(G.rrect(-232,-27,112,54,14),'#a47bd8','#5c3a96');for(let i=0;i<6;i++)M.lines(c,[[[-220+i*17,-20],[-220+i*17,20]]],{color:'#3f2474',w:3,a:.55});f(G.rrect(-124,-20,16,40,5));M.cut(c,G.ellipse(0,0,20,20,24),{color:'#ffe28e',to:'#b77a1c',lift:6,rough:.2,rim:1.8})},{lift:18,res:1.6});arrow.set(-9,{x:540,y:812});vane.add(arrow);
 const plate=S.tag('more pain',{size:46,color:'#7e1a2c',ink:'enamel',r:9,x:540,y:914,lift:12});vane.add(plate);
 // the parapet, held up by little teeth
 const par=S.group({px:540,py:1290,y:-52,z:44});Fs.add(par);
 par.add(free(-160,1172,1240,1560,c=>{const r=rng(9);M.cut(c,G.rect(-200,1236,1500,330),{color:'#7a5468',to:'#3a2848',lift:8,rough:.8,rim:1.4});for(let j=0;j<5;j++)for(let i=0;i<14;i++){const w=118,x=-180+i*w+(j%2?w/2:0),y=1246+j*36;M.cut(c,G.rrect(x,y,w-5,32,3),{color:mix('#8a6072','#6a4862',r()),to:mix('#56385a','#3d2a4c',r()),lift:3,rough:.7,rim:1})}
   for(let i=0;i<30;i++){const x=-140+i*47;M.cut(c,G.svg(`M${x-15} 1206 C${x-19} 1222 ${x-15} 1232 ${x-10} 1246 C${x-7} 1253 ${x-4} 1246 ${x} 1238 C${x+4} 1246 ${x+7} 1253 ${x+10} 1246 C${x+15} 1232 ${x+19} 1222 ${x+15} 1206Z`),{color:'#f3dfb6',to:'#b98a5c',lift:6,rough:.4,rim:1.3})}
   M.cut(c,G.rrect(-200,1180,1500,32,6),{color:'#c99a80',to:'#6a4458',lift:12,rough:.7,rim:2});M.lines(c,[[[-200,1190],[1300,1190]]],{color:'#ffe6c4',w:2.4,a:.5})},{lift:22,res:1.1}));
 const lab4=(t,x)=>{const n=S.tag(t,{size:38,color:'#2a1c40',ink:'enamel',r:8,x,y:1096,z:50,lift:10});Fs.add(n);return n};const lL=lab4('patency',LX),lR=lab4('no patency',RX);
 lL.from(b4t+.25,{fold:88,a:0},.4,'back');lR.from(b4t+.38,{fold:88,a:0},.4,'back');S.sfx(b4t+.3,'tap',.5);
 // engraved plaque, turns over for the second trial
 const plaque=(num,l1,l2,W)=>{const nw=measure(num,112,800,-3.2),w2=Math.max(measure(l1,37,700),measure(l2,37,600)),T0=nw+30+w2,x0=540-T0/2;return S.paper(G.rrect(540-W/2,1252,W,104,14),{px:540,py:1304,y:-58,color:'#ffe9bd',to:'#e2b676',z:58,lift:12,thick:6,rim:2,rough:.5,plies:0,res:1.5,paint:c=>{M.lines(c,G.rrect(540-W/2+9,1261,W-18,86,9).map(p=>[...p,p[0]]),{color:'#9a6a34',w:2.4,a:.7});c.textBaseline='alphabetic';let x=x0;c.font=font(112,800);for(const g of num){c.fillStyle='rgba(255,252,236,.95)';c.fillText(g,x+2,1346);c.fillStyle='#8c1f2c';c.fillText(g,x,1343);x+=measure(g,112,800)-3.2}c.fillStyle='#3a2140';c.font=font(37,700);c.fillText(l1,x0+nw+30,1298);c.font=font(37,600);c.fillText(l2,x0+nw+30,1339)}})};
 const q1=plaque('OR 0.59','odds of pain at 24 h,','moderate certainty',930),q2=plaque('160','patients in a','2021 trial',560);Fs.add(q1);Fs.add(q2);
 const rz=at('b4','randomized'),l4=at('b4','less'),d1=at('b4','day'),d2=at('b4','two');
 sky.set(-9,{rot:168});sky.to(tF,{rot:180},rz-tF,'sine').to(rz+.62,{rot:540},l4-rz-.72,'io').to(l4-.1,{rot:548},d1-l4-.1,'sine').to(d1-.2,{rot:900},d2-d1+.45,'io').to(d2+.3,{rot:912},2.4,'sine');
 S.sfx(rz+.7,'whoosh',.45);S.sfx(d1-.1,'whoosh',.45);
 [PL,PR].forEach((p,i)=>{p.kids.forEach((k,j,A)=>{const t=rz+.04+(A.length-1-j)*.055+i*.05;k.from(t,{x:i?RX:LX,y:TY,s:.05},.5,'back')})});S.sfx(rz+.05,'whoosh',.6);
 redL.to(rz,{a:.34},.6);redR.to(rz,{a:.34},.6);
 PL.to(l4-.06,{s:.50},.62,'back');redL.to(l4,{a:.16},.5);S.sfx(l4,'drop',.8);
 q1.from(l4+.1,{fold:92,a:0},.5,'back').sfx(l4+.15,'flip',.8);
 PR.to(d1,{s:.78},.45,'io').to(d2-.05,{s:.50},.5,'back');redR.to(d1,{a:.16},.9);S.sfx(d2,'drop',.6);
 // b5: the wind turns
 const one=at('b5','one'),more=at('b5','more'),wk=at('b5','week'),ev=at('b5','even');
 vane.from(b5t-.12,{y:540},.62,'back').sfx(b5t-.08,'slide',.7);
 arrow.set(-9,{flip:0});arrow.to(b5t+.55,{flip:180},.5,'io').to(b5t+1.1,{flip:0},.5,'io').to(more-.14,{flip:180},.5,'back');S.sfx(b5t+.7,'whoosh',.35);S.sfx(b5t+1.25,'whoosh',.35);S.sfx(more,'thud',.8);
 plate.from(more+.08,{fold:90,a:0},.36,'back');
 q1.to(one-.06,{fold:90},.22,'in').hide(one+.16);q2.from(one+.16,{fold:-90},.36,'back').sfx(one+.1,'flip',.8);
 PL.to(one+.1,{s:.70},.6,'io');PR.to(one+.1,{s:.70},.6,'io');PL.to(more-.1,{s:1.10},.6,'back');redL.to(more-.1,{a:.46},.5);
 // seven days go by
 sky.to(ev-.02,{rot:912+360*4},1.05,'io');S.sfx(ev,'whoosh',.6);PL.to(ev,{s:.92},1,'sine');PR.to(ev,{s:.44},.9,'io');
 const d7=S.tag('day 7',{size:50,color:'gold',ink:'night',r:10,x:LX+6,y:700,z:60,lift:16,rot:-4});Fs.add(d7);d7.from(wk,{s:.3,a:0,rot:14},.4,'back').sfx(wk,'pop',.8);
 Fs.to(more-.5,{s:1.09,x:50},1.2,'io');

 // ================= G · the hollow at the root tip fills in (b6) =================
 const b7t=B.b7.t0,tG=b6t-.32,Gs=stage(10,tG,b7t+.44,{px:700,py:860}),MG=116,GX=742,GY=1012,HC=GY-1.42*MG,HR=2.16*MG;
 const co=at('b6','cohort'),li=at('b6','linked'),tw=at('b6','twice'),hea=at('b6','healing');
 {const g=boneSet({mm:MG,x:GX,y:GY,seed:11,L:[640,850],deep:4.6,cavity:2.16,cy0:1.42,open:true,rimw:.36}),p=g.parts,add=n=>{Gs.add(n);return n};
  add(dof(p.marrow,5));add(dof(p.mid,1.6));p.cav.hide(-1e8);
  // the lesion: a quarry of inflamed tissue stepping down into the dark
  const ringP=(k,sd,am=.07)=>G.blob(GX,HC,HR*k,HR*k*.98,{seed:sd,amp:am});
  add(S.paper(ringP(1.04,5),{color:'#7d2a30',to:'#451525',z:-150,lift:0,shadow:0,thick:0,rim:0,plies:0,rough:.8,res:1,paint:c=>{const r=rng(15);[[.90,'#8c3036','#521a2a'],[.74,'#6a2230','#3c1124'],[.57,'#481627','#270b1c'],[.39,'#280b1a','#12050f']].forEach(([k,a,b],i)=>{M.hole(c,ringP(k,21+i,.09),{color:a,to:b,depth:20,rough:1.2,lip:'rgba(255,170,130,.38)'});for(let j=0;j<10-i*2;j++){const q=j/(10-i*2)*TAU+i;M.vessels(c,{from:[GX+Math.cos(q)*HR*k*.99,HC+Math.sin(q)*HR*k*.97],dir:q*57.3+180+(r()-.5)*60,len:HR*.26,w:7,color:j%2?'#c4474a':'#5b1a2c',seed:j+i*20,depth:3,lift:3})}for(let j=0;j<26-i*5;j++){const q=r()*TAU,e=HR*k*(1.02+.10*r());M.cut(c,G.ellipse(GX+Math.cos(q)*e,HC+Math.sin(q)*e,6,5.4,10),{color:'#d98d84',lift:2,rough:0,rim:.6,a:.7});c.fillStyle='rgba(52,10,34,.85)';c.beginPath();c.arc(GX+Math.cos(q)*e-1,HC+Math.sin(q)*e,2.4,0,7);c.fill()}})}}));
  // new bone grows in from under the rim, three sheets
  const N=[];[[2.62,1.50,71],[2.10,.98,72],[1.56,.50,73]].forEach(([ro,ri,sd],i)=>{const r=rng(sd),nz=noise1(sd),ou=G.ellipse(0,0,ro*MG,ro*MG,110)[0],inr=[...Array(150)].map((_,k)=>{const a=k/150*TAU,sp=Math.pow(Math.max(0,Math.sin(a*(8+i)+sd)),6)*.30,q=ri*MG*(1+.22*(nz(Math.cos(a)*2+7)+nz(Math.sin(a)*2+3)-1)-sp);return[Math.cos(a)*q,Math.sin(a)*q]}),sm=soft(inr,2),cs=foam(-ro*MG,-ro*MG,ro*MG,ro*MG,{seed:sd,strut:13,tries:2600,size:(x,y)=>{const d=Math.hypot(x,y)/MG;return d>ro-.12||d<ri*1.20+.20?0:lerp(38,58,r())}}),sh=[ou,sm,...cs.filter(q=>!q.some(v=>inside([sm],v[0],v[1])))];
   const n=S.paper(sh,{px:0,py:0,x:GX,y:HC,color:mix('#f0c27c','#ffe2ab',i/2),to:mix('#a86c34','#d0944e',i/2),z:-140+i*16,lift:22,thick:7,rim:1.7,rough:.8,plies:0,res:1.1,tex:.4,seed:sd,paint:c=>{M.plies(c,sh,{n:2,step:3,first:.8,color:'#f4c47c',to:'#ffe2a6',lift:3,rough:.5})}});add(n);N.push(n)});
  add(p.bone);add(p.root);
  const f=fileN(MG,900,{res:1.9,sres:2.8});f.set(-9,{x:GX,y:GY-.5*MG,z:-22});
  const c=collar(Gs,GX,GY+2,.27*MG,{});Gs.kids.splice(Gs.kids.indexOf(c.fr),1);add(f);Gs.kids.push(c.fr);
  N[0].from(co-.08,{s:1.72},.8,'back');N[1].from(li-.05,{s:2.5},.85,'soft');N[2].from(tw-.12,{s:3.4},.85,'soft');[co,li,tw].forEach(t=>S.sfx(t,'thud',.55));
  const g0=S.glow({x:GX,y:HC,r:360,color:'#c2313a',a:.32,z:-60});add(g0);g0.to(co,{a:.18},.6).to(tw,{a:0},.7);const g1=S.glow({x:GX,y:HC+30,r:420,color:'#ffd98a',a:0,z:-40});add(g1);g1.to(tw,{a:.38},.2,'out').to(tw+.25,{a:.20},.8);
  add(fore(23,[640,860,470,700]));}
 // brass rule: odds ratio, one to four, with the interval inlaid
 const RL=S.group({px:540,py:1240,z:52});Gs.add(RL);const vx=v=>104+(v-1)*150;
 RL.add(free(36,1180,1044,1312,c=>{const sh=G.rrect(44,1192,992,108,12);M.cut(c,sh,{color:'#e9bd58',to:'#9a6419',lift:8,rough:.4,rim:2.2});M.foil(c,44,1192,992,108,{a:.45});M.lines(c,[[[60,1202],[1020,1202]],[[60,1290],[1020,1290]]],{color:'#7a4a10',w:2,a:.5});
   M.hole(c,G.rrect(vx(1)-26,1210,vx(4)-vx(1)+52,16,8),{color:'#6a3f10',to:'#3d2208',depth:5,rough:.2});
   for(let i=0;i<=30;i++){const v=1+i/10,x=vx(v),L=i%10?i%5?11:16:24;M.lines(c,[[[x,1228],[x,1228+L]]],{color:'#3b2006',w:i%10?2.2:4.4,a:.95})}
   c.textBaseline='alphabetic';c.textAlign='center';c.font=font(40,800);for(const v of[1,2,3,4]){c.fillStyle='rgba(255,244,205,.8)';c.fillText(v,vx(v)+1.4,1288.6);c.fillStyle='#3b2006';c.fillText(v,vx(v),1287)}
   c.textAlign='left';c.font=font(37,700);[['95% CI 1.4 to 3.6',1243],['adjusted',1283]].forEach(([t,y])=>{c.fillStyle='rgba(255,244,205,.8)';c.fillText(t,623.4,y+1.4);c.fillStyle='#3b2006';c.fillText(t,622,y)})},{lift:22,res:1.4}));
 const ciL=S.paper(G.rrect(vx(1.4),1208,vx(2.2)-vx(1.4),20,9),{color:'#d23a44',to:'#8e1a2c',lift:4,thick:3,rim:1.6,rough:.2,plies:0,res:2,dir:'left'}),ciR=S.paper(G.rrect(vx(2.2),1208,vx(3.6)-vx(2.2),20,9),{color:'#d23a44',to:'#8e1a2c',lift:4,thick:3,rim:1.6,rough:.2,plies:0,res:2,dir:'right'});RL.add(ciL);RL.add(ciR);
 ciL.set(-9,{wipe:0});ciR.set(-9,{wipe:0});ciL.to(tw+.42,{wipe:1},.45,'io');ciR.to(tw+.42,{wipe:1},.55,'io');
 const flag=S.group({px:0,py:0});RL.add(flag);
 const flagS=free(-190,-200,190,8,c=>{M.cut(c,[[[0,0],[-15,-26],[15,-26]]],{color:'#ffe28e',to:'#b77a1c',lift:4,rough:.2,rim:1.6});M.cut(c,G.rect(-6,-60,12,40),{color:'#ffe28e',to:'#a8701c',lift:5,rough:.2,rim:1.4});M.cut(c,G.rrect(-176,-190,352,138,16),{color:'#8e1f30',to:'#571026',lift:10,rough:.5,rim:2});M.lines(c,G.rrect(-166,-180,332,118,10).map(p=>[...p,p[0]]),{color:'#ffd98a',w:2.4,a:.7});for(const x of[-150,150]){M.cut(c,G.ellipse(x,-121,8,8,16),{color:'#ffe28e',to:'#a8701c',lift:3,rough:0,rim:1})}c.textBaseline='alphabetic';c.font=font(98,800);const W=[...'OR 2.2'].reduce((a,g)=>a+measure(g,98,800)-4,0);let x=-W/2;for(const g of'OR 2.2'){c.fillStyle='rgba(40,4,14,.7)';c.fillText(g,x+3,-83);c.fillStyle='#fff3d6';c.fillText(g,x,-86);x+=measure(g,98,800)-4}},{lift:16,res:1.6});flag.add(flagS);
 flag.set(-9,{x:vx(1)+136,y:1210});flag.from(co-.1,{fold:86,a:0},.45,'back');flag.to(tw-.08,{x:vx(2.2)},.62,'back');S.sfx(tw,'slide',.8);
 RL.from(b6t+.55,{y:330},.7,'soft').sfx(b6t+.6,'slide',.6);
 // a slack gold chain: linked, not caused
 const chain=S.dyn((c,t)=>{const u=seg(t,li-.02,.5,'back');if(u<=0)return;const fx=flag.get('x',t)+150,fy=1210-121,x0=GX-44,y0=GY-6,sag=88+Math.sin(t*2.1)*5,n=13,q=[];for(let i=0;i<=n;i++){const k=i/n;q.push([lerp(x0,fx,k),lerp(y0,fy,k)+Math.sin(k*Math.PI)*sag*u-(1-u)*260*(1-Math.abs(k-.5))])}for(let i=0;i<n;i++){const a=q[i],b=q[i+1],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,L=Math.hypot(b[0]-a[0],b[1]-a[1]);c.save();c.translate(mx,my);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));const e=i%2?3.4:9;c.shadowColor='rgba(10,4,16,.6)';c.shadowBlur=9;c.shadowOffsetX=4;c.shadowOffsetY=8;c.lineWidth=7;c.strokeStyle='#8a5510';c.beginPath();c.ellipse(0,0,L*.66,e,0,0,TAU);c.stroke();c.shadowColor='transparent';c.lineWidth=4.4;c.strokeStyle='#f2bd4a';c.beginPath();c.ellipse(-.6,-.8,L*.66,e,0,0,TAU);c.stroke();c.lineWidth=1.6;c.strokeStyle='#fff2c0';c.beginPath();c.ellipse(-1,-1.8,L*.66,e,0,Math.PI,TAU);c.stroke();c.restore()}},{z:60});Gs.add(chain);S.sfx(li,'tick',.9);
 backing(Gs,'#4a2a44','#150e26');Gs.set(-9,{s:.74});Gs.to(tG,{s:1.0},.7,'io').to(tG+.8,{s:1.035},4.6,'sine');
 Fs.to(tG-.05,{s:2.6,x:560,y:240},.6,'in');iris(Gs,tG,.6,330,905,{x1:600,y1:930,r1:1320,order:23,e:'io'});S.sfx(tG,'whoosh',.8);

 // ================= H · two stacks, drawn to scale: 81.9 and 69.6 percent healed (b7) =================
 const b8t=B.b8.t0,tH=b7t-.30,Hs=stage(9.5,tH,b8t+.62,{px:705,py:1060}),BY=1250,PC=5.45,YH=p=>BY-p*PC,XL=292,XR=706,SW=290;
 // the bone parts down the middle like stage doors
 const cutX=y=>540+11*Math.sin(y/41)+5*Math.sin(y/15.5+1);
 S.dyn((c,t)=>{const u=seg(t,tH,.58,'in')*640;c.setTransform(1,0,0,1,0,0);for(const dir of[-1,1]){const P0=[];for(let y=440;y<=1500;y+=12)P0.push([cutX(y)+dir*u,y]);const st=(dx,w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();P0.forEach((q,i)=>i?c.lineTo(q[0]+dx,q[1]):c.moveTo(q[0]+dx,q[1]));c.stroke()};if(u>2){if(dir<0){for(let k=0;k<7;k++)st(6+k*6,7,`rgba(8,4,18,${.46*(1-k/7)})`)}else for(let k=0;k<3;k++)st(-3-k*5,6,`rgba(8,4,18,${.26*(1-k/3)})`)}st(-dir*1.5,8,'#7a4a24');st(-dir*3.4,4.4,'#d9a864');st(-dir*5,2,'#fff2d0')}},{order:10.3,t0:tH-.04,t1:tH+.58});
 {const kids=Gs.kids,mk=dir=>{const w=S.group({order:10.2,t0:tH,t1:tH+.60});w.kids=[Gs2];w.mask=t=>{const u=seg(t,tH,.58,'in')*640;return c=>{c.moveTo(dir<0?-40:1130+u,0);for(let y=0;y<=1920;y+=12)c.lineTo(cutX(y)+dir*u,y);c.lineTo(dir<0?-40:1130+u,1920);c.closePath()}};w.to(tH,{x:dir*640},.58,'in');return w},Gs2=S.group({px:Gs.px,py:Gs.py});S.nodes=S.nodes.filter(n=>n!==Gs2);Gs2.kids=kids;Gs2.k=Gs.k;Gs.t1=tH;Gs.t2=tH+.62;mk(-1);mk(1);S.sfx(tH,'whoosh',.8)}
 Hs.add(show(pic(-160,400,1240,1500,.5,c=>{const g=c.createLinearGradient(0,560,0,1240);g.addColorStop(0,'#7dbcc6');g.addColorStop(.45,'#c4dfcf');g.addColorStop(.8,'#fbe8bf');g.addColorStop(1,'#f7c48e');c.fillStyle=g;c.fillRect(-160,400,1400,1100)}),{z:-460}));
 {const puff=(x,y,s,sd,z)=>{const r=rng(sd),n=6,q=free(x-s*1.4,y-s,x+s*1.4,y+s*.6,c=>{for(const k of[0,1,2]){for(let i=0;i<n;i++){const u=(i+.5)/n,R=s*(.22+.30*Math.sin(u*Math.PI))*(.85+r()*.3)*(1-k*.17);M.cut(c,G.ellipse(x+(u*2-1)*s*.9,y-R*.36+k*s*.05,R,R,44),{color:mix('#fff6e2','#ffffff',k/2),to:mix('#e9c79e','#fbe6c6',k/2),lift:7-k*2,rough:.6,rim:1.6})}M.cut(c,G.rrect(x-s*(1.15-k*.14),y-s*.10+k*s*.04,s*(2.3-k*.28),s*(.30-k*.05),s*.13),{color:mix('#fdeed2','#ffffff',k/2),to:'#e9c79e',lift:k?0:6,rough:.6,rim:1.4})}},{z,lift:14,res:1});Hs.add(q);return q};
  puff(160,760,120,3,-400).to(tH,{x:46},7.5,'lin');puff(905,900,96,4,-380).to(tH,{x:-60},7.5,'lin');puff(500,668,84,5,-420).to(tH,{x:70},7.5,'lin')}
 [[1096,58,31,104,12,8,-310,['#d7a78e','#b9827c','#96687a','#fff0d2'],711],[1158,80,42,140,9,-24,-250,['#b97f78','#8f5c6e','#6a4564','#ffdcb4'],733]].forEach(([y,h,w,sp,n,off,z,cols,sd])=>{const xs=[...Array(n)].map((_,i)=>540+(i-(n-1)/2)*sp+off),q=cityRow(Hs,{y,h,w,sp,xs,on:xs.map(()=>false),cols,sd,z,dep:220});q.lit.hide(0);q.glow.hide(0);q.files.hide(0)});
 // brickwork: one course is two percent
 const bricks=(c,x,w,y0,y1,tone,sd,lx=1)=>{const r=rng(sd),ch=PC*2,bw=w/6.5;M.cut(c,G.rect(x,y0,w,y1-y0),{color:tone[3],to:tone[3],lift:0,rough:0,rim:0});c.save();c.beginPath();c.rect(x,y0,w,y1-y0);c.clip();for(let j=0,y=y1;y>y0-ch;y-=ch,j++)for(let i=-1;i<8;i++){const X=x+i*bw+(j&1?bw/2:0);M.cut(c,G.rrect(X+1,y-ch+1,bw-2,ch-2,1.6),{color:mix(tone[0],tone[1],r()),to:mix(tone[1],tone[2],r()),lift:1.6,rough:.35,rim:.8})}const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'rgba(255,236,200,.34)');g.addColorStop(.35,'rgba(255,236,200,0)');g.addColorStop(1,'rgba(60,14,40,.42)');c.fillStyle=g;c.fillRect(x,y0,w,y1-y0);c.restore()};
 const RED=['#d9704a','#b84a38','#8a2f34','#5b2430'],stack=(cx,p,sd,o={})=>{const x=cx-SW/2,y=YH(p);return free(x-14,y-6,x+SW+44,BY+4,c=>{M.cut(c,[[[x+SW,y+2],[x+SW+30,y+16],[x+SW+30,BY],[x+SW,BY]]],{color:'#8a3436',to:'#4c1c30',lift:0,rough:.3,rim:.8});bricks(c,x,SW,y,BY,RED,sd);for(const[k,h]of[[0,16],[30,10]]){M.cut(c,G.rrect(x-10+(k?4:0),y+k,SW+20-(k?8:0),h,3),{color:'#f3c99a',to:'#b8785a',lift:6,rough:.5,rim:1.6})}},{lift:22,res:1.35,...o})};
 const sR=stack(XR,69.6,2),sL=stack(XL,81.9,1);
 // pots: equal height on both. left stays open with the file through it, right is lidded
 const pot=(cx,p,open)=>{const g=S.group({px:cx,py:YH(p)});const y=YH(p);
  if(open){const f=free(cx-20,y-120,cx+20,y+4,c=>{c.save();c.translate(cx,y-88);steel(c,d=>4.8+d*.02,88,{tip:9,edge:()=>17,res:4});c.restore()},{lift:7,res:2.4});g.add(f);g.file=f}
  g.add(free(cx-90,y-58,cx+90,y+8,c=>{const s=rootShape(cx,y+4,58,124,0);M.cut(c,s,{color:'#ffeec8',to:'#c99350',lift:7,rough:.5,rim:1.8});c.save();trace(c,s);c.clip();for(let i=0;i<5;i++)M.lines(c,[[[cx-70,y-6-i*10],[cx,y-1-i*10],[cx+70,y-6-i*10]]],{color:'#8a5a28',w:1.6,a:.4});c.restore();if(open){M.cut(c,G.add(G.ellipse(cx,y-52,27,8),G.ellipse(cx,y-53,17,4)),{color:'#ffd964',to:'#b0700f',lift:4,rough:.1,rim:1.4})}else{M.cut(c,G.rrect(cx-56,y-62,112,17,5),{color:'#8b98ad',to:'#4a5670',lift:7,rough:.3,rim:1.8});M.cut(c,G.rrect(cx-10,y-72,20,12,4),{color:'#a9b5c7',to:'#59657e',lift:4,rough:.2,rim:1.4})}},{lift:12,res:1.8}));return g};
 const pR=pot(XR,69.6,false),pL=pot(XL,81.9,true);
 Hs.add(pR,sR,pL,sL);
 // numbers cut into a pale stone let into the brick
 const slab=(cx,p,str)=>{const y=YH(p)+128;return S.paper(G.rrect(cx-126,y-66,252,132,10),{px:cx,py:y,color:'#fff0d0',to:'#e3bb84',lift:10,thick:6,rim:2.2,rough:.6,plies:0,res:1.6,paint:c=>{M.lines(c,G.rrect(cx-116,y-56,232,112,7).map(q=>[...q,q[0]]),{color:'#a8703c',w:2.6,a:.6});c.textBaseline='alphabetic';c.font=font(104,800);const W=[...str].reduce((a,g)=>a+measure(g,104,800)-5,0);let x=cx-W/2;for(const g of str){c.fillStyle='rgba(255,255,255,.95)';c.fillText(g,x+2.4,y+39);c.fillStyle='#7c1f30';c.fillText(g,x,y+36);x+=measure(g,104,800)-5}}})};
 const nL=slab(XL,81.9,'82%'),nR=slab(XR,69.6,'70%');Hs.add(nL,nR);
 // the hundred percent line and a staff to read it by
 const staff=free(962,YH(104),1050,BY+4,c=>{M.cut(c,G.rrect(986,YH(103),40,103*PC,7),{color:'#f6dfae',to:'#b98544',lift:8,rough:.4,rim:1.8});for(let i=0;i<=20;i++){const y=YH(i*5),L=i%2?14:26;M.lines(c,[[[987,y],[987+L,y]]],{color:'#4a2614',w:i%10?2.6:5,a:.9})}},{lift:12,res:1.4});Hs.add(staff);
 const wire=S.dyn((c,t)=>{const y=YH(100),q=clamp((t-(b7t+.80))/.9),am=q>0&&q<1?Math.sin(q*34)*13*(1-q):0;c.save();c.shadowColor='rgba(40,10,30,.4)';c.shadowBlur=6;c.shadowOffsetY=6;c.lineWidth=5;c.strokeStyle='#8e1f30';c.beginPath();c.moveTo(-60,y);c.quadraticCurveTo(XL,y+am*2,1006,y);c.stroke();c.restore();c.lineWidth=1.6;c.strokeStyle='#ff9c8a';c.beginPath();c.moveTo(-60,y-1.4);c.quadraticCurveTo(XL,y-1.4+am*2,1006,y-1.4);c.stroke()},{z:4});Hs.add(wire);
 const t100=S.tag('100%',{size:42,color:'#8e1f30',ink:'enamel',r:8,x:948,y:YH(100)-40,z:10,lift:10});Hs.add(t100);
 // what twice the healing would mean: a paper ghost at double the right-hand stack
 const GH=69.6*2*PC,ghost=S.group({px:XL,py:BY});Hs.add(ghost);
 const gs=S.paper([G.rect(XL-SW/2,BY-GH,SW,GH)[0],...[...Array(33)].flatMap((_,j)=>[...Array(5)].map((_,i)=>{const w=SW/5-13,x=XL-SW/2+11+i*(SW/5-2.4)+0,y=BY-12-j*23;return y-15>BY-GH+8?G.rrect(x,y-15,w,15,3)[0]:null}).filter(Boolean))],{px:XL,py:BY,color:'#fdf6e6',to:'#cfdfe2',lift:16,thick:3,rim:1.6,rough:.7,plies:0,res:1.1,z:8});ghost.add(gs);gs.set(-9,{wipe:0});
 const isnt=at('b7',"isn't"),tw2=at('b7','twice',1),he7=at('b7','healing'),re=at('b7','retreatment'),e82=at('b7','82'),pa7=at('b7','patency'),s70=at('b7','70'),wo=at('b7','without'),od=at('b7','odds');
 // right stack goes up first, unnamed
 const HR0=69.6*PC;sR.set(-9,{wipe:0});sR.to(tH+.28,{wipe:1},.6,'soft');pR.set(-9,{y:HR0});pR.to(tH+.28,{y:0},.6,'soft');S.sfx(tH+.3,'thud',.6);
 gs.to(od-.12,{wipe:1},.62,'soft');S.sfx(od-.1,'slide',.8);
 const over=S.tag('over 100%',{size:50,color:'#d23a44',ink:'enamel',r:9,x:XL+18,y:YH(100)-6,z:30,lift:16,rot:-5});Hs.add(over);over.from(isnt,{s:.4,a:0,rot:10},.36,'back').sfx(isnt,'thud',.9);
 over.to(he7+.06,{y:'+=880',rot:24},.62,'in').hide(he7+.7);
 ghost.to(tw2+.1,{rot:-3},.3,'io').to(he7-.02,{rot:-13,y:1010,x:-70},.72,'in').hide(he7+.72);S.sfx(he7-.02,'tear',.9);
 const HL0=81.9*PC;sL.set(-9,{wipe:0});sL.to(e82-.22,{wipe:1},.62,'soft');pL.set(-9,{y:HL0+70});pL.to(e82-.22,{y:0},.62,'soft');S.sfx(e82-.15,'thud',.7);
 nL.from(e82+.22,{s:.5,a:0},.38,'back').sfx(e82+.26,'pop',.8);nR.from(s70-.05,{s:.5,a:0},.38,'back').sfx(s70,'pop',.8);
 pL.file.set(-9,{y:92});pL.file.to(pa7-.05,{y:0},.45,'back');S.sfx(pa7,'slide',.6);
 // the ledge they stand on
 const lg=S.group({z:40});Hs.add(lg);lg.add(free(-160,BY-6,1240,1560,c=>{const r=rng(19);for(let j=0;j<6;j++)for(let i=0;i<14;i++){const w=118,x=-180+i*w+(j%2?w/2:0),y=BY+28+j*36;M.cut(c,G.rrect(x,y,w-5,32,3),{color:mix('#d79a72','#b9785e',r()),to:mix('#8a5058','#6d3f52',r()),lift:3,rough:.7,rim:1})}M.cut(c,G.rrect(-200,BY,1500,28,5),{color:'#fbe3b8',to:'#c08a66',lift:10,rough:.6,rim:2})},{lift:18,res:1}));
 const pl7=S.tag('retreated roots healed',{size:42,color:'#fff0d0',ink:'night',r:8,x:540,y:BY+50,z:60,lift:12});Hs.add(pl7);pl7.from(re-.08,{fold:88,a:0},.42,'back').sfx(re,'flip',.6);
 const tag7=(s,x,t)=>{const n=S.tag(s,{size:38,color:'#2a1c40',ink:'enamel',r:8,x,y:BY-34,z:36,lift:10});Hs.add(n);n.from(t,{fold:88,a:0},.38,'back');return n};tag7('patency',XL,pa7+.08).sfx(pa7+.1,'tap',.5);const nop=tag7('no patency',XR,wo-.02);nop.sfx(wo,'tap',.5);
 Hs.add(free(-220,980,220,1560,c=>{chim(c,-6,1560,430,210,['#6a3a4c','#2e1730','#c98a86','#180a20','#120814','rgba(255,214,190,.4)'],4)},{z:120,blur:7,res:.5,shadow:0}));

 // ================= I · inside the blocked root: extreme close-up of the canal (b8) =================
 const b9t=B.b9.t0,ca=at('b8','canals'),st8=at('b8','stayed'),bl=at('b8','blocked'),ha8=at('b8','harder'),sta=at('b8','start');
 const tI=ca-.12,tZ=tI+.40,Is=stage(9.7,b8t-.15,b9t+.32,{px:705,py:1050});
 // the canal: up from below, a sharp turn, then out of reach
 const P8=[[466,1540],[468,1400],[474,1260],[490,1120],[530,1006],[604,916],[704,860],[806,806],[884,736],[936,664]],C8=G.smooth(P8,false)[0]||G.smooth(P8,false),cen=dense(C8,6,false),wid=curve([[0,70],[.25,62],[.45,52],[.6,42],[.78,30],[.9,24],[1,38]]);
 (()=>{const rb=ribbon(cen,(u)=>wid(u))[0],n=cen.length,left=rb.slice(0,n),right=rb.slice(n); // left = one wall, right = the other (reversed)
  // which wall is the outer one at the turn? the one with smaller x low down
  const outer=left[10][0]<right[right.length-11][0]?left:[...right].reverse(),inner=outer===left?[...right].reverse():left;
  const i1=near(outer,440,1086),i2=near(outer,520,926),pocket=[[436,1040],[440,985],[447,930],[455,892],[468,874],[486,868],[504,873],[515,888],[519,908]],canal=soft(dense([...outer.slice(0,i1),...pocket,...outer.slice(i2),...[...inner].reverse()],7),2);
  const r=rng(808),box=[-160,430,1240,1500],edge=[[560,300],[680,430],[790,540],[872,612],[918,642]],edge2=[[966,684],[1012,744],[1090,850],[1180,1010],[1320,1240]];
  // height field = distance from the canal. its slopes are the tubules, its contours the growth lines
  const cs=canal.filter((_,i)=>i%2===0),far0=(x,y)=>{let m=1e9;for(const p of cs){const q=(x-p[0])**2+(y-p[1])**2;if(q<m)m=q}return Math.sqrt(m)*(inside([canal],x,y)?-1:1)},LV=relief(far0,-190,400,1270,1560,11);
  const flow=(x,y,s,n,sw=1)=>{const p=[[x,y]];for(let i=0;i<n;i++){let fx=0,fy=0,m=1e9;for(let k=0;k<cs.length;k+=2){const dx=x-cs[k][0],dy=y-cs[k][1],q=dx*dx+dy*dy+60;fx+=dx/q;fy+=dy/q;if(q<m)m=q}const L=Math.hypot(fx,fy)||1,th=sw*.46*Math.sin(Math.min(Math.sqrt(m),520)/520*TAU*.92),c0=Math.cos(th),s0=Math.sin(th);fx/=L;fy/=L;x+=(fx*c0-fy*s0)*s;y+=(fx*s0+fy*c0)*s;if(x<-190||x>1270||y<400||y>1540)break;p.push([x,y])}return p};
  const bg=S.paper(G.rect(box[0],box[1],box[2]-box[0],box[3]-box[1]),{color:'#d9a765',to:'#8d5a30',z:-60,shadow:0,thick:0,rim:0,rough:0,plies:0,res:1.3,tex:.45,seed:81,paint:c=>{
   const nz=noise1(5),ng=noise1(17),gr=c.createRadialGradient(560,900,60,560,960,860);gr.addColorStop(0,'#fbe2ad');gr.addColorStop(.5,'#ebbf7c');gr.addColorStop(1,'#a86f3c');c.fillStyle=gr;c.fillRect(-200,380,1500,1240);
   // cut terraces going down to the canal, each engraved before the next is cut into it
   const hatch=(n,d0,d1,k)=>{const A=[[],[],[],[]];for(let i=0;i<n;i++){const x=lerp(-180,1260,r()),y=lerp(410,1530,r()),q=far0(x,y);if(q<d0||q>d1)continue;const p=flow(x,y,10,Math.round(k*(6+r()*15)));if(p.length<4)continue;const t=nz(x/150+y/210)*.6+ng(x/60-y/90)*.4;A[(t>.52?0:2)+(i&1)].push(p)}
     M.lines(c,A[0],{color:'#6a3a14',w:1.9,a:.5});M.lines(c,A[1],{color:'#fff4d2',w:1.9,a:.62});M.lines(c,A[2],{color:'#6a3a14',w:1.4,a:.28});M.lines(c,A[3],{color:'#fff4d2',w:1.4,a:.36})};
   const rings=(L,a)=>{for(const v of L)for(const p of LV(v)){const q=soft(p,3),seg=[];let cur=[];q.forEach((z,i)=>{if(nz(i*.055+v)>.36)cur.push(z);else{if(cur.length>5)seg.push(cur);cur=[]}});if(cur.length>5)seg.push(cur);M.lines(c,seg,{color:'#7a4518',w:2.2,a});M.lines(c,seg.map(s=>s.map(z=>[z[0]+1.6,z[1]+2.2])),{color:'#fff3cf',w:1.6,a:a*.9})}};
   hatch(6500,235,2000,1.9);rings([300,352,410,476,548,626],.30);
   [[232,'#eabd7c','#c08748',1500,150,235],[150,'#dba765','#ab7038',1300,88,150],[88,'#c68b4b','#90582a',900,40,88],[40,'#a96d36','#74431f',420,14,40]].forEach(([v,a,z,n,d0,d1],i)=>{const sh=LV(v).map(p=>soft(p,4));c.save();M.hole(c,sh,{color:a,to:z,depth:13-i,rough:.7,sh:.7,lip:'rgba(255,246,216,.85)'});trace(c,sh);c.clip('evenodd');hatch(n*7,d0,d1,.62);if(i<3)rings([v-24],.22);c.restore()});
   const inn=LV(13).map(p=>soft(p,2));M.cut(c,inn,{color:'#fff0cc',to:'#dcb274',lift:5,rough:.5,rim:1.5});
   M.hole(c,[canal],{color:'#5a2415',to:'#1c0b11',depth:28,rough:.7,lip:'rgba(255,240,206,.9)',paint:x=>{for(let i=0;i<900;i++){const k=Math.floor(r()*cen.length),q=cen[k],w=wid(k/cen.length)*(r()*2-1),X=q[0]+w,Y=q[1]+(r()-.5)*30,s=1.3+r()*1.8;x.fillStyle=`rgba(255,196,140,${.10+.14*r()})`;x.beginPath();x.ellipse(X+.9,Y+1.1,s,s*.8,0,0,7);x.fill();x.fillStyle='rgba(14,2,8,.6)';x.beginPath();x.ellipse(X,Y,s,s*.8,0,0,7);x.fill()}}});
   // scars the first file left on the way into the false path
   M.lines(c,[[[438,1040],[446,960],[458,900]],[[452,1010],[462,930],[474,884]],[[512,960],[508,915],[498,884]]],{color:'#ffd9a0',w:2.4,a:.35,taper:.8});
   // outside the root, top right: cementum, ligament, bone
   const outS=[...edge,...edge2,[1400,1240],[1400,200],[560,200]];M.cut(c,[outS],{color:'#7c2b36',to:'#46142a',lift:0,rough:.6,rim:0});
   const E1=dense([...edge,...edge2],9,false),fib=[[],[]];E1.forEach((q,i)=>{const a=E1[Math.max(0,i-1)],b=E1[Math.min(E1.length-1,i+1)],D0=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/D0,ny=-(b[0]-a[0])/D0;fib[i%2].push([q,[q[0]+nx*52+(r()-.5)*9,q[1]+ny*52+8],[q[0]+nx*104,q[1]+ny*104-6]])});M.lines(c,fib[0],{color:'#e39a86',w:5,a:.9});M.lines(c,fib[1],{color:'#ffd4bc',w:3,a:.8});
   c.save();c.lineJoin='round';for(const[w,k]of[[34,'#c68d4c'],[22,'#dcae6c'],[10,'#f3d39b']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();edge.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();c.beginPath();edge2.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke()}c.restore();
   fall(c,540,900,280,860,'#1a0a1a',.90,[-200,380,1500,1240])}});Is.add(bg);
  Is.canal=canal})();
 // the hard plug: calcified stones packed after the turn
 const plug8=(gold)=>free(540,700,860,1000,c=>{const r=rng(66),n=cen.length;for(let i=0;i<120;i++){const u=.565+.19*r(),k=Math.floor(u*(n-1)),q=cen[k],a=cen[Math.max(0,k-3)],b=cen[Math.min(n-1,k+3)],D0=Math.hypot(b[0]-a[0],b[1]-a[1]),w=(r()*2-1)*(wid(u)*.80),x=q[0]+(b[1]-a[1])/D0*w,y=q[1]-(b[0]-a[0])/D0*w,s=8+r()*13;const sh=G.blob(x,y,s,s*.9,{seed:i+3,amp:.12}),pal=gold?['#fff0a8','#ffd257','#f0a52a']:['#fbf0d6','#dcc79e','#b79b72'];M.cut(c,sh,{color:pal[Math.floor(r()*2)],to:pal[2],lift:6,rough:.4,rim:1.6});M.cut(c,G.blob(x-1,y-1,s*.55,s*.5,{seed:i+9,amp:.1}),{color:mix(pal[0],'#ffffff',.3),to:pal[1],lift:2,rough:.3,rim:1})}},{lift:9,res:1.7});
 const pc=plug8(false),pg=plug8(true);Is.add(pc);Is.add(pg);pg.set(-9,{a:0});
 const f8=S.group({});Is.add(f8);const f8s=free(-34,-8,34,900,c=>steel(c,d=>13.5+d*.022,890,{tip:26,edge:d=>47+d*.02,res:2.3,bounce:()=>.10}),{lift:16,res:1.7});f8.add(f8s);
 const TOP=882;f8s.set(-9,{x:474,y:1420,rot:-.6});f8s.to(st8-.28,{y:TOP+70},.62,'io').to(bl-.10,{y:TOP},.14,'in').to(bl+.05,{y:TOP+58},.26,'out').to(bl+.44,{y:TOP},.13,'in').to(bl+.58,{y:TOP+16},.4,'out');
 [bl+.04,bl+.57].forEach((t,k)=>{S.sfx(t,'thud',k?.7:.9);f8s.to(t,{x:479},.05,'out').to(t+.05,{x:470},.07,'io').to(t+.12,{x:474},.12,'io');const r=rng(30+k);for(let i=0;i<7;i++){const n=S.paper(chip(r,5+r()*7),{px:0,py:0,color:chipsC[i%4],lift:8,thick:2,rough:.4,res:1.6,plies:0}),a=-Math.PI*(.1+.8*r()),q=36+r()*70;n.set(-9,{x:484+Math.cos(a)*q,y:900+Math.abs(Math.sin(a))*q*.9+20});Is.add(n);n.from(t,{x:482,y:884,s:.5,rot:-120},.26,'out');n.to(t+.26,{y:'+=120',a:0},.5,'in').hide(t+.8)}});
 const rg=collar(Is,938,662,58,{k:.36,th:.42,zb:-10,zf:-6});rg.all.forEach(n=>n.set(-9,{rot:38}));
 // what was already there
 const lead=(s,x,y,tx,ty,t)=>{const n=S.tag(s,{size:46,color:'#fff0d0',ink:'night',r:9,x,y,z:40,lift:14}),d=Math.hypot(tx-x,ty-y),ux=(tx-x)/d,uy=(ty-y)/d,q=S.paper([[[tx,ty],[x-uy*13,y+ux*13],[x+uy*13,y-ux*13]]],{color:'#fff0d0',to:'#e9c892',z:38,lift:10,thick:2,rough:.3,plies:0,px:x,py:y});Is.add(q);Is.add(n);q.from(t+.06,{s:.1},.3,'back');n.from(t,{s:.4,a:0},.36,'back').sfx(t+.03,'tap',.7);return n};
 lead('ledge',250,836,446,892,ha8-.42);lead('sharp curve',660,1092,566,966,ha8-.02);lead('calcified',862,966,744,858,ha8+.36);
 pg.to(sta-.03,{a:1},.22,'out');const g8=S.glow({x:700,y:858,r:360,color:'#ffcf5a',a:0,z:20});Is.add(g8);g8.to(sta-.03,{a:.75},.16,'out').to(sta+.16,{a:.4},.5);S.sfx(sta,'pop',.8);
 {const jamb=(x0,x1)=>free(x0,420,x1,1560,c=>{bricks(c,x0+30,x1-x0-60,440,1540,['#8a3f36','#5e2430','#3a1424','#1c0a18'],7);const g=c.createLinearGradient(0,430,0,1540);g.addColorStop(0,'rgba(18,6,20,.72)');g.addColorStop(.45,'rgba(18,6,20,.25)');g.addColorStop(1,'rgba(18,6,20,.82)');c.globalCompositeOperation='source-atop';c.fillStyle=g;c.fillRect(x0,420,x1-x0,1140)},{z:120,blur:8,res:.5,shadow:0});Is.add(jamb(-290,44));Is.add(jamb(1046,1380))}
 // the lidded stack opens like a door and we go in
 const DX0=XR-SW/2,DY0=YH(69.6),DW=SW,DH=69.6*PC;
 Is.mask=t=>{if(t<tI)return null;const u=seg(t,tZ,.58,'io');if(u>=1)return true;const s=lerp(1,4.6,u),x0=lerp(DX0+4,-700,u),x1=lerp(DX0+DW-3,1800,u),y0=lerp(DY0+38,-300,u),y1=lerp(BY,2400,u);return c=>c.rect(x0,y0,x1-x0,y1-y0)};
 Is.set(-9,{s:.44,x:-60,y:0});Is.to(tZ,{s:1,x:0},.60,'io').to(tZ+.62,{s:1.04},4.2,'sine');
 const door=S.group({order:9.8,t0:tI-.02,t1:tZ+.5,px:705,py:1060});const leaf=S.group({px:DX0,py:1060});door.add(leaf);
 const wall=S.paper(G.rect(DX0,DY0+36,DW,DH-36),{px:DX0,py:1060,color:'#8a2f34',to:'#5b2430',lift:20,thick:5,rim:1.6,rough:.3,plies:0,res:1.35,paint:c=>bricks(c,DX0,SW,DY0,BY,RED,2)});leaf.add(wall);leaf.add(same(S.paper(G.rect(0,0,10,10),{px:XR,py:YH(69.6)+128,lift:10}),nR));
 leaf.to(tI,{flip:83},.46,'io');S.sfx(tI,'slide',.9);nR.hide(tI);nop.to(tI-.10,{fold:88,a:0},.16,'in');
 Hs.t1=tZ+.62;door.t1=tZ+.5; const zoomH={s:3.9};Hs.to(tZ,zoomH,.60,'io');door.to(tZ,zoomH,.60,'io');S.sfx(tZ,'whoosh',.7);

 // ================= J · one small lit patch in a very big dark city (b9) =================
 const tJ=b9t-.30,Js=stage(11,tJ,b10+.45,{px:540,py:900}),rj=at('b9','randomized'),fj=at('b9','found'),nj=at('b9','no'),dj=at('b9','difference'),hj=at('b9','healing'),sj=at('b9','small'),rul=at('b9','rule');
 const PX=540,PY=884,NIGHT=['#1c2c58','#101a3c','#060a1c','#5f7ab8'];
 const drop=S.group({px:540,py:0});Js.add(drop);nightSky(drop,900,['#050a1e','#0d1740','#25305f','#51567e'],{sd:91});
 drop.add((()=>{const r=rng(35),p=[[-200,1380]];let x=-200;p.push([-200,1480]);while(x<1290){const w=70+r()*110,h=22+r()*34;for(let j=1;j<=10;j++)p.push([x+w*j/10,1484+Math.sin(j/10*Math.PI)*h]);x+=w}p.push([1300,1380]);return S.paper([p],{color:'#4a5080',to:'#6a6a98',lift:26,thick:6,rim:2,rough:1,plies:0,res:.7,paint:c=>M.plies(c,[p],{n:2,step:13,first:.8,color:'#565c8c',to:'#7c7aa6',lift:5,rough:1})})})());drop.from(tJ,{y:-1160},.52,'io');
 cloud(Js,790,'#1a2450','#2c3566',-430,71,{h:40}).from(tJ+.04,{y:760},.50,'soft');
 // near state is the far state seen 3.3 times closer
 const Z0=3.3,far=S.group({px:PX,py:PY});Js.add(far);
 const town=(rows,sd0,rs=()=>1.1)=>rows.map(([y,sp,h],i)=>{const n=Math.ceil(1500/sp),r=rng(sd0+i),hz=clamp((980-y)/160)*.62,cols=NIGHT.map((k,j)=>mix(k,['#4a5684','#343f6e','#232c58','#8a96c4'][j],hz)),x0=540-n/2*sp+(i%2)*sp*.4;
  return free(-200,y-h*1.4-8,1280,y+sp*1.5+40,c=>{for(let k=0;k<n;k++){const x=x0+k*sp,t=r(),a=mix(cols[0],['#2a4a7e','#3a3570','#24506e'][Math.floor(t*3)],.35),b=cols[1],kd=r()<.5?1:0;if(r()<.72)chim(c,x+(kd?sp*.1:sp*.22),y+(kd?sp*.10:sp*.30),h*(.8+r()*.4),h*.5,DIM.map((q,j)=>j<4?mix(q,cols[1],.52):q),sd0+i*50+k);house(c,x,y+(r()-.5)*sp*.12,sp*1.02,kd,[a,b,cols[2],cols[3]],r);if(!kd&&sp>40)win(c,x,y+sp*.30,sp*.20,sp*.25,false,cols[1])}
   const q=c.createLinearGradient(0,y+sp*.2,0,y+sp*1.5);q.addColorStop(0,P.rgb(P.hex(cols[2]),0));q.addColorStop(1,P.rgb(P.hex(cols[2]),.85));c.globalCompositeOperation='source-atop';c.fillStyle=q;c.fillRect(-200,y,1500,sp*1.6+60)},{lift:10,res:rs(i),z:lerp(-200,40,i/rows.length)})});
 town([[846,18,12],[862,22,15]],900,()=>2.6).forEach((n,i)=>{far.add(n);n.from(tJ+.08+i*.05,{y:230},.48,'soft')});
 // the two arms of the trial, at their true size in this city
 const arm=(cx,n,lit,per,sd)=>{const g=S.group({px:cx,py:PY});far.add(g);const w0=S.group({x:cx,y:PY,s:1/Z0});g.add(w0);const r=rng(sd),sp=45,order=[...Array(n).keys()].sort(()=>r()-.5).slice(0,lit),out=[];for(let j=0;j<2;j++){const c0=j*per,xs=[...Array(per)].map((_,k)=>(k-(per-1)/2)*sp+(j?sp*.24:-sp*.24)),on=xs.map((_,k)=>order.includes(c0+k)),o=cityRow(w0,{y:-34+j*50,h:56,w:27,sp,xs,on,cols:NIGHT.map((q,i)=>mix(q,'#4a5a94',i<3?.22:0)),sd:sd*7+j*11,dep:j?120:80,res:1.5,z:0,edge:0,ft:.36});if(sd!==20)o.files.hide(0);o.lit.set(-9,{wipe:0});o.glow.set(-9,{a:0});out.push(o)}
  return{g,out}};
 const aL=arm(PX-80,20,17,10,20),aR=arm(PX+83,22,19,11,22);
 aL.g.from(rj-.12,{y:60},.55,'back').sfx(rj-.05,'thud',.6);aR.g.from(rj+.04,{y:60},.55,'back');
 [aL,aR].forEach((a,i)=>a.out.forEach((o,j)=>{const t=fj-.05+i*.32+j*.14;o.lit.to(t,{wipe:1},.45,'sine');o.glow.to(t+.12,{a:1},.4);S.sfx(t+.1,'tick',.5)}));
 {const w1=S.group({x:PX,y:PY,s:1/Z0});far.add(w1);w1.from(tJ+.17,{y:PY+200},.46,'soft');[[66,118,64,31,13,-44],[128,150,86,42,10,40]].forEach(([y,sp,h,w,n,off],i)=>{const xs=[...Array(n)].map((_,k)=>(k-(n-1)/2)*sp+off),q=cityRow(w1,{y,h,w,sp,xs,on:xs.map(()=>false),cols:NIGHT.map((k,j)=>mix(k,'#3a4a86',j<3?(i?.06:.16):0)),sd:88+i*7,dep:190,res:1.5,z:0,edge:0});q.lit.hide(0);q.glow.hide(0);q.files.hide(0)})}
 // signs, drawn large and shown at the scale of the patch
 const sign=(cx,str,sub,t)=>{const g=S.group({px:cx,py:PY-14});far.add(g);const K=1/Z0,o=S.group({x:cx,y:PY-24,s:K});g.add(o);
  o.add(free(-194,-276,194,30,c=>{for(const x of[-118,118]){M.cut(c,G.rect(x-6,-90,12,120),{color:'#8a97bd',to:'#3c4674',lift:5,rough:.2,rim:1.4})}M.lines(c,[[[-118,-70],[118,20]],[[118,-70],[-118,20]]],{color:'#5a6796',w:5,a:.9});M.cut(c,G.rrect(-186,-268,372,192,14),{color:'#1a2450',to:'#0c1230',lift:12,rough:.5,rim:2.2});M.lines(c,G.rrect(-175,-257,350,170,9).map(p=>[...p,p[0]]),{color:'#ffd98a',w:2.6,a:.65})},{lift:20,res:1.5}));
  const n=S.text(str,{size:132,weight:800,color:'#ffe07a',to:'#f0a428',x:0,y:-189,lift:8,thick:5,res:1.4});o.add(n);const l=S.text(sub,{size:38,weight:700,color:'enamel',x:0,y:-112,lift:3,res:1.6});o.add(l);g.from(t,{y:-40,fold:80,a:0},.42,'back').sfx(t+.04,'flip',.7);return g};
 sign(PX-80,'85%','patency',nj+.1);sign(PX+83,'86%','no patency',nj+.42);
 // the rest of the city, nobody asked
 town([[914,30,22],[948,40,29],[990,53,38],[1042,70,50],[1108,92,64],[1190,120,82],[1290,156,104]],930,i=>i?1.1:2.6).forEach((n,i)=>{n.set(-9,{y:i?(i+1)*26:22});far.add(n);if(!i)n.from(tJ+.22,{y:210},.46,'soft');n.to(sj-.38,{y:0},1.0,'soft')});
 far.set(-9,{s:Z0,x:0,y:176});far.to(sj-.40,{s:1,y:0},1.15,'io');S.sfx(sj-.35,'whoosh',.9);
 // a thin gold ring round the only part that was measured
 const hoop=S.paper(G.add(G.ellipse(PX,PY-24,242,122,120),G.ellipse(PX,PY-24,233,113,120)),{color:'#ffd766',to:'#d1912a',z:60,lift:12,thick:3,rim:1.6,rough:.4,plies:0,res:1.6});Js.add(hoop);hoop.from(sj+.62,{s:1.5,a:0},.42,'back').sfx(sj+.66,'tick',.8);
 const e50=S.tag('50 enrolled, 12 months',{size:46,color:'gold',ink:'night',r:10,x:540,y:1076,z:64,lift:18});Js.add(e50);e50.from(rul-.06,{y:1130,a:0},.42,'back').sfx(rul,'tap',.7);
 Js.add(free(760,960,1330,1560,c=>{chim(c,1150,1560,560,280,['#1a2248','#080c22','#4a5a94','#03040e','#02030a','rgba(120,140,200,.4)'],12)},{z:130,blur:9,res:.5,shadow:0}));
 // roofs rise in front of the open tooth while the night comes down
 S.sfx(tJ,'slide',.8);
 far.to(tJ,{y:176},.01);

 // ================= K · calm bone, small file, gentle pass: the picture to keep (b10) =================
 const tK=b10-.36,Ks=stage(12,tK,1e9,{px:450,py:905}),MK=158,KX=440,KY=902,rs0=at('b10','reasonable'),smk=at('b10','small'),gen=at('b10','gently'),don=at('b10',"don't"),enl=at('b10','enlarge'),fok=at('b10','foramen');
 const ky=mm=>KY-mm*MK;
 {const g=boneSet({mm:MK,x:KX,y:KY,seed:21,L:[500,880],deep:4.4,cavity:.86,cy0:.24}),p=g.parts,add=n=>{Ks.add(n);return n};
  add(dof(p.marrow,5));add(dof(p.mid,1.8));add(p.bone);add(p.cav);
  const sh=G.blob(KX,KY-.27*MK,.87*MK,.84*MK,{seed:4,amp:.05});add(S.paper(sh,{color:'#e8a48e',to:'#b9606a',z:-86,lift:0,shadow:0,thick:0,rim:0,plies:0,rough:.8,res:1.3,tex:.4,paint:c=>{M.plies(c,sh,{n:4,step:17,first:.7,color:'#dd8f80',to:'#fbd3ba',lift:6,rough:.8});const r=rng(12),L=[[],[]];for(let i=0;i<70;i++){const q=i/70*TAU,a=MK*(.30+.1*r()),b=MK*(.62+.2*r());L[i%2].push([[KX+Math.cos(q)*a,KY-.2*MK+Math.sin(q)*a],[KX+Math.cos(q+.05)*(a+b)/2,KY-.24*MK+Math.sin(q+.05)*(a+b)/2],[KX+Math.cos(q)*b,KY-.27*MK+Math.sin(q)*b]])}M.lines(c,L[0],{color:'#c4686a',w:2.6,a:.6});M.lines(c,L[1],{color:'#fff0e0',w:2,a:.6});for(let i=0;i<5;i++){const q=-Math.PI*(.12+.19*i);M.vessels(c,{from:[KX+Math.cos(q)*MK*.85,KY-.27*MK+Math.sin(q)*MK*.82],dir:q*57.3+180,len:MK*.42,w:7,color:i%2?'#5a74b8':'#c8434a',seed:60+i,depth:3,lift:3})}}}));
  add(p.root)}
 const kc=collar(Ks,KX,KY+3,.265*MK,{});Ks.kids.splice(Ks.kids.indexOf(kc.fr),1);
 const kf=fileN(MK,1000),kt=free(-60,-8,60,1000,c=>steel(c,d=>(.125+.012*d/MK)*MK,990,{tip:26,edge:d=>MK*(.40+.03*d/MK),res:2.2}),{lift:12,res:1.6});Ks.add(kf);Ks.add(kt);Ks.kids.push(kc.fr);
 kf.set(-9,{x:KX,y:ky(-1.9),z:-22});kt.set(-9,{x:KX,y:ky(-3.6),z:-22});
 kf.to(rs0-.15,{y:ky(-.12)},.9,'soft').sfx(rs0-.1,'slide',.6);
 kf.to(gen-.12,{y:ky(.5)},1.05,'sine');S.sfx(gen,'slide',.45);
 const kg=S.glow({x:KX,y:KY-30,r:330,color:'#ffd87a',a:.10,z:-8});Ks.add(kg);kg.to(gen+.3,{a:.42},.7,'sine').to(don-.05,{a:.12},.3);
 // too thick for the opening: it stops at the narrowest point, the collar keeps its size
 kf.to(don-.08,{y:ky(-3.4)},.30,'in');kt.to(don+.10,{y:ky(-.56)},.30,'out').to(enl-.02,{y:ky(-.74)},.10,'io').to(enl+.09,{y:ky(-.53)},.09,'in').to(enl+.2,{y:ky(-.66)},.16,'out').to(enl+.40,{y:ky(-.53)},.09,'in').to(enl+.52,{y:ky(-3.8)},.34,'in');
 const kr=S.glow({x:KX,y:KY,r:260,color:'#ff3b2e',a:0,z:-7});Ks.add(kr);[enl+.16,enl+.47].forEach((t,i)=>{S.sfx(t,'thud',i?.7:.9);kr.to(t,{a:.75},.05,'out').to(t+.06,{a:0},.22);kc.all.forEach(n=>n.to(t,{y:'-=5'},.05,'out').to(t+.05,{y:'+=5'},.16,'bounce'))});
 kf.to(enl+.84,{y:ky(.5)},.62,'soft');kg.to(enl+1.0,{a:.34},.6);S.sfx(enl+.86,'slide',.6);
 // two things to remember, pinned beside it
 const kl=S.tag('size 8 or 10',{size:58,color:'#6d4bb0',ink:'enamel',r:14,align:'left',x:612,y:752,z:34,lift:18}),kp=S.paper([[[KX+20,ky(.36)],[640,734],[640,774]]],{color:'#7f5cc4',to:'#5b3c9c',z:32,lift:12,thick:2,rough:.3,plies:0,px:640,py:752});Ks.add(kp);Ks.add(kl);
 kl.from(smk-.10,{x:760,a:0,rot:5},.42,'back').sfx(smk-.05,'tap',.8);kp.set(-9,{a:0});kp.to(gen+.55,{a:1},.22).to(don-.10,{a:0},.12).to(enl+1.36,{a:1},.22);
 const dm=S.group({z:30});Ks.add(dm);dm.add(free(KX-250,ky(.5)-14,KX-30,KY+14,c=>{const x=KX-92,y0=ky(.5),y1=KY-2,b=(a,q,e,f)=>M.cut(c,G.rect(a,q,e-a,f-q),{color:'#fff3d6',to:'#e6c48e',lift:5,rough:.2,rim:1.2});b(x-3,y0,x+3,y1);b(x-3,y0-3,x+56,y0+3);b(x-3,y1-3,x+34,y1+3)},{lift:9,res:1.8}));const dt=S.tag('0.5 mm past',{size:42,color:'#fff3d6',ink:'night',r:9,align:'right',x:KX-104,y:(ky(.5)+KY)/2,lift:10});dm.add(dt);
 dm.set(-9,{a:0});dm.to(gen+.75,{a:1},.25).to(don-.10,{a:0},.12).to(enl+1.36,{a:1},.25);S.sfx(enl+1.38,'tick',.7);
 Ks.add(fore(31,[520,890,470,700]));
 backing(Ks,'#3a2747','#120d24');Ks.set(-9,{s:.74,rot:8});Ks.to(tK,{s:1,rot:4},.75,'io').to(tK+.8,{s:1.045},3.6,'sine');
 far.to(tK-.1,{s:2.4},.6,'in');iris(Ks,tK,.62,540,866,{r0:0,x1:520,y1:930,r1:1300,order:24,e:'io'});S.sfx(tK,'whoosh',.8);

};
