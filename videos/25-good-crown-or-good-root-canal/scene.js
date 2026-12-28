// A split-page book: any top (restoration) can meet any bottom (root canal). The leaves really turn, and the four combinations are the study design.
module.exports=(S,{K,G,D,E,PAL,Node,mix,lerp,clamp,measure,font,rng,createCanvas})=>{
const at=(b,w,n)=>S.at(b,w,n)-.09,B=S.B,W=1080,TAU=Math.PI*2;
S.world('house',{gy:400});{const n0=S.nodes.length;S.dust({n:14});S.nodes.slice(n0).forEach(n=>n.o.order=-30)}

/* ---------- geometry, in tooth units (kit tooth coordinates). Page y=0 is the cut, at tooth y=-52 ---------- */
const CUT=-52,OY=-CUT,HU=284,HL=456,WIDE=928,SLIM=600,REST=9;
const half=(p,y,below)=>{const o=[],n=p.length,ins=q=>below?q[1]>=y:q[1]<=y;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],A=ins(a),Bk=ins(b);if(A)o.push(a);if(A!==Bk){const t=(y-a[1])/(b[1]-a[1]);o.push([a[0]+(b[0]-a[0])*t,y])}}return o};
const above=(d,y=CUT)=>[half(G.svg(d)[0],y,false)],under=(d,y=CUT)=>[half(G.svg(d)[0],y,true)];
const trace=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
const GAP=398,near=X=>Math.abs(((X/GAP+.5)%1+1)%1-.5)*2;
const gumPts=(()=>{const g=[];for(let X=-560;X<=560;X+=8)g.push([X,-34-150*Math.pow(near(X),3.2)]);for(let X=560;X>=-560;X-=10)g.push([X,34+7*Math.sin(X/52)+16*near(X)]);return[g]})();
const GOLD='M-125 -73 C-150 -112 -197 -152 -195 -217 C-192 -276 -164 -310 -120 -310 C-90 -311 -72 -286 -50 -276 C-30 -300 -12 -312 14 -310 C40 -308 52 -284 72 -272 C92 -294 112 -304 142 -298 C184 -290 198 -248 194 -205 C190 -150 150 -112 127 -73 C84 -62 42 -68 0 -68 C-42 -68 -82 -62 -125 -73Z';
const PLUG='M-100 -294 C-82 -294 -68 -280 -54 -269 C-34 -289 -14 -299 12 -299 C40 -297 54 -279 74 -263 C86 -274 96 -282 108 -287 L88 -176 L78 -50 L-76 -50 L-84 -176Z';
const PLUG2='M-100 -294 C-82 -294 -68 -280 -54 -269 C-34 -289 -14 -299 12 -299 C36 -297 48 -284 60 -272 L40 -178 L28 -50 L-76 -50 L-84 -176Z';
const CL=[[-60,-44],[-82,-4],[-99,56],[-110,126],[-114,196],[-111,256],[-106,304]],CR=[[62,-44],[80,-6],[99,46],[112,106],[118,170],[120,230],[117,304]];
const partTo=(p,y)=>{const q=G.smooth(p,false)[0].filter(v=>v[1]<=y);return q.filter((_,i)=>i%5===0||i===q.length-1)};
const canal=(p,k=1)=>G.strip(p,t=>(t<.12?lerp(48,38,t/.12):lerp(38,16,(t-.12)/.88))*k);
const PLAN={art:{page:'cream',sky:'#3a6cbd',sky2:'#1c3a74',side:'#d6d4cd',side2:'#9aa9c4',gum:PAL.gum,gum2:'#c9707c',bone:PAL.bone,bone2:'#c89f62',spot:['rgba(176,132,74,.8)','rgba(196,154,94,.75)','rgba(120,82,40,.32)'],nroot:'#d9b277',nroot2:'#c79c5e',ncanal:'#a4683f',socket:PAL.pdl,cem:'#d8b67d',dentin:PAL.dentin,dentin2:'#dcb676',canal:'#3a1f17',gp:PAL.orange,gp2:'#d8702c',core:'#dfe6ee',core2:'#b9c6d6',enamel:PAL.enamel,enamel2:'#dfd0b2',gold:PAL.gold,gold2:'#c98a1c',dark:'#2c1510',caries:'#6d3b1c'},
 film:{page:'pale',sky:'#0a1122',sky2:'#0d1730',side:'#8d9db6',side2:'#76869f',gum:'#17213a',gum2:'#1a2743',bone:'#46546d',bone2:'#36435b',spot:['rgba(18,26,44,.55)','rgba(150,168,196,.22)','rgba(12,18,34,.45)'],nroot:'#8291aa',nroot2:'#73829b',ncanal:'#4b5870',socket:'#0c1426',cem:'#98a7be',dentin:'#a5b4ca',dentin2:'#8f9fb7',canal:'#333f56',gp:'#ffffff',gp2:'#e2ebfa',core:'#f2f7ff',core2:'#d5e1f3',enamel:'#d3deee',enamel2:'#b4c3d9',gold:'#ffffff',gold2:'#e6eefb',dark:'#0a1020',caries:'#2a3650'}};

