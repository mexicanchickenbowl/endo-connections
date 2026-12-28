// 31 Yellow tooth, closed canal. Hero: one yellow upper central incisor and a slice of its root, the ring tunnel.
// Rings = dentin the pulp has laid down. Red core = living pulp. Dark core = necrotic pulp.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font,createCanvas})=>{
 const B=S.B,at=(b,w,n=0)=>S.at(b,w,n)-.1,svg=G.svg;
 S.world('house');S.dust({n:5});

 // ------------------------------------------------------------------ small helpers
 const P0=.94,beat=t=>{const u=((t%P0)+P0)%P0/P0;return Math.exp(-(((u-.1)/.07)**2))+.5*Math.exp(-(((u-.34)/.08)**2))};
 const pulse=(n,k,prop='s',w=beat)=>{const g=n.get.bind(n);n.get=(p,t)=>p===prop?g(p,t)*(1+k*w(t)):g(p,t);return n};
 const share=(n,src)=>{n.bake=()=>src.bake();return n};
 const tr=(c,sh)=>{c.beginPath();for(const p of sh){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const lineTo=(c,pts)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))};
 const interp=T=>y=>{if(y<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(y<=T[i][0])return lerp(T[i-1][1],T[i][1],(y-T[i-1][0])/(T[i][0]-T[i-1][0]));return T[T.length-1][1]};

 // ------------------------------------------------------------------ teeth. Origin at the neck, crown down, root up
 const CI={d:'M-80 0 C-86 50 -108 110 -108 176 C-108 214 -106 240 -98 252 C-92 262 -80 264 -64 264 C-20 268 30 268 68 262 C90 259 102 247 106 222 C112 170 90 60 80 0 C76 -70 64 -170 40 -258 C30 -296 22 -322 6 -328 C-8 -332 -20 -318 -28 -290 C-52 -200 -72 -90 -80 0Z',n:80,tip:[4,-328]};
 const LI={d:'M-64 0 C-70 46 -86 96 -86 150 C-86 190 -82 214 -70 226 C-58 238 -40 238 -10 239 C30 239 56 233 70 212 C84 192 85 150 81 112 C77 70 68 40 64 0 C60 -80 48 -180 30 -262 C20 -300 10 -322 -6 -326 C-20 -326 -28 -300 -36 -262 C-52 -180 -60 -80 -64 0Z',n:64,tip:[-6,-326]};
 const CA={d:'M-78 0 C-86 50 -104 90 -102 140 C-100 176 -60 226 -14 262 C-4 268 8 268 18 260 C58 226 98 190 102 146 C104 96 84 50 78 0 C76 -90 66 -220 40 -310 C30 -346 18 -364 2 -366 C-14 -364 -26 -342 -36 -306 C-62 -220 -76 -90 -78 0Z',n:78,tip:[2,-366]};
 for(const q of[CI,LI,CA]){q.o=svg(q.d);const p=q.o[0];let i=0;while(i<p.length&&!(p[i][0]>0&&p[i][1]<0))i++;const c=p.slice(0,i);for(let a=0;a<=24;a++){const th=a/24*Math.PI;c.push([(q.n+1)*Math.cos(th),-34*Math.sin(th)])}q.crown=[c];q.w=y=>{let m=0;for(let k=0;k<p.length;k++){const a=p[k],b=p[(k+1)%p.length];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1])m=Math.max(m,a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))}return m}}
 const DENT='M-74 -2 C-78 44 -92 108 -91 166 C-90 200 -86 214 -76 219 C-40 228 44 228 82 215 C90 206 92 188 91 158 C88 100 78 44 74 -2 C70 -72 58 -170 35 -256 C26 -292 18 -316 5 -321 C-7 -323 -17 -310 -24 -286 C-46 -198 -66 -90 -74 -2Z';
 // facial surface of a crown: lobes, gloss, clearer edge
 const face=(q,yel)=>c=>{const W=q.n+30,g=c.createLinearGradient(0,-40,0,268);
  if(yel){g.addColorStop(0,'rgba(176,112,22,.55)');g.addColorStop(.35,'rgba(206,146,40,.16)');g.addColorStop(.8,'rgba(255,236,170,.10)');g.addColorStop(1,'rgba(255,244,206,.42)')}
  else{g.addColorStop(0,'rgba(206,166,104,.42)');g.addColorStop(.32,'rgba(226,200,150,.10)');g.addColorStop(.82,'rgba(190,206,224,.06)');g.addColorStop(1,'rgba(150,176,206,.42)')}
  c.fillStyle=g;c.fillRect(-160,-60,320,360);
  c.lineCap='round';for(const[x,k]of[[-.34,1],[.3,.8]])for(let j=0;j<5;j++){c.strokeStyle=yel?`rgba(150,92,14,${.05*k})`:`rgba(120,96,60,${.045*k})`;c.lineWidth=6+j*7;c.beginPath();c.moveTo(x*W*.75,60);c.quadraticCurveTo(x*W*.95,150,x*W*1.12,252);c.stroke()}
  for(let j=0;j<6;j++){c.fillStyle='rgba(255,255,255,.075)';c.beginPath();c.ellipse(-W*.5,96,20-j*2.6,86-j*11,.12,0,7);c.fill();c.beginPath();c.ellipse(W*.06,120,24-j*3.4,80-j*11,0,0,7);c.fill()}
  c.strokeStyle=yel?'rgba(140,84,10,.13)':'rgba(130,104,66,.10)';c.lineWidth=1.6;for(let k=0;k<6;k++){c.beginPath();c.moveTo(-140,34+k*15);c.quadraticCurveTo(0,-4+k*15,140,34+k*15);c.stroke()}};
 const YEL={color:'#f3c64f',to:'#dc9d2b'},CRE={color:'#f8f1e2',to:'#e6d9bd'};
 const rootTint=(q,col='#d5ab6d')=>c=>{c.fillStyle=col;c.beginPath();c.moveTo(-200,40);c.lineTo(-q.n-1,0);for(let a=24;a>=0;a--){const th=a/24*Math.PI;c.lineTo((q.n+1)*Math.cos(th),-34*Math.sin(th))}c.lineTo(200,40);c.lineTo(200,-420);c.lineTo(-200,-420);c.fill()};
 // canal of the hero. m 0 = young and wide, 1 = almost shut. The chamber goes first, a thread stays
 const h0=interp([[-314,6],[-296,9],[-250,14],[-150,24],[-50,33],[30,40],[85,48],[125,49],[152,44]]);
 const canal=(m,g=0)=>{const roof=lerp(152,-46,Math.pow(m,.85)),y0=-318,R=[],n=34,e=E.sine(m);for(let i=0;i<=n;i++){const y=lerp(y0,roof,i/n),nr=clamp((roof-y)/lerp(46,40,m));R.push([lerp(h0(y),3.6+(y+312)/312*1.6,Math.pow(m,.8))*(.55+.45*Math.sqrt(nr))*clamp((y+332)/80,.18,1)+g,y])}
  return[[...R.map(([x,y])=>[x+4*clamp((-y-180)/130),y]),[0,roof-(1-m)*20+g],...R.reverse().map(([x,y])=>[-x+4*clamp((-y-180)/130),y])]]};
 const BANDS=['#e2b768','#f3e2b6','#d69f45'];

 // whole neighbour or simple tooth on one sheet
 const plain=(q,{mir=1,s=1,x=0,yel=false,canalCol='#c0453d',res=1.1}={})=>{const sh=mir<0?G.tf(q.o,{sx:-1,sy:1}):q.o,g=S.group({x,s}),o=yel?YEL:CRE;
  const n=S.paper(sh,{color:o.color,to:o.to,lift:16,thick:4,res,paint:c=>{c.save();if(mir<0)c.scale(-1,1);face(q,yel)(c);rootTint(q)(c);
   if(canalCol){const a=[];for(let y=q.tip[1]+14;y<=-34;y+=12)a.push([q.w(y)*.30*clamp((y-q.tip[1])/60,.4,1),y]);const sh=[[...a.map(([x,y])=>[x+q.tip[0]*clamp((-y-150)/170),y]),...a.reverse().map(([x,y])=>[-x+q.tip[0]*clamp((-y-150)/170),y])]];tr(c,sh);c.fillStyle='#7a2a22';c.fill();c.translate(1.5,2.5);tr(c,sh);c.fillStyle=canalCol;c.fill()}
   c.restore()}});g.add(n);g.sheet=n;return g};

 // the hero: root in section, crown as a facial sheet that can be cream, yellow, or taken off
 const hero=({x=0,s=1,m=1,res=1.35,crown='yellow',alive=true}={})=>{const g=S.group({x,s,px:0,py:-170}),p={};
  p.outer=S.paper(CI.o,{color:'#f8f1e2',to:'#e6d9bd',lift:18,thick:4,res,paint:rootTint(CI,'#cfa463')});
  p.hole=S.paper(canal(0,5),{color:'#c0975a',lift:0,thick:0,rim:0,rough:0,shadow:0,res});
  p.pulp=S.paper(canal(0,5),{color:'#dc443c',to:'#b42e2a',lift:0,thick:0,rim:0,rough:0,shadow:0,res,dir:'down',paint:c=>{c.lineCap='round';const v=(pts,w,col)=>{const l=G.smooth(pts,false)[0];c.strokeStyle=col;c.lineWidth=w;lineTo(c,l);c.stroke()},a='rgba(110,14,22,.5)',b='rgba(255,200,180,.5)';
   v([[2,-310],[-6,-200],[-10,-80],[-14,20],[-30,120]],5,a);v([[-11,-60],[-22,10],[-34,70]],3,a);v([[5,-310],[8,-190],[12,-70],[14,30],[30,126]],4,b);v([[12,-40],[2,40],[4,110]],3,b)}});
  p.dead=S.paper(canal(0,5),{color:'#3a1d14',to:'#24110c',lift:0,thick:0,rim:0,rough:0,shadow:0,res,a:0});
  p.hot=S.paper(canal(0,5),{color:'#ff4b32',to:'#ff7a45',lift:0,thick:0,rim:0,rough:0,shadow:0,res,a:0});
  // dentin with the canal cut out of it, baked for each stage of closure
  {const lv=[0,.13,.27,.41,.55,.69,.84,1],cache={},N=26,mk=v=>{const q=S.paper(G.add(svg(DENT),canal(v)),{color:'#ecce93',to:'#d8b06b',lift:5,thick:0,rim:-1,rough:0,res,sh:.8,paint:c=>{c.strokeStyle='rgba(150,104,44,.15)';c.lineWidth=2;for(let k=-20;k<14;k++)for(const d of[-1,1]){c.beginPath();c.moveTo(d*20,k*17+16);c.quadraticCurveTo(d*60,k*17+2,d*120,k*17-24);c.stroke()}
     lv.forEach((l,j)=>{if(l<v-.001||l===0){tr(c,canal(l));c.fillStyle=BANDS[j%3];c.fill();c.strokeStyle='rgba(120,74,20,.42)';c.lineWidth=1.8;c.stroke()}})}});S.nodes=S.nodes.filter(k=>k!==q);return q.bake()};
   p.dentin=S.paper(svg(DENT),{lift:4,m,sh:.48});p.dentin.bakeAt=v=>{const i=Math.round(clamp(v)*N);return cache[i]||(cache[i]=mk(i/N))}}
  g.add(p.outer,p.hole,p.pulp,p.dead,p.hot,p.dentin);
  // light that spills from a living thread
  p.aura=S.dyn((c,t)=>{const k=p.auraA(t);if(k<=.01)return;const l=[];for(let y=-306;y<=-52;y+=16)l.push([4*clamp((-y-180)/130),y]);c.globalCompositeOperation='screen';c.lineCap='round';for(const[w,a]of[[46,.07],[30,.10],[17,.16]]){c.strokeStyle=`rgba(255,70,48,${a*k})`;c.lineWidth=w;lineTo(c,l);c.stroke()}c.globalCompositeOperation='source-over'});p.auraA=()=>0;g.add(p.aura);
  p.cream=S.paper(CI.crown,{...CRE,lift:4,thick:3,res,dir:'down',paint:face(CI,false)});p.yellow=S.paper(CI.crown,{...YEL,lift:4,thick:3,res,dir:'down',paint:face(CI,true)});g.add(p.cream,p.yellow);
  if(crown==='yellow')p.cream.t0=1e9;if(crown==='none'){p.cream.t0=1e9;p.yellow.t0=1e9}
  if(!alive)p.pulp.set(-1,{wipe:0});g.parts=p;return g};

 // root socket: thin pale lamina dura, then the dark ligament space
 const socket=(q,x,s=1,mir=1)=>{const g=S.group({x,s}),f=(d)=>{const o=G.offset(q.o,d)[0].map(([a,b])=>[a*mir,Math.min(b,-48)]);return[o]};g.add(S.paper(f(15),{color:'#f3dfb2',lift:0,thick:0,rim:0,rough:.8,shadow:0,res:1}),S.paper(f(8.5),{color:'pdl',lift:0,thick:0,rim:0,rough:.5,shadow:0,res:1.1}));return g};
 const speck=(seed,x0,x1,y0,y1,n)=>{const r=rng(seed),a=[];for(let i=0;i<n;i++)a.push([lerp(x0,x1,r()),lerp(y0,y1,r()),5+r()*12,r()]);return c=>{for(const[X,Y,R,k]of a){c.fillStyle=k>.5?'rgba(176,132,74,.85)':'rgba(196,154,94,.75)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.35)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}}};
 // upper jaw, crowns down. teeth: [kind, x, mirror, scale, hero options]
 const jaw=({x,y,s,order=0,teeth,pap=92,ext=260,seed=4})=>{const g=S.group({x,y,s,order}),p={teeth:[],sockets:[]},x0=-x/s-ext,x1=(1080-x)/s+ext,xs=teeth.map(t=>t[1]).sort((a,b)=>a-b);
  const edge=(X,mid,low,pw)=>{let a=xs[0]-420,b=xs[0];if(X>xs[xs.length-1]){a=xs[xs.length-1];b=a+420}else for(let i=1;i<xs.length;i++)if(X>=xs[i-1]&&X<=xs[i]){a=xs[i-1];b=xs[i]}const u=clamp((X-a)/(b-a)),d=1-Math.abs(u-.5)*2;return mid+(low-mid)*Math.pow(d,pw)};
  const cr=[],gm=[];for(let X=x0;X<=x1;X+=12){cr.push([X,edge(X,-52,-26,1.4)]);gm.push([X,edge(X,-26,pap,1.7)])}
  p.bone=S.paper([[...cr,[x1,-1000],[x0,-1000]]],{color:'bone',to:mix('bone','marrow',.25),lift:16,thick:4,res:1,paint:speck(seed,x0,x1,-760,-60,520)});g.add(p.bone);p.les=S.group();g.add(p.les);
  teeth.forEach(([q,X,mir=1,k=1])=>{const o=socket(q,X,k,mir);p.sockets.push(o);g.add(o)});p.over=S.group();g.add(p.over);
  const up=[];for(let X=x1;X>=x0;X-=14)up.push([X,-104+7*Math.sin(X/57)]);
  p.gum=S.paper([[...gm,...up]],{color:'gum',to:mix('gum','pulp',.25),lift:12,thick:4,res:1,paint:c=>{for(let X=x0;X<x1;X+=26)for(let j=0;j<4;j++){c.fillStyle='rgba(255,214,214,.16)';c.beginPath();c.arc(X+(j%2)*13,-84+j*17,3,0,7);c.fill()}}});g.add(p.gum);
  teeth.forEach(([q,X,mir=1,k=1,h])=>{const t=h?hero({x:X,s:k,...h}):plain(q,{x:X,mir,s:k});p.teeth.push(t);g.add(t);if(h&&!p.hero)p.hero=t});g.parts=p;return g};
 const ARCH=h=>[[LI,-196],[CA,-392],[CI,0,1,1,h],[CI,218,-1],[LI,414,-1],[CA,610,-1],[LI,800,-1]];

 // a slot across the root where the slice came from; lies over the tooth, in tooth coordinates
 const slot=(q=CI)=>{const g=S.group(),w=q.w(-172)+2,w2=q.w(-142);g.add(S.paper(`M${-w} -196 Q0 -186 ${w-3} -196 L${w2} -142 L${-w2-2} -142Z`,{color:'#2a1710',to:'#3b2117',lift:0,thick:0,rim:0,rough:.4,shadow:0,res:1.4}),
   S.paper(G.ellipse(-1,-141,w2,12),{color:'#efd49c',to:'#dcb877',lift:2,thick:2,rough:.3,res:1.6,paint:c=>{for(let k=1;k<6;k++){c.strokeStyle=k%2?'rgba(176,118,34,.75)':'rgba(255,246,214,.8)';c.lineWidth=2;c.beginPath();c.ellipse(-1,-141,w2*(1-k*.155),12*(1-k*.155),0,0,7);c.stroke()}c.fillStyle='#d8413a';c.beginPath();c.ellipse(-1,-141,9,2.8,0,0,7);c.fill()}}));return g};

 // ------------------------------------------------------------------ the ring tunnel, drawn at radius 330
 const slice=(o={})=>{const{R=330,r0=212,r1=44,n=9,seed=7,amp=.03,cols=['#e9c27c','#d2933a','#f4dca4'],thick=13,hi=1.3}=o,g=S.group(),p={rings:[],lit:[]},bl=r=>G.blob(0,0,r,r,{seed,amp,lobes:4}),rk=p.rk=k=>r0+(r1-r0)*k/n;
  p.under=S.paper(G.ellipse(0,0,r0+6),{color:'#7c211d',to:'#5a1512',lift:0,thick:0,rim:0,shadow:0,res:.8});g.add(p.under);
  p.core=S.group();p.disc=S.paper(G.blob(0,0,r1-3,r1-3,{seed:3,amp:.05}),{color:'#ef5148',to:'#c22f2b',lift:3,thick:2,res:2,paint:c=>{c.fillStyle='rgba(255,196,170,.55)';c.beginPath();c.ellipse(-r1*.28,-r1*.3,r1*.28,r1*.18,-.6,0,7);c.fill()}});p.core.add(p.disc);g.add(p.core);
  for(let k=n;k>=1;k--){const q=S.paper(G.add(bl(rk(k-1)+7),bl(rk(k))),{color:cols[k%cols.length],to:mix(cols[k%cols.length],'#8a5a1e',.14),lift:6,thick:2,rough:.8,res:clamp(420/rk(k-1),hi,3.4),sh:o.sh??.7,edge:mix(cols[k%cols.length],'#6b3f12',.5),px:0,py:0});p.rings[k]=q;g.add(q)}
  p.body=S.paper(G.add(bl(R),bl(r0)),{color:'#efd19a',to:'#dcb575',lift:20,thick,edge:'#b0803f',res:1.25,px:0,py:0,paint:c=>{const r=rng(9);for(let i=0;i<150;i++){const a=i/150*6.283+r()*.02,q=r0+6+r()*14,e=R-22-r()*22;c.strokeStyle=`rgba(150,100,40,${.10+r()*.12})`;c.lineWidth=1.4+r()*1.4;c.beginPath();c.moveTo(Math.cos(a)*q,Math.sin(a)*q);c.quadraticCurveTo(Math.cos(a+.05)*(q+e)/2,Math.sin(a+.05)*(q+e)/2,Math.cos(a+.02)*e,Math.sin(a+.02)*e);c.stroke()}
    tr(c,bl(R-9));c.strokeStyle='#c4934f';c.lineWidth=18;c.stroke();tr(c,bl(R-20));c.strokeStyle='rgba(110,68,20,.45)';c.lineWidth=2.2;c.stroke();for(const u of[.34,.68]){tr(c,bl(lerp(r0,R-20,u)));c.strokeStyle='rgba(158,106,44,.22)';c.lineWidth=2.5;c.stroke()}}});g.add(p.body);
  p.spill=pulse(S.glow({x:0,y:0,r:r1*4.2,color:'#ff4a3c',a:.5}),.55,'a');g.add(p.spill);p.gold=pulse(S.glow({x:0,y:0,r:r1*2.1,color:'#ffb27a',a:.32}),.8,'a');g.add(p.gold);
  pulse(p.disc,.07);g.parts=p;return g};
 // fine beam between the slot and the pulled-out slice
 const beam=(x0,y0,h0,cx,cy,r,t0,t1,order)=>S.dyn((c,t)=>{const k=clamp((t-t0)/.35)*clamp((t1-t)/.25);if(k<=0)return;const dx=cx-x0,dy=cy-y0,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;const a=[x0-nx*h0*.2,y0-h0],b=[x0,y0+h0],p=[cx+nx*-r+dx/L*-r*.12,cy+ny*-r],q=[cx+nx*r+dx/L*-r*.12,cy+ny*r];const g=c.createLinearGradient(x0,y0,cx,cy);g.addColorStop(0,`rgba(255,236,190,${.42*k})`);g.addColorStop(1,`rgba(255,236,190,${.10*k})`);c.fillStyle=g;c.beginPath();c.moveTo(...a);c.lineTo(...p);c.lineTo(...q);c.lineTo(...b);c.fill();c.strokeStyle=`rgba(255,240,205,${.75*k})`;c.lineWidth=3;c.beginPath();c.moveTo(...a);c.lineTo(...p);c.moveTo(...b);c.lineTo(...q);c.stroke()},{order});

 // high-speed handpiece, bur tip at 0,0 pointing up
 const handpiece=({x,y,s=1,rot=0,order=30,mir=1})=>{const g=S.group({x,y,s,rot,order,sx:mir});
  g.add(S.paper(G.strip([[4,128],[70,214],[150,330],[230,470],[330,680]],u=>u<.25?46:lerp(46,74,clamp((u-.25)/.25))),{color:'#4a6ba6',to:'#24406f',lift:16,thick:5,paint:c=>{c.strokeStyle='rgba(12,22,48,.4)';c.lineWidth=5;for(let k=0;k<9;k++){const u=k*24;c.beginPath();c.moveTo(150+u*.5-34,372+u-6);c.lineTo(150+u*.5+44,372+u-44);c.stroke()}}}),
   S.paper(G.strip([[112,276],[134,308]],62),{color:'gold',lift:4,thick:2}),
   S.paper(G.add(G.rrect(-7,20,14,60,4)),{color:'#b9c6d6',lift:6,thick:2,rough:.2}),
   S.paper('M0 -4 C12 -4 15 8 15 20 C15 34 11 42 7 46 L-7 46 C-11 42 -15 34 -15 20 C-15 8 -12 -4 0 -4Z',{color:'#f3cf62',to:'#b57a20',lift:8,thick:2,rough:.2,res:2,paint:c=>{c.strokeStyle='rgba(74,42,8,.75)';c.lineWidth=2.4;for(let k=-3;k<4;k++){c.beginPath();c.moveTo(k*8-10,48);c.quadraticCurveTo(k*8+4,22,k*8+8,-6);c.stroke()}}}),
   S.paper(G.rrect(-36,72,72,88,20),{color:'#5f82bd',to:'#2c4b80',lift:14,thick:5,paint:c=>{c.fillStyle='rgba(20,33,63,.25)';c.fillRect(-40,88,80,5);c.fillRect(-40,138,80,5)}}));return g};

 // dental film of the hero: closed canal, even ligament line, normal bone. w x h card, shared sprite
 const FW=236,FH=486,filmSheet=()=>S.paper(G.rrect(-FW/2,-FH/2,FW,FH,22),{color:'#dfe8f3',to:'#b7c6da',lift:16,thick:4,rough:.4,res:1.3,px:0,py:0,paint:c=>{c.save();c.beginPath();c.roundRect(-FW/2+13,-FH/2+13,FW-26,FH-26,13);c.clip();c.fillStyle='#0b1018';c.fillRect(-200,-300,400,600);c.translate(0,20);c.scale(.72,.72);
   c.fillStyle='#4d5a6b';c.beginPath();c.moveTo(-260,-60);c.quadraticCurveTo(-130,-20,-92,-52);c.lineTo(92,-52);c.quadraticCurveTo(130,-20,260,-60);c.lineTo(260,-460);c.lineTo(-260,-460);c.fill();const r=rng(12);for(let i=0;i<240;i++){c.strokeStyle=r()>.5?'rgba(150,166,184,.32)':'rgba(24,32,44,.42)';c.lineWidth=2.4;const X=r()*420-210,Y=-420+r()*360,a=r()*6.3;c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(a)*16,Y+Math.sin(a)*16);c.stroke()}
   const cl=d=>[G.offset(CI.o,d)[0].map(([a,b])=>[a,Math.min(b,-50)])];tr(c,cl(14));c.fillStyle='#dfe7f0';c.fill();tr(c,cl(8.5));c.fillStyle='#070a10';c.fill();tr(c,CI.o);c.fillStyle='#aeb9c6';c.fill();tr(c,CI.crown);c.fillStyle='#e9eef4';c.fill();
   const cr=svg(DENT)[0];c.save();c.beginPath();c.rect(-200,0,400,300);c.clip();tr(c,[cr]);c.fillStyle='#b6c0cc';c.fill();c.restore();c.restore()}});

 // ================================================================== b1  yellow, closed, probably alive
 S.script.cover_headline='Yellow. \u2009Closed. Probably alive.'; // same words, a hair more room between the first two
 S.headline('b1',{text:'Yellow. \u2009Closed.\nProbably alive.',sub:'Treat it or watch it?'});
 const HX=300,HY=1012,HS=1.05,SL={x:748,y:902,s:.705};
 const tA=at('b1','closed'),tL=at('b1','alive');
 const j1=jaw({x:HX,y:HY,s:HS,teeth:ARCH({m:1,alive:false})}),h1=j1.parts.hero,q1=h1.parts;
 j1.from(-.55,{y:'-=120'},1.1,'soft');h1.sway({rot:.5,period:5});
 const sl1=slot();h1.add(sl1);h1.kids.splice(h1.kids.indexOf(q1.cream),0,h1.kids.pop());sl1.from(tA,{a:0},.12,'out');
 q1.pulp.to(tL,{wipe:1},.55,'out');q1.auraA=t=>clamp((t-tL-.2)/.4)*(.55+.45*beat(t));
 const slotPt=(X,Y,s)=>[X,Y-168*s],[ax,ay]=slotPt(HX,HY,HS);
 const s1=slice();Object.assign(s1.o,{order:20});s1.set(-1,{x:SL.x,y:SL.y,s:SL.s});s1.from(tA,{x:ax,y:ay,s:.2,fold:80},.75,'soft').sway({rot:1.4,y:4,period:6});S.sfx(tA,'slide',.8);
 beam(ax+66,ay+4,16,SL.x,SL.y,330*SL.s*.96,tA+.55,B.b2.t0-.05,12);
 // the core is dull until the word
 const dull=S.paper(G.ellipse(0,0,46),{color:'#8d6a49',to:'#6e4e33',lift:0,thick:0,rim:0,shadow:0});s1.parts.core.add(dull);dull.exit(tL,{a:0},.3);for(const n of[s1.parts.spill,s1.parts.gold])n.from(tL,{a:0},.4,'out');s1.parts.disc.from(tL,{s:.3},.6,'spring');S.sfx(tL,'pop',.7);
 S.cam.to(-1,{s:1.16,x:-110,y:60},0).to(.2,{s:1.02,x:0,y:0},1.5,'io');S.cam.to(at('b1','pulp'),{s:1.06,x:34,y:0},tL-at('b1','pulp')+.6,'io').to(B.b2.t0-.2,{s:1,x:0,y:0},.7);

 // ================================================================== b2  twenty pulps under the microscope
 const t2=B.b2.t0,tTw=at('b2','twenty'),tRm=at('b2','removed'),tBc=at('b2','because'),tCl=at('b2','closing'),tOn=at('b2','only'),t1i=at('b2','one'),tInf=at('b2','inflamed'),end2=B.b3.t0-.25;
 j1.exit(t2-.15,{y:'-=780'},.6,'in');
 const pan=S.paper(G.rrect(-500,-352,1000,704,38),{x:540,y:984,order:4,color:'#1b2030',to:'#17223a',lift:24,thick:3,rough:.4}).from(t2-.1,{y:'+=760'},.6,'soft');pan.exit(end2,{y:'+=800'},.5,'in');S.sfx(t2,'whoosh',.5);
 const gx=i=>116+(i%4)*130,gy=i=>717+Math.floor(i/4)*130,PICK=13;
 s1.to(t2-.05,{x:311,y:986,s:.62},.5,'io').exit(tTw,{s:.17},.28,'in');
 {const mini=S.paper(G.blob(0,0,59,59,{seed:7,amp:.04}),{color:'#efd19a',to:'#dcb575',lift:9,thick:4,rough:.5,res:1.6,px:0,py:0,paint:c=>{for(const[r,k]of[[54,'#c4934f'],[45,'#d79c40'],[39,'#f6e8c4'],[33,'#e0b063'],[28,'#f2ddb0']]){c.beginPath();c.arc(0,0,r,0,7);c.strokeStyle=k;c.lineWidth=r>50?8:5;c.stroke()}c.fillStyle='#3a1a14';c.beginPath();c.arc(0,0,25,0,7);c.fill();c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.arc(-2,-4,24,0,7);c.fill()}});
  const coreS=S.paper(G.blob(0,0,23,23,{seed:4,amp:.07}),{color:'#e2766c',to:'#c4544c',lift:4,thick:3,rough:.4,res:2.4,px:0,py:0,paint:c=>{c.fillStyle='rgba(255,220,205,.5)';c.beginPath();c.ellipse(-7,-8,8,5,-.6,0,7);c.fill()}});
  const ringS=S.paper(G.add(G.ellipse(0,0,27),G.ellipse(0,0,15)),{color:'#f0d294',to:'#d79c40',lift:2,thick:1,rough:.3,res:2.4,px:0,py:0});
  S.nodes=S.nodes.filter(n=>![mini,coreS,ringS].includes(n));
  for(let i=0;i<20;i++){const X=gx(i),Y=gy(i),t=tTw+i*.028,g=S.group({x:X,y:Y,order:10+i*.01});
   const d=share(S.paper(G.ellipse(0,0,59),{lift:9,px:0,py:0}),mini),rg=share(S.paper(G.ellipse(0,0,27),{lift:2,px:0,py:0}),ringS);rg.from(tCl-.05+(i%4+Math.floor(i/4))*.045,{s:1.75,a:0},.35,'soft');g.add(d,rg);
   g.from(t,{x:311,y:986,rot:-90,s:.9},.5,'soft');g.exit(end2+(i%4)*.02,{y:'+=800'},.5,'in');
   const c=share(S.paper(G.ellipse(0,0,23),{x:X,y:Y,lift:4,px:0,py:0,order:12+i*.01}),coreS);c.from(t,{x:311,y:986,s:.9},.5,'soft');const tr0=tRm+(i%4+Math.floor(i/4)*.8)*.055;
   c.to(tr0,{x:X+27,y:Y-28,s:1.24,lift:22},.42,'back');if(i===PICK){c.to(t1i,{a:0},.12)}c.exit(end2+(i%4)*.02,{y:'+=800'},.5,'in')}
  S.sfx(tTw,'flip',.7);S.sfx(tRm,'pop',.5);
  // the one: hot red, dotted with dark cells
  const PX=gx(PICK)+27,PY=gy(PICK)-28,hot=S.paper(G.blob(0,0,23,23,{seed:4,amp:.09}),{x:PX,y:PY,order:19,color:'#ff3b2f',to:'#c91f1f',lift:26,thick:3,res:3,rough:.4,px:0,py:0,s:2,paint:c=>{const r=rng(5);for(let k=0;k<30;k++){const a=r()*6.3,q=Math.sqrt(r())*20;c.fillStyle='rgba(60,8,30,.9)';c.beginPath();c.arc(Math.cos(a)*q,Math.sin(a)*q,2.1,0,7);c.fill()}}});
  const hg=pulse(S.glow({x:PX,y:PY,r:130,color:'#ff5a3c',a:.6,order:18}),.5,'a');hg.from(t1i,{a:0},.3);hg.exit(end2,{y:'+=800'},.5,'in');hot.from(t1i,{s:1.34},.6,'spring').sway({rot:4,period:2.2});hot.exit(end2,{y:'+=800'},.5,'in');S.sfx(t1i,'pop',.8);
  // the eyepiece: what the microscope sees. Calm tissue slides past, then the inflamed one
  const LX=802,LY=868,LR=196,N=8,cw=430,strip=createCanvas(cw*N,430);{const c=strip.getContext('2d');for(let k=0;k<N;k++){c.save();c.beginPath();c.rect(k*cw,0,cw,430);c.clip();c.translate(k*cw,0);const r=rng(40+k),inf=k===N-1;c.fillStyle=inf?'#e88478':mix('#f3c6bf','#eeb4ae',r());c.fillRect(0,0,cw,430);
    for(let i=0;i<26;i++){const y=r()*470-20,h=r()*30;c.strokeStyle=inf?'rgba(190,50,50,.45)':(i%3?'rgba(214,116,116,.42)':'rgba(255,240,234,.6)');c.lineWidth=5+r()*12;c.beginPath();c.moveTo(-20,y);c.bezierCurveTo(cw*.3,y-40+h,cw*.6,y+40-h,cw+20,y+r()*30-15);c.stroke()}
    for(let i=0;i<22;i++){c.fillStyle='rgba(104,58,120,.8)';c.beginPath();c.ellipse(r()*cw,r()*430,11,3.6,r()*.8-.4,0,7);c.fill()}
    const vx=120+r()*190,vy=110+r()*200;c.fillStyle='rgba(196,62,58,.75)';c.beginPath();c.ellipse(vx,vy,34,22,r()*2,0,7);c.fill();c.strokeStyle='rgba(120,30,40,.6)';c.lineWidth=5;c.stroke();
    if(inf)for(let i=0;i<150;i++){const a=r()*6.3,q=Math.pow(r(),.6)*205,X=215+Math.cos(a)*q,Y=215+Math.sin(a)*q;c.fillStyle='#4a1a4e';c.beginPath();c.arc(X,Y,8.5+r()*2,0,7);c.fill();c.fillStyle='rgba(180,120,190,.5)';c.beginPath();c.arc(X-2.5,Y-2.5,2.8,0,7);c.fill()}
    c.restore()}}
  const tS=tBc,tE=tOn-.05,scan=t=>clamp((t-tS)/(tE-tS))*19;
  const lens=S.group({x:LX,y:LY,order:22});lens.add(S.paper(G.ellipse(0,0,LR+22),{color:'gold',to:'gold2',lift:24,thick:8,rough:.4}),S.paper(G.ellipse(0,0,LR+4),{color:'#23293a',lift:0,thick:0,shadow:0}));
  lens.add(S.dyn((c,t)=>{c.save();c.beginPath();c.arc(0,0,LR,0,7);c.clip();let u=0;if(t>=t1i)u=N-2+E.out(clamp((t-t1i)/.35));else if(t>=tS){const q=scan(t)*(N-2)/19,i=Math.floor(q);u=Math.min(N-2,i+E.io(clamp((q-i)*1.6)))}c.drawImage(strip,-215-u*cw,-215+Math.sin(t*1.3)*4);if(u%1>.01){}
    const g=c.createRadialGradient(-30,-40,LR*.5,0,0,LR);g.addColorStop(0,'rgba(20,10,20,0)');g.addColorStop(1,'rgba(30,8,20,.5)');c.fillStyle=g;c.fillRect(-LR,-LR,LR*2,LR*2);c.strokeStyle='rgba(255,255,255,.38)';c.lineWidth=12;c.lineCap='round';c.beginPath();c.arc(0,0,LR-24,3.5,4.4);c.stroke();c.restore()}));
  lens.from(at('b2','examined'),{x:'+=560',rot:40},.7,'soft').exit(end2,{y:'+=800'},.5,'in');S.sfx(at('b2','examined'),'slide',.5);
  // gold ring that visits all twenty
  S.dyn((c,t)=>{if(t<tS-.1||t>end2)return;let X,Y;const i=scan(t);if(t<t1i-.02){const a=Math.floor(i),b=Math.min(19,a+1),u=E.io(clamp((i-a)*1.4));X=lerp(gx(a),gx(b),u);Y=lerp(gy(a),gy(b),u)}else{const u=E.out(clamp((t-t1i)/.3));X=lerp(gx(19),PX-6,u);Y=lerp(gy(19),PY+6,u)}const k=clamp((t-tS+.1)/.2),r=t<t1i?66:lerp(66,70,clamp((t-t1i)/.3));c.globalAlpha=k;c.strokeStyle='#f4c14e';c.lineWidth=7;c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=8;c.beginPath();c.arc(X,Y,r,0,7);c.stroke();
   const dx=LX-X,dy=LY-Y,L=Math.hypot(dx,dy);c.lineWidth=3;c.globalAlpha=k*.6;c.beginPath();c.moveTo(X+dx/L*r,Y+dy/L*r);c.lineTo(LX-dx/L*(LR+22),LY-dy/L*(LR+22));c.stroke()},{order:21});
  S.text('1 of 20',{x:802,y:1212,size:142,color:'yellow',order:23,lift:10}).from(t1i,{s:.4,a:0},.5,'back').exit(end2,{y:'+=700'},.5,'in');
 }

 // ================================================================== b3  a living pulp walls itself in
 S.headline('b3',{text:'Pulp canal\nobliteration'});
 const t3=B.b3.t0,tT=at('b3','trauma'),tAd=at('b3','add'),tSh=at('b3','shut'),tY=at('b3','yellow'),end3=B.b4.t0-.1,X3=540,Y3=1016,S3=1.07;
 const j3=jaw({x:X3,y:Y3,s:S3,order:2,seed:9,teeth:[[CI,-218],[LI,-414],[CA,-610],[CI,0,1,1,{m:0,crown:'none',res:1.5}],[LI,196,-1],[CA,392,-1],[LI,590,-1]]}),h3=j3.parts.hero,q3=h3.parts;
 j3.from(t3-.3,{y:'-=780'},.7,'soft');S.sfx(t3-.2,'whoosh',.5);
 q3.yellow.t0=-1e9;q3.yellow.set(-1,{wipe:0}).to(tY-.15,{wipe:1},.75,'io');S.sfx(tY-.1,'slide',.6);
 h3.to(tT,{rot:4},.08,'out').to(tT+.09,{rot:0},.95,'spring');
 // seven layers land one after another
 {const n=7,d=(tSh-tAd+.1)/n;for(let k=0;k<n;k++){q3.dentin.to(tAd+k*d,{m:(k+1)/n},d*.7,'out');S.sfx(tAd+k*d,'tap',.28)}
  // specks of new dentin leaving the pulp for the walls
  const r=rng(6),F=[...Array(46)].map((_,i)=>({t:tAd-.25+i/46*(tSh-tAd),y:-250+r()*370,d:r()>.5?1:-1,v:.45+r()*.3,k:r()}));
  h3.add(S.dyn((c,t)=>{for(const f of F){const u=(t-f.t)/f.v;if(u<0||u>1)continue;const m=q3.dentin.get('m',t),w=Math.max(5,canal(m)[0].reduce((a,[x,y])=>Math.abs(y-f.y)<12?Math.max(a,x):a,0)),x=f.d*lerp(2,w+3,E.out(u));c.globalAlpha=clamp((1-u)*3)*clamp(u*6);c.fillStyle=f.k>.5?'#ffe9b0':'#f6bf4d';c.beginPath();c.arc(x,f.y+Math.sin(u*5+f.k*9)*4,3.4+f.k*2.4,0,7);c.fill()}}))}
 q3.auraA=t=>clamp((t-tAd)/1)*clamp((tY+.6-t)/.5)*(.35+.4*beat(t));
 const hb3=pulse(S.glow({x:0,y:-30,r:190,color:'#ff5a48',a:.34}),.8,'a');h3.add(hb3);hb3.from(at('b3','living'),{a:0},.4).exit(tSh,{a:0},.5);pulse(q3.pulp,.012,'s');
 // the knock
 {const bx=X3+116,by=Y3+196*S3,ball=S.group({x:bx+92,y:by+10,order:26,s:.98});ball.add(S.paper(G.ellipse(0,0,100),{color:'#e08a3c',to:'#a9521f',lift:26,thick:6,res:1.4,paint:c=>{c.strokeStyle='#4a2412';c.lineWidth=6;c.beginPath();c.moveTo(-104,0);c.quadraticCurveTo(0,22,104,0);c.moveTo(0,-104);c.quadraticCurveTo(-20,0,0,104);c.moveTo(-74,-74);c.quadraticCurveTo(4,-20,-62,80);c.moveTo(74,-74);c.quadraticCurveTo(0,-10,70,76);c.stroke();const r=rng(3);c.fillStyle='rgba(60,24,8,.22)';for(let i=0;i<240;i++){c.beginPath();c.arc(r()*200-100,r()*200-100,1.8,0,7);c.fill()}c.fillStyle='rgba(255,226,180,.25)';c.beginPath();c.ellipse(-36,-46,30,18,-.7,0,7);c.fill()}}));
  ball.from(tT-.5,{x:'+=520',y:'+=60',rot:-160},.5,'in');ball.to(tT+.02,{x:'+=560',rot:240},.95,'out').to(tT+.02,{y:'-=90'},.36,'out').to(tT+.38,{y:'+=330'},.57,'in');ball.t1=tT+1;
  const st=S.paper(G.star(0,0,44,104,9),{x:bx+6,y:by-4,order:25,color:'#ffe08a',to:'#f2a33a',lift:10,rot:8});st.from(tT,{s:.2,rot:-30},.2,'out').exit(tT+.26,{s:1.35,a:0},.25,'out');S.sfx(tT,'thud',.9)}
 S.cam.to(tAd-.3,{s:1.04,x:0,y:-4},1.6,'io').to(tSh+.5,{s:1,x:0,y:0},1,'io');

 // ================================================================== b4  twenty rings, twenty years
 const t4=B.b4.t0,tCo=at('b4','cohort'),t84=at('b4','84%'),tYr=at('b4','twenty'),tIn=at('b4','in'),end4=B.b5.t0-.12,CX=540,CY=986;
 const sl3=slot();h3.add(sl3);sl3.from(t4-.1,{a:0},.12);
 const R4=328,s4=slice({R:R4,r0:304,r1:28,n:20,amp:.012,seed:11,cols:['#cfa970','#b58e57'],thick:15,sh:.42}),p4=s4.parts;Object.assign(s4.o,{order:20});
 s4.set(-1,{x:CX,y:CY});s4.from(t4-.08,{x:X3,y:Y3-168*S3,s:.17,fold:80},.9,'soft').sway({y:3,period:6});S.sfx(t4-.08,'slide',.8);
 j3.exit(end4-.05,{y:'-=800'},.5,'in');
 const veil=S.dyn(c=>{const g=c.createRadialGradient(CX,CY,300,CX,CY,700);g.addColorStop(0,'rgba(20,20,30,.88)');g.addColorStop(1,'rgba(20,20,30,.70)');c.fillStyle=g;c.fillRect(-100,330,1280,1170)},{order:18});veil.from(t4+.05,{a:0},.6,'out').exit(end4-.05,{a:0},.45,'in');
 // lit copies of the rings, one a year
 {const step=(t84-.05-tIn-.15)/20,tC0=tIn+.15,rs=k=>(k===0?304:304-6.05*k)/p4.rk(k);p4.lit=[];
  for(let k=1;k<=20;k++){const un=p4.rings[k],sh=un.shape,t=tC0+(k-1)*step;const q=S.paper(sh,{color:k%2?'#ffdf7a':'#f7bb3c',to:k%2?'#f8c94a':'#e59f2a',lift:6,thick:2,rough:.8,res:clamp(420/p4.rk(k-1),1.3,3.4),sh:.42,edge:'#a8691a',px:0,py:0});s4.add(q);s4.kids.splice(s4.kids.indexOf(un)+1,0,s4.kids.pop());q.from(t,{a:0},.16,'out');p4.lit[k]=q;for(const z of[un,q])z.to(t84,{s:rs(k)},.65,'back');if(k%5===0)S.sfx(t,'tick',.4)}
  // the dial: 84 of 100 parts red, 16 dark
  const DR=178,dial=S.group();const a0=-90+360*.08,a1=a0+360*.84;dial.add(S.paper(G.ellipse(0,0,DR+5),{color:'#2a1512',lift:3,thick:3,rough:.3}),S.paper([[[0,0],...G.arc(0,0,0,DR,a1,a0+360)[0].slice(0,Math.ceil(G.arc(0,0,0,DR,a1,a0+360)[0].length/2))]],{color:'#4b2a1f',to:'#371c14',lift:1,thick:1,rough:.3,px:0,py:0}));
  const red=S.paper([[[0,0],...(()=>{const n=90,p=[];for(let i=0;i<=n;i++){const q=(a0+(a1-a0)*i/n)*Math.PI/180;p.push([DR*Math.cos(q),DR*Math.sin(q)])}return p})()]],{color:'#e2483f',to:'#bd302c',lift:7,thick:4,rough:.3,px:0,py:0,res:1.5});dial.add(red);pulse(red,.018);
  s4.add(dial);dial.from(t84,{s:.14},.65,'back');p4.dial=dial;
  // once the core has opened, the squeezed rings become one crisp sheet of twenty
  {const bl=q=>G.blob(0,0,q,q,{seed:11,amp:.012,lobes:4}),sq=S.paper(G.add(bl(306),bl(180)),{color:'#f7bb3c',to:'#e59f2a',lift:3,thick:0,rim:0,res:1.5,rough:.3,px:0,py:0,paint:c=>{for(let k=1;k<=20;k++){tr(c,bl(304-6.05*(k-1)));c.fillStyle=k%2?'#ffd96c':'#e3a02f';c.fill();c.strokeStyle='rgba(120,70,14,.55)';c.lineWidth=1.5;c.stroke()}}});s4.add(sq);s4.kids.splice(s4.kids.indexOf(dial),0,s4.kids.pop());sq.from(t84+.12,{a:0,s:.9},.4,'out');for(let k=1;k<=20;k++){p4.rings[k].t1=t84+.55;p4.lit[k].t1=t84+.55}}
  const num=S.text('84%',{x:-2,y:18,size:138,color:'#fff6e6',lift:9,sh:.9});s4.add(num);num.from(t84+.12,{s:.3,a:0},.5,'back');const est=S.text('estimated',{x:-2,y:104,size:42,weight:600,color:'#ffe3cf',lift:4});s4.add(est);est.from(t84+.3,{a:0,y:'+=14'},.35,'out');
  S.sfx(t84,'pop',.8);for(const n of[p4.spill,p4.gold])n.to(t84,{a:0},.3);
  // on 'twenty' a light runs back out through all twenty rings
  s4.add(S.dyn((c,t)=>{const u=(t-tYr)/.9;if(u<0||u>1)return;c.globalCompositeOperation='screen';c.strokeStyle=`rgba(255,240,180,${.8*(1-u)})`;c.lineWidth=16;c.beginPath();c.arc(0,0,lerp(182,322,E.out(u)),0,7);c.stroke();c.globalCompositeOperation='source-over'}))
  // year counter on the rim
  const yr=S.dyn((c,t)=>{const k=clamp(Math.floor((t-tC0)/step)+1,1,20),w=196;c.fillStyle='rgba(3,9,32,.4)';c.beginPath();c.roundRect(-w/2+3,-32+8,w,64,32);c.fill();c.fillStyle='#1b2030';c.beginPath();c.roundRect(-w/2,-32,w,64,32);c.fill();c.strokeStyle='#f4c14e';c.lineWidth=4;c.stroke();c.font=font(40,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#f4ecdc';c.fillText('Year '+k,0,14)},{x:0,y:296});s4.add(yr);yr.from(tC0,{s:.4,a:0},.35,'back').to(tYr,{s:1.28},.16,'out').to(tYr+.16,{s:1},.5,'spring');S.sfx(tYr,'tap',.6);}

 // ================================================================== b5  ten teeth, four without a normal response
 const t5=B.b5.t0,tTe=at('b5','tests'),t40=at('b5','40%'),tEp=at('b5','ept'),tHe=at('b5','healthy'),end5=B.b6.t0-.1;
 const FOUR=[1,3,5,9],tx=i=>148+(i%5)*196,ty=i=>i<5?826:1158,small=plain(CI,{yel:true,canalCol:null,res:1}).sheet;S.nodes=S.nodes.filter(n=>n!==small&&n!==small.parent);
 s4.exit(end4,{x:tx(2),y:ty(2)-60,s:.05,rot:60},.5,'in');
 const film=filmSheet();S.nodes=S.nodes.filter(n=>n!==film);
 const fx=i=>157+i*255,FYc=1080,four=[];
 for(let i=0;i<10;i++){const f=FOUR.indexOf(i),g=S.group({x:tx(i),y:ty(i),s:.49,order:10+i*.1}),n=share(S.paper(CI.o,{lift:16}),small);g.add(n);g.from(t5-.15+(i%5)*.06+(i>4?.12:0),{y:'-=700',rot:i%2?8:-8},.7,'soft');
  if(f<0){const k=[0,2,4,6,7,8].indexOf(i);g.to(t40+.02,{x:508+k*92,y:762,s:.27},.7,'io').to(t40+.02,{a:.72},.6);n.to(t40+.02,{shade:.42},.6);g.exit(end5,{y:'-=300',a:0},.4,'in')}
  else{const F=S.group({x:fx(f),y:1098,order:12+f*.1,s:1});g.to(t40-.05+f*.05,{x:fx(f),y:1098,s:.8},.65,'back');
   // the weak answer: a dull spark at the edge that never climbs
   
   for(const T of[at('b5','respond')+f*.1,at('b5','normally')+.35+f*.1])g.add(S.dyn((c,t)=>{const u=(t-T)/.75;if(u<0||u>1)return;const y=lerp(262,96,E.out(u)),k=(1-u)*.85;c.globalCompositeOperation='screen';c.save();c.translate(0,y);c.scale(1,.55);const gr=c.createRadialGradient(0,0,0,0,0,84);gr.addColorStop(0,`rgba(255,250,220,${k})`);gr.addColorStop(.45,`rgba(255,240,190,${.4*k})`);gr.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=gr;c.fillRect(-84,-84,168,168);c.restore();c.globalCompositeOperation='source-over'}));
   const badge=S.group({x:62,y:176,s:1.25});badge.add(S.paper(G.ellipse(0,0,38),{color:'#9aa7b8',to:'#71809a',lift:8,thick:3}),S.paper(G.tf(svg(D.bolt),{s:.165}),{color:'#39455c',lift:1,thick:0,rough:.2,res:2.5}));badge.add(S.dyn((c,t)=>{const u=t-(t40+.7+f*.12);if(u<0)return;const fl=clamp(u/.15)*(.55+.45*Math.sin(t*29+f*2)*Math.sin(t*11));c.globalAlpha*=clamp(fl);c.strokeStyle='#cfd8e4';c.lineWidth=5;c.lineCap='round';for(let a=0;a<6;a++){const q=(a*60+15)*Math.PI/180;c.beginPath();c.moveTo(Math.cos(q)*46,Math.sin(q)*46);c.lineTo(Math.cos(q)*56,Math.sin(q)*56);c.stroke()}}));g.add(badge);badge.from(t40+.45+f*.1,{s:0,rot:-40},.4,'back');
   const tf=tHe-.12+f*.09;n.to(tf,{flip:88},.2,'in');n.t1=tf+.2;badge.exit(tf,{s:0},.18,'in');g.exit(tf+.2,{a:.99},.02);
   const q=share(S.paper(G.rrect(-FW/2,-FH/2,FW,FH,22),{lift:16,px:0,py:0}),film);q.from(tf+.2,{flip:-88},.28,'out');F.add(q);const ck=S.group({x:70,y:-196});ck.add(S.paper(G.ellipse(0,0,40),{color:'green',to:'#4fae5d',lift:9,thick:3,res:1.6}),S.paper(G.tf(svg(D.check),{x:3,y:3,s:.2}),{color:'#fffdf6',lift:2,thick:1,rough:.2,res:2.5}));F.add(ck);ck.from(tf+.5,{s:0,rot:-60},.4,'back');F.show(tf+.2);S.sfx(tf+.15,'flip',.4);
   F.y0=1080;F.set(-1,{y:1072});four.push(F)}}
 // the pulp tester walks the edges
 {const pr=S.group({x:tx(0),y:ty(0)+140,order:24,s:.92});pr.add(S.paper('M-5 0 L5 0 L13 78 L-13 78Z',{color:'#dfe7f1',to:'#9fb0c8',lift:8,thick:2,rough:.2}),S.paper(G.rrect(-32,72,64,400,26),{color:'#24478c',to:'#14213f',lift:18,thick:5,paint:c=>{c.fillStyle='#f4c14e';c.fillRect(-40,104,80,9)}}),S.paper(G.tf(svg(D.bolt),{y:176,s:.24}),{color:'cream',lift:3,thick:1,rough:.2,res:2}));
  pr.set(-1,{rot:-24});const a=t5+.45,b=tTe+1.35,d=(b-a)/10;pr.from(a-.45,{x:'-=300',y:'+=420'},.42,'soft');const ord=[0,1,2,3,4,9,8,7,6,5];ord.forEach((i,k)=>{if(k)pr.to(a+k*d-d*.55,{x:tx(i),y:ty(i)+140},d*.5,'io');
   S.dyn((c,t)=>{const u=(t-(a+k*d))/.45;if(u<0||u>1)return;c.globalAlpha=1-u;c.strokeStyle='#ffd766';c.lineWidth=6*(1-u)+1;c.beginPath();c.arc(tx(i),ty(i)+134,12+44*E.out(u),0,7);c.stroke()},{order:23});if(k%2===0)S.sfx(a+k*d,'tick',.3)});
  pr.exit(b+.05,{x:'-=260',y:'+=520'},.5,'in');
  S.text('40%',{x:246,y:742,size:160,color:'yellow',order:22,lift:12}).from(t40-.02,{s:.3,a:0},.5,'back').exit(end5,{x:'-=520'},.4,'in');S.sfx(t40,'pop',.8)}

 // ================================================================== b6  sixty-two of sixty-two
 S.headline('b6',{text:'Another series\ndisagrees'});
 const t6=B.b6.t0,tEv=at('b6','every'),tLe=at('b6','lesion'),end6=B.b7.t0-.2;
 four.forEach((F,i)=>{F.to(t6-.05+i*.03,{x:98+i*88,y:742,s:.335},.65,'io');F.exit(end6,{y:'-=300',a:0},.4,'in')});
 {const rows=[16,15,16,15],SH=124,Y0=838,les=S.paper(G.blob(0,0,122,112,{seed:5,amp:.12}),{color:'#ff5b49',to:'#d8332c',lift:3,thick:2,res:.5,px:0,py:0,paint:c=>{c.fillStyle='rgba(50,8,10,.75)';c.beginPath();c.ellipse(4,-22,62,48,0,0,7);c.fill()}});S.nodes=S.nodes.filter(n=>n!==les);const tiny=plain(CI,{yel:true,canalCol:null,res:.42}).sheet;S.nodes=S.nodes.filter(n=>n!==tiny&&n!==tiny.parent);
  let id=0;rows.forEach((n,r)=>{const g=S.group({x:0,y:Y0+r*SH,order:14+(3-r)*.1});g.add(S.paper(G.rrect(42,0,996,SH+(r<3?4:0),r===0||r===3?16:3),{color:r%2?'#22365f':'#1c2b4d',to:r%2?'#1d2f54':'#182542',lift:14,thick:3,rough:.4}));
   for(let i=0;i<n;i++){const X=540+(i-(n-1)/2)*61.5,Y=77,k=.147,T=tEv+id/62*(tLe+.1-tEv);const q=S.group({x:X,y:Y,s:k});const w=share(S.paper(G.blob(0,0,122,112,{seed:5}),{x:4,y:-336,lift:3,px:0,py:0}),les);w.from(T,{s:0},.3,'back');q.add(w,share(S.paper(CI.o,{lift:7}),tiny));g.add(q);id++}
   g.from(t6+.28+r*.14,{fold:90},.4,'soft');S.sfx(t6+.33+r*.14,'flip',.4);g.exit(end6+(3-r)*.05,{fold:90},.25,'in')});
  const c=S.counter({x:735,y:744,size:136,suffix:' of 62',color:'#ff6a55',order:22,from:0,lift:10});c.from(tEv-.05,{s:.5,a:0},.4,'back').to(tEv,{v:62},tLe+.1-tEv,'lin').exit(end6,{x:'+=640'},.4,'in')}

 // ================================================================== b7  the apex before the bur
 S.headline('b7',{text:'No response?\nCheck the apex.'});
 const t7=B.b7.t0,tCh=at('b7','check'),tAp=at('b7','apex'),tBu=at('b7','bur'),end7=B.b8.t0-.2,X7=470,Y7=1034,S7=1.13;
 const j7=jaw({x:X7,y:Y7,s:S7,order:2,seed:14,teeth:ARCH({m:1,res:1.6})}),h7=j7.parts.hero;j7.from(t7-.3,{y:'-=860'},.7,'soft');j7.exit(end7,{y:'-=860'},.55,'in');h7.parts.auraA=t=>.5+.4*beat(t);S.sfx(t7-.2,'whoosh',.5);
 {const hp=handpiece({x:X7+116,y:Y7+140,s:1.25,rot:-70,order:26});hp.from(t7+.05,{x:'+=560',y:'+=300'},.75,'out').sway({x:1.5,y:1.5,period:.16});hp.to(tAp,{x:'+=100',y:'+=30'},.35,'out').to(at('b7','reach'),{x:'-=62',y:'-=20'},.4,'io').exit(tBu-.05,{x:'+=700',y:'+=380'},.6,'in');S.sfx(tBu,'whoosh',.6);
  const LR=206,lx=X7+6,ly=884,k=2.55,g=S.group({x:lx,y:ly,order:22});
  // handle first, then rim, then the magnified root tip
  g.add(S.paper(G.strip([[-150,152],[-420,400]],[44,60]),{color:'#1f3a72',to:'#14213f',lift:22,thick:7}),S.paper(G.strip([[-136,140],[-196,195]],54),{color:'gold2',lift:6,thick:3}),S.paper(G.ellipse(0,0,LR+24),{color:'gold',to:'gold2',lift:30,thick:9,rough:.4}));
  const L=p=>p.map(([a,b])=>[(a-4)*k,(b+262)*k]),clipR=o=>[L(o)],pdl=G.offset(CI.o,8.5)[0];
  g.add(S.paper(G.ellipse(0,0,LR),{color:'bone',to:'#d3ab6c',lift:0,thick:0,rim:0,shadow:0,rough:.2,res:1.5,paint:c=>{speck(33,-230,230,-230,230,70)(c);tr(c,clipR(G.offset(CI.o,17)[0]));c.fillStyle='#fbeec9';c.fill();tr(c,clipR(pdl));c.fillStyle='#4b2a1f';c.fill();c.strokeStyle='rgba(222,140,120,.55)';c.lineWidth=2.6;const o=CI.o[0];for(let i=0;i<o.length;i+=1){const a=L([o[i]])[0],b=L([pdl[i]])[0];if(o[i][1]>-150)continue;c.beginPath();c.moveTo(...a);c.lineTo(b[0]+3,b[1]+3);c.stroke()}
    tr(c,clipR(CI.o[0]));c.fillStyle='#cfa463';c.fill();tr(c,clipR(svg(DENT)[0]));c.fillStyle='#ecce93';c.fill();c.strokeStyle='rgba(150,104,44,.2)';c.lineWidth=3;for(let i=0;i<14;i++)for(const d of[-1,1]){c.beginPath();c.moveTo(d*16,i*34-70);c.quadraticCurveTo(d*70,i*34-96,d*170,i*34-150);c.stroke()}
    const cn=L(canal(1)[0]);tr(c,[cn]);c.fillStyle='#d8413a';c.fill();c.strokeStyle='rgba(120,30,20,.6)';c.lineWidth=2;c.stroke()}}));
  // gold light runs the ligament line, side to side, and finds it even
  const pl=L(pdl.filter(([a,b])=>b<-150));const run=S.dyn((c,t)=>{const u=E.io(clamp((t-tAp-.35)/1.1));if(u<=0)return;c.save();c.beginPath();c.arc(0,0,LR-3,0,7);c.clip();c.lineCap=c.lineJoin='round';const n=Math.max(2,Math.round(pl.length*u)),a=pl.slice(0,n);c.strokeStyle='rgba(255,214,102,.35)';c.lineWidth=20;lineTo(c,a);c.stroke();c.strokeStyle='#ffd766';c.lineWidth=7;lineTo(c,a);c.stroke();c.restore()});g.add(run);
  g.add(S.dyn(c=>{c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=11;c.lineCap='round';c.beginPath();c.arc(0,0,LR-22,3.5,4.3);c.stroke()}));
  g.from(tAp-.42,{x:'-=560',y:'+=260',rot:-30},.6,'soft').sway({rot:1,period:4}).exit(end7,{x:'-=760',y:'+=200'},.5,'in');S.sfx(tAp,'tap',.7)}

 // ================================================================== b8  two reasons to treat
 S.headline('b8',{text:'Two \u2009reasons\nto treat'});
 const t8=B.b8.t0,tTh=at('b8','teeth'),tSt=at('b8','statement'),tRs=at('b8','reserves'),tTm=at('b8','treatment'),tIr=at('b8','irreversible'),tPu=at('b8','pulpitis'),tA8=at('b8','apical'),tPe=at('b8','periodontitis'),end8=B.b9.t0-.15,X8=540,Y8=1010,S8=.75,GP=342/S8,ED=Y8+264*S8;
 const hh={m:1,res:1.3},j8=jaw({x:X8,y:Y8,s:S8,order:2,seed:21,pap:34,ext:760,teeth:[[CI,0,1,1,hh],[CI,-GP,1,1,hh],[CI,GP,1,1,hh]]}),[m8,l8,r8]=j8.parts.teeth;j8.from(t8-.3,{y:'-=800'},.7,'soft');
 m8.parts.auraA=t=>1.2+.7*beat(t);l8.parts.auraA=t=>t<tIr?1.2+.7*beat(t):1.5+1.1*Math.max(beat(t*2.1),0);r8.parts.auraA=t=>(1.2+.7*beat(t))*clamp((tA8+.2-t)/.4);
 l8.parts.hot.to(tIr,{a:1},.35,'out');l8.parts.dentin.to(tIr,{m:.8},.5,'back');
 const lg=pulse(S.glow({x:0,y:-150,r:250,color:'#ff4a2c',a:.62}),.5,'a',t=>beat(t*2.1));l8.add(lg);lg.from(tIr,{a:0},.4);S.sfx(tIr,'pop',.6);
 r8.parts.dead.to(tA8,{a:1},.45,'out');r8.parts.dentin.to(tA8,{m:.9},.4,'out');
 {const L=S.group({x:GP+4,y:-318});L.add(S.paper(G.blob(0,0,86,78,{seed:8,amp:.12}),{color:'#ee5042',to:'#bd302b',lift:0,thick:0,rim:.6,res:1.4}),S.paper(G.blob(2,-2,66,60,{seed:8,amp:.12}),{color:'#5a1f1a',to:'#33110e',lift:0,thick:0,rim:-1,res:1.4}));j8.parts.les.add(L);L.from(tPe-.05,{s:0},.8,'back');S.sfx(tPe,'pop',.6)}
 [-1,0,1].forEach((d,i)=>{const x=X8+d*342,go=d<0?tPu:d>0?tPe+.3:null;
  // a bur waits under each tooth; the statement drops a gate in front of all three
  const h=handpiece({x,y:ED+14,s:.9,rot:d*7,order:28+i*.1,mir:d||1});h.from(tTh-.1+i*.09,{y:'+=300'},.55,'soft').sway({x:1.2,y:1.2,period:.17,phase:i*.3});S.sfx(tTh+i*.09,'slide',.35);
  h.to(tRs-.12,{y:'+=50'},.22,'out').to(tTm,{y:'-=16'},.14,'out').to(tTm+.14,{y:'+=16'},.3,'bounce');
  const w=206,a=S.group({x:x-114,y:ED+31,order:31}),arm=S.paper(G.rrect(-14,-17,w+28,34,12),{color:'#f4c14e',to:'#e0a22e',lift:14,thick:5,rough:.3,px:0,py:0,paint:c=>{c.fillStyle='#1b2338';for(let k=0;k<6;k++){c.beginPath();c.moveTo(k*42-2,-20);c.lineTo(k*42+18,-20);c.lineTo(k*42-2,20);c.lineTo(k*42-22,20);c.fill()}}});
  a.add(arm,S.paper(G.ellipse(0,0,25),{color:'#dfe7f1',to:'#93a6c2',lift:9,thick:4}),S.paper(G.ellipse(0,0,9),{color:'#1b2338',lift:1,thick:0}));a.from(tSt-.12+i*.07,{y:'+=260'},.45,'soft');arm.set(-1,{rot:-90});arm.to(tRs-.14+i*.05,{rot:0},.42,'bounce').to(tTm+.05,{rot:-3},.08,'out').to(tTm+.13,{rot:0},.3,'spring');
  if(go){arm.to(go,{rot:-90},.45,'back');h.to(go+.18,{y:`-=${50+34}`},.5,'back');S.sfx(go,'thud',.5);S.sfx(go+.2,'whoosh',.4)}
  a.exit(end8-.05,{y:'+=280'},.35,'in');h.exit(end8-.1,{y:'+=420'},.4,'in')});
 S.sfx(tRs,'thud',.7);
 [[202,'Irreversible pulpitis',tIr],[878,'Apical periodontitis',tA8]].forEach(([x,l,t],i)=>S.tag(l,{x,y:674,size:33,color:i?'cream':'gold',order:32}).from(t,{s:.5,a:0},.4,'back').exit(end8,{a:0,y:'-=40'},.3,'in'));

 // ================================================================== b9  watch, recall, recheck the apex
 S.headline('b9',{text:'Watch. Recall.\nRecheck the apex.'});
 const t9=B.b9.t0,tTr=at('b9','trial'),tKe=at('b9','keep'),tRe=at('b9','recalls'),tSy=at('b9','symptoms'),tA9=at('b9','apex'),tDe=at('b9','decide'),tC9=at('b9','color');
 // the middle tooth is our tooth: glide to it, and its white neighbours come back
 j8.to(t9-.12,{x:HX,y:HY,s:HS},.7,'io');j8.exit(t9+.5,{a:0},.3,'lin');
 const j9=jaw({x:HX,y:HY,s:HS,order:3,seed:4,teeth:ARCH({m:1})}),h9=j9.parts.hero,q9=h9.parts;j9.from(t9+.42,{a:0},.35,'lin');q9.auraA=t=>.55+.45*beat(t);
 // a trial that was never run: two empty boxes
 {const g=S.group({x:752,y:905,order:24});g.add(S.paper(G.rrect(-240,-205,480,410,14),{color:'cream',to:'#eadfc4',lift:26,thick:4,res:1.2,paint:c=>{c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=PAL.navy;c.font=font(50,700);c.fillText('Treat',-112,-118);c.fillText('Wait',112,-118);c.strokeStyle='rgba(42,84,160,.55)';c.lineWidth=5;c.setLineDash([16,13]);for(const x of[-208,16]){c.beginPath();c.roundRect(x,-84,192,250,14);c.stroke()}c.setLineDash([])}}));
  g.set(-1,{rot:3});g.from(tTr-.3,{x:'+=560',rot:26},.6,'soft').sway({rot:1.2,period:2.6});g.exit(tKe-.15,{y:'+=720',rot:-24},.55,'in');S.sfx(tTr-.25,'slide',.6)}
 // slice waits behind the recall films
 const s9=slice();Object.assign(s9.o,{order:20});s9.set(-1,{x:SL.x,y:SL.y,s:SL.s});const sl9=slot();h9.add(sl9);h9.kids.splice(h9.kids.indexOf(q9.cream),0,h9.kids.pop());
 const tSl=tRe+.55;sl9.from(tSl,{a:0},.12);s9.from(tSl,{x:ax,y:ay,s:.2,fold:80},.75,'soft').sway({rot:1.4,y:4,period:6});beam(ax+66,ay+4,16,SL.x,SL.y,330*SL.s*.96,tSl+.6,S.dur+9,12);
 for(let i=0;i<5;i++){const g=S.group({x:752+(i-2)*7,y:912-(i-2)*5,rot:(i-2)*2.2,order:26-i*.1,s:1.06}),n=share(S.paper(G.rrect(-FW/2,-FH/2,FW,FH,22),{lift:16,px:0,py:0}),film);g.add(n);g.from(tKe-.1+i*.05,{x:'+=560',rot:30},.5,'soft');const t=tRe+.02+i*.2;g.exit(t,{y:'-=70',fold:88,x:'+=40'},.3,'in');S.sfx(t,'flip',.45)}
 // gold light leaves the crown, climbs the root and rings the tip
 h9.add(S.dyn((c,t)=>{const u=E.io(clamp((t-tA9+.45)/.6));if(u<=0)return;const k=1-clamp((t-tA9-.15)/.4);if(k>0&&u<1.01){const y=lerp(60,-322,u);c.globalCompositeOperation='screen';for(const[r,a]of[[60,.14],[36,.25],[18,.6]]){c.fillStyle=`rgba(255,206,92,${a*k})`;c.beginPath();c.arc(4*u,y,r,0,7);c.fill()}c.globalCompositeOperation='source-over'}
  const v=clamp((t-tA9-.05)/.45);if(v>0){const z=(t-tC9)/.5,r=lerp(110,51,E.out(v))+2*Math.sin(t*3)+(z>0&&z<1?16*Math.sin(z*Math.PI):0);c.globalAlpha=v;c.strokeStyle='rgba(255,214,102,.35)';c.lineWidth=17;c.beginPath();c.arc(4,-290,r,0,7);c.stroke();c.strokeStyle='#ffd766';c.lineWidth=8;c.beginPath();c.arc(4,-290,r,0,7);c.stroke()}}));S.sfx(tA9,'pop',.7);
 q9.yellow.to(tC9,{shade:.06},.7,'io');S.sfx(tC9,'tick',.5);S.cam.to(tC9-.2,{s:1.03,x:-14,y:0},2,'io');

 S.coverAt=B.b1.t1-.12;S.coverCam={s:1.03,x:0,y:60};
};
