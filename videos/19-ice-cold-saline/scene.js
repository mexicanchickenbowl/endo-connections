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
// the syringe with its side-vented needle: tip at 0,0, needle straight up for n, then the barrel at angle ang. press = how far the plunger has gone (m 0-1)
const BL=430,BW=104;
const syringe=(cold,{n=500,ang=0,label=true,x=0,y=0,s=1,rot=0,wrap=false}={})=>{const g=S.group({x,y,s,rot}),in_=S.group({x:0,y:-n,rot:ang}),F=cold?COLD:ROOM,y0=-92,yT=y0-BL;
  const nd=free(S,[-12,-n-12,12,6],c=>{cut(c,G.rrect(-4.6,-n-8,9.2,n+8,4.6),{color:'#f7fbff',to:'#8596b0',lift:4,rough:0,th:1});line(c,[[-1.6,-n],[-1.6,-8]],{color:'#ffffff',w:2,a:.8});hole(c,G.rrect(-1,-34,5,20,2.4),{color:'#1d2a44',depth:1.4,rough:0})},{lift:5,res:1.7});
  const rod=free(S,[-70,yT-190,70,y0-BL+60],c=>{cut(c,G.rrect(-13,yT-176,26,200,6),{color:'#dbe7f7',to:'#8ea4c8',cyl:'x',lift:4,rough:.1});cut(c,G.rrect(-58,yT-188,116,26,11),{color:'#f3f8ff',to:'#93aad0',lift:5,th:4,rough:.2});cut(c,G.rrect(-BW/2+11,yT+16,BW-22,34,8),{color:'#34456a',to:'#17233f',lift:3,rough:.1})},{lift:8,res:1.4});
  const back=free(S,[-BW/2-6,yT-4,BW/2+6,y0+6],c=>{cut(c,G.rrect(-BW/2,yT,BW,BL,16),{color:'#c9dcf2',to:'#7f9cc8',lift:0,th:3,rough:.1});hole(c,G.rrect(-BW/2+9,yT+8,BW-18,BL-16,11),{color:'#41609a',to:'#2a4275',depth:5,rough:0})},{lift:18,res:1.3});
  const flu=S.dyn((c,t,q)=>{const m=q.get('m',t),top=yT+44+m*(BL-90);const h=c.createLinearGradient(-BW/2,0,BW/2,0);h.addColorStop(0,F[2]);h.addColorStop(.28,F[0]);h.addColorStop(.55,F[1]);h.addColorStop(1,F[2]);c.fillStyle=h;c.beginPath();c.roundRect(-BW/2+11,top,BW-22,y0-12-top,9);c.fill()},{m:0});
  const front=free(S,[-BW/2-34,yT-26,BW/2+34,y0+100],c=>{
    c.save();c.globalAlpha=.75;for(let i=0;i<15;i++){const yy=y0-34-i*26;if(yy<yT+20)break;line(c,[[BW/2-12,yy],[BW/2-(i%5?24:36),yy]],{color:'#12254c',w:3})}c.restore();
    line(c,[[-BW/2+20,yT+26],[-BW/2+20,y0-28]],{color:'#ffffff',w:7,a:.6});
    cut(c,G.rrect(-BW/2-26,yT-12,BW+52,20,9),{color:'#f3f8ff',to:'#93aad0',lift:6,th:3,rough:.2});
    cut(c,[[[-30,y0-4],[30,y0-4],[20,y0+34],[-20,y0+34]]],{color:'#dbe7f7',to:'#8ea4c8',lift:4,th:2,rough:.1});
    cut(c,[[[-24,y0+28],[24,y0+28],[13,y0+88],[5,y0+96],[-5,y0+96],[-13,y0+88]]],{color:cold?'#5aa9e4':'#f2c04a',to:cold?'#1f5da4':'#a86f12',lift:6,th:2,rough:.1});for(const u of[-12,0,12])line(c,[[u,y0+34],[u*.6,y0+78]],{color:cold?'#164680':'#7c4e08',w:2.4,a:.5});
    if(label){c.save();c.translate(-3,(yT+y0)/2+6);c.rotate(-Math.PI/2);const w=BL-104;cut(c,G.rrect(-w/2,-29,w,58,9),{color:cold?'#ffffff':'#fff0c4',to:cold?'#d3ecfa':'#efc566',lift:3,th:1.4,rough:.2});txt(c,cold?'ICE-COLD SALINE':'ROOM TEMP SALINE',0,13,38,{color:cold?'#0e2c5c':'#2d1c05',w:800,max:w-22});c.restore()}
    // frost on the cold glass: chunky ice, and beads of condensation
    if(cold){const q=rng(7);for(const[a,b,k]of[[y0-22,y0-58,7],[yT+20,yT+54,7]])for(let i=0;i<k;i++)lump(c,lerp(-BW/2+2,BW/2-2,(i+.5)/k)+(q()-.5)*8,lerp(a,b,q()),12+q()*9,i*7+Math.round(-a));for(let i=0;i<8;i++){const sd=i%2?1:-1;lump(c,sd*(BW/2-3),lerp(y0-80,yT+80,(i+.5)/8),9+q()*6,90+i)}for(let i=0;i<16;i++){const X=(q()-.5)*(BW-26),Y=lerp(y0-60,yT+60,q());if(Math.abs(X+3)<34)continue;dot(c,X+1,Y+2,4.5,'#1f5da4',.4);dot(c,X,Y,4.2,'#eaf8ff',.95)}}},{lift:6,res:1.5});
  in_.add(rod,back,flu,front);g.add(nd,in_);
  if(wrap){const w=free(S,[-BW/2-36,yT-20,BW/2+36,y0+116],c=>{cut(c,G.rrect(-BW/2-26,yT-10,BW+52,BL+118,18),{color:'#3a66b8',to:'#152a5e',lift:0,th:6,rough:.4,paint:q=>{for(let i=0;i<9;i++)line(q,[[-BW/2-26,yT+30+i*56],[BW/2+26,yT+26+i*56]],{color:'#0d1b42',w:2.4,a:.35});line(q,[[-BW/2-6,yT],[-BW/2-6,y0+90]],{color:'#a9c8f5',w:6,a:.4})}});for(const yy of[yT+14,y0+74])cut(c,G.rect(-BW/2-27,yy,BW+54,14),{color:'gold',to:'gold2',lift:3,rough:.2})},{lift:16,res:1.3});in_.add(w);g.wrap=w}
  g.press=(t,m,d=.8)=>{flu.to(t,{m},d,'io');rod.to(t,{y:m*(BL-90)},d,'io');return g};g.barrel=in_;return g};