/* ---------- bake a stack of paper sheets into one sprite, so a leaf can bend and turn ---------- */
const cache={};
function sprite(key,x,y,w,h,res,build){return cache[key]||(cache[key]=(()=>{const keep=['_cx','_cy','_cz','_cr','_z','_la'].map(k=>[k,S[k]]),g=S.group({});g.add(...build());S.nodes=S.nodes.filter(n=>n!==g);S._cx=S._cy=S._cz=0;S._z=1;S._la=62*Math.PI/180;S._cr=[res,0,0,res,-x*res,-y*res];const cv=createCanvas(Math.ceil(w*res),Math.ceil(h*res)),c=cv.getContext('2d');S._node(c,g,0,[1,0,0,1,0,0],1,0);for(const[k,v]of keep)S[k]=v;return{c:cv,x,y,w,h,res}})())}
const put=(c,p,a)=>{if(a!==undefined)c.globalAlpha*=a;c.drawImage(p.c,p.x,p.y,p.w,p.h)};
// draw a leaf at any width between slim and wide: both edges keep their size, the middle is cropped
const putW=(c,p,w0,wn)=>{if(Math.abs(w0-wn)<.5)return put(c,p);const m=62,q=p.res,H=p.c.height,L=-w0/2-30-p.x,e=(w0-wn)/2;c.drawImage(p.c,0,0,(L+30+m)*q,H,p.x+e,p.y,L+30+m,p.h);const xm=-wn/2+m-1,wm=wn-2*m+2;c.drawImage(p.c,(xm-p.x)*q,0,wm*q,H,xm,p.y,wm,p.h);const xr=w0/2-m,wr=p.x+p.w-xr;c.drawImage(p.c,(xr-p.x)*q,0,wr*q,H,xr-e,p.y,wr,p.h)};
const tinted=(key,p,col,blur=0)=>cache[key]||(cache[key]=(()=>{const m=blur*3,k=blur?.3:1,cv=createCanvas(Math.ceil((p.w+2*m)*p.res*k),Math.ceil((p.h+2*m)*p.res*k)),c=cv.getContext('2d'),r=p.res*k;if(blur)c.filter=`blur(${blur*r}px)`;c.drawImage(p.c,m*r,m*r,p.w*r,p.h*r);c.filter='none';c.globalCompositeOperation='source-in';c.fillStyle=col;c.fillRect(0,0,cv.width,cv.height);return{c:cv,x:p.x-m,y:p.y-m,w:p.w+2*m,h:p.h+2*m,res:r}})());
const P0={rim:1,rough:.9};
const pageShape=(w,h,r,up)=>{const q=G.rrect(-w/2,up?-h:-60,w,h+60,r)[0];return[half(q,0,!up)]};
const shadeOf=pal=>c=>{const g=c.createLinearGradient(-200,0,200,0);g.addColorStop(0,'rgba(120,70,0,.22)');g.addColorStop(.25,'rgba(255,255,255,.16)');g.addColorStop(.62,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(90,50,0,.34)');c.fillStyle=g;c.fillRect(-220,-330,440,300);
    c.strokeStyle=pal==='art'?'rgba(138,84,8,.55)':'rgba(120,135,160,.5)';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(-51,-275);c.bezierCurveTo(-38,-236,-46,-206,-34,-176);c.moveTo(72,-270);c.bezierCurveTo(58,-232,68,-204,54,-174);c.stroke();
    c.lineWidth=4;c.beginPath();c.moveTo(-118,-84);c.bezierCurveTo(-60,-74,60,-74,120,-84);c.stroke();
    c.fillStyle='rgba(255,252,232,.75)';c.beginPath();c.ellipse(-140,-232,15,44,.32,0,7);c.fill();c.beginPath();c.ellipse(-118,-172,8,16,.5,0,7);c.fill();c.fillStyle='rgba(255,252,232,.45)';c.beginPath();c.ellipse(-4,-272,22,9,-.25,0,7);c.fill();c.beginPath();c.ellipse(116,-270,20,9,-.3,0,7);c.fill()};
const STUMP='M-119 -76 C-113 -128 -106 -176 -91 -201 C-76 -220 -56 -207 -34 -198 C-12 -208 14 -211 36 -197 C56 -207 78 -219 94 -199 C108 -174 114 -128 121 -76 C84 -66 40 -70 0 -70 C-40 -70 -84 -66 -119 -76Z';
const crownS=res=>sprite('CRW'+res,-230,-310,460,320,res,()=>[S.paper(GOLD,{y:OY,px:0,py:0,color:PAL.gold,to:'#c98a1c',lift:5,thick:10,res,paint:shadeOf('art')})]);
const sheenAt=(c,sh)=>{if(!(sh>0&&sh<1))return;c.save();c.translate(0,OY);trace(c,G.svg(GOLD));c.clip();c.globalCompositeOperation='screen';const X=lerp(-420,420,sh),q=c.createLinearGradient(X-90,0,X+90,50);q.addColorStop(0,'rgba(255,248,214,0)');q.addColorStop(.5,'rgba(255,250,226,.85)');q.addColorStop(1,'rgba(255,248,214,0)');c.fillStyle=q;c.fillRect(-300,-360,600,420);c.restore()};
function upper(type,w,pal,res){return sprite(['U',type,w,pal,res].join(),-w/2-30,-HU-30,w+60,HU+50,res,()=>{const C=PLAN[pal],n=[],b=15,T={y:OY,px:0,py:0};
  n.push(S.paper(pageShape(w,HU,30,true),{color:C.page,shadow:0,thick:5,rough:.7,res}));
  n.push(S.paper([half(G.rrect(-w/2+b,-HU+b,w-2*b,HU+60,20)[0],0,false)],{color:C.sky,to:C.sky2,lift:0,thick:0,shadow:0,rim:-.7,rough:.5,res,paint:c=>{c.save();c.translate(0,OY);
   const g=c.createRadialGradient(0,-190,30,0,-190,330);g.addColorStop(0,pal==='art'?'rgba(160,200,255,.42)':'rgba(120,140,170,.12)');g.addColorStop(1,'rgba(160,200,255,0)');c.fillStyle=g;c.fillRect(-500,-340,1000,400);
   for(const X of[-GAP,GAP]){c.save();c.translate(X,0);const q=c.createLinearGradient(0,-310,0,-50);q.addColorStop(0,C.side);q.addColorStop(1,C.side2);c.fillStyle=q;trace(c,G.svg(D.lowerMolar));c.fill();c.strokeStyle='rgba(20,34,70,.28)';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-54,-268);c.quadraticCurveTo(-40,-226,-50,-190);c.moveTo(74,-262);c.quadraticCurveTo(60,-224,72,-192);c.stroke();c.restore()}
   const q=c.createLinearGradient(0,-190,0,-40);q.addColorStop(0,C.gum);q.addColorStop(1,C.gum2);c.fillStyle=q;trace(c,gumPts);c.fill();c.strokeStyle='rgba(255,240,240,.28)';c.lineWidth=4;c.beginPath();gumPts[0].slice(0,141).forEach(([x,y],i)=>i?c.lineTo(x,y+3):c.moveTo(x,y+3));c.stroke();c.restore()}}));
  const shade=shadeOf(pal);
  if(type==='prep'){n.push(S.paper([half(half(G.svg(D.lowerMolar)[0],CUT,false),-104,true)],{...T,color:C.cem,lift:3,thick:2,res}));
   n.push(S.paper(STUMP,{...T,color:C.dentin,to:C.dentin2,lift:7,thick:4,res,paint:c=>{c.strokeStyle='rgba(140,90,40,.2)';c.lineWidth=3;for(const X of[-92,-78,78,92]){c.beginPath();c.moveTo(X,-190);c.lineTo(X*1.1,-80);c.stroke()}c.fillStyle='rgba(120,74,24,.22)';c.fillRect(-140,-88,280,30)}}));
   n.push(S.paper('M-58 -204 C-36 -194 34 -192 58 -205 L50 -52 L-62 -52Z',{...T,color:C.core,to:C.core2,lift:1,thick:1,rim:-1,res}))}
  else if(type==='gold'||type==='goldGap'){const bad=type==='goldGap',crown=bad?G.tf(G.svg(GOLD),{x:-4,y:-22,rot:-6}):G.svg(GOLD);
   n.push(S.paper([half(half(G.svg(D.lowerMolar)[0],CUT,false),bad?-128:-104,true)],{...T,color:bad?C.dark:C.cem,lift:3,thick:2,res}));
   if(bad)n.push(S.paper([half(half(G.svg(D.lowerMolar)[0],CUT,false),-68,true)],{...T,color:C.dentin,lift:1,thick:1,res,paint:c=>{c.fillStyle=C.caries;for(const[X,Y,R]of[[112,-66,24],[84,-70,15],[134,-62,16],[50,-70,8]]){c.beginPath();c.ellipse(X,Y,R*1.2,R*.8,0,0,7);c.fill()}}}));
   n.push(S.paper(crown,{...T,color:C.gold,to:C.gold2,lift:9,thick:6,res,paint:c=>{if(bad){c.translate(-4,-22);c.rotate(-6*Math.PI/180)}shade(c)}}))}
  else{const bad=type==='plainGap';
   n.push(S.paper(above(D.lowerMolar),{...T,color:C.enamel,to:C.enamel2,lift:9,thick:5,res}));
   n.push(S.paper(above(D.lowerMolarDentin),{...T,color:C.dentin,to:C.dentin2,lift:1,thick:0,rim:-1,res,paint:c=>{if(bad){c.fillStyle=C.caries;for(const[X,Y,R]of[[104,-150,26],[98,-196,20],[92,-104,22],[90,-70,18]]){c.beginPath();c.ellipse(X,Y,R*.8,R*1.2,0,0,7);c.fill()}}}}));
   if(bad)n.push(S.paper([half(G.svg(PLUG)[0],CUT,false)],{...T,color:C.dark,lift:0,thick:0,rim:-1,res}));
   n.push(S.paper([half(G.svg(bad?PLUG2:PLUG)[0],CUT,false)],{...T,color:C.core,to:C.core2,lift:bad?5:2,thick:3,res,paint:c=>{c.strokeStyle='rgba(60,84,120,.3)';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-52,-262);c.quadraticCurveTo(-40,-236,-20,-228);c.moveTo(bad?44:66,-258);c.quadraticCurveTo(44,-234,16,-228);c.stroke();c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-62,-216,7,34,.06,0,7);c.fill()}}))}
  return n})}
