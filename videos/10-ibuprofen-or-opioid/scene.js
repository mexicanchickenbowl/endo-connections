// Ibuprofen or opioid. Every picture is the real thing: the tooth, the drug, or the trial's own patients, counted.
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
 S.coverAt=B.b1.t1-.12;S.coverCam={s:1.0,x:0,y:64};
 // =====================================================================================================
 // shared: night walls, sliding sheets, a slab of jaw round one molar, and small patients that can be counted
 // =====================================================================================================
 // navy wall in stacked cut sheets, lightest behind the subject
 const wall=(cx,cy,o={})=>plate(520,1480,c=>{fillR(c,-200,500,1500,1000,lin(c,0,560,0,1420,[[0,'#13224c'],[1,'#0a1230']]));
   const col=o.col||['#162a5c','#1b3470','#214085','#294e9c'];col.forEach((k,i)=>M.cut(c,G.blob(cx,cy,(o.rx||760)-i*150,(o.ry||560)-i*112,{seed:(o.seed||3)+i,amp:.05,n:30}),{color:mix(k,'white',.04),to:mix(k,'#0a1230',.5),lift:12,rough:.8,tex:.5,rim:.8}));
   c.fillStyle=rad(c,cx,cy,30,620,[[0,'rgba(150,196,255,.30)'],[.5,'rgba(110,160,240,.08)'],[1,'rgba(4,8,30,.38)']]);c.fillRect(-200,500,1500,1000)},o);
 // one picture: a sheet that slides in over the last one and carries its own gold edge
 const pic=(ord,t0,t1,from,bg)=>{const g=S.group({px:540,py:985,order:ord});if(bg)g.add(bg);if(from){const v=from==='R'?{x:1240}:from==='L'?{x:-1240}:{y:920};g.from(t0,v,.5,'soft');S.sfx(t0,'whoosh',.7);S.sfx(t0+.42,'tap',.4)}else g.show(t0);if(t1)g.hide(t1);
  if(from==='R'||from==='L'){const X=from==='R'?-168:1240;g.add(S.dyn(c=>{c.fillStyle=lin(c,X,0,X+9,0,[[0,BR[1]],[.4,BR[0]],[1,BR[3]]]);c.fillRect(X,520,9,960)},{px:540,py:985}))}return g};
 // gold trimmed navy plate
 const card=(x,y,w,h,o={})=>S.paper(G.rrect(-w/2,-h/2,w,h,o.r??20),{x,y,px:0,py:0,color:o.color||'#2c55a4',to:o.to||'#152a5c',thick:6,lift:o.lift??16,plies:0,rough:.5,res:o.res||1.4,paint:c=>{c.strokeStyle='#e9c05a';c.lineWidth=4;c.beginPath();c.roundRect(-w/2+9,-h/2+9,w-18,h-18,(o.r??20)-6);c.stroke();c.strokeStyle='rgba(255,243,200,.35)';c.lineWidth=1.4;c.beginPath();c.roundRect(-w/2+15,-h/2+15,w-30,h-30,Math.max(2,(o.r??20)-11));c.stroke();if(o.paint)o.paint(c)}});
 const say=(str,x,y,size,color='cream',o={})=>S.text(str,{x,y,size,color,lift:8,res:1.5,...o});
 // jaw round one root-filled molar; tooth coordinates, crest at y 30, gum margin at y -52
 const SKO=G.svg(D.lowerMolar);
 const slab=(g,{x,y,s,x0=-190,x1=1270,y1=1450,seed=23,pitch=54})=>{const T=p=>G.tf(p,{x,y,s}),ys=(X,b,h,w)=>y+s*(b+h*Math.exp(-Math.pow((X-x)/(w*s),2))),line=(b,h,w)=>{const p=[];for(let X=x0;X<=x1;X+=12)p.push([X,ys(X,b,h,w)]);p.push([x1,ys(x1,b,h,w)]);return p},poly=(b,h,w)=>[[...line(b,h,w),[x1,y1],[x0,y1]]];
  const gum=poly(-96,46,150),bn=poly(10,30,150),e30=T(G.offset(SKO,36)),bb=e30[0];
  const ins=([a,b])=>{let q=false;for(let i=0,j=bb.length-1;i<bb.length;j=i++){const[m,n]=bb[i],[u,v]=bb[j];if((n>b)!==(v>b)&&a<(u-m)*(b-n)/(v-n)+m)q=!q}return q};
  g.add(S.paper(gum,{px:540,py:985,color:'#dc6a72',to:'#9c3650',thick:6,lift:20,plies:0,rough:.4,res:1.25,paint:c=>{
   speck(c,x0,y-110*s,x1-x0,190*s,900,3,'rgba(255,222,216,.24)',.9,2.4);M.lines(c,[line(-88,46,150)],{color:'#ffd2cc',w:7,a:.5});
   M.cut(c,bn,{color:'#f2dcb2',to:'#b98b52',lift:10,rough:.7,paint:c=>M.trabecle(c,bn,{seed,pitch,open:.96,keep:p=>p[1]>ys(p[0],10,30,150)+34*s&&!ins(p),deep:'#6b3a22',strut:.22})});
   clip(c,bn,c=>{M.cut(c,T(G.offset(SKO,24)),{color:'#f7e6c2',to:'#cda468',lift:4,rough:.4});M.hole(c,T(G.offset(SKO,12)),{color:'#c65a5c',to:'#8d3140',depth:7,rough:.4})})}}));
  const m=molar({x,y,s});g.add(m);m.hot=[-105,117].map(X=>{const h=S.glow({x:x+X*s,y:y+330*s,r:150*s,color:'#ff3a26',a:0});g.add(h);return h});return m};
 const ache=(m,t,a=.9)=>m.hot.forEach(h=>{h.to(t,{a},.35,'out');for(let k=0;k<4;k++)h.to(t+.5+k*.8,{a:a*.55},.4,'sine').to(t+.9+k*.8,{a},.4,'sine')});
 // one small patient, drawn once, 104 wide and 120 tall round 0,0
 const SKN=['#f3cfae','#dba877','#a9714a','#6e4730','#f0c39c','#c98f62'],HRC=['#2a2028','#5b3a26','#c9984a','#8a4a2a','#a9adb8','#1d181c'],TOP=['#5b86cf','#d9a24a','#7f9cc9','#4c69a8','#c7b48c','#6d7fb8'];
 const bust=(c,x,y,s,i,o={})=>{const r=rng(i*37+11);r();const sk=SKN[Math.floor(r()*6)],hr=HRC[Math.floor(r()*6)],tp=o.top||TOP[Math.floor(r()*6)],long=r()>.55;c.save();c.translate(x,y);c.scale(s,s);
   c.fillStyle='rgba(4,8,28,.42)';c.beginPath();c.ellipse(5,38,52,26,0,0,7);c.fill();
   if(long){c.fillStyle=mix(hr,'black',.18);c.beginPath();c.roundRect(-32,-46,64,66,24);c.fill()}
   c.fillStyle=lin(c,-40,0,44,60,[[0,mix(tp,'white',.24)],[.5,tp],[1,mix(tp,'ink',.45)]]);c.beginPath();c.moveTo(-50,60);c.bezierCurveTo(-52,20,-38,9,-14,4);c.lineTo(14,4);c.bezierCurveTo(38,9,52,20,50,60);c.closePath();c.fill();
   c.fillStyle=mix(sk,'#5e2416',.2);c.beginPath();c.moveTo(-11,-8);c.lineTo(11,-8);c.lineTo(14,8);c.quadraticCurveTo(0,24,-14,8);c.closePath();c.fill();
   c.fillStyle=lin(c,-20,0,20,0,[[0,'#eef6ff'],[1,'#a9c6ea']]);c.beginPath();c.roundRect(-24,24,48,40,5);c.fill();c.strokeStyle='rgba(235,243,252,.8)';c.lineWidth=2.4;c.beginPath();c.moveTo(-22,25);c.lineTo(-13,8);c.moveTo(22,25);c.lineTo(13,8);c.stroke();
   c.fillStyle=lin(c,-24,-56,24,-6,[[0,mix(sk,'white',.2)],[.6,sk],[1,mix(sk,'#5e2416',.3)]]);c.beginPath();c.ellipse(0,-27,24,28,0,0,7);c.fill();
   c.fillStyle=lin(c,-20,-62,20,-30,[[0,mix(hr,'white',.22)],[1,hr]]);c.beginPath();c.moveTo(-26,-26);c.bezierCurveTo(-31,-66,31,-68,26,-26);c.bezierCurveTo(22,-42,12,-46,-2,-45);c.bezierCurveTo(-14,-44,-22,-40,-26,-26);c.closePath();c.fill();
   c.fillStyle='#2c1a16';for(const d of[-1,1]){c.beginPath();c.arc(d*9,-25,2.6,0,7);c.fill()}c.strokeStyle='#8f3a35';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(-6,-12);c.quadraticCurveTo(0,-11+(o.glad||0),6,-12);c.stroke();c.restore()};
 // the gold tablet at the size of a fingertip: flat face, short score line
 const chip=(x,y)=>once(-26,-26,52,54,3,c=>{c.fillStyle='rgba(4,8,28,.45)';c.beginPath();c.arc(2,4,20,0,7);c.fill();c.fillStyle='#a8691a';c.beginPath();c.arc(0,2,19.5,0,7);c.fill();c.fillStyle=lin(c,-14,-18,14,18,[[0,'#ffeeb4'],[.5,'#f3c454'],[1,'#d9992b']]);c.beginPath();c.arc(0,0,19.5,0,7);c.fill();c.fillStyle=lin(c,-12,-14,12,14,[[0,'#ffe9a4'],[1,'#f0bf4e']]);c.beginPath();c.arc(0,0,15.5,0,7);c.fill();c.strokeStyle='#a3660f';c.lineWidth=1.8;c.beginPath();c.moveTo(-15,1);c.lineTo(15,1);c.stroke();print(c,'IBU',0,-2.5,9.5,'#8a5510',800)},{x,y,px:0,py:0});
 // seat behind each patient
 const seat=(c,x,y,w,h,on)=>{c.fillStyle='rgba(3,6,24,.45)';c.beginPath();c.roundRect(x-w/2+2,y-h/2+4,w,h,9);c.fill();c.fillStyle=lin(c,x,y-h/2,x,y+h/2,on?[[0,'#8cc0ff'],[1,'#2f6cc4']]:[[0,'#2b4c92'],[1,'#182c62']]);c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,9);c.fill();c.strokeStyle=on?'#ffe08a':'rgba(233,192,90,.45)';c.lineWidth=on?3.4:1.4;c.stroke()};
 const mood=(p,t,m)=>{for(const k in p.parts.moods){const q=p.parts.moods[k];if(!q.own){const on=q.t0<1e8;q.own=1;q.t0=-1e9;q.t1=1e9;q.set(-1e8,{a:on?1:0})}q.set(t,{a:k===m?1:0})}};
 // painted once at its own sharpness
 const once=(x,y,w,h,res,paint,o={})=>soft(x,y,w,h,0,paint,{res,...o});

 // =====================================================================================================
 // b1  a root-filled lower molar in its jaw, the two drugs on either side of it, equal height
 // =====================================================================================================
 const t2=B.b2.t0-.26;
 {const g=pic(1,-9,t2+.6,null,wall(540,820,{seed:3})),m=slab(g,{x:540,y:968,s:.96,seed:31}),i1=at('b1','ibuprofen')-.05,o1=at('b1','opioid')-.08,m1=at('b1','match')-.1,r1=at('b1','root')-.06;
  const tb=tablet(102,{x:190,y:760,mark:true,res:1.8}),cp=capsule(104,204,{x:890,y:760,mark:true,res:1.8});
  const la=S.tag('ibuprofen',{x:190,y:952,size:50,color:'gold'}),lb=S.tag('opioid',{x:890,y:952,size:50,color:'blue',ink:'enamel'});g.add(tb,cp,la,lb);
  tb.from(-.4,{y:'-=46',rot:-16},.9,'soft');cp.from(-.3,{y:'-=60',rot:14},.95,'soft');m.sway({rot:0});
  tb.to(i1,{s:1.1},.14,'out').to(i1+.14,{s:1},.4,'spring');S.sfx(i1,'tap',.5);
  // "may match": the two rise together and stop at the same height
  tb.to(m1,{y:'-=26'},.22,'out').to(m1+.22,{y:'+=26'},.36,'bounce');cp.to(m1,{y:'-=26'},.22,'out').to(m1+.22,{y:'+=26'},.36,'bounce');S.sfx(m1+.3,'tick',.6);
  cp.to(o1+.16,{s:1.1},.14,'out').to(o1+.3,{s:1},.4,'spring');S.sfx(o1+.16,'tap',.5);
  ache(m,r1,.85);S.sfx(r1,'pop',.5);S.cam.to(.2,{s:1.03,y:-6},2.6,'sine').to(t2,{s:1,y:0},.4,'io')}

 // =====================================================================================================
 // b2  a hundred root canal patients. Fifteen were prescribed an opioid
 // =====================================================================================================
 const t3=B.b3.t0-.30;
 {const g=pic(2,t2,t3+.6,'R',wall(760,900,{seed:9})),PX=66,PY=66.5,X0=28,Y0=652,cell=i=>[X0+(i%10+.5)*PX,Y0+(Math.floor(i/10)+.5)*PY],P15=[3,8,14,21,27,30,46,49,52,58,64,71,77,83,96],p15=at('b2','15%')-.12,rx=at('b2','prescribed')-.1,rc=at('b2','root')-.1;
  const crew=S.group({px:0,py:0});g.add(crew);
  crew.add(once(X0-10,Y0-10,PX*10+20,PY*10+20,2.1,c=>{for(let i=0;i<100;i++){const[x,y]=cell(i);seat(c,x,y,PX-6,PY-6);c.save();c.beginPath();c.roundRect(x-PX/2+3,y-PY/2+3,PX-6,PY-6,9);c.clip();bust(c,x,y+5,.47,i);c.restore()}},{px:0,py:0}));
  const dimr=S.dyn((c,t)=>{const a=clamp((t-p15)/.4)*.5;if(a<=0)return;c.fillStyle=`rgba(8,16,44,${a})`;c.fillRect(X0-4,Y0-4,PX*10+8,PY*10+8)},{});crew.add(dimr);
  P15.forEach((i,k)=>{const[x,y]=cell(i),q=S.group({x,y,px:0,py:0});q.add(once(-40,-40,80,80,2.6,c=>{seat(c,0,0,PX-2,PY-2,true);c.save();c.beginPath();c.roundRect(-PX/2+1,-PY/2+1,PX-2,PY-2,9);c.clip();bust(c,-7,6,.5,i);c.restore()},{px:0,py:0}));const cc=capsule(23,46,{x:19,y:10,rot:18,res:2.6,lift:5,beads:i});q.add(cc);crew.add(q);const t=p15+.05+k*.07;q.from(t,{s:.4},.3,'back');cc.from(rx+k*.03,{y:-46,s:.4},.3,'back');if(k%3===0)S.sfx(t,'pop',.4);q.to(rx+.3+k*.03,{s:1.14},.12,'out').to(rx+.42+k*.03,{s:1},.3,'spring')});
  const F=2.0,f=(x,y)=>({s:F,x:540-F*x,y:970-F*y});crew.set(-9,f(250,850)).to(t2+.5,f(300,900),1.2,'sine').to(p15-.75,{s:1,x:0,y:0},.85,'io');
  const yr=S.tag('2017',{x:872,y:676,size:48,color:'cream'}),n=say('15%',872,800,176,'yellow',{lift:12}),l1=say('prescribed',872,920,50),l2=say('an opioid',872,974,50);
  const mt=molar({x:850,y:1172,s:.42});g.add(yr,mt,n,l1,l2);const big=capsule(74,150,{x:972,y:1190,rot:14,res:1.6});g.add(big);
  yr.from(p15-.5,{s:.3},.35,'back');n.from(p15,{s:.3},.4,'back');S.sfx(p15,'thud',.6);mt.from(p15-.35,{x:'+=460'},.55,'soft');mt.to(rc,{s:.46},.16,'out').to(rc+.16,{s:.42},.4,'spring');for(const[q,d]of[[l1,0],[l2,.08]])q.from(rx+d,{y:'+=30',a:0},.3,'soft');fall(big,rx+.1,560,{rot:-40})}

 // =====================================================================================================
 // b3  the trial: an impacted third molar, then its 1,815 patients, 909 and 906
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
 const FIG=(c,x,y,s,a,b,d,tint)=>{const cl=tint===1?['#ffe08a','#f4c04c','#e3a236','#d08c2c','#fff0bb']:tint===2?['#a9d0ff','#6ea8f5','#4a86dd','#2f64b8','#d2e6ff']:['#c8d2ea','#8d9fcb','#6a7db0','#d9c9b4','#b79a86','#8aa0c8','#55689c'],sk=['#f3cfae','#d9a57c','#a8714a','#6e452d','#f7dcc0'],hr=['#2b1d18','#5b3a22','#8a5a2c','#1a1418','#b9a08a','#c98a3c'];
   c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='rgba(5,8,26,.42)';c.beginPath();c.ellipse(2.4,1.5,8.4,15,0,0,7);c.fill();c.fillStyle=cl[Math.floor(a*cl.length)];c.beginPath();c.moveTo(-7.6,18);c.bezierCurveTo(-8.4,0,-6.4,-7,0,-7);c.bezierCurveTo(6.4,-7,8.4,0,7.6,18);c.closePath();c.fill();c.fillStyle='rgba(6,10,34,.24)';c.beginPath();c.moveTo(7.6,18);c.bezierCurveTo(8.4,0,6.4,-7,0,-7);c.bezierCurveTo(4,-4,4,4,3.2,18);c.closePath();c.fill();
   c.fillStyle=sk[Math.floor(b*5)];c.beginPath();c.arc(0,-11.6,5,0,7);c.fill();c.fillStyle=hr[Math.floor(d*6)];c.beginPath();c.arc(0,-12.4,5.3,Math.PI*.94,Math.PI*2.08);c.fill();c.restore()};
 // exactly N people in rows of `cols`, back row first
 const herd=(N,cols,x0,y0,dx,dy,s,seed,tint)=>c=>{const r=rng(seed);for(let i=0;i<N;i++){const k=Math.floor(i/cols),n=Math.min(cols,N-k*cols),j=i-k*cols,off=(cols-n)*dx/2;FIG(c,x0+off+(j+.5+(k%2?.22:-.22))*dx+(r()-.5)*2,y0+k*dy+(r()-.5)*2,s,r(),r(),r(),tint)}};
 const t4=B.b4.t0-.30,g18=at('b3','1,800')-.50;
 {const a3=at('b3','2025')-.1,rz=at('b3','randomized')-.1,g=pic(3,t3,g18+.7,'R',wall(560,760,{seed:14}));
  // a wide slab of lower jaw: second molar upright, third molar lying against it
  const J=S.group({x:540,y:1010,px:0,py:0});g.add(J);const gy=x=>-150+18*Math.sin(x/170+1)-(x>40?26*Math.exp(-Math.pow((x-250)/190,2)):0),GM=[[]],BN=[[]];for(let x=-760;x<=760;x+=14){GM[0].push([x,gy(x)]);BN[0].push([x,gy(x)+66])}GM[0].push([760,480],[-760,480]);BN[0].push([760,480],[-760,480]);
  const W0={x:196,y:62,s:.80,rot:-62},rot=(p)=>{const a=W0.rot*Math.PI/180,k=W0.s;return p.map(q=>q.map(([x,y])=>[W0.x+k*(x*Math.cos(a)-y*Math.sin(a)),W0.y+k*(x*Math.sin(a)+y*Math.cos(a))]))},M2=p=>G.tf(p,{x:-262,y:44,s:.80}),k1=rot(G.offset(G.svg(W3),44))[0],k2=M2(G.offset(SKO,36))[0],inp=(B,[x,y])=>{let q=false;for(let i=0,j=B.length-1;i<B.length;j=i++){const[a,b]=B[i],[e,d]=B[j];if((b>y)!==(d>y)&&x<(e-a)*(y-b)/(d-b)+a)q=!q}return q};
  J.add(S.paper(GM,{px:0,py:0,color:'#dc6a72',to:'#9c3650',thick:6,lift:20,plies:0,rough:.5,res:1.2,paint:c=>{speck(c,-760,-190,1520,130,900,3,'rgba(255,222,216,.24)',.9,2.4);M.lines(c,[GM[0].slice(0,-2).map(([x,y])=>[x,y+8])],{color:'#ffd2cc',w:7,a:.5});
    M.cut(c,BN,{color:'#f2dcb2',to:'#b98b52',lift:10,rough:.7,paint:c=>M.trabecle(c,BN,{seed:17,pitch:54,open:.96,strut:.22,deep:'#6b3a22',keep:p=>p[1]>gy(p[0])+100&&!inp(k1,p)&&!inp(k2,p)&&!(p[1]>296)})});
    clip(c,BN,c=>{M.cut(c,M2(G.offset(SKO,24)),{color:'#f7e6c2',to:'#cda468',lift:4,rough:.4});M.hole(c,M2(G.offset(SKO,12)),{color:'#c65a5c',to:'#8d3140',depth:7,rough:.4})});M.cut(c,rot(G.offset(G.svg(W3),32)),{color:'#f7e6c2',to:'#cda468',lift:4,rough:.4})}}));
  J.add(K.tooth(S,{x:-262,y:44,s:.80,pulp:'pulp'}));const wt=S.group({...W0});wt.add(S.paper(G.offset(G.svg(W3),18),{px:0,py:0,color:'#c65a5c',to:'#8d3140',plies:0,rough:.4,thick:3,lift:7,res:1.7,paint:wisdomTooth}));J.add(wt);
  const halo=S.glow({x:196,y:40,r:360,color:'#ffd98a',a:0});J.add(halo);halo.to(rz,{a:.5},.5,'out').to(rz+.9,{a:.25},.6,'sine');
  const tg=S.tag('2025 randomized trial',{x:540,y:696,size:52,color:'gold'}),tw=S.tag('impacted wisdom tooth',{x:742,y:1258,size:44,color:'cream'});g.add(tg,tw);tg.from(a3+.1,{y:'-=120',a:0},.4,'back');S.sfx(a3+.15,'tap',.5);tw.from(rz+.1,{s:.3},.35,'back');S.sfx(rz+.1,'pop',.4);
  wt.to(rz,{rot:-58},.2,'out').to(rz+.2,{rot:-62},.5,'spring');J.to(t3+.5,{s:1.04},3,'sine')}
 {const g=pic(4,g18,t4+.6,'U',wall(540,760,{seed:21,col:['#142552','#182e64','#1c3776','#214089']})),w3=at('b3','wisdom')-.08,a3=at('b3','acetaminophen')-.1,e3=at('b3','either')-.05,i3=at('b3','ibuprofen')-.1,h3=at('b3','hydrocodone')-.1,o3=at('b3','opioid')-.1,n3=at('b3','no')-.1;
  g.add(S.dyn(c=>{c.fillStyle=lin(c,0,516,0,527,[[0,BR[0]],[1,BR[3]]]);c.fillRect(-200,516,1500,10)}));
  // 30 to a row: 909 is 30 full rows and 9, 906 is 30 rows and 6
  const A=[909,906].map((N,k)=>{const n=S.group({px:0,py:0}),bx=k?542:0,w=540,p=t=>herd(N,30,k?556:28,912,16.4,13.1,.72,k+31,t),mk=t=>once(bx-20,880,w+40,450,2,p(t),{px:0,py:0}),a=mk(0),b=mk(k+1);n.add(a,b);b.set(-9,{a:0});n.tint=t=>{b.to(t,{a:1},.45,'sine')};g.add(n);return n});
  const nn=say('1,815',330,738,190,'yellow',{lift:12}),lb=say('wisdom tooth patients',330,862,50);
  const wt=S.group({x:830,y:766,s:.36,rot:-58});wt.add(S.paper(G.offset(G.svg(W3),18),{px:0,py:0,color:'#c65a5c',to:'#8d3140',plies:0,rough:.4,thick:4,lift:14,res:1.2,paint:wisdomTooth}));g.add(nn,lb,wt);
  nn.from(at('b3','1,800')-.1,{s:.4,a:0},.4,'back');S.sfx(at('b3','1,800')-.1,'thud',.7);lb.from(w3,{y:'+=30',a:0},.35,'soft');wt.to(w3,{s:.42},.16,'out').to(w3+.16,{s:.36},.45,'spring');S.sfx(w3,'slide',.5);
  const out=a3-.14;for(const q of[nn,lb,wt])q.exit(out,{y:'-=330',a:0},.28,'in');
  // the two groups and what each one took
  const bar=S.paper(G.rrect(-5,-340,10,680,5),{x:540,y:980,px:0,py:0,color:BR[1],to:BR[3],lift:8,thick:3,plies:0,rough:.2});g.add(bar);bar.from(a3,{sy:.02},.4,'out');
  [[128,0],[668,0]].forEach(([x,d],k)=>{const q=caplet(84,172,{x,y:722,res:1.8}),l=say('acetaminophen',x+(k?8:12),856,34);g.add(q,l);fall(q,a3+.05+k*.1,420,{rot:-30});l.from(a3+.25+k*.1,{y:'-=20',a:0},.25,'out');S.sfx(a3+.2+k*.1,'thud',.4)});
  const plus=[270,810].map(x=>say('+',x,722,90,'yellow'));g.add(...plus);plus.forEach((q,k)=>q.from(e3+k*.05,{s:.1},.3,'back'));
  const tb=tablet(84,{x:412,y:722,mark:true,res:1.8}),cp=capsule(86,174,{x:950,y:722,mark:true,res:1.8}),l1=say('ibuprofen',412,856,34,'yellow'),l2=say('hydrocodone',946,856,34,'#a9d0ff');g.add(tb,cp,l1,l2);
  fall(tb,i3,420,{rot:-80});l1.from(i3+.16,{a:0,y:'-=20'},.25,'out');A[0].tint(i3+.1);S.sfx(i3+.2,'thud',.5);fall(cp,h3,420,{rot:40});l2.from(h3+.16,{a:0,y:'-=20'},.25,'out');A[1].tint(h3+.1);S.sfx(h3+.2,'thud',.5);
  cp.to(o3,{s:1.1},.15,'out').to(o3+.15,{s:1},.4,'spring');
  const nb=card(810,1130,440,176,{color:'#fbf4e2',to:'#e2d3ac',paint:c=>{print(c,'No better',0,8,78,'#1d3a78',800);print(c,'for pain',0,60,46,'#1d3a78',600)}});g.add(nb);nb.from(n3,{s:.3,rot:-10},.4,'back');S.sfx(n3,'thud',.7)}

 // =====================================================================================================
 // b4 a  thinner: the same people at the same scale, 1,815 beside 347
 // =====================================================================================================
 const w4=at('b4','two')-.34;
 {const g=pic(5,t4,w4+.6,'R',wall(790,820,{seed:33})),rc=at('b4','root')-.05,e4=at('b4','evidence')-.1,n4=at('b4','thinner')-.12;
  // 36 to a row on both sides, same size, same spacing. 1,815 is 50 rows and 15; 347 is 9 rows and 23
  const h=(N,x0,seed,t)=>{const rows=Math.ceil(N/36),y0=1308-(rows-1)*10.5;return once(x0-20,600,530,740,2.1,herd(N,36,x0,y0,13.4,10.5,.58,seed,t),{px:0,py:0})};
  const a=h(1815,28,51,0),b=h(347,570,52,1);g.add(a,b);g.add(S.paper(G.rrect(-5,-350,10,700,5),{x:540,y:980,px:0,py:0,color:BR[1],to:BR[3],lift:8,thick:3,plies:0,rough:.2}));
  const n1=card(270,704,470,124,{lift:18,paint:c=>{print(c,'1,815',0,5,62,'#fff3d2',800);print(c,'wisdom tooth patients',0,42,36,'#dbe8ff',600)}});g.add(n1);
  const m=molar({x:810,y:792,s:.46});g.add(m);const nb=say('347',810,1024,160,'yellow',{lift:12}),l2=say('root canal patients\nin the 2026 review',810,1150,42);g.add(nb,l2);
  m.from(rc-.05,{y:'-=420'},.5,'back');b.from(e4,{y:'+=260'},.5,'soft');nb.from(n4,{s:.3,a:0},.4,'back');S.sfx(n4,'thud',.6);l2.from(n4+.14,{y:'+=26',a:0},.3,'soft');a.to(n4,{a:.8},.5,'sine')}

 // =====================================================================================================
 // b4 b, b5  the two reviews. One root-filled molar for every trial, one patient for each drug
 // =====================================================================================================
 const t6=B.b6.t0-.32;
 {const g=pic(6,w4,t6+.6,'R',wall(540,1000,{seed:41,col:['#142552','#182e64','#1c3776','#214089']})),m4=at('b4','meta')-.1,f4=at('b4','favor')-.1,i4=at('b4','ibuprofen')-.1,p4=at('b4','placebo')-.12,o5=at('b5','opioids')-.12,u5=at('b5','one')-.1,c5=at('b5','no')-.1,h5=at('b5','other')-.16,r5=at('b5','tramadol')-.10,g5=at('b5','helped')-.10;
  const who=[[{skin:'tan',hair:'short',hairColor:'brown',clothes:'#d9a24a'},{skin:'light',hair:'bun',hairColor:'red',clothes:'#7f9cc9'}],[{skin:'deep',hair:'curly',hairColor:'black',clothes:'#d9a24a'},{skin:'brown',hair:'long',hairColor:'black',clothes:'#7f9cc9'}]];
  [[274,'2020',11],[806,'2026',5]].forEach(([X,yr,nt],k)=>{const P=S.group({x:X,y:0,px:0,py:985});g.add(P);P.add(card(0,978,512,704,{lift:18,res:1.2}));
   P.add(S.paper(G.rrect(-238,644,476,74,14),{px:0,py:0,color:'#f3cc6c',to:'#b87f28',lift:8,thick:4,plies:0,rough:.3,res:1.5,paint:c=>{print(c,yr+' review',-214,698,46,'#14264f',800,'left');print(c,nt+' trials',214,698,42,'#14264f',700,'right')}}));
   for(let i=0;i<nt;i++){const q=molar({x:(i-(nt-1)/2)*(nt>8?43:74),y:776,s:nt>8?.106:.150});P.add(q);q.from(w4+.22+i*.045,{y:'-=70',a:0},.3,'back')}S.sfx(w4+.3,'tick',.4);
   const dr=K.person(S,{x:-124,y:1262,s:.56,mood:'pain',...who[k][0]}),pl=K.person(S,{x:124,y:1262,s:.56,mood:'pain',...who[k][1]});P.add(dr,pl);
   for(const q of[dr,pl])q.set(-9,{y:1292}).to(w4+.2,{y:1262},.5,'back');
   P.add(S.paper(G.rrect(-244,1240,488,78,12),{px:0,py:0,color:'#1b3676',to:'#101f4a',lift:10,thick:3,plies:0,rough:.3,res:1.4,paint:c=>{c.strokeStyle='#e9c05a';c.lineWidth=3;c.beginPath();c.moveTo(0,1248);c.lineTo(0,1310);c.stroke()}}));
   const white=S.paper(G.ellipse(0,0,46,46,60),{x:124,y:1180,px:0,py:0,color:'#ffffff',to:'#c3cede',lift:12,thick:5,plies:0,rough:.2,res:2,paint:c=>{M.cut(c,G.ellipse(0,0,37,37,60),{color:'#ffffff',to:'#dfe6f0',lift:1.6,rough:.2})}}),tb=tablet(50,{x:-124,y:1180,mark:true,res:2}),cp=capsule(56,116,{x:-124,y:1176,rot:24,res:2});
   const l1=say('NSAID',-124,1280,44,'yellow'),l2=say('placebo',124,1280,44),l3=say(k?'tramadol':'opioid',-124,1280,44,'#a9d0ff');P.add(white,tb,cp,l1,l2,l3);
   fall(tb,i4-.5+k*.1,300,{rot:-60});l1.from(i4-.3+k*.1,{a:0,y:'+=16'},.25,'out');fall(white,p4-.1+k*.08,300,{rot:40});l2.from(p4+.05+k*.08,{a:0,y:'+=16'},.25,'out');S.sfx(i4-.3,'thud',.4);S.sfx(p4+.1,'thud',.4);
   const tag=(s,c)=>S.tag(s,{x:-120,y:868,size:42,color:c}),ls=tag('less pain','gold');P.add(ls);ls.from(p4+.2+k*.08,{s:.3},.35,'back');mood(dr,p4+.15+k*.08,'calm');dr.pose(p4+.15+k*.08,'rest',.4);
   // b5: the capsule replaces the tablet, and the pain is back until the review speaks
   const s0=o5+k*.12;tb.exit(s0-.1,{x:'-=60',y:'+=60',a:0,rot:-120},.25,'in');l1.exit(s0-.1,{a:0},.2);ls.exit(s0-.1,{s:.2,a:0},.2,'in');fall(cp,s0+.05,300,{rot:-60});l3.from(s0+.2,{a:0,y:'+=16'},.25,'out');mood(dr,s0+.1,'pain');dr.pose(s0+.1,'cheek',.35);S.sfx(s0+.2,'thud',.5);
   const veil=S.dyn((c,t)=>{const a=k?clamp((t-u5)/.4)*(1-clamp((t-h5)/.35)):clamp((t-h5)/.4);if(a<=0)return;c.fillStyle=`rgba(8,14,40,${a*.52})`;c.beginPath();c.roundRect(-256,626,512,704,20);c.fill()});
   if(!k){const nb=S.tag('no clear benefit',{x:0,y:868,size:50,color:'cream'});P.add(nb);nb.from(c5,{s:.3},.38,'back');S.sfx(c5,'pop',.6);P.to(u5,{s:1.02},.3,'out').to(h5,{s:1},.3,'io')}
   else{const lp=tag('less pain','gold');P.add(lp);lp.from(g5,{s:.3},.38,'back');mood(dr,g5-.05,'calm');dr.pose(g5-.05,'rest',.4);cp.to(r5,{s:1.2},.15,'out').to(r5+.15,{s:1},.4,'spring');S.sfx(g5,'pop',.6);P.to(h5,{s:1.02},.3,'out')}
   P.add(veil)})}

 // =====================================================================================================
 // b6  three sites in one jaw: a fresh socket, a toothache, a root-filled molar. The guideline speaks about two of them
 // =====================================================================================================
 const t7=B.b7.t0-.30,SX=[182,540,898],TY=1064,TS6=.72;
 {const g=pic(7,t6,t7+.6,'U',wall(560,800,{seed:52}));
  g.add(S.dyn(c=>{c.fillStyle=lin(c,0,516,0,527,[[0,BR[0]],[1,BR[3]]]);c.fillRect(-200,516,1500,10)}));
  const c6=S.group({px:540,py:985});g.add(c6);
 const crest=(x,o=0)=>{let y=1004;for(const X of SX)y+=22*Math.exp(-Math.pow((x-X)/92,2));return y+o};
 const gumY=(x,k=0)=>{let y=952;for(const X of SX)y+=36*Math.exp(-Math.pow((x-X)/86,2));return y+k};
 const inTooth=(i,p)=>p.map(q=>q.map(([x,y])=>[SX[i]+x*TS6,TY+y*TS6]));
 const SOCK='M-108 -30 C-70 0 -46 -10 -8 -8 C34 -14 66 2 108 -30 C122 30 136 130 130 200 C128 246 124 286 114 306 C102 300 98 262 92 226 C80 160 44 62 0 62 C-44 62 -78 160 -90 226 C-96 262 -102 300 -114 306 C-124 286 -128 246 -130 200 C-136 130 -122 30 -108 -30Z';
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
 {const g1=S.glow({x:SX[1],y:976,r:170,color:'#ff3a2a',a:.0}),g2=S.glow({x:SX[0],y:1040,r:160,color:'#ff4a3a',a:.0});c6.add(g1,g2);bad.g1=g1;bad.g2=g2}
  const g4=at('b6','2024')-.06,a4=at('b6','guideline')-.1,n6=at('b6','nonopioids')-.12,f6=at('b6','first')-.1,tD=at('b6',"doesn't")-.08,tRc=at('b6','root')-.14;
  // the guideline, and gold lines down to the two sites it covers
  const wire=S.dyn((c,t)=>{const p=clamp((t-a4)/.35);if(p<=0)return;for(const x of[SX[0],SX[1]]){c.strokeStyle='rgba(5,8,26,.5)';c.lineWidth=9;c.beginPath();c.moveTo(x+3,745);c.lineTo(x+3,745+p*34);c.stroke();c.strokeStyle='#f3cc6c';c.lineWidth=6;c.beginPath();c.moveTo(x,742);c.lineTo(x,742+p*34);c.stroke()}});
  const board=card(361,692,650,106,{color:'#f7dc90',to:'#c98f34',paint:c=>print(c,'2024 ADA guideline',0,20,62,'#14264f',800)});c6.add(wire,board);board.from(g4+.12,{x:'-=760'},.5,'soft');S.sfx(g4+.15,'slide',.6);
  const lb=[['extraction',0],['toothache',1],['root canal',2]].map(([s,i])=>S.tag(s,{x:SX[i],y:794,size:42,color:i<2?'blue':'night',ink:'enamel'}));c6.add(...lb);lb[0].from(a4+.3,{y:'-=50',s:.3},.35,'back');lb[1].from(a4+.42,{y:'-=50',s:.3},.35,'back');S.sfx(a4+.35,'tap',.5);
  const ta=tablet(50,{x:100,y:904,mark:true,res:1.8}),ca=caplet(54,112,{x:200,y:904,res:1.8}),st=S.tag('first',{x:310,y:904,size:40,color:'gold'});c6.add(ta,ca,st);fall(ta,n6,300,{rot:-50});fall(ca,n6+.12,300,{rot:30});S.sfx(n6+.2,'thud',.5);st.from(f6,{s:.2},.35,'back');S.sfx(f6,'pop',.5);
  const nc=S.paper(G.rrect(-150,-44,300,88,16),{x:898,y:692,px:0,py:0,color:'#e2503f',to:'#8f1f30',thick:6,lift:18,plies:0,rough:.4,res:1.6,paint:c=>{c.strokeStyle='rgba(255,226,190,.85)';c.lineWidth=2.6;c.beginPath();c.roundRect(-140,-34,280,68,10);c.stroke();print(c,'not covered',0,16,48,'#fff6e2')}});c6.add(nc);nc.from(tD,{s:.2,rot:-14},.4,'back');S.sfx(tD,'pop',.7);
  lb[2].from(tRc,{y:'-=50',s:.3},.35,'back');S.sfx(tRc,'tap',.5);const hot=[-84,84].map(d=>S.glow({x:SX[2]+d*.92,y:1300,r:110,color:'#ff3a26',a:0}));c6.add(...hot);hot.forEach(h=>h.to(tD+.3,{a:.8},.4,'out').to(tRc,{a:1},.3,'out').to(tRc+.5,{a:.6},.4,'sine'));
  c6.to(tD,{s:1.03,x:-14},1.2,'io')}

 // =====================================================================================================
 // b7 a  a patient on ibuprofen whose root-filled molar still hurts
 // =====================================================================================================
 const T7=at('b7','in')-.2;
 {const g=pic(8,t7,T7+.6,'R',wall(330,900,{seed:61})),i7=at('b7','ibuprofen')-.05,a7=at('b7','always')-.1,e7=at('b7','enough')-.12;
  const blk=S.group({px:0,py:0});g.add(blk);const m=slab(blk,{x:826,y:958,s:.94,x0:560,x1:1270,seed:12});
  const p=K.person(S,{x:300,y:1440,s:1.28,skin:'tan',hair:'short',hairColor:'brown',clothes:'#4c78c4',mood:'worried',pose:'cheek'});g.add(p);
  const tb=tablet(82,{x:300,y:1172,mark:true,res:1.8}),l=S.tag('ibuprofen',{x:300,y:1276,size:44,color:'gold'});g.add(tb,l);fall(tb,i7+.1,460,{rot:-60});S.sfx(i7+.3,'thud',.5);l.from(i7+.35,{s:.3},.3,'back');
  m.hot.forEach(h=>h.set(-9,{a:.45}));ache(m,a7,1);mood(p,e7,'pain');p.parts.head.to(e7,{rot:'+=5'},.2,'out').to(e7+.2,{rot:'-=5'},.4,'spring');S.sfx(e7,'pop',.6)}

 // =====================================================================================================
 // b7 b  forty-nine emergency patients on ibuprofen alone. Twenty took the backup opioid
 // =====================================================================================================
 const t8=B.b8.t0-.30;
 {const g=pic(9,T7,t8+.6,'R',wall(250,860,{seed:71})),BX=378,BY=640,PT=96,cell=i=>[BX+(i%7+.5)*PT,BY+(Math.floor(i/7)+.5)*(PT+1)],PICK=[1,3,6,8,11,12,16,19,21,24,26,29,32,34,37,38,41,43,45,47];
  const ab=at('b7','four')-.10,em=at('b7','emergency')-.1,k7=at('b7','took')-.1;
  g.add(once(BX-8,BY-8,PT*7+16,PT*7+24,1.8,c=>{for(let i=0;i<49;i++){const[x,y]=cell(i);seat(c,x,y,PT-8,PT-8);c.save();c.beginPath();c.roundRect(x-PT/2+4,y-PT/2+4,PT-8,PT-8,9);c.clip();bust(c,x-8,y+8,.70,i+200);c.restore()}}));
  // what each of them started on
  for(let i=0;i<49;i++)if(!PICK.includes(i)){const[x,y]=cell(i);g.add(chip(x+25,y+22))}
  const r=rng(77);PICK.map((i,n)=>[r(),i]).sort((a,b)=>a[0]-b[0]).forEach(([,i],n)=>{const[x,y]=cell(i),t=ab+.05+n*.085,tb=chip(x+25,y+22),q=S.group({x,y,px:0,py:0});g.add(tb);tb.hide(t+.1);q.add(once(-54,-54,108,108,2,c=>{seat(c,0,0,PT-4,PT-4,true);c.save();c.beginPath();c.roundRect(-PT/2+2,-PT/2+2,PT-4,PT-4,9);c.clip();bust(c,-9,8,.73,i+200);c.restore()},{px:0,py:0}),capsule(30,60,{x:27,y:14,rot:16,res:2.2,lift:6,beads:i+2}));g.add(q);q.from(t,{s:.5},.3,'back');if(n%2===0)S.sfx(t,'pop',.4);q.to(k7+(x-BX)/680*.25,{s:1.12},.12,'out').to(k7+.12+(x-BX)/680*.25,{s:1},.3,'spring')});
  const n=say('41%',196,724,158,'yellow',{lift:12}),n2=say('20 of 49',196,850,72),l=say('emergency\npatients',196,948,46,'cream'),big=tablet(50,{x:92,y:1096,mark:true,res:2}),bl=say('on ibuprofen\nalone',256,1096,34,'yellow'),cp=capsule(56,114,{x:92,y:1240,rot:14,res:2}),cl=say('took the\nbackup opioid',258,1240,34,'#a9d0ff');g.add(n,n2,l,big,bl,cp,cl);
  big.from(T7+.35,{s:.3},.35,'back');bl.from(T7+.45,{a:0,y:'+=20'},.3,'soft');n.from(ab,{s:.3,a:0},.4,'back');S.sfx(ab,'thud',.6);n2.from(ab+.25,{s:.4,a:0},.35,'back');l.from(em,{a:0,y:'+=24'},.3,'soft');fall(cp,k7,520,{rot:-30});cl.from(k7+.2,{a:0,y:'+=20'},.3,'soft')}

 // =====================================================================================================
 // b8  who should not take it: the body opened, every risk in its true place
 // =====================================================================================================
 const t9=B.b9.t0-.36,s8=stage(20,t8,t9+.6);
 const sym=(h,cx=540)=>{const p=[...h.map(([d,y])=>[cx+d,y]),...[...h].reverse().map(([d,y])=>[cx-d,y])];return G.smooth(p,true)};
 const BODY=sym([[62,470],[66,600],[74,664],[104,700],[196,722],[276,744],[330,800],[348,880],[352,980],[366,1100],[386,1240],[404,1500]]),
  CAV=sym([[34,520],[36,660],[60,712],[140,742],[192,790],[212,870],[208,970],[192,1070],[184,1150],[198,1240],[222,1320],[232,1500]]);
 const offc=(sh,o)=>{const Q=sh[0];return[G.offset(sh,o)[0].filter(([x,y])=>{let m=1e9;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const[ax,ay]=Q[j],[bx,by]=Q[i],dx=bx-ax,dy=by-ay,u=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1));m=Math.min(m,Math.hypot(x-ax-u*dx,y-ay-u*dy))}return m>=Math.abs(o)-1.6})]};
 const RG=[['#1b2f66','#0e1a40',150],['#27509c','#173063',112],['#3a72c4','#224a8c',76],['#7fb0ea','#3f6cb0',40]];
 put(s8.layer(.72,{o:0}),plate(500,1470,c=>{fillR(c,-200,480,1500,1000,lin(c,0,560,0,1420,[[0,'#121b40'],[1,'#090e26']]));for(const[a,b,o]of RG)M.hole(c,offc(BODY,o),{color:a,to:b,depth:17,rough:1.2,seed:o,lip:'rgba(196,186,255,.34)'});
   // little incised contour ticks between the sheets
   for(const o of[131,94,58]){const q=offc(BODY,o)[0];M.lines(c,[[...q,q[0]]],{color:'#0a0f2c',w:2,a:.4,emboss:.22})}
   c.fillStyle=rad(c,540,930,200,760,[[0,'rgba(140,190,255,.22)'],[.5,'rgba(140,190,255,.05)'],[1,'rgba(4,4,20,.55)']]);c.fillRect(-200,480,1500,1000)}));
 const c8=s8.layer(1,{o:.1}),P8={px:540,py:985};
 c8.add(S.paper(BODY,{...P8,color:'#f0a58e',to:'#a5527a',lift:34,thick:12,plies:0,rough:.8,res:1.2,paint:c=>{fillR(c,100,440,900,1080,rad(c,470,760,60,760,[[0,'#ffc9a8'],[.3,'#f0a08c'],[.62,'#cf6f80'],[1,'#8c4478']]));M.plies(c,BODY,{n:2,step:15,color:'#ef9d8c',to:'#f9bea2',lift:9,rough:1.1});
   // arms fall away from the trunk
   for(const s of[-1,1])M.hole(c,G.smooth([[540+s*238,892],[540+s*252,960],[540+s*262,1090],[540+s*282,1240],[540+s*312,1500],[540+s*284,1500],[540+s*258,1250],[540+s*244,1090],[540+s*238,970]],true),{color:'#2a5298',to:'#16305f',depth:9,rough:.7});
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
  };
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
  s8.cut(t8-.02,{s:1});s8.L.forEach((g,i)=>g.from(t8+i*.03,{x:'+=1240'},.55,'soft'));S.sfx(t8,'whoosh',.8);s8.move(q8,{s:1.035,y:4},a8-q8+.4,'sine')}

 // =====================================================================================================
 // b9  the order of choice beside the tooth it is for
 // =====================================================================================================
 {const g=pic(30,t9,0,'R',wall(700,900,{seed:83})),i9=at('b9','ibuprofen')-.1,s9=at('b9','safe')-.1,a9=at('b9','acetaminophen')-.12,n9=at('b9',"isn't")-.1,o9=at('b9','opioid')-.12,r9=at('b9','reserve')-.12;
  const m=slab(g,{x:206,y:958,s:.92,x1:414,seed:31});
  const row=(y,h,t,pill,name,sub,ts,o={})=>{const q=S.group({x:736,y,px:0,py:0});g.add(q);q.add(card(0,0,604,h,{color:o.color,to:o.to}));pill.set(-9,{x:-196,y:0});q.add(pill);const a=say(name,-92,-34,o.size||56,'cream',{align:'left'}),b=S.tag(sub,{x:-90,y:44,size:44,color:o.tag||'gold',align:'left'});q.add(a,b);q.from(t,{x:'+=640'},.42,'soft');S.sfx(t,'slide',.6);S.sfx(t+.35,'tap',.5);b.from(ts,{s:.2},.32,'back');S.sfx(ts,'pop',.4);return q};
  const q1=row(752,224,i9,tablet(80,{mark:true,res:1.8}),'Ibuprofen','if safe',s9,{size:68}),q2=row(976,204,a9,caplet(74,146,{res:1.8}),'Acetaminophen','if not',n9,{size:50,color:'#24478c',to:'#122450'}),q3=row(1190,204,o9,capsule(74,146,{mark:true,res:1.8}),'Opioid','in reserve',r9,{size:56,color:'#1c3670',to:'#0e1b40',tag:'steel'});
  q1.to(s9,{s:1.03},.15,'out').to(s9+.15,{s:1},.4,'spring');m.hot.forEach(h=>h.set(-9,{a:.5}).to(i9+.4,{a:.15},1.2,'sine'))}
};
