// Lightbox paper relief behind, under and around the art: header plies round the gold light, soft depth planes, a cut-open ground, dark foreground framing.
// Switched on by theatre.js (KIT_ART=backdrop.js). Six designs per zone (header, middle, ground), mixed by S.seed.
// S.opts.backdrop=0..5 picks one design for all zones, or [header,middle,ground]. S.opts.glowAt=[x,y] moves the pool of light. S.opts.frame=false drops the foreground.
const P=require('./paper.js'),{G,mix,rng,noise1,lerp,clamp,createCanvas}=P,W=1080,H=1920,LO=+(process.env.KIT_LO||1),TAU=Math.PI*2;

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
function ply(c,s,{fill,lift=8,sh=.5,rim=.3,rc='255,228,170',dark=.3,rw=1.5,th=0,edge='#1a1210',rough=1.2,seed=1}={}){s=rg(s,rough,seed);c.save();c.fillStyle=fill;path(c,s);if(lift>0){cast(c,lift,sh);c.fill('evenodd');if(lift>5){cast(c,lift,sh*.75,.22);c.fill('evenodd')}c.shadowColor='transparent'}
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
const below=(f,x0=-60,x1=1140,b=2100)=>{const p=[];for(let x=x0;x<=x1;x+=12)p.push([x,f(x)]);return[[...p,[x1,b],[x0,b]]]};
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
  for(const[R,n,k,l]of[[168,34,-.06,10],[128,28,.08,8],[88,22,.2,7]]){const p=[];for(let i=0;i<n*8;i++){const a=i/(n*8)*TAU;p.push(pol(x,y,a,R-9+13*Math.abs(Math.sin(a*n/2))))}ply(c,[p],{fill:gold(c,x,y,k,900),lift:l,sh:.4,rim:.45,rough:.4,seed:n})}},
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
function header(k,sd,gx,gy){const b=mk(-24,-24,W+48,690),c=b.c;c.fillStyle=gold(c,gx,gy,.1);c.fillRect(-99,-99,1400,900);glow(c,gx,gy,300,'255,226,150',.75);HEAD[k](c,gx,gy,sd);
 // the lamp spills over the inner plies; the sheets behind the words stay dark and quiet
 c.globalCompositeOperation='screen';glow(c,gx,gy,430,'255,190,84',.34);c.globalCompositeOperation='source-over';
 glow(c,360,440,640,'34,19,12',.62,250);glow(c,300,240,560,'26,15,12',.34,150);
 {const r=rng(sd*7+1);for(let i=0;i<46;i++){const a=r()*TAU,d=90+Math.pow(r(),.7)*560,X=gx+Math.cos(a)*d,Y=gy+Math.sin(a)*d*.8;if(Y>610||(X<900&&Y>285&&Y<580))continue;ply(c,G.blob(X,Y,2+r()*5,1.6+r()*4,{seed:i+1,amp:.5}),{fill:r()>.4?'#ffd982':'#d9982f',lift:2,sh:.5,rim:.7,rough:0})}}
 let g=c.createLinearGradient(0,-20,0,210);g.addColorStop(0,'rgba(14,9,14,.55)');g.addColorStop(1,'rgba(14,9,14,0)');c.fillStyle=g;c.fillRect(-99,-99,1400,320);
 grain(b,.5);return fade(b,474,634,true)}

