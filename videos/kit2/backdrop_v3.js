// Lightbox paper relief behind, under and around the art: header plies round the gold light, soft depth planes, a cut-open ground, dark foreground framing.
// Switched on by theatre.js (KIT_ART=backdrop.js). Six designs per zone (header, middle, ground), mixed by S.seed.
// S.opts.backdrop=0..5 picks one design for all zones, or [header,middle,ground]. S.opts.glowAt=[x,y] moves the pool of light. S.opts.frame=false drops the foreground.
const P=require('./paper.js'),{G,mix,rng,noise1,lerp,clamp,createCanvas}=P,W=1080,H=1920,LO=+(process.env.KIT_LO||1),TAU=Math.PI*2;

// Night: the same relief, re-lit by brightness. The header goes to navy, the ground under the captions to gold.
const NIGHT=process.env.KIT_LOOK!=='bronze',RAMPS={navy:[[0,'#060c1f'],[.12,'#0f1a36'],[.3,'#182b55'],[.5,'#24468a'],[.72,'#3f73c4'],[1,'#a9c8f2']],gold:[[0,'#7a4e12'],[.05,'#b5801f'],[.12,'#dda62f'],[.22,'#f0bb42'],[.4,'#f7cd62'],[1,'#fff0bd']]};
const relight=(b,k)=>{if(!NIGHT)return b;const R=RAMPS[k].map(([o,h])=>[o,...[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))]),lut=[...Array(256)].map((_,i)=>{const u=i/255;let j=1;while(R[j][0]<u)j++;const a=R[j-1],c=R[j],f=(u-a[0])/(c[0]-a[0]);return[1,2,3].map(q=>a[q]+(c[q]-a[q])*f)}),x=b.cv.getContext('2d'),w=b.cv.width,h=b.cv.height,im=x.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const v=lut[Math.min(255,Math.round(d[i]*.3+d[i+1]*.59+d[i+2]*.11))];d[i]=v[0];d[i+1]=v[1];d[i+2]=v[2]}x.putImageData(im,0,0);return b};
// ---------- bitmaps in screen units, and pieces of paper laid on them ----------
const mk=(x,y,w,h,res=1)=>{const r=res*LO,cv=createCanvas(Math.max(1,Math.ceil(w*r)),Math.max(1,Math.ceil(h*r))),c=cv.getContext('2d');c.scale(r,r);c.translate(-x,-y);c._r=r;return{cv,c,x,y,w,h,r}};
const put=(x,b,dx=0,dy=0)=>x.drawImage(b.cv,b.x+dx,b.y+dy,b.w,b.h);
const soft=(b,px)=>{const d=createCanvas(b.cv.width,b.cv.height),c=d.getContext('2d');c.filter=`blur(${px*b.r}px)`;c.drawImage(b.cv,0,0);return{...b,cv:d,c}};
const TX=(()=>{const n=384,cv=createCanvas(n,n),x=cv.getContext('2d'),im=x.createImageData(n,n),r=rng(77),lat=s=>{const q=[...Array(s*s)].map(()=>r());return(u,v)=>{const X=u*s,Y=v*s,i=X|0,j=Y|0,a=X-i,b=Y-j,h=(p,k)=>q[(p%s)+(k%s)*s];return lerp(lerp(h(i,j),h(i+1,j),a),lerp(h(i,j+1),h(i+1,j+1),a),b)}},A=lat(9),B=lat(64),C=lat(150);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n,v=j/n,k=(A(u,v)-.5)*.2+(B(u,v)-.5)*.3+(C(u,v)-.5)*.5+(r()-.5)*.5,o=(j*n+i)*4;im.data[o]=im.data[o+1]=im.data[o+2]=k>0?255:0;im.data[o+3]=Math.min(255,Math.abs(k)*120)}
 x.putImageData(im,0,0);x.lineWidth=1;for(let i=0;i<420;i++){const a=r()*TAU,X=r()*n,Y=r()*n,l=5+r()*16;x.strokeStyle=r()>.5?'rgba(255,255,255,.13)':'rgba(0,0,0,.10)';x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a)*l*.5+r()*5,Y+Math.sin(a)*l*.5+r()*5,X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke()}return cv})();
const grain=(b,a=.5)=>{const c=b.c||b.cv.getContext('2d');c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.globalAlpha=a;c.fillStyle=c.createPattern(TX,'repeat');c.fillRect(0,0,b.cv.width,b.cv.height);c.restore();return b};
const rg=(s,a,seed)=>!a?s:s.map((p,k)=>{const f=noise1(seed*31+k*7+1),o=[],n=p.length;let d=0;for(let i=0;i<n;i++){const A=p[i],B=p[(i+1)%n],L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<1e-6)continue;const m=Math.max(1,Math.min(160,Math.round(L/8))),nx=-(B[1]-A[1])/L,ny=(B[0]-A[0])/L;for(let j=0;j<m;j++){const t=j/m,v=(f((d+L*t)/38)+f((d+L*t)/9+50)*.4)*a;o.push([A[0]+(B[0]-A[0])*t+nx*v,A[1]+(B[1]-A[1])*t+ny*v])}d+=L}return o});
const path=(c,s,dx=0,dy=0,box)=>{c.beginPath();if(box)c.rect(-900,-900,3000,4000);for(const p of s){for(let i=0;i<p.length;i++)i?c.lineTo(p[i][0]+dx,p[i][1]+dy):c.moveTo(p[i][0]+dx,p[i][1]+dy);c.closePath()}};
const cast=(c,l,a,k=1)=>{const r=c._r;c.shadowColor=`rgba(3,5,16,${a})`;c.shadowBlur=l*1.7*r*k;c.shadowOffsetX=l*.5*r*k;c.shadowOffsetY=l*.88*r*k};
// a sheet on top: long shadow, contact shadow, cut edge, face, lit rim upper left, dark rim lower right
function ply(c,s,{fill,lift=8,sh=.5,rim=.3,rc='255,228,170',dark=.3,rw=1.5,th=0,edge='#1a1210',rough=1.2,seed=1,amb}={}){s=rg(s,rough,seed);c.save();c.fillStyle=fill;path(c,s);if(lift>0){if(lift>=9){c.shadowColor=`rgba(3,5,16,${sh*(amb??1)})`;c.shadowBlur=lift*2.1*c._r;c.shadowOffsetX=lift*.12*c._r;c.shadowOffsetY=0;c.fill('evenodd')}cast(c,lift,sh);c.fill('evenodd');if(lift>5){cast(c,lift,sh*.75,.22);c.fill('evenodd')}c.shadowColor='transparent'}
 if(th){c.fillStyle=edge;for(let i=th;i>0;i-=1){path(c,s,i*.5,i);c.fill('evenodd')}c.fillStyle=fill;path(c,s)}
 c.fill('evenodd');c.clip('evenodd');if(dark){c.fillStyle=`rgba(3,5,16,${dark})`;path(c,s,-rw*.8,-rw*1.1,1);c.fill('evenodd')}if(rim){c.fillStyle=`rgba(${rc},${rim})`;path(c,s,rw*.7,rw,1);c.fill('evenodd')}c.restore();return s}
