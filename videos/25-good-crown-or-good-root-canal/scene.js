// A mix-and-match flap book: any top half (restoration) can meet any bottom half (root canal). Every study is a page that pops up from it.
const M=require('../kit2/material.js');
module.exports=(S,{K,G,D,E,PAL,Node,mix,lerp,clamp,measure,font,rng,noise1,createCanvas,lit})=>{
const at=(b,w,n)=>S.at(b,w,n)-.09,B=S.B,W=1080,TAU=Math.PI*2,LO=+(process.env.KIT_LO||1);
S.opts.frame=false;S.world('house',{gy:400});

/* ================= helpers ================= */
const sm=(p,cl=true)=>G.smooth(p,cl)[0],P=s=>typeof s==='string'?G.svg(s):s;
const half=(p,y,below)=>{const o=[],n=p.length,ins=q=>below?q[1]>=y:q[1]<=y;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],A=ins(a),Bk=ins(b);if(A)o.push(a);if(A!==Bk){const t=(y-a[1])/(b[1]-a[1]);o.push([a[0]+(b[0]-a[0])*t,y])}}return o};
const tr=(c,s)=>{c.beginPath();for(const p of P(s)){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
const lg=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,v])=>g.addColorStop(o,v));return g};
const rg=(c,x,y,r0,r1,st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);st.forEach(([o,v])=>g.addColorStop(o,v));return g};
const wash=(c,g,op='source-over',a=1)=>{c.save();c.globalCompositeOperation=op;c.globalAlpha*=a;c.fillStyle=g;c.fillRect(-2400,-2400,4800,4800);c.restore()};
// bake any group of nodes into one picture
const cache={};
const snap=(key,[x0,y0,x1,y1],res,build)=>cache[key]||(cache[key]=(()=>{const r=res*LO,g=S.group({});g.add(...build().flat());S.nodes=S.nodes.filter(n=>n!==g);const keep=['_cx','_cy','_cz','_cr','_z','_la'].map(k=>[k,S[k]]);S._cx=S._cy=S._cz=0;S._z=1;S._la=1.08;S._cr=[r,0,0,r,-x0*r,-y0*r];const cv=createCanvas(Math.ceil((x1-x0)*r),Math.ceil((y1-y0)*r));S._node(cv.getContext('2d'),g,0,[1,0,0,1,0,0],1,0);for(const[k,v]of keep)S[k]=v;return{c:cv,x:x0,y:y0,w:x1-x0,h:y1-y0}})());
const shot=(key,[x0,y0,x1,y1],res,nodes,t)=>cache[key]||(cache[key]=(()=>{const r=res*LO,keep=['_cx','_cy','_cz','_cr','_z','_la'].map(k=>[k,S[k]]);S._cx=S._cy=S._cz=0;S._z=1;S._la=1.08;S._cr=[r,0,0,r,-x0*r,-y0*r];const cv=createCanvas(Math.ceil((x1-x0)*r),Math.ceil((y1-y0)*r)),c=cv.getContext('2d');for(const n of nodes)S._node(c,n,t,[1,0,0,1,0,0],1,0);for(const[k,v]of keep)S[k]=v;return{c:cv,x:x0,y:y0,w:x1-x0,h:y1-y0}})());
const stamp=(c,p)=>c.drawImage(p.c,p.x,p.y,p.w,p.h);
const off=n=>{S.nodes=S.nodes.filter(q=>q!==n);return n};
const free=(box,draw,o)=>lit.free(S,box,draw,o);

/* ================= the split molar, in kit tooth units: crown top -310, cut -52, root tips 326 ================= */
const CUT=-52;
const GOLD='M-124 -72 C-142 -106 -192 -150 -193 -213 C-192 -270 -166 -308 -124 -310 C-94 -311 -76 -290 -52 -274 C-34 -296 -14 -309 12 -307 C38 -306 54 -286 73 -270 C94 -291 114 -302 142 -297 C182 -289 196 -246 192 -204 C187 -150 146 -106 126 -72 C104 -60 52 -56 0 -56 C-52 -56 -102 -60 -124 -72Z';
const RAMP={gold:['#64360b','#95590f','#c98a28','#e6b23f','#f5cf62','#ffe796','#fffbe4'],white:['#6b7c9c','#9dadc7','#c3cfdf','#dde4ec','#edf0f1','#faf8f1','#ffffff']};
// a crown built from about twenty cut sheets: sky light on the cusps, a dark horizon, light thrown back up from below
const crown=(R,o={})=>c=>{const q=(d,a,b,l=3.5,e={})=>M.cut(c,d,{color:typeof a==='number'?R[a]:a,to:typeof b==='number'?R[b]:b,lift:l,rough:.35,rim:1.1,tex:.22,...e});
 c.fillStyle=R[1];c.fillRect(-260,-360,520,340);
 q('M-120 -78 C-138 -112 -184 -154 -185 -213 C-184 -265 -160 -300 -124 -302 C-96 -303 -76 -282 -52 -265 C-34 -287 -14 -300 12 -299 C36 -298 54 -278 73 -261 C94 -283 114 -294 141 -289 C176 -282 188 -243 184 -203 C179 -154 142 -112 122 -78 C84 -64 42 -62 0 -62 C-42 -62 -82 -64 -120 -78Z',2,1,3);
 q('M-126 -90 C-146 -122 -177 -162 -177 -213 C-176 -260 -156 -292 -125 -294 C-98 -294 -78 -274 -53 -254 C-34 -277 -14 -292 11 -291 C34 -290 54 -270 74 -250 C94 -272 114 -285 139 -281 C166 -275 178 -243 175 -205 C171 -160 144 -122 126 -90 C84 -76 -84 -76 -126 -90Z',4,2,3);
 // three lobes, each its own sheet
 q('M-126 -286 C-102 -286 -82 -266 -58 -244 C-50 -206 -56 -162 -72 -128 C-92 -116 -112 -112 -130 -118 C-152 -146 -169 -178 -168 -214 C-166 -256 -152 -285 -126 -286Z',4,3,4);
 q('M10 -283 C32 -281 50 -264 68 -244 C74 -206 70 -162 54 -128 C30 -114 -16 -114 -36 -128 C-52 -162 -54 -206 -46 -246 C-32 -268 -12 -284 10 -283Z',4,3,4);
 q('M138 -272 C158 -267 168 -240 166 -207 C162 -172 146 -142 128 -118 C112 -112 92 -116 74 -128 C84 -162 86 -204 80 -240 C98 -262 118 -276 138 -272Z',4,3,4);
 // horizon: the dark floor mirrored in the metal
 q('M-164 -176 C-146 -152 -116 -146 -88 -156 C-76 -161 -66 -170 -58 -180 C-58 -162 -62 -144 -72 -128 C-92 -116 -112 -112 -130 -118 C-146 -136 -158 -156 -164 -176Z',1,2,2.5);
 q('M-46 -182 C-32 -160 -12 -150 10 -150 C34 -150 54 -162 68 -182 C68 -162 64 -144 54 -128 C30 -114 -16 -114 -36 -128 C-44 -144 -48 -164 -46 -182Z',1,2,2.5);
 q('M83 -182 C96 -162 112 -152 128 -152 C142 -154 154 -164 163 -180 C158 -156 144 -138 128 -118 C112 -112 92 -116 74 -128 C80 -146 84 -164 83 -182Z',1,2,2.5);
 // sky light on the cusps
 q('M-126 -278 C-104 -278 -86 -260 -68 -240 C-64 -224 -64 -210 -68 -196 C-92 -178 -132 -176 -159 -200 C-164 -236 -152 -278 -126 -278Z',5,4,3.5);
 q('M10 -275 C28 -274 44 -258 60 -240 C64 -224 64 -210 60 -198 C36 -176 -18 -176 -40 -198 C-44 -212 -44 -228 -39 -242 C-26 -262 -8 -276 10 -275Z',5,4,3.5);
 q('M137 -264 C151 -259 159 -240 158 -216 C156 -206 154 -200 151 -194 C132 -176 106 -178 91 -196 C92 -212 91 -226 88 -238 C102 -254 121 -269 137 -264Z',5,4,3.5);
 q('M-134 -270 C-120 -270 -108 -262 -98 -252 C-112 -250 -132 -240 -142 -212 C-148 -206 -153 -210 -154 -222 C-156 -248 -148 -270 -134 -270Z',6,6,2,{tex:.06});
 q('M2 -267 C16 -267 28 -260 38 -250 C20 -250 0 -240 -12 -212 C-18 -204 -26 -208 -29 -220 C-32 -242 -14 -267 2 -267Z',6,6,2,{tex:.06});
 q('M132 -256 C142 -254 148 -248 150 -240 C134 -240 120 -230 112 -210 C108 -202 101 -204 99 -214 C97 -234 116 -258 132 -256Z',6,6,2,{tex:.06});
 for(const p of[[[-55,-280],[-50,-246],[-55,-212],[-52,-168]],[[73,-276],[72,-242],[77,-208],[72,-168]]])M.hole(c,G.strip(p,t=>12*(1-t)+1.5),{color:R[0],to:R[1],depth:4,rough:.2,sh:.8,lip:'rgba(255,248,214,.7)',tex:.2});
 // bounce light, then the collar and its finish line
 q('M-132 -108 C-88 -92 -44 -100 0 -100 C44 -100 88 -92 132 -108 L122 -86 C84 -76 -84 -76 -122 -86Z',5,3,2.5);
 q('M-190 -104 C-128 -74 -60 -78 0 -78 C60 -78 128 -74 190 -104 L190 -20 L-190 -20Z',3,1,4,{paint:x=>M.foil(x,-150,-106,300,56,{a:.6,angle:-10})});
 M.lines(c,[sm([[-150,-76],[-100,-66],[-50,-64],[0,-64],[50,-64],[100,-66],[150,-76]],false)],{color:R[0],w:2,a:.65,emboss:.6})};
const CL=[[-60,-44],[-82,-4],[-99,56],[-110,126],[-114,196],[-111,256],[-106,304]],CR=[[62,-44],[80,-6],[99,46],[112,106],[118,170],[120,230],[117,304]];
const partTo=(p,y)=>{const q=sm(p,false).filter(v=>v[1]<=y);return q.filter((_,i)=>i%5===0||i===q.length-1)};
const canal=(p,k=1)=>G.strip(p,t=>(t<.12?lerp(40,31,t/.12):lerp(31,13,(t-.12)/.88))*k);
// gutta-percha: cone ends packed together, with sealer lines
const gutta=(c,shape,o={})=>M.cut(c,shape,{color:'#ff9f52',to:'#cf5f1e',lift:o.lift??5,rough:.5,rim:1.4,tex:.4,paint:q=>{const b=G.bbox(P(shape));for(let i=0;i<b.h/7;i++){const y=b.y+i*7;q.strokeStyle=i%2?'rgba(120,44,8,.24)':'rgba(255,232,196,.26)';q.lineWidth=1.5;q.beginPath();q.moveTo(b.x-4,y);q.quadraticCurveTo(b.x+b.w/2,y+5,b.x+b.w+4,y);q.stroke()}}});
const fills=(type,c)=>{const y0=[112,78];[CL,CR].forEach((p,i)=>{if(type==='full')gutta(c,canal(p,.92));if(type==='short')gutta(c,G.strip(partTo(p,y0[i]),[25,14]))});
 if(type!=='empty')M.cut(c,'M-86 -76 C-40 -66 40 -66 88 -76 L84 -44 C60 -26 40 -40 0 -42 C-40 -40 -60 -26 -82 -44Z',{color:'#c9d6e8',to:'#8fa3c2',lift:4,rough:.4,rim:1.2})};
// soft tissue in a hole eaten in the bone: a dark pit, a capsule, packed lobules
const lesionAt=(c,x,y,r,o={})=>{const R=rng(o.seed||21),b=(k,sd,a=.14,l=7)=>G.blob(x,y,r*k,r*k*.95,{seed:sd,amp:a,lobes:l});
 M.hole(c,b(1.26,5,.17,9),{color:'#3a1512',to:'#1b0a0a',depth:r*.2,rough:2,sh:.92,lip:'rgba(255,226,180,.6)'});M.cut(c,b(1.04,5,.1),{color:'#5d1219',to:'#360a10',lift:r*.09,rough:.7,rim:.8});M.cut(c,b(.94,6,.08),{color:'#8e2029',to:'#5a121b',lift:r*.06,rough:.6,rim:.9});
 const L=[];for(let i=0;i<9;i++){const a=i/9*TAU+.3;L.push([Math.cos(a)*r*.62,Math.sin(a)*r*.6,.3+R()*.08])}for(let i=0;i<5;i++){const a=i/5*TAU+.9;L.push([Math.cos(a)*r*.31,Math.sin(a)*r*.3,.3+R()*.07])}L.push([-r*.04,-r*.06,.32]);
 L.forEach(([dx,dy,k],i)=>{const u=1-Math.hypot(dx,dy)/r,q=G.blob(x+dx,y+dy,r*k,r*k*.94,{seed:i+4,amp:.1});M.cut(c,q,{color:mix('#a92a33','#ff7a6b',u*.9),to:mix('#6d1620','#c93a43',u),lift:r*.055,rough:.4,rim:.55,tex:.4,paint:g=>{g.fillStyle='rgba(255,214,200,.38)';g.beginPath();g.ellipse(x+dx-r*k*.3,y+dy-r*k*.36,r*k*.26,r*k*.13,-.6,0,7);g.fill()}})});
 for(let i=0;i<6;i++){const a=i/6*TAU+.2;M.vessels(c,{from:[x+Math.cos(a)*r*1.02,y+Math.sin(a)*r*.98],dir:a*57.3,len:r*.55,w:r*.05,color:'#8e1f2a',seed:i+3,depth:2,lift:1.2,a:.75})}};

/* ================= 1. the book ================= */
const BY=965,BS=1.06,CY=BY+CUT*BS,RX=1034; // tooth centre, scale, cut line, right edge of the leaves
const jawPic=()=>snap('jaw',[-70,560,1150,1450],1,()=>[K.jaw(S,{x:540,y:BY,s:BS,pulp:'pdl'})]);
const sunrays=(c,x,y,n,a,b)=>{for(let i=0;i<n;i++){const q=(i/n)*TAU+.06,h=TAU/n*.27;M.cut(c,[[[x+Math.cos(q-h)*90,y+Math.sin(q-h)*90],[x+Math.cos(q-h)*1300,y+Math.sin(q-h)*1300],[x+Math.cos(q+h)*1300,y+Math.sin(q+h)*1300],[x+Math.cos(q+h)*90,y+Math.sin(q+h)*90]]],{color:a,to:b,lift:5,rough:.5,tex:.4,rim:.8})}};
const CX=118; // size of the curled corner
const topOut=[[[-90,520],[RX,520],[RX,CY-CX],[RX-CX*.96,CY],[-90,CY]]];
const botOut=(()=>{const r=30,p=[[-90,CY+5],[RX-r,CY+5]];for(let k=0;k<=8;k++){const a=(-90+k*11.25)*Math.PI/180;p.push([RX-r+Math.cos(a)*r,CY+5+r+Math.sin(a)*r])}p.push([RX,1470],[-90,1470]);return[p]})();
const vivid=(q,p)=>{q.save();q.filter='saturate(1.5) contrast(1.1) brightness(1.07)';stamp(q,p);q.restore()};
const warmTop=q=>{wash(q,'rgba(255,216,150,.4)','soft-light');wash(q,lg(q,0,CY-46,0,CY,[[0,'rgba(90,30,40,0)'],[1,'rgba(90,30,40,.3)']]));for(const d of[0,1])wash(q,lg(q,d?1080:-10,0,d?850:200,0,[[0,'rgba(20,44,120,.4)'],[1,'rgba(20,44,120,0)']]))};
const topLeaf=o=>free([-90,520,RX+8,CY+10],c=>lit.cut(c,topOut,{color:'#8fb9ec',to:'#4f83cc',lift:0,th:7,edge:'#e9dcc0',rough:.7,paint:q=>{
  wash(q,rg(q,540,740,40,720,[[0,'#e2f1ff'],[.4,'#7fb6f5'],[1,'#2f6fd0']]));sunrays(q,540,800,26,'#d6ebff','#5f9fee');wash(q,rg(q,540,790,60,380,[[0,'rgba(255,238,184,.95)'],[.5,'rgba(255,232,170,.4)'],[1,'rgba(255,232,170,0)']]));
  vivid(q,jawPic());warmTop(q)}}),o);
const botLeaf=o=>free([-90,CY-2,RX+10,1470],c=>lit.cut(c,botOut,{color:'#3a2620',to:'#1c1522',lift:0,th:5,edge:'#cdb58c',rough:.7,paint:q=>{
  wash(q,'#24151c');stamp(q,jawPic());wash(q,rg(q,520,1150,120,640,[[0,'rgba(255,222,184,1)'],[.3,'rgba(226,170,146,1)'],[.55,'rgba(112,82,104,1)'],[1,'rgba(38,32,70,1)']]),'multiply',.96);
  wash(q,lg(q,0,CY,0,CY+70,[[0,'rgba(6,6,24,.75)'],[1,'rgba(6,6,24,0)']]))}}),o);
const rootArt=type=>c=>{c.save();c.translate(540,BY);c.scale(BS,BS);if(type==='short'){lesionAt(c,-108,318,62);lesionAt(c,119,322,34)}fills(type,c);c.restore()};
const crownNode=(o={})=>S.paper(GOLD,{x:540,y:BY,s:BS,px:0,py:0,color:'#e6b23f',to:'#b9791e',edge:'#7d4a10',lift:24,thick:8,plies:0,rough:.35,res:1.6,tex:.25,rim:1.2,paint:crown(RAMP[o.metal||'gold']),...o});
const curl=o=>{const A=[RX-CX*.96,CY],C=[RX,CY-CX],q=[RX-CX*.93,CY-CX*.98];return free([RX-CX-30,CY-CX-30,RX+12,CY+12],c=>{const bez=[...sm([[A[0],A[1]],[A[0]-2,A[1]-40],[q[0],q[1]]],false),...sm([[q[0],q[1]],[C[0]-44,C[1]-6],[C[0],C[1]]],false)];lit.cut(c,[bez],{color:'#fff7e2',to:'#cdb58c',lift:0,th:3,rough:.4,paint:x=>{wash(x,lg(x,q[0],q[1],q[0]+CX*.72,q[1]+CX*.74,[[0,'rgba(120,92,52,.5)'],[.35,'rgba(255,255,255,.55)'],[.75,'rgba(255,250,232,0)'],[1,'rgba(96,66,30,.6)']]))}})},{px:RX-CX*.5,py:CY-CX*.5,lift:16,...o})};
// wire rings that hold the leaves
const ring=(y,o)=>free([-60,y-60,110,y+60],c=>{lit.hole(c,G.ellipse(58,y+8,17,15),{color:'#0a0d1c',depth:7});const ar=(r0,a0,a1)=>{const p=[];for(let a=a0;a<=a1;a+=6)p.push([6+Math.cos(a*Math.PI/180)*60,y+Math.sin(a*Math.PI/180)*34]);return G.strip(p,15)};lit.cut(c,ar(0,-178,8),{color:'gold',cyl:'y',lift:7,th:4,rough:.2})},o);
const stackEdge=o=>free([RX-60,520,1120,1470],c=>{const cs=['#f6efdd','#f2bf47','#8fb3e6','#f6efdd','#d99a1f','#cfdff5'];for(let i=5;i>=0;i--){const X=RX+6+i*8,r=30;for(const up of[1,0]){const p=up?[[RX-60,520],[X,520],[X,CY-r],[X-9,CY-8],[X-r,CY],[RX-60,CY]]:[[RX-60,CY+6],[X-r,CY+6],[X-9,CY+14],[X,CY+6+r],[X,1470],[RX-60,1470]];lit.cut(c,[p],{color:cs[i],to:mix(cs[i],'ink',.35),lift:3,th:2,rough:.6})}}},o);