// ---------- middle: soft dark planes, cut from the same dusk as the backdrop ----------
const VB=[[560,'#5b4231'],[740,'#3b3539'],[960,'#27304a'],[1180,'#243861'],[1420,'#2c4d80']];
const dusk=(c,k)=>{const g=c.createLinearGradient(0,560,60,1420);for(const[y,q]of VB)g.addColorStop((y-560)/860,k<0?mix(q,'#060a17',-k):mix(q,'#86aee6',k));return g};
const NR={rc:'150,186,240',rim:.2,dark:.3,rough:1.6};
const arch=(cx,w,top,bot=1700)=>{const p=[];for(let i=0;i<=40;i++){const a=Math.PI+i/40*Math.PI;p.push([cx+Math.cos(a)*w,top+w*1.05+Math.sin(a)*w*1.05])}return[...p,[cx+w*1.06,bot],[cx-w*1.06,bot]]};
const frond=(x,y,L,a,n,w,bend,seed)=>{const r=rng(seed),s=[];let X=x,Y=y,A=a;const sp=[[X,Y]];for(let i=0;i<n;i++){A+=bend/n;X+=Math.cos(A)*L/n;Y+=Math.sin(A)*L/n;sp.push([X,Y])}s.push(...G.strip(sp,[w*.32,2]));for(let i=1;i<n;i++){const u=i/n,l=w*(1.25-u*.85)*(2.0+r()*.4),B=a+bend*u;for(const v of[-1,1]){const d=B+v*(.95-.3*u),e=pol(...sp[i],d,l),m=pol(...sp[i],d-v*.34,l*.55),m2=pol(...sp[i],d+v*.30,l*.5);s.push(G.smooth([sp[i],m,e,m2])[0])}}return s};
const rootShape=(x,y,w,h,dir=1,seed=1)=>{const b=(seed%3-1)*w*.12;return G.smooth([[x-w*.5,y],[x-w*.46,y+dir*h*.35],[x-w*.32+b*.4,y+dir*h*.7],[x-w*.08+b,y+dir*h*.98],[x+w*.08+b,y+dir*h],[x+w*.30+b*.6,y+dir*h*.72],[x+w*.45,y+dir*h*.35],[x+w*.5,y]])};
const MID=[
 // 0 nested vaults
 [(c,x,y,s)=>{for(const[i,k]of[[0,.16],[1,.08],[2,0]])ply(c,[FULL,arch(x,250+i*92,y-400-i*66)],{fill:dusk(c,k),lift:20,...NR,seed:s+i})},(c,x,y,s)=>{for(const[i,k]of[[3.1,-.16],[4.2,-.34]])ply(c,[FULL,arch(x,250+i*76,y-380-i*52)],{fill:dusk(c,k),lift:26,...NR,seed:s+i})}],
 // 1 ridges of strata
 [(c,x,y,s)=>{for(let i=0;i<4;i++)ply(c,below(wave(y-250+i*78,46,s+i*3,1.5+i*.2,(i&1?-1:1)*70)),{fill:dusk(c,.17-i*.055),lift:20,...NR,seed:s+i})},(c,x,y,s)=>{for(let i=0;i<3;i++){const f=wave(y+20+i*105,40,s+20+i*5,1.2,0);ply(c,below(X=>f(X)-150*Math.pow(Math.abs(X-x)/600,2)+50),{fill:dusk(c,-.08-i*.12),lift:26,...NR,seed:s+i})}}],
 // 2 trabecular lattice opening on the light
 [(c,x,y,s)=>ply(c,[FULL,...cells(-240,460,1560,1100,150,s+2,{strut:24}).map(o=>o.q)],{fill:dusk(c,.02),lift:20,...NR,seed:s}),(c,x,y,s)=>ply(c,[FULL,...cells(-300,400,1700,1200,270,s+6,{strut:56,jit:.9,keep:p=>Math.hypot((p[0]-x)/1.05,p[1]-y)>330}).map(o=>o.q),G.blob(x,y,400,410,{seed:s+3,amp:.12})[0]],{fill:dusk(c,-.3),lift:28,...NR,seed:s+1})],
 // 3 hanging and rising fronds
 [(c,x,y,s)=>{const r=rng(s);for(let i=0;i<7;i++){const v=i%2?1:-1,X=x+v*(210+i*56+r()*40);ply(c,frond(X,520,520+r()*240,Math.PI/2+v*-.10,15,46,v*(.3+r()*.4),s+i),{fill:dusk(c,.10-i*.02),lift:18,...NR,rough:.8})}},(c,x,y,s)=>{const r=rng(s+4);for(let i=0;i<6;i++){const v=i%2?1:-1,X=x+v*(420+i*36+r()*30);ply(c,frond(X,i<3?1470:500,640+r()*160,(i<3?-1:1)*Math.PI/2+(i<3?1:-1)*v*.08,13,72,(i<3?-1:1)*v*.5,s+i*3),{fill:dusk(c,-.20-i*.03),lift:26,...NR,rough:1})}}],
 // 4 growth rings
 [(c,x,y,s)=>{for(let i=0;i<5;i++){const R=230+i*62;ply(c,[FULL,G.blob(x+i*8,y-i*6,R*1.04,R,{seed:s+1,amp:.05+i*.008,lobes:6})[0]],{fill:dusk(c,.20-i*.06),lift:16,...NR,seed:s+i})}},(c,x,y,s)=>{for(let i=0;i<3;i++){const R=520+i*54;ply(c,[FULL,G.blob(x-20+i*14,y+i*8,R*.94,R*.96,{seed:s+2,amp:.09,lobes:5})[0]],{fill:dusk(c,-.12-i*.13),lift:24,...NR,seed:s+i})}}],
 // 5 a wood of roots
 [(c,x,y,s)=>{const r=rng(s);for(let i=0;i<9;i++){const X=-20+i*138+(r()-.5)*50,d=Math.abs(X-x)/540,w=92+r()*40;ply(c,rootShape(X,500,w,230+d*330+r()*120,1,i+s),{fill:dusk(c,.11-r()*.08),lift:18,...NR,seed:i});}},(c,x,y,s)=>{const r=rng(s+3);for(let i=0;i<6;i++){const v=i%2?1:-1,X=x+v*(390+(i>>1)*88+r()*26);ply(c,rootShape(X,i<4?500:1500,150+r()*40,i<4?640+r()*180:520,i<4?1:-1,i+s),{fill:dusk(c,-.20-i*.035),lift:26,...NR,seed:i+9})}}]];