function lowerBack(w,pal,res){return sprite(['LB',w,pal,res].join(),-w/2-30,-20,w+60,HL+50,res,()=>{const C=PLAN[pal],b=15,r=rng(11),spots=[];for(let i=0;i<330;i++)spots.push([r()*1000-500,30+r()*400,5+r()*12,r()]);
  return[S.paper(pageShape(w,HL,30,false),{color:C.page,shadow:0,thick:5,rough:.7,res}),
   S.paper([half(G.rrect(-w/2+b,-60,w-2*b,HL+60-b,20)[0],0,true)],{color:C.bone,to:C.bone2,lift:0,thick:0,shadow:0,rim:-.7,rough:.5,res,paint:c=>{c.save();c.translate(0,OY);
    for(const[X,Y,R,k]of spots){c.fillStyle=C.spot[k>.5?0:1];c.beginPath();c.ellipse(X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle=C.spot[2];c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}
    const g=c.createLinearGradient(0,-60,0,80);g.addColorStop(0,C.gum);g.addColorStop(1,C.gum2);
    for(const X of[-GAP,GAP]){c.save();c.translate(X,0);c.fillStyle=mix(C.socket,C.bone,.35);trace(c,G.offset([half(G.svg(D.lowerMolar)[0],20,true)],8));c.fill();c.restore()}
    c.fillStyle='rgba(70,30,20,.22)';c.save();c.translate(0,9);trace(c,gumPts);c.fill();c.restore();c.fillStyle=g;trace(c,gumPts);c.fill();
    for(const X of[-GAP,GAP]){c.save();c.translate(X,0);const q=c.createLinearGradient(0,-60,0,330);q.addColorStop(0,C.nroot);q.addColorStop(1,C.nroot2);c.fillStyle=q;trace(c,under(D.lowerMolar,CUT-4));c.fill();c.fillStyle=C.ncanal;trace(c,under(D.lowerMolarPulp,CUT-4));c.fill();c.restore()}c.restore()}})]})}
const GP={full:p=>canal(p,.78),short:(p,y)=>G.strip(partTo(p,y),[21,10])};
function root(type,pal,res){return sprite(['LR',type,pal,res].join(),-230,-20,460,440,res,()=>{const C=PLAN[pal],T={y:OY,px:0,py:0,res},n=[];
  n.push(S.paper([half(G.offset(G.svg(D.lowerMolar),9)[0],30,true)],{...T,color:C.socket,lift:0,thick:0,rim:0,shadow:0,rough:.6}));
  n.push(S.paper(under(D.lowerMolar),{...T,color:C.cem,to:mix(C.cem,C.bone2,.4),lift:9,thick:4}));
  n.push(S.paper(under(D.lowerMolarDentin),{...T,color:C.dentin,to:C.dentin2,lift:1,thick:0,rim:-1,paint:c=>{c.strokeStyle='rgba(140,90,40,.16)';c.lineWidth=3;for(const X of[-150,-134,-76,-60,62,78,140,152]){c.beginPath();c.moveTo(X*.8,-40);c.quadraticCurveTo(X*1.05,120,X*.92,300);c.stroke()}}}));
  n.push(S.paper('M-82 -54 L84 -54 L82 -30 C60 -22 40 -34 0 -34 C-40 -34 -60 -22 -80 -30Z',{...T,color:C.canal,lift:0,thick:0,rim:-1,shadow:0}));
  for(const p of[CL,CR])n.push(S.paper(canal(p),{...T,color:C.canal,lift:0,thick:0,rim:-1.2,shadow:0,rough:.6}));
  if(type==='full')for(const p of[CL,CR])n.push(S.paper(GP.full(p),{...T,color:C.gp,to:C.gp2,lift:1,thick:1,rough:.5}));
  if(type==='short'){n.push(S.paper(GP.short(CL,112),{...T,color:C.gp,to:C.gp2,lift:2,thick:1,rough:.7}));n.push(S.paper(GP.short(CR,78),{...T,color:C.gp,to:C.gp2,lift:2,thick:1,rough:.7}))}
  if(type!=='empty')n.push(S.paper([half(G.svg('M-78 -60 L80 -60 L77 -36 C50 -28 30 -40 0 -40 C-30 -40 -50 -28 -76 -36Z')[0],CUT,true)],{...T,color:C.core2,lift:1,thick:1,rough:.5}));
  return n})}
const LES=G.blob(0,0,63,57,{seed:8,amp:.05,lobes:4});
const lesion=res=>sprite('LES'+res,-90,-85,180,170,res,()=>[S.paper(LES,{color:PAL.red,to:'#8f2a2c',lift:3,thick:2,res,paint:c=>{const g=c.createRadialGradient(-4,-14,6,0,0,66);g.addColorStop(0,'rgba(255,214,150,.75)');g.addColorStop(.35,'rgba(246,120,100,.45)');g.addColorStop(1,'rgba(110,16,26,.45)');c.fillStyle=g;c.fillRect(-90,-90,180,180);const r=rng(6);for(let i=0;i<26;i++){const a=r()*TAU,d=12+r()*46;c.fillStyle=i%2?'rgba(255,196,160,.13)':'rgba(120,10,24,.14)';c.beginPath();c.ellipse(Math.cos(a)*d,Math.sin(a)*d*.9,6+r()*9,5+r()*7,a,0,7);c.fill()}}})]);
const lesionF=res=>sprite('LESF'+res,-90,-85,180,170,res,()=>[S.paper(LES,{color:'#0b1222',lift:0,thick:0,shadow:0,rim:0,res})]);
const lower=(type,w,pal,res)=>cache[['L',type,w,pal,res]]||(cache[['L',type,w,pal,res]]=(()=>{const p=lowerBack(w,pal,res),cv=createCanvas(p.c.width,p.c.height),c=cv.getContext('2d');c.drawImage(p.c,0,0);c.setTransform(res,0,0,res,-p.x*res,-p.y*res);put(c,root(type,pal,res));return{...p,c:cv}})());
const blank=(up,w,pal,res)=>sprite(['BK',up,w,pal,res].join(),-w/2-30,up?-HU-30:-20,w+60,(up?HU:HL)+50,res,()=>[S.paper(pageShape(w,up?HU:HL,30,up),{color:mix(PLAN[pal].page,'tan',.35),to:mix(PLAN[pal].page,'tan',.6),shadow:0,thick:3,res,paint:c=>{const h=up?HU:HL;c.lineJoin='round';c.strokeStyle='rgba(116,82,44,.42)';c.lineWidth=4;c.strokeRect(-w/2+20,up?-h+20:-90,w-40,h+70);c.fillStyle='rgba(116,82,44,.10)';c.save();c.translate(0,OY);for(const X of w>700?[-GAP,0,GAP]:[0]){c.save();c.translate(X,0);trace(c,G.svg(D.lowerMolar));c.fill();c.lineWidth=5;c.stroke();c.setLineDash([14,11]);c.lineWidth=3.5;trace(c,G.svg(D.lowerMolarPulp));c.stroke();c.setLineDash([]);c.restore()}c.restore()}})]);
const badge=ok=>sprite('BG'+ok,-80,-80,160,160,1.3,()=>[S.paper(G.ellipse(0,0,52),{color:ok?PAL.green:PAL.red,lift:8,thick:4,res:1.3}),S.paper(G.tf(G.svg(ok?D.check:D.cross),{s:ok?.27:.29}),{color:ok?PAL.night:PAL.enamel,lift:0,shadow:0,thick:0,rim:0,rough:.4,res:1.3})]);
const ring=res=>sprite('RG'+res,-60,-40,120,80,res,()=>[S.paper(G.ellipse(30,0,9),{color:'#1a2137',lift:0,thick:0,rim:-1,shadow:0,res}),S.paper(G.add(G.ellipse(0,0,38,21),G.ellipse(0,0,26,10)),{color:PAL.gold,to:PAL.gold2,lift:6,thick:3,rough:.3,res})]);
const board=(w,res)=>sprite(['BO',w,res].join(),-w/2-50,-HU-50,w+100,HU+HL+100,res,()=>[S.paper(G.rrect(-w/2-2,-HU-10,w+18,HU+HL+22,34),{color:'#101a33',to:'#16244a',shadow:0,thick:7,res}),S.paper(G.rrect(-w/2+4,-HU+4,w+4,HU+HL+4,30),{color:'#cdbf9c',shadow:0,thick:3,res}),S.paper(G.rrect(-w/2,-HU+12,w-2,HU+HL-16,24),{color:'#1a2137',shadow:0,thick:0,rim:0,res})]);

/* a leaf bound on its left edge, bent and turned by th degrees, with real perspective */
function turnLeaf(c,front,back,w,up,th){const N=120,F=w*2.5,q=th*Math.PI/180,si=Math.sin(q),pt=[];let X=-w/2,Z=0;const du=w/N;for(let i=0;i<=N;i++){const k=F/(F-Z);pt.push([X*k,k,Z,Math.max(0,Z)]);const ph=clamp(q+.62*si*(2*i/N-.75),-.05,TAU);X+=du*Math.cos(ph);Z+=du*Math.sin(ph)}
 const h=up?HU:HL,far=Math.max(...pt.map(p=>p[0])),dk=tinted('D'+[up,w,back.res].join(),back,'#070d22');
 if(si>0){c.save();c.beginPath();c.rect(-w/2,up?-h:0,w,h);c.clip();const g=c.createLinearGradient(-w/2,0,Math.min(w/2,far+w*.16),0);g.addColorStop(0,`rgba(5,9,26,${.5*si})`);g.addColorStop(.75,`rgba(5,9,26,${.34*si})`);g.addColorStop(1,'rgba(5,9,26,0)');c.fillStyle=g;c.fillRect(-w/2,up?-h:0,w,h);c.restore()}
 const id=[...Array(N)].map((_,i)=>i).sort((a,b)=>pt[a][2]-pt[b][2]);
 for(const i of id){const a=pt[i],b=pt[i+1],x0=Math.min(a[0],b[0]),wd=Math.abs(b[0]-a[0])+.7,k=(a[1]+b[1])/2,fr=b[0]>=a[0],p=fr?front:back,u=-w/2+i*du,ex=i===N-1?20:0;c.drawImage(p.c,(u-p.x)*p.res,0,(du+ex)*p.res,p.c.height,x0,p.y*k,wd+(fr?ex:0),p.h*k);const sl=Math.abs(b[2]-a[2])/du,d=fr?.42*sl:.05+.24*(1-sl);if(d>.02){const al=c.globalAlpha;c.globalAlpha=al*d;c.drawImage(dk.c,(u-dk.x)*dk.res,0,(du+ex)*dk.res,dk.c.height,x0,dk.y*k,wd+(fr?ex:0),dk.h*k);c.globalAlpha=al}}}

const good={gold:1,plain:1,full:1};
/* the hero. x,y = middle of the cut on screen, s = scale */
function Book({x,y,s,w=WIDE,top='gold',bot='short',order=0,badges=0}){const g=S.group({x,y,s,order}),tk=new Node(S,{}),leaf={top:[{t:-1e9,k:top,d:0}],bot:[{t:-1e9,k:bot,d:0}]};tk.set(-1e6,{w,gap:REST,bt:badges,bb:badges,les:0,sheen:0,seam:0});
 const b={g,tk,leaf,w,filmAt:1e9};
 const wd=t=>tk.get('w',t),ws=t=>{const q=wd(t);return q===SLIM?SLIM:WIDE};
 const res=t=>{const q=g.get('s',t);return q>1.2?2.2:q>.56?1.3:.8},pal=t=>t>=b.filmAt?'film':'art';
 const now=(L,t)=>{let i=0;while(i+1<leaf[L].length&&leaf[L][i+1].t<=t)i++;const e=leaf[L][i];return{k:e.k,old:e.d&&t<e.t+e.d*1.45?leaf[L][i-1].k:null,th:e.d?clamp((t-e.t)/e.d/1.45):1,e}};
 const ez=u=>E.sine(clamp(u))*330; // over the rings and round to the back of the book
 b.low=(c,t,R=res(t))=>{const n=now('bot',t),pl=pal(t);putW(c,lowerBack(ws(t),pl,R),ws(t),wd(t));const l=tk.get('les',t);if(l>0){const p=pl==='art'?lesion(R):lesionF(R);c.save();c.translate(-106,326+OY-7);const k=.94*l*(1+(pl==='art'?.045*Math.sin(t*3.2):0));c.scale(k,k);put(c,p);c.restore()}put(c,root(n.k,pl,R));if(n.old)turn(c,n,t,false,pl,R)};
 b.up=(c,t,R=res(t))=>{const n=now('top',t),pl=pal(t),y=-tk.get('gap',t);c.save();c.translate(0,y);if(y>-1){c.beginPath();c.rect(-W,-HU*3,2*W,HU*3+.6);c.clip()}putW(c,upper(n.k,ws(t),pl,R),ws(t),wd(t));
  if(n.k==='gold')sheenAt(c,tk.get('sheen',t));
  if(n.old)turn(c,n,t,true,pl,R);c.restore()};
 const turn=(c,n,t,up,pl,R,behind)=>{const th=ez(n.th),w=ws(t);if((th>180)!==!!behind)return;c.save();c.beginPath();c.rect(-4*WIDE,up?-6*HU:-1,8*WIDE,up?6*HU+1:6*HL);c.clip();turnLeaf(c,up?upper(n.old,w,pl,R):lower(n.old,w,pl,R),blank(up,w,pl,R),w,up,th);c.restore()};
 b.base=S.dyn((c,t)=>{const R=res(t),w=ws(t),p=board(w,Math.min(R,1.3)),sh=tinted('BS'+w+Math.min(R,1.3),p,'#040a20',20),al=c.globalAlpha,li=10/Math.max(.2,g.get('s',t));c.globalAlpha=al*.55;c.save();c.translate(li*.5,li*1.2);c.scale((wd(t)+100)/(w+100),1);put(c,sh);c.restore();c.globalAlpha=al;for(const L of['top','bot']){const n=now(L,t);if(n.old){c.save();if(L==='top')c.translate(0,-tk.get('gap',t));turn(c,n,t,L==='top',pal(t),R,true);c.restore()}}putW(c,p,w,wd(t))});
 b.lowN=S.dyn((c,t)=>b.low(c,t));b.mid=S.group({});b.upN=S.dyn((c,t)=>{const gp=tk.get('gap',t),w=ws(t);if(gp>12){const p=tinted('US'+w,upper('gold',w,'art',.8),'#040a20',14);c.save();c.globalAlpha*=clamp((gp-12)/30)*.5;c.beginPath();c.rect(-w/2-60,-HU-120,w+120,HU+HL+120);c.clip();c.drawImage(p.c,p.x+6,p.y-gp+20,p.w,p.h);c.restore()}b.up(c,t)});
 b.topN=S.dyn((c,t)=>{const w=wd(t);const R=Math.min(res(t),1.3),gp=tk.get('gap',t);const rg=ring(R);for(const[Y,o]of[[-HU*.74,-gp],[-HU*.28,-gp],[HL*.18,0],[HL*.5,0],[HL*.82,0]]){c.save();c.translate(-w/2+1,Y+o);put(c,rg);c.restore()}
  const sm=tk.get('seam',t);if(sm>0){c.save();c.lineCap='round';const fade=1-clamp(tk.get('seamOut',t));for(const[lw,a]of[[26,.16],[13,.3],[5,1]]){c.strokeStyle=`rgba(255,214,110,${a*fade})`;c.lineWidth=lw;c.beginPath();c.moveTo(-w/2+18,0);c.lineTo(lerp(-w/2+18,w/2-18,sm),0);c.stroke()}c.restore()}
  for(const[L,kk,Y]of[['top','bt',-HU+76-gp],['bot','bb',HL-80]]){let k=tk.get(kk,t);if(k<=0)continue;const n=now(L,t),flip=n.old&&n.th<.4,kind=flip?n.old:n.k,since=t-(n.e.t+n.e.d*.58);if(n.e.d&&since>0&&since<.4&&leaf[L].length>1&&good[n.k]!==good[leaf[L][leaf[L].indexOf(n.e)-1].k])k*=E.back(clamp(since/.35));c.save();c.translate(w/2-78,Y);c.scale(k,k);put(c,badge(!!good[kind]));c.restore()}});
 g.add(b.base,b.lowN,b.mid,b.upN,b.topN);
 b.turn=(L,t,k,d=.7,q=.55)=>{leaf[L].push({t,k,d});if(d&&q)S.sfx(t+.05,'flip',q);return b};
 b.swap=(L,t,k)=>{leaf[L].push({t,k,d:0});return b};
 b.badge=t=>{tk.to(t,{bt:1},.35,'back').to(t+.16,{bb:1},.35,'back');return b};
 return b}
const FOOT=HL+12,BASE=1310;

/* ---------- the shelf and the result blocks: 4 px per percent, all from BASE ---------- */
const shelf=S.paper(G.rect(-140,0,1360,260),{x:0,y:BASE,color:'#1c2a48',to:'#223558',order:44,z:0,lift:-10,thick:0,shadow:0,rough:.8,px:0,py:0});
shelf.set(-1,{y:BASE+220});shelf.show(at('b2','the')-.2);const shelfIn=t=>shelf.to(t,{y:BASE},.55,'soft'),shelfOut=t=>shelf.to(t,{y:BASE+220},.45,'in');
function Block({x,w,order=30,label,color='steel',ink='night',size=112}){const g=S.group({x,y:BASE+30,order}),H=460,sheet=c=>S.paper(G.rrect(-w/2,0,w,H,14),{color:c,to:mix(c,'night',.08),lift:14,thick:4,rough:.5,px:0,py:0}),a=sheet(color),hot=sheet('yellow');hot.set(-1,{a:0});
 const lb=S.text(label,{size:38,weight:600,ls:0,color:ink,x:0,y:36,lift:0,shadow:0,thick:0,rim:0}),n=S.counter({x:0,y:56+size*.5,size,weight:700,suffix:'%',color:ink,lift:0,shadow:0,thick:0,rim:0});g.add(a,hot,lb,n);let first=true;
 return{g,n,hot,rise(t,pct,d,e='out',card){if(first){g.show(t-.02);first=false}g.to(t,{y:BASE-4*pct},d,e);n.to(t,{v:pct},d,e);if(card)card.g.to(t,{y:BASE-4*pct-FOOT*card.g.get('s',t)},d,e);return this},sink(t,d=.45,card){g.to(t,{y:BASE+30},d,'in');n.to(t,{v:0},d,'in');if(card)card.g.to(t,{y:BASE-FOOT*card.g.get('s',t)},d,'in');return this}}}

/* ================= b1  gold on top, trouble below ================= */
const X1=552,Y1=895,S1=.915,A=Book({x:X1,y:Y1,s:S1,top:'plainGap',bot:'short',order:12});
A.g.sway({rot:.25,y:2,period:6});
S.headline('b1',{sub:'Good top, poor bottom'});
const tc=at('b1','crown'),tSv=at('b1','save'),tBad=at('b1','bad'),tRt=at('b1','root'),tNo=S.at('b1',"don't"),tIt=S.at('b1','it');
// the trouble is there from the first frame; the tops riffle over it and stop on gold
A.tk.set(-1e5,{les:1.05});
{const d=(tc+.42)/3;['goldGap','plain','gold'].forEach((k,i)=>{A.turn('top',-.32+i*d,k,d/1.45,0);S.sfx(Math.max(.02,-.3+i*d),'flip',.5+i*.12)})}
A.tk.set(tc+.1,{sheen:.001}).to(tc+.12,{sheen:1},.8,'sine');A.g.to(tc+.06,{y:'+=7'},.07,'out').to(tc+.13,{y:'-=7'},.35,'spring');S.sfx(tc+.06,'tap',.6);
// red light around the lesion, on the page and later straight through the foil
const heat=(k0)=>(c,t)=>{const a=k0(t);if(a<=0)return;c.save();c.beginPath();c.rect(-WIDE/2+15,0,WIDE-30,HL-15);c.clip();c.translate(-106,319+OY);const r=150+14*Math.sin(t*6.4),g=c.createRadialGradient(0,0,10,0,0,r);g.addColorStop(0,`rgba(255,58,44,${.8*a})`);g.addColorStop(.4,`rgba(240,50,44,${.46*a})`);g.addColorStop(1,'rgba(230,40,40,0)');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()};
const near1=(t,a,b,f=.2)=>clamp((t-a)/f)*clamp((b-t)/f);
A.mid.add(S.dyn(heat(t=>.42*(1+.25*Math.sin(t*6.4))*near1(t,-1,B.b2.t0-.1)*(1+.8*near1(t,tBad,tRt+.1)+.9*near1(t,tNo+.2,tIt+.6)))));
A.tk.to(tBad,{les:1.36},.2,'out').to(tBad+.2,{les:1.12},.5,'spring');S.sfx(tBad,'pop',.6);
// the crown tries to cover for it: gold foil rolls down over the roots, is dragged further, then snaps back
const foil=S.paper(G.rect(-206,-2,412,444),{color:'#f0b83e',to:'#c98f22',lift:16,thick:3,dir:'down',px:0,py:0,paint:c=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'rgba(255,250,220,.13)':'rgba(140,84,8,.09)';c.fillRect(-206+i*52,-10,24,460)}c.save();c.translate(0,OY);const q=under(D.lowerMolar);c.fillStyle='rgba(120,70,4,.28)';c.save();c.translate(7,9);trace(c,q);c.fill();c.restore();const g=c.createLinearGradient(-180,0,180,0);g.addColorStop(0,'#ffe08a');g.addColorStop(.35,'#f6c04a');g.addColorStop(1,'#d2952a');c.fillStyle=g;trace(c,q);c.fill();c.strokeStyle='rgba(255,246,206,.75)';c.lineWidth=4;trace(c,q);c.stroke();c.restore()}}),
 roll=S.paper(G.rrect(-218,-21,436,42,21),{color:'#ffdc7e',to:'#b9801c',lift:20,thick:5,px:0,py:0,paint:c=>{c.fillStyle='rgba(255,252,226,.5)';c.fillRect(-206,-12,412,7)}});
{const push=Math.max(.35,tNo-.32-tRt),half0=.44,L=[[tSv,half0+.05,Math.max(.3,(tBad-tSv)*.7),'out'],[tSv+Math.max(.3,(tBad-tSv)*.7),half0-.08,.3,'io'],[tRt,1,push,'io'],[tNo,0,.22,'in']];
 for(const q of[foil,roll])q.show(tSv-.01).hide(tNo+.27);foil.set(-1,{wipe:0});roll.set(-1,{y:0});for(const[t,v,d,e]of L){foil.to(t,{wipe:v},d,e);roll.to(t,{y:441*v},d,e)}
 for(let i=0,t=tRt+push;t<tNo-.06;i++,t+=.07)for(const q of[foil,roll])q.to(t,{x:i%2?-4:4},.06,'sine');
 A.mid.add(foil,roll,S.dyn(heat(t=>.95*near1(t,tRt+push*.72,tNo+.12,.14))));
 S.sfx(tSv,'slide',.7);S.sfx(tRt,'slide',.5);S.sfx(tNo+.16,'snip',.9)}
