// Retreat or implant? One gold yardstick keeps measuring; what it measures changes the answer.
const M=require('../kit2/material.js');
module.exports=(S,T)=>{
 const {K,G,D,E,PAL,mix,lerp,clamp,measure,font,rng,noise1,trace}=T;
 const at=(b,w,n)=>S.at(b,w,n)-.08,B=S.B,TAU=Math.PI*2;
 const FL=1340;                                             // the floor both contestants stand on
 S.opts.frame=false;S.opts.glowAt=[540,980];S.opts.backdrop=[0,5,2];
 S.world('house');

 // ------------------------------------------------------------------ small tools
 const px=s=>typeof s==='string'?G.svg(s):s;
 const inside=(poly,x,y)=>{let k=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
 const gap=(poly,x,y)=>{let m=1e9;for(let i=0;i<poly.length;i++){const[a,b]=poly[i],[c,d]=poly[(i+1)%poly.length],L=(c-a)**2+(d-b)**2||1,t=clamp(((x-a)*(c-a)+(y-b)*(d-b))/L);m=Math.min(m,Math.hypot(x-a-t*(c-a),y-b-t*(d-b)))}return m};
 const lin=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);for(const[o,k]of st)g.addColorStop(o,k);return g};
 const rad=(c,x,y,r,st,r0=0)=>{const g=c.createRadialGradient(x,y,r0,x,y,r);for(const[o,k]of st)g.addColorStop(o,k);return g};
 const fillIn=(c,s,f)=>{c.save();trace(c,px(s));c.clip('evenodd');f(c);c.restore()};
 const crossX=(poly,y)=>{const o=[];for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y))o.push((c-a)*(y-b)/(d-b)+a)}return o.sort((a,b)=>a-b)};
 const put=(p,n,ref,after=0)=>{p.add(n);p.kids.splice(p.kids.indexOf(n),1);p.kids.splice(p.kids.indexOf(ref)+after,0,n);return n};
 const flat={plies:0,shadow:0,thick:0,rim:0,lift:0,rich:false};

 // ------------------------------------------------------------------ the premolar, in section
 const ROOT='C84 10 84 96 68 186 C57 250 40 304 18 332 C8 344 -8 344 -18 330 C-44 286 -66 210 -76 130 C-84 62 -84 4 -78 -58Z',
  DROOT='C75 10 75 94 60 180 C50 240 35 292 13 316 C5 324 -6 324 -13 314 C-37 274 -58 206 -68 128 C-75 62 -75 4 -69 -56Z';
 const PM='M-78 -58 C-104 -100 -126 -150 -122 -208 C-118 -258 -96 -302 -58 -312 C-34 -318 -16 -292 2 -270 C18 -284 34 -292 56 -288 C94 -280 116 -246 114 -204 C112 -150 94 -104 76 -58 '+ROOT,
  PMD='M-69 -56 C-88 -96 -98 -138 -94 -188 C-90 -222 -78 -252 -56 -262 C-36 -266 -18 -244 2 -230 C18 -240 32 -246 50 -240 C76 -230 88 -208 86 -178 C84 -138 78 -98 67 -56 '+DROOT,
  FILL='M-26 -256 C-16 -252 -8 -248 2 -240 C12 -248 20 -250 28 -252 C31 -200 36 -160 35 -118 C33 -90 29 -66 25 -44 L-29 -44 C-35 -70 -39 -92 -39 -118 C-37 -160 -31 -200 -26 -256Z',
  CANAL='M-29 -48 L25 -48 C22 30 18 126 12 206 C9 256 6 300 2 327 C-1 334 -5 330 -7 318 C-11 262 -15 196 -21 118 C-26 50 -31 8 -29 -48Z',
  GPS='M-26 -48 L22 -48 C20 30 16 126 10 196 C8 222 6 238 2 246 C-3 252 -8 246 -10 234 C-13 198 -17 158 -19 118 C-23 50 -28 8 -26 -48Z',
  GPL='M-26 -48 L22 -48 C20 30 16 126 10 206 C8 256 4 296 1 318 C-1 323 -4 319 -5 312 C-10 262 -13 196 -19 118 C-23 50 -28 8 -26 -48Z';
 const cem='#d2ab74';
 const tubules=(c,out,can,y0,y1,step,sd)=>{const r=rng(sd),A=[],Bn=[];for(let y=y0;y<y1;y+=step){const o=crossX(out,y),k=crossX(can,y);if(o.length<2)continue;const kx=k.length>1?k:[-2,2];for(const d of[0,1]){const a=d?kx[kx.length-1]:kx[0],b=d?o[o.length-1]:o[0],s=6+r()*5,t=(r()-.5)*5;const p=[];for(let i=0;i<=6;i++){const u=i/6;p.push([lerp(a,b,u),y+s*Math.sin(u*Math.PI*1.35+.2)-s*u*1.5+t])}A.push(p);Bn.push(p.map(([x,v])=>[x,v+1.4]))}}M.lines(c,A,{color:'#8a5520',w:.95,a:.32});M.lines(c,Bn,{color:'#fff4d6',w:.8,a:.34})};
 function toothPaint({gp='short',crown=true,out=PM,den=PMD}={}){const o=px(out)[0],d=px(den)[0],k=px(CANAL)[0];return c=>{
   // enamel: growth lines that follow the dentin
   c.fillStyle=lin(c,-120,-310,120,-60,[[0,'#fffdf6'],[.45,'#f4ead6'],[1,'#d9c6a2']]);c.fillRect(-140,-330,280,300);
   for(const[q,a]of[[6,.30],[12,.24],[18,.2],[24,.16]])M.lines(c,[G.offset([d],q)[0].filter(p=>p[1]<-60)],{color:'#a98452',w:1.2,a,emboss:.6});
   {const r=rng(4),A=[];for(let i=0;i<150;i++){const p=d[Math.floor(r()*d.length)];if(p[1]>-70)continue;const L=Math.hypot(p[0],p[1]+150)||1;A.push([[p[0],p[1]],[p[0]+p[0]/L*34,p[1]+(p[1]+150)/L*34]])}M.lines(c,A,{color:'#b99a68',w:.8,a:.3})}
   // cementum on the root
   c.fillStyle=lin(c,-90,0,90,0,[[0,'#ecd0a0'],[.5,cem],[1,'#a97e4c']]);c.beginPath();c.moveTo(-200,-34);c.quadraticCurveTo(0,-88,200,-34);c.lineTo(200,420);c.lineTo(-200,420);c.fill();
   M.lines(c,[G.offset([o],-3.4)[0].filter(p=>p[1]>-40)],{color:'#8d6232',w:1,a:.5});
   // dentin, two sheets deep, with its tubules
   M.cut(c,den,{color:'#f2d8a4',to:'#d3a565',lift:4,rough:.6,paint:q=>{tubules(q,d,k,-250,316,5.2,7);q.fillStyle=lin(q,-90,0,90,0,[[0,'rgba(255,244,214,.34)'],[.4,'rgba(255,244,214,0)'],[1,'rgba(96,52,14,.34)']]);q.fillRect(-140,-330,280,700)}});
   const inner=k.map(([x,y])=>{const w=y<-40?1:clamp(1-(y-150)/220);return[x*(1+.75*w)+Math.sign(x)*7*w,y]});
   M.cut(c,[inner],{color:'#e6c081',to:'#c79452',lift:3,rough:.5,rim:.7,paint:q=>tubules(q,inner,k,-50,310,6.2,9)});
   // canal
   M.hole(c,CANAL,{color:'#4a2a1a',to:'#2a140d',depth:6,rough:.4});
   if(gp){const g=gp==='long'?GPL:GPS;M.cut(c,g,{color:'#f2a05c',to:'#c4602c',lift:3,rough:.4,paint:q=>{q.fillStyle=lin(q,-28,0,26,0,[[0,'rgba(255,226,190,.55)'],[.35,'rgba(255,226,190,0)'],[1,'rgba(110,34,6,.45)']]);q.fillRect(-40,-60,80,400);M.lines(q,[[[-9,-46],[-8,60],[-7,150],[-5,236]],[[8,-46],[7,40],[5,130],[2,226]]],{color:'#8f3d14',w:1.6,a:.6,emboss:.6})}});
    if(gp==='short')for(const[x,y,rx,ry]of[[-6,96,5,11],[4,168,4,9],[-9,30,4,8]])M.hole(c,G.ellipse(x,y,rx,ry),{color:'#3a1d11',depth:2.4,rough:.3})}
   if(!crown)M.hole(c,'M-24 -106 L26 -98 L24 -44 L-28 -44Z',{color:'#5b3216',to:'#33190b',depth:7,rough:.6});
   // core build-up
   if(crown){M.cut(c,FILL,{color:'#dfe9f5',to:'#8ea4c2',lift:4,rough:.5,paint:q=>{M.foil(q,-50,-270,100,240,{angle:-24,a:.42});M.lines(q,[[[-30,-150],[0,-138],[34,-150]],[[-36,-104],[0,-94],[36,-104]]],{color:'#4d658a',w:1.6,a:.45,emboss:.7})}})}
   // light from the upper left
   c.globalCompositeOperation='source-atop';c.fillStyle=lin(c,-120,0,120,0,[[0,'rgba(255,252,238,.36)'],[.22,'rgba(255,252,238,0)'],[.72,'rgba(40,18,6,0)'],[1,'rgba(40,18,6,.36)']]);c.fillRect(-140,-330,280,700);
   c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-98,-206,7,46,.10,0,7);c.fill();c.beginPath();c.ellipse(-66,-296,20,6,-.5,0,7);c.fill()}}
 const RES=2.2;
 const toothSheet=o=>S.paper(o?.out||PM,{color:'enamel',to:'#e2d2b0',lift:14,thick:6,plies:0,res:RES,rough:.7,seed:41,paint:toothPaint(o)});

 // ------------------------------------------------------------------ the implant
 const N=12,PIT=22.6,Y0=40,core=u=>lerp(47,25,u*u*.7+u*.3),crest=u=>lerp(62,37,u*u*.7+u*.3);
 const fixShape=(()=>{const R=[[55,2],[58,8],[58,30],[51,34]],L=[[-55,2],[-58,8],[-58,30],[-51,34]];for(let i=0;i<N;i++){const u=i/(N-1),co=core(u),cr=crest(u),y=Y0+i*PIT;R.push([co,y],[cr,y+8.5],[cr+.6,y+11],[cr,y+13.5],[co,y+21]);L.push([-co,y-11+(i?0:7)],[-cr,y-2.5+(i?0:5)],[-cr-.6,y+(i?0:3)],[-cr,y+2.5+(i?0:2)],[-co,y+10])}R.push([22,314],[9,321]);L.push([-24,308],[-9,321]);return[[...R,...L.reverse()]]})();
 function fixPaint(c){const X=62;
  c.fillStyle=lin(c,-X,0,X,0,[[0,'#2c3a57'],[.16,'#6d80a0'],[.3,'#dfe8f3'],[.4,'#aebdd2'],[.6,'#7086a6'],[.82,'#3b4d70'],[1,'#1c2742']]);c.fillRect(-90,-10,180,350);
  const arc=(x0,y0,x1,y1,sag,n=14)=>[...Array(n+1)].map((_,i)=>{const u=i/n;return[lerp(x0,x1,u),lerp(y0,y1,u)+sag*4*u*(1-u)]});
  for(let i=0;i<N;i++){const u=i/(N-1),cr=crest(u)+3,co=core(u)+4,y=Y0+i*PIT,yl=y+(i?0:3),yr=y+11,s=5;
   const top=arc(-co,yl-9,co,yr-9,s),hi=arc(-cr,yl-2.5,cr,yr-2.5,s),lo=arc(-cr,yl+2.8,cr,yr+2.8,s),bot=arc(-co,yl+9.5,co,yr+9.5,s);
   const band=(a,b,f)=>{c.fillStyle=f;c.beginPath();a.forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p));[...b].reverse().forEach(p=>c.lineTo(...p));c.fill()};
   band(top,hi,lin(c,-cr,0,cr,0,[[0,'#5f7292'],[.18,'#b9c8dc'],[.33,'#ffffff'],[.5,'#d3deeb'],[.75,'#8b9fbd'],[1,'#3e5074']]));
   band(hi,lo,lin(c,-cr,0,cr,0,[[0,'#8496b2'],[.2,'#e6eef7'],[.34,'#ffffff'],[.55,'#e1e9f3'],[.8,'#9fb1cb'],[1,'#566a8d']]));
   band(lo,bot,lin(c,-cr,0,cr,0,[[0,'#141d33'],[.2,'#33456a'],[.34,'#6c80a3'],[.55,'#3f5277'],[.85,'#1d2947'],[1,'#0d1427']]));
   M.lines(c,[hi],{color:'#ffffff',w:1.1,a:.8});M.lines(c,[lo],{color:'#0c1428',w:1.2,a:.5})}
  // machined collar with fine rings
  c.fillStyle=lin(c,-X,0,X,0,[[0,'#4b5d7f'],[.18,'#c3d0e1'],[.33,'#ffffff'],[.46,'#ccd8e6'],[.7,'#7f94b3'],[1,'#33456a']]);c.fillRect(-70,-4,140,37);
  M.lines(c,[8,13,18,23,28].map(y=>arc(-60,y,60,y,4)),{color:'#24324f',w:1.1,a:.6,emboss:.9});
  {const r=rng(3);for(let i=0;i<700;i++){const x=(r()-.5)*120,y=36+r()*280;c.fillStyle=r()>.5?'rgba(255,255,255,.22)':'rgba(12,20,44,.2)';c.beginPath();c.arc(x,y,.5+r()*.8,0,7);c.fill()}}
  c.fillStyle=lin(c,-X,0,X,0,[[0,'rgba(8,14,34,.55)'],[.16,'rgba(8,14,34,0)'],[.7,'rgba(8,14,34,0)'],[1,'rgba(8,14,34,.62)']]);c.fillRect(-90,-10,180,350);
  c.fillStyle=lin(c,0,-6,0,330,[[0,'rgba(255,255,255,.10)'],[.5,'rgba(8,14,34,0)'],[1,'rgba(8,14,34,.38)']]);c.fillRect(-90,-10,180,350)}
 const CROWN='M-54 -34 C-92 -84 -126 -146 -122 -206 C-118 -258 -96 -302 -58 -312 C-34 -318 -16 -292 2 -270 C18 -284 34 -292 56 -288 C94 -280 116 -246 114 -204 C112 -148 90 -88 54 -34 C28 -22 -28 -22 -54 -34Z';
 function crownPaint(c){
  M.plies(c,CROWN,{n:4,step:13,color:'#efe3ca',to:'#fffefa',lift:3});
  c.fillStyle=rad(c,-46,-226,200,[[0,'rgba(255,255,255,.60)'],[.42,'rgba(255,250,236,.10)'],[1,'rgba(142,98,48,.36)']]);c.fillRect(-140,-330,280,330);
  c.fillStyle=lin(c,0,-120,0,-24,[[0,'rgba(196,140,72,0)'],[1,'rgba(168,104,48,.55)']]);c.fillRect(-140,-124,280,110);
  // three soft lobes of the facial surface
  for(const[x,w,a]of[[-52,30,.30],[4,26,.36],[56,28,.22]]){c.fillStyle=rad(c,x,-176,w*2.4,[[0,`rgba(255,255,255,${a})`],[1,'rgba(255,255,255,0)']]);c.save();c.translate(x,-176);c.scale(.55,2.1);c.translate(-x,176);c.fillRect(x-90,-250,180,150);c.restore()}
  c.fillStyle=rad(c,2,-262,46,[[0,'rgba(128,84,36,.42)'],[1,'rgba(128,84,36,0)']]);c.fillRect(-60,-320,120,110);
  c.fillStyle='rgba(255,255,255,.78)';c.beginPath();c.ellipse(-90,-206,9,52,.10,0,7);c.fill();c.beginPath();c.ellipse(-62,-291,21,6,-.5,0,7);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.ellipse(62,-268,16,6,.35,0,7);c.fill()}
 const fixture=()=>{const g=S.group({}),p={};
  p.post=S.paper('M-36 -58 L36 -58 L44 -8 L52 6 L-52 6 L-44 -8Z',{color:'#8fa2bf',lift:6,thick:2,plies:0,res:RES,rough:.3,paint:c=>{c.fillStyle=lin(c,-50,0,50,0,[[0,'#3d4f73'],[.2,'#b4c3d8'],[.34,'#ffffff'],[.5,'#c4d1e1'],[.75,'#74899f'],[1,'#2c3b5a']]);c.fillRect(-80,-80,160,120);M.lines(c,[[[-46,-6],[0,-1],[46,-6]]],{color:'#24324f',w:1.4,a:.7,emboss:.8})}});
  p.screw=S.paper(fixShape,{color:'#a9b8cb',lift:12,thick:5,plies:0,res:RES,rough:.25,seed:52,paint:fixPaint});
  p.crown=S.paper(CROWN,{color:'enamel',to:'#e5d6b8',lift:14,thick:7,plies:0,res:RES,rough:.6,seed:53,paint:crownPaint});
  g.add(p.post,p.screw,p.crown);g.parts=p;return g};

 // ------------------------------------------------------------------ the block of jaw each contestant stands in
 const BX=236,BB=424;
 const sideL=(x,sd)=>{const r=rng(sd),o=[];for(let y=52;y<=BB-8;y+=19)o.push([x+(r()-.5)*13,y+(r()-.5)*7]);return o};
 const SR=sideL(BX,3),SLf=sideL(-BX,7).reverse(),FOOT=(()=>{const r=rng(11),o=[];for(let x=BX-14;x>=-BX+14;x-=21)o.push([x,BB+(r()-.5)*15]);return o})();
 const CREST=[[-BX,36],[-214,28],[-170,20],[-128,16],[-92,20],[-70,25],[0,26],[70,25],[92,20],[128,16],[170,20],[214,28],[BX,36]],
  CRATER=[[-BX,36],[-216,30],[-190,26],[-176,40],[-168,66],[-150,86],[-140,112],[-112,130],[-92,152],[-62,158],[0,160],[62,156],[88,150],[108,126],[134,112],[146,84],[166,66],[174,38],[190,26],[216,30],[BX,36]];
 const block=top=>[[...top,...SR,...FOOT,...SLf]];
 const topAt=(top,x)=>{for(let i=0;i<top.length-1;i++)if(x<=top[i+1][0]){const u=(x-top[i][0])/(top[i+1][0]-top[i][0]);return lerp(top[i][1],top[i+1][1],u)}return 36};
 const socketPaint=(c,hl,top)=>{const hp=hl[0];M.lines(c,[G.offset(hl,5)[0].filter(p=>p[1]>topAt(top,p[0])+4)],{color:'#fff6d8',w:3.4,a:.85});
    M.hole(c,hl,{color:'#6d2f25',to:'#3c1712',depth:7,rough:.7});
    // ligament fibres
    const r=rng(9),A=[],o=hp;for(let i=0;i<o.length;i+=1){const p=o[i],q=o[(i+1)%o.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(p[1]<40)continue;for(let k=0;k<L;k+=4.5){const u=k/L,x=lerp(p[0],q[0],u),y=lerp(p[1],q[1],u),nx=(q[1]-p[1])/L,ny=-(q[0]-p[0])/L,s=inside(o,x+nx*4,y+ny*4)?1:-1;A.push([[x,y],[x+nx*s*11+(r()-.5)*3,y+ny*s*11+5+(r()-.5)*3]])}}M.lines(c,A,{color:'#e2a184',w:1.1,a:.62})};
 const bonePaint=(top,{hole:hl,seed=21}={})=>c=>{const out=block(top),hp=hl&&hl[0];
   M.plies(c,out,{n:2,step:10,color:'#f3e0b4',to:'#e2c288',lift:4});
   // lamellae of the outer plates
   {const A=[];for(let k=0;k<4;k++){A.push(SR.map(([x,y])=>[x-5-k*4.4,y]),SLf.map(([x,y])=>[x+5+k*4.4,y]));A.push(top.map(([x,y])=>[x*.985,y+5+k*4.4]))}M.lines(c,A,{color:'#9a6b34',w:1,a:.34,emboss:.55})}
   const keep=([x,y])=>Math.abs(x)<BX-33&&y>topAt(top,x)+30&&y<BB-22&&(!hp||(!inside(hp,x,y)&&gap(hp,x,y)>17));
   M.trabecle(c,out,{seed,pitch:37,open:.93,strut:.25,keep});
   // light falls from the upper left, marrow warms the middle
   c.fillStyle=rad(c,-60,120,420,[[0,'rgba(255,240,200,.20)'],[.5,'rgba(255,240,200,0)'],[1,'rgba(70,30,10,.32)']]);c.fillRect(-300,-20,600,480);
   if(hp)socketPaint(c,hl,top)};
 const boneSheet=(top=CREST,o={})=>S.paper(block(top),{color:'#ecd3a0',to:'#c99e60',lift:16,thick:20,edge:'#7a5227',res:RES,rough:2,plies:0,seed:61,paint:bonePaint(top,o)});
 const tornSheet=()=>S.paper(G.offset(block(CREST),8),{color:'#fbf1d8',to:'#dcc093',lift:22,thick:22,edge:'#8d6232',rough:5,plies:0,seed:62,res:1.4,paint:c=>{const r=rng(5);for(let i=0;i<260;i++){const x=(r()-.5)*520,y=20+r()*430;c.strokeStyle=r()>.5?'rgba(255,255,255,.4)':'rgba(130,88,40,.22)';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*16,y+(r()-.5)*16);c.stroke()}}});
 const socketOf=d=>[G.offset(px(d),8)[0].map(([a,b])=>[a,Math.max(b,20)])];
 // gum: cut flush with the block, rising as a cuff that hugs the neck
 const spl=(P,n=9)=>{const o=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];for(let k=0;k<n;k++){const u=k/n,q=j=>.5*(2*p1[j]+(p2[j]-p0[j])*u+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*u*u+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*u*u*u);o.push([q(0),q(1)])}}o.push(P[P.length-1]);return o};
 const gumTop=(dip,sw)=>spl([[-238,-30-sw*.4],[-196,-31-sw*.6],[-158,-38-sw],[-126,-54-sw+dip*.5],[-100,-76-sw+dip],[-84,-80-sw*.7+dip],[-70,-66+dip],[-56,-54+dip],[0,-46+dip],[56,-54+dip],[70,-66+dip],[84,-80-sw*.7+dip],[100,-76-sw+dip],[126,-54-sw+dip*.5],[158,-38-sw],[196,-31-sw*.6],[238,-30-sw*.4]]);
 const gumBot=spl([[238,44],[204,37],[170,33],[128,31],[92,35],[70,42],[0,46],[-70,42],[-92,35],[-128,31],[-170,33],[-204,37],[-238,44]]);
 const gumShape=(dip=0,sw=0)=>[[...gumTop(dip,sw),[242,-12],[235,6],[241,24],...gumBot,[-242,26],[-234,8],[-240,-10]]];
 const gumSheet=({dip=0,sw=0,red=0}={})=>{const sh=gumShape(dip,sw);return S.paper(sh,{color:red?mix('gum','red',.35):'#cf7a86',to:red?'#9c2f38':'#b4566a',lift:10,thick:18,edge:red?'#6d1a24':'#8a3a4c',res:RES,rough:1.1,plies:0,seed:71+red,paint:c=>{
   // epithelium, then the paler connective tissue under it
   const top=gumTop(dip,sw);for(const[d,k,t]of[[9,red?'#de5a62':'#e39aa3',red?'#ef8a86':'#f0b3b6'],[24,red?'#c2424c':'#d6848f',red?'#d8646a':'#e6a2a8'],[42,red?'#a83440':'#c87281',red?'#c04a54':'#d98d99']])M.cut(c,[[...top.map(([x,y])=>[x,y+d*(1-.25*Math.exp(-(((Math.abs(x)-92)/40)**2)))]),[260,90],[-260,90]]],{color:k,to:t,lift:3,rough:1,rim:.6});
   // stippling where light catches it
   {const r=rng(8);for(let i=0;i<420;i++){const x=(r()-.5)*470,u=r();if(Math.abs(x)<84)continue;const y=lerp(-78,8,u);c.fillStyle='rgba(120,30,46,.26)';c.beginPath();c.ellipse(x,y,2.3,1.5,0,0,7);c.fill();c.fillStyle='rgba(255,238,234,.46)';c.beginPath();c.ellipse(x+.9,y+1.3,1.8,1.1,0,0,7);c.fill()}}
   for(const[x,d,sd]of[[-214,-58,3],[-168,-84,4],[166,-104,5],[212,-122,6],[-116,-70,8],[118,-112,9]])M.vessels(c,{from:[x,46],dir:d,len:red?72:50,w:red?4.4:2.8,depth:3,seed:sd,color:red?'#7f1822':'#9a3148',a:red?.85:.5,lift:1.2});
   if(red){c.fillStyle=rad(c,0,-10,230,[[0,'rgba(190,16,30,.8)'],[.5,'rgba(206,34,44,.45)'],[1,'rgba(214,60,60,0)']]);c.fillRect(-300,-120,600,240)}
   c.fillStyle=lin(c,0,-84,0,50,[[0,'rgba(255,246,242,.42)'],[.3,'rgba(255,246,242,0)'],[1,'rgba(90,14,34,.28)']]);c.fillRect(-300,-120,600,240)}})};
 // the lesion: nested sheets, bright at the rim and dark at the heart, all closing on the root tip
 const lesionSet=({x=0,y=340,s=1}={})=>{const g=S.group({}),L=[];
  L.push(S.paper(G.blob(x,y+8,74*s,68*s,{seed:3,amp:.12}),{color:'#5b1a1b',lift:0,thick:0,rim:0,shadow:0,plies:0,res:RES,px:x,py:y,rough:1.4,paint:c=>{M.hole(c,G.blob(x,y+8,74*s,68*s,{seed:3,amp:.12}),{color:'#7d2424',to:'#4c1516',depth:9,rough:1.4,lip:'rgba(255,240,205,.8)'})}}));
  const C=[['#a83235','#8a2428'],['#cf4a48','#b23437'],['#ea6e66','#cf4a48']];C.forEach(([a,b],i)=>{const k=[.84,.62,.38][i];L.push(S.paper(G.blob(x+2,y+8+i*3,74*k*s,68*k*s,{seed:3+i,amp:.13}),{color:a,to:b,lift:5,thick:3,plies:0,res:RES,px:x,py:y,rough:1.2,paint:c=>{if(i<2)for(let j=0;j<5;j++)M.vessels(c,{from:[x+Math.cos(j*1.26+i)*74*k*s,y+8+Math.sin(j*1.26+i)*68*k*s],dir:j*72+180+i*57,len:44*k*s,w:3.2,depth:2,seed:j+i*7+2,color:i?'#8a1f28':'#6b1519',a:.8,lift:1});else{c.fillStyle=rad(c,x-6,y+6,30*s,[[0,'rgba(255,232,196,.85)'],[.6,'rgba(255,196,160,.25)'],[1,'rgba(255,180,150,0)']]);c.fillRect(x-60,y-60,120,120)}}}))});
  g.add(...L);g.rings=L;return g};

 // ------------------------------------------------------------------ the gold yardstick, ticks only, never a number
 const LEN=1052,TH=42;
 const stickPaint=c=>{const h=TH/2;c.fillStyle=lin(c,0,-h,0,h,[[0,'#ffe9a8'],[.14,'#f6cd62'],[.5,'#e5ad3a'],[.86,'#b87a1e'],[1,'#7e4d12']]);c.fillRect(-LEN,-h-4,LEN*2,TH+8);
   M.foil(c,-LEN/2,-h,LEN,TH,{angle:-8,a:.34});
   c.fillStyle='rgba(255,250,224,.55)';c.fillRect(-LEN/2,-h+3,LEN,2);c.fillStyle='rgba(84,44,6,.45)';c.fillRect(-LEN/2,h-9,LEN,1.6);c.fillStyle='rgba(255,240,190,.5)';c.fillRect(-LEN/2,h-7.2,LEN,1.6);
   for(let i=0,x=-LEN/2+16;x<=LEN/2-10;x+=17,i++){const L=i%10===0?26:i%5===0?20:12;c.fillStyle='rgba(58,28,4,.86)';c.fillRect(x-1.5,-h+4,3,L);c.fillStyle='rgba(255,246,210,.6)';c.fillRect(x+1.6,-h+4,1.2,L)}};
 const stickO={color:'gold',to:'gold2',lift:16,thick:7,edge:'#6d420f',rough:.4,plies:0,res:1.6};
 const stick=(o={})=>S.paper(G.rrect(-LEN/2,-TH/2,LEN,TH,5),{...stickO,px:0,py:0,paint:stickPaint,...o});
 const BRK=[[-5,-TH/2],[7,-11],[-6,-4],[5,4],[-9,11],[3,TH/2]];
 const half=(d,o={})=>S.paper([[[d*LEN/2,-TH/2],...BRK.map(([x,y])=>[x+d*4,y]),[d*LEN/2,TH/2]]],{...stickO,px:d*LEN/4,py:0,paint:stickPaint,...o});

 // ------------------------------------------------------------------ the arena
 const sky=S.paper(G.rect(-420,-900,1920,2100),{color:'#1c2c55',to:'#b8752f',z:-560,order:-288,lift:0,plies:0,res:.7,rich:false,rim:0,thick:0,shadow:0,rough:0,paint:c=>{
   c.fillStyle=lin(c,0,-900,0,900,[[0,'#0b1430'],[.42,'#182a58'],[.66,'#33508c'],[.82,'#8a6a72'],[.92,'#d99544'],[1,'#f0bd62']]);c.fillRect(-420,-900,1920,2100);
   const r=rng(12);for(let i=0;i<120;i++){const x=-400+r()*1880,y=-880+r()*900;c.fillStyle=`rgba(255,236,190,${.25+r()*.5})`;c.beginPath();c.arc(x,y,1.4+r()*2.4,0,7);c.fill()}
   // scalloped banks of cloud, a paper sun of nested discs rising between them
   const scal=(y,sd,w0,w1)=>{const q=rng(sd),p=[];let x=-430-q()*80;while(x<1510){const w=w0+q()*q()*(w1-w0),h=w*(.26+q()*.16),dy=(q()-.5)*18;for(let i=0;i<=16;i++){const u=i/8-1;p.push([x+w*(u+1)/2,y+dy-h*Math.sqrt(Math.max(0,1-u*u))])}x+=w}return p};
   const bank=(y,k0,k1,k,a)=>{const p=scal(y,k*11+5,70,250);M.cut(c,[[...p,[1520,y+620],[-520,y+620]]],{color:k0,to:k1,lift:14,rough:.7,rim:1,tex:.5});M.lines(c,[p.map(([x,v])=>[x,v+4])],{color:'#fff0c8',w:2.4,a});M.lines(c,[p.map(([x,v])=>[x,v+15])],{color:'#fff0c8',w:1.3,a:a*.6})};
   bank(-560,'#1b2f66','#142450',0,.14);bank(-330,'#26407e','#1a2f62',1,.18);bank(-90,'#34508f','#24407a',2,.22);
   for(const[R,k,t]of[[640,'#3f4f8c','#34457e'],[540,'#665b90','#50508a'],[448,'#a06a86','#7d5f88'],[366,'#d9805f','#b56c70'],[296,'#f3a955','#e08a52'],[232,'#ffd27a','#f5ae55'],[172,'#fff3c8','#ffdc8c']]){M.cut(c,G.ellipse(292,330,R,R,110),{color:k,to:t,lift:16,rough:.6,rim:1});M.lines(c,[G.ellipse(292,330,R-9,R-9,90)[0]],{color:'#fff0c8',w:1.4,a:.35})}
   bank(470,'#a76f86','#74608c',4,.34);bank(570,'#df9268','#a8708a',5,.42);bank(662,'#f7c67a','#dd9058',6,.5);bank(742,'#ffe3a4','#f0b562',7,.55)}});
 const far=S.paper((()=>{const p=[];for(let x=-200;x<=1280;x+=20){const u=(x-540)/740;p.push([x,742-96*u*u])}return[[...p,[1280,1240],[-200,1240]]]})(),{color:'#1b2d55',to:'#0f1830',z:-420,order:-280,lift:30,plies:0,res:1,rich:false,paint:c=>{
   const r=rng(17),TOP=x=>742-96*((x-540)/740)**2;
   for(let k=0;k<11;k++){const y=k*k*1.3+k*30+20,sag=1+k*.05,row=x=>TOP(x)*1+y+(1-((x-540)/740)**2)*k*3.4,p=[];for(let x=-200;x<=1280;x+=20)p.push([x,row(x)]);
    const f=k/10;M.cut(c,[[...p,[1280,1300],[-200,1300]]],{color:mix('#2b4683','#101a35',f*.95),to:mix('#1b2d58','#0b1226',f),lift:7,rough:.6,rim:.7,tex:.4});
    M.lines(c,[p.map(([x,v])=>[x,v+2.5])],{color:'#e0a94a',w:1.3,a:.34-.02*k});
    // the crowd: little paper heads, warm on the left, cool on the right
    const w=11+k*1.5;for(let x=-190+(k%2)*w/2;x<1280;x+=w){if(r()<.07||Math.abs(x-540)<14+k*2)continue;const q=r(),L=x<540?['#d9b276','#b98a52','#f0d9a8','#8f6a49']:['#9fb6d8','#7f97bd','#d5e0ef','#5f769d'],C=L[Math.floor(q*4)];const X=x+(r()-.5)*3,Y=row(x)-w*.34+(r()-.5)*2.4;c.globalAlpha=.34+.42*r();c.fillStyle='rgba(4,8,22,.7)';c.beginPath();c.ellipse(X+1.4,Y+2,w*.36,w*.44,0,0,7);c.fill();c.fillStyle=C;c.beginPath();c.ellipse(X,Y,w*.34,w*.42,0,0,7);c.fill();c.fillRect(X-w*.42,Y+w*.34,w*.84,w*.3);c.globalAlpha=1}}
   c.fillStyle=lin(c,0,640,0,1240,[[0,'rgba(255,190,90,.24)'],[.25,'rgba(255,190,90,.02)'],[1,'rgba(4,8,22,.5)']]);c.fillRect(-300,600,1700,700)}});
 const wall=S.paper((()=>{const p=[];for(let x=-200;x<=1280;x+=20)p.push([x,1086+34*Math.cos((x-540)/470)]);return[[...p,[1280,1300],[-200,1300]]]})(),{color:'#22365f',to:'#101a33',z:-260,order:-270,lift:26,plies:0,rich:false,res:1,paint:c=>{
   const f=(x,d)=>1086+34*Math.cos((x-540)/470)+d,line=(d,w,k,a)=>{const p=[];for(let x=-200;x<=1280;x+=20)p.push([x,f(x,d)]);M.lines(c,[p],{color:k,w,a})};line(4,4,'#e9b850',.8);line(9,1.6,'#5a3408',.7);
   for(let i=0;i<9;i++){const x0=-150+i*158,p=[[x0,f(x0,24)],[x0+146,f(x0+146,24)],[x0+146,f(x0+146,86)],[x0,f(x0,86)]];M.hole(c,[p],{color:i%2?'#2d4a86':'#182746',to:'#0e1730',depth:6,rough:.4});M.lines(c,[[[x0+10,f(x0,40)],[x0+136,f(x0+136,40)]],[[x0+10,f(x0,70)],[x0+136,f(x0+136,70)]]],{color:'#7fa0d8',w:1.4,a:.35})}}});
 // the track: terracotta lanes, each its own sheet
 const track=S.paper((()=>{const p=[];for(let x=-200;x<=1280;x+=20)p.push([x,1150+30*Math.cos((x-540)/430)]);return[[...p,[1280,2100],[-200,2100]]]})(),{color:'#a5482a',to:'#5d2418',z:-60,order:-200,lift:22,plies:0,rich:false,res:1,paint:c=>{
   const f=(x,d)=>1150+30*Math.cos((x-540)/430)*(1-d/900)+d;[0,26,62,112,182,280,420,620].forEach((d,k)=>{const p=[];for(let x=-200;x<=1280;x+=20)p.push([x,f(x,d)]);M.cut(c,[[...p,[1280,2200],[-200,2200]]],{color:mix('#bf5a34','#7a2f1e',k/7),to:mix('#96402a','#4a1c14',k/7),lift:5+k*.8,rough:.8,rim:.9,tex:.7});const w=2.4+k*1.2;M.lines(c,[p.map(([x,y])=>[x,y+w])],{color:'#f7e8cf',w,a:.82})});
   const r=rng(6);for(let i=0;i<1500;i++){const y=1160+r()*r()*800,x=-200+r()*1480;c.fillStyle=r()>.5?'rgba(255,208,170,.13)':'rgba(50,10,4,.18)';c.beginPath();c.ellipse(x,y,1.2+r()*2.4,1+r()*1.2,0,0,7);c.fill()}
   c.fillStyle=rad(c,540,1290,760,[[0,'rgba(255,190,110,.34)'],[.5,'rgba(255,170,90,.06)'],[1,'rgba(10,6,20,.55)']]);c.fillRect(-300,1100,1700,1100)}});
 // floodlight beams
 const beam=(x0,y0,x1,w0,w1,a,ph)=>S.dyn((c,t)=>{const k=1+.12*Math.sin(t*.6+ph*6),dx=Math.sin(t*.35+ph*5)*26;c.globalCompositeOperation='screen';c.globalAlpha*=k;for(const[m,q]of[[1,.4],[.62,.5],[.3,.6]]){const g=c.createLinearGradient(x0,y0,x1+dx,FL);g.addColorStop(0,`rgba(206,224,255,${a*q})`);g.addColorStop(.55,`rgba(150,186,250,${a*q*.35})`);g.addColorStop(1,'rgba(110,150,230,0)');c.fillStyle=g;c.beginPath();c.moveTo(x0-w0*m,y0);c.lineTo(x0+w0*m,y0);c.lineTo(x1+dx+w1*m,FL+20);c.lineTo(x1+dx-w1*m,FL+20);c.fill()}},{z:-180,order:-210});
 const bm=[beam(70,600,300,16,250,.34,.1),beam(1010,600,790,16,250,.34,.5)];

 // uprights: engraved steel with a brass collar that carries the bar
 const upright=x=>S.paper(G.add(G.rrect(-15,0,30,900,8)),{x,y:648,color:'#c3cfdf',to:'#7f93b2',lift:14,thick:6,edge:'#26344f',rough:.3,plies:0,px:0,py:0,order:4,res:1.4,paint:c=>{c.fillStyle=lin(c,-15,0,15,0,[[0,'#5d7294'],[.22,'#dbe5f1'],[.4,'#ffffff'],[.58,'#b7c5d9'],[1,'#4c6084']]);c.fillRect(-30,-10,60,960);for(let y=26,i=0;y<900;y+=17,i++){c.fillStyle='rgba(20,32,60,.62)';c.fillRect(i%5?1:-6,y,i%5?10:17,2.2);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(i%5?1:-6,y+2.3,i%5?10:17,1)}for(let y=60;y<900;y+=85)M.hole(c,G.rrect(-9,y,8,34,4),{color:'#22304f',depth:3,rough:0})}});
 const collar=(x,y)=>S.paper(G.add(G.rrect(-25,-17,50,36,7)),{x,y,color:'gold2',to:'#8b5614',lift:12,thick:5,edge:'#4f2f0a',rough:.3,plies:0,px:0,py:0,order:4.5,res:1.4,paint:c=>{c.fillStyle=lin(c,-25,0,25,0,[[0,'#8b5614'],[.25,'#f6d27a'],[.45,'#fff2c0'],[.7,'#c98f2c'],[1,'#6f420e']]);c.fillRect(-40,-40,80,80);M.hole(c,G.ellipse(0,1,7),{color:'#4a2c0a',depth:3,rough:0});M.lines(c,[[[-24,-9],[24,-9]],[[-24,12],[24,12]]],{color:'#5b360b',w:1.4,a:.7,emboss:.8})}});
 const PX=[36,540,1044],up=PX.map(upright);

 // small emblems for printed pages
 const emT=(c,x,y)=>M.cut(c,G.tf(px(PM),{x,y:y+2,s:.128}),{color:'#f3d79a',to:'#a87832',lift:4,rough:0}),emI=(c,x,y)=>{M.cut(c,G.tf(fixShape,{x,y:y+2,s:.128}),{color:'#e8f0f9',to:'#7f94b5',lift:4,rough:0});M.cut(c,G.tf(px(CROWN),{x,y:y+2,s:.128}),{color:'#f4f8fd',to:'#a9bbd3',lift:4,rough:0})};

 // ------------------------------------------------------------------ contestants
 const XL=288,XR=792,SC=.83,Y=(h=0)=>FL-BB*SC-h;
 const shade=(x,w=230)=>S.dyn(c=>{c.fillStyle=rad(c,0,0,w,[[0,'rgba(20,4,4,.72)'],[.55,'rgba(20,4,4,.34)'],[1,'rgba(20,4,4,0)']]);c.save();c.scale(1,.16);c.beginPath();c.arc(0,0,w,0,7);c.fill();c.restore()},{x,y:FL+8,order:6});
 const shL=shade(XL),shR=shade(XR);
 const glT=S.glow({x:XL,y:960,r:430,color:'#ff9a3c',a:.24,order:5}),glI=S.glow({x:XR,y:920,r:430,color:'#5f96ff',a:.30,order:5});
 const T1=S.group({x:XL,y:Y(),s:SC,order:24}),I1=S.group({x:XR,y:Y(),s:SC,order:24.2});
 const lesA=lesionSet(),toothA=toothSheet({}),lesGlow=S.glow({x:0,y:346,r:190,color:'red',a:.5}),gumA=gumSheet(),boneA=boneSheet(CREST,{hole:socketOf(PM)}),tornA=tornSheet();
 T1.add(tornA,boneA,lesGlow,lesA,gumA,toothA);
 // the implant: its neck sits in five loose strata a side, which come away one by one
 const fxA=fixture(),tornB=tornSheet(),boneB0=boneSheet(CREST,{seed:33}),boneB=boneSheet(CRATER,{seed:33}),gumB=gumSheet(),gumR=gumSheet({dip:34,sw:12,red:1});
 const back=S.paper([[[-196,30],[196,30],[176,70],[150,120],[110,160],[60,176],[-60,176],[-112,162],[-152,122],[-178,70]]],{color:'#7a3227',to:'#3f1614',lift:0,thick:0,rim:0,shadow:0,plies:0,res:RES,rough:2,paint:c=>{for(let i=0;i<4;i++){const k=1-i*.2;M.cut(c,[[[-196*k,30],[196*k,30],[176*k,70],[150*k,122-i*8],[110*k,164-i*14],[60*k,178-i*18],[-60*k,178-i*18],[-112*k,164-i*14],[-152*k,122-i*8],[-178*k,70]]],{color:mix('#a04634','#4a1a17',i/3),to:mix('#6d2820','#2d0e0f',i/3),lift:4,rough:2.4})}for(const[x,d,sd]of[[-150,-10,2],[150,190,3],[-120,20,4],[120,160,5]])M.vessels(c,{from:[x,96],dir:d,len:70,w:4,depth:3,seed:sd,color:'#c4483f',a:.7})}});
 const STR=[];{const T=[0,.24,.46,.64,.82,1],lerpPts=(u,d)=>{const n=11,A=[],up=x=>topAt(CREST,x),dn=x=>topAt(CRATER,x);for(let i=0;i<=n;i++){const x=d*lerp(56,203-26*u,i/n);A.push([x,lerp(up(x),dn(x),u)])}return A};
  for(const d of[-1,1])for(let k=0;k<5;k++){const a=lerpPts(T[k],d),b=lerpPts(T[k+1],d).reverse(),r=rng(k*7+d+9),j=p=>p.map(([x,y])=>[x+(r()-.5)*5,y+(r()-.5)*6]),sh=[[...j(a),...j(b)]];const q=S.paper(sh,{color:['#f3e0b4','#e6c990','#eed9a8','#dfbd82','#e9cf9a'][k],to:'#c39655',lift:7,thick:9,edge:'#7a5227',res:RES,rough:2,plies:0,seed:80+k,paint:c=>{M.trabecle(c,sh,{seed:k+3+(d>0?7:0),pitch:27,open:k?.86:.5,strut:.27,keep:p=>gap(sh[0],...p)>5});M.lines(c,[a.map(([x,y])=>[x,y+3])],{color:'#fff8e0',w:1.6,a:.7})}});q.di=d;q.ki=k;STR.push(q)}}
 I1.add(tornB,boneB0,back,boneB,...STR,gumB,gumR,fxA);gumR.show(1e6);{const t=S.at('b3','lose')-.10;boneB0.hide(t);for(const q of[back,boneB,...STR])q.show(t)}

 // hop: crouch, leap, land
 const hop=(n,t,h,d=.6,rot=0)=>{n.to(t-.17,{sy:.925,sx:1.045},.15,'io').to(t-.01,{sy:1.05,sx:.965},.12,'out').to(t,{y:`-=${h}`},d*.5,'out').to(t+d*.5,{y:`+=${h}`},d*.5,'in');if(rot)n.to(t,{rot:`+=${rot}`},d*.45,'io').to(t+d*.5,{rot:`-=${rot}`},d*.5,'io');n.to(t+d,{sy:.9,sx:1.055},.07,'out').to(t+d+.08,{sy:1,sx:1},.34,'spring');S.sfx(t+d,'thud',.5);return n};
 // upright signs that clip onto the stick
 const plate=(txt,{w,size=42,color='cream',ink='navy',h=70,clips=true}={})=>{const g=S.group({}),W=w||measure(txt,size,700)+64;g.add(S.paper(G.rrect(-W/2-7,-h-7,W+14,h+14,14),{color:'gold2',to:'#8b5614',lift:14,thick:6,edge:'#4f2f0a',plies:0,rough:.3,res:1.6}),S.paper(G.rrect(-W/2,-h,W,h,9),{color,to:mix(color,'#c9a566',.35),lift:3,thick:2,plies:0,rough:.4,res:2.4,paint:c=>{M.lines(c,[[[-W/2+9,-h+9],[W/2-9,-h+9],[W/2-9,-9],[-W/2+9,-9],[-W/2+9,-h+9]]],{color:'#a77a2c',w:1.8,a:.55});for(const[x,y]of[[-W/2+15,-h/2],[W/2-15,-h/2]])M.cut(c,G.ellipse(x,y,6),{color:'#d8a53d',to:'#8b5614',lift:2,rough:0});c.font=font(size,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='rgba(255,252,236,.9)';c.fillText(txt,0,-h/2+size*.355+1.6);c.fillStyle=PAL[ink]||ink;c.fillText(txt,0,-h/2+size*.355)}}));if(clips)for(const x of[-W/2+34,W/2-34])g.add(S.paper(G.rrect(x-9,-8,18,34,4),{color:'gold2',to:'#7e4d12',lift:5,thick:2,plies:0,rough:.2}));g.W=W;return g};
 const tick=(s=1)=>S.paper(G.tf([[[-30,2],[-14,-14],[-4,-2],[26,-36],[42,-22],[-2,28]]],{s}),{color:'#5fae6b',to:'#2f7a45',lift:8,thick:4,edge:'#1d4f2c',plies:0,rough:.4,res:1.6});

 // ================================================================== b1  the question
 S.headline('b1',{sub:'It depends how you keep score'});
 const HI=690,LO=1284;
 const collars=[[0,HI],[1,HI],[1,LO],[2,LO]].map(([i,y])=>collar(PX[i],y));
 const hL=half(-1,{order:30,x:540,y:HI}),hR=half(1,{order:30,x:540,y:LO}),hRb=half(1,{order:10,x:540,y:LO});
 const L3=[hL,collars[0],collars[1]],R3=[hR,hRb,collars[2],collars[3]];
 const hit=at('b1','failed')+.04,leap=at('b1','implant')+.02;
 // already in the air when the video starts
 T1.set(-9,{sy:.95,sx:1.03}).to(0,{sy:1,sx:1},.5,'spring');
 T1.to(hit-.30,{sy:.9,sx:1.06},.17,'io').to(hit-.12,{sy:1.06,sx:.96},.1,'out').to(hit-.13,{y:Y(40)},.13,'out').to(hit,{y:Y()},.2,'in').to(hit+.2,{sy:.88,sx:1.07},.07,'out').to(hit+.28,{sy:1,sx:1},.4,'spring').to(hit,{rot:-3.4},.12,'out').to(hit+.2,{rot:0},.6,'spring');
 hL.to(hit,{y:HI-16,rot:-1.7},.07,'out').to(hit+.07,{y:HI,rot:0},.7,'spring');S.sfx(hit,'thud',.9);S.sfx(hit+.02,'snip',.4);
 lesGlow.to(hit,{a:1.1,s:1.35},.12,'out').to(hit+.14,{a:.55,s:1},.7,'io');lesA.sway({});
 lesA.rings.forEach((q,i)=>q.to(hit,{s:1.16-.03*i},.1,'out').to(hit+.1,{s:1},.6,'spring'));
 for(let i=0;i<9;i++){const r=rng(i+3),q=S.paper(G.blob(0,0,5+r()*7,4+r()*5,{seed:i+2,amp:.4}),{x:XL-60+r()*130,y:HI+22,color:i%3?'gold':'enamel',lift:6,thick:2,order:33,plies:0});q.show(hit).hide(hit+1.1);q.to(hit,{x:`+=${(r()-.5)*300}`,rot:r()*500},1,'out').to(hit,{y:HI-30-r()*50},.22,'out').to(hit+.22,{y:FL-10},.75,'in')}
 I1.set(-9,{y:Y()});hop(I1,leap,126,.62,4);
 const over=leap+.31;hR.set(over,{a:0});hRb.set(-9,{a:0}).set(over,{a:1});
 fxA.parts.screw.to(over-.05,{},.1);
 S.cam.set?.(-1,{});S.cam.to(.02,{x:-22,y:-10,s:1.045},hit-.06,'io').to(hit,{y:-19},.08,'out').to(hit+.08,{y:-10},.4,'spring').to(hit+.45,{x:26,y:-10,s:1.045},.75,'io');
 const rise=S.B.b2.t0-.34;

 // ================================================================== b2  a grandstand of a hundred each
 S.headline('b2',{sub:'124 failing premolars, one center'});
 const RK=[...Array(10)].map((_,i)=>lerp(.84,1.16,i/9)),RY=[];{let y=912;for(let i=0;i<10;i++){RY.push(y);y+=43.5*RK[i]}}
 const lostT=new Set([3,10,17,22,28,36,41,49,53,58,66,70,77,82,95]),lostI=new Set([27,73]);
 const seat=(side,n)=>{const r=Math.floor(n/10),c=n%10,k=RK[r],p=42.6*k,ai=22+10*k;const x=side<0?540-ai-p*(9.5-c):540+ai+p*(c+.5);return{x,y:RY[r]-bend(x,k),k,r}};
 const bend=(x,k)=>30*((x-540)/540)**2*k;
 const mT=px('M-15 -30 C-20 -39 -20 -52 -13 -60 C-9 -63 -4 -60 0 -56 C4 -60 9 -62 13 -58 C20 -51 19 -39 15 -30 C16 -14 12 8 2 22 C0 24 -2 24 -3 22 C-13 8 -16 -14 -15 -30Z'),
  mC=px('M-14 -32 C-20 -40 -20 -52 -13 -60 C-9 -63 -4 -60 0 -56 C4 -60 9 -62 13 -58 C20 -51 19 -40 14 -32 C7 -28 -7 -28 -14 -32Z'),
  mI=(()=>{const R=[[7,-39],[10,-34],[10,-31]],L=[[-7,-39],[-10,-34],[-10,-31]];for(let i=0;i<9;i++){const w=12-i*.7,y=-28+i*5.6;R.push([w,y],[w-3,y+2.8]);L.push([-w,y],[-w+3,y+2.8])}return[[...R,[3,25],[-3,25],...L.reverse()]]})();
 const mD=G.tf(mC,{sy:.74,y:-15.5});
 const figT=(c,x,y,k,b=0)=>{const o=G.tf(mT,{x,y,s:k});M.cut(c,o,{color:'#e9c98c',to:'#b98a4c',lift:3.4,rough:.3,rim:.8});M.cut(c,G.tf(mC,{x,y,s:k}),{color:'#fff8e8',to:'#e3cda0',lift:2,rough:.3,rim:.9});c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(x-9*k,y-47*k,2.2*k,7*k,.1,0,7);c.fill();c.fillStyle='rgba(214,118,58,.9)';c.beginPath();c.ellipse(x,y-52*k,3.2*k,3*k,0,0,7);c.fill()},
  figI=(c,x,y,k)=>{const o=G.tf(mI,{x,y,s:k});M.cut(c,o,{color:'#eef4fa',to:'#64789a',lift:3.4,rough:.1,rim:.9});c.save();trace(c,o);c.clip();c.fillStyle=lin(c,x-11*k,0,x+11*k,0,[[0,'rgba(24,38,72,.7)'],[.3,'rgba(255,255,255,.55)'],[.55,'rgba(140,160,190,.2)'],[1,'rgba(20,32,62,.75)']]);c.fillRect(x-20*k,y-40*k,40*k,80*k);c.fillStyle='rgba(16,28,58,.55)';for(let i=0;i<9;i++)c.fillRect(x-14*k,y+(-25.6+i*5.6)*k,28*k,1.7*k);c.restore();M.cut(c,G.tf(mD,{x,y,s:k}),{color:'#ffffff',to:'#cfd9e8',lift:2,rough:.3,rim:.9});c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.ellipse(x-9*k,y-51*k,2*k,5*k,.1,0,7);c.fill()};
 const terr=(r,h=0)=>{const k=RK[r],p=[];for(let x=-150;x<=1230;x+=15)p.push([x,RY[r]-bend(x,k)+h*k]);return p};
 // one terrace as a sheet: gangway, seat backs, brass rail. `who` says which seats are taken for good
 const terrace=(r,who,ord,lose_=true)=>{const k=RK[r],g=S.group({order:ord}),line=terr(r,-20);const shp=[[...line,[1230,RY[r]+260],[-150,RY[r]+260]]];
   g.add(S.paper(shp,{color:'#24386a',to:'#111c3c',lift:12,thick:4,plies:0,rich:false,res:1.3,rough:.6,seed:r+1,paint:c=>{c.fillStyle=lin(c,0,RY[r]-40,0,RY[r]+60,[[0,mix('#36508c','#22366a',r/9)],[1,mix('#1a2a54','#0f1a38',r/9)]]);c.fillRect(-160,RY[r]-90,1400,420);
     for(const sd of[-1,1])for(let n=r*10;n<r*10+10;n++){const{x,y}=seat(sd,n),w=18.5*k;M.hole(c,G.rrect(x-w,y-17*k,w*2,40*k,8*k),{color:sd<0?'#7a4a1c':'#33507f',to:sd<0?'#3f2410':'#182749',depth:4*k,rough:.3});c.fillStyle='rgba(255,226,160,.35)';c.fillRect(x-w*.5,y-7*k,w,2)}
     // steps of the aisle
     for(let i=0;i<4;i++)M.cut(c,G.rect(540-22-10*k+5,RY[r]-16*k+i*11.5*k,34+20*k,12*k),{color:i%2?'#e2b257':'#c98f35',to:'#8b5a1c',lift:2,rough:.4});
     M.lines(c,[line.map(([x,y])=>[x,y+2])],{color:'#f3cd77',w:2.6,a:.85})}}));
   const kids={};for(const sd of[-1,1]){const L=[];for(let n=r*10;n<r*10+10;n++)if(who(sd,n))L.push(seat(sd,n));if(!L.length)continue;const f=sd<0?figT:figI,sh=[].concat(...L.map(q=>G.tf(sd<0?mT:mI.concat(mD),{x:q.x,y:q.y,s:q.k*.98})));kids[sd]=S.paper(sh,{color:'enamel',lift:0,thick:0,rim:0,shadow:0,plies:0,rich:false,rough:0,res:1.6,paint:c=>{for(const q of L)f(c,q.x,q.y,q.k)}});g.add(kids[sd])}
   g.lost=[];if(lose_)for(const sd of[-1,1])for(let n=r*10;n<r*10+10;n++)if(!who(sd,n)){const q=seat(sd,n),o=S.paper(sd<0?mT:mI.concat(mD),{x:q.x,y:q.y,s:q.k,color:'enamel',lift:2,thick:0,plies:0,rich:false,res:1.8,px:0,py:-20,paint:c=>(sd<0?figT:figI)(c,0,0,1)});o.id_=sd*1000+n;g.lost.push(o);g.add(o)}
   // the rail of the next row hides their feet
   const rl=terr(r,16),rb=terr(r,30).reverse();g.add(S.paper([[...rl,...rb]],{color:'#e6b657',to:'#8f5e1d',lift:7,thick:2,plies:0,rich:false,res:1.2,rough:.4,seed:r+30}));g.kidsBy=kids;return g};
 const full=(sd,n)=>!(sd<0?lostT:lostI).has(n);
 const tA=at('b2','Probably')+.46,RF=.115,tI=at('b2','98%'),tT=at('b2','85%'),sink=S.B.b3.t0-.12;
 const rows=RK.map((_,r)=>terrace(r,full,31+r*.6));
 rows.forEach((g,r)=>{const t=rise+r*.015;g.show(t).hide(sink+.95);g.from(t,{y:980},.56,'out');g.to(sink+(9-r)*.022,{y:'+=1100'},.62,'in');for(const sd of[-1,1]){const q=g.kidsBy[sd];q.from(tA+r*RF+(sd>0?.05:0),{y:46*RK[r]},.34,'back')}});
 S.sfx(rise,'whoosh',.6);for(let r=0;r<10;r+=2)S.sfx(tA+r*RF+.06,'tap',.22+r*.02);S.sfx(sink,'whoosh',.5);
 // the fascia board carries the names, the numbers stand on it
 const fasc=S.group({order:30.6}),fy=x=>788-bend(x,.84);{const p=[];for(let x=-150;x<=1230;x+=15)p.push([x,fy(x)]);const sh=[[...p,...p.map(([x,y])=>[x,y+66]).reverse()]];
  const nightWall=S.paper(G.rect(-260,520,1600,420),{color:'#22356a',to:'#101a3a',lift:0,thick:0,rim:0,shadow:0,plies:0,rich:false,res:.7,rough:0,paint:c=>{for(const[x,k]of[[276,'255,190,92'],[804,'150,190,250']]){c.fillStyle=rad(c,x,740,330,[[0,`rgba(${k},.62)`],[.5,`rgba(${k},.2)`],[1,`rgba(${k},0)`]]);c.fillRect(-260,520,1600,420)}for(let i=0;i<13;i++){const x=-60+i*100;M.cut(c,G.rect(x-5,520,10,420),{color:'#2c437e',to:'#16244c',lift:6,rough:.4});for(let j=0;j<4;j++){c.fillStyle='rgba(255,236,190,.9)';c.beginPath();c.arc(x-27+j*18,612+Math.abs(x-540)*-.02,5.5,0,7);c.fill();c.fillStyle=rad(c,x-27+j*18,612,26,[[0,'rgba(255,226,160,.5)'],[1,'rgba(255,226,160,0)']]);c.fillRect(x-60,580,120,64)}}}});nightWall.o.order=30.1;nightWall.from(rise+.02,{y:900},.6,'out').to(sink+.1,{y:'+=1100'},.62,'in').hide(sink+.95);fasc.add(S.paper([[...p.map(([x,y])=>[x,y+40]),[1230,1300],[-150,1300]]],{color:'#1b2c57',to:'#0e1833',lift:14,plies:0,rich:false,res:.8}),S.paper(sh,{color:'#1b2750',to:'#0d1530',lift:16,thick:6,edge:'#070c1d',plies:0,rich:false,res:1.6,paint:c=>{M.lines(c,[p.map(([x,y])=>[x,y+5]),p.map(([x,y])=>[x,y+61])],{color:'#f0c566',w:2.6,a:.9});c.textAlign='center';c.textBaseline='alphabetic';for(const[t,x,k]of[['Retreated',276,'#ffd98a'],['8 years',540,'#f4ecdc'],['Implants',804,'#d9e6f6']]){c.save();c.translate(x,fy(x)+47);c.rotate(-60*.84*(x-540)/540/540);c.font=font(x===540?36:44,700);c.fillStyle='rgba(0,0,0,.55)';c.fillText(t,1.5,2.5);c.fillStyle=k;c.fillText(t,0,0);c.restore()}for(const x of[424,656])M.cut(c,G.ellipse(x,fy(x)+33,6),{color:'#f0c566',lift:2,rough:0})}}))}
 fasc.from(rise+.02,{y:900},.6,'out').to(sink+.1,{y:'+=1100'},.62,'in').hide(sink+.95);
 const digits=(txt,x,y,size,color,to,edge)=>{const g=S.group({x,y,order:30.3});g.add(S.text(txt,{size,color:edge,lift:20,thick:16,edge,x:5,y:7}),S.text(txt,{size,color,to,lift:4,thick:7,edge}));return g};
 const d98=digits('98%',804,711,150,'#f4f8fd','#9fb3cf','#3d5277'),d85=digits('85%',276,711,150,'#ffd978','#dc9a2c','#7a4a10');
 for(const[g,t]of[[d98,tI],[d85,tT]]){g.show(t).from(t,{y:'+=150',sy:.7},.42,'back');g.to(sink+.06,{y:'+=1100'},.62,'in').hide(sink+.9);S.sfx(t+.12,'thud',.6)}
 // the ones that were lost leave their seats
 const tumble=(sd,n,t,i)=>{const q=seat(sd,n),r=rng(n+5),kid=[].concat(...rows.map(g=>g.lost)).find(o=>o.id_===sd*1000+n);kid.from(tA+q.r*RF+(sd>0?.05:0),{y:q.y+46*q.k},.34,'back').to(t-.12,{y:q.y+5},.1,'io').hide(t);
   const o=S.paper(sd<0?mT:mI.concat(mD),{x:q.x,y:q.y+5,s:q.k,color:'enamel',lift:16,thick:3,plies:0,rich:false,res:2.4,px:0,py:-20,order:39+i*.01,paint:c=>(sd<0?figT:figI)(c,0,0,1)});
   o.show(t).to(t,{y:q.y-78-r()*40,s:q.k*1.65,rot:(r()-.5)*60,x:q.x+(r()-.5)*70},.3,'out').to(t+.3,{y:1600,rot:(r()>.5?1:-1)*(160+r()*160)},.62,'in').hide(t+1);S.sfx(t+.02,'pop',.28);
   // what is left behind: the same shape, punched out of the sheet
   const g=rows[q.r],hs=sd<0?mT:mI.concat(mD),h=S.paper(hs,{x:q.x,y:q.y,s:q.k*.97,color:'#8c2024',to:'#3f0c10',lift:0,thick:0,rim:0,shadow:0,plies:0,rich:false,res:2.4,rough:0,px:0,py:-20,paint:c=>{M.hole(c,sd<0?mT:mC,{color:'#c2383a',to:'#5e1317',depth:8,rough:0,lip:'rgba(255,226,190,.95)'});if(sd>0){c.fillStyle='rgba(94,19,23,.9)';c.fillRect(-14,-30,28,60)}}});put(g,h,kid,1);h.show(t).from(t,{a:0},.12,'lin')};
 [...lostI].forEach((n,i)=>tumble(1,n,at('b2','implants')+.02+i*.24,i));
 [...lostT].forEach((n,i)=>tumble(-1,n,tT+.16+i*(at('b2','premolars')+.12-tT-.16)/15,i+3));
 S.cam.to(rise,{x:0,y:0,s:.955},.7,'io').to(tA-.1,{s:.98},1.8,'io').to(tI-.1,{x:7,s:.99},.9,'io').to(tT-.25,{x:-7,s:.99},.8,'io');

 // ================================================================== b3  survival is a low bar
 S.headline('b3');
 const NY=Y()+66*SC;                                         // height of the implant's neck
 const sgS=plate('Survival',{size:44});sgS.o.order=33;const sg3=S.group({x:662,y:LO-20,order:33});sg3.add(sgS);
 const t3=at('b3','lasting'),low=at('b3','low'),lose=at('b3','lose'),cnt=at('b3','count');
 hR.set(sink,{a:1});hRb.set(sink,{a:0});
 R3.forEach((q,i)=>q.to(sink,{y:LO-96},.01).to(low,{y:LO+8},.16,'in').to(low+.16,{y:LO},.3,'spring'));S.sfx(low+.15,'thud',.6);
 sg3.show(sink).set(sink,{y:LO-116}).to(low,{y:LO-12},.16,'in').to(low+.16,{y:LO-20},.3,'spring');
 S.cam.to(sink,{x:262,y:72,s:1.24},.8,'io').to(lose-.5,{x:XR-540,y:NY-960-26,s:2.42},.62,'io').to(at('b3','still')-.12,{x:240,y:42,s:1.13},.62,'io');
 // the crest comes away in strata, outermost first
 STR.forEach(q=>{const r=rng(q.ki*5+q.di+20),t=lose+.02+q.ki*.115+(q.di>0?.05:0);q.to(t,{x:q.di*(10+r()*10),y:-10-r()*8,rot:q.di*(8+r()*10),z:20},.13,'out').to(t+.13,{x:q.di*(70+r()*90),y:330+r()*80,rot:q.di*(70+r()*70)},.62,'in').hide(t+.76);if(q.di<0)S.sfx(t,q.ki%2?'tear':'tick',.42)});
 for(let i=0;i<18;i++){const r=rng(i+60),d=i%2?1:-1,t=lose+.05+r()*.5,q=S.paper(G.blob(0,0,3+r()*5,3+r()*4,{seed:i+3,amp:.4}),{x:XR+d*(60+r()*110),y:NY-10+r()*70,color:i%3?'#f3e0b4':'#c39655',lift:5,thick:1,order:27,plies:0});q.show(t).hide(t+.8);q.to(t,{x:`+=${d*(20+r()*60)}`,rot:r()*400},.7,'out').to(t,{y:`-=${10+r()*24}`},.18,'out').to(t+.18,{y:'+=190'},.55,'in')}
 const red=lose+.42;gumR.show(red).from(red,{a:0},.3,'io');gumB.to(red+.2,{a:0},.12,'lin');gumB.t1=red+.4;
 const glR=S.glow({x:0,y:70,r:300,color:'red',a:0}).to(lose+.2,{a:.5},.5,'io').to(cnt,{a:.22},.5,'io');put(I1,glR,gumB);
 // and still it clears the bar
 hop(I1,cnt-.05,150,.72,-3);
 const tk=tick(1.9);tk.o.order=34;const tk3=S.group({x:662+sgS.W/2+26,y:LO-66,order:34});tk3.add(tk);tk3.show(at('b3','surviving')).from(at('b3','surviving'),{s:0,rot:-30},.4,'back');S.sfx(at('b3','surviving'),'pop',.6);

 // ================================================================== b4  success is a higher one
 S.headline('b4');
 const t4=S.B.b4.t0,suc=at('b4','success'),hi=at('b4','higher'),sym=at('b4','symptoms'),heal=at('b4','healed'),go=heal+.62;
 L3.forEach(q=>q.to(sink,{y:LO},.01));
 for(const[q,dy]of[[hL,0],[collars[0],0],[collars[1],0]])for(let i=0;i<4;i++)q.to(hi-.18+i*.15,{y:lerp(LO,HI,(i+1)/4)+dy},.12,'back');
 for(let i=0;i<4;i++)S.sfx(hi-.13+i*.15,'tick',.8);
 const sg4=S.group({x:128,y:LO-20,order:33});const sg4p=plate('Success',{size:44,color:'#ffe7a6'});sg4.add(sg4p);
 sg4.show(suc-.02).from(suc-.02,{y:LO-230,rot:-14},.34,'bounce');S.sfx(suc+.2,'tap',.6);
 for(let i=0;i<4;i++)sg4.to(hi-.18+i*.15,{y:lerp(LO,HI,(i+1)/4)-20},.12,'back');
 S.cam.to(t4-.42,{x:-214,y:38,s:1.13},.85,'io').to(hi-.24,{y:-84,s:1.1,x:-200},.75,'io');
 for(const g of[sg3,tk3])g.to(hi-.34,{y:'+=330'},.36,'in');
 // pain: jagged red bolts round the crown, gone on "no symptoms"
 const bolts=[[-150,-250,-52],[-176,-150,-88],[-128,-332,-22],[146,-262,48],[170,-158,84],[116,-336,20]].map(([x,y,r],i)=>{const q=S.paper([[[-6,-46],[16,-46],[4,-10],[22,-12],[-10,50],[-2,6],[-20,8]]],{x,y,rot:r,color:'#ff6a55',to:'#b3202a',lift:9,thick:4,edge:'#6d1119',plies:0,rough:.4,res:RES});q.show(t4-.3).from(t4-.1+i*.05,{s:0},.3,'back');q.to(sym-.1+i*.03,{y:y-26,rot:r*1.4},.1,'out').to(sym+i*.03,{y:y+560,rot:r+200*(i%2?1:-1)},.62,'in').hide(sym+.75);return q});
 T1.add(...bolts);bolts.forEach((q,i)=>q.sway({rot:5,x:3,period:.32+i*.03,phase:i*.21}));S.sfx(sym,'drop',.7);
 T1.to(sym+.05,{sy:1.03,sx:.985},.12,'out').to(sym+.17,{sy:1,sx:1},.4,'spring');
 // the dive to the root tip, and the lesion closing ring by ring
 const AY=Y()+344*SC;
 S.cam.to(heal-.56,{x:XL-540,y:AY-960-48,s:2.4},.6,'io');
 const SKT=socketOf(PM),fill=S.paper(G.blob(0,346,92,84,{seed:3,amp:.08}),{color:'#ecd3a0',to:'#d9b67a',lift:0,thick:0,rim:0,shadow:0,plies:0,rich:false,res:RES,px:0,py:342,rough:0,paint:c=>{const sh=G.blob(0,346,92,84,{seed:3,amp:.08});c.fillStyle=rad(c,-20,330,120,[[0,'rgba(255,246,214,.5)'],[1,'rgba(255,246,214,0)']]);c.fillRect(-120,220,240,240);
   M.trabecle(c,sh,{seed:14,pitch:29,open:.86,strut:.27,keep:([x,y])=>y<BB-24&&!inside(SKT[0],x,y)&&gap(SKT[0],x,y)>15});socketPaint(c,SKT,CREST);
   c.globalCompositeOperation='destination-in';c.fillStyle=rad(c,0,346,92,[[0,'#000'],[.74,'#000'],[1,'rgba(0,0,0,0)']]);c.fillRect(-120,220,240,240)}});
 put(T1,fill,lesA,1);
 const sh4=[...lesA.rings].reverse();sh4.forEach((q,i)=>{const t=heal-.08+i*.07;q.to(t,{s:.02},.2,'in').hide(t+.21);S.sfx(t+.04,'tick',.35)});
 fill.show(heal+.1).from(heal+.1,{s:.4,a:0},.26,'out');lesGlow.to(heal,{a:0},.4,'io');
 const glH=S.glow({x:XL,y:AY,r:210,color:'gold',a:0,order:26}).to(heal+.18,{a:.6},.16,'out').to(heal+.36,{a:0},.4,'io').hide(go+.6);
 // the lamina dura draws itself shut, from both crests down to the tip
 const LD=(()=>{const o=G.offset(SKT,5)[0].filter(p=>p[1]>60),n=o.reduce((m,p,i)=>p[1]>o[m][1]?i:m,0),A=o.slice(0,n+1),Bq=o.slice(n).reverse();return[A,Bq].map(p=>p[0][1]>p[p.length-1][1]?p.reverse():p)})();
 const ldl=S.dyn((c,t)=>{const u=E.io(clamp((t-heal-.12)/.4)),a=1-clamp((t-go+.12)/.3);if(u<=0||a<=0)return;c.lineCap=c.lineJoin='round';for(const P of LD){const n=u*(P.length-1),k=Math.floor(n),Q=P.slice(0,k+1);if(k<P.length-1)Q.push([lerp(P[k][0],P[k+1][0],n-k),lerp(P[k][1],P[k+1][1],n-k)]);for(const[w,f]of[[17,.10],[11,.16],[7,.34],[3.4,1]]){c.strokeStyle=w>4?`rgba(255,206,96,${f*a})`:`rgba(255,250,226,${f*a})`;c.lineWidth=w;c.beginPath();Q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}}},{});put(T1,ldl,fill,1);ldl.show(heal+.1).hide(go+.3);S.sfx(heal+.3,'pop',.5);
 // and now it clears the bar, with the camera going up alongside
 T1.to(go-.2,{sy:.88,sx:1.06},.18,'io').to(go-.02,{sy:1.06,sx:.95},.12,'out').to(go,{y:Y(700)},.42,'out').to(go+.42,{y:Y()},.4,'in').to(go+.82,{sy:.88,sx:1.07},.07,'out').to(go+.9,{sy:1,sx:1},.4,'spring');
 T1.to(go,{rot:6},.36,'io').to(go+.42,{rot:0},.4,'io');S.sfx(go,'whoosh',.8);S.sfx(go+.82,'thud',.9);
 S.cam.to(go-.24,{x:-112,y:-582,s:.98},.66,'io');
 const hLb=half(-1,{order:10,x:540,y:HI});hLb.show(go+.42);hL.hide(go+.42);
 S.cam.to(go+.46,{x:0,y:-40,s:1},.5,'io');

 // ================================================================== b5  both judged on success: two towers of paper
 S.headline('b5',{sub:'4 microsurgery and 6 implant studies'});
 const both=at('b5','both'),j5=at('b5','success'),t5=at('b5','2025')-.32,tMic=at('b5','microsurgery'),tImp=at('b5','implants'),alm=at('b5','almost');
 for(const g of[sg3,tk3])g.hide(hi+.1);
 for(let i=0;i<4;i++){for(const q of[hR,collars[2],collars[3]])q.to(both-.12+i*.13,{y:lerp(LO,HI,(i+1)/4)},.11,'back');S.sfx(both-.07+i*.13,'tick',.8)}
 sg4.exit(both+.02,{y:HI-330},.3,'in');
 const sgH=S.group({x:540,y:HI+100,order:35.8});{const p=plate('Success',{size:48,h:74,color:'#ffe7a6',clips:false});sgH.add(p);for(const x of[-84,84])sgH.add(S.paper(G.rrect(x-8,-96,16,40,4),{color:'gold2',to:'#7e4d12',lift:5,thick:2,plies:0,rough:.2}))}
 sgH.show(j5-.04).from(j5-.04,{y:HI+14,sy:.3},.36,'back');S.sfx(j5+.12,'tap',.6);
 const stk=S.group({x:540,y:HI,order:36});stk.add(stick());stk.show(j5+.06);for(const q of[hLb,hR])q.set(j5+.07,{a:0});S.sfx(j5+.02,'snip',.8);
 const flash=S.glow({x:540,y:HI,r:230,color:'gold',a:0,order:35.7}).to(j5,{a:1},.08,'out').to(j5+.1,{a:0},.55,'io').hide(j5+.8);
 // the archive drops in like a stage flat, the table comes up, the stick stays
 const DN=t5+.62;
 const books=(x0,x1,y,h,sd,c,dim)=>{const r=rng(sd);let x=x0;const K_=['#2c4a86','#1f3767','#7a3a2a','#a5752c','#3f5f8f','#5b2a26','#c79a4a','#27466f','#8b5a2e','#334a6e'];while(x<x1){const w=20+r()*30,hh=h*(.70+r()*.25),lean=r()<.1?7:0,k=K_[Math.floor(r()*10)];if(r()<.06){x+=w*.8;continue}
    const sh=G.tf(G.rrect(-w/2,-hh,w-2.5,hh,3),{x:x+w/2,y,rot:lean});M.cut(c,sh,{color:mix(k,'#0c1530',dim),to:mix(k,'#060b1c',dim+.22),lift:5,rough:.5,rim:.6});c.save();trace(c,sh);c.clip();c.fillStyle=`rgba(255,214,130,${.55-dim*.4})`;for(const q of[.16,.2,.8])c.fillRect(x-4,y-hh*q-2,w+8,q===.2?1.4:3);if(r()<.5){c.fillStyle=`rgba(255,240,205,${.5-dim*.4})`;c.fillRect(x+w*.24,y-hh*.62,w*.42,hh*.24)}c.restore();x+=w}};
 const archive=S.paper(G.rect(-220,380,1520,1100),{color:'#1a2444',to:'#0c1328',lift:26,thick:10,order:28,plies:0,rich:false,res:1,rough:.4,paint:c=>{c.fillStyle=lin(c,0,400,0,1480,[[0,'#26304f'],[1,'#0d1326']]);c.fillRect(-220,380,1520,1100);
   for(let k=0;k<5;k++){const y=596+k*168;M.hole(c,G.rect(-240,y-146,1560,146),{color:'#0d142b',to:'#080d1e',depth:14,rough:.3});books(-216,1300,y,132,k*5+3,c,.34);M.cut(c,G.rect(-240,y,1560,22),{color:'#7a4c26',to:'#452811',lift:9,rough:.5,rim:.8,paint:q=>M.lines(q,[[[-240,y+8],[300,y+10],[1300,y+7]],[[-240,y+14],[500,y+16],[1300,y+14]]],{color:'#2f1a0a',w:1.2,a:.5})})}
   for(const x of[-30,540,1110])M.cut(c,G.rect(x-14,380,28,1100),{color:'#83542b',to:'#4a2c14',lift:12,rough:.5,rim:.8});
   c.fillStyle='rgba(6,8,24,.46)';c.fillRect(-220,380,1520,1100);c.globalCompositeOperation='overlay';for(const x of[262,818]){c.fillStyle=rad(c,x,860,520,[[0,'rgba(255,190,96,.75)'],[.5,'rgba(255,170,80,.25)'],[1,'rgba(255,160,70,0)']]);c.fillRect(-220,380,1520,1100)}c.globalCompositeOperation='source-over'}});
 archive.show(t5).from(t5,{y:-1150},.62,'out');S.sfx(t5,'slide',.8);
 // pendant lamps, close to us and cut by the frame
 const lamp=(x,d)=>{const g=S.group({x,y:0,z:64,order:37});g.add(S.dyn(c=>{c.globalCompositeOperation='screen';for(let i=0;i<7;i++){const w=1-i*.12;c.fillStyle=lin(c,0,730,0,1250,[[0,'rgba(255,206,116,.062)'],[1,'rgba(255,190,96,0)']]);c.beginPath();c.moveTo(-92*w,732);c.lineTo(92*w,732);c.lineTo(400*w,1250);c.lineTo(-400*w,1250);c.fill()}}),S.paper(G.rect(-3,300,6,330),{color:'#0a0f20',lift:4,thick:1,plies:0}),S.paper(G.ellipse(0,733,92,17),{color:'#fff0c0',to:'#ffcf73',lift:0,thick:0,plies:0,rim:0}),S.paper('M-24 626 C-30 660 -92 676 -106 736 C-60 722 60 722 106 736 C92 676 30 660 24 626 C12 618 -12 618 -24 626Z',{color:'#1d3a34',to:'#081412',lift:26,thick:6,edge:'#030807',plies:0,rough:.4,res:1.4,paint:c=>{c.fillStyle=lin(c,-106,0,106,0,[[0,'rgba(140,220,190,.34)'],[.3,'rgba(140,220,190,.05)'],[1,'rgba(0,0,0,.4)']]);c.fillRect(-120,600,240,150);M.lines(c,[spl([[-104,732],[-50,722],[0,720],[50,722],[104,732]])],{color:'#e8b85a',w:4,a:.9})}}));return g.sway({rot:.5,period:5+d,phase:d*.2})};
 const lamps=[lamp(34,-1),lamp(1046,1)];lamps.forEach((g,i)=>g.show(t5+.2).from(t5+.2+i*.06,{y:-420},.6,'soft'));
 // the table, one slab that is really two
 const PT=1226,PPC=5,J=[[0,0],[9,30],[-7,62],[8,96],[-9,130],[6,170]];
 const table=d=>S.paper([[[d*640,0],[d*6,0],...J.map(([x,y])=>[x,y+14]),[d*2,214],[d*640,214]]],{color:'#8a5a2e',to:'#3e2410',lift:22,thick:8,edge:'#241307',plies:0,rough:.8,res:1.3,seed:90+d,paint:c=>{
   c.fillStyle=lin(c,0,0,0,214,[[0,'#b9813f'],[.09,'#c98f48'],[.1,'#6d4320'],[1,'#3a210e']]);c.fillRect(-660,-10,1320,240);const r=rng(5),A=[],Bn=[];for(let i=0;i<34;i++){const y=26+i*5.6;let p=[];for(let x=-650;x<=650;x+=50)p.push([x,y+Math.sin(x/120+i*.7)*3+(r()-.5)*2]);A.push(p)}M.lines(c,A,{color:'#22120a',w:1.3,a:.34,emboss:.5});for(let i=0;i<4;i++){const p=[];for(let x=-650;x<=650;x+=50)p.push([x,4+i*4.4+Math.sin(x/90+i)*1.2]);Bn.push(p)}M.lines(c,Bn,{color:'#6d4018',w:1,a:.5});
   c.fillStyle='rgba(255,226,160,.6)';c.fillRect(-660,18,1320,2);
   }});
 const tab=(txt,w)=>S.paper(G.rrect(-w/2,-30,w,60,10),{color:'#e8bb58',to:'#8b5614',lift:10,thick:5,edge:'#4f2f0a',plies:0,rough:.3,res:2.2,paint:c=>{M.foil(c,-w/2,-30,w,60,{angle:-14,a:.25});M.hole(c,G.rrect(-w/2+7,-23,w-14,46,6),{color:'#3f2411',to:'#26140a',depth:4,rough:.2});for(const x of[-w/2+24,w/2-24])M.cut(c,G.ellipse(x,0,5.5),{color:'#fff0bd',to:'#c08a34',lift:2,rough:0});c.font=font(41,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='rgba(0,0,0,.6)';c.fillText(txt,1,16.5);c.fillStyle='#ffe9b4';c.fillText(txt,0,14.4)}});
 const TBL=[-1,1].map(d=>{const g=S.group({x:540,y:PT,order:34}),n=tab(d<0?'4 studies':'6 studies',262);g.add(table(d));n.set(-9,{x:d*278,y:51});g.add(n);g.nm=n;g.show(t5+.1).from(t5+.1,{y:PT+420},.6,'out');return g});
 // towers of paper: one sheet is one percent
 const TW=336,tower=(sd,n,tabs,tcol)=>{const r=rng(sd),off=[...Array(Math.ceil(n))].map((_,i)=>(r()-.5)*8+5*Math.sin(i/8+sd)),L=[],Rr=[];off.forEach((o,i)=>{const a=-i*PPC,b=-Math.min(n,i+1)*PPC;L.push([-TW/2+o,a],[-TW/2+o,b]);Rr.push([TW/2+o,a],[TW/2+o,b])});
   return S.paper([[...Rr,...L.reverse()]],{color:'#f6ecd6',to:'#dcc79c',lift:20,thick:9,edge:'#8d6f3c',plies:0,rich:false,rough:0,res:1.5,dir:'up',px:0,py:0,paint:c=>{off.forEach((o,i)=>{const a=-i*PPC,b=-(i+1)*PPC,k=Math.floor(i/(n/tabs)),q=['#fbf5e6','#ecd9ae','#f6eedb','#d9e4ef','#f0dcb0','#e9e4da'][(k+sd)%6];c.fillStyle=mix(q,'#c9ad78',.10+.16*r());c.fillRect(-TW/2-12,b,TW+24,PPC);c.fillStyle='rgba(255,255,255,.75)';c.fillRect(-TW/2-12,b,TW+24,1.1);c.fillStyle='rgba(84,56,18,.42)';c.fillRect(-TW/2-12,a-1.3,TW+24,1.3)});
     for(let k=1;k<tabs;k++){const y=-k*n/tabs*PPC;c.fillStyle='rgba(60,36,8,.55)';c.fillRect(-TW/2-12,y-1.4,TW+24,2.8)}
     c.fillStyle=lin(c,-TW/2,0,TW/2,0,[[0,'rgba(255,250,232,.35)'],[.25,'rgba(255,250,232,0)'],[.72,'rgba(70,40,8,0)'],[1,'rgba(70,40,8,.38)']]);c.fillRect(-200,-n*PPC-10,400,n*PPC+20)}})};
 const topPage=(im)=>S.paper([[[-TW/2+3,0],[TW/2-3,0],[TW/2-34,-24],[-TW/2+34,-24]]],{color:'#fffaf0',to:'#efe0c0',lift:5,thick:2,plies:0,rough:.4,res:2,px:0,py:0,paint:c=>{c.fillStyle='rgba(42,70,120,.45)';for(let i=0;i<4;i++){const y=-20+i*5,w=108+i*9;c.fillRect(-w,y,w*.86,2);c.fillRect(8,y,w*.8,2)}}});
 const ribbon=(k,side,y,col)=>S.paper([[[0,-9],[side*46,-9],[side*36,0],[side*46,9],[0,9]]],{x:side*(TW/2-6),y,color:col,to:mix(col,'#3a1a08',.45),lift:7,thick:2,plies:0,rough:.3});
 const band=(num,lab,o)=>{const g=S.group({y:-204}),w=TW+18;g.add(S.paper([[...spl([[-w/2,-92],[-w/4,-88],[0,-87],[w/4,-88],[w/2,-92]]),...spl([[w/2,94],[w/4,98],[0,99],[-w/4,98],[-w/2,94]])]],{color:o.c,to:o.t,lift:12,thick:4,edge:o.e,plies:0,rough:.5,res:2,dir:'right',paint:c=>{M.foil(c,-w/2,-100,w,210,{angle:-18,a:.2});M.lines(c,[spl([[-w/2,-81],[0,-76],[w/2,-81]]),spl([[-w/2,84],[0,88],[w/2,84]])],{color:o.l,w:2.4,a:.75});c.fillStyle=lin(c,-w/2,0,w/2,0,[[0,'rgba(0,0,0,.32)'],[.14,'rgba(0,0,0,0)'],[.84,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.38)']]);c.fillRect(-w/2-4,-110,w+8,230);{const lw=measure(lab,43,700)+44;M.cut(c,G.rrect(-lw/2,30,lw,58,7),{color:'#fff8e4',to:'#efddb2',lift:4,rough:.5,rim:.9});M.lines(c,[[[-lw/2+7,37],[lw/2-7,37],[lw/2-7,81],[-lw/2+7,81],[-lw/2+7,37]]],{color:'#b98f45',w:1.4,a:.6});c.font=font(43,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=o.i;c.fillText(lab,0,74)}}}),S.text(num,{size:o.s||140,y:-32,color:o.n,lift:7,thick:6,edge:o.ne,res:1.6}));return g};
 const GO={c:'#f0c35e',t:'#b97c22',e:'#6d420f',l:'#fff0c4',i:'#4a2604',n:'#fffaf0',ne:'#8a5a1c'},ST={c:'#b9c9de',t:'#6d84a8',e:'#2c3b5a',l:'#ffffff',i:'#14244e',n:'#ffffff',ne:'#4a5f85'};
 const mk5=(x,n,nmax,tabs,sd,num,lab,o,t)=>{const g=S.group({x,y:PT+2,order:35}),body=tower(sd,nmax,tabs),tp=topPage(),d=.62;body.set(-9,{wipe:0});tp.set(-9,{y:0});body.to(t-.42,{wipe:n/nmax},d,'out');tp.to(t-.42,{y:-n*PPC},d,'out');const b=band(num,lab,o),rbs=[];g.add(body,tp);for(let k=0;k<tabs;k++){const y=-(k+.5)*n/tabs*PPC;const rb=ribbon(k,x<540?-1:1,y,x<540?'#d8902c':'#7fa0cc');rb.show(t-.1).from(t-.1+k*.03,{x:0},.25,'out');g.add(rb);rbs.push(rb)}g.add(b);b.show(t-.02).from(t-.02,{sx:1.5,sy:.5,a:0},.26,'back');g.show(t-.45);S.sfx(t-.42,'slide',.5);S.sfx(t+.06,'thud',.6);g.p={body,tp,b,rbs};return g};
 const twL=mk5(262,80,80.5,4,4,'80%','Microsurgery',GO,tMic),twR=mk5(818,78,93.9,6,9,'78%','Implant',ST,tImp);
 // ten studies flutter down and land flat, four on the left, six on the right
 const pg=(i,L)=>{const q=S.paper(G.rect(-74,-98,148,196),{color:'#fbf4e4',to:'#e4d3ad',lift:16,thick:2,plies:0,rough:.5,res:1.5,order:35.5+i*.01,px:0,py:0,paint:c=>{c.fillStyle=L?'#c98f2c':'#5f7ea9';c.fillRect(-74,-98,148,24);c.fillStyle='rgba(42,60,110,.55)';for(let k=0;k<9;k++){c.fillRect(-60,-62+k*9,k%4===3?34:54,3.4);if(k>4||k<0)c.fillRect(6,-62+k*9,54,3.4)}M.hole(c,G.rrect(6,-62,54,42,4),{color:'#27437c',to:'#16264c',depth:4,rough:0});L?emT(c,33,-41):emI(c,33,-41);for(let k=0;k<7;k++){c.fillStyle='rgba(42,60,110,.4)';c.fillRect(-60,28+k*9,k%3===2?80:120,3.4)}}});return q};
 const t0s=at('b5','2025')-.1,t1s=at('b5','puts')-.35;
 for(let i=0,l=0,r=0;i<10;i++){const L=[1,0,0,1,0,1,0,0,1,0][i],k=L?l++:r++,q=pg(i,L),t=t0s+i*(t1s-t0s)/10,rr=rng(i*3+2),X=L?262:818;q.set(-9,{x:X+(rr()-.5)*260,y:470,rot:(rr()-.5)*70,s:1.1});q.show(t).to(t,{x:X+(rr()-.5)*40},.62,'io').to(t,{y:PT-14-k*5,rot:(rr()-.5)*7},.62,'in').to(t+.36,{sy:.11,s:1.7},.26,'in').hide((L?tMic:tImp)-.2);S.sfx(t+.58,'tap',.35)}
 // the stick settles across both; its vial shows how level they are
 const vial=()=>{const g=S.group({}),bub=S.group({x:0,y:0});
   g.add(S.paper(G.rrect(-134,-37,268,74,15),{color:'#e9bb55',to:'#8b5614',lift:14,thick:6,edge:'#4f2f0a',plies:0,rough:.2,res:3,paint:c=>{c.fillStyle=lin(c,0,-37,0,37,[[0,'#fff0bd'],[.16,'#f0c662'],[.5,'#d39a34'],[.86,'#99641a'],[1,'#5f390b']]);c.fillRect(-140,-40,280,80);M.foil(c,-134,-37,268,74,{angle:-16,a:.3});for(const x of[-119,119])M.cut(c,G.ellipse(x,0,7),{color:'#fff0bd',to:'#8b5614',lift:2,rough:0,paint:q=>{q.fillStyle='rgba(60,30,4,.8)';q.fillRect(x-6,-1.1,12,2.2)}});
     M.hole(c,G.rrect(-102,-22,204,44,21),{color:'#c6dc5a',to:'#7da23a',depth:6,rough:0});c.save();trace(c,G.rrect(-102,-22,204,44,21));c.clip();c.fillStyle=lin(c,0,-22,0,22,[[0,'#7f9f31'],[.24,'#d9ee7c'],[.55,'#b6d152'],[1,'#5d7d25']]);c.fillRect(-104,-24,208,48);c.fillStyle='rgba(255,255,255,.30)';c.fillRect(-96,-15,192,4);c.restore()}}));
   bub.add(S.paper(G.rrect(-29,-13.5,58,27,13.5),{color:'#f6ffd8',to:'#d3ea8a',lift:3,thick:0,plies:0,rough:0,res:3,rim:1,paint:c=>{c.fillStyle=lin(c,0,-14,0,14,[[0,'#ffffff'],[.45,'#eefac0'],[1,'#a9c85a']]);c.fillRect(-32,-16,64,32);c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(-12,-6,10,3.2,0,0,7);c.fill()}}));
   g.add(bub,S.dyn(c=>{for(const x of[-61,61]){c.fillStyle='rgba(30,42,8,.92)';c.fillRect(x-1.7,-21,3.4,42);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(x+1.8,-21,1,42)}c.fillStyle=lin(c,0,-22,0,22,[[0,'rgba(255,255,255,.45)'],[.3,'rgba(255,255,255,.05)'],[.75,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,.18)']]);c.beginPath();c.roundRect(-102,-22,204,44,21);c.fill()}));g.bub=bub;return g};
 const vi=vial();stk.add(vi);vi.set(-9,{a:0}).set(t5+.5,{a:1});
 const layAt=(l,r)=>{const hl=l*PPC,hr=r*PPC,a=Math.atan((hr-hl)/556),up=hr>hl,cx=up?650:430,cy=PT-(up?hr:hl),y=cy+(cx-540)*Math.tan(a)*1-21/Math.cos(a);return{y:y,rot:-a*180/Math.PI}};
 const p5=layAt(80,78),land=alm-.02;
 stk.to(t5-.05,{y:HI+18},.3,'io').to(land-.34,{rot:1.6},.2,'io').to(land-.14,{y:p5.y},.14,'in').to(land,{rot:p5.rot},.6,'spring');S.sfx(land,'thud',.7);
 sgH.to(t5-.12,{y:HI+20,sy:.3},.22,'in').hide(t5+.10);
 vi.bub.to(land-.3,{x:24},.25,'io').to(land,{x:-26},.24,'io').to(land+.24,{x:12},.24,'io').to(land+.48,{x:-9},.28,'io').to(land+.76,{x:-5},.3,'io');
 S.cam.to(t5-.1,{x:0,y:0,s:1},.6,'io').to(t0s+.4,{s:1.03,y:-8},1.6,'io').to(land-.25,{y:13,s:1.045},.9,'io');

 // ================================================================== b6  indirect, then one cohort
 S.headline('b6',{sub:'Separate studies, then one cohort'});
 const ind=at('b6','indirect'),coh=at('b6','premolar'),led=at('b6','implants'),shr=at('b6','just'),sig=at('b6','short');
 S.cam.to(ind-.4,{x:0,y:0,s:1},.5,'io');
 const part=(q,d,X)=>q.to(ind,{x:X+d*52,rot:d*1.5},.5,'back');
 part(TBL[0],-1,540);part(TBL[1],1,540);part(twL,-1,262);part(twR,1,818);S.sfx(ind,'tear',.9);S.sfx(ind+.06,'thud',.6);
 stk.to(ind,{y:p5.y+13,rot:3.4},.22,'out').to(ind+.22,{rot:-1.4},.3,'io');vi.bub.to(ind,{x:-29},.24,'out').to(ind+.24,{x:26},.3,'io');
 stk.to(coh-.5,{y:690,rot:0},.42,'io');vi.bub.to(coh-.5,{x:0},.5,'io');
 for(const[q,X]of[[TBL[0],540],[TBL[1],540],[twL,262],[twR,818]])q.to(coh-.10,{x:X,rot:0},.22,'in');S.sfx(coh+.12,'thud',.9);
 const clasp=S.group({x:540,y:PT+51,order:36.2});clasp.add(tab('One cohort',560));TBL.forEach((g,i)=>g.nm.to(coh-.12,{y:300,rot:i?30:-30},.4,'in').hide(coh+.3));
 clasp.show(coh+.10).from(coh+.10,{s:1.7,a:0},.2,'in');
 // new belly bands: same two towers, now from the same patients
 const nb=(g,num,lab,o,t)=>{const old=g.p.b,b=band(num,lab,{...o,s:112});g.add(b);old.to(t-.16,{sy:.04},.16,'in').hide(t);b.show(t).set(-9,{sy:.04}).to(t,{sy:1},.3,'back');S.sfx(t,'flip',.5)};
 nb(twL,'80.5%','Retreated',GO,coh+.42);
 twL.p.body.to(coh+.42,{wipe:1},.3,'out');twL.p.tp.to(coh+.42,{y:-80.5*PPC},.3,'out');
 for(const g of[twL,twR])g.p.rbs.forEach((q,k)=>q.to(coh+.10+k*.025,{s:0},.16,'in').hide(coh+.5));   // the markers of separate studies go
 // the old implant number belongs to the other studies, so its band and its pages leave before the new count comes in
 const RES0=7;twR.p.b.to(coh+.06,{x:470,rot:16},.38,'in').hide(coh+.5);S.sfx(coh+.08,'snip',.5);S.sfx(coh+.2,'whoosh',.5);
 twR.p.body.to(coh+.14,{wipe:.097},.36,'io');twR.p.tp.to(coh+.14,{y:-RES0*PPC},.36,'io');
 for(let i=0;i<6;i++){const t=coh+.12+i*.05,q=pg(i+40,0),rr=rng(i+61);q.o.order=35.6;q.set(-9,{x:800+(rr()-.5)*120,y:PT-(76-i*11)*PPC,rot:(rr()-.5)*16,s:1.5,sy:.35});q.show(t).to(t,{x:1290,y:`-=${70+rr()*150}`,rot:40+rr()*80,sy:1},.42,'in').hide(t+.44)}
 const gr=led-.24,GD=.6,hAt=t=>RES0+(93.9-RES0)*clamp((t-gr)/GD);
 {const g=twR,b=band('93.9%','Implant',{...ST,s:112}),t=gr+.40;g.add(b);b.show(t).from(t,{sx:1.5,sy:.5,a:0},.26,'back');S.sfx(t+.05,'thud',.6)}
 twR.p.body.to(gr,{wipe:1},GD,'lin');twR.p.tp.to(gr,{y:-93.9*PPC},GD,'lin');
 for(let i=0;i<9;i++){const t=gr-.30+i*.07,q=pg(i+20,0),rr=rng(i+40);q.o.order=35.6;q.set(-9,{x:818+(rr()-.5)*300,y:500,rot:(rr()-.5)*60,s:1.1});q.show(t).to(t,{x:818,rot:(rr()-.5)*8},.34,'io').to(t,{y:PT-hAt(t+.34)*PPC-8},.34,'in').to(t+.18,{sy:.1,s:1.8},.16,'in').hide(t+.38);S.sfx(t+.34,'tick',.25)}
 const p6=layAt(80.5,93.9),ld=at('b6','led');
 stk.to(ld-.12,{y:p6.y},.16,'in').to(ld-.06,{rot:p6.rot},.5,'spring');S.sfx(ld+.04,'thud',.7);
 vi.bub.to(ld-.1,{x:-8},.12,'out').to(ld+.1,{x:12},.5,'io').to(shr,{x:28.6},.55,'expo').to(shr+.6,{x:27.4},.3,'io').to(shr+.95,{x:28.6},.3,'io');
 S.cam.to(shr-.34,{x:10,y:p6.y-960+64,s:2.5},.62,'io');
 const nsg=S.group({x:540,y:p6.y+104,order:36.4});{const a=plate('Not significant',{size:22,h:38,clips:false});nsg.add(a)}nsg.show(sig).from(sig,{y:'+=30',a:0},.3,'back');S.sfx(sig,'tap',.6);
 const pv=S.text('p = 0.057',{size:42,x:540,y:p6.y+141,order:36.4,color:'#fffaf0',lift:8,thick:3,edge:'#5b431c',res:3});pv.show(at('b6','significance')-.12).from(at('b6','significance')-.12,{y:'+=26',a:0},.28,'back');

 // ================================================================== b7  the drawer of lost teeth
 S.headline('b7',{sub:'10 retreated premolars lost in 8 years'});
 const t7=S.B.b7.t0-.42,frac=at('b7','fractured'),most=at('b7','most'),ret=at('b7','returning'),les7=at('b7','lesion'),one=at('b7','one');
 const DR=S.group({x:0,y:0,order:40});
 const CW=196,CHH=i=>i<5?246:300,CX=i=>540+(i%5-2)*207,CY=i=>i<5?763:1046;
 const tray=S.paper(G.rect(-120,560,1320,900),{color:'#8a5528',to:'#4a2a12',lift:40,thick:16,edge:'#241307',plies:0,rich:false,rough:.6,res:1.3,paint:c=>{
   c.fillStyle=lin(c,0,560,0,1460,[[0,'#9c6433'],[.5,'#7d4c24'],[1,'#3f230f']]);c.fillRect(-120,560,1320,900);const r=rng(9),A=[];for(let i=0;i<120;i++){const y=560+i*7.6;const p=[];for(let x=-120;x<=1200;x+=44)p.push([x,y+Math.sin(x/140+i*.9)*4+(r()-.5)*2]);A.push(p)}M.lines(c,A,{color:'#2c170a',w:1.3,a:.3,emboss:.45});
   for(let i=0;i<10;i++){const x=CX(i),y=CY(i),H_=CHH(i),sh=G.rrect(x-CW/2,y-H_/2,CW,H_,12);M.hole(c,sh,{color:'#6a2130',to:'#3a0f1b',depth:17,rough:.4,lip:'rgba(255,226,170,.55)',paint:q=>{q.fillStyle=rad(q,x-30,y-50,210,[[0,'rgba(222,110,120,.42)'],[.6,'rgba(150,40,60,.08)'],[1,'rgba(20,0,8,.4)']]);q.fillRect(x-CW/2,y-H_/2,CW,H_);const u=rng(i+4);for(let k=0;k<340;k++){q.fillStyle=u()>.5?'rgba(255,190,190,.10)':'rgba(20,0,6,.16)';q.fillRect(x-CW/2+u()*CW,y-H_/2+u()*H_,1.4,3+u()*3)}}})}
   // the front of the drawer
   c.fillStyle='rgba(20,8,2,.55)';c.fillRect(-120,1198,1320,8);c.fillStyle=lin(c,0,1206,0,1460,[[0,'#b67a3e'],[.12,'#8f5a2a'],[1,'#3a1f0c']]);c.fillRect(-120,1206,1320,260);const Bn=[];for(let i=0;i<30;i++){const y=1212+i*8,p=[];for(let x=-120;x<=1200;x+=44)p.push([x,y+Math.sin(x/110+i*.8)*3+(r()-.5)*2]);Bn.push(p)}M.lines(c,Bn,{color:'#2c170a',w:1.3,a:.34,emboss:.5});c.fillStyle='rgba(255,226,170,.6)';c.fillRect(-120,1206,1320,2.4)}});
 DR.add(tray);
 // an extracted premolar seen from outside, cut in two along a jagged line
 const OUT=px(PM)[0],JAG=[[2,-270],[-8,-214],[9,-160],[-6,-104],[8,-48],[-7,14],[7,78],[-8,140],[5,204],[-6,262],[0,338]];
 const nearest=(P,[x,y])=>P.reduce((m,p,i)=>{const d=(p[0]-x)**2+(p[1]-y)**2;return d<m[0]?[d,i]:m},[1e9,0])[1];
 const iTop=nearest(OUT,JAG[0]),iTip=nearest(OUT,JAG[10]),ring_=(a,b)=>{const o=[];for(let i=a;;i=(i+1)%OUT.length){o.push(OUT[i]);if(i===b)break}return o};
 const cA=ring_(iTop,iTip),cB=ring_(iTip,iTop),avgx=p=>p.reduce((s,q)=>s+q[0],0)/p.length;
 const chR=avgx(cA)>avgx(cB)?cA:[...cB].reverse(),chL=avgx(cA)>avgx(cB)?[...cB]:[...cA].reverse();   // chR runs top to tip, chL tip to top
 const HR=[[...chR,...JAG.slice(1,10).reverse()]],HL=[[...chL,...JAG.slice(1,10)]];
 const outside=(sd,o={})=>c=>{const r=rng(sd),w=(r()-.5)*.3;
   c.fillStyle=lin(c,-90,0,90,0,[[0,mix('#f0d7a6','#d9b984',r())],[.5,mix('#d9b27a','#b98a50',r()*.7)],[1,'#8f6638']]);c.fillRect(-160,-340,320,700);
   {const A=[];for(let i=0;i<46;i++){const y=-50+i*8.4,p=[];for(let x=-95;x<=95;x+=19)p.push([x,y+8*(1-(x/95)**2)+(r()-.5)*3]);A.push(p)}M.lines(c,A,{color:'#7a5226',w:1.2,a:.26,emboss:.6})}
   // tags of ligament still on the root
   for(let i=0;i<13;i++){const y=60+r()*250,x=(r()-.5)*150*(1-y/420);c.fillStyle=`rgba(${r()>.5?'150,92,56':'206,140,104'},${.10+r()*.16})`;c.beginPath();c.ellipse(x,y,2+r()*5,5+r()*14,(r()-.5)*.6,0,7);c.fill()}
   if(o.calculus)for(let i=0;i<30;i++){const x=(r()-.5)*150,y=-34+r()*86;M.cut(c,G.blob(x,y,6+r()*9,5+r()*7,{seed:i+2,amp:.35}),{color:mix('#6d5a34','#3d321c',r()),to:'#2c2412',lift:3,rough:.6})}
   const cr=[['M-90 -40 C-60 -74 -34 -84 0 -84 C34 -84 60 -74 90 -40 L150 -60 L150 -340 L-150 -340 L-150 -60Z']];M.cut(c,px(cr[0][0]),{color:mix('#fffaf0','#f0e2c2',r()*.8),to:mix('#dcc596','#c9a86c',r()),lift:5,rough:.7,paint:q=>{q.fillStyle=lin(q,-120,0,120,0,[[0,'rgba(255,255,255,.55)'],[.3,'rgba(255,255,255,0)'],[.7,'rgba(90,50,14,0)'],[1,'rgba(90,50,14,.34)']]);q.fillRect(-140,-330,280,300);for(const x of[-56,4,60]){q.fillStyle=rad(q,x,-180,60,[[0,'rgba(255,255,255,.5)'],[1,'rgba(255,255,255,0)']]);q.save();q.translate(x,-180);q.scale(.6,1.7);q.translate(-x,180);q.fillRect(x-70,-250,140,140);q.restore()}
     M.cut(q,G.blob(4,-258,44+r()*14,30+r()*10,{seed:sd,amp:.14}),{color:'#c9d6e6',to:'#7f93b0',lift:4,rough:.4,paint:z=>M.foil(z,-60,-300,130,90,{angle:-20,a:.4})})}});
   c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(-97,-204,7,42,.1,0,7);c.fill()};
 const jagEdge=c=>{M.lines(c,[JAG],{color:'#3a1d0c',w:11,a:.9});M.lines(c,[JAG],{color:'#f7e6c0',w:5,a:.95})};
 const S7=.372,TEETH=[],LAB=(txt,x,y)=>{const w=measure(txt,31,700)+26,q=S.paper(G.rrect(-w/2,-21,w,42,6),{x,y,color:'#fbf2dc',to:'#e2cd9d',lift:7,thick:2,plies:0,rough:.4,res:2.2,paint:c=>{c.font=font(31,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#26315a';c.fillText(txt,0,11)}});return q};
 for(let i=0;i<10;i++){const r=rng(i*11+5),g=S.group({x:CX(i)+(r()-.5)*8,y:CY(i)-4+(r()-.5)*6-(i>7?34:0),rot:(r()-.5)*(i>7?5:13),s:S7*(i<5?.93:i>7?.88:1.02)*(.96+r()*.06)}),mir=i%3===1?-1:1;g.set(-9,{sx:mir*(.94+r()*.12),sy:.96+r()*.08});
  const whole=S.paper(PM,{color:'enamel',lift:26,thick:9,edge:'#6d4a22',plies:0,rich:false,res:1.5,rough:.8,seed:i+4,px:0,py:0,paint:outside(i+3,{calculus:i===9})});
  if(i<8){const gp=S.paper('M-17 -240 C-20 -256 -10 -264 0 -263 C11 -264 20 -255 17 -240 C18 -110 13 50 8 186 C6 234 4 268 0 276 C-4 268 -7 234 -9 186 C-15 50 -19 -110 -17 -240Z',{color:'#ff9f7c',to:'#d65f3e',lift:9,thick:5,edge:'#8f3420',plies:0,rough:.25,rich:false,res:1.8,paint:c=>{c.fillStyle=lin(c,-19,0,18,0,[[0,'#ffc4a4'],[.34,'#ff9a76'],[.7,'#e9704c'],[1,'#a83d25']]);c.fillRect(-30,-270,60,556);c.fillStyle='rgba(255,240,226,.72)';c.beginPath();c.moveTo(-10,-236);c.quadraticCurveTo(-5,-238,-4,-226);c.quadraticCurveTo(-3,-40,-3,176);c.quadraticCurveTo(-8,-40,-10,-236);c.fill();c.fillStyle='rgba(150,50,28,.35)';c.beginPath();c.ellipse(0,-250,15,5,0,0,7);c.fill()}}),
    L=S.paper(HL,{color:'enamel',lift:24,thick:9,edge:'#c79a5c',plies:0,rich:false,res:1.5,rough:.5,seed:i+4,px:0,py:300,paint:c=>{outside(i+3)(c);jagEdge(c)}}),R=S.paper(HR,{color:'enamel',lift:24,thick:9,edge:'#c79a5c',plies:0,rich:false,res:1.5,rough:.5,seed:i+4,px:0,py:300,paint:c=>{outside(i+3)(c);jagEdge(c)}});
    const k7=[1,2,0,3,4,5,6,7][i],t=k7?frac-.10+(k7-1)*.088:most+.10;whole.hide(t);for(const q of[gp,L,R])q.show(t);const w=15+r()*9,a=4+r()*3.2;L.to(t,{x:-w,rot:-a,y:-4},k7?.5:.6,'spring');R.to(t,{x:w,rot:a,y:3},k7?.5:.6,'spring');g.add(gp,L,R,whole);S.sfx(t,k7%2?'snip':'tear',k7?.55:1);
    for(let k=0;k<(k7?3:8);k++){const u=rng(i*9+k),q=S.paper(G.blob(0,0,8+u()*10,6+u()*9,{seed:k+i,amp:.45}),{color:k%2?'#f3e3bd':'#d6b17a',lift:10,thick:3,plies:0,x:(u()-.5)*30,y:-200+u()*420});q.show(t).to(t,{x:`+=${(u()-.5)*330}`,y:`+=${(u()-.5)*220}`,rot:u()*400},.5,'out').to(t+.5,{a:0},.3,'lin').hide(t+.85);g.add(q)}}
  else if(i===8){const le=S.group({y:328});le.add(S.paper(G.blob(0,6,140,112,{seed:5,amp:.13}),{color:'#fff0d2',to:'#efd2a4',lift:12,thick:4,plies:0,rough:1.2,res:1.6}));[[122,'#d23a3e','#96232a'],[92,'#ec655d','#c43f40'],[60,'#ffbfa6','#f07a6e']].forEach(([w,a,b],k)=>le.add(S.paper(G.blob(k*3,6+k*5,w,w*.78,{seed:5+k,amp:.14}),{color:a,to:b,lift:9-k*2,thick:4,plies:0,rough:1.2,res:1.6,paint:c=>{for(let j=0;j<4;j++)M.vessels(c,{from:[Math.cos(j*1.6)*w,6+Math.sin(j*1.6)*w*.78],dir:j*92+180,len:w*.8,w:4,depth:2,seed:j+k*5,color:'#7d161c',a:.75})}})));le.show(ret+.02).from(ret+.02,{s:0},.6,'back');le.to(les7,{s:1.16},.12,'out').to(les7+.12,{s:1},.5,'spring');g.add(le,whole);S.sfx(ret+.05,'pop',.7)}
  else g.add(whole);
  TEETH.push(g);DR.add(g)}
 const lb1=LAB('Lesion',CX(8),CY(8)+127),lb2=LAB('Periodontal',CX(9),CY(9)+127);lb1.show(les7-.02).from(les7-.02,{y:'+=26',a:0},.3,'back');lb2.show(one+.05).from(one+.05,{y:'+=26',a:0},.3,'back');DR.add(lb1,lb2);
 // brass holder with a card that turns over
 const HO=S.group({x:540,y:1265});const holder=S.paper(G.rrect(-352,-60,704,120,16),{color:'#f0c662',to:'#8b5614',lift:18,thick:9,edge:'#4f2f0a',plies:0,rough:.3,res:2,paint:c=>{M.foil(c,-352,-60,704,120,{angle:-12,a:.3});M.lines(c,[[[-340,-48],[340,-48],[340,48],[-340,48],[-340,-48]]],{color:'#5f390b',w:2,a:.6,emboss:.8});for(const x of[-326,326])M.cut(c,G.ellipse(x,0,8),{color:'#fff0bd',to:'#8b5614',lift:2,rough:0});M.hole(c,G.rrect(-306,-46,612,92,8),{color:'#2a1408',depth:6,rough:.2})}});
 const card=(big,small,ink)=>S.paper(G.rrect(-302,-42,604,84,5),{color:'#fdf6e4',to:'#ecdcb4',lift:3,thick:1,plies:0,rough:.3,res:2,paint:c=>{c.textBaseline='alphabetic';c.font=font(98,700);const a=measure(big,98,700),b=measure(small,56,700),g=22,x=-(a+b+g)/2;c.textAlign='left';c.fillStyle=ink;c.fillText(big,x,35);c.font=font(56,700);c.fillStyle='#26315a';c.fillText(small,x+a+g,34)}});
 const cd0=card('10','teeth lost','#26315a'),cd1=card('8 of 10','fractured','#a5281f');HO.add(holder,cd0,cd1);cd0.to(frac+.36,{sy:.03},.12,'in').hide(frac+.48);cd1.show(frac+.48).set(-9,{sy:.03}).to(frac+.48,{sy:1},.32,'back');S.sfx(frac+.48,'flip',.8);DR.add(HO);HO.to(ret-.2,{y:'+=150'},.42,'io').to(at('b7','only')-.12,{y:'-=150'},.5,'io');
 DR.show(t7).from(t7,{y:-1100},.56,'out');S.sfx(t7,'slide',.9);S.sfx(t7+.5,'thud',.6);
 S.cam.to(t7-.06,{x:0,y:-15,s:.978},.56,'io').to(at('b7','teeth')+.1,{x:0,y:CY(2)-960-24,s:2.2},.8,'io').to(most+.44,{x:0,y:-15,s:.978},.6,'io').to(ret-.22,{x:CX(8)-540+18,y:CY(8)-960+5,s:1.9},.56,'io').to(at('b7','only')-.14,{x:0,y:-15,s:.978},.56,'io');

 // what is covered goes dark
 const gone=(t,L)=>L.flat().forEach(q=>{q.t1=Math.min(q.t1,t)});
 const arena=[sky,far,wall,track,...bm,...up];
 gone(t5+.8,[T1,I1,glT,glI,shL,shR,...L3,...R3,hLb]);arena.forEach(q=>q.set(t5+.8,{a:0}));
 gone(t7+.62,[archive,lamps,TBL,twL,twR,stk,clasp,nsg,pv]);

 // ================================================================== b8  what is left of the tooth, from above
 S.headline('b8',{sub:'European guideline: expert consensus'});
 const t8=S.B.b8.t0-.30,rest=at('b8','restorable'),ifso=at('b8','If'),eur=at('b8','European'),fav=at('b8','favors'),rct=at('b8','root'),ovr=at('b8','over'),ext=at('b8','extraction');
 DR.to(t8,{y:-1180},.52,'in').hide(t8+.54);S.sfx(t8,'slide',.8);S.cam.to(t8-.05,{x:0,y:0,s:1.06},.5,'io');
 const QX=540,QY=1046,dg=Math.PI/180,hn=noise1(77),VT=.72,VZ=.70;
 const HP=[[-32,78],[0,50],[24,38],[50,30],[74,40],[92,66],[112,92],[134,106],[158,100],[184,88],[208,102],[230,138],[250,188],[263,224],[271,232],[280,220],[295,178],[312,140],[324,126],[329,90],[344,64],[360,50],[384,38]];
 const lk=a=>{a=((a%360)+360)%360;for(let i=1;i<HP.length-2;i++)if(a<=HP[i+1][0]){const u=(a-HP[i][0])/(HP[i+1][0]-HP[i][0]),[p,q,r,w]=[HP[i-1][1],HP[i][1],HP[i+1][1],HP[i+2][1]];return .5*(2*q+(r-p)*u+(2*p-5*q+4*r-w)*u*u+(3*q-p-3*r+w)*u*u*u)}return 50};
 const rough8=a=>{const q=((a%360)+360)%360,k=q<128||q>322?1:.28;return k*(6*hn(a/5)+5*hn(a/2.3+9))},ht=a=>lk(a)+rough8(a),hi_=a=>ht(a)*lerp(.97,.60,Math.exp(-(((((a%360)+360)%360-268)/62)**2))),
  sq=a=>1+.035*Math.cos(2*a*dg)-.02*Math.cos(4*a*dg),
  P8=(a,r,z)=>[r*sq(a)*Math.cos(a*dg),r*VT*sq(a)*Math.sin(a*dg)-z*VZ],arcP=(a0,a1,r,z,n=80)=>[...Array(n+1)].map((_,i)=>{const a=lerp(a0,a1,i/n);return P8(a,typeof r==='function'?r(a):r,typeof z==='function'?z(a):z)});
 const ST8=S.group({x:QX,y:QY,s:1.08,order:24});
 // rubber dam: one taut blue sheet, puckered round the neck
 const dam=S.paper(G.rect(-260,480,1600,1200),{color:'#2f63bd',to:'#173a86',lift:0,thick:0,rim:0,shadow:0,plies:0,rich:false,rough:0,res:1.2,order:22,paint:c=>{
   c.fillStyle=rad(c,QX-120,QY-160,900,[[0,'#4f86dc'],[.4,'#2f62bb'],[.75,'#1d4591'],[1,'#122d66']]);c.fillRect(-260,480,1600,1200);
   const r=rng(8),A=[],Bn=[];for(let i=0;i<64;i++){const a=i/64*360+(r()-.5)*4,R0=262+r()*20,R1=470+r()*420,p=[];for(let k=0;k<=8;k++){const u=k/8,q=P8(a+Math.sin(u*3+i)*2.2,lerp(R0,R1,u),0);p.push([QX+q[0],QY+q[1]*1.05])}(i%2?A:Bn).push(p)}M.lines(c,A,{color:'#0c2358',w:7,a:.30,taper:true});M.lines(c,A.map(p=>p.map(([x,y])=>[x+4,y+3])),{color:'#a9caff',w:4,a:.26,taper:true});M.lines(c,Bn,{color:'#0c2358',w:3,a:.3,taper:true});
   for(const[R,k,t]of[[360,'#3a70cc','#23509f'],[318,'#477fd9','#295aae'],[284,'#5f97ea','#3267bf']])M.cut(c,[arcP(0,360,R,0,96).map(([x,y])=>[QX+x,QY+y*1.03])],{color:k,to:t,lift:7,rough:1.4,rim:.8});
   M.hole(c,[arcP(0,360,252,0,96).map(([x,y])=>[QX+x,QY+y])],{color:'#0c1f4c',to:'#081230',depth:10,rough:.6});
   for(let i=0;i<900;i++){c.fillStyle=r()>.5?'rgba(255,255,255,.05)':'rgba(4,14,44,.09)';c.fillRect(-260+r()*1600,480+r()*1200,2+r()*3,1.4)}}});
 // the neighbours come through the dam at both edges of the frame, close and in shadow
 const side8=d=>{const g=S.group({x:540+d*618,y:QY-34,z:50,order:39}),O=G.blob(0,0,232,214,{seed:d>0?4:7,amp:.07}),T=G.blob(-d*10,-46,170,132,{seed:d>0?9:12,amp:.09});
  g.add(S.paper(G.blob(0,34,268,232,{seed:5,amp:.05}),{color:'#3c74cf',to:'#153a86',lift:20,thick:6,edge:'#0a1f52',plies:0,rough:1.2,res:1}),S.paper(O,{color:'#e9dcc0',to:'#7f7566',lift:24,thick:12,edge:'#4a4236',plies:0,rough:.8,res:1.2,paint:c=>{c.fillStyle=lin(c,-230,-200,230,220,[[0,'#fbf1dc'],[.5,'#cdbd9d'],[1,'#6d6352']]);c.fillRect(-260,-260,520,520);
    M.cut(c,T,{color:'#fffaf0',to:'#bcae92',lift:6,rough:1,paint:q=>{for(const[x,y,R]of[[-84,-104,92],[72,-108,96],[-78,18,90],[80,14,94]]){q.fillStyle=rad(q,x-d*10,y,R,[[0,'rgba(255,255,255,.75)'],[1,'rgba(140,116,78,.30)']]);q.beginPath();q.ellipse(x-d*10,y,R,R*.74,0,0,7);q.fill()}M.lines(q,[spl([[-150,-44],[-70,-34],[0,-48],[70,-36],[150,-46]]),spl([[-14,-170],[2,-100],[-6,-46],[4,20],[-8,80]]),spl([[-70,-36],[-104,-10]]),spl([[70,-36],[108,-66]])],{color:'#6d5230',w:8,a:.6,taper:true,emboss:.8})}});
    fillIn(c,O,()=>{c.fillStyle=lin(c,-d*230,0,d*180,0,[[0,'rgba(120,84,40,.04)'],[.4,'rgba(70,52,60,.20)'],[1,'rgba(10,16,52,.80)']]);c.fillRect(-260,-260,520,520)});c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(-d*196,-70,9,50,d*.12,0,7);c.fill()}}));return g.sway({x:3,y:4,period:6,phase:d*.2})};
 const nb8=[side8(-1),side8(1)];
 const RO=236,RI=142,EN=208,W0=242;
 const wall8=S.paper([[...arcP(-16,196,W0,0),...arcP(196,-16,RO,ht,140)]],{color:'#ecc98c',to:'#a5733a',lift:18,thick:4,edge:'#6d4520',plies:0,rough:.7,res:2,rich:false,paint:c=>{c.fillStyle=lin(c,-W0,0,W0,0,[[0,'#eccb90'],[.2,'#fbe3b2'],[.42,'#e9c384'],[.7,'#c18a48'],[1,'#74481f']]);c.fillRect(-270,-260,540,480);const r=rng(3),A=[];for(let i=0;i<120;i++){const a=-16+212*i/120,q=P8(a,W0,0),w=P8(a,RO,ht(a));A.push([q,[lerp(q[0],w[0],.5)+(r()-.5)*4,lerp(q[1],w[1],.5)],w])}M.lines(c,A,{color:'#7a4a1c',w:1.2,a:.26,emboss:.6});
   // enamel still standing on the left, broken off towards the right
   const lo=a=>Math.max(8,ht(a)-(26+58*clamp((a-96)/60)))+6*hn(a/6),en=[[...arcP(92,196,W0-1,lo),...arcP(196,92,RO+1,a=>ht(a)+2)]];M.cut(c,en,{color:'#ffffff',to:'#e2d3b2',lift:6,rough:.9,rim:1,paint:q=>{q.fillStyle=lin(q,-W0,0,40,0,[[0,'#f3ead6'],[.35,'#ffffff'],[1,'#dccba6']]);q.fillRect(-270,-260,540,480);const B_=[];for(let i=0;i<10;i++)B_.push(arcP(92,196,W0-1,a=>lerp(lo(a),ht(a),i/10),30));M.lines(q,B_,{color:'#a98a58',w:1,a:.28});q.fillStyle='rgba(255,255,255,.8)';q.beginPath();q.ellipse(-150,24,10,34,-.5,0,7);q.fill()}});
   for(const[a,z,R,k]of[[30,18,104,.72],[52,10,80,.7],[72,22,60,.5]]){const q=P8(a,W0,z);c.fillStyle=rad(c,q[0],q[1],R,[[0,`rgba(64,28,8,${k})`],[1,'rgba(64,28,8,0)']]);c.fillRect(q[0]-R,q[1]-R,R*2,R*2)}
   c.fillStyle=lin(c,0,90,0,180,[[0,'rgba(20,30,80,0)'],[1,'rgba(16,30,90,.46)']]);c.fillRect(-270,60,540,140)}});
 const in8=S.paper([arcP(0,360,RI+8,a=>hi_(a),120)],{color:'#d8ab6a',to:'#7c4f24',lift:0,thick:0,rim:0,shadow:0,plies:0,rough:0,res:2,rich:false,paint:c=>{c.fillStyle=lin(c,0,-240,0,90,[[0,'#f7dca6'],[.45,'#d8a761'],[1,'#7a4720']]);c.fillRect(-260,-340,520,520);const A=[];for(let i=0;i<70;i++){const a=180+180*i/70;A.push([P8(a,RI+4,hi_(a)*.95),P8(a,RI-14,14)])}M.lines(c,A,{color:'#7a4a1c',w:1.2,a:.3,emboss:.6});
   M.plies(c,[arcP(0,360,RI-2,30,90)],{n:3,step:11,color:'#e0b472',to:'#a06a34',lift:5});M.cut(c,[arcP(0,360,RI-34,10,90)],{color:'#c28a4a',to:'#87552a',lift:0,rough:.6,paint:q=>{const Z=[];for(let i=0;i<40;i++){const a=i*9;Z.push([P8(a,20,8),P8(a,RI-34,10)])}M.lines(q,Z,{color:'#5f3816',w:1.1,a:.3})}});
   M.hole(c,[arcP(0,360,RI-40,6,90)],{color:'#a56f38',to:'#6d4320',depth:9,rough:.6});
   const oc=(y,rx,ry)=>G.ellipse(0,y,rx,ry,48);M.hole(c,G.rrect(-9,-34,18,60,9),{color:'#5b3315',to:'#3a1d0c',depth:5,rough:.4});M.hole(c,oc(-38,37,26),{color:'#3a1d0c',depth:7,rough:.4});M.hole(c,oc(32,41,29),{color:'#3a1d0c',depth:7,rough:.4});
   for(const[y,rx,ry]of[[-37,30,20],[33,34,23]])M.cut(c,oc(y,rx,ry),{color:'#ffab5e',to:'#d9692a',lift:4,rough:.4,paint:q=>{q.fillStyle='rgba(255,244,222,.75)';q.beginPath();q.ellipse(-10,y-8,11,4.6,-.25,0,7);q.fill();q.strokeStyle='rgba(120,40,6,.4)';q.lineWidth=2;q.beginPath();q.ellipse(0,y,rx*.6,ry*.6,0,0,7);q.stroke()}})}});
 const top8=S.paper([arcP(0,360,RO,ht,170),arcP(0,360,RI,hi_,130)],{color:'#f3cf8c',to:'#cf9850',lift:11,thick:6,edge:'#8f5e2c',plies:0,rough:1.1,res:2,rich:false,paint:c=>{c.fillStyle=lin(c,-230,-260,230,150,[[0,'#ffe6b0'],[.45,'#f0c982'],[1,'#b67d3c']]);c.fillRect(-270,-360,540,560);const r=rng(6),A=[],R_=[];for(let i=0;i<170;i++){const a=i/170*360;A.push([P8(a,RI,hi_(a)),P8(a+2,(RI+RO)/2,(ht(a)+hi_(a))/2+(r()-.5)*4),P8(a,RO,ht(a))])}M.lines(c,A,{color:'#8a5520',w:1.3,a:.42,emboss:.7});for(let k=1;k<5;k++)R_.push(arcP(0,360,lerp(RI,RO,k/5),a=>lerp(hi_(a),ht(a),k/5),120));M.lines(c,R_,{color:'#a06a30',w:1.1,a:.3,emboss:.5});
   // stepped fracture where the wall broke away
   for(const[u0,u1,k,t]of[[.62,.95,'#ffe9b8','#e0b06a'],[.34,.60,'#e9bd76','#bf8646']]){const f=(a,u)=>P8(a,lerp(RI,RO,u),lerp(hi_(a),ht(a),u)),o=[],q=[];for(let a=-26;a<=112;a+=4){o.push(f(a,u1+.05*hn(a/7)));q.push(f(a,u0+.13*hn(a/6+4)))}M.cut(c,[[...o,...q.reverse()]],{color:k,to:t,lift:3,rough:1.2,a:.9})}
   // the white shell: enamel in cross-section, and the inner slope of the lingual cusp
   const eo=arcP(92,326,RO+2,ht,150),ei=arcP(326,92,a=>EN-4+5*hn(a/9)+4*hn(a/3.1),a=>lerp(hi_(a),ht(a),.70),150);
   M.lines(c,[arcP(92,326,EN-9,a=>lerp(hi_(a),ht(a),.62),120)],{color:'#8a5520',w:5,a:.5});
   M.cut(c,[[...eo,...ei]],{color:'#fffdf6',to:'#e6d8b8',lift:8,rough:.7,rim:1,paint:q=>{q.fillStyle=lin(q,-240,0,240,0,[[0,'rgba(255,255,255,.9)'],[.5,'rgba(255,255,255,.2)'],[1,'rgba(150,112,60,.42)']]);q.fillRect(-270,-380,540,580);for(const[u,al]of[[.80,.34],[.88,.28],[.95,.22]])M.lines(q,[arcP(94,324,lerp(EN,RO,u-.1),a=>lerp(hi_(a),ht(a),u),110)],{color:'#a98a58',w:1.2,a:al});const Z=[];for(let i=0;i<30;i++){const a=96+i*7.7;Z.push([P8(a,EN,lerp(hi_(a),ht(a),.72)),P8(a+1.2,RO,ht(a))])}M.lines(q,Z,{color:'#b79a68',w:1.1,a:.34});q.fillStyle=rad(q,-60,-300,90,[[0,'rgba(255,255,255,.95)'],[1,'rgba(255,255,255,0)']]);q.fillRect(-200,-400,340,260)}});
   // light on the inner slope of the cusp: one bright facet, one in shade, and the ridge between
   {const f=(a0,a1,k)=>{const o=[...arcP(a0,a1,EN-14,a=>lerp(hi_(a),ht(a),.6),30),...arcP(a1,a0,RI+6,hi_,30)];c.fillStyle=k;c.beginPath();o.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.fill()};f(206,270,'rgba(255,246,214,.34)');f(270,326,'rgba(110,62,18,.26)');M.lines(c,[spl([P8(270,EN-14,lerp(hi_(270),ht(270),.6)),P8(271,RI+36,lerp(hi_(270),ht(270),.3)),P8(268,RI+6,hi_(268))])],{color:'#7a4a1c',w:5,a:.5,taper:true,emboss:.9});
    M.lines(c,[spl([P8(236,EN-16,lerp(hi_(236),ht(236),.6)),P8(243,RI+30,hi_(243)*1.1),P8(250,RI+4,hi_(250))]),spl([P8(304,EN-16,lerp(hi_(304),ht(304),.6)),P8(298,RI+30,hi_(298)*1.1),P8(291,RI+4,hi_(291))])],{color:'#7a4a1c',w:4,a:.4,taper:true,emboss:.9})}
   // soft brown decay eating into the collapsed side
   for(const[a,r,R,sd]of[[18,206,62,3],[44,196,74,6],[72,206,54,8]]){const q=P8(a,r,ht(a));M.hole(c,G.blob(q[0],q[1],R*.62,R*.40,{seed:sd,amp:.30}),{color:'#7a451c',to:'#3f1f0c',depth:5,rough:1.6,lip:'rgba(255,226,170,.35)',paint:z=>{const u=rng(sd);for(let i=0;i<26;i++){z.fillStyle=u()>.5?'rgba(30,12,4,.35)':'rgba(200,130,60,.28)';z.beginPath();z.ellipse(q[0]+(u()-.5)*R*1.3,q[1]+(u()-.5)*R*.8,2+u()*7,1.5+u()*4,u()*3,0,7);z.fill()}}})}
   for(const[a,R,k]of[[36,128,.62],[60,96,.44]]){const q=P8(a,196,ht(a));c.fillStyle=rad(c,q[0],q[1],R,[[0,`rgba(62,26,6,${k})`],[.6,`rgba(90,44,14,${k*.45})`],[1,'rgba(90,44,14,0)']]);c.fillRect(q[0]-R,q[1]-R,R*2,R*2)}}});
 const cuff=S.paper([[...arcP(-12,192,280,-8),...arcP(192,-12,W0+1,7)]],{color:'#6fa4f2',to:'#3b70c8',lift:9,thick:4,edge:'#1b4088',plies:0,rough:1,res:1.6,rich:false,paint:c=>{const A=[];for(let i=0;i<60;i++){const a=-10+200*i/60;A.push([P8(a,W0+4,4),P8(a+1.5,278,-6)])}M.lines(c,A,{color:'#173c84',w:2,a:.34,emboss:.8})}});
 // floss tie: a white thread knotted at the front
 const floss=S.dyn(c=>{const p=arcP(-8,188,W0+2,13);c.lineCap='round';c.lineJoin='round';const L=(q,w,k)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();q.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.stroke()};L(p.map(([x,y])=>[x+1,y+5]),6,'rgba(10,26,70,.5)');L(p,6,'#f6fbff');L(p.map(([x,y])=>[x,y+1.6]),2,'#b4cbe8');});
 // the yardstick bends round what is left
 const band8=S.paper([[...arcP(-7,187,W0+5,14),...arcP(187,-7,W0+2,74)]],{color:'gold',to:'gold2',lift:13,thick:6,edge:'#6d420f',plies:0,rough:.3,res:2,rich:false,along:arcP(187,-7,W0+4,44,40),alongW:150,paint:c=>{c.fillStyle=lin(c,-W0,0,W0,0,[[0,'#c98f2c'],[.2,'#ffeeb4'],[.42,'#f3c659'],[.72,'#cf932b'],[1,'#7e4d12']]);c.fillRect(-280,-140,560,380);M.lines(c,[arcP(-7,187,W0+5,19),arcP(-7,187,W0+2.5,69)],{color:'#fff3c6',w:2.2,a:.7});for(let i=0;i<66;i++){const a=186-i*2.9,L=i%10===0?36:i%5===0?26:16,p=P8(a,W0+2.5,72),q=P8(a,W0+3,72-L);c.strokeStyle='rgba(58,28,4,.88)';c.lineWidth=3.4;c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke()}}});
 ST8.add(wall8,in8,top8,cuff,floss,band8);
 const all8=[dam,...nb8,ST8];all8.forEach(q=>q.show(t8-.02));
 const w8=rest-.34;band8.show(w8).set(-9,{reveal:0}).to(w8,{reveal:1},.42,'io');S.sfx(w8,'slide',.7);S.sfx(rest+.10,'snip',.9);
 const st8=S.group({x:-560,y:QY+(W0+4)*VT-31,order:25});st8.add(stick({}));st8.show(t8+.3).to(at('b8','first')-.1,{x:-150},.55,'out').to(w8-.02,{x:300},.3,'in').to(w8+.1,{a:0},.12,'lin').hide(w8+.24);
 const gB=S.glow({x:QX,y:QY+60,r:320,color:'gold',a:0,order:26}).to(rest+.06,{a:.7},.12,'out').to(rest+.2,{a:.12},.7,'io');
 ST8.to(rest+.08,{s:1.115},.08,'out').to(rest+.16,{s:1.08},.4,'spring');
 // if so: the crown that could stand on it, drawn in gold thread
 const cr8=(()=>{const foot=arcP(188,-8,W0+3,76,60),e=foot[60],R_=spl([e,[262,-116],[283,-168],[284,-226],[262,-284],[214,-332],[142,-360],[66,-388],[0,-406]]),L_=R_.map(([x,y])=>[-x,y]).reverse(),rim=spl([[-272,-262],[-236,-196],[-160,-166],[-78,-184],[0,-214],[78,-184],[160,-166],[236,-196],[272,-262]]),
   lines=[rim,spl([[-198,-276],[-120,-268],[-52,-280],[0,-274],[52,-280],[120,-268],[198,-276]]),spl([[0,-274],[-5,-250],[3,-232],[0,-214]]),spl([[0,-274],[6,-316],[-4,-364],[0,-405]]),spl([[-198,-276],[-222,-300],[-246,-303]]),spl([[-198,-276],[-212,-240],[-236,-222]]),spl([[198,-276],[222,-300],[246,-303]]),spl([[198,-276],[212,-240],[236,-222]])];
   return{foot,wall:[[...foot,...R_.slice(1),...L_.slice(1)]],up:[L_.slice().reverse(),R_],lines}})();
 const gh=S.dyn((c,t)=>{const k=E.io(clamp((t-ifso)/.72)),u=E.io(clamp((t-eur+.16)/.46));if(k<=0||u>=1)return;c.save();c.translate(0,-120);c.scale(1+.22*u,1+.22*u);c.translate(0,120);c.globalAlpha*=1-u;c.lineCap='round';c.lineJoin='round';
   const L=(p,w,s_)=>{if(p.length<2)return;c.strokeStyle=s_;c.lineWidth=w;c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.stroke()},cut=(p,f)=>p.slice(0,Math.max(0,Math.ceil(p.length*clamp(f))));
   // glassy body fills in behind the wire
   const f=clamp((k-.55)/.45);if(f>0){c.save();c.globalAlpha*=f;trace(c,cr8.wall);c.fillStyle=lin(c,-280,-420,240,80,[[0,'rgba(255,255,255,.46)'],[.35,'rgba(235,244,255,.20)'],[.7,'rgba(255,240,206,.12)'],[1,'rgba(255,220,150,.30)']]);c.fill();const o=[...cr8.lines[0],...spl([[272,-262],[214,-332],[142,-360],[66,-388],[0,-406],[-66,-388],[-142,-360],[-214,-332],[-272,-262]])];c.beginPath();o.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.fillStyle='rgba(255,255,255,.16)';c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-248,-160,8,48,.10,0,7);c.fill();c.restore()}
   const all=[[cr8.up[0],k*1.7,8],[cr8.up[1],k*1.7,8],[cr8.lines[0],(k-.35)*2.2,6.5],...cr8.lines.slice(1).map((p,i)=>[p,(k-.55-.03*i)*3,5])];
   for(const[p,f,w]of all)L(cut(p,f).map(([x,y])=>[x+3,y+7]),w,'rgba(4,14,50,.42)');for(const[p,f,w]of all){L(cut(p,f),w,'#d99a2e');L(cut(p,f).map(([x,y])=>[x-1,y-1.4]),w*.45,'#fff0b8')}c.restore()});
 ST8.add(gh);S.sfx(ifso+.05,'slide',.4);
 // twelve gold stars
 const star=R=>[[...Array(10)].map((_,i)=>{const a=-90+i*36,r=i%2?R*.40:R;return[r*Math.cos(a*dg),r*Math.sin(a*dg)]})];
 const STARS=[...Array(12)].map((_,i)=>{const a=-90+i*30,x=QX+356*Math.cos(a*dg),y=QY-84+300*Math.sin(a*dg),q=S.paper(star(37),{x,y,color:'#ffd65c',to:'#d99322',lift:16,thick:7,edge:'#8a5614',plies:0,rough:.3,res:1.8,order:39.6,paint:c=>{for(let k=0;k<5;k++){const b=-90+k*72;c.fillStyle=k%2?'rgba(255,250,214,.42)':'rgba(120,66,6,.16)';c.beginPath();c.moveTo(0,0);c.lineTo(37*Math.cos(b*dg),37*Math.sin(b*dg));c.lineTo(14.8*Math.cos((b+36)*dg),14.8*Math.sin((b+36)*dg));c.fill()}}});q.show(eur+i*.045).from(eur+i*.045,{s:0,rot:-90},.36,'back').sway({rot:4,period:4,phase:i/12});if(i%2===0)S.sfx(eur+i*.045+.04,'tick',.35);return q});
 // the canals light up
 const gC=S.glow({x:QX,y:QY-2,r:220,color:'gold',a:0,order:26.2}).to(rct,{a:1.25},.25,'out').to(rct+.3,{a:.75},.8,'io');
 const ray=S.dyn((c,t)=>{const k=E.out(clamp((t-rct)/.45));if(k<=0)return;c.globalCompositeOperation='screen';for(let i=0;i<6;i++){const w=1-i*.15,g=c.createLinearGradient(0,-10,0,-420*k);g.addColorStop(0,'rgba(255,206,100,.20)');g.addColorStop(1,'rgba(255,190,80,0)');c.fillStyle=g;c.beginPath();c.moveTo(-34*w,-10);c.lineTo(34*w,-10);c.lineTo(190*w,-420*k);c.lineTo(-190*w,-420*k);c.fill()}},{x:QX,y:QY,order:26.1});S.sfx(rct,'pop',.7);
 STARS.forEach((q,i)=>q.to(rct+i*.012,{s:1.18},.12,'out').to(rct+.14+i*.012,{s:1},.4,'spring'));
 // forceps reach in, find no reason, and leave
 const fcp=S.group({x:1010,y:760,rot:52,z:74,order:43});const beak=d=>S.paper(G.tf([[...spl([[10,-250],[44,-190],[74,-110],[66,-44],[30,2]]),...spl([[16,-10],[34,-60],[36,-118],[6,-176],[-16,-226]])]],{sx:d}),{color:'#8fa0ba',to:'#2f3c58',lift:26,thick:10,edge:'#121a2e',plies:0,rough:.4,res:1.4,px:0,py:-230,paint:c=>{c.fillStyle=lin(c,-20*d,0,80*d,0,[[0,'rgba(10,16,34,.35)'],[.45,'rgba(255,255,255,.55)'],[1,'rgba(10,16,34,.5)']]);c.fillRect(-100,-270,200,290);for(let i=0;i<9;i++){c.fillStyle='rgba(8,14,32,.4)';c.fillRect(-90,-58+i*7,180,2)}}});
 const hdl=d=>S.paper(G.tf([[...spl([[-14,-222],[-20,-300],[-60,-430],[-78,-620],[-62,-900]]),...spl([[-22,-900],[-38,-620],[-18,-430],[22,-300],[22,-222]])]],{sx:d}),{color:'#6f819f',to:'#222e49',lift:24,thick:10,edge:'#0d1426',plies:0,rough:.4,res:1.2,px:0,py:-230,paint:c=>{c.fillStyle=lin(c,-80*d,0,30*d,0,[[0,'rgba(255,255,255,.45)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(4,8,24,.5)']]);c.fillRect(-100,-920,200,720)}});
 const bL=beak(-1),bR=beak(1),hd1=hdl(1),hd2=hdl(-1),pin=S.paper(G.ellipse(0,-232,30),{color:'#dbe5f1',to:'#5a6d8f',lift:10,thick:5,plies:0,rough:.2,res:1.6});fcp.add(hd1,hd2,bL,bR,pin);
 bL.set(-9,{rot:9});bR.set(-9,{rot:-9});hd1.set(-9,{rot:9});hd2.set(-9,{rot:-9});
 fcp.show(ovr-.45).set(-9,{x:1420,y:560}).to(ovr-.42,{x:806,y:860},.5,'out').to(ext+.02,{x:788,y:872},.12,'io').to(ext+.16,{x:1480,y:430,rot:66},.5,'in').hide(ext+.7);S.sfx(ovr-.38,'whoosh',.5);S.sfx(ext+.2,'whoosh',.5);
 for(const[q,d]of[[bL,1],[bR,-1],[hd1,1],[hd2,-1]])q.to(ext-.10,{rot:d*4},.12,'io').to(ext+.06,{rot:d*13},.14,'out');
 S.cam.to(rest-.2,{s:1.12,y:16},.7,'io').to(ifso,{s:1.02,y:-16},.8,'io').to(eur+.3,{s:1,y:-8},1,'io').to(rct,{s:1.045,y:2},.7,'io');

 // ================================================================== b9  two ways to the same root end
 S.headline('b9');
 const t9=S.B.b9.t0-.44,rt=at('b9','Retreat'),op=at('b9','operate'),gd=at('b9','guideline'),nw=at('b9','no'),wn=at('b9','winner'),in9=t9+.40;
 S.cam.to(t9,{x:0,y:QY-930,s:3.4},.42,'in').to(in9+.02,{x:0,y:0,s:1.16},.01).to(in9+.04,{s:1},.7,'out');
 // through the old gutta-percha: orange fills the frame, then narrows into the canal
 S.dyn((c,t)=>{const a=clamp((t-t9-.08)/.32),b=clamp((t-in9-.03)/.42);if(a<=0||b>=1)return;c.save();if(b<=0){const e=a*a,x=540,y=lerp(QY+30,1000,e),R=lerp(30,1500,e*e);c.fillStyle=rad(c,x,y,R*1.02,[[0,'#ffb56a'],[.6,'#ee8a44'],[.93,'#c9602a'],[1,'#4a2210']]);c.beginPath();c.ellipse(x,y,R,R*lerp(.7,1,e),0,0,7);c.fill();const sq=lerp(.7,1,e),h=(i,k)=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)};c.save();c.clip();c.lineCap='round';
   for(let i=0;i<340;i++){const A=h(i,1)*TAU,r0=R*(.02+.92*Math.pow(h(i,2),1.5)),r1=r0+R*(.02+.075*h(i,3)),B=A+.03*(h(i,4)-.5);c.strokeStyle=i%3?`rgba(116,42,8,${.10+.16*h(i,5)})`:`rgba(255,238,206,${.16+.24*h(i,6)})`;c.lineWidth=1+e*(1.6+4*h(i,7));c.beginPath();c.moveTo(x+Math.cos(A)*r0,y+Math.sin(A)*r0*sq);c.lineTo(x+Math.cos(B)*r1,y+Math.sin(B)*r1*sq);c.stroke()}
   for(let k=1;k<13;k++){const ring=(d,st,w)=>{c.strokeStyle=st;c.lineWidth=w;c.beginPath();for(let i=0;i<=160;i++){const A=i/160*TAU,q=R*k*.078*(1+.020*Math.sin(A*3+k*1.9)+.012*Math.sin(A*7+k*2.3)+.006*Math.sin(A*17+k))+d;i?c.lineTo(x+Math.cos(A)*q,y+Math.sin(A)*q*sq):c.moveTo(x+Math.cos(A)*q,y+Math.sin(A)*q*sq)}c.stroke()},f=k%3?.55:1;ring(0,`rgba(108,38,8,${(.42-k*.02)*f})`,1.2+e*(k%3?3:7));ring(1.5+e*(k%3?3:6),`rgba(255,232,196,${(.40-k*.02)*f})`,.8+e*3)}
   for(let i=0;i<90;i++){const A=h(i,8)*TAU,q=R*.95*Math.sqrt(h(i,9)),w=e*(3+9*h(i,10))+1;c.fillStyle=i%2?'rgba(120,44,10,.30)':'rgba(255,240,214,.42)';c.beginPath();c.ellipse(x+Math.cos(A)*q,y+Math.sin(A)*q*sq,w,w*.62,A,0,7);c.fill()}
   c.fillStyle=rad(c,x-R*.34,y-R*.42,R*.8,[[0,'rgba(255,248,226,.34)'],[1,'rgba(255,248,226,0)']]);c.fillRect(x-R,y-R,2*R,2*R);c.restore();c.lineCap='butt'}
  else{const e=E.out(b),w=lerp(900,46,e);c.translate(470,900);c.rotate(-12*dg);c.globalAlpha*=1-clamp((b-.72)/.28);c.fillStyle=lin(c,-w,0,w,0,[[0,'#a94a1c'],[.3,'#ffb56a'],[.6,'#ee8a44'],[1,'#8f3a12']]);c.shadowColor='rgba(20,6,2,.7)';c.shadowBlur=44;c.shadowOffsetX=16;c.shadowOffsetY=14;const yb=lerp(1500,212,E.io(clamp(b*1.25))),ed=sd=>[...Array(61)].map((_,i)=>{const y=lerp(-1200,yb,i/60);return[sd*(w+(5*Math.sin(i*1.7+sd)+4*Math.sin(i*.61))*(.25+w/900))*Math.sqrt(clamp((yb-y)/(w*2.4+1)))+26*clamp((y-60)/160)*(1-w/900),y]});c.beginPath();[...ed(-1),...ed(1).reverse()].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.fill();c.shadowColor='transparent';c.clip();for(let i=0;i<34;i++){const u=-1+2*(i+.5)/34,q=noise1(i+3);c.strokeStyle=i%3?`rgba(120,44,10,${.10+.12*Math.abs(q(1))})`:`rgba(255,232,196,${.12+.16*Math.abs(q(2))})`;c.lineWidth=2+4*Math.abs(q(4));c.beginPath();for(let k=0;k<=24;k++){const y=-1200+k*100;k?c.lineTo(u*w+q(k/3)*10*e+q(k/3)*6,y):c.moveTo(u*w,y)}c.stroke()}c.strokeStyle='rgba(255,240,214,.75)';c.lineWidth=5;c.beginPath();ed(-1).forEach((p,i)=>i?c.lineTo(p[0]+4,p[1]):c.moveTo(p[0]+4,p[1]));c.stroke()}c.restore()},{hud:true,order:44}).show(t9).hide(in9+.5);S.sfx(t9+.05,'whoosh',.9);
 gone(in9,[all8,st8,gB,gC,ray,STARS,fcp]);
 const AX=S.group({x:450,y:918,rot:-12,s:1.2,order:20});const apx=K.apex(S,{x:0,y:0,s:1,curve:.16,pulp:'orange',lesion:118,lesionKind:'granuloma',seed:5,w:1420,h:1240});AX.add(apx);AX.show(in9);
 // the surgical way in: a window cut through bone from the right, terraced down to the root end
 const TILT=-12*dg,toL=([X,Y])=>{const a=(X-450)/1.2,b=(Y-918)/1.2;return[a*Math.cos(TILT)+b*Math.sin(TILT),-a*Math.sin(TILT)+b*Math.cos(TILT)]},toS=([x,y])=>[450+1.2*(x*Math.cos(TILT)-y*Math.sin(TILT)),918+1.2*(x*Math.sin(TILT)+y*Math.cos(TILT))];
 {const LE=apx.parts.lesion,T0=[LE.o.x,LE.o.y],loc=p=>{const q=toL(p);return[q[0]-T0[0],q[1]-T0[1]]},WS=[[500,900],[590,832],[690,806],[800,812],[920,798],[1050,804],[1180,792],[1330,800],[1330,1372],[1180,1366],[1050,1352],[930,1364],[800,1350],[690,1366],[560,1372],[440,1330],[384,1240],[380,1130],[430,1030]];
  const win=[G.smooth(WS.map(loc))[0]],inn=[win,G.offset(win,-20),G.offset(win,-40),G.offset(win,-62)],mid=[loc([1500,1080]),loc([700,1080])];
  const ch=S.paper(G.offset(win,15),{color:'#f8e6c0',to:'#cfa266',lift:8,thick:0,plies:0,rough:1.5,res:1.2,rich:false,along:mid,alongW:720,cap:'round',paint:c=>{
    M.hole(c,inn[0],{color:'#e3bd84',to:'#b98a4e',depth:16,rough:1.8,lip:'rgba(255,248,224,.95)'});M.hole(c,inn[1],{color:'#c08a50',to:'#8f5a30',depth:14,rough:2.2,lip:'rgba(255,230,180,.6)'});M.hole(c,inn[2],{color:'#9c5236',to:'#6a2c1e',depth:14,rough:2.4,lip:'rgba(255,200,150,.5)'});
    M.hole(c,inn[3],{color:'#8f3630',to:'#3d100d',depth:22,rough:2.4,lip:'rgba(255,190,160,.5)',paint:q=>{const r=rng(12);for(let i=0;i<26;i++){const p=loc([720+r()*420,900+r()*420]);M.hole(q,G.blob(p[0],p[1],10+r()*26,8+r()*18,{seed:i+3,amp:.3}),{color:'#5f1a18',to:'#2a0908',depth:6,rough:.8,lip:'rgba(255,150,130,.35)'})}
      for(let i=0;i<13;i++){const p=loc([700+r()*430,880+r()*440]);M.vessels(q,{from:p,dir:r()*360,len:60+r()*46,w:5.5,depth:3,seed:i+2,color:i%4===2?'#4c67ae':'#d2503f',a:.72})}for(let i=0;i<60;i++){const p=loc([700+r()*430,880+r()*440]);q.fillStyle=`rgba(255,${180+r()*50|0},${150+r()*50|0},${.10+r()*.22})`;q.beginPath();q.ellipse(p[0],p[1],1+r()*4,1+r()*2.4,r()*3,0,7);q.fill()}}})}});
  put(LE,ch,LE.parts.capsule);ch.set(-9,{reveal:0}).to(op-.24,{reveal:1},.44,'out');S.sfx(op-.2,'snip',.6)}
 // the bur goes through the last of the root: a clean slot from right to left
 const CUT=34,CH9=60,ax9=y=>24*Math.pow(clamp((y+400)/570,0,1.2),2.3),hw9=y=>200*Math.pow(Math.max(0,1-Math.pow(clamp((y+400)/572),2.7)),.6);
 {const a=[],b=[];for(let y=CUT-CH9/2;y<=CUT+CH9/2;y+=5){a.push([ax9(y)-hw9(y)-4,y]);b.unshift([ax9(y)+hw9(y)+6,y])}const sl=[[...a,...b]];
  const slot=S.paper(sl,{color:'#6a2c1e',lift:0,thick:0,rim:0,shadow:0,plies:0,rough:0,rich:false,res:1.4,along:[[229,CUT],[-85,CUT]],alongW:90,cap:'round',paint:c=>{M.hole(c,sl,{color:'#6a2320',to:'#2a0908',depth:12,rough:1.2,lip:'rgba(255,240,206,.95)'})}});apx.add(slot);slot.show(op+.13).set(-9,{reveal:0}).to(op+.14,{reveal:1},.62,'io')}
 const BR=S.group({x:640,y:CUT}),HD=[[[0,-9],[5,-17],[18,-22],[322,-29],[322,29],[18,22],[5,17],[0,9]]],steel9=(c,y,h,x0,x1)=>{c.fillStyle=lin(c,0,y,0,y+h,[[0,'#8d9db5'],[.16,'#e9f0f8'],[.3,'#ffffff'],[.48,'#c3cfde'],[.74,'#7f90ab'],[1,'#36445f']]);c.fillRect(x0,y,x1-x0,h)};
 BR.add(S.paper([[[340,-20],[1100,-20],[1100,20],[340,20]]],{color:'#c3cfde',to:'#6b7c99',lift:22,thick:8,edge:'#1f2a42',plies:0,rough:.2,rich:false,res:1.3,paint:c=>{steel9(c,-20,40,330,1110);for(const x of[372,384,396])M.lines(c,[[[x,-20],[x,20]]],{color:'#26334f',w:3,a:.55,emboss:.8})}}),
  S.paper(HD,{color:'#dfe8f2',to:'#7f92ae',lift:22,thick:9,edge:'#1f2a42',plies:0,rough:.2,rich:false,res:1.6,paint:c=>steel9(c,-29,58,-4,330)}),
  S.dyn((c,t)=>{const on=clamp(t-op+.25,0,gd-op+.25),ph=on*620+(t>gd?310*(1-Math.exp(-(t-gd)*2)):0),P=44;c.save();trace(c,HD);c.clip();for(let i=-2;i<9;i++){const x=(i*P+ph%P);c.fillStyle='rgba(38,52,80,.86)';c.beginPath();c.moveTo(x,-32);c.lineTo(x+13,-32);c.quadraticCurveTo(x+30,0,x+57,32);c.lineTo(x+40,32);c.quadraticCurveTo(x+14,0,x,-32);c.fill();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2.6;c.beginPath();c.moveTo(x+15,-32);c.quadraticCurveTo(x+32,0,x+59,32);c.stroke()}
    c.fillStyle=lin(c,0,-29,0,29,[[0,'rgba(20,30,60,.40)'],[.24,'rgba(255,255,255,.44)'],[.42,'rgba(255,255,255,0)'],[.7,'rgba(14,22,48,.18)'],[1,'rgba(8,14,36,.62)']]);c.fillRect(-4,-32,330,64);c.restore()}),
  S.paper(G.rrect(318,-31,28,62,6),{color:'#f3c659',to:'#a3691a',lift:8,thick:3,edge:'#5b370a',plies:0,rough:.2,res:1.6,paint:c=>{c.fillStyle=lin(c,0,-31,0,31,[[0,'rgba(90,48,6,.4)'],[.3,'rgba(255,250,214,.85)'],[.5,'rgba(255,240,180,0)'],[1,'rgba(70,34,2,.55)']]);c.fillRect(310,-32,44,64)}}));
 BR.show(op-.26).to(op-.24,{x:178},.36,'out').to(op+.14,{x:-136},.62,'io');S.sfx(op-.12,'slide',.7);S.sfx(op+.16,'tear',.5);
 for(let i=0;i<14;i++){const r=rng(i+170),u=i/14,t=op+.16+u*.5,q=S.paper(G.blob(0,0,8+r()*10,6+r()*8,{seed:i+3,amp:.4}),{x:lerp(140,-90,u),y:CUT+16,color:['#f8e6c0','#e0b478','#f39a56','#d2503f'][i%4],to:['#d6b17a','#a5733a','#c4602c','#8c2620'][i%4],lift:9,thick:3,plies:0});q.show(t).to(t,{x:`+=${60+r()*190}`,y:`+=${70+r()*190}`,rot:r()*500},.62,'out').to(t+.36,{s:.2},.26,'in').hide(t+.62);AX.add(q)}
 // a file from above, through the gutta-percha
 const fl=K.file(S,{x:0,y:0,s:2.5,color:'red',len:360});const FG=S.group({x:0,y:0});FG.add(fl);AX.add(FG);fl.set(-9,{});
 FG.set(-9,{x:-6,y:-560}).to(rt-.14,{x:0,y:-206},.34,'out').to(rt+.22,{x:4,y:-100},.34,'io').to(rt+.6,{x:6,y:-72},.5,'io');fl.sway({rot:.5,period:.32});S.sfx(rt-.1,'slide',.7);
 apx.parts.canal.to(rt-.1,{wipe:.64},.34,'out').to(rt+.22,{wipe:.46},.34,'io').to(rt+.6,{wipe:.405},.5,'io');
 for(let i=0;i<9;i++){const r=rng(i+70),t=rt-.05+i*.07,q=S.paper(G.blob(0,0,9+r()*9,7+r()*7,{seed:i+3,amp:.4}),{x:-30+r()*50,y:-210+i*14,color:'#f39a56',to:'#c4602c',lift:8,thick:3,plies:0});q.show(t).to(t,{x:`+=${(r()-.5)*150}`,y:`-=${220+r()*160}`,rot:r()*500},.6,'out').hide(t+.6);AX.add(q)}
 AX.add(BR);
 // names, same size, same height; one medal that cannot choose
 const pl=[['Retreat',212,rt],['Operate',868,op]].map(([t,x,w])=>{const g=S.group({x,y:744,order:37}),p=plate(t,{size:48,h:80,clips:false});g.add(p);g.show(w-.02).from(w-.02,{y:'-=190',rot:x<540?-12:12},.4,'bounce');S.sfx(w+.16,'tap',.6);return g});
 const MD=S.group({x:540,y:470,z:40,order:38});
 MD.add(S.paper([[[-46,0],[-12,214],[14,214],[-8,0]]],{color:'#2f63bd',to:'#153a86',lift:14,thick:3,plies:0,rough:.4,paint:c=>{c.fillStyle='rgba(255,226,150,.9)';c.beginPath();c.moveTo(-32,0);c.lineTo(-4,214);c.lineTo(3,214);c.lineTo(-23,0);c.fill()}}),S.paper([[[46,0],[12,214],[-14,214],[8,0]]],{color:'#3f7ad6',to:'#1d4a9c',lift:16,thick:3,plies:0,rough:.4,paint:c=>{c.fillStyle='rgba(255,226,150,.9)';c.beginPath();c.moveTo(32,0);c.lineTo(4,214);c.lineTo(-3,214);c.lineTo(23,0);c.fill()}}),
  S.paper(G.ellipse(0,284,82,82),{color:'#ffd766',to:'#b8741c',lift:26,thick:11,edge:'#6d420f',plies:0,rough:.2,res:2,paint:c=>{c.fillStyle=rad(c,-26,254,130,[[0,'#fff2c0'],[.45,'#f3c558'],[1,'#a9661a']]);c.fillRect(-90,196,180,180);for(let i=0;i<36;i++){const a=i*10*dg;c.strokeStyle='rgba(110,62,10,.5)';c.lineWidth=2.4;c.beginPath();c.moveTo(72*Math.cos(a),284+72*Math.sin(a));c.lineTo(80*Math.cos(a),284+80*Math.sin(a));c.stroke()}M.hole(c,G.ellipse(0,284,60,60),{color:'#e8b144',to:'#c07f24',depth:5,rough:0});M.cut(c,G.tf(star(44),{x:0,y:288}),{color:'#fff0b8',to:'#d99a2c',lift:6,rough:.2,rim:1})}}));
 MD.show(gd-.35).from(gd-.35,{y:120},.5,'back').set(-9,{rot:0});
 [[gd-.05,17,.36],[gd+.32,-15,.44],[gd+.78,10,.42],[gd+1.2,-6,.36]].forEach(([t,r,d])=>MD.to(t,{rot:r},d,'io'));MD.to(gd+1.56,{rot:0},.5,'io');S.sfx(gd+.1,'whoosh',.3);S.sfx(gd+.55,'whoosh',.3);
 // no clear winner: both ways light up, equally
 const out9=S.B.b10.t0-.44;for(const g of pl)g.to(out9,{y:'-=330'},.3,'in');MD.to(out9-.04,{y:'-=420'},.32,'in');
 const way=(pts,w)=>S.dyn((c,t)=>{const k=E.out(clamp((t-nw+.04)/.35)),a=clamp((t-nw+.04)/.2)*(.8+.2*Math.sin((t-nw)*7))*(1-clamp((t-out9)/.22));if(k<=0||a<=0)return;c.globalCompositeOperation='screen';c.lineCap='round';c.lineJoin='round';for(const[m,al]of[[1,.05],[.86,.06],[.72,.07],[.58,.08],[.45,.10],[.33,.13],[.21,.18],[.1,.34]]){c.strokeStyle=`rgba(255,206,96,${al*a})`;c.lineWidth=w*m;c.beginPath();const n=pts.length*k;pts.forEach((p,i)=>{if(i<=n)i?c.lineTo(...p):c.moveTo(...p)});c.stroke()}},{order:36});
 const ways=[way(spl([[-3,-470],[-2,-330],[0,-200],[3,-80],[8,30]].map(toS)),112),way(spl([[640,CUT],[460,CUT],[280,CUT],[120,CUT],[-40,CUT]].map(toS)),112)];S.sfx(nw,'pop',.6);
 for(const g of pl)g.to(nw,{s:1.08},.12,'out').to(nw+.14,{s:1},.4,'spring');
 S.cam.to(gd,{s:1.045,y:-6},1.6,'io');

 // ================================================================== b10  one small trial; then the tooth that is left
 S.headline('b10');
 const t10=S.B.b10.t0-.36,trial=at('b10','trial'),cmp=at('b10','Compare'),lk1=at('b10','like'),lk2=at('b10','like',1),jdg=at('b10','judge'),tth=at('b10','tooth'),lft=at('b10','left');
 gone(t10+.75,[AX,pl,MD,ways]);
 const rows2=RK.map((_,r)=>terrace(r,()=>false,31+r*.6,false));const down=cmp-.42;
 rows2.forEach((g,r)=>{const t=t10+r*.015;g.show(t).hide(down+.9);g.from(t,{y:980},.56,'out');g.to(down+(9-r)*.02,{y:'+=1100'},.58,'in')});S.sfx(t10,'whoosh',.6);S.sfx(down,'whoosh',.6);

 const fas2=S.group({order:30.6});{const p=[];for(let x=-150;x<=1230;x+=15)p.push([x,fy(x)]);const T_='patients in the only randomized trial found',z=37;
  fas2.add(S.paper([[...p.map(([x,y])=>[x,y+40]),[1230,1300],[-150,1300]]],{color:'#1b2c57',to:'#0e1833',lift:14,plies:0,rich:false,res:.8}),S.paper([[...p,...p.map(([x,y])=>[x,y+66]).reverse()]],{color:'#1b2750',to:'#0d1530',lift:16,thick:6,edge:'#070c1d',plies:0,rich:false,res:1.6,paint:c=>{M.lines(c,[p.map(([x,y])=>[x,y+5]),p.map(([x,y])=>[x,y+61])],{color:'#f0c566',w:2.6,a:.9});c.font=font(z,700);c.textAlign='left';c.textBaseline='alphabetic';let X=540-measure(T_,z,700)/2;for(const g of T_){const w=measure(g,z,700);c.save();c.translate(X+w/2,fy(X+w/2)+45);c.rotate(-50*(X-540)/540/540);c.fillStyle='rgba(0,0,0,.55)';c.fillText(g,-w/2+1.5,2.5);c.fillStyle='#f6ecd8';c.fillText(g,-w/2,0);c.restore();X+=w}}}))}
 const night2=S.paper(G.rect(-260,300,1600,640),{color:'#1c2c5c',to:'#0c1430',lift:0,thick:0,rim:0,shadow:0,plies:0,rich:false,res:.7,rough:0,order:30.1,paint:c=>{for(let i=0;i<13;i++){const x=-60+i*100;M.cut(c,G.rect(x-5,300,10,640),{color:'#2c437e',to:'#16244c',lift:6,rough:.4})}M.cut(c,[[[-260,298],[1340,298],...[...Array(33)].flatMap((_,i)=>{const x=1340-i*50;return[[x,352],[x-12,366],[x-25,370],[x-38,366]]}),[-260,352]]],{color:'#3a559a',to:'#1d2f63',lift:12,rough:.4});M.cut(c,G.rect(-260,296,1600,26),{color:'#f6d27a',to:'#a3691a',lift:7,rough:.4});M.cut(c,G.rect(-260,330,1600,6),{color:'#f0c566',to:'#a3691a',lift:3,rough:.3});c.fillStyle=rad(c,540,700,430,[[0,'rgba(255,200,104,.62)'],[.5,'rgba(255,180,90,.18)'],[1,'rgba(255,170,80,0)']]);c.fillRect(-260,300,1600,640)}});
 for(const[g,y]of[[fas2,900],[night2,900]])g.show(t10+.02).from(t10+.02,{y},.56,'out').to(down+.08,{y:'+=1200'},.58,'in').hide(down+.9);
 const d20=digits('20',540,709,168,'#ffe39a','#dc9a2c','#7a4a10');d20.show(trial-.06).from(trial-.06,{y:'+=190',sy:.7},.42,'back').to(down+.05,{y:'+=1200'},.58,'in').hide(down+.9);S.sfx(trial+.06,'thud',.7);
 // twenty people, one row out of ten: ten in each group
 const SK=['#f0c49c','#c98f62','#8d5a38','#e2ab7c','#6d4229','#d9a071'],HA=['#2a1a12','#5b3a1e','#1a1414','#8a5a2a','#c9c2b8','#3a2418'];
 const man=(c,x,y,k,i,sd)=>{const sk=SK[(i*5+(sd>0?2:0))%6],ha=HA[(i*7+(sd>0?1:3))%6],sh=sd<0?['#eab24a','#a9701e']:['#a9bdd8','#5b7197'],U=q=>q.map(([a,b])=>[x+a*k,y+b*k]);
   M.cut(c,[U(spl([[-19,16],[-19,-8],[-14,-20],[-5,-25],[5,-25],[14,-20],[19,-8],[19,16]]))],{color:sh[0],to:sh[1],lift:4,rough:.2,rim:.9});M.cut(c,[U([[-5,-31],[5,-31],[6,-22],[0,-17],[-6,-22]])],{color:sk,to:mix(sk,'#4a2412',.3),lift:1.4,rough:0});
   M.cut(c,G.ellipse(x,y-44*k,11.5*k,14*k),{color:sk,to:mix(sk,'#4a2412',.28),lift:3,rough:0,rim:.9});const lh=i%3===1;M.cut(c,[U(spl(lh?[[-13.5,-30],[-14.5,-46],[-10,-58],[0,-62],[10,-58],[14.5,-46],[13.5,-30],[9.5,-34],[9,-46],[0,-52],[-9,-46],[-9.5,-34],[-13.5,-30]]:[[-12.5,-45],[-12,-55],[-5,-61],[5,-61],[12,-55],[12.5,-45],[9,-50],[0,-53],[-9,-50],[-12.5,-45]]))],{color:ha,to:mix(ha,'#000000',.4),lift:2,rough:.2});
   c.fillStyle='rgba(30,16,10,.9)';for(const d of[-4.2,4.2]){c.beginPath();c.arc(x+d*k,y-43*k,1.35*k,0,7);c.fill()}c.strokeStyle='rgba(90,34,20,.8)';c.lineWidth=1.2*k;c.beginPath();c.moveTo(x-3*k,y-36.5*k);c.quadraticCurveTo(x,y-35*k,x+3*k,y-36.5*k);c.stroke()};
 const RP=5,ppl=[-1,1].map(sd=>{const L=[...Array(10)].map((_,c)=>seat(sd,RP*10+c)),MAN=[...spl([[-19,18],[-20,-8],[-15,-20],[-6.5,-26]]),...spl([[-8,-31],[-15,-40],[-15.5,-50],[-10,-60],[0,-64],[10,-60],[15.5,-50],[15,-40],[8,-31]]),...spl([[6.5,-26],[15,-20],[20,-8],[19,18]])],sh=L.map(q=>MAN.map(([a,b])=>[q.x+a*q.k*1.06,q.y+4*q.k+b*q.k*1.06]));const q=S.paper(sh,{color:'enamel',lift:0,thick:0,rim:0,shadow:0,plies:0,rich:false,rough:0,res:2,paint:c=>{L.forEach((p,i)=>man(c,p.x,p.y+4*p.k,p.k*1.06,i,sd))}});put(rows2[RP],q,rows2[RP].kids[rows2[RP].kids.length-1]);q.show(trial-.42).from(trial-.42,{y:62},.4,'back');return q});S.sfx(trial-.3,'tap',.5);
 const dim=S.dyn((c,t)=>{const k=E.out(clamp((t-trial+.38)/.4))*(1-clamp((t-down)/.3));if(k<=0)return;const y=RY[RP]-26,g=c.createLinearGradient(0,y-150,0,y+130);g.addColorStop(0,`rgba(5,9,30,${.58*k})`);g.addColorStop(.30,`rgba(5,9,30,${.34*k})`);g.addColorStop(.42,'rgba(5,9,30,0)');g.addColorStop(.66,'rgba(5,9,30,0)');g.addColorStop(.80,`rgba(5,9,30,${.40*k})`);g.addColorStop(1,`rgba(5,9,30,${.62*k})`);c.save();c.beginPath();c.moveTo(-200,872);c.quadraticCurveTo(540,918,1280,872);c.lineTo(1280,1500);c.lineTo(-200,1500);c.closePath();c.clip();c.fillStyle=g;c.fillRect(-200,860,1480,640);c.restore()},{order:37.9});dim.show(trial-.4).hide(down+.35);
 const spot=S.dyn((c,t)=>{const k=E.out(clamp((t-trial+.3)/.4))*(1-clamp((t-down)/.3));if(k<=0)return;c.globalCompositeOperation='screen';const y=RY[RP]-26;for(let i=0;i<8;i++){const w=1.1-i*.1;c.fillStyle=`rgba(255,214,130,${.020*k})`;c.beginPath();c.ellipse(540,y,560*w,66*w,0,0,7);c.fill()}for(const x of[180,900])for(let i=0;i<5;i++){const w=1-i*.16,g=c.createLinearGradient(x,480,540,y);g.addColorStop(0,`rgba(255,226,160,${.075*k})`);g.addColorStop(1,`rgba(255,206,120,${.015*k})`);c.fillStyle=g;c.beginPath();c.moveTo(x-12*w,480);c.lineTo(x+12*w,480);c.lineTo(540+500*w,y+20);c.lineTo(540-500*w,y+20);c.fill()}},{order:38});spot.show(trial-.35).hide(down+.35);
 S.cam.to(t10,{x:0,y:0,s:1},.5,'io').to(trial-.2,{s:1.05,y:-14},1.2,'io').to(down,{x:0,y:-26,s:1},.7,'io');

 // the last picture: same yardstick for both, then the yardstick stands up beside the stump
 arena.forEach(q=>q.set(t10+.7,{a:1}));
 const SOUT='M-78 -58 C-94 -86 -108 -116 -112 -148 L-100 -164 L-88 -154 L-75 -170 L-59 -151 L-46 -158 L-39 -128 L-29 -134 L-26 -106 L27 -98 L34 -110 L46 -93 L57 -100 L67 -80 L81 -85 C81 -74 78 -66 76 -58 '+ROOT,SDEN='M-69 -56 C-82 -84 -91 -112 -96 -141 L-86 -150 L-75 -160 L-60 -143 L-47 -149 L-40 -120 L-30 -126 L-27 -100 L27 -92 L34 -101 L45 -85 L56 -90 L66 -71 C68 -64 68 -60 67 -56 '+DROOT;
 const T2=S.group({x:XL,y:Y(),s:SC,order:24}),I2=S.group({x:XR,y:Y(),s:SC,order:24.2}),les2=lesionSet({s:.9});
 T2.add(tornSheet(),boneSheet(CREST,{hole:socketOf(PM)}),les2,gumSheet(),toothSheet({crown:false,out:SOUT,den:SDEN}));I2.add(tornSheet(),boneSheet(CREST,{seed:33}),gumSheet(),fixture());
 const shL2=shade(XL),shR2=shade(XR),gT2=S.glow({x:XL,y:960,r:430,color:'gold',a:.34,order:5}),gI2=S.glow({x:XR,y:920,r:430,color:'#9fc0f0',a:.34,order:5}),col2=[0,1,2].map(i=>collar(PX[i],HI));
 const BAR=S.group({x:14,y:HI,order:30}),bst=stick();BAR.add(bst);bst.set(-9,{x:LEN/2});
 [T2,I2,shL2,shR2,gT2,gI2,...col2,BAR].forEach(q=>q.show(t10+.7));
 const same=S.group({x:540,y:HI-20,order:33});same.add(plate('Same yardstick',{size:46}));same.show(cmp+.02).from(cmp+.02,{y:HI-260,rot:-8},.36,'bounce');S.sfx(cmp+.22,'tap',.6);
 for(const[g,t]of[[T2,lk1],[I2,lk2]])g.to(t-.12,{sy:.95,sx:1.03},.1,'io').to(t-.02,{sy:1.03,sx:.985},.1,'out').to(t,{y:Y(7)},.13,'out').to(t+.13,{y:Y()},.13,'in').to(t+.26,{sy:.94,sx:1.04},.06,'out').to(t+.33,{sy:1,sx:1},.32,'spring');S.sfx(lk1+.26,'thud',.45);S.sfx(lk2+.26,'thud',.45);
 const up_=at('b10','then');same.to(up_-.04,{y:'-=300',rot:12},.34,'in').hide(up_+.32);
 BAR.to(up_+.02,{x:34},.4,'io').to(up_+.04,{rot:90},.5,'in').to(up_+.54,{rot:88.4},.1,'out').to(up_+.64,{rot:90},.24,'io');S.sfx(up_+.1,'whoosh',.7);S.sfx(up_+.54,'thud',.8);
 // the yardstick becomes a caliper: one jaw at the broken rim, one at the crest of the bone
 const jaw=(d,len)=>{const g=S.group({order:30.5});g.add(S.paper([[[0,d*17],[34,d*17],[len,d*3],[len,0],[0,0]]],{color:'#dbe6f2',to:'#7288a8',lift:15,thick:5,edge:'#26344f',plies:0,rough:.2,res:1.8,paint:c=>{c.fillStyle=lin(c,0,d*17,0,0,[[0,'rgba(20,32,62,.45)'],[.4,'rgba(255,255,255,.5)'],[1,'rgba(255,255,255,.1)']]);c.fillRect(-10,-20,len+20,40)}}),S.paper(G.rrect(-34,-28,68,56,8),{color:'gold2',to:'#7e4d12',lift:14,thick:6,edge:'#4f2f0a',plies:0,rough:.2,res:1.8,paint:c=>{c.fillStyle=lin(c,-34,0,34,0,[[0,'#8b5614'],[.25,'#f6d27a'],[.45,'#fff2c0'],[.7,'#c98f2c'],[1,'#6f420e']]);c.fillRect(-40,-34,80,68);M.lines(c,[[[-30,-18],[30,-18]],[[-30,18],[30,18]]],{color:'#5b360b',w:2,a:.7,emboss:.8});M.cut(c,G.ellipse(0,0,11),{color:'#fff0bd',to:'#8b5614',lift:3,rough:0})}}));return g};
 const yR=Y()-166*SC,yC=Y()+22*SC,jU=jaw(-1,196),jD=jaw(1,214);jU.set(-9,{x:34,y:HI+60});jD.set(-9,{x:34,y:FL-10});for(const q of[jU,jD])q.show(jdg-.02).from(jdg-.02,{x:-170},.3,'out');jU.to(tth-.22,{y:yR},.5,'back');jD.to(tth-.22,{y:yC},.5,'back');S.sfx(tth-.1,'slide',.6);S.sfx(tth+.22,'snip',.8);
 const span=S.dyn((c,t)=>{const k=E.out(clamp((t-tth-.22)/.3));if(k<=0)return;const a=.75+.25*Math.sin((t-tth)*3.2);c.globalCompositeOperation='screen';for(let i=0;i<7;i++){c.strokeStyle=`rgba(255,212,104,${.10*k*a})`;c.lineWidth=46-i*6;c.lineCap='butt';c.beginPath();c.moveTo(210,yR+6);c.lineTo(214,yC-4);c.stroke()}c.globalCompositeOperation='source-over';{const x0=112,x1=lerp(112,404,k),g=c.createLinearGradient(x0,0,404,0);g.addColorStop(0,`rgba(255,206,84,${.10*k})`);g.addColorStop(.45,`rgba(255,212,96,${.42*k*a})`);g.addColorStop(.86,`rgba(255,212,96,${.36*k*a})`);g.addColorStop(1,'rgba(255,206,84,0)');c.fillStyle=g;c.fillRect(x0,yR,x1-x0,yC-yR);c.strokeStyle=`rgba(255,240,190,${.95*k})`;c.lineWidth=4;c.setLineDash([15,11]);for(const y of[yR,yC]){c.beginPath();c.moveTo(210,y);c.lineTo(x1-8,y);c.stroke()}c.setLineDash([])}c.strokeStyle='rgba(60,30,4,.55)';c.lineWidth=15;{const m=(yR+yC)/2,h=(yC-yR)/2*k-9;c.lineCap='round';c.beginPath();c.moveTo(152,m-h+3);c.lineTo(152,m+h+3);c.stroke()}c.strokeStyle=`rgba(255,230,150,${k})`;c.lineWidth=10;c.lineCap='round';c.lineJoin='round';const m=(yR+yC)/2,h=(yC-yR)/2*k-7;c.beginPath();c.moveTo(150,m-h);c.lineTo(150,m+h);c.stroke();for(const d of[-1,1]){c.beginPath();c.moveTo(131,m+d*(h-20));c.lineTo(150,m+d*h);c.lineTo(169,m+d*(h-20));c.stroke()}},{order:31});span.show(tth);
 const qst=S.group({x:304,y:0,order:33});qst.add(plate('Restorable?',{size:52,h:84,clips:false,color:'#ffe7a6'}));qst.show(lft-.10).set(-9,{y:800}).from(lft-.10,{y:470,rot:-10},.42,'bounce');S.sfx(lft+.12,'tap',.7);
 S.cam.to(up_+.1,{x:-34,y:24,s:1.07},1.3,'io').to(S.dur-1.6,{x:-30,s:1.06},1.6,'io');
 S.coverAt=.1;
};
