// 19 Ice-cold saline. Hero: a molar in a block of ice, with a paper sun that marks time.
// Colour code: blue = cold rinse, gold = room temperature and the sun, red = pain.
module.exports=(S,T)=>{
 const {K,G,D,E,PAL,mix,lerp,clamp,rng,createCanvas,font}=T,B=S.B,at=(b,w,n)=>S.at(b,w,n);
 S.world('house',{gx:860,gy:470});
 S.headline('b1',{sub:'What the pain trials found'});S.headline('b5',{text:'Pooled:\na smaller gap'});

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
 const OPEN='M-122 -62 C-150 -108 -190 -150 -188 -214 C-186 -262 -166 -300 -128 -306 C-98 -310 -76 -290 -46 -272 L-58 -140 L70 -140 L62 -273 C90 -290 116 -298 142 -292 C178 -284 192 -246 188 -206 C182 -150 148 -108 124 -62 C140 -6 158 64 160 146 C160 220 150 286 132 324 C124 342 108 342 102 324 C92 268 82 196 58 128 C44 88 24 54 0 48 C-24 54 -42 88 -54 128 C-74 196 -78 270 -90 326 C-96 344 -112 344 -120 326 C-142 282 -160 222 -160 146 C-158 64 -140 -6 -122 -62Z';
 const OPEND='M-116 -58 C-134 -100 -156 -134 -154 -180 C-152 -218 -134 -240 -112 -244 C-92 -246 -72 -234 -49 -220 L-60 -138 L72 -138 L66 -214 C90 -226 114 -236 132 -230 C154 -222 158 -196 154 -170 C146 -130 132 -96 118 -58 C133 -4 151 66 153 146 C153 216 143 280 127 316 C121 328 112 328 108 316 C98 262 88 192 64 124 C50 82 28 46 0 41 C-28 46 -48 82 -60 124 C-80 192 -84 264 -96 318 C-100 330 -110 330 -115 318 C-136 276 -153 218 -153 146 C-151 66 -133 -4 -116 -58Z';
 const CAN='C86 -50 94 -26 102 6 C114 58 124 110 125 164 C126 220 122 268 119 308 C115 268 114 220 108 166 C102 112 88 62 72 14 C64 -14 52 -30 36 -36 C14 -42 -14 -42 -36 -36 C-52 -30 -62 -14 -70 14 C-86 62 -98 112 -102 166 C-106 220 -106 268 -106 310 C-112 268 -118 220 -119 164 C-118 110 -110 58 -100 6 C-92 -26 -84 -50 -84 -74';
 const PULPO='M-84 -74 C-88 -100 -86 -128 -74 -146 L86 -146 C94 -128 92 -98 86 -72 '+CAN+'Z',WET='M-84 -74 C-88 -100 -86 -128 -74 -147 L-58 -150 L-50 -250 L64 -250 L70 -150 L86 -147 C94 -128 92 -98 86 -72 '+CAN+'Z';
  // coronal restoration
 const REST='M-47 -273 C-34 -286 -14 -298 12 -299 C34 -297 48 -286 63 -272 L70 -149 L86 -147 C94 -128 92 -98 87 -72 L90 -44 L40 -34 C14 -40 -14 -40 -36 -34 L-88 -44 L-84 -74 C-88 -100 -86 -128 -74 -147 L-58 -149Z';
 const TIPS=[[-105,322],[117,322]];
 // parts: halo[2] (inflamed tissue behind the tips), outer, dentin, pulp, wet (rinse), glow[2]
 const molar=({x=0,y=0,s=1,z=0,open=true,pulp='pdl',rinse=COLD,halo=true,haloR=64,filled=false,nec=false}={})=>{const g=S.group({x,y,s,z}),p={halo:[],glow:[],pang:[]};if(nec)pulp='pulp';
  if(halo)TIPS.forEach(([X,Y],i)=>{const h=S.paper(G.blob(X,Y+14,haloR,haloR*.95,{seed:3+i,amp:.1}),{color:'red',to:mix('red','pulp',.7),lift:3,thick:2,rim:.6}).sway({rot:4,period:3.4,phase:i*.4});p.halo.push(h);g.add(h)});
  // pain strokes: a fan of short cut strips outside each inflamed tip
  if(halo)TIPS.forEach(([X,Y],i)=>{const q=S.paper([...Array(5)].map((_,j)=>{const a=(i?-44+j*21:224-j*21)*Math.PI/180,r0=haloR*1.3,r1=haloR*(j%2?1.62:1.8),P=r=>[X+r*Math.cos(a),Y+14+r*Math.sin(a)];return G.strip([P(r0),P(r1)],[9,15])[0]}),{color:'#ff8a78',to:'red',lift:4,thick:2,rough:.5,px:X,py:Y+14});q.set(-9,{a:0});p.pang.push(q);g.add(q)});
  p.outer=S.paper(open?OPEN:D.lowerMolar,{color:'enamel',to:mix('enamel','dentin',.28),lift:16,thick:4,paint:c=>{c.fillStyle=mix('dentin','marrow',.42);c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.lineTo(260,420);c.lineTo(-260,420);c.fill()}});
  p.dentin=S.paper(open?OPEND:D.lowerMolarDentin,{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1});
  p.pulp=S.paper(open?PULPO:D.lowerMolarPulp,{color:pulp,to:mix(pulp,'night',.25),lift:2,thick:0,rim:-1});g.add(p.outer,p.dentin,p.pulp);
  if(nec){p.nec=S.paper(PULPO,{color:'pdl',to:mix('pdl','night',.25),lift:1,thick:0,rim:-1,dir:'down'});g.add(p.nec)}
  if(open&&rinse){p.wet=S.paper(WET,{color:rinse[0],to:rinse[1],lift:1,thick:0,rim:-1,dir:'down'});p.wet.set(-9,{wipe:0});g.add(p.wet)}
  if(filled)g.add(S.paper(REST,{color:'#fbf8f0',to:'#e2dccd',lift:2,thick:0,rim:-1}));
  if(halo)TIPS.forEach(([X,Y],i)=>{const q=S.glow({x:X,y:Y+10,r:150,color:'#ff5a4e',a:.8});p.glow.push(q);g.add(q)});
  g.parts=p;
  g.calm=(t,k,d=.9)=>{p.halo.forEach(h=>h.to(t,{s:lerp(.62,1,k),a:lerp(.55,1,k)},d,'io'));p.glow.forEach(h=>h.to(t,{a:.8*k},d,'io'));return g};
  // the strokes jump outward once per pulse; k = strength
  g.throb=(t0,t1,k=1,per=.92)=>{for(let t=t0;t<t1-.2;t+=per)p.pang.forEach((q,i)=>q.set(t,{s:.8,a:0}).to(t,{a:.95*k},.16,'out').to(t,{s:.98+.2*k},per*.8,'out').to(t+per*.42,{a:0},per*.42,'sine'));return g};
  return g};
 // thin shell of frost that hugs the tooth
 const frost=(seed=5)=>{const r=rng(seed),p=G.smooth([[-216,-226],[-198,-300],[-132,-340],[-62,-314],[10,-328],[80,-310],[146,-326],[208,-288],[220,-206],[188,-124],[156,-60],[174,20],[192,120],[188,220],[168,312],[124,356],[80,332],[66,250],[44,166],[4,96],[-36,166],[-56,250],[-68,336],[-108,358],[-154,318],[-186,226],[-192,130],[-174,20],[-154,-60],[-190,-140]])[0];
  const spk=[[-168,-262,24],[168,-256,26],[-176,-60,17],[178,-20,18],[-164,150,20],[166,176,20],[-20,-296,17],[-104,318,17],[122,300,18],[-128,-150,14],[134,-140,14],[-60,70,12],[70,66,12]].map(([x,y,q])=>G.tf(flakeShape(q,.11),{x,y,rot:r()*60}));
  return vellum([p],{color:'#d3eaff',to:'#79b8f3',thick:1,rough:3.4,seed,lift:3,tex:.3,paint:c=>{line(c,p,true);c.lineJoin='round';c.strokeStyle='#ffffff';c.lineWidth=20;c.stroke();c.fillStyle='#ffffff';spk.forEach(q=>{line(c,q[0],true);c.fill()})}},c=>{line(c,p,true);c.lineJoin='round';c.fillStyle='rgba(0,0,0,.26)';c.fill();c.save();c.clip();for(const[w,a]of[[100,.12],[84,.10],[68,.12],[52,.16],[36,.22]]){c.strokeStyle=`rgba(0,0,0,${a})`;c.lineWidth=w;c.stroke()}c.restore();c.strokeStyle='rgba(0,0,0,.95)';c.lineWidth=11;c.stroke();c.fillStyle='rgba(0,0,0,.95)';spk.forEach(q=>{line(c,q[0],true);c.fill()})})};
 // marrow spaces: separate little hollows, dark on the lit side
 const hollows=(r,n,x0,y0,w,h,a,b)=>{const o=[];for(let i=0;i<n*14&&o.length<n;i++){const X=x0+r()*w,Y=y0+r()*h,R=a+r()*r()*(b-a);if(o.every(q=>Math.hypot(q[0]-X,q[1]-Y)>(q[2]+R)*1.12))o.push([X,Y,R,1+Math.floor(r()*900),r()*180,.55+r()*.35])}return o};
 const digHollows=(c,o)=>{for(const[X,Y,R,sd,rot,fl]of o){const q=G.tf(G.blob(0,0,R,R*fl,{seed:sd,amp:.22}),{x:X,y:Y,rot});c.save();line(c,q[0],true);c.fillStyle='rgba(140,96,50,.78)';c.fill();c.clip();c.translate(R*.13,R*.2);line(c,q[0],true);c.fillStyle='rgba(188,142,86,.95)';c.fill();c.restore()}};

 // ---------- block of ice around a tooth, in tooth coordinates; m = 0 solid .. 3 last sliver ----------
 const KEY=[ // TL TM TR RM BR BM BL LM, then depth
  [[-338,-306],[-70,-326],[232,-302],[272,-40],[256,372],[0,390],[-296,378],[-352,70],[92,-62]],
  [[-290,-222],[-70,-272],[196,-216],[240,10],[246,376],[0,392],[-288,382],[-316,100],[66,-46]],
  [[-226,30],[-40,-30],[166,34],[218,176],[234,378],[0,392],[-270,384],[-262,200],[44,-28]],
  [[-140,306],[-20,286],[108,308],[160,342],[196,382],[0,394],[-214,388],[-190,350],[18,-9]]];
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

 const FRONT0=chaikin(KEY[0].slice(0,8),.035);
 // light sliding across the front face
 const glint=ts=>S.dyn((c,t)=>{for(const t0 of ts){const u=(t-t0)/.8;if(u<0||u>1)continue;c.save();line(c,FRONT0,true);c.clip();c.translate(lerp(-620,620,E.sine(u)),0);c.transform(1,0,-.42,1,0,0);const g=c.createLinearGradient(-120,0,120,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.35,'rgba(255,255,255,.5)');g.addColorStop(.6,'rgba(255,255,255,.62)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-120,-700,240,1500);c.restore()}});
 // chips of ice thrown from an oval
 const chips=(t,x,y,rx,ry,n,seed,z=40)=>{const r=rng(seed);for(let i=0;i<n;i++){const a=i/n*6.283+r()*.4,w=10+r()*18,d=70+r()*150,q=S.paper([[[0,-w*1.5],[w*.9,w*.2],[-w*.45,w]]],{x:x+Math.cos(a)*rx,y:y+Math.sin(a)*ry,color:'#ffffff',to:ICE.mid,z,lift:12,thick:2,rough:.3});q.show(t+r()*.05).to(t,{x:x+Math.cos(a)*(rx+d),y:y+Math.sin(a)*(ry+d)+40,rot:(r()-.5)*520},.8,'out').exit(t+.42,{s:.2,a:0},.4)}};
 // slow paper snow behind the art; env(x,t) says where it is cold
 const SNOW=[9,13,19].map((R,i)=>sheet(flakeShape(R,.1),{color:'#f4faff',to:ICE.pale,thick:1,rough:.2,seed:60+i}));
 const snow=(env,n=30,seed=31,z=-345)=>{const r=rng(seed),F=[...Array(n)].map(()=>({x:r(),y:r(),v:48+r()*56,k:Math.floor(r()*3),p:r()*6.283,w:10+r()*26,q:(r()-.5)*1.5}));return S.dyn((c,t)=>{for(const f of F){const y=610+(f.y*720+t*f.v)%720,x=f.x*1080+Math.sin(t*.8+f.p)*f.w,a=env(x,t)*clamp((y-610)/70);if(a<.02)continue;const s=SNOW[f.k];c.save();c.globalAlpha=a*.85;c.translate(x,y);c.rotate(t*f.q+f.p);c.drawImage(s.face,s.x,s.y,s.w,s.h);c.restore()}},{z})};

 // ---------- sun: disc with a ring of cut rays ----------
 const sun=(label,{x=0,y=0,r=140,z=-330,size}={})=>{const g=S.group({x,y,z}),ring=S.paper([...Array(16)].map((_,i)=>{const a=i/16*6.283,P=(R,d)=>[R*Math.cos(a+d),R*Math.sin(a+d)],L=i%2?1.42:1.56;return[P(r*1.12,-.085),P(r*L,-.035),P(r*L,.035),P(r*1.12,.085)]}),{color:'#f6cf5c',to:'gold2',lift:12,thick:3,px:0,py:0}),disc=S.paper(G.ellipse(0,0,r),{color:'#f8d468',to:'#e2a233',lift:20,thick:6,paint:c=>{if(!label)return;c.fillStyle=PAL.night;c.textAlign='center';c.textBaseline='alphabetic';let z=size||r*.52;c.font=font(z,700);c.fillText(label,0,z*.35)}});
  g.add(ring,disc);ring.to(-1,{rot:S.dur*5},S.dur+2,'lin');g.parts={ring,disc};return g};

 // ---------- irrigation syringe, tip at 0,0, about 665 tall ----------
 const syringe=(cold,{x=0,y=0,s=1,z=20,rot=0,nl=160}={})=>{const g=S.group({x,y,s,z,rot}),p={},c=cold?COLD:WARM;
  p.needle=S.paper(G.rrect(-6,-164,12,nl+4,6),{color:'#eef3f8',to:'#a9b8c9',lift:8,thick:1,rough:.3});
  p.hub=S.paper('M-30 -204 L30 -204 L14 -150 L-14 -150Z',{color:'steel',to:'#93a5ba',lift:8,thick:3});
  p.barrel=S.paper(G.rrect(-68,-506,136,312,22),{color:cold?'#e4f0fc':'#fbf0d6',to:cold?'#bdd7f2':'#ecd6a4',lift:14,thick:5});
  p.glass=S.paper(G.rrect(-50,-490,100,280,12),{color:cold?'#7f9cc0':'#a9946a',to:cold?'#5f7fa8':'#8d794f',lift:0,thick:0,rim:-1});
  p.rod=S.paper(G.add(G.rect(-15,-640,30,182),G.rrect(-58,-666,116,28,10)),{color:'steel',to:'#a9b8c9',lift:6,thick:3,px:0,py:0});
  p.head=S.paper(G.rrect(-48,-468,96,30,8),{color:'night',lift:3,thick:1,px:0,py:0});
  p.fluid=S.paper(G.rrect(-48,-440,96,228,8),{color:c[0],to:c[1],lift:0,thick:0,rim:-1,dir:'up'});
  p.ticks=S.paper([...Array(9)].map((_,i)=>G.rect(26-(i%2?0:14),-428+i*24,i%2?22:36,5)[0]),{color:'night',lift:0,thick:0,rim:0,rough:0,a:.72});
  p.flange=S.paper(G.rrect(-98,-526,196,30,12),{color:cold?'#e4f0fc':'#fbf0d6',to:cold?'#bdd7f2':'#ecd6a4',lift:10,thick:4});
  const bd=S.group({y:160-nl});g.add(bd);bd.add(p.needle,p.hub,p.barrel,p.glass,p.rod,p.head,p.fluid,p.ticks,p.flange);
  if(cold){const r=rng(7),o=[];for(let i=0;i<=26;i++)o.push([-84+i*6.5,-498+(i%2?26+r()*34:4)]);p.rime=S.paper([[[-90,-516],[92,-516],...o.reverse()]],{color:'#ffffff',to:ICE.pale,lift:5,thick:2,rough:.8});
   const o2=[];for(let i=0;i<=16;i++)o2.push([-72+i*9,-204-(i%2?20+r()*30:4)]);p.rime2=S.paper([[[-72,-190],...o2,[72,-190]]],{color:'#ffffff',to:ICE.pale,lift:4,thick:2,rough:.8});
   p.badge=S.paper(G.ellipse(-4,-330,52),{color:ICE.dark,to:'navy2',lift:6,thick:3});p.flake=S.paper(G.tf(flakeShape(45),{x:-4,y:-330}),{color:'#ffffff',lift:3,thick:1,rough:.4});p.flake.sway({rot:10,period:5});bd.add(p.rime,p.rime2,p.badge,p.flake)}
  g.press=(t,d=1.1,k=.52)=>{p.rod.to(t,{y:228*k},d,'io');p.head.to(t,{y:228*k},d,'io');p.fluid.to(t,{wipe:1-k},d,'io');return g};
  g.parts=p;return g};

 // ---------- low ground behind the ice scenes ----------
 const ridge=S.paper(G.hill(1150,{amp:46,seed:11,waves:1.4,tilt:-60}),{color:'#33568f',to:'#223c6b',z:-230,lift:34}).sway({x:8,period:13});
 const ledge=S.paper(G.hill(1272,{amp:14,seed:5,waves:1.1}),{color:'#26416f',to:'#1a2c50',z:-60,lift:30}).sway({x:5,period:11});
 [ridge,ledge].forEach((q,i)=>q.to(B.b3.t0-.1,{y:'+=420'},.8,'in').to(B.b7.t0-.25,{y:'-=420'},.9,'soft').to(B.b8.t0-.2,{y:'+=500'},.6,'in'));

 // ================= b1: the block locks around the molar =================
 const hero=S.group({x:505,y:968,s:.85,z:0}),block=iceBlock(),h1=molar({nec:true});
 const lock=at('b1','saline')-.05,ease=at('b1','ease')-.05,t2=B.b2.t0-.1;
 hero.add(block.back,h1,block.side,block.top,block.front,glint([lock+.12,at('b1','root')+.1,at('b1','about')]));
 hero.sway({rot:.7,y:4,period:6});
 h1.parts.wet.to(.12,{wipe:1},1.25,'sine');
 h1.throb(-.06,ease,1,.62);h1.throb(ease+.35,B.b1.t1-.1,.42,1.05);
 block.back.from(-.75,{x:'-=820',rot:-14},lock+.7,'soft');
 block.front.from(-.6,{x:'-=900',rot:-9},lock+.6,'soft');
 block.side.from(-.62,{x:'+=760',y:'+=60',rot:12},lock+.62,'soft');
 block.top.from(-.62,{y:'-=520',rot:7},lock+.62,'soft');
 S.sfx(lock-.05,'thud',.8);chips(lock-.02,500,965,290,320,18,77);
 hero.to(lock,{s:.89},.1,'out').to(lock+.1,{s:.85},.4,'back');
 h1.calm(ease,.45,.9);
 const s1=sun('',{x:862,y:1440,r:146});s1.from(-1,{a:1},.1).to(at('b1','for')-.1,{y:780},1.15,'soft');S.sfx(at('b1','day')-.25,'whoosh',.5);
 // drips from the lower edge
 const drip=(g,X,Y,t,fall=true,s=.17)=>{const q=S.paper(G.tf(G.svg(D.drop),{x:X,y:Y,s}),{color:'#eaf5ff',to:ICE.deep,lift:5,thick:1,rough:.3,px:X,py:Y-26});g.add(q);q.from(t,{s:0},.6,'out');if(fall)q.to(t+.62,{y:'+=90',a:0},.42,'in');return q};
 drip(hero,120,404,at('b1','for')-.1);drip(hero,-60,408,at('b1','day')-.35,false).hide(t2+.12);
 S.cam.to(.3,{s:1.05,y:-4},B.b1.t1-.3,'sine').to(t2-.05,{s:1,y:0},.7,'io');
 // it snows around the block, then only on the cold side of the trial
 snow((x,t)=>Math.max(clamp((t-lock)/.4)*clamp((t2+.4-t)/.4),clamp((t-at('b2','ice-cold'))/.5)*clamp((B.b3.t0+.3-t)/.4)*clamp((500-x)/90)));

 // ================= b2: the hero shrinks into a crowd of 302, the crowd splits, each half becomes one molar =================
 const LX=236,RX=844,TY=990,TS=.77,CY=1048,tr=at('b2','randomized')-.06,tg=at('b2','painful')-.42;
 s1.to(t2,{y:1500},.6,'in');s1.t1=t2+.65;
 block.front.exit(t2,{x:'-=760',rot:-16,a:0},.45);block.side.exit(t2,{x:'+=640',rot:18,a:0},.45);block.top.exit(t2,{y:'-=380',rot:-12,a:0},.4);block.back.exit(t2+.03,{x:'-=780',rot:-10,a:0},.45);S.sfx(t2,'whoosh',.5);
 h1.parts.wet.to(t2+.05,{a:0},.3).set(t2+.7,{wipe:0,a:1});h1.parts.nec.set(t2+.7,{wipe:0});h1.calm(t2+.7,1,.01);
 hero.to(t2+.08,{x:540,y:CY,s:.065},.55,'io').to(t2+.6,{a:0},.06,'lin').set(tg+.1,{x:LX,y:TY,s:.07,a:1}).to(tg+.12,{s:TS},.6,'back');
 {// 302 molars, 151 to each side, side drawn at random
  const r=rng(302),n=302,side=[...Array(n)].map((_,i)=>i%2),FA=2.399963,MB=['#fbf5e8','#f1e6cd','#eadbb8'].map((c,i)=>sheet(D.mini,{color:c,to:mix(c,'dentin',.6),lift:6,thick:5,res:.62,seed:90+i})),k=[0,0];
  for(let i=n-1;i>1;i--){const j=1+Math.floor(r()*i);[side[i],side[j]]=[side[j],side[i]]}
  for(let i=0;i<n;i++){const u=Math.sqrt((i+.5)/n),a=i*FA,d=side[i],m=k[d]++,v=Math.sqrt((m+.5)/151),b=m*FA+d,q=S.paper(D.mini,{x:540+u*Math.cos(a)*474,y:CY+u*Math.sin(a)*250,s:.27,rot:(r()-.5)*16,z:-6,lift:6,px:0,py:0});q.bake=()=>MB[i%3];
   q.from(t2+.24+u*.4,{x:540,y:CY,s:.04},.42,'soft').sway({rot:7,y:2,period:1.6+r(),phase:r()});
   q.to(tr+r()*.22,{x:(d?808:272)+v*Math.cos(b)*226,y:CY+v*Math.sin(b)*250},.62,'io');
   q.to(tg+(1-v)*.16,{x:d?RX:LX,y:TY+(r()-.5)*190,s:.09},.34,'in');q.t1=tg+(1-v)*.16+.34}
  S.sfx(t2+.4,'pop',.5);S.sfx(tr,'slide',.6);S.sfx(tg+.15,'pop',.7)}
 const twin=S.group({x:RX,y:TY,s:TS,z:0}).sway({rot:.7,y:4,period:6.4,phase:.3}),h2=molar({rinse:WARM,nec:true});twin.add(h2);twin.from(tg+.16,{s:.07},.6,'back');
 [h1,h2].forEach(h=>{h.parts.nec.set(tg-.2,{wipe:0}).to(at('b2','necrotic')-.05,{wipe:1},.75,'io');h.throb(at('b2','painful')+.05,at('b2','ice-cold')-.1,1,.98)});h2.throb(at('b2','ice-cold')+.4,B.b3.t0-.2,.9,.98);h1.throb(at('b2','ice-cold')+.4,B.b3.t0-.2,.4,.98);
 const g3=S.group({x:540,y:668,z:30}),n302=S.counter({x:0,y:0,size:136,color:'yellow',from:0}),nLab=S.text('molars',{x:0,y:90,size:50});g3.add(n302,nLab);
 g3.from(at('b2','large')-.14,{s:.5,a:0},.4,'back').to(tg+.05,{y:912},.6,'io').exit(B.b3.t0-.15,{a:0,y:'-=40'},.3);n302.to(at('b2','large')-.14,{v:302},.75,'out');
 [h1,h2].forEach(h=>h.parts.halo.forEach(q=>q.to(at('b2','painful')+.05,{s:1.2},.22,'out').to(at('b2','painful')+.3,{s:1},.4,'io')));
 const sy=syringe(true,{x:LX+8,y:TY-66,s:.46,rot:-7,z:26,nl:280}),sw=syringe(false,{x:RX+2,y:TY-66,s:.46,rot:7,z:26,nl:280});
 [[sy,-1],[sw,1]].forEach(([q,d],i)=>q.from(at('b2','got')-.1+i*.14,{x:'+='+d*210,y:'-=620',rot:d*34},.8,'soft').to(at('b2','rinse')-.08+i*.1,{y:'+=26'},.16,'out').to(at('b2','rinse')+.1+i*.1,{y:'-=26'},.34,'back'));S.sfx(at('b2','got'),'slide',.6);S.sfx(at('b2','rinse'),'tap',.4);
 sy.press(at('b2','ice-cold')-.1,.9);h1.parts.wet.to(at('b2','ice-cold')-.02,{wipe:1},.9,'sine');
 sw.press(at('b2','room')-.1,.9);h2.parts.wet.to(at('b2','room')-.02,{wipe:1},.8,'sine');S.sfx(at('b2','ice-cold'),'drop',.6);S.sfx(at('b2','room'),'drop',.6);
 const fr1=frost(5);h1.add(fr1);fr1.from(at('b2','ice-cold')+.35,{s:.9,a:0},.7,'out');

 // ================= b3: two pain scales, one zero line =================
 const N=54,BASE=1160,LW=282,t3=B.b3.t0-.12;
 // ten empty notches, N px each; y is the zero line. The frame carries the rinse colour
 const ladder=({x,y=BASE,w=LW,z=6,cold})=>{const g=S.group({x,y,z});g.add(S.paper(G.rrect(-w/2-20,-10*N-20,w+40,10*N+40,28),{color:cold?'#4f8fdc':'#d79a34',to:cold?'#274f92':'#8d5a17',lift:22,thick:6,rough:.8}),S.paper(G.rrect(-w/2-4,-10*N-4,w+8,10*N+8,14),{color:'#1a2748',to:'#121b36',lift:0,thick:0,rim:-1,rough:.6,paint:c=>{for(let i=0;i<10;i++){c.beginPath();c.roundRect(-w/2+3,-(i+1)*N+3,w-6,N-6,9);c.fillStyle='rgba(207,223,245,.08)';c.fill();c.strokeStyle='rgba(207,223,245,.5)';c.lineWidth=3;c.stroke()}}}));
  if(cold){const r=rng(17),o=[];for(let i=0;i<=30;i++)o.push([-w/2-26+i*(w+52)/30,-10*N-6+(i%2?20+r()*46:2)]);g.add(S.paper([[[-w/2-28,-10*N-30],[w/2+28,-10*N-30],...o.reverse()]],{color:'#ffffff',to:ICE.pale,lift:7,thick:3,rough:.9}))}
  return g};
 const fill=(v,{x,y=BASE,w=LW,z=12})=>S.paper(G.rect(-w/2,-v*N,w,v*N),{x,y,z,px:0,py:0,color:'#f0666a',to:'#cf3f49',lift:8,thick:4,rough:.5,dir:'up',paint:c=>{c.strokeStyle='rgba(90,14,24,.45)';c.lineWidth=4;for(let k=1;k<v;k++){c.beginPath();c.moveTo(-w/2,-k*N);c.lineTo(w/2,-k*N);c.stroke()}}});
 const cx=[218,862];
 // the teeth become markers under the scales
 [sy,sw].forEach((q,i)=>q.exit(t3,{y:'-=720',rot:i?20:-20},.5));
 const MS=.168,MY=1254;h1.calm(t3,.8,.4);h2.calm(t3,.8,.4);
 hero.to(t3+.1,{x:98,y:MY-2,s:MS},.75,'soft');twin.to(t3+.16,{x:982,y:MY-2,s:MS},.75,'soft');
 // clock runs six hours, then parks between the scales
 const ck=K.clock(S,{x:540,y:905,r:190,z:44});ck.from(t3+.02,{s:.2,a:0},.4,'back');ck.parts.hour.to(t3+.25,{rot:180},.95,'io');ck.parts.min.to(t3+.25,{rot:2160},.95,'io');S.sfx(t3+.3,'tick',.6);
 const tl=at('b3','pain')-.22;ck.to(tl,{y:BASE-2.5*N,s:.42},.6,'io');
 const L1=ladder({x:cx[0],cold:true}),L2=ladder({x:cx[1]});L1.from(tl-.1,{y:'+=760'},.75,'soft');L2.from(tl,{y:'+=760'},.75,'soft');S.sfx(tl,'slide',.7);
 const axis=S.dyn(c=>{c.strokeStyle='rgba(207,223,245,.42)';c.lineWidth=3;c.setLineDash([4,9]);for(const v of[0,5,10])for(const d of[-1,1]){c.beginPath();c.moveTo(540+d*40,BASE-v*N);c.lineTo(540+d*154,BASE-v*N);c.stroke()}c.setLineDash([]);c.fillStyle=PAL.enamel;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(46,700);for(const v of[0,5,10])c.fillText(v,540,BASE-v*N+16);c.font=font(42,600);c.globalAlpha*=.88;c.fillText('Pain',540,BASE-7.5*N+14)},{z:8});axis.from(tl+.5,{a:0},.4,'out');
 const b33=fill(3.33,{x:cx[1]}),b05=fill(.47,{x:cx[0]});b33.from(at('b3','three')-.12,{wipe:0},.75,'out');b05.from(at('b3','half')-.1,{wipe:0},.45,'out');
 const num=(v,x,y,t)=>{const q=S.counter({x,y,size:158,dp:1,from:0,color:'enamel',z:40});q.from(t,{a:0,s:.6},.3,'back').to(t,{v},.7,'out');return q};
 const n33=num(3.3,cx[1],BASE-3.33*N-86,at('b3','three')-.12),n05=num(.5,cx[0],BASE-.47*N-84,at('b3','half')-.1);S.sfx(at('b3','three'),'slide',.6);S.sfx(at('b3','half'),'tap',.8);
 // the painful column keeps pulsing
 const heat=S.glow({x:cx[1],y:BASE-1.6*N,r:270,z:14,color:'#ff5a4e',a:0});for(let t=at('b3','three')+.5;t<B.b4.t0-1;t+=.95)heat.to(t,{a:.42},.16,'out').to(t+.16,{a:.1},.7,'sine');heat.exit(B.b4.t0-.2,{a:0},.12);
 // the room-temperature level reaches across, and the cold fills the gap below it (3.33 - 0.47 points, same notches)
 const tq=at('b3','half')+.02,gap=vellum(G.rect(-LW/2,-3.33*N,LW,(3.33-.47)*N),{x:cx[0],y:BASE,z:11,px:0,py:0,color:'#bfe0ff',to:'#5fa6ee',thick:0,rough:.4,dir:'down',seed:71},c=>{c.fillStyle='rgba(0,0,0,.34)';c.fillRect(-200,-300,400,300);c.fillStyle='rgba(0,0,0,.4)';for(const[u,w]of[[-90,44],[-26,14],[70,30]]){line(c,[[u,-3.33*N],[u+w,-3.33*N],[u+w-60,-.47*N],[u-60,-.47*N]],true);c.fill()}});gap.from(tq+.28,{wipe:0},.45,'out');
 const reach=S.dyn((c,t)=>{const u=E.io(clamp((t-tq)/.36)),x0=cx[1]-LW/2-22,x1=cx[0]-LW/2;c.strokeStyle='#ff9a8f';c.lineWidth=6;c.lineCap='round';c.setLineDash([16,15]);c.beginPath();c.moveTo(x0,BASE-3.33*N);c.lineTo(lerp(x0,x1,u),BASE-3.33*N);c.stroke();c.setLineDash([])},{z:13}).show(tq);
 const tR=S.tag('Room temp',{x:796,y:MY,size:42,color:'gold',z:40}).from(at('b3','room')-.08,{s:.6,a:0},.35,'back'),tC=S.tag('Ice-cold',{x:262,y:MY,size:42,color:'sky',z:40}).from(at('b3','ice-cold')-.08,{s:.6,a:0},.35,'back');
 twin.to(at('b3','room')-.05,{s:MS*1.22},.18,'out').to(at('b3','room')+.15,{s:MS},.35,'back');hero.to(at('b3','ice-cold')-.05,{s:MS*1.22},.18,'out').to(at('b3','ice-cold')+.15,{s:MS},.35,'back');
 // flakes drift down the cold scale while its number is awaited
 {const r=rng(21);for(let i=0;i<10;i++){const t=at('b3','with')-.25+i*.11,X=cx[0]-120+r()*240,q=S.paper(flakeShape(16+r()*12),{x:X,y:660,color:'#ffffff',z:30,lift:6,thick:1,rough:.3});q.from(t,{a:0},.2,'out').to(t,{y:BASE-40,rot:140*(r()-.5),x:X+(r()-.5)*70},1.3,'sine').exit(t+1.05,{a:0},.25)}}

 // ================= b4: who knew which rinse was cold? =================
 const t4=B.b4.t0-.18;
 axis.exit(t4,{a:0},.16);reach.exit(t4,{a:0},.12);[L1,L2,b33,b05,gap,n33,n05,tR,tC,ck,hero,twin].forEach((q,i)=>q.exit(t4+(i%3)*.04,{y:'+=760'},.5,'in'));
 const op=S.group({x:540,y:822,s:1.08,z:-8}),SK='#dba981',pup=[];
 {const add=(s,o)=>{const q=S.paper(s,o);op.add(q);return q};
  add('M-300 520 C-300 270 -190 208 -84 184 L84 184 C190 208 300 270 300 520 L300 760 L-300 760Z',{color:'#3f7fc6',to:'#234a86',lift:22,thick:5,paint:c=>{c.strokeStyle='rgba(12,28,62,.35)';c.lineWidth=5;c.beginPath();c.moveTo(-70,190);c.quadraticCurveTo(0,280,70,190);c.stroke()}});
  add('M-52 96 L52 96 L60 196 C30 236 -30 236 -60 196Z',{color:mix(SK,'rust',.22),lift:6});
  add(G.ellipse(-124,2,24,36),{color:mix(SK,'rust',.15),lift:6});add(G.ellipse(124,2,24,36),{color:mix(SK,'rust',.15),lift:6});
  add(G.ellipse(0,0,122,150),{color:SK,to:mix(SK,'rust',.18),lift:12,thick:4});
  [-50,50].forEach((X,i)=>{add(G.ellipse(X,-6,35,23),{color:'white',lift:2,thick:0,rim:-1});const q=add(G.ellipse(X,-6,15,16),{color:'night',lift:1,thick:0,paint:c=>{c.fillStyle='#fff';c.beginPath();c.arc(X-5,-12,4.5,0,7);c.fill()}});pup.push(q)});
  op.brow=[-50,50].map((X,i)=>add(G.strip([[X-33,-42+(i?-3:4)],[X,-51],[X+33,-42+(i?4:-3)]],[10,10]),{color:'#4a3324',lift:3,thick:1}));
  add('M-128 -52 C-158 -204 158 -204 128 -52 C70 -84 -70 -84 -128 -52Z',{color:'#4b8ad0',to:'#2c5c9f',lift:9,thick:4,paint:c=>{c.strokeStyle='rgba(12,28,62,.3)';c.lineWidth=5;c.beginPath();c.moveTo(-122,-66);c.quadraticCurveTo(0,-108,122,-66);c.stroke()}});
  add('M-120 34 C-60 14 60 14 120 34 C122 104 74 154 0 160 C-74 154 -122 104 -120 34Z',{color:'#dce9f7',to:'#a9c4e2',lift:8,thick:4,paint:c=>{c.strokeStyle='rgba(42,84,150,.28)';c.lineWidth=5;for(const y of[62,90,118]){c.beginPath();c.moveTo(-104+(y-60)*.35,y);c.quadraticCurveTo(0,y-14,104-(y-60)*.35,y);c.stroke()}}})}
 op.from(t4+.3,{y:'+=820'},.7,'soft').sway({rot:.8,y:3,period:4.6});S.sfx(t4+.2,'whoosh',.5);
 const look=(t,x,y=0,d=.16)=>pup.forEach(q=>q.to(t,{x,y},d,'out'));
 const BS=.95,big1=syringe(true,{x:186,y:1290,s:BS,rot:-3,z:30}),big2=syringe(false,{x:894,y:1290,s:BS,rot:3,z:30});
 big1.from(t4+.12,{x:'-=420',rot:-40},.8,'soft').sway({rot:1,y:4,period:4.2});big2.from(t4+.2,{x:'+=420',rot:40},.8,'soft').sway({rot:1,y:4,period:4.6,phase:.4});
 const kn=at('b4','knew')-.08;look(kn-.05,-15,5);
 const ring=S.paper(G.add(G.ellipse(-4,-330,82),G.ellipse(-4,-330,66)),{color:'yellow',to:'gold2',lift:14,thick:4,px:-4,py:-330});big1.add(ring);ring.from(kn,{s:2.3,a:0},.4,'back');S.sfx(kn+.1,'pop',.7);
 look(at('b4','which')+.05,15,5);look(at('b4','cold')-.22,-15,5);
 big1.parts.flake.to(at('b4','cold')-.05,{s:1.35,rot:60},.25,'out').to(at('b4','cold')+.25,{s:1,rot:60},.35,'io');ring.to(at('b4','cold')-.05,{s:1.15},.2,'out').to(at('b4','cold')+.2,{s:1},.35,'back');
 look(at('b4','a')+.1,0,0,.25);
 const n16=S.tag('16 vs 16 patients',{x:540,y:1292,size:44,color:'enamel',z:46}).from(at('b4','small')-.08,{s:.6,a:0},.4,'back');S.sfx(at('b4','small'),'tap',.5);
 // the small trial treated painful pulpitis: a different tooth, with a live inflamed pulp
 const pt=S.group({x:540,y:1140,z:40}),ptT=K.tooth(S,{x:0,y:-2,s:.27,pulp:'red'}),pg=S.glow({x:0,y:-30,r:120,color:'#ff5a4e',a:.6});
 pt.add(S.paper(G.ellipse(0,0,116),{color:'enamel',to:'tan',lift:16,thick:5}),S.paper(G.ellipse(0,0,101),{color:'#1c2a4d',to:'#131c36',lift:0,thick:0,rim:-1}),ptT,pg);
 pt.from(at('b4','painful')-.1,{s:.05,rot:-30},.5,'back');ptT.to(at('b4','pulpitis')-.05,{s:.305},.18,'out').to(at('b4','pulpitis')+.15,{s:.27},.3,'io');pg.from(at('b4','pulpitis')-.1,{a:0},.3,'out');
 const sleeve=()=>S.paper(G.rrect(-106,-560,212,392,26),{color:'#33589a',to:'#1b3057',lift:16,thick:6,px:0,py:0,paint:c=>{c.fillStyle='rgba(255,255,255,.10)';c.fillRect(-86,-560,26,392);c.strokeStyle='rgba(8,16,40,.35)';c.lineWidth=5;for(const y of[-536,-192]){c.beginPath();c.moveTo(-106,y);c.lineTo(106,y);c.stroke()}c.fillStyle=PAL.enamel;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(210,700);c.fillText('?',0,-290)}});
 const hd=at('b4','hid')-.32,sv=[sleeve(),sleeve()];big1.add(sv[0]);big2.add(sv[1]);sv.forEach((q,i)=>q.from(hd+i*.06,{y:'-=900'},.42,'bounce'));S.sfx(hd+.2,'thud',.6);ring.exit(hd-.02,{a:0,s:1.4},.2);
 look(hd+.36,-14,3,.12);look(hd+.56,14,3,.14);op.brow.forEach(q=>q.to(hd+.36,{y:-12},.2,'back'));
 // a paper balance takes the two hidden syringes
 const tb=at('b4','and')-.1,BY=1312,ARM=302,PY=BY-236,SS=.58,ty=PY-54;
 op.exit(tb,{y:'+=900'},.5);[pt].forEach(q=>q.exit(tb,{y:'+=420',s:.2},.4));n16.exit(tb-.02,{a:0,s:.7},.2);
 const bal=S.group({x:540,y:BY,z:22}),beam=S.paper(G.add('M-300 -9 C-150 -34 150 -34 300 -9 L300 9 C150 -8 -150 -8 -300 9Z'?G.svg('M-300 -9 C-150 -36 150 -36 300 -9 L300 11 C150 -6 -150 -6 -300 11Z'):[]),{color:'#f3c95a',to:'gold2',lift:16,thick:5,px:0,py:0,y:-236});
 bal.add(S.paper('M-18 -250 L18 -250 L30 -40 L-30 -40Z',{color:'#e9b948',to:'#b97f1c',lift:14,thick:5}),S.paper('M-190 0 C-170 -52 -70 -58 0 -58 C70 -58 170 -52 190 0Z',{color:'#f0c251',to:'#b97f1c',lift:16,thick:6}));
 const cups=[-1,1].map(d=>{const q=S.group({x:d*ARM,y:-236}),s=S.group({y:-54,s:SS});s.add(S.paper(G.rrect(-6,-164,12,164,6),{color:'#eef3f8',to:'#a9b8c9',lift:6,thick:1}),S.paper('M-30 -204 L30 -204 L14 -150 L-14 -150Z',{color:'steel',to:'#93a5ba',lift:8,thick:3}),S.paper(G.add(G.rect(-15,-640,30,182),G.rrect(-58,-666,116,28,10)),{color:'steel',to:'#a9b8c9',lift:6,thick:3}),sleeve());
  q.add(s,S.paper(G.rect(-9,-46,18,46),{color:'#e9b948',to:'#b97f1c',lift:8,thick:3}),S.paper('M-124 -112 L124 -112 C112 -62 52 -42 0 -42 C-52 -42 -112 -62 -124 -112Z',{color:'#4b8ad0',to:'#2a5799',lift:14,thick:5}));s.show(tb+.62);q.syr=s;return q});
 bal.add(...cups,beam,S.paper(G.ellipse(0,-244,30),{color:'enamel',to:'tan',lift:10,thick:4}));
 bal.from(tb+.02,{y:'+=560'},.55,'soft');
 // the whole small trial, one figure per patient: 16 and 16
 const PB=['steel','#e9d9b6'].map((c,i)=>sheet(D.person,{color:c,to:mix(c,'navy2',.2),lift:6,thick:8,res:.45,seed:120+i})),crew=[];
 [-1,1].forEach((d,j)=>{for(let i=0;i<16;i++){const q=S.paper(D.person,{x:540+d*302+(i%8-3.5)*41,y:1140+Math.floor(i/8)*60,s:.18,z:12,lift:6,px:0,py:0});q.bake=()=>PB[0];q.from(tb+.42+i*.024+j*.05,{s:0,y:'+=40'},.35,'back').sway({y:2,rot:2,period:2.2,phase:i*.13});crew.push(q)}const l=S.text('16 patients',{x:540+d*302,y:1270,size:44,z:12}).from(tb+.7+j*.05,{a:0,y:'+=24'},.35,'soft');crew.push(l)});S.sfx(tb+.45,'pop',.5);
 [big1,big2].forEach((q,i)=>{q.sw=null;q.to(tb+.02,{x:540+(i?1:-1)*ARM,y:ty,s:SS,rot:0},.6,'io');q.hide(tb+.62)});S.sfx(tb+.6,'tap',.7);
 // rocks, then a slow uneasy sway around level: never a locked tie
 {const steps=[[tb+.62,-5.5,.28],[tb+.9,4.4,.34],[tb+1.24,-2.8,.36],[tb+1.6,1.7,.4],[tb+2,-1.2,.5],[tb+2.5,.8,.6]];for(const[t,deg,d]of steps){const r=deg*Math.PI/180;beam.to(t,{rot:deg},d,'sine');cups.forEach((q,i)=>{const k=i?1:-1;q.to(t,{y:-236+k*ARM*Math.sin(r)},d,'sine')})}}

 // ================= b5: the pooled result stands between the two trials =================
 // Ice blocks show points less pain on one zero line, U px per point. Left = b3's gap, 3.33 - 0.47. Right = b4's level balance, which has no height to read.
 const t5=B.b5.t0-.15,U=146,B5=1204,XL=212,XR=868,at1=at('b5','one')-.14;
 crew.forEach((q,i)=>q.exit(t5-.12+(i%8)*.012,{y:'+=260',a:0},.32));S.sfx(t5,'whoosh',.4);
 bal.to(t5,{x:XR,y:B5,s:.33},.75,'io');
 const shelf=S.paper(G.rrect(-456,0,930,30,8),{x:540,y:B5,z:20,color:'enamel',to:'tan',lift:18,thick:6,rough:.8}).from(t5+.02,{y:'+=300',a:0},.55,'soft');
 const iceBar=(v,w,x,z)=>{const h=v*U,dx=36,dy=-28,g=S.group({x,y:B5,z}),r=rng(Math.round(v*100));g.add(
   S.paper([[[w/2,-h],[w/2+dx,-h+dy],[w/2+dx,dy*.4],[w/2,0]]],{color:'#5a9be6',to:ICE.dark,lift:16,thick:3,rough:.5}),
   S.paper([[[-w/2,-h],[-w/2+dx,-h+dy],[w/2+dx,-h+dy],[w/2,-h]]],{color:'#ffffff',to:ICE.pale,lift:2,thick:1,rough:.5}),
   S.paper(G.rect(-w/2,-h,w,h),{color:'#c9e4ff',to:'#5f9fe6',lift:3,thick:3,rough:.6,paint:c=>{c.fillStyle='rgba(255,255,255,.42)';for(const[a,b]of[[.12,.2],[.4,.06]]){const X=-w/2+a*w;line(c,[[X,-h],[X+b*w,-h],[X+b*w-w*.5,h>250?-h*.35:0],[X-w*.5,h>250?-h*.35:0]],true);c.fill()}
     c.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<v*6;i++){c.beginPath();c.arc(-w/2+w*(.1+.8*r()),-h*(.06+.86*r()),3+r()*6,0,7);c.fill()}
     c.strokeStyle='rgba(30,72,140,.4)';c.lineWidth=4;c.setLineDash([12,10]);for(let k=1;k<v-.2;k++){c.beginPath();c.moveTo(-w/2,-k*U);c.lineTo(w/2,-k*U);c.stroke()}c.setLineDash([]);c.strokeStyle='#ffffff';c.lineWidth=12;c.strokeRect(-w/2,-h,w,h)}}));return g};
 const big5=iceBar(3.33-.47,210,XL,24);big5.from(t5+.2,{sy:.02},.75,'back').sway({rot:.35,period:5});S.sfx(t5+.3,'slide',.6);
 const ax5=S.dyn(c=>{c.fillStyle=PAL.enamel;c.textAlign='right';c.textBaseline='alphabetic';c.font=font(38,700);for(const v of[0,1,2,3])c.fillText(v,72,B5-v*U+13);c.strokeStyle='rgba(207,223,245,.45)';c.lineWidth=3;c.setLineDash([4,9]);for(const v of[1,2,3]){c.beginPath();c.moveTo(82,B5-v*U);c.lineTo(v===1?640:370,B5-v*U);c.stroke()}c.setLineDash([]);c.textAlign='left';c.font=font(34,600);c.globalAlpha*=.85;c.fillText('Points',50,B5-3*U-46)},{z:18});ax5.from(t5+.5,{a:0},.35,'out');
 const lab5=(s,x,t,color)=>S.tag(s,{x,y:1272,size:37,color,z:46}).from(t,{s:.6,a:0},.35,'back'),l5=[lab5('302 molars',XL+4,t5+.55,'enamel'),lab5('16 vs 16',XR,t5+.75,'enamel')];
 // nine study cards fan open in the empty place between them, close, and press into one block
 const ma=at('b5','2021')+.05,tc5=at('b5','in')-.16,cards=[];
 for(let i=0;i<9;i++){const an=(i-4)*9.5,W0=150,H0=196,A=an*Math.PI/180;
  const q=S.paper(G.rrect(-W0/2,-H0/2,W0,H0,10),{x:540+Math.sin(A)*300,y:1172-Math.cos(A)*300,rot:an,z:30+i,color:'enamel',to:'tan',lift:14,thick:4,px:0,py:0,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-W0/2,-H0/2,W0,34);c.save();c.translate(-36,-16);c.scale(.52,.52);c.fillStyle='#3f8fdf';const P=flakeShape(46)[0];line(c,P,true);c.fill();c.restore();c.fillStyle='rgba(42,84,160,.42)';[[2,-38,58],[2,-18,50],[2,2,58],[-60,32,120],[-60,54,104],[-60,76,114]].forEach(([x,y,w])=>c.fillRect(x,y,w,9))}});
  q.from(ma+i*.085,{x:'+='+(i%2?760:-760),y:'-='+(120+i*14),rot:(i%2?1:-1)*70},.6,'soft');
  q.to(tc5+Math.abs(i-4)*.02,{x:540+(i-4)*2,y:884-(i-4)*2,rot:(i-4)*1.2},.42,'io').to(at('b5','between')+.08,{y:'-=34'},.2,'out').to(at1-.32,{y:B5-1.08*U*.5,s:.62,rot:0},.32,'in');q.t1=at1+.03;cards.push(q)}
 S.sfx(ma,'flip',.6);S.sfx(ma+.4,'flip',.5);S.sfx(tc5,'slide',.5);S.sfx(at1,'thud',.7);
 const slab=iceBar(1.08,236,532,34);slab.from(at1,{sy:.05,sx:1.25},.6,'spring');chips(at1,540,B5-60,120,50,10,88,36);l5.push(lab5('9 trials',540,at1+.12,'yellow'));
 const o1=S.text('1  point',{x:566,y:882,size:114,ls:-.012,color:'yellow',z:44}).from(at1+.06,{y:'+=130',a:0,s:.6},.5,'back'),o2=S.text('less pain, of 10',{x:562,y:968,size:44,z:44}).from(at('b5','less')-.1,{y:'+=26',a:0},.35,'soft');
 const s24=sun('24 h',{x:235,y:960,r:72,z:10,size:47});s24.from(at('b5','the')-.2,{a:1},.02).to(at('b5','the')-.2,{y:722},.62,'out').to(at('b5','the')-.12,{x:562},.8,'soft');S.sfx(at('b5','the'),'whoosh',.35);
 const lc=S.tag('Low certainty',{x:552,y:B5-72,size:40,color:'enamel',z:48}).from(at('b5','low')-.08,{s:.6,a:0},.35,'back');S.sfx(at('b5','low'),'tap',.6);
 slab.to(at('b5','low')-.05,{a:.6},.4,'io');{let t=at('b5','low')-.05;for(const[r,d]of[[-5,.16],[4.4,.2],[-3.6,.2],[2.8,.22],[-2,.24],[1,.26]]){slab.to(t,{rot:r},d,'sine');lc.to(t+.05,{rot:-r*.7},d,'sine');t+=d}}

 // ---------- jaw section with my own teeth ----------
 // xs = tooth centres, step = spacing, ph = .5 when a tooth sits at X=0, else 0
 const jaw=({x,y,s,z=0,xs,step,ph,make,seed=4})=>{const g=S.group({x,y,s,z}),p={teeth:[]},ww=940,spots=hollows(rng(seed),300,-ww,52,2*ww,520,6,24),u=X=>Math.abs((((X/step+ph)%1)+1)%1-.5)*2,cr=[],gp=[];
  for(let X=-ww;X<=ww;X+=20)cr.push([X,30-34*Math.pow(u(X),2.2)]);
  p.bone=S.paper([[...cr,[ww,700],[-ww,700]]],{color:'bone',to:mix('bone','marrow',.35),lift:16,thick:4,res:1.1,paint:c=>{digHollows(c,spots)}});g.add(p.bone);
  for(const X of xs)g.add(S.paper([G.offset(G.svg(D.lowerMolar),9)[0].map(([a,b])=>[a+X,Math.max(b,26)])],{color:'pdl',lift:0,thick:0,rim:0,rough:.6,shadow:0}));
  for(let X=-ww;X<=ww;X+=12)gp.push([X,-34-150*Math.pow(u(X),3.2)]);for(let X=ww;X>=-ww;X-=12)gp.push([X,64+10*Math.sin(X/60)-14*u(X)]);
  const teeth=xs.map((X,i)=>{const t=make(i);t.k.x=[{t:-1e9,d:0,a:X,b:X,e:E.lin}];return t});
  // inflamed halos belong to the bone, so they go in before the gum
  teeth.forEach((t,i)=>{[...(t.parts.halo||[]),...(t.parts.pang||[])].forEach(h=>{t.kids=t.kids.filter(q=>q!==h);h.parent=null;const w=S.group({x:xs[i]});w.add(h);g.add(w)})});
  p.gum=S.paper([gp],{color:'gum',to:mix('gum','pulp',.22),lift:12,thick:4,res:1.1});g.add(p.gum);teeth.forEach(t=>{g.add(t);p.teeth.push(t)});g.parts=p;return g};

 // ================= b6: same ice, two diagnoses =================
 const t6=B.b6.t0-.18;
 [slab,big5,o1,o2,lc,ax5,...l5].forEach((q,i)=>q.exit(t6-.06+(i%4)*.02,{a:0,y:'+=90'},.26));bal.exit(t6-.1,{y:'+=260',a:0},.24);s24.exit(t6-.1,{y:'+=160',a:0},.24);
 // the shelf stands up and becomes the divider
 shelf.to(t6,{rot:90,y:950,sy:.42},.62,'back');
 const J6=jaw({x:540,y:712,s:1.2,xs:[-225,225],step:450,ph:0,seed:9,make:i=>molar({halo:!i,haloR:66})});J6.from(t6+.05,{y:'+=900'},.85,'soft');S.sfx(t6+.1,'slide',.6);
 const dv=shelf;
 const [ta,tn]=J6.parts.teeth;
 const pane=(seed)=>{const w=200,p=chaikin([[-w,-190],[-w+34,-262],[w-40,-270],[w-4,-196],[w,250],[w-40,402],[-w+36,408],[-w-4,300]],.05),s=[p];return vellum(s,{color:'#c8e4ff',to:'#5da6f0',thick:1,tex:.35,seed,paint:c=>{line(c,p,true);c.strokeStyle='#fff';c.lineWidth=18;c.lineJoin='round';c.stroke()}},c=>{c.fillStyle='rgba(0,0,0,.36)';c.fillRect(-300,-300,600,760);c.save();line(c,p,true);c.clip();const q=(P,a)=>{line(c,P,true);c.fillStyle=`rgba(0,0,0,${a})`;c.fill()};q([[-90,-280],[-30,-280],[-190,60],[-250,60]],.4);q([[-6,-280],[12,-280],[-148,60],[-166,60]],.4);q([[150,120],[184,120],[96,400],[62,400]],.34);q([[212,300],[212,400],[120,400]],.35);const r=rng(seed);for(let i=0;i<16;i++){c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.arc(-180+r()*360,-160+r()*520,3+r()*7,0,7);c.fill()}line(c,p,true);c.strokeStyle='rgba(0,0,0,.24)';c.lineWidth=52;c.stroke();c.strokeStyle='rgba(0,0,0,.95)';c.lineWidth=14;c.stroke();c.restore()})};
 const p1=pane(51),p2=pane(52);ta.add(p1);tn.add(p2);
 const le=at('b6','less')-.35,no=at('b6','not')-.35;
 ta.parts.halo.concat(ta.parts.glow).forEach((q,i)=>i<2?q.to(at('b6','diagnosis')+.3,{s:1.22},.25,'out').to(at('b6','diagnosis')+.6,{s:1},.45,'io'):0);
 // each pane peeks in from above, hangs, then drops on its word
 [[p1,at('b6','2022')-.1,le],[p2,at('b6','periodontitis')+.55,no]].forEach(([p,a,b],i)=>{p.k.y=[{t:-1e9,d:0,a:-1000,b:-1000,e:E.lin}];p.show(a).to(a,{y:-455},.5,'soft').to(a,{rot:i?4:-4},.4,'out').to(a+.4,{rot:i?-2:2},.5,'sine').to(b,{y:0,rot:0},.55,'bounce')});
 [le,no].forEach((t,i)=>J6.to(t+.2,{y:720},.06,'out').to(t+.26,{y:712},.3,'back'));
 ta.throb(B.b6.t0+.35,le+.2,1,.86);ta.throb(at('b6','symptomatic'),B.b7.t0-.5,.34,1.1);S.sfx(le+.25,'thud',.7);S.sfx(no+.25,'thud',.7);
 ta.parts.wet.to(le+.2,{wipe:1},.7,'sine');tn.parts.wet.to(no+.2,{wipe:1},.7,'sine');
 ta.calm(at('b6','less')+.1,.35,1.4);
 const lab=(s,x,t)=>S.tag(s,{x,y:1272,size:38,color:'enamel',z:48}).from(t-.08,{y:'+=40',a:0},.4,'back');
 const la=lab('Symptomatic\napical periodontitis',270,at('b6','diagnosis')+.5),ln=lab('Normal\nperiapical tissue',810,at('b6','matter')+.05);
 [[la,at('b6','symptomatic')],[ln,at('b6','normal')]].forEach(([q,t])=>q.to(t-.05,{s:1.1},.18,'out').to(t+.15,{s:1},.35,'back'));
 const chip=(X,Y,t,kind)=>{const q=S.paper(G.ellipse(0,0,50),{x:X,y:Y,z:46,color:kind?'enamel':'yellow',to:kind?'tan':'gold2',lift:14,thick:5,px:0,py:0,paint:c=>{c.fillStyle=PAL.night;if(kind){c.fillRect(-25,-17,50,12);c.fillRect(-25,7,50,12)}else{line(c,[[-9,-30],[9,-30],[9,2],[27,2],[0,32],[-27,2],[-9,2]],true);c.fill()}}});q.from(t,{s:0},.4,'back');S.sfx(t,'pop',.5);return q};
 const c1=chip(270,960,at('b6','pain')+.1,0),c2=chip(810,960,at('b6','tissue')-.1,1);
 {const p=at('b6','periodontitis');c1.to(p-.05,{y:984},.22,'out').to(p+.2,{y:960},.4,'io');ta.parts.halo.forEach(q=>q.to(p-.05,{s:.62},.5,'io'))}
 S.cam.to(at('b6','a')-.2,{s:1.03,y:14},2.6,'sine').to(B.b7.t0-.3,{s:1,x:0,y:0},.6,'io');

 // ================= b7: the suns pass, the ice goes =================
 const t7=B.b7.t0-.2;
 [dv,la,ln,c1,c2].forEach((q,i)=>q.exit(t7-.1+i*.02,{a:0,y:'+=80'},.25));J6.exit(t7,{y:'+=900'},.45);
 const H7=S.group({x:270,y:712,s:1.2,z:0}).show(t7),h7=molar({pulp:'orange',rinse:null,filled:true,haloR:50}),b7=iceBlock();
 const puddle=S.paper(G.blob(0,0,330,34,{seed:8,amp:.10}),{x:512,y:1300,z:-10,color:'#bfe1ff',to:'#4d8fd8',lift:4,thick:3,px:0,py:0,paint:c=>{c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-120,-10,90,6,0,0,7);c.fill();c.beginPath();c.ellipse(60,8,50,4,0,0,7);c.fill()}});
 H7.add(b7.back,h7,b7.side,b7.top,b7.front);h7.calm(-5,.35,.01);
 H7.to(t7,{x:508,y:970,s:.86},.65,'soft');
 [[b7.back,-160,0],[b7.side,190,30],[b7.top,0,-190],[b7.front,-190,0]].forEach(([q,x,y],i)=>q.from(t7+.16+i*.03,{a:0,x:'+='+x,y:'+='+y,rot:x/14},.4,'back'));S.sfx(t7+.45,'thud',.5);
 const d1=B.b7.t0-.15,two=at('b7','two')-.12,PD=(two-d1)/2,m7=(t,m,d)=>[b7.back,b7.side,b7.top,b7.front].forEach(q=>q.to(t,{m},d,'sine'));
 m7(d1+.45,.75,PD-.35);m7(d1+PD+.1,1.95,PD-.15);m7(two-.05,3,.4);
 [b7.back,b7.side,b7.top,b7.front].forEach(q=>q.exit(two+.3,{y:'+=26',a:0},.22));H7.to(two+.36,{y:'+=44'},.42,'bounce');
 puddle.from(d1+.6,{sx:.25,a:0},.4,'out').to(-9,{sx:.55,sy:.7},0).to(d1+PD,{sx:.8,sy:.85},PD,'sine').to(two,{sx:1.1,sy:1.05},.6,'out').exit(B.b8.t0-.15,{y:'+=300'},.4);
 h7.calm(d1+PD,0,PD);h7.parts.halo.forEach(q=>q.to(d1+PD,{a:0},PD,'sine'));
 const pass=(n,t,hold)=>{const q=sun('Day '+n,{x:128,y:1420,r:106,size:60});q.from(t,{a:1},.02).to(t,{y:762},.42,'out');if(!hold)q.to(t+.4,{x:946},PD*.62,'io').exit(t+PD-.34,{y:1440},.42,'in');return q};
 pass(1,d1);pass(2,d1+PD);const day3=pass(3,two-.1,true);S.sfx(d1+.1,'whoosh',.35);S.sfx(d1+PD+.1,'whoosh',.35);S.sfx(two+.3,'drop',.7);
 [[-190,.3],[40,.75],[150,1.2],[-90,1.7],[190,2.1],[-20,2.5]].forEach(([X,d],i)=>{const q=S.paper(G.tf(G.svg(D.drop),{s:.12}),{x:508+X*.8,y:1200+(i%3)*24,color:'#eaf5ff',to:ICE.deep,z:8,lift:4,thick:1,rough:.3});q.from(d1+d,{s:0},.25,'out').exit(d1+d+.25,{y:1300},.28,'in')});

 // night falls between the suns
 {const r=rng(5),st=[...Array(26)].map(()=>[r()*1080,630+r()*470,2+r()*3,r()*6.28]);S.dyn((c,t)=>{let a=0;for(const m of[d1+PD-.02,two-.02])a=Math.max(a,1-Math.abs(t-m)/.52);if(a<=0)return;a=E.sine(clamp(a));const g=c.createLinearGradient(0,600,0,760);g.addColorStop(0,'rgba(6,11,30,0)');g.addColorStop(1,'rgba(6,11,30,.72)');c.globalAlpha=a;c.fillStyle=g;c.fillRect(-300,600,1700,900);c.fillStyle='#f4ecdc';for(const[x,y,q,p]of st){c.globalAlpha=a*(.55+.35*Math.sin(t*5+p));c.beginPath();c.arc(x,y,q,0,7);c.fill()}},{z:-420})}

 // ================= b8: into the bone at one root tip =================
 const t8=B.b8.t0-.22,MK=2.7,MX=753,MY8=20,big=d=>G.tf(G.svg(d),{s:MK});
 day3.exit(t8,{y:'+=500'},.4);H7.hide(t8);
 const M=S.group({x:508,y:1014,s:.86/MK,z:4}).show(t8);
 const TP=[-105*MK,324*MK],bone8=S.paper([[...G.hill(430,{amp:22,seed:6,waves:2.4,x0:-120,x1:1200})[0].slice(0,-2),[1200,1470],[-120,1470]]],{color:'bone',to:mix('bone','marrow',.45),lift:18,thick:5,res:1,z:3,paint:c=>{digHollows(c,hollows(rng(14),150,-120,470,1320,980,17,60))}});
 const lr=S.paper(G.blob(TP[0],TP[1]+58,186,170,{seed:7,amp:.10}),{color:'#d9605f',to:'#a83a40',lift:4,thick:2}),ld=S.paper(G.blob(TP[0],TP[1]+58,152,138,{seed:7,amp:.12}),{color:'#5b2f2a',to:'#2c1518',lift:0,thick:0,rim:-1}).sway({rot:1.5,period:5});
 const pd=S.paper(G.offset(big(OPEN),16),{color:'pdl',lift:0,thick:0,rim:0,shadow:0,rough:1});
 M.add(lr,ld,pd,S.paper(big(OPEN),{color:'enamel',to:mix('enamel','dentin',.28),lift:12,thick:6,paint:c=>{c.fillStyle=mix('dentin','marrow',.42);c.beginPath();c.moveTo(-260*MK,-34*MK);c.quadraticCurveTo(0,-90*MK,260*MK,-34*MK);c.lineTo(260*MK,420*MK);c.lineTo(-260*MK,420*MK);c.fill()}}),S.paper(big(OPEND),{color:'dentin',to:mix('dentin','marrow',.3),lift:3,thick:0,rim:-1}),S.paper(big(PULPO),{color:'orange',to:'#c96a2c',lift:2,thick:0,rim:-1}),S.paper(big(REST),{color:'#fbf8f0',to:'#e2dccd',lift:2,thick:0,rim:-1}));pd.from(t8+.3,{a:0},.25,'out');
 bone8.from(t8,{y:'+=1000'},.8,'io');[lr,ld].forEach(q=>q.from(t8+.55,{s:.3,a:0},.6,'back'));
 M.to(t8,{x:MX,y:MY8,s:1},.95,'io');S.sfx(t8+.1,'whoosh',.6);
 const he=at('b8','healing')-.3,FX=486,FY=1000,film=S.group({x:FX,y:FY,z:50,rot:-3});
 film.add(S.paper(G.rrect(-300,-256,600,512,34),{color:'#f3ead6',to:'#d9cba9',lift:26,thick:6}),S.paper(G.rrect(-262,-218,524,436,18),{color:'#141c30',to:'#22335a',lift:0,thick:0,rim:-1}));
 const dash=S.dyn((c,t)=>{c.strokeStyle='rgba(207,223,245,.85)';c.lineWidth=6;c.lineCap='round';c.setLineDash([20,17]);c.lineDashOffset=-t*16;c.beginPath();c.ellipse(0,12,168,144,0,0,7);c.stroke();c.setLineDash([])},{});film.add(dash);dash.from(he+.55,{a:0},.3,'out');
 const qm=S.text('?',{x:0,y:20,size:210,color:'yellow'});film.add(qm);qm.from(at('b8','untested')-.1,{s:0},.45,'back');S.sfx(at('b8','untested'),'pop',.6);
 [[-292,-236,-42],[292,-236,42],[-292,236,42],[292,236,-42]].forEach(([X,Y,r],i)=>{const q=S.paper(G.rect(-62,-19,124,38),{x:X,y:Y,rot:r,color:'#f4cf6a',to:'gold2',lift:5,thick:1,a:.93,px:0,py:0});film.add(q);q.from(he+.5+i*.07,{s:2,a:0},.2,'out')});
 film.from(he,{x:'+=900',rot:22},.6,'soft');S.sfx(he+.1,'slide',.7);S.sfx(he+.55,'tap',.5);

 // ================= b9: take-home =================
 const t9=B.b9.t0-.2,JX=540,JY=986,JS=.85;
 film.exit(t9-.12,{x:'-=900',rot:-24},.4);
 const J9=jaw({x:MX,y:MY8,s:MK,z:4,xs:[-398,0,398],step:398,ph:.5,seed:4,make:i=>i===1?molar({haloR:66}):K.tooth(S,{pulp:mix('pulp','dentin',.32),x:0,y:0})});
 J9.from(t9,{a:0},.22,'out').to(t9,{x:JX,y:JY,s:JS},.95,'io');M.to(t9,{x:JX,y:JY,s:JS/MK},.95,'io');M.t1=t9+.24;bone8.t1=t9+.24;S.sfx(t9+.05,'whoosh',.5);
  const s9=sun('',{x:356,y:1000,r:104,z:-60});s9.from(t9+.7,{a:1},.02).to(t9+.7,{y:762},1,'soft');
 const m9=J9.parts.teeth[1],sy9=syringe(true,{x:JX+8,y:JY-92,s:.43,rot:27,z:30,nl:250});
 const cr9=at('b9','cold')-.45;sy9.from(cr9,{x:'+=340',y:'-=560',rot:52},.65,'soft').sway({rot:.8,period:4});S.sfx(cr9+.1,'slide',.5);
 sy9.press(at('b9','cold')+.05,1);m9.parts.wet.to(at('b9','cold')+.1,{wipe:1},.95,'sine');S.sfx(at('b9','rinse'),'drop',.5);
 const f9=frost(6);m9.add(f9);f9.from(at('b9','rinse')+.1,{s:.92,a:0},.8,'out');
 m9.parts.halo.forEach(q=>q.to(at('b9','teeth'),{s:1.25},.2,'out').to(at('b9','teeth')+.22,{s:1},.3,'io'));m9.calm(at('b9','hurt')-.05,.5,1);m9.throb(t9+.9,at('b9','hurt')-.1,1,.9);m9.throb(at('b9','hurt')+.7,S.dur,.32,1.15);
 const pill=K.pill(S,{x:186,y:1058,s:1.36,rot:-24,z:60});pill.from(at('b9','usual')-.12,{y:'-=900',rot:-150},.62,'bounce').sway({rot:1.2,y:3,period:4.4});S.sfx(at('b9','pain')+.02,'thud',.8);
 S.cam.to(at('b9','for'),{s:1.045,x:-10,y:14},4.2,'sine');

 S.coverAt=B.b1.t1+.05;S.coverCam={s:1.03,x:-34,y:72};
};
