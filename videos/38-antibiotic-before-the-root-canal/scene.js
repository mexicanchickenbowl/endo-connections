// Hero: one gold umbrella (prophylaxis is "cover"), rain = bacteria. It covers the right hearts, never the knee.
module.exports=(S,{K,G,D,E,PAL,Node,mix,lerp,clamp,measure,font,rng,createCanvas})=>{
const A=S.at.bind(S),B=S.B,PI=Math.PI,sin=Math.sin,cos=Math.cos,GET=Node.prototype.get;
S.world('hills',{seed:5,top:1130,gap:74,n:3,sun:false,light:'#34588c'});S.dust({n:12});
S.dyn(c=>{c.fillStyle='rgba(22,32,54,.86)';c.fillRect(0,1420,1080,60)},{hud:true,order:45.5}).sub=true;
S.headline('b1',{sub:'What the guidelines say'});S.headline('b7',{sub:'Not routine reasons for an antibiotic'});

// ================= helpers =================
const memo={};
// a sheet whose bake is shared by every copy with the same key
const P=(key,shape,o)=>{const n=S.paper(shape,o);if(key){const b=n.bake;n.bake=()=>memo[key]||(memo[key]=b())}return n};
const walk=(n,f)=>{f(n);(n.kids||[]).forEach(k=>walk(k,f))};
const line=(c,p,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
const label=(t,o)=>S.text(t,{size:36,weight:600,color:'enamel',lift:4,lh:1.04,ls:-.01,...o});

// ================= the umbrella =================
// local coordinates: 0,0 is the middle of the canopy's lower edge when open, tip at y -165, handle below
const HX=282,HS=.95,TX=592,KX=824; // home of the umbrella and heart, the tooth, the knee
const UR=245,UH=165,FAZ=[-90,-54,-18,18,54,90],BAZ=[-90,-66,-24,24,66,90];
const prof=(s,u)=>{const o=[sin(s*PI/2*.985),1-cos(s*PI/2)],q=[sin(PI*(s*.6+.07)),s];return[lerp(q[0],o[0],u),lerp(q[1],o[1],u)]};
const rib=(az,s,u,pull,back)=>{const k=sin(u*PI/2),R=lerp(27,UR,k),H=lerp(318,UH,u*u),sx=sin(az*PI/180),[X,Y]=prof(s,u),e=(back?15:-13)*k;let x=R*sx*X,y=-UH+H*Y+e*cos(az*PI/180)*Y;if(pull&&sx>0){const w=sx*X;x+=pull*265*Math.pow(w,1.35);y+=pull*(26*Math.pow(w,2)-46*w*(1-w))}return[x,y]};
const hem=(az,u,pull,back)=>{const p=[];for(let k=0;k<az.length-1;k++){const a=rib(az[k],1,u,pull,back),b=rib(az[k+1],1,u,pull,back),d=Math.hypot(b[0]-a[0],b[1]-a[1])*.17*(back?.55:1)*(1-.6*pull)+3,q=[];for(let i=0;i<=10;i++){const t=i/10;q.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)-d*4*t*(1-t)*(u<.5?-.6:1)])}p.push(q)}return p};
const canopy=m=>{const u=clamp(m),pull=clamp(m-1),side=(az)=>[...Array(15)].map((_,i)=>rib(az,i/14,u,pull)),L=side(-90),R=side(90),h=hem(FAZ,u,pull),T=['#d79c27','#f6cd63','#f4c14e','#e9b03a','#c98a20'];
 return{shape:[[...L,...h.flat(),...[...R].reverse()]],paint:c=>{for(let k=0;k<5;k++){const a=side(FAZ[k]),b=side(FAZ[k+1]).reverse(),bx=G.bbox([[...a,...h[k],...b]]),g=c.createLinearGradient(bx.x,0,bx.x+bx.w,0);g.addColorStop(0,mix(T[k],'white',.16));g.addColorStop(1,mix(T[k],'amber',pull&&k>2?.1:.28));c.fillStyle=g;c.beginPath();[...a,...h[k],...b].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
   if(u>.55){line(c,h[k].map(([x,y])=>[x,y-13]),4,'rgba(255,246,214,.55)')}}
  for(let k=1;k<5;k++){const a=side(FAZ[k]);line(c,a.map(([x,y])=>[x+2.4,y]),5,'rgba(110,62,10,.30)');line(c,a,2.4,'rgba(255,248,214,.62)')}
  if(pull>.04)for(let i=0;i<7;i++){const s=.35+i*.09,p=[];for(let j=0;j<=12;j++)p.push(rib(20+j*5.6,s,u,pull));line(c,p,3,`rgba(120,66,10,${(.26*pull).toFixed(2)})`)}}}};
const lining=m=>{const u=clamp(m),pull=clamp(m-1),h=hem(BAZ,u,pull,true).flat(),top=[...Array(15)].map((_,i)=>{const s=1-i/14*.55;return rib(90,s,u,pull,true)}),tl=[...Array(15)].map((_,i)=>rib(-90,.45+i/14*.55,u,pull,true));
 return{shape:[[...h,...top,...tl]],paint:c=>{if(u<.4)return;for(const az of BAZ.slice(1,5))line(c,[rib(az,.2,u,pull,true),rib(az,1,u,pull,true)],4,'rgba(246,220,160,.35)')}}};
const param=(fn,o,steps,max)=>{const seed=77,n=S.paper(fn(1).shape,{...o,px:0,py:0}),cache={};n.bakeAt=m=>{const i=Math.round(clamp(m,0,max)*steps);if(!cache[i]){const f=fn(i/steps),q=S.paper(f.shape,{...o,paint:f.paint,seed,px:0,py:0});S.nodes.pop();cache[i]=q.bake()}return cache[i]};return n};
const U={b:S.group({x:HX,y:1036,s:HS,order:12}),f:S.group({x:HX,y:1036,s:HS,order:42})};
U.lin=param(lining,{color:'#8a5a1e',to:'#5f3a14',lift:10,thick:3,rough:.7,res:1.6},24,2);
U.shaft=S.paper(G.rrect(-7,-UH,14,392,6),{color:'pale',to:'#8fa6c8',lift:6,thick:3,rough:.4,px:0,py:0});
U.hook=S.paper(G.strip([[0,172],[0,218],[4,246],[26,268],[52,254],[60,224]],[22,19]),{color:'blue2',to:'blue',lift:9,thick:4,rough:.5,px:0,py:0});
U.b.add(U.shaft,U.hook,U.lin);
U.can=param(canopy,{color:'gold',lift:15,thick:5,rough:.7,res:1.7},24,2);
U.tip=S.paper('M-7 6 L-5 -34 C-4 -42 4 -42 5 -34 L7 6Z',{x:0,y:-UH,color:'pale',to:'#8fa6c8',lift:6,thick:2,rough:.3,px:0,py:0});
U.cap=K.pill(S,{x:0,y:-76,s:.44,rot:-18,a:'blue2',b:'white'});
U.f.add(U.tip,U.can,U.cap);
for(const g of[U.b,U.f])g.sway({rot:1.6,y:3,period:4.2});
U.to=(t,p,d,e)=>{U.b.to(t,p,d,e);U.f.to(t,p,d,e);return U};U.set=(t,p)=>{U.b.set(t,p);U.f.set(t,p);return U};
U.m=(t,m,d=.4,e='out')=>{U.can.to(t,{m},d,e);U.lin.to(t,{m},d,e);return U};
U.open=(t,d=.42)=>{U.m(t,1,d,'out');U.cap.to(t+.04,{s:.44,a:1},.42,'spring');S.sfx(t,'whoosh',.8);return U};
U.shut=(t,d=.3)=>{U.m(t,0,d,'io');U.cap.to(t,{s:0},.2,'in');S.sfx(t+d-.06,'snip',.7);return U};
U.wide=(t,sx,d=.8,e='io')=>{U.can.to(t,{sx},d,e);U.lin.to(t,{sx},d,e);return U};
U.can.set(-1e8,{m:0});U.lin.set(-1e8,{m:0});

