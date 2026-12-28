// 01 Where does the canal end? Look: a relief map of one root tip. Cool navy film = what you see. Warm dentin = what is true.
// Red = the part of the file past the foramen. Gold ring = the foramen. Shot list: 1 cut root behind its film, 2 lightbox of 100 films,
// 3 the root tip from outside with its crater, 4 textbook plate, 5-6 hall of four laminated canals and one giant parallel canal,
// 7 root on its side over an engraved rule, 8 lab jar and locator, 9 specimen drawer then patient and film, 10 inside the foramen.
const M=require('../kit2/material.js');
module.exports=(S,T)=>{
const{K,G,D,PAL,mix,lerp,clamp,measure,rng,noise1,createCanvas,font,lit}=T,B=S.B,at=(b,w,n)=>S.at(b,w,n),LO=+(process.env.KIT_LO||1),TAU=Math.PI*2;
S.world('house');S.opts.frame=false;

// ---------- geometry ----------
const dense=(p,step=5,closed=true)=>{const q=closed?[...p,p[0]]:p,L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const Z=L[L.length-1],n=Math.max(4,Math.round(Z/step)),o=[];let j=1;for(let i=0;i<(closed?n:n+1);i++){const d=Z*i/n;while(j<L.length-1&&L[j]<d)j++;const u=(d-L[j-1])/((L[j]-L[j-1])||1);o.push([lerp(q[j-1][0],q[j][0],u),lerp(q[j-1][1],q[j][1],u)])}return o};
const near=(pts,p)=>{let b=0,d=1e18;for(let i=0;i<pts.length;i++){const e=(pts[i][0]-p[0])**2+(pts[i][1]-p[1])**2;if(e<d){d=e;b=i}}return pts[b]};
const soft=(p,n=2,closed=true)=>{for(let k=0;k<n;k++)p=p.map((v,i)=>{const a=p[(i-1+p.length)%p.length],b=p[(i+1)%p.length];return!closed&&(i===0||i===p.length-1)?v:[(a[0]+2*v[0]+b[0])/4,(a[1]+2*v[1]+b[1])/4]});return p};
const inside=(s,x,y)=>{let r=false;for(const p of s)for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const nrm=p=>{let A=0;const n=p.length;for(let i=0;i<n;i++){const q=p[(i+1)%n];A+=p[i][0]*q[1]-q[0]*p[i][1]}const g=A>0?1:-1;return p.map((v,i)=>{const a=p[(i-1+n)%n],b=p[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[g*(b[1]-a[1])/L,-g*(b[0]-a[0])/L]})};
const between=(P,Q,t,n=3)=>soft(P.map((p,i)=>[lerp(p[0],Q[i][0],t),lerp(p[1],Q[i][1],t)]),n);
const off=(s,d,n=2)=>[soft(G.offset(s,d)[0],n)];
const smooth=(p,c=false)=>G.smooth(p,c)[0];
const clipHalf=(p,nx,ny,k)=>{const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=a[0]*nx+a[1]*ny-k,v=b[0]*nx+b[1]*ny-k;if(u<=0)o.push(a);if(u*v<0){const t=u/(u-v);o.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}return o};
const chaikin=(p,n)=>{for(;n-->0;)p=p.flatMap((a,i)=>{const b=p[(i+1)%p.length];return[[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]]});return p};
// rounded cells of spongy bone; size(x,y) = cell width there, 0 = solid
const foam=({x0,y0,x1,y1,seed=1,size,strut=7,tries=9000})=>{const r=rng(seed),P=[],cell=60,grid=new Map(),key=(x,y)=>Math.floor(x/cell)*4096+Math.floor(y/cell);for(let i=0;i<tries;i++){const x=lerp(x0,x1,r()),y=lerp(y0,y1,r()),q=size(x,y);if(!(q>4))continue;let f=true;const n=Math.ceil(q/cell)+1;for(let a=-n;a<=n&&f;a++)for(let b=-n;b<=n&&f;b++){const L=grid.get((Math.floor(x/cell)+a)*4096+Math.floor(y/cell)+b);if(L)for(const p of L)if((p[0]-x)**2+(p[1]-y)**2<((p[2]+q)*.5)**2){f=false;break}}if(f){const p=[x,y,q];P.push(p);const k=key(x,y);grid.has(k)?grid.get(k).push(p):grid.set(k,[p])}}
 const out=[];for(const[x,y,q]of P){const st=typeof strut==='function'?strut(x,y):strut;let poly=[...Array(12)].map((_,i)=>{const a=i/12*TAU+x,R=q*(.66+.22*r());return[x+Math.cos(a)*R,y+Math.sin(a)*R]});for(const[a,b,e]of P){const dx=a-x,dy=b-y;if(Math.abs(dx)>q*3||Math.abs(dy)>q*3)continue;const d=Math.hypot(dx,dy);if(!d||d>q*3)continue;const nx=dx/d,ny=dy/d;poly=clipHalf(poly,nx,ny,x*nx+y*ny+d*q/(q+e)-st/2);if(poly.length<3)break}if(poly.length>2)out.push(chaikin(poly,2))}return out};
// branching tree kept inside a shape: [points,width], thin ones first
const tree=(s,{x,y,a,len,w,depth=4,seed=1,spread=1,curl=.8,m=4,side=.2})=>{const r=rng(seed),out=[],go=(x,y,a,len,w,n)=>{const p=[[x,y]],N=Math.max(3,Math.round(len/7)),bend=(r()-.5)*curl;for(let i=0;i<N;i++){a+=bend/N+(r()-.5)*.14;let k=0,b=a;while(s&&!inside(s,x+Math.cos(b)*(len/N+m),y+Math.sin(b)*(len/N+m))&&k<11){k++;b=a+(k%2?1:-1)*Math.ceil(k/2)*.3}if(k>=11)break;a=b;x+=Math.cos(a)*len/N;y+=Math.sin(a)*len/N;p.push([x,y]);if(n>0&&i>1&&r()<side)go(x,y,a+(r()>.5?1:-1)*(.5+r()*.6)*spread,len*(.35+r()*.3),w*.5,n-1)}if(p.length>1)out.push([p,w]);if(n>0&&w>.6){const q=(.3+r()*.35)*spread;go(x,y,a-q,len*(.55+r()*.25),w*.68,n-1);go(x,y,a+q,len*(.55+r()*.25),w*.64,n-1)}};go(x,y,a,len,w,depth);return out.sort((p,q)=>p[1]-q[1])};
const veins=(c,list,color,{lift=2,hi='rgba(255,236,214,.6)',a=1,taper=.42,min=.7}={})=>{const k=Math.abs(c.getTransform().a)||1;c.save();c.globalAlpha*=a;c.save();if(lift){c.shadowColor='rgba(24,4,10,.6)';c.shadowBlur=lift*1.5*k;c.shadowOffsetX=lift*.4*k;c.shadowOffsetY=lift*.75*k}for(const[p,w]of list)M.lines(c,[p],{color,w:Math.max(min,w),taper});c.restore();for(const[p,w]of list)if(w>1.5)M.lines(c,[p.map(([x,y])=>[x-w*.17,y-w*.21])],{color:hi,w:Math.max(.5,w*.28),taper:.6});c.restore()};
const rectS=(x0,y0,x1,y1)=>[[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]];
const lg=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,k])=>g.addColorStop(o,k));return g};
const rgd=(c,x,y,r0,r1,st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);st.forEach(([o,k])=>g.addColorStop(o,k));return g};

// ---------- the root tip: 150 units = 1 mm, tip at 0,0, pointing down ----------
const OUT=[[-226,-1050],[-220,-780],[-206,-540],[-182,-345],[-143,-190],[-90,-76],[-34,-14],[8,0],[52,-15],[98,-80],[143,-192],[182,-345],[207,-545],[221,-790],[226,-1050]];
const outline=smooth(OUT),apexI=outline.reduce((b,p,i)=>p[1]>outline[b][1]?i:b,0);
const wall=(y,side=1)=>{const h=side>0?outline.slice(apexI):outline.slice(0,apexI+1).reverse();for(let i=1;i<h.length;i++)if(h[i][1]<=y){const a=h[i-1],b=h[i];return Math.abs(lerp(a[0],b[0],(y-a[1])/((b[1]-a[1])||1)))}return 226};
const FY=-168,FX=wall(FY); // the foramen: 1.1 mm above the tip, on the side wall
const track=pts=>{const p=dense(smooth(pts),3,false),L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{p,L}};
// a line measured from the foramen: at(d) for d<0 inside the canal, d>0 outside
const line0=(pts,F)=>{const{p,L}=track(pts);let b=0,bd=1e9;p.forEach((v,i)=>{const d=Math.hypot(v[0]-F[0],v[1]-F[1]);if(d<bd){bd=d;b=i}});const Z=L[b],f=d=>{const s=clamp(d+Z,0,L[L.length-1]);let i=Math.min(p.length-2,Math.floor(s/(L[L.length-1]/(p.length-1))));while(i>0&&L[i]>s)i--;while(i<p.length-2&&L[i+1]<s)i++;const u=(s-L[i])/((L[i+1]-L[i])||1);return[lerp(p[i][0],p[i+1][0],u),lerp(p[i][1],p[i+1][1],u)]};
 return{at:f,ang:(d,h=5)=>{const a=f(d-h),b=f(d+h);return Math.atan2(b[1]-a[1],b[0]-a[0])},min:-Z,max:L[L.length-1]-Z}};
const SIDE=line0([[0,-1300],[0,-900],[0,-680],[4,-520],[17,-392],[56,-272],[FX,FY],[FX+68,FY+58],[FX+140,FY+106],[FX+214,FY+146],[FX+290,FY+180]],[FX,FY]);
// ribbon of half width hw(d) along a line, d0..d1, in base units
const ribbon=(P,d0,d1,hw,step=5)=>{const n=Math.max(4,Math.round((d1-d0)/step)),a=[],b=[];for(let i=0;i<=n;i++){const d=lerp(d0,d1,i/n),q=P.at(d),t=P.ang(d),h=hw(d),nx=-Math.sin(t),ny=Math.cos(t);a.push([q[0]+nx*h,q[1]+ny*h]);b.unshift([q[0]-nx*h,q[1]-ny*h])}return[...a,...b]};
const bell=(d,c,s)=>Math.exp(-(((d-c)/s)**2));
const canalHW=(d,pinch=0,dc=-75,sg=34)=>{const up=clamp(-d/900),h=15.2+23*Math.pow(up,.75)+7.5*Math.pow(clamp(1+d/60),1.6);return h*(1-pinch*.52*bell(d,dc,sg))};
const fileHW=q=>(11.4+q*.0095)*(q<15?Math.sqrt(Math.max(0,1-(1-q/15)**2))*.96+.04:1);

// ---------- one steel file, bent along any line ----------
// a straight sheet of twisted steel is baked once; each frame it is laid along the line in thin slices, so it can turn and slide
const steelTex=(()=>{const mem={};return kind=>mem[kind]||(mem[kind]=(()=>{const w=96,h=720,r=Math.max(.6,LO),cv=createCanvas(w*r,h*r),c=cv.getContext('2d');c.scale(r,r);
 const tone={steel:['#30405f','#7f93b1','#e9f0f8','#ffffff','#b4c3d8','#6a7f9f','#22304c'],red:['#5a0d14','#b3262c','#f4675c','#ffb3a2','#e0433f','#a01e27','#4a0a12'],film:['#aebfd8','#dce7f5','#ffffff','#ffffff','#f0f5fc','#cbd9ec','#93a8c8']}[kind];
 const g=c.createLinearGradient(0,0,w,0);[0,.13,.27,.38,.55,.8,1].forEach((o,i)=>g.addColorStop(o,tone[i]));c.fillStyle=g;c.fillRect(0,0,w,h);
 const P=60,dk=kind==='steel'?'rgba(24,36,64,':kind==='red'?'rgba(70,6,16,':'rgba(96,120,160,',hi=kind==='red'?'rgba(255,214,200,':'rgba(255,255,255,';
 const S0=(y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(-2,y+a);c.bezierCurveTo(w*.3,y+a-P*.04,w*.66,y+a-P*.5,w+2,y+a-P*.62);c.lineTo(w+2,y+b-P*.62);c.bezierCurveTo(w*.66,y+b-P*.5,w*.3,y+b-P*.04,-2,y+b);c.closePath();c.fill()};
 for(let y=-P;y<h+2*P;y+=P){for(let i=0;i<8;i++)S0(y,P*(.02+i*.022),P*.36,dk+(kind==='film'?.05:.1)+')');S0(y,P*.05,P*.12,dk+(kind==='film'?.22:.5)+')');S0(y,P*.36,P*.42,hi+'.95)');S0(y,P*.42,P*.62,hi+'.22)');S0(y,P*.93,P*1.0,dk+'.18)')}
 const e=c.createLinearGradient(0,0,w,0);e.addColorStop(0,dk+'.5)');e.addColorStop(.14,dk+'0)');e.addColorStop(.72,dk+'0)');e.addColorStop(1,dk+'.62)');c.fillStyle=e;c.fillRect(0,0,w,h);return{cv,w,h,r,P}})())})();
// c in local px; F(d)->[x,y,angle] in px, hw(q) px, tip at d=tip (px along the line), len px; red from d>redFrom
const layFile=(c,F,tip,len,hw,{spin=0,redFrom=1e9,kind='steel',sh=1,step=4,red='red',fine=1.2}={})=>{const q=[];for(let s=0;s<=len;s+=(s<fine*18?fine:step))q.push(s);const pts=q.map(s=>F(tip-s));
 if(sh>0){for(const[w,a,o]of[[1.9,.10,1.25],[1.5,.14,1.1],[1.12,.24,.9]]){c.fillStyle=`rgba(12,4,12,${a*sh})`;c.beginPath();const L=[],R=[];pts.forEach((p,i)=>{const h=Math.max(2,hw(q[i]))*w,n=[-Math.sin(p[2]),Math.cos(p[2])],k=hw(200)*.62*o;L.push([p[0]+n[0]*h+k*.6,p[1]+n[1]*h+k]);R.unshift([p[0]-n[0]*h+k*.6,p[1]-n[1]*h+k])});[...L,...R].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill()}}
 let v=spin;const A=steelTex(kind),R=steelTex(red);for(let i=0;i<q.length-1;i++){const p=pts[i],n=pts[i+1],s=q[i],ds=q[i+1]-s,h=hw(s+ds/2),H=Math.max(.6,h),dv=ds/(H*2)*A.w*.62;const t=(tip-s)>redFrom?R:A;const y0=((v%A.P)+A.P)%A.P;c.save();const L=Math.hypot(n[0]-p[0],n[1]-p[1]);c.translate(p[0],p[1]);c.rotate(Math.atan2(n[1]-p[1],n[0]-p[0])-Math.PI/2);c.scale(-1,1);c.drawImage(t.cv,0,y0*t.r,t.cv.width,Math.max(1,dv*t.r),-H,-.35,2*H,L+.9);c.restore();v+=dv}};
