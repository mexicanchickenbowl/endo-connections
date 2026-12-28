// Retreat or implant? One gold yardstick keeps measuring; what it measures changes the answer.
// Tooth always left (yellow blocks), implant always right (steel blocks). Higher is always better.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,font,rng})=>{
 const at=(b,w,n)=>S.at(b,w,n)-.08,B=S.B;
 const FL=1296,XL=270,XR=810,U=3.2,BOT=430;          // floor (zero line), contestant centres, px per percent, slice bottom in slice coordinates
 const Y=(h=0)=>FL-BOT-h;                             // slice y when it stands h px above the floor
 S.world('house');S.dust({n:12});

 // ------------------------------------------------------------------ anatomy, drawn for this film
 const ROOT='C84 10 84 96 68 186 C57 250 40 304 18 332 C8 344 -8 344 -18 330 C-44 286 -66 210 -76 130 C-84 62 -84 4 -78 -58Z',
  DROOT='C76 10 76 94 61 182 C51 242 36 294 14 320 C6 328 -6 328 -14 318 C-38 276 -59 206 -69 128 C-76 62 -76 4 -70 -56Z';
 const PM='M-78 -58 C-104 -100 -126 -150 -122 -208 C-118 -258 -96 -302 -58 -312 C-34 -318 -16 -292 2 -270 C18 -284 34 -292 56 -288 C94 -280 116 -246 114 -204 C112 -150 94 -104 76 -58 '+ROOT,
  PMD='M-70 -56 C-88 -96 -98 -138 -94 -188 C-90 -222 -78 -252 -56 -262 C-36 -266 -18 -244 2 -230 C18 -240 32 -246 50 -240 C76 -230 88 -208 86 -178 C84 -138 78 -98 68 -56 '+DROOT,
  FILL='M-26 -252 C-16 -250 -8 -246 2 -238 C12 -246 20 -248 28 -250 C30 -200 34 -160 34 -118 C32 -90 28 -66 24 -46 L-28 -46 C-34 -70 -38 -92 -38 -118 C-36 -160 -30 -200 -26 -252Z',
  CANAL='M-28 -48 L24 -48 C22 30 18 126 12 206 C9 256 6 298 2 324 C-1 330 -5 326 -6 316 C-10 262 -14 196 -20 118 C-25 50 -30 8 -28 -48Z',
  CANALS='M-28 -48 L24 -48 C22 30 18 126 12 200 C10 226 8 244 4 252 C-2 258 -8 252 -10 240 C-13 200 -17 160 -20 118 C-25 50 -30 8 -28 -48Z',
  CROWN='M-58 -42 C-96 -92 -126 -150 -122 -208 C-118 -258 -96 -302 -58 -312 C-34 -318 -16 -292 2 -270 C18 -284 34 -292 56 -288 C94 -280 116 -246 114 -204 C112 -150 92 -96 58 -42 C30 -30 -30 -30 -58 -42Z',
  STUMP='M-78 -58 C-88 -78 -98 -102 -106 -130 L-92 -148 L-76 -140 L-58 -152 L-46 -126 L-34 -42 L30 -42 L42 -118 L54 -136 L66 -150 L82 -172 L104 -156 C98 -116 88 -84 76 -58 '+ROOT,
  STUMPD='M-70 -56 C-78 -76 -84 -98 -88 -122 L-74 -128 L-60 -140 L-49 -118 L-37 -40 L33 -40 L45 -112 L57 -128 L68 -140 L80 -152 C82 -110 76 -80 68 -56 '+DROOT;
 const cem=mix('dentin','marrow',.42);
 // cementum below the enamel line, printed on the outer sheet
 const rootPaint=c=>{c.fillStyle=cem;c.beginPath();c.moveTo(-200,-26);c.quadraticCurveTo(0,-82,200,-26);c.lineTo(200,420);c.lineTo(-200,420);c.fill()};
 const cutY=(sh,y,above)=>sh.map(p=>{const o=[],n=p.length,ins=q=>above?q[1]<=y:q[1]>=y;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];if(ins(a))o.push(a);if(ins(a)!==ins(b)){const t=(y-a[1])/(b[1]-a[1]);o.push([lerp(a[0],b[0],t),y])}}return o});
 const flat={lift:2,thick:0,rim:-1,shadow:0};
 // a root filled premolar as stacked sheets. kind: full | stump ; gp: old (short) | new ; cut: y of a resected root end
 function premolar({stump=false,gp='old',cut=null,neighbour=false}={}){const g=S.group({}),p={},V=d=>cut?cutY(G.svg(d),cut,true):G.svg(d);
  if(stump)g.add(S.paper('M-66 -96 L-40 -84 L-14 -90 L16 -80 L62 -98 L46 -30 L-46 -30Z',{color:'#8f6a3a',to:'#6d4c28',lift:0,thick:0,rim:0,shadow:0}));
  p.outer=S.paper(V(stump?STUMP:PM),{color:'enamel',to:mix('enamel','dentin',.28),lift:16,thick:4,paint:rootPaint});
  p.dentin=S.paper(V(stump?STUMPD:PMD),{color:'dentin',to:mix('dentin','marrow',.3),...flat});g.add(p.outer,p.dentin);
  if(neighbour){p.pulp=S.paper('M-30 -168 C-14 -152 14 -152 28 -164 C34 -120 30 -80 24 -46 C22 30 18 126 12 206 C9 256 6 298 2 318 C-2 320 -5 318 -6 310 C-10 262 -14 196 -20 118 C-25 50 -30 8 -30 -46 C-36 -80 -38 -120 -30 -168Z',{color:'pulp',to:mix('pulp','pdl',.25),...flat});g.add(p.pulp)}
  else{p.canal=S.paper(V(CANAL),{color:'#5c3a26',...flat});p.gp=S.paper(V(gp==='old'?CANALS:CANAL),{color:'orange',to:mix('orange','rust',.4),...flat,dir:'up'});g.add(p.canal,p.gp);
   if(!stump){p.fill=S.paper(FILL,{color:'#dbe6f4',to:'#b7c9e2',...flat});g.add(p.fill)}}
  g.parts=p;return g}
 // titanium implant, screw-retained crown. platform at y 6, tip at y 318
 function fixture(){const g=S.group({}),R=[],L=[],n=12,pit=22.5;R.push([54,4],[57,10],[57,34]);L.push([-54,4],[-57,10],[-57,34]);
  for(let i=0;i<n;i++){const u=i/(n-1),co=lerp(48,27,u*u*.7+u*.3),cr=lerp(61,37,u*u*.7+u*.3),y=40+i*pit;R.push([co,y],[cr,y+9],[cr,y+13],[co,y+21]);L.push([-co,y+(i?-11:0)],[-cr,y-2+(i?0:4)],[-cr,y+2+(i?0:4)],[-co,y+10])}
  R.push([22,312],[8,319]);L.push([-24,306],[-8,319]);
  const shape=[[...R,...L.reverse()]];
  const metal=(x0,x1)=>c=>{const q=c.createLinearGradient(x0,0,x1,0);q.addColorStop(0,'rgba(30,48,84,.62)');q.addColorStop(.22,'rgba(255,255,255,.10)');q.addColorStop(.36,'rgba(255,255,255,.62)');q.addColorStop(.52,'rgba(255,255,255,.05)');q.addColorStop(1,'rgba(22,38,74,.72)');return q};
  const post=S.paper('M-30 -64 L30 -64 L46 6 L-46 6Z',{color:'#93a4ba',lift:4,thick:2,paint:c=>{c.fillStyle=metal(-46,46)(c);c.fillRect(-80,-120,160,160)}}),
   screw=S.paper(shape,{color:'#a9b8cb',lift:10,thick:4,rough:.4,paint:c=>{c.lineCap='round';for(let i=0;i<n;i++){const u=i/(n-1),cr=lerp(61,37,u*u*.7+u*.3),y=40+i*pit;c.strokeStyle='rgba(28,44,78,.62)';c.lineWidth=6;c.beginPath();c.moveTo(-cr-4,y+9);c.lineTo(cr+4,y+21);c.stroke();c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=3;c.beginPath();c.moveTo(-cr-4,y+1);c.lineTo(cr+4,y+12);c.stroke()}c.fillStyle=metal(-60,60)(c);c.fillRect(-80,-10,160,360);c.fillStyle='rgba(20,34,66,.5)';c.fillRect(-70,33,140,4)}}),
   crown=S.paper(CROWN,{color:'enamel',to:mix('enamel','dentin',.42),lift:16,thick:5,paint:c=>{c.strokeStyle='rgba(150,112,60,.35)';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(2,-262);c.bezierCurveTo(-4,-228,6,-200,0,-168);c.stroke();c.fillStyle='rgba(255,255,255,.34)';c.beginPath();c.ellipse(-70,-206,13,54,.12,0,7);c.fill()}});
  g.add(post,screw,crown);g.parts={post,screw,crown};return g}
 // bone texture
 const spots=(()=>{const r=rng(12),o=[];for(let i=0;i<150;i++)o.push([r()*560-280,56+r()*390,5+r()*13,r()]);return o})();
 const trab=(L,x0,x1)=>c=>{for(const[X,yy,R,k]of L){if(X<x0||X>x1)continue;c.fillStyle=k>.5?'rgba(176,132,74,.85)':'rgba(196,154,94,.75)';c.beginPath();c.ellipse(X,yy,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.35)';c.beginPath();c.ellipse(X-R*.12,yy-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}};
 const SIDE_R=[[252,40],[256,110],[249,190],[257,270],[250,350],[254,418]],BASE=[[214,430],[150,424],[92,432],[30,425],[-34,433],[-96,425],[-158,431],[-218,426]],SIDE_L=[[-254,416],[-250,340],[-257,260],[-249,180],[-256,104],[-252,42]];
 const CREST=[[-190,26],[-120,18],[-70,16],[0,18],[70,16],[120,18],[190,26]];
 const CRATER=[[-206,28],[-176,24],[-160,52],[-132,98],[-96,136],[-52,152],[0,154],[50,150],[90,130],[124,92],[150,48],[168,24],[206,28]];
 const block=top=>[[...top,...SIDE_R,...BASE,...SIDE_L]];
 const bonePaint=crater=>c=>{trab(spots,-226,226)(c);c.strokeStyle=mix('bone','cream',.45);c.lineJoin='round';c.lineWidth=34;c.beginPath();c.moveTo(-254,430);SIDE_L.forEach(q=>c.lineTo(...q));c.stroke();c.beginPath();SIDE_R.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.lineTo(254,440);c.stroke();c.lineWidth=20;c.beginPath();c.moveTo(-252,42);(crater?CRATER:CREST).forEach(q=>c.lineTo(...q));c.lineTo(252,40);c.stroke()};
 const boneSheet=crater=>S.paper(block(crater?CRATER:CREST),{color:'bone',to:mix('bone','marrow',.35),lift:14,thick:5,rough:2.4,paint:bonePaint(crater)});
 const torn=()=>S.paper(G.offset(block(CREST),7),{color:'#f6ead0',lift:18,thick:3,rough:5});
 const gumShape=(dip=0)=>G.smooth([[-262,-4],[-214,-20],[-150,-34],[-104,-54+dip*.5],[-70,-66+dip],[0,-60+dip],[70,-66+dip],[104,-54+dip*.5],[150,-34],[214,-20],[262,-4],[264,34],[214,50],[150,44],[84,52-dip*.3],[0,48],[-84,52-dip*.3],[-150,44],[-214,50],[-264,34]]);
 const gumSheet=(o={})=>S.paper(gumShape(o.dip||0),{color:o.color||'gum',to:o.to||mix('gum','pulp',.22),lift:8,thick:4,paint:c=>{if(o.red){const q=c.createRadialGradient(0,0,20,0,0,210);q.addColorStop(0,'rgba(198,30,38,.95)');q.addColorStop(.55,'rgba(214,52,56,.7)');q.addColorStop(1,'rgba(214,60,60,0)');c.fillStyle=q;c.fillRect(-300,-120,600,240)}c.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<26;i++){const x=-246+i*19.6;if(Math.abs(x)<84)continue;c.beginPath();c.ellipse(x,6+((i*37)%23)-6,3.2,2.2,0,0,7);c.fill()}}});
 const socket=(d,x=0)=>S.paper([G.offset(G.svg(d),9)[0].map(([a,b])=>[a+x,Math.max(b,24)])],{color:'pdl',lift:0,thick:0,rim:0,rough:.6,shadow:0});
 const lesion=(rx=66,ry=58,y=346,seed=3)=>S.paper(G.blob(0,y,rx,ry,{seed,amp:.1}),{color:'red',to:'#8e2a2b',lift:2,thick:0,rim:0,rough:2,paint:c=>{const q=c.createRadialGradient(0,y,4,0,y,rx*1.1);q.addColorStop(0,'rgba(90,16,22,.75)');q.addColorStop(.55,'rgba(170,36,42,.25)');q.addColorStop(1,'rgba(255,120,110,.25)');c.fillStyle=q;c.fillRect(-120,y-100,240,200)}});

 // ------------------------------------------------------------------ yardstick: always gold, ticks only, never a number
 const LEN=920;
 const ticks=(x0,x1,h=16)=>c=>{c.fillStyle='rgba(64,36,8,.78)';for(let x=-LEN/2+20,i=0;x<=LEN/2-10;x+=22,i++)if(x>x0&&x<x1)c.fillRect(x-1.6,-h,3.2,i%5?12:21);c.fillStyle='rgba(255,248,220,.35)';c.fillRect(-LEN/2,h-7,LEN,3)};
 const stick=(o={})=>S.paper(G.rrect(-LEN/2,-16,LEN,32,5),{color:'gold',to:'gold2',lift:14,thick:5,rough:.5,px:0,py:0,paint:ticks(-1e4,1e4),...o});
 const half=(d,o={})=>S.paper(d<0?[[[-LEN/2,-16],[-6,-16],[4,-7],[-8,1],[3,8],[-5,16],[-LEN/2,16]]]:[[[LEN/2,-16],[-6,-16],[4,-7],[-8,1],[3,8],[-5,16],[LEN/2,16]]],{color:'gold',to:'gold2',lift:14,thick:5,rough:.4,px:d*LEN/4,py:0,paint:ticks(-1e4,1e4),...o});
 const lay=(l,r)=>({x:540,y:FL-(l+r)/2*U-19,rot:-Math.atan((r-l)*U/(XR-XL))*180/Math.PI});   // across two block tops; the slope is the real difference
 const post=x=>S.paper(G.add(G.rrect(-13,0,26,720,7)),{x,y:FL+30,color:'cream',to:'tan',lift:10,thick:4,px:0,py:0,order:8,paint:c=>{c.fillStyle='rgba(90,62,24,.5)';for(let y=26;y<720;y+=33){c.beginPath();c.arc(0,y,4.5,0,7);c.fill()}}});

 // ------------------------------------------------------------------ floor = the shared zero line
 const floorPaint=c=>{const q=c.createLinearGradient(0,FL,0,FL+130);q.addColorStop(0,'#38507f');q.addColorStop(.35,'#263a62');q.addColorStop(1,'#1a2742');c.fillStyle=q;c.fillRect(-200,FL-20,1500,400);c.fillStyle='rgba(244,236,220,.85)';c.fillRect(-200,FL-4,1500,9)};
 const FO={color:'#2c4270',lift:22,thick:3,rough:.4,lit:.1,order:25,paint:floorPaint};
 const jag=[[540,FL-2],[528,FL+30],[548,FL+62],[532,FL+100],[546,FL+150],[540,FL+300]];
 const floor1=S.paper(G.rect(-160,FL-2,1400,300),FO);

 // ------------------------------------------------------------------ contestants
 const T=S.group({x:XL,y:Y(),s:.7,px:0,py:BOT,order:24}),I=S.group({x:XR,y:Y(),s:.7,px:0,py:BOT,order:24.2});
 // tooth slice: three states in turn. A failed, B microsurgery, C retreated
 const flipB=at('b5','2025'),flipC=at('b6','cohort')-.2,FD=.24;
 const tTorn=torn(),tBone=boneSheet(),tSock=socket(PM),lesA=lesion(),glA=S.glow({x:0,y:346,r:190,color:'red',a:0}),tGum=gumSheet(),pA=premolar();
 T.add(tTorn,tBone,tSock,glA,lesA,tGum,pA);
 const lesB=lesion(40,34,332,5),crypt=S.paper(G.blob(0,330,70,52,{seed:8,amp:.1}),{color:mix('bone','cream',.25),to:'bone',lift:0,thick:0,rim:0,shadow:0,rough:3,paint:c=>{for(const[x,y,a]of[[-34,306,.3],[8,318,-.2],[36,340,.6],[-14,350,0],[-44,344,1]]){c.fillStyle='rgba(176,132,74,.7)';c.beginPath();c.ellipse(x,y,11,6,a,0,7);c.fill()}}}),ring=S.paper(G.add(G.ellipse(0,270,66),G.ellipse(0,270,56)),{color:'gold',lift:8,thick:3}),pB=premolar({cut:278,gp:'new'}),tip=S.paper(cutY(G.svg(PM),278,false),{color:cem,lift:12,thick:4,paint:c=>{c.fillStyle=mix('dentin','marrow',.12);c.fill();c.beginPath();c.moveTo(-26,270);c.lineTo(30,270);c.lineTo(4,326);c.closePath();c.fill();c.fillStyle=PAL.orange;c.fillRect(-6,270,12,46)}}),plug=S.paper('M-12 236 L13 236 L17 280 L-16 280Z',{color:'white',lift:4,thick:2,rough:.3});
 T.kids.splice(5,0);const snip=at('b5','microsurgery')-.32,pB0=premolar({gp:'new'});T.add(crypt,lesB,pB0,pB,tip,plug,ring);
 const pC=premolar({gp:'new'});T.add(pC);
 for(const n of[lesA,glA,pA])n.hide(flipB+FD);
 for(const n of[lesB,pB0])n.show(flipB+FD);pB0.hide(snip);lesB.hide(flipC+FD);for(const n of[crypt,pB,tip]){n.show(snip);n.hide(flipC+FD)}plug.hide(flipC+FD);
 pC.show(flipC+FD);
 // implant slice: whole bone, cratered bone, whole bone again (a different implant after the flip)
 const lose=at('b3','lose');
 const iTorn=torn(),iBack=S.paper(G.rrect(-214,8,428,170,30),{color:'#8e2f2c',to:'#4b1d1b',lift:0,thick:0,rim:0,shadow:0}),iBone=boneSheet(),iBoneX=boneSheet(true),iBone2=boneSheet(),iGum=gumSheet(),iGumX=gumSheet({dip:26,red:true,color:mix('gum','red',.5),to:mix('gum','red',.35)}),iGum2=gumSheet(),fx=fixture();
 I.add(iTorn,iBack,iBone,iBoneX,iBone2,iGum,iGumX,iGum2,fx);
 iBack.show(lose);iBack.hide(flipB+FD);iBone.hide(lose);iBoneX.show(lose);iBoneX.hide(flipB+FD);iBone2.show(flipB+FD);
 iGum.hide(lose+.1);iGumX.show(lose+.1);iGumX.hide(flipB+FD);iGum2.show(flipB+FD);

 // ------------------------------------------------------------------ result blocks, rising out of the floor
 const W=330;
 const res=({x,color,label,value,sub,order=20})=>S.paper(G.rrect(-W/2,0,W,340,12),{x,y:FL+24,color,to:mix(color,'night',.1),lift:16,thick:5,rough:.5,px:0,py:0,order,paint:c=>{c.fillStyle=PAL.night;c.textBaseline='alphabetic';c.textAlign='center';let z=42;while(measure(label,z,700)>W-34)z--;c.font=font(z,700);c.fillText(label,0,62);const m=String(value).match(/^(.*?)(%)$/);let q=126;while(measure(m[1],q,700,-.03*q)+measure('%',q*.56,700)>W-40)q-=2;const a=measure(m[1],q,700),b=measure('%',q*.56,700)+4;c.textAlign='left';c.font=font(q,700);c.fillText(m[1],-(a+b)/2,172);c.font=font(q*.56,700);c.fillText('%',-(a+b)/2+a+4,172);c.textAlign='center';c.font=font(36,600);c.fillText(sub,0,220)}});
 const top=v=>FL-v*U;

 // ------------------------------------------------------------------ shared moves
 const HI=700,BAR=1212,snd=(t,n,g)=>{if(t>0)S.sfx(t,n,g)};
 const cam=(t,s,x,d=.8,e='io')=>S.cam.to(t,{s,x,y:336*(1-1/s)},d,e);        // zoom that keeps the floor line still
 let pf=0;const puff=(x,t,w=150,col='tan',y=FL-6)=>{for(let k=0;k<6;k++){const d=k%2?1:-1,q=S.paper(G.blob(0,0,6+k%3*2.5,5+k%3*2,{seed:++pf%40+2,amp:.25}),{x:x+d*(w-24),y,color:col,to:'marrow',lift:5,thick:2,rough:.5,order:24.7});q.show(t).to(t,{x:x+d*(w+18+k*14),y:y-18-k*8,rot:d*90},.22,'out').to(t+.22,{x:x+d*(w+34+k*19),y:y+4,rot:d*220,a:0},.32,'in').hide(t+.55)}};
 // over the low bar: apex at t+.32, lands at t+.58
 const hop=(N,t,h=112,r=4,x=0)=>{N.to(t-.12,{sy:.94},.12,'out').to(t,{sy:1.03,rot:r},.16,'out').to(t,{y:Y(h)},.32,'out').to(t+.32,{y:Y()},.26,'in').to(t+.32,{rot:0},.24,'sine').to(t+.58,{sy:.94},.07,'out').to(t+.65,{sy:1},.35,'spring');snd(t,'whoosh',.45);snd(t+.56,'thud',.6);if(x)puff(x,t+.58,190)};

 // ================================================================== b1: the unfair match. High bar for the tooth, ankle high bar for the implant
 S.headline('b1',{sub:'It depends how you keep score'});
 const pl=[post(112),post(484)],pq=[post(596),post(968)];pl.forEach(p=>p.set(-9,{y:HI-34}));pq.forEach(p=>p.set(-9,{y:BAR-34}));
 const hb0=half(-1,{order:10,x:540,y:HI}),hb1=half(1,{order:30,x:540,y:BAR}),hb2=half(1,{order:10,x:540,y:BAR}),hb3=half(1,{order:30,x:540,y:BAR}),hb4=half(1,{order:10,x:540,y:BAR});
 // the tooth jumps, meets the bar at t and drops back
 const bump=(t,k=1)=>{T.to(t-.34,{sy:.93},.14,'out').to(t-.2,{sy:1.03,rot:-1.6*k},.18,'out').to(t-.2,{y:Y(64)},.2,'out').to(t,{y:Y()},.25,'in').to(t,{rot:3*k,sy:1},.1,'out').to(t+.12,{rot:0},.3,'sine').to(t+.25,{sy:.93},.07,'out').to(t+.32,{sy:1},.38,'spring');
  hb0.to(t-.01,{y:HI-24*k,rot:1.8*k},.1,'out').to(t+.09,{y:HI,rot:0},.45,'bounce');snd(t,'tap',.9);snd(t+.25,'thud',.5);puff(XL,t+.25,185);
  for(let i=0;i<7;i++){const q=S.paper(G.blob(0,0,6+i%3*2,4+i%2*2,{seed:i+31,amp:.3}),{x:XL-70+i*24,y:HI+20,color:'gold',to:'gold2',lift:6,thick:2,rough:.5,order:24.8});q.show(t).to(t,{x:`${i<3?'-':'+'}=${20+i*9}`,y:`-=${6+i%3*10}`,rot:80},.14,'out').to(t+.14,{x:`${i<3?'-':'+'}=${26+i*8}`,y:'+=430',rot:i%2?420:-420,a:.2},.62,'in').hide(t+.77)}};
 T.sway({rot:.5,period:5.2});I.sway({rot:.5,period:5.8,phase:.4});
 bump(.12);hop(I,-.22,128,5);hb1.hide(.1);hb2.show(.1);
 lesA.sway({rot:2.5,x:1.5,y:1.5,period:2.6});
 const fail=at('b1','failed'),cn=at('b1','root'),gA=S.group({a:0});for(const[y,q]of[[20,110],[130,120],[230,100]])gA.add(S.glow({x:0,y,r:q,color:'gold',a:.8}));T.add(gA);gA.to(cn,{a:.95},.22,'out').to(cn+.45,{a:0},.4,'sine').hide(fail+.6);snd(cn,'tick',.4);
 bump(fail+.12,1.25);
 lesA.set(-1,{s:.8}).to(fail+.12,{s:1.24},.4,'spring').to(fail+.9,{s:1},.6,'sine');glA.set(-1,{a:.25}).to(fail+.1,{a:.95},.16,'out').to(fail+.6,{a:.3},.9,'sine');
 cam(.02,1.03,-14,1.2,'sine');
 const wd=at('b1','would'),im=at('b1','implant'),lg1=at('b1','longer');cam(wd,1.06,18,.9);
 hop(I,im-.12,124,-5,XR);hb2.hide(im+.2);hb3.show(im+.2);
 bump(lg1+.1,.7);
 S.coverAt=.13;S.coverCam={s:1.06,x:0,y:96};

 // ================================================================== b2: a hundred of each. Survival only asks which are still standing
 S.headline('b2',{sub:'124 failing premolars, one center'});
 const pr=at('b2','probably');cam(pr,1,0,.7);
 hop(I,pr-.02,118,4,XR);hb3.hide(pr+.3);hb4.show(pr+.3);T.to(pr+.1,{rot:-3},.3,'out').to(pr+.7,{rot:0},.3,'soft');
 const ch=at('b2','in');[...pl,...pq].forEach((p,i)=>p.to(ch-.42+i*.04,{y:FL+30},.36,'in').hide(ch+.2));
 hb0.to(ch-.36,{y:FL-17,rot:0},.5,'bounce').hide(ch+.6);hb4.to(ch-.32,{y:FL-17},.36,'bounce').hide(ch+.6);snd(ch-.1,'tap',.6);
 const CX=[282,798],GX=44.5,GY=45,R0=857,cell=(k,i)=>[CX[k]+(i%10-4.5)*GX,R0+Math.floor(i/10)*GY],KT=44,KI=55;
 const MT='M-15 -8 C-18 -19 -11 -23 -4 -19 C-1 -17 1 -17 4 -19 C11 -23 18 -19 15 -8 C14 -2 11 1 10 6 C9 14 5 22 0 22 C-5 22 -9 14 -10 6 C-11 1 -14 -2 -15 -8Z',
  MI='M-14 -11 C-16 -20 -10 -23 -4 -20 C-1 -18 1 -18 4 -20 C10 -23 16 -20 14 -11 C13 -6 9 -3 8 -1 L8 2 L9 5 L6 18 L0 23 L-6 18 L-9 5 L-8 2 L-8 -1 C-9 -3 -13 -6 -14 -11Z';
 // one baked sheet, printed many times
 const stamp=(sh,o)=>{const m=S.paper(sh,o).show(9e8);return(x,y,order)=>{const q=S.paper(sh,{x,y,order,lift:o.lift,px:0,py:0});q.bake=()=>m.bake();return q}};
 const io={res:2.4,rough:.25,thick:3,rim:.6,lift:6};
 const sT=stamp(MT,{...io,color:'enamel',paint:c=>{c.lineCap='round';c.strokeStyle=PAL.orange;c.lineWidth=5.5;c.beginPath();c.moveTo(0,-5);c.lineTo(0,14);c.stroke();c.strokeStyle='#c2d2ea';c.lineWidth=7;c.beginPath();c.moveTo(0,-13);c.lineTo(0,-9);c.stroke()}}),
  sI=stamp(MI,{...io,color:'enamel',paint:c=>{c.fillStyle='#7d8fa8';c.fillRect(-20,-1.5,40,40);c.strokeStyle='rgba(20,34,66,.7)';c.lineWidth=2;for(let y=4;y<20;y+=4.5){c.beginPath();c.moveTo(-11,y);c.lineTo(11,y+2.4);c.stroke()}c.fillStyle='rgba(255,255,255,.45)';c.fillRect(-3,0,3.4,20)}}),
  hT=stamp(MT,{res:2,rough:.2,thick:0,rim:0,shadow:0,lift:0,color:'#5a3c0c'}),hI=stamp(MI,{res:2,rough:.2,thick:0,rim:0,shadow:0,lift:0,color:'#2a3750'});
 const t98=at('b2','98%'),t85=at('b2','85%'),l8=at('b2','lasted'),b3=B.b3.t0-.05,field=[];
 const cards=[['yellow','Retreated',85],['#a7b7cc','Implants',98]].map(([col,lab],k)=>{const u=ch+k*.08;
  const card=S.paper(G.rrect(-240,0,480,760,20),{x:CX[k],y:622,color:col,to:mix(col,'night',.12),lift:18,thick:6,rough:.6,px:0,py:0,order:20,paint:c=>{c.fillStyle=PAL.night;c.font=font(46,700);c.textAlign='left';c.fillText(lab,-212,60)}}).from(u,{y:FL+40},.62,'soft');
  const num=S.counter({x:CX[k],y:766,size:138,suffix:'%',from:100,color:'night',lift:3,thick:2,order:23}).from(k?t98-.3:t85-.34,{s:.3,a:0},.28,'back');
  const pill=S.tag('8 years',{x:CX[k]+134,y:664,size:34,color:'navy',order:23,rough:.4});return{card,num,pill}});
 snd(ch,'slide',.7);
 // the implants go first: the teeth wait in the dark until it is their turn
 S.dyn(c=>{c.fillStyle='rgba(16,20,40,.5)';c.beginPath();c.roundRect(CX[0]-243,619,486,760,21);c.fill()},{order:23.9,a:0}).to(t98-.45,{a:1},.35).to(at('b2','against')-.05,{a:0},.35).hide(b3);
 const dead=[new Set([3,10,17,22,28,36,41,49,53,58,66,70,77,82,95]),new Set([27,73])];
 [sT,sI].forEach((mk,k)=>{const K0=k?KI:KT,[ox,oy]=cell(k,K0);let n=0;for(let i=0;i<100;i++){const[x,y]=cell(k,i),q=mk(x,y,dead[k].has(i)?23.5:22),u=ch+.4+k*.06+Math.hypot(x-ox,y-oy)*.0011;q.from(u,{s:0,rot:i%2?40:-40},.34,'back');
   if(dead[k].has(i)){const h=(k?hI:hT)(x,y,21),d=k?t98-.1+n*.2:t85-.3+n*.048,w=x<CX[k]?-1:1;n++;h.show(d);
    if(!k)q.to(t85-.75,{rot:9},.1,'sine').to(t85-.65,{rot:-9},.12,'sine').to(t85-.53,{rot:7},.12,'sine');
    q.to(d,{y:'-=26',rot:w*24,s:1.25},.13,'out').to(d+.13,{x:`${w<0?'-':'+'}=${26+n*3%30}`,y:FL+70,rot:w*260},.3+(FL-y)*.0006,'in').hide(d+.9);if(k||n%4===1)snd(d+.05,'drop',.5);field.push(h)}
   else{const r=Math.floor(i/10),v=k?l8:at('b2','premolars')-.1,d=v+(i%10)*.045+r*.018;q.to(d,{y:'-=13',s:1.18},.13,'out').to(d+.13,{y:'+=13',s:1},.24,'back')}
   q.id=i;q.kk=k;field.push(q)}});
 snd(l8,'tick',.5);
 cards[1].num.to(t98-.08,{v:98},.3,'lin').to(t98+.1,{s:1.14},.12,'out').to(t98+.22,{s:1},.4,'spring');cards[0].num.to(t85-.26,{v:85},.62,'lin').to(t85+.34,{s:1.14},.12,'out').to(t85+.46,{s:1},.4,'spring');
 cards[1].pill.from(at('b2','eight'),{s:.2,a:0},.35,'back');cards[0].pill.from(t85+.3,{s:.2,a:0},.35,'back');snd(at('b2','eight'),'pop',.5);
 // each contestant becomes one of its hundred
 const small=(N,k,i)=>{const[x,y]=cell(k,i);return{x,y:y+22-BOT,s:.064}};
 T.to(ch,{...small(T,0,KT),rot:0,sy:1},.62,'io').to(ch+.58,{a:0},.08);I.to(ch+.06,{...small(I,1,KI),rot:0,sy:1},.62,'io').to(ch+.64,{a:0},.08);

 // ================================================================== b3: survival is a low bar
 const y1=stick({order:10,x:540,y:FL-17}).show(ch+.6);
 for(const q of field)if(!(q.kk===1&&q.id===KI))q.to(b3,{y:'+=780'},.55,'in').hide(b3+.56);else q.hide(b3);
 for(const{card,num,pill}of cards)for(const n of[card,num,pill])n.to(b3,{y:'+=780'},.55,'in').hide(b3+.56);snd(b3,'slide',.6);
 // the survivor steps out and grows back into the hero
 const[ix,iy]=cell(1,KI);I.set(b3-.01,{a:1,x:ix,y:iy+22-BOT,s:.064}).to(b3,{x:540,s:.81},.85,'soft').to(b3,{y:Y(70)},.45,'out').to(b3+.45,{y:Y()},.42,'bounce');
 const lb=at('b3','low'),kw=at('b3','bar'),st=at('b3','still'),pL=post(112),pR=post(968);
 for(const p of[pL,pR])p.show(b3+.3).to(b3+.45,{y:BAR-34},.45,'back');
 y1.to(b3+.4,{y:BAR-90},.45,'io').to(lb+.02,{y:BAR},.18,'in').to(lb+.2,{y:BAR-8},.09,'out').to(lb+.29,{y:BAR},.12,'in');snd(lb+.18,'tap',.9);
 const y1f=stick({order:30,x:540,y:BAR}),y1b=stick({order:10,x:540,y:BAR});
 hop(I,kw,116,4,540);y1.hide(kw+.32);y1f.show(kw+.32).hide(st+.32);y1b.show(st+.32);
 const ck=S.group({x:852,y:1000,order:32});ck.add(S.paper(G.ellipse(0,0,80),{color:'gold',to:'gold2',lift:16,thick:5}),S.paper(G.tf(G.svg(D.check),{s:.39,x:0,y:2}),{color:'night',lift:1,thick:0,rim:0,shadow:0}));
 ck.from(kw+.56,{s:0,rot:-60},.42,'back');snd(kw+.56,'pop',.7);
 // bone tears away on both sides of the neck
 cam(kw+.75,1.15,0,Math.max(.5,lose-kw-.8));
 [[-1,[[-206,28],[-176,24],[-160,52],[-132,98],[-96,136],[-56,152],[-56,18],[-120,18]]],[1,[[56,18],[120,18],[206,28],[168,24],[150,48],[124,92],[90,130],[56,150]]]].forEach(([d,pts],i)=>{
  const sc=S.paper([pts],{color:'bone',to:mix('bone','marrow',.3),lift:14,thick:5,rough:2.4,paint:trab(spots,-230,230)});I.add(sc);sc.show(lose).to(lose,{x:d*46,y:-26,rot:d*16},.28,'out').to(lose+.28,{x:d*150,y:520,rot:d*96},.75,'in').hide(lose+1.03);snd(lose+i*.12,'tear',.8);
  for(let k=0;k<5;k++){const c=S.paper(G.blob(0,0,9+k*2.4,7+k*1.8,{seed:k+7*i+2,amp:.25}),{x:d*(90+k*16),y:60+k*14,color:'bone',to:'marrow',lift:8,thick:3});I.add(c);const u=lose+.06+k*.05;c.show(u).to(u,{x:`${d>0?'+':'-'}=${40+k*22}`,y:`-=${50+k*9}`,rot:d*120},.3,'out').to(u+.3,{x:`${d>0?'+':'-'}=${30+k*16}`,y:'+=560',rot:d*300},.7,'in').hide(u+1)}});
 I.to(lose,{rot:3},.09,'out').to(lose+.09,{rot:-2},.1,'sine').to(lose+.19,{rot:0},.35,'spring');
 ck.to(lose+.05,{rot:-16},.12,'out').to(lose+.17,{rot:11},.14,'sine').to(lose+.31,{rot:0},.35,'spring');
 // and it still clears the bar: same tick, same score
 cam(st-.2,1,0,.7);hop(I,st,116,-4,540);
 ck.to(st+.56,{s:1.3,rot:-12},.12,'out').to(st+.68,{s:1,rot:0},.45,'spring');snd(st+.58,'pop',.7);
 const sv=at('b3','surviving');ck.to(sv+.25,{s:1.12},.14,'out').to(sv+.39,{s:1},.35,'spring');

 // ================================================================== b4: success is a higher bar
 const b4=B.b4.t0-.1;ck.exit(b4-.05,{s:0},.25);
 I.to(b4,{x:XR,s:.62},.8,'soft');T.set(b4-.02,{a:1,s:.62,x:-260,y:Y(),rot:0,sy:1}).to(b4+.05,{x:XL},.85,'soft');snd(b4+.1,'slide',.6);
 const lh=at('b4','higher');cam(b4+.15,1.38,-176,1.2);cam(lh-.22,1,0,.62);
 const pLi=post(484),pRi=post(596);for(const[p,k]of[[pLi,0],[pRi,.08]]){p.show(b4+.5);p.to(b4+.55+k,{y:BAR-34},.4,'back')}
 // symptoms: a red bolt by the crown
 const bolt=S.paper(G.tf(G.svg(D.bolt),{s:.46}),{x:XL+140,y:856,color:'red',to:'#b8343c',lift:14,thick:5,order:24.5,px:0,py:0});
 const jd=at('b4','judged');bolt.from(jd,{s:0,rot:-50},.45,'back').sway({rot:6,s:0,period:.9});S.sfx(jd,'pop',.6);
 lesA.to(jd+.35,{s:1.16},.3,'spring').to(jd+.8,{s:1},.4,'sine');glA.to(jd+.35,{a:.7},.25).to(jd+.9,{a:.3},.6);
 // left half ratchets up its posts
 y1b.hide(lh-.02);const hL=half(-1,{order:10,x:540,y:BAR}).show(lh-.02),hR=half(1,{order:10,x:540,y:BAR}).show(lh-.02);S.sfx(lh-.02,'snip',.8);
 hL.to(lh,{rot:5,y:'-=14'},.12,'out');for(let k=1;k<=5;k++){const u=lh+.12+(k-1)*.13;hL.to(u,{y:lerp(BAR,HI,k/5),rot:k===5?0:(k%2?-1.6:1.6)},.12,'back');for(const p of[pL,pLi])p.to(u,{y:lerp(BAR,HI,k/5)-34},.12,'back');S.sfx(u,'tick',.45)}
 // meanwhile the implant steps easily over its own bar again
 hop(I,lh+.55,108,3,XR);
 hR.to(lh+.5,{y:BAR},.01);
 // two conditions met, two steps up
 const step=S.paper(G.rrect(-W/2,0,W,340,10),{x:XL,y:FL+24,color:'yellow',to:mix('yellow','night',.12),lift:14,thick:4,rough:.5,px:0,py:0,order:17,paint:c=>{for(const y of[0,92]){c.fillStyle='rgba(20,27,44,.88)';c.save();c.translate(0,y+48);c.scale(.27,.27);c.beginPath();const q=G.svg(D.check)[0];q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.fill();c.restore()}c.fillStyle='rgba(20,27,44,.35)';c.fillRect(-W/2,90,W,4)}});
 const ns=at('b4','no'),hl=at('b4','healed');step.show(ns-.1);
 bolt.to(ns+.05,{rot:120,x:'+=40'},.25,'out').to(ns+.3,{y:FL+90,rot:260},.45,'in').hide(ns+.76);S.sfx(ns+.05,'snip',.6);
 step.to(ns+.2,{y:FL-92},.5,'back');T.to(ns+.2,{y:Y(92)},.5,'back');S.sfx(ns+.2,'slide',.6);
 lesA.to(hl-.05,{s:0,a:.4},.6,'io');glA.to(hl-.05,{a:0},.4);
 step.to(hl+.3,{y:FL-184},.5,'back');T.to(hl+.3,{y:Y(184)},.5,'back');S.sfx(hl+.3,'slide',.6);
 const win=S.glow({x:XL,y:700,r:330,color:'gold',a:0,order:9});win.to(hl+.55,{a:.75},.25,'out').to(hl+1,{a:.3},.6,'sine').hide(flipB+.3);

 // ================================================================== b5: same bar for both, then the numbers
 S.headline('b5',{sub:'4 microsurgery and 6 implant studies'});
 const jb=at('b5','judge');hR.to(jb,{rot:-4},.1,'out');for(let k=1;k<=5;k++){const u=jb+.1+(k-1)*.13;hR.to(u,{y:lerp(BAR,HI,k/5),rot:k===5?0:(k%2?1.4:-1.4)},.12,'back');for(const p of[pR,pRi])p.to(u,{y:lerp(BAR,HI,k/5)-34},.12,'back');S.sfx(u,'tick',.45)}
 I.to(jb+.95,{y:Y(66)},.22,'out').to(jb+1.17,{y:Y()},.26,'in');   // the damaged implant hops, and does not reach it
 const bo=at('b5','microsurgery')-.42;for(const h of[hL,hR])h.exit(bo,{y:'-=330'},.4);for(const p of[pL,pR,pLi,pRi])p.to(bo,{y:FL+30},.4,'in').hide(bo+.42);
 const flip=(n,t)=>n.to(t,{flip:90},FD,'in').set(t+FD,{flip:-90}).to(t+FD,{flip:0},.3,'out');
 step.to(flipB,{y:FL+24},.4,'in').hide(flipB+.42);T.to(flipB,{y:Y()},.45,'io');flip(T,flipB);flip(I,flipB+.06);S.sfx(flipB,'flip',.7);
 const ms=at('b5','microsurgery'),ip=at('b5','implants'),al=at('b5','almost');
 const b80=res({x:XL,color:'yellow',label:'Microsurgery',value:'80%',sub:'5+ year success'}),b78=res({x:XR,color:'steel',label:'Implant',value:'78%',sub:'5+ year success'});
 b80.show(ms-.1).to(ms+.02,{y:top(80)},.65,'soft');T.to(ms+.02,{y:Y(80*U),s:.5},.65,'soft');S.sfx(ms,'slide',.7);
 b78.show(ip-.1).to(ip,{y:top(78)},.6,'soft');I.to(ip,{y:Y(78*U),s:.5},.6,'soft');S.sfx(ip,'slide',.7);
 tip.to(ms-.3,{x:26,rot:-20},.2,'out').to(ms-.1,{x:120,y:170,rot:-140,a:0},.5,'in');lesB.to(ms-.3,{s:0},.35);plug.from(ms+.1,{y:'+=70',s:.3},.35,'back');ring.from(ms+.2,{s:2.4,a:0},.45,'out').exit(ms+1.35,{a:0},.4);S.sfx(ms-.3,'snip',.9);
 // the pooled studies: 4 of microsurgery (yellow), 6 of implants (steel), pile up and become the blocks
 const ma=at('b5','meta-analysis');[...'YSSYSYSSYS'].forEach((k,i)=>{const L=k==='Y',q=S.paper(G.rect(-72,-92,144,184),{x:540+((i*37)%23)-11,y:FL-104-i*13,rot:((i*53)%21)-10,color:'cream',lift:10,thick:3,rough:.8,px:0,py:0,order:24.75+i*.01,paint:c=>{c.fillStyle=L?PAL.yellow:'#93a4ba';c.fillRect(-72,-92,144,40);c.fillStyle='rgba(42,84,160,.32)';[108,116,96,112,70].forEach((w,j)=>c.fillRect(-58,-36+j*24,w,9))}}),u=ma-.35+i*.075,o=L?ms-.02:ip-.08;q.from(u,{y:'-=620',rot:i%2?50:-50},.4,'out').to(o,{x:L?XL:XR,y:FL+130,rot:0},.4,'io').hide(o+.42);if(i%3===0)S.sfx(u+.3,'tap',.35)});
 // the yardstick turns spirit level: the bubble drifts to whichever side stands higher
 const beam=(o)=>{const g=S.group({order:30,...o}),v=S.group({x:0,y:-51}),b=S.paper(G.rrect(-31,-19,62,38,19),{color:'#fbffe2',to:'#e2f3b0',lift:3,thick:2,rough:.3,px:0,py:0}),lens=S.dyn(c=>{c.fillStyle='rgba(20,33,63,.82)';c.fillRect(-44,-25,6,50);c.fillRect(38,-25,6,50);c.fillStyle='rgba(255,255,255,.38)';c.beginPath();c.roundRect(-88,-19,176,9,4.5);c.fill()});
  v.add(S.paper(G.rrect(-124,-39,248,80,18),{color:'gold2',to:'bronze',lift:12,thick:5,rough:.5}),S.paper(G.rrect(-101,-25,202,50,25),{color:'#a8d255',to:'#7bab38',lift:0,thick:0,rim:-1,shadow:0,rough:.3}),b,lens);g.add(stick({}),v);g.v=v;g.b=b;return g};
 const drift=(l,r)=>Math.atan((r-l)*U/(XR-XL))*180/Math.PI*11;
 const y2=beam(lay(80,78));y2.b.set(-1,{x:34}).to(al+.3,{x:-46},.3,'out').to(al+.6,{x:16},.4,'sine').to(al+1,{x:drift(80,78)},.5,'sine');
 y2.from(al-.2,{y:'-=560',rot:9},.5,'in').to(al+.3,{rot:lay(80,78).rot+2.2},.12,'out').to(al+.42,{rot:lay(80,78).rot-1.2},.16,'sine').to(al+.58,{rot:lay(80,78).rot},.3,'spring');S.sfx(al+.28,'tap',.9);

 // ================================================================== b6: indirect, then the same cohort
 S.headline('b6',{sub:'Separate studies, then one cohort'});
 const sp=at('b6','indirect'),SH=62,dj=flipC-.1;
 const floorL=S.paper([[[-240,FL-2],...jag,[-240,FL+300]]],FO).show(sp).hide(dj+.42),floorR=S.paper([[...jag,[1320,FL+300],[1320,FL-2]]],FO).show(sp).hide(dj+.42);
 y2.hide(sp);const l2=lay(80,78),h2L=half(-1,{order:30,...l2}).show(sp),h2R=half(1,{order:30,...l2}).show(sp);S.sfx(sp,'tear',.9);
 // the ground opens and the level drops into the gap
 S.paper(G.rect(420,FL-3,240,240),{color:'#0d1426',lift:0,thick:0,rim:0,shadow:0,order:22}).show(sp).hide(dj+.42);
 const lv=beam({x:l2.x,y:l2.y});lv.o.order=24.9;lv.kids[0].hide(-1);lv.show(sp).to(sp,{y:'-=70',rot:-34},.24,'out').to(sp+.24,{y:FL+230,rot:-96},.5,'in').hide(sp+.75);S.sfx(sp+.6,'drop',.6);
 for(let k=0;k<7;k++){const q=S.paper(G.blob(0,0,9+k%3*4,7+k%3*3,{seed:k+12,amp:.3}),{x:500+k*13,y:FL+6,color:'#3a5386',to:'#1a2742',lift:5,thick:3,order:24.6});q.show(sp).to(sp+k*.03,{y:`-=${18+k%3*16}`,rot:70},.16,'out').to(sp+.16+k*.03,{y:FL+190,rot:240},.5,'in').hide(sp+.75)}
 for(const[d,L]of[[-1,[floorL,T,b80,h2L]],[1,[floorR,I,b78,h2R]]])for(const n of L)n.to(sp,{x:`${d<0?'-':'+'}=${SH}`},.5,'back').to(dj,{x:`${d<0?'+':'-'}=${SH}`},.42,'io');
 h2L.to(sp+.02,{rot:l2.rot-4},.4,'back').to(dj,{rot:l2.rot},.42,'io');h2R.to(sp+.02,{rot:l2.rot+4},.4,'back').to(dj,{rot:l2.rot},.42,'io');S.sfx(dj+.38,'tap',.7);
 h2L.hide(dj+.42);h2R.hide(dj+.42);floor1.k.a=[{t:-1e9,d:0,a:1,b:1,e:E.lin}];floor1.set(sp,{a:0}).set(dj+.42,{a:1});
 const y3=beam(l2).show(dj+.42);y3.v.from(dj+.46,{y:'-=330',rot:16},.45,'bounce');y3.b.set(-1,{x:drift(80,78)});
 // same islands, one study: the cards turn over
 const c80=res({x:XL,color:'yellow',label:'Retreated',value:'80.5%',sub:'8-year success'}),c94=res({x:XR,color:'steel',label:'Implant',value:'93.9%',sub:'8-year success'});
 const ft=Math.max(dj+.44,at('b6','implants'));flip(T,flipC);flip(b80,ft);b80.hide(ft+FD);c80.set(-1,{y:top(80)}).show(ft+FD).set(ft+FD-.01,{flip:-90}).to(ft+FD,{flip:0},.3,'out');flip(b78,ft+.08);b78.hide(ft+.08+FD);c94.set(-1,{y:top(78)}).show(ft+.08+FD).set(ft+.07+FD,{flip:-90}).to(ft+.08+FD,{flip:0},.3,'out');S.sfx(ft,'flip',.7);
 const led=ft+FD+.12,l3=lay(80.5,93.9);
 c80.to(led,{y:top(80.5)},.7,'back');T.to(led,{y:Y(80.5*U)},.7,'back');c94.to(led,{y:top(93.9)},.7,'back');I.to(led,{y:Y(93.9*U)},.7,'back');y3.to(led,{y:l3.y,rot:l3.rot},.7,'back');y3.b.to(led+.05,{x:66},.5,'out').to(led+.55,{x:drift(80.5,93.9)},.6,'spring');S.sfx(led,'slide',.8);
 const sh=at('b6','short'),nt=S.tag('Not\nsignificant',{x:540,y:786,size:42,color:'enamel',sub:'p = 0.057',order:34,rot:-3});nt.from(sh,{y:'-=260',rot:10,a:0},.5,'bounce');S.sfx(sh+.2,'thud',.6);

 // ================================================================== b7: ten lost teeth in a rack
 S.headline('b7',{sub:'10 retreated premolars lost in 8 years'});
 const b7=B.b7.t0-.12;nt.exit(b7-.15,{a:0,y:'-=60'},.25);
 for(const n of[c80,c94])n.to(b7,{y:FL+24},.45,'in').hide(b7+.46);T.to(b7,{y:Y()},.45,'in').to(b7+.1,{x:-260},.5,'in').hide(b7+.62);I.to(b7,{y:Y()},.45,'in').to(b7+.1,{x:1340},.5,'in').hide(b7+.62);S.sfx(b7,'whoosh',.5);
 const R1=800,R2=1083,ms7=.38;const y3b=stick({order:14,x:540,y:R1}).show(b7+.5),y4=stick({order:14,x:540,y:R1}).show(b7+.5);
 y3.to(b7,{y:R1,rot:0},.5,'io').hide(b7+.5);y4.to(b7+.5,{y:R2},.45,'back');S.sfx(b7+.5,'snip',.6);
 const q1=post(66),q2=post(1014);for(const p of[q1,q2])p.show(b7+.1).to(b7+.15,{y:640},.55,'back');
 const CO=[158,303,448,593,944],JAG=[[2,-270],[14,-224],[-8,-176],[12,-126],[-12,-70],[10,-8],[-10,58],[9,124],[-8,190],[6,250],[-2,300],[2,338]];
 const out=G.svg(PM)[0],near=(x,y)=>out.reduce((m,p,i)=>{const d=Math.hypot(p[0]-x,p[1]-y);return d<m[0]?[d,i]:m},[1e9,0])[1],iT=near(2,-270),iA=near(2,340);
 const seg=(a,b)=>{const o=[];for(let i=a;;i=(i+1)%out.length){o.push(out[i]);if(i===b)break}return o};
 const rightH=[[...seg(iT,iA),...[...JAG].reverse()]],leftH=[[...seg(iA,iT),...JAG]];
 const fp=d=>{const q=G.svg(d)[0];return(c,f)=>{c.fillStyle=f;c.beginPath();q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill()}},fD=fp(PMD),fF=fp(FILL),fC=fp(CANAL);
 const toothPaint=c=>{rootPaint(c);fD(c,PAL.dentin);fC(c,PAL.orange);fF(c,'#cfdcee')};
 const lost=[];for(let k=0;k<10;k++){const col=k<8?k%4:4,row=k<8?Math.floor(k/4):k-8,g=S.group({x:CO[col],y:(row?R2:R1)-30,s:ms7,order:12});
  if(k<8){const l=S.paper(leftH,{color:'enamel',lift:9,thick:5,rough:.8,paint:toothPaint,px:0,py:300}),r=S.paper(rightH,{color:'enamel',lift:9,thick:5,rough:.8,paint:toothPaint,px:0,py:300});const wh=S.paper(PM,{color:'enamel',lift:9,thick:5,rough:.8,paint:toothPaint,px:0,py:300});g.add(l,r,wh);g.h=[l,r];g.wh=wh;l.show(9e8);r.show(9e8)}
  else{const w=S.paper(PM,{color:'enamel',lift:9,thick:5,rough:.8,paint:toothPaint,px:0,py:100});if(k===8){const le=lesion(74,64,352,6);g.add(le);g.les=le}g.add(w);g.w=w}
  const u=b7+.62+k*.075;g.from(u,{y:'-=160',s:.05,rot:k%2?24:-24},.42,'back');if(k%3===0)S.sfx(u+.1,'pop',.35);lost.push(g)}
 const fr=at('b7','fractured');lost.slice(0,8).forEach((g,k)=>{const u=fr-.05+k*.085;g.wh.hide(u);g.h.forEach(h=>h.show(u));g.h[0].to(u,{rot:-5,x:-7},.32,'back');g.h[1].to(u,{rot:5,x:7},.32,'back');g.to(u,{y:'+=5'},.05).to(u+.05,{y:'-=5'},.2,'spring');if(k%2===0)S.sfx(u,'snip',.55)});
 const e8=S.group({x:376,y:1243,order:28});
 e8.add(S.text('8 of 10',{size:112,x:0,y:0,color:'yellow',lift:10}));e8.from(fr+.5,{s:.3,a:0},.45,'back');S.sfx(fr+.5,'pop',.6);
 const rl=at('b7','lesion');lost[8].les.set(-1,{s:0}).to(rl-.1,{s:1},.6,'spring');S.sfx(rl-.1,'pop',.6);
 const one=at('b7','one');lost[9].to(one+.1,{rot:13,y:'+=16'},.5,'back');
 const g1=S.tag('1',{x:778,y:R1,size:54,sub:'lesion',order:32,rot:-2}).from(one-.05,{s:.3,a:0},.35,'back'),g2=S.tag('1',{x:771,y:R2,size:48,sub:'periodontal',color:'enamel',order:32,rot:2}).from(one+.2,{s:.3,a:0},.35,'back');S.sfx(one,'pop',.4);

 // ================================================================== b8 + b9: one large tooth in the jaw
 S.headline('b8',{sub:'European guideline: expert consensus'});
 const b8=B.b8.t0-.15,JY=918,JS=1;
 lost.forEach((g,k)=>g.to(b8+k*.018,{y:'+=900',rot:k%2?50:-50},.55,'in').hide(b8+.75));for(const n of[y3b,y4])n.exit(b8+.05,{y:'+=900',rot:6},.5);for(const n of[e8,g1,g2])n.exit(b8,{a:0,s:.6},.22);for(const p of[q1,q2])p.to(b8,{y:FL+60},.4,'in').hide(b8+.42);
 floor1.to(b8+.1,{y:'+=420'},.5,'in');S.sfx(b8,'whoosh',.6);
 const J=S.group({x:540,y:JY,s:JS,order:16}),CT=[-900,-622,-374,-126,127,517,905,1290];
 const uAt=x=>{for(let i=0;i<CT.length-1;i++)if(x<=CT[i+1]){const m=(CT[i]+CT[i+1])/2;return Math.abs(x-m)/((CT[i+1]-CT[i])/2)}return 1},crest=x=>32-34*Math.pow(uAt(x),2.2);
 const cr=[];for(let x=-760;x<=760;x+=14)cr.push([x,crest(x)]);
 const jsp=(()=>{const r=rng(5),o=[];for(let i=0;i<360;i++)o.push([r()*1520-760,58+r()*560,6+r()*13,r()]);return o})();
 const jBone=S.paper([[...cr,[760,660],[-760,660]]],{color:'bone',to:mix('bone','marrow',.35),lift:16,thick:4,res:1,paint:c=>{trab(jsp,-800,800)(c);c.strokeStyle=mix('bone','cream',.5);c.lineWidth=20;c.beginPath();cr.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()}});
 const CAN='M-70 -54 C-92 -110 -104 -170 -98 -226 C-92 -262 -50 -296 -10 -326 C0 -332 8 -330 16 -322 C54 -290 92 -262 98 -222 C102 -166 88 -108 70 -54 C80 30 78 130 60 220 C46 290 26 350 8 372 C0 380 -10 378 -18 366 C-44 320 -62 230 -72 140 C-80 60 -78 0 -70 -54Z';
 const sk=[socket(CAN,-498),socket(PM,-250),socket(STUMP,0),socket(D.lowerMolar,322),socket(D.lowerMolar,711)];
 const gt=[];for(let x=-760;x<=760;x+=12)gt.push([x,-40-128*Math.pow(uAt(x),3.4)]);for(let x=760;x>=-760;x-=12)gt.push([x,66+9*Math.sin(x/60)-14*uAt(x)]);
 const jGum=S.paper([gt],{color:'gum',to:mix('gum','pulp',.22),lift:10,thick:4,res:1});
 const lesJ=lesion(64,56,348,3),glJ=S.glow({x:0,y:348,r:180,color:'red',a:.35});
 const can=S.group({x:-498});can.add(S.paper(CAN,{color:'enamel',to:mix('enamel','dentin',.28),lift:16,thick:4,paint:rootPaint}),S.paper(G.tf(G.svg(CAN),{sx:.76,sy:.86,y:6}),{color:'dentin',to:mix('dentin','marrow',.3),...flat}),S.paper(G.tf(G.svg(CAN),{sx:.2,sy:.72,y:30}),{color:'pulp',...flat}));
 const nb=premolar({neighbour:true});nb.set(-1,{x:-250});
 const m1=K.tooth(S,{x:322,y:0,s:1}),m2=K.tooth(S,{x:711,y:0,s:1});
 const stp=premolar({stump:true});
 // everything the two routes need, in tooth coordinates
 const hole=S.paper(G.blob(-122,338,60,58,{seed:4,amp:.06}),{color:'#4a2a1c',to:'#2e1813',lift:0,thick:0,rim:0,shadow:0}),flap=S.paper(G.blob(-122,338,60,58,{seed:4,amp:.06}),{color:'bone',to:mix('bone','marrow',.3),lift:6,thick:6,paint:trab(jsp,-200,-40)});
 J.add(jBone,...sk,glJ,hole,lesJ,jGum,can,nb,m1,m2,stp,flap);
 for(const n of[...can.kids,...Object.values(nb.parts),...Object.values(m1.parts),...Object.values(m2.parts)])n.set(-1,{shade:.2});
 J.from(b8+.12,{y:'+=760'},.85,'soft');S.sfx(b8+.55,'thud',.6);
 lesJ.sway({rot:2.5,x:1.5,y:1.5,period:2.6});
 // the yardstick drops and closes round the stump as a band
 const rs=at('b8','restorable'),by=-92,y5=stick({order:40,x:540,y:JY+by*JS});
 y5.from(rs-.35,{y:'-=520',rot:-8},.38,'in').to(rs+.03,{sx:.2},.2,'in').hide(rs+.23);
 const bandS=[[...[...Array(21)].map((_,i)=>{const u=i/10-1;return[u*101,-116+14*(1-u*u)]}),...[...Array(21)].map((_,i)=>{const u=1-i/10;return[u*95,-76+14*(1-u*u)]})]];
 const band=S.paper(bandS,{color:'gold',to:'gold2',lift:9,thick:4,rough:.4,px:0,py:-92,paint:c=>{c.fillStyle='rgba(64,36,8,.78)';for(let i=-9;i<=9;i++){const u=i/9.6,x=Math.sin(u*1.45)*102,y=-116+14*(1-(x/101)**2);c.fillRect(x-1.5,y,3,i%3?11:18)}c.fillStyle='rgba(255,255,255,.3)';c.fillRect(-52,-130,26,80)}});stp.add(band);band.show(rs+.2).to(rs+.2,{s:1.12},.07,'out').to(rs+.27,{s:1},.4,'spring');S.sfx(rs+.2,'snip',1);S.sfx(rs+.02,'whoosh',.4);
 // if so: the crown it could carry, as a dashed cutting line
 const crP=G.svg('M-100 -118 C-120 -150 -124 -178 -122 -208 C-118 -258 -96 -302 -58 -312 C-34 -318 -16 -292 2 -270 C18 -284 34 -292 56 -288 C94 -280 116 -246 114 -204 C112 -176 108 -150 98 -118')[0],so=at('b8','if'),b9=B.b9.t0;
 const ghost=S.dyn((c,t)=>{const p=E.io(clamp((t-so)/1)),q=1-clamp((t-b9+.15)/.3),n=Math.max(2,Math.round(crP.length*p));if(p<=0||q<=0)return;c.globalAlpha*=q;c.beginPath();crP.slice(0,n).forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.save();if(p>=1){c.fillStyle='rgba(255,248,226,.20)';c.fill()}c.lineCap='round';c.lineJoin='round';c.setLineDash([20,17]);c.lineDashOffset=-(t-so)*26;c.lineWidth=11;c.strokeStyle='rgba(20,14,10,.45)';c.translate(2,4);c.stroke();c.translate(-2,-4);c.lineWidth=8;c.strokeStyle=PAL.enamel;c.stroke();c.restore()});stp.add(ghost);S.sfx(so,'slide',.4);
 const cg=S.glow({x:0,y:-205,r:200,color:'gold',a:0}),co=at('b8','consensus');stp.add(cg);stp.kids.splice(0,0,stp.kids.pop());cg.to(so+.9,{a:.35},.4,'sine').to(co,{a:.95},.3,'out').to(co+.45,{a:.5},.6,'sine').to(b9-.2,{a:0},.3);S.cam.to(so+.3,{x:14},1.8,'sine');S.sfx(co,'tick',.35);
 // root canal treatment: the canal lights from crown to tip
 const rc=at('b8','root'),gold=S.paper(CANAL,{color:'#ffd75e',to:'gold',...flat,dir:'down'}),gg=S.group({});for(const[y,r]of[[20,120],[140,130],[260,120]])gg.add(S.glow({x:0,y,r,color:'gold',a:.8}));
 stp.add(gg,gold);gold.set(-1,{wipe:0}).to(rc,{wipe:1},.75,'io').to(b9-.1,{a:0},.3);gg.set(-1,{a:0}).to(rc+.2,{a:.8},.6).to(rc+1,{a:.45},.5,'sine').to(b9-.1,{a:0},.3);S.sfx(rc,'slide',.6);
 // forceps arrive, stop short, and give up
 const FH='M-16 -12 C-40 26 -66 66 -62 116 C-60 142 -46 162 -28 170 L-20 150 C-32 128 -30 100 -14 72 C2 46 22 24 28 6 C36 -40 62 -110 74 -200 C84 -290 82 -400 72 -474 C66 -492 42 -490 40 -470 C48 -390 48 -290 36 -210 C26 -130 -2 -60 -16 -12Z';
 const ex=at('b8','over'),fc=S.group({x:742,y:596,rot:40,order:42,s:.92}),hp=c=>{c.strokeStyle='rgba(30,44,74,.45)';c.lineWidth=5;for(let y=-450;y<-230;y+=18){c.beginPath();c.moveTo(-120,y);c.lineTo(120,y+10);c.stroke()}c.fillStyle='rgba(30,44,74,.35)';for(let y=96;y<160;y+=12)c.fillRect(-80,y,160,4)};
 const fa=S.paper(FH,{color:'steel',to:'#8fa0b6',lift:16,thick:6,px:0,py:0,rot:5,paint:hp}),fb=S.paper(G.tf(G.svg(FH),{sx:-1}),{color:'steel',to:'#8fa0b6',lift:16,thick:6,px:0,py:0,rot:-5,paint:hp});fc.add(fa,fb,S.paper(G.ellipse(0,0,24),{color:'#8fa0b6',lift:6,thick:3}));
 fc.from(ex-.12,{x:'+=560',y:'-=420',rot:70},.55,'out');S.sfx(ex-.1,'whoosh',.6);const xt=at('b8','extraction');fa.to(xt+.05,{rot:13},.18,'out').to(xt+.23,{rot:9},.2);fb.to(xt+.05,{rot:-13},.18,'out').to(xt+.23,{rot:-9},.2);
 fc.exit(b9-.22,{x:'+=600',y:'-=260',rot:84},.5);

 // darker foot while the bone runs under the citation line
 const ft2=S.dyn(c=>{const g=c.createLinearGradient(0,1270,0,1400);g.addColorStop(0,'rgba(24,26,42,0)');g.addColorStop(.6,'rgba(24,28,46,.74)');g.addColorStop(1,'rgba(24,34,58,.92)');c.fillStyle=g;c.fillRect(0,1270,1080,160)},{hud:true,order:45.5,a:0});ft2.to(b8+.4,{a:1},.4).to(B.b10.t0+.3,{a:0},.4);
 // b9: two routes to the same lesion
 S.cam.to(b9-.1,{s:1.2,x:-26,y:104},1.1,'io');
 const rt=at('b9','retreat'),op=at('b9','operate'),file=K.file(S,{x:0,y:296,s:.86,color:'purple',len:360});stp.add(file);
 file.from(rt-.05,{y:'-=520'},.6,'out').to(rt+.55,{y:'-=46',rot:-1.2},.16,'sine').to(rt+.71,{y:'+=46',rot:1},.16,'sine').to(rt+.87,{y:'-=46',rot:-1},.16,'sine').to(rt+1.03,{y:'+=46',rot:0},.16,'sine');for(let u=rt+1.35,k=0;u<at('b9','no')-.75;u+=.62,k++)file.to(u,{y:'-=30',rot:k%2?1.2:-1.2},.24,'sine').to(u+.24,{y:'+=30',rot:0},.24,'sine');S.sfx(rt,'slide',.6);S.sfx(rt+.6,'tick',.3);S.sfx(rt+.9,'tick',.3);
 stp.parts.gp.to(rt+.02,{wipe:0},.55,'out');
 flap.show(op-.12).to(op-.12,{s:1.16,lift:22,rot:-8},.24,'back').to(op+.14,{y:'+=300',x:'-=70',rot:-150},.5,'in').hide(op+.66);hole.show(op-.12);S.sfx(op-.1,'pop',.8);
 const tool=S.group({x:-96,y:352,rot:-30,s:.8});tool.add(S.paper(G.strip([[0,-10],[-10,8],[-46,12],[-190,-2],[-330,-20]],[9,20]),{color:'pale',to:'#8fa0b6',lift:12,thick:3,rough:.4}),S.paper(G.tf(G.rrect(-300,-24,300,48,20),{x:-300,y:-17,rot:7}),{color:'blue2',to:'blue',lift:16,thick:5,paint:c=>{c.strokeStyle='rgba(20,33,63,.35)';c.lineWidth=5;for(let x=-560;x<-320;x+=24){c.beginPath();c.moveTo(x,-100);c.lineTo(x-4,60);c.stroke()}}}));J.add(tool);
 tool.from(op+.3,{x:'-=340',y:'+=196'},.5,'out').sway({x:7,y:-4,rot:1.2,period:.62});
 // no clear winner: the same gold on both
 const nw=at('b9','no'),AR=(p,h)=>{const n=p.length,[a,b]=[p[n-2],p[n-1]],r=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;return[G.strip(p,20),G.tf([[[-6,-30],[42,0],[-6,30]]],{x:b[0],y:b[1],rot:r})]};
 const up=[[0,-250],[0,-100],[0,60],[0,246]],si=[[-420,528],[-330,476],[-210,407],[-108,350]];
 file.exit(nw-.15,{y:'-=620'},.45);tool.exit(nw-.15,{x:'-=340',y:'+=196'},.45);
 for(const[p,k]of[[up,0],[si,1]]){const[s1,h1]=AR(p),a=S.paper(s1,{color:'#ffd75e',to:'gold',lift:8,thick:3,rough:.5,along:p,alongW:60}),h=S.paper(h1,{color:'#ffd75e',to:'gold',lift:8,thick:3,rough:.4}),gl=S.glow({x:p[3][0]+(k?-80:0),y:p[3][1]-(k?-46:90),r:190,color:'gold',a:0});J.add(gl,a,h);a.set(-1,{reveal:0}).show(nw).to(nw+.1,{reveal:1},.55,'out');h.from(nw+.5,{s:0},.3,'back');gl.to(nw+.45,{a:.7},.3).to(nw+.95,{a:.32},.45,'sine').to(nw+1.4,{a:.6},.45,'sine')}
 S.sfx(nw+.1,'slide',.5);S.sfx(nw+.5,'pop',.6);glJ.to(nw+.6,{a:.8},.3).to(nw+1,{a:.4},.5);lesJ.to(nw+.6,{s:1.1},.25,'out').to(nw+.85,{s:1},.4,'sine');

 // ================================================================== b10: twenty patients, then what is left
 const b10=B.b10.t0,lg=at('b10','large'),cp=at('b10','compare');
 S.cam.to(b10-.15,{s:1,x:0,y:0},.6,'io');
 const pg=S.group({x:540,y:966,order:44});
 pg.add(S.paper(G.rect(-440,-330,880,664),{color:'cream',lift:30,thick:6,paint:c=>{c.strokeStyle='rgba(42,84,160,.55)';c.lineWidth=5;c.strokeRect(-412,-302,824,608);c.fillStyle=PAL.navy;c.textBaseline='alphabetic';c.textAlign='left';c.font=font(170,700);c.fillText('20',-374,-130);c.font=font(54,700);c.fillText('patients',-150,-190);c.fillStyle=PAL.blue;c.font=font(40,600);c.fillText('only randomized trial found',-150,-134)}}));
 for(let i=0;i<20;i++){const g=i<10?0:1,k=i%10,q=S.paper(D.person,{x:(g?60:-60)+(g?1:-1)*(k%5)*46+(g?0:0),y:120+Math.floor(k/5)*66,s:.17,color:g?'#7d90a8':'gold2',lift:5,thick:5,px:0,py:0});pg.add(q);q.from(lg+.2+i*.022,{s:0},.3,'back')}
 pg.from(b10-.1,{y:'-=960',rot:-7},.6,'out').to(b10+.5,{rot:-.8},.3,'sine');S.sfx(b10+.35,'thud',.6);S.sfx(lg+.2,'pop',.4);
 J.exit(b10+.4,{y:'+=760'},.6);
 pg.exit(cp-.05,{x:'-=1060',rot:-14,y:'-=60'},.6);S.sfx(cp,'whoosh',.6);
 floor1.to(cp-.7,{y:'-=420'},.5,'out');
 // same floor, same bar, both upright
 const T2=S.group({x:XL,y:Y(),s:.68,px:0,py:BOT,order:18}),I2=S.group({x:XR,y:Y(),s:.68,px:0,py:BOT,order:18});
 const st2=premolar({stump:true});T2.add(torn(),boneSheet(),socket(STUMP),lesion(56,48,344,3),gumSheet(),st2);I2.add(torn(),boneSheet(),gumSheet(),fixture());
 T2.show(cp-.35).sway({rot:.4,period:5.4});I2.from(at('b10','like')-.1,{x:'+=520',rot:10},.6,'soft').sway({rot:.4,period:6,phase:.3});S.sfx(at('b10','like')+.2,'thud',.6);
 const z=[post(112),post(540),post(968)],lk=at('b10','like',1);z.forEach((p,i)=>p.show(cp-.35).set(cp-.36,{y:FL+30}).to(at('b10','with')-.25+i*.06,{y:690},.45,'back'));
 const y6=stick({order:21,x:540,y:724});y6.from(lk-.18,{y:'-=260',rot:4},.36,'in').to(lk+.18,{y:'-=8'},.08,'out').to(lk+.26,{y:'+=8'},.14,'in');S.sfx(lk+.16,'tap',.9);
 // the bar comes down and stands beside the stump
 const jg=at('b10','judge'),tt=at('b10','tooth'),lf=at('b10',"that's");
 z.forEach((p,i)=>p.to(jg+.12,{y:FL+30},.45,'in').hide(jg+.6));
 T2.to(jg+.1,{s:.84,x:252},.8,'soft');I2.to(jg+.1,{s:.74,x:838},.8,'soft');
 y6.to(jg+.05,{rot:90,x:556,y:FL-LEN*.69/2,s:.69},.85,'soft');S.sfx(jg+.7,'tap',.8);
 const topS=FL-(BOT+172)*.84,mk=S.group({x:556,y:topS,order:23});
 mk.add(S.paper(G.rrect(-30,-13,60,26,8),{color:'enamel',lift:10,thick:4,rough:.4}));
 const ld=S.dyn((c,t)=>{const p=E.out(clamp((t-tt-.45)/.4));if(p<=0)return;c.strokeStyle=PAL.enamel;c.lineWidth=6;c.lineCap='round';c.setLineDash([14,13]);c.beginPath();c.moveTo(526,topS);c.lineTo(lerp(526,334,p),topS);c.stroke()},{order:22});
 const gl2=S.glow({x:0,y:-110,r:170,color:'gold',a:0});T2.add(gl2);T2.kids.splice(0,0,T2.kids.pop());gl2.to(lf,{a:.8},.3,'out').to(lf+.6,{a:.4},.7,'sine');
 mk.from(tt-.1,{y:FL-600,a:0},.75,'back');S.sfx(tt+.1,'slide',.5);S.sfx(tt+.55,'tick',.6);
 S.cam.to(jg+.3,{s:1.05,x:-10,y:14},2.2,'sine');
 S.coverAt=Math.min(lh+.9,ns-.02);S.coverCam={s:1.1,x:0,y:82};
};