A.tk.to(tNo+.22,{gap:30},.1,'out').to(tNo+.32,{gap:REST},.5,'spring');
A.tk.to(tNo+.14,{les:1.5},.2,'out').to(tNo+.34,{les:1.16},.6,'spring');A.tk.to(tIt-.05,{les:1.42},.2,'out').to(tIt+.15,{les:1.2},.45,'spring');S.sfx(tIt-.02,'pop',.4);
S.cam.to(tBad-.1,{s:1.045,x:-14,y:10},1.5,'sine').to(tNo+.1,{s:1.085,x:-26,y:22},.5,'back').to(B.b2.t0-.25,{s:1,x:0,y:0},.8);
S.coverAt=tIt+.3;S.coverCam={s:1.07,x:-4,y:64};

/* ================= b2  1995: the split page becomes the two mismatches ================= */
const sM=.78,sB=.535,XL=279,XR=805,t2=B.b2.t0;
S.headline('b2',{text:'1995:\nthe top half',sub:'Healthy root tips on film'});S.headline('b3',{text:'2000:\nthe bottom half',sub:'Success on film'});
A.tk.to(t2-.2,{les:0},.5,'in');
A.g.to(t2-.1,{x:XL,y:BASE-FOOT*sM,s:sM},.95,'io');A.tk.to(t2-.1,{w:SLIM},.95,'io');S.sfx(t2-.05,'whoosh',.6);shelfIn(t2+.1);S.sfx(t2+.8,'tap',.6);
const R=Book({x:XL,y:BASE-FOOT*sM,s:sM,w:SLIM,top:'plainGap',bot:'full',order:10}),tRay=at('b2','yes');
R.g.show(tRay-.05).to(tRay,{x:XR},.75,'back');S.sfx(tRay,'slide',.7);
A.badge(at('b2','1995'));R.badge(at('b2','1995')+.34);S.sfx(at('b2','1995'),'pop',.5);
A.turn('top',at('b2','thousand')-.1,'plain',.7);
// each page opens at the cut while the study is named: tops against bottoms
{const u=at('b2','ray'),v=at('b2','trope');for(const[q,t]of[[A,u],[R,v]]){q.tk.to(t,{gap:46},.22,'out').to(t+.34,{gap:REST},.4,'spring');q.g.to(t,{rot:q===A?-1.4:1.4},.22,'out').to(t+.34,{rot:0},.5,'spring');S.sfx(t+.4,'tap',.4)}}
const kA=Block({x:XL,w:452,label:'Good restoration'}),kR=Block({x:XR,w:452,label:'Good root filling'});
{const u=at('b2','restoration'),v=at('b2','beat');for(const q of[A,R])q.g.to(u-.46,{s:sB,y:BASE-FOOT*sB},.44,'io');S.sfx(u-.46,'whoosh',.4);kA.rise(u,44.1,v-u+.02,'sine',A).rise(v+.03,67.6,.6,'out',A);kR.rise(u,44.1,v-u+.02,'sine',R);kA.hot.to(v+.1,{a:1},.4);S.sfx(u,'slide',.6);S.sfx(v+.5,'thud',.6);S.sfx(v,'tap',.6)}