// a picture that depends on one number 0-1, painted once per step
const steps=(box,n,draw)=>{const mem={},[x0,y0,x1,y1]=box,r=Math.max(.6,LO);return(c,u)=>{const i=Math.round(clamp(u)*n),cv=mem[i]||(mem[i]=(()=>{const v=createCanvas(Math.ceil((x1-x0)*r),Math.ceil((y1-y0)*r)),q=v.getContext('2d');q.scale(r,r);q.translate(-x0,-y0);draw(q,i/n);return v})());c.drawImage(cv,x0,y0,x1-x0,y1-y0)}};
const ramp=(t,a,d=.4,e='io')=>T.E[e](clamp((t-a)/d));
// a drawn gold line with its own shadow; parts = list of point lists
const goldLine=(c,parts,w=7,{sh=1,col=PAL.gold,hi='rgba(255,247,212,.85)'}={})=>{for(const[dx,dy,k,q]of[[w*.35,w*.6,`rgba(6,6,20,${.5*sh})`,w*1.15],[0,0,'#8a5a14',w*1.08],[-.3,-.7,col,w*.92],[-w*.12,-w*.2,hi,w*.26]]){c.strokeStyle=k;c.lineWidth=q;c.lineCap='round';c.lineJoin='round';c.beginPath();for(const p of parts)p.forEach(([x,y],i)=>i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy));c.stroke()}};
const ibar=(x,a,b,q=26)=>[[[x-q,a],[x+q,a]],[[x,a],[x,b]],[[x-q,b],[x+q,b]]];
// cast shadows on a wall: soft dark ellipse
const pool=(c,x,y,rx,ry,a)=>{c.save();c.translate(x,y);c.scale(1,ry/rx);const g=c.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,`rgba(2,4,14,${a})`);g.addColorStop(1,'rgba(2,4,14,0)');c.fillStyle=g;c.fillRect(-rx,-rx,2*rx,2*rx);c.restore()};
// ropes of collagen: [points, width, colour], back to front
const ropes=(c,Q,lift=6)=>{const path=s=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}},side=(p,w,o)=>p.map(([X,Y],i)=>{const n=p.length-1,a=p[Math.max(0,i-1)],b=p[Math.min(n,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[X-(b[1]-a[1])/d*w*o,Y+(b[0]-a[0])/d*w*o]}),ln=(p,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};c.save();c.lineCap='round';c.lineJoin='round';
 for(const[p,w,col]of Q){const s=G.strip(p,u=>w*(1.1-.45*Math.sin(u*Math.PI)+.55*u*u)),m=p[p.length>>1],q=p[(p.length>>1)-1],L=Math.hypot(m[0]-q[0],m[1]-q[1])||1;let nx=-(m[1]-q[1])/L,ny=(m[0]-q[0])/L;if(nx*.5+ny*.86>0){nx=-nx;ny=-ny}
  for(const[k,a]of[[1.5,.14],[1,.22],[.5,.3]]){c.save();c.translate(lift*.5*k,lift*.85*k);c.fillStyle=`rgba(30,4,10,${a})`;path(s);c.fill();c.restore()}
  c.fillStyle=lg(c,m[0]+nx*w*.6,m[1]+ny*w*.6,m[0]-nx*w*.6,m[1]-ny*w*.6,[[0,mix(col,'#fff6e6',.5)],[.35,col],[1,mix(col,'#3a0d12',.5)]]);path(s);c.fill();const sg=Math.sign(nx*-(m[1]-q[1])+ny*(m[0]-q[0]))||1;
  ln(side(p,w,.3*sg),'rgba(255,238,220,.62)',Math.max(1,w*.09));ln(side(p,w,.02),'rgba(84,20,28,.34)',Math.max(1,w*.06));ln(side(p,w,-.28*sg),'rgba(84,20,28,.42)',Math.max(1,w*.07))}c.restore()};
// small raised beads and small pits, drawn without a sheet of their own
const bead=(c,s,color,to,l=4)=>{const b=G.bbox(s),p=()=>T.trace(c,s);for(const[k,a]of[[1.6,.12],[1,.2],[.5,.26]]){c.save();c.translate(l*.5*k,l*.85*k);c.fillStyle=`rgba(40,16,4,${a})`;p();c.fill();c.restore()}c.fillStyle=lg(c,b.x,b.y,b.x+b.w,b.y+b.h,[[0,mix(color,'#fffdf2',.45)],[.4,color],[1,to]]);p();c.fill();c.strokeStyle='rgba(255,252,236,.5)';c.lineWidth=1.1;c.save();p();c.clip();c.translate(.9,1.1);p();c.stroke();c.restore()};
const pit=(c,s,dark,lip='rgba(255,240,206,.6)')=>{const p=()=>T.trace(c,s);c.save();c.translate(1.2,1.6);c.fillStyle=lip;p();c.fill();c.restore();c.fillStyle=dark;p();c.fill()};
// a hoop of gold seen at a slant: the far half lies behind the file, the near half in front of it
const goldHoop=(x,y,ang,rx,ry,w,o={})=>{const half=near1=>lit.free(S,[-rx-w-10,-rx-w-10,rx+w+12,rx+w+14],c=>{c.save();c.beginPath();const a=ang-Math.PI/2,ux=Math.cos(a),uy=Math.sin(a),vx=-Math.sin(a),vy=Math.cos(a),e=(p,q,n=100)=>[...Array(n)].map((_,i)=>{const t=i/n*TAU,X=Math.cos(t)*p,Y=Math.sin(t)*q;return[X*ux+Y*vx,X*uy+Y*vy]}),R=2000,sg=near1?-1:1;const cl=[[-R,0],[R,0],[R,sg*R],[-R,sg*R]].map(([X,Y])=>[X*ux+Y*vx,X*uy+Y*vy]);cl.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();
   lit.cut(c,[e(rx+w,ry+w*.72)[0]&&e(rx+w,ry+w*.72),e(rx,ry)],{color:'gold',lift:0,th:6,rough:.3});lit.cut(c,[e(rx+w*.76,ry+w*.55),e(rx+w*.28,ry+w*.2)],{color:'#ffe9a6',to:'#d99a1f',lift:2,th:1,rough:.2});c.globalCompositeOperation='source-atop';M.foil(c,-rx-w,-rx-w,2*(rx+w),2*(rx+w),{angle:-40,a:.5});c.restore()},{x,y,lift:15,...o});return{far:half(false),near:half(true)}};
// every picture keeps to its own band of drawing order: the next one can cover it, or lie uncovered beneath it
const band=(list,base)=>list.map((n,i)=>[n,n.o.order??n.o.z??0,i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).forEach(([n],i)=>{n.o.order=base+i*.02});
// ---------- truth: the root cut open, painted in screen px. A maps base units to the screen ----------
const rootGeo=(k,cx,ty,{line=SIDE,pinch=0,dc=-75,sg=34,hw}={})=>{const A=p=>[cx+p[0]*k,ty+p[1]*k],out=dense(outline.map(A),5,false),HW=hw||(d=>canalHW(d,pinch,dc,sg)),can=(e=0,d1=9,g=1)=>[ribbon(line,-1150,d1,d=>HW(d)*g+e/k).map(A)],F=d=>{const p=line.at(d/k),t=line.ang(d/k);return[cx+p[0]*k,ty+p[1]*k,t]};return{k,cx,ty,A,out:[out],HW,can,F,fo:A([FX,FY]),apex:A([0,0]),line}};
// cementum, stepped dentin with tubules, pale predentin, hollow canal
const paintRoot=(c,g,{tone=0,tub=5,red=.9}={})=>{const{k,out,fo}=g,o=out[0],n=nrm(o),yb=G.bbox(out),D0=y=>k*lerp(9,27,Math.pow(clamp((y-g.ty)/k/330+1),1.5)),den=soft(o.map((v,i)=>[v[0]-n[i][0]*D0(v[1]),v[1]-n[i][1]*D0(v[1])]),3),can=g.can(0),cd=dense(can[0],4),r=rng(8);
 c.fillStyle=lg(c,0,yb.y,0,yb.y+yb.h,[[0,'#dcb67c'],[1,'#a87a45']]);c.fillRect(yb.x-20,yb.y-20,yb.w+40,yb.h+40);
 for(const u of[.18,.36,.54,.72,.9])M.lines(c,[soft(o.map((v,i)=>[v[0]-n[i][0]*D0(v[1])*u,v[1]-n[i][1]*D0(v[1])*u]),2)],{color:'#6b431a',w:1.5*Math.sqrt(k),a:.4});
 for(let i=0;i<260;i++){const j=Math.floor(r()*o.length),v=o[j];if(v[1]<g.ty-300*k)continue;const d=D0(v[1])*(.2+r()*.6);c.fillStyle='rgba(74,40,16,.75)';c.beginPath();c.ellipse(v[0]-n[j][0]*d,v[1]-n[j][1]*d,2.1*Math.sqrt(k),1.3*Math.sqrt(k),Math.atan2(n[j][1],n[j][0])+1.57,0,7);c.fill()}
 M.hole(c,[den],{color:'#f8e3b5',to:'#dfb26a',depth:9,rough:.5,lip:'rgba(255,248,226,.7)'});
 const dc=dense(den,8),dq=dc.map(v=>near(cd,v)),ct=t=>between(dc,dq,t,8);
 [[.2,'#f2d59c','#d7a65c'],[.42,'#ebc88a','#cc9850'],[.64,'#dfb470','#ba8442'],[.83,'#cf9f5a','#a26e35']].forEach(([t,a,b])=>M.hole(c,[ct(t)],{color:a,to:b,depth:8,rough:.7,lip:'rgba(255,244,214,.8)'}));
 const tb=dense(den,tub),TQ=tb.map(v=>near(cd,v)),ln=tb.map((v,i)=>{const q=TQ[i],dx=v[0]-q[0],dy=v[1]-q[1],d=Math.hypot(dx,dy);if(d<14)return null;return[...Array(9)].map((_,j)=>{const u=.03+j/8*.95,a=Math.sin(u*TAU)*d*.035;return[q[0]+dx*u-dy/d*a,q[1]+dy*u+dx/d*a]})}).filter(Boolean);
 M.lines(c,ln.filter((_,i)=>i%2),{color:'#7a4a1c',w:1.6,a:.4});M.lines(c,ln.filter((_,i)=>!(i%2)),{color:'#fff4d8',w:1.5,a:.5});
 M.cut(c,g.can(9*k),{color:'#fdeccb',to:'#e6c48c',lift:6,rough:.4,rim:1.2});
 M.hole(c,can,{color:'#4a1c17',to:'#2a0f0d',depth:12*Math.sqrt(k),rough:.2});
 // what is left of the pulp clings to the walls
 if(red>0){const L=[],R=[];for(let d=-1100;d<-8;d+=7){const p=g.F(d*k),h=g.HW(d)*k,N=[-Math.sin(p[2]),Math.cos(p[2])];for(const[s,Q]of[[1,L],[-1,R]]){const l=h*(.16+.2*r());Q.push([[p[0]+N[0]*h*s,p[1]+N[1]*h*s],[p[0]+N[0]*(h-l)*s,p[1]+N[1]*(h-l)*s+4]])}}
  M.lines(c,[...L,...R].filter((_,i)=>i%2),{color:'#c7463f',w:5*Math.sqrt(k),a:red,taper:.4});M.lines(c,[...L,...R].filter((_,i)=>!(i%2)),{color:'#e98a72',w:3.6*Math.sqrt(k),a:red*.8,taper:.5})}};
// spongy bone with real openings, in three separate sheets so the light and the camera move through it
const boneWorld=(g,{z=0,x0=-90,x1=1170,y0=530,y1=1500,seed=5,pdl=21,big=104,near0=62,glow=[873,1100],plate=['#f0d8a8','#b98a4e'],keep}={})=>{const k=g?g.k:1.2,out=g&&g.out,dist=(x,y)=>{if(!g)return 400;if(inside(out,x,y))return 0;const q=near(out[0],[x,y]);return Math.hypot(q[0]-x,q[1]-y)},sz=q=>(x,y)=>{const d=dist(x,y);return d<near0*Math.sqrt(k)?0:lerp(34,big,clamp((d-near0)/230))*q*(keep?keep(x,y):1)};
 const A=foam({x0,y0,x1,y1,seed,size:sz(1),strut:15,tries:7000}),Bf=foam({x0,y0,x1,y1,seed:seed+51,size:(x,y)=>sz(.78)(x,y)||(dist(x,y)<8?0:26),strut:9,tries:9000}),R=rectS(x0,y0,x1,y1)[0];
 const floor=S.paper([R],{color:'#5d2a1b',to:'#260f0b',z:z-150,s:1.1,shadow:0,rim:0,thick:0,rough:0,plies:0,res:.8,tex:.4,paint:c=>{const r=rng(seed);c.fillStyle=rgd(c,glow[0],glow[1],40,760,[[0,'rgba(170,72,44,.75)'],[1,'rgba(60,20,14,0)']]);c.fillRect(x0,y0,x1-x0,y1-y0);for(let i=0;i<620;i++){const x=lerp(x0,x1,r()),y=lerp(y0,y1,r()),q=5+r()*13;c.fillStyle=r()>.5?'rgba(232,160,84,.20)':'rgba(178,48,40,.22)';c.beginPath();c.ellipse(x,y,q,q*.82,r()*3,0,7);c.fill();c.strokeStyle='rgba(255,214,160,.10)';c.lineWidth=1.4;c.stroke()}for(let i=0;i<9;i++)M.vessels(c,{from:[lerp(x0,x1,r()),r()>.5?y0:y1],dir:r()*360,len:330,w:9,color:i%3?'#a3282a':'#3c5b9e',seed:seed+i,depth:4,a:.8})}});
 const back=S.paper([R,...Bf],{color:'#a87440',to:'#613a1f',z:z-72,s:1.045,lift:16,thick:5,plies:0,rough:.4,res:.9,tex:.4,rim:.8});
 const front=S.paper([R,...A],{color:plate[0],to:plate[1],z,lift:22,thick:7,plies:0,rough:.4,res:1.05,tex:.35,rim:1.2,paint:c=>{const r=rng(seed+2);
  c.fillStyle=rgd(c,glow[0],glow[1],60,640,[[0,'rgba(255,244,210,.55)'],[.5,'rgba(255,236,190,.12)'],[1,'rgba(70,34,12,.34)']]);c.fillRect(x0,y0,x1-x0,y1-y0);
  for(let i=0;i<900;i++){const x=lerp(x0,x1,r()),y=lerp(y0,y1,r());c.fillStyle=r()>.5?'rgba(106,66,26,.32)':'rgba(255,248,226,.4)';c.beginPath();c.ellipse(x,y,1.4+r()*2,1+r(),r()*3,0,7);c.fill()}
  if(!g)return;const P=pdl*k;M.cut(c,off(out,P+44*k**.5),{color:'#dcb679',to:'#bf8d4e',lift:10,rough:.8,rim:1.3});M.cut(c,off(out,P+28*k**.5),{color:'#f3dcb0',to:'#dfbd86',lift:8,rough:.7,rim:1.4});M.cut(c,off(out,P+13*k**.5),{color:'#fff6dd',to:'#f0d9ae',lift:7,rough:.6,rim:1.5});
  M.hole(c,off(out,P),{color:'#7a3a2b',to:'#3d1c15',depth:13,rough:.3});
  // ligament: oblique fibres from bone to cementum, vessels between them
  const o=dense(out[0],5),n=nrm(o),X=[],Y=[];o.forEach((v,i)=>{const t=v[1]>g.ty-60*k?0:-15*k*Math.abs(n[i][0]),e=[v[0]+n[i][0]*(P+1),v[1]+n[i][1]*(P+1)+t];(i%3?X:Y).push([[v[0]-n[i][0]*2,v[1]-n[i][1]*2],[(v[0]+e[0])/2+(r()-.5)*4,(v[1]+e[1])/2+(r()-.5)*4],e])});
  M.lines(c,X,{color:'#e8987f',w:2.6,a:.95});M.lines(c,Y,{color:'#ffd0b4',w:1.7,a:.9});
  for(let i=0;i<54;i++){const j=Math.floor(r()*o.length),v=o[j],d=P*(.35+r()*.4);M.cut(c,G.ellipse(v[0]+n[j][0]*d,v[1]+n[j][1]*d,3.8+r()*2.4),{color:r()>.4?'#c23c3a':'#4467b2',lift:2,rough:0,tex:0})}}});
 return{floor,back,front}};

// ---------- what the film shows: the same root, flat and cold ----------
const paintFilm=(c,{x0,y0,x1,y1,ax,ty,k,mark=-88,seed=3,file=true,longer=0,big=70})=>{const w=x1-x0,h=y1-y0,A=p=>[ax+p[0]*k,ty+p[1]*k],out=[outline.map(A)],r=rng(seed);
 c.fillStyle=lg(c,x0,y0,x1,y1,[[0,'#16264a'],[1,'#0a1228']]);c.fillRect(x0,y0,w,h);
 const dist=(x,y)=>{if(inside(out,x,y))return 0;const q=near(out[0],[x,y]);return Math.hypot(q[0]-x,q[1]-y)},sz=(x,y)=>{const d=dist(x,y);return d<34*k?0:lerp(24,big,clamp((d-34*k)/170))},A1=foam({x0:x0-20,y0:y0-20,x1:x1+20,y1:y1+20,seed,size:sz,strut:9,tries:4200}),A2=foam({x0:x0-20,y0:y0-20,x1:x1+20,y1:y1+20,seed:seed+9,size:(x,y)=>dist(x,y)<20*k?0:30,strut:5,tries:5200}),R=rectS(x0-30,y0-30,x1+30,y1+30);
 M.cut(c,[...R,...A2],{color:'#22345c',to:'#152347',lift:4,rough:0,rim:.4,sh:.5});M.cut(c,[...R,...A1],{color:'#4a6290',to:'#2a3d68',lift:6,rough:0,rim:.7,sh:.55});
 M.cut(c,off(out,27*k),{color:'#8ba4c9',to:'#5f79a3',lift:3,rough:.4,rim:1});M.hole(c,off(out,17*k),{color:'#081124',depth:5,rough:.3,lip:'rgba(210,228,250,.4)'});
 M.cut(c,out,{color:'#4f6a99',to:'#466192',lift:4,rough:.3,rim:1});[[12,'#5c78a8','#4f6b9c'],[34,'#6c88b6','#5b77a7'],[62,'#7d98c4','#6884b2']].forEach(([d,a,b])=>M.cut(c,off(out,-d*k,4),{color:a,to:b,lift:3,rough:.4,rim:.9}));
 // the canal is a grey shadow that fades before the tip: the film cannot say where it leaves
 const cl=[];for(let y=-1100;y<=-60;y+=20)cl.push([Math.sin(y/170)*3,y]);const cw=y=>10+22*Math.pow(clamp((-60-y)/900),.8),L=cl.map(p=>A([p[0]-cw(p[1]),p[1]])),Q=cl.map(p=>A([p[0]+cw(p[1]),p[1]])).reverse();c.save();T.trace(c,[[...L,...Q]]);c.clip();c.fillStyle=lg(c,0,ty-420*k,0,ty-40*k,[[0,'rgba(20,34,66,.95)'],[.62,'rgba(26,42,78,.85)'],[1,'rgba(60,82,124,0)']]);c.fillRect(x0,y0,w,h);c.restore();
 if(file)layFile(c,d=>[ax,ty+mark*k+d,Math.PI/2],0,h+300,q=>fileHW(q/k)*k,{kind:'film',sh:.55});
 c.fillStyle=lg(c,x0,y0,x1,y1,[[0,'rgba(190,220,255,.20)'],[.42,'rgba(190,220,255,0)'],[1,'rgba(2,5,16,.42)']]);c.fillRect(x0,y0,w,h);
 c.save();c.globalAlpha=.10;c.fillStyle='#dcebff';c.beginPath();c.moveTo(x0+w*.10,y0);c.lineTo(x0+w*.36,y0);c.lineTo(x0-w*.05,y1);c.lineTo(x0-w*.31,y1);c.fill();c.beginPath();c.moveTo(x0+w*.44,y0);c.lineTo(x0+w*.5,y0);c.lineTo(x0+w*.09,y1);c.lineTo(x0+w*.03,y1);c.fill();c.restore()};
// a film card: pale edge, dark picture sunk into it, raised dot in the corner
const filmCard=(o,geom,node)=>{const{x0,y0,x1,y1}=geom;return S.paper(G.rrect(x0-13,y0-13,x1-x0+26,y1-y0+26,34),{color:'#e9f1fb',to:'#a9bcd8',lift:34,thick:6,plies:0,rough:.4,res:1.1,tex:.3,...node,paint:c=>{M.hole(c,G.rrect(x0,y0,x1-x0,y1-y0,24),{color:'#0b1428',depth:9,rough:.2,sh:.7,paint:q=>paintFilm(q,geom)});c.fillStyle='rgba(10,18,40,.9)';c.beginPath();c.arc(x1-24,y0+26,8,0,7);c.fill();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(x1-26,y0+23.5,5,0,7);c.fill()}})};
// a ring of gold foil
const goldRing=(r,w,o={})=>{const n=lit.free(S,[-r-w-6,-r-w-6,r+w+8,r+w+10],c=>{lit.cut(c,G.add(G.ellipse(0,0,r+w,r+w,90),G.ellipse(0,0,r,r,80)),{color:'gold',lift:0,th:5,rough:.3});lit.cut(c,G.add(G.ellipse(0,0,r+w*.74,r+w*.74,90),G.ellipse(0,0,r+w*.3,r+w*.3,80)),{color:'#ffe9a6',to:'#d99a1f',lift:2,th:1,rough:.2});c.save();c.globalCompositeOperation='source-atop';M.foil(c,-r-w,-r-w,2*(r+w),2*(r+w),{angle:-40,a:.5});c.restore()},{lift:15,...o});return n};

// ===== 1. The film says short. The root says through. =====
{const t1=B.b2.t0+.1,g=rootGeo(1.2,716,1258),[fx,fy]=g.fo,TIP=112,ty=1258,tipY=g.F(TIP)[1],tipX=g.F(TIP)[0]; // 0.6 mm through
 const bw=boneWorld(g,{glow:[fx,fy]});
 const pool=S.glow({x:fx+20,y:fy+30,r:430,color:'#ffd27a',a:.34,z:0});pool.o.order=1;
 const root=S.paper(g.out,{color:'#c79a5c',z:0,lift:7,thick:4,rim:.8,res:1.15,plies:0,tex:.35,rough:.5,paint:c=>paintRoot(c,g)});root.o.order=.5;
 const hot=S.glow({x:tipX-20,y:tipY-10,r:150,color:'#ff5a3c',a:.32});hot.o.order=2.1;hot.to(at('b1','through')-.06,{a:.95,s:1.25},.18,'out').to(at('b1','through')+.2,{a:.42,s:1},.7,'sine');
 const adv=new T.Node(S,{}); // the file turns as it works
 const file=S.dyn((c,t)=>{layFile(c,g.F,TIP+6*Math.sin(clamp((t-.1)/.7)*Math.PI)*-1,1000,q=>fileHW(q/g.k)*g.k,{redFrom:3,spin:t*46})},{z:2});file.o.order=2.2;
 const ring=goldRing(54,14,{x:fx,y:fy,z:10});ring.o.order=16;const tf=at('b1','foramen')-.08;ring.to(tf,{s:1.42},.1,'out').to(tf+.1,{s:1},.5,'spring');S.sfx(tf,'pop',.6);
 const FG={x0:34,y0:640,x1:492,y1:1304,ax:258,ty,k:1.2,mark:(tipY-ty)/1.2};
 const film=S.group({z:46,px:258,py:tipY,rot:-3}),card=filmCard({},FG,{});film.add(card);film.o.order=46;
 // the gap the film shows
 const ga=S.dyn((c,t)=>{const p=T.E.back(clamp((t-at('b1','short')+.1)/.3)),q=clamp((t-at('b1','short')+.1)/.12);if(q<=0)return;const x=258+64,a=tipY,b=lerp(tipY,ty,p);c.globalAlpha*=q;for(const[dx,dy,k,w]of[[3,5,'rgba(4,8,24,.55)',9],[0,0,PAL.gold,8],[-1,-1.6,'rgba(255,246,206,.8)',2]]){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x-34+dx,a+dy);c.lineTo(x+22+dx,a+dy);c.moveTo(x-34+dx,b+dy);c.lineTo(x+22+dx,b+dy);c.moveTo(x-6+dx,a+dy);c.lineTo(x-6+dx,b+dy);c.stroke()}});film.add(ga);
 film.from(-.5,{rot:-9,x:-40},1.1,'spring');S.sfx(at('b1','short')-.1,'snip',.5);
 // the film swings away and the camera goes to the opening
 const tw=at('b1','already')-.18;film.to(tw,{x:-92,y:26,rot:-9.5},.75,'soft');S.sfx(tw,'slide',.7);
 S.cam.to(tw,{x:118,y:96,s:1.2},1.0,'io');
 S.headline('b1',{sub:'Where does the canal really end?'});
 S.P1={film,card,FG,g,all:[bw.floor,bw.back,bw.front,pool,root,hot,file,ring],t1};
 for(const n of S.P1.all)n.t1=t1+.45;film.t1=t1+.9;
}

// ===== 2. A lightbox with 100 films. 51 turn over and show the truth. =====
{const t0=B.b2.t0-.02,t1=B.b3.t0+.02,CW=90,CH=60,PX=103,PY=70,X0=540-4.5*PX,Y0=660,cell=i=>[X0+(i%10)*PX,Y0+Math.floor(i/10)*PY];
 // one small film: front = what it shows, back = what is there
 const mini=(v,back)=>{const r=Math.max(1,1.7*LO),cv=createCanvas(Math.ceil((CW+4)*r),Math.ceil((CH+4)*r)),c=cv.getContext('2d'),q=rng(v*7+3),lean=(q()-.5)*7,kk=.118+q()*.012,sd=q()>.32?1:-1,ty=CH-9-q()*3,ax=CW/2-(back?5*sd:0)+(q()-.5)*6;c.scale(r,r);c.translate(2,2);
  const A=p=>[ax+p[0]*kk*sd+(ty-(ty+p[1]*kk))*lean/60,ty+p[1]*kk],out=[outline.map(A)];
  M.cut(c,G.rrect(0,0,CW,CH,6),{color:back?'#f0b63c':'#1c2f58',to:back?'#c9831c':'#0d1836',lift:0,rough:0,rim:1.1,tex:.4,paint:x=>{
   const f=foam({x0:-5,y0:-5,x1:CW+5,y1:CH+5,seed:v+40,size:(X,Y)=>inside(out,X,Y)?0:Math.hypot(near(out[0],[X,Y])[0]-X,near(out[0],[X,Y])[1]-Y)<4?0:12,strut:2.4,tries:700});M.hole(x,f,{color:back?'#a9630f':'#0a1430',depth:1.5,rough:0,lip:back?'rgba(255,236,170,.6)':'rgba(140,172,222,.45)',tex:0});
   M.hole(x,off(out,2.6),{color:back?'#6a2f12':'#060d20',depth:2,rough:0,tex:0});M.cut(x,out,{color:back?'#fff0cf':'#5d7aab',to:back?'#e2b976':'#3f5a8c',lift:2,rough:0,rim:1,tex:.2});if(!back)M.cut(x,off(out,-4),{color:'#7f9bc8',to:'#5874a6',lift:1.2,rough:0,rim:.7,tex:.2});else M.cut(x,off(out,-3.6),{color:'#f7d99f',to:'#cf9a50',lift:1.2,rough:0,rim:.7,tex:.2});
   const go=(d0,d1,w,col,a=1)=>{x.save();x.globalAlpha=a;x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.beginPath();for(let i=0;i<=26;i++){const d=lerp(d0,d1,i/26),p=back?A(SIDE.at(d)):[ax+(ty-(ty+(FY+44)*kk+Math.min(0,d-92)*kk))*lean/60,ty+(FY+44)*kk+(d-92)*kk];i?x.lineTo(...p):x.moveTo(...p)}x.stroke();x.restore()};
   go(-700,back?0:92,8.2,back?'#6b2a1a':'#16264c',.95);go(-700,back?6:92,4.6,back?'#33415e':'#ffffff');go(-700,back?6:92,2,back?'#e9f1fb':'#ffffff');
   if(back){const p=A([FX,FY]);x.strokeStyle='#7c4a08';x.lineWidth=5;x.beginPath();x.arc(p[0],p[1],9.4,0,7);x.stroke();x.strokeStyle='#fff3c4';x.lineWidth=2.6;x.stroke();go(6,150,7.4,'#6d0d14');go(6,146,5,'#ff4238')}
   x.fillStyle=lg(x,0,0,CW,CH,[[0,'rgba(255,255,255,.28)'],[.45,'rgba(255,255,255,0)'],[1,'rgba(0,0,20,.26)']]);x.fillRect(0,0,CW,CH)}});return cv};
 const NV=9,FR=[...Array(NV)].map((_,v)=>mini(v,false)),BK=[...Array(NV)].map((_,v)=>mini(v,true)),rr=rng(12),pick=[...Array(100)].map((_,i)=>i?Math.floor(rr()*NV):0),jit=[...Array(100)].map(()=>[(rr()-.5)*2.2,(rr()-.5)*2,(rr()-.5)*1.4]);
 const shd=(()=>{const cv=createCanvas(140,110),c=cv.getContext('2d');c.filter='blur(7px)';c.fillStyle='rgba(2,5,18,.85)';c.fillRect(24,24,92,62);return cv})();
 const sLit=at('b2','lab')-.05,sHalf=at('b2','half')-.12,sEnd=at('b2','canals')+.12,when=[...Array(100)].map((_,i)=>i===0?at('b2','missed')-.02:sHalf+(i/50)*(sEnd-sHalf-.3)+(rr()-.5)*.08);
 const lamp=t=>{const u=t-sLit;return u<0?.42:u<.06?.9:u<.12?.5:Math.min(1,.8+u)};
 // the lamp behind, the card with 100 real windows, the films
 const box=S.dyn((c,t)=>{const l=lamp(t);c.fillStyle=mix('#5d6f92','#eaf2ff',l);c.fillRect(-120,470,1320,1000);const g=rgd(c,470,900,40,760,[[0,`rgba(255,244,206,${.95*l})`],[.5,`rgba(214,230,255,${.55*l})`],[1,'rgba(40,64,120,.75)']]);c.fillStyle=g;c.fillRect(-120,470,1320,1000)},{z:-46});
 const win=[...Array(100)].map((_,i)=>{const[x,y]=cell(i);return G.rrect(x-CW/2-3.5,y-CH/2-3.5,CW+7,CH+7,8)[0]});
 const mount=S.paper([rectS(-90,500,1170,1490)[0],...win],{color:'#26365c',to:'#0f1935',z:-6,lift:12,thick:4,rough:.25,plies:0,rim:1.3,res:1.05,tex:.55,paint:c=>{const r=rng(5);c.fillStyle=rgd(c,430,860,60,820,[[0,'rgba(120,150,210,.34)'],[1,'rgba(4,8,26,.42)']]);c.fillRect(-90,500,1260,990);
  for(let i=0;i<100;i++){const[x,y]=cell(i);c.strokeStyle='rgba(180,204,244,.22)';c.lineWidth=1.6;c.beginPath();c.roundRect(x-CW/2-8,y-CH/2-7.5,CW+16,CH+15,11);c.stroke()}
  for(let j=0;j<=10;j++){const y=Y0+(j-.5)*PY;M.lines(c,[[[-90,y],[1170,y]]],{color:'#050a1c',w:1.6,a:.5,emboss:.16})}for(let i=0;i<=10;i++){const x=X0+(i-.5)*PX;M.lines(c,[[[x,500],[x,1490]]],{color:'#050a1c',w:1.6,a:.5,emboss:.16})}}});
 const films=S.dyn((c,t)=>{const l=lamp(t),sw=clamp((t-at('b2','films')+.1)/.75);for(let i=0;i<100;i++){const[x,y]=cell(i),j=jit[i];if(i===0&&t<t0+.86)continue;const p=i<51?T.E.io(clamp((t-when[i])/.42)):0,up=Math.sin(p*Math.PI),a=p*Math.PI,sx=Math.cos(a),im=sx>=0?FR[pick[i]]:BK[pick[i]];c.save();c.translate(x+j[0],y+j[1]-up*13);c.rotate(j[2]*Math.PI/180);const z=1+up*.28;if(up>.02){c.globalAlpha=.8*up;c.drawImage(shd,-70*Math.abs(sx)+10,-55+22*up,140*Math.abs(sx),110);c.globalAlpha=1}c.scale(Math.max(.03,Math.abs(sx))*z,z);c.drawImage(im,-CW/2-2,-CH/2-2,CW+4,CH+4);if(up>.02){c.fillStyle=`rgba(5,10,30,${.42*up})`;c.fillRect(-CW/2,-CH/2,CW,CH)}
   if(sw>0&&sw<1&&p===0){const u=(x+y*.5)/1700,k=Math.exp(-(((u-sw*1.25+.05)/.09)**2));if(k>.02){c.globalCompositeOperation='screen';c.fillStyle=`rgba(190,220,255,${.5*k})`;c.fillRect(-CW/2,-CH/2,CW,CH);c.globalCompositeOperation='source-over'}}
   if(l<1){c.fillStyle=`rgba(4,8,24,${.5*(1-l)})`;c.fillRect(-CW/2-1,-CH/2-1,CW+2,CH+2)}c.restore()}
  c.save();c.globalCompositeOperation='screen';c.fillStyle=rgd(c,430,850,30,640,[[0,`rgba(196,216,255,${.34*l})`],[.5,`rgba(120,160,230,${.16*l})`],[1,'rgba(40,70,140,0)']]);c.fillRect(-20,560,1120,860);c.restore()},{z:-6});
 S.sfx(sLit,'tick',.6);S.sfx(at('b2','films')-.05,'slide',.4);S.sfx(when[0],'flip',.6);for(let i=0;i<5;i++)S.sfx(sHalf+i*(sEnd-sHalf)/5,'flip',.5);
 // the count, cut thick in gold foil, over the films that told the truth
 const num=S.counter({x:566,y:1108,size:340,weight:800,suffix:'%',from:0,color:'#f6c64f',to:'#cf8f1f',edge:'#6d420d',thick:13,lift:34,z:52,ls:-.045,res:1,tex:.3,paint:(x,r)=>M.foil(x,0,0,1000*r,560*r,{angle:-32,a:.42})});
 num.from(sHalf-.02,{y:'+=420',rot:5},.6,'soft').to(sHalf,{v:51},sEnd-sHalf-.05,'sine').to(sEnd,{s:1.05},.1,'out').to(sEnd+.1,{s:1},.4,'spring');S.sfx(sEnd,'thud',.7);
 const lab=S.tag('of premolar canals',{x:566,y:1272,size:44,color:'cream',z:54});lab.from(at('b2','premolar')-.05,{y:'+=120',a:0},.45,'back');
 S.cam.to(t0-.05,{x:0,y:0,s:1},.45,'io').to(at('b2','films'),{s:1.035,y:6},2.6,'sine');
 for(const n of[box,mount,films])n.t0=t0+.12;
 // the whole lightbox is hauled up out of the way
 const tl=B.b3.t0-.34;band([box,mount,films,num,lab],30);for(const n of[box,mount,films,num,lab]){n.to(tl,{y:'-=1080'},.6,'in');n.t1=tl+.62}S.sfx(tl,'whoosh',.7);
 // the film of picture 1 grows until it fills the stage, then falls into the first window
 const F=S.P1.film,[cx,cy]=cell(0);F.to(t0-.36,{x:540-258,y:960-S.P1.FG.ty+110,rot:0,s:2.5},.42,'io').to(t0+.2,{x:cx-258,y:cy-(S.P1.FG.mark*1.2+S.P1.FG.ty)+14,s:.1,rot:0},.68,'io');F.t1=t0+.87;S.sfx(t0-.3,'whoosh',.6);S.sfx(t0+.82,'tap',.6);
 for(const n of S.P1.all)n.t1=t0+.12;
}

// ===== 3. The root tip from outside: a headland with a crater. The film lies over it and the crater is gone. =====
{const t0=B.b3.t0-.36,t1=B.b4.t0,k=2.15,cx=452,ty=1276,OFF=30,A=p=>[cx+p[0]*k,ty+p[1]*k],out=[dense(outline.map(A),7,false)],[fx,fy]=A([OFF,FY]),O=out[0],N=nrm(O);
 // ligament: ropes of collagen running from the root to the bone, dark ones behind
 const ropes3=ropes,strands=(seed,n,L,W,cols,o)=>S.paper(rectS(-110,520,1190,1500),{color:'#fff',thick:0,rim:0,rough:0,plies:0,tex:0,lit:0,shadow:0,print:true,res:.95,...o,paint:c=>{c.globalCompositeOperation='source-over';c.clearRect(-200,400,1500,1200);const r=rng(seed),Q=[];for(let i=0;i<n;i++){const j=Math.floor(r()*O.length),v=O[j],m=N[j],y=v[1];if(y<470)continue;const tilt=y>ty-150?(r()-.5)*.5:-.42+(r()-.5)*.4,a=Math.atan2(m[1],m[0])+(m[0]>0?tilt:-tilt),l=L*(.6+r()*.7),b=(r()-.5)*.7,p=[];let x=v[0]-m[0]*26,Y=v[1]-m[1]*26,d=a;for(let s=0;s<=14;s++){p.push([x,Y]);d+=b/14+Math.sin(s*.9+i)*.035;x+=Math.cos(d)*l/14;Y+=Math.sin(d)*l/14}Q.push([p,W*(.55+r()*.9),cols[Math.floor(r()*cols.length)],r()])}Q.sort((a,b)=>a[3]-b[3]);
  ropes3(c,Q);
  for(let i=0;i<34;i++){const x=lerp(-100,1180,r()),y=lerp(560,1440,r());if(inside(out,x,y))continue;const q=5+r()*7;bead(c,G.ellipse(x,y,q*1.5,q*.8),r()>.4?'#f6c8b4':'#8a6ad0','#b24a4c',4)}}});
 const deep=S.paper(rectS(-110,480,1190,1500),{color:'#6e2322',to:'#2b0c12',z:-190,s:1.12,shadow:0,thick:0,rim:0,rough:0,plies:0,res:.6,tex:.5,paint:c=>{c.fillStyle=rgd(c,700,960,60,720,[[0,'rgba(236,122,84,.55)'],[1,'rgba(40,8,14,.5)']]);c.fillRect(-110,480,1300,1020);for(let i=0;i<7;i++)M.vessels(c,{from:[i*190-60,i%2?500:1480],dir:i%2?80+i*8:-80-i*6,len:420,w:15,color:i%3===1?'#35538f':'#a5262a',seed:i+4,depth:4,a:.8})}});
 const r1=strands(3,190,620,20,['#a9463f','#8f3337','#7d2a33','#b5574a'],{z:-110,s:1.05}),r2=strands(8,150,560,18,['#f2b196','#e79a80','#d97f69','#f6c6a8','#cf6d5c'],{z:-34});
 // the root surface: cementum in stacked contours, with pits and knobs, and the crater
 const root=S.paper(out,{color:'#a87440',to:'#744a25',z:0,lift:34,thick:9,rim:1.2,rough:1,res:1.1,plies:0,tex:.4,paint:c=>{const r=rng(21);
   M.plies(c,out,{n:9,step:29,color:'#b87a3a',to:'#ffe8b8',lift:10,rough:2.2,first:.75});
   // incremental lines and knobbly cementum near the tip
   const La=[],Lb=[];for(let d=14;d<300;d+=9.7){const q=soft(G.offset(out,-d)[0].filter((v,i)=>i%2===0),6);const nz=noise1(d|0);const w=q.map((v,i)=>[v[0]+nz(i/9)*2.6,v[1]+nz(i/7+40)*2.6]);if(d%2>1)La.push(w);else Lb.push(w)}c.save();T.trace(c,out);c.clip();M.lines(c,La,{color:'#7c4d20',w:1.5,a:.26});M.lines(c,Lb,{color:'#fff8e2',w:1.4,a:.3});
   for(let i=0;i<330;i++){const j=Math.floor(r()*O.length),v=O[j],d=10+Math.pow(r(),1.6)*250,x=v[0]-N[j][0]*d,y=v[1]-N[j][1]*d;if(y<ty-620||!inside(out,x,y)||Math.hypot(x-fx,y-fy)<150)continue;const q=4+r()*13*(1-d/420);bead(c,G.blob(x,y,q*1.25,q*.86,{seed:i+1,amp:.16}),'#ecd2a0','#a87a44',4)}
   for(let i=0;i<70;i++){const j=Math.floor(r()*O.length),v=O[j],d=20+r()*230,x=v[0]-N[j][0]*d,y=v[1]-N[j][1]*d;if(!inside(out,x,y)||Math.hypot(x-fx,y-fy)<140)continue;pit(c,G.blob(x,y,3+r()*6,2.6+r()*4.4,{seed:i+300,amp:.2}),'#4a2814')}c.restore();
   // two pinhole side openings: real roots have them
   for(const[x,y,q]of[[cx-190,ty-430,11],[cx+34,ty-92,8]]){M.cut(c,G.blob(x,y,q*2.1,q*1.8,{seed:x|0,amp:.12}),{color:'#f6e2b8',to:'#c39556',lift:4,rough:.3});M.hole(c,G.ellipse(x,y,q,q*.86),{color:'#5a2417',to:'#2a0f0b',depth:5,rough:.3})}
   c.fillStyle=rgd(c,fx-150,fy-120,60,620,[[0,'rgba(255,240,204,.4)'],[.5,'rgba(255,232,190,.05)'],[1,'rgba(66,24,6,.42)']]);c.fillRect(-60,440,1200,900);
   // the crater: a raised lip, then sheets stepping down into the dark
   [[1.62,'#f9e6be','#cf9f5e',10],[1.4,'#fff3d4','#dfb574',8]].forEach(([q,a,b,l],i)=>M.cut(c,G.blob(fx,fy,72*q,66*q,{seed:31+i,amp:.07}),{color:a,to:b,lift:l,rough:1,rim:1.4}));
   [[1.17,'#dca45a','#a86a2c',15],[.98,'#b06a2c','#74401a',14],[.8,'#7d3417','#4a170c',14],[.62,'#3d0f0c','#150505',16]].forEach(([q,a,b,d],i)=>M.hole(c,G.blob(fx+i*2.4,fy+i*3,72*q,66*q,{seed:33+i,amp:.07}),{color:a,to:b,depth:d,rough:.8,lip:'rgba(255,236,196,.62)'}));
}});
 // artery, vein and nerve pour out of the crater
 const bund=[['#3f63ad','#b9d0fb',27,[[fx+6,fy-2],[fx+44,fy+34],[fx+120,fy+66],[fx+226,fy+128],[fx+318,fy+232],[fx+382,fy+356],[fx+470,fy+470]]],['#d9382f','#ffd2bd',24,[[fx-6,fy+8],[fx+26,fy+56],[fx+104,fy+98],[fx+196,fy+176],[fx+262,fy+280],[fx+344,fy+380],[fx+420,fy+500]]],['#f0bf4c','#fff6cf',15,[[fx-10,fy-6],[fx+22,fy+20],[fx+96,fy+80],[fx+214,fy+146],[fx+292,fy+262],[fx+356,fy+352],[fx+450,fy+486]]]].map(([col,hi,w,p],i)=>S.paper(G.strip(p,u=>w*(.82+.4*u)),{color:col,to:mix(col,'ink',.3),z:14+i*5,lift:13,thick:3,rim:1.2,plies:0,rough:.5,along:p,alongW:120,res:1.1,paint:c=>{const q=smooth(p);M.lines(c,[q.map(([x,y])=>[x-w*.2,y-w*.16])],{color:hi,w:w*.2,a:.85,taper:.2});M.lines(c,[q.map(([x,y])=>[x+w*.24,y+w*.2])],{color:'#1a0610',w:w*.26,a:.3,taper:.1});if(i<2)for(let j=6;j<q.length-6;j+=9)M.lines(c,[[[q[j][0]-w*.5,q[j][1]+w*.3],[q[j][0],q[j][1]+w*.12],[q[j][0]+w*.5,q[j][1]-w*.3]]],{color:'#2a0a14',w:1.3,a:.28})}}));
 const te=at('b3','exits')-.12;bund.forEach((n,i)=>n.set(-1,{reveal:.16}).to(te+i*.07,{reveal:1},.8,'out'));S.sfx(te,'slide',.5);
 // the ring slides from where you expect the canal to end to where it ends
 const ring=goldRing(104,20,{x:cx+14,y:ty-40,z:30}),tb=at('b3','beside')-.2;ring.from(at('b3','canal')-.05,{s:.2,a:0},.45,'back').to(tb,{x:fx+4,y:fy+4},.62,'io').to(tb+.62,{s:1.1},.1,'out').to(tb+.72,{s:1},.4,'spring');S.sfx(tb,'whoosh',.4);S.sfx(tb+.6,'pop',.5);
 // names, with leaders
 const lead=(x0,y0,x1,y1,t)=>S.dyn((c,u)=>{const p=T.E.out(clamp((u-t)/.32));if(p<=0)return;for(const[d,k2,w]of[[3,'rgba(10,4,8,.5)',7],[0,'#ffdf87',4.4]]){c.strokeStyle=k2;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x0,y0+d);c.lineTo(lerp(x0,x1,p),lerp(y0,y1,p)+d);c.stroke()}c.fillStyle='#ffdf87';c.beginPath();c.arc(x0,y0,6.5,0,7);c.fill()},{z:31});
 const tl=tb+.55,L1=lead(fx+118,fy-34,816,768,tl),T1=S.tag('foramen',{x:876,y:744,size:46,z:33}).from(tl+.1,{s:.5,a:0},.35,'back'),tt=at('b3','tip')-.1,L2=lead(cx+16,ty-8,300,1240,tt),T2=S.tag('root tip',{x:190,y:1232,size:42,color:'cream',z:33}).from(tt+.08,{s:.5,a:0},.35,'back');S.sfx(tt,'tap',.4);
 // near edge of the socket: dark bone, close to the eye, real openings
 const rimP=(p,box,seed,o)=>{const s=smooth(p,true),f=foam({x0:box[0],y0:box[1],x1:box[2],y1:box[3],seed,size:(x,y)=>inside([s],x,y)&&Math.hypot(near(s,[x,y])[0]-x,near(s,[x,y])[1]-y)>16?86:0,strut:20,tries:900}).filter(q=>q.every(v=>inside([s],v[0],v[1])));return S.paper([s,...f],{color:'#3a1c18',to:'#170a0c',lift:30,thick:9,rim:1.3,plies:0,rough:1.2,res:.8,order:45,...o})};
 const rimR=rimP([[1240,540],[1020,560],[1000,690],[1046,800],[1008,930],[1052,1060],[1010,1190],[1062,1330],[1030,1470],[1260,1500]],[960,520,1260,1500],3,{z:84}),rimL=rimP([[-180,880],[-20,900],[22,1010],[-12,1120],[52,1230],[30,1330],[96,1420],[60,1520],[-200,1540]],[-200,880,140,1540],5,{z:92});
 // the flat film, in exact register with the root
 const FG={x0:-150,y0:470,x1:930,y1:1470,ax:cx,ty,k,mark:FY,big:120,seed:7};
 const film=S.paper(rectS(FG.x0-13,FG.y0-13,FG.x1+16,FG.y1+13),{color:'#e9f1fb',to:'#a9bcd8',lift:46,thick:7,plies:0,rough:.4,res:1,tex:.3,z:42,px:-150,py:960,paint:c=>M.hole(c,rectS(FG.x0,FG.y0,FG.x1,FG.y1),{color:'#0b1428',depth:9,rough:.2,paint:q=>{paintFilm(q,{...FG,file:false});const F=line0([[cx-6,ty-1400],[cx-6,ty-1000],[cx-4,ty-760],[cx+6,ty-560],[fx,fy],[fx+20,fy+60]],[fx,fy]);layFile(q,d=>{const p=F.at(d);return[p[0],p[1],F.ang(d)]},0,900,s=>fileHW(s/k)*k,{kind:'film',sh:.7})}})});
 const tf=at('b3','flat')-.22;film.from(tf,{x:-1120},.78,'soft');S.sfx(tf,'slide',.8);T1.exit(tf+.2,{s:.7,a:0},.2);L1.exit(tf+.2,{a:0},.2);T2.exit(tf+.05,{s:.7,a:0},.2);L2.exit(tf+.05,{a:0},.2);
 // where the opening was
 const ghost=S.dyn((c,t)=>{const p=clamp((t-at('b3','hide')+.1)/.3);if(p<=0)return;const r=100+10*Math.sin((t-t0)*5);c.globalAlpha*=p*.95;for(const[d,k2,w]of[[4,'rgba(2,6,20,.6)',11],[0,'#ffd76c',8]]){c.strokeStyle=k2;c.lineWidth=w;c.lineCap='round';c.setLineDash([26,22]);c.lineDashOffset=-t*26;c.beginPath();c.arc(fx,fy+d,r,0,7);c.stroke()}c.setLineDash([])},{z:44});S.sfx(at('b3','hide')-.08,'pop',.4);
 S.cam.to(t0+.1,{x:10,y:8,s:1},1.3,'io').to(at('b3','root')-.2,{x:0,y:14,s:1.06},1.4,'sine').to(tf,{x:0,y:0,s:1},.8,'io');
 S.P3={film,all:[deep,r1,r2,root,...bund,ring,L1,L2,T1,T2,rimR,rimL,film,ghost]};
 for(const n of S.P3.all){if(n.t0<t0)n.t0=t0+.02;n.t1=t1+.5}
 rimR.from(B.b3.t0+.2,{x:'+=230'},.6,'soft');rimL.from(B.b3.t0+.28,{x:'-=230'},.6,'soft');
 band(S.P3.all.filter(n=>n!==rimR&&n!==rimL),20);film.o.order=21.5;ghost.o.order=21.6;
 S.headline('b3',{text:'The side\nexit'});
}

