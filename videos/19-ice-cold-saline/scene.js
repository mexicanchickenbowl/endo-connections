// 19 Ice-cold saline. Every picture is the clinical thing itself: the isolated molar, its open canals, the needle, the saline, the inflamed root tips,
// the trial's molars and patients, the 0 to 10 pain line, the films.
// Colour code all the way through: ice blue and a frosted barrel = cold saline, clear water and a gold label = room temperature, red = inflamed.
const M=require('../kit2/material.js');
module.exports=(S,T)=>{
const {K,G,D,E,PAL,mix,lerp,clamp,rng,createCanvas,font,measure,lit}=T,{cut,hole,free,line,dot,txt,foil}=lit,B=S.B,at=(b,w,n)=>S.at(b,w,n),R=Math.PI/180,LO=+(process.env.KIT_LO||1);
const svg=s=>typeof s==='string'?G.svg(s):s,ease=(t,a,d,e='io')=>E[e](clamp((t-a)/d));
const trace=(c,s)=>{c.beginPath();for(const p of svg(s)){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
S.world('house');S.nodes=S.nodes.filter(n=>n);S.opts.frame=false;S.opts.backdrop=[1,0,0];
S.headline('b1',{sub:'What the pain trials found'});

// ---------- stage helpers ----------
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
// where a node stands on the stage, with every group it sits in
const matOf=(n,t)=>{const r=n.get('rot',t)*R,s=n.get('s',t),sx=n.get('sx',t)*s,sy=n.get('sy',t)*s,c=Math.cos(r),d=Math.sin(r),m=mul([1,0,0,1,n.get('x',t)+n.px,n.get('y',t)+n.py],mul([c*sx,d*sx,-d*sy,c*sy,0,0],[1,0,0,1,-n.px,-n.py]));return n.parent?mul(matOf(n.parent,t),m):m};
// a window: what is inside is cut off at the outline
const win=(shape,o={},...kids)=>{const sh=svg(shape),n=S.dyn((c,t,nd)=>{trace(c,sh);c.clip('evenodd');const a=c.globalAlpha,m=matOf(nd,t),z=nd.get('z',t);for(const k of nd.inner)S._node(c,k,t,m,a,z)},o);n.inner=[];for(const k of kids.flat(9)){S.nodes=S.nodes.filter(x=>x!==k);n.inner.push(k)}return n};
const stamp=(w,h,res,draw)=>{const c=createCanvas(Math.ceil(w*res*LO),Math.ceil(h*res*LO)),x=c.getContext('2d');x.scale(res*LO,res*LO);x.translate(w/2,h/2);draw(x);c.W=w;c.H=h;return c};
const put=(c,s,x,y,k=1,rot=0,a=1)=>{if(a<=.01||k<=.01)return;c.save();c.globalAlpha*=a;c.translate(x,y);if(rot)c.rotate(rot);c.scale(k,k);c.drawImage(s,-s.W/2,-s.H/2,s.W,s.H);c.restore()};
// a picture (one beat). The next one slides over it as a solid sheet, so two busy pictures never mix.
let ORD=20;const scenes=[];
const scene=(t0,dx,dy,...kids)=>{const g=S.group({x:0,y:0,order:ORD++});g.add(...kids.flat(9));if(scenes.length){g.from(t0,{x:dx,y:dy},.46,'soft');S.sfx(t0,'slide',.7);scenes[scenes.length-1].hide(t0+.5)}scenes.push(g);return g};

// ---------- surroundings: a navy wall in panels with a gold bead ----------
const wall=(seed=1,{lx=540,ly=960,panel=true}={})=>free(S,[-160,420,1240,1520],c=>{const g=c.createLinearGradient(0,420,0,1500);g.addColorStop(0,'#1c3569');g.addColorStop(1,'#0e1a3c');c.fillStyle=g;c.fillRect(-170,410,1420,1120);const r=rng(seed);
  for(let i=0;i<9;i++){const x=-150+i*156;cut(c,G.rect(x,400,150,1130),{color:mix('#27488c','#1f3b78',r()),to:'#132450',lift:7,th:2,rough:.6,rim:.8});if(panel){hole(c,G.rrect(x+20,470,110,980,16),{color:'#1a3268',to:'#101f49',depth:6,rough:.3})}}
  const l=c.createRadialGradient(lx,ly,60,lx,ly,760);l.addColorStop(0,'rgba(150,200,255,.34)');l.addColorStop(.45,'rgba(90,140,220,.08)');l.addColorStop(1,'rgba(4,8,28,.62)');c.fillStyle=l;c.fillRect(-170,410,1420,1120)},{z:0,lift:0,shadow:0,res:.8});
// a label: gold for room temperature, ice for cold, cream for the rest, navy for quiet facts
const SKIN={cold:['#f2fbff','#a9d9f5','#0e2c5c','#3f7fbd'],room:['#ffdf86','#e0a233','#2d1c05','#8f5c12'],cream:['#fffaf0','#e6d6b2','#14213f','#8f7440'],red:['#f0604c','#a82430','#fff6ea','#6a1420'],navy:['#2c519c','#142757','#fff3cf','#0a1536']};
const lab=(str,x,y,size,skin='cream',o={})=>{const[a,b,ink,ed]=SKIN[skin],L=String(str).split('\n'),w=(o.w||Math.max(...L.map(q=>measure(q,size,800)))+size*1.15),h=L.length*size*1.12+size*.62;return free(S,[-w/2-8,-h/2-6,w/2+8,h/2+12],c=>{cut(c,G.rrect(-w/2,-h/2,w,h,Math.min(26,h*.32)),{color:a,to:b,lift:0,th:5,edge:ed,rough:.4});if(skin==='navy')cut(c,G.add(G.rrect(-w/2+7,-h/2+7,w-14,h-14,18),G.rrect(-w/2+10,-h/2+10,w-20,h-20,16)),{color:'gold',to:'gold2',lift:1,th:0,rough:.1});L.forEach((q,i)=>txt(c,q,0,-h/2+size*.31+size*.86+i*size*1.12,size,{color:ink,w:800}))},{x,y,lift:14,res:1.5,...o})};
// a gold-edged frame round a window
const frameOf=(x,y,w,h,r=24)=>free(S,[x-14,y-14,x+w+14,y+h+16],c=>{cut(c,G.add(G.rrect(x-9,y-9,w+18,h+18,r+8),G.rrect(x,y,w,h,r)),{color:'gold',to:'gold2',lift:8,th:4,rough:.3})},{lift:10,res:1.1});

// ---------- saline ----------
const COLD=['#e3f8ff','#7fd0f6','#2f8fd2'],ROOM=['#ffffff','#dfe9ec','#a9bcc6'];
// one shard of clear ice: a chunky many-sided lump in three flat faces
const lump=(c,x,y,r,seed)=>{const q=rng(seed),n=6,o=[...Array(n)].map((_,i)=>{const a=(i+q()*.5)/n*Math.PI*2;return[x+Math.cos(a)*r*(.8+q()*.35),y+Math.sin(a)*r*(.7+q()*.3)]}),k=[x-r*.12,y-r*.16];cut(c,[o],{color:'#d8f1fd',to:'#8cc7ea',lift:5,th:2.4,edge:'#4d93c6',rough:.2});for(let i=0;i<n;i++){const a=o[i],b=o[(i+1)%n],m=(a[0]+b[0]-2*x)*-.55+(a[1]+b[1]-2*y)*-.8;c.fillStyle=mix('#7dbce4','#ffffff',clamp(.55+m/r*.32));trace(c,[[a,b,k]]);c.fill()}c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1.6;for(const p of o){c.beginPath();c.moveTo(...p);c.lineTo(...k);c.stroke()}};
// the syringe with its slender side-vented needle: tip at 0,0, needle straight up for n, then a gentle bend of ang degrees on radius rad into the barrel. press = how far the plunger has gone (m 0-1)
const BL=430,BW=104;
const syringe=(cold,{n=500,arcs=[],label=true,x=0,y=0,s=1,rot=0,bs=1,lw=0}={})=>{const pts=[[0,0],[0,-n]];let H=0,P=[0,-n];for(const[rad,ang]of arcs){const c=[P[0]+rad*Math.cos(H),P[1]+rad*Math.sin(H)];for(let i=1;i<=12;i++){const h=H+ang*R*i/12;pts.push([c[0]-rad*Math.cos(h),c[1]-rad*Math.sin(h)])}H+=ang*R;P=pts[pts.length-1]}
  const bx=G.bbox([pts]),g=S.group({x,y,s,rot}),in_=S.group({x:P[0],y:P[1],rot:H/R,s:bs}),F=cold?COLD:ROOM,y0=-92,yT=y0-BL;
  const nd=free(S,[bx.x-14,bx.y-14,bx.x+bx.w+14,8],c=>{c.lineJoin='round';for(const[w,k,dx]of[[9.5,'rgba(6,12,34,.35)',2.5],[7.4,'#7889a6',0],[4.6,'#dfe8f4',-.7],[1.7,'#ffffff',-1.5]]){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a+dx,b+(dx>0?2:0)):c.moveTo(a+dx,b+(dx>0?2:0)));c.stroke()}hole(c,G.rrect(-.6,-30,4,17,2),{color:'#1d2a44',depth:1.2,rough:0})},{lift:4,res:1.8,shadow:0});
  const rod=free(S,[-70,yT-190,70,y0-BL+60],c=>{cut(c,G.rrect(-13,yT-176,26,200,6),{color:'#dbe7f7',to:'#8ea4c8',cyl:'x',lift:4,rough:.1});cut(c,G.rrect(-58,yT-188,116,26,11),{color:'#f3f8ff',to:'#93aad0',lift:5,th:4,rough:.2});cut(c,G.rrect(-BW/2+11,yT+16,BW-22,34,8),{color:'#34456a',to:'#17233f',lift:3,rough:.1})},{lift:8,res:1.4});
  const back=free(S,[-BW/2-6,yT-4,BW/2+6,y0+6],c=>{cut(c,G.rrect(-BW/2,yT,BW,BL,16),{color:'#c9dcf2',to:'#7f9cc8',lift:0,th:3,rough:.1});hole(c,G.rrect(-BW/2+9,yT+8,BW-18,BL-16,11),{color:'#41609a',to:'#2a4275',depth:5,rough:0})},{lift:18,res:1.3});
  const flu=S.dyn((c,t,q)=>{const m=q.get('m',t),top=yT+44+m*(BL-90);const h=c.createLinearGradient(-BW/2,0,BW/2,0);h.addColorStop(0,F[2]);h.addColorStop(.28,F[0]);h.addColorStop(.55,F[1]);h.addColorStop(1,F[2]);c.fillStyle=h;c.beginPath();c.roundRect(-BW/2+11,top,BW-22,y0-12-top,9);c.fill()},{m:0});
  const front=free(S,[-BW/2-34,yT-26,BW/2+34,y0+100],c=>{
    c.save();c.globalAlpha=.75;for(let i=0;i<15;i++){const yy=y0-34-i*26;if(yy<yT+20)break;line(c,[[BW/2-12,yy],[BW/2-(i%5?24:36),yy]],{color:'#12254c',w:3})}c.restore();
    line(c,[[-BW/2+20,yT+26],[-BW/2+20,y0-28]],{color:'#ffffff',w:7,a:.6});
    cut(c,G.rrect(-BW/2-26,yT-12,BW+52,20,9),{color:'#f3f8ff',to:'#93aad0',lift:6,th:3,rough:.2});
    cut(c,[[[-30,y0-4],[30,y0-4],[20,y0+34],[-20,y0+34]]],{color:'#dbe7f7',to:'#8ea4c8',lift:4,th:2,rough:.1});
    cut(c,[[[-24,y0+28],[24,y0+28],[11,y0+84],[4.6,y0+96],[-4.6,y0+96],[-11,y0+84]]],{color:cold?'#5aa9e4':'#f2c04a',to:cold?'#1f5da4':'#a86f12',lift:6,th:2,rough:.1});for(const u of[-12,0,12])line(c,[[u,y0+34],[u*.55,y0+76]],{color:cold?'#164680':'#7c4e08',w:2.4,a:.5});
    if(label){c.save();c.translate(-3,(yT+y0)/2+6);c.rotate(-Math.PI/2);const w=lw||BL-104;cut(c,G.rrect(-w/2,-31,w,62,9),{color:cold?'#ffffff':'#fff0c4',to:cold?'#d3ecfa':'#efc566',lift:3,th:1.4,rough:.2});txt(c,cold?'ICE-COLD SALINE':'ROOM TEMP SALINE',0,lw?15:14,lw?44:40,{color:cold?'#0e2c5c':'#2d1c05',w:800,max:w-(lw?10:18)});c.restore()}
    // frost on the cold glass: chunky ice, and beads of condensation
    if(cold){const q=rng(7);for(const[a,b,k]of[[y0-22,y0-58,7],[yT+20,yT+54,7]])for(let i=0;i<k;i++)lump(c,lerp(-BW/2+2,BW/2-2,(i+.5)/k)+(q()-.5)*8,lerp(a,b,q()),12+q()*9,i*7+Math.round(-a));for(let i=0;i<8;i++){const sd=i%2?1:-1;lump(c,sd*(BW/2-3),lerp(y0-80,yT+80,(i+.5)/8),9+q()*6,90+i)}for(let i=0;i<16;i++){const X=(q()-.5)*(BW-26),Y=lerp(y0-60,yT+60,q());if(Math.abs(X+3)<36)continue;dot(c,X+1,Y+2,4.5,'#1f5da4',.4);dot(c,X,Y,4.2,'#eaf8ff',.95)}}},{lift:6,res:1.5});
  in_.add(rod,back,flu,front);g.add(nd,in_);
  g.press=(t,m,d=.8)=>{flu.to(t,{m},d,'io');rod.to(t,{y:m*(BL-90)},d,'io');return g};g.barrel=in_;return g};

// ---------- the isolated molar: a conservative access in the middle third, both marginal ridges whole, a real chamber floor, two funnel orifices, tapered canals ----------
// centre lines of the two shaped canals, orifice to tip: [y, x, half width]. Straight to the needle depth, then a gentle apical curve.
const CAN=[[[-46,-42,14],[-22,-49.5,11.6],[10,-59.5,10.2],[50,-72,9.3],[100,-86.5,8.5],[150,-99,7.5],[200,-108,6.4],[250,-110.5,5],[290,-108.5,3.6],[309,-106.5,2.3]],
           [[-46,52,14],[-22,59.5,11.6],[10,69.5,10.2],[50,82.5,9.3],[100,96.5,8.5],[150,108.5,7.5],[200,116,6.4],[250,119,5],[290,119.5,3.6],[307,119,2.3]]];
const VOID=(()=>{const[m,d]=CAN,e=(q,k)=>q.map(([y,x,w])=>[x+k*w,y]);return[[-58,-272],[72,-266],[66,-52],...e(d,1),...e(d,-1).reverse(),[26,-50],[5,-54],[-16,-50],...e(m,1),...e(m,-1).reverse(),[-56,-52]]})();
D.openMolar=D.lowerMolar.replace('C-98 -310 -78 -288 -54 -270 C-34 -290 -14 -300 12 -300 C40 -298 54 -280 74 -264 C94 -286 116 -298 142 -292','C-104 -309 -82 -293 -58 -272 L-57 -150 L67 -150 L72 -266 C94 -286 116 -298 142 -292');
D.openMolarDentin='M-116 -58 C-134 -100 -156 -134 -154 -180 C-152 -218 -134 -240 -112 -244 C-96 -245 -76 -234 -57.5 -222 L-57 -143 L67 -143 L70 -209 C92 -224 114 -236 132 -230 C154 -222 158 -196 154 -170 C146 -130 132 -96 118 -58 C133 -4 151 66 153 146 C153 216 143 280 127 316 C121 328 112 328 108 316 C98 262 88 192 64 124 C50 82 28 46 0 41 C-28 46 -48 82 -60 124 C-80 192 -84 264 -96 318 C-100 330 -110 330 -115 318 C-136 276 -153 218 -153 146 C-151 66 -133 -4 -116 -58Z';
D.openMolarPulp='M'+VOID.map(p=>p.map(v=>+v.toFixed(1)).join(' ')).join(' L')+'Z';
// the empty, shaped space: the far wall of the access in cool shadow, an enamel rim at the top, clean pale canal walls. No brown.
const voidSheet=()=>free(S,[-70,-284,140,318],c=>{hole(c,[VOID],{color:'#d9d2c2',to:'#9fb0c8',depth:10,rough:0,sh:.6,paint:q=>{q.fillStyle='rgba(250,247,238,.85)';q.beginPath();q.moveTo(-58,-272);q.lineTo(72,-266);q.lineTo(71,-214);q.quadraticCurveTo(8,-236,-57.5,-224);q.fill();q.strokeStyle='rgba(150,126,84,.45)';q.lineWidth=2;q.beginPath();q.moveTo(71,-214);q.quadraticCurveTo(8,-236,-57.5,-224);q.stroke();
   const g=q.createLinearGradient(0,-230,0,-40);g.addColorStop(0,'rgba(84,110,160,0)');g.addColorStop(1,'rgba(70,96,150,.42)');q.fillStyle=g;q.fillRect(-70,-230,150,190);q.fillStyle='rgba(74,100,152,.5)';q.fillRect(-140,-47,290,380);
   // the floor: a lit lip between the two funnels
   q.strokeStyle='rgba(255,250,236,.8)';q.lineWidth=3;q.lineCap='round';q.beginPath();q.moveTo(-18,-48);q.quadraticCurveTo(5,-55,28,-48);q.stroke()}})},{lift:0,shadow:0,res:1.6});
const PULP=svg(D.openMolarPulp),APEX=[[-106,338],[118,336]],CLEAN='#a9b9cf',NECRO='#5a3a1c';
const bubS=()=>bubS.c||(bubS.c=stamp(48,48,2,c=>{c.strokeStyle='#ffffff';c.lineWidth=3;c.globalAlpha=.85;c.beginPath();c.arc(0,0,18,0,7);c.stroke();c.lineWidth=5;c.beginPath();c.arc(0,0,11,3.5,4.6);c.stroke()}));
// saline in the canals. m = level (0 dry, 1 up into the access); fresh saline keeps rising while run is on
const saline=(cold,run=[1e9,1e9])=>S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<=.005)return;const F=cold?COLD:ROOM,top=lerp(312,-222,m);c.save();trace(c,PULP);c.clip();const g=c.createLinearGradient(-120,0,125,0);g.addColorStop(0,F[2]);g.addColorStop(.3,F[1]);g.addColorStop(.5,F[0]);g.addColorStop(.72,F[1]);g.addColorStop(1,F[2]);c.fillStyle=g;c.fillRect(-160,top,320,540);
  const h=c.createLinearGradient(0,-200,0,310);h.addColorStop(0,'rgba(255,255,255,.25)');h.addColorStop(1,cold?'rgba(16,80,150,.3)':'rgba(70,100,120,.22)');c.fillStyle=h;c.fillRect(-160,top,320,540);
  // a cold highlight down the middle of each canal
  c.lineCap='round';for(const q of CAN){c.strokeStyle=cold?'rgba(244,253,255,.8)':'rgba(255,255,255,.7)';c.lineWidth=3.2;c.beginPath();let on=false;for(const[y,x,w]of q){if(y<top+8)continue;on?c.lineTo(x-w*.38,y):c.moveTo(x-w*.38,y);on=true}c.stroke()}
  const go=ease(t,run[0],.3)*(1-ease(t,run[1],.4));if(go>0)for(let i=0;i<22;i++){const r=rng(i*13+5),a=r(),b=r(),z=r(),u=((t*.9*(.7+a*.6))+b)%1,sd=i%2?1:-1,y=lerp(290,-200,u),k=clamp((y+46)/250),x=sd<0?lerp(-42,-109,k):lerp(52,117,k);if(y<top+10)continue;put(c,bubS(),x+(a-.5)*lerp(90,9,Math.min(1,k*3)),y,.13+.19*z,0,go*Math.sin(Math.PI*u))}
  c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;c.beginPath();c.ellipse(6,top+3,64,5,0,0,7);if(m>.72)c.stroke();c.strokeStyle='rgba(8,30,70,.32)';c.lineWidth=5;trace(c,PULP);c.stroke();c.restore()},{m:0});
