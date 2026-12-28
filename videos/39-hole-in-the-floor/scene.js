// Hole in the floor. Hero: a molar inside an hourglass. The pulp chamber is the top bulb, the hole is the neck, the bone between the roots is the bottom bulb.
// Red grains = disease and leakage. Pale plug = the repair. Gold frame = time (14 year marks on the right post).
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
 const B=S.B,at=S.at.bind(S),CX=540,CY=964;
 S.world('house');{const k=S.nodes.length;S.dust({n:10,color:'tan'});S.nodes.slice(k).forEach(q=>q.o.order=-60)} // specks stay behind the art
 S.headline('b1',{text:'Through the floor.\nTooth lost?',sub:'What repair studies found, out to 14 years'});

 // ---------- outlines, origin at the middle of the chamber floor (the neck of the hourglass) ----------
 const OUT='M-122 -48 C-146 -88 -204 -130 -206 -196 C-206 -242 -186 -274 -150 -277 C-122 -279 -106 -262 -86 -248 C-76 -241 -68 -240 -58 -240 L58 -240 C70 -240 78 -243 88 -250 C108 -265 126 -276 152 -272 C186 -266 204 -236 202 -192 C200 -130 146 -86 122 -48 C130 -14 152 12 170 52 C188 92 196 142 192 188 C188 232 178 264 167 284 C159 299 143 297 137 281 C127 238 124 184 98 130 C80 90 46 50 0 46 C-46 50 -82 90 -99 132 C-124 184 -124 242 -134 288 C-140 304 -156 304 -165 288 C-184 252 -196 200 -196 150 C-196 104 -186 74 -168 44 C-150 12 -130 -14 -122 -48Z';
 const DEN='M-114 -46 C-132 -84 -172 -126 -174 -184 C-174 -220 -160 -244 -136 -246 C-114 -246 -100 -232 -84 -222 L-58 -212 L58 -212 L86 -222 C102 -232 116 -244 138 -242 C162 -238 174 -214 171 -180 C168 -126 132 -84 114 -46 C122 -12 146 16 163 56 C180 94 188 142 185 187 C181 230 172 258 162 276 C156 286 148 285 143 274 C134 232 130 178 104 126 C84 82 48 43 0 39 C-48 43 -86 82 -105 128 C-130 180 -131 238 -140 280 C-145 292 -152 291 -158 281 C-177 246 -189 198 -189 150 C-189 106 -179 78 -161 48 C-142 14 -122 -12 -114 -46Z';
 const CAV='M-54 -246 L54 -246 L60 -176 C64 -152 94 -146 98 -112 C100 -84 98 -60 94 -36 C80 -30 70 -32 60 -36 C36 -44 -36 -44 -60 -36 C-70 -32 -80 -30 -94 -36 C-98 -60 -100 -84 -98 -112 C-94 -146 -64 -152 -60 -176Z';
 const CANR=[[84,-44],[112,20],[142,92],[158,182],[152,274]],CANL=[[-84,-44],[-112,22],[-146,94],[-161,184],[-150,279]];
 const HOL='M0 40 C52 44 88 86 104 128 C122 172 124 206 114 236 C62 262 -62 262 -114 236 C-124 206 -122 172 -104 128 C-88 86 -52 44 0 40Z',BASE=255,FULL=209; // hollow between the roots; 100% of its height = 209 px
 const HOLE='M-25 -42 L-14 -43 L-2 -44 L12 -43 L26 -42 L21 -34 L25 -24 L18 -10 L23 4 L19 18 L26 30 L22 44 L28 58 L10 54 L-6 60 L-27 56 L-22 42 L-26 28 L-19 14 L-24 0 L-18 -14 L-24 -28 L-21 -36Z';
 const PLUG='M-30 -45 C-16 -51 16 -51 30 -45 L23 -28 L24 30 L31 56 C14 50 -14 50 -31 56 L-24 30 L-23 -28Z';
 const GLASS='M-246 -304 C-286 -270 -304 -230 -300 -184 C-294 -112 -206 -78 -206 -18 C-206 46 -302 90 -304 178 C-305 234 -286 286 -262 324 L262 324 C286 286 305 234 304 178 C302 90 206 46 206 -18 C206 -78 294 -112 300 -184 C304 -230 286 -270 246 -304Z';
 const BONE='M-213 40 C-196 20 -172 18 -150 26 L150 26 C172 18 196 20 213 40 C246 78 296 114 297 178 C298 232 280 284 257 320 L-257 320 C-280 284 -298 232 -297 178 C-296 114 -246 78 -213 40Z';
 const GUML='M-201 -58 C-184 -84 -146 -92 -116 -72 C-110 -40 -128 -6 -148 24 C-156 38 -160 50 -168 58 C-190 64 -214 60 -232 52 C-222 22 -200 -14 -201 -58Z',GUMR='M201 -58 C184 -84 146 -92 116 -72 C110 -40 128 -6 148 24 C156 38 160 50 168 58 C190 64 214 60 232 52 C222 22 200 -14 201 -58Z';
 const T3=q=>G.tf(typeof q==='string'?G.svg(q):q,{s:3});

 // ---------- paper finishes ----------
 const spots=(seed,n,w,h,x0,y0,k=1)=>{const r=rng(seed),a=[];for(let i=0;i<n;i++)a.push([x0+r()*w,y0+r()*h,(4+r()*9)*k,r()]);return c=>{for(const[X,Y,R,q]of a){c.fillStyle=q>.5?'rgba(170,124,68,.8)':'rgba(194,150,92,.75)';c.beginPath();c.ellipse(X,Y,R*(.8+q*.7),R*(1.1-q*.4),q*3,0,7);c.fill();c.fillStyle='rgba(118,80,40,.36)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+q*.5),R*.45,q*3,0,7);c.fill()}}};
 const rootTint=k=>c=>{c.fillStyle=mix('dentin','marrow',.42);c.beginPath();c.moveTo(-260*k,-34*k);c.quadraticCurveTo(0,-84*k,260*k,-34*k);c.lineTo(260*k,420*k);c.lineTo(-260*k,420*k);c.fill()};
 const mtaPaint=(k,seed=5)=>c=>{const r=rng(seed);for(let i=0;i<46*k;i++){c.fillStyle=r()>.5?'rgba(120,128,140,.42)':'rgba(255,255,255,.7)';c.beginPath();c.arc((r()-.5)*70*k,(r()-.5)*110*k,(1.2+r()*2)*(k>1?1.9:1),0,7);c.fill()}};
 const lathe=(y0,y1,f)=>{const a=[],b=[];for(let y=y0;y<=y1;y+=5){const w=f((y-y0)/(y1-y0));a.push([w,y]);b.unshift([-w,y])}return[[...a,...b]]};

 // ---------- grains: small red offcuts ----------
 const GC=['#df4a50','#cf3d44','#b8323a','#e8655f','#9f2832'],GV=[...Array(9)].map((_,i)=>{const r=rng(i+20),n=5+i%2;return[...Array(n)].map((_,k)=>{const a=(k+r()*.5)/n*6.283,q=.72+r()*.45;return[Math.cos(a)*q,Math.sin(a)*q]})}),H1=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
 const grain=(c,x,y,r,i,spin=0)=>{const v=GV[Math.floor(H1(i,9)*9)],a=H1(i,8)*6.283+spin,co=Math.cos(a)*r,si=Math.sin(a)*r;const go=(dx,dy,col)=>{c.fillStyle=col;c.beginPath();for(let k=0;k<v.length;k++){const X=x+dx+v[k][0]*co-v[k][1]*si,Y=y+dy+v[k][0]*si+v[k][1]*co;k?c.lineTo(X,Y):c.moveTo(X,Y)}c.fill()};go(r*.12,r*.3,'rgba(70,10,20,.75)');go(0,0,GC[Math.floor(H1(i,7)*5)])};
 const field=(x0,x1,y0,y1,d)=>{const a=[];let i=0;for(let y=y1;y>=y0;y-=d*.8)for(let x=x0;x<=x1;x+=d){a.push([x+(H1(i,1)-.5)*d*1.1,y+(H1(i,2)-.5)*d*.9,i]);i++}return a};
 const poly=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
 const pileTop=(x,H,k)=>BASE*k-H*(1-.5*Math.pow(Math.min(1,Math.abs(x)/(118*k)),1.7));
 // st carries the state of one hourglass: level (chamber), pile (0-1 of FULL), flow, lx and jw (where in the hole the grains fall), rev (grains going back up), lit (year marks)
 const pileDyn=(st,k,d,base=BASE,full=FULL)=>{const cl=G.tf(G.svg(HOL),{s:k})[0],F=field(-130*k,130*k,40*k,262*k,d);return S.dyn((c,t)=>{const H=st.get('pile',t)*full*k;if(H<.5)return;poly(c,cl);c.save();c.clip();c.fillStyle='#8a222d';c.beginPath();c.moveTo(-135*k,270*k);for(let x=-135*k;x<=135*k;x+=6*k)c.lineTo(x,pileTop(x,H,k)+d*.35);c.lineTo(135*k,270*k);c.fill();for(const[x,y,i]of F)if(y>pileTop(x,H,k)+d*.2)grain(c,x,y,d*.62,i);c.restore()})};
 const bowlDyn=(st,k,d)=>{const cl=G.tf(G.svg(CAV),{s:k})[0],F=field(-104*k,104*k,-160*k,-30*k,d);return S.dyn((c,t)=>{const L=st.get('level',t);if(L<=.01)return;const f=st.get('flow',t)+st.get('rev',t)*.4,lx=st.get('lx',t)*k,s=x=>k*(lerp(-36,-142,L)+Math.min(34,L*70)*f*Math.exp(-(((x-lx)/(30*k))**2))+4*Math.sin(x/(17*k)));poly(c,cl);c.save();c.clip();c.fillStyle='#8a222d';c.beginPath();c.moveTo(-110*k,0);for(let x=-110*k;x<=110*k;x+=6*k)c.lineTo(x,s(x)+d*.3);c.lineTo(110*k,0);c.fill();for(const[x,y,i]of F)if(y>s(x)+d*.15)grain(c,x,y,d*.62,i+5000);c.restore()})};
 const streamDyn=(st,k,r,rate=62)=>S.dyn((c,t)=>{const dt=1/rate,H=st.get('pile',t)*FULL*k;for(let i=Math.floor((t-1.3)/dt);i<=t/dt;i++){const b=i*dt,u=t-b;if(u<0)continue;const f=st.get('flow',b);if(f>0&&H1(i,3)<f){const w=st.get('jw',b)*k,x0=st.get('lx',b)*k+(H1(i,4)-.5)*2*w,y=k*(-54+150*u+430*u*u),x=x0+(H1(i,5)-.5)*34*k*clamp((y/k-46)/200);if(y<Math.min(pileTop(x,H,k),(BASE-st.get('cut',b))*k))grain(c,x,y,r*(.85+H1(i,6)*.4),i,u*6)}const v=st.get('rev',b);if(v>0&&H1(i,3)<v){const y=Math.min(pileTop(0,H,k),(BASE-st.get('cut',b))*k)-k*(560*u),x=(H1(i,4)-.5)*2*(y>46*k?60*k*clamp((y/k-46)/160)+12*k:12*k);if(y>-70*k)grain(c,x,y,r*(.85+H1(i,6)*.4),i,-u*6)}}});

 // ---------- one hourglass ----------
 const HG=()=>{const g=S.group({x:CX,y:CY}),st=S.group(),p={g,st},add=n=>(g.add(n),n);
  p.glass=add(S.paper(GLASS,{color:'#b9d0ee',to:'#7f9fcc',a:.24,lift:6,thick:0,rough:0,rim:2}));
  p.bone=add(S.paper(BONE,{color:'bone',to:mix('bone','marrow',.4),lift:6,thick:4,rough:.8,paint:spots(4,190,600,310,-300,30)}));
  p.pdl=add(S.paper([G.offset(G.svg(OUT),7)[0].map(([a,b])=>[a,Math.max(b,28)])],{color:'pdl',lift:0,thick:0,rim:0,rough:.5,shadow:0}));
  p.hollow=add(S.paper(HOL,{color:'#3a1518',to:'#1f0c12',lift:0,thick:0,rim:-1.4,shadow:0,rough:2.2,px:0,py:44}));
  p.alarm=add(S.glow({x:0,y:150,r:190,color:'#ff3a30',a:0}));p.pile=add(pileDyn(st,1,9.5));
  const nb=spots(9,90,250,220,-125,40,.8);
  p.newL=add(S.paper('M4 36 L4 262 C-40 262 -84 256 -122 240 C-130 206 -126 172 -108 126 C-90 84 -52 42 4 36Z',{color:'#f3dfb0',to:'#e6c88f',lift:2,thick:0,rim:.35,rough:1.2,paint:nb}));
  p.newR=add(S.paper('M-4 36 L-4 262 C40 262 84 256 122 240 C130 206 126 172 108 126 C90 84 52 42 -4 36Z',{color:'#f3dfb0',to:'#e6c88f',lift:2,thick:0,rim:.35,rough:1.2,paint:nb}));
  p.newF=add(S.paper('M0 34 C54 38 92 84 109 126 C127 172 131 206 122 241 C70 268 -70 268 -122 241 C-131 206 -127 172 -109 126 C-92 84 -54 38 0 34Z',{color:'#f3dfb0',to:'#e6c88f',lift:0,thick:0,rim:.35,shadow:0,rough:1.2,paint:nb}));p.newF.set(-1,{a:0});
  p.pocket=add(S.paper('M-112 -84 L-204 -60 C-202 -10 -214 30 -196 96 C-186 118 -178 100 -174 70 C-160 20 -122 -10 -112 -84Z',{color:'#3a1518',to:'#1f0c12',lift:0,thick:0,rim:-1,shadow:0,a:0}));
  p.gumL=add(S.paper(GUML,{color:'gum',to:mix('gum','pulp',.3),lift:7,thick:4,px:-216,py:52}));p.gumR=add(S.paper(GUMR,{color:'gum',to:mix('gum','pulp',.3),lift:7,thick:4,px:216,py:52}));
  p.outer=add(S.paper(OUT,{color:'enamel',to:mix('enamel','dentin',.25),lift:14,thick:4,paint:rootTint(1)}));
  p.dentin=add(S.paper(DEN,{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1}));
  p.can=[CANL,CANR].map(q=>add(S.paper(G.strip(q,[26,7]),{color:'#9c3531',to:'#6d2325',lift:0,thick:0,rim:-1,shadow:0,rough:.7})));
  p.gp=[CANL,CANR].map(q=>add(S.paper(G.strip(q,[25,7]),{color:'orange',to:'#d9782f',lift:0,thick:0,rim:0,shadow:0,rough:.5,dir:'up',wipe:0})));
  p.cav=add(S.paper(CAV,{color:'#43211f',to:'#2a1416',lift:0,thick:0,rim:-1.4,shadow:0,rough:.8}));
  p.neck=add(S.group({}));
  p.hole=S.paper(HOLE,{color:'#2e171a',to:'#210d13',lift:0,thick:0,rim:-1.2,shadow:0,rough:.8,px:0,py:0});
  p.plug=S.paper(PLUG,{color:'#fbf7ec',to:'#dcdde0',lift:3,thick:2,rough:.8,px:0,py:0,paint:mtaPaint(1)});
  const cp=[[21,-54],[25,-30],[17,-8],[24,14],[17,34],[27,56]];p.crack=S.paper(G.strip(cp,t=>10+2.5*Math.sin(t*19)),{color:'#33161a',lift:0,thick:0,rim:0,shadow:0,rough:1.6,along:cp,alongW:40,reveal:0});
  p.neck.add(p.hole,p.plug,p.crack);
  p.bowl=add(bowlDyn(st,1,9.5));
  p.core=add(S.paper(CAV,{color:'#e9eef5',to:'#c6d0de',lift:2,thick:1,rough:.6,a:0}));
  p.stream=add(streamDyn(st,1,6.6));
  p.front=add(S.group({}));
  add(S.dyn(c=>{c.lineCap='round';const L=(w,a,q)=>{c.lineWidth=w;c.strokeStyle=`rgba(255,255,255,${a})`;c.beginPath();c.moveTo(q[0],q[1]);c.bezierCurveTo(...q.slice(2));c.stroke()};L(9,.42,[-272,-226,-284,-196,-278,-164,-258,-134]);L(9,.42,[-281,150,-290,186,-286,230,-270,266]);L(4,.3,[268,-240,282,-200,276,-168,262,-142]);L(4,.3,[279,160,288,200,280,246,264,280]);L(3,.34,[-300,-184,-294,-112,-206,-78,-206,-18]);L(3,.34,[-206,-18,-206,46,-302,90,-304,178]);L(3,.34,[300,-184,294,-112,206,-78,206,-18]);L(3,.34,[206,-18,206,46,302,90,304,178])}));p.glint=g.kids[g.kids.length-1];
  const prof=u=>{const q=Math.abs(u-.5)*2;return 10+4*Math.exp(-(((q-.965)/.03)**2))+6*Math.exp(-(((q-.9)/.026)**2))+(q<.84?3:0)};
  p.postL=add(S.paper(lathe(-306,328,prof),{x:-338,color:'#e9b23c',to:'#b9781d',lift:12,thick:4,rough:.4}));
  p.postR=add(S.paper(lathe(-306,328,u=>prof(u)+(Math.abs(u-.5)<.45?5:0)),{x:338,color:'#e9b23c',to:'#b9781d',lift:12,thick:4,rough:.4}));
  p.marks=add(S.dyn((c,t)=>{const n=st.get('lit',t);for(let i=0;i<14;i++){const y=NY(i+1),on=clamp((n-i)*1.6);c.fillStyle='#4a2f14';c.beginPath();c.roundRect(328,y-11,20,22,5);c.fill();if(on>0){c.save();c.globalAlpha*=on;c.shadowColor='rgba(255,214,90,.95)';c.shadowBlur=18*on;c.fillStyle='#fff0a8';c.beginPath();c.roundRect(329,y-10,18,20,4);c.fill();c.restore()}}}));
  const plate=(y,d)=>{const q=S.group({y});q.add(S.paper(G.rrect(-352,d<0?6:-22,704,16,6),{color:'#c98a24',to:'#9c6317',lift:6,thick:2,rough:.3}),S.paper(G.rrect(-376,d<0?-28:-10,752,36,13),{color:'#f5c852',to:'#d3922a',lift:16,thick:5,rough:.4}));g.add(q);return q};
  p.top=plate(-300,-1);p.bot=plate(328,1);
  st.set(-1,{level:.8,pile:0,flow:0,lx:0,jw:13,rev:0,lit:0});p.newL.set(-1,{a:0,x:-100});p.newR.set(-1,{a:0,x:100});p.plug.set(-1,{a:0});
  p.halves=(t,open,d=.5)=>{if(open){p.newF.to(t,{a:0},.1);p.newL.to(t,{x:-104},d,'io').to(t+d*.7,{a:0},d*.3);p.newR.to(t,{x:104},d,'io').to(t+d*.7,{a:0},d*.3)}else{p.newL.set(t,{x:-104,a:1}).to(t,{x:0},d,'soft');p.newR.set(t,{x:104,a:1}).to(t,{x:0},d,'soft');p.newF.to(t+d*.7,{a:1},.3)}};
  p.casing=[p.glass,p.bone,p.pdl,p.gumL,p.gumR,p.glint,p.postL,p.postR,p.marks,p.top,p.bot];
  return p};
 const NY=n=>288-(n-1)*42.6; // year mark n, bottom to top
 const table=S.paper(G.hill(1262,{amp:10,seed:5,waves:1.2}),{color:'#232c44',to:'#1a2338',z:-90,lift:30});

 const A=HG(),st=A.st;

 // ========== b1: the bur goes through ==========
 const thr=at('b1','through'),flo=at('b1','floor'),los=at('b1','lost');
 A.g.from(-.55,{y:'+=120',rot:-3},.95,'soft').sway({rot:.45,period:6});
 const bur=S.group({x:0,y:-116});A.front.add(bur);
 bur.add(S.paper(G.rect(-8,-470,16,452),{color:'#dfe6ee',to:'#93a2b8',lift:9,thick:2,rough:.2}),S.paper('M-15 -40 L15 -40 L11 -14 L-11 -14Z',{color:'#c98a24',lift:4,thick:1}),S.paper(G.ellipse(0,0,25),{color:'#ffd766',to:'#c98a24',lift:10,thick:3,rough:.4}),
  S.dyn((c,t)=>{const w=t<burStop?t*15:burStop*15+(1-Math.exp(-(t-burStop)*3))*4;c.save();c.beginPath();c.arc(0,0,24,0,7);c.clip();c.lineWidth=4;c.strokeStyle='rgba(110,64,10,.75)';for(let k=0;k<8;k++){const a=k/8*6.283+w;if(Math.cos(a)<0)continue;const x=Math.sin(a)*24;c.beginPath();c.ellipse(0,0,Math.abs(x),25,0,x>0?-1.57:1.57,x>0?1.57:4.71);c.stroke()}c.restore()}));
 const burStop=flo+.55;
 bur.to(-.5,{y:-84},.7,'io').to(.25,{y:-92},.14,'io').to(.42,{y:-72},Math.max(.2,thr-.5),'io').to(thr-.08,{y:34},.17,'in').to(flo+.18,{y:-150},.5,'io');
 // dust of dentin while it cuts
 {const r=rng(3);for(let i=0;i<9;i++){const u=.02+i*(thr-.1)/9,q=S.paper(G.blob(0,0,5+r()*5,4+r()*3,{seed:i+2,amp:.35}),{x:(r()-.5)*40,y:-60,color:'dentin',lift:5,thick:1});A.front.add(q);q.show(u).to(u,{x:(r()-.5)*150,rot:r()*300},.5,'out').to(u,{y:-150-r()*70},.5,'out');q.t1=u+.5}}
 A.hole.set(-1,{a:0}).to(thr,{a:1},.05);A.hollow.set(-1,{s:0}).to(thr+.04,{s:.84},.3,'soft').to(flo+.2,{s:1},1.2,'io');
 A.g.to(thr,{rot:3.2,y:'+=12'},.1,'out').to(thr+.1,{rot:0,y:CY},.6,'spring');S.sfx(thr,'thud',.9);S.sfx(thr+.05,'tear',.6);
 for(const[i,[w,x,r]]of[[22,-34,-160],[16,30,130],[12,4,220]].entries()){const q=S.paper(G.poly([[-w,-8],[-w*.2,-14],[w,-5],[w*.6,10],[-w*.5,12]]),{x:0,y:40,color:'dentin',to:'marrow',lift:8,thick:3,rough:1});A.front.add(q);q.show(thr+.02).to(thr+.02,{y:194-i*7,rot:r},.42,'in').to(thr+.02,{x},.42,'out').to(flo+.5,{a:0},.3)}
 st.set(-.9,{cut:36}).to(flo+.3,{cut:0},.9,'io').to(thr+.12,{flow:.95},.12).to(thr+.1,{level:.42},B.b1.t1-thr+.4,'lin').to(flo+.05,{pile:.5},B.b1.t1-flo+.3,'sine');S.sfx(flo,'drop',.6);
 // forceps beaks: extraction is waiting at the edge of the stage
 const beak=d=>{const g=S.group({x:CX+d*560,y:880,z:50}),m=q=>G.tf(G.svg(q),{sx:-d,sy:1});
  g.add(S.paper(m('M4 40 C2 8 -18 -30 -62 -52 C-118 -80 -196 -66 -276 -84 C-360 -102 -450 -148 -560 -160 L-560 -30 C-470 -22 -400 -6 -318 2 C-240 10 -180 -10 -128 4 C-92 14 -62 34 -40 62 C-28 78 6 70 4 40Z'),{color:'#e6ecf3',to:'#7f8fa8',lift:26,thick:7,rough:.4,px:0,py:0}),
   S.paper(m('M-6 42 C-10 14 -32 -14 -72 -30 C-106 -42 -140 -38 -164 -34 C-150 -14 -118 -12 -92 6 C-68 22 -50 42 -36 56 C-24 66 -4 62 -6 42Z'),{color:'#8797b0',to:'#5d6c86',lift:0,thick:0,rim:-1.6,shadow:0,rough:.3,paint:c=>{c.save();c.scale(-d,1);c.strokeStyle='rgba(225,233,244,.5)';c.lineWidth=5;c.lineCap='round';for(let i=0;i<5;i++){const x=-26-i*19,y=30-i*13;c.beginPath();c.moveTo(x,y-6);c.lineTo(x-20,y+12-i*2);c.stroke()}c.restore()}}),
   S.dyn(c=>{c.scale(-d,1);c.lineCap='round';c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=6;c.beginPath();c.moveTo(-84,-44);c.bezierCurveTo(-140,-62,-200,-52,-276,-68);c.bezierCurveTo(-360,-86,-440,-128,-552,-142);c.stroke()}));return g};
 const BL=beak(-1),BR=beak(1);
 for(const[g,d]of[[BL,-1],[BR,1]]){g.show(los-.5).to(los-.42,{x:CX+d*226},.5,'soft').to(los+.2,{x:CX+d*240},.4,'sine').to(los+.62,{x:CX+d*222},.4,'sine').to(B.b2.t0-.34,{x:CX+d*640},.3,'in').set(B.b2.t0+.1,{a:0})}
 S.sfx(los-.4,'slide',.7);S.sfx(los+.05,'tap',.7);
 S.cam.to(flo,{s:1.05,y:4},2,'sine').to(B.b2.t0-.25,{s:1,y:0},.5);

 // ========== b2: 55 teeth, 12 pulled ==========
 const b2=B.b2,ti=q=>b2.t0+q,GX=i=>540+(i-5)*85,GY=j=>694+j*86,cardY=867,card=S.group({x:540,y:cardY,z:-10});
 card.add(S.paper(G.rrect(-492,-226,984,450,34),{color:'#1c2438',to:'#1b2b4b',lift:24,thick:4,rough:.5}));
 const out12=[3,8,12,17,20,25,31,34,40,44,49,53],heapP=[[704,1294,-82],[770,1298,96],[838,1292,-100],[905,1298,80],[970,1292,-74],[738,1246,70],[806,1248,-64],[874,1246,110],[938,1248,-96],[776,1200,-30],[842,1198,150],[902,1202,24]],pulled=[];
 const rD=rng(12),perf=at('b2','perforations'),one=at('b2','one'),pul=at('b2','pulled'),hop=at('b2','hopeless');
 card.from(b2.t0-.12,{s:.7,a:0},.45,'soft');
 for(let k=0;k<55;k++){const i=k%11,j=Math.floor(k/11),X=GX(i),Y=GY(j),w=out12.indexOf(k),isOut=w>=0,g=S.group({x:isOut?X:X-540,y:isOut?Y:Y-cardY,s:.6,z:6}),side=rD()>.5?1:-1,hy=[24,30,18,36,22,8,28,44,20][Math.floor(rD()*9)];
  if(isOut){const sk=S.paper(D.mini,{x:X-540,y:Y-cardY,s:.62,color:'#0b1020',lift:0,thick:0,rim:-1.5,shadow:0,px:0,py:0});card.add(sk);sk.show(pul)}
  g.add(S.paper(D.mini,{color:'steel',to:'#9fb0c6',lift:6,thick:3,px:0,py:0}));
  if(isOut){const q=S.paper(D.mini,{color:'#ef6b68',to:'#d5454b',lift:6,thick:3,px:0,py:0});g.add(q);const u=one-.1+w*.055;q.set(-1,{a:0}).to(u,{a:1},.1);g.to(u,{s:.74},.14,'out').to(u+.14,{s:.64},.3,'spring')}
  const dot=S.paper(G.blob(side*18,hy,9,8,{seed:k+1,amp:.2}),{color:'#5a141c',to:'#3a0d14',lift:0,thick:0,rim:0,shadow:0});g.add(dot);dot.from(perf-.35+k*.011,{s:0},.25,'back');
  if(k)g.from(ti(.12)+(i+j*1.6)*.055,{s:0,rot:-30},.35,'back');else g.show(ti(.42));
  if(isOut){const u=pul-.06+w*.035,h=[heapP[w][0],heapP[w][1]-18,heapP[w][2]];g.to(u,{y:'-=34',rot:w%2?9:-9},.18,'out').to(u+.24,{x:h[0]},.5,'sine').to(u+.24,{y:h[1],rot:h[2],s:.66},.5,'in');pulled.push(g)}else card.add(g)}
 S.sfx(ti(.2),'flip',.6);S.sfx(one-.05,'pop',.6);S.sfx(pul,'snip',.8);S.sfx(pul+.75,'thud',.6);
 // the hourglass shrinks into the first cell
 A.g.to(b2.t0-.2,{x:GX(0),y:GY(0),s:.135},.66,'io').to(ti(.4),{a:0},.1);S.sfx(b2.t0-.15,'whoosh',.7);
 const n12=S.group({x:90,y:1190,z:30});{const a=S.text('12',{size:170,color:'#f47f79',x:76,y:0}),b=S.text('of 55',{size:78,color:'enamel',x:284,y:26});const l=S.text('judged hopeless, extracted',{size:38,weight:600,ls:-.01,color:'enamel',x:0,y:96,align:'left',lift:4});n12.add(a,b,l);a.from(at('b2','five')-.1,{s:.4,a:0},.4,'back');b.from(at('b2','five')+.1,{x:'+=40',a:0},.35,'soft');l.from(pul+.1,{y:'+=20',a:0},.35,'soft')}
 S.sfx(at('b2','five')-.1,'tap',.7);n12.exit(B.b3.t0-.15,{x:'-=520'},.35);

 // ========== b3: 9 of 10 repaired teeth, and the heap nobody counted ==========
 const b3=B.b3,n90=at('b3','90%'),onl=at('b3','only'),cho=at('b3','chosen');
 card.to(b3.t0-.18,{flip:90},.26,'in');card.t1=b3.t0+.08;S.sfx(b3.t0-.1,'flip',.9);
 const tray=S.group({x:540,y:cardY,z:-8,flip:-90});tray.show(b3.t0+.08).to(b3.t0+.08,{flip:0},.45,'soft');
 tray.add(S.paper(G.rrect(-492,-226,984,450,34),{color:'#caa766',to:'#a87f3f',lift:24,thick:6,rough:.5}),S.paper(G.rrect(-468,-202,936,402,24),{color:'#26304a',to:'#1f3052',lift:0,thick:0,rim:-2,shadow:0,rough:.4}));
 const kinds=[['m',-150,120],['p',52,60],['m',0,8],['i',-52,120],['m',160,170],['i',50,200],['m',-155,190],['p',-62,150],['m',120,60],['p',44,250]],TXY=i=>[(i%5-2)*182,i<5?-103:99];
 let heroIcon;
 const icon=(kd,col,to)=>S.paper(kd==='m'?OUT:kd==='p'?G.tf(G.svg(D.premolar),{s:.9,y:-14}):G.tf(G.svg(D.incisor),{s:.88,y:-2}),{color:col,to,lift:9,thick:9,px:0,py:0,rough:1});
 kinds.forEach(([kd,hx,hy],i)=>{const[x,y]=TXY(i),g=S.group({x,y,s:.31}),sc=kd==='m'?1:.9;tray.add(g);
  const u=n90-.32+i*.05;const plug=()=>S.group({x:hx*sc,y:hy*sc}).add(S.paper(G.ellipse(0,0,36,33),{color:'#5a3a22',lift:0,thick:0,rim:0,shadow:0}),S.paper(G.ellipse(0,0,25,23),{color:'#fffdf6',lift:3,thick:2}));
  g.add(icon(kd,'steel','#a3b4ca'));if(i!==9){const q=icon(kd,'yellow','#dd9f2c');g.add(q);q.set(-1,{a:0}).to(u,{a:1},.1);g.to(u,{s:.37},.13,'out').to(u+.13,{s:.31},.35,'spring')}
  g.add(plug());g.from(b3.t0+.3+i*.05,{s:0,rot:-20},.4,'back');
  if(i!==9)g.to(cho-.05+i*.035,{y:'-=16'},.13,'out').to(cho+.08+i*.035,{y:'+=16'},.35,'bounce');
  if(i===2)g.t1=B.b4.t0-.34});
 S.sfx(n90-.1,'pop',.7);
 const p90=S.group({x:90,y:1182,z:30});{const a=S.text('90%',{size:172,color:'yellow',x:176,y:2}),l=S.text('favorable at 12+ months, any site',{size:36,weight:600,ls:-.01,color:'enamel',x:0,y:104,align:'left',lift:4});p90.add(a,l);a.from(n90-.1,{s:.4,a:0},.45,'back');l.from(at('b3','repaired')-.05,{y:'+=20',a:0},.35,'soft')}
 pulled.forEach((g,i)=>{g.to(b3.t0,{a:.34},.4).to(onl-.25,{a:1},.3).to(onl-.2+i*.02,{y:'-=10'},.12,'out').to(onl-.08+i*.02,{y:'+=10'},.25,'bounce').to(B.b4.t0-.12+i*.015,{y:'+=260'},.4,'in');g.t1=B.b4.t0+.5});
 const fence=S.group({x:838,y:1314,z:34});fence.add(S.paper(G.rect(-206,-88,412,17),{color:'#d8c59c',to:'#b79a63',lift:5,thick:3}),S.paper(G.rect(-206,-42,412,17),{color:'#d8c59c',to:'#b79a63',lift:5,thick:3}));for(let i=0;i<7;i++)fence.add(S.paper(`M-19 14 L-19 -104 L0 -128 L19 -104 L19 14Z`,{x:-174+i*58,color:'cream',to:'#dcc9a0',lift:8,thick:4,rot:(i%3-1)*1.2}));
 fence.from(onl-.12,{y:'+=210'},.5,'soft').exit(B.b4.t0-.15,{y:'+=260'},.4);S.sfx(onl-.05,'slide',.8);
 const nc=S.tag('Not counted',{x:838,y:1252,size:44,color:'navy',z:40});nc.from(at('b3','counts')-.02,{s:.5,a:0,rot:-8},.35,'back').exit(B.b4.t0-.15,{y:'+=260'},.4);S.sfx(at('b3','counts'),'tap',.6);
 p90.exit(B.b4.t0-.2,{x:'-=640'},.35);tray.exit(B.b4.t0-.02,{x:'-=1150',rot:-5},.5,'in');S.sfx(B.b4.t0,'whoosh',.6);

 // ========== b4: one gold tooth grows back into the hourglass, plugged and still ==========
 const b4=B.b4,t4=b4.t0-.34,y16=at('b4','2016'),hea=at('b4','healed'),rar=at('b4','rarely'),coh=at('b4','cohort');
 heroIcon=S.group({x:540,y:cardY-103,s:.31,z:20});heroIcon.add(icon('m','yellow','#dd9f2c'),S.paper(G.ellipse(0,8,36,33),{color:'#5a3a22',lift:0,thick:0,rim:0,shadow:0}),S.paper(G.ellipse(0,8,25,23),{color:'#fffdf6',lift:3,thick:2}));
 heroIcon.show(t4).to(t4,{y:'-=20',s:.38},.14,'out').to(t4+.14,{y:CY,s:1},.4,'io').to(t4+.5,{a:0},.18);heroIcon.t1=t4+.72;
 A.g.set(t4+.36,{x:CX,y:CY,s:1,rot:0}).to(t4+.46,{a:1},.1);
 for(const q of A.casing)q.set(b2.t0+.6,{a:0});
 st.set(b2.t0+.6,{flow:0,level:.36,pile:.05,jw:12,lx:0});A.plug.set(b2.t0+.6,{a:1});A.hollow.set(b2.t0+.6,{s:0});bur.set(b2.t0+.6,{a:0});A.gp.forEach(q=>q.set(b2.t0+.6,{wipe:1}));
 const t5=t4+.5;
 A.glass.to(t5,{a:.24},.3);for(const q of[A.bone,A.pdl,A.gumL,A.gumR,A.glint])q.to(t5,{a:1},.25);A.hollow.set(t5+.1,{s:1});
 A.gumL.set(t5,{x:-40}).to(t5,{x:0},.45,'soft');A.gumR.set(t5,{x:40}).to(t5,{x:0},.45,'soft');A.bone.set(t5,{y:120}).to(t5,{y:0},.5,'soft');
 A.top.set(t5,{y:-560,a:1}).to(t5,{y:-300},.26,'in');A.bot.set(t5,{y:560,a:1}).to(t5,{y:328},.26,'in');for(const[q,d]of[[A.postL,-1],[A.postR,1]])q.set(t5,{x:d*620,a:1}).to(t5,{x:d*338},.26,'in');A.marks.to(t5+.26,{a:1},.1);
 S.sfx(t5+.24,'thud',.9);A.g.to(t5+.26,{s:1.035},.08,'out').to(t5+.34,{s:1},.4,'spring');
 // the last three grains
 [[0,-20],[.24,16],[.5,-4]].forEach(([d,x],i)=>{const u=Math.max(t5+.55,coh-.1)+d,q=S.dyn((c)=>grain(c,0,0,9,i+3),{x,y:54});A.front.add(q);q.show(u).to(u,{y:232},.42,'in').to(u,{rot:200},.42,'lin').to(u+.42,{y:225},.08,'out').to(u+.5,{y:238},.12,'in').to(hea-.1,{a:0},.2)});
 S.sfx(coh+.35,'drop',.4);
 const tag=S.group({x:CX+206,y:CY-262,z:44,px:0,py:0});tag.add(S.dyn(c=>{c.strokeStyle='#f6efdd';c.lineWidth=5;c.beginPath();c.moveTo(-14,-22);c.lineTo(0,34);c.lineTo(14,-22);c.stroke()}),S.tag('2016',{x:0,y:76,size:58,color:'cream',sub:'at 8 years',r:18}));
 const tg0=Math.max(y16-.1,t5+.2);tag.from(tg0,{y:'-=70',a:0,rot:-34},.9,'spring').sway({rot:3,period:2.6});S.sfx(tg0+.05,'pop',.6);
 A.halves(hea-.12,false,.6);st.to(hea-.1,{pile:0},.3);S.sfx(hea-.05,'slide',.8);
 const calm=S.glow({x:0,y:140,r:240,color:'#ffe9a8',a:0});A.front.add(calm);calm.to(hea+.35,{a:.5},.4,'out').to(rar+.3,{a:.0},.9,'sine');
 S.cam.to(hea-.2,{s:1.06,y:16},1.6,'sine').to(B.b5.t0-.2,{s:1,y:0},.6);

 // ========== b5: the same repair, 14 years on ==========
 const b5=B.b5,tea=at('b5','team'),kep=at('b5','kept'),wat=at('b5','watching'),y14=at('b5','14'),yrs=at('b5','years'),dis=at('b5','disease'),n62=at('b5','62%'),AX=410,FS=.97;
 A.g.to(b5.t0-.15,{x:AX,s:FS},.6,'io');tag.to(b5.t0-.15,{x:AX+200},.6,'io').to(tea-.1,{y:'+=560',rot:60},.55,'in');tag.t1=tea+.45;S.sfx(tea-.1,'drop',.5);
 const sA=kep-.1,sB=Math.max(wat+.12,sA+.55),sC=y14-.02,sD=yrs+.12; // marks 1-5, then 6-10, then 11-14
 st.to(sA,{lit:5},sB-sA,'lin').to(sB+.35,{lit:10},Math.max(.3,sC-sB-.35),'lin').to(sC+.08,{lit:14},sD-sC,'lin');
 for(let k=0;k<5;k++)S.sfx(sA+k*(sB-sA)/5,'tick',.5);S.sfx(sC,'tick',.6);S.sfx(sD,'tick',.7);
 A.crack.to(sA+.1,{reveal:.6},sB-sA,'io').to(sC,{reveal:1},.4);S.sfx(sA+.2,'tear',.4);
 A.halves(sB-.42,true,.46);
 st.set(sB-.3,{lx:22,jw:3}).to(sB-.3,{flow:.12},.1).to(sB,{pile:.06},.28,'out').to(sC-.45,{flow:.32,jw:5},.2).to(sC,{pile:.3},.4,'out').to(dis-.1,{flow:.8,jw:7},.25).to(n62-.3,{pile:.62},.5,'io').to(n62+.4,{flow:.3},.5);
 A.plug.to(dis-.1,{rot:-7,x:-4},.3,'back');S.sfx(dis-.05,'tear',.7);A.alarm.to(dis-.05,{a:.55},.25,'out').to(dis+.25,{a:.12},.5,'sine').to(dis+.8,{a:.5},.3,'out').to(dis+1.1,{a:.12},.4,'sine').to(n62-.1,{a:.7},.2,'out').to(n62+.3,{a:0},.9,'sine');S.sfx(n62-.1,'thud',.8);
 const RX=802,mk=(n,v,s,t)=>{const y=CY+NY(n)*FS,g=S.group({x:RX,y,z:30});g.add(S.dyn((c,tt)=>{const p=E.out(clamp((tt-t)/.3));c.strokeStyle='#f4c14e';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-26,0);c.lineTo(-26+22*p,0);c.stroke()}),S.text(v,{size:74,color:'enamel',x:10,y:0,align:'left'}),S.text(s,{size:36,weight:600,ls:-.01,color:'enamel',x:12,y:58,align:'left',lift:4}));g.from(t,{x:'+=60',a:0},.4,'soft').exit(B.b6.t0-.3,{x:'+=320'},.3);return g};
 mk(5,'6%','at 5 years',sB-.02);mk(10,'30%','at 10 years',sC-.02);
 const g62=S.group({x:RX,y:CY+NY(14)*FS,z:32});{const a=S.text('62%',{size:116,color:'yellow',x:10,y:6,align:'left'}),l=[['by 14 years',84],['disease again,',496],['not tooth loss',539]].map(([q,y])=>S.text(q,{size:38,weight:y>100?700:600,ls:-.01,color:y>100?'yellow':'enamel',x:10,y,align:'left',lift:4}));g62.add(a,...l);a.from(n62-.1,{s:.3,a:0},.45,'back');l.forEach((q,i)=>q.from(n62+.25+i*.14,{x:'+=30',a:0},.3,'soft'));g62.exit(B.b6.t0-.3,{x:'+=320'},.3)}

 // ========== b6: big hole, or a gum pocket ==========
 const b6=B.b6,big=at('b6','bigger'),gum=at('b6','gum'),poc=at('b6','pocket'),sod=at('b6','so'),s0=b6.t0-.22,LX=286,RX6=794,Y6=890,BB=HG(),sb=BB.st;
 BB.g.set(-1,{x:AX,s:FS}).show(s0+.02).to(s0+.02,{x:RX6,y:Y6,s:.66},.55,'io').sway({rot:.45,period:6});A.g.to(s0,{x:LX,y:Y6,s:.66},.55,'io');S.sfx(s0,'snip',.8);S.sfx(s0+.1,'whoosh',.6);
 BB.plug.set(-1,{a:1,rot:-7,x:-4});BB.crack.set(-1,{reveal:1});BB.gp.forEach(q=>q.set(-1,{wipe:1}));sb.set(-1,{level:.36,pile:.62,flow:.3,lx:22,jw:5,lit:14});
 st.to(s0,{pile:.3,lx:14,jw:3,flow:.22,level:.36},.5);A.neck.to(s0,{sx:.62},.5);sb.to(s0,{pile:.3},.5);
 // the big hole tears open
 const tb=Math.max(big-.02,s0+.5);BB.neck.to(tb,{sx:1.75},.4,'back');BB.plug.to(tb,{rot:-16,x:-9},.4,'back').to(tb,{sx:.62},.4,'io');sb.to(tb+.05,{flow:1,lx:12,jw:19},.2).to(tb+.1,{pile:.82},2.2,'sine').to(tb+.1,{level:.2},3,'lin');S.sfx(tb,'tear',.9);
 BB.g.to(tb,{s:.7,x:775},.45,'soft');A.g.to(tb,{s:.62,x:269},.45,'soft');
 const lab=(x,v,s,t,col)=>{const g=S.group({x,y:1220,z:30}),a=S.text(v,{size:86,color:col}),l=S.text(s,{size:38,weight:600,ls:-.01,color:'enamel',y:72,lift:4});g.add(a,l);a.from(t,{s:.4,a:0},.4,'back');l.from(t+.22,{y:'+=20',a:0},.3,'soft');g.exit(B.b7.t0-.3,{y:'+=180',a:0},.3);S.sfx(t,'pop',.6);return g};
 lab(RX6,'> 3 mm','hole size',at('b6','holes'),'yellow');lab(LX,'≥ 4 mm','gum pocket at the start',gum,'yellow');
 // the pocket on the small-hole tooth
 A.g.to(sod+.1,{s:.7,x:299},.5,'soft');BB.g.to(sod+.1,{s:.62,x:805},.5,'soft');
 A.gumL.to(gum-.35,{sx:.5,rot:-7},.45,'back');A.pocket.to(gum-.35,{a:1},.15);
 const probe=S.group({x:-160,y:-190,rot:10});probe.add(S.paper('M-6 0 L-10 -250 C-14 -296 -40 -316 -84 -332 L-520 -470 L-512 -500 L-72 -362 C-20 -346 8 -314 11 -250 L6 0 C4 6 -4 6 -6 0Z',{color:'#eef3f8',to:'#97a7bd',lift:10,thick:3,rough:.2,px:0,py:0,paint:c=>{c.fillStyle='#1c2436';for(const y of[-52,-112,-172])c.fillRect(-14,y,28,26)}}));A.front.add(probe);
 probe.show(gum-.4).set(gum-.41,{y:-330,x:-186}).to(gum-.4,{y:84,x:-172},.62,'soft').to(B.b7.t0-.25,{y:-420},.3,'in');probe.t1=B.b7.t0+.1;S.sfx(gum-.1,'slide',.6);
 st.to(gum+.05,{flow:.72,jw:8},.25).to(gum+.1,{pile:.72},1.5,'sine');

 // ========== b7: back to day zero, then into the neck ==========
 const b7=B.b7,rig=at('b7','right'),awa=at('b7','away'),cle=at('b7','clean'),edg=at('b7','edges'),sto=at('b7','stop'),ble=at('b7','bleeding'),sea=at('b7','seal'),mta=at('b7','mta'),r0=b7.t0-.28;
 BB.g.exit(r0,{x:'+=620',rot:9},.4,'in');A.g.to(r0,{x:CX,y:CY,s:1},.55,'io');S.sfx(r0,'whoosh',.6);
 A.gumL.to(r0+.1,{sx:1,rot:0},.4);A.pocket.to(r0+.4,{a:0},.1);
 const rw=b7.t0+.1,rd=Math.max(.6,awa-.25-rw);st.to(rw-.05,{flow:0},.05).to(rw,{lit:0},rd,'lin').to(rw,{rev:1},.1).to(rw,{pile:0},rd*.7,'sine').to(rw,{level:.62},rd,'sine').to(rw+rd-.1,{rev:0},.1);
 A.plug.to(rw+.2,{y:-150,rot:-90},.35,'out').to(rw+.35,{a:0},.2);A.crack.to(rw+.2,{reveal:0},.15);A.neck.to(rw+.1,{sx:1},.4);A.gp.forEach(q=>q.to(rw+.1,{wipe:0},rd*.8));A.hollow.to(rw+rd*.62,{s:.36},rd*.5);st.to(rw+rd*.55,{cut:138},.1).to(rw+rd*.9,{flow:.8,jw:13,lx:0},.1);S.sfx(rw,'flip',.7);for(let k=0;k<5;k++)S.sfx(rw+k*rd/5,'tick',.4);
 const zm=awa-.12,zd=Math.max(.45,cle-.22-zm);A.g.to(zm,{s:3},zd,'io');A.g.set(zm+zd+.13,{a:0});st.to(zm+zd+.1,{flow:0},.02);S.sfx(zm,'whoosh',.8);
 // macro set: the same outlines, three times larger
 const M=S.group({x:CX,y:CY,z:12}),m=n=>(M.add(n),n),sm=S.group();M.from(zm+zd-.06,{a:0},.16,'lin');sm.set(-1,{level:.5,flow:.0,pile:0,lx:0,jw:17,cut:158});
 m(S.paper(G.rect(-760,60,1520,720),{color:'bone',to:mix('bone','marrow',.4),lift:0,thick:0,rough:0,shadow:0,paint:spots(4,260,1500,560,-750,70,2.4)}));
 m(S.paper([G.offset(T3(OUT),20)[0].map(([a,b])=>[a,Math.max(b,80)])],{color:'pdl',lift:0,thick:0,rim:0,rough:1,shadow:0}));
 const pit=m(S.paper('M-120 120 C-60 104 60 104 120 120 C176 168 168 262 112 312 C60 350 -58 352 -110 314 C-170 262 -174 166 -120 120Z',{color:'#4a1a1d',to:'#260e14',lift:0,thick:0,rim:-2,shadow:0,rough:4}));
 const mg=(q,d)=>m(S.paper(T3(q),{color:'gum',to:mix('gum','pulp',.3),lift:12,thick:6,rough:2}));mg('M-420 -120 C-300 -110 -184 -96 -116 -72 C-110 -40 -128 -6 -148 24 C-156 38 -160 50 -168 58 C-220 66 -300 60 -420 52Z');mg('M420 -120 C300 -110 184 -96 116 -72 C110 -40 128 -6 148 24 C156 38 160 50 168 58 C220 66 300 60 420 52Z');
 m(S.paper(T3(OUT),{color:'enamel',to:mix('enamel','dentin',.25),lift:20,thick:6,paint:rootTint(3),rough:1.6}));
 m(S.paper(T3(DEN),{color:'dentin',to:mix('dentin','marrow',.3),lift:3,thick:0,rim:-1.5,rough:1.6,paint:c=>{c.lineCap='round';const r=rng(6);for(let i=0;i<120;i++){const a=i/120*6.283,q=150+r()*150,x=Math.cos(a)*q*1.5,y=-20+Math.sin(a)*q;c.strokeStyle='rgba(150,104,50,.16)';c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x*1.35,y*1.4+10);c.stroke()}}}));
 [CANL,CANR].forEach(q=>m(S.paper(T3(G.strip(q,[26,7])),{color:'#9c3531',to:'#6d2325',lift:0,thick:0,rim:-1.5,shadow:0,rough:1.4})));
 m(S.paper(T3(CAV),{color:'#4d2826',to:'#2c1517',lift:0,thick:0,rim:-2,shadow:0,rough:1.6}));
 // the rim: torn, then cut smooth
 const tornR=(()=>{const r=rng(17),L=[],Rr=[];for(let i=0;i<=16;i++){const y=-128+i*17.6;L.push([-(66+(i%2?30:0)*(.5+r())-(r()*8)),y]);Rr.unshift([66+(i%2?0:30)*(.5+r())-r()*8,y])}return[[...L,...Rr]]})(),neatR=[[[-92,-127],[-82,-106],[-78,-60],[-78,60],[-82,120],[-90,154],[90,154],[82,120],[78,60],[78,-60],[82,-106],[92,-127],[0,-129]]];
 const rim=m(S.morph(tornR,neatR,{color:'#321719',to:'#240e14',lift:0,thick:0,rim:-1.6,shadow:0,rough:1.6}));
 m(pileDyn(sm,3,17));m(bowlDyn(sm,3,17));m(streamDyn(sm,3,12,70));
 sm.set(-1,{flow:.9}).to(zm+zd,{level:.4},1,'lin');
 // clean: a spoon-ended hand instrument runs round the rim
 const exc=S.group({x:0,y:0});m(exc);exc.add(S.paper('M-13 -30 C-22 -70 -8 -130 36 -190 L300 -640 L352 -612 L86 -168 C48 -112 32 -74 28 -28 C30 0 16 22 -4 22 C-24 20 -28 -8 -13 -30Z',{color:'#e6ecf3',to:'#8c9bb2',lift:26,thick:6,rough:.4,px:0,py:0,paint:c=>{c.fillStyle='rgba(60,76,104,.35)';c.beginPath();c.ellipse(-1,0,13,15,.3,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(6,-60);c.quadraticCurveTo(20,-120,60,-176);c.lineTo(300,-590);c.stroke()}}));
 exc.show(cle-.32).set(cle-.33,{x:330,y:-420}).to(cle-.32,{x:-78,y:-120},.36,'soft').to(cle+.06,{y:90,rot:-7},.24,'io').to(cle+.32,{x:74,y:110,rot:8},.16,'io').to(cle+.48,{y:-128,rot:2},.26,'io').to(sto-.12,{x:420,y:-560},.3,'in');exc.t1=sto+.25;
 rim.to(cle,{m:1},Math.max(.5,edg-cle+.15),'io');S.sfx(cle,'slide',.8);S.sfx(cle+.35,'slide',.6);
 {const r=rng(8);for(let i=0;i<12;i++){const d=i<6?-1:1,u=cle+.02+(i%6)*.05+(i<6?0:.34),w=9+r()*13,q=S.paper(G.poly([[-w,-w*.4],[w*.2,-w*.7],[w,w*.1],[-w*.2,w*.7]]),{x:d*78,y:-110+(i%6)*38,color:i%3?'dentin':'#c8733f',to:'marrow',lift:12,thick:3,rough:1});m(q);q.show(u).to(u,{x:d*(120+r()*220),rot:d*(200+r()*200)},.75,'out').to(u,{y:'-='+(130+r()*150)},.36,'out').to(u+.36,{y:'+=260'},.45,'in');q.t1=u+.8}}
 // the chamber is rinsed
 sm.to(cle+.1,{level:.0},Math.max(.5,sto-cle-.1),'io').to(cle+.2,{flow:.5},.3);
 // stop the bleeding: cotton pressed into the hole
 const rod=(w,h=620)=>S.group({}).add(S.paper(`M${-w} 0 L${w} 0 L${w*.72} -120 L${w*.8} -${h} L${-w*.8} -${h} L${-w*.72} -120Z`,{color:'#e6ecf3',to:'#8c9bb2',lift:24,thick:6,rough:.3,px:0,py:0,paint:c=>{c.fillStyle='rgba(255,255,255,.55)';c.fillRect(-w*.42,-h,w*.22,h-14);c.fillStyle='rgba(50,66,96,.32)';for(const y of[-150,-172,-194])c.fillRect(-w,y,w*2,8)}}));
 const cot=S.group({x:0,y:-60}),ro1=rod(38);ro1.k.y=undefined;delete ro1.k.y;ro1.set(-1,{y:-70});
 const puff=S.paper(G.blob(0,0,104,92,{seed:6,amp:.09,lobes:7}),{color:'#fffdf6',to:'#e4dccb',lift:14,thick:5,rough:3,px:0,py:0,paint:c=>{const r=rng(4);c.lineCap='round';for(let i=0;i<46;i++){const a=r()*6.283,q=r()*78;c.strokeStyle=i%2?'rgba(170,158,134,.4)':'rgba(255,255,255,.95)';c.lineWidth=3.5;c.beginPath();c.arc(Math.cos(a)*q,Math.sin(a)*q,12+r()*24,a,a+1.4+r());c.stroke()}}});
 const stain=S.paper('M-99 14 C-84 -8 -70 26 -50 8 C-36 -6 -22 34 -2 18 C14 2 30 38 52 12 C70 -10 84 20 100 2 C102 52 62 91 0 92 C-60 91 -98 56 -99 14Z',{color:'#dd5257',to:'#b8343c',lift:0,thick:0,rim:0,shadow:0,rough:4,px:0,py:92});
 cot.add(ro1,puff,stain);m(cot);stain.set(-1,{a:0,sy:.15}).to(ble-.02,{a:1},.08).to(ble-.02,{sy:1},.6,'out');
 cot.show(sto-.2).set(sto-.21,{y:-560}).to(sto-.2,{y:-190},.45,'soft').to(ble-.22,{y:-18},.3,'io').to(ble+.1,{y:-6},.14,'out').to(ble+.26,{y:-16},.2,'sine').to(sea-.2,{y:-640},.36,'in');cot.t1=sea+.2;puff.to(ble-.1,{sx:.86,sy:1.12},.2,'out');stain.to(ble-.1,{sx:.86},.2,'out');
 sm.to(ble-.05,{flow:0},.12);S.sfx(sto-.1,'whoosh',.4);S.sfx(ble,'thud',.5);
 // seal: MTA goes in and is packed flush with the floor
 const PL='M-96 -132 C-60 -124 60 -124 96 -132 L82 -100 L78 -40 L78 66 L84 118 L94 150 C50 134 -50 134 -94 150 L-84 118 L-78 66 L-78 -40 L-82 -100Z';
 const mt=m(S.paper(PL,{color:'#fbf7ec',to:'#d3d6dc',lift:4,thick:3,rough:1.6,dir:'up',paint:mtaPaint(3)})),p2=rod(56);
 const m1=sea+.12,m2=Math.max(m1+.3,(sea+mta)/2+.12),m3=mta+.02;
 mt.set(-1,{wipe:0}).to(m1+.16,{wipe:.4},.18,'out').to(m2+.16,{wipe:.74},.18,'out').to(m3+.2,{wipe:1},.16,'out');
 [[m1,40],[m2,-60],[m3,-140]].forEach(([u,y],i)=>{const q=S.paper(G.blob(0,0,56,40,{seed:i+11,amp:.16}),{x:(i-1)*10,y:-330,color:'#fbf7ec',to:'#cfd3da',lift:14,thick:5,rough:2.4,px:0,py:0,paint:mtaPaint(2,i+3)});m(q);q.show(u-.16).to(u-.16,{y,rot:40},.32,'in');q.t1=u+.2;S.sfx(u+.14,'tap',.6)});
 p2.show(m1-.1).set(m1-.11,{y:-620}).to(m1+.02,{y:28},.2,'in').to(m1+.24,{y:-300},.2,'out').to(m2+.02,{y:-68},.2,'in').to(m2+.24,{y:-330},.2,'out').to(m3+.04,{y:-124},.2,'in').to(m3+.24,{y:-132},.1,'out').to(m3+.34,{y:-124},.14,'in').to(m3+.62,{y:-700},.35,'in');p2.t1=m3+1;
 const ml=S.text('MTA',{size:76,x:0,y:34,color:'navy',lift:2,thick:0,rim:0});m(ml);ml.from(m3+.26,{s:.4,a:0},.35,'back');S.sfx(m3+.28,'pop',.5);m(p2);
 pit.to(m3,{s:.94},.4);

 // ========== b8: what the case for speed is standing on ==========
 const b8=B.b8,gui=at('b8','guide'),imm=at('b8','immediate'),fav=at('b8','favorable'),spe=at('b8','speed'),dog=at('b8','dog'),hum=at('b8','human'),z8=b8.t0-.15;
 M.to(z8,{a:0},.14,'lin');M.t1=z8+.15;for(const n of[A.plug])n.set(z8-.3,{a:1,y:0,x:0,rot:0,sx:1});st.set(z8-.3,{level:0,pile:0,flow:0,rev:0,lit:0});A.hollow.set(z8-.3,{s:.34});A.can.forEach(q=>q.set(z8-.3,{a:.55}));
 const AS=.67,PY=1090,PX=468,A8=[672,PY-352*AS],plank=S.group({x:PX,y:PY,z:-4});
 plank.add(S.paper(G.rrect(-404,0,946,30,8),{color:'#caa766',to:'#9c7434',lift:16,thick:6,rough:.8,paint:c=>{c.strokeStyle='rgba(90,58,20,.35)';c.lineWidth=3;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-400,8+i*8);c.bezierCurveTo(-100,4+i*9,200,12+i*7,540,8+i*8);c.stroke()}}}));
 A.g.set(z8-.02,{a:1,s:3,x:CX,y:CY}).to(z8,{s:AS,x:A8[0],y:A8[1]},.75,'io');S.sfx(z8,'whoosh',.7);
 const tilt=(t,deg,d,e)=>{const r=deg*Math.PI/180,dx=A8[0]-PX,dy=A8[1]-PY;plank.to(t,{rot:deg},d,e);A.g.to(t,{rot:deg,x:PX+dx*Math.cos(r)-dy*Math.sin(r),y:PY+dx*Math.sin(r)+dy*Math.cos(r)},d,e)};
 plank.from(z8+.3,{x:'-=1100'},.5,'soft');S.sfx(z8+.75,'thud',.5);
 const bk=S.group({x:176,y:1322,z:-6});bk.add(S.paper(G.rrect(-96,-196,196,196,6),{color:'#efe6d0',to:'#cbbd9b',lift:10,thick:3}),S.paper(G.rrect(-102,-200,192,200,8),{color:'#2f5aa8',to:'#234684',lift:10,thick:5,paint:c=>{c.fillStyle='rgba(10,20,50,.35)';c.fillRect(-102,-200,22,200);c.fillStyle=PAL.enamel;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(58,700);c.fillText('AAE',6,-112);c.font=font(40,600);c.fillText('guide',6,-64);c.fillStyle='#f4c14e';c.fillRect(-44,-40,100,7)}}));
 bk.from(gui-.22,{x:'-=380'},.45,'soft').sfx(gui-.1,'thud',.6);
 const fv=S.group({x:204,y:PY-6,z:26});{const post=S.paper(G.rect(-6,-150,12,152),{color:'cream',to:'tan',lift:6,thick:2}),q1=S.tag('Immediate\nrepair',{x:0,y:-196,size:46,color:'cream',r:20}),q2=S.tag('Favorable',{x:0,y:-196,size:50,color:'green',sub:'immediate repair',r:20});fv.add(post,q1,q2);q1.to(fav-.12,{flip:90},.16,'in');q1.t1=fav+.05;q2.show(fav+.04).set(-1,{flip:-90}).to(fav+.04,{flip:0},.35,'back')}
 fv.from(imm-.12,{y:'+=60',s:.4,a:0},.45,'back').sfx(imm-.1,'pop',.6);S.sfx(fav-.05,'flip',.7);
 const rot8=(t,deg,d,e)=>{const r=deg*Math.PI/180,dx=204-PX,dy=-6;fv.to(t,{rot:deg,x:PX+dx*Math.cos(r)-dy*Math.sin(r),y:PY+dx*Math.sin(r)+dy*Math.cos(r)},d,e)};
 const T8=(t,deg,d,e)=>{tilt(t,deg,d,e);rot8(t,deg,d,e)};
 T8(at('b8','but'),-1.3,.4,'sine');T8(at('b8','case'),1.2,.5,'sine');T8(spe-.05,3.4,.5,'back');S.sfx(spe,'slide',.5);
 // dog studies carry the weight
 const DOG='M122 -58 C126 -50 122 -40 108 -38 C98 -34 88 -30 80 -30 C74 -18 70 -4 66 10 C62 24 58 30 56 44 C54 60 56 74 58 84 C62 88 66 92 64 96 L38 96 C36 80 36 62 34 44 C32 36 28 32 20 30 C-6 32 -30 30 -48 22 C-54 34 -66 40 -68 50 C-68 64 -64 76 -62 86 C-58 90 -56 94 -58 96 L-84 96 C-86 80 -90 66 -92 52 C-94 36 -98 20 -98 2 C-100 -8 -98 -18 -94 -24 C-106 -36 -118 -56 -120 -80 C-120 -88 -112 -90 -110 -82 C-106 -62 -96 -46 -82 -38 C-50 -44 -10 -42 24 -44 C36 -50 42 -62 46 -72 C44 -82 48 -92 58 -92 C64 -98 76 -98 84 -92 C92 -86 94 -78 96 -72 C104 -70 116 -68 122 -58Z';
 const db=S.group({x:PX,y:1322,z:-5});db.add(S.paper(G.rrect(-128,-202,256,202,12),{color:'cream',to:'#d9c69b',lift:16,thick:7}),S.paper(G.tf(G.svg('M40 30 L22 28 C26 50 20 70 14 84 L10 96 L32 96 C38 80 44 60 48 40Z'),{s:.76,x:-6,y:-102}),{color:'#54381f',lift:2,thick:0,rim:0}),S.paper(G.tf(G.svg('M-52 24 C-50 44 -44 60 -44 80 L-46 96 L-24 96 C-22 76 -26 56 -30 26Z'),{s:.76,x:-6,y:-102}),{color:'#54381f',lift:2,thick:0,rim:0}),S.paper(G.tf(G.svg(DOG),{s:.76,x:-6,y:-102}),{color:'#8b5a2b',to:'#6e431d',lift:5,thick:3,rough:.7,paint:c=>{c.fillStyle='#4a2d12';c.beginPath();c.ellipse(-6+.76*56,-102-.76*66,9,19,.35,0,7);c.fill();c.fillStyle='#fff6e0';c.beginPath();c.arc(-6+.76*88,-102-.76*70,3.2,0,7);c.fill();c.fillStyle='#231405';c.beginPath();c.arc(-6+.76*119,-102-.76*55,5.4,0,7);c.fill()}}));
 db.from(dog-.24,{y:'+=260'},.42,'soft').sfx(dog-.02,'thud',.8);T8(dog-.08,0,.4,'back');
 // human trials: only an outline
 const hb=S.dyn((c,t)=>{const p=clamp((t-(hum-.15))/.55);if(p<=0)return;c.strokeStyle='#f6efdd';c.lineWidth=5;c.lineCap='round';c.setLineDash([16,15]);c.globalAlpha*=p;c.beginPath();c.roundRect(-128,-184,256,186,12);c.stroke();c.setLineDash([11,11]);c.lineWidth=4.5;c.beginPath();c.arc(0,-128,23,0,7);c.stroke();c.beginPath();c.moveTo(-56,-44);c.bezierCurveTo(-56,-80,-36,-96,0,-96);c.bezierCurveTo(36,-96,56,-80,56,-44);c.closePath();c.stroke()},{x:862,y:1322,z:-7});
 const nf=S.tag('No human trial',{x:862,y:1286,size:37,color:'cream',z:28});nf.from(at('b8','trials')-.05,{s:.5,a:0},.35,'back');
 T8(hum-.05,5.6,.45,'back');T8(hum+.45,4.4,.45,'sine');T8(hum+.95,5.4,.5,'sine');S.sfx(hum,'slide',.6);

 // ========== b9: repair, then keep checking ==========
 const b9=B.b9,aut=at('b9','automatic'),ext=at('b9','extraction'),h9=at('b9','healed'),chk=at('b9','checking'),y9=at('b9','years'),n0=b9.t0-.2;
 for(const[q,d]of[[bk,0],[db,.05],[hb,.02],[nf,0],[fv,.03],[plank,.08]]){q.to(n0+d,{y:'+=560',rot:'+=8'},.45,'in');q.t1=n0+d+.46}S.sfx(n0,'drop',.6);
 A.g.to(n0+.06,{x:CX,y:CY,s:1,rot:0},.7,'soft');
 for(const[g,d]of[[BL,-1],[BR,1]])g.set(n0,{x:CX+d*640,a:1}).to(n0+.45,{x:CX+d*224},.55,'soft').to(aut-.05,{x:CX+d*200,rot:0},.14,'out').to(aut+.12,{x:CX+d*330,rot:d*-10},.35,'io').to(ext,{x:CX+d*760},.5,'in');
 S.sfx(n0+.6,'slide',.6);S.sfx(aut+.15,'snip',.7);S.sfx(ext,'whoosh',.6);
 A.halves(h9-.1,false,.6);A.gp.forEach((q,i)=>q.to(h9-.25+i*.08,{wipe:1},.6,'io'));A.core.to(h9+.1,{a:1},.25);S.sfx(h9,'slide',.7);
 const c2=S.glow({x:0,y:140,r:240,color:'#ffe9a8',a:0});A.front.add(c2);c2.to(h9+.35,{a:.45},.35,'out').to(h9+.8,{a:0},.6,'sine');
 A.g.to(chk-.12,{rot:360},1.15,'io').to(chk-.12,{s:.84},.5,'io').to(chk+.45,{s:1},.6,'back');S.sfx(chk-.05,'whoosh',.8);S.sfx(chk+1,'thud',.7);
 const ny=Math.max(y9-.05,chk+.75);st.to(ny,{lit:14},.95,'lin');for(let k=0;k<7;k++)S.sfx(ny+k*.135,'tick',.5);

 S.coverAt=los+.42;S.coverCam={s:1.12,x:0,y:40};
};