// ===== 4. The textbook plate: one neat pinch, half a millimetre short of the foramen. =====
{const t0=B.b4.t0-.32,t1=B.b5.t0-.1,GX=372,PX=706,k=1.36,ty=1246,A=p=>[PX+p[0]*k,ty+p[1]*k],INK='#3a2723';
 const STR=line0([[0,-1300],[0,-700],[0,-300],[0,0],[0,220]],[0,0]),HW=(d,p)=>(21+26*Math.pow(clamp(-d/900),.62)+7*Math.pow(clamp(1+d/60),1.5))*(1-.58*p*bell(d,-75,30)),can=(p,e=0)=>[ribbon(STR,-900,9,d=>HW(d,p)+e/k,4).map(A)],wy=ty-75*k;
 // the desk
 const desk=S.paper(rectS(-120,480,1200,1520),{color:'#4a2a1c',to:'#24120d',z:-90,s:1.08,shadow:0,thick:0,rim:0,rough:0,plies:0,res:.7,tex:.7,paint:c=>{const r=rng(3),L=[],H=[];for(let i=0;i<150;i++){const y=lerp(480,1520,r()),x=lerp(-120,900,r()),n=noise1(i+3);const p=[...Array(26)].map((_,j)=>[x+j*22,y+n(j/6)*13]);(i%3?L:H).push(p)}M.lines(c,L,{color:'#160806',w:2.4,a:.5,taper:.4});M.lines(c,H,{color:'#a5673c',w:1.7,a:.3,taper:.4});for(const y of[700,1392])M.lines(c,[[[-120,y],[1200,y+6]]],{color:'#0c0404',w:5,a:.8,emboss:.3});c.fillStyle=rgd(c,520,980,120,800,[[0,'rgba(255,190,110,.24)'],[1,'rgba(8,2,2,.5)']]);c.fillRect(-120,480,1320,1040)}});
 const bk=S.group({x:0,y:0,z:0,rot:-1.6,px:GX,py:960});
 // leather boards, the block of leaves, two open pages
 const boards=S.paper(G.rrect(-190,470,1262,876,16),{color:'#5e1f22',to:'#2f0d13',lift:26,thick:9,plies:0,rough:.7,res:.7,paint:c=>M.lines(c,[[[-190,1330],[1062,1330]],[[1056,480],[1056,1340]]],{color:'#e0b04a',w:3,a:.8})});
 const leaves=S.paper(rectS(-170,470,1050,1328),{color:'#e9d7b0',to:'#b99a68',lift:5,thick:2,plies:0,rough:.4,res:.8,paint:c=>{const r=rng(9),L=[],H=[];for(let i=0;i<7;i++){L.push([[-170,1306+i*3.2],[1050,1306+i*3.2+(r()-.5)*2]]);H.push([[1030+i*3,480],[1030+i*3+(r()-.5)*2,1328]])}M.lines(c,[...L,...H],{color:'#6b4a26',w:1.2,a:.55})}});
 const gutter=(c,x0,x1)=>{c.fillStyle=lg(c,GX-150,0,GX+170,0,[[0,'rgba(70,36,14,0)'],[.36,'rgba(70,36,14,.2)'],[.468,'rgba(40,16,8,.62)'],[.5,'rgba(40,16,8,.62)'],[.6,'rgba(70,36,14,.24)'],[1,'rgba(70,36,14,0)']]);c.fillRect(x0,400,x1-x0,1000)};
 // lines of old print: words of inked letters, never meant to be read
 const print=(c,x0,x1,ys,seed,h=8.5)=>{const r=rng(seed);c.save();c.strokeStyle=INK;c.lineCap='round';for(const y of ys){let x=x0;while(x<x1-20){const w=2+Math.floor(r()*7);for(let i=0;i<w&&x<x1-6;i++){const f=r(),u=h*(.72+.2*r());c.globalAlpha=.55+r()*.25;c.lineWidth=1.9;c.beginPath();if(f<.3){c.ellipse(x+u*.36,y-h*.5,u*.34,h*.46,0,.6,6.1)}else if(f<.55){c.moveTo(x,y);c.lineTo(x,y-h*(f<.42?1.75:.95));c.moveTo(x,y-h*.5);c.quadraticCurveTo(x+u*.5,y-h*1.15,x+u*.66,y-h*.1)}else if(f<.8){c.moveTo(x,y-h*.95);c.lineTo(x,y-h*.2);c.quadraticCurveTo(x+u*.4,y+h*.2,x+u*.7,y-h*.95);c.lineTo(x+u*.7,y)}else{c.moveTo(x+u*.2,y-h*(f<.9?1.6:.95));c.lineTo(x+u*.2,y+(f>.95?h*.5:0))}c.stroke();x+=u*(f>=.8?.62:.98)}x+=h*.95}}c.restore()};
 const left=S.paper(rectS(-170,470,GX,1306),{color:'#fbf0d6',to:'#ead6ac',lift:3,thick:1,plies:0,rough:.5,res:1.1,rim:.6,paint:c=>{gutter(c,-170,GX);print(c,-150,GX-46,[632,660,688,716],3);print(c,-150,GX-46,[1164,1192,1220,1248],8);M.lines(c,[[[24,1128],[GX-60,1128]],[[24,748],[GX-60,748]]],{color:INK,w:2,a:.55})}});
 // the plate: a root tip cut in copper, every shade made of lines
 const right=S.paper(rectS(GX,470,1032,1306),{color:'#fdf3da',to:'#eedbb2',lift:4,thick:2,plies:0,rough:.5,res:1.25,rim:.8,paint:c=>{const r=rng(4),fx0=430,fx1=990,fy0=470,fy1=1280,out=[dense(outline.map(A),4)],o=out[0],n=nrm(o);
   M.hole(c,rectS(fx0-16,fy0,fx1+16,fy1+12),{color:'#f4e4bf',to:'#ecd8ab',depth:4,rough:.2,lip:'rgba(255,255,246,.9)'});c.save();T.trace(c,rectS(fx0,fy0,fx1,fy1));c.clip();
   const dist=(x,y)=>{if(inside(out,x,y))return 0;const q=near(o,[x,y]);return Math.hypot(q[0]-x,q[1]-y)},cells=foam({x0:fx0-30,y0:fy0-30,x1:fx1+30,y1:fy1+40,seed:12,size:(x,y)=>{const d=dist(x,y);return d<36?0:lerp(30,64,clamp((d-36)/110))},strut:12,tries:3000});
   for(const q of cells){c.fillStyle='rgba(86,48,28,.30)';T.trace(c,[q]);c.fill();const b=G.bbox([q]);c.save();c.clip();const L=[],H=[];for(let s=-b.h;s<b.w+b.h;s+=4.4)L.push([[b.x+s,b.y-2],[b.x+s-b.h,b.y+b.h+2]]);for(let s=-b.h;s<b.w*.8;s+=5.2)H.push([[b.x+s,b.y+b.h+2],[b.x+s+b.h,b.y-2]]);M.lines(c,L,{color:INK,w:1.5,a:.8});M.lines(c,H,{color:INK,w:1.1,a:.55});c.restore()}
   M.lines(c,cells.map(q=>[...q,q[0]]),{color:INK,w:1.9,a:.9});M.lines(c,cells.map(q=>G.offset([q],4)[0]),{color:INK,w:.9,a:.45});
   for(const[d,w,a]of[[31,1.3,.7],[27,2.2,.85],[23,1.1,.7]])M.lines(c,[off(out,d,3)[0]],{color:INK,w,a});
   const P=[];o.forEach((v,i)=>{if(i%2)return;const u=6+r()*13;P.push([[v[0]+n[i][0]*2,v[1]+n[i][1]*2],[v[0]+n[i][0]*u,v[1]+n[i][1]*u-3]])});M.lines(c,P,{color:INK,w:1.3,a:.75});
   c.fillStyle='#fff8e4';T.trace(c,out);c.fill();c.clip();M.lines(c,[[...o,o[0]]],{color:INK,w:6,a:.95});
   for(let i=1;i<6;i++)M.lines(c,[off(out,-i*5.4,3)[0]],{color:INK,w:1.7-i*.18,a:.8});
   // tubules: thin swelling strokes, denser on the shaded side
   const den=dense(off(out,-30,3)[0],3.4),cn=dense(can(1,10)[0],3),Q=den.map(v=>near(cn,v)),t1L=[],t2L=[],t3L=[];den.forEach((v,i)=>{const q=Q[i],dx=v[0]-q[0],dy=v[1]-q[1],d=Math.hypot(dx,dy);if(d<16)return;const f=(a,b)=>[...Array(8)].map((_,j)=>{const u=lerp(a,b,j/7),s=Math.sin(u*TAU)*d*.04;return[q[0]+dx*u-dy/d*s,q[1]+dy*u+dx/d*s]}),R=v[0]>PX;if(R)(i%2?t2L:t1L).push(f(.04,i%2?1:.86));else if(i%2)t1L.push(f(.5+r()*.12,1));else t3L.push(f(.02,.2+r()*.14))});
   M.lines(c,t1L,{color:INK,w:1.5,a:.82,taper:.3});M.lines(c,t2L,{color:INK,w:2,a:.78,taper:.4});M.lines(c,t3L,{color:INK,w:1.3,a:.75,taper:.3});
   M.lines(c,[can(1,9)[0]],{color:INK,w:1.4,a:.6});
   c.restore();M.lines(c,[[[fx0,fy0],[fx0,fy1],[fx1,fy1],[fx1,fy0]]],{color:INK,w:3.4,a:.9});M.lines(c,[[[fx0-7,fy0],[fx0-7,fy1+7],[fx1+7,fy1+7],[fx1+7,fy0]]],{color:INK,w:1.3,a:.8});
   // the engraved scale at the side of the plate
   gutter(c,GX,1032)}});
 for(const n of[boards,leaves,left,right])bk.add(n);
 // the canal is cut right through the page: red lacquer underneath
 const tp=at('b4','pinch')-.1,holes=steps([PX-90,560,PX+90,ty+40],16,(q,u)=>{M.cut(q,can(u,5),{color:'#fffaf0',to:'#f3dcae',lift:0,rough:.2,rim:1});M.hole(q,can(u),{color:'#d8362f',to:'#a51d22',depth:9,rough:0,tex:.2})});
 const canal=S.dyn((c,t)=>holes(c,ramp(t,tp,.5,'back')*.98));bk.add(canal);
 // the real file: at the foramen, then the habit, a little back
 const ts=at('b4','subtract')-.08,back=t=>lerp(0,-88,ramp(t,ts,.6,'io'));
 const file=S.dyn((c,t)=>layFile(c,d=>{const q=STR.at(d/k);return[...A(q),STR.ang(d/k)]},back(t)*k,900,q=>fileHW(q/k/1.05)*k*1.05,{spin:-back(t)*1.6}));bk.add(file);S.sfx(ts,'tick',.6);
 // fingers of gold press the canal into its waist
 const arrow=dir=>{const n=lit.free(S,[-140,-60,140,60],c=>{const s=[[[-0*dir,0],[-46*dir,-40],[-46*dir,-15],[-122*dir,-15],[-122*dir,15],[-46*dir,15],[-46*dir,40]]];lit.cut(c,s,{color:'#f6c850',to:'#d28f22',lift:0,th:5,rough:.5});c.save();c.globalCompositeOperation='source-atop';M.foil(c,-140,-60,280,120,{angle:-30,a:.45});c.restore()},{x:PX-dir*150,y:wy,lift:12});bk.add(n);n.from(tp-.32,{x:'-='+dir*120,a:0},.3,'out').to(tp-.02,{x:PX-dir*34},.42,'back').to(tp+.42,{x:'-='+dir*60,a:0},.3,'in');return n};
 const a1=arrow(1),a2=arrow(-1);S.sfx(tp+.1,'snip',.6);
 // half a millimetre, waist to foramen
 const tb=at('b4','constriction')-.12,br=S.dyn((c,t)=>{const p=ramp(t,tb,.34,'back');if(p<=.01)return;goldLine(c,ibar(PX+92,wy,lerp(wy,ty,p),24),8)});bk.add(br);S.sfx(tb,'tap',.5);
 const lead=S.dyn((c,t)=>{const p=ramp(t,tb,.3,'out');if(p<=.01)return;c.save();c.globalAlpha*=p;c.strokeStyle='#8a4a12';c.lineWidth=2.6;c.setLineDash([9,7]);c.beginPath();c.moveTo(PX+26,wy);c.lineTo(PX+66,wy);c.moveTo(PX+34,ty);c.lineTo(PX+66,ty);c.stroke();c.restore()});bk.add(lead);
 // the figure, cut from gold leaf, standing on the left page
 const tn=at('b4','little')-.1,num=S.text('0.5',{x:190,y:848,size:212,weight:800,color:'#f4c14c',to:'#c98a1e',thick:11,lift:18,ls:-.04,paint:(x,r)=>{}}),mm=S.text('mm',{x:190,y:972,size:112,weight:800,color:'#f4c14c',to:'#c98a1e',thick:8,lift:14,ls:-.03});
 for(const[n,d]of[[num,0],[mm,.1]]){bk.add(n);n.from(tn+d,{sy:.02,a:0},.5,'back')}S.sfx(tn,'pop',.6);
 const l1=S.dyn((c,t)=>{const p=ramp(t,tn+.3,.35,'out');if(p<=0)return;c.save();c.globalAlpha*=p;lit.txt(c,'to the foramen,',192,1058,41,{color:INK,w:700});lit.txt(c,'ages 18 to 25',192,1106,41,{color:INK,w:700});c.restore()});bk.add(l1);
 // silk marker and a pen across the near corner
 const silk=S.paper(G.strip([[GX+2,560],[GX-5,900],[GX+9,1240],[GX-22,1380],[GX-2,1470]],19),{color:'#b3262c',to:'#6c1018',lift:9,thick:1,plies:0,rough:.3,along:[[GX+2,560],[GX-22,1380]],alongW:22,paint:c=>M.lines(c,[-6,-2,3,7].map(d=>[[GX+2+d,560],[GX-5+d,900],[GX+9+d,1240],[GX-22+d,1380],[GX-2+d,1470]]),{color:'#ffb4a0',w:1.2,a:.3})});bk.add(silk);
 const pen=lit.free(S,[-60,-460,70,470],c=>{lit.cut(c,G.strip([[0,-440],[0,150]],54),{color:'#1c2f5e',to:'#0a1430',lift:0,th:8,cyl:'x',rough:.2});lit.cut(c,G.strip([[0,-120],[0,-84]],60),{color:'gold',lift:2,th:3,cyl:'x',rough:.2});lit.cut(c,G.strip([[0,120],[0,160]],58),{color:'gold',lift:2,th:3,cyl:'x',rough:.2});lit.cut(c,G.strip([[0,156],[0,300]],u=>50-12*u),{color:'#22376b',to:'#0c1735',lift:2,th:4,cyl:'x',rough:.2});lit.cut(c,[[[-17,296],[17,296],[13,360],[0,430],[-13,360]]],{color:'gold',lift:2,th:3,rough:.2});lit.line(c,[[0,350],[0,424]],{color:'#5c3a0a',w:2.4,a:.9});lit.dot(c,0,348,4.6,'#3c2408',1);c.save();c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-17,-440,6,560);c.restore()},{x:1066,y:852,rot:11,lift:44,z:72});pen.o.order=44;
 pen.from(t0+.25,{x:'+=260',y:'-=120',rot:26},.9,'soft').sway&&0;
 bk.t0=t0;desk.t0=t0;pen.t0=Math.max(pen.t0,t0);for(const n of[bk,desk,pen])n.t1=t1+.5;
 S.P4={bk,desk,pen,t0,t1};band([desk,bk,pen],10);
 // the film turns over like a page and the book lies underneath
 const F=S.P3.film;F.to(t0-.28,{s:1.27},.3,'io').to(t0+.02,{flip:88},.5,'in');F.t1=t0+.53;S.sfx(t0+.05,'flip',.8);for(const n of S.P3.all)if(n!==F)n.t1=t0+.02;
 S.cam.to(t0,{x:0,y:0,s:1.03},.01,'lin').to(t0+.1,{x:0,y:0,s:1},1.2,'out').to(tp-.4,{x:-2,y:58,s:1.05},1.1,'io');
}