// rubber dam: the sheet behind, and its front edge stretched across at clamp level, in front of the gum
const damSheet=()=>free(S,[-900,-760,900,60],c=>{const g=c.createRadialGradient(0,-160,60,0,-120,820);g.addColorStop(0,'#5f9bea');g.addColorStop(.4,'#336bc0');g.addColorStop(1,'#122c66');c.fillStyle=g;c.fillRect(-900,-760,1800,820);const r=rng(12);for(let i=0;i<13;i++){const a=(-172+i*13.6+(r()-.5)*5)*R,u=[Math.cos(a),Math.sin(a)],n=[-u[1],u[0]],r0=150,w=92+r()*46,k=.7+r()*.6,p=[],q=[];for(let j=0;j<=10;j++){const f=j/10,d=lerp(r0,980,f),h=(26+w*Math.pow(f,.8))*.5,b=Math.sin(f*2.4+i)*8;p.push([u[0]*d+n[0]*(b+h),-66+u[1]*d+n[1]*(b+h)]);q.push([u[0]*d+n[0]*(b-h),-66+u[1]*d+n[1]*(b-h)])}cut(c,[p.concat(q.reverse())],{color:'#4f8be0',to:'#1e4694',lift:6*k,rough:.2,rim:1.2,a:.75})}},{lift:0,shadow:0,res:.9});
const gy=X=>-34-150*Math.pow(Math.abs(((X/2400+.5)%1+1)%1-.5)*2,3.2);
// the dam's front edge: a band of sheet pulled tight from the neck of the tooth out to both sides, with stretch folds running to the clamp
const damEdge=()=>free(S,[-1010,-120,1010,24],c=>{for(const d of[-1,1]){const X=[];for(let x=112;x<=1000;x+=8)X.push(x);const up=x=>-66-10*Math.exp(-(((x-112)/60)**2))+(x-112)*.012,dn=x=>gy(x)+24+6*Math.exp(-(((x-112)/40)**2));
  cut(c,[[...X.map(x=>[d*x,up(x)]),...X.slice().reverse().map(x=>[d*x,dn(x)])]],{color:'#6aa3f0',to:'#1f4c9c',lift:0,th:3,rough:.2,paint:q=>{for(let i=0;i<5;i++)line(q,[[d*122,-58+i*6],[d*(300+i*90),up(300)+6+i*7],[d*1000,up(1000)+8+i*6]],{color:i%2?'#163f8c':'#a9cdff',w:2.2,a:.3})}});line(c,X.map(x=>[d*x,up(x)+3]),{color:'#d9e9ff',w:3,a:.85})}},{lift:10,res:1.2});
