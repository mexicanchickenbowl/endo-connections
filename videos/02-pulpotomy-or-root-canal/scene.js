// 02 Pulpotomy or root canal. Hero: a molar with its access open and a gold two-leaf hatch across the chamber floor.
// Code used all the way through: gold hatch shut = pulpotomy (red pulp stays in the roots). Orange canals = root canal. Red swell = bleeding.
module.exports=(S,T)=>{
 const {K,G,D,E,PAL,mix,lerp,clamp,rng,measure,font}=T,B=S.B,at=(b,w,n)=>S.at(b,w,n);
 S.world('house',{gx:880,gy:430});{const n0=S.nodes.length;S.dust({n:9});S.nodes.slice(n0).forEach(n=>n.o.order=-40)} // specks stay behind the teeth
 S.headline('b1',{sub:'For irreversible pulpitis'});
 S.headline('b2',{text:'Similar at\n12–18 months'});
 S.headline('b6',{sub:'Within 4 weeks, PROVE trials'});

 // ---------- shapes, in tooth coordinates (same frame as K.tooth) ----------
 const CAV=[[-76,-310],[-83,-200],[-87,-130],[-88,-72],[-89,-36],[-105,40],[-119,120],[-121,200],[-112,290],[-107,304],[-102,290],[-101,200],[-94,120],[-75,40],[-55,-31],[-30,-41],[0,-44],[30,-41],[55,-31],[75,40],[98,120],[109,200],[112,290],[117,304],[122,290],[130,200],[123,120],[107,40],[91,-36],[90,-72],[89,-130],[87,-200],[84,-310]];
 const cav=G.smooth(CAV,false)[0];
 // cut the open access, chamber and canals out of a closed tooth outline
 const cut=d=>{const p=G.svg(d)[0],on=q=>q[1]<-190&&q[0]>-79&&q[0]<86,i0=p.findIndex(on);let i1=i0;p.forEach((q,i)=>{if(on(q))i1=i});const yl=p[i0-1][1],yr=p[i1+1][1],h=cav.length/2,c=cav.filter((q,i)=>i<h?q[1]>yl+2:q[1]>yr+2);return[[...p.slice(0,i0),...c,...p.slice(i1+1)]]};
 const OUT=cut(D.lowerMolar),DEN=cut(D.lowerMolarDentin);
 // roof of the crown over the access, following the real occlusal outline
 const roof=(()=>{const p=G.svg(D.lowerMolar)[0].filter(q=>q[1]<-250&&q[0]>-79&&q[0]<86);return p})();
 const canal=(side,g)=>{const c=side<0?[[-72,-44],[-73,-20],[-90,40],[-106.5,120],[-111,200],[-107,298]]:[[73,-44],[74,-20],[91,40],[110.5,120],[119.5,200],[117,298]],w=[22,20,18,15,12,5];return G.strip(c,t=>2*lerp(w[Math.min(4,Math.floor(t*5))],w[Math.min(5,Math.floor(t*5)+1)],t*5%1)+g)[0]};
 const CAN=[canal(-1,4),canal(1,4)];
 // instrumented canals are wider than the natural ones, so the gutta-percha sits over the dentin edge
 const GPS=[-1,1].map(sd=>G.strip(sd<0?[[-73,-38],[-75,-16],[-90,40],[-106.5,120],[-111,200],[-107,300]]:[[74,-38],[76,-16],[91,40],[110.5,120],[119.5,200],[117,300]],t=>{const w=[21,20,18,16,12.5,5],i=Math.min(4,Math.floor(t*5));return 2*lerp(w[i],w[i+1],t*5-i)})[0]);
 const line=(c,p)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q))};
 const mids=s=>G.smooth(s<0?[[-72,-44],[-73,-20],[-90,40],[-106.5,120],[-111,200],[-107,298]]:[[73,-44],[74,-20],[91,40],[110.5,120],[119.5,200],[117,298]],false)[0];

 // identical sheets are baked once and shared by every copy of the tooth, so cuts between copies are seamless and memory stays low
 const POOL={},pool=(n,k)=>{const b=n.bake;n.bake=()=>POOL[k]||(POOL[k]=b());return n};
 // sheet whose outline depends on m, baked on demand
 const sheet=(shape,o)=>{const n=S.paper(shape,o);S.nodes.pop();return n.bake()};
 const flex=(fn,o={},step=20,c={})=>{const n=S.group(o);n.kids=null;n.shape=1;n.bakeAt=m=>{const i=Math.round(Math.max(0,m)*step);if(!c[i]){const q=fn(i/step);c[i]=sheet(q.shape,q.o)}return c[i]};return n};
 // bleeding: two beads at the canal openings that grow, join and fill the chamber. m 0..1.4
 const swellTop=(x,m)=>{const a=58*Math.min(1,m*2.6)*(1-.55*Math.min(1,m)),w=20+26*m,d=104*Math.max(0,m-.12);return -30-a*(Math.exp(-(((x+72)/w)**2))+Math.exp(-(((x-73)/w)**2)))-d*(1-.42*(x/100)**2)-4*m*Math.sin(x/17+m*9)};
 const swell=()=>flex(m=>{const p=[];for(let x=-104;x<=104;x+=6)p.push([x,swellTop(x,m)]);return{shape:[[...p,[104,-26],[-104,-26]]],o:{color:'#ea5a55',to:'#a82a30',seed:71,rough:.6,thick:0,shadow:0,rim:1.6,res:2.2,paint:c=>{c.lineCap='round';c.strokeStyle='rgba(255,205,190,.55)';c.lineWidth=6;c.beginPath();for(let x=-58;x<=-14;x+=4){const y=swellTop(x,m)+15;x===-58?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();c.beginPath();for(let x=2;x<=12;x+=4){const y=swellTop(x,m)+15;x===2?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();c.fillStyle='rgba(120,14,26,.28)';[[-52,-44,9],[34,-52,12],[62,-38,7],[-10,-46,7]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r*Math.min(1,m),0,7);c.fill()})}}}},{lift:0},20,POOL.swell=POOL.swell||{});

 // ---------- the molar ----------
 const HX=84,HY=-55,RES=1.85;
 const plank=side=>S.paper(G.rrect(side<0?2:-HX-1,-9,HX-1,18,5),{color:'#fbd056',to:'gold2',px:0,py:0,lift:5,thick:2,rough:.4,res:2.4,paint:c=>{c.strokeStyle='rgba(120,72,10,.45)';c.lineWidth=2;for(const u of[.36,.68]){const x=-side*HX*u;line(c,[[x,-9],[x,9]]);c.stroke()}c.fillStyle='rgba(255,246,205,.75)';c.fillRect(side<0?4:-HX,-7,HX-4,3);c.fillStyle='rgba(120,72,10,.6)';for(const u of[.2,.52,.86]){c.beginPath();c.arc(-side*HX*u,1,2.4,0,7);c.fill()}}});
 // o: angle of the leaves, m level of the bleeding, gp canals filled, hatch, fill
 const mol=({x=540,y=1000,s=1,order=10,angle=0,m=0,gp=false,hatch=true,fill=false,lid=false,low=false}={})=>{
  const g=S.group({x,y,s,order}),p={},slot=S.group();
  p.rear=S.paper(G.offset(G.svg(D.lowerMolar),-7),{color:'#3a2018',lift:18,thick:0,rim:0,res:RES,paint:c=>{const q=c.createLinearGradient(0,-300,0,-40);q.addColorStop(0,'#b7a68c');q.addColorStop(.17,'#a08a68');q.addColorStop(.2,'#7d5a3a');q.addColorStop(.62,'#4a2a1e');q.addColorStop(1,'#2c1612');c.fillStyle=q;c.fillRect(-200,-320,400,300);c.fillStyle='#26120f';c.fillRect(-200,-40,400,400)}});
  p.pulp=S.paper(CAN,{color:'#d9534c',to:'#a93436',lift:0,thick:0,rim:0,rough:.4,shadow:0,res:RES+.4,paint:c=>{c.lineCap='round';for(const sd of[-1,1]){const q=mids(sd),off=(d,a,f)=>q.map(([X,Y],i)=>{const k=1-i/q.length*.75;return[X+d*k+a*k*Math.sin(Y/f+sd),Y]});c.strokeStyle='rgba(255,176,150,.85)';c.lineWidth=3.4;line(c,off(-7,2.4,17));c.stroke();c.strokeStyle='rgba(104,20,44,.8)';c.lineWidth=3;line(c,off(6,2.4,21));c.stroke();c.strokeStyle='rgba(250,205,110,.8)';c.lineWidth=1.8;line(c,off(0,3.2,13));c.stroke()}}});
  p.gp=S.paper(GPS,{color:'#ff9236',to:'#e2620f',lift:2,thick:1,rim:.8,rough:.4,shadow:0,res:RES+.4,dir:'up',paint:c=>{c.lineCap='round';c.strokeStyle='rgba(255,226,180,.75)';c.lineWidth=4;for(const sd of[-1,1]){line(c,mids(sd).filter(q=>q[1]>-26&&q[1]<240).map(([X,Y])=>[X-6*(1-(Y+44)/420),Y]));c.stroke()}}});if(!gp)p.gp.set(-9,{wipe:0});
  p.swell=swell();p.swell.set(-9,{m});if(!m)p.swell.set(-9,{a:0});
  p.hinges=[-1,1].map(d=>S.paper(G.ellipse(0,0,11),{x:d*(HX-1),y:HY,color:'gold2',to:'bronze',lift:3,thick:1.5,res:2.4,paint:c=>{c.fillStyle='#4a2c0e';c.beginPath();c.arc(0,0,4,0,7);c.fill()}}));
  p.L=plank(-1);p.R=plank(1);p.L.set(-9,{x:-HX+1,y:HY,rot:-angle});p.R.set(-9,{x:HX-1,y:HY,rot:angle});
  const base=hatch&&!low?-60:-34;
  p.base=S.paper([[[-100,base-46],[-40,base-42],[20,base-46],[100,base-43],[100,base+4],[-100,base+4]]],{color:'#cdd3d6',to:'#a9b3ba',lift:0,thick:0,shadow:0,rim:1,res:RES,rough:.6});
  p.fill=S.paper([[...roof,[92,base-44],[20,base-46],[-40,base-42],[-92,base-46]]],{color:'#fffdf7',to:'#e4e0d8',lift:0,thick:0,shadow:0,rim:1.4,res:RES,rough:.6,paint:c=>{c.strokeStyle='rgba(130,120,105,.42)';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-54,-262);c.quadraticCurveTo(-20,-246,10,-256);c.quadraticCurveTo(44,-262,72,-252);c.stroke();c.beginPath();c.moveTo(10,-256);c.lineTo(8,-228);c.stroke()}});
  if(!fill){p.base.set(-9,{a:0});p.fill.set(-9,{a:0})}
  slot.add(p.pulp,p.swell,p.base,p.fill);if(hatch)slot.add(p.hinges,p.L,p.R);else S.nodes=S.nodes.filter(n=>n!==p.L&&n!==p.R&&!p.hinges.includes(n));
  p.outer=S.paper(OUT,{color:'enamel',to:mix('enamel','dentin',.28),lift:9,sh:.75,thick:3,rough:.9,res:RES,paint:c=>{c.fillStyle=mix('dentin','marrow',.42);c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.lineTo(260,420);c.lineTo(-260,420);c.fill();c.strokeStyle='rgba(180,150,110,.22)';c.lineWidth=3;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-185+i*7,-190+i*30);c.quadraticCurveTo(-170+i*7,-130+i*22,-132+i*2,-80+i*8);c.stroke();c.beginPath();c.moveTo(185-i*7,-190+i*30);c.quadraticCurveTo(170-i*7,-130+i*22,134-i*2,-80+i*8);c.stroke()}}});
  p.dentin=S.paper(DEN,{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1,rough:.6,res:RES,paint:c=>{c.lineWidth=1.6;const h=cav.length/2;cav.forEach(([X,Y],i)=>{if(i%2||Y<-230||Y>270||Math.abs(X)<50)return;const sd=i<h?-1:1,outer=Math.abs(X)>(Y<-30?70:Math.abs(sd<0?-90-Y*.08:91+Y*.12));const d=outer?sd:-sd;c.strokeStyle='rgba(150,104,48,.17)';c.beginPath();c.moveTo(X+d*4,Y);c.quadraticCurveTo(X+d*30,Y-(Y<-60?14:4),X+d*62,Y-(Y<-60?34:-10));c.stroke()})}});
  for(const k of['rear','pulp','gp','outer','dentin'])pool(p[k],k);pool(p.base,'base'+base);pool(p.fill,'fill'+base);pool(p.L,'L');pool(p.R,'R');p.hinges.forEach(h=>pool(h,'hinge'));
  g.add(p.rear,slot,p.outer,p.dentin,p.gp);
  if(lid){const pts=[...roof,[89,-168],[88,-146],[50,-136],[0,-140],[-50,-136],[-86,-146],[-84,-168]];p.lid=S.paper([pts],{color:'enamel',to:'dentin',lift:6,thick:3,rough:.7,res:RES,paint:c=>{c.fillStyle=PAL.dentin;c.beginPath();c.moveTo(-100,-236);c.quadraticCurveTo(-70,-224,-50,-214);c.quadraticCurveTo(-18,-238,14,-238);c.quadraticCurveTo(48,-236,74,-208);c.lineTo(100,-226);c.lineTo(100,-100);c.lineTo(-100,-100);c.fill()}});g.add(p.lid)}
  g.parts=p;g.slot=slot;
  g.leaf=(t,a,d=.4,e='io',which='LR')=>{if(which.includes('L'))p.L.to(t,{rot:-a},d,e);if(which.includes('R'))p.R.to(t,{rot:a},d,e);return g};
  g.level=(t,v,d=.5,e='io')=>{p.swell.set(t-.001,{a:1});p.swell.to(t,{m:v},d,e);return g};
  g.dry=t=>{p.swell.set(t,{a:0});return g};
  // two heartbeats of bleeding pushing the leaves
  g.beat=(t,v=1,a=42,k=1)=>{g.level(t,v+.16*k,.13,'out');g.level(t+.13,v,.3,'sine');g.leaf(t,a+13*k,.13,'out');g.leaf(t+.13,a,.32,'sine');return g};
  g.seal=(t,drop=230)=>{p.base.set(t-.001,{a:1});p.base.from(t,{y:`-=${drop}`},.34,'in');p.base.k.a=p.base.k.a;p.fill.set(t+.139,{a:1});const q=p.fill;q.to(t+.13,{y:-drop-60},0);q.to(t+.14,{y:0},.36,'in');return g};
  return g};
 // steel hand file, tip at 0,0, pointing down
 const hfile=({x=0,y=0,s=1,rot=0,len=190,color='purple'}={})=>{const g=S.group({x,y,s,rot}),a=[],b=[];for(let i=0;i<=30;i++){const u=i/30,w=2.2+u*7.5,k=i%2?1.6*u+.5:0;a.push([-(w+k),-u*len]);b.unshift([w+(i%2?0:1.6*u+.5),-u*len])}
  const sh=S.paper([[...a,...b]],{color:'#eef3f8',to:'#8fa3b8',lift:7,thick:2,rough:.2,res:2.4,paint:c=>{for(let y=-4;y>-len+22;y-=7+(-y/len)*5){const w=3+(-y/len)*9;c.strokeStyle='rgba(38,56,84,.62)';c.lineWidth=2+(-y/len)*1.8;c.beginPath();c.moveTo(-w,y+w*.55);c.lineTo(w,y-w*.55);c.stroke()}c.fillStyle='#aebccb';c.fillRect(-14,-len-2,28,24)}});
  const st=S.paper(G.rrect(-19,-len*.8-7,38,14,6),{color:'#e6565b',to:'#a82a30',lift:5,thick:2,res:2}),h=S.paper(G.svg(`M-14 ${-len+4} L14 ${-len+4} L22 ${-len-16} C30 ${-len-40} 20 ${-len-58} 25 ${-len-84} C28 ${-len-110} 22 ${-len-126} 0 ${-len-126} C-22 ${-len-126} -28 ${-len-110} -25 ${-len-84} C-20 ${-len-58} -30 ${-len-40} -22 ${-len-16}Z`),{color,to:mix(color,'night',.35),lift:10,thick:5,res:2,paint:c=>{c.strokeStyle='rgba(20,20,60,.4)';c.lineWidth=4;for(let k=0;k<6;k++){c.beginPath();c.moveTo(-30,-len-26-k*14);c.lineTo(30,-len-26-k*14);c.stroke()}c.fillStyle='rgba(255,255,255,.3)';c.fillRect(-16,-len-112,6,96)}});
  g.add(sh,st,h);return g};
 // drops thrown up by the swell, in tooth coordinates
 const spit=(g,t,n=4,seed=1,k=1)=>{const r=rng(seed);for(let i=0;i<n;i++){const x=-46+92*(i+.5)/n+r()*10,q=S.paper(D.drop,{x,y:-118,s:.075+r()*.05,color:'#ea5a55',to:'#b52f35',lift:5,thick:1,res:.5,px:0,py:0});g.slot.add(q);const h=(60+r()*70)*k,dx=(r()-.5)*50;q.show(t);q.to(t,{x:x+dx},.7,'lin').to(t,{y:-118-h},.3,'out').to(t+.3,{y:-70},.34,'in');q.t1=t+.64}};

 // ---------- jaw behind a close-up (no middle tooth: the hero is its own node) ----------
 const jawBack=(o)=>{const j=K.jaw(S,{pulp:'pulp',...o});j.o.order=o.order??2;j.parts.tooth.kids=[];pool(j.parts.bone,'jb');pool(j.parts.gum,'jg');j.parts.sockets.forEach((n,i)=>pool(n,'js'+i));j.parts.teeth.forEach((t,i)=>{if(i!==1)for(const k in t.parts)pool(t.parts[k],'jt'+k)});return j};
 // ---------- specimen block: a tooth-sized piece of jaw on a labelled plinth ----------
 const uu=X=>Math.abs(((X/398+.5)%1+1)%1-.5)*2,HW=196;
 const plinth=(label,sub)=>S.paper(G.rrect(-HW-14,362,2*HW+28,sub?122:70,12),{color:'#1b2030',to:'#1d2c4a',lift:12,thick:5,rough:.4,res:1.6,paint:c=>{c.textAlign='center';c.textBaseline='alphabetic';if(sub){c.fillStyle=PAL.enamel;c.font=font(42,600);c.fillText(sub,0,409);c.fillStyle=PAL.yellow;c.font=font(54,700);c.fillText(label,0,466)}else{c.fillStyle=PAL.enamel;c.font=font(48,700);c.fillText(label,0,414)}}});
 const block=(o={},label='',sub='')=>{const g=S.group(o),r=rng(7),sp=[...Array(110)].map(()=>[r()*2*HW-HW,48+r()*320,5+r()*11,r()]),crest=[],gu=[];
  for(let X=-HW;X<=HW;X+=14)crest.push([X,30-34*Math.pow(uu(X),2.2)]);for(let X=-HW;X<=HW;X+=14)gu.push([X,-34-120*Math.pow(uu(X),3.2)]);for(let X=HW;X>=-HW;X-=14)gu.push([X,64+10*Math.sin(X/60)-14*uu(X)]);
  const b=S.paper([[...crest,[HW,380],[-HW,380]]],{color:'bone',to:mix('bone','marrow',.35),lift:16,thick:5,res:1.4,paint:c=>{for(const[X,Y,R,k]of sp){c.fillStyle=k>.5?'rgba(176,132,74,.85)':'rgba(196,154,94,.75)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.35)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}}});
  const so=G.offset(G.svg(D.lowerMolar),9)[0].map(([a,c])=>[a,Math.max(c,26)]),q=S.paper([so],{color:'pdl',lift:0,thick:0,rim:0,rough:.6,shadow:0}),m=S.paper([gu],{color:'gum',to:mix('gum','pulp',.22),lift:8,thick:4,res:1.4});
  pool(b,'bb');pool(q,'bq');pool(m,'bm');g.add(b,q,m);if(label){g.plate=plinth(label,sub);g.add(g.plate)}return g};

 // ---------- the seesaw: two blocks on a gold beam, five trial sheets between them ----------
 const RX=540,RY=1280,BH=92,BL=480,SS=.775,OX=322,OY=-BH-432*SS; // tooth origin inside the rig
 const trialCard=()=>S.paper(G.rrect(-66,-88,132,176,8),{color:'cream',to:'#e9dcbd',lift:9,thick:3,px:0,py:250,res:1.6,paint:c=>{c.fillStyle=PAL.blue;c.fillRect(-50,-70,72,13);c.fillStyle='rgba(27,50,102,.8)';c.fillRect(-50,-48,100,8);c.fillStyle='rgba(42,84,160,.30)';for(let k=0;k<4;k++)c.fillRect(-50,-28+k*15,[100,92,97,60][k],7);[[.42,'#c9d3de'],[.42,'#3f73c4']].forEach(([h],i)=>{c.fillStyle=i?PAL.blue2:PAL.gold2;c.fillRect(-34+i*40,74-86*h,28,86*h)})}});
 const rig=(order=20)=>{const g=S.group({x:RX,y:RY,order}),r={g};
  r.ful=S.paper('M-58 44 L-13 -8 C-6 -16 6 -16 13 -8 L58 44Z',{x:RX,y:RY+3,color:'gold2',to:'bronze',lift:14,thick:5,order:order-1,px:0,py:0});
  r.slot=S.paper(G.rrect(-BL,-BH,2*BL,BH,12),{color:'#1c2638',to:'#22304c',lift:10,thick:2,rough:.4,px:0,py:0,paint:c=>{c.strokeStyle='rgba(242,191,71,.85)';c.lineWidth=5;c.setLineDash([20,15]);c.strokeRect(-BL+7,-BH+7,2*BL-14,BH-14);c.setLineDash([])}});
  r.gold=S.paper(G.rrect(-BL,-BH,2*BL,BH,12),{color:'#fbd056',to:'gold2',lift:4,thick:5,rough:.5,px:0,py:0,dir:'right',paint:c=>{c.fillStyle='rgba(255,246,205,.6)';c.fillRect(-BL,-BH+5,2*BL,5);c.fillStyle='rgba(120,72,10,.5)';for(const X of[-BL+22,BL-22])for(const Y of[-BH+24,-20]){c.beginPath();c.arc(X,Y,6,0,7);c.fill()}}});
  g.add(r.slot,r.gold);
  r.bA=block({x:-OX,y:OY,s:SS},'Pulpotomy');r.bC=block({x:OX,y:OY,s:SS},'Root canal');
  r.A=mol({x:-OX,y:OY,s:SS,fill:true});r.C=mol({x:OX,y:OY,s:SS,gp:true,hatch:false,fill:true});
  r.cards=[-1,-.5,0,.5,1].map((k,i)=>{const c=trialCard();c.set(-9,{x:0,y:-470,rot:k*18});return c});
  g.add(r.cards,r.bA,r.bC,r.C,r.A);return r};

 // ======================================================================= b1: the hatch stops the file
 const CS=1.45,CY=1186,CS3=1.72,CY3=1148;
 const jaw=jawBack({x:540,y:CY,s:CS,order:2}),H=mol({x:540,y:CY,s:CS,order:24,angle:84});
 const f1=hfile({x:48,y:-420,rot:-2});H.slot.add(f1);f1.sway({rot:.7,period:.9});
 const tD=at('b1',"doesn't"),tR=at('b1','root'),slam=tD+.12;
 f1.set(-9,{y:-262}).to(-.7,{y:-168},tD+.75,'sine').to(slam-.02,{y:-66},.2,'in').to(slam+.18,{y:-138},.24,'out').to(slam+.42,{y:-112},.45,'sine');
 f1.to(tR-.2,{y:-66},.2,'in').to(tR,{y:-150},.26,'out').to(tR+.26,{y:-122},.5,'sine');
 H.leaf(slam-.2,0,.2,'in');H.leaf(slam,7,.08,'out').leaf(slam+.08,0,.1,'in');
 [H,jaw].forEach(n=>n.to(slam,{y:'+=7'},.06,'out').to(slam+.06,{y:'-=7'},.4,'spring'));
 S.sfx(slam,'thud',.9).sfx(slam+.18,'tap',.7).sfx(tR,'tap',.6);
 const hit=(t)=>{const q=S.glow({x:48,y:-62,r:120,color:'#ffe9a8',a:0});H.slot.add(q);q.to(t-.01,{a:.95},.03).to(t+.04,{a:0},.4,'out')};hit(slam+.18);hit(tR);
 S.callout('Pulp stays',{x:868,y:1130,tx:540+93*CS,ty:CY+34*CS,r:30,t0:at('b1','always')+.1,t1:B.b2.t0-.25,size:40});
 S.cam.to(-.5,{s:1.045},B.b2.t0,'sine');
 f1.exit(B.b2.t0-.3,{y:'-=520'},.35,'in');

 // ======================================================================= b2: five trials, level beam
 const t2=B.b2.t0-.1,R2=rig(20);S.cam.to(t2,{s:1},.8);
 H.set(t2,{a:0});R2.g.show(t2);
 const toRig=(n,x)=>{n.to(t2,{x},.85,'io').to(t2,{y:OY,s:SS},.85,'io')};
 for(const n of[R2.A,R2.C]){n.set(-9,{x:0,y:CY-RY,s:CS})}toRig(R2.A,-OX);toRig(R2.C,OX);R2.C.show(t2+.02);
 // the twin starts as the same tooth and is filled on the way
 for(const n of[R2.A,R2.C]){n.parts.base.set(-9,{a:0});n.parts.fill.set(-9,{a:0})}
 R2.C.parts.gp.set(-9,{wipe:0}).to(t2+.45,{wipe:1},.7,'io');
 R2.A.seal(t2+.75);R2.C.seal(t2+.9);S.sfx(t2+1.2,'tap',.5);
 jaw.to(t2,{y:'+=900'},.55,'in').set(t2+.56,{a:0});S.sfx(t2,'whoosh',.6);
 R2.bA.from(t2+.3,{y:'+=700'},.6,'soft');R2.bC.from(t2+.36,{y:'+=700'},.6,'soft');
 for(const n of[R2.slot,R2.gold])n.from(t2+.42,{y:'+=420'},.6,'soft');R2.ful.from(t2+.5,{y:'+=300'},.55,'soft');S.sfx(t2+.8,'thud',.45);
 const tF=at('b2','five');R2.cards.forEach((c,i)=>{c.from(tF-.1+i*.14,{y:'-=560',rot:'+=40'},.45,'soft');S.sfx(tF+i*.14,'flip',.35)});
 const five=S.text('5 trials',{size:74,color:'enamel',lift:6}),low=S.text('randomized',{size:38,weight:600,color:'enamel',lift:4});R2.g.add(five,low);five.set(-9,{x:0,y:-240});low.set(-9,{x:0,y:-182});
 five.from(tF+.05,{s:.4,a:0},.4,'back');low.from(tF+.3,{a:0,y:'+=20'},.3,'out');
 const n2=S.text('659 molars, low certainty',{size:52,color:'night',thick:0,rim:0,lift:0,shadow:0,x:0,y:-BH/2});R2.g.add(n2);n2.from(at('b2','12')-.1,{a:0,x:'-=70'},.5,'out');S.sfx(at('b2','12')-.1,'slide',.5);
 // rocking, a little less each time, dead level on "as often"
 {const g=R2.g,a=t2+.95,z=at('b2','often');g.to(a,{rot:-1.6},.35,'out').to(a+.35,{rot:.9},.5,'sine').to(a+.85,{rot:0},.45,'sine');
  g.to(tF+.2,{rot:-1.3},.35,'sine').to(tF+.55,{rot:.9},.45,'sine').to(tF+1,{rot:0},.45,'sine');
  const m=at('b2','months.');g.to(m-.3,{rot:3.1},.6,'sine').to(m+.35,{rot:-3},.75,'sine').to(m+1.1,{rot:1.9},.6,'sine');g.to(Math.max(m+1.7,z-.55),{rot:0},.7,'spring');S.sfx(z,'tap',.6)}
 {const t=at('b2','pulpotomy');R2.A.to(t-.06,{s:SS*1.05},.18,'out').to(t+.14,{s:SS},.5,'spring')}

 // ======================================================================= b3: the bleeding has to stop
 const t3=B.b3.t0-.12;R2.A.hide(t3);R2.g.to(t3,{y:'+=1000'},.55,'in').hide(t3+.56);R2.ful.exit(t3,{y:'+=500'},.4,'in');S.sfx(t3,'whoosh',.6);
 H.set(t3,{a:1,x:RX-OX,y:RY+OY,s:SS}).to(t3,{x:540,y:CY3,s:CS3},.8,'io');
 H.parts.base.set(t3-.01,{a:1}).to(t3+.12,{y:-520},.45,'in').set(t3+.6,{a:0,y:0});H.parts.fill.set(t3-.01,{a:1}).to(t3+.05,{y:-560},.45,'in').set(t3+.6,{a:0,y:0});
 jaw.set(t3+.05,{a:1,s:CS3,y:CY3+1000}).to(t3+.06,{y:CY3},.75,'out');
 const tC=at('b3','condition,'),tB=at('b3','bleeding'),tS=at('b3','stop.');
 H.level(tC-.12,1,.6,'soft').leaf(tC-.02,44,.55,'soft');S.sfx(tC,'pop',.7);spit(H,tC+.1,3,3,.7);
 H.beat(tC+.72,1,44,.5);H.beat(tB-.05,1,44,1.2);H.beat(tB+.42,1,44,1.2);spit(H,tB-.02,4,5);spit(H,tB+.45,4,9);S.sfx(tB,'thud',.5).sfx(tB+.45,'thud',.5);
 H.level(tS-.3,0,.55,'io').dry(tS+.28);H.leaf(tS-.12,0,.3,'in','L').leaf(tS+.1,0,.3,'in','R');H.leaf(tS+.18,6,.07,'out','L').leaf(tS+.25,0,.1,'in','L').leaf(tS+.4,6,.07,'out','R').leaf(tS+.47,0,.1,'in','R');S.sfx(tS+.18,'tap',.9).sfx(tS+.4,'tap',.9);
 S.cam.to(tC-.1,{s:1.05,y:12},2.4,'sine');

 // ======================================================================= b4: 86 planned pulpotomies, 25 converted
 const proto={},MC=(c,col)=>{c.lineCap='round';for(const d of[-1,1]){c.strokeStyle=col;c.lineWidth=10;line(c,[[d*17,-12],[d*20,16],[d*20,46]]);c.stroke()}};
 const paintIcon={sealed:c=>{MC(c,PAL.pulp);c.fillStyle='#d9e0ea';c.fillRect(-22,-70,44,50);c.fillStyle='#d28f12';c.fillRect(-29,-21,58,14);c.fillStyle='#f9c842';c.fillRect(-29,-21,58,10)},
  bleed:c=>{MC(c,PAL.pulp);c.fillStyle='#e0383f';c.beginPath();c.moveTo(-31,-6);c.bezierCurveTo(-38,-40,-26,-66,0,-68);c.bezierCurveTo(26,-66,38,-40,31,-6);c.fill();c.strokeStyle='rgba(255,215,205,.8)';c.lineWidth=5;c.beginPath();c.arc(-2,-32,20,3.4,4.5);c.stroke()},
  gone:c=>{MC(c,'#c9500c');c.fillStyle='#c9500c';c.fillRect(-23,-24,46,15);c.fillStyle='#ffe3c4';c.fillRect(-22,-70,44,46)},
  rct:c=>{MC(c,'#ee7f2c');c.fillStyle='#ee7f2c';c.fillRect(-23,-24,46,15);c.fillStyle='#d9e0ea';c.fillRect(-22,-70,44,46)}};
 const icon=(kind,o)=>{const n=S.paper(D.mini,{px:0,py:0,lift:6,...o});n.bake=()=>proto[kind]||(proto[kind]=sheet(D.mini,{color:kind==='bleed'?'#f7d9d0':kind==='gone'?'#f9a45c':'enamel',thick:5,rough:.8,res:1.5,seed:33,paint:paintIcon[kind]}));return n};
 const t4=B.b4.t0-.1,NR=6,PX=63.5,PY=78,IX=95,IY=668,IS=.6,pos=k=>[IX+Math.floor(k/NR)*PX,IY+(k%NR)*PY];
 H.to(t4,{x:pos(0)[0],y:pos(0)[1]+4,s:.145},.6,'io').set(t4+.6,{a:0});jaw.to(t4,{y:'+=1100'},.5,'in').set(t4+.51,{a:0});S.sfx(t4,'whoosh',.7);S.cam.to(t4,{s:1,y:0},.7);
 const tM=at('b4','more'),tQ=at('b4','quarter'),tK=at('b4','kept'),tW=at('b4','became'),field=[],GAP=26;
 for(let k=0;k<86;k++){const[x,y]=pos(k),hot=k<25,q=icon('sealed',{x,y,s:IS,order:30}),i=k?t4+.2+(Math.floor(k/NR)+(k%NR)*.5)/17*.85:t4+.5;q.from(i,{s:.05,rot:-30},.32,'back');
  if(hot){const u=tM-.05+k/24*Math.max(.5,tQ-tM+.25),w=tW-.05+k/24*.7,b=icon('bleed',{x,y,s:IS,order:31}),r=icon('gone',{x,y,s:IS,order:32});q.hide(u+.04);
   b.show(u);b.set(-9,{s:IS*.7}).to(u,{s:IS*1.32},.13,'out').to(u+.13,{s:IS},.3,'sine');[0,.36].forEach((d,j)=>b.to(tK+d+(k%5)*.02,{s:IS*1.14},.12,'out').to(tK+d+.12+(k%5)*.02,{s:IS},.22,'sine'));b.hide(w+.04);
   r.show(w);r.set(-9,{s:IS*.7}).to(w,{s:IS*1.25},.13,'out').to(w+.13,{s:IS},.3,'sine');field.push(q,b,r)}
  else{q.to(tW-.05,{x:x+GAP},.5,'soft');field.push(q)}}
 S.sfx(tM,'slide',.6).sfx(tK,'thud',.4).sfx(tW,'flip',.6);
 const big=S.counter({x:62,y:1196,size:124,align:'left',color:'#ff9a4f',suffix:' of 86',order:34,ls:-.04}).show(tM-.1);big.to(tM-.05,{v:25},Math.max(.5,tQ-tM+.25),'lin').to(tM-.1,{y:1192},.01);
 const lab=S.text('UK trial',{x:66,y:1284,size:42,weight:600,align:'left',color:'enamel',lift:4,order:34}).from(tM,{a:0},.3,'out');
 const pv=S.text('8 of 208',{x:1018,y:1212,size:92,align:'right',color:'steel',order:34,ls:-.04}).from(tK+.25,{x:'+=420'},.5,'soft'),pl=S.text('PROVE trials',{x:1016,y:1284,size:42,weight:600,align:'right',color:'enamel',lift:4,order:34}).from(tK+.4,{x:'+=420'},.5,'soft');S.sfx(tK+.25,'slide',.4);
 const vs=S.paper(G.rect(-2,-62,4,124),{x:592,y:1230,color:'steel',a:.6,lift:3,thick:0,order:34}).from(tK+.2,{sy:0},.4,'out');

 // ======================================================================= b5: no control, no pulpotomy; how long is debated
 const t5=B.b5.t0-.12,pick=14,[kx,ky]=pos(pick),jaw5=jawBack({x:540,y:CY3,s:CS3,order:40}),H5=mol({x:540,y:CY3,s:CS3,order:42,angle:46,m:1});
 [...field,big,lab,pv,pl,vs].forEach((n,i)=>{n.exit(t5+(i%7)*.02,{y:'+=520',a:0},.38,'in')});S.sfx(t5,'whoosh',.7);
 H5.show(t5).set(-9,{x:kx,y:ky,s:.145}).to(t5,{x:540,y:CY3,s:CS3},.7,'io');jaw5.set(-9,{y:CY3+1000}).show(t5+.1).to(t5+.12,{y:CY3},.65,'out');
 const tG=at('b5','guideline'),tO=at('b5','rules'),tU=at('b5','bleeding'),tN=at('b5',"can't"),tH=at('b5','how'),tL=at('b5','long'),tWt=at('b5','wait'),tDb=at('b5','debated.');
 H5.beat(tG-.1,1,46,.8);spit(H5,tG-.08,3,12,.8);
 // leaves are thrown off their hinges
 const fly=(src,t,o)=>{const g=S.group({...o});[-1,1].forEach((sd,i)=>{const q=plank(sd),r0=src.get(i?'R':'L');g.add(q);q.set(-9,{x:sd*(HX-1),y:HY,rot:sd*r0});q.to(t,{x:sd*(HX+26),y:HY-205},.36,'out').to(t+.36,{y:HY+620},.62,'in');q.to(t,{rot:sd*(r0+430),x:sd*(HX+118)},.98,'lin')});g.show(t).hide(t+1);return g};
 const snap=tO+.02;H5.level(snap-.22,.86,.18,'sine').level(snap-.04,1.42,.16,'out').level(snap+.14,1.12,.5,'spring');H5.leaf(snap-.22,40,.18,'sine').leaf(snap-.04,66,.06,'in');
 H5.parts.L.hide(snap+.02);H5.parts.R.hide(snap+.02);fly({get:()=>66},snap+.02,{x:540,y:CY3,s:CS3,order:60});spit(H5,snap,6,21,1.4);S.sfx(snap,'snip',.9).sfx(snap+.05,'thud',.7);
 S.cam.to(snap-.1,{s:1.06},.25,'out').to(snap+.4,{s:1.03},1.6,'sine');
 [tU-.05,tN+.05,tN+.6].forEach((t,i)=>{if(t<tH-.4&&t>snap+.6){H5.level(t,1.36,.13,'out').level(t+.13,1.12,.32,'sine');spit(H5,t+.02,4,30+i,1.1);S.sfx(t,'thud',.35)}});
 // ease back beside a ten-minute dial
 const X5=286,S5=1.1,Y5=990;S.cam.to(tH-.2,{s:1},.7);for(const n of[H5,jaw5])n.to(tH-.2,{x:X5,y:Y5,s:S5},.75,'io');
 const dial=S.group({x:770,y:862,order:62}),RD=205,ang=m=>-150+30*m;
 const drim=S.paper(G.ellipse(0,0,RD+30),{color:'gold',to:'gold2',lift:26,thick:7}),knob=S.paper(G.rrect(-34,-RD-62,68,44,10),{color:'gold2',to:'bronze',lift:12,thick:5});
 const face=S.paper(G.ellipse(0,0,RD),{color:'cream',lift:3,rim:-1,thick:0,res:1.5,paint:c=>{for(let m=0;m<=10;m++){const a=(ang(m)-90)*Math.PI/180,l=m%2?14:22;c.strokeStyle=PAL.navy;c.lineWidth=m%2?5:8;c.beginPath();c.moveTo((RD-9)*Math.cos(a),(RD-9)*Math.sin(a));c.lineTo((RD-9-l)*Math.cos(a),(RD-9-l)*Math.sin(a));c.stroke()}
   c.textAlign='center';c.textBaseline='middle';for(const m of[0,2,4,6,8,10]){const a=(ang(m)-90)*Math.PI/180,k=m===6||m===10;c.font=font(k?62:40,700);c.fillStyle=k?PAL.navy:'rgba(20,33,63,.55)';c.fillText(m,(RD-(k?66:56))*Math.cos(a),(RD-(k?66:56))*Math.sin(a)+3)}c.font=font(36,600);c.fillStyle=PAL.navy;c.fillText('min',0,RD-46)}});
 const hand=S.paper('M-13 34 L-7 -70 L-22 -68 L0 -110 L22 -68 L7 -70 L13 34Z',{color:'#e0383f',to:'#a82a30',lift:12,thick:5,px:0,py:0}),pin=S.paper(G.ellipse(0,0,20),{color:'navy',lift:6});
 const wedge=S.dyn((c,t)=>{const a=hand.get('rot',t);if(a<=-149.5)return;c.fillStyle='rgba(230,86,91,.42)';c.beginPath();c.moveTo(0,0);c.arc(0,0,RD-3,(-150-90)*Math.PI/180,(a-90)*Math.PI/180);c.closePath();c.fill()});
 dial.add(knob,drim,face,wedge,hand,pin);dial.from(tH+.05,{y:'+=760',rot:24},.65,'soft');S.sfx(tH+.1,'whoosh',.5);
 hand.set(-9,{rot:-150}).to(tH+.45,{rot:ang(6)},Math.max(.45,tL-tH+.25),'io').to(tWt-.05,{rot:ang(10)},.5,'io').to(tDb-.05,{rot:ang(6)},.42,'io').to(tDb+.4,{rot:ang(9.6)},.45,'io').to(tDb+.88,{rot:ang(6.6)},.45,'io');S.sfx(tL+.3,'tick',.7).sfx(tWt+.4,'tick',.7).sfx(tDb+.3,'tick',.6);
 const six=S.paper(G.rrect(-212,-86,424,172,26),{x:770,y:1218,color:'#1b2030',to:'#1d2c4a',lift:22,thick:4,rough:.4,order:63,res:1.5,px:0,py:0,paint:c=>{c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=PAL.yellow;c.font=font(98,700);c.fillText('6 min',0,10);c.fillStyle=PAL.enamel;c.font=font(40,600);c.fillText('suggested cutoff',0,60)}}).from(tL+.2,{y:'+=300',a:0},.5,'soft');

 // ======================================================================= b6: early failures, 192 and 193 teeth
 const t6=B.b6.t0-.12;for(const n of[H5,jaw5])n.exit(t6,{y:'+=1000'},.5,'in');dial.exit(t6,{y:'+=900',rot:-20},.45,'in');six.exit(t6,{y:'+=500'},.4,'in');S.sfx(t6,'whoosh',.6);
 const PW=488,PH=698,PYc=974,C14=14,gx=32.6,gy=32.6,gx0=-(C14-1)/2*gx,gy0=-218;
 const cell=k=>[gx0+(k%C14)*gx,gy0+Math.floor(k/C14)*gy],mini=G.svg(D.mini),MS=.265;
 const panel=(sd,n,kind,label)=>{const g=S.group({x:540+sd*252,y:PYc,order:80}),b=S.paper(G.rrect(-PW/2,-PH/2,PW,PH,34),{color:'#1b2030',to:'#17223a',lift:24,thick:4,rough:.4}),
   ic=icon(kind,{x:-PW/2+62,y:-PH/2+62,s:.62,rot:-4}),tx=S.text(label,{x:-PW/2+110,y:-PH/2+64,size:52,align:'left',color:'enamel',lift:3});
   const dots=S.paper(G.add(...[...Array(n)].map((_,k)=>{const[x,y]=cell(k);return G.tf(mini,{x,y,s:MS})})),{color:'steel',to:'#b4c2d2',lift:3,thick:1.5,rough:0,rim:.5,res:1.6,dir:'down',px:0,py:0});
   g.add(b,ic,tx,dots);g.from(t6+.08+(sd>0?.1:0),{x:540+sd*900},.6,'soft');dots.from(t6+.6+(sd>0?.12:0),{wipe:0},.8,'io');return g};
 const p192=panel(-1,192,'sealed','Pulpotomy'),p193=panel(1,193,'rct','Root canal');S.sfx(t6+.65,'slide',.5);
 {const c=at('b6','controlled,');p192.kids[1].to(c-.05,{s:.86},.16,'out').to(c+.11,{s:.62},.5,'spring')}
 const bad=(g,k,t)=>{const[x,y]=cell(k),q=S.paper(D.mini,{x,y,s:MS,color:'#ff6a66',to:'#d63a45',lift:14,thick:4,px:0,py:0,res:1.4,rough:.5});g.add(q);q.from(t,{s:.05},.28,'back').to(t+.28,{s:MS*2},.24,'soft');return q};
 const FAIL=[62,137,30,106,155,24,85,161,82,130],tOne=at('b6','one'),tFa=at('b6','failed'),span=Math.max(1,at('b6','pulpotomies')-tOne);
 const fq=FAIL.map((k,i)=>{const t=tOne-.05+i/9*span;S.sfx(t,'pop',i%3?.18:.35);return bad(p192,k,t)});
 fq.forEach((q,i)=>q.to(tFa+i*.03,{rot:i%2?16:-16,s:MS*2.35},.16,'out').to(tFa+.16+i*.03,{rot:0,s:MS*2},.5,'spring'));S.sfx(tFa,'thud',.4);
 const c1=S.counter({x:0,y:287,size:98,color:'#ff7d78',suffix:' of 192',ls:-.04,lift:5}).show(tOne-.1);p192.add(c1);c1.to(tOne-.05,{v:10},span,'lin');
 const tAl=at('b6','almost'),tNo=at('b6','root'),c2=S.text('1 of 193',{x:0,y:287,size:98,color:'steel',ls:-.04,lift:5});p193.add(c2);const lone=bad(p193,89,tAl+.1);c2.from(tAl+.15,{s:.5,a:0},.4,'back');S.sfx(tAl+.1,'pop',.6);lone.to(tNo+.2,{s:MS*2.6,rot:14},.18,'out').to(tNo+.38,{s:MS*2,rot:0},.5,'spring');

 // ======================================================================= b7: the same seesaw, half of it missing
 const t7=B.b7.t0-.12;p192.exit(t7,{x:'-=700'},.45,'in');p193.exit(t7,{x:'+=700'},.45,'in');S.sfx(t7,'slide',.5);
 const R7=rig(90);R7.g.show(t7+.18).set(-9,{y:RY+900}).to(t7+.2,{y:RY},.75,'soft');R7.ful.from(t7+.3,{y:'+=400'},.6,'soft');S.sfx(t7+.6,'thud',.5);
 const tToo=at('b7','too'),tPr=at('b7','prove'),tMo=at('b7','mostly'),FR=659/1340;
 R7.g.to(t7+.75,{rot:-.9},.3,'sine').to(t7+1.05,{rot:0},.3,'sine');
 R7.gold.to(tToo-.1,{wipe:FR},.7,'io');S.sfx(tToo-.1,'tear',.8);
 const o7=S.text('659 molars, low certainty',{size:52,color:'night',thick:0,rim:0,lift:0,shadow:0,x:0,y:-BH/2});R7.g.add(o7);o7.exit(tToo-.2,{a:0},.18,'in');
 const peel=S.paper(G.rrect(0,-BH,2*BL*(1-FR),BH,8),{x:-BL+2*BL*FR,y:0,color:'#f8dc91',to:'gold2',lift:16,thick:4,px:0,py:-BH/2});R7.g.add(peel);peel.show(tToo-.1).set(-9,{sx:1}).to(tToo-.1,{y:230,rot:16,x:'+=150'},.75,'in');peel.t1=tToo+.66;
 const n7=S.text('659 teeth',{x:-BL+BL*FR,y:-BH/2,size:76,ls:-.04,color:'night',thick:0,rim:0,lift:0,shadow:0}),m7=S.text('of ~1,340 needed',{x:BL*FR,y:-BH/2,size:50,color:'yellow',thick:0,rim:0,lift:0,shadow:0});R7.g.add(n7,m7);n7.from(tToo+.25,{a:0,x:'-=60'},.4,'out');m7.from(tToo+.6,{a:0},.35,'out');
 {const g=R7.g;let t=tToo+.15,a=2.3,i=0;for(;t<B.b8.t0-.7;t+=.62,i++){g.to(t,{rot:(i%2?-1:1)*a},.62,'sine');a=Math.max(1.5,a*.94)}}
 R7.cards.filter((_,i)=>i!==2).forEach((c,i)=>{const t=tMo-.1+i*.13;c.to(t,{x:'+=760',y:'-=330',rot:'+=190'},.8,'in');c.t1=t+.8;S.sfx(t,'whoosh',.25)});R7.cards[2].to(tMo+.35,{s:1.75,y:-248},.55,'back');
 const p18=S.text('Past\n18 months',{x:0,y:-218,size:44,weight:600,color:'enamel',lift:5,lh:1.08});R7.g.add(p18);p18.from(at('b7','past')-.05,{a:0,y:'+=30'},.35,'out');

 // ======================================================================= b8: open first
 const t8=B.b8.t0-.12;R7.A.hide(t8);R7.g.to(t8,{y:'+=1000'},.55,'in').hide(t8+.56);R7.ful.exit(t8,{y:'+=500'},.4,'in');S.sfx(t8,'whoosh',.6);
 const S8=1.42,Y8=1204,jaw8=jawBack({x:540,y:Y8,s:S8,order:100}),H8=mol({x:540,y:Y8,s:S8,order:104,angle:46,m:1,lid:true});
 H8.show(t8).set(-9,{x:RX-OX,y:RY+OY,s:SS}).to(t8,{x:540,y:Y8,s:S8},.8,'io');jaw8.show(t8).set(-9,{y:Y8+1000}).to(t8+.05,{y:Y8},.75,'out');
 const tOp=at('b8','open.'),tFi=at('b8','final'),tCh=at('b8','chamber');
 for(let t=t8+.9,i=0;t<tCh-.35;t+=.8,i++)H8.beat(t,1,46,.45);
 H8.parts.lid.to(tCh-.1,{y:'-=14',rot:-3},.22,'out').to(tCh+.12,{y:'-=96',rot:17,x:'+=132'},.6,'soft').to(tCh+.75,{y:'-=7',rot:14},.7,'sine').to(tCh+1.45,{y:'+=7',rot:17},.7,'sine');S.sfx(tCh-.1,'snip',.6).sfx(tCh+.12,'whoosh',.5);
 const beam=S.glow({x:0,y:-190,r:250,color:'#ffd77a'});H8.slot.add(beam);beam.set(-9,{a:0}).to(tCh+.2,{a:.5},.5,'out').to(tCh+.9,{a:.28},.8,'sine');
 for(let t=tCh+.5,i=0;t<B.b9.t0-.3;t+=.74,i++){H8.beat(t,1,46,.7);if(i<2)spit(H8,t,3,60+i,.6)}
 S.cam.to(t8+.8,{s:1.05,y:-6},3,'sine');

 // ======================================================================= b9: two endings
 const t9=B.b9.t0-.12,S9=.885,Y9=893,X9=[282,798];S.cam.to(t9,{s:1,y:0},.7);H8.set(t9,{a:0});jaw8.exit(t9,{y:'+=1000'},.5,'in');S.sfx(t9,'snip',.6);
 const b9=[block({x:X9[0],y:Y9,s:S9,order:110},'Pulpotomy','Bleeding stops'),block({x:X9[1],y:Y9,s:S9,order:110},'Root canal',"Won't stop")],
  M=[mol({x:X9[0],y:Y9,s:S9,order:114,angle:46,m:1}),mol({x:X9[1],y:Y9,s:S9,order:113,angle:46,m:1,low:true})];
 M.forEach((n,i)=>{n.show(t9).set(-9,{x:540,y:Y8,s:S8}).to(t9,{x:X9[i],y:Y9,s:S9},.75,'io');b9[i].from(t9+.25+i*.06,{y:'+=800'},.6,'soft');n.beat(t9+.85,1,46,.5)});S.sfx(t9+.7,'thud',.45);
 const tSt=at('b9','stops'),tRe=at('b9','restore'),tRi=at('b9','right'),tPu=at('b9','pulpotomy.'),tWo=at('b9',"won't"),tS2=at('b9','stop,'),tDo=at('b9','do'),tRC=at('b9','root');
 M[0].level(tSt-.12,0,.5,'io').dry(tSt+.4);M[0].leaf(tSt+.05,0,.28,'in','L').leaf(tSt+.22,0,.28,'in','R').leaf(tSt+.33,6,.07,'out','L').leaf(tSt+.4,0,.1,'in','L').leaf(tSt+.5,6,.07,'out','R').leaf(tSt+.57,0,.1,'in','R');S.sfx(tSt+.33,'tap',.8).sfx(tSt+.5,'tap',.8);
 M[1].beat(tSt+.3,1,46,.7);M[1].beat(tRe+.1,1,46,.7);M[1].beat(tRi+.6,1,46,.7);M[1].beat(tPu+.1,1,46,.6);
 M[0].seal(Math.max(tSt+.75,tRe-.1));S.sfx(Math.max(tSt+.75,tRe-.1)+.36,'thud',.4);
 const ring=(i,t)=>{const g=S.glow({x:X9[i],y:Y9-150,r:360,color:'gold',a:0,order:109});g.to(t,{a:.75},.3,'out').to(t+.5,{a:.32},.9,'sine');M[i].to(t-.05,{s:S9*1.045},.16,'out').to(t+.11,{s:S9},.5,'spring')};ring(0,tPu);
 // right side: bleeding wins, leaves go, file in and out, canals filled from the tips up
 M[1].level(tWo-.05,1.42,.18,'out').level(tWo+.14,1.12,.4,'sine');M[1].leaf(tWo-.05,66,.08,'in');M[1].parts.L.hide(tWo+.03);M[1].parts.R.hide(tWo+.03);fly({get:()=>66},tWo+.03,{x:X9[1],y:Y9,s:S9,order:120});spit(M[1],tWo,5,77,1.2);S.sfx(tWo,'snip',.8);
 const f9=hfile({x:-62,y:-900,rot:4.6,len:560});M[1].add(f9);const fI=tS2+.12;f9.show(fI-.1).to(fI-.1,{y:284,x:-109},.36,'out').to(fI+.26,{y:215,x:-104},.14,'sine').to(fI+.4,{y:284,x:-109},.14,'sine').to(fI+.56,{y:-900,x:-14},.34,'in');f9.t1=fI+.9;S.sfx(fI,'slide',.6);
 M[1].level(fI,0,.4,'io').dry(fI+.42);M[1].parts.pulp.to(fI+.3,{a:0},.3,'io'); // instrumented: the canals are empty before they are filled
 const tG9=Math.max(tRC-.05,fI+.66);M[1].parts.gp.set(-9,{wipe:0}).to(tG9,{wipe:1},.6,'io');S.sfx(tG9,'slide',.5);M[1].seal(tG9+.5);M[1].parts.hinges.forEach(h=>h.exit(tG9+.45,{s:.2},.2,'in'));S.sfx(tG9+.88,'thud',.5);ring(1,tG9+.95);

 // everything above stays behind the caption ground (order 46)
 S.nodes.forEach(n=>{if(n.o.order>0)n.o.order/=3});
 S.coverAt=tR+.55;S.coverCam={s:1.1,x:0,y:96};
};