// ===== 5 and 6. Inside the scanner: four roots hang in the ring, built slice by slice. =====
{const t0=B.b5.t0-.32,tP=B.b6.t0-.16,t1=B.b7.t0-.1,CX=540,CY=1010;
 // the bore of the scanner: rings stepping down to the light, detector tiles all the way round
 const ringP=r=>G.ellipse(CX,CY,r,r,120);
 const bore=S.paper(rectS(-160,440,1240,1540),{color:'#0a1430',z:-150,s:1.12,shadow:0,thick:0,rim:0,rough:0,plies:0,res:.85,tex:.5,paint:c=>{
  [[760,'#0e1a3c','#070d20'],[668,'#152650','#0a1430'],[590,'#1e3568','#0e1c40'],[474,'#2a4684','#142650'],[396,'#3b5e9f','#1c3466'],[318,'#6286c4','#2f5190'],[236,'#a9c4ea','#4f78b8'],[150,'#f3f0e0','#9fb9de']].forEach(([r,a,b],i)=>M.hole(c,ringP(r),{color:a,to:b,depth:i<3?20:15,rough:.4,lip:'rgba(190,214,250,.38)'}));
  const g=rgd(c,CX,CY,30,560,[[0,'rgba(255,232,170,.75)'],[.34,'rgba(255,216,140,.26)'],[1,'rgba(8,16,40,0)']]);c.fillStyle=g;c.fillRect(-160,440,1400,1100);
  for(let i=0;i<72;i++){const a=i/72*TAU,r=530;c.save();c.translate(CX+Math.cos(a)*r,CY+Math.sin(a)*r);c.rotate(a);M.cut(c,G.rrect(-34,-15,68,30,5),{color:i%6?'#35538f':'#d9a339',to:i%6?'#1a3064':'#8f5c1b',lift:5,rough:.2,rim:1.1});M.lines(c,[[[-20,-6],[20,-6]],[[-20,6],[20,6]]],{color:'#071028',w:2,a:.6});c.restore()}
  for(let i=0;i<180;i++){const a=i/180*TAU,q=i%5?12:24;M.lines(c,[[[CX+Math.cos(a)*(629-q),CY+Math.sin(a)*(629-q)],[CX+Math.cos(a)*629,CY+Math.sin(a)*629]]],{color:'#9ab8e6',w:i%5?1.6:2.6,a:.5})}}});
 // one scanned root: clear shell with a stack of slices inside. h(d) = half width of the canal in px, d in units above the foramen
 const RX=.53,RY=.79,TY=1322,H=424,shell=outline.filter(p=>p[1]>-H/RY-8).map(p=>[p[0]*RX,p[1]*RY]),L0=clipHalf(shell,0,-1,H),halfW=y=>wall(y/RY)*RX;
 const key=K2=>d=>{const x=clamp(d,-600,0);let i=1;while(i<K2.length-1&&K2[i][0]<x)i++;const[p,u]=K2[i-1],[q,v]=K2[i],k=clamp((x-p)/(q-p)),e=k*k*(3-2*k);return lerp(u,v,e)},
  PROF={single:key([[-600,46],[-340,40],[-215,34],[-112,9],[-52,22],[0,21]]),parallel:key([[-600,46],[-420,30],[-318,13],[-20,13],[0,14]]),flare:key([[-600,46],[-420,27],[-310,19],[-150,31],[-60,33],[0,25]]),taper:key([[-600,46],[-330,30],[-120,14],[0,7]])};
 const COLS={blue:['#dcebff','#7ea3dc','#33599f','#14264f'],gold:['#fff6cf','#f6c64f','#c07d1c','#5c330b']};
 const cast=(kind,col)=>{const r=Math.max(.7,LO*1.1),W=270,Hh=H+70,cv=createCanvas(Math.ceil(W*r),Math.ceil(Hh*r)),c=cv.getContext('2d'),q=rng(kind.length*7+3),h=PROF[kind],[hi,a,b,dk]=COLS[col];c.scale(r,r);c.translate(W/2,H+30);
  const N=27,sl=[];for(let i=0;i<=N;i++){const y=-H+6+i*(H-8)/N;sl.push([y,h(y/RY)*(1+(q()-.5)*.07),(q()-.5)*2.4])}
  for(let i=N;i>=0;i--){const[y,w,x]=sl[i],ry=w*.27,th=10.5;c.fillStyle='rgba(4,8,24,.55)';c.beginPath();c.ellipse(x+3,y+th+5,w*1.02,ry*1.05,0,0,TAU);c.fill();
   c.beginPath();c.ellipse(x,y+th,w,ry,0,0,Math.PI);c.lineTo(x-w,y);c.ellipse(x,y,w,ry,0,Math.PI,TAU,true);c.closePath();c.fillStyle=lg(c,x-w,0,x+w,0,[[0,a],[.2,hi],[.42,a],[.78,b],[1,dk]]);c.fill();
   c.beginPath();c.ellipse(x,y,w,ry,0,0,TAU);c.fillStyle=lg(c,x-w,y-ry,x+w,y+ry,[[0,hi],[.5,a],[1,b]]);c.fill();c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=1.1;c.beginPath();c.ellipse(x,y,w-.6,ry-.4,0,Math.PI*.85,Math.PI*1.75);c.stroke();
   c.strokeStyle='rgba(3,8,26,.4)';c.lineWidth=1;c.beginPath();c.ellipse(x,y,w*.55,ry*.55,0,0,TAU);c.stroke()}
  return{cv,W,Hh}};
 const mem={},castOf=(k,c)=>mem[k+c]||(mem[k+c]=cast(k,c));
 const glass=(lit1)=>{const r=Math.max(.7,LO*1.1),W=270,Hh=H+70,mk=f=>{const cv=createCanvas(Math.ceil(W*r),Math.ceil(Hh*r)),c=cv.getContext('2d');c.scale(r,r);c.translate(W/2,H+30);f(c);return cv};
  const E=lit1?['255,226,150','255,244,206','240,170,60']:['150,186,240','226,240,255','70,112,190'];
  const back=mk(c=>{c.save();T.trace(c,[L0]);c.clip();c.fillStyle=lg(c,0,-H,0,0,[[0,`rgba(${E[2]},.42)`],[1,`rgba(${E[0]},.62)`]]);c.fillRect(-140,-H-10,280,H+20);for(let i=0;i<=27;i++){const y=-H+6+i*(H-8)/27,w=halfW(y);c.strokeStyle=`rgba(${E[1]},.34)`;c.lineWidth=1.5;c.beginPath();c.ellipse(0,y,w,w*.2,0,Math.PI,TAU);c.stroke()}c.restore()});
  const front=mk(c=>{c.save();T.trace(c,[L0]);c.clip();for(let i=0;i<=27;i++){const y=-H+6+i*(H-8)/27,w=halfW(y);c.strokeStyle=`rgba(${E[1]},.30)`;c.lineWidth=1.6;c.beginPath();c.ellipse(0,y,w,w*.2,0,0,Math.PI);c.stroke();c.strokeStyle='rgba(4,10,34,.20)';c.beginPath();c.ellipse(0,y+2,w,w*.2,0,0,Math.PI);c.stroke()}
   for(const[w,a]of[[34,.10],[22,.16],[12,.28],[5,.55]]){c.strokeStyle=`rgba(${E[1]},${a})`;c.lineWidth=w;T.trace(c,[L0]);c.stroke()}c.fillStyle=lg(c,-120,0,120,0,[[0,'rgba(255,255,255,.22)'],[.2,'rgba(255,255,255,.34)'],[.32,'rgba(255,255,255,.02)'],[.7,'rgba(6,12,40,0)'],[1,'rgba(6,12,40,.42)']]);c.fillRect(-140,-H-10,280,H+20);c.restore();c.strokeStyle=`rgba(${E[1]},.95)`;c.lineWidth=2.2;T.trace(c,[L0]);c.stroke()});return{back,front,W,Hh}};
 let gl;const GL=()=>gl||(gl=[glass(false),glass(true)]);
 const put=(c,o,x,y,a=1)=>{if(a<=.003)return;const g=c.globalAlpha;c.globalAlpha=g*a;c.drawImage(o.cv||o,x-135,y-H-30,270,H+70);c.globalAlpha=g};
 // a root in the row: gold(t) 0-1, scan(t) = y of the scan plane (slices above it exist)
 const spec=(kind,x,{gold=()=>0,scan=()=>1e9,rise=()=>0,mark}={})=>S.dyn((c,t)=>{const g=clamp(gold(t)),u=rise(t),q=GL();c.save();c.translate(x,TY);const s=1+u*.085;c.scale(s,s);c.translate(0,-u*6);pool(c,6,14,120,20,.55);const sy=scan(t)-TY;
   put(c,q[0].back,0,0,1);put(c,q[1].back,0,0,g);
   if(sy>-H-20){c.save();if(sy<20){c.beginPath();c.rect(-140,-H-40,280,sy+H+40);c.clip()}put(c,castOf(kind,'blue'),0,0,1);put(c,castOf(kind,'gold'),0,0,g);c.restore()}
   put(c,q[0].front,0,0,1);put(c,q[1].front,0,0,g);if(mark)mark(c,t,PROF[kind]);
   if(sy>-H-20&&sy<16){const w=halfW(Math.min(-4,sy));c.globalCompositeOperation='screen';for(const[lw,a]of[[16,.18],[8,.4],[2.6,1]]){c.strokeStyle=`rgba(180,226,255,${a})`;c.lineWidth=lw;c.beginPath();c.ellipse(0,sy,w+6,w*.2+3,0,0,TAU);c.stroke()}}
   c.restore()},{z:2});
 // the beam overhead with its figure cut right through, lamps behind
 const beam=(str,label,x0,on)=>{const w=1500,cv={},make=lit1=>{const r=Math.max(.7,LO*1.05),v=createCanvas(Math.ceil(1080*r),Math.ceil(330*r)),c=v.getContext('2d');c.scale(r,r);c.translate(0,-590);
    const sz=168,yy=792,f=x=>{x.font=font(sz,800);x.textAlign='center';x.textBaseline='alphabetic';x.letterSpacing=(-sz*.035)+'px'};
    const m=createCanvas(v.width,v.height),q=m.getContext('2d');q.scale(r,r);q.translate(0,-590);f(q);q.fillStyle=lit1?lg(q,0,yy-124,0,yy,[[0,'#fffbe6'],[.45,'#ffdf7e'],[1,'#f2a62c']]):lg(q,0,yy-124,0,yy,[[0,'#16264e'],[1,'#0a1430']]);q.fillText(str,540,yy);
    q.globalCompositeOperation='source-atop';const s=createCanvas(v.width,v.height),p=s.getContext('2d');p.scale(r,r);p.translate(0,-590);p.fillStyle='#000';p.fillRect(0,590,1080,330);p.globalCompositeOperation='destination-out';f(p);p.fillText(str,549,yy+13);q.save();q.setTransform(1,0,0,1,0,0);q.filter=`blur(${3*r}px)`;q.globalAlpha=lit1?.72:.9;q.drawImage(s,0,0);q.filter='none';q.restore();
    f(c);c.fillStyle='rgba(196,218,250,.75)';c.fillText(str,542.4,yy+2.8);c.fillStyle='rgba(4,8,26,.9)';c.fillText(str,538.4,yy-2.2);c.setTransform(1,0,0,1,0,0);c.drawImage(m,0,0);return v};
   const n=S.paper([[[-210,500],[1290,500],[1290,880],[1244,880],[1244,902],[-164,902],[-164,880],[-210,880]]],{color:'#3c5c9c',to:'#1d3468',lift:22,thick:9,rough:.4,plies:0,rim:1.4,res:.95,tex:.5,paint:c=>{for(const[y,h,a,b]of[[628,14,'#5b7dbd','#2f4f8c'],[880-20,13,'#86a7dc','#3a5c9c']])M.cut(c,rectS(-230,y,1310,y+h),{color:a,to:b,lift:5,rough:.2,rim:1.2});M.lines(c,[[[-210,651],[1290,651]],[[-210,888],[1290,888]]],{color:'#e5b64e',w:3.2,a:.9});for(let i=0;i<48;i++){const x=-190+i*31;M.hole(c,G.rrect(x,889,17,10,3),{color:'#0c1836',depth:3,rough:0})}c.fillStyle=rgd(c,540,750,60,640,[[0,'rgba(150,186,246,.34)'],[1,'rgba(6,12,34,.5)']]);c.fillRect(-230,480,1560,400)}});
   const fig=S.dyn((c,t)=>{const u=clamp(on(t));if(!cv.a){cv.a=make(false);cv.b=make(true)}c.drawImage(cv.a,0,590,1080,330);if(u>0){c.save();c.globalAlpha*=u;c.drawImage(cv.b,0,590,1080,330);c.globalCompositeOperation='screen';const g=rgd(c,540,740,30,420,[[0,'rgba(255,200,96,.42)'],[1,'rgba(255,180,70,0)']]);c.fillStyle=g;c.fillRect(0,540,1080,400);c.restore()}});
   const lb=S.dyn((c,t)=>{lit.txt(c,label,540,840,38,{color:'#ffffff',w:700})});return[n,fig,lb]};
 const X=[156,412,668,924];
 // -- 2026 --
 const sA=at('b5','micro-CT')-.1,sB=at('b5','found')+.1,sy=t=>lerp(TY-H-30,TY+30,clamp((t-sA)/(sB-sA))),tg=at('b5','one')-.1,ring1=at('b5','pinch')-.1;
 const waist=(c,t,h,y,t2,both)=>{const p=ramp(t,t2,.34,'back');if(p<=.02)return;const w=h(y/RY);for(const s of[-1,1]){const x=s*(w+8+46*(1-p)),q=[[[x,y+2],[x+s*36,y-19],[x+s*36,y+23]]];c.fillStyle='rgba(4,8,24,.55)';c.save();c.translate(3,5);T.trace(c,q);c.fill();c.restore();c.fillStyle=lg(c,0,y-20,0,y+22,[[0,'#fff3c2'],[.5,'#f4c14c'],[1,'#b9761a']]);T.trace(c,q);c.fill()}};
 const gA=S.group({z:0});const A1=beam('24.6%','single constriction, molars',0,t=>ramp(t,tg,.35,'out'));A1.forEach(n=>gA.add(n));
 const kA=['parallel','single','flare','parallel'],rA=kA.map((k,i)=>spec(k,X[i],{scan:sy,gold:t=>k==='single'?ramp(t,tg,.35,'out'):0,rise:t=>k==='single'?T.E.back(clamp((t-tg)/.55)):0,mark:k==='single'?(c,t,h)=>waist(c,t,h,-88,ring1):null}));
 [0,2,3,1].forEach(i=>gA.add(rA[i]));
 const dim=S.dyn((c,t)=>{});
 S.sfx(sA,'slide',.4);S.sfx(sB,'tick',.5);S.sfx(ring1,'snip',.5);S.sfx(tg,'pop',.7);
 // -- 2022 --
 const gB=S.group({z:0,x:1300}),te=at('b6','every')-.12,tc=at('b6','constriction')-.12,tpw=at('b6','parallel')-.14;const B1=beam('100%','any constriction, upper molars',0,t=>ramp(t,te+.3,.35,'out'));B1.forEach(n=>gB.add(n));
 const span=(c,t,h,a,b,t2)=>{const p=ramp(t,t2,.34,'back');if(p<=.02)return;for(const y of[a,(a+b)/2,b])waist(c,t,h,y,t2)};
 const kB=['single','taper','parallel','single'],rB=kB.map((k,i)=>spec(k,X[i],{gold:t=>ramp(t,te+i*.11,.3,'out'),mark:(c,t,h)=>k==='parallel'?waist(c,t,h,-130,tc+.1):waist(c,t,h,k==='taper'?-20:-88,tc+i*.06)}));rB.forEach(n=>gB.add(n));
 for(let i=0;i<4;i++)S.sfx(te+i*.11,'tick',.5);S.sfx(te+.36,'pop',.6);
 // the turning stage under the roots
 const stage=S.paper(G.ellipse(CX,1424,720,96,120),{color:'#3a5a9a',to:'#101d42',z:6,lift:14,thick:12,rough:.3,plies:0,res:.8,order:1.2,paint:c=>{M.cut(c,G.ellipse(CX,1420,640,80,120),{color:'#5478b8',to:'#1b3163',lift:5,rough:.2});for(let i=0;i<90;i++){const a=i/90*TAU;M.lines(c,[[[CX+Math.cos(a)*690,1424+Math.sin(a)*90],[CX+Math.cos(a)*(i%5?664:646),1424+Math.sin(a)*(i%5?86:82)]]],{color:'#cfe0fb',w:2,a:.55})}}});
 // near edge of the scanner ring
 const gantry=S.paper([G.ellipse(CX,CY-6,1000,1000,120)[0],G.ellipse(CX,CY-6,600,600,120)[0]],{color:'#101c3f',to:'#050a1b',z:88,order:45,lift:40,thick:14,rough:.3,plies:0,res:.7,rim:1.4,paint:c=>{M.lines(c,[G.ellipse(CX,CY-6,618,618,120)[0]],{color:'#d9a339',w:4,a:.8});for(let i=0;i<48;i++){const a=i/48*TAU;pit(c,G.ellipse(CX+Math.cos(a)*652,CY-6+Math.sin(a)*652,11,11),'#050a1c','rgba(150,180,230,.4)');}}});
 // -- extreme close-up: inside the parallel canal --
 const U=S.group({x:X[2],y:1240,z:12,s:.14,order:30}),hwc=128,RL=708,wallE=s=>[...Array(72)].map((_,i)=>[s*(hwc+Math.sin(i*.45+s)*4+Math.sin(i*1.1)*2),-736+i*21]);
 const closeup=S.paper(G.ellipse(0,0,RL,RL,180),{color:'#8a5a2a',to:'#5a3315',lift:30,thick:5,rough:0,plies:0,res:1.05,tex:.35,paint:c=>{const r=rng(17);
   // the canal is a half pipe: its far wall is open tubules, crowding together where the wall turns away
   c.fillStyle=lg(c,-hwc,0,hwc,0,[[0,'#3a150d'],[.14,'#7c3f1c'],[.42,'#d99a55'],[.56,'#cf8d49'],[.86,'#7a3a18'],[1,'#34120b']]);c.fillRect(-hwc-10,-740,2*hwc+20,1480);
   for(let i=0;i<86;i++)for(let j=0;j<17;j++){const a=lerp(-1.45,1.45,(j+(i%2)*.5+(r()-.5)*.42)/17),x=Math.sin(a)*hwc,y=-738+i*17.2+(r()-.5)*7,w=6.4*Math.cos(a)*(.8+r()*.4),h=6.6*(.8+r()*.4);if(w<.8)continue;c.fillStyle='rgba(255,232,184,.62)';c.beginPath();c.ellipse(x+1,y+1.5,w+1.9,h+1.9,0,0,TAU);c.fill();c.fillStyle='rgba(120,66,26,.8)';c.beginPath();c.ellipse(x,y,w+.9,h+.9,0,0,TAU);c.fill();c.fillStyle='#260b07';c.beginPath();c.ellipse(x-.4,y-.8,w,h*.96,0,0,TAU);c.fill()}
   c.fillStyle=lg(c,0,-470,0,500,[[0,'rgba(24,6,6,.72)'],[.42,'rgba(40,10,6,.12)'],[.75,'rgba(255,190,104,.14)'],[1,'rgba(255,186,96,.42)']]);c.fillRect(-hwc-10,-740,2*hwc+20,1480);
   for(const s of[-1,1]){const e=wallE(s),far=[[s*760,760],[s*760,-760]];const sheet=(d,o)=>M.cut(c,[[...e.map(([x,y],i)=>[x+s*(d+Math.sin(i*.33+d*.05)*d*.045),y]),...far]],{rough:.6,rim:1.8,lift:12,sh:1,...o});
    sheet(-7,{color:'#fffaf0',to:'#f3d9a6',lift:22});sheet(20,{color:'#f9e2b2',to:'#e4bd7e'});sheet(104,{color:'#efcd90',to:'#d1a05c',lift:11});sheet(214,{color:'#dfb573',to:'#b78342',lift:11});sheet(340,{color:'#c08f4f',to:'#865824',lift:14});
    const a=[],b=[];for(let i=0;i<206;i++){const y=-720+i*7.4,p=[...Array(16)].map((_,j)=>{const u=j/15;return[s*(hwc+14+u*600),y-u*u*92+Math.sin(u*9+i*.05)*5]});(i%2?a:b).push(p)}M.lines(c,a,{color:'#7c4a1c',w:2.4,a:.42,taper:.5});M.lines(c,b,{color:'#fffbe6',w:2,a:.5,taper:.5});
    for(let i=0;i<40;i++){const y=-470+r()*960,x=s*(hwc+50+r()*420);M.lines(c,[[[x,y],[x+s*34,y-9]],[[x+s*10,y-2],[x+s*26,y+9]]],{color:'#7c4a1c',w:1.6,a:.4})}}
   c.fillStyle=rgd(c,0,60,60,760,[[0,'rgba(255,236,190,.2)'],[.55,'rgba(40,14,6,0)'],[1,'rgba(20,6,4,.66)']]);c.fillRect(-740,-740,1480,1480);
   M.cut(c,G.add(G.ellipse(0,0,RL+6,RL+6,180),G.ellipse(0,0,RL-30,RL-30,180)),{color:'gold',lift:9,rough:.2,rim:1.6});M.cut(c,G.add(G.ellipse(0,0,RL-7,RL-7,180),G.ellipse(0,0,RL-17,RL-17,180)),{color:'#ffeeb4',to:'#d99a1f',lift:2,rough:.1})}});U.add(closeup);
 // three equal gauges
 const gau=[-236,-26,184].map((y,i)=>{const tt=at('b6','parallel')+.22+i*.13,n=S.dyn((c,t)=>{const p=ramp(t,tt,.3,'back');if(p<=.02)return;const w=hwc-9;goldLine(c,[[[-w*p,y],[w*p,y]],[[-w*p,y-32],[-w*p,y+32]],[[w*p,y-32],[w*p,y+32]]],12)});U.add(n);S.sfx(tt,'tick',.5);return n});
 const tw=at('b6','too')-.3,v22=S.tag('2022 counts it',{x:338,y:80,size:44}).from(tw,{s:.4,a:0},.4,'back'),v26=S.tag('2026 does not',{x:-338,y:80,size:44,color:'blue2',ink:'white'}).from(tw+.16,{s:.4,a:0},.4,'back');U.add(v22);U.add(v26);S.sfx(tw,'pop',.6);S.sfx(tw+.16,'pop',.5);
 U.set(-1,{}).to(tpw,{x:540,y:1000,s:1},.62,'io');U.t0=tpw;S.sfx(tpw,'whoosh',.7);
 // coming and going
 const hall=[bore,gantry,stage];hall.forEach(n=>n.t0=t0);gA.t0=t0;gB.t0=tP-.05;
 for(const n of[bore,stage,gA])n.from(t0,{y:'+=900'},.62,'soft');gantry.from(t0,{y:'+=900',s:1.2},.75,'soft');S.sfx(t0+.02,'whoosh',.6);
 for(const n of[S.P4.bk,S.P4.desk,S.P4.pen])n.t1=t0+.6;S.P4.bk.to(t0-.06,{y:-160},.6,'in');S.P4.pen.to(t0-.06,{y:'-=260',x:'+=120'},.5,'in');
 gA.to(tP,{x:-1300},.85,'io');gB.to(tP,{x:0},.85,'io');gA.t1=tP+.9;bore.to(tP,{rot:-10},1.0,'io');S.sfx(tP,'slide',.7);
 S.cam.to(t0,{x:0,y:0,s:1},.4,'out').to(sA,{x:0,y:16,s:1.03},2.6,'sine').to(tP,{x:0,y:0,s:1},.8,'io').to(te,{s:1.03,y:10},1.6,'sine').to(tpw,{x:0,y:0,s:1},.6,'io').to(tpw+.62,{s:1.045},1.6,'sine');
 for(const n of[...hall,gB])n.t1=tpw+.66;U.t1=t1+.62;S.P5={U,t1};
 band([bore,stage,gA,gB,gantry,U],20);gantry.o.order=45;gA.o.order=20.5;gB.o.order=20.51;U.o.order=45.2;
 S.headline('b5',{text:'2026:\na minority'});
}