// the clamp: bow over the distal side, both jaws gripping at the cervical line
const clampS=()=>free(S,[-300,-335,320,20],c=>{const st={color:'#eef4fc',to:'#6d84a8',rough:.15,th:3};cut(c,G.strip([[190,-70],[236,-104],[254,-184],[240,-268],[204,-330]],[26,34]),{...st,lift:10,paint:q=>line(q,[[186,-76],[230,-108],[247,-184],[233,-266],[198,-326]],{color:'#ffffff',w:5,a:.7})});for(const d of[-1,1]){cut(c,G.tf(svg('M112 -64 C140 -82 180 -98 222 -92 C250 -88 258 -72 246 -58 C232 -44 176 -44 138 -46 L114 -50Z'),{sx:d}),{...st,lift:12});hole(c,G.ellipse(d*206,-70,12,9),{color:'#17387c',depth:5,rough:0});line(c,[[d*124,-66],[d*166,-83],[d*224,-85]],{color:'#ffffff',w:3,a:.75})}},{lift:14,res:1.4});
// ---------- inflamed periapical tissue: an uneven pear of soft rose tissue that wraps the end of the root and runs up into a widened ligament. The bone edge is eaten in scallops. ----------
const lesShape=(seed,side)=>{const q=rng(seed),p1=q()*6,p2=q()*6,kr=side>0?1.16:.84,kl=side>0?.84:1.16,W=(y,k)=>{const h=-y,col=8+.3*Math.max(0,h)+lerp(24,9,clamp((h-6)/64)),body=y<76?70*Math.sqrt(Math.max(0,1-((y-20)/56)**2)):0;return Math.max(y<-4?col:0,body*k)*(1+.07*Math.sin(y/19+p2))+4.5*Math.abs(Math.sin(y/9.5+p1))},a=[],b=[];for(let y=-84;y<=76;y+=4){a.push([W(y,kr)+side*5,y]);b.push([-W(y+1.5,kl)+side*5,y])}return[[...a,...b.reverse()]]};
const lesion=(x,y,{side=1,seed=3,k=1,rot=0,res=2.4}={})=>{const sh=lesShape(seed,side),g=S.group({x,y,s:k,rot}),q=rng(seed+40);
  const base=free(S,[-100,-92,100,86],c=>{hole(c,sh,{color:'#eeaeac',to:'#dc7f84',depth:5,rough:.5,sh:.5});cut(c,G.offset(sh,-11).map(p=>p.filter(([a,b])=>b>-58)),{color:'#e2868a',to:'#cf5f69',lift:2.5,th:0,rim:.5,rough:.5});for(let i=0;i<9;i++){const a=q()*6.28,r=30+q()*18,X=side*5+Math.cos(a)*r*1.1,Y=24+Math.sin(a)*r*.8;if(Math.abs(Y-32)<22&&Math.abs(X-side*9)<40)continue;dot(c,X,Y,4.6+q()*3.5,'#c95662',.45)}},{lift:0,shadow:0,res});
  const hot=free(S,[-80,-30,80,84],c=>{cut(c,G.blob(side*9,30,46,27,{seed:seed+2,amp:.3,lobes:6}),{color:'#d4444f',to:'#ae2a38',lift:3,th:0,rim:.5,rough:.6});cut(c,G.blob(side*24,36,20,13,{seed:seed+5,amp:.3,lobes:5}),{color:'#b82a3a',to:'#941f2e',lift:2,th:0,rim:.4,rough:.5})},{lift:0,shadow:0,res});
  g.add(base,hot);g.hot=hot;return g};
const sore=(jaw,k=1)=>{const out=APEX.map(([x,y],i)=>{const g=S.glow({x,y:y+16,r:150*k,color:'#ff5038',a:.55}),l=lesion(x,y,{side:1,seed:6+i*5,k:k*(i?.78:1.06),rot:i?-4:12});jaw.add(g,l);return{l,g}});return{hurt(t){for(const{l,g}of out){g.to(t,{a:.95},.16,'out').to(t+.18,{a:.55},.34,'io');l.hot.to(t,{s:1.14},.16,'out').to(t+.18,{s:1},.34,'io')}},calm(t,d=.9,a=.5,ga=.14){for(const{l,g}of out){g.to(t,{a:ga},d,'io');l.hot.to(t,{a},d,'io')}},out}};
const jawOf=(seed=4)=>{const j=K.jaw(S,{x:0,y:0,s:1,neighbours:false,gap:2400,seed,pulp:'pdl'});j.kids=j.kids.filter(k=>k!==j.parts.tooth);return j};
// the enamel cap: one clean sheet 2 mm thick over the cusps, thinning to nothing at the cement line, with a single inner ply and a gloss on the lit shoulder
const capSheet=()=>free(S,[-200,-316,204,-50],c=>{const o=svg(D.openMolar)[0],d=svg(D.openMolarDentin)[0];c.beginPath();c.rect(-210,-330,420,273);c.clip();cut(c,[o,d],{color:'#fffefa',to:'#e9dfc8',lift:0,th:0,rough:0,rim:0});cut(c,[G.offset([o],-9)[0],G.offset([d],9)[0]],{color:'#f6f0e2',to:'#e2d5b8',lift:2.4,th:0,rough:0,rim:.8});
  line(c,[[-181,-200],[-180,-232],[-168,-268],[-146,-292],[-124,-299]],{color:'#ffffff',w:5,a:.85});line(c,[[90,-277],[112,-289],[136,-289]],{color:'#ffffff',w:4,a:.7});
  line(c,d.filter(([x,y])=>y<-62&&(x<-58||x>71)&&x<0),{color:'#b08a4e',w:1.6,a:.55});line(c,d.filter(([x,y])=>y<-62&&x>71),{color:'#b08a4e',w:1.6,a:.55})},{lift:0,shadow:0,res:1.6});
const openTooth=(pulp=CLEAN)=>{const t=K.tooth(S,{kind:'openMolar',x:0,y:0,s:1,pulp});t.add(capSheet());t.kids.splice(2,0,t.kids.pop());if(pulp===CLEAN){t.kids=t.kids.filter(k=>k!==t.parts.pulp);t.add(voidSheet())}return t};
// the isolated molar in its bone. ill = inflamed root tips; necro = the canals start with dark necrotic content, cleared with rig.clear(t)
const rig=(x,y,s,{cold=true,run,seed=4,ill=true,necro=false,rim=true}={})=>{const g=S.group({x,y,s}),j=jawOf(seed),so=ill?sore(j):null,to=openTooth(),kids=[damSheet()];if(rim)kids.push(S.glow({x:-30,y:-210,r:330,color:'#8fd2ff',a:.3}));j.add(damEdge(),clampS(),to);
  if(necro){const d=free(S,[-70,-160,140,318],c=>{c.beginPath();c.rect(-80,-146,230,470);c.clip();hole(c,[VOID],{color:'#4a2f19',to:'#2a170c',depth:9,rough:0,paint:q=>{const r=rng(12);for(let i=0;i<260;i++){const x=-130+r()*270,y=-146+r()*460;q.fillStyle=r()>.6?'rgba(168,120,74,.45)':'rgba(96,58,40,.8)';q.beginPath();q.ellipse(x,y,1.2+r()*2.8,1+r()*1.8,r()*3,0,7);q.fill()}}})},{lift:0,shadow:0,res:1.6});to.add(d);g.clear=(t,dur=.6)=>d.to(t,{a:0},dur,'io')}const sal=saline(cold,run);g.add(...kids,j,sal);return Object.assign(g,{jaw:j,sore:so,sal,tooth:to})};
const ROT=15.3,TIP=[-106.5,190]; // the needle lies loose in the straight part of the mesial canal, short of the root tip
const pump=(n,t0,t1,x=TIP[0],y=TIP[1])=>{let i=0;for(let t=t0;t<t1;t+=.42,i++)n.to(t,i%2?{x,y}:{x:x+5.6,y:y-23},.4,'sine')};

// ---------- people: paper busts in three-quarter view. Real nose and eyelids, no cheek dots. Head centre at 0,0; head about 200 wide; chest to y 420 ----------
const SKC={light:['#f6d3b3','#dba983','#b57d5b'],tan:['#e3b188','#c18b60','#976644'],brown:['#b8805a','#966340','#6c432a'],deep:['#8d5d40','#6d452d','#4a2c1c']},HC={black:'#221e28',brown:'#5d3c24',grey:'#c3c6cf',red:'#a8542c',blond:'#dcb56a'};
const FACE='M-86 -30 C-92 -112 -44 -150 8 -150 C66 -150 100 -104 98 -40 C97 -4 92 30 80 62 C68 96 44 122 14 124 C-18 126 -52 100 -70 62 C-80 40 -85 4 -86 -30Z',TORSO='M-232 430 C-238 300 -212 222 -150 198 L-58 162 Q0 192 54 162 L146 198 C212 222 238 300 232 430Z';
const hairOf=(c,style,col,front)=>{const o={color:col,to:mix(col,'#05060c',.35),lift:4,th:2,rough:.3};
  if(!front){if(style==='long')cut(c,'M-108 -50 C-124 60 -128 150 -100 214 L104 214 C124 140 120 40 104 -56Z',o);if(style==='curly')cut(c,G.blob(4,-56,128,118,{seed:5,amp:.16,lobes:9}),o);if(style==='bun')cut(c,G.ellipse(-44,-166,40,36),o);return}
  if(style==='short')cut(c,'M-96 -14 C-110 -122 -50 -174 12 -172 C80 -170 114 -116 103 -40 C92 -86 58 -112 16 -108 C-32 -104 -70 -90 -82 -36 C-84 -28 -88 -16 -96 -14Z',o);
  else if(style==='long'||style==='bun')cut(c,'M-98 -6 C-112 -122 -50 -174 12 -172 C80 -170 116 -116 106 -30 C96 -82 70 -118 30 -124 C-14 -114 -62 -92 -80 -40 C-84 -28 -90 -10 -98 -6Z',o);
  else if(style==='curly')cut(c,G.blob(8,-118,104,58,{seed:8,amp:.2,lobes:8}),o);
  else if(style==='cap'){cut(c,'M-100 -30 C-114 -134 -52 -182 14 -180 C82 -178 118 -122 106 -46 C62 -74 -40 -72 -100 -30Z',{color:col,to:mix(col,'#0a1436',.4),lift:5,th:3,rough:.3});line(c,[[-98,-36],[-40,-64],[30,-72],[104,-52]],{color:'#ffffff',w:5,a:.35})}};
const features=(c,mood,sk,hc,eyes=true)=>{const[s0,s1,s2]=sk,p=mood==='pain';
  // nose: the far side falls into shade, a lit ridge down the bridge, one nostril
  c.fillStyle=s1;c.globalAlpha=.75;c.beginPath();c.moveTo(12,-12);c.quadraticCurveTo(30,22,38,40);c.quadraticCurveTo(40,54,22,56);c.quadraticCurveTo(10,56,4,48);c.quadraticCurveTo(14,20,12,-12);c.fill();c.globalAlpha=1;line(c,[[13,-8],[20,18],[27,38]],{color:'#fff6e8',w:4,a:.5});c.fillStyle=s2;c.beginPath();c.ellipse(15,51,6,3.4,.2,0,7);c.fill();
  if(eyes)for(const[x,w]of[[-34,20],[48,17]]){const y=-10;c.fillStyle='#fffdf8';c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y-(p?10:15),x+w,y);c.quadraticCurveTo(x,y+(p?8:11),x-w,y);c.fill();c.save();c.clip();dot(c,x+2.5,y-.5,8.4,'#3b2416');dot(c,x+2.5,y-.5,3.8,'#0c0a10');dot(c,x-.2,y-3.2,2,'#ffffff');c.fillStyle=s1;c.beginPath();c.ellipse(x,y-(p?8:12.5),w+2,p?7:6,0,0,7);c.fill();c.restore();c.strokeStyle=s2;c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(x-w-1,y);c.quadraticCurveTo(x,y-(p?6:13),x+w+1,y);c.stroke();c.strokeStyle=s1;c.lineWidth=2;c.beginPath();c.moveTo(x-w+3,y+(p?11:13));c.quadraticCurveTo(x,y+(p?14:17),x+w-3,y+(p?11:13));c.stroke()}
  if(eyes){c.strokeStyle=mix(hc,'#1b1418',.5);c.lineWidth=7;c.lineCap='round';c.beginPath();if(p){c.moveTo(-60,-34);c.quadraticCurveTo(-36,-46,-12,-31);c.moveTo(28,-31);c.quadraticCurveTo(50,-46,72,-34)}else{c.moveTo(-60,-38);c.quadraticCurveTo(-36,-50,-12,-41);c.moveTo(28,-41);c.quadraticCurveTo(50,-50,72,-38)}c.stroke();if(p){c.strokeStyle=s2;c.lineWidth=2.6;c.beginPath();c.moveTo(2,-34);c.lineTo(5,-22);c.moveTo(12,-36);c.lineTo(12,-24);c.stroke()}}
  // mouth
  c.lineCap='round';if(p){c.fillStyle='#7a2c2c';c.beginPath();c.moveTo(-14,90);c.quadraticCurveTo(12,76,40,88);c.quadraticCurveTo(12,92,-14,90);c.fill();c.strokeStyle='#8a3c34';c.lineWidth=4;c.beginPath();c.moveTo(-16,92);c.quadraticCurveTo(12,76,42,90);c.stroke()}else{c.fillStyle='#b5605a';c.beginPath();c.moveTo(-14,84);c.quadraticCurveTo(12,78,40,83);c.quadraticCurveTo(14,96,-14,84);c.fill();c.strokeStyle='#8a3c34';c.lineWidth=3;c.beginPath();c.moveTo(-16,84);c.quadraticCurveTo(12,87,42,83);c.stroke()}
  c.strokeStyle=s1;c.lineWidth=2.4;c.beginPath();c.moveTo(0,104);c.quadraticCurveTo(14,108,28,103);c.stroke()};