// ================= hearts, front view, apex to the viewer's right, with a window on the valve =================
const BEAT=.98;
const pulse=t=>{const ph=((t*BEAT)%1+1)%1;return Math.exp(-(((ph-.14)/.055)**2))+.5*Math.exp(-(((ph-.36)/.06)**2))};
const tube=(key,pts,w,col,o={})=>P(key,G.strip(pts,w),{color:col,to:mix(col,'night',.28),lift:7,thick:3,rough:.8,...o});
const WX=2,WY=30,WR=86;
const sector=(a,r)=>{const p=[],a0=(a-58)*PI/180,a1=(a+58)*PI/180;for(let i=0;i<=14;i++){const q=lerp(a0,a1,i/14);p.push([r*cos(q),r*sin(q)])}const c=[4*cos(a*PI/180),4*sin(a*PI/180)],e=p[14],b=p[0];for(let i=1;i<=9;i++){const t=i/9,bow=5*sin(t*PI);p.push([lerp(e[0],c[0],t)+cos((a+148)*PI/180)*-bow*.6,lerp(e[1],c[1],t)+sin((a+148)*PI/180)*-bow*.6])}for(let i=1;i<9;i++){const t=i/9,bow=5*sin(t*PI);p.push([lerp(c[0],b[0],t)+cos((a-148)*PI/180)*-bow*.6,lerp(c[1],b[1],t)+sin((a-148)*PI/180)*-bow*.6])}return[p]};
const heart=(kind,x,y,s,order)=>{const g=S.group({x,y,s,order}),b=S.group({}),h={g,b};g.add(b);b.amp=1;
 const art='#d9544d',vein='#3f73c4';
 b.add(tube('svc',[[-112,-206],[-116,-150],[-110,-84]],[40,44],mix(vein,'navy',.15)),
  tube('br1',[[4,-176],[-4,-206],[-6,-232]],20,art),tube('br2',[[34,-186],[38,-214],[42,-238]],18,art),tube('br3',[[66,-176],[80,-204],[90,-226]],18,art),
  tube('ao',[[-14,-54],[-28,-122],[-8,-172],[42,-190],[92,-166],[106,-112]],[58,46],art,{lift:9}),
  P('ra','M-90 -112 C-130 -120 -166 -72 -164 -14 C-162 40 -136 78 -106 80 C-84 60 -80 0 -76 -64Z',{color:'#b8433f',to:'#8d2c30',lift:8,thick:3}));
 h.body=P('body','M-108 -66 C-64 -104 36 -110 98 -84 C150 -60 166 0 152 64 C138 120 100 170 70 190 C50 202 22 190 -14 168 C-68 136 -124 102 -134 42 C-142 -4 -132 -48 -108 -66Z',{color:'#d9534b',to:'#972a30',lift:12,thick:6,paint:c=>{c.lineCap='round';for(let i=0;i<13;i++){const u=i/12;c.strokeStyle=i%2?'rgba(90,16,24,.17)':'rgba(255,190,160,.14)';c.lineWidth=5;c.beginPath();c.moveTo(-120+u*250,-60-sin(u*PI)*40);c.bezierCurveTo(-120+u*270,20,-90+u*230,100,-20+u*110,196);c.stroke()}const q=c.createRadialGradient(104,-34,4,104,-34,84);q.addColorStop(0,'rgba(255,214,190,.45)');q.addColorStop(1,'rgba(255,214,190,0)');c.fillStyle=q;c.fillRect(-200,-160,400,400)}});
 b.add(h.body);
 const fat='#f0bf85',cor='#8f1f2b';
 [[[96,-70],[112,-10],[108,60],[84,124],[66,184]],[[-98,-46],[-116,10],[-104,74],[-58,122]],[[110,30],[136,58],[142,82]]].forEach((l,i)=>b.add(P('fat'+i,G.strip(l,[16,6]),{color:fat,lift:2,thick:1.5,rough:.8}),P('cor'+i,G.strip(l,[7,2.5]),{color:cor,lift:0,thick:0,rim:0,rough:.3,shadow:0})));
 b.add(tube('pa',[[6,-44],[30,-104],[80,-134],[146,-122]],[62,38],vein,{lift:9}),P('la','M100 -92 C120 -116 158 -110 164 -82 C166 -58 140 -46 118 -54 C102 -62 94 -78 100 -92Z',{color:'#bd4742',to:'#8d2c30',lift:7}));
 if(kind==='transplant'){h.stitch=[];const seam=[[-140,-128],[-112,-120],[-76,-108],[-40,-96],[0,-88],[40,-84],[78,-96],[106,-118]],pp=G.smooth(seam,false)[0];for(let i=0;i<13;i++){const q=pp[Math.round(i/12*(pp.length-1))],n=P('st'+i,G.rrect(-3.5,-17,7,34,3),{x:q[0],y:q[1],rot:i%2?24:-24,color:'white',lift:4,thick:1.5,rough:.3,px:0,py:0});h.stitch.push(n);b.add(n)}}
 // the window
 h.win=S.group({x:WX,y:WY});b.add(h.win);
 h.win.add(P('cut',G.ellipse(0,0,WR+11),{color:'#f2a99b',to:'#d77c72',lift:5,thick:3}),P('dark',G.ellipse(0,0,WR),{color:'#5c1820',to:'#35090f',lift:0,thick:0,rim:-1,shadow:0}));
 h.valve=S.group({});h.win.add(h.valve);
 if(kind!=='congenital'){const pro=kind==='prosthetic',ro=pro?74:78,ri=pro?54:66;h.leaf=[];
  [-90,30,150].forEach((a,i)=>{const n=P(kind+'leaf'+i,sector(a,ri+4),{color:pro?'#f8e6cb':'#f3bda9',to:pro?'#e3bd97':'#d98d7c',lift:5,thick:2,rough:.5,px:(ri)*cos(a*PI/180),py:(ri)*sin(a*PI/180),paint:c=>{for(let j=-1;j<=1;j++)line(c,[[ri*.94*cos((a+j*26)*PI/180),ri*.94*sin((a+j*26)*PI/180)],[ri*.35*cos((a+j*14)*PI/180),ri*.35*sin((a+j*14)*PI/180)]],2.5,pro?'rgba(150,96,50,.25)':'rgba(140,50,50,.22)')}});n.get=function(p,t){const v=GET.call(n,p,t);return p==='s'?v*(1-.20*pulse(t+.02)):v};h.leaf.push(n);h.valve.add(n)});
  h.ring=P(kind+'ring',G.add(G.ellipse(0,0,ro),G.ellipse(0,0,ri)),{color:pro?'white':'#eb9f90',to:pro?'#d9cdb4':'#c56f64',lift:7,thick:pro?5:2,rough:.5,paint:pro?c=>{for(let i=0;i<24;i++){const q=i/24*2*PI;line(c,[[57*cos(q),57*sin(q)],[70*cos(q+.09),70*sin(q+.09)]],3.5,'rgba(63,115,196,.85)')}}:undefined});h.valve.add(h.ring);
  if(pro)[-30,90,210].forEach((a,i)=>h.valve.add(P('post'+i,G.ellipse(64*cos(a*PI/180),64*sin(a*PI/180),9),{color:'pale',to:'steel',lift:4,thick:2,rough:.2})))}
 else{ // septum seen through the window, with a hole and a patch that covers only part of it
  h.valve.add(P('sept',G.ellipse(0,0,WR-6),{color:'#d9685f',to:'#a63a3c',lift:3,thick:2,paint:c=>{for(let i=0;i<9;i++)line(c,[[-90,-70+i*18],[0,-60+i*18],[90,-74+i*18]],4,i%2?'rgba(90,16,24,.18)':'rgba(255,190,160,.18)')}}));
  h.hole=S.group({x:-4,y:6});h.hole.add(P('holr',G.blob(0,0,47,43,{seed:4,amp:.05}),{color:'#f2a99b',lift:2,thick:1}),P('hol',G.blob(0,0,38,34,{seed:4,amp:.05}),{color:'#2a070d',lift:0,thick:0,rim:-1,shadow:0}));h.valve.add(h.hole);
  h.patch=S.group({x:20,y:-16,rot:12});h.patch.add(P('patch',G.rrect(-34,-32,68,64,12),{color:'gold',to:'gold2',lift:8,thick:3,paint:c=>{c.setLineDash([9,7]);c.strokeStyle='rgba(20,33,63,.6)';c.lineWidth=3.5;c.strokeRect(-26,-24,52,48);c.setLineDash([])}}));h.valve.add(h.patch)}
 // clump of infection on the valve (endocarditis)
 h.veg=S.group({x:16,y:10});[[0,0,30,2],[-30,16,20,5],[22,24,17,7],[24,-16,15,9],[-14,-24,14,3]].forEach(([X,Y,r,sd],i)=>h.veg.add(P('veg'+i,G.blob(X,Y,r,r*.92,{seed:sd,amp:.16}),{color:i%2?'#7c1a22':'#a3242b',to:'#4c0c14',lift:5,thick:3})));h.win.add(h.veg);h.veg.set(-1e8,{s:0});
 b.k.amp=[{t:-1e9,d:0,a:.03,b:.03,e:E.lin}];b.get=function(p,t){const v=GET.call(b,p,t);return p==='s'?v*(1+GET.call(b,'amp',t)*pulse(t)):v};
 h.dim=(t,v,d=.35)=>walk(g,n=>{if(n.shape)n.to(t,{shade:v},d)});
 return h};