const plane=(k,far,sd,x,y)=>{const b=mk(-150,540,1380,900,.5);MID[k][far?0:1](b.c,x,y,sd);
 // the pool of light eats into the planes nearest to it
 const c=b.c;c.save();c.globalCompositeOperation='destination-out';glow(c,x,y,far?520:560,'0,0,0',far?.5:.9,far?430:470);c.restore();grain(b,.5);return fade(soft(b,far?5:3.2),560,760)};

// ---------- ground: a cut-open jaw at night; calm under the captions, rich below them ----------
const NB=[[1390,'#22375c'],[1450,'#182641'],[1590,'#141f39'],[1700,'#1f3459'],[1920,'#2f5288']];
const night=(c,k=0)=>{const g=c.createLinearGradient(0,1390,30,1920);for(const[y,q]of NB)g.addColorStop((y-1390)/530,k<0?mix(q,'#050915',-k):mix(q,'#9cc0f2',k));return g};
const GR={rc:'168,200,246',rim:.3,dark:.32,rough:1.5},AU='#e2ab48';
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
const windows=(c,L,sd,lit)=>L.forEach((o,i)=>{const d=lit(o.p),ins=()=>{c.fillStyle=mix('#0a1226','#e09a3a',clamp(d)*.75);c.fillRect(o.p[0]-200,o.p[1]-200,400,400);c.globalCompositeOperation='screen';glow(c,o.p[0]+4,o.p[1]+10,90,'255,196,96',clamp(d)*.7);c.globalCompositeOperation='source-over'};hole(c,[o.q],{fill:night(c,-.45),depth:8,rough:.8,seed:sd+i,rim:.45});hole(c,[shrink(o.q,[o.p[0]+2,o.p[1]+3],.70)],{depth:8,rough:.8,seed:sd+i+90,rim:.4,rc:'255,206,130',inside:ins})});
const GROUND=[
 // 0 strata with a nerve canal
 (c,s)=>{strata(c,s,1612,3,34,12,-.02,.12);strata(c,s+9,1722,4,52,16,-.02,.2);const f=wave(1772,16,s+3,1.1,40);canal(c,f,62,s)},
 // 1 bone windows
 (c,s)=>{const f=wave(1622,14,s,1.6,20);ply(c,below(f),{fill:night(c,.10),lift:12,...GR,seed:s});goldEdge(c,f);const g=X=>f(X)+30;windows(c,cells(-60,1640,1220,340,92,s+2,{strut:20,keep:p=>p[1]>g(p[0])+40}),s,p=>.12+.9*Math.exp(-(((p[1]-1800)/70)**2))*(.45+.55*Math.sin(p[0]/170+s)**2))},
 // 2 roots over the nerve
 (c,s)=>{strata(c,s+2,1660,4,66,14,-.12,.08);const f=wave(1846,10,s+3,1,16);canal(c,f,54,s);const r=rng(s);for(let i=0;i<7;i++){const X=40+i*166+(r()-.5)*26,h=128+r()*46,w=88+r()*16;const R=rootShape(X,1590,w,h,1,i+s);const tip=[X+((i+s)%3-1)*w*.12,1590+h];for(let k=0;k<3;k++){const e=X+(k-1)*16;line(c,G.smooth([tip,[tip[0]+(k-1)*5,tip[1]+20],[e,f(e)-14]],false)[0],k===1?3:2,k===1?'#ffd673':'#d8574a',.85)}
   ply(c,G.tf(G.offset(R,7),{}),{fill:'#0a1022',lift:5,...GR,rim:.25,seed:i});ply(c,R,{fill:night(c,.42),lift:4,...GR,rim:.5,seed:i+20});hole(c,rootShape(X,1580,w*.30,h*.92,1,i+s),{fill:'#0d1530',depth:5,rim:.5,rc:'255,206,130',inside:()=>{c.globalCompositeOperation='screen';glow(c,X,1650,90,'255,170,70',.75);c.globalCompositeOperation='source-over'}})}
  const e=wave(1606,9,s+8,2.2,10);const cap=curve(e),low=curve(X=>1540+0*X).reverse();c.save();ply(c,[[...cap,...low]],{fill:'#141f39',lift:11,...GR,rim:0,seed:s});c.restore();goldEdge(c,X=>e(X)-1,.75)},
 // 3 relief map
 (c,s)=>{strata(c,s,1626,2,46,12,-.05,.02);const r=rng(s+1);for(let i=0;i<9;i++){const X=-20+i*142+(r()-.5)*50,Y=1735+(i%2?96:0)+(r()-.5)*30,R=104+r()*46,n=5+(r()*2|0),sd=s+i;for(let k=0;k<n;k++){const u=1-k/n;ply(c,G.blob(X+k*3,Y-k*4,R*u*1.18,R*u*.74,{seed:sd,amp:.16,lobes:5}),{fill:night(c,-.08+k*.095),lift:6,sh:.5,...GR,seed:sd+k});}if(i%2){const u=.2;ply(c,G.blob(X+n*3,Y-n*4,R*u*1.1,R*u*.7,{seed:sd,amp:.16}),{fill:'#e6b04c',lift:4,...GR,rc:'255,240,200',rim:.6})}else line(c,(q=>[...q,q[0]])(G.blob(X+6,Y-8,R*(1-2/n)*1.18,R*(1-2/n)*.74,{seed:sd,amp:.16,lobes:5})[0]),1.6,AU,.7)}},
 // 4 scales
 (c,s)=>{const R=74;let row=0;for(let Y=1668;Y<2000;Y+=R*.56,row++)for(let X=-R+(row&1?R:0);X<W+R*2;X+=R*2)for(let i=0;i<4;i++){const k=1-i*.235;ply(c,G.ellipse(X,Y,R*k*1.02,R*k,56),{fill:night(c,-.10+row*.028+i*.075),lift:i?4:10,sh:.5,...GR,rim:.26,rough:.6,seed:row*17+X+i});if(i===1&&(row+Math.round(X/R/2))%3===0)line(c,G.arc(X,Y,R*k,R*k,180,360)[0].slice(0,46),1.7,AU,.8)}},
 // 5 vessel tree
 (c,s)=>{strata(c,s+4,1622,5,60,15,-.1,.1);const r=rng(s);c.globalCompositeOperation='screen';glow(c,560,1900,520,'255,150,60',.34,190);c.globalCompositeOperation='source-over';for(const[X,a,l,w,q,t]of[[150,-1.2,120,17,'#3f73c4','#a9ccff'],[960,-1.9,126,17,'#c9473f','#ff9a83'],[380,-1.75,112,15,'#c9473f','#ff9a83'],[760,-1.35,112,15,'#3f73c4','#a9ccff'],[560,-1.57,118,16,'#e2ab48','#fff0bd']])twig(c,X,1960,a,l,w,r,q,t)}];