// role: 'patient' (bib) | 'operator' (cap, mask, loupes, scrubs). back = seen from behind. moods are drawn once each and cross-faded.
const bust=(x,y,s,{skin='light',hair='short',hairColor='brown',clothes='#4f8fd6',role='patient',cap='#3f6fd0',back=false,moods=['calm'],flip=false}={})=>{const sk=SKC[skin],hc=HC[hairColor]||hairColor,op=role==='operator',g=S.group({x,y,s,sx:flip?-1:1});
  const body=free(S,[-250,-200,250,436],c=>{hairOf(c,op?'':hair,hc,false);
    cut(c,TORSO,{color:clothes,to:mix(clothes,'#0b1638',.45),lift:6,th:4,rough:.4});
    cut(c,'M-50 78 L46 78 L56 176 Q0 204 -60 176Z',{color:sk[1],to:sk[2],lift:2,th:0,rough:.2});
    if(op&&!back){cut(c,'M-58 162 Q0 192 54 162 L8 262Z',{color:sk[1],to:sk[2],lift:0,th:0,rough:.1,rim:0});line(c,[[-60,164],[8,264],[56,164]],{color:mix(clothes,'#ffffff',.45),w:9,a:.9});cut(c,G.rrect(70,300,92,84,10),{color:mix(clothes,'#0b1638',.2),to:mix(clothes,'#0b1638',.5),lift:2,th:1,rough:.2})}
    else if(!op){cut(c,'M-104 196 Q0 236 104 196 L92 372 Q0 388 -92 372Z',{color:'#eef7ff',to:'#b9d6ee',lift:4,th:2,rough:.3,paint:q=>{for(let i=1;i<4;i++)line(q,[[-96,196+i*44],[0,214+i*44],[96,196+i*44]],{color:'#7fa6cf',w:2.4,a:.35})}});line(c,[[-104,198],[-84,150],[-56,124]],{color:'#e9c768',w:5});line(c,[[104,198],[84,150],[52,124]],{color:'#e9c768',w:5})}
    cut(c,G.ellipse(back?-92:-88,4,17,29),{color:sk[1],to:sk[2],lift:2,th:1,rough:.1});if(back)cut(c,G.ellipse(96,4,17,29),{color:sk[1],to:sk[2],lift:2,th:1,rough:.1});
    cut(c,FACE,{color:back?sk[1]:sk[0],to:back?sk[2]:sk[1],lift:5,th:3,rough:.2});
    if(back){cut(c,'M-100 30 C-116 -130 -52 -182 6 -180 C72 -178 118 -122 104 30 C60 62 -50 62 -100 30Z',{color:cap,to:mix(cap,'#0a1436',.45),lift:5,th:3,rough:.3});line(c,[[-96,34],[0,58],[100,34]],{color:'#ffffff',w:5,a:.3});line(c,[[-90,60],[-20,84],[4,70],[28,84],[92,60]],{color:'#cfe6f7',w:5,a:.9})}
    else{c.fillStyle=sk[1];c.globalAlpha=.55;c.beginPath();c.moveTo(-70,62);c.quadraticCurveTo(-20,128,14,124);c.quadraticCurveTo(-34,112,-56,50);c.fill();c.globalAlpha=1;hairOf(c,op?'cap':hair,op?cap:hc,true)}},{lift:16,res:1.5});
  g.add(body);g.moods={};
  if(!back)for(const m of moods){const f=free(S,[-110,-70,130,150],c=>{features(c,m,sk,hc,true);
     if(op){cut(c,'M-80 2 C-40 -20 56 -22 94 -4 L86 66 C72 110 42 132 12 132 C-24 132 -58 104 -72 60Z',{color:'#e2f1fb',to:'#9cc4e6',lift:3,th:2,rough:.2,paint:q=>{for(const yy of[36,66,96])line(q,[[-70,yy],[10,yy+10],[88,yy-2]],{color:'#5d8fc2',w:2.6,a:.4});line(q,[[14,2],[26,26]],{color:'#ffffff',w:5,a:.6})}});line(c,[[-80,6],[-98,-4]],{color:'#e2f1fb',w:4});
       // loupes: a dark frame, two small telescopes
       line(c,[[-98,-16],[-62,-18],[84,-18],[98,-14]],{color:'#141c33',w:7});for(const[lx,r]of[[-34,23],[50,21]]){cut(c,G.ellipse(lx,-10,r,r),{color:'#2a3555',to:'#0e1428',lift:4,th:3,rough:0});cut(c,G.ellipse(lx+3,-7,r-7,r-7),{color:'#6fa8e6',to:'#1c3f86',lift:0,th:0,rough:0,rim:0});dot(c,lx-3,-14,4.5,'#ffffff',.85)}}},{lift:0,shadow:0,res:1.8});g.add(f);g.moods[m]=f;if(m!==moods[0])f.set(-9,{a:0})}
  g.mood=(t,m,d=.18)=>{for(const k in g.moods)g.moods[k].to(t,{a:k===m?1:0},d);return g};
  // a hand to the sore cheek (patients): forearm from below, palm and fingers against the jaw
  g.hand=()=>{const h=free(S,[10,-20,210,440],c=>{cut(c,G.strip([[150,430],[140,300],[112,170]],[78,60]),{color:clothes,to:mix(clothes,'#0b1638',.45),lift:6,th:3,rough:.3});cut(c,G.strip([[116,190],[100,120],[86,76]],[54,58]),{color:sk[0],to:sk[1],lift:4,th:2,rough:.2});for(let i=0;i<4;i++)cut(c,G.tf(G.rrect(-10,-34,20,68,10),{x:62+i*17,y:34+Math.abs(i-1.5)*7,rot:-12+i*7}),{color:sk[0],to:sk[1],lift:3,th:1.6,rough:.1});cut(c,G.tf(G.rrect(-10,-26,20,52,10),{x:118,y:74,rot:40}),{color:sk[0],to:sk[1],lift:3,th:1.6,rough:.1})},{lift:12,res:1.5});g.add(h);return h};
  return g};
// the dental chair behind a bust (same coordinates): backrest, headrest on its post, armrest, and the operating light on its arm
const dchair=(x,y,s,{lamp=1}={})=>free(S,[-330,-330,330,440],c=>{cut(c,G.rrect(-262,150,524,330,96),{color:'#3f69b8',to:'#182c62',lift:0,th:8,rough:.4,paint:q=>{line(q,[[-200,206],[-212,430]],{color:'#0c1634',w:4,a:.35});line(q,[[200,206],[212,430]],{color:'#0c1634',w:4,a:.35});line(q,[[-250,170],[0,152],[250,170]],{color:'#e9c768',w:4,a:.8})}});
  cut(c,G.rect(-26,96,52,80),{color:'#dbe7f7',to:'#7f94b8',cyl:'x',lift:3,rough:.1});cut(c,G.rrect(-142,-118,284,226,74),{color:'#5285d6',to:'#213d7c',lift:8,th:7,rough:.4,paint:q=>line(q,[[-120,-70],[-128,60]],{color:'#bcd6ff',w:6,a:.35})});
  cut(c,G.rrect(lamp*178,318,150,44,20),{color:'#2c4c92',to:'#101f4a',lift:8,th:5,rough:.3});
  cut(c,G.strip([[lamp*330,-250],[lamp*250,-300],[lamp*196,-236]],[16,16]),{color:'#eef4fc',to:'#6d84a8',lift:6,th:3,rough:.1});cut(c,G.tf(G.ellipse(0,0,74,36),{x:lamp*176,y:-212,rot:lamp*-24}),{color:'#dfe9f7',to:'#7388ac',lift:8,th:4,rough:.1});cut(c,G.tf(G.ellipse(0,0,52,22),{x:lamp*172,y:-204,rot:lamp*-24}),{color:'#fff6cf',to:'#f2c95a',lift:0,th:0,rough:0,rim:0})},{x,y,s,lift:18,res:1.1});
// a small head for counting patients: 8 skins and hair colours, 6 cuts, 6 shirts, picked so that no two neighbours match
const MSK=['#f3cfae','#b8805a','#e0ae84','#8d5d40'],MHC=['#221e28','#5d3c24','#c3c6cf','#a8542c','#dcb56a'],MSH=['#5a8fd0','#d9a24a','#3f9aa8','#7a8fd8','#d07a5a','#7a6ab0'];
const miniHead=k=>stamp(120,124,2,c=>{const sk=MSK[(k*3+(k>>2))%4],hc=MHC[(k*2+(k>>2)*3)%5],st=(k*5+(k>>2)*2)%6,sh=MSH[(k+(k>>2)*4)%6];
  if(st===1||st===4)cut(c,st===1?'M-36 -22 C-42 20 -42 40 -32 52 L32 52 C42 40 42 20 36 -22Z':G.blob(0,-12,42,40,{seed:k+2,amp:.14,lobes:8}),{color:hc,lift:2,th:1,rough:.2});
  cut(c,'M-52 62 C-52 34 -34 26 -14 22 L14 22 C34 26 52 34 52 62Z',{color:sh,to:mix(sh,'#0b1638',.4),lift:3,th:2,rough:.2});cut(c,G.rrect(-10,8,20,22,6),{color:mix(sk,'#40200f',.25),lift:0,th:0,rough:0,rim:0});cut(c,G.ellipse(0,-12,27,31),{color:sk,to:mix(sk,'#40200f',.22),lift:3,th:1.6,rough:.1});
  const hs=['M-29 -10 C-34 -40 -14 -47 2 -47 C22 -46 33 -34 29 -8 C24 -24 14 -32 0 -31 C-14 -30 -24 -24 -29 -10Z','M-30 -4 C-36 -40 -14 -48 2 -48 C24 -47 35 -32 30 -2 C26 -26 16 -34 4 -36 C-10 -30 -24 -22 -30 -4Z','M-29 -14 C-32 -40 -14 -46 2 -46 C22 -45 32 -36 29 -14 C16 -26 -14 -26 -29 -14Z','M-30 -8 C-36 -42 -12 -48 4 -48 C24 -46 34 -32 30 -10 C22 -30 6 -38 -8 -34 C-20 -30 -27 -20 -30 -8Z',null,'M-28 -18 C-30 -40 -14 -45 2 -45 C20 -44 30 -36 28 -18 C14 -28 -14 -28 -28 -18Z'][st];
  if(hs)cut(c,hs,{color:hc,to:mix(hc,'#05060c',.3),lift:2,th:1,rough:.2});else cut(c,G.blob(1,-34,31,17,{seed:k+9,amp:.2,lobes:7}),{color:hc,lift:2,th:1,rough:.2});if(st===5)cut(c,G.ellipse(-2,-50,13,11),{color:hc,lift:2,th:1,rough:.1});
  for(const ex of[-10,10]){dot(c,ex,-11,3,'#2a1a14')}line(c,[[1,-8],[3,-1],[-1,0]],{color:mix(sk,'#40200f',.45),w:2.2});line(c,[[-7,8],[0,10],[7,8]],{color:'#8a3c34',w:2.4})});