// ===== 7. A cleared root, amber like resin, on the measuring mat. The narrow place slides along the rule. =====
{const t0=B.b7.t0-.26,t1=B.b8.t0-.12,PMM=320,X0=92,YC=792,sx=PMM/150,sy=1.0,A=p=>[X0-p[1]*sx,YC+p[0]*sy],W=S.group({z:0});
 const o=dense(outline.filter(p=>p[1]>-560).map(A),5),n=nrm(o),out=[o],bx=G.bbox(out),mm=v=>X0+v*PMM;
 // the mat: a measuring grid, 0.1 mm to the square
 const mat=S.paper(rectS(-220,440,1300,1540),{color:'#1c3568',to:'#0a1532',z:-70,s:1.06,lift:36,thick:10,rim:1.6,rough:.2,plies:0,res:.85,tex:.9,paint:c=>{const a=[],b=[],q=[];for(let i=-12;i<44;i++){const x=X0+i*PMM/10,l=[[x,440],[x,1540]];(i%10===0?q:i%5===0?b:a).push(l)}for(let i=-14;i<26;i++){const y=YC+i*PMM/10,l=[[-220,y],[1300,y]];(i%10===0?q:i%5===0?b:a).push(l)}M.lines(c,a,{color:'#7fa3dc',w:1.4,a:.26});M.lines(c,b,{color:'#9dbcec',w:2,a:.4});M.lines(c,q,{color:'#e2b451',w:2.6,a:.6});c.fillStyle=rgd(c,560,800,80,820,[[0,'rgba(255,196,96,.34)'],[.5,'rgba(120,150,210,.06)'],[1,'rgba(3,6,20,.6)']]);c.fillRect(-220,440,1520,1100)}});
 // light thrown through the amber
 const caust=S.glow({x:620,y:1010,r:520,color:'#ffae3c',a:.5,z:-40});
 const root=S.paper(out,{color:'#e9a23c',to:'#a85d14',lift:38,thick:7,rim:1.6,rough:.4,plies:0,res:1.15,tex:.2,paint:c=>{const r=rng(6),b=bx;
   c.fillStyle='#a4560c';c.fillRect(b.x-20,b.y-20,b.w+60,b.h+40);
   M.plies(c,out,{n:7,step:14,color:'#b9650f',to:'#f3a834',lift:7,rough:1,first:.6});
   c.save();T.trace(c,out);c.clip();c.globalCompositeOperation='screen';c.fillStyle=rgd(c,640,YC-20,30,560,[[0,'rgba(255,190,80,.55)'],[1,'rgba(255,150,40,0)']]);c.fillRect(b.x,b.y,b.w,b.h);c.globalCompositeOperation='multiply';c.fillStyle=lg(c,0,YC-200,0,YC+205,[[0,'#d98a3a'],[.2,'#ffffff'],[.7,'#fff0cf'],[1,'#a9581c']]);c.fillRect(b.x,b.y,b.w,b.h);c.restore();
   const La=[],Lb=[];for(let i=0;i<150;i++){const x=X0+20+i*7.6,h=wall(-(x-X0)/sx)*sy;for(const s of[-1,1]){const p=[...Array(12)].map((_,j)=>{const u=j/11;return[x+u*u*54+Math.sin(u*8+i*.06)*3,YC+s*lerp(46,h-10,u)]});(i%2?La:Lb).push(p)}}c.save();T.trace(c,out);c.clip();M.lines(c,La,{color:'#6b2f06',w:1.9,a:.36,taper:.4});M.lines(c,Lb,{color:'#ffe9a8',w:1.6,a:.4,taper:.4});
   for(let i=0;i<46;i++){const x=lerp(X0+30,1160,r()),h=wall(-(x-X0)/sx)*sy,y=YC+(r()-.5)*2*h*.86,q=2+r()*5;c.fillStyle='rgba(255,250,222,.55)';c.beginPath();c.arc(x,y,q,0,7);c.fill();c.strokeStyle='rgba(120,60,10,.4)';c.lineWidth=1.1;c.stroke()}
   // resin shine
   const hi=(k,w,a)=>{const p=[];for(let x=X0+26;x<1180;x+=16){const h=wall(-(x-X0)/sx)*sy;p.push([x,YC-h*k])}c.save();c.globalCompositeOperation='screen';c.strokeStyle=`rgba(255,248,220,${a})`;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.filter=`blur(${w*.28}px)`;c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.stroke();c.restore()};hi(.80,20,.62);hi(.62,8,.3);hi(-.86,12,.28);c.restore()}});
 // the canal is ink in the resin; its narrow place can sit anywhere
 const hw=(q,w)=>{const body=15+34*Math.pow(clamp(q/760),.62);return body*(1-(w<60?.55:.7)*bell(q,w,w<60?30:52))},cs=steps([X0-20,YC-90,1180,YC+90],34,(c,u)=>{const w=lerp(.08,2.63,u)*PMM,a=[],b=[];for(let x=X0+3;x<=1190;x+=5){const q=x-X0,h=hw(q,w)*Math.min(1,.35+Math.sqrt(Math.max(0,q-3)/14));a.push([x,YC-h]);b.unshift([x,YC+h])}const s=[[...a,...b]];
   M.cut(c,[[...a.map(([x,y])=>[x,y-7]),...b.map(([x,y])=>[x,y+7])]],{color:'#ffe9b4',to:'#e8a848',lift:0,rough:.2,rim:.8});M.cut(c,s,{color:'#c22f36',to:'#5c0f1c',lift:3,rough:.2,rim:1,tex:.1,paint:c=>{c.fillStyle=lg(c,0,YC-46,0,YC+46,[[0,'rgba(90,6,18,.7)'],[.3,'rgba(255,120,104,.55)'],[.5,'rgba(255,90,80,0)'],[1,'rgba(40,2,12,.65)']]);c.fillRect(X0-20,YC-90,1100,180)}});
   const hp=[];for(let x=X0+16;x<=1190;x+=8)hp.push([x,YC-hw(x-X0,w)*.42]);M.lines(c,[hp],{color:'#ffd9cc',w:4,a:.75})});
 const ta=at('b7','almost')-.3,tm=at('b7','two')-.42,pos=t=>lerp(lerp(1.2,.08,ramp(t,ta,.5,'io')),2.63,ramp(t,tm,.95,'io'));
 const canal=S.dyn((c,t)=>cs(c,clamp((pos(t)-.08)/2.55)));
 // the rule: brushed steel, graduations cut in
 const RY0=1150,rule=S.paper(rectS(-140,RY0,1240,1420),{color:'#e2e9f2',to:'#8b9ab0',lift:26,thick:9,rim:1.6,rough:.2,plies:0,res:1.1,tex:.3,z:0,paint:c=>{const r=rng(2);for(let i=0;i<240;i++){const y=RY0+r()*250,x=-140+r()*900;c.fillStyle=r()>.5?'rgba(255,255,255,.20)':'rgba(40,56,86,.13)';c.fillRect(x,y,200+r()*500,1+r())}M.foil(c,-140,RY0,1380,250,{angle:-18,a:.34});
   for(let i=-7;i<34;i++){const x=X0+i*PMM/10,L=i%10===0?64:i%5===0?46:28;c.fillStyle='rgba(255,255,255,.9)';c.fillRect(x+1.6,RY0,2,L);c.fillStyle=i<0?'#8493ab':'#1c2740';c.fillRect(x-(i%10===0?2.6:1.5),RY0,i%10===0?5.2:3,L)}
   for(let i=0;i<4;i++)lit.txt(c,''+i,mm(i),RY0+108,52,{color:'#1c2740',w:800});lit.txt(c,'constriction to root apex, molars',574,RY0+155,38,{color:'#22304f',w:700})}});
 // plumb line from the root tip to zero
 const plumb=S.dyn((c,t)=>{const p=ramp(t,t0+.45,.35,'out');if(p<=0)return;c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=3;c.setLineDash([12,10]);c.beginPath();c.moveTo(X0,YC+18);c.lineTo(X0,lerp(YC+18,RY0,p));c.stroke();c.setLineDash([])});
 // gold needle and slider: straight down from the narrow place to the rule
 const needle=(c,x,h,a=1)=>{c.save();c.globalAlpha*=a;goldLine(c,[[[x,YC-h-58],[x,YC-h-6]],[[x,YC+h+6],[x,RY0+6]]],6);for(const s of[-1,1]){const y=YC+s*(h+5),q=[[[x,y],[x-17,y+s*30],[x+17,y+s*30]]];c.fillStyle='rgba(30,8,4,.45)';c.save();c.translate(3,5);T.trace(c,q);c.fill();c.restore();c.fillStyle=lg(c,x-17,0,x+17,0,[[0,'#fff0b8'],[.5,'#f4c14c'],[1,'#b9761a']]);T.trace(c,q);c.fill()}
   c.restore()},clampOn=(c,x)=>{M.cut(c,[[[x,RY0+6],[x-24,RY0-24],[x-24,RY0-52],[x+24,RY0-52],[x+24,RY0-24]]],{color:'#ffe08a',to:'#c9831c',lift:5,rough:0,rim:1.4})};
 const cur=S.dyn((c,t)=>{const v=pos(t),x=mm(v),q=v*PMM;if(t>tm)clampOn(c,mm(.08));needle(c,x,hw(q,q));clampOn(c,x)});
 // the two ends of the range, standing on the rule at their true places
 const tA=at('b7','almost')+.16,tB=at('b7','two')+.42,NB=1112,SZ=118,wd=(s,z,sp=-.04)=>measure(s,z,800)+s.length*z*sp,w1=wd('0.08',SZ),w2=wd('2.63',SZ),w3=wd('mm',80),x0=158,gp=15,wt=54,xs=[x0+w1/2,x0+w1+gp+wt/2,x0+w1+2*gp+wt+w2/2,x0+w1+3*gp+wt+w2+w3/2],nm=(s,x,sz,t)=>{const v=S.text(s,{x,y:NB,size:sz,weight:800,color:'#f7c850',to:'#c98a1e',edge:'#6d420d',thick:9,lift:18,ls:-.04,z:2});W.add(v);v.from(t,{y:RY0+20,sy:.03,a:0},.5,'back');return v};S.sfx(tA,'pop',.6);S.sfx(tB,'pop',.6);
 for(const v of[mat,caust])v.t0=t0;for(const v of[root,canal,rule,plumb,cur])W.add(v);
 nm('0.08',xs[0],SZ,tA);nm('2.63',xs[2],SZ,tB);nm('mm',xs[3],80,tB+.08);
 const to=S.dyn((c,t)=>{const p=ramp(t,tB+.1,.35,'out');if(p<=0)return;c.save();c.globalAlpha*=p;lit.txt(c,'to',xs[1]+5,NB+36,54,{color:'#ffffff',w:700});c.restore()});W.add(to);
 // a reading glass in a gunmetal ring rides along with the narrow place
 const LR=176,loupe=lit.free(S,[-LR-60,-LR-330,LR+330,LR+60],c=>{lit.cut(c,G.strip([[LR*.62,-LR*.78],[LR*1.5,-LR*1.72]],u=>50+16*u),{color:'#26324d',to:'#0d1426',lift:0,th:8,cyl:'x',rough:.2});lit.cut(c,G.add(G.ellipse(0,0,LR+34,LR+34,120),G.ellipse(0,0,LR,LR,110)),{color:'#4c5b7a',to:'#111a30',lift:3,th:9,rough:.2});lit.cut(c,G.add(G.ellipse(0,0,LR+20,LR+20,120),G.ellipse(0,0,LR+9,LR+9,110)),{color:'#dfe8f4',to:'#5f7090',lift:2,th:2,rough:.2});for(let i=0;i<96;i++){const a=i/96*TAU;lit.line(c,[[Math.cos(a)*(LR+24),Math.sin(a)*(LR+24)],[Math.cos(a)*(LR+32),Math.sin(a)*(LR+32)]],{color:'#070c1a',w:3,a:.6})}},{x:0,y:YC,lift:40,z:54});loupe.o.order=44;
 const shine=S.dyn((c,t)=>{c.save();c.beginPath();c.arc(0,0,LR,0,TAU);c.clip();c.fillStyle=lg(c,-LR,-LR,LR,LR,[[0,'rgba(255,255,255,.34)'],[.3,'rgba(255,255,255,.04)'],[.7,'rgba(255,255,255,0)'],[1,'rgba(190,220,255,.2)']]);c.fillRect(-LR,-LR,2*LR,2*LR);c.strokeStyle='rgba(6,10,24,.5)';c.lineWidth=16;c.beginPath();c.arc(4,7,LR+3,Math.PI*.95,Math.PI*1.7);c.stroke();c.restore()},{x:0,y:YC,z:54,order:43.9});
 for(const v of[loupe,shine]){v.t0=t0;v.set(-1,{x:mm(1.2)}).from(t0+.42,{y:'-=560',x:'+=120'},.62,'soft').to(ta,{x:mm(.08)},.5,'io').to(tm,{x:mm(2.63)},.95,'io')}
 W.t0=t0;W.from(t0,{x:'+=1330'},.7,'soft');mat.from(t0,{x:'+=1330'},.7,'soft');caust.from(t0+.4,{a:0},.5,'out');S.sfx(t0,'slide',.8);S.sfx(t0+.6,'thud',.4);
 S.sfx(ta+.35,'tick',.6);S.sfx(tm,'slide',.5);S.sfx(tm+.9,'thud',.4);
 S.cam.to(t0,{x:0,y:0,s:1},.3,'out').to(ta-.1,{x:-30,y:4,s:1.03},.9,'io').to(tm,{x:4,y:4,s:1.0},1.0,'io');
 S.P5.U.t1=t0+.72;S.P7={W,all:[W,mat,caust,loupe,shine],t1}; band(S.P7.all,30);loupe.o.order=44;shine.o.order=43.9;
 // and the mat drops out of sight, rule and all
 const td=B.b8.t0-.3;for(const v of[W,mat,caust])v.to(td,{y:'+=1060'},.56,'in');for(const v of[loupe,shine])v.to(td,{y:'-=760',x:'+=240'},.44,'in');for(const v of S.P7.all)v.t1=td+.58;S.sfx(td,'whoosh',.6);
}