const T2=B.b2.t0,b1=S.group({z:-30,px:540,py:900});
{const back=S.paper(G.rect(-90,520,1260,960),{color:'#0d1228',to:'#070a18',z:-30,shadow:0,thick:0,rim:0,plies:0}),st=stackEdge({z:-16,lift:14}),bot=botLeaf({z:-10,lift:16}),art=free([330,CY,760,1420],rootArt('short'),{z:2,lift:4}),
  top=topLeaf({z:10,lift:30}),cr=crownNode({z:34}),cu=curl({z:30});
 b1.add(back,st,bot,art);
 // red heat that breathes round the root tip
 const heat=S.dyn((c,t)=>{const v=.5+.5*Math.sin(t*2.6),k=1+.5*Math.exp(-Math.pow((t-at('b1','bad'))/.28,2)),g=rg(c,426,1303,8,190,[[0,`rgba(255,96,60,${(.42+.2*v)*k})`],[.4,`rgba(240,60,50,${(.2+.1*v)*k})`],[1,'rgba(230,40,50,0)']]);c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(220,1100,420,420);c.globalCompositeOperation='source-over'},{z:4});
 b1.add(heat,top,cr,cu,...[668,752,836].map(y=>ring(y,{z:46,lift:14})),...[968,1062,1156,1250].map(y=>ring(y,{z:46,lift:14})));
 // a sheet of gold foil rolls down over the roots, and will not stay
 const FX=316,FW=448,FH=452,foilPic=()=>cache.foil||(cache.foil=(()=>{const r=1.3*LO,cv=createCanvas(FW*r,FH*r),c=cv.getContext('2d');c.scale(r,r);c.translate(-FX,-CY);const R=RAMP.gold;wash(c,lg(c,FX,CY,FX+FW,CY+FH,[[0,'#ffe08a'],[.3,'#e8b440'],[.6,'#c88a28'],[1,'#8f560f']]));
   // embossed roots: what the crown would like you to believe
   c.save();c.translate(540,BY);c.scale(BS,BS);const rt=[half(G.svg(D.lowerMolar)[0],CUT,true)];M.plies(c,rt,{n:4,step:9,color:'#d79a2e',to:'#ffe9a8',lift:6,rough:.5,tex:.3});for(const p of[CL,CR])M.hole(c,canal(p,.8),{color:'#9c5f16',to:'#c98a28',depth:5,rough:.3,lip:'rgba(255,250,220,.7)'});c.restore();
   M.foil(c,FX,CY,FW,FH,{a:.55,angle:-32});const cr=rng(8);for(let i=0;i<26;i++){const x=FX+cr()*FW,y=CY+cr()*FH,a=cr()*TAU,l=26+cr()*70;M.lines(c,[[[x,y],[x+Math.cos(a)*l*.5+6,y+Math.sin(a)*l*.5],[x+Math.cos(a)*l,y+Math.sin(a)*l]]],{color:'#6e3d0d',w:1.6,a:.3,emboss:.8,taper:true})}return cv})());
 const foil=S.dyn((c,t,n)=>{const p=n.get('m',t);if(p<=.004)return;const cv=foilPic(),h=FH*p,r=cv.width/FW,R=lerp(34,17,p),wob=n.get('shade',t)*Math.sin(t*34)*3;c.save();c.translate(wob,0);
   c.fillStyle='rgba(4,4,18,.5)';c.filter='blur(9px)';c.fillRect(FX+12,CY,FW+4,h+R*1.5);c.filter='none';c.drawImage(cv,0,0,cv.width,h*r,FX,CY,FW,h);
   let g=lg(c,0,CY,0,CY+60,[[0,'rgba(40,16,4,.6)'],[1,'rgba(40,16,4,0)']]);c.fillStyle=g;c.fillRect(FX,CY,FW,Math.min(60,h));g=lg(c,0,CY+h-70,0,CY+h,[[0,'rgba(60,26,4,0)'],[1,'rgba(60,26,4,.6)']]);c.fillStyle=g;c.fillRect(FX,Math.max(CY,CY+h-70),FW,Math.min(70,h));
   // the roll
   const Y=CY+h-R*.4;c.fillStyle=lg(c,0,Y,0,Y+R*2,[[0,'#8f560f'],[.18,'#f4ca5c'],[.34,'#fffbe4'],[.5,'#eab742'],[.74,'#a86a1a'],[.9,'#6e3d0d'],[1,'#b97c22']]);c.beginPath();c.roundRect(FX-7,Y,FW+14,R*2,R*.9);c.fill();c.strokeStyle='rgba(80,40,6,.5)';c.lineWidth=1.6;for(let i=1;i<4;i++){c.beginPath();c.moveTo(FX,Y+R*2*i/4+Math.sin(p*20+i)*2);c.lineTo(FX+FW,Y+R*2*i/4+Math.sin(p*20+i+1)*2);c.stroke()}
   for(const X of[FX-7,FX+FW+7]){c.fillStyle='#7a4511';c.beginPath();c.ellipse(X,Y+R,R*.34,R*.98,0,0,7);c.fill();c.strokeStyle='#f4ca5c';c.lineWidth=2.4;for(let k=.8;k>.1;k-=.26){c.beginPath();c.ellipse(X,Y+R,R*.34*k,R*.98*k,0,0,7);c.stroke()}}c.restore()},{z:14,m:0});
 const tc=at('b1','crown'),ts=at('b1','save'),td=at('b1',"don't"),ti=at('b1','it',0);
 foil.to(ts,{m:.98},at('b1','canal')-ts,'io').to(td-.02,{shade:1},.05).to(td+.02,{m:0},.34,'in').to(td+.3,{shade:0},.1);
 b1.add(foil);b1.kids.splice(b1.kids.indexOf(foil),1);b1.kids.splice(b1.kids.indexOf(top),0,foil);
 // sheen across the metal, a glint on the cusp, and a jolt when the foil lets go
 const sheen=S.dyn((c,t,n)=>{const v=n.get('m',t);if(v<=0||v>=1)return;c.save();c.translate(540,BY);c.scale(BS,BS);tr(c,GOLD);c.clip();c.globalCompositeOperation='screen';const X=lerp(-330,330,v);c.fillStyle=lg(c,X-80,0,X+80,60,[[0,'rgba(255,248,214,0)'],[.5,'rgba(255,250,226,.9)'],[1,'rgba(255,248,214,0)']]);c.fillRect(-260,-340,520,320);c.restore()},{z:35,m:0});
 sheen.to(.12,{m:1},.8,'sine').set(tc-.05,{m:0}).to(tc,{m:1},.75,'sine').set(td+.3,{m:0});
 const glint=S.dyn((c,t,n)=>{const v=n.get('m',t);if(v<=0)return;c.save();c.translate(424,676);c.rotate(.2+v*.5);c.globalCompositeOperation='screen';c.fillStyle=`rgba(255,250,224,${v})`;for(let k=0;k<4;k++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(5,-6,0,-92*v);c.quadraticCurveTo(-5,-6,0,0);c.fill()}c.restore()},{z:36,m:0});
 glint.to(tc+.12,{m:1},.2,'out').to(tc+.34,{m:0},.5,'in');b1.add(sheen,glint);
 cr.to(tc,{s:BS*1.035},.2,'out').to(tc+.2,{s:BS},.55,'spring').to(td+.3,{y:'-=9'},.09,'out').to(td+.39,{y:'+=9'},.45,'bounce');
 S.sfx(tc,'pop',.5).sfx(ts,'slide',.7).sfx(td,'snip',.5).sfx(td+.03,'whoosh',.8).sfx(td+.32,'thud',.6);
 top.from(0,{rot:-.5,y:'-=5'},.7,'soft');b1.set(-1,{s:1.035}).to(.02,{s:1},1.5,'out').to(td+.34,{s:1.13,x:50,y:-58},1.05,'io');S.sfx(td+.5,'slide',.3);
 b1.hide(T2+1.2);S.coverAt=tc+.3;S.coverCam={s:1.05,x:0,y:62}}

/* ================= page turn: every leaf bends, the free edge leads ================= */
const paper0=()=>cache.paper0||(cache.paper0=(()=>{const cv=createCanvas(8,8),c=cv.getContext('2d');c.fillStyle='#fbeecb';c.fillRect(0,0,8,8);return cv})());
const turnLeaf=(c,pic,p,o={})=>{if(p<=0){c.drawImage(pic.c,pic.x,pic.y,pic.w,pic.h);return}if(p>=1)return;const hx=o.hinge??-20,w=pic.x+pic.w-hx,N=84,F=2300,Yc=1000,du=w/N,pts=[[0,0,0]];let X=0,Z=0;for(let i=0;i<N;i++){const u=(i+.5)/N,th=Math.PI*.98*clamp(p*1.75-.75*(1-u));X+=Math.cos(th)*du;Z+=Math.sin(th)*du;pts.push([X,Z,th])}
 const sc=q=>{const k=F/(F-q[1]*.62);return[540+(hx+q[0]-540)*k,k]},e=sc(pts[N]);
 c.save();c.fillStyle=lg(c,e[0]-60,0,e[0]+190,0,[[0,'rgba(3,5,20,.55)'],[1,'rgba(3,5,20,0)']]);c.globalAlpha=1-p*.7;if(p<.72)c.fillRect(-60,pic.y,e[0]+260,pic.h);c.restore();
 const r=pic.c.width/pic.w;for(let i=0;i<N;i++){const a=sc(pts[i]),b=sc(pts[i+1]),th=pts[i+1][2],k=(a[1]+b[1])/2,x0=Math.min(a[0],b[0])-.5,dw=Math.abs(b[0]-a[0])+1.1,y0=Yc+(pic.y-Yc)*k,h=pic.h*k;if(x0>1100||x0+dw<-20)continue;const front=b[0]>=a[0];
  if(front)c.drawImage(pic.c,(hx+i*du-pic.x)*r,0,du*r,pic.c.height,x0,y0,dw,h);else{c.drawImage(paper0(),0,0,8,8,x0,y0,dw,h);c.save();c.globalAlpha*=.2;c.globalCompositeOperation='multiply';c.drawImage(pic.c,(hx+i*du-pic.x)*r,0,du*r,pic.c.height,x0,y0,dw,h);c.restore()}
  const s=Math.sin(th),d=front?.62*s*s:.05+.46*Math.pow(Math.max(0,s),2);c.fillStyle=`rgba(8,8,30,${d.toFixed(3)})`;c.fillRect(x0,y0,dw,h);const g=Math.exp(-Math.pow((th-.62)/.26,2))*.2;if(g>.02){c.fillStyle=`rgba(255,250,228,${g.toFixed(3)})`;c.fillRect(x0,y0,dw,h)}}};

/* ================= split sculptures: one half good, one half poor ================= */
const art=(key,[x0,y0,x1,y1],res,draw)=>cache[key]||(cache[key]=(()=>{const r=res*LO,cv=createCanvas(Math.ceil((x1-x0)*r),Math.ceil((y1-y0)*r)),c=cv.getContext('2d');c.scale(r,r);c.translate(-x0,-y0);draw(c);return{c:cv,x:x0,y:y0,w:x1-x0,h:y1-y0}})());
const tint=(key,p,col)=>cache[key]||(cache[key]=(()=>{const cv=createCanvas(p.c.width,p.c.height),c=cv.getContext('2d');c.drawImage(p.c,0,0);c.globalCompositeOperation='source-in';c.fillStyle=col;c.fillRect(0,0,cv.width,cv.height);return{...p,c:cv}})());
const slab=(c,key,p,th,col)=>{const d=tint(key+'e'+col,p,col);for(let i=th;i>0;i-=1)c.drawImage(d.c,p.x+i*.45,p.y+i,p.w,p.h);stamp(c,p)};
const ktooth=(r=1.2)=>snap('ktooth'+r,[-215,-330,215,345],r,()=>[K.tooth(S,{x:0,y:0,s:1,pulp:'pdl'})]);
const STUMP='M-119 -50 C-113 -128 -106 -176 -91 -201 C-76 -220 -56 -207 -34 -198 C-12 -208 14 -211 36 -197 C56 -207 78 -219 94 -199 C108 -174 114 -128 121 -50Z';
const decay=(c,L)=>{for(const[x,y,r,sd]of L){M.hole(c,G.blob(x,y,r*1.15,r,{seed:sd,amp:.24,lobes:8}),{color:'#3a1a10',to:'#120807',depth:6,rough:1.4,sh:.9});for(let i=0;i<5;i++){const a=i*1.3+sd;M.cut(c,G.blob(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.45,r*.3,r*.26,{seed:i+sd,amp:.3}),{color:'#6d3b1c',to:'#3a1d10',lift:2,rough:.8})}}};
const HALF={
 gold:c=>crown(RAMP.gold)(c),white:c=>crown(RAMP.white)(c),
 // a restoration that no longer fits: tipped, chipped, open at the margin, decay beneath
 bad:R=>c=>{M.cut(c,STUMP,{color:'#d9b06c',to:'#9c6c34',lift:4,rough:.6,paint:q=>M.lines(q,[-96,-70,-40,0,40,70,96].map(x=>[[x,-205],[x*1.04,-130],[x*1.1,-50]]),{color:'#7a4a1c',w:2,a:.35})});decay(c,[[98,-92,34,3],[-106,-84,20,6],[58,-74,18,9]]);
  c.save();c.translate(-10,-26);c.rotate(-.115);const p=G.svg(GOLD)[0],cutq=[[60,-120],[96,-140],[112,-104],[150,-116],[230,-90],[230,-20],[40,-20]],sh=art('chip'+R[3],[-215,-330,215,-40],1.2,x=>{x.save();tr(x,GOLD);x.clip();crown(R)(x);x.restore();x.globalCompositeOperation='destination-out';x.fillStyle='#000';tr(x,[cutq]);x.fill();x.lineWidth=5;x.lineJoin='round';x.beginPath();[[20,-306],[30,-262],[14,-226],[36,-190],[26,-158],[62,-122]].forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke()});c.shadowColor='rgba(3,8,28,.7)';c.shadowBlur=12;c.shadowOffsetX=4;c.shadowOffsetY=9;slab(c,'chip'+R[3],sh,5,R[0]);c.restore()}};
const topArt=(kind,dim,r=1.2)=>art('top'+kind+dim+(r===1.2?'':'r'+r),[-225,-350,225,CUT+2],r,c=>{c.save();c.beginPath();c.rect(-240,-360,480,360+CUT);c.clip();if(kind==='gold'||kind==='white'){tr(c,GOLD);c.save();c.clip();HALF[kind](c);c.restore()}else HALF.bad(RAMP[kind==='goldbad'?'gold':'white'])(c);c.restore();if(dim){c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(34,38,78,${dim})`;c.fillRect(-300,-400,600,500)}});
const botArt=(kind,dim,r=1.2)=>art('bot'+kind+dim+(r===1.2?'':'r'+r),[-215,CUT-2,215,345],r,c=>{c.save();c.beginPath();c.rect(-240,CUT,480,500);c.clip();c.save();tr(c,D.lowerMolar);c.clip();stamp(c,ktooth(r));c.restore();fills(kind,c);c.restore();if(dim){c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(34,38,78,${dim})`;c.fillRect(-300,-100,600,600)}});
// two halves that never quite meet
const split=(top,bot,{x=0,y=0,s=1,z=0,gap=9,dimT=0,dimB=0,shift=0,...o}={})=>{const g=S.group({x,y,s,z,...o}),tp=topArt(top,dimT),bp=botArt.bind(null,bot,dimB);
 g.bot=free([-215,CUT-2,222,352],c=>slab(c,'bot'+bot+dimB,bp(),6,'#8a6430'),{lift:12});g.top=free([-225,-350,234,CUT+10],c=>slab(c,'top'+top+dimT,tp,6,top.startsWith('gold')?'#7d4a10':'#66789a'),{x:shift,y:-gap,lift:14});if(o.back!==null)g.back=free([-222,-345,236,360],c=>{const full=G.svg(D.lowerMolar)[0].filter((_,i)=>i%3===0),bad=top.endsWith('bad'),q=G.offset([bad?half(full,CUT-26,true):full],13);if(bad)lit.cut(c,[sm(G.offset([G.svg(STUMP)[0].filter((_,i)=>i%3===0)],15)[0].filter((_,i)=>i%3===0))],{color:'#2c2350',to:'#1d1a3c',lift:0,th:0,rough:.8,rim:0});lit.cut(c,[sm(q[0].filter((_,i)=>i%3===0))],{color:o.back||'#2c2350',to:mix(o.back||'#2c2350','ink',.45),lift:0,th:4,rough:.8})},{lift:18});g.add(...[g.back,g.bot,g.top].filter(Boolean));return g};

/* ================= 2 and 3. two studies, one yardstick: PX pixels for every percent, both from the same zero ================= */
const Z0=1312,PX=3.3,XL=272,XR=808,TS=.53,T3=B.b3.t0,T4=B.b4.t0;
const plinth=(txt,o)=>free([-196,-52,200,6],c=>{lit.cut(c,'M-190 -14 L190 -14 L190 0 L-190 0Z',{color:'brass',lift:2,th:4,rough:.3});lit.cut(c,G.rrect(-178,-50,356,40,5),{color:'#20263f',to:'#141a30',lift:3,th:2,rough:.4,paint:q=>{q.strokeStyle='rgba(244,202,92,.7)';q.lineWidth=2;q.strokeRect(-173,-45,346,30)}});lit.txt(c,txt,0,-19,35,{color:'#ffe7a8',max:330})},{lift:10,...o});