// ---------- the 0 to 10 pain line: U px = 1 point ----------
const painLine=(x,y,U=60)=>free(S,[x-40,y-46,x+10*U+44,y+78],c=>{cut(c,G.rrect(x-30,y-40,10*U+60,112,16),{color:'#fffaf0',to:'#e2d5b8',lift:0,th:4,rough:.4});hole(c,G.rrect(x,y-14,10*U,28,5),{color:'#c9d4e6',to:'#aebcd4',depth:3,rough:0});for(let i=0;i<=10;i++)line(c,[[x+i*U,y-(i%5?20:28)],[x+i*U,y+(i%5?20:26)]],{color:'#14213f',w:i%5?2.6:4.4,a:.9});for(const i of[0,5,10])txt(c,String(i),x+i*U+(i===10?-8:0),y+61,36,{color:'#14213f',w:800})},{lift:14,res:1.3});
const fillBar=(x,y,cols,U=60)=>S.dyn((c,t,n)=>{const v=n.get('m',t);if(v<=0)return;const g=c.createLinearGradient(0,y-14,0,y+14);g.addColorStop(0,cols[0]);g.addColorStop(1,cols[1]);c.fillStyle=g;c.beginPath();c.roundRect(x,y-14,v*U,28,4);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.fillRect(x+2,y-11,Math.max(0,v*U-4),5);c.strokeStyle=cols[2];c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(x+v*U,y-34);c.lineTo(x+v*U,y+30);c.stroke()},{m:0});
const goldBar=()=>free(S,[528,400,552,1540],c=>cut(c,G.rect(534,400,12,1140),{color:'gold',to:'gold2',lift:6,th:3,rough:.4}),{lift:12,res:.9});

// ==================== b1: the last rinse. A cold syringe empties into the canals of an isolated molar; the red at the root tips settles, not to nothing ====================
{const sa=at('b1','saline'),ez=at('b1','ease'),pn=at('b1','pain'),ab=at('b1','about');
 const r=rig(318,962,.95,{run:[-1,B.b1.t1+1]}),sy=syringe(true,{n:246,arcs:[[620,23.7],[120,64]],x:TIP[0],y:TIP[1],rot:ROT,bs:1.1});r.add(sy);r.sal.set(-1,{m:.62}).to(.1,{m:1},1.2,'out');
 sy.press(-.2,.12,.4).press(.4,.5,1.9).press(2.4,.72,1.8);
 r.sore.hurt(sa-.1);r.sore.calm(ez-.05,.95);S.sfx(.1,'drop',.6).sfx(ez,'drop',.6);
 const day=lab('About 1 day',806,1128,66,'room');day.from(ab-.05,{s:.3,rot:-8,a:0},.42,'back');S.sfx(ab,'tap',.7);
 scene(-1,0,0,r,day);S.cam.to(-.5,{s:1.045,y:6},.01).to(0,{s:1,y:0},2.4,'io')}

// ==================== b2: the trial. All 302 molars, half to each rinse; then one from each side, necrotic and painful, gets its final rinse ====================
{const lg=at('b2','large'),rz=at('b2','randomized'),pa=at('b2','painful'),ne=at('b2','necrotic'),rn=at('b2','rinse'),ic=at('b2','ice-cold'),rm=at('b2','room'),t0=B.b2.t0-.16;
 const spot=(i,k)=>[i*520+56+(k%13)*34.2+18,800+Math.floor(k/13)*42];
 const tray=free(S,[-160,420,1240,1520],c=>{for(const i of[0,1]){const x=36+i*520;cut(c,G.rrect(x-9,752,506,560,28),{color:'gold',to:'gold2',lift:12,th:5,rough:.4});cut(c,G.rrect(x,761,488,542,22),{color:'#22417f',to:'#12224c',lift:3,rough:.4});for(let j=0;j<12;j++)line(c,[[x+14,823+j*42],[x+474,823+j*42]],{color:'#7fa6e6',w:2,a:.22})}},{lift:0,shadow:0,res:1});
 const mini=stamp(64,84,2.2,c=>{const TO='M-23 -10 C-27 4 -26 18 -18 31 C-14 37 -10 34 -9 27 C-7 16 -5 9 0 8 C5 9 7 16 9 27 C10 34 14 37 18 31 C26 18 27 4 23 -10Z',CR='M-23 -6 C-31 -18 -27 -31 -16 -31 C-8 -31 -6 -26 0 -26 C6 -26 8 -31 16 -31 C27 -31 31 -18 23 -6 C12 0 -12 0 -23 -6Z';cut(c,TO,{color:'#f3e2b4',to:'#c5a768',lift:4,rough:.2,th:2});cut(c,CR,{color:'#fffef6',to:'#efe3bd',lift:2.4,rough:.2,th:1});line(c,[[-17,-24],[-20,-17],[-18,-11]],{color:'#ffffff',w:3,a:.8})});
 const deal=[],q=rng(9),left=[151,151];for(let i=0;i<302;i++){const s=q()*(left[0]+left[1])<left[0]?0:1;deal.push({s,k:151-left[s]--,j:q()})}
 const teeth=S.dyn((c,t)=>{deal.forEach((d,i)=>{const u=clamp((t-(t0+.3+i*.0022))/.34),e=E.out(u);if(u<=0)return;const[X,Y]=spot(d.s,d.k);put(c,mini,lerp(540,X,e),lerp(690,Y,e)-Math.sin(u*Math.PI)*30,.55,(1-e)*(d.s?1.4:-1.4))})},{});
 const nb=S.text('302',{x:404,y:672,size:136,color:'yellow',lift:12}),nl=S.text('molars',{x:664,y:684,size:78,color:'cream',lift:8});nb.from(lg-.05,{s:.4,a:0},.4,'back');nl.from(lg+.1,{x:'+=80',a:0},.35,'soft');
 scene(t0,1160,0,wall(2),tray,teeth,nb,nl);S.sfx(rz,'whoosh',.5);
 // one molar from each group: dark necrotic content first, cleared as the needle goes in
 const t1=pa-.42,mk=(cx,cold)=>{const T=rn-.62+(cold?0:.12),g=rig(cx,1010,.8,{cold,run:[cold?ic:rm,B.b2.t1+1],seed:cold?4:9,necro:true}),sy=syringe(cold,{n:520,x:TIP[0]+169,y:TIP[1]-617,rot:ROT,label:false});g.add(sy);sy.to(T,{x:TIP[0],y:TIP[1]},.55,'soft').press(cold?ic:rm,.75,1.3);g.clear(T+.3,.7);g.sal.to((cold?ic:rm)+.02,{m:1},.8,'out');g.sore.hurt(pa);g.sore.hurt(pa+.6);g.sy=sy;return g};
 const a=mk(250,true),b=mk(772,false),wa=win(G.rect(-200,400,736,1200),{},a),wb=win(G.rect(544,400,800,1200),{},b),bar=goldBar();
 const la=lab('Ice-cold',400,700,50,'cold'),lb=lab('Room temp',930,700,42,'room'),nec=lab('Necrotic pulp',540,1272,42,'cream');
 la.from(ic-.08,{s:.3,a:0,rot:-8},.38,'back');lb.from(rm-.08,{s:.3,a:0,rot:8},.38,'back');nec.from(ne-.05,{s:.3,a:0},.36,'back');nec.exit(rn-.2,{s:.6,a:0},.25);S.sfx(pa,'pop',.6).sfx(ne,'tap',.5).sfx(rn-.4,'slide',.5).sfx(ic,'drop',.8).sfx(rm,'drop',.8);
 scene(t1,0,1100,wa,wb,bar,la,lb,nec);S.cam.to(t1,{s:1.02},1).to(ic,{s:1},1)}

// ==================== b3: six hours later. One patient from each group in the chair; under each the 0 to 10 pain line, filled to the trial's average: 3.33 and 0.47 ====================
{const t0=B.b3.t0-.2,th=at('b3','three'),te=at('b3','ten'),rm=at('b3','room'),wi=at('b3','With'),ic=at('b3','ice-cold'),sa=at('b3','saline,'),ha=at('b3','half'),pn=at('b3','pain'),av=at('b3','averaged'),U3=44,red=['#ff7a5c','#c42a32','#8a1420'];
 const half=(x0,cold,look)=>{const g=S.group({}),cx=x0+166,y=838,k=.74,p=bust(cx,y,k,{...look,moods:cold?['calm']:['calm','pain']}),X=x0+50,yl=1236;
   const sore_=S.glow({x:cx+58*k,y:y+74*k,r:84,color:cold?'#7fd0ff':'#ff5038',a:0,blend:'source-over'}),bar=fillBar(X,yl,red,U3),num=S.counter({x:x0+404,y:880,size:150,color:cold?'#a9e2ff':'yellow',dp:1,from:0,lift:12}),tag=lab(cold?'Ice-cold':'Room temp',x0+396,720,cold?50:44,cold?'cold':'room'),ap=S.text('Average pain',{x:x0+398,y:988,size:38,color:'cream',lift:5});
   g.add(dchair(cx,y,k,{lamp:cold?-1:1}),p,sore_,painLine(X,yl,U3),bar,num,ap,tag);return Object.assign(g,{p,bar,num,tag,sore:sore_})};
 const Rm=half(540,false,{skin:'light',hair:'short',hairColor:'grey',clothes:'#7a6ab8'}),Ic=half(0,true,{skin:'brown',hair:'long',hairColor:'black',clothes:'#4f8fd6'}),bar=goldBar(),hd=Rm.p.hand();
 // the room-temperature half stands alone in the middle first, then makes room as the ice-cold half slides in on "With"
 Rm.set(-1,{x:-270}).to(wi-.14,{x:0},.46,'io');Ic.from(wi-.08,{x:-640},.5,'soft');bar.from(wi+.05,{y:'+=1000'},.4,'soft');
 hd.from(pn-.05,{y:'+=260',a:0},.42,'back');Rm.p.mood(pn,'pain');Rm.sore.to(pn,{a:.5},.3).to(th,{a:.8},.2).to(th+.3,{a:.4},.5).to(te,{a:.8},.2).to(te+.3,{a:.4},.5).to(rm+.2,{a:.75},.2).to(rm+.5,{a:.4},.5);Rm.p.to(th,{rot:-3},.25,'io').to(te+.2,{rot:0},.5,'io');
 Rm.num.from(av,{a:0},.2);Rm.num.to(av+.05,{v:3.3},th-av+.2,'out');Rm.bar.to(av+.05,{m:3.33},th-av+.2,'out');Rm.num.to(th+.25,{s:1.1},.14,'out').to(th+.4,{s:1},.35,'io').to(te,{s:1.06},.14,'out').to(te+.16,{s:1},.3,'io');
 Rm.tag.from(rm-.06,{s:.3,a:0,rot:8},.38,'back');Ic.tag.from(ic-.06,{s:.3,a:0,rot:-8},.38,'back');Ic.sore.to(sa,{a:.5},.4).to(sa+.6,{a:.28},.6);Ic.p.to(sa,{rot:2},.3,'io').to(ha,{rot:0},.4,'io');
 Ic.num.from(ha-.35,{a:0},.2);Ic.num.to(ha-.3,{v:.5},.42,'out');Ic.bar.to(ha-.3,{m:.47},.42,'out');Ic.num.to(ha+.15,{s:1.1},.14,'out').to(ha+.3,{s:1},.35,'io');
 S.sfx(th,'thud',.7).sfx(ha,'tap',.8).sfx(wi-.1,'slide',.6).sfx(rm,'tap',.5).sfx(pn,'pop',.5);
 scene(t0,1160,0,wall(5),Rm,Ic,bar);S.cam.to(t0,{s:1},.5)}