// ---------- the isolated molar with open, shaped canals ----------
D.openMolar=D.lowerMolar.replace('C-34 -290 -14 -300 12 -300 C40 -298 54 -280 74 -264','C-62 -262 -66 -252 -67 -240 L-76 -120 L84 -120 L76 -240 C76 -252 76 -258 74 -264');
D.openMolarDentin='M-116 -58 C-134 -100 -156 -134 -154 -180 C-152 -218 -134 -240 -112 -244 C-94 -246 -80 -234 -68 -222 L-77 -112 L85 -112 L77 -222 C94 -236 114 -236 132 -230 C154 -222 158 -196 154 -170 C146 -130 132 -96 118 -58 C133 -4 151 66 153 146 C153 216 143 280 127 316 C121 328 112 328 108 316 C98 262 88 192 64 124 C50 82 28 46 0 41 C-28 46 -48 82 -60 124 C-80 192 -84 264 -96 318 C-100 330 -110 330 -115 318 C-136 276 -153 218 -153 146 C-151 66 -133 -4 -116 -58Z';
D.openMolarPulp='M-84 -74 L-80 -112 L-69 -232 L77 -232 L87 -112 L86 -72 C86 -50 98 -26 109 6 C122 58 133 110 134 164 C133 220 128 264 123 298 C120 304 113 304 110 298 C106 260 102 216 95 166 C89 112 78 62 63 14 C58 -10 50 -28 36 -34 C14 -42 -14 -42 -36 -34 C-50 -28 -58 -10 -63 14 C-79 62 -89 112 -92 166 C-95 220 -98 262 -101 298 C-104 304 -110 304 -113 298 C-119 264 -127 220 -128 164 C-127 110 -118 58 -107 6 C-97 -26 -84 -50 -84 -74Z';
const PULP=svg(D.openMolarPulp),TIPS=[[-105,352],[117,352]];
const bubS=()=>bubS.c||(bubS.c=stamp(48,48,2,c=>{c.strokeStyle='#ffffff';c.lineWidth=3;c.globalAlpha=.85;c.beginPath();c.arc(0,0,18,0,7);c.stroke();c.lineWidth=5;c.beginPath();c.arc(0,0,11,3.5,4.6);c.stroke()}));
// saline in the canals. m = level (0 dry, 1 up into the access); fresh saline keeps rising while run is on
const saline=(cold,run=[1e9,1e9])=>S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<=.005)return;const F=cold?COLD:ROOM,top=lerp(312,-196,m);c.save();trace(c,PULP);c.clip();const g=c.createLinearGradient(-120,0,125,0);g.addColorStop(0,F[2]);g.addColorStop(.3,F[1]);g.addColorStop(.5,F[0]);g.addColorStop(.72,F[1]);g.addColorStop(1,F[2]);c.fillStyle=g;c.fillRect(-160,top,320,540);
  const h=c.createLinearGradient(0,-200,0,310);h.addColorStop(0,'rgba(255,255,255,.25)');h.addColorStop(1,cold?'rgba(16,80,150,.35)':'rgba(70,100,120,.25)');c.fillStyle=h;c.fillRect(-160,top,320,540);
  const go=ease(t,run[0],.3)*(1-ease(t,run[1],.4));if(go>0)for(let i=0;i<22;i++){const r=rng(i*13+5),a=r(),b=r(),z=r(),u=((t*.9*(.7+a*.6))+b)%1,sd=i%2?1:-1,y=lerp(290,-170,u),k=clamp((y+40)/200),x=sd<0?lerp(-55,-110,k):lerp(58,117,k);if(y<top+10)continue;put(c,bubS(),x+(a-.5)*lerp(80,16,k),y,.14+.2*z,0,go*Math.sin(Math.PI*u))}
  c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;c.beginPath();c.ellipse(4,top+3,80,6,0,0,7);if(m>.7)c.stroke();c.strokeStyle='rgba(8,30,70,.4)';c.lineWidth=8;trace(c,PULP);c.stroke();c.restore()},{m:0});
