// Ibuprofen or opioid. An apothecary at night, told in nine stages.
// The cast never changes: ibuprofen = gold tablet, acetaminophen = cream caplet, opioid = blue capsule, root canal = root-filled molar.
const M=require('../kit2/material.js');
module.exports=(S,T)=>{const{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font,createCanvas,noise1,trace,roughen}=T;
 const B=S.B,LO=+(process.env.KIT_LO||1);
 const at=(b,w,n=0)=>{try{return S.at(b,w,n)}catch{const q=B[b];return q.t0+(q.t1-q.t0)*.5}};
 S.opts.frame=false;S.opts.backdrop=[1,0,1];S.world('house');
 S.headline('b1',{sub:'For pain after a root canal'});

 // ---------- painter's tools ----------
 const KK=c=>{const m=c.getTransform();return Math.hypot(m.a,m.b)||1};
 const lin=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,k])=>g.addColorStop(o,k));return g};
 const rad=(c,x,y,r0,r1,st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);st.forEach(([o,k])=>g.addColorStop(o,k));return g};
 const fillR=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
 const speck=(c,x,y,w,h,n,seed,clr,r0=.6,r1=1.6)=>{const r=rng(seed);c.fillStyle=clr;for(let i=0;i<n;i++){c.beginPath();c.arc(x+r()*w,y+r()*h,r0+r()*(r1-r0),0,7);c.fill()}};
 const clip=(c,shape,fn)=>{c.save();trace(c,typeof shape==='string'?G.svg(shape):shape);c.clip('evenodd');fn(c);c.restore()};
 // letters pressed into the sheet: the edge throws a shadow in, the far lip catches the light
 const engrave=(c,str,x,y,size,o={})=>{const k=KK(c),wt=o.weight||700,ls=(o.ls??0)*size,w=measure(str,size,wt,ls)+size*.5,h=size*1.5,W=Math.ceil(w*k),H=Math.ceil(h*k);const mk=()=>{const cv=createCanvas(W,H),q=cv.getContext('2d');q.scale(k,k);return[cv,q]};
  const put=(q,clr)=>{q.font=font(size,wt);q.textBaseline='alphabetic';q.fillStyle=clr;let X=size*.25;for(const g of[...str]){q.fillText(g,X,size*1.08);X+=measure(g,size,wt)+ls}};
  const[a,q]=mk();put(q,o.color||'#6b4210');const[b,p]=mk();p.fillStyle='#000';p.fillRect(0,0,w,h);p.globalCompositeOperation='destination-out';put(p,'#000');
  q.globalCompositeOperation='source-atop';const d=o.depth??size*.07;q.shadowColor=`rgba(${o.shc||'30,12,0'},${o.sh??.85})`;q.shadowBlur=d*1.5*k;q.shadowOffsetX=d*.55*k;q.shadowOffsetY=d*.9*k;q.drawImage(b,0,0,w,h);
  const[l,z]=mk();put(z,o.lip||'rgba(255,248,220,.75)');const X=o.align==='left'?x-size*.25:x-w/2,Y=y-size*.72,e=Math.max(.9,size*.022);c.drawImage(l,X+e*.7,Y+e,w,h);c.drawImage(a,X,Y,w,h)};
 // plain print
 const print=(c,str,x,y,size,clr='#1c2f5c',wt=700,al='center')=>{c.font=font(size,wt);c.textBaseline='alphabetic';c.textAlign=al;c.fillStyle=clr;c.fillText(str,x,y)};
 // wood cut as a sheet with its grain pressed in
 const wood=(c,x,y,w,h,{a='#7b4a2a',b='#4a2817',seed=1,gap=9,vert=false,knots=1,dk=.34,lt=.16}={})=>{const n1=noise1(seed),n2=noise1(seed+9),r=rng(seed+3);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=lin(c,x,y,vert?x+w*.3:x+w*.2,y+h,[[0,a],[1,b]]);c.fillRect(x,y,w,h);
  const L=vert?h:w,Q=vert?w:h,K0=[...Array(knots)].map(()=>[r()*L,r()*Q,14+r()*22]);
  for(let q=-20;q<Q+20;q+=gap*(.5+r()*.9)){const dark=r()>.32,lw=.7+r()*1.7;c.strokeStyle=dark?`rgba(24,9,4,${dk*(.4+r()*.6)})`:`rgba(255,214,150,${lt*(.4+r()*.6)})`;c.lineWidth=lw;c.beginPath();for(let l=-10;l<=L+10;l+=14){let o=q+n1(l/170+q*.02)*gap*1.5+n2(l/43+q*.4)*1.4;for(const[kx,ky,kr]of K0){const d=(l-kx)/(kr*2.3);o+=Math.sign(o-ky||1)*kr*Math.exp(-d*d)*Math.exp(-Math.abs(o-ky)/(kr*1.7))}const X=vert?x+o:x+l,Y=vert?y+l:y+o;l<0?c.moveTo(X,Y):c.lineTo(X,Y)}c.stroke()}
  for(const[kx,ky,kr]of K0){const X=vert?x+ky:x+kx,Y=vert?y+kx:y+ky;for(let i=4;i>0;i--){c.strokeStyle=`rgba(24,9,4,${dk*.8})`;c.lineWidth=1.3;c.beginPath();c.ellipse(X,Y,kr*(vert?.32:.62)*i/4,kr*(vert?.62:.32)*i/4,0,0,7);c.stroke()}}c.restore()};
 const BR=['#fff0bd','#f3cc66','#d79a34','#9a6420','#5c3a10'];
 // brass cylinder lying (ax x) or standing (ax y)
 const brass=(c,x,y,w,h,ax='x',o={})=>{const st=[[0,BR[2]],[.12,BR[0]],[.3,BR[1]],[.62,BR[2]],[.86,BR[3]],[1,BR[4]]];M.cut(c,G.rrect(x,y,w,h,o.r??3),{color:BR[1],lift:o.lift??4,rough:.3,tex:.35,rim:.8,paint:c=>{c.fillStyle=ax==='x'?lin(c,x,y,x,y+h,st):lin(c,x,y,x+w,y,st);c.fillRect(x-1,y-1,w+2,h+2);if(o.paint)o.paint(c)}})};
 const screw=(c,x,y,r,a=.6)=>{M.cut(c,G.ellipse(x,y,r,r,24),{color:'#f4d27a',to:'#9a6420',lift:2,rough:.1,tex:.3});c.save();c.translate(x,y);c.rotate(a);c.strokeStyle='rgba(60,32,4,.85)';c.lineWidth=r*.3;c.beginPath();c.moveTo(-r*.7,0);c.lineTo(r*.7,0);c.stroke();c.strokeStyle='rgba(255,244,204,.6)';c.lineWidth=r*.12;c.beginPath();c.moveTo(-r*.7,r*.22);c.lineTo(r*.7,r*.22);c.stroke();c.restore()};
 // a full-width painted sheet of scenery
 const plate=(y0,y1,paint,o={})=>{const x0=o.x0??-170,x1=o.x1??1250;return S.paper(o.shape||G.rect(x0,y0,x1-x0,y1-y0),{rough:0,plies:0,thick:0,rim:0,shadow:0,lift:0,lit:.25,tex:.45,px:540,py:985,color:'#20263c',...o,paint})};
 // scenery out of focus: painted once, blurred once
 const soft=(x,y,w,h,blur,paint,o={})=>{const res=(o.res||.5)*LO;let cv;const n=S.dyn(c=>{if(!cv){const a=createCanvas(Math.ceil(w*res),Math.ceil(h*res)),q=a.getContext('2d');q.scale(res,res);q.translate(-x,-y);paint(q);if(blur){cv=createCanvas(a.width,a.height);const z=cv.getContext('2d');z.filter=`blur(${blur*res}px)`;z.drawImage(a,0,0)}else cv=a}if(o.blend)c.globalCompositeOperation=o.blend;c.drawImage(cv,x,y,w,h);c.globalCompositeOperation='source-over'},{px:540,py:985,...o});return n};
 // a stage: layers with their own depth; move() is the camera of that stage alone
 const stage=(base,t0,t1,py=985)=>{const L=[],st={L,layer(d,o={}){const g=S.group({px:540,py,z:o.z??Math.round((d-1)*420),order:base+(o.o??L.length*.1)});g.d=d;g.show(t0);if(t1!==undefined)g.hide(t1);L.push(g);return g},
  move(t,{x=0,y=0,s=1},d=1,e='io'){for(const g of L)g.to(t,{x:-x*g.d,y:-y*g.d,s:1+(s-1)*(.35+.65*g.d)},d,e);return st},cut(t,{x=0,y=0,s=1}){for(const g of L)g.set(t,{x:-x*g.d,y:-y*g.d,s:1+(s-1)*(.35+.65*g.d)});return st}};return st};
 const put=(g,...n)=>{g.add(...n);return n[0]};
 // a weighty drop: it falls, gives one small hop, rocks and lies still (first contact .2 s after t)
 const fall=(n,t,h,o={})=>{const d=o.d??.2,k=o.hop??Math.min(24,h*.042),r=o.rock??4,p={y:'-='+h};if(o.rot!==undefined)p.rot=o.rot;if(o.s)p.s=o.s;n.from(t,p,d,q=>q*q);n.to(t+d,{y:'-='+k},.085,'out').to(t+d+.085,{y:'+='+k},.1,'in');if(r)n.to(t+d,{rot:'+='+r},.09,'out').to(t+d+.09,{rot:'-='+r},.34,'spring');return n};
 const hop=(n,t,h=44,d=.42)=>{n.to(t,{y:'-='+h},.17,'out');n.to(t+.17,{y:'+='+h},d,'bounce');return n};

 // ---------- the cast ----------
 const tablet=(r,o={})=>S.paper(G.ellipse(0,0,r,r,96),{color:'#a8691a',to:'#6f400e',thick:Math.max(2,r*.12),lift:16,px:0,py:0,plies:0,rough:.4,seed:3,...o,paint:c=>{
  c.fillStyle=lin(c,-r*.7,-r*.8,r*.7,r*.85,[[0,'#ffeeb4'],[.3,'#f6cc5d'],[.62,'#d9992b'],[1,'#8d5513']]);c.beginPath();c.arc(0,0,r*.985,0,7);c.fill();
  if(r>40)for(let i=0;i<72;i++){const a=i/72*6.283;c.strokeStyle=i%2?'rgba(94,54,8,.16)':'rgba(255,246,210,.16)';c.lineWidth=r*.012;c.beginPath();c.moveTo(Math.cos(a)*r*.885,Math.sin(a)*r*.885);c.lineTo(Math.cos(a)*r*.975,Math.sin(a)*r*.975);c.stroke()}
  M.cut(c,G.ellipse(0,0,r*.86,r*.86,90),{color:'#fbd873',to:'#dd9d2e',lift:r*.035,rough:.4,tex:.4});
  M.cut(c,G.ellipse(0,0,r*.78,r*.78,90),{color:'#f3c454',to:'#e0a136',lift:r*.012,rough:.4,tex:.4,rim:.8,sh:.35});
  c.fillStyle=rad(c,-r*.3,-r*.38,0,r*1.2,[[0,'rgba(255,250,222,.62)'],[.4,'rgba(255,240,190,.18)'],[1,'rgba(130,72,6,.26)']]);c.beginPath();c.arc(0,0,r*.78,0,7);c.fill();
  M.foil(c,-r,-r,2*r,2*r,{angle:-38,a:.16});
  if(r>40){speck(c,-r*.7,-r*.7,r*1.4,r*1.4,Math.min(260,r*1.4),8,'rgba(150,88,14,.22)',r*.004,r*.011);speck(c,-r*.7,-r*.7,r*1.4,r*1.4,Math.min(200,r),18,'rgba(255,250,224,.34)',r*.004,r*.010)}
  M.hole(c,G.rrect(-r*.775,-r*.042,r*1.55,r*.084,r*.04),{color:'#a3660f',to:'#c98922',depth:Math.max(1.2,r*.045),rough:.2});
  if(o.mark)engrave(c,'IBU',0,-r*.24,r*.40,{color:'#a9690f',depth:r*.03,ls:.04})}});
 const caplet=(w,h,o={})=>S.paper(G.rrect(-w/2,-h/2,w,h,w*.49),{color:'#a78f62',to:'#7d6640',thick:Math.max(2,w*.13),lift:16,px:0,py:0,plies:0,rough:.4,seed:5,...o,paint:c=>{
  c.fillStyle=lin(c,-w*.5,-h*.4,w*.5,h*.4,[[0,'#fffdf3'],[.45,'#f4e8cc'],[1,'#c4ad7f']]);c.fillRect(-w,-h,2*w,2*h);
  M.cut(c,G.rrect(-w*.42,-h/2+w*.08,w*.84,h-w*.16,w*.41),{color:'#fffaeb',to:'#e9d9b4',lift:w*.05,rough:.4,tex:.35});
  M.cut(c,G.rrect(-w*.355,-h/2+w*.145,w*.71,h-w*.29,w*.35),{color:'#fbf3de',to:'#efe1bf',lift:w*.02,rough:.4,tex:.35,sh:.3});
  c.fillStyle=lin(c,-w*.4,0,w*.4,0,[[0,'rgba(255,255,255,.55)'],[.35,'rgba(255,255,255,.1)'],[1,'rgba(120,90,40,.22)']]);c.beginPath();c.roundRect(-w*.355,-h/2+w*.145,w*.71,h-w*.29,w*.35);c.fill();
  if(w>40)speck(c,-w*.35,-h*.4,w*.7,h*.8,Math.min(200,h*.6),4,'rgba(160,130,80,.25)',w*.005,w*.013);
  M.hole(c,G.rrect(-w*.36,-w*.045,w*.72,w*.09,w*.04),{color:'#b79c68',to:'#d4bd8c',depth:Math.max(1.2,w*.05),rough:.2})}});
 const capsule=(w,h,o={})=>{const R=w/2,J=h*(o.joint??.04),Q=R*.93,out=`M${-R} ${J} L${-R} ${-h/2+R} C${-R} ${-h/2+R*.44} ${-R*.56} ${-h/2} 0 ${-h/2} C${R*.56} ${-h/2} ${R} ${-h/2+R*.44} ${R} ${-h/2+R} L${R} ${J} L${Q} ${J} L${Q} ${h/2-Q} C${Q} ${h/2-Q*.44} ${Q*.56} ${h/2} 0 ${h/2} C${-Q*.56} ${h/2} ${-Q} ${h/2-Q*.44} ${-Q} ${h/2-Q} L${-Q} ${J}Z`;
  return S.paper(out,{color:'#2c4f86',to:'#1d3358',thick:Math.max(2,w*.10),lift:16,px:0,py:0,plies:0,rough:.4,seed:6,...o,paint:c=>{
   c.fillStyle=lin(c,-Q,0,Q,0,[[0,'#eef6ff'],[.2,'#c3d6ee'],[.7,'#8facd2'],[1,'#5f80b0']]);c.fillRect(-w,-h,2*w,2*h);
   const q=Q*.84,inner=`M${-q} ${J-4} L${q} ${J-4} L${q} ${h/2-Q} C${q} ${h/2-Q*.5} ${q*.6} ${h/2-Q*.17} 0 ${h/2-Q*.17} C${-q*.6} ${h/2-Q*.17} ${-q} ${h/2-Q*.5} ${-q} ${h/2-Q}Z`;
   M.hole(c,inner,{color:'#3f639b',to:'#223f70',depth:Math.max(1.5,w*.05),rough:.3});
   clip(c,inner,c=>{const r=rng(o.beads||11),bd=[],n=w<60?60:150,bs=w<60?1.5:1;for(let i=0;i<n*6&&bd.length<n;i++){const b=w*(.042+r()*.026)*bs,x=(r()*2-1)*q,y=J+h*.05+r()*(h/2-J-Q*.1-h*.05);if(bd.every(z=>Math.hypot(z[0]-x,z[1]-y)>(z[2]+b)*.74))bd.push([x,y,b,r()])}
    bd.sort((a,b)=>a[1]-b[1]);const cl=['#f7fbff','#cfe2fb','#8fb9f0','#5b8edb','#f7e3a6'];for(const[x,y,b,k]of bd){const col=cl[Math.floor(k*4.35)];c.fillStyle='rgba(8,20,54,.5)';c.beginPath();c.arc(x+b*.25,y+b*.4,b*1.06,0,7);c.fill();c.fillStyle=rad(c,x-b*.35,y-b*.4,0,b*1.7,[[0,'#ffffff'],[.35,col],[1,mix(col,'navy',.45)]]);c.beginPath();c.arc(x,y,b,0,7);c.fill()}});
   c.fillStyle='rgba(255,255,255,.34)';c.beginPath();c.roundRect(-Q*.72,J+h*.04,Q*.17,h*.30,Q*.08);c.fill();c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.roundRect(-Q*.46,J+h*.04,Q*.07,h*.33,Q*.03);c.fill();
   const cap=`M${-R} ${J} L${-R} ${-h/2+R} C${-R} ${-h/2+R*.44} ${-R*.56} ${-h/2} 0 ${-h/2} C${R*.56} ${-h/2} ${R} ${-h/2+R*.44} ${R} ${-h/2+R} L${R} ${J} C${R*.5} ${J+w*.05} ${-R*.5} ${J+w*.05} ${-R} ${J}Z`;
   M.cut(c,cap,{color:'#7db4f6',to:'#2f68bd',lift:w*.04,rough:.3,tex:.4,paint:c=>{c.fillStyle=lin(c,-R,0,R,0,[[0,'rgba(235,246,255,.55)'],[.22,'rgba(200,226,255,.22)'],[.55,'rgba(20,56,124,0)'],[1,'rgba(8,26,72,.55)']]);c.fillRect(-w,-h,2*w,2*h);
     c.fillStyle='rgba(255,255,255,.62)';c.beginPath();c.roundRect(-R*.70,-h/2+R*.62,R*.17,h*.34-R*.2,R*.085);c.fill();c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.roundRect(-R*.44,-h/2+R*.5,R*.07,h*.36-R*.2,R*.03);c.fill()}});
   c.strokeStyle='rgba(10,30,80,.5)';c.lineWidth=w*.016;c.beginPath();c.moveTo(-R,J-w*.13);c.bezierCurveTo(-R*.5,J-w*.08,R*.5,J-w*.08,R,J-w*.13);c.stroke();c.strokeStyle='rgba(225,240,255,.6)';c.lineWidth=w*.012;c.beginPath();c.moveTo(-R,J-w*.112);c.bezierCurveTo(-R*.5,J-w*.062,R*.5,J-w*.062,R,J-w*.112);c.stroke();
   if(o.mark)engrave(c,'Rx',w*.05,-h*.2,w*.40,{color:'#1c4a94',shc:'2,12,50',depth:w*.025,lip:'rgba(224,240,255,.8)'})}})};
 // root-filled molar: the kit's cutaway tooth, gutta-percha in the canals, a bonded core over the chamber
 const FILL='M-46 -270 C-32 -272 -18 -286 6 -292 C26 -292 40 -286 50 -275 C48 -244 44 -212 52 -186 C60 -168 80 -166 94 -164 C101 -132 92 -98 88 -72 C84 -50 66 -40 37 -35 C14 -41 -14 -41 -37 -35 C-62 -40 -82 -50 -87 -74 C-94 -100 -100 -130 -93 -165 C-80 -167 -60 -168 -52 -186 C-42 -212 -44 -244 -46 -270Z';
 const molar=(o={})=>{const t=K.tooth(S,{pulp:'orange',...o});t.add(S.paper(FILL,{color:'#e6eef9',to:'#aebfd9',lift:4,thick:2,plies:0,rough:.7,paint:c=>{M.plies(c,FILL,{n:2,step:11,color:'#d6e2f2',to:'#f4f8ff',lift:4,rough:.8});M.lines(c,[[[-30,-262],[-8,-246],[6,-250],[30,-264]],[[2,-250],[4,-226],[-3,-206]]],{color:'#7d92b4',w:3.4,a:.6,taper:true,emboss:.6})}}));return t};

 // =====================================================================================================
 // the shop: shelves out of focus, counter, night light. Used for the first and the last picture
 // =====================================================================================================
 const flask=(c,x,y,h,kind,col,o={})=>{c.save();c.translate(x,y);const k=h/300;c.scale(k,k);const dk=mix(col,'ink',.55),lab=(X,Y,W,H)=>{M.cut(c,G.rrect(X,Y,W,H,5),{color:'#e9d8ac',to:'#bfa56c',lift:3,rough:.5,paint:c=>{c.strokeStyle='rgba(110,70,20,.6)';c.lineWidth=2;c.strokeRect(X+6,Y+6,W-12,H-12);c.fillStyle='rgba(60,40,24,.55)';for(let i=0;i<3;i++)c.fillRect(X+W*(.24+.06*(i%2)),Y+H*(.32+i*.17),W*(.52-.12*(i%2)),H*.07)}})};
  const glass=(d)=>M.cut(c,d,{color:mix(col,'white',.12),to:dk,lift:9,rough:.6,paint:c=>{const b=G.bbox(G.svg(d));fillR(c,b.x,b.y+b.h*.42,b.w,b.h,mix(col,'ink',.32));c.fillStyle=lin(c,b.x,0,b.x+b.w,0,[[0,'rgba(255,240,210,.5)'],[.14,'rgba(255,240,210,.08)'],[.6,'rgba(0,0,0,0)'],[1,'rgba(4,6,20,.55)']]);c.fillRect(b.x,b.y,b.w,b.h)}});
  if(kind==='round'){M.cut(c,'M-22 -246 L22 -246 L16 -262 C44 -268 44 -300 0 -300 C-44 -300 -44 -268 -16 -262Z',{color:mix(col,'white',.3),to:dk,lift:5,rough:.5});glass('M-74 0 C-82 0 -86 -8 -86 -18 L-86 -146 C-86 -186 -32 -188 -28 -214 L-28 -234 L28 -234 L28 -214 C32 -188 86 -186 86 -146 L86 -18 C86 -8 82 0 74 0Z');M.cut(c,G.rrect(-40,-246,80,16,7),{color:mix(col,'white',.35),to:dk,lift:4,rough:.4});lab(-60,-132,120,86)}
  else if(kind==='jar'){M.cut(c,'M-66 -238 C-60 -276 -24 -280 -14 -284 C-14 -302 14 -302 14 -284 C24 -280 60 -276 66 -238Z',{color:mix(col,'white',.2),to:dk,lift:6,rough:.5});M.cut(c,'M-62 0 C-96 -20 -92 -80 -78 -118 C-66 -160 -88 -196 -74 -222 L74 -222 C88 -196 66 -160 78 -118 C92 -80 96 -20 62 0Z',{color:col,to:dk,lift:9,rough:.6,paint:c=>{for(const[Y,H]of[[-206,10],[-60,8],[-44,14]])fillR(c,-99,Y,198,H,'rgba(42,84,160,.55)');c.fillStyle=lin(c,-90,0,90,0,[[0,'rgba(255,246,220,.45)'],[.3,'rgba(255,246,220,0)'],[1,'rgba(4,6,20,.55)']]);c.fillRect(-99,-240,198,240)}});M.cut(c,G.rrect(-78,-240,156,20,8),{color:mix(col,'white',.24),to:dk,lift:5,rough:.4});lab(-58,-172,116,74)}
  else if(kind==='tall'){M.cut(c,G.rrect(-16,-300,32,44,5),{color:'#a87a48',to:'#6a4524',lift:4,rough:.6});glass('M-46 0 C-54 0 -56 -8 -56 -16 L-56 -176 C-56 -206 -20 -212 -19 -238 L-19 -258 L19 -258 L19 -238 C20 -212 56 -206 56 -176 L56 -16 C56 -8 54 0 46 0Z');lab(-44,-150,88,92)}
  else{glass('M-54 0 L-54 -128 C-54 -146 -30 -148 -30 -164 L-30 -176 L30 -176 L30 -164 C30 -148 54 -146 54 -128 L54 0Z');M.cut(c,G.rrect(-34,-212,68,40,7),{color:'#d9dfe8',to:'#7f8ba0',lift:5,rough:.4});lab(-46,-112,92,74)}
  c.restore()};
 const shopWall=c=>{fillR(c,-300,500,1700,1000,rad(c,540,900,60,860,[[0,'#8a6238'],[.32,'#5d4536'],[.62,'#332f42'],[1,'#141a31']]));
  // boards
  for(let i=0;i<13;i++){const x=-140+i*112;c.fillStyle='rgba(8,8,22,.34)';c.fillRect(x,500,4,1000);c.fillStyle='rgba(255,222,170,.09)';c.fillRect(x+4,500,2.4,1000)}};
 const shelfRow=(c,Y,list,o={})=>{M.cut(c,G.rect(-220,Y,1540,30),{color:'#6d4629',to:'#3a2215',lift:16,rough:.8,paint:c=>{wood(c,-220,Y,1540,30,{a:'#7a4e2c',b:'#40261a',seed:Y,gap:6,knots:2});fillR(c,-220,Y,1540,4,'rgba(255,220,160,.35)')}});c.fillStyle=lin(c,0,Y+30,0,Y+92,[[0,'rgba(4,5,16,.55)'],[1,'rgba(4,5,16,0)']]);c.fillRect(-220,Y+30,1540,62);
  for(const[x,h,k,col]of list)flask(c,x,Y+1,h,k,col)};
 const AMB='#a8622a',COB='#3a62ad',GRN='#4f7f6a',CRM='#d9c69a',PLM='#6f4a78';
 const ROW1=[[-70,190,'jar',CRM],[52,170,'round',AMB],[150,196,'tall',COB],[250,150,'round',GRN],[350,128,'vial',AMB],[742,134,'vial',COB],[838,168,'round',PLM],[944,190,'jar',CRM],[1050,172,'round',COB],[1150,190,'tall',AMB]];
 const ROW2=[[-60,210,'round',COB],[70,176,'vial',CRM],[180,200,'jar',GRN],[300,176,'tall',AMB],[782,184,'tall',GRN],[900,204,'round',AMB],[1016,176,'vial',PLM],[1130,206,'jar',CRM]];
 const shop=(st)=>{const a=st.layer(.30,{o:0});put(a,plate(540,1430,shopWall));
  const b=st.layer(.5,{o:.1});put(b,soft(-220,560,1540,860,2.6,c=>{shelfRow(c,812,ROW1);shelfRow(c,1092,ROW2);c.globalCompositeOperation='source-atop';fillR(c,-300,500,1700,1000,'rgba(17,19,42,.40)');c.fillStyle=rad(c,540,930,80,560,[[0,'rgba(255,196,110,.20)'],[1,'rgba(255,196,110,0)']]);c.fillRect(-300,500,1700,1000)}));return[a,b]};
 const counter=(c,Y=1318)=>{ // walnut counter seen edge on: a thin lit top, then a quiet dark front for the source line
 M.cut(c,G.rect(-200,Y+8,1480,230),{color:'#3a2318',to:'#170d0b',lift:0,rough:.3,rim:0,paint:c=>{wood(c,-200,Y+8,1480,230,{a:'#46291b',b:'#1c100c',seed:4,gap:10,knots:2,dk:.2,lt:.05});c.fillStyle=lin(c,0,Y+8,0,Y+26,[[0,'rgba(4,3,10,.75)'],[1,'rgba(4,3,10,0)']]);c.fillRect(-200,Y+8,1480,18)}});
 M.cut(c,G.rect(-200,Y,1480,12),{color:'#a5683a',to:'#5a3219',lift:9,rough:.5,paint:c=>{wood(c,-200,Y,1480,12,{a:'#a8693b',b:'#6b3d20',seed:21,gap:5,knots:0});fillR(c,-200,Y,1480,3,'rgba(255,230,178,.6)');c.fillStyle=rad(c,540,Y,20,460,[[0,'rgba(255,212,128,.55)'],[1,'rgba(255,206,120,0)']]);c.fillRect(-200,Y,1480,12)}})};