/* ================= b3  2000: the same shot, reversed ================= */
{const u=at('b3','five'),v=at('b3','tronstad'),w=at('b3','reverse');kA.sink(u,.42,A);kR.sink(u+.05,.4,R);S.sfx(u+.4,'thud',.8);kA.hot.to(u,{a:0},.3);
 for(const q of[A,R])q.g.to(u+.45,{y:'-=22'},.12,'out').to(u+.57,{y:'+=22'},.2,'in');
 const yr=S.counter({x:540,y:772,size:262,from:1995,color:'enamel',lift:12,order:9}).from(u+.28,{y:'+=120',a:0},.4,'soft');const s0=S.at('b3','years'),s1=S.at('b3','oslo')+.15;for(let i=1;i<=5;i++){const q=lerp(s0+.2,s1,(i-1)/4);yr.set(q,{v:1995+i});S.sfx(q,'tick',.55)}yr.exit(v-.08,{y:'+=170',a:0},.3,'in');
 kA.rise(v,56,w-v+.02,'sine',A);kR.rise(v,56,w-v+.02,'sine',R).rise(w+.03,71,.6,'out',R);kR.hot.to(w+.08,{a:1},.4);S.sfx(v,'slide',.6);S.sfx(w,'tap',.6);S.sfx(w+.5,'thud',.6)}

/* ================= b4  one look per tooth ================= */
const tS=at('b4','snapshots'),tL=at('b4','lesion');
S.dyn((c,t)=>{const p=(t-tS)/.5;if(p<0||p>1)return;c.fillStyle=`rgba(240,247,255,${(p<.12?p/.12:(1-(p-.12)/.88)**2)*.95})`;c.fillRect(-300,560,1700,900)},{order:43});
S.sfx(tS,'snip',.9);
A.filmAt=R.filmAt=tS+.05;for(const q of[A,R])q.tk.set(tS+.05,{bt:0,bb:0});A.tk.set(tS+.05,{les:1});
for(const k of[kA,kR]){k.sink(tS+.02,.35);k.g.hide(tS+.38)}shelfOut(tS+.3);
A.g.to(tS+.05,{y:912,s:.74,rot:-3.5,x:285},.55,'back');R.g.to(tS+.08,{y:936,s:.74,rot:3,x:800},.55,'back');
R.g.exit(tL-.05,{x:'+=700',rot:16},.45,'in');A.g.to(tL,{x:696,y:505,s:1.5,rot:0},.5,'in').hide(tL+.5);
// the film itself, painted as a radiograph: one root tip, a short filling, one dark lesion
const film=S.group({x:540,y:966,order:14}),FW=930,FH=640;
{const wx=x=>'rgba('+x+')',r=rng(21),rootP=G.svg('M-196 -380 C-188 -210 -150 -70 -66 18 C-34 48 34 50 66 16 C146 -72 186 -214 194 -380Z'),nb=G.svg('M318 -380 C330 -190 356 -20 412 80 C440 118 480 110 500 60 L560 -380Z'),nb2=G.svg('M-360 -380 C-372 -240 -398 -110 -438 -40 C-470 0 -500 -20 -520 -60 L-560 -380Z');
 const frame=S.paper(G.rrect(-FW/2-20,-FH/2-20,FW+40,FH+40,40),{color:'pale',to:'#aebfda',lift:26,thick:7}),glass=S.paper(G.rrect(-FW/2,-FH/2,FW,FH,24),{color:'#4a5a77',to:'#2c3850',lift:0,thick:0,shadow:0,rim:-1.5,tex:.35,paint:c=>{
  c.lineCap='round';const cell=(X,Y,R)=>{const n=6+Math.floor(r()*3),a0=r()*TAU,p=[];for(let k=0;k<n;k++){const a=a0+k/n*TAU,q=R*(.75+r()*.5);p.push([X+Math.cos(a)*q*1.15,Y+Math.sin(a)*q*.85])}return G.smooth(p)};for(let y=-FH/2;y<FH/2+30;y+=27)for(let x=-FW/2;x<FW/2+30;x+=32){const q=cell(x+r()*20-10,y+r()*18-9,9+r()*7);trace(c,q);c.fillStyle=wx(`14,20,38,${.16+r()*.22}`);c.fill();c.strokeStyle=wx(`176,194,220,${.10+r()*.14}`);c.lineWidth=2+r()*3;c.stroke()}
  const ro=(p,cx)=>{c.lineJoin='round';c.strokeStyle='rgba(214,226,244,.5)';c.lineWidth=34;trace(c,p);c.stroke();c.strokeStyle='#121a2e';c.lineWidth=20;trace(c,p);c.stroke();const g=c.createLinearGradient(cx-200,0,cx+200,0);g.addColorStop(0,'#8797b2');g.addColorStop(.35,'#b3c1d6');g.addColorStop(.7,'#a7b6cd');g.addColorStop(1,'#7f8fab');c.fillStyle=g;trace(c,p);c.fill()};
  ro(nb,440);ro(nb2,-440);ro(rootP,0);
  // lesion: a soft-edged dark area around the tip, over bone and lamina dura, under the root
  c.save();const L=c.createRadialGradient(0,84,20,0,84,172);L.addColorStop(0,'rgba(8,12,24,1)');L.addColorStop(.72,'rgba(9,14,27,.97)');L.addColorStop(.9,'rgba(14,21,38,.72)');L.addColorStop(1,'rgba(20,28,48,0)');c.fillStyle=L;c.beginPath();c.arc(0,84,172,0,7);c.fill();c.restore();
  const g=c.createLinearGradient(-200,0,200,0);g.addColorStop(0,'#8797b2');g.addColorStop(.35,'#b9c6da');g.addColorStop(.7,'#a7b6cd');g.addColorStop(1,'#7f8fab');c.fillStyle=g;trace(c,rootP);c.fill();
  c.fillStyle='#46546e';trace(c,G.strip([[2,-380],[-3,-220],[0,-90],[4,40]],[32,9]));c.fill();
  c.strokeStyle='#ffffff';c.lineWidth=17;c.beginPath();c.moveTo(1,-380);c.quadraticCurveTo(-4,-280,-1,-196);c.stroke();
  const v=c.createRadialGradient(0,20,240,0,20,620);v.addColorStop(0,'rgba(4,8,20,0)');v.addColorStop(1,'rgba(4,8,20,.6)');c.fillStyle=v;c.fillRect(-FW/2,-FH/2,FW,FH)}});
 film.add(frame,glass);const cy=84,h0=at('b4','healing'),x0=at('b4','failing');
 const arrow=(c,x,y,a,k,col)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);c.fillStyle=col;c.beginPath();c.moveTo(26,0);c.lineTo(-8,-21);c.lineTo(-8,-8);c.lineTo(-30,-8);c.lineTo(-30,8);c.lineTo(-8,8);c.lineTo(-8,21);c.closePath();c.fill();c.restore()};
 film.add(S.dyn((c,t)=>{const dash=(r,p,col,sp)=>{c.lineCap='butt';for(const[lw,s]of[[17,'rgba(6,10,22,.55)'],[10,col]]){c.strokeStyle=s;c.lineWidth=lw;c.setLineDash([30,17]);c.lineDashOffset=sp;c.beginPath();c.arc(0,cy,r,.6,.6+TAU*p);c.stroke()}c.setLineDash([])};
  const ph=clamp((t-h0)/.55),pf=clamp((t-x0)/.55),br=Math.sin((t-h0)*4.2);if(ph>0){dash(84,E.out(ph),PAL.green,-t*26);for(let i=0;i<3;i++){const a=.28+i*(Math.PI-.56)/2,q=E.back(clamp((t-h0-.2-i*.07)/.3)),d=136-8*br;if(q>0)arrow(c,Math.cos(a)*d,cy+Math.sin(a)*d,a+Math.PI,q*.95,PAL.green)}}
  if(pf>0){dash(208,E.out(pf),PAL.red,t*26);for(let i=0;i<4;i++){const a=-.12+i*(Math.PI+.24)/3,q=E.back(clamp((t-x0-.2-i*.07)/.3)),d=252+8*br;if(q>0)arrow(c,Math.cos(a)*d,cy+Math.sin(a)*d,a,q*1.1,PAL.red)}}}));
 // light slides across the glass while we look
 film.add(S.dyn((c,t)=>{const p=(t-tL-.75)/1.15;if(p<=0||p>=1)return;c.save();c.beginPath();c.roundRect(-FW/2,-FH/2,FW,FH,24);c.clip();c.globalCompositeOperation='screen';c.rotate(.32);const X=lerp(-760,760,E.sine(p)),g=c.createLinearGradient(X-150,0,X+150,0);g.addColorStop(0,'rgba(190,214,255,0)');g.addColorStop(.42,'rgba(200,222,255,.16)');g.addColorStop(.5,'rgba(226,238,255,.34)');g.addColorStop(.58,'rgba(200,222,255,.16)');g.addColorStop(1,'rgba(190,214,255,0)');c.fillStyle=g;c.fillRect(X-160,-900,320,1800);c.restore()}));film.sway({rot:.5,y:4,period:4.6});
 film.show(tL+.36);film.set(-1,{a:0,s:.86}).to(tL+.36,{a:1},.12,'lin').to(tL+.36,{s:1},.55,'soft');S.sfx(tL,'whoosh',.6);S.sfx(h0,'tick',.6);S.sfx(x0,'tick',.6);
 S.cam.to(tL+.6,{s:1.022,y:-6},2.4,'sine').to(B.b5.t0-.3,{s:1,y:0},.6);film.exit(B.b5.t0-.12,{y:'+=950',rot:7},.5,'in');S.sfx(B.b5.t0-.1,'slide',.6)}

