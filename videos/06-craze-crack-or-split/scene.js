// Craze, crack or split: one lower molar seen from its neighbour's side (facial left, lingual right),
// so a front-to-back crack shows as a line down the middle. A lamp, a wedge and a probe each act on it.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font,noise1})=>{
 const at=S.at.bind(S),B=S.B;

 // ---------- tooth outlines, in tooth coordinates: cusp tips -354, neck -55, root tip 341 ----------
 const CROWN='C-176 -76 -214 -104 -212 -146 C-210 -196 -190 -250 -170 -290 C-156 -322 -134 -342 -108 -343 C-74 -343 -48 -300 0 -288 C46 -300 74 -350 110 -352 C138 -352 160 -328 172 -294 C192 -244 206 -200 204 -158 C202 -110 172 -82 148 -55',
  CORE='C-164 -84 -178 -110 -176 -146 C-174 -190 -160 -232 -146 -262 C-134 -284 -120 -294 -104 -294 C-76 -294 -46 -256 0 -246 C44 -256 76 -300 106 -302 C126 -300 140 -284 150 -262 C164 -226 172 -190 170 -156 C168 -116 160 -86 148 -55',
  ROOT='C162 20 158 110 134 190 C112 258 72 322 27 338 C10 343 -10 343 -27 338 C-72 322 -114 258 -136 190 C-160 110 -164 20 -150 -55Z',
  SIL=G.svg('M-150 -55 '+CROWN+' '+ROOT),BODY=G.svg('M-150 -55 '+CORE+' '+ROOT),
  CAP=G.svg('M-150 -55 '+CROWN+' C102 -80 52 -102 0 -104 C-52 -102 -102 -80 -150 -55Z'),
  // chamber with two horns, and the facial and lingual canals either side of the midline
  PULP=G.svg('M-92 -104 C-100 -140 -104 -176 -90 -206 C-74 -196 -62 -168 -40 -160 C-14 -153 16 -153 40 -161 C62 -170 74 -200 90 -212 C104 -180 100 -140 92 -104 C92 -70 96 -30 92 20 C88 110 66 220 34 322 C28 300 32 230 40 160 C46 100 50 40 44 -20 C40 -52 24 -64 0 -65 C-24 -64 -40 -52 -44 -20 C-50 40 -46 100 -40 160 C-32 230 -28 300 -34 322 C-66 220 -88 110 -92 20 C-96 -30 -92 -70 -92 -104Z'),
  GPL=G.svg('M-93 -40 C-94 -10 -93 0 -92 20 C-88 110 -66 220 -34 322 C-28 300 -32 230 -40 160 C-46 100 -50 40 -44 -20 C-43 -32 -40 -40 -36 -46 C-54 -36 -74 -36 -93 -40Z'),
  GPR=GPL.map(p=>p.map(([x,y])=>[-x,y])),
  BASE=G.svg('M-92 -104 C-100 -140 -104 -176 -90 -206 C-74 -196 -62 -168 -40 -160 C-14 -153 16 -153 40 -161 C62 -170 74 -200 90 -212 C104 -180 100 -140 92 -104 L93 -40 C74 -36 54 -36 36 -46 C26 -62 14 -65 0 -65 C-14 -65 -26 -62 -36 -46 C-54 -36 -74 -36 -93 -40Z');
 // the one jagged midline every crack, gap and light edge shares
 const MID=(()=>{const k=[[2,-400],[2,-288],[-12,-248],[11,-200],[-9,-146],[13,-104],[-10,-58],[8,-14],[-12,34],[11,86],[-7,136],[11,188],[-9,240],[7,292],[0,341],[0,420]],r=rng(21),o=[];for(let i=0;i<k.length-1;i++)for(let j=0;j<3;j++){const u=j/3;o.push([lerp(k[i][0],k[i+1][0],u)+(j?(r()-.5)*7:0),lerp(k[i][1],k[i+1][1],u)])}o.push(k[k.length-1]);return o})();
 const midX=y=>{for(let i=1;i<MID.length;i++)if(y<=MID[i][1]){const a=MID[i-1],b=MID[i];return lerp(a[0],b[0],clamp((y-a[1])/(b[1]-a[1])))}return 0};
 const midPts=(a,b)=>[[midX(a),a],...MID.filter(p=>p[1]>a+2&&p[1]<b-2),[midX(b),b]];
 // cut a closed outline along the midline; side -1 facial (left), 1 lingual (right)
 const half=(sh,side)=>{const p=sh[0],n=p.length,s=p.map(q=>side*(q[0]-midX(q[1]))-.01),pv=i=>(i-1+n)%n,cr=(i,j)=>lerp(p[i][1],p[j][1],s[i]/(s[i]-s[j]));let i=p.findIndex((_,k)=>s[k]>0&&s[pv(k)]<=0);const yi=cr(pv(i),i),o=[];while(s[i]>0){o.push(p[i]);i=(i+1)%n}const yo=cr(pv(i),i),m=midPts(Math.min(yi,yo),Math.max(yi,yo));return[[...o,...(yo>yi?m.reverse():m)]]};
 // a crack: ribbon along the midline that narrows as it goes
 const rib=(a,b,w0,w1)=>{const m=midPts(a,b),L=[],R=[];m.forEach(([x,y],i)=>{const h=lerp(w0,w1,i/(m.length-1))/2*(i%2?1.2:.85);L.push([x-h,y]);R.unshift([x+h,y])});return[[...L,...R]]};
 const trace=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const line=(c,pts)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
 const SILL=half(SIL,-1),SILR=half(SIL,1),CAPL=half(CAP,-1),CAPR=half(CAP,1),BODL=half(BODY,-1),BODR=half(BODY,1),PULL=half(PULP,-1),PULR=half(PULP,1);

 // ---------- printed detail ----------
 const capPaint=c=>{ // marginal ridge with the cusps behind it, soft form shading
  c.fillStyle='rgba(150,112,58,.18)';c.beginPath();c.moveTo(-200,-306);c.quadraticCurveTo(-120,-292,-62,-262);c.quadraticCurveTo(0,-238,62,-264);c.quadraticCurveTo(120,-296,200,-312);c.lineTo(200,-380);c.lineTo(-200,-380);c.fill();
  c.strokeStyle='rgba(128,90,44,.34)';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-158,-302);c.quadraticCurveTo(-112,-288,-62,-262);c.quadraticCurveTo(0,-238,62,-264);c.quadraticCurveTo(116,-292,158,-306);c.stroke();
  let g=c.createLinearGradient(0,-150,0,-50);g.addColorStop(0,'rgba(214,170,98,0)');g.addColorStop(1,'rgba(206,158,84,.42)');c.fillStyle=g;c.fillRect(-230,-150,460,110)};
 const bodyPaint=(gp)=>c=>{let g=c.createLinearGradient(-170,0,170,0);g.addColorStop(0,'rgba(140,92,40,.26)');g.addColorStop(.25,'rgba(255,240,205,.16)');g.addColorStop(.7,'rgba(255,240,205,0)');g.addColorStop(1,'rgba(120,76,32,.30)');c.fillStyle=g;c.fillRect(-230,-320,460,680);
  trace(c,PULP);c.fillStyle=gp?'rgba(120,70,40,.5)':'rgba(196,84,66,.46)';c.fill();c.strokeStyle='rgba(130,62,44,.35)';c.lineWidth=4;c.stroke()};

 // ---------- jaw in cross-section: thin plates at the crest, a wide shelf on the facial side ----------
 const RIDGE='M-198 44 C-180 20 -164 26 -150 62 L150 62 C164 26 182 18 200 42 C240 92 266 170 292 262 C312 336 334 440 342 640 L-700 640 C-680 520 -590 380 -470 280 C-370 200 -262 128 -198 44Z',
  FRONT='M-198 44 C-170 14 -90 4 0 8 C90 4 170 12 200 42 C240 92 266 170 292 262 C312 336 334 440 342 640 L-700 640 C-680 520 -590 380 -470 280 C-370 200 -262 128 -198 44Z',
  GUML='M-146 -74 C-166 -78 -182 -62 -194 -38 C-222 18 -284 88 -386 160 C-520 250 -650 370 -740 560 L-740 660 L-690 660 C-660 520 -580 380 -462 284 C-362 204 -256 132 -194 48 C-180 26 -160 22 -146 40Z',
  GUMR='M146 -74 C166 -78 184 -62 196 -36 C230 22 280 110 312 214 C338 300 360 440 372 660 L334 660 C328 440 306 340 286 264 C260 172 236 98 196 46 C180 24 160 22 146 40Z',
  GUMF='M-194 -38 C-182 -62 -166 -80 -142 -76 C-96 -56 -50 -36 0 -36 C50 -36 96 -56 142 -76 C166 -80 184 -62 196 -36 C213 -7 234 30 254 70 C190 106 90 94 0 98 C-90 102 -186 112 -262 55 C-230 21 -208 -10 -194 -38Z';
 const spots=(sd,n=300)=>{const r=rng(sd),a=[...Array(n)].map(()=>[r()*1050-690,70+r()*540,5+r()*11,r()]);return c=>{for(const[X,Y,R,k]of a){c.fillStyle=k>.5?'rgba(176,132,74,.8)':'rgba(196,154,94,.7)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.32)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}}};
 const bonePaint=(d,sd)=>{const f=spots(sd),sh=G.svg(d);return c=>{f(c);trace(c,sh);c.strokeStyle=mix('bone','cream',.5);c.lineWidth=34;c.stroke();c.strokeStyle='rgba(140,98,50,.3)';c.lineWidth=3;trace(c,G.offset(sh,-18));c.stroke()}};

 // ---------- light inside the tooth ----------
 const lit=(c,sh,k,reach=470)=>{if(k<=.01)return;c.save();trace(c,sh);c.clip();const a=c.globalAlpha;c.globalAlpha=a*k;c.globalCompositeOperation='multiply';let g=c.createRadialGradient(-215,-190,10,-215,-190,reach);g.addColorStop(0,'#ffd257');g.addColorStop(.5,'#ffbe3e');g.addColorStop(.74,'#ffd27c');g.addColorStop(1,'#fff');c.fillStyle=g;c.fillRect(-260,-380,520,760);c.globalCompositeOperation='screen';g=c.createRadialGradient(-215,-190,0,-215,-190,reach*.62);g.addColorStop(0,'rgba(255,240,180,.75)');g.addColorStop(.45,'rgba(255,196,70,.30)');g.addColorStop(1,'rgba(255,180,50,0)');c.fillStyle=g;c.fillRect(-260,-380,520,760);c.restore()};
 const dark=(c,sh,k)=>{if(k<=.01)return;c.save();trace(c,sh);c.clip();c.globalAlpha*=k;const g=c.createLinearGradient(0,-360,0,345);g.addColorStop(0,'rgba(26,37,82,.80)');g.addColorStop(.55,'rgba(24,34,76,.74)');g.addColorStop(1,'rgba(22,28,60,.52)');c.fillStyle=g;c.fillRect(-260,-380,520,760);c.restore()};
 // light piling up where it is stopped
 const rimLight=(c,k,y0=-280,y1=150)=>{if(k<=.01)return;c.save();c.globalCompositeOperation='screen';c.lineJoin='round';const m=midPts(y0,y1).map(([x,y])=>[x-7,y]);for(const[w,a]of[[60,.05],[48,.06],[37,.07],[28,.09],[20,.12],[13,.18],[7,.34],[3.5,.6]]){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,`rgba(255,222,120,${a*k})`);g.addColorStop(.5,`rgba(255,222,120,${a*k})`);g.addColorStop(1,'rgba(255,200,90,0)');c.lineWidth=w;c.strokeStyle=g;line(c,m)}c.restore()};
 const P=(n,p,t)=>n.get(p,t);

 // ---------- the hero ----------
 const hero=(o={})=>{const g=S.group({x:540,y:985,s:.97,z:0,...o}),h={g};
  h.jaw=S.group();g.add(h.jaw);
  h.bone=S.paper(RIDGE,{color:'bone',to:mix('bone','marrow',.4),lift:16,thick:4,res:1,paint:bonePaint(RIDGE,5)});
  const sock=(d,y0)=>[G.offset(SIL,d)[0].filter(q=>q[1]>y0)];
  h.socket=S.paper(sock(13,22),{color:'pdl',lift:0,thick:0,rim:0,shadow:0,rough:.6});h.wide=S.paper(sock(40,30),{color:'pdl',lift:0,thick:0,rim:0,shadow:0,rough:.6,a:0});
  h.far=S.paper('M-150 -34 C-90 -62 90 -62 150 -34 L150 70 L-150 70Z',{color:mix('gum','pdl',.42),to:mix('gum','pdl',.6),lift:0,thick:0,rim:0,shadow:0});
  h.gum=S.group();h.gum.add(...[GUML,GUMR].map(d=>S.paper(d,{color:'gum',to:mix('gum','pulp',.25),lift:10,thick:4,res:1})));
  h.jaw.add(h.bone,h.socket,h.wide,h.far,h.gum);
  // two broken halves, hidden until the wedge finds them
  h.halves=S.group({a:0});h.L=S.group({px:-26,py:330});h.R=S.group({px:26,py:330});
  for(const[q,bd,cp,pu,sl,d]of[[h.L,BODL,CAPL,PULL,SILL,-1],[h.R,BODR,CAPR,PULR,SILR,1]]){
   q.add(S.paper(G.tf(sl,{x:-d*9,y:4,sx:.985}),{color:mix('dentin','pdl',.5),to:mix('dentin','pdl',.72),lift:14,thick:3,rim:0,rough:.6}),
    S.paper(bd,{color:'dentin',to:mix('dentin','marrow',.35),lift:4,thick:2,rough:.5,paint:bodyPaint()}),
    S.paper(cp,{color:'enamel',edge:'#a98d62',to:mix('enamel','dentin',.22),lift:7,thick:5,rough:.5,paint:capPaint}));
   const l=S.dyn((c,t)=>d<0?lit(c,sl,P(l,'m',t)):dark(c,sl,P(l,'m',t)),{m:1});q.add(l);q.light=l}
  h.halves.add(h.L,h.R);g.add(h.halves);
  // the whole tooth
  h.whole=S.group();g.add(h.whole);
  h.body=S.paper(BODY,{color:'dentin',to:mix('dentin','marrow',.35),lift:14,thick:4,rough:.5,paint:bodyPaint()});
  h.gp=S.group();h.gp.add(S.paper(GPL,{color:'orange',to:mix('orange','rust',.25),lift:2,thick:1,rim:.6,rough:.4,dir:'up'}),S.paper(GPR,{color:'orange',to:mix('orange','rust',.25),lift:2,thick:1,rim:.6,rough:.4,dir:'up'}));
  for(const q of h.gp.kids)q.set(-9,{wipe:0});
  // light on the dentin: m floods past the midline, v is the shadow on the far half
  h.blight=S.dyn((c,t)=>{const k=P(h.blight,'lift',t),m=P(h.blight,'m',t),re=lerp(470,640,m);if(m>.99)lit(c,BODY,k,re);else{lit(c,BODL,k,re);if(m>0){c.save();c.beginPath();c.rect(-30,-400,lerp(0,250,m),800);c.clip();lit(c,BODR,k,re);c.restore()}}dark(c,BODR,P(h.blight,'v',t))},{lift:0});
  const along=(a,b)=>midPts(a,b).filter((_,i)=>i%2==0||i<2);
  // deep crack in the dentin: glow, pale torn edge, black core
  h.hot=S.dyn((c,t)=>{const v=P(h.crack,'reveal',t),q=P(h.hot,'m',t);if(v<=0||q<=0)return;const m=midPts(-248,300);c.lineCap=c.lineJoin='round';for(const[w,a]of[[74,.10],[50,.14],[32,.20],[20,.28]]){c.lineWidth=w;c.strokeStyle=`rgba(255,96,44,${a*q})`;line(c,m.slice(0,Math.max(2,Math.round(m.length*v))))}},{m:1});
  h.edge=S.paper(rib(-246,300,24,10),{color:'#f6dcb4',lift:1,thick:0,rim:0,shadow:0,rough:.3,along:along(-250,300),alongW:110});
  h.crack=S.paper(rib(-246,300,17,5),{color:'#1a0d0b',lift:0,thick:0,rim:0,shadow:0,rough:.3,along:along(-250,300),alongW:110});
  h.cap=S.group({px:0,py:-200});
  h.capSheet=S.paper(CAP,{color:'enamel',edge:'#a98d62',to:mix('enamel','dentin',.22),lift:7,thick:5,rough:.5,paint:capPaint});
  h.clight=S.dyn((c,t)=>{lit(c,CAPL,P(h.clight,'m',t));dark(c,CAPR,P(h.clight,'v',t))},{m:0});
  h.stain=S.paper(rib(-284,-108,11,5),{color:'#5a3216',lift:0,thick:0,rim:0,shadow:0,rough:.3,along:along(-284,-108),alongW:110});
  h.pale=S.paper(rib(-284,-122,6,3),{color:'#c9a878',lift:0,thick:0,rim:0,shadow:0,rough:.3,a:0});
  h.cap.add(h.capSheet,h.clight,h.pale,h.stain);
  h.whole.add(h.body,h.gp,h.blight,h.hot,h.edge,h.crack,h.cap);
  for(const q of[h.edge,h.crack])q.set(-9,{reveal:0});
  return h};

 // transilluminator, tip at 0,0 shining right
 const lamp=(o={})=>{const g=S.group(o),p=g.parts={};
  p.cable=S.paper(G.strip([[-300,4],[-380,30],[-470,130],[-620,170]],26),{color:'night',lift:10,thick:3});
  p.body=S.paper(G.rrect(-352,-47,236,94,34),{color:'blue2',to:'blue',lift:18,thick:6,paint:c=>{c.fillStyle='rgba(255,255,255,.20)';c.fillRect(-352,-34,240,14);c.fillStyle='rgba(12,22,50,.45)';for(let i=0;i<5;i++)c.fillRect(-322+i*20,-50,8,110);c.fillStyle=PAL.gold;c.beginPath();c.ellipse(-168,-2,16,16,0,0,7);c.fill()}});
  p.collar=S.paper(G.rrect(-126,-38,34,76,8),{color:'gold2',lift:10,thick:3});
  p.nose=S.paper('M-96 -30 L-24 -19 Q-12 -17 -12 -8 L-12 8 Q-12 17 -24 19 L-96 30Z',{color:'pale',to:'sky',lift:10,thick:3});
  p.lens=S.paper(G.rrect(-18,-17,18,34,8),{color:'#ffe9a0',lift:4,thick:1});
  g.add(p.cable,p.body,p.collar,p.nose,p.lens);return g};
 const wedge=(o={})=>{const g=S.group(o);g.add(S.paper('M-58 -286 Q-58 -300 -44 -300 L44 -300 Q58 -300 58 -286 L58 -196 L11 -6 Q0 8 -11 -6 L-58 -196Z',{color:'sky',to:'blue2',lift:16,thick:7,paint:c=>{c.fillStyle='rgba(20,40,90,.30)';for(let i=0;i<4;i++)c.fillRect(-70,-282+i*26,140,10);c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.moveTo(-58,-196);c.lineTo(-30,-196);c.lineTo(-4,0);c.lineTo(-11,-6);c.fill()}}));return g};
 // periodontal probe, tip at 0,0. 38 px is 1 mm on this tooth (crown about 7.5 mm). Dark bands 3-6 and 9-12 mm
 const MM=38;
 const probe=(o={})=>{const g=S.group(o),w=y=>lerp(9,15,clamp(-y/430)),col=(a,b)=>[[[-w(a),a],[w(a),a],[w(b),b],[-w(b),b]]];
  const wire=[[[0,3],[-7,-1],[-w(-20),-20],[-15,-452],[-4,-470],[142,-612],[162,-592],[22,-456],[15,-440],[w(-20),-20],[7,-1]]];
  g.add(S.paper(G.tf(G.rrect(0,-25,520,50,20),{x:134,y:-586,rot:-44}),{color:'steel',to:'#8ea0b4',lift:18,thick:6,paint:c=>{c.save();c.translate(134,-586);c.rotate(-44*Math.PI/180);c.fillStyle='rgba(30,44,74,.4)';for(let i=0;i<9;i++)c.fillRect(40+i*18,-30,8,60);c.restore()}}),
   S.paper(wire,{color:'#eef3f8',to:'steel',lift:12,thick:3,rough:.3,paint:c=>{c.fillStyle='#131a2c';for(const[a,b]of[[3,6],[9,12]]){trace(c,col(-a*MM,-b*MM));c.fill()}}}));return g};

 // slot down the crack in the sheets that sit in front of the root; dir down so it can deepen
 const SLOT=(d)=>[[[-36,-44],[36,-44],[27,-20],[26,d-24],[18,d-6],[0,d],[-18,d-6],[-26,d-24],[-27,-20]]];
 const front=()=>{const g=S.group();g.parts={bone:S.paper(FRONT,{color:'bone',to:mix('bone','marrow',.4),lift:14,thick:4,res:1,paint:bonePaint(FRONT,8)}),gum:S.paper(GUMF,{color:mix('gum','pulp',.05),to:mix('gum','pulp',.25),lift:10,thick:4,res:1})};g.add(g.parts.bone,g.parts.gum);return g};
 const slot=(d)=>S.paper(SLOT(d),{color:'pdl',to:mix('pdl','ink',.45),lift:0,thick:0,rim:-1.4,rough:.8,dir:'down',shadow:0,paint:c=>{c.strokeStyle='rgba(8,3,3,.9)';c.lineWidth=7;line(c,midPts(-44,d-14))}});

 // whole tooth on one sheet, for the arrays and the small studies
 const flat=(k,{gp=false,crack=true}={})=>c=>{c.scale(k,k);trace(c,BODY);c.fillStyle=mix('dentin','marrow',.12);c.fill();bodyPaint(gp)(c);if(gp){for(const q of[GPL,GPR]){trace(c,q);c.fillStyle=PAL.orange;c.fill();c.strokeStyle='rgba(150,70,20,.5)';c.lineWidth=5;c.stroke()}}
  trace(c,CAP);c.fillStyle=PAL.enamel;c.fill();c.strokeStyle='rgba(120,84,40,.45)';c.lineWidth=7;c.stroke();capPaint(c);if(crack){c.fillStyle='#2a140c';trace(c,rib(-290,-20,17,8));c.fill()}};
 const share=(a)=>{for(const q of a.slice(1))q.bake=()=>a[0].bake();return a};

 // ================= stage =================
 S.world('cavern',{x:540,y:950,seed:12,rx:1.05,ry:1});S.opts.scrim=true;
 {const r=rng(8);for(let i=0;i<14;i++)S.paper(G.blob(0,0,3+r()*4,2+r()*3,{seed:i+1,amp:.3}),{x:r()*1080,y:620+r()*660,color:'gold',z:-70,lift:3,thick:0,a:.6,rough:0}).to(0,{x:'+='+(r()-.5)*260,y:'-='+(120+r()*240),rot:300*(r()-.5)},S.dur,'lin').sway({x:14,y:8,period:4+r()*4,phase:r()})}
 const warm=S.glow({x:540,y:900,r:520,color:'gold',z:-65,a:0});

 const H=hero(),g=H.g,HOME={x:540,y:985,s:.97};
 // beam between lamp and crown, drawn behind the lamp and in front of the tooth
 const L=lamp({x:-268,y:-205,rot:5});
 const beam=S.dyn((c,t)=>{const k=P(beam,'m',t),X=P(L,'x',t);if(k<=.01||X<-600)return;c.globalCompositeOperation='screen';let q=c.createLinearGradient(X,0,-150,0);q.addColorStop(0,`rgba(255,226,130,${.85*k})`);q.addColorStop(.62,`rgba(255,205,90,${.20*k})`);q.addColorStop(1,'rgba(255,205,90,0)');c.fillStyle=q;c.beginPath();c.moveTo(X,-220);c.lineTo(-150,-292);c.lineTo(-150,-92);c.lineTo(X,-190);c.fill();q=c.createRadialGradient(X+6,-204,0,X+6,-204,150);q.addColorStop(0,`rgba(255,236,170,${.9*k})`);q.addColorStop(.3,`rgba(255,205,90,${.34*k})`);q.addColorStop(1,'rgba(255,190,70,0)');c.fillStyle=q;c.fillRect(X-152,-360,320,320)},{m:0});
 const stopGlow=S.dyn((c,t)=>rimLight(c,P(stopGlow,'m',t),P(stopGlow,'v',t)),{m:0});stopGlow.set(-9,{v:-280});
 // scratch: the enamel-only version of the line, for the opening flicker
 const scratch=S.paper(rib(-284,-186,13,3),{color:'#5a3216',lift:0,thick:0,rim:0,shadow:0,rough:.2,a:0});H.cap.add(scratch);
 const F=front(),slt=slot(208),wd=wedge({x:2,y:-286});
 const ruler=S.paper(G.rrect(0,-330,74,760,6),{x:34,y:0,color:'cream',to:'tan',lift:12,thick:4,paint:c=>{c.fillStyle='rgba(30,44,74,.85)';for(let i=0;i<40;i++)c.fillRect(0,-318+i*19,i%5?20:40,4)}});
 const pr=probe({x:3,y:-34,rot:3});
 g.add(stopGlow,ruler,F,slt,beam,wd,pr,L);
 for(const q of[F,slt,wd,pr,ruler])q.set(-9,{a:0});
 // light switch: m left half lit, v far half in shadow, both layers at once
 const light=(t,m,v,d=.35,flood=0)=>{H.clight.to(t,{m,v},d,'out');H.blight.to(t,{lift:m,v,m:flood},d,'out');beam.to(t,{m},d,'out');for(const[q,k]of[[H.L,m],[H.R,v]])q.light.to(t,{m:k},d,'out')};
 const lampIn=(t,d=.55)=>{L.set(t-.001,{x:-660,a:1}).to(t,{x:-268},d,'soft');S.sfx(t,'slide',.5)},lampOut=(t,d=.35)=>L.to(t,{x:-700},d,'in').set(t+d,{a:0});
 const broken=(t,on)=>{H.whole.set(t,{a:on?0:1});H.halves.set(t,{a:on?1:0})};

 // ================= b1: the light stops at a line. Which line is it? =================
 {const T=B.b1,p=at('b1','prove'),c=at('b1','cracked'),e=at('b1','tooth');
  S.headline('b1',{sub:"Light alone can't tell them apart"});
  g.from(-.6,{y:'+=70',rot:-1.5},1.1,'soft');
  L.set(-9,{x:-600}).to(-.45,{x:-268},.85,'soft');light(-.3,1,1,.55);
  stopGlow.to(.1,{m:1},.35,'out').to(at('b1','light'),{m:.55},.3).to(at('b1',"doesn't"),{m:1},.25);S.sfx(.12,'tap',.6);
  S.cam.to(.1,{s:1.045,y:-6},p-.2,'sine');
  // three states in one place: scratch in enamel, line into the root, open gap
  stopGlow.to(p-.08,{m:0},.06);light(p-.1,.4,.26,.12);H.stain.set(p-.05,{a:0});scratch.set(p-.05,{a:1}).set(c-.05,{a:0});
  H.stain.set(c-.05,{a:1});for(const q of[H.edge,H.crack])q.to(c-.05,{reveal:1},.16,'out').set(e+.5,{reveal:0});
  broken(e-.04,true);H.L.to(e-.04,{x:-17,rot:-1.7},.12,'back').to(e+.34,{x:0,rot:0},.14,'in');H.R.to(e-.04,{x:17,rot:1.7},.12,'back').to(e+.34,{x:0,rot:0},.14,'in');broken(e+.48,false);stopGlow.to(e+.5,{m:.7},.15);light(e+.42,1,1,.15);
  for(const[t,a]of[[p-.05,1],[c-.05,-1],[e-.04,1]]){H.whole.to(t,{rot:a*.9},.06,'out').to(t+.06,{rot:0},.16,'out');S.sfx(t,'tick',.7)}
  S.coverAt=p-.12}

 // ================= b2: 100 sound teeth, 47 called cracked =================
 const X0=244,GX=55,GY=67,Y0=664,cell=i=>[X0+(i%10)*GX,Y0+Math.floor(i/10)*GY],KS=.088;
 {const T=B.b2.t0,lt=at('b2','light'),e=at('b2','cracked')+.25,n=at('b2','nearly');
  light(T-.2,0,0,.25);stopGlow.to(T-.2,{m:0},.2);lampOut(T-.25);S.cam.to(T-.2,{s:1,y:0},.8);
  H.jaw.to(T-.12,{a:0},.3);g.to(T-.05,{x:cell(0)[0],y:cell(0)[1],s:KS},.8,'io').set(T+.72,{a:0});S.sfx(T-.05,'whoosh',.6);
  const sh=G.tf(SIL,{s:KS}),st=[],go=[],r=rng(6),pick=[];
  for(let j=0;j<10;j++){const need=j%3===1?4:5,row=[...Array(10)].map((_,i)=>[r(),i]).sort((a,b)=>a[0]-b[0]).slice(0,need).map(q=>q[1]);row.forEach(i=>pick.push(j*10+i))}
  if(pick.length!==47)throw Error('pick '+pick.length);const on=new Set(pick);
  const icon=(col,ln)=>({color:col,lift:6,thick:2.5,res:1.6,rough:.35,px:0,py:0,paint:c=>{c.scale(KS,KS);trace(c,ROOTP);c.fillStyle=ln?'rgba(150,84,10,.30)':'rgba(70,96,134,.34)';c.fill();if(ln){c.fillStyle='#5a1f0a';trace(c,rib(-290,250,44,26));c.fill()}}});
  const ROOTP=G.svg('M-150 -55 C-102 -80 -52 -102 0 -104 C52 -102 102 -80 148 -55 '+ROOT);
  const rowAt=j=>lt+.1+(e-lt-.1)*j/9.4,W=B.b3.t0-.22;
  const order=[...pick,...[...Array(100).keys()].filter(i=>!on.has(i))],to=[];order.forEach((i,k)=>to[i]=k);
  for(let i=0;i<100;i++){const[x,y]=cell(i),j=Math.floor(i/10),q=S.paper(sh,{x,y,z:-10,...icon('steel')});q.from(T+.3+(i%10+j)*.045,{s:0,rot:-50},.4,'back');st.push(q);const v=q;
   if(on.has(i)){const u=rowAt(j)+(i%10)*.02,a=S.paper(sh,{x,y,z:2,...icon('yellow',true)});a.from(u,{s:.3},.32,'back');q.t1=u+.2;go.push(a)}
   const m=on.has(i)?go[go.length-1]:q,[tx,ty]=cell(to[i]);m.to(n-.12+(to[i]/100)*.45,{x:tx,y:ty},.55,'io');m.exit(W+(to[i]%10)*.012,{s:0,y:'+=60'},.26)}
  share(st);share(go);S.sfx(T+.5,'slide',.5);S.sfx(n-.1,'whoosh',.6);
  // the same lamp walks down the rows
  const l2=lamp({x:196,y:Y0,s:.56,z:12}),b2=S.dyn((c,t)=>{const k=P(b2,'m',t);if(k<=0)return;c.globalCompositeOperation='screen';const q=c.createLinearGradient(0,0,620,0);q.addColorStop(0,`rgba(255,226,130,${.75*k})`);q.addColorStop(.12,`rgba(255,205,90,${.42*k})`);q.addColorStop(1,`rgba(255,205,90,${.10*k})`);c.fillStyle=q;c.beginPath();c.moveTo(0,-10);c.lineTo(70,-34);c.lineTo(566,-36);c.lineTo(566,36);c.lineTo(70,34);c.lineTo(0,10);c.fill()},{x:196,y:Y0,z:4,m:0});
  l2.from(at('b2','lab')-.1,{x:-260},.6,'soft');S.sfx(at('b2','lab')-.1,'slide',.4);b2.to(lt-.05,{m:1},.15,'out');
  for(let j=1;j<10;j++)for(const q of[l2,b2])q.to(rowAt(j)-.16,{y:Y0+j*GY},.17,'io');
  b2.to(e+.2,{m:0},.2);l2.exit(e+.25,{x:-320},.4);
  for(let j=0;j<10;j+=2)S.sfx(rowAt(j),'tick',.45);
  // running count, exact at every row
  const ct=S.counter({x:898,y:850,size:206,color:'yellow',z:10,lift:12});ct.show(rowAt(0));let c0=0;for(let j=0;j<10;j++){c0+=pick.filter(i=>Math.floor(i/10)===j).length;ct.to(rowAt(j),{v:c0},.18,'lin')}
  ct.to(n,{s:1.12},.16,'out').to(n+.16,{s:1},.3,'soft');ct.exit(W,{a:0,y:'-=40'},.24);
  const w=[S.text('in 100',{x:898,y:990,size:72,color:'enamel',z:10}).from(rowAt(0)+.1,{a:0,y:'+=30'},.35),S.text('false alarms',{x:898,y:1068,size:42,weight:600,color:'enamel',z:10}).from(rowAt(2),{a:0,y:'+=30'},.35),S.text('lab study',{x:898,y:1122,size:38,weight:600,color:'sky',z:10}).from(rowAt(2)+.12,{a:0,y:'+=30'},.35)];
  for(const q of w)q.exit(W,{a:0,y:'-=30'},.22)}

 // ================= b3: lift the enamel and the line goes with it =================
 {const T=B.b3.t0,b=at('b3','block'),en=at('b3','enamel')-.08,lk=at('b3','Looks'),lv=at('b3','leave')-.08;
  g.set(T-.3,{a:1}).to(T-.28,{...HOME},.75,'io');H.jaw.to(T+.18,{a:1},.3);S.sfx(T-.25,'whoosh',.6);
  lampIn(T+.3);light(T+.62,1,1,.3);stopGlow.to(b-.1,{m:1},.15,'out').to(b+.2,{m:.45},.35).to(b+.7,{m:.9},.3);S.sfx(b-.05,'tap',.6);
  S.cam.to(T+.7,{s:1.13,y:-70},1.1).to(en-.05,{s:1,y:0},.8);
  g.to(en-.02,{x:392},.7,'io');H.cap.to(en,{x:426,y:-16,rot:12},.75,'soft').to(lk-.05,{rot:7,y:-34},.5,'io');H.capSheet.to(en,{lift:34},.3).to(lv+.3,{lift:7},.3);
  H.clight.to(en,{m:0,v:0},.3,'out');stopGlow.to(en,{m:0},.15);H.blight.to(en+.12,{m:1,v:0},.55,'out');S.sfx(en,'flip',.8);
  const t1=S.tag('Enamel',{x:800,y:985,size:44,color:'cream',z:30}).from(en+.45,{s:.6,a:0},.35,'back').exit(lv-.05,{a:0},.2),t2=S.callout('Dentin: no line',{x:800,y:1130,tx:416,ty:842,t0:at('b3','only')+.1,t1:lv-.1,size:44,r:30});
  // looks: the stain can be polished pale
  H.stain.to(lk,{a:0},.6);H.pale.to(lk,{a:1},.6);
  // leave it alone: the sheet lies flat, the lamp backs off
  H.cap.to(lv,{x:0,y:0,rot:0},.55,'io');S.sfx(lv+.42,'tap',.6);g.to(lv,{x:540},.6,'io');lampOut(lv+.15,.5);light(lv+.12,0,0,.4,0)}

 // ================= b4: this time the line stays, and runs out of sight =================
 {const T=B.b4.t0,ck=at('b4','cracked')-.08,re=at('b4','reaches'),de=at('b4','dentin')-.08,dp=at('b4','depth')-.12,un=at('b4','unknown')-.1;
  H.stain.to(T-.2,{a:1},.15);H.pale.to(T-.2,{a:0},.15);
  for(const q of[H.edge,H.crack])q.set(T-.2,{reveal:.10});
  lampIn(T-.25,.45);light(T+.02,1,1,.2);
  g.to(ck,{x:392},.6,'io');H.cap.to(ck,{x:426,y:-22,rot:12},.65,'soft');H.capSheet.to(ck,{lift:34},.3);S.sfx(ck,'flip',.7);H.clight.to(ck,{m:0,v:0},.3,'out');
  // torn sheet that hides the end
  const torn=(o,sd,amp)=>{const f=noise1(sd),h=noise1(sd+9),p=[];for(let x=-140;x<=1220;x+=9)p.push([x,1076+o+26*f(x/130)+amp*h(x/17)]);return[[...p,[1220,1700],[-140,1700]]]};
  const fog=S.group({z:30});fog.add(S.paper(torn(-13,5,7),{color:'pale',lift:22,thick:2,rough:1.2}),S.paper(torn(0,5,5),{color:'navy2',to:'navy',lift:3,thick:0,rough:.8}));
  fog.from(re-.25,{y:'+=420'},.6,'soft').exit(B.b5.t0-.36,{y:'+=460'},.36);S.sfx(re-.2,'slide',.5);
  for(const q of[H.edge,H.crack])q.to(de,{reveal:.78},.75,'io');S.sfx(de,'tear',.9);stopGlow.set(ck,{v:-240}).to(de,{m:.42},.4,'out').set(B.b5.t0-.2,{v:-280});
  S.cam.to(de,{s:1.05,x:-14,y:14},1.2,'sine').to(B.b5.t0-.3,{s:1,x:0,y:0},.6);
  // the ruler goes looking for the end and never finds it
  ruler.set(dp-.01,{a:1,y:-560}).to(dp,{y:-60},.6,'soft').to(at('b4','AAE')-.1,{y:0},.4,'io').to(at('b4','definition')-.05,{y:64},.45,'io').to(B.b5.t0-.36,{y:-760},.34,'in').set(B.b5.t0,{a:0});S.sfx(dp,'slide',.6);
  // the search carries on under the sheet, step by step
  for(let i=0;i<6;i++){const u=lerp(dp+.55,un-.35,i/5),y=1112+i*36,d=S.paper(G.rrect(-7,-11,14,22,6),{x:392+[3,-6,7,-5,6,-3][i],y,rot:[14,-16,15,-12,14,-10][i],color:'yellow',lift:4,thick:1,rim:.5});fog.add(d);d.from(u,{s:.2,a:0},.25,'back').exit(un+.02,{a:0,y:'+=40'},.16);S.sfx(u,'tick',.35)}
  const q=S.text('?',{x:392,y:1212,size:270,color:'yellow',z:34,lift:16});fog.add(q);q.from(un,{y:'-=260',a:0,rot:-24},.5,'bounce');S.sfx(un+.18,'thud',.8)}

 // ================= b5: wedge, and the halves part =================
 {const T=B.b5.t0,ge=at('b5','gently'),ha=at('b5','halves')-.06,se=at('b5','separate')-.06,sp=at('b5','split'),po=at('b5','poor')-.05;
  H.cap.to(T-.4,{x:0,y:0,rot:0},.42,'io');H.capSheet.to(T-.1,{lift:7},.15);H.clight.to(T-.12,{m:1,v:1},.2);
  g.to(T-.4,{x:540,y:1016,s:.89},.6,'io');
  wd.set(T-.13,{a:1,y:-640}).to(T-.12,{y:-292},ge-T+.3,'out').to(ge+.24,{y:-283},.12,'in');S.sfx(ge+.24,'tap',.8);H.whole.to(ge+.3,{y:5},.07).to(ge+.37,{y:0},.2,'soft');
  wd.to(ha-.3,{y:-274},.3,'sine');
  for(const q of[H.edge,H.crack])q.to(ha-.35,{reveal:1},.35,'lin');
  broken(ha,true);H.L.to(ha,{rot:-.8},.2,'out').to(se,{rot:-4.6,x:-8},.85,'spring').to(sp,{rot:-5.6},.18).to(sp+.18,{rot:-4.4},.5,'spring');H.R.to(ha,{rot:.8},.2,'out').to(se,{rot:4.6,x:8},.85,'spring').to(sp,{rot:5.6},.18).to(sp+.18,{rot:4.4},.5,'spring');
  wd.to(ha,{y:-262},.2).to(se,{y:-150},.45,'back').to(sp,{y:-140},.18).to(sp+.2,{y:-152},.3);S.sfx(se,'snip',.8);S.sfx(se+.1,'thud',.6);stopGlow.to(ha,{m:0},.1);
  H.wide.to(se,{a:1},.25).to(B.b6.t0-.1,{a:0},.25);
  S.callout('Below the gum',{x:846,y:1236,tx:556,ty:1096,t0:at('b5','think'),t1:B.b6.t0-.4,size:42,r:34});
  light(po,.22,1,.8);H.R.to(po,{y:26,x:20,rot:9},1,'io');for(const q of[H.L,H.R])for(const k of q.kids)if(k.shape)k.to(po,{shade:.28},.8);S.sfx(po+.1,'drop',.6)}

 // ================= b6: held together, root-filled, eight of ten still there =================
 {const T=B.b6.t0,ma=at('b6','meta-analysis')-.05,fo=at('b6','found'),ei=at('b6','eight')-.06,rf=at('b6','root-filled'),su=at('b6','survived')-.05,yr=at('b6','four'),lo=at('b6','very')-.1,out=B.b7.t0-.42;
  wd.to(T-.3,{y:-760},.32,'in').set(T+.05,{a:0});
  for(const q of[H.L,H.R]){q.to(T-.12,{rot:0,x:0,y:0},.36,'in');for(const k of q.kids)if(k.shape)k.to(T-.1,{shade:0},.3)}broken(T+.25,false);S.sfx(T+.22,'tap',.8);
  lampOut(T-.2);light(T-.1,0,0,.4);H.hot.to(T+.3,{m:.3},.4);warm.to(T+.2,{a:.75},.6).to(fo-.1,{a:0},.5);H.whole.to(T+.25,{s:1.03},.1,'out').to(T+.35,{s:1},.35,'soft');
  g.to(T-.1,{y:985,s:.95},.6);
  for(const q of H.gp.kids)q.to(ma,{wipe:1},Math.max(.5,fo-ma+.05),'io');S.sfx(ma,'drop',.6);
  S.cam.to(T+.2,{s:1.045,y:-8},ma-T,'sine').to(fo-.05,{s:1,y:0},.5);
  // ten root-filled molars in two rows of bone
  const s=.36,cx=i=>140+(i%5)*200,cy=i=>i<5?776:1046,go=fo+.02;
  for(let j=0;j<2;j++){const y=cy(j*5),f=noise1(31+j),p=[];for(let x=-160;x<=1240;x+=20){const u=Math.abs((((x-140)/200+.5)%1+1)%1-.5)*2;p.push([x,y+6-10*Math.pow(u,2)+4*f(x/90)])}
   const r=rng(40+j),sp=[...Array(190)].map(()=>[r()*1300-110,y+34+r()*110,2+r()*5,r()*3]);
   const bn=S.paper([[...p,[1240,y+140],[-160,y+140]]],{color:'bone',to:mix('bone','marrow',.4),z:-30+j*2,lift:12,thick:4,res:1,paint:c=>{c.fillStyle='rgba(168,124,66,.75)';for(const[a,b,q,k]of sp){c.beginPath();c.ellipse(a,b,q*1.3,q,k,0,7);c.fill()}}}),
    gm=S.paper([[...p.map(([x,q],i)=>[x,q-22-16*Math.pow(Math.abs((((x-140)/200+.5)%1+1)%1-.5)*2,2)]),...[...p].reverse().map(([x,q])=>[x,q+16])]],{color:'gum',to:mix('gum','pulp',.2),z:-29+j*2,lift:6,thick:3,res:1});
   for(const q of[bn,gm]){q.from(go+j*.08,{x:'+='+(j?-1:1)*1200},.6,'soft');q.exit(out,{y:'+=700'},.4)}}
  const T10=[],sock=G.tf([G.offset(SIL,24)[0].filter(q=>q[1]>16)],{s});
  for(let i=0;i<10;i++){const x=cx(i),y=cy(i),so=S.paper(sock,{x,y,color:'pdl',lift:0,thick:0,rim:0,shadow:0,z:-24+(i>4?1:0),px:0,py:0}),q=S.paper(G.tf(SIL,{s}),{x,y,color:'dentin',edge:'#8d6f45',lift:10,thick:3,rough:.5,res:1.5,z:-10,px:0,py:0,paint:flat(s,{gp:true})}),t=i?go+.12+i*.045:go+.42;
   so.from(go+.3,{a:0},.3).exit(out,{y:'+=700'},.4);if(i)q.from(t,{y:'-=90',s:.4,a:0},.4,'back');else q.show(t);T10.push(q);
   if(i<8){const a=ei+i*.085,gl=S.glow({x,y:y-60,r:130,color:'gold',z:-12,a:0});gl.to(a,{a:.95},.18,'out').to(a+.25,{a:.55},.4);gl.exit(out,{a:0},.2);q.to(a,{s:1.13},.12,'out').to(a+.12,{s:1},.3,'soft');if(i>0&&i<=8)q.set(t,{shade:.42}).to(a,{shade:0},.15);if(i%2===0)S.sfx(a,'tick',.5);
    q.to(rf+i*.02,{y:'-=9'},.14,'out').to(rf+.14+i*.02,{y:'+=9'},.25,'bounce');q.exit(out+i*.01,{y:'+=700'},.4)}
   else{q.set(t,{shade:.42});const d=i===8?-1:1;q.to(su+(i-8)*.22,{rot:9*d,y:'-=16'},.2,'out').to(su+.2+(i-8)*.22,{x:'+='+d*70,y:'+=420',rot:d*74},.62,'in');q.t1=su+.85+(i-8)*.22;S.sfx(su+(i-8)*.22,'drop',.6)}}
  share(T10);S.sfx(go,'whoosh',.6);
  H.jaw.to(fo-.02,{a:0},.25);g.to(fo-.02,{x:cx(0),y:cy(0),s},.5,'io').set(fo+.47,{a:0});
  // number, then how sure
  const n=S.text('8 in 10',{x:84,y:1260,size:138,color:'yellow',align:'left',z:20,lift:12}).from(ei,{y:'+=70',a:0},.4,'back').exit(out,{a:0},.25),
   a=S.text('root-filled,\nstill present',{x:600,y:1258,size:46,weight:600,lh:1.12,align:'left',color:'enamel',z:20}).from(rf,{a:0,x:'+=30'},.35);a.exit(yr-.05,{a:0},.15);
  const b=S.text('root-filled,\n4 to 5 years',{x:600,y:1258,size:46,weight:600,lh:1.12,align:'left',color:'enamel',z:20}).show(yr-.05);b.exit(lo-.05,{a:0},.14);
  const c=S.text('4 to 5 years\n95% CI 68 to 91%',{x:600,y:1258,size:46,weight:600,lh:1.14,align:'left',color:'enamel',z:20}).from(lo+.1,{a:0,x:'+=30'},.3);c.exit(out,{a:0},.25);
  const tr=S.paper(G.rect(-20,632,1120,556),{color:'#e8edf3',z:26,lift:20,thick:1,a:.5,rough:2,rot:-.7}).from(lo,{x:'+=1200'},.8,'out').exit(out-.05,{x:'-=1300'},.45);S.sfx(lo,'slide',.7)}

 // ================= b7: the survey, before and after a 6 mm pocket =================
 const BX={x:262,y:988,s:.86};
 {const T=B.b7.t0,de=at('b7','deep')-.1,mo=at('b7','most')-.05,ex=at('b7','extraction')-.05,out=B.b8.t0-.36;
  for(const q of H.gp.kids)q.set(T-.5,{wipe:0});H.stain.set(T-.5,{a:1});
  g.set(T-.42,{a:1,x:140,y:776,s:.36}).to(T-.4,{...BX},.6,'io');H.jaw.to(T-.15,{a:1},.25);
  F.set(T-.22,{a:1,y:520}).to(T-.2,{y:0},.55,'soft');S.sfx(T-.1,'slide',.6);
  // probe walks down the crack and sinks band by band
  pr.set(T-.05,{a:1,y:-560}).to(T-.04,{y:-40},Math.max(.35,de-T+.1),'out');
  slt.set(-8,{wipe:0}).set(de,{a:1});const k=[.42,.72,1];k.forEach((w,i)=>{const t=de+.06+i*.27;slt.to(t,{wipe:w},.2,'out');pr.to(t,{y:lerp(-44,192,(w*252-60)/192<0?0:clamp((w*252-60)/192))},.22,'soft');S.sfx(t,'tick',.7)});
  S.tag('6 mm',{x:404,y:1206,size:50,z:40}).from(de+.75,{s:.5,a:0},.35,'back').exit(out,{a:0},.2);
  // ballots: every slip is one percent of the answers, 5 px each
  const SL=5,BY=1258,XT=700,XE=926,wS=196,top=n=>BY-n*SL,sh=G.rect(-wS/2,-SL,wS,SL-.6),r=rng(12),A=[],Z=[],tb={color:'#4b82d6',edge:'#2c5299',thick:1.2,rough:.2,lift:2,rim:.35,tex:.3,lit:.3,res:1.4,px:0,py:0,sh:.25},te={...tb,color:'#f8c955',edge:'#c98f22'};
  const jig=()=>(r()-.5)*12;
  for(let i=0;i<7;i++)Z.push(S.paper(sh,{x:XE+jig(),y:top(i),z:10+i*.05,...te}).from(T-.12+i*.03,{y:'-=500',a:0},.4,'out'));
  for(let i=0;i<93;i++){const q=S.paper(sh,{x:XT+jig(),y:top(i),z:10+i*.05,...tb});q.from(T-.2+i*.006,{y:'-=520',a:0},.42,'out');A.push(q)}
  const F0=mo,F1=ex+.12;for(let k=0;k<73;k++){const i=92-k,q=A[i],n=7+k,t=F0+(F1-F0-.5)*k/72,z=S.paper(sh,{x:XT,y:top(i),z:20+n*.05,...te});q.t1=t;z.show(t);z.to(t,{x:XE+jig()},.5,'sine');z.to(t,{y:Math.min(top(i),top(n))-60-r()*50,rot:(r()-.5)*30},.22,'out').to(t+.22,{y:top(n),rot:0},.28,'in');Z.push(z)}
  share(A);share(Z);
  [...A.slice(0,20),...Z].forEach((q,i)=>q.exit(out+i*.0012,{y:'+=620',rot:(r()-.5)*40},.38));
  S.sfx(T-.1,'slide',.5);S.sfx(F0,'whoosh',.5);S.sfx((F0+F1)/2,'slide',.5);S.sfx(F1,'thud',.7);
  const num=(x,a,b,c)=>{const q=S.counter({x,y:top(a)-62,size:112,suffix:'%',from:a,color:c,z:30});q.from(T+.1,{a:0,y:'+=40'},.35);q.to(F0+.15,{v:b},F1-F0-.1,'lin');q.to(F0+.15,{y:top(b)-62},F1-F0-.1,'lin');q.exit(out,{a:0},.2);return q};
  S.text('395 responders',{x:XT-wS/2+2,y:648,size:40,weight:600,align:'left',color:'enamel',z:20}).from(T+.15,{a:0},.3).exit(out,{a:0},.2);
  num(XT,93,20,'sky');const z=num(XE,7,80,'yellow');z.to(ex+.05,{s:1.16},.16,'out').to(ex+.21,{s:1},.35,'soft');
  S.text('Treat',{x:XT,y:1298,size:46,color:'enamel',z:20}).from(T,{a:0},.3).exit(out,{a:0},.2);S.text('Extract',{x:XE,y:1298,size:46,color:'enamel',z:20}).from(T,{a:0},.3).exit(out,{a:0},.2)}

 // ================= b8: the hazard, to scale from one zero line =================
 {const T=B.b8.t0,co=at('b8','cohort'),wo=at('b8','worry'),de=at('b8','deep')-.1,tr=at('b8','triple')-.08,out=B.b9.t0-.42,BY=1238,U=90,LX=296,RX=764,W1=356,K8=.47;
  const block='M-240 300 C-250 180 -236 90 -198 40 C-170 14 -90 4 0 8 C90 4 170 12 200 42 C236 90 252 180 244 300 Z',
   GB='M-194 -38 C-182 -62 -166 -80 -142 -76 C-96 -56 -50 -36 0 -36 C50 -36 96 -56 142 -76 C166 -80 184 -62 196 -36 C222 6 244 50 254 100 C190 116 90 94 0 98 C-90 102 -186 112 -254 96 C-244 46 -222 4 -194 -38Z',top=[SIL[0].filter(q=>q[1]<150)];
  const vig=(mm)=>{const v=S.group({s:K8,z:14}),d=-34+mm*MM,sl=slot(d+14),p=probe({x:3,y:d,rot:3});v.add(S.paper(top,{color:'dentin',edge:'#8d6f45',lift:12,thick:6,paint:flat(1)}),S.paper(block,{color:'bone',to:mix('bone','marrow',.4),lift:14,thick:7,res:1,paint:spots(17,190)}),S.paper(GB,{color:'gum',to:mix('gum','pulp',.25),lift:8,thick:5}),sl,p);v.sl=sl;v.pr=p;v.d=d;return v};
  const Y0=BY-300*K8-2;
  g.to(T-.34,{a:0},.16,'lin').to(T-.34,{x:LX,y:Y0,s:K8},.5,'io');F.set(T+.3,{a:0});slt.set(T+.3,{a:0});pr.set(T+.3,{a:0});
  const v1=vig(3),v2=vig(6.6);
  v1.set(-1,{...BX}).show(T-.36).to(T-.34,{x:LX,y:Y0,s:K8},.5,'io');v2.set(-1,{x:LX,y:Y0}).show(T+.1).to(T+.11,{x:RX},.6,'soft');S.sfx(T-.3,'whoosh',.6);
  v1.sl.set(-1,{wipe:0});v2.sl.set(-1,{wipe:0});v1.pr.set(-1,{y:192}).to(T-.3,{y:-44},.34,'io');v2.pr.set(-1,{y:-44});
  v1.sl.to(co,{wipe:1},.4,'out');v1.pr.to(co,{y:v1.d},.4,'soft');S.sfx(co,'tick',.7);
  for(let i=0;i<3;i++){const u=(i+1)/3;v2.sl.to(de+i*.2,{wipe:lerp(.25,1,u)},.18,'out');v2.pr.to(de+i*.2,{y:lerp(-44,v2.d,u)},.2,'soft');S.sfx(de+i*.2,'tick',.7)}
  // each tooth is lifted by its own hazard: 90 px for the shallow group, 3.19 times that for the deep one, one zero line
  const zero=S.paper(G.rect(90,BY-3,900,6),{color:'enamel',z:16,lift:3,thick:1,dir:'right'}).from(T+.05,{wipe:0},.5);
  const bar=(x,h,col)=>S.paper(G.rrect(-W1/2,-h,W1,h,8),{x,y:BY,color:col,to:mix(col,'night',.10),z:8,lift:16,thick:6,rough:.5,dir:'up',px:0,py:0}),h2=U*3.19,bk=at('b8','backs')-.05;
  const b1=bar(LX,U,'steel').from(bk,{wipe:0},.5,'out'),b2=bar(RX,h2,'yellow').from(tr,{wipe:0},.9,'out');
  v1.to(bk,{y:Y0-U},.5,'out');v2.to(tr,{y:Y0-h2},.9,'out').to(tr+.9,{rot:-2.2},.16,'out').to(tr+1.06,{rot:0},.7,'spring');S.sfx(bk,'slide',.5);S.sfx(tr,'whoosh',.7);S.sfx(tr+.85,'thud',.6);S.sfx(bk+.4,'tap',.5);
  const l=[zero,b1,b2,S.text('pocket under 4 mm',{x:LX,y:1280,size:41,weight:600,color:'enamel',z:18}).from(co,{a:0,y:'+=24'},.35),S.text('pocket 6 mm or more',{x:RX,y:1280,size:41,weight:600,color:'enamel',z:18}).from(de,{a:0,y:'+=24'},.35),
   S.text('1x',{x:LX,y:BY-U/2-2,size:78,color:'night',z:18,lift:2,sh:.2}).from(bk+.25,{a:0,s:.6},.3,'back'),S.text('3x',{x:RX,y:BY-h2/2-26,size:178,color:'night',z:18,lift:2,sh:.2}).from(tr+.55,{a:0,s:.5},.4,'back'),S.text('extraction hazard',{x:RX,y:BY-48,size:40,weight:600,color:'night',z:18,lift:1,sh:.1}).from(tr+.35,{a:0},.3)];
  for(const q of l)q.exit(out,{a:0},.22);v1.exit(out,{x:'-=620'},.27,'in');v2.exit(out,{x:'+=620'},.27,'in')}

 // ================= b9: a smaller study on the other pan =================
 {const T=B.b9.t0,sm=at('b9','smaller')-.05,po=at('b9','pocket')-.1,wa=at('b9','warning')-.08,ve=at('b9','verdict')-.12,out=B.b10.t0-.36,q=K.balance(S,{x:540,y:992,s:1.12,z:10}),p=q.parts;
  q.from(T-.22,{y:'+=720'},.5,'soft').exit(out,{y:'+=760'},.36);S.sfx(T-.28,'whoosh',.6);
  // sheets carry one dot per tooth, same spacing on both, so paper area is study size
  const sheet=(cols,n)=>{const d=14.5,rows=Math.ceil(n/cols),w=cols*d+22,h=rows*d+22;return S.paper(G.rect(-w/2,-h,w,h),{color:'cream',lift:10,thick:3,rough:.7,y:212,paint:c=>{c.fillStyle=PAL.blue;for(let i=0;i<n;i++){c.beginPath();c.arc(-w/2+11+d/2+(i%cols)*d,-h+11+d/2+Math.floor(i/cols)*d,4.7,0,7);c.fill()}}})};
  const big=sheet(17,204),sml=sheet(10,59);
  const put=(pan,s)=>{pan.add(s);const k=pan.kids;k.pop();k.splice(1,0,s)};put(p.left,big);put(p.right,sml);
  for(const[pan,t,u]of[[p.left,'204 teeth',T],[p.right,'59 teeth',sm+.25]]){const n=S.text(t,{x:0,y:236,size:46,color:'enamel',lift:2,sh:.3});pan.add(n);n.from(u,{a:0,s:.7},.3,'back')}
  q.tilt(-1,-11,.01,'lin');big.from(T-.05,{y:'-=300',rot:-8,a:0},.36,'in');S.sfx(T+.29,'thud',.7);
  sml.from(sm,{y:'-=420',rot:14,a:0},.42,'in');q.tilt(sm+.4,-4.5,1.5,'spring');S.sfx(sm+.4,'thud',.6);
  const cf=at('b9','confirm');q.tilt(cf+.75,-6.2,.7,'sine');q.tilt(po+.1,-4.2,.9,'sine');q.tilt(wa+.2,-5.6,1,'sine');q.tilt(ve+.1,-4.6,.9,'sine');
  // verdict card and warning sign on the post
  const note=(pan,str,t)=>{const n=S.text(str,{x:0,y:334,size:36,weight:600,lh:1.06,color:'enamel',lift:3});pan.add(n);n.from(t,{a:0,y:'+=24'},.35)};note(p.left,'deep pocket:\n3x hazard',T+.05);note(p.right,'up to 7 mm:\nno clear link',cf-.05);
  const card=S.group({x:540,y:1140,z:24,px:0,py:-72});card.add(S.paper(G.rrect(-132,-72,264,144,16),{color:'red',to:mix('red','pulp',.5),lift:18,thick:5}),S.text('Extract',{x:0,y:2,size:64,color:'enamel',lift:3}));
  card.from(po,{y:'+=440',rot:10},.55,'back');S.sfx(po,'slide',.5);
  const rt=(r)=>{const v=[[0,-128],[128,96],[-128,96]],o=[];v.forEach((q,i)=>{const a=v[(i+2)%3],b=v[(i+1)%3],u=(z)=>{const L=Math.hypot(z[0]-q[0],z[1]-q[1]);return[q[0]+(z[0]-q[0])/L*r,q[1]+(z[1]-q[1])/L*r]},A=u(a),C=u(b);for(let k=0;k<=8;k++){const t=k/8;o.push([(1-t)**2*A[0]+2*t*(1-t)*q[0]+t*t*C[0],(1-t)**2*A[1]+2*t*(1-t)*q[1]+t*t*C[1]])}});return[o]};
  const tri=S.group({x:540,y:920,z:30,py:96});tri.add(S.paper(rt(44),{color:'#ffd65e',to:'yellow',edge:'#a86f12',lift:22,thick:8,paint:c=>{trace(c,G.tf(rt(44),{s:.83,y:1}));c.strokeStyle=PAL.night;c.lineWidth=8;c.stroke()}}),S.paper(G.rrect(-12,-50,24,76,12),{color:'night',lift:1,thick:0}),S.paper(G.ellipse(0,50,15),{color:'night',lift:1,thick:0}));
  tri.from(wa,{s:.1,rot:-18},.6,'spring');S.sfx(wa,'pop',.8);tri.sway({rot:1.5,period:2.6});
  // not a verdict: the card flips blank and drops away, the warning sign stays
  card.to(ve,{fold:88},.15,'in').set(ve+.15,{a:0});S.sfx(ve,'flip',.8);
  const back=S.paper(G.rrect(-132,-72,264,144,16),{x:540,y:1140,z:24,color:'pale',to:'steel',lift:12,thick:4,px:0,py:-72,paint:c=>{c.strokeStyle='rgba(60,84,120,.35)';c.lineWidth=5;c.beginPath();c.roundRect(-114,-54,228,108,10);c.stroke()}});back.from(ve+.15,{fold:88},.16,'out');back.to(ve+.34,{y:'+=430',rot:26},.42,'in');back.t1=ve+.8;S.sfx(ve+.4,'drop',.5);
  tri.to(ve+.4,{y:1000,s:1.12},.5,'back');tri.exit(out,{y:'+=700'},.36)}

 // ================= b10: three tools on one tooth =================
 {const T=B.b10.t0,li=at('b10','lines')-.08,wg=at('b10','wedge')-.15,sp=at('b10','splits')-.08,pb=at('b10','probe')-.15,wr=at('b10','worried')-.08;
  g.set(T-.24,{a:1,x:540,y:1760,s:.87}).to(T-.23,{y:1028},.6,'soft');H.jaw.set(T-.4,{a:1});F.set(T-.4,{a:1,y:0});slt.set(T-.4,{a:0,wipe:0});pr.set(T-.4,{a:0});
  for(const q of[H.edge,H.crack])q.set(T-.4,{reveal:1});H.hot.set(T-.4,{m:0});H.stain.set(T-.4,{a:1});
  lampIn(T-.05,.5);light(li,1,1,.3);stopGlow.to(li,{m:1},.2,'out').to(li+.35,{m:.6},.3);S.sfx(li,'tap',.6);
  wd.set(wg-.01,{a:1,y:-640}).to(wg,{y:-292},.5,'out');S.sfx(wg+.4,'tap',.6);
  broken(sp,true);H.L.to(sp,{rot:-1.9,x:-3},.3,'back').to(sp+.75,{rot:-.5,x:0},.5,'io');H.R.to(sp,{rot:1.9,x:3},.3,'back').to(sp+.75,{rot:.5,x:0},.5,'io');wd.to(sp,{y:-232},.3,'back').to(sp+.75,{y:-268},.5,'io');S.sfx(sp,'snip',.6);stopGlow.to(sp,{m:.35},.2);
  pr.set(pb-.01,{a:1,y:-560}).to(pb,{y:-42},.45,'out');slt.set(pb+.3,{a:1});[.42,.72,1].forEach((w,i)=>{const t=pb+.5+i*.25;slt.to(t,{wipe:w},.2,'out');pr.to(t,{y:lerp(-44,192,clamp((w*252-60)/192))},.22,'soft');S.sfx(t,'tick',.7)});
  const gl=S.glow({x:0,y:120,r:290,color:'orange',a:0});g.add(gl);{const k=g.kids;k.splice(k.indexOf(slt),0,k.pop())}gl.to(wr,{a:1},.45,'out').to(wr+.55,{a:.6},.5).to(wr+1.1,{a:1},.5).to(wr+1.7,{a:.75},.5);S.sfx(wr,'pop',.5);
  S.tag('Line',{x:166,y:736,size:46,z:60}).from(li+.05,{s:.5,a:0},.35,'back');S.tag('Split',{x:396,y:674,size:46,z:60}).from(sp+.05,{s:.5,a:0},.35,'back');S.callout('Risk',{x:896,y:1090,tx:545,ty:1192,t0:wr,size:50,r:36});
  S.cam.to(wr,{s:1.03},1.8,'sine')}
};