// ===== 8. The lab bench: a root in a jar of gel, wired to a big meter. =====
{const t0=B.b8.t0-.32,t1=B.b9.t0-.1,k=.98,cx=246,ty=1216,g=rootGeo(k,cx,ty,{hw:d=>canalHW(d,.8,-78,30)*1.12}),[fx,fy]=g.fo,wp=g.F(-78*k);
 // the back of the lab: a shelf of specimen jars in the half dark
 const back=S.paper(rectS(-200,440,1280,1540),{color:'#16284f',to:'#0a1431',z:-130,s:1.1,shadow:0,thick:0,rim:0,rough:0,plies:0,res:.8,tex:.7,paint:c=>{const r=rng(5);c.fillStyle=rgd(c,300,900,40,760,[[0,'rgba(110,190,200,.42)'],[.5,'rgba(60,110,160,.12)'],[1,'rgba(3,6,20,.5)']]);c.fillRect(-200,440,1480,1100);
   // a shelf of jars, one tooth in each
   const tooth=[[-30,-46],[-14,-54],[0,-45],[15,-54],[31,-45],[34,-14],[27,4],[25,40],[16,58],[9,34],[2,10],[-6,34],[-14,58],[-24,38],[-27,4],[-35,-14]];
   for(const[sy,x0]of[[794,-150],[1048,-96]]){for(let i=0;i<13;i++){const x=x0+i*122,w=94,h=140,y=sy-h;M.cut(c,G.rrect(x,y,w,h,20),{color:'#4a80a4',to:'#1f4a74',lift:7,rough:.2,rim:1.4});M.hole(c,G.rrect(x+8,y+16,w-16,h-24,13),{color:'#6db3c4',to:'#2c6286',depth:4,rough:.2});M.cut(c,[smooth(tooth.map(([a,b])=>[x+w/2+a*.92,y+h*.57+b*.86]),true)],{color:'#f3e4be',to:'#b8965a',lift:4,rough:.3,rim:1.2});c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x+12,y+22,6,h-40);M.cut(c,G.rrect(x-4,y-14,w+8,26,8),{color:'#d9a339',to:'#8a5816',lift:5,rough:.2,rim:1.3})}M.cut(c,rectS(-220,sy,1300,sy+24),{color:'#5d3d28',to:'#2a1810',lift:9,rough:.4});M.lines(c,[[[-220,sy+4],[1300,sy+4]]],{color:'#d9a765',w:2,a:.6})}c.fillStyle=lg(c,0,560,0,1100,[[0,'rgba(5,10,30,.42)'],[1,'rgba(5,10,30,.62)']]);c.fillRect(-200,440,1480,1100)}});
 const bench=S.paper([[[-200,1296],[1280,1296],[1280,1560],[-200,1560]]],{color:'#3a4d76',to:'#141f3e',z:-20,lift:18,thick:6,rough:.4,plies:0,res:.8,paint:c=>{M.lines(c,[[[-200,1302],[1280,1302]]],{color:'#a9c3ec',w:3,a:.6});c.fillStyle=rgd(c,310,1330,20,420,[[0,'rgba(130,226,226,.4)'],[1,'rgba(130,226,226,0)']]);c.fillRect(-200,1290,1480,260)}});
 // jar: back wall, gel, then the front glass over the root
 const JX0=-24,JX1=566,JY=1338,jar=[[[JX0,470],[JX1,470],[JX1,JY-46],[JX1-14,JY-14],[JX1-46,JY],[JX0+46,JY],[JX0+14,JY-14],[JX0,JY-46]]];
 const gel=S.paper(jar,{color:'#5fb3bd',to:'#1f5f7e',lift:26,thick:5,rough:.2,plies:0,res:.95,tex:.3,rim:1.6,z:0,paint:c=>{const r=rng(8);c.fillStyle=rgd(c,cx+40,1010,30,520,[[0,'rgba(226,255,246,.75)'],[.45,'rgba(150,226,226,.28)'],[1,'rgba(10,50,84,.5)']]);c.fillRect(JX0,470,JX1-JX0,JY-470);M.hole(c,G.rrect(JX0+16,440,JX1-JX0-32,JY-462,34),{color:'rgba(170,232,230,.42)',to:'rgba(70,150,176,.42)',depth:10,rough:.2,tex:0});for(let i=0;i<54;i++){const x=lerp(JX0+30,JX1-30,r()),y=lerp(620,JY-40,r()),q=2.5+r()*8;c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.4;c.beginPath();c.arc(x,y,q,0,7);c.stroke();c.fillStyle='rgba(255,255,255,.16)';c.fill();c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(x-q*.35,y-q*.35,q*.2,0,7);c.fill()}
   for(let i=0;i<9;i++){const y=690+i*70;M.lines(c,[[[JX1-34,y],[JX1-(i%2?74:98),y]]],{color:'#f2ffff',w:3.4,a:.7})}}});
 const root=S.paper(g.out,{color:'#c79a5c',z:0,lift:22,thick:5,rim:1,res:1.15,plies:0,tex:.35,rough:.5,paint:c=>paintRoot(c,g,{red:0})});root.o.order=.4;
 // the wire hook of the other electrode hangs in the gel
 const lipP=[[520,470],[512,700],[506,1000],[500,1190],[472,1246],[434,1236],[426,1196]],lip=S.paper(G.strip(lipP,13),{color:'steel',lift:9,thick:2,rough:.1,plies:0,paint:c=>M.lines(c,[smooth(lipP).map(([x,y])=>[x-2,y-2])],{color:'#fff',w:3,a:.8})});lip.o.order=.5;
 // timing: down to the foramen, a loose guess at the waist, then too far
 const tf=at('b8','foramen')-.05,tc=at('b8','constriction')-.35,tov=at('b8','overshoot')-.1,wob=t=>t>tc+.3&&t<tov-.1?Math.sin((t-tc)*9)*17+Math.sin((t-tc)*15.7)*7:0;
 const tip=t=>lerp(lerp(lerp(-460,-4,ramp(t,at('b8','apex')-.5,tf-at('b8','apex')+.5,'io')),-92,ramp(t,tc,.5,'io')),104,ramp(t,tov-.12,.55,'io'))+wob(t);
 const file=S.dyn((c,t)=>{layFile(c,g.F,tip(t)*k,900,q=>fileHW(q/k)*k,{redFrom:3,spin:t*30})},{z:2});file.o.order=2;
 const hot=S.glow({x:g.F(80)[0],y:g.F(80)[1],r:130,color:'#ff5a3c',a:.75,z:0}).from(tov+.1,{a:0},.3,'out');hot.o.order=1.9;
 const ring=goldRing(50,14,{x:fx,y:fy,z:10});ring.o.order=10;ring.from(tf-.2,{s:3.2,a:0},.4,'in').to(tf+.22,{s:1.2},.1,'out').to(tf+.32,{s:1},.45,'spring');S.sfx(tf+.18,'snip',.6);S.sfx(tf+.25,'pop',.6);
 const rg=S.glow({x:fx,y:fy,r:210,color:'#ffd666',a:0,z:0});rg.o.order=1.8;rg.to(tf+.15,{a:.85},.2,'out').to(tf+.6,{a:.4},.8,'sine').to(tc,{a:.12},.4,'sine');
 // the constriction: a loose dashed ring that never settles
 const loose=S.dyn((c,t)=>{const p=ramp(t,tc+.05,.3,'out')*(1-ramp(t,tov-.05,.25,'in'));if(p<=0)return;const x=wp[0]+Math.sin(t*7.3)*13,y=wp[1]+Math.cos(t*5.9)*15,r=47+Math.sin(t*8.7)*7;c.save();c.globalAlpha*=p;for(const[d,q,w]of[[4,'rgba(4,14,30,.6)',9],[0,'#ffffff',6.4]]){c.strokeStyle=q;c.lineWidth=w;c.lineCap='round';c.setLineDash([19,18]);c.lineDashOffset=-t*46;c.beginPath();c.ellipse(x,y+d,r,r*1.06,0,0,TAU);c.stroke()}c.restore()},{z:10});loose.o.order=10.2;
 // the front of the jar: rim light, a long window reflection
 const glass=S.dyn((c,t)=>{c.save();T.trace(c,jar);c.clip();c.fillStyle=lg(c,JX0,0,JX1,0,[[0,'rgba(230,255,255,.55)'],[.035,'rgba(230,255,255,.08)'],[.09,'rgba(255,255,255,.34)'],[.13,'rgba(255,255,255,.30)'],[.15,'rgba(255,255,255,.02)'],[.86,'rgba(4,20,46,0)'],[.955,'rgba(4,20,46,.34)'],[.985,'rgba(200,255,255,.34)'],[1,'rgba(230,255,255,.6)']]);c.fillRect(JX0,470,JX1-JX0,JY-470);c.fillStyle=lg(c,0,JY-70,0,JY,[[0,'rgba(230,255,255,0)'],[.7,'rgba(230,255,255,.12)'],[1,'rgba(230,255,255,.6)']]);c.fillRect(JX0,JY-70,JX1-JX0,70);c.restore()},{z:12});glass.o.order=12;
 // ---- the meter ----
 const MX=830,MY=974,mg=S.group({x:MX,y:MY,z:34,s:.95,rot:2.2,px:0,py:330}),an=v=>v>=0?lerp(24,-62,Math.min(3.2,v)/3):lerp(24,58,Math.min(1.2,-v)),PV=[0,96],R0=300;mg.o.order=34;
 const pt=(a,r)=>[PV[0]+Math.sin(a*Math.PI/180)*r,PV[1]-Math.cos(a*Math.PI/180)*r],arc=(a0,a1,r0,r1)=>{const o=[];for(let i=0;i<=30;i++)o.push(pt(lerp(a0,a1,i/30),r1));for(let i=30;i>=0;i--)o.push(pt(lerp(a0,a1,i/30),r0));return[o]};
 const body=S.paper(G.rrect(-300,-300,600,640,62),{color:'#e9eef6',to:'#93a4be',lift:44,thick:20,rim:2,rough:.3,plies:0,res:1.1,tex:.35,edge:'#4a5b7a',paint:c=>{M.cut(c,G.rrect(-282,-282,564,604,50),{color:'#f7f9fc',to:'#b7c4d8',lift:4,rough:.2,rim:1.6});for(const[x,y]of[[-252,-252],[252,-252],[-252,292],[252,292]]){M.hole(c,G.ellipse(x,y,14,14),{color:'#8797b2',depth:3,rough:0});M.lines(c,[[[x-8,y-6],[x+8,y+6]]],{color:'#2a3650',w:4,a:.8})}
   M.hole(c,G.rrect(-250,-250,500,384,34),{color:'#1a2a52',to:'#0b1430',depth:13,rough:.2});M.cut(c,G.rrect(-236,-236,472,356,24),{color:'#fff9e8',to:'#efdcae',lift:2,rough:.2,rim:1});
   c.save();T.trace(c,G.rrect(-236,-236,472,356,24));c.clip();M.cut(c,arc(27,64,R0-92,R0-20),{color:'#ee5a52',to:'#b3262c',lift:3,rough:.2});M.cut(c,arc(-64,20,R0-92,R0-78),{color:'#35538f',to:'#1b3266',lift:2,rough:.1});M.cut(c,arc(20,27,R0-104,R0-4),{color:'#ffd35c',to:'#d2921f',lift:4,rough:.1,rim:1.4});
   for(let i=0;i<=30;i++){const v=i/10,a=an(v);if(i<1)continue;M.lines(c,[[pt(a,R0-78),pt(a,R0-(i%10===0?38:i%5===0?50:60))]],{color:'#14213f',w:i%10===0?6:3,a:.95})}
   for(const[v,s]of[[3,'3'],[2,'2'],[1,'1']]){const p=pt(an(v),R0-126);lit.txt(c,s,p[0],p[1]+16,46,{color:'#14213f',w:800})}c.save();const q=pt(23.5,R0+22);lit.txt(c,'APEX',q[0]-6,q[1]+12,42,{color:'#8a5207',w:800});c.restore();c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.moveTo(-236,-236);c.lineTo(-20,-236);c.lineTo(-190,130);c.lineTo(-236,130);c.fill();c.restore();
   for(const x of[-150,0]){M.cut(c,G.ellipse(x,226,60,60),{color:'#33456e',to:'#101a36',lift:9,rough:.2,rim:1.8});for(let i=0;i<30;i++){const a=i/30*TAU;M.lines(c,[[[x+Math.cos(a)*48,226+Math.sin(a)*48],[x+Math.cos(a)*58,226+Math.sin(a)*58]]],{color:'#050a1a',w:3,a:.7})}M.cut(c,G.ellipse(x,226,40,40),{color:'#4a5f90',to:'#1a2850',lift:3,rough:.1});M.lines(c,[[[x,226],[x+(x?-20:16),226-30]]],{color:'#ffd76c',w:6,a:1})}
   M.hole(c,G.ellipse(156,226,46,46),{color:'#2a3654',depth:6,rough:0})}});
 const needle=S.dyn((c,t)=>{const rd=t<tc?(-(tip(t)+4)/150)*1.04:t<tov-.12?.62+wob(t)/52:0,j=t>tov?Math.sin(t*31)*.8:Math.sin(t*23)*.35,a=t>tov-.12?lerp(an(.62),23.5,ramp(t,tov-.12,.35,'io'))+j:(t>tf&&t<tc?23.5:an(clamp(rd,0,3.1)))+j;for(const[dx,dy,q,w]of[[7,11,'rgba(20,10,4,.34)',9],[0,0,'#8c1a20',8],[-1.4,-1,'#ff6a5c',3]]){const p=pt(a,R0-34);c.strokeStyle=q;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(PV[0]+dx,PV[1]+dy);c.lineTo(p[0]+dx,p[1]+dy);c.stroke()}M.cut(c,G.ellipse(PV[0],PV[1],30,30),{color:'#4a5f90',to:'#101a36',lift:5,rough:0,rim:1.5})});
 const lamp=S.dyn((c,t)=>{const on=(t>tf?ramp(t,tf,.12,'out'):0)*(1-ramp(t,tc,.2)*.0),w2=t>tc&&t<tov-.1?.35+.35*Math.sin(t*17):1,a=on*w2;c.fillStyle=mix('#4a3a18','#ffd65c',a);c.beginPath();c.arc(156,226,38,0,7);c.fill();if(a>0){c.save();c.globalCompositeOperation='screen';c.fillStyle=rgd(c,156,226,10,150,[[0,`rgba(255,220,110,${.9*a})`],[1,'rgba(255,190,70,0)']]);c.fillRect(0,70,310,310);c.restore()}c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(144,212,12,8,-.6,0,7);c.fill()});
 for(const n of[body,needle,lamp])mg.add(n);
 // cable from the file down to the meter, close to the eye
 const cab=[[356,470],[404,560],[520,640],[566,760],[514,870],[470,960]],wire=S.dyn((c,t)=>{const s=Math.sin(t*1.7)*5,A1=smooth([[330,440],[470,610+s],[640,640+s*2],[742,646],[MX-52,MY-200]]);for(const[dx,dy,q,w]of[[9,15,'rgba(3,8,22,.4)',20],[0,0,'#5e1117',18],[-1,-1.5,'#d8362f',14],[-4,-5,'#ff9a86',4]]){c.strokeStyle=q;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();A1.forEach(([x,y],i)=>i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy));c.stroke()}},{z:30});wire.o.order=33;
 const all=[back,bench,gel,root,lip,file,hot,ring,rg,loose,glass,mg,wire];
 for(const n of all){n.t0=Math.max(n.t0,t0);n.t1=t1+.62}
 // the bench rises as the measuring mat drops away
 mg.set(-1,{y:MY+70,rot:-5}).to(t0+.3,{y:MY,rot:2.2},.62,'spring');S.sfx(t0+.42,'thud',.5);
 S.cam.to(t0,{x:0,y:0,s:1},.3,'out').to(at('b8','find')-.3,{x:-14,y:20,s:1.04},1.3,'io').to(tov-.3,{x:-3,y:30,s:1.055},.8,'io');
 S.P8={all,mg,t1};band(all,20);
}

