// Move a wisdom tooth into the gap. Hero: a wisdom tooth lifted like a seedling, its periodontal ligament a gold fringed sleeve that travels with it.
// The jaw is the garden bed. The plant marker asks "how long?" in beat 1 and answers it in the last beat.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
 const B=S.B,at=(b,w,n)=>S.at(b,w,n);
 S.world('house',{seed:36});{const n0=S.nodes.length;S.dust({n:14});for(const q of S.nodes.slice(n0))q.o.order=1}
 // the bone runs down behind the ground; shade the sliver that shows where the ground dips
 S.dyn(c=>{c.fillStyle='rgba(22,32,54,.86)';c.fillRect(0,1420,1080,40)},{hud:true,order:45.5}).sub=true;
 S.headline('b1',{sub:'Autotransplantation',text:'Move a\nwisdom tooth?'}).headline('b6',{sub:'The best timing isn\'t settled',text:'Closed apex:\nplan it'}).headline('b8',{sub:'3-year success, mature transplants'});

 // ====================================================================  shapes
 // w: wisdom tooth, closed apex (short, close roots that curve distally). o: same tooth, open apex (short flared roots). p: premolar. m: second molar
 const CROWN='-58 C-136 -104 -170 -146 -168 -206 C-166 -252 -148 -286 -112 -292 C-86 -296 -70 -276 -48 -262 C-30 -278 -12 -288 12 -288 C36 -287 50 -270 68 -256 C86 -274 106 -286 130 -280 C162 -272 174 -238 170 -198 C164 -144 134 -104 112 -58',
  DCROWN='-54 C-122 -96 -138 -130 -136 -172 C-134 -208 -118 -230 -98 -234 C-78 -236 -62 -218 -45 -206 C-28 -222 -8 -230 12 -230 C34 -228 50 -214 67 -202 C86 -216 102 -226 120 -220 C138 -212 142 -188 138 -164 C132 -126 118 -94 106 -54';
 const SH={
  w:{outer:`M-110 ${CROWN} C126 -8 146 52 152 122 C156 180 152 236 140 282 C134 298 120 298 113 284 C100 240 84 178 60 122 C46 92 28 64 6 60 C-16 64 -30 94 -38 126 C-48 180 -46 240 -40 290 C-42 306 -58 308 -68 294 C-100 250 -134 196 -142 128 C-144 60 -126 -8 -110 -58Z`,
   dentin:`M-104 ${DCROWN} C120 -4 139 56 145 124 C148 180 145 234 134 276 C130 286 124 286 120 276 C107 234 91 174 67 118 C52 84 32 56 6 52 C-22 56 -38 88 -46 124 C-56 178 -54 236 -48 284 C-50 294 -58 296 -64 286 C-92 244 -127 192 -135 127 C-137 62 -120 -4 -104 -54Z`,
   pulp:'M-76 -72 C-84 -98 -90 -122 -86 -150 C-74 -136 -66 -122 -52 -117 C-30 -122 32 -124 54 -118 C68 -124 76 -136 88 -148 C92 -120 86 -96 80 -70 C80 -48 88 -24 96 8 C108 58 118 108 123 164 C127 206 130 244 129 276 C122 244 114 204 107 166 C98 112 84 62 68 16 C60 -12 48 -28 32 -34 C12 -39 -12 -39 -32 -34 C-48 -28 -58 -12 -66 16 C-80 62 -88 110 -84 158 C-78 204 -66 246 -53 286 C-72 250 -92 204 -98 160 C-104 108 -100 56 -90 8 C-84 -24 -76 -48 -76 -72Z',neck:110,half:170},
  o:{outer:`M-110 ${CROWN} C122 -14 138 36 148 88 C154 120 164 150 172 180 Q122 160 70 186 C66 142 54 104 40 82 C30 66 20 60 6 60 C-10 60 -20 68 -28 84 C-42 106 -52 142 -58 186 Q-110 160 -162 180 C-154 150 -146 120 -140 88 C-132 36 -122 -14 -110 -58Z`,
   dentin:`M-104 ${DCROWN} C116 -12 131 38 141 90 C147 122 157 150 165 174 Q122 158 77 178 C73 138 61 100 46 78 C34 60 22 52 6 52 C-12 52 -24 62 -34 80 C-48 102 -59 138 -65 178 Q-110 158 -155 174 C-147 150 -139 122 -133 90 C-125 38 -116 -12 -104 -54Z`,
   pulp:'M-84 -70 C-92 -104 -98 -134 -92 -164 C-78 -148 -70 -134 -54 -130 C-30 -136 34 -136 56 -130 C72 -136 82 -148 94 -162 C100 -132 96 -100 88 -68 C90 -36 104 10 118 60 C130 104 146 140 158 172 Q122 158 83 176 C80 140 72 104 60 74 C48 40 44 -8 30 -24 C14 -32 -12 -32 -28 -24 C-42 -8 -46 40 -54 76 C-62 108 -68 142 -71 176 Q-110 158 -148 172 C-142 140 -128 104 -114 60 C-100 10 -88 -36 -84 -70Z',neck:110,half:170},
  p:{outer:D.premolar,dentin:'M-68 -56 C-88 -100 -96 -140 -92 -180 C-88 -216 -70 -240 -46 -244 C-26 -246 -12 -230 4 -220 C20 -232 38 -242 56 -236 C84 -228 94 -200 92 -172 C90 -136 82 -96 68 -56 C77 20 77 108 59 196 C48 254 30 306 8 326 C0 334 -8 330 -14 318 C-41 272 -59 206 -69 128 C-77 60 -75 0 -68 -56Z',
   pulp:'M-34 -70 C-40 -104 -44 -130 -42 -158 C-32 -146 -20 -140 2 -142 C22 -142 34 -148 44 -158 C46 -130 42 -100 34 -68 C34 10 30 110 20 190 C14 246 8 288 1 312 C-8 284 -20 240 -26 188 C-36 110 -38 10 -34 -70Z',neck:74,half:122},
  m:{outer:D.lowerMolar,dentin:D.lowerMolarDentin,pulp:D.lowerMolarPulp,neck:121,half:190}};
 // root part of an outline, left neck to right neck, pushed out by off
 const roots=(k,off=0,top=30)=>{const o=G.offset([G.svg(SH[k].outer)[0]],off)[0],n=o.length,i0=o.findIndex((q,i)=>q[1]>top&&o[(i-1+n)%n][1]<=top),r=[];for(let i=0;i<n;i++){const q=o[(i0+i)%n];if(q[1]<=top)break;r.push(q)}r.reverse();return[[r[0][0],top],...r,[r[r.length-1][0],top]]};
 const HOLE={w:roots('w',29).map(([a,b])=>[a,a>-34&&a<46&&b<104?104-Math.pow(Math.abs(a-6)/40,2)*-6:b]),m:roots('m',12),p:roots('p',28),
  o:[[-168,30],[-172,90],[-190,150],[-196,196],[-170,216],[-110,212],[-60,218],[-36,200],[-24,150],[-10,106],[6,90],[24,106],[38,150],[50,200],[72,218],[122,212],[182,216],[208,196],[200,150],[182,90],[176,30]]};
 HOLE.o=[HOLE.o[0],...G.smooth(HOLE.o,false)[0].slice(1)];
 const shift=(p,x,y=0)=>p.map(q=>[q[0]+x,q[1]+y]);
 const norm=(p,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[1]-a[1])/L,-(b[0]-a[0])/L]};

 // ====================================================================  the tooth and its gold sleeve
 const rootCol=mix('dentin','marrow',.42),outerPaint=c=>{c.fillStyle=rootCol;c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.lineTo(260,420);c.lineTo(-260,420);c.fill();
  c.strokeStyle='rgba(120,82,40,.30)';c.lineWidth=3;c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.stroke()};
 const glint=(k)=>c=>{outerPaint(c);const X=k==='p'?-84:k==='m'?-132:-120,Y=k==='p'?-236:k==='m'?-238:-226;c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(X,Y,15,38,.45,0,7);c.fill();c.beginPath();c.ellipse(X-24,Y+62,6,17,.1,0,7);c.fill()};
 // fringe: one row of short paper fibres standing off the root surface. keep(x,y) can leave some out
 const fibres=(k,keep=()=>true,{len=29,seed=3,gap=12.5}={})=>{const r=roots(k,0,-18),q=[],rr=rng(seed);let acc=gap;for(let i=1;i<r.length-1;i++){const d=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);acc+=d;if(acc<gap)continue;const[a,b]=r[i];if(!keep(a,b)||(k==='o'&&b>166))continue;acc=0;const n=norm(r,i),t=[-n[1],n[0]],L=len*(.82+rr()*.36),j=(rr()-.5)*8;q.push([[a+t[0]*4.8-n[0]*2,b+t[1]*4.8-n[1]*2],[a-n[0]*L+t[0]*(j+2.4),b-n[1]*L+t[1]*(j+2.4)],[a-n[0]*L+t[0]*(j-2.4),b-n[1]*L+t[1]*(j-2.4)],[a-t[0]*4.8-n[0]*2,b-t[1]*4.8-n[1]*2]])}return q};
 const band=(k,lo=-18,hi=1e9)=>{const r=roots(k,7,lo).filter((q,i)=>i%2===0&&q[1]<hi);return G.strip(r,12)};
 const sleeve=(k,keep)=>{const g=S.group({});if(!keep&&k!=='o')g.add(S.paper(band(k),{color:'#f3b936',to:'#dc9a22',lift:0,thick:0,rough:0,rim:0,shadow:0}));g.add(S.paper(fibres(k,keep),{color:'#ffdc80',to:'#f8c244',lift:3,thick:0,rough:0,rim:0,tex:.2,lit:.4}));return g};
 const DUSK='#a98480';
 const tooth=({k='w',x=540,y=900,s=1,order=20,pulp='pulp',fringe=true,keep,gp=false,hot=false}={})=>{const g=S.group({x,y,s,order}),p={},T=SH[k];
  p.outer=S.paper(T.outer,{color:'enamel',to:mix('enamel','dentin',.28),lift:16,thick:4,paint:glint(k)});p.dentin=S.paper(T.dentin,{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1});
  p.pulp=S.paper(T.pulp,{color:pulp,to:mix(pulp,'pdl',.25),lift:2,thick:0,rim:-1});g.add(p.outer);if(fringe){p.sleeve=sleeve(k,keep);g.add(p.sleeve)}g.add(p.dentin,p.pulp);
  if(hot){p.hot=S.paper(T.pulp,{color:'#e2766b',to:'#d65d55',lift:0,thick:0,rim:-1,dir:'up',shadow:0});p.hot.set(-9,{wipe:0});g.add(p.hot)}
  if(gp){p.gp=S.paper(T.pulp,{color:'orange',to:mix('orange','rust',.35),lift:0,thick:0,rim:-1,dir:'up',shadow:0});p.gp.set(-9,{wipe:0});g.add(p.gp)}
  g.parts=p;return g};

 // ====================================================================  the bed: bone with real holes, gum either side of each site
 const bed=({x=540,y=1060,s=.7,sites,ww=1100,wr=ww,hump=96,bot=640,order=5,seed=4})=>{const g=S.group({x,y,s,order}),xs=sites.map(q=>q.x),near=X=>sites.reduce((a,b)=>Math.abs(b.x-X)<Math.abs(a.x-X)?b:a);
  const crest=X=>{const n=near(X),d=Math.abs(X-n.x),h=SH[n.k].half+40;return 34-34*Math.pow(Math.min(1,d/h),2.2)};
  const t=[];for(let q=-ww;q<=wr;q+=10){const n=near(q),u=Math.min(1,Math.abs(q-n.x)/(SH[n.k].neck+18));t.push([q,-20-36*u*u])}
  g.add(S.paper([[...t,[wr,120],[-ww,120]]],{color:mix('gum','pdl',.34),to:mix('gum','pdl',.7),lift:4,thick:3,rough:1}),S.paper([[[-ww,16],[wr,16],[wr,400],[-ww,400]]],{color:'#3a1b15',to:'#1a0b0a',lift:0,thick:0,rim:0,shadow:0}));
  const top=[];let X=-ww;for(const h of sites){const H=HOLE[h.k];for(;X<h.x+H[0][0]-2;X+=20)top.push([X,crest(X)]);top.push(...shift(H,h.x));X=h.x+H[H.length-1][0]+4}for(;X<=wr;X+=20)top.push([X,crest(X)]);
  const r=rng(seed),sp=[],N=Math.round(420*(2*ww*bot)/(2200*600));for(let i=0;i<N;i++)sp.push([r()*2*ww-ww,60+r()*(bot-60),5+r()*13,r()]);
  const bone=S.paper([[...top,[wr,bot],[-ww,bot]]],{color:'bone',to:mix('bone','marrow',.35),lift:14,thick:5,res:Math.min(1.3,Math.max(.9,s*1.25)),paint:c=>{
   for(const[X,Y,R,k]of sp){c.fillStyle=k>.5?'rgba(176,132,74,.85)':'rgba(196,154,94,.75)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.35)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}
   c.lineJoin='round';for(const h of sites){c.beginPath();shift(HOLE[h.k],h.x).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.strokeStyle='#f1dcae';c.lineWidth=24;c.stroke();c.strokeStyle='rgba(150,108,56,.35)';c.lineWidth=3;c.stroke()}
   c.beginPath();for(let X=-ww;X<=ww;X+=20)X===-ww?c.moveTo(X,crest(X)):c.lineTo(X,crest(X));c.strokeStyle='#f1dcae';c.lineWidth=22;c.stroke()}});g.add(bone);
  const ends=[null,...sites,null],e=(h,sd)=>{const n=SH[h.k].neck,H=h.k==='m'?0:h.k==='p'?4:8;return[[h.x+sd*n,-58],[h.x+sd*(n+6+H*.5),-36],[h.x+sd*(n+15+H),0],[h.x+sd*(n+26+H),34],[h.x+sd*(n+30+H),66]]};
  g.gums=[];for(let i=0;i<ends.length-1;i++){const L=ends[i],R=ends[i+1],nL=L?SH[L.k].neck:0,nR=R?SH[R.k].neck:0,a=L?L.x+nL:-ww,b=R?R.x-nR:wr,t=[],wd=b-a;for(let q=a;q<=b;q+=8){const u=(q-a)/wd,v=!L?.5*E.sine(Math.min(1,(b-q)/150)):!R?.5*E.sine(Math.min(1,(q-a)/150)):Math.sin(u*Math.PI);t.push([q,-58-Math.min(hump,wd*.42+20)*Math.pow(Math.max(0,v),.75)])}
   const lo=[],bx=R?R.x-nR-34:wr,ax=L?L.x+nL+34:-ww;for(let q=bx;q>=ax;q-=12)lo.push([q,68+9*Math.sin(q/44)]);
   const o=S.paper([[...(L?e(L,1).slice(1).reverse():[]),...t,...(R?e(R,-1).slice(1):[]),...lo]],{color:'gum',to:mix('gum','pulp',.26),lift:12,thick:5,res:1});g.gums.push(o);g.add(o)}
  return g};

 // ====================================================================  moves
 const hover=(n,t0,t1,{y=8,rot=1,x=0}={},per=1.5)=>{let s=1;for(let t=t0;t<t1-.05;t+=per/2){const d=Math.min(per/2,t1-t);n.to(t,{y:(s>0?'-=':'+=')+y,rot:(s>0?'+=':'-=')+rot,...(x?{x:(s>0?'+=':'-=')+x}:{})},d,'sine');s=-s}return n};
 const crumbs=(t,x,y,n=9,col=['bone','marrow','gold'])=>{const r=rng(Math.round(x+y));for(let i=0;i<n;i++){const d=(i%2?1:-1)*(60+r()*120),q=S.paper(G.blob(0,0,4+r()*6,3+r()*5,{seed:i+2,amp:.3}),{x:x+(i%2?1:-1)*(40+r()*50),y,color:col[i%col.length],order:19,lift:6,thick:1,rough:0});q.show(t).to(t,{x:'+='+d,rot:200*(r()-.5)},.7,'out').to(t,{y:'-='+(30+r()*70)},.28,'out').to(t+.28,{y:'+=130'},.42,'in').to(t+.5,{a:0},.2,'lin').hide(t+.71)}};
 // hop to a new place and land there at time tl
 const land=(n,tl,to,{d=.7,h=120,rot=-7,g=.8,fall=.4}={})=>{const t=tl-d,{x,y,s}=to,y0=n.get('y',t),m={};if(x!==undefined)m.x=x;if(s!==undefined)m.s=s;n.to(t,m,d*.86,'io');n.to(t,{y:Math.min(y0,y)-h,rot},d*(1-fall),'out').to(tl-d*fall,{y:y+7,rot:0},d*fall,'in').to(tl,{y},.36,'spring');if(g)S.sfx(tl-.03,'thud',g);return n};
 // drop in from above, first seen at tl-d
 const dropIn=(n,tl,{from=620,d=.5,g=.5}={})=>{n.from(tl-d,{y:'-='+from,rot:9},d,'in').to(tl,{y:'-=6'},.09,'out').to(tl+.09,{y:'+=6'},.3,'spring');if(g)S.sfx(tl-.03,'tap',g);return n};
 const base=(n,o)=>{for(const p in o)n.k[p]=[{t:-1e9,d:0,a:o[p],b:o[p],e:E.lin}];return n};
 const sink=(n,t,d=.45,y=820)=>n.exit(t,{y:'+='+y},d,'in');

 // ====================================================================  plant marker: a cream card on a stake whose card can flip over
 const marker=({x,y,w,h,stake=300,order=22,rot=0})=>{const g=S.group({x,y,order,rot}),st=S.paper(`M-13 ${h*.3} L13 ${h*.3} L12 ${h/2+stake-30} L0 ${h/2+stake} L-12 ${h/2+stake-30}Z`,{color:'#d8ae6c',to:'#a97a3c',lift:10,thick:4});g.add(st);let cur;
  const face=paint=>S.paper(G.rrect(-w/2,-h/2,w,h,20),{color:'#fbf3df',to:'#ecdcb6',lift:16,thick:5,rough:.6,px:0,py:0,paint:c=>{c.strokeStyle='rgba(217,154,31,.9)';c.lineWidth=6;c.beginPath();c.roundRect(-w/2+13,-h/2+13,w-26,h-26,12);c.stroke();c.fillStyle=PAL.night;c.textAlign='center';c.textBaseline='alphabetic';if(paint)paint(c)}});
  g.face=paint=>{cur=face(paint);g.add(cur);return g};
  g.flip=(t,paint,d=.36)=>{const n=face(paint),o=cur;g.add(n);o.to(t-d/2,{flip:90},d/2,'in').hide(t);n.show(t).set(-9,{flip:-90}).to(t,{flip:0},d/2+.1,'back');S.sfx(t-.08,'flip',.7);cur=n;return g};return g};
 const big=(c,str,y,z,col)=>{c.font=font(z,700);c.fillStyle=col||PAL.night;c.fillText(str,0,y)};
 const pct=(c,n,y,z)=>{const u=z*.56,a=measure(n,z,700),b=measure('%',u,700)+4;c.textAlign='left';c.font=font(z,700);c.fillText(n,-(a+b)/2,y);c.font=font(u,700);c.fillText('%',-(a+b)/2+a+4,y);c.textAlign='center'};

 // ====================================================================  b1  out of the back socket, into the gap
 const YA=1034,SA=.7,GAP=302,M2=606,BACK=906,loc=(x,s)=>(x-540)/s;
 const jawSites=[{x:loc(72,SA),k:'p'},{x:loc(GAP,SA),k:'w'},{x:loc(M2,SA),k:'m'},{x:loc(BACK,SA),k:'w'}];
 const jawA=(order,wr)=>{const j=bed({y:YA,s:SA,sites:jawSites,order,bot:680,wr});for(const q of[jawSites[0],jawSites[2]]){const t=tooth({k:q.k,x:q.x,y:0,s:1,fringe:false});j.add(t)}return j};
 const jA=jawA(5,806),hero=tooth({x:BACK,y:YA,s:SA,order:24});
 const tRep=at('b1','replace'),tLong=at('b1','long'),b2=B.b2.t0;
 // already rising from the back socket on the first frame
 hero.set(-9,{x:BACK-6,y:YA-96,rot:7}).to(-.35,{y:YA-178,rot:10},.55,'sine').to(-.05,{x:GAP+10},.95,'io').to(.2,{y:YA-214,rot:-6},.45,'sine').to(.65,{y:YA-176,rot:-3},.35,'sine');
 S.sfx(.05,'whoosh',.6);
 const tDrop=Math.max(tRep+.22,1.3);hover(hero,1.0,tDrop-.32,{y:5,rot:1},.7);
 hero.to(tDrop-.3,{x:GAP,y:YA-196,rot:0},.12,'out').to(tDrop-.18,{y:YA+9},.2,'in').to(tDrop+.02,{y:YA},.45,'spring');S.sfx(tDrop-.02,'thud',.9);crumbs(tDrop,GAP,YA-20,10);
 jA.to(tDrop+.02,{y:YA+9},.09,'out').to(tDrop+.11,{y:YA},.4,'spring');
 const mk1=marker({x:456,y:714,w:196,h:156,stake:250}).face(c=>big(c,'?',46,136,'#1b3266'));
 mk1.from(tLong-.42,{y:'-=460',rot:16},.4,'in').to(tLong-.02,{y:'-=14'},.1,'out').to(tLong+.08,{y:'+=14'},.35,'spring');S.sfx(tLong-.04,'tap',.8);
 // the gap waits with a warm light until the tooth lands
 const gl1=S.glow({x:GAP,y:YA+70,r:260,color:'gold',order:23});gl1.set(-9,{a:.55}).to(tDrop-.1,{a:.9},.15,'out').to(tDrop+.2,{a:0},.7,'out');
 S.cam.to(-.5,{s:1.05,x:20},.1).to(.2,{s:1,x:0},2.4,'sine');
 S.coverAt=Math.max(1.02,tDrop-.34);S.coverCam={s:1.05,x:12,y:78};

 // ====================================================================  b2  one long row, every donor tooth mixed
 const YB=1092,SB=.52,rowW=[8,208,540,872,1072],rowP=[373,707];
 const bB=bed({y:YB,s:SB,ww:1300,bot:900,order:5,seed:7,sites:[...rowW.map(x=>({x:loc(x,SB),k:'w'})),...rowP.map(x=>({x:loc(x,SB),k:'p'}))].sort((a,b)=>a.x-b.x)});
 const tp=b2-.24;jA.exit(tp,{x:'-=1240'},.62,'io');mk1.exit(tp,{x:'-=1240'},.62,'io');bB.from(tp,{x:'+=1240'},.62,'io');S.sfx(tp+.1,'whoosh',.6);
 land(hero,b2+.52,{x:540,y:YB,s:SB},{d:.78,h:150});crumbs(b2+.52,540,YB-16,6);
 const t96=at('b2','96%'),tInc=at('b2','includes'),tPre=at('b2','premolars'),b3=B.b3.t0;
 const W=rowW.map((x,i)=>i===2?hero:tooth({x,y:YB,s:SB,order:20,gp:true}));
 [1,3,0,4].forEach((i,k)=>dropIn(W[i],lerp(b2+.95,t96-.45,k/3)));
 const mk2=marker({x:540,y:762,w:452,h:246,stake:210,order:3}).face(c=>big(c,'?',62,170,'#1b3266'));
 mk2.from(b2+.1,{y:'+=420'},.6,'soft');
 mk2.flip(t96,c=>{pct(c,'96',34,156);c.font=font(35,600);c.fillText('in place at 1 to 4 years',0,80)});
 // two single-root sockets were waiting all along
 const P=rowP.map((x,i)=>tooth({k:'p',x,y:YB,s:SB,order:21}));
 P.forEach((n,i)=>{const tl=tPre+.04+i*.24;base(n,{y:YB-900,rot:i?16:-16});n.show(tl-.46).to(tl-.46,{y:YB+7,rot:0},.46,'in').to(tl,{y:YB},.36,'spring');S.sfx(tl-.03,'thud',.6);crumbs(tl,rowP[i],YB-14,5)});
 P.forEach((n,i)=>{const g=S.glow({x:rowP[i],y:YB+30,r:190,color:'gold',order:19});g.set(-9,{a:0}).to(tInc-.1+i*.12,{a:.95},.3,'out').to(tPre+.9,{a:.25},.6,'io').exit(b3-.25,{a:0},.2)});
 S.cam.to(t96-.2,{s:1.05,y:-26},1.2,'sine').to(tInc,{s:1.06,y:24},1,'sine').to(b3-.2,{s:1,y:0},.6,'sine');

 // ====================================================================  b3  four root-filled teeth, eight years, one gone
 const YC=1076,SC=.6,slot=[160,413,667,920],bC=bed({y:YC,s:SC,ww:1160,bot:860,order:6,seed:11,sites:slot.map(x=>({x:loc(x,SC),k:'w'}))});
 const tRec=at('b3','records'),tTr=at('b3','transplanted'),tRF=at('b3','root'),tOver=at('b3','Over'),tYr=at('b3','years'),tOne=at('b3','one'),tFour=at('b3','four'),tExt=at('b3','extracted'),b4=B.b4.t0;
 sink(bB,b3-.12,.42);bC.from(b3+.1,{y:'+=760'},.6,'soft');S.sfx(b3-.05,'whoosh',.5);
 P.forEach((n,i)=>sink(n,b3-.12,.42));sink(W[0],b3-.12,.42);
 const four=[W[1],hero,W[3],W[4]];
 four.forEach((n,i)=>{n.to(b3-.2,{y:YB-210,rot:i%2?5:-5},.4,'out').to(b3+.1,{x:slot[i],s:SC},.55,'io');const tl=b3+.6+i*.1;n.to(tl-.22,{y:YC+7,rot:0},.22,'in').to(tl,{y:YC},.36,'spring');S.sfx(tl-.03,'thud',.45)});
 mk2.exit(b3-.16,{y:'+=560'},.42,'in');
 const mk2b=marker({x:540,y:750,w:466,h:246,stake:210,order:4}).face(c=>{big(c,'1,811',34,148);c.font=font(35,600);c.fillText('transplants in Taiwan',0,80)});
 mk2b.from(Math.max(tRec+.1,b3+.72),{y:'+=470'},.6,'soft').exit(tOver-.42,{y:'+=520'},.4,'in');
 four.forEach((n,i)=>n.to(tTr+.1+i*.06,{y:YC-16},.14,'out').to(tTr+.24+i*.06,{y:YC},.34,'spring'));
 const hgp=S.paper(SH.w.pulp,{color:'orange',to:mix('orange','rust',.35),lift:0,thick:0,rim:-1,dir:'up',shadow:0});hgp.set(-9,{wipe:0});hero.add(hgp);hero.parts.gp=hgp;
 four.forEach((n,i)=>n.parts.gp.to(tRF-.05+i*.1,{wipe:1},.75,'io'));S.sfx(tRF,'slide',.6);
 // the sun crosses once; eight marks light as it passes
 const AR=q=>{const a=(180+q*180)*Math.PI/180;return[540+432*Math.cos(a),866+214*Math.sin(a)]},s0=tOver-.05,s1=tYr+.28,sunG=S.group({order:2}),pips=[];
 sunG.add(S.dyn((c,t)=>{const p=clamp((t-s0+.1)/.4);c.strokeStyle='rgba(244,236,220,.34)';c.lineWidth=4;c.lineCap='round';c.setLineDash([2,15]);c.beginPath();for(let i=0;i<=60*p;i++){const q=AR(i/60);i?c.lineTo(...q):c.moveTo(...q)}c.stroke();c.setLineDash([])}));
 const sunEase=E.sine,uOf=y=>.06+.88*y/8.3;for(let i=1;i<=8;i++){const[x,y]=AR(uOf(i)),off=S.paper(G.ellipse(0,0,13),{x,y,color:'#4a4f63',lift:3,thick:2,rough:.3}),on=S.paper(G.ellipse(0,0,15),{x,y,color:'yellow',lift:5,thick:2,rough:.3});const tt=s0+(s1-s0)*(Math.acos(1-2*i/8.3)/Math.PI);off.from(s0-.1+i*.03,{s:0},.3,'back');on.from(tt,{s:.2},.3,'back');sunG.add(off,on)}
 const sun=S.group({order:2.5});sun.add(S.paper(G.star(0,0,56,78,14),{color:'#f6c452',to:'#e59f2e',lift:14,thick:3}).to(0,{rot:260},S.dur,'lin'),S.paper(G.ellipse(0,0,46),{color:'#ffe08a',to:'#f7c24c',lift:4,thick:2}));
 {const N=24,p0=AR(uOf(0));sun.set(-9,{x:p0[0],y:p0[1]}).show(s0-.05);for(let i=0;i<N;i++){const a=AR(uOf(8.3*sunEase((i+1)/N))),d=(s1-s0)/N;sun.to(s0+i*d,{x:a[0],y:a[1]},d,'lin')}base(sun,{s:.2});sun.to(s0-.05,{s:1},.35,'back').exit(tFour+.1,{y:'+=260',a:0},.7,'io')}
 const yr=S.counter({x:540,y:776,size:138,color:'yellow',dp:1,order:4,from:0});yr.from(s0,{a:0,s:.6},.3,'back').to(s0,{v:8.3},s1-s0,sunEase).exit(tOne-.1,{a:0,y:'-=40'},.25);
 S.text('years, on average',{x:540,y:868,size:38,weight:600,color:'cream',order:4,lift:5}).from(s0+.1,{a:0,y:'+=20'},.35,'soft').exit(tOne-.1,{a:0},.2);S.sfx(s0,'slide',.5);
 sunG.exit(tOne-.05,{a:0},.35);
 // the third one loosens, leans and comes out; some of its sleeve stays behind
 const lost=W[3],b3e=b4-.22;lost.to(tOne-.12,{rot:-6},.16,'sine').to(tOne+.04,{rot:7},.18,'sine').to(tOne+.22,{rot:-4},.16,'sine').to(Math.max(tFour-.06,tOne+.38),{y:YC-268,x:706,rot:15},.75,'soft');S.sfx(tFour,'whoosh',.6);
 {const full=lost.parts.sleeve,rag=sleeve('w',(a,b)=>Math.sin(a*.09+b*.055)>-.1&&b<240);lost.add(rag);lost.kids.splice(1,0,lost.kids.pop());const tr=Math.max(tFour-.02,tOne+.42);full.hide(tr);rag.show(tr);const r=rng(5);for(let i=0;i<14;i++){const q=S.paper([[[-3,0],[3,0],[1.5,24],[-1.5,24]]],{x:600+r()*150,y:YC+10+r()*130,rot:r()*180,s:.8,color:i%3?'#ffdc80':'#f0b32f',lift:5,thick:0,rough:0,order:23});q.show(tr+.05+r()*.25).to(tr+.05,{x:'+='+(r()-.5)*170,rot:'+='+(r()-.5)*360},1.1,'out').to(tr+.05,{y:'-='+(40+r()*60)},.3,'out').to(tr+.35,{y:YC+60+r()*70},.8,'in').to(b3e-.15,{a:0},.2,'lin').hide(b3e+.1)}}
 const mk3=marker({x:288,y:742,w:404,h:232,stake:170,order:4}).face(c=>{big(c,'1 in 4',28,134);c.font=font(36,600);c.fillText('462 of 1,811 teeth',0,76)});
 mk3.from(tFour-.22,{y:'+=430'},.55,'soft');S.sfx(tFour-.1,'pop',.6);
 hover(lost,Math.max(tFour,tOne+.44)+.75,b3e,{y:7,rot:1.4},1.5);
 four.forEach((n,i)=>{if(n!==lost)n.to(tExt,{y:YC-6},.12,'out').to(tExt+.12,{y:YC},.4,'spring')});
 S.cam.to(tFour,{s:1.05,x:22,y:-20},1.5,'sine').to(b4-.25,{s:1,x:0,y:0},.6,'sine');

 // ====================================================================  b4  open apex and closed apex, and what else differs
 const YD=934,SD=.88,OX=236,CX=846,bD=bed({y:YD,s:SD,hump:34,ww:1100,bot:640,order:6,seed:15,sites:[{x:loc(OX,SD),k:'o'},{x:loc(CX,SD),k:'w'}]});
 for(const n of[bC,...four.filter(q=>q!==lost)])sink(n,b4-.22,.42);lost.exit(b4-.22,{y:'-=760',rot:50},.45);mk3.exit(b4-.22,{y:'+=700'},.4);
 bD.from(b4-.1,{y:'+=800'},.55,'soft');S.sfx(b4-.1,'whoosh',.5);
 const O1=tooth({k:'o',x:OX,y:YD,s:SD,order:20,pulp:DUSK,hot:true}),C1=tooth({x:CX,y:YD,s:SD,order:20,pulp:DUSK});
 const tRev=at('b4','review'),tOp=at('b4','open'),tSur=at('b4','survived'),tBut=at('b4','but'),tOp2=at('b4','open',1),tYo=Math.min(at('b4','patients')+.02,at('b4','younger')-.3),b5=B.b5.t0;
 dropIn(O1,b4+.5,{from:760,d:.5,g:.7});dropIn(C1,b4+.68,{from:760,d:.5,g:.7});crumbs(b4+.5,OX,YD-20,7);crumbs(b4+.68,CX,YD-20,7);
 const lab=(str,x,y,t,col,ink)=>S.tag(str,{x,y,size:42,color:col,order:30,lift:12,...(ink?{ink}:{})}).from(t,{s:.4,a:0},.35,'back').sfx(t,'pop',.4);
 const lO=lab('Open apex',OX,1276,Math.max(tOp-.1,b4+1.0),'gold'),lC=lab('Closed apex',CX,1276,Math.max(tOp+.22,b4+1.2),'steel');
 const gO=S.glow({x:OX,y:YD+40,r:330,color:'gold',order:19});gO.set(-9,{a:0}).to(tSur-.05,{a:.95},.35,'out').to(tBut,{a:.25},.6,'io').exit(b5-.2,{a:0},.3);
 O1.to(tSur-.05,{y:YD-26},.3,'back').to(tBut-.05,{y:YD},.35,'in');lO.to(tSur-.05,{s:1.14},.25,'back').to(tBut,{s:1},.4,'io');C1.to(tSur+.05,{rot:-2.4},.2,'sine').to(tSur+.25,{rot:2},.25,'sine').to(tSur+.5,{rot:0},.25,'sine');S.sfx(tSur,'pop',.5);
 // age: a sprout next to the open apex, a grown tree next to the closed one
 const leaf='M0 0 C10 -40 58 -66 104 -58 C98 -14 54 12 0 0Z',mound=(x,y,w)=>S.paper(`M${-w} 12 C${-w*.7} -18 ${w*.7} -18 ${w} 12 C${w*.5} 24 ${-w*.5} 24 ${-w} 12Z`,{x,y,color:'#6b452a',to:'#4b2a1f',lift:6,thick:3,px:0,py:0});
 const GY=YD-76,sprout=S.group({x:452,y:GY,s:.84,order:21}),tree=S.group({x:612,y:GY,s:.76,order:19.5});
 const stem=S.paper(G.strip([[0,6],[-6,-40],[2,-92]],[13,8]),{color:'#5fae62',to:'#3f8a4a',lift:6,thick:2}),l1=S.paper(leaf,{x:2,y:-88,rot:-6,color:'#93dc92',to:'#5fae62',lift:9,thick:3,px:0,py:0,paint:c=>{c.strokeStyle='rgba(40,100,50,.5)';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(50,-22,96,-52);c.stroke()}}),l2=S.paper(G.tf(G.svg(leaf),{sx:-.86,sy:.86}),{x:0,y:-84,rot:8,color:'#7bcf82',to:'#4f9c57',lift:8,thick:3,px:0,py:0});
 sprout.add(stem,l2,l1,mound(0,2,52));l1.sway({rot:3,period:2.6});l2.sway({rot:3,period:3.1,phase:.4});
 const trunk=S.paper('M-22 8 C-16 -40 -18 -80 -14 -126 L-60 -176 L-48 -186 L-6 -150 L-2 -190 L14 -190 L14 -146 L54 -184 L64 -174 L20 -118 C20 -70 18 -34 26 8Z',{color:'#9a6a3c',to:'#6b452a',lift:10,thick:4}),can=[[-62,-196,64,'#3f8a4a'],[66,-192,66,'#3f8a4a'],[0,-236,78,'#5aa65f'],[-34,-176,52,'#6fbf74'],[40,-166,50,'#6fbf74']].map(([x,y,r,c],i)=>S.paper(G.blob(0,0,r,r*.9,{seed:i+3,amp:.1}),{x,y,color:c,to:mix(c,'navy',.25),lift:10,thick:4,px:0,py:0}).sway({rot:2.4,x:2,period:3+i*.4,phase:i*.2}));
 tree.add(trunk,...can,mound(2,4,70));
 const tSp=Math.max(tOp2-.05,tBut+.2);sprout.from(tSp,{s:0},.5,'spring');S.sfx(tSp,'pop',.6);tree.from(tYo-.12,{s:0},.6,'spring');can.forEach((q,i)=>q.from(tYo+.02+i*.07,{s:.1},.45,'back'));S.sfx(tYo-.05,'pop',.7);

 // ====================================================================  b5  blood grows back in through the wide root ends
 const YE=1022,SE=1.34,KE=SE/SD,tPulp=at('b5','pulp'),tRv=at('b5','revascularize'),tIn=at('b5','In'),tThird=at('b5','third'),tRC=at('b5','root'),b6=B.b6.t0;
 for(const n of[sprout,tree])n.exit(b5+.02,{s:0},.26);for(const n of[lO,lC])n.exit(b5-.26,{a:0,s:.6},.25);
 bD.to(b5-.1,{x:540+(540-(540+(OX-540)*KE)),y:YE,s:SE},.85,'io');O1.to(b5-.1,{x:540,y:YE,s:SE},.85,'io');C1.to(b5-.1,{x:540+(CX-OX)*KE,y:YE,s:SE},.85,'io');C1.hide(b5+.8);S.sfx(b5,'whoosh',.5);
 // threads of new vessels, in tooth coordinates
 const VES=[[[-214,330],[-150,262],[-116,196],[-98,100],[-70,0],[-52,-78],[-66,-134]],[[-56,336],[-88,262],[-98,190],[-84,96],[-58,4],[-20,-60],[-6,-112]],[[-150,350],[-132,280],[-132,200],[-114,110],[-84,16],[-74,-60],[-88,-120]],[[228,326],[168,262],[128,196],[104,100],[76,0],[56,-76],[72,-134]],[[72,338],[102,262],[108,190],[92,96],[64,4],[26,-58],[14,-112]],[[156,350],[144,280],[142,200],[122,110],[92,16],[80,-60],[90,-120]]];
 const vessels=(n,t,stagger=.09,d=1.1)=>VES.map((p,i)=>{const q=S.paper(G.strip(p,[i%3===2?9:13,4]),{color:i%3?'#b3232b':'#8f1a22',lift:t===null?1:2,thick:0,rough:.4,rim:.4,along:p,alongW:40});n.add(q);if(t!==null)q.set(-9,{reveal:0}).to(t+i*stagger,{reveal:1},d,'io');return q});
 const tv=Math.max(Math.min(tPulp-.7,b5+.95),b5+.7),v1=vessels(O1,tv,.08,Math.max(1.1,tRv-tv+.3));O1.parts.hot.to(Math.max(tv+.5,tRv-.75),{wipe:1},1.15,'io');S.sfx(tv,'slide',.7);
 const gR=S.glow({x:540,y:YE-20,r:330,color:'red',order:19});gR.set(-9,{a:0}).to(tRv-.1,{a:.7},.4,'out').to(tRv+.6,{a:.3},.6,'io').exit(tIn-.05,{a:0},.3);
 S.callout('Blood supply',{x:914,y:1168,tx:540+118*SE,ty:YE+168*SE,r:24,size:36,color:'cream',order:30,t0:tRv-.2,t1:tIn-.14});
 // three of the same: two keep their pulp, one is treated
 const YF=1082,SF=.8,XF=[196,540,884],bE=bed({y:YF,s:SF,ww:1100,bot:640,order:7,seed:21,sites:XF.map(x=>({x:loc(x,SF),k:'o'}))}),tb=tIn-.08;
 bD.to(tb,{y:'+=700',s:SF},.5,'in').hide(tb+.5);bE.from(tb+.16,{y:'+=640'},.55,'soft');S.sfx(tb,'whoosh',.5);
 O1.to(tb,{x:XF[0],s:SF,y:YF-150},.5,'io').to(tb+.52,{y:YF+7},.18,'in').to(tb+.7,{y:YF},.36,'spring');S.sfx(tb+.67,'thud',.6);
 const O2=tooth({k:'o',x:XF[1],y:YF,s:SF,order:20,pulp:'#e2766b'}),O3=tooth({k:'o',x:XF[2],y:YF,s:SF,order:20,pulp:'#e2766b'});const tV=tb+1.12,v2=vessels(O2,tV,.03,.5),v3=vessels(O3,tV+.08,.03,.5);v1.forEach((q,i)=>q.to(tb-.12,{a:0},.12,'lin').set(tb+.75,{reveal:0,a:1}).to(tb+.8+i*.03,{reveal:1},.5,'io'));dropIn(O2,tb+.86,{from:700,g:.6});dropIn(O3,tb+1.02,{from:700,g:.6});
 const sick=S.paper(SH.o.pulp,{color:'#2b2f45',to:'#171c30',lift:0,thick:0,rim:-1,shadow:0});O3.add(sick);const tSick=Math.max(tThird-.15,tb+1.5);sick.set(-9,{a:0}).to(tSick,{a:1},.4,'io');v3.forEach(q=>q.to(tSick,{a:0},.3,'io'));
 const les=S.paper(G.blob(-108,212,62,34,{seed:4}),{color:'red',to:'pdl',lift:2,rim:0,thick:0}),les2=S.paper(G.blob(124,212,58,32,{seed:9}),{color:'red',to:'pdl',lift:2,rim:0,thick:0});O3.add(les,les2);O3.kids.unshift(O3.kids.pop(),O3.kids.pop());for(const q of[les,les2])q.from(tSick+.1,{s:0},.5,'spring').sway({rot:3,period:3});S.sfx(tSick,'drop',.6);
 O1.to(tThird,{y:YF-6},.12,'out').to(tThird+.12,{y:YF},.4,'spring');
 const acc=()=>S.paper('M-40 -284 L-20 -276 L6 -289 L30 -286 L50 -270 L46 -120 C30 -112 -22 -112 -38 -120Z',{color:'#33203a',to:'#1d1626',lift:0,thick:0,rim:-1,shadow:0}),core=()=>S.paper('M-42 -276 L-20 -280 L6 -290 L30 -287 L52 -272 L47 -118 C30 -110 -24 -110 -40 -118Z',{color:'#dfe6ec',to:'#a9b7c6',lift:2,thick:1});
 const a3=acc();O3.add(a3);const tA3=tRC-.42;a3.from(tA3,{a:0},.15,'out');
 const g3=S.paper(SH.o.pulp,{color:'orange',to:mix('orange','rust',.35),lift:0,thick:0,rim:-1,dir:'up',shadow:0});O3.add(g3);g3.set(-9,{wipe:0}).to(tRC+.1,{wipe:1},.6,'io');S.sfx(tRC+.1,'slide',.6);
 const c3=core();O3.add(c3);c3.from(tRC+.62,{y:'-=60',a:0},.25,'soft');S.sfx(tRC+.7,'tap',.5);
 const f3=K.file(S,{x:112,y:120,s:.8,rot:-8,len:560});O3.add(f3);f3.from(tA3,{y:'-=620',x:'-=86'},.36,'out').exit(tRC-.04,{y:'-=700',x:'-=98'},.28);S.sfx(tA3+.1,'slide',.4);
 const mk5=marker({x:368,y:730,w:404,h:216,stake:200,order:4}).face(c=>{big(c,'1 in 3',28,134);c.font=font(36,600);c.fillText('40 of 116 treated',0,76)});mk5.from(tThird-.2,{y:'+=430'},.55,'soft');S.sfx(tThird-.05,'pop',.5);

 // ====================================================================  b6  closed apex: no way in, so the canal is planned
 const YG=934,SG=1.0,GX=356,bG=bed({x:GX,y:YG,s:SG,ww:1100,bot:640,order:21.5,seed:27,sites:[{x:0,k:'w'}]}),C2=tooth({x:GX,y:YG,s:SG,order:22,pulp:DUSK,gp:true}),b7=B.b7.t0;
 const pn=b6-.24;for(const n of[bE,O1,O2,O3,mk5])n.exit(pn,{x:'-=1200'},.62,'io');for(const n of[bG,C2])n.from(pn,{x:'+=1200'},.62,'io');S.sfx(pn+.1,'whoosh',.6);
 const tCl=at('b6','closed'),tPl=at('b6','plan'),tRt=at('b6','root'),tCom=at('b6','commonly'),tWk=at('b6','weeks'),tSg=at('b6','surgery');
 // the same threads reach the pointed tips, find no opening and curl away
 const CUR=[[[-250,430],[-168,388],[-96,346],[-60,322],[-24,332],[-14,368],[-46,384]],[[-66,470],[-40,410],[-50,352],[-76,330],[-112,322],[-128,296],[-106,284]],[[290,430],[226,388],[166,344],[130,314],[96,326],[88,362],[118,376]],[[96,470],[112,410],[116,350],[140,320],[176,312],[190,286],[168,274]]];
 const cv=CUR.map((p,i)=>{const q=S.paper(G.strip(p,[14,5]),{color:i%2?'#b3232b':'#8f1a22',lift:3,thick:0,rough:.4,rim:.4,along:p,alongW:44});C2.add(q);q.set(-9,{reveal:0}).to(Math.max(tCl-.1,b6+.3)+i*.07,{reveal:1},.85,'io').to(tRt+.1,{a:.55},.4,'io');return q});S.sfx(tCl,'slide',.6);
 const a6=acc(),c6=core(),f6=K.file(S,{x:126,y:262,s:.9,rot:-8,len:640}),tF=Math.max(tPl-.12,b6+.95);C2.add(a6);C2.kids.splice(C2.kids.indexOf(C2.parts.gp),0,C2.kids.pop());C2.add(c6,f6);a6.from(tF-.1,{a:0},.15,'out');
 f6.from(tF,{y:'-=640',x:'-=90'},.4,'out').to(tF+.42,{y:'-=26',x:'-=4'},.14,'sine').to(tF+.56,{y:'+=26',x:'+=4'},.14,'sine').exit(Math.max(tRt+.05,tF+.72),{y:'-=760',x:'-=106'},.32);S.sfx(tF+.05,'slide',.6);
 const tG=Math.max(tRt+.22,tF+.88);C2.parts.gp.to(tG,{wipe:1},.7,'io');S.sfx(tG,'slide',.6);c6.from(tG+.6,{y:'-=70',a:0},.25,'soft');S.sfx(tG+.72,'tap',.5);
 S.callout('No way in',{x:792,y:1196,tx:GX+127,ty:YG+286,r:40,size:42,color:'cream',order:30,t0:Math.max(tCl+.3,b6+.8),t1:tF+.1});
 // the month after surgery fills in, day by day
 const cal=S.group({x:832,y:824,order:26,rot:3}),cw=390,chh=404;
 cal.add(S.paper(G.rrect(-cw/2-10,-chh/2+10,cw+20,chh+6,22),{color:'gold2',lift:22,thick:5}),S.paper(G.rrect(-cw/2,-chh/2,cw,chh,18),{color:'#fbf3df',to:'#efe2c2',lift:6,thick:3,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-cw/2-4,-chh/2-4,cw+8,98);c.fillStyle=PAL.enamel;c.textAlign='center';c.font=font(46,700);c.fillText('After surgery',0,-chh/2+64);c.fillStyle='rgba(42,84,160,.20)';for(let j=0;j<4;j++)for(let i=0;i<7;i++){c.beginPath();c.roundRect(-cw/2+22+i*50,-chh/2+118+j*68,44,56,9);c.fill()}}}));
 const w0=Math.min(tCom+.42,tWk-.2),w1=tSg+.1;cal.add(S.dyn((c,t)=>{const u=clamp((t-w0)/(w1-w0))*27;for(let k=1;k<28;k++){const p=E.back(clamp((u-k+1)/1.2));if(p<=0)continue;const i=k%7,j=k>>0,row=(k-i)/7,X=-cw/2+44+i*50,Y=-chh/2+146+row*68;c.fillStyle=mix('yellow','orange',row/5);c.beginPath();c.roundRect(X-22*p,Y-28*p,44*p,56*p,9);c.fill()}}),S.paper(D.mini,{x:-cw/2+44,y:-chh/2+146,s:.42,color:'enamel',to:'dentin',lift:5,thick:3,px:0,py:0}));
 cal.from(tCom-.12,{y:'-=300',x:'+=420',rot:26},.55,'soft').sway({rot:.8,period:4});S.sfx(tCom,'flip',.6);S.sfx(w0,'slide',.5);

 // ====================================================================  b7  down the side of the root: the ligament, then what eats it
 const tPr=at('b7','protect'),tLig=at('b7','ligament'),tRes=at('b7','resorption'),tLead=at('b7','leading'),b8=B.b8.t0,z0=b7-.2,PZ=[GX+150,YG+130];
 cal.exit(z0-.08,{x:'+=460',rot:24},.35);
 for(const n of[bG,C2]){const k=3.4;n.to(z0,{s:SG*k,x:550-(PZ[0]-GX)*k,y:985-(PZ[1]-YG)*k},.62,'in').to(z0+.4,{a:0},.24,'lin').hide(z0+.66)}S.sfx(z0+.1,'whoosh',.7);
 const M=S.group({order:23,px:540,py:985}),xr=y=>392+16*Math.sin(y/165+.6),xb=y=>716+20*Math.sin(y/140+1.8),ys=[];for(let y=500;y<=1480;y+=20)ys.push(y);
 M.add(S.paper(G.rect(300,480,520,1020),{color:'#5a3122',to:'#3b1e17',lift:0,thick:0,rim:0,shadow:0}));
 const root=S.paper([[[-80,500],...ys.map(y=>[xr(y),y]),[-80,1480]]],{color:'dentin',to:mix('dentin','marrow',.35),lift:14,thick:6,res:1,paint:c=>{c.strokeStyle='rgba(140,98,48,.28)';c.lineWidth=3;for(let y=470;y<1500;y+=17){c.beginPath();c.moveTo(-80,y+44);c.bezierCurveTo(80,y+10,220,y-10,xr(y)-46,y);c.stroke()}c.strokeStyle='#f3dfae';c.lineWidth=74;c.beginPath();ys.forEach((y,i)=>i?c.lineTo(xr(y),y):c.moveTo(xr(y),y));c.stroke();c.strokeStyle='rgba(140,98,48,.45)';c.lineWidth=3;c.beginPath();ys.forEach((y,i)=>i?c.lineTo(xr(y)-38,y):c.moveTo(xr(y)-38,y));c.stroke()}});
 const br=rng(31),spots=[...Array(64)].map(()=>[760+br()*420,500+br()*960,10+br()*24,br()]);
 const wall=S.paper([[...ys.map(y=>[xb(y),y]),[1180,1480],[1180,500]]],{color:'bone',to:mix('bone','marrow',.4),lift:14,thick:6,res:1,paint:c=>{for(const[X,Y,R,k]of spots){c.fillStyle=k>.5?'rgba(176,132,74,.85)':'rgba(196,154,94,.75)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.35)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}c.strokeStyle='#f1dcae';c.lineWidth=54;c.beginPath();ys.forEach((y,i)=>i?c.lineTo(xb(y),y):c.moveTo(xb(y),y));c.stroke()}});
 M.add(root,wall);
 // small vessels between the fibres, then the fibres themselves: oblique, root end lower than bone end
 for(let i=0;i<9;i++){const y=640+i*84,x=480+((i*137)%170);M.add(S.paper(G.ellipse(0,0,13),{x,y,color:'#c74a42',to:'#8f1a22',lift:3,thick:1,rough:.4}))}
 const fib=[],N7=31;for(let i=0;i<N7;i++){const y=560+i*28,x0=xr(y+34)-12,x1=xb(y-30)+16,yb=y-30,pts=[[x0-x1,64],[(x0-x1)*.66,44+(i%2?6:-4)],[(x0-x1)*.33,20+(i%2?-5:6)],[0,0]],q=S.paper(G.strip(pts,t=>15+7*Math.pow(Math.abs(t*2-1),2)),{x:x1,y:yb,color:i%3===0?'#e9a92c':i%3===1?'#ffd772':'#f5c04a',to:i%3===1?'#f0b32f':'#d99a1f',lift:6,thick:3,px:0,py:0,rough:.7});q.yb=y;q.i=i;q.sway({rot:.9,period:3.4,phase:i*.06});fib.push(q);M.add(q)}
 M.set(-9,{s:.3,a:0}).show(z0+.28).to(z0+.28,{s:1},.6,'out').to(z0+.3,{a:1},.26,'lin');
 // ripple runs down the ligament on its word
 fib.forEach((q,i)=>{const t=tLig-.12+i*.022;q.to(t,{rot:-5,x:'+=0'},.14,'sine').to(t+.14,{rot:4},.18,'sine').to(t+.32,{rot:0},.3,'soft')});S.sfx(tLig-.05,'slide',.7);
 const gM=S.glow({x:552,y:985,r:430,color:'gold',order:23.5});gM.set(-9,{a:0}).to(tLig-.1,{a:.65},.3,'out').to(tLig+.45,{a:.12},.6,'io').exit(tRes-.1,{a:0},.2);
 const tg=[['Root',170,1262],['Bone',930,1262]].map(([s,x,y],i)=>S.tag(s,{x,y,size:42,color:'cream',order:30,lift:10}).from(z0+.75+i*.1,{s:.4,a:0},.3,'back'));
 // the middle fibres let go, clasts settle on the bare root and bite scallops out of it
 const gone=fib.filter(q=>q.yb>852&&q.yb<1112);gone.forEach((q,i)=>{const t=tRes-.38+i*.035;q.to(t,{sx:.2,rot:'+='+(i%2?18:-16)},.32,'in')});S.sfx(tRes-.3,'tear',.9);
 const bites=[[930,78],[1010,92],[1088,74]].map(([y,r],i)=>{const q=S.paper(G.blob(0,0,r*.86,r*.66,{seed:i+5,amp:.08}),{x:xr(y)-r*.12,y,color:'#4d2a1e',to:'#3b1e17',lift:0,thick:0,rim:-2,shadow:0,px:0,py:0});q.from(tRes-.12+i*.12,{s:0},.5,'back');return q});
 const clast=bites.map((b,i)=>{const r=[56,68,52][i],g=S.group({x:xr([930,1010,1088][i])+30+i%2*6,y:[930,1010,1088][i]}),body=S.paper(G.blob(0,0,r,r*.78,{seed:i+12,amp:.13}),{color:'#d9617a',to:'#a83a5c',lift:10,thick:4,px:0,py:0});g.add(body);for(const[a,b2]of[[-.34,-.1],[.06,-.26],[.36,.04],[-.04,.24]])g.add(S.paper(G.ellipse(a*r*1.2,b2*r*1.2,r*.17,r*.14),{color:'#5c1f3f',lift:1,thick:0,rough:.3}));g.from(tRes-.3+i*.1,{x:'+=190',s:.3},.42,'soft').sway({rot:4,x:4,period:1.3,phase:i*.3});return g});
 M.add(...bites,...clast);S.sfx(tRes,'snip',.7);S.sfx(tRes+.2,'snip',.6);

 // two stacks of slips on one zero baseline, 3 px a tooth
 const FL=1312,tB7=Math.max(tRes+.62,tLead-.42),floor=S.paper(G.rect(-160,FL,1400,260),{color:'#1d2c4d',to:'#16233f',lift:18,thick:4,order:40,rough:1});floor.from(tB7,{y:'+=160'},.4,'out');
 M.to(tB7-.05,{s:.14,x:330-540,y:760-985},.5,'io').to(tB7+.2,{a:0},.22,'lin').hide(tB7+.46);tg.forEach(q=>q.exit(tB7-.1,{a:0},.18));S.sfx(tB7,'whoosh',.6);
 const Q7=3,stack=(x,n,col,l,order)=>S.paper(G.rrect(-140,0,280,620,5),{x,y:FL-n*Q7,color:col,to:mix(col,'night',.16),order,lift:16,thick:5,px:0,py:0,rough:.4,paint:c=>{for(let k=1;k<n+40;k++){c.fillStyle=k%10?'rgba(20,20,40,.10)':'rgba(20,20,40,.26)';c.fillRect(-150,k*Q7-1,300,1)}c.fillStyle=PAL.night;c.textAlign='center';c.font=font(42,600);c.fillText(l,0,56);c.font=font(128,700);c.fillText(n,0,170)}});
 const sR=stack(330,128,'red','Resorption',12),sP=stack(750,84,'steel','Periodontal',12);
 for(const[n,v,t]of[[sR,128,tB7+.12],[sP,84,tB7+.3]]){n.set(-9,{y:FL+20}).show(t).to(t,{y:FL-v*Q7},.6,'soft');S.sfx(t,'slide',.6)}
 const TR=tooth({x:330,y:FL-128*Q7-150,s:.5,order:13,pulp:DUSK,keep:(a,b)=>!(a>40&&b>40&&b<230)&&Math.sin(a*.11+b*.07)>-.6}),TP=tooth({x:750,y:FL-84*Q7-150,s:.5,order:13,pulp:DUSK,keep:(a,b)=>b>120});
 for(const[x,y,r]of[[152,84,30],[158,132,36],[156,184,28],[70,140,24]])TR.add(S.paper(G.blob(x,y,r*.8,r,{seed:Math.round(y),amp:.1}),{color:'#5a2c28',to:'#3b1a18',lift:0,thick:0,rim:-1.5,shadow:0}));
 TR.set(-9,{s:1.6,a:0}).show(tB7+.1).to(tB7+.1,{s:.5},.45,'out').to(tB7+.1,{a:1},.2,'lin');TP.from(tB7+.3,{y:'-=620',rot:14},.5,'soft');S.sfx(tB7+.7,'tap',.5);
 S.tag('of 259 lost',{x:826,y:690,size:46,color:'cream',order:14,lift:12,sub:'any donor tooth'}).from(tLead+.1,{s:.4,a:0},.35,'back').exit(b8-.28,{a:0,s:.7},.22);

 // ====================================================================  b8  two planters, separate studies, no tie proven
 const tImp=at('b8','implants'),tThr=at('b8','three'),tSuc=at('b8','success'),tDif=at('b8','significantly'),tSm=at('b8','small'),tSep=at('b8','separate'),tTie=at('b8','tie'),b9=B.b9.t0,x8=b8-.26;
 sR.exit(x8,{y:FL+20},.4,'in');sP.exit(x8,{y:FL+20},.36,'in');TR.exit(x8,{y:'+=560',rot:-20},.42,'in');TP.exit(x8,{y:'+=560',rot:20},.42,'in');S.sfx(x8,'whoosh',.4);
 const Q8=4,LX=252,RX=828,box=(x,v,col,l,win)=>{const g=S.group({x,y:FL-v*Q8,order:12});g.add(S.paper(G.rrect(-140,0,280,620,14),{color:col,to:mix(col,'night',.14),lift:18,thick:6,px:0,py:0,rough:.6,paint:c=>{const Y=v*Q8;c.fillStyle=PAL.night;c.textBaseline='alphabetic';pct(c,String(v),Y-66,112);c.textAlign='center';c.font=font(42,600);c.fillText(l,0,Y-20)}}),S.paper(G.rect(-122,2,244,win),{color:'bone',to:mix('bone','marrow',.3),lift:3,thick:2,rough:.8,paint:c=>{const r=rng(v);for(let i=0;i<40;i++){c.fillStyle='rgba(186,142,82,.8)';c.beginPath();c.ellipse(r()*240-120,r()*win,4+r()*7,3+r()*5,r()*3,0,7);c.fill()}c.strokeStyle='#f1dcae';c.lineWidth=16;c.beginPath();c.moveTo(-124,6);c.lineTo(124,6);c.stroke()}}));return g};
 const pI=box(LX,97,'steel','Implant',230),pT=box(RX,90,'yellow','Transplant',204);
 {const h=S.paper(G.tf(G.offset(G.svg(D.implant),9),{s:.68}),{x:0,y:100,color:'#3a1b15',lift:0,thick:0,rim:0,shadow:0,px:0,py:0});pI.add(h);const h2=S.paper(G.tf([HOLE.w],{s:.58}),{x:0,y:6,color:'#3a1b15',lift:0,thick:0,rim:0,shadow:0,px:0,py:0});pT.add(h2)}
 const im=K.implant(S,{x:LX,y:FL-97*Q8+100,s:.68});im.o.order=20;const T8=tooth({x:RX,y:FL-90*Q8+6,s:.58,order:20,pulp:'orange'});
 {const c=core();T8.add(c)}
 // both rise as empty planters, level with each other until the number is said
 const lo8=60*Q8,yI=v=>FL-v*Q8,t8=b8+.02;
 for(const[n,v,o,dy,t,tp0]of[[pI,97,im,100,t8,tImp],[pT,90,T8,6,t8+.12,tThr]]){n.set(-9,{y:FL+20}).show(t).to(t,{y:yI(50)},.55,'soft').to(tSuc-.12,{y:yI(v)},.6,'soft');const tl=Math.max(tp0+.2,t+.75),hy=o===im?904:850;base(o,{y:hy-520});o.show(t).to(t,{y:hy},.5,'soft').to(tl-.26,{y:yI(50)+dy},.26,'in').to(tl,{y:'-=8'},.1,'out').to(tl+.1,{y:'+=8'},.25,'soft').to(tSuc-.12,{y:yI(v)+dy},.6,'soft');S.sfx(tl-.02,'thud',.6)}
 S.sfx(tSuc-.1,'slide',.7);
 // an equals sign is let down between them, and later cut loose
 const eq=S.group({x:540,y:744,order:16}),e1=S.paper(G.rrect(-98,-52,196,40,10),{color:'gold',to:'gold2',lift:16,thick:5}),e2=S.paper(G.rrect(-98,16,196,40,10),{color:'gold',to:'gold2',lift:16,thick:5}),str=S.dyn((c,t)=>{const gr=c.createLinearGradient(0,-112,0,-58);gr.addColorStop(0,'rgba(241,220,174,0)');gr.addColorStop(1,'rgba(241,220,174,1)');c.strokeStyle=gr;c.lineWidth=4;const p=clamp((t-tTie+.02)/.25);for(const x of[-58,58]){c.beginPath();c.moveTo(x*.6,-400);c.lineTo(lerp(x,x*.6,p*.5),lerp(-44,-330,E.in(p)));c.stroke();if(p<=0){c.beginPath();c.moveTo(x,-14);c.lineTo(x,16);c.stroke()}}});eq.add(str,e1,e2);
 eq.from(tDif-.1,{y:'-=330'},.7,'soft').sway({rot:1.6,period:2.2});S.sfx(tDif,'slide',.5);
 // seven small studies on one side, six on the other
 const slip8=(x,y,k,o)=>S.paper(G.rect(-29,-25,58,50),{x,y,rot:((k*7)%5-2)*1.6,color:k%2?'cream':'#e8dfc8',order:o,lift:7,thick:3,rough:.6,paint:c=>{c.fillStyle='rgba(42,84,160,.8)';c.fillRect(-21,-17,28,6);c.fillStyle='rgba(42,84,160,.35)';for(let q=0;q<3;q++)c.fillRect(-21,-4+q*9,[42,36,40][q],4)}});
 const deal=(n,x,dir)=>[...Array(n)].map((_,i)=>{const t=tSm-.12+i*.06+(dir>0?.03:0),q=slip8(x,1282-i*58,i+(dir>0?3:0),13);q.from(t,{x:'-='+dir*-60,y:'-=520',rot:dir*70},.36,'soft').exit(b9-.24,{y:'+=520'},.4);return q});
 deal(7,438,-1);deal(6,642,1);S.sfx(tSm-.05,'flip',.6);S.sfx(tSm+.2,'flip',.5);
 const fence=S.group({x:540,y:FL,order:14}),plank=(x,h)=>S.paper(`M${x-18} 40 L${x-18} ${-h} L${x} ${-h-30} L${x+18} ${-h} L${x+18} 40Z`,{color:'white',to:'#c9d3e2',lift:10,thick:4,paint:c=>{c.strokeStyle='rgba(40,60,100,.16)';c.lineWidth=2;for(let k=-1;k<2;k++){c.beginPath();c.moveTo(x+k*8,-h);c.lineTo(x+k*8+2,40);c.stroke()}}});
 fence.add(S.paper(G.rect(-72,-130,144,26),{color:'#b9c6d8',lift:6,thick:3}),S.paper(G.rect(-72,-356,144,26),{color:'#b9c6d8',lift:6,thick:3}),plank(-50,392),plank(0,414),plank(50,392));
 fence.from(tSep-.18,{y:'+=560'},.5,'back').exit(b9-.24,{y:'+=560'},.4);S.sfx(tSep-.05,'thud',.7);
 e1.to(tTie,{y:560,rot:-64,x:-26},.62,'in').hide(tTie+.64);e2.to(tTie+.04,{y:560,rot:48,x:30},.62,'in').hide(tTie+.68);S.sfx(tTie-.02,'snip',1);S.sfx(tTie+.55,'tap',.6);eq.hide(tTie+.8);
 floor.exit(b9-.1,{y:'+=160'},.35);pI.exit(b9-.24,{y:FL+30},.4,'in');pT.exit(b9-.24,{y:FL+30},.4,'in');

 // ====================================================================  b9  back in the jaw: check the back first
 const jZ=jawA(5),tBef=at('b9','Before'),tChk=at('b9','check'),tTe=at('b9','teeth'),tSnd=at('b9','sound'),tFit=at('b9','fits'),tLast=at('b9','last'),tYrs=at('b9','years'),tNot=at('b9','not'),tLife=at('b9','lifetime');
 jZ.from(b9-.2,{y:'+=760'},.65,'soft');S.sfx(b9-.15,'whoosh',.5);
 T8.kids.pop();const H9=tooth({x:RX,y:0,s:.58,order:24});base(H9,{y:FL-354});T8.hide(b9-.2);H9.show(b9-.2);
 H9.to(b9-.2,{y:YA-200,rot:6},.4,'out').to(b9-.1,{x:BACK,s:SA},.5,'io').to(b9+.34,{y:YA+7,rot:0},.24,'in').to(b9+.58,{y:YA},.36,'spring');S.sfx(b9+.55,'thud',.6);
 // the implant is on its way down to the gap, and is stopped
 const yh=YA-178;im.to(b9-.2,{y:yh-70},.35,'out').to(b9-.1,{x:GAP,s:.58},.5,'io').to(b9+.35,{y:yh+26},.3,'in').to(b9+.65,{y:yh},.3,'back');hover(im,b9+.98,tSnd-.42,{y:6,rot:.8},1.3);
 const gl9=S.glow({x:GAP,y:YA+70,r:240,color:'gold',order:23});gl9.set(-9,{a:0});
 // magnifier: the lens shows the wisdom tooth's roots with the sleeve whole
 const R9=184,lens=S.group({x:BACK-22,y:YA+62,order:27,rot:-38}),fw=fibres('w'),pathOf=(c,p)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath()};
 const mag=K.magnifier(S,{x:0,y:0,r:R9});const glass=S.paper(G.ellipse(0,0,R9+6),{color:mix('bone','marrow',.2),lift:2,thick:0,rim:0,rough:0,rot:38,px:0,py:0,paint:c=>{const r=rng(44);for(let i=0;i<46;i++){c.fillStyle='rgba(176,132,74,.8)';c.beginPath();c.ellipse(r()*400-200,r()*400-200,6+r()*13,5+r()*9,r()*3,0,7);c.fill()}
  c.save();c.scale(.98,.98);c.translate(-4,-176);pathOf(c,[...HOLE.w,[190,-200],[-190,-200]]);c.fillStyle='#2c1511';c.fill();c.strokeStyle='#f1dcae';c.lineWidth=16;c.beginPath();HOLE.w.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();
  for(const f of fw){pathOf(c,f);c.fillStyle='#ffd566';c.fill()}for(const[k,col]of[['outer',rootCol],['dentin',PAL.dentin],['pulp','#d0564d']]){pathOf(c,G.svg(SH.w[k])[0]);c.fillStyle=col;c.fill()}c.restore();
  const g=c.createRadialGradient(-50,-60,20,0,0,R9);g.addColorStop(0,'rgba(255,255,255,.20)');g.addColorStop(.6,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(10,20,50,.28)');c.fillStyle=g;c.fillRect(-R9-10,-R9-10,2*R9+20,2*R9+20)}});
 lens.add(glass,mag);const tL=Math.max(tChk-.35,b9+.7),tOut=tSnd+.0;lens.from(tL,{x:'+=560',y:'+=260',rot:-64},.55,'soft').to(tL+.6,{x:'-=14',y:'+=20'},Math.max(.2,(tOut-.45-tL-.6)/2),'sine').to((tL+.6+tOut-.45)/2,{x:'+=14',y:'-=20'},Math.max(.2,(tOut-.45-tL-.6)/2),'sine').exit(tOut-.42,{x:'+=560',y:'+=260',rot:-64},.38);S.sfx(tL+.1,'slide',.6);S.sfx(tTe,'tick',.6);
 // whole sleeve and all, it goes into the gap; the implant steps aside
 im.exit(tSnd-.4,{y:'-=560',rot:-14},.45,'in');
 gl9.to(tSnd-.05,{a:.7},.3,'out').to(tFit+.15,{a:0},.6,'out');
 const tF9=Math.max(tFit+.06,tSnd+.74);H9.to(tSnd-.1,{y:YA-196,rot:7},.4,'out').to(tSnd+.02,{x:GAP},Math.max(.4,tF9-tSnd-.32),'io').to(tSnd+.28,{rot:-5},.2,'sine').to(tF9-.24,{y:YA+9,rot:0},.24,'in').to(tF9,{y:YA},.42,'spring');S.sfx(tSnd,'whoosh',.6);S.sfx(tF9-.03,'thud',1);crumbs(tF9,GAP,YA-20,10);
 jZ.to(tF9,{y:YA+9},.09,'out').to(tF9+.09,{y:YA},.4,'spring');
 const mk9=marker({x:456,y:712,w:312,h:156,stake:250}).face(c=>big(c,'?',46,136,'#1b3266'));const tM9=Math.max(tLast-.1,tF9+.2);mk9.from(tM9-.4,{y:'-=460',rot:16},.4,'in').to(tM9,{y:'-=12'},.1,'out').to(tM9+.1,{y:'+=12'},.3,'spring');S.sfx(tM9-.02,'tap',.7);
 mk9.flip(Math.max(tYrs+.02,tM9+.42),c=>big(c,'Years',30,88));
 const gE=S.glow({x:GAP,y:YA+60,r:280,color:'gold',order:23});gE.set(-9,{a:0}).to(tYrs,{a:.6},.4,'out').to(tYrs+.9,{a:.28},.8,'io');
 // an implant stays on hand
 const hang=S.group({x:918,y:560,order:15}),im9=K.implant(S,{x:0,y:236,s:.52});hang.add(S.dyn(c=>{c.strokeStyle='#f1dcae';c.lineWidth=4;c.beginPath();c.moveTo(0,-300);c.lineTo(0,62);c.stroke()}),im9);hang.from(tNot-.15,{y:'-=420'},.7,'soft').sway({rot:2.2,period:3.6});S.sfx(tNot,'slide',.4);
 S.cam.to(b7+.5,{s:1.04},1.4,'sine').to(tB7-.2,{s:1},.6,'sine').to(tL+.3,{s:1.06,x:44,y:24},1.1,'sine').to(tSnd-.1,{s:1.02,x:-10,y:0},1,'sine').to(tNot,{s:1,x:0,y:0},1.2,'sine');
};