{const T0=T2-.12,g=S.group({z:-120});g.show(T0-.4).hide(T3+.9);
 const sky=free([-90,520,1170,1480],c=>{lit.cut(c,G.rect(-90,520,1260,960),{color:'#7a3f3a',lift:0,th:0,rough:0,rim:0,paint:q=>{wash(q,lg(q,0,560,0,1320,[[0,'#33284f'],[.3,'#7a3d52'],[.62,'#d9743c'],[1,'#ffc766']]));
   for(const[r,v,l]of[[430,'#e98b45',9],[360,'#f3a450',8],[290,'#fbbd5c',8],[222,'#ffd77c',7],[156,'#fff0b8',6]])M.cut(q,G.ellipse(540,1010,r),{color:v,to:mix(v,'#d9743c',.35),lift:l,rough:1,tex:.4,rim:.9});
   for(const[x,y,w,v,sd]of[[150,700,420,'#9a4f58',2],[930,668,380,'#8a4660',5],[860,812,300,'#c7694a',7],[210,860,260,'#d27b4b',9],[560,742,250,'#a9565a',11]]){const p=[];for(let i=0;i<=24;i++){const u=i/24;p.push([x-w/2+u*w,y-Math.pow(Math.sin(u*Math.PI),.7)*(20+10*Math.sin(u*9+sd))])}M.cut(q,[[...p,[x+w/2-20,y+9],[x-w/2+30,y+7]]],{color:v,to:mix(v,'#ffc766',.35),lift:7,rough:1})}}})},{z:-190,shadow:0});
 // skyline: x, width, height, roof
 const R=rng(12),wins=[],roof=(k,x,w,y)=>k==='flat'?[[x,y],[x+w,y]]:k==='step'?[[x,y+34],[x+w*.18,y+34],[x+w*.18,y+16],[x+w*.32,y+16],[x+w*.32,y],[x+w*.68,y],[x+w*.68,y+16],[x+w*.82,y+16],[x+w*.82,y+34],[x+w,y+34]]:k==='spire'?[[x,y+70],[x+w*.2,y+40],[x+w*.36,y+34],[x+w*.47,y+6],[x+w*.49,y-52],[x+w*.51,y-52],[x+w*.53,y+6],[x+w*.64,y+34],[x+w*.8,y+40],[x+w,y+70]]:[[x,y+44],[x+w*.5,y],[x+w,y+44]];
 const tower=(c,x,w,h,k,a,b,o={})=>{const y=Z0-h,p=[...roof(k,x,w,y),[x+w,Z0+60],[x,Z0+60]];lit.cut(c,[p],{color:a,to:b,lift:o.lift??7,th:3,rough:.5});const top=y+(k==='flat'?14:k==='spire'?82:k==='step'?46:56),nx=Math.max(2,Math.floor((w-14)/13)),dx=(w-10)/nx;for(let j=0;top+j*17<Z0-26;j++)for(let i=0;i<nx;i++){const X=x+5+i*dx+dx*.2,Yy=top+j*17;c.fillStyle='rgba(20,10,24,.42)';c.fillRect(X,Yy,dx*.56,9);if(R()<(o.p??.5))wins.push([X,Yy,dx*.56,9,R()])}};
 const far=free([-90,700,1170,1380],c=>{for(const[x,w,h,k]of[[-60,90,250,'flat'],[40,70,330,'step'],[118,96,270,'flat'],[222,70,290,'step'],[300,80,300,'flat'],[388,62,372,'spire'],[628,66,330,'spire'],[700,84,320,'flat'],[776,80,300,'step'],[858,92,300,'step'],[960,70,360,'flat'],[1040,110,260,'flat']])tower(c,x,w,h,k,'#b8643f','#e08d4c',{lift:5,p:0})},{z:-150,lift:9});
 const mid=free([-90,640,1170,1380],c=>{for(const[x,w,h,k]of[[-70,120,210,'flat'],[58,92,300,'flat'],[156,110,236,'step'],[356,66,250,'flat'],[650,70,270,'flat'],[724,104,226,'flat'],[838,84,262,'step'],[930,104,250,'step'],[1040,120,300,'flat']])tower(c,x,w,h,k,'#6d3543','#9b4d46',{p:.5});
  // City Hall, the clock tower with its small figure on top
  const q=(p,a,b,l=5)=>lit.cut(c,p,{color:a,to:b,lift:l,th:3,rough:.4}),X=540;q([[[X-108,Z0+60],[X-108,Z0-178],[X-92,Z0-206],[X-62,Z0-206],[X-62,Z0-178],[X+62,Z0-178],[X+62,Z0-206],[X+92,Z0-206],[X+108,Z0-178],[X+108,Z0+60]]],'#5b2c40','#7d3d45',9);
  for(let j=0;j<8;j++)for(let i=0;i<13;i++){if(Math.abs(i-6)<3&&j<1)continue;const x=X-100+i*15.6,y=Z0-164+j*20;c.fillStyle='rgba(20,10,24,.5)';c.fillRect(x,y,8,12);if(R()<.55)wins.push([x,y,8,12,R()])}
  q([[[X-46,Z0-160],[X-46,Z0-330],[X-36,Z0-346],[X+36,Z0-346],[X+46,Z0-330],[X+46,Z0-160]]],'#693449','#8a4549',8);q([[[X-36,Z0-340],[X-30,Z0-398],[X-22,Z0-420],[X+22,Z0-420],[X+30,Z0-398],[X+36,Z0-340]]],'#5b2c40','#7d3d45',6);q(G.ellipse(X,Z0-376,20),'#ffe9a8','#f0b64a',4);lit.line(c,[[X,Z0-376],[X,Z0-389]],{color:'#5b2c40',w:3});lit.line(c,[[X,Z0-376],[X+9,Z0-371]],{color:'#5b2c40',w:3});
  q([[[X-18,Z0-418],[X-13,Z0-446],[X,Z0-458],[X+13,Z0-446],[X+18,Z0-418]]],'#693449','#8a4549',5);q('M534 850 L531 834 L535 822 L533 816 L540 808 L547 816 L545 822 L556 830 L554 834 L548 834 L546 850Z','#4a2438','#5b2c40',3);for(let j=0;j<8;j++)for(const x of[X-26,X-6,X+14]){const y=Z0-316+j*20;c.fillStyle='rgba(20,10,24,.5)';c.fillRect(x,y,9,12);if(R()<.6)wins.push([x,y,9,12,R()])}},{z:-112,lift:16});
 // every lit window, switched on in one sweep when the thousand teeth are named
 const glowW=free([-90,640,1170,1380],c=>{for(const[x,y,w,h,k]of wins){c.fillStyle=k<.2?'#fff3c4':k<.6?'#ffd36e':'#ffb347';c.shadowColor='rgba(255,190,80,.9)';c.shadowBlur=7*LO;c.fillRect(x,y,w,h)}},{z:-112,shadow:0,tex:0,dir:'right'});
 const row=free([-90,1120,1170,1480],c=>{let x=-80,i=0;const cs=['#4a2036','#5c2a38','#3f1f3a','#663040','#4d2440'];while(x<1160){const w=66+((i*37)%30),h=96+((i*53)%46);lit.cut(c,[[[x,Z0-h],[x+w,Z0-h],[x+w,Z0+170],[x,Z0+170]]],{color:cs[i%5],to:mix(cs[i%5],'ink',.3),lift:6,th:3,rough:.5});lit.cut(c,[[[x-3,Z0-h],[x+w+3,Z0-h],[x+w-2,Z0-h+10],[x+2,Z0-h+10]]],{color:'#8a5148',lift:3,th:2,rough:.3});for(let j=0;j<4;j++)for(let k=0;k<2;k++){const X=x+w*(.2+k*.38),Y=Z0-h+20+j*30;if(Y>Z0-18)continue;c.fillStyle=(i*7+j*3+k)%4?'rgba(12,8,24,.6)':'#f0a94a';c.fillRect(X,Y,w*.2,17);c.strokeStyle='rgba(235,190,140,.35)';c.lineWidth=1.4;c.strokeRect(X,Y,w*.2,17)}x+=w+1;i++}},{z:-84,lift:16});
 // the two results, built storey by storey
 const block=(v,num,x,win)=>{const h=v*PX,w=404;return free([-w/2-8,-h-8,w/2+12,60],c=>{const A=win?'#f0b94a':'#8f98b5',Bc=win?'#a8641c':'#4a5478';lit.cut(c,G.rect(-w/2,-h,w,h+60),{color:A,to:Bc,lift:0,th:6,rough:.4,paint:q=>{for(let i=1;i<=v;i++){const y=-i*PX;q.fillStyle=i%10?'rgba(20,10,30,.16)':'rgba(20,10,30,.42)';q.fillRect(-w/2,y,w,i%10?1.1:2.2);q.fillStyle='rgba(255,246,214,.2)';q.fillRect(-w/2,y+1.3,w,.9)}
    for(const d of[-1,1])for(let i=0;i<Math.floor(h/PX/5);i++){const y=-(i+1)*PX*5+4;for(const k of[0]){q.fillStyle='rgba(16,12,36,.62)';q.fillRect(d*(w/2-24)-9,y,18,11);q.fillStyle='rgba(255,226,150,.85)';if((i*3+(d+1))%3)q.fillRect(d*(w/2-24)-9,y,18,4)}}
    M.foil(q,-w/2,-h,w,h,{a:win?.5:.2,angle:-30})}});lit.cut(c,G.rect(-w/2-6,-h-5,w+12,12),{color:win?'gold':'steel',lift:3,th:3,rough:.3});lit.txt(c,num,0,-h+124,132,{color:win?'#2a1405':'#f4f6ff',w:800})},{x,y:Z0,py:0,lift:20})};
 const mk=(side,x)=>{const q=S.group({z:-30}),L=side==='L',v=L?68:44;q.v=v;q.b0=block(v,v+'%',x,false);q.add(q.b0);if(L){q.b1=block(v,v+'%',x,true);q.add(q.b1)}q.ride=S.group({y:Z0});q.t=split(L?'white':'whitebad',L?'short':'full',{x,y:-64-326*TS,s:TS,z:20,dimT:L?0:.3,dimB:L?.3:0});q.p=plinth(L?'Good restoration':'Good root filling',{x,z:24});q.ride.add(q.p,q.t);return q};
 const A=mk('L',XL),C=mk('R',XR);
 const street=free([-90,Z0-14,1170,1500],c=>{lit.cut(c,G.rect(-90,Z0,1260,190),{color:'#2b2140',to:'#171a33',lift:0,th:0,rough:.6,rim:1.6});lit.cut(c,G.rect(-90,Z0-3,1260,9),{color:'gold',lift:4,th:2,rough:.4});for(let i=0;i<26;i++)lit.cut(c,[[[-60+i*48,Z0+30],[-34+i*48,Z0+30],[-38+i*48,Z0+38],[-66+i*48,Z0+38]]],{color:'#5c4a63',lift:1,th:1,rough:.4})},{z:10,lift:14});
 const lamp=free([-60,-660,60,120],c=>{lit.cut(c,'M-9 120 L-6 -470 L6 -470 L9 120Z',{color:'#1a1630',to:'#0f0d20',lift:4,th:4});lit.cut(c,'M-24 -470 L24 -470 L16 -454 L-16 -454Z',{color:'#241d3c',lift:3,th:2});lit.cut(c,'M-24 -470 L-34 -556 L34 -556 L24 -470Z',{color:'#ffe9a8',to:'#f0a43c',lift:0,th:0,rough:.3});lit.cut(c,'M-42 -556 L0 -604 L42 -556Z',{color:'#1a1630',lift:4,th:3});lit.cut(c,G.ellipse(0,-610,7),{color:'#1a1630',lift:2});for(const x of[-11,11])lit.line(c,[[x,-470],[x*1.35,-556]],{color:'#1a1630',w:4})},{x:1052,y:1330,z:70,lift:30});
 const lglow=S.glow({x:1052,y:818,r:190,color:'#ffb84a',a:.55,z:72});
 g.add(sky,far,mid,glowW,row,A,C,street,lamp,lglow);const rides=S.group({z:-100});rides.add(A.ride,C.ride);rides.show(T0-.4).hide(T4+.4);
 // pop up out of the page
 for(const[n,d]of[[far,.18],[mid,.28],[row,.36]]){n.py=Z0;n.set(-1,{fold:89}).to(T0+d,{fold:0},.75,'spring')}
 lamp.from(T0+.35,{y:'+=700'},.6,'soft');lglow.from(T0+.9,{a:0},.4);
 for(const[q,d]of[[A,.3],[C,.4]]){q.p.from(T0+d,{y:120},.5,'soft');q.t.bot.from(T0+d+.06,{y:640},.62,'soft')}
 A.t.top.from(at('b2','yes'),{y:-520,rot:-16},.5,'bounce');C.t.top.from(at('b2','ray'),{y:-520,rot:14},.5,'bounce');A.t.back.show(at('b2','yes')+.19);C.t.back.show(at('b2','ray')+.19);S.sfx(at('b2','yes')+.17,'thud',.6).sfx(at('b2','ray')+.17,'thud',.5);
 const t95=at('b2','1995'),tk=at('b2','thousand'),tr1=at('b2','restoration'),tb=at('b2','beat');
 glowW.from(tk-.1,{wipe:0},1.1,'io');S.sfx(tk-.05,'tick',.6).sfx(tk+.25,'tick',.5).sfx(tk+.6,'tick',.5);
 // both rise to 44, then the better restorations keep going to 68
 const rise=(blocks,ride,seg)=>{for(const n of blocks)n.set(-1,{a:0}).set(seg[0][0]-.01,{a:1,y:Z0+n.v*PX+9});let y=0;for(const[t,to,d,e]of seg){for(const n of blocks)n.to(t,{y:'-='+((to-y)*PX+(y?0:9))},d,e);ride.to(t,{y:'-='+(to-y)*PX},d,e);y=to}};
 const d1=Math.max(.35,tb-tr1);A.b0.v=A.b1.v=68;C.b0.v=44;rise([A.b0,A.b1],A.ride,[[tr1,44,d1,'io'],[tb,68,.6,'back']]);rise([C.b0],C.ride,[[tr1,44,d1,'io']]);A.b1.set(tr1-.005,{a:0}).to(tb+.12,{a:1},.4,'out');
 A.t.to(tb+.55,{s:TS*1.05},.18,'out').to(tb+.73,{s:TS},.5,'spring');S.sfx(tr1,'slide',.7).sfx(tb+.1,'slide',.6).sfx(tb+.5,'pop',.7);
 // everything drops back to zero before the years go by
 for(const[q,v]of[[A,68],[C,44]]){for(const n of[q.b0,q.b1])n&&n.to(T3-.06,{y:'+='+(v*PX+9)},.34,'in');q.ride.to(T3-.06,{y:'+='+v*PX},.34,'in')}
 g.hide(T3+.3);S.b2set={sky,far,mid,glowW,row,blocks:[A,C]};S.b2root=g;

 /* ---------- five years go by: 1996, 1997, 1998, 1999 turn past behind the teeth ---------- */
 const years=[['1996','#b65f48','#5b2f4a'],['1997','#8f5a70','#432f58'],['1998','#6a6393','#2f355f'],['1999','#5479b0','#22406f']],yr=(i)=>art('yr'+i,[-90,520,1110,1480],.8,c=>{const[t,a,b]=years[i];lit.cut(c,G.rect(-90,520,1196,960),{color:a,to:b,lift:0,th:6,edge:'#e9dcc0',rough:.6,paint:q=>{for(let k=0;k<9;k++)M.cut(q,G.hill(1500-k*0-(8-k)*92,{amp:26,seed:i*9+k+3,waves:1.4+k*.12,x0:-120,x1:1140}),{color:mix(a,b,.25+k*.09),lift:6,rough:1,tex:.5});lit.hole(q,G.rrect(300,700,480,190,20),{color:mix(b,'ink',.5),depth:9});lit.txt(q,t,540,857,170,{color:'#ffe9b0',w:800})}})});
 const cityPic=()=>snap('city',[-90,520,1110,1480],.8,()=>{const k=[sky,far,mid,glowW,row,street,lamp].map(n=>{const m=S.dyn((c)=>{const q=n.bake();c.drawImage(q.face,q.x,q.y,q.w,q.h)},{x:n.get('x',T3-.1),y:n.get('y',T3-.1)});return m});return k});
 const f0=T3+.2,fd=.46,fs2=.2,flips=S.dyn((c,t)=>{for(let i=4;i>=0;i--){const p=clamp((t-f0-i*fs2)/fd);if(p>=1)continue;const pr=i?clamp((t-f0-(i-1)*fs2)/fd):1;if(i&&pr<=0)continue;turnLeaf(c,i?yr(i-1):cityPic(),E.sine(p))}},{z:-118});flips.show(f0).hide(f0+4*fs2+fd);
 for(let i=0;i<5;i++)S.sfx(f0+i*fs2,'flip',.65-.05*i);

 /* ================= 3. Oslo ================= */
 const o=S.group({z:-120});o.show(f0+.3).hide(T4+.32);
 const mount=(c,x,w,h,a,b,sn,sd)=>{const q=rng(sd),Y=Z0,e=[],n=7;for(let i=0;i<=n;i++)e.push([x-w/2+w/2*i/n+(i&&i<n?(q()-.5)*w*.05:0),Y-h*Math.pow(i/n,1.12)+(i&&i<n?(q()-.5)*h*.06:0)]);const r=[];for(let i=1;i<=n;i++)r.push([x+w/2*i/n+(i<n?(q()-.5)*w*.05:0),Y-h*Math.pow(1-i/n,1.12)+(i<n?(q()-.5)*h*.06:0)]);
  lit.cut(c,[[...e,...r,[x+w/2,Y+90],[x-w/2,Y+90]]],{color:a,to:b,lift:9,th:3,rough:1.2});const rd=[[x,Y-h]];for(let i=1;i<=6;i++)rd.push([x+(i%2?-1:1)*w*.022*(1+i*.4)+w*.02*i,Y-h*(1-i/6)]);M.cut(c,[[...rd,[x+w/2,Y+90],...r.slice().reverse()]],{color:mix(b,'ink',.12),to:mix(b,'ink',.3),lift:3,rough:.8,tex:.5});
  const z0=[],z1=[],k=.32;for(let i=0;i<=8;i++){const u=i/8,X=lerp(x-w/2*k*.98,x+w*.03,u);z0.push([X,Y-h*(1-k)+(i%2?h*.045:-h*.03)*(.6+q()*.7)])}for(let i=0;i<=8;i++){const u=i/8,X=lerp(x+w*.03,x+w/2*k*.98,u);z1.push([X,Y-h*(1-k)+(i%2?h*.045:-h*.03)*(.6+q()*.7)])}const top=e.filter(p=>p[1]<Y-h*(1-k)),tr2=r.filter(p=>p[1]<Y-h*(1-k));M.cut(c,[[...top,...z0.slice().reverse()]],{color:'#ffffff',to:sn,lift:3,rough:.7,tex:.4});M.cut(c,[[[x,Y-h],...tr2,...z1.slice().reverse()]],{color:mix(sn,'blue2',.22),to:mix(sn,'blue2',.42),lift:2,rough:.7,tex:.4})};
 const osky=free([-90,520,1170,1480],c=>{lit.cut(c,G.rect(-90,520,1260,960),{color:'#9cc3ea',lift:0,th:0,rough:0,rim:0,paint:q=>{wash(q,lg(q,0,560,0,1310,[[0,'#3f6fae'],[.4,'#8fb9e4'],[.8,'#dcebf8'],[1,'#fff3e0']]));for(const[r,v]of[[190,'#bcd7f2'],[132,'#dcebf8'],[82,'#fff6e2']])M.cut(q,G.ellipse(556,762,r),{color:v,to:mix(v,'#a9cbee',.25),lift:5,rough:.8,tex:.35,rim:.7});for(const[x,y,w,sd]of[[170,690,360,3],[880,650,420,6],[400,640,300,8],[980,800,260,10]]){const p=[];for(let i=0;i<=24;i++){const u=i/24;p.push([x-w/2+u*w,y-Math.pow(Math.sin(u*Math.PI),.7)*(18+9*Math.sin(u*9+sd))])}M.cut(q,[[...p,[x+w/2-20,y+8],[x-w/2+30,y+6]]],{color:'#f3f8fd',to:'#bcd5ef',lift:6,rough:1})}}})},{z:-190,shadow:0});
 const ofar=free([-150,600,1230,1420],c=>{mount(c,40,600,520,'#93b2d8','#6f94c4','#f4f9fd',3);mount(c,1010,640,560,'#93b2d8','#6f94c4','#f4f9fd',8);mount(c,392,470,400,'#86a7d0','#6488ba','#f4f9fd',12);mount(c,706,450,360,'#86a7d0','#6488ba','#f4f9fd',17)},{z:-155,lift:10}),
 omid=free([-150,600,1230,1420],c=>{mount(c,-10,520,330,'#5d82b4','#43669b','#e4effa',21);mount(c,1080,560,350,'#5d82b4','#43669b','#e4effa',25);mount(c,250,360,190,'#51769f','#3b5d8e','#e4effa',31);mount(c,850,380,200,'#51769f','#3b5d8e','#e4effa',35)},{z:-128,lift:14});
 // a stave church on its own snowy rock
 const church=free([380,880,720,1380],c=>{const q=(p,a,b,l=4)=>lit.cut(c,p,{color:a,to:b,lift:l,th:3,rough:.4}),X=548,w1='#7a4a2e',w2='#5a3220',r1='#3d2420',r2='#261820';q('M392 1330 C410 1262 452 1236 500 1228 C560 1218 640 1236 676 1284 C692 1306 700 1320 704 1330Z','#ffffff','#b6cfe9',8);
  const tier=(y,ww,hw,rw,rh)=>{q([[[X-ww,y],[X-ww,y-hw],[X+ww,y-hw],[X+ww,y]]],w1,w2);for(let i=1;i<ww/7;i++)lit.line(c,[[X-ww+i*14,y-2],[X-ww+i*14,y-hw]],{color:'#2d1812',w:2,a:.6});q([[[X-rw,y-hw+8],[X-ww*.62,y-hw-rh],[X+ww*.62,y-hw-rh],[X+rw,y-hw+8]]],r1,r2);for(let k=1;k<4;k++){const u=k/4;lit.line(c,[[lerp(X-rw,X-ww*.62,u),lerp(y-hw+8,y-hw-rh,u)],[lerp(X+rw,X+ww*.62,u),lerp(y-hw+8,y-hw-rh,u)]],{color:'#8a6a58',w:2,a:.55})}lit.cut(c,[[[X-rw*.9,y-hw+2],[X-ww*.62,y-hw-rh],[X-ww*.1,y-hw-rh],[X-rw*.3,y-hw-rh*.4],[X-rw*.5,y-hw-6]]],{color:'#ffffff',to:'#d3e3f3',lift:2,th:1,rough:.6})};
  tier(1240,66,34,92,40);tier(1168,44,28,66,34);tier(1108,26,26,42,30);q([[[X-15,1056],[X-15,1030],[X,1000],[X+15,1030],[X+15,1056]]],w1,w2);q([[[X-20,1032],[X,968],[X+20,1032]]],r1,r2);lit.line(c,[[X,970],[X,930]],{color:'#261820',w:4});lit.cut(c,G.ellipse(X,930,5),{color:'gold',lift:2});q('M538 1240 L538 1216 Q548 1204 558 1216 L558 1240Z','#ffd36e','#f0a43c',1);for(const x of[500,596])q(G.rect(x-5,1214,10,14),'#ffd36e','#f0a43c',1)},{z:-112,lift:18,px:548,py:Z0,s:.86});
 // rock pulpits rising straight out of the fjord, one ledge for every ten percent
 const pulpit=(v,x,win)=>{const h=v*PX,w=404,q=rng(v),L=[],Rr=[];for(let i=0;i<=10;i++){const y=-h*(1-i/10);L.push([-w/2-(i?6+q()*16+i*1.2:10),y]);Rr.unshift([w/2+(i?6+q()*16+i*1.2:10),y])}const c0=win?'#ffc98a':'#8fa0bd',c1=win?'#b8593a':'#3d4f73';return free([-w/2-44,-h-26,w/2+48,64],c=>{lit.cut(c,[[...L,[-w/2-22,60],[w/2+22,60],...Rr]],{color:c0,to:c1,lift:0,th:6,rough:1.4,paint:g=>{for(let i=0;i<v;i+=10){const y=-i*PX,yy=-Math.min(v,i+10)*PX;M.cut(g,[[[-w/2-40,yy],[-w/2+60,yy+(q()-.5)*3],[0,yy+(q()-.5)*3],[w/2+40,yy],[w/2+40,y+70],[-w/2-40,y+70]].reverse()],{color:mix(c0,c1,1-(i+10)/v*.85),lift:4,rough:1.6,tex:.7,rim:1.1})}
   for(let i=0;i<13;i++){const X=-w/2+q()*w,Y=-h+q()*h,l=30+q()*80;M.lines(g,[[[X,Y],[X+(q()-.5)*10,Y+l*.5],[X+(q()-.5)*14,Y+l]]],{color:win?'#6b2a22':'#22304f',w:3,a:.34,taper:true,emboss:.4})}for(let i=1;i<=v;i++)if(i%10){g.fillStyle='rgba(10,16,40,.10)';g.fillRect(-w/2-20,-i*PX,w+40,1)}}});
   const sn=[[-w/2-16,-h-10]];for(let i=0;i<=14;i++)sn.push([-w/2-14+(w+28)*i/14,-h+(i%2?18:7)+q()*8]);sn.push([w/2+16,-h-10],[0,-h-18]);lit.cut(c,[sn.reverse()],{color:'#ffffff',to:win?'#ffe3c4':'#d2e2f3',lift:5,th:3,rough:.9});lit.txt(c,v+'%',0,-h+138,132,{color:win?'#3a1212':'#ffffff',w:800})},{x,y:Z0,py:0,lift:20})};
 const wave=(y,a,b,z,sd,amp=10)=>{const p=[];for(let x=-160;x<=1240;x+=10)p.push([x,y+Math.sin(x/38+sd)*amp*.5+Math.sin(x/17+sd*2)*amp*.2-Math.pow(Math.abs(Math.sin(x/64+sd)),3)*amp]);return free([-170,y-30,1250,1490],c=>{lit.cut(c,[[...p,[1240,1480],[-160,1480]]],{color:a,to:b,lift:0,th:3,rough:.5,rim:1.5,paint:g=>{const r=rng(sd+4);for(let i=0;i<46;i++){const X=r()*1300-110,Y=y+16+r()*120,l=20+r()*60;M.lines(g,[[[X,Y],[X+l*.5,Y-4],[X+l,Y]]],{color:'#dff0ff',w:3,a:.32,taper:true})}}})},{z,lift:16}).sway({x:10,period:4+sd%3,phase:sd*.2})};
 const L0=pulpit(56,XL,false),R0=pulpit(71,XR,false),R1=pulpit(71,XR,true),w0=wave(Z0-10,'#6da0d4','#3f72ae',-90,1,9),w1=wave(Z0+3,'#3d74b4','#234a82',10,4,8),w2=wave(Z0+40,'#22477c','#132c54',26,7,10);L0.v=56;R0.v=R1.v=71;
 // red boathouses and a small boat give the size of it all
 const huts=free([430,1200,690,1360],c=>{const H=(x,w,h,a)=>{for(const d of[.15,.85])lit.line(c,[[x+w*d,1330],[x+w*d,1296]],{color:'#2a1a1a',w:5});lit.cut(c,[[[x,1300],[x,1300-h],[x+w/2,1300-h-w*.42],[x+w,1300-h],[x+w,1300]]],{color:a,to:mix(a,'ink',.3),lift:5,th:3,rough:.4});for(let i=1;i<w/9;i++)lit.line(c,[[x+i*9,1298],[x+i*9,1300-h+4]],{color:'#5c1218',w:1.6,a:.5});lit.cut(c,[[[x-6,1300-h+5],[x+w/2,1300-h-w*.42-8],[x+w+6,1300-h+5],[x+w-1,1300-h-1],[x+w/2,1300-h-w*.42+7],[x+1,1300-h-1]]],{color:'#ffffff',to:'#cfe0f2',lift:2,th:2,rough:.5});lit.cut(c,G.rect(x+w/2-8,1300-h*.62,16,17),{color:'#ffd36e',lift:1,th:1,rough:.2});lit.line(c,[[x+w/2,1300-h*.62],[x+w/2,1300-h*.62+17]],{color:'#ffffff',w:2})};H(500,46,30,'#c8323a');H(550,38,25,'#a92a33')},{z:-20,lift:10});
 const pine=(x,y,k,z)=>free([-130,-420,130,20],c=>{lit.cut(c,G.rect(-10,-40,20,60),{color:'#1a1420',lift:0,th:3});for(let i=0;i<7;i++){const Y=-20-i*52,w=118-i*15,p=[[0,Y-96]];for(let j=1;j<=6;j++)p.push([w*j/6*(j%2?1:.8),Y-96+96*j/6+(j%2?6:-4)]);for(let j=6;j>=1;j--)p.push([-w*j/6*(j%2?.8:1),Y-96+96*j/6+(j%2?-4:6)]);lit.cut(c,[p],{color:'#17304a',to:'#0c1a30',lift:7,th:3,rough:1.2});lit.cut(c,[[[0,Y-96],[-w*.2,Y-58],[-w*.46,Y-34],[-w*.3,Y-40],[-w*.12,Y-52],[0,Y-70]]],{color:'#eaf3fb',to:'#a9c4e2',lift:2,th:1,rough:.8})}},{x,y,s:k,z,lift:28});
 const pines=[pine(1046,1440,1.5,70),pine(12,1450,1.1,74)];
 const flakes=S.dyn((c,t)=>{const r=rng(31);c.fillStyle='#ffffff';for(let i=0;i<46;i++){const x0=r()*1180-50,v=40+r()*70,y0=r()*760,z=1.4+r()*3.4,p=r()*6,y=600+(y0+v*(t-T3))%760,x=x0+Math.sin(t*.8+p)*16;c.globalAlpha=.35+z*.13;c.beginPath();c.arc(x,y,z,0,7);c.fill()}},{z:60});
 o.add(osky,ofar,omid,church,w0,L0,R0,R1,huts,w1,w2,...pines,flakes);S.b3set={o,osky,ofar,omid,w0};
 for(const[n,d]of[[ofar,.0],[omid,.1],[church,.2]]){n.py=Z0;n.set(-1,{fold:89}).to(f0+4*fs2-.05+d,{fold:0},.7,'spring')}
 huts.from(f0+4*fs2+.3,{y:90},.5,'back');pines[0].from(f0+4*fs2+.1,{y:'+=600'},.6,'soft');pines[1].from(f0+4*fs2+.2,{y:'+=500'},.6,'soft');
 const tt=at('b3','tronstad'),tfo=at('b3','found'),tr3=at('b3','reverse');
 rise([L0],A.ride,[[tt,56,Math.max(.4,tfo-tt),'io']]);rise([R0,R1],C.ride,[[tt,56,Math.max(.4,tfo-tt),'io'],[tfo+.02,71,.55,'back']]);R1.set(tt-.005,{a:0}).to(tr3-.12,{a:1},.4,'out');
 C.t.to(tr3,{s:TS*1.05},.18,'out').to(tr3+.18,{s:TS},.5,'spring');S.sfx(tt,'slide',.7).sfx(tfo,'slide',.6).sfx(tr3,'pop',.7).sfx(tt+.05,'drop',.6)}