/* ================= b5  nine studies pull apart, then pool to a draw ================= */
const t5=B.b5.t0,tDraw=at('b5','draw');
// a seesaw: every study lands on the side it favored, the beam rocks, and pooling levels it
{const PY=1178,s=.375,step=48,px=262,plank=S.group({x:540,y:PY,order:20}),cl=at('b5','clashing'),ot=at('b5','with'),pile=[];
 const beam=S.paper(G.rrect(-486,0,972,64,16),{color:'enamel',to:'#d8c8a4',lift:18,thick:7}),txt=(q,x)=>S.text(q,{x,y:32,size:38,weight:700,ls:0,color:'night',lift:0,shadow:0,thick:0,rim:0});
 plank.add(beam,txt('Restoration',-px),txt('Root filling',px));
 const ful=S.paper('M0 0 C10 0 18 6 24 16 L112 96 L-112 96 L-24 16 C-18 6 -10 0 0 0Z',{x:540,y:PY+60,color:PAL.gold,to:PAL.gold2,order:19,lift:16,thick:6,px:0,py:0});
 shelfIn(t5+.02);ful.from(t5+.02,{y:'+=260'},.5,'soft');plank.from(t5+.1,{y:'+=330',rot:7},.6,'soft');S.sfx(t5+.1,'slide',.6);S.sfx(t5+.6,'tap',.5);
 const deg=d=>5.4*Math.tanh(d*.6)/Math.tanh(1.8);let diff=0;
 const mk=(side,i,t,d=.42)=>{const b=Book({x:side*px,y:-FOOT*s-i*step,s,top:side<0?'plain':'plainGap',bot:side<0?'short':'full',badges:0});plank.add(b.g);plank.kids.unshift(plank.kids.pop());b.g.from(t,{y:-700,a:0,rot:side*10},d,'in');pile.push([b,side,i]);diff+=side;plank.to(t+d,{rot:deg(diff)},.16,'out');if(i<3||side<0)S.sfx(t+d-.02,'thud',i?.35:.6);return b};
 const q0=t5+.52;mk(-1,0,q0,.36);mk(1,0,Math.max(q0+.42,at('b5','meta')+.28),.36);
 const seq=[[1,1],[-1,1],[1,2],[1,3],[-1,2],[1,4],[1,5]],gap=Math.max(.13,(cl+.12-ot)/7);
 {const po=at('b5','pooled')+.1;pile.forEach(([b,d])=>b.g.to(po,{x:d*(px-34)},.22,'out').to(po+.22,{x:d*px},.3,'io'))}
 seq.forEach(([d,i],k)=>mk(d,i,ot-.2+k*gap,.3));
 // the clash: the beam rocks from side to side and the stacks hop
 {const a=ot-.2+7*gap+.36,n=Math.max(2,Math.round((tDraw-.2-a)/.36)),d=(tDraw-.2-a)/n;for(let i=0;i<n;i++){plank.to(a+i*d,{rot:(i%2?4.6:-4.2)*(1-.09*i)},d,'sine');if(i<4)S.sfx(a+i*d+d*.9,'thud',.45)}
  pile.forEach(([b,sd,i])=>{for(let k=sd>0?0:1;k<n;k+=2)b.g.to(a+k*d+d*.55,{y:'-='+(5+4*i)},d*.45,'out').to(a+(k+1)*d,{y:'+='+(5+4*i)},d*.4,'in')})}
 for(const[b,d]of pile)b.g.to(tDraw-.18,{x:0,y:-215,s:.08,rot:d*40},.32,'in').hide(tDraw+.15);
 plank.to(tDraw+.06,{rot:0},.7,'spring');
 const di=S.group({x:0,y:-2}),up=n=>(n.o.y=(n.o.y||0),n),DW=440,DH=212,dm=S.paper(G.poly([[-DW,0],[0,-DH],[DW,0],[0,DH]]),{y:-DH,color:PAL.yellow,to:PAL.gold2,lift:22,thick:9,px:0,py:0,paint:c=>{c.fillStyle='rgba(255,250,220,.3)';c.beginPath();c.moveTo(-DW,0);c.lineTo(0,-DH);c.lineTo(0,0);c.fill();c.fillStyle='rgba(120,70,0,.13)';c.beginPath();c.moveTo(DW,0);c.lineTo(0,DH);c.lineTo(0,0);c.fill();c.strokeStyle='rgba(255,252,230,.55)';c.lineWidth=4;c.beginPath();c.moveTo(-DW+26,0);c.lineTo(0,-DH+13);c.lineTo(DW-26,0);c.stroke()}}),
  tx=S.text('OR 1.04',{size:132,color:'night',y:-DH-16,lift:0,shadow:0,thick:0,rim:0}),t9=S.text('9 studies pooled',{size:42,weight:700,ls:0,color:'night',y:-DH+70,lift:0,shadow:0,thick:0,rim:0});di.add(dm,tx,t9);plank.add(di);
 di.from(tDraw+.08,{s:.05,rot:-26},.6,'spring').sway({rot:1.1,period:2.4});S.sfx(tDraw+.08,'pop',.8);S.sfx(tDraw+.14,'thud',.6);
 const tU=at('b6','cohort')-.1;di.exit(tU,{sx:.02},.24,'in');plank.to(tU+.12,{y:'+=420',rot:-5},.45,'in').hide(tU+.6);ful.exit(tU+.1,{y:'+=300'},.42,'in');shelfOut(tU+.2);B._tU=tU}