function groundArt(k,sd){const b=mk(-40,1360,W+80,600),c=b.c;c.fillStyle=night(c,0);c.fillRect(-99,1300,1300,800);
 // calm band: three quiet sheets, one gold hair along the rim
 GROUND[k](c,sd);
 const e=wave(1404,15,sd+4,1.5,0);
 const g=c.createLinearGradient(0,1440,0,1625);g.addColorStop(0,'rgba(16,25,46,0)');g.addColorStop(.3,'rgba(16,25,46,.25)');g.addColorStop(1,'rgba(16,25,46,0)');c.fillStyle=g;c.fillRect(-99,1430,1300,200);
 const v=c.createLinearGradient(0,1780,0,1930);v.addColorStop(0,'rgba(4,7,18,0)');v.addColorStop(1,'rgba(4,7,18,.5)');c.fillStyle=v;c.fillRect(-99,1780,1300,200);
 // rake of light from the upper left
 c.globalCompositeOperation='screen';glow(c,120,1660,620,'120,160,230',.16,240);c.globalCompositeOperation='source-over';grain(b,.45);return b}
const rimLine=sd=>wave(1404,15,sd+4,1.5,0);

// ---------- foreground: dark, out of focus, just inside the frame ----------
const FRAME=[
 (c,v,X,s)=>{for(const[y,r,w]of[[760,210,58],[1130,250,66],[1480,190,50]])ply(c,G.blob(X-v*(r*.9-w),y,r*.9,r,{seed:s+y,amp:.08}),{fill:'#080d1c',lift:16,sh:.5,rim:.16,rc:'130,165,225',rough:1})},
 (c,v,X,s)=>{for(const[y,l,a]of[[1420,560,-1.42],[1060,430,-1.36],[640,360,1.5]])ply(c,frond(X-v*14,y,l,v>0?a:Math.PI-a,11,34,v*(a<0?.5:-.4),s+y),{fill:'#070c1a',lift:14,sh:.5,rim:.18,rc:'130,165,225',rough:.6})},
 (c,v,X,s)=>{const h=cells(X-v*30-150,540,300,1080,118,s+v,{strut:20,jit:.9}).map(o=>o.q);const e=noise1(s+v+9),p=[];for(let y=520;y<=1640;y+=14)p.push([X+v*(44+e(y/90)*20),y]);c.save();path(c,[[...p,[X-v*200,1640],[X-v*200,520]]]);c.clip();ply(c,[box(X-300,400,600,1400),...h],{fill:'#080d1c',lift:12,sh:.5,rim:.2,rc:'130,165,225',rough:1});c.restore()},
 (c,v,X,s)=>{for(const[y,w,h]of[[560,96,520],[900,84,470],[1240,96,360]])ply(c,G.tf(rootShape(0,0,w,h,1,s+y),{x:X-v*(w*.5-54),y,rot:v*4}),{fill:'#080d1c',lift:16,sh:.5,rim:.18,rc:'130,165,225',rough:1})}];
