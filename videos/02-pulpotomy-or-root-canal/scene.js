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
 const mol=({x=540,y=1000,s=1,order=10,angle=0,m=0,gp=false,hatch=true,fill=false,low=false,live=0}={})=>{
  const g=S.group({x,y,s,order}),p={},slot=S.group();
  p.rear=S.paper(G.offset(G.svg(D.lowerMolar),-7),{color:'#3a2018',lift:18,thick:0,rim:0,res:RES,paint:c=>{c.fillStyle='#a99b84';c.fillRect(-200,-330,400,740);
   const den=G.svg(D.lowerMolarDentin)[0];let q=c.createLinearGradient(0,-240,0,-40);q.addColorStop(0,'#96703f');q.addColorStop(.55,'#6b4429');q.addColorStop(1,'#3a1d15');c.fillStyle=q;line(c,den);c.fill();
   c.strokeStyle='rgba(40,18,10,.22)';c.lineWidth=2;for(let X=-84;X<=88;X+=11){c.beginPath();c.moveTo(X*1.05,-236);c.quadraticCurveTo(X*.9,-180,X*.72,-150);c.stroke()}
   q=c.createLinearGradient(0,-168,0,-36);q.addColorStop(0,'#4d261b');q.addColorStop(1,'#1f0d0c');c.fillStyle=q;c.beginPath();c.moveTo(-100,-30);c.lineTo(-94,-96);c.quadraticCurveTo(-92,-140,-78,-166);c.quadraticCurveTo(-60,-132,-34,-134);c.quadraticCurveTo(2,-140,36,-134);c.quadraticCurveTo(62,-134,80,-164);c.quadraticCurveTo(94,-140,96,-96);c.lineTo(104,-30);c.fill();c.strokeStyle='rgba(224,170,110,.28)';c.lineWidth=3;c.stroke();
   for(const sd of[-1,1]){q=c.createLinearGradient(sd*90,0,sd*40,0);q.addColorStop(0,'rgba(18,8,8,.62)');q.addColorStop(1,'rgba(18,8,8,0)');c.fillStyle=q;c.fillRect(sd<0?-100:40,-330,62,300)}c.fillStyle='#26120f';c.fillRect(-200,-40,400,460)}});
  p.pulp=S.paper(CAN,{color:'#d9534c',to:'#a93436',lift:0,thick:0,rim:0,rough:.4,shadow:0,res:RES+.4,paint:c=>{c.lineCap='round';for(const sd of[-1,1]){const q=mids(sd),off=(d,a,f)=>q.map(([X,Y],i)=>{const k=1-i/q.length*.75;return[X+d*k+a*k*Math.sin(Y/f+sd),Y]});c.strokeStyle='rgba(255,176,150,.85)';c.lineWidth=3.4;line(c,off(-7,2.4,17));c.stroke();c.strokeStyle='rgba(104,20,44,.8)';c.lineWidth=3;line(c,off(6,2.4,21));c.stroke();c.strokeStyle='rgba(250,205,110,.8)';c.lineWidth=1.8;line(c,off(0,3.2,13));c.stroke()}}});
  p.gp=S.paper(GPS,{color:'#ff9236',to:'#e2620f',lift:2,thick:1,rim:.8,rough:.4,shadow:0,res:RES+.4,dir:'up',paint:c=>{c.lineCap='round';c.strokeStyle='rgba(255,226,180,.75)';c.lineWidth=4;for(const sd of[-1,1]){line(c,mids(sd).filter(q=>q[1]>-26&&q[1]<240).map(([X,Y])=>[X-6*(1-(Y+44)/420),Y]));c.stroke()}}});if(!gp)p.gp.set(-9,{wipe:0});
  p.swell=swell();p.swell.set(-9,{m});if(!m)p.swell.set(-9,{a:0});
  p.hinges=[-1,1].map(d=>S.paper(G.ellipse(0,0,11),{x:d*(HX-1),y:HY,color:'gold2',to:'bronze',lift:3,thick:1.5,res:2.4,paint:c=>{c.fillStyle='#4a2c0e';c.beginPath();c.arc(0,0,4,0,7);c.fill()}}));
  p.L=plank(-1);p.R=plank(1);p.L.set(-9,{x:-HX+1,y:HY,rot:-angle});p.R.set(-9,{x:HX-1,y:HY,rot:angle});
  const base=hatch&&!low?-60:-34;
  p.base=S.paper([[[-100,base-46],[-40,base-42],[20,base-46],[100,base-43],[100,base+4],[-100,base+4]]],{color:'#cdd3d6',to:'#a9b3ba',lift:0,thick:0,shadow:0,rim:1,res:RES,rough:.6});
  p.fill=S.paper([[...roof,[92,base-44],[20,base-46],[-40,base-42],[-92,base-46]]],{color:'#fffdf7',to:'#e4e0d8',lift:0,thick:0,shadow:0,rim:1.4,res:RES,rough:.6,paint:c=>{c.strokeStyle='rgba(130,120,105,.42)';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-54,-262);c.quadraticCurveTo(-20,-246,10,-256);c.quadraticCurveTo(44,-262,72,-252);c.stroke();c.beginPath();c.moveTo(10,-256);c.lineTo(8,-228);c.stroke()}});
  if(!fill){p.base.set(-9,{a:0});p.fill.set(-9,{a:0})}
  if(live)p.live=S.dyn((c,t)=>{const k=(.5+.5*Math.sin(t*4.2))**2;c.globalCompositeOperation='screen';c.lineCap='round';for(const sd of[-1,1]){const q=mids(sd).filter(v=>v[1]>-36&&v[1]<270);for(const[w,a]of[[26,.16],[13,.3]]){c.strokeStyle=`rgba(255,92,72,${(a*k*live*1.6).toFixed(3)})`;c.lineWidth=w;line(c,q);c.stroke()}}});
  slot.add(p.pulp);if(live)slot.add(p.live);slot.add(p.swell,p.base,p.fill);if(hatch)slot.add(p.hinges,p.L,p.R);else S.nodes=S.nodes.filter(n=>n!==p.L&&n!==p.R&&!p.hinges.includes(n));
  p.outer=S.paper(OUT,{color:'enamel',to:mix('enamel','dentin',.28),lift:9,sh:.75,thick:3,rough:.9,res:RES,paint:c=>{c.fillStyle=mix('dentin','marrow',.42);c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.lineTo(260,420);c.lineTo(-260,420);c.fill();c.strokeStyle='rgba(180,150,110,.22)';c.lineWidth=3;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-185+i*7,-190+i*30);c.quadraticCurveTo(-170+i*7,-130+i*22,-132+i*2,-80+i*8);c.stroke();c.beginPath();c.moveTo(185-i*7,-190+i*30);c.quadraticCurveTo(170-i*7,-130+i*22,134-i*2,-80+i*8);c.stroke()}}});
  p.dentin=S.paper(DEN,{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1,rough:.6,res:RES,paint:c=>{c.lineWidth=1.6;const h=cav.length/2;cav.forEach(([X,Y],i)=>{if(i%2||Y<-230||Y>270||Math.abs(X)<50)return;const sd=i<h?-1:1,outer=Math.abs(X)>(Y<-30?70:Math.abs(sd<0?-90-Y*.08:91+Y*.12));const d=outer?sd:-sd;c.strokeStyle='rgba(150,104,48,.17)';c.beginPath();c.moveTo(X+d*4,Y);c.quadraticCurveTo(X+d*30,Y-(Y<-60?14:4),X+d*62,Y-(Y<-60?34:-10));c.stroke()})}});
  for(const k of['rear','pulp','gp','outer','dentin'])pool(p[k],k);pool(p.base,'base'+base);pool(p.fill,'fill'+base);pool(p.L,'L');pool(p.R,'R');p.hinges.forEach(h=>pool(h,'hinge'));
  g.add(p.rear,slot,p.outer,p.dentin,p.gp);
  g.parts=p;g.slot=slot;
  g.leaf=(t,a,d=.4,e='io',which='LR')=>{if(which.includes('L'))p.L.to(t,{rot:-a},d,e);if(which.includes('R'))p.R.to(t,{rot:a},d,e);return g};
  g.level=(t,v,d=.5,e='io')=>{p.swell.set(t-.001,{a:1});p.swell.to(t,{m:v},d,e);return g};
  g.dry=t=>{p.swell.set(t,{a:0});return g};
  g.drop=(t,from=-640)=>{p.hinges.forEach(h=>h.set(-9,{a:0}).set(t,{a:1,y:from}).to(t,{y:HY},.36,'in'));[[p.L,-1,0],[p.R,1,.13]].forEach(([q,d,k])=>q.set(-9,{a:0}).set(t,{a:1,y:from,rot:d*82}).to(t,{y:HY},.36,'in').to(t+.4+k,{rot:0},.2,'in').to(t+.6+k,{rot:d*8},.08,'out').to(t+.68+k,{rot:0},.1,'in'));S.sfx(t+.36,'tap',.5).sfx(t+.6,'tap',.9).sfx(t+.73,'tap',.9);return g};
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
  // spirit level in the middle of the beam: the bubble runs to the high side and only rests when the beam is level
  r.vial=S.group({x:0,y:-BH});const gl=S.paper(G.rrect(-88,-45,176,34,17),{color:'#e3eda0',to:'#b9cc62',lift:0,thick:0,rim:-1.2,rough:.2,res:2,paint:c=>{c.fillStyle='rgba(255,255,255,.45)';c.fillRect(-78,-40,156,6)}}),bub=S.dyn((c,t)=>{const X=-clamp(g.get('rot',t-.1)*25,-60,60)+Math.sin(t*5.1)*1.2;c.fillStyle='rgba(255,255,240,.95)';c.strokeStyle='rgba(70,90,20,.55)';c.lineWidth=2.5;c.beginPath();c.ellipse(X,-28,19,11.5,0,0,7);c.fill();c.stroke();c.strokeStyle='#1b2030';c.lineWidth=4;for(const u of[-27,27]){c.beginPath();c.moveTo(u,-45);c.lineTo(u,-11);c.stroke()}});
  r.vial.add(S.paper(G.rrect(-112,-57,224,60,13),{color:'gold2',to:'bronze',lift:9,thick:4,rough:.4,res:1.6}),gl,bub);
  g.add(r.vial,r.cards,r.bA,r.bC,r.C,r.A);return r};

 // ======================================================================= b1: the hatch stops the file
 const CS=1.55,CY=1196,CS3=1.72,CY3=1148;
 const jaw=jawBack({x:540,y:CY,s:CS,order:2}),H=mol({x:540,y:CY,s:CS,order:24,angle:84,live:.55});
 const f1=hfile({x:60,y:-330,rot:-2,len:150});H.slot.add(f1);f1.sway({rot:1.5,x:1.5,period:.47});
 const tD=at('b1',"doesn't"),tNe=at('b1','need'),tR=at('b1','root'),slam=tD+.12;
 // the inflamed pulp throbs at the two canal openings until the hatch covers it
 const hot=[-73,74].map(x=>{const q=S.glow({x,y:-46,r:120,color:'#ff4a3c',a:.2});H.slot.add(q);return q});for(let t=-.2;t<slam-.2;t+=.62)hot.forEach(q=>q.to(t,{a:.95},.14,'out').to(t+.15,{a:.25},.42,'sine'));hot.forEach(q=>q.to(slam-.02,{a:0},.12,'out'));
 // the file pecks its way down, plunges, and is thrown back
 f1.to(-.6,{y:-196},.62,'out').to(slam*.05,{y:-140},slam*.24,'io').to(slam*.31,{y:-176},slam*.13,'sine').to(slam*.46,{y:-104},slam*.24,'io').to(slam*.71,{y:-150},slam*.13,'sine').to(slam-.2,{y:-66},.2,'in')
  .to(slam+.02,{y:-226,rot:9,x:44},.3,'out').to(slam+.32,{y:-118,rot:-3,x:58},.42,'io');
 f1.to(tNe-.14,{y:-66},.16,'in').to(tNe+.03,{y:-134,rot:-6},.2,'out');f1.to(tR-.16,{y:-66,rot:-2},.17,'in').to(tR+.02,{y:-168,rot:7,x:50},.24,'out').to(tR+.27,{y:-118,rot:-2,x:58},.5,'sine');
 H.leaf(slam-.2,0,.2,'in');H.leaf(slam,9,.08,'out').leaf(slam+.08,0,.1,'in');
 [H,jaw].forEach(n=>n.to(slam,{y:'+=12'},.05,'out').to(slam+.05,{y:'-=12'},.45,'spring'));
 S.sfx(slam,'thud',1).sfx(slam+.18,'tap',.6).sfx(tNe,'tap',.5).sfx(tR,'tap',.7);
 const hit=(t,r=130)=>{const q=S.glow({x:58,y:-62,r,color:'#ffe9a8',a:0});H.slot.add(q);q.to(t-.01,{a:.95},.03).to(t+.04,{a:0},.4,'out')};hit(slam+.02,260);hit(tNe);hit(tR,170);
 // chips of gold paper off the hatch
 const chips=(g,t,n,seed,k=1,x0=58)=>{const r=rng(seed);for(let i=0;i<n;i++){const a=(-160+140*(i+.5)/n+r()*14)*Math.PI/180,v=(120+r()*120)*k,q=S.paper(i%3?G.rect(-7,-4,14,8):G.poly([[-7,5],[7,5],[0,-7]]),{x:x0,y:-68,color:i%2?'#fbd056':'gold2',lift:9,thick:1,res:1.4,px:0,py:0});g.add(q);const x=x0+Math.cos(a)*v*1.25,y=-68+Math.sin(a)*v;q.show(t);q.to(t,{x,rot:r()*900-450},.85,'out').to(t,{y},.32,'out').to(t+.32,{y:y+360},.62,'in');q.t1=t+.93}};chips(H,slam+.01,13,5,1.15);chips(H,tR,6,11,.6);
 S.callout('Pulp stays',{x:872,y:1130,tx:540+95*CS,ty:CY+30*CS,r:32,t0:Math.max(slam+.35,at('b1','always')+.1),t1:B.b2.t0-.25,size:42});
 S.cam.to(-.5,{s:1.035},slam+.48,'sine').to(slam,{s:1.075,y:-8},.06,'out').to(slam+.07,{s:1.02,y:0},.5,'spring').to(slam+.6,{s:1.05},B.b2.t0-slam-.75,'sine');
 f1.exit(B.b2.t0-.3,{y:'-=560'},.35,'in');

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
 for(const n of[R2.slot,R2.gold,R2.vial])n.from(t2+.42,{y:'+=420'},.6,'soft');R2.ful.from(t2+.5,{y:'+=300'},.55,'soft');S.sfx(t2+.8,'thud',.45);
 const tF=at('b2','five');R2.cards.forEach((c,i)=>{c.from(tF-.1+i*.14,{y:'-=560',rot:'+=40'},.45,'soft');S.sfx(tF+i*.14,'flip',.35)});
 const five=S.text('5 trials',{size:74,color:'enamel',lift:6}),low=S.text('randomized',{size:38,weight:600,color:'enamel',lift:4});R2.g.add(five,low);five.set(-9,{x:0,y:-268});low.set(-9,{x:0,y:-206});
 five.from(tF+.05,{s:.4,a:0},.4,'back');low.from(tF+.3,{a:0,y:'+=20'},.3,'out');
 const n2=S.text('659 molars, low certainty',{size:52,color:'night',thick:0,rim:0,lift:0,shadow:0,x:0,y:-BH/2});R2.g.add(n2);n2.from(at('b2','12')-.1,{a:0,x:'-=70'},.5,'out');S.sfx(at('b2','12')-.1,'slide',.5);
 // rocking, a little less each time, dead level on "as often"
 {const g=R2.g,a=t2+.95,z=at('b2','often');g.to(a,{rot:-1.6},.35,'out').to(a+.35,{rot:.9},.5,'sine').to(a+.85,{rot:0},.45,'sine');
  g.to(tF+.2,{rot:-1.3},.35,'sine').to(tF+.55,{rot:.9},.45,'sine').to(tF+1,{rot:0},.45,'sine');
  const m=at('b2','months.');g.to(m-.3,{rot:3.1},.6,'sine').to(m+.35,{rot:-3},.75,'sine').to(m+1.1,{rot:1.9},.6,'sine');g.to(Math.max(m+1.7,z-.55),{rot:0},.7,'spring');S.sfx(z,'tap',.6)}
 // the pulpotomy is named, then both teeth hop together as the beam comes level
 {const hop=(n,t,k=1)=>n.to(t-.06,{y:OY-26*k,s:SS*1.03},.17,'out').to(t+.11,{y:OY,s:SS},.2,'in'),t=at('b2','pulpotomy'),u=at('b2','as');hop(R2.A,t);hop(R2.A,u,.8);hop(R2.C,u,.8);S.sfx(u+.3,'tap',.5);
  [[-OX,t],[-OX,u],[OX,u]].forEach(([x,v])=>{const q=S.glow({x,y:OY,r:330,color:'gold',a:0});R2.g.add(q);R2.g.kids.unshift(R2.g.kids.pop());q.to(v-.05,{a:.6},.2,'out').to(v+.2,{a:0},.9,'sine')})}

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
 const tM=at('b4','more'),tQ=at('b4','quarter'),tPl=at('b4','planned'),tK=at('b4','kept'),tBl=at('b4','bleeding'),tW=at('b4','became'),field=[],GAP=30;
 const scrap=S.paper(G.rrect(-18,-5,36,10,3),{color:'#fbd056',to:'gold2',res:1.4,thick:1.5,rough:.3});S.nodes.pop();const bead=S.paper(D.drop,{color:'#ff5b58',to:'#c9303a',res:.4,thick:14});S.nodes.pop();
 const r4=rng(17);
 for(let k=0;k<86;k++){const[x,y]=pos(k),hot4=k<25,q=icon('sealed',{x,y,s:IS,order:30}),i=k?t4+.2+(Math.floor(k/NR)+(k%NR)*.5)/17*.85:t4+.5;q.from(i,{s:.05,rot:-30},.32,'back');
  if(hot4){const u=tM-.05+k/24*Math.max(.5,tQ-tM+.25),w=tW-.05+k/24*.7,b=icon('bleed',{x,y,s:IS,order:32}),r=icon('gone',{x,y,s:IS,order:33});q.hide(u+.04);
   b.show(u);b.set(-9,{s:IS*.7}).to(u,{s:IS*1.4},.13,'out').to(u+.13,{s:IS},.3,'sine');
   // the little gold hatch is blown off each one
   const h=S.paper(G.rect(-18,-5,36,10),{x,y:y-8,order:36,lift:9,px:0,py:0});h.bake=()=>scrap.bake();h.show(u);h.to(u,{x:x+(r4()-.5)*110,rot:(r4()-.5)*900},.95,'lin').to(u,{y:y-60-r4()*50},.3,'out').to(u+.3,{y:y+520},.65,'in');h.t1=u+.95;
   // the bleeders come forward while the rest step back, and they keep dripping
   b.to(tPl+k*.008,{s:IS*1.1,lift:20},.35,'soft');[tK,tBl].forEach((T0,j)=>b.to(T0+(k%5)*.02,{s:IS*1.26},.12,'out').to(T0+.12+(k%5)*.02,{s:IS*1.1},.26,'sine'));
   for(let j=0;j<2;j++){const v=tK+.02+j*Math.max(.3,tBl-tK)+r4()*.3,p=S.paper(D.drop,{x:x+(r4()-.5)*26,y:y+22,s:.055+r4()*.03,order:35,lift:7,px:0,py:0});p.bake=()=>bead.bake();p.show(v);p.to(v,{y:y+120+r4()*60},.55,'in');p.to(v+.38,{a:0},.17,'lin');p.t1=v+.56}
   b.hide(w+.04);r.show(w);r.set(-9,{s:IS*.7}).to(w,{s:IS*1.42},.13,'out').to(w+.13,{s:IS*1.1},.3,'sine');r.o.lift=20;field.push(q,b,r)}
  else{q.to(tPl+(k-25)*.004,{x:x+GAP,s:IS*.94,shade:.4},.5,'soft');field.push(q)}}
 S.sfx(tM,'slide',.6).sfx(tM+.3,'snip',.4).sfx(tK,'thud',.4).sfx(tBl,'drop',.5).sfx(tW,'flip',.6);
 // the count is red while they bleed, orange once they are root canals
 const cnt=(color)=>S.counter({x:62,y:1192,size:124,align:'left',color,suffix:' of 86',order:34,ls:-.04}),big=cnt('#ff7470').show(tM-.1).hide(tW+.3),big2=cnt('#ff9a4f').show(tW+.3);big.to(tM-.05,{v:25},Math.max(.5,tQ-tM+.25),'lin');big2.set(-9,{v:25});[big,big2].forEach(n=>n.to(tW+.2,{s:1.09},.1,'out').to(tW+.31,{s:1},.5,'spring'));
 const lab=S.text('UK trial',{x:66,y:1284,size:42,weight:600,align:'left',color:'enamel',lift:4,order:34}).from(tM,{a:0},.3,'out');
 const pv=S.text('8 of 208',{x:1018,y:1212,size:92,align:'right',color:'steel',order:34,ls:-.04}).from(tK+.25,{x:'+=420'},.5,'soft'),pl=S.text('PROVE trials',{x:1000,y:1284,size:42,weight:600,align:'right',color:'enamel',lift:4,order:34}).from(tK+.4,{x:'+=420'},.5,'soft');S.sfx(tK+.25,'slide',.4);
 const vs=S.paper(G.rect(-2,-62,4,124),{x:592,y:1230,color:'steel',a:.6,lift:3,thick:0,order:34}).from(tK+.2,{sy:0},.4,'out');

 // ======================================================================= b5: no control, no pulpotomy; how long is debated
 // much closer than before: the chamber fills the stage, and then it floods
 const CS5=2.1,CY5=1248,t5=B.b5.t0-.12,pick=14,[kx,ky]=pos(pick),jaw5=jawBack({x:540,y:CY5,s:CS5,order:40}),H5=mol({x:540,y:CY5,s:CS5,order:42,angle:46,m:1});
 [...field,big2,lab,pv,pl,vs].forEach((n,i)=>{n.exit(t5+(i%7)*.02,{y:'+=520',a:0},.38,'in')});S.sfx(t5,'whoosh',.7);
 H5.show(t5).set(-9,{x:kx,y:ky,s:.145}).to(t5,{x:540,y:CY5,s:CS5},.75,'io');jaw5.set(-9,{y:CY5+1000}).show(t5+.1).to(t5+.12,{y:CY5},.7,'out');
 const tG=at('b5','guideline'),tO=at('b5','rules'),tU=at('b5','bleeding'),tN=at('b5',"can't"),tCo=at('b5','controlled.'),tH=at('b5','how'),tL=at('b5','long'),tWt=at('b5','wait'),tDb=at('b5','debated.');
 H5.beat(tG-.12,1,46,.9);spit(H5,tG-.1,4,12,.8);
 // leaves are thrown off their hinges
 const fly=(src,t,o)=>{const g=S.group({...o});[-1,1].forEach((sd,i)=>{const q=plank(sd),r0=src.get(i?'R':'L');g.add(q);q.set(-9,{x:sd*(HX-1),y:HY,rot:sd*r0});q.to(t,{x:sd*(HX+26),y:HY-165},.34,'out').to(t+.34,{y:HY+520},.6,'in');q.to(t,{rot:sd*(r0+430),x:sd*(HX+92),s:1.5},.94,'lin')});g.show(t).hide(t+.96);return g};
 const snap=tO+.02;H5.level(snap-.22,.86,.18,'sine').level(snap-.04,1.5,.16,'out').level(snap+.14,1.14,.5,'spring');H5.leaf(snap-.22,38,.18,'sine').leaf(snap-.04,66,.06,'in');
 H5.parts.L.hide(snap+.02);H5.parts.R.hide(snap+.02);fly({get:()=>66},snap+.02,{x:540,y:CY5,s:CS5,order:60});spit(H5,snap,7,21,1.3);S.sfx(snap,'snip',.9).sfx(snap+.05,'thud',.8);
 S.cam.to(snap-.08,{s:1.07,y:10},.1,'out').to(snap+.04,{s:1.02,y:0},.55,'spring').to(snap+.8,{s:1.05},1.6,'sine');
 H5.parts.hinges.forEach((h,i)=>h.to(snap,{rot:i?260:-260,s:1.25},.2,'out').to(snap+.2,{s:1},.4,'spring'));
 // the level climbs with every beat of "bleeding can't be controlled"
 [[tU-.05,1.42],[tN+.02,1.72],[tCo-.02,2.02]].forEach(([t,m],i)=>{if(t<tH-.35&&t>snap+.6){H5.level(t,m+.13,.15,'out').level(t+.15,m,.34,'sine');spit(H5,t+.02,5,30+i,1);S.sfx(t,'thud',.4)}});
 // ease back beside a ten-minute dial
 const X5=286,S5=1.1,Y5=990;S.cam.to(tH-.2,{s:1,y:0},.7);for(const n of[H5,jaw5])n.to(tH-.2,{x:X5,y:Y5,s:S5},.75,'io');H5.level(tH-.2,1.2,.7,'io');for(let t=tH+.75;t<B.b6.t0-.5;t+=.8)H5.level(t,1.36,.14,'out').level(t+.14,1.2,.36,'sine');
 const dial=S.group({x:772,y:868,order:62}),RD=212,ang=m=>-150+30*m,rad=m=>(ang(m)-90)*Math.PI/180;
 const drim=S.paper(G.ellipse(0,0,RD+28),{color:'gold',to:'gold2',lift:26,thick:7}),knob=S.paper(G.rrect(-34,-RD-58,68,44,10),{color:'gold2',to:'bronze',lift:12,thick:5});
 const face=S.paper(G.ellipse(0,0,RD),{color:'cream',lift:3,rim:-1,thick:0,res:1.5});
 const hand=S.paper('M-9 40 L-5 -104 L-19 -102 L0 -146 L19 -102 L5 -104 L9 40Z',{color:'#e0383f',to:'#a82a30',lift:13,thick:5,px:0,py:0}),pin=S.paper(G.ellipse(0,0,19),{color:'navy',lift:6});
 // minutes up to six in red; from six to ten the argued-over stretch, striped
 const wedge=S.dyn((c,t)=>{const a=hand.get('rot',t),e=Math.min(a,ang(6)),pie=(p,q)=>{c.beginPath();c.moveTo(0,0);c.arc(0,0,RD-3,p,q);c.closePath()};
  if(e>-149.5){c.fillStyle='rgba(230,86,91,.38)';pie(rad(0),(e-90)*Math.PI/180);c.fill()}
  const k=clamp((t-tWt+.05)/.5);if(k>0){c.save();pie(rad(6),lerp(rad(6),rad(10),E.io(k)));c.clip();c.fillStyle='rgba(242,191,71,.40)';c.fillRect(-RD,-RD,2*RD,2*RD);c.strokeStyle='rgba(200,128,16,.62)';c.lineWidth=9;for(let u=-RD*2;u<RD*2;u+=25){c.beginPath();c.moveTo(u,-RD);c.lineTo(u+2*RD,RD);c.stroke()}c.restore()}});
 const marks=S.dyn(c=>{for(let m=0;m<=10;m++){const a=rad(m),l=m%2?13:20;c.strokeStyle=PAL.navy;c.lineWidth=m%2?5:8;c.beginPath();c.moveTo((RD-7)*Math.cos(a),(RD-7)*Math.sin(a));c.lineTo((RD-7-l)*Math.cos(a),(RD-7-l)*Math.sin(a));c.stroke()}
  c.textAlign='center';c.textBaseline='middle';for(const m of[0,2,4,6,8,10]){const a=rad(m),k=m===6||m===10,R=RD-(k?62:50);c.font=font(k?66:40,700);if(k){c.strokeStyle='rgba(246,239,221,.9)';c.lineWidth=12;c.lineJoin='round';c.strokeText(m,R*Math.cos(a),R*Math.sin(a)+3)}c.fillStyle=k?PAL.navy:'rgba(20,33,63,.62)';c.fillText(m,R*Math.cos(a),R*Math.sin(a)+3)}c.font=font(38,600);c.fillStyle=PAL.navy;c.fillText('min',0,98)});
 dial.add(knob,drim,face,wedge,marks,hand,pin);dial.from(tH+.05,{y:'+=760',rot:24},.65,'soft');S.sfx(tH+.1,'whoosh',.5);
 hand.set(-9,{rot:-150}).to(tH+.45,{rot:ang(6)},Math.max(.45,tL-tH+.25),'io').to(tWt-.05,{rot:ang(10)},.5,'io').to(tDb-.05,{rot:ang(6.2)},.42,'io').to(tDb+.4,{rot:ang(9.4)},.45,'io').to(tDb+.88,{rot:ang(7)},.45,'io');S.sfx(tL+.3,'tick',.7).sfx(tWt+.4,'tick',.7).sfx(tDb+.3,'tick',.6);
 const six=S.paper(G.rrect(-212,-82,424,164,26),{x:772,y:1216,color:'#1b2030',to:'#1d2c4a',lift:22,thick:4,rough:.4,order:63,res:1.5,px:0,py:0,paint:c=>{c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=PAL.yellow;c.font=font(98,700);c.fillText('6 min',0,12);c.fillStyle=PAL.enamel;c.font=font(40,600);c.fillText('suggested cutoff',0,60)}}).from(tL+.2,{y:'+=300',a:0},.5,'soft');

 // ======================================================================= b6: early failures, 192 and 193 molars seen from above
 // the failures drop out of their rack and pile up on the gold beam, which tips
 const t6=B.b6.t0-.12;for(const n of[H5,jaw5])n.exit(t6,{y:'+=1000'},.5,'in');dial.exit(t6,{y:'+=900',rot:-20},.45,'in');six.exit(t6,{y:'+=500'},.4,'in');S.sfx(t6,'whoosh',.6);
 const PW=486,PH=392,PYc=828,C16=16,gx=28.4,gy=23.4,gx0=-7.5*gx,gy0=-108,GPX=540,TX=287;
 const cell=k=>[gx0+(k%C16)*gx,gy0+Math.floor(k/C16)*gy];
 const slab=(sd,n,kind,label)=>{const g=S.group({x:GPX+sd*252,y:PYc,order:80}),b=S.paper(G.rrect(-PW/2,-PH/2,PW,PH,30),{color:'#1b2030',to:'#17223a',lift:24,thick:5,rough:.4}),
   ic=icon(kind,{x:-PW/2+52,y:-PH/2+43,s:.5,rot:-4}),tx=S.text(label,{x:-PW/2+94,y:-PH/2+45,size:50,align:'left',color:'enamel',lift:3}),mid=kind==='sealed'?['#f7c63f','#8a5a10']:['#f2802a','#8f3a08'];
   const teeth=S.paper(G.add(...[...Array(n)].map((_,k)=>{const[x,y]=cell(k);return G.rrect(x-12,y-9.4,24,18.8,7)})),{color:'enamel',to:'#d9cdb8',lift:4,thick:2,rough:0,rim:.5,res:2,dir:'down',px:0,py:0,paint:c=>{for(let k=0;k<n;k++){const[x,y]=cell(k);c.fillStyle=mid[0];c.fillRect(x-6.5,y-4.5,13,9);c.fillStyle=mid[1];if(kind==='sealed')c.fillRect(x-.8,y-4.5,1.6,9);else for(const u of[-3.4,3.4]){c.beginPath();c.arc(x+u,y,1.5,0,7);c.fill()}}}});
   g.add(b,ic,tx,teeth);g.from(t6+.08+(sd>0?.1:0),{x:GPX+sd*900,rot:sd*8},.65,'soft');teeth.from(t6+.55+(sd>0?.12:0),{wipe:0},.75,'io');return g};
 const p192=slab(-1,192,'sealed','Pulpotomy'),p193=slab(1,193,'rct','Root canal');S.sfx(t6+.65,'slide',.5);
 const R7=rig(90),BR=R7.g;BR.show(t6+.3).set(-9,{y:RY+500}).to(t6+.35,{y:RY},.65,'soft');R7.ful.from(t6+.45,{y:'+=300'},.55,'soft');S.sfx(t6+.8,'thud',.4);
 BR.to(t6+.8,{rot:1.2},.3,'sine').to(t6+1.1,{rot:-.7},.35,'sine').to(t6+1.45,{rot:0},.35,'sine');
 {const c=at('b6','controlled,');p192.kids[1].to(c-.05,{s:.74},.16,'out').to(c+.11,{s:.5},.5,'spring')}
 const tOne=at('b6','one'),tFa=at('b6','failed'),tAl=at('b6','almost'),tNo=at('b6','root'),span=Math.max(1,at('b6','pulpotomies')-tOne);
 const FAIL=[34,120,59,12,150,93,65,184,109,142],MR=.44,MH=.6;
 // resting places on the beam: a heap of five, four and one
 const HEAP=[[-2,0,-7],[0,0,5],[2,0,9],[-1,0,-4],[1,0,6],[-1.5,1,8],[.5,1,-9],[1.5,1,12],[-.5,1,4],[0,2,-6]].map(([i,j,r])=>[-TX+i*53,-BH-39-j*56,r]);
 const TILT=.46,fallD=.42,tl0=tFa+.12,step=clamp((tAl-.55-tl0)/9,.09,.15),tLone=tNo+.2;
 HEAP.forEach((_,i)=>{BR.to(tl0+i*step,{rot:-(i+1)*TILT},step*.95,'out')});
 const tEnd=tl0+10*step;BR.to(tEnd,{rot:-10*TILT-.8},.16,'out').to(tEnd+.16,{rot:-10*TILT},.55,'spring');
 BR.to(tLone,{rot:-10*TILT+.75},.12,'out').to(tLone+.12,{rot:-10*TILT+.35},.5,'spring');
 const inWorld=(lx,ly,t)=>{const a=BR.get('rot',t)*Math.PI/180;return[RX+lx*Math.cos(a)-ly*Math.sin(a),RY+lx*Math.sin(a)+ly*Math.cos(a),BR.get('rot',t)]};
 const redS=S.paper(D.mini,{color:'#ff6a66',to:'#d63a45',thick:4,res:1.5,rough:.5,seed:44,paint:c=>{c.lineCap='round';c.strokeStyle='rgba(120,10,24,.5)';c.lineWidth=7;for(const d of[-1,1]){line(c,[[d*17,-10],[d*20,16],[d*20,44]]);c.stroke()}}});S.nodes.pop();
 const red=o=>{const q=S.paper(D.mini,{px:0,py:0,...o});q.bake=()=>redS.bake();return q},piled=[];
 // tb: the molar turns red and lifts out; tl: it lands on the beam
 const fail=(g,k,tb,tl,[lx,ly,lr],sway)=>{const[cx,cy]=cell(k),X=g.k.x[0].a+cx,Y=PYc+cy,hole=S.paper(G.rrect(-12.5,-10,25,20,7),{x:cx,y:cy,color:'#0a0e1a',lift:0,thick:0,shadow:0,rim:-1,rough:0});g.add(hole);hole.show(tb+.1);
  const q=red({x:X,y:Y,s:MR,order:97,lift:18});q.from(tb,{s:.04},.26,'back').to(tb+.26,{rot:sway},.2,'sine').to(tb+.46,{rot:-sway*.7},.3,'sine').to(tb+.76,{rot:0},.25,'sine');
  const[wx,wy,wr]=inWorld(lx,ly,tl),f=tl-fallD;q.to(f-.12,{y:Y-22,s:MH},.13,'out').to(f,{y:wy},fallD,'in');q.to(f,{x:wx,rot:wr+lr+(sway>0?360:-360)},fallD,'lin');q.t1=tl;
  const h=red({x:lx,y:ly,rot:lr,s:MH,lift:9});BR.add(h);h.show(tl);h.to(tl,{sy:.86,sx:1.1},.05,'out').to(tl+.05,{sy:1,sx:1},.35,'spring');piled.push(h);S.sfx(tl,'tap',.4)};
 FAIL.forEach((k,i)=>{const t=tOne-.05+i/9*span;S.sfx(t,'pop',i%3?.18:.35);fail(p192,k,t,tl0+i*step,HEAP[i],i%2?14:-14)});
 fail(p193,89,tAl+.02,tLone,[TX,-BH-39,5],12);S.sfx(tAl,'pop',.6);
 const ink={color:'night',thick:0,rim:0,lift:0,shadow:0,size:90,ls:-.045},c1=S.counter({x:-TX,y:-BH/2,suffix:' of 192',...ink}).show(tOne-.1),c2=S.text('1 of 193',{x:TX,y:-BH/2,...ink});BR.add(c1,c2);c1.to(tOne-.05,{v:10},span,'lin');c1.to(tEnd-.02,{s:1.06},.1,'out').to(tEnd+.08,{s:1},.5,'spring');c2.from(tAl+.05,{s:.5,a:0},.4,'back');

 // ======================================================================= b7: the same beam, half of it missing
 const t7=B.b7.t0-.12;p192.exit(t7,{x:'-=760',rot:-10},.42,'in');p193.exit(t7,{x:'+=760',rot:10},.42,'in');S.sfx(t7,'whoosh',.5);
 // the beam kicks the heap off and the twins drop onto it
 BR.to(t7,{rot:4.6},.16,'out').to(t7+.18,{rot:0},.5,'spring');{const r=rng(23);piled.forEach((h,i)=>{const lone=i===10,d=lone?1:-1;h.to(t7+.03,{x:`+=${d*(120+r()*420)-60}`,rot:`+=${d*(200+r()*400)}`},.8,'lin').to(t7+.03,{y:`-=${lone?120:150+r()*170}`},.26,'out').to(t7+.29,{y:'+=900'},.5,'in');h.t1=t7+.78})}[c1,c2].forEach(n=>n.exit(t7,{a:0},.15,'lin'));
 const land=u=>u<.6?(u/.6)**2:1-.03*Math.sin(Math.PI*(u-.6)/.4),tLA=t7+.28,tLC=t7+.4;
 [[R7.bA,tLA],[R7.A,tLA],[R7.bC,tLC],[R7.C,tLC]].forEach(([n,t])=>n.from(t,{y:'-=1150'},.62,land));R7.cards.forEach((c,i)=>c.from(t7+.55+i*.05,{y:'-=700',rot:'+=30'},.45,'soft'));
 BR.to(tLA+.37,{rot:-2.4},.1,'out').to(tLC+.37,{rot:1.7},.16,'out').to(tLC+.53,{rot:0},.6,'spring');S.sfx(tLA+.37,'thud',.5).sfx(tLC+.37,'thud',.5);
 const tToo=at('b7','too'),tPr=at('b7','prove'),tTie=at('b7','tie.'),tPa=at('b7','past'),tMo=at('b7','mostly'),FR=659/1340;
 R7.gold.to(tToo-.1,{wipe:FR},.7,'io');S.sfx(tToo-.1,'tear',.8);
 const o7=S.text('659 molars, low certainty',{size:52,color:'night',thick:0,rim:0,lift:0,shadow:0,x:0,y:-BH/2});BR.add(o7);o7.from(tLC+.5,{a:0,x:'-=60'},.35,'out');o7.exit(tToo-.2,{a:0},.18,'in');
 const peel=S.paper(G.rrect(0,-BH,2*BL*(1-FR),BH,8),{x:-BL+2*BL*FR,y:0,color:'#f8dc91',to:'gold2',lift:16,thick:4,px:0,py:-BH/2});BR.add(peel);peel.show(tToo-.1).set(-9,{sx:1}).to(tToo-.1,{y:230,rot:16,x:'+=150'},.75,'in');peel.t1=tToo+.66;
 const n7=S.text('659 teeth',{x:-BL+BL*FR,y:-BH/2,size:80,ls:-.04,color:'night',thick:0,rim:0,lift:0,shadow:0}),m7=S.text('of ~1,340 needed',{x:BL*FR,y:-BH/2,size:50,color:'yellow',thick:0,rim:0,lift:0,shadow:0});BR.add(n7,m7);n7.from(tToo+.25,{a:0,x:'-=60'},.4,'out');m7.from(tToo+.6,{a:0},.35,'out');
 {let t=tToo+.15,a=2.3,i=0;for(;t<B.b8.t0-.7;t+=.62,i++){BR.to(t,{rot:(i%2?-1:1)*a},.62,'sine');a=Math.max(1.5,a*.94)}}
 // two gold leaves try to make an equals sign, and it does not hold
 [-1,1].forEach((d,i)=>{const e=S.paper(G.rrect(-98,-17,196,34,7),{x:0,y:-268+d*27,color:'#fbd056',to:'gold2',lift:16,thick:5,rough:.4,px:0,py:0,res:1.6,paint:c=>{c.fillStyle='rgba(255,246,205,.7)';c.fillRect(-96,-14,192,5);c.fillStyle='rgba(120,72,10,.55)';for(const u of[-80,80]){c.beginPath();c.arc(u,2,4,0,7);c.fill()}}});BR.add(e);
  const tI=tPr-.22+i*.12,tO7=Math.max(tI+.6,Math.min(tTie+.12,tPa-.12))+(1-i)*.12;e.from(tI,{x:d*430,rot:d*30},.42,'back');e.to(tO7-.3,{rot:d*4},.1,'sine').to(tO7-.2,{rot:-d*4},.1,'sine').to(tO7-.1,{rot:0},.08,'sine');e.to(tO7,{rot:d*95,x:d*50},.55,'in').to(tO7,{y:240},.55,'in');e.t1=tO7+.5;S.sfx(tI+.2,'tap',.6);if(i)S.sfx(tO7,'snip',.6)});
 R7.cards.filter((_,i)=>i!==2).forEach((c,i)=>{const t=tMo-.1+i*.13;c.to(t,{x:'+=760',y:'-=330',rot:'+=190'},.8,'in');c.t1=t+.8;S.sfx(t,'whoosh',.25)});R7.cards[2].to(tMo+.35,{s:1.75,y:-262},.55,'back');
 const p18=S.text('Past\n18 months',{x:0,y:-240,size:46,weight:600,color:'enamel',lift:5,lh:1.08});BR.add(p18);p18.from(Math.max(tPa+.22,tTie+.5),{a:0,y:'+=30'},.35,'out');

 // ======================================================================= b8: open first
 // the crown closes like a pair of doors: nothing to see, nothing to decide. The two treatments wait on strings.
 const t8=B.b8.t0-.12;R7.A.hide(t8);BR.to(t8,{y:'+=1000'},.55,'in').hide(t8+.56);R7.ful.exit(t8,{y:'+=500'},.4,'in');S.sfx(t8,'whoosh',.6);
 const S8=1.36,Y8=1262,jaw8=jawBack({x:540,y:Y8,s:S8,order:100}),H8=mol({x:540,y:Y8,s:S8,order:104,fill:true,live:.6});
 H8.show(t8).set(-9,{x:RX-OX,y:RY+OY,s:SS}).to(t8,{x:540,y:Y8,s:S8},.8,'io');jaw8.show(t8).set(-9,{y:Y8+1000}).to(t8+.05,{y:Y8},.75,'out');
 const cr=G.svg(D.lowerMolarCrown)[0],door=sd=>S.paper([cr.filter(q=>sd<0?q[0]<=0:q[0]>0)],{color:'enamel',to:'#dccba9',lift:12,thick:4,rough:.6,res:RES,px:sd*190,py:-180,paint:c=>{const q=c.createLinearGradient(-195,0,195,0);q.addColorStop(0,'rgba(120,84,40,.42)');q.addColorStop(.22,'rgba(120,84,40,0)');q.addColorStop(.8,'rgba(120,84,40,0)');q.addColorStop(1,'rgba(120,84,40,.46)');c.fillStyle=q;c.fillRect(-200,-320,400,300);
   c.lineCap='round';c.strokeStyle='rgba(140,104,58,.4)';c.lineWidth=5;c.beginPath();c.moveTo(-64,-262);c.quadraticCurveTo(-72,-214,-62,-176);c.stroke();c.beginPath();c.moveTo(80,-262);c.quadraticCurveTo(90,-218,80,-182);c.stroke();
   c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-138,-222,15,42,.22,0,7);c.fill();c.textAlign='center';c.textBaseline='alphabetic';c.font=font(190,700);c.fillStyle='#1b3266';c.fillText('?',2,-112);
   c.strokeStyle='rgba(70,44,20,.6)';c.lineWidth=4;c.beginPath();c.moveTo(0,-330);c.lineTo(0,-30);c.stroke()}});
 const dL=door(-1),dR=door(1),tShut=t8+.42;H8.add(dL,dR);
 const tMk=at('b8','make'),tFi=at('b8','final'),tCall=at('b8','call'),tCh=at('b8','chamber'),tOp=at('b8','open.'),tDo8=Math.max(tCh+.1,tOp-.42);
 [dL,dR].forEach((n,i)=>{n.set(-9,{flip:86}).show(t8+.02).to(t8+.08,{flip:0},.4,'in');n.to(tShut+.06,{flip:9},.08,'out').to(tShut+.14,{flip:0},.12,'in');
  n.to(tDo8-.34,{flip:16},.12,'out').to(tDo8-.22,{flip:4},.2,'sine').to(tDo8,{flip:81},.55,'back').to(tDo8+.55,{flip:78},.6,'sine').to(tDo8+1.15,{flip:81},.6,'sine')});S.sfx(tShut,'thud',.6).sfx(tDo8-.34,'tap',.5).sfx(tDo8,'whoosh',.6);
 // behind the closed doors the filling is swapped for an open, bleeding chamber
 {const p=H8.parts,t=tShut+.1;[p.base,p.fill,p.L,p.R,...p.hinges].forEach(n=>n.set(t,{a:0}));p.swell.set(t,{a:1,m:.9})}
 const seam=S.glow({x:0,y:-180,r:210,color:'#ffb35a',a:0}),beam=S.glow({x:0,y:-190,r:250,color:'#ffd77a',a:0});H8.add(seam);H8.slot.add(beam);
 seam.to(tDo8-.36,{a:.75},.16,'out').to(tDo8-.2,{a:.35},.2,'sine').to(tDo8,{a:.95},.15,'out').to(tDo8+.2,{a:0},.6,'out');beam.to(tDo8+.05,{a:.6},.4,'out').to(tDo8+.7,{a:.25},.8,'sine');
 H8.level(tDo8+.05,1.16,.35,'soft');for(let t=tDo8+.45,i=0;t<B.b9.t0-.25;t+=.7,i++){H8.beat(t,1.05,46,.9);spit(H8,t,4,60+i,.7)}
 // a hatch and a file on strings
 const hang=(x,len,label,tw,parts)=>{const g=S.group({x,y:300,order:107});g.add(S.paper(G.rect(-2.5,-320,5,len+20),{y:320,color:'cream',lift:7,thick:0,rough:.4,px:0,py:0}),parts,S.paper(G.rrect(-tw/2,-30,tw,60,14),{y:348,color:'#1b2030',to:'#1d2c4a',lift:12,thick:4,rough:.4,res:1.5,px:0,py:0,paint:c=>{c.fillStyle=PAL.enamel;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(42,700);c.fillText(label,0,15)}}));return g};
 const hp=S.group({y:462,s:1.42});[-1,1].forEach(d=>{const q=plank(d),h=S.paper(G.ellipse(0,0,11),{x:d*(HX-1),color:'gold2',to:'bronze',lift:3,thick:1.5,res:2.4});q.set(-9,{x:d*(HX-1),y:0});hp.add(h,q)});
 const bridle=S.paper(G.add([[[-2,372],[2,372],[-108,462],[-113,462]]],[[[-2,372],[2,372],[113,462],[108,462]]]),{color:'cream',lift:6,thick:0,rough:.2});
 const hf=hfile({y:706,s:1.02,len:170});hf.kids[2].kids;
 const hg1=hang(236,372-300+300,'Pulpotomy',262,[bridle,hp]),hg2=hang(842,410,'Root canal',262,[hf]);
 [[hg1,t8+.62,-1],[hg2,t8+.78,1]].forEach(([g,t,d],i)=>{g.from(t,{y:'-=700'},.55,'soft');g.set(-9,{rot:0}).to(t,{rot:d*7},.4,'out').to(t+.4,{rot:-d*4},.55,'sine').to(t+.95,{rot:0},.5,'sine').sway({rot:1.3,period:2.3+i*.5,phase:i*.4});S.sfx(t+.2,'slide',.35)});
 // each one leans in, neither can go yet; both swing back when the doors open
 hg1.to(tFi-.15,{rot:-13},.36,'io').to(tFi+.23,{rot:3},.5,'sine').to(tFi+.73,{rot:0},.5,'sine');hg2.to(tCall-.1,{rot:13},.36,'io').to(tCall+.28,{rot:-3},.5,'sine').to(Math.min(tCall+.78,tDo8-.05),{rot:0},.3,'sine');
 hg1.to(tDo8+.02,{rot:9},.3,'out').to(tDo8+.34,{rot:-3},.6,'sine').to(tDo8+.94,{rot:1},.5,'sine');hg2.to(tDo8+.02,{rot:-9},.3,'out').to(tDo8+.34,{rot:3},.6,'sine').to(tDo8+.94,{rot:-1},.5,'sine');
 S.cam.to(t8+.8,{s:1.03},tDo8-t8-.9,'sine').to(tDo8,{s:1.07,y:14},.7,'soft');

 // ======================================================================= b9: two endings
 const t9=B.b9.t0-.12,S9=.885,Y9=893,X9=[282,798];S.cam.to(t9,{s:1,y:0},.7);H8.set(t9,{a:0});jaw8.exit(t9,{y:'+=1000'},.5,'in');[hg1,hg2].forEach((g,i)=>g.exit(t9+i*.05,{y:'-=700'},.4,'in'));S.sfx(t9,'snip',.6);
 const b9=[block({x:X9[0],y:Y9,s:S9,order:110},'Pulpotomy','Bleeding stops'),block({x:X9[1],y:Y9,s:S9,order:110},'Root canal',"Won't stop")],
  M=[mol({x:X9[0],y:Y9,s:S9,order:114,m:1,live:.85}),mol({x:X9[1],y:Y9,s:S9,order:113,m:1,low:true})];
 M.forEach((n,i)=>{n.show(t9).set(-9,{x:540,y:Y8,s:S8}).to(t9,{x:X9[i],y:Y9,s:S9},.75,'io');b9[i].from(t9+.25+i*.06,{y:'+=800'},.6,'soft');n.level(t9+.8,1.16,.13,'out').level(t9+.93,1,.32,'sine')});S.sfx(t9+.7,'thud',.45);
 // the crown doors stay with the chamber until they are out of the way
 [dL,dR].forEach(n=>n.t1=t9);{const p=M[1].parts;[p.L,p.R,...p.hinges].forEach(n=>n.set(-9,{a:0}))}
 const tSt=at('b9','stops'),tRe=at('b9','restore'),tPu=at('b9','pulpotomy.'),tWo=at('b9',"won't"),tS2=at('b9','stop,'),tRC=at('b9','root');
 const throb=(n,t,v=1,k=1)=>n.level(t,v+.16*k,.13,'out').level(t+.13,v,.32,'sine');
 // left: the level sinks away, the gold hatch comes down and shuts, the crown is closed
 M[0].level(tSt-.15,0,.5,'io').dry(tSt+.36);const tHa=tSt+.12;M[0].drop(tHa);const tFil=Math.max(tHa+.85,tRe-.12);M[0].seal(tFil);S.sfx(tFil+.36,'thud',.4);
 for(let t=tSt+.25,i=0;t<tWo-.5;t+=.82,i++){throb(M[1],t,1,1);if(i%2)spit(M[1],t,3,80+i,.8)}
 const ring=(i,t)=>{const g=S.glow({x:X9[i],y:Y9-150,r:360,color:'gold',a:0,order:109});g.to(t,{a:.75},.3,'out').to(t+.5,{a:.32},.9,'sine');for(const n of[M[i],b9[i]])n.to(t-.05,{s:S9*1.035},.16,'out').to(t+.11,{s:S9},.5,'spring')};ring(0,Math.max(tPu,tFil+.55));
 // right: it floods, the file goes down and out, canals filled from the tips up
 throb(M[1],tWo-.02,1.6,1.4);spit(M[1],tWo,6,77,1.2);S.sfx(tWo,'thud',.6);
 const f9=hfile({x:-62,y:-900,rot:4.6,len:560});M[1].add(f9);const fI=Math.max(tS2+.12,tWo+.4);f9.show(fI-.1).to(fI-.1,{y:284,x:-109},.36,'out').to(fI+.26,{y:215,x:-104},.14,'sine').to(fI+.4,{y:284,x:-109},.14,'sine').to(fI+.56,{y:-900,x:-14},.34,'in');f9.t1=fI+.9;S.sfx(fI,'slide',.6);
 M[1].level(fI,0,.4,'io').dry(fI+.42);M[1].parts.pulp.to(fI+.3,{a:0},.3,'io'); // instrumented: the canals are empty before they are filled
 const tG9=Math.max(tRC-.05,fI+.66);M[1].parts.gp.set(-9,{wipe:0}).to(tG9,{wipe:1},.6,'io');S.sfx(tG9,'slide',.5);M[1].seal(tG9+.5);S.sfx(tG9+.88,'thud',.5);ring(1,tG9+.95);

 // everything above stays behind the caption ground (order 46)
 S.nodes.forEach(n=>{if(n.o.order>0)n.o.order/=3});
 // handle and citation keep their contrast over bone
 S.dyn(c=>{const g=c.createLinearGradient(0,1286,0,1352);g.addColorStop(0,'rgba(18,24,42,0)');g.addColorStop(1,'rgba(18,24,42,.62)');c.fillStyle=g;c.fillRect(0,1286,1080,150)},{hud:true,order:45.5}).sub=true;
 S.coverAt=tR+.62;S.coverCam={s:1.06,x:0,y:92};
};