// ================= the new knee, side view, thigh runs off the right edge =================
const KN=S.group({x:KX,y:1000,order:22});
{const flesh=S.paper('M470 -132 C330 -146 150 -146 20 -138 C-60 -134 -128 -104 -142 -44 C-150 -6 -136 34 -124 66 C-112 104 -104 150 -96 210 C-88 280 -84 350 -70 700 L46 700 C66 380 112 300 116 226 C118 180 104 146 100 128 C150 122 320 120 470 126Z',{color:'#4f82cc',to:'#2a54a0',lift:18,thick:6,px:0,py:0,paint:c=>{line(c,[[100,128],[84,112],[76,92]],5,'rgba(16,34,80,.35)');line(c,[[-118,-80],[-134,-44],[-134,-10]],6,'rgba(207,223,245,.4)')}});
 const spk=(c,x0,y0,w,h,n,sd)=>{const r=rng(sd);for(let i=0;i<n;i++){c.fillStyle=r()>.5?'rgba(176,132,74,.55)':'rgba(150,104,54,.35)';c.beginPath();c.ellipse(x0+r()*w,y0+r()*h,3+r()*6,2+r()*4,r()*3,0,7);c.fill()}};
 const fib=S.paper('M44 118 C58 112 74 118 74 134 C70 170 58 300 46 700 L30 700 C40 300 44 180 44 118Z',{color:'#cfa467',to:'#a97f47',lift:4});
 const fem=S.paper('M470 -78 C330 -72 170 -76 74 -84 C40 -98 0 -102 -30 -92 C-74 -76 -84 -32 -70 0 C-56 34 -16 50 22 44 C54 38 66 16 74 -2 C170 -10 330 -8 470 -10Z',{color:'bone',to:'marrow',lift:8,thick:4,paint:c=>{spk(c,-70,-90,150,130,60,3);line(c,[[90,-28],[280,-30],[470,-30]],5,'rgba(120,82,40,.28)')}});
 const tib=S.paper('M-68 96 L72 96 C74 130 42 158 36 206 C30 290 26 380 24 700 L-42 700 C-44 380 -46 280 -52 206 C-58 160 -72 128 -68 96Z',{color:'bone',to:'marrow',lift:8,thick:4,paint:c=>{spk(c,-70,100,140,110,46,8);line(c,[[-8,200],[-8,330],[-8,700]],5,'rgba(120,82,40,.28)')}});
 const keel=S.paper('M-16 90 L18 90 L9 188 C7 198 -5 198 -7 188Z',{color:'#dfe6ee',to:'#93a6bf',lift:3,thick:2,rough:.4});
 const cap=S.paper(G.arc(-2,-26,56,84,58,292),{color:'#eef2f7',to:'#8fa3bd',lift:9,thick:4,rough:.4,paint:c=>{c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=7;c.beginPath();c.arc(-2,-26,75,2.2,3.9);c.stroke()}});
 const poly=S.paper('M-66 62 C-40 72 30 72 70 56 L72 82 L-68 82Z',{color:'white',to:'#e4d9bd',lift:4,thick:2,rough:.4});
 const tray=S.paper(G.rrect(-74,80,152,18,6),{color:'#eef2f7',to:'#8fa3bd',lift:7,thick:3,rough:.3});
 const pat=S.paper(G.blob(-108,-40,20,38,{seed:3,amp:.06}),{color:'bone',to:'marrow',lift:7,thick:3});
 KN.add(flesh,fib,fem,tib,keel,tray,poly,cap,pat);KN.shine=S.dyn((c,t)=>{const u=GET.call(KN.shine,'m',t);if(u<=0||u>=1)return;c.save();c.beginPath();c.arc(-2,-26,84,58*PI/180,292*PI/180);c.arc(-2,-26,56,292*PI/180,58*PI/180,true);c.closePath();c.clip();c.fillStyle='rgba(255,255,255,.8)';const x=lerp(-150,130,u);c.beginPath();c.moveTo(x,-130);c.lineTo(x+34,-130);c.lineTo(x-26,80);c.lineTo(x-60,80);c.fill();c.restore()},{});KN.add(KN.shine);
 KN.sway({rot:.7,period:5.4})}
KN.glint=t=>KN.shine.set(t,{m:0}).to(t,{m:1},.6,'lin');

// ================= the molar that hangs in the cloud =================
const cloudShape=cs=>{const p=[];for(let a=0;a<360;a+=3){const dx=cos(a*PI/180),dy=sin(a*PI/180);let best=10;for(const[X,Y,R]of cs){const b=dx*X+dy*Y,d=b*b-(X*X+Y*Y-R*R);if(d>0)best=Math.max(best,b+Math.sqrt(d))}p.push([best*dx,best*dy])}return[p]};
const TC={g:S.group({x:TX,y:782,order:80}),bk:S.group({x:TX,y:782,order:76})};
TC.bk.add(S.paper(cloudShape([[-470,-62,74],[-370,-90,96],[-240,-90,110],[-90,-80,130],[70,-90,136],[220,-84,112],[340,-84,92],[430,-56,70],[-140,-40,86],[160,-44,88]]),{color:'#33476d',to:'#1e2c4c',lift:24,thick:5,rough:2}).sway({x:9,period:9}));
TC.bk.add(S.paper(cloudShape([[-330,-62,58],[-230,-76,78],[-90,-76,98],[60,-80,102],[190,-70,82],[290,-54,58]]),{color:'#4a6596',to:'#2c4068',lift:18,thick:5,rough:2}).sway({x:-8,period:7.5}));
TC.tooth=K.tooth(S,{x:0,y:0,s:.41,pulp:'pdl'});TC.g.add(TC.tooth);
const gpT=S.paper(D.lowerMolarPulp,{color:'orange',to:'#d2722f',lift:0,thick:0,rim:0});TC.tooth.add(gpT);gpT.show(B.b8.t0);
TC.g.add(S.paper(cloudShape([[-46,0,40],[0,-14,46],[44,4,36]]),{x:-118,y:-66,color:'#7e9cc8',to:'#48638f',lift:12,thick:4,rough:1.4}).sway({x:5,period:6}),S.paper(cloudShape([[-44,4,34],[4,-14,46],[48,0,38]]),{x:120,y:-60,color:'#6f8ebd',to:'#405a87',lift:12,thick:4,rough:1.4}).sway({x:-5,period:6.6}));
TC.tooth.sway({rot:2,period:4.6});
TC.to=(t,p,d,e)=>{TC.g.to(t,p,d,e);TC.bk.to(t,p,d,e);return TC};TC.set=(t,p)=>{TC.g.set(t,p);TC.bk.set(t,p);return TC};

// ================= the hearts =================
const H=[heart('prosthetic',HX,1170,.78,20),heart('infected',417,1090,.66,21),heart('congenital',663,1090,.66,22),heart('transplant',910,1090,.66,23)];
H.forEach((h,i)=>h.g.sway({rot:1.1,period:4.4+i*.5,phase:i*.23}));
const H0=H[0];