// folds of rubber dam, pulled in to the neck of the tooth
const damSheet=()=>free(S,[-900,-760,900,60],c=>{const g=c.createRadialGradient(0,-160,60,0,-120,820);g.addColorStop(0,'#5f9bea');g.addColorStop(.4,'#336bc0');g.addColorStop(1,'#122c66');c.fillStyle=g;c.fillRect(-900,-760,1800,820);const r=rng(12);for(let i=0;i<13;i++){const a=(-172+i*13.6+(r()-.5)*5)*R,u=[Math.cos(a),Math.sin(a)],n=[-u[1],u[0]],r0=150,w=92+r()*46,k=.7+r()*.6,p=[],q=[];for(let j=0;j<=10;j++){const f=j/10,d=lerp(r0,980,f),h=(26+w*Math.pow(f,.8))*.5,b=Math.sin(f*2.4+i)*8;p.push([u[0]*d+n[0]*(b+h),-66+u[1]*d+n[1]*(b+h)]);q.push([u[0]*d+n[0]*(b-h),-66+u[1]*d+n[1]*(b-h)])}cut(c,[p.concat(q.reverse())],{color:'#4f8be0',to:'#1e4694',lift:6*k,rough:.2,rim:1.2,a:.75})}},{lift:0,shadow:0,res:.9});
const clampS=()=>free(S,[-300,-335,320,20],c=>{const st={color:'#eef4fc',to:'#6d84a8',rough:.15,th:3};cut(c,G.strip([[196,-92],[236,-120],[252,-190],[238,-270],[204,-330]],[26,34]),{...st,lift:10,paint:q=>line(q,[[190,-96],[230,-124],[245,-190],[231,-268],[198,-326]],{color:'#ffffff',w:5,a:.7})});for(const d of[-1,1]){cut(c,G.tf(svg('M96 -92 C130 -104 178 -118 222 -112 C250 -108 258 -92 246 -78 C232 -62 176 -62 134 -62 L104 -58Z'),{sx:d}),{...st,lift:12});hole(c,G.ellipse(d*204,-90,12,9),{color:'#17387c',depth:5,rough:0});line(c,[[d*108,-86],[d*160,-103],[d*222,-105]],{color:'#ffffff',w:3,a:.75})}},{lift:14,res:1.4});
const gy=X=>-34-150*Math.pow(Math.abs(((X/2400+.5)%1+1)%1-.5)*2,3.2);
const damEdge=()=>free(S,[-1010,-200,1010,14],c=>{for(const d of[-1,1]){const X=[];for(let x=104;x<=1000;x+=8)X.push(x);const e=x=>18*Math.exp(-(((x-104)/22)**2));cut(c,[[...X.map(x=>[d*x,gy(x)-19+e(x)*.9]),...X.slice().reverse().map(x=>[d*x,gy(x)+7+e(x)])]],{color:'#79aef5',to:'#22509f',lift:0,th:3,rough:.2});line(c,X.map(x=>[d*x,gy(x)-14+e(x)*.9]),{color:'#d9e9ff',w:3,a:.85})}},{lift:12,res:1.2});
// inflamed tissue at the two root tips, set into the bone behind the roots
const sore=(jaw,r=70)=>{const out=TIPS.map(([x,y],i)=>{const l=K.lesion(S,{x,y,r,seed:6+i}),g=S.glow({x,y,r:r*2.7,color:'#ff5038',a:.6});for(const k of[g,l]){jaw.add(k);jaw.kids.splice(1,0,jaw.kids.pop())}return{l,g}});return{hurt(t){for(const{l,g}of out){g.to(t,{a:1},.16,'out').to(t+.18,{a:.6},.34,'io');l.to(t,{s:1.12},.16,'out').to(t+.18,{s:1},.34,'io')}},calm(t,d=.9,s=.76,a=.16){for(const{l,g}of out){g.to(t,{a},d,'io');l.to(t,{s},d,'io')}}}};
const jawOf=(seed=4)=>{const j=K.jaw(S,{x:0,y:0,s:1,neighbours:false,gap:2400,seed,pulp:'pdl'});j.kids=j.kids.filter(k=>k!==j.parts.tooth);return j};
const rig=(x,y,s,{cold=true,run,seed=4,r=70}={})=>{const g=S.group({x,y,s}),j=jawOf(seed),so=sore(j,r);j.add(damEdge(),K.tooth(S,{kind:'openMolar',x:0,y:0,s:1,pulp:'#5a3a1c'}));const sal=saline(cold,run);g.add(damSheet(),clampS(),j,sal);return Object.assign(g,{jaw:j,sore:so,sal})};
const ROT=7.6,TIP=[-109,206]; // the needle hangs loose in the mesial canal, short of the root tip
const pump=(n,t0,t1,x=TIP[0],y=TIP[1])=>{let i=0;for(let t=t0;t<t1;t+=.42,i++)n.to(t,i%2?{x,y}:{x:x+3.6,y:y-28},.4,'sine')};

// ---------- people ----------
const LOOK={a:{skin:'brown',hair:'long',hairColor:'black',clothes:'#4f8fd6'},b:{skin:'light',hair:'short',hairColor:'grey',clothes:'#7a6ab8'},c:{skin:'tan',hair:'bun',hairColor:'brown',clothes:'#3f9aa8'}};
const person=(k,x,y,s)=>K.person(S,{x,y,s,z:0,role:'patient',mood:'calm',pose:'rest',...LOOK[k]});
const mood=(p,t,m)=>{for(const k in p.parts.moods){const n=p.parts.moods[k];n.t0=-1e9;n.t1=1e9;if(t<0)n.k.a=[{t:-1e9,d:0,a:k===m?1:0,b:k===m?1:0,e:E.lin}];else n.set(t,{a:k===m?1:0})}};
const chair=(x,y,s=1)=>free(S,[-300,-760,300,40],c=>{cut(c,'M-150 -470 C-236 -440 -262 -300 -262 -60 L-262 60 L262 60 L262 -60 C262 -300 236 -440 150 -470 Q0 -500 -150 -470Z',{color:'#3a62ae',to:'#162650',lift:0,th:9,rough:.6});cut(c,G.rrect(-172,-742,344,250,74),{color:'#4d7ccc',to:'#1e3570',lift:14,th:9,rough:.5,paint:q=>{line(q,[[-150,-616],[150,-616]],{color:'#0c1530',w:4,a:.4})}})},{x,y,s,lift:20,res:.9});

// ---------- the 0 to 10 pain line, as the patients marked it: 60 px = 1 point ----------
const U=60,painLine=(x,y)=>free(S,[x-40,y-46,x+10*U+44,y+78],c=>{cut(c,G.rrect(x-30,y-40,10*U+60,112,16),{color:'#fffaf0',to:'#e2d5b8',lift:0,th:4,rough:.4});hole(c,G.rrect(x,y-14,10*U,28,5),{color:'#c9d4e6',to:'#aebcd4',depth:3,rough:0});for(let i=0;i<=10;i++)line(c,[[x+i*U,y-(i%5?20:28)],[x+i*U,y+(i%5?20:26)]],{color:'#14213f',w:i%5?2.6:4.4,a:.9});for(const i of[0,5,10])txt(c,String(i),x+i*U+(i===10?-8:0),y+61,36,{color:'#14213f',w:800})},{lift:14,res:1.3});
const fillBar=(x,y,cols)=>S.dyn((c,t,n)=>{const v=n.get('m',t);if(v<=0)return;const g=c.createLinearGradient(0,y-14,0,y+14);g.addColorStop(0,cols[0]);g.addColorStop(1,cols[1]);c.fillStyle=g;c.beginPath();c.roundRect(x,y-14,v*U,28,4);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.fillRect(x+2,y-11,Math.max(0,v*U-4),5);c.strokeStyle=cols[2];c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(x+v*U,y-34);c.lineTo(x+v*U,y+30);c.stroke()},{m:0});

