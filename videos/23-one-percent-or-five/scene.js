// 1% or 5%? One molar cut down the middle carries the comparison: weaker solution on the left half, stronger on the right.
// In the lab the strongest bottle wins a rosette. In the trials the difference comes loose as a slice that never finds a home,
// and in the guideline the rosette finds no single bottle to settle on.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
 const B=S.B,at=S.at.bind(S),R=Math.PI/180,W=1080;
 S.world('house');{const n=S.nodes.length;S.dust({n:12});S.nodes.slice(n).forEach(q=>{q.k.z=[{t:-1e9,d:0,a:-260,b:-260,e:E.lin}]})}
 // keep anything that bleeds into the ground dark right up to the wavy edge
 S.dyn(c=>{c.fillStyle='rgba(22,32,54,.86)';c.fillRect(0,1420,W,24)},{hud:true,order:45}).sub=true;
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
 // the part of a shape on one side of a vertical cut
 const cutX=(shape,x0,d)=>(typeof shape==='string'?G.svg(shape):shape).map(p=>{const o=[],n=p.length,inn=q=>d<0?q[0]<=x0:q[0]>=x0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],A=inn(a),C=inn(b);if(A)o.push(a);if(A!==C)o.push([x0,a[1]+(b[1]-a[1])*(x0-a[0])/(b[0]-a[0])])}return o}).filter(p=>p.length>2);
 // the part of a shape above (d<0) or below (d>0) a level line
 const cutY=(s,y0,d)=>{const sw=q=>q.map(p=>p.map(([x,y])=>[y,x]));return sw(cutX(sw(s),y0,d))};
 // coin flip between two faces
 const flip=(a,b,t,d=.56,dir=1)=>{if(a){for(const n of[a].flat()){n.to(t,{flip:88*dir},d/2,'in');n.t1=t+d/2}}if(b)b.from(t+d/2,{flip:-88*dir},d/2,'out');S.sfx(t+d*.3,'flip',.5)};
 const outline=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
 const leaves=n=>n.kids?n.kids.flatMap(leaves):[n];
 // many small icons share one baked sheet
 const share=(proto,n)=>{n.bake=()=>proto.bake();return n};

 // ---------- lower molar with an open access, ready for irrigation (tooth coordinates of the kit) ----------
 const openOuter=D.lowerMolar.replace('C-34 -290 -14 -300 12 -300 C40 -298 54 -280 74 -264','L-46 -128 L58 -128 L74 -264'),
  openDentin=D.lowerMolarDentin.replace('C-30 -230 -8 -238 14 -238 C38 -236 54 -220 74 -208','L-45 -128 L57 -128 L74 -208'),
  wet=D.lowerMolarPulp.replace('C-82 -142 -74 -128 -58 -122 C-34 -128 34 -130 58 -124 C74 -130 82 -142 96 -156','C-82 -142 -74 -130 -46 -126 L-49 -190 L64 -190 L58 -126 C74 -130 82 -142 96 -156');
 const wetIn=G.offset(G.svg(wet),-5);
 const backCrown='M-66 -258 C-34 -286 -14 -296 12 -296 C40 -294 62 -276 90 -252 L84 -96 L-70 -96Z';
 const molar=(o={})=>{const g=S.group({x:0,y:0,...o}),p={},cut=o.cut,q=s=>cut?cutX(s,o.x0??5,cut):s;
  p.back=S.paper(q(backCrown),{color:mix('dentin','pdl',.34),to:mix('dentin','pdl',.62),lift:o.lift||14,thick:0,rim:0});
  p.outer=S.paper(q(openOuter),{color:'enamel',to:mix('enamel','dentin',.28),lift:o.lift||14,thick:4,rough:cut?.7:1.4,paint:c=>{c.fillStyle=mix('dentin','marrow',.42);c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.lineTo(260,420);c.lineTo(-260,420);c.fill()}});
  p.dentin=S.paper(q(openDentin),{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1,rough:cut?.6:1.4});
  p.canal=S.paper(q(D.lowerMolarPulp),{color:o.canal||'pdl',to:mix(o.canal||'pdl','ink',.3),lift:0,thick:0,rim:-1,rough:cut?.5:1.4});
  g.add(p.back,p.outer,p.dentin,p.canal);g.parts=p;return g};
 const lesion=(x,y,r,o={})=>S.paper(G.blob(x,y,r,r*.92,{seed:3,amp:.13}),{color:'red',to:'pulp',lift:3,thick:2,rim:.6,paint:c=>{c.fillStyle='rgba(120,24,30,.30)';for(let i=0;i<9;i++){const a=i*2.4,q=r*(.25+.07*i);c.beginPath();c.ellipse(x+Math.cos(a)*q,y+Math.sin(a)*q,r*.10,r*.07,a,0,7);c.fill()}},...o});
 // jaw with the open molar in the middle
 const jaw=o=>{const g=K.jaw(S,{middle:'gap',...o}),so=S.paper([G.offset(G.svg(D.lowerMolar),9)[0].map(([a,b])=>[a,Math.max(b,26)])],{color:'pdl',lift:0,thick:0,rim:0,rough:.6,shadow:0}),l=[lesion(-105,o.ly||346,o.lr||62),lesion(117,o.ly||346,(o.lr||62)-4)],t=molar({canal:o.canal});
  g.add(...l,so,t);const k=g.kids,q=k.splice(k.length-4,3);k.splice(1,0,...q);g.les=l;g.tooth=t;return g};
 // the bottle of irrigant, base at y 150, cap top at y -246
 const bottleD='M-34 -200 L34 -200 L34 -160 C36 -132 96 -128 96 -84 L96 138 C96 146 92 150 84 150 L-84 150 C-92 150 -96 146 -96 138 L-96 -84 C-96 -128 -36 -132 -34 -160Z';
 const bottle=(c,c2,o={})=>{const g=S.group({x:0,y:0,...o}),w=Math.max(measure(o.txt||'',86,700),1);
  g.body=S.paper(bottleD,{color:'#f9f5ea',to:'#c6cfda',lift:20,thick:6,paint:q=>{q.fillStyle='rgba(120,140,170,.20)';q.fillRect(58,-140,40,300);q.fillStyle='rgba(255,255,255,.75)';q.beginPath();q.roundRect(-82,-86,12,214,6);q.fill()}});
  g.cap=S.paper(G.rrect(-48,-246,96,60,10),{color:o.cap||'blue2',to:'navy2',lift:9,thick:4,paint:q=>{q.fillStyle='rgba(255,255,255,.18)';for(let k=-42;k<48;k+=13)q.fillRect(k,-250,4,68)}});
  g.lab=S.paper(G.rect(-97,-62,194,156),{color:c,to:c2,lift:1,thick:0,rim:.6,rough:.4,paint:q=>{if(o.txt){q.fillStyle=PAL.night;q.font=font(w>150?66:86,700);q.textAlign='center';q.fillText(o.txt,0,46)}else{q.save();q.translate(0,20);q.scale(.30,.30);outline(q,G.svg(D.drop)[0]);q.fillStyle='rgba(20,33,63,.62)';q.fill();q.restore()}}});
  g.add(g.body,g.cap,g.lab);return g};
 // winner's rosette, centre at 0,0
 const rosette=(o={})=>{const g=S.group({x:0,y:0,...o});
  g.add(S.paper('M-34 20 L4 34 L-22 142 L-40 116 L-66 128Z',{color:'blue2',to:'blue',lift:10,thick:3}),S.paper('M34 20 L-4 34 L22 142 L40 116 L66 128Z',{color:'blue2',to:'blue',lift:10,thick:3}),
   S.paper(G.star(0,0,60,74,18),{color:'#f8d774',to:'gold2',lift:14,thick:5}),S.paper(G.ellipse(0,0,47),{color:'blue',to:'navy2',lift:3,thick:2}),S.paper(G.star(0,1,15,35,5),{color:'cream',to:'gold',lift:3,thick:2}));return g};

 // =====================================================================================================
 // b1  one molar, cut down the middle: the weaker solution on one half, the stronger on the other
 // =====================================================================================================
 const X1=[283,797];
 const DY=962,DR=398,HY=936,HS=.92;
 const semi=(r,d)=>[[...Array(61)].map((_,k)=>{const a=(90+k*3)*R;return[(d<0?1:-1)*r*Math.cos(a),r*Math.sin(a)]})];
 const half=side.map((s,i)=>{const g=S.group({x:540,y:DY,z:0});
  g.add(S.paper(semi(DR,s.d),{color:GLASS,to:'sky',lift:30,thick:9,rough:.6}),
   S.paper(G.tf(semi(DR-25,s.d),{x:s.d*6}),{color:s.c,to:s.c2,lift:0,thick:0,rim:-1.6,rough:.5,paint:c=>{for(let k=0;k<4;k++){c.strokeStyle=`rgba(255,255,255,${.34-.06*k})`;c.lineWidth=7-k*1.2;c.beginPath();if(i)c.arc(0,0,350-k*17,(22+k*6)*R,(52-k*2)*R);else c.arc(0,0,350-k*17,(198+k*5)*R,(236-k*2)*R);c.stroke()}}}));
  // bubbles climb through the fluid behind the tooth
  g.add(S.dyn((c,t)=>{const q=rng(11+i*7);for(let k=0;k<15;k++){const x=s.d*(60+q()*300),sp=46+q()*60,r0=4+q()*9,y=330-((t*sp+q()*660)%660);if(x*x+y*y>345*345)continue;c.globalAlpha=clamp((330-y)/90)*clamp((y+330)/90)*.75;c.strokeStyle='#fffdf0';c.lineWidth=3;c.beginPath();c.arc(x+6*Math.sin(t*1.8+k),y,r0,0,7);c.stroke();c.beginPath();c.arc(x+6*Math.sin(t*1.8+k),y,r0*.6,-2.6,-1.4);c.stroke()}}));
  g.num=S.text(i?'5%':'1%',{x:s.d*253,y:-58,size:142,color:'navy',lift:7,thick:3});g.add(g.num);
  const T=molar({y:HY-DY,s:HS,lift:20,cut:s.d}),L=lesion(i?117:-105,342,64);T.add(L);T.kids.unshift(T.kids.pop());
  // fluid runs down the canal first, then the level comes up in the access
  const wh=cutX(wetIn,5,s.d);g.fill=S.paper(cutY(wh,-126,1),{color:s.c,to:mix(s.c,s.c2,.7),lift:0,thick:0,rim:-.8,rough:.3,dir:'down'});g.lvl=S.paper(cutY(cutY(wh,-120,-1),-172,1),{color:mix(s.c,'#ffffff',.3),to:s.c,lift:0,thick:0,rim:.6,rough:.3,dir:'up'});T.add(g.lvl,g.fill);
  g.add(T);g.T=T;g.L=L;return g});
 const syr=side.map((s,i)=>{const g=K.syringe(S,{x:540+s.d*17,y:HY-146*HS,s:.78,rot:s.d*49,fluid:s.c,z:30});g.parts.barrel.o.color='#eef4fc';g.parts.fluid.o.to=s.c2;return g});
 {const t0=-.46,tS=at('b1','stronger'),tY=at('b1','hypochlorite'),tR=at('b1','heals'),tT=at('b1','teeth'),tX=B.b2.t0-.26;
  half.forEach((g,i)=>{const d=side[i].d;
   // the two halves close on each other like a book and click shut
   g.from(t0,{x:`+=${d*230}`,y:'+=50',rot:d*14},1.0,'soft');g.sway({y:3,period:5.2});
   g.num.from(t0+.25,{s:.4},.7,'back').sway({rot:1.4,period:3.6,phase:i*.4});
   syr[i].from(t0+.18+i*.08,{x:`+=${d*300}`,y:'-=260'},.95,'out').sway({y:3,rot:.5,period:4,phase:i*.5});
   syr[i].parts.plunger.to(tS-.45,{y:'+=80'},1.9,'sine');syr[i].parts.fluid.to(tS-.45,{wipe:.68},1.9,'sine');
   const dr=S.paper(G.tf(G.svg(D.drop),{s:.17}),{x:540+d*24,y:HY-128*HS,color:side[i].c,to:side[i].c2,lift:8,thick:1,z:32});
   dr.from(tS-.12,{s:.2,y:'-=16'},.22,'out').to(tS+.12,{y:'+=56'},.24,'in');dr.t1=tS+.36;
   g.fill.set(-1,{wipe:0}).to(tS+.28,{wipe:1},.9,'io');g.lvl.set(-1,{wipe:0}).to(tS+.85,{wipe:1},.5,'io')});
  S.sfx(.18,'thud',.4);S.sfx(tS+.24,'drop',.7);S.sfx(tR,'pop',.4);
  // the strong side swells as if it will win, then settles back level
  half[1].to(tY-.06,{s:1.045},.3,'back').to(tY+.34,{s:1},.42,'io');half[1].num.to(tY-.06,{s:1.14},.3,'back').to(tY+.4,{s:1},.4,'io');
  // "heals more": both lesions beat together and stay the same size
  half.forEach(g=>{g.L.to(tR-.05,{s:1.32},.2,'out').to(tR+.17,{s:1},.45,'soft').to(tT-.05,{s:1.32},.2,'out').to(tT+.17,{s:1},.45,'soft')});
  // the tooth comes apart along the cut
  syr.forEach((g,i)=>g.exit(tX-.2,{x:`+=${side[i].d*260}`,y:'-=420'},.36,'in'));S.sfx(tX,'tear',.5);
  half.forEach((g,i)=>{const d=side[i].d;g.to(tX,{x:X1[i]-d*40,y:1070,s:.62,rot:d*7},.4,'in').to(tX+.1,{flip:88},.3,'in');g.t1=tX+.4});S.tX=tX;
  S.coverAt=tR-.3;S.coverCam={s:1.1,x:0,y:86};
 }

 // =====================================================================================================
 // b2  the lab bench: two bottles, two dishes, two slices of beef
 // =====================================================================================================
 const Y2=1132,R2=236,XB=[262,808];
 const steakR=(a,m)=>{const b=156*(1+.10*Math.sin(a*2+.6)+.07*Math.sin(a*3+2.1)+.04*Math.sin(a*5)),n=7,e=.58+.14*Math.sin(a*2+1.2)+.08*Math.sin(3*a),k=Math.min(1,m*3);return b*(1-e*m)-k*(24-8*m)*Math.abs(Math.sin((a*n)/2+.5))};
 const steak=(m)=>[[...Array(200)].map((_,i)=>{const a=i/200*2*Math.PI,r=steakR(a,m);return[Math.cos(a)*r*1.16,Math.sin(a)*r*.92]})];
 const beef=(seed)=>{const o={color:'#d24b46',to:'#a52f34',lift:12,thick:22,rim:1.2,seed,paint:c=>{
    c.lineCap='round';c.save();c.scale(1.18,1.2);c.strokeStyle='rgba(252,230,212,.88)';for(const[x0,y0,x1,y1,x2,y2,w]of[[-96,-34,-50,-70,-8,-40,8],[-70,24,-20,-8,30,-26,9],[-34,62,14,26,66,30,8],[36,-64,58,-36,104,-30,7],[52,8,82,2,112,20,6],[-110,14,-92,30,-84,54,6],[-14,-86,4,-66,28,-70,6]]){c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1,y1,x2,y2);c.stroke()}c.restore()}},
   n=S.paper(steak(0),{...o}),cache={};n.bakeAt=m=>{const i=Math.round(clamp(m)*26);if(cache[i])return cache[i];const q=take(S.paper(steak(i/26),{...o}));return cache[i]=q.bake()};return n};
 const face2=side.map((s,i)=>{const g=S.group({x:X1[i],y:Y2,z:6,sy:.6});
  g.wall=S.paper(G.ellipse(0,0,R2),{y:58,color:'#7f9cc6',to:'#3f62a0',lift:26,thick:6});
  g.rim=S.paper(G.ellipse(0,0,R2),{color:GLASS,to:'#a9c4ea',lift:0,thick:3});
  g.well=S.paper(G.ellipse(0,0,R2-20),{color:'#5d7fb4',to:'#8fb0dc',lift:0,thick:0,rim:-1.6});
  g.pool=S.paper(G.ellipse(0,0,R2-24),{color:s.c,to:s.c2,lift:0,thick:0,rim:.8,rough:.8,paint:c=>{c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=8;c.beginPath();c.arc(0,0,R2-50,112*R,160*R);c.stroke();c.lineWidth=5;c.beginPath();c.arc(0,0,R2-68,122*R,148*R);c.stroke()}});
  g.beef=beef(5);g.add(g.wall,g.rim,g.well,g.pool);
  // rings spread through the fluid while the meat dissolves
  const t1=at('b2','dissolve');g.add(S.dyn((c,t)=>{const p=t-t1;if(p<0||p>3.4)return;for(let k=0;k<3;k++){const u=((p/1.3-k*.33)%1+1)%1;if(p/1.3<k*.33)continue;c.strokeStyle=`rgba(255,255,255,${(.6*(1-u)*(i?1:.5)*clamp((3.4-p)/.5)).toFixed(3)})`;c.lineWidth=6;c.beginPath();c.ellipse(0,0,96+108*u,90+114*u,0,0,7);c.stroke()}}));
  g.add(g.beef);
  // a thin film of fluid over the meat, so it lies in the dish and not on it
  g.film=S.paper(G.ellipse(0,0,R2-24),{color:s.c,to:s.c2,lift:0,thick:0,rim:0,shadow:0,a:0,tex:.2});g.add(g.film);return g});
 const bench=S.group({x:0,y:0,z:-60});
 bench.add(S.paper([[[-90,1010],[1170,1010],[1170,1560],[-90,1560]]],{color:'#3d62a0',to:'#1e3260',lift:34,thick:2,rough:1,paint:c=>{c.strokeStyle='rgba(255,255,255,.10)';c.lineWidth=3;for(let k=-7;k<=7;k++){c.beginPath();c.moveTo(540+k*92,1010);c.lineTo(540+k*190,1560);c.stroke()}for(const y of[1052,1112,1196,1310]){c.beginPath();c.moveTo(-90,y);c.lineTo(1170,y);c.stroke()}}}),
  S.paper(G.rect(-90,1000,1260,16),{color:'#8fb3e6',to:'#5f86c4',lift:6,thick:3,rough:.8}));
 const btl=side.map((s,i)=>bottle(s.c,s.c2,{x:XB[i],y:882,z:-20,s:1.08,py:150,txt:i?'5%':'1%',cap:i?'blue':'blue2'}));
 {const t0=B.b2.t0,tst=at('b2','stronger'),tso=at('b2','solutions'),td=at('b2','dissolve'),tm=at('b2','muscle'),tw=at('b2','strongest'),tb=at('b2','bottle'),tl=at('b2','logical'),t9=B.b3.t0;
  bench.from(S.tX+.02,{y:'+=520'},.6,'soft').exit(t9-.1,{y:'+=560'},.45,'in');S.sfx(S.tX+.1,'slide',.4);
  face2.forEach((g,i)=>{const u=S.tX+.36+i*.09;g.from(u,{flip:-88,y:'-=110'},.4,'out');
   g.beef.from(u+.34,{y:'-=620',rot:side[i].d*-34},.46,'bounce').sfx(u+.6,'thud',.45);
   g.pool.from(tso-.12,{s:.3,a:0},.6,'out');g.film.to(tso+.1,{a:.24},.5)});
  const lab=S.tag('LAB',{x:535,y:676,size:48,color:'navy',z:40}).from(t0+.35,{y:'-=150',rot:-14},.55,'back');lab.sway({rot:2.4,period:4}).exit(t9-.3,{y:'-=180'},.3,'in');
  btl.forEach((g,i)=>g.from(tst-.42+i*.14,{x:`+=${side[i].d*430}`,rot:side[i].d*16},.62,'back'));S.sfx(tst-.2,'slide',.5);S.sfx(tso,'drop',.5);
  // dissolving: strong eats most of the slice, weak only nibbles (schematic)
  face2[1].beef.to(td-.05,{m:1},2.0,'sine');face2[0].beef.to(td-.05,{m:.2},2.0,'sine');S.sfx(td,'drop',.4);
  face2.forEach((g,i)=>g.beef.sway({rot:i?3:1.4,x:i?4:2,period:2.6,phase:i*.3}));
  [[1,16],[0,3]].forEach(([i,n])=>{const r=rng(17+i);for(let k=0;k<n;k++){const a=(k/n+r()*.05)*2*Math.PI+(i?0:.8),u=td+.15+k/n*1.45,q=S.paper(G.blob(0,0,12+r()*11,9+r()*8,{seed:k+3,amp:.25}),{x:Math.cos(a)*126,y:Math.sin(a)*96,color:'#d24b46',to:'#a52f34',lift:4,thick:4});face2[i].add(q);q.from(u,{s:.3,a:0},.15,'out').to(u,{x:Math.cos(a)*(172+r()*22),y:Math.sin(a)*(160+r()*20),rot:r()*300-150},1.3,'out').to(u+.7,{s:.3,a:0},1.0,'in');q.t1=u+1.75}});
  // the favorite: sunburst, rosette, a hop. The weak side falls back into shade
  const sun=S.paper(G.star(0,0,196,330,18),{x:XB[1],y:852,z:-40,color:'#ffd35c',to:'gold2',lift:16,thick:4,px:0,py:0});sun.from(tw-.12,{s:.1,rot:-50},.6,'back').to(tw+.5,{rot:24},3,'lin').exit(t9-.16,{s:.1,rot:60},.3,'in');
  leaves(face2[0]).concat(leaves(btl[0])).forEach(n=>{if(n.bake&&n!==face2[0].film)n.to(tw-.05,{shade:.3},.5)});face2[0].beef.to(tw-.05,{a:.8},.5);
  btl[1].to(tw-.1,{y:'-=34',s:1.17},.22,'out').to(tw+.12,{y:'+=26'},.4,'bounce').to(tb-.04,{rot:-6},.2,'out').to(tb+.16,{rot:5},.24,'sine').to(tb+.4,{rot:0},.4,'soft');btl[0].to(tw-.05,{s:1.0,y:'-=8'},.5);
  face2[1].to(tw-.08,{s:1.05},.5,'back');face2[0].to(tw-.08,{s:.95},.6,'io');S.sfx(tw,'pop',.5);
  const ro=rosette({x:66,y:-138,s:.72,rot:8});btl[1].add(ro);ro.from(tb-.05,{y:'-=330',rot:-60,s:1.4},.42,'in').to(tb+.37,{s:.62},.08,'out').to(tb+.45,{s:.72},.35,'spring').sway({rot:4,period:2.4});S.sfx(tb+.36,'tap',.6);
  btl[1].to(tl-.05,{y:'-=22'},.18,'out').to(tl+.13,{y:'+=22'},.35,'bounce');
  btl.forEach((g,i)=>g.exit(t9-.3+i*.05,{x:`+=${side[i].d*560}`,rot:side[i].d*22},.38,'in'));
 }
 S.cam.to(at('b2','dissolve')-.4,{s:1.05,y:18},1.6,'sine').to(at('b2','strongest')-.3,{s:1.05,x:26,y:-6},1.0,'io').to(B.b3.t0-.3,{s:1,x:0,y:0},.8,'io');

 // =====================================================================================================
 // b3  back to patients: the rims become gauges
 // =====================================================================================================
 const C=[{x:252,y:900},{x:828,y:900}],RO=213,RI=149,RM=(RO+RI)/2;
 const tags=side.map((s,i)=>S.tag(i?'5%':'1%',{x:C[i].x,y:C[i].y+RO+8,s:.52,size:78,color:i?'gold':PS,z:60,lift:16,thick:4}));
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
  [1,0].forEach((i,k)=>{const u=B.b3.t0-.1+k*.14,x0=C[i].x+side[i].d*2;face2[i].to(u,{x:x0,y:C[i].y+62,sy:.95,s:.95},.3,'in');flip(face2[i],ring[i],u,.62);
   tags[i].set(-1,{x:x0,y:C[i].y+62+(RO+8)*1.09,s:.66}).from(u+.31,{flip:-88},.31,'out').to(th-.55,{x:C[i].x,y:C[i].y+RO+8,s:.52},.6,'io');
   ring[i].set(-1,{x:x0,y:C[i].y+62,s:1.09}).to(th-.55,{x:C[i].x,y:C[i].y,s:1},.6,'io')});
  // randomized: necrotic molars drop in at the top and are dealt left and right in no order, the same number to each side
  {const deal=[1,0,0,1,0,1,1,0,1,1,0,0,1,0],n=deal.length,ta=Math.max(B.b3.t0+.32,tr-.75),dt=clamp((ty-.75-ta)/n,.06,.15),Q=.17;
   const pO=take(S.paper(D.lowerMolar,{color:'enamel',to:'dentin',lift:14,thick:8,px:0,py:0,res:.5})),pP=take(S.paper(D.lowerMolarPulp,{color:'pdl',to:'#2c1711',lift:0,thick:0,rim:0,px:0,py:0,res:.5}));
   const chute=S.group({x:540,y:716,z:52});chute.add(S.paper('M0 -58 C16 -20 62 30 104 52 L-104 52 C-62 30 -16 -20 0 -58Z',{color:'blue2',to:'navy2',lift:16,thick:5}));chute.from(B.b3.t0+.1,{y:'-=190'},.45,'back').exit(ta+n*dt+.28,{y:'-=190'},.3,'in');
   const r=rng(77);deal.forEach((i,k)=>{const u=ta+k*dt,d=side[i].d,x1=C[i].x+d*2,g=S.group({x:540+(r()-.5)*24,y:640,z:50,s:Q});g.add(share(pO,S.paper(D.lowerMolar,{...pO.o})),share(pP,S.paper(D.lowerMolarPulp,{...pP.o})));
    g.show(u).set(u-.001,{y:470}).to(u,{y:634},.2,'in').to(u+.2,{x:x1+(r()-.5)*60},.46,'lin').to(u+.2,{y:612-r()*30},.14,'out').to(u+.34,{y:C[i].y+50},.32,'in').to(u,{rot:d*(200+r()*160)},.66,'sine').to(u+.5,{s:Q*.5,a:0},.16,'in');g.t1=u+.67;
    if(k%2===0)S.sfx(u+.2,'tap',.25)});
   // each window takes its teeth in with a small bounce
   deal.forEach((i,k)=>{const u=ta+k*dt+.6;w3[i].to(u,{s:1.05},.05,'out').to(u+.05,{s:1},.1,'sine')})}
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
  // "higher": the strong side rides up, until the gap turns out not to be significant
  {const up=at('b3','higher'),dn=at('b4','significant');[[ring[1],-32],[tags[1],-32],[n3[1],-32],[s3,-32],[ring[0],8],[tags[0],8],[n3[0],8]].forEach(([n,dy])=>{n.to(up-.06,{y:`${dy<0?'-':'+'}=${Math.abs(dy)}`},.5,'back');if(n!==s3)n.to(dn-.02,{y:`${dy<0?'+':'-'}=${Math.abs(dy)}`},.55,'bounce')});S.sfx(dn+.2,'thud',.3)}
  n3.forEach((n,i)=>n.exit(at('b4','small')-.35+i*.06,{y:'+=90',a:0},.32,'in'));
 }

 // =====================================================================================================
 // b4  the gap comes loose; count the teeth behind it
 // =====================================================================================================
 // 43 teeth a side is the only split of 86 that gives 72.1% (31) and 81.4% (35)
 const CX=[242,838],CY=886,PX=67,PYY=71;
 const cells=[];for(let r=0;r<7;r++)for(let q=0,n=r===6?7:6;q<n;q++)cells.push([(q-(n-1)/2)*(r===6?60:PX),(r-3)*PYY]);
 const mini=(c,to)=>take(S.paper(D.mini,{color:c,to,lift:6,thick:4,res:1.3,px:0,py:0}));
 const pBase=mini('#5d7096','#465880'),pL=mini(PS,PS2),pG=mini(GO,GO2),pX=mini(BRIGHT,GO);
 const one=(p,o)=>share(p,S.paper(D.mini,{...p.o,...o}));
 const crowd=(i,lit,t,tl)=>{const g=S.group({x:CX[i],y:CY,z:12});g.extra=[];const r=rng(40+i);
  cells.forEach(([x,y],k)=>{const rot=(r()-.5)*9,m=S.group({x,y,rot});m.add(one(pBase,{s:.53}));m.from(t+r()*.34,{x:x*.1,y:y*.1-30,s:.1,rot:rot+(r()-.5)*220},.52,'back');
   if(k<lit){const ex=k>=31,q=one(ex?pX:i?pG:pL,{s:.53});q.from(tl+k*.014,{s:.08},.34,'back');m.add(q);if(ex)g.extra.push(m)}g.add(m)});return g};
 {const tg=at('b4','gap'),ts=at('b4','significant'),tm=at('b4','small'),tt=at('b4','trial'),tr=at('b4','real'),tb=at('b4','benefit'),t9=B.b5.t0;
  s3.to(tg-.1,{x:MID.x,y:MID.y,rot:0,s:1.5},.75,'soft');S.sfx(tg-.1,'snip',.6);
  s3.sway({rot:6,y:8,x:3,period:3.2});
  s3.p.dull.to(ts-.05,{a:1},.4);S.sfx(ts,'tick',.5);
  // the rings turn edge-on and the teeth they stand for tumble out
  ring.forEach((g,i)=>{const u=tm-.34+i*.08;g.to(u,{flip:88},.28,'in').set(u+.29,{a:0});for(const n of[w3[i],...(i?[a3[1]]:[a3[0]])])n.t1=u+.3;tags[i].to(u,{x:CX[i],y:1170,s:.6},.55,'io')});top3.t1=Math.min(top3.t1,tm);S.sfx(tm-.3,'flip',.5);
  const c4=[crowd(0,31,tm-.08,tm+.5),crowd(1,35,tm-.02,tm+.56)];S.sfx(tm,'whoosh',.4);
  const n=S.text('86 molars',{x:540,y:1268,size:104,color:'enamel',z:60,lift:12,thick:3}).from(tt-.06,{y:'+=90',a:0},.5,'back').exit(t9-.12,{y:'+=80',a:0},.28,'in');S.sfx(tt,'thud',.6);
  // a real benefit stays possible: the slice glows and leans to the few extra teeth on the strong side, without attaching
  s3.p.dull.to(tr-.1,{a:.15},.45);const gl=S.glow({x:0,y:0,r:170,color:'gold',a:0});s3.add(gl);s3.kids.unshift(s3.kids.pop());gl.to(tr-.1,{a:.95},.45);
  s3.to(tr-.1,{x:592,y:978,rot:-24,s:1.4},.6,'io').to(tb+.3,{x:544,y:MID.y,rot:0,s:1.5},.8,'io');gl.to(tb+.35,{a:.25},.6);
  c4[1].extra.forEach((q,k)=>q.to(tr-.02+k*.07,{y:'-=16',s:1.24},.2,'out').to(tr+.2+k*.07,{y:'+=16'},.36,'bounce').to(tb+.3+k*.05,{s:1},.4,'io'));S.sfx(tr,'pop',.4);
  c4.forEach((g,i)=>g.exit(t9-.12+i*.08,{x:C[i].x,y:C[i].y,s:.12},.36,'in'));
 }

 // =====================================================================================================
 // b5  the Swedish trial: milder strengths, six years, and the gap leans the other way
 // =====================================================================================================
 const w5=side.map((s,i)=>{const w=win(i);ring[i].add(w);ring[i].kids.splice(3,0,ring[i].kids.pop());return w});
 const lo=lerp,a5=[arc(0,0,P5[1]),arc(1,0,P5[1],{color:mix(GO,PS,.42),to:mix(GO2,PS2,.42)})],top5=arc(0,P5[1],P5[0]);ring[0].add(a5[0],top5);ring[1].add(a5[1]);
 const s5=slice(P5[1],P5[0]),q5=seat(0,(P5[0]+P5[1])/2);
 {const t0=B.b5.t0,tw=at('b5','swedish'),tm=at('b5','milder'),ty=at('b5','years'),tg=at('b5','gap'),to=at('b5','other'),tq=at('b5','significant'),te=at('b5','either');
  ring.forEach((g,i)=>{const u=t0+.12+i*.12;g.set(u-.01,{a:1}).to(u,{flip:0},.34,'out');S.sfx(u,'flip',.4)});
  w5.forEach((w,i)=>{w.show(t0-.1);w.j.set(-1,{s:zoomTo.s,x:zoomTo.x,y:zoomTo.y});w.j.sway({y:2,rot:.4,period:6,phase:i*.5});heal(w,ty-.1,6,Math.max(1.5,to-ty-.1),.34)});
  // flag
  const fl=S.group({x:540,y:700,z:56});fl.add(S.paper(G.rect(-96,-60,192,120),{color:'#1f63a8',to:'#174d86',lift:16,thick:3,rough:.6,paint:c=>{c.fillStyle='#f6c930';c.fillRect(-40,-62,26,124);c.fillRect(-98,-13,196,26)}}));fl.from(tw-.12,{y:'-=150',rot:-24},.55,'back').sway({rot:3,period:3}).exit(ty-.2,{y:'-=190',rot:16},.35,'in');S.sfx(tw-.1,'flip',.4);
  const nt=['0.5%','3%'].map((x,i)=>S.tag(x,{x:C[i].x,y:C[i].y+RO+8,s:.52,size:88,color:i?mix(GO,PS,.42):PS,z:60,lift:16,thick:4}));nt.forEach((n,i)=>{tags[i].to(t0+.08+i*.12,{x:C[i].x,y:C[i].y+RO+8,s:.52},.5,'io').to(tm-.15+i*.1,{flip:88},.2,'in');tags[i].t1=tm+.05+i*.1;n.from(tm+.05+i*.1,{flip:-88},.24,'out').to(tm+.3+i*.1,{s:.66},.2,'out').to(tm+.55+i*.1,{s:.52},.4,'soft')});S.sfx(tm,'flip',.5);S.ntags=nt;
  s3.exit(t0-.1,{y:'+=560',rot:60,a:.6},.5,'in');
  label('No apical lesion, ~6 years',ty-.02,B.b6.t0-.15);
  const d=Math.max(1.1,tg-ty+.55),e=u=>E.sine(u)*P5[0];for(const a of a5)a.set(-1,{reveal:0}).to(ty,{reveal:1},d,u=>clamp(e(u)/P5[1]));top5.set(-1,{reveal:0}).to(ty,{reveal:1},d,u=>clamp((e(u)-P5[1])/(P5[0]-P5[1])));S.sfx(ty,'slide',.7);
  const n5=[big('74%',0),big('64%',1,{color:mix(GO,PS,.3)})];n5[0].from(ty+d-.35,{y:'+=70',a:0},.5,'back');n5[1].from(ty+d-.5,{y:'+=70',a:0},.5,'back');S.sfx(ty+d-.3,'thud',.5);n5.forEach((n,i)=>n.exit(B.b6.t0-.2+i*.05,{y:'+=90',a:0},.3,'in'));
  // the slice leans to the weak side, then it too goes dull and comes loose
  const u=Math.max(to-.2,ty+d-.05);s5.set(-1,{x:q5.x,y:q5.y,rot:q5.rot+360});s5.show(u);top5.t1=u+.02;s5.p.bright.to(u,{a:1},.3);s5.to(u,{s:1.3,x:'+=14'},.35,'back');n5[0].to(u+.05,{s:1.12},.22,'out').to(u+.35,{s:1},.4,'soft');S.sfx(u,'pop',.5);
  s5.to(tq-.25,{x:MID.x,y:MID.y,rot:-180,s:1.42},.8,'soft');S.sfx(tq-.2,'snip',.6);s5.p.dull.to(tq+.1,{a:1},.45);s5.sway({rot:5,y:7,x:3,period:3.4});
  // the other side rides up this time, and settles just the same
  [[ring[0],-32],[nt[0],-32],[n5[0],-32],[s5,-32],[ring[1],8],[nt[1],8],[n5[1],8]].forEach(([n,dy])=>{n.to(u+.02,{y:`${dy<0?'-':'+'}=${Math.abs(dy)}`},.55,'back');if(n!==s5)n.to(tq-.12,{y:`${dy<0?'+':'-'}=${Math.abs(dy)}`},.55,'bounce')});S.sfx(tq+.1,'thud',.3);
  // milder strengths: a drop of each lands in its window
  side.forEach((s,i)=>{const c=i?mix(GO,PS,.42):PS,c2=i?mix(GO2,PS2,.42):PS2,tc=at('b5','compared'),dr=S.paper(G.tf(G.svg(D.drop),{s:.34}),{x:540+s.d*46,y:812,color:c,to:c2,lift:18,thick:4,z:58,px:0,py:0,paint:q=>{q.fillStyle='rgba(255,255,255,.6)';q.beginPath();q.ellipse(-14,16,6,14,.3,0,7);q.fill()}}),L=tm-.02+i*.1;
   dr.from(tc-.25,{s:.1,y:'-=60'},.4,'back').to(L-.42,{x:C[i].x},.42,'lin').to(L-.42,{y:742},.17,'out').to(L-.25,{y:C[i].y-20},.25,'in').to(L-.42,{rot:s.d*-24},.3,'sine');dr.t1=L;S.sfx(L,'drop',.45);
   S.dyn((q,t)=>{const p=(t-L)/.8;if(p<0||p>1)return;for(let k=0;k<3;k++){const v=p*1.4-k*.2;if(v<0||v>1)continue;q.strokeStyle=c;q.globalAlpha=(1-v)*.9;q.lineWidth=12*(1-v)+2;q.beginPath();q.arc(0,0,30+112*E.out(v),0,7);q.stroke()}},{x:C[i].x,y:C[i].y,z:30});
   w5[i].to(L,{s:1.07},.1,'out').to(L+.1,{s:1},.45,'spring')});
  s5.exit(B.b6.t0-.12,{y:'-=520',rot:-140},.5,'in');
  a5.forEach(a=>a.t1=B.b6.t0+.3);
 }

 // =====================================================================================================
 // b6  pain on the scales: the molar is the fulcrum, and the heavier side changes with the pulp
 // =====================================================================================================
 const BY=672,AL=372,PY6=1062,TH=8,DYP=AL*Math.sin(TH*R),PXX=[540-AL,540+AL];
 {const t0=B.b6.t0,tsp=at('b6','split'),tw=at('b6','weaker'),th=at('b6','hurt'),tl=at('b6','less'),tn=at('b6','necrotic'),tm=at('b6','more'),ti=at('b6','irreversible'),t9=B.b7.t0;
  ring.forEach((g,i)=>{const u=t0-.16+i*.07;g.exit(u,{x:`+=${side[i].d*560}`,rot:side[i].d*50},.45,'in');S.ntags[i].exit(u,{x:`+=${side[i].d*560}`},.42,'in')});S.sfx(t0-.1,'whoosh',.4);
  const T=K.tooth(S,{x:540,y:984,s:.97,z:20,pulp:'pulp'});T.from(t0-.02,{y:'+=760',rot:7},.8,'soft');S.sfx(t0+.1,'slide',.5);
  const pn=(c,c2)=>{const q=S.paper(D.lowerMolarPulp,{color:c,to:c2,lift:0,thick:0,rim:-1,dir:'down'});T.add(q);return q},dead=pn('pdl','#2c1711'),hot=pn('#f0303a','#c0182a');
  dead.set(-1,{wipe:0}).to(tl-.05,{wipe:1},.55,'io');
  const hg=S.glow({x:0,y:-30,r:360,color:'#ff3b3b',a:0,blend:'screen'});T.add(hg);T.kids.splice(T.kids.indexOf(hot),0,T.kids.pop());hot.set(-1,{wipe:0}).to(ti-.3,{wipe:1},.55,'io');hg.to(ti-.2,{a:.6},.4).to(ti+.45,{a:.25},.3,'sine').to(ti+.8,{a:.6},.3,'sine').to(ti+1.15,{a:.3},.4,'sine');
  // beam and pivot
  const stand=S.group({x:540,y:BY,z:24});stand.add(S.paper('M-22 0 L22 0 L52 62 C20 50 -20 50 -52 62Z',{color:'blue2',to:'navy2',lift:10,thick:4}));
  const beam=S.group({x:540,y:BY,z:26});
  beam.add(S.paper('M-404 -13 C-250 -24 -120 -28 0 -28 C120 -28 250 -24 404 -13 L404 13 C250 20 120 24 0 24 C-120 24 -250 20 -404 13Z',{color:'#f6cd5c',to:'gold2',lift:16,thick:6,paint:c=>{c.strokeStyle='rgba(120,74,10,.35)';c.lineWidth=4;c.beginPath();c.moveTo(-370,0);c.lineTo(370,0);c.stroke()}}),
   ...[-AL,0,AL].map((x,k)=>S.paper(G.ellipse(x,0,k===1?40:21),{color:k===1?'blue':'navy2',to:'navy',lift:8,thick:4})),S.paper(G.star(0,0,8,22,4),{color:'gold',lift:2,thick:1}));
  [stand,beam].forEach((q,k)=>q.from(t0+.3+k*.06,{y:'-=330'},.55,'bounce'));S.sfx(t0+.7,'thud',.4);
  // pans hang from the beam ends
  const bowl='M-140 -6 L140 -6 C138 46 70 74 0 74 C-70 74 -138 46 -140 -6Z';
  const pan=side.map((s,i)=>{const g=S.group({x:PXX[i],y:PY6,z:30});
   g.b=bottle(s.c,s.c2,{x:-62,y:-8-150*.7,s:.7,py:150,cap:i?'blue':'blue2'});
   g.bowl=S.paper(bowl,{color:'blue2',to:'navy2',lift:18,thick:6});g.lip=S.paper(G.rrect(-146,-16,292,20,10),{color:'sky',to:'blue2',lift:5,thick:2});
   g.bolt=S.group({x:74,y:-126,rot:7});{const b=G.svg(D.bolt);g.bolt.add(S.paper(G.offset(b,17),{color:'#fff3e2',lift:16,thick:4,rough:.6}),S.paper(b,{color:'#f0454a',to:'#b3202d',lift:3,thick:3}));g.bolt.k.s=[{t:-1e9,d:0,a:.7,b:.7,e:E.lin}]}
   g.t=S.tag(i?'Stronger':'Weaker',{x:0,y:32,size:42,color:i?'gold':PS,lift:7,thick:2});
   g.m=S.tag('More pain',{x:0,y:114,size:42,color:'#c9303a',ink:'enamel',lift:14,thick:3});
   g.add(g.b,g.bolt,g.bowl,g.lip,g.t,g.m);return g});
  const rope=S.dyn((c,t)=>{const p=clamp((t-t0-.35)/.3);if(p<=0||t>=t9)return;const a=beam.get('rot',t)*R,by=beam.get('y',t);pan.forEach((g,i)=>{if(t<g.t0)return;const x0=540+side[i].d*AL*Math.cos(a),y0=by+side[i].d*AL*Math.sin(a),x=g.get('x',t),y=g.get('y',t)-10;for(const[o,q]of[[5,'rgba(3,9,32,.35)'],[0,'#cfdff5']]){c.strokeStyle=q;c.lineWidth=5;c.lineCap='round';for(const e of[-1,1]){c.beginPath();c.moveTo(x0+o,y0+o);c.lineTo(x+e*132+o,y+o);c.stroke()}}})},{z:25});
  pan.forEach((g,i)=>{g.from(t0+.42+i*.1,{y:'-=520'},.6,'back')});
  const tilt=(t,a,d=.9,e='spring')=>{beam.to(t,{rot:a},d,e);pan.forEach((g,i)=>g.to(t,{y:PY6+side[i].d*AL*Math.sin(a*R)},d,e))};
  // "split": the scales hesitate both ways
  tilt(tsp-.05,3,.3,'sine');tilt(tsp+.25,-2.4,.32,'sine');tilt(tsp+.57,0,.3,'sine');
  pan[0].b.to(tw-.06,{s:.8},.2,'out').to(tw+.16,{s:.7},.4,'soft');pan[0].t.to(tw-.06,{s:1.12},.2,'out').to(tw+.16,{s:1},.4,'soft');
  // necrotic: the pain lands on the stronger side, so the weaker side rides high
  const l1=Math.max(th+.3,tl+.02),l2=Math.max(tm+.1,l1+1.1),lv=l2-.62;
  pan[1].bolt.from(l1-.36,{y:'-=640',rot:-50,s:1.1},.36,'in').to(l1,{s:.58},.07,'out').to(l1+.07,{s:.7},.4,'spring');tilt(l1,TH);S.sfx(l1-.02,'thud',.8);
  pan[1].m.from(l1+.08,{y:'-=40',s:.3,a:0},.4,'back').exit(lv,{s:.3,a:0},.22,'in');
  // pulpitis: the same pain leaps over the crown and lands on the weaker side
  pan[1].bolt.t1=lv;const fly=S.group({x:PXX[1]+74,y:PY6+DYP-126,z:60,rot:7});{const b=G.svg(D.bolt);fly.add(S.paper(G.offset(b,17),{color:'#fff3e2',lift:26,thick:4,rough:.6}),S.paper(b,{color:'#f0454a',to:'#b3202d',lift:3,thick:3}));fly.k.s=[{t:-1e9,d:0,a:.7,b:.7,e:E.lin}]}
  const fd=l2-lv;fly.show(lv).to(lv,{x:PXX[0]+74},fd,'lin').to(lv,{rot:-353},fd,'sine').to(lv,{s:.95},fd*.5,'out').to(lv+fd*.5,{s:.7},fd*.5,'in').to(lv,{y:690},fd*.5,'out').to(lv+fd*.5,{y:PY6-DYP*.55-126},fd*.5,'in');fly.t1=l2;S.sfx(lv,'whoosh',.5);
  tilt(lv+.04,0,fd-.08,'io');pan[0].bolt.show(l2);pan[0].bolt.to(l2,{s:.58},.07,'out').to(l2+.07,{s:.7},.4,'spring');fly.k.y[fly.k.y.length-1].b=PY6-126;tilt(l2,-TH);S.sfx(l2-.02,'thud',.8);
  pan[0].m.from(l2+.08,{y:'-=40',s:.3,a:0},.4,'back');
  pan.forEach((g,i)=>g.sway({rot:1.6,period:2.2,phase:i*.35}));
  // the pulp's state, worn as a plate on the crown
  const p1=S.tag('Necrotic',{x:540,y:778,size:43,color:'pdl',z:40,lift:12,thick:3}).from(tn-.1,{flip:-88,s:1.3},.36,'back'),p2=S.tag('Pulpitis',{x:540,y:778,size:43,color:'#c9303a',ink:'enamel',z:40,lift:12,thick:3}).from(ti-.05,{flip:-88,s:1.3},.36,'back');
  p1.to(ti-.2,{flip:88},.15,'in');p1.t1=ti-.05;S.sfx(tn-.1,'tap',.4);S.sfx(ti,'flip',.4);
  T.sway({rot:.5,y:2,period:5});
  // clear the scales and dive into the canal
  pan.forEach((g,i)=>g.exit(t9-.3,{x:`+=${side[i].d*420}`,y:'+=120'},.32,'in'));[beam,stand].forEach(q=>q.exit(t9-.3,{y:'-=300',a:0},.28,'in'));p2.exit(t9-.34,{a:0,s:.6},.2,'in');rope.t1=t9-.26;
  T.to(t9-.26,{s:3.4,y:'+=260'},.46,'in');T.t1=t9+.2;
 }

 // =====================================================================================================
 // b7  inside the canal: the cut runs on down the middle, weaker left, stronger right, the same rinse for both
 // =====================================================================================================
 const MY=980,cw=y=>lerp(306,196,(y+440)/940)+9*Math.sin(y/74)+4*Math.sin(y/31);
 const canalP=(q=0)=>{const a=[],b=[];for(let y=-560;y<=520;y+=20){a.push([cw(y)+q,y]);b.unshift([-cw(y+37)-q,y])}return[[...a,...b]]};
 const mac=S.group({x:540,y:MY,z:0});
 {const r=rng(31);
  mac.add(S.paper(G.rect(-640,-560,1280,1080),{color:'dentin',to:mix('dentin','marrow',.45),shadow:0,thick:0,rim:0,rough:0,paint:c=>{c.lineCap='round';for(let y=-560;y<520;y+=11)for(const d of[-1,1]){const x0=d*(cw(y+(d<0?37:0))+20),yy=y+r()*6;c.strokeStyle=`rgba(138,92,46,${(.18+r()*.24).toFixed(2)})`;c.lineWidth=2+r()*2.2;c.beginPath();c.moveTo(x0,yy);c.quadraticCurveTo(x0+d*110,yy-5+r()*6,x0+d*(200+r()*140),yy+18+r()*12);c.stroke()}}}),
   S.paper(canalP(20),{color:'#f6e0b2',to:'#dcb67c',lift:0,thick:0,rim:0,shadow:0}),
   S.paper(canalP(),{color:'#43271f',to:'#22130f',lift:0,thick:0,rim:-2,shadow:0}));
 }
 const SPOT=[[-232,-256,38,20],[-84,-214,34,-35],[-238,-112,36,80],[-128,8,34,-15],[-212,104,36,65],[-62,122,33,30],[-150,214,35,-40],[-54,268,31,10]]; // weaker side; the stronger side mirrors it
 const lane=side.map((s,i)=>{const d=s.d,g=clip(cutX(canalP(-1),0,d));mac.add(g);
  g.fill=S.paper(cutX(canalP(),0,d),{color:s.c,to:s.c2,lift:0,thick:0,rim:0,shadow:0,dir:'down'});g.put(g.fill);
  // fresh irrigant: broad curved sheets that come up from below the needle and run out over the top
  g.wave=[0,1,2].map(k=>{const p=[];for(let x=-10;x<=330;x+=10)p.push([d*x,54*Math.cos((x-150)/330*3.4)*-1+10*Math.sin(x/19+k*2)]);const w=S.paper([[...p,[d*330,1250],[d*-10,1250]]],{color:mix(s.c,'#ffffff',[.5,.12,.5][k]),to:mix(s.c,s.c2,[.1,.5,.1][k]),lift:22,thick:10,rim:1.8,y:560,px:0,py:0});g.put(w);return w});
  // the stream itself, out of the side vent and up along the wall
  g.jet=S.dyn((c,t)=>{const p=g.pow(t);if(p<=0)return;const a=[[d*150,g.tip(t)-46],[d*196,g.tip(t)-6],[d*(cw(60)-34),20],[d*(cw(-120)-30),-140],[d*(cw(-300)-34),-590]],q=G.smooth(a,false)[0];c.lineCap='round';c.lineJoin='round';for(const[o,w,al,ds,sp]of[[0,26,.30,[],0],[-10,8,.75,[46,58],520],[12,6,.6,[28,74],430]]){c.beginPath();q.forEach(([x,y],k)=>k?c.lineTo(x+d*o,y):c.moveTo(x+d*o,y));c.globalAlpha=al*p;c.strokeStyle='#fffdf0';c.lineWidth=w*(.6+.4*p);c.setLineDash(ds);c.lineDashOffset=-t*sp;c.stroke()}});g.put(g.jet);
  g.bub=S.dyn((c,t)=>{const q=rng(5+i);for(let k=0;k<18;k++){const x=d*(20+q()*220),sp=80+q()*110,r0=5+q()*9,y=400-((t*sp+q()*860)%860),f=clamp((t-g.tf)/.5);if(f<=0)continue;c.strokeStyle=`rgba(255,255,255,${(.62*f).toFixed(2)})`;c.lineWidth=3;c.beginPath();c.arc(x+8*Math.sin(t*2+k),y,r0,0,7);c.stroke()}});g.put(g.bub);
  // irrigation needle: closed tip, side vent facing the wall
  g.nd=S.group({x:d*142,y:-74});g.nd.add(S.paper('M-24 -620 L24 -620 L24 -20 C24 22 -24 22 -24 -20Z',{color:'#f2f6fc',to:'#9fb3d1',lift:16,thick:5,rough:.2,paint:c=>{c.fillStyle='rgba(255,255,255,.7)';c.fillRect(-15,-620,7,590);c.fillStyle='#22314f';c.beginPath();c.roundRect(d>0?2:-18,-92,16,60,8);c.fill()}}));g.put(g.nd);
  // eight pairs of cocci
  g.mic=SPOT.map(([x,y,q,rot],n)=>{const m=S.group({x:d<0?x:-x,y});const b=[-1,1].map(e=>G.blob(e*q*.72,0,q*.86,q*.86,{seed:n+4+e,amp:.07})),one=(e,k)=>S.paper(b[k],{color:'#9676f4',to:'#4e31b5',lift:11,thick:6,rim:1.2,paint:c=>{c.fillStyle='rgba(255,255,255,.34)';c.beginPath();c.ellipse(e*q*.72-q*.26,-q*.34,q*.24,q*.14,-.5,0,7);c.fill()}});m.add(one(-1,0),one(1,1));m.rot0=d<0?rot:-rot;m.set(-1,{rot:m.rot0});m.sway({rot:9,x:4,y:5,period:2.1+(n%4)*.4,phase:n*.17+i*.1});g.put(m);return m});
  return g});
 const rail=S.paper(G.rect(-8,-560,16,1080),{color:GLASS,to:'sky',lift:12,thick:4,rough:.5});mac.add(rail);
 {const t0=B.b7.t0,tw=at('b7','weak'),ts=at('b7','strong'),tc=at('b7','cut'),tb=at('b7','similarly'),tg=at('b7','generous'),tf=at('b7','frequent'),tr=at('b7','rinsing'),t9=B.b8.t0;
  mac.set(-1,{a:0,s:.42}).to(t0+.02,{a:1},.2,'sine').to(t0,{s:1},.6,'out');mac.show(t0);S.sfx(t0-.1,'whoosh',.5);
  const RD=.95,run=(m,y,tt)=>{const u=tt+(560-y)/1280*RD,d=(y+720)/1280*RD;m.to(u,{y:-720},d,'lin').to(u,{rot:'+=260'},d,'lin');m.t1=u+d};
  lane.forEach((g,i)=>{const q=(i?ts:tw)-.1;g.tf=q+.4;
   g.mic.forEach((m,k)=>m.from(t0+.28+k*.05,{s:0},.4,'back'));
   g.nd.from(q-.4,{y:'-=460'},.5,'out').to(tg-.12,{y:'+=44'},.35,'io').to(tf-.12,{y:'-=40'},.35,'io').to(tr,{y:'+=34'},.4,'io').to(t9-.42,{y:'-=560'},.36,'in');
   g.tip=t=>g.nd.get('y',t);g.pow=t=>clamp((t-g.tf)/.4)*(.45+.55*Math.max(...[tg,tf,tr].map(u=>clamp((t-u+.2)/.25)*clamp((u+.9-t)/.4))))*clamp((t9-.3-t)/.2);
   g.fill.set(-1,{wipe:0}).to(q,{wipe:1},.8,'io');S.sfx(q,'drop',.4);
   // the kill: three pairs burst, at the same pace, on both sides
   [1,4,6].forEach((k,n)=>{const m=g.mic[k],t=lerp(tc,tb,.2+n*.4);m.to(t,{s:1.3},.12,'out').to(t+.12,{s:0,rot:'+=120'},.3,'in');m.t1=t+.44});
   // two rinses carry the same number off each time, one stays
   g.wave.forEach((w,k)=>w.to([tg,tf,tr+.04][k]-.14,{y:-720},RD,'lin'));
   run(g.mic[0],SPOT[0][1],tg-.14);run(g.mic[3],SPOT[3][1],tg-.14);run(g.mic[2],SPOT[2][1],tf-.14);run(g.mic[5],SPOT[5][1],tf-.14)});
  // a burst ring where each pair goes
  mac.add(S.dyn((c,t)=>{[1,4,6].forEach((k,n)=>{const u=(t-lerp(tc,tb,.2+n*.4)-.1)/.5;if(u<0||u>1)return;for(const d of[-1,1]){const x=-d*SPOT[k][0],y=SPOT[k][1];c.strokeStyle=`rgba(255,255,255,${(.9*(1-u)).toFixed(3)})`;c.lineWidth=9*(1-u)+1;for(let a=0;a<8;a++){const q=a*Math.PI/4+.3,r0=26+60*E.out(u),r1=r0+20*(1-u);c.beginPath();c.moveTo(x+Math.cos(q)*r0,y+Math.sin(q)*r0);c.lineTo(x+Math.cos(q)*r1,y+Math.sin(q)*r1);c.stroke()}}})}));
  [.2,.6,1].forEach(k=>S.sfx(lerp(tc,tb,k),'pop',.35));S.sfx(tg-.1,'whoosh',.6);S.sfx(tf-.1,'whoosh',.6);S.sfx(tr+.05,'whoosh',.35);
  const lab=S.tag('LAB',{x:122,y:690,size:48,color:'navy',z:60}).from(t0+.3,{x:'-=260',rot:-14},.55,'back');lab.sway({rot:2.4,period:4}).exit(t9-.2,{x:'-=300'},.3,'in');
  const tg7=['1%','5.25%'].map((x,i)=>S.tag(x,{x:i?916:158,y:1262,size:62,color:i?'gold':PS,z:60,lift:14,thick:4}).from(t0+.36+i*.1,{y:'+=140',a:0},.5,'back'));tg7.forEach((q,i)=>{q.to((i?ts:tw)-.08,{s:1.14},.2,'out').to((i?ts:tw)+.14,{s:1},.4,'soft').exit(t9-.2,{y:'+=140',a:0},.25)});
  mac.exit(t9-.06,{y:'+=1000'},.55,'in');S.sfx(t9,'whoosh',.4);
 }

 // =====================================================================================================
 // b8  the guideline: every strength in the range passes, and the rosette finds no single winner
 // =====================================================================================================
 const BX0=150,BX1=930,BL=BX1-BX0,Y8=1108,BH=84,px8=v=>BX0+(v-1)/4.25*BL;
 const bandPaint=c=>{const g=c.createLinearGradient(-BL/2,0,BL/2,0);g.addColorStop(0,PS);g.addColorStop(.5,mix(PS,GO,.62));g.addColorStop(1,GO);c.fillStyle=g;c.fillRect(-BL/2-60,-90,BL+120,180);c.fillStyle='rgba(20,33,63,.5)';for(let v=1.5;v<=5;v+=.5){const x=px8(v)-540;c.fillRect(x-2,BH/2-(v%1?16:30),4,60)}};
 const page=S.paper(G.rect(-486,-332,972,664),{x:540,y:972,z:-20,rot:-1,color:'#fbf6e8',to:'#e4d9bf',lift:30,thick:7,px:0,py:0,paint:c=>{c.fillStyle=PAL.navy;c.textAlign='left';c.font=font(58,700);c.fillText('ESE guideline',-430,-252);c.fillStyle=PAL.blue;c.textAlign='right';c.fillText('2023',430,-252);c.fillStyle='rgba(42,84,160,.55)';c.fillRect(-430,-228,860,5);c.fillStyle='rgba(42,84,160,.10)';for(let y=-190;y<60;y+=34)c.fillRect(-430,y,860-(y*7919%5+5)%5*40,12)}});
 const band=S.group({x:540,y:Y8,z:20});
 const lit=S.paper(G.rrect(-BL/2-46,-BH/2,BL+92,BH,24),{color:PS,lift:14,thick:9,rough:.6,lit:.35,dir:'right',paint:bandPaint});band.add(lit);
 {const t0=B.b8.t0,ty=at('b8','2023'),tg=at('b8','guideline'),tc=at('b8','accepts'),t1=at('b8','1%'),t5=at('b8','5%'),tf=at('b8','favors'),tn=at('b8','no'),ts=at('b8','single'),te=at('b8','strength'),t9=B.b9.t0;
  page.from(t0-.1,{y:'+=860',rot:9},.75,'soft').exit(t9-.1,{y:'+=900',rot:-10},.6,'in');S.sfx(ty-.2,'slide',.6);
  // the two columns of fluid settle into the two ends of the range
  side.forEach((s,i)=>{const d=s.d,m=S.morph(G.rrect(d<0?-262:0,-330,262,700,70),G.rrect(d<0?-BL/2-46:0,Y8-MY-BH/2,BL/2+46,BH,12),{x:540,y:MY,z:16,color:i?mix(PS,GO,.8):mix(PS,GO,.12),to:i?GO:mix(PS,GO,.3),lift:18,thick:8,px:0,py:0,steps:16,res:.8});
   m.show(t0-.28).set(-1,{a:0}).to(t0-.28,{a:1},.22,'sine').to(t0+.02,{m:1},.75,'io');m.t1=Math.max(t5+.1,t1+.9)});S.sfx(tg,'thud',.6);
  lit.set(-1,{wipe:0}).to(tc-.05,{wipe:1},Math.max(.8,t5-tc+.1),'sine');S.sfx(tc-.05,'slide',.6);
  // five bottles stand up along the range, one by one, and each one is passed
  const row=[1,2.0625,3.125,4.1875,5.25].map((v,k)=>{const f=k/4,c=mix(PS,GO,f),g=bottle(c,mix(PS2,GO2,f),{x:px8(v),y:Y8-BH/2-150*.62+4,z:26,s:.62,py:150}),t=lerp(tc-.05,t5+.05,f);
   g.from(t,{s:.08},.5,'back');S.sfx(t,'tap',.3);
   const ck=S.paper(D.check,{x:0,y:22,s:.62,color:'#3fa65a',to:'#2a7d45',lift:5,thick:4,px:0,py:0,z:0});g.add(ck);g.lab.o.paint=undefined;ck.from(t+.24,{s:.05,rot:-40},.38,'back');return g});
  const e1=S.text('1%',{x:BX0-46,y:Y8+100,size:88,align:'left',color:'navy',z:24,lift:4,thick:2}),e2=S.text('5.25%',{x:BX1+46,y:Y8+100,size:88,align:'right',color:'navy',z:24,lift:4,thick:2});
  e1.from(t1-.1,{y:'+=46',a:0},.4,'back');e2.from(t5-.1,{y:'+=46',a:0},.4,'back');S.sfx(t5,'pop',.5);[e1,e2].forEach(q=>q.exit(t9-.12,{y:'+=60',a:0},.25));
  // the lab's rosette tries the strongest, tries the weakest, and leaves with no one
  const ro=rosette({x:px8(5.25),y:806,z:60,s:.74});const hop=(t,v,d)=>{ro.to(t,{x:px8(v)},d,'sine').to(t,{y:736,rot:v<3?-16:16},d*.45,'out').to(t+d*.45,{y:806,rot:0},d*.55,'in');S.sfx(t+d-.03,'tap',.4);const g=row[Math.round((v-1)/4.25*4)];g.to(t+d-.02,{s:.58},.08,'out').to(t+d+.06,{s:.62},.35,'spring')};
  ro.from(tf-.42,{y:'-=420',rot:50},.42,'in');S.sfx(tf-.03,'tap',.5);row[4].to(tf-.02,{s:.58},.08,'out').to(tf+.06,{s:.62},.35,'spring');
  const span=Math.max(.7,ts-tf-.2);hop(tf+.18,1,span*.62);hop(tf+.18+span*.66,3.125,span*.42);
  ro.exit(Math.max(ts+.1,tf+.3+span*1.08),{y:'-=560',rot:70},.5,'in');
  // all five stay standing, level with each other
  row.forEach((g,k)=>{g.to(te-.02+k*.05,{y:'-=22'},.16,'out').to(te+.14+k*.05,{y:'+=22'},.3,'bounce');g.exit(t9-.16+k*.03,{y:'+=700',rot:(k-2)*8},.42,'in')});
 }

 // =====================================================================================================
 // b9  any strength in the range, plenty of it, kept fresh
 // =====================================================================================================
 {const t0=B.b9.t0,ta=at('b9','strength'),tr=at('b9','range'),td=at('b9','defensible'),tu=at('b9','use'),tp=at('b9','plenty'),tk=at('b9','keep'),tf=at('b9','fresh'),YB=652,JS=.92,JY=993,HB=70;
  // the range moves up and becomes the source
  band.to(t0-.12,{y:YB,sy:HB/BH},.6,'io');
  const b2=S.paper(G.rrect(-BL/2,-HB/2,BL,HB,22),{x:540,y:YB,z:30,color:PS,lift:16,thick:5,rough:.6,lit:.35,paint:c=>{const g=c.createLinearGradient(-BL/2,0,BL/2,0);g.addColorStop(0,PS);g.addColorStop(.5,mix(PS,GO,.62));g.addColorStop(1,GO);c.fillStyle=g;c.fillRect(-BL/2-20,-60,BL+40,120);c.fillStyle=PAL.night;c.font=font(46,700);c.textBaseline='alphabetic';c.textAlign='left';c.fillText('1%',-BL/2+28,16);c.textAlign='right';c.fillText('5.25%',BL/2-28,16)}});
  b2.show(t0+.46);band.t1=t0+.5;
  const J=jaw({x:540,y:JY,s:JS,z:0,canal:'pdl',seed:9,lr:46,ly:338});J.from(t0-.05,{y:'+=640'},.85,'soft');J.parts.teeth.forEach(q=>Object.values(q.parts).forEach(n=>n.set(-1,{shade:.13})));S.sfx(t0+.1,'slide',.5);
  // slider position along the range (0 to 1)
  const sl=S.group({x:px8(1.5),y:YB+HB/2+10,z:34}),X=v=>px8(v);
  sl.add(S.paper('M-58 -22 L58 -22 L58 -2 L40 8 L30 40 L-30 40 L-40 8 L-58 -2Z',{color:'blue2',to:'navy2',lift:12,thick:5,paint:c=>{c.fillStyle='rgba(255,255,255,.22)';c.fillRect(-58,-16,116,7)}}));sl.from(t0+.42,{y:'-=60',s:.3},.4,'back');
  const SY=YB+HB/2+26;sl.to(ta+.1,{x:X(4.75)},td-ta+.15,'sine').to(tu-.1,{x:540},.6,'io');
  const col=x=>mix(PS,GO,clamp((x-BX0)/BL)),on=u=>E.io(clamp((u-(ta-.12))/.45)),wd=t=>26+34*E.io(clamp((t-tp+.1)/.5))+4*Math.sin(t*3.1);
  const TX=x=>540+x*JS,TYY=y=>JY+y*JS;
  S.dyn((c,t)=>{const p=on(t);if(p<=0)return;const xs=sl.get('x',t),w=wd(t),x1=TX(6),y0=SY+6,y1=TYY(-118),wob=5*Math.sin(t*2.3),P=[[xs,y0],[xs+(x1-xs)*.10+wob,y0+46],[x1+(xs-x1)*.22-wob,y0+118],[x1,y1-70],[x1,y1]],s=G.smooth(P,false)[0],n=Math.max(3,Math.round(s.length*p)),pts=s.slice(0,n);
   const o=G.strip(pts.length>2?pts.filter((_,k)=>k%4===0||k===pts.length-1):pts,u=>w*(1+.12*Math.sin(u*9-t*5))*(1-.12*u))[0];
   c.save();c.translate(7,9);c.beginPath();c.rect(-9,0,1100,y1-40);c.clip();c.fillStyle='rgba(3,9,32,.34)';c.filter='blur(7px)';outline(c,o);c.fill();c.restore();
   outline(c,o);const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,col(xs));g.addColorStop(.8,mix(col(xs),'#ffffff',.22));g.addColorStop(1,mix(col(xs),'#ffffff',.22)+'00');c.fillStyle=g;c.fill();
   c.save();outline(c,o);c.clip();const line=(dx,W0,cl,ds,sp)=>{c.beginPath();pts.slice(0,p<1?undefined:-7).forEach(([x,y],k)=>k?c.lineTo(x+dx,y):c.moveTo(x+dx,y));c.strokeStyle=cl;c.lineWidth=W0;c.lineCap='round';c.setLineDash(ds);c.lineDashOffset=-t*sp;c.stroke()};
   line(-w*.42,w*.22,'rgba(255,255,255,.55)',[],0);line(w*.46,w*.26,'rgba(120,74,10,.30)',[],0);line(w*.1,w*.13,'rgba(255,255,255,.62)',[34,46],300);line(-w*.16,w*.09,'rgba(255,255,255,.5)',[18,52],240);c.restore()},{z:20});
  // inside the tooth: level rises, fresh layers keep running down, spent ones lift back up
  const cz=clip(wetIn,[]);J.tooth.add(cz);
  cz.put(S.dyn((c,t)=>{const f=clamp((t-ta-.25)/1.15);if(f<=0)return;const xs=sl.get('x',t-.25),yb=lerp(-170,330,E.sine(f)),cc=col(xs);const g=c.createLinearGradient(0,-190,0,330);g.addColorStop(0,mix(cc,GO,.25));g.addColorStop(1,mix(cc,GO2,.6));c.fillStyle=g;c.fillRect(-200,-200,400,yb+200);
   const q=clamp((t-tp+.1)/.5);
   // fresh layers: rounded fronts travelling down both canals
   const L=E.io(clamp((t-tp+.05)/.4)),per=.95;if(L>0)for(let k=0;k<24;k++){const u=((t-tp+.1)/per-k*.62)/2.4;if(u<0||u>1)continue;const y=lerp(-190,330,u);c.globalAlpha=L*(1-u*.35)*.95;c.fillStyle=k%2?'#fffbe6':mix(cc,'#ffffff',.55);c.beginPath();for(let x=-150;x<=150;x+=10)c.lineTo(x,y-10*Math.cos((Math.abs(x)-110)/14));for(let x=150;x>=-150;x-=10)c.lineTo(x,y-26-10*Math.cos((Math.abs(x)-110)/14));c.fill()}c.globalAlpha=1}));
  // spent fluid leaves through the crown
  const sp=t=>clamp((t-tp-.05)/.4);
  S.dyn((c,t)=>{const p=on(t-.35);if(p<=0)return;const w=wd(t);for(let k=0;k<2;k++){const u=(t*1.1+k*.5)%1;c.globalAlpha=p*(1-u)*.8;c.strokeStyle='#fffbe6';c.lineWidth=4;c.beginPath();c.ellipse(TX(6),TYY(-112),w*.5+u*22,5+u*9,0,0,7);c.stroke()}},{z:21});
  S.dyn((c,t)=>{const p=sp(t);if(p<=0)return;const dr=D.drop,n=10;for(let k=0;k<n;k++){const T=1.2,u=((t-tp)/T+k/n)%1;if(t-tp<u*T)continue;const d=k%2?1:-1,sx=92+26*Math.sin(k*2.1),h=118+34*Math.sin(k*3.3),X=q=>TX(6)+d*(34+sx*q),Yp=q=>TYY(-168)-h*4*q*(1-q)*.8+70*q*q,x=X(u),y=Yp(u),r=(11+3*Math.sin(k*1.7))*(1-u*.35),an=Math.atan2(Yp(u+.02)-y,X(u+.02)-x)-Math.PI/2;
    c.save();c.globalAlpha=Math.min(1,(1-u)*4,u*8)*p;c.translate(x,y);c.rotate(an);const sh=(q,f)=>{c.beginPath();c.moveTo(0,-2.1*q);c.bezierCurveTo(q*.5,-q*.9,q,-q*.35,q,q*.2);c.arc(0,q*.2,q,0,Math.PI);c.bezierCurveTo(-q,-q*.35,-q*.5,-q*.9,0,-2.1*q);c.fillStyle=f;c.fill()};c.save();c.rotate(-an);c.translate(3,5);c.rotate(an);sh(r,'rgba(3,9,32,.28)');c.restore();sh(r,'#dfa632');sh(r*.72,'#f6cf62');c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-r*.3,r*.1,r*.16,r*.3,.3,0,7);c.fill();c.restore()}},{z:22});
  J.les.forEach((l,k)=>l.sway({rot:3,period:4,phase:k*.4}));
  S.sfx(ta-.05,'drop',.6);S.sfx(tp,'whoosh',.5);S.sfx(tf,'drop',.5);
  S.cam.to(tu,{s:1.035,y:-6},2.4,'io');
 }
};