// ================= rain =================
const germ=(sd,n)=>{const g=[];for(let i=0;i<n;i++){const a=-.5+i*.34;g.push([(i-(n-1)/2)*19*cos(a),(i-(n-1)/2)*19*sin(a)+(i%2?3:-3)])}const r=12.5,node=S.paper(cloudShapeAll(g,r),{color:'#f0686a',to:'#b72f3c',lift:8,thick:3,rough:.6,res:2,paint:c=>{for(const[x,y]of g){c.fillStyle='rgba(255,214,200,.75)';c.beginPath();c.arc(x-4,y-4.5,3.2,0,7);c.fill()}for(let i=1;i<g.length;i++){const m=[(g[i][0]+g[i-1][0])/2,(g[i][1]+g[i-1][1])/2],dx=g[i][0]-g[i-1][0],dy=g[i][1]-g[i-1][1],L=Math.hypot(dx,dy);line(c,[[m[0]-dy/L*8,m[1]+dx/L*8],[m[0]+dy/L*8,m[1]-dx/L*8]],2.4,'rgba(110,18,32,.5)')}}});S.nodes.pop();return node};
function cloudShapeAll(g,r){return cloudShape(g.map(([x,y])=>[x,y,r]))}
const GERM=[germ(1,3),germ(2,2),germ(3,4),germ(4,1),germ(5,3)];
const drops=[],R0=rng(38);
const drop=(t,x,y,o={})=>drops.push({t,x,y,vx:0,vy:200,g:560,k:Math.floor(R0()*GERM.length),s:.86+R0()*.34,r:R0()*360,rv:(R0()-.5)*160,floor:1306,die:3,...o});
// steady rain between two times over a range of x
const rain=(t0,t1,x0,x1,y,rate,o={})=>{const n=Math.round((t1-t0)*rate);for(let i=0;i<n;i++){const u=((i*.618)%1+R0()*.08)%1;drop(t0+(i+R0()*.7)/rate,lerp(x0,x1,u),typeof y==='function'?y(lerp(x0,x1,u)):y,{vx:(R0()-.5)*16,...o})}};
const settle=()=>{for(const d of drops){const pos=q=>[d.x+d.vx*q,d.y+d.vy*q+.5*d.g*q*q];d.end=d.t+d.die;let was=true;for(let q=0;q<d.die;q+=1/60){const[x,y]=pos(q),T=d.t+q;if(!d.noU){const ux=GET.call(U.b,'x',T),uy=GET.call(U.b,'y',T),us=GET.call(U.b,'s',T),um=U.can.get('m',T);if(T>=U.b.t0&&um>.7){const w=UR*us*U.can.get('sx',T),k=(x-ux)/w;if(Math.abs(k)<.985){const top=uy-UH*us*Math.sqrt(1-k*k)-12;if(y>=top&&was){d.hit={q,x,y:top,vx:k*230+(k>=0?1:-1)*(40+R0()*70),vy:-(190+R0()*90)};d.end=T+.62;break}was=y<top}else was=y<uy}}const fl=typeof d.floor==='function'?d.floor(x,T):d.floor;if(y>=fl){d.end=T+.16;d.land=T;break}}}};
S.dyn((c,t)=>{const A0=c.globalAlpha;for(const d of drops){if(t<d.t||t>=d.end)continue;const q=t-d.t;let x,y,a=clamp(q/.12),s=d.s,h=d.hit;if(h&&q>h.q){const w=q-h.q;x=h.x+h.vx*w;y=h.y+h.vy*w+520*w*w;a*=clamp((d.end-t)/.3)}else{const e=d.land&&t>d.land?d.land-d.t:q;x=d.x+d.vx*e;y=d.y+d.vy*e+.5*d.g*e*e;if(d.land&&t>d.land){const u=(t-d.land)/.16;a*=1-u;s*=1+u*.35}else a*=clamp((d.end-t)/.35)}
 const m=GERM[d.k].bake(),sh=m.sh[0];c.save();c.translate(x,y);c.save();c.translate(5,9);c.rotate((d.r+d.rv*q)*PI/180);c.scale(s,s);c.globalAlpha=A0*a*.5;c.drawImage(sh.c,m.x-sh.p,m.y-sh.p,sh.w,sh.h);c.restore();c.rotate((d.r+d.rv*q)*PI/180);c.scale(s,s);c.globalAlpha=A0*a;c.drawImage(m.face,m.x,m.y,m.w,m.h);c.restore()}},{order:75});

// ================= b1: rain, a heart with a new valve, a new knee =================
{const v=A('b1','valve'),a=A('b1','Antibiotic')-.1,k=A('b1','knee')-.1,u=A('b1','Usually')-.08,rc=A('b1','root')-.05;
 H0.valve.to(v-.1,{rot:120},.7,'back');S.sfx(v-.1,'tick',.7);H0.ring.to(v-.1,{s:1.16},.2,'out').to(v+.12,{s:1},.45,'spring');
 // a capsule drops in and becomes the umbrella
 for(const n of[U.shaft,U.hook,U.lin,U.can,U.tip])n.show(a-.03);U.cap.set(-1e8,{s:.8}).from(a-.42,{y:-420,rot:-160,s:.5},.36,'in');U.b.t0=U.f.t0=a-.42;U.cap.to(a,{s:.44},.3,'out');
 U.m(a,1,.4,'out');S.sfx(a-.42,'drop',.6);S.sfx(a,'whoosh',.9);U.set(a,{s:.8}).to(a,{s:HS},.6,'spring');
 TC.tooth.to(rc,{s:.47},.2,'out').to(rc+.22,{s:.41},.5,'spring');
 KN.glint(k);S.sfx(k,'slide',.5);U.to(k,{x:452,y:1006,rot:15},.5,'io').to(u,{x:HX,y:1036,rot:0},.8,'spring');S.sfx(u,'whoosh',.5);KN.to(k,{y:'-=16'},.22,'out').to(k+.22,{y:'+=16'},.4,'bounce')}

// ================= b2 and b3: the canopy widens over four hearts =================
{const t=B.b2.t0-.15,f=A('b2','four')-.12,w=A('b2','worst')-.08;
 KN.to(t,{x:1420},.7,'in').sfx(t,'slide',.6);TC.to(t,{y:-60},.8,'in');const li=A('b2','limits')-.12;U.to(t+.1,{x:540,y:940,rot:0,s:1.2},.85,'io').to(li,{y:868,s:1},.7,'soft').wide(li,1.86,.75,'soft');S.sfx(li,'whoosh',.8);
 H0.g.to(t+.1,{x:540,y:1126,s:.94},.85,'io').to(li+.05,{x:170,y:1090,s:.66},.75,'soft');
 H.slice(1).forEach((h,i)=>h.g.from(f+i*.13,{s:0,y:'+=70'},.55,'back').sfx(f+i*.13,'pop',.5));
 H.forEach((h,i)=>{h.veg.to(w+i*.07,{s:1},.32,'back').to(w+1.0+i*.07,{s:0},.3,'in');h.b.to(w,{amp:.12},.1).to(w+1.1,{amp:.03},.3)});S.sfx(w,'thud',.6);
 // b3: one heart per phrase
 const X=[170,417,663,910],T=[A('b3','Prosthetic'),A('b3','past'),A('b3','certain'),A('b3','heart')].map(v=>v-.14),txt=['Valve\nor repair','Past\nendocarditis','Certain\ncongenital','Transplant,\nvalve disease'];
 T.forEach((a,i)=>{const e=T[i+1]??B.b3.t1+.1;S.sfx(a,'slide',.4);H.forEach((h,j)=>{if(j===i)h.g.to(a,{s:.88,y:1062},.45,'back');else if(j===i-1||i===0)h.g.to(a,{s:.6,y:1090},.35,'io');h.dim(a,j===i?0:.34,.3)});
  label(txt[i],{x:X[i],y:1280,order:60,size:i>2?35:36}).from(a+.05,{y:'+=26',a:0},.35,'soft').exit(B.b4.t0-.25,{a:0},.2)});
 // 1 new valve clicks in, then a clip on a leaflet
 const v=A('b3','valves'),r=A('b3','repair')-.06;H0.valve.to(v-.12,{s:1.4,rot:150},.2,'out').to(v+.08,{s:1,rot:120},.25,'in');S.sfx(v+.28,'tick',.9);
 H0.clip=S.group({x:0,y:-12,rot:0});H0.clip.add(S.paper('M-15 -34 L15 -34 L15 -22 L9 -22 L9 24 L1.5 30 L1.5 -14 L-1.5 -14 L-1.5 30 L-9 24 L-9 -22 L-15 -22Z',{color:'gold',to:'gold2',lift:8,thick:3,rough:.4}));H0.win.add(H0.clip);H0.clip.from(r,{y:-150,s:1.5},.35,'in').sfx(r+.33,'snip',.6);
 // 2 the infection sits on the valve, then goes, leaving a scar
 const p=A('b3','endocarditis');H[1].scar=S.group({x:16,y:10});H[1].scar.add(S.paper(G.star(0,4,13,30,7,12),{color:'#8c2a30',to:'#5a141c',lift:1,thick:0,rim:-1,rough:2.4}),S.paper(G.strip([[-22,-8],[0,6],[24,2]],[4,3]),{color:'#f7d2c2',lift:1,thick:1}));H[1].win.kids.splice(H[1].win.kids.indexOf(H[1].veg),0);H[1].win.add(H[1].scar);H[1].win.add(H[1].veg);
 H[1].veg.to(T[1]+.05,{s:1.12},.35,'back').to(p+.12,{y:'+=150',s:.5,rot:50},.5,'in').to(p+.62,{s:0},.01);H[1].scar.show(T[1]+.3);S.sfx(p+.12,'drop',.6);
 // 3 a hole and a patch that covers only part of it
 const c=A('b3','congenital');H[2].hole.to(T[2]+.1,{s:1.18},.3,'back');H[2].patch.from(c-.1,{x:120,y:-150,rot:80,s:1.3},.42,'soft').sfx(c+.2,'tap',.6);
 // 4 stitches, then a leaflet that hangs crooked
 const tr=A('b3','transplants')-.1,vd=A('b3','valve')-.06;H[3].stitch.forEach((n,i)=>n.from(tr+i*.045,{s:0},.22,'back'));S.sfx(tr,'snip',.5);H[3].leaf[1].to(vd,{rot:42,x:'-=14',y:'+=6',s:.9},.45,'spring').sfx(vd,'tap',.6)}