// ===== 9. A drawer of extracted teeth. Then a patient, a flash, and the film that catches the mistake. =====
{const t0=B.b9.t0-.3,tP=at('b9','patients')-.44,tR=at('b9','radiograph')-.12,tE=at('b9','errors')-.2,t1=B.b10.t0;
 // --- the collector's drawer ---
 const CWd=352,CHt=368,cxs=[-166,186,538,890,1242],cys=[796,1166],dr=S.group({z:36,order:36}),wells=[];for(const y of cys)for(const x of cxs)wells.push(G.rrect(x-CWd/2+15,y-CHt/2+15,CWd-30,CHt-30,20)[0]);
 const wood=S.paper(rectS(-420,440,1500,1560),{color:'#6e4128',to:'#341a10',lift:40,thick:10,rough:.3,plies:0,res:.95,tex:.6,rim:1.5,paint:c=>{const r=rng(31),L=[],H=[];for(let i=0;i<210;i++){const y=lerp(440,1560,r()),x=lerp(-420,1100,r()),n=noise1(i+7);const p=[...Array(22)].map((_,j)=>[x+j*22,y+n(j/6)*8]);(i%3?L:H).push(p)}M.lines(c,L,{color:'#1d0c06',w:2.2,a:.5,taper:.4});M.lines(c,H,{color:'#c08450',w:1.5,a:.34,taper:.4});
   for(const q of wells){M.hole(c,[q],{color:'#f1e2c1',to:'#c9ad7c',depth:20,rough:.3,lip:'rgba(224,176,120,.6)'});const b=G.bbox([q]);c.save();T.trace(c,[q]);c.clip();const S1=[];for(let i=0;i<150;i++){const x=b.x+r()*b.w,y=b.y+r()*b.h,a=r()*3;S1.push([[x,y],[x+Math.cos(a)*9,y+Math.sin(a)*9]])}M.lines(c,S1,{color:'#8d6c3c',w:1.1,a:.28});c.restore()}
   for(const q of wells){const b=G.bbox([q]),x=b.x+b.w/2,y=b.y-15;M.cut(c,G.rrect(x-66,y-12,132,25,6),{color:'#f2c65a',to:'#9a6316',lift:4,rough:.1,rim:1.4});M.cut(c,rectS(x-50,y-7,x+50,y+8),{color:'#fffaf0',to:'#e9d9b4',lift:0,rough:.2});M.lines(c,[[[x-40,y+1],[x+34,y+1]]],{color:'#4a372a',w:3,a:.7});for(const s of[-1,1])pit(c,G.ellipse(x+s*58,y,3.2,3.2),'#4a2c06')}
   c.fillStyle=rgd(c,520,900,120,860,[[0,'rgba(255,226,170,.22)'],[1,'rgba(12,4,2,.6)']]);c.fillRect(-420,440,1920,1120)}});dr.add(wood);
 const kinds=[['premolar',14],['lowerMolar',-9],['incisor',11],['upperMolar',7],['premolar',-13],['incisor',-16],['premolar',9],['lowerMolar',13],['premolar',-12],['upperMolar',-8]];
 let pick9;kinds.forEach(([kind,rot],i)=>{const x=cxs[i%5],y=cys[Math.floor(i/5)]-10;if(x<-100||x>1180)return;const n=K.tooth(S,{kind,x,y,s:.48,cut:false,z:0});n.set(-1,{rot:rot+7,x:x+13}).to(t0+.5+(i%5)*.03,{rot,x},.6,'spring');dr.add(n);if(i===7)pick9=n});
 // one tooth is lifted out: this is what the numbers were measured on
 const tq=at('b9','comes')-.08,tg=at('b9','extracted')-.1,HX=cxs[2],HY=cys[1]-10,dusk=S.dyn((c,t)=>{const u=ramp(t,tg+.08,.5,'io');if(u<=0)return;c.fillStyle=`rgba(14,5,2,${.5*u})`;c.fillRect(-420,440,1920,1120);pool(c,HX+40,1130,330,290,.5*u)});dr.add(dusk);
 const hero=S.group({x:HX,y:HY,z:60,s:.48,rot:13,order:44.3}),big9=K.tooth(S,{kind:'lowerMolar',x:0,y:0,s:1,cut:false,z:0});hero.add(big9);
 // extraction forceps: two crossed halves of polished steel turning on one screw
 const plier=S.group({}),halfP=s=>{const P=[[84*s,-1500],[98*s,-1160],[70*s,-820],[14*s,-560],[-58*s,-468],[-166*s,-390],[-232*s,-286],[-230*s,-176],[-182*s,-84],[-134*s,-44]],W9=u=>u<.6?lerp(52,76,u/.6):u<.88?lerp(76,44,(u-.6)/.28):lerp(44,5,Math.pow((u-.88)/.12,1.25)),q=smooth(P);
  return lit.free(S,[-300,-1520,300,20],c=>{lit.cut(c,G.strip(P,W9),{color:'#dfe7f1',to:'#73849f',lift:0,th:13,rough:.2});c.save();T.trace(c,G.strip(P,W9));c.clip();const side=(o,col,w,a)=>M.lines(c,[q.map(([x,y],i)=>{const a0=q[Math.max(0,i-1)],b0=q[Math.min(q.length-1,i+1)],d=Math.hypot(b0[0]-a0[0],b0[1]-a0[1])||1,u=i/(q.length-1);return[x-(b0[1]-a0[1])/d*W9(u)*o,y+(b0[0]-a0[0])/d*W9(u)*o]})],{color:col,w,a});
   side(.34*s,'#2c3b58',15,.55);side(.12*s,'#5b6d8c',9,.4);side(-.2*s,'#ffffff',12,.95);side(-.38*s,'#a9b8cf',5,.7);
   const K1=[];for(let y=-1480;y<-860;y+=15)K1.push([[-10*s,y],[160*s,y+22]],[[160*s,y],[-10*s,y+22]]);M.lines(c,K1,{color:'#22304c',w:2.6,a:.5});c.restore()},{x:0,y:0,px:0,py:-545,lift:20})};
 const jawA=halfP(1),jawB=halfP(-1),screw=lit.free(S,[-60,-610,60,-485],c=>{lit.cut(c,G.ellipse(0,-545,44,44),{color:'#f3f7fc',to:'#7e8fab',lift:0,th:8,rough:0});lit.cut(c,G.ellipse(0,-545,27,27),{color:'#cfdae8',to:'#8797b2',lift:2,th:2,rough:0});M.lines(c,[[[-17,-555],[17,-535]]],{color:'#25334f',w:7,a:.9})},{lift:8});
 for(const n of[jawA,jawB,screw])plier.add(n);hero.add(plier);jawA.set(-1,{rot:9}).to(tg-.06,{rot:0},.13,'in');jawB.set(-1,{rot:-9}).to(tg-.06,{rot:0},.13,'in');
 pick9.t1=tq;hero.t0=tq;plier.from(tq,{y:'-=1500'},.36,'out');
 hero.to(tg+.09,{x:532,y:1002,s:1.0,rot:-4},.62,'back').to(tP-.02,{y:'-=1120',rot:-12},.5,'in');hero.t1=tP+.52;S.sfx(tq,'slide',.5);S.sfx(tg+.05,'snip',.7);S.sfx(tg+.12,'whoosh',.5);
 // the cabinet the drawer came out of, dark and close
 const forc=S.paper(rectS(1022,430,1420,1560),{color:'#3a1f13',to:'#150906',lift:46,thick:16,z:86,order:45,rough:.3,plies:0,res:.7,rim:1.6,paint:c=>{const r=rng(3),L=[];for(let i=0;i<60;i++){const x=lerp(1022,1400,r()),n=noise1(i+3);L.push([...Array(20)].map((_,j)=>[x+n(j/5)*7,430+j*60]))}M.lines(c,L,{color:'#0a0302',w:2.4,a:.6});M.lines(c,[[[1034,430],[1034,1560]]],{color:'#d9a339',w:4,a:.85});for(const y of[700,1000,1300]){M.cut(c,G.ellipse(1062,y,13,13),{color:'#ffe08a',to:'#a86f17',lift:4,rough:0,rim:1.3});M.lines(c,[[[1055,y-5],[1069,y+5]]],{color:'#4a300a',w:3.4,a:.9})}}});
 for(const n of[dr,forc]){n.t0=t0}
 dr.from(t0,{x:1500},.7,'soft').to(tP,{x:1560},.6,'in');forc.from(t0-.02,{x:'+=420'},.4,'soft').to(tP+.12,{x:'+=420'},.45,'in');S.sfx(t0,'slide',.9);S.sfx(t0+.6,'thud',.6);S.sfx(tP,'slide',.8);
 for(const v of S.P8.all)if(v!==S.P8.mg)v.t1=t0+.7;S.P8.mg.to(t0+.72,{x:958,y:906,s:.36,rot:-2},.01,'lin');S.P8.mg.o.order=34;S.P8.mg.t1=B.b10.t0+.02;dr.t1=tP+.6;forc.t1=tP+.55;
 // --- the operatory ---
 const room=S.paper(rectS(-240,430,1320,1560),{color:'#2b4c86',to:'#0d1a3a',z:-120,s:1.1,shadow:0,thick:0,rim:0,rough:0,plies:0,res:.8,tex:.8,paint:c=>{for(let i=0;i<11;i++){const x=-220+i*150;M.cut(c,rectS(x,430,x+137,1300),{color:i%2?'#2f5594':'#284a85',to:'#122550',lift:5,rough:.2,rim:.9})}
   M.hole(c,G.rrect(690,560,340,300,24),{color:'#ffe6ab',to:'#e8a750',depth:14,rough:.2});M.lines(c,[[[860,560],[860,860]],[[690,712],[1030,712]]],{color:'#1b3266',w:13,a:1});c.fillStyle=rgd(c,850,760,30,560,[[0,'rgba(255,222,150,.5)'],[1,'rgba(255,200,120,0)']]);c.fillRect(-240,430,1560,1130);c.fillStyle=lg(c,0,900,0,1500,[[0,'rgba(4,8,26,0)'],[1,'rgba(4,8,26,.7)']]);c.fillRect(-240,900,1560,660)}});
 const chair=S.paper(G.rrect(-230,-420,460,900,110),{x:772,y:1180,color:'#33589a',to:'#152a58',lift:26,thick:12,z:-30,rough:.5,plies:0,res:.8,rim:1.6,paint:c=>{for(const x of[-140,-70,0,70,140])M.lines(c,[[[x,-400],[x*1.06,470]]],{color:'#0c1a3c',w:3,a:.6,emboss:.4});M.cut(c,G.rrect(-120,-448,240,140,60),{color:'#3f69b2',to:'#1c3570',lift:10,rough:.4})}});
 const pat=K.person(S,{x:772,y:1452,s:1.14,z:-8,role:'patient',skin:'tan',hair:'short',hairColor:'brown',mood:'calm',pose:'rest'});
 // tube head: the cone points at the cheek
 const tube=lit.free(S,[-260,-190,360,190],c=>{lit.cut(c,G.strip([[150,-20],[360,-150]],64),{color:'#c4d0e2',to:'#66789a',lift:0,th:8,rough:.2});lit.cut(c,G.rrect(-30,-128,262,250,70),{color:'#f7f9fc',to:'#a4b3ca',lift:6,th:12,rough:.3});lit.cut(c,G.rrect(-2,-96,204,186,48),{color:'#e6edf6',to:'#b9c6da',lift:3,th:2,rough:.2});lit.cut(c,G.rrect(60,-34,110,62,16),{color:'#2a54a0',to:'#162f66',lift:3,th:2,rough:.1});lit.cut(c,[[[-26,-84],[-206,-62],[-206,58],[-26,80]]],{color:'#8fa0bf',to:'#33456b',lift:5,th:8,cyl:'y',rough:.2});lit.cut(c,G.rrect(-222,-70,24,138,8),{color:'#dbe5f2',to:'#64769a',lift:3,th:4,rough:.1})},{x:1122,y:976,rot:7,lift:34,z:18});tube.o.order=18;
 // the bracket table in front of the patient, the meter on it
 const tray=S.paper(G.rrect(600,1243,700,32,12),{color:'#c9d5e6',to:'#66799b',lift:20,thick:12,z:26,rough:.2,plies:0,rim:1.6,paint:c=>M.foil(c,600,1243,700,32,{angle:-20,a:.4})});tray.o.order=30;
 for(const n of[room,chair,pat,tube,tray])n.t0=tP-.02;
 pat.nod(tR+.5,-5,.5);pat.mood(tE-.1,'worried');
 tube.from(tP+.25,{x:'+=420',y:'-=170'},.7,'soft');
 // the flash
 const flash=S.dyn((c,t)=>{const a=clamp((t-tR)/.05)*(1-clamp((t-tR-.09)/.34));if(a<=0)return;c.fillStyle=`rgba(236,246,255,${.86*a})`;c.fillRect(-300,300,1700,1400)},{z:60});flash.o.order=43;S.sfx(tR,'tick',.9);S.sfx(tR+.03,'whoosh',.4);
 // --- the check film: the file is clearly long ---
 const FG={x0:-262,y0:-350,x1:262,y1:326,ax:-8,ty:96,k:1.08,mark:168,seed:11,big:64},film=S.group({x:300,y:972,z:44,rot:-3.5,px:0,py:0});film.o.order=44;const card=filmCard({},{...FG,file:false},{res:2.2});film.add(card);
 const fk=FG.k,Ff=(m)=>d=>[FG.ax,FG.ty+m*fk+d,Math.PI/2];
 const F9=S.dyn((c,t)=>{c.save();T.trace(c,G.rrect(FG.x0,FG.y0,FG.x1-FG.x0,FG.y1-FG.y0,24));c.clip();const m=S.P9m(t),on=ramp(t,tE,.2,'out')*(m>0?1:0);layFile(c,Ff(m),0,900,q=>fileHW(q/fk)*fk,{kind:'film',sh:.6,fine:.7,step:3});if(on>0&&m>0){c.save();c.globalAlpha*=on;c.beginPath();c.rect(-300,FG.ty,600,500);c.clip();layFile(c,Ff(m),0,m*fk+8,q=>fileHW(q/fk)*fk,{kind:'red',red:'red',sh:0,fine:.7,step:3});c.restore()}c.restore()});film.add(F9);
 const r9=goldRing(74,17,{x:FG.ax,y:FG.ty+FG.mark*fk*.62,lift:14});film.add(r9);r9.from(tE,{s:2.6,a:0},.34,'in').to(tE+.34,{s:1.12},.09,'out').to(tE+.43,{s:1},.45,'spring');S.sfx(tE+.3,'snip',.6);S.sfx(tE+.36,'pop',.6);
 const l9=S.tag('too long',{x:FG.ax+4,y:FG.ty-116,size:46,color:'red',ink:'white'}).from(tE+.42,{s:.4,a:0},.35,'back');film.add(l9);S.sfx(tE+.42,'pop',.4);
 S.P9m=t=>FG.mark;film.t0=tR+.05;film.from(tR+.06,{x:760,y:960,s:.12,rot:14},.62,'soft');
 S.cam.to(t0,{x:0,y:0,s:1},.3,'out').to(t0+.7,{x:14,y:8,s:1.03},1.8,'sine').to(tP+.02,{x:234,y:34,s:1.28},.5,'io').to(tP+.55,{x:240,y:30,s:1.32},.8,'sine').to(tR+.03,{x:0,y:0,s:1},.1,'lin').to(tE,{x:-16,y:22,s:1.05},.8,'io');
 S.P9={film,card,FG,F9,r9,l9,room:[room,chair,pat,tube,flash,tray],t1};
}