S.headline('b3',{sub:'Success on film'});
S.headline('b2',{sub:'Healthy root tips on film'});

/* the book turns its first leaf */
{const d=.78,hold=b1,topPic=()=>snap('b1top',[-90,520,RX+12,CY+12],1,()=>[topLeaf(),crownNode({z:0}),curl({})]),botPic=()=>snap('b1bot',[-90,CY-4,RX+12,1470],1,()=>[botLeaf(),free([330,CY,760,1420],rootArt('short'),{lift:4})]);
 const T=T2-.1;b1.hide(T+.02);const n=S.dyn((c,t)=>{turnLeaf(c,botPic(),E.io(clamp((t-T-.1)/d)));turnLeaf(c,topPic(),E.io(clamp((t-T)/d)))},{z:-20,px:540,py:900});n.show(T+.02).hide(T+d+.12);n.set(-1,{s:1.13,x:50,y:-58}).to(T,{s:1,x:0,y:0},.55,'io');
 const rg2=S.group({z:-20,px:540,py:900,s:1.13,x:50,y:-58});rg2.add(...[668,752,836,968,1062,1156,1250].map(y=>ring(y,{lift:14})));rg2.show(T+.02).exit(T+.1,{x:-150},.4,'in');S.sfx(T,'flip',.9).sfx(T+.12,'whoosh',.6)}

/* ================= camera shutter ================= */
const shutter=(tc,to,te,cx,cy)=>{const n=9,Rm=980;const f=S.dyn((c,t)=>{const v=t<tc?1:t<to?1-E.io(clamp((t-tc)/(to-tc-.07))):E.out(clamp((t-to)/(te-to))),a=Rm*Math.pow(v,1.25)+.5;if(v>=1)return;const ph=(1-v)*1.15+.2,C=[];for(let i=0;i<n;i++){const q=ph+i/n*TAU;C.push([cx+Math.cos(q)*a,cy+Math.sin(q)*a])}
  c.save();c.beginPath();c.rect(-60,400,1200,1100);c.clip();for(let i=0;i<n;i++){const A=C[i],Bk=C[(i+1)%n],Z=C[(i+n-1)%n],u=q=>{const l=Math.hypot(...q)||1;return[q[0]/l,q[1]/l]},e=u([Bk[0]-A[0],Bk[1]-A[1]]),d=u([A[0]-Z[0],A[1]-Z[1]]),L=2600,p=[A,Bk,[Bk[0]+e[0]*L,Bk[1]+e[1]*L],[A[0]+d[0]*L,A[1]+d[1]*L]],g=.5+.5*Math.sin(i/n*TAU+ph-2.2);
   c.save();c.shadowColor='rgba(0,2,12,.75)';c.shadowBlur=26;c.shadowOffsetX=5;c.shadowOffsetY=9;c.fillStyle=lg(c,A[0],A[1],A[0]+(e[1]*-1)*-420,A[1]+(e[0])*-420,[[0,mix('#1b2440','#5a6b91',g)],[1,mix('#0b1022','#2a3556',g)]]);tr(c,[p]);c.fill();c.restore();c.lineWidth=3;c.strokeStyle=`rgba(214,226,250,${.18+.5*g})`;c.beginPath();c.moveTo(p[3][0],p[3][1]);c.lineTo(A[0],A[1]);c.lineTo(Bk[0],Bk[1]);c.stroke();
   for(const k of[.18,.3,.42]){const x=A[0]+d[0]*L*k*.5,y=A[1]+d[1]*L*k*.5;c.strokeStyle='rgba(214,226,250,.07)';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+e[0]*900,y+e[1]*900);c.stroke()}}
  const w=Math.exp(-Math.pow((t-to-.03)/.055,2));if(w>.02){c.globalCompositeOperation='screen';c.fillStyle=rg(c,cx,cy,10,760,[[0,`rgba(255,252,236,${w})`],[1,`rgba(210,226,255,${w*.35})`]]);c.fillRect(-60,400,1200,1100)}c.restore()},{order:44});f.show(tc-.02).hide(te+.02);return f};

/* ================= 4. one look: a root tip on film, as close as it gets ================= */
const T5=B.b5.t0,ts4=at('b4','snapshots');
{const tc=T4-.06,to=Math.max(tc+.34,ts4-.12);shutter(tc,to,to+.42,540,1010);S.sfx(tc,'snip',.7).sfx(to,'tap',.7);
 const g=S.group({z:-60,px:540,py:1040});g.show(to-.12).hide(T5+.42);
 const LX=548,LY=1074,RXL=262,RYL=222;
 // the film in cut paper: light sheets stop X-rays, dark sheets let them through
 const lace=(c,shape,pitch,seed,o={})=>{const b=G.bbox(shape);c.save();tr(c,shape);c.clip('evenodd');const up=M.cells(b.x-60,b.y-60,b.w+120,b.h+120,pitch,seed,{strut:pitch*(o.strut||.27),jit:.95,keep:o.keep}).map(q=>q.q);if(up.length)M.hole(c,up,{color:o.mid||'#2f4166',to:o.mid2||'#1d2b4b',depth:pitch*.15,rough:0,sh:.75,lip:'rgba(226,238,255,.5)',tex:.35,paint:x=>{const lo=M.cells(b.x-60,b.y-60,b.w+120,b.h+120,pitch*.66,seed+4,{strut:pitch*.15,jit:.95}).map(q=>q.q);M.hole(x,lo,{color:o.deep||'#101a33',to:'#0a1124',depth:pitch*.11,rough:0,sh:.7,lip:'rgba(170,192,230,.3)',tex:.25})}});c.restore()};
 const rootO='M300 480 C306 620 330 742 372 840 C404 912 446 966 496 992 C522 1004 552 1004 576 990 C622 962 662 900 690 826 C722 738 742 620 748 480Z';
 const film=free([-120,470,1200,1490],c=>{lit.cut(c,G.rect(-120,470,1320,1020),{color:'#6e84ab',lift:0,th:0,rough:0,rim:0,paint:q=>{wash(q,rg(q,430,800,60,900,[[0,'#a9bbd8'],[.45,'#7d93b9'],[1,'#3f5482']]));
   const near=(x,y)=>Math.hypot((x-LX)/RXL,(y-LY)/RYL);lace(q,G.rect(-120,470,1320,1020),92,17,{keep:p=>near(...p)>1.05&&!(p[0]>290&&p[0]<760&&p[1]<960)});
   // the bone thins before it is gone: three stepped openings, each a sheet deeper
   for(const[k,a,b,d,sd]of[[1.12,'#4d6291','#33456f',13,3],[.99,'#2c3d66','#1c2948',15,3],[.84,'#17223f','#0d1529',15,4],[.6,'#0c1428','#060a16',13,6]])M.hole(q,G.blob(LX,LY,RXL*k,RYL*k,{seed:sd,amp:.05,lobes:6}),{color:a,to:b,depth:d,rough:2.4,sh:.85,lip:'rgba(226,238,255,.45)',tex:.45});
   const r=rng(5);for(let i=0;i<22;i++){const a=r()*TAU,k=.86+r()*.2,x=LX+Math.cos(a)*RXL*k,y=LY+Math.sin(a)*RYL*k,l=26+r()*46;M.lines(q,[[[x,y],[x-Math.cos(a+.5)*l*.6,y-Math.sin(a+.5)*l*.6],[x-Math.cos(a+.2)*l,y-Math.sin(a+.2)*l]]],{color:'#8ea3c8',w:7,a:.55,taper:true,emboss:.4})}
   // ligament space and the white line of the socket, both lost at the lesion
   const sideL='M286 480 C292 624 316 750 360 850 C372 878 384 900 398 920 L386 930 C370 908 356 884 344 856 C300 756 276 626 270 480Z',sideR='M762 480 C756 620 736 744 704 834 C694 862 684 886 670 906 L682 916 C698 894 710 868 720 840 C752 748 772 624 778 480Z';for(const d of[sideL,sideR])M.cut(q,d,{color:'#eef4ff',to:'#c3d2ec',lift:5,rough:1,tex:.4});
   M.hole(q,G.offset([sm(P(rootO)[0].filter((_,i)=>i%6===0))],12),{color:'#0d1630',to:'#111c3a',depth:9,rough:.8,tex:.3,lip:'rgba(226,238,255,.25)'});
   M.cut(q,rootO,{color:'#c9d6ea',to:'#8a9dc1',lift:9,rough:1,tex:.5,rim:1.4,paint:x=>{M.plies(x,rootO,{n:4,step:17,color:'#b4c4de',to:'#e3ebf7',lift:5,rough:.8,tex:.45});for(let i=0;i<54;i++){const y=490+i*9.6;M.lines(x,[[[300,y-16],[420,y+2],[520,y+10]],[[748,y-16],[640,y+2],[540,y+10]]],{color:'#5f7399',w:1.3,a:.2,emboss:.5})}
    // an empty last stretch of canal, and a white filling that stops short of it
    M.hole(x,G.strip([[516,470],[520,640],[526,780],[534,900],[538,984]],t=>lerp(46,12,t)),{color:'#4a5d88',to:'#25345a',depth:8,rough:.6,lip:'rgba(255,255,255,.6)'})}});
   M.cut(q,G.strip([[514,470],[517,600],[521,700],[525,768]],[34,26]),{color:'#ffffff',to:'#e6eefb',lift:7,rough:.7,tex:.2,rim:1.5,paint:x=>{for(let y=480;y<780;y+=9)M.lines(x,[[[496,y],[520,y+4],[546,y]]],{color:'#8ea3c8',w:1.4,a:.35})}});
   for(const d of[0,1])wash(q,lg(q,d?1080:0,0,d?820:260,0,[[0,'rgba(5,9,26,.72)'],[1,'rgba(5,9,26,0)']]));wash(q,lg(q,0,1200,0,1420,[[0,'rgba(5,9,26,0)'],[1,'rgba(5,9,26,.7)']]))}})},{shadow:0,z:-10});
 // the black card mount the film slides into: one window, one look
 const mountC=free([-140,440,1220,1500],c=>{const w=G.rrect(26,470,1028,842,46);lit.cut(c,[...G.rect(-140,440,1360,1060),...w],{color:'#1c2136',to:'#0b0e1c',lift:0,th:9,edge:'#3b4262',rough:.7,rim:1.4,paint:q=>{M.lines(q,[sm(G.rrect(14,458,1052,866,56)[0].filter((_,i)=>i%2===0))],{color:'#4a5273',w:2.4,a:.7,emboss:.8})}})},{z:46,lift:34});
 const dot=free([70,650,190,770],c=>{c.translate(62,-552);lit.cut(c,G.ellipse(66,1262,30),{color:'#8fa3c7',to:'#53688f',lift:5,th:2,rough:.3,rim:1.6});lit.cut(c,G.ellipse(66,1262,15),{color:'#b9c9e4',to:'#7288b0',lift:3,th:1,rough:.3})},{z:0,lift:6});
 g.add(film,dot);
 // two possible pasts for the same outline: it may have been bigger, or smaller
 const el=(k,a0,a1,n=40)=>[...Array(n+1)].map((_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return[LX+Math.cos(a)*RXL*k,LY+Math.sin(a)*RYL*k]});
 const dashes=(k,a0,a1,n,col,to,w)=>free([LX-RXL*1.6,LY-RYL*1.7,LX+RXL*1.6,LY+RYL*1.7],c=>{for(let i=0;i<n;i++){const s0=a0+(a1-a0)*(i+.14)/n,s1=a0+(a1-a0)*(i+.86)/n;lit.cut(c,G.strip(el(k,s0,s1,8),w),{color:col,to,lift:7,th:4,rough:.4})}},{z:26,lift:16});
 const now=S.dyn((c,t,n)=>{const v=n.get('m',t);if(v<=0)return;c.strokeStyle=`rgba(255,250,232,${.95*n.get('shade',t)})`;c.lineWidth=7;c.lineCap='round';c.shadowColor='rgba(170,206,255,.9)';c.shadowBlur=18*LO;const p=G.blob(LX,LY,RXL*1.02,RYL*1.02,{seed:3,amp:.05,lobes:6})[0],m=Math.floor(p.length*v);c.beginPath();for(let i=0;i<=m;i++){const q=p[(i+Math.floor(p.length*.72))%p.length];i?c.lineTo(...q):c.moveTo(...q)}c.stroke()},{z:20,m:0,shade:1});
 const arrow=(a,k0,k1,col,to)=>{const A=el(k0,a,a)[0],Z=el(k1,a,a)[0],L=Math.hypot(Z[0]-A[0],Z[1]-A[1]),r=Math.atan2(Z[1]-A[1],Z[0]-A[0])*180/Math.PI;return free([-8,-34,L+14,36],c=>lit.cut(c,[[[0,-9],[L-34,-9],[L-34,-27],[L,0],[L-34,27],[L-34,9],[0,9]]],{color:col,to,lift:0,th:5,rough:.4}),{x:A[0],y:A[1],rot:r,z:34,lift:16})};
 const gr=['#8fe08f','#3f9a58'],rd=['#ff7d72','#c22f3a'],th=at('b4','healing'),tf=at('b4','failing');
 const big=dashes(1.36,146,250,7,...gr,15),small=dashes(.56,-74,74,6,...rd,15),AI=[160,192,224].map(a=>arrow(a,1.29,1.06,...gr)),AO=[-50,-11,28].map(a=>arrow(a,.63,.95,...rd));
 const halfL=S.dyn((c,t,n)=>{const v=n.get('m',t);if(v<=0)return;c.globalCompositeOperation='screen';c.fillStyle=lg(c,-60,0,560,0,[[0,`rgba(70,190,110,${.34*v})`],[1,'rgba(70,190,110,0)']]);c.fillRect(-120,470,680,1020)},{z:-8,m:0}),halfR=S.dyn((c,t,n)=>{const v=n.get('m',t);if(v<=0)return;c.globalCompositeOperation='screen';c.fillStyle=lg(c,1140,0,540,0,[[0,`rgba(240,60,60,${.36*v})`],[1,'rgba(240,60,60,0)']]);c.fillRect(540,470,680,1020)},{z:-8,m:0});
 const t1=S.tag('Was bigger?',{x:222,y:1246,size:50,color:'green',z:52}),t2=S.tag('Was smaller?',{x:838,y:1246,size:50,color:'red',ink:'night',z:52});
 g.add(halfL,halfR,now,big,small,...AI,...AO,mountC,t1,t2);
 const tl=at('b4','lesion');now.to(tl,{m:1},.8,'io').to(th,{shade:.55},.3);
 halfL.to(th,{m:1},.4);halfR.to(tf,{m:1},.4);big.from(th,{s:1.12,a:0},.4,'back');AI.forEach((q,i)=>{const a=[160,192,224][i]*Math.PI/180;q.from(th+.1+i*.05,{x:'+='+Math.cos(a)*60,y:'+='+Math.sin(a)*60,a:0},.4,'back')});t1.from(th+.14,{s:.5,a:0},.35,'back');
 small.from(tf,{s:.6,a:0},.4,'back');AO.forEach((q,i)=>{const a=[-50,-11,28][i]*Math.PI/180;q.from(tf+.1+i*.05,{x:'-='+Math.cos(a)*60,y:'-='+Math.sin(a)*50,a:0},.4,'back')});t2.from(tf+.14,{s:.5,a:0},.35,'back');
 S.sfx(tl,'slide',.4).sfx(th,'pop',.6).sfx(tf,'pop',.6);
 g.set(-1,{s:1.12}).to(to,{s:1.0},1.1,'out').to(tl,{s:1.04},T5-tl,'sine');
 g.to(T5-.1,{y:'-=1050',rot:-7},.5,'in');S.sfx(T5-.05,'whoosh',.7)}