// ==================== b1: the last rinse. A cold syringe empties into the canals of an isolated molar; the red at the root tips settles, not to nothing ====================
{const sa=at('b1','saline'),ez=at('b1','ease'),pn=at('b1','pain'),ab=at('b1','about');
 const r=rig(440,1000,.78,{run:[-1,B.b1.t1+1]}),sy=syringe(true,{n:592,ang:80,x:TIP[0],y:TIP[1],rot:ROT});r.add(sy);r.sal.set(-1,{m:.34}).to(.05,{m:1},1.1,'out');
 sy.press(-.2,.12,.4).press(.4,.5,1.9).press(2.4,.72,1.8);pump(sy,.15,B.b2.t0);
 r.sore.hurt(sa-.1);r.sore.calm(ez-.05,.95,.8,.18);S.sfx(.1,'drop',.6).sfx(ez,'drop',.6);
 const day=lab('About 1 day',842,1090,64,'room');day.from(ab-.05,{s:.3,rot:-8,a:0},.42,'back');S.sfx(ab,'tap',.7);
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
 // one molar from each group
 const t1=pa-.42,mk=(cx,cold,ny)=>{const g=rig(cx,1040,.72,{cold,run:[cold?ic:rm,B.b2.t1+1],seed:cold?4:9}),sy=syringe(cold,{n:500,x:TIP[0],y:TIP[1]-640,rot:ROT,label:false});g.add(sy);sy.to(rn-.62+(cold?0:.12),{x:TIP[0],y:TIP[1]},.55,'soft').press(cold?ic:rm,.75,1.3);g.sal.to((cold?ic:rm)+.02,{m:1},.8,'out');g.sore.hurt(pa);g.sore.hurt(pa+.6);g.sy=sy;return g};
 const a=mk(250,true),b=mk(772,false),wa=win(G.rect(-200,400,736,1200),{},a),wb=win(G.rect(544,400,800,1200),{},b),bar=free(S,[528,400,552,1540],c=>cut(c,G.rect(534,400,12,1140),{color:'gold',to:'gold2',lift:6,th:3,rough:.4}),{lift:12,res:.9});
 const la=lab('Ice-cold',392,706,48,'cold'),lb=lab('Room temp',926,706,40,'room'),nec=lab('Necrotic pulp',540,1262,50,'cream');
 la.from(ic-.08,{s:.3,a:0,rot:-8},.38,'back');lb.from(rm-.08,{s:.3,a:0,rot:8},.38,'back');nec.from(ne-.05,{y:'+=160',a:0},.4,'back');nec.exit(rn-.1,{y:'+=160',a:0},.3);S.sfx(pa,'pop',.6).sfx(ne,'tap',.5).sfx(rn-.4,'slide',.5).sfx(ic,'drop',.8).sfx(rm,'drop',.8);
 scene(t1,0,1100,wa,wb,bar,la,lb,nec);S.cam.to(t1,{s:1.02},1).to(ic,{s:1},1)}

// ==================== b3: six hours later both groups mark the 0 to 10 pain line. The marks stand at the trial's averages, 3.33 and 0.47 ====================
const row=(y,k,cold)=>{const h=336,p=person(k,190,y+h+112,.62),w=win(G.rrect(48,y+14,288,h-28,22),{},free(S,[40,y,344,y+h],c=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,cold?'#8cc3ee':'#7f9fe0');g.addColorStop(1,cold?'#3b73b8':'#33509c');c.fillStyle=g;c.fillRect(36,y-6,316,h+16)},{lift:0,shadow:0,res:.8}),p);
 const card=free(S,[10,y-14,1070,y+h+18],c=>{cut(c,G.rrect(26,y,1028,h,32),{color:'gold',to:'gold2',lift:0,th:6,rough:.4});cut(c,G.rrect(35,y+9,1010,h-18,25),{color:'#26478d',to:'#122350',lift:3,rough:.4})},{lift:18,res:1});return{p,parts:[card,w,frameOf(48,y+14,288,h-28,22)]}};
{const t0=B.b3.t0-.2,th=at('b3','three'),rm=at('b3','room'),wi=at('b3','With'),ha=at('b3','half'),pn=at('b3','pain'),av=at('b3','averaged');
 const A=row(632,'b',false),C=row(990,'a',true),X=392,y1=632+226,y2=990+226;
 const la=lab('Room temp',510,696,46,'room'),lc=lab('Ice-cold',484,1054,50,'cold'),b1=fillBar(X,y1,['#ff7a5c','#c42a32','#8a1420']),b2=fillBar(X,y2,['#ff7a5c','#c42a32','#8a1420']);
 const ap=[716,1074].map(y=>S.text('Average pain',{x:506,y:y+58,size:42,color:'cream',lift:5}));
 const n1=S.counter({x:832,y:716,size:152,color:'yellow',dp:1,from:0,lift:12}),n2=S.counter({x:832,y:1074,size:152,color:'#a9e2ff',dp:1,from:0,lift:12});
 n1.from(av,{a:0},.2);n1.to(av+.05,{v:3.3},th-av+.2,'out');b1.to(av+.05,{m:3.33},th-av+.2,'out');n1.to(th+.25,{s:1.1},.14,'out').to(th+.4,{s:1},.35,'io');
 n2.from(ha-.35,{a:0},.2);n2.to(ha-.3,{v:.5},.42,'out');b2.to(ha-.3,{m:.47},.42,'out');n2.to(ha+.15,{s:1.1},.14,'out').to(ha+.3,{s:1},.35,'io');
 mood(A.p,-1,'calm');mood(C.p,-1,'calm');mood(A.p,pn,'worried');A.p.pose(pn-.05,'cheek',.45,'back');A.p.nod(th,6,.3,'io').nod(th+.4,2,.4,'io');C.p.nod(wi+.2,-4,.4,'io').nod(ha+.1,0,.4,'io');
 la.from(t0+.5,{s:.3,a:0},.36,'back');lc.from(wi-.05,{s:.3,a:0},.36,'back');S.sfx(th,'thud',.7).sfx(ha,'tap',.8).sfx(wi,'tap',.5);
 scene(t0,1160,0,wall(5),A.parts,C.parts,painLine(X,y1),painLine(X,y2),b1,b2,la,lc,...ap,n1,n2);S.cam.to(t0,{s:1},.5)}