/* ================= b6  one tooth followed over time ================= */
const sD=.63,yD=966-(HL-HU)/2*sD,C=Book({x:540,y:yD,s:sD,w:SLIM,top:'plain',bot:'short',order:18}),tU=B._tU,sC=.468,X7=204;
C.g.from(tU+.24,{sx:.02},.4,'soft');S.sfx(tU+.2,'flip',.6);
C.turn('top',at('b6','crowned')-.12,'gold',.6);C.tk.to(at('b6','crowned')+.4,{bt:1},.35,'back');C.tk.set(at('b6','crowned')+.5,{sheen:.001}).to(at('b6','crowned')+.51,{sheen:1},.8,'sine');
{const tk0=at('b6','tracked')-.1,o0=at('b6','over'),o1=S.at('b6','time')+.42,out=at('b6','81')-.62,g=S.group({x:540,y:966,order:8});
 g.add(S.paper(G.add(G.ellipse(0,0,350),G.ellipse(0,0,258)),{color:'#141f3d',to:'#1f3260',lift:22,thick:6}));
 for(let i=0;i<12;i++){const a=(i+.5)*TAU/12-Math.PI/2,sh=G.arc(0,0,276,332,i*30-90+2.4,(i+1)*30-90-2.4),u=lerp(o0,o1,i/11);g.add(S.paper(sh,{color:'#3a5486',lift:2,thick:2,px:0,py:0}));g.add(S.paper(sh,{color:PAL.yellow,to:PAL.gold2,lift:5,thick:3}).from(u,{s:.4,a:0},.25,'back'));if(i%2===0)S.sfx(u,'tick',.5)}
 g.from(tk0,{s:.3,a:0,rot:-90},.7,'soft').exit(out,{s:.4,a:0,rot:50},.4,'in');g.px=g.py=0}
C.turn('bot',at('b6','both')-.05,'full',.62);C.tk.to(at('b6','both')+.45,{bb:1},.35,'back');
C.tk.to(at('b6','good'),{gap:0},.35,'back').to(at('b6','good')+.1,{seam:1},.45,'io').to(at('b6','good')+.75,{seamOut:1},.5);S.sfx(at('b6','good')+.15,'tap',.7);
const kC=Block({x:540,w:324,label:'Both good',color:'yellow',size:150}),t81=at('b6','81');shelfIn(t81-.62);
C.g.to(t81-.5,{y:BASE-FOOT*sC,s:sC},.4,'io');kC.rise(t81-.08,81.2,.75,'out',C);S.sfx(t81-.08,'slide',.7);S.sfx(t81+.62,'thud',.5);
// slow paper rays behind the best result
{const rays=res=>sprite('RAY'+res,-700,-700,1400,1400,res,()=>[...Array(14)].map((_,i)=>{const a=(i/14)*TAU,w=TAU/14*.27,r=690;return S.paper([[[Math.cos(a-w)*60,Math.sin(a-w)*60],[Math.cos(a-w)*r,Math.sin(a-w)*r],[Math.cos(a+w)*r,Math.sin(a+w)*r],[Math.cos(a+w)*60,Math.sin(a+w)*60]]],{color:'#e3a63a',to:'#b97a22',lift:10,thick:3,px:0,py:0,res})}));
 const ry=S.dyn((c,t)=>{c.save();c.globalAlpha*=1;c.rotate(t*.09);put(c,rays(.5));c.restore()},{x:540,y:830,order:5});ry.set(-1,{a:0,s:.5}).show(t81-.2).to(t81-.1,{a:.34,s:1},.8,'soft').to(B.b7.t0-.12,{x:X7,a:.2},.7,'io').exit(B.b8.t0-.1,{a:0,s:.7},.4,'in')}
S.headline('b6',{sub:'Success, one year or more'});S.headline('b7',{sub:'Success, one year or more'});

/* ================= b7  one flaw, either half: the same lower level ================= */
const t7=B.b7.t0,PX=706,PW=652;C.g.to(t7-.12,{x:X7},.7,'io');kC.g.to(t7-.12,{x:X7},.7,'io');S.sfx(t7-.1,'slide',.5);
const plat=S.group({x:PX,y:BASE+30,order:29});
{const lo=(64.5-56.8)*4,sh=S.paper(G.rrect(-PW/2,0,PW,430,14),{color:'steel',to:'#aab8c8',lift:14,thick:4,rough:.5,px:0,py:0,paint:c=>{c.fillStyle='rgba(255,255,255,.55)';c.fillRect(-PW/2,0,PW,lo);c.strokeStyle='rgba(30,48,84,.65)';c.lineWidth=3;c.setLineDash([12,9]);c.beginPath();c.moveTo(-PW/2,lo);c.lineTo(PW/2,lo);c.stroke();c.setLineDash([])}});
 const lb=S.text('One flaw',{size:38,weight:600,ls:0,color:'night',y:66,lift:0,shadow:0,thick:0,rim:0}),v=S.text('57 to 65%',{size:112,color:'night',y:142,lift:0,shadow:0,thick:0,rim:0});plat.add(sh,lb,v);
 const u=at('b7','just');plat.show(u-.02).to(u,{y:BASE-4*64.5},.7,'out');S.sfx(u,'slide',.6);v.from(at('b7','60'),{s:.4,a:0},.4,'back');S.sfx(at('b7','60'),'pop',.7)}
const yP=BASE-4*64.5-FOOT*sC,xa=PX-162,xb=PX+162,F1=Book({x:xa,y:yP,s:sC,w:SLIM,top:'goldGap',bot:'full',order:20,badges:1}),F2=Book({x:xb,y:yP,s:sC,w:SLIM,top:'gold',bot:'short',order:21,badges:1});
{const u=at('b7','crown')-.12,v=at('b7','root')-.12,n=at('b7','neither');F1.g.from(u,{y:'-=520',rot:-10,a:0},.5,'in');F1.g.to(u+.5,{y:'-=14'},.1,'out').to(u+.6,{y:'+=14'},.16,'in');S.sfx(u+.48,'thud',.7);F2.g.from(v,{y:'-=520',rot:10,a:0},.5,'in');F2.g.to(v+.5,{y:'-=14'},.1,'out').to(v+.6,{y:'+=14'},.16,'in');S.sfx(v+.48,'thud',.7);
 F1.g.to(n,{x:xb},.75,'sine').to(n,{y:'-=64',rot:5},.37,'out').to(n+.37,{y:'+=64',rot:0},.38,'in');F2.g.to(n+.02,{x:xa},.75,'sine').to(n+.02,{y:'-=26',rot:-3},.37,'out').to(n+.39,{y:'+=26',rot:0},.38,'in');S.sfx(n,'whoosh',.6);S.sfx(n+.74,'thud',.7);
 const w=S.at('b7','worse')-.1;F1.g.to(w,{y:'-=16'},.13,'out').to(w+.13,{y:'+=16'},.17,'in');F2.g.to(w+.08,{y:'-=16'},.13,'out').to(w+.21,{y:'+=16'},.17,'in')}

/* ================= b8  no coin can assign bad dentistry ================= */
const t8=B.b8.t0,sE=.6,yE=962-(HL-HU)/2*sE,xg=212,xp=872,tb=at('b8','bad'),tz=at('b8','association')-.12;
{kC.sink(t8-.1,.4);kC.g.hide(t8+.32);plat.to(t8-.1,{y:BASE+30},.4,'in').hide(t8+.32);shelfOut(t8+.3);S.sfx(t8-.05,'slide',.5);
 F2.g.exit(t8-.12,{y:'+=700',rot:-12},.5,'in');C.g.to(t8,{x:xg,y:yE,s:sE},.65,'io');F1.g.to(t8,{x:xp,y:yE,s:sE},.65,'io');
 F1.turn('bot',at('b8','randomizes')-.05,'short',.6);
 const coin=S.group({x:540,y:1560,order:30}),r=142;coin.add(S.paper(G.ellipse(0,0,r),{color:PAL.yellow,to:PAL.gold2,lift:22,thick:9,paint:c=>{c.strokeStyle='rgba(120,74,6,.45)';c.lineWidth=6;c.beginPath();c.arc(0,0,r-20,0,7);c.stroke();c.strokeStyle='rgba(255,250,220,.6)';c.lineWidth=3;c.beginPath();c.arc(0,0,r-26,0,7);c.stroke();c.strokeStyle='rgba(120,74,6,.35)';c.lineWidth=4;for(let i=0;i<48;i++){const a=i/48*TAU;c.beginPath();c.moveTo(Math.cos(a)*(r-13),Math.sin(a)*(r-13));c.lineTo(Math.cos(a)*(r-3),Math.sin(a)*(r-3));c.stroke()}}}),S.paper(G.tf(G.svg(D.mini),{s:1.18,y:-3}),{color:'#fff0c0',to:PAL.gold,lift:3,thick:3}));
 const u=at('b8','randomizes');coin.show(u-.1).to(u-.1,{y:850},.62,'out').set(u-.1,{flip:0}).to(u-.1,{flip:900},tb-u+.9,'lin');S.sfx(u-.1,'whoosh',.7);coin.sway({y:10,period:2});
 const so=at('b8','so');coin.to(so-.05,{y:1640,rot:40},.62,'in').hide(so+.6);S.sfx(so+.4,'drop',.6);
 // the "both poor" arm drops out and leaves an empty slot
 F1.g.to(tb,{rot:-5,y:'-=18'},.16,'out').to(tb+.16,{y:1900,rot:24,x:'+=70'},.62,'in');
 const ti=at('b8','is');F1.g.set(ti-.02,{x:xp,rot:-9}).to(ti-.01,{y:yE,rot:0},.6,'soft');S.sfx(ti,'slide',.6);S.sfx(tb+.1,'tear',.6);
 const slot=S.dyn((c,t)=>{const p=E.out(clamp((t-tb-.22)/.4));c.globalAlpha*=p;c.setLineDash([26,18]);c.lineWidth=7;c.strokeStyle='rgba(244,236,220,.8)';c.fillStyle='rgba(12,18,38,.42)';c.beginPath();c.roundRect(-SLIM/2*sE,-HU*sE,SLIM*sE,(HU+HL)*sE,20);c.fill();c.stroke();c.setLineDash([])},{x:xp,y:yE,order:6});slot.show(tb+.2);slot.exit(at('b8','is')+.3,{a:0},.2);
 const X=G.tf(G.svg(D.cross),{s:.62}),cr=S.paper(X,{x:xp,y:966,color:PAL.red,to:'#a83238',lift:12,thick:5,order:9,px:0,py:0}).from(at('b8','dentistry')+.12,{s:.2,a:0,rot:-60},.4,'back');S.sfx(at('b8','dentistry')+.15,'tap',.7);cr.exit(ti+.05,{s:.2,a:0,rot:50},.25);
 const x0=xg+SLIM/2*sE+14,x1=xp-SLIM/2*sE-14,th=S.dyn((c,t)=>{const p=E.io(clamp((t-tz)/.5));if(p<=0)return;const q=k=>[lerp(x0,x1,k),930+Math.sin(k*Math.PI)*(34+5*Math.sin(t*2.4))];c.lineCap='round';c.setLineDash([22,20]);for(const[lw,cl]of[[22,'rgba(6,10,22,.4)'],[13,PAL.yellow]]){c.lineWidth=lw;c.strokeStyle=cl;c.beginPath();for(let i=0;i<=30;i++){const v=q(i/30*p);i?c.lineTo(...v):c.moveTo(...v)}c.stroke()}c.setLineDash([])},{order:10});
 const tg=S.tag('Linked,\nnot proven',{x:540,y:1076,size:42,color:'gold',order:31}).from(tz+.22,{s:.5,a:0},.4,'back');S.sfx(tz,'slide',.5);S.sfx(tz+.25,'pop',.6);
 const e=B.b9.t0-.14;F1.g.exit(e,{x:'+=560',rot:10},.42,'in');th.exit(e,{a:0},.2);tg.exit(e,{s:.5,a:0},.22);C.g.exit(e,{x:'-=560',rot:-10},.42,'in')}