// a window: what is below, the edge's shadow falling in, light on the far cut edge
function hole(c,s,{fill,depth=8,sh=.7,rim=.35,rc='150,185,240',rw=1.6,rough=1,seed=1,inside}={}){s=rg(s,rough,seed);c.save();path(c,s);c.clip('evenodd');if(fill){c.fillStyle=fill;c.fill('evenodd')}if(inside)inside(c);c.fillStyle='#04060f';cast(c,depth,sh);path(c,s,0,0,1);c.fill('evenodd');cast(c,depth,sh*.8,.3);c.fill('evenodd');c.shadowColor='transparent';if(rim){c.fillStyle=`rgba(${rc},${rim})`;path(c,s,-rw*.7,-rw,1);c.fill('evenodd')}c.restore();return s}
const line=(c,p,w,col,a=1)=>{c.save();c.globalAlpha*=a;c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();c.restore()};
const glow=(c,x,y,r,rgb,a,ry=r)=>{c.save();c.translate(x,y);c.scale(1,ry/r);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(.4,`rgba(${rgb},${a*.45})`);g.addColorStop(.75,`rgba(${rgb},${a*.1})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()};
const fade=(b,y0,y1,out)=>{const c=b.cv.getContext('2d');c.save();c.setTransform(b.r,0,0,b.r,-b.x*b.r,-b.y*b.r);c.globalCompositeOperation='destination-in';const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,out?'#000':'rgba(0,0,0,0)');g.addColorStop(1,out?'rgba(0,0,0,0)':'#000');c.fillStyle=g;c.fillRect(b.x-9,b.y-9,b.w+18,b.h+18);c.restore();return b};
const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],FULL=box(-300,-300,1700,2600);
// trabecular windows: Voronoi cells of a jittered grid, shrunk by half a strut, corners rounded
function cells(x0,y0,w,h,g,seed,{jit=.85,strut=14,ax=1,keep}={}){const r=rng(seed),nx=Math.ceil(w/g)+1,ny=Math.ceil(h/(g*ax))+1,S=[],out=[];for(let j=-1;j<=ny;j++)for(let i=-1;i<=nx;i++)S.push([x0+(i+.5+(r()-.5)*jit+(j&1?.3:0))*g,y0+(j+.5+(r()-.5)*jit)*g*ax]);
 for(const p of S){if(keep&&!keep(p))continue;let q=[[p[0]-2*g,p[1]-2*g],[p[0]+2*g,p[1]-2*g],[p[0]+2*g,p[1]+2*g],[p[0]-2*g,p[1]+2*g]];const st=strut*(.75+r()*.6);for(const o of S){const dx=o[0]-p[0],dy=o[1]-p[1],d=Math.hypot(dx,dy);if(!d||d>3.4*g)continue;const ux=dx/d,uy=dy/d,lim=d/2-st/2,f=v=>(v[0]-p[0])*ux+(v[1]-p[1])*uy-lim,n=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],fa=f(a),fb=f(b);if(fa<=0)n.push(a);if(fa*fb<0){const t=fa/(fa-fb);n.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}q=n;if(q.length<3)break}
  if(q.length<3)continue;for(let k=0;k<3;k++){const n=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];n.push([lerp(a[0],b[0],.25),lerp(a[1],b[1],.25)],[lerp(a[0],b[0],.75),lerp(a[1],b[1],.75)])}q=n}out.push({p,q})}return out}
const shrink=(q,p,k)=>q.map(([x,y])=>[p[0]+(x-p[0])*k,p[1]+(y-p[1])*k]);
const wave=(y,amp,seed,waves=2,tilt=0)=>{const f=noise1(seed);return x=>{const u=(x+60)/1200;return y+tilt*(u-.5)+amp*(Math.sin(u*waves*TAU+seed*1.7)*.55+f(u*waves*2.3+seed)*.6)}};
const below=(f,x0=-340,x1=1420,b=2100)=>{const p=[];for(let x=x0;x<=x1;x+=12)p.push([x,f(x)]);return[[...p,[x1,b],[x0,b]]]};
const above=(f,x0=-60,x1=1140,t=-200)=>{const p=[];for(let x=x0;x<=x1;x+=12)p.push([x,f(x)]);return[[...p,[x1,t],[x0,t]]]};
const curve=(f,x0=-60,x1=1140)=>{const p=[];for(let x=x0;x<=x1;x+=10)p.push([x,f(x)]);return p};

// ---------- header: a lightbox cut in gold and bronze; the light sits deep, the plies darken towards us ----------
const HB=[[0,'#e6ad43'],[.14,'#c98f3b'],[.36,'#9a682e'],[.62,'#6f4929'],[1,'#3d2a26']];
const gold=(c,gx,gy,k=0,r=1080)=>{const g=c.createRadialGradient(gx,gy,0,gx,gy,r);for(const[o,q]of HB)g.addColorStop(o,k<0?mix(q,'#140d10',-k):mix(q,'#ffe3a0',k));return g};
const pol=(x,y,a,r)=>[x+Math.cos(a)*r,y+Math.sin(a)*r];
const HEAD=[
 // 0 fan of fine rays, scalloped rosette on the light
 (c,x,y,sd)=>{const fan=(n,r0,r1,k,w,lift,seed,o={})=>{const q=rng(seed),a=q()*TAU;for(let i=0;i<n;i++){const d=TAU/n,A=a+i*d+(q()-.5)*d*.35,h=d*w*(.55+q()*.45)/2,R=r1*(.72+q()*.4);ply(c,[[pol(x,y,A-h*.55,r0),pol(x,y,A-h,R),pol(x,y,A,R+18),pol(x,y,A+h,R),pol(x,y,A+h*.55,r0)]],{fill:gold(c,x,y,k+(q()-.5)*.08),lift,sh:.42,rim:.22,dark:.2,rough:.6,seed:i+seed,...o})}};
  fan(22,40,1500,-.16,.95,12,sd+1);fan(34,90,1020,-.03,.62,9,sd+2);fan(46,150,640,.07,.42,6,sd+3);fan(54,190,520,.42,.07,2.5,sd+4,{rim:.5});
  for(const[R,n,k,l]of[[168,34,-.06,10],[128,28,.08,8],[88,22,.2,7]]){const p=[];for(let i=0;i<n*8;i++){const a=i/(n*8)*TAU;p.push(pol(x,y,a,R-9+13*Math.abs(Math.sin(a*n/2))))}ply(c,[p],{fill:gold(c,x,y,k-.05,900),lift:l,sh:.55,rim:.5,rough:.4,seed:n});for(let i=0;i<n;i++){const a=(i+.0)/n*TAU;line(c,[pol(x,y,a,R*.5),pol(x,y,a,R-10)],1.2,'#5a3410',.34);line(c,[pol(x+1,y+1.4,a,R*.5),pol(x+1,y+1.4,a,R-10)],1,'#fff0c0',.34);const q=pol(x,y,a+TAU/n/2,R-12);hole(c,G.ellipse(...q,3.4,3.4,14),{fill:'#7a4a18',depth:2,rough:0,rc:'255,240,190',rim:.6,rw:1})}}ply(c,G.ellipse(x,y,44),{fill:gold(c,x,y,.3),lift:6,sh:.5,rim:.6,rough:.3,seed:4})},
 // 1 contour map: nested openings, each ply a little nearer and darker
 (c,x,y,sd)=>{const r=rng(sd),p=[r()*6,r()*6,r()*6];for(let i=0;i<13;i++){const u=i/12,R=58+i*34+u*u*430,q=[];for(let k=0;k<150;k++){const a=k/150*TAU,m=1+.15*Math.sin(2*a+p[0]+i*.17)+.10*Math.sin(3*a+p[1]-i*.21)+.055*Math.sin(5*a+p[2]+i*.33);q.push([x+Math.cos(a)*R*1.18*m-u*150,y+Math.sin(a)*R*.86*m-u*60])}ply(c,[FULL,q],{fill:gold(c,x,y,.12-u*.66),lift:7+u*12,sh:.55,rim:.34-.16*u,rw:1.7,rough:1.5,seed:sd+i});if(i%4===2)line(c,[...q,q[0]],1.5,'#ffd98a',.5)}},
 // 2 pleated paper fans
 (c,x,y,sd)=>{const pleat=(X,Y,R,n,a0,a1,k,lift,seed)=>{const o=[[X,Y]],d=(a1-a0)/n;for(let i=0;i<=n*2;i++)o.push(pol(X,Y,a0+i*d/2,i%2?R*1.035:R*.985));ply(c,[o],{fill:gold(c,x,y,k),lift,sh:.6,rim:0,dark:0,rough:0});for(let i=0;i<n*2;i++){const A=a0+i*d/2,B=A+d/2,m=(A+B)/2+(i%2?1.15:-1.15),l=Math.cos(m-(-2.2))*.11;c.save();path(c,[[[X,Y],o[i+1],o[i+2]]]);const g=c.createLinearGradient(...pol(X,Y,(A+B)/2-d/4,R*.7),...pol(X,Y,(A+B)/2+d/4,R*.7)),v=l>0?'255,226,160':'10,6,12',e=Math.min(.34,Math.abs(l)*2.6);g.addColorStop(0,`rgba(${v},${e*(i%2?.45:1)})`);g.addColorStop(1,`rgba(${v},${e*(i%2?1:.45)})`);c.fillStyle=g;c.fill();c.restore();line(c,[[X,Y],o[i+1]],i%2?1.3:1.1,i%2?'#ffe0a0':'#160d0c',i%2?.3:.3)}
    for(const f of[.36,.66])for(let i=0;i<n*2;i++){const u=i%2?1:.985;line(c,[pol(X,Y,a0+i*d/2,R*f*u),pol(X,Y,a0+(i+1)*d/2,R*f*(i%2?.985:1))],1.6,'#1a0f0c',.22)}};
  pleat(x,y,980,44,0,TAU,-.34,10,1);pleat(-30,690,520,26,-Math.PI*.62,Math.PI*.1,-.3,16,2);pleat(x,y,520,38,.04,TAU+.04,-.12,16,3);pleat(150,-60,360,26,-.2,Math.PI*1.05,-.22,14,4);pleat(x,y,250,30,0,TAU,.08,13,5);pleat(x,y,128,22,.07,TAU+.07,.24,9,6);ply(c,G.ellipse(x,y,38),{fill:gold(c,x,y,.35),lift:7,rim:.6,seed:3})},
 // 3 overlapping scales of vellum, four plies each
 (c,x,y,sd)=>{const q=rng(sd),R=128,f=noise1(sd);let row=0;for(let Y=-40;Y<800;Y+=R*.52,row++)for(let X=-R+(row&1?R:0);X<W+R*1.2;X+=R*2){const d=Math.hypot(X-x,Y-y)/900,k0=-.44+.34*Math.exp(-d*3.4)+f(X/160+row*2.3)*.07;for(let i=0;i<5;i++){const k=1-i*.2;ply(c,G.ellipse(X,Y,R*k*1.02,R*k,72),{fill:gold(c,x,y,k0+(i&1?.10:0)+i*.035),lift:i?4:11,sh:i?.36:.55,rim:i===2&&q()>.55?.55:.24,rw:1.4,dark:.16,rough:.5,seed:row*31+X+i})}}},
 // 4 canyon: strata part round the light
 (c,x,y,sd)=>{const n=9,F=[...Array(n*2)].map((_,i)=>noise1(sd*3+i));const lens=(X,s)=>Math.exp(-(((X-x)/(430+s*46))**2));for(let i=0;i<n;i++){const u=i/(n-1);for(const v of[-1,1]){const f=F[i*2+(v>0?1:0)],e=X=>y+v*(16+i*30+u*u*90+lens(X,i)*(54+i*10)+f(X/190+i)*20+Math.sin(X/210+i*.5+sd)*9)+(X-x)*-.10;ply(c,v<0?above(e,-60,1160):below(e,-60,1160,1200),{fill:gold(c,x,y,.14-u*.62),lift:7+u*10,sh:.52,rim:v>0?.42-.2*u:.14,dark:v<0?.5:.2,rw:1.8,rough:1.6,seed:sd+i*2+v});if(i%3===1&&v>0)line(c,curve(e,-60,1160),1.6,'#ffd98a',.45)}}},
 // 5 trabecular lattice, two sheets deep, the light behind it
 (c,x,y,sd)=>{const a=cells(-120,-120,1340,960,84,sd+3,{strut:13}),b=cells(-160,-160,1400,1000,176,sd+8,{strut:32,jit:.95});ply(c,[FULL,...a.map(o=>o.q)],{fill:gold(c,x,y,-.14),lift:10,sh:.5,rim:.3,rough:.8,seed:sd});ply(c,[FULL,...cells(-140,-140,1360,980,128,sd+5,{strut:19}).map(o=>o.q)],{fill:gold(c,x,y,-.30),lift:13,sh:.55,rim:.26,rough:1,seed:sd+1});ply(c,[FULL,...b.map(o=>o.q)],{fill:gold(c,x,y,-.48),lift:18,sh:.62,rim:.26,rw:1.9,rough:1.4,seed:sd+2})}];
function header(k,sd,gx,gy){const b=mk(-24,-24,W+48,690),c=b.c;gx+=40;gy-=140;c.fillStyle=gold(c,gx,gy,.1);c.fillRect(-99,-99,1400,900);glow(c,gx,gy,300,'255,226,150',.75);HEAD[k](c,gx,gy,sd);
 for(const[R0,a]of[[205,.20],[262,.13],[330,.08]])line(c,G.ellipse(gx,gy,R0,R0*.98,120)[0],1.5,'#ffe2a0',a);
 // the lamp spills over the inner plies; the sheets behind the words stay darker and quiet
 c.globalCompositeOperation='screen';glow(c,gx,gy,400,'255,190,84',.36);c.globalCompositeOperation='source-over';
 glow(c,380,450,700,'34,19,14',.66,230);glow(c,760,520,420,'34,20,14',.5,130);
 {const r=rng(sd*7+1);for(let i=0;i<54;i++){const a=r()*TAU,d=90+Math.pow(r(),.7)*620,X=gx+Math.cos(a)*d,Y=gy+Math.sin(a)*d*.8;if(Y>600||(X<960&&Y>290&&Y<590)||(X<400&&Y>210))continue;ply(c,G.blob(X,Y,2+r()*5,1.6+r()*4,{seed:i+1,amp:.5}),{fill:r()>.4?'#ffd982':'#d9982f',lift:2,sh:.5,rim:.7,rough:0})}}
 let g=c.createLinearGradient(0,-20,0,210);g.addColorStop(0,'rgba(14,9,14,.55)');g.addColorStop(1,'rgba(14,9,14,0)');c.fillStyle=g;c.fillRect(-99,-99,1400,320);
 // gold melts into night towards the cut edge
 g=c.createLinearGradient(0,330,0,640);g.addColorStop(0,'rgba(22,26,46,0)');g.addColorStop(.55,'rgba(22,26,46,.34)');g.addColorStop(1,'rgba(20,28,54,.84)');c.fillStyle=g;c.fillRect(-99,300,1400,400);
 grain(b,.34);return b}
// the header is a real sheet: its lower edge is cut to suit the relief, with two more plies and a shadow under it
const tri=(x,p)=>Math.abs(((x/p)%1+1)%1-.5)*4-1;
const EDGE=[s=>x=>5*tri(x,27)+9*Math.cos((x-540)/420),s=>{const f=wave(0,13,s,1.3);return x=>f(x)},s=>x=>7*tri(x,46)+6*Math.sin(x/260+s),s=>x=>-11*Math.abs(Math.sin(x/64*Math.PI/2+s))+6,s=>{const f=wave(0,12,s,2.1);return x=>f(x)},s=>{const f=wave(0,10,s,1.7),g=noise1(s);return x=>f(x)+g(x/30)*3}];
const lip=(k,sd)=>{const b=mk(-24,-60,W+48,210),c=b.c,e=EDGE[k](sd),r=[wave(0,4,sd+2,1.2),wave(0,5,sd+5,1.6)];
 ply(c,above(x=>e(x)+14+r[1](x)),{fill:'#141d38',lift:24,sh:.62,rim:0,dark:.5,rough:1.2,seed:sd});ply(c,above(x=>e(x)+14+r[1](x)-7),{fill:'#1c2745',lift:4,sh:.5,rim:0,dark:.4,rough:1.2,seed:sd+1});line(c,curve(x=>e(x)+14+r[1](x)-1),1.3,'#8fb0ea',.35);
 ply(c,above(x=>e(x)+6.5+r[0](x)*.6),{fill:'#3a2c2e',lift:8,sh:.6,rim:0,dark:.45,rough:1,seed:sd+2});line(c,curve(x=>e(x)+6.5+r[0](x)*.6-1),1.4,AU,.55);
 ply(c,above(e),{fill:'#2a2430',lift:9,sh:.65,rim:0,dark:0,rough:0});grain(b,.4);return b};

// ---------- middle: soft dark planes, cut from the same dusk as the backdrop ----------
const VB=[[0,'#3c659f'],[.2,'#2e5088'],[.42,'#1d355f'],[.66,'#111d3a'],[1,'#080d1d']],HUE=['#3c659f','#2f7196','#4f58a6'];
const dusk=(c,k,x=c._l[0],y=c._l[1])=>{const g=c.createRadialGradient(x,y,0,x,y,980);for(const[o,q0]of VB){const q=mix(q0,HUE[c._h||0],.22*(1-o));g.addColorStop(o,k<0?mix(q,'#050915',-k):mix(q,'#9cc0f2',k))}return g};
const AU='#e2ab48';
const NR={rc:'160,196,250',rim:.42,dark:.5,rough:1.6,rw:2.4,sh:.72};
const arch=(cx,w,top,bot=1960)=>{const p=[];for(let i=0;i<=40;i++){const a=Math.PI+i/40*Math.PI;p.push([cx+Math.cos(a)*w,top+w*1.05+Math.sin(a)*w*1.05])}return[...p,[cx+w*1.06,bot],[cx-w*1.06,bot]]};
const frond=(x,y,L,a,n,w,bend,seed)=>{const r=rng(seed),s=[];let X=x,Y=y,A=a;const sp=[[X,Y]];for(let i=0;i<n;i++){A+=bend/n;X+=Math.cos(A)*L/n;Y+=Math.sin(A)*L/n;sp.push([X,Y])}s.push(...G.strip(sp,[w*.32,2]));for(let i=1;i<n;i++){const u=i/n,l=w*(1.25-u*.85)*(2.0+r()*.4),B=a+bend*u;for(const v of[-1,1]){const d=B+v*(.95-.3*u),e=pol(...sp[i],d,l),m=pol(...sp[i],d-v*.34,l*.55),m2=pol(...sp[i],d+v*.30,l*.5);s.push(G.smooth([sp[i],m,e,m2])[0])}}return s};
const rootShape=(x,y,w,h,dir=1,seed=1)=>{const b=(seed%3-1)*w*.17;return G.smooth([[x-w*.5,y],[x-w*.46,y+dir*h*.35],[x-w*.32+b*.4,y+dir*h*.7],[x-w*.19+b,y+dir*h*.93],[x+b*1.2,y+dir*h],[x+w*.19+b*1.2,y+dir*h*.93],[x+w*.32+b*.6,y+dir*h*.72],[x+w*.45,y+dir*h*.35],[x+w*.5,y]])};
const MID=[
 // 0 nested vaults
 [(c,x,y,s)=>{for(const[i,k]of[[0,.16],[1,.08],[2,0]])ply(c,[FULL,arch(x,250+i*92,y-400-i*66)],{fill:dusk(c,k),lift:20,...NR,seed:s+i});line(c,arch(x,250,y-400),1.8,AU,.4)},(c,x,y,s)=>{for(const[i,k]of[[3.1,-.16],[4.2,-.34]])ply(c,[FULL,arch(x,250+i*76,y-380-i*52)],{fill:dusk(c,k),lift:26,...NR,seed:s+i})}],
 // 1 ridges of strata
 [(c,x,y,s)=>{for(let i=0;i<4;i++)ply(c,below(wave(y-250+i*78,46,s+i*3,1.5+i*.2,(i&1?-1:1)*70)),{fill:dusk(c,.15-i*.055),lift:20,...NR,seed:s+i});goldEdge(c,wave(y-250+2*78,46,s+6,1.9,70),.35)},(c,x,y,s)=>{for(let i=0;i<3;i++){const f=wave(y+20+i*105,40,s+20+i*5,1.2,0);ply(c,below(X=>f(X)-150*Math.pow(Math.abs(X-x)/600,2)+50),{fill:dusk(c,-.08-i*.12),lift:26,...NR,seed:s+i})}}],
 // 2 trabecular lattice opening on the light
 [(c,x,y,s)=>ply(c,[FULL,...cells(-240,460,1560,1100,150,s+2,{strut:24}).map(o=>o.q)],{fill:dusk(c,.02),lift:20,...NR,seed:s}),(c,x,y,s)=>ply(c,[FULL,...cells(-300,300,1700,1400,230,s+6,{strut:50,jit:.9}).filter(o=>o.q.every(v=>Math.hypot(v[0]-x,v[1]-y)>452)).map(o=>o.q),G.blob(x,y,392,400,{seed:s+3,amp:.10})[0]],{fill:dusk(c,-.3),lift:28,...NR,seed:s+1})],
 // 3 hanging and rising fronds
 [(c,x,y,s)=>{const r=rng(s);for(let i=0;i<7;i++){const v=i%2?1:-1,X=x+v*(210+i*56+r()*40);ply(c,frond(X,520,520+r()*240,Math.PI/2+v*-.10,15,46,v*(.3+r()*.4),s+i),{fill:dusk(c,.10-i*.02),lift:18,...NR,rough:.8})}},(c,x,y,s)=>{const r=rng(s+4);for(let i=0;i<6;i++){const v=i%2?1:-1,X=x+v*(420+i*36+r()*30);ply(c,frond(X,i<3?1470:500,640+r()*160,(i<3?-1:1)*Math.PI/2+(i<3?1:-1)*v*.08,13,72,(i<3?-1:1)*v*.5,s+i*3),{fill:dusk(c,-.20-i*.03),lift:26,...NR,rough:1})}}],
 // 4 growth rings
 [(c,x,y,s)=>{for(let i=0;i<5;i++){const R=230+i*62;ply(c,[FULL,G.blob(x+i*8,y-i*6,R*1.04,R,{seed:s+1,amp:.05+i*.008,lobes:6})[0]],{fill:dusk(c,.20-i*.06),lift:16,...NR,seed:s+i});if(i===1){const q=G.blob(x+i*8,y-i*6,R*1.04,R,{seed:s+1,amp:.05+i*.008,lobes:6})[0];line(c,[...q,q[0]],1.8,AU,.4)}}},(c,x,y,s)=>{for(let i=0;i<3;i++){const R=520+i*54;ply(c,[FULL,G.blob(x-20+i*14,y+i*8,R*.94,R*.96,{seed:s+2,amp:.09,lobes:5})[0]],{fill:dusk(c,-.12-i*.13),lift:24,...NR,seed:s+i})}}],
 // 5 a row of molar roots
 [(c,x,y,s)=>{const r=rng(s);for(let i=-1;i<5;i++){const X=x-560+i*352+(r()-.5)*40,k=.92+r()*.22,Y=556+(r()-.5)*70+(Math.abs(X-x)<200?-90:0);root(c,X,Y,k,s+i,.10-r()*.06,18,(r()-.5)*5)}},(c,x,y,s)=>{for(const v of[-1,1])root(c,x+v*560,560+v*30,1.75,s+v+5,-.20,28,v*3)}]];
// one soft molar: socket shadow, root, two canals
const root=(c,X,Y,k,sd,d,l,rot=0)=>{const T=q=>G.tf(G.svg(q),{x:X,y:Y,s:k,rot}),M=T(MOLAR);ply(c,G.offset(M,9*k),{fill:dusk(c,-.36),lift:l,...NR,seed:sd});ply(c,M,{fill:dusk(c,d+.05),lift:6,...NR,rim:.55,seed:sd+3});for(const q of CANALS)hole(c,T(q),{fill:mix('#101c3e','#b5732c',.24),depth:6*k,rough:.6,rim:.4,rc:'255,206,130',seed:sd})};
const plane=(k,far,sd,x,y)=>{const b=mk(-320,180,1720,1800,.55),c=b.c;c._l=[x,y];c._h=sd%3;
 if(far){c.fillStyle=dusk(c,.06);c.fillRect(-400,100,2000,1800)}MID[k][far?0:1](c,x,y,sd);
 if(far){c.globalCompositeOperation='screen';glow(c,x,y,400,'120,170,245',.10,380);c.globalCompositeOperation='source-over';const g=c.createLinearGradient(700,540,460,980);g.addColorStop(0,NIGHT?'rgba(63,115,196,.30)':'rgba(190,122,44,.42)');g.addColorStop(.5,NIGHT?'rgba(42,84,160,.14)':'rgba(120,80,52,.16)');g.addColorStop(1,'rgba(60,50,60,0)');c.fillStyle=g;c.fillRect(-400,300,2000,900)}
 else{const g=c.createLinearGradient(760,540,520,940);g.addColorStop(0,NIGHT?'rgba(63,115,196,.24)':'rgba(170,108,40,.30)');g.addColorStop(1,'rgba(90,60,40,0)');c.globalCompositeOperation='source-atop';c.fillStyle=g;c.fillRect(-400,300,2000,900);c.globalCompositeOperation='source-over'}
 grain(b,.2);return soft(b,far?1.6:1)};

// ---------- ground: a cut-open jaw at night; calm under the captions, rich below them ----------
const NB=[[1390,'#22375c'],[1450,'#182641'],[1590,'#141f39'],[1700,'#1f3459'],[1920,'#2f5288']];
const night=(c,k=0)=>{const g=c.createLinearGradient(0,1390,30,1920);for(const[y,q0]of NB){const q=mix(q0,HUE[c._h||0],y>1600?.16:.05);g.addColorStop((y-1390)/530,k<0?mix(q,'#050915',-k):mix(q,'#9cc0f2',k))}return g};
const GR={rc:'168,200,246',rim:.3,dark:.32,rough:1.5};
const goldEdge=(c,f,a=.7,w=1.7)=>line(c,curve(f),w,AU,a);
// nerve, artery and vein in a cut tunnel, glowing
const canal=(c,f,w,sd,{open=1}={})=>{const n=70,t=[],b=[];const q=noise1(sd+4);for(let i=0;i<=n;i++){const x=-60+i*1200/n,h=w/2*(1+q(i*.35)*.22);t.push([x,f(x)-h]);b.unshift([x,f(x)+h])}const s=[[...t,...b]];
 for(const[d,k]of[[16,.10],[8,.2]])ply(c,G.offset(s,d),{fill:night(c,k),lift:7,...GR,rim:.4,seed:sd+d});
 hole(c,s,{fill:'#0a1022',depth:13,rough:1,seed:sd,rc:'255,206,120',rim:.55,inside:()=>{c.globalCompositeOperation='screen';for(let i=0;i<9;i++)glow(c,i*140-20,f(i*140-20),150,'255,160,60',.30,w*.95);c.globalCompositeOperation='source-over';
  const st=(o,wd,col,lite,ph,am)=>{const p=[];for(let x=-60;x<=1140;x+=9)p.push([x,f(x)+o*w+Math.sin(x/64+ph)*w*am]);c.save();c.shadowColor='rgba(0,0,0,.65)';c.shadowBlur=7*c._r;c.shadowOffsetY=5*c._r;c.shadowOffsetX=2*c._r;line(c,p,wd,col);c.restore();line(c,p.map(([X,Y])=>[X,Y-wd*.24]),wd*.26,lite,.6)};
  st(-.24,w*.17,'#c9473f','#ff9a83',0,.05);st(.27,w*.17,'#3f73c4','#a9ccff',1.7,.05);st(.03,w*.13,'#d99a2c','#ffe7a6',.6,.09);st(.0,w*.12,'#f0bd4c','#fff0bd',2.6,.10);st(.05,w*.10,'#ffd673','#fff6d6',4.4,.09)}})};
const twig=(c,x,y,a,l,w,r,col,lite,dep=0)=>{const p=[[x,y]];let A=a;for(let i=0;i<7;i++){A+=(r()-.5)*.36;x+=Math.cos(A)*l/7;y+=Math.sin(A)*l/7;p.push([x,y])}if(dep<5&&w>1.1)for(let k=0;k<2;k++)twig(c,x,y,A+(k?1:-1)*(.28+r()*.42),l*(.66+r()*.16),w*.66,r,col,lite,dep+1);if(dep<4){const m=p[3+(r()*3|0)];twig(c,...m,a+(r()>.5?1:-1)*(.6+r()*.4),l*.5,w*.5,r,col,lite,dep+2)}
 c.save();c.shadowColor='rgba(2,4,12,.7)';c.shadowBlur=w*1.1*c._r;c.shadowOffsetX=w*.45*c._r;c.shadowOffsetY=w*.8*c._r;line(c,p,w,col);c.restore();line(c,p.map(([X,Y])=>[X-w*.16,Y-w*.22]),w*.3,lite,.65)};
const strata=(c,sd,y0,n,gap,amp,k0=-.1,k1=.14)=>{for(let i=0;i<n;i++){const f=wave(y0+i*gap,amp*(.7+.6*((i*7)%3)/3),sd+i*5,1.3+((i*5)%4)*.3,(i&1?-1:1)*amp*1.2);ply(c,below(f),{fill:night(c,lerp(k0,k1,i/(n-1||1))+(i&1?-.07:.04)),lift:9,sh:.55,...GR,seed:sd+i});if(i%3===1)goldEdge(c,f)}};
const lacunae=(c,s,y0,y1,n)=>{const r=rng(s*3+7);for(let i=0;i<n;i++){const X=-20+(i+r())*1120/n,Y=lerp(y0,y1,r()),w=7+r()*15;hole(c,G.blob(X,Y,w,3.5+r()*5,{seed:i+s,amp:.22}),{fill:night(c,-.42),depth:4,rough:0,rim:.38,rw:1.1})}};
const windows=(c,L,sd,lit)=>L.forEach((o,i)=>{const d=lit(o.p),ins=()=>{c.fillStyle=mix('#0a1226','#e09a3a',clamp(d)*.75);c.fillRect(o.p[0]-200,o.p[1]-200,400,400);c.globalCompositeOperation='screen';glow(c,o.p[0]+4,o.p[1]+10,90,'255,196,96',clamp(d)*.7);c.globalCompositeOperation='source-over'};hole(c,[o.q],{fill:night(c,-.45),depth:8,rough:.8,seed:sd+i,rim:.45});hole(c,[shrink(o.q,[o.p[0]+2,o.p[1]+3],.70)],{depth:8,rough:.8,seed:sd+i+90,rim:.4,rc:'255,206,130',inside:ins})});
const PREM='M-78 -60 C-88 0 -88 66 -78 132 C-66 212 -46 282 -20 332 C-12 346 -2 350 10 340 C34 316 56 262 68 200 C86 110 88 20 78 -60Z',PCAN='M-26 -60 C-28 40 -20 170 0 322 C16 200 30 60 26 -60Z',MOLAR='M-130 -60 C-140 -6 -158 64 -160 146 C-160 222 -142 282 -120 326 C-112 344 -96 344 -90 326 C-78 270 -74 196 -54 128 C-42 88 -24 54 0 48 C24 54 44 88 58 128 C82 196 92 268 102 324 C108 342 124 342 132 324 C150 286 160 220 160 146 C158 64 140 -6 130 -60Z',CANALS=['M-62 -60 C-80 62 -94 112 -99 166 C-103 220 -104 268 -105 312 C-113 268 -121 220 -122 164 C-122 110 -114 58 -104 -60Z','M62 -60 C84 62 99 112 106 166 C112 220 114 268 118 312 C124 268 129 220 128 164 C127 110 118 58 108 -60Z'];
const GROUND=[
 // 0 strata with a nerve canal
 (c,s)=>{strata(c,s,1612,3,34,12,-.04,.14);strata(c,s+9,1722,4,52,16,-.04,.22);lacunae(c,s,1640,1712,20);lacunae(c,s+1,1836,1900,18);const f=wave(1772,16,s+3,1.1,40);canal(c,f,62,s)},
 // 1 bone windows
 (c,s)=>{const f=wave(1622,14,s,1.6,20);ply(c,below(f),{fill:night(c,.10),lift:12,...GR,seed:s});goldEdge(c,f);const g=X=>f(X)+30;windows(c,cells(-60,1640,1220,340,92,s+2,{strut:20,keep:p=>p[1]>g(p[0])+40}),s,p=>.12+.9*Math.exp(-(((p[1]-1800)/70)**2))*(.45+.55*Math.sin(p[0]/170+s)**2))},
 // 2 the roots of one quadrant in their sockets, a branch of the nerve to every apex
 (c,s)=>{strata(c,s+2,1650,4,64,14,-.12,.06);const r=rng(s),k=.5,Y0=1614,f=wave(1862,8,s+3,1,12);for(let i=0;i<90;i++){const X=r()*W,Y=1625+r()*200;hole(c,G.blob(X,Y,4+r()*8,3+r()*6,{seed:i+1,amp:.3}),{fill:night(c,-.35),depth:3,rough:0,rim:.3,rw:1})}canal(c,f,50,s);
  // one quadrant: three molars, two premolars, canine, incisors; mirrored in every other video
  const mir=s&1,Q=[[1,28,.5,1],[1,226,.51,1],[1,424,.49,1],[0,588,.49,1],[0,696,.47,.98],[0,806,.60,.86],[0,906,.44,.86],[0,986,.41,.82],[0,1062,.40,.82]];
  Q.forEach(([mol,x0,k,wx],i)=>{const X=mir?W-x0:x0,sx=k*wx*(mir?-1:1),T=q=>G.tf(G.svg(q),{x:X,y:Y0,sx,sy:k}),R=T(mol?MOLAR:PREM);for(const[tx,ty,d]of(mol?[[-105,336,-1],[117,336,1]]:[[2,346,i&1?1:-1]])){const a=[X+tx*sx,Y0+ty*k],D=d*(mir?-1:1);[['#d8574a',2.4,14],['#5f93dc',2.2,-10],['#ffd673',3.2,3]].forEach(([q,w,o])=>{const ex=a[0]+D*24+o,ey=f(ex)-8;c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=4*c._r;c.shadowOffsetY=3*c._r;line(c,G.smooth([a,[a[0]+D*3+o*.2,lerp(a[1],ey,.3)],[a[0]+D*13+o*.7,lerp(a[1],ey,.7)],[ex,ey]],false)[0],w,q,.95);c.restore()})}
   ply(c,G.offset(R,mol?14:11),{fill:night(c,.24),lift:6,...GR,rim:.42,seed:i+40});ply(c,G.offset(R,mol?7.5:6),{fill:'#080d1c',lift:0,rim:.1,rough:.8,seed:i+3});ply(c,R,{fill:night(c,.46),lift:5,...GR,rim:.55,seed:i+20});
   c.save();path(c,R);c.clip();for(let j=0;j<30;j++)for(const v of[-1,1])line(c,[[X+v*8,1600+j*7.5],[X+v*(mol?52:22),1594+j*7.5],[X+v*(mol?86:44),1598+j*7.5]],.9,j&1?'#d5e4ff':'#0c1734',.16);c.restore();
   for(const q of mol?CANALS:[PCAN])hole(c,T(q),{fill:'#10183a',depth:5,rough:.4,rim:.6,rc:'255,206,130',seed:i+2,inside:()=>{c.fillStyle='#b8622a';c.fillRect(X-120,1580,240,260);c.globalCompositeOperation='screen';glow(c,X,1630,110,'255,176,76',.8);c.globalCompositeOperation='source-over'}})});
  const e=wave(1607,8,s+8,2.2,8);ply(c,[[...curve(e),...curve(X=>1520).reverse()]],{fill:'#17233f',lift:12,...GR,rim:0,seed:s});goldEdge(c,X=>e(X)-1,.8)},
 // 3 relief map
 (c,s)=>{strata(c,s,1626,2,46,12,-.05,.02);lacunae(c,s,1640,1690,12);const r=rng(s+1);for(let i=0;i<9;i++){const X=-20+i*142+(r()-.5)*50,Y=1735+(i%2?96:0)+(r()-.5)*30,R=104+r()*46,n=5+(r()*2|0),sd=s+i;for(let k=0;k<n;k++){const u=1-k/n;ply(c,G.blob(X+k*3,Y-k*4,R*u*1.18,R*u*.74,{seed:sd,amp:.16,lobes:5}),{fill:night(c,-.08+k*.095),lift:6,sh:.5,...GR,seed:sd+k});}if(i%2){const u=.2;const g=c.createLinearGradient(X-14,Y-30,X+20,Y);g.addColorStop(0,'#ffe5a4');g.addColorStop(.45,'#d99a35');g.addColorStop(1,'#a96a1c');ply(c,G.blob(X+n*3,Y-n*4,R*u*.72,R*u*.46,{seed:sd,amp:.16}),{fill:g,lift:4,...GR,rc:'255,246,214',rim:.8})}else line(c,(q=>[...q,q[0]])(G.blob(X+6,Y-8,R*(1-2/n)*1.18,R*(1-2/n)*.74,{seed:sd,amp:.16,lobes:5})[0]),1.6,AU,.7)}},
 // 4 scales
 (c,s)=>{const R=92,q=rng(s+3);let row=0;for(let Y=1690;Y<2040;Y+=R*.54,row++)for(let X=-R+(row&1?R:0);X<W+R*2;X+=R*2){const hot=q()<.24;for(let i=0;i<5;i++){const k=1-i*.19;if(i===3&&hot){hole(c,G.ellipse(X,Y,R*k*1.02,R*k,48),{fill:'#7a4417',depth:7,rough:.5,rim:.6,rc:'255,216,140',seed:X+i,inside:()=>{c.globalCompositeOperation='screen';glow(c,X,Y-R*k*.3,R*.7,'255,176,70',.9);c.globalCompositeOperation='source-over'}});continue}ply(c,G.ellipse(X,Y,R*k*1.02,R*k,64),{fill:i===4&&hot?'#e0a441':night(c,-.22+row*.035+i*.10),lift:i?6:12,sh:.6,...GR,rim:.34,rough:.7,seed:row*17+X+i});if(i===1)line(c,G.arc(X,Y,R*k,R*k,180,360)[0].slice(0,46),1.7,AU,hot?.9:.28)}}},
 // 5 vessel tree
 (c,s)=>{strata(c,s+4,1622,5,60,15,-.1,.1);lacunae(c,s,1660,1800,16);const r=rng(s);c.globalCompositeOperation='screen';glow(c,560,1900,520,'255,150,60',.34,190);c.globalCompositeOperation='source-over';for(const[X,a,l,w,q,t]of[[130,-1.2,112,14,'#345f9f','#9cc2f6'],[985,-1.95,116,14,'#a83f3c','#f29a86'],[350,-1.72,108,13,'#a83f3c','#f29a86'],[775,-1.38,108,13,'#345f9f','#9cc2f6'],[560,-1.57,120,16,'#d9a03c','#fff0bd']])twig(c,X,1950,a,l*.92,w,r,q,t);for(let i=0;i<3;i++){const f=wave(1822+i*34,13,s+30+i*4,1.6,i&1?30:-30);ply(c,below(f),{fill:night(c,-.06-i*.14),lift:12,sh:.6,...GR,seed:s+50+i});if(!i)goldEdge(c,f,.8)}}];
function groundArt(k,sd){const b=mk(-40,1360,W+80,600),c=b.c;c._h=sd%3;c.fillStyle=night(c,0);c.fillRect(-99,1300,1300,800);
 // calm band: three quiet sheets, one gold hair along the rim
 GROUND[k](c,sd);
 const e=wave(1404,15,sd+4,1.5,0);
 const g=c.createLinearGradient(0,1440,0,1625);g.addColorStop(0,'rgba(16,25,46,0)');g.addColorStop(.3,'rgba(16,25,46,.25)');g.addColorStop(1,'rgba(16,25,46,0)');c.fillStyle=g;c.fillRect(-99,1430,1300,200);
 const v=c.createLinearGradient(0,1780,0,1930);v.addColorStop(0,'rgba(4,7,18,0)');v.addColorStop(1,'rgba(4,7,18,.5)');c.fillStyle=v;c.fillRect(-99,1780,1300,200);
 // rake of light from the upper left
 c.globalCompositeOperation='screen';glow(c,120,1660,620,'120,160,230',.16,240);c.globalCompositeOperation='source-over';grain(b,.26);return b}
const rimLine=sd=>wave(1404,15,sd+4,1.5,0);

// ---------- foreground: dark, out of focus, just inside the frame ----------
const FR={lift:14,sh:.6,rc:'140,176,236',rw:2,dark:.3};
const FRAME=[
 // stacked contour plies
 (c,v,X,s)=>{for(let i=0;i<4;i++){const f=noise1(s+v),g=y=>46-i*12+(f(y/170)*.7+Math.sin(y/118+s+v)*.5)*(22-i*3),p=[];for(let y=500;y<=1700;y+=12)p.push([X+v*Math.min(62,g(y)),y]);ply(c,[[...p,[X-v*200,1700],[X-v*200,500]]],{fill:['#16233f','#101a32','#0b1326','#070c1b'][i],...FR,rim:.30-i*.05,rough:1,seed:s+i})}},
 // fronds
 (c,v,X,s)=>{for(const[y,l,a,k]of[[1560,640,-1.52,'#1a2b4e'],[1290,500,-1.50,'#101b36'],[1010,470,-1.52,'#0b1328'],[560,420,1.52,'#0d1730']])ply(c,frond(X-v*(10+(y%7)*2),y,l,v>0?a:Math.PI-a,14,23,v*(a<0?-.16:.14),s+y),{fill:k,...FR,rim:.34,rough:.4})}];
const sidePiece=(k,v,sd)=>{const X=v>0?0:W,b=mk(v>0?-70:W-140,540,210,1110,.6);FRAME[k](b.c,v,X,sd+(v>0?0:40));grain(b,.16);return fade(fade(soft(b,1.3),1500,1640,true),600,690)};
// bottom corners: concave plies sweeping up the sides, like the wings of a small stage
const cornerPiece=(v,sd)=>{const X=v>0?0:W,b=mk(v>0?-60:W-380,1560,440,420,.6),c=b.c,f=noise1(sd+v);for(let i=0;i<5;i++){const w=330-i*52,h=300-i*44,p=[];for(let k=0;k<=30;k++){const a=k/30*Math.PI/2;p.push([X+v*(w-26-w*Math.sin(a)*(1+f(k/7+i*3)*.05)),1950-(h-h*Math.cos(a)*(1+f(k/6+i*5+9)*.06))])}ply(c,[[...p,[X-v*80,1950-h],[X-v*80,2000],[X+v*w,2000]]],{fill:['#1b2c50','#152342','#101a34','#0b1327','#070c1b'][i],...FR,lift:11,rim:.36-i*.04,rough:1.2,seed:sd+i});if(i===1)line(c,p,1.8,AU,.75)}grain(b,.45);return soft(b,1.1)};

// ---------- hooks for theatre.js ----------
const pick=S=>{const o=S.opts.backdrop,s=S.seed||1,a=Math.floor(s/6);return Array.isArray(o)?o:o!=null?[o%6,o%6,o%6]:[s%6,(s*5+a*2+1)%6,(s+a+2)%6]};
const lazy=f=>{let b;return()=>b||(b=f())};
module.exports={ground:true,
 behind(S,kind,out,o={}){S._bd={gx:o.gx??900,gy:o.gy??430};if(kind!=='house')return;
 
  const at=()=>S.opts.glowAt||[540,960],sd=(S.seed||1)*13+5,A=lazy(()=>plane(pick(S)[1],true,sd,...at())),B=lazy(()=>plane(pick(S)[1],false,sd+3,...at()));
  const L=lazy(()=>{const b=mk(0,0,700,700,.4);glow(b.c,350,350,350,'120,168,240',.5);glow(b.c,350,360,200,'255,220,160',.16);return b}),R=lazy(()=>{const b=mk(-100,540,1280,900,.35),c=b.c,r=rng(sd);for(let i=0;i<4;i++){const x=-240+i*270+r()*90,w=40+r()*90,g=c.createLinearGradient(x,560,x+300,1400),a=.12+r()*.10;g.addColorStop(0,`rgba(255,214,140,${a})`);g.addColorStop(.5,`rgba(160,192,244,${a*.5})`);g.addColorStop(1,'rgba(150,186,240,0)');c.fillStyle=g;c.beginPath();c.moveTo(x,520);c.lineTo(x+w,520);c.lineTo(x+w*1.9+380,1440);c.lineTo(x+380,1440);c.fill()}return soft(b,14)});
  S.dyn(x=>put(x,A()),{z:-560,order:-638}).sway({x:5,y:3,period:17});
  S.dyn((x,t)=>{const[gx,gy]=at(),k=1+.05*Math.sin(t*.7);x.globalCompositeOperation='screen';x.globalAlpha*=.30+.10*Math.sin(t*.7);x.translate(gx,gy);x.scale(k,k);x.drawImage(L().cv,-350,-350,700,700)},{z:-500,order:-637});
  S.dyn(x=>put(x,B()),{z:-330,order:-636}).sway({x:10,y:4,period:14,phase:.3});
  S.dyn((x,t)=>{x.globalCompositeOperation='screen';x.globalAlpha*=.62+.2*Math.sin(t*.5);put(x,R(),Math.sin(t*.16)*46)},{z:-300,order:-635})},
 front(S){const p=pick(S),sd=(S.seed||1)*13+5,g=S._bd||{gx:900,gy:430},scrim=S.opts.scrim??['house','hills','waves','sky','panel'].includes(S._world),D=k=>lazy(k);
  // header relief: a sheet in front of the art with a cut lower edge (it replaces the painted scrim), or, when the scene switched the scrim off, a soft relief behind the art
  if(scrim||S._world==='house'){const h=D(()=>relight(header(p[0],sd,g.gx,g.gy),'navy')),l=D(()=>lip(p[0],sd)),e=EDGE[p[0]](sd),gl=D(()=>{const b=mk(0,0,800,800,.3);glow(b.c,400,400,400,NIGHT?'120,168,240':'255,196,96',1);return b});
   S.opts.scrim=false; // this sheet replaces the painted scrim
   // the edge hangs just under the last line of text and moves when a headline changes
   let K=null;const keys=()=>{const H=S.script.beats.map((b,i)=>({b,t:S.T.beats[i].t0})).filter(q=>q.b.headline&&S.hl[q.b.id]?.off!==true),w=S.nodes.filter(n=>n.o.order===202&&n.txt);return H.map((q,i)=>{const t=i?q.t-.12:-1,u=i<H.length-1?H[i+1].t-.4:1e9,L=w.filter(n=>n.t0>=t-.6&&n.t0<u).map(n=>n.o.y+n.o.size*.33),y=L.length?Math.max(...L):404;return[t,S.hl[q.b.id]?.sub?Math.max(y+80,566):Math.max(y+56,520)]})};
   const edgeAt=t=>{K=K||keys();if(!K.length)return 520;let v=K[0][1];for(const[a,e]of K){const d=e>v?.3:0,u=clamp((t-a+d)/.5);if(u<=0)break;v=lerp(v,e,u*u*(3-2*u))}return v};
   S.dyn((x,t)=>{const dx=Math.sin(t*.33)*6,dy=Math.sin(t*.27+1)*4,E=edgeAt(t)+Math.sin(t*.4)*1.5;put(x,l(),0,E);x.save();const q=curve(X=>e(X)+E);x.beginPath();x.moveTo(-60,-60);for(const v of q)x.lineTo(...v);x.lineTo(1140,-60);x.clip();put(x,h(),dx,dy);x.restore();line(x,q,2.2,'#f2c566',.72);
    x.globalCompositeOperation='screen';x.globalAlpha*=.12+.10*Math.sin(t*.55);x.drawImage(gl().cv,g.gx+40-400,g.gy-140-400,800,620)},{hud:true,order:scrim?191:-634})}
  if(S.opts.ground!==false){const art=D(()=>relight(groundArt(p[2],sd),'gold')),f=rimLine(sd),top=(dy,o)=>{const s=below(f,-40,1120,1960);return S.paper(s,{color:'#1a2742',lift:34,thick:3,rough:1.2,tex:.35,lit:.3,plies:0,grainy:false,mottle:.4,seed:sd,hud:true,y:dy,py:0,px:0,...o,paint:c=>{put(c,art());for(const[d,a,w]of[[1.5,.8,2.2],[13,.24,1.4],[27,.13,1.2]])line(c,curve(X=>f(X)+d*(1+.25*Math.sin(X/130+d))),w,NIGHT?(d<2?'#fff0bd':'#8a5a14'):d<2?AU:'#9cc0f2',a)}})};
   S._g=[top(0,{order:46})];S._g[0].sub=true;top(112,{order:151}).coverOnly=true}
  if(S.opts.frame!==false){const k=[0,1,1,0,1,0][p[1]];for(const v of[1,-1]){const b=D(()=>sidePiece(k,v,sd));S.dyn(x=>put(x,b(),k?0:-v*12),{hud:true,order:170}).sway({x:5,y:12,rot:.2,period:11+v*2,phase:v*.2});if(NIGHT)continue;const q=D(()=>cornerPiece(v,sd));S.dyn(x=>put(x,q()),{hud:true,order:171}).sway({x:7,y:5,period:9-v,phase:.4+v*.15}).sub=true}}}};