// ================= b4: two rain gauges =================
const FULL=370,BASE=1258;
const gauge=(x,name,mini)=>{const g=S.group({x,y:BASE,order:16}),q={g};
 q.back=S.paper(G.rrect(-108,-396,216,400,14),{color:'#1c2946',to:'#141d35',lift:16,thick:3,rough:.5});
 q.fill=o=>{const n=S.paper(G.rect(-96,-o,192,o),{color:'#ea5f63',to:'#a92c3a',lift:0,thick:0,rim:0,rough:.3,shadow:0,dir:'up',px:0,py:0,paint:c=>{const r=rng(o);for(let i=0;i<o/7;i++){const X=-90+r()*180,Y=-r()*o,k=8+r()*7;c.fillStyle=r()>.5?'rgba(255,190,180,.20)':'rgba(90,10,26,.20)';c.beginPath();c.arc(X,Y,k,0,7);c.arc(X+k*1.5,Y+3,k,0,7);c.fill()}}});q.liq=n;return n};
 return Object.assign(q,{done:f=>{const wall=S.paper(G.svg('M-134 -430 L-116 -430 L-97 -390 L-97 -8 L97 -8 L97 -390 L116 -430 L134 -430 L134 -412 L112 -384 L112 6 L-112 6 L-112 -384 L-134 -412Z'),{color:'#dce6f4',to:'#8fa6c8',lift:10,thick:4,rough:.5}),ticks=S.dyn(c=>{c.fillStyle='rgba(220,230,244,.75)';for(let i=1;i<=10;i++){const w=i%5?18:34;c.fillRect(-97,-8-FULL*i/10-2,w,4)}});g.add(q.back,f,ticks,wall);
  g.add(S.paper(G.rrect(-142,4,284,60,16),{color:'#24406a',to:'#1a2c50',lift:12,thick:4,rough:.5,paint:c=>{c.fillStyle=PAL.enamel;c.font=font(35,600);c.textAlign='center';c.fillText(name,24,47)}}));return q}})};
{const t=B.b4.t0,V=.49,gl=gauge(212,'No antibiotic'),gr=gauge(556,'Antibiotic'),ab=A('b4','2022')-.1,aw=A('b4','antibiotics')-.08,hf=A('b4','half')-.05;
 const fl=gl.fill(FULL),fr=gr.fill(FULL*V);gl.done(fl);gr.done(fr);
 for(const[q,i]of[[gl,0],[gr,1]])q.g.from(t-.1+i*.12,{y:'+=520'},.75,'soft').sfx(t-.1+i*.12,'slide',.6);
 // the four hearts fold down onto the two gauges: both groups are high-risk patients
 H.forEach((h,i)=>{h.dim(t-.25,0,.3);h.g.to(t-.2,{x:[93,93,446,446][i],y:BASE+34,s:i%3?.02:.155},.7,'io');h.g.order=0});
 [1,2].forEach(i=>H[i].g.exit(t+.45,{s:0},.1));
 U.to(t-.2,{x:690,y:812,s:.72},.8,'io').wide(t-.2,.98,.7);
 for(const n of[fl,fr])n.set(-1e8,{wipe:0}).to(ab,{wipe:1},hf-ab+.15,'sine');S.sfx(ab,'drop',.5);U.to(aw,{s:.84},.16,'out').to(aw+.16,{s:.72},.5,'spring');U.cap.to(aw,{s:.62},.16,'out').to(aw+.16,{s:.44},.5,'spring');S.sfx(aw,'pop',.5);
 const one=S.text('1.0',{x:212,y:BASE-FULL+52,size:66,color:'white',order:76,lift:4}).from(hf,{s:0},.4,'back');
 // the 1.0 level carried across, and the drop to 0.49
 const lv=S.dyn((c,tt)=>{const p=E.out(clamp((tt-hf-.1)/.45)),y=BASE-FULL,y2=BASE-FULL*V;c.strokeStyle=PAL.yellow;c.lineWidth=5;c.lineCap='round';c.setLineDash([16,13]);c.beginPath();c.moveTo(324,y);c.lineTo(lerp(324,652,p),y);c.stroke();c.setLineDash([]);const q=E.out(clamp((tt-hf-.45)/.4));if(q>0){const e=lerp(y+10,y2-8,q);c.lineWidth=8;c.beginPath();c.moveTo(556,y+12);c.lineTo(556,e);c.moveTo(538,e-20);c.lineTo(556,e);c.lineTo(574,e-20);c.stroke()}},{order:31});
 const x=B.b5.t0-.2,num=S.text('0.49',{x:890,y:960,size:132,color:'yellow',order:30}).from(hf-.05,{s:.3,a:0},.5,'back').sfx(hf-.05,'pop',.7),a1=label('odds ratio',{x:890,y:1052,size:44,order:30}).from(hf+.15,{a:0,y:'+=20'},.35),a2=label('US claims data,\nassociation only',{x:890,y:1142,size:36,order:30,color:'steel'}).from(A('b4','after')-.05,{a:0,y:'+=20'},.35);{const q=A('b4','endocarditis')-.1;[0,3].forEach(i=>H[i].g.to(q,{s:.235},.18,'out').to(q+.2,{s:.155},.5,'spring'));S.sfx(q,'thud',.4)}
 [num,a1,a2,one,lv].forEach(n=>n.exit(x,{a:0},.2));
 gl.g.exit(x,{y:'+=560'},.45);gr.g.exit(x+.05,{y:'+=560'},.45);[0,3].forEach(i=>H[i].g.to(x+(i?.05:0),{y:'+=560'},.45,'in'));
 U.shut(x-.1,.25).to(x,{y:380,rot:-20},.6,'in');U.off=x+.6}

