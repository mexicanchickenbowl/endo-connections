// 19 Ice-cold saline. Hero: a molar in a block of ice, with a paper sun that marks time.
// Colour code: blue = cold rinse, gold = room temperature and the sun, red = pain.
module.exports=(S,T)=>{
 const {K,G,D,E,PAL,mix,lerp,clamp,rng,createCanvas,font}=T,B=S.B,at=(b,w,n)=>S.at(b,w,n);
 S.world('house',{gx:860,gy:470});S.dust({color:'pale',n:18});
 S.headline('b1',{sub:'What the pain trials found'});

 // ---------- helpers ----------
 const ICE={hi:'#f2f8ff',pale:'#d5e7f9',mid:'#9cc4ee',deep:'#4c84cc',dark:'#2c5a9f'};
 const COLD=['#8fd0fb','#3a8ee2'],WARM=['#f7cd62','#e0962c'];
 const G2=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
 const chaikin=(p,q,n=3)=>{for(let k=0;k<n;k++){const o=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length];o.push(G2(a,b,q),G2(a,b,1-q))});p=o}return p};
 // detach from the scene list and bake: lets one node swap baked sheets
 const sheet=(shape,o)=>{const n=S.paper(shape,o);S.nodes.pop();return n.bake()};
 // translucent paper: the baked face is multiplied by an alpha map drawn in the same coordinates
 const veil=(sp,map)=>{const c=createCanvas(sp.face.width,sp.face.height),x=c.getContext('2d'),r=sp.face.width/sp.w;x.scale(r,r);x.translate(-sp.x,-sp.y);map(x);const f=sp.face.getContext('2d');f.save();f.setTransform(1,0,0,1,0,0);f.globalCompositeOperation='destination-in';f.drawImage(c,0,0);f.restore();return sp};
 const line=(c,p,close)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));if(close)c.closePath()};
 // node whose sheet depends on m: fn(m) -> {shape,o,map}
 const flex=(fn,o={},step=14)=>{const n=S.group(o);n.kids=null;n.shape=1;const c={};n.bakeAt=m=>{const i=Math.round(m*step);if(!c[i]){const q=fn(i/step);c[i]=sheet(q.shape,q.o);if(q.map)veil(c[i],q.map)}return c[i]};return n};
 const vellum=(shape,o,map)=>{const n=S.paper(shape,{shadow:0,...o}),b=n.bake;n.bake=()=>n.vv||(n.vv=veil(b(),map));return n};
 const flakeShape=(r,w=.075)=>{const h=[[.13,w],[.40,w],[.60,.30],[.70,.21],[.56,w],[.72,w],[.86,.20],[.93,.12],[.84,w],[1,w*.8]],p=[];for(let k=0;k<6;k++){const a=k*Math.PI/3-Math.PI/2,P=(u,v)=>[r*(u*Math.cos(a)-v*Math.sin(a)),r*(u*Math.sin(a)+v*Math.cos(a))];h.forEach(([u,v])=>p.push(P(u,-v)));[...h].reverse().forEach(([u,v])=>p.push(P(u,v)))}return[p]};

 // ---------- molar with an open access cavity ----------
 const OPEN='M-122 -62 C-150 -108 -190 -150 -188 -214 C-186 -262 -166 -300 -128 -306 C-102 -309 -80 -292 -58 -273 L-74 -140 L82 -140 L74 -264 C94 -286 116 -298 142 -292 C178 -284 192 -246 188 -206 C182 -150 148 -108 124 -62 C140 -6 158 64 160 146 C160 220 150 286 132 324 C124 342 108 342 102 324 C92 268 82 196 58 128 C44 88 24 54 0 48 C-24 54 -42 88 -54 128 C-74 196 -78 270 -90 326 C-96 344 -112 344 -120 326 C-142 282 -160 222 -160 146 C-158 64 -140 -6 -122 -62Z';
 const OPEND='M-116 -58 C-134 -100 -156 -134 -154 -180 C-152 -218 -134 -240 -112 -244 C-94 -246 -80 -238 -64 -226 L-76 -138 L84 -138 L78 -211 C94 -224 114 -236 132 -230 C154 -222 158 -196 154 -170 C146 -130 132 -96 118 -58 C133 -4 151 66 153 146 C153 216 143 280 127 316 C121 328 112 328 108 316 C98 262 88 192 64 124 C50 82 28 46 0 41 C-28 46 -48 82 -60 124 C-80 192 -84 264 -96 318 C-100 330 -110 330 -115 318 C-136 276 -153 218 -153 146 C-151 66 -133 -4 -116 -58Z';
 const CAN='C86 -50 94 -26 102 6 C114 58 124 110 125 164 C126 220 122 268 119 308 C115 268 114 220 108 166 C102 112 88 62 72 14 C64 -14 52 -30 36 -36 C14 -42 -14 -42 -36 -36 C-52 -30 -62 -14 -70 14 C-86 62 -98 112 -102 166 C-106 220 -106 268 -106 310 C-112 268 -118 220 -119 164 C-118 110 -110 58 -100 6 C-92 -26 -84 -50 -84 -74';
 const PULPO='M-84 -74 L-77 -146 L85 -146 L86 -72 '+CAN+'Z',WET='M-84 -74 L-62 -244 L75 -240 L86 -72 '+CAN+'Z';
 const TIPS=[[-105,322],[117,322]];
 // parts: halo[2] (inflamed tissue behind the tips), outer, dentin, pulp, wet (rinse), glow[2]
 const molar=({x=0,y=0,s=1,z=0,open=true,pulp='pdl',rinse=COLD,halo=true,haloR=64}={})=>{const g=S.group({x,y,s,z}),p={halo:[],glow:[]};
  if(halo)TIPS.forEach(([X,Y],i)=>{const h=S.paper(G.blob(X,Y+14,haloR,haloR*.95,{seed:3+i,amp:.1}),{color:'red',to:mix('red','pulp',.7),lift:3,thick:2,rim:.6}).sway({rot:4,period:3.4,phase:i*.4});p.halo.push(h);g.add(h)});
  p.outer=S.paper(open?OPEN:D.lowerMolar,{color:'enamel',to:mix('enamel','dentin',.28),lift:16,thick:4,paint:c=>{c.fillStyle=mix('dentin','marrow',.42);c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.lineTo(260,420);c.lineTo(-260,420);c.fill()}});
  p.dentin=S.paper(open?OPEND:D.lowerMolarDentin,{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1});
  p.pulp=S.paper(open?PULPO:D.lowerMolarPulp,{color:pulp,to:mix(pulp,'night',.25),lift:2,thick:0,rim:-1});g.add(p.outer,p.dentin,p.pulp);
  if(open&&rinse){p.wet=S.paper(WET,{color:rinse[0],to:rinse[1],lift:1,thick:0,rim:-1,dir:'down'});p.wet.set(-9,{wipe:0});g.add(p.wet)}
  if(halo)TIPS.forEach(([X,Y],i)=>{const q=S.glow({x:X,y:Y+10,r:150,color:'#ff5a4e',a:.8});p.glow.push(q);g.add(q)});
  g.parts=p;
  g.calm=(t,k,d=.9)=>{p.halo.forEach(h=>h.to(t,{s:lerp(.62,1,k),a:lerp(.55,1,k)},d,'io'));p.glow.forEach(h=>h.to(t,{a:.8*k},d,'io'));return g};
  return g};
 // thin shell of frost that hugs the tooth
 const frost=(seed=5)=>{const r=rng(seed),s=G.svg(D.lowerMolar),o=G.offset(s,1)[0],b=s[0],p=b.map((q,i)=>{const d=20+(i%2?13:0)*r()+7*Math.sin(i*.7);return[q[0]+(o[i][0]-q[0])*d,q[1]+(o[i][1]-q[1])*d]});
  return vellum([p],{color:ICE.hi,to:ICE.mid,thick:1,rough:.8,lift:4},c=>{line(c,p,true);c.fillStyle='rgba(0,0,0,.30)';c.fill();c.strokeStyle='rgba(0,0,0,.75)';c.lineJoin='round';c.lineWidth=20;c.stroke();c.fillStyle='rgba(0,0,0,.5)';[[-150,-230,40,190],[60,-180,26,120],[-120,80,22,130],[100,60,20,120]].forEach(([x,y,w,h])=>{line(c,[[x+w,y],[x+w*1.9,y],[x+w*.9,y+h],[x,y+h]],true);c.fill()})})};

 // ---------- block of ice around a tooth, in tooth coordinates; m = 0 solid .. 3 last sliver ----------
 const KEY=[ // TL TM TR RM BR BM BL LM, then depth
  [[-338,-296],[-70,-316],[232,-292],[272,-40],[252,338],[0,356],[-292,344],[-352,70],[92,-66]],
  [[-290,-222],[-70,-272],[196,-216],[238,0],[240,340],[0,358],[-282,348],[-312,90],[66,-46]],
  [[-226,30],[-40,-30],[166,34],[214,160],[228,342],[0,358],[-262,350],[-258,190],[44,-28]],
  [[-140,262],[-20,238],[108,266],[160,306],[196,348],[0,360],[-214,354],[-190,312],[18,-9]]];
 const key=m=>{const i=Math.min(2,Math.floor(m)),u=clamp(m-i,0,1);return KEY[i].map((p,j)=>G2(p,KEY[i+1][j],u))};
 const iceBlock=()=>{const q=m=>lerp(.035,.24,clamp(m*1.2)),sh=(m,f)=>[chaikin(f(key(m)),q(m))],add=(p,d)=>[p[0]+d[0],p[1]+d[1]],p={};
  const bub=rng(12),BB=[...Array(26)].map(()=>[bub(),bub(),3+bub()*8]);
  p.back=flex(m=>({shape:sh(m,k=>[k[0],add(k[0],k[8]),add(k[1],k[8]),add(k[2],k[8]),add(k[3],k[8]),add(k[4],k[8]),k[4],k[5],k[6],k[7]]),o:{color:ICE.mid,to:ICE.dark,seed:41,thick:5,paint:c=>{const k=key(m);[[k[0],k[2],k[7],'rgba(255,255,255,.16)'],[k[2],k[4],k[7],'rgba(20,50,110,.16)'],[k[7],k[5],k[6],'rgba(255,255,255,.10)']].forEach(([a,b,d,f])=>{line(c,[a,b,d],true);c.fillStyle=f;c.fill()})}}}),{lift:22});
  p.side=flex(m=>({shape:sh(m,k=>[k[2],add(k[2],k[8]),add(k[3],k[8]),add(k[4],k[8]),k[4],k[3]]),o:{color:ICE.mid,to:ICE.dark,seed:42,shadow:0,thick:1,paint:c=>{const k=key(m);line(c,[k[2],k[3],k[4]]);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=9;c.stroke()}}}),{lift:0});
  p.top=flex(m=>({shape:sh(m,k=>[k[0],add(k[0],k[8]),add(k[1],k[8]),add(k[2],k[8]),k[2],k[1]]),o:{color:'#ffffff',to:ICE.pale,seed:43,shadow:0,thick:1}}),{lift:0});
  p.front=flex(m=>{const k=key(m),s=sh(m,k=>k.slice(0,8));return{shape:s,o:{color:'#eaf4ff',to:'#a9cdf2',seed:44,shadow:0,thick:1,tex:.35,paint:c=>{line(c,s[0],true);c.strokeStyle='#ffffff';c.lineWidth=20;c.lineJoin='round';c.stroke();
     const b=G.bbox(s);c.fillStyle='#fff';BB.forEach(([u,v,r])=>{c.beginPath();c.arc(b.x+b.w*(.06+.88*u),b.y+b.h*(.08+.84*v),r,0,7);c.fill()})}},
   map:c=>{const b=G.bbox(s),X=u=>b.x+b.w*u,Y=v=>b.y+b.h*v;c.fillStyle='rgba(0,0,0,.27)';c.fillRect(b.x-30,b.y-30,b.w+60,b.h+60);
     c.save();line(c,s[0],true);c.clip();
     const poly=(p,a)=>{line(c,p.map(([u,v])=>[X(u),Y(v)]),true);c.fillStyle=`rgba(0,0,0,${a})`;c.fill()};
     poly([[-.02,-.02],[.26,-.02],[-.02,.36]],.34);poly([[.80,1.02],[1.02,.62],[1.02,1.02]],.30);poly([[-.02,.72],[.17,1.02],[-.02,1.02]],.28);
     poly([[.36,-.02],[.43,-.02],[.13,.50],[.06,.50]],.42);poly([[.47,-.02],[.495,-.02],[.19,.50],[.165,.50]],.42);poly([[.93,.30],[.97,.30],[.80,.72],[.76,.72]],.36);
     BB.forEach(([u,v,r])=>{c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.arc(X(.06+.88*u),Y(.08+.84*v),r,0,7);c.fill()});
     line(c,s[0],true);c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=60;c.stroke();c.strokeStyle='rgba(0,0,0,.95)';c.lineWidth=15;c.stroke();c.restore()}}},{lift:0});
  return p};

 // ---------- sun: disc with a ring of cut rays ----------
 const sun=(label,{x=0,y=0,r=140,z=-330,size}={})=>{const g=S.group({x,y,z}),ring=S.paper([...Array(16)].map((_,i)=>{const a=i/16*6.283,P=(R,d)=>[R*Math.cos(a+d),R*Math.sin(a+d)],L=i%2?1.42:1.56;return[P(r*1.12,-.085),P(r*L,-.035),P(r*L,.035),P(r*1.12,.085)]}),{color:'#f6cf5c',to:'gold2',lift:12,thick:3,px:0,py:0}),disc=S.paper(G.ellipse(0,0,r),{color:'#f8d468',to:'#e2a233',lift:20,thick:6,paint:c=>{if(!label)return;c.fillStyle=PAL.night;c.textAlign='center';c.textBaseline='alphabetic';let z=size||r*.52;c.font=font(z,700);c.fillText(label,0,z*.35)}});
  g.add(ring,disc);ring.to(-1,{rot:S.dur*5},S.dur+2,'lin');g.parts={ring,disc};return g};

 // ---------- irrigation syringe, tip at 0,0, about 665 tall ----------
 const syringe=(cold,{x=0,y=0,s=1,z=20,rot=0}={})=>{const g=S.group({x,y,s,z,rot}),p={},c=cold?COLD:WARM;
  p.needle=S.paper(G.rrect(-6,-160,12,160,6),{color:'#eef3f8',to:'#a9b8c9',lift:8,thick:1,rough:.3});
  p.hub=S.paper('M-30 -204 L30 -204 L14 -150 L-14 -150Z',{color:'steel',to:'#93a5ba',lift:8,thick:3});
  p.barrel=S.paper(G.rrect(-68,-506,136,312,22),{color:cold?'#e4f0fc':'#fbf0d6',to:cold?'#bdd7f2':'#ecd6a4',lift:14,thick:5});
  p.glass=S.paper(G.rrect(-50,-490,100,280,12),{color:cold?'#7f9cc0':'#a9946a',to:cold?'#5f7fa8':'#8d794f',lift:0,thick:0,rim:-1});
  p.rod=S.paper(G.add(G.rect(-15,-640,30,182),G.rrect(-58,-666,116,28,10)),{color:'steel',to:'#a9b8c9',lift:6,thick:3,px:0,py:0});
  p.head=S.paper(G.rrect(-48,-468,96,30,8),{color:'night',lift:3,thick:1,px:0,py:0});
  p.fluid=S.paper(G.rrect(-48,-440,96,228,8),{color:c[0],to:c[1],lift:0,thick:0,rim:-1,dir:'up'});
  p.ticks=S.paper([...Array(9)].map((_,i)=>G.rect(26-(i%2?0:14),-428+i*24,i%2?22:36,5)[0]),{color:'night',lift:0,thick:0,rim:0,rough:0,a:.72});
  p.flange=S.paper(G.rrect(-98,-526,196,30,12),{color:cold?'#e4f0fc':'#fbf0d6',to:cold?'#bdd7f2':'#ecd6a4',lift:10,thick:4});
  g.add(p.needle,p.hub,p.barrel,p.glass,p.rod,p.head,p.fluid,p.ticks,p.flange);
  if(cold){const r=rng(7),o=[];for(let i=0;i<=26;i++)o.push([-84+i*6.5,-498+(i%2?26+r()*34:4)]);p.rime=S.paper([[[-90,-516],[92,-516],...o.reverse()]],{color:'#ffffff',to:ICE.pale,lift:5,thick:2,rough:.8});
   const o2=[];for(let i=0;i<=16;i++)o2.push([-72+i*9,-204-(i%2?20+r()*30:4)]);p.rime2=S.paper([[[-72,-190],...o2,[72,-190]]],{color:'#ffffff',to:ICE.pale,lift:4,thick:2,rough:.8});
   p.badge=S.paper(G.ellipse(-4,-330,52),{color:ICE.dark,to:'navy2',lift:6,thick:3});p.flake=S.paper(G.tf(flakeShape(45),{x:-4,y:-330}),{color:'#ffffff',lift:3,thick:1,rough:.4});p.flake.sway({rot:10,period:5});g.add(p.rime,p.rime2,p.badge,p.flake)}
  g.press=(t,d=1.1,k=.72)=>{p.rod.to(t,{y:228*k},d,'io');p.head.to(t,{y:228*k},d,'io');p.fluid.to(t,{wipe:1-k},d,'io');return g};
  g.parts=p;return g};

 // ---------- low ground behind the ice scenes ----------
 const ridge=S.paper(G.hill(1150,{amp:46,seed:11,waves:1.4,tilt:-60}),{color:'#33568f',to:'#223c6b',z:-230,lift:34}).sway({x:8,period:13});
 const ledge=S.paper(G.hill(1272,{amp:14,seed:5,waves:1.1}),{color:'#26416f',to:'#1a2c50',z:-60,lift:30}).sway({x:5,period:11});
 [ridge,ledge].forEach((q,i)=>q.to(B.b3.t0-.1,{y:'+=420'},.8,'in').to(B.b7.t0-.25,{y:'-=420'},.9,'soft').to(B.b8.t0-.2,{y:'+=500'},.6,'in'));

 // ================= b1: the block locks around the molar =================
 const hero=S.group({x:512,y:990,s:.93,z:0}),block=iceBlock(),h1=molar();
 hero.add(block.back,h1,block.side,block.top,block.front);
 hero.sway({rot:.7,y:4,period:6});
 const lock=at('b1','saline')-.05;
 h1.parts.wet.to(-.25,{wipe:1},lock+.35,'sine');
 block.back.from(-.75,{x:'-=820',rot:-14},lock+.7,'soft');
 block.front.from(-.6,{x:'-=900',rot:-9},lock+.6,'soft');
 block.side.from(-.62,{x:'+=760',y:'+=60',rot:12},lock+.62,'soft');
 block.top.from(-.62,{y:'-=520',rot:7},lock+.62,'soft');
 S.sfx(lock-.05,'thud',.8);
 hero.to(lock,{s:.955},.1,'out').to(lock+.1,{s:.93},.35,'back');
 h1.calm(at('b1','ease')-.05,.38,.9);
 const s1=sun('',{x:872,y:1330,r:150});s1.from(-1,{a:1},.1).to(at('b1','for')-.1,{y:760},1.15,'soft');S.sfx(at('b1','day')-.25,'whoosh',.5);
 // a drip from the lower edge
 const drip=(g,X,Y,t,fall=true)=>{const q=S.paper(G.tf(G.svg(D.drop),{x:X,y:Y,s:.17}),{color:'#eaf5ff',to:ICE.deep,lift:5,thick:1,rough:.3,px:X,py:Y-26});g.add(q);q.from(t,{s:0},.7,'out');if(fall)q.to(t+.75,{y:'+=70',a:0},.45,'in');return q};
 drip(hero,-150,376,at('b1','day')-.35,false).hide(B.b2.t0+.1);
 S.cam.to(.3,{s:1.05,y:-6},B.b1.t1-.3,'sine').to(B.b2.t0-.15,{s:1,y:0},.8,'io');

 // ================= b2: twin molars, two rinses =================
 const t2=B.b2.t0-.1,LX=232,RX=848,TY=1052,TS=.8;
 s1.to(t2,{y:1500},.7,'in');s1.t1=t2+.75;
 block.front.exit(t2,{x:'-=640',rot:-16,a:0},.5);block.side.exit(t2,{x:'+=560',rot:18,a:0},.5);block.top.exit(t2,{y:'-=380',rot:-12,a:0},.45);block.back.exit(t2+.05,{x:'-=700',rot:-10,a:0},.5);S.sfx(t2,'whoosh',.5);
 h1.parts.wet.to(t2+.05,{a:0},.35).set(t2+.5,{wipe:0,a:1});h1.calm(t2+.1,1,.5);
 hero.to(t2+.1,{x:LX,y:TY,s:TS},.8,'soft');
 const twin=S.group({x:RX,y:TY,s:TS,z:0}).sway({rot:.7,y:4,period:6.4,phase:.3}),h2=molar({rinse:WARM});twin.add(h2);twin.from(t2+.25,{x:'+=620',rot:14},.85,'soft');S.sfx(t2+.3,'slide',.6);
 const n302=S.counter({x:540,y:940,size:132,color:'yellow',from:0,z:30}).from(at('b2','large')-.1,{s:.5,a:0},.4,'back');n302.to(at('b2','large')-.1,{v:302},.9,'out');
 const nLab=S.text('molars',{x:540,y:1032,size:50,z:30}).from(at('b2','large')+.15,{y:'+=26',a:0},.4,'soft');
 [n302,nLab].forEach(q=>q.exit(B.b3.t0-.15,{a:0,y:'-=40'},.3));
 // pain pulses at the tips on "painful"
 [h1,h2].forEach(h=>h.parts.halo.forEach(q=>q.to(at('b2','painful')-.05,{s:1.28},.22,'out').to(at('b2','painful')+.2,{s:1},.4,'io')));
 const sy=syringe(true,{x:LX+2,y:TY-60,s:.5,rot:-16,z:26}),sw=syringe(false,{x:RX-2,y:TY-60,s:.5,rot:16,z:26});
 [[sy,-1],[sw,1]].forEach(([q,d],i)=>q.from(at('b2','final')-.15+i*.12,{x:'+='+d*210,y:'-=620',rot:d*34},.8,'soft'));S.sfx(at('b2','final'),'slide',.6);
 sy.press(at('b2','ice-cold')-.1,.9);h1.parts.wet.to(at('b2','ice-cold')-.02,{wipe:1},.9,'sine');
 sw.press(at('b2','room')-.1,.9);h2.parts.wet.to(at('b2','room')-.02,{wipe:1},.9,'sine');S.sfx(at('b2','ice-cold'),'drop',.6);S.sfx(at('b2','room'),'drop',.6);
 const fr1=frost(5);h1.add(fr1);fr1.from(at('b2','ice-cold')+.35,{s:.9,a:0},.7,'out');

 S.coverAt=B.b1.t1+.05;S.coverCam={s:1.1,x:0,y:60};
};