// ==================== b4: the operator holds the cold syringe and can see it. In the second trial a colleague delivers the rinse and the operator is blinded. 16 patients against 16 ====================
{const t0=B.b4.t0-.22,op=at('b4','operator'),kn=at('b4','knew'),co=at('b4','cold.'),sm=at('b4','small'),pf=at('b4','painful'),pu=at('b4','pulpitis'),hi=at('b4','hid'),fo=at('b4','found'),no=at('b4','clear');
 const lk={skin:'tan',clothes:'#3f74d4',role:'operator',cap:'#2f5fc8'},GL={color:'#93def0',to:'#3a9cc0',lift:4,th:2,rough:.2},OP=S.group({x:318,y:850,s:1.24}),o=bust(0,0,1,lk),ob=bust(0,0,1,{...lk,back:true});ob.set(-1,{a:0});
 // the frosted syringe lies in his gloved hand, label level and readable: he can see which rinse it is
 const s1=syringe(true,{n:70,x:-172,y:292,rot:90,lw:344}),glove=free(S,[120,200,330,400],c=>{cut(c,G.rrect(136,318,180,70,30),{...GL,color:'#7ad0e6'});for(let i=0;i<4;i++)cut(c,G.rrect(146+i*40,210-(i%3?5:0),35,70,16),GL)},{lift:8,res:1.4}),thumb=free(S,[100,330,190,400],c=>cut(c,G.tf(G.rrect(-17,-38,34,76,17),{x:146,y:364,rot:-58}),GL),{lift:6,res:1.4}),held=S.group({});held.add(glove,s1,thumb);
 OP.add(ob,o,held);OP.from(t0+.1,{y:'+=120'},.5,'soft').to(sm-.34,{x:178,y:900,s:.85},.5,'io');s1.press(sm-.34,.55,.5);o.to(op,{rot:-2},.3,'io').to(kn,{rot:3},.3,'io').to(co+.3,{rot:0},.4,'io');held.to(kn-.05,{y:-16},.2,'out').to(kn+.2,{y:0},.3,'io').to(co-.08,{y:-14},.18,'out').to(co+.3,{y:0},.4,'io');
 // the room-temperature syringe waits on a tray beside him
 const s2=syringe(false,{n:60,x:640,y:986,rot:90,s:.8,lw:352}),trayS=free(S,[596,1000,1090,1076],c=>{cut(c,G.rrect(606,1022,480,38,12),{color:'#dfe9f7',to:'#6d84a8',lift:6,th:5,rough:.2});cut(c,G.rrect(600,1010,492,18,9),{color:'#f6faff',to:'#93aad0',lift:3,th:2,rough:.2});line(c,[[614,1018],[1080,1018]],{color:'#ffffff',w:3,a:.7})},{lift:14,res:1.2}),tr=S.group({});tr.add(trayS,s2);tr.from(t0+.35,{x:'+=560'},.5,'soft').exit(sm+.2,{x:'+=560'},.4);
 S.sfx(kn,'tap',.5).sfx(co,'tap',.7);
 // the tooth of the second trial, in its own panel: painful pulpitis, a vital inflamed pulp. For the rinse it is isolated and opened.
 const PX=560,PW=488,tx=716,ty=1014,B0=hi-.56,jw=K.jaw(S,{x:tx,y:ty,s:.8,neighbours:false,gap:2400,seed:9,pulp:'red'}),hot=S.glow({x:tx,y:ty-80,r:230,color:'#ff5038',a:.4}),R2=rig(tx,ty,.8,{cold:true,run:[hi,B.b4.t1+1],seed:9,ill:false,rim:false});R2.from(B0,{a:0},.26);hot.to(pf,{a:1},.2,'out').to(pf+.25,{a:.45},.4,'io').to(pu,{a:.9},.2,'out').to(pu+.2,{a:.5},.3,'io').to(B0,{a:0},.3);jw.hide(B0+.3);
 // a colleague from outside the study, in another cap, steps in from the right and delivers the rinse
 const sy2=syringe(true,{n:246,arcs:[[620,23.7],[120,64]],x:TIP[0],y:TIP[1],rot:ROT,bs:.62,label:false});R2.add(sy2);sy2.from(B0+.12,{x:'+=420',y:'-=120',a:0},.4,'soft').press(hi-.05,.7,1.2);R2.sal.to(hi,{m:1},.8,'out');
 const col=S.group({x:972,y:1086,s:.62}),cb=bust(0,0,1,{skin:'brown',clothes:'#2f9aa6',role:'operator',cap:'#22b0a8',flip:true}),arm=free(S,[-40,-520,260,340],c=>{cut(c,G.strip([[176,330],[160,60],[78,-330]],[84,58]),{color:'#2f9aa6',to:'#16525e',lift:6,th:3,rough:.3});cut(c,G.strip([[92,-270],[70,-370],[52,-430]],[60,70]),GL);cut(c,G.tf(G.rrect(-52,-40,104,80,34),{x:44,y:-462,rot:13}),GL);for(let i=0;i<4;i++)cut(c,G.tf(G.rrect(-13,-44,26,88,13),{x:6+i*27,y:-470+i*6,rot:13}),GL)},{lift:10,res:1.4});col.add(cb,arm);col.from(B0+.06,{x:'+=420'},.42,'soft');
 const panel=S.group({});panel.add(win(G.rrect(PX,636,PW,686,26),{},free(S,[PX-10,620,PX+PW+10,1340],c=>{const g=c.createLinearGradient(0,620,0,1340);g.addColorStop(0,'#3a69bb');g.addColorStop(1,'#142857');c.fillStyle=g;c.fillRect(PX-10,620,PW+20,720)},{lift:0,shadow:0,res:.6}),jw,hot,R2,col),frameOf(PX,636,PW,686,26));panel.from(sm-.12,{x:'+=560'},.5,'back');
 const pl=lab('Painful pulpitis',PX+PW/2,694,42,'red');pl.from(pf-.06,{s:.3,a:0},.36,'back').exit(B0,{a:0},.2);S.sfx(sm,'slide',.5).sfx(pf,'pop',.6);
 // the operator turns his back behind a screen: he cannot see which rinse it is
 held.exit(B0,{x:'+=460',a:0},.32);o.exit(B0+.2,{a:0},.16);ob.to(B0+.16,{a:1},.16);
 const scr=free(S,[410,640,560,1420],c=>{cut(c,G.rrect(432,652,104,800,20),{color:'#2c519c',to:'#0f1d47',lift:10,th:8,rough:.4,paint:q=>{for(let i=0;i<7;i++)line(q,[[442,700+i*104],[526,694+i*104]],{color:'#0a1536',w:3,a:.4});line(q,[[444,664],[444,1420]],{color:'#9fc0f5',w:6,a:.35})}});for(const yy of[652,668])cut(c,G.rect(432,yy+2,104,8),{color:'gold',to:'gold2',lift:2,rough:.2})},{lift:26,res:1}),bl=lab('Operator blinded',226,1276,40,'navy');
 scr.from(B0+.12,{y:'+=860'},.4,'back');bl.from(hi-.1,{s:.3,a:0,rot:-5},.36,'back');S.sfx(B0+.2,'slide',.8).sfx(hi,'thud',.7);
 scene(t0,-1160,0,wall(7,{ly:820}),OP,tr,scr,panel,pl,bl);
 // the 32 patients, 16 in each group
 const cards=free(S,[0,620,1080,1250],c=>{for(const i of[0,1]){const x=32+i*516;cut(c,G.rrect(x,636,500,596,32),{color:'gold',to:'gold2',lift:12,th:6,rough:.4});cut(c,G.rrect(x+9,645,482,578,25),{color:'#26478d',to:'#122350',lift:3,rough:.4})}},{lift:14,res:1});
 const ts=fo-.12;let HS=null;const folk=S.dyn((c,t)=>{HS=HS||[...Array(32)].map((_,i)=>miniHead(i+(i>15?3:0)));for(let i=0;i<32;i++){const g=i<16?0:1,k=i%16,u=ease(t,ts+.1+k*.012,.28,'back');if(u<=0)continue;put(c,HS[i],32+g*516+85+(k%4)*110,826+Math.floor(k/4)*106+(1-u)*40,.86,0,clamp(u*2))}},{});
 const l1=lab('Ice-cold',190,704,46,'cold'),l2=lab('Room temp',716,704,42,'room'),n1=S.text('16',{x:420,y:702,size:112,color:'#a9e2ff',lift:9}),n2=S.text('16',{x:954,y:702,size:112,color:'yellow',lift:9}),v=lab('No clear difference',540,1284,52,'cream');v.from(no-.06,{s:.3,a:0,rot:-4},.42,'back');S.sfx(no,'thud',.8);
 scene(ts,0,1100,wall(8),cards,folk,l1,l2,n1,n2,v)}

