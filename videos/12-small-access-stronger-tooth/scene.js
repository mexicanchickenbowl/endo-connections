// Hero: an upper first molar seen from above, set in a lens. The dentin over the chamber is a camera iris: the hole is the access.
// Rule: a dashed gold line means "not shown yet" (fracture and survival in patients, and the empty ninja stop in the healing cohort).
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font,createCanvas})=>{
 const B=S.B,at=(...a)=>S.at(...a),TAU=Math.PI*2,rad=a=>a*Math.PI/180,DARK='#241a1f';
 S.world('house');{const n0=S.nodes.length;S.dust({n:14});S.nodes.slice(n0).forEach(n=>{n.o.order=-50})}
 S.headline('b1',{sub:'A molar seen from above'})
  .headline('b2',{text:'More dentin\nkept',sub:'Neck dentin lost after access and shaping'})
  .headline('b3',{sub:'Ninja vs traditional access, lab tests'})
  .headline('b4',{sub:'Average load to break, in newtons'})
  .headline('b5',{text:'The cost\nin time',sub:'Extra time, one experienced operator'})
  .headline('b6',{sub:'MB2 found, same 60 extracted teeth'})
  .headline('b7',{sub:'Extracted upper first molars'})
  .headline('b8',{sub:'54 of 289 teeth had smaller openings'})
  .headline('b9',{sub:'As small as finding every canal allows'});

 // ---------- helpers ----------
 const off=n=>{n.t0=1e9;return n};                       // baked only, drawn by hand inside a dyn
 const half=(sh,y,above)=>sh.map(p=>{const o=[],n=p.length,ins=q=>above?q[1]<=y:q[1]>=y;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];if(ins(a))o.push(a);if(ins(a)!==ins(b)){const u=(y-a[1])/(b[1]-a[1]);o.push([lerp(a[0],b[0],u),y])}}return o}).filter(p=>p.length>2);
 const topY=(p,x)=>{let m=1e9;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if((a[0]-x)*(b[0]-x)<=0&&a[0]!==b[0])m=Math.min(m,lerp(a[1],b[1],(x-a[0])/(b[0]-a[0])))}return m};
 const soften=(p,it=7,n=170)=>{const q=[...p,p[0]],L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));let o=[],j=1;for(let i=0;i<n;i++){const d=L[L.length-1]*i/n;while(L[j]<d)j++;const u=(d-L[j-1])/((L[j]-L[j-1])||1);o.push([lerp(q[j-1][0],q[j][0],u),lerp(q[j-1][1],q[j][1],u)])}for(let k=0;k<it;k++)o=o.map((v,i)=>{const a=o[(i+n-1)%n],b=o[(i+1)%n];return[(a[0]+2*v[0]+b[0])/4,(a[1]+2*v[1]+b[1])/4]});return[o]};
 // dashed gold line, animate v 0-1
 const dashed=(pts,o={})=>{const p=G.smooth(pts,false)[0],L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T=L[L.length-1],pt=d=>{let i=1;while(i<L.length-1&&L[i]<d)i++;const u=clamp((d-L[i-1])/((L[i]-L[i-1])||1));return[lerp(p[i-1][0],p[i][0],u),lerp(p[i-1][1],p[i][1],u)]},on=o.on||30,gp=o.gap||18,w=o.w||10;
  const n=S.dyn((c,t,n)=>{const v=n.get('v',t)*T;if(v<=0)return;c.lineCap='butt';c.lineJoin='round';for(const[W0,col,k]of[[w+8,'#3a1f12',4],[w,PAL.yellow,0]]){c.strokeStyle=col;c.lineWidth=W0;for(let d0=4;d0<v;d0+=on+gp){const e=Math.min(v,d0+on)+k,d=d0-k;if(e-d<6)continue;c.beginPath();c.moveTo(...pt(d));for(let q=d+6;q<e;q+=6)c.lineTo(...pt(q));c.lineTo(...pt(e));c.stroke()}}},o);n.set(-1,{v:0});return n};

 // ---------- THE LENS ----------
 const R=178,ORI=[[-80,-70],[70,-53],[10,99],[-65,-19]],OR=[17,16,20,13],NINJA=38,CONS=123,TRAD=171; // first mesiofacial, distofacial, palatal, MB2
 const crownPts=G.smooth([[-222,-222],[-160,-282],[-84,-290],[-22,-262],[42,-286],[118,-290],[186,-256],[238,-196],[258,-116],[260,-30],[268,60],[268,142],[244,210],[190,256],[128,272],[76,250],[16,278],[-66,296],[-146,280],[-212,226],[-248,152],[-258,70],[-256,-20],[-262,-104],[-250,-172]])[0];
 const radAt=a=>{const c=Math.cos(rad(a)),s=Math.sin(rad(a));let m=0;for(let i=0;i<crownPts.length;i++){const p=crownPts[i],q=crownPts[(i+1)%crownPts.length],dx=q[0]-p[0],dy=q[1]-p[1],D0=c*dy-s*dx;if(Math.abs(D0)<1e-9)continue;const r=(p[0]*dy-p[1]*dx)/D0,u=(p[0]*s-p[1]*c)/D0;if(u>=0&&u<=1&&r>m)m=r}return m};
 // one cusp: the outline of the crown between two grooves, rounded; k shrinks it toward its tip for the next layer up
 const cusp=(a0,a1,trim)=>{const o=[],q=[];for(let a=a0+trim;a<=a1-trim;a+=3){const c=Math.cos(rad(a)),s=Math.sin(rad(a)),e=radAt(a)-9;o.push([e*c,e*s]);q.unshift([(R+20)*c,(R+20)*s])}const m=(a0+a1)/2,tr=lerp(R+20,radAt(m)-9,.55),tip=[tr*Math.cos(rad(m)),tr*Math.sin(rad(m))],base=soften([...o,...q],20)[0],up=(k,dx=0,dy=0)=>soften(base.map(p=>[tip[0]+dx+(p[0]-tip[0])*k,tip[1]+dy+(p[1]-tip[1])*k]),16);return{base:[base],tip,m,up}};
 // the chamber floor with its map of dark lines, and the canal openings
 const floorSp=off(S.paper(G.ellipse(0,0,330),{color:'#d3a868',to:'#b98a4e',thick:0,rim:0,shadow:0,paint:c=>{
  const F=G.smooth([[-104,-92],[-10,-72],[96,-74],[78,16],[34,128],[-14,126],[-58,58],[-92,-10]])[0];c.fillStyle='rgba(112,72,38,.55)';c.beginPath();F.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.fill();
  c.lineCap='round';c.strokeStyle='rgba(64,36,22,.75)';for(const[a,b,k,w]of[[ORI[0],ORI[1],22,7],[ORI[1],ORI[2],-22,7],[ORI[0],ORI[3],5,8],[ORI[3],ORI[2],-18,7]]){c.lineWidth=w;c.beginPath();c.moveTo(...a);c.quadraticCurveTo((a[0]+b[0])/2+(k<0?-k*-1:0)*.8,(a[1]+b[1])/2+(k>0?k:0),...b);c.stroke()}
  ORI.forEach(([x,y],i)=>{const r=OR[i];c.fillStyle='rgba(92,54,28,.75)';c.beginPath();c.ellipse(x,y,r+7,r+6,0,0,7);c.fill();c.fillStyle='#1d100d';c.beginPath();c.ellipse(x,y,r,r*.92,0,0,7);c.fill();c.strokeStyle='rgba(255,226,170,.35)';c.lineWidth=2.5;c.beginPath();c.arc(x,y,r+5,.5,2.4);c.stroke()})}}));
 const BL=[...Array(8)].map((_,i)=>off(S.paper(G.add(G.ellipse(0,0,392),G.ellipse(0,0,R+6)),{color:mix('dentin','enamel',i%2?.2:0),to:mix('dentin','marrow',i%2?.22:.42),thick:3,rim:1.1,rough:.4,res:1,seed:60+i})));
 const sprite=(c,n,x,y,sh)=>{const m=n.bake();if(sh){const A=c.globalAlpha;c.globalAlpha=A*.42;let s=m.sh[0];c.drawImage(s.c,m.x-s.p+x+3,m.y-s.p+y+5,s.w,s.h);c.globalAlpha=A*.4;s=m.sh[1];c.drawImage(s.c,m.x-s.p+x+7,m.y-s.p+y+12,s.w,s.h);c.globalAlpha=A}c.drawImage(m.face,m.x+x,m.y+y,m.w,m.h)};
 const LY=970,L=S.group({x:540,y:LY,z:0}),Lp={};
 {// barrel, plate with the three stops, crown
  const kn=[];for(let i=0;i<240;i++){const a=i/240*TAU,r=359+(i%4<2?3:-3);kn.push([r*Math.cos(a),r*Math.sin(a)])}
  const inR=(sh,r=346)=>sh.map(p=>p.map(([x,y])=>{const d=Math.hypot(x,y);return d>r?[x*r/d,y*r/d]:[x,y]}));
  Lp.plate=S.group({x:0,y:0});Lp.plate.add(S.paper(G.arc(0,0,340,436,-33,33),{color:'#22335a',to:'#15203c',lift:14,thick:5,paint:c=>{for(const[a,r]of[[23,7],[0,13],[-23,19]]){const x=402*Math.cos(rad(a)),y=402*Math.sin(rad(a));c.fillStyle='#0b1122';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle=PAL.enamel;c.lineWidth=4;c.stroke()}}}));
  // the mouth round the tooth: gum, a collar, and a slice of each neighbour. It falls away for the extracted teeth.
  Lp.mouth=S.group({});{const nb='#d9c7a6',nb2='#b99e78',side=(cx,cy,rx,ry,m)=>S.paper(inR(G.blob(cx,cy,rx,ry,{seed:m?6:9,amp:.03})),{color:nb,to:nb2,lift:12,thick:6,rough:.8,paint:c=>{c.lineCap='round';c.strokeStyle='rgba(96,62,34,.55)';c.lineWidth=7;c.beginPath();if(m){c.moveTo(290,-6);c.quadraticCurveTo(316,-22,352,-14);c.moveTo(304,-150);c.quadraticCurveTo(318,-60,300,0)}else{c.moveTo(-284,4);c.lineTo(-352,-4)}c.stroke();c.strokeStyle='rgba(255,250,236,.55)';c.lineWidth=16;for(const d of[-1,1]){c.beginPath();if(m){c.moveTo(302,d*66+6);c.quadraticCurveTo(300,d*104+6,322,d*132+6)}else{c.moveTo(-294,d*46-4);c.quadraticCurveTo(-290,d*80-4,-308,d*110-4)}c.stroke()}}});
   Lp.mouth.add(S.paper(G.ellipse(0,0,344),{color:mix('gum','pulp',.34),to:mix('gum','pdl',.45),lift:0,thick:0,rim:0,paint:c=>{const q=rng(8);for(let i=0;i<150;i++){const a=q()*TAU,d=286+q()*54;c.fillStyle=q()>.5?'rgba(255,214,214,.22)':'rgba(96,26,40,.2)';c.beginPath();c.arc(d*Math.cos(a),d*Math.sin(a),2+q()*3,0,7);c.fill()}}}),
    S.paper(inR(G.offset([crownPts],30)),{color:'#e9a3aa',to:mix('gum','pulp',.2),lift:6,thick:5,rough:1.2}),side(-402,-6,142,200,0),side(430,6,164,252,1))}
  Lp.well=S.dyn(well);
  Lp.crown=S.group({});
  // side wall of the crown, the grooves, and the cut edge of dentin round the opening
  const Q=[[266,356,1.7,1.2],[356,433,1.2,1.9],[73,183,1.9,1.2],[183,266,1.2,1.7]],GV=[[266,13],[356,8],[73,13],[183,8]];
  Lp.crown.add(S.paper([crownPts,G.ellipse(0,0,R)[0]],{color:mix('enamel','dentin',.5),to:mix('dentin','marrow',.25),lift:22,thick:10,paint:c=>{for(const[a,w]of GV){const e=radAt(a)-5,pt=(q,off)=>[q*Math.cos(rad(a))-off*Math.sin(rad(a)),q*Math.sin(rad(a))+off*Math.cos(rad(a))],r0=R+8,md=(r0+e)/2,bend=a>300||a===73?7:-7;c.fillStyle='rgba(92,54,28,.86)';c.beginPath();c.moveTo(...pt(r0,-w));c.quadraticCurveTo(...pt(md,bend-w*.3),...pt(e,0));c.quadraticCurveTo(...pt(md,bend+w*.3),...pt(r0,w));c.fill()}c.strokeStyle=mix('dentin','marrow',.3);c.lineWidth=36;c.beginPath();c.arc(0,0,R,0,7);c.stroke();c.strokeStyle='rgba(110,70,34,.4)';c.lineWidth=3;c.beginPath();c.arc(0,0,R+18,0,7);c.stroke()}}));
  // four cusps: distofacial, distopalatal (small), mesiopalatal (large), mesiofacial; facial up, mesial left. Three layers each.
  Q.forEach(([a,b,t0,t1])=>{const q=cusp(a+t0-1,b-t1+1,1),[tx,ty]=q.tip,ca=Math.cos(rad(q.m)),sa=Math.sin(rad(q.m)),ridge=c=>{c.lineCap='round';for(const[u,w,al]of[[0,8,.2]]){const A=rad(q.m+180+u);c.strokeStyle=`rgba(168,124,74,${al})`;c.lineWidth=w;c.beginPath();c.moveTo(tx+18*Math.cos(A),ty+18*Math.sin(A));c.lineTo(tx+90*Math.cos(A),ty+90*Math.sin(A));c.stroke()}};
   Lp.crown.add(S.paper(q.base,{color:mix('enamel','dentin',.2),to:mix('enamel','dentin',.42),lift:5,thick:5,rough:.7,paint:ridge}));
   Lp.crown.add(S.paper(q.up(.74,3*ca,3*sa),{color:'enamel',to:mix('enamel','dentin',.2),lift:5,thick:5,rough:.7,paint:ridge}));
   Lp.crown.add(S.paper(q.up(.47,8*ca,8*sa),{color:'#fffdf6',to:'#f7eedc',lift:5,thick:5,rough:.6}))});
  Lp.ring=S.paper([kn,G.ellipse(0,0,336)[0]],{color:'#3b5288',to:'#22325c',lift:26,thick:8,rough:.2});
  Lp.trim=S.paper(G.add(G.ellipse(0,0,339),G.ellipse(0,0,330)),{color:'gold',to:'gold2',lift:4,thick:2,rough:.2});
  Lp.ticks=S.dyn((c,t,n)=>{const v=n.get('v',t);c.lineCap='round';for(let i=0;i<60;i++){const a=rad(i*6-90),big=i%5===0,k=clamp(v*62-i),A=c.globalAlpha;c.strokeStyle=k>0?mix('#8294bb',PAL.yellow,k):'#8294bb';c.globalAlpha=A*lerp(.34,1,k);c.lineWidth=big?7:4;c.beginPath();c.moveTo((big?342:346)*Math.cos(a),(big?342:346)*Math.sin(a));c.lineTo(355*Math.cos(a),355*Math.sin(a));c.stroke();c.globalAlpha=A}});Lp.ticks.set(-1,{v:0});
  Lp.lever=S.group({x:0,y:0,rot:-23});
  Lp.hand=S.paper(G.poly([[84,-7],[316,-13],[344,0],[316,13],[84,7]]),{color:'gold',to:'gold2',lift:14,thick:4,rough:.3,dir:'left'});Lp.hand.set(-1,{wipe:0});
  Lp.lever.add(Lp.hand,S.paper(G.rrect(338,-14,50,28,8),{color:'gold',to:'gold2',lift:12,thick:4,rough:.3}),Lp.knob=S.paper(G.add(G.ellipse(402,0,36),G.ellipse(402,0,25)),{color:'gold',to:'gold2',lift:14,thick:5,rough:.3}));
  const disc=S.paper(G.ellipse(0,0,338),{color:'#0f1730',to:'#1b294a',lift:0,thick:0,rim:0});
  {const e=radAt(137)-3;Lp.crack=dashed([[e*Math.cos(rad(137)),e*Math.sin(rad(137))],[-184,166],[-148,146],[-128,108],[-94,94],[-72,64]])}
  Lp.beam=S.glow({x:0,y:0,r:200,color:'amber',a:0});
  L.add(Lp.plate,disc,Lp.mouth,Lp.well,Lp.crown,Lp.beam,Lp.crack,Lp.ring,Lp.trim,Lp.ticks,Lp.lever);
  L.sway({rot:.7,period:7});
 }
 // everything inside the hole: floor, light, canals, cleaning ribbons, blades. Params: r (opening), fx fy (floor glide), dim, lit, o0-o3 (canal lit), g0-g3 (glow under the blades), w (ribbons), flush, warm
 const RS=1.2,HS=R+12,cv0=createCanvas(Math.ceil(2*HS*RS),Math.ceil(2*HS*RS)),cv1=createCanvas(cv0.width,cv0.height);
 function well(c,t,n){const q=p=>n.get(p,t),A0=c.globalAlpha,A=1,r=q('r')+1.6*Math.sin(t*2.1),fx=q('fx'),fy=q('fy');
  const main=c;c=cv0.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.setTransform(RS,0,0,RS,HS*RS,HS*RS);
  sprite(c,floorSp,fx,fy);
  let g=c.createRadialGradient(0,0,r*.35,0,0,Math.max(r+30,90));g.addColorStop(0,'rgba(20,8,6,0)');g.addColorStop(1,'rgba(20,8,6,.52)');c.fillStyle=g;c.fillRect(-R-9,-R-9,2*R+18,2*R+18);
  const dim=q('dim');if(dim>0){c.fillStyle=`rgba(9,9,24,${dim})`;c.fillRect(-R-9,-R-9,2*R+18,2*R+18)}
  const lit=q('lit');if(lit>0){g=c.createRadialGradient(0,0,0,0,0,Math.max(46,r*1.15));const k=lit*clamp(1.35-r/140,.4,1);g.addColorStop(0,`rgba(255,240,178,${.96*k})`);g.addColorStop(.45,`rgba(255,202,84,${.8*k})`);g.addColorStop(1,`rgba(236,140,30,${.35*k})`);c.fillStyle=g;c.fillRect(-R-9,-R-9,2*R+18,2*R+18);c.globalCompositeOperation='source-over'}
  ORI.forEach(([x,y],i)=>{const k=q('o'+i);if(k<=0)return;const X=x+fx,Y=y+fy,e=OR[i];c.globalCompositeOperation='screen';g=c.createRadialGradient(X,Y,0,X,Y,e*3);g.addColorStop(0,`rgba(255,210,110,${.9*k})`);g.addColorStop(.4,`rgba(246,180,60,${.5*k})`);g.addColorStop(1,'rgba(246,180,60,0)');c.fillStyle=g;c.fillRect(X-e*3,Y-e*3,e*6,e*6);c.globalCompositeOperation='source-over';c.globalAlpha=A*k;c.fillStyle='#6e3c12';c.beginPath();c.ellipse(X,Y,e,e*.92,0,0,7);c.fill();c.strokeStyle=PAL.yellow;c.lineWidth=5;c.beginPath();c.arc(X,Y,e+4,0,7);c.stroke();c.globalAlpha=A});
  const cl=q('cl');if(cl>0)ORI.forEach(([x,y],i)=>{const k=clamp(cl*1.6-i*.2);if(k<=0)return;const e=OR[i]+1,X=x+fx,Y=y+fy;g=c.createRadialGradient(X,Y+e*.42,0,X,Y+e*.1,e*1.15);g.addColorStop(0,'#f4faff');g.addColorStop(.5,'#a9c9f2');g.addColorStop(.85,PAL.blue2);g.addColorStop(1,PAL.blue);c.globalAlpha=k;c.fillStyle=g;c.beginPath();c.ellipse(X,Y,e*k,e*.92*k,0,0,7);c.fill();c.globalAlpha=A});
  const w=q('w');if(w>0)ORI.forEach(([x,y],i)=>{const k=clamp(w*1.6-i*.2);if(k<=0)return;for(let b=0;b<2;b++){const ph=-t*3.4+b*Math.PI+i;for(const[W0,col]of[[1.35,'rgba(30,60,120,.55)'],[1,b?PAL.sky:PAL.pale]]){c.beginPath();for(let u=0;u<=1.001;u+=.05){const rr=lerp(OR[i]*1.95,3,u*k),an=ph+u*5.2*k,X=x+fx+rr*Math.cos(an),Y=y+fy+rr*.94*Math.sin(an);u?c.lineTo(X,Y):c.moveTo(X,Y)}c.globalAlpha=A*k*(1-cl);c.lineCap='round';c.lineWidth=7*W0;c.strokeStyle=col;c.stroke()}}c.globalAlpha=A});
  // blades: eight sheets pivoting on the rim, overlapped the same way all round (drawn once per quarter so no blade is ever "last")
  if(r<R-1){const Rp=R+20,d=R+6-r,al=2*Math.asin(clamp(d/(2*Rp))),P=BL.map((b,i)=>{const th=i/8*TAU+.2,px=Rp*Math.cos(th),py=Rp*Math.sin(th),C=Math.cos(al),D0=Math.sin(al),x=px-(px*C-py*D0),y=py-(px*D0+py*C);return{b,x,y,f:Math.atan2(-y,-x)}});
   main.save();main.beginPath();main.arc(0,0,R+7,0,7);main.clip();for(let s=0;s<4;s++){const m=s*Math.PI/2,c=cv1.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.drawImage(cv0,0,0);c.setTransform(RS,0,0,RS,HS*RS,HS*RS);P.map(p=>({p,k:((p.f-m+3*Math.PI)%TAU+TAU)%TAU})).sort((a,b)=>a.k-b.k).forEach(({p})=>sprite(c,p.b,p.x,p.y,true));main.save();main.beginPath();main.moveTo(-3*Math.cos(m),-3*Math.sin(m));main.arc(-3*Math.cos(m),-3*Math.sin(m),R+30,m-.79,m+.79);main.closePath();main.clip();main.drawImage(cv1,-HS,-HS,2*HS,2*HS);main.restore()}main.restore()}
  else{main.save();main.beginPath();main.arc(0,0,R+7,0,7);main.clip();main.drawImage(cv0,-HS,-HS,2*HS,2*HS);main.restore()}
  c=main;c.save();
  const fl=q('flush'),wm=q('warm');if(wm>0||(fl>0&&fl<1)){c.beginPath();c.arc(0,0,R+7,0,TAU);c.closePath();c.moveTo(r+2,0);c.arc(0,0,r+2,0,TAU,true);c.closePath();c.clip();c.globalCompositeOperation='screen';if(wm>0){c.fillStyle=`rgba(255,186,76,${.36*wm})`;c.fillRect(-R-9,-R-9,2*R+18,2*R+18)}if(fl>0&&fl<1){const e=lerp(R+60,r-40,fl);g=c.createRadialGradient(0,0,Math.max(0,e-60),0,0,e+60);g.addColorStop(0,'rgba(255,214,130,0)');g.addColorStop(.5,'rgba(255,214,130,.85)');g.addColorStop(1,'rgba(255,214,130,0)');c.fillStyle=g;c.fillRect(-R-9,-R-9,2*R+18,2*R+18)}c.globalCompositeOperation='source-over'}
  c.restore();
  ORI.forEach(([x,y],i)=>{const k=q('g'+i);if(k<=0)return;c.globalCompositeOperation='screen';g=c.createRadialGradient(x,y,0,x,y,58);g.addColorStop(0,`rgba(255,190,70,${.95*k})`);g.addColorStop(.45,`rgba(250,160,40,${.45*k})`);g.addColorStop(1,'rgba(250,160,40,0)');c.fillStyle=g;c.fillRect(x-58,y-58,116,116);c.globalCompositeOperation='source-over'})}
 const W0=Lp.well,stop=(t,name,d=.42)=>{const[r,a]={ninja:[NINJA,23],cons:[CONS,0],trad:[TRAD,-23]}[name];W0.to(t,{r},d,'back');Lp.lever.to(t-.04,{rot:a},d*.8,'back');S.sfx(t,'tick',.8)};

 // ---------- b1: snap to ninja, dentin stays, the crack is only dashed ----------
 {const n0=at('b1','Ninja'),dn=at('b1','dentin'),nb=at('b1','Nobody'),te=at('b1','teeth');
  W0.set(-2,{r:TRAD,lit:.25}).to(-.45,{r:118},.8,'io');
  L.from(-.7,{s:.9,rot:-9},1.3,'soft');
  stop(n0+.02,'ninja',.5);W0.to(n0+.1,{lit:1},.4);Lp.beam.to(n0+.15,{a:.85},.45,'out').to(n0+1.2,{a:.6},.6,'sine').to(dn,{a:.95},.35,'sine').to(dn+.6,{a:.62},.8,'sine');
  S.callout('Ninja access',{x:196,y:664,tx:540,ty:LY,r:52,t0:n0+.42,t1:nb-.05,size:38});
  W0.set(-1,{flush:0}).to(dn-.12,{flush:1},.9,'sine').to(dn,{warm:.9},.5,'sine').to(nb,{warm:.15},.6,'sine');S.sfx(dn-.1,'slide',.5);
  Lp.crack.to(nb-.02,{v:.42},.7,'out').to(nb+.75,{v:.8},Math.max(.4,te-nb-.85),'sine').to(te-.05,{v:1},.45,'out');S.sfx(nb,'snip',.5);S.sfx(te-.05,'snip',.4);
  S.cam.to(.2,{s:1.045},B.b1.t1-.2,'sine').to(B.b2.t0-.1,{s:1},.7,'io')}

 // ---------- b2: side view, slice the neck, look at the cut face, compare what is lost ----------
 {const t0=B.b2.t0,cut=at('b2','2026')+.05,lid=at('b2','trial')-.05,ap=at('b2','tiny')-.42,op=at('b2','opening'),kp=at('b2','kept'),mo=at('b2','more'),nk=at('b2','neck');
  L.to(t0-.12,{fold:90,s:.86},.42,'in').set(t0+.31,{a:0});S.sfx(t0-.1,'flip',.7);
  const cy=-36,g=S.group({x:540,y:962,s:1.07,z:2}),top=S.group({}),bot=S.group({});
  const mk=(grp,ab)=>{const o=S.paper(half(G.svg(D.lowerMolar),cy,ab),{color:ab?'enamel':mix('dentin','marrow',.42),to:ab?mix('enamel','dentin',.3):mix('dentin','marrow',.75),lift:18,thick:5}),d=S.paper(half(G.svg(D.lowerMolarDentin),cy,ab),{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1}),p=S.paper(half(G.svg(D.lowerMolarPulp),cy,ab),{color:'pulp',to:mix('pulp','pdl',.25),lift:2,thick:0,rim:-1});grp.add(o,d,p)};
  mk(bot,false);mk(top,true);
  g.add(bot,top);g.from(t0+.28,{fold:90,s:.9},.42,'out').t0=t0+.28;
  const kn=S.paper(G.poly([[-560,-7],[560,-3],[560,3],[-560,7]]),{x:540,y:962+cy*1.06,color:'yellow',to:'gold',lift:10,thick:2,z:20});kn.from(cut-.1,{x:'-=1300'},.34,'in').exit(cut+.3,{x:'+=1300'},.3,'in');S.sfx(cut-.05,'snip',.9);
  top.to(cut+.2,{y:-16,rot:-1.5},.25,'out').to(lid,{x:760,y:-150,rot:46},.6,'in');S.sfx(lid,'whoosh',.6);
  bot.to(ap,{y:700,a:0},.6,'in');g.hide(ap+.7);
  // the cut face: a dentin ring 150 px thick all round, whatever the outline
  const H=G.smooth([[-84,-58],[-20,-70],[60,-66],[82,-20],[66,52],[8,78],[-56,56],[-88,4]]),out=G.offset(H,150),rings=[];
  const ringSheet=()=>S.paper([soften(out[0],3,220)[0],H[0]],{color:'dentin',to:mix('dentin','marrow',.42),lift:20,thick:7,paint:c=>{const o=out[0],h=H[0];c.lineCap='round';const r=rng(5);for(let i=0;i<h.length;i+=1){const a=h[i],b=o[i];for(let k=0;k<2;k++){const u=.04+r()*.5,v=u+.18+r()*.32;c.strokeStyle=k?'rgba(140,92,44,.16)':'rgba(255,244,214,.26)';c.lineWidth=2;c.beginPath();c.moveTo(lerp(a[0],b[0],u),lerp(a[1],b[1],u));c.lineTo(lerp(a[0],b[0],v),lerp(a[1],b[1],v));c.stroke()}}c.strokeStyle=mix('marrow','bronze',.35);c.lineWidth=16;c.beginPath();o.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.stroke()}});
  [[285,10.3,'Ninja',NINJA],[795,27.7,'Traditional',TRAD]].forEach(([x,pc,nm,rr],i)=>{
   const off0=pc/100*150,H1=G.offset(H,off0),mid=G.offset(H,off0/2)[0],g=S.group({x,y:938,z:6+(1-i)});
   const hole=S.paper(H1,{color:DARK,to:'#3a2620',lift:0,thick:0,rim:0,shadow:0,along:[...mid,mid[0]],alongW:off0*2.6+30}),core=S.paper(G.offset(H,3),{color:DARK,to:'#3a2620',lift:0,thick:0,rim:0,shadow:0});
   const old=S.dyn((c,t,n)=>{c.strokeStyle=PAL.enamel;c.lineWidth=5;c.beginPath();H[0].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.stroke()});old.set(-1,{a:0});
   const band=S.paper([H1[0],H[0]],{color:'yellow',to:'gold2',lift:5,thick:3,rough:.2,along:[...mid,mid[0]],alongW:off0*2.6+30});
   const st=kp-.2,DU=1.15;hole.set(-1,{reveal:0}).to(st,{reveal:1},DU,'sine');band.set(-1,{reveal:0}).to(st,{reveal:1},DU,'sine');
   // the bur that shaves the wall: its head is as wide as the dentin it takes, and it runs once round the canal
   const pm=G.smooth([...mid,mid[0]],false)[0],PL=[0];for(let k=1;k<pm.length;k++)PL.push(PL[k-1]+Math.hypot(pm[k][0]-pm[k-1][0],pm[k][1]-pm[k-1][1]));const pAt=u=>{const d=u*PL[PL.length-1];let k=1;while(k<PL.length-1&&PL[k]<d)k++;const v=(d-PL[k-1])/((PL[k]-PL[k-1])||1);return[lerp(pm[k-1][0],pm[k][0],v),lerp(pm[k-1][1],pm[k][1],v)]};
   const br=Math.max(13,off0/2+3),bur=S.group({x:pAt(0)[0],y:pAt(0)[1]}),bb=S.group({});bb.add(S.paper(G.strip([[0,0],[76,-104]],[br*.7+4,18]),{color:'steel',to:'#8fa0b8',lift:22,thick:4,rough:.3}),S.paper(G.strip([[72,-98],[140,-190]],[38,44]),{color:'#35507f',to:'#1a2a4d',lift:26,thick:7,rough:.3}),S.paper(G.star(0,0,br*.86,br*1.12,12),{color:'#eef3fa',to:'#9fb0c8',lift:12,thick:4,rough:.3}));bb.sway({x:1.6,rot:1.4,period:.09});bur.add(bb);
   bur.from(st-.34,{x:300,y:-420,a:0},.32,'out');for(let k=0;k<22;k++){const u=(k+1)/22,p=pAt(E.sine(u));bur.to(st+DU*k/22,{x:p[0],y:p[1]},DU/22,'lin')}bur.exit(st+DU+.04,{x:340,y:-460},.3,'in');
   const cr=rng(20+i),nC=i?15:6,crumbs=[];for(let k=0;k<nC;k++){const u=(k+.5)/nC,p=pAt(E.sine(u)),A=cr()*TAU,q=S.paper(G.blob(0,0,5+cr()*4,4+cr()*3,{seed:k+3,amp:.25}),{x:p[0],y:p[1],color:'yellow',to:'gold2',lift:9,thick:2,res:.8});q.show(st+DU*u);q.to(st+DU*u,{x:'+='+(60*Math.cos(A)).toFixed(0),y:'+='+(60*Math.sin(A)-20).toFixed(0),rot:200},.34,'out').exit(st+DU*u+.34,{y:'+=330',a:0},.45,'in');crumbs.push(q)}
   old.to(nk-.05,{a:.95},.2);band.to(nk-.05,{lift:26,s:1.06},.16,'out').exit(nk+.12,{y:'+=620',rot:i?26:-20},.55,'in');
   g.add(ringSheet(),core,hole,old,band,...crumbs,bur);rings.push(g);
   // enter as the cut face on the stump, then turn to face us and slide apart
   g.set(-1,{x:540,y:926,s:.6,fold:80}).to(ap-.02,{fold:0,s:1,y:938},.55,'out').to(ap+.22,{x},.62,'back');g.show(lid+.02);
   g.sway({rot:.8,period:6,phase:i*.4});
   if(!i){const dn=at('b2','dentin');g.to(dn-.04,{s:1.045},.22,'out').to(dn+.2,{s:1},.5,'spring')}
   // tag with the size of the opening beside its name
   const tg=S.group({x,y:656,z:30}),w=measure(nm,40,700)+120;tg.add(S.paper(G.rrect(-w/2,-36,w,72,36),{color:'#1b2338',to:'#141b2c',lift:12,thick:3,rough:.3,paint:c=>{c.fillStyle='enamel';c.fillStyle=PAL.dentin;c.beginPath();c.arc(-w/2+42,0,24,0,7);c.fill();c.fillStyle='#120c12';c.beginPath();c.arc(-w/2+42,0,i?18:5.5,0,7);c.fill();c.fillStyle=PAL.enamel;c.font=font(40,700);c.textBaseline='alphabetic';c.fillText(nm,-w/2+80,14)}}));
   tg.from((i?op+.12:at('b2','tiny'))-.05,{y:'-=34',s:.7,a:0},.42,'back');S.sfx(i?op+.12:at('b2','tiny'),'tap',.6);tg.exit(B.b3.t0-.18,{y:'-=90',a:0},.28);
   // number
   const N=S.counter({x:x-34,y:1240,size:128,suffix:'%',from:0,color:i?'enamel':'yellow',z:30}),lo=S.text('lost',{x:x+(i?128:122),y:1262,size:46,weight:600,color:'enamel',z:30});lo.k.x[0].b+=i?16:14;
   N.from(st+.05,{a:0},.2).to(st+.05,{v:i?28:10},DU-.05,'sine');lo.from(st+.6,{a:0,x:'-=20'},.3);for(const q of[N,lo])q.exit(B.b3.t0-.18,{y:'+=120',a:0},.3);
   g.to(B.b3.t0-.1,{fold:89,y:1040,x:i?880:200,s:.8},.42,'in');g.hide(B.b3.t0+.32)});
  S.sfx(ap,'whoosh',.6);S.sfx(kp-.18,'slide',.7);S.sfx(nk+.1,'drop',.5)}

 // ---------- b3 and b4: the lab bench ----------
 const SC=.82,TY=1010,XL=200,XR=880,out0=G.svg(D.lowerMolar)[0];
 const shaft=(w,y1=-116)=>{const p=[];for(let x=-w*1.12;x<=w*1.121;x+=w/8)p.push([x,topY(out0,x)-4]);return[[...p,[w,y1],[-w,y1]]]};
 const notch=(d,w)=>{const p=G.svg(d)[0],o=[];let done=false;for(const q of p){if(Math.abs(q[0])<w*1.12&&q[1]<-170){if(!done){done=true;const T=x=>topY(p,x);o.push([-w*1.12,T(-w*1.12)],[-w,-112],[w,-112],[w*1.12,T(w*1.12)])}}else o.push(q)}return[o]};
 const chamber=half(G.svg(D.lowerMolarPulp),-34,true),canals=half(G.svg(D.lowerMolarPulp),-34,false);
 // a cusp shears off along FR: from the wall of the opening to the outside of the crown (side -1 = left cusp)
 const FR={19:[[19,-206],[60,-190],[100,-168],[130,-130],[152,-102],[210,-70]],84:[[84,-132],[108,-120],[134,-98],[150,-82],[210,-48]]};
 const split=(poly,w,side)=>{const q0=poly[0].map(([x,y])=>[x*side,y]),J=[],rn=rng(w),F=FR[w];for(let i=0;i<F.length-1;i++){const n=Math.ceil((F[i+1][0]-F[i][0])/9);for(let k=0;k<n;k++)J.push([lerp(F[i][0],F[i+1][0],k/n),lerp(F[i][1],F[i+1][1],k/n)+(i+k?(rn()-.5)*13:0)])}J.push(F[F.length-1]);
  const fy=x=>{if(x<=J[0][0])return J[0][1];for(let i=1;i<J.length;i++)if(x<=J[i][0])return lerp(J[i-1][1],J[i][1],(x-J[i-1][0])/(J[i][0]-J[i-1][0]));return J[J.length-1][1]},P=[];
  q0.forEach((a,i)=>{const b=q0[(i+1)%q0.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let k=0;k<n;k++)P.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])});
  const N=P.length,ins=P.map(([x,y])=>x>=w-3&&y<fy(x));let st=0;while(!(ins[st]&&!ins[(st+N-1)%N]))st++;const run=[],rest=[];let k=0;while(ins[(st+k)%N])run.push(P[(st+k++)%N]);for(;k<N;k++)rest.push(P[(st+k)%N]);
  const xa=run[0][0],xb=run[run.length-1][0],path=J.filter(p=>p[0]>Math.min(xa,xb)&&p[0]<Math.max(xa,xb)),up=xa<xb?path:[...path].reverse(),back=q=>[q.map(([x,y])=>[x*side,y])];return{frag:back([...run,...[...up].reverse()]),rest:back([...rest,...up])}};
 const labTooth=(x,w,name,col,fill)=>{const g=S.group({x,y:TY,s:SC,z:4}),p={},side=w<50?-1:1;
  const root=c=>{c.fillStyle=mix('dentin','marrow',.42);c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.lineTo(260,420);c.lineTo(-260,420);c.fill()},oS=notch(D.lowerMolar,w),dS=notch(D.lowerMolarDentin,w),oO={color:'enamel',to:mix('enamel','dentin',.28),lift:18,thick:5,paint:root},dO={color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1};
  p.outer=S.paper(oS,{...oO});p.dentin=S.paper(dS,{...dO});const so=split(oS,w,side),sd=split(dS,w,side);p.restO=S.paper(so.rest,{...oO,rough:.6});p.restD=S.paper(sd.rest,{...dO,rough:.6});
  p.frag=S.group({px:150*side,py:-84});p.frag.add(S.paper(so.frag,{...oO,lift:22,thick:6,rough:.6}),S.paper(sd.frag,{...dO,rough:.6}));for(const q of[p.restO,p.restD,p.frag])q.show(1e9);
  // hot line along the break, then crumbs
  const L0=FR[w].slice(0,-1).map(([x,y])=>[x*side,y]);p.hot=S.dyn((c,t,n)=>{const v=n.get('v',t);if(v<=0)return;c.lineCap=c.lineJoin='round';c.beginPath();L0.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));for(const[W1,al]of[[74,.1],[48,.16],[28,.28],[12,.9]]){c.lineWidth=W1;c.strokeStyle=W1<20?`rgba(255,232,190,${al*v})`:`rgba(255,110,50,${al*v})`;c.stroke()}});p.hot.set(-1,{v:0});
  p.snap=T=>{p.outer.hide(T);p.dentin.hide(T);p.restO.show(T);p.restD.show(T);p.frag.show(T);p.hot.to(T-.14,{v:1},.13,'in').to(T+.03,{v:0},.4,'out');
   p.frag.to(T,{x:14*side,y:-14,rot:9*side},.11,'out').to(T+.12,{y:158},.6,'bounce').to(T+.12,{x:4*side,rot:23*side},.45,'io');
   const q=rng(w);for(let i=0;i<9;i++){const A=rad(-90+side*(q()*120-20)),d=60+q()*110,m=L0[i%L0.length],b=S.paper(G.blob(0,0,6+q()*7,5+q()*5,{seed:i+2,amp:.3}),{x:m[0],y:m[1],color:i%3?'dentin':'enamel',to:'marrow',lift:8,thick:3});b.show(T);b.to(T,{x:'+='+(d*Math.cos(A)).toFixed(0),rot:260*side},.75,'out').to(T,{y:'+='+(d*Math.sin(A)*.8).toFixed(0)},.24,'out').exit(T+.24,{y:220,a:0},.5,'in');g.add(b)}
   S.sfx(T,'thud',.9);S.sfx(T+.02,'tear',.6);S.sfx(T+.38,'tap',.4);return g};
  p.gp=S.paper(canals,{color:'orange',to:mix('orange','rust',.4),lift:1,thick:0,rim:-1});
  p.cav=S.paper(chamber,{color:'#54382a',to:'#2c1c1a',lift:0,thick:0,rim:-1,shadow:0});p.wall=S.paper(G.poly([[-w*1.1,-205],[w*1.1,-205],[w+2,-100],[-w-2,-100]]),{color:'#9c7446',to:'#54382a',lift:0,thick:0,rim:0,shadow:0,rough:.4});
  g.add(p.wall,p.outer,p.dentin,p.restO,p.restD,p.gp,p.cav);
  if(fill){p.fill=S.group({});p.fill.add(S.paper(chamber,{color:'#bcd2f0',to:'#9dbbe2',lift:0,thick:0,rim:0,shadow:0}),S.paper(shaft(w),{color:'#dbe8fa',to:'#bcd2f0',lift:2,thick:2,rough:.4}));g.add(p.fill)}
  p.cr=S.group({});g.add(p.frag,p.hot,p.cr);
  // resin block that holds the roots, with the name of the group on its face
  p.block=S.paper(G.rrect(-186,86,372,268,18),{color:'#3a568a',to:'#1a2a4d',lift:16,thick:7,rough:.5,paint:c=>{c.fillStyle='rgba(170,200,245,.20)';c.fillRect(-190,86,380,20);c.fillStyle=PAL[col];c.fillRect(-190,222,380,76);c.fillStyle=PAL.night;c.font=font(52,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText(name,0,278)}});
  g.add(p.block);g.parts=p;return g};
 const benchY=TY+354*SC;
 const bench=S.paper(G.rect(-120,benchY,1320,190),{color:'#4a3320',to:'#2a1e18',lift:20,thick:5,z:0,paint:c=>{c.fillStyle='rgba(255,214,150,.16)';c.fillRect(-120,benchY,1320,8)}});
 bench.from(B.b3.t0-.1,{y:'+=300'},.6,'soft').exit(B.b5.t0+.05,{y:'+=420'},.45,'in');
 // press: gold bar across both teeth, steel feet
 const press=S.group({x:540,y:0,z:14});
 const feet=[-1,1].map(d=>S.group({x:d*235}));
 {const y=TY-306*SC;feet.forEach(f=>f.add(S.paper(G.rect(-26,-700,52,y+580),{color:'steel',to:'#8797ad',lift:12,thick:4,rough:.3,paint:c=>{c.fillStyle='rgba(20,30,60,.16)';for(let k=-700;k<y;k+=26)c.fillRect(-26,k,52,6)}}),S.paper(G.svg(`M-34 ${y-74} L34 ${y-74} L26 ${y-22} L92 ${y-22} L92 ${y-2} L-92 ${y-2} L-92 ${y-22} L-26 ${y-22}Z`),{color:'steel',to:'#8fa0b8',lift:12,thick:4,rough:.3})));
  press.add(feet[0],feet[1],S.paper(G.rrect(-660,y-120,1320,50,10),{color:'gold',to:'gold2',lift:22,thick:8}))}
 {const t0=B.b3.t0,br=at('b3','break'),rv=at('b3','review'),sm=at('b3','small'),st=at('b3','studies'),ln=at('b3','leans'),yes=at('b3','yes');
  const A=labTooth(XL,19,'Ninja','yellow'),C=labTooth(XR,84,'Traditional','steel');
  [A,C].forEach((g,i)=>{g.set(-1,{x:i?775:305,s:.92,y:TY-35});g.from(t0+.28+i*.05,{fold:89,y:1040},.55,'back');g.to(at('b3','harder')-.3,{s:SC,y:TY},.42,'io').to(rv-.45,{x:i?XR:XL},.6,'io');g.to(br-.0,{rot:i?1.6:-1.6},.12,'sine').to(br+.14,{rot:0},.5,'spring')});S.sfx(t0+.3,'thud',.5);
  const hd=at('b3','harder');press.set(-1,{y:-24});press.from(hd-.12,{y:-560},.55,'back').to(br-.05,{y:0},.14,'in').to(br+.12,{y:-24},.4,'back');S.sfx(br+.05,'tap',.7);[A,C].forEach((g,i)=>g.to(br+.07,{sy:.975},.07,'out').to(br+.15,{sy:1},.4,'spring'));
  feet.forEach((f,i)=>f.to(rv-.45,{x:(i?1:-1)*340},.6,'io'));
  // five small studies fan out between the teeth
  const fan=S.group({x:540,y:1160,z:24,s:.96}),r=rng(4);
  for(let i=0;i<5;i++){const c=S.group({rot:(i-2)*13}),rows=[.95,.7,.86];c.add(S.paper(G.rrect(-54,-396,108,168,10),{color:i%2?'cream':'#fffaf0',to:'tan',lift:14,thick:4,rough:.7,paint:q=>{q.save();q.translate(-6,-342);q.scale(.56,.56);q.fillStyle=PAL.blue2;const m=G.svg(D.mini)[0];q.beginPath();m.forEach((p,k)=>k?q.lineTo(...p):q.moveTo(...p));q.fill();q.restore();q.fillStyle='rgba(42,84,160,.35)';rows.forEach((w,k)=>q.fillRect(-40,-288+k*17,80*rows[(k+i)%3],8))}}));c.sway({rot:.8,period:4,phase:i*.2});fan.add(c);c.from(rv-.12+i*.15,{rot:'-=70',y:260,a:0},.5,'back');S.sfx(rv-.1+i*.15,'tick',.5)}
  fan.to(ln-.05,{rot:-5,x:546},.5,'back');
  const five=S.text('5',{x:540,y:1096,size:190,color:'yellow',z:29});five.from(sm-.08,{s:.3,a:0,rot:-14},.45,'back');S.sfx(sm-.08,'pop',.5);
  const tg=S.tag('lab studies',{x:540,y:1232,size:40,z:30});tg.from(st-.1,{s:.5,a:0},.4,'back');S.sfx(st-.1,'tap',.4);
  // press down: the wide access gives way first
  press.to(ln+.02,{y:0},Math.max(.18,yes-ln-.12),'in');
  C.parts.snap(yes-.02);const c2=K.crack(S,[[-18,-207],[-60,-191],[-100,-168],[-118,-146]],{w:13});A.parts.cr.add(c2);c2.open(yes+.42,.35,'out');
  C.to(yes-.02,{rot:2.6,x:'+=8'},.12,'out').to(yes+.12,{rot:0},.5,'spring');A.to(yes+.42,{rot:-1.2},.1,'out').to(yes+.52,{rot:0},.4,'spring');
  S.cam.to(yes-.02,{y:9},.06,'out').to(yes+.05,{y:0},.35,'spring');
  const b4=B.b4.t0;[A,C].forEach((g,i)=>g.exit(b4-.02+i*.06,{y:'+=620',rot:i?16:-16},.45,'in'));fan.exit(b4-.16,{y:'+=620',rot:-14},.42,'in');for(const q of[tg,five])q.exit(b4-.16,{a:0,y:'+=60'},.24,'in');
  press.to(b4-.1,{y:-560},.4,'in')}
 {const t0=B.b4.t0,yr=at('b4','2021'),sty=at('b4','study'),mt=at('b4','matched'),rs=at('b4','restored'),fd=at('b4','found'),no=at('b4','no'),sg=at('b4','significant'),ed=at('b4','edge');
  const A=labTooth(XL,19,'Ninja','yellow',true),C=labTooth(XR,84,'Traditional','steel',true);
  [A,C].forEach((g,i)=>{g.from(t0+.3+i*.1,{y:TY-900,rot:i?-10:10},.6,'soft');S.sfx(t0+.62+i*.1,'thud',.4);
   g.to(mt-.12,{x:540+(i?6:-6)},.4,'io').to(mt+.42,{x:i?XR:XL},.42,'back');
   g.parts.fill.set(-1,{y:-560,a:0}).set(rs-.13+i*.08,{a:1}).to(rs-.12+i*.08,{y:0},.42,'bounce');
   g.parts.snap(sg+.02);
   g.to(sg+.02,{rot:i?2:-2},.1,'out').to(sg+.14,{rot:0},.5,'spring');
   g.exit(B.b5.t0+i*.05,{y:'+=620',rot:i?14:-14},.45,'in')});
  // outlines line up: a gold trace of the shared outline
  const tr=S.dyn((c,t,n)=>{const v=n.get('v',t);if(v<=0)return;c.lineJoin='round';for(const[w,col]of[[16,'rgba(40,24,10,.5)'],[9,PAL.yellow]]){c.lineWidth=w;c.strokeStyle=col;c.beginPath();const m=Math.round(out0.length*v);out0.slice(0,m+1).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));if(v>=1)c.closePath();c.stroke()}},{x:540,y:TY,s:SC,z:12});tr.set(-1,{v:0}).to(mt+.05,{v:1},.34,'io').exit(mt+.44,{a:0},.18);tr.t0=mt-.2;S.sfx(mt+.1,'tick',.7);S.sfx(rs+.05,'drop',.6);
  // the 2021 study
  const card=S.group({x:540,y:978,z:30});card.add(S.paper(G.rrect(-160,-215,320,430,16),{color:'cream',to:'tan',lift:26,thick:6,paint:c=>{c.fillStyle=PAL.navy;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(112,700);c.fillText('2021',0,-98);c.fillStyle=PAL.gold;c.fillRect(-160,-66,320,8);const m=G.svg(D.mini)[0];for(const[x,w]of[[-62,5],[62,20]]){c.save();c.translate(x,24);c.scale(1,1);c.fillStyle=PAL.blue;c.beginPath();m.forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p));c.fill();c.fillStyle=PAL.cream;c.fillRect(-w,-72,w*2,46);c.restore()}c.fillStyle=PAL.navy;c.font=font(46,700);c.fillText('60 molars',0,152);c.font=font(34,600);c.globalAlpha=.8;c.fillText('extracted',0,194)}}));
  card.from(yr-.12,{flip:92,y:'-=60'},.5,'back').exit(Math.max(sty+.35,mt-.42),{y:'-=700',rot:12},.4,'in');S.sfx(yr-.1,'flip',.8);
  press.to(rs+.3,{y:-24},.45,'out').to(fd-.1,{y:0},.2,'in').to(sg+.5,{y:-20},.5,'out');S.cam.to(sg+.02,{y:9},.06,'out').to(sg+.09,{y:0},.35,'spring');
  // force columns to scale, 0.4 px per newton, on the bench
  [['yellow',949,541-93],['steel',903,541+93]].forEach(([c,v,x],i)=>K.stat(S,{x,y:benchY,w:170,h:v*.4,color:c,value:String(v),sub:'newtons',z:20}).from(fd+.05+i*.05,{wipe:0},Math.max(.5,sg-fd-.05),'sine').to(ed-.05+i*.08,{s:1.03},.16,'out').to(ed+.13+i*.08,{s:1},.35,'spring').exit(B.b5.t0+.02,{y:'+=560'},.45,'in'));S.sfx(fd+.05,'slide',.7);
  press.exit(B.b5.t0-.02,{y:-560},.4,'in')}

 // ---------- b5: the lens is a clock ----------
 {const t0=B.b5.t0,cl=at('b5','clearer'),ac=at('b5','access'),sh=at('b5','shaping'),tw=at('b5','20'),mi=at('b5','minutes');
  L.set(t0+.12,{a:1,fold:0,s:1,x:540,y:1900,flip:200}).to(t0+.14,{y:LY},.7,'soft').to(t0+.14,{flip:0},.8,'out');S.sfx(t0+.15,'whoosh',.7);
  W0.set(t0-.1,{r:112,lit:.2,warm:0}).to(t0+.5,{r:150},.7,'sine');Lp.beam.set(t0-.1,{a:0});Lp.crack.set(t0-.1,{v:0});Lp.lever.set(t0-.1,{rot:-8});
  Lp.ticks.to(cl-.12,{v:1},.8,'out');Lp.plate.to(cl-.1,{x:-90},.35,'in');Lp.lever.to(cl-.1,{rot:-90},.6,'io');Lp.hand.to(cl+.35,{wipe:1},.4,'out');Lp.knob.to(cl-.1,{s:0},.3,'in').to(B.b6.t0+.2,{s:1},.4,'back');for(let i=0;i<4;i++)S.sfx(cl-.05+i*.16,'tick',.45);
  W0.to(ac-.05,{r:NINJA},.45,'back').to(ac,{lit:1},.4);S.sfx(ac-.05,'snip',.7);Lp.beam.to(ac+.1,{a:.55},.4);
  // file through the pinhole: the part below the hole is hidden as it goes down
  const f=K.file(S,{x:0,y:4,s:.86,rot:-42});f.parts.shaft.o.dir='down';const mv=(t,dy,d,e='sine')=>{f.parts.shaft.to(t,{y:dy,wipe:1-dy/386-.03},d,e);f.parts.stop.to(t,{y:dy},d,e);f.parts.handle.to(t,{y:dy},d,e)};
  f.from(sh-.3,{x:-420,y:-460,a:0},.42,'out');mv(sh+.12,120,.3);let u=sh+.45;const e1=B.b6.t0-.5;for(let i=0;u<e1;i++,u+=.3)mv(u,i%2?125:64,.28);
  f.exit(B.b6.t0-.25,{x:-520,y:-560},.35,'in');
  const MINS=62.67-42.17,sweep=MINS*6,arc=[];for(let i=0;i<=24;i++){const a=rad(-90+sweep*i/24);arc.push([205*Math.cos(a),205*Math.sin(a)])}
  const wedge=S.paper(G.arc(0,0,80,334,-90,-90+sweep),{color:'yellow',to:'gold2',lift:10,thick:4,rough:.4,along:arc,alongW:276});
  wedge.set(-1,{reveal:0}).to(tw-.1,{reveal:1},1,'io');Lp.lever.to(tw-.1,{rot:-90+sweep},1,'io');
  const nx=212*Math.cos(rad(-90+sweep/2)),ny=212*Math.sin(rad(-90+sweep/2));
  const num=S.text('+20',{x:nx+2,y:ny-14,size:112,color:'night',lift:2,sh:.2}),sm=S.text('min extra',{x:nx+4,y:ny+62,size:46,weight:700,color:'night',lift:1,sh:.1});
  num.from(tw+.42,{s:.4,a:0},.45,'back');sm.from(mi+.25,{a:0,y:'+=20'},.35,'out');S.sfx(tw-.1,'slide',.8);S.sfx(tw+.45,'pop',.6);
  L.add(wedge,num,sm,f);const k=L.kids;for(const n of[f,sm,num,wedge]){k.splice(k.indexOf(n),1)}k.splice(k.indexOf(Lp.ring),0,wedge,num,sm);k.splice(k.indexOf(Lp.lever),0,f);
  const e=B.b6.t0-.2;[wedge,num,sm].forEach((n,i)=>n.exit(e+i*.03,{y:'+=760',rot:i?0:24,a:0},.5,'in'))}

 // ---------- b6 and b7: what the opening shows ----------
 const LX=372,LS=.9;
 {const t0=B.b6.t0,ex=at('b6','extracted'),mol=at('b6','molars'),nj=at('b6','ninja'),rv=at('b6','revealed'),mb=at('b6','MB2'),th=at('b6','third'),wi=at('b6','Widened'),six=at('b6','60%');
  L.to(t0-.12,{x:LX,s:LS},.75,'io');Lp.hand.to(t0-.2,{wipe:0},.25,'in');Lp.lever.to(t0,{rot:23},.6,'io');Lp.plate.to(t0+.1,{x:0},.4,'out');Lp.ticks.to(t0-.1,{v:0},.4);
  Lp.mouth.to(ex-.12,{s:.93,a:0},.4,'in');Lp.crown.to(ex-.1,{s:1.036},.22,'out').to(ex+.14,{s:1},.5,'spring');S.sfx(ex-.08,'pop',.6);
  // light through the pinhole, the floor glides under it: three canals pass, the fourth stays under the blade
  Lp.beam.to(t0+.1,{a:.22},.4);W0.to(t0+.1,{lit:.3},.3);
  const g=(t,i,d=.42)=>W0.to(t,{fx:-ORI[i][0],fy:-ORI[i][1]},d,'io').to(t+d*.7,{['o'+i]:1},.2,'out').to(t+d+.28,{['o'+i]:0},.2);
  const a0=ex+.05,dt=(nj-.1-a0)/3;for(let i=0;i<3;i++){g(a0+dt*i,i,Math.min(.45,dt*.6));S.sfx(a0+dt*i+.3,'tick',.5)}
  const sx=-ORI[3][0]+26,sy=-ORI[3][1]-34;W0.to(rv-.1,{fx:sx,fy:sy},.6,'io');
  const mk=S.dyn((c,t)=>{c.lineWidth=12;c.strokeStyle='rgba(40,22,12,.8)';c.beginPath();c.arc(0,0,27,0,7);c.stroke();c.lineWidth=7;c.strokeStyle=PAL.yellow;c.stroke()},{x:LX+(ORI[3][0]+sx)*LS,y:LY+(ORI[3][1]+sy)*LS,z:20});
  mk.from(mb-.08,{s:3,a:0},.4,'out').exit(wi-.05,{a:0,s:.6},.2);
  S.callout('MB2',{x:112,y:656,tx:LX+(ORI[3][0]+sx)*LS,ty:LY+(ORI[3][1]+sy)*LS,r:30,t0:mb,t1:wi-.05,size:40});
  // widened
  stop(wi-.04,'trad',.6);W0.to(wi,{fx:0,fy:0,lit:.42},.5,'io');Lp.beam.to(wi,{a:0},.3);
  for(let i=0;i<4;i++)W0.to(wi+.42+i*.13,{['o'+i]:1},.25,'back');S.sfx(wi+.1,'slide',.6);
  const c2=S.callout('MB2',{x:112,y:656,tx:LX+ORI[3][0]*LS,ty:LY+ORI[3][1]*LS,r:24,t0:wi+.75,t1:at('b7','Conservative')+.1,size:40});
  // right-hand card: opening, number, 60 teeth
  const PX=904,card=S.group({x:PX,y:968,z:10});card.add(S.paper(G.rrect(-134,-350,268,700,34),{color:'#1a2135',to:'#141b2c',lift:24,thick:4,rough:.4}));card.from(t0-.05,{x:'+=460'},.65,'soft').exit(B.b8.t0-.2,{x:'+=460'},.4,'in');S.sfx(t0,'slide',.6);
  const nameTag=(s,a,b)=>{const q=S.text(s,{x:0,y:-306,size:s.length>9?40:46,weight:700,color:'yellow',lift:3});q.from(a,{y:'+=26',a:0},.3,'out');if(b!==undefined)q.exit(b,{y:'-=26',a:0},.18);card.add(q)};
  const cons=at('b7','Conservative'),clo=at('b7','close');
  nameTag('Ninja',nj-.08,wi-.1);nameTag('Traditional',at('b6','traditional')-.1,cons-.1);nameTag('Conservative',cons+.08);
  {const a=S.text('60',{x:0,y:-222,size:112,color:'enamel',lift:5}),b=S.text('extracted',{x:0,y:-140,size:42,weight:600,color:'enamel',lift:3});a.from(ex-.1,{s:.4,a:0},.4,'back').exit(mb-.12,{y:'-=30',a:0},.18);b.from(ex+.1,{y:'+=26',a:0},.3,'out').exit(mb-.12,{y:'-=20',a:0},.18);card.add(a,b)}
  const num=S.counter({x:0,y:-222,size:112,suffix:'%',from:0,color:'enamel',lift:5});num.from(mb+.08,{a:0},.2).to(mb+.2,{v:32},Math.max(.6,th-mb),'lin').to(six-.65,{v:60},.85,'lin').to(clo+.02,{v:53},.45,'lin');card.add(num);
  const lab=S.text('MB2 found',{x:0,y:-140,size:42,weight:600,color:'enamel',lift:3});lab.from(mb+.08,{a:0},.2);card.add(lab);
  // 60 teeth, 6 by 10: 32% of 60 = 19, 53% = 32, 60% = 36
  const mini=G.svg(D.mini),X=i=>(i%6-2.5)*40,Y=i=>-72+Math.floor(i/6)*41,ic=.29;
  for(let i=0;i<60;i++){const a=S.paper(mini,{x:X(i),y:Y(i),s:ic,color:'#7f8da6',to:'#66758f',lift:4,thick:3,res:.6,px:0,py:0});a.from(t0+.35+i*.013,{s:0},.3,'back');card.add(a);
   if(i<36){const u=i<19?mb+.2+(i/19)*Math.max(.6,th-mb):six-.7+(i-19)/17*.85,b=S.paper(mini,{x:X(i),y:Y(i),s:ic,color:'yellow',to:'gold2',lift:7,thick:3,res:.6,px:0,py:0});b.from(u,{s:.05},.3,'back');
    if(i>=32){b.exit(clo+(i-32)*.12,{a:0},.25);const o=S.paper(G.add(mini,G.tf(G.offset(mini,-9),{})),{x:X(i),y:Y(i),s:ic,color:'yellow',lift:2,thick:0,rim:0,res:.6,px:0,py:0});o.from(clo+(i-32)*.12,{a:0},.25);card.add(o)}card.add(b)}}
  S.sfx(th-.1,'pop',.6);S.sfx(six-.1,'pop',.6)}
 {const t0=B.b7.t0,cons=at('b7','Conservative'),su=at('b7','suggest'),nd=at('b7','needs'),mi=at('b7','microscope'),ul=at('b7','ultrasonics'),e=B.b8.t0;
  stop(cons-.02,'cons',.6);
  for(let i=0;i<4;i++)W0.to(su-.25+(i===3?-.45:0),{['o'+i]:0},.5);W0.to(su,{lit:.1},.7).to(su,{dim:.5},.9,'sine').to(mi+.1,{dim:.15},.4);
  // microscope ring: MB2 at 2.5 times its size
  const Z=2.5,mx=LX+ORI[3][0]*LS+22,my=LY+ORI[3][1]*LS+22,m=S.group({x:mx,y:my,z:30}),RM=168;
  const arm=S.paper(G.strip([[-150,-150],[-260,-250],[-420,-330]],[92,120]),{color:'#e8edf5',to:'#aab8cd',lift:20,thick:7}),glass=S.paper(G.ellipse(0,0,RM+4),{color:'#e2bb7a',to:'#c4965a',lift:0,thick:0,rim:0,shadow:0,paint:c=>{c.lineCap='round';c.fillStyle='rgba(112,72,38,.5)';c.beginPath();c.moveTo(-70,-200);c.bezierCurveTo(-60,-60,-70,40,-10,220);c.lineTo(260,220);c.lineTo(260,-120);c.bezierCurveTo(120,-90,40,-110,-10,-200);c.fill();c.strokeStyle='rgba(64,36,22,.85)';c.lineWidth=13;c.beginPath();c.moveTo(-54,-124);c.quadraticCurveTo(-34,-60,-14,6);c.quadraticCurveTo(14,90,60,200);c.stroke();c.lineWidth=10;c.beginPath();c.moveTo(-54,-124);c.quadraticCurveTo(60,-60,190,-90);c.stroke();c.fillStyle='rgba(92,54,28,.75)';c.beginPath();c.arc(-52,-122,42,0,7);c.fill();c.fillStyle='#1d100d';c.beginPath();c.arc(-52,-122,30,0,7);c.fill()}});
  const lid=S.paper(G.blob(-12,6,40,36,{seed:4,amp:.1}),{color:'#cda064',to:'#b5854a',lift:2,thick:1,rough:.8}),hole=S.dyn((c,t,n)=>{const v=n.get('v',t),k=n.get('k',t);c.fillStyle='rgba(92,54,28,.75)';c.beginPath();c.arc(-12,6,lerp(12,34,v),0,7);c.fill();c.fillStyle=k>0?mix('#1d100d','#6e3c12',k):'#1d100d';c.beginPath();c.arc(-12,6,lerp(8,26,v),0,7);c.fill();if(k>0){c.globalCompositeOperation='screen';const g=c.createRadialGradient(-12,6,0,-12,6,100);g.addColorStop(0,`rgba(255,206,104,${.95*k})`);g.addColorStop(.4,`rgba(250,180,60,${.5*k})`);g.addColorStop(1,'rgba(250,180,60,0)');c.fillStyle=g;c.beginPath();c.arc(-12,6,100,0,7);c.fill();c.globalCompositeOperation='source-over';c.strokeStyle=PAL.yellow;c.globalAlpha*=k;c.lineWidth=9;c.beginPath();c.arc(-12,6,35,0,7);c.stroke()}});hole.set(-1,{v:0,k:0});
  const ring=S.paper(G.add(G.ellipse(0,0,RM+36),G.ellipse(0,0,RM)),{color:'gold',to:'gold2',lift:28,thick:8,rough:.3}),sheen=S.dyn(c=>{c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=9;c.lineCap='round';c.beginPath();c.arc(0,0,RM-18,-2.5,-1.8);c.stroke();c.beginPath();c.arc(0,0,RM-18,-1.65,-1.5);c.stroke()});
  m.add(arm,glass,hole,sheen,ring);S.nodes=S.nodes.filter(q=>q!==lid);
  m.from(mi-.3,{x:'-=560',y:'-=330',rot:-24},.6,'soft');S.sfx(mi-.25,'whoosh',.7);
  // ultrasonic tip: slim, steel, shivering; dentin crumbs lift off
  const tip=S.group({x:mx-8,y:my+2,z:40,rot:-40}),body=S.group({});
  body.add(S.paper('M-3 0 C-2 60 -8 110 -9 168 L11 168 C9 110 4 60 3 0Z',{color:'#eef3fa',to:'#9fb0c8',lift:12,thick:3,rough:.2}),S.paper('M-15 160 L17 160 L24 222 L-22 222Z',{color:'steel',to:'#8597b0',lift:12,thick:4,rough:.2}),S.paper(G.rrect(-32,214,66,150,20),{color:'#35507f',to:'#1a2a4d',lift:18,thick:6,rough:.3,paint:c=>{c.fillStyle=PAL.gold;c.fillRect(-34,236,70,12)}}));
  body.sway({x:3.2,rot:.5,period:.11});tip.add(body);tip.from(ul-.32,{x:'+=360',y:'+=430'},.42,'out');tip.to(ul+.45,{x:'+=34',y:'+=40'},.3,'io');S.sfx(ul-.1,'tick',.6);S.sfx(ul+.1,'tick',.5);
  hole.to(ul+.02,{v:1},.5,'sine').to(ul+.32,{k:1},.35,'out');S.sfx(ul+.35,'pop',.6);
  const r=rng(12);for(let i=0;i<16;i++){const a=-150+r()*200,d=50+r()*96,q=S.paper(G.blob(0,0,4+r()*5,3+r()*4,{seed:i+2,amp:.3}),{x:mx-12,y:my+6,color:'dentin',to:'marrow',lift:6,thick:2,z:36}),u=ul-.02+r()*.55;q.show(u);q.to(u,{x:'+='+(d*Math.cos(rad(a))).toFixed(0),y:'+='+(d*Math.sin(rad(a))).toFixed(0),rot:220},.5,'out').exit(u+.45,{a:0,y:'+=30'},.25)}
  const o=e-.22;m.exit(o,{x:'-=620',y:'-=300',rot:-20},.36,'in');tip.exit(o,{x:'+=300',y:'+=520'},.34,'in')}

 // ---------- b8: in patients ----------
 {const t0=B.b8.t0,pa=at('b8','patients'),co=at('b8','cohort'),he=at('b8','healing'),non=at('b8','None'),nj=at('b8','ninja'),fr=at('b8','fractures'),e=B.b9.t0;
  L.to(t0-.12,{fold:90},.38,'in').set(t0+.27,{a:0});S.sfx(t0-.1,'flip',.6);
  const gap=520,s=.84,j=K.jaw(S,{x:540-gap*s/2,y:998,s,gap,pulp:'orange',z:2}),T1=j.parts.teeth[1],T2=j.parts.teeth[2];
  // fourth tooth so the row runs off the right edge too
  {const X=2*gap,o=G.offset(G.svg(D.lowerMolar),9)[0].map(([a,b])=>[a+X,Math.max(b,26)]),q=S.paper([o],{color:'pdl',lift:0,thick:0,rim:0,rough:.6,shadow:0});j.add(q);j.kids.pop();j.kids.splice(1,0,q);j.add(K.tooth(S,{x:X,y:0,s:1}))}
  T2.add(S.paper(D.lowerMolarPulp,{color:'orange',to:mix('orange','pdl',.25),lift:0,thick:0,rim:-1}));
  [[T1,50],[T2,88]].forEach(([T,w])=>T.add(S.paper(chamber,{color:'#bcd2f0',to:'#9dbbe2',lift:0,thick:0,rim:0,shadow:0}),S.paper(shaft(w),{color:'#dbe8fa',to:'#b4cdf0',lift:2,thick:2,rough:.4})));
  const les=[0,gap].map((x,i)=>{const q=S.paper(G.blob(0,0,78,70,{seed:3}),{x:x-105,y:328,color:'red',to:'#8d2430',lift:2,rim:0,px:0,py:0}).sway({rot:3,period:4});j.add(q);j.kids.pop();j.kids.splice(1,0,q);q.from(co-.1+i*.08,{s:0},.6,'spring');q.to(he-.15,{s:.5},Math.max(1.2,at('b8','openings')-he),'sine');return q});S.sfx(co-.1,'pop',.6);S.sfx(he-.1,'slide',.6);
  j.from(t0+.12,{y:'+=760'},.75,'soft').exit(e-.18,{y:'+=820'},.45,'in');S.sfx(t0+.2,'thud',.5);
  const xl=540-gap*s/2,xr=540+gap*s/2,tag=(n,x,t,rr)=>{const g=S.group({x,y:664,z:30}),w=measure(n,40,700)+120;g.add(S.paper(G.rrect(-w/2,-36,w,72,36),{color:'#1b2338',to:'#141b2c',lift:12,thick:3,rough:.3,paint:c=>{c.fillStyle=PAL.dentin;c.beginPath();c.arc(-w/2+42,0,24,0,7);c.fill();c.fillStyle='#120c12';c.beginPath();c.arc(-w/2+42,0,rr,0,7);c.fill();c.fillStyle=PAL.enamel;c.font=font(40,700);c.textBaseline='alphabetic';c.fillText(n,-w/2+80,14)}}));g.from(t,{y:'-=34',s:.7,a:0},.4,'back').exit(e-.2,{a:0},.2);S.sfx(t,'tap',.5);return g};
  const A=tag('Smaller',xl-30,pa+.1,11),C=tag('Traditional',xr+30,pa+.3,18);
  S.cam.to(he-.5,{s:1.035,y:12},1.1,'io').to(non-.55,{s:1,y:0},.6,'io');
  // no ninja: an empty dashed stop between the two
  const g=S.group({x:540,y:657,z:34,s:.9});g.add(S.dyn((c,t)=>{c.rotate(t*.5);c.lineCap='round';for(const[w,col]of[[17,'rgba(30,18,12,.85)'],[9,PAL.yellow]]){c.lineWidth=w;c.strokeStyle=col;for(let i=0;i<8;i++){c.beginPath();c.arc(0,0,42,i*TAU/8,i*TAU/8+.42);c.stroke()}}}));
  g.from(non-.1,{s:2.4,a:0},.45,'back').exit(e-.2,{a:0},.2);S.sfx(non-.05,'tick',.6);
  const nt=S.tag('No ninja',{x:540,y:735,size:36,z:36});nt.from(nj-.1,{s:.5,a:0},.4,'back').exit(e-.2,{a:0},.2);S.sfx(nj-.05,'pop',.5);
  // fractures not compared: the dashed crack again, on both crowns
  [T1,T2].forEach((T,i)=>{const d=dashed((i?[[106,-284],[101,-230],[100,-176],[106,-138],[128,-112],[146,-96]]:[[64,-264],[61,-220],[64,-182],[84,-154],[118,-126],[156,-92]]),{w:12,on:34,gap:18});T.add(d);d.to(fr-.1+i*.1,{v:1},.75,'out')});S.sfx(fr-.05,'snip',.6)}

 // ---------- b9: the canals set the size ----------
 {const t0=B.b9.t0,ca=at('b9','canals'),si=at('b9','size'),sv=at('b9','dentin'),op=at('b9','open'),fi=at('b9','find'),cn=at('b9','clean');
  L.set(t0+.1,{a:1,fold:88,flip:0,x:540,y:LY,s:.84}).to(t0+.12,{fold:0},.55,'out').to(t0+.12,{s:1},.7,'back');S.sfx(t0+.1,'whoosh',.6);
  W0.set(t0-.05,{r:NINJA,lit:.3,dim:0,warm:0,fx:0,fy:0});for(let i=0;i<4;i++)W0.set(t0-.05,{['o'+i]:0});Lp.lever.set(t0-.05,{rot:23});Lp.beam.set(t0-.05,{a:.3});
  // nearest canal first: each one pushes the blades back to its own edge
  const ord=[3,1,2,0],span=Math.max(.6,si-ca+.25);ord.forEach((k,i)=>{const d=Math.hypot(...ORI[k])+OR[k]+4,t=ca-.05+i*span/4;W0.to(t-.12,{['g'+k]:1},.25,'out').to(t+.06,{r:Math.max(d,60)},.32,'back').to(t+.35,{['g'+k]:.25},.4);S.sfx(t+.06,'tick',.55)});
  W0.to(ca+span*.98,{r:CONS},.3,'back');Lp.lever.to(ca,{rot:0},span,'io');Lp.beam.to(ca+.3,{a:0},.6);W0.to(si,{lit:.42},.5);
  W0.set(sv-.2,{flush:0}).to(sv-.15,{flush:1},.9,'sine').to(sv,{warm:1},.5).to(op+.3,{warm:.45},.8);S.sfx(sv-.1,'slide',.5);W0.to(op-.05,{r:CONS+15},.22,'out').to(op+.2,{r:CONS},.5,'spring');Lp.knob.to(op-.05,{s:1.16},.2,'out').to(op+.18,{s:1},.45,'spring');S.sfx(op-.02,'tick',.5);
  for(let i=0;i<4;i++){W0.to(op-.3,{['g'+i]:0},.4);W0.to(fi-.35+i*.14,{['o'+i]:1},.28,'back')}for(let i=0;i<4;i++)S.sfx(fi-.35+i*.14,'tick',.45);
  W0.set(t0-.05,{w:0,cl:0}).to(cn-.2,{w:1},.7,'sine').to(cn+.32,{cl:1},.6,'out');S.sfx(cn-.15,'slide',.5);S.sfx(cn+.4,'pop',.5);Lp.mouth.set(t0-.05,{a:1,s:1});
  Lp.crack.set(t0-.05,{v:.43,a:.92});
  S.cam.to(si,{s:1.02,y:-6},2.4,'sine')}
 S.coverAt=B.b1.t1-.12;S.coverCam={s:1.17,x:-34,y:96};
};