// ==================== b4: the operator can see which syringe is cold; the second trial covers both; 16 patients against 16 ====================
{const t0=B.b4.t0-.22,op=at('b4','operator'),kn=at('b4','knew'),co=at('b4','cold'),sm=at('b4','small'),pf=at('b4','painful'),hi=at('b4','hid'),fo=at('b4','found'),no=at('b4','clear');
 const o=K.person(S,{x:540,y:1392,s:1.12,z:0,role:'resident',skin:'tan',hair:'cap',mood:'calm',pose:'rest'});
 const s1=syringe(true,{n:130,x:150,y:1328,s:.94,wrap:true}),s2=syringe(false,{n:130,x:930,y:1328,s:.94,wrap:true});
 s1.to(co-.1,{s:1.02,y:1318},.2,'out').to(co+.35,{s:.94,y:1328},.4,'io');s1.from(t0+.3,{y:1900},.5,'back');s2.from(t0+.4,{y:1900},.5,'back');
 o.nod(op,-5,.3,'io').nod(kn+.1,5,.35,'io').nod(co+.2,-5,.4,'io').nod(hi+.2,0,.4,'io');
 for(const[i,s]of[s1,s2].entries())s.wrap.from(hi-.34+i*.1,{y:-760},.42,'soft');S.sfx(hi,'slide',.8).sfx(hi+.24,'thud',.7).sfx(kn,'tap',.5).sfx(co,'tap',.7);
 // the tooth of the second trial: vital, inflamed pulp
 const jw=K.jaw(S,{x:540,y:1142,s:.5,neighbours:false,gap:2400,seed:9,pulp:'red'}),hot=S.glow({x:540,y:1095,r:150,color:'#ff5038',a:.4}),tw=S.group({px:540,py:1130});tw.add(win(G.rrect(384,956,312,366,24),{},free(S,[370,940,710,1340],c=>{const g=c.createLinearGradient(0,940,0,1340);g.addColorStop(0,'#3a69bb');g.addColorStop(1,'#142857');c.fillStyle=g;c.fillRect(370,940,340,400)},{lift:0,shadow:0,res:.8}),jw,hot),frameOf(384,956,312,366,24));tw.from(sm-.05,{y:560},.5,'back');hot.to(pf,{a:1},.2,'out').to(pf+.25,{a:.45},.4,'io').to(pf+.65,{a:.9},.2,'out').to(pf+.9,{a:.5},.4,'io');S.sfx(sm+.05,'slide',.5).sfx(pf,'pop',.6);
 scene(t0,-1160,0,wall(7,{ly:820}),o,s1,s2,tw);
 // the 32 patients
 const LK=[['light','long','brown','#5a8fd0'],['brown','short','black','#d9a24a'],['tan','bun','grey','#3f9aa8'],['deep','curly','black','#7a8fd8'],['light','short','grey','#7a6ab0'],['tan','long','black','#d07a5a'],['brown','bun','black','#5aa0c8'],['light','curly','red','#4a78c0']];
 const P=LK.map(([skin,hair,hairColor,clothes])=>{const p=K.person(S,{x:0,y:0,s:1,z:0,role:'patient',skin,hair,hairColor,clothes,mood:'calm',pose:'rest'});S.nodes=S.nodes.filter(n=>n!==p);return p});
 let CS=null;const crowd=()=>CS||(CS=P.map(p=>{const k=.34*LO,c=createCanvas(Math.ceil(420*k),Math.ceil(500*k)),x=c.getContext('2d'),sv=[S._cx,S._cy,S._cz,S._cr,S._z];S._cx=S._cy=S._cz=0;S._z=1;S._cr=[1,0,0,1,0,0];x.beginPath();S._node(x,p,0,[k,0,0,k,210*k,625*k],1,0);[S._cx,S._cy,S._cz,S._cr,S._z]=sv;c.W=420;c.H=500;return c}));
 const cards=free(S,[0,620,1080,1330],c=>{for(const i of[0,1]){const x=32+i*516;cut(c,G.rrect(x,640,500,672,32),{color:'gold',to:'gold2',lift:12,th:6,rough:.4});cut(c,G.rrect(x+9,649,482,654,25),{color:'#26478d',to:'#122350',lift:3,rough:.4})}},{lift:14,res:1});
 const ts=fo-.12,folk=S.dyn((c,t)=>{const Z=crowd();for(let i=0;i<32;i++){const g=i<16?0:1,k=i%16,u=ease(t,ts+.12+k*.014,.3,'back');if(u<=0)continue;const x=32+g*516+72+(k%4)*119,y=836+Math.floor(k/4)*94;c.save();c.beginPath();c.rect(x-60,y-60,120,104);c.clip();put(c,Z[(k*3+g*5)%8],x,y+18+(1-u)*60,.262,0,clamp(u*2));c.restore()}},{});
 const l1=lab('Ice-cold',188,706,46,'cold'),l2=lab('Room temp',716,706,44,'room'),n1=S.text('16',{x:408,y:704,size:120,color:'#a9e2ff',lift:9}),n2=S.text('16',{x:950,y:704,size:120,color:'yellow',lift:9}),v=lab('No clear difference',540,1246,64,'cream');v.from(no-.06,{s:.3,a:0,rot:-4},.42,'back');S.sfx(no,'thud',.8);
 scene(ts,0,1100,wall(8),cards,folk,l1,l2,n1,n2,v)}

