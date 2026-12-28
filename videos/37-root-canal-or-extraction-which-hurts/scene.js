// Shadow theatre. A lantern on a rail throws two teeth onto a pale wall: left is always root canal, right is always extraction.
// Shadow height = pain. Claws = pain that is feared, a plain tooth = pain that was reported. Only b3 has a scale on the wall.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font})=>{
 const Y0=1120,PT=47,CX={L:250,R:830},W0=636,B=S.B,at=S.at.bind(S),PI=Math.PI,rad=PI/180;
 // clip a polygon by a convex cell given as half planes [nx,ny,d]: keep nx*x+ny*y<=d
 const cut=(shape,planes)=>shape.map(p=>{let q=p;for(const[a,b,d]of planes){const o=[];for(let i=0;i<q.length;i++){const u=q[i],v=q[(i+1)%q.length],fu=a*u[0]+b*u[1]-d,fv=a*v[0]+b*v[1]-d;if(fu<=0)o.push(u);if(fu<0!==fv<0){const k=fu/(fu-fv);o.push([lerp(u[0],v[0],k),lerp(u[1],v[1],k)])}}q=o;if(!q.length)break}return q}).filter(p=>p.length>2);

 // ---------------------------------------------------------------- the set
 S.world('house');S.opts.scrim=false;
 S.paper(G.rect(-220,W0-6,1520,540),{color:'#f1e2bf',to:'#e0c48f',z:-60,order:-300,lift:0,thick:0,rim:0,rough:.4,shadow:0,tex:.8,px:0,py:0,paint:c=>{const r=rng(12);for(let i=0;i<46;i++){c.fillStyle=`rgba(150,104,48,${.03+r()*.05})`;c.beginPath();c.ellipse(r()*1300-100,W0+r()*480,40+r()*90,14+r()*30,r()*3,0,7);c.fill()}}});
 // lantern: hangs from the rail, can be let down to the floor
 const lan=S.group({x:470,y:W0,order:-60,z:20}),body=S.group({y:340}),ctl=S.group({m:1});
 const SW={rot:1.5,period:3.6};
 const lr=t=>lan.get('rot',t)+SW.rot*Math.sin(t/SW.period*2*PI)*clamp(ctl.get('s',t)),lx=t=>lan.get('x',t)-Math.sin(lr(t)*rad)*body.get('y',t),ly=t=>W0+Math.cos(lr(t)*rad)*body.get('y',t);
 const fl=noise1(5),light=t=>ctl.get('m',t)*(1+.05*fl(t*7));
 S.dyn((c,t)=>{const x=lx(t),y=ly(t),I=light(t);c.save();c.beginPath();c.rect(-220,W0-6,1520,Y0-W0+20);c.clip();
  let g=c.createRadialGradient(x,y,20,x,y,820);g.addColorStop(0,'rgba(255,248,220,.0)');g.addColorStop(.35,'rgba(150,96,34,.05)');g.addColorStop(.7,'rgba(104,62,24,.30)');g.addColorStop(1,'rgba(58,36,26,.62)');c.fillStyle=g;c.fillRect(-220,W0-6,1520,520);
  if(I<1){c.fillStyle=`rgba(16,24,50,${clamp((1-I)*.72)})`;c.fillRect(-220,W0-6,1520,520)}
  g=c.createRadialGradient(x,y,10,x,y,420);const a=clamp(I)*.8;g.addColorStop(0,`rgba(255,250,226,${a})`);g.addColorStop(.4,`rgba(255,238,190,${a*.45})`);g.addColorStop(1,'rgba(255,230,170,0)');c.fillStyle=g;c.fillRect(-220,W0-6,1520,520);c.restore()},{z:-60,order:-295});
 // rail
 S.paper(G.rrect(-120,W0-16,1320,24,8),{color:'gold',to:'gold2',z:-20,order:-140,lift:12,thick:4,rough:.5});
 // floor
 const floor=S.paper(G.rect(-220,Y0,1520,1000),{color:'#35588f',to:'#16233f',gx:0,z:-30,order:-200,lift:0,thick:0,rough:.7,rim:1.2,px:0,py:0,paint:c=>{const g=c.createLinearGradient(0,Y0,0,Y0+230);g.addColorStop(0,'#213a66');g.addColorStop(1,'#33588f');c.fillStyle=g;c.fillRect(-220,Y0,1520,230);c.strokeStyle='rgba(8,16,40,.30)';c.lineWidth=3;for(let i=-9;i<=9;i++){c.beginPath();c.moveTo(540+i*92,Y0);c.lineTo(540+i*150,Y0+230);c.stroke()}const h=c.createLinearGradient(0,Y0+230,0,Y0+700);h.addColorStop(0,'#1c2f55');h.addColorStop(1,'#22395f');c.fillStyle=h;c.fillRect(-220,Y0+230,1520,800)}});
 // light pool on the floor
 S.dyn((c,t)=>{const I=light(t);c.save();c.translate(lx(t),Y0+130);c.scale(1,.24);const g=c.createRadialGradient(0,0,10,0,0,520);g.addColorStop(0,`rgba(255,214,130,${.42*clamp(I)})`);g.addColorStop(1,'rgba(255,214,130,0)');c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(-520,-520,1040,1040);c.restore()},{z:-30,order:-199});

 // ---------------------------------------------------------------- shadows on the wall
 const SH='#17233f',SS=.744,TF=d=>G.tf(G.svg(d),{y:308}),flat={color:SH,to:'#101a33',shadow:0,lift:0,thick:0,rim:0,lit:0,tex:.35,rough:.8,px:0,py:0};
 const lean=(g,k)=>{const b=g.get.bind(g);g.get=(p,t)=>p==='x'?b('x',t)-(lx(t)-540)*k:b(p,t);return g};
 const mkShadow=(cx,dir,h)=>{const g=lean(S.group({x:cx,y:Y0-h,z:-55,order:-280}),.1);const soft=S.paper(TF(D.lowerMolar),{...flat,x:dir*13,y:-5,s:SS*1.045,a:.24}).sway({x:3,rot:.5,period:1.9,phase:dir*.2}),core=S.paper(TF(D.lowerMolar),{...flat,s:SS});g.add(soft,core);g.core=core;g.soft=soft;g.H=(t,h,d=.7,e='soft')=>g.to(t,{y:Y0-h},d,e);g.sway({rot:.35,period:4.1,phase:dir*.1});return g};
 const shL=mkShadow(CX.L,-1,60),shR=mkShadow(CX.R,1,120);
 // floor shadows that tie each prop to its silhouette
 let propX={};
 S.dyn((c,t)=>{for(const[g,k]of[[shL,'L'],[shR,'R']]){const p=propX[k];if(!p||t>=p.t1)continue;const a=.42*Math.max(g.get('a',t)*g.core.get('a',t),k==='L'&&fearOn(t)?1:0)*clamp(light(t))*clamp((g.get('y',t)-Y0)/-60);if(a<.02)continue;const x=p.get('x',t),s=p.get('s',t),X=g.get('x',t),gr=c.createLinearGradient(0,1318,0,Y0);gr.addColorStop(0,`rgba(8,14,34,${a})`);gr.addColorStop(1,`rgba(8,14,34,${a*.75})`);c.fillStyle=gr;c.beginPath();c.moveTo(x-300*s,1316);c.lineTo(x+300*s,1316);c.lineTo(X+135,Y0+1);c.lineTo(X-135,Y0+1);c.fill()}},{z:-30,order:-198});

 // the clawed shadow: a molar with a face, claws and a file for a horn
 const HOLE=(()=>{const eyeL='M-124 -232 L-34 -196 C-38 -170 -62 -160 -84 -166 C-108 -174 -122 -200 -124 -232Z',eyeR='M126 -230 L36 -196 C40 -170 64 -160 86 -166 C110 -174 124 -200 126 -230Z',m=[];const f=x=>-20*(x/96)**2;for(let i=0;i<=10;i++){const x=-96+i*19.2;m.push([x,(i%2?-104:-138)+f(x)])}for(let i=9;i>=1;i--){const x=-96+i*19.2;m.push([x,(i%2?-66:-92)+f(x)*.7])}return[G.svg(eyeL),G.svg(eyeR),[m]]})();
 const ARM='M-34 -34 C 20 -48 52 -76 62 -128 C 64 -164 52 -200 24 -238 C 64 -226 90 -200 98 -168 C 108 -204 106 -246 90 -286 C 128 -256 142 -210 136 -166 C 154 -192 172 -214 196 -230 C 200 -182 186 -136 154 -108 C 138 -40 70 30 -34 40Z';
 const HORN=G.add(G.rrect(-15,-122,30,104,10)),SPIKE=G.poly([[-7,-30],[7,-30],[9,60],[-9,60]]);
 const mkFear=(o,paper)=>{const g=S.group(o),q=paper?{color:'#1d2c50',to:'#121d3a',lift:12,thick:5,rough:1.2,rim:1.3,px:0,py:0}:flat,up=s=>s.map(p=>p.map(([x,y])=>[x,y+308]));
  const horn=S.group({x:-92,y:22});horn.add(S.paper(SPIKE,{...q}),S.paper(HORN,{...q}));
  const aL=S.group({x:-132,y:196}),aR=S.group({x:132,y:196});aL.add(S.paper(G.tf(G.svg(ARM),{sx:-.92,sy:.96}),{...q}));aR.add(S.paper(G.tf(G.svg(ARM),{sx:.92,sy:.96}),{...q}));aL.sway({rot:4,period:1.7,phase:0});aR.sway({rot:4,period:1.5,phase:.4});
  const bod=S.paper(G.add(up(G.svg(D.lowerMolar)),...HOLE.map(up)),{...q});g.add(horn,aL,aR,bod);Object.assign(g,{horn,aL,aR,bod});
  g.unfold=(t,d=.55)=>{horn.set(-1,{sy:0}).to(t+.12,{sy:1},d*.8,'back');aL.set(-1,{s:0,rot:50}).to(t+.08,{s:1,rot:0},d,'back');aR.set(-1,{s:0,rot:-50}).to(t+.16,{s:1,rot:0},d,'back');return g};
  g.tuck=(t,d=.35)=>{horn.to(t,{sy:0},d,'in');aL.to(t,{s:.05,rot:60},d,'in');aR.to(t,{s:.05,rot:-60},d,'in');return g};return g};
 const FS=.78,fear=lean(mkFear({x:CX.L,y:Y0-418,s:FS,z:-55,order:-275}),.06);
 const fearSpan=[];const fearOn=t=>fearSpan.some(([a,b])=>t>=a&&t<b);
 fear.sway({rot:1,y:5,period:2.4});

 // ---------------------------------------------------------------- props: each tooth stands in its own block of jaw
 const rb=rng(21),spots=[...Array(90)].map(()=>[rb()*640-320,40+rb()*340,7+rb()*13,rb()]);
 const BONE='M-322 70 C-320 30 -286 14 -224 14 C-184 16 -162 30 -140 40 L140 40 C162 30 184 16 224 14 C286 14 320 30 322 70 L330 372 C330 386 322 393 308 393 L-308 393 C-322 393 -330 386 -330 372Z';
 const GUM='M-330 84 C-338 8 -300 -54 -236 -64 C-190 -68 -158 -54 -126 -38 L126 -38 C158 -54 190 -68 236 -64 C300 -54 338 8 330 84 C240 62 180 70 140 78 L-140 78 C-180 70 -240 62 -330 84Z';
 const SOCK='M-116 -40 C-128 0 -166 64 -168 146 C-168 226 -150 290 -126 334 C-112 352 -94 350 -85 330 C-70 272 -66 198 -46 134 C-34 98 -18 64 0 58 C18 64 34 94 50 134 C72 198 84 270 95 326 C105 350 126 350 140 330 C158 290 168 222 168 146 C166 64 130 0 116 -40 C60 -24 -60 -24 -116 -40Z';
 const mkBlock=(o,res)=>{const g=S.group({s:.3,y:1204,order:-100,z:0,...o});
  g.bone=S.paper(BONE,{color:'bone',to:mix('bone','marrow',.5),lift:16,thick:9,res,paint:c=>{for(const[X,Y,R,k]of spots){c.fillStyle=k>.5?'rgba(176,132,74,.85)':'rgba(196,154,94,.8)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.35)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}}});
  g.gum=S.paper(GUM,{color:'gum',to:mix('gum','pulp',.25),lift:8,thick:6,res});
  g.sock=S.paper(SOCK,{color:'pdl',lift:0,thick:0,rim:0,shadow:0,rough:.6,res});g.add(g.bone,g.gum,g.sock);return g};
 const bL=mkBlock({x:385}),bR=mkBlock({x:695},1.5);propX.L=bL;propX.R=bR;
 // right block: bare socket wall, then clot
 const IN=G.tf(G.svg(SOCK),{x:0,y:8,sx:.93,sy:.955});
 const dry=S.paper(IN,{color:'#ecd9ae',to:'#b99a66',lift:0,thick:0,rim:-1.4,shadow:0,res:1.5,paint:c=>{const r=rng(6);let g=c.createLinearGradient(-160,0,160,0);g.addColorStop(0,'rgba(92,60,28,.55)');g.addColorStop(.22,'rgba(92,60,28,0)');g.addColorStop(.78,'rgba(92,60,28,0)');g.addColorStop(1,'rgba(92,60,28,.55)');c.fillStyle=g;c.fillRect(-200,-60,400,420);g=c.createLinearGradient(0,-40,0,340);g.addColorStop(0,'rgba(70,40,20,0)');g.addColorStop(1,'rgba(70,40,20,.5)');c.fillStyle=g;c.fillRect(-200,-60,400,420);for(let i=0;i<70;i++){c.fillStyle=`rgba(110,72,34,${.2+r()*.3})`;c.beginPath();c.ellipse(r()*320-160,r()*330-20,2+r()*4,2+r()*3,r()*3,0,7);c.fill()}}});
 const clotCol={color:'#9c2a2c',to:'#5a1518',lift:3,thick:2,rim:.9,res:1.5};
 const clot=S.paper(IN,{...clotCol,paint:c=>{const r=rng(9);for(let i=0;i<40;i++){c.fillStyle=r()>.5?'rgba(214,74,66,.35)':'rgba(50,8,12,.35)';c.beginPath();c.ellipse(r()*320-160,r()*340-20,6+r()*16,4+r()*9,r()*3,0,7);c.fill()}}});
 bR.add(dry,clot);
 // chunks for the crumble
 const chunks=[];{const cs=[[-110,0],[-30,-4],[48,0],[116,8],[-120,78],[-60,60],[62,70],[122,92],[-122,168],[-74,160],[84,170],[134,176],[-108,262],[114,262]];
  for(const[i,p]of cs.entries()){const pl=cs.filter(q=>q!==p).map(q=>{const nx=q[0]-p[0],ny=q[1]-p[1];return[nx,ny,(q[0]**2+q[1]**2-p[0]**2-p[1]**2)/2]});if(p[1]>50)pl.unshift([p[0]<0?1:-1,0,0]);const s=cut(IN,pl);if(s.length){const n=S.paper(s,{...clotCol,seed:i+3});n.c=p;chunks.push(n);bR.add(n)}}}
 // left tooth, file, gutta-percha
 const tL=K.tooth(S,{x:0,y:0,s:1});bL.add(tL);
 const file=K.file(S,{x:-104,y:252,s:1.55,rot:2.5,color:'gold'});tL.add(file);
 const gpL=S.paper(D.lowerMolarPulp,{color:'orange',to:mix('orange','rust',.3),lift:0,thick:0,rim:0,dir:'down'});tL.add(gpL);gpL.set(-1,{wipe:0});
 // right tooth with forceps: one group, so they lift together
 const pull=S.group({px:0,py:0}),tR=K.tooth(S,{x:0,y:0,s:1});pull.add(tR);bR.add(pull);
 const mkForceps=()=>{const g=S.group({}),col=i=>({color:i?'#dbe3ec':'#c3cedb',to:i?'#93a5bb':'#7f93ac',lift:10,thick:5,rough:.5,rim:1.4,px:0,py:0}),W=w=>u=>lerp(w[0],w[1],Math.min(1,u*2.2))*(u>.96?.8:1);
  const mk=(d,i)=>{const h=S.group({}),beak=S.paper(G.strip([[d*42,114],[d*63,82],[d*66,42],[d*40,8],[0,-4]],u=>lerp(13,40,Math.min(1,u*1.5))),col(i)),grip=i?[[0,-6],[84,-34],[200,-48],[380,-50],[640,-50]]:[[0,6],[84,20],[200,28],[380,26],[640,24]],han=S.paper(G.strip(grip,W([42,33])),{...col(i),paint:c=>{c.strokeStyle='rgba(20,33,63,.28)';c.lineWidth=4;for(let x=230;x<640;x+=17){c.beginPath();c.moveTo(x,i?-60:16);c.lineTo(x+7,i?-38:38);c.stroke()}}});h.add(han,beak);g.add(h);return h};
  g.a=mk(-1,0);g.b=mk(1,1);g.add(S.paper(G.ellipse(0,0,25),{color:'gold',to:'gold2',lift:8,thick:4,rim:1.2}),S.paper(G.rrect(-13,-3,26,6,2),{color:'#7a5310',rot:35,lift:0,thick:0,shadow:0}));
  g.open=(t,deg,d=.3,e='io')=>{g.a.to(t,{rot:deg},d,e);g.b.to(t,{rot:-deg},d,e);return g};return g};
 const fc=mkForceps(),FP={x:0,y:-392,s:3.33};fc.set(-1,{x:FP.x,y:FP.y,s:FP.s});pull.add(fc);

 // tags at the foot of the wall
 const tag=(s,k)=>S.tag(s,{x:k==='L'?161:917,y:1268,size:36,color:'enamel',ink:'night',order:-110,z:-4,lift:9});
 const tgL=tag('Root canal','L'),tgR=tag('Extraction','R');

 // ---------------------------------------------------------------- lantern
 {const glow=S.glow({x:0,y:0,r:300,color:'#ffcf6a',a:.55}),glB=glow.get.bind(glow);glow.get=(p,t)=>p==='a'?glB('a',t)*clamp(light(t),0,1.15):glB(p,t);
  const cord=S.dyn((c,t)=>{const y=body.get('y',t)-112;if(y<4)return;c.strokeStyle='#6b431a';c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(0,y);c.stroke();c.strokeStyle='#d99a1f';c.lineWidth=2;c.beginPath();c.moveTo(-1,0);c.lineTo(-1,y);c.stroke()});
  const gp={color:'gold',to:'gold2',lift:9,thick:4,rim:1.2};
  body.add(glow,S.paper(G.add(G.ellipse(0,-98,17),G.ellipse(0,-98,9)),{...gp,lift:3}),S.paper(G.rrect(-46,-54,92,112,16),{color:'#fff3c4',to:'#f6c65a',lift:6,thick:2,lit:.3}),S.paper(G.tf(G.svg(D.flame),{y:14,s:.2}),{color:'#f08a34',to:'#f6b43e',lift:1,thick:0,rim:0,shadow:0,px:0,py:44}).sway({rot:5,period:.9}),S.paper(G.tf(G.svg(D.flame),{y:27,s:.11}),{color:'#fffbe4',lift:0,thick:0,rim:0,shadow:0,px:0,py:44}).sway({rot:7,period:.7}),
   S.paper(G.rect(-26,-54,7,112),{...gp,lift:3,thick:1}),S.paper(G.rect(19,-54,7,112),{...gp,lift:3,thick:1}),S.paper('M-62 -50 C-50 -60 -40 -84 -22 -90 L22 -90 C40 -84 50 -60 62 -50 L58 -42 L-58 -42Z',gp),S.paper(G.rrect(-60,50,120,24,7),gp));
  lan.add(cord,body);lan.cord=cord;ctl.set(-1,{s:1})}
 // slide along the rail; the body lags, then swings out
 const go=(t,x,d=.9,amp=9)=>{const s=Math.sign(x-lan.get('x',t))||1;lan.to(t,{x},d,'io').to(t+.05,{rot:s*amp},d*.45,'sine').to(t+.05+d*.45,{rot:-s*amp*.85},d*.6,'sine').to(t+.05+d*1.05,{rot:s*amp*.4},.5,'sine').to(t+.55+d*1.05,{rot:0},.6,'sine')};

 // ================================================================ b1  the feared one towers, then the plain one overtakes it
 S.headline('b1',{sub:'Root canal or extraction'});
 const p1=at('b1','pulling'),h1=at('b1','hurt'),r1=at('b1','root');
 S.cam.set(-1,{s:1.045,y:-15}).to(-.5,{s:1,y:0},p1+2,'io');
 shL.core.set(-1,{a:0});shL.soft.set(-1,{a:0});shR.H(-.4,120,.1);
 fear.from(-.5,{y:'+=120'},.8,'soft');fearSpan.push([-1,r1+.3]);
 file.to(0,{y:'-=26'},.4,'sine').to(.4,{y:'+=26'},.4,'sine').to(.8,{y:'-=26'},.4,'sine').to(1.2,{y:'+=26'},.4,'sine').to(1.6,{y:'-=26'},.4,'sine').to(2,{y:'+=26'},.4,'sine');
 fc.a.set(-1,{rot:17});fc.b.set(-1,{rot:-17});
 fc.set(-1,{x:FP.x+1500,y:FP.y-60}).to(p1-.32,{x:FP.x,y:FP.y-60},.55,'out').to(p1+.2,{y:FP.y},.2,'io');fc.open(p1+.34,0,.18,'in');S.sfx(p1-.25,'slide',.7);S.sfx(p1+.5,'tap',.7);
 pull.to(p1+.6,{rot:3},.16,'sine').to(p1+.76,{rot:-3},.22,'sine').to(p1+.98,{rot:2},.2,'sine').to(p1+1.18,{rot:0},.2,'sine');
 go(p1+.25,596,.95,8);S.sfx(p1+.3,'whoosh',.5);
 fear.to(p1+.45,{y:Y0-392},.8,'io').to(h1,{y:Y0-352},.5,'io');
 shR.H(h1-.12,470,.62,'back');S.sfx(h1-.08,'whoosh',.8);
 // claws tuck in, the face closes, a plain shadow is left
 shL.set(r1-.3,{y:Y0-352});shL.core.to(r1-.05,{a:1},.2,'lin');shL.soft.to(r1-.05,{a:.24},.3,'lin');fear.tuck(r1-.1,.34);fear.t1=r1+.26;
 fear.to(r1+.02,{y:Y0-300},.5,'io');shL.H(r1+.02,285,.6,'soft');S.sfx(r1,'drop',.6);
 S.coverAt=r1-.14;S.coverCam={s:1.02,x:10,y:88};

 // ================================================================ b2  a cohort, seven days, an odds ruler
 const c2=at('b2','cohort'),f2=at('b2','first'),e2=at('b2','even'),s2=at('b2','simple'),x2=at('b2','extractions'),o2=at('b2','higher'),v2=at('b2','severe'),n2=at('b2','root');
 // lantern comes down to the floor, cord reels up
 const down=t=>{lan.to(t,{x:540},.7,'io');body.to(t,{y:1236-W0},.75,'io');lan.cord.to(t+.72,{a:0},.2,'lin');ctl.to(t,{s:0},.5,'lin')},up=(t,x,y=340)=>{lan.cord.to(t,{a:1},.15,'lin');lan.to(t+.1,{x},.8,'io');body.to(t+.1,{y},.8,'io');ctl.to(t+.4,{s:1},.6,'lin')};
 const t2=B.b2.t0;down(t2-.1);ctl.to(t2,{m:.86},.6);
 shL.H(t2-.05,-20,.5,'in');shR.H(t2-.05,-20,.5,'in');tgL.exit(t2-.1,{a:0,y:'+=30'},.25);tgR.exit(t2-.1,{a:0,y:'+=30'},.25);
 // the cohort: shadow people rise from behind the floor
 {const r=rng(31),n=9;for(let i=0;i<n;i++){const x=62+i*119.5,h=[212,246,196,232,258,204,240,190,226][i],q=S.paper(G.svg('M0 0 C34 0 58 26 58 60 C58 94 34 122 0 122 C-34 122 -58 94 -58 60 C-58 26 -34 0 0 0Z M-104 640 L-104 290 C-104 190 -66 142 0 142 C66 142 104 190 104 290 L104 640Z'),{...flat,color:i%2?'#22345c':'#17233f',to:'#14203f',x,y:Y0-h,s:.66,z:-55,order:-285+(i%2?0:1)});q.sway({rot:.8,y:2,period:3+r()*2,phase:r()});const t=c2-.5+Math.abs(i-4)*.07;q.from(t,{y:'+=290'},.6,'back');q.exit(e2-.1+Math.abs(i-4)*.04,{y:'+=300'},.42,'in')}S.sfx(c2-.4,'slide',.6)}
 // day cards flip down from the rail
 const rings=[];const card=(d,x,o={})=>{const q=card0(d,x,o);rings.push([q,x]);return q},card0=(d,x,o)=>S.paper(G.add(G.rrect(-52,0,104,114,9)),{x,y:W0+20,z:-40,order:-180,color:o.gold?'yellow':'cream',lift:9,thick:3,rough:.6,px:0,py:0,...o,paint:c=>{c.fillStyle=o.gold?PAL.night:PAL.blue;c.fillRect(-60,-4,120,46);c.fillStyle=PAL.enamel;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(35,700);c.fillText('Day',0,31);c.fillStyle=PAL.night;c.font=font(64,700);c.fillText(d,0,101)}});
 S.dyn((c,t)=>{for(const[q,x]of rings){if(t<q.t0||t>=q.t1)continue;const k=Math.cos(q.get('fold',t)*rad);if(k<.05)continue;const s=q.get('s',t);c.strokeStyle='#b97f18';c.lineWidth=5;for(const d of[-41,41]){c.beginPath();c.ellipse(x+d*s,W0+16,7,13,0,0,7);c.stroke()}}},{z:-40,order:-179});
 const DX=i=>150+(i-1)*130,cards=[];for(let i=1;i<=7;i++){const t=f2-.12+(i-1)*.09,q=card(String(i),DX(i));q.from(t,{fold:92},.42,'back').sway({rot:1.3,period:3+i*.2,phase:i*.13});if(i%2)S.sfx(t+.05,'flip',.4);cards[i]=q}
 // the tooth comes out in one piece
 bR.to(e2-.12,{s:.4,y:1322-392*.4,x:702},.5,'io').to(x2+.75,{s:.3,y:1204,x:695},.5,'io');for(let i=1;i<=7;i++){cards[i].to(o2-.25+i*.03,{fold:92},.26,'in');cards[i].t1=o2+.01+i*.03}
 pull.to(e2+.02,{rot:4},.2,'sine').to(e2+.22,{rot:-4},.24,'sine').to(e2+.46,{rot:0},.2,'sine').to(s2-.02,{y:-412},.6,'back').to(x2+.42,{x:1700,y:-560,rot:14},.6,'in');pull.t1=1e9;S.sfx(s2,'pop',.7);
 pull.set(x2+1.1,{a:0});
 // odds ruler on two sticks rises like a stage flat; log scale 1 to 5
 const OX=v=>230+720*Math.log(v)/Math.log(5),RY=882,rl=S.group({x:0,y:0,z:-50,order:-262});
 rl.add(S.paper(G.rect(280,RY+60,20,260),{color:'#8f5c22',lift:6,thick:2}),S.paper(G.rect(780,RY+60,20,260),{color:'#8f5c22',lift:6,thick:2}),
  S.paper(G.rrect(150,RY,860,112,12),{color:'cream',to:'#ecdcb6',lift:16,thick:5,paint:c=>{c.fillStyle=PAL.night;c.textAlign='center';c.textBaseline='alphabetic';for(let v=1;v<=5;v+=.5){const b=v%1===0;c.fillRect(OX(v)-(b?2.5:1.5),RY,b?5:3,b?40:24);if(b){c.font=font(46,700);c.fillText(v,OX(v),RY+92)}}}}));
 rl.from(o2-.18,{y:'+=520'},.6,'soft').exit(B.b3.t0-.12,{y:'+=560'},.45,'in');S.sfx(o2-.15,'slide',.7);
 const ci=S.paper(G.rrect(OX(1.10),RY-30,OX(4.11)-OX(1.10),32,6),{color:'#f0a093',to:'#e98478',z:-50,order:-261,lift:4,thick:2,px:OX(2.13),py:RY-14}).from(v2+.22,{sx:.02},.6,'out').exit(B.b3.t0-.14,{y:'+=560'},.45,'in');
 const dot=S.paper(G.ellipse(0,0,31),{color:'red',to:'#b93a3f',x:OX(2.13),y:RY-14,z:-48,order:-258,lift:10,thick:4}).from(v2-.32,{x:OX(1),s:.4},.62,'io').exit(B.b3.t0-.14,{y:'+=560'},.45,'in');S.sfx(v2-.3,'slide',.6);
 const orT=S.text('OR 2.1',{size:138,x:0,y:0,color:'night',weight:700,lift:4,thick:0});const orG=S.group({x:OX(2.13)-34,y:752,z:-48,order:-257});orG.add(orT);orG.from(v2-.02,{y:'+=36',a:0,s:.8},.4,'back').exit(B.b3.t0-.2,{a:0,y:'-=20'},.2);
 S.text('95% CI\n1.1 to 4.1',{size:42,x:782,y:756,color:'navy2',align:'left',weight:700,lift:0,shadow:0,thick:0,rim:0,z:-48,order:-257,lh:1.14}).from(v2+.3,{x:'-=30',a:0},.4,'out').exit(B.b3.t0-.2,{a:0},.2);
 S.tag('Simple extraction',{x:OX(2.13)+30,y:1046,size:40,color:'red',ink:'white',z:-46,order:-256}).from(o2+.3,{y:'+=200'},.5,'back').exit(B.b3.t0-.16,{y:'+=300'},.4,'in');
 // root canal is the reference: the line at 1
 const refL=S.paper(G.add(...[0,1,2,3,4].map(i=>G.rrect(OX(1)-6,RY-166+i*34,12,22,3))),{color:'gold2',z:-47,order:-259,lift:3,thick:1}).from(o2+.25,{wipe:0},.5,'out').exit(B.b3.t0-.14,{y:'+=560'},.45,'in');
 const refT=S.tag('Root canal',{x:OX(1)+4,y:1046,size:40,color:'gold',z:-46,order:-256}).from(n2-.1,{y:'-=160',s:.6,a:0},.42,'back').exit(B.b3.t0-.16,{y:'+=300'},.4,'in');S.sfx(n2,'thud',.6);
 bL.to(n2-.05,{s:.335},.22,'back').to(n2+.4,{s:.3},.3,'io');

 // ================================================================ b3  the averages: two low shadows under a tall scale
 const t3=B.b3.t0,a3=at('b3','averages'),c3=at('b3','close'),d3=at('b3','next'),w3=at('b3','widest'),g3=at('b3','one'),ten=at('b3','ten');
 const sc=S.paper(G.rrect(472,Y0-10*PT-12,136,10*PT+60,8),{color:'cream',to:'#ecdcb6',z:-55,order:-265,lift:14,thick:4,px:0,py:0,paint:c=>{c.fillStyle=PAL.night;c.textAlign='center';c.textBaseline='alphabetic';for(let i=0;i<=10;i++){const y=Y0-i*PT,b=i%5===0;c.fillRect(472,y-(b?2.5:1.5),b?44:26,b?5:3);c.fillRect(608-(b?44:26),y-(b?2.5:1.5),b?44:26,b?5:3)}c.font=font(46,700);c.fillText('10',540,Y0-10*PT+40);c.fillText('5',540,Y0-5*PT+17);c.fillText('0',540,Y0-12)}});
 sc.from(a3-.12,{y:'+=520'},.7,'soft').exit(B.b4.t0-.05,{y:'+=560'},.45,'in');S.sfx(a3-.1,'slide',.7);
 shL.set(a3-.3,{y:Y0+20});shR.set(a3-.3,{y:Y0+20});
 shL.H(c3-.15,1.7*PT,.6,'spring');shR.H(c3-.05,2.7*PT,.6,'spring');
 S.sfx(d3,'flip',.6);file.to(o2-.2,{y:'-=760',a:0},.45,'in');file.t1=o2+.3;
 const c1=card('1',CX.L,{gold:true,s:1.2}).from(d3-.06,{fold:92},.45,'back').exit(B.b4.t0-.1,{fold:92},.3,'in');c1.sway({rot:1.3,period:3.2,phase:.13});
 const num=(txt,lab,x,h,t,tl)=>{const y=Y0-h*PT-78,g=S.group({x,y,z:-50,order:-255});g.add(S.text(txt,{size:138,color:'night',lift:4,thick:0}));g.from(t,{y:'+=60',a:0,s:.7},.45,'back').exit(B.b4.t0-.12,{a:0,y:'+=30'},.25);S.text(lab,{size:42,weight:700,color:'navy2',x,y:y-92,lift:0,shadow:0,thick:0,rim:0,z:-50,order:-255}).from(tl??t+.1,{a:0,y:'+=16'},.35,'out').exit(B.b4.t0-.12,{a:0},.25);return g};
 num('1.7','Root canal',CX.L,1.7,c3+.12);S.sfx(c3+.12,'tick',.5);
 num('2.7','Surgical extraction',CX.R,2.7,c3+.3);S.sfx(c3+.3,'tick',.5);
 // the 2.7 is a surgical extraction: that tooth came out in two pieces
 const half=(sg,X,Y,rot,t)=>{const g=S.group({x:X,y:Y,s:.29,rot,order:-90,z:4}),q=(d,o)=>S.paper(cut(G.svg(d),[[sg,0,-7]]),o);g.add(q(D.lowerMolar,{color:'enamel',to:mix('enamel','dentin',.28),lift:12,thick:6}),q(D.lowerMolarDentin,{color:'dentin',to:mix('dentin','marrow',.3),lift:1,thick:0,rim:-1}),q(D.lowerMolarPulp,{color:'pulp',lift:1,thick:0,rim:-1}));g.from(t,{y:'-=330',rot:rot-60,a:0},.6,'bounce').exit(B.b4.t0-.1,{x:'+=420',rot:'+=60'},.45,'in');return g};
 half(1,912,1284,84,w3-.45);half(-1,906,1196,97,w3-.25);S.sfx(w3-.05,'tap',.6);S.sfx(w3+.15,'tap',.5);
 // one point: exactly the slice between 1.7 and 2.7
 const yA=Y0-1.7*PT,yB=Y0-2.7*PT;
 S.dyn((c,t)=>{const p=E.out(clamp((t-(w3+.05))/.4)),q=clamp((B.b4.t0-.1-t)/.2);if(p<=0||q<=0)return;c.globalAlpha=q;c.strokeStyle=PAL.night;c.lineWidth=4;c.setLineDash([12,8]);c.beginPath();c.moveTo(CX.L+60,yA);c.lineTo(lerp(CX.L+60,470,p),yA);c.moveTo(CX.R-60,yB);c.lineTo(lerp(CX.R-60,610,p),yB);c.stroke()},{z:-55,order:-262});
 const band=S.paper(G.rect(446,yB,188,PT),{color:'gold',to:'gold2',z:-52,order:-254,lift:12,thick:3,rough:.4,paint:c=>{c.fillStyle=PAL.night;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(40,700);c.fillText('1 point',540,yB+38)}}).from(g3-.12,{sx:.1,a:0},.35,'back').to(g3+.45,{s:1.12},.2,'sine').to(g3+.65,{s:1},.3,'sine').exit(B.b4.t0-.12,{y:'+=300',a:0},.3,'in');S.sfx(g3-.08,'snip',.7);
 const ring=S.dyn((c,t)=>{const u=clamp((t-ten+.05)/.45);if(u<=0||t>B.b4.t0-.1)return;c.strokeStyle=PAL.red;c.lineWidth=7;c.lineCap='round';c.beginPath();c.ellipse(540,Y0-10*PT+24,46,33,-.1,-2.2,-2.2+E.io(u)*6.5);c.stroke()},{z:-50,order:-253});

 // ================================================================ b4  in the chair; the feared shadow peels off
 const t4=B.b4.t0,x4=at('b4','extraction'),m4=at('b4','more'),h4=at('b4','chair'),k4=at('b4','most'),u4=at('b4','had'),w4=at('b4','worse');
 up(t4-.05,540,232);ctl.to(t4,{m:1.05},.6);
 bL.to(t4-.05,{x:-200},.55,'in');bR.to(t4-.05,{x:1290},.55,'in');
 clot.set(-1,{a:0}).set(s2+.1,{a:1});dry.set(-1,{a:0});
 const tag4L=tag('Root canal','L').from(t4+.25,{y:'+=120'},.45,'back'),tag4R=tag('Extraction','R').from(t4+.32,{y:'+=120'},.45,'back');
 shL.H(t4+.05,145,.6,'soft');shR.H(t4+.05,145,.6,'soft');shR.H(x4-.05,205,.5,'back');shR.to(m4+.02,{y:Y0-242},.4,'back');S.sfx(x4,'whoosh',.5);
 // chair and patient
 const ch=S.group({x:576,y:1318,order:-70,z:12,s:1.18});{const bl={color:'#b9cff0',to:'#6f95cf',lift:12,thick:7,rim:1.3},st={color:'steel',to:'#8397b0',lift:9,thick:4};
  ch.add(S.paper(G.rrect(-92,-22,184,22,10),st),S.paper('M-22 -20 L22 -20 L36 -88 L-36 -88Z',{...st,color:'#9fb0c4'}),
   S.paper(G.strip([[-150,-204],[-84,-118],[4,-88],[96,-90],[188,-58]],u=>u<.04||u>.96?36:46),bl),S.paper(G.rrect(-30,-22,60,40,16),{...bl,x:-172,y:-226,rot:50}),
   S.paper(G.strip([[-6,-122],[92,-134],[184,-100]],[46,30]),{color:'#c98a34',to:'#8a5820',lift:8,thick:4}),S.paper(G.rrect(-14,-38,28,46,11),{color:'night',x:192,y:-98,rot:18,lift:6,thick:3}),
   S.paper(G.strip([[-118,-192],[-72,-146],[4,-122]],[54,56]),{color:'cream',to:'#dcc490',lift:8,thick:4}),
   S.paper(G.ellipse(-150,-240,35),{color:'#edc095',to:'#d29a68',lift:8,thick:4}),S.paper('M-186 -236 C-190 -274 -160 -288 -136 -276 C-150 -262 -160 -256 -166 -238 C-168 -224 -172 -214 -178 -212 C-184 -218 -186 -226 -186 -236Z',{color:'#5a3a1c',lift:2,thick:1}),
   S.paper(G.strip([[-88,-160],[-46,-120],[26,-128]],[25,17]),{color:'#f9f1de',to:'#e0c998',lift:7,thick:3}),S.paper(G.ellipse(30,-129,12),{color:'#edc095',lift:3,thick:2}),
   S.paper(G.strip([[-74,-92],[-10,-70],[60,-72]],15),{color:'#5f7fb4',lift:6,thick:3}));
  ch.from(h4-.28,{x:'+=720'},.62,'soft').exit(B.b5.t0-.02,{x:'-=800'},.5,'in');S.sfx(h4-.2,'slide',.7)}
 // 92%
 const pc=S.group({x:CX.L,y:816,z:-50,order:-283});pc.add(S.text('92%',{size:150,color:'night',lift:4,thick:0,y:-46}),S.text('hurt less\nthan expected',{size:44,weight:700,color:'navy2',lift:0,shadow:0,thick:0,rim:0,y:72,lh:1.12}));
 pc.from(k4-.1,{y:'+=50',a:0,s:.7},.45,'back').sfx(k4,'pop',.6);pc.to(u4-.2,{a:0},.14,'lin').to(w4+.42,{a:1},.2,'lin').exit(B.b5.t0+.18,{a:0},.2);
 // they expected this
 const fear2=lean(mkFear({x:CX.L,y:Y0-145,s:FS,z:-55,order:-275}),.06);fear2.unfold(u4-.1,.42);fear2.show(u4-.12).to(u4-.1,{y:Y0-418},.42,'back').sway({rot:1,y:3,period:2});fear2.t1=w4+.02;fearSpan.push([u4-.1,w4]);S.sfx(u4-.08,'whoosh',.8);
 const loose=mkFear({x:CX.L,y:Y0-418,s:FS,z:-40,order:-270},true);loose.show(w4+.02).to(w4+.02,{rot:-8,x:'+=14',y:'+=12'},.22,'out').to(w4+.24,{rot:24,x:'+=70',y:'+=620'},.55,'in');loose.t1=w4+.8;S.sfx(w4+.02,'tear',.8);S.sfx(w4+.7,'thud',.5);
 lan.to(w4+.1,{rot:5},.3,'sine').to(w4+.4,{rot:-3},.4,'sine').to(w4+.8,{rot:0},.5,'sine');

 // ================================================================ b5  dry socket
 const t5=B.b5.t0,o5=at('b5','own'),d5=at('b5','delayed'),y5=at('b5','dry'),k5=at('b5','socket'),u5=at('b5','uncommon'),q5=at('b5','routine'),v5=at('b5','severe');
 tag4L.exit(t5+.1,{y:'+=160'},.35,'in');tag4R.exit(t5+.02,{y:'+=160'},.35,'in');shL.H(t5+.15,-20,.45,'in');shR.H(t5+.05,-20,.45,'in');
 // the lantern goes up out of the way, the block comes forward until the socket fills the stage
 body.to(t5+.05,{y:98},.6,'io');lan.to(t5+.05,{x:104},.7,'io');ctl.to(t5,{m:.9},.5);
 bR.set(t5-.1,{x:1240}).to(t5-.02,{x:540,y:860,s:1.36},.95,'io');S.sfx(t5+.1,'whoosh',.7);
 const co=S.callout('Blood clot',{x:880,y:716,tx:600,ty:880,r:20,t0:o5-.1,t1:y5-.1,size:42,order:20});
 const card5=(d,x,t)=>card(d,x,{s:1.12,order:-120}).from(t,{fold:92},.42,'back').sway({rot:1.6,period:3.1,phase:+d*.2}).exit(u5+.15,{fold:92},.25,'in');
 card5('2',430,d5-.1);card5('3',566,d5+.08);S.sfx(d5,'flip',.6);
 // the clot breaks up and is lost: bare bone
 clot.set(y5-.05,{a:0});dry.set(y5-.06,{a:1});const rc=rng(17);chunks.forEach((n,i)=>{const t=y5+.02+(n.c[1]+20)/280*.22+rc()*.08;n.show(y5-.05).to(y5-.05,{rot:(rc()-.5)*10,s:.97},.15,'out').to(t+.1,{y:'+='+(60+rc()*60),rot:(rc()-.5)*120,s:.12},.6,'in');n.t1=t+.7});S.sfx(y5,'tear',.7);
 const bb=S.callout('Bare bone',{x:880,y:716,tx:628,ty:930,r:20,t0:k5-.1,t1:u5+.15,size:42,order:20});
 // pain: red waves run out from the bare walls through the bone
 {const P=G.svg(SOCK)[0],w=S.dyn((c,t)=>{const u=t-(k5-.05);if(u<0||t>u5+.24)return;c.beginPath();c.rect(-326,20,652,370);c.clip();c.lineJoin='round';for(let k=0;k<3;k++){const q=((u*1.15+k/3)%1);if(u*1.15+k/3<k/3+.02)continue;const g=G.offset([P],8+q*64)[0];c.globalAlpha=clamp(u*4)*(1-q)*.85;c.strokeStyle=PAL.red;c.lineWidth=15-q*8;c.beginPath();g.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.stroke()}});bR.add(w);bR.kids.splice(1,0,bR.kids.pop());S.sfx(k5+.05,'pop',.5)}
 // pull back: this socket is one among a hundred
 const GX=i=>92+(i%10)*43,GY=i=>676+Math.floor(i/10)*46.5,one=9;
 bR.to(u5+.22,{x:GX(one),y:GY(one)-4,s:.05},.62,'io');bR.to(u5+.74,{a:0},.12,'lin');S.sfx(u5+.2,'whoosh',.6);
 lan.to(u5+.2,{x:606},.7,'io');body.to(u5+.2,{y:300},.7,'io');
 const g5=[];for(let i=0;i<100;i++){const c=i%10,r=Math.floor(i/10),dd=Math.hypot(9-c,r),n=S.paper(D.mini,{x:GX(i),y:GY(i),s:.29,color:'blue2',to:'blue',lift:5,thick:3,z:-50,order:-250,res:.9,px:0,py:0});n.from(u5+.42+dd*.04,{s:0,rot:-40},.35,'back').exit(B.b6.t0-.3+dd*.012,{s:0},.25,'in');g5.push(n)}
 const out=q5+.05,mR=(i,t,solid)=>{const n=S.group({x:GX(i),y:GY(i),z:-48,order:-249});n.add(S.paper(G.offset(G.tf(G.svg(D.mini),{s:.29}),solid?3:5),{color:'red',to:'#c8444a',lift:7,thick:3,px:0,py:0}));if(!solid)n.add(S.paper(G.offset(G.tf(G.svg(D.mini),{s:.29}),-.5),{color:'#f3e6c8',lift:0,thick:0,rim:0,shadow:0,px:0,py:0}));n.from(t,{s:.2},.35,'back').exit(B.b6.t0-.3,{s:0},.25,'in');g5[i].t1=t+.12;return n};
 mR(9,u5+.8,true);[8,7,6,5].forEach((i,k)=>mR(i,q5-.05+k*.09,false));S.sfx(u5+.82,'pop',.6);S.sfx(q5,'tick',.5);
 const big=S.text('1% to 5%',{size:124,x:70,y:1196,align:'left',color:'enamel',lift:10,z:6,order:-60}).from(q5-.25,{y:'+=60',a:0},.45,'back').exit(B.b6.t0-.3,{a:0,y:'+=30'},.25);
 S.text('of routine extractions',{size:46,weight:600,x:74,y:1288,align:'left',color:'pale',lift:4,thick:0,z:6,order:-60}).from(at('b5','cases')-.2,{x:'-=30',a:0},.4,'out').exit(B.b6.t0-.3,{a:0},.25);
 // the solid red one throws a tall plain shadow with a red edge
 const rs=S.group({x:848,y:Y0+30,z:-55,order:-278});const edge=S.paper(G.offset(TF(D.lowerMolar),13),{...flat,color:'red',to:'#a92f36',s:SS});rs.add(edge,S.paper(TF(D.lowerMolar),{...flat,s:SS}));rs.show(v5-.3).to(v5-.12,{y:Y0-455},.6,'back').exit(B.b6.t0-.3,{y:'+=560'},.45,'in');rs.sway({rot:.5,period:3});S.sfx(v5-.08,'whoosh',.8);
 const rp=S.dyn((c,t)=>{const u=t-(v5-.1);if(u<0||t>B.b6.t0-.25)return;const k=.5+.5*Math.sin(u*7);const g=c.createRadialGradient(848,900,40,848,900,330);g.addColorStop(0,`rgba(230,60,60,${.5*clamp(u*3)*(.6+.4*k)})`);g.addColorStop(1,'rgba(230,60,60,0)');c.save();c.beginPath();c.rect(400,W0,700,Y0-W0);c.clip();c.fillStyle=g;c.fillRect(480,560,740,680);c.restore()},{z:-55,order:-279});
 const oneP=S.group({x:760,y:1304,order:-90,z:4});oneP.add(S.paper(G.tf(G.svg(D.mini),{y:-66,s:1.1}),{color:'red',to:'#b93a3f',lift:14,thick:6,px:0,py:0}));oneP.from(at('b5','pain')-.1,{x:GX(9),y:GY(9)+40,s:.33},.5,'io').exit(B.b6.t0-.3,{s:0,a:0},.25,'in');S.dyn((c,t)=>{const p=E.out(clamp((t-(v5-.06))/.4))*clamp((B.b6.t0-.2-t)/.2);if(p<=0)return;c.fillStyle=`rgba(8,14,34,${.42*p})`;c.beginPath();c.moveTo(706,1302);c.lineTo(814,1302);c.lineTo(848+135,Y0+1);c.lineTo(848-135,Y0+1);c.fill()},{z:-30,order:-197});

 // ================================================================ b6  one study points the other way
 const t6=B.b6.t0,p6=at('b6','phone'),g6=at('b6','disagrees'),n6=at('b6','next'),m6=at('b6','most'),r6=at('b6','root'),f6=at('b6','filling');
 bL.set(t6-.2,{x:-160,y:1204,s:.3}).to(t6-.05,{x:385},.65,'soft');bR.set(t6-.2,{x:1240,y:1204,s:.3,a:1}).to(t6-.05,{x:695},.65,'soft');
 dry.set(t6-.2,{a:0});pull.set(t6-.2,{y:0,x:0,a:1,rot:0});fc.set(t6-.2,{a:1});
 const tag6L=tag('Root canal','L').from(t6+.15,{y:'+=120'},.45,'back'),tag6R=tag('Extraction','R').from(t6+.2,{y:'+=120'},.45,'back');
 const sL=mkRough(CX.L,-1,3),sR=mkRough(CX.R,1,8);
 function mkRough(cx,dir,seed){const g=lean(S.group({x:cx,y:Y0+30,z:-55,order:-280}),.1),q={...flat,rough:5,seed};g.add(S.paper(TF(D.lowerMolar),{...q,x:dir*13,y:-5,s:SS*1.045,a:.24}).sway({x:3,rot:.5,period:1.9,phase:dir*.2}),S.paper(TF(D.lowerMolar),{...q,s:SS}));g.sway({rot:.35,period:4.1,phase:dir*.1});return g}
 sL.show(t6-.1).to(t6+.1,{y:Y0-210},.6,'soft');sR.show(t6-.1).to(t6+.1,{y:Y0-380},.6,'soft');
 lan.to(t6,{x:640},.6,'io');body.to(t6,{y:340},.6,'io');ctl.to(t6,{m:1},.4);
 go(g6-.1,476,1,13);body.to(n6-.3,{y:366},.6,'io');S.sfx(g6-.05,'whoosh',.7);
 sR.to(g6+.1,{y:Y0-262},.9,'io');sL.to(g6+.1,{y:Y0-330},.9,'io').to(m6-.05,{y:Y0-468},.55,'back');S.sfx(m6,'whoosh',.6);
 // phone on its cord
 const ph=S.group({x:440,y:W0-10,order:-50,z:30});const hp=S.group({y:322,s:.88});ph.add(S.dyn((c,t)=>{c.strokeStyle='#101a33';c.lineWidth=7;c.lineCap='round';c.beginPath();for(let i=0;i<=150;i++){const u=i/150,y=u*(hp.get('y',t)-58),x=Math.sin(u*30*PI)*11;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}),hp);
 {const pc={color:'#d8494f',to:'#a92f36',lift:20,thick:8,rim:1.4,px:0,py:0};hp.add(S.paper('M-150 34 C-164 -10 -140 -58 -92 -66 C-40 -78 40 -78 92 -66 C140 -58 164 -10 150 34 C148 52 138 58 122 58 L74 58 C58 58 52 50 52 36 C52 12 46 2 30 0 C10 -4 -10 -4 -30 0 C-46 2 -52 12 -52 36 C-52 50 -58 58 -74 58 L-122 58 C-138 58 -148 52 -150 34Z',{...pc,paint:c=>{c.fillStyle='rgba(20,10,20,.45)';for(const d of[-1,1])for(let i=0;i<3;i++)for(let j=0;j<2;j++){c.beginPath();c.arc(d*98+(i-1)*22,24+j*16,4.5,0,7);c.fill()}}}),S.paper(G.rrect(-16,-84,32,24,6),{...pc,color:'#a92f36',lift:4}))}
 hp.sway({rot:3,period:.16});ph.from(p6-.35,{rot:-58},.75,'soft').to(p6+.4,{rot:7},.4,'sine').to(p6+.8,{rot:-4},.4,'sine').exit(g6+.25,{rot:64,a:1},.5,'in');S.sfx(p6-.2,'whoosh',.5);
 // gutta-percha runs down the canals, on the wall and in the tooth
 gpL.to(r6-.05,{wipe:1},.9,'io');const canal=S.paper(TF(D.lowerMolarPulp),{...flat,color:'orange',to:'#e07a30',dir:'down',s:SS,rim:.8,tex:.6});sL.add(canal);canal.set(-1,{wipe:0}).to(r6-.05,{wipe:1},.95,'io');S.sfx(r6,'drop',.6);
 S.tag('Most common',{x:520,y:826,size:42,color:'gold',order:-56,z:6}).from(m6+.12,{x:'-=60',s:.5,a:0},.4,'back').exit(B.b7.t0-.2,{a:0},.2);S.sfx(m6+.15,'pop',.4);
 card('1',588,{gold:true,s:1.1}).from(n6-.1,{fold:92},.45,'back').sway({rot:1.4,period:3.3}).exit(B.b7.t0-.2,{fold:92},.25,'in');S.sfx(n6,'flip',.5);

 // ================================================================ b7  no trial; and they were never the same kind of tooth
 const t7=B.b7.t0,z7=at('b7','randomized'),i7=at('b7','turned'),a7=at('b7','and'),l7=at('b7','pulled'),e7=at('b7','differ'),v7=at('b7','saved');
 fc.open(t7-.1,15,.25);fc.to(t7+.12,{x:'+=1500',y:'-=80'},.55,'in');fc.set(t7+.7,{a:0});
 tag6L.exit(a7-.2,{y:'+=160'},.35,'in');tag6R.exit(a7-.2,{y:'+=160'},.35,'in');
 lan.to(t7,{x:540},.8,'io');body.to(t7,{y:98},.8,'io');ctl.to(t7,{m:.5},.12).to(t7+.12,{m:.95},.1).to(t7+.3,{m:.4},.12).to(t7+.45,{m:.75},.12).to(t7+.65,{m:.55},.3);S.sfx(t7+.1,'tick',.4);
 for(const g of[sL,sR]){g.to(t7+.05,{a:0},.45,'lin');g.t1=t7+.6}
 {const P=TF(D.lowerMolar)[0].map(([x,y])=>[x*SS,y*SS]);S.dyn((c,t)=>{const p=clamp((t-t7-.05)/.5)*clamp((a7+.1-t)/.35);if(p<=0)return;c.save();c.beginPath();c.rect(-200,W0,1500,Y0-W0);c.clip();c.globalAlpha=p;c.strokeStyle='#17233f';c.lineWidth=7;c.setLineDash([24,17]);c.lineDashOffset=-t*26;c.lineJoin='round';for(const X of[CX.L,CX.R]){c.save();c.translate(X,Y0-372);c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.stroke();c.restore()}c.restore()},{z:-55,order:-280})}
 // the coin that never lands
 {const R=112,mk=k=>S.paper(G.ellipse(0,0,R),{color:'gold',to:'gold2',lift:0,thick:0,shadow:0,rough:.6,rim:1.6,paint:c=>{c.strokeStyle='#a87414';c.lineWidth=7;c.beginPath();c.arc(0,0,R-17,0,7);c.stroke();c.save();c.scale(.98,.98);c.fillStyle=k?'#17233f':'#17233f';c.strokeStyle='#17233f';const p=G.svg(D.mini)[0];c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(k){c.lineWidth=7;c.setLineDash([13,9]);c.stroke()}else c.fill();c.restore()}});
  const F=[mk(0),mk(1)];F.forEach(q=>q.t0=1e9);
  const cn=S.group({x:540,y:1290,order:-245,z:-40});cn.set(-1,{flip:0});const gB=cn.get.bind(cn);const spin=t=>gB('flip',t);cn.get=(p,t)=>p==='flip'?0:gB(p,t);
  cn.add(S.dyn((c,t)=>{const f=spin(t),co=Math.cos(f*rad),k=co>0?0:1,sp=F[k].bake(),w=Math.max(.05,Math.abs(co));c.save();c.fillStyle='rgba(4,8,24,.25)';c.beginPath();c.ellipse(12,16,R*w,R,0,0,7);c.fill();const th=16*Math.sqrt(1-w*w)+2;c.fillStyle='#9a6a14';c.beginPath();c.ellipse(th*.5*(Math.sin(f*rad)>0?1:-1),0,R*w,R,0,0,7);c.fill();c.fillRect(-Math.abs(th)*.5,-R,Math.abs(th),2*R*0);c.scale(w,1);c.drawImage(sp.face,sp.x,sp.y,sp.w,sp.h);c.restore()}));
  cn.show(z7-.2).to(z7-.15,{y:958},.5,'back').to(z7+.35,{y:944},Math.max(.3,i7-z7-.2),'sine').to(z7-.15,{flip:Math.round((i7-z7+1)*2.1)*360+60},i7-z7+1,'lin').to(i7+.18,{y:1290},.45,'in');cn.t1=i7+.7;S.sfx(z7-.1,'whoosh',.6);S.sfx(i7+.5,'drop',.7)}
 // both blocks come forward and show their state
 const BS=.8,BY=1322-392*BS;
 bL.to(a7-.02,{x:268,y:BY,s:BS},.85,'io');bR.to(a7-.02,{x:812,y:BY,s:BS},.85,'io');S.sfx(a7,'whoosh',.7);ctl.to(a7,{m:.95},.6);
 // the saved one: sound walls, one small caries lesion
 gpL.set(a7-.1,{wipe:0});
 const CAR='M-187 -222 C-172 -230 -150 -226 -140 -208 C-134 -190 -146 -172 -166 -168 C-178 -174 -188 -200 -187 -222Z';
 const car=S.paper(CAR,{color:'#6a3d1c',to:'#3a1e10',lift:0,thick:0,rim:-1.2,shadow:0,rough:2});tL.add(car);car.set(-1,{a:0}).set(v7+.02,{a:1});
 tL.to(v7-.16,{flip:90},.18,'in').to(v7+.02,{flip:0},.3,'out');S.sfx(v7,'flip',.6);
 // the pulled one: broken down to the gum, crack into the root
 const bk=S.group({});{const RT='C140 -6 158 64 160 146 C160 220 150 286 132 324 C124 342 108 342 102 324 C92 268 82 196 58 128 C44 88 24 54 0 48 C-24 54 -42 88 -54 128 C-74 196 -78 270 -90 326 C-96 344 -112 344 -120 326 C-142 282 -160 222 -160 146 C-158 64 -140 -6 -122 -62Z';
  bk.add(S.paper('M-122 -62 C-136 -88 -152 -112 -160 -140 L-140 -162 L-124 -120 L-104 -96 L-84 -98 L-58 -62 L-26 -48 L10 -56 L40 -44 L66 -62 L90 -56 L106 -78 L124 -62 '+RT,{color:'enamel',to:mix('enamel','dentin',.28),lift:14,thick:5,rough:.8,paint:c=>{c.fillStyle=mix('dentin','marrow',.42);c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.lineTo(260,420);c.lineTo(-260,420);c.fill()}}),
   S.paper(cut(G.svg(D.lowerMolarDentin),[[0,-1,46]]),{color:'dentin',to:mix('dentin','marrow',.3),lift:1,thick:0,rim:-1}),
   S.paper(cut(G.svg(D.lowerMolarPulp),[[0,-1,42]]),{color:'pdl',lift:1,thick:0,rim:-1}),
   S.paper('M-146 -142 L-128 -112 L-104 -90 L-84 -90 L-58 -58 L-26 -44 L10 -52 L40 -40 L66 -56 L90 -50 L108 -70 L120 -50 C112 -22 84 -14 62 -16 C30 -8 -20 -6 -52 -18 C-88 -22 -112 -44 -122 -72Z',{color:'#6a3d1c',to:'#3a1e10',lift:2,thick:0,rim:-1,rough:2.4}));
  const ck=K.crack(S,[[60,-34],[84,30],[92,110],[116,190],[112,262]],{w:17});bk.add(ck);ck.open(l7+.22,.6);bR.add(bk);bk.set(-1,{flip:90}).show(l7+.02).to(l7+.02,{flip:0},.3,'out')}
 pull.to(l7-.16,{flip:90},.18,'in');pull.t1=l7+.02;S.sfx(l7,'flip',.6);
 const lab=(s,x,t,col,ink)=>S.tag(s,{x,y:712,size:46,color:col,ink,order:-55,z:10}).from(t,{y:'+=40',s:.6,a:0},.4,'back');
 const lbP=lab('Pulled',812,l7+.05,'red','white').exit(B.b8.t0-.05,{x:'+=460'},.45,'in'),lbS=lab('Saved',268,v7+.05,'green').exit(B.b8.t0-.05,{a:0,s:.6},.3,'in');
 const ne=S.paper(G.add(G.rrect(-62,-34,124,24,6),G.rrect(-62,12,124,24,6)),{x:546,y:904,s:.96,color:'gold',to:'gold2',lift:16,thick:6,order:-54,z:14,px:0,py:0}).from(e7-.12,{s:0,rot:-90},.45,'back').exit(B.b8.t0-.05,{s:0},.25,'in'),ne2=S.paper(G.rrect(-13,-78,26,156,6),{x:546,y:904,s:.96,rot:28,color:'gold',to:'gold2',lift:12,thick:6,order:-53,z:14,px:0,py:0}).from(e7+.12,{s:0,rot:100},.35,'back').exit(B.b8.t0-.05,{s:0},.25,'in');S.sfx(e7-.05,'snip',.6);
 S.cam.to(l7-.1,{s:1.035,y:-12},Math.max(1.4,B.b7.t1-l7),'sine').to(B.b8.t0-.1,{s:1,y:0},.7);

 // ================================================================ b8  don't let the shadow decide
 const t8=B.b8.t0,f8=at('b8','fear'),r8=at('b8','root'),p8=at('b8','poor'),n8=at('b8','reason'),l8=at('b8','pull'),D8=['restorability','prognosis','cost','patient'].map(w=>at('b8',w));
 bR.to(t8-.1,{x:1420},.55,'in');bR.t1=t8+.5;
 const s1=.5,s2b=.68;bL.to(t8-.1,{x:540,y:1322-392*s1,s:s1},.6,'io').to(n8-.1,{y:1322-392*s2b,s:s2b},.8,'back');
 lan.to(t8-.1,{x:120},.5,'io').to(t8-.05,{rot:-10},.3,'sine').to(t8+.25,{rot:6},.4,'sine').to(t8+.65,{rot:0},.4,'sine');body.to(t8-.1,{y:190},.5,'io');ctl.to(t8-.1,{m:.62},.4);
 const fg=S.group({x:540,y:Y0+14,z:-35,order:-240}),fear3=mkFear({x:0,y:-404,s:.98},true);fg.add(fear3);fear3.unfold(f8+.1,.5);fg.show(f8-.3).set(-1,{y:Y0+560}).to(f8-.12,{y:Y0+14},.6,'back');fear3.sway({rot:1.2,y:4,period:1.9});S.sfx(f8-.05,'whoosh',.9);
 // forceps reach for a tooth that can be saved
 const f2x=mkForceps();f2x.o.order=-80;f2x.o.z=8;f2x.set(-1,{s:1.3,x:1480,y:850}).show(r8-.2);f2x.a.set(-1,{rot:17});f2x.b.set(-1,{rot:-17});f2x.to(r8-.15,{x:790,y:880},.6,'out').to(r8+.55,{x:728,y:856},.45,'io');f2x.open(r8+.5,3,.16);f2x.open(r8+.72,17,.2);f2x.open(r8+1,4,.16);S.sfx(r8-.1,'slide',.6);S.sfx(r8+.6,'snip',.5);
 // the lantern swings overhead: the paper monster folds flat
 lan.to(p8-.15,{x:540},.6,'io').to(p8-.1,{rot:12},.3,'sine').to(p8+.2,{rot:-9},.4,'sine').to(p8+.6,{rot:4},.4,'sine').to(p8+1,{rot:0},.5,'sine');body.to(p8-.15,{y:96},.6,'io');ctl.to(p8,{m:1.2},.5);S.sfx(p8,'whoosh',.6);
 fg.to(p8+.18,{fold:14},.18,'io').to(p8+.36,{fold:89.5},.42,'in');fg.t1=p8+.78;S.sfx(p8+.72,'thud',.8);
 f2x.open(n8,18,.25);f2x.to(p8+.5,{x:790},.4,'io').to(Math.max(l8-.35,n8+.4),{x:1560},.55,'in');f2x.t1=Math.max(l8-.35,n8+.4)+.6;S.sfx(l8-.3,'slide',.6);
 // four things that do decide
 const mkDisc=(x,y,t,name,icon)=>{const g=S.group({x,y,order:-52,z:16});g.add(S.paper(G.ellipse(0,0,96),{color:'gold',to:'gold2',lift:18,thick:6}),S.paper(G.ellipse(0,0,82),{color:'#22396a',to:'#17264a',lift:0,thick:0,rim:-1.4,shadow:0}));icon.forEach(q=>g.add(q));g.add(S.tag(name,{x:0,y:112,size:34,color:'enamel',ink:'night',lift:8}));g.from(t-.12,{y:Y0+90,s:.3,a:0},.55,'back').sway({y:3,rot:.8,period:3.4,phase:x/1000});S.sfx(t-.08,'pop',.55);return g};
 const ic=(d,s,o={})=>S.paper(G.tf(typeof d==='string'?G.svg(d):d,{s,x:o.ox||0,y:o.oy||0}),{color:'cream',to:'#e6cf9f',lift:6,thick:3,px:0,py:0,...o});
 mkDisc(178,1010,D8[0],'Restorability',[ic(D.lowerMolarCrown,.27,{oy:49,color:'gold',to:'gold2'})]);
 mkDisc(232,754,D8[1],'Prognosis',[ic('M-34 -52 L34 -52 L34 -42 C34 -20 10 -10 8 0 C10 10 34 20 34 42 L34 52 L-34 52 L-34 42 C-34 20 -10 10 -8 0 C-10 -10 -34 -20 -34 -42Z',1),ic('M-20 -34 L20 -34 C16 -22 5 -14 0 -6 C-5 -14 -16 -22 -20 -34Z M-26 42 C-18 26 -8 22 0 18 C8 22 18 26 26 42Z',1,{color:'gold2',lift:0,thick:0,shadow:0}),ic(G.rrect(-42,-60,84,12,4),1,{color:'gold',lift:4}),ic(G.rrect(-42,48,84,12,4),1,{color:'gold',lift:4})]);
 mkDisc(848,754,D8[2],'Cost',[S.paper(G.ellipse(0,0,54),{color:'gold',to:'gold2',lift:8,thick:5,paint:c=>{c.strokeStyle='#a87414';c.lineWidth=5;c.beginPath();c.arc(0,0,44,0,7);c.stroke();c.fillStyle=PAL.night;c.font=font(66,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText('$',0,23)}})]);
 mkDisc(904,1010,D8[3],'Preference',[ic(D.person,.38,{oy:3})]);
 S.cam.to(D8[0]-.2,{s:1.02},2.4,'sine');
};