// =====================================================================================================
 // b1  a spirit level see-saws on a root-filled molar, one pill at each end. "Match": the bubble finds the middle
 // =====================================================================================================
 const t2=B.b2.t0-.26,tI1=at('b1','ibuprofen')-.05,tM1=at('b1','match')-.12,tO1=at('b1','opioid')-.08,tR1=at('b1','root')-.06;
 const s1=stage(-50,-9,t2+.80);shop(s1);
 {const g=s1.layer(.85,{o:.2});put(g,S.glow({x:540,y:930,r:560,color:'#ffbe62',a:.34}))}
 const c1=s1.layer(1,{o:.3});put(c1,plate(1318,1540,c=>counter(c,1318),{shadow:undefined}));
 const TS=.438,CT=1322,PIV=CT-TS*342-TS*286; // root tips on the counter, crown top
 const m1=molar({x:540,y:CT-TS*342,s:TS});c1.add(m1);
 const PY=PIV-40;c1.add(S.paper('M-50 14 L-44 2 C-28 -4 -15 -16 -7 -40 L7 -40 C15 -16 28 -4 44 2 L50 14Z',{x:540,y:PIV+2,px:0,py:0,color:BR[1],to:BR[3],lift:10,thick:4,plies:0,rough:.3,paint:c=>{fillR(c,-60,-44,120,62,lin(c,-46,0,46,0,[[0,BR[2]],[.3,BR[0]],[.55,BR[1]],[1,BR[3]]]));fillR(c,-60,3,120,2,'rgba(70,38,4,.6)');fillR(c,-60,5,120,1.6,'rgba(255,246,206,.7)');screw(c,0,-8,6)}}));
 const beam=S.group({x:540,y:PY-32,px:0,py:32});c1.add(beam);
 const HW=492,HH=31;
 const plank=S.paper(G.rrect(-HW,-HH,2*HW,2*HH,9),{color:'#7d3d22',to:'#3b170f',thick:11,lift:26,plies:0,rough:.5,px:0,py:0,paint:c=>{wood(c,-HW,-HH,2*HW,2*HH,{a:'#96502c',b:'#51230f',seed:12,gap:7,knots:3,dk:.42});
  fillR(c,-HW,-HH,2*HW,4,'rgba(255,224,170,.5)');brass(c,-HW,-HH+2,2*HW,8,'x',{lift:2});brass(c,-HW,HH-9,2*HW,8,'x',{lift:2});
  for(const d of[-1,1]){const X=d*(HW-18);brass(c,X-26,-HH,52,2*HH,'x',{lift:4,r:6});screw(c,X,-14,7,.4*d);screw(c,X,14,7,1.1*d)}
  for(const[X,w,tx]of[[-322,226,'ibuprofen'],[322,158,'opioid']]){M.cut(c,G.rrect(X-w/2,-HH+3,w,2*HH-6,8),{color:'#f6d67e',to:'#b47a28',lift:5,rough:.3,paint:c=>{M.foil(c,X-w/2,-HH,w,2*HH,{a:.32,angle:-24})}});c.strokeStyle='rgba(96,56,8,.55)';c.lineWidth=2;c.beginPath();c.roundRect(X-w/2+6,-HH+9,w-12,2*HH-18,5);c.stroke();engrave(c,tx,X,2,40,{color:'#4c2806',depth:2.4})}
  M.cut(c,G.rrect(-122,-HH+1,244,2*HH-2,9),{color:'#f3cf74',to:'#a56b20',lift:5,rough:.3,paint:c=>M.foil(c,-122,-HH,244,2*HH,{a:.4,angle:-30})});screw(c,-108,0,7,.7);screw(c,108,0,7,.2);
  M.hole(c,G.rrect(-92,-19,184,38,19),{color:'#c8e36a',to:'#8fb53a',depth:8,rough:.2,paint:c=>{c.fillStyle=lin(c,0,-19,0,19,[[0,'rgba(40,70,8,.5)'],[.4,'rgba(255,255,220,.2)'],[1,'rgba(255,255,200,.35)']]);c.fillRect(-99,-22,198,44)}});}});
 const bub=S.paper(G.ellipse(0,0,25,12),{color:'#fbffe6',to:'#d6ef9c',lift:2,thick:0,plies:0,rough:.2,px:0,py:0,x:0,y:-3,paint:c=>{c.strokeStyle='rgba(60,96,12,.6)';c.lineWidth=2.4;c.beginPath();c.ellipse(0,0,23,10.5,0,0,7);c.stroke();c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(-8,-4,8,3,0,0,7);c.fill()}});
 const lens=S.paper(G.rrect(-92,-19,184,38,19),{color:'#ffffff',lift:0,thick:0,rim:0,plies:0,shadow:0,rough:0,tex:0,lit:0,px:0,py:0,a:.98,print:false,paint:c=>{c.globalCompositeOperation='copy';c.clearRect(-200,-60,400,120);c.globalCompositeOperation='source-over';c.fillStyle='rgba(30,52,6,.85)';for(const X of[-33,29])c.fillRect(X,-19,4,38);c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.roundRect(-80,-15,160,6,3);c.fill()}});
 beam.add(plank,bub);
 // the lines of the vial lie over the bubble
 beam.add(S.dyn(c=>{c.fillStyle='rgba(30,52,6,.85)';for(const X of[-33,29])c.fillRect(X,-18,4,36);c.fillStyle='rgba(255,255,255,.42)';c.beginPath();c.roundRect(-78,-15,156,5.5,3);c.fill()}));S.nodes=S.nodes.filter(n=>n!==lens);
 const p1=tablet(128,{x:-322,y:-HH-128-7,mark:true,lift:20}),o1=capsule(138,260,{x:322,y:-HH-130-7,mark:true,lift:20});beam.add(p1,o1);
 // motion: the capsule rides high until "match" (rot<0 lifts the right side)
 beam.set(-9,{rot:-6.6});bub.set(-9,{x:62});p1.set(-9,{rot:-3});
 beam.to(-.15,{rot:-4.9},.5,'sine').to(tI1+.05,{rot:-6.6},.3,'out').to(tI1+.35,{rot:-5.6},.45,'sine').to(tM1,{rot:0},1.15,'spring');
 bub.to(tM1+.08,{x:0},1.35,'spring');p1.to(tM1,{rot:5},.25,'out').to(tM1+.25,{rot:0},.7,'spring');o1.to(tM1,{rot:-5},.25,'out').to(tM1+.25,{rot:0},.8,'spring');
 p1.to(tI1,{y:'-=26'},.16,'out').to(tI1+.16,{y:'+=26'},.3,'bounce');
 o1.to(tO1+.18,{y:'-=22'},.15,'out').to(tO1+.33,{y:'+=22'},.3,'bounce');beam.to(tO1+.55,{rot:1.5},.14,'out').to(tO1+.69,{rot:0},.7,'spring');bub.to(tO1+.55,{x:-14},.16,'out').to(tO1+.71,{x:0},.9,'spring');
 S.sfx(tI1+.2,'tap',.6);S.sfx(tM1,'whoosh',.5);S.sfx(tM1+.36,'thud',.7);S.sfx(tO1+.42,'tap',.6);
 // the filled canals light up on "root canal"
 {const g=S.glow({x:6,y:110,r:300,color:'#ff9a3c',a:0});m1.add(g);g.to(tR1,{a:.75},.3,'out').to(tR1+.5,{a:.28},.7,'sine');m1.to(tR1,{s:TS*1.03},.16,'out').to(tR1+.16,{s:TS},.4,'spring');S.sfx(tR1,'pop',.4)}
 {const f=s1.layer(1.7,{o:9});put(f,soft(-140,1040,1400,420,7,c=>{ // mortar on the left, bottle on the right, both dark and close
   M.cut(c,G.strip([[120,1210],[214,1086]],[40,54]),{color:'#2b2430',to:'#141226',lift:0});M.cut(c,'M-120 1190 L176 1190 C168 1316 116 1370 86 1388 L110 1460 L-120 1460Z',{color:'#2a2333',to:'#10101f',lift:0,paint:c=>{fillR(c,-120,1190,300,10,'rgba(255,196,110,.5)');fillR(c,-120,1236,300,5,'rgba(255,196,110,.22)')}});
   M.cut(c,'M948 1460 L948 1236 C948 1186 1012 1182 1014 1140 L1014 1104 L1120 1104 L1240 1104 L1240 1460Z',{color:'#1f2640',to:'#0c1022',lift:0,paint:c=>{c.fillStyle=lin(c,948,0,1010,0,[[0,'rgba(150,190,250,.42)'],[1,'rgba(150,190,250,0)']]);c.fillRect(940,1100,80,400)}});M.cut(c,G.rrect(996,1078,200,34,10),{color:'#2b3352',to:'#12172c',lift:0})},{res:.4}))}
 s1.move(-.2,{s:1.035,y:11},B.b1.t1+.2,'sine');
 S.coverAt=B.b1.t1-.12;S.coverCam={s:1.03,x:15,y:50};

 // =====================================================================================================
 // b2  a wall of exactly 100 drawers, one root canal patient each. Fifteen spring open with an opioid inside
 // =====================================================================================================
 // small root-filled molar for cards and emblems, 100 units tall
 const MINI='M-34 -44 C-30 -54 -16 -52 -10 -46 C-4 -42 4 -42 10 -46 C16 -52 30 -54 34 -44 C40 -28 34 -10 28 0 C28 20 24 44 16 56 C10 60 8 52 8 40 C7 26 5 18 0 18 C-5 18 -7 26 -8 40 C-8 52 -10 60 -16 56 C-24 44 -28 20 -28 0 C-34 -10 -40 -28 -34 -44Z';
 const mini=(c,x,y,s,o={})=>{c.save();c.translate(x,y);c.scale(s,s);M.cut(c,MINI,{color:o.enamel||'#fbf6ea',to:'#d3bb92',lift:o.lift??5,rough:.3,tex:.3});
  M.cut(c,'M-24 -20 C-14 -16 14 -16 24 -20 C24 -4 24 14 20 30 C18 42 14 50 13 46 C12 28 8 10 0 10 C-8 10 -12 28 -13 46 C-14 50 -18 42 -20 30 C-24 14 -24 -4 -24 -20Z',{color:'#e4bd7d',to:'#b98645',lift:2,rough:.3,tex:.3});
  if(o.fill!==false){c.strokeStyle='#e8762a';c.lineCap='round';c.lineWidth=6.5;c.beginPath();c.moveTo(-9,-8);c.quadraticCurveTo(-15,10,-16,44);c.moveTo(9,-8);c.quadraticCurveTo(15,10,16,44);c.stroke();M.cut(c,'M-13 -46 L13 -46 L11 -28 L17 -18 L13 -6 L-13 -6 L-17 -18 L-11 -28Z',{color:'#e9f0fb',to:'#a9bbd8',lift:2,rough:.2,tex:.3})}c.restore()};
 const link=(c,x0,y0,x1,y1,r=6)=>{const L=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y1-y0,x1-x0),n=Math.max(2,Math.round(L/(r*1.55)));c.save();c.translate(x0,y0);c.rotate(a);for(const p of[0,1])for(let i=p;i<n;i+=2){const X=(i+.5)*L/n;c.fillStyle='rgba(10,8,20,.35)';c.beginPath();c.ellipse(X+1,r*.45,r*1.05,r*(p?.34:.72),0,0,7);c.fill();c.lineWidth=r*.42;c.strokeStyle=p?'#b27a28':'#f1c863';c.beginPath();c.ellipse(X,0,r*.95,r*(p?.14:.56),0,0,7);c.stroke();c.lineWidth=r*.14;c.strokeStyle='rgba(255,246,206,.75)';c.beginPath();c.ellipse(X,-r*.08,r*.95,r*(p?.14:.56),0,3.5,5.9);c.stroke()}c.restore()};
 const DX=322,DY=640,DW=72,DH=69,LIT=[3,8,14,21,27,35,40,46,52,59,63,68,77,81,84],dc=i=>[DX+(i%10+.5)*DW,DY+(Math.floor(i/10)+.5)*DH];
 // one drawer front, centred on 0,0
 const front=(c,x,y,i)=>{c.save();c.translate(x,y);const w=DW-7,h=DH-7,r=rng(i*7+5),k=r();const a=mix('#a0643a','#7c4526',k),b=mix('#5d331d','#432213',k);
  M.cut(c,G.rrect(-w/2,-h/2,w,h,3),{color:a,to:b,lift:5,rough:.4,paint:c=>{wood(c,-w/2,-h/2,w,h,{a,b,seed:i*3+2,gap:4.6,knots:k>.72?1:0,dk:.3});fillR(c,-w/2,-h/2,w,1.8,'rgba(255,224,176,.55)');fillR(c,-w/2,h/2-2.4,w,2.4,'rgba(20,6,0,.45)')}});
  c.strokeStyle='rgba(28,10,2,.55)';c.lineWidth=1.3;c.strokeRect(-w/2+5,-h/2+5,w-10,h-10);c.strokeStyle='rgba(255,220,170,.24)';c.lineWidth=1;c.strokeRect(-w/2+6.2,-h/2+6.2,w-10,h-10);
  M.cut(c,G.rrect(-17,-h/2+7.5,34,35,2.5),{color:'#f0c765',to:'#8f5c1a',lift:2.4,rough:.2,tex:.3});fillR(c,-14,-h/2+10.5,28,29,'#f5ecd6');fillR(c,-14,-h/2+10.5,28,3,'rgba(80,50,10,.35)');mini(c,0,-h/2+25.4,.232,{lift:1.4});
  c.fillStyle='rgba(18,5,0,.45)';c.beginPath();c.ellipse(1.6,h/2-7.4,6.4,5.4,0,0,7);c.fill();c.fillStyle=rad(c,-1.8,h/2-12.2,.2,7.4,[[0,'#fffbe2'],[.35,'#f0c55c'],[1,'#74450f']]);c.beginPath();c.arc(0,h/2-10.2,5.3,0,7);c.fill();c.restore()};
 const cabinet=(c,L)=>{const x0=L?-150:540,x1=L?540:1230;c.save();c.beginPath();c.rect(x0,540,x1-x0,900);c.clip();
  fillR(c,x0,540,x1-x0,900,lin(c,0,560,0,1420,[[0,'#2c4270'],[.5,'#1d2f56'],[1,'#121d39']]));const r=rng(L?3:4);for(let i=0;i<240;i++){c.fillStyle=`rgba(${r()>.5?'150,180,240':'4,8,24'},.05)`;c.fillRect(x0+r()*700,540+r()*900,1+r()*1.5,60+r()*240)}
  // carcass round the drawers
  M.cut(c,G.rrect(DX-15,DY-15,DW*10+30,DH*10+30,6),{color:'#e2b253',to:'#8a5a1e',lift:7,rough:.3,paint:c=>M.foil(c,DX-20,DY-20,DW*10+40,DH*10+40,{a:.25})});
  M.hole(c,G.rrect(DX-7,DY-7,DW*10+14,DH*10+14,3),{color:'#1a0d0a',to:'#0c0608',depth:9,rough:.3});
  for(let i=0;i<100;i++){const[x,y]=dc(i);if(L?x<540:x>540){if(LIT.includes(i)){ // an open drawer: lit velvet box behind the front
      M.hole(c,G.rect(x-DW/2+4,y-DH/2+4,DW-8,DH-8),{color:'#ffd98a',to:'#a85c1c',depth:8,rough:.2,paint:c=>{c.fillStyle=rad(c,x,y-6,2,42,[[0,'#fff3c8'],[.5,'#ffc766'],[1,'#a4561a']]);c.fillRect(x-DW/2,y-DH/2,DW,DH);c.strokeStyle='rgba(90,40,6,.5)';c.lineWidth=2;c.beginPath();c.moveTo(x-DW/2,y-DH/2);c.lineTo(x-DW/2+13,y-DH/2+13);c.lineTo(x+DW/2-13,y-DH/2+13);c.lineTo(x+DW/2,y-DH/2);c.stroke()}})}
    else front(c,x,y,i)}}
  // plinth and cornice
  M.cut(c,G.rect(x0,1352,x1-x0,90),{color:'#24365e',to:'#0f1830',lift:9,rough:.4});brass(c,x0,1350,x1-x0,8,'x',{lift:3,r:1});brass(c,x0,1378,x1-x0,4,'x',{lift:2,r:1});
  M.cut(c,G.rect(x0,540,x1-x0,72),{color:'#304879',to:'#1a2a4e',lift:9,rough:.4});brass(c,x0,606,x1-x0,8,'x',{lift:3,r:1});
  if(L){ // glazed niche for the tooth
   M.cut(c,G.rrect(-3,636,300,700,10),{color:'#2f4778',to:'#182748',lift:6,rough:.4});c.strokeStyle='rgba(240,196,96,.75)';c.lineWidth=2.4;c.beginPath();c.roundRect(9,648,276,676,7);c.stroke();
   const arch=(X,Y,W,H)=>`M${X} ${Y+H} L${X} ${Y+W/2} C${X} ${Y+W*.2} ${X+W*.2} ${Y} ${X+W/2} ${Y} C${X+W*.8} ${Y} ${X+W} ${Y+W*.2} ${X+W} ${Y+W/2} L${X+W} ${Y+H}Z`;
   M.cut(c,arch(23,664,248,644),{color:'#ecbf5c',to:'#8a5a1e',lift:5,rough:.3,paint:c=>M.foil(c,20,660,256,650,{a:.3})});
   M.hole(c,arch(33,674,228,626),{color:'#3a2140',to:'#1c1230',depth:14,rough:.4,paint:c=>{c.fillStyle=rad(c,147,1080,20,300,[[0,'#f3b45a'],[.38,'#a35a3c'],[1,'rgba(40,20,50,0)']]);c.fillRect(20,660,260,660);for(let i=0;i<13;i++){const X=33+i*19;c.fillStyle='rgba(10,4,20,.22)';c.fillRect(X,660,3,650);c.fillStyle='rgba(255,220,160,.10)';c.fillRect(X+3,660,2,650)}}});
   M.cut(c,G.rect(33,1282,228,22),{color:'#8d5a34',to:'#4c2a18',lift:8,rough:.4,paint:c=>wood(c,33,1282,228,22,{seed:8,gap:5,a:'#9c6338',b:'#5a321c'})})}
  c.fillStyle=lin(c,540-(L?90:0),0,540+(L?0:90),0,L?[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.18)']]:[[0,'rgba(0,0,0,.18)'],[1,'rgba(0,0,0,0)']]);c.fillRect(540-(L?90:0),540,90,900);
  c.fillStyle=rad(c,420,930,120,860,[[0,'rgba(255,208,130,.16)'],[.5,'rgba(255,208,130,0)'],[1,'rgba(4,6,22,.5)']]);c.fillRect(x0,540,x1-x0,900);c.restore()};
 const t3=B.b3.t0-.34,s2=stage(-40,t2,t3+.75);
 const c2=s2.layer(1,{o:0}),hL=S.group({px:0,py:0}),hR=S.group({px:0,py:0});c2.add(hL,hR);
 hL.add(plate(545,1435,c=>cabinet(c,true),{x0:-140,x1:540,res:2,shadow:undefined,lift:10}));hR.add(plate(545,1435,c=>cabinet(c,false),{x0:540,x1:1220,res:2,shadow:undefined,lift:10}));
 hL.set(t2,{x:-760}).to(t2,{x:0},.52,'in').to(t2+.52,{x:-9},.09,'out').to(t2+.61,{x:0},.12,'in');hR.set(t2,{x:760}).to(t2,{x:0},.52,'in').to(t2+.52,{x:9},.09,'out').to(t2+.61,{x:0},.12,'in');
 S.sfx(t2,'whoosh',.8);S.sfx(t2+.5,'thud',1);
 const m2=molar({x:147,y:1160,s:.40});hL.add(m2);
 // open drawers
 const t15=at('b2','15%')-.12,tRC=at('b2','root')-.05,tPr=at('b2','prescribed')-.1,tO2=at('b2','opioid')-.06,rk=rng(5),ord=LIT.map((v,i)=>[rk(),i]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
 LIT.forEach((i,q)=>{const[x,y]=dc(i),h=x<540?hL:hR,t=t15+ord[q]*.045;
  const cp=capsule(33,64,{x,y:y-14,res:2,lift:10,beads:q+3});h.add(cp);cp.from(t+.06,{y:'+=34',s:.7},.34,'back');
  const f=S.paper(G.rrect(-DW/2+3.5,-DH/2+3.5,DW-7,DH-7,3),{color:'#8a5430',plies:0,rough:0,thick:0,rim:0,lit:.25,tex:.45,res:2,lift:1,x,y,px:0,py:0,paint:c=>{front(c,0,0,i);c.fillStyle=rad(c,420-x,930-y,120,860,[[0,'rgba(255,208,130,.16)'],[.5,'rgba(255,208,130,0)'],[1,'rgba(4,6,22,.5)']]);c.fillRect(-50,-50,100,100)}});h.add(f);f.to(t,{y:'+=25',s:1.13,lift:18},.3,'back');
  S.sfx(t,'tap',.35);cp.to(tO2+(x-DX)/720*.22,{y:'-=15'},.13,'out').to(tO2+(x-DX)/720*.22+.13,{y:'+=15'},.3,'bounce')});
 // the count hangs in front of the niche
 const sign=(x,y,w,h,ch,paint)=>{const g=S.group({x,y,px:0,py:-ch});g.add(S.dyn(c=>{for(const d of[-1,1])link(c,d*w*.36,-ch,d*w*.36,8,6.5)}));g.add(S.paper(G.rrect(-w/2,0,w,h,10),{color:'#f1c763',to:'#8f5c1a',lift:20,thick:6,plies:0,rough:.4,px:0,py:0,paint:c=>{M.foil(c,-w/2,0,w,h,{a:.3});M.cut(c,G.rrect(-w/2+8,8,w-16,h-16,6),{color:'#26407a',to:'#152449',lift:-3,rough:.3});c.strokeStyle='rgba(8,14,34,.7)';c.lineWidth=2;c.beginPath();c.roundRect(-w/2+8,8,w-16,h-16,6);c.stroke();c.strokeStyle='rgba(244,204,112,.55)';c.lineWidth=1.6;c.beginPath();c.roundRect(-w/2+15,15,w-30,h-30,4);c.stroke();for(const[X,Y]of[[-1,0],[1,0],[-1,1],[1,1]])screw(c,X*(w/2-19),Y?h-19:19,4.4,X+Y);if(paint)paint(c)}}));return g};
 const sg1=sign(147,712,266,176,120,null),n15=S.text('15%',{size:124,x:0,y:90,color:'#ffdf85',to:'#c98a2c',thick:4,lift:8,px:0,py:0});sg1.add(n15);
 const sg2=sign(147,906,266,124,34,c=>{for(const[tx,y,k]of[['prescribed',53,'#fff3d2'],['an opioid',95,'#9cc8ff']]){print(c,tx,1.4,y+2,40,'rgba(2,8,28,.8)');print(c,tx,0,y,40,k)}});
 hL.add(sg2,sg1);sg1.from(t15,{y:'-=420',rot:9},.62,'back');sg1.to(t15+.5,{rot:-3},.3,'sine').to(t15+.8,{rot:0},.9,'spring');sg2.from(tPr,{y:'-=190',rot:-7},.42,'back');sg2.to(tPr+.4,{rot:0},.8,'spring');S.sfx(t15,'whoosh',.5);S.sfx(t15+.45,'thud',.6);S.sfx(tPr+.25,'tap',.7);
 {const g=S.glow({x:0,y:60,r:320,color:'#ff9a3c',a:0});m2.add(g);g.to(tRC,{a:.7},.3,'out').to(tRC+.6,{a:.2},.8,'sine');m2.to(tRC,{y:'-=24'},.17,'out').to(tRC+.17,{y:'+=24'},.38,'bounce')}
 // camera: close on the drawers, back to see all hundred
 s2.cut(t2,{s:1.9,x:150,y:-20});s2.move(at('b2','us')-.2,{s:1,x:0,y:0},1.15,'io');s2.move(t15+1.2,{s:1.025},3,'sine');
 hL.to(t3,{x:-800},.7,'io');hR.to(t3,{x:800},.7,'io');S.sfx(t3,'whoosh',.8);

 // =====================================================================================================
 // b3  a colossal balance over the 1,815 people of the trial; its foot is the impacted wisdom tooth they came for
 // =====================================================================================================
 const W3='M-122 -62 C-150 -108 -190 -150 -188 -214 C-186 -262 -166 -300 -128 -306 C-98 -310 -78 -288 -54 -270 C-34 -290 -14 -300 12 -300 C40 -298 54 -280 74 -264 C94 -286 116 -298 142 -292 C178 -284 192 -246 188 -206 C182 -150 148 -108 124 -62 C134 0 128 70 100 130 C76 182 60 226 66 262 C60 286 36 280 22 262 C6 240 -4 206 -14 180 C-20 214 -34 250 -56 262 C-76 270 -84 250 -82 226 C-94 170 -128 90 -134 20 C-134 -10 -128 -40 -122 -62Z',
  W3D='M-110 -58 C-130 -104 -152 -140 -150 -186 C-146 -236 -108 -244 -52 -212 C-10 -238 30 -238 74 -206 C120 -238 152 -216 150 -174 C142 -134 126 -100 110 -58 C118 6 110 70 86 122 C64 170 48 210 44 244 C24 232 6 196 -8 150 C-22 190 -40 226 -62 240 C-70 190 -112 90 -118 20 C-118 -10 -114 -36 -110 -58Z',
  W3P='M-78 -70 C-90 -110 -92 -140 -86 -160 C-60 -126 50 -126 82 -160 C92 -130 84 -96 78 -66 C84 -10 66 60 46 116 C36 150 34 180 34 206 C20 176 4 140 -6 96 C-14 150 -34 184 -50 206 C-52 160 -82 70 -86 6 C-88 -20 -82 -46 -78 -70Z';
 const wisdomTooth=c=>{M.cut(c,G.offset(G.svg(W3),17),{color:'#7c2f36',to:'#4e1c2a',lift:5,rough:.5});M.cut(c,G.offset(G.svg(W3),9),{color:'#e7b9a0',to:'#b9785f',lift:2,rough:.5});
  M.cut(c,W3,{color:'#e8c68c',to:'#b98847',lift:9,rough:.6,paint:c=>{const E1='M-260 -340 L260 -340 L260 -120 C190 -40 150 -70 122 -54 C60 -84 -60 -84 -120 -54 C-150 -70 -190 -40 -260 -120Z';M.cut(c,E1,{color:'#fffaf0',to:'#d9c4a0',lift:5,rough:.4,paint:c=>{const L=[];for(let i=0;i<26;i++){const y=-300+i*10;L.push([[-190,y+16],[-100,y-4],[0,y+10],[100,y-4],[190,y+16]])}M.lines(c,L,{color:'#a98a58',w:1.6,a:.34});M.lines(c,L.map(p=>p.map(([x,y])=>[x,y+3])),{color:'#ffffff',w:1.6,a:.7})}})}});
  M.cut(c,W3D,{color:'#edcf98',to:'#c4924e',lift:4,rough:.5,paint:c=>{const L=[];for(let i=0;i<70;i++){const y=-236+i*7;for(const d of[-1,1])L.push([[d*20,y+10],[d*70,y],[d*160,y-16]])}M.lines(c,L,{color:'#7e5120',w:1.5,a:.34});M.lines(c,L.map(p=>p.map(([x,y])=>[x,y+2.4])),{color:'#fff2d0',w:1.3,a:.45})}});
  M.hole(c,W3P,{color:'#d9535a',to:'#8c2230',depth:12,rough:.5,paint:c=>{speck(c,-100,-170,200,380,260,6,'rgba(255,214,204,.28)',1.4,3.6);
   const L=[[-54,206,-50,120,-52,40,-44,-40],[38,204,30,120,34,40,26,-40]];for(const[x0,y0,x1,y1,x2,y2,x3,y3]of L)for(const[k,o,w]of[['#7b1730',0,15],['#3f66b4',-13,9],['#f2bd48',12,8]]){const p=[];for(let i=0;i<=16;i++){const t=i/16,u=1-t;p.push([u*u*u*x0+3*u*u*t*x1+3*u*t*t*x2+t*t*t*x3+o*(.3+t*.9),u*u*u*y0+3*u*u*t*y1+3*u*t*t*y2+t*t*t*y3])}M.lines(c,[p.reverse()],{color:k,w,taper:.6,emboss:.35});const[X,Y]=p[0];for(const[dx,dy]of[[-20,-48],[-4,-60],[16,-46]])M.lines(c,[[[X,Y],[X+dx*.5+o*.4,Y+dy*.55],[X+dx+o*.9,Y+dy]]],{color:k,w:w*.62,taper:true,emboss:.3})}}})};
 const bone=(c,shape,o={})=>{const s=typeof shape==='string'?G.svg(shape):shape;M.cut(c,s,{color:o.color||'#ecd2a2',to:o.to||'#b98b52',lift:o.lift??8,rough:o.rough??.8,paint:c=>{M.trabecle(c,s,{seed:o.seed||5,pitch:o.pitch||26,open:o.open??.9,keep:o.keep});if(o.paint)o.paint(c)}})};
 const people=(L,tint)=>{ // exactly 909 on the left, 906 on the right
  const N=L?909:906,R=22,rows=[...Array(R)].map((_,k)=>{const y=1146+k*11.3,s=.80+k*.028,out=y<1288;return{y,s,a:L?-92:(out?774:548),b:L?(out?306:532):1172}});
  let lo=6,hi=30;const cnt=f=>rows.reduce((n,r)=>n+Math.floor((r.b-r.a)/(f*r.s)),0);for(let i=0;i<40;i++){const f=(lo+hi)/2;cnt(f)>=N?lo=f:hi=f}const P=[],r=rng(L?21:22);let extra=cnt(lo)-N;rows.forEach((q,k)=>{let n=Math.floor((q.b-q.a)/(lo*q.s));if(extra>0&&k%2){n--;extra--}for(let i=0;i<n;i++)P.push([q.a+(i+.5+(r()-.5)*.5+(k%2)*.35)*(q.b-q.a)/n,q.y+(r()-.5)*5,q.s*(.93+r()*.16),r(),r(),r()])});while(P.length>N)P.pop();
  P.sort((a,b)=>a[1]-b[1]);const cl=tint?(L?['#ffe08a','#f4c04c','#e3a236','#c98228','#fff0bb']:['#a9d0ff','#6ea8f5','#4a86dd','#2f64b8','#d2e6ff']):['#c8d2ea','#8d9fcb','#6a7db0','#d9c9b4','#a58a8e','#8a7ba8','#55689c'],sk=['#f3cfae','#d9a57c','#a8714a','#6e452d','#f7dcc0'],hr=['#2b1d18','#5b3a22','#8a5a2c','#1a1418','#b9a08a','#c98a3c'];
  return Object.assign(c=>{for(const[x,y,s,a,b,d]of P){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='rgba(5,8,26,.42)';c.beginPath();c.ellipse(2.4,1.5,8.4,15,0,0,7);c.fill();c.fillStyle=cl[Math.floor(a*cl.length)];c.beginPath();c.moveTo(-7.6,18);c.bezierCurveTo(-8.4,0,-6.4,-7,0,-7);c.bezierCurveTo(6.4,-7,8.4,0,7.6,18);c.closePath();c.fill();c.fillStyle='rgba(6,10,34,.24)';c.beginPath();c.moveTo(7.6,18);c.bezierCurveTo(8.4,0,6.4,-7,0,-7);c.bezierCurveTo(4,-4,4,4,3.2,18);c.closePath();c.fill();c.strokeStyle='rgba(255,250,232,.5)';c.lineWidth=.9;c.beginPath();c.moveTo(-7.4,10);c.bezierCurveTo(-7.8,0,-6,-6.4,-1,-6.8);c.stroke();
    c.fillStyle=sk[Math.floor(b*5)];c.beginPath();c.arc(0,-11.6,5,0,7);c.fill();c.fillStyle=tint?cl[Math.floor((a*7+d*3)%1*cl.length)]:hr[Math.floor(d*6)];c.beginPath();c.arc(0,-12.4,tint?5.6:5.2,Math.PI*(d>.5?.96:.88),Math.PI*(d>.5?2.04:2.2));c.fill();if(d>.55&&!tint){c.beginPath();c.ellipse(d>.8?-4.4:4.4,-9.6,1.7,4.4,0,0,7);c.fill()}c.restore()}
   c.globalCompositeOperation='source-atop';c.fillStyle=rad(c,540,1130,120,640,[[0,tint?'rgba(255,244,214,.12)':'rgba(255,236,190,.16)'],[.4,'rgba(10,14,44,.12)'],[1,tint?'rgba(8,10,36,.52)':'rgba(8,10,36,.66)']]);c.fillRect(-200,1100,1500,400);c.fillStyle=lin(c,0,1290,0,1400,[[0,'rgba(8,12,38,0)'],[1,'rgba(8,12,38,.66)']]);c.fillRect(-200,1100,1500,400);c.globalCompositeOperation='source-over'},{count:P.length})};
 const crowd=L=>{const x0=L?-110:520,w=664,y0=1118,h=310,res=1.5*LO,cv=[null,null];const n=S.dyn((c,t)=>{const bake=i=>cv[i]||(cv[i]=(()=>{const a=createCanvas(Math.ceil(w*res),Math.ceil(h*res)),q=a.getContext('2d');q.scale(res,res);q.translate(-x0,-y0);people(L,i===1)(q);return a})());const m=n.get('m',t);if(m<1)c.drawImage(bake(0),x0,y0,w,h);if(m>0){c.save();c.beginPath();const R=m*820;c.ellipse(540,1100,R,R,0,0,7);c.clip();c.drawImage(bake(1),x0,y0,w,h);c.restore()}});return n};
 {const a=people(true).count,b=people(false).count;if(a!==909||b!==906)throw Error('crowd count '+a+' '+b)}

 const t4=B.b4.t0-.30,s3=stage(-45,t3-.05,t4+.85); // behind the cabinet, whose two halves open on it like doors

 // the hall: one tall window, dusk outside
 const WIN='M300 1080 L300 770 C300 640 410 566 540 540 C670 566 780 640 780 770 L780 1080Z';
 put(s3.layer(.35,{o:0}),plate(530,1440,c=>{fillR(c,-200,520,1500,940,lin(c,0,560,0,1420,[[0,'#2f3b74'],[.55,'#222b5a'],[1,'#141a3c']]));for(let i=0;i<9;i++){const y=600+i*92;for(let k=0;k<9;k++){const x=-180+k*180+(i%2)*90;c.strokeStyle='rgba(8,10,34,.34)';c.lineWidth=3;c.strokeRect(x,y,180,92);c.strokeStyle='rgba(170,184,240,.10)';c.lineWidth=1.6;c.strokeRect(x+3,y+3,176,88)}}
  for(const X of[150,930]){M.cut(c,G.rect(X-52,520,104,900),{color:'#3d4b8c',to:'#232d60',lift:14,rough:.6,paint:c=>{for(let i=0;i<5;i++){fillR(c,X-42+i*18,520,9,900,'rgba(10,14,46,.36)');fillR(c,X-33+i*18,520,2,900,'rgba(180,196,250,.2)')}}})}
  M.cut(c,G.offset(G.svg(WIN),24),{color:'#5a68ae',to:'#313c78',lift:14,rough:.6});M.cut(c,G.offset(G.svg(WIN),10),{color:'#3b468a',to:'#252e62',lift:6,rough:.6});
  M.hole(c,WIN,{color:'#9cc0f4',to:'#f3c49a',depth:16,rough:.4,paint:c=>{fillR(c,280,530,520,560,lin(c,0,560,0,1080,[[0,'#6f97dc'],[.45,'#a9c4ee'],[.75,'#f3d3b0'],[1,'#f0a878']]));c.fillStyle=rad(c,640,800,6,230,[[0,'rgba(255,250,226,.95)'],[.2,'rgba(255,244,206,.55)'],[1,'rgba(255,240,200,0)']]);c.fillRect(280,530,520,560);
    for(const[y,k,sd,al]of[[905,'#c4b4dc',2,.75],[960,'#a48fc4',3,.85],[1015,'#7c6fae',4,.95]]){const n=noise1(sd);const p=[[270,1100]];for(let x=270;x<=810;x+=18)p.push([x,y+n(x/70)*22]);p.push([810,1100]);M.cut(c,[p],{color:k,to:'#54508c',lift:5,rough:.5,a:al})}}});
  // tracery
  const bar=(p,w=11)=>M.cut(c,G.strip(p,w),{color:'#4a589c',to:'#28326a',lift:6,rough:.4});for(const X of[380,460,540,620,700])bar([[X,1080],[X,X===540?546:600]],9);bar([[300,770],[780,770]],12);bar([[300,930],[780,930]],10);
 }));
 {const g=s3.layer(.55,{o:.1});put(g,soft(-160,540,1400,900,10,c=>{for(const[a,b,d,e,k]of[[360,470,-120,170,.20],[500,590,250,520,.16],[640,720,640,930,.20]]){c.fillStyle=lin(c,(a+b)/2,640,(d+e)/2,1400,[[0,`rgba(255,226,180,${k})`],[1,'rgba(255,226,180,0)']]);c.beginPath();c.moveTo(a,620);c.lineTo(b,620);c.lineTo(e,1420);c.lineTo(d,1420);c.fill()}},{blend:'screen',res:.3}));put(g,S.glow({x:540,y:960,r:440,color:'#ffd79a',a:.42}))}
 {const g=s3.layer(.85,{o:.15});put(g,plate(1168,1440,c=>{fillR(c,-200,1168,1500,280,lin(c,0,1168,0,1420,[[0,'#39478a'],[1,'#141a3c']]));for(let i=-14;i<=14;i++){const x0=540+i*62,x1=540+i*150;c.strokeStyle='rgba(8,10,34,.5)';c.lineWidth=3;c.beginPath();c.moveTo(x0,1168);c.lineTo(x1,1440);c.stroke()}for(const y of[1186,1210,1243,1288,1350]){c.fillStyle='rgba(8,10,34,.4)';c.fillRect(-200,y,1500,3);c.fillStyle='rgba(190,204,255,.12)';c.fillRect(-200,y+3,1500,1.6)}
   M.cut(c,'M486 1168 L594 1168 L640 1440 L440 1440Z',{color:'#b8474f',to:'#6d2136',lift:5,rough:.5,paint:c=>{c.strokeStyle='rgba(248,206,110,.85)';c.lineWidth=4;c.beginPath();c.moveTo(496,1160);c.lineTo(456,1445);c.moveTo(584,1160);c.lineTo(624,1445);c.stroke()}})}))}
 // ---- balance
 const c3=s3.layer(1,{o:.2}),BY=694,ARM=385,CH=276;
 c3.add(S.paper('M514 700 L566 700 L572 812 L586 830 L586 1100 L494 1100 L494 830 L508 812Z',{px:540,py:985,color:BR[1],to:BR[3],thick:7,lift:16,plies:0,rough:.4,res:1.6,paint:c=>{fillR(c,480,690,120,420,lin(c,494,0,586,0,[[0,BR[3]],[.18,BR[0]],[.42,BR[1]],[.75,BR[2]],[1,BR[4]]]));for(let i=0;i<4;i++){fillR(c,517+i*13,712,3.4,92,'rgba(70,38,4,.42)');fillR(c,520.4+i*13,712,1.6,92,'rgba(255,246,206,.55)')}for(const[y,h,w]of[[804,12,42],[818,9,52],[702,10,34]])brass(c,540-w,y,2*w,h,'x',{lift:4,r:4})}}));
 // ivory scale behind the pointer
 c3.add(S.paper('M446 776 C476 806 604 806 634 776 L622 752 C594 776 486 776 458 752Z',{px:540,py:985,color:'#f7ecd2',to:'#cdb68a',lift:9,thick:3,plies:0,rough:.4,res:2,paint:c=>{for(let i=-6;i<=6;i++){const a=i*.115,cx=540,cy=610;const r0=176,r1=i%3?165:158;c.strokeStyle=i?'#5b4420':'#c2402e';c.lineWidth=i?(i%3?1.6:2.4):4.4;c.beginPath();c.moveTo(cx+Math.sin(a)*r0,cy+Math.cos(a)*r0);c.lineTo(cx+Math.sin(a)*r1,cy+Math.cos(a)*r1);c.stroke()}}}));
 const pan=(d,lab)=>{const g=S.group({x:540+d*ARM,y:BY+2});const back=S.dyn(c=>{for(const q of[-1,0,1])link(c,q*5,4,q*136,CH-(q?0:14),5.6);c.fillStyle='#4a2c0c';c.beginPath();c.ellipse(0,CH,146,24,0,0,7);c.fill();c.fillStyle=lin(c,0,CH-20,0,CH+22,[[0,'#6d4312'],[1,'#c8923a']]);c.beginPath();c.ellipse(0,CH+4,136,18,0,0,7);c.fill()});
  const bowl=S.paper(`M-150 ${CH} C-150 ${CH+14} -84 ${CH+25} 0 ${CH+25} C84 ${CH+25} 150 ${CH+14} 150 ${CH} C146 ${CH+48} 78 ${CH+82} 0 ${CH+82} C-78 ${CH+82} -146 ${CH+48} -150 ${CH}Z`,{px:0,py:0,color:BR[1],to:BR[3],lift:14,thick:5,plies:0,rough:.4,res:1.6,paint:c=>{fillR(c,-160,CH-10,320,110,lin(c,-150,CH,150,CH+60,[[0,BR[2]],[.24,BR[0]],[.5,BR[1]],[.8,BR[2]],[1,BR[4]]]));for(let i=0;i<19;i++){const X=-126+i*14;c.fillStyle='rgba(84,46,6,.34)';c.beginPath();c.ellipse(X,CH+40-Math.pow(X/150,2)*14,3,12,X*.004,0,7);c.fill();c.fillStyle='rgba(255,246,206,.4)';c.beginPath();c.ellipse(X-1.6,CH+39-Math.pow(X/150,2)*14,1,11,X*.004,0,7);c.fill()}c.strokeStyle='rgba(255,246,206,.9)';c.lineWidth=5;c.beginPath();c.moveTo(-149,CH+3);c.bezierCurveTo(-146,CH+17,-84,CH+28,0,CH+28);c.bezierCurveTo(84,CH+28,146,CH+17,149,CH+3);c.stroke();c.strokeStyle='rgba(96,54,8,.55)';c.lineWidth=3;c.beginPath();c.moveTo(-147,CH+10);c.bezierCurveTo(-140,CH+24,-80,CH+35,0,CH+35);c.bezierCurveTo(80,CH+35,140,CH+24,147,CH+10);c.stroke()}});
  const w=measure(lab,38,700)+44,tag=S.paper(G.rrect(-w/2,CH+92,w,58,8),{px:0,py:CH+70,color:'#f7ecd2',to:'#d3bd90',lift:12,thick:4,plies:0,rough:.4,res:1.6,paint:c=>{c.strokeStyle='#b0822e';c.lineWidth=2.4;c.strokeRect(-w/2+7,CH+99,w-14,44);print(c,lab,0,CH+134,38,d<0?'#7a4a06':'#1f4f9c')}});
  const hang=S.dyn(c=>{for(const q of[-1,1])link(c,q*w*.32,CH+72,q*w*.32,CH+96,4)});g.add(back);g.slot=S.group({y:CH+12,px:0,py:0});g.add(g.slot,bowl,hang,tag);g.tag=tag;g.hang=hang;c3.add(g);return g};
 const panL=pan(-1,'ibuprofen'),panR=pan(1,'hydrocodone');
 const arms='M-398 -4 C-398 -20 -376 -24 -366 -10 C-300 -8 -190 -22 -96 -40 C-70 -50 -56 -64 -34 -66 C-20 -80 20 -80 34 -66 C56 -64 70 -50 96 -40 C190 -22 300 -8 366 -10 C376 -24 398 -20 398 -4 C398 12 376 16 364 6 C300 12 200 14 104 24 C70 32 50 46 0 46 C-50 46 -70 32 -104 24 C-200 14 -300 12 -364 6 C-376 16 -398 12 -398 -4Z',
  open=d=>`M${d*86} -14 C${d*130} -22 ${d*214} -10 ${d*286} -2 C${d*214} 4 ${d*132} 6 ${d*86} 10 C${d*76} 4 ${d*76} -8 ${d*86} -14Z`;
 const bm=S.group({x:540,y:BY,px:0,py:0});bm.add(S.paper('M-5 40 L5 40 L1.6 146 L-1.6 146Z',{px:0,py:0,color:'#2a3a66',to:'#101a38',lift:6,thick:1,plies:0,rough:.2}),
  S.paper([...G.svg(arms),...G.svg(open(-1)),...G.svg(open(1))],{px:0,py:0,color:BR[1],to:BR[3],lift:18,thick:7,plies:0,rough:.4,res:1.6,paint:c=>{fillR(c,-410,-90,820,150,lin(c,0,-66,0,44,[[0,'#fff3c6'],[.25,BR[1]],[.6,BR[2]],[1,BR[4]]]));M.foil(c,-400,-80,800,140,{a:.34,angle:-14});M.lines(c,[[[-350,-3],[-190,-14],[-96,-29],[-40,-46]],[[350,-3],[190,-14],[96,-29],[40,-46]]],{color:'#6b430f',w:2.6,a:.7,emboss:.8});M.cut(c,G.ellipse(0,-14,40,40),{color:'#f6d67e',to:'#9a6420',lift:7,rough:.3});M.cut(c,G.ellipse(0,-14,30,30),{color:'#27407a',to:'#15234a',lift:-1,rough:.3});mini(c,0,-14,.44,{lift:2,fill:false});for(const d of[-1,1])screw(c,d*383,-4,7,d)}}));c3.add(bm);
 const tilt=(t,deg,d,e)=>{bm.to(t,{rot:deg},d,e);const y=ARM*Math.sin(deg*Math.PI/180);panL.to(t,{y:BY+2-y},d,e);panR.to(t,{y:BY+2+y},d,e)};
 // ---- the specimen: an impacted third molar in its block of jaw, no root filling anywhere
 const BLK='M330 886 C326 868 342 862 372 866 C430 872 470 884 520 876 C590 860 660 842 742 846 C760 848 764 862 762 880 L766 1058 C766 1070 758 1074 746 1074 L336 1074 C324 1074 318 1068 320 1054Z';
 c3.add(S.paper(BLK,{px:540,py:985,color:'#ecd2a2',to:'#a97c46',lift:22,thick:9,plies:0,rough:.8,res:2,paint:c=>{fillR(c,310,830,470,260,'#d9b47c');bone(c,'M346 906 C430 894 480 906 540 896 C610 880 680 866 748 870 L752 1060 L334 1060Z',{seed:14,pitch:27,open:.96,lift:5});
   // the nerve in its canal
   M.hole(c,'M300 1022 C400 1016 470 1024 560 1026 C650 1028 720 1018 790 1020 L790 1046 C720 1046 650 1054 560 1052 C470 1050 400 1042 300 1048Z',{color:'#7a4a30',to:'#43241a',depth:8,rough:.6});for(const[k,o,w]of[['#b34a50',-6,4.6],['#5272ad',7,4.2],['#dcb765',0,5.6]]){const n=noise1(o+20),p=[];for(let x=300;x<=790;x+=14)p.push([x,1035+o+n(x/60)*4+Math.sin((x-300)/170)*3]);M.lines(c,[p],{color:mix(k,'ink',.45),w:w+2.4});M.lines(c,[p],{color:k,w,emboss:.4})}
   // gum
   M.cut(c,'M322 900 C322 862 340 852 372 856 C440 864 480 880 524 866 C590 846 660 834 748 838 C768 840 768 862 764 888 C700 880 640 892 560 914 C500 926 420 914 322 924Z',{color:'#d9636b',to:'#a23a4c',lift:7,rough:.8,paint:c=>{speck(c,320,840,450,90,360,8,'rgba(255,220,214,.28)',.8,2);M.vessels(c,{from:[340,880],dir:6,len:190,w:3,depth:2,seed:4,color:'#8a2436',a:.6,lift:1})}})}}));
 c3.add(K.tooth(S,{x:432,y:944,s:.275,pulp:'pulp'}));
 const wt=S.group({x:612,y:944,s:.30,rot:-58});wt.add(S.paper(G.offset(G.svg(W3),18),{px:0,py:0,color:'#7c2f36',plies:0,rough:.4,thick:14,lift:22,res:1,paint:wisdomTooth}));c3.add(wt);
 c3.add(S.paper('M300 1072 L780 1072 L780 1092 C780 1098 772 1100 766 1100 L766 1266 L314 1266 L314 1100 C308 1100 300 1098 300 1092Z',{px:540,py:985,color:'#54639f',to:'#252f62',lift:20,thick:8,plies:0,rough:.7,res:1.4,paint:c=>{fillR(c,290,1060,500,216,lin(c,0,1070,0,1266,[[0,'#6575b8'],[.12,'#4d5b9a'],[1,'#242e60']]));fillR(c,290,1072,500,3,'rgba(255,240,206,.6)');fillR(c,290,1099,500,7,'rgba(8,10,36,.42)')}}));
 const face=(a,b,ls)=>S.paper(G.rrect(328,1102,424,166,9),{px:540,py:1183,color:'#f3cc6c',to:'#9a6420',lift:9,thick:4,plies:0,rough:.4,res:2,paint:c=>{M.foil(c,328,1102,424,166,{a:.34});c.strokeStyle='rgba(96,56,8,.6)';c.lineWidth=2.4;c.beginPath();c.roundRect(336,1110,408,150,6);c.stroke();engrave(c,a,540,1157.5,110,{color:'#4a2706',depth:4.2,ls:ls||0});print(c,b,540.6,1247.4,36,'rgba(255,240,196,.7)');print(c,b,540,1246,36,'#3c2006')}});
 const f25=face('2025','randomized trial'),f18=face('1,815','wisdom tooth patients');c3.add(f25,f18);
 const cL=crowd(true),cR=crowd(false),c3f=s3.layer(1.12,{o:.4});c3f.add(cL,cR);
 // ---- pills for the pans
 const pcL=caplet(60,132,{x:-74,y:-62,rot:-5,res:1.6}),pcR=caplet(60,132,{x:-58,y:-62,rot:-5,res:1.6}),pI=tablet(70,{x:36,y:-66,mark:true,res:1.6}),pH=capsule(72,140,{x:36,y:-66,rot:4,res:1.6});panL.slot.add(pcL,pI);panR.slot.add(pcR,pH);
 // ---- time
 const y3=at('b3','2025')-.12,r3=at('b3','randomized')-.08,g3=at('b3','gave')-.02,w3=at('b3','wisdom')-.05,z3=at('b3','patients')-.12,a3=at('b3','acetaminophen')-.02,i3=at('b3','ibuprofen')-.10,h3=at('b3','hydrocodone')-.10,q3=at('b3','opioid')-.10,n3=at('b3','no')-.05;
 s3.cut(t3-.05,{s:1.62,y:104});s3.move(t3,{s:1.5,y:94},2.6,'out');s3.move(z3,{s:1,y:0},1.0,'io');s3.move(n3+.3,{s:1.03},1.4,'sine');
 cL.set(-9,{x:10}).to(r3,{x:-34},.62,'back');cR.set(-9,{x:-10}).to(r3,{x:34},.62,'back');for(const[n,t]of[[cL,r3],[cR,r3+.07]]){n.to(t,{y:'-=20'},.15,'out').to(t+.15,{y:'+=20'},.3,'bounce').to(g3+.12,{y:'-=12'},.13,'out').to(g3+.25,{y:'+=12'},.26,'bounce')}S.sfx(r3,'slide',.7);
 f18.set(-9,{fold:-90}).to(g3+.17,{fold:0},.34,'back');f25.set(-9,{fold:-90}).to(y3,{fold:0},.36,'back').to(g3,{fold:90},.17,'in');S.sfx(y3,'flip',.7);f25.t1=g3+.19;f18.t0=g3+.16;S.sfx(g3,'flip',.8);
 wt.to(w3,{s:.375,rot:-42},.22,'out').to(w3+.22,{s:.30,rot:-58},.7,'spring');S.sfx(w3,'pop',.6);{const g=S.glow({x:0,y:-40,r:520,color:'#ffd27a',a:0});wt.add(g);g.to(w3,{a:.85},.2,'out').to(w3+.6,{a:0},.8,'sine')}
 for(const[p,t]of[[pcL,a3],[pcR,a3+.12]]){fall(p,t,520,{rot:-30,rock:-4});S.sfx(t+.2,'tap',.7)}
 fall(pI,i3,560,{rot:80,rock:-7});S.sfx(i3+.22,'thud',.6);fall(pH,h3,560,{rot:-60,rock:6});S.sfx(h3+.22,'thud',.6);
 tilt(a3+.22,.9,.12,'out');tilt(a3+.36,0,.5,'spring');tilt(i3+.2,-6.4,.34,'out');tilt(h3+.2,1.6,.34,'out');tilt(h3+.55,0,.7,'spring');tilt(q3,4.2,.42,'out');tilt(n3,0,.95,'spring');S.sfx(n3+.1,'tick',.9);
 cL.to(i3+.15,{m:1},.8,'out');cR.to(h3+.15,{m:1},.8,'out');
 for(const[p,t]of[[panL,i3],[panR,h3]]){p.tag.from(t+.1,{y:'-=30',sy:.1},.3,'back');p.hang.show(t+.1)}
 {const g=S.glow({x:540,y:790,r:90,color:'#ffd05a',a:0});c3.add(g);g.to(n3+.35,{a:.5},.3,'out').to(n3+.9,{a:.22},.5,'sine')}

 // =====================================================================================================
 // b4, b5  the shelf of evidence: fat volumes on wisdom teeth, two slim booklets on root canals.
 // The slim ones turn to face us and open as pop-up stages: higher = less pain, floor = placebo
 // =====================================================================================================
 const t6=B.b6.t0-.32,s4=stage(-20,t4,t6+.8);
 put(s4.layer(.6,{o:0}),plate(530,1440,c=>{wood(c,-200,530,1500,910,{a:'#6b3f28',b:'#2c1710',seed:31,gap:12,vert:true,knots:4,dk:.4});for(let i=0;i<8;i++){const x=-120+i*176;fillR(c,x,530,5,910,'rgba(10,4,2,.5)');fillR(c,x+5,530,2.5,910,'rgba(255,214,160,.16)')}c.fillStyle=rad(c,540,900,60,760,[[0,'rgba(255,196,112,.42)'],[.5,'rgba(120,60,30,.05)'],[1,'rgba(8,6,20,.72)']]);c.fillRect(-200,530,1500,910)}));
 const sb=s4.layer(1,{o:.6});put(sb,plate(1322,1440,c=>{M.cut(c,G.rect(-200,1326,1500,130),{color:'#8c5732',to:'#3f2314',lift:0,rough:.4,paint:c=>{wood(c,-200,1326,1500,34,{a:'#a36a3e',b:'#7a4929',seed:6,gap:6,knots:3});fillR(c,-200,1326,1500,3,'rgba(255,226,176,.6)');wood(c,-200,1360,1500,90,{a:'#5f3822',b:'#2f1a10',seed:16,gap:8,knots:3});fillR(c,-200,1358,1500,5,'rgba(16,6,2,.6)')}})}));
 // a leather spine, bottom edge at y 0
 const EM=(c,x,y,s,filled)=>{M.cut(c,G.ellipse(x,y,62*s,62*s),{color:'#f3cc6c',to:'#9a6420',lift:3,rough:.3,paint:c=>M.foil(c,x-62*s,y-62*s,124*s,124*s,{a:.4})});M.hole(c,G.ellipse(x,y,53*s,53*s),{color:filled?'#23407c':'#3b2130',to:filled?'#142750':'#20121c',depth:4*s,rough:.3});if(filled)mini(c,x,y,.78*s,{lift:3});else{c.save();c.translate(x,y+2*s);c.rotate(-1.0);c.scale(.15*s,.15*s);M.cut(c,W3,{color:'#fff8ea',to:'#d8bf94',lift:22,rough:.5});M.cut(c,W3P,{color:'#cf4a52',to:'#8c2230',lift:3,rough:.4});c.restore()}};
 const spine=(x,w,h,k,seed,o={})=>S.paper(G.rrect(-w/2,-h,w,h,7),{x,y:1330,px:0,py:0,color:k[0],to:k[1],thick:10,lift:22,plies:0,rough:.7,res:1.2,...o,paint:c=>{const r=rng(seed);
   fillR(c,-w/2,-h,w,h,lin(c,-w/2,0,w/2,0,[[0,mix(k[0],'ink',.42)],[.14,k[0]],[.42,mix(k[0],'white',.2)],[.7,k[0]],[1,mix(k[1],'ink',.35)]]));
   for(let i=0;i<w*h/90;i++){c.fillStyle=r()>.5?'rgba(255,236,206,.07)':'rgba(10,4,8,.13)';c.beginPath();c.ellipse(-w/2+r()*w,-h+r()*h,1+r()*3,.7+r()*1.6,r()*3,0,7);c.fill()}
   const bands=[-h+58,-h*.70,-h*.36,-54];for(const y of bands){M.cut(c,G.rrect(-w/2-6,y-13,w+12,26,9),{color:mix(k[0],'white',.12),to:k[1],lift:6,rough:.4});M.cut(c,G.rect(-w/2,y-22,w,4.4),{color:'#f3cc6c',to:'#a56b20',lift:1,rough:.3});M.cut(c,G.rect(-w/2,y+18,w,4.4),{color:'#f3cc6c',to:'#a56b20',lift:1,rough:.3})}
   // tooling between the bands
   for(let b=0;b<3;b++){const y0=bands[b]+34,y1=bands[b+1]-34,m=(y0+y1)/2;c.strokeStyle='rgba(243,204,108,.8)';c.lineWidth=2.6;c.strokeRect(-w/2+15,y0,w-30,y1-y0);if(b===0)EM(c,0,m,Math.min(1.12,(w-56)/124),false);else if(b===1){M.cut(c,G.rrect(-w/2+24,m-58,w-48,116,5),{color:'#f4e6c4',to:'#cfb27a',lift:4,rough:.5,paint:c=>{c.strokeStyle='#a8742a';c.lineWidth=2;c.strokeRect(-w/2+31,m-51,w-62,102)}});print(c,'wisdom',0,m-4,Math.min(40,(w-70)/3.6),'#4a2210');print(c,'teeth',0,m+36,Math.min(40,(w-70)/3.6),'#4a2210')}else{for(const d of[-1,1])for(const e of[-1,1]){c.save();c.translate(0,m);c.scale(d,e);c.strokeStyle='rgba(243,204,108,.85)';c.lineWidth=3;c.beginPath();c.moveTo(0,-8);c.bezierCurveTo(w*.12,-34,w*.26,-30,w*.27,-14);c.bezierCurveTo(w*.27,2,w*.16,0,w*.17,-12);c.stroke();c.restore()}M.cut(c,G.ellipse(0,m,8,8),{color:'#f3cc6c',to:'#a56b20',lift:2,rough:.3})}}
   fillR(c,-w/2,-h,w,7,'rgba(255,232,190,.5)')}});
 const LEA=[['#8a2f34','#4d1622'],['#2f5a52','#17322f'],['#6e4a86','#3a2450'],['#9a5a2a','#56300f'],['#34508e','#1a2a54'],['#7c2c46','#43152a']];
 const FAT=[[-72,206,676,0,-1],[134,206,640,1,-1],[338,202,700,3,-1],[746,208,664,2,1],[952,206,702,5,1],[1156,206,650,4,1]];
 const c4=s4.layer(1,{o:.2}),fat=FAT.map(([x,w,h,k,d],i)=>{const n=spine(x,w-3,h,LEA[k],i+3);c4.add(n);return{n,d,i}});
 // slim booklets, spine on
 const slim=(x,h,k,yr,rot)=>S.paper(G.rrect(-19,-h,38,h,4),{x,y:1330,px:0,py:0,rot,color:k[0],to:k[1],thick:4,lift:16,plies:0,rough:.5,res:2.2,paint:c=>{fillR(c,-20,-h,40,h,lin(c,-19,0,19,0,[[0,mix(k[1],'ink',.3)],[.35,mix(k[0],'white',.25)],[1,k[1]]]));for(const y of[-h+16,-h+22,-22,-16])fillR(c,-20,y,40,2.6,'#f3cc6c');mini(c,0,-h+56,.30,{lift:2});c.save();c.translate(0,-h/2+26);c.rotate(-Math.PI/2);print(c,'root canals  '+yr,0,12,34,'#fff3d2');c.restore()}});
 const b20=slim(505,560,['#e9a24a','#a45f1c'],'2020',0),b26=slim(566,560,['#4f86d6','#27509a'],'2026',4.2);c4.add(b20,b26);
 // ---- the pop-up stages: tunnel books. Local frame: floor front edge at y 0
 const HI=214,LOWY=-80,HIY=LOWY-HI,HID=150;
 const popup=(x,yr,n,k)=>{const g=S.group({x,y:1310,px:0,py:0}),W=488,H=652,F=112,arch=(w,t)=>`M${-w/2} ${-F+20} L${-w/2} ${t+w*.42} C${-w/2} ${t+w*.12} ${-w*.26} ${t} 0 ${t} C${w*.26} ${t} ${w/2} ${t+w*.12} ${w/2} ${t+w*.42} L${w/2} ${-F+20}Z`;
  const back=S.paper(G.rrect(-W/2,-H,W,H-F+4,8),{px:0,py:-F,color:'#f7ecd2',to:'#d9c394',thick:8,lift:24,plies:0,rough:.7,res:1.5,paint:c=>{
    M.hole(c,G.rrect(-W/2+14,-H+16,W-28,H-F+10,5),{color:k[0],to:k[1],depth:12,rough:.5});
    // arch behind arch, each one a sheet further back and closer to the light
    const A=[[430,-H+92],[368,-H+130],[304,-H+170],[236,-H+212]];A.forEach(([w,t],i)=>{M.hole(c,arch(w,t),{color:k[i+2],to:k[i+3],depth:13-i*1.5,rough:.9,seed:i+3});for(let j=0;j<Math.round(w/15);j++){const u=(j+.5)/Math.round(w/15),an=Math.PI*(1+u),X=Math.cos(an)*(w/2+7),Y=t+w*.36+Math.sin(an)*(w*.36+7);c.fillStyle='rgba(20,10,20,.35)';c.beginPath();c.arc(X+1,Y+1.6,2.7,0,7);c.fill();c.fillStyle=mix(k[i+2],'white',.35);c.beginPath();c.arc(X,Y,2.5,0,7);c.fill()}});
    c.fillStyle=rad(c,0,-330,8,230,[[0,'rgba(255,252,232,.95)'],[.45,'rgba(255,240,196,.45)'],[1,'rgba(255,236,190,0)']]);c.fillRect(-W/2,-H,W,H);
    mini(c,0,-318,1.62,{lift:7});
    M.lines(c,[[[-W/2+22,-H+96],[-110,-H+114],[0,-H+119],[110,-H+114],[W/2-22,-H+96]]],{color:'#ffe3a0',w:3,emboss:.4});for(let i=0;i<n;i++){const u=(i+.5)/n,X=(u-.5)*(n>6?410:300),Y=-H+119-Math.pow(X/230,2)*24;c.fillStyle='#ffe3a0';c.fillRect(X-1,Y,2,10);mini(c,X,Y+31,.40,{lift:3})}}});
  const tab=S.paper(G.rrect(-W/2+30,-H-4,W-60,78,8),{px:0,py:-H,color:'#fff6df',to:'#dcc695',thick:4,lift:10,plies:0,rough:.5,res:1.6,paint:c=>{c.strokeStyle='#b0822e';c.lineWidth=2.4;c.strokeRect(-W/2+38,-H+4,W-76,62);engrave(c,yr,-88,-H+35,64,{color:'#4a2706',depth:3});print(c,n+' trials',92,-H+48,40,'#7a4a06')}});
  const floor=S.paper(`M${-W/2} ${-F} L${W/2} ${-F} L${W/2+20} 0 L${-W/2-20} 0Z`,{px:0,py:-F,color:'#f1e2c0',to:'#c4a970',thick:8,lift:10,plies:0,rough:.6,res:1.4,paint:c=>{c.fillStyle=lin(c,0,-F,0,0,[[0,'rgba(70,40,14,.5)'],[.5,'rgba(70,40,14,.12)'],[1,'rgba(255,250,230,.2)']]);c.fillRect(-300,-F,600,F)}});
  // a folded paper podium: top face, side face, front face with its name
  const PW=142,mk=(X,lab,q,ink,up)=>{const p=S.group({x:X,y:HID,px:0,py:0}),L=HI+130;p.add(S.paper(`M${PW/2-1} -26 L${PW/2+15} -41 L${PW/2+15} ${L-14} L${PW/2-1} ${L}Z`,{px:0,py:0,color:mix(q[1],'ink',.3),to:mix(q[1],'ink',.55),lift:4,thick:0,plies:0,rough:.3}),S.paper(`M${-PW/2} -25 L${-PW/2+15} -41 L${PW/2+15} -41 L${PW/2} -25Z`,{px:0,py:0,color:mix(q[0],'white',.45),to:q[0],lift:2,thick:0,plies:0,rough:.3}),S.paper(G.rect(-PW/2,-26,PW,L+26),{px:0,py:0,color:q[0],to:q[1],lift:9,thick:2,plies:0,rough:.4,res:1.7,paint:c=>{for(let y=34;y<L;y+=36){fillR(c,-PW/2,y,PW,2.4,'rgba(50,28,8,.26)');fillR(c,-PW/2,y+2.4,PW,2,'rgba(255,255,255,.34)')}fillR(c,-PW/2,-26,PW,4,'rgba(255,255,255,.5)');print(c,lab,.8,18.4,Math.min(36,36*128/measure(lab,36,700)),'rgba(255,255,255,.5)');print(c,lab,0,17,Math.min(36,36*128/measure(lab,36,700)),ink);
     if(up){M.cut(c,'M0 52 L40 96 L17 96 L17 186 L-17 186 L-17 96 L-40 96Z',{color:'#fff8e4',to:'#ecd9a8',lift:4,rough:.4});c.save();c.translate(10,176);c.rotate(-Math.PI/2);c.restore()}}}));return p};
  const lip=S.paper(`M${-W/2-13} -34 L${W/2+13} -34 L${W/2+20} 14 L${-W/2-20} 14Z`,{px:0,py:0,color:'#f3e4c4',to:'#b99c62',thick:7,lift:12,plies:0,rough:.6,res:1.6,paint:c=>{c.strokeStyle='rgba(140,96,36,.55)';c.lineWidth=2;c.beginPath();c.moveTo(-W/2,-25);c.lineTo(W/2,-25);c.stroke();print(c,'taller = less pain',0,-.5,35,'#5a3408')}});
  g.add(back,floor,tab);Object.assign(g,{back,tab,floor,lip,mk});return g};
 const P20=popup(278,'2020',11,['#a4561f','#5d2a10','#c06a2a','#dc8a44','#eeab66','#f8cd92','#fff0cc']),P26=popup(802,'2026',5,['#274f94','#142a58','#3868b4','#5b8dd6','#86b1ee','#b4d2fb','#e6f1ff']);c4.add(P20,P26);
 const act=(P,X,lab,k,ink,pill,up)=>{const p=P.mk(X,lab,k,ink,up);p.pill=pill;p.add(pill);P.add(p);return p};
 const GOLDP=[['#f8dd94','#cf9a3a'],'#4a2706'],PLAP=[['#f6f3ec','#c9c3b4'],'#4a4a58'],OPIP=[['#b4d2fb','#6595da'],'#12305f'];
 const disc=()=>S.paper(G.ellipse(0,0,52,52),{px:0,py:0,x:5,y:-84,color:'#fdfbf4',to:'#cfc8b8',thick:7,lift:12,plies:0,rough:.4,res:1.6,paint:c=>{M.cut(c,G.ellipse(0,0,43,43),{color:'#ffffff',to:'#e6e0d2',lift:3,rough:.3});M.cut(c,G.ellipse(0,0,36,36),{color:'#f7f4ec',to:'#ddd6c6',lift:-1,rough:.3});M.cut(c,G.rrect(-36,-2.4,72,4.8,2.4),{color:'#b9b1a0',to:'#d8d1c2',lift:-1,rough:.2})}});
 const sets=[P20,P26].map((P,i)=>{const b=act(P,-2,'placebo',...PLAP,disc()),a=act(P,-160,'NSAIDs',...GOLDP,tablet(65,{x:5,y:-97,mark:true,res:1.6}),true),o=act(P,156,i?'tramadol':'opioids',...OPIP,capsule(66,130,{x:5,y:-98,res:1.6,beads:20+i}));P.kids.splice(P.kids.indexOf(P.tab),1);P.kids.push(P.tab);P.add(P.lip);return{P,a,b,o}});
 // ---- time for b4 and b5
 {const e4=at('b4','evidence')-.1,n4=at('b4','thinner')-.12,w4=at('b4','two')-.10,s4t=at('b4','small'),m4=at('b4','meta-analyses')-.05,i4=at('b4','ibuprofen')-.18,p4=at('b4','placebo')-.14;
  // volumes thump onto the shelf from below and above and close the last picture
  fat.forEach(({n,d,i})=>{const t=t4+[.02,.12,.22,.17,.07,.0][i];n.from(t,{y:'-=860'},.34,'in');n.to(t+.34,{y:'-=10'},.07,'out');n.to(t+.41,{y:'+=10'},.09,'in');S.sfx(t+.3,'thud',.5)});
  for(const L of s4.L.slice(0,2))for(const n of L.kids)n.from(t4,{y:'-=900'},.42,'out');
  b20.from(t4+.42,{y:'-=700'},.32,'in');b26.from(t4+.52,{y:'-=700'},.32,'in');b26.to(t4+.86,{rot:6.4},.12,'out');b26.to(t4+.98,{rot:4.2},.35,'spring');S.sfx(t4+.7,'tick',.6);S.sfx(t4+.8,'tick',.6);
  // "thinner": push in, the fat ones fall into shadow
  const gl=S.glow({x:536,y:1040,r:330,color:'#ffd98a',a:0});c4.add(gl);gl.to(n4,{a:.55},.5,'out').to(w4,{a:0},.4,'sine');fat.forEach(({n})=>n.to(n4,{shade:.42},.5,'sine'));
  s4.move(n4-.1,{s:1.42,x:-2,y:60},.95,'io');b20.to(n4,{y:'-=14'},.18,'out').to(n4+.18,{y:'+=14'},.3,'bounce');b26.to(n4+.1,{y:'-=14'},.18,'out').to(n4+.28,{y:'+=14'},.3,'bounce');
  // "two": slim ones come out, turn to us and open
  s4.move(w4,{s:1,x:0,y:0},.62,'io');fat.forEach(({n,d,i})=>n.to(w4+.02+(i%3)*.03,{x:(d<0?'-=':'+=')+760},.62,'in'));fat.forEach(({n})=>{n.t1=w4+.8});
  for(const[b,P,x,t]of[[b20,P20,278,w4],[b26,P26,802,w4+.1]]){b.to(t,{x,rot:0,s:1.08},.34,'out');b.to(t+.34,{sx:.02},.13,'in');b.t1=t+.47;
   for(const n of[P.back,P.tab]){n.set(-9,{sx:.05});n.show(t+.44);n.to(t+.44,{sx:1},.36,'back')}P.floor.from(t+.56,{sy:.04},.32,'back');P.lip.from(t+.60,{sy:.04},.3,'back');S.sfx(t+.44,'flip',.8);S.sfx(t+.8,'tap',.5)}
  // podiums rise: placebo a low step, ibuprofen and its kind far above it
  sets.forEach(({a,b,o},k)=>{const dt=k*.13;for(const p of[a,b,o]){p.set(-9,{y:HID});p.show(m4)}
   b.to(m4+.05+dt,{y:LOWY},.4,'back');fall(b.pill,m4+.25+dt,452,{s:.66});a.to(m4+.2+dt,{y:LOWY},.4,'back');fall(a.pill,m4+.42+dt,440,{rot:-80,s:.55,rock:7});
   a.to(i4+dt,{y:HIY},.66,'back');b.pill.to(p4+dt*.6,{y:'-=20'},.13,'out');b.pill.to(p4+.13+dt*.6,{y:'+=20'},.34,'bounce');S.sfx(m4+.1+dt,'tap',.4);S.sfx(i4+dt,'slide',.7);S.sfx(p4+.1,'tap',.4)});
  // b5
  const dim=(P,t,v)=>{for(const n of P.kids)for(const m of n.kids||[n])m.to(t,{shade:v},.5,'sine')};
  const o5=at('b5','opioids')-.12,x5=at('b5','split')-.10,u5=at('b5','one')-.12,c5=at('b5','clear')-.30,h5=at('b5','other')-.16,r5=at('b5','tramadol')-.10,g5=at('b5','helped')-.10;
  sets.forEach(({o,P},k)=>{const dt=k*.1;o.to(o5+dt,{y:LOWY-HI*.55},.5,'back');fall(o.pill,o5+.08+dt,460,{rot:60,rock:-6});S.sfx(o5+.25+dt,'thud',.5)});
  // the split: cards lurch apart and tip away from each other
  P20.to(x5,{x:'-=16',rot:-2.6},.34,'back');P26.to(x5,{x:'+=16',rot:2.6},.34,'back');S.sfx(x5,'snip',.8);S.sfx(x5+.12,'thud',.5);
  sets[0].o.to(x5+.02,{y:LOWY-HI*.40},.4,'back');sets[1].o.to(x5+.02,{y:LOWY-HI*.70},.4,'back');
  s4.move(u5,{s:1.08,x:-150,y:20},.75,'io');dim(P26,u5,.5);P20.to(u5,{rot:0},.5,'io');sets[0].o.to(c5,{y:LOWY},.62,'in');sets[0].o.to(c5+.62,{y:'-=7'},.09,'out');sets[0].o.to(c5+.71,{y:'+=7'},.14,'in');S.sfx(c5+.55,'thud',.8);
  s4.move(h5,{s:1.08,x:150,y:20},.7,'io');dim(P20,h5,.5);dim(P26,h5,0);P26.to(h5,{rot:0},.5,'io');sets[1].o.to(r5,{y:HIY+4},.6,'back');S.sfx(r5,'slide',.7);sets[1].o.pill.to(g5,{y:'-=26'},.15,'out');sets[1].o.pill.to(g5+.15,{y:'+=26'},.35,'bounce');
  const g6=S.glow({x:954,y:940,r:210,color:'#cfe2ff',a:0});c4.add(g6);g6.to(g5,{a:.6},.25,'out').to(g5+.5,{a:.25},.5,'sine');
 }

 // =====================================================================================================
 // b6  pain rains on three sites. The 2024 guideline is an awning that shelters the extraction and the toothache only
 // =====================================================================================================
 const t7=B.b7.t0-.30,s6=stage(-10,t6,t7+.36),SX=[182,540,898],TY=1064,TS6=.72,UP=880;
 // storm: cut-paper clouds, sheet over sheet
 const CLD='M-300 60 C-330 10 -270 -40 -214 -22 C-206 -84 -118 -112 -72 -62 C-44 -116 58 -122 84 -58 C132 -96 214 -62 208 -8 C268 -24 318 26 288 66 C250 98 -262 100 -300 60Z';
 const l6=[s6.layer(.4,{o:0}),s6.layer(.62,{o:.1}),s6.layer(1,{o:.2})];
 put(l6[0],plate(530,1440,c=>{fillR(c,-200,520,1500,940,lin(c,0,560,760,1080,[[0,'#f0c493'],[.36,'#c98f8e'],[.7,'#6c4a80'],[1,'#3a2a5c']]));for(let i=0;i<7;i++){const y=700+i*52,n=noise1(40+i),p=[[-200,1460]];for(let x=-200;x<=1300;x+=26)p.push([x,y+n(x/210)*46]);p.push([1300,1460]);M.cut(c,[p],{color:mix(['#e8b58c','#d79c8c','#bf8290','#9f6a90','#7f5588','#61437a','#4a346a'][i],'white',.04),to:['#cf9684','#b87c8a','#9b678c','#7c5286','#5f427a','#48326a','#33244f'][i],lift:9,rough:.8,tex:.5})}}));
 const cloud=(x,y,s,a,b,sd)=>S.paper(G.tf(G.svg(CLD),{x,y,s}),{px:540,py:985,color:a,to:b,lift:20,thick:7,plies:0,rough:.8,seed:sd,paint:c=>{M.plies(c,G.tf(G.svg(CLD),{x,y,s}),{n:3,step:15*s,color:mix(a,'white',.06),to:mix(a,'white',.34),lift:6,rough:1})}});
 const cl=[cloud(900,676,.98,'#4d3c78','#2f2350',3),cloud(560,650,.86,'#7a5a92','#4a3870',4),cloud(200,664,.80,'#a07a9c','#6a5088',5),cloud(1040,742,.62,'#3f3068','#261b45',6)];l6[1].add(...cl);
 cl.forEach((q,i)=>q.to(t6,{x:(i%2?-1:1)*26},B.b6.t1-t6+.6,'sine'));
 // the jaw
 const crest=(x,o=0)=>{let y=1004;for(const X of SX)y+=22*Math.exp(-Math.pow((x-X)/92,2));return y+o};
 const gumY=(x,k=0)=>{let y=952;for(const X of SX)y+=36*Math.exp(-Math.pow((x-X)/86,2));return y+k};
 const inTooth=(i,p)=>p.map(q=>q.map(([x,y])=>[SX[i]+x*TS6,TY+y*TS6]));
 const SOCK='M-108 -30 C-70 0 -46 -10 -8 -8 C34 -14 66 2 108 -30 C122 30 136 130 130 200 C128 246 124 286 114 306 C102 300 98 262 92 226 C80 160 44 62 0 62 C-44 62 -78 160 -90 226 C-96 262 -102 300 -114 306 C-124 286 -128 246 -130 200 C-136 130 -122 30 -108 -30Z';
 const c6=l6[2];
 c6.add(plate(930,1440,c=>{ // gingiva behind, bone in front of it, sockets cut through both
   const g=[];g.push([-200,1460]);for(let x=-200;x<=1300;x+=14)g.push([x,gumY(x)]);g.push([1300,1460]);M.cut(c,[g],{color:'#dc6a72',to:'#9c3650',lift:12,rough:.6,paint:c=>{speck(c,-200,930,1500,140,900,3,'rgba(255,222,216,.26)',.9,2.4);const v=[];for(let i=0;i<9;i++)M.vessels(c,{from:[-150+i*170,1060],dir:-80+(i%3)*18,len:92,w:4,depth:3,seed:i+2,color:'#8a2242',a:.55,lift:1});const e=[];for(let x=-200;x<=1300;x+=14)e.push([x,gumY(x,7)]);M.lines(c,[e],{color:'#ffd2cc',w:6,a:.5})}});
   const b=[[-200,1460]];for(let x=-200;x<=1300;x+=14)b.push([x,crest(x)]);b.push([1300,1460]);
   M.cut(c,[b],{color:'#f2dcb2',to:'#b98b52',lift:10,rough:.7,paint:c=>{const out=SX.map((X,i)=>G.offset(inTooth(i,G.svg(D.lowerMolar)),30));const far=([x,y])=>y>crest(x)+30&&SX.every(X=>{const dx=Math.abs(x-X),dy=y-TY;return dx>128*1||dy>268*.95||(dx<22&&dy>90)});M.trabecle(c,[b],{seed:23,pitch:50,open:.96,keep:far,deep:'#6b3a22',strut:.22})}});
   // sockets with a hard bony lining and a ligament space
   for(const i of[1,2]){clip(c,[[...b]],c=>{M.cut(c,G.offset(inTooth(i,G.svg(D.lowerMolar)),24),{color:'#f7e6c2',to:'#cda468',lift:4,rough:.5});M.hole(c,G.offset(inTooth(i,G.svg(D.lowerMolar)),13),{color:'#c65a5c',to:'#8d3140',depth:7,rough:.5})})}
   M.cut(c,G.offset(inTooth(0,G.svg(SOCK)),13),{color:'#f7e6c2',to:'#cda468',lift:4,rough:.5});M.hole(c,inTooth(0,G.svg(SOCK)),{color:'#9c1f30',to:'#4c0c1c',depth:13,rough:1.6,paint:c=>{const r=rng(8);for(let i=0;i<70;i++){const x=SX[0]+(r()*2-1)*96,y=TY-10+r()*220,q=7+r()*13;M.cut(c,G.blob(x,y,q,q*.8,{seed:i+1}),{color:['#c23241','#a92235','#d8505a','#8a1629'][i%4],to:'#6a0f20',lift:3,rough:.8,tex:.4})}}});
 },{x0:-190,x1:1270,shape:[(()=>{const g=[[-190,1440]];for(let x=-190;x<=1270;x+=14)g.push([x,gumY(x)]);g.push([1270,1440]);return g})()],shadow:undefined,lift:16}));
 // three sites: a fresh socket with sutures, a carious tooth with a red pulp, a root-filled tooth
 const bad=K.tooth(S,{x:SX[1],y:TY,s:TS6,pulp:'pulp'});bad.add(soft(-200,-320,210,330,0,c=>clip(c,D.lowerMolar,c=>{ // the cavity: softened dentin in rings, open at the cusp, close to the pulp
   const Q='M-196 -330 L-66 -330 C-58 -300 -70 -282 -64 -256 C-56 -226 -58 -196 -66 -172 C-72 -152 -92 -146 -108 -160 C-130 -178 -150 -196 -196 -204Z',q=G.svg(Q);
   M.hole(c,q,{color:'#c98a4c',to:'#a0622e',depth:7,rough:2.4});M.hole(c,G.tf(q,{x:-14,y:-20,s:.90}),{color:'#8a4f28',to:'#6b3719',depth:9,rough:3});M.hole(c,G.tf(q,{x:-30,y:-44,s:.78}),{color:'#4d2612',to:'#2d140a',depth:12,rough:3.4});M.hole(c,G.tf(q,{x:-48,y:-74,s:.63}),{color:'#1d0c08',to:'#0c0505',depth:12,rough:3});
   speck(c,-180,-290,120,140,60,4,'rgba(255,196,120,.22)',1.5,4)}),{res:1.7,px:0,py:0}));
 const rf=molar({x:SX[2],y:TY,s:TS6});c6.add(bad,rf);
 c6.add(S.dyn(c=>{c.lineCap='round';for(const[x,y]of[[138,948],[182,962],[226,948]]){c.strokeStyle='rgba(20,6,20,.5)';c.lineWidth=6;c.beginPath();c.moveTo(x-20,y+15);c.quadraticCurveTo(x+2,y+3,x+22,y+15);c.stroke();c.strokeStyle='#2b3f86';c.lineWidth=5;c.beginPath();c.moveTo(x-20,y+12);c.quadraticCurveTo(x,y-1,x+20,y+12);c.stroke();c.strokeStyle='rgba(190,210,255,.8)';c.lineWidth=1.6;c.beginPath();c.moveTo(x-16,y+9);c.quadraticCurveTo(x,y-2,x+14,y+8);c.stroke();c.strokeStyle='#2b3f86';c.lineWidth=4;c.beginPath();c.moveTo(x-2,y+3);c.lineTo(x-9,y-13);c.moveTo(x+2,y+3);c.lineTo(x+8,y-14);c.stroke()}},{px:540,py:985}));
 {const g1=S.glow({x:SX[1],y:976,r:170,color:'#ff3a2a',a:.0}),g2=S.glow({x:SX[0],y:1040,r:160,color:'#ff4a3a',a:.0});c6.add(g1,g2);bad.g1=g1;bad.g2=g2}
 // the awning
 const aw=S.group({x:0,y:0,px:0,py:640});c6.add(aw);const AL=-150,AR=726,NS=11,sw=(AR-AL)/NS;
 const lamp=(x,len,n,o={})=>{const g=S.group({x,y:806,px:0,py:0});g.add(S.dyn(c=>{c.strokeStyle='rgba(10,8,24,.5)';c.lineWidth=4;c.beginPath();c.moveTo(1.5,0);c.lineTo(1.5,len);c.stroke();c.strokeStyle='#e9c36a';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(0,len);c.stroke()}),n);return g};
 const cp6=lamp(346,18,capsule(46,90,{y:62,rot:0,res:1.5})),ta6=lamp(104,50,tablet(56,{y:104,mark:true,res:1.6})),ca6=lamp(226,44,caplet(58,124,{y:104,res:1.6}));
 aw.add(cp6,ca6,ta6);
 aw.add(S.paper(`M${AL} 646 L${AR-30} 646 L${AR} 768 L${AL} 768Z`,{px:0,py:646,color:'#2f5fae',to:'#1b3870',thick:7,lift:24,plies:0,rough:.6,res:1.4,paint:c=>{for(let i=0;i<NS;i++){const x0=AL+i*sw*.965,x1=AL+(i+1)*sw*.965,X0=AL+i*sw,X1=AL+(i+1)*sw;M.cut(c,`M${x0} 640 L${x1} 640 L${X1} 772 L${X0} 772Z`,{color:i%2?'#f6ecd6':'#3e74c6',to:i%2?'#cfbd98':'#234a90',lift:3,rough:.3,rim:.7})}fillR(c,AL,640,900,140,lin(c,0,646,0,768,[[0,'rgba(8,12,40,.45)'],[.35,'rgba(8,12,40,0)'],[1,'rgba(255,250,230,.16)']]))}}));
 for(let i=0;i<NS;i++){const X=AL+i*sw,v=S.paper(`M${X} 764 L${X+sw} 764 L${X+sw} 806 C${X+sw-4} 838 ${X+4} 838 ${X} 806Z`,{px:0,py:0,color:i%2?'#fbf2de':'#3a6fc0',to:i%2?'#d8c7a2':'#234a90',thick:4,lift:12,plies:0,rough:.4,paint:c=>{c.strokeStyle='#e9c36a';c.lineWidth=5;c.beginPath();c.moveTo(X,803);c.bezierCurveTo(X+4,835,X+sw-4,835,X+sw,803);c.stroke();fillR(c,X,764,sw,8,'rgba(8,12,40,.28)')}});aw.add(v)}
 const board=S.paper(G.rrect(26,664,600,86,10),{px:0,py:0,color:'#f3cc6c',to:'#9a6420',thick:5,lift:16,plies:0,rough:.4,res:1.6,paint:c=>{M.foil(c,26,664,600,86,{a:.34});M.cut(c,G.rrect(34,672,584,70,7),{color:'#fbf4e2',to:'#e6d6b0',lift:-1,rough:.3});print(c,'2024 ADA guideline',326,725,54,'#1d3a78')}});aw.add(board);
 const lab6=(x,t)=>{const w=measure(t,38,700)+36;const g=S.group({x,y:790,px:0,py:0});g.add(S.paper(G.rrect(-w/2,-6,w,56,9),{px:0,py:0,color:'#2b4888',to:'#182a55',thick:4,lift:12,plies:0,rough:.4,res:1.6,paint:c=>{c.strokeStyle='rgba(244,204,112,.8)';c.lineWidth=2;c.beginPath();c.roundRect(-w/2+6,0,w-12,44,6);c.stroke();print(c,t,0,35,38,'#fff3d2')}}));return g};
 const lE=lab6(SX[0],'extraction'),lT=lab6(SX[1],'toothache');aw.add(lE,lT);
 // rain of pain: it splashes off whatever is in the way
 const DR=[...Array(64)].map((_,i)=>{const r=rng(i*13+7);r();return{x:-70+r()*1230,p:r(),v:.75+r()*.5,s:.75+r()*.6,k:r()}});
 let aR=()=>-999;const tDn=at('b6',"doesn't")-.08,tCv=at('b6','cover')-.06,tRc=at('b6','root')-.14;
 c6.add(S.dyn((c,t)=>{const u=t-t6-.35;if(u<0)return;const right=aR(t),hot=clamp((t-tCv)/.5);for(const d of DR){const dry=d.x<right,near=Math.abs(d.x-SX[2])<150;if(!near&&d.k<hot*.35)continue;const y1=dry?646:(SX.slice(1).some(X=>Math.abs(d.x-X)<88)?858:gumY(d.x)-6),y0=600,per=(y1-y0+90)/(560*d.v),f=((u/per+d.p)%1+1)%1,y=y0+f*(y1-y0+90),sc=d.s*(near?1+hot*.45:1);
      if(u/per+d.p<1&&f*per>u)continue;if(y<y1){c.save();c.translate(d.x,y-14);c.rotate(.14);c.scale(sc*1.12,sc*1.12);const bolt=()=>{c.beginPath();c.moveTo(5,-26);c.lineTo(-10,3);c.lineTo(-1.5,3);c.lineTo(-6,23);c.lineTo(11,-7);c.lineTo(2.5,-7);c.lineTo(10,-26);c.closePath()};c.save();c.translate(3,5);c.fillStyle='rgba(24,6,30,.42)';bolt();c.fill();c.restore();c.fillStyle=lin(c,-6,-24,8,20,[[0,'#ffd27a'],[.45,'#ff7a3c'],[1,'#d22f3a']]);bolt();c.fill();c.strokeStyle='rgba(255,246,214,.75)';c.lineWidth=1.5;c.beginPath();c.moveTo(5,-25);c.lineTo(-9,2.4);c.moveTo(-1,3);c.lineTo(-5,20);c.stroke();c.restore()}
    else{const q=(y-y1)/90;c.save();c.translate(d.x,y1);c.globalAlpha=1-q;c.strokeStyle='#ff7a50';c.lineWidth=3.4*(1-q)+.6;c.lineCap='round';for(const a of[-2.5,-1.95,-1.2,-.62]){c.beginPath();c.moveTo(Math.cos(a)*(6+q*14)*sc,Math.sin(a)*(5+q*16)*sc);c.lineTo(Math.cos(a)*(12+q*26)*sc,Math.sin(a)*(10+q*24)*sc);c.stroke()}c.restore()}}},{px:540,py:985}));
 // out in the rain
 const gh=S.dyn((c,t)=>{const p=E.io(clamp((t-tCv)/.5));if(p<=0)return;c.save();c.beginPath();c.rect(AR+4,600,(1190-AR)*p,300);c.clip();c.fillStyle='rgba(255,236,200,.13)';for(let k=0,x=AR;x<1200;x+=sw,k++)if(k%2)c.fillRect(x,600,sw,206);c.shadowColor='rgba(20,8,30,.85)';c.shadowBlur=9;c.setLineDash([15,12]);c.strokeStyle='#ffdf9c';c.lineWidth=5.5;c.lineCap='butt';for(let x=AR;x<1200;x+=sw){c.lineDashOffset=0;c.beginPath();c.moveTo(x+8,811);c.bezierCurveTo(x+14,834,x+sw-14,834,x+sw-8,811);c.stroke();c.beginPath();c.moveTo(x+sw,600);c.lineTo(x+sw,800);c.lineWidth=3.6;c.stroke();c.lineWidth=5.5}c.restore()},{px:540,py:985});
 const nc=S.group({x:898,y:712,px:0,py:0});nc.add(S.paper(G.rrect(-142,-36,284,72,12),{px:0,py:0,color:'#e2503f',to:'#8f1f30',thick:6,lift:20,plies:0,rough:.5,res:1.6,paint:c=>{c.strokeStyle='rgba(255,226,190,.85)';c.lineWidth=2.4;c.beginPath();c.roundRect(-134,-28,268,56,8);c.stroke();print(c,'not covered',0,14,42,'#fff6e2')}}));const lR=lab6(SX[2],'root canal');c6.add(gh,lR,nc);
 for(const X of[-84,84]){const hot=S.glow({x:SX[2]+X,y:1296,r:104,color:'#ff3a26',a:0});c6.add(hot);hot.to(tCv,{a:.95},.4,'out').to(tCv+.45,{a:.6},.4,'sine').to(tRc,{a:1},.4,'out')}
 // ---- time
 {const g4=at('b6','2024')-.06,a4=at('b6','ada')-.1,n6=at('b6','nonopioids')-.12,f6=at('b6','first')-.1;
  for(const g of[l6[0],l6[1]])for(const n of g.kids)n.set(-9,{a:1});l6[0].from(t6,{y:'+=880'},.55,'out');l6[1].from(t6+.04,{y:'+=880'},.6,'out');l6[2].from(t6+.02,{y:'+=900'},.66,'soft');S.sfx(t6,'whoosh',.8);S.sfx(t6+.5,'thud',.6);
  aw.set(-9,{x:-930});aw.to(g4+.25,{x:26},.62,'out');aw.to(g4+.87,{x:0},.3,'sine');S.sfx(g4+.25,'slide',.8);S.sfx(g4+.8,'thud',.5);aR=t=>AR+aw.get('x',t);
  lE.from(a4+.55,{y:'-=60',s:.3},.35,'back');lT.from(a4+.72,{y:'-=60',s:.3},.35,'back');S.sfx(a4+.6,'tap',.5);S.sfx(a4+.78,'tap',.5);
  for(const[q,t]of[[ta6,n6],[ca6,n6+.14]]){q.from(t,{y:'-=170'},.42,'back');q.to(t+.42,{rot:7},.2,'sine');q.to(t+.62,{rot:0},1.1,'spring');S.sfx(t+.1,'drop',.5)}
  cp6.from(f6,{y:'-=150'},.4,'out');for(const n of cp6.kids.slice(1))n.set(-9,{shade:.38});S.sfx(f6,'tick',.5);
  for(const q of[ta6,ca6])q.to(f6,{s:1.12},.14,'out').to(f6+.14,{s:1},.4,'spring');
  bad.g1.to(t6+.7,{a:.95},.4,'sine').to(n6,{a:.45},.8,'sine');bad.g2.to(t6+.7,{a:.6},.4,'sine').to(n6,{a:.12},.8,'sine');
  aw.to(tDn,{x:46},.2,'out').to(tDn+.2,{x:-6},.16,'in').to(tDn+.36,{x:30},.13,'out').to(tDn+.49,{x:0},.5,'spring');S.sfx(tDn,'slide',.7);S.sfx(tDn+.3,'thud',.5);
  nc.from(tCv+.08,{s:.2,rot:-14},.4,'back');lR.from(tRc,{y:'-=50',s:.3},.35,'back');S.sfx(tRc,'tap',.6);nc.to(tCv+.48,{rot:-3},.4,'sine');S.sfx(tCv+.08,'pop',.7);
  s6.move(tCv-.1,{s:1.025,x:10,y:6},.8,'io');s6.move(tRc,{s:1.035,x:16,y:9},t7-tRc,'sine');s6.move(t7,{s:3.1,x:1316,y:978},.34,'in');{const por=S.paper(G.blob(0,0,130,120,{seed:5,amp:.09,n:26}),{x:982,y:1310,px:0,py:0,color:'#a82a3a',to:'#5a1228',edge:'#4a1020',thick:6,lift:26,plies:0,rough:1.2,res:1.2,paint:c=>{M.hole(c,G.blob(0,4,92,84,{seed:8,amp:.1}),{color:'#c63a40',to:'#8f2238',depth:9,rough:1});M.hole(c,G.blob(0,6,54,48,{seed:9,amp:.1}),{color:'#e8583f',to:'#b8323c',depth:8,rough:1});c.fillStyle=rad(c,0,0,4,90,[[0,'rgba(255,214,140,.85)'],[1,'rgba(255,120,60,0)']]);c.fillRect(-140,-140,280,280)}});c6.add(por);por.show(t7+.02);por.from(t7+.02,{s:.05,rot:-60},.28,'in');por.to(t7+.02,{s:2.7},.32,'in')}S.sfx(t7,'whoosh',.8)}

 // =====================================================================================================
 // b7 a  as close as it gets: the root tip in its inflamed socket. Gold grains cool the fire, then it flares again
 // =====================================================================================================
 const e7=at('b7','enough')-.12,T7=at('b7','in')-.16,C7=t7+.32,s7=stage(0,C7,T7+.75,1000);
 const AX=596,AY=1010; // the apex
 {const a=s7.layer(.62,{o:0});put(a,S.paper(G.blob(540,985,1010,760,{seed:5,amp:.07}),{px:540,py:1000,color:'#c08d56',to:'#6f4326',lift:0,thick:0,plies:0,rough:0,shadow:0,res:.9,paint:c=>{ // deep spongy bone
   fillR(c,-600,150,2300,1700,rad(c,AX,AY,120,900,[[0,'#8d3a30'],[.36,'#a8683e'],[1,'#c4945c']]));M.trabecle(c,[[[-560,200],[1660,200],[1660,1800],[-560,1800]]],{seed:77,pitch:128,open:1,strut:.26,mid:'#8e5a34',mid2:'#6d3f26',deep:'#4a2018'});c.fillStyle=rad(c,AX,AY,260,760,[[0,'rgba(200,40,40,.30)'],[1,'rgba(20,6,20,.42)']]);c.fillRect(-600,150,2300,1700)}}))}
 const b7=s7.layer(.86,{o:.1});
 // near plate of bone with one great ragged opening
 const RIM=G.blob(AX-10,AY-20,418,352,{seed:9,amp:.10,n:26});
 const rim7=S.paper([...G.rect(-260,420,1660,1120),...RIM],{px:540,py:1000,color:'#e8c892',to:'#a5733f',edge:'#94683a',lift:34,thick:14,plies:0,rough:1.2,res:1.1,paint:c=>{fillR(c,-300,400,1800,1200,rad(c,AX,AY,330,860,[[0,'#f7e0b4'],[.35,'#deb67a'],[1,'#8f5f36']]));const B=G.offset(RIM,46)[0];const ins=([x,y])=>{let r=false;for(let i=0,j=B.length-1;i<B.length;j=i++){const[a,b]=B[i],[q,d]=B[j];if((b>y)!==(d>y)&&x<(q-a)*(y-b)/(d-b)+a)r=!r}return r};M.trabecle(c,[[[-260,420],[1400,420],[1400,1540],[-260,1540]]],{seed:41,pitch:104,open:.97,strut:.30,keep:p=>!ins(p)});
   for(const[o,k]of[[10,.5],[24,.32],[40,.2]]){const q=G.offset(RIM,o)[0];M.lines(c,[[...q,q[0]]],{color:'#7b4a22',w:2.4,a:k,emboss:.6})}}});b7.add(rim7);
 // inflamed tissue in stacked sheets, hotter toward the apex
 const c7=s7.layer(1,{o:.06});
 const tis7=S.paper(G.offset(RIM,16),{px:540,py:1000,color:'#8c1f34',to:'#4e0f24',lift:0,thick:0,shadow:0,plies:0,rough:.6,res:1.1,paint:c=>{const cols=[['#8c1f34','#5a1228'],['#a82a3a','#7b1a30'],['#c63a40','#97243a'],['#df5546','#b23240'],['#f27a4e','#cf4a40'],['#ffa65e','#ea6a44'],['#ffd58a','#f99a52']];cols.forEach(([a,b],i)=>{if(i)M.hole(c,G.blob(AX-6*i+4,AY+2-i*3,410-i*56,342-i*47,{seed:20+i,amp:.085,n:24}),{color:a,to:b,depth:15-i,rough:1.4,seed:i+2,lip:'rgba(255,220,190,.4)'})});
   speck(c,180,660,830,700,900,12,'rgba(255,214,190,.20)',1.6,4.6);speck(c,180,660,830,700,500,13,'rgba(80,6,22,.26)',1.6,5);
   for(let i=0;i<8;i++){const a=i/8*6.283+.3;M.vessels(c,{from:[AX+Math.cos(a)*462,AY+Math.sin(a)*400],dir:a*57.3+180,len:246,w:12,depth:4,seed:i+31,color:i%3===1?'#4c69b8':'#7c1026',a:.9,lift:4,side:.2})}
   // immune cells crowding in
   const r=rng(17);for(let i=0;i<54;i++){const a=r()*6.283,d=.46+r()*.44,x=AX+Math.cos(a)*400*d,y=AY+Math.sin(a)*330*d,q=11+r()*9;M.cut(c,G.blob(x,y,q,q*.92,{seed:i+3,amp:.09}),{color:'#f2d3e6',to:'#b987b8',lift:4,rough:.6});M.cut(c,G.blob(x-q*.18,y-q*.1,q*.42,q*.36,{seed:i+9,amp:.14}),{color:'#7c4aa4',to:'#4d2a78',lift:1.5,rough:.5});M.cut(c,G.blob(x+q*.32,y+q*.22,q*.34,q*.3,{seed:i+19,amp:.14}),{color:'#8a56b2',to:'#5a3288',lift:1.5,rough:.5})}}});c7.add(tis7);
 const fire=S.glow({x:AX,y:AY+30,r:430,color:'#ff3412',a:.8}),fire2=S.glow({x:AX,y:AY+20,r:210,color:'#ffa02c',a:.7});c7.add(fire,fire2);
 // the nerve that carries it, and its vessels, up to the foramen
 const bz=(p,n=48)=>[...Array(n+1)].map((_,i)=>{const t=i/n,u=1-t;return[u*u*u*p[0]+3*u*u*t*p[2]+3*u*t*t*p[4]+t*t*t*p[6],u*u*u*p[1]+3*u*u*t*p[3]+3*u*t*t*p[5]+t*t*t*p[7]]});
 const NV=bz([AX+16,AY+16,AX+70,AY+150,880,1150,1190,1330]);
 const run7=S.group({px:540,py:1000});c7.add(run7);run7.add(S.paper(G.strip(NV.map(p=>p),[34,74]),{px:540,py:1000,color:'#fbd67e',to:'#c78a2e',lift:16,thick:5,plies:0,rough:.8,res:1.3,paint:c=>{for(const o of[-26,-17,-9,0,9,17,26]){const q=NV.map(([x,y],i)=>{const f=.35+.65*i/48;return[x-o*f*.55,y+o*f*.84]});M.lines(c,[q],{color:o%2?'#a3661a':'#8c5312',w:3,a:.62,emboss:.7})}}}));
 for(const[dx,dy,k,w,h]of[[-44,34,'#c22f3e',[13,30],'rgba(255,216,206,.6)'],[34,-52,'#4a6fc4',[13,28],'rgba(214,230,255,.6)']]){const q=NV.map(([x,y],i)=>{const f=i/48;return[x+dx*f*1.5-(1-f)*4*Math.sign(dx),y+dy*f*1.5]});run7.add(S.paper(G.strip(q,w),{px:540,py:1000,color:k,to:mix(k,'ink',.4),lift:14,thick:4,plies:0,rough:.7,res:1.2,paint:c=>M.lines(c,[q.map(([x,y])=>[x-3,y-4])],{color:h,w:4})}))}
 // the root: cement, dentin with its tubules, the filled canal
 const Rl=bz([196,480,248,700,420,930,AX-34,AY+22],40),Rr=bz([AX+30,AY+14,680,880,770,700,820,480],40),ROOT=[[...Rl,[AX-10,AY+34],[AX+14,AY+30],...Rr]];
 const Cl=bz([418,480,452,700,520,880,AX-9,AY-14],40),Cr=bz([AX+11,AY-16,604,860,612,700,604,480],40),CANAL=[[...Cl,[AX,AY-6],...Cr]];
 const rt7=S.group({px:540,py:1000});c7.add(rt7);
 rt7.add(S.paper(G.offset(ROOT,17),{px:0,py:0,color:'#eba898',to:'#a9483f',edge:'#7c2630',lift:26,thick:5,plies:0,rough:.7,res:1.2,paint:c=>M.lines(c,G.offset(ROOT,9).map(p=>p.concat([p[0]])),{color:'#ffdccd',w:2.4,a:.6})}));
 rt7.add(S.paper(ROOT,{px:0,py:0,color:'#f1d6a2',to:'#b98647',edge:'#8d5a28',lift:34,thick:9,plies:0,rough:.7,res:1.35,paint:c=>{fillR(c,150,440,720,640,lin(c,200,0,830,0,[[0,'#f7e2b6'],[.35,'#eccb90'],[.7,'#d3a562'],[1,'#a87238']]));
   M.plies(c,ROOT,{n:3,step:15,color:'#e6c48a',to:'#f6dfb2',lift:9,rough:1.2});
   // dentinal tubules sweep from the canal to the surface
   const L=[],H=[];for(let i=1;i<150;i++){const t=i/150,k=t*40,j=Math.min(39,Math.floor(k)),f=k-j,A=(P,q)=>[lerp(P[j][0],P[j+1][0],f),lerp(P[j][1],P[j+1][1],f)],l=A(Rl),cl=A(Cl),rr=A([...Rr].reverse()),cr=A([...Cr].reverse());for(const[a,b,s]of[[cl,l,-1],[cr,rr,1]]){const p=[];for(let m=0;m<=8;m++){const u=.02+m/8*.80;p.push([lerp(a[0],b[0],u),lerp(a[1],b[1],u)-Math.sin(u*6.283)*7-u*20])}(i%2?L:H).push(p)}}
   M.lines(c,L,{color:'#7c4a1a',w:2,a:.36});M.lines(c,H,{color:'#fff5d8',w:1.8,a:.5});
   M.hole(c,CANAL,{color:'#7a3f16',to:'#4c220c',depth:16,rough:.6});clip(c,CANAL,c=>{const G1=[[...Cl.map(([x,y],i)=>[x+13-i*.18,y]),[AX,AY-22],...Cr.map(([x,y],i)=>[x-7-i*.16,y])]];M.cut(c,G1,{color:'#ff9f56',to:'#d95f1e',lift:9,rough:.8,paint:c=>{fillR(c,400,440,240,600,lin(c,420,0,620,0,[[0,'rgba(255,226,176,.65)'],[.34,'rgba(255,200,130,.12)'],[1,'rgba(130,40,4,.5)']]));const q=[];for(let i=0;i<30;i++){const y=486+i*18;q.push([[420,y+8],[510,y-6],[620,y+10]])}M.lines(c,q,{color:'#a03c08',w:2,a:.3,emboss:.4})}})});
   c.fillStyle=rad(c,AX,AY,10,330,[[0,'rgba(255,90,40,.55)'],[.5,'rgba(255,90,40,.14)'],[1,'rgba(255,90,40,0)']]);c.fillRect(100,440,900,640)}}));
 // OWNER'S NOTE: nothing on a root may look like hair. The ligament is one thin smooth band (added under the root below), no loose fibres
 // pain pulses run along the nerve; gold grains arrive
 const puls=S.dyn((c,t)=>{const lv=pain7(t);for(let k=0;k<5;k++){const f=((t*(.75+lv*.7)+k/5)%1),i=Math.min(47,Math.floor(f*48)),[x,y]=NV[i],r=(15+f*20)*(.35+.75*lv);if(lv<.05)continue;c.globalCompositeOperation='screen';c.fillStyle=rad(c,x,y,0,r*2.1,[[0,`rgba(255,250,220,${.95*lv})`],[.3,`rgba(255,150,70,${.75*lv})`],[1,'rgba(255,60,30,0)']]);c.beginPath();c.arc(x,y,r*2.1,0,7);c.fill();c.globalCompositeOperation='source-over'}},{px:540,py:1000});c7.add(puls);
 const ring7=S.dyn((c,t)=>{c.globalCompositeOperation='screen';for(let k=0;k<4;k++){const u=(t-e7-.06-k*.27)/.9;if(u<=0||u>=1)continue;const r=60+E.out(u)*400,k0=.75*(1-u),q=Math.max(0,(r-120)/r);c.save();c.translate(AX,AY+16);c.scale(1,.84);c.fillStyle=rad(c,0,0,q*r,r*1.06,[[0,'rgba(255,90,40,0)'],[.78,`rgba(255,${Math.round(140-u*80)},50,${k0})`],[1,'rgba(255,90,40,0)']]);c.beginPath();c.arc(0,0,r*1.06,0,Math.PI*2);c.fill();c.restore()}c.globalCompositeOperation='source-over'},{px:540,py:1000});c7.kids.splice(c7.kids.indexOf(rt7),0,ring7);ring7.parent=c7;S.nodes=S.nodes.filter(n=>n!==ring7);
 const i7=at('b7','ibuprofen')-.1,pain7=t=>{const a=clamp((t-i7-.5)/.5),b=clamp((t-e7)/.35);return(1-.82*a)*(1-b)+b*1.15};
 const f7=s7.layer(1.02,{o:.5}),inP7=(B,x,y)=>{let q=false;for(let i=0,j=B.length-1;i<B.length;j=i++){const[a,b]=B[i],[e,d]=B[j];if((b>y)!==(d>y)&&x<(e-a)*(y-b)/(d-b)+a)q=!q}return q},GR=[];
{const r=rng(431),inR=G.offset(RIM,-40)[0],outR=G.offset(ROOT,34)[0];for(let k=0;k<4000&&GR.length<24;k++){const x=180+r()*830,y=650+r()*700,q=15+r()*13;if(!inP7(inR,x,y)||inP7(outR,x,y)||y>1290)continue;if(NV.some(([a,b])=>Math.hypot(a-x,b-y)<58))continue;if(GR.some(g=>Math.hypot(g.x-x,g.y-y)<g.r+q+22))continue;GR.push({x,y,r:q,k:r()})}GR.sort((a,b)=>Math.hypot(b.x-AX,b.y-AY)-Math.hypot(a.x-AX,a.y-AY))}
GR.forEach((g,i)=>{const n=tablet(g.r,{x:g.x,y:g.y,rot:g.k*300,res:1.4,lift:12});f7.add(n);const t=i7+.34+i*.013,far=Math.min(1,Math.hypot(g.x-AX,g.y-AY)/330),j=(g.k-.5)*26; // in along the artery, out at the apex
 n.set(-9,{x:1180+j,y:1376+j,s:.6,rot:g.k*300-300}).to(t,{x:868+j,y:1188+j*.5,s:.85,rot:g.k*300-160},.15,'lin').to(t+.15,{x:690+j*.7,y:1100+j*.5,s:1.08,rot:g.k*300-90},.11,'lin').to(t+.26,{x:g.x,y:g.y,s:1,rot:g.k*300},.20+.18*far,'out');n.show(t);
 n.to(e7+g.k*.3,{s:.05,rot:'+=90'},.32,'in');n.t1=e7+g.k*.3+.34});
fire.to(i7+.52,{a:.22},.5,'sine').to(e7,{a:1},.3,'out');fire2.to(i7+.52,{a:.15},.5,'sine').to(e7,{a:1},.3,'out').to(e7+.32,{a:.6},.3,'sine');for(let k=0;k<2;k++)fire.to(e7+.35+k*.36,{a:.7},.16,'sine').to(e7+.51+k*.36,{a:1},.18,'sine');S.sfx(i7+.4,'drop',.5);S.sfx(i7+.6,'drop',.5);S.sfx(e7,'pop',.7);
 // arrival: we come out of the red into the socket, and the bone closes round us
 s7.cut(C7,{s:1.16,y:10});s7.move(C7,{s:1.0},1.5,'out');s7.move(e7,{s:1.09,y:14},.9,'out');
 rim7.set(-9,{s:2.8}).to(C7,{s:1},.62,'soft');tis7.set(-9,{s:2.1}).to(C7,{s:1},.60,'soft');rt7.set(-9,{y:-560,s:1.12}).to(C7,{y:0,s:1},.56,'soft');run7.set(-9,{x:460,y:330}).to(C7+.04,{x:0,y:0},.6,'soft');S.sfx(C7+.1,'thud',.5);
 {const k=s7.layer(1.9,{o:.8});put(k,soft(-160,560,1400,900,12,c=>{const bl=(x,y,r,sd)=>M.cut(c,G.blob(x,y,r,r*.8,{seed:sd,amp:.16}),{color:'#3a1420',to:'#1a0812',lift:0,rough:1});bl(-60,1390,190,3);bl(1180,700,150,4);bl(1130,1420,130,6)},{res:.3}))}

 // =====================================================================================================
 // b7 b  forty-nine emergency patients on ibuprofen alone, one blister each. Twenty took the backup opioid
 // =====================================================================================================
 const t8=B.b8.t0-.30,s7b=stage(10,T7,t8+.8),BX=364,BY7=642,PT=97,cell7=i=>[BX+(i%7+.5)*PT,BY7+(Math.floor(i/7)+.5)*PT],PICK=[1,3,6,8,11,12,16,19,21,24,26,29,32,34,37,38,41,43,45,47];
 const c7b=s7b.layer(1,{o:0});
 c7b.add(S.paper(G.rrect(-70,560,1230,960,34),{px:540,py:985,color:'#dfe5ee',to:'#8b97ab',lift:40,thick:9,plies:0,rough:.3,res:1.3,paint:c=>{fillR(c,-80,550,1250,980,lin(c,0,560,900,1420,[[0,'#f4f7fb'],[.22,'#b9c3d2'],[.4,'#e9eef5'],[.6,'#aab5c6'],[.8,'#dfe6ef'],[1,'#8390a6']]));
   // knurled foil
   c.lineWidth=1.3;for(let x=-900;x<1200;x+=11){c.strokeStyle='rgba(60,74,102,.17)';c.beginPath();c.moveTo(x,550);c.lineTo(x+980,1530);c.stroke();c.strokeStyle='rgba(255,255,255,.34)';c.beginPath();c.moveTo(x+2,550);c.lineTo(x+982,1530);c.stroke();c.strokeStyle='rgba(60,74,102,.12)';c.beginPath();c.moveTo(x+980,550);c.lineTo(x,1530);c.stroke()}
   M.foil(c,-80,550,1250,980,{a:.42,angle:-32,stops:[[0,0],[.1,.5],[.18,-.2],[.32,.2],[.42,.95],[.47,.15],[.6,-.35],[.74,.5],[.8,-.1],[1,.2]]});
   // plastic tray and blisters
   M.cut(c,G.rrect(BX-14,BY7-14,PT*7+28,PT*7+28,18),{color:'#eef3f9',to:'#b9c5d6',lift:5,rough:.3,a:.55});
   for(let i=0;i<49;i++){const[x,y]=cell7(i);M.cut(c,G.ellipse(x,y,43.5,43.5,48),{color:'#f3f7fc',to:'#9aa8bf',lift:6,rough:.2,tex:.3});M.hole(c,G.ellipse(x,y,38,38,48),{color:'#8f9db5',to:'#d6deea',depth:8,rough:.2,tex:.3});
     const r=29;c.save();c.translate(x,y);c.fillStyle='rgba(20,24,50,.45)';c.beginPath();c.arc(4,6,r+1,0,7);c.fill();c.fillStyle='#7c4a10';c.beginPath();c.arc(1.8,2.8,r,0,7);c.fill();c.fillStyle=lin(c,-r*.7,-r*.8,r*.7,r*.85,[[0,'#ffe9a6'],[.3,'#f6cc5d'],[.62,'#d9992b'],[1,'#8d5513']]);c.beginPath();c.arc(0,0,r,0,7);c.fill();c.strokeStyle='rgba(120,70,10,.5)';c.lineWidth=1.4;c.beginPath();c.arc(0,0,r*.82,0,7);c.stroke();c.strokeStyle='rgba(255,248,216,.75)';c.beginPath();c.arc(.7,1,r*.82,0,7);c.stroke();c.strokeStyle='#8f5a12';c.lineWidth=3.2;c.beginPath();c.moveTo(-r*.76,0);c.lineTo(r*.76,0);c.stroke();c.strokeStyle='rgba(255,246,206,.8)';c.lineWidth=1.2;c.beginPath();c.moveTo(-r*.76,2);c.lineTo(r*.76,2);c.stroke();
     // the clear dome over it
     c.fillStyle=rad(c,-13,-17,2,46,[[0,'rgba(255,255,255,.62)'],[.35,'rgba(255,255,255,.10)'],[.8,'rgba(255,255,255,.02)'],[1,'rgba(40,60,110,.28)']]);c.beginPath();c.arc(0,0,38,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;c.lineCap='round';c.beginPath();c.arc(0,0,32,3.5,4.5);c.stroke();c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;c.beginPath();c.arc(0,0,32.5,.5,1.2);c.stroke();c.restore()}
   for(let i=1;i<7;i++){c.fillStyle='rgba(70,84,112,.42)';for(let q=0;q<56;q++){c.fillRect(BX-14+q*12.6,BY7+i*PT-1,6,2);c.fillRect(BX+i*PT-1,BY7-14+q*12.6,2,6)}}
   // what the pack holds
   for(const[y,str,z,k]of[[936,'emergency',38,'#3a4966'],[978,'patients',38,'#3a4966']]){print(c,str,179,y+1.6,z,'rgba(255,255,255,.85)');print(c,str,178,y,z,k)}
 }}));
 const n41=soft(18,676,330,140,0,c=>engrave(c,'41%',178,760,142,{color:'#1f3a78',shc:'4,12,44',depth:5,lip:'rgba(255,255,255,.95)'}),{res:1.7,px:178,py:750}),n20=soft(30,834,300,64,0,c=>{print(c,'20 of 49',179,885.6,52,'rgba(255,255,255,.85)');print(c,'20 of 49',178,884,52,'#1f3a78')},{res:1.7,px:178,py:866});c7b.add(n41,n20);
 const glint=S.dyn((c,t)=>{const u=(t-T7-.5)/1.15;if(u<=0||u>=1)return;const x=-420+u*1900;c.save();c.globalCompositeOperation='screen';c.transform(1,0,-.36,1,340,0);c.fillStyle=lin(c,x-150,0,x+150,0,[[0,'rgba(255,255,255,0)'],[.35,'rgba(255,255,255,.16)'],[.5,'rgba(255,255,255,.62)'],[.6,'rgba(255,255,255,.18)'],[1,'rgba(255,255,255,0)']]);c.fillRect(x-150,560,300,900);c.restore()},{px:540,py:985});c7b.add(glint);
 const lab7=S.group({x:178,y:1096,px:0,py:0});lab7.add(S.paper(G.rrect(-138,-62,276,124,12),{px:0,py:0,color:'#4a86dd',to:'#234a90',thick:6,lift:18,plies:0,rough:.4,res:1.5,paint:c=>{c.strokeStyle='rgba(222,236,255,.7)';c.lineWidth=2.2;c.beginPath();c.roundRect(-129,-53,258,106,8);c.stroke();for(const[y,q]of[[-7,'took the'],[37,'backup opioid']]){print(c,q,1,y+1.6,36,'rgba(4,14,44,.6)');print(c,q,0,y,36,'#ffffff')}}}));c7b.add(lab7);
 // the gold tablet alone, under the count, is what all of them had first
 const tb7=tablet(56,{x:88,y:1244,mark:true,res:3}),pl7=S.dyn(c=>{for(const[y,q]of[[1238,'ibuprofen'],[1278,'alone']]){print(c,q,158.6,y+1.4,36,'rgba(255,255,255,.85)',700,'left');print(c,q,158,y,36,'#6a420c',700,'left')}},{px:540,py:985});c7b.add(tb7,pl7);
 const k7=at('b7','took')-.10,ba7=at('b7','backup')-.08,em7=at('b7','emergency')-.05,ab7=at('b7','four')-.10,q7=rng(77);
 PICK.map((i,n)=>[q7(),i,n]).sort((a,b)=>a[0]-b[0]).forEach(([,i],n)=>{const[x,y]=cell7(i),t=ab7+n*.082,g=S.group({x,y,px:0,py:0});
  g.add(S.paper(G.star(0,0,33,46,13,i),{px:0,py:0,color:'#f8fbff',to:'#8e9cb4',lift:9,thick:2,plies:0,rough:1,res:1.4}),capsule(40,76,{res:1.8,rot:-28+(i*47)%56,lift:15,beads:i+2}));c7b.add(g);g.from(t,{s:.1,rot:-70},.34,'back');if(n%2===0)S.sfx(t,'pop',.45);g.to(ba7+(x-BX)/680*.2,{s:1.16},.12,'out').to(ba7+(x-BX)/680*.2+.12,{s:1},.3,'spring')});
 tb7.set(-9,{x:178,y:772,s:2.0,rot:-14}).to(T7+.55,{rot:0},.7,'spring').to(ab7-.20,{x:88,y:1250,s:1},.30,'in').to(ab7+.10,{y:'-=16'},.11,'out').to(ab7+.21,{y:1244},.2,'bounce');S.sfx(ab7+.08,'tap',.6);
 n41.from(ab7,{s:.25,rot:-9},.38,'back');n20.from(ab7+.22,{s:.25},.34,'back');S.sfx(ab7,'thud',.6);
 lab7.from(k7,{y:'+=70',s:.4,rot:8},.42,'back');lab7.to(k7+.42,{rot:-2.5},.3,'sine');S.sfx(k7,'pop',.7);
 s7b.cut(T7,{x:-1260,y:-30});for(const g of s7b.L)g.set(T7,{rot:5}).to(T7,{rot:0},.7,'soft');s7b.move(T7,{x:0,y:0},.66,'soft');s7b.move(T7+.7,{s:1.03},4,'sine');S.sfx(T7,'whoosh',.8);S.sfx(T7+.5,'thud',.5);

 // =====================================================================================================
 // b8  who should not take it: the body opened like a relief map, every risk in its true place
 // =====================================================================================================
 const t9=B.b9.t0-.36,s8=stage(20,t8,t9+.30);
 const sym=(h,cx=540)=>{const p=[...h.map(([d,y])=>[cx+d,y]),...[...h].reverse().map(([d,y])=>[cx-d,y])];return G.smooth(p,true)};
 const BODY=sym([[62,470],[66,600],[74,664],[104,700],[196,722],[276,744],[330,800],[348,880],[352,980],[366,1100],[386,1240],[404,1500]]),
  CAV=sym([[34,520],[36,660],[60,712],[140,742],[192,790],[212,870],[208,970],[192,1070],[184,1150],[198,1240],[222,1320],[232,1500]]);
 const offc=(sh,o)=>{const Q=sh[0];return[G.offset(sh,o)[0].filter(([x,y])=>{let m=1e9;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const[ax,ay]=Q[j],[bx,by]=Q[i],dx=bx-ax,dy=by-ay,u=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1));m=Math.min(m,Math.hypot(x-ax-u*dx,y-ay-u*dy))}return m>=Math.abs(o)-1.6})]};
 const RG=[['#1b2754','#0e1637',150],['#2f3478','#1d2358',112],['#54408e','#372c6c',76],['#8a4c92','#5f3578',40]];
 put(s8.layer(.72,{o:0}),plate(500,1470,c=>{fillR(c,-200,480,1500,1000,lin(c,0,560,0,1420,[[0,'#121b40'],[1,'#090e26']]));for(const[a,b,o]of RG)M.hole(c,offc(BODY,o),{color:a,to:b,depth:17,rough:1.2,seed:o,lip:'rgba(196,186,255,.34)'});
   // little incised contour ticks between the sheets
   for(const o of[131,94,58]){const q=offc(BODY,o)[0];M.lines(c,[[...q,q[0]]],{color:'#0a0f2c',w:2,a:.4,emboss:.22})}
   c.fillStyle=rad(c,540,930,200,760,[[0,'rgba(255,150,130,.26)'],[.5,'rgba(255,150,130,.05)'],[1,'rgba(4,4,20,.55)']]);c.fillRect(-200,480,1500,1000)}));
 const c8=s8.layer(1,{o:.1}),P8={px:540,py:985};
 c8.add(S.paper(BODY,{...P8,color:'#f0a58e',to:'#a5527a',lift:34,thick:12,plies:0,rough:.8,res:1.2,paint:c=>{fillR(c,100,440,900,1080,rad(c,470,760,60,760,[[0,'#ffc9a8'],[.3,'#f0a08c'],[.62,'#cf6f80'],[1,'#8c4478']]));M.plies(c,BODY,{n:2,step:15,color:'#ef9d8c',to:'#f9bea2',lift:9,rough:1.1});
   // arms fall away from the trunk
   for(const s of[-1,1])M.hole(c,G.smooth([[540+s*238,892],[540+s*252,960],[540+s*262,1090],[540+s*282,1240],[540+s*312,1500],[540+s*284,1500],[540+s*258,1250],[540+s*244,1090],[540+s*238,970]],true),{color:'#5f3578',to:'#372c6c',depth:9,rough:.7});
   for(const s of[-1,1])M.lines(c,[[[540+s*52,716],[540+s*120,722],[540+s*190,742],[540+s*250,752]]],{color:'#8c3a5c',w:9,a:.45,emboss:.8,taper:.4});
   // the opened trunk: edge of muscle, then the dark cavity
   M.hole(c,CAV,{color:'#d4525c',to:'#8a2848',depth:16,rough:.8,paint:c=>{const L=[];for(let i=0;i<150;i++){const y=560+i*6.2;L.push([[300,y+12],[420,y],[540,y+8],[660,y],[780,y+12]])}M.lines(c,L,{color:'#6d1530',w:1.6,a:.4});M.lines(c,L.map(p=>p.map(([x,y])=>[x,y+2.6])),{color:'#ffb8a8',w:1.2,a:.3})}});
   M.hole(c,G.offset(CAV,-15),{color:'#5a1838',to:'#250a22',depth:19,rough:.9,paint:c=>{
     // spine, ribs, pelvis in the depth
     for(let y=652;y<1330;y+=31){for(const s of[-1,1])M.cut(c,`M540 ${y+6} L${540+s*36} ${y+1} L${540+s*36} ${y+9} L540 ${y+16}Z`,{color:'#b98f86',to:'#7a4c58',lift:2,rough:.5});M.cut(c,G.rrect(518,y,44,24,7),{color:'#dcb9a2',to:'#8f5f66',lift:4,rough:.6})}
     for(let i=0;i<9;i++)for(const s of[-1,1]){const y=742+i*33,w=128+Math.sin((i+1)/9*2.6)*62,q=[];for(let k=0;k<=14;k++){const u=k/14;q.push([540+s*(22+u*w),y-Math.sin(u*2.3)*20+u*u*44])}M.cut(c,G.strip(q,[13,10]),{color:'#d2ab98',to:'#7d4a5a',lift:4,rough:.5,a:.9})}
     for(const s of[-1,1])M.cut(c,G.smooth([[540+s*30,1236],[540+s*96,1196],[540+s*172,1196],[540+s*196,1250],[540+s*164,1330],[540+s*110,1420],[540+s*60,1420],[540+s*76,1330]],true),{color:'#d2ab98',to:'#7d4a5a',lift:6,rough:.7,paint:c=>M.lines(c,[[[540+s*52,1244],[540+s*110,1220],[540+s*176,1222]]],{color:'#5a2c40',w:3,a:.5,emboss:.5})});
     c.fillStyle=rad(c,540,960,60,520,[[0,'rgba(255,120,90,.16)'],[1,'rgba(20,4,22,.62)']]);c.fillRect(280,480,520,1040)}})}}));
 // the vessels: baked once dim, once alight
 const tube=(c,p,w,k,h)=>{const s=G.smooth(p,false)[0];M.cut(c,G.strip(s,w),{color:k,to:mix(k,'ink',.42),lift:4,rough:.4});M.lines(c,[s.map(([x,y])=>[x-1.6,y-1.6])],{color:h,w:Math.max(1.4,(w[0]||w)*.2),a:.8})};
 const VES=(c,lit)=>{const A=lit?'#ff4a4a':'#b3283c',V=lit?'#5f9bff':'#4562a8',ha=lit?'#ffe0c4':'rgba(255,196,186,.8)',hv=lit?'#e2efff':'rgba(200,216,255,.7)';
  for(const s of[-1,1]){tube(c,[[540,806],[540+s*70,770],[540+s*150,752],[540+s*236,766],[540+s*290,840],[540+s*300,980],[540+s*312,1130],[540+s*330,1300],[540+s*346,1470]],[11,5],V,hv);tube(c,[[540,816],[540+s*66,786],[540+s*150,768],[540+s*224,782],[540+s*272,850],[540+s*282,980],[540+s*296,1130],[540+s*314,1300],[540+s*330,1470]],[12,5],A,ha);tube(c,[[540+s*8,816],[540+s*22,740],[540+s*26,660],[540+s*30,520]],[11,8],A,ha);tube(c,[[540+s*14,812],[540+s*40,730],[540+s*44,650],[540+s*46,520]],[10,8],V,hv)}
  tube(c,[[522,880],[522,1000],[524,1120],[524,1232]],[17,13],V,hv);tube(c,[[548,880],[548,1000],[546,1120],[546,1226]],[19,14],A,ha);
  for(const s of[-1,1]){tube(c,[[536+s*8,1220],[540+s*46,1286],[540+s*96,1350],[540+s*140,1480]],[12,9],A,ha);tube(c,[[534+s*4,1234],[540+s*34,1300],[540+s*82,1366],[540+s*122,1480]],[11,9],V,hv);tube(c,[[540,1104],[540+s*34,1120],[540+s*66,1136]],[10,8],A,ha);tube(c,[[540,1124],[540+s*34,1138],[540+s*66,1152]],[10,8],V,hv)}
  if(lit)clip(c,G.offset(BODY,-7),c=>{for(const s of[-1,1])for(let i=0;i<7;i++)M.vessels(c,{from:[540+s*(276+i*7),880+i*78],dir:s>0?42+i*6:138-i*6,len:46,w:4.5,depth:3,seed:i+3,color:A,lift:1})})};
 const vsh=[...G.offset(BODY,-6)],mkV=lit=>{const bx={x:170,y:500,w:740,h:980};let cv;const n=S.dyn((c,t)=>{const m=lit?n.get('m',t):1;if(m<=0)return;if(!cv){const r=1.25*LO,a=createCanvas(Math.ceil(bx.w*r),Math.ceil(bx.h*r)),q=a.getContext('2d');q.scale(r,r);q.translate(-bx.x,-bx.y);VES(q,lit);cv=a}if(lit){c.save();c.beginPath();c.arc(560,900,m*680,0,7);c.clip();c.shadowColor='rgba(255,90,70,.9)';c.shadowBlur=16;c.drawImage(cv,bx.x,bx.y,bx.w,bx.h);c.restore()}else c.drawImage(cv,bx.x,bx.y,bx.w,bx.h)},P8);return n};
 // gullet, behind the windpipe and the heart
 {const q=G.smooth([[557,500],[558,640],[562,760],[568,860],[578,930],[592,990]],false)[0];c8.add(S.paper(G.strip(q,[31,26]),{px:0,py:0,plies:0,color:'#e39a8c',to:'#9a4656',lift:6,thick:3,rough:.5,res:1.4,shade:.12,paint:c=>{for(const d of[-8,-2,4,9])M.lines(c,[q.map(([x,y])=>[x+d,y])],{color:'#7d2f42',w:1.8,a:.5,emboss:.5})}}))}
 const ves=mkV(false),vesL=mkV(true);c8.add(ves,vesL);
 // organs. Each sits in the shade until it is asked about
 const org=(x,y,...n)=>{const g=S.group({x,y,px:0,py:0});g.add(...n);c8.add(g);g.sheets=n;for(const m of n)m.set(-9,{shade:.24});return g};
 const pp={px:0,py:0,plies:0};
 const piv=(g,x,y,b=1,dx=0)=>{g.px=x;g.py=y;g.b0=b;g.set(-9,{s:b,x:g.get('x',-9)+dx});return g};
 // kidneys, cut open
 const KD=s=>S.paper(G.tf(G.svg('M-22 -66 C14 -70 36 -44 30 -18 C26 -4 22 4 28 18 C38 46 18 70 -16 68 C-50 64 -60 26 -58 -4 C-56 -40 -48 -64 -22 -66Z'),{sx:s,sy:1}),{...pp,color:'#b5524c',to:'#7a2a34',lift:12,thick:4,rough:.6,res:1.9,paint:c=>{c.save();c.scale(s,1);M.cut(c,'M-22 -54 C6 -58 22 -40 20 -20 C14 -4 12 4 18 20 C24 40 8 58 -14 56 C-40 52 -48 24 -46 -4 C-44 -32 -40 -52 -22 -54Z',{color:'#e08a70',to:'#b0564e',lift:-1,rough:.5});for(const[x,y,a]of[[-20,-40,.5],[-36,-16,.12],[-37,12,-.2],[-20,38,-.7],[2,-44,1.1],[4,46,-1.3]]){c.save();c.translate(x,y);c.rotate(a);M.cut(c,'M-12 -11 C-14 0 -12 8 -11 12 L14 2 L14 -2Z',{color:'#a83c46',to:'#6d1c30',lift:3,rough:.4});c.restore()}M.cut(c,'M26 -8 C10 -22 -6 -30 -10 -24 C-6 -14 -22 -10 -22 -2 C-20 6 -8 6 -10 16 C-8 26 8 16 26 8Z',{color:'#ffd98a',to:'#d99a3e',lift:4,rough:.5});c.restore()}});
 const kL=KD(1),kR=KD(-1);kR.set(-9,{x:178});kL.set(-9,{x:0});const kid=piv(org(452,1146,kL,kR),89,0);
 // liver
 const liv=org(0,0,S.paper('M352 1050 C352 1010 390 990 440 992 C510 994 580 1004 636 1012 C600 1040 560 1052 520 1064 C470 1082 420 1112 380 1108 C356 1102 350 1080 352 1050Z',{...pp,color:'#a3503e',to:'#5c2226',lift:13,thick:5,rough:.7,res:1.5,paint:c=>{const s=G.svg('M352 1050 C352 1010 390 990 440 992 C510 994 580 1004 636 1012 C600 1040 560 1052 520 1064 C470 1082 420 1112 380 1108 C356 1102 350 1080 352 1050Z');M.plies(c,s,{n:2,step:11,color:'#b05c46',to:'#c87a5c',lift:5});M.lines(c,[[[540,1000],[530,1030],[516,1062]]],{color:'#4a161c',w:4,a:.7,emboss:.5})}}));
 // stomach with its folds; a window shows the ulcer
 const ST='M588 984 L614 984 C612 1006 618 1014 634 1012 C672 994 716 1012 718 1056 C720 1106 676 1134 630 1130 C600 1126 590 1112 566 1116 C552 1118 546 1130 544 1140 L522 1132 C526 1106 544 1090 568 1092 C590 1094 604 1088 606 1072 C606 1052 594 1032 588 984Z';
 const stm=org(0,0,S.paper(ST,{...pp,color:'#f5ae98',to:'#bd5a5c',lift:15,thick:5,rough:.6,res:1.7,paint:c=>{M.plies(c,ST,{n:2,step:8,color:'#f3a890',to:'#fcc8b0',lift:4});const L=[];for(let i=0;i<8;i++)L.push([[622+i*3,1024+i*13],[656,1020+i*13],[690-i*2,1034+i*12],[708-i*5,1052+i*10]]);M.lines(c,L,{color:'#a8424e',w:4,a:.5,emboss:.6});
   for(const[w,h,k]of[[30,24,'#ffd8c4'],[23,18,'#e8604e'],[16,12.5,'#a81e2c'],[9.5,7,'#4c0a18']])M.hole(c,G.blob(664,1076,w,h,{seed:4,amp:.13}),{color:k,to:mix(k,'ink',.3),depth:5,rough:.8})}}));
 piv(stm,636,1062,1.14,-6);
 // blood from the ulcer: it fills the floor of the stomach and leaves through the pylorus, and it stays
 const PO=G.smooth([[694,1102],[664,1099],[632,1101],[604,1102],[580,1099],[560,1100],[542,1110],[529,1130],[540,1135],[550,1119],[566,1112],[588,1115],[610,1122],[638,1126],[666,1122],[686,1113]],true);
 const bpo=S.paper(PO,{...pp,px:660,py:1106,color:'#f0283c',to:'#9c0e26',edge:'#6d0a1c',lift:5,thick:3,rough:.4,res:2,paint:c=>{c.lineCap='round';c.strokeStyle='rgba(255,206,196,.85)';c.lineWidth=2.6;c.beginPath();c.moveTo(688,1103);c.quadraticCurveTo(650,1099,606,1104);c.stroke();c.strokeStyle='rgba(255,190,184,.5)';c.lineWidth=3;c.beginPath();c.moveTo(676,1113);c.quadraticCurveTo(650,1119,622,1115);c.stroke()}});
 const brn=S.paper(G.strip(G.smooth([[665,1076],[667,1090],[661,1108]],false)[0],[9,15]),{...pp,px:665,py:1076,color:'#ff4250',to:'#b01228',edge:'#6d0a1c',lift:5,thick:2,rough:.3,res:2,paint:c=>{c.strokeStyle='rgba(255,220,212,.8)';c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(663,1084);c.quadraticCurveTo(664,1094,659,1102);c.stroke()}});
 stm.add(bpo,brn);
 // the swallowed tablet: in front of the open stomach, behind windpipe, lungs and heart
 const pl=tablet(34,{x:552,y:548,mark:false,res:1.6,lift:10});c8.add(pl);
 // airway and lungs
 const LU=s=>{const f=q=>G.tf(G.svg(q),{x:540,sx:s,sy:1}),o=f(s<0?'M34 806 C52 762 92 744 122 766 C158 794 178 862 178 926 C180 968 166 984 140 976 C104 966 66 958 42 966 C28 966 24 940 26 900Z':'M34 806 C52 762 92 744 122 766 C158 794 178 862 178 926 C180 970 166 988 140 980 C124 974 112 962 110 940 C104 914 74 908 58 886 C44 864 28 850 34 806Z');
  return S.paper(o,{...pp,color:'#f2a8a4',to:'#b5566c',lift:14,thick:5,rough:.7,res:1.6,paint:c=>{M.plies(c,o,{n:3,step:10,color:'#ee9c9a',to:'#fcc6ba',lift:5,rough:1});for(const[y,l,sd]of[[822,70,3],[850,84,6],[884,78,9],[922,70,12]])M.vessels(c,{from:[540+s*34,y-6],dir:s>0?28:152,len:l*(s>0&&y>880?.5:1),w:8,depth:4,seed:sd,color:'#f8e2cc',lift:2,hi:'rgba(255,255,255,.8)',clip:o});M.lines(c,[[[540+s*60,900],[540+s*110,880],[540+s*170,884]]],{color:'#8c3450',w:4,a:.55,emboss:.5})}})};
 const air=S.dyn(c=>{for(let i=0;i<11;i++){const y=640+i*14.4;c.fillStyle='rgba(30,4,20,.4)';c.beginPath();c.roundRect(526,y+3,31,11,5);c.fill();c.fillStyle=lin(c,524,0,556,0,[[0,'#fff2dc'],[.5,'#f0cfae'],[1,'#a87468']]);c.beginPath();c.roundRect(524,y,32,11,5);c.fill()}c.lineCap='round';for(const s of[-1,1]){for(const[w,k]of[[17,'#8c5a58'],[13,'#f0cfae'],[4,'rgba(255,246,226,.8)']]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(540,800);c.quadraticCurveTo(540+s*12,816,540+s*40,828);c.stroke()}}},P8);
 const lung=piv(org(0,0,LU(-1),LU(1)),540,870);c8.add(air);
 // heart
 const HT='M-58 -34 C-40 -52 -14 -44 2 -34 C28 -54 70 -44 78 -4 C84 42 46 80 22 98 C14 104 4 102 -4 94 C-38 70 -78 38 -80 0 C-82 -16 -72 -28 -58 -34Z';
 const hrt=org(566,906,S.paper(G.strip(G.smooth([[-46,-22],[-48,-56],[-44,-92]],false)[0],[24,20]),{...pp,color:'#5f86cc',to:'#33538f',lift:6,thick:2,rough:.4}),S.paper(G.strip(G.smooth([[-18,-22],[-24,-66],[4,-88],[34,-72],[34,-40]],false)[0],[28,24]),{...pp,color:'#ee6a66',to:'#a82a3c',lift:8,thick:2,rough:.4,res:1.6}),S.paper(HT,{...pp,color:'#df4a4e',to:'#8f1f34',lift:15,thick:6,rough:.6,res:1.9,paint:c=>{M.plies(c,HT,{n:3,step:10,color:'#e05652',to:'#f58a74',lift:5,rough:1});M.vessels(c,{from:[4,-34],dir:78,len:92,w:9,depth:4,seed:4,color:'#ffd9a6',lift:2,side:.24,clip:HT});M.vessels(c,{from:[-6,-30],dir:118,len:72,w:7,depth:3,seed:8,color:'#5f86cc',lift:2,side:.2,clip:HT})}}));
 // womb with a child past the middle of pregnancy
 const WB='M-26 116 C-34 96 -78 70 -92 14 C-104 -44 -60 -98 0 -98 C60 -98 104 -44 92 14 C78 70 34 96 26 116 C22 134 -22 134 -26 116Z';
 const wmb=org(540,1274,S.paper(WB,{...pp,color:'#e8839a',to:'#9c3a68',lift:20,thick:7,rough:.7,res:1.8,paint:c=>{M.plies(c,WB,{n:2,step:8,color:'#ee94a6',to:'#f8b8bc',lift:5});M.hole(c,G.offset(G.smooth([[0,-76],[52,-62],[74,-10],[58,42],[22,74],[-22,74],[-58,42],[-74,-10],[-52,-62]],true),0),{color:'#7c2450',to:'#3c0f34',depth:12,rough:.6,paint:c=>{c.fillStyle=rad(c,-8,-14,6,92,[[0,'rgba(255,206,150,.75)'],[1,'rgba(255,170,130,0)']]);c.fillRect(-100,-100,200,220);
    M.cut(c,G.blob(-44,-42,30,17,{seed:3,amp:.12}),{color:'#c23a54',to:'#7c1636',lift:4,rough:1});M.lines(c,[G.smooth([[-34,-34],[-12,-42],[2,-20],[-6,0],[8,10]],false)[0]],{color:'#f3c0b0',w:6,emboss:.6});
    const sk='#ffd2b0',sd='#d98a78';M.cut(c,G.smooth([[24,-22],[44,0],[42,34],[16,56],[-16,50],[-26,28],[-12,16],[6,20],[14,6],[8,-10]],true),{color:sk,to:sd,lift:6,rough:.4});M.cut(c,G.blob(8,-34,29,27,{seed:2,amp:.04}),{color:'#ffdcc0',to:sd,lift:7,rough:.3});M.cut(c,G.strip(G.smooth([[24,4],[2,2],[-8,-10]],false)[0],[13,9]),{color:sk,to:sd,lift:4,rough:.3});M.cut(c,G.strip(G.smooth([[20,44],[-8,30],[-34,22],[-26,6]],false)[0],[17,10]),{color:sk,to:sd,lift:4,rough:.3});M.lines(c,[[[-7,-32],[-2,-30],[3,-32]],[[-17,-24],[-14,-20]]],{color:'#8c4238',w:2.4});M.cut(c,G.ellipse(18,-30,5,7),{color:'#ffd9bc',to:sd,lift:1,rough:.2})}})}}));
 // cream tags with a leader, like the labels of an anatomical print
 const tag8=(x,y,str,tx,ty,t,col='#b8283c')=>{const w=measure(str,37,700)+40,side=tx>x?1:-1,ax=x+side*w/2;const ln=S.dyn((c,T)=>{const p=E.out(clamp((T-t-.1)/.32));if(p<=0)return;const dn=Math.abs(tx-x)<w/2;if(dn){for(const[w0,k,o]of[[8,'rgba(16,4,20,.45)',2.4],[4.4,'#ffe3a0',0]]){c.strokeStyle=k;c.lineWidth=w0;c.lineCap='round';c.beginPath();c.moveTo(tx+o,y+26+o);c.lineTo(tx+o,lerp(y+26,ty,p)+o);c.stroke()}}const mx=ax+side*Math.min(40,Math.abs(tx-ax)*.4),L1=Math.abs(mx-ax),L2=Math.hypot(tx-mx,ty-y),q=dn?0:p*(L1+L2);for(const[w0,k,o]of[[8,'rgba(16,4,20,.45)',2.4],[4.4,'#ffe3a0',0]]){c.strokeStyle=k;c.lineWidth=w0;c.lineCap=c.lineJoin='round';if(dn)break;c.beginPath();c.moveTo(ax+o,y+o);const a=Math.min(1,q/L1);c.lineTo(ax+side*L1*a+o,y+o);if(q>L1){const b=(q-L1)/L2;c.lineTo(mx+(tx-mx)*b+o,y+(ty-y)*b+o)}c.stroke()}if(p>.9){c.fillStyle='rgba(16,4,20,.5)';c.beginPath();c.arc(tx+2,ty+2.6,10,0,7);c.fill();c.fillStyle='#ffe3a0';c.beginPath();c.arc(tx,ty,9,0,7);c.fill();c.fillStyle=col;c.beginPath();c.arc(tx,ty,5,0,7);c.fill()}},P8);
  const n=8,h=58,W=w/2,H=h/2,sh=`M${-W+n} ${-H} L${W-n} ${-H} C${W-n} ${-H+n*.7} ${W-n*.7} ${-H+n} ${W} ${-H+n} L${W} ${H-n} C${W-n*.7} ${H-n} ${W-n} ${H-n*.7} ${W-n} ${H} L${-W+n} ${H} C${-W+n} ${H-n*.7} ${-W+n*.7} ${H-n} ${-W} ${H-n} L${-W} ${-H+n} C${-W+n*.7} ${-H+n} ${-W+n} ${-H+n*.7} ${-W+n} ${-H}Z`;
  const g=S.group({x,y,px:0,py:0});g.add(S.paper(sh,{px:0,py:0,color:'#fffaf0',to:'#efe2c2',edge:'#a8863f',lit:.6,thick:4,lift:16,plies:0,rough:.4,res:1.7,paint:c=>{c.strokeStyle='#b0822e';c.lineWidth=2;c.strokeRect(-W+9,-H+9,w-18,h-18);print(c,str,0,13,37,'#4a1420')}}));c8.add(ln,g);g.from(t,{s:.3,x:'+='+(-side*40)},.34,'back');S.sfx(t,'pop',.45);return g};
 {const a8=at('b8','aspirin')-.12,u8=at('b8','ulcers')-.12,b8=at('b8','bleeding')-.1,h8=at('b8','heart')-.12,k8=at('b8','kidney')-.12,v8=at('b8','blood')-.12,p8=at('b8','pregnancy')-.16,f8=at('b8','safe')-.32,q8=at('b8','either')-.1;
  const lit=(g,t,x,y,r,col='#ff8a5a')=>{for(const m of g.sheets)m.to(t,{shade:0},.25,'out');const b0=g.b0||1;g.to(t,{s:b0*1.09},.16,'out').to(t+.16,{s:b0},.45,'spring');const h=S.glow({x,y,r,color:col,a:0});c8.add(h);h.to(t,{a:.62},.2,'out').to(t+.6,{a:.22},.7,'sine')};
  // the tablet is swallowed and comes to rest in the stomach
  pl.show(f8);pl.to(f8,{x:558,y:830,rot:120},.52,q=>q*(.55+.45*q)).to(f8+.52,{x:578,y:950,rot:200},.18,'lin').to(f8+.70,{x:638,y:1056,rot:372},.32,'out').to(f8+1.02,{y:1047},.1,'out').to(f8+1.12,{y:1056},.12,'in');S.sfx(f8+.9,'drop',.7);stm.to(f8+.92,{s:1.19},.12,'out').to(f8+1.04,{s:1.14},.45,'spring');
  const gd=S.glow({x:640,y:1050,r:200,color:'#ffc24a',a:0});c8.add(gd);gd.to(f8+.95,{a:.75},.3,'out').to(q8+.2,{a:.35},.6,'sine');stm.sheets.forEach(m=>m.to(f8+.95,{shade:.08},.3,'out'));pl.to(u8-.3,{s:.05},.3,'in');pl.t1=u8;gd.to(u8,{a:0},.3,'sine');
  tag8(188,746,'aspirin reaction',430,862,a8);lit(lung,a8,540,870,230,'#ffb0a0');
  tag8(922,1006,'ulcer',684,1076,u8);lit(stm,u8,660,1070,130);
  tag8(910,1086,'bleeding',632,1121,b8);brn.show(b8);brn.from(b8,{sy:.05},.26,'in');bpo.show(b8+.14);bpo.from(b8+.14,{s:.05},.62,'out');for(let k=0;k<4;k++){brn.to(b8+.5+k*.8,{sx:1.55},.12,'out').to(b8+.62+k*.8,{sx:1},.3,'sine')}S.sfx(b8+.1,'drop',.5);S.sfx(b8+.4,'drop',.35);
  const gb=S.glow({x:634,y:1112,r:150,color:'#ff3340',a:0});c8.add(gb);gb.to(b8+.06,{a:.7},.2,'out').to(b8+.6,{a:.26},.7,'sine');stm.to(b8+.02,{s:1.19},.14,'out').to(b8+.16,{s:1.14},.4,'spring');
  tag8(872,836,'heart disease',616,890,h8);lit(hrt,h8,568,920,150,'#ff5a4a');for(let k=0;k<4;k++)hrt.to(h8+.72+k*.8,{s:1.08},.12,'out').to(h8+.84+k*.8,{s:1},.3,'sine');
  tag8(178,1176,'kidney disease',424,1150,k8);lit(kid,k8,540,1150,190,'#ffb05a');
  vesL.set(-9,{m:0}).to(v8,{m:1},.8,'out');tag8(176,962,'blood thinner',262,1052,v8,'#c22f3e');S.sfx(v8,'slide',.5);
  wmb.set(-9,{y:1300,s:.62});wmb.to(p8,{y:1262,s:1},.55,'back');for(const m of wmb.sheets)m.to(p8,{shade:0},.3,'out');const gw=S.glow({x:540,y:1262,r:190,color:'#ffd09a',a:0});c8.add(gw);gw.to(p8+.1,{a:.55},.3,'out').to(p8+.6,{a:.25},.5,'sine');tag8(888,1250,'pregnancy',618,1250,p8+.06);
  // the body rises out of the foil
  s8.cut(t8-.02,{s:1});s8.L.forEach((g,i)=>g.from(t8+i*.06,{y:'+=900'},.62,'soft'));S.sfx(t8,'whoosh',.8);s8.move(q8,{s:1.035,y:4},a8-q8+.4,'sine')}

 // =====================================================================================================
 // b9  back in the shop. The order of choice is the order of distance: gold in front, cream behind it, blue kept under glass
 // =====================================================================================================
 const C9=t9+.28,s9=stage(30,C9),s9t=stage(31,t9),P9={px:0,py:0,plies:0};shop(s9);
 // a pendant lamp and its light
 {const l=s9.layer(.80,{o:.2});l.add(soft(-240,600,1560,860,14,c=>{c.fillStyle=lin(c,0,684,0,1360,[[0,'rgba(255,224,156,.70)'],[.45,'rgba(255,206,120,.30)'],[1,'rgba(255,190,100,.06)']]);c.beginPath();c.moveTo(112,684);c.lineTo(500,684);c.lineTo(830,1360);c.lineTo(-210,1360);c.closePath();c.fill()},{res:.3,blend:'screen'}),
   S.paper('M96 690 C108 622 196 588 268 576 L268 470 L344 470 L344 576 C416 588 504 622 516 690Z',{px:306,py:560,color:'#2f7f6c',to:'#123c3c',thick:6,lift:22,plies:0,rough:.4,res:1.3,paint:c=>{const s=G.svg('M96 690 C108 622 196 588 268 576 L268 470 L344 470 L344 576 C416 588 504 622 516 690Z');M.plies(c,s,{n:3,step:9,color:'#3d9179',to:'#7cc4a4',lift:4,rough:.6});M.foil(c,90,570,440,120,{a:.34,angle:-20});brass(c,90,676,432,15,'x',{lift:3})}}),
   S.paper(G.ellipse(306,690,198,17),{px:306,py:690,color:'#fff6cf',to:'#ffd27a',thick:0,lift:0,plies:0,rough:.2,shadow:0,rim:0,paint:c=>{c.fillStyle=rad(c,306,690,6,150,[[0,'#ffffff'],[.4,'#fff2c0'],[1,'rgba(255,196,96,.6)']]);c.fillRect(90,660,440,60)}}),S.glow({x:306,y:706,r:250,color:'#ffdf9a',a:.75}))}
 const c9=s9.layer(1,{o:.4});
 c9.add(plate(1082,1450,c=>{ // the counter seen from a little above
   const n=9,Y=k=>1082+372*Math.pow(k/n,1.5);for(let k=0;k<n;k++){const y=Y(k),h=Y(k+1)-y+1;wood(c,-220,y,1540,h,{a:['#8d5630','#7f4a29','#955d35'][k%3],b:['#6a3c22','#5d341d','#704226'][k%3],seed:k*5+3,gap:2.2+k*1.1,knots:k%3?1:2,dk:.36,lt:.2});fillR(c,-220,y,1540,1.2+k*.3,'rgba(16,6,4,.55)');fillR(c,-220,y+1.2+k*.3,1540,1+k*.2,'rgba(255,224,170,.26)')}
   c.fillStyle=rad(c,262,1300,30,620,[[0,'rgba(255,214,128,.62)'],[.42,'rgba(255,190,104,.20)'],[1,'rgba(10,8,28,.52)']]);c.fillRect(-220,1082,1540,372);c.fillStyle=lin(c,0,1082,0,1130,[[0,'rgba(8,6,20,.55)'],[1,'rgba(8,6,20,0)']]);c.fillRect(-220,1086,1540,48);fillR(c,-220,1082,1540,4,'rgba(255,220,160,.55)');
   c.save();c.translate(262,1322);c.scale(1,.20);c.fillStyle=rad(c,0,0,20,240,[[0,'rgba(255,226,140,.75)'],[1,'rgba(255,210,120,0)']]);c.beginPath();c.arc(0,0,240,0,7);c.fill();c.restore()},{lift:14,shadow:undefined}));
 const csh=(x,y,rx,ry,a=.62)=>soft(x-rx-40,y-ry-30,2*rx+80,2*ry+60,9,c=>{c.fillStyle=`rgba(10,4,12,${a})`;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()},{px:x,py:y,res:.6});
 const tick9=(w,h,n=9)=>{const W=w/2,H=h/2;return`M${-W+n} ${-H} L${W-n} ${-H} C${W-n} ${-H+n*.7} ${W-n*.7} ${-H+n} ${W} ${-H+n} L${W} ${H-n} C${W-n*.7} ${H-n} ${W-n} ${H-n*.7} ${W-n} ${H} L${-W+n} ${H} C${-W+n} ${H-n*.7} ${-W+n*.7} ${H-n} ${-W} ${H-n} L${-W} ${-H+n} C${-W+n*.7} ${-H+n} ${-W+n} ${-H+n*.7} ${-W+n} ${-H}Z`};
 const card=(x,y,str,sz,h)=>{const w=measure(str,sz,700)+sz*1.1;return S.paper(tick9(w,h),{...P9,x,y,py:h/2,color:'#fffaf0',to:'#efe2c2',edge:'#a8863f',lit:.6,thick:5,lift:18,rough:.4,res:1.7,paint:c=>{c.strokeStyle='#b0822e';c.lineWidth=2.4;c.strokeRect(-w/2+10,-h/2+9,w-20,h-18);print(c,str,0,sz*.35,sz,'#1c2f5c')}})};
 const ribb=(x,y,str,sz,h,a,b,ink,lip,o={},pad=1.75)=>{const w=measure(str,sz,700)+sz*pad,W=w/2,H=h/2,n=h*.34;return S.paper(`M${-W} ${-H} L${W} ${-H} L${W-n} 0 L${W} ${H} L${-W} ${H} L${-W+n} 0Z`,{...P9,x,y,color:a,to:b,edge:mix(b,'ink',.35),thick:4,lift:16,rough:.4,res:1.7,...o,paint:c=>{fillR(c,-W,-H+4,w,2,lip);fillR(c,-W,H-6,w,2,lip);print(c,str,0,sz*.35+1.4,sz,'rgba(255,255,255,.35)');print(c,str,0,sz*.35,sz,ink)}})};
 // middle distance: the cream caplet
 const cs2=csh(645,1186,96,13),cp2=caplet(162,324,{x:629,y:1022,res:1.6,lift:24}),kd2=card(630,1174,'acetaminophen',41,74),rb2=ribb(630,1233,'if not',42,58,'#f0dfb6','#b99a5e','#3f2a0c','rgba(120,84,28,.45)');
 // far back: the capsule on a brass foot, under a glass bell
 const BX9=926,BY9=1088,ft=S.paper(G.ellipse(BX9,BY9,146,21),{px:BX9,py:BY9,color:'#f0c862',to:'#94601e',edge:'#6d4412',thick:13,lift:14,plies:0,rough:.2,res:1.5,paint:c=>{c.fillStyle=lin(c,BX9-146,0,BX9+146,0,[[0,BR[3]],[.22,BR[0]],[.45,BR[1]],[.8,BR[2]],[1,BR[4]]]);c.fillRect(BX9-150,BY9-24,300,48);c.strokeStyle='rgba(90,50,6,.6)';c.lineWidth=2;c.beginPath();c.ellipse(BX9,BY9-2,122,15,0,0,7);c.stroke();c.strokeStyle='rgba(255,246,210,.8)';c.lineWidth=1.6;c.beginPath();c.ellipse(BX9,BY9,122,15,0,0,7);c.stroke()}});
 const cs3=csh(BX9+4,BY9+2,60,8,.55),cp3=capsule(108,204,{x:BX9,y:980,res:1.8,mark:true,lift:14});
 const bell=S.dyn(c=>{const W=128,H=318,d=()=>{c.beginPath();c.moveTo(-W,0);c.lineTo(-W,-H+W*1.02);c.bezierCurveTo(-W,-H+W*.40,-W*.58,-H,0,-H);c.bezierCurveTo(W*.58,-H,W,-H+W*.40,W,-H+W*1.02);c.lineTo(W,0);c.ellipse(0,0,W,W*.145,0,0,Math.PI)};
   c.fillStyle=lin(c,-W,0,W,0,[[0,'rgba(226,240,255,.42)'],[.16,'rgba(214,232,255,.12)'],[.6,'rgba(200,224,255,.05)'],[.86,'rgba(214,232,255,.14)'],[1,'rgba(226,240,255,.36)']]);d();c.fill();c.fillStyle=lin(c,0,-H,0,0,[[0,'rgba(255,255,255,.26)'],[.3,'rgba(255,255,255,0)']]);d();c.fill();
   c.strokeStyle='rgba(16,24,56,.40)';c.lineWidth=7;d();c.stroke();c.strokeStyle='rgba(236,246,255,.92)';c.lineWidth=3.4;d();c.stroke();c.strokeStyle='rgba(236,246,255,.5)';c.lineWidth=2.4;c.beginPath();c.ellipse(0,0,W,W*.145,0,Math.PI,0);c.stroke();
   // light sliding down the glass
   c.lineCap='round';c.strokeStyle='rgba(255,255,255,.80)';c.lineWidth=11;c.beginPath();c.moveTo(-W+24,-34);c.lineTo(-W+24,-H+W*1.02);c.bezierCurveTo(-W+25,-H+W*.66,-W+44,-H+W*.40,-W+66,-H+W*.26);c.stroke();c.strokeStyle='rgba(255,255,255,.42)';c.lineWidth=4.5;c.beginPath();c.moveTo(-W+42,-46);c.lineTo(-W+42,-H+W*1.05);c.stroke();c.strokeStyle='rgba(255,226,166,.62)';c.lineWidth=5;c.beginPath();c.moveTo(W-20,-40);c.lineTo(W-20,-H+W*1.02);c.stroke();
   {const cy=-H+W*1.02,cv=t=>{const u=1-t;return[3*u*u*t*W*.58+3*u*t*t*W+t*t*t*W,-H*(u*u*u+3*u*u*t)+3*u*t*t*(-H+W*.40)+t*t*t*cy]},pane=(t0,t1,k0,k1)=>{c.beginPath();for(let i=0;i<=12;i++){const[x,y]=cv(t0+(t1-t0)*i/12);c[i?'lineTo':'moveTo'](x*k0,cy+(y-cy)*k0)}for(let i=12;i>=0;i--){const[x,y]=cv(t0+(t1-t0)*i/12);c.lineTo(x*k1,cy+(y-cy)*k1)}c.closePath();c.fill()};
    c.fillStyle='rgba(255,255,255,.34)';pane(.34,.55,.86,.70);pane(.59,.80,.86,.70);c.fillStyle='rgba(255,255,255,.18)';pane(.34,.55,.665,.56);pane(.59,.80,.665,.56)}
   // brass knob
   c.fillStyle='rgba(40,20,4,.6)';c.beginPath();c.arc(2,-H-15,17,0,7);c.fill();c.fillStyle=lin(c,-13,0,13,0,[[0,BR[2]],[.4,BR[0]],[1,BR[3]]]);c.fillRect(-12,-H-5,24,9);c.fillStyle=rad(c,-5,-H-23,1,24,[[0,'#fffbe2'],[.35,BR[1]],[1,BR[3]]]);c.beginPath();c.arc(0,-H-18,16,0,7);c.fill()},{px:0,py:0,x:BX9,y:BY9-3});
 const kd3=card(BX9,1104,'opioid',42,68),rb3=ribb(BX9,1157,'in reserve',38,54,'#5f98e6','#27509a','#ffffff','rgba(226,240,255,.6)',{},1.15);
 c9.add(csh(BX9+8,BY9+20,150,16,.5),ft,cs3,cp3,bell,kd3,rb3,cs2,cp2,kd2,rb2);
 // near: the gold tablet, the hero
 const h9=s9t.layer(1,{o:0}),cs1=csh(262,1300,166,16,.66),tb9=tablet(206,{x:236,y:1088,mark:true,res:2.2,lift:30}),kd1=card(236,1222,'ibuprofen',58,92),rb1=ribb(236,1291,'if safe',48,64,'#ffd873','#cf8f26','#4a2806','rgba(120,66,4,.5)');h9.add(cs1,tb9,kd1,rb1);
 // dark shapes close to the eye
 {const f=s9.layer(1.55,{o:.9});put(f,soft(690,1110,560,380,4.5,c=>{const X=1022,Y=1262;
   M.cut(c,G.ellipse(X,Y,192,27),{color:'#17131f',to:'#2a2230',lift:0});
   M.cut(c,G.strip([[X+6,Y+20],[X+118,Y-128]],[34,50]),{color:'#6b5648',to:'#2a2130',lift:0});M.cut(c,G.ellipse(X+126,Y-138,41,35),{color:'#7a6250',to:'#2a2130',lift:0});
   M.cut(c,`M${X-192} ${Y} C${X-150} ${Y+36} ${X+150} ${Y+36} ${X+192} ${Y} C${X+190} ${Y+110} ${X+130} ${Y+170} ${X+92} ${Y+186} L${X-92} ${Y+186} C${X-130} ${Y+170} ${X-190} ${Y+110} ${X-192} ${Y}Z`,{color:'#54465a',to:'#17131f',lift:0,paint:c=>{c.fillStyle=lin(c,X-192,0,X-60,0,[[0,'rgba(255,212,140,.42)'],[1,'rgba(255,212,140,0)']]);c.fillRect(X-200,Y,150,230)}});
   c.strokeStyle='rgba(255,214,146,.85)';c.lineWidth=6;c.beginPath();c.ellipse(X,Y,190,26,0,0,7);c.stroke();c.strokeStyle='rgba(255,214,146,.30)';c.lineWidth=4;c.beginPath();c.ellipse(X,Y+34,184,28,0,.25,2.9);c.stroke()},{res:.5}))}
 // ---- time
 {const i9=at('b9','ibuprofen')-.10,y9=at('b9','safe')-.10,a9=at('b9','acetaminophen')-.16,n9=at('b9',"isn't")-.10,o9=at('b9','opioid')-.16,v9=at('b9','reserve')-.14;
  // the tablet comes right up to the eye, hides the change of picture, and sets itself down on the counter
  tb9.set(-9,{x:560,y:2350,s:1.8,rot:-190}).to(t9,{x:540,y:1000,s:3.45,rot:-80},C9-t9,'out').to(C9+.05,{x:236,y:1088,s:1,rot:0},.56,'soft').to(C9+.61,{y:'-=20'},.12,'out').to(C9+.73,{y:'+=20'},.24,'bounce');S.sfx(t9,'whoosh',.8);S.sfx(C9+.55,'thud',.8);cs1.from(C9+.36,{s:.3},.25,'out');
  kd1.from(i9,{sy:.05,y:'+=46'},.34,'back');S.sfx(i9,'flip',.6);rb1.from(y9,{sx:.05,rot:-4},.32,'back');S.sfx(y9,'snip',.5);
  fall(cp2,a9,620,{rot:-24,rock:-3.5});cs2.from(a9+.14,{s:.2},.2,'out');S.sfx(a9+.18,'thud',.6);kd2.from(a9+.26,{sy:.05,y:'+=40'},.32,'back');S.sfx(a9+.26,'flip',.5);rb2.from(n9,{sx:.05,rot:4},.32,'back');S.sfx(n9,'snip',.5);
  fall(cp3,o9,520,{rot:20,rock:4});cs3.from(o9+.1,{s:.2},.2,'out');S.sfx(o9+.16,'tap',.7);kd3.from(o9+.24,{sy:.05,y:'+=36'},.30,'back');
  bell.from(v9-.14,{y:'-=560'},.46,'out');S.sfx(v9+.26,'tick',.9);S.sfx(v9+.3,'tap',.4);rb3.from(v9+.12,{sx:.05,rot:-4},.32,'back');cp3.to(v9+.1,{shade:.16},.4,'sine');
  tb9.to(v9+.02,{s:1.035},.2,'out').to(v9+.22,{s:1},.34,'sine');
  s9.cut(C9,{s:1.12,x:-30,y:-20});s9.move(C9,{s:1},.8,'soft');for(const g of[s9,s9t])g.move(i9,{s:1.012,x:-6,y:2},o9-i9,'sine')}
};
