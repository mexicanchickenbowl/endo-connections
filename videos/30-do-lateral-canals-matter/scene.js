// Do lateral canals matter?  Hero: one root tip and the film that flattens it.
// Colour code all the way through: white = what the film shows, orange = filling material, red = inflamed tissue,
// near black = dead tissue, purple = bacteria, pale blue = irrigant.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font,createCanvas})=>{
 const B=S.B,at=(b,w,n)=>S.at(b,w,n)-.08,R=Math.PI/180,flat={lift:0,thick:0,rim:0,shadow:0,rough:.6};
 S.world('house');{const n0=S.nodes.length;S.dust({n:12});for(const n of S.nodes.slice(n0)){n.o.z=-50;n.k.z=[{t:-1e9,d:0,a:-50,b:-50,e:E.lin}]}}
 // the darker band under the art runs on behind the ground, so no strip of bone shows between them
 S.dyn(c=>{const g=c.createLinearGradient(0,1376,0,1420);g.addColorStop(0,'rgba(22,32,54,0)');g.addColorStop(1,'rgba(22,32,54,.96)');c.fillStyle=g;c.fillRect(-10,1376,1100,170)},{hud:true,order:45.5}).sub=true;
 S.headline('b2',{text:'None\ntruly filled'});
 S.headline('b1',{sub:'What tissue sections show'});

 // ------------------------------------------------------------------ helpers
 const path=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const line=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))};
 // group whose children are clipped to a shape (children use its local coordinates)
 const clipG=(shape,o={})=>{const kids=[],n=S.dyn((c,t)=>{const sv=[S._cx,S._cy,S._cz,S._cr],A=c.globalAlpha;path(c,shape);c.clip('evenodd');S._cx=S._cy=S._cz=0;S._cr=n._scr.slice();for(const k of kids)S._node(c,k,t,[1,0,0,1,0,0],A,0);[S._cx,S._cy,S._cz,S._cr]=sv},o);
  n.put=(...k)=>{for(const q of k){S.nodes=S.nodes.filter(z=>z!==q);kids.push(q)}return n};return n};
 const sprite=(shape,o)=>{const q=S.paper(shape,o);S.nodes.pop();return q.bake()};
 const once=f=>{let v;return()=>v||(v=f())};
 const share=(n,f)=>{n.bake=f;return n};
 const say=(str,o)=>S.text(str,{size:44,weight:600,color:'enamel',ls:-.01,lift:5,thick:1,...o});

 // ------------------------------------------------------------------ root tip geometry. d = distance up from the apex, apex at 0,0
 const hw=d=>d<=0?0:190*Math.sqrt(1-Math.exp(-d/170))+.05*Math.min(d,700)+.012*Math.max(0,d-700);
 const cx=d=>15*Math.exp(-Math.max(0,d)/140);
 const cw=d=>lerp(9,30,clamp(d/900,0,1.1));
 const ds=(top,n=54)=>[...Array(n+1)].map((_,i)=>top*Math.pow(i/n,1.8));
 const rootShape=(top,ins=0)=>{const q=ds(top),f=d=>ins?Math.max(0,hw(Math.max(0,d-ins*1.1))-ins*.82):hw(d);const r=q.map(d=>[cx(d)+f(d),-d]).reverse(),l=q.map(d=>[cx(d)-f(d),-d]);return[[...r,...l.slice(1)].filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.4)]};
 const canalShape=(top,ck,g=0,end=0)=>{const q=[];const e0=end||0;for(let i=0;i<=40;i++)q.push(e0+(top-e0)*Math.pow(i/40,1.4));const w=d=>{const k=cw(d)*ck+g;return end?k*Math.sqrt(clamp((d-end)/14+.05)):d<44?lerp(15,k,clamp(d/44)):k};return[[...q.map(d=>[cx(d)+w(d),-d]).reverse(),...q.map(d=>[cx(d)-w(d),-d])]]};
 // a side branch from the canal to the root surface
 const brLine=(b,ck)=>{const e=b.d-b.drop,x0=cx(b.d)+b.side*cw(b.d)*ck*.5,x1=cx(e)+b.side*(hw(e)+4),w=b.wave??1;return[0,.3,.64,1].map((u,i)=>[lerp(x0,x1,u),-lerp(b.d,e,.35*u+.65*u*u)+[0,-6,5,0][i]*w])};
 const brW=(w,g=0)=>u=>w*(.92+.42*Math.exp(-u*9)+.16*Math.exp(-(1-u)*12))+g;
 const on=(p,u,off=0)=>{const q=G.smooth(p,false)[0],i=clamp(Math.round(u*(q.length-1)),0,q.length-1),a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[q[i][0]-(b[1]-a[1])/L*off,q[i][1]+(b[0]-a[0])/L*off]};

 const C={cem:'#cda063',cem2:'#a97a41',den:'#efd6a4',den2:'#dcb676',void:'#2b140e',gp:'#f0964c',gp2:'#d6722c',tis:'#dd4f52',tis2:'#a92f38',dead:'#1b0f0d',lam:'#fbeed2',pdl:'#5a2a22',irr:'#a9dbf7'};
 const tubules=(top,ck,s)=>c=>{c.scale(s,s);c.lineWidth=1.6;c.lineCap='round';for(let d=66,i=0;d<top+60;d+=11,i++)for(const g of[-1,1]){const w=cw(d)*ck+2,h=hw(Math.max(0,d-26))-20;if(h<w+12)continue;c.strokeStyle=i%3?'rgba(140,88,34,.17)':'rgba(255,246,220,.34)';c.beginPath();c.moveTo(cx(d)+g*w,-d);c.bezierCurveTo(cx(d)+g*lerp(w,h,.35),-d-12,cx(d)+g*lerp(w,h,.62),-d+20,cx(d)+g*h,-d+22);c.stroke()}
   c.lineWidth=5;c.strokeStyle='rgba(150,98,42,.28)';line(c,ds(top).filter(d=>d>40).map(d=>[cx(d)+hw(d-26)-22,-d]));c.stroke();line(c,ds(top).filter(d=>d>40).map(d=>[cx(d)-hw(d-26)+22,-d]));c.stroke()};
 const fibre=(p,w,s,seed)=>c=>{const r=rng(seed);c.lineCap='round';for(let i=0;i<16;i++){const u=r(),a=on(p,u,(r()-.5)*w*.8),b=on(p,clamp(u+.06+r()*.16),(r()-.5)*w*.8);c.strokeStyle=r()>.5?'rgba(255,190,180,.5)':'rgba(110,16,28,.4)';c.lineWidth=(1.5+r()*2)*Math.max(.7,s);c.beginPath();c.moveTo(a[0]*s,a[1]*s);c.quadraticCurveTo((a[0]+b[0])/2*s,((a[1]+b[1])/2+(r()-.5)*14)*s,b[0]*s,b[1]*s);c.stroke()}};
 // one root tip in cut paper. returns a group with .p parts and .br branches
 const root=({x=0,y=0,s=1,top=900,ck=1,br=[],gp=true,lift=18,order,tissue=true})=>{const g=S.group({x,y,order}),T=q=>G.tf(q,{s}),p={},add=(sh,o)=>{const n=S.paper(T(sh),{lift:2,thick:0,rim:-1,rough:s<.7?.7:1.2,...o});g.add(n);return n};
  p.outer=add(rootShape(top),{color:C.cem,to:C.cem2,lift,thick:s<.7?3:5,rim:1});
  p.dentin=add(rootShape(top,s<.7?19:15),{color:C.den,to:C.den2,rim:.6,paint:tubules(top,ck,s)});
  p.canal=add(canalShape(top,ck,2.5),{color:C.void,shadow:0});
  g.br=br.map((b,i)=>{const q=brLine(b,ck),o={shadow:0,along:q.map(v=>[v[0]*s,v[1]*s]),alongW:b.w*s*3},v={q,b};
   v.void=add(G.strip(q,brW(b.w,9)),{color:C.void,...o});
   if(tissue)v.tis=add(G.strip(q,brW(b.w)),{color:C.tis,to:C.tis2,rim:1,...o,paint:fibre(q,b.w,s,5+i)});return v});
  if(gp)p.gp=add(canalShape(top,ck,-1.5,48),{color:C.gp,to:C.gp2,rim:1,dir:'down',shadow:0,paint:c=>{c.scale(s,s);c.strokeStyle='rgba(255,226,186,.5)';c.lineWidth=5;line(c,ds(top).filter(d=>d>90).map(d=>[cx(d)-cw(d)*ck*.45,-d]));c.stroke()}});
  g.p=p;g.s0=s;return g};
 // loose bits of filling material in a branch
 const crumbs=(g,v,list,s=1,col=C.gp)=>list.map(([u,off,r],i)=>{const[a,b]=on(v.q,u,off),n=S.paper(G.blob(a*s,b*s,r*s,r*.82*s,{seed:i*3+2,amp:.34,lobes:4}),{color:col,to:C.gp2,lift:4,thick:2,rough:.8});n.sway({rot:7,x:1.2,y:1.4,period:2.3+i*.3,phase:i*.21});g.add(n);return n});
 const microbe=(x,y,r,i=0)=>S.paper(G.blob(0,0,r,r*.9,{seed:i+3,amp:.26,lobes:5}),{x,y,color:'#8a68ea',to:'#5a3bb5',lift:5,thick:2,rough:.4,px:0,py:0,paint:c=>{c.fillStyle='rgba(236,226,255,.75)';for(const[a,b,k]of[[-.3,-.25,.2],[.32,.05,.16],[-.08,.4,.14]]){c.beginPath();c.arc(a*r,b*r,k*r,0,7);c.fill()}}}).sway({rot:14,x:1.6,y:1.6,period:1.9+i%4*.3,phase:i*.23});

 // bone with marrow spaces, painted for any rectangle
 const boneSheet=(x,y,w,h,seed,o={})=>S.paper(G.rect(x,y,w,h),{color:'#e6c78f',to:'#c29a5e',lift:16,thick:4,res:1,rough:2,...o,paint:c=>{const r=rng(seed);for(let i=0;i<w*h/3000;i++){const X=x+r()*w,Y=y+r()*h,q=6+r()*13,k=r();c.fillStyle=k>.5?'rgba(170,124,66,.8)':'rgba(190,146,84,.75)';c.beginPath();c.ellipse(X,Y,q*(.8+k*.8),q*(1.15-k*.45),k*3,0,7);c.fill();c.fillStyle='rgba(112,72,34,.38)';c.beginPath();c.ellipse(X-q*.14,Y-q*.2,q*(.6+k*.5),q*.5,k*3,0,7);c.fill()}}});

 // ------------------------------------------------------------------ the film: the same root tip as a radiograph sees it
 const XR={bg:'#2a4169',spot:'rgba(14,24,48,.5)',trab:'rgba(160,188,226,.20)',lam:'#a9c0e2',pdl:'#0f1932',cem:'#7d96be',den:'#95abd0',den2:'#7f98c2',white:'#fbfdff'};
 const xray=(c,{x,y,w,h,roots,seed=6,k=1})=>{c.fillStyle=XR.bg;c.fillRect(x,y,w,h);const r=rng(seed);
  for(let i=0;i<w*h/2600;i++){const X=x+r()*w,Y=y+r()*h,q=(6+r()*13)*k,z=r();c.fillStyle=XR.spot;c.beginPath();c.ellipse(X,Y,q*(.8+z*.8),q*(1.1-z*.4),z*3,0,7);c.fill();c.strokeStyle=XR.trab;c.lineWidth=2.4*k;c.stroke()}
  for(const o of roots){c.save();c.translate(o.x,o.y);c.scale(o.s,o.s);c.lineJoin='round';const top=o.top,ck=o.ck||1;
   path(c,G.offset(rootShape(top),19));c.fillStyle=XR.lam;c.fill();path(c,G.offset(rootShape(top),12));c.fillStyle=XR.pdl;c.fill();
   path(c,rootShape(top));c.fillStyle=XR.cem;c.fill();path(c,rootShape(top,20));const g=c.createLinearGradient(-200,0,200,0);g.addColorStop(0,XR.den2);g.addColorStop(.5,XR.den);g.addColorStop(1,XR.den2);c.fillStyle=g;c.fill();
   path(c,canalShape(top,ck,3));c.fillStyle=o.fill?'#6f89b6':'#33497a';c.fill();
   if(o.fill){path(c,canalShape(top,ck,-3,48));c.fillStyle=XR.white;c.fill()}
   c.restore()}
  const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'rgba(220,234,255,.12)');g.addColorStop(.42,'rgba(220,234,255,0)');g.addColorStop(1,'rgba(6,12,34,.30)');c.fillStyle=g;c.fillRect(x,y,w,h)};

 // ================================================================== picture 1: film over the living colour root (b1, returns in b9)
 const HX=600,HY=1288,HB={d:290,side:1,drop:30,w:64},CR=[[.12,-9,16],[.29,12,14],[.43,-11,17],[.59,11,13],[.73,-9,16],[.89,9,13]];
 const leave=at('b2','sectioned')-.55,back=B.b8.t1-.02,b10=B.b10.t0-.3;
 const mkHome=(order)=>{const g=S.group({order});const bone=boneSheet(-140,470,1360,1000,14);const lam=S.paper(G.tf(G.offset(rootShape(900),25),{x:HX,y:HY}),{...flat,color:C.lam,lift:1,rough:1.4}),pdl=S.paper(G.tf(G.offset(rootShape(900),16),{x:HX,y:HY}),{...flat,color:C.pdl,to:'#3a1813',paint:c=>{c.strokeStyle='rgba(222,120,110,.35)';c.lineWidth=2.4;for(let d=0;d<900;d+=13)for(const s of[-1,1]){const a=HX+cx(d)+s*hw(d),b=HY-d;c.beginPath();c.moveTo(a,b);c.lineTo(a+s*20,b-9+(d<60?14:0));c.stroke()}}});g.add(bone,lam,pdl);return g};
 const home=mkHome(1);home.to(leave,{y:980},.75,'in').hide(leave+.76);
 const hero=root({x:HX,y:HY,br:[HB],order:14});const hc=crumbs(hero,hero.br[0],CR);
 // the film
 const film=S.group({x:HX,y:HY,order:29,px:0,py:-360}),FW=640,FT=742,sheetF=S.paper(G.rrect(-FW/2,-FT+22,FW,FT,30),{color:XR.bg,lift:20,thick:4,rough:.5,rim:1.4,tex:.4,paint:c=>{xray(c,{x:-FW/2-10,y:-FT,w:FW+20,h:FT+40,roots:[{x:0,y:0,s:1,top:900,fill:true}]});c.strokeStyle='rgba(207,223,245,.75)';c.lineWidth=9;path(c,G.rrect(-FW/2+3,-FT+25,FW-6,FT-6,28));c.stroke();c.fillStyle='rgba(207,223,245,.8)';c.beginPath();c.arc(-FW/2+44,-22,11,0,7);c.fill()}});
 const q0=hero.br[0].q,spurP=[on(q0,0),on(q0,.2,-6),on(q0,.4,-3),on(q0,.6,3),on(q0,.8,-3),on(q0,.96,3)],spur=S.paper(G.strip(spurP,u=>30+6*Math.sin(u*19)-u*5),{color:'#ffffff',lift:0,shadow:0,thick:0,rim:0,lit:.2,rough:1.6,along:spurP,alongW:90});
 const spurDim=S.paper(G.strip(spurP,u=>38+6*Math.sin(u*19)-u*5),{color:'#5f79a8',lift:0,thick:0,rim:0,shadow:0,rough:1.6});
 const glow=S.glow({x:128,y:-262,r:200,color:'#cfe4ff',a:0});
 film.add(sheetF,spurDim,glow,spur);
 // b1: the film settles, the spur shines on "filled", then the film slips half off so film and tissue sit side by side
 const tF=at('b1','filled'),tI=at('b1','isn\'t')-.36;
 film.from(-.55,{y:'-=70',rot:-4},1.1,'soft').sfx(.05,'slide',.5);
 glow.to(tF-.25,{a:1},.35,'out').to(tF+.35,{a:.5},.4,'sine');spur.to(tF-.1,{s:1.14},.2,'out').to(tF+.1,{s:1},.4,'spring');S.sfx(tF,'tick',.6);
 film.to(tI,{x:HX-410,y:HY+34,rot:-5},.7,'back');S.sfx(tI,'whoosh',.8);
 for(const n of hc)n.to(tI+.25,{s:1.3},.22,'out').to(tI+.47,{s:1},.5,'spring');
 const pulse=S.glow({x:HX+118,y:HY-262,r:210,color:'red',a:0,order:15});pulse.to(tI+.25,{a:.85},.3,'out').to(tI+.6,{a:.12},.7,'sine').to(B.b2.t0+.4,{a:.5},.4,'sine').to(B.b2.t0+1,{a:0},.4).hide(leave);
 S.cam.to(-1,{x:56,s:1.03},.1).to(tI-.1,{x:0,s:1.05},1,'io').to(B.b2.t0+.2,{s:1},1.2,'io');
 film.to(at('b2','histology')-.1,{x:-420,y:HY+420,rot:-26},.8,'in');S.sfx(at('b2','histology'),'slide',.6);
 S.coverAt=B.b1.t1-.02;S.coverCam={s:1.1,x:26,y:66};

 // ================================================================== picture 2: the blade opens the deck
 const tS=at('b2','sectioned'),FX=292,GAP=112;
 const blade=S.group({x:-260,y:960,order:20,rot:4});blade.add(S.paper('M-74 -470 L46 -470 L74 470 L-46 470Z',{color:'#dfe7f0',to:'#93a6bf',lift:34,thick:5,rough:.3,paint:c=>{c.fillStyle='rgba(60,84,120,.55)';c.beginPath();c.moveTo(-74,-470);c.lineTo(-34,-470);c.lineTo(-6,470);c.lineTo(-46,470);c.closePath();c.fill();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=4;c.beginPath();c.moveTo(-32,-470);c.lineTo(-4,470);c.stroke();c.fillStyle='rgba(26,36,58,.8)';for(const y of[-150,40,230]){c.beginPath();c.ellipse(24+y*.03,y,15,34,-.03,0,7);c.fill()}}}));
 blade.show(tS-.5).to(tS-.45,{x:1340},.95,'io').hide(tS+.6);S.sfx(tS-.3,'snip',.9);
 const bk=[4,3,2,1].map(i=>{const g=root({x:HX,y:HY,order:14-i*.5,br:[{...HB,d:284+i*9,w:64-i*9,drop:30-i*5,wave:1+i*.4}]});crumbs(g,g.br[0],i<4?[[.72,-4,10-i],[.9,4,8]]:[[.86,0,7]]);g.show(tS-.2);g.to(tS+.02+i*.07,{x:FX+i*GAP,y:HY+i*3,rot:i*.9-1.2},.75,'back');return{g,i}});
 hero.to(tS+.02,{x:FX,rot:-1.2},.75,'back');S.sfx(tS+.15,'flip',.6);
 // "like this": each section's branch lifts in turn
 {const t=at('b2','lateral');[{g:hero,i:0},...bk.slice().reverse()].forEach(({g,i})=>{g.to(t+i*.13,{y:'-=26'},.2,'out').to(t+i*.13+.2,{y:'+=26'},.45,'spring')})}

 // ================================================================== picture 3: the side canal under the microscope
 const tN=at('b2','None')-.12,outM=B.b3.t0-.34,MR=346,MX=540,MY=950;
 const veil=S.dyn(c=>{c.fillStyle='#0c1428';c.fillRect(-200,-200,1480,2320)},{order:28,a:0});veil.show(tN).to(tN,{a:.66},.5,'out').to(outM,{a:0},.4).hide(outM+.42);
 const mic=S.group({x:FX+118,y:HY-262,order:30,s:.13});mic.show(tN).to(tN,{x:MX,y:MY,s:1},.75,'soft').to(outM,{s:.08,a:.0},.4,'in').hide(outM+.41);S.sfx(tN,'whoosh',.7);
 mic.add(S.paper(G.ellipse(0,0,MR+30),{color:'#0d1526',lift:34,thick:6}));
 const lens=clipG(G.ellipse(0,0,MR));mic.add(lens);
 const wallT=x=>-92+13*Math.sin(x/62)+6*Math.sin(x/23+1)-44*Math.exp(-Math.max(0,x+236)/40),wallB=x=>86+12*Math.sin(x/70+2)+6*Math.sin(x/27)+46*Math.exp(-Math.max(0,x+236)/40);
 const xs=(a,b,k=10)=>{const o=[];for(let x=a;x<=b;x+=k)o.push(x);return o},tube=(a,b,g)=>[[...xs(a,b).map(x=>[x,wallT(x)-g]),...xs(a,b).reverse().map(x=>[x,wallB(x)+g])]];
 const mDen=S.paper(G.rect(-420,-420,840,840),{...flat,color:'#f0d7a6',to:'#dfba7c',rough:0,paint:c=>{c.lineCap='round';for(let x=-420;x<270;x+=13){for(const[g,w]of[[-1,wallT],[1,wallB]]){const y0=w(x)+g*10;c.strokeStyle=(x/13|0)%3?'rgba(146,92,36,.30)':'rgba(255,248,226,.6)';c.lineWidth=3;c.beginPath();c.moveTo(x,y0);c.bezierCurveTo(x+10,y0+g*90,x-18,y0+g*170,x+8+x*.06,y0+g*330);c.stroke()}}}});
 // root surface on the right: cementum, then ligament, then bone
 const cemL=y=>232+10*Math.sin(y/90),mPdl=S.paper([[[cemL(-420)+34,-420],...xs(-420,420,20).map(y=>[cemL(y)+34,y]),[460,420],[460,-420]]],{...flat,color:'#7a3530',to:'#4b2020',paint:c=>{c.strokeStyle='rgba(236,150,138,.5)';c.lineWidth=4;c.lineCap='round';for(let y=-420;y<430;y+=17){c.beginPath();c.moveTo(cemL(y)+34,y);c.quadraticCurveTo(cemL(y)+75,y-18,cemL(y)+130,y-12);c.stroke()}}});
 const mCem=S.paper([[...xs(-420,420,20).map(y=>[cemL(y),y]),...xs(-420,420,20).reverse().map(y=>[cemL(y)+36,y])]],{...flat,color:'#c99a5b',to:'#a97a41',rim:1,paint:c=>{c.strokeStyle='rgba(110,66,24,.35)';c.lineWidth=2.5;for(const k of[10,20,28]){line(c,xs(-420,420,20).map(y=>[cemL(y)+k,y]));c.stroke()}}});
 const mWall=S.paper(tube(-262,276,11),{...flat,color:C.void,lift:0});
 const mTis=S.paper(tube(-262,280,0),{color:'#e2585a',to:'#b5363f',lift:0,thick:0,shadow:0,rim:1.6,rough:2,paint:c=>{const r=rng(9);c.lineCap='round';for(let i=0;i<90;i++){const x=-262+r()*540,u=r(),y=lerp(wallT(x)+10,wallB(x)-10,u);c.strokeStyle=r()>.55?'rgba(255,196,186,.42)':'rgba(112,14,28,.30)';c.lineWidth=2+r()*3.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+25,y+(r()-.5)*44,x+44+r()*30,y+(r()-.5)*26);c.stroke()}}});
 const mGp=S.paper([[[-430,-420],...xs(-420,420,20).map(y=>[-236+7*Math.sin(y/70),y]),[-430,420]]],{color:C.gp,to:C.gp2,lift:9,thick:4,paint:c=>{c.strokeStyle='rgba(255,226,186,.4)';c.lineWidth=7;line(c,xs(-420,420,20).map(y=>[-262+7*Math.sin(y/70),y]));c.stroke()}});
 lens.put(mDen,mPdl,mCem,mWall,mTis);
 // seven separate pieces of filling material, clear red between them
 const CH=[[-172,-26,44,34],[-112,44,34,27],[-62,-34,36,30],[6,30,42,31],[70,-36,33,27],[128,34,36,27],[196,-10,32,26]],FCOL=['#f4a29b','#c23b45','#ef8a86','#a62c38'];
 const tM=at('b2','material'),tT=at('b2','tangled'),tG=at('b2','inflamed');
 const strand=(x,seed,front)=>{const r=rng(seed),up=r()>.5,g=up?1:-1,p=[[x-66,g*(up?wallB(x-66)-8:-wallT(x-66)-8)],[x-34,g*(34+r()*14)],[x+2,g*(r()*24-4)],[x+40,-g*(28+r()*14)],[x+84,-g*(up?-wallT(x+84)-10:wallB(x+84)-10)]],n=S.paper(G.strip(p,u=>4+7.5*Math.pow(Math.sin(Math.PI*u),.7)),{color:FCOL[seed%4],to:mix(FCOL[seed%4],'#8c1f2c',.35),lift:front?7:3,thick:2,rough:1,along:p,alongW:60});n.set(-1,{reveal:0}).to(tT-.12+((x+250)/520)*.6,{reveal:1},.5,'io').sway({rot:2.2,y:1.5,period:2.6+seed%3*.4,phase:seed*.19});n.to(tG,{sx:1.12,sy:1.06},.35,'out').to(tG+.4,{sx:1.03,sy:1},.5,'sine');return n};
 [-204,-158,-104,-58,-12,40,84,132,176].forEach((x,i)=>lens.put(strand(x,i*2+3,false)));
 CH.forEach(([x,y,a,b],i)=>{const n=S.paper(G.blob(x,y,a,b,{seed:i*5+4,amp:.3,lobes:4}),{color:C.gp,to:C.gp2,lift:10,thick:4,rough:1.4,paint:c=>{c.fillStyle='rgba(255,230,196,.55)';c.beginPath();c.ellipse(x-a*.25,y-b*.3,a*.34,b*.2,-.3,0,7);c.fill();c.fillStyle='rgba(150,70,20,.3)';for(let k=0;k<4;k++){c.beginPath();c.arc(x+Math.cos(k*2+i)*a*.5,y+Math.sin(k*2+i)*b*.45,3,0,7);c.fill()}}}).sway({rot:5,x:3,y:3,period:2.6+i*.25,phase:i*.17});n.to(tM+i*.05,{s:1.28},.16,'out').to(tM+i*.05+.16,{s:1},.5,'spring');lens.put(n)});
 // what a true filling would look like: a dashed outline runs the whole canal, then lets go
 {const t=at('b2','truly'),e=at('b2','material'),pl=tube(-238,270,-16);lens.put(S.dyn((c,tt)=>{const p=E.io(clamp((tt-t)/.75)),q=clamp((e+.05-tt)/.3);if(p<=0||q<=0)return;c.save();c.beginPath();c.rect(-250,-200,lerp(0,530,p),400);c.clip();path(c,pl);c.globalAlpha*=q;c.fillStyle='rgba(255,176,102,.26)';c.fill();c.setLineDash([20,13]);c.lineDashOffset=-tt*30;c.lineWidth=7;c.lineCap='round';c.strokeStyle='#fff3da';c.stroke();c.restore()}));S.sfx(t,'slide',.4)}
 [-178,-132,-84,-30,16,62,112,158,200].forEach((x,i)=>lens.put(strand(x,i*3+8,true)));lens.put(mGp);S.sfx(tM,'tap',.5);S.sfx(tT,'slide',.5);
 // inflammatory cells gather on "inflamed"
 {const r=rng(21);for(let i=0;i<30;i++){const x=-210+r()*440,y=lerp(wallT(x)+16,wallB(x)-16,r());if(CH.some(([a,b,q,w])=>Math.hypot((x-a)/(q+8),(y-b)/(w+8))<1))continue;const n=S.paper(G.ellipse(0,0,10,10,20),{x,y,color:'#f2a49c',lift:3,thick:1,rough:.6,px:0,py:0,paint:c=>{c.fillStyle='#6d1526';c.beginPath();c.arc(1,.5,6.8,0,7);c.fill();c.fillStyle='rgba(255,190,185,.5)';c.beginPath();c.arc(-1,-1.5,1.8,0,7);c.fill()}}).sway({x:2,y:2,period:2+r(),phase:r()});n.from(tG-.05+i*.018,{s:0},.35,'back');lens.put(n)}}
 mTis.to(tG,{sy:1.07},.35,'out').to(tG+.4,{sy:1.02},.5,'sine');
 const mg=S.glow({x:0,y:0,r:330,color:'red',a:0});mg.to(tG-.05,{a:.42},.35,'out').to(tG+.5,{a:.14},.6,'sine');lens.put(mg);
 mic.add(S.paper(G.add(G.ellipse(0,0,MR+34),G.ellipse(0,0,MR-3)),{color:'#24324f',to:'#111a2e',lift:14,thick:5,rim:1.4}));
 S.callout('Filling material',{x:262,y:1252,tx:MX+6,ty:MY+30,r:46,size:38,color:'#ffb066',t0:tM+.12,t1:outM-.1,order:40,z:40});
 S.callout('Inflamed tissue',{x:812,y:690,tx:MX+158,ty:MY-34,r:0,size:38,color:'#ff9c96',t0:tG+.1,t1:outM-.1,order:41,z:41});

 // ================================================================== picture 4: four sections on glass slides (b3, b4)
 const SX=[160,413,667,920],SY=1048,RS=.44,CK=1.42,AP=166;
 const BR=[[{d:250,side:1,drop:34,w:62}],[{d:172,side:-1,drop:30,w:58}],[{d:336,side:1,drop:46,w:58},{d:120,side:-1,drop:40,w:46}],[]];
 const deal=B.b3.t0-.2,t34=['three','in','four'].map(w=>at('b3',w)),mult=B.b5.t0-.02;
 hero.to(deal,{x:SX[0],y:SY+AP,s:RS,rot:0},.55,'io').hide(deal+.4);
 bk.forEach(({g,i})=>{const k=Math.min(i,3);g.to(deal+k*.05,{x:SX[k],y:SY+AP,s:RS,rot:0},.55,'io').hide(deal+.4+k*.05)});
 const glass=once(()=>sprite(G.rrect(-113,-264,226,528,16),{color:'#b9cfea',to:'#7f9cc6',lift:18,thick:5,rough:.4,tex:.35,paint:c=>{c.fillStyle='rgba(240,247,255,.5)';c.fillRect(-120,206,240,70);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3;c.beginPath();c.moveTo(-120,206);c.lineTo(120,206);c.stroke();c.fillStyle='rgba(236,245,255,.30)';path(c,G.rrect(-98,-248,196,440,8));c.fill();c.strokeStyle='rgba(255,255,255,.55)';c.stroke();c.fillStyle='rgba(255,255,255,.16)';c.beginPath();c.moveTo(-113,-60);c.lineTo(-20,-264);c.lineTo(40,-264);c.lineTo(-113,80);c.closePath();c.fill()}}));
 const slides=SX.map((X,i)=>{const g=S.group({x:X,y:SY,order:24});g.add(share(S.paper(G.rrect(-113,-264,226,528,16),{lift:18,px:0,py:0}),glass));
  const r=root({x:0,y:AP,s:RS,top:900,ck:CK,br:BR[i],gp:true,tissue:false,lift:8});g.add(r);g.r=r;r.p.gp.set(-1,{wipe:0});
  // branches cut open one after another; gold light on the mouth
  r.br.forEach((v,j)=>{v.void.set(-1,{reveal:0}).to(t34[i]+j*.12,{reveal:1},.35,'out');
   v.or=S.paper(G.tf(G.strip(v.q,brW(v.b.w,-3)),{s:RS}),{color:C.gp,to:C.gp2,lift:1,thick:0,rim:1,shadow:0,rough:.6,along:v.q.map(p=>[p[0]*RS,p[1]*RS]),alongW:90});r.add(v.or);v.or.set(-1,{reveal:0});
   v.lit=S.paper(G.tf(G.strip(v.q,brW(v.b.w,-2)),{s:RS}),{color:'#ffd766',to:'#f2b436',lift:1,thick:0,rim:0,shadow:0,rough:.6,along:v.q.map(p=>[p[0]*RS,p[1]*RS]),alongW:90});r.add(v.lit);v.lit.set(-1,{reveal:0}).to(t34[i]+.06+j*.12,{reveal:1},.4,'out').to(B.b4.t0+.3,{a:0},.5);
   const e=on(v.q,.55),gl=S.glow({x:e[0]*RS,y:e[1]*RS,r:88,color:'gold',a:0});r.add(gl);gl.to(t34[i]+j*.12,{a:1},.25,'out').to(t34[i]+.4+j*.12,{a:.35},.5,'sine').to(at('b3','side')+i*.12,{a:1},.25,'out').to(at('b3','side')+.4+i*.12,{a:.3},.6,'sine').to(B.b4.t0+.2,{a:0},.4)});
  if(i<3)S.sfx(t34[i],'pop',.6);
  g.show(deal+.36+i*.05).set(deal,{s:1.0,sx:.12}).to(deal+.36+i*.05,{sx:1},.32,'back');
  g.sway({rot:.35,y:2,period:5+i*.4,phase:i*.2}).to(mult,{s:1.05},.12,'out').to(mult+.12,{s:.2,rot:(i-1.5)*16},.38,'in').to(mult+.3,{a:0},.2).hide(mult+.52);return g});
 S.sfx(deal+.3,'flip',.7);
 if(1){const t=t34[2]+.12,n=S.text('75%',{x:90,y:700,size:136,align:'left',color:'yellow',lift:12,order:26}).from(t,{y:'+=50',s:.7,a:0},.5,'spring').exit(B.b4.t0-.05,{y:'-=60',a:0},.3);S.sfx(t,'thud',.5);
  say('of 493 teeth',{x:90+measure('75%',136,700,-.028*136)+26,y:722,size:54,align:'left',order:26}).from(at('b3','teeth')+.12,{x:'+=40',a:0},.45,'out').exit(B.b4.t0,{y:'-=60',a:0},.3)}
 // b4: pluggers press filling into the branches
 const tFill=at('b4','fill'),tH=at('b4','heals'),tBel=at('b4','belief');
 [0,1,2].forEach(i=>{const g=S.group({x:SX[i]+cx(800)*RS,y:560,order:27}),t=tFill+i*.24;
  g.add(S.paper('M-13 -420 L13 -420 L10 150 L-10 150Z',{color:'#e4ebf3',to:'#8fa2bb',lift:16,thick:3,rough:.3}),S.paper(G.rrect(-27,-560,54,330,16),{color:'#3f73c4',to:'#28508f',lift:16,thick:4}));
  g.from(tBel+i*.1,{y:'-=330'},.6,'soft').to(t-.12,{y:'-=26'},.14,'out').to(t+.02,{y:'+=196'},.42,'io').to(t+.75,{y:'-=60'},.35,'io').exit(tH-.35+i*.06,{y:'-=520'},.45,'in');S.sfx(t+.05,'thud',.4);
  const r=slides[i].r;r.p.gp.to(t+.02,{wipe:.34},.3,'io').to(t+.2,{wipe:1},.5,'out');r.br.forEach((v,j)=>v.or.to(t+.42+j*.1,{reveal:1},.5,'out'));
  slides[i].to(t+.08,{y:'+=10'},.12,'out').to(t+.24,{y:'-=10'},.5,'spring');
  // a dashed check: belief, not a result
  const ck=S.dyn((c,tt)=>{const p=clamp((tt-tH-i*.12+.1)/.45),q=G.tf(G.svg(D.check),{s:.62});c.setLineDash([17,11]);c.lineDashOffset=-tt*14;c.lineWidth=7;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#f6efdd';c.shadowColor='rgba(6,8,18,.6)';c.shadowBlur=10;path(c,q);c.globalAlpha*=p;c.stroke();c.setLineDash([])},{x:SX[i],y:706,order:26}).sway({rot:4,y:7,period:2.8,phase:i*.22});
  ck.from(tH-.1+i*.12,{y:'+=90',s:.4},.6,'back').exit(mult-.05+i*.05,{y:'+=560',rot:24+i*14,a:.2},.45,'in');S.sfx(tH+i*.12,'tick',.4)});
 slides[3].r.p.gp.to(tFill+.75,{wipe:1},.6,'io');

 // ================================================================== picture 5: every treated tooth with a branch, 56 failures and 107 successes
 const PX=46,PY=54,FL=1298,LX=66+17,RX=460+20,posF=i=>[LX+(i%7)*PX,FL-28-Math.floor(i/7)*PY],posS=i=>[RX+(i%12)*PX,FL-28-Math.floor(i/12)*PY];
 const coll=at('b8','prove')-.1;
 S.paper(G.rrect(-500,-370,1000,740,38),{x:540,y:972,order:17,color:'#171d2c',to:'#1a2844',lift:26,thick:3,rough:.4,px:0,py:0}).from(mult+.05,{y:'+=760'},.6,'soft').exit(coll+.35,{y:'+=800'},.5,'in');
 S.paper(G.rect(48,FL,984,5),{order:18,color:'#8fa6c8',lift:2,thick:0,rough:.4,dir:'right'}).from(mult+.45,{wipe:0},.5,'io').exit(coll+.2,{a:0},.2);
 // one small section, drawn at any size
 const BB=[[-5,-4],[1.5,-4.6],[8.5,-2.4],[16.6,.4]],mini=M=>{const k=.092,sh=G.tf(rootShape(560),{x:-1,y:26,s:k}),T=q=>G.tf(q,{s:M});return{
   base:once(()=>sprite(T(sh),{color:C.cem,to:C.cem2,lift:6,thick:Math.min(5,2*M**.5),rough:.5,res:M>2?1.2:2,px:0,py:0,paint:c=>{c.scale(M,M);path(c,G.tf(rootShape(560,30),{x:-1,y:26,s:k}));c.fillStyle=C.den;c.fill();if(M>2){c.lineWidth=.5;c.strokeStyle='rgba(140,88,34,.3)';for(let y=-24;y<14;y+=2.2){c.beginPath();c.moveTo(-9,y);c.quadraticCurveTo(-13,y+1,-17,y+2.6);c.moveTo(-3,y);c.quadraticCurveTo(6,y+1,15,y+2.6);c.stroke()}}c.fillStyle=C.void;path(c,G.poly([[-9.5,-30],[-3,-30],[-2.4,16],[0,24],[-1,27],[-4,24],[-7.4,14]]));c.fill();path(c,G.strip(BB,15));c.fillStyle=C.void;c.fill();path(c,G.strip(BB,12));c.fillStyle='#e3e6ea';c.fill()}})),
   bar:col=>once(()=>sprite(T(G.strip(BB,14.4)),{color:col,to:mix(col,'night',.15),lift:2,thick:1,rough:.5,res:M>2?1.2:2,rim:1})),
   gp:once(()=>sprite(T(G.poly([[-9.2,-26],[-3.2,-26],[-2.8,16],[-5,20],[-7,14]])),{color:C.gp,lift:0,thick:0,rough:.4,res:M>2?1.2:2}))}};
 const m1=mini(1),mB=mini(5),SH=G.rect(-22,-27,44,54),barD=m1.bar(C.dead),barO=m1.bar('#ff7a14'),bugs=[0,1,2].map(i=>once(()=>sprite(G.blob(8,-2,12.5,11.5,{seed:i+4,amp:.26,lobes:5}),{color:'#8d6bf0',to:'#5a3bb5',lift:5,thick:2,rough:.3,res:2,paint:c=>{c.fillStyle='rgba(238,230,255,.85)';for(const[a,b,q]of[[4,-5,2.4],[12,-1,2],[7,4,1.8]]){c.beginPath();c.arc(a,b,q,0,7);c.fill()}}})));
 const tFa=at('b5','failures'),tBa=at('b5','bacteria'),tSu=at('b5','successes'),tNo=at('b5','none'),tDe=at('b6','Dead'),tMo=at('b6','More'),tHa=at('b6','half'),tFi=at('b7','Filling'),tMa=at('b7','material'),tNe=at('b7','never');
 const FOC=39; // the success under the lens: row four, inside the 59
 const cell=(p,i,n,side)=>{const src=SX[(side?2:0)+(i%2)],base=share(S.paper(SH,{x:p[0],y:p[1],order:30,lift:5,px:0,py:0}),m1.base),u=rng(i*7+side)();
  base.from(mult+.12+u*.45+(side?.2:0),{x:src+(u-.5)*90,y:SY+(u*7%1-.5)*260,s:.2,rot:-80+u*160},.6,'soft');
  base.exit(coll+u*.18,{x:(i%2?795:285)+(u-.5)*90,y:850+(u*5%1-.5)*260,s:.35,rot:(u-.5)*200},.5,'in');
  const lay=(f,t0,t1,ord,drop)=>{const q=share(S.paper(SH,{x:p[0],y:p[1],order:ord,lift:3,px:8,py:-2}),f);if(drop)q.from(t0,{y:'-='+drop,rot:u*300-150},.5,'bounce');else q.from(t0,{s:.1,a:0},.28,'back');return q.exit(t1,{a:0,s:.5},.22)};
  return{base,lay,u,i}};
 const F=[...Array(56)].map((_,i)=>cell(posF(i),i,56,0)),U=[...Array(107)].map((_,i)=>cell(posS(i),i,107,1));
 for(const c of F){const{i}=c,row=Math.floor(i/7),off=tFi+.1+row*.05;
  if(i<34)c.lay(bugs[i%3],tBa+i/34*1.15,tDe-.05+c.u*.25,33);
  if(i<44)c.lay(barD,tHa-.35+i/44*.95,off,31);
  if(i<7)c.lay(barO,tMa-.2+i*.06,coll-.12,32,300);
  if(i>=34)c.base.to(tBa+.5,{shade:.42},.6).to(tDe,{shade:0},.4);c.base.to(tMo-.1,{a:.42},.5).to(tFi,{a:1},.4);if(i>=7)c.base.to(tMa+.1,{shade:.42},.6)}
 const deadAt=i=>i===FOC?tDe+.05:tHa-.35+i/59*1.05;
 for(const c of U){const{i}=c,row=Math.floor(i/12),off=tFi+.1+row*.05;
  if(i<59)c.lay(barD,deadAt(i),off,31);
  if(i<31){const q=c.lay(barO,tMa-.1+i*.03,coll-.12,32,300),h=at('b7','successes')+(i%12)*.035;for(const n of[q,c.base])n.to(h,{y:'-=13'},.14,'out').to(h+.14,{y:'+=13'},.4,'bounce')}if(i>=59)c.base.to(tHa+.1,{shade:.42},.7).to(tFi,{shade:0},.4);if(i>=31)c.base.to(tMa+.1,{shade:.42},.6)}
 for(let k=0;k<4;k++)S.sfx(tBa+k*.28,'pop',.35);S.sfx(tHa-.3,'slide',.6);S.sfx(tMa+.35,'drop',.6);S.sfx(mult+.2,'whoosh',.7);
 // headers: what each block is, and its count
 const CL=(LX+LX+6*PX)/2,CR2=(RX+RX+11*PX)/2,NY=704,LY=776;
 const lab=(s,x,t)=>say(s,{x,y:LY,size:40,order:34}).from(t,{y:'+=26',a:0},.4,'out').exit(coll,{a:0},.25);
 lab('Failures',CL,tFa-.1);lab('Successes',CR2,tFa+.12);
 const num=(x,n,of,t0,t1,d=.9,from=0)=>{const c=S.counter({x,y:NY,size:88,suffix:' of '+of,color:'yellow',from,order:34,lift:8});c.from(t0,{y:'+=30',a:0},.35,'out').to(t0+.08,{v:n},d,'lin').exit(t1,{y:'-=30',a:0},.25);return c};
 num(CL,34,56,tBa-.05,tDe-.1,1.15);num(CR2,0,107,tNo-.1,tDe-.1,.1);
 num(CL,44,56,tHa-.35,tFi,.95).to(tHa-.3,{a:.5},.1);num(CR2,59,107,tHa-.35,tFi,1.05);
 num(CL,7,56,tMa-.02,coll-.1,.42);num(CR2,31,107,tMa+.08,coll-.1,.93);
 // the lens: a true magnifier over the success block
 const LR=172,[ox,oy]=posS(FOC),lp=S.group({x:1260,y:900,order:36}),MG=5,barDB=mB.bar(C.dead);
 lp.add(S.paper(G.rrect(-23,LR+14,46,250,18),{color:'#8f5c22',to:'#5f3a12',lift:22,thick:6,rot:-74,px:0,py:0}));
 lp.add(S.dyn((c,t)=>{const X=lp.get('x',t),Y=lp.get('y',t);c.save();path(c,G.ellipse(0,0,LR));c.clip();const g=c.createRadialGradient(-50,-60,20,0,0,LR);g.addColorStop(0,'#2c4470');g.addColorStop(1,'#16203a');c.fillStyle=g;c.fillRect(-LR,-LR,2*LR,2*LR);
  const fx=X-8,fy=Y+2;for(let i=0;i<107;i++){const[a,b]=posS(i),px=(a-fx)*MG,py=(b-fy)*MG;if(Math.abs(px)>LR+110||Math.abs(py)>LR+140)continue;c.save();c.translate(px,py);const put=s=>c.drawImage(s.face,s.x,s.y,s.w,s.h);put(mB.base());if(i<59&&t>deadAt(i)){const p=E.out(clamp((t-deadAt(i))/.4)),s=barDB();c.beginPath();c.rect(s.x,s.y,s.w*p,s.h);c.clip();put(s)}c.restore()}
  const h=c.createLinearGradient(-LR,-LR,LR,LR);h.addColorStop(0,'rgba(255,255,255,.28)');h.addColorStop(.4,'rgba(255,255,255,0)');c.fillStyle=h;c.fillRect(-LR,-LR,2*LR,2*LR);c.restore()}));
 lp.add(S.paper(G.add(G.ellipse(0,0,LR+22),G.ellipse(0,0,LR-3)),{color:'#f4c14e',to:'#c98a24',lift:20,thick:6,rim:1.5}));
 lp.show(tSu-.4).to(tSu-.35,{x:930,y:930},.55,'soft').to(tSu+.25,{x:560,y:900},.7,'io').to(tNo-.05,{x:ox,y:oy},.75,'io').to(tMo-.35,{x:1330,y:980},.5,'in').hide(tMo+.2);S.sfx(tSu-.3,'slide',.5);S.sfx(tDe+.05,'tick',.6);
 S.paper(G.ellipse(0,0,46),{x:ox-126,y:oy-126,order:39,color:'green',to:'#4fa85a',lift:16,thick:5,px:0,py:0,paint:c=>{c.fillStyle='#f6efdd';path(c,G.tf(G.svg(D.check),{x:3,y:3,s:.27}));c.fill()}}).from(at('b6','success')-.05,{s:.2,rot:-60,a:0},.45,'back').exit(tMo-.32,{x:'+=700',a:0},.4,'in').sfx(at('b6','success'),'pop',.6);
 S.callout('Dead tissue',{x:812,y:884,tx:ox+72,ty:oy-16,r:0,size:36,t0:tDe+.25,t1:tMo-.4,order:38,z:38});
 // no P value: a dashed significance bracket with a blank tag
 S.dyn((c,t)=>{const p=E.io(clamp((t-tNe+.1)/.55)),y=640;c.strokeStyle='#f6efdd';c.lineWidth=5;c.lineCap='round';c.setLineDash([14,11]);const m=(CL+CR2)/2,a=lerp(m,CL,p),b=lerp(m,CR2,p);c.beginPath();if(p>.98){c.moveTo(a,y+22);c.lineTo(a,y)}else c.moveTo(a,y);c.lineTo(b,y);if(p>.98)c.lineTo(b,y+22);c.stroke();c.setLineDash([])},{order:35,px:480,py:640}).show(tNe-.1).exit(at('b8','can\'t')-.05,{y:'+=640',rot:-14},.5,'in');
 S.paper(G.rrect(-84,-34,168,76,12),{x:(CL+CR2)/2-10,y:706,order:36,color:'cream',to:'#e2d3b0',lift:12,thick:3,rough:.5,px:0,py:-60,paint:c=>{c.fillStyle=PAL.night;c.font=font(42,700);c.textBaseline='alphabetic';c.fillText('P =',-68,18);c.strokeStyle='rgba(20,27,44,.7)';c.lineWidth=4;c.setLineDash([9,7]);c.strokeRect(12,-18,54,44);c.setLineDash([])}}).from(at('b7','tested')-.05,{y:'-=70',a:0,rot:-24},.6,'spring').sway({rot:3,period:2.4}).exit(at('b8','can\'t'),{y:'+=640',rot:40},.5,'in').sfx(at('b7','tested'),'flip',.5);

 // ================================================================== picture 6: the comparison nobody has run
 const AX=[285,795],land=at('b8','cause')-.02,cards=at('b8','controlled')-.02,merge=back;
 AX.forEach((X,k)=>{const g=S.group({x:X,y:968,order:19});g.add(S.paper(G.rrect(-238,-356,476,712,34),{color:'#22365e',to:'#182748',lift:24,thick:4,rough:.5,rim:1.3}));
  g.from(land-.32+k*.08,{y:'+=800',rot:k?5:-5},.6,'soft').exit(merge+.05,{x:X+(k?620:-620),rot:k?14:-14},.5,'in')});
 const arms=AX.map((X,k)=>{const r=root({x:X,y:1106,s:.56,top:850,ck:1.2,br:[{d:270,side:1,drop:34,w:62}],order:24,tissue:false,lift:14}),v=r.br[0];
  {const o=S.paper(G.tf(G.strip(v.q,brW(62,k?-1:-3)),{s:.56}),{color:k?'#e9edf2':C.gp,to:k?'#c3cedd':C.gp2,lift:1,thick:0,rim:1,shadow:0,rough:.6});r.add(o)}
  r.from(land-.16+k*.08,{s:.3,a:0,rot:k?20:-20},.6,'back');S.sfx(land+k*.08,'thud',.5);
  const e=on(v.q,.7);S.callout(k?'Unfilled':'Filled',{x:X+148,y:816,tx:X+e[0]*.56,ty:1106+e[1]*.56,r:26,size:36,color:k?'pale':'orange',t0:at('b8','2026')-.1+k*.25,t1:merge-.1,order:34,z:34});return r});
 AX.forEach((X,k)=>{const g=S.group({x:X,y:1228,order:28}),t=cards+k*.14;g.add(S.paper(G.rrect(-190,-74,380,148,18),{color:'#101a30',to:'#152240',lift:12,thick:3,rough:.4}),S.dyn((c,tt)=>{c.strokeStyle='#f6efdd';c.lineWidth=5;c.setLineDash([16,12]);c.lineDashOffset=-tt*16;path(c,G.rrect(-176,-60,352,120,12));c.stroke();c.setLineDash([]);c.fillStyle='#f6efdd';c.font=font(40,600);c.textAlign='center';c.textBaseline='alphabetic';c.fillText('Healed',-62,14);c.globalAlpha*=.75+.25*Math.sin(tt*4+k);c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(38,18);c.lineTo(128,18);c.strokeStyle=PAL.yellow;c.stroke()}));
  g.from(t,{y:'+=90',s:.55,rot:k?12:-12,a:0},.55,'spring').sway({rot:1.2,y:3,period:3,phase:k*.3}).exit(merge,{y:'+=420',a:0},.35,'in');S.sfx(t+.25,'tap',.6)});
 // before the cards: dashed arrows look for a result
 AX.forEach((X,k)=>S.dyn((c,t)=>{const p=clamp((t-at('b8','researchers')+.05-k*.12)/.5);c.strokeStyle='#f6efdd';c.lineWidth=6;c.lineCap='round';c.setLineDash([3,14]);c.globalAlpha*=.8;c.beginPath();c.moveTo(X,1126);c.lineTo(X,lerp(1126,1290,E.io(p)));c.stroke();c.setLineDash([])},{order:26}).show(at('b8','researchers')-.05+k*.12).exit(cards+.3,{a:0},.2));

 // ================================================================== b9: one root again, and the film comes back over it
 const tW=at('b9','white'),tCl=at('b9','clean'),tCan=at('b9','can\'t');
 const home2=mkHome(1.2);home2.from(merge+.05,{y:900},.62,'out').to(b10,{a:0},.45,'io').hide(b10+.46);
 arms[0].to(merge,{x:HX,y:HY,s:1/.56},.55,'io').hide(merge+.56);arms[1].to(merge,{x:HX,y:HY,s:1/.56},.55,'io').to(merge+.2,{a:0},.3).hide(merge+.56);
 const h2=root({x:HX,y:HY,br:[HB],order:13.5});crumbs(h2,h2.br[0],CR);h2.show(merge+.54);
 const fin=tW-.12;
 film.to(merge-.3,{x:-460,y:HY+300,rot:-24,a:1},.01).to(fin-.18,{x:HX,y:HY,rot:0},.72,'soft');S.sfx(fin,'slide',.7);
 spur.set(merge-.2,{reveal:0,s:1}).to(at('b9','line')+.12,{reveal:1},1,'io');glow.set(merge-.2,{a:0}).to(at('b9','line')+.1,{a:.95},.7,'out').to(at('b9','went')-.1,{a:.4},.6,'sine');S.sfx(at('b9','line')+.1,'tick',.5);
 spurDim.set(merge-.2,{a:0});
 sheetF.to(tCan-.05,{a:.2},1.1,'io');glow.to(tCan,{a:.0},.6);
 const rg=S.glow({x:HX+118,y:HY-262,r:230,color:'red',a:0,order:29.5});rg.show(tCan).to(tCan+.4,{a:.4},.6,'out').to(tCl-.05,{a:.75},.3,'out').to(tCl+.4,{a:.3},.4,'sine').hide(b10+.1);
 S.cam.to(at('b9','It')-.2,{s:1.42,x:150,y:46},1.5,'io').to(b10,{s:1.07,x:0,y:50},.85,'io');
 S.callout('Still inflamed',{x:770,y:1142,tx:HX+138,ty:HY-243,r:0,size:29,color:'#ff9c96',t0:at('b9','canal')+.02,t1:b10-.05,z:40});
 film.to(b10-.2,{a:0},.22,'sine').hide(b10+.03);

 // ================================================================== picture 7: four root tips in the jaw, all irrigated (b10)
 const JS=.44,JY=1246,JT=1560,JCK=1.45,J=S.group({order:2}),ap=[[0,0]];
 J.add(boneSheet(-160,440,1400,1010,31));
 SX.forEach(X=>{J.add(S.paper(G.tf(G.offset(rootShape(JT),24),{x:X,y:JY,s:JS}),{...flat,lift:1,color:C.lam}),S.paper(G.tf(G.offset(rootShape(JT),15),{x:X,y:JY,s:JS}),{...flat,color:C.pdl,to:'#3a1813'}))});
 const jr=SX.map((X,i)=>{const r=root({x:X,y:JY,s:JS,top:JT,ck:JCK,br:BR[i].map(b=>({...b,w:b.w+16})),gp:false,lift:8});J.add(r);return r});
 // zoom out from the big root: it becomes the third tooth of the row
 const Z=1/JS;J.set(-1,{s:Z,x:HX-SX[2]*Z,y:HY-JY*Z}).show(b10-.02).to(b10,{s:1,x:0,y:0},.85,'io');J.px=J.py=0;
 h2.to(b10,{x:SX[2],y:JY,s:JS},.85,'io').to(b10+.1,{a:0},.45).hide(b10+.6);
 S.sfx(b10,'whoosh',.6);
 const tBac=at('b10','bacteria'),tIr=at('b10','Irrigate'),tEv=at('b10','every'),tWh=at('b10','whatever');
 // bacteria sit in the branches; the one nearest the canal is washed out, the rest stay
 jr.forEach((r,i)=>r.br.forEach((v,j)=>{const w=j?[.55,.86]:[.22,.5,.83];w.forEach((u,k)=>{const[a,b]=on(v.q,u,k%2?6:-6),m=microbe(a*JS,b*JS,j?9:11.5,i*3+k);r.add(m);m.from(tBac-.1+i*.1+k*.08+j*.1,{s:0},.35,'back');if(!k&&!j)m.exit(tIr+1.05+i*.1,{x:cx(v.b.d)*JS,y:-(v.b.d+130)*JS,a:0,rot:200},.9,'out')});if(!j)S.sfx(tBac+i*.12,'pop',.45)}));
 // "matter": every branch flushes red
 jr.forEach((r,i)=>r.br.forEach((v,j)=>{const e=on(v.q,.55),t=at('b10','matter')+i*.1+j*.05,g=S.glow({x:e[0]*JS,y:e[1]*JS,r:96,color:'red',a:0});r.add(g);g.to(t,{a:.95},.2,'out').to(t+.25,{a:.0},.7,'sine');v.tis.to(t,{s:1.16},.18,'out').to(t+.18,{s:1},.5,'spring')}));
 // irrigant: a moving pale blue stream down every canal, a swirl at each mouth, a short way into the branch
 const stream=(r,i)=>{const cs=canalShape(JT,JCK,-2,40),L=JT-40;return S.dyn((c,t)=>{const p=E.io(clamp((t-tIr+.05)/1.0));if(p<=0)return;c.scale(JS,JS);c.save();path(c,cs);c.clip();const y1=-JT+L*p+20,g=c.createLinearGradient(0,-700,0,0);g.addColorStop(0,'#8fcdf2');g.addColorStop(1,'#c5e8fb');c.fillStyle=g;c.fillRect(-90,-JT-20,180,y1+JT+20);
   c.lineCap='round';for(let k=0;k<26;k++){const d=((k*71+t*330*(k%2?1:.8))%1100),y=-1100+d;if(y>y1-10)continue;const X=cx(-y)+Math.sin(k*2.4)*cw(-y)*JCK*.55;c.strokeStyle=k%3?'rgba(255,255,255,.75)':'rgba(58,128,190,.55)';c.lineWidth=6;c.beginPath();c.moveTo(X,y);c.quadraticCurveTo(X+7*Math.sin(k+t*5),y+18,X,y+38);c.stroke()}c.restore();
   r.br.forEach((v,j)=>{const q=clamp((t-tIr-.62-i*.04)/.6);if(q<=0)return;const pp=G.smooth(v.q,false)[0],n=Math.round(pp.length*(.27+.03*Math.sin(t*3+i))*E.out(q));if(n>2){c.save();path(c,G.strip(v.q,brW(v.b.w,-3)));c.clip();c.strokeStyle='#a5d9f6';c.lineWidth=v.b.w*1.5;c.lineCap='round';line(c,pp.slice(0,n));c.stroke();c.restore()}
     const[mx,my]=on(v.q,.1);c.save();c.translate(mx-v.b.side*8,my);c.rotate(v.b.side*t*4.2);c.lineCap='round';for(let a=0;a<3;a++){c.rotate(2.094);c.strokeStyle=a?'rgba(255,255,255,.95)':'#3d86c6';c.lineWidth=6.5;c.beginPath();for(let k=0;k<=12;k++){const u=k/12,rr=lerp(6,38*q,u),th=u*2.5;k?c.lineTo(rr*Math.cos(th),rr*Math.sin(th)):c.moveTo(rr*Math.cos(th),rr*Math.sin(th))}c.stroke()}c.restore()})})};
 jr.forEach((r,i)=>{const st=stream(r,i);r.kids.splice(r.kids.indexOf(r.p.canal)+1+(r.br.length?r.br.length*2:0),0,st);S.nodes=S.nodes.filter(n=>n!==st);st.parent=r;
  // side-vented needle
  const n=S.group({x:cx(700)*JS,y:-640*JS-JY+JY});n.add(S.paper('M-6 -560 L6 -560 L6 -4 C6 4 -6 4 -6 -4Z',{color:'#eef3f8',to:'#a9b8cc',lift:7,thick:2,rough:.2,paint:c=>{c.fillStyle='#22365e';c.fillRect(-1,-32,7,16)}}));r.add(n);n.from(tIr-.3+i*.05,{y:'-=560'},.55,'out').to(tIr+.6,{y:'+=26'},.7,'sine').to(tIr+1.4,{y:'-=26'},.7,'sine').to(tIr+2.2,{y:'+=26'},.7,'sine').to(tIr+3,{y:'-=20'},.7,'sine')});
 S.sfx(tIr-.1,'slide',.6);S.sfx(tIr+.6,'drop',.5);
 // "as if every tooth has them": the plain fourth root gets a dashed gold branch
 {const g=[{d:240,side:-1,drop:34,w:64},{d:330,side:1,drop:40,w:58}].map(b=>brLine(b,JCK)),n=S.dyn((c,t)=>{c.scale(JS,JS);const p=E.out(clamp((t-tEv+.05)/.5));c.setLineDash([22,14]);c.lineDashOffset=-t*26;c.strokeStyle='#ffcf4d';c.lineWidth=9;c.lineCap='round';c.shadowColor='rgba(80,40,0,.55)';c.shadowBlur=6;g.forEach((q,j)=>{const pp=G.smooth(q,false)[0];for(const o of[-27,27]){const l=pp.map((_,k)=>on(q,k/(pp.length-1),o));line(c,l.slice(Math.round(4),Math.max(6,Math.round(l.length*p))));c.globalAlpha=p;c.stroke()}});c.setLineDash([])});jr[3].add(n);n.show(tEv-.05);
  const gg=S.glow({x:0,y:-120,r:190,color:'gold',a:0});jr[3].add(gg);gg.to(tEv-.05,{a:.55},.35,'out').to(tEv+.5,{a:.14},.6,'sine');jr.forEach((r,i)=>r.to(tEv-.3+i*.12,{y:'-=14'},.16,'out').to(tEv-.14+i*.12,{y:'+=14'},.45,'spring'));S.sfx(tEv,'pop',.6)}
 // one wide film sweeps across: plain canals, no branches
 const pic=once(()=>{const c=createCanvas(1080,860),x=c.getContext('2d');x.translate(0,-560);xray(x,{x:-10,y:550,w:1100,h:880,seed:33,k:.8,roots:SX.map(X=>({x:X,y:JY,s:JS,top:JT,ck:JCK,fill:false}))});x.strokeStyle='#f6f9ff';x.lineWidth=12;x.lineCap='round';for(const X of SX){x.beginPath();x.moveTo(X+cx(700)*JS,500);x.lineTo(X+cx(700)*JS,JY-640*JS+2);x.stroke()}return c}),
  sw=S.group({x:-420,y:0,order:43,px:0,py:0}),SW=600,ST=626,SHH=690,x1=1520,dur=Math.max(1.5,B.b10.t1-tWh+.25);
 sw.show(tWh-.12).to(tWh-.1,{x:540},dur*.42,'out').to(tWh-.1+dur*.42,{x:'+=0'},.01).to(tWh+dur*.66,{x:x1},.62,'in').hide(tWh+dur*.66+.63);S.sfx(tWh,'slide',.8);S.sfx(tWh+dur*.66,'whoosh',.6);
 sw.add(S.paper(G.rrect(-SW/2,ST,SW,SHH,28),{color:'#1a2a4b',lift:28,thick:5,rough:.4}));
 sw.add(S.dyn((c,t)=>{const X=sw.get('x',t);c.save();path(c,G.rrect(-SW/2,ST,SW,SHH,28));c.clip();c.drawImage(pic(),-X,560);c.strokeStyle='rgba(207,223,245,.8)';c.lineWidth=16;path(c,G.rrect(-SW/2,ST,SW,SHH,28));c.stroke();c.fillStyle='rgba(207,223,245,.85)';c.beginPath();c.arc(-SW/2+40,ST+SHH-40,10,0,7);c.fill();c.restore()}));
 S.cam.to(tWh+dur*.66+.1,{s:1.085,y:74},1.6,'io');
};
