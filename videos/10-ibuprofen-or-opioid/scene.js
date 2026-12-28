// Ibuprofen or opioid. Hero: one apothecary cabinet that re-divides its drawers to fit each piece of evidence.
// Ibuprofen = round gold tablet, acetaminophen = cream caplet, opioid = two-tone blue capsule, all the way through.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
 const B=S.B,at=S.at.bind(S);
 S.world('house');{const n=S.nodes.length;S.dust({n:14});S.nodes.slice(n).forEach(q=>q.o.order=-30)} // specks stay behind the art and the type
 S.headline('b1',{sub:'For pain after a root canal'});
 const C1={body:'#1c3466',body2:'#12234a',top:'#3a65b2',front:'#3363b3',front2:'#264c90',lite:'#5b8ad2',dark:'#0a1024',tray:'#1a2c57'};

 // ---------- far wall: apothecary jars in half light ----------
 const wall=(t0,t1,Y,dx=0)=>{const g=S.group({x:540+dx,y:Y,z:-240});g.show(t0-.01);if(t1!==undefined)g.exit(t1,{y:'+=60',a:0},.4,'sine');
  g.add(S.glow({x:-dx,y:-70,r:520,color:'gold',a:.26}));
  const c=k=>({color:mix('#5b4330','#343445',k),to:mix('#3a2e2a','#262a3c',k),lift:10,thick:3,rough:.8,px:0,py:0}),P=(d,x,k,o)=>{const n=S.paper(d,{...c(k),x,...o});g.add(n);return n};
  P(G.rect(-720,0,1440,16),0,.1);
  const jar=(x,k,q=1)=>{P(G.tf(G.svg('M-58 0 C-76 -26 -76 -92 -44 -104 L44 -104 C76 -92 76 -26 58 0Z'),{s:q}),x,k);P(G.tf(G.rrect(-50,-128,100,24,9),{s:q}),x,k*.6);P(G.tf(G.ellipse(0,-134,12,10),{s:q}),x,k*.6);P(G.tf(G.rrect(-36,-74,72,40,5),{s:q}),x,k,{color:mix('#8a6a44','#4a4a5c',k),to:mix('#6a5038','#3a3c50',k),lift:2,thick:0})};
  const bot=(x,k,q=1)=>{P(G.tf(G.rrect(-10,-150,20,26,4),{s:q}),x,k*.5);P(G.tf(G.svg('M-34 0 L-34 -82 C-34 -104 -13 -106 -13 -120 L-13 -132 L13 -132 L13 -120 C13 -106 34 -104 34 -82 L34 0Z'),{s:q}),x,k)};
  const mor=(x,k)=>{P(G.strip([[10,-60],[62,-128]],[16,22]),x,k*.5);P('M-62 -78 L62 -78 C58 -32 38 -18 28 -13 L40 0 L-40 0 L-28 -13 C-38 -18 -58 -32 -62 -78Z',x,k)};
  jar(-470,.75);bot(-372,.55,.92);bot(-300,.7,.74);mor(-196,.6);bot(204,.6,.98);jar(306,.55,.86);bot(394,.7,.8);jar(486,.8,.96);return g};
 // ---------- helpers ----------
 const put=(g,shape,o)=>{const n=S.paper(shape,o);if(g)g.add(n);return n};
 const word=(g,t,o)=>{const n=S.text(t,{thick:0,lift:0,shadow:0,rim:0,tex:.2,lit:.1,color:'night',size:40,...o});if(g)g.add(n);return n};
 const like=(p,n)=>{n.bake=()=>p.bake();return n}; // many small sheets share one drawing
 const hop=(n,t,h=44)=>{n.to(t,{y:'-='+h},.17,'out');n.to(t+.17,{y:'+='+h},.42,'bounce');S.sfx(t+.3,'tap',.4);return n};
 const shake=(n,t,p='x',amp=9,k=5,dt=.055)=>{const v=n.get(p,t);for(let i=0;i<k;i++)n.to(t+i*dt,{[p]:v+(i%2?-1:1)*amp*(1-i/k)},dt,'sine');n.to(t+k*dt,{[p]:v},dt,'sine');return n};

 // ---------- the three pills ----------
 const tabletSheet=(r,o={})=>S.paper(G.ellipse(0,0,r),{color:'#f6c64d',to:'#dd9a24',lift:o.lift??14,thick:Math.max(2,r*.075),rough:.6,px:0,py:0,...o,paint:c=>{
  let g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'rgba(255,240,186,.75)');g.addColorStop(.5,'rgba(255,240,186,0)');g.addColorStop(1,'rgba(140,82,10,.45)');c.strokeStyle=g;c.lineWidth=r*.15;c.beginPath();c.arc(0,0,r*.925,0,7);c.stroke();
  c.strokeStyle='rgba(150,92,16,.55)';c.lineWidth=Math.max(1,r*.018);c.beginPath();c.arc(0,0,r*.845,0,7);c.stroke();
  c.lineCap='round';c.strokeStyle='rgba(128,76,10,.8)';c.lineWidth=Math.max(2,r*.055);c.beginPath();c.moveTo(-r*.7,0);c.lineTo(r*.7,0);c.stroke();c.strokeStyle='rgba(255,243,200,.75)';c.lineWidth=Math.max(1,r*.024);c.beginPath();c.moveTo(-r*.7,r*.045);c.lineTo(r*.7,r*.045);c.stroke()}});
 const capletSheet=(w,h,o={})=>S.paper(G.rrect(-w/2,-h/2,w,h,w*.48),{color:'#fbf3df',to:'#e6d6b2',lift:14,thick:Math.max(2,w*.07),rough:.6,px:0,py:0,...o,paint:c=>{
  c.strokeStyle='rgba(158,128,76,.42)';c.lineWidth=Math.max(1,w*.026);c.beginPath();c.roundRect(-w*.4,-h/2+w*.1,w*.8,h-w*.2,w*.38);c.stroke();
  c.lineCap='round';c.strokeStyle='rgba(140,108,58,.62)';c.lineWidth=Math.max(2,w*.05);c.beginPath();c.moveTo(-w*.36,0);c.lineTo(w*.36,0);c.stroke();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=Math.max(1,w*.024);c.beginPath();c.moveTo(-w*.36,w*.04);c.lineTo(w*.36,w*.04);c.stroke()}});
 const capsuleSheet=(w,h,o={})=>S.paper(G.rrect(-w/2,-h/2,w,h,w/2),{color:'#f0f5fb',to:'#bccbdf',lift:14,thick:Math.max(2,w*.07),rough:.5,px:0,py:0,...o,paint:c=>{
  let g=c.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,'#a4cbfa');g.addColorStop(.5,'#6ea2ea');g.addColorStop(1,'#4678c8');c.fillStyle=g;c.fillRect(-w,-h,w*2,h+h*(o.sp??.02));
  c.fillStyle='rgba(12,28,66,.4)';c.fillRect(-w,h*(o.sp??.02),w*2,Math.max(1.5,w*.04));
  c.fillStyle='rgba(255,255,255,.62)';c.beginPath();c.roundRect(-w*.31,-h*.36,w*.13,h*.27,w*.065);c.fill();c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.roundRect(-w*.31,h*(.07+(o.sp??.02)),w*.13,h*.22,w*.065);c.fill()}});

 // ---------- the cabinet ----------
 const X0=122,X1=958,FY=896,FH=430,C=S.group({z:0});
 put(C,[[[118,826],[962,826],[996,866],[84,866]]],{color:C1.top,to:'#2d549b',lift:10,thick:2});
 put(C,G.rrect(96,862,888,1000,10),{color:C1.body,to:C1.body2,lift:26,thick:7,rough:.7,res:1,paint:c=>{c.fillStyle='rgba(255,255,255,.07)';c.fillRect(96,862,12,1000);c.fillStyle='rgba(3,8,26,.30)';c.fillRect(968,862,20,1000)}});
 put(C,G.rrect(80,860,920,24,8),{color:'#e9b645',to:'#c98f28',lift:12,thick:4,rough:.5});
 const layout=()=>{const g=S.group();C.add(g);return g};
 // one drawer. x is the centre of its cell; open(t,k) pulls it out, k 0-1
 const drawer=(L,{x,w,h=FH,y=FY,D:dist=205,label=0,knob=26,num,seed=1,grow=.055})=>{const g=S.group({x,y});L.add(g);const q={g,dist,h};
  q.recess=put(g,G.rrect(-w/2+7,5,w-14,h-10,6),{color:C1.dark,to:'#141d3b',lift:0,thick:0,rim:-1.6,shadow:0});
  const a=w/2-12,b=a*(1+grow);q.tray=put(g,[[[-a,8],[a,8],[b,dist+10],[-b,dist+10]]],{color:C1.tray,to:'#2c4785',lift:0,thick:0,rim:0,shadow:0,px:0,py:8,sy:0,paint:c=>{let s=c.createLinearGradient(0,8,0,dist);s.addColorStop(0,'rgba(3,7,24,.75)');s.addColorStop(1,'rgba(3,7,24,0)');c.fillStyle=s;c.fillRect(-w,0,w*2,dist+20);
    for(const d of[-1,1]){c.fillStyle=d<0?'#38599a':'#0e1b3b';c.beginPath();c.moveTo(d*a,8);c.lineTo(d*(a-34),8);c.lineTo(d*(b-20),dist+10);c.lineTo(d*b,dist+10);c.fill();c.strokeStyle='rgba(4,9,28,.5)';c.lineWidth=4;c.beginPath();c.moveTo(d*(a-34),8);c.lineTo(d*(b-20),dist+10);c.stroke()}}});
  q.in=S.group();g.add(q.in);q.front=S.group({x:0,y:h/2});g.add(q.front);
  const W=w-12,H=h-8;q.panel=put(q.front,G.rrect(-W/2,-H/2,W,H,12),{color:C1.front,to:C1.front2,lift:9,thick:6,rough:.6,seed:40+seed,paint:c=>{for(const[i,col,lw]of[[20,'rgba(6,14,42,.38)',5],[24,'rgba(150,190,245,.32)',3]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.roundRect(-W/2+i,-H/2+i,W-2*i,H-2*i,8);c.stroke()}}});
  if(knob){const ky=label?-H/2+(label>1?186:160):0;q.knob=S.group({x:0,y:ky});q.front.add(q.knob);put(q.knob,G.ellipse(0,0,knob*1.28),{color:'#b77f22',to:'#8f5c22',lift:4,thick:2});put(q.knob,G.ellipse(0,0,knob),{color:'#f7cd5c',to:'#d3962a',lift:9,thick:5,paint:c=>{c.fillStyle='rgba(255,250,220,.6)';c.beginPath();c.ellipse(-knob*.32,-knob*.38,knob*.3,knob*.18,-.6,0,7);c.fill()}});if(num)word(q.knob,num,{size:knob*1.42,y:knob*.02})}
  q.open=(t,k,d=.62,e='soft',sf=.55)=>{q.front.to(t,{y:h/2+dist*k,s:1+grow*k},d,e);q.tray.to(t,{sy:Math.max(k,.0011)},d,e);q.panel.to(t,{lift:9+20*k},d,'out');if(sf)S.sfx(t,k>.05?'slide':'thud',sf);return q};
  // name plate, slides into its holder
  q.plate=(t,lines,size=42,sub=0)=>{const L0=[].concat(lines),z=i=>i&&sub?sub:size,tw=Math.max(...L0.map((l,i)=>measure(l,z(i),700))),pw=Math.min(Math.max(w-54,tw+8),tw+44),ph=L0.length*size*1.12+26,p=S.group({x:0,y:-H/2+38+ph/2});q.front.kids.splice(1,0,p);S.nodes=S.nodes.filter(n=>n!==p);p.parent=q.front;put(p,G.rrect(-pw/2-7,-ph/2-7,pw+14,ph+14,12),{color:'#e2ac3a',to:'#b77f22',lift:5,thick:3,rough:.4});put(p,G.rrect(-pw/2,-ph/2,pw,ph,7),{color:'#fbf4e2',to:'#efe2c2',lift:0,thick:0,rim:-1,rough:.3});p.w=L0.map((l,i)=>word(p,l,{size:z(i),color:i&&sub?'#2a54a0':'night',y:(i-(L0.length-1)/2)*size*1.12+1}));p.hold=()=>{p.t0=-1e9;p.k.s=p.k.a=undefined;delete p.k.s;delete p.k.a;p.kids.slice(1).forEach(n=>n.from(t,{y:'-=26',a:0},.3,'back'));put(p,G.rrect(-pw/2,-ph/2,pw,ph,7),{color:'#0f1d42',to:'#1a2c57',lift:0,thick:0,rim:-1,shadow:0});p.kids.splice(1,0,p.kids.pop());return p};p.from(t,{s:.5,a:0},.34,'back');return p};
  // something that stands up in the drawer
  q.stand=(n,t,dy=250,d=.7,e='spring')=>{q.in.add(n);n.from(t,{y:'+='+dy},d,e);return n};
  return q};
 // closed fronts of a new layout land over the old one
 const newFronts=(ds,t,gap=.07)=>ds.forEach((q,i)=>q.g.from(t+i*gap,{s:.86,a:0},.3,'back'));

 // ---------- teeth that stand on the cabinet ----------
 const FILL='M-46 -276 C-32 -276 -18 -290 6 -296 C26 -296 40 -290 50 -279 C48 -246 44 -212 52 -186 C60 -168 82 -164 97 -162 C104 -132 95 -98 91 -72 C86 -50 68 -38 37 -33 C14 -39 -14 -39 -37 -33 C-64 -38 -84 -50 -89 -74 C-97 -100 -103 -130 -96 -164 C-80 -166 -60 -168 -52 -186 C-42 -212 -44 -246 -46 -276Z';
 const restore=t=>{t.add(S.paper(FILL,{color:'#dfe9f6',to:'#b9cbe4',lift:2,thick:0,rim:-1}));return t};
 const TB=844; // where things stand on the cabinet top
 const molar=(x,o={})=>{const s=o.s??.315,t=K.tooth(S,{x,y:(o.y??TB)-326,s,pulp:'orange'});t.py=326;t.px=0;restore(t);if(o.sore){t.hot=[-105,117].map((X,i)=>{const h=S.group({x:X,y:318});h.add(S.glow({x:0,y:0,r:150,color:'#ff3a34',blend:'source-over'}));t.add(h);t.kids.splice(0,0,t.kids.pop());return h})}return t.sway({rot:1.1,period:4.4,phase:o.ph||0})};

 // =====================================================================================================
 // b1  the root-filled molar stands on a spirit level laid across both pills. The opioid side is higher;
 //     ibuprofen rises until the bubble is dead centre
 // =====================================================================================================
 const w2=(X1-X0-12)/2,x2=[X0+w2/2,X1-w2/2],PT=890; // PT = the height both pill tops reach in the trial beat
 const LOW=72,PB=806,RT=178,RC=102; // b1: cabinet sits lower, pills are bigger. PB = pill tops, in cabinet coordinates
 C.set(-1,{y:LOW});
 const far=wall(-1,undefined,792).to(B.b2.t0-.1,{a:.42,y:804},.6,'sine').to(B.b6.t0-.1,{a:0},.4,'sine').to(at('b7','in')+.1,{a:.42},.6,'sine').to(B.b8.t0-.05,{a:0},.35,'sine').to(B.b9.t0+.15,{a:1,y:812},.6,'sine');
 const L2=layout(),a1=drawer(L2,{x:x2[0],w:w2,knob:0,seed:1,D:208}),b1=drawer(L2,{x:x2[1],w:w2,knob:0,seed:2,D:208});
 a1.open(-1,.7,.01,'lin',0).open(-.2,1,.9,'soft',.6);b1.open(-1,.8,.01,'lin',0).open(-.34,1,.9,'soft',0);
 const p1=tabletSheet(RT,{y:PB-FY+RT}),o1=capsuleSheet(RC*2,430,{y:PB-FY+215,sp:-.1});a1.in.add(p1);b1.in.add(o1);
 // the level: pivots on the round top of the capsule, so it always touches both pills
 const beam=S.group({x:540,y:PB+LOW-23,px:x2[1]-540,py:23+RC});
 put(beam,G.rrect(-404,-23,808,46,10),{color:'#f3f0e6',to:'#cdd5e2',lift:22,thick:7,rough:.4,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-404,-23,58,46);c.fillRect(346,-23,58,46);c.fillStyle='rgba(20,33,63,.16)';c.fillRect(-346,10,692,4)}});
 put(beam,G.rrect(-92,-18,184,36,18),{color:'#d3ea8a',to:'#a9cf56',lift:0,thick:0,rim:-1.4,rough:.3,paint:c=>{c.fillStyle='rgba(20,33,63,.8)';c.fillRect(-29,-20,4,40);c.fillRect(25,-20,4,40)}});
 const bub=put(beam,G.ellipse(0,0,21,11),{color:'#fbffef',lift:2,thick:0,rough:.2}),m0=molar(0,{s:.3,y:-20});beam.add(m0);
 const tiltFor=d=>{const R=RT-RC,q=x2[1]-x2[0];return(Math.asin(R/Math.hypot(q,R+d))-Math.atan2(R+d,q))*180/Math.PI},yT=PB-FY+RT;
 const raise=(t,d,dur,e)=>{p1.to(t,{y:yT+d},dur,e);beam.to(t,{rot:tiltFor(d)},dur,e)};
 const tI1=at('b1','ibuprofen')-.1,tM1=at('b1','match')-.1,tOp=at('b1','opioid')-.1,tRC=at('b1','root')-.06,t2=B.b2.t0-.05;
 p1.set(-1,{y:yT+150});beam.set(-1,{rot:tiltFor(150)});bub.set(-1,{x:60});m0.set(-1,{rot:-7,x:-26});
 raise(-.3,112,.75,'spring');bub.to(-.2,{x:52},.8,'spring');m0.to(-.2,{rot:5},.7,'spring');
 raise(tI1,84,.4,'back');m0.to(tI1,{rot:9},.3,'out').to(tI1+.3,{rot:3},.35,'sine');
 raise(tM1,0,.85,'spring');bub.to(tM1+.06,{x:0},1.25,'spring');m0.to(tM1,{rot:-9},.2,'out').to(tM1+.2,{rot:0},.75,'spring').to(tM1,{x:0},.5,'soft');
 S.sfx(tI1,'slide',.6);S.sfx(tM1,'whoosh',.5);S.sfx(tM1+.3,'tap',.8);
 const pa=a1.plate(tI1+.06,'ibuprofen',48).hold(),pb=b1.plate(tOp,'opioid',48).hold();S.sfx(tOp,'pop',.6);
 o1.to(tOp,{rot:4},.12,'out').to(tOp+.12,{rot:0},.5,'spring');
 hop(m0,tRC,50);beam.to(tRC+.32,{y:'+=5'},.08,'out').to(tRC+.4,{y:'-=5'},.3,'spring');bub.to(tRC+.32,{x:9},.1,'out').to(tRC+.42,{x:0},.8,'spring');
 S.cam.to(-.2,{s:1.035,y:-4},B.b1.t1,'sine').to(t2,{s:1,y:0},.5,'io');
 // the tooth hops off, the level flies away
 const tS=t2-.03,m1=molar(540,{s:.3,y:PB+LOW-43}).show(tS);m0.t1=tS;
 m1.to(tS,{x:236,s:.315},.5,'io').to(tS,{y:TB-326-78},.24,'out').to(tS+.24,{y:TB-326},.4,'bounce');S.sfx(tS+.38,'tap',.5);
 beam.exit(tS+.02,{y:'-=300',x:'+=560',rot:24,a:0},.42);

 // =====================================================================================================
 // b2  one hundred drawers, fifteen hold an opioid
 // =====================================================================================================
 C.to(t2+.05,{y:0},.5,'io');
 for(const[q,p]of[[a1,p1],[b1,o1]]){p.to(t2,{y:'+=290'},.28,'in');p.t1=t2+.28;q.open(t2+.04,0,.32,'in',.5)}
 for(const p of[pa,pb])p.exit(t2+.2,{s:.6,a:0},.2);
 const miniP=G.svg(D.mini)[0],miniTooth=(c,x,y,k)=>{const go=()=>{c.beginPath();miniP.forEach(([a,b],i)=>i?c.lineTo(x+a*k,y+b*k):c.moveTo(x+a*k,y+b*k));c.closePath()};c.save();c.shadowColor='rgba(3,8,26,.55)';c.shadowBlur=3;c.shadowOffsetY=1.5;go();c.fillStyle='#f6eedd';c.fill();c.restore();c.lineCap='round';c.strokeStyle='#e8863a';c.lineWidth=k*11;for(const d of[-1,1]){c.beginPath();c.moveTo(x+d*13*k,y-20*k);c.quadraticCurveTo(x+d*27*k,y+10*k,x+d*20*k,y+42*k);c.stroke()}};
 const cw=(X1-X0)/10,ch=FH/10,L100=layout(),lit=[3,8,14,21,27,35,40,46,52,59,63,68,77,81,84];
 const tG=t2+.4,mini=S.paper(G.rrect(-cw/2+3,-ch/2+2.5,cw-6,ch-5,5),{color:C1.front,to:C1.front2,lift:5,thick:3,rough:.3,px:0,py:0,paint:c=>{c.strokeStyle='rgba(6,14,42,.30)';c.lineWidth=2;c.strokeRect(-cw/2+7,-ch/2+6.5,cw-14,ch-13);miniTooth(c,0,1.5,.225)}});S.nodes.pop();
 const slab100=put(L100,G.rrect(X0-4,FY-4,X1-X0+8,FH+8,8),{color:C1.body2,lift:0,thick:0,rim:0,shadow:0});slab100.from(tG+.55,{a:0},.25,'lin');
 const cell=(i,n,w,h)=>[X0+(i%n+.5)*w,FY+(Math.floor(i/n)+.5)*h];
 const order=[...Array(100).keys()].filter(i=>!lit.includes(i)).concat(lit),tHit=at('b2','15%')-.08,tWave=at('b2','opioid')-.06;
 order.forEach(i=>{const[x,y]=cell(i,10,cw,ch),k=lit.indexOf(i),o={x,y,px:0,py:0};
  const dly=tG+(Math.abs(i%10-4.5)+Math.abs(Math.floor(i/10)-4.5))*.055;
  if(k>=0){const r=put(L100,G.rect(-cw/2+4,-ch/2+3,cw-8,ch-6),{...o,color:C1.dark,lift:0,thick:0,rim:-1,shadow:0});r.show(tHit)}
  const f=like(mini,S.paper(G.rect(-1,-1,2,2),{...o,lift:5}));L100.add(f);f.from(dly,{s:.2,a:0},.3,'back');if(k<0)f.to(tHit+.1,{shade:.4},.45,'sine');
  if(k>=0){const u=tHit+k*.035;f.to(u,{y:y+21,s:1.06,lift:12},.3,'back');const p=capsuleSheet(35,78,{x,y:y-5,rot:90,lift:14});L100.add(p);p.from(u+.05,{s:.1,rot:20},.42,'back');p.to(tWave+(i%10)*.035,{y:'-=20',s:1.25},.16,'out').to(tWave+.16+(i%10)*.035,{y:y-5,s:1},.36,'bounce')}});
 S.sfx(tG,'snip',.6);S.sfx(tHit,'pop',.8);S.sfx(tHit+.25,'pop',.5);S.sfx(tWave,'tap',.4);
 S.cam.to(tHit+.25,{s:1.045,y:-6},B.b2.t1-tHit-.3,'sine').to(B.b3.t0-.1,{s:1,y:0},.5,'io');
 hop(m1,at('b2','root')-.05,40);
 const bigNum=(v,sub,t,t1,o={})=>{const n=S.counter({x:o.x??560,y:744,size:o.size||196,suffix:o.suffix??'%',color:'yellow',lift:14,thick:4});n.set(-1,{v:0}).to(t,{v},.7,'out');n.from(t,{s:.5,a:0},.45,'back');const l=S.text(sub,{x:o.lx??752,y:748,size:42,weight:600,color:'enamel',align:'left',lh:1.14,lift:5,thick:0});l.from(o.tl??t+.3,{x:'+=40',a:0},.4,'soft');for(const q of[n,l])q.exit(t1,{a:0,y:'-=60'},.25);return[n,l]};
 bigNum(15,'prescribed\nan opioid',tHit,B.b3.t0-.05,{tl:at('b2','prescribed')-.08});

 // =====================================================================================================
 // b3  back to two: the wisdom tooth trial
 // =====================================================================================================
 const t3=B.b3.t0-.02,L2b=layout(),a3=drawer(L2b,{x:x2[0],w:w2,label:2,knob:20,seed:3}),b3=drawer(L2b,{x:x2[1],w:w2,label:2,knob:20,seed:4});
 newFronts([a3,b3],t3+.05,.1);L100.hide(t3+.55);L2.hide(tG+.9);S.sfx(t3+.05,'thud',.5);S.sfx(t3+.15,'thud',.5);
 m1.exit(t3,{x:'-=420',rot:-50},.4);
 // eight patients line up on the cabinet, then chance sends half to each drawer
 {const u=at('b3','randomized')+.02,cl=at('b3','over')-.02,gp=clamp((cl-u-.62)/7,.03,.12),to=[0,1,1,0,1,0,0,1],n=[0,0],sl=[-126,-42,42,126];
  const tw=at('b3','wisdom')-.12,ta=at('b3','acetaminophen')-.16;
  [a3,b3].forEach((q,i)=>q.open(u-.1+i*.05,.66,.4,'soft',i?0:.5));
  to.forEach((d,i)=>{const q=[a3,b3][d],k=n[d]++,x=X0+(i+.5)*(X1-X0)/8-x2[d],y=TB-72-FY,p=S.paper(D.person,{x,y,s:.54,px:0,py:0,color:['#f1f5fc','#d3e0f3','#e4ecf7','#c3d4ee'][(i*3)%4],to:['#bccbe1','#95add2','#a9bbd8','#84a0cc'][(i*3)%4],lift:9,thick:9});q.in.add(p);
   const w=u+.04+[0,3,5,1,2,6,4,7][i]*gp,Y=FY-FY+92+(k%2)*10;p.from(t3+.1+i*.03,{y:'-=200',a:0},.36,'bounce');p.to(w,{x:lerp(x,sl[k],.88),y:y-64,rot:d?9:-9},.2,'out').to(w+.2,{x:sl[k],y:Y,rot:0},.42,'bounce').sway({rot:1.6,period:2.6+i*.13,phase:i*.21});
   for(const[h,v]of[[cl+.12+k*.05+d*.1,16],[tw+.28+k*.03,20]])if(h>w+.64&&h<ta-.3)p.to(h,{y:Y-v},.13,'out').to(h+.13,{y:Y},.28,'bounce');
   p.to(ta+k*.02,{y:Y+230},.26,'in');p.t1=ta+.3});
  S.sfx(t3+.3,'tap',.5);S.sfx(u,'whoosh',.5);S.sfx(u+.4,'thud',.4)}
 // impacted wisdom tooth in a block of jaw, vital pulp, no root filling
 const wis=S.group({x:290,y:TB+4});{
  const r=rng(6),dots=[...Array(46)].map(()=>[r()*400-200,-6-r()*118,3+r()*5]);
  put(wis,'M-206 0 L-204 -104 C-170 -122 -140 -112 -104 -110 C-60 -110 -30 -118 10 -128 C70 -142 140 -140 204 -132 L206 0Z',{color:'bone',to:mix('bone','marrow',.45),lift:12,thick:5,paint:c=>{for(const[x,y,q]of dots){c.fillStyle='rgba(164,118,64,.7)';c.beginPath();c.ellipse(x,y,q,q*.75,1,0,7);c.fill()}}});
  put(wis,'M-208 -92 C-206 -128 -190 -142 -170 -132 C-150 -116 -50 -116 -30 -134 C0 -172 60 -176 120 -170 C160 -168 200 -166 208 -160 L208 -124 C150 -132 70 -134 12 -120 C-30 -108 -60 -98 -104 -98 C-150 -98 -180 -100 -208 -92Z',{color:'gum',to:mix('gum','pulp',.3),lift:7,thick:3});
  const two=K.tooth(S,{x:-104,y:-94,s:.27,pulp:'pulp'}),W3='M-122 -62 C-150 -108 -190 -150 -188 -214 C-186 -262 -166 -300 -128 -306 C-98 -310 -78 -288 -54 -270 C-34 -290 -14 -300 12 -300 C40 -298 54 -280 74 -264 C94 -286 116 -298 142 -292 C178 -284 192 -246 188 -206 C182 -150 148 -108 124 -62 C134 0 128 70 100 130 C76 182 60 226 66 262 C60 286 36 280 22 262 C6 240 -4 206 -14 180 C-20 214 -34 250 -56 262 C-76 270 -84 250 -82 226 C-94 170 -128 90 -134 20 C-134 -10 -128 -40 -122 -62Z';
  const three=S.group({x:92,y:-92,s:.27,rot:-58});three.add(S.paper(G.offset(G.svg(W3),16),{color:'pdl',lift:0,thick:0,shadow:0,rim:0}),S.paper(W3,{color:'enamel',to:mix('enamel','dentin',.35),lift:14,thick:7,paint:c=>{c.fillStyle=mix('dentin','marrow',.35);c.beginPath();c.moveTo(-260,-40);c.quadraticCurveTo(0,-100,260,-40);c.lineTo(260,420);c.lineTo(-260,420);c.fill()}}),
   S.paper('M-110 -58 C-130 -104 -152 -140 -150 -186 C-146 -236 -108 -244 -52 -212 C-10 -238 30 -238 74 -206 C120 -238 152 -216 150 -174 C142 -134 126 -100 110 -58 C118 6 110 70 86 122 C64 170 48 210 44 244 C24 232 6 196 -8 150 C-22 190 -40 226 -62 240 C-70 190 -112 90 -118 20 C-118 -10 -114 -36 -110 -58Z',{color:'dentin',lift:0,thick:0,rim:-1}),
   S.paper('M-78 -70 C-90 -110 -92 -140 -86 -160 C-60 -126 50 -126 82 -160 C92 -130 84 -96 78 -66 C84 -10 66 60 46 116 C36 150 34 180 34 206 C20 176 4 140 -6 96 C-14 150 -34 184 -50 206 C-52 160 -82 70 -86 6 C-88 -20 -82 -46 -78 -70Z',{color:'pulp',lift:0,thick:0,rim:-1}));
  wis.add(two,three);wis.three=three;}
 const tW=at('b3','wisdom')-.12;wis.from(tW,{y:'-=300',rot:-8},.6,'bounce');S.sfx(tW+.25,'thud',.7);wis.three.to(at('b3','tooth')+.05,{rot:-70},.2,'out').to(at('b3','tooth')+.25,{rot:-58},.5,'spring');
 const tN=at('b3','1,800')-.1,n3=S.counter({x:744,y:706,size:150,color:'yellow',lift:14,thick:4});
 n3.bakeV=(f=>v=>{const s=Math.round(v),k=n3._c||(n3._c={});return k[s]||(k[s]=(()=>{const q=S.text(s.toLocaleString('en-US'),{size:150,color:'yellow',lift:14,thick:4});S.nodes.pop();return q.bake()})())})();
 n3.set(-1,{v:1200}).to(tN,{v:1815},.6,'out').from(tN,{s:.5,a:0},.4,'back');S.sfx(tN,'pop',.6);
 const n3l=S.text('wisdom tooth patients',{x:744,y:806,size:40,weight:600,color:'enamel',lift:5,thick:0});n3l.from(tW+.15,{y:'+=26',a:0},.35,'soft');
 // both arms get acetaminophen; then one adds ibuprofen, the other hydrocodone
 const tA=at('b3','acetaminophen')-.12,tI=at('b3','ibuprofen')-.1,tH=at('b3','hydrocodone')-.1;
 const side=[a3,b3].map((q,i)=>{q.open(tA-.08+i*.08,1,.55,'soft',i?0:.6);const cp=capletSheet(112,250,{x:-118,y:PT-FY+158,rot:-7});q.stand(cp,tA+.05+i*.08).sway({rot:1,period:4,phase:i*.3});return cp});
 const pl=[a3,b3].map((q,i)=>{const p=q.plate(tA+.12+i*.08,['acetaminophen',i?'+ hydrocodone':'+ ibuprofen'],38).hold();p.w[1].from(i?tH+.05:tI+.05,{x:'+=30',a:0},.3,'soft');return p});
 const p3=a3.stand(tabletSheet(116,{x:62,y:PT-FY+116}),tI).sway({rot:1.4,period:3.8}),o3=b3.stand(capsuleSheet(144,300,{x:66,y:PT-FY+150,sp:-.09}),tH).sway({rot:1.1,period:4.2,phase:.3});S.sfx(tI,'pop',.6);S.sfx(tH,'pop',.6);
 // spirit level again, for the trial
 const spirit=(t,off)=>{const g=S.group({x:540,y:PT-25,z:2});put(g,G.rrect(-330,-25,660,50,10),{color:'#f3f0e6',to:'#cfd6e2',lift:20,thick:6,rough:.4,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-330,-25,46,50);c.fillRect(284,-25,46,50);c.fillStyle='rgba(20,33,63,.16)';c.fillRect(-284,12,568,4)}});
  put(g,G.rrect(-78,-19,156,38,19),{color:'#d3ea8a',to:'#a9cf56',lift:0,thick:0,rim:-1.4,rough:.3,paint:c=>{c.fillStyle='rgba(20,33,63,.8)';c.fillRect(-27,-20,4,40);c.fillRect(23,-20,4,40)}});
  const b=put(g,G.ellipse(0,0,19,11),{color:'#fbffef',lift:2,thick:0,rough:.2});b.from(t+.1,{x:'+=50'},1.3,'spring').sway({x:2.4,period:2.7});
  g.from(t,{y:'-=330',rot:-9},.62,'bounce');S.sfx(t+.26,'tap',.8);if(off!==undefined)g.exit(off,{y:'-=420',rot:14,a:0},.34);return g};
 // the opioid tries to get ahead, and cannot
 const tNo=at('b3','opioid')-.05,tBe=at('b3','better')-.05;
 o3.to(tNo,{y:'-=62'},.3,'out');shake(o3,tNo+.32,'x',7,Math.max(3,Math.min(9,Math.floor((tBe-tNo-.4)/.055))));o3.to(tBe,{y:PT-FY+150},.3,'bounce');
 const lv3=spirit(tBe-.08,B.b4.t0-.05);

 // =====================================================================================================
 // b4, b5  one wide drawer, two thin reviews
 // =====================================================================================================
 const t4=B.b4.t0-.02;
 for(const[q,ps]of[[a3,[p3,side[0]]],[b3,[o3,side[1]]]]){ps.forEach(p=>{p.to(t4,{y:'+=250'},.26,'in');p.t1=t4+.26});q.open(t4+.03,0,.3,'in',.4)}
 wis.exit(t4,{x:'-=460',rot:-30},.38);for(const q of[n3,n3l])q.exit(t4,{a:0,y:'-=60'},.25);
 const L1=layout(),w1=drawer(L1,{x:540,w:X1-X0,D:286,knob:0,seed:5,grow:.115});for(const X of[-210,210]){const k=S.group({x:X,y:-118});w1.front.add(k);put(k,G.rrect(-62,-15,124,30,15),{color:'#f7cd5c',to:'#c98f28',lift:9,thick:5})}
 w1.g.from(t4+.32,{sx:.5,a:0},.34,'soft');L2b.hide(t4+.75);S.sfx(t4+.34,'thud',.6);
 const m4=molar(540);m4.from(at('b4','root')-.1+.12,{y:'-=280'},.55,'bounce');S.sfx(at('b4','root')+.3,'tap',.5);
 const tTh=at('b4','thinner')-.12,tTwo=at('b4','two')-.1,tIb=at('b4','ibuprofen')-.08,tPl=at('b4','placebo')-.08,tOps=at('b5','opioids')-.08,tSp=at('b5','split')-.06,tNoB=at('b5','clear')-.08,tTr=at('b5','tramadol')-.08,tHe=at('b5','helped')-.06;
 const tEv=at('b4','evidence')-.05;w1.open(tEv,.3,.5,'soft',.5).open(tTh,1,.75,'soft',.7);S.cam.to(tEv,{s:1.03,y:6},1.2,'sine');
 // review cards. local origin: middle of the bottom edge. The dashed line is the placebo level
 const CW=430,CH=566,LN=-198,UP=-342,cols=[-141,0,141];
 const tFv=at('b4','favor')-.1,tSm=at('b4','small')-.05;
 const slip=S.paper(G.rect(-35,-45,70,90),{color:'#ffffff',to:'#dfe6f2',lift:9,thick:3,rough:.5,px:0,py:0,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-26,-35,34,9);c.fillStyle='rgba(42,84,160,.32)';for(let q=0;q<5;q++)c.fillRect(-26,-17+q*11,[52,48,52,40,30][q],5)}});S.nodes.pop();
 const cards=[['2020','11 trials'],['2026','5 trials']].map(([yr,n],i)=>{const g=S.group({x:i?222:-222,y:226});w1.in.add(g);
  put(g,G.rrect(-CW/2,-CH,CW,CH,16),{color:'#fbf5e6',to:'#eadfc4',lift:20,thick:5,rough:.6,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-CW/2-4,-CH-4,CW+8,122);c.fillStyle=PAL.enamel;c.textBaseline='alphabetic';c.font=font(76,700);c.textAlign='left';c.fillText(yr,-CW/2+30,-CH+88);
  }});
  const zn=put(g,G.rect(-CW/2+3,-CH+118,CW-6,LN+CH-116),{color:'#dbe9c8',to:'#cfe3bd',lift:0,thick:0,rim:0,shadow:0,rough:.3,dir:'up',paint:c=>{c.strokeStyle='#4f648c';c.lineWidth=9;c.setLineDash([16,12]);c.beginPath();c.moveTo(-CW/2+16,LN);c.lineTo(CW/2-16,LN);c.stroke();c.setLineDash([])}});zn.from(tFv+i*.1,{wipe:0},.5,'out');
  const ax=S.group({x:-CW/2+30,y:-420});g.add(ax);put(ax,'M0 14 L0 -2 L-12 -2 L6 -22 L24 -2 L12 -2 L12 14Z',{color:'#3d8f4d',lift:0,thick:0,shadow:0,rim:0,rough:.2});word(ax,'less pain',{x:36,y:-3,size:34,align:'left',weight:700,color:'#2f7a40'});ax.from(tFv+.25+i*.1,{y:'+=26',a:0},.35,'soft');
  const bd=S.group({x:CW/2-24-(measure(n,38,700)+30)/2,y:-CH+59,rot:i?3:-3}),bwd=measure(n,38,700)+30;g.add(bd);put(bd,G.rrect(-bwd/2,-30,bwd,60,12),{color:'gold',to:'#dda32f',lift:7,thick:3,rough:.4});word(bd,n,{size:38,y:1});bd.from(tSm+i*.12,{s:.2,a:0},.4,'back');
  const N=[11,5][i],rows=[[4,4,3],[3,2]][i],mt=at('b4','meta-analyses')-.02;let k=0;rows.forEach((m,r)=>{for(let j=0;j<m;j++,k++){const sx=(j-(m-1)/2)*92,sy=-246+(r-(rows.length-1)/2)*112+(i?0:0),rr=((k*37)%9-4)*.9,tN0=tSm+.04+i*.08+k*.032,tG0=Math.max(tFv-.22+k*.012,tN0+.36);
   const sl=like(slip,S.paper(G.rect(-1,-1,2,2),{x:sx,y:sy,rot:rr,px:0,py:0,lift:9}));g.add(sl);sl.from(tN0,{y:'-=46',s:.3,rot:rr+24,a:0},.36,'back').to(mt+k*.02,{y:'-=9'},.14,'out').to(mt+k*.02+.14,{y:sy},.26,'bounce');sl.to(tG0,{x:bd.o.x,y:bd.o.y,s:.12,rot:rr+40},.34,'in');sl.t1=tG0+.33}});
  bd.to(tFv+.1,{s:1.2},.14,'out').to(tFv+.24,{s:1},.35,'spring');g.kids.push(g.kids.splice(g.kids.indexOf(bd),1)[0]);
  // lying flat, then up
  const f=put(w1.in,i?[[[22,120],[298,120],[334,204],[24,204]]]:[[[-298,120],[-22,120],[-24,204],[-334,204]]],{color:'#fbf5e6',to:'#e6dabb',lift:4,thick:3,rough:.5,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-400,116,800,20);c.fillStyle='rgba(42,84,160,.22)';for(let k=0;k<3;k++)c.fillRect(i?46+k:-316+k*4,150+k*16,i?250+k*8:250+k*4,6)}});f.show(tEv);f.t1=tTwo+i*.13+.05;w1.in.kids.splice(0,0,w1.in.kids.pop());
  g.set(-1,{sy:.12,y:206,s:.8}).to(tTwo+i*.13,{sy:1,y:330,s:1},.7,'spring');g.t0=tTwo+i*.13;S.sfx(tTwo+i*.13,'flip',.6);return g});
 m4.exit(tTwo-.12,{y:'-=60',s:.02},.3);
 const chev=X=>[-258,-228].map(Y=>[[X-27,Y+12],[X,Y-12],[X+27,Y+12],[X+27,Y+26],[X,Y+2],[X-27,Y+26]]);
 const lab=(g,t,i,s,o={})=>{const n=word(g,s,{x:cols[i],y:-101,size:36,color:'#1c2f5c',weight:700,...o});n.from(t,{y:'+=22',a:0},.3,'soft');return n};
 cards.forEach((g,i)=>{const u=i*.1;
  const riser=put(g,chev(cols[1]),{color:'#58b365',to:'#3d9650',lift:2,thick:0,rim:0,rough:.3,dir:'up'});riser.from(tIb+u,{wipe:0},.4,'out');
  const t=tabletSheet(60,{x:cols[1],y:UP});g.add(t);t.from(tIb+u,{y:LN,s:.4},.55,'back').sway({rot:2,period:3.6,phase:i*.4});lab(g,tIb+u+.05,1,'NSAIDs');
  const d=put(g,G.ellipse(0,0,46),{x:cols[0],y:LN,px:0,py:0,color:'#ffffff',to:'#d9dde6',lift:9,thick:5,rough:.5,paint:c=>{c.strokeStyle='rgba(90,104,136,.35)';c.lineWidth=4;c.beginPath();c.arc(0,0,37,0,7);c.stroke()}});d.from(tPl+u,{y:'-=260',a:0},.5,'bounce');lab(g,tPl+u+.05,0,'placebo')});
 S.sfx(tIb,'pop',.6);S.sfx(tPl+.2,'tap',.6);
 // b5: the same capsule on both cards. One falls back to the placebo line, one stays up
 const caps=cards.map((g,i)=>{const ris=i?put(g,chev(cols[2]),{color:'#58b365',to:'#3d9650',lift:2,thick:0,rim:0,rough:.3,dir:'up'}):null;const c=capsuleSheet(58,120,{x:cols[2],y:(LN+UP)/2-14});g.add(c);c.from(tOps+i*.1,{y:'-=200',s:.4,a:0},.5,'back');const l=lab(g,tOps+i*.1+.05,2,'opioids');if(i){l.t1=tTr;lab(g,tTr,2,'tramadol',{size:35});ris.from(tHe,{wipe:0},.4,'out')}return c});
 S.sfx(tOps,'pop',.6);
 cards[0].to(tSp,{rot:-3.4,x:'-=6'},.6,'spring');cards[1].to(tSp,{rot:3.4,x:'+=6'},.6,'spring');S.sfx(tSp,'whoosh',.5);
 shake(caps[0],tNoB-.2,'rot',10,3,.07);caps[0].to(tNoB+.08,{y:LN},.5,'bounce');S.sfx(tNoB+.25,'thud',.6);
 caps[1].to(tTr,{s:1.18},.16,'out').to(tTr+.16,{s:1},.3,'spring');caps[1].to(tHe,{y:UP},.5,'back');S.sfx(tHe,'whoosh',.5);
 S.cam.to(tTwo+.2,{s:1.045,y:-6},1.2,'sine').to(B.b6.t0-.15,{s:1,y:0},.7,'io');

 // =====================================================================================================
 // b6  the guideline covers the extraction and the toothache, not the root canal
 // =====================================================================================================
 const t6=B.b6.t0-.1;
 cards.forEach((g,i)=>g.to(t6+i*.04,{sy:.05,y:'+=30'},.3,'in'));w1.open(t6+.12,0,.3,'in',.5);C.to(t6+.05,{y:900},.6,'in');cards.forEach(g=>{g.t1=t6+.4});
 const JY=1064,JS=.74,J=K.jaw(S,{y:JY,s:JS,pulp:'orange',seed:9}),jt=J.parts.tooth;restore(jt);J.parts.teeth[0].hide(-9);
 // left: fresh extraction socket, open through the gum with a clot
 const GX=-398,sock=[S.paper('M-112 -50 C-70 -34 -34 -30 0 -30 C34 -30 72 -34 112 -52 C124 -20 132 30 138 78 L-138 78 C-134 30 -126 -20 -112 -50Z',{x:GX,px:0,py:0,color:'#4a1a18',to:'pdl',lift:0,thick:0,rim:-1.5,shadow:0}),S.paper('M-106 -14 C-70 0 -46 -16 -8 -12 C34 -18 66 2 106 -16 C120 40 134 130 128 200 C126 240 122 276 114 296 C104 290 98 262 92 226 C80 160 44 58 0 58 C-44 58 -78 160 -90 226 C-96 262 -102 288 -112 296 C-120 276 -126 236 -128 200 C-134 130 -120 40 -106 -14Z',{x:GX,px:0,py:0,color:'#b3303a',to:'#6d1a22',lift:0,thick:0,rim:-1.2,shadow:0,rough:2.6})];J.add(...sock);
 // right: deep caries into an inflamed pulp
 const rt=J.parts.teeth[2];rt.add(S.paper(D.lowerMolarPulp,{color:'red',to:'#b8262f',lift:0,thick:0,rim:-1}),S.paper('M-186 -236 C-176 -262 -150 -300 -112 -304 C-84 -300 -62 -280 -50 -266 C-56 -232 -62 -200 -58 -168 C-60 -140 -74 -128 -92 -142 C-116 -160 -150 -196 -186 -236Z',{color:'#3a2015',to:'#6b3f22',lift:0,thick:0,rim:-1.5,rough:4}));
 J.from(t6+.2,{y:'+=820'},.85,'soft');S.sfx(t6+.35,'whoosh',.6);
 // the sheet: three panels of one guideline
 const tGl=at('b6','2024')+.1,tNn=at('b6','nonopioids')-.08,tFi=at('b6','first')-.08,tDo=at('b6',"doesn't")-.06,tCo=at('b6','cover')-.06,tRo=at('b6','root')-.08;
 const PY0=566,PY1=812,lines=(c,x,w)=>{c.fillStyle='rgba(42,84,160,.20)'};
 const panel=(x0,x1)=>{const g=S.group({x:(x0+x1)/2,y:0,py:PY0});put(g,G.rect((x0-x1)/2,PY0,x1-x0,PY1-PY0),{color:'#fbf5e6',to:'#e9dcbd',lift:22,thick:5,rough:.7,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-900,PY1-13,1800,14);c.strokeStyle='rgba(60,80,130,.55)';c.lineWidth=4;c.setLineDash([13,10]);for(const X of[(x0-x1)/2+3,(x1-x0)/2-3]){c.beginPath();c.moveTo(X,PY0);c.lineTo(X,PY1);c.stroke()}}});return g};
 const PLN=[panel(-60,392),panel(392,688),panel(688,1140)];
 PLN.forEach((g,i)=>g.from(tGl+i*.07,{y:'-=270'},.6,'soft').sway({rot:.25,period:4.6,phase:i*.12}));S.sfx(tGl,'slide',.6);
 // what the guideline is about, printed in the middle until that part comes away
 {const m=PLN[1];const a=word(m,'2024',{y:668,size:70,color:'#1c2f5c'}),b=word(m,'guideline',{y:736,size:42,weight:600,color:'#2a54a0'})}
 [[214,PLN[0],166,'extraction'],[866,PLN[2],914,'toothache']].forEach(([X,g,cx,name],i)=>{const o=X-cx,u=i*.1;
  const l=word(g,name,{x:o,y:770,size:42,weight:700,color:'#1c2f5c'});l.from(tGl+.45+u,{a:0,y:'+=20'},.3,'soft');
  const a=tabletSheet(46,{x:o-112,y:686,lift:9}),b=capletSheet(48,100,{x:o-24,y:686,lift:9}),z=capsuleSheet(34,76,{x:o+126,y:690,lift:4});g.add(a,b,z);
  a.from(tNn+u,{s:0,rot:-90},.45,'back');b.from(tNn+.14+u,{s:0,rot:-90},.45,'back');
  const ar=put(g,G.svg('M-10 -22 L4 -22 L20 0 L4 22 L-10 22 L6 0Z'),{x:o+54,y:688,px:0,py:0,color:'#8a97b4',lift:0,thick:0,shadow:0});ar.from(tFi+u,{x:'-=20',a:0},.25,'soft');z.from(tFi+.08+u,{x:'-=40',a:0},.35,'soft')});
 S.sfx(tNn,'pop',.6);S.sfx(tNn+.14,'pop',.4);
 [[-398,30,250],[398,-60,270]].forEach(([X,Y,r],i)=>{const h=S.glow({x:X,y:Y,r,color:'#ff3b34',a:0,blend:'screen'});J.add(h);let u=t6+.75+i*.12;for(;u<tNn+i*.1-.1;u+=.62)h.to(u,{a:.85},.2,'out').to(u+.2,{a:.38},.4,'sine');h.to(Math.max(u-.02,tNn+i*.1+.1),{a:0},.7,'sine')});
 // the middle comes away, right above the root-filled molar
 shake(PLN[1],tDo,'rot',2.4,4,.06);S.sfx(tCo-.05,'tear',.8);
 PLN[1].to(tCo,{rot:-13,y:'+=30'},.22,'out').to(tCo+.22,{y:'+=1050',rot:-62,x:'-=120'},.75,'in');PLN[1].t1=tCo+.98;
 const tNc=tRo-.02,nc=S.tag('not covered',{x:540,y:706,size:40,color:'gold',lift:14});nc.from(tNc,{s:.4,a:0},.4,'back');S.sfx(tNc,'pop',.5);
 // gold outline draws itself round the molar
 const HP=G.svg(D.lowerMolar)[0],HALO=G.offset([HP],19)[0].filter(p=>HP.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>18.2));
 const halo=S.dyn((c,t)=>{const p=E.io(clamp((t-tRo)/.7));if(p<=0)return;const o=HALO,n=Math.max(2,Math.round(o.length*p));c.strokeStyle='#ffd766';c.lineWidth=9;c.lineJoin=c.lineCap='round';c.shadowColor='rgba(255,196,64,.8)';c.shadowBlur=22;c.beginPath();for(let i=0;i<n;i++)i?c.lineTo(...o[i]):c.moveTo(...o[i]);if(p>=1)c.closePath();c.stroke();c.shadowBlur=0});J.add(halo);

 // =====================================================================================================
 // b7  sometimes ibuprofen is not enough: first the mechanism, then 20 of 49
 // =====================================================================================================
 const t7=B.b7.t0-.08,tIbu=at('b7','ibuprofen')-.05,tEn=at('b7','enough')-.1,tIn=at('b7','in')-.12,tOne=at('b7','one')-.1;
 for(const g of[PLN[0],PLN[2]])g.exit(t7-.1,{y:'-=330'},.34);nc.exit(t7-.1,{a:0,y:'-=60'},.22);halo.to(t7,{a:0},.3,'lin');halo.t1=t7+.3;
 const tips=[[-105,334],[117,334]].map(([X,Y],i)=>{const g=S.group({x:X,y:Y,s:.8});g.add(S.paper(G.blob(0,0,74,66,{seed:3+i,amp:.1}),{color:'#8e1f26',to:'#5d1519',lift:2,rim:0,thick:0}),S.paper(G.blob(0,0,56,50,{seed:5+i,amp:.1}),{color:'red',to:'#c22f38',lift:0,rim:0,thick:0,shadow:0}),S.paper(G.blob(0,2,30,27,{seed:7+i,amp:.1}),{color:'#ff9a86',lift:0,rim:0,thick:0,shadow:0}));J.add(g);J.kids.splice(1,0,J.kids.pop());
  g.from(tRo+.1+i*.1,{s:0},.6,'back');for(let u=tRo+.8+i*.1;u<tIbu-.3;u+=.6)g.to(u,{s:.96},.18,'out').to(u+.18,{s:.8},.36,'sine');g.to(tIbu+.3,{s:.45},.5,'io').to(tEn,{s:1.1},.3,'back');return g});
 // everything but the root-filled molar steps back
 const pool=S.dyn(c=>{const g=c.createRadialGradient(6,60,250,6,60,760);g.addColorStop(0,'rgba(9,12,28,0)');g.addColorStop(.35,'rgba(9,12,28,.42)');g.addColorStop(1,'rgba(9,12,28,.78)');c.fillStyle=g;c.fillRect(-1200,-700,2400,1700)},{a:0});J.add(pool);pool.to(t7+.05,{a:1},.7,'sine');
 const pain=S.group({x:6,y:334,s:.5});pain.add(S.paper(G.star(0,0,222,312,17,5),{color:'#a3222b',to:'#6d141b',lift:10,thick:3,rough:1}),S.paper(G.star(0,0,186,264,17,15),{color:'#e8434b',to:'#c22f38',lift:6,thick:2,rough:1}),S.paper(G.star(0,0,150,220,17,2),{color:'#ff9a5e',to:'#f0683f',lift:4,thick:2,rough:1}));
 J.add(pain);J.kids.splice(1,0,J.kids.pop());pain.show(tEn-.04).sway({rot:3,period:1.7});
 pain.set(-1,{s:.45}).to(tEn-.04,{s:1.12},.42,'back');for(let u=tEn+.44;u<tIn;u+=.44)pain.to(u,{s:1.0},.2,'sine').to(u+.2,{s:1.16},.22,'out');
 S.sfx(tEn,'thud',.7);S.sfx(tEn+.05,'tear',.35);
 const fl=S.glow({x:0,y:334,r:380,color:'#ff3b34',a:0,blend:'screen'});J.add(fl);fl.to(tRo+.1,{a:.4},.5,'out').to(tIbu+.3,{a:.05},.5,'io').to(tEn,{a:.8},.3,'out').to(tEn+.5,{a:.5},.24,'sine').to(tEn+.74,{a:.8},.24,'sine');
 S.cam.to(tRo,{s:1.05,y:24},B.b6.t1-tRo,'sine').to(t7,{s:1.2,y:186},1,'io').to(tIn-.05,{s:1,y:0},.6,'io');
 const tb=tabletSheet(168,{x:6,y:326,lift:20});J.add(tb);tb.from(tIbu-.12,{x:'-=820',y:'-=210',rot:-250},.62,'soft');S.sfx(tIbu+.3,'thud',.6);
 tb.to(tIbu+.5,{s:.95},.12,'out').to(tIbu+.62,{s:1},.3,'spring').to(tEn,{y:'-=26',s:1.05},.16,'out');shake(tb,tEn+.05,'rot',7,14,.07);
 J.exit(tIn,{y:'+=860'},.5);
 C.to(tIn+.1,{y:0},.7,'soft');L1.hide(tIn);S.sfx(tIn+.1,'whoosh',.6);
 // 7 x 7: every patient on ibuprofen alone
 const qw=(X1-X0)/7,qh=FH/7,L49=layout();L49.show(tIn);put(L49,G.rrect(X0-4,FY-4,X1-X0+8,FH+8,8),{color:C1.body2,lift:0,thick:0,rim:0,shadow:0});
 const rs=rng(21),pick=[...Array(49).keys()].map(i=>[rs(),i]).sort((a,b)=>a[0]-b[0]).slice(0,20).map(q=>q[1]).sort((a,b)=>(a%7+Math.floor(a/7))-(b%7+Math.floor(b/7)));
 const hole=S.paper(G.rrect(-qw/2+5,-qh/2+3,qw-10,qh-6,6),{color:C1.dark,to:'#16203f',lift:0,thick:0,rim:-1.2,shadow:0,px:0,py:0}),lip=S.paper(G.rrect(-qw/2+4,qh/2-17,qw-8,14,4),{color:C1.lite,to:C1.front,lift:5,thick:2,rough:.3,px:0,py:0}),gt=tabletSheet(25,{lift:7}),bc=capsuleSheet(33,74,{lift:10});for(let i=0;i<4;i++)S.nodes.pop();
 const tTook=at('b7','took')-.1,tFo4=at('b7','four')-.05;
 for(let i=0;i<49;i++){const[x,y]=cell(i,7,qw,qh),o={x,y,px:0,py:0},z=G.rect(-1,-1,2,2);L49.add(like(hole,S.paper(z,{...o,lift:0})));
  const k=pick.indexOf(i),tab=like(gt,S.paper(z,{...o,y:y-3,lift:7}));L49.add(tab);tab.from(tOne+.1+(i%7)*.03+Math.floor(i/7)*.05,{s:0,rot:-90},.36,'back');
  const li=like(lip,S.paper(z,{...o,lift:5}));L49.add(li);
  // the 20 step forward on the number, then turn into capsules on 'took'
  if(k<0)tab.to(tFo4,{shade:.42},.35,'sine').to(tTook+.7,{shade:0},.6,'sine');else tab.to(tFo4+k*.018,{s:1.34,lift:14},.18,'out').to(tFo4+k*.018+.18,{s:1.14},.3,'soft');
  if(k>=0){const u=tTook+k*.05;tab.to(u,{flip:90},.14,'in');tab.t1=u+.14;const c=like(bc,S.paper(z,{...o,y:y-3,rot:90,lift:10}));L49.add(c);c.set(-1,{fold:-90}).to(u+.14,{fold:0},.26,'back');c.t0=u+.14;c.to(u+.14,{s:1.2},.12,'out').to(u+.3,{s:1},.25,'soft')}}
 S.sfx(tOne+.1,'tap',.4);for(let i=0;i<4;i++)S.sfx(tTook+i*.25,'flip',.45);
 const m7=molar(222,{sore:true});m7.from(tIn+.25,{y:'-=300'},.6,'bounce');
 const tFo=at('b7','four')-.1,tEm=at('b7','emergency')-.05;
 m7.hot.forEach((h,i)=>{h.set(-1,{s:.75});for(let k=0;k<5;k++)h.to(tEm+k*.6,{s:1.45},.2,'out').to(tEm+k*.6+.2,{s:.85},.38,'sine')});
 bigNum(41,'20 of 49\non ibuprofen',tFo,B.b8.t0-.05,{lx:768,x:558});S.sfx(tFo,'pop',.7);

 // =====================================================================================================
 // b8  six things to ask about
 // =====================================================================================================
 const t8=B.b8.t0-.05,UPY=-214;m7.exit(t8,{y:'-=160',a:0},.3);C.to(t8+.05,{y:UPY},.65,'io');
 const L6=layout(),bw=(X1-X0)/3,bh=324,bins=[...Array(6)].map((_,i)=>{const g=S.group({x:X0+(i%3+.5)*bw,y:FY+Math.floor(i/3)*bh}),q={g};L6.add(g);const W=bw-12,H=bh-12,OP=196;
  put(g,G.rrect(-W/2,6,W,H,10),{color:C1.dark,to:'#1a2850',lift:0,thick:0,rim:-1.6,shadow:0,paint:c=>{const s=c.createRadialGradient(0,130,10,0,130,190);s.addColorStop(0,'rgba(84,128,206,.55)');s.addColorStop(1,'rgba(84,128,206,0)');c.fillStyle=s;c.fillRect(-W,0,2*W,H)}});
  const f=put(g,G.rrect(-W/2,6,W,H,10),{color:C1.front,to:C1.front2,lift:9,thick:5,rough:.5,dir:'up',seed:60+i,paint:c=>{c.strokeStyle='rgba(6,14,42,.32)';c.lineWidth=5;c.strokeRect(-W/2+18,24,W-36,H-36)}});
  const e=S.group({y:0});g.add(e);put(e,G.rrect(-W/2,4,W,20,7),{color:C1.lite,to:C1.front,lift:7,thick:3,rough:.4});q.tab=put(e,G.svg('M-34 20 L34 20 C34 58 -34 58 -34 20Z'),{color:'#f7cd5c',to:'#c98f28',lift:7,thick:4,rough:.3});
  q.obj=S.group({x:0,y:112});g.add(q.obj);
  q.open=(t,name)=>{f.to(t,{wipe:1-(OP-6)/(H+20)},.42,'soft');e.to(t,{y:OP-8},.42,'soft');q.tab.to(t+.05,{a:0},.2,'lin');q.obj.from(t+.1,{y:'+=70',s:.3,a:0},.55,'back');S.sfx(t,'slide',.4);let z=38;while(measure(name,z,700)>246)z--;const pw=measure(name,z,700)+24,p=S.group({y:268});g.add(p);put(p,G.rrect(-pw/2,-30,pw,60,9),{color:'#fbf4e2',to:'#efe2c2',lift:5,thick:3,rough:.3});word(p,name,{size:z,y:1});p.from(t+.16,{s:.5,a:0},.34,'back');q.lab=p};
  q.shut=t=>{q.obj.exit(t,{y:'+=70',a:0},.2);q.lab.exit(t,{a:0},.12);f.to(t+.06,{wipe:1},.24,'out');e.to(t+.06,{y:0},.24,'out')};
  g.from(t8+.2+(i%3)*.06+Math.floor(i/3)*.08,{s:.8,a:0},.32,'back');return q});
 L49.hide(t8+.8);S.sfx(t8+.2,'thud',.5);S.sfx(t8+.4,'thud',.4);
 const obj=(i,...n)=>{bins[i].obj.add(...n);return n};
 // 1 aspirin and the reaction to it
 {const a=S.paper(G.star(0,0,74,108,14,6),{color:'red',to:'#b9303a',lift:8,thick:3}),b=S.paper(G.ellipse(0,0,62),{color:'#ffffff',to:'#d8dde8',lift:12,thick:6,rough:.4,paint:c=>{c.strokeStyle='rgba(90,104,136,.55)';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-42,0);c.lineTo(42,0);c.moveTo(0,-42);c.lineTo(0,42);c.stroke();c.strokeStyle='rgba(90,104,136,.3)';c.lineWidth=3;c.beginPath();c.arc(0,0,52,0,7);c.stroke()}});obj(0,a,b);a.sway({rot:7,period:2.6})}
 // 2 stomach with an ulcer that bleeds
 let drip;{const st='M-44 -112 L-14 -112 C-14 -84 -10 -66 8 -58 C40 -84 92 -66 98 -10 C104 60 54 98 -8 98 C-44 98 -62 84 -84 88 C-96 92 -98 108 -98 116 L-122 112 C-122 74 -106 56 -80 56 C-52 58 -30 52 -22 34 C-14 10 -26 -14 -36 -40 C-44 -64 -44 -90 -44 -112Z',a=S.paper(st,{color:'#ee9a8e',to:'#c65a5a',lift:14,thick:6,rough:.8,paint:c=>{c.strokeStyle='rgba(150,44,52,.42)';c.lineWidth=7;c.lineCap='round';for(const[p,q,r,s,u,v]of[[20,-34,64,-30,70,20],[4,-6,44,4,46,48],[-6,40,20,58,16,76]]){c.beginPath();c.moveTo(p,q);c.quadraticCurveTo(r,s,u,v);c.stroke()}}}),b=S.paper(G.blob(42,34,30,24,{seed:4}),{color:'#ffd9c8',to:'#f3a898',lift:2,thick:0}),c=S.paper(G.blob(42,34,19,14,{seed:6}),{color:'#8c1420',to:'#5c0c16',lift:0,thick:0,rim:-1.4,shadow:0});drip=S.paper(G.tf(G.svg(D.drop),{s:.17}),{x:44,y:72,px:0,py:0,color:'#e0333c',to:'#a81822',lift:6,thick:2});obj(1,a,b,c,drip)}
 // 3 heart with its great vessels
 {const v2=S.paper('M-60 -112 L-34 -112 L-26 -40 L-56 -32Z',{color:'#5b8ad2',to:'#345ea8',lift:6,thick:3}),v1=S.paper('M-28 -34 C-34 -88 -12 -120 26 -120 C62 -120 82 -98 80 -58 L54 -56 C56 -80 46 -92 27 -92 C8 -92 0 -72 4 -34Z',{color:'#ee6a6c',to:'#c23a44',lift:7,thick:3}),v3=S.paper('M4 -28 C4 -58 18 -72 48 -72 L98 -76 L100 -50 L58 -46 C44 -44 38 -38 38 -24Z',{color:'#6f9be0',to:'#3e6cb8',lift:8,thick:3}),h=S.paper('M-66 -44 C-44 -62 -14 -50 4 -40 C34 -60 80 -46 86 2 C90 52 46 92 24 112 C16 118 6 116 -4 108 C-40 82 -86 46 -90 2 C-92 -18 -82 -34 -66 -44Z',{color:'#d8434b',to:'#9c2530',lift:12,thick:6,paint:c=>{c.lineCap='round';c.strokeStyle='rgba(255,196,130,.75)';c.lineWidth=6;c.beginPath();c.moveTo(6,-34);c.bezierCurveTo(-4,10,14,40,22,84);c.moveTo(8,14);c.quadraticCurveTo(36,24,46,46);c.moveTo(4,0);c.quadraticCurveTo(-24,16,-36,42);c.stroke();c.strokeStyle='rgba(96,10,24,.35)';c.lineWidth=5;c.beginPath();c.moveTo(-70,-20);c.quadraticCurveTo(-30,-8,0,-22);c.stroke()}});obj(2,v2,v1,v3,h);bins[2].beat=bins[2].obj}
 // 4 kidney with artery, vein and ureter
 {const u=S.paper('M22 0 C52 2 58 40 56 118 L38 118 C40 60 38 28 12 20Z',{color:'#f0cf7e',to:'#d3a548',lift:5,thick:3}),ar=S.paper(G.strip([[4,-22],[50,-26],[104,-44]],[18,24]),{color:'#e6565b',to:'#b9303a',lift:6,thick:3}),ve=S.paper(G.strip([[4,4],[56,0],[104,-10]],[18,24]),{color:'#5b8ad2',to:'#345ea8',lift:6,thick:3}),k=S.paper('M-22 -108 C32 -112 58 -72 42 -42 C30 -20 26 -8 34 12 C52 52 24 104 -28 102 C-84 98 -104 44 -102 -4 C-100 -58 -72 -104 -22 -108Z',{color:'#b8524a',to:'#7f2c30',lift:12,thick:6,paint:c=>{c.fillStyle='rgba(255,200,180,.18)';c.beginPath();c.ellipse(-62,-30,14,48,.18,0,7);c.fill();c.strokeStyle='rgba(70,14,20,.4)';c.lineWidth=6;c.beginPath();c.moveTo(36,-36);c.quadraticCurveTo(6,-14,30,14);c.stroke()}});obj(3,u,ve,ar,k)}
 // 5 blood thinners: a drop and a bottle
 {const bt=S.paper(G.rrect(-10,-54,104,154,14),{color:'#f2a045',to:'#cc7320',lift:10,thick:5,paint:c=>{c.fillStyle='#fdf6e6';c.fillRect(-14,-14,112,72);c.fillStyle='rgba(42,84,160,.5)';c.fillRect(6,4,72,9);c.fillRect(6,22,54,9);c.fillRect(6,40,64,9)}}),cp=S.paper(G.rrect(-18,-96,120,46,10),{color:'#ffffff',to:'#ccd5e4',lift:10,thick:5,paint:c=>{c.fillStyle='rgba(60,80,120,.22)';for(let x=-10;x<100;x+=14)c.fillRect(x,-90,5,34)}}),dr=S.paper(G.tf(G.svg(D.drop),{x:-52,y:22,s:.52}),{color:'#e8434b',to:'#a01a26',lift:14,thick:6,paint:c=>{c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.ellipse(-78,36,8,22,.35,0,7);c.fill()}});obj(4,cp,bt,dr)}
 // 6 pregnancy: figure in profile, facing right
 {const hair=S.paper('M-40 -96 C-44 -122 -14 -128 2 -114 C14 -102 8 -86 0 -76 C-8 -66 -20 -58 -30 -62 C-56 -56 -62 -84 -40 -96Z',{color:'#5a3520',to:'#3a2013',lift:9,thick:4}),face=S.paper('M-22 -100 C-6 -112 16 -106 18 -90 C20 -84 26 -78 22 -74 C20 -72 20 -66 16 -62 C10 -56 0 -56 -4 -56 L-4 -36 L-28 -36 L-26 -66 C-34 -76 -32 -92 -22 -100Z',{color:'#e9b48f',to:'#cf9068',lift:6,thick:3}),
   body=S.paper('M-30 -44 C-14 -50 4 -48 12 -38 C20 -26 22 -14 28 -6 C62 2 78 30 66 58 C58 78 38 84 30 88 C30 104 34 116 34 124 L-46 124 C-50 96 -42 78 -44 54 C-48 22 -52 -30 -30 -44Z',{color:'#8f73e0',to:'#5a3fb0',lift:11,thick:5}),arm=S.paper('M-30 -30 C-18 -40 -4 -34 -4 -20 C-6 2 -8 16 2 26 C14 34 34 34 46 34 C58 36 56 52 44 52 C20 54 -8 52 -20 34 C-32 14 -36 -14 -30 -30Z',{color:'#a78cf0',to:'#7659cc',lift:8,thick:4}),hand=S.paper(G.blob(50,43,13,10,{seed:2,amp:.08}),{color:'#e9b48f',to:'#cf9068',lift:4,thick:2});obj(5,hair,face,body,arm,hand)}
 const as=['aspirin','ulcers','heart','kidney','blood','pregnancy'],nm=['aspirin reaction','ulcer, bleeding','heart','kidney','blood thinner','pregnancy'];
 bins.forEach((q,i)=>{q.open(at('b8',as[i])-.14,nm[i]);q.obj.sway({rot:1.3,period:3.4+i*.2,phase:i*.17})});
 {const u=at('b8','bleeding')-.05;drip.from(u,{s:0},.3,'back').to(u+.35,{y:'+=86',a:0},.5,'in').set(u+.95,{y:72,a:1,s:0}).to(u+.95,{s:1},.35,'back').to(u+1.5,{y:'+=86',a:0},.5,'in').set(u+2.1,{y:72,a:1,s:0}).to(u+2.1,{s:1},.35,'back');S.sfx(u,'drop',.6)}
 {const h=bins[2].obj,u=at('b8','heart')+.6;for(let k=0;k<3;k++)h.to(u+k*.75,{s:1.1},.12,'out').to(u+k*.75+.12,{s:1},.3,'sine')}
 // the tablet itself, up front, shaking its head, before the questions
 const t8b=at('b8',"isn't")-.12,tAsk=at('b8','ask')-.1,bt=tabletSheet(176,{x:540,y:1000,lift:30,z:4});bt.from(t8b-.1,{x:'-=760',rot:-300},.75,'soft');S.sfx(t8b,'whoosh',.5);
 {const u=at('b8','safe')-.05;bt.to(u,{rot:-14},.16,'out').to(u+.16,{rot:13},.22,'sine').to(u+.38,{rot:-10},.22,'sine').to(u+.6,{rot:7},.2,'sine').to(u+.8,{rot:0},.2,'sine');S.sfx(u,'tap',.4);const w=at('b8','either')-.05;if(w>u+1.02)bt.to(w,{rot:-9},.14,'out').to(w+.14,{rot:8},.2,'sine').to(w+.34,{rot:0},.2,'sine')}
 // something knocks inside every drawer before the questions start
 bins.forEach((q,i)=>shake(q.g,at('b8','everyone')-.05+[0,4,2,5,1,3][i]*.07,'x',6,5,.05));S.sfx(at('b8','everyone')-.05,'tap',.5);S.sfx(at('b8','everyone')+.2,'tap',.4);
 bt.exit(tAsk-.05,{x:'+=860',rot:'+=330'},.55);

 // =====================================================================================================
 // b9  the order of choice
 // =====================================================================================================
 const t9=B.b9.t0-.06,L3=layout(),W9=[344,280,212],LOW9=34,d9=W9.map((w,i)=>drawer(L3,{x:X0+W9.slice(0,i).reduce((p,c)=>p+c,0)+w/2,w,knob:0,seed:7+i,D:[202,205,205][i]}));
 C.to(t9,{y:LOW9},.6,'io');newFronts(d9,t9+.2,.08);bins.forEach((q,i)=>q.shut(t9-.04+(i%3)*.03));L6.hide(t9+.68);S.sfx(t9+.12,'thud',.5);S.sfx(t9+.3,'thud',.4);
 const m9=molar(606,{s:.4,y:TB+LOW9});m9.from(t9+.4,{y:'-=340'},.6,'bounce');
 const uI=at('b9','ibuprofen')-.12,uS=at('b9','safe')-.1,uA=at('b9','acetaminophen')-.12,uN=at('b9',"isn't")-.1,uO=at('b9','opioid')-.12,uR=at('b9','reserve')-.1;
 const sub9=(p,t)=>p.w[1].from(t,{y:'+=20',a:0},.3,'soft');
 d9[0].open(uI,1);d9[0].stand(tabletSheet(166,{y:-64+166}),uI+.05,320).sway({rot:1.5,period:3.8});sub9(d9[0].plate(uI+.12,['ibuprofen','if safe'],48,42).hold(),uS);S.sfx(uI+.1,'pop',.6);
 d9[1].open(uA,.72);d9[1].stand(capletSheet(140,300,{y:-26+150}),uA+.05,320).sway({rot:1.2,period:4.2,phase:.3});sub9(d9[1].plate(uA+.12,['acetaminophen','if not'],35,40).hold(),uN);S.sfx(uA+.1,'pop',.6);
 d9[2].open(uO,.72);const o9=d9[2].stand(capsuleSheet(118,260,{y:-10+130}),uO+.05).sway({rot:.8,period:4.6,phase:.5});sub9(d9[2].plate(uO+.12,['opioid','backup'],42,38).hold(),uR);S.sfx(uO+.1,'pop',.5);
 d9[2].open(uR,.26,.7,'io',.6);o9.to(uR,{y:'+=26',s:.9},.7,'io');
 hop(m9,uS+.02,34);
 S.cam.to(uO,{s:1.03,y:-4},2.4,'sine');
 S.coverAt=B.b1.t1-.02;S.coverCam={s:1.09,x:13,y:74};
};