// ===== 10. Inside the foramen. Find it, then stop just inside. The film stands by as the check. =====
{const t0=B.b10.t0-.3,tS=at('b10','subtract'),tF=at('b10','film'),tO=at('b10','Find')-.32,tG=at('b10','foramen')-.1,tI=at('b10','stop')-.05,tE=at('b10','inside')+.12,{film,FG,r9,l9}=S.P9,k=3.7,FXp=668,FYp=1012,g=rootGeo(k,FXp-FX*k,FYp-FY*k),[fx,fy]=g.fo;
 // --- the film fills the stage: one fixed millimetre is taken off ---
 const Z=2.2,zx=540+8*Z,zy=1236-FG.ty*Z;film.to(t0,{x:zx,y:zy,s:Z,rot:0},.55,'io');S.sfx(t0,'whoosh',.5);for(const n of[r9,l9])n.exit(t0-.02,{a:0,s:.6},.2);
 const m1=-150,back=-88;S.P9m=t=>lerp(lerp(FG.mark,m1,ramp(t,tS-.22,.5,'io')),back,ramp(t,tO,.4,'io'));S.sfx(tS-.2,'slide',.5);
 const gap=S.dyn((c,t)=>{const p=ramp(t,tS+.06,.35,'back')*(1-ramp(t,tF+.02,.22,'in'));if(p<=.02)return;const y0=FG.ty+m1*FG.k,x=FG.ax+44;goldLine(c,ibar(x,y0,lerp(y0,FG.ty,p),13),4.4)});film.add(gap);
 const tab=lit.free(S,[-250,-110,260,120],c=>{lit.cut(c,G.rrect(-232,-88,464,176,40),{color:'#3f73c4',to:'#1b3f86',lift:0,th:12,rough:.5});c.save();c.globalCompositeOperation='source-atop';M.lines(c,[G.rrect(-216,-72,432,144,30)[0]],{color:'#cfe0fb',w:3,a:.7});c.restore();lit.txt(c,'−1 mm',0,44,122,{color:'#ffffff',w:800})},{x:806,y:1056,rot:-4,lift:26,z:60});tab.o.order=46-.5;
 tab.from(tS+.1,{s:1.7,a:0,rot:7},.34,'in').to(tS+.44,{s:.97},.08,'out').to(tS+.52,{s:1},.3,'spring').to(tF-.12,{rot:-9,y:'-=22'},.16,'out').to(tF+.04,{y:'+=760',x:'+=60',rot:38},.6,'in');tab.t1=tF+.7;S.sfx(tS+.42,'thud',.6);S.sfx(tF,'tear',.7);S.sfx(tF+.5,'drop',.5);
 // --- underneath: the opening itself, 0.27 mm to the hand's breadth ---
 const x0=-150,y0=430,x1=1230,y1=1540,o=dense(g.out[0],7),n=nrm(o),seen=(x,y,m=60)=>x>x0-m&&x<x1+m&&y>y0-m&&y<y1+m,P=21*k,edge=off(g.out,P)[0];
 const deep=S.paper(rectS(x0,y0,x1,y1),{color:'#5c2118',to:'#1f0b0b',z:-120,s:1.08,shadow:0,thick:0,rim:0,rough:0,plies:0,res:.7,tex:.5,paint:c=>{const r=rng(3);c.fillStyle=rgd(c,980,1160,30,560,[[0,'rgba(226,104,66,.6)'],[1,'rgba(40,8,10,0)']]);c.fillRect(x0,y0,x1-x0,y1-y0);for(let i=0;i<160;i++){const x=lerp(620,1230,r()),y=lerp(500,1500,r()),q=16+r()*26;c.fillStyle=r()>.4?'rgba(240,170,96,.24)':'rgba(190,48,44,.26)';c.beginPath();c.ellipse(x,y,q,q*.84,r()*3,0,7);c.fill();c.strokeStyle='rgba(255,224,176,.16)';c.lineWidth=2;c.stroke()}for(let i=0;i<4;i++)M.vessels(c,{from:[790+i*130,i%2?480:1520],dir:i%2?80:-80,len:420,w:19,color:i%2?'#a3282a':'#3c5b9e',seed:i+2,depth:2,a:.9})}});
 // bone: thick plates with real openings, lamina dura, then the ligament space
 const din=(x,y)=>{const q=near(edge,[x,y]);return inside([edge],x,y)?-1:Math.hypot(q[0]-x,q[1]-y)},cells=foam({x0:520,y0:470,x1:1240,y1:1540,seed:9,size:(x,y)=>{const d=din(x,y);return d<96?0:lerp(110,190,clamp((d-96)/220))},strut:36,tries:1500});
 const bone=S.paper([rectS(x0,y0,x1,y1)[0],...cells],{color:'#f0d6a4',to:'#b78649',z:0,lift:26,thick:10,plies:0,rough:.6,rim:1.7,res:1,tex:.4,paint:c=>{const r=rng(5);c.fillStyle=rgd(c,fx+120,fy,60,560,[[0,'rgba(255,246,214,.5)'],[1,'rgba(80,38,14,.34)']]);c.fillRect(x0,y0,x1-x0,y1-y0);
   for(const q of cells)M.lines(c,[13,24].map(d=>{const s=G.offset([q],d)[0];return[...s,s[0]]}),{color:'#8a5a28',w:1.8,a:.3});
   for(let i=0;i<120;i++){const x=lerp(620,1230,r()),y=lerp(480,1520,r());if(din(x,y)<60)continue;const a=r()*3;M.hole(c,G.ellipse(x,y,7.5,3.6).map(p=>p.map(([X,Y])=>[x+(X-x)*Math.cos(a)-(Y-y)*Math.sin(a),y+(X-x)*Math.sin(a)+(Y-y)*Math.cos(a)])),{color:'#6b3a18',depth:2.5,rough:0});M.lines(c,[...Array(5)].map((_,j)=>{const b=j/5*TAU+a;return[[x+Math.cos(b)*6,y+Math.sin(b)*4],[x+Math.cos(b)*15,y+Math.sin(b)*12]]}),{color:'#7c4a20',w:1.2,a:.45})}
   [[66,'#dcb67a','#b98a4c',13],[42,'#f1dbae','#dab87e',11],[20,'#fff4d6','#ecd3a2',10]].forEach(([d,a,b,l])=>M.cut(c,off(g.out,P+d,3),{color:a,to:b,lift:l,rough:1.2,rim:1.8}));M.hole(c,[edge],{color:'#8d3b32',to:'#40161a',depth:17,rough:.6})}});
 // ligament: thick ropes from the bone to the root, cells and small vessels between
 const pdl=S.paper(rectS(x0,y0,x1,y1),{color:'#fff',z:1,thick:0,rim:0,rough:0,plies:0,tex:0,lit:0,shadow:0,print:true,res:1,paint:c=>{c.globalCompositeOperation='source-over';c.clearRect(x0-60,y0-60,x1-x0+120,y1-y0+120);const r=rng(6),A1=[],B1=[];o.forEach((v,i)=>{if(!seen(v[0],v[1],120)||Math.hypot(v[0]-fx,v[1]-fy)<96)return;for(let q=0;q<3;q++){const t=(v[1]<fy?-1:.4)*(34+r()*36),e=[v[0]+n[i][0]*(P+16),v[1]+n[i][1]*(P+16)+t],s=[v[0]-n[i][0]*14+(r()-.5)*9,v[1]-n[i][1]*14+(r()-.5)*9],b=(r()-.5)*16,p=[...Array(9)].map((_,j)=>{const u=j/8;return[lerp(s[0],e[0],u)+Math.sin(u*Math.PI)*b,lerp(s[1],e[1],u)+Math.sin(u*Math.PI)*b*.5]});(q?A1:B1).push([p,7+r()*7,['#f2b196','#e79a80','#d97f69','#f6c6a8','#c9604f'][Math.floor(r()*5)]])}});ropes(c,B1,3);
   for(let i=0;i<60;i++){const j=Math.floor(r()*o.length),v=o[j],d=P*(.25+r()*.5),x=v[0]+n[j][0]*d,y=v[1]+n[j][1]*d;if(!seen(x,y)||Math.hypot(x-fx,y-fy)<150)continue;const red=r()>.4;bead(c,G.ellipse(x,y,12+r()*5,12+r()*5),red?'#d8433f':'#4a71bb',red?'#7d1a20':'#223c74',5)}ropes(c,A1.filter(()=>r()>.3),5)}});pdl.o.order=.5;
 // the root: cementum in its yearly lines with its cells, dentin with its tubules, the canal
 const root=S.paper(g.out,{color:'#c79a5c',z:2,lift:14,thick:8,rim:1.6,res:1.1,plies:0,tex:.4,rough:1.2,paint:c=>{const r=rng(8),D=y=>k*lerp(12,30,Math.pow(clamp((y-g.ty)/k/330+1),1.5)),den=soft(o.map((v,i)=>[v[0]-n[i][0]*D(v[1]),v[1]-n[i][1]*D(v[1])]),4),ring1=u=>soft(o.map((v,i)=>[v[0]-n[i][0]*D(v[1])*u,v[1]-n[i][1]*D(v[1])*u]),3);
   c.fillStyle=lg(c,x0,y0,x1,y1,[[0,'#e6c68e'],[1,'#a87a45']]);c.fillRect(x0-60,y0-60,x1-x0+120,y1-y0+500);
   [[.16,'#dbb780','#b58a50'],[.34,'#cfa86d','#a87b42'],[.52,'#dcb982','#b78c52'],[.7,'#cba267','#a2743b'],[.86,'#dab57c','#b1854a']].forEach(([u,a,b])=>M.hole(c,[ring1(u)],{color:a,to:b,depth:6,rough:1,lip:'rgba(255,240,206,.7)'}));
   for(let i=0;i<900;i++){const j=Math.floor(r()*o.length),v=o[j],d=D(v[1])*(.1+r()*.82),x=v[0]-n[j][0]*d,y=v[1]-n[j][1]*d;if(!seen(x,y,0)||i%3)continue;const a=Math.atan2(n[j][1],n[j][0])+1.57;M.lines(c,[...Array(7)].map((_,q)=>{const b=a+.45+q/7*TAU,l=11+r()*13;return[[x,y],[x+Math.cos(b)*l*.6,y+Math.sin(b)*l*.5],[x+Math.cos(b+.3)*l,y+Math.sin(b+.3)*l]]}),{color:'#5c3312',w:1.7,a:.6,taper:.3});pit(c,G.ellipse(x,y,6.4,4.6),'#3c1d0c')}
   M.hole(c,[den],{color:'#fbe8bf',to:'#e3b871',depth:15,rough:1,lip:'rgba(255,248,226,.85)'});
   const can=g.can(0,30),cd=dense(can[0],6),dq=dense(den,9),dn=dq.map(v=>near(cd,v)),ct=t=>between(dq,dn,t,10);
   [[.2,'#f4d9a2','#dcae66'],[.42,'#ecca8e','#d09d57'],[.64,'#e1b87a','#c08a4a'],[.84,'#d3a565','#aa7638']].forEach(([t,a,b])=>M.hole(c,[ct(t)],{color:a,to:b,depth:13,rough:1.2,lip:'rgba(255,244,214,.85)'}));
   const tb=dense(den,12).filter(v=>seen(v[0],v[1],900)),La=[],Lb=[];tb.forEach((v,i)=>{const q=near(cd,v),dx=v[0]-q[0],dy=v[1]-q[1],d=Math.hypot(dx,dy);if(d<30)return;const p=[...Array(16)].map((_,j)=>{const u=.02+j/15*.96,a=Math.sin(u*TAU*1.2)*d*.03+Math.sin(u*31+i)*2;return[q[0]+dx*u-dy/d*a,q[1]+dy*u+dx/d*a]});(i%2?La:Lb).push(p)});
   M.lines(c,La,{color:'#74441a',w:4,a:.4,taper:.4});M.lines(c,Lb,{color:'#fff6da',w:3.2,a:.55,taper:.4});
   M.cut(c,g.can(11*k*.7,30),{color:'#fff3d6',to:'#eccf98',lift:12,rough:.8,rim:2});
   M.hole(c,can,{color:'#6a271c',to:'#2c0f0d',depth:26,rough:.5});
   // shreds of pulp along the walls
   const L=[],R=[];for(let d=-420;d<-26;d+=2.6){const p=g.F(d*k),h=g.HW(d)*k,N=[-Math.sin(p[2]),Math.cos(p[2])];for(const[s,Q]of[[1,L],[-1,R]]){const l=h*(.10+.22*r());Q.push([[p[0]+N[0]*h*s,p[1]+N[1]*h*s],[p[0]+N[0]*(h-l*.6)*s,p[1]+N[1]*(h-l*.6)*s+7],[p[0]+N[0]*(h-l)*s+(r()-.5)*8,p[1]+N[1]*(h-l)*s+13]])}}M.lines(c,[...L,...R].filter((_,i)=>i%2),{color:'#c7463f',w:7,a:.9,taper:.4});M.lines(c,[...L,...R].filter((_,i)=>!(i%2)),{color:'#ec937b',w:5,a:.8,taper:.4});
   c.fillStyle=rgd(c,fx-160,fy-120,80,760,[[0,'rgba(255,246,214,.3)'],[.5,'rgba(255,240,205,0)'],[1,'rgba(50,18,6,.5)']]);c.fillRect(x0-60,y0-60,x1-x0+120,y1-y0+120)}});root.o.order=1;
 // vessels and nerve come in beside the tip, out of the way
 const bn=[['#3f63ad','#b9d0fb',30,[[fx-6,fy+2],[fx+74,fy+62],[fx+180,fy+120],[fx+262,fy+220],[fx+318,fy+344],[fx+390,fy+470]]],['#d9382f','#ffd2bd',26,[[fx-22,fy+14],[fx+44,fy+84],[fx+134,fy+160],[fx+204,fy+262],[fx+252,fy+380],[fx+300,fy+500]]],['#f0bf4c','#fff6cf',15,[[fx+4,fy-8],[fx+100,fy+42],[fx+206,fy+92],[fx+306,fy+176],[fx+380,fy+300],[fx+470,fy+420]]]].map(([col,hi,w,p],i)=>S.paper(G.strip(p,u=>w*(.7+.5*u)*clamp(.2+u*7)),{color:col,to:mix(col,'ink',.34),z:3+i,lift:13,thick:3,rim:1.2,plies:0,rough:.5,res:1.05,paint:c=>{const q=smooth(p);M.lines(c,[q.map(([x,y])=>[x-w*.2,y-w*.16])],{color:hi,w:w*.2,a:.85,taper:.2});M.lines(c,[q.map(([x,y])=>[x+w*.24,y+w*.2])],{color:'#1a0610',w:w*.26,a:.3,taper:.1})}}));
 // the file: down to the plane of the foramen, then a breath back
 const ST=-24,tip=t=>lerp(lerp(-300,16,ramp(t,tO+.1,tG-tO-.02,'io')),ST,ramp(t,tI,tE-tI,'io'));
 const file=S.dyn((c,t)=>{const u=tip(t);layFile(c,g.F,u*k,1100,q=>fileHW(q/k)*k,{spin:t<tO+.1?0:u*k*.5,step:6,redFrom:0});},{z:6});
 const heat=S.glow({x:fx,y:fy,r:230,color:'#ff5a3c',a:0,z:0});heat.o.order=5.5;heat.to(tG-.12,{a:.5},.2,'out').to(tI+.1,{a:0},tE-tI,'io');
 const calm=S.glow({x:fx,y:fy,r:360,color:'#ffd666',a:0,z:0});calm.o.order=5.4;calm.to(tE-.1,{a:.2},.4,'out');
 const hoop=goldHoop(fx,fy,SIDE.ang(0),112,40,25);hoop.far.o.order=5.8;hoop.near.o.order=12;for(const h of[hoop.far,hoop.near])h.from(tG-.1,{s:2.6,a:0},.36,'in').to(tG+.26,{s:1.1},.1,'out').to(tG+.36,{s:1},.45,'spring').to(tE-.04,{s:1.06},.12,'out').to(tE+.08,{s:1},.4,'spring');S.sfx(tG+.22,'snip',.6);S.sfx(tG+.28,'pop',.7);S.sfx(tI,'slide',.35);S.sfx(tE,'tick',.7);
 // --- the film steps aside: it looks short again, and it stays as the check ---
 const f=.55,fX=168,tp=g.F(ST*k)[1],fY=tp-(FG.ty+back*FG.k)*f;film.to(tO,{x:fX,y:fY,s:f,rot:0},.62,'io');film.t1=1e9;S.sfx(tO,'whoosh',.6);
 const level=S.dyn((c,t)=>{const p=ramp(t,tE+.05,.4,'io');if(p<=0)return;const a=fX+(FG.ax+20)*f,b=g.F(ST*k)[0]-52;for(const[d,q,w]of[[3,'rgba(20,8,4,.55)',7],[0,'#ffdf87',4.4]]){c.strokeStyle=q;c.lineWidth=w;c.lineCap='round';c.setLineDash([15,13]);c.beginPath();c.moveTo(a,tp+d);c.lineTo(lerp(a,b,p),tp+d);c.stroke()}c.setLineDash([])},{z:44});level.o.order=44.5;
 // three names, that is all
 const lead=(p,t)=>S.dyn((c,u)=>{const q=ramp(u,t,.3,'out');if(q<=0)return;const[a,b]=p,e=[lerp(a[0],b[0],q),lerp(a[1],b[1],q)];for(const[d,s,w]of[[3,'rgba(10,4,8,.5)',7],[0,'#ffdf87',4.4]]){c.strokeStyle=s;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]+d);c.lineTo(e[0],e[1]+d);c.stroke()}},{z:12,order:12.5}),
 l1=lead([[fx+102,fy-66],[fx+190,fy-170]],tG+.42),n1=S.tag('foramen',{x:fx+246,y:fy-206,size:50,z:13}).from(tG+.5,{s:.4,a:0},.35,'back'),
 n2=S.tag('file stops here',{x:0,y:0,size:46,color:'cream',z:13}),n3=S.tag('check film',{x:0,y:0,size:40,color:'cream',z:45});
 n2.set(-1,{x:476,y:1246}).from(tE+.1,{s:.4,a:0},.35,'back');const l2=lead([[g.F((ST-8)*k)[0]-34,g.F((ST-8)*k)[1]+18],[470,1202]],tE+.02);n3.o.order=45;n3.set(-1,{x:fX,y:fY-FG.y1*f*0+(FG.y1)*f+6}).from(tE+.42,{s:.4,a:0},.35,'back');S.sfx(tG+.5,'pop',.4);S.sfx(tE+.1,'pop',.5);S.sfx(tE+.42,'pop',.4);
 const all=[deep,bone,pdl,root,...bn,file];for(const v of all)v.t0=tO-.03;for(const v of S.P9.room)v.t1=t0+.6;
 S.cam.to(t0,{x:0,y:0,s:1},.5,'io').to(tO,{x:0,y:0,s:1.07},.02,'lin').to(tO+.04,{x:0,y:0,s:1},1.1,'out').to(tI,{x:0,y:0,s:1.02},1.2,'sine');
 S.headline('b10',{text:'Stop just\ninside'});
}

};
