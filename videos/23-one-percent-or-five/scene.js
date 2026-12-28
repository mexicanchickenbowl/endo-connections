// 1% or 5%? Two round windows carry the comparison: patient on one side, lab on the other. Their rims become gauges,
// the difference between the gauges comes loose as a slice, and that slice never finds a home on either side.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
 const B=S.B,at=S.at.bind(S),R=Math.PI/180,W=1080;
 S.world('house');S.dust({n:12});
 S.headline('b1',{sub:'Sodium hypochlorite and healing'});
 // left is always the weaker solution (pale straw), right the stronger (deep gold)
 const PS='#f4e8b8',PS2='#d9c684',GO='#f2b632',GO2='#c9820f',GLASS='#dbe7f7',BRIGHT='#ffe27a',DULL='#8e98a9';
 const side=[{d:-1,c:PS,c2:PS2},{d:1,c:GO,c2:GO2}];

 // ---------- helpers ----------
 const take=k=>{S.nodes=S.nodes.filter(x=>x!==k);return k};
 // a window: its children are drawn with full paper depth but cut off at the outline
 const clip=(shape,kids=[],o={})=>{const P=typeof shape==='string'?G.svg(shape):shape,n=S.dyn((c,t,nd)=>{const kp=[S._cx,S._cy,S._cz,S._cr];
   c.beginPath();for(const p of P){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.clip('evenodd');
   S._cr=nd._scr;S._cx=S._cy=S._cz=0;const a=c.globalAlpha;for(const k of nd.inner)S._node(c,k,t,[1,0,0,1,0,0],a,0);[S._cx,S._cy,S._cz,S._cr]=kp},o);
  n.inner=[];n.put=(...q)=>{for(const k of q.flat())n.inner.push(take(k));return n};return n.put(kids)};
 // coin flip between two faces
 const flip=(a,b,t,d=.56,dir=1)=>{if(a){for(const n of[a].flat()){n.to(t,{flip:88*dir},d/2,'in');n.t1=t+d/2}}if(b)b.from(t+d/2,{flip:-88*dir},d/2,'out');S.sfx(t+d*.3,'flip',.5)};
 const outline=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};

 // ---------- lower molar with an open access, ready for irrigation (tooth coordinates of the kit) ----------
 const openOuter=D.lowerMolar.replace('C-34 -290 -14 -300 12 -300 C40 -298 54 -280 74 -264','L-46 -128 L58 -128 L74 -264'),
  openDentin=D.lowerMolarDentin.replace('C-30 -230 -8 -238 14 -238 C38 -236 54 -220 74 -208','L-45 -128 L57 -128 L74 -208'),
  wet=D.lowerMolarPulp.replace('C-82 -142 -74 -128 -58 -122 C-34 -128 34 -130 58 -124 C74 -130 82 -142 96 -156','C-82 -142 -74 -130 -46 -126 L-49 -190 L64 -190 L58 -126 C74 -130 82 -142 96 -156');
 const wetIn=G.offset(G.svg(wet),-5);
 const molar=(o={})=>{const g=S.group({x:0,y:0,...o}),p={};
  p.outer=S.paper(openOuter,{color:'enamel',to:mix('enamel','dentin',.28),lift:o.lift||14,thick:4,paint:c=>{c.fillStyle=mix('dentin','marrow',.42);c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.lineTo(260,420);c.lineTo(-260,420);c.fill()}});
  p.dentin=S.paper(openDentin,{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1});
  p.canal=S.paper(D.lowerMolarPulp,{color:o.canal||'pdl',to:mix(o.canal||'pdl','ink',.3),lift:0,thick:0,rim:-1});
  g.add(p.outer,p.dentin,p.canal);g.parts=p;return g};
 const lesion=(x,y,r,o={})=>S.paper(G.blob(x,y,r,r*.92,{seed:3,amp:.13}),{color:'red',to:'pulp',lift:3,thick:2,rim:.6,paint:c=>{c.fillStyle='rgba(120,24,30,.30)';for(let i=0;i<9;i++){const a=i*2.4,q=r*(.25+.07*i);c.beginPath();c.ellipse(x+Math.cos(a)*q,y+Math.sin(a)*q,r*.10,r*.07,a,0,7);c.fill()}},...o});
 // jaw with the open molar in the middle
 const jaw=o=>{const g=K.jaw(S,{middle:'gap',...o}),so=S.paper([G.offset(G.svg(D.lowerMolar),9)[0].map(([a,b])=>[a,Math.max(b,26)])],{color:'pdl',lift:0,thick:0,rim:0,rough:.6,shadow:0}),l=[lesion(-105,346,62),lesion(117,346,58)],t=molar({canal:o.canal});
  g.add(...l,so,t);const k=g.kids,q=k.splice(k.length-4,3);k.splice(1,0,...q);g.les=l;g.tooth=t;return g};

 // =====================================================================================================
 // b1  two windows, one molar each, one solution each
 // =====================================================================================================
 const X1=[283,797],Y1=978,R1=232;
 const face1=side.map((s,i)=>{const g=S.group({x:X1[i],y:Y1,z:0});
  g.add(S.paper(G.ellipse(0,0,R1),{color:GLASS,to:'sky',lift:28,thick:8,rough:.7}),
   S.paper(G.ellipse(0,0,R1-22),{color:s.c,to:s.c2,lift:0,thick:0,rim:-1.4,rough:.6,paint:c=>{for(let k=0;k<4;k++){c.strokeStyle=`rgba(255,255,255,${.30-.05*k})`;c.lineWidth=5-k*.8;c.beginPath();c.arc(0,0,196-k*15,(200+k*9)*R,(262+k*16)*R);c.stroke()}}}));
  const T=molar({y:-52,s:.62,lift:12}),L=[lesion(-105,342,64),lesion(117,342,60)];T.add(...L);T.kids.unshift(...T.kids.splice(-2));
  const f=S.paper(wetIn,{color:s.c,to:s.c2,lift:0,thick:0,rim:-.8,rough:.3,dir:'down'});T.add(f);g.add(T);g.T=T;g.L=L;g.fill=f;return g});
 const syr=side.map((s,i)=>{const g=K.syringe(S,{x:X1[i],y:Y1-52-150*.62,s:.7,rot:s.d*21,fluid:s.c,z:30});g.parts.barrel.o.color='#eef4fc';return g});
 const tags=side.map((s,i)=>S.tag(i?'5%':'1%',{x:X1[i],y:1257,size:78,color:i?'gold':PS,z:60,lift:16,thick:4}));
 {const t0=-.55,tS=at('b1','stronger'),tH=at('b1','hypochlorite'),tR=at('b1','heals'),tE=B.b1.t1;
  face1.forEach((g,i)=>{g.from(t0+i*.12,{y:'+=120',rot:side[i].d*9},.95,'soft').sway({rot:.8,y:4,period:5,phase:i*.5});
   tags[i].from(t0+.15+i*.12,{y:'+=160',rot:side[i].d*-8},.9,'soft');
   syr[i].from(t0+.3+i*.1,{x:`+=${side[i].d*150}`,y:'-=320'},.95,'out').sway({y:3,rot:.5,period:4,phase:i*.5});
   // plungers press, a drop falls, the canals fill
   syr[i].parts.plunger.to(tS-.35,{y:'+=70'},1.7,'sine');syr[i].parts.fluid.to(tS-.35,{wipe:.72},1.7,'sine');
   const d=S.paper(G.tf(G.svg(D.drop),{s:.15}),{x:X1[i],y:Y1-52-128*.62,color:side[i].c,to:side[i].c2,lift:8,thick:1,z:32});
   d.from(tS-.08,{s:.2,y:'-=16'},.22,'out').to(tS+.16,{y:'+=46'},.24,'in');d.t1=tS+.42;
   g.fill.set(-1,{wipe:0}).to(tS+.38,{wipe:1},.95,'io');
   g.L.forEach(l=>{l.to(tR-.05,{s:1.28},.2,'out').to(tR+.17,{s:1},.45,'soft');l.to(at('b1','teeth')-.05,{s:1.28},.2,'out').to(at('b1','teeth')+.17,{s:1},.45,'soft')})});
  S.sfx(tS+.3,'drop',.7);S.sfx(tR,'pop',.4);
  // the strong side swells as if it will win, then settles back level
  face1[1].to(tS-.05,{s:1.07},.35,'back').to(tR-.25,{s:1},.45,'io');tags[1].to(tS-.05,{s:1.14},.35,'back').to(tR-.25,{s:1},.45,'io');
  syr.forEach((g,i)=>g.exit(B.b2.t0-.34,{x:`+=${side[i].d*200}`,y:'-=420'},.42,'in'));S.sfx(B.b2.t0-.3,'whoosh',.35);
  S.coverAt=tS+.30;S.coverCam={s:1.1,x:0,y:86};
 }

 // =====================================================================================================
 // b2  the lab side of the coin: beef in a dish
 // =====================================================================================================
 const Y2=984,R2=236;
 const steakR=(a,m)=>{const b=132*(1+.10*Math.sin(a*2+.6)+.07*Math.sin(a*3+2.1)+.04*Math.sin(a*5)),n=7,e=.60+.16*Math.sin(a*2+1.2)+.10*Math.sin(3*a),k=Math.min(1,m*3);return b*(1-e*m)-k*(20-6*m)*Math.abs(Math.sin((a*n)/2+.5))};
 const steak=(m)=>[[...Array(200)].map((_,i)=>{const a=i/200*2*Math.PI,r=steakR(a,m);return[Math.cos(a)*r*1.12,Math.sin(a)*r*.86]})];
 const beef=(seed)=>{const o={color:'#cf4a45',to:'#a52f34',lift:9,thick:9,rim:1,seed,paint:c=>{
    c.lineCap='round';const f=steak(0)[0];outline(c,f);c.strokeStyle='#f3dfc6';c.lineWidth=20;c.stroke();outline(c,f);c.strokeStyle='rgba(214,150,120,.5)';c.lineWidth=26;c.globalCompositeOperation='source-atop';c.setLineDash([3,40]);c.stroke();c.setLineDash([]);
    c.strokeStyle='rgba(250,226,206,.82)';for(const[x0,y0,x1,y1,x2,y2,w]of[[-96,-34,-50,-70,-8,-40,7],[-70,24,-20,-8,30,-26,8],[-34,62,14,26,66,30,7],[36,-64,58,-36,104,-30,6],[52,8,82,2,112,20,5],[-110,14,-92,30,-84,54,5],[-14,-86,4,-66,28,-70,5]]){c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1,y1,x2,y2);c.stroke()}}},
   n=S.paper(steak(0),{...o}),cache={};n.bakeAt=m=>{const i=Math.round(clamp(m)*26);if(cache[i])return cache[i];const q=take(S.paper(steak(i/26),{...o}));return cache[i]=q.bake()};return n};
 const face2=side.map((s,i)=>{const g=S.group({x:X1[i],y:Y2,z:0,sy:.84});
  g.wall=S.paper(G.ellipse(0,0,R2),{y:50,color:'#7f9cc6',to:'#4b6ea6',lift:30,thick:6});
  g.rim=S.paper(G.ellipse(0,0,R2),{color:GLASS,to:'#a9c4ea',lift:0,thick:3});
  g.pool=S.paper(G.ellipse(0,0,R2-20),{color:s.c,to:s.c2,lift:0,thick:0,rim:-1.6,paint:c=>{c.strokeStyle='rgba(40,60,100,.28)';c.lineWidth=12;c.beginPath();c.arc(0,4,R2-24,188*R,352*R);c.stroke();c.strokeStyle='rgba(255,255,255,.38)';c.lineWidth=6;c.beginPath();c.arc(0,0,R2-44,118*R,164*R);c.stroke();c.lineWidth=4;c.beginPath();c.arc(0,0,R2-58,126*R,150*R);c.stroke()}});
  g.beef=beef(5);g.add(g.wall,g.rim,g.pool);
  // rings spread through the fluid while the meat dissolves
  const t1=at('b2','dissolve');g.add(S.dyn((c,t)=>{const p=t-t1;if(p<0||p>3)return;for(let k=0;k<3;k++){const u=(p/1.5-k*.33);if(u<0||u>1)continue;c.strokeStyle=`rgba(255,255,255,${(.5*(1-u)*(i?1:.55)).toFixed(3)})`;c.lineWidth=5;c.beginPath();c.ellipse(0,0,90+118*u,80+124*u,0,0,7);c.stroke()}}));
  g.add(g.beef);return g});
 // bottles stand behind the dishes; the strong one is the obvious favorite
 const bottleD='M-34 -200 L34 -200 L34 -160 C36 -132 96 -128 96 -84 L96 150 L-96 150 L-96 -84 C-96 -128 -36 -132 -34 -160Z';
 const bottle=side.map((s,i)=>{const g=S.group({x:X1[i],y:852,z:-10,s:1});
  g.add(S.paper(bottleD,{color:'#f7f3e6',to:'#cfd3d6',lift:22,thick:6}),
   S.paper(G.rrect(-46,-246,92,58,10),{color:i?'blue':'blue2',to:'navy2',lift:9,thick:4,paint:c=>{c.fillStyle='rgba(255,255,255,.18)';for(let k=-40;k<46;k+=13)c.fillRect(k,-250,4,66)}}),
   S.paper(G.rect(-97,-72,194,130),{color:s.c,to:s.c2,lift:1,thick:0,rim:.6,rough:.4}),
   S.paper(G.tf(G.svg(D.drop),{s:.26,y:-8}),{color:i?'#8f5310':'#a08a3c',lift:2,thick:1}));return g});
 {const t0=B.b2.t0-.06,tst=at('b2','stronger'),td=at('b2','dissolve'),tw=at('b2','strongest'),tb=at('b2','bottle'),t9=B.b3.t0;
  face1.forEach((g,i)=>flip(g,face2[i],t0+i*.14,.6));face2.forEach((g,i)=>{g.beef.from(t0+.42+i*.14,{y:'-=330',rot:side[i].d*-30},.5,'bounce').sfx(t0+.72+i*.14,'thud',.4)});
  tags.forEach((q,i)=>{q.to(t0+i*.14,{y:1240},.5)});
  const lab=S.tag('LAB',{x:540,y:660,size:46,color:'navy',z:40}).from(t0+.3,{y:'-=130',rot:-14},.55,'back');lab.sway({rot:2,period:4});
  bottle.forEach((g,i)=>{g.from(tst-.12+i*.16,{y:'+=176'},.7,'soft')});S.sfx(tst,'slide',.5);
  lab.exit(t9+.1,{y:'-=160'},.35,'in');
  // dissolving: strong eats most of the slice, weak only nibbles (schematic)
  face2[1].beef.to(td-.05,{m:1},1.9,'sine');face2[0].beef.to(td-.05,{m:.2},1.9,'sine');S.sfx(td,'drop',.4);
  [[1,13],[0,3]].forEach(([i,n])=>{const r=rng(17+i);for(let k=0;k<n;k++){const a=(k/n+r()*.05)*2*Math.PI+(i?0:.8),u=td+.15+k/n*1.25,q=S.paper(G.blob(0,0,9+r()*9,7+r()*6,{seed:k+3,amp:.25}),{x:Math.cos(a)*104,y:Math.sin(a)*80,color:'#c9443f',to:'#a52f34',lift:3,thick:2});face2[i].add(q);q.from(u,{s:.3,a:0},.15,'out').to(u,{x:Math.cos(a)*(158+r()*24),y:Math.sin(a)*(146+r()*22),rot:r()*300-150},1.5,'out').to(u+.7,{s:.35,a:0},1.1,'in');q.t1=u+1.85}});
  // the favorite steps forward, the weak side falls back
  const dim=S.paper(G.ellipse(0,0,R2),{color:'#0d1630',lift:0,thick:0,rim:0,shadow:0,a:0});face2[0].add(dim);dim.to(tw-.05,{a:.42},.5);
  const gl=S.glow({x:X1[1],y:930,r:430,color:'gold',a:0,z:-30});gl.to(tw-.05,{a:.75},.5).exit(t9-.15,{a:0},.4);
  face2[1].to(tw-.08,{y:'-=34',s:1.05},.55,'back');tags[1].to(tw-.08,{y:'-=20',s:1.1},.55,'back');face2[0].to(tw-.08,{y:'+=20',s:.94},.6,'io');tags[0].to(tw-.08,{s:.9,y:'+=6'},.6,'io');
  bottle[0].to(tw-.08,{y:'+=26',s:.94},.6);bottle[1].to(tw-.05,{y:'-=6',s:1.05},.45,'back').to(tb-.05,{rot:-7},.22,'out').to(tb+.17,{rot:5},.24,'sine').to(tb+.41,{rot:0},.4,'soft');S.sfx(tw,'pop',.5);
  bottle.forEach((g,i)=>g.exit(t9-.02+i*.07,{y:'+=420'},.42,'in'));
 }
 S.cam.to(at('b2','dissolve')-.5,{s:1.03,y:6},1.6,'sine').to(B.b3.t0-.1,{s:1,y:0},.9,'io');

 // =====================================================================================================
 // b3  back to patients: the rims become gauges
 // =====================================================================================================
 const C=[{x:252,y:900},{x:828,y:900}],RO=213,RI=149,RM=(RO+RI)/2;
 const angR=p=>-90+p*3.6,angL=p=>-90-p*3.6;           // both gauges start at 12 o'clock and end facing the middle
 const ringArc=(i,p0,p1)=>{const f=i?angR:angL;return G.arc(0,0,RI+5,RO-5,f(p0),f(p1))};
 const along=(i,p0,p1)=>{const f=i?angR:angL,n=Math.max(5,Math.round((p1-p0)*.6));return[...Array(n+1)].map((_,k)=>{const a=f(lerp(p0,p1,k/n))*R;return[RM*Math.cos(a),RM*Math.sin(a)]})};
 const arc=(i,p0,p1,o={})=>S.paper(ringArc(i,p0,p1),{color:side[i].c,to:side[i].c2,lift:0,thick:3,rim:1,shadow:0,rough:.5,along:along(i,p0,p1),alongW:RO-RI+40,...o});
 const ring=side.map((s,i)=>{const g=S.group({x:C[i].x,y:C[i].y,z:0});
  g.back=S.paper(G.ellipse(0,0,RO+8),{color:'#4a68a3',to:'#22365f',lift:26,thick:7,rough:.6});
  g.track=S.paper(G.ellipse(0,0,RO),{color:'#101931',to:'#16233f',lift:0,thick:0,rim:-1.2,rough:.5,paint:c=>{c.fillStyle='rgba(207,223,245,.42)';for(let k=0;k<20;k++){c.save();c.rotate(k*18*R);c.fillRect(-1.5,-RO+4,3,k%5?9:18);c.restore()}}});
  g.add(g.back,g.track);return g});
 // window onto the tooth in bone; zooms from the whole molar to one root tip
 const win=(i,o={})=>{const j=jaw({x:0,y:-10,s:.405,canal:'pdl',seed:4+i*3}),n=clip(G.ellipse(0,0,RI-4),[S.paper(G.rect(-190,-190,380,380),{color:'#2c4a78',to:'#17223a',shadow:0,thick:0,rim:0}),j]);n.j=j;
  const v=S.dyn(c=>{const g=c.createRadialGradient(0,0,RI*.62,0,0,RI);g.addColorStop(0,'rgba(5,10,26,0)');g.addColorStop(1,'rgba(5,10,26,.46)');c.fillStyle=g;c.beginPath();c.arc(0,0,RI-3,0,7);c.fill()}),g=S.group({});g.add(n,v);g.j=j;return g};
 const zoomTo={s:1.36,x:105*1.36,y:-(322*1.36)+4};
 const w3=side.map((s,i)=>{const w=win(i);ring[i].add(w);return w});
 // healing: new bone closes in on the lesion, one ring per year
 const heal=(w,t,n,d,end)=>{const g=S.group({x:-105,y:340});w.j.add(g);const k=w.j.kids;k.splice(k.indexOf(w.j.les[1])+1,0,k.pop());
  w.j.les[0].to(t,{s:end},d,n>1?u=>{const q=u*n;return(Math.floor(q)+E.io(q-Math.floor(q)))/n}:'io');
  for(let q=0;q<n;q++){const u=t+d*q/n,r0=lerp(66,66*end,q/n),r1=lerp(66,66*end,(q+1)/n)-1;const p=S.paper(G.add(G.blob(0,0,r0,r0*.93,{seed:3,amp:.13}),G.blob(0,0,r1+1.4,(r1+1.4)*.93,{seed:3,amp:.13})),{color:mix('#f8e6bf','bone',(q%2)*.55),lift:1,thick:1,rim:.5,rough:.3});g.add(p);p.from(u+d/n*.35,{s:1.35,a:0},d/n*.6+.15,'out')}return g};
 const big=(txt,i,o={})=>S.text(txt,{x:C[i].x,y:1246,size:130,color:i?'yellow':PS,z:60,lift:12,thick:3,...o});
 const label=(txt,t,t1)=>{const q=S.tag(txt,{x:540,y:646,size:37,color:'navy',z:58,lift:12}).from(t,{y:'-=70',a:0},.45,'back');if(t1)q.exit(t1,{y:'-=50',a:0},.25);return q};
 // the loose slice: concave side to the right at rot 0; three finishes stacked
 const slice=(p0,p1)=>{const h=(p1-p0)*1.8,sh=G.tf(G.arc(0,0,RI+5,RO-5,180-h,180+h),{x:RM}),g=S.group({z:40,px:0,py:0}),f=(c,to,o={})=>{const n=S.paper(sh,{color:c,to,lift:13,thick:6,rough:.5,px:0,py:0,...o});g.add(n);return n};g.p={gold:f(GO,GO2),bright:f(BRIGHT,GO,{shadow:0,a:0}),dull:f(DULL,'#5f6b80',{shadow:0,a:0})};return g};
 const seat=(i,p)=>{const a=(i?angR(p):angL(p));return{x:C[i].x+RM*Math.cos(a*R),y:C[i].y+RM*Math.sin(a*R),rot:a-180}};
 const P3=[72.1,81.4],P5=[74.0,64.1];
 const a3=[arc(0,0,P3[0]),arc(1,0,P3[0])],top3=arc(1,P3[0],P3[1]);ring[0].add(a3[0]);ring[1].add(a3[1],top3);
 const s3=slice(P3[0],P3[1]),q3=seat(1,(P3[0]+P3[1])/2);
 const MID={x:540,y:900};
 {const tr=at('b3','randomized'),tn=at('b3','necrotic'),ty=at('b3','year'),th=at('b3','healing'),t9=at('b3','nine'),t5=at('b3','5%'),t1=at('b3','1%');
  [1,0].forEach((i,k)=>{const u=tr-.12+k*.16;face2[i].to(u,{x:C[i].x,y:C[i].y,sy:.95,s:.95},.3,'in');flip(face2[i],ring[i],u,.62);tags[i].to(u,{x:C[i].x+side[i].d*2,y:C[i].y+62+(RO+8)*1.09,s:.62},.62,'io');
   ring[i].set(-1,{x:C[i].x+side[i].d*2,y:C[i].y+62,s:1.09}).to(th-.55,{x:C[i].x,y:C[i].y,s:1},.6,'io');tags[i].to(th-.55,{x:C[i].x,y:C[i].y+RO+8,s:.52},.6,'io')});
  w3.forEach((w,i)=>{const j=w.j;
   // the canals go dark on "necrotic", then the window dives to the root tip
   const vital=S.paper(D.lowerMolarPulp,{color:'pulp',to:mix('pulp','pdl',.25),lift:0,thick:0,rim:-1,dir:'up'});j.tooth.add(vital);vital.to(tn-.1,{wipe:0},.7,'io');
   j.les.forEach(l=>l.from(tn+.25,{s:0},.7,'spring'));
   j.to(ty-.45,zoomTo,1.0,'io').sway({y:2,rot:.4,period:6,phase:i*.5});
   heal(w,th-.05,1,1.25,.62)});
  S.sfx(tn+.3,'pop',.4);S.sfx(ty-.3,'whoosh',.35);
  label('Healed at 1 year',th-.35,B.b4.t0-.1);
  const d=1.35,e=u=>E.sine(u)*P3[1];for(const a of a3)a.set(-1,{reveal:0}).to(th-.1,{reveal:1},d,u=>clamp(e(u)/P3[0]));top3.set(-1,{reveal:0}).to(th-.1,{reveal:1},d,u=>clamp((e(u)-P3[0])/(P3[1]-P3[0])));S.sfx(th-.1,'slide',.7);
  const n3=[big('72%',0),big('81%',1)];n3[0].from(th+.95,{y:'+=70',a:0},.5,'back');n3[1].from(th+1.12,{y:'+=70',a:0},.5,'back');S.sfx(th+1.0,'thud',.5);
  // "nine points": the last stretch brightens and lifts out of the rim
  s3.set(-1,{x:q3.x,y:q3.y,rot:q3.rot});s3.show(Math.max(t9-.1,th+d-.08));top3.t1=Math.max(t9-.1,th+d-.08)+.02;
  const u=s3.t0;s3.p.bright.to(u,{a:1},.3);s3.to(u,{s:1.24,x:'-=16'},.35,'back');{const h=S.glow({x:0,y:0,r:120,color:'gold',a:0});s3.add(h);s3.kids.unshift(s3.kids.pop());h.to(u,{a:.8},.3).to(at('b4','significant')-.05,{a:0},.4)}S.sfx(u,'pop',.5);
  const nine=S.tag('9 points',{x:540,y:1076,size:42,color:'gold',z:62}).from(u+.12,{s:.5,a:0},.35,'back').exit(B.b4.t0-.05,{a:0,y:'+=40'},.25);
  n3[1].to(t5-.08,{s:1.12},.22,'out').to(t5+.2,{s:1},.4,'soft');tags[1].to(t5-.08,{s:.62},.22,'out').to(t5+.2,{s:.52},.4,'soft');
  n3[0].to(t1-.08,{s:1.12},.22,'out').to(t1+.2,{s:1},.4,'soft');tags[0].to(t1-.08,{s:.62},.22,'out').to(t1+.2,{s:.52},.4,'soft');
  n3.forEach((n,i)=>n.exit(at('b4','small')-.35+i*.06,{y:'+=90',a:0},.32,'in'));
 }

 // =====================================================================================================
 // b4  the gap comes loose; 86 molars is not many
 // =====================================================================================================
 // 43 teeth a side is the only split of 86 that gives 72.1% (31) and 81.4% (35)
 const pack=()=>{const o=[],px=39,py=46;for(const[k,n]of[[-3,4],[-2,6],[-1,7],[0,8],[1,7],[2,6],[3,5]])for(let q=0;q<n;q++)o.push([(q-(n-1)/2)*px,k*py*.93]);return o};
 const crowd=(i,lit,t,tl)=>{const g=S.group({}),pos=pack();g.add(S.paper(G.ellipse(0,0,RI-4),{color:'#22365f',to:'#17233f',lift:0,thick:0,rim:-1}));g.extra=[];
  pos.forEach(([x,y],k)=>{g.add(S.paper(D.mini,{x,y,s:.33,color:'#5d7096',lift:4,thick:3,res:1.4,px:0,py:0}));if(k<lit){const ex=k>=31,q=S.paper(D.mini,{x,y,s:.33,color:ex?BRIGHT:side[i].c,to:ex?GO:undefined,lift:5,thick:3,res:1.4,px:0,py:0});q.from(tl+k*.012,{s:.05},.3,'back');g.add(q);if(ex)g.extra.push(q)}});return g};
 {const tg=at('b4','gap'),ts=at('b4','significant'),tm=at('b4','small'),tt=at('b4','trial'),tr=at('b4','real'),tb=at('b4','benefit');
  s3.to(tg-.1,{x:MID.x,y:MID.y,rot:0,s:1.42},.75,'soft');S.sfx(tg-.1,'snip',.6);
  s3.sway({rot:5,y:7,x:3,period:3.4});
  s3.p.dull.to(ts-.05,{a:1},.4);S.sfx(ts,'tick',.5);
  const c4=[crowd(0,31,tm,tm+.32),crowd(1,35,tm,tm+.32)];c4.forEach((g,i)=>{ring[i].add(g);ring[i].kids.splice(3,0,ring[i].kids.pop());flip(w3[i],g,tm-.18+i*.1,.5)});
  const n=S.text('86 molars',{x:540,y:1244,size:124,color:'enamel',z:60,lift:12,thick:3}).from(tm-.02,{y:'+=90',a:0},.5,'back').exit(B.b5.t0-.12,{y:'+=80',a:0},.28,'in');S.sfx(tm+.05,'thud',.6);
  // a real benefit stays possible: the slice glows and leans back toward the strong side, without attaching
  s3.p.dull.to(tr-.1,{a:.25},.45);const gl=S.glow({x:0,y:0,r:150,color:'gold',a:0});s3.add(gl);s3.kids.unshift(s3.kids.pop());gl.to(tr-.1,{a:.9},.45);
  s3.to(tr-.1,{x:578,rot:q3.rot,s:1.3},.6,'io').to(tb+.28,{x:544,rot:0,s:1.42},.8,'io');gl.to(tb+.35,{a:.25},.6);
  c4[1].extra.forEach((q,k)=>q.to(tr-.05+k*.06,{s:.46},.25,'back').to(tb+.3+k*.05,{s:.33},.4,'io'));S.sfx(tr,'pop',.4);
  c4.forEach(g=>g.isC=1);S.c4=c4;
 }

 // =====================================================================================================
 // b5  the Swedish trial: milder strengths, six years, and the gap leans the other way
 // =====================================================================================================
 const w5=side.map((s,i)=>{const w=win(i);ring[i].add(w);ring[i].kids.splice(3,0,ring[i].kids.pop());return w});
 const lo=lerp,a5=[arc(0,0,P5[1]),arc(1,0,P5[1],{color:mix(GO,PS,.42),to:mix(GO2,PS2,.42)})],top5=arc(0,P5[1],P5[0]);ring[0].add(a5[0],top5);ring[1].add(a5[1]);
 const s5=slice(P5[1],P5[0]),q5=seat(0,(P5[0]+P5[1])/2);
 {const t0=B.b5.t0,tw=at('b5','swedish'),tm=at('b5','milder'),ty=at('b5','years'),tg=at('b5','gap'),to=at('b5','other'),tq=at('b5','significant'),te=at('b5','either');
  a3.forEach((a,i)=>{a.to(t0-.1,{reveal:0},.55,'io');a.t1=t0+.5});
  w5.forEach((w,i)=>{flip(S.c4[i],w,t0-.05+i*.12,.56);w.j.set(-1,{s:zoomTo.s,x:zoomTo.x,y:zoomTo.y});w.j.sway({y:2,rot:.4,period:6,phase:i*.5});heal(w,ty-.1,6,Math.max(1.5,to-ty-.1),.34)});
  // flag
  const fl=S.group({x:540,y:700,z:56});fl.add(S.paper(G.rect(-96,-60,192,120),{color:'#1f63a8',to:'#174d86',lift:16,thick:3,rough:.6,paint:c=>{c.fillStyle='#f6c930';c.fillRect(-40,-62,26,124);c.fillRect(-98,-13,196,26)}}));fl.from(tw-.12,{y:'-=150',rot:-24},.55,'back').sway({rot:3,period:3}).exit(ty-.2,{y:'-=190',rot:16},.35,'in');S.sfx(tw-.1,'flip',.4);
  const nt=['0.5%','3%'].map((x,i)=>S.tag(x,{x:C[i].x,y:C[i].y+RO+8,s:.52,size:88,color:i?mix(GO,PS,.42):PS,z:60,lift:16,thick:4}));nt.forEach((n,i)=>{tags[i].to(tm-.15+i*.1,{flip:88},.2,'in');tags[i].t1=tm+.05+i*.1;n.from(tm+.05+i*.1,{flip:-88},.24,'out').to(tm+.3+i*.1,{s:.66},.2,'out').to(tm+.55+i*.1,{s:.52},.4,'soft')});S.sfx(tm,'flip',.5);S.ntags=nt;
  s3.exit(t0-.1,{y:'+=560',rot:60,a:.6},.5,'in');
  label('No apical lesion, ~6 years',ty-.02,B.b6.t0-.15);
  const d=Math.max(1.1,tg-ty+.55),e=u=>E.sine(u)*P5[0];for(const a of a5)a.set(-1,{reveal:0}).to(ty,{reveal:1},d,u=>clamp(e(u)/P5[1]));top5.set(-1,{reveal:0}).to(ty,{reveal:1},d,u=>clamp((e(u)-P5[1])/(P5[0]-P5[1])));S.sfx(ty,'slide',.7);
  const n5=[big('74%',0),big('64%',1,{color:mix(GO,PS,.3)})];n5[0].from(ty+d-.35,{y:'+=70',a:0},.5,'back');n5[1].from(ty+d-.5,{y:'+=70',a:0},.5,'back');S.sfx(ty+d-.3,'thud',.5);n5.forEach((n,i)=>n.exit(B.b6.t0-.2+i*.05,{y:'+=90',a:0},.3,'in'));
  // the slice leans to the weak side, then it too goes dull and comes loose
  const u=Math.max(to-.2,ty+d-.05);s5.set(-1,{x:q5.x,y:q5.y,rot:q5.rot+360});s5.show(u);top5.t1=u+.02;s5.p.bright.to(u,{a:1},.3);s5.to(u,{s:1.3,x:'+=14'},.35,'back');n5[0].to(u+.05,{s:1.12},.22,'out').to(u+.35,{s:1},.4,'soft');S.sfx(u,'pop',.5);
  s5.to(tq-.25,{x:MID.x,y:MID.y,rot:-180,s:1.42},.8,'soft');S.sfx(tq-.2,'snip',.6);s5.p.dull.to(tq+.1,{a:1},.45);s5.sway({rot:5,y:7,x:3,period:3.4});
  s5.exit(B.b6.t0-.12,{y:'-=520',rot:-140},.5,'in');
  a5.forEach(a=>a.t1=B.b6.t0+.3);
 }

 if(require('fs').existsSync(__dirname+'/scene2.js'))require('./scene2.js')(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font},{clip,flip,molar,lesion,jaw,side,ring,w5,C,RO,RI,wet,slice,PS,PS2,GO,GO2,GLASS,BRIGHT,DULL,take,outline,arc,P3,P5});
};