// ==================== b5: nine trials pooled. Every card is one trial: a cold-rinsed root pair beside a room-temperature one. The average gap is one point out of ten the next day ====================
{const t0=B.b5.t0-.2,me=at('b5','meta-analysis'),si=at('b5','sits'),ab=at('b5','about'),on=at('b5','one'),ls=at('b5','less'),nx=at('b5','next'),lo=at('b5','low'),U5=94,X=70,yl=1246;
 // one root pair, cut off above the furcation, canals full of its rinse
 const roots=(c,x,y,k,room)=>{c.save();c.translate(x,y);c.scale(k,k);c.beginPath();c.rect(-190,-8,380,380);c.clip();cut(c,D.openMolar,{color:'#f6e3b6',to:'#c9a25c',lift:5,th:3,rough:0});cut(c,G.offset(svg(D.openMolarDentin),-16),{color:'#e9c98c',to:'#c79a52',lift:2,th:0,rough:0,rim:.6});c.lineCap='round';c.lineJoin='round';for(const[w,col]of room?[[30,'#7d8ea6'],[22,'#f7fafc']]:[[30,'#1c66b4'],[22,'#6cc8f6'],[7,'#eafaff']])for(const q of CAN){c.strokeStyle=col;c.lineWidth=w;c.beginPath();q.forEach(([yy,xx,hw],i)=>{const X=xx-(w===7?hw*.2:0);i?c.lineTo(X,Math.min(yy,300)):c.moveTo(X,yy-30)});c.stroke()}c.restore();line(c,[[x-190*k,y-8*k],[x+190*k,y-8*k]],{color:'#8d6a34',w:3,a:.6})};
 const CW=300,CH=138,card=()=>free(S,[-CW/2-6,-CH/2-6,CW/2+6,CH/2+10],c=>{cut(c,G.rrect(-CW/2,-CH/2,CW,CH,18),{color:'#2b4f9c',to:'#132555',lift:0,th:5,rough:.4,edge:'#c99a2e'});cut(c,G.add(G.rrect(-CW/2+5,-CH/2+5,CW-10,CH-10,14),G.rrect(-CW/2+9,-CH/2+9,CW-18,CH-18,11)),{color:'gold',to:'gold2',lift:1,th:0,rough:.1});
   for(const i of[0,1]){const x=i?72:-72,F=i?ROOM:COLD;cut(c,G.rrect(x-64,-CH/2+14,128,CH-28,12),{color:'#5d86cf',to:'#34579f',lift:0,th:0,rough:.1,rim:0});roots(c,x-2,-52,.31,i);cut(c,G.rrect(x-52,47,104,11,5),{color:i?'#f2c04a':'#7fd0f6',lift:1,th:0,rough:0})}},{lift:10,res:1.5});
 const cs=[...Array(9)].map((_,i)=>{const n=card(),q=rng(i+3),cx=228+(i%3)*312,cy=708+Math.floor(i/3)*150;n.set(-1,{x:cx,y:cy});n.from(t0+.4+i*.075,{x:i%2?1300:-220,y:640+q()*400,rot:(q()-.5)*60},.5,'soft').to(me-.02+i*.02,{y:cy-14},.16,'out').to(me+.16+i*.02,{y:cy},.3,'bounce');S.sfx(t0+.5+i*.075,'flip',.3);return n});
 // the pain line of the gap itself: only the difference is known, so the gold bar starts at zero difference
 const pl=painLine(X,yl,U5),bar=fillBar(X,yl,['#ffe08a','#d9961f','#7c4e08'],U5),row=S.group({});row.add(pl,bar);row.from(si-.1,{y:'+=260'},.45,'back');
 const nt=S.text('9 trials',{x:252,y:1138,size:110,color:'cream',lift:10}),n1=S.text('1 point',{x:690,y:1138,size:110,color:'yellow',lift:12}),sub=S.text('less\npain',{x:968,y:1138,size:46,color:'cream',lift:7});
 nt.from(me-.08,{s:.4,a:0},.4,'back');n1.from(on-.08,{s:.4,a:0},.4,'back');sub.from(ls-.05,{x:'+=80',a:0},.35,'soft');bar.to(on,{m:1.08},.6,'back');
 const d=lab('Next day',452,yl-8,34,'navy'),w=lab('Low certainty',794,yl-10,44,'cream');d.from(nx-.06,{s:.3,a:0},.36,'back');w.from(lo-.08,{s:.3,a:0,rot:5},.4,'back');bar.to(lo,{a:.55},.3).to(lo+.3,{a:.85},.4);S.sfx(me,'thud',.6).sfx(si,'slide',.5).sfx(on,'tap',.8).sfx(nx,'tap',.5).sfx(lo,'tap',.6);
 scene(t0,1160,0,wall(11),cs,row,nt,n1,sub,d,w)}

// ==================== b6: the diagnosis. Percussion with the mirror handle hurts on the left, not on the right; then the same cold rinse at the root tips of each ====================
{const t0=B.b6.t0-.22,di=at('b6','Diagnosis'),ma=at('b6','matter'),re=at('b6','review'),le=at('b6','less'),sy=at('b6','symptomatic'),ap=at('b6','periodontitis'),bu=at('b6','but'),nt=at('b6','not'),nr=at('b6','normal'),zt=at('b6','2022')+.12,S0=.6,Y0=1076,ow=zt-.36;
 const side=(cx,ill)=>{const x0=ill?232:700,g=S.group({x:x0,y:Y0,s:S0}),j=K.jaw(S,{x:0,y:0,s:1,neighbours:false,gap:2400,seed:ill?4:9,pulp:ill?'pdl':'pulp'}),so=ill?sore(j):null,op=openTooth(),de=damEdge(),cl=clampS();
  // the access is cut and the canals cleaned and shaped before the rinse: the opened tooth wipes in from the crown down
  for(const k of op.kids){k.o.dir='down';k.set(-1,{wipe:0}).to(ow,{wipe:1},.36,'io')}for(const k of[de,cl])k.from(ow+.1,{a:0},.25);j.add(de,cl,op);j.parts.tooth.hide(ow+.34);
  const sal=saline(true,[ill?re+.5:nt-.6,B.b6.t1+1]),nd=syringe(true,{n:760,x:TIP[0],y:TIP[1]-700,rot:ROT,label:false});nd.set(-1,{a:0}).set(zt+.5,{a:1});const T=ill?re+.22:bu-.35;nd.to(T,{x:TIP[0],y:TIP[1]},.45,'soft').press(T+.4,.8,1.6);pump(nd,T+.5,B.b7.t0);sal.to(T+.38,{m:1},.8,'out');
  const wl=free(S,[-1000,-1300,1000,200],c=>{const q=c.createLinearGradient(0,-760,0,60);q.addColorStop(0,'#13244f');q.addColorStop(1,'#3a69bb');c.fillStyle=q;c.fillRect(-1010,-1310,2020,1520)},{lift:0,shadow:0,res:.6});g.add(wl,j,sal,nd);g.to(zt,{x:cx,s:1.5,y:618},.7,'io');return Object.assign(g,{so,j,x0})};
 const L=side(266,true),Rr=side(814,false);
 // the whole mouth mirror, held by the head, taps the cusp with the butt of its handle
 const tap=(tx,t,dir)=>{const bx=tx+dir*-58*S0,by=Y0-296*S0,g=S.group({x:bx,y:by,rot:dir*56}),m=K.mirror(S,{x:-27*.86,y:-640*.86,s:.86,z:0});g.add(m);const P=d=>({x:bx+dir*d*.83,y:by-d*.56});g.set(-1,P(700)).to(t-.34,P(64),.22,'out').to(t-.09,P(0),.09,'in').to(t,{...P(-5),sy:.975},.034,'lin').to(t+.034,{...P(0),sy:1},.034,'lin').to(t+.07,P(46),.13,'out').to(t+.2,P(0),.09,'in').to(t+.29,{...P(-5),sy:.975},.034,'lin').to(t+.324,{...P(0),sy:1},.034,'lin').to(t+.36,P(60),.1,'out').to(t+.46,P(760),.24,'in');
   // impact mark at the cusp
   const st=free(S,[-46,-46,46,46],c=>{for(let i=0;i<7;i++){const a=(-200+i*36)*R;cut(c,[[[Math.cos(a)*18,Math.sin(a)*18],[Math.cos(a+.12)*40,Math.sin(a+.12)*40],[Math.cos(a-.12)*40,Math.sin(a-.12)*40]]],{color:'#fff3cf',to:'#f2c95a',lift:2,th:0,rough:0})}},{x:bx,y:by-4,lift:4,res:1.6});st.set(-1,{a:0});for(const u of[t,t+.29])st.to(u,{a:1,s:.6},.01).to(u+.02,{s:1.15},.12,'out').to(u+.14,{a:0},.12);S.sfx(t,'tap',.8).sfx(t+.29,'tap',.8);g.hide(t+.72);return[g,st]};
 const t1=di+.22,t2=ma+.08,h1=tap(L.x0,t1,1),h2=tap(Rr.x0,t2,-1);L.so.hurt(t1);L.so.hurt(t1+.29);
 const pn=lab('Pain',436,940,56,'red'),np=lab('No pain',944,940,44,'cream');pn.from(t1,{s:.4,a:0},.3,'back').exit(zt,{a:0},.2);np.from(t2+.06,{s:.4,a:0},.3,'back').exit(zt,{a:0},.2);
 const l1=lab('Symptomatic\napical periodontitis',270,1262,42,'cream',{w:470}),l2=lab('Normal\nperiapical tissue',812,1262,42,'cream',{w:430});l1.from(sy-.06,{y:'+=180',a:0},.42,'back');l2.from(nr-.06,{y:'+=180',a:0},.42,'back');
 const v1=lab('Less pain',384,700,54,'cold'),v2=lab('No clear\ndifference',912,712,44,'cream');v1.from(le-.06,{s:.3,a:0,rot:-6},.4,'back');v2.from(nt+.1,{s:.3,a:0,rot:6},.4,'back');L.so.calm(le-.1,1);S.sfx(le,'tap',.7).sfx(nt+.15,'tap',.7).sfx(sy,'slide',.4).sfx(nr,'slide',.4).sfx(zt,'whoosh',.6).sfx(re+.4,'drop',.6).sfx(bu,'drop',.6).sfx(ow,'snip',.5);
 scene(t0,0,1100,win(G.rect(-200,400,736,1200),{},L),win(G.rect(544,400,800,1200),{},Rr),h1,h2,goldBar(),pn,np,l1,l2,v1,v2)}

// ==================== b7: the two patients and their root tips. The first day the room-temperature side is redder and sorer; by day two or three you cannot tell them apart ====================
{const t0=B.b7.t0-.24,an=at('b7','any'),fa=at('b7','fade'),da=at('b7','day'),tw=at('b7','two');
 const half=(x0,cold,look)=>{const cx=x0+178,y=846,k=.66,p=bust(cx,y,k,{...look,moods:cold?['calm']:['pain','calm']}),ch=dchair(cx,y,k,{lamp:cold?-1:1});
   // the root tips of that patient's tooth, in a window under the chair
   const WX=x0+30,WY=1090,WW=480,WH=226,g=S.group({x:x0+270-6*1.15,y:WY+WH/2-268*1.15,s:1.15}),j=jawOf(cold?4:9),so=sore(j);j.add(openTooth());const sal=saline(cold);sal.set(-1,{m:1});g.add(j,sal);
   return{p,so,sal,parts:[ch,p,win(G.rrect(WX,WY,WW,WH,22),{},g),frameOf(WX,WY,WW,WH,22),lab(cold?'Ice-cold':'Room temp',x0+396,cold?930:934,cold?48:40,cold?'cold':'room')]}};
 const A=half(0,true,{skin:'brown',hair:'long',hairColor:'black',clothes:'#4f8fd6'}),Bm=half(540,false,{skin:'light',hair:'short',hairColor:'grey',clothes:'#7a6ab8'}),hd=Bm.p.hand();
 // 6 to 24 h: the cold side is calmer. Then both settle to the same.
 A.so.calm(-1,.01,.3,.08);Bm.so.calm(-1,.01,1,.6);Bm.so.hurt(an);Bm.so.hurt(an+.5);Bm.so.calm(fa-.05,.6,.45,.12);for(const h of[A,Bm])h.sal.to(fa,{a:0},.6,'io');
 hd.set(-1,{a:1}).to(an,{y:-8},.2,'out').to(an+.3,{y:0},.3,'io').exit(fa+.05,{y:'+=240',a:0},.45);Bm.p.mood(fa+.2,'calm',.25);Bm.p.to(an,{rot:-4},.3,'io').to(fa+.2,{rot:0},.5,'io');A.p.to(an+.1,{rot:2},.4,'io').to(fa+.3,{rot:0},.4,'io');
 const d1=lab('6 to 24 h',540,690,70,'navy'),d2=lab('48 to 72 h',540,690,70,'navy');d1.from(t0+.42,{s:.4,a:0},.36,'back').to(da-.2,{fold:88},.16,'in').hide(da-.04);d2.from(da-.04,{fold:-88},.24,'back').to(tw,{s:1.1},.14,'out').to(tw+.15,{s:1},.35,'io');
 S.sfx(da,'flip',.8).sfx(fa,'drop',.4).sfx(an,'pop',.4);
 scene(t0,1160,0,wall(14,{ly:900}),A.parts,Bm.parts,hd,d1,d2)}