/* ================= b9  four studies, one agreement ================= */
const sQ=.452,t9=B.b9.t0,Hq=(HU+HL)*sQ,q0=622+HU*sQ,q1=q0+Hq+14,Q=[['1995','plain','short',290,q0],['2000','plainGap','full',790,q0],['2011','plainGap','full',290,q1],['2026','gold','short',790,q1]].map(([yr,a,b,x,y],i)=>{const k=Book({x,y,s:sQ,top:a,bot:b,order:15+i,badges:1});k.g.from(t9-.06+i*.12,{x:540,y:1000,s:.2,a:0,rot:(i%2?1:-1)*16},.6,'soft');S.sfx(t9+i*.12,'flip',.4);
  const tg=S.tag(yr,{x:-WIDE/2+128,y:-HU+64,size:92,color:'night',lift:12});k.g.add(tg);k.tag=tg;
  {const h=at('b9','every')+i*.15;k.g.to(h,{y:'-=16'},.13,'out').to(h+.13,{y:'+=16'},.3,'spring')}
  const u=at('b9','agrees')-.1+i*.17;k.turn(b==='short'?'bot':'top',u,b==='short'?'full':'plain',.6,.45);
  const v=at('b9','two');k.tk.to(v+i*.04,{gap:0},.34,'back').to(v+.1,{seam:1},.5,'io');S.sfx(v+i*.04,'tap',.5);
  const w=at('b9','beat');if(i<4)k.g.to(w+i*.05,{s:sQ*1.035},.16,'out').to(w+.16+i*.05,{s:sQ},.3,'io');return k});

/* ================= b10  look below the margins ================= */
const t10=B.b10.t0,sH=.885,xH=552,yH=1318-HL*sH,H=Q[3];
{Q.forEach((k,i)=>{k.tag.exit(t10-.2,{a:0,s:.4},.25);k.tk.to(t10-.2,{bt:0,bb:0},.25).to(t10-.15,{seamOut:1},.3);if(i<3)k.g.to(t10-.12,{x:xH,y:yH-30,s:.4,rot:(i-1)*6},.5,'io').hide(t10+.45)});
 H.g.o.order=22;H.g.to(t10-.12,{x:xH,y:yH,s:sH},.75,'io');S.sfx(t10-.1,'whoosh',.6);
 H.tk.set(t10+.4,{gap:0}).to(t10+.42,{gap:REST},.2);H.turn('bot',at('b10','before')-.02,'short',.66,.7);
 const up=at('b10','crown');H.tk.to(up-.1,{gap:44},.5,'back');S.sfx(up-.1,'slide',.6);
 H.tk.set(up+.1,{sheen:.001}).to(up+.11,{sheen:1},.9,'sine');
 // magnifier: down the canals on "root filling", back up along the crown edge on "margins"
 const r=136,m=K.magnifier(S,{x:1240,y:1180,r,z:0,rot:-56});m.o.order=60;const pt=(x,y)=>({x:xH+x*sH,y:yH+(y+OY)*sH}),zoom=1.75;
 const lens=S.dyn((c,t)=>{const lx=m.get('x',t),ly=m.get('y',t),rot=m.get('rot',t)*Math.PI/180;c.save();c.beginPath();c.arc(0,0,r+6,0,7);c.clip();c.fillStyle='#1a2137';c.fillRect(-200,-200,400,400);c.rotate(-rot);const k=sH*zoom;c.scale(k,k);c.translate(-(lx-xH)/sH,-(ly-yH)/sH);H.low(c,t,2.2);redDraw(c,t);H.up(c,t,2.2);c.restore();const g=c.createRadialGradient(-40,-60,10,0,0,r+6);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(.7,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(6,12,34,.35)');c.fillStyle=g;c.beginPath();c.arc(0,0,r+6,0,7);c.fill()});
 m.add(lens);m.kids.unshift(m.kids.pop());
 const j=at('b10','judge'),ro=at('b10','root'),fi=at('b10','filling'),as=at('b10','closely'),mg=at('b10','margins'),iff=at('b10','if');
 m.show(j-.1).to(j-.1,pt(-92,40),Math.max(.45,ro-j+.05),'soft').to(ro+.05,pt(-112,150),Math.max(.5,fi-ro+.35),'io').to(as-.12,pt(116,120),.6,'io').to(mg-.25,pt(112,-114),.6,'io').to(mg+.4,pt(10,-114),.8,'sine').exit(Math.max(iff,mg+.75),{x:1300,y:900},.5,'in');S.sfx(j-.1,'slide',.5);
 // retreatment: the short filling glows, comes out, and both canals fill from the tips up
 const po=at('b10','poor'),re=at('b10','retreatment'),fs=at('b10','first');
 const reds=[S.paper(GP.short(CL,112),{y:OY,color:PAL.red,to:'#b3262c',lift:2,thick:1,px:0,py:0}),S.paper(GP.short(CR,78),{y:OY,color:PAL.red,to:'#b3262c',lift:2,thick:1,px:0,py:0})],glo=S.dyn((c,t)=>{const a=clamp((t-po)/.3)*(1-clamp((t-re)/.3));if(a<=0)return;c.beginPath();c.rect(-300,2,600,420);c.clip();c.lineCap='round';for(const[p,y]of[[CL,112],[CR,78]])for(const[lw,al]of[[74,.12],[52,.18],[34,.28]]){c.strokeStyle=`rgba(255,70,50,${al*a*(.8+.2*Math.sin(t*9))})`;c.lineWidth=lw;c.beginPath();partTo(p,y).forEach(([X,Y],i)=>i?c.lineTo(X,Y+OY):c.moveTo(X,Y+OY));c.stroke()}});
 const redDraw=()=>{};
 const clip=S.group({});H.mid.add(glo,...reds);reds.forEach((q,i)=>{q.show(po).set(-1,{a:0}).to(po,{a:1},.25).to(re-.05+i*.1,{y:'-=330'},.45,'in').hide(re+.42+i*.1)});S.sfx(po,'pop',.6);
 H.swap('bot',re-.06,'empty');S.sfx(re,'slide',.7);
 for(const p of[CL,CR]){const q=S.paper(GP.full(p),{y:OY,color:PAL.orange,to:'#d8702c',lift:2,thick:1,rough:.5,dir:'up',px:0,py:0});H.mid.add(q);q.show(re+.3).set(-1,{wipe:0}).to(re+.38,{wipe:1},Math.max(.45,fs-re-.4),'io')}
 const core=S.paper([half(G.svg('M-78 -60 L80 -60 L77 -36 C50 -28 30 -40 0 -40 C-30 -40 -50 -28 -76 -36Z')[0],CUT,true)],{y:OY,color:'#b9c6d6',lift:1,thick:1,px:0,py:0});H.mid.add(core);core.from(fs-.12,{a:0},.2);
 const lid=S.paper([half(G.svg('M-78 -60 L80 -60 L77 -36 C50 -28 30 -40 0 -40 C-30 -40 -50 -28 -76 -36Z')[0],CUT,true)],{y:OY,color:'#b9c6d6',lift:1,thick:1,px:0,py:0});H.mid.add(lid);lid.show(po).hide(re-.06);
 H.tk.to(fs+.02,{gap:0},.34,'in');S.sfx(fs+.34,'thud',.9);H.tk.set(fs+.3,{seam:0,seamOut:0}).to(fs+.34,{seam:1},.5,'io').to(fs+1,{seamOut:1},.6);
 H.tk.set(fs+.5,{sheen:.001}).to(fs+.51,{sheen:1},1.5,'sine');H.g.to(fs+.34,{y:'+=8'},.08,'out').to(fs+.42,{y:'-=8'},.35,'spring');H.g.sway({rot:.2,y:2,period:6});
 S.cam.to(po-.2,{s:1.02,y:-6},1.6,'sine').to(fs+.4,{s:1,y:0},1.2)}
};