// ================= b5: extraction, surgery, root canal =================
const J=K.jaw(S,{x:540,y:884,s:.86,pulp:'pulp',seed:6});J.o.order=14;
const RT=J.parts.teeth[0],EX=J.parts.teeth[1],SX=J.parts.teeth[2],JS=.66,JX=300+398*JS,JY=838;
{const t=B.b5.t0-.12,e=A('b5','extractions')-.05,s=A('b5','surgery')-.05,m=A('b5','2024')-.2,rc=A('b5','root')-.1,no=A('b5','clear')-.1,z=B.b6.t0-.1;
 J.from(t,{y:'+=640'},.6,'soft').sfx(t,'slide',.6);
 // the tooth being treated: necrotic canals, access cavity, file
 RT.add(S.paper(G.offset(G.svg(D.lowerMolarPulp),3),{color:'pdl',to:'#2c1610',lift:0,thick:0,rim:-1}),S.paper('M-74 -278 C-70 -230 -72 -180 -74 -112 L62 -112 C52 -190 50 -236 52 -277 C42 -290 30 -298 12 -299 C-14 -299 -34 -288 -54 -269Z',{color:'#4b2a1f',to:'#3a2018',lift:0,thick:0,rim:-1}));
 const F=K.file(S,{x:-104,y:268,s:.8,rot:5,len:612});RT.add(F);F.from(m+.2,{y:'-=560'},.6,'soft').sfx(m+.3,'slide',.5);for(let i=0;i<4;i++)F.to(m+1.0+i*.75,{y:'-=34'},.34,'sine').to(m+1.36+i*.75,{y:'+=34'},.34,'sine');
 // fresh two-rooted socket, open through the gum
 const neck=[...Array(25)].map((_,i)=>{const X=-117+i*9.75;return[X,-37-150*Math.pow(Math.abs(X)/199,3.2)]}),wet=S.paper([[...G.svg(D.lowerMolar)[0].filter(([,b])=>b>-36),...neck]],{color:'#c03a42',to:'#4e0e16',lift:0,thick:0,rim:-1.4});J.add(wet);J.kids.splice(J.kids.indexOf(wet),1);J.kids.splice(J.kids.indexOf(J.parts.gum)+1,0,wet);
 EX.to(e-.16,{rot:-5},.12).to(e-.03,{rot:6},.13).exit(e+.12,{y:'-=900',rot:18},.6,'in').sfx(e+.05,'tear',.8);
 // incision in the gum
 const slit=S.group({}),lens=(w,y0,y1)=>G.smooth([[202,y0],[202+w*.8,lerp(y0,y1,.3)],[204+w,lerp(y0,y1,.62)],[204,y1],[198-w,lerp(y0,y1,.6)],[200-w*.75,lerp(y0,y1,.3)]]);slit.add(S.paper(lens(34,-140,58),{color:'#f0b3b8',to:'#d98892',lift:6,thick:4}),S.paper(lens(20,-118,42),{color:'#b5303a',to:'#4e0e16',lift:0,thick:0,rim:-1.4}));J.add(slit);J.kids.splice(J.kids.indexOf(slit),1);J.kids.splice(J.kids.indexOf(wet)+1,0,slit);slit.px=202;slit.py=-40;for(const n of slit.kids)n.o.dir='down';slit.kids.forEach(n=>n.set(-1e8,{wipe:0}).to(s,{wipe:1},.42,'io'));slit.set(-1e8,{sx:.35}).to(s+.3,{sx:1},.5,'spring');
 const k=S.group({x:1300,y:560,rot:32,order:60});k.add(S.paper('M0 0 C-6 -40 4 -88 26 -118 L48 -108 L42 -22 C34 -8 16 -2 0 0Z',{color:'#f3f6fa',to:'#9fb2ca',lift:12,thick:2,rough:.3}),S.paper('M18 -108 L54 -94 L48 -430 C46 -448 24 -448 22 -430Z',{color:'steel',to:'#7f93ae',lift:14,thick:5,rough:.4,paint:c=>{for(let i=0;i<9;i++)line(c,[[24,-200+i*-18],[50,-196+i*-18]],4,'rgba(30,45,80,.35)')}}));
 k.show(s-.6).to(s-.6,{x:716,y:764},.5,'soft').to(s,{x:716,y:924},.42,'io').exit(s+.55,{x:1420,y:420},.4,'in').sfx(s,'snip',.8);
 // both spill; the tooth being treated barely drips
 const sock=(n,t0,d,x0,x1,y0,y1)=>{for(let i=0;i<n;i++){const u=R0();drop(t0+d*i/n+R0()*.05,lerp(x0,x1,R0()),lerp(y0,y1,u),{vx:(R0()-.5)*130,vy:60+R0()*160,g:620,noU:1,s:.95+R0()*.4})}};
 sock(16,e+.2,.7,425,470,1040,1150);sock(16,e+.2,.7,612,660,1040,1150);sock(14,e+1,Math.max(.2,m-e-1),430,655,1060,1150);
 sock(18,s+.2,.8,694,734,860,930);sock(7,s+1.05,Math.max(.2,m-s-1.05),694,734,860,930);
 // pull back: the three procedures side by side, then the pooled estimate for the root canal
 J.to(m,{x:JX,y:JY,s:JS},.9,'io').sfx(m,'whoosh',.5);
 for(let i=0;i<3;i++)drop(m+1.3+i*1.0,JX-398*JS+(i%2?117:-106)*JS,JY+318*JS,{vy:40,g:200,die:.6,noU:1,s:.85});
 const E0=m+.9;for(let i=0;i<Math.round((z-E0)*7);i++)drop(E0+i/7,i%2?JX+(R0()-.5)*170*1.2:JX+202*JS+(R0()-.5)*26,JY+(i%2?190:20)*JS+R0()*40,{vx:(R0()-.5)*40,vy:60,g:260,die:.7,floor:1066,noU:1,s:.8});
 const C=S.group({x:540,y:1204,order:50}),bx=q=>q-540,X=v=>313+Math.log2(v/.73)*500,Y=32;
 C.add(S.paper(G.rrect(-492,-122,984,248,34),{color:'#1b2030',to:'#17223a',lift:26,thick:4,rough:.4,px:0,py:0}));
 const ma=A('b5','meta-analysis')-.1;C.from(ma,{y:'+=330'},.65,'soft').sfx(ma,'slide',.6);
 const n1=S.text('1.04',{x:-346,y:-60,size:98,color:'yellow'}),n2=label('odds ratio, root canal',{x:-216,y:-83,size:38,align:'left'}),n3=label('mixed heart risks, 95% CI',{x:-216,y:-37,size:34,align:'left',color:'steel'});C.add(n1,n2,n3);
 n1.from(no,{s:.3,a:0},.5,'back').sfx(no,'pop',.6);n2.from(no+.12,{a:0,x:'+=30'},.35);n3.from(no+.24,{a:0,x:'+=30'},.35);
 C.add(S.dyn(c=>{c.fillStyle='rgba(201,211,222,.5)';c.fillRect(-440,Y-1.5,880,3);for(const v of[.5,2])if(X(v)>90&&X(v)<990)c.fillRect(bx(X(v))-2,Y-12,4,24)}));
 const one=S.paper(G.rrect(-4,-44,8,76,4),{x:0,y:Y,color:'yellow',lift:3,thick:1,rough:.2,dir:'up'});C.add(one);one.from(ma+.5,{wipe:0},.35,'out').sfx(ma+.5,'tick',.5);
 const st=S.paper(G.rrect(bx(X(.73)),-15,X(1.49)-X(.73),30,15),{y:Y,color:'steel',to:'#8fa3bd',lift:8,thick:3,rough:.4,dir:'right'});C.add(st);C.kids.splice(C.kids.indexOf(st),1);C.kids.splice(C.kids.indexOf(one),0,st);st.from(A('b5','link')-.1,{wipe:0},.55,'out').sfx(A('b5','link')-.1,'slide',.5);
 [['0.73',.73,-52],['1.49',1.49,52]].forEach(([q,v,d])=>{const w=label(q,{x:bx(X(v))+d,y:Y+1,size:38});C.add(w);w.from(A('b5','link')+.3,{a:0,s:.6},.3,'back')});
 const nl=label('1 = no difference',{x:0,y:Y+58,size:34,color:'yellow'});C.add(nl);nl.from(ma+.7,{a:0},.3);
 const dot=S.paper(G.ellipse(0,0,22),{x:bx(X(1.04)),y:Y,color:'red',to:'#b72f3c',lift:9,thick:4,rough:.4});C.add(dot);dot.from(A('b5','root')-.3,{y:'-=190',s:1.6},.4,'bounce').sfx(A('b5','root')-.05,'tap',.7);
 C.exit(z-.1,{y:'+=360'},.4);
 // push in on the root tip
 const q=2.5;J.to(z-.1,{s:q,x:540+503*q,y:920-326*q},.62,'in').exit(z+.36,{a:0},.18);S.sfx(z,'whoosh',.7)}

// ================= b6: one root tip, close up =================
{const t=B.b6.t0+.2,rc=A('b6','root')-.12,cv=A('b6','covers',1)-.1,pr=A('b6','periapical')-.08,x=B.b7.t0-.15;
 const g=S.group({x:0,y:0,px:540,py:920,order:15}),low=[];for(let X=-60;X<=1140;X+=20){const u=(X-540)/600;low.push([X,1052+22*sin(X/88)+12*sin(X/37+1)-70*u*u])}
 const root='M352 520 C372 690 428 838 496 908 C520 932 560 933 584 910 C650 840 706 690 728 520Z',Rs=G.svg(root);
 const slab=S.paper([[[-60,520],[1140,520],...low.reverse()]],{color:'bone',to:'#a9804a',lift:30,thick:9,rough:2,paint:c=>{const r=rng(21);for(let i=0;i<190;i++){const X=r()*1200-60,Y=540+r()*520,w=12+r()*26,h=8+r()*15,a=r()*3;c.fillStyle='rgba(150,104,54,.62)';c.beginPath();c.ellipse(X,Y,w,h,a,0,7);c.fill();c.fillStyle='rgba(96,62,30,.45)';c.beginPath();c.ellipse(X-3,Y-3,w*.7,h*.6,a,0,7);c.fill()}}});
 const lam=S.paper(G.offset(Rs,30),{color:'#f3e2ba',lift:2,thick:0,rim:0}),les=S.paper(G.blob(540,946,96,74,{seed:6,amp:.1}),{color:'#b5373d',to:'#4e0e16',lift:2,thick:0,rim:-1.4}),pdl=S.paper(G.offset(Rs,18),{color:'pdl',lift:0,thick:0,rim:-1});
 const cem=S.paper(Rs,{color:'#d8b173',to:'#b98d52',lift:10,thick:4}),den=S.paper('M376 520 C396 690 450 830 508 888 C524 902 554 903 570 889 C626 830 684 690 704 520Z',{color:'dentin',to:'#cda667',lift:1,thick:0,rim:-1,paint:c=>{for(let i=0;i<16;i++){const u=i/15;line(c,[[384+u*312,520],[440+u*200,720],[516+u*48,892]],2.4,'rgba(150,104,54,.18)')}}});
 const can=S.paper('M492 520 C500 680 522 830 534 934 L548 934 C556 830 582 680 592 520Z',{color:'#4b2a1f',to:'#2c1610',lift:0,thick:0,rim:-1.4});
 g.add(slab,lam,pdl,les,cem,den,can);
 const f=K.file(S,{x:541,y:912,s:1.55,rot:0,len:360});g.add(f);f.to(-1,{y:700},0).to(rc-.05,{y:912},.75,'io').sfx(rc,'slide',.7);
 for(let i=0;i<3;i++)f.to(rc+.95+i*.8,{y:'-=26'},.38,'sine').to(rc+1.35+i*.8,{y:'+=26'},.38,'sine');
 g.from(t-.14,{s:.55,a:0},.42,'out');g.exit(x,{y:'-=780'},.5,'in');
 const circ=[...Array(41)].map((_,i)=>[540+124*sin(i/40*2*PI),926-124*cos(i/40*2*PI)]);
 const ring=S.paper(G.add(G.ellipse(540,926,136),G.ellipse(540,926,112)),{color:'gold',to:'gold2',lift:16,thick:5,rough:.4,along:circ,alongW:60});g.add(ring);ring.set(-1e8,{reveal:0}).to(pr,{reveal:1},.55,'io');ring.show(pr);S.sfx(pr,'slide',.6);
 S.callout('ESC: root canals',{x:250,y:716,tx:512,ty:716,r:0,t0:A('b6','name')-.45,t1:x-.05});
 S.callout('AHA: periapical\nregion',{x:858,y:792,tx:640,ty:850,r:0,t0:pr+.2,t1:x-.05});
 // the umbrella opens where the drops come down
 U.set(cv-.35,{x:540,y:1560,rot:0,s:1.16}).to(cv-.34,{y:1292},.4,'soft').open(cv);
 rain(t+.5,x,448,632,985,8,{vy:90,g:520})}