const sidePiece=(k,v,sd)=>{const X=v>0?0:W,b=mk(v>0?-70:W-110,560,180,1080,.5);FRAME[k](b.c,v,X,sd+(v>0?0:40));grain(b,.4);return fade(fade(soft(b,3.4),1560,1640,true),560,660)};
const cornerPiece=(v,sd)=>{const X=v>0?0:W,b=mk(v>0?-60:W-300,1600,360,360,.5);for(let i=0;i<3;i++)ply(b.c,G.blob(X-v*(40+i*34),1985+i*24,290-i*48,300-i*40,{seed:sd+i*3+(v>0?1:7),amp:.09}),{fill:['#0c1530','#0a1126','#070b1a'][i],lift:14,sh:.6,rim:.24,rc:'130,165,225',rough:1.4,seed:sd+i});grain(b,.4);return soft(b,2.4)};

// ---------- hooks for theatre.js ----------
const pick=S=>{const o=S.opts.backdrop,s=S.seed||1,a=Math.floor(s/6);return Array.isArray(o)?o:o!=null?[o%6,o%6,o%6]:[s%6,(s*5+a*2+1)%6,(s+a*3+2)%6]};
const lazy=f=>{let b;return()=>b||(b=f())};
module.exports={ground:true,
 behind(S,kind,out,o={}){S._bd={gx:o.gx??900,gy:o.gy??430};if(!['house','panel','hills','waves','sky'].includes(kind))return;
  const at=()=>S.opts.glowAt||[540,960],sd=(S.seed||1)*13+5,A=lazy(()=>plane(pick(S)[1],true,sd,...at())),B=lazy(()=>plane(pick(S)[1],false,sd+3,...at())),full=kind==='house';
  // pool of light and slow shafts
  const L=lazy(()=>{const b=mk(0,0,900,900,.4);glow(b.c,450,450,450,'96,146,226',.62);glow(b.c,450,470,250,'255,214,140',.20);return b}),R=lazy(()=>{const b=mk(-100,540,1280,900,.35),c=b.c,r=rng(sd);for(let i=0;i<5;i++){const x=-260+i*250+r()*90,w=46+r()*110,g=c.createLinearGradient(x,560,x+300,1400),a=.10+r()*.10;g.addColorStop(0,`rgba(255,214,140,${a})`);g.addColorStop(.5,`rgba(150,186,240,${a*.55})`);g.addColorStop(1,'rgba(150,186,240,0)');c.fillStyle=g;c.beginPath();c.moveTo(x,520);c.lineTo(x+w,520);c.lineTo(x+w*1.9+380,1440);c.lineTo(x+380,1440);c.fill()}return soft(b,16)});
  if(full)S.dyn(x=>put(x,A()),{z:-560}).sway({x:5,y:3,period:17});
  S.dyn((x,t)=>{const[gx,gy]=at(),k=1+.035*Math.sin(t*.7);x.globalCompositeOperation='screen';x.globalAlpha*=.8;x.translate(gx,gy);x.scale(k,k);x.drawImage(L().cv,-450,-450,900,900)},{z:-500});
  if(full)S.dyn(x=>put(x,B()),{z:-330}).sway({x:9,y:4,period:14,phase:.3});
  S.dyn((x,t)=>{x.globalCompositeOperation='screen';x.globalAlpha*=.75+.25*Math.sin(t*.5);put(x,R(),Math.sin(t*.16)*46)},{z:-300})},
 front(S){const p=pick(S),sd=(S.seed||1)*13+5,g=S._bd||{gx:900,gy:430},scrim=S.opts.scrim??['house','hills','waves','sky','panel'].includes(S._world),D=k=>lazy(k);
  // header relief: over the scrim, or behind the art when the scene has no scrim
  if(scrim||S._world==='house'){const h=D(()=>header(p[0],sd,g.gx,g.gy)),q=S.dyn((x,t)=>{put(x,h(),Math.sin(t*.33)*7,Math.sin(t*.27+1)*5);const k=.5+.5*Math.sin(t*.55);x.globalCompositeOperation='screen';x.globalAlpha*=.10+.12*k;const l=q._l||(q._l=(()=>{const b=mk(0,0,800,800,.3);glow(b.c,400,400,400,'255,196,96',1);return b})());x.drawImage(l.cv,g.gx-400,g.gy-400,800,Math.min(800,1040-g.gy))},{hud:true,order:scrim?191:-630})}
  if(S.opts.ground!==false){const art=D(()=>groundArt(p[2],sd)),f=rimLine(sd),top=(dy,o)=>{const s=below(f,-40,1120,1960);return S.paper(s,{color:'#1a2742',lift:34,thick:3,rough:1.2,tex:.35,lit:.3,seed:sd,hud:true,y:dy,py:0,px:0,...o,paint:c=>{put(c,art());for(const[d,a,w]of[[1.5,.75,2],[13,.22,1.3],[27,.12,1.2]])line(c,curve(X=>f(X)+d*(1+.25*Math.sin(X/130+d))),w,d<2?AU:'#9cc0f2',a)}})};
   S._g=[top(0,{order:46})];S._g[0].sub=true;top(112,{order:151}).coverOnly=true}
  if(S.opts.frame!==false){const k=[0,3,2,1,0,3][p[1]];for(const v of[1,-1]){const b=D(()=>sidePiece(k,v,sd));S.dyn(x=>put(x,b()),{hud:true,order:170,x:-v*30}).sway({x:5,y:12,rot:.25,period:11+v*2,phase:v*.2});const q=D(()=>cornerPiece(v,sd));S.dyn(x=>put(x,q()),{hud:true,order:171}).sway({x:7,y:5,period:9-v,phase:.4+v*.15}).sub=true}}}};