// ==================== b5: nine trials pooled, every one a cold canal against a room-temperature one; the average gap is one point out of ten the next day ====================
{const t0=B.b5.t0-.2,me=at('b5','meta-analysis'),si=at('b5','sits'),ab=at('b5','about'),on=at('b5','one'),nx=at('b5','next'),lo=at('b5','low');
 const card=()=>free(S,[-56,-80,56,84],c=>{cut(c,G.rrect(-52,-74,104,148,13),{color:'#fffaf0',to:'#dccfae',lift:0,th:4,rough:.4});for(const i of[0,1]){const k=.095,x=i?25:-25,F=i?ROOM:COLD,q=p=>G.tf(svg(p),{x,y:-8,s:.142});cut(c,q(D.openMolar),{color:'#fffdf4',to:'#d2bc88',lift:3,th:1,rough:0});cut(c,q(D.openMolarDentin),{color:'#ecd096',to:'#c79e58',lift:1,th:0,rough:0});cut(c,q(D.openMolarPulp),{color:F[1],to:F[2],lift:0,th:0,rough:0});cut(c,G.rrect(x-19,50,38,11,5),{color:i?'#e0a233':'#4aa6e6',lift:1,th:0,rough:0})}},{lift:10,res:2});
 const cs=[...Array(9)].map((_,i)=>{const n=card(),q=rng(i+3);n.set(-1,{x:88+i*113,y:722});n.from(t0+.42+i*.075,{x:i%2?1240:-160,y:640+q()*260,rot:(q()-.5)*70},.5,'soft').to(me-.02+i*.02,{y:702},.16,'out').to(me+.16+i*.02,{y:722},.3,'bounce');S.sfx(t0+.5+i*.075,'flip',.3);return n});
 const A=row(990,'c',true),X=392,yl=990+226;for(const n of A.parts)void n;
 // the pain line of the gap itself: only the difference is known, so it starts at zero difference
 const pl=painLine(X,yl),bar=fillBar(X,yl,['#ffe08a','#d9961f','#7c4e08']);
 const nt=S.text('9 trials',{x:540,y:884,size:104,color:'cream',lift:10}),n1=S.text('1 point',{x:624,y:1072,size:130,color:'yellow',lift:12}),sub=S.text('less\npain',{x:950,y:1072,size:54,color:'cream',lift:7});
 nt.from(me-.08,{s:.4,a:0},.4,'back');n1.from(on-.08,{s:.4,a:0},.4,'back');sub.from(at('b5','less')-.05,{x:'+=80',a:0},.35,'soft');bar.to(on,{m:1.08},.6,'back');
 const d=lab('Next day',194,1272,46,'navy'),w=lab('Low certainty',824,900,52,'cream');d.from(nx-.06,{s:.3,a:0},.36,'back');nt.to(lo-.35,{x:300},.4,'io');w.from(lo-.08,{s:.3,a:0,rot:5},.4,'back');bar.to(lo,{a:.55},.3).to(lo+.3,{a:.85},.4);S.sfx(me,'thud',.6).sfx(on,'tap',.8).sfx(nx,'tap',.5).sfx(lo,'tap',.6);
 mood(A.p,-1,'worried');mood(A.p,nx,'calm');A.p.nod(at('b5','less'),-5,.4,'io').nod(nx,0,.5,'io');
 scene(t0,1160,0,wall(11),cs,nt,w,A.parts,pl,bar,n1,sub,d)}