// ================= b7: pacemaker, stent, joint =================
const PM=S.group({x:262,y:970,s:1.22,order:24}),SN=S.group({x:262,y:1212,s:1.2,order:25});
{PM.lead=S.paper(G.strip([[60,-86],[74,-150],[150,-172],[206,-120],[190,-40],[214,40],[190,110],[120,132]],11),{color:'#7ea2dc',to:'#3f73c4',lift:9,thick:3,rough:.4});
 PM.add(PM.lead,S.paper(G.ellipse(112,133,13),{color:'steel',lift:6,thick:2}),S.paper(G.rrect(-96,-122,196,84,22),{color:'#bcd2f2',to:'#7ea2dc',lift:12,thick:4,rough:.5,paint:c=>{for(const X of[-40,26]){c.fillStyle='rgba(20,33,63,.45)';c.beginPath();c.roundRect(X,-104,48,20,10);c.fill();c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.arc(X+58,-94,6,0,7);c.fill()}}}),
  S.paper('M-124 -56 C-124 -74 -112 -82 -96 -82 L98 -82 C114 -82 126 -72 126 -54 C130 30 92 116 0 118 C-92 116 -128 30 -124 -56Z',{color:'#eef2f7',to:'#8fa3bd',lift:18,thick:8,rough:.5,paint:c=>{c.strokeStyle='rgba(60,84,124,.45)';c.lineWidth=4;c.beginPath();c.moveTo(-104,-52);c.bezierCurveTo(-104,22,-76,96,0,98);c.bezierCurveTo(76,96,108,22,106,-50);c.stroke();c.strokeStyle='#3f73c4';c.lineWidth=8;c.lineJoin=c.lineCap='round';c.beginPath();[[-70,8],[-34,8],[-20,-16],[-2,46],[16,-26],[30,8],[70,8]].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}}));
 const cells=(w,h,nx,ny)=>{const o=[],cw=w/nx,ch=h/ny;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)for(const k of[0,1]){const X=-w/2+(i+k*.5)*cw,Y=-h/2+(j+k*.5)*ch,a=cw*.38,b=ch*.36;if(X-a<-w/2-2||X+a>w/2+2||Y-b<-h/2-2||Y+b>h/2+2)continue;o.push([[X,Y-b],[X+a,Y],[X,Y+b],[X-a,Y]])}return o};
 SN.add(S.paper(G.add(G.rrect(-150,-44,300,88,16),...cells(300,88,8,2).map(q=>[q])),{x:10,y:-9,color:'#5f7597',to:'#3d5174',lift:6,thick:2,rough:.3}),S.paper(G.add(G.rrect(-150,-44,300,88,16),...cells(300,88,8,2).map(q=>[q])),{color:'#eef2f7',to:'#a4b5cb',lift:14,thick:4,rough:.3}));
 const t=B.b7.t0,p=A('b7','Pacemakers')-.12,s=A('b7','stents')-.12,d=A('b7',"don't")-.08,j=A('b7','joints')-.15,n=A('b7','no')-.08,x=B.b8.t0-.2;
 U.to(t-.1,{x:290,y:844,s:.99},.7,'io');
 PM.from(p-.05,{x:-260,rot:-200},.62,'soft').sfx(p,'slide',.6);SN.from(s,{x:-320,rot:-160},.55,'soft').sfx(s,'slide',.5);
 U.shut(d,.26);PM.to(d+.16,{y:'-=12',rot:-5},.14,'out').to(d+.3,{y:'+=12',rot:-3},.35,'bounce');SN.to(d+.2,{rot:4},.4,'spring');
 // furled, it turns over and becomes a cane beside the new knee
 U.to(d+.42,{x:606,y:1082,rot:186,s:1.16,sx:-1},.75,'io');S.sfx(d+.42,'whoosh',.5);S.sfx(d+1.14,'tap',.8);
 KN.set(j-.05,{x:1460,y:968,s:1.16}).to(j,{x:836},.75,'soft').sfx(j,'slide',.6);KN.glint(j+.75);
 U.to(n,{y:1062},.14,'out').to(n+.14,{y:1082},.3,'bounce');S.sfx(n+.24,'tap',.8);KN.to(n,{y:'-=10'},.14,'out').to(n+.14,{y:'+=10'},.34,'bounce');
 [['Pacemaker',236,1106+0,p+.3],['Stent',262,1292,s+.3],['New joint',884,772,j+.45]].forEach(([w,X,Y,T],i)=>{if(!i){Y=774}label(w,{x:i?X:196,y:Y,size:42,order:60}).from(i?T:d+.3,{a:0,y:'+=20'},.35).exit(x,{a:0},.2)});
 PM.exit(x,{x:-300,rot:-120},.5,'in');SN.exit(x+.06,{x:-320,rot:-100},.5,'in');KN.to(x,{x:1480},.55,'in')}