// ==================== b8: healing is read at the root tip and on the follow-up film. That film does not exist yet for either rinse ====================
{const t0=B.b8.t0-.22,ch=at('b8','changes'),pe=at('b8','periapical'),he=at('b8','healing'),st=at('b8','still'),un=at('b8','untested');
 // the root tip, close: gutta-percha to just short of the foramen, a thin line of sealer on both walls, a real constriction, and an uneven lesion much wider than the apex
 const W=h=>h<70?Math.sqrt(Math.max(0,1-((70-h)/70)**2))*(70+h*.36)*.93+2:70+h*.36,CWd=h=>h>110?10.5+(h-110)*.062:h>84?8.5:5.2,rootP=[],dn=[],cn=[],gp=[];for(let h=520;h>=0;h-=6){rootP.push([W(h),-h]);if(h>=14)dn.push([Math.max(4,W(h)-14-Math.min(10,h*.02)),-h+ (h<70?8:0)]);cn.push([CWd(h),-h])}for(let h=520;h>=96;h-=6)gp.push([CWd(h)-4.5,-h]);const sym=a=>[[...a,...a.slice().reverse().map(([x,y])=>[-x,y])]];
 const ag=S.group({x:540,y:1000,rot:-7,px:0,py:0,s:1.12}),bone=K.boneBlock(S,{x:0,y:-60,s:1.34,w:1100,h:760,seed:3,cell:96,cortex:false,marrow:false}),mar=free(S,[-760,-600,760,460],c=>{const g=c.createRadialGradient(0,0,80,0,0,820);g.addColorStop(0,'#8a4a2c');g.addColorStop(1,'#3c1d14');c.fillStyle=g;c.fillRect(-760,-600,1520,1060)},{lift:0,shadow:0,res:.4}),les=lesion(0,-4,{side:-1,seed:17,k:2.7,rot:6,res:1}),gl=S.glow({x:-10,y:60,r:420,color:'#ff5038',a:.35});
 const root=free(S,[-270,-530,270,14],c=>{
   c.save();c.lineJoin='round';c.strokeStyle='#d98f92';c.lineWidth=34;trace(c,sym(rootP));c.stroke();c.strokeStyle='#eeb4b0';c.lineWidth=26;c.stroke();c.strokeStyle='rgba(255,236,226,.7)';c.lineWidth=5;c.stroke();c.restore();
   cut(c,sym(rootP),{color:'#dcbb80',to:'#b88d50',lift:6,th:3,rough:0});cut(c,sym(dn),{color:'#f4dca6',to:'#dcb26a',lift:2.5,th:0,rough:0,rim:.8});cut(c,G.offset(sym(dn),-26),{color:'#ecca88',to:'#cf9f56',lift:2.5,th:0,rough:0,rim:.8});cut(c,G.offset(sym(dn),-58).map(p=>p.filter(([x,y])=>y<-70)),{color:'#e2b872',to:'#c28e48',lift:2.5,th:0,rough:0,rim:.8});
   hole(c,sym(cn.filter(([x,y])=>y<=-84)),{color:'#fff6de',to:'#f0deb0',depth:5,rough:0});cut(c,sym(cn.filter(([x,y])=>y>=-90&&y<=-10)),{color:'#f6e8c2',to:'#e6cf98',lift:0,th:0,rough:0,rim:0});
   cut(c,sym(gp),{color:'#f79a4a',to:'#d9621e',lift:2,th:0,rough:0,rim:.7,paint:q=>{line(q,[[-CWd(500)*.35,-516],[-2,-110]],{color:'#ffd3a0',w:5,a:.7})}})},{lift:10,res:1.3});
 ag.add(mar,bone,gl,les,root);ag.from(t0,{s:1.2},1.4,'io');gl.to(ch,{a:.6},.25).to(ch+.3,{a:.35},.4);
 const g1l=lab('Gutta-percha',300,720,40,'room'),g2l=lab('Lesion',800,1236,46,'red');g1l.from(t0+.5,{s:.3,a:0},.34,'back');g2l.from(ch-.05,{s:.3,a:0},.34,'back');
 scene(t0,0,1100,wall(3),ag,g1l,g2l);
 const t1=pe-.12,g1=S.group({x:284,y:1010}),fj=K.jaw(S,{x:0,y:-16,s:.70,neighbours:true,gap:398,seed:7,pulp:'#ffffff'});
 const dark=free(S,[-205,246,-5,446],c=>{const g=c.createRadialGradient(-105,346,10,-105,346,92);g.addColorStop(0,'#0a1020');g.addColorStop(.72,'#0f1830');g.addColorStop(1,'rgba(15,24,48,0)');c.fillStyle=g;c.fillRect(-205,246,200,200)},{lift:0,shadow:0,res:1.2});fj.add(dark);fj.kids.splice(1,0,fj.kids.pop());
 const tone=S.dyn(c=>{c.globalCompositeOperation='color';c.fillStyle='#7388a8';c.fillRect(-230,-300,460,600);c.globalCompositeOperation='multiply';c.fillStyle='#8fa6cb';c.fillRect(-230,-300,460,600);c.globalCompositeOperation='source-over';c.translate(0,-16);c.scale(.7,.7);const v=c.createLinearGradient(0,-150,0,310);v.addColorStop(0,'#ffffff');v.addColorStop(1,'#dfe9f7');c.fillStyle=v;trace(c,D.lowerMolarPulp);c.fill()},{}),air=free(S,[-230,-300,230,300],c=>{c.fillStyle='#070d1c';c.fillRect(-240,-310,480,620)},{lift:0,shadow:0,res:.5});
 g1.add(free(S,[-226,-292,226,298],c=>cut(c,G.rrect(-218,-284,436,568,26),{color:'#f4f8fd',to:'#b4c4dc',lift:0,th:6,rough:.2}),{lift:20,res:1}),win(G.rrect(-202,-268,404,536,16),{},air,fj,tone));
 const box=free(S,[-160,420,1240,1520],c=>{cut(c,G.rrect(26,634,1028,684,34),{color:'gold',to:'gold2',lift:12,th:6,rough:.4});cut(c,G.rrect(36,644,1008,664,27),{color:'#bfe0fb',to:'#5f9ddb',lift:3,rough:.3,paint:q=>{const g=q.createRadialGradient(540,960,60,540,960,620);g.addColorStop(0,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,600,1080,740)}})},{lift:0,shadow:0,res:1});
 const slot=S.dyn((c,t,n)=>{const k=ease(t,he-.1,.5,'out');c.save();c.globalAlpha*=k;c.setLineDash([30,20]);c.lineDashOffset=-t*26;c.lineCap='round';c.fillStyle='rgba(20,44,100,.22)';c.beginPath();c.roundRect(586,734,424,552,24);c.fill();for(const[d,k2,w]of[[4,'rgba(8,20,60,.3)',9],[0,'#173a7e',8]]){c.strokeStyle=k2;c.lineWidth=w;c.beginPath();c.roundRect(586,734+d,424,552,24);c.stroke()}c.restore()},{});
 const l1=lab('At treatment',284,688,46,'navy'),l2=lab('Healed?',798,688,46,'navy'),v=lab('Not\ntested',798,1010,96,'cream');l2.from(he-.05,{s:.4,a:0},.36,'back');v.from(un-.08,{s:1.9,a:0,rot:-14},.32,'in').to(un+.24,{rot:-5},.3,'back');S.sfx(he,'tap',.5).sfx(un+.2,'thud',.9);
 scene(t1,1160,0,wall(16),box,slot,g1,l1,l2,v)}

// ==================== b9: chairside. The isolated molar gets its cold final rinse; the patient whose tooth already hurts; the usual pain control beside it ====================
{const t0=B.b9.t0-.24,co=at('b9','cold'),ri=at('b9','rinse'),al=at('b9','already'),us=at('b9','usual'),pc=at('b9','pain'),END=B.b9.t1-.1;
 const r=rig(668,986,.92,{run:[co,pc+.7],seed:4}),sy=syringe(true,{n:246,arcs:[[620,23.7],[120,64]],x:TIP[0],y:TIP[1],rot:ROT,bs:.9,label:false});r.add(sy);sy.from(co-.4,{x:'+=560',y:'-=200',a:0},.5,'soft').press(ri,.8,2.6);r.sal.to(ri-.05,{m:1},.9,'out');r.sore.hurt(al);r.sore.calm(pc,.7);
 // inset, top left: the patient whose tooth already hurts
 const p=bust(196,800,.56,{skin:'light',hair:'short',hairColor:'grey',clothes:'#7a6ab8',moods:['pain']}),hd=p.hand(),ch=dchair(196,800,.56,{lamp:-1}),ache=S.glow({x:230,y:842,r:70,color:'#ff5038',a:.5,blend:'source-over'});ache.to(al,{a:.95},.2).to(al+.3,{a:.55},.4);p.to(al,{rot:-4},.25,'io').to(al+.5,{rot:0},.4,'io');
 const wp=win(G.rrect(30,636,340,330,28),{},free(S,[20,620,382,980],c=>{const g=c.createLinearGradient(0,620,0,980);g.addColorStop(0,'#3a69bb');g.addColorStop(1,'#16295c');c.fillStyle=g;c.fillRect(20,620,362,360)},{lift:0,shadow:0,res:.8}),ch,p,ache);
 // inset, bottom left: the usual pain control, a bottle and a blister strip of plain white tablets
 const low=free(S,[14,976,386,1330],c=>{cut(c,G.rrect(21,985,358,336,34),{color:'gold',to:'gold2',lift:8,th:4,rough:.4});cut(c,G.rrect(30,994,340,318,27),{color:'#3a69bb',to:'#162c60',lift:3,rough:.3});
   // bottle
   cut(c,G.rrect(62,1070,124,176,22),{color:'#ffffff',to:'#c9d6ea',lift:8,th:4,rough:.2,paint:q=>{cut(q,G.rect(62,1118,124,84),{color:'#22417f',to:'#12224c',lift:0,th:0,rough:0,rim:0});txt(q,'PAIN',124,1154,30,{color:'#fff3cf',w:800});txt(q,'RELIEF',124,1188,27,{color:'#fff3cf',w:800});line(q,[[76,1082],[76,1236]],{color:'#ffffff',w:6,a:.7})}});cut(c,G.rrect(80,1040,88,22,6),{color:'#e8eef8',to:'#aebbd2',lift:3,th:2,rough:.1});cut(c,G.rrect(72,1012,104,40,10),{color:'gold',to:'gold2',lift:6,th:4,rough:.2,paint:q=>{for(let i=0;i<8;i++)line(q,[[80+i*13,1016],[80+i*13,1048]],{color:'#8f5c12',w:2,a:.4})}});
   // blister strip: 2 x 4 plain white tablets
   cut(c,G.rrect(206,1024,146,224,14),{color:'#eef3fa',to:'#8da0bf',lift:7,th:3,rough:.2,paint:q=>foil(q,206,1024,146,224,{a:.6})});for(let i=0;i<8;i++){const x=246+(i%2)*66,y=1058+Math.floor(i/2)*52;cut(c,G.ellipse(x,y,23,19),{color:'#ffffff',to:'#d5deeb',lift:4,th:3,rough:0});line(c,[[x-14,y],[x+14,y]],{color:'#9fb0c8',w:2.4,a:.7});line(c,[[x-12,y-10],[x+2,y-13]],{color:'#ffffff',w:3,a:.9})}},{lift:10,res:1.3});
 S.sfx(co,'slide',.5).sfx(ri,'drop',.8).sfx(al,'pop',.6).sfx(us,'tap',.6);
 const l1=lab('Already hurts',200,936,40,'red'),l2=lab('Cold\nfinal rinse',928,884,48,'cold'),l3=lab('Usual pain control',200,1286,34,'room',{w:330});l1.from(al-.06,{s:.3,a:0,rot:-6},.38,'back');l2.from(ri-.06,{s:.3,a:0,rot:6},.38,'back');l3.from(us-.06,{s:.3,a:0},.38,'back');
 scene(t0,0,1100,r,wp,frameOf(30,636,340,330,28),low,l1,l2,l3)}

S.coverAt=B.b1.t1-1.35;S.coverCam={s:1.1,x:60,y:60};
};