/* ================= 5. nine studies on one spirit level ================= */
const T6=B.b6.t0;
{const g=S.group({z:-120});g.show(T5-.2).hide(T6+.9);
 // the two places that disagreed, torn down the middle
 const sideL=()=>snap('dusk5',[-90,440,640,1480],.6,()=>{const s2=S.b2set;return[s2.sky,s2.far,s2.mid,s2.glowW,s2.row].map(n=>S.dyn(c=>{const q=n.bake();c.drawImage(q.face,q.x,q.y,q.w,q.h)},{x:n.get('x',T3-.2)-150,y:n.get('y',T3-.2)}))}),
  sideR=()=>snap('ice5',[440,440,1170,1480],.6,()=>{const s3=S.b3set;return[s3.osky,s3.ofar,s3.omid,s3.w0].map(n=>S.dyn(c=>{const q=n.bake();c.drawImage(q.face,q.x,q.y,q.w,q.h)},{x:n.get('x',T4-.2)+30,y:n.get('y',T4-.2)}))});
 const tear=(()=>{const r=rng(9),p=[];for(let i=0;i<=40;i++){const u=i/40;p.push([lerp(610,470,u)+Math.sin(u*7)*16+(r()-.5)*15,430+u*1060])}return p})();
 const bg=free([-90,440,1170,1480],c=>{lit.cut(c,G.rect(-90,440,1260,1040),{color:'#24304f',lift:0,th:0,rough:0,rim:0,paint:q=>{const R=sideR(),L=sideL();q.save();q.filter=`blur(${3*LO}px)`;q.drawImage(R.c,R.x,R.y,R.w,R.h);q.restore();wash(q,lg(q,440,0,1140,0,[[0,'rgba(255,255,255,0)'],[1,'rgba(20,44,96,.5)']]));}});
   lit.cut(c,[[...tear.map(([x,y])=>[x+13,y]),[-90,1490],[-90,430]]],{color:'#f4ead4',to:'#d9c8a4',lift:14,th:2,rough:2});lit.cut(c,[[...tear,[-90,1490],[-90,430]]],{color:'#7a3f3a',lift:3,th:0,rough:1.4,paint:q=>{const L=sideL();q.save();q.filter=`blur(${3*LO}px)`;q.drawImage(L.c,L.x,L.y,L.w,L.h);q.restore();wash(q,lg(q,0,0,560,0,[[0,'rgba(40,12,40,.55)'],[1,'rgba(40,12,40,0)']]))}});
   wash(c,lg(c,0,980,0,1330,[[0,'rgba(10,12,34,0)'],[1,'rgba(10,12,34,.8)']]));wash(c,rg(c,540,730,60,420,[[0,'rgba(255,240,206,.4)'],[1,'rgba(255,240,206,0)']]),'screen')},{z:-150,shadow:0});
 // the bench it all stands on
 const table=free([-90,1250,1170,1500],c=>{lit.cut(c,G.rect(-90,1296,1260,200),{color:'#4a2f2a',to:'#1d1520',lift:0,th:5,edge:'#8a5a3a',rough:.6,rim:1.8,paint:q=>{for(let i=0;i<9;i++)M.lines(q,[sm([[-90,1316+i*16],[200,1311+i*17],[540,1318+i*16],[900,1312+i*17],[1170,1317+i*16]],false)],{color:'#8a5a3a',w:1.6,a:.35,emboss:.5})}})},{z:-40,lift:14});
 const pivot=free([330,1080,750,1310],c=>{lit.cut(c,G.arc(540,1300,0,176,180,360),{color:'#c98a28',to:'#6e3d0d',lift:0,th:7,rough:.4,paint:q=>{for(const[r,k]of[[150,0],[118,1],[84,0],[50,1]])M.cut(q,G.arc(540,1300,0,r,180,360),{color:k?'#8f560f':'#e8b440',to:k?'#5c3208':'#a86a1a',lift:5,rough:.4});M.foil(q,360,1120,360,190,{a:.5,angle:-30})}});lit.cut(c,G.rrect(350,1284,380,20,6),{color:'brass',lift:4,th:3,rough:.3})},{z:-34,lift:18});
 // the level itself
 const LYc=1040,VX=240,PPL=2*VX/(Math.log(2)-Math.log(.5)),lv=S.group({x:540,y:LYc+96,z:-10});
 const body=free([-700,-212,700,24],c=>{c.translate(0,-96);lit.cut(c,G.rrect(-690,-108,1380,216,26),{color:'#a5622f',to:'#5f3118',lift:0,th:10,edge:'#4a240f',rough:.5,rim:1.6,paint:q=>{const r=rng(4);
    for(let i=0;i<40;i++){const y=-106+i*5.4,a=[];for(let x=-700;x<=700;x+=70)a.push([x,y+Math.sin(x/170+i*.35)*6+Math.sin(x/61+i)*1.6]);M.lines(q,[sm(a,false)],{color:i%3?'#5c2c12':'#d9945a',w:i%3?1.6:2.2,a:.32})}for(const[x,y]of[[-585,40],[590,-38]])for(let k=0;k<5;k++)M.lines(q,[sm(G.ellipse(x,y,20+k*13,6+k*6)[0].filter((_,i)=>i%4===0))],{color:'#4a220d',w:2,a:.5});
    lit.cut(q,G.rect(-700,-110,1400,24),{color:'gold',lift:5,th:4,rough:.3});lit.cut(q,G.rect(-700,88,1400,24),{color:'brass',lift:5,th:3,rough:.3});for(let i=0;i<14;i++)for(const y of[-98,100]){const x=-660+i*101;lit.hole(q,G.ellipse(x,y,6),{color:'#7a4511',depth:2});lit.line(q,[[x-4,y-2],[x+4,y+2]],{color:'#3a1e08',w:2})}}});
   for(const[x,t]of[[-388,'Restoration'],[388,'Root filling']]){lit.cut(c,G.rrect(x-112,-36,224,72,10),{color:'brass',lift:5,th:4,rough:.3});lit.txt(c,t,x,13,37,{color:'#2a1405',max:178});for(const d of[-1,1])lit.dot(c,x+d*101,0,4,'#6e3d0d')}
   lit.cut(c,G.rrect(-VX-28,-78,VX*2+56,156,78),{color:'gold',lift:8,th:6,rough:.3,paint:q=>M.foil(q,-VX-40,-80,VX*2+80,160,{a:.6,angle:-20})});lit.hole(c,G.rrect(-VX-6,-56,VX*2+12,112,56),{color:'#253514',to:'#0f1a08',depth:12});
   lit.cut(c,G.rrect(-VX,-50,VX*2,100,50),{color:'#d3ea3f',to:'#7fae1e',lift:0,th:0,rough:.1,paint:q=>{wash(q,lg(q,0,-50,0,50,[[0,'#8fbf28'],[.22,'#dff25a'],[.5,'#c9e83c'],[1,'#5f8f16']]));wash(q,lg(q,-VX,0,VX,0,[[0,'rgba(30,60,6,.6)'],[.14,'rgba(30,60,6,0)'],[.86,'rgba(30,60,6,0)'],[1,'rgba(30,60,6,.6)']]))}})},{lift:26});
 // bubble: its centre is the pooled odds ratio 1.04, its width the interval 0.90 to 1.20, on a log scale
 const x0=Math.log(1.04)*PPL,bl=Math.log(.9)*PPL-x0,br=Math.log(1.2)*PPL-x0;
 const bub=S.dyn((c,t,n)=>{const x=x0+n.get('m',t),y=-96;c.save();c.beginPath();c.roundRect(-VX,y-50,VX*2,100,50);c.clip();c.shadowColor='rgba(40,70,4,.55)';c.shadowBlur=10*LO;c.shadowOffsetY=5*LO;c.fillStyle=lg(c,0,y-44,0,y+34,[[0,'#fdffe6'],[.45,'#eefab0'],[1,'#c3dc5e']]);c.beginPath();c.roundRect(x+bl,y-43,br-bl,74,36);c.fill();c.shadowColor='transparent';c.lineWidth=3;c.strokeStyle='rgba(255,255,240,.95)';c.stroke();c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(x+bl*.42,y-26,20,7,-.1,0,7);c.fill();c.restore();
   for(const X of[-76,76]){c.fillStyle='rgba(20,30,6,.92)';c.fillRect(X-3.5,y-50,7,100);c.fillStyle='rgba(255,255,220,.35)';c.fillRect(X+3.5,y-50,2,100)}
   c.globalCompositeOperation='screen';c.fillStyle=lg(c,0,y-46,0,y-14,[[0,'rgba(255,255,255,.75)'],[1,'rgba(255,255,255,0)']]);c.beginPath();c.roundRect(-VX+24,y-45,VX*2-48,26,13);c.fill()},{z:2,m:0});
 // nine bound studies: three lean to the restoration, six to the root filling
 const bookOf=(i,L)=>free([-150,-52,152,8],c=>{const cs=L?['#4f86cf','#33609f','#6c9ede']:['#d9652c','#b34a22','#e88a3c','#a8432a','#cf5a30','#e07a34'],a=cs[i%cs.length];lit.cut(c,G.rect(-140,-42,280,34),{color:'#f6ecd4',to:'#cdbb94',lift:0,th:0,rough:.3,paint:q=>{for(let k=0;k<8;k++){q.fillStyle='rgba(120,90,50,.3)';q.fillRect(-140,-41+k*4.4,280,1.1)}}});lit.cut(c,G.rrect(-146,-47,292,46,7),{color:a,to:mix(a,'ink',.42),lift:3,th:3,rough:.4,paint:q=>{for(const x of i?[-122,-108,108,122]:[-136,-126,126,136]){q.fillStyle='rgba(255,220,130,.85)';q.fillRect(x-2,-47,4,46)}wash(q,lg(q,0,-47,0,-1,[[0,'rgba(255,255,255,.32)'],[.4,'rgba(255,255,255,0)'],[1,'rgba(0,0,0,.3)']]))}});
   if(i===0)lit.txt(c,L?'Ray 1995':'Tronstad 2000',0,-11,35,{color:'#fff3d2',max:240});else if(L)for(const x of[-42,0,42])lit.cut(c,G.tf(G.svg(GOLD),{x,y:-4,s:.085}),{color:'gold',lift:2,th:1,rough:.1});else for(const x of[-50,0,50])lit.cut(c,G.strip([[x-4,-38],[x,-24],[x+3,-11]],[9,3]),{color:'gold',lift:2,th:1,rough:.1})},{lift:12});
 const tp=at('b5','pooled'),twi=at('b5','with'),tcl=at('b5','clashing'),tdr=at('b5','draw'),lands=[[tp,1],[tp+.36,0]];
 const rest=[0,0,1,0,1,0,0],t0r=twi,step=Math.min(.24,(tdr-.62-t0r)/6);rest.forEach((l,i)=>lands.push([t0r+i*step,l]));const cnt=[0,0],rr=rng(6);
 lv.add(body,bub);
 lands.forEach(([t,L],k)=>{const j=cnt[L]++,b=bookOf(j,!!L);b.set(-1,{x:(L?-392:392)+(rr()-.5)*22,y:-206-j*48,rot:(rr()-.5)*2.4,z:4+j});b.from(t-.24,{y:-900,rot:(L?-1:1)*(8+rr()*12)},.28,'in');b.to(t+.045,{sy:.86},.05,'out').to(t+.1,{sy:1},.25,'spring');lv.add(b);S.sfx(t,'thud',.55-.03*k)});
 // every landing knocks the beam; the bubble runs to the high side and comes back
 const rock=t=>{let a=.55*Math.sin((t-T5)*2.1)*clamp((tp-t)/.5);for(const[q,L]of lands){const d=t-q-.03;if(d>0)a+=(L?-1:1)*1.75*Math.exp(-d/.42)*Math.sin(d*7.4+.25)}return a*(1-E.io(clamp((t-tdr+.35)/.5)))};
 for(let t=T5-.2;t<T6+.2;t+=1/30){lv.to(t,{rot:rock(t+1/30)},1/30,'lin');bub.to(t,{m:clamp(-rock(t-.05)*74,-VX-bl-x0+4,VX-br-x0-4)},1/30,'lin')}
 // the count hangs in the gap between the two piles
 const disc=free([330,520,750,960],c=>{for(const x of[-92,92])lit.line(c,[[540+x*.62,470],[540+x,612]],{color:'#e8c46a',w:5});lit.cut(c,G.ellipse(540,744,186),{color:'gold',lift:6,th:7,rough:.3});lit.cut(c,G.ellipse(540,744,170),{color:'#22305c',to:'#121a38',lift:0,th:0,rough:.4,paint:q=>{M.plies(q,G.ellipse(540,744,170),{n:3,step:12,color:'#1a264c',to:'#2c3f74',lift:5,rough:.5})}});},{px:540,py:470,z:18,lift:26});disc.from(tp-.46,{y:'-=520'},.46,'soft').sway({rot:.9,period:4.2});
 const nine=S.dyn((c,t,n)=>{let k=0;for(const[q]of lands)if(t>=q)k++;if(!k)return;const u=t-lands[k-1][0],p=1+.16*Math.exp(-u/.09)*(u<.6?1:0);c.save();c.translate(540,716);c.scale(p,p);const o=cache['n5'+k]||(cache['n5'+k]=art('n5'+k,[-150,-150,150,150],1.2,q=>{lit.txt(q,''+k,0,84,232,{color:'#ffc93c',w:800,press:false})})),lb=cache['n5l'+(k>1)]||(cache['n5l'+(k>1)]=art('n5l'+(k>1),[-150,-50,150,50],1.4,q=>lit.txt(q,k>1?'studies':'study',0,18,50,{color:'#f4ead4',max:250})));for(let i=9;i>0;i-=2){const e=tint('n5e'+k,o,i>7?'#070b1c':'#a8641c');c.drawImage(e.c,o.x+i*.45,o.y+i,o.w,o.h)}c.drawImage(o.c,o.x,o.y,o.w,o.h);c.restore();c.drawImage(lb.c,540+lb.x,828+lb.y,lb.w,lb.h)},{z:20});nine.show(tp);
 const flash=S.dyn((c,t,n)=>{const v=n.get('m',t);if(v<=0)return;c.globalCompositeOperation='screen';c.fillStyle=rg(c,540+x0,LYc,10,330,[[0,`rgba(244,255,170,${.75*v})`],[1,'rgba(200,240,80,0)']]);c.fillRect(150,700,800,640)},{z:22,m:0});flash.to(tdr,{m:1},.16,'out').to(tdr+.16,{m:.25},.6,'io');S.sfx(tdr,'pop',.6);
 // dark spines close to the lens
 const near=free([-120,1080,1200,1520],c=>{const st=(x,w,ys,cs)=>ys.forEach((y,i)=>lit.cut(c,G.rrect(x[i],y,w[i],62,8),{color:cs[i%2],to:'#0a0a18',lift:8,th:6,rough:.5,paint:q=>{for(const k of[.1,.16,.84,.9]){q.fillStyle='rgba(200,150,70,.4)';q.fillRect(x[i]+w[i]*k,y,5,62)}}}));st([-110,-128,-100],[262,250,230],[1330,1266,1202],['#1b1a30','#262038']);st([902,930],[290,260],[1330,1266],['#201c34','#17182c'])},{z:74,lift:30});
 g.add(bg,table,pivot,lv,disc,nine,flash,near);
 g.set(-1,{y:0});S.b5set={g,lv,bub,bg,table,pivot,near,nine,disc,flash,x0,LYc,bw:br-bl};
}