// ==================== b6: the diagnosis. Percussion hurts on the left, not on the right; then the same cold rinse at the root tips of each ====================
{const t0=B.b6.t0-.22,di=at('b6','Diagnosis'),ma=at('b6','matter'),re=at('b6','review'),le=at('b6','less'),sy=at('b6','symptomatic'),ap=at('b6','periodontitis'),bu=at('b6','but'),nt=at('b6','not'),nr=at('b6','normal'),zt=at('b6','2022')-.1;
 const side=(cx,ill)=>{const g=S.group({x:cx+(ill?-56:-74),y:950,s:.82}),j=K.jaw(S,{x:0,y:0,s:1,neighbours:false,gap:2400,seed:ill?4:9,pulp:ill?'pdl':'pulp'}),so=ill?sore(j,72):null,op=K.tooth(S,{kind:'openMolar',x:0,y:0,s:1,pulp:'#5a3a1c'});op.from(zt+.12,{a:0},.25);const de=damEdge();de.from(zt+.05,{a:0},.25);j.add(de,op);
  const sal=saline(true,[ill?re+.3:nt-.6,B.b6.t1+1]),nd=syringe(true,{n:760,x:TIP[0],y:TIP[1]-700,rot:ROT,label:false});nd.set(-1,{a:0}).set(zt+.4,{a:1});const T=ill?re+.05:bu-.35;nd.to(T,{x:TIP[0],y:TIP[1]},.45,'soft').press(T+.4,.8,1.6);pump(nd,T+.5,B.b7.t0);sal.to(T+.38,{m:1},.8,'out');
  const wl=free(S,[-420,-760,420,200],c=>{const q=c.createLinearGradient(0,-760,0,60);q.addColorStop(0,'#13244f');q.addColorStop(1,'#3a69bb');c.fillStyle=q;c.fillRect(-430,-770,860,980)},{lift:0,shadow:0,res:.6});g.add(wl,j,sal,nd);g.to(zt,{x:cx,s:1.5,y:618},.7,'io');return Object.assign(g,{so,j})};
 const L=side(266,true),Rr=side(814,false);
 // the mirror handle taps the cusp
 const tap=(cx,t)=>{const h=free(S,[-24,-520,24,20],c=>{cut(c,G.rrect(-15,-510,30,510,13),{color:'#f3f8ff',to:'#7f94b6',cyl:'x',lift:6,th:2,rough:.1});for(let i=0;i<9;i++)line(c,[[-14,-40-i*13],[14,-40-i*13]],{color:'#3c5178',w:3.4,a:.6})},{x:cx,y:700,rot:50,px:0,py:0,lift:20,res:1.2}),P=d=>({x:cx+d*.77,y:699-d*.64});h.set(-1,P(420)).to(t-.32,P(70),.2,'out').to(t-.1,P(0),.1,'in').to(t,P(64),.2,'out').to(t+.32,P(0),.12,'in').to(t+.44,P(60),.16,'out').to(t+.62,P(620),.4,'in');S.sfx(t,'tap',.8).sfx(t+.44,'tap',.8);return h};
 const t1=di+.12,t2=ma+.02,h1=tap(262,t1),h2=tap(792,t2);L.so.hurt(t1);L.so.hurt(t1+.44);for(const h of[h1,h2])h.hide(zt+.3);
 const pn=lab('Pain',438,1130,54,'red'),np=lab('No pain',964,1130,46,'cream');pn.from(t1,{s:.4,a:0},.3,'back').exit(zt,{a:0},.2);np.from(t2+.1,{s:.4,a:0},.3,'back').exit(zt,{a:0},.2);
 const l1=lab('Symptomatic\napical periodontitis',270,1262,42,'cream',{w:470}),l2=lab('Normal\nperiapical tissue',812,1262,42,'cream',{w:430});l1.from(sy-.06,{y:'+=180',a:0},.42,'back');l2.from(nr-.06,{y:'+=180',a:0},.42,'back');
 const v1=lab('Less pain',384,700,54,'cold'),v2=lab('No clear\ndifference',912,712,44,'cream');v1.from(le-.06,{s:.3,a:0,rot:-6},.4,'back');v2.from(nt+.1,{s:.3,a:0,rot:6},.4,'back');L.so.calm(le-.1,1,.72,.14);S.sfx(le,'tap',.7).sfx(nt+.15,'tap',.7).sfx(sy,'slide',.4).sfx(nr,'slide',.4).sfx(zt,'whoosh',.6).sfx(re+.4,'drop',.6).sfx(bu,'drop',.6);
 const bar=free(S,[528,400,552,1540],c=>cut(c,G.rect(534,400,12,1140),{color:'gold',to:'gold2',lift:6,th:3,rough:.4}),{lift:12,res:.9});
 scene(t0,0,1100,win(G.rect(-200,400,736,1200),{},L),win(G.rect(544,400,800,1200),{},Rr),h1,h2,bar,pn,np,l1,l2,v1,v2)}

// ==================== b7: the two patients again. The first day one is better off; by the third day you cannot tell them apart ====================
{const t0=B.b7.t0-.24,an=at('b7','any'),fa=at('b7','fade'),da=at('b7','day'),tw=at('b7','two');
 const p1=person('a',280,1452,1.12),p2=person('b',806,1452,1.12);mood(p1,-1,'calm');mood(p2,-1,'worried');p2.pose(-1,'cheek',.01);p2.nod(an,7,.35,'io').nod(fa+.2,0,.5,'io');mood(p2,fa+.18,'calm');p2.pose(fa+.05,'rest',.6,'io');p1.nod(an+.1,-4,.4,'io').nod(fa+.3,0,.4,'io');
 const l1=lab('Ice-cold',280,1262,54,'cold'),l2=lab('Room temp',806,1262,52,'room'),d1=lab('6 to 24 h',540,690,74,'navy'),d2=lab('48 to 72 h',540,690,74,'navy');d1.from(t0+.42,{s:.4,a:0},.36,'back').to(da-.2,{fold:88},.16,'in').hide(da-.04);d2.from(da-.04,{fold:-88},.24,'back').to(tw,{s:1.1},.14,'out').to(tw+.15,{s:1},.35,'io');
 const hurt=S.glow({x:912,y:985,r:150,color:'#ff5038',a:.75,blend:'source-over'});hurt.set(-1,{a:.7}).to(an,{a:.9},.3).to(fa-.05,{a:0},.3,'io');
 l1.from(t0+.3,{s:.4,a:0},.36,'back');l2.from(t0+.42,{s:.4,a:0},.36,'back');S.sfx(da,'flip',.8).sfx(fa,'drop',.4);
 scene(t0,1160,0,wall(14,{ly:900}),chair(280,1420,1.02),chair(806,1420,1.02),p1,p2,hurt,l1,l2,d1,d2)}