// ================= b8: never tested in a trial; chewing every day =================
{const t=B.b8.t0-.15,rz=A('b8','randomized')-.1,tr=A('b8','tested')-.1,gd=A('b8','Guideline')-.2,ev=A('b8','everyday')-.05,ch=A('b8','chewing')-.05,dn=A('b8','dentistry')-.15,x=B.b9.t0-.2;
 H0.clip.hide(t-.2);H0.g.set(t-.1,{x:470,y:1640,s:.86}).to(t+.22,{y:1150},.6,'soft');
 U.to(t,{x:470,y:938,rot:360,s:1.28,sx:1},.6,'io').set(t+.62,{rot:0}).open(t+.4);rain(t+.55,gd-.4,130,830,600,12);
 // swing tag: tested in a trial? the other side says 0
 const T=S.group({x:790,y:930,order:44}),face=(paint)=>S.paper('M-128 84 L-60 34 L60 34 L128 84 L128 372 C128 384 122 390 110 390 L-110 390 C-122 390 -128 384 -128 372Z',{color:'white',to:'#e4d9bd',lift:16,thick:5,rough:.6,px:0,py:0,paint:c=>{c.fillStyle='#c9a063';c.beginPath();c.arc(0,74,15,0,7);c.fill();c.fillStyle='#2b3350';c.beginPath();c.arc(0,74,9,0,7);c.fill();c.textAlign='center';paint(c)}});
 const s1=S.paper(G.strip([[0,0],[4,36],[0,76]],5),{color:'gold',lift:4,thick:1,rough:.3}),fr=face(c=>{c.fillStyle=PAL.navy;c.font=font(39,700);['Randomized','trials of','prophylaxis'].forEach((l,i)=>c.fillText(l,0,176+i*52));c.fillStyle='rgba(42,84,160,.28)';c.fillRect(-84,316,168,10);c.fillRect(-84,342,120,10)}),bk=face(c=>{c.fillStyle=PAL.navy;c.font=font(210,700);c.fillText('0',0,308);c.font=font(40,600);c.fillText('trials',0,356)});
 T.add(fr,bk,s1);T.from(rz,{y:'-=60',rot:26,a:0},.7,'spring').sway({rot:3.4,period:2.6});S.sfx(rz,'slide',.5);fr.to(tr,{flip:90},.2,'in');fr.t1=tr+.2;bk.show(tr+.2).set(tr-.1,{flip:-90}).to(tr+.2,{flip:0},.4,'spring');S.sfx(tr+.1,'flip',.8);
 T.exit(gd,{y:'+=520',rot:40},.5,'in');
 // nobody carries it all day: furled and left against the side
 U.shut(gd-.12,.24).to(gd+.08,{x:88,y:1116,rot:176,s:1},.56,'io');S.sfx(gd+.6,'tap',.6);H0.g.to(gd+.1,{x:500,y:1178,s:.74},.7,'io');
 // sun and moon trade places behind two rows of teeth
 const SKY=752,sun=S.group({x:948,y:1330,order:-330}),moon=S.group({x:948,y:1330,order:-331}),rise=(q,T)=>q.to(T,{y:SKY},.45,'soft'),setq=(q,T)=>q.to(T,{y:1330},.34,'in');for(const q of[S.paper(G.star(0,0,66,92,14),{color:'gold2',lift:8,thick:2}),S.paper(G.ellipse(0,0,62),{color:'yellow',to:'#e8a93a',lift:10,thick:3})])sun.add(q);sun.sway({rot:6,period:5});moon.sway({rot:4,period:4});
 moon.add(S.paper('M26 -66 C-22 -74 -70 -40 -70 6 C-70 52 -22 82 24 66 C-10 52 -28 26 -28 0 C-28 -28 -8 -56 26 -66Z',{s:1.15,color:'pale',to:'#9db8df',lift:10,thick:4}));sun.show(gd);moon.show(gd);rise(sun,gd+.45);
 const row=(up)=>{const g=S.group({x:500,y:up?690:884,order:up?51:50}),f=up?1:-1,b=[];for(let i=-3;i<=3;i++){const w=[.265,.26,.235,.225,.235,.26,.265][i+3];b.push(S.paper(G.tf(G.svg(i===0||Math.abs(i)===1?'M-120 -56 C-146 -110 -170 -160 -160 -226 C-150 -280 -100 -300 -56 -296 C-30 -330 30 -330 56 -296 C100 -300 150 -280 160 -226 C170 -160 146 -110 120 -56 C60 -36 -60 -36 -120 -56Z':D.lowerMolarCrown),{s:w,sy:up?-w:w}),{x:i*90+Math.sign(i)*Math.max(0,Math.abs(i)-1)*7,y:f*(up?0:0)+f*2,color:'enamel',to:'#ddcfae',lift:9,thick:4}))}
  const gum=S.paper(up?'M-336 -4 C-352 -60 -300 -86 -200 -88 C-60 -92 60 -92 200 -88 C300 -86 352 -60 336 -4 C300 26 280 6 246 4 C210 28 180 6 146 4 C110 24 80 4 46 6 C10 24 -20 24 -46 6 C-80 4 -110 24 -146 4 C-180 6 -210 28 -246 4 C-280 6 -300 26 -336 -4Z':'M-336 4 C-352 60 -300 86 -200 88 C-60 92 60 92 200 88 C300 86 352 60 336 4 C300 -26 280 -6 246 -4 C210 -28 180 -6 146 -4 C110 -24 80 -4 46 -6 C10 -24 -20 -24 -46 -6 C-80 -4 -110 -24 -146 -4 C-180 -6 -210 -28 -246 -4 C-280 -6 -300 -26 -336 4Z',{color:'gum',to:'#b9606c',lift:12,thick:5});g.add(...b,gum);return g};
 const up=row(true),lo=row(false);up.from(gd+.3,{y:'-=420'},.55,'soft');lo.from(gd+.36,{x:'+=1000'},.55,'soft').to(gd+.92,{y:930},.25,'sine');S.sfx(gd+.25,'slide',.6);
 const food=S.group({x:500,y:800,order:49.5});food.add(S.paper(G.blob(0,0,58,40,{seed:3,amp:.08}),{color:'#c98a3c',to:'#8a5520',lift:8,thick:5,paint:c=>{const r=rng(4);for(let i=0;i<16;i++){c.fillStyle=i%3?'rgba(90,50,16,.55)':'rgba(255,224,160,.55)';c.beginPath();c.arc(r()*96-48,r()*60-30,3+r()*4,0,7);c.fill()}}}));food.from(gd+.75,{x:1200,rot:200},.5,'soft');
 const step=Math.max(.5,(dn-ev-.1)/3);for(let i=0;i<3;i++){const b=ev+i*step;lo.to(b,{y:882,x:500+(i%2?10:-10)},.16,'in').to(b+.2,{y:934,x:500},Math.min(.34,step-.24),'sine');up.to(b+.12,{y:684},.08).to(b+.2,{y:690},.2);food.to(b+.1,{s:[.78,.52,.0][i],rot:'+=70'},.1);S.sfx(b+.15,'thud',.5);
  for(let k=0;k<9;k++)drop(b+.16+R0()*.22,250+k*62+(R0()-.5)*30,968+R0()*14,{vy:80+R0()*70,g:620,noU:1,floor:X=>Math.abs(X-500)<96?1070+R0()*40:1306});
  const[dn1,up1]=i%2?[moon,sun]:[sun,moon];setq(dn1,b);rise(up1,b+.2)}
 // one dental visit: one small cloud, one drop
 TC.set(dn-.3,{x:1420,y:1112,s:.46}).to(dn-.2,{x:908},.6,'soft');drop(dn+.42,889,1112+318*.41*.46,{vy:30,g:420,noU:1,s:1});
 up.exit(x,{y:'-=460'},.45,'in');lo.exit(x,{x:'+=1100'},.5,'in');setq(moon,x);sun.hide(x+.4);moon.hide(x+.4);food.hide(x)}

// ================= b9: cover the right heart =================
{const t=B.b9.t0-.15,p=A('b9','precaution')-.12,i=A('b9','infection')-.1,k=A('b9','knee')-.1,u=A('b9','usually')-.08;
 TC.to(t,{x:TX,y:782,s:1},.8,'io');H0.g.to(t,{x:HX,y:1170,s:.78},.7,'io');KN.set(t-.05,{x:1420,y:1000,s:1}).to(t+.1,{x:KX},.8,'soft').sfx(t+.1,'slide',.5);
 U.to(p-.55,{x:HX,y:1036,rot:360,s:HS},.55,'io').set(p+.02,{rot:0}).open(p);
 rain(t+.7,S.dur,40,490,760,6.5);for(const[a,b]of[[TX-43,.0],[TX+48,.4]])for(let q=t+.8+b;q<S.dur;q+=1.15)drop(q,a,906,{vy:30,g:520});
 // stretched toward the knee it strains, then springs back to fit
 U.m(k,2,Math.min(.7,u-k-.1),'out');U.cap.to(k,{x:30,rot:-8},.5,'io').to(u,{x:0,rot:-18},.6,'spring');S.sfx(k,'slide',.6);U.m(u,1,.9,'spring');S.sfx(u,'whoosh',.8);KN.glint(u+.45);H0.b.to(u+.3,{amp:.045},.3);
 S.glow({x:HX,y:1150,r:330,color:'gold',a:0,order:10}).to(A('b9','hearts')-.1,{a:.42},.6,'out');H0.g.to(A('b9','hearts')-.1,{s:.86},.2,'out').to(A('b9','hearts')+.12,{s:.78},.6,'spring');
 rain(i-.7,i+.5,70,480,745,20);U.to(i,{y:1048},.1,'out').to(i+.12,{y:1036},.5,'spring');S.sfx(i,'thud',.4)}

// ================= rain of the opening beats =================
{const n=B.b2.t0;rain(-1.4,n-.1,44,486,760,11,{floor:(x,t)=>Math.abs(x-HX)<100?1050:1306});
 for(const[a,b]of[[TX-43,-1.2],[TX+48,-.9]])for(let q=b;q<n-.1;q+=.55)drop(q,a,906,{vy:30,g:520});
 rain(-1.2,A('b1','Usually')-.3,680,1040,760,3.2,{die:.5});
 rain(n+.5,B.b4.t0-.35,98,982,596,16);
 const a=A('b4','2022')-.45,e=B.b5.t0-.5,w=(v,t)=>1258-370*v*E.sine(clamp((t-a-.25)/(A('b4','half')-A('b4','2022')+.2)));
 rain(a,e,132,292,600,11,{floor:(x,t)=>w(1,t)});rain(a,e,452,870,600,16,{floor:(x,t)=>x<664?w(.49,t):1306})}

// ================= camera, cover =================
S.cam.to(.2,{s:1.045,x:-6,y:14},3.6,'sine').to(B.b2.t0-.2,{s:1,x:0,y:0},.9);
S.cam.to(B.b3.t0,{s:1.035,x:-12},1.2,'sine').to(A('b3','certain'),{x:12},1.2,'sine').to(B.b4.t0-.3,{s:1,x:0},.7);
S.cam.to(A('b6','covers',1),{s:1.05,y:12},1.6,'sine').to(B.b7.t0-.2,{s:1,y:0},.7);
S.cam.to(A('b9','usually')+.5,{s:1.035,x:-6,y:12},2.4,'sine');
S.coverAt=A('b1','root')+.1;S.coverCam={s:1.05,x:14,y:74};
settle();
};
