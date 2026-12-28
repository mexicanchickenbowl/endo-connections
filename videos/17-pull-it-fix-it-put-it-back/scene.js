// Pull the tooth, fix it, put it back. Hero: one lower molar, the tooth-shaped hole it leaves, and the gold path that takes it out and home.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
 const B=S.B,at=(b,w,n)=>S.at(b,w,n);
 S.world('house',{seed:17});S.dust({n:14});
 S.headline('b1',{sub:'Intentional replantation'});

 // ---------- geometry ----------
 const OUT=G.svg(D.lowerMolar)[0],CUT=262;
 // cut a closed outline at y=cy: the body keeps its flat ends, each root tip becomes its own piece
 const split=(d,cy=CUT)=>{let p=G.svg(d)[0];const k=p.findIndex(q=>q[1]<cy);p=[...p.slice(k),...p.slice(0,k)];const body=[],tips=[];let cur=null;
  p.forEach((a,i)=>{const b=p[(i+1)%p.length];(a[1]<=cy?body:cur).push(a);if((a[1]<=cy)!==(b[1]<=cy)){const u=(cy-a[1])/(b[1]-a[1]),q=[lerp(a[0],b[0],u),cy];body.push(q);if(a[1]<=cy)cur=[q];else{cur.push(q);tips.push(cur)}}});return{body:[body],tips:tips.map(t=>[t])}};
 // the root part of the outline, left neck to right neck, pushed out by off
 const roots=(off=0,top=30,src=OUT)=>{const o=G.offset([src],off)[0],n=o.length,k=o.findIndex((q,i)=>q[1]>top&&o[(i-1+n)%n][1]<=top),r=[];for(let i=0;i<n;i++){const q=o[(k+i)%n];if(q[1]<=top)break;r.push(q)}r.reverse();return[[r[0][0],top],...r,[r[r.length-1][0],top]]};
 const thin=(p,n)=>p.filter((_,i)=>i%n===0||i===p.length-1),shift=(p,x,y=0)=>p.map(q=>[q[0]+x,q[1]+y]);
 const norm=(p,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[1]-a[1])/L,-(b[0]-a[0])/L]};
 const hover=(n,t0,t1,{y=8,rot=1,x=0}={},per=1.5)=>{let s=1;for(let t=t0;t<t1-.05;t+=per/2){const d=Math.min(per/2,t1-t);n.to(t,{y:(s>0?'-=':'+=')+y,rot:(s>0?'+=':'-=')+rot,x:(s>0?'+=':'-=')+x},d,'sine');s=-s}return n};

 // ---------- the hero tooth: root-filled lower molar whose tips can be cut off and plugged ----------
 const SO=split(D.lowerMolar),SD=split(D.lowerMolarDentin),SP=split(D.lowerMolarPulp),rootCol=mix('dentin','marrow',.42);
 const outerPaint=c=>{c.fillStyle=rootCol;c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.lineTo(260,420);c.lineTo(-260,420);c.fill();
  c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-132,-238,17,40,.5,0,7);c.fill();c.beginPath();c.ellipse(-158,-176,6,18,.1,0,7);c.fill();
  c.strokeStyle='rgba(120,82,40,.28)';c.lineWidth=3;c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.stroke()};
 const CORE='M-40 -277 L-20 -289 L2 -297 L16 -298 L34 -294 L50 -284 L43 -130 C72 -130 88 -142 95 -153 C99 -126 92 -98 85 -72 C82 -48 60 -34 36 -36 C14 -42 -14 -42 -36 -36 C-62 -36 -82 -50 -84 -74 C-92 -100 -97 -126 -93 -154 C-84 -140 -62 -128 -35 -131Z';
 // cutAt: undefined = intact tooth, a time = tips come off then, true = already repaired
 const molar=({x=540,y=900,s=1,order=20,cutAt,fringe=false,line=false}={})=>{const g=S.group({x,y,s,order}),p={tips:[],plugs:[]},fixed=cutAt===true,cuts=cutAt!==undefined;
  if(fringe){const r=roots(0,-24),q=[],rr=rng(3);let acc=0;for(let i=1;i<r.length-1;i++){acc+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);if(acc<8)continue;acc=0;const n=norm(r,i),t=[-n[1],n[0]],L=20+rr()*9,k=(rr()-.5)*9,[a,b]=r[i];q.push([[a+t[0]*2.6+n[0]*4,b+t[1]*2.6+n[1]*4],[a-n[0]*L+t[0]*k,b-n[1]*L+t[1]*k],[a-t[0]*2.6+n[0]*4,b-t[1]*2.6+n[1]*4]])}
   p.fringe=S.paper(q,{color:'#ffd977',to:'gold',lift:2,thick:0,rough:0,rim:0,dir:'down'});g.add(p.fringe)}
  if(!fixed){const w=S.group({});w.add(S.paper(D.lowerMolar,{color:'enamel',to:mix('enamel','dentin',.28),lift:18,thick:4,paint:outerPaint}),S.paper(D.lowerMolarDentin,{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1}),S.paper(D.lowerMolarPulp,{color:'orange',to:mix('orange','rust',.35),lift:2,thick:0,rim:-1}));if(cuts)w.hide(cutAt);p.whole=w;g.add(w)}
  if(cuts&&!fixed)SO.tips.forEach((t,i)=>{const b=G.bbox(t),q=S.group({px:b.x+b.w/2,py:b.y+b.h/2});q.add(S.paper(t,{color:rootCol,to:mix(rootCol,'marrow',.3),lift:12,thick:4}),S.paper(SD.tips[i],{color:'dentin',to:mix('dentin','marrow',.3),lift:1,thick:0,rim:-1}),S.paper(SP.tips[i],{color:'orange',lift:1,thick:0,rim:-1}));q.show(cutAt);p.tips.push(q);g.add(q)});
  if(cuts){p.outer=S.paper(SO.body,{color:'enamel',to:mix('enamel','dentin',.28),lift:18,thick:4,paint:outerPaint});
  p.dentin=S.paper(SD.body,{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1});
  p.canal=S.paper(SP.body,{color:'orange',to:mix('orange','rust',.35),lift:2,thick:0,rim:-1});g.add(p.outer,p.dentin,p.canal);if(!fixed)for(const q of[p.outer,p.dentin,p.canal])q.show(cutAt)}
  p.core=S.paper(CORE,{color:'#dfe6ec',to:'#a9b7c6',lift:2,thick:1});
  g.add(p.core);
  if(cuts)for(const[cx,w]of[[-107,34],[121,34]]){const q=S.paper(G.rrect(cx-w/2,CUT-42,w,45,7),{color:'white',to:'#e4e9f2',lift:4,thick:2,rough:.4});p.plugs.push(q);g.add(q)}
  if(line){const r=thin(roots(3,-22).map(([a,b])=>[a,Math.min(b,CUT+8)]),4);p.line=S.paper(G.strip(r,9),{color:'gold',to:'#ffd977',lift:3,thick:0,rough:.3,along:r,alongW:44});g.add(p.line)}
  g.parts=p;return g};

 // ---------- jaw with real holes cut through gum and bone. xs = tooth positions in local units ----------
 const crestY=(X,gap)=>{const u=Math.abs(((X/gap+.5)%1+1)%1-.5)*2;return 32-32*Math.pow(u,2.2)};
 const HOLE=roots(12,30),HL=HOLE[0][0],HR=HOLE[HOLE.length-1][0];
 const bonePaint=(xs,gap,ww,bot,seed)=>{const r=rng(seed),sp=[];const N=Math.round(420*(2*ww*bot)/(2200*600));for(let i=0;i<N;i++)sp.push([r()*2*ww-ww,60+r()*(bot-60),5+r()*13,r()]);return c=>{
   for(const[X,Y,R,k]of sp){c.fillStyle=k>.5?'rgba(176,132,74,.85)':'rgba(196,154,94,.75)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.35)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}
   c.lineJoin='round';for(const x of xs){c.beginPath();shift(HOLE,x).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.strokeStyle='#f1dcae';c.lineWidth=26;c.stroke();c.strokeStyle='rgba(150,108,56,.35)';c.lineWidth=3;c.stroke()}
   c.beginPath();for(let X=-ww;X<=ww;X+=20)X===-ww?c.moveTo(X,crestY(X,gap)):c.lineTo(X,crestY(X,gap));c.strokeStyle='#f1dcae';c.lineWidth=24;c.stroke()}};
 const jaw=({x=540,y=1060,s=.86,gap=450,xs=[-450,0,450],full=[-450,450],ww=1100,bot=640,order=0,seed=4}={})=>{const g=S.group({x,y,s,order}),p={teeth:[]};
  {const t=[];for(let q=-ww;q<=ww;q+=10){const h=xs.reduce((a,b)=>Math.abs(b-q)<Math.abs(a-q)?b:a),u=Math.min(1,Math.abs(q-h)/138);t.push([q,-20-36*u*u])}p.back=S.paper([[...t,[ww,120],[-ww,120]]],{color:mix('gum','pdl',.34),to:mix('gum','pdl',.7),lift:4,thick:3,rough:1})}
  p.dark=S.paper([[[-ww,16],[ww,16],[ww,372],[-ww,372]]],{color:'#3a1b15',to:'#1a0b0a',lift:0,thick:0,rim:0,shadow:0});
  const top=[];let X=-ww;for(const h of xs){for(;X<h+HL-2;X+=20)top.push([X,crestY(X,gap)]);top.push(...shift(HOLE,h));X=h+HR+4}for(;X<=ww;X+=20)top.push([X,crestY(X,gap)]);
  p.bone=S.paper([[...top,[ww,bot],[-ww,bot]]],{color:'bone',to:mix('bone','marrow',.35),lift:14,thick:5,res:1,paint:bonePaint(xs,gap,ww,bot,seed)});
  g.add(p.back,p.dark,p.bone);p.gums=[];
  const edge=(h,sd)=>[[h+sd*121,-58],[h+sd*127,-36],[h+sd*136,0],[h+sd*146,34],[h+sd*150,66]],ends=[null,...xs,null];
  for(let i=0;i<ends.length-1;i++){const L=ends[i],R=ends[i+1],a=L===null?-ww:L+121,b=R===null?ww:R-121,t=[];for(let q=a;q<=b;q+=10){const u=(q-a)/(b-a),v=L===null?1-u:R===null?u:Math.sin(u*Math.PI);t.push([q,-58-96*Math.pow(v,.75)])}
   const lo=[],bx=R===null?ww:R-150,ax=L===null?-ww:L+150;for(let q=bx;q>=ax;q-=12)lo.push([q,68+9*Math.sin(q/44)]);
   const o=S.paper([[...(L===null?[]:edge(L,1).slice(1).reverse()),...t,...(R===null?[]:edge(R,-1).slice(1)),...lo]],{color:'gum',to:mix('gum','pulp',.26),lift:12,thick:5,res:1});p.gums.push(o);g.add(o)}
  for(const h of full){const t=K.tooth(S,{x:h,y:0,s:1});p.teeth.push(t);g.add(t)}
  g.parts=p;return g};

 // ---------- extraction forceps. Origin is the hinge; beak tips close on the neck 360 below it ----------
 const forceps=()=>{const g=S.group({}),H='M-106 364 C-126 322 -180 272 -186 206 C-188 140 -106 74 -16 40 L44 22 C78 -60 104 -200 94 -430 C92 -452 46 -452 44 -430 C52 -220 26 -110 -42 -44 C-134 -2 -236 104 -234 204 C-230 274 -176 336 -138 388Z';
  const half=d=>S.paper(G.tf(G.svg(H),{sx:d}),{color:'#e3eaf0',to:'#8194ab',lift:16,thick:6,px:0,py:0,rough:.7,paint:c=>{c.strokeStyle='rgba(30,48,80,.35)';c.lineWidth=5;for(let k=0;k<7;k++){c.beginPath();c.moveTo(d*36,-190-k*26);c.lineTo(d*104,-200-k*26);c.stroke()}c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=6;c.beginPath();c.moveTo(d*-60,-18);c.bezierCurveTo(d*-140,30,d*-214,110,d*-216,200);c.stroke()}});
  g.L=half(1);g.R=half(-1);g.add(g.L,g.R,S.paper(G.ellipse(0,0,30),{color:'gold',to:'gold2',lift:8,thick:4}),S.paper(G.rect(-18,-4,36,8),{color:'gold2',lift:0,thick:0,rough:.3,rot:-30}));
  g.open=(t,a,d=.3,e='io')=>{g.L.to(t,{rot:a},d,e);g.R.to(t,{rot:-a},d,e);return g};return g};

 // gold path: a paper ribbon that unrolls, then an arrow head
 const path=(pts,{w=[24,44],order=30,head=1.3}={})=>{const g=S.group({order}),n=pts.length,a=pts[n-2],b=pts[n-1],r=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,rib=S.paper(G.strip(pts,w),{color:'gold2',to:'gold',lift:10,thick:5,along:pts,alongW:90,rough:.7}),hd=S.paper('M-14 -46 L58 0 L-14 46 L-2 0Z',{x:b[0],y:b[1],rot:r,s:head,color:'gold',lift:12,thick:5,px:0,py:0});g.add(rib,hd);
  g.draw_=(t,d=.5)=>{rib.set(-9,{reveal:0}).to(t,{reveal:1},d,'io');rib.show(t);hd.from(t+d-.08,{s:.1},.28,'back');S.sfx(t,'slide',.5);return g};return g};

 // =====================================================================  b1  pull, fix, back, does it last
 const JY=1068,JS=.86,jA=jaw({y:JY,s:JS});
 const tFix=at('b1','fix'),tA=molar({x:540,y:JY,s:JS,cutAt:tFix-.02}),pA=tA.parts,UP={x:484,y:893,rot:-9};
 // already working loose on the first frame: two rocks, then out
 tA.to(-.5,{x:524,y:JY-104,rot:6},.42,'sine').to(-.05,{x:508,y:JY-122,rot:-6},.26,'sine').to(.22,{x:514,y:JY-128,rot:3},.18,'sine').to(.4,UP,.6,'soft');S.sfx(.42,'whoosh',.5);hover(tA,1.0,tFix-.1,{y:5,rot:.8},.6);
 const tPut=at('b1','put'),tBack=at('b1','back');
 // both tips come off along one clean cut, then the plugs press in
 const slash=(cx,t)=>{const c=S.paper(G.strip([[cx-78,CUT+3],[cx+78,CUT-3]],[3,9]),{color:'white',lift:2,thick:0,rough:.2,along:[[cx-78,CUT+3],[cx+78,CUT-3]],alongW:30});tA.add(c);c.set(-9,{reveal:0}).show(t-.12).to(t-.12,{reveal:1},.1,'out').to(t+.02,{a:0},.2,'in').hide(t+.24)};
 [[1,-107,0],[0,121,.16]].forEach(([i,cx,dl])=>{const t=tFix-.02+dl;slash(cx,t);pA.tips[i].to(t,{y:26,rot:i?-12:12},.16,'out').to(t+.16,{y:250,x:i?-46:52,rot:i?-120:130},.5,'in').hide(t+.62);S.sfx(t-.08,'snip',.7)});
 pA.plugs.forEach((q,i)=>{const t=tFix+.3+i*.12;q.from(t,{y:'+=84',s:1.35},.26,'back');S.sfx(t+.2,'tap',.5)});
 const arc1=path([[640,716],[716,664],[778,712],[776,820],[716,930],[628,1000]]).draw_(tPut-.3,.34);
 tA.to(tPut-.1,{rot:-12,y:'-=4'},.3,'sine').to(tBack+.03,{x:540,y:JY+13,rot:0},.33,'in').to(tBack+.36,{y:JY},.4,'spring');S.sfx(tBack+.32,'thud',.8);
 arc1.exit(tBack+.2,{a:0},.22);jA.to(tBack+.36,{y:JY+9},.1,'out').to(tBack+.46,{y:JY},.4,'spring');
 const tLast=at('b1','last');
 tA.to(at('b1','Does')-.05,{y:JY-22,rot:-2.5},.45,'soft').to(tLast-.1,{y:JY-54,rot:3},.5,'soft').to(tLast+.42,{y:JY-40,rot:-2},.5,'sine');
 S.cam.to(-.5,{s:1.04},.1).to(.3,{s:1},2.2,'sine');
 S.coverAt=tBack+.02;S.coverCam={s:1.14,x:0,y:62};

 // =====================================================================  b2  a pool of studies, then 79% of the ring
 const b2=B.b2.t0,CX=690,CY=968;
 jA.to(b2-.2,{y:'+=720'},.75,'in').hide(b2+.6);
 tA.to(b2-.12,{x:CX,y:958,s:.72,rot:0},.8,'soft');S.sfx(b2-.1,'whoosh',.5);
 const g79=S.group({x:CX,y:CY,order:4}),sec=(a,b,r0,r1,o)=>S.paper(G.arc(0,0,r0,r1,a*3.6-90,b*3.6-90),{px:0,py:0,...o}),circ=(a,b,r)=>[...Array(40)].map((_,i)=>{const q=((a+(b-a)*i/39)*3.6-90)*Math.PI/180;return[r*Math.cos(q),r*Math.sin(q)]});
 const R0=258,R1=322;
 g79.add(S.paper(G.ellipse(0,0,R1+10),{rough:.4,color:'#1a2440',to:'#22355c',lift:26,thick:5}),S.paper(G.ellipse(0,0,R0),{rough:.4,color:'#2f4d7e',to:'#223a66',lift:0,thick:0,rim:-1}));
 for(let i=0;i<4;i++){const q=(i*90-90)*Math.PI/180;g79.add(S.paper(G.ellipse((R0+R1)/2*Math.cos(q),(R0+R1)/2*Math.sin(q),6),{color:'sky',lift:0,thick:0,rim:0}))}
 const t79=at('b2','79%'),gA=sec(0,70,R0+8,R1-8,{color:'gold',to:'#ffd36a',lift:6,thick:4}),gB=sec(70,79,R0+8,R1-8,{color:'gold',to:'gold',lift:0,thick:0,shadow:0}),gF=sec(0,79,R0+8,R1-8,{color:'gold',to:'#ffd36a',lift:6,thick:4,along:circ(0,79,290),alongW:120}),gC=sec(79,86,R0+8,R1-8,{color:'gold',lift:0,thick:0,shadow:0});
 g79.add(gC,gB,gA,gF);gF.set(-9,{reveal:0}).show(t79-.08).to(t79-.08,{reveal:1},.95,'io').hide(B.b3.t0+.05);gA.show(B.b3.t0+.05);gB.show(B.b3.t0+.05);
 g79.from(b2-.05,{s:.3,a:0,rot:-50},.7,'soft');S.sfx(t79-.08,'slide',.7);
 // six studies feed the four-year estimate: they fly in and make one stack
 const SX=200,SY=930,slip=(i)=>S.paper(G.rect(-118,-150,236,300),{x:SX+(i-2.5)*5,y:SY+(i-2.5)*4,rot:[-9,7,-5,4,-3,0][i],color:i%2?'cream':'#e8dfc8',lift:12,thick:3,order:24+i*.1,paint:c=>{c.fillStyle='rgba(42,84,160,.75)';c.fillRect(-92,-120,120,16);c.fillStyle='rgba(42,84,160,.26)';for(let k=0;k<8;k++)c.fillRect(-92,-84+k*27,[184,170,180,128,184,166,178,90][k],10)}});
 const from6=[[-460,-260],[-420,340],[120,520],[-520,40],[330,470],[-60,560]],tS2=i=>lerp(at('b2','2025')-.15,t79-1.35,i/5),slips=[...Array(6)].map((_,i)=>slip(i).from(tS2(i),{x:'+='+from6[i][0],y:'+='+from6[i][1],rot:from6[i][0]>0?70:-70},.6,'soft').sfx(tS2(i)+.3,'flip',.4));
 const card=S.group({x:SX+12,y:SY+8,order:25});
 card.add(S.paper(G.rrect(-134,-162,268,324,16),{color:'gold',to:'#ffd677',lift:20,thick:5,rough:.5,paint:c=>{c.fillStyle=PAL.night;c.textAlign='left';c.textBaseline='alphabetic';const a=font(140,700),b=font(76,700);c.font=a;const w=c.measureText('79').width-4,w2=measure('%',76,700);const x0=-(w+w2)/2;c.fillText('79',x0,22);c.font=b;c.fillText('%',x0+w+2,22);c.font=font(38,700);c.textAlign='center';c.fillText('4-year',0,86);c.fillText('survival',0,128)}}));
 card.from(t79-.1,{s:.3,rot:-14,y:'+=60'},.5,'back');S.sfx(t79-.05,'pop',.6);
 {const a=at('b2','intentional'),c=at('b2','replantation');hover(tA,b2+.75,a-.12,{y:8,rot:1.4},1.7);tA.to(a-.1,{y:858,rot:-10},.5,'soft').to(c+.12,{y:962,rot:0},.32,'in').to(c+.44,{y:958},.3,'spring');S.sfx(c+.4,'tap',.5);hover(tA,c+.9,B.b3.t0-.1,{y:7,rot:1.2},1.7)}
 card.to(at('b2','four')-.05,{s:1.07},.2,'out').to(at('b2','four')+.2,{s:1},.4,'spring');
 S.cam.to(t79-.1,{s:1.05,x:-14,y:10},1.6,'sine');

 // =====================================================================  b3  the edge goes soft, then two plinths on two torn sheets
 const b3=B.b3.t0,tLow=at('b3','low'),tImp=at('b3','Implants'),tMore=at('b3','more'),tNo=at('b3','no'),FL=1312;
 // the crisp end of the ring dissolves across the range the estimate could sit in (70 to 86 of 100)
 gB.to(b3+.05,{a:.5},.4,'io');gC.set(-9,{a:0}).to(b3+.05,{a:.34},.4,'io');
 const nd=S.paper(G.add(G.rrect(-7,-R1-26,14,R1-R0+52,7)),{color:'white',lift:12,thick:3,px:0,py:0,rot:79*3.6});g79.add(nd);nd.from(b3-.05,{a:0},.2,'out');
 [70,86,73,83,79].forEach((v,i)=>nd.to(b3+.1+i*.24,{rot:v*3.6},.24,'sine'));
 card.to(b3+.05,{rot:-7,y:'+=16'},.35,'io').to(tLow,{rot:5,y:'+=14'},.35,'io');slips.forEach((q,i)=>q.to(tLow-.1,{x:'+='+(i-1.5)*10,rot:'+='+(i-2.5)*5},.45,'soft'));
 S.cam.to(tImp-.5,{s:1,x:0,y:0},.7,'sine');
 const t3=tImp-.42;
 card.exit(t3-.06,{x:'-=460',rot:-30},.4);slips.forEach((q,i)=>q.exit(t3-.04+i*.02,{x:'-=520',rot:'+='+(i%2?20:-24)},.4));
 g79.exit(t3,{s:.2,a:0,rot:70},.45);S.sfx(t3,'whoosh',.5);
 // floor hides the foot of every plinth, so heights are read from one line. one scale for both
 const floorOn=(a,b)=>{const f=S.paper(G.rect(-120,FL,1320,240),{color:'#1d2c4d',to:'#16233f',lift:18,thick:4,order:40,rough:1});f.from(a,{y:'+=150'},.45,'out').exit(b,{y:'+=160'},.4);return f};
 floorOn(t3-.05,B.b4.t0+.02);
 const PXW=[540,560],bl=['#2b4b82','#1f3866'];
 const seam=[];{const r=rng(12);for(let y=600;y<=1420;y+=22)seam.push([540+Math.sin(y/90)*16+(r()-.5)*26,y])}
 const whole=S.paper(G.rrect(56,628,968,800,20),{color:bl[0],to:bl[1],order:2,lift:22,thick:4});
 whole.from(t3+.05,{y:'+=760',rot:3},.6,'soft').hide(tNo);
 const half=(d)=>{const g=S.group({order:2,px:d<0?300:780,py:1200}),e=d<0?56:1024,mk=(o,j)=>[[...seam.map((q,i)=>[q[0]+o+(j?((i*7)%5-2)*2.4:0),clamp(q[1],628,1428)]),[e,1428],[e,628]]];
  g.add(S.paper(mk(-d*11,1),{color:'#f3ecdc',lift:20,thick:3}),S.paper(mk(0,0),{color:bl[0],to:bl[1],lift:2,thick:0}));g.show(tNo);g.to(tNo,{x:d*30,rot:d*1.6},.8,'soft').exit(XO,{x:d*660,rot:d*7},.5);return g};
 const XO=B.b4.t0-.22;half(-1);half(1);S.sfx(XO,'whoosh',.5);S.sfx(tNo-.02,'tear',.9);
 const Q3=3.4,plinth=(x,v,col,l)=>S.paper(G.rrect(-134,0,268,560,10),{x,y:FL-v*Q3,color:col,to:mix(col,'navy',.3),order:6,lift:16,thick:6,px:0,py:0,rough:.7,paint:c=>{c.fillStyle=PAL.night;c.font=font(44,700);c.textAlign='center';c.fillText(l,0,66)}});
 const pT=plinth(296,88,'yellow','replanted'),pI=plinth(784,97,'steel','implant'),tooth3=.62,IS=.68;
 pT.from(tImp-.28,{y:FL+20},.6,'soft');pI.set(-9,{y:FL+20}).show(tImp-.1).to(tImp-.1,{y:FL-88*Q3},.55,'soft').to(tMore-.05,{y:FL-97*Q3},.45,'back');
 // tooth stands on its cut root ends, implant on its tip
 const ty=v=>FL-v*Q3-(CUT+2)*tooth3;
 tA.to(t3+.02,{x:296,y:ty(88)-60,s:tooth3,rot:0},.55,'soft').to(tImp+.2,{y:ty(88)},.25,'in');S.sfx(tImp+.42,'tap',.6);
 const im=K.implant(S,{x:784,y:FL-88*Q3-160*IS,s:IS});im.o.order=20;im.from(tImp-.1,{y:FL+40,s:.5},.55,'soft').to(tMore-.05,{y:FL-97*Q3-160*IS},.45,'back');S.sfx(tImp-.08,'slide',.6);S.sfx(tMore,'pop',.5);
 for(const[n,d]of[[pT,-1],[tA,-1],[pI,1],[im,1]])n.to(tNo,{x:'+='+d*22},.8,'soft');
 const sepT=at('b3','compared');S.tag('separate\nstudies',{x:540,y:1120,size:38,color:'cream',order:44,lift:14}).from(sepT-.05,{s:.4,a:0,rot:-8},.4,'back').exit(B.b4.t0-.25,{a:0,s:.8},.25).sfx(sepT-.05,'tap',.5);
 pT.exit(XO,{x:'-=640'},.5);tA.exit(XO,{x:'-=640'},.5);pI.exit(XO,{x:'+=640'},.5);im.exit(XO,{x:'+=640'},.5);

 // =====================================================================  b4  two options come first, extraction closes in, a path opens
 const b4=B.b4.t0,SB=.8,YB=1000,jB=jaw({y:YB,s:SB,gap:476,xs:[-476,0,476],full:[-476,476],seed:9});
 jB.from(b4-.6,{y:'+=760'},.6,'soft');
 const tB=molar({x:540,y:YB,s:SB,fringe:true,order:1}),pB=tB.parts;pB.fringe.set(-9,{wipe:0});tB.from(b4-.6,{y:'+=760'},.6,'soft');
 const les=S.paper(G.blob(-108,340,66,54,{seed:3}),{color:'red',to:'pdl',lift:2,rim:0,thick:0}).sway({rot:3,period:3.4});jB.add(les);jB.kids.splice(3,0,jB.kids.pop());
 S.sfx(b4-.2,'slide',.5);
 // option one: retreat through the crown
 const tR=b4+.18,fl=K.file(S,{x:466,y:992,s:.7,rot:14});fl.o.order=26;fl.from(tR,{y:'-=420'},.55,'soft').to(tR+.6,{y:'+=26'},.22,'sine').to(tR+.82,{y:'-=22'},.22,'sine').to(tR+1.04,{y:'+=22'},.22,'sine').to(tR+1.26,{y:'-=16'},.25,'sine');
 const tg1=S.tag('Retreatment',{x:240,y:688,size:40,order:27,color:'cream'}).from(tR+.15,{x:'-=400'},.45,'soft');
 // option two: go in at the root tip
 const tS=at('b4','routine')-.05,sc=S.group({x:404,y:1262,rot:0,order:26});
 sc.add(S.paper('M-430 -76 L-190 -56 C-170 -54 -158 -46 -146 -42 L-142 -18 C-160 -14 -176 -14 -196 -16 L-430 -30Z',{color:'#c9d4df',to:'#7f92aa',lift:16,thick:6,paint:c=>{c.strokeStyle='rgba(30,48,80,.35)';c.lineWidth=5;for(let k=0;k<7;k++){c.beginPath();c.moveTo(-300+k*15,-90);c.lineTo(-304+k*15,0);c.stroke()}}}),S.paper(G.add(G.svg('M-166 -42 L-60 -40 C-34 -38 -12 -22 10 10 C-20 14 -56 10 -88 0 C-112 -8 -140 -14 -164 -16Z'),G.rrect(-146,-34,44,9,4)),{color:'white',to:'#b9c8d8',lift:12,thick:3,rough:.4,paint:c=>{c.strokeStyle='rgba(40,60,100,.38)';c.lineWidth=3;c.beginPath();c.moveTo(-120,-15);c.bezierCurveTo(-70,2,-40,6,-6,2);c.stroke()}}));
 sc.from(tS,{x:'-=520',y:'-=60'},.55,'soft').to(tS+.6,{x:'+=22',y:'+=8'},.25,'sine').to(tS+.9,{x:'-=22',y:'-=8'},.3,'sine');
 const tg2=S.tag('Apical surgery',{x:246,y:1112,size:40,order:27,color:'cream'}).from(tS+.12,{x:'-=420'},.45,'soft');S.sfx(tR,'slide',.5);S.sfx(tS,'slide',.5);
 const tE=at('b4','2023')+.25,doc=S.paper(G.rect(-138,-168,276,336),{x:856,y:800,rot:4,order:18,color:'cream',lift:20,thick:4,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-150,-180,300,104);c.fillStyle=PAL.enamel;c.font=font(70,700);c.fillText('ESE',-112,-98);c.fillStyle=PAL.night;c.font=font(42,700);c.fillText('guideline',-112,-24);c.fillText('2023',-112,26);c.fillStyle='rgba(42,84,160,.28)';[220,206,224,150].forEach((w,k)=>c.fillRect(-112,58+k*26,w,11))}});doc.from(tE-.35,{x:'+=420',rot:24},.55,'soft').sfx(tE-.3,'flip',.6);
 const tAl=at('b4','allows');
 for(const[n,t,r]of[[fl,tAl-.05,70],[tg1,tAl,-14],[sc,tAl+.3,-50],[tg2,tAl+.34,12]]){n.to(t,{y:'-=26'},.14,'out').exit(t+.14,{y:'+=900',rot:r},.55)}S.sfx(tAl+.1,'drop',.6);S.sfx(tAl+.45,'drop',.5);
 const tX=at('b4','extraction'),fc=forceps();tB.add(fc);fc.o.x=0;fc.set(-9,{x:0,y:-422}).open(-8,15,.01).from(tX-.28,{y:-1000},.5,'out').open(tX+.2,0,.22,'in');S.sfx(tX+.38,'thud',.6);
 doc.exit(tX-.24,{x:'+=420',rot:20},.45);
 tB.to(tX+.42,{y:YB-6},.12,'out').to(tX+.54,{y:YB},.35,'spring');
 const tO=at('b4','only'),tLf=at('b4','left'),loop=path([[404,936],[300,850],[262,720],[372,640],[540,622],[708,640],[818,720],[790,850],[706,920]],{w:[20,42],order:30}).draw_(tO-.08,Math.max(.7,tLf-tO+.12));
 S.cam.to(b4+.4,{s:1.06,y:-14,x:-20},1.8,'sine').to(tX-.3,{s:1,x:0,y:0},1.2,'sine');

 // =====================================================================  b5  lifted whole, kept wet, on the clock
 const b5=B.b5.t0,QX=424,QY=968,tW=at('b5','wet'),t15=at('b5','15'),b6=B.b6.t0;
 loop.o.px=540;loop.px=540;loop.py=800;loop.exit(b5+.35,{s:1.5,a:0,x:QX-540,y:QY-800},.4);
 tB.to(b5-.06,{rot:-3},.22,'sine').to(b5+.16,{rot:3},.22,'sine').to(b5+.38,{y:YB-178,rot:0},.62,'io');
 jB.to(b5+.55,{y:'+=760'},.7,'in').hide(b5+1.3);
 const tD=b5+.72;tB.to(tD+.3,{x:QX,y:914,s:.74},.6,'io');
 const ck=S.group({x:QX,y:QY,order:.5}),cf=S.group({x:QX,y:QY,order:24});
 const RI=284,RO=332,tick=c=>{for(let i=0;i<12;i++){c.save();c.rotate(i*Math.PI/6);c.fillStyle=i%3?'rgba(207,223,245,.75)':PAL.cream;c.fillRect(-(i%3?4:7),-RO+8,(i%3?8:14),RO-RI-16);c.restore()}};
 ck.add(S.paper(G.ellipse(0,0,RO+12),{rough:.4,color:'gold',to:'gold2',lift:30,thick:8}),S.paper(G.ellipse(0,0,RO),{rough:.4,color:'#20365f',to:'#1a2b4e',lift:0,thick:0,rim:-1,paint:tick}),S.paper(G.ellipse(0,0,RI),{rough:.4,color:'#101a33',to:'#16264a',lift:0,thick:0,rim:-1.6}));
 const wave=(L,amp,k,ph,r=RI-3)=>{const h=Math.sqrt(r*r-L*L),p=[];for(let x=-h;x<=h;x+=6){const e=Math.min(1,(h-Math.abs(x))/40);p.push([x,L+e*amp*(Math.abs(Math.sin(x/k+ph))**1.5*-2+1)])}const a0=Math.atan2(L,h),a1=Math.PI-a0;for(let i=1;i<60;i++){const a=a0+(a1-a0)*i/60;p.push([r*Math.cos(a),r*Math.sin(a)])}return[p]};
 const w1=S.paper(wave(-104,13,58,.4),{color:'#5b8fdc',to:'#2a54a0',px:0,py:0,lift:8}).sway({rot:3,period:3.1}),w2=S.paper(wave(-78,12,50,1.7),{color:'#3f73c4',to:'#1f417f',px:0,py:0,lift:10}).sway({rot:-3.4,period:2.7,phase:.3}),w3=S.paper(wave(-48,12,62,2.6),{color:'#bfe0ff',to:'#5c9be0',px:0,py:0,lift:6}).sway({rot:3.2,period:3.6,phase:.55});
 w3.set(-9,{a:.24});ck.add(w1,w2);cf.add(w3);
 const fT=Math.min(tW-.55,at('b5','keep')+.35);[w1,w2,w3].forEach((w,i)=>w.from(fT+i*.13,{wipe:0},.75,'io'));S.sfx(fT,'whoosh',.6);
 ck.from(tD-.12,{s:.35,a:0},.6,'soft');cf.from(tD-.12,{s:.35,a:0},.6,'soft');S.sfx(tD-.1,'slide',.5);
 pB.fringe.to(tW-.12,{wipe:1},.55,'out');S.sfx(tW-.05,'drop',.8);
 // drops thrown up as the water closes over the root
 {const r=rng(21);for(let i=0;i<8;i++){const x=QX+(i%2?1:-1)*(125+r()*85),t=tW-.15+r()*.3,q=S.paper(G.tf(G.svg(D.drop),{s:.085+r()*.06}),{x,y:900,color:'#a9c8f2',to:'blue2',order:25,lift:8,thick:2});q.show(t).to(t,{y:900-70-r()*120,x:x+(r()-.5)*90},.35,'out').to(t+.35,{y:905},.35,'in').hide(t+.7)}}
 hover(tB,tD+1,b6-.12,{y:6,rot:.9},1.6);
 // a quarter of the hour turns gold
 const q15=S.paper(G.arc(0,0,RI+4,RO-3,-90,0),{color:'gold',to:'#ffd36a',lift:8,thick:4,px:0,py:0,along:circ(0,25,308),alongW:120});cf.add(q15);q15.set(-9,{reveal:0}).show(t15-.12).to(t15-.12,{reveal:1},.7,'sine');
 const n15=S.group({x:912,y:966,order:28});n15.add(S.text('under',{size:54,y:-122,color:'enamel'}),S.text('15',{size:216,y:0,color:'yellow',lift:12}),S.text('min',{size:76,y:124,color:'enamel'}));n15.from(t15-.1,{s:.4,a:0},.45,'back');S.sfx(t15-.1,'tick',.8);S.sfx(t15+.2,'tick',.7);S.sfx(t15+.5,'tick',.7);
 S.cam.to(b5+1.2,{s:1.04,x:-10,y:-6},2.2,'sine').to(b6-.4,{s:1,x:0,y:0},.8,'sine');

 // =====================================================================  b6  two studies pin the edge, the pool lets it go
 const tTwo=at('b6','Two'),tLink=at('b6','link'),tSp=at('b6','speed'),tBet=at('b6','better'),tPool=at('b6','pooled'),tCan=at('b6',"can't"),b7=B.b7.t0;
 tB.exit(b6-.12,{y:'-=760'},.6,'in');[w3,w2,w1].forEach((w,i)=>w.to(b6-.02+i*.08,{wipe:0},.55,'io').hide(b6+.7));S.sfx(b6-.1,'whoosh',.4);
 const wedge=(m,a)=>{const w=S.paper(G.arc(0,0,.5,RI-8,-90,-90+m*6),{color:'gold',to:'#ffd36a',px:0,py:0,lift:0,thick:0,shadow:0,rim:.6});w.set(-9,{a});cf.add(w);return w};
 const W30=wedge(30,0),W15=wedge(15,.0),W10=wedge(10,0);
 const hand=S.group({});hand.add(S.paper(G.rrect(-9,-RI+26,18,RI+18,9),{color:'cream',lift:12,thick:4,px:0,py:0}),S.paper(G.ellipse(0,0,24),{color:'gold',to:'gold2',lift:8,thick:4}));cf.add(hand);
 hand.from(b6+.25,{s:.2,a:0},.4,'back');hand.to(tSp-.1,{rot:90},.5,'back');W15.to(tSp,{a:.62},.35,'out');S.sfx(tSp-.05,'whoosh',.5);
 // the big number shrinks onto the rim as the 15 mark
 const disc=(n)=>{const g=S.group({x:308,y:0});g.add(S.paper(G.ellipse(0,0,50),{color:'cream',lift:14,thick:5}),S.text(String(n),{size:56,color:'night',lift:1,thick:0,sh:.2,y:3}));cf.add(g);return g},d30=disc(30),d10=disc(10),d15=disc(15);
 n15.exit(b6-.26,{x:QX+308,y:QY,s:.2,a:.2},.34,'in');d15.from(b6+.02,{s:.2},.35,'back');
 const cardS=(name,n,x,y,rot)=>{const g=S.group({x,y,rot,order:27});g.add(S.paper(G.rrect(-126,-118,252,236,12),{color:'cream',lift:18,thick:5,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-140,-130,280,82);c.fillStyle=PAL.enamel;c.textAlign='center';c.font=font(40,700);c.fillText(name,0,-68);c.fillStyle=PAL.night;c.font=font(84,700);c.fillText(n,0,38);c.font=font(38,600);c.fillText('teeth',0,86)}}));return g};
 const c1=cardS('Cho 2016','159',890,752,3),c2=cardS('Jang 2016','41',890,1186,-3);
 c1.from(tTwo-.02,{x:'+=360',rot:26},.5,'soft').sfx(tTwo,'slide',.6);c2.from(at('b6','Korean')-.05,{x:'+=360',rot:-26},.5,'soft').sfx(at('b6','Korean')-.05,'slide',.5);
 const EX=QX+308,string=(p,t)=>{const s=S.paper(G.strip(p,8),{color:'red',lift:8,thick:2,order:29,along:p,alongW:40,rough:.4});s.from(t,{reveal:0},.35,'io');return s};
 const s1=string([[784,842],[768,880],[EX+14,QY-62]],tLink-.08),s2=string([[786,1196],[752,1110],[EX+14,QY+62]],tLink+.06);
 const pin=(x,y)=>{const g=S.group({x,y,order:30});g.add(S.paper(G.ellipse(0,0,17),{color:'red',to:'rust',lift:10,thick:4}),S.paper(G.ellipse(-5,-6,5),{color:'white',lift:0,thick:0,rim:0,shadow:0}));return g};
 const pn=[pin(784,842),pin(786,1196),pin(EX+14,QY-62),pin(EX+14,QY+62)];pn.forEach((p,i)=>p.from(tLink-.12+(i>1?.3:0),{s:.1},.25,'back'));S.sfx(tLink+.2,'tap',.6);
 [[c1,994,846],[c2,994,1280]].forEach(([c,x,y],i)=>{const k=S.paper(D.check,{x,y,s:.3,color:'green',order:31,lift:10,thick:4,px:0,py:0});k.from(tBet-.05+i*.16,{s:.02,rot:-30},.35,'back');k.exit(tPool-.12+i*.08,{x:'+=420',rot:30},.45)});S.sfx(tBet,'pop',.5);
 // the pool: strings slip, cards leave, the dial comes to the middle and the edge splits in three
 [s1,s2].forEach(s=>s.exit(tPool-.2,{a:0},.18));pn.forEach((p,i)=>p.to(tPool-.2,{y:'-=60',x:'+=30'},.2,'out').exit(tPool,{y:'+=700'},.45));
 c1.exit(tPool-.12,{x:'+=420',rot:24},.45);c2.exit(tPool-.04,{x:'+=420',rot:-24},.45);S.sfx(tPool-.15,'snip',.5);
 for(const g of[ck,cf])g.to(tPool,{x:540},.7,'io');
 const cosE=(a,b)=>t=>{const q=E.io(t),A=Math.cos(a),Z=Math.cos(b);return(Math.cos(lerp(a,b,q))-A)/(Z-A)},sinE=(a,b)=>t=>{const q=E.io(t),A=Math.sin(a),Z=Math.sin(b);return(Math.sin(lerp(a,b,q))-A)/(Z-A)},P2=Math.PI/2;
 {const u=S.text('minutes',{x:-138,y:4,size:46,color:'sky',lift:4});cf.add(u);u.from(tCan+.25,{a:0,x:'-=30'},.4,'out')}
 const go=(d,b,t,u)=>{d.show(t);d.to(t,{x:308*Math.cos(b)},u,cosE(0,b));d.to(t,{y:308*Math.sin(b)},u,sinE(0,b))};
 go(d10,-Math.PI/6,tCan-.05,.45);go(d30,P2,tCan-.05,.75);S.sfx(tCan-.02,'tear',.5);
 W15.to(tCan,{a:.4},.3);W10.to(tCan+.1,{a:.42},.35);W30.to(tCan+.3,{a:.34},.45);q15.to(tCan,{a:.0},.35);
 {let t=tCan;for(const r of[60,180,90,180,60,120,60,180]){if(t>b7-.35)break;hand.to(t,{rot:r},.5,'sine');t+=.5}}
 d15.to(at('b6','confirm'),{s:.86},.25,'io').to(at('b6','cutoff'),{s:1},.4,'spring');

 // =====================================================================  b7  seven out, six back
 for(const g of[ck,cf])g.exit(b7-.3,{s:.25,a:0,rot:-60},.42);
 const s7=.375,X7=i=>540+(i-3)*150,Y7=1108,HV=Y7-152,pit=150/s7,row=jaw({y:Y7,s:s7,gap:pit,xs:[-3,-2,-1,0,1,2,3].map(i=>i*pit),full:[],ww:1720,bot:1000,seed:6});
 row.from(b7-.25,{y:'+=520'},.65,'soft');S.sfx(b7-.2,'slide',.5);
 const ix=5,tSe=at('b7','2026'),tOne=at('b7','one'),tCr=at('b7','cracked'),tNe=at('b7','never'),b8=B.b8.t0,t7=[...Array(7)].map((_,i)=>{const t=molar({x:X7(i),y:HV,s:s7,order:i===ix?23:20});t.from(b7+.02+i*.07,{y:Y7+500,rot:i%2?20:-20},.65,'soft');return t});
 const ripple=(t,i)=>t.to(tSe-.05+i*.08,{y:HV-46,rot:8},.28,'out').to(tSe+.23+i*.08,{y:HV,rot:0},.4,'spring');ripple(t7[ix],ix);
 t7.forEach((t,i)=>{if(i===ix)return;hover(t,b7+.8+i*.07,tSe-.1+i*.07,{y:6,rot:1.6},1.5);ripple(t,i);t.to(tNe-.1+(i>ix?i-1:i)*.085,{x:X7(i),y:Y7+3,rot:0},.3,'in').to(tNe+.2+(i>ix?i-1:i)*.085,{y:Y7},.3,'spring')});
 for(let i=0;i<6;i+=1)S.sfx(tNe+.19+i*.085,'tap',.35);
 const ct=t7[ix];
 // a ripple runs along the series while it is introduced
 // the seventh comes forward, turns, and shows its root
 ct.to(tOne-.08,{x:792,y:872,s:.76,rot:0},.6,'soft');ct.to(tOne-.02,{flip:180},.0).to(tOne,{flip:360},.55,'out');S.sfx(tOne-.05,'whoosh',.5);
 t7.forEach((t,i)=>{if(i!==ix){t.to(tOne,{y:'+=26'},.4,'io')}});
 const cr=K.crack(S,[[-74,-30],[-104,40],[-96,120],[-118,190],[-104,252],[-112,318]],{w:22});ct.add(cr);cr.open(tCr-.08,.6);
 ct.to(tCr,{rot:-4},.08,'out').to(tCr+.08,{rot:5},.1,'sine').to(tCr+.18,{rot:9},.5,'spring');
 const n7=S.group({x:312,y:716,order:26});n7.add(S.text('1 in 7',{size:168,color:'yellow',lift:12}));n7.from(tOne-.05,{s:.4,a:0,rot:-6},.45,'back');S.sfx(tOne,'pop',.5);
 ct.to(tNe-.05,{x:806,y:812,s:.6,rot:26},.6,'soft');
 S.tag('cracked, left out',{x:296,y:846,size:44,order:26,color:'cream'}).from(tNe+.1,{x:'-=560'},.5,'soft').exit(b8-.25,{x:'-=600'},.35);n7.exit(b8-.28,{x:'-=640'},.35);
 hover(ct,tNe+.6,b8-.3,{y:7,rot:2},1.6);
 // its socket stays open: a soft red rim marks the hole
 {const r=roots(14,16),ln=S.paper(G.strip(thin(r,5),12),{color:'red',lift:2,thick:0,along:thin(r,5),alongW:60,rough:.3});row.add(ln);ln.x0=1;ln.set(-9,{x:(ix-3)*pit,reveal:0});ln.show(tNe+.55).to(tNe+.55,{reveal:1},.6,'io');S.sfx(tNe+.6,'tick',.5)}
 S.cam.to(tOne+.2,{s:1.03,y:-10},1.4,'sine').to(tNe-.1,{s:1,x:0,y:0},.9,'sine');
 row.exit(b8-.25,{y:'+=460'},.45);t7.forEach((t,i)=>i===ix?t.exit(b8-.28,{y:'-=700',rot:60},.45):t.exit(b8-.25,{y:'+=460'},.45));

 // =====================================================================  b8  same start, different periodontium
 const slab=(x,perio)=>{const g=S.group({x,y:950,s:.93,order:8,px:0,py:392}),p={},wd=262,h=392,top=[[-wd,8]];for(let q=-wd+10;q<HL;q+=16)top.push([q,crestY(q,560)]);top.push(...HOLE);for(let q=HR+4;q<wd;q+=16)top.push([q,crestY(q,560)]);
  const cor=[[wd,8],[wd,h-26],[wd-8,h-8],[wd-26,h],[-wd+26,h],[-wd+8,h-8],[-wd,h-26]];
  p.back=S.paper(G.rect(-wd+14,-22,2*wd-28,90),{color:mix('gum','pdl',.55),lift:3});p.dark=S.paper(G.rect(-190,16,380,352),{color:'#3a1b15',to:'#1a0b0a',lift:0,thick:0,rim:0,shadow:0});
  p.bone=S.paper([[...top,...cor]],{color:'bone',to:mix('bone','marrow',.35),lift:20,thick:7,paint:bonePaint([0],560,wd,h,perio?5:8)});
  p.les=S.paper(G.blob(-108,336,60,44,{seed:3}),{color:'red',to:'pdl',lift:1,thick:0,rim:0}).sway({rot:3,period:3.3,phase:perio?.4:0});g.add(p.back,p.dark,p.bone,p.les);
  if(perio){const o=G.offset([OUT],3)[0].filter(q=>q[0]<-88&&q[1]>-52),L=o.sort((a,b)=>a[1]-b[1]).filter(q=>q[1]<332&&q[0]<-100),w=thin(L,3),r=rng(5),outw=w.map(([a,b],i)=>[a-lerp(74,40,i/w.length)-(r()-.5)*16,b+6]);
   p.poc=S.paper([[...w,...G.smooth(outw.reverse(),false)[0]]],{color:'red',to:mix('red','pdl',.75),lift:2,thick:0,rim:0,dir:'down',rough:2});g.add(p.poc)}
  const gumS=(d,dy)=>{const t=[];for(let u=0;u<=1.001;u+=.1)t.push([d*lerp(121,wd+2,u),-58-30*Math.pow(u,.8)]);return S.paper([[...t,[d*(wd+2),60],[d*200,70],[d*150,64],[d*146,34],[d*136,0],[d*127,-36]]],{color:perio&&d<0?mix('gum','red',.45):'gum',to:mix('gum','pulp',.3),lift:12,thick:5,y:dy})};
  p.gL=gumS(-1,0);p.gR=gumS(1,0);g.add(p.gL,p.gR);const t=molar({x:0,y:0,s:1,cutAt:true});p.tooth=t;g.add(t);g.parts=p;return g};
 const PX=3.6,sl=slab(288,false),sr=slab(792,true);
 sl.from(b8-.18,{y:'+=800',rot:-8},.7,'soft');sr.from(b8-.08,{y:'+=800',rot:8},.7,'soft');S.sfx(b8-.1,'slide',.6);
 const tPe=at('b8','perio'),tK=at('b8','kept'),tY=at('b8','year'),tTh=at('b8','then'),tF=at('b8','fell'),tV=at('b8','five'),b9=B.b9.t0;
 sr.parts.poc.from(tPe,{wipe:0},.9,'io');sr.parts.gL.to(tPe,{y:44},.8,'io');S.sfx(tPe,'tear',.5);
 floorOn(tK-.12,b9-.2);
 const colm=(x,c)=>S.paper(G.rrect(-160,0,320,560,12),{x,y:FL-93*PX,color:c,to:mix(c,'navy',.28),order:7,lift:18,thick:6,px:0,py:0,rough:.7});
 const cl=colm(288,'steel'),cr8=colm(792,'yellow'),s8=.49,sy=v=>FL-v*PX-392;
 [[sl,cl,86.7,0],[sr,cr8,65,.05]].forEach(([g,c,v,dl],i)=>{const t=tK-.02+dl;g.to(t,{s:s8,y:sy(93)},.75,'soft');c.from(t+.05,{y:FL+20},.7,'soft');const d=v<80?.75:.55;for(const n of[g,c])n.to(tF-.02,{y:'+='+(93-v)*PX},d,v<80?'bounce':'io');
  const ct8=S.counter({x:c===cl?288:792,y:FL-93*PX+92,size:124,suffix:'%',color:'night',from:93,order:9,lift:2,thick:1,sh:.25});ct8.from(tY-.1,{s:.3,a:0},.4,'back');ct8.to(tF,{v:Math.round(v)},d,'out').to(tF-.02,{y:'+='+(93-v)*PX},d,v<80?'bounce':'io');
  for(const n of[c,ct8])n.exit(b9-.28,{y:'+=420'},.4);g.exit(b9-.28,{y:'+=800',rot:i?10:-10},.45)});
 S.sfx(tK,'slide',.6);S.sfx(tF+.25,'thud',.8);
 const lab=(s,x,t)=>S.tag(s,{x,y:FL-46,size:38,order:12,color:'night',ink:'enamel',lift:6}).from(t,{s:.5,a:0},.35,'back').exit(b9-.3,{a:0},.2);lab('apical only',288,tK+.6);lab('perio-endo',792,tK+.7);
 const cal=K.calendar(S,{x:540,y:1120,s:.42,label:'1',sub:'YEAR'});cal.o.order=14;cal.from(tY-.12,{s:.05,rot:-20},.45,'back');
 {const dd=Math.max(.2,(tV-tTh)/4);[2,3,4,5].forEach((n,i)=>cal.page(tTh+i*dd,String(n),'YEAR',.22))}cal.exit(b9-.3,{y:'+=500'},.4);
 S.cam.to(tPe-.2,{s:1.03,y:8},1.2,'sine').to(tK-.1,{s:1,x:0,y:0},.7,'sine');

 // =====================================================================  b9  the hole, a sound root, a sound rim, and the only shape that fits
 const jC=jaw({y:JY,s:JS,seed:4});jC.from(b9-.3,{y:'+=760'},.75,'soft');S.sfx(b9-.2,'slide',.5);
 const tC=molar({x:484,y:884,s:JS,cutAt:true,line:true});tC.k.rot=[{t:-1e9,d:0,a:-9,b:-9,e:E.lin}];tC.from(b9-.1,{y:'-=520',rot:-40},.85,'soft');
 const tRo=at('b9','root'),tPd=at('b9','periodontium'),tSo=at('b9','sound'),tRe=at('b9','replacement'),tIt=at('b9','itself'),tT=at('b9','tooth');
 hover(tC,b9+.85,tRo+.1,{y:7,rot:1.2},1.7);
 tC.parts.line.set(-9,{reveal:0}).to(tRo-.1,{reveal:1},.75,'io');S.sfx(tRo-.05,'slide',.4);
 // gold line along the gum margin and bone crest either side of the hole
 const rim=d=>{const p=[];for(let u=0;u<=1.001;u+=.1){const v=u;p.push([d*lerp(330,121,v),-58-96*Math.pow(Math.sin((d*(lerp(330,121,v))-d*121)/(208)*Math.PI*d),.75||0)])}return p.map(q=>[q[0],isNaN(q[1])?-58:q[1]])};
 for(const d of[-1,1]){const p=[...thin(roots(12,30),1)].filter(q=>(d<0?q[0]<0:q[0]>0)&&(q[1]>70||Math.abs(q[0])<90));const g0=rim(d),c=S.paper(G.strip(g0,11),{color:'gold',to:'#ffd977',lift:4,thick:1,along:g0,alongW:50,rough:.3});jC.add(c);c.set(-9,{reveal:0}).show(tPd-.08).to(tPd-.08,{reveal:1},.6,'io');
  const w=thin(d<0?p:p.slice().reverse(),4),c2=S.paper(G.strip(w,9),{color:'gold',to:'#ffd977',lift:2,thick:0,along:w,alongW:50,rough:.3});jC.add(c2);c2.set(-9,{reveal:0}).show(tPd+.4).to(tPd+.4,{reveal:1},.6,'io')}
 S.sfx(tPd,'slide',.4);
 const glow=S.glow({x:540,y:1000,r:420,color:'gold',order:1});glow.set(-9,{a:0}).to(tSo-.05,{a:.5},.4,'out').to(tSo+.5,{a:.16},.8,'io');
 hover(tC,tRo+.95,tRe-.1,{y:6,rot:1},1.6);
 // the other replacement is there too
 const im9=K.implant(S,{x:936,y:712,s:.42});im9.o.order=19;im9.from(tRe-.75,{x:'+=260',rot:30},.55,'soft').exit(tIt-.1,{x:'+=280',rot:30},.5);
 const arc9=path([[640,716],[716,664],[778,712],[776,820],[716,930],[628,1000]]).draw_(tRe-.05,.7);
 tC.to(tT-.12,{rot:-14,y:'-=12'},.25,'sine').to(tIt-.12,{x:540,y:JY+10,rot:0},.36,'in').to(tIt+.24,{y:JY},.45,'spring');S.sfx(tIt+.2,'thud',.9);
 arc9.exit(tIt+.02,{a:0},.25);jC.to(tIt+.24,{y:JY+9},.1,'out').to(tIt+.34,{y:JY},.4,'spring');glow.to(tIt+.2,{a:.6},.25,'out').to(tIt+.5,{a:.24},1,'io');
 S.cam.to(tIt+.3,{s:1.05,y:16},2,'sine');
};
