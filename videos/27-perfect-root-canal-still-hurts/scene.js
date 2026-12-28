// Perfect root canal, still hurts. A surveyor's map room of the jaw: a brass compass whose red needle points at the source of the pain.
const M=require('../kit2/material.js');
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,createCanvas})=>{
 const B=S.B,A=(b,w,n=0,l=.1)=>S.at(b,w,n)-l,RAD=Math.PI/180,TAU=Math.PI*2,P=c=>PAL[c]||c;
 const flat={lift:0,thick:0,rim:0,shadow:0,plies:0,rich:false};
 S.world('house',{gx:930,gy:400});S.opts.backdrop=[1,1,3];S.opts.frame=false;

 // ================= tools =================
 const pol=(x,y,deg,r)=>[x+Math.sin(deg*RAD)*r,y-Math.cos(deg*RAD)*r]; // compass angles: 0 up, 90 right
 const trace=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const open=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))};
 const sm=(p,closed=true)=>G.smooth(p,closed)[0];
 const rad=(c,x,y,r0,r1,st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);for(const[o,k]of st)g.addColorStop(o,k);return g};
 const lin=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);for(const[o,k]of st)g.addColorStop(o,k);return g};
 const wash=(c,g,box=[-400,-400,2200,2400])=>{c.fillStyle=g;c.fillRect(...box)};
 // signed distance to outlines (negative inside)
 const sdf=polys=>{const sg=[];for(const p of polys)for(let i=0;i<p.length;i++)sg.push([...p[i],...p[(i+1)%p.length]]);return(x,y)=>{let d=1e18,q=false;for(const[a,b,e,f]of sg){const u=e-a,v=f-b,L=u*u+v*v||1e-9,t=clamp(((x-a)*u+(y-b)*v)/L),X=a+u*t-x,Y=b+v*t-y;d=Math.min(d,X*X+Y*Y);if((b>y)!==(f>y)&&x<u*(y-b)/v+a)q=!q}return(q?-1:1)*Math.sqrt(d)}};
 // closed outlines of the region f < lv (marching squares)
 const field=(f,[x0,y0,x1,y1],st=12)=>{const nx=Math.ceil((x1-x0)/st),ny=Math.ceil((y1-y0)/st),v=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)v.push(f(x0+i*st,y0+j*st));return lv=>{const at=(i,j)=>i<=0||j<=0||i>=nx||j>=ny?1e3:v[j*(nx+1)+i]-lv,nxt=new Map(),pt=new Map(),ed=(i,j,h)=>{const k=(j*(nx+2)+i)*2+h;if(!pt.has(k)){const a=at(i,j),b=h?at(i,j+1):at(i+1,j),t=clamp(a/(a-b),.02,.98);pt.set(k,h?[x0+i*st,y0+(j+t)*st]:[x0+(i+t)*st,y0+j*st])}return k};
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=at(i,j)<0,b=at(i+1,j)<0,d=at(i+1,j+1)<0,e=at(i,j+1)<0,k=a|b<<1|d<<2|e<<3;if(!k||k===15)continue;const T=[i,j,0],R=[i+1,j,1],Q=[i,j+1,0],L=[i,j,1],s={1:[[L,T]],2:[[T,R]],3:[[L,R]],4:[[R,Q]],5:[[L,T],[R,Q]],6:[[T,Q]],7:[[L,Q]],8:[[Q,L]],9:[[Q,T]],10:[[T,R],[Q,L]],11:[[Q,R]],12:[[R,L]],13:[[R,T]],14:[[T,L]]}[k];for(const[p,q]of s)nxt.set(ed(...p),ed(...q))}
   const out=[];while(nxt.size){const s=nxt.keys().next().value;let k=s;const p=[];while(nxt.has(k)){p.push(pt.get(k));const n=nxt.get(k);nxt.delete(k);k=n}if(p.length>7)out.push(p)}
   return out.map(p=>{for(let r=0;r<2;r++)p=p.map((q,i)=>{const a=p[(i-1+p.length)%p.length],b=p[(i+1)%p.length];return[(a[0]+2*q[0]+b[0])/4,(a[1]+2*q[1]+b[1])/4]});return p})}};
 // rounded cells of spongy bone; keep(p) decides where they may be
 const cells=(x0,y0,w,h,g,seed,{jit=.85,strut=12,ax=1,keep}={})=>{const r=rng(seed),nx=Math.ceil(w/g)+1,ny=Math.ceil(h/(g*ax))+1,Q=[],out=[];for(let j=-1;j<=ny;j++)for(let i=-1;i<=nx;i++)Q.push([x0+(i+.5+(r()-.5)*jit+(j&1?.3:0))*g,y0+(j+.5+(r()-.5)*jit)*g*ax]);
  for(const p of Q){const st=strut*(.7+r()*.7);if(keep&&!keep(p))continue;let q=[[p[0]-2*g,p[1]-2*g],[p[0]+2*g,p[1]-2*g],[p[0]+2*g,p[1]+2*g],[p[0]-2*g,p[1]+2*g]];for(const o of Q){const dx=o[0]-p[0],dy=o[1]-p[1],d=Math.hypot(dx,dy);if(!d||d>3.2*g)continue;const ux=dx/d,uy=dy/d,lim=d/2-st/2,f=v=>(v[0]-p[0])*ux+(v[1]-p[1])*uy-lim,n=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],fa=f(a),fb=f(b);if(fa<=0)n.push(a);if(fa*fb<0){const t=fa/(fa-fb);n.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}q=n;if(q.length<3)break}
   if(q.length<3)continue;for(let k=0;k<3;k++)q=q.flatMap((a,i)=>{const b=q[(i+1)%q.length];return[[lerp(a[0],b[0],.25),lerp(a[1],b[1],.25)],[lerp(a[0],b[0],.75),lerp(a[1],b[1],.75)]]});out.push({p,q})}return out};
 const shrink=(q,p,k)=>q.map(([x,y])=>[p[0]+(x-p[0])*k,p[1]+(y-p[1])*k]);
 // spongy bone: windows cut in the sheet, a second sheet with smaller windows below
 const sponge=(c,list,{a='#b3733c',b='#6a3820',d='#2f1610',depth=7,k=.6}={})=>{for(const{p,q}of list)M.hole(c,[q],{color:a,to:mix(a,b,.45),depth,rough:.6,tex:.35,lip:'rgba(255,240,205,.55)'});for(const{p,q}of list){const m=shrink(q,[p[0]+3,p[1]+4],k),X=Math.max(...m.map(v=>v[0]))-Math.min(...m.map(v=>v[0]));if(X>12)M.hole(c,[m],{color:b,to:d,depth:depth*.8,rough:.5,tex:.3,lip:'rgba(236,184,120,.5)'})}};
 // a soft, out of focus node (foreground shapes, mist, glows): drawn once, blurred once
 const soft=(draw,[x,y,w,h],px,o={})=>{let b;const r=o.res||.4;return S.dyn(c=>{if(!b){const a=createCanvas(Math.ceil(w*r),Math.ceil(h*r)),q=a.getContext('2d');q.scale(r,r);q.translate(-x,-y);draw(q);b=createCanvas(a.width,a.height);const z=b.getContext('2d');z.filter=`blur(${px*r}px)`;z.drawImage(a,0,0)}if(o.blend)c.globalCompositeOperation=o.blend;c.drawImage(b,x,y,w,h);c.globalCompositeOperation='source-over'},o)};
 const hexA=(h,a)=>{h=P(h);return `rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`};
 // the same, but blurred only a little and kept at a higher resolution
 const soft2=(draw,box,px,o={})=>soft(draw,box,px,{res:.8,...o});
 // light laid over whatever is drawn, in the shape of something: a(t) = strength
 const heat=(shape,g,a,o={})=>S.dyn((c,t)=>{const k=a(t);if(k<=.01)return;c.save();c.globalAlpha*=k;c.globalCompositeOperation=o.blend||'screen';if(shape){trace(c,shape);c.clip('evenodd')}c.fillStyle=g(c,t);c.fillRect(-300,-300,2000,2400);c.restore()},o);
 // red rings that leave a sore spot, each a thin paper hoop with its own shadow
 const pain=(x,y,ts,{r0=30,r1=170,d=1,col='#ff5a48',w=9,n=2,end=1e9,sy=1}={},o={})=>S.dyn((c,t)=>{if(t>end)return;for(const u of ts)for(let k=0;k<n;k++){const p=(t-u-k*.2)/d;if(p<=0||p>=1)continue;const r=lerp(r0,r1,E.out(p)),a=Math.pow(1-p,1.3),W=w*(1-p*.65);c.save();c.translate(x,y);c.scale(1,sy);for(const[dx,cl,ww]of[[5,`rgba(10,3,10,${a*.5})`,W+2],[0,col,W],[-1.5,`rgba(255,214,196,${a*.7})`,W*.28]]){c.globalAlpha=cl===col?a*.95:1;c.strokeStyle=cl;c.lineWidth=ww;c.beginPath();c.arc(dx*.5,dx,r,0,7);c.stroke()}c.restore()}},o);
 const pulse=(t,ts,up=.12,dn=.6)=>{let v=0;for(const u of ts){const p=t-u;if(p>0)v=Math.max(v,p<up?p/up:Math.exp(-(p-up)/dn*2.2))}return v};
 const big=(txt,x,y,t0,t1,o={})=>{const n=S.text(txt,{size:170,color:'yellow',to:'#e0982c',ls:-.04,lift:16,thick:6,x,y,order:60,...o});n.from(t0,{s:.4,a:0,rot:-8},.5,'back').sfx(t0,'thud',.7);if(t1!==undefined)n.exit(t1,{a:0,y:'-=40'},.25);return n};
 const label=(txt,x,y,t0,t1,o={})=>{const n=S.text(txt,{size:40,color:'enamel',weight:700,ls:-.01,lift:6,x,y,order:61,...o});n.from(t0,{y:'+=24',a:0},.35,'soft');if(t1!==undefined)n.exit(t1,{a:0,y:'-=20'},.22);return n};
 // turned brass: a conic sheen in a ring
 const BR=[[0,'#6f4210'],[.07,'#c98a2a'],[.13,'#fff0bb'],[.18,'#e9b552'],[.3,'#8f5a1c'],[.4,'#d79a35'],[.47,'#ffe59a'],[.54,'#c4862a'],[.66,'#6b3f10'],[.75,'#dca23e'],[.81,'#fff6d2'],[.87,'#d2932f'],[1,'#6f4210']];
 const brass=(c,x,y,r0,r1,{ph=0,a=1,dark=0}={})=>{c.save();c.globalAlpha*=a;const g=c.createConicGradient(ph*RAD,x,y);for(const[o,k]of BR)g.addColorStop(o,dark?mix(k,'#2a1608',dark):k);c.fillStyle=g;c.beginPath();c.arc(x,y,r1,0,TAU);if(r0>0)c.arc(x,y,r0,0,TAU,true);c.fill();c.restore()};
 const hoop=(c,x,y,r,w,col,a=1)=>{c.save();c.globalAlpha*=a;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();c.restore()};

 // ================= the compass: turned brass, enamel dial, one long red needle (0 up, 90 right, 180 down) =================
 const rosePt=(c,a,L,w,r0,A,Bc,lift=2)=>{const T=pol(0,0,a,L),l=pol(0,0,a-90,w),r=pol(0,0,a+90,w),o=[0,0],b=pol(0,0,a,r0);M.cut(c,[[o,[l[0]+b[0],l[1]+b[1]],T]],{color:A,lift,rough:0,rim:.5,tex:.3});M.cut(c,[[o,T,[r[0]+b[0],r[1]+b[1]]]],{color:Bc,lift,rough:0,rim:.5,tex:.3})};
 const dialPaint=(R,o={})=>c=>{const k=R/200;
  // guilloche waves, then the chart maker's railroad scale
  for(let r=R*.16;r<R*.66;r+=5.2*k){c.strokeStyle='rgba(120,78,30,.16)';c.lineWidth=.9*k;c.beginPath();for(let i=0;i<=240;i++){const a=i/240*TAU,q=r+2.2*k*Math.sin(28*a+r*.35/k);i?c.lineTo(Math.cos(a)*q,Math.sin(a)*q):c.moveTo(q,0)}c.stroke()}
  for(let i=0;i<72;i++){c.fillStyle=i%2?'#1c2c50':'#f8f0da';c.beginPath();c.arc(0,0,R*.765,(i*5-90)*RAD,(i*5-85)*RAD);c.arc(0,0,R*.725,(i*5-85)*RAD,(i*5-90)*RAD,true);c.fill()}
  hoop(c,0,0,R*.768,1.6*k,'#1c2c50');hoop(c,0,0,R*.722,1.6*k,'#1c2c50');hoop(c,0,0,R*.60,1.2*k,'#a2743a',.8);hoop(c,0,0,R*.585,.8*k,'#a2743a',.7);
  for(let i=0;i<72;i++){const m=i%18===0?0:i%6===0?1:i%2===0?2:3,a=i*5,l=[.10,.085,.05,.03][m],w=[0,3,1.8,1.2][m]*k;if(!m)continue;c.strokeStyle='#1c2c50';c.lineWidth=w;c.beginPath();c.moveTo(...pol(0,0,a,R*.712));c.lineTo(...pol(0,0,a,R*(.712-l)));c.stroke()}
  for(const a of[0,90,180,270]){const t=pol(0,0,a,R*.62),u=pol(0,0,a-4.6,R*.71),v=pol(0,0,a+4.6,R*.71);M.cut(c,[[t,u,v]],{color:'#a8352f',lift:1.5*k,rough:0,rim:.5})}
  // the rose, five heights
  for(let a=11.25;a<360;a+=22.5)rosePt(c,a,R*.33,R*.030,R*.09,'#c9a56a','#8c6432',1.2*k);
  for(let a=22.5;a<360;a+=45)rosePt(c,a,R*.43,R*.045,R*.10,'#f0cf83','#b07a2c',1.8*k);
  for(let a=45;a<360;a+=90)rosePt(c,a,R*.50,R*.062,R*.11,'#7ea2da','#2a4c8c',2.4*k);
  for(let a=0;a<360;a+=90)rosePt(c,a,R*.58,R*.078,R*.12,'#3c63ab','#152544',3*k)};
 const compass=(R,o={})=>{const k=R/200,g=S.group({...o,rot:0}),res=o.res||1.3,len=o.len??1.3,ring=(a,b)=>G.add(G.ellipse(0,0,a,a,180),G.ellipse(0,0,b,b,180)),op=o.open,IN=op?.775:0;
  // bow and swivel on top
  if(o.bow!==false){const bw=S.group({rot:o.bow||0});g.add(bw);bw.add(S.paper(G.add(G.ellipse(0,-R*1.2,R*.2,R*.2,64),G.ellipse(0,-R*1.2,R*.135,R*.135,64)),{color:'#c98a2a',lift:16,thick:6*k,plies:0,rough:.4,rich:false,res,paint:c=>{c.save();c.translate(0,-R*1.2);brass(c,0,0,R*.12,R*.21,{ph:30});c.restore();hoop(c,0,-R*1.2,R*.168,1.6*k,'rgba(255,246,210,.8)')}}),
   S.paper(G.rrect(-R*.1,-R*1.09,R*.2,R*.16,8*k),{color:'#b97a22',lift:8,thick:5*k,plies:0,rough:.3,rich:false,res,paint:c=>{M.foil(c,-R*.12,-R*1.1,R*.24,R*.2,{a:.8,angle:0});for(let i=0;i<4;i++)M.lines(c,[[[-R*.09,-R*1.06+i*8*k],[R*.09,-R*1.06+i*8*k]]],{color:'#5c350c',w:1.8*k,a:.7})}}))}
  const kn=[];for(let i=0;i<720;i++){const a=i*.5,q=R*(1+(i%6<3?.0:-.014));kn.push(pol(0,0,a,q))}
  g.add(S.paper(op?G.add([kn],G.ellipse(0,0,R*IN,R*IN,180)):[kn],{color:'#a86d20',lift:30,thick:11*k,edge:'#2c1608',plies:0,rough:0,rich:false,res,tex:.35,paint:c=>{brass(c,0,0,0,R*1.03,{ph:-62});
   for(let i=0;i<120;i++){const a=i*3+.7;c.strokeStyle='rgba(58,30,6,.55)';c.lineWidth=1.7*k;c.beginPath();c.moveTo(...pol(0,0,a,R*.955));c.lineTo(...pol(0,0,a,R*1.01));c.stroke()}
   M.cut(c,ring(R*.95,R*.5),{color:'#d9a03a',lift:5*k,rough:0,rim:1.2,tex:.25,paint:q=>brass(q,0,0,R*.4,R,{ph:-20})});
   for(let i=0;i<120;i++){const a=i*3,m=i%10===0;c.strokeStyle=m?'rgba(60,28,6,.95)':'rgba(70,36,8,.6)';c.lineWidth=(m?3:1.5)*k;c.beginPath();c.moveTo(...pol(0,0,a,R*(m?.858:.885)));c.lineTo(...pol(0,0,a,R*.935));c.stroke()}
   hoop(c,0,0,R*.938,1.3*k,'rgba(70,36,8,.7)');hoop(c,0,0,R*.845,1.6*k,'rgba(70,36,8,.75)');hoop(c,0,0,R*.849,1.1*k,'rgba(255,244,200,.8)');
   if(op){M.cut(c,ring(R*.845,R*.5),{color:'#f6ecd2',to:'#dcc79c',lift:-0,rough:0,rim:1,tex:.4});for(let i=0;i<72;i++){c.fillStyle=i%2?'#16264a':'#f8f0da';c.beginPath();c.arc(0,0,R*.838,(i*5-90)*RAD,(i*5-85)*RAD);c.arc(0,0,R*.806,(i*5-85)*RAD,(i*5-90)*RAD,true);c.fill()}hoop(c,0,0,R*.806,1.5*k,'#16264a');for(const a of[0,90,180,270])M.cut(c,[[pol(0,0,a,R*.775),pol(0,0,a-4,R*.838),pol(0,0,a+4,R*.838)]],{color:'#c23a33',lift:1.5*k,rough:0,rim:.5});return}
   M.cut(c,ring(R*.838,R*.5),{color:'#a8691c',lift:3*k,rough:0,rim:1,tex:.2,paint:q=>brass(q,0,0,R*.4,R*.85,{ph:80,dark:.22})});
   M.hole(c,G.ellipse(0,0,R*.795,R*.795,180),{color:'#fbf3de',to:'#d8c193',depth:13*k,rough:0,tex:.4,lip:'rgba(255,238,190,.9)',paint:q=>{wash(q,rad(q,-R*.25,-R*.3,0,R*1.1,[[0,'rgba(255,255,248,.75)'],[.5,'rgba(255,246,220,0)'],[1,'rgba(120,76,30,.42)']]));dialPaint(R)(q)}})}}));
  g.glass=S.dyn(c=>{const q=R*.78;c.save();if(op)c.globalAlpha*=.8;c.beginPath();c.arc(0,0,q,0,TAU);c.clip();c.fillStyle=lin(c,-q,-q,q*.5,q*.5,[[0,'rgba(226,240,255,.30)'],[.36,'rgba(226,240,255,.10)'],[.37,'rgba(226,240,255,0)'],[.7,'rgba(226,240,255,0)'],[1,'rgba(226,240,255,.10)']]);c.fillRect(-q,-q,2*q,2*q);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=3*k;c.lineCap='round';c.beginPath();c.arc(0,0,q*.94,Math.PI*1.08,Math.PI*1.36);c.stroke();c.globalAlpha*=.6;c.beginPath();c.arc(0,0,q*.94,Math.PI*.12,Math.PI*.3);c.stroke();c.restore()});g.add(g.glass);
  const n=S.group({rot:o.rot||0}),L=R*len,T=R*.74,W=(o.wide||1)*R,tail=`M0 ${T} L${W*.078} ${R*.2} L${W*.05} 0 L${-W*.05} 0 L${-W*.078} ${R*.2}Z`,head=`M0 ${-L} L${W*.092} ${-R*.2} L${W*.05} 0 L${-W*.05} 0 L${-W*.092} ${-R*.2}Z`;
  n.add(S.paper(tail,{color:'#b9c7da',to:'#7f93b2',lift:14,thick:3*k,plies:0,rough:.3,rich:false,res:res*1.2,px:0,py:0,paint:c=>{c.fillStyle='rgba(18,30,60,.42)';c.beginPath();c.moveTo(0,T+4);c.lineTo(R*.1,R*.2);c.lineTo(R*.06,-9);c.lineTo(0,-9);c.fill();M.lines(c,[[[0,R*.1],[0,T*.94]]],{color:'rgba(255,255,255,.8)',w:1.4*k})}}),
   S.paper(head,{color:'#f4493f',to:'#e23a34',lift:17,thick:4*k,edge:'#5a0c12',plies:0,rough:.3,rich:false,res:res*1.2,px:0,py:0,tex:.3,paint:c=>{c.fillStyle='rgba(110,6,18,.50)';c.beginPath();c.moveTo(0,-L-6);c.lineTo(R*.11,-R*.2);c.lineTo(R*.06,9);c.lineTo(0,9);c.fill();M.lines(c,[[[0,-R*.14],[0,-L*.96]]],{color:'rgba(255,206,190,.95)',w:1.7*k});for(let i=0;i<3;i++)M.lines(c,[[[-R*.07+i*R*.008,-R*(.3+i*.06)],[0,-R*(.24+i*.06)],[R*.07-i*R*.008,-R*(.3+i*.06)]]],{color:'rgba(255,220,190,.55)',w:1.5*k})}}));
  g.needle=n;g.add(n);
  g.add(S.paper(G.ellipse(0,0,R*.115,R*.115,64),{color:'#d9a03a',lift:9,thick:5*k,plies:0,rough:0,rich:false,res:res*1.3,paint:c=>{brass(c,0,0,0,R*.13,{ph:-30});hoop(c,0,0,R*.083,1.5*k,'rgba(80,42,8,.8)');M.cut(c,G.ellipse(0,0,R*.058,R*.058,48),{color:'#e0382f',to:'#7a0d1c',lift:2*k,rough:0,rim:0});c.fillStyle='rgba(255,236,226,.95)';c.beginPath();c.ellipse(-R*.018,-R*.022,R*.017,R*.011,-.7,0,7);c.fill()}}));
  g.point=(t,r,d=1,e='spring')=>{n.to(t,{rot:r},d,e);return g};return g};

 // ================= the treated tooth: gold crown, neat orange fillings =================
 const MOL=G.svg(D.lowerMolar),CRO=G.svg(D.lowerMolarCrown),PUL=G.svg(D.lowerMolarPulp);
 const LEAF=(x0,y0,x1,y1,w,bend=0)=>{const L=[],R=[],dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l;for(let i=0;i<=14;i++){const u=i/14,h=w/2*Math.pow(Math.sin(Math.PI*Math.min(1,.18+u*.82)),.9),b=bend*Math.sin(Math.PI*u),x=lerp(x0,x1,u)+nx*b,y=lerp(y0,y1,u)+ny*b;L.push([x+nx*h,y+ny*h]);R.push([x-nx*h,y-ny*h])}return[[...L,...R.reverse()]]};
 const goldPaint=c=>{c.save();trace(c,CRO);c.clip();goldIn(c);c.restore()};
 const goldIn=c=>{ // polished metal: light and dark reflections that follow the form, a groove below each fissure
  wash(c,lin(c,-190,-310,170,-40,[[0,'#ffe9a6'],[.16,'#f0bd50'],[.45,'#c98727'],[.75,'#87500f'],[1,'#b97a22']]));
  const lay=createCanvas(880,640),l=lay.getContext('2d');l.scale(2,2);l.translate(220,330);
  [[-9,-2,-2,'#dba03a','#a8691d'],[-20,-4,-4,'#ecb84c','#b97a26'],[-34,-7,-7,'#f7cf6c','#c98d31'],[-52,-11,-11,'#ffdf8d','#dca545'],[-74,-16,-16,'#ffedb4','#ecbd62']].forEach(([d,x,y,a,b2])=>M.cut(l,G.tf(G.offset(CRO,d),{x,y}),{color:a,to:b2,lift:2.4,rim:.8,rough:.35,tex:.18}));
  l.globalCompositeOperation='destination-in';l.fillStyle=lin(l,0,-196,0,-104,[[0,'#000'],[1,'rgba(0,0,0,0)']]);l.fillRect(-220,-330,440,320);c.drawImage(lay,-220,-330,440,320);
  for(const[x0,y0,x1,y1,w,b2]of[[-54,-274,-30,-128,17,-8],[74,-268,46,-134,15,8]]){M.cut(c,LEAF(x0,y0,x1,y1,w,b2),{color:'#8f5614',to:'#6b3c0a',lift:0,rim:0,rough:.3,tex:.2});M.cut(c,LEAF(x0+w*.52,y0+6,x1+w*.36,y1+2,4.4,b2),{color:'#fff6cf',lift:0,rim:0,rough:.2,tex:0})}
  M.lines(c,[[[-120,-214],[-96,-248],[-66,-240]],[[-8,-250],[14,-262],[44,-240]],[[96,-232],[124,-252],[152,-228]]],{color:'#a86a1e',w:4,a:.5,taper:1});
  c.save();c.globalCompositeOperation='screen';for(const[x,y,w,h,a,r]of[[-132,-206,20,54,.95,-.12],[-104,-216,5.5,46,.75,-.12],[-10,-214,15,40,.8,.05],[106,-206,14,40,.65,.18]]){c.save();c.translate(x,y);c.rotate(r);c.globalAlpha=a;c.scale(w,h);c.fillStyle=rad(c,0,0,0,1,[[0,'rgba(255,255,240,1)'],[.55,'rgba(255,250,214,.9)'],[1,'rgba(255,240,180,0)']]);c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()}c.restore();
  c.save();c.globalCompositeOperation='multiply';c.fillStyle=lin(c,0,-160,0,-40,[[0,'rgba(120,64,14,0)'],[.5,'rgba(104,54,16,.62)'],[.74,'rgba(170,110,44,.2)'],[1,'rgba(70,34,10,.75)']]);c.fillRect(-220,-330,440,300);c.fillStyle=lin(c,60,0,200,0,[[0,'rgba(90,46,10,0)'],[1,'rgba(74,36,8,.6)']]);c.fillRect(40,-330,180,300);c.restore();
  const m=G.offset(CRO,-7)[0].filter(q=>q[1]>-78).sort((p,q)=>p[0]-q[0]).filter(q=>Math.abs(q[0])<112);M.lines(c,[m],{color:'#ffeeb2',w:3.4,a:.85});M.lines(c,[m.map(([x,y])=>[x,y+7])],{color:'#4f290a',w:6,a:.75})};
 const goldCrown=(o={})=>S.paper(D.lowerMolarCrown,{color:'#e2a83c',to:'#a9691c',lift:12,thick:5,plies:0,rough:.4,rich:false,res:1.8,tex:.25,px:0,py:-50,paint:goldPaint,...o});
 // gutta-percha: the two canals from their mouths to just short of the root ends
 const GPF=[[[-101,2],[-72,2],[-86,90],[-96,190],[-101,290],[-106,304],[-111,290],[-113,190],[-111,90]],[[101,2],[72,2],[92,90],[106,190],[113,288],[118,302],[122,288],[121,190],[114,90]]].map(q=>sm(q));
 // the tooth alone, with its crown
 const treated=(x,y,s,o={})=>{const g=S.group({x,y,s,z:o.z||0,order:o.order}),t=K.tooth(S,{x:0,y:0,s:1,pulp:'orange'});g.tooth=t;g.crown=goldCrown({res:o.res||1.8});g.fill=S.paper(GPF,{color:'#ff9a4d',to:'#e8692a',lift:3,thick:1.5,edge:'#8c3510',plies:0,rough:.2,rich:false,res:o.res||1.8,tex:.25,px:0,py:0,paint:c=>{c.fillStyle='rgba(255,226,180,.55)';for(const q of GPF){c.save();c.translate(-3.2,0);c.beginPath();const b=G.offset([q],-4.4)[0];b.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.fill();c.restore()}const L=[];for(let y=-20;y<300;y+=13)L.push([[-130,y],[130,y+2]]);M.lines(c,L,{color:'#b84c16',w:1.2,a:.3})}});g.add(t,g.fill,g.crown);return g};

 // ================= muscle: fascicles strung from an origin line to an insertion line =================
 const along=(L,t)=>{let a=0;const d=L.map((p,i)=>i?(a+=Math.hypot(p[0]-L[i-1][0],p[1]-L[i-1][1])):0),s=t*a;let i=1;while(i<L.length-1&&d[i]<s)i++;const u=(s-d[i-1])/(d[i]-d[i-1]||1);return[lerp(L[i-1][0],L[i][0],u),lerp(L[i-1][1],L[i][1],u)]};
 const REDS=['#5a1222','#8c2230','#b83a3a','#d85c4a','#ee8a6c'];
 const ramp=(cols,v)=>{v=clamp(v)*(cols.length-1);const i=Math.min(cols.length-2,Math.floor(v));return mix(cols[i],cols[i+1],v-i)};
 const strand=(A,Z,t,{belly=0,bow=0,wob=0,r,m=16})=>{const a=along(A,t),b=along(Z,t),L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,ph=r?r()*6:0;return u=>{const q=Math.sin(Math.PI*u),k=bow*q+(.5-t)*belly*q+wob*Math.sin(u*9+ph)*q;return[lerp(a[0],b[0],u)+nx*k,lerp(a[1],b[1],u)+ny*k,nx,ny]}};
 const ribbon=(f,w,u0=0,u1=1,tip=.35,m=16)=>{const l=[],r=[];for(let i=0;i<=m;i++){const u=lerp(u0,u1,i/m),p=f(u),h=w*(tip+(1-tip)*Math.pow(Math.sin(Math.PI*i/m),.6))/2;l.push([p[0]+p[2]*h,p[1]+p[3]*h]);r.push([p[0]-p[2]*h,p[1]-p[3]*h])}return[...l,...r.reverse()]};
 const side=(f,d)=>u=>{const p=f(u);return[p[0]+p[2]*d,p[1]+p[3]*d,p[2],p[3]]};
 const fillP=(c,p,col,a)=>{c.save();c.globalAlpha*=a;c.fillStyle=col;open(c,p);c.fill();c.restore()};
 const DEEP='#4a0c1e',WINE='#8e1f30',RED='#c23a38',CORAL='#e8705a',BLUSH='#ffb494';
 // one cord: a dark sheet, then lighter and narrower ones shifted towards the light, then fibrils
 const cord=(c,f,w,v,{u0=0,u1=1,tip=.3,lift=7,fine=4,r,stria}={})=>{const base=ramp([DEEP,WINE,RED,CORAL],v),hi=ramp([WINE,RED,CORAL,BLUSH],v);
  M.cut(c,[ribbon(f,w,u0,u1,tip)],{color:mix(base,DEEP,.25),to:mix(base,DEEP,.55),lift,rim:.5,rough:.5,tex:.35});
  fillP(c,ribbon(side(f,w*.05),w*.78,u0+.004,u1-.004,tip),base,.95);fillP(c,ribbon(side(f,w*.13),w*.5,u0+.012,u1-.012,tip*.8),mix(base,hi,.55),.9);fillP(c,ribbon(side(f,w*.19),w*.24,u0+.03,u1-.03,.12),hi,.75);
  const L=[],H=[];for(let i=0;i<fine;i++){const d=((i+.5)/fine-.5)*w*.76,j=.03+r()*.14,k=.03+r()*.14,p=[];for(let s=0;s<=14;s++){const e=f(lerp(u0+j,u1-k,s/14));p.push([e[0]+e[2]*d,e[1]+e[3]*d])}(i%2?L:H).push(p)}
  M.lines(c,H,{color:mix(base,'#2a0414',.7),w:Math.max(1.1,w*.045),a:.55,taper:1});M.lines(c,L,{color:mix(hi,'#fff0dc',.45),w:Math.max(1,w*.035),a:.7,taper:1});
  if(stria){const T=[],e0=f(u0),e1=f(u1),len=Math.hypot(e1[0]-e0[0],e1[1]-e0[1]);for(let u=u0+.02;u<u1-.02;u+=stria/len){const e=f(u),h=w*.40;T.push([[e[0]+e[2]*h,e[1]+e[3]*h],[e[0]+e[2]*h*.2,e[1]+e[3]*h*.2+w*.04],[e[0]-e[2]*h,e[1]-e[3]*h]])}M.lines(c,T,{color:mix(base,'#2a0414',.75),w:stria*.3,a:.34})}};
 const flesh=(c,A,Z,o={})=>{const{n=15,seed=5,belly=0,bow=0,wob=5,light=.3,tend=.17,fine=4,knot}=o,r=rng(seed),W=t=>Math.hypot(along(t,1)[0]-along(t,0)[0],along(t,1)[1]-along(t,0)[1]),sp=(W(A)+W(Z))/2/n;
  const val=t=>clamp(1.02-Math.abs(t-light)*1.05);
  // a deep layer, then the cords
  for(let k=0;k<n+1;k++){const t=k/n,f=strand(A,Z,clamp(t,.005,.995),{belly,bow,wob,r});cord(c,f,sp*1.15,val(t)*.45,{lift:3,fine:2,r})}
  const ord=[...Array(n).keys()].map(k=>[r(),k]).sort((a,b)=>a[0]-b[0]);
  for(const[,k]of ord){const t=(k+.5+(r()-.5)*.35)/n,f=strand(A,Z,t,{belly,bow,wob,r});cord(c,f,sp*(1.04+r()*.34),clamp(val(t)+(r()-.5)*.2),{u0:r()*.05,u1:1-r()*.05,fine,r,stria:o.stria,lift:7})}
  for(let k=0;k<n*.6;k++){const t=.06+r()*.88,f=strand(A,Z,t,{belly,bow,wob,r}),a=r()*.55;cord(c,f,sp*(.4+r()*.25),clamp(val(t)+.12+(r()-.5)*.2),{u0:a,u1:a+.25+r()*.2,tip:0,fine:2,r,lift:5})}
  // tendon: pearly fingers that run in from both ends
  if(tend)for(const e of[0,1])for(let k=0;k<n*3;k++){const t=(k+.5+(r()-.5)*.8)/(n*3),f=strand(A,Z,clamp(t,.005,.995),{belly,bow,wob,r}),l=tend*(.35+r()*1.0),a=e?1-l:0,b=e?1:l,w=sp*.42,L=[],R=[];for(let i=0;i<=10;i++){const u=lerp(a,b,i/10),p=f(u),h=w*(e?i/10:1-i/10)*.6+.3;L.push([p[0]+p[2]*h,p[1]+p[3]*h]);R.push([p[0]-p[2]*h,p[1]-p[3]*h])}M.cut(c,[[...L,...R.reverse()]],{color:mix('#fff6e6','#f0cbb4',r()*.7),to:'#dcae9c',lift:2.4,rim:.8,rough:.3,a:.95,tex:.25})}};
 // a tight, sore knot in the cords: nested spindles, hotter towards the middle
 const knot=(x,y,L,w,rot,o={})=>{const sp=(l,h)=>[sm([[0,-l],[h*.5,-l*.5],[h*.62,-l*.1],[h*.55,l*.38],[0,l],[-h*.5,l*.45],[-h*.62,0],[-h*.48,-l*.45]])];return S.paper(sp(L,w),{x,y,rot,px:0,py:0,color:'#a12433',to:'#7c1529',lift:9,thick:4,edge:'#3a0814',plies:0,rough:.5,rich:false,res:1.8,paint:c=>{[[.82,.80,'#c93b38'],[.64,.62,'#e8604a'],[.46,.45,'#ff8f5c'],[.28,.28,'#ffc777'],[.13,.13,'#fff0b8']].forEach(([a,b,k])=>M.cut(c,sp(L*a,w*b),{color:k,to:mix(k,'#a02030',.25),lift:3,rough:.4,rim:1,tex:.25}));const Q=[];for(let i=-3;i<=3;i++)Q.push([[i*w*.05,-L*.95],[i*w*.12,-L*.4],[i*w*.14,0],[i*w*.12,L*.4],[i*w*.05,L*.95]]);M.lines(c,Q,{color:'#6a1022',w:2.2,a:.35,taper:1})},...o})};
 const hull=(A,Z,o)=>{const l=[],r=[];const f=strand(A,Z,0,o),g=strand(A,Z,1,o);for(let i=0;i<=24;i++){l.push(f(i/24).slice(0,2));r.push(g(i/24).slice(0,2))}const top=[],bot=[];for(let i=1;i<16;i++){top.push(along(A,i/16));bot.push(along(Z,1-i/16))}return[l.reverse().concat(top,r,bot)]};

 // ================= A. beat 1: the jaw, a perfect tooth, and the muscle the needle finds =================
 const tMus=A('b1','muscle'),tJaw=A('b1','jaw'),tHurt=A('b1','hurts'),tCau=A('b1','cause'),tPer=A('b1','perfect-looking');
 const gA=S.group({px:540,py:960}),inB=B.b2.t0-.06,OUTA=inB+.5;gA.hide(OUTA);
 {const X=335,Y=1016,s=.92,CX=335,CY=850;
  // behind: the ramus, dark upper teeth
  const up=S.group({z:-70});gA.add(up);[[88,560,.95],[470,548,1],[830,560,.95]].forEach(([x,y,k],i)=>up.add(S.paper(G.tf(G.svg(D.lowerMolarCrown),{x:0,y:0,sy:-1,s:k}),{x,y:y-160,px:0,py:0,color:'#3a5688',to:'#1b2c55',lift:18,plies:3,step:13,res:.8,seed:i+3})));
  gA.add(S.paper([[[700,560],[1240,560],[1240,1500],[640,1500],[760,1180]]],{z:-40,color:'#a97e52',to:'#5c3a2c',lift:20,plies:2,res:.8,paint:c=>{wash(c,lin(c,700,600,1100,1300,[[0,'rgba(30,14,30,.25)'],[1,'rgba(20,8,24,.75)']]))}}));
  const jaw=K.jaw(S,{x:X,y:Y,s,z:0,pulp:'pulp',gap:398});gA.add(jaw);
  // the treated tooth replaces the middle one
  jaw.parts.tooth.o.a=0;jaw.parts.tooth.set&&jaw.parts.tooth.set(0,{a:0});
  const tr=treated(X,Y,s,{z:6});gA.add(tr);gA.tr=tr;
  // origin and insertion
  const OR=[[590,694],[720,712],[900,706],[1200,676]],IN=[[818,1408],[900,1420],[1010,1400],[1150,1330]],o={belly:120,bow:-34};
  const H=hull(OR,IN,o),mg=S.group({z:26,px:880,py:1050});gA.add(mg);gA.mus=mg;
  mg.add(S.paper(H,{color:'#8c2230',to:'#4a0f20',lift:30,thick:7,edge:'#2c0712',res:1.15,rough:1,plies:0,rich:false,px:880,py:1050,paint:c=>{flesh(c,OR,IN,{n:14,seed:11,...o,tend:.15,fine:5});
   c.save();trace(c,H);c.clip();c.globalCompositeOperation='multiply';wash(c,lin(c,680,800,1150,900,[[0,'rgba(120,20,40,.12)'],[.45,'rgba(110,14,40,.3)'],[1,'rgba(34,4,30,.78)']]));wash(c,lin(c,0,640,0,780,[[0,'rgba(40,6,24,.55)'],[1,'rgba(40,6,24,0)']]));c.restore();}}));
  const hot=[768,930];gA.hot=hot;
  const kn=knot(hot[0],hot[1],104,76,-15);mg.add(kn);gA.kn=kn;kn.from(tJaw-.14,{s:.15,a:0},.4,'back');
  mg.add(heat(H,(c,t)=>rad(c,hot[0],hot[1],0,420,[[0,'rgba(255,190,110,.9)'],[.2,'rgba(255,104,60,.62)'],[.5,'rgba(230,40,44,.3)'],[1,'rgba(200,30,40,0)']]),t=>pulse(t,[tJaw,tMus+.05,tMus+.62],.1,.9)*.75+clamp((t-tJaw)/.3)*.42));
  // cheekbone bar over the muscle's origin: cortical plies, a suture, a fringe of tendon
  const ZY=[sm([[520,520],[548,628],[600,690],[690,726],[860,732],[1040,718],[1260,690],[1260,480],[800,460]])];
  gA.add(S.paper(ZY,{z:34,color:'#d9b880',to:'#a9774a',lift:28,thick:8,edge:'#5c3520',plies:0,res:1.2,seed:6,rich:false,paint:c=>{wash(c,lin(c,0,600,0,735,[[0,'#f7e8c6'],[.45,'#e6c893'],[.8,'#b98652'],[1,'#8a5836']]));
   for(const[d,a,b2]of[[-13,'#e3c18c','#bd8d58'],[-27,'#efd6a6','#d0a56c'],[-44,'#f8e7c2','#e2c08a']])M.cut(c,G.offset(ZY,d),{color:a,to:b2,lift:4,rim:1,rough:1.1,tex:.4});
   const r=rng(8),L=[];for(let i=0;i<90;i++){const x=560+r()*600,y=600+r()*120;L.push([[x,y],[x+20+r()*50,y+3-r()*6],[x+60+r()*60,y+4-r()*10]])}M.lines(c,L,{color:'#8a6034',w:1.6,a:.4,taper:1});
   const z=[];for(let i=0;i<=16;i++)z.push([842+i*5+(i%2?7:-7),600+i*8]);M.lines(c,[z],{color:'#5c3520',w:4,a:.8});M.lines(c,[z.map(([x,y])=>[x+3,y+2])],{color:'#fff6df',w:2,a:.8});
   for(let i=0;i<14;i++)M.hole(c,G.ellipse(610+r()*470,642+r()*50,2.4+r()*3.4,1.6+r()*1.6),{color:'#5a3520',depth:2})}}));
  // the bezel round the crown, its needle
  const cp=compass(232,{x:CX,y:CY,z:60,rot:180,open:true,bow:-52,len:1.62,wide:1.35,res:1.5});gA.add(cp);gA.cp=cp;
  // chain to the left edge
  gA.add(S.dyn(c=>{const a=pol(CX,CY,-52,232*1.32),n=5;for(let i=0;i<n;i++){const u=i/n,x=a[0]-30-u*170,y=a[1]-18+Math.sin(u*2.2)*36+u*20;c.save();c.translate(x,y);c.rotate(-.3+u*.7);for(const[dy,cl,w]of[[5,'rgba(10,6,20,.5)',11],[0,'#8a5416',10],[-1,'#e8b550',6],[-2.5,'#fff2c0',2]]){c.strokeStyle=cl;c.lineWidth=w;c.beginPath();c.ellipse(0,dy,24,i%2?6:13,0,0,7);c.stroke()}c.restore()}},{z:60}));
  gA.add(pain(CX,CY,[-.42,tHurt,tHurt+.62],{r0:196,r1:350,d:1.05,w:13}));
  gA.add(heat(G.tf(MOL,{x:X,y:Y,s}),c=>rad(c,CX,CY+60,0,420,[[0,'rgba(255,90,70,1)'],[1,'rgba(255,40,50,.5)']]),t=>pulse(t,[-.2,tHurt,tHurt+.62],.1,.6)*.85*(t<tJaw+.2?1:0),{z:8}));
  // a glint runs down the fillings
  gA.add(heat(G.tf(PUL,{x:X,y:Y,s}),(c,t)=>{const y=lerp(800,1420,clamp((t-tPer)/.9));return lin(c,0,y-90,0,y+90,[[0,'rgba(255,255,220,0)'],[.5,'rgba(255,250,214,.95)'],[1,'rgba(255,255,220,0)']])},t=>t>tPer&&t<tPer+.95?1:0,{z:9}));
  gA.add(pain(hot[0],hot[1],[tJaw+.02,tMus+.28],{r0:50,r1:176,d:1.0,w:11,col:'#ffc46a',n:1},{z:32}));
  // foreground: the opened cheek, dark and out of focus
  gA.fg=soft(c=>{for(const[d,col]of[[74,'#6b3a34'],[52,'#4a2430'],[28,'#2a1426'],[0,'#140a18']]){c.fillStyle=col;const L=sm([[-46+d*.5,520],[4+d*.6,700],[-30+d*.55,900],[6+d*.7,1090],[52+d*1.0,1240],[170+d*1.3,1352-d*.3],[330+d*1.8,1424-d*.3],[330,1760],[-340,1760],[-340,520]]);c.beginPath();L.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill();const R=sm([[1130-d*.4,480],[1112-d*.5,700],[1134-d*.4,900],[1100-d*.6,1130],[1046-d*1.0,1290],[930-d*1.3,1404-d*.2],[860,1760],[1400,1760],[1400,480]]);c.beginPath();R.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill()}},[-180,460,1440,1200],10,{z:90});gA.add(gA.fg);
  // light: a warm pool on the crown and the knot, dark towards the edges
  gA.add(soft(c=>{c.fillStyle=rad(c,560,900,260,820,[[0,'rgba(10,6,26,0)'],[.55,'rgba(10,6,26,.10)'],[1,'rgba(8,4,22,.72)']]);c.fillRect(-120,480,1320,1100)},[-120,480,1320,1100],1,{z:80,res:.2}));

  // ---- moves
  gA.from(-1,{},.1);
  S.cam.to(0,{s:1.03,x:-10,y:6},.01);S.cam.to(.1,{s:1.0,x:0,y:0},2.6,'soft');S.cam.to(tCau,{s:1.05,x:26,y:-4},Math.max(.8,inB-tCau),'sine');S.cam.to(inB,{s:1,x:0,y:0},.5,'io');
  cp.needle.set&&cp.needle.o;cp.needle.to(tHurt,{rot:176},.09).to(tHurt+.09,{rot:184.5},.1).to(tHurt+.2,{rot:180},.4,'spring');
  tr.to(tHurt,{rot:-1.6,x:'-=5'},.07).to(tHurt+.08,{rot:1.2,x:'+=9'},.09).to(tHurt+.18,{rot:0,x:'-=4'},.5,'spring').sfx(tHurt,'thud',.6);
  cp.needle.to(tCau-.1,{rot:171},.2,'io').to(tCau+.1,{rot:474},Math.max(.45,tJaw-tCau-.1),'io').to(tJaw,{rot:462},.5,'spring').sfx(tCau+.1,'whoosh',.5).sfx(tJaw,'tap',.9);
  mg.to(tJaw,{sx:1.03,sy:.98},.12,'out').to(tJaw+.12,{sx:1.0,sy:1},.2,'io').to(tMus+.06,{sx:1.035,sy:.975},.13,'out').to(tMus+.2,{sx:1,sy:1},.5,'spring');
 }

 // ================= B. beat 2: a specimen drawer, 20 treated teeth, one of them still sore =================
 // one treated tooth painted straight onto a canvas (for the small ones), in tooth units
 const mini=(c,{pain:pn=0}={})=>{M.cut(c,MOL,{color:pn?'#e8a184':'#ecd2a0',to:pn?'#b4493c':'#b98a55',lift:16,rough:.5,rim:2,paint:q=>{M.cut(q,G.offset(MOL,-9),{color:pn?'#f0b294':'#f3dfb4',to:pn?'#c65a48':'#cba066',lift:3,rim:1.4,rough:.4});const L=[];for(let y=0;y<330;y+=12)L.push([[-170,y+8],[-100,y],[-30,y+8]],[[30,y+8],[110,y],[170,y+8]]);M.lines(q,L,{color:'#9a6a34',w:2.2,a:.32});q.fillStyle=lin(q,-60,0,190,60,[[0,'rgba(60,24,20,0)'],[1,'rgba(60,24,20,.42)']]);q.fillRect(-220,-40,440,420)}});
  M.cut(c,GPF.map(p=>G.offset([p],4)[0]),{color:'#ff9040',to:'#dd5a1c',lift:2,rough:.3,rim:1.6});M.cut(c,CRO,{color:'#e2a83c',to:'#a9691c',lift:9,rough:.4,rim:1.6,paint:goldPaint})};
 const sprite=(w,h,ox,oy,s,draw)=>{let b;return()=>{if(!b){b=createCanvas(Math.ceil(w*s),Math.ceil(h*s));const c=b.getContext('2d');c.scale(s,s);c.translate(ox,oy);draw(c)}return b}};
 const mtS=sprite(480,740,240,350,.62,c=>mini(c)),mtR=sprite(480,740,240,350,.62,c=>mini(c,{pain:1}));
 // a natural neighbour, and a scrap of muscle, for badges
 const nbS=sprite(480,740,240,350,.62,c=>{M.cut(c,MOL,{color:'#fff6e4',to:'#cfa678',lift:16,rough:.5,rim:2.4,paint:q=>{q.fillStyle=lin(q,0,-60,0,330,[[0,'rgba(214,160,96,0)'],[.12,'rgba(214,160,96,.75)'],[1,'rgba(176,116,62,.9)']]);q.fillRect(-220,-60,440,420)}});M.hole(c,[sm([[60,-296],[120,-300],[136,-240],[104,-196],[70,-216],[52,-256]])],{color:'#6b3320',to:'#1f0d0a',depth:12});M.hole(c,PUL,{color:'#ff5a48',to:'#a01e2c',depth:9,rough:.4})});
 const muS=sprite(120,132,60,66,2,c=>{const AA=[[-34,-52],[34,-52]],ZZ=[[-22,54],[30,54]],q={belly:34,bow:-6};M.cut(c,hull(AA,ZZ,q),{color:'#8e1f30',to:'#4a0c1e',lift:6,rough:.5,paint:k=>flesh(k,AA,ZZ,{n:6,seed:4,...q,wob:1.5,tend:.2,fine:3})})});
 const putT=(c,b,x,y,s,rot=0)=>{c.save();c.translate(x,y);if(rot)c.rotate(rot*RAD);c.scale(s,s);c.drawImage(b,-240,-350,480,740);c.restore()};
 const walnut=(c,x,y,w,h,seed,dark=0)=>{const r=rng(seed),N=noise1(seed),L=[],H=[];for(let i=0;i<h/5.5;i++){const y0=y+i*5.5+r()*4,p=[];for(let X=x-20;X<=x+w+20;X+=34)p.push([X,y0+N(X/260+i*.05)*16+N(X/70+i*.3)*2.5]);(r()>.5?L:H).push(p)}M.lines(c,L,{color:'#2c1409',w:1.8,a:.42});M.lines(c,H,{color:'#d59a62',w:1.2,a:.22})};
 const t1=A('b2','1'),t20=A('b2','20'),tStill=A('b2','still'),tHu=A('b2','hurt'),tSix=A('b2','six'),tIn=inB;
 const CXS=[124,332,540,748,956],CYS=[708,900,1092,1284],HOT=[2,2],OUTB=B.b3.t0+.32;
 const gB=S.group({px:835,py:850,order:1});gB.show(tIn).hide(OUTB);
 {const T=S.group({z:0,px:540,py:960});gB.add(T);
  T.add(S.paper(G.rect(-90,520,1260,1000),{color:'#8a5130',to:'#4a2413',lift:40,thick:14,edge:'#1d0c06',plies:0,res:1,rough:1,rich:false,tex:.5,seed:27,paint:c=>{walnut(c,-90,520,1260,1000,5);
   wash(c,rad(c,470,800,80,900,[[0,'rgba(255,206,140,.32)'],[.5,'rgba(255,190,120,.04)'],[1,'rgba(20,6,10,.62)']]));
   CYS.forEach((y,j)=>CXS.forEach((x,i)=>{const s=G.rrect(x-94,y-86,188,172,16);M.cut(c,G.rrect(x-99,y-91,198,182,20),{color:'#a4663c',to:'#6a3a20',lift:2,rim:1.2,rough:.5,tex:.5});
    M.hole(c,s,{color:'#23506b',to:'#123047',depth:18,rough:.6,tex:1,lip:'rgba(255,214,160,.65)',paint:q=>{const r=rng(i*9+j*31+2);q.globalAlpha=.5;for(let k=0;k<260;k++){q.fillStyle=r()>.5?'rgba(160,214,232,.20)':'rgba(4,18,34,.35)';q.fillRect(x-94+r()*188,y-86+r()*172,1.6+r()*2,1.6)}q.globalAlpha=1;q.fillStyle=rad(q,x-24,y-30,6,130,[[0,'rgba(170,226,240,.26)'],[1,'rgba(4,14,30,.30)']]);q.fillRect(x-94,y-86,188,172)}});
    // small catalogue slip with ruled lines
    M.cut(c,G.rrect(x+28,y+52,54,24,3),{color:'#f3e6c8',to:'#d3bd92',lift:3,rough:.5,rim:1});M.lines(c,[[[x+34,y+60],[x+74,y+60]],[[x+34,y+67],[x+62,y+67]]],{color:'#6b4a30',w:2,a:.7});
    M.cut(c,G.ellipse(x+36,y+56,2.6,2.6,12),{color:'#d9a43a',lift:1})}));
   // brass studs where the rails cross
   for(let j=0;j<=4;j++)for(let i=0;i<=5;i++){const x=20+i*208,y=612+j*192;M.cut(c,G.ellipse(x,y,8.5,8.5,28),{color:'#e9b548',to:'#8a5416',lift:3,rough:.1,rim:1.4});M.lines(c,[[[x-5,y-3],[x+5,y+3]]],{color:'#5c350c',w:2,a:.8})}}}));
  // the teeth: a wave of light and a small hop on "20"
  T.add(S.dyn((c,t)=>{CYS.forEach((y,j)=>CXS.forEach((x,i)=>{const hot=i===HOT[0]&&j===HOT[1];if(hot&&t>tStill-.02)return;const k=i+j*5,u=t-(t20-.28+(i+j)*.075),p=u>0&&u<.5?Math.sin(Math.PI*clamp(u/.42)):0;c.save();putT(c,mtS(),x,y-6-p*20,.238*(1+p*.12),Math.sin(k*2.1)*3);c.restore();if(p>0){c.save();c.globalCompositeOperation='screen';c.globalAlpha*=p*.8;c.fillStyle=rad(c,x,y-30,0,96,[[0,'rgba(255,226,150,.9)'],[1,'rgba(255,190,90,0)']]);c.fillRect(x-100,y-130,200,200);c.restore()}}))},{z:14}));
  // an empty, glowing cell stays behind
  T.add(S.dyn((c,t)=>{const k=clamp((t-tHu+.05)/.3);if(k<=0)return;const x=CXS[HOT[0]],y=CYS[HOT[1]];c.save();c.globalAlpha*=k;c.globalCompositeOperation='screen';c.fillStyle=rad(c,x,y,10,150,[[0,'rgba(255,90,60,.75)'],[1,'rgba(255,50,40,0)']]);trace(c,G.rrect(x-94,y-86,188,172,16));c.save();c.clip();c.fillRect(x-150,y-150,300,300);c.restore();c.restore()},{z:15}));
  // the drawer dims while the sore one comes forward
  const dim=S.dyn((c,t)=>{const k=clamp((t-tHu+.1)/.5);if(k<=0)return;c.fillStyle=rad(c,540,1090,60,900,[[0,`rgba(10,6,20,${.38*k})`],[.3,`rgba(10,6,20,${.66*k})`],[1,`rgba(8,4,18,${.86*k})`]]);c.fillRect(-120,480,1320,1100)},{z:18});T.add(dim);
  // the sore tooth
  const x0=CXS[HOT[0]],y0=CYS[HOT[1]]-6;
  const g=S.group({x:x0,y:y0,s:.238,z:40});gB.add(g);g.show(tStill-.02);
  const glow=S.dyn((c,t)=>{c.globalCompositeOperation='screen';c.globalAlpha*=.55+.3*Math.sin(t*5);c.fillStyle=rad(c,0,-60,40,520,[[0,'rgba(255,90,60,.95)'],[.4,'rgba(255,60,50,.4)'],[1,'rgba(255,40,40,0)']]);c.fillRect(-560,-600,1120,1100);c.globalCompositeOperation='source-over'},{});g.add(glow);
  const big1=treated(0,0,1);g.add(big1);g.add(heat(MOL,c=>rad(c,0,80,0,420,[[0,'rgba(255,80,60,.95)'],[.6,'rgba(240,40,44,.6)'],[1,'rgba(235,30,44,.3)']]),t=>.36+.34*pulse(t,[tStill,tHu,tHu+.7,tHu+1.4,tHu+2.1],.1,.5)));
  const cp=compass(236,{x:0,y:-180,z:14,open:true,bow:42,len:1.4,wide:1.3,rot:70,res:1.4});g.add(cp);cp.from(tHu+.28,{s:1.7,a:0},.4,'out').sfx(tHu+.5,'tap',.5);
  // it does not know where to point: the needle hunts
  cp.needle.to(tHu+.3,{rot:430},1.0,'out').to(tHu+1.3,{rot:300},.7,'io').to(tHu+2.0,{rot:395},.6,'io').to(tHu+2.6,{rot:330},.6,'io');
  g.to(tStill,{s:.27},.14,'out').to(tStill+.16,{s:.25},.2,'io').to(tHu-.04,{x:835,y:1012,s:.93},.62,'soft').sfx(tStill,'pop',.6).sfx(tHu,'whoosh',.6);
  gB.add(pain(835,850,[tHu+.55,tHu+1.25,tHu+1.95],{r0:200,r1:330,d:1.0,w:12},{z:41}));
  T.to(tHu-.04,{s:1.06},1.6,'soft');
 }
 {const n=big('5%',296,846,tHu+.14,B.b3.t0-.05,{size:270}),l=label('still hurt, any cause',292,1004,tHu+.4,B.b3.t0-.05,{size:46});}
 gB.from(tIn,{y:980,rot:1.6},.52,'out').sfx(tIn,'slide',.9);
 gB.to(B.b3.t0-.3,{s:3.4,x:'-=290',y:'+=150'},.55,'in');

 // ================= C. beat 3, first sentence, extreme close-up: down through the opened crown, the file goes for the filling =================
 const tRef=A('b3','reflex'),tRet=A('b3','retreat'),tYet=A('b3','Yet'),inC=B.b3.t0+.14,OUTC=tYet+.42;
 const gC=S.group({order:2,px:540,py:1010});gC.show(inC).hide(OUTC);
 {const PIT=[sm([[232,752],[395,694],[600,694],[800,776],[884,900],[892,1060],[838,1228],[690,1330],[500,1352],[320,1322],[214,1210],[180,1010]])],ORI=[[382,1156,66],[404,884,58],[716,1022,76]];
  // the chewing surface in gold, edge to edge
  gC.add(S.paper(G.rect(-120,500,1320,1040),{color:'#e2aa3e',to:'#9a5c16',shadow:0,thick:0,rim:0,rough:0,plies:0,rich:false,res:1.1,tex:.25,paint:c=>{
   wash(c,rad(c,300,700,60,1150,[[0,'#ffe9a2'],[.28,'#eab64c'],[.6,'#b97722'],[1,'#5f330a']]));
   // cusps in the corners, each a stack of plies
   for(const[x,y,rx,ry,q]of[[60,560,330,250,1],[620,520,300,190,2],[1120,700,260,300,3],[1090,1330,330,280,4],[430,1500,330,200,5],[-60,1240,280,330,6]])for(let k=0;k<6;k++){const s=[sm([...Array(11)].map((_,i)=>{const a=i/11*TAU,m=1+.10*Math.sin(a*3+q*2)+.05*Math.sin(a*5+q);return[x+Math.cos(a)*(rx-k*42)*m,y+Math.sin(a)*(ry-k*36)*m]}))];if(ry-k*36<20)break;M.cut(c,s,{color:mix('#cf8f2e','#fff0b8',k/5.2),to:mix('#9a5e18','#eab950',k/5.2),lift:5,rim:1.6,rough:.8,tex:.2,sh:.5})}
   for(const L of[[[330,560],[352,640],[338,720]],[[820,560],[800,660],[842,760]],[[1140,1010],[1010,1030],[900,1010]],[[760,1460],[740,1390],[720,1320]],[[170,1480],[210,1390],[270,1300]],[[-80,960],[60,985],[180,980]]]){M.lines(c,[L],{color:'#4a2608',w:20,a:.6,taper:1});M.lines(c,[L.map(([x,y])=>[x+9,y+5])],{color:'#fff3c0',w:3.5,a:.85,taper:1})}
   M.foil(c,-120,500,1320,1040,{angle:-24,a:.32})}}));
  // the opening: gold edge, cement line, walls of dentin going down in steps, floor with its dark map
  const pit=S.group({px:540,py:1020});gC.add(pit);
  pit.add(S.paper(PIT,{color:'#ffe08a',shadow:0,thick:0,rim:0,rough:.6,plies:0,rich:false,res:1.5,tex:.2,px:540,py:1020,paint:c=>{
   const st=[[0,'#ffd873','#a4661a',15],[-15,'#dfe8f4','#93a9c9',5],[-21,'#fbe9c2','#c99a5e',22],[-48,'#eed09a','#ae7c46',24],[-78,'#d9b077','#8a5c36',26],[-110,'#b98855','#5e3a26',30]];
   for(const[d,a,b,dp]of st){const s=G.offset(PIT,d);M.hole(c,s,{color:a,to:b,depth:dp,rough:.8,tex:.5,lip:'rgba(255,246,220,.75)',sh:.7,paint:q=>{if(d>-20||d<-100)return;const r=rng(-d),o=s[0],n=o.length,L=[];for(let i=0;i<n;i+=1){const p=o[i],v=[540-p[0],1020-p[1]],l=Math.hypot(...v);for(let k=0;k<3;k++){const j=(k/3)*8;L.push([[p[0]+j,p[1]+j*.3],[p[0]+j+v[0]/l*(26+r()*8),p[1]+j*.3+v[1]/l*(26+r()*8)]])}}M.lines(q,L,{color:'#7a4c26',w:1.6,a:.34})}})}
   const fl=G.offset(PIT,-110);c.save();trace(c,fl);c.clip();
   wash(c,rad(c,520,980,20,360,[[0,'rgba(255,226,170,.55)'],[.5,'rgba(255,206,140,.12)'],[1,'rgba(30,10,8,.45)']]));
   for(const L of[[[382,1156],[430,1096],[500,1050],[600,1026],[716,1022]],[[404,884],[424,960],[470,1020],[530,1040]],[[404,884],[374,960],[366,1060],[382,1156]]]){const P=sm(L,false);M.lines(c,[P],{color:'#3a1c10',w:15,a:.55,taper:1});M.lines(c,[P],{color:'#1f0d08',w:6,a:.6,taper:1});M.lines(c,[P.map(([x,y])=>[x+5,y+4])],{color:'#f0c890',w:2,a:.5})}
   const r=rng(4);for(let i=0;i<180;i++){c.fillStyle=r()>.5?'rgba(255,230,190,.16)':'rgba(40,16,8,.22)';c.beginPath();c.arc(260+r()*560,760+r()*520,1+r()*3,0,7);c.fill()}
   c.restore();
   for(const[x,y,R]of ORI){M.hole(c,G.ellipse(x,y,R*1.16,R*1.1,60),{color:'#f2e6cf',to:'#b89a78',depth:10,rough:1,tex:.4});M.hole(c,G.ellipse(x,y,R,R*.95,60),{color:'#ff9a48',to:'#c9480f',depth:9,rough:.8,tex:.5,paint:q=>{q.fillStyle=rad(q,x-R*.3,y-R*.35,2,R*1.3,[[0,'rgba(255,222,160,.95)'],[.35,'rgba(255,160,84,.55)'],[1,'rgba(150,40,6,.5)']]);q.fillRect(x-R,y-R,2*R,2*R);const L=[];for(let k=0;k<4;k++){const p=[];for(let a=0;a<=20;a++){const u=a/20*5+k*1.6,e=R*(.86-.04*a*.8)*(1-k*.06);p.push([x+Math.cos(u)*e,y+Math.sin(u)*e*.95])}L.push(p)}M.lines(q,L,{color:'#a83c0c',w:3,a:.45});M.lines(q,L.map(p=>p.map(([a,b])=>[a+2.5,b+2.5])),{color:'#ffd9a0',w:1.6,a:.6})}})}}}));
  pit.from(inC,{s:.03},.001);pit.to(inC+.02,{s:1},.5,'out');
  // the file: steel, twisted, tip on the filling of the canal at the lower left
  const TX=386,TY=1140,ang=40,LEN=1000,wd=d=>30+d*.112,F=S.group({x:TX,y:TY,rot:ang,z:46});gC.add(F);
  const body=(()=>{const L=[],R=[];for(let i=0;i<=60;i++){const d=i/60*LEN,h=wd(d)/2*(1+.05*Math.sin(d/ (wd(d)*.42)*Math.PI));L.push([-h,-d]);R.push([h,-d])}return[[[0,16],...R,...L.reverse()]]})();
  F.add(S.paper(body,{color:'#c4d0e0',to:'#7c8da8',lift:46,thick:6,plies:0,rough:0,rich:false,res:1.4,px:0,py:0,edge:'#1c2740',paint:c=>{for(let d=-10;d<LEN;d+=6){const h=wd(d)/2+4;c.fillStyle=lin(c,-h,0,h,0,[[0,'#5d6d8a'],[.16,'#cfdbea'],[.34,'#ffffff'],[.52,'#aebccf'],[.74,'#55647f'],[.92,'#2a3652'],[1,'#7386a4']]);c.fillRect(-h,-d-6,2*h,7)}}}));
  F.add(S.dyn((c,t)=>{const sp=clamp((t-tRet+.05)/.25)*(1-clamp((t-tYet)/.12)),ph=(t<tRet?0:Math.min(t,tYet)-tRet)*1.9*(sp>0||t>tYet?1:0);c.save();trace(c,body);c.clip();let d=-40+((ph*46)%46);let k=0;while(d<LEN+60){const w=wd(Math.max(0,d)),h=w/2+2,p=w*.62;
    c.fillStyle='rgba(18,28,54,.62)';c.beginPath();c.moveTo(-h,-d);c.bezierCurveTo(-h*.3,-d-p*.10,h*.3,-d-p*.62,h,-d-p*.86);c.lineTo(h,-d-p*1.14);c.bezierCurveTo(h*.3,-d-p*.94,-h*.3,-d-p*.5,-h,-d-p*.42);c.fill();
    c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=Math.max(2,w*.045);c.beginPath();c.moveTo(-h,-d-p*.44);c.bezierCurveTo(-h*.3,-d-p*.52,h*.3,-d-p*.96,h,-d-p*1.16);c.stroke();
    c.strokeStyle='rgba(120,190,255,.35)';c.lineWidth=Math.max(2,w*.06);c.beginPath();c.moveTo(-h,-d+p*.04);c.bezierCurveTo(-h*.3,-d-p*.05,h*.3,-d-p*.56,h,-d-p*.8);c.stroke();d+=p;k++}c.restore()},{}));
  // orange curls thrown out while it bites
  gC.add(S.dyn((c,t)=>{const r=rng(12);for(let i=0;i<16;i++){const t0=tRet+.04+i*.045,a=-2.7+r()*2.4,v=300+r()*420,sz=11+r()*17,sp=(r()-.5)*14,q=Math.min(t,tYet+.02)-t0,ph=r()*6;if(q<=0)continue;const x=TX+Math.cos(a)*v*q,y=TY-14+Math.sin(a)*v*q+620*q*q;c.save();c.translate(x,y);c.rotate(ph+sp*q);for(const[dy,cl,w]of[[7,'rgba(20,4,4,.35)',sz*.5],[0,'#c9500f',sz*.5],[-1.5,'#ff9a48',sz*.3]]){c.strokeStyle=cl;c.lineWidth=w;c.lineCap='round';c.beginPath();for(let k=0;k<=16;k++){const u=k/16*4.6,e=sz*(.35+u*.2);k?c.lineTo(Math.cos(u)*e+dy*.4,Math.sin(u)*e+dy):c.moveTo(e+dy*.4,dy)}c.stroke()}c.restore()}},{z:52}));
  F.from(tRef-.22,{x:'+=560',y:'-=670'},.5,'out').sfx(tRef-.1,'whoosh',.7);F.to(tRet-.18,{x:'+=26',y:'-=32'},.16,'out').to(tRet-.02,{x:TX,y:TY+6},.1,'in').to(tRet+.12,{x:TX+3,y:TY+14},.5,'io').sfx(tRet,'thud',.8);
  F.sway({rot:.5,period:.13,phase:0});
  // out of focus: a near cusp and the shadow of the hand
  gC.add(soft(c=>{for(const[d,col]of[[60,'#7a4a12'],[30,'#4a2808'],[0,'#1c0d06']]){c.fillStyle=col;c.beginPath();sm([[-200,1130-d],[40,1180-d*.8],[190,1310-d],[330,1440-d*.6],[360,1700],[-300,1700]]).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill();c.beginPath();sm([[1130-d*.6,1000],[1086-d,1160],[1000-d,1320],[880-d,1460],[900,1700],[1400,1700],[1400,1000]]).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill()}},[-260,860,1560,760],12,{z:92}));
  gC.add(soft(c=>{c.fillStyle=rad(c,520,980,280,820,[[0,'rgba(16,6,10,0)'],[1,'rgba(12,4,10,.78)']]);c.fillRect(-120,480,1320,1100)},[-120,480,1320,1100],1,{z:80,res:.2}));
  gC.to(inC+.3,{s:1.07},2.4,'sine');
 }

 // ================= D. beats 3 and 6: a relief chart. The painful tooth is an island; every pin is a painful case =================
 const pointer=(R,o={})=>{const g=S.group({...o,rot:0}),k=R/200,n=S.group({rot:o.rot||0}),L=R*(o.len||1.5),T=R*.74,W=(o.wide||1.25)*R,res=(o.res||1.4)*1.2;
  n.add(S.paper(`M0 ${T} L${W*.078} ${R*.2} L${W*.05} 0 L${-W*.05} 0 L${-W*.078} ${R*.2}Z`,{color:'#c4d1e3',to:'#8396b5',lift:20,thick:3*k,plies:0,rough:.3,rich:false,res,px:0,py:0,paint:c=>{c.fillStyle='rgba(18,30,60,.42)';c.beginPath();c.moveTo(0,T+4);c.lineTo(W*.1,R*.2);c.lineTo(W*.06,-9);c.lineTo(0,-9);c.fill()}}),
   S.paper(`M0 ${-L} L${W*.092} ${-R*.2} L${W*.05} 0 L${-W*.05} 0 L${-W*.092} ${-R*.2}Z`,{color:'#f4493f',to:'#e23a34',lift:26,thick:4*k,edge:'#5a0c12',plies:0,rough:.3,rich:false,res,px:0,py:0,tex:.3,paint:c=>{c.fillStyle='rgba(110,6,18,.50)';c.beginPath();c.moveTo(0,-L-6);c.lineTo(W*.11,-R*.2);c.lineTo(W*.06,9);c.lineTo(0,9);c.fill();M.lines(c,[[[0,-R*.14],[0,-L*.96]]],{color:'rgba(255,206,190,.95)',w:1.7*k})}}));
  g.add(n,S.paper(G.ellipse(0,0,R*.15,R*.15,64),{color:'#d9a03a',lift:9,thick:5*k,plies:0,rough:0,rich:false,res:res*1.2,paint:c=>{brass(c,0,0,0,R*.17,{ph:-30});hoop(c,0,0,R*.108,1.6*k,'rgba(80,42,8,.8)');M.cut(c,G.ellipse(0,0,R*.075,R*.075,48),{color:'#e0382f',to:'#7a0d1c',lift:2*k,rough:0,rim:0});c.fillStyle='rgba(255,236,226,.95)';c.beginPath();c.ellipse(-R*.024,-R*.03,R*.022,R*.014,-.7,0,7);c.fill()}}));g.needle=n;return g};
 const IX=745,IY=985,IS=1.02,ISL=G.tf(MOL,{x:IX,y:IY,s:IS}),PIV=[IX,IY-178*IS],dI=sdf(ISL);
 const CART=[262,1192,440,236];
 // pins: spread as evenly as chance allows, on the tooth or clearly off it, never under the scroll or the needle
 const scatter=(land,sea,seed,tip)=>{const r=rng(seed),P=[],seg=(x,y)=>{const u=tip[0]-PIV[0],v=tip[1]-PIV[1],t=clamp(((x-PIV[0])*u+(y-PIV[1])*v)/(u*u+v*v));return Math.hypot(x-PIV[0]-u*t,y-PIV[1]-v*t)};
  const put=(n,on)=>{for(let k=0;k<n;k++){let b=null,bd=-1;for(let i=0;i<420;i++){const x=66+r()*946,y=692+r()*676,d=dI(x,y);if(on?d>-19:d<40)continue;if(Math.abs(x-CART[0])<CART[2]/2+34&&Math.abs(y-CART[1])<CART[3]/2+34)continue;if(seg(x,y)<(on?46:44))continue;if(y>1310&&!on&&x>560)continue;let q=1e9;for(const p of P)q=Math.min(q,Math.hypot(p.x-x,p.y-y));if(q>bd){bd=q;b={x,y,on}}}P.push(b)}};put(land,true);put(sea,false);
  const o=P.map((_,i)=>[r(),i]).sort((a,b)=>a[0]-b[0]);o.forEach(([,i],k)=>P[i].k=k/P.length);return P};
 const pinS=(col,to)=>sprite(76,86,30,62,2,c=>{c.save();c.filter='blur(3px)';c.fillStyle='rgba(4,8,24,.6)';c.beginPath();c.ellipse(15,6,19,7.5,.42,0,7);c.fill();c.restore();c.strokeStyle='#e9eff8';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(5,-24);c.stroke();c.strokeStyle='#51607c';c.lineWidth=1.2;c.beginPath();c.moveTo(1.6,0);c.lineTo(6.6,-24);c.stroke();
   M.cut(c,G.ellipse(6,-32,15.5,15.5,48),{color:mix(col,to,.55),to,lift:3,rough:0,rim:.8,tex:.2});M.cut(c,G.ellipse(4.6,-33.6,11.6,11.6,40),{color:col,to:mix(col,to,.3),lift:1,rough:0,rim:.6,tex:.1});M.cut(c,G.ellipse(3,-35.4,7,7,32),{color:mix(col,'#ffffff',.42),lift:.6,rough:0,rim:0,tex:0});c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(0.6,-37.6,3,2,-.7,0,7);c.fill()});
 const pinY=pinS('#ffcf47','#b86f12'),pinB=pinS('#6d8fc4','#1f3767');
 const seaPaint=c=>{wash(c,lin(c,0,560,300,1460,[[0,'#2b5d84'],[.5,'#1d4468'],[1,'#122c4c']]));
  const r=rng(71);
  // the sea floor in plies, shallower towards the island
  const cont=field((x,y)=>dI(x,y)+34*Math.sin(x/97+y/160)+22*Math.sin(y/61-x/140),[-120,500,1200,1480],12);
  [[210,'#235274','#173b5c'],[150,'#2c6687','#1d4a6c'],[98,'#3b8099','#27607c'],[56,'#58a3b0','#3b8096'],[24,'#8fcac6','#5da8b0']].forEach(([d,a,b])=>M.cut(c,cont(d),{color:a,to:b,lift:6,rim:1.1,rough:1,tex:.5,sh:.55}));
  // courses radiate from the tooth
  const Q=[];for(let i=0;i<32;i++)Q.push([PIV,pol(PIV[0],PIV[1],i*11.25+4,1300)]);M.lines(c,Q.filter((_,i)=>i%2===0),{color:'#f3e2b4',w:1.6,a:.34});M.lines(c,Q.filter((_,i)=>i%2),{color:'#f3e2b4',w:1,a:.2});
  for(const R of[330,520,720]){c.save();c.setLineDash([3,11]);hoop(c,PIV[0],PIV[1],R,2,'#f3e2b4',.4);c.restore()}
  // engraved waves
  const W=[];for(let i=0;i<150;i++){const x=40+r()*1010,y=640+r()*760;if(dI(x,y)<60)continue;const p=[];for(let k=0;k<=8;k++)p.push([x+k*5,y+Math.sin(k/8*TAU)*3.4]);W.push(p)}M.lines(c,W,{color:'#d3eef0',w:1.7,a:.4,taper:1})};
 const landPaint=c=>{ // cream shore, ochre hills, a gold highland for the crown, two orange rivers
  const L=G.tf(MOL,{s:1});[[-7,'#f1dcae','#cfa66c'],[-17,'#e7c890','#bd8f56'],[-29,'#f2dcab','#cda268'],[-42,'#fae9c4','#dbb67c'],[-55,'#fff4d8','#e8ca96']].forEach(([d,a,b])=>M.cut(c,G.offset(L,d),{color:a,to:b,lift:3.4,rim:1.1,rough:.8,tex:.5}));
  const H=[],o=G.offset(L,-2)[0];for(let i=0;i<o.length;i+=1){const a=o[i],b=o[(i+1)%o.length],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l;for(let k=0;k<l;k+=7){const x=lerp(a[0],b[0],k/l),y=lerp(a[1],b[1],k/l);H.push([[x,y],[x-nx*8,y-ny*8]])}}M.lines(c,H,{color:'#7a5228',w:1.5,a:.5});
  const lay=createCanvas(840,620),q=lay.getContext('2d');q.scale(2,2);q.translate(210,320);M.cut(q,G.tf(CRO,{s:.985}),{color:'#dc9f36',to:'#a1651a',lift:0,rough:.8,tex:.4});[[-14,'#e6ae42','#b2741f'],[-28,'#f0bf57','#c58a2c'],[-43,'#f8d177','#d59f3d'],[-59,'#ffe298','#e6b554'],[-77,'#fff0bd','#f3cb74']].forEach(([d,a,b])=>M.cut(q,G.offset(CRO,d),{color:a,to:b,lift:3.6,rim:1.2,rough:.9,tex:.35}));q.globalCompositeOperation='destination-in';q.fillStyle=lin(q,0,-86,0,-44,[[0,'#000'],[1,'rgba(0,0,0,0)']]);q.fillRect(-210,-320,420,310);c.drawImage(lay,-210,-320,420,310);
  // peaks along the cusps
  for(const[x,y,z]of[[-124,-236,1],[-92,-222,.7],[-150,-206,.7],[14,-240,1],[44,-226,.7],[-16,-224,.6],[134,-232,1],[162,-206,.7],[106,-216,.7]]){M.cut(c,[[[x,y-20*z],[x+17*z,y+12*z],[x-17*z,y+12*z]]],{color:'#fff4cf',lift:2,rim:.8,rough:.3,tex:.1});M.cut(c,[[[x,y-20*z],[x+17*z,y+12*z],[x+2*z,y+12*z]]],{color:'#a86a20',lift:0,rim:0,rough:.3,tex:.1})}
  M.hole(c,GPF.map(p=>G.offset([p],5)[0]),{color:'#ff9a4a',to:'#d9571a',depth:6,rough:.8,tex:.4,lip:'rgba(255,240,205,.8)'});M.lines(c,[[[-88,30],[-97,130],[-104,250]],[[88,30],[106,130],[117,250]]],{color:'#ffe0b0',w:3,a:.8,taper:1})};
 const chart=(o)=>{const g=S.group({order:o.order,px:540,py:960,y:o.dy||0}),C=o.share,same=(n,k)=>{if(C)n.bake=()=>C.nodes[k].bake();g.nodes[k]=n;return n};g.nodes={};
  g.base=same(S.paper(G.rect(-90,520,1260,1000),{color:'#1d4468',lift:0,thick:0,rim:0,shadow:0,rough:0,plies:0,rich:false,res:1.1,tex:.5,dir:'right',paint:c=>{seaPaint(c);
   // the chart's edge: parchment, a scale of alternating bars
   for(const s of[-1,1]){const X=u=>540+s*u;M.cut(c,G.rect(Math.min(X(516),X(640)),500,124,1100),{color:'#f3e4c0',to:'#cfae78',lift:3,rough:1,tex:.8});c.fillStyle='#1c2b4e';c.fillRect(Math.min(X(516),X(513)),500,3,1100);c.fillRect(Math.min(X(532),X(530)),500,2,1100);for(let y=560,k=0;y<1460;y+=56,k++)if(k%2){c.fillRect(Math.min(X(517),X(531)),y,14,56)}}
   wash(c,rad(c,640,860,260,900,[[0,'rgba(255,220,150,.10)'],[.5,'rgba(10,8,30,0)'],[1,'rgba(8,6,26,.66)']]))}}),'base');
  g.isl=same(S.paper(MOL,{x:IX,y:IY,s:IS,z:10,color:'#e9d0a0',to:'#b98d55',lift:24,thick:9,edge:'#6b4526',plies:0,rough:1,rich:false,res:1.6,tex:.5,dir:'right',px:0,py:0,paint:landPaint}),'isl');
  g.add(g.base,g.isl);
  const P=scatter(o.land,o.sea,o.seed,o.tip);g.P=P;
  g.add(S.dyn((c,t)=>{for(const p of P){const t0=o.tPins+p.k*o.dPins,u=(t-t0)/.24;if(u<=0)continue;const f=1-E.in(clamp(u)),hop=(p.on===o.hopOn)?Math.sin(Math.PI*clamp((t-o.tHop-Math.hypot(p.x-PIV[0],p.y-PIV[1])/900)/.36)):0,b=(p.on===o.mark?pinY:pinB)(),k=1+f*.9+hop*.22,dim=o.tDim&&p.on!==o.mark?1-.45*clamp((t-o.tDim)/.4):1;c.save();c.globalAlpha*=clamp(u*3)*dim;c.translate(p.x,p.y-f*170-hop*26);c.scale(k,k);if(u>1&&u<2)c.rotate(Math.sin((u-1)*TAU)*.12*(2-u));c.drawImage(b,-30,-62,76,86);c.restore()}},{z:14}));
  // the scroll with the number
  const w=CART[2],h=CART[3],q=S.group({x:CART[0],y:CART[1],z:40});g.cart=q;g.add(q);
  const sheet=S.group({px:0,py:0});q.add(sheet);sheet.add(S.paper(G.rrect(-w/2,-h/2,w,h,4),{color:'#f7ebcd',to:'#d9bd8a',lift:20,thick:4,rough:2,plies:0,rich:false,res:1.4,tex:1,paint:c=>{c.strokeStyle='#8a4a2a';c.lineWidth=3;c.strokeRect(-w/2+30,-h/2+14,w-60,h-28);c.lineWidth=1.4;c.strokeRect(-w/2+38,-h/2+22,w-76,h-44);wash(c,lin(c,-w/2,0,w/2,0,[[0,'rgba(90,50,20,.55)'],[.12,'rgba(90,50,20,0)'],[.88,'rgba(90,50,20,0)'],[1,'rgba(90,50,20,.55)']]),[-w/2,-h/2,w,h]);wash(c,rad(c,-60,-40,20,300,[[0,'rgba(255,255,240,.5)'],[1,'rgba(160,110,60,.18)']]),[-w/2,-h/2,w,h])}}),
   S.text(o.num,{size:158,color:'#22376a',to:'#14224a',ls:-.04,lift:7,thick:3,x:0,y:-24}),S.text(o.lab,{size:38,color:'#5a2f1c',weight:700,ls:-.01,lift:2,x:0,y:72}));
  for(const s of[-1,1]){const rl=S.paper(G.rrect(-17,-h/2-12,34,h+24,15),{color:'#ecd7a8',to:'#a87c48',lift:16,thick:4,plies:0,rough:.8,rich:false,res:1.4,paint:c=>{wash(c,lin(c,-17,0,17,0,[[0,'#8a5f34'],[.3,'#fff3d2'],[.55,'#e2c48e'],[1,'#7a5028']]),[-20,-h/2-14,40,h+28]);for(const y of[-h/2-6,h/2+6])M.cut(c,G.rrect(-13,y-6,26,12,6),{color:'#d99f3a',lift:1})}});q.add(rl);rl.from(o.tNum,{x:0},.5,'out');rl.o.x=s*w/2;rl.to(o.tNum,{x:s*w/2},.01)}
  sheet.from(o.tNum,{sx:.02},.5,'out');q.from(o.tNum-.02,{s:.8},.3,'back');q.sfx(o.tNum,'slide',.7);
  g.ptr=pointer(205,{x:PIV[0],y:PIV[1],z:30,len:o.len||1.62,rot:o.rot0});g.add(g.ptr);return g};

 const tMet=A('b3','meta-analysis'),tNo=A('b3','no'),tOver=A('b3','over'),tPain3=A('b3','painful'),inD=tYet-.2,OUTD=B.b4.t0+.3;
 const gD=chart({order:3,land:34,sea:44,seed:14,tip:pol(PIV[0],PIV[1],277,340),mark:false,hopOn:false,tPins:tMet-.1,dPins:1.25,tHop:tNo+.1,num:'56%',lab:'of 78 painful cases',tNum:tOver-.02,rot0:168});gD.show(inD).hide(OUTD);
 {const d=.62,X=x=>inD+d*(x+90)/1260;gD.base.from(inD,{wipe:0},d,'lin');gD.isl.from(X(545),{wipe:0},d*400/1260,'lin');gD.ptr.from(X(900)+.05,{s:1.7,a:0},.3,'out');
  const roll=S.paper(G.rect(-46,500,92,1000),{z:20,color:'#ecd7a8',to:'#a87c48',lift:34,thick:0,rim:0,plies:0,rough:1,rich:false,res:1,px:0,py:0,paint:c=>{wash(c,lin(c,-46,0,46,0,[[0,'#6b4a2a'],[.22,'#f9edcf'],[.4,'#fff8e6'],[.62,'#dcbc86'],[1,'#5f3f22']]),[-50,480,100,1100]);const L=[];for(let y=520;y<1500;y+=26)L.push([[-46,y],[46,y+5]]);M.lines(c,L,{color:'#8a5f34',w:1.4,a:.2})}});gD.add(roll);roll.o.x=-90;roll.to(inD,{x:1200},d,'lin').hide(inD+d+.02).sfx(inD,'slide',.9);
  for(let i=0;i<6;i++)S.sfx(tMet+.1+i*.2,'tick',.45);
  gD.ptr.needle.to(tNo-.12,{rot:176},.14,'io').to(tNo+.02,{rot:-83},.85,'spring').sfx(tNo,'whoosh',.6);
  S.cam.to(inD,{s:1,x:0,y:0},.01);S.cam.to(tMet,{s:1.03,x:-8,y:4},4,'sine');S.cam.to(B.b4.t0-.14,{s:1,x:0,y:0},.5,'io')}

 // ================= E. beats 4 and 5: a gallery of 19 patients and the two who examined them =================
 const SK=['#f3cda6','#dda874','#b97a4a','#8d5736','#6d4029'],HA=['#2b1a14','#5d3721','#a8702f','#dcb870','#9aa5b4','#eceae4','#7d311d'];
 // hair 0 crop, 1 bun, 2 long, 3 bald with a fringe, 4 round curls, 5 bob, 6 ponytail, 7 headscarf, 8 crop with beard
 const PPL=[[1,2,1,0],[0,0,0,1],[8,3,0,0],[5,1,3,1],[2,0,6,0],[3,1,4,1],[6,2,1,0],[4,4,0,1],[0,0,5,0],[2,3,0,1],[1,0,4,1],[8,1,1,0],[7,2,0,1],[5,4,0,0],[0,2,2,1],[4,3,0,0],[3,0,5,0],[6,1,2,1],[1,4,0,1]];
 const GRD=['#6b2f3f','#2f5a78','#8a5a2a','#4b3a6b','#2f6660','#74452c'];
 const POS=[];for(let i=0;i<7;i++)POS.push([96+148*i,712]);for(let i=0;i<6;i++)POS.push([170+148*i,874]);for(let i=0;i<6;i++)POS.push([170+148*i,1036]);
 const TOOTH4=[2,8,11,17],MUS7=[0,4,6,9,13,15,18],NEXT3=[3,10,16];
 // one bust in profile, facing left. Head units: crown -58, chin 46, tip of the nose -45. fine = the big one, with more hairs and lashes
 const comb=(q,A,Z,n,col,w,a,r,jit=.7)=>{const L=[];for(let k=0;k<n;k++){const u=clamp((k+.5+(r()-.5)*jit)/n);L.push(sm(A.map(([x,y],i)=>[lerp(x,Z[i][0],u),lerp(y,Z[i][1],u)]),false))}M.lines(q,L,{color:col,w,a,taper:.6})};
 const FACE=sm([[-4,-58],[-19,-53],[-29,-43],[-34,-30],[-34.6,-19],[-31.6,-11.5],[-34.4,-4],[-39.6,4.5],[-44.6,10.6],[-43.4,14.6],[-37.4,16.6],[-37.2,19.6],[-40.2,23],[-37.4,26.2],[-39.2,30],[-35.4,33.6],[-37,39.5],[-33.6,45.8],[-24,48.4],[-9,43.6],[6,35],[17,24],[25,16],[36,6],[43,-12],[40,-34],[26,-51],[10,-58]]);
 const EDGE=[[24,8],[20,-6],[13,-11],[6,-8],[5,3],[1,8],[-2,-4],[-7,-20],[-15,-33]];
 const CAP0=sm([[-27,-47],[-31,-55],[-18,-64],[2,-67.5],[22,-63],[39,-50],[48,-28],[48,-8],[42,10],[33,25],[27,20],...EDGE]);
 const CAP1=sm([[-27,-47],[-17,-57],[2,-62.5],[22,-59.5],[38,-48],[48,-30],[47,-10],[39,6],[30,21],[25,13],[21,-3],[14,-10.5],[6,-8],[4,5],[0,0],[-4,-14],[-11,-28],[-19,-39]]);
 const bust=(q,i,fine)=>{const[h,sk,hc]=PPL[i],r=rng(i*17+3),s=SK[sk],H=HA[hc],N=fine?2.4:1,dk=mix(s,'#4a1418',.42),hi=mix(H,hc>3?'#ffffff':'#ffd9a8',hc>3?.7:.38),lo=mix(H,'#0a0610',.55),o={rim:.32,rough:.25,tex:.35};
  const mane=(p,l=3)=>M.cut(q,[p],{color:mix(H,'#ffffff',.05),to:lo,lift:l,...o,rough:.6});
  const cloth=['#e8dcc4','#d08c3a','#3f6fb4','#b8443e','#4f8570','#8460ac'][(i*7+2)%6],ct=h===7?'#c94f3e':cloth;
  // what hangs behind the head
  if(h===2){mane(sm([[0,-62],[24,-61],[44,-46],[56,-20],[58,12],[66,44],[62,74],[70,112],[10,112],[16,70],[10,40],[8,10]]));comb(q,[[20,0],[30,40],[26,76],[32,112]],[[56,-10],[63,40],[60,74],[68,112]],12*N,hi,.8,.35,r)}
  if(h===1){M.cut(q,G.ellipse(52,-33,17,16,40),{color:mix(H,'#ffffff',.08),to:lo,lift:3,...o,rough:.8});const L=[];for(let k=0;k<5*N;k++){const p=[];for(let e=0;e<=16;e++){const u=e/16*4.6+k*1.26/N,z=15.5*(1-e/16*.8);p.push([52+Math.cos(u)*z,-33+Math.sin(u)*z*.95])}L.push(p)}M.lines(q,L,{color:hi,w:.9,a:.55,taper:.6})}
  if(h===6){mane(sm([[40,-46],[56,-44],[66,-24],[62,0],[67,22],[59,46],[50,64],[47,40],[52,16],[46,-4],[44,-22]]));comb(q,[[44,-44],[60,-36],[64,-10],[63,20],[52,60]],[[44,-28],[50,-14],[50,6],[52,26],[49,54]],10*N,hi,.8,.55,r)}
  // neck and clothes
  M.cut(q,[sm([[-14,36],[-9,50],[-12,64],[-26,78],[-30,98],[62,98],[52,78],[37,62],[33,40],[35,12],[10,10]])],{color:mix(s,'#5a1c18',.24),to:mix(s,'#33090f',.55),lift:3,...o,paint:k=>{k.fillStyle=lin(k,0,34,0,62,[[0,'rgba(40,8,14,.55)'],[1,'rgba(40,8,14,0)']]);k.fillRect(-60,20,140,60)}});
  q.save();q.translate(0,-10);M.cut(q,[sm([[-82,130],[-74,97],[-52,83],[-27,72],[-9,81],[14,83],[36,68],[60,75],[80,90],[94,130]])],{color:ct,to:mix(ct,'#0a0818',.5),lift:4,...o,rim:.5,paint:k=>{const L=[];for(let u=0;u<16;u++)L.push([[-90+u*12,120],[-60+u*8.2,60]]);M.lines(k,L,{color:mix(ct,'#ffffff',.35),w:.8,a:i%2?.4:.14})}});
  if(h!==7){const z=mix(ct,'#ffffff',.28);if(i%3===0)M.cut(q,[sm([[-30,69],[-10,79],[14,81],[37,65],[41,73],[15,91],[-12,89],[-35,77]])],{color:z,to:mix(z,ct,.7),lift:2,...o});
   else if(i%3===1){M.cut(q,[[[-27,67],[-9,81],[-18,101],[-44,83]]],{color:z,to:mix(z,ct,.6),lift:2.4,...o});M.cut(q,[[[-9,81],[37,62],[50,80],[12,104]]],{color:z,to:mix(z,ct,.6),lift:2.4,...o})}
   else M.cut(q,[[[-29,69],[-15,106],[37,64],[46,73],[-13,122],[-41,77]]],{color:z,to:mix(z,ct,.6),lift:2.4,...o})}q.restore();
  // the head: four plies of skin, light on the side towards us
  if(h===4)M.cut(q,[sm([...Array(30)].map((_,k)=>{const a=(205+k/29*216)*RAD,m=1+.035*Math.sin(k*2.3)+.03*(k%2);return[12+48*m*Math.cos(a),-25+46*m*Math.sin(a)]}))],{color:mix(H,'#ffffff',.04),to:lo,lift:3,...o,rough:1.2});
  M.cut(q,[FACE],{color:mix(s,'#fff0d8',.10),to:mix(s,'#5a1c18',.24),lift:4,...o,rim:.5,paint:k=>{
   M.cut(k,[sm([[-12,-62],[-19,-36],[-20,-20],[-13,-8],[-9,6],[-12,20],[-17,34],[-12,50],[14,44],[40,14],[56,-10],[50,-50],[16,-70]])],{color:mix(s,'#6a2420',.13),to:mix(s,'#4a1216',.40),lift:1.4,...o,rim:.18});
   M.cut(k,[sm([[-28,3],[-20,-1],[-10,2],[-6,11],[-10,21],[-20,24],[-28,18],[-31,10]])],{color:mix(s,'#ffe6c8',.22),to:mix(s,'#e8705a',.22),lift:1.1,...o,rim:.3});
   k.fillStyle=lin(k,0,34,-6,52,[[0,'rgba(60,14,18,0)'],[1,'rgba(60,14,18,.42)']]);k.fillRect(-50,30,80,30);k.fillStyle=lin(k,-46,0,-26,4,[[0,'rgba(255,244,214,.30)'],[1,'rgba(255,244,214,0)']]);k.fillRect(-50,-60,40,120)}});
  M.lines(q,[[[-35.4,8.4],[-32.4,11.4],[-33.2,15.4],[-36.6,16.2]]],{color:dk,w:1.2,a:.7});q.fillStyle=mix(dk,'#1a0608',.5);q.beginPath();q.ellipse(-39.4,14.9,1.9,.9,.2,0,7);q.fill();
  M.cut(q,[sm([[-37.2,19.4],[-40.6,22.6],[-37.4,25.9],[-27,26],[-31,22.8]])],{color:mix(s,'#7c1c2a',.58),lift:.8,...o,rim:.2});M.cut(q,[sm([[-37.2,26.4],[-39.6,29.8],[-35.4,33.2],[-30,30.8],[-27,26.6]])],{color:mix(s,'#c2464e',.5),lift:.8,...o,rim:.35});M.lines(q,[[[-38,26],[-32,26.5],[-26.4,26.2],[-24,29]]],{color:'#4a1016',w:1.2,a:.85});
  // eye and a worried brow
  const EY=sm([[-31.8,-6.8],[-28.5,-10.8],[-22.8,-9.8],[-18,-5.4],[-23.6,-3],[-29.6,-3.2]]);q.save();trace(q,[EY]);q.fillStyle='#f8f1e6';q.fill();q.clip();q.fillStyle=['#5a3218','#3f6f8c','#4f7a4c','#3a2214'][sk>2?3:(i*3)%4];q.beginPath();q.ellipse(-28.3,-6.8,2.9,3.7,0,0,7);q.fill();q.fillStyle='#120808';q.beginPath();q.ellipse(-28.9,-6.8,1.45,2.1,0,0,7);q.fill();q.fillStyle='rgba(50,14,18,.35)';q.fillRect(-34,-12,20,2.6);q.restore();q.fillStyle='#fff';q.beginPath();q.arc(-29.8,-8.1,.85,0,7);q.fill();
  M.lines(q,[sm([[-32.6,-7.2],[-28.8,-11.5],[-22.8,-10.4],[-16.8,-4.8]],false)],{color:'#1c0c0c',w:1.8,a:.95});M.lines(q,[sm([[-30.8,-14],[-25.4,-14.4],[-19,-10.4]],false),sm([[-29.6,-2.6],[-24,-2],[-18.4,-4.6]],false)],{color:dk,w:1,a:.65});
  if(fine)M.lines(q,[0,1,2,3,4,5].map(k=>[[-32+k*2.4,-8.6-Math.sin((k+1)/2.4)*2.4],[-34.6+k*2.0,-12.4-Math.sin((k+1)/2.4)*1.6]]),{color:'#1c0c0c',w:.9,a:.9,taper:1});
  M.cut(q,[sm([[-34.2,-21.4],[-28.6,-23.2],[-21,-20.6],[-14,-15],[-21.6,-17.4],[-28.6,-19],[-33.6,-17.8]])],{color:mix(H,'#1a0f0c',.45),lift:.7,...o,rim:.12,rough:.5});
  // ear
  if(h!==7&&h!==5)M.cut(q,[sm([[7,-6],[13,-10],[19.6,-6.4],[20.6,1],[17.4,8.4],[13,14],[9,13],[8.4,6],[6.2,0]])],{color:mix(s,'#c85a48',.12),to:mix(s,'#5a1c18',.34),lift:1.8,...o,paint:k=>M.hole(k,[sm([[10,-3.6],[14,-6.4],[17.2,-2.4],[16.2,3.6],[13,7.6],[12.4,3.4],[10.4,1]])],{color:mix(s,'#5a1c18',.38),to:mix(s,'#3a0c12',.6),depth:2,rough:.1})});
  // hair
  if(h===0||h===8){mane(CAP0,2.4);comb(q,[[-29,-53],[-8,-65],[18,-64],[38,-50],[47,-24],[43,6]],[[-14,-34],[0,-37],[16,-34],[26,-24],[30,-6],[31,22]],20*N,hi,.75,.5,r);if(fl2(i))M.cut(q,[sm([[-29,-48],[-37,-60],[-22,-73],[2,-72],[14,-66],[-4,-60],[-16,-51]])],{color:mix(H,'#ffffff',.12),to:H,lift:2,...o,rough:.8,paint:k=>comb(k,[[-31,-50],[-34,-61],[-18,-71],[8,-70]],[[-20,-51],[-14,-58],[-2,-63],[12,-66]],8*N,hi,.8,.6,r)})}
  if(h===1||h===6){mane(CAP1,2.4);comb(q,[[-26,-48],[-2,-61],[22,-57],[40,-44],[49,-34]],[[2,0],[12,-15],[26,-20],[38,-27],[48,-32]],18*N,hi,.8,.55,r);comb(q,[[29,20],[34,5],[42,-14],[48,-28]],[[23,2],[28,-10],[38,-22],[48,-31]],7*N,hi,.8,.45,r);M.lines(q,[sm([[-14,-34],[-9,-18],[-6,0],[-10,16]],false),sm([[-6,-22],[0,-4],[-2,14]],false)],{color:H,w:1.2,a:.9,taper:1});if(h===6)M.cut(q,G.rrect(42,-44,8,16,3),{color:'#e0564a',to:'#8c2430',lift:1.6,...o})}
  if(h===2){const Fp=sm([[-26,-48],[-18,-58],[0,-66],[22,-64],[42,-51],[52,-28],[52,0],[59,30],[55,58],[63,84],[58,114],[30,114],[34,84],[24,58],[25,30],[21,16],[23,4],[21,-6],[12,-11.5],[3,-9],[-4,-18],[-12,-32],[-20,-42]]);mane(Fp,2.8);comb(q,[[-24,-48],[-6,-34],[10,-16],[24,-8],[27,20],[27,50],[36,84],[32,114]],[[-12,-63],[16,-65],[42,-50],[53,-20],[59,26],[56,56],[64,84],[59,114]],22*N,hi,.85,.55,r);
   M.cut(q,[sm([[-20,-45],[-8,-52],[12,-50],[30,-38],[40,-16],[42,12],[48,40],[44,66],[52,92],[47,114],[42,92],[37,64],[40,40],[33,14],[29,-10],[18,-28],[0,-40]])],{color:mix(H,'#ffffff',hc>3?.3:.13),to:H,lift:1.8,...o,rough:.5,paint:k=>comb(k,[[-18,-45],[10,-40],[30,-12],[38,30],[40,66],[46,112]],[[-6,-52],[28,-42],[42,-10],[47,38],[46,66],[52,110]],7*N,hi,.8,.6,r)})}
  if(h===3){mane(sm([[1,8],[-1,-6],[4,-15],[16,-19],[31,-17],[45,-13],[48,2],[43,15],[34,28],[27,21],...EDGE.slice(0,5)]),2);comb(q,[[2,-10],[16,-17],[32,-15],[46,-10]],[[3,4],[22,-4],[32,8],[36,24]],10*N,hi,.8,.6,r);q.fillStyle=rad(q,-6,-46,1,17,[[0,'rgba(255,255,240,.5)'],[1,'rgba(255,255,240,0)']]);q.fillRect(-26,-64,42,38)}
  if(h===4){const P=sm([...[...Array(24)].map((_,k)=>{const a=(207+k/23*212)*RAD,m=1+.03*Math.sin(k*2.6)+.035*(k%2);return[12+47*m*Math.cos(a),-25+45*m*Math.sin(a)]}),[31,25],[26,15],...EDGE]);M.cut(q,[P],{color:mix(H,'#ffffff',.06),to:lo,lift:2.4,...o,rough:1.2,paint:k=>{for(const[c2,w,a,d]of[[lo,1.6,.8,1.2],[hi,1,.75,0]]){const z=rng(i+5),L=[];for(let u=0;u<74*(fine?1.6:1);u++){const x=-30+z()*92,y=-72+z()*98,g0=2.6+z()*2.6,p=z()*6;L.push([...Array(9)].map((_,e)=>[x+d+Math.cos(p+e*.72)*g0*(1-e*.07),y+d+Math.sin(p+e*.72)*g0*(1-e*.07)]))}M.lines(k,L,{color:c2,w,a})}}})}
  if(h===5){mane(sm([[-35,-24],[-36,-38],[-27,-54],[-10,-65],[10,-68],[32,-61],[47,-44],[54,-20],[54,8],[49,30],[37,43],[20,46],[7,41],[3,28],[6,12],[2,-4],[-4,-17],[-14,-22],[-26,-21.5]]),3);comb(q,[[-2,-66],[-20,-56],[-32,-40],[-34.6,-25]],[[8,-66],[0,-52],[-4,-34],[-6,-19]],11*N,hi,.85,.6,r);comb(q,[[8,-67],[2,-48],[0,-26],[7,0],[6,24],[9,40]],[[15,-67],[38,-54],[51,-28],[53,0],[49,27],[37,42]],18*N,hi,.85,.55,r)}
  if(h===7){const C=sm([[-32,-38],[-25,-54],[-6,-67],[18,-68],[41,-55],[55,-30],[56,2],[51,28],[61,58],[80,84],[88,118],[-72,118],[-54,90],[-32,74],[-24,60],[-30,53],[-21,51],[-6,47],[7,34],[9,14],[3,-6],[-5,-22],[-16,-33]]);M.cut(q,[C],{color:mix('#d9604a','#ffffff',.08),to:'#7c2430',lift:4,...o,rim:.5,paint:k=>{for(const f of[[[-22,-46],[6,-54],[30,-40],[43,-10],[40,22],[22,50],[-8,64]],[[-12,-52],[18,-58],[42,-38],[50,-6],[46,28],[30,60],[4,84]],[[-8,56],[14,64],[38,60],[60,74]],[[-30,82],[-4,86],[26,78],[52,92]],[[-22,-40],[0,-44],[18,-32],[30,-8],[28,18],[16,38]]]){const p=sm(f,false);M.lines(k,[p],{color:'#6a1a26',w:4,a:.45,taper:1});M.lines(k,[p.map(([x,y])=>[x-1.6,y-2.2])],{color:'#ffb79a',w:1.4,a:.6,taper:1})}for(let y=-60;y<110;y+=9)for(let x=-60;x<80;x+=9){k.fillStyle='rgba(255,226,170,.5)';k.beginPath();k.arc(x+(y/9%2)*4.5,y,.9,0,7);k.fill()}}})}
  if(h===8){M.cut(q,[sm([[2,8],[6,16],[5,30],[-6,43],[-20,52],[-33,53],[-39.8,45.6],[-38.8,38.4],[-34,35.6],[-27,31.6],[-23.4,28],[-15,31],[-7,23],[-1,10]])],{color:mix(H,'#ffffff',.06),to:lo,lift:1.8,...o,rough:1,paint:k=>comb(k,[[0,10],[-6,26],[-18,34],[-32,37]],[[5,18],[0,38],[-18,51],[-37,48]],13*N,hi,.8,.5,r)});M.cut(q,[sm([[-39,18.4],[-31,17.4],[-23.4,22],[-21.6,29],[-26.4,26.4],[-32,22.8],[-40,22]])],{color:mix(H,'#ffffff',.1),to:H,lift:1.2,...o})}
  if([5,8,16].includes(i)){M.lines(q,[[[-21,-7],[-8,-8],[8,-6]]],{color:'#e8b550',w:1.7,a:.95});q.strokeStyle='#8a5416';q.lineWidth=2.4;q.beginPath();q.ellipse(-27.4,-5.4,6.6,8,0,0,7);q.stroke();q.strokeStyle='#ffe08a';q.lineWidth=1.1;q.stroke();q.fillStyle='rgba(220,240,255,.2)';q.fill()}
  if([1,2,5,6].includes(h)){q.strokeStyle='#8a5416';q.lineWidth=fine?2.2:2.6;q.beginPath();if(h===2)q.ellipse(12.6,22.4,4.6,8,0,0,7);else q.arc(12.6,15.6,1.4,0,7);q.stroke();q.strokeStyle='#ffe59a';q.lineWidth=1.1;q.stroke()}};
 const fl2=i=>[1,8,14].includes(i);
 const portrait=(c,i,fine)=>{const[,,,fl]=PPL[i],bg=GRD[(i*5+1)%6],OV=(a,b)=>G.ellipse(0,0,a,b,96);
  M.lines(c,[[[-26,-72],[0,-98],[26,-72]]],{color:'#c99a4a',w:2.4,a:.9});M.cut(c,G.ellipse(0,-98,4.5,4.5,16),{color:'#ffe9a8',to:'#a86f1c',lift:3,rough:0});
  // gilt frame: beads, a rope line, a shell at the top and at the foot
  M.cut(c,G.add(OV(66,78),OV(51,63)),{color:'#d99f38',to:'#8a5416',lift:12,rough:.3,rim:1.2,tex:.2,paint:q=>{brass(q,0,0,0,90,{ph:-40});q.strokeStyle='rgba(70,36,8,.7)';q.lineWidth=1.5;for(const[a,b]of[[62.5,74.5],[55,67]]){q.beginPath();q.ellipse(0,0,a,b,0,0,7);q.stroke()}for(let k=0;k<46;k++){const a=k/46*TAU,x=Math.cos(a)*58.8,y=Math.sin(a)*70.8;q.fillStyle='rgba(60,30,6,.75)';q.beginPath();q.arc(x+.9,y+1.2,2.3,0,7);q.fill();q.fillStyle='#ffe8a4';q.beginPath();q.arc(x,y,2,0,7);q.fill();q.fillStyle='#fffdf0';q.beginPath();q.arc(x-.6,y-.7,.8,0,7);q.fill()}}});
  for(const e of[-1,1]){const y=e*77;for(let k=-3;k<=3;k++){const a=k*24*RAD,L=13-Math.abs(k)*1.3;M.cut(c,[sm([[k*2.4,y],[k*2.4+Math.sin(a-.22)*L*.6,y+e*Math.cos(a-.22)*L*.6],[k*2.4+Math.sin(a)*L,y+e*Math.cos(a)*L],[k*2.4+Math.sin(a+.22)*L*.6,y+e*Math.cos(a+.22)*L*.6]])],{color:'#ffdf8d',to:'#a86a1c',lift:1.6,rim:.35,rough:.2,tex:.2})}M.cut(c,G.ellipse(0,y,4.6,4.6,20),{color:'#fff0bb',to:'#b97a22',lift:1.6,rim:.4,rough:.1,tex:.1})}
  M.hole(c,OV(51,63),{color:'#f3e7cb',to:'#c9b48c',depth:6,rough:.2,tex:.5,lip:'rgba(255,232,170,.8)'});
  M.hole(c,OV(47,59),{color:mix(bg,'#ffffff',.24),to:mix(bg,'#0a0818',.42),depth:6,rough:.2,tex:.5,lip:'rgba(255,255,240,.9)',paint:q=>{q.fillStyle=rad(q,-14,-20,4,84,[[0,'rgba(255,240,205,.46)'],[1,'rgba(10,6,20,.30)']]);q.fillRect(-60,-70,120,140);
   q.strokeStyle='rgba(255,244,214,.20)';q.lineWidth=.9;for(let k=1;k<6;k++){q.beginPath();for(let e=0;e<=60;e++){const a=e/60*TAU,m=(12+k*13)*(1+.10*Math.sin(a*3+i)+.05*Math.sin(a*5+k));e?q.lineTo(8+Math.cos(a)*m,-10+Math.sin(a)*m):q.moveTo(8+m,-10)}q.stroke()}
   q.save();if(fl)q.scale(-1,1);q.translate(3,-7.5);q.scale(.82,.82);bust(q,i,fine);
   // the sore place, the same in all of them: a small red target on the jaw
   q.fillStyle=rad(q,-10,28,1,17,[[0,'rgba(255,58,44,.95)'],[.4,'rgba(255,56,46,.5)'],[1,'rgba(255,60,50,0)']]);q.fillRect(-30,8,40,40);for(const[z,w]of[[5.2,1.5],[10,1.1]]){q.strokeStyle='rgba(255,226,206,.85)';q.lineWidth=w;q.beginPath();q.arc(-10,28,z,0,7);q.stroke()}q.fillStyle='#fff4e6';q.beginPath();q.arc(-10,28,2,0,7);q.fill();q.restore();
   q.fillStyle='rgba(255,255,255,.13)';q.beginPath();q.moveTo(-60,-70);q.lineTo(-14,-70);q.lineTo(-50,70);q.lineTo(-60,70);q.fill()}})};
 const PF=PPL.map((_,i)=>sprite(176,216,88,118,1.9,c=>portrait(c,i))),PF9=sprite(176,216,88,118,5.4,c=>portrait(c,9,true));
 const tTwo=A('b4','two'),tSpe=A('b4','specialists'),tExa=A('b4','examined'),t19=A('b4','19'),tAlone=A('b4','alone'),t4=A('b4','4'),tLit=[A('b4','treated'),A('b4','tooth'),tAlone,A('b4','explained')],tMost=A('b5','most'),tRest=A('b5','rest'),tJ5=A('b5','jaw'),tM5=A('b5','muscle'),tT5=A('b5','tooth'),tN5=A('b5','next'),tIt5=A('b5','it');
 const HX=POS[9][0],HY=POS[9][1],ZE=4.05,tBack=tExa-.12,tWall=tBack+.85;
 const inE=B.b4.t0-.14,OUTE=tIt5+.56,gE=S.group({order:4,px:HX,py:HY,x:540-HX,y:1002-HY,s:ZE}),gEx=S.group({order:4.3});gE.show(inE).hide(OUTE);gEx.show(inE).hide(OUTE);
 {gE.add(S.paper(G.rect(-90,520,1260,1000),{color:'#1c4b46',to:'#0d2a30',lift:40,thick:0,rim:0,rough:0,plies:0,rich:false,res:1,tex:.7,paint:c=>{
   // damask: leaf and crown motifs raised from the wall
   const mo=(x,y,f)=>{const T=(p,q={})=>G.tf([sm(p)],{x,y,s:f,...q}),pe=[[0,-66],[13,-44],[9,-22],[0,-8],[-9,-22],[-13,-44]];for(const[z,a]of[[1,'#22524c'],[.72,'#275a53']]){for(const q of[-62,-31,0,31,62])M.cut(c,T(pe.map(([u,v])=>{const e=q*RAD,U=u*z,W=v*z;return[U*Math.cos(e)-W*Math.sin(e),U*Math.sin(e)+W*Math.cos(e)]})),{color:a,to:mix(a,'#0d2a30',.35),lift:1.6,rim:.35,rough:.5,tex:.5,sh:.35});M.cut(c,T([[-34*z,14],[0,2],[34*z,14],[22*z,26],[0,58*z],[-22*z,26]]),{color:a,to:mix(a,'#0d2a30',.35),lift:1.6,rim:.35,rough:.5,tex:.5,sh:.35})}};
   for(let j=0;j<9;j++)for(let i=0;i<10;i++)mo(-60+i*132+(j%2)*66,570+j*108,j%2?.92:.74);
   wash(c,rad(c,540,850,120,860,[[0,'rgba(255,214,140,.30)'],[.45,'rgba(255,200,120,.05)'],[1,'rgba(4,8,18,.74)']]));
   // picture rail
   M.cut(c,G.rect(-90,606,1260,16),{color:'#c98f38',to:'#6b3f12',lift:6,rough:.2,rim:1.4});M.foil(c,-90,606,1260,16,{a:.5})}}));
  const glowOf=(i,t)=>TOOTH4.includes(i)?[clamp((t-tLit[TOOTH4.indexOf(i)])/.25),'#ffd25a']:MUS7.includes(i)?[clamp((t-tMost-.16-MUS7.indexOf(i)*.075)/.22),'#ff6a50']:NEXT3.includes(i)?[clamp((t-tRest+.02-NEXT3.indexOf(i)*.09)/.22),'#7db4ff']:[0,'#fff'];
  gE.add(S.dyn((c,t)=>{POS.forEach(([x,y],i)=>{const ap=clamp((t-inE-.1-(i%7)*.03-Math.floor(i/7)*.07)/.3),[g,col]=glowOf(i,t);if(ap<=0)return;const seen=i===9?1:clamp((t-tBack-.25-i*.04)/.3),off=t>tLit[0]?clamp((t-tLit[0])/.5)*(1-g):0,p=g>0&&g<1?Math.sin(Math.PI*g)*.14:TOOTH4.includes(i)?pulse(t,[t4+.04],.08,.4)*.12:0,k=(g>.99?1.07:1+p)*(1.25-.25*E.out(ap)),sw=Math.sin(t*1.1+i)*.5;
    c.save();c.globalAlpha*=clamp(ap*4);c.translate(x,y-118);c.rotate(sw*RAD);c.translate(0,118);
    if(g>0){c.save();c.globalCompositeOperation='screen';c.globalAlpha*=g;c.fillStyle=rad(c,0,0,30,128,[[0,col],[.45,hexA(col,.55)],[1,hexA(col,0)]]);c.fillRect(-130,-130,260,260);c.restore()}
    c.scale(k,k);c.drawImage((i===9&&(t<tWall||t>tRest+.3)?PF9:PF[i])(),-88,-118,176,216);
    const dk=Math.max(.42*(1-seen),off*.62);if(dk>.01){c.globalAlpha*=dk;c.fillStyle='#0a1420';c.beginPath();c.ellipse(0,0,66,78,0,0,7);c.fill()}
    if(g>0){c.globalAlpha=g;c.strokeStyle=col;c.lineWidth=6;c.beginPath();c.ellipse(0,0,59,71,0,0,7);c.stroke();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.6;c.stroke()}
    c.restore();
    if(g>0){const z=E.back(clamp(g*1.2)),bx=x+44,by=y+58;c.save();c.translate(bx,by);c.scale(z,z);for(const[dy,cl,R]of[[5,'rgba(4,8,18,.5)',31],[0,mix(col,'#1a0c10',.55),30],[0,mix(col,'#fff6e0',.72),26]]){c.fillStyle=cl;c.beginPath();c.arc(dy*.4,dy,R,0,7);c.fill()}if(TOOTH4.includes(i))putT(c,mtS(),0,-1,.066);else if(NEXT3.includes(i))putT(c,nbS(),0,-1,.066);else c.drawImage(muS(),-20,-22,40,44);c.restore()}})},{z:16}));
  // two lamps sweep the wall
  const beam=(x0,y0,at,on,off)=>S.dyn((c,t)=>{const a=clamp((t-on)/.35)*(1-clamp((t-off)/.4));if(a<=0)return;const[x,y,R]=at(t),ang=Math.atan2(y-y0,x-x0),L=Math.hypot(x-x0,y-y0);c.save();c.globalCompositeOperation='screen';c.globalAlpha*=a;c.translate(x0,y0);c.rotate(ang);const g=lin(c,0,0,L+R,0,[[0,'rgba(255,246,214,.75)'],[.35,'rgba(255,236,180,.34)'],[1,'rgba(255,226,160,.10)']]);c.fillStyle=g;c.beginPath();c.moveTo(0,-9);c.lineTo(L,-R);c.arc(L,0,R,-Math.PI/2,Math.PI/2);c.lineTo(0,9);c.fill();c.fillStyle=rad(c,L,0,4,R*1.15,[[0,'rgba(255,240,200,.62)'],[.75,'rgba(255,226,170,.34)'],[1,'rgba(255,220,160,0)']]);c.beginPath();c.arc(L,0,R*1.15,0,7);c.fill();c.restore()},{z:24});
  const way=(pts,t0,t1)=>t=>{const u=clamp((t-t0)/(t1-t0))*(pts.length-1),i=Math.min(pts.length-2,Math.floor(u)),f=E.io(u-i),a=pts[i],b=pts[i+1];return[lerp(a[0],b[0],f),lerp(a[1],b[1],f),104]};
  gE.add(beam(168,1130,way([POS[13],POS[7],POS[0],POS[2],POS[9]],tWall-.15,tLit[0]+.1),tWall-.25,tLit[0]+.1),beam(916,1118,way([POS[18],POS[12],POS[6],POS[4],POS[10]],tWall-.15,tLit[0]+.1),tWall-.15,tLit[0]+.1));
  // the question in the close view: a needle on the sore spot that cannot settle
  const pE=pointer(27,{x:HX+7,y:HY+15.5,z:20,rot:-60,len:1.75,res:6.5});gE.add(pE);pE.show(inE).hide(tBack+.62);pE.needle.to(inE+.5,{rot:118},.7,'back').to(tTwo-.05,{rot:-22},.45,'back').to(tSpe+.3,{rot:64},.4,'back').to(tBack+.05,{rot:200},.6,'io');pE.to(tBack+.1,{s:.2,a:0},.5,'in');
  gE.add(S.dyn((c,t)=>{if(t>tWall)return;for(const u of[inE+.62,tTwo+.02,tSpe+.5]){const p=(t-u)/.8;if(p<=0||p>=1)continue;c.save();c.globalAlpha*=Math.pow(1-p,1.4);for(const[d,cl,w]of[[1.2,'rgba(20,4,8,.5)',3],[0,'#ff5a48',2.4],[-.4,'#ffd6c4',.7]]){c.strokeStyle=cl;c.lineWidth=w*(1-p*.5);c.beginPath();c.arc(HX+7+d*.4,HY+15.5+d,lerp(8,40,E.out(p)),0,7);c.stroke()}c.restore()}},{z:19}));
  // the two examiners, seen from behind, close to us
  const head=(m,bun,rimc)=>{const X=x=>x*m;return soft2(c=>{const coat=bun?['#e9eef6','#5b6d8e']:['#4d7fc4','#16284c'];
    const sh=[sm([[X(-350),460],[X(-322),236],[X(-226),146],[X(-96),106],[X(-60),70],[X(60),70],[X(98),106],[X(230),150],[X(324),240],[X(352),460]])];
    M.cut(c,[[[X(-50),0],[X(50),0],[X(62),120],[X(-62),120]]],{color:bun?'#b9794c':'#d9a57c',to:bun?'#5a3020':'#7a4a36',lift:5});
    M.cut(c,sh,{color:coat[0],to:coat[1],lift:14,rim:3,rough:1,tex:.8});M.cut(c,[sm([[X(-92),110],[X(-56),66],[X(0),104],[X(56),66],[X(92),110],[X(40),142],[X(0),156],[X(-40),142]])],{color:mix(coat[0],'#ffffff',.2),to:mix(coat[1],coat[0],.4),lift:6,rim:2});
    M.lines(c,[[[X(0),156],[X(2),460]],[[X(-196),150],[X(-172),280],[X(-164),460]],[[X(200),152],[X(176),280],[X(166),460]]],{color:'#0c1426',w:5,a:.55});
    for(const e of[-1,1]){M.cut(c,G.ellipse(X(e*106),-30,16,30,30),{color:bun?'#b9794c':'#d9a57c',to:bun?'#6a3a26':'#8a5a44',lift:5,rim:1.6});}
    const hc=bun?['#5a3420','#160b0a']:['#c3cad6','#4a5264'],ha=[sm(bun?[[X(-104),-26],[X(-114),-96],[X(-72),-172],[X(0),-192],[X(74),-172],[X(114),-96],[X(106),-24],[X(76),22],[X(34),40],[X(-34),40],[X(-76),22]]:[[X(-104),-44],[X(-113),-100],[X(-70),-172],[X(0),-189],[X(72),-172],[X(113),-100],[X(105),-42],[X(94),-4],[X(56),20],[X(0),27],[X(-56),20],[X(-94),-4]])];
    M.cut(c,ha,{color:hc[0],to:hc[1],lift:10,rim:2.4,rough:1.8,paint:q=>{const L=[],D=[],r=rng(bun?3:9);
      if(bun)for(let i=0;i<54;i++){const a=i/54*TAU,x=Math.cos(a)*118,y=-76+Math.sin(a)*122;(i%2?L:D).push([[X(x),y],[X(x*.62+(r()-.5)*8),lerp(y,-40,.38)],[X(x*.3),lerp(y,-40,.72)]])}
      else for(let i=0;i<150;i++){const a=r()*TAU,d=14+r()*112,x=14+Math.cos(a)*d*.86,y=-128+Math.sin(a)*d*1.2,l=16+r()*20;(i%2?L:D).push([[X(x),y],[X(x+Math.cos(a+.5)*l*.6),y+Math.sin(a+.5)*l*.6+6],[X(x+Math.cos(a+.3)*l),y+Math.sin(a+.3)*l+12]])}
      M.lines(q,D,{color:hc[1],w:3.4,a:.75,taper:1});M.lines(q,L,{color:mix(hc[0],'#fff0dc',.5),w:2.2,a:.7,taper:1})}});
    if(bun){M.cut(c,G.ellipse(0,-40,54,50,48),{color:'#6e4228',to:'#1c0e0b',lift:13,rim:2.4,rough:1.6,paint:q=>{const L=[];for(let k=0;k<7;k++){const p=[];for(let a=0;a<=20;a++){const u=a/20*4.4+k*.9,e=50*(1-a/20*.82);p.push([Math.cos(u)*e,-40+Math.sin(u)*e*.92])}L.push(p)}M.lines(q,L,{color:'#c08a5c',w:2.4,a:.6,taper:1});M.lines(q,L.map(p=>p.map(([x,y])=>[x+3,y+3])),{color:'#120808',w:3,a:.6,taper:1})}})}
    // the lamp's strap and battery
    const Yb=-122,st=u=>Yb+18*(1-u*u);M.cut(c,[[...[-1,-.6,-.2,.2,.6,1].map(u=>[X(u*113),st(u)]),...[1,.6,.2,-.2,-.6,-1].map(u=>[X(u*113.5),st(u)+17])]],{color:'#27355a',to:'#101830',lift:4,rim:1.4});M.cut(c,G.rrect(-27,Yb+6,54,34,7),{color:'#3c4f7c',to:'#17213c',lift:6,rim:1.6});M.cut(c,G.ellipse(14,Yb+23,4,4,14),{color:rimc,lift:1});
    c.save();c.globalCompositeOperation='source-atop';c.fillStyle=lin(c,-130,-210,150,230,[[0,hexA(rimc,.42)],[.22,hexA(rimc,.08)],[.46,'rgba(8,6,20,.34)'],[1,'rgba(4,3,14,.80)']]);c.fillRect(-420,-300,860,860);c.restore()},[-400,-250,800,740],1.3,{res:1})};
  const e1=S.group({x:92,y:1330,z:70,s:1.42}),e2=S.group({x:1000,y:1322,z:70,s:1.42});e1.add(head(1,true,'#ffcf6a'));e2.add(head(-1,false,'#8fc0ff'));gEx.add(S.dyn((c,t)=>{const k=1-E.io(clamp((t-tBack)/.8));if(k<=0)return;c.globalAlpha*=k;c.fillStyle=rad(c,540,985,250,720,[[0,'rgba(8,10,24,0)'],[.45,'rgba(8,10,24,.34)'],[1,'rgba(6,6,20,.86)']]);c.fillRect(-60,560,1200,900);const w=clamp((t-tSpe-.1)/.3);if(w>0){c.globalCompositeOperation='screen';c.globalAlpha*=w;c.fillStyle=rad(c,540,965,20,330,[[0,'rgba(255,236,190,.34)'],[.7,'rgba(255,220,150,.16)'],[1,'rgba(255,210,140,0)']]);c.fillRect(200,620,680,720)}},{z:50}));gEx.add(e1,e2);
  e1.from(tTwo-.05,{y:'+=520'},.5,'back').sfx(tTwo,'thud',.6);e2.from(tSpe-.05,{y:'+=520'},.5,'back').sfx(tSpe,'thud',.6);e1.sway({rot:1.1,x:4,period:4.6});e2.sway({rot:1.0,x:4,period:5.2,phase:.4});e1.to(tBack,{x:150,y:1262,s:.84,rot:4},.85,'io').to(tWall+.1,{rot:-4},.9,'io').to(tAlone,{rot:0},.6,'io');e2.to(tBack,{x:934,y:1252,s:.84,rot:-4},.85,'io').to(tWall+.1,{rot:4},.9,'io').to(tAlone,{rot:0},.6,'io');
  e1.to(tMost-.1,{y:'+=560'},.5,'in');e2.to(tMost,{y:'+=560'},.5,'in');
  gE.add(S.dyn((c,t)=>{const k=clamp((t-t4+.15)/.3)*(1-clamp((t-tRest)/.3));if(k<=0)return;c.globalAlpha*=k;c.fillStyle=rad(c,540,1240,30,330,[[0,'rgba(6,12,20,.8)'],[.6,'rgba(6,12,20,.42)'],[1,'rgba(6,12,20,0)']]);c.fillRect(200,900,680,680)},{z:40}));
  const n=big('4 of 19',540,1186,t4,tRest+.02,{size:164}),l=label('treated tooth alone',540,1286,t4+.2,tRest+.02,{size:46});
  for(let i=0;i<4;i++)S.sfx(tLit[i],'pop',.5);for(let i=0;i<5;i++)S.sfx(tMost+.1+i*.14,'pop',.35);
  gE.from(inE,{x:-3700},.72,'out').sfx(inE,'whoosh',.8).to(tBack,{s:1,x:0,y:0},.85,'io').sfx(tBack,'slide',.7);
  gE.to(tRest+.3,{s:4.0,x:600-HX-44*4,y:930-HY-58*4},Math.max(.45,tIt5-tRest-.18),'in');
 }

 // ================= F. beat 5, extreme close-up inside the masseter =================
 const inF=tIt5+.02,OUTF=tT5+.34,WHIP=tT5-.16;
 const gF=S.group({order:5,px:600,py:930});gF.show(inF).hide(OUTF);
 {const AA=[[-260,330],[760,250],[1500,330]],ZZ=[[-60,1640],[700,1720],[1500,1560]],o={belly:0,bow:70};
  const fbg=sprite(1260,1000,90,-520,1.15,c=>{wash(c,lin(c,0,520,0,1520,[[0,'#5a1020'],[1,'#22060f']]));const r=rng(5),n=13;
   for(let k=0;k<=n;k++)cord(c,strand(AA,ZZ,k/n,{...o,wob:9,r}),150,.12,{lift:4,fine:3,r});
   const ord=[...Array(n).keys()].map(k=>[r(),k]).sort((a,b)=>a[0]-b[0]);
   for(const[,k]of ord){const t=(k+.5)/n,f0=strand(AA,ZZ,t,{...o,wob:12,r}),f=u=>{const p=f0(u),dx=p[0]-600,dy=p[1]-930,q=Math.exp(-(dx*dx+dy*dy)/52000);return[p[0]-dx*q*.22,p[1]-dy*q*.0,p[2],p[3]]},v=clamp(.98-Math.abs(t-.42)*1.25+(r()-.5)*.16);cord(c,f,132+r()*26,v,{lift:15,fine:7,r,stria:13,tip:.7});
    // nuclei pressed under the membrane
    for(let i=0;i<5;i++){const u=.2+r()*.6,p=f(u),e=(r()>.5?1:-1)*(44+r()*8),ang=Math.atan2(f(u+.02)[1]-p[1],f(u+.02)[0]-p[0]);c.save();c.translate(p[0]+p[2]*e,p[1]+p[3]*e);c.rotate(ang);M.cut(c,G.ellipse(0,0,19,6.5,24),{color:'#6a2350',to:'#35102f',lift:2,rough:.2,rim:.8,tex:.2});c.restore()}}
   // capillaries run between the cords, a gold nerve branches over them
   for(const[t,col,hi,w,sd]of[[.215,'#d8323c','#ffb09c',13,3],[.70,'#3f6ac0','#b4d0ff',14,8],[.86,'#d8323c','#ffb09c',11,6]]){const f=strand(AA,ZZ,t,{...o,wob:16,r:rng(sd)}),p=[];for(let i=0;i<=26;i++){const q=f(i/26);p.push([q[0],q[1]])}M.lines(c,[p.map(([x,y])=>[x+7,y+9])],{color:'#1a040c',w:w+5,a:.5});M.lines(c,[p],{color:mix(col,'#1a040c',.35),w:w+3,a:1});M.lines(c,[p],{color:col,w,a:1});M.lines(c,[p.map(([x,y])=>[x-w*.2,y-w*.12])],{color:hi,w:w*.24,a:.95})}
   const nv=(p,w)=>{M.lines(c,[p.map(([x,y])=>[x+6,y+8])],{color:'#1a040c',w:w+4,a:.5});M.lines(c,[p],{color:'#9a6414',w:w+2,a:1});M.lines(c,[p],{color:'#f2c04c',w:w*.8,a:1});M.lines(c,[p.map(([x,y])=>[x-w*.16,y-w*.16])],{color:'#fff2bf',w:w*.22,a:1})},N0=sm([[1180,690],[1010,742],[880,716],[776,770],[704,850]],false);nv(N0,19);nv(sm([[880,716],[850,650],[790,604],[720,590]],false),11);nv(sm([[776,770],[744,742],[690,730],[640,742]],false),9);nv(sm([[1010,742],[1000,850],[950,930],[866,972]],false),11);
   for(const[x,y]of[[704,850],[640,742],[720,590],[866,972]])for(let k=0;k<7;k++){const a=k/7*TAU+x,p=[[x,y],[x+Math.cos(a)*13,y+Math.sin(a)*13],[x+Math.cos(a+.4)*25,y+Math.sin(a+.4)*25]];M.lines(c,[p],{color:'#f2c04c',w:5,a:1,taper:1})}
   wash(c,rad(c,600,900,140,820,[[0,'rgba(255,150,90,.10)'],[.45,'rgba(30,4,20,.10)'],[1,'rgba(14,2,14,.82)']]))});
  // the round badge of the last portrait opens like an iris
  gF.add(S.dyn((c,t)=>{const u=clamp((t-inF)/.5),R=lerp(272,1000,Math.pow(u,1.7));c.save();if(u<1){c.save();c.shadowColor='rgba(20,4,12,.8)';c.shadowBlur=50;c.shadowOffsetY=16;c.fillStyle='#7c2a2c';c.beginPath();c.arc(600,930,R+20,0,TAU);c.fill();c.restore();c.fillStyle='#ffb3a0';c.beginPath();c.arc(600,930,R+9,0,TAU);c.fill();c.beginPath();c.arc(600,930,R,0,TAU);c.clip()}c.drawImage(fbg(),-90,520,1260,1000);c.restore()},{}));
  const kg=S.group({x:600,y:930,px:0,py:0,z:14});gF.add(kg);
  kg.add(S.dyn((c,t)=>{c.globalCompositeOperation='screen';c.globalAlpha*=.6+.4*Math.max(pulse(t,[tM5,tM5+.55,tM5+1.1],.1,.5),.2);c.fillStyle=rad(c,0,0,30,440,[[0,'rgba(255,190,100,.95)'],[.3,'rgba(255,96,56,.55)'],[1,'rgba(255,50,40,0)']]);c.fillRect(-460,-460,920,920);c.globalCompositeOperation='source-over'}));
  const k0=knot(0,0,262,204,-7,{res:1.6,lift:22,thick:8});kg.add(k0);
  kg.to(tM5,{s:1.09},.14,'out').to(tM5+.16,{s:1},.5,'spring').to(tM5+.55,{s:1.07},.14,'out').to(tM5+.7,{s:1},.5,'spring');
  gF.add(pain(600,930,[tM5+.04,tM5+.6],{r0:150,r1:350,d:.95,w:13,col:'#ffb45e',n:1},{z:16}));
  // the needle, huge, comes in from the left
  const nd=pointer(560,{x:-416,y:1006,z:44,len:1.62,wide:1.05,rot:86,res:1});gF.add(nd);nd.from(inF+.26,{x:'-=620'},.42,'back').sfx(tM5,'tap',.9);
  gF.add(soft(c=>{for(const[d,col]of[[56,'#6a1a28'],[26,'#3a0a18'],[0,'#16040c']]){c.fillStyle=col;c.beginPath();sm([[-260,1230-d],[120,1300-d],[420,1390-d*.7],[760,1420-d*.6],[1000,1350-d],[1180,1230-d],[1400,1100-d],[1400,1760],[-260,1760]]).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill()}},[-300,1000,1760,800],13,{z:70}).from(inF+.18,{a:0,y:260},.4,'out'));
  gF.add(S.dyn((c,t)=>{const k=clamp((t-tJ5+.2)/.3);if(k<=0)return;c.globalAlpha*=k;c.fillStyle=rad(c,300,1215,20,340,[[0,'rgba(34,4,18,.80)'],[.55,'rgba(34,4,18,.5)'],[1,'rgba(34,4,18,0)']]);c.fillRect(-90,860,780,720)},{z:60}));
  const n=big('7 of 19',300,1180,tJ5-.12,WHIP+.02,{size:150,order:62}),l=label('referred TMD pain',300,1276,tJ5+.02,WHIP+.02,{size:46,order:63});
  gF.from(inF,{s:.43},.5,'soft').sfx(inF-.05,'pop',.6);gF.to(inF+.52,{s:1.05},1.4,'sine');gF.to(WHIP,{x:'-=1260'},.42,'io').sfx(WHIP,'whoosh',.9);
 }
 // ================= G. "the tooth next door": at crown height, the calm gold crown and its sick neighbour =================
 const OUTG=B.b6.t0+.62,gG=S.group({order:6,px:540,py:960});gG.show(WHIP).hide(OUTG);
 {const X=826,Y=1236,s=1.9;
  gG.add(S.paper(G.rect(-90,520,1260,1000),{color:'#34456e',to:'#121a34',lift:0,thick:0,rim:0,shadow:0,rough:0,plies:0,rich:false,res:.8,paint:c=>{for(const[y,a,b]of[[640,'#2c3d66','#1a2748'],[760,'#263459','#152040'],[900,'#1f2b4c','#101832']])M.cut(c,[[...Array(26)].map((_,i)=>[-100+i*52,y+Math.sin(i*.7+y)*26+Math.sin(i*.31)*30]).concat([[1300,1500],[-100,1500]])],{color:a,to:b,lift:14,rim:1.4});wash(c,rad(c,470,760,40,760,[[0,'rgba(255,206,140,.42)'],[.5,'rgba(255,180,110,.06)'],[1,'rgba(6,4,18,.6)']]))}}));
  const jaw=K.jaw(S,{x:X,y:Y,s,pulp:'red',seed:7,gap:398});for(const n of[jaw.parts.bone,jaw.parts.gum])n.o.res=1.7;gG.add(jaw);jaw.parts.teeth[0].hide(0);jaw.parts.teeth[2].hide(0);
  const nb=jaw.parts.tooth;for(const k in nb.parts)if(nb.parts[k].o)nb.parts[k].o.res=2.1;
  // deep caries hidden against the crown's margin, eating towards the pulp horn
  const CA=[sm([[-196,-170],[-172,-206],[-140,-196],[-112,-176],[-96,-150],[-104,-122],[-132,-108],[-160,-112],[-184,-136]])],ca=S.group({x:X,y:Y,s,z:4});gG.add(ca);
  const caS=sprite(260,220,250,240,2.4,c=>{c.save();trace(c,MOL);c.clip();const A0=[sm([[-230,-176],[-188,-214],[-150,-204],[-120,-184],[-98,-158],[-100,-128],[-124,-112],[-152,-112],[-190,-130],[-230,-140]])];M.hole(c,A0,{color:'#8a5228',to:'#4a2314',depth:9,rough:1.6,tex:1,lip:'rgba(255,240,205,.7)'});for(const[d,a,b]of[[-10,'#5c2f17','#2c130b'],[-21,'#3a190e','#160805'],[-33,'#1d0b07','#080302']])M.hole(c,G.offset(A0,d),{color:a,to:b,depth:7,rough:2,tex:1,lip:'rgba(214,148,88,.45)'});const r=rng(5);for(let i=0;i<60;i++){c.fillStyle=r()>.5?'rgba(224,162,92,.55)':'rgba(10,4,4,.6)';c.beginPath();c.arc(-200+r()*100,-206+r()*96,.8+r()*1.9,0,7);c.fill()}
   // a brown track of decay runs from the cavity to the pulp horn
   M.lines(c,[[[-104,-140],[-98,-146],[-92,-150]],[[-106,-132],[-98,-136],[-91,-140]],[[-108,-150],[-100,-154],[-94,-156]]],{color:'#6e3418',w:4,a:.8,taper:1});c.restore()});
  ca.add(S.dyn(c=>c.drawImage(caS(),-250,-240,260,220),{}));
  const tr=treated(X-398*s,Y,s,{z:8,res:2.2});gG.add(tr);
  gG.add(heat(G.tf(PUL,{x:X,y:Y,s}),(c)=>rad(c,X-40,Y-170,10,520,[[0,'rgba(255,214,150,1)'],[.3,'rgba(255,90,60,.95)'],[1,'rgba(230,20,40,.6)']]),t=>.25+.7*pulse(t,[tN5+.32,tN5+.95,tN5+1.4],.1,.5),{z:5}));
  gG.add(pain(X-60,Y-250,[tN5+.36,tN5+1.0],{r0:60,r1:330,d:1.0,w:16},{z:20}));
  const hub=[118,Y-196*s],nd=pointer(330,{x:hub[0],y:hub[1],z:50,len:1.66,wide:1.12,rot:-60,res:1.3});gG.add(nd);
  nd.needle.to(tN5-.12,{rot:90},.7,'spring').sfx(tN5,'whoosh',.6).sfx(tN5+.3,'tap',.9);
  gG.add(soft(c=>{for(const[d,col]of[[50,'#5a2434'],[22,'#30101e'],[0,'#12060f']]){c.fillStyle=col;c.beginPath();sm([[-260,1250-d],[60,1330-d*.8],[360,1424-d*.6],[700,1440-d*.5],[960,1400-d*.8],[1180,1270-d],[1400,1160],[1400,1760],[-260,1760]]).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill()}},[-300,1040,1760,760],13,{z:74}));
  gG.add(S.dyn((c,t)=>{const k=clamp((t-tN5+.16)/.3);if(k<=0)return;c.globalAlpha*=k;c.fillStyle=rad(c,270,1210,20,330,[[0,'rgba(10,4,16,.85)'],[.6,'rgba(10,4,16,.5)'],[1,'rgba(10,4,16,0)']]);c.fillRect(-100,880,760,720)},{z:60}));
  big('3 of 19',290,1180,tN5-.06,B.b6.t0-.02,{size:150,order:62});label('adjacent tooth',290,1276,tN5+.12,B.b6.t0-.02,{size:46,order:63});
  gG.from(WHIP,{x:'+=1260'},.42,'io');gG.to(tN5,{s:1.05},1.9,'sine');
 }

 // ================= D again. beat 6: the same chart, 14 years on; now most pins land on the tooth =================
 const tStu=A('b6','study'),tOv6=A('b6','over'),tSig=A('b6','signs'),tDen6=A('b6','dental'),tDis=A('b6','disease'),inD2=B.b6.t0-.02,tSwe=A('b6','Swedish'),OUTD2=B.b7.t0+.32;
 const LES=[IX-107*IS,IY+330*IS];
 const gD2=chart({order:7,share:gD,dy:-44,land:30,sea:23,seed:8,tip:[LES[0]+8,LES[1]-20],mark:true,hopOn:true,tPins:tSwe-.1,dPins:1.1,tHop:tDis,num:'57%',lab:'30 of 53 painful teeth',tNum:tOv6+.04,rot0:-83,len:2.25});gD2.show(inD2).hide(OUTD2);
 {gD2.from(inD2,{y:-1040,rot:.8},.6,'soft').sfx(inD2,'slide',.8);
  // a red reef at the root's cape
  const lg=S.group({x:LES[0],y:LES[1],px:0,py:0,z:11});gD2.add(lg);
  const RF=k=>[sm([...Array(12)].map((_,i)=>{const a=i/12*TAU,m=1+.14*Math.sin(a*3+1)+.08*Math.sin(a*5+2);return[Math.cos(a)*74*k*m,Math.sin(a)*62*k*m]}))];
  lg.add(S.dyn((c,t)=>{c.globalCompositeOperation='screen';c.globalAlpha*=.55+.45*pulse(t,[tDen6,tDis,tDis+.6],.1,.5);c.fillStyle=rad(c,0,0,20,210,[[0,'rgba(255,96,64,.95)'],[.4,'rgba(255,60,50,.45)'],[1,'rgba(255,40,40,0)']]);c.fillRect(-220,-220,440,440);c.globalCompositeOperation='source-over'}),
   S.paper(RF(1),{color:'#7a1a28',to:'#3f0a16',lift:12,thick:4,plies:0,rich:false,rough:.8,res:1.7,px:0,py:0,paint:c=>{for(const[k,a,b]of[[.84,'#a82a30','#6c1522'],[.66,'#d8463e','#9a2430'],[.48,'#f2694c','#c03a38'],[.30,'#ffa25e','#e0573e'],[.14,'#ffe0a0','#ff9a56']])M.cut(c,RF(k),{color:a,to:b,lift:4,rough:.6,rim:1,tex:.3})}}));
  lg.from(tDen6-.04,{s:.1,a:0},.5,'back').to(tDis,{s:1.18},.12,'out').to(tDis+.14,{s:1},.5,'spring').sfx(tDis,'thud',.6);
  gD2.ptr.needle.to(tSig-.16,{rot:-90},.16,'io').to(tSig,{rot:-168.3},.95,'spring').sfx(tSig,'whoosh',.6);
  for(let i=0;i<5;i++)S.sfx(tSwe+.05+i*.2,'tick',.45);
  S.cam.to(tSwe,{s:1.03,x:10,y:12},4.2,'sine');S.cam.to(B.b7.t0-.12,{s:1,x:0,y:0},.5,'io')}

 // ================= H. beat 7, extreme close-up of a root tip: the film is clean, the slice is not =================
 const tFilm=A('b7','film'),tHeal=A('b7','healed'),tCb=A('b7','CBCT'),tSt7=A('b7','still'),tSho=A('b7','show'),tLes=A('b7','lesion'),tCan7=A('b7','can'),inH=B.b7.t0-.12,OUTH=B.b8.t0+.2;
 const gH=S.group({order:8,px:560,py:960});gH.show(inH).hide(OUTH);
 {const UP=p=>[p[0].map(([x,y])=>[x,y-112])],RT=UP([sm([[300,420],[350,620],[402,770],[462,896],[514,972],[560,1000],[604,976],[652,896],[704,764],[744,610],[776,420]])]),CN=UP([sm([[484,420],[500,620],[520,770],[540,894],[553,966],[561,986],[570,964],[580,892],[596,768],[616,618],[632,420]])]),TIP=[564,896],MV=(p,dx,dy)=>[p[0].map(([x,y])=>[x+dx,y+dy])],NBR=[MV(RT,-548,46),MV(RT,566,22)],NBC=[MV(CN,-548,30),MV(CN,566,6)],dR=sdf([RT[0],NBR[0][0],NBR[1][0]]);
  const bone=(c,a,b,d,seed,dep,g,st,k)=>{const l=cells(-90,520,1260,960,g,seed,{strut:st,jit:.95,ax:.94,keep:([x,y])=>dR(x,y)>30});sponge(c,l,{a,b,d,depth:dep,k})};
  // the slice, in deep relief
  gH.add(S.paper(G.rect(-90,520,1260,1000),{color:'#8298bd',to:'#4c6189',lift:0,thick:0,rim:0,shadow:0,rough:0,plies:0,rich:false,res:1.15,tex:.6,paint:c=>{wash(c,rad(c,560,900,60,900,[[0,'#a9bddb'],[.6,'#6f87ae'],[1,'#33456c']]));bone(c,'#3f5686','#1d2e56','#0a1330',9,12,74,8,.66);
   NBR.forEach((q,i)=>{M.cut(c,G.offset(q,26),{color:'#c9d6ea',to:'#8ea5c8',lift:4,rough:.8});M.hole(c,G.offset(q,14),{color:'#1a2747',to:'#0a1228',depth:7,rough:.7});M.cut(c,q,{color:'#b9c9e2',to:'#7188b1',lift:9,rough:.8,tex:.4});M.cut(c,G.offset(q,-30),{color:'#a5b8d6',to:'#647ca8',lift:3,rough:.8,tex:.4});M.hole(c,NBC[i],{color:'#3a4e7c',to:'#1a284c',depth:6,rough:.5})});
   // socket: lamina dura, then the thin dark ligament space
   M.cut(c,G.offset(RT,30),{color:'#dfe9f7',to:'#9db2d2',lift:4,rough:.8});M.hole(c,G.offset(RT,16),{color:'#1a2747',to:'#0a1228',depth:7,rough:.7});
   wash(c,rad(c,560,930,200,860,[[0,'rgba(8,14,34,0)'],[1,'rgba(6,8,26,.80)']]))}}));
  // the hollow behind the root tip
  const HO=k=>[sm([...Array(14)].map((_,i)=>{const a=i/14*TAU,m=1+.10*Math.sin(a*2+.6)+.08*Math.sin(a*5+1);return[Math.cos(a)*206*k*m,Math.sin(a)*168*k*m+18]}))];
  const lg=S.group({x:TIP[0],y:TIP[1],px:0,py:0});gH.add(lg);
  lg.add(S.paper(HO(1),{color:'#7d94bb',shadow:0,lift:0,thick:0,rim:0,plies:0,rich:false,rough:1.2,res:1.5,px:0,py:0,paint:c=>{[[1,'#5c74a0','#33476f',14],[.83,'#40557f','#22345a',14],[.67,'#2a3b63','#152346',14],[.51,'#5a1a2c','#2c0a18',13],[.36,'#a42a34','#5c1020',12],[.2,'#ff7a50','#b83232',9]].forEach(([k,a,b,d])=>M.hole(c,HO(k),{color:a,to:b,depth:d,rough:1.6,tex:.7,sh:.75,lip:k>.5?'rgba(222,236,255,.7)':'rgba(255,176,140,.6)'}))}}));
  lg.add(S.dyn((c,t)=>{c.globalCompositeOperation='screen';c.globalAlpha*=.45+.55*pulse(t,[tLes,tLes+.55],.1,.5);c.fillStyle=rad(c,0,20,6,190,[[0,'rgba(255,120,70,.95)'],[.4,'rgba(255,60,50,.4)'],[1,'rgba(255,40,40,0)']]);c.fillRect(-200,-190,400,400);c.globalCompositeOperation='source-over'}));
  lg.from(tCan7-.02,{s:.02},.55,'back').sfx(tCan7,'thud',.8);lg.to(tLes,{s:1.09},.12,'out').to(tLes+.12,{s:1},.5,'spring');
  // root and its white filling stand in front
  gH.add(S.paper(RT,{z:10,color:'#d6e2f3',to:'#8fa6ca',lift:26,thick:8,edge:'#24365e',plies:0,rich:false,rough:.8,res:1.3,tex:.4,paint:c=>{for(const[d,a,b]of[[-14,'#e2ebf8','#a3b8d8'],[-34,'#c6d5ea','#8aa2c8'],[-58,'#b4c6e0','#7a93bd']])M.cut(c,G.offset(RT,d),{color:a,to:b,lift:3.4,rim:1.2,rough:.6,tex:.4});M.hole(c,G.offset(CN,7),{color:'#2a3b62',to:'#101c3c',depth:7,rough:.4});M.cut(c,CN,{color:'#ffffff',to:'#dbe7f7',lift:6,rim:1.6,rough:.6,tex:.3});wash(c,lin(c,640,700,800,740,[[0,'rgba(12,22,54,0)'],[1,'rgba(12,22,54,.5)']]))}}));
  // measuring lines find the spot
  gH.add(S.dyn((c,t)=>{const k=E.io(clamp((t-tCb-.3)/Math.max(.35,tCan7-tCb-.32)));if(k<=0)return;const x=lerp(1000,TIP[0],k),y=lerp(1180,TIP[1]+16,k);for(const[a,b,cl]of[[[x,480],[x,1500],'#ffd35c'],[[-100,y],[1200,y],'#79d3ff']]){c.strokeStyle='rgba(4,8,26,.55)';c.lineWidth=7;c.beginPath();c.moveTo(a[0]+4,a[1]+5);c.lineTo(b[0]+4,b[1]+5);c.stroke();c.strokeStyle=cl;c.lineWidth=3.4;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}for(let i=-9;i<=9;i++){const l=i%3?9:17;c.strokeStyle='#ffd35c';c.lineWidth=2.4;c.beginPath();c.moveTo(x-l,y+i*34);c.lineTo(x+l,y+i*34);c.stroke();c.strokeStyle='#79d3ff';c.beginPath();c.moveTo(x+i*34,y-l);c.lineTo(x+i*34,y+l);c.stroke()}},{z:14}));
  const nd=pointer(300,{x:1150,y:660,z:44,len:1.66,wide:1.35,rot:243,res:1.3});gH.add(nd);nd.from(tLes-.1,{x:'+=520',y:'-=230'},.4,'back').sfx(tLes,'tap',.9);
  // the film: flat, glossy, spotless, on a light box
  const plate=S.group({z:26});gH.add(plate);const FR=G.rrect(26,470,1028,990,30);
  plate.add(S.paper(G.rect(-90,480,1260,1040),{color:'#eef5fd',to:'#b9cbe2',lift:44,thick:10,edge:'#54678a',plies:0,rich:false,rough:0,res:1.1,tex:.3,paint:c=>{wash(c,rad(c,540,900,200,860,[[0,'#ffffff'],[.6,'#dbe8f7'],[1,'#8ba2c4']]));
   M.cut(c,FR,{color:'#16233f',to:'#0b142b',lift:7,rough:.4,rim:1.4,paint:q=>{wash(q,rad(q,540,900,60,860,[[0,'#8fa5c6'],[.55,'#5f7699'],[1,'#273a5e']]));bone(q,'#4d6489','#3a4f77','#2c3f64',23,2,46,8,.62);
    NBR.forEach((n,i)=>{M.cut(q,G.offset(n,20),{color:'#cfdbec',to:'#9fb3d0',lift:1,rim:0,rough:.7});M.cut(q,G.offset(n,11),{color:'#1b2a4a',lift:0,rim:0,rough:.6});M.cut(q,n,{color:'#a9bbd6',to:'#7f96ba',lift:1.4,rim:.4,rough:.6,tex:.4});M.cut(q,NBC[i],{color:'#5c7299',to:'#3f557e',lift:0,rim:0,rough:.4})});
    M.cut(q,G.offset(RT,24),{color:'#e6eef9',to:'#b2c4de',lift:1,rim:0,rough:.7});M.cut(q,G.offset(RT,13),{color:'#1b2a4a',lift:0,rim:0,rough:.6});M.cut(q,RT,{color:'#c3d1e6',to:'#93a9c8',lift:1.4,rim:.4,rough:.6,tex:.4});M.cut(q,G.offset(RT,-34),{color:'#adbfda',to:'#8199bd',lift:0,rim:0,rough:.8,a:.8});M.cut(q,CN,{color:'#ffffff',to:'#eaf2fc',lift:1,rim:0,rough:.4});
    wash(q,rad(q,540,900,260,820,[[0,'rgba(8,14,34,0)'],[1,'rgba(6,8,26,.72)']]))}});
   c.save();trace(c,FR);c.clip();c.globalCompositeOperation='screen';c.fillStyle=lin(c,60,560,760,1300,[[0,'rgba(220,236,255,.42)'],[.24,'rgba(220,236,255,.12)'],[.25,'rgba(220,236,255,0)'],[.44,'rgba(220,236,255,0)'],[.45,'rgba(220,236,255,.13)'],[.55,'rgba(220,236,255,.05)'],[.56,'rgba(220,236,255,0)']]);c.fillRect(0,460,1080,1010);c.restore();
   M.cut(c,G.ellipse(976,694,15,15,30),{color:'#5e769c',to:'#2a3c60',lift:3,rim:1.4,rough:.2})}}));
  plate.to(tCb-.1,{y:'-=1080',rot:-3},.55,'in').hide(tCb+.5).sfx(tCb-.05,'whoosh',.8);
  // a glint passes over the clean film at "healed"
  plate.add(S.dyn((c,t)=>{const u=(t-tHeal+.1)/.7;if(u<=0||u>=1)return;const x=lerp(-300,1300,u);c.globalCompositeOperation='screen';c.fillStyle=lin(c,x-130,900,x+130,980,[[0,'rgba(255,255,255,0)'],[.5,'rgba(236,246,255,.6)'],[1,'rgba(255,255,255,0)']]);c.fillRect(26,480,1028,980);c.globalCompositeOperation='source-over'}));
  // eight small films in a mount, five of them flagged
  const mf=f=>sprite(100,108,50,54,2,c=>{M.cut(c,G.rrect(-44,-48,88,96,9),{color:'#e8f0fa',to:'#a9bcd8',lift:7,rough:.3,rim:1.4});M.hole(c,G.rrect(-37,-41,74,82,5),{color:'#4f678f',to:'#22345a',depth:4,rough:.2,paint:q=>{const rt=[sm([[-22,-60],[-18,-22],[-8,6],[0,13],[9,5],[19,-22],[23,-60]])];if(f)for(const[k,cl]of[[1,'#101a34'],[.7,'#6a1a28'],[.42,'#ff6a4a']]){q.fillStyle=cl;q.beginPath();q.ellipse(1,17,20*k,17*k,0,0,7);q.fill()}M.cut(q,rt,{color:'#dce6f4',to:'#9fb4d2',lift:2,rough:.2});M.cut(q,[sm([[-6,-60],[-4,-22],[-.6,6],[1.4,6],[5,-22],[7,-60]])],{color:'#ffffff',lift:0,rough:0})}});if(f){c.strokeStyle='#ff6a4a';c.lineWidth=4;c.beginPath();c.roundRect(-44,-48,88,96,9);c.stroke()}});
  const m0=mf(false),m1=mf(true),FL=[0,2,3,5,6];
  gH.add(S.dyn((c,t)=>{const a=clamp((t-tSt7+.16)/.3);if(a<=0)return;c.save();c.globalAlpha*=clamp(a*2);c.fillStyle=lin(c,0,1030,0,1160,[[0,'rgba(6,10,28,0)'],[.6,'rgba(6,10,28,.55)'],[1,'rgba(6,10,28,.80)']]);c.fillRect(-100,1030,1290,520);for(let i=0;i<8;i++){const x=652+(i%4)*104,y=1158+Math.floor(i/4)*114,b=clamp((t-tSt7+.12-i*.035)/.3),k=FL.indexOf(i),f=k<0?0:clamp((t-tSt7-.35-k*.12)/.26);if(b<=0)continue;c.save();c.translate(x,y+(1-E.out(b))*70);c.scale(k<0?1:Math.max(.04,Math.abs(1-2*f)),1);c.drawImage((f>.5?m1:m0)(),-50,-54,100,108);c.restore()}c.restore()},{z:50}));
  for(let i=0;i<5;i++)S.sfx(tSt7+.45+i*.12,'flip',.35);
  big('5 of 8',262,1144,tSt7+.02,B.b8.t0-.12,{size:150,order:62});label('healed on film,',262,1232,tSt7+.24,B.b8.t0-.06,{size:42,order:63});label('CBCT finding',262,1284,tSt7+.32,B.b8.t0-.06,{size:42,order:63});
  gH.from(inH,{x:1240,rot:1},.52,'out').sfx(inH,'slide',.9);
 }

 // ================= I. beat 8, first sentence, macro: the handle taps the crown and the needle will not settle =================
 const tPz=A('b8','percussion',0,.02),tAl8=A('b8','alone'),tWon=A('b8',"won't"),tSet=A('b8','settle'),tIf=A('b8','If'),inI=B.b8.t0-.16,CUTJ=tIf-.16;
 const gI=S.group({order:9,px:560,py:1000});gI.show(inI).hide(CUTJ);
 {const Y=1712,s=2.7,X=540,HX=X+12*s,HY=Y-301*s,H1=Math.max(inI+.42,tPz+.2),H2=Math.max(H1+.42,tAl8+.12);
  // sound, cut as rings that step away from the point of contact
  gI.add(S.paper(G.rect(-90,480,1260,1060),{color:'#1c3d63',to:'#0c1a38',lift:40,thick:0,rim:0,rough:0,plies:0,rich:false,res:1,tex:.6,paint:c=>{for(let k=9;k>=0;k--){const R=150+k*98,w=6+k*2,p=[];for(let i=0;i<220;i++){const a=i/220*TAU,r=R+Math.sin(a*18+k*.5)*w;p.push([HX+Math.cos(a)*r,HY+Math.sin(a)*r])}M.cut(c,[p],{color:mix('#6fb0cf','#102447',Math.min(1,k/6.5)),to:mix('#3b7fa8','#0b1732',Math.min(1,k/6.5)),lift:7,rim:1.3,rough:.5,tex:.6})}
   wash(c,rad(c,HX,HY,60,860,[[0,'rgba(255,240,205,.34)'],[.35,'rgba(255,220,160,.05)'],[1,'rgba(4,6,22,.72)']]))}}));
  gI.add(S.dyn((c,t)=>{for(const u of[H1,H2])for(let k=0;k<3;k++){const p=(t-u-k*.09)/.75;if(p<=0||p>=1)continue;const R=lerp(60,760,E.out(p)),a=Math.pow(1-p,1.2);c.save();c.globalAlpha*=a;for(const[dy,cl,w]of[[7,'rgba(3,8,24,.55)',17*(1-p*.5)],[0,'#dff2ff',13*(1-p*.5)],[-2,'#ffffff',4]]){c.strokeStyle=cl;c.lineWidth=w;c.beginPath();for(let i=0;i<=360;i++){const q=i/360*TAU,r=R+Math.sin(q*18)*7;i?c.lineTo(HX+Math.cos(q)*r,HY+dy+Math.sin(q)*r):c.moveTo(HX+r,HY+dy)}c.stroke()}c.restore()}},{z:6}));
  const cr=S.group({x:X,y:Y,s,z:12});gI.add(cr);cr.add(goldCrown({res:2.8,lift:16,px:0,py:0}));
  for(const h of[H1,H2]){cr.to(h,{y:'+=9'},.05,'out').to(h+.06,{y:'-=9'},.45,'spring');S.sfx(h,'tap',1)}
  gI.add(S.dyn((c,t)=>{const k=pulse(t,[H1,H2],.03,.22);if(k<.02)return;c.globalCompositeOperation='screen';c.globalAlpha*=k;c.fillStyle=rad(c,HX,HY,4,210,[[0,'rgba(255,255,240,1)'],[.25,'rgba(255,232,170,.6)'],[1,'rgba(255,200,120,0)']]);c.fillRect(HX-220,HY-220,440,440);c.globalCompositeOperation='source-over'},{z:30}));
  // the mirror handle: steel, knurled
  const h=S.group({x:HX,y:HY,rot:28,z:34});gI.add(h);const W=58,BD=[[...Array(13)].map((_,i)=>{const a=Math.PI*(i/12);return[Math.cos(a)*W,-W*.62+Math.sin(a)*W*.62]}).concat([[-W,-900],[W,-900]])];
  h.add(S.paper(BD,{color:'#c9d5e6',to:'#8496b3',lift:44,thick:7,edge:'#1c2740',plies:0,rich:false,rough:0,res:1.5,px:0,py:0,paint:c=>{c.fillStyle=lin(c,-W,0,W,0,[[0,'#56678a'],[.14,'#c5d3e6'],[.3,'#ffffff'],[.46,'#bccbdf'],[.68,'#65779a'],[.9,'#2b3858'],[1,'#7d90b0']]);c.fillRect(-W-4,-920,2*W+8,930);
   const K1=[];for(let y=-150;y>-470;y-=15){for(let x=-60;x<60;x+=15)K1.push([x,y])}c.save();c.beginPath();c.rect(-W,-478,2*W,336);c.clip();for(const[x,y]of K1){M.cut(c,[[[x,y-7.5],[x+7.5,y],[x,y+7.5],[x-7.5,y]]],{color:mix('#ffffff','#3a4c72',clamp((x+62)/124)),to:mix('#b9c8dd','#1f2c4a',clamp((x+62)/124)),lift:2,rim:.8,rough:0,tex:0})}c.restore();
   for(const y of[-128,-138,-484,-496]){c.fillStyle='rgba(20,30,58,.6)';c.fillRect(-W,y,2*W,4);c.fillStyle='rgba(255,255,255,.8)';c.fillRect(-W,y+4,2*W,2)}c.fillStyle=lin(c,0,-60,0,0,[[0,'rgba(16,26,54,0)'],[1,'rgba(16,26,54,.5)']]);c.fillRect(-W,-60,2*W,62)}}));
  const up=(t,d,k)=>h.to(t,{x:'+='+k*47,y:'-='+k*88},d,'out'),dn=(t,d,k)=>h.to(t,{x:'-='+k*47,y:'+='+k*88},d,'in');
  h.from(inI,{x:HX+150,y:HY-282},H1-inI,'in');up(H1+.02,.2,1.5);dn(H2-.16,.16,1.5);up(H2+.02,.5,2.2);
  // the needle on the crown swings and swings
  const nd=pointer(250,{x:X,y:1222,z:46,len:1.6,wide:1.25,rot:-24,res:1.5});gI.add(nd);const n=nd.needle;n.to(H1,{rot:62},.2,'out').to(H1+.2,{rot:-40},H2-H1-.2,'io').to(H2,{rot:96},.22,'out').to(H2+.22,{rot:-86},.42,'io').to(H2+.64,{rot:54},.38,'io').to(H2+1.02,{rot:-34},.36,'io').to(H2+1.38,{rot:70},.36,'io');
  gI.add(soft(c=>{for(const[d,col]of[[50,'#4a5f88'],[22,'#22304f'],[0,'#0b1226']]){c.fillStyle=col;c.beginPath();sm([[-300,980-d],[-40-d*.2+30,1080],[40+d*.6,1220],[60+d,1360],[150+d,1500],[150,1800],[-300,1800]]).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill();c.beginPath();sm([[1400,900-d],[1130-d*.6,1010],[1060-d*.8,1190],[1030-d,1360],[930-d,1520],[930,1800],[1400,1800]]).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill()}},[-320,820,1740,900],14,{z:80}));
  gI.from(inI,{y:'+=980'},.42,'out').sfx(inI,'slide',.8);gI.to(CUTJ-.34,{s:.62},.36,'in');
 }

 // ================= J. rest of beat 8: the face, opened in layers. Press the masseter, press the temporalis =================
 const tPre=A('b8','pressing'),tMas=A('b8','masseter'),tTem=A('b8','temporalis'),tRep=A('b8','reproduces'),tPat=A('b8',"patient's"),tPai=A('b8','pain'),tSus=A('b8','suspect'),tMu8=A('b8','muscle'),OUTJ=B.b9.t0+.46;
 const FS=1.25,FX=-85,FY=-172,fx=x=>x*FS+FX,fy=y=>y*FS+FY,TT=[362,1094],TK=.158;
 const gJ=S.group({order:10,px:fx(TT[0]),py:fy(TT[1]-26)});gJ.show(CUTJ).hide(OUTJ);
 {const bg=S.group({z:-60});gJ.add(bg);
  bg.add(S.paper(G.rect(-160,420,1400,1120),{color:'#43223c',to:'#1b1230',lift:0,thick:0,rim:0,shadow:0,rough:0,plies:0,rich:false,res:.9,tex:.6,paint:c=>{for(let k=7;k>=0;k--){const R=250+k*112,p=[];for(let i=0;i<90;i++){const a=i/90*TAU,r=R+Math.sin(a*4+k)*18+Math.sin(a*7-k*2)*10;p.push([470+Math.cos(a)*r*1.05,900+Math.sin(a)*r])}M.cut(c,[p],{color:mix('#b5654a','#2a1836',Math.min(1,k/5)),to:mix('#7a3a44','#160f2a',Math.min(1,k/5)),lift:9,rim:1.3,rough:.8,tex:.7})}}}));
  const f=S.group({x:FX,y:FY,s:FS,px:0,py:0});gJ.add(f);const add=(sh,o)=>{const n=S.paper(sh,{lift:8,thick:3,plies:0,rich:false,res:1.5,...o});f.add(n);return n};
  const HEAD=[sm([[520,372],[380,400],[282,486],[232,592],[208,690],[204,762],[196,812],[214,852],[204,892],[172,944],[132,988],[136,1012],[178,1024],[196,1034],[186,1050],[166,1070],[176,1090],[198,1098],[180,1110],[176,1132],[204,1156],[190,1186],[186,1228],[212,1274],[272,1296],[350,1296],[412,1304],[446,1360],[448,1480],[452,1640],[930,1640],[920,1420],[912,1250],[948,1120],[1004,980],[1022,800],[984,610],[890,470],[720,384]])];
  const W=[sm([[322,742],[356,672],[440,618],[556,596],[676,612],[752,672],[778,752],[742,808],[676,832],[646,866],[640,940],[652,1020],[656,1100],[624,1186],[552,1242],[440,1272],[340,1272],[288,1232],[274,1160],[288,1078],[334,1010],[374,952],[376,886],[346,812]])];
  // skin: head sheet with the opening's edge in layers (skin, fat, fascia)
  add(HEAD,{color:'#e9b48c',to:'#a9684a',lift:46,thick:12,edge:'#5a2c20',res:1.25,tex:.6,paint:c=>{wash(c,lin(c,140,800,1000,1000,[[0,'rgba(255,226,190,.42)'],[.3,'rgba(255,214,176,.05)'],[1,'rgba(70,20,34,.62)']]));
   // cheekbone, brow and lips in soft plies
   for(const[p,a,b,l]of[[[[216,930],[262,914],[320,930],[336,980],[296,1040],[236,1040],[206,990]],'#f2c39c','#d79a74',3],[[[214,1150],[260,1168],[296,1210],[280,1262],[226,1262],[198,1220]],'#eebb94','#cf9470',3],[[[246,560],[330,470],[430,440],[420,560],[330,660],[250,700],[226,650]],'#f1c19a','#dba27c',3]])M.cut(c,[sm(p)],{color:a,to:b,lift:l,rim:.8,rough:.8,tex:.5});
   // eye
   M.cut(c,[sm([[226,872],[252,850],[292,848],[326,872],[336,892],[296,906],[250,906],[226,892]])],{color:'#d99a74',to:'#b87450',lift:2,rough:.4});M.cut(c,[sm([[230,876],[254,862],[290,862],[318,880],[288,896],[250,897],[234,890]])],{color:'#fbf4ea',to:'#cdbfb6',lift:-0,rough:.2,rim:0});M.cut(c,G.ellipse(254,879,13.5,15.5,30),{color:'#5a7f9c',to:'#24405e',lift:0,rim:0,rough:0});M.cut(c,G.ellipse(252,879,6.4,8.4,24),{color:'#120c14',lift:0,rim:0});c.fillStyle='#fff';c.beginPath();c.arc(248,874,2.9,0,7);c.fill();M.lines(c,[sm([[226,876],[254,857],[292,857],[324,880]],false)],{color:'#2a1614',w:5.5,a:1,taper:0});for(let i=0;i<6;i++)M.lines(c,[[[230+i*9,867-i*1.5],[222+i*8,856-i*2]]],{color:'#2a1614',w:2.4,a:1,taper:1});
   M.cut(c,[sm([[212,812],[240,786],[290,776],[338,800],[300,798],[252,806],[222,826]])],{color:'#4a3029',to:'#2a1818',lift:3,rough:1});
   M.lines(c,[sm([[190,1000],[204,1014],[206,1030]],false),sm([[240,1000],[262,1036],[268,1072]],false)],{color:'#8a4a34',w:4,a:.6,taper:1});
   M.cut(c,[sm([[197,1036],[180,1050],[166,1070],[176,1086],[206,1088],[262,1096],[238,1064],[214,1044]])],{color:'#c96a62',to:'#9a3f42',lift:2.4,rough:.3});M.cut(c,[sm([[262,1096],[214,1094],[186,1102],[177,1120],[190,1136],[220,1132],[246,1116]])],{color:'#d67a70',to:'#a84a4a',lift:2.4,rough:.3});
   // stubble of fine skin grain
   const r=rng(6),L=[];for(let i=0;i<420;i++){const x=190+r()*300,y=1040+r()*250;L.push([[x,y],[x+4,y+3]])}M.lines(c,L,{color:'#8a4a34',w:1.1,a:.22});
   // the opening: skin edge, fat, fascia
   M.hole(c,G.offset(W,24),{color:'#f7d0ab',to:'#c9845f',depth:6,rough:1.4,lip:'rgba(255,240,220,.8)'});M.hole(c,G.offset(W,15),{color:'#f2c65e',to:'#b97a24',depth:8,rough:1.6,tex:1,lip:'rgba(255,246,206,.8)',paint:q=>{const r=rng(8),o=G.offset(W,8)[0];for(let i=0;i<o.length;i++)for(let k=0;k<2;k++){const[x,y]=o[i];q.fillStyle=r()>.5?'rgba(255,240,180,.75)':'rgba(150,88,20,.45)';q.beginPath();q.arc(x+(r()-.5)*13,y+(r()-.5)*13,2+r()*2.6,0,7);q.fill()}}});M.hole(c,G.offset(W,2),{color:'#f3dcd2',to:'#b98a88',depth:6,rough:1});M.hole(c,G.offset(W,-6),{color:'#5a1a2c',to:'#240a18',depth:14,rough:1})}});
  // hair
  add([sm([[520,350],[372,384],[286,470],[258,552],[300,592],[352,596],[430,560],[560,540],[690,556],[792,610],[838,700],[836,790],[800,830],[812,900],[796,980],[790,1050],[830,1150],[930,1190],[1000,1030],[1044,800],[1000,590],[900,440],[720,356]])],{color:'#4a3230',to:'#1d1422',lift:18,thick:6,res:1.1,paint:c=>{const r=rng(4),a=[],b=[];for(let i=0;i<210;i++){const q=r()*2.6-1.25,R=330+r()*250,p=[];for(let k=0;k<=6;k++){const u=q+k*.07;p.push([570+Math.sin(u)*R*.92,900-Math.cos(u)*R*1.02])}(i%2?a:b).push(p)}M.lines(c,a,{color:'#c08a6a',w:2.6,a:.32,taper:1});M.lines(c,b,{color:'#0c0710',w:4,a:.5,taper:1})}});
  // ear
  add([sm([[676,858],[704,834],[748,838],[774,876],[772,930],[750,976],[728,1018],[700,1026],[684,996],[672,946]])],{color:'#e3a881',to:'#a3614a',lift:14,thick:5,paint:c=>{M.hole(c,[sm([[694,880],[718,858],[748,872],[754,920],[736,962],[716,990],[706,968],[722,936],[718,900],[702,898]])],{color:'#b5705a',to:'#6e3634',depth:6,rough:.6});M.cut(c,[sm([[690,900],[706,908],[712,930],[700,946],[688,934]])],{color:'#e9b08a',to:'#b5745a',lift:3})}});
  // inside: the skull's side with its sutures
  const clipW=c=>{trace(c,G.offset(W,-6));c.clip()};
  add(G.offset(W,-6),{shadow:0,lift:0,thick:0,rim:0,color:'#e6cd9f',to:'#a5744c',res:1.6,paint:c=>{for(const[p,a,b]of[[[[330,740],[470,640],[620,620],[740,700],[760,770],[650,850],[640,900],[380,910],[350,830]],'#eed8ac','#c39a66'],[[[420,760],[520,700],[640,700],[700,760],[640,840],[520,880],[430,850]],'#f6e6c2','#d3ad78']])M.cut(c,[sm(p)],{color:a,to:b,lift:5,rim:1.2,rough:1,tex:.6});
   const z=[];for(let i=0;i<=30;i++)z.push([398+i*11+(i%2?5:-5),690+Math.sin(i*.28)*26-(i%2?6:0)]);M.lines(c,[z],{color:'#6e4226',w:3.4,a:.75});M.cut(c,[sm([[300,930],[660,930],[660,1300],[260,1300],[270,1100]])],{color:'#5c1c2e',to:'#280c1c',lift:0,rim:0,rough:1});wash(c,rad(c,470,880,60,460,[[0,'rgba(60,10,20,0)'],[1,'rgba(50,8,20,.55)']]))}});
  // upper back teeth, just the crowns
  for(const[x,s]of[[312,.128],[362,.146],[420,.146]])add(G.tf(CRO,{x,y:1026-46*s,sy:-1,s:1}).map(q=>q.map(([a,b])=>[x+(a-x)*s,1026+(b-1026+46*s)*s-4])),{color:'#fbf3e4',to:'#cdb08c',lift:4,thick:2,res:2.4,rough:.2});
  // lower jaw
  const MD=[[...sm([[268,1140],[270,1200],[290,1250],[372,1254],[462,1232],[556,1196],[606,1140],[628,1050],[646,972],[655,926],[640,904],[614,908],[606,944],[578,976],[550,966],[528,924],[506,922],[494,966],[490,1030],[478,1092]],false),[470,1100],[300,1100]]];
  add(MD,{color:'#ecd6a8',to:'#ab7a4c',lift:12,thick:5,res:1.9,paint:c=>{const l=cells(270,1108,300,130,21,4,{strut:4.4,keep:([x,y])=>y>1114&&y<1236-(x-300)*.14&&y<1240});sponge(c,l,{a:'#b3733c',b:'#6a3820',d:'#2f1610',depth:3,k:.6});M.cut(c,[sm([[560,1010],[610,960],[622,1000],[600,1090],[560,1150],[530,1160],[540,1090]])],{color:'#f6e6c0',to:'#d5ae76',lift:3,rough:.6})}});
  // gum and the row of teeth
  const GY=TT[1]-46*TK,tk=[[306,TK*.86,'premolar'],[TT[0],TK,'treated'],[TT[0]+398*TK,TK*.97,'lowerMolar']];
  add([[...[...Array(34)].map((_,i)=>[270+i*6.4,GY+1-5*Math.abs(Math.sin((i*6.4-20)/20))]),[484,GY+16],[270,GY+18]]],{color:'#e2808a',to:'#a84a5c',lift:4,thick:2,res:2.4,rough:.3});
  let tt;for(const[x,s,k]of tk){if(k==='treated'){tt=treated(x,TT[1],s,{res:2.6});for(const q in tt.tooth.parts)if(tt.tooth.parts[q]&&tt.tooth.parts[q].o)tt.tooth.parts[q].o.res=2.2;f.add(tt)}else{const t=K.tooth(S,{kind:k,x,y:TT[1],s,pulp:'pulp'});f.add(t)}}
  // temporalis: a fan from the side of the skull to the coronoid
  const TA=[];for(let i=0;i<=16;i++){const a=lerp(-168,-24,i/16)*RAD;TA.push([556+204*Math.cos(a),836+222*Math.sin(a)])}const TZ=[[492,956],[548,956]],to={belly:-24,bow:0},TH=hull(TA,TZ,to);
  const tg=S.group({px:540,py:800});f.add(tg);tg.add(S.paper(TH,{color:'#8c2230',to:'#4a0f20',lift:16,thick:5,edge:'#2c0712',plies:0,rich:false,res:1.7,rough:.8,px:540,py:800,paint:c=>{flesh(c,TA,TZ,{n:17,seed:6,...to,tend:.13,fine:4,wob:3,light:.3});for(let k=0;k<26;k++){const u=k/25,a=along(TA,.08+u*.84),b=along(TZ,u);M.lines(c,[[[lerp(a[0],b[0],.62),lerp(a[1],b[1],.62)],[lerp(a[0],b[0],.8),lerp(a[1],b[1],.8)],b]],{color:'#f6e2cc',w:4,a:.62,taper:0})}wash(c,rad(c,470,760,30,360,[[0,'rgba(255,190,150,.12)'],[1,'rgba(40,4,24,.5)']]))}}));
  // masseter
  const MA=[[430,926],[500,934],[590,924]],MZ=[[486,1206],[552,1196],[616,1140]],mo={belly:44,bow:-10},MH=hull(MA,MZ,mo),mg=S.group({px:530,py:1060});f.add(mg);
  mg.add(S.paper(MH,{color:'#8c2230',to:'#4a0f20',lift:20,thick:6,edge:'#2c0712',plies:0,rich:false,res:2,rough:.8,px:530,py:1060,paint:c=>{flesh(c,MA,MZ,{n:10,seed:12,...mo,tend:.16,fine:4,wob:2,light:.3});wash(c,lin(c,440,1000,640,1080,[[0,'rgba(60,8,30,0)'],[1,'rgba(40,4,26,.55)']]))}}));
  const P1=[530,1058],P2=[556,756];
  // zygomatic arch over both
  add([sm([[336,904],[360,884],[400,890],[470,902],[566,896],[664,878],[668,914],[570,938],[480,946],[420,942],[384,950],[350,934]])],{color:'#f3e0b6',to:'#b98a58',lift:15,thick:6,edge:'#5c3520',res:2,paint:c=>{M.cut(c,[sm([[352,908],[400,902],[480,914],[570,908],[660,892],[660,900],[570,918],[480,928],[400,922]])],{color:'#fff2d2',to:'#dcb984',lift:2.4,rim:1,rough:.5});const L=[],r=rng(3);for(let i=0;i<34;i++){const x=360+r()*280;L.push([[x,896+r()*34],[x+22,896+r()*34]])}M.lines(c,L,{color:'#8a6034',w:1.2,a:.35,taper:1})}});
  // what is pressed glows; the tooth answers
  const at=(p,ts,col,R)=>S.dyn((c,t)=>{const k=pulse(t,ts,.08,.8);if(k<.02)return;c.save();c.globalCompositeOperation='screen';c.globalAlpha*=k;c.fillStyle=rad(c,p[0],p[1],4,R,[[0,'rgba(255,220,150,1)'],[.25,hexA(col,.75)],[1,hexA(col,0)]]);c.beginPath();c.arc(p[0],p[1],R,0,7);c.fill();c.restore()},{});
  f.add(at(P1,[tMas+.02,tRep,tRep+.7,tPai,tMu8,tMu8+.5],'#ff5a40',140),at(P2,[tTem+.02],'#ff5a40',150),at([TT[0],TT[1]-26],[tPai,tPai+.5],'#ff4a40',96));
  const ring=(p,ts)=>S.dyn((c,t)=>{for(const u of ts)for(let k=0;k<2;k++){const q=(t-u-k*.14)/.8;if(q<=0||q>=1)continue;const a=Math.pow(1-q,1.2),R=lerp(24,104,E.out(q));for(const[dy,cl,w]of[[3,'rgba(20,2,10,.5)',7*(1-q*.5)],[0,'#ffd0a0',5*(1-q*.5)]]){c.save();c.globalAlpha*=a;c.strokeStyle=cl;c.lineWidth=w;c.beginPath();c.arc(p[0],p[1]+dy,R,0,7);c.stroke();c.restore()}}},{});f.add(ring(P1,[tMas+.02,tRep+.02]),ring(P2,[tTem+.02]));
  for(const[g,t]of[[mg,tMas],[tg,tTem],[mg,tRep]])g.to(t,{sx:1.03,sy:.97},.1,'out').to(t+.12,{sx:1,sy:1},.45,'spring');
  // referred pain: a red thread runs from the pressed muscle to the tooth
  const Q=[];for(let i=0;i<=40;i++){const u=i/40,x=lerp(P1[0],TT[0]+10,u),y=lerp(P1[1],TT[1]-40,u)-Math.sin(Math.PI*u)*92;Q.push([x,y])}
  f.add(S.dyn((c,t)=>{const k=E.io(clamp((t-tRep-.1)/(tPai-tRep-.15)));if(k<=0)return;const n=Math.max(2,Math.ceil(k*41));for(const[dy,cl,w]of[[4,'rgba(20,2,10,.55)',9],[0,'#5a0c16',9],[0,'#ff5a48',6.4],[-1.4,'#ffd2c0',1.8]]){c.strokeStyle=cl;c.lineWidth=w;c.lineCap='round';c.setLineDash([13,13]);c.lineDashOffset=-t*70;c.beginPath();for(let i=0;i<n;i++)i?c.lineTo(Q[i][0],Q[i][1]+dy):c.moveTo(Q[i][0],Q[i][1]+dy);c.stroke()}c.setLineDash([]);const h=Q[n-1];c.fillStyle='#ffe2c8';c.beginPath();c.arc(h[0],h[1],6.5,0,7);c.fill()}));
  // the needle sits on the tooth and turns to the muscle
  const nd=pointer(104,{x:TT[0],y:TT[1]-27,len:1.5,wide:1.3,rot:184,res:2.4});f.add(nd);nd.from(CUTJ+.5,{s:.2,a:0},.35,'back');nd.needle.to(tSus-.04,{rot:176},.12,'io').to(tSus+.08,{rot:78},Math.max(.5,tMu8-tSus),'spring').sfx(tMu8-.1,'tap',.9);
  // gloved hand, two fingers
  const hand=S.group({x:1400,y:1500,rot:22,z:60,s:.98,px:0,py:0});gJ.add(hand);
  const sweep=(P0,w)=>{const c=sm(P0,false),n=c.length,L=[],R=[];for(let i=0;i<n;i++){const a=c[Math.max(0,i-1)],b=c[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=i/(n-1),h=w(u)/2;L.push([c[i][0]-(b[1]-a[1])/l*h,c[i][1]+(b[0]-a[0])/l*h]);R.push([c[i][0]+(b[1]-a[1])/l*h,c[i][1]-(b[0]-a[0])/l*h])}const a=c[0],b=c[1],ang=Math.atan2(a[1]-b[1],a[0]-b[0]),cap=[];for(let k=1;k<9;k++){const q=ang+Math.PI/2-k/9*Math.PI;cap.push([a[0]+Math.cos(q)*w(0)/2,a[1]+Math.sin(q)*w(0)/2])}return{sh:[[...R.reverse(),...cap,...L]],c}};
  const GL=['#6fa6ee','#4b83d6','#2c5cae','#1b3f82'],fin=(P0,w,o={})=>{const{sh,c:cl}=sweep(P0,w),n=cl.length;hand.add(S.paper(sh,{color:GL[1],to:GL[2],lift:o.lift||18,thick:5,edge:'#122a5a',plies:0,rich:false,rough:.3,res:1.6,px:0,py:0,tex:.5,paint:c=>{for(const[k,col]of[[.8,GL[0]],[.52,'#8bbaf4'],[.22,'#c3ddfb']]){const s2=sweep(P0,u=>w(u)*k).sh;c.save();c.translate(-w(.5)*(1-k)*.12,-w(.5)*(1-k)*.36);c.globalAlpha*=.5;trace(c,s2);c.fillStyle=col;c.fill();c.restore()}
    for(const u of o.j||[.3,.62]){const i=Math.round(u*(n-1)),p=cl[i],q=cl[Math.min(n-1,i+1)],a=Math.atan2(q[1]-p[1],q[0]-p[0]);for(const d of[-7,0,8]){const h=w(u)*.36,x=p[0]+Math.cos(a)*d,y=p[1]+Math.sin(a)*d;M.lines(c,[[[x-Math.sin(a)*-h,y+Math.cos(a)*-h],[x+Math.cos(a)*5,y+Math.sin(a)*5],[x-Math.sin(a)*h*.6,y+Math.cos(a)*h*.6]]],{color:'#17387a',w:2.6,a:.5,taper:1})}}
    // nail under the glove
    if(o.nail!==false){const p=cl[Math.round(.05*(n-1))],q=cl[Math.round(.12*(n-1))],a=Math.atan2(q[1]-p[1],q[0]-p[0]);c.save();c.translate(p[0]+Math.cos(a)*16+Math.sin(a)*w(0)*.2,p[1]+Math.sin(a)*16-Math.cos(a)*w(0)*.2);c.rotate(a);M.cut(c,G.rrect(-18,-13,40,24,11),{color:'#a9ccf8',to:'#6b9ee6',lift:1.6,rim:1,rough:.1,a:.8});c.restore()}}}))};
  hand.add(S.paper([sm([[560,-150],[760,-190],[1000,-230],[1000,330],[760,290],[560,240]])],{color:'#3f9a94',to:'#1c5a5e',lift:26,thick:8,plies:0,rich:false,res:1.1,px:0,py:0,paint:c=>{const L=[];for(let i=0;i<16;i++)L.push([[600+i*26,-200],[590+i*28,60],[610+i*26,320]]);M.lines(c,L,{color:'#0e3c42',w:3,a:.35,taper:1})}}));
  fin([[176,196],[250,214],[330,196],[420,140]],u=>lerp(56,84,u),{lift:12,j:[.4]});
  fin([[214,118],[268,132],[330,112],[400,60]],u=>lerp(58,72,u),{lift:14,j:[.4],nail:false});fin([[176,72],[244,80],[320,56],[400,10]],u=>lerp(62,78,u),{lift:16,j:[.4],nail:false});
  hand.add(S.paper([sm([[318,-104],[390,-126],[480,-122],[590,-108],[640,-96],[640,186],[560,196],[470,190],[390,168],[340,112],[306,40],[296,-40]])],{color:GL[1],to:GL[2],lift:22,thick:6,edge:'#122a5a',plies:0,rich:false,rough:.4,res:1.4,px:0,py:0,paint:c=>{for(const[p,a]of[[[[330,-92],[430,-112],[560,-96],[620,-70],[600,60],[480,90],[360,50],[320,-30]],.55],[[[350,-80],[440,-96],[540,-80],[560,-20],[460,30],[370,0]],.5]]){c.save();c.globalAlpha=a;trace(c,[sm(p)]);c.fillStyle=a>.5?GL[0]:'#9cc4f6';c.fill();c.restore()}M.lines(c,[sm([[330,-44],[420,-52],[520,-30],[620,-20]],false),sm([[330,20],[420,18],[520,34],[620,50]],false),sm([[350,86],[430,96],[520,104],[620,112]],false)],{color:'#17387a',w:4,a:.32,taper:1})}}));
  hand.add(S.paper(G.rrect(610,-116,46,322,20),{color:'#86b6f2',to:GL[2],lift:16,thick:6,plies:0,rich:false,res:1.4,px:0,py:0}));
  fin([[-10,-66],[66,-104],[160,-118],[260,-98],[364,-46]],u=>lerp(56,76,Math.pow(u,.7)),{lift:18});fin([[0,0],[72,-34],[160,-46],[260,-30],[360,18]],u=>lerp(58,78,Math.pow(u,.7)),{lift:24});
  const p1=[fx(P1[0])+34,fy(P1[1])+30],p2=[fx(P2[0])+34,fy(P2[1])+30];
  hand.to(tPre-.1,{x:p1[0]+70,y:p1[1]+44,rot:14},Math.max(.4,tMas-tPre-.1),'soft').to(tMas-.12,{x:p1[0],y:p1[1]},.14,'in').to(tMas+.08,{x:p1[0]+26,y:p1[1]+18},.22,'out').to(tMas+.32,{x:p2[0]+44,y:p2[1]-14,rot:4},Math.max(.24,tTem-tMas-.48),'io').to(tTem-.12,{x:p2[0],y:p2[1]},.14,'in').to(tTem+.1,{x:p2[0]+30,y:p2[1]-10},.16,'out').to(tTem+.27,{x:p1[0]+40,y:p1[1]+20,rot:14},Math.max(.2,tRep-tTem-.4),'io').to(tRep-.12,{x:p1[0],y:p1[1]},.14,'in');
  for(const t of[tMas,tTem,tRep])S.sfx(t,'thud',.6);S.sfx(tPre,'whoosh',.4);
  gJ.add(soft(c=>{c.fillStyle=rad(c,560,930,330,900,[[0,'rgba(16,6,22,0)'],[1,'rgba(12,4,20,.80)']]);c.fillRect(-160,420,1400,1200)},[-160,420,1400,1200],1,{z:40,res:.2}));
  gJ.from(CUTJ,{s:6.2,x:'+='+(540-fx(TT[0])),y:'+='+(1010-fy(TT[1]-26))},.85,'soft').sfx(CUTJ,'whoosh',.8);
 }

 // ================= K. beat 9: two cliffs nobody has bridged, four small stones, and a compass that cannot choose =================
 const tSm=A('b9','small'),tNone=A('b9','none'),tTst=A('b9','tested'),tRtx=A('b9','retreatment'),tAga=A('b9','against'),tWt=A('b9','waiting'),inK=B.b9.t0-.14,tL=Math.max(tWt+.5,B.b10.t0-.36),OUTK=tL+.42;
 const SUN=[540,828],gK=S.group({order:11,px:540,py:960}),gSun=S.group({order:12.5,x:SUN[0],y:SUN[1],px:0,py:0}),gK2=S.group({order:13,px:540,py:1100});gK.show(inK).hide(OUTK);gSun.show(inK);gK2.show(inK).hide(OUTK);
 {const wob=(x,y,r,k,sd,n=96)=>[...Array(n)].map((_,i)=>{const a=i/n*TAU,q=r*(1+k*(Math.sin(a*3+sd)*.6+Math.sin(a*5-sd*1.7)*.4));return[x+Math.cos(a)*q*1.12,y+Math.sin(a)*q]});
  // evening sky in contour steps round the dial, with cut rays
  gK.add(S.paper(G.rect(-90,480,1260,1060),{z:-60,color:'#2a1c48',to:'#160f30',lift:40,thick:0,rim:0,rough:0,plies:0,rich:false,res:1,tex:.6,paint:c=>{
   const col=['#ffe9b0','#ffd286','#fbb263','#ee8d55','#d66a58','#b04f62','#80406a','#573363','#3a2756'];
   for(let k=8;k>=0;k--)M.cut(c,[wob(SUN[0],SUN[1],212+k*58+k*k*2.6,.05,k*.7+1)],{color:col[k],to:mix(col[k],'#2a1440',.28),lift:7,rim:1.4,rough:.7,tex:.6});
   c.save();c.globalCompositeOperation='screen';for(let i=0;i<36;i++){const a=i*10+3,w=i%2?1.1:2.2,g=c.createRadialGradient(SUN[0],SUN[1],190,SUN[0],SUN[1],i%2?520:760);g.addColorStop(0,'rgba(255,236,180,.55)');g.addColorStop(1,'rgba(255,190,120,0)');c.fillStyle=g;c.beginPath();c.moveTo(...pol(SUN[0],SUN[1],a-w*.4,180));c.lineTo(...pol(SUN[0],SUN[1],a-w,800));c.lineTo(...pol(SUN[0],SUN[1],a+w,800));c.lineTo(...pol(SUN[0],SUN[1],a+w*.4,180));c.fill()}c.restore()}}));
  // three ranges of table mountains, paler with distance
  const range=(y0,h,sd,[a,b,hi],o)=>{const r=rng(sd),p=[[-120,1560]];let x=-120;while(x<1220){const top=y0-h*(.25+r()*.75),w=70+r()*150,g=26+r()*60,lo=y0-h*.1*r();p.push([x,lo],[x+8,lo-(lo-top)*.38],[x+15,lo-(lo-top)*.40],[x+22,top+7],[x+30,top],[x+w-8,top+3],[x+w,top+10],[x+w+7,lo-(lo-top)*.42],[x+w+16,lo-(lo-top)*.38],[x+w+24,lo+4]);x+=w+g}p.push([1240,1560]);
   return S.paper([p],{color:a,to:b,lift:16,thick:4,plies:0,rich:false,rough:1.2,res:.95,tex:.6,paint:c=>{const N=noise1(sd),L=[],H=[];for(let y=y0-h;y<y0+240;y+=13){const q=[];for(let X=-120;X<=1220;X+=26)q.push([X,y+N(X/140+y)*7]);(Math.round(y/13)%3?L:H).push(q)}M.lines(c,L,{color:mix(b,'#1a0a24',.4),w:2.6,a:.34});M.lines(c,H,{color:hi,w:4,a:.35});wash(c,lin(c,0,y0,0,y0+230,[[0,'rgba(255,190,150,0)'],[1,'rgba(255,176,140,.42)']]))},...o})};
  gK.add(range(946,150,5,['#c9727a','#9a5470','#ffc6a0'],{z:-44}),range(1010,140,12,['#93486a','#653260','#e89a8c'],{z:-30}),range(1086,120,23,['#5d2f58','#3b1f48','#b86a80'],{z:-16}));
  gK.add(soft(c=>{c.fillStyle=lin(c,0,1080,0,1330,[[0,'rgba(255,196,160,0)'],[.5,'rgba(240,150,140,.55)'],[1,'rgba(120,60,100,.85)']]);c.fillRect(-120,1060,1320,460)},[-120,1060,1320,460],8,{z:-10,res:.25}));
  // the dial rises like an evening sun
  const cp=compass(200,{x:0,y:0,z:0,rot:66,bow:0,len:1.26,wide:1.3,res:1.6});gSun.add(cp);gSun.cp=cp;
  gSun.glow=S.dyn((c,t)=>{const k=t<tL?1:clamp(1-(t-tL)/.4);if(k<=0)return;c.save();c.globalAlpha*=k;c.globalCompositeOperation='screen';c.fillStyle=rad(c,0,0,196,330,[[0,'rgba(255,226,150,.75)'],[1,'rgba(255,190,110,0)']]);c.beginPath();c.arc(0,0,340,0,TAU);c.closePath();c.moveTo(197,0);c.arc(0,0,197,0,TAU,true);c.closePath();c.fill();c.restore()},{z:-2});gSun.add(gSun.glow);
  gSun.from(inK+.08,{y:'+=760'},.85,'soft');

  // rock: uneven beds, worn into flutes that catch the light on one side
  const bed=(c,P2,x0,x1,y,h,a,b,sd,X=q=>q,k=1)=>{const r=rng(sd),N=noise1(sd+3);M.cut(c,P2,{color:a,to:b,lift:9*k,rim:1.8,rough:1.5,tex:.8,paint:q=>{
     for(let i=0;i<3;i++){const v=y+h*(.24+i*.27)+r()*6,p=[];for(let x=x0;x<=x1;x+=15)p.push([X(x),v+N(x/43+i*9)*8*k]);M.lines(q,[p],{color:mix(b,'#2a0c1c',.4),w:(1.6+r()*2.2)*k,a:.42});M.lines(q,[p.map(([u,v2])=>[u,v2+2.6*k])],{color:mix(a,'#fff2d2',.55),w:1.5*k,a:.5})}
     let x=x0+r()*20*k;while(x<x1){const w=(9+r()*20)*k,l=h*(.42+r()*.7),y0=y+(r()>.6?h*.18:-2);q.fillStyle=mix(b,'#2a0a22',.5);q.globalAlpha=.5;open(q,[[X(x),y0],[X(x+w*.6),y0+l*.2],[X(x+w*.42),y0+l],[X(x+w*.12),y0+l*.7]]);q.fill();q.globalAlpha=.55;q.fillStyle=mix(a,'#fff2d6',.6);open(q,[[X(x+w*.6),y0+l*.2],[X(x+w*.42),y0+l],[X(x+w*.72),y0+l*.62]]);q.fill();q.globalAlpha=1;x+=w+(16+r()*46)*k}
     for(let i=0;i<(x1-x0)*h/900;i++){const u=x0+r()*(x1-x0),v=y+r()*h;q.fillStyle=r()>.5?'rgba(255,238,208,.5)':'rgba(40,10,30,.4)';q.beginPath();q.ellipse(X(u),v,(.8+r()*2)*k,(.6+r()*1.2)*k,0,0,7);q.fill()}}})};
  const BANDS=[[1036,52,'#f0c98c','#c98a50'],[1084,40,'#dc8a4e','#a2512e'],[1120,40,'#f2bd80','#bb7444'],[1154,58,'#c45a40','#7c2a2c'],[1208,40,'#e2a06a','#a65a3c'],[1244,58,'#9c3f48','#5a2238'],[1298,48,'#bf6a50','#70323a'],[1342,220,'#5a2844','#2a1230']];
  const cliff=(dir,sd)=>{const N=noise1(sd),X=x=>dir>0?x:1080-x,off=BANDS.map((_,i)=>[-4,-26,4,-22,-6,-40,-16,-52][i]+N(i*3.1)*10),ed=(i,y)=>316-(y-1036)*.15+off[i]+N(y/13+i*5)*13+N(y/4.5+i*9)*4,top=x=>1036+N(x/70)*8+N(x/19)*3,pts=[];for(let x=-110;x<=300;x+=10)pts.push([x,top(x)]);BANDS.forEach(([y,h],i)=>{for(let k=0;k<=8;k++)pts.push([ed(i,y+h*k/8),Math.max(y+h*k/8,1037)])});const OUT=[[...pts,[180,1580],[-110,1580]].map(([x,y])=>[X(x),y])];
   const g=S.group({px:X(100),py:1200});g.add(S.paper(OUT,{color:'#7a3438',to:'#3a1a34',lift:46,thick:14,edge:'#1c0a1e',plies:0,rich:false,rough:.9,res:1.2,tex:.6,paint:c=>{const r=rng(sd+4);for(let i=BANDS.length-1;i>=0;i--){const[y,h,a,b]=BANDS[i],T=[],E2=[];for(let x=-120;x<=290;x+=10)T.push([x,i?y+N(x/52+i*7)*11+N(x/15+i)*4:top(x)]);for(let k=0;k<=8;k++){const q=y+(h+26)*k/8;E2.push([ed(i,Math.min(q,y+h)),q])}
     bed(c,[[...T,...E2,[-120,y+h+26]].map(([x,q])=>[X(x),q])],-120,340,y,h,a,b,sd*7+i,X)}
     // fossils
     for(const[x,y,s,ro]of dir>0?[[70,1246,.10,24],[238,1284,.075,-60]]:[[44,1262,.095,-30],[214,1232,.07,70]]){M.hole(c,G.tf(G.offset(MOL,14),{x:X(x),y,s,rot:ro}),{color:'#4c1c30',to:'#2a0e20',depth:4});M.cut(c,G.tf(MOL,{x:X(x),y,s,rot:ro}),{color:'#f6e8c8',to:'#c79c6c',lift:2,rim:1,rough:.3})}
     wash(c,lin(c,X(330),0,X(-60),0,[[0,'rgba(255,214,150,.30)'],[.3,'rgba(255,190,120,0)'],[1,'rgba(26,6,34,.62)']]));wash(c,lin(c,0,1230,0,1420,[[0,'rgba(24,8,34,0)'],[1,'rgba(24,8,34,.72)']]))}}));
   // a mat of dry turf hangs over the brink
   {const r=rng(sd+9),p=[];for(let x=-110;x<=312;x+=9)p.push([x,top(x)-7-r()*3]);const q=[];for(let x=316;x>=-110;x-=8)q.push([x,top(Math.min(300,x))+7+(r()>.55?r()*17:r()*5)]);g.add(S.paper([[...p,...q].map(([x,y])=>[X(x),y])],{color:'#c9a04a',to:'#7c5a2c',lift:12,thick:3,edge:'#3a2416',plies:0,rich:false,rough:1.2,res:1.3,tex:1,paint:c=>{const L=[];for(let i=0;i<150;i++){const x=-100+r()*410,y=top(x)-6+r()*10;L.push([[X(x),y],[X(x+(r()-.5)*6),y+6+r()*9]])}M.lines(c,L,{color:'#5e4420',w:1.7,a:.5,taper:1});M.lines(c,L.map(l=>l.map(([x,y])=>[x+3,y-2])),{color:'#ffe29a',w:1.3,a:.5,taper:1})}}))}
   // dry grass along the edge
   g.add(S.dyn(c=>c.drawImage(gr(),dir>0?-60:660,960,480,100),{z:1}));const r=rng(sd),gr=sprite(480,100,dir>0?60:-660,-960,1.6,c=>{for(let k=0;k<17;k++){const x=X(-30+r()*330),n=4+Math.floor(r()*4),L=[];for(let j=0;j<n;j++){const a=(j/(n-1)-.5)*1.5+(r()-.5)*.3,l=16+r()*24;L.push([[x,1040],[x+Math.sin(a)*l*.5,1040-l*.6],[x+Math.sin(a)*l,1040-Math.cos(a)*l*.9]])}M.lines(c,L.map(p=>p.map(([x,y])=>[x+2,y+2.4])),{color:'#2a0c24',w:4,a:.5,taper:1});M.lines(c,L,{color:r()>.5?'#e8b45c':'#c98242',w:3.4,a:1,taper:1})}});
   return g};
  const cL=cliff(1,31),cR=cliff(-1,47);gK2.add(cL,cR);
  // what stands on them: the retreatment file, and a watch that only counts
  const fl=K.file(S,{x:128,y:1052,s:.64,rot:-7,z:6});cL.add(fl);
  const wc=S.group({x:938,y:928,rot:9,z:6});cR.add(wc);const WR=92;
  wc.add(S.dyn(c=>{const p=[];for(let i=0;i<=14;i++){const u=i/14;p.push([8+u*150,-WR*1.42+Math.sin(u*3)*34+u*60])}p.forEach(([x,y],i)=>{c.save();c.translate(x,y);c.rotate(.5+i*.2);for(const[d,cl,w]of[[3,'rgba(10,4,20,.5)',7],[0,'#8a5416',6.4],[-.8,'#f1c364',3.6]]){c.strokeStyle=cl;c.lineWidth=w;c.beginPath();c.ellipse(0,d,9.5,i%2?3:6,0,0,7);c.stroke()}c.restore()})},{}),
   S.paper(G.add(G.ellipse(0,-WR*1.34,WR*.25,WR*.25,48),G.ellipse(0,-WR*1.34,WR*.16,WR*.16,48)),{color:'#c98a2a',lift:12,thick:4,plies:0,rich:false,rough:.2,res:1.6,paint:c=>brass(c,0,-WR*1.34,0,WR*.27,{ph:30})}),S.paper(G.rrect(-13,-WR*1.2,26,26,6),{color:'#b97a22',lift:8,thick:3,plies:0,rich:false,rough:.2,res:1.6,paint:c=>{for(let i=-2;i<=2;i++){c.fillStyle='rgba(70,34,6,.6)';c.fillRect(i*5-1,-WR*1.2,2,26)}}}),
   S.paper(G.ellipse(0,0,WR,WR,120),{color:'#a86d20',lift:26,thick:9,edge:'#2c1608',plies:0,rich:false,rough:0,res:1.8,paint:c=>{brass(c,0,0,0,WR+3,{ph:-60});M.cut(c,G.ellipse(0,0,WR*.9,WR*.9,100),{color:'#d9a03a',lift:3,rough:0,rim:1,paint:q=>brass(q,0,0,0,WR,{ph:20})});M.hole(c,G.ellipse(0,0,WR*.8,WR*.8,100),{color:'#fffaf0',to:'#dccca8',depth:7,rough:0,lip:'rgba(255,240,200,.9)',paint:q=>{for(let i=0;i<60;i++){const a=i*6,m=i%5===0;q.strokeStyle='#1c2c50';q.lineWidth=m?4.4:1.4;q.beginPath();q.moveTo(...pol(0,0,a,WR*(m?.58:.68)));q.lineTo(...pol(0,0,a,WR*.73));q.stroke()}hoop(q,0,WR*.34,WR*.19,1.4,'#1c2c50',.8);for(let i=0;i<12;i++){q.strokeStyle='#1c2c50';q.lineWidth=1;q.beginPath();q.moveTo(...pol(0,WR*.34,i*30,WR*.15));q.lineTo(...pol(0,WR*.34,i*30,WR*.19));q.stroke()}}})}}));
  const hd=(l,w,col,rot)=>{const n=S.group({rot});n.add(S.paper(`M0 ${-l} L${w} ${-l*.35} L${w*.4} 10 L${-w*.4} 10 L${-w} ${-l*.35}Z`,{color:col,to:mix(col,'#000820',.3),lift:4,thick:1,plies:0,rich:false,rough:0,res:2,px:0,py:0}));return n},h1=hd(WR*.42,6,'#1d3768',300),h2=hd(WR*.64,4.6,'#1d3768',40);wc.add(h1,h2);h2.to(inK,{rot:760},tL-inK,'lin');h1.to(inK,{rot:360},tL-inK,'lin');
  wc.add(S.paper(G.ellipse(0,0,6,6,24),{color:'#f1c364',lift:2,thick:1,plies:0,rich:false,rough:0,res:2}),S.dyn(c=>{c.fillStyle=lin(c,-WR,-WR,WR*.4,WR*.4,[[0,'rgba(255,255,255,.55)'],[.4,'rgba(255,255,255,.12)'],[.41,'rgba(255,255,255,0)']]);c.beginPath();c.arc(0,0,WR*.79,0,7);c.fill()}));
  // name boards on the cliff faces
  const board=(txt,x,y,w,rot,par)=>{const g=S.group({x,y,rot,z:10,py:-70});par.add(g);g.add(S.dyn(c=>{for(const s of[-1,1])for(const[d,cl,wd]of[[3,'rgba(16,4,20,.5)',7],[0,'#7c5128',6],[-1,'#d8a868',2.4]]){c.strokeStyle=cl;c.lineWidth=wd;c.beginPath();c.moveTo(s*(w/2-26),-34+d);c.lineTo(s*(w/2-60),-78+d);c.stroke()}M.cut(c,G.ellipse(-(w/2-60),-79,7,7,16),{color:'#e8c070',to:'#8a5416',lift:3,rough:0});M.cut(c,G.ellipse(w/2-60,-79,7,7,16),{color:'#e8c070',to:'#8a5416',lift:3,rough:0})}),
    S.paper([[[-w/2,-36],[-w/2+9,-43],[w/2-5,-41],[w/2+4,-20],[w/2-3,10],[w/2+3,38],[-w/2+6,43],[-w/2-5,20],[-w/2+3,-8]]],{color:'#8a5a34',to:'#54301c',lift:18,thick:8,edge:'#1f0e08',plies:0,rich:false,rough:1,res:1.7,paint:c=>{walnut(c,-w/2-8,-46,w+16,92,x|0);for(const s of[-1,1])M.cut(c,G.ellipse(s*(w/2-16),-26,4,4,14),{color:'#d9b070',to:'#6a4420',lift:2})}}),S.text(txt,{size:58,color:'#fff0cf',to:'#f0cf92',weight:800,ls:-.02,lift:5,thick:2,x:0,y:2}));return g};
  const bA=board('Retreat',146,1156,262,-2.4,cL),bB=board('Wait',936,1156,206,2,cR);bA.sway({rot:.8,period:3.1});bB.sway({rot:.9,period:2.7,phase:1});
  // the bridge that was never finished
  const stub=sprite(230,250,40,120,2,c=>{ // posts, five planks, frayed rope
   const Y=u=>6+u*u*26,PL=[[20,0],[46,0],[72,1],[98,3]];const rope=(p,w)=>{M.lines(c,[p.map(([x,y])=>[x+3,y+5])],{color:'#1c0a1e',w:w+2,a:.5});M.lines(c,[p],{color:'#7c5128',w,a:1});M.lines(c,[p.map(([x,y])=>[x-.6,y-1.2])],{color:'#e2b878',w:w*.4,a:.9})};
   rope(sm([[0,-66],[40,-34],[84,-22],[120,-26],[138,-8],[142,30]],false),6);
   for(const[x,r]of PL){c.save();c.translate(x,Y(x/110));c.rotate(r*.04);M.cut(c,[[[-11,-7],[11,-8],[12,9],[-10,10]]],{color:'#b07a48',to:'#6a3f22',lift:6,rough:.5,rim:1.2});M.lines(c,[[[-8,-2],[9,-3]],[[-8,4],[9,3]]],{color:'#3a1c10',w:1.4,a:.5});c.restore()}
   for(const x of[20,46,72,98])rope([[x,-44+x*.18],[x,Y(x/110)-4]],3.4);
   // the last planks hang loose
   for(const[x,y,a]of[[128,42,1.15],[140,74,1.4]]){c.save();c.translate(x,y);c.rotate(a);M.cut(c,[[[-13,-7],[12,-8],[12,8],[-12,9]]],{color:'#a06c3e',to:'#5a341c',lift:5,rough:.8,rim:1.2});c.restore()}
   rope([[104,30],[122,42],[134,74],[137,104]],4);
   for(const x of[-6,8]){M.cut(c,[[[x-9,-78],[x+8,-80],[x+9,34],[x-9,34]]],{color:'#9a6438',to:'#4f2c18',lift:9,rough:.6,rim:1.4,paint:q=>walnut(q,x-12,-84,24,120,x+30)});}for(const y of[-62,-54,-46])M.lines(c,[[[-17,y],[18,y-1]]],{color:'#d9ae6c',w:5,a:1})});
  for(const[dir,cg]of[[1,cL],[-1,cR]]){const g=S.group({x:dir>0?296:784,y:1044,sx:dir,z:12,px:0,py:0});cg.add(g);g.add(S.dyn(c=>c.drawImage(stub(),-40,-120,230,250),{}));g.o.rot=dir>0?-74:74;g.to(tNone-.05+(dir>0?0:.1),{rot:0},.62,'bounce').sway({rot:1.1,period:2.3,phase:dir});S.sfx(tNone+.2+(dir>0?0:.1),'thud',.6)}
  gK2.add(S.dyn((c,t)=>{const k=clamp((t-tTst-.1)/.3)*clamp((tL-.12-t)/.16);if(k<=0)return;c.save();c.globalAlpha*=k*(.6+.4*pulse(t,[tTst+.1,tRtx,tAga,tWt],.1,.6));c.setLineDash([15,13]);c.lineCap='round';for(const[dy,cl,w]of[[4,'rgba(30,6,30,.6)',6],[0,'#fff3d4',5]]){c.strokeStyle=cl;c.lineWidth=w;for(const y of[1058,1086]){c.beginPath();c.moveTo(444,y+dy);c.quadraticCurveTo(540,y+15+dy,636,y+dy);c.stroke()}}c.restore()},{z:14}));
  // four small buttes in the gap, each as wide as its study is large (area scale), none of them near the brink
  [[78,390,0,64],[53,520,1,56],[19,620,2,42],[8,690,3,40]].forEach(([n,x,i,fs])=>{const w=Math.max(46,Math.sqrt(n)*14.4),top=1134+i*14,h=160,N=noise1(n),e=(y,d)=>w/2+4*Math.min(1,y/14)-3+N(y/9+d*7)*5+(y>30&&y<96?-3:y>=96?5:0),g=S.group({x,y:top,z:16,px:0,py:h});gK2.add(g);const L=[],R=[];for(let y=0;y<=h;y+=6){L.push([-e(y,1),y]);R.push([e(y,2),y])}const T=[];for(let u=-w/2+8;u<w/2-6;u+=8)T.push([u,-3+N(u/9)*2.6]);
   g.add(S.paper([[...L.reverse(),...T,...R]],{color:'#8c3a42',to:'#4a1c36',lift:22,thick:8,edge:'#26102a',plies:0,rich:false,rough:.8,res:1.8,paint:c=>{for(const[y,k,a,b]of[[96,80,'#a5464a','#5e2440'],[26,78,'#cf6a48','#8c3a34'],[-8,38,'#f6cf94','#cf9258']]){const q=[];for(let u=-w/2-14;u<=w/2+14;u+=7)q.push([u,y+(y>0?N(u/16+y)*5:0)]);bed(c,[[...q,[w/2+14,y+k+12],[-w/2-14,y+k+12]]],-w/2-10,w/2+10,y,k,a,b,n+y,v=>v,.6)}
    wash(c,lin(c,-w/2,0,w/2,0,[[0,'rgba(255,220,160,.28)'],[.4,'rgba(255,200,140,0)'],[1,'rgba(40,8,40,.42)']]));wash(c,lin(c,0,84,0,h,[[0,'rgba(104,40,84,0)'],[1,'rgba(96,36,80,.8)']]))}}),S.text(String(n),{size:fs,color:'#fff4d6',to:'#ffe2a6',weight:800,ls:-.04,lift:6,thick:2,x:0,y:38+fs*.36}));
   g.from(tSm-.62+i*.17,{y:'+=230'},.5,'back').sfx(tSm-.5+i*.17,'thud',.4);g.exit(tL-.2,{y:'+=260'},.3,'in')});
  gK2.add(soft(c=>{c.fillStyle=lin(c,0,1200,0,1300,[[0,'rgba(150,74,112,0)'],[.5,'rgba(104,48,92,.72)'],[1,'rgba(44,20,58,.96)']]);c.beginPath();sm([[250,1262],[330,1236],[430,1256],[540,1232],[650,1254],[760,1234],[850,1262],[900,1560],[200,1560]]).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill()},[120,1160,860,420],11,{z:18,res:.4}));
  const lb=label('painful cases studied',540,1290,tSm+.12,tL-.24,{size:42,order:62});
  // moves
  cL.from(inK+.05,{x:'-=520'},.62,'out');cR.from(inK+.05,{x:'+=520'},.62,'out');cL.to(tL-.16,{x:'-=560',rot:-3},.46,'in');cR.to(tL-.16,{x:'+=560',rot:3},.46,'in');
  gK.from(inK,{y:'+=960'},.5,'out').sfx(inK,'slide',.8);
  cp.needle.to(inK+.6,{rot:24},1.1,'io').to(tNone,{rot:-30},.7,'io').to(tRtx-.22,{rot:-84},.62,'back').to(tAga,{rot:20},.5,'io').to(tWt-.1,{rot:84},.55,'back').to(tWt+.45,{rot:30},.5,'io').sfx(tRtx,'tick',.6).sfx(tWt+.05,'tick',.6);
  for(const[b,t]of[[bA,tRtx],[bB,tWt]])b.to(t,{s:1.12},.13,'out').to(t+.14,{s:1},.45,'spring');
  gK2.add(soft(c=>{for(const[d,col]of[[44,'#4a2050'],[18,'#26102e'],[0,'#10081c']]){c.fillStyle=col;c.beginPath();sm([[-320,1240-d],[-30,1290-d],[80+d,1370-d*.4],[210+d,1440],[210,1800],[-320,1800]]).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill();c.beginPath();sm([[1400,1230-d],[1120,1286-d],[1010-d,1368-d*.4],[880-d,1440],[880,1800],[1400,1800]]).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill()}},[-340,1140,1780,680],13,{z:74}));
  gK2.add(soft(c=>{c.fillStyle=rad(c,540,860,300,860,[[0,'rgba(16,6,34,0)'],[1,'rgba(12,4,28,.72)']]);c.fillRect(-160,420,1400,1200)},[-160,420,1400,1200],1,{z:60,res:.2}));
 }

 // ================= L. beat 10: one brass instrument, three windows to look through, one needle =================
 const tNei=A('b10','neighbors'),tMuL=A('b10','muscles'),tReL=A('b10','Retreat'),tFin=A('b10','findings'),tPoi=A('b10','point'),tToo=A('b10','tooth');
 const HUB=[540,780],gL=S.group({order:11.5,px:540,py:960}),gL1=S.group({order:12,px:540,py:960}),gL3=S.group({order:14,px:540,py:960});for(const g of[gL,gL1,gL3])g.show(tL-.12);
 {const W1=[212,836,163,26],W2=[868,836,163,26],W3=[540,1114,180,28];
  // a night-blue survey sheet opens like an iris behind the dial
  const bg=sprite(1260,1000,90,-500,1.1,c=>{wash(c,lin(c,0,500,0,1500,[[0,'#16224a'],[1,'#0a1130']]));const N=noise1(5),ring=(r,k)=>[...Array(120)].map((_,i)=>{const a=i/120*TAU,q=r*(1+.10*Math.sin(a*3+k*.35)+.05*Math.sin(a*5-k*.6)+.03*Math.sin(a*8+k));return[540+Math.cos(a)*q*1.25,960+Math.sin(a)*q*.92]});
    for(let k=10;k>=0;k--){const p=ring(150+k*62,k);M.cut(c,[p],{color:mix('#4a76b4','#131f47',Math.min(1,.12+k/8.5)),to:mix('#294b86','#0b1233',Math.min(1,.12+k/8.5)),lift:8,rim:1.2,rough:.8,tex:.7});if(k%3===1){c.strokeStyle='rgba(236,186,92,.75)';c.lineWidth=2;c.beginPath();G.offset([p],-7)[0].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.stroke()}}
    const L=[];for(let i=0;i<32;i++)L.push([pol(HUB[0],HUB[1],i*11.25,120),pol(HUB[0],HUB[1],i*11.25,1200)]);M.lines(c,L.filter((_,i)=>i%2===0),{color:'#f2dca4',w:1.5,a:.24});M.lines(c,L.filter((_,i)=>i%2),{color:'#f2dca4',w:1,a:.13});
    // soundings and small crosses, as on a chart
    const r=rng(8);for(let i=0;i<46;i++){const x=30+r()*1020,y=640+r()*720;c.strokeStyle='rgba(242,220,164,.4)';c.lineWidth=1.8;c.beginPath();c.moveTo(x-6,y);c.lineTo(x+6,y);c.moveTo(x,y-6);c.lineTo(x,y+6);c.stroke()}
    wash(c,rad(c,540,940,240,860,[[0,'rgba(255,214,150,.10)'],[.4,'rgba(6,8,30,0)'],[1,'rgba(4,5,22,.74)']]))});
  gL.add(S.dyn((c,t)=>{const u=clamp((t-tL+.12)/.62),R=lerp(150,860,E.io(u));if(u<=0)return;c.save();if(u<1){c.save();c.shadowColor='rgba(6,4,24,.75)';c.shadowBlur=40;c.fillStyle='#0c1434';c.beginPath();c.arc(540,lerp(828,900,u),R,0,TAU);c.fill();c.restore();c.beginPath();c.arc(540,lerp(828,900,u),R,0,TAU);c.clip()}c.drawImage(bg(),-90,500,1260,1000);c.restore();if(u<1){brass(c,540,lerp(828,900,u),R-3,R+9,{ph:-50});}},{z:-30}));
  S.sfx(tL-.1,'whoosh',.7);

  // a brass window
  const win=([x,y,r,w],content,o={})=>{const g=S.group({x,y,z:o.z||0,px:0,py:0}),R=r+w;g.add(S.paper(G.ellipse(0,0,R,R,180),{color:'#a86d20',lift:30,thick:11,edge:'#2c1608',plies:0,rich:false,rough:0,res:1.7,tex:.35,px:0,py:0,paint:c=>{brass(c,0,0,0,R+3,{ph:-62});
    for(let i=0;i<150;i++){const a=i*2.4;c.strokeStyle='rgba(58,30,6,.5)';c.lineWidth=1.7;c.beginPath();c.moveTo(...pol(0,0,a,R-6));c.lineTo(...pol(0,0,a,R+1));c.stroke()}
    M.cut(c,G.add(G.ellipse(0,0,R-7,R-7,160),G.ellipse(0,0,r-8,r-8,160)),{color:'#d9a03a',lift:4,rough:0,rim:1.2,tex:.25,paint:q=>brass(q,0,0,0,R,{ph:-20})});
    for(let i=0;i<16;i++){const p=pol(0,0,i*22.5+11,r+w*.42);M.cut(c,G.ellipse(p[0],p[1],4.6,4.6,16),{color:'#ffe7a0',to:'#8a5416',lift:2,rough:0,rim:.8});M.lines(c,[[[p[0]-3,p[1]-1.6],[p[0]+3,p[1]+1.6]]],{color:'#5c350c',w:1.3,a:.8})}
    hoop(c,0,0,r+3,2,'rgba(70,36,8,.7)');M.hole(c,G.ellipse(0,0,r,r,160),{color:'#16264c',to:'#0b1430',depth:15,rough:0,lip:'rgba(255,238,190,.95)',paint:content})}}));
   return g};
  const glare=r=>S.dyn(c=>{c.save();c.beginPath();c.arc(0,0,r-2,0,TAU);c.clip();c.fillStyle=lin(c,-r,-r,r*.5,r*.5,[[0,'rgba(226,240,255,.26)'],[.34,'rgba(226,240,255,.08)'],[.35,'rgba(226,240,255,0)'],[1,'rgba(226,240,255,0)']]);c.fillRect(-r,-r,2*r,2*r);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3.4;c.lineCap='round';c.beginPath();c.arc(0,0,r-12,Math.PI*1.08,Math.PI*1.32);c.stroke();c.restore()},{z:6});
  const veil=(r,t0,z)=>S.dyn((c,t)=>{const k=1-clamp((t-t0+.05)/.3);if(k<=0)return;c.fillStyle=`rgba(6,8,34,${.52*k})`;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()},{z});
  const flash=(r,ts)=>S.dyn((c,t)=>{const k=pulse(t,ts,.08,.7);if(k<.02)return;c.save();c.globalCompositeOperation='screen';c.globalAlpha*=k;const g=c.createRadialGradient(0,0,r*.9,0,0,r*1.55);g.addColorStop(0,'rgba(255,226,150,.9)');g.addColorStop(1,'rgba(255,190,100,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r*1.6,0,TAU);c.fill();c.restore()},{z:-1});
  // window 1: the teeth on either side
  const nat=(c,{sick=0}={})=>{M.cut(c,MOL,{color:'#fff8ea',to:'#d9b688',lift:16,rough:.5,rim:2.4,paint:q=>{M.cut(q,G.offset(MOL,-14),{color:'#fdeccc',to:'#d2a874',lift:3,rim:1.4,rough:.4});q.fillStyle=lin(q,0,-60,0,330,[[0,'rgba(214,160,96,0)'],[.12,'rgba(224,176,112,.75)'],[1,'rgba(180,120,66,.9)']]);q.fillRect(-220,-60,440,420)}});M.hole(c,PUL,{color:sick?'#ff5a48':'#e8747c',to:sick?'#a01e2c':'#a83a4c',depth:9,rough:.4});if(sick){M.hole(c,[sm([[-196,-170],[-172,-206],[-140,-196],[-112,-176],[-100,-146],[-116,-118],[-150,-112],[-184,-136]])],{color:'#7a4424',to:'#2a120a',depth:11,rough:1.4});M.hole(c,[sm([[-180,-168],[-160,-190],[-136,-180],[-120,-150],[-140,-128],[-168,-140]])],{color:'#3a190e',to:'#0c0402',depth:8,rough:1.4})}};
  const at=(c,x,y,s,f)=>{c.save();c.translate(x,y);c.scale(s,s);f(c);c.restore()};
  const w1=win(W1,c=>{const r=W1[2],s=.292,Y=2;wash(c,rad(c,-20,-40,10,240,[[0,'#5fb0bc'],[.55,'#2c6c88'],[1,'#123454']]));
    const RT=[-398,0,398].map(d=>G.tf(MOL,{x:d*s,y:Y,s}));const dd=sdf(RT.flat());
    M.cut(c,[[...[...Array(22)].map((_,i)=>[-170+i*16,Y+34*s-5*Math.abs(Math.cos((i*16-170)/ (398*s)*Math.PI))]),[180,200],[-180,200]]],{color:'#f0d6a2',to:'#b98a56',lift:8,rough:.8,paint:q=>sponge(q,cells(-170,Y+22,340,150,20,4,{strut:4,keep:([x,y])=>dd(x,y)>5&&y>Y+30}),{depth:4})});
    at(c,-398*s,Y,s,q=>nat(q));at(c,398*s,Y,s,q=>nat(q,{sick:1}));at(c,0,Y,s,q=>mini(q));
    M.cut(c,[[...[...Array(40)].map((_,i)=>{const x=-170+i*9;return[x,Y-60*s-9*Math.abs(Math.sin(x/(398*s)*Math.PI))]}),...[...Array(40)].map((_,i)=>{const x=181-i*9;return[x,Y+14*s+3*Math.sin(x/13)]})]],{color:'#ee8a90',to:'#b04a5c',lift:5,rough:.4,a:.96});
    {const m=G.offset(G.tf(MOL,{x:0,y:Y,s}),3);c.save();trace(c,m);c.clip();c.fillStyle='rgba(12,22,58,.60)';c.fillRect(-90,-r,180,2*r);c.restore()}wash(c,rad(c,0,0,70,170,[[0,'rgba(8,10,34,0)'],[1,'rgba(8,10,34,.6)']]))});
  // window 2: the two muscles that close the jaw, and a fingertip
  const w2=win(W2,c=>{wash(c,rad(c,-30,-50,10,250,[[0,'#a35468'],[.5,'#62304f'],[1,'#241234']]));const s=.445;at(c,-520*s,-938*s,s,q=>{
     M.cut(q,[sm([[330,740],[420,640],[560,590],[700,610],[800,700],[820,820],[760,900],[660,930],[640,1000],[600,1010],[560,930],[430,930],[350,900],[320,820]])],{color:'#f0dbb0',to:'#b98c5e',lift:16,rough:1.2,paint:k=>{for(const[d,a,b]of[[-16,'#f6e6c4','#c79c6a'],[-36,'#fbf0d6','#d6ae7c']])M.cut(k,G.offset([sm([[330,740],[420,640],[560,590],[700,610],[800,700],[820,820],[760,900],[660,930],[640,1000],[600,1010],[560,930],[430,930],[350,900],[320,820]])],d),{color:a,to:b,lift:4,rough:.8})}});
     const MD=[[...sm([[250,1120],[262,1210],[290,1258],[372,1262],[462,1238],[556,1200],[606,1140],[628,1050],[646,972],[655,926],[640,904],[614,908],[606,944],[578,976],[550,966],[528,924],[506,922],[494,966],[490,1030],[478,1092]],false),[470,1100],[270,1100]]];M.cut(q,MD,{color:'#f3dfb2',to:'#b78754',lift:14,rough:1,paint:k=>sponge(k,cells(260,1112,280,120,27,4,{strut:5.4,keep:([x,y])=>y>1122&&y<1232-(x-300)*.14}),{depth:4})});
     for(const[x,f]of[[322,0],[388,1],[454,0]])at(q,x,1096,.165,k=>f?mini(k):nat(k));
     const a=[];for(let i=0;i<=16;i++){const h=lerp(-168,-24,i/16)*RAD;a.push([556+204*Math.cos(h),836+222*Math.sin(h)])}const z=[[492,956],[548,956]],o={belly:-24,bow:0};M.cut(q,hull(a,z,o),{color:'#8c2230',to:'#4a0f20',lift:16,rough:.8,paint:k=>flesh(k,a,z,{n:12,seed:6,...o,tend:.13,fine:2,wob:3,light:.3})});
     const a2=[[430,926],[500,934],[590,924]],z2=[[486,1206],[552,1196],[616,1140]],o2={belly:44,bow:-10};M.cut(q,hull(a2,z2,o2),{color:'#8c2230',to:'#4a0f20',lift:20,rough:.8,paint:k=>flesh(k,a2,z2,{n:7,seed:12,...o2,tend:.16,fine:2,wob:2,light:.35})});
     M.cut(q,[sm([[336,904],[360,884],[400,890],[470,902],[566,896],[684,876],[690,914],[570,938],[480,946],[420,942],[384,950],[350,934]])],{color:'#f8e8c4',to:'#c4965f',lift:16,rough:.6});
     // two gloved fingertips on the masseter
     for(const[x0,y0,x1,y1]of[[556,1036,1010,948],[562,1098,1016,1032]]){const d=Math.atan2(y1-y0,x1-x0),n=[-Math.sin(d)*27,Math.cos(d)*27],p=[];for(let k=0;k<=10;k++){const h=d+Math.PI/2+k/10*Math.PI;p.push([x0+Math.cos(h)*27,y0+Math.sin(h)*27])}M.cut(q,[[...p,[x1-n[0],y1-n[1]],[x1+n[0],y1+n[1]]]],{color:'#5c96e6',to:'#2a57a8',lift:16,rough:.3,rim:2,paint:k=>{k.save();k.translate(x0,y0);k.rotate(d);k.fillStyle='rgba(190,220,255,.6)';k.beginPath();k.roundRect(-12,-20,470,13,6);k.fill();k.fillStyle='rgba(20,48,110,.35)';for(const u of[96,104,112]){k.fillRect(u,-24,3,48)}k.fillStyle='rgba(214,234,255,.8)';k.beginPath();k.roundRect(-16,-9,34,18,9);k.fill();k.restore()}})}});
    wash(c,rad(c,0,0,80,170,[[0,'rgba(20,6,28,0)'],[1,'rgba(20,6,28,.55)']]))});
  // window 3: that tooth, in its bone
  const TS=.375,TY=-26,LP=[-106*TS,TY+322*TS],TIN=G.tf(MOL,{x:0,y:TY,s:TS}),dT=sdf(TIN),big3=sprite(480,740,240,350,1.05,c=>mini(c));
  const w3=win(W3,c=>{wash(c,rad(c,0,-20,20,230,[[0,'#a9bddb'],[.6,'#6f87ae'],[1,'#2c3f68']]));sponge(c,cells(-190,-64,380,260,31,9,{strut:5,keep:([x,y])=>dT(x,y)>9&&y>-34}),{a:'#3f5686',b:'#1d2e56',d:'#0a1330',depth:7,k:.64});
    M.cut(c,[[[-190,-190],[190,-190],[190,-46],...[...Array(30)].map((_,i)=>{const x=190-i*13;return[x,-34-6*Math.sin(x/46)]}),[-190,-40]]],{color:'#2a4a7c',to:'#152a52',lift:-0,rim:0,rough:.8,paint:q=>wash(q,rad(q,30,-140,10,240,[[0,'#7fb0d8'],[.5,'#3a6496'],[1,'#172c56']]))});
    M.cut(c,[[...[...Array(40)].map((_,i)=>{const x=-190+i*10;return[x,TY-52*TS-4+3*Math.sin(x/17)]}),...[...Array(40)].map((_,i)=>{const x=200-i*10;return[x,TY+18*TS+4+3*Math.sin(x/21)]})]],{color:'#8fa9cc',to:'#5c78a6',lift:5,rough:.5});
    M.hole(c,G.offset(TIN,5),{color:'#16264a',to:'#0a1430',depth:6,rough:.5});
    wash(c,rad(c,0,0,100,200,[[0,'rgba(6,8,30,0)'],[1,'rgba(6,8,30,.6)']]))},{z:4});
  gL1.add(w1,w2,w3);
  // the finding at one root tip
  const LF=k=>[sm([...Array(12)].map((_,i)=>{const a=i/12*TAU,m=1+.12*Math.sin(a*2+.6)+.07*Math.sin(a*5+1);return[Math.cos(a)*50*k*m,Math.sin(a)*41*k*m+5]}))],lg=S.group({x:LP[0],y:LP[1],z:2,px:0,py:0});w3.add(lg);
  lg.add(S.dyn((c,t)=>{c.globalCompositeOperation='screen';c.globalAlpha*=.5+.5*pulse(t,[tFin,tPoi,tToo],.1,.6);c.fillStyle=rad(c,0,6,8,118,[[0,'rgba(255,110,70,.95)'],[.4,'rgba(255,60,50,.45)'],[1,'rgba(255,40,40,0)']]);c.beginPath();c.arc(0,6,118,0,7);c.fill();c.globalCompositeOperation='source-over'}),
   S.paper(LF(1),{color:'#5c1a2c',to:'#2c0a18',shadow:0,lift:0,thick:0,rim:0,plies:0,rich:false,rough:.8,res:2.4,px:0,py:0,paint:c=>{[[1,'#7a2434','#3a0e1e',7],[.78,'#a42a34','#5c1020',6],[.56,'#d8463e','#8a1c2c',6],[.36,'#ff7a50','#c03a32',5],[.18,'#ffd08a','#ff8a56',4]].forEach(([k,a,b,d])=>M.hole(c,LF(k),{color:a,to:b,depth:d,rough:1,tex:.5,lip:'rgba(255,206,170,.65)'}))}}));
  w3.add(S.dyn(c=>c.drawImage(big3(),-240*TS,TY-350*TS,480*TS,740*TS),{z:3}));
  lg.from(tFin-.05,{s:.05,a:0},.5,'back').sfx(tFin,'thud',.6);
  for(const[w,r,t]of[[w1,W1[2],tNei],[w2,W2[2],tMuL],[w3,W3[2],tReL]])w.add(veil(r,t,4),glare(r),flash(r,w===w3?[tFin,tPoi,tToo]:[t]));
  // they unfold from behind the dial
  w1.from(tL-.04,{x:540,y:800,s:.3},.52,'back');w2.from(tL+.04,{x:540,y:800,s:.3},.52,'back');w3.from(tL+.12,{y:800,s:.3},.54,'back');S.sfx(tL+.3,'tap',.6);
  for(const[w,t]of[[w1,tNei],[w2,tMuL],[w3,tPoi]])w.to(t+.02,{s:1.055},.14,'out').to(t+.18,{s:1},.5,'spring');
  // hinges
  gL1.add(S.dyn((c,t)=>{const k=clamp((t-tL-.4)/.2);if(k<=0)return;c.globalAlpha*=k;c.drawImage(hin(),300,740,480,240)},{z:3}));const hin=sprite(480,240,-300,-740,1.6,c=>{for(const[x,y,w,h]of[[396,812,54,52],[684,812,54,52],[540,922,60,44]]){M.cut(c,G.rrect(x-w/2,y-h/2,w,h,9),{color:'#e2ad48',to:'#8a5416',lift:9,rough:.1,rim:1.4,paint:q=>M.foil(q,x-w/2,y-h/2,w,h,{a:.8,angle:0})});for(const[dx,dy]of[[-w*.3,-h*.28],[w*.3,-h*.28],[-w*.3,h*.28],[w*.3,h*.28]]){M.cut(c,G.ellipse(x+dx,y+dy,4.2,4.2,14),{color:'#ffe9a8',to:'#7a4a14',lift:1.6,rough:0});M.lines(c,[[[x+dx-3,y+dy-1.4],[x+dx+3,y+dy+1.4]]],{color:'#4c2a08',w:1.2,a:.8})}}});

  // name plates
  const plate=(txt,x,y,w,t0)=>{const g=S.group({x,y,z:30});gL3.add(g);g.add(S.paper(G.rrect(-w/2,-28,w,56,16),{color:'#d9a03a',lift:16,thick:5,edge:'#3a1f08',plies:0,rich:false,rough:0,res:1.8,paint:c=>{M.foil(c,-w/2,-28,w,56,{a:.9,angle:0});M.hole(c,G.rrect(-w/2+6,-22,w-12,44,11),{color:'#1b2a55',to:'#0e1736',depth:4,rough:0,lip:'rgba(255,240,196,.9)'});for(const s of[-1,1])M.cut(c,G.ellipse(s*(w/2-17),0,3.6,3.6,14),{color:'#ffe7a0',to:'#8a5416',lift:1.4,rough:0})}}),S.text(txt,{size:39,color:'enamel',weight:700,ls:-.01,lift:3,thick:1,x:0,y:1}));g.from(t0,{s:.5,a:0},.4,'back');return g};
  const pA=plate('Neighbors',W1[0],W1[1]+W1[2]+16,250,tL+.32),pB=plate('Muscles',W2[0],W2[1]+W2[2]+16,214,tL+.4),pC=plate('This tooth',W3[0],W3[1]+W3[2]-2,250,tL+.48);
  for(const[p,t]of[[pA,tNei],[pB,tMuL],[pC,tToo]])p.to(t,{s:1.1},.13,'out').to(t+.15,{s:1},.45,'spring');
  // checked
  const tick=(x,y,t)=>{const g=S.group({x,y,z:34});gL3.add(g);g.add(S.paper(G.ellipse(0,0,37,37,72),{color:'#d9a03a',lift:16,thick:5,edge:'#3a1f08',plies:0,rich:false,rough:0,res:2,paint:c=>{brass(c,0,0,0,38,{ph:-40});M.hole(c,G.ellipse(0,0,29,29,60),{color:'#24407e',to:'#132250',depth:4,rough:0,lip:'rgba(255,240,196,.9)'});M.cut(c,[[[-17,1],[-9,-8],[-3,0],[13,-17],[20,-9],[-3,16]]],{color:'#fff6de',to:'#f0d8a0',lift:4,rough:.2,rim:1})}}));g.from(t,{s:.1,a:0,rot:-50},.45,'back').sfx(t,'pop',.7)};
  tick(W1[0]-122,W1[1]-126,tNei+.22);tick(W2[0]+122,W2[1]-126,tMuL+.22);
  // the dial comes to rest at the middle, and the needle does its round
  const cp=gSun.cp;gSun.to(tL-.1,{x:HUB[0],y:HUB[1],s:.755},.6,'io');
  cp.needle.to(tNei-.5,{rot:-97},.6,'spring').sfx(tNei-.05,'tap',.8).to(tMuL-.46,{rot:97},.62,'spring').sfx(tMuL-.05,'tap',.8).to(tReL+.05,{rot:128},.5,'io').to(tReL+.6,{rot:84},.5,'io').to(tPoi-.12,{rot:180},.62,'spring').sfx(tPoi+.05,'thud',.9);
  // the file waits, and goes in only once the needle has settled
  const RA=43,ux=Math.sin(RA*RAD),uy=-Math.cos(RA*RAD),TPX=W3[0]+7,TPY=W3[1]+TY-236*TS,fl=K.file(S,{x:TPX+ux*120,y:TPY+uy*120,s:.54,rot:RA,z:40});gL3.add(fl);
  fl.from(tReL-.06,{x:'+=420',y:'-=390'},.6,'soft').sfx(tReL,'slide',.6);fl.to(tToo-.02,{x:TPX,y:TPY},.42,'io').sfx(tToo+.3,'tap',.9);
  gL3.add(soft(c=>{for(const[d,col]of[[44,'#2a3f78'],[18,'#141f45'],[0,'#080c22']]){c.fillStyle=col;c.beginPath();sm([[-320,1200-d],[-20,1262-d],[70+d,1350-d*.5],[230+d,1440],[230,1800],[-320,1800]]).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill();c.beginPath();sm([[1400,1180-d],[1110,1256-d],[1016-d,1346-d*.5],[860-d,1440],[860,1800],[1400,1800]]).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill()}},[-340,1100,1780,720],12,{z:74})).show;
  S.cam.to(tFin,{s:1.02,x:0,y:-4},1.6,'sine');
 }

 // ================= words on the header, and the cover =================
 S.headline('b1',{sub:'The needle points to the source'});
 S.coverAt=B.b2.t0-.35;S.coverCam={s:1.08,x:-10,y:50};
};