// ==================== b8: healing is read at the root tip and on the follow-up film. That film does not exist yet for either rinse ====================
{const t0=B.b8.t0-.22,ch=at('b8','changes'),pe=at('b8','periapical'),he=at('b8','healing'),st=at('b8','still'),un=at('b8','untested');
 const a=K.apex(S,{x:540,y:905,s:1.16,z:0,fill:.7,lesion:112,pulp:'pdl',seed:3}),ag=S.group({px:540,py:1000});ag.add(a);ag.to(t0,{s:1.06},1.6,'io');scene(t0,0,1100,wall(3),ag);
 const t1=pe-.12,g1=S.group({x:284,y:1010}),fj=K.jaw(S,{x:0,y:-16,s:.70,neighbours:true,gap:398,seed:7,pulp:'#ffffff'});
 const dark=free(S,[-205,246,-5,446],c=>{const g=c.createRadialGradient(-105,346,10,-105,346,92);g.addColorStop(0,'#0a1020');g.addColorStop(.72,'#0f1830');g.addColorStop(1,'rgba(15,24,48,0)');c.fillStyle=g;c.fillRect(-205,246,200,200)},{lift:0,shadow:0,res:1.2});fj.add(dark);fj.kids.splice(1,0,fj.kids.pop());
 const tone=S.dyn(c=>{c.globalCompositeOperation='color';c.fillStyle='#7388a8';c.fillRect(-230,-300,460,600);c.globalCompositeOperation='multiply';c.fillStyle='#8fa6cb';c.fillRect(-230,-300,460,600);c.globalCompositeOperation='source-over';c.translate(0,-16);c.scale(.7,.7);const v=c.createLinearGradient(0,-150,0,310);v.addColorStop(0,'#ffffff');v.addColorStop(1,'#dfe9f7');c.fillStyle=v;trace(c,D.lowerMolarPulp);c.fill()},{}),air=free(S,[-230,-300,230,300],c=>{c.fillStyle='#070d1c';c.fillRect(-240,-310,480,620)},{lift:0,shadow:0,res:.5});
 g1.add(free(S,[-226,-292,226,298],c=>cut(c,G.rrect(-218,-284,436,568,26),{color:'#f4f8fd',to:'#b4c4dc',lift:0,th:6,rough:.2}),{lift:20,res:1}),win(G.rrect(-202,-268,404,536,16),{},air,fj,tone));
 const box=free(S,[-160,420,1240,1520],c=>{cut(c,G.rrect(26,634,1028,684,34),{color:'gold',to:'gold2',lift:12,th:6,rough:.4});cut(c,G.rrect(36,644,1008,664,27),{color:'#bfe0fb',to:'#5f9ddb',lift:3,rough:.3,paint:q=>{const g=q.createRadialGradient(540,960,60,540,960,620);g.addColorStop(0,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,600,1080,740)}})},{lift:0,shadow:0,res:1});
 const slot=S.dyn((c,t,n)=>{const k=ease(t,he-.1,.5,'out');c.save();c.globalAlpha*=k;c.setLineDash([30,20]);c.lineDashOffset=-t*26;c.lineCap='round';c.fillStyle='rgba(20,44,100,.22)';c.beginPath();c.roundRect(586,734,424,552,24);c.fill();for(const[d,k2,w]of[[4,'rgba(8,20,60,.3)',9],[0,'#173a7e',8]]){c.strokeStyle=k2;c.lineWidth=w;c.beginPath();c.roundRect(586,734+d,424,552,24);c.stroke()}c.restore()},{});
 const l1=lab('At treatment',284,688,46,'navy'),l2=lab('Healed?',798,688,46,'navy'),v=lab('Not\ntested',798,1010,96,'cream');l2.from(he-.05,{s:.4,a:0},.36,'back');v.from(un-.08,{s:1.9,a:0,rot:-14},.32,'in').to(un+.24,{rot:-5},.3,'back');S.sfx(he,'tap',.5).sfx(un+.2,'thud',.9);
 scene(t1,1160,0,wall(16),box,slot,g1,l1,l2,v)}

// ==================== b9: chairside. A patient whose tooth already hurts, the cold final rinse, and the usual pain control beside it ====================
{const t0=B.b9.t0-.24,co=at('b9','cold'),ri=at('b9','rinse'),al=at('b9','already'),us=at('b9','usual'),pc=at('b9','pain');
 const r=rig(590,956,.80,{run:[co,60],seed:4}),sy=syringe(true,{n:545,ang:0,x:TIP[0],y:TIP[1]-620,rot:ROT,label:false});r.add(sy);sy.to(co-.35,{x:TIP[0],y:TIP[1]},.5,'soft').press(ri,.8,2.6);r.sal.to(ri-.05,{m:1},.9,'out');pump(sy,ri+.2,56);r.sore.hurt(al);r.sore.calm(pc,1.1,.8,.2);
 const p=person('b',206,1200,.94);mood(p,-1,'worried');p.pose(-1,'cheek',.01);mood(p,al-.02,'pain');p.nod(al,8,.3,'io').nod(al+.45,3,.4,'io');mood(p,al+.75,'worried');
 const wp=win(G.rrect(30,636,350,366,28),{},free(S,[20,620,392,1080],c=>{const g=c.createLinearGradient(0,620,0,1080);g.addColorStop(0,'#6fa4e6');g.addColorStop(1,'#24478f');c.fillStyle=g;c.fillRect(20,620,372,460)},{lift:0,shadow:0,res:.8}),p);
 const wr=win(G.rrect(408,636,642,676,28),{},r);
 const low=free(S,[14,1016,396,1334],c=>{cut(c,G.rrect(21,1023,368,298,34),{color:'gold',to:'gold2',lift:8,th:4,rough:.4});cut(c,G.rrect(30,1032,350,280,27),{color:'#3a69bb',to:'#162c60',lift:3,rough:.3})},{lift:10,res:1});
 const bot=K.pillBottle(S,{x:122,y:1236,s:.48,z:0,label:'PAIN RELIEF',sub:'',color:'#e0862e'}),t1=K.pill(S,{x:276,y:1094,s:.62,rot:-14,a:'#5aa9e4',b:'cream'}),t2=K.pill(S,{x:286,y:1176,s:.62,rot:12,a:'#5aa9e4',b:'cream'});
 const kit=S.group({px:205,py:1200});kit.add(low,bot,t1,t2);t1.from(us+.12,{y:'-=160',a:0},.35,'bounce');t2.from(us+.26,{y:'-=200',a:0},.35,'bounce');S.sfx(us+.16,'tap',.5).sfx(us+.3,'tap',.6).sfx(co,'slide',.5).sfx(ri,'drop',.8).sfx(al,'pop',.6);
 const l1=lab('Already hurts',205,956,44,'red'),l2=lab('Cold\nfinal rinse',884,1010,56,'cold'),l3=lab('Usual pain control',205,1276,36,'room',{w:346});l1.from(al-.06,{s:.3,a:0,rot:-6},.38,'back');l2.from(ri-.06,{s:.3,a:0,rot:6},.38,'back');l3.from(us+.1,{s:.3,a:0},.38,'back');
 scene(t0,0,1100,wall(19),wp,frameOf(30,636,350,366,28),wr,frameOf(408,636,642,676,28),kit,l1,l2,l3)}

S.coverAt=B.b1.t1-1.35;S.coverCam={s:1.17,x:8,y:98};
};
