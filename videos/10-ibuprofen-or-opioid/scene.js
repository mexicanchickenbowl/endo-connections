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
 S.coverAt=B.b1.t1-.12;S.coverCam={s:1.0,x:0,y:0};
 // =====================================================================================================
 // the teeth are drawn here, so that the anatomy is this video's own. Tooth coordinates as in the kit:
 // crown top -306, neck -56, root tips 326. The furcation lies lower (78): the trunk is a third of the root
 // =====================================================================================================
 const CRN='M-122 -62 C-150 -108 -190 -150 -188 -214 C-186 -262 -166 -300 -128 -306 C-98 -310 -78 -288 -54 -270 C-34 -290 -14 -300 12 -300 C40 -298 54 -280 74 -264 C94 -286 116 -298 142 -292 C178 -284 192 -246 188 -206 C182 -150 148 -108 124 -62 ',
  DCR='M-116 -58 C-134 -100 -156 -134 -154 -180 C-152 -218 -134 -240 -112 -244 C-88 -246 -70 -226 -50 -214 C-30 -230 -8 -238 14 -238 C38 -236 54 -220 74 -208 C94 -224 114 -236 132 -230 C154 -222 158 -196 154 -170 C146 -130 132 -96 118 -58 ',
  TO=CRN+'C140 -6 158 64 160 146 C160 220 150 286 132 324 C124 342 108 342 102 324 C92 268 84 204 64 146 C52 112 28 84 0 78 C-28 84 -48 112 -60 146 C-78 204 -78 270 -90 326 C-96 344 -112 344 -120 326 C-142 282 -160 222 -160 146 C-158 64 -140 -6 -122 -62Z',
  TD=DCR+'C133 -4 151 66 153 146 C153 216 143 280 127 316 C121 328 112 328 108 316 C98 262 90 204 70 148 C58 116 30 91 0 85 C-30 91 -54 116 -66 148 C-84 204 -84 264 -96 318 C-100 330 -110 330 -115 318 C-136 276 -153 218 -153 146 C-151 66 -133 -4 -116 -58Z',
  // lower third molar: the same crown, two short roots that lean together, round tips
  W3O=CRN+'C132 -20 138 46 126 108 C114 160 94 208 76 236 C66 252 48 250 44 232 C40 198 44 150 34 112 C26 86 14 74 0 72 C-14 74 -26 88 -32 114 C-42 154 -40 200 -50 236 C-56 254 -74 254 -82 238 C-106 194 -130 118 -134 48 C-136 6 -128 -34 -122 -62Z',
  W3D=DCR+'C126 -18 131 46 119 106 C108 156 88 204 71 231 C64 241 53 240 50 229 C46 196 50 148 40 110 C32 84 16 81 0 79 C-16 81 -32 86 -38 112 C-48 152 -46 198 -56 233 C-60 243 -72 243 -77 234 C-100 192 -123 118 -127 48 C-129 6 -122 -32 -116 -58Z',
  CH='M-58 -150 C-64 -164 -66 -172 -62 -180 C-48 -164 -30 -154 -10 -152 C10 -154 34 -154 52 -160 C60 -168 64 -176 66 -180 C70 -168 66 -156 62 -146 C60 -110 62 -80 60 -52 C58 -36 50 -28 36 -26 C12 -30 -12 -30 -36 -26 C-50 -28 -58 -36 -60 -52 C-62 -80 -60 -112 -58 -150Z',
  // the access: narrower at the chewing surface, never wider than the chamber
  ACC='M-26 -340 L38 -340 C42 -270 54 -210 60 -150 C62 -110 62 -80 60 -64 C40 -60 -40 -60 -60 -64 C-62 -80 -62 -112 -58 -150 C-52 -210 -32 -270 -26 -340Z',
  BASE='M-60 -64 C-40 -60 40 -60 60 -64 C60 -44 52 -30 36 -26 C12 -30 -12 -30 -36 -26 C-52 -30 -60 -44 -60 -64Z',
  CNL={m:[[[-44,-38],[-66,20],[-90,90],[-104,160],[-110,230],[-107,300]],[[44,-38],[68,20],[94,90],[112,160],[120,230],[119,300]]],w:[[[-36,-44],[-56,20],[-72,90],[-76,160],[-69,214]],[[36,-44],[56,20],[72,90],[74,160],[63,210]]]};
 const TOs=G.svg(TO),W3s=G.svg(W3O),run=(p,w)=>G.strip(p,w),short=(p,k)=>{const n=p.length,a=p[n-2],b=p[n-1];return[...p.slice(0,-1),[lerp(a[0],b[0],k),lerp(a[1],b[1],k)]]};
 // kind: filled (gutta-percha, base, composite core) | open (cleaned canals, cotton, temporary filling) | vital | caries
 const toothPaint=({kind='filled',w3=false}={})=>c=>{const out=w3?W3O:TO,den=w3?W3D:TD,cn=w3?CNL.w:CNL.m,ch=w3?G.tf(G.svg(CH),{s:.8,y:-24}):G.svg(CH);
  clip(c,out,c=>{const L=[];for(let i=0;i<24;i++){const y=-304+i*11;L.push([[-200,y+18],[-100,y-2],[0,y+12],[100,y-2],[200,y+18]])}M.lines(c,L,{color:'#b79a6a',w:1.5,a:.2});
   c.fillStyle=rad(c,-110,-250,10,260,[[0,'rgba(255,255,255,.7)'],[1,'rgba(255,255,255,0)']]);c.fillRect(-220,-330,440,300);
   c.fillStyle=lin(c,0,-60,0,330,[[0,'#ecd9ae'],[1,'#caa66e']]);c.beginPath();c.moveTo(-260,-36);c.quadraticCurveTo(0,-86,260,-36);c.lineTo(260,420);c.lineTo(-260,420);c.fill()});
  M.cut(c,den,{color:'#f2dba9',to:'#cb9f5e',lift:3,rough:.3,paint:c=>M.plies(c,den,{n:2,step:12,color:'#eccf98',to:'#f7e4ba',lift:3,rough:.5})});
  if(kind==='filled'||kind==='open'){const F=kind==='filled';
   for(const p of cn){M.hole(c,run(p,[27,9.5]),{color:F?'#fff4d6':'#ecd9b0',to:F?'#efdcae':'#a98c5e',depth:F?2.4:7,rough:.15});
    if(F){const q=short(p,.6);M.cut(c,run(q,[22,7]),{color:'#f79f50',to:'#cf5f1c',lift:1.6,rough:.15});M.lines(c,[G.smooth(q,false)[0].map(([x,y])=>[x-3.2,y])],{color:'#ffd6a0',w:2.4,a:.6})}}
   clip(c,out,c=>{if(F){M.cut(c,BASE,{color:'#b9cdea',to:'#86a3cf',lift:1.4,rough:.2});
     M.cut(c,ACC,{color:'#e9edf2',to:'#c3ccd8',lift:3,rough:.15,paint:c=>{c.fillStyle=lin(c,-60,0,60,0,[[0,'rgba(255,255,255,.55)'],[.4,'rgba(255,255,255,0)'],[1,'rgba(70,90,130,.18)']]);c.fillRect(-80,-340,160,290);
      M.lines(c,[[[-50,-150],[0,-144],[52,-150]],[[-46,-226],[4,-220],[50,-226]]],{color:'#8fa0ba',w:1.6,a:.35})}})}
    else{M.cut(c,ACC,{color:'#efe9df',to:'#c4b9aa',lift:3,rough:.5,paint:c=>speck(c,-60,-340,120,280,110,7,'rgba(120,104,90,.28)',1.2,3)});
     M.cut(c,G.blob(0,-70,57,46,{seed:5,amp:.07,lobes:7}),{color:'#ffffff',to:'#d9e2ee',lift:3,rough:.3,paint:c=>{for(const[x,y,r]of[[-22,-84,17],[14,-92,19],[26,-60,16],[-8,-54,18]]){c.fillStyle=rad(c,x-4,y-5,1,r,[[0,'rgba(255,255,255,.9)'],[1,'rgba(190,204,224,.25)']]);c.beginPath();c.arc(x,y,r,0,7);c.fill()}}})}})}
  else{const u=[...ch,...cn.flatMap(p=>run(p,w3?[15,4.5]:[21,5.5]))],hot=kind==='caries';const each=f=>{for(const q of u){c.beginPath();q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=f;c.fill()}};
   each(lin(c,0,-180,0,310,[[0,hot?'#ff5440':'#e2585c'],[.5,hot?'#e2484a':'#cf4852'],[1,'#a62f42']]));each(lin(c,-70,0,70,0,[[0,'rgba(255,220,210,.2)'],[.5,'rgba(255,220,210,0)'],[1,'rgba(90,10,30,.2)']]));
   if(hot)clip(c,out,c=>{ // caries from the corner of the chewing surface: a small ragged breach in the enamel, softened dentin spreading under it and narrowing to the pulp horn
    M.hole(c,'M-166 -262 C-140 -274 -100 -262 -78 -240 C-64 -220 -58 -198 -62 -180 C-80 -168 -112 -172 -136 -188 C-156 -200 -170 -232 -166 -262Z',{color:'#d39a58',to:'#b0733a',depth:4,rough:1.4,seed:3});
    M.hole(c,'M-176 -274 C-150 -284 -116 -268 -98 -246 C-88 -228 -84 -212 -88 -198 C-106 -190 -128 -198 -146 -212 C-164 -226 -178 -250 -176 -274Z',{color:'#8f5429',to:'#693a1a',depth:6,rough:2,seed:5});
    M.hole(c,'M-196 -286 L-152 -312 C-138 -298 -132 -282 -122 -268 C-112 -254 -108 -240 -112 -226 C-128 -222 -146 -232 -160 -246 C-174 -256 -188 -264 -196 -270Z',{color:'#3a1c10',to:'#150807',depth:9,rough:2.2,seed:9});
    c.save();c.globalCompositeOperation='destination-out';trace(c,roughen(G.svg('M-215 -296 L-160 -330 C-150 -304 -146 -290 -138 -276 C-134 -264 -136 -254 -144 -250 C-158 -252 -170 -262 -184 -268 C-196 -272 -206 -276 -215 -280Z'),2.4,7));c.fill();c.restore();
    speck(c,-170,-270,90,80,26,4,'rgba(255,206,140,.22)',1.5,3.6)})}};
 const tooth=(o={})=>{const{x=0,y=0,s=1}=o,g=S.group({x,y,s,rot:o.rot||0,px:0,py:0});g.add(S.paper(o.w3?W3O:TO,{px:0,py:0,color:'#fffaf0',to:'#e9dfc8',lift:o.lift??14,thick:4,plies:0,rough:.3,res:o.res||clamp(s*1.9,.7,2.1),paint:toothPaint(o)}));return g};
 // thin ligament and the hard socket wall round a tooth; f maps tooth coordinates to the picture, k is its scale
 const socket=(c,f,k,sh=TOs,o={})=>{M.cut(c,f(G.offset(sh,10/k)),{color:'#fff3da',to:'#e9d3a2',lift:2,rough:.25});M.hole(c,f(G.offset(sh,4.4/k)),{color:'#f0949a',to:'#d0637a',depth:1.6,rough:.15});
  if(o.widen)for(const[X,Y]of[[-107,338],[119,336]])M.hole(c,f(G.blob(X,Y,34*o.widen,25*o.widen,{seed:4,amp:.08})),{color:'#ee4048',to:'#a8182e',depth:4,rough:.5})};
 // =====================================================================================================
 // shared: night walls, sliding sheets, a slab of jaw round one molar, and patients that can be counted
 // =====================================================================================================
 const wall=(cx,cy,o={})=>plate(520,1480,c=>{fillR(c,-200,500,1500,1000,lin(c,0,560,0,1420,[[0,'#13224c'],[1,'#0a1230']]));
   const col=o.col||['#162a5c','#1b3470','#214085','#294e9c'];col.forEach((k,i)=>M.cut(c,G.blob(cx,cy,(o.rx||760)-i*150,(o.ry||560)-i*112,{seed:(o.seed||3)+i,amp:.05,n:30}),{color:mix(k,'white',.04),to:mix(k,'#0a1230',.5),lift:12,rough:.8,tex:.5,rim:.8}));
   c.fillStyle=rad(c,cx,cy,30,620,[[0,'rgba(150,196,255,.30)'],[.5,'rgba(110,160,240,.08)'],[1,'rgba(4,8,30,.38)']]);c.fillRect(-200,500,1500,1000)},o);
 const pic=(ord,t0,t1,from,bg)=>{const g=S.group({px:540,py:985,order:ord});if(bg)g.add(bg);if(from){const v=from==='R'?{x:1240}:from==='L'?{x:-1240}:{y:920};g.from(t0,v,.5,'soft');S.sfx(t0,'whoosh',.7);S.sfx(t0+.42,'tap',.4)}else g.show(t0);if(t1)g.hide(t1);
  if(from==='R'||from==='L'){const X=from==='R'?-168:1240;g.add(S.dyn(c=>{c.fillStyle=lin(c,X,0,X+9,0,[[0,BR[1]],[.4,BR[0]],[1,BR[3]]]);c.fillRect(X,520,9,960)},{px:540,py:985}))}return g};
 const card=(x,y,w,h,o={})=>S.paper(G.rrect(-w/2,-h/2,w,h,o.r??20),{x,y,px:0,py:0,color:o.color||'#2c55a4',to:o.to||'#152a5c',thick:6,lift:o.lift??16,plies:0,rough:.5,res:o.res||1.4,paint:c=>{c.strokeStyle='#e9c05a';c.lineWidth=4;c.beginPath();c.roundRect(-w/2+9,-h/2+9,w-18,h-18,(o.r??20)-6);c.stroke();c.strokeStyle='rgba(255,243,200,.35)';c.lineWidth=1.4;c.beginPath();c.roundRect(-w/2+15,-h/2+15,w-30,h-30,Math.max(2,(o.r??20)-11));c.stroke();if(o.paint)o.paint(c)}});
 const say=(str,x,y,size,color='cream',o={})=>S.text(str,{x,y,size,color,lift:8,res:1.5,...o});
 const once=(x,y,w,h,res,paint,o={})=>soft(x,y,w,h,0,paint,{res,...o});
 // a gold leader that draws itself from the first point to the last and ends in a dot
 const lead=(pts,t,o={})=>S.dyn((c,T)=>{const p=E.out(clamp((T-t)/(o.d||.35)));if(p<=0)return;const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const D=L[L.length-1]*p;let e=pts[0];
   for(const[w,k,d]of[[(o.w||5)+4,'rgba(5,8,26,.5)',2.5],[o.w||5,'#f3cc6c',0]]){c.strokeStyle=k;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(pts[0][0]+d,pts[0][1]+d);for(let i=1;i<pts.length;i++){if(L[i]<=D){c.lineTo(pts[i][0]+d,pts[i][1]+d);e=pts[i]}else{const u=(D-L[i-1])/(L[i]-L[i-1]);e=[lerp(pts[i-1][0],pts[i][0],u),lerp(pts[i-1][1],pts[i][1],u)];c.lineTo(e[0]+d,e[1]+d);break}}c.stroke()}
   if(o.dot!==false&&p>.95){c.fillStyle='#f3cc6c';c.beginPath();c.arc(e[0],e[1],o.dot||9,0,7);c.fill();c.fillStyle=o.ink||'#14264f';c.beginPath();c.arc(e[0],e[1],(o.dot||9)*.48,0,7);c.fill()}},{px:540,py:985});
 // jaw round one molar; tooth coordinates, bone crest at y 40, gum margin at the neck
 const slab=(g,{x,y,s,x0=-190,x1=1270,y1=1450,seed=23,pitch=54,kind='filled',widen=0,mid,wavy})=>{const T=p=>G.tf(p,{x,y,s}),ys=(X,b,h,w)=>y+s*(b+h*Math.exp(-Math.pow((X-x)/(w*s),2))),line=(b,h,w)=>{const p=[];for(let X=x0;X<=x1;X+=12)p.push([X,ys(X,b,h,w)]);p.push([x1,ys(x1,b,h,w)]);return p},
   side=(b,h,w)=>{const p=[],Y0=ys(x1,b,h,w);if(!wavy)return[[x1,y1]];for(let Y=Y0+20;Y<y1;Y+=20)p.push([x1+16*Math.sin((Y-Y0)/64)-10*Math.sin((Y-Y0)/23),Y]);p.push([x1,y1]);return p},poly=(b,h,w)=>[[...line(b,h,w),...side(b,h,w),[x0,y1]]];
  const gum=poly(-100,46,150),bn=poly(10,30,150),bb=T(G.offset(TOs,36))[0];
  const ins=([a,b])=>{let q=false;for(let i=0,j=bb.length-1;i<bb.length;j=i++){const[m,n]=bb[i],[u,v]=bb[j];if((n>b)!==(v>b)&&a<(u-m)*(b-n)/(v-n)+m)q=!q}return q};
  g.add(S.paper(gum,{px:540,py:985,color:'#e07880',to:'#a23c56',thick:6,lift:20,plies:0,rough:.4,res:1.25,paint:c=>{
   speck(c,x0,y-120*s,x1-x0,190*s,900,3,'rgba(255,222,216,.24)',.9,2.4);M.lines(c,[line(-92,46,150)],{color:'#ffd2cc',w:7,a:.5});
   M.cut(c,bn,{color:'#f2dcb2',to:'#b98b52',lift:10,rough:.7,paint:c=>M.trabecle(c,bn,{seed,pitch,open:.96,keep:p=>p[1]>ys(p[0],10,30,150)+34*s&&!ins(p),deep:'#6b3a22',strut:.22})});
   clip(c,bn,c=>socket(c,T,s,TOs,{widen}))}}));
  if(mid)mid(g);const m=tooth({x,y,s,kind});g.add(m);m.hot=[-107,119].map(X=>{const h=S.glow({x:x+X*s,y:y+334*s,r:150*s,color:'#ff3a26',a:0});g.add(h);return h});return m};
 const ache=(m,t,a=.9,n=4)=>m.hot.forEach(h=>{h.to(t,{a},.35,'out');for(let k=0;k<n;k++)h.to(t+.5+k*.8,{a:a*.55},.4,'sine').to(t+.9+k*.8,{a},.4,'sine')});
 // ---------- people: stacked sheets like the teeth. Unit: head 60 wide, hair top -98, chin -2, shoulders to 84 ----------
 const SKN=['#f3cfae','#dba877','#a9714a','#6e4730','#f0c39c','#c98f62'],HRC=['#2a2028','#5b3a26','#c9984a','#8a4a2a','#a9adb8','#1d181c'],TOP=['#5b86cf','#7f9cc9','#4c69a8','#8fa6d6','#6d7fb8','#3f5a9a','#a3b6dc'],STY=['short','long','short','bun','curly','short','long','bald'];
 const who=(i,o={})=>{const r=rng(i*37+11);r();const st=STY[Math.floor(r()*8)],old=r()>.8;return{skin:SKN[Math.floor(r()*6)],hair:old?(r()>.5?'#b4b8c4':'#dfe2ea'):HRC[Math.floor(r()*6)],top:TOP[Math.floor(r()*7)],style:st,fw:.9+r()*.22,glasses:r()>.84,...o}};
 const ply=(c,fn,fill,sh=.3,d=2)=>{const k=KK(c);c.save();if(k>.2){c.shadowColor=`rgba(30,8,12,${sh})`;c.shadowBlur=d*1.6*k;c.shadowOffsetX=d*.6*k;c.shadowOffsetY=d*k}c.fillStyle=fill;c.beginPath();fn(c);c.fill();c.restore()};
 const bust=(c,x,y,s,P)=>{const sk=P.skin,hr=P.hair,tp=P.top,fw=30*(P.fw||1),m=P.mood||'calm',sd=P.side||1,dk=mix(sk,'#5e2416',.34),lt=mix(sk,'#ffffff',.24),st=P.style;c.save();c.translate(x,y);c.scale(s,s);c.lineCap=c.lineJoin='round';
  if(!P.flat){c.fillStyle='rgba(4,8,28,.34)';c.beginPath();c.ellipse(7,42,74,40,0,0,7);c.fill()}
  if(st==='long')ply(c,c=>c.roundRect(-fw-9,-88,fw*2+18,108,[30,30,16,16]),mix(hr,'#000000',.24));
  if(st==='curly')ply(c,c=>{for(const[a,b,r]of[[-fw-3,-62,17],[fw+3,-62,17],[-fw-7,-38,14],[fw+7,-38,14],[0,-86,22],[-21,-80,18],[21,-80,18]]){c.moveTo(a+r,b);c.arc(a,b,r,0,7)}},mix(hr,'#000000',.2));
  if(st==='bun')ply(c,c=>c.arc(0,-94,15,0,7),mix(hr,'#000000',.12));
  ply(c,c=>{c.moveTo(-74,86);c.bezierCurveTo(-76,34,-56,12,-20,6);c.lineTo(20,6);c.bezierCurveTo(56,12,76,34,74,86);c.closePath()},lin(c,-60,0,66,86,[[0,mix(tp,'#ffffff',.26)],[.5,tp],[1,mix(tp,'#060a22',.45)]]),.4,3);
  ply(c,c=>{c.moveTo(-13,-16);c.lineTo(13,-16);c.lineTo(17,9);c.quadraticCurveTo(0,27,-17,9);c.closePath()},dk,.2,1);c.fillStyle='rgba(60,16,14,.36)';c.beginPath();c.ellipse(2,-5,15,9,0,0,7);c.fill();
  c.strokeStyle='#e9eef6';c.lineWidth=2.2;c.beginPath();c.moveTo(-27,31);c.quadraticCurveTo(-23,15,-15,7);c.moveTo(27,31);c.quadraticCurveTo(23,15,15,7);c.stroke();
  ply(c,c=>c.roundRect(-32,29,64,62,6),lin(c,-30,29,30,90,[[0,'#f6faff'],[1,'#a9c6ea']]),.35,2);c.strokeStyle='rgba(120,150,196,.5)';c.lineWidth=1.3;c.beginPath();c.moveTo(-32,44);c.lineTo(32,44);c.stroke();
  for(const d of[-1,1])ply(c,c=>c.ellipse(d*(fw+1),-41,5,8.5,0,0,7),mix(sk,'#5e2416',.2),.15,1);
  const head=c=>{c.moveTo(-fw,-50);c.bezierCurveTo(-fw,-90,fw,-90,fw,-50);c.bezierCurveTo(fw,-22,fw*.6,-2,0,-2);c.bezierCurveTo(-fw*.6,-2,-fw,-22,-fw,-50);c.closePath()};
  if(m==='pain')ply(c,c=>c.ellipse(sd*fw*.74,-25,12,14,0,0,7),sk,.2,1.4);
  ply(c,head,lin(c,-fw,-86,fw,0,[[0,lt],[.55,sk],[1,mix(sk,'#5e2416',.26)]]),.4,2.4);
  if(m==='pain'){c.fillStyle=lin(c,-fw,-40,fw,-10,[[0,mix(sk,'#ffffff',.1)],[1,mix(sk,'#5e2416',.2)]]);c.beginPath();c.ellipse(sd*fw*.74,-25,12,14,0,0,7);c.fill()}
  if(m!=='calm'){const a=m==='pain'?.5:.24;c.fillStyle=rad(c,sd*fw*.62,-25,1,15,[[0,`rgba(226,70,70,${a})`],[1,'rgba(226,70,70,0)']]);c.beginPath();c.arc(sd*fw*.62,-25,15,0,7);c.fill()}
  c.save();c.beginPath();head(c);c.clip();c.fillStyle='rgba(70,24,16,.13)';c.beginPath();c.ellipse(0,-50.5,fw*.95,6.5,0,0,7);c.fill();c.restore();
  ply(c,c=>{c.moveTo(-2.4,-52);c.quadraticCurveTo(4,-40,6.6,-32.5);c.quadraticCurveTo(1,-26.5,-5.4,-31.5);c.quadraticCurveTo(-3,-40,-2.4,-52);c.closePath()},lin(c,-6,-42,7,-30,[[0,lt],[1,mix(sk,'#5e2416',.2)]]),.3,1.3);
  const ink='#2c1a16',bw=mix(hr,'#2a1a14',.55);
  for(const d of[-1,1]){const ex=d*fw*.46,sore=d===sd&&m==='pain';
   if(sore){c.strokeStyle=ink;c.lineWidth=2.6;c.beginPath();c.moveTo(ex-5.5,-46.5);c.quadraticCurveTo(ex,-42.5,ex+5.5,-46.5);c.stroke()}
   else{c.fillStyle=ink;c.beginPath();c.ellipse(ex,-45.5,3,m==='pain'?2.3:3.5,0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(ex-1,-46.6,.9,0,7);c.fill();c.strokeStyle=mix(sk,'#3a160e',.55);c.lineWidth=1.5;c.beginPath();c.moveTo(ex-5.4,-48);c.quadraticCurveTo(ex,-51.6+(m==='pain'?1.8:0),ex+5.4,-48);c.stroke()}
   c.strokeStyle=bw;c.lineWidth=3;c.beginPath();if(m==='pain'){c.moveTo(ex-d*6.5,-53);c.quadraticCurveTo(ex,-56.5,ex+d*6.5,-56.5)}else{c.moveTo(ex-6.5,-56);c.quadraticCurveTo(ex,m==='eased'?-58:-59,ex+6.5,-56)}c.stroke()}
  c.strokeStyle='#8f3a35';c.lineWidth=2.6;c.beginPath();
  if(m==='pain'){c.moveTo(-sd*5,-15.4);c.quadraticCurveTo(sd*1,-17,sd*8,-19.6);c.stroke();c.lineWidth=1.6;c.beginPath();c.moveTo(sd*10,-23);c.quadraticCurveTo(sd*12.2,-20,sd*10,-16.6);c.stroke()}
  else if(m==='eased'){c.moveTo(-5,-16.4);c.lineTo(5,-16.4);c.stroke()}else{c.moveTo(-6,-17.2);c.quadraticCurveTo(0,-15.2,6,-17.2);c.stroke()}
  const hf=lin(c,-fw,-94,fw,-56,[[0,mix(hr,'#ffffff',.24)],[1,hr]]);
  if(st==='bald')for(const d of[-1,1])ply(c,c=>c.ellipse(d*(fw-.5),-50,3.6,10,0,0,7),'#9a9fac',.12,.8);
  else ply(c,c=>{c.moveTo(-fw-2,-45);c.bezierCurveTo(-fw-8,-100,fw+8,-102,fw+2,-45);c.bezierCurveTo(fw-3,-63,fw*.45,-71,-2,-70);c.bezierCurveTo(-fw*.5,-69,-fw+3,-62,-fw-2,-45);c.closePath()},hf,.3,1.6);
  if(st==='curly')ply(c,c=>{for(let i=0;i<5;i++){const a=-fw+6+i*(fw*2-12)/4,b=-80-Math.sin(i/4*Math.PI)*8;c.moveTo(a+10,b);c.arc(a,b,10,0,7)}},hf,.25,1.2);
  if(P.glasses){c.strokeStyle='#1c2748';c.lineWidth=1.9;for(const d of[-1,1]){c.beginPath();c.roundRect(d*fw*.46-8,-52,16,12.5,4.5);c.stroke()}c.beginPath();c.moveTo(-fw*.46+8,-46.5);c.lineTo(fw*.46-8,-46.5);c.stroke()}
  if(m==='pain'){const e=m==='eased',hx=sd*(fw*.92+(e?5:0)),hy=-13+(e?9:0); // the hand: four fingers held together and a thumb, cupping the angle of the jaw
   ply(c,c=>{c.moveTo(sd*74,86);c.lineTo(sd*46,86);c.lineTo(hx-sd*9,hy+17);c.lineTo(hx+sd*14,hy+13);c.closePath()},lin(c,0,hy,sd*40,86,[[0,mix(tp,'#ffffff',.12)],[1,mix(tp,'#060a22',.35)]]),.35,2);
   c.save();c.translate(hx,hy);c.scale(sd,1);c.rotate(.14);const hg=lin(c,-10,-24,14,18,[[0,mix(sk,'#ffffff',.08)],[1,dk]]);
   c.save();c.translate(-9.5,9);c.rotate(-1.0);ply(c,c=>c.roundRect(-3.4,-13,6.8,16,3.4),hg,.3,1);c.restore();
   ply(c,c=>{c.roundRect(-9.5,-4,23,22,7.5);for(let i=0;i<4;i++)c.roundRect(-9.5+i*5.75,(e?-13:-24)+Math.abs(i-1.3)*2.4,5.75,e?13:24,2.8)},hg,.36,1.8);
   c.strokeStyle='rgba(96,40,28,.5)';c.lineWidth=1;for(let i=1;i<4;i++){c.beginPath();c.moveTo(-9.5+i*5.75,e?-9:-19);c.lineTo(-9.5+i*5.75,-3);c.stroke()}c.restore()}
  c.restore()};
 // far away the same patient is a head, hair and shoulders
 const mini=(c,x,y,s,P)=>{c.fillStyle=P.top;c.beginPath();c.ellipse(x,y+50*s,62*s,44*s,0,Math.PI,0);c.fill();c.fillStyle=P.skin;c.beginPath();c.ellipse(x,y-46*s,30*s,42*s,0,0,7);c.fill();if(P.style!=='bald'){c.fillStyle=P.hair;c.beginPath();c.ellipse(x,y-58*s,33*s,36*s,0,Math.PI,0);c.fill()}};
 // exactly N patients in rows that recede: row k is q^k the size of the front row; the rows fill from the front
 const rowsOf=(N,{x0,x1,yf,s0,q,gap,rise})=>{const R=[];let n=0,k=0,y=yf;while(n<N){const s=s0*Math.pow(q,k),dx=gap*s,cap=Math.max(1,Math.floor((x1-x0)/dx)),m=Math.min(cap,N-n);R.push({s,dx,m,cap,y,k,n0:n});n+=m;y-=rise*s;k++}return R};
 const crowd=(N,o)=>c=>{const R=rowsOf(N,o),X=(o.x0+o.x1)/2;for(let i=R.length-1;i>=0;i--){const r=R[i];if(o.only!==undefined&&i>o.only)continue;const st=(i%2?.25:-.25)*(r.m===r.cap?1:0);
   for(let j=0;j<r.m;j++){const x=X+(j-(r.m-1)/2+st)*r.dx,P=who(o.seed*1000+r.n0+j,{flat:i>0,...(o.tops?{top:o.tops[(r.n0+j)%o.tops.length]}:{}),...(o.mood&&i===0?{mood:o.mood,side:j%2?-1:1}:{})});r.s<.2?mini(c,x,r.y,r.s,P):bust(c,x,r.y,r.s,P)}
   if(i&&o.only===undefined){c.save();c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(24,44,110,${o.haze??.07})`;c.fillRect(o.x0-80,o.yf-900,o.x1-o.x0+160,1100);c.restore()}}};
 const seat=(c,x,y,w,h,on)=>{c.fillStyle='rgba(3,6,24,.45)';c.beginPath();c.roundRect(x-w/2+2,y-h/2+4,w,h,9);c.fill();c.fillStyle=lin(c,x,y-h/2,x,y+h/2,on?[[0,'#8cc0ff'],[1,'#2f6cc4']]:[[0,'#2b4c92'],[1,'#182c62']]);c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,9);c.fill();c.strokeStyle=on?'#ffe08a':'rgba(233,192,90,.45)';c.lineWidth=on?3.4:1.4;c.stroke()};
 // the tablets at the size of a fingertip: gold ibuprofen, plain white placebo, each with its score line
 const chipP=(c,x,y,r,white)=>{c.save();c.translate(x,y);c.scale(r/20,r/20);c.fillStyle='rgba(4,8,28,.45)';c.beginPath();c.arc(2,4,20,0,7);c.fill();c.fillStyle=white?'#9aa6ba':'#a8691a';c.beginPath();c.arc(0,2,19.5,0,7);c.fill();c.fillStyle=white?lin(c,-14,-18,14,18,[[0,'#ffffff'],[1,'#d5dce8']]):lin(c,-14,-18,14,18,[[0,'#ffeeb4'],[.5,'#f3c454'],[1,'#d9992b']]);c.beginPath();c.arc(0,0,19.5,0,7);c.fill();c.fillStyle=white?lin(c,-12,-14,12,14,[[0,'#ffffff'],[1,'#e6ebf3']]):lin(c,-12,-14,12,14,[[0,'#ffe9a4'],[1,'#f0bf4e']]);c.beginPath();c.arc(0,0,15.5,0,7);c.fill();c.strokeStyle=white?'#a9b4c6':'#a3660f';c.lineWidth=1.8;c.beginPath();c.moveTo(-15,1);c.lineTo(15,1);c.stroke();if(!white)print(c,'IBU',0,-2.5,9.5,'#8a5510',800);c.restore()};
 const chip=(x,y,r=20,white=false)=>once(-r*1.3,-r*1.3,r*2.6,r*2.7,3,c=>chipP(c,0,0,r,white),{x,y,px:0,py:0});

 // =====================================================================================================
 // b1  the root-filled molar, large, its root tips sore from the first frame; the two drugs close on either side,
 //     and on "match" both come to rest on one gold level line
 // =====================================================================================================
 const t2=B.b2.t0-.26;
 {const g=pic(1,-9,t2+.6,null,wall(540,820,{seed:3})),LY=956,i1=at('b1','ibuprofen')-.05,o1=at('b1','opioid')-.08,m1=at('b1','match')-.1,r1=at('b1','root')-.06;
  const lv=S.dyn((c,t)=>{const p=E.out(clamp((t-m1+.12)/.4));if(p<=0)return;for(const[w,k,d]of[[8,'rgba(5,8,26,.45)',3],[5,'#f3cc6c',0],[1.6,'#fff3c8',-1.2]]){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(540-p*560,LY+d);c.lineTo(540+p*560,LY+d);c.stroke()}},{px:540,py:985});
  const m=slab(g,{x:540,y:980,s:1.08,seed:31,mid:g=>g.add(lv)});
  const tb=tablet(150,{x:180,y:LY-150,mark:true,res:1.5,lift:30}),cp=capsule(156,300,{x:884,y:LY-150,mark:true,res:1.5,lift:30});
  const la=S.tag('ibuprofen',{x:214,y:1030,size:60,color:'gold'}),lb=S.tag('opioid',{x:884,y:1030,size:60,color:'blue',ink:'enamel'});g.add(tb,cp,la,lb);
  // before the word they hang at different heights; then both settle on the line
  tb.set(-9,{y:LY-150-34,rot:-9});cp.set(-9,{y:LY-150-84,rot:8});tb.from(-.4,{x:'-=60'},.8,'soft');cp.from(-.3,{x:'+=60'},.85,'soft');
  tb.to(i1,{s:1.06},.14,'out').to(i1+.14,{s:1},.4,'spring');S.sfx(i1,'tap',.5);
  tb.to(m1,{y:LY-150,rot:0},.3,'in').to(m1+.3,{y:LY-162},.1,'out').to(m1+.4,{y:LY-150},.16,'in');cp.to(m1+.04,{y:LY-150,rot:0},.32,'in').to(m1+.36,{y:LY-160},.1,'out').to(m1+.46,{y:LY-150},.16,'in');S.sfx(m1+.3,'thud',.6);S.sfx(m1+.5,'tick',.5);
  cp.to(o1+.2,{s:1.06},.14,'out').to(o1+.34,{s:1},.4,'spring');S.sfx(o1+.2,'tap',.5);
  m.hot.forEach(h=>h.set(-9,{a:.7}));ache(m,-.6,.8,2);ache(m,r1,1,2);S.sfx(r1,'pop',.5);S.cam.to(.2,{s:1.03,y:-6},2.6,'sine').to(t2,{s:1,y:0},.4,'io')}

 // =====================================================================================================
 // b2  a hundred root canal patients. Fifteen were prescribed an opioid
 // =====================================================================================================
 const t3=B.b3.t0-.30;
 {const g=pic(2,t2,t3+.6,'R',wall(760,900,{seed:9})),PX=66,PY=66,X0=28,Y0=640,cell=i=>[X0+(i%10+.5)*PX,Y0+(Math.floor(i/10)+.5)*PY],P15=[3,8,14,21,27,30,46,49,52,58,64,71,77,83,96],p15=at('b2','15%')-.12,rx=at('b2','prescribed')-.1,rc=at('b2','root')-.1;
  const crew=S.group({px:0,py:0});g.add(crew);
  crew.add(once(X0-10,Y0-10,PX*10+20,PY*10+20,2.1,c=>{for(let i=0;i<100;i++){const[x,y]=cell(i);seat(c,x,y,PX-6,PY-6);c.save();c.beginPath();c.roundRect(x-PX/2+3,y-PY/2+3,PX-6,PY-6,9);c.clip();bust(c,x,y+12,.37,who(i,{flat:1}));c.restore()}},{px:0,py:0}));
  const dimr=S.dyn((c,t)=>{const a=clamp((t-p15)/.4)*.5;if(a<=0)return;c.fillStyle=`rgba(8,16,44,${a})`;c.fillRect(X0-4,Y0-4,PX*10+8,PY*10+8)},{});crew.add(dimr);
  P15.forEach((i,k)=>{const[x,y]=cell(i),q=S.group({x,y,px:0,py:0});q.add(once(-40,-40,80,80,2.6,c=>{seat(c,0,0,PX-2,PY-2,true);c.save();c.beginPath();c.roundRect(-PX/2+1,-PY/2+1,PX-2,PY-2,9);c.clip();bust(c,-7,13,.39,who(i,{flat:1}));c.restore()},{px:0,py:0}));const cc=capsule(23,46,{x:19,y:10,rot:18,res:2.6,lift:5,beads:i});q.add(cc);crew.add(q);const t=p15+.05+k*.07;q.from(t,{s:.4},.3,'back');cc.from(rx+k*.03,{y:-46,s:.4},.3,'back');if(k%3===0)S.sfx(t,'pop',.4);q.to(rx+.3+k*.03,{s:1.14},.12,'out').to(rx+.42+k*.03,{s:1},.3,'spring')});
  // the close-up rows stop at y 1306, so the handle and the source sit on plain navy
  g.add(S.dyn(c=>{fillR(c,-200,1306,1500,220,lin(c,0,1306,0,1420,[[0,'#0d1738'],[1,'#0a1230']]));fillR(c,-200,1304,1500,4,lin(c,0,1304,0,1308,[[0,BR[0]],[1,BR[3]]]))},{px:540,py:985}));
  const F=2.0,f=(x,y)=>({s:F,x:540-F*x,y:970-F*y});crew.set(-9,f(250,850)).to(t2+.5,f(300,900),1.2,'sine').to(p15-.75,{s:1,x:0,y:0},.85,'io');
  const yr=S.tag('2017',{x:872,y:676,size:48,color:'cream'}),n=say('15%',872,800,176,'yellow',{lift:12}),l1=say('prescribed',872,920,50),l2=say('an opioid',872,974,50);
  const mt=tooth({x:846,y:1150,s:.40,lift:10});g.add(yr,mt,n,l1,l2);const big=capsule(74,150,{x:972,y:1176,rot:14,res:1.6});g.add(big);
  yr.from(p15-.5,{s:.3},.35,'back');n.from(p15,{s:.3},.4,'back');S.sfx(p15,'thud',.6);mt.from(p15-.35,{x:'+=460'},.55,'soft');mt.to(rc,{s:.44},.16,'out').to(rc+.16,{s:.40},.4,'spring');for(const[q,d]of[[l1,0],[l2,.08]])q.from(rx+d,{y:'+=30',a:0},.3,'soft');fall(big,rx+.1,560,{rot:-40})}

 // =====================================================================================================
 // b3  the trial: a lower third molar lying against the second molar, then its 1,815 patients, 909 and 906
 // =====================================================================================================
 const t4=B.b4.t0-.30,g18=at('b3','1,800')-.50;
 {const a3=at('b3','2025')-.1,rz=at('b3','randomized')-.1,g=pic(3,t3,g18+.7,'R',wall(700,760,{seed:14}));
  // the back of the lower jaw: the gum and the bone climb toward the ramus behind the second molar
  const J=S.group({x:540,y:1000,px:0,py:0});g.add(J);const sig=x=>1/(1+Math.exp(-x)),gy=x=>-4-150*sig((x+45)/45),by=x=>gy(x)+62,GM=[[]],BN=[[]];
  for(let x=-760;x<=760;x+=12){GM[0].push([x,gy(x)]);BN[0].push([x,by(x)])}GM[0].push([760,480],[-760,480]);BN[0].push([760,480],[-760,480]);
  const W0={x:64,y:104,s:.68,rot:-45},a=W0.rot*Math.PI/180,rot=p=>p.map(q=>q.map(([x,y])=>[W0.x+W0.s*(x*Math.cos(a)-y*Math.sin(a)),W0.y+W0.s*(x*Math.sin(a)+y*Math.cos(a))])),M2=p=>G.tf(p,{x:-262,y:44,s:.8}),M1=p=>G.tf(p,{x:-594,y:44,s:.8});
  const k1=rot(G.offset(W3s,40))[0],k2=M2(G.offset(TOs,36))[0],k3=M1(G.offset(TOs,36))[0],inp=(B,[x,y])=>{let q=false;for(let i=0,j=B.length-1;i<B.length;j=i++){const[a,b]=B[i],[e,d]=B[j];if((b>y)!==(d>y)&&x<(e-a)*(y-b)/(d-b)+a)q=!q}return q};
  J.add(S.paper(GM,{px:0,py:0,color:'#e07880',to:'#a23c56',thick:6,lift:20,plies:0,rough:.5,res:1.2,paint:c=>{speck(c,-760,-180,1520,260,1200,3,'rgba(255,222,216,.22)',.9,2.4);M.lines(c,[GM[0].slice(0,-2).map(([x,y])=>[x,y+8])],{color:'#ffd2cc',w:7,a:.5});
    M.cut(c,BN,{color:'#f2dcb2',to:'#b98b52',lift:10,rough:.7,paint:c=>M.trabecle(c,BN,{seed:17,pitch:54,open:.96,strut:.22,deep:'#6b3a22',keep:p=>p[1]>by(p[0])+34&&!inp(k1,p)&&!inp(k2,p)&&!inp(k3,p)})});
    clip(c,BN,c=>{socket(c,M2,.8);socket(c,M1,.8);M.cut(c,rot(G.offset(W3s,17)),{color:'#fff3da',to:'#e9d3a2',lift:2,rough:.25})});
    // a thin dark follicle space round the crown, the ligament round the roots
    c.save();c.translate(W0.x,W0.y);c.rotate(a);c.scale(W0.s,W0.s);
    c.save();c.beginPath();c.rect(-400,-500,800,448);c.clip();M.hole(c,G.offset(W3s,11),{color:'#54213c',to:'#2a0f24',depth:3,rough:.3});c.restore();
    c.save();c.beginPath();c.rect(-400,-52,800,500);c.clip();M.hole(c,G.offset(W3s,6.5),{color:'#f0949a',to:'#d0637a',depth:1.6,rough:.15});c.restore();c.restore()}}));
  const wt=tooth({...W0,w3:true,kind:'vital',res:1.7});J.add(tooth({x:-594,y:44,s:.8,kind:'vital'}),tooth({x:-262,y:44,s:.8,kind:'vital'}),wt);
  const halo=S.glow({x:20,y:40,r:330,color:'#ffd98a',a:0});J.add(halo);halo.to(rz,{a:.42},.5,'out').to(rz+.9,{a:.2},.6,'sine');
  const tg=S.tag('2025 randomized trial',{x:372,y:680,size:50,color:'gold'}),ld=lead([[720,824],[640,900],[566,946]],rz+.3),tw=S.tag('impacted wisdom tooth',{x:748,y:792,size:44,color:'cream'});g.add(tg,ld,tw);tg.from(a3+.1,{y:'-=120',a:0},.4,'back');S.sfx(a3+.15,'tap',.5);tw.from(rz+.1,{s:.3},.35,'back');S.sfx(rz+.1,'pop',.4);
  wt.to(rz,{rot:-42},.2,'out').to(rz+.2,{rot:-45},.5,'spring');J.to(t3+.5,{s:1.04},3,'sine')}
 {const g=pic(4,g18,t4+.6,'U',wall(540,760,{seed:21,col:['#142552','#182e64','#1c3776','#214089']})),w3=at('b3','wisdom')-.08,a3=at('b3','acetaminophen')-.1,e3=at('b3','either')-.05,i3=at('b3','ibuprofen')-.1,h3=at('b3','hydrocodone')-.1,o3=at('b3','opioid')-.1,n3=at('b3','no')-.1;
  g.add(S.dyn(c=>{c.fillStyle=lin(c,0,516,0,527,[[0,BR[0]],[1,BR[3]]]);c.fillRect(-200,516,1500,10)}));
  // the front row large, the rest of each group behind it in rows that shrink with distance: exactly 909 and 906
  const GEO=k=>({x0:k?552:14,x1:k?1066:528,yf:1322,s0:1.16,q:.88,gap:73,rise:34,seed:31+k}),TINT=[['#f4c04c','#e3a236','#d08c2c','#f0b53e'],['#6ea8f5','#4a86dd','#2f64b8','#8cbcf8']];
  const A=[909,906].map((N,k)=>{const n=S.group({px:0,py:0}),o=GEO(k),mk=(tops,ex={})=>once(o.x0-60,900,o.x1-o.x0+120,530,1.6,crowd(N,{...o,tops,...ex}),{px:0,py:0}),a=mk(null),b=mk(TINT[k]),p=mk(TINT[k],{only:0,mood:'pain'});n.add(a,b,p);b.set(-9,{a:0});p.set(-9,{a:0});n.tint=t=>b.to(t,{a:1},.45,'sine');n.hurt=t=>p.to(t,{a:1},.25,'out');g.add(n);return n});
  const nn=say('1,815',300,742,190,'yellow',{lift:12}),lb=say('wisdom tooth patients',300,868,48),wt=tooth({x:880,y:772,s:.44,w3:true,kind:'vital',lift:16});g.add(nn,lb,wt);
  nn.from(at('b3','1,800')-.1,{s:.4,a:0},.4,'back');S.sfx(at('b3','1,800')-.1,'thud',.7);lb.from(w3,{y:'+=30',a:0},.35,'soft');wt.to(w3,{s:.5},.16,'out').to(w3+.16,{s:.44},.45,'spring');S.sfx(w3,'slide',.5);
  const out=a3-.14;for(const q of[nn,lb,wt])q.exit(out,{y:'-=330',a:0},.28,'in');
  // the two groups and what each one took
  const bar=S.paper(G.rrect(-4,-350,8,700,4),{x:540,y:980,px:0,py:0,color:BR[1],to:BR[3],lift:8,thick:3,plies:0,rough:.2});g.add(bar);bar.from(a3,{sy:.02},.4,'out');
  [[150,0],[690,0]].forEach(([x,d],k)=>{const q=caplet(80,164,{x,y:714,res:1.8}),l=say('acetaminophen',x+(k?4:6),838,36);g.add(q,l);fall(q,a3+.05+k*.1,420,{rot:-30});l.from(a3+.25+k*.1,{y:'-=20',a:0},.25,'out');S.sfx(a3+.2+k*.1,'thud',.4)});
  const plus=[296,836].map(x=>say('+',x,714,84,'yellow'));g.add(...plus);plus.forEach((q,k)=>q.from(e3+k*.05,{s:.1},.3,'back'));
  const tb=tablet(80,{x:428,y:714,mark:true,res:1.8}),cp=capsule(82,166,{x:960,y:714,mark:true,res:1.8}),l1=say('ibuprofen',428,838,36,'yellow'),l2=say('hydrocodone',956,838,36,'#a9d0ff');g.add(tb,cp,l1,l2);
  const nA=say('909',271,926,92),nB=say('906',809,926,92);g.add(nA,nB);nA.from(e3+.1,{s:.3,a:0},.35,'back');nB.from(e3+.22,{s:.3,a:0},.35,'back');S.sfx(e3+.15,'tick',.5);
  fall(tb,i3,420,{rot:-80});l1.from(i3+.16,{a:0,y:'-=20'},.25,'out');A[0].tint(i3+.1);S.sfx(i3+.2,'thud',.5);fall(cp,h3,420,{rot:40});l2.from(h3+.16,{a:0,y:'-=20'},.25,'out');A[1].tint(h3+.1);S.sfx(h3+.2,'thud',.5);
  cp.to(o3,{s:1.1},.15,'out').to(o3+.15,{s:1},.4,'spring');
  // the same sore jaw in both front rows, then the verdict
  A[0].hurt(o3+.1);A[1].hurt(o3+.22);S.sfx(o3+.15,'pop',.4);
  const nb=card(540,1092,470,176,{color:'#fbf4e2',to:'#e2d3ac',paint:c=>{print(c,'No better',0,8,78,'#1d3a78',800);print(c,'for pain',0,60,46,'#1d3a78',600)}});g.add(nb);nb.from(n3,{s:.3,rot:-10},.4,'back');S.sfx(n3,'thud',.7)}

 // =====================================================================================================
 // b4 a  thinner: the same people at one scale. 1,815 wisdom tooth patients beside the 347 of the 2026 review;
 //        the 2020 review's 11 trials stand beside them as an empty outline, because their patients are not counted here
 // =====================================================================================================
 const w4=at('b4','two')-.34;
 {const g=pic(5,t4,w4+.6,'R',wall(790,820,{seed:33})),rc=at('b4','root')-.05,e4=at('b4','evidence')-.1,n4=at('b4','thinner')-.12;
  const GE=(x0,x1,seed)=>({x0,x1,yf:1326,s0:.33,q:.988,gap:57,rise:30,seed,haze:.022,tops:['#8d9fcb','#6a7db0','#a9b6d8','#7f93c4','#55689c']}),ga=GE(22,518,51),gb=GE(566,798,52),top=o=>{const R=rowsOf(o.N,o),r=R[R.length-1];return r.y-100*r.s};
  ga.N=1815;gb.N=347;const a=once(0,560,540,860,2,crowd(1815,ga),{px:0,py:0}),b=once(546,700,270,720,2,crowd(347,gb),{px:0,py:0}),yb=top(gb)-8;g.add(a,b);
  g.add(S.paper(G.rrect(-4,-350,8,700,4),{x:542,y:980,px:0,py:0,color:BR[1],to:BR[3],lift:8,thick:3,plies:0,rough:.2}));
  // the empty place of the 2020 review
  const emp=S.dyn(c=>{c.fillStyle='rgba(10,20,56,.5)';c.beginPath();c.roundRect(820,960,232,376,16);c.fill();c.setLineDash([14,10]);c.lineWidth=4;c.strokeStyle='#e9c05a';c.beginPath();c.roundRect(820,960,232,376,16);c.stroke();c.setLineDash([])},{px:540,py:985});g.add(emp);
  const wt=tooth({x:98,y:748,s:.33,w3:true,kind:'vital',lift:10}),n1=card(352,728,352,196,{lift:18,paint:c=>{print(c,'1,815',0,2,92,'#fff3d2',800);print(c,'wisdom tooth',0,44,34,'#dbe8ff',600);print(c,'patients',0,78,34,'#dbe8ff',600)}});g.add(wt,n1);
  const m=tooth({x:806,y:742,s:.33,lift:10}),h1=say('2026 review',682,884,38,'yellow'),h2=say('5 trials',682,928,38),nb=say('347',682,1010,96,'cream',{lift:12}),l2=say('patients',682,1066,36),k1=say('2020 review',936,884,38,'yellow'),k2=say('11 trials',936,928,38);g.add(m,h1,h2,nb,l2,k1,k2);
  m.to(rc,{s:.37},.16,'out').to(rc+.16,{s:.33},.4,'spring');nb.from(B.b4.t0+.3,{s:.3,a:0},.4,'back');nb.to(n4,{s:1.16},.14,'out').to(n4+.14,{s:1},.4,'spring');S.sfx(n4,'thud',.6);l2.from(B.b4.t0+.44,{y:'+=20',a:0},.3,'soft');a.to(n4,{a:.82},.5,'sine');
  for(const[q,d]of[[emp,.0],[k1,.05],[k2,.12]])q.from(n4+.5+d,{a:0},.3,'out')}

 // =====================================================================================================
 // b4 b, b5  the two reviews. Each trial is a small group of its own patients, split two and two;
 //            below them one patient on the drug and one on placebo
 // =====================================================================================================
 const t6=B.b6.t0-.32;
 {const g=pic(6,w4,t6+.6,'R',wall(540,1000,{seed:41,col:['#142552','#182e64','#1c3776','#214089']})),m4=at('b4','meta')-.1,f4=at('b4','favor')-.1,i4=at('b4','ibuprofen')-.1,p4=at('b4','placebo')-.12,o5=at('b5','opioids')-.12,u5=at('b5','one')-.1,c5=at('b5','no')-.1,h5=at('b5','other')-.16,r5=at('b5','tramadol')-.10,g5=at('b5','helped')-.10;
  const WHO=[[{skin:'#dba877',hair:'#5b3a26',style:'short',top:'#4f6fb4',fw:1.04,side:-1},{skin:'#f3cfae',hair:'#8a4a2a',style:'bun',top:'#8fa6d6',fw:.94,side:1,glasses:true}],[{skin:'#6e4730',hair:'#1d181c',style:'curly',top:'#3f5a9a',fw:1,side:-1},{skin:'#c98f62',hair:'#dfe2ea',style:'bald',top:'#a3b6dc',fw:1.08,side:1}]];
  let ci=0;[[274,'2020',11,[6,5]],[806,'2026',5,[3,2]]].forEach(([X,yr,nt,lay],k)=>{const P=S.group({x:X,y:0,px:0,py:985});g.add(P);P.add(card(0,978,512,704,{lift:18,res:1.2}));
   P.add(S.paper(G.rrect(-238,644,476,66,14),{px:0,py:0,color:'#f3cc6c',to:'#b87f28',lift:8,thick:4,plies:0,rough:.3,res:1.5,paint:c=>print(c,yr+' review',0,693,46,'#14264f',800)}));
   const num=say(String(nt),-74,770,98,'yellow',{lift:10}),tr=say('trials',52,778,48);P.add(num,tr);num.from(m4-.1+k*.12,{s:.3,a:0},.35,'back');tr.from(m4+k*.12,{a:0,x:'-=20'},.3,'out');S.sfx(m4-.1+k*.12,'thud',.5);
   // one tile for every trial: four of its patients, two on the drug and two on placebo, a thin gold line between
   lay.forEach((n,r)=>{for(let j=0;j<n;j++){const id=ci++,q=once(-39,-39,78,80,2.6,c=>{c.fillStyle='rgba(3,6,24,.45)';c.beginPath();c.roundRect(-35,-33,72,72,10);c.fill();c.fillStyle=lin(c,0,-36,0,36,[[0,'#3a63b4'],[1,'#1c3572']]);c.beginPath();c.roundRect(-36,-36,72,72,10);c.fill();c.save();c.clip();
       [[-18,-9],[18,-9],[-18,26],[18,26]].forEach(([x,y],u)=>bust(c,x,y,.21,who(id*4+u+500,{flat:1,top:u%2?'#9fb0d4':'#e3a236'})));c.restore();c.strokeStyle='rgba(233,192,90,.6)';c.lineWidth=1.4;c.beginPath();c.roundRect(-36,-36,72,72,10);c.stroke();c.strokeStyle='#f3cc6c';c.lineWidth=2.2;c.beginPath();c.moveTo(0,-34);c.lineTo(0,34);c.stroke()},{x:(j-(n-1)/2)*79,y:862+r*80,px:0,py:0});
     P.add(q);q.from(w4+.5+(r*6+j)*.05+k*.1,{s:.2,a:0},.3,'back')}});S.sfx(w4+.55+k*.1,'tick',.4);
   // what each patient took, printed from the start
   P.add(S.paper(G.rrect(-244,982,488,60,12),{px:0,py:0,color:'#1b3676',to:'#101f4a',lift:8,thick:3,plies:0,rough:.3,res:1.4,paint:c=>{c.strokeStyle='#e9c05a';c.lineWidth=3;c.beginPath();c.moveTo(0,990);c.lineTo(0,1034);c.stroke()}}));
   const tb=chip(-214,1012,20),wh=chip(30,1012,20,true),cp=capsule(22,46,{x:-214,y:1012,rot:90,res:3,lift:5}),l1=say('NSAID',-124,1012,40,'yellow'),l2=say('placebo',138,1012,40),l3=say(k?'tramadol':'opioid',-110,1012,40,'#a9d0ff');P.add(tb,wh,cp,l1,l2,l3);
   hop(tb,i4-.3+k*.1,26);hop(wh,p4-.1+k*.08,26);S.sfx(i4-.3,'tap',.4);S.sfx(p4-.1,'tap',.4);
   const mk=(P0,x,m)=>once(x-118,1038,236,226,2.2,c=>{c.beginPath();c.rect(x-118,1038,236,224);c.clip();bust(c,x,1170,1.12,{...P0,mood:m})},{px:0,py:0}),D=WHO[k][0],dP=mk(D,-124,'pain'),dE=mk(D,-124,'eased'),pl=mk(WHO[k][1],124,'pain');P.add(dP,dE,pl);dE.set(-9,{a:0});
   const ease=t=>{dE.to(t,{a:1},.22,'sine');dP.to(t+.1,{a:0},.2,'sine')},hurt=t=>{dP.to(t,{a:1},.15,'sine');dE.to(t+.08,{a:0},.2,'sine')};
   const ls=S.tag('less pain',{x:-110,y:1292,size:44,color:'gold'});P.add(ls);ls.from(p4+.2+k*.08,{s:.3},.35,'back');ease(p4+.15+k*.08);
   // b5: the capsule takes the tablet's place, and the pain is back until the review speaks
   const s0=o5+k*.12;cp.set(-9,{a:0});tb.exit(s0-.1,{a:0,s:.3},.2,'in');l1.exit(s0-.1,{a:0},.2);ls.exit(s0-.1,{s:.2,a:0},.2,'in');cp.to(s0+.05,{a:1},.15);cp.from(s0+.05,{s:.3},.3,'back');l3.from(s0+.15,{a:0,y:'+=14'},.25,'out');hurt(s0+.1);S.sfx(s0+.2,'tap',.5);
   const veil=S.dyn((c,t)=>{const a=k?clamp((t-u5)/.4)*(1-clamp((t-h5)/.35)):clamp((t-h5)/.4);if(a<=0)return;c.fillStyle=`rgba(8,14,40,${a*.52})`;c.beginPath();c.roundRect(-256,626,512,704,20);c.fill()});
   if(!k){const nb=S.tag('no clear benefit',{x:0,y:1290,size:50,color:'cream'});P.add(nb);nb.from(c5,{s:.3},.38,'back');S.sfx(c5,'pop',.6);P.to(u5,{s:1.02},.3,'out').to(h5,{s:1},.3,'io')}
   else{const lp=S.tag('less pain',{x:-120,y:1290,size:44,color:'gold'}),hr=S.tag('at 12 hours',{x:126,y:1290,size:38,color:'cream'});P.add(lp,hr);lp.from(g5,{s:.3},.38,'back');hr.from(g5+.22,{s:.3},.34,'back');ease(g5-.05);cp.to(r5,{s:1.3},.15,'out').to(r5+.15,{s:1},.4,'spring');S.sfx(g5,'pop',.6);P.to(h5,{s:1.02},.3,'out')}
   P.add(veil)})}

 // =====================================================================================================
 // b6  three sites in one jaw: a fresh socket, a toothache, a root-filled molar. The guideline speaks about two of them
 // =====================================================================================================
 const t7=B.b7.t0-.30,SX=[182,540,898],TY=1070,TS6=.72;
 {const g=pic(7,t6,t7+.6,'U',wall(560,800,{seed:52}));
  g.add(S.dyn(c=>{c.fillStyle=lin(c,0,516,0,527,[[0,BR[0]],[1,BR[3]]]);c.fillRect(-200,516,1500,10)}));
  const c6=S.group({px:540,py:985});g.add(c6);
  const box=x=>1/(1+Math.pow((x-SX[0])/72,8)),crest=x=>{let y=1070;for(const X of SX)y+=22*Math.exp(-Math.pow((x-X)/92,2));return y},gumY=(x,k=0)=>{let y=994;for(const X of SX)y+=36*Math.exp(-Math.pow((x-X)/86,2));return y+k+104*box(x)};
  const inT=i=>p=>p.map(q=>q.map(([x,y])=>[SX[i]+x*TS6,TY+y*TS6])),gl=[];for(let x=-190;x<=1270;x+=7)gl.push([x,gumY(x)]);const gs=[[[-190,1460],...gl,[1270,1460]]],top=[[[-190,1460],...gl.map(([x,y])=>[x,Math.min(y,crest(x))]),[1270,1460]]];
  c6.add(plate(930,1440,c=>{ // gingiva behind, bone in front of it, sockets cut into the bone; the gum is open over the fresh socket
    M.cut(c,gs,{color:'#e07880',to:'#a23c56',lift:12,rough:.3,paint:c=>{speck(c,-200,960,1500,150,900,3,'rgba(255,222,216,.26)',.9,2.4);M.lines(c,[gl.map(([x,y])=>[x,y+7])],{color:'#ffd2cc',w:6,a:.5})}});
    const b=[[-200,1460]];for(let x=-200;x<=1300;x+=14)b.push([x,crest(x)]);b.push([1300,1460]);
    M.cut(c,[b],{color:'#f2dcb2',to:'#b98b52',lift:10,rough:.7,paint:c=>{const far=([x,y])=>y>crest(x)+30&&SX.every(X=>{const dx=Math.abs(x-X),dy=y-TY;return dx>134||dy>262||(dx<20&&dy>96)});M.trabecle(c,[b],{seed:23,pitch:50,open:.96,keep:far,deep:'#6b3a22',strut:.22})}});
    clip(c,[b],c=>{for(const i of[1,2])socket(c,inT(i),TS6);
     // the empty socket: its hard wall, the dark space, and one smooth clot with a hollow top
     const f=inT(0),x=SX[0];M.cut(c,f(G.offset(TOs,13)),{color:'#fff3da',to:'#e9d3a2',lift:2,rough:.25});M.hole(c,f(G.offset(TOs,5)),{color:'#6e1424',to:'#2e0812',depth:9,rough:.4});
     c.save();c.beginPath();c.moveTo(x-140,TY+34);c.quadraticCurveTo(x,TY+66,x+140,TY+34);c.lineTo(x+140,1440);c.lineTo(x-140,1440);c.closePath();c.clip();
     M.cut(c,f(G.offset(TOs,1)),{color:'#b52234',to:'#5e0c1c',lift:1,rough:.3,paint:c=>{c.fillStyle=lin(c,x-110,0,x+110,0,[[0,'rgba(255,190,180,.28)'],[.35,'rgba(255,190,180,0)'],[1,'rgba(30,0,10,.3)']]);c.fillRect(x-130,TY,260,300);
       M.lines(c,[[[x-104,TY+60],[x-40,TY+74],[x+30,TY+70],[x+104,TY+56]],[[x-100,TY+84],[x-30,TY+96],[x+100,TY+82]]],{color:'#f4b9ae',w:3.6,a:.4})}});c.restore()})
   },{x0:-190,x1:1270,shape:top,shadow:undefined,lift:16}));
  const bad=tooth({x:SX[1],y:TY,s:TS6,kind:'caries',res:1.9}),rf=tooth({x:SX[2],y:TY,s:TS6,res:1.9});c6.add(bad,rf);
  const g1=S.glow({x:SX[1]-44,y:TY-124,r:120,color:'#ff3a2a',a:0});c6.add(g1);
  const g4=at('b6','2024')-.06,a4=at('b6','guideline')-.1,n6=at('b6','nonopioids')-.12,f6=at('b6','first')-.1,tD=at('b6',"doesn't")-.08,tRc=at('b6','root')-.14;
  // the guideline, wired in gold to the two sites it covers; the third stands apart
  const w1=lead([[182,726],[182,902]],a4+.05,{dot:false}),w2=lead([[540,726],[540,776]],a4+.15,{dot:false}),p1=lead([[182,968],[182,1128]],a4+.5),p2=lead([[484,838],[452,892]],a4+.6);c6.add(w1,w2);
  const board=card(361,676,650,104,{color:'#f7dc90',to:'#c98f34',paint:c=>print(c,'2024 ADA guideline',0,21,62,'#14264f',800)});c6.add(board);board.from(g4+.12,{x:'-=760'},.5,'soft');S.sfx(g4+.15,'slide',.6);
  const lb=[['extraction',182,936,'blue'],['toothache',540,808,'blue'],['root canal',898,808,'cream']].map(([s,x,y,k])=>S.tag(s,{x,y,size:44,color:k,...(k==='blue'?{ink:'enamel'}:{})}));c6.add(p1,p2,...lb);
  lb[0].from(a4+.3,{y:'-=50',s:.3},.35,'back');lb[1].from(a4+.42,{y:'-=50',s:.3},.35,'back');lb[2].from(a4+.6,{s:.3,a:0},.35,'back');S.sfx(a4+.35,'tap',.5);g1.to(a4+.5,{a:.5},.4,'out').to(a4+1.2,{a:.28},.6,'sine');
  // nonopioids first: ibuprofen and acetaminophen, on a tab that hangs from the guideline
  const tab=S.group({x:216,y:786,px:0,py:-60});tab.add(card(0,0,360,104,{lift:12}),tablet(38,{x:-124,y:0,mark:true,res:2,lift:8}),caplet(40,84,{x:-44,y:0,res:2,lift:8}));const st=S.tag('first',{x:76,y:0,size:44,color:'gold'});tab.add(st);c6.add(tab);
  tab.from(n6,{sy:.05,a:0},.35,'back');S.sfx(n6+.1,'thud',.5);st.from(f6,{s:.2},.35,'back');S.sfx(f6,'pop',.5);
  const nc=S.paper(G.rrect(-150,-42,300,84,16),{x:898,y:714,px:0,py:0,color:'#e2503f',to:'#8f1f30',thick:6,lift:18,plies:0,rough:.4,res:1.6,paint:c=>{c.strokeStyle='rgba(255,226,190,.85)';c.lineWidth=2.6;c.beginPath();c.roundRect(-140,-32,280,64,10);c.stroke();print(c,'not covered',0,16,48,'#fff6e2')}});c6.add(nc);nc.from(tD,{s:.2,rot:-14},.4,'back');S.sfx(tD,'pop',.7);
  lb[2].to(tRc,{s:1.14},.14,'out').to(tRc+.14,{s:1},.4,'spring');S.sfx(tRc,'tap',.5);const hot=[-107,119].map(d=>S.glow({x:SX[2]+d*TS6,y:TY+334*TS6,r:110,color:'#ff3a26',a:0}));c6.add(...hot);hot.forEach(h=>h.to(tD+.3,{a:.8},.4,'out').to(tRc,{a:1},.3,'out').to(tRc+.5,{a:.6},.4,'sine'));
  c6.to(tD,{s:1.03,x:-14},1.2,'io')}

 // =====================================================================================================
 // b7  a patient of that trial: the emergency tooth, opened and cleaned but not yet filled, still sore on ibuprofen.
 //     Then the patient takes the first seat among all 49 on ibuprofen alone, and 20 of them take the backup opioid
 // =====================================================================================================
 const T7=at('b7','in')-.2,t8=B.b8.t0-.30;
 {const g=pic(8,t7,t8+.6,'R',wall(330,900,{seed:61})),i7=at('b7','ibuprofen')-.05,a7=at('b7','always')-.1,e7=at('b7','enough')-.12,ab=at('b7','four')-.10,em=at('b7','emergency')-.1,k7=at('b7','took')-.1;
  const BX=378,BY=640,PT=96,cell=i=>[BX+(i%7+.5)*PT,BY+(Math.floor(i/7)+.5)*(PT+1)],PICK=[0,3,6,8,11,12,16,19,21,24,26,29,32,34,37,38,41,43,45,47];
  const ME=who(200,{skin:'#dba877',hair:'#5b3a26',style:'short',top:'#4c78c4',fw:1,glasses:false,side:1}),face=i=>i?who(i+200,{flat:1}):{...ME,flat:1};
  const blk=S.group({px:0,py:0});g.add(blk);const m=slab(blk,{x:800,y:940,s:1.15,x0:330,x1:1270,seed:12,kind:'open',widen:1});
  const et=S.tag('emergency root canal',{x:796,y:660,size:40,color:'cream'});blk.add(et);et.from(t7+.55,{s:.3},.35,'back');
  const pt=S.group({x:266,y:1160,px:0,py:0}),mkp=q=>once(-262,-352,566,646,1.5,c=>bust(c,0,0,3.2,{...ME,mood:q}),{px:0,py:0}),pE=mkp('eased'),pP=mkp('pain');pt.add(pE,pP);pP.set(-9,{a:0});g.add(pt);
  const tb=tablet(44,{x:104,y:1298,mark:true,res:2}),l=S.tag('ibuprofen',{x:296,y:1298,size:44,color:'gold'});g.add(tb,l);fall(tb,i7+.1,460,{rot:-60});S.sfx(i7+.3,'thud',.5);l.from(i7+.35,{s:.3},.3,'back');
  m.hot.forEach(h=>h.set(-9,{a:.5}));ache(m,a7,1,1);pP.to(e7,{a:1},.14,'out');pE.set(e7+.2,{a:0});pt.to(e7,{rot:3.5},.2,'out').to(e7+.2,{rot:0},.4,'spring');S.sfx(e7,'pop',.6);
  // the tooth leaves, the patient shrinks into the first seat as the other 48 arrive
  blk.exit(T7,{x:'+=1000'},.4,'in');tb.exit(T7,{a:0,s:.3},.22,'in');l.exit(T7,{a:0,s:.5},.2,'in');const[c0x,c0y]=cell(0);pt.to(T7+.05,{x:c0x-9,y:c0y+14,s:.6/3.2},.95,'io');pP.to(T7+.92,{a:0},.14);S.sfx(T7,'whoosh',.6);
  const G2=S.group({px:0,py:0});g.add(G2);G2.from(T7+.02,{x:'+=1100'},.52,'soft');
  G2.add(once(BX-8,BY-8,PT*7+16,PT*7+24,1.8,c=>{for(let i=0;i<49;i++){const[x,y]=cell(i);seat(c,x,y,PT-8,PT-8);c.save();c.beginPath();c.roundRect(x-PT/2+4,y-PT/2+4,PT-8,PT-8,9);c.clip();bust(c,x-9,y+14,.6,face(i));c.restore()}},{px:0,py:0}));
  // what each of them started on
  for(let i=0;i<49;i++)if(!PICK.includes(i)){const[x,y]=cell(i);G2.add(chip(x+25,y+22))}
  const r=rng(77);PICK.map((i,n)=>[r(),i]).sort((a,b)=>a[0]-b[0]).forEach(([,i],n)=>{const[x,y]=cell(i),t=ab+.05+n*.085,c1=chip(x+25,y+22),q=S.group({x,y,px:0,py:0});G2.add(c1);c1.hide(t+.1);q.add(once(-54,-54,108,108,2,c=>{seat(c,0,0,PT-4,PT-4,true);c.save();c.beginPath();c.roundRect(-PT/2+2,-PT/2+2,PT-4,PT-4,9);c.clip();bust(c,-10,15,.63,face(i));c.restore()},{px:0,py:0}),capsule(30,60,{x:27,y:14,rot:16,res:2.2,lift:6,beads:i+2}));G2.add(q);q.from(t,{s:.5},.3,'back');if(n%2===0)S.sfx(t,'pop',.4);q.to(k7+(x-BX)/680*.25,{s:1.12},.12,'out').to(k7+.12+(x-BX)/680*.25,{s:1},.3,'spring')});
  const n=say('41%',196,724,158,'yellow',{lift:12}),n2=say('20 of 49',196,850,72),l0=say('emergency\npatients',196,948,46,'cream'),big=tablet(50,{x:76,y:1096,mark:true,res:2}),bl=say('on ibuprofen\nalone',248,1096,36,'yellow'),cp=capsule(56,114,{x:76,y:1240,rot:14,res:2}),cl=say('took the\nbackup opioid',254,1240,36,'#a9d0ff');g.add(n,n2,l0,big,bl,cp,cl);
  big.from(T7+.5,{s:.3},.35,'back');bl.from(T7+.6,{a:0,y:'+=20'},.3,'soft');n.from(ab,{s:.3,a:0},.4,'back');S.sfx(ab,'thud',.6);n2.from(ab+.25,{s:.4,a:0},.35,'back');l0.from(em,{a:0,y:'+=24'},.3,'soft');fall(cp,k7,520,{rot:-30});cl.from(k7+.2,{a:0,y:'+=20'},.3,'soft')}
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
 const STs=G.svg(ST),LUM=G.offset(STs,-8);
 const stm=org(0,0,S.paper(ST,{...pp,color:'#f7b29c',to:'#c0606a',lift:15,thick:5,rough:.5,res:2.4,paint:c=>{ // cut open: the wall in section, the lining thrown into long folds
   M.hole(c,LUM,{color:'#d46a76',to:'#93344c',depth:7,rough:.4,paint:c=>{for(let j=0;j<5;j++){const w=j%2?1:-1,p=[[606+22*j,1010+j*2],[622+22*j+6*w,1034],[632+20*j,1058],[624+18*j-5*w,1080],[600+17*j,1104],[586+15*j,1122]];M.cut(c,G.strip(p,[7,5]),{color:'#f6a898',to:'#d87882',lift:2,rough:.3})}}})}}));
 // the ulcer: a ragged notch punched into the wall at the lesser curve, pale raised edge, a small vessel in its floor
 const ulc=S.paper(G.blob(612,1056,11,17,{seed:6,amp:.22,lobes:6}),{...pp,px:612,py:1056,color:'#ffe9da',to:'#eab8a6',lift:3,thick:1.5,rough:.9,res:3.4,paint:c=>{M.hole(c,G.blob(613,1056,6.5,12,{seed:9,amp:.34,lobes:7}),{color:'#8a2232',to:'#450a18',depth:3.5,rough:1.2});c.lineCap='round';c.strokeStyle='#e0283a';c.lineWidth=2.4;c.beginPath();c.moveTo(611,1050);c.lineTo(614,1059);c.stroke()}});
 // bleeding: a thin dark trickle from that vessel, down the wall into the pool
 const brn=S.paper(G.strip([[613,1060],[611,1076],[614,1090],[618,1102]],[3.6,5.2]),{...pp,px:613,py:1060,color:'#b8182c',to:'#6d0a1c',edge:'#4c0714',lift:2,thick:1,rough:.2,res:3.4});
 stm.add(ulc,brn);piv(stm,636,1062,1.14,-6);
 // the swallowed tablet, small, seen half from the edge
 const pl=tablet(24,{x:552,y:548,mark:true,res:3,lift:6});c8.add(pl);
 // the gastric pool in front of it: the tablet lies half sunk
 const stf=S.group({px:0,py:0});c8.add(stf);stf.add(once(560,1090,170,48,3.2,c=>{c.save();trace(c,LUM);c.clip();c.beginPath();c.moveTo(590,1098);c.lineTo(720,1098);c.lineTo(720,1150);c.lineTo(566,1150);c.closePath();c.clip();c.fillStyle=lin(c,0,1098,0,1128,[[0,'rgba(104,84,96,.78)'],[1,'rgba(52,36,58,.95)']]);c.fillRect(540,1090,220,60);c.strokeStyle='rgba(255,214,204,.6)';c.lineWidth=1.6;c.beginPath();c.moveTo(594,1099.4);c.lineTo(704,1099.4);c.stroke();c.restore()},{px:0,py:0}));
 const bpo=S.paper(G.blob(626,1107,27,6.5,{seed:3,amp:.2}),{...pp,px:618,py:1104,color:'#b8182c',to:'#6d0a1c',edge:'#4c0714',lift:1,thick:1,rough:.4,res:3.2});stf.add(bpo);piv(stf,636,1062,1.14,-6);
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
 const wmb=org(540,1262,S.paper(WB,{...pp,color:'#e8839a',to:'#9c3a68',lift:20,thick:7,rough:.7,res:1.8,paint:c=>{M.plies(c,WB,{n:2,step:8,color:'#ee94a6',to:'#f8b8bc',lift:5});M.hole(c,G.offset(G.smooth([[0,-76],[52,-62],[74,-10],[58,42],[22,74],[-22,74],[-58,42],[-74,-10],[-52,-62]],true),0),{color:'#7c2450',to:'#3c0f34',depth:12,rough:.6,paint:c=>{c.fillStyle=rad(c,-8,-14,6,92,[[0,'rgba(255,206,150,.75)'],[1,'rgba(255,170,130,0)']]);c.fillRect(-100,-100,200,220);
    M.cut(c,G.blob(-44,-42,30,17,{seed:3,amp:.12}),{color:'#c23a54',to:'#7c1636',lift:4,rough:1});M.lines(c,[G.smooth([[-34,-34],[-12,-42],[2,-20],[-6,0],[8,10]],false)[0]],{color:'#f3c0b0',w:6,emboss:.6});
    const sk='#ffd2b0',sd='#d98a78';M.cut(c,G.smooth([[24,-22],[44,0],[42,34],[16,56],[-16,50],[-26,28],[-12,16],[6,20],[14,6],[8,-10]],true),{color:sk,to:sd,lift:6,rough:.4});M.cut(c,G.blob(8,-34,29,27,{seed:2,amp:.04}),{color:'#ffdcc0',to:sd,lift:7,rough:.3});M.cut(c,G.strip(G.smooth([[24,4],[2,2],[-8,-10]],false)[0],[13,9]),{color:sk,to:sd,lift:4,rough:.3});M.cut(c,G.strip(G.smooth([[20,44],[-8,30],[-34,22],[-26,6]],false)[0],[17,10]),{color:sk,to:sd,lift:4,rough:.3});M.lines(c,[[[-7,-32],[-2,-30],[3,-32]],[[-17,-24],[-14,-20]]],{color:'#8c4238',w:2.4});M.cut(c,G.ellipse(18,-30,5,7),{color:'#ffd9bc',to:sd,lift:1,rough:.2})}})}}));
 const WBe=G.tf(G.svg(WB),{s:.36}),arm=d=>S.paper(G.strip([[d*22,-28],[d*46,-40],[d*64,-30],[d*68,-16]],[9,6]),{...pp,color:'#f0a0a8',to:'#b85a78',lift:6,thick:2,rough:.3,res:2.6}),ov=d=>S.paper(G.ellipse(d*68,-8,11,8,24),{...pp,color:'#f6d2bc',to:'#d49a8a',lift:7,thick:2,rough:.4,res:2.6});
 const wE=org(540,1296,arm(-1),arm(1),ov(-1),ov(1),S.paper(WBe,{...pp,color:'#e8839a',to:'#9c3a68',lift:12,thick:4,rough:.5,res:2.6,paint:c=>{M.plies(c,WBe,{n:1,step:5,color:'#ee94a6',to:'#f8b8bc',lift:3});M.hole(c,G.rrect(-2,-20,4,34,2),{color:'#7c2450',to:'#3c0f34',depth:2,rough:.2})}}));
 // cream tags with a leader, like the labels of an anatomical print
 const tag8=(x,y,str,tx,ty,t,col='#b8283c')=>{const w=measure(str,37,700)+40,side=tx>x?1:-1,ax=x+side*w/2;const ln=S.dyn((c,T)=>{const p=E.out(clamp((T-t-.1)/.32));if(p<=0)return;const dn=Math.abs(tx-x)<w/2;if(dn){for(const[w0,k,o]of[[8,'rgba(16,4,20,.45)',2.4],[4.4,'#ffe3a0',0]]){c.strokeStyle=k;c.lineWidth=w0;c.lineCap='round';c.beginPath();c.moveTo(tx+o,y+26+o);c.lineTo(tx+o,lerp(y+26,ty,p)+o);c.stroke()}}const mx=ax+side*Math.min(40,Math.abs(tx-ax)*.4),L1=Math.abs(mx-ax),L2=Math.hypot(tx-mx,ty-y),q=dn?0:p*(L1+L2);for(const[w0,k,o]of[[8,'rgba(16,4,20,.45)',2.4],[4.4,'#ffe3a0',0]]){c.strokeStyle=k;c.lineWidth=w0;c.lineCap=c.lineJoin='round';if(dn)break;c.beginPath();c.moveTo(ax+o,y+o);const a=Math.min(1,q/L1);c.lineTo(ax+side*L1*a+o,y+o);if(q>L1){const b=(q-L1)/L2;c.lineTo(mx+(tx-mx)*b+o,y+(ty-y)*b+o)}c.stroke()}if(p>.9){c.fillStyle='rgba(16,4,20,.5)';c.beginPath();c.arc(tx+2,ty+2.6,10,0,7);c.fill();c.fillStyle='#ffe3a0';c.beginPath();c.arc(tx,ty,9,0,7);c.fill();c.fillStyle=col;c.beginPath();c.arc(tx,ty,5,0,7);c.fill()}},P8);
  const n=8,h=58,W=w/2,H=h/2,sh=`M${-W+n} ${-H} L${W-n} ${-H} C${W-n} ${-H+n*.7} ${W-n*.7} ${-H+n} ${W} ${-H+n} L${W} ${H-n} C${W-n*.7} ${H-n} ${W-n} ${H-n*.7} ${W-n} ${H} L${-W+n} ${H} C${-W+n} ${H-n*.7} ${-W+n*.7} ${H-n} ${-W} ${H-n} L${-W} ${-H+n} C${-W+n*.7} ${-H+n} ${-W+n} ${-H+n*.7} ${-W+n} ${-H}Z`;
  const g=S.group({x,y,px:0,py:0});g.add(S.paper(sh,{px:0,py:0,color:'#fffaf0',to:'#efe2c2',edge:'#a8863f',lit:.6,thick:4,lift:16,plies:0,rough:.4,res:1.7,paint:c=>{c.strokeStyle='#b0822e';c.lineWidth=2;c.strokeRect(-W+9,-H+9,w-18,h-18);print(c,str,0,13,37,'#4a1420')}}));c8.add(ln,g);g.from(t,{s:.3,x:'+='+(-side*40)},.34,'back');S.sfx(t,'pop',.45);return g};
 {const a8=at('b8','aspirin')-.12,u8=at('b8','ulcers')-.12,b8=at('b8','bleeding')-.1,h8=at('b8','heart')-.12,k8=at('b8','kidney')-.12,v8=at('b8','blood')-.12,p8=at('b8','pregnancy')-.16,f8=at('b8','safe')-.32,q8=at('b8','either')-.1;
  const lit=(g,t,x,y,r,col='#ff8a5a')=>{for(const m of g.sheets)m.to(t,{shade:0},.25,'out');const b0=g.b0||1;g.to(t,{s:b0*1.09},.16,'out').to(t+.16,{s:b0},.45,'spring');const h=S.glow({x,y,r,color:col,a:0});c8.add(h);h.to(t,{a:.62},.2,'out').to(t+.6,{a:.22},.7,'sine')};
  // the tablet is swallowed and comes to rest in the stomach
  pl.show(f8);pl.to(f8,{x:558,y:830,rot:120},.52,q=>q*(.55+.45*q)).to(f8+.52,{x:578,y:950,rot:200},.18,'lin').to(f8+.70,{x:646,y:1101,rot:344,sy:.5},.32,'out').to(f8+1.02,{y:1095},.1,'out').to(f8+1.12,{y:1101},.14,'in');S.sfx(f8+.9,'drop',.7);
  stm.sheets.forEach(m=>m.to(f8+.95,{shade:.08},.3,'out'));
  tag8(188,746,'aspirin reaction',430,862,a8);lit(lung,a8,540,870,230,'#ffb0a0');
  tag8(922,1006,'ulcer',605,1055,u8);ulc.from(u8,{s:.2},.35,'back');lit(stm,u8,660,1070,130);
  tag8(910,1086,'bleeding',622,1112,b8+.25);brn.from(b8,{sy:.05},.3,'in');bpo.from(b8+.24,{s:.05},.7,'out');for(let k=0;k<4;k++)brn.to(b8+.6+k*.8,{sx:1.5},.12,'out').to(b8+.72+k*.8,{sx:1},.3,'sine');S.sfx(b8+.1,'drop',.5);S.sfx(b8+.4,'drop',.35);
  const gb=S.glow({x:622,y:1100,r:110,color:'#ff3340',a:0});c8.add(gb);gb.to(b8+.06,{a:.45},.2,'out').to(b8+.6,{a:.16},.7,'sine');
  tag8(872,836,'heart disease',616,890,h8);lit(hrt,h8,568,920,150,'#ff5a4a');for(let k=0;k<4;k++)hrt.to(h8+.72+k*.8,{s:1.08},.12,'out').to(h8+.84+k*.8,{s:1},.3,'sine');
  tag8(178,1176,'kidney disease',424,1150,k8);lit(kid,k8,540,1150,190,'#ffb05a');
  vesL.set(-9,{m:0}).to(v8,{m:1},.8,'out');tag8(176,962,'blood thinner',262,1052,v8,'#c22f3e');S.sfx(v8,'slide',.5);
  wmb.from(p8,{y:1302,s:.36},.55,'back');wE.exit(p8+.04,{a:0,s:.6},.2);for(const m of wmb.sheets)m.to(p8,{shade:0},.3,'out');const gw=S.glow({x:540,y:1262,r:190,color:'#ffd09a',a:0});c8.add(gw);gw.to(p8+.1,{a:.55},.3,'out').to(p8+.6,{a:.25},.5,'sine');tag8(888,1250,'pregnancy',618,1250,p8+.06);
  // the body rises out of the foil
  s8.cut(t8-.02,{s:1});s8.L.forEach((g,i)=>g.from(t8+i*.03,{x:'+=1240'},.55,'soft'));S.sfx(t8,'whoosh',.8);s8.move(q8,{s:1.035,y:4},a8-q8+.4,'sine')}

 // =====================================================================================================
 // b9  the order of choice, as the things themselves on three ledges beside the tooth: nearest the ibuprofen tablet,
 //     behind it the acetaminophen caplet, furthest back the opioid capsule shut in its amber bottle
 // =====================================================================================================
 {const g=pic(30,t9,0,'R',wall(700,900,{seed:83})),i9=at('b9','ibuprofen')-.1,s9=at('b9','safe')-.1,a9=at('b9','acetaminophen')-.12,n9=at('b9',"isn't")-.1,o9=at('b9','opioid')-.12,r9=at('b9','reserve')-.12;
  const m=slab(g,{x:214,y:950,s:1.0,x1:436,seed:31,wavy:true});m.hot.forEach(h=>h.set(-9,{a:.7}).to(i9+.3,{a:.1},1.3,'sine'));
  const shelf=(y,sh)=>{const n=S.paper(G.rrect(486,y,700,24,5),{px:0,py:0,color:'#3260b6',to:'#152a5c',lift:16,thick:5,plies:0,rough:.25,res:1.3,paint:c=>fillR(c,480,y,720,5,lin(c,0,y,0,y+5,[[0,BR[0]],[1,BR[2]]]))});n.set(-9,{shade:sh});return n};g.add(shelf(886,.2),shelf(1100,.1),shelf(1316,0));
  // the bottle: amber, child-proof cap, one capsule seen through the side
  const bot=S.group({x:928,y:886,s:1.05,px:0,py:0});bot.add(once(-104,-256,208,262,2.2,c=>{c.fillStyle='rgba(4,8,28,.4)';c.beginPath();c.roundRect(-72,-170,164,172,18);c.fill();
    M.cut(c,G.rrect(-56,-198,112,30,6),{color:'#d98a2c',to:'#8f4c10',lift:2,rough:.2});
    M.cut(c,G.rrect(-80,-176,160,176,18),{color:'#f2a640',to:'#a65612',lift:4,rough:.25,paint:c=>{c.save();c.translate(2,-128);c.rotate(-1.25);c.fillStyle='#e9f1fb';c.beginPath();c.roundRect(-19,-42,38,84,19);c.fill();c.fillStyle='#4f8fe6';c.beginPath();c.roundRect(-20,-43,40,44,[20,20,3,3]);c.fill();c.restore();
      c.fillStyle='rgba(236,146,40,.5)';c.fillRect(-80,-176,160,176);c.fillStyle=lin(c,-80,0,80,0,[[0,'rgba(255,236,190,.55)'],[.16,'rgba(255,236,190,.08)'],[.7,'rgba(120,50,0,0)'],[1,'rgba(90,36,0,.45)']]);c.fillRect(-80,-176,160,176);c.fillStyle='rgba(255,246,220,.5)';c.beginPath();c.roundRect(-66,-164,9,70,4.5);c.fill();
      M.cut(c,G.rrect(-64,-84,128,62,6),{color:'#ffffff',to:'#dfe6f0',lift:1.5,rough:.2,paint:c=>{print(c,'Rx',-34,-40,34,'#1d3a78',800);c.fillStyle='#9fb0cc';for(const[x,y,w]of[[0,-62,50],[0,-50,40],[0,-38,46]])c.fillRect(x,y,w,5)}})}});
    M.cut(c,G.rrect(-68,-246,136,54,9),{color:'#ffffff',to:'#c9d3e2',lift:4,rough:.2,paint:c=>{for(let x=-60;x<64;x+=11){c.fillStyle='rgba(90,110,150,.28)';c.fillRect(x,-236,3.4,40);c.fillStyle='rgba(255,255,255,.8)';c.fillRect(x+3.4,-236,2,40)}}})},{px:0,py:0}));
  const tb=tablet(112,{x:920,y:1204,mark:true,res:1.7,lift:20}),cp=caplet(98,200,{x:928,y:1000,res:1.8,lift:18});g.add(bot,cp,tb);
  const nm=(s,x,y,z)=>say(s,x,y,z,'cream'),N1=nm('Ibuprofen',644,1166,70),N2=nm('Acetaminophen',662,962,50),N3=nm('Opioid',656,740,64),T1=S.tag('if safe',{x:716,y:1252,size:46,color:'gold'}),T2=S.tag('if not',{x:776,y:1040,size:46,color:'gold'}),T3=S.tag('in reserve',{x:704,y:822,size:46,color:'steel'});g.add(N1,N2,N3,T1,T2,T3);
  bot.set(-9,{a:.55});hop(tb,i9,36);N1.from(i9,{a:0,x:'-=30'},.3,'out');S.sfx(i9+.2,'thud',.5);T1.from(s9,{s:.2},.32,'back');S.sfx(s9,'pop',.4);
  fall(cp,a9,420,{rot:-20});N2.from(a9+.1,{a:0,x:'-=30'},.3,'out');S.sfx(a9+.2,'thud',.5);T2.from(n9,{s:.2},.32,'back');S.sfx(n9,'pop',.4);
  bot.to(o9,{a:1},.25,'out');hop(bot,o9,22);N3.from(o9,{a:0,x:'-=30'},.3,'out');S.sfx(o9+.2,'tap',.5);T3.from(r9,{s:.2},.32,'back');S.sfx(r9,'pop',.4)}
};