/* ================= 6 and 7. a hill of one hundred crowned teeth, followed through the night ================= */
const T7=B.b7.t0,T8=B.b8.t0;
{const g=S.group({z:-120,px:540,py:1200}),ti6=T6-.1;g.show(ti6).hide(T8+.6);
 const tk=at('b6','tracked'),tcr=at('b6','crowned'),tov=at('b6','over'),tbo=at('b6','both'),tgo=at('b6','good'),t81=at('b6','81');
 const sky=free([-130,430,1210,1480],c=>{lit.cut(c,G.rect(-130,430,1340,1050),{color:'#101a44',lift:0,th:0,rough:0,rim:0,paint:q=>{wash(q,lg(q,0,520,0,1240,[[0,'#0b1138'],[.4,'#1b2a63'],[.72,'#3c4a8e'],[1,'#8a6f9c']]));
   for(const[y,a,k]of[[1010,.9,'#3a4a92'],[930,.6,'#2c3b7e'],[830,.45,'#22306c']]){const p=[];for(let x=-140;x<=1220;x+=20)p.push([x,y+Math.sin(x/190+y)*34+Math.sin(x/83+y*2)*12]);M.cut(q,[[...p,[1220,1480],[-140,1480]]],{color:k,to:mix(k,'#8a6f9c',.4),lift:7,rough:1,tex:.4,rim:.6,a})}
   const r=rng(44);for(let i=0;i<150;i++){const x=r()*1340-130,y=540+Math.pow(r(),1.5)*420,k=r();q.fillStyle=`rgba(255,${236+k*18|0},${190+k*60|0},${.35+k*.6})`;if(k>.86)M.cut(q,G.star(x,y,5+k*5,2.4+k*2,4),{color:'#fff3cf',to:'#ffd979',lift:2,rough:0,tex:0});else{q.beginPath();q.arc(x,y,.9+k*1.7,0,7);q.fill()}}}})},{z:-190,shadow:0});
 // the moon is the bubble that floated up out of the level
 const S5=S.b5set,mx=[[ti6+.02,540+S5.x0,S5.LYc,.31],[tk,820,700,.85],[t81-.2,930,690,1],[T7,930,690,1]];
 const moonA=()=>art('moon',[-130,-130,130,130],1.2,c=>{lit.cut(c,G.ellipse(0,0,100),{color:'#fff8dc',to:'#f0d48c',lift:0,th:4,rough:.3,rim:1.4,paint:q=>{for(const[x,y,R,k]of[[-58,-40,17,1],[52,-58,11,2],[66,22,15,3],[-66,34,10,4],[-24,72,13,5],[34,70,8,6],[-12,-78,8,7],[82,-14,6,8],[-86,2,7,9]])M.hole(q,G.blob(x,y,R,R*.92,{seed:k+2,amp:.1}),{color:'#f2dc9e',to:'#e3c57a',depth:3,rough:.3,sh:.3,lip:'rgba(255,255,240,.8)'})}})});
 const moon=S.dyn((c,t,n)=>{const x=n.get('m',t),y=n.get('shade',t),k=S.b6m.get('m',t);c.globalCompositeOperation='screen';c.fillStyle=rg(c,x,y,60*k,330*k,[[0,'rgba(255,238,180,.5)'],[.4,'rgba(200,190,220,.16)'],[1,'rgba(160,170,230,0)']]);c.fillRect(x-340*k,y-340*k,680*k,680*k);c.globalCompositeOperation='source-over';const o=moonA();c.save();c.translate(x,y);c.scale(k,k);c.drawImage(o.c,o.x,o.y,o.w,o.h);c.restore()},{z:-170,m:540+S5.x0,shade:S5.LYc});S.b6m=S.dyn(()=>{},{m:.31});g.add(S.b6m);
 sky.from(ti6,{a:0},.34,'sine');moon.to(ti6+.05,{shade:704},.8,'io').to(ti6+.05,{m:180},.8,'sine');S.b6m.to(ti6+.05,{m:.86},.8,'io');
 const MX=880,MY=776;moon.to(tk,{m:MX},tbo-tk+.1,'sine');moon.to(tk,{shade:700},(tbo-tk)*.45,'sine').to(tk+(tbo-tk)*.45,{shade:MY},(tbo-tk)*.55,'sine');S.b6m.to(tk,{m:1.5},tbo-tk+.1,'sine');
 const em=S.group({x:MX,y:MY+4,s:.37,z:-58}),et=free([-225,-350,234,CUT+10],c=>slab(c,'topgold0',topArt('gold',0),8,'#7d4a10'),{y:-26,lift:22}),eb=free([-215,CUT-2,222,352],c=>slab(c,'botfull0',botArt('full',0),8,'#8a6430'),{y:20,lift:20});em.add(eb,et);S.b6em=em;
 et.from(tbo+.02,{x:-760,y:-300,rot:-30,a:0},.5,'soft');eb.from(tbo+.18,{x:560,y:420,rot:24,a:0},.5,'soft');et.to(tgo-.02,{y:0},.16,'in');eb.to(tgo-.02,{y:0},.16,'in');em.to(tgo+.14,{s:.41},.12,'out').to(tgo+.26,{s:.385},.4,'spring');
 const ringL=S.dyn((c,t,n)=>{const v=n.get('m',t);if(v<=0||v>=1)return;c.globalCompositeOperation='screen';c.strokeStyle=`rgba(255,214,110,${(1-v)*.9})`;c.lineWidth=26*(1-v)+2;c.beginPath();c.arc(MX,MY,60+v*900,0,7);c.stroke()},{z:-56,m:0});ringL.to(tgo+.13,{m:1},.95,'out');S.sfx(tbo+.3,'slide',.5).sfx(tgo+.13,'tap',.8)
 // terraces: 16 15 14 13 12 11 10 9, one hundred in all
 const NR=[16,15,14,13,12,11,10,9],YR=[946,985,1029,1078,1132,1191,1255,1325],rows=[],teeth=[];
 const cols=[['#33407c','#28336a'],['#2f3c78','#242f64'],['#2b3873','#212b5d'],['#27336c','#1d2756'],['#232e64','#1a234f'],['#1f295c','#171f48'],['#1b2454','#141b40'],['#171f4a','#101636']];
 NR.forEach((n,i)=>{const sp=1016/n,sc=sp*.86/386;for(let j=0;j<n;j++){const x=32+sp*(j+.5)+noise1(5)(i*9.7+j*3.1)*5;teeth.push({i,j,x,s:sc,y:0})}});
 const hillY=(i,x)=>YR[i]+Math.sin(x/(150+i*22)+i*1.7)*(5+i*1.1)+Math.sin(x/61+i*3)*1.6;
 for(const q of teeth)q.y=hillY(q.i,q.x)+4;
 // which of the hundred do well: 81, scattered, and the order in which they light
 const r6=rng(81),ord=teeth.map((_,i)=>i);for(let i=ord.length-1;i>0;i--){const j=Math.floor(r6()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}ord.forEach((k,i)=>{teeth[k].rank=i});
 const small=(kind)=>art('lant'+kind,[-215,-330,215,130],.62,c=>{const S0=.98;c.scale(S0,S0);if(kind==='stump'){const b=botArt('full',.42);c.drawImage(b.c,b.x,b.y,b.w,b.h);M.cut(c,STUMP,{color:'#7a7f9e',to:'#4a5080',lift:5,rough:.5})}else{const lit1=kind==='lit',b=botArt('full',0),t=topArt(lit1?'gold':'white',0);c.drawImage(b.c,b.x,b.y,b.w,b.h);c.drawImage(t.c,t.x,t.y,t.w,t.h);if(lit1){c.globalCompositeOperation='source-atop';c.fillStyle=rg(c,0,-20,20,260,[[0,'rgba(255,214,110,.75)'],[1,'rgba(255,190,70,0)']]);c.fillRect(-300,-400,600,700);c.globalCompositeOperation='source-over'}else{const cv=c.canvas,cp=createCanvas(cv.width,cv.height);cp.getContext('2d').drawImage(cv,0,0);c.globalCompositeOperation='multiply';c.fillStyle=lg(c,0,-320,0,130,[[0,'#5b6cb4'],[.55,'#3d4a8c'],[1,'#232b60']]);c.fillRect(-300,-400,600,700);c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-in';c.drawImage(cp,0,0);c.globalCompositeOperation='source-over'}}});
 const halo=()=>art('halo',[-150,-150,150,150],.6,c=>{c.fillStyle=rg(c,0,0,4,150,[[0,'rgba(255,196,86,.6)'],[.4,'rgba(255,160,60,.2)'],[1,'rgba(255,150,40,0)']]);c.fillRect(-150,-150,300,300)});
 const lamp6={};NR.forEach((n,i)=>{const strip=free([-140,YR[i]-20,1220,YR[i]+(i===7?170:84)],c=>{const p=[];for(let x=-140;x<=1220;x+=10)p.push([x,hillY(i,x)]);lit.cut(c,[[...p,[1220,YR[i]+(i===7?180:90)],[-140,YR[i]+(i===7?180:90)]]],{color:cols[i][0],to:cols[i][1],lift:0,th:3,edge:'#5a6bb4',rough:.6,rim:1.5,paint:q=>{const r=rng(i+60);for(let k=0;k<70;k++){const x=r()*1360-140,y=hillY(i,x)+4+r()*30,h=7+i*1.5+r()*6;M.lines(q,[[[x,y],[x+(r()-.5)*5,y-h*.6],[x+(r()-.5)*9,y-h]]],{color:'#5f72bd',w:2+i*.15,a:.5,taper:true})}}})},{z:-150+i*17,lift:10}),
   crowd=S.dyn((c,t)=>{c.fillStyle=lg(c,0,YR[i]-150,0,YR[i]+30,[[0,'rgba(44,56,130,0)'],[1,`rgba(44,56,130,${.34-.03*i})`]]);c.fillRect(-140,YR[i]-150,1360,180);const lv2=S.b6l.get('m',t);for(const q of teeth){if(q.i!==i)continue;const pop=clamp((t-tcr-(q.j/n)*.42-(7-i)*.03)/.3),on=clamp((lv2-q.rank)*1.2);const flick=S.b6l.get('shade',t)>0&&q.rank>=57&&q.rank<65?S.b6l.get('shade',t)*(.45+.4*Math.sin(t*7+q.rank*2.1)):0,L=Math.max(on,flick);
     c.save();c.translate(q.x,q.y);c.scale(q.s,q.s);if(L>0){c.globalCompositeOperation='screen';c.globalAlpha=L;const h=halo();c.drawImage(h.c,-430,-560,860,860);c.globalCompositeOperation='source-over';c.globalAlpha=1}
     c.translate(0,-40);const st=small('stump');if(pop<1)c.drawImage(st.c,st.x,st.y,st.w,st.h);if(pop>0){const o=small('dim');c.save();c.translate(0,(1-E.out(pop))*-420);c.globalAlpha=Math.min(1,pop*3);c.drawImage(o.c,o.x,o.y,o.w,o.h);if(L>0){const l=small('lit');c.globalAlpha=L;c.drawImage(l.c,l.x,l.y,l.w,l.h)}c.restore()}c.restore()}},{z:-152+i*17});rows.push(crowd,strip)});
 S.b6l=S.dyn(()=>{},{m:0,shade:0});g.add(S.b6l);S.b6l.to(t81-.04,{m:81},.95,'io');
 // the share that did well, cut out of the sky
 const num=(key,txt,size,w,h)=>art(key,[-w/2,-h/2,w/2,h/2],1.2,q=>lit.txt(q,txt,0,size*.36,size,{color:'#ffd35a',w:800,press:false}));
 const big=(key,txt,size,w,h,x,y,o)=>S.dyn((c,t,n)=>{const a=n.get('m',t);if(a<=0)return;const v=n.get('shade',t),p=num(key+Math.round(v),txt(Math.round(v)),size,w,h);c.save();c.translate(x,y);c.scale(.8+.2*a,.8+.2*a);c.globalAlpha=Math.min(1,a*1.4);c.globalCompositeOperation='screen';c.fillStyle=rg(c,0,0,20,w*.62,[[0,'rgba(255,190,80,.42)'],[1,'rgba(255,160,60,0)']]);c.fillRect(-w,-h,w*2,h*2);c.globalCompositeOperation='source-over';for(let i=12;i>0;i-=2){const e=tint(key+Math.round(v)+'e'+(i>10),p,i>10?'#050a24':'#b06a1c');c.drawImage(e.c,p.x+i*.45,p.y+i,p.w,p.h)}c.drawImage(p.c,p.x,p.y,p.w,p.h);c.restore()},{z:-60,m:0,shade:0,...o});
 const n81=big('n81',v=>v+'%',250,640,300,378,768);n81.to(t81-.06,{m:1},.35,'back').to(t81-.04,{shade:81},.9,'io');S.sfx(t81-.04,'pop',.7).sfx(t81+.2,'tick',.5).sfx(t81+.45,'tick',.5).sfx(t81+.7,'tick',.5);
 g.add(sky,moon,...rows.slice(0,2),em,ringL,n81,...rows.slice(2));
 for(let i=0;i<rows.length;i++)rows[i].from(ti6+.05+(15-i)*.018,{y:'+=560'},.7,'soft');
 // drifting mist and grass in front of the lens
 const blades=free([-140,1080,1220,1520],c=>{const r=rng(14),leaf=(x,h,b,w,k)=>lit.cut(c,[sm([[x-w*.4,1510],[x-w*.5+b*.2,1510-h*.4],[x+b*.7-w*.2,1510-h*.8],[x+b,1510-h],[x+b*.7+w*.24,1510-h*.74],[x+w*.55+b*.2,1510-h*.36],[x+w*.45,1510]],true)],{color:k%3?'#0d1336':'#141c48',to:'#070a1e',lift:9,th:3,rough:.3,rim:1.1,paint:q=>M.lines(q,[sm([[x,1510],[x+b*.25,1510-h*.4],[x+b*.8,1510-h*.86]],false)],{color:'#2b3873',w:2,a:.7})});
   for(let i=0;i<9;i++)leaf(-70+i*26+r()*12,330-i*24+r()*30,-60+i*17+r()*24,40-i*1.6,i);for(let i=0;i<9;i++)leaf(1150-i*26-r()*12,300-i*22+r()*30,60-i*17-r()*24,40-i*1.6,i)},{z:76,lift:30}).sway({rot:.35,period:5});
 blades.from(ti6+.1,{y:'+=360'},.7,'soft');g.add(blades);
 g.to(tk,{s:1.03},t81-tk,'sine');
 S.b6set={g,rows,n81,moon,big,teeth,sky,blades}}
S.b5set.g.to(T6-.06,{y:'+=0'},.01);
S.b5set.lv.to(T6-.02,{y:'+=640'},.5,'in');S.b5set.pivot.to(T6,{y:'+=640'},.5,'in');S.b5set.table.to(T6,{y:'+=440'},.5,'in');S.b5set.near.to(T6-.04,{y:'+=420'},.4,'in');S.b5set.disc.to(T6-.04,{y:'-=560'},.4,'in');S.b5set.nine.hide(T6+.36).to(T6-.04,{y:'-=560'},.4,'in');S.sfx(T6,'whoosh',.7);

/* 7: the same night, one step closer. A single tooth whose halves can be swapped, and the lights that go out behind it */
{const q6=S.b6set,g=q6.g,tj=at('b7','just'),tc=at('b7','crown'),tr=at('b7','root'),t60=at('b7','60'),tn=at('b7','neither'),tw=at('b7','worse');
 g.to(T7-.08,{s:1.12,y:'+=78'},.9,'io');q6.n81.to(T7-.1,{m:0},.24,'in');
 S.b6em.to(T7-.1,{y:'+=420',x:'+=150'},.8,'io');q6.moon.to(T7-.1,{shade:1190,m:1030},.8,'io');
 S.b6l.to(t60-.06,{m:57},.55,'io').to(t60-.06,{shade:1},.5);
 const n57=q6.big('n57',v=>'57 to',132,480,190,768,690),n65=q6.big('n65',v=>'65%',200,480,240,768,836);for(const[n,d]of[[n57,0],[n65,.12]]){g.kids.includes(n)||g.add(n);n.z=30;n.to(t60+d,{m:1},.35,'back')}S.sfx(t60-.04,'drop',.7).sfx(t60+.12,'pop',.6);
 const h=S.group({x:278,y:1006,s:1.1,z:40,order:-119});h.show(T7-.2).hide(T8+.5);
 const mk=(k,top)=>free(top?[-225,-350,234,CUT+10]:[-215,CUT-2,222,352],c=>slab(c,(top?'top':'bot')+k+'0',(top?topArt:botArt)(k,0),9,top?'#7d4a10':'#8a6430'),{y:top?-8:3,lift:26}),ed=free([-240,-365,250,380],c=>{const q=G.offset([G.svg(D.lowerMolar)[0].filter((_,i)=>i%3===0)],17);lit.cut(c,[sm(q[0].filter((_,i)=>i%3===0))],{color:'#141b45',to:'#080c24',lift:0,th:5,rough:.8,rim:1.3})},{lift:34});
 const tg=mk('gold',1),tb=mk('goldbad',1),bf=mk('full',0),bs=mk('short',0),aura=S.dyn((c,t)=>{c.globalCompositeOperation='screen';c.fillStyle=rg(c,0,40,40,460,[[0,'rgba(255,190,90,.5)'],[.5,'rgba(255,150,60,.16)'],[1,'rgba(255,140,50,0)']]);c.fillRect(-480,-460,960,960)});
 // a red pulse on whichever half is poor
 const hot=S.dyn((c,t,n)=>{const v=n.get('m',t),w=n.get('shade',t),p=.62+.38*Math.sin(t*6);c.globalCompositeOperation='screen';if(v>0){c.fillStyle=rg(c,98,-92,4,150,[[0,`rgba(255,70,50,${.75*v*p})`],[1,'rgba(240,40,40,0)']]);c.fillRect(-60,-250,320,320)}if(w>0)for(const[x,y,r]of[[-112,214,120],[119,196,120]]){c.fillStyle=rg(c,x,y,4,r,[[0,`rgba(255,70,50,${.7*w*p})`],[1,'rgba(240,40,40,0)']]);c.fillRect(x-r,y-r,r*2,r*2)}},{z:3,m:0,shade:0});
 h.add(aura,ed,bf,bs,tg,tb,hot);for(const n of[tb,bs])n.set(-1,{sx:.001,a:0});
 h.from(T7-.1,{y:'+=980',rot:-5},.7,'soft');h.sway({rot:.5,period:4.6});
 // the swap: one half turns on its spine and the other face comes round
 const swap=(t,a,b)=>{a.to(t,{sx:.001},.13,'in').set(t+.131,{a:0});b.set(t+.13,{a:1}).to(t+.131,{sx:1},.26,'back');S.sfx(t,'flip',.7)};
 swap(tc-.04,tg,tb);hot.to(tc+.1,{m:1},.25).to(tr-.06,{m:0},.12);swap(tr-.06,tb,tg);swap(tr+.02,bf,bs);hot.to(tr+.18,{shade:1},.25);
 const t2=lerp(tn,tw,.5);swap(tn,bs,bf);swap(tn+.06,tg,tb);hot.to(tn,{shade:0},.12).to(tn+.2,{m:1},.25);swap(t2,tb,tg);swap(t2+.06,bf,bs);hot.to(t2,{m:0},.12).to(t2+.2,{shade:1},.25);
 S.b7set={h}}

/* ================= 8. nobody tosses a coin for this ================= */
const T9=B.b9.t0,T10=B.b10.t0,FR=[-90,430,1170,1490];
const coinFace=good=>art('coin'+good,[-256,-256,256,256],good?3.1:1.9,c=>{const A=good?['#f7d768','#b9791e','#fff0b0','#8a5210']:['#a98f6a','#4a3524','#d8c096','#33231a'];
 lit.cut(c,G.ellipse(0,0,248),{color:A[0],to:A[1],lift:0,th:0,rough:.15,rim:1.6,paint:q=>{for(let i=0;i<90;i++){const a=i/90*TAU;M.lines(q,[[[Math.cos(a)*236,Math.sin(a)*236],[Math.cos(a)*250,Math.sin(a)*250]]],{color:A[3],w:3,a:.6,emboss:.8})}
  M.hole(q,G.ellipse(0,0,222),{color:mix(A[0],A[1],.35),to:mix(A[0],A[1],.7),depth:9,rough:.1,sh:.7,lip:A[2]});for(let i=0;i<40;i++){const a=i/40*TAU;M.cut(q,G.ellipse(Math.cos(a)*206,Math.sin(a)*206,6.5),{color:A[2],to:A[0],lift:3,rough:0,rim:1.2})}
  for(let i=0;i<30;i++){const a=i/30*TAU+.05,h=.062;M.cut(q,[[[Math.cos(a-h)*60,Math.sin(a-h)*60],[Math.cos(a-h)*188,Math.sin(a-h)*188],[Math.cos(a)*196,Math.sin(a)*196],[Math.cos(a+h)*188,Math.sin(a+h)*188],[Math.cos(a+h)*60,Math.sin(a+h)*60]]],{color:mix(A[0],A[2],.4),to:mix(A[0],A[1],.4),lift:3,rough:.1,rim:.9})}
  q.save();q.scale(.5,.5);q.translate(0,-10);const e=G.offset([G.svg(D.lowerMolar)[0].filter((_,i)=>i%3===0)],20);lit.cut(q,[sm(e[0].filter((_,i)=>i%3===0))],{color:A[1],to:A[3],lift:10,th:6,rough:.4});const t=topArt(good?'gold':'goldbad',good?0:.35,good?1.7:1.2),b=botArt(good?'full':'short',good?0:.35,good?1.7:1.2);q.drawImage(b.c,b.x,b.y+4,b.w,b.h);q.drawImage(t.c,t.x,t.y-6,t.w,t.h);q.restore();
  M.foil(q,-250,-250,500,500,{a:good?.55:.25,angle:-34});if(!good){const r=rng(3);for(let i=0;i<14;i++){const a=r()*TAU,d=90+r()*130;M.cut(q,G.blob(Math.cos(a)*d,Math.sin(a)*d,10+r()*22,8+r()*16,{seed:i,amp:.3}),{color:'#5c6f58',to:'#3c4a3c',lift:1,rough:.8,a:.5})}}}})});
// a coin with real thickness that turns about a level axis
const coin=(c,x,y,r,th)=>{const cs=Math.cos(th),sn=Math.sin(th),sy=Math.max(.02,Math.abs(cs)),T=r*.17,f=coinFace(cs>0),k=r/248;c.save();c.translate(x,y);const g=lg(c,-r,0,r,0,[[0,'#4a2a0a'],[.16,'#b9791e'],[.32,'#fff0b0'],[.5,'#c98a28'],[.72,'#f0c850'],[.88,'#8a5210'],[1,'#3a2008']]),d=T*sn*Math.sign(cs||1);for(let i=0;i<=12;i++){c.fillStyle=g;c.beginPath();c.ellipse(0,d*(.5-i/12)*-1,r,r*sy,0,0,7);c.fill()}c.strokeStyle='rgba(50,26,6,.35)';c.lineWidth=1.4;for(let i=1;i<44;i++){const u=-Math.cos(i/44*Math.PI)*r,h=Math.sqrt(Math.max(0,1-(u/r)**2))*r*sy;c.beginPath();c.moveTo(u,(d>0?-1:1)*h-d*.5);c.lineTo(u,(d>0?-1:1)*h+d*.5);c.stroke()}
 c.translate(0,d*.5);c.scale(k,k*sy);c.drawImage(f.c,f.x,f.y,f.w,f.h);c.restore()};
const medal=(yr,o)=>free([-118,-520,122,124],c=>{for(const d of[-1,1])lit.cut(c,[[[d*8-13,-520],[d*8+13,-520],[d*24+13,-86],[d*24-13,-86]]],{color:d<0?'#c8323a':'#e9dcc0',to:d<0?'#7a1a24':'#a89a78',lift:4,th:2,rough:.4});lit.cut(c,G.star(0,0,112,103,30),{color:'gold',lift:7,th:6,rough:.1,paint:q=>M.foil(q,-112,-112,224,224,{a:.6,angle:-30})});lit.cut(c,G.ellipse(0,0,88),{color:'#1c2c55',to:'#0e1733',lift:0,th:0,rough:.2,paint:q=>{for(let i=0;i<24;i++){const a=i/24*TAU;M.cut(q,G.ellipse(Math.cos(a)*78,Math.sin(a)*78,3.4),{color:'gold',lift:1.5,rough:0})}}});lit.txt(c,yr,0,20,55,{color:'#ffd86a',w:800,max:130})},{px:0,py:-520,lift:20,...o});
{const g=S.group({z:-120,order:-118}),t0=T8-.14;g.show(t0).hide(T9+.8);const tr8=at('b8','randomizes'),tp8=at('b8','patients'),tb8=at('b8','bad'),td8=at('b8','dentistry'),ts8=at('b8','so'),ta8=at('b8','association');
 // the treatment room at first light
 const room=free([-90,430,1170,1490],c=>{lit.cut(c,G.rect(-90,430,1260,1060),{color:'#2a8a8c',lift:0,th:0,rough:0,rim:0,paint:q=>{wash(q,lg(q,0,520,1080,1400,[[0,'#46a7a2'],[.5,'#22797f'],[1,'#0f4756']]));for(let i=0;i<15;i++){q.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,20,40,.05)';q.fillRect(-90+i*84,430,42,760)}
   lit.hole(q,'M66 1130 L66 800 C66 640 178 560 300 560 C422 560 534 640 534 800 L534 1130Z',{color:'#ffd9a0',to:'#ff9f6e',depth:16,paint:p=>{wash(p,lg(p,0,560,0,1130,[[0,'#ffb184'],[.5,'#ffd59a'],[1,'#fff2cc']]));for(const[r,v]of[[190,'#ffe0a6'],[130,'#ffefc2'],[76,'#fffbe6']])M.cut(p,G.ellipse(300,1010,r),{color:v,lift:4,rough:.6,tex:.3});for(const[y,a,b]of[[1010,'#e88f78','#c86f70'],[1064,'#a85a70','#7d4468']]){const h=[];for(let x=40;x<=560;x+=14)h.push([x,y+Math.sin(x/52+y)*18+Math.sin(x/21)*5]);M.cut(p,[[...h,[560,1160],[40,1160]]],{color:a,to:b,lift:7,rough:1})}}});
   for(const p of[[[300,560],[300,1130]],[[66,800],[534,800]],[[66,966],[534,966]]])lit.cut(q,G.strip(p,14),{color:'#cfeee6',to:'#7fc0ba',lift:6,th:4,rough:.3});lit.cut(q,[...P('M46 1140 L46 800 C46 626 166 540 300 540 C434 540 554 626 554 800 L554 1140Z'),...P('M66 1130 L66 800 C66 640 178 560 300 560 C422 560 534 640 534 800 L534 1130Z')],{color:'#e6f6ef',to:'#8cc7bf',lift:8,th:5,rough:.3});lit.cut(q,G.rrect(20,1130,560,34,8),{color:'#e6f6ef',to:'#7db8b2',lift:9,th:6,rough:.3});
   for(let k=0;k<3;k++){const x=650+k*150;lit.cut(q,G.rrect(x,1010,134,400,8),{color:'#1f7078',to:'#0f4654',lift:7,th:5,rough:.3});lit.cut(q,G.rrect(x+16,1030,102,120,5),{color:'#2a8088',to:'#175866',lift:4,th:2,rough:.3});lit.cut(q,G.rrect(x+46,1056,42,10,5),{color:'gold',lift:4,th:2,rough:.1})}lit.cut(q,G.rect(610,986,600,28),{color:'#bfe3da',to:'#6aa7a4',lift:8,th:5,rough:.3});
   const bx=(x,w,h,v)=>{lit.cut(q,G.rrect(x,986-h,w,h,5),{color:v,to:mix(v,'ink',.4),lift:6,th:3,rough:.4});for(const k of[.12,.2,.8])lit.cut(q,G.rect(x+3,986-h*(1-k),w-6,4),{color:'gold',lift:1,th:0,rough:0})};bx(980,34,120,'#4f86cf');bx(1016,40,136,'#d9652c');bx(1058,34,112,'#4f86cf');
   for(const[x,l,rot]of[[694,190,-9],[712,214,-2],[732,200,6]]){q.save();q.translate(x,960);q.rotate(rot*Math.PI/180);lit.cut(q,G.rrect(-5,-l,10,l,5),{color:'steel',lift:5,th:2,rough:.1});for(let i=0;i<6;i++)lit.line(q,[[-5,-l*.5-i*9],[5,-l*.5-i*9]],{color:'#5a6b88',w:2,a:.7});if(rot===-9)lit.cut(q,G.ellipse(0,-l-14,19),{color:'#eaf6ff',to:'#9fc0dc',lift:4,th:3,rough:.1});else lit.line(q,sm([[0,-l],[3,-l-16],[rot<0?-10:12,-l-26]],false),{color:'#dfe8f2',w:4});q.restore()}lit.cut(q,'M668 884 L758 884 L750 986 L676 986Z',{color:'#dff3f0',to:'#7fb8b8',lift:7,th:4,rough:.3,paint:x=>wash(x,lg(x,668,0,758,0,[[0,'rgba(255,255,255,.5)'],[.4,'rgba(255,255,255,0)'],[1,'rgba(10,50,66,.35)']]))});
   for(let i=0;i<13;i++){const a=(-168+i*13)*Math.PI/180,l=88+((i*37)%40),x=872+Math.cos(a)*l*.86,y=916+Math.sin(a)*l;lit.cut(q,[sm([[872,922],[lerp(872,x,.5)-Math.sin(a)*13,lerp(922,y,.5)+Math.cos(a)*13-8],[x,y],[lerp(872,x,.5)+Math.sin(a)*13,lerp(922,y,.5)-Math.cos(a)*13-8]])],{color:i%3?'#5fb36a':'#8fd07e',to:'#22694c',lift:5,th:2,rough:.3,paint:g=>M.lines(g,[[[872,922],[x,y]]],{color:'#d8f2b8',w:2,a:.6})})}lit.cut(q,'M828 912 L916 912 L904 986 L840 986Z',{color:'#f0c27a',to:'#b9682c',lift:7,th:4,rough:.4});lit.cut(q,G.rrect(822,902,100,18,6),{color:'#ffd99a',to:'#c98040',lift:5,th:3,rough:.3});
   wash(q,lg(q,0,1180,0,1400,[[0,'rgba(6,30,44,0)'],[1,'rgba(6,30,44,.75)']]))}})},{z:-170,shadow:0});
 const beams=S.dyn((c,t)=>{c.globalCompositeOperation='screen';for(const[x,w,a]of[[150,110,.2],[330,130,.16]]){c.fillStyle=lg(c,x,700,x+520,1400,[[0,`rgba(255,220,150,${a+.03*Math.sin(t*1.3+x)})`],[1,'rgba(255,210,140,0)']]);c.beginPath();c.moveTo(x,640);c.lineTo(x+w,640);c.lineTo(x+w+640,1500);c.lineTo(x+380,1500);c.closePath();c.fill()}},{z:-160});
 // operating light and chair, soft and dark, close to the lens
 const lampArm=free([640,470,1180,860],c=>{lit.cut(c,G.strip([[1180,520],[1040,560],[930,640]],[30,24]),{color:'#0e3a48',to:'#082430',lift:6,th:4});lit.cut(c,'M760 640 C800 590 960 570 1040 640 C1056 680 1040 720 1010 738 L800 748 C766 728 746 690 760 640Z',{color:'#134a58',to:'#0a2c3a',lift:8,th:6,rough:.4});lit.cut(c,G.ellipse(904,742,122,26),{color:'#fff6d8',to:'#ffd98a',lift:0,th:0,rough:.2});for(const x of[840,904,968])lit.cut(c,G.ellipse(x,742,22,14),{color:'#ffffff',lift:2,th:1,rough:.1})},{z:52,lift:30,px:1000,py:520}).sway({rot:.5,period:5.4});
 const chair=free([-120,1080,520,1520],c=>{lit.cut(c,'M-120 1520 L-120 1190 C-60 1150 -10 1140 40 1180 C90 1230 130 1300 210 1320 L430 1336 C480 1342 500 1376 486 1410 L470 1520Z',{color:'#0f3f50',to:'#071f2c',lift:0,th:8,rough:.5,rim:1.6});lit.cut(c,G.rrect(-60,1080,130,120,40),{color:'#134a5c',to:'#0a2a38',lift:9,th:7,rough:.4});M.lines(c,[sm([[-100,1240],[20,1236],[90,1310],[220,1350],[440,1366]],false)],{color:'#2c7484',w:3,a:.8,emboss:.6})},{z:74,lift:34});
 // the coin fills the frame, then drops back into the room
 const ck={x:t=>cn.get('m',t),y:t=>cn.get('shade',t)},cn=S.dyn((c,t)=>{const x=ck.x(t),y=ck.y(t),r=cr8.get('m',t),th=cr8.get('shade',t);if(y>1900)return;c.save();c.globalAlpha=.4;c.filter=`blur(${14*LO}px)`;c.fillStyle='#04141c';c.beginPath();c.ellipse(x+r*.12,y+r*.2,r*.98,r*Math.max(.1,Math.abs(Math.cos(th)))*.98,0,0,7);c.fill();c.restore();coin(c,x,y,r,th)},{z:20,m:540,shade:960}),cr8=S.dyn(()=>{},{m:300,shade:0});
 cn.set(-1,{m:760,shade:2150}).set(t0,{m:760,shade:2150}).to(t0,{m:540,shade:965},.3,'out');cr8.set(-1,{m:800,shade:-1.2}).to(t0,{shade:0},.34,'out').to(t0+.4,{m:205},tr8-t0-.42,'io');cn.to(t0+.4,{m:350,shade:1010},tr8-t0-.42,'io');
 const up8=tb8-tr8;cr8.to(tr8,{shade:Math.PI*11},up8,'lin');cn.to(tr8,{shade:752},up8*.52,'out').to(tr8+up8*.52,{shade:962},up8*.48,'in');cn.to(tr8,{m:480},up8,'lin');for(let i=0;i<5;i++)S.sfx(tr8+i*up8/5,'tick',.35);
 // a gloved palm: no
 const FG=(q,p,w0,w1,L)=>{const[a,b]=p,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,nx=-uy,ny=ux,o=[],W1=u=>lerp(w0,w1,u)*(1+.05*Math.sin(u*Math.PI*3+.4));for(let i=0;i<=14;i++){const u=i/14,w=W1(u)/2;o.push([a[0]+dx*u+nx*w,a[1]+dy*u+ny*w])}for(let k=1;k<12;k++){const h=Math.PI*k/12;o.push([b[0]+(nx*Math.cos(h)+ux*Math.sin(h))*w1/2,b[1]+(ny*Math.cos(h)+uy*Math.sin(h))*w1/2])}for(let i=14;i>=0;i--){const u=i/14,w=W1(u)/2;o.push([a[0]+dx*u-nx*w,a[1]+dy*u-ny*w])}
   lit.cut(q,[sm(o)],{color:'#c3ccff',to:'#7d8ce6',lift:L,th:6,edge:'#4a59b8',rough:.3,rim:1.6,paint:x=>{M.plies(x,[sm(o)],{n:3,step:w1*.115,color:'#a9b6fb',to:'#e6eaff',lift:3.5,rough:.3,tex:.3});for(const u of[.36,.68]){const cx=a[0]+dx*u,cy=a[1]+dy*u,w=W1(u)*.34;M.lines(x,[sm([[cx-nx*w-ux*3,cy-ny*w-uy*3],[cx+ux*7,cy+uy*7],[cx+nx*w-ux*3,cy+ny*w-uy*3]],false),sm([[cx-nx*w*.8+ux*13,cy-ny*w*.8+uy*13],[cx+ux*20,cy+uy*20],[cx+nx*w*.8+ux*13,cy+ny*w*.8+uy*13]],false)],{color:'#4a59b8',w:3.4,a:.6,emboss:.7})}}})};
 const hand=free([-330,-520,330,640],c=>{lit.cut(c,'M-134 262 C-70 280 84 280 146 262 C164 300 176 340 184 372 L226 660 L-216 660 L-172 372 C-162 336 -150 298 -134 262Z',{color:'#ffffff',to:'#b9cde0',lift:9,th:7,rough:.6,paint:q=>{for(const[a,b]of[[-96,-150],[-20,-30],[80,120]])M.lines(q,[sm([[a,300],[(a+b)/2+14,420],[b,660]],false)],{color:'#7f97b4',w:6,a:.45,taper:true,emboss:.7});M.lines(q,[sm([[-176,372],[-60,392],[80,392],[186,372]],false),sm([[-178,382],[-60,402],[80,402],[188,382]],false)],{color:'#8ea6c2',w:3,a:.6,emboss:.6});for(const y of[330,356])lit.dot(q,150-(y-330)*.2,y,8,'#dfe9f4')}});FG(c,[[112,-70],[176,-318]],78,58,10);FG(c,[[44,-96],[70,-420]],88,68,10);FG(c,[[-32,-100],[-42,-452]],90,72,10);FG(c,[[-106,-84],[-154,-396]],88,68,10);FG(c,[[-92,96],[-262,-92]],104,74,12);
  const pl='M-152 -110 C-120 -150 -60 -152 -30 -140 C10 -152 60 -146 84 -128 C120 -128 156 -112 158 -70 C166 20 150 110 122 176 C112 206 112 230 116 262 L-104 262 C-104 232 -112 204 -132 170 C-164 110 -166 -20 -152 -110Z';lit.cut(c,pl,{color:'#b7c2ff',to:'#7585e2',lift:10,th:7,edge:'#4a59b8',rough:.3,rim:1.5,paint:q=>{wash(q,rg(q,10,0,10,210,[[0,'rgba(240,243,255,.95)'],[.5,'rgba(206,214,255,.6)'],[1,'rgba(120,136,230,0)']]));
   const pad=(d,a,b)=>M.cut(q,d,{color:a,to:b,lift:8,rough:.3,rim:1.4,paint:x=>M.plies(x,d,{n:2,step:15,color:a,to:'#eef1ff',lift:3,rough:.3,tex:.3})});
   pad('M-190 60 C-150 -8 -92 -16 -52 24 C-14 66 -14 150 -44 214 C-60 248 -82 268 -104 290 L-220 300Z','#c5cfff','#8e9cf0');pad('M190 40 C140 44 96 78 82 130 C72 176 84 230 104 290 L230 290Z','#bcc7ff','#8593ea');
   for(const[x,y,w]of[[-106,-108,44],[-34,-116,44],[44,-112,44],[116,-92,38]])M.cut(q,G.ellipse(x,y,w,30),{color:'#cdd6ff',to:'#9aa8f4',lift:5,rough:.2,rim:1.2});
   M.lines(q,[sm([[-150,2],[-96,-34],[-20,-34],[70,2],[108,40]],false),sm([[-116,-52],[-20,-62],[80,-46],[150,-10]],false),sm([[6,-24],[24,40],[22,110],[8,180]],false)],{color:'#4353b4',w:5,a:.62,taper:true,emboss:.8});for(let i=0;i<5;i++)M.lines(q,[sm([[-110,214+i*11],[-20,222+i*11+(i%2)*4],[110,212+i*11]],false)],{color:'#5262c0',w:3,a:.34,taper:true,emboss:.6})}});
  // rolled cuff, coat sleeve
  lit.cut(c,'M-122 240 C-60 262 70 262 134 240 L142 284 C80 308 -70 308 -130 284Z',{color:'#d3daff',to:'#7d8ce6',lift:7,th:6,edge:'#4a59b8',rough:.4});0},{x:612,y:1046,s:.86,z:30,lift:38});
 hand.from(tb8-.36,{x:'+=420',y:'+=760',rot:26},.4,'out');hand.to(tb8+.05,{x:'+=16',rot:3},.08,'out').to(tb8+.13,{x:'-=16',rot:0},.4,'spring');S.sfx(tb8,'tap',.9);
 // it glances off and falls
 cr8.to(tb8+.01,{shade:'+='+Math.PI*2.4},ts8-tb8+.3,'lin');cn.to(tb8+.01,{m:196,shade:868},.2,'out').to(tb8+.21,{m:20,shade:2000},.62,'in');
 lampArm.to(ts8-.1,{y:'-=420',x:'+=120',rot:'+=14'},.5,'in');S.sfx(ts8-.1,'drop',.6);hand.to(ts8-.02,{y:'+=1100',rot:10},.42,'in');
 // four studies on one loose thread
 const MXs=[150,410,670,930],MYs=[856,936,936,856],ms=['1995','2000','2011','2026'].map((y,i)=>medal(y,{x:MXs[i],y:MYs[i],z:34}));
 ms.forEach((m,i)=>{m.from(ts8+.06+i*.1,{y:'-=760'},.42,'back');m.sway({rot:1.4,period:3.2,phase:i*.8});S.sfx(ts8+.2+i*.1,'tick',.5)});
 const thread=S.dyn((c,t,n)=>{const v=n.get('m',t);if(v<=0)return;const p=[];for(let i=0;i<=120;i++){const u=i/120,x=lerp(-40,1120,u);p.push([x,lerp(1006,1006,u)+Math.sin(u*Math.PI)*74+Math.sin(u*Math.PI*8+t*1.4)*5])}c.lineCap='round';c.setLineDash([24,22]);for(const[dx,dy,w,k]of[[4,9,11,'rgba(2,20,30,.5)'],[0,0,10,'#c8323a'],[-1,-3,3,'#ff9b8e']]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();const m=Math.floor(120*v);for(let i=0;i<=m;i++)i?c.lineTo(p[i][0]+dx,p[i][1]+dy):c.moveTo(p[i][0]+dx,p[i][1]+dy);c.stroke()}c.setLineDash([])},{z:32,m:0});thread.to(ta8-.1,{m:1},.5,'io');
 const tl8=S.tag('Linked, not proven',{x:540,y:1214,size:54,color:'enamel',ink:'night',z:44});tl8.from(ta8+.12,{s:.6,a:0},.35,'back');S.sfx(ta8-.05,'slide',.5);
 for(const n of[room,beams,chair,lampArm])n.show(t0+.3);
 g.add(room,beams,chair,lampArm,thread,...ms,cn,cr8,hand,tl8);S.b8set={g,ms,thread,tl8}}

/* ================= 9. an altarpiece of four studies ================= */
{const g=S.group({z:-120,order:-117}),te=at('b9','every'),ta=at('b9','agrees'),t2h=at('b9','two'),th=at('b9','halves'),tb=at('b9','beat'),tt=T9-.12;g.show(tt).hide(T10+1.3);
 const NX=[141,407,673,939],NW=228,arch=(x,k=0)=>{const w=NW/2-k,y=742,p=[[x-w,1226-k],[x-w,y]];for(let i=1;i<=14;i++){const a=i/14;p.push([x-w+w*(1-Math.cos(a*Math.PI/2)),y-(w*1.12)*Math.sin(a*Math.PI/2)])}for(let i=13;i>=0;i--){const a=i/14;p.push([x+w-w*(1-Math.cos(a*Math.PI/2)),y-(w*1.12)*Math.sin(a*Math.PI/2)])}p.push([x+w,1226-k]);return p};
 // the four worlds, each one the set we have already visited; its round light stands behind the tooth like a halo
 const without=(grp,drop,fn)=>{const k=grp.kids;grp.kids=k.filter(n=>!drop.includes(n));const r=fn();grp.kids=k;return r},HY9=738;
 const put=(c,p,X,sx,sy,k,Y=HY9)=>{c.save();c.translate(X,Y);c.scale(k,k);c.filter='saturate(1.45) contrast(1.12)';c.drawImage(p.c,p.x-sx,p.y-sy,p.w,p.h);c.restore()};
 const scenes=[
  (c,X)=>{wash(c,lg(c,0,980,0,1230,[[0,'#5a2a3c'],[1,'#171a33']]));put(c,without(S.b2root,S.b2set.blocks,()=>shot('w1',FR,.8,[S.b2root],T3-.3)),X,540,1010,.56)},
  (c,X)=>put(c,shot('w2',FR,.8,[S.b3set.o],T4-.2),X,556,762,.94),
  (c,X)=>{const q=S.b5set;put(c,without(q.g,[q.disc,q.nine,q.flash,q.near],()=>shot('w3',FR,.8,[q.g],T5+.1)),X,540+q.x0,q.LYc,1,1176);put(c,shot('w3d',[330,520,750,960],1,[q.disc,q.nine],T6-.25),X,540,744,.545)},
  (c,X)=>{const q=S.b6set;put(c,without(q.g,[S.b6em,q.n81,q.blades],()=>shot('w4',FR,.8,[q.g],at('b6','81')+1.3)),X,890,763,.6)}];
 const worlds=scenes.map((sc,i)=>free([NX[i]-NW/2-6,600,NX[i]+NW/2+6,1242],c=>{const X=NX[i];c.beginPath();c.rect(X-NW/2-4,600,NW+8,636);c.clip();sc(c,X);wash(c,lg(c,0,1040,0,1230,[[0,'rgba(8,10,34,0)'],[1,'rgba(8,10,34,.66)']]));wash(c,rg(c,X,HY9,110,190,[[0,'rgba(8,10,34,0)'],[1,'rgba(8,10,34,.2)']]))},{z:-40,shadow:0}));
 const bays=free([-110,560,1190,1300],c=>lit.cut(c,G.rect(-110,560,1300,740),{color:'#1a2450',to:'#0c1230',lift:0,th:0,rough:.4,rim:0}),{z:-50,shadow:0});
 worlds.forEach((w,i)=>w.from(tt+.16+i*.09,{y:'-=700'},.5,'out'));
 // carved frame: a navy front board, a gold arch and a stepped reveal in every bay
 const hole=k=>NX.map(x=>arch(x,k)),frame=free([-110,540,1190,1500],c=>{
   lit.cut(c,[[[-110,540],[1190,540],[1190,1500],[-110,1500]],...hole(9)],{color:'#8f560f',to:'#4a2a0a',lift:7,th:4,rough:.3});lit.cut(c,[[[-110,540],[1190,540],[1190,1500],[-110,1500]],...hole(1)],{color:'gold',lift:7,th:5,rough:.2});
   const bd=[[[-110,540],[1190,540],[1190,1500],[-110,1500]],...hole(-10)];lit.cut(c,bd,{color:'#24336b',to:'#111a40',lift:9,th:7,rough:.4,rim:1.6,paint:q=>{
     for(let i=0;i<5;i++){const x=(i-.5)*266+141,X=lerp(x,x,1);lit.cut(q,G.rrect(X-9,742,18,490,6),{color:'gold',lift:6,th:4,rough:.2});for(let k=0;k<19;k++)lit.line(q,[[X-8,756+k*25],[X+8,748+k*25]],{color:'#8a5210',w:3,a:.6});lit.cut(q,G.rrect(X-15,724,30,22,4),{color:'gold',lift:6,th:4,rough:.1});lit.cut(q,G.rrect(X-15,1218,30,20,4),{color:'gold',lift:6,th:4,rough:.1});
      const R=[];for(let k=0;k<8;k++){const a=k/8*TAU;R.push([X+Math.cos(a)*17,668+Math.sin(a)*17])}for(const[a,b]of R)lit.cut(q,G.ellipse(a,b,9.5),{color:'#c98a28',to:'#8a5210',lift:4,th:2,rough:.1});lit.cut(q,G.ellipse(X,668,12),{color:'#c8323a',to:'#7a1a24',lift:5,th:2,rough:.1});M.lines(q,[sm([[X-44,632],[X-22,644],[X-20,700],[X-34,722]],false),sm([[X+44,632],[X+22,644],[X+20,700],[X+34,722]],false)],{color:'#4f66b4',w:3,a:.8,emboss:.8})}
     lit.cut(q,G.rect(-110,1236,1300,11),{color:'gold',lift:5,th:4,rough:.2})}});
   ['1995','2000','2011','2026'].forEach((y,i)=>{lit.cut(c,G.rrect(NX[i]-104,1254,208,56,10),{color:'gold',lift:7,th:5,rough:.2,paint:q=>M.foil(q,NX[i]-104,1254,208,56,{a:.5,angle:-20})});lit.txt(c,y,NX[i],1300,50,{color:'#2a1405',w:800,max:180})})},{z:0,lift:30});
 frame.from(tt,{y:'-=960'},.46,'out');bays.from(tt,{y:'-=960'},.46,'out');S.sfx(tt,'slide',.8).sfx(tt+.44,'thud',.7);
 // one split tooth in each bay: first one half is poor, then both are good
 const kinds=[['white','short','white','full'],['whitebad','full','white','full'],['white','short','white','full'],['goldbad','full','gold','full']],n9=[];
 const mk=(k,top)=>free(top?[-225,-350,234,CUT+10]:[-215,CUT-2,222,352],c=>slab(c,(top?'top':'bot')+k+'0',(top?topArt:botArt)(k,0),8,top?(k.startsWith('gold')?'#7d4a10':'#66789a'):'#8a6430'),{lift:26});
 const glow9=S.dyn((c,t)=>{c.globalCompositeOperation='screen';NX.forEach((x,i)=>{const tk=tc9(i),v=clamp((t-tk)/.12),w=clamp((t-th-.1)/.12);if(v<=0)return;const f=.3+.7*Math.exp(-Math.max(0,t-tk-.12)/.35)+(w>0?.35+.75*Math.exp(-Math.max(0,t-th-.22)/.4):0);c.fillStyle=rg(c,x,984,10,250,[[0,`rgba(255,222,130,${Math.min(1,.7*f)*v})`],[1,'rgba(255,190,80,0)']]);c.fillRect(x-114,690,228,560)})},{z:4}),tc9=i=>lerp(te+.55,ta+.05,i/3);
 g.add(bays,...worlds,glow9);
 NX.forEach((x,i)=>{const h=S.group({x,y:984,s:.5,z:16}),[a,b,a2,b2]=kinds[i],ed=free([-240,-365,250,380],c=>{const q=G.offset([G.svg(D.lowerMolar)[0].filter((_,k)=>k%3===0)],15);lit.cut(c,[sm(q[0].filter((_,k)=>k%3===0))],{color:'#141b45',to:'#080c24',lift:0,th:5,rough:.8,rim:1.3})},{lift:30});const A=mk(a,1),Bt=mk(b,0),C=a!==a2?mk(a2,1):null,Dn=b!==b2?mk(b2,0):null;for(const n of[A,C])n&&n.set(-1,{y:-15});for(const n of[Bt,Dn])n&&n.set(-1,{y:13});
   const sm9=S.dyn((c,t,n)=>{const v=n.get('m',t);if(v<=0)return;c.globalCompositeOperation='screen';c.save();c.translate(0,CUT-2);c.scale(1,.16);c.fillStyle=rg(c,0,0,4,230,[[0,`rgba(255,255,240,${v})`],[.4,`rgba(255,226,120,${.8*v})`],[1,'rgba(255,190,70,0)']]);c.fillRect(-240,-240,480,480);c.restore()},{z:3,m:0});
   h.add(...[ed,Bt,Dn,A,C,sm9].filter(Boolean));g.add(h);h.from(tt+.34+i*.09,{y:'-=760'},.46,'back');S.sfx(tt+.5+i*.09,'tick',.45);
   const tk=tc9(i),sw=(p,q)=>{q.set(-1,{sx:.001,a:0});p.to(tk-.13,{sx:.001},.13,'in').set(tk+.001,{a:0});q.set(tk,{a:1}).to(tk+.001,{sx:1},.26,'back')};if(C)sw(A,C);if(Dn)sw(Bt,Dn);S.sfx(tk-.1,'flip',.6);h.to(tk+.02,{s:.535},.12,'out').to(tk+.14,{s:.51},.4,'spring');
   for(const n of[C||A])n.to(th-.08,{y:-24},.1,'out').to(th+.02,{y:0},.1,'in');for(const n of[Dn||Bt])n.to(th-.08,{y:22},.1,'out').to(th+.02,{y:0},.1,'in');sm9.to(th+.1,{m:1},.08,'out').to(th+.18,{m:.35},.7,'io');h.to(th+.12,{s:.55},.1,'out').to(th+.22,{s:.525},.5,'spring')});
 S.sfx(th+.1,'thud',.9).sfx(tb,'pop',.6);
 const spark=S.dyn((c,t)=>{const u=t-th-.12;if(u<0||u>1)return;const r=rng(9);c.globalCompositeOperation='screen';for(let i=0;i<64;i++){const a=r()*TAU,v=140+r()*420,x=NX[i%4]+Math.cos(a)*v*u*(1-u*.4),y=930+Math.sin(a)*v*u*.8+260*u*u,z=(3+r()*6)*(1-u);c.fillStyle=`rgba(255,${210+r()*40|0},${110+r()*90|0},${1-u})`;c.beginPath();c.moveTo(x,y-z*1.8);c.lineTo(x+z,y);c.lineTo(x,y+z*1.8);c.lineTo(x-z,y);c.fill()}},{z:40});
 g.add(frame,spark);S.b9set={g}}

/* ================= 10. back to the book: the root filling is read first ================= */
{const g=S.group({z:-120,order:-116}),d=.8,T0=T10-.1;g.show(T0-.02);
 const tn=at('b10','new'),tcr=at('b10','crown'),tj=at('b10','judge'),trf=at('b10','root'),tfl=at('b10','filling'),tcl=at('b10','closely'),tmg=at('b10','margins'),tif=at('b10','if'),tpo=at('b10','poor'),trt=at('b10','retreatment'),tfi=at('b10','first');
 const gapPic=()=>snap('jawgap',[-70,560,1150,1450],1,()=>[K.jaw(S,{x:540,y:BY,s:BS,pulp:'pdl',middle:'gap'})]);
 // the tooth has been prepared for its new crown
 const top2=free([-90,520,RX+8,CY+10],c=>lit.cut(c,topOut,{color:'#8fb9ec',to:'#4f83cc',lift:0,th:7,edge:'#e9dcc0',rough:.7,paint:q=>{wash(q,rg(q,540,740,40,720,[[0,'#fffaf0'],[.4,'#a9cdf6'],[1,'#3f7bd6']]));sunrays(q,540,800,26,'#fff3d0','#8fbcf2');wash(q,rg(q,540,790,60,420,[[0,'rgba(255,238,184,.95)'],[.5,'rgba(255,232,170,.35)'],[1,'rgba(255,232,170,0)']]));vivid(q,gapPic());
   q.save();q.translate(540,BY);q.scale(BS,BS);const sh=art('stump10',[-160,-240,160,-40],1.4,x=>{M.cut(x,STUMP,{color:'#f0d398',to:'#b9803c',lift:9,rough:.5,rim:1.5,paint:w=>{M.plies(w,STUMP,{n:3,step:13,color:'#e2b973',to:'#fff0cf',lift:5,rough:.5});for(let i=0;i<26;i++){const X=-118+i*9.4;M.lines(w,[sm([[X*.8,-214],[X*.94,-130],[X*1.02,-52]],false)],{color:'#9a6a2e',w:1.5,a:.3,emboss:.5})}M.cut(w,'M-62 -206 C-40 -196 44 -196 66 -206 C74 -178 60 -160 0 -158 C-60 -160 -72 -178 -62 -206Z',{color:'#dfe8f6',to:'#a9bcd8',lift:4,rough:.4})}});M.cut(x,'M-126 -70 C-80 -60 80 -60 128 -70 L128 -44 L-126 -44Z',{color:'#fff0cf',to:'#cfa15c',lift:5,rough:.3})});q.drawImage(sh.c,sh.x,sh.y,sh.w,sh.h);
q.restore();warmTop(q)}}),{z:10,lift:30});
 const back=S.paper(G.rect(-90,520,1260,960),{color:'#0d1228',to:'#070a18',z:-30,shadow:0,thick:0,rim:0,plies:0}),stk=stackEdge({z:-16,lift:14}),botB=botLeaf({z:-12,lift:16}),artB=free([330,CY,760,1420],c=>{c.save();c.translate(540,BY);c.scale(BS,BS);lesionAt(c,-108,318,62);lesionAt(c,119,322,34);fills('full',c);c.restore()},{z:-11,lift:4});
 // the leaf with the short filling lies over the one with the full filling
 const leafA=()=>snap('leafA',[-90,CY-4,RX+12,1470],1,()=>[botLeaf(),free([330,CY,760,1420],rootArt('short'),{lift:4})]);
 const turn=S.dyn((c,t,n)=>{const p=n.get('m',t);if(p>=1)return;turnLeaf(c,leafA(),p)},{z:-8,m:0});turn.to(trt-.2,{m:1},.72,'io');S.sfx(trt-.2,'flip',.9).sfx(trt-.02,'whoosh',.4);
 const heat=S.dyn((c,t,n)=>{const v=n.get('m',t);if(v<=0)return;const k=(.7+.3*Math.sin(t*5))*v;c.globalCompositeOperation='screen';for(const[x,y,r]of[[448,1090,110],[618,1064,96],[426,1303,170],[666,1306,110]]){c.fillStyle=rg(c,x,y,6,r,[[0,`rgba(255,86,54,${.6*k})`],[1,'rgba(230,40,50,0)']]);c.fillRect(x-r,y-r,r*2,r*2)}},{z:-6,m:0});heat.to(tpo-.1,{m:1},.2,'out').to(trt-.2,{m:0},.2,'in');S.sfx(tpo-.08,'drop',.6);
 const calm=S.dyn((c,t,n)=>{const v=n.get('m',t);if(v<=0)return;c.globalCompositeOperation='screen';c.fillStyle=rg(c,548,1130,20,360,[[0,`rgba(255,214,130,${.5*v})`],[1,'rgba(255,190,80,0)']]);c.fillRect(150,CY,800,520)},{z:-6,m:0});calm.to(trt+.38,{m:1},.2,'out').to(trt+.58,{m:.45},.6,'io');
 // the new crown waits its turn
 const HX=846,HY=BY+42,cr=crownNode({z:34,x:HX,y:HY,rot:9,s:BS*.94});cr.from(tn-.12,{x:'+=560',y:'-=120',rot:44},.55,'soft');cr.set(-1,{});
 cr.to(tfi-.3,{x:540,y:BY-96,rot:0,s:BS*1.03},.36,'io').to(tfi+.07,{y:BY},.15,'in').to(tfi+.22,{s:BS*1.04},.07,'out').to(tfi+.29,{s:BS},.42,'spring');S.sfx(tn-.05,'whoosh',.5).sfx(tfi-.26,'whoosh',.5).sfx(tfi+.21,'thud',.9);
 const cuB=curl({z:30}),bk=S.group({});bk.add(back,stk,botB,artB,calm,turn,heat,top2,cuB,cr,...[668,752,836].map(y=>ring(y,{z:46,lift:14})),...[968,1062,1156,1250].map(y=>ring(y,{z:46,lift:14})));g.add(bk);
 // the loupe: a real enlargement of whatever lies under it
 const LR=158,Zm=1.85,view=()=>shot('lens',[240,560,1080,1440],1.5,[bk],tj+.02),mg=S.group({x:448,y:1118,z:60,s:1}),gl=S.dyn((c,t)=>{const x=mg.get('x',t),y=mg.get('y',t),p=view(),r=p.c.width/p.w,fx=mg.get('m',t),fy=mg.get('shade',t);c.save();c.beginPath();c.arc(0,0,LR+4,0,7);c.clip();c.fillStyle='#24151c';c.fillRect(-LR-6,-LR-6,LR*2+12,LR*2+12);const w=LR*2/Zm;c.drawImage(p.c,(fx-w/2-p.x)*r,(fy-w/2-p.y)*r,w*r,w*r,-LR,-LR,LR*2,LR*2);c.fillStyle=rg(c,0,0,LR*.55,LR+6,[[0,'rgba(10,10,40,0)'],[.8,'rgba(10,10,40,.12)'],[1,'rgba(6,6,26,.7)']]);c.fillRect(-LR-6,-LR-6,LR*2+12,LR*2+12);c.globalCompositeOperation='screen';c.fillStyle=lg(c,-LR,-LR,LR*.4,LR*.5,[[0,'rgba(255,255,255,.34)'],[.4,'rgba(255,255,255,.05)'],[1,'rgba(255,255,255,0)']]);c.beginPath();c.ellipse(-30,-52,LR*.86,LR*.7,-.5,0,7);c.fill();c.restore()}),
  rimm=K.magnifier(S,{x:0,y:0,r:LR,rot:-32,glass:false});mg.add(gl,rimm);for(const q of[mg])q.set(-1,{m:434,shade:1112});
 mg.from(tj-.1,{x:'+=620',y:'+=520',rot:30},.55,'soft');S.sfx(tj-.05,'slide',.5);
 // it reads down the filling to where it stops, then crosses to the margin of the crown
 mg.to(trf,{x:440,y:1170,m:432,shade:1172},tfl-trf+.35,'io');mg.to(tcl+.1,{x:796,y:890,m:770,shade:906},tmg-tcl-.06,'io');mg.to(tmg+.1,{x:812,m:806},.5,'io');mg.to(tif-.05,{x:'+=560',y:'+=620',rot:34},.45,'in');mg.hide(tif+.42);S.sfx(tcl+.1,'slide',.4);
 // the order of work
 const n1=S.tag('1  Root filling',{x:842,y:1190,size:52,color:'enamel',ink:'night',z:50}),n2=S.tag('2  Crown',{x:868,y:700,size:52,color:'gold',ink:'night',z:50});n1.from(trt+.38,{s:.5,a:0},.32,'back');n2.from(tfi+.28,{s:.5,a:0},.32,'back');S.sfx(trt+.38,'pop',.5).sfx(tfi+.28,'pop',.6);
 const glint=S.dyn((c,t,n)=>{const v=n.get('m',t);if(v<=0)return;c.save();c.translate(424,676);c.rotate(.2+v*.5);c.globalCompositeOperation='screen';c.fillStyle=`rgba(255,250,224,${v})`;for(let k=0;k<4;k++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(5,-6,0,-92*v);c.quadraticCurveTo(-5,-6,0,0);c.fill()}c.restore()},{z:62,m:0});glint.to(tfi+.22,{m:1},.13,'out').to(tfi+.35,{m:0},.36,'in');
 g.add(mg,n1,n2,glint);
 // the altarpiece is the page before it
 const pg=S.dyn((c,t)=>turnLeaf(c,shot('p9',[-90,470,1110,1480],.9,[S.b9set.g],T10-.14),E.io(clamp((t-T0)/d))),{order:-115});pg.show(T0).hide(T0+d+.02);S.b9set.g.hide(T0+.01);S.sfx(T0,'flip',.9).sfx(T0+.12,'whoosh',.6);
 S.b10set={g}}
};
