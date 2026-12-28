// 28 E. faecalis: villain or bystander? A noir stage play in cut paper: one gold suspect, one mask, one lamp.
// The mask means "this is the cause". Gold pair = E. faecalis (the genus in b6). Blue chains and sky rods = the other bacteria. Light = what a test could see.
const P=require('../kit2/paper.js'),M=require('../kit2/material.js');
const {cut,hole,plies,lines,vessels,foil,trabecle,cells}=M,trace=P.trace,LO=+(process.env.KIT_LO||1),TAU=Math.PI*2;
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font,createCanvas,noise1,TEX})=>{
const L={},A=(b,w,n)=>S.at(b,w,n),B=S.B;
S.world('house');S.opts.frame=false;S.opts.backdrop=[0,0,4];S.opts.glowAt=[540,900];
// ===== shared cast and materials =====
// free-form sheet: silhouette and shadow come from whatever draw(c) leaves on the canvas
const bakeFree=([x0,y0,x1,y1],draw,o)=>{const area=(x1-x0)*(y1-y0),res=(o.res||(area>5e5?1:1.25))*LO,pad=10,cw=Math.ceil((x1-x0+pad*2)*res),ch=Math.ceil((y1-y0+pad*2)*res),f=createCanvas(cw,ch),c=f.getContext('2d');c.scale(res,res);c.translate(pad-x0,pad-y0);draw(c,o);c.setTransform(1,0,0,1,0,0);c.globalAlpha=o.tex??.42;c.globalCompositeOperation='source-atop';c.fillStyle=c.createPattern(TEX,'repeat');c.fillRect(0,0,cw,ch);c.globalAlpha=1;
 const sh=[];if(o.shadow!==0){const k=.25/res;for(const b of[5,14,34]){const p=Math.ceil(b*.75),t=createCanvas(Math.ceil(cw*k)+p*2,Math.ceil(ch*k)+p*2),q=t.getContext('2d');q.filter=`blur(${b*.25}px)`;q.drawImage(f,p,p,cw*k,ch*k);q.filter='none';q.globalCompositeOperation='source-in';q.fillStyle='#030920';q.fillRect(0,0,t.width,t.height);sh.push({c:t,p:p*4,w:t.width*4,h:t.height*4})}}
 return{face:f,sh,x:x0-pad,y:y0-pad,w:cw/res,h:ch/res,b:{x:x0,y:y0,w:x1-x0,h:y1-y0}}};
const free=(box,draw,o={})=>{const n=S.paper(G.rect(box[0],box[1],box[2]-box[0],box[3]-box[1]),{px:0,py:0,lift:12,...o});n.bake=()=>n.sp||(n.sp=bakeFree(box,draw,n.o));return n};
// many copies of one baked sheet
const cache={};
const share=(key,n)=>{const b=n.bake;n.bake=()=>cache[key]||(cache[key]=b());return n};
const inst=(key,shape,o={},ov={})=>share(key,S.paper(shape,{px:0,py:0,...o,...ov}));
const finst=(key,box,draw,o={},ov={})=>share(key,free(box,draw,{...o,...ov}));
// small painters
const dot=(c,x,y,r,f,a=1)=>{c.save();c.globalAlpha*=a;c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore()};
const oval=(c,x,y,rx,ry,rot,f,a=1)=>{c.save();c.globalAlpha*=a;c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,7);c.fill();c.restore()};
const pool=(c,x,y,r,rgb,a,sx=1,sy=1)=>{c.save();c.translate(x,y);c.scale(sx,sy);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(.45,`rgba(${rgb},${a*.45})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()};
const nrm=p=>p.map((v,i)=>{const a=p[(i-1+p.length)%p.length],b=p[(i+1)%p.length],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[1]-a[1])/d,-(b[0]-a[0])/d]});
const spiral=(x,y,r,a0,turns,dir=1,n=34)=>[...Array(n)].map((_,i)=>{const u=i/(n-1),q=a0+dir*turns*TAU*u,k=r*(1-u*.88);return[x+Math.cos(q)*k,y+Math.sin(q)*k]});
const oSmooth=(s,d)=>[G.smooth(G.offset(s,d)[0].filter((_,i)=>i%3===0))[0]];

// ----- the suspect: one ovoid pair, about 500 x 250 -----
const PEA=G.smooth([[0,-98],[44,-111],[96,-126],[150,-124],[202,-102],[238,-62],[252,-10],[244,44],[214,90],[164,118],[108,124],[48,116],[0,109],[-46,114],[-104,119],[-158,113],[-206,87],[-236,45],[-246,-6],[-236,-56],[-204,-96],[-152,-118],[-98,-122],[-46,-109]]);
const peaPaint=(o={})=>c=>{const r=rng(o.seed||5),g=o.grey||0,m=(a)=>g?mix(a,'#6d7484',g):a,N=nrm(PEA[0]);
 // cut fibres round the wall
 /* OWNER'S NOTE: no hair or bristles on anything, so the bacterium has a smooth edge */if(o.hair===true)PEA[0].forEach((p,i)=>{if(i%2&&r()>.3)return;const n=N[i],l=(16+r()*24)*(o.hair||1),b=(r()-.5)*10;lines(c,[[[p[0]+n[0]*8,p[1]+n[1]*8],[p[0]+n[0]*(8+l*.55)-n[1]*b,p[1]+n[1]*(8+l*.55)+n[0]*b],[p[0]+n[0]*(8+l)-n[1]*b*1.7,p[1]+n[1]*(8+l)+n[0]*b*1.7]]],{color:m(r()>.45?'#b9761f':'#f3cf79'),w:4.2,taper:.7,a:.95});if(r()>.62)dot(c,p[0]+n[0]*(8+l)-n[1]*b*1.7,p[1]+n[1]*(8+l)+n[0]*b*1.7,3.2,m('#ffe6a0'))});
 cut(c,G.offset(PEA,17),{color:m('#efb53c'),to:m('#96570c'),a:.62,lift:12,rough:2.6});
 cut(c,G.offset(PEA,7),{color:m('#b97620'),to:m('#6c3b0a'),lift:8,rough:1});
 cut(c,G.offset(PEA,-3),{color:m('#ffd557'),to:m('#e0930f'),lift:6,rough:.8,paint:q=>{for(let i=0;i<70;i++){const a=r()*TAU;oval(q,Math.cos(a)*(232+r()*10),Math.sin(a)*(112+r()*8),2+r()*4,1.4+r()*2,a,m(r()>.5?'#fff0b8':'#a8691a'),.6)}}});
 hole(c,oSmooth(PEA,-17),{color:m('#7c430d'),to:m('#5a2e07'),depth:7,rough:.6});
 cut(c,oSmooth(PEA,-24),{color:m('#f7b32a'),to:m('#c67a10'),lift:6,rough:.8,paint:q=>{for(let i=0;i<620;i++){const x=(r()-.5)*470,y=(r()-.5)*230;dot(q,x,y,1+r()*2.2,m(r()>.5?'#ffe9a6':'#8d5310'),.42)}}});
 // inside each cell: grainy cytoplasm, a pale nucleoid with its folded strand, a few storage granules. The two cells are not twins
 for(const[X,k,sd]of[[-122,1,3],[126,-1,8]]){const q=rng(sd*13+1),e=G.blob(X,-1,97,91,{seed:sd,amp:.05});cut(c,e,{color:m('#ffc02f'),to:m('#d58812'),lift:5,rough:1,paint:z=>{pool(z,X-30,-50,120,'255,240,170',.45);for(let i=0;i<360;i++){const u=q()*TAU,v=Math.sqrt(q())*92;dot(z,X+Math.cos(u)*v,Math.sin(u)*v,1.2+q()*2.2,m(q()>.55?'#a35c08':'#ffe28a'),.55)}}});
  if(o.plain){cut(c,G.blob(X-6,-8,74,68,{seed:sd+2,amp:.05}),{color:m('#ffd65a'),to:m('#f0a81f'),lift:3,rough:.6});cut(c,G.blob(X-12,-16,48,42,{seed:sd+4,amp:.06}),{color:m('#ffe998'),to:m('#ffce4a'),lift:2.4,rough:.5});oval(c,X-34,-46,25,13,-.62,'#fffbe6',.92);oval(c,X-2,-62,7,4.6,-.4,'#fffbe6',.8);c.save();c.globalAlpha*=.5;c.strokeStyle=m('#ffe08a');c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(X,0,76,.5,1.5);c.stroke();c.restore();continue}
  const X0=X+k*3,nu=G.blob(X0,1,60,54,{seed:sd+20,amp:.10});cut(c,nu,{color:m('#ffe59a'),to:m('#f6bd3e'),lift:3,rough:1.2,a:.9});pool(c,X0-8,-8,52,'255,250,214',.7);
  const LP=(ln,ph)=>{const o=[],n=11;for(let j=0;j<n;j++){const a0=j/n*TAU+ph+(q()-.5)*.3,R=ln*(.72+q()*.4),w=.34+q()*.16,p=[];for(let i=0;i<=26;i++){const u=i/26,e=R*Math.pow(Math.sin(u*Math.PI),.62)+4,g=a0+w*Math.cos(u*Math.PI)*(.4+.6*Math.sin(u*Math.PI))+Math.sin(u*31+j)*.035;p.push([X0+Math.cos(g)*e*1.08,1+Math.sin(g)*e*.96])}o.push(p)}return o};
  lines(c,LP(45,.2),{color:m('#c98a26'),w:3,a:.75,emboss:.4});lines(c,LP(37,.5),{color:m('#8f500a'),w:2.7,a:.85,emboss:.6});lines(c,LP(24,.1),{color:m('#fff6cf'),w:2,a:.8});
  for(const[u,v,R]of sd===3?[[-66,30,9],[-58,-46,6],[62,48,7]]:[[66,-34,10],[58,50,6],[-60,-52,6]]){cut(c,G.ellipse(X+u,v,R,R*.94),{color:m('#fff3c4'),to:m('#e39a22'),lift:3,rough:.3});oval(c,X+u-R*.3,v-R*.35,R*.3,R*.18,-.6,'#fffdf0',.9)}
  // moonlight on the upper left of the wall
  c.save();c.translate(X-(sd===3?52:38),sd===3?-70:-78);c.rotate(sd===3?-.62:-.35);cut(c,G.smooth([[-34,4],[-12,-11],[18,-12],[38,0],[14,-3],[-12,1]]),{color:'#fffbe6',lift:1.5,a:.8,rough:.4,rim:.2});c.restore()}
 // septum: the ring where the two cells meet
 cut(c,G.smooth([[-9,-104],[10,-104],[16,-60],[18,0],[15,58],[9,100],[-9,100],[-15,58],[-18,0],[-16,-60]]),{color:m('#c9851f'),to:m('#7f4710'),lift:5,rough:.6});lines(c,[[[1,-100],[4,-50],[4.5,0],[4,50],[1,96]]],{color:m('#ffe39a'),w:3,a:.9});
 for(const d of[-1,1])lines(c,[[[d*22,-99],[d*30,-50],[d*32,0],[d*30,50],[d*22,95]]],{color:m('#7a430d'),w:2.4,a:.55,emboss:.5});
 c.save();c.globalCompositeOperation='source-atop';const sg=c.createLinearGradient(-120,-130,70,150);sg.addColorStop(0,'rgba(255,240,190,.20)');sg.addColorStop(.5,'rgba(255,240,190,0)');sg.addColorStop(1,g?'rgba(10,14,34,.5)':'rgba(70,28,4,.46)');c.fillStyle=sg;c.fillRect(-320,-200,640,400);c.restore()};
L.pea=(o={},ov={})=>finst('pea'+(o.grey||0)+(o.hair??1)+(o.plain||0),[-300,-176,302,176],peaPaint(o),{lift:20,res:1.3,tex:.32},ov);

// ----- the mask: "this is the cause". Eye holes are real holes. About 300 x 130 at s=1 -----
const MO=G.svg('M0 -30 C22 -50 60 -62 96 -60 C116 -62 134 -72 152 -84 C150 -50 144 -28 134 -2 C120 34 92 52 60 47 C36 44 16 32 0 14 C-16 32 -36 44 -60 47 C-92 52 -120 34 -134 -2 C-144 -28 -150 -50 -152 -84 C-134 -72 -116 -62 -96 -60 C-60 -62 -22 -50 0 -30Z'),EYE='M-39 14 C-30 -3 4 -20 45 -25 C45 1 18 21 -9 23 C-24 24 -34 20 -39 14Z',ey=d=>G.tf(G.svg(EYE),{x:d*67,y:-6,sx:d});
const maskPaint=c=>{const r=rng(12);const g=c.createLinearGradient(-150,-80,60,60);g.addColorStop(0,'#3b3a74');g.addColorStop(.5,'#1d1c42');g.addColorStop(1,'#0b0a20');c.fillStyle=g;c.fillRect(-170,-100,340,170);
 for(let i=0;i<900;i++){const x=(r()-.5)*310,y=-85+r()*140;c.fillStyle=r()>.5?'rgba(160,165,255,.10)':'rgba(0,0,10,.22)';c.fillRect(x,y,1.2,3.4)}
 const inner=oSmooth(MO,-9);lines(c,[[...MO[0],MO[0][0]]],{color:'#8b1e2c',w:7,a:.95});lines(c,[[...inner[0],inner[0][0]]],{color:'#e9b949',w:3.6,emboss:.6});lines(c,[[...oSmooth(MO,-15)[0]]],{color:'#8f5c22',w:1.4,a:.9});
 for(const d of[-1,1]){const e=oSmooth(ey(d),6)[0];lines(c,[[...e,e[0]]],{color:'#e9b949',w:3.4,emboss:.6});lines(c,[[...oSmooth(ey(d),11)[0]]],{color:'#8f5c22',w:1.3,a:.9});
  const sp=[spiral(d*122,-34,13,d>0?2.4:.74,1.4,d),spiral(d*106,24,11,d>0?3.6:-.5,1.3,-d),spiral(d*22,-20,9,d>0?2.8:.3,1.2,d),[[d*30,-24],[d*50,-40],[d*78,-46],[d*108,-46]],[[d*22,14],[d*44,31],[d*70,34],[d*96,29]]];lines(c,sp,{color:'#f0c763',w:2.4,emboss:.45});for(const[x,y]of[[d*141,-66],[d*126,-52],[d*86,-50],[d*50,-46]])dot(c,x,y,2.6,'#ffe39a')}
 cut(c,G.poly([[0,-20],[9,-8],[0,8],[-9,-8]]),{color:'#d83b45',to:'#7d1020',lift:3,rough:0,rim:1.4});dot(c,-2,-12,1.8,'#ffd9d4')};
const ribbon=(d,i,len=150)=>{const p=[[d*0,0],[d*len*.3,-14-i*8],[d*len*.62,6+i*10],[d*len,-10+i*26]];return G.strip(p,t=>17-3*t+4*Math.sin(t*9+i))};
L.mask=({x=0,y=0,s=1,z=0,tail=150,parts}={},ov={})=>{const g=S.group({x,y,s,z,...ov}),R=[];
 for(const d of[-1,1])for(let i=0;i<2;i++){const q=inst('rib'+d+i+tail,ribbon(d,i,tail),{color:i?'#8b1e2c':'#c33a44',to:i?'#5a0f1c':'#8b1e2c',lift:7,thick:1.5,rough:.5,plies:0,grainy:false,paint:c=>{for(let k=0;k<5;k++){const X=d*tail*(.12+k*.2);c.fillStyle=k%2?'rgba(255,190,180,.20)':'rgba(40,0,10,.30)';c.fillRect(X-9,-60,15,130)}}},{x:d*140,y:-62,rot:i*7*d}).sway({rot:5+i*2,period:2.6+i*.7,phase:i*.3+(d>0?.4:0)});R.push(q);g.add(q)}
 const f=inst('mask',G.add(MO,ey(-1),ey(1)),{color:'#1d1c42',lift:11,thick:3,rough:.3,rim:1.3,plies:0,tex:.3,res:1.6,paint:maskPaint});g.add(f);g.face=f;g.rib=R;return g};
// eyes behind the holes: pupils can look about. returns group with .look(t,dx,dy)
L.eyes=({x=0,y=0,s=1}={})=>{const g=S.group({x,y,s}),pu=[];for(const d of[-1,1]){g.add(inst('eyew',G.ellipse(0,0,46,31),{color:'#fff0bd',to:'#e2a53a',lift:0,thick:0,rough:.2,plies:0,shadow:0},{x:d*67,y:-7}));const p=inst('pupil',G.ellipse(0,0,11.5,14.5),{color:'#1a0f1e',lift:2,thick:0,rough:.1,plies:0,paint:c=>{dot(c,-3.4,-5,3.6,'#fffbe0');dot(c,3,5,1.6,'#e0a040',.8)}},{x:d*67,y:-5});pu.push(p);g.add(p)}g.pupils=pu;g.look=(t,dx,dy=0,d=.22)=>{pu.forEach((p,i)=>p.to(t,{x:(i?67:-67)+dx,y:-5+dy},d,'io'));return g};
 return g};
// ----- the others: blue bead chains and sky rods -----
const beadCol=[['#3c6cc4','#1e3d86'],['#5b8ad8','#2c55a6'],['#8fb3e6','#4f7cc0'],['#a9c6ee','#6b93cf']];
L.chain=(n,seed,k=0,ov={})=>{const r=rng(seed*7+3),p=[[0,0]];let a=r()*.8-.4;for(let i=1;i<n;i++){a+=(r()-.5)*1.1;p.push([p[i-1][0]+Math.cos(a)*33,p[i-1][1]+Math.sin(a)*33])}const mx=p.reduce((q,v)=>q+v[0],0)/n,my=p.reduce((q,v)=>q+v[1],0)/n,P2=p.map(v=>[v[0]-mx,v[1]-my]),b=G.bbox([P2]),[A,Z]=beadCol[k%4];
 return finst(['chain',n,seed,k].join(),[b.x-30,b.y-30,b.x+b.w+30,b.y+b.h+30],c=>{P2.forEach(([x,y],i)=>{const R=17+((i*7)%3);cut(c,G.blob(x,y,R+3,R+2,{seed:i+seed,amp:.05}),{color:mix(Z,'#0b1a44',.35),lift:5,rough:.4});cut(c,G.blob(x,y,R,R-1,{seed:i+seed,amp:.05}),{color:mix(A,'white',.12),to:Z,lift:3,rough:.3});cut(c,G.ellipse(x-1,y-2,R*.62,R*.58),{color:mix(A,'white',.28),to:A,lift:2,rough:.2});oval(c,x-R*.3,y-R*.42,R*.26,R*.15,-.6,'#f2f8ff',.9)})},{lift:9,res:1.3,tex:.3},ov)};
L.rod=(len,seed,k=2,ov={})=>{const w=25,h=len/2,[A,Z]=beadCol[k%4],bend=((seed*37)%17-8)*1.6,ax=t=>bend*Math.sin(t*Math.PI),sp=(ww,hh)=>G.strip([...Array(9)].map((_,i)=>[lerp(-hh,hh,i/8),ax(i/8)-bend/2]),t=>ww*Math.sqrt(Math.max(.02,1-Math.pow(Math.abs(t*2-1),5))));
 return finst(['rod',len,seed,k].join(),[-h-22,-44,h+22,44],c=>{const r=rng(seed);for(let i=0;i<16;i++){const t=.06+.88*r(),d=r()>.5?1:-1,x=lerp(-h,h,t),y=ax(t)-bend/2;lines(c,[[[x,y+d*10],[x+(r()-.5)*12,y+d*20],[x+(r()-.5)*22,y+d*(26+r()*7)]]],{color:'#86a9dd',w:2,taper:.7,a:.8})}cut(c,sp(w+6,h+4),{color:mix(Z,'#0b1a44',.3),lift:5,rough:.4});cut(c,sp(w,h),{color:mix(A,'white',.15),to:Z,lift:3,rough:.3});cut(c,G.tf(sp(w*.5,h*.86),{y:-2}),{color:mix(A,'white',.34),to:A,lift:2,rough:.3});for(let i=1;i<5;i++)lines(c,[[[lerp(-h,h,i/5),ax(i/5)-bend/2-w*.42],[lerp(-h,h,i/5)+3,ax(i/5)-bend/2+w*.42]]],{color:Z,w:1.4,a:.5});oval(c,-h*.3,ax(.35)-bend/2-w*.26,h*.34,2.2,bend*.004,'#f4f9ff',.85)},{lift:9,res:1.3,tex:.3},ov)};
// ----- light -----
// cone from (x0,y0) to (x1,y1), half widths a and b; tracks: k = width factor, p = strength, tx = aim
L.beam=(x0,y0,x1,y1,a,b,o={})=>{const n=S.dyn((c,t,q)=>{const k=q.get('k',t),p=q.get('p',t),X1=x1+q.get('tx',t),fl=1+.03*Math.sin(t*9.1)+.02*Math.sin(t*17);if(p<=0)return;const A0=c.globalAlpha,cone=m=>{c.beginPath();c.moveTo(x0-a*m,y0);c.lineTo(x0+a*m,y0);c.lineTo(X1+b*m*k,y1);c.lineTo(X1-b*m*k,y1);c.closePath()},gr=(rgb,s)=>{const g=c.createLinearGradient(0,y0,0,y1);for(const[u,v]of s)g.addColorStop(u,`rgba(${rgb},${v*p*fl})`);return g};
  c.globalCompositeOperation='source-over';c.fillStyle=gr(o.wash||'214,134,34',[[0,.62],[.5,.44],[1,0]]);cone(1);c.fill();
  c.globalCompositeOperation='screen';for(const[m,al]of[[1.22,.14],[1,.20],[.7,.24]]){c.fillStyle=gr(o.rgb||'255,196,92',[[0,al*1.5],[.55,al],[1,0]]);cone(m);c.fill()}
  for(const d of[-1,1]){c.strokeStyle=gr('255,236,176',[[0,.7],[.6,.35],[1,0]]);c.lineWidth=2.2;c.beginPath();c.moveTo(x0+d*a,y0);c.lineTo(X1+d*b*k,y1);c.stroke()}
  const r=rng(o.seed||4);for(let i=0;i<(o.n??26);i++){const u=(r()+t*(.012+r()*.02))%1,v=(r()-.5)*1.7,y=lerp(y0,y1,u),w=lerp(a,b*k,u),x=lerp(x0,X1,u)+v*w+Math.sin(t*(.5+r())+i)*9,tw=.35+.65*Math.abs(Math.sin(t*(.8+r()*1.4)+i*2));c.fillStyle=`rgba(255,240,196,${.7*tw*p*(1-u*.5)})`;c.beginPath();c.arc(x,y,1.3+r()*2.6,0,7);c.fill()}},o);n.set(-1e8,{k:1,p:1,tx:0});return n};
// darkness with a clear pool; tracks: p strength, r radius, cx, cy
L.dark=(x,y,r,o={})=>{const n=S.dyn((c,t,q)=>{const p=q.get('p',t),R=q.get('r',t),X=q.get('cx',t),Y=q.get('cy',t);if(p<=0)return;c.globalCompositeOperation='multiply';const g=c.createRadialGradient(X,Y,R*.32,X,Y,R*1.5),k=o.rgb||'58,20,34';g.addColorStop(0,`rgba(${k},0)`);g.addColorStop(.35,`rgba(${k},${p*.36})`);g.addColorStop(.7,`rgba(${k},${p*.8})`);g.addColorStop(1,`rgba(${k},${p})`);c.fillStyle=g;c.fillRect(-300,300,1700,1400)},o);n.set(-1e8,{p:.8,r,cx:x,cy:y});return n};
// chalk line on whatever is behind
L.chalk=(pts,o={})=>{const n=S.dyn((c,t,q)=>{const v=q.get('v',t);if(v<=0)return;c.lineCap='round';const N=Math.floor(pts.length*v);for(const[w,a,s]of[[9,.10,1],[4.6,.62,2],[2,.75,5]]){const r=rng(s);c.strokeStyle=`rgba(255,248,228,${a})`;c.lineWidth=w*(o.w||1);c.beginPath();let on=false;for(let i=0;i<N;i++){const gap=o.dash&&i%o.dash[1]>=o.dash[0],p=pts[i%pts.length],x=p[0]+(r()-.5)*2.4,y=p[1]+(r()-.5)*2.4;if(gap){on=false;continue}on?c.lineTo(x,y):c.moveTo(x,y);on=true}c.stroke()}},o);n.set(-1e8,{v:0});return n};
// spongy bone: a plate of real openings, a second plate behind it, red marrow in the depth. near(x,y) = distance to whatever the bone must stay solid beside
const foamBone=(c,[x,y,w,h],{seed=5,pitch=66,strut=11,near=()=>1e9,edge=14,mid='#b9834a',mid2='#8a5230',deep='#6d2c1c',deep2='#38120e',a=1}={})=>{const shr=(q,p,k)=>q.map(([u,v])=>[p[0]+(u-p[0])*k,p[1]+(v-p[1])*k]),r=rng(seed+90);
 const up=cells(x,y,w,h,pitch,seed,{strut,jit:.95}).map(({p,q})=>{const k=clamp((near(...p)-edge)/(pitch*.5));return k<.28?null:shr(q,p,Math.min(1,k))}).filter(Boolean),lo=cells(x,y,w,h,pitch*.7,seed+3,{strut:strut*.85,jit:.95}).map(q=>q.q);
 c.save();c.globalAlpha*=a;hole(c,up,{color:mid,to:mid2,depth:pitch*.19,rough:0,sh:.75,lip:'rgba(255,240,205,.75)',tex:.4,paint:q=>hole(q,lo,{color:deep,to:deep2,depth:pitch*.14,rough:0,sh:.75,lip:'rgba(255,205,150,.32)',tex:.3,paint:z=>{for(let i=0;i<w*h/420;i++)dot(z,x+r()*w,y+r()*h,1.5+r()*4.5,r()>.6?'#c4502f':r()>.5?'#f0a765':'#7d1f17',.34)}})});c.restore()};
// a big dark shape close to the lens, out of focus
const fore=(shape,o={})=>{const b=G.bbox(shape),q=o.blur??7,n=free([b.x-30,b.y-30,b.x+b.w+30,b.y+b.h+30],c=>{const k=(o.res||.5)*LO;c.filter=`blur(${q*k}px)`;const g=c.createLinearGradient(b.x,b.y,b.x+b.w*.4,b.y+b.h);g.addColorStop(0,o.color||'#1a1430');g.addColorStop(1,o.to||'#0a0818');c.fillStyle=g;trace(c,shape);c.fill('evenodd');c.lineWidth=5;c.strokeStyle=o.rimc||'rgba(255,190,110,.20)';c.save();c.clip('evenodd');c.translate(3,4);trace(c,shape);c.stroke();c.restore();c.filter='none'},{res:.5,lift:30,sh:.5,tex:.2,...o});return n};
// dark trabeculae out of focus, for the corners of bone sets
const foreBone=(x,y,w,h,seed,keep,o={})=>{const q=cells(x,y,w,h,o.pitch||150,seed,{strut:o.strut||46,jit:.9}).map(k=>k.q);return fore([keep[0],...q.filter(k=>k.every(([a,b])=>P.G.bbox([[ [a,b] ]])&&inside(keep,a,b)))],o)};
const inside=(s,x,y)=>{let k=false;for(const p of s)for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[u,v]=p[j];if(b>y!==v>y&&x<(u-a)*(y-b)/(v-b)+a)k=!k}return k};
// ===== the canal as a theatre: root end in long section, extreme close-up. Local origin = middle of the stage, y runs down the root =====
const GEO={};
const theatre=(()=>{const Y0=-690,YA=338,YF=322; // top, tip of the root, foramen
const ax=y=>-34*Math.pow(clamp((y+260)/600),2),ow=y=>590*Math.pow(Math.max(0,1-Math.pow(clamp((y+760)/(YA+760)),3.9)),.56),hw=y=>Math.max(17,352*Math.pow(Math.max(0,1-Math.pow(clamp((y+760)/(YF+760)),3.7)),.98));
const nz=noise1(17),nz2=noise1(43),off0=y=>y>270?-(y-270)*.42:0;
const root=(()=>{const l=[],r=[];for(let y=Y0;y<=YA;y+=y>YA-70?3:9){const h=ow(y);l.push([ax(y)-h+nz(y/60+20)*6,y]);r.unshift([ax(y)+h+nz2(y/60+20)*6,y])}return[[...l,...r]]})();
const canal=d=>{const l=[],r=[];let e=YA+4;if(d)for(e=YF-10;e>-300&&hw(e)-d<12;e-=4);for(let y=Y0;y<=e;y+=y>e-60?4:9){const k=d>0?Math.sqrt(clamp((e-y)/46+.03)):1,h=(hw(y)-d)*k,o=d?0:off0(y);l.push([ax(y)+o-h-nz(y/52+d*.05+29)*(4+Math.abs(d)*.05),y]);r.unshift([ax(y)+o+h+nz2(y/47+d*.05+25)*(4+Math.abs(d)*.05),y])}return[[...l,...r]]};
const mid=(u,y)=>lerp(hw(y),ow(y),u);Object.assign(GEO,{ax,hw,ow,canal,off0});
const sym=(w,y0,y1,dy=9)=>{const l=[],r=[];for(let y=y0;y<=y1+.01;y+=dy){const h=w(y);l.push([ax(y)-h,y]);r.unshift([ax(y)+h,y])}return[...l,...r]};
const facePaint=c=>{const r=rng(8),g=c.createLinearGradient(0,-500,0,340);g.addColorStop(0,'#d9b06e');g.addColorStop(1,'#c48f4c');c.fillStyle=g;c.fillRect(-900,-800,1800,1300);
 for(const[u,a,z]of[[.95,'#ffecbe','#f8cf82'],[.70,'#fbd990','#eeb75a'],[.45,'#f4c670','#de9a40'],[.21,'#e4a750','#b8722c']])cut(c,[sym(y=>mid(u,y)+nz(y/70+u*20)*7,Y0,YA-6,7)],{color:a,to:z,lift:7,rough:1.1,sh:.55,rim:1.2});
 const A=[],B=[];for(const d of[-1,1])for(let y=Y0+10;y<YA-22;y+=6.2){const p=[];for(let i=0;i<=12;i++){const u=i/12*.945,Y=y-34*u*(1-clamp((y-90)/250)*1.6)+9*Math.sin(u*6.28)+nz(y/90+30)*8,Q=Math.min(YA-8,Y);p.push([ax(Q)+d*mid(u,Q),Q])}A.push(p);if(r()>.5)B.push(p.map(([x,q])=>[x,q+2.2]))}
 lines(c,A,{color:'#8a5522',w:1.25,a:.36});lines(c,B,{color:'#fff6da',w:1.1,a:.45});
 for(let i=1;i<10;i++){const u=i/10;for(const d of[-1,1]){const p=[];for(let y=Y0;y<YA-10;y+=10)p.push([ax(y)+d*(mid(u,y)+nz(y/80+i+30)*5),y]);lines(c,[p],{color:i%3?'#a4703a':'#7d4d20',w:i%3?1.1:2,a:i%3?.28:.42,emboss:i%3?0:.4})}}
 for(let k=0;k<5;k++)for(const d of[-1,1]){const p=[];for(let y=Y0;y<YA-3;y+=9)p.push([ax(y)+d*mid(.955+k*.01,y),y]);lines(c,[p],{color:'#7a4c22',w:1,a:.4})}
 for(let i=0;i<170;i++){const y=-500+r()*820,d=r()>.5?1:-1;oval(c,ax(y)+d*mid(.96+r()*.03,y),y,2.6,1.3,r()*3,'#5c3413',.7)}
 // the lip where the canal wall turns away from us
 const lip=canal(0)[0];lines(c,[lip],{color:'#fff4d4',w:8,a:.85});lines(c,[lip.map(([x,y])=>[x+(x<ax(y)+off0(y)?-8:8),y])],{color:'#8b5a28',w:2,a:.55});
 const s=c.createLinearGradient(0,-500,0,340);s.addColorStop(0,'rgba(255,240,200,.12)');s.addColorStop(.55,'rgba(60,28,10,.04)');s.addColorStop(1,'rgba(60,18,8,.30)');c.fillStyle=s;c.fillRect(-900,-800,1800,1300)};
// bone, painted in screen space round the turned root
const bonePaint=(X,Y,rot,box)=>c=>{const R=G.tf(root,{x:X,y:Y,rot}),out=R[0],r=rng(3),near=(x,y)=>{let m=1e9;for(let i=0;i<out.length;i+=3){const d=Math.hypot(out[i][0]-x,out[i][1]-y);if(d<m)m=d}return m},[lx,ly]=G.tf([[[ax(YA)-14,YA+40]]],{x:X,y:Y,rot})[0][0];
 const g=c.createLinearGradient(0,560,0,1450);g.addColorStop(0,'#f7dca4');g.addColorStop(1,'#d3a05a');c.fillStyle=g;c.fillRect(...box);
 foamBone(c,box,{seed:23,pitch:60,strut:10,edge:4,near:(x,y)=>Math.min(near(x,y)-62,(Math.hypot(x-lx,(y-ly)*1.35)/236-1)*220)});
 const O=d=>[G.smooth(G.offset(R,d)[0].filter((_,i)=>i%4===0))[0]];
 cut(c,O(58),{color:'#dcb577',to:'#b98545',lift:7,rough:1.4});cut(c,O(46),{color:'#f6e4bb',to:'#dcb87c',lift:5,rough:.8});cut(c,O(36),{color:'#fff3d2',to:'#ebcf98',lift:4,rough:.5});
 hole(c,O(25),{color:'#93392c',to:'#6a2218',depth:8,rough:.4});
 const o=G.offset(R,-3)[0],n=nrm(o),A=[],B=[];o.forEach((p,i)=>{for(let k=0;k<3;k++){const v=n[i],t=(r()-.5)*16;(k%2?A:B).push([[p[0],p[1]],[p[0]+v[0]*16+t*.4*v[1],p[1]+v[1]*16-t*.4*v[0]],[p[0]+v[0]*31+v[1]*t,p[1]+v[1]*31-v[0]*t]])}});lines(c,A,{color:'#f08a6a',w:2.8,a:.95});lines(c,B,{color:'#ffd0b2',w:1.8,a:.95});
 hole(c,G.blob(lx,ly,250,178,{seed:6,amp:.12}),{color:'#5a1a1c',to:'#36090f',depth:18,rough:2,lip:'rgba(255,230,190,.6)'})};
const lesionPaint=c=>{const r=rng(31),b=(d)=>G.blob(0,0,234-d,164-d,{seed:6,amp:.12});cut(c,b(0),{color:'#96222b',to:'#5f101b',lift:10,rough:2});plies(c,b(14),{n:5,step:21,color:'#ad2c33',to:'#ffa07f',lift:7,rough:1.6});
 for(let i=0;i<17;i++){const a=i/17*TAU+r()*.3;vessels(c,{from:[Math.cos(a)*228,Math.sin(a)*158],dir:a*57.3+180+(r()-.5)*50,len:80+r()*50,w:6.4,depth:3,seed:i+4,color:i%4===3?'#5877c4':'#7a0f1c',lift:3,a:.95})}
 for(let i=0;i<260;i++){const a=r()*TAU,q=Math.sqrt(r()),x=Math.cos(a)*q*206,y=Math.sin(a)*q*140,R=3+r()*6.5,k=r();if(R>6)cut(c,G.ellipse(x,y,R,R*.92),{color:k>.5?'#ffe2cf':'#f7b9a4',lift:3,rough:.2});else dot(c,x,y,R*.8,k>.62?'#ffe9da':k>.3?'#6d5bd0':'#ffb59e',.95)}
 pool(c,10,-60,160,'255,214,150',.5)};
// old root filling: a bundle of cones, sealer between them
const gpPaint=c=>{const r=rng(9),yb=YF-4,yt=92;cut(c,[[...[[-1.0,6],[-.8,22],[-.5,2],[-.2,18],[.05,4],[.35,20],[.62,4],[.85,18],[1.0,8]].map(([u,y])=>[ax(yt)+u*(hw(yt)+4),yt+y]),...[130,170,210,250,290,yb].map(y=>[ax(y)+off0(y)+hw(y)+4,y]),...[yb,290,250,210,170,130].map(y=>[ax(y)+off0(y)-hw(y)-4,y])]],{color:'#ded6c8',to:'#94836f',lift:8,rough:1.8,paint:q=>{for(let i=0;i<360;i++)dot(q,-220+r()*400,80+r()*240,1+r()*3,r()>.5?'#fffaf0':'#6d5c4c',.5)}});
 const cone=(u,y0,w,a,z,sd)=>{const p=[];for(let i=0;i<=12;i++){const y=lerp(y0,yb,i/12);p.push([ax(y)+off0(y)+u*(hw(y)-w*.3*(1-i/12)),y])}cut(c,G.strip(p,t=>w*(1-t*.7)*Math.sqrt(clamp(t*15+.12))),{color:a,to:z,lift:6,rough:.8,seed:sd});lines(c,[p.map(([x,y],i)=>[x-w*.2*(1-i/14),y+7])],{color:'#ffdcc0',w:3.4,a:.6,taper:.6});const n=[];for(let i=0;i<7;i++)n.push([[p[1][0]-w*.34+r()*w*.4,p[1][1]+i*15],[p[1][0]+r()*w*.34,p[1][1]+4+i*15]]);lines(c,n,{color:'#8b3d1c',w:1.5,a:.4})};
 cone(-.78,86,56,'#e58a58','#a84a22',1);cone(.8,92,54,'#e8915e','#a34620',2);cone(-.42,62,62,'#ee9c68','#b2532a',3);cone(.46,70,58,'#ea9660','#a94c24',4);cone(.02,40,76,'#f8b080','#bd5c30',5)};
const deepPaint=c=>{const g=c.createLinearGradient(0,-560,0,330);g.addColorStop(0,'#3a3f7c');g.addColorStop(.42,'#1c2150');g.addColorStop(1,'#0a0c24');c.fillStyle=g;c.fillRect(-900,-800,1800,1300);const r=rng(14);
 for(let j=0;j<60;j++)for(let i=0;i<24;i++){const u=(i+.5+(j&1)*.5)/24*2-1,y=-640+j*16.4+(r()-.5)*7+u*u*26,h=hw(Math.min(YF-8,y))-104;if(Math.abs(u)*h>h-4||h<18)continue;const x=ax(y)+Math.sin(u*1.35)/Math.sin(1.35)*h+(r()-.5)*6,k=Math.cos(u*1.3)*.8+.24;oval(c,x,y,5.4*k+.7,4.6,0,'#05061a',.9);c.save();c.globalAlpha=.55;c.strokeStyle='#6f7fd0';c.lineWidth=1.3;c.beginPath();c.ellipse(x+.8,y+1.2,5.6*k+.8,4.9,0,-.4,2.4);c.stroke();c.restore()}
 pool(c,0,-60,330,'255,178,92',.30)};
const make=({x=540,y=950,rot=24,z=0,gp=true,inner}={})=>{const g=S.group({z,order:20}),p={},box=[-90,540,1260,940];
 p.bone=inst('thBone'+rot,G.rect(...box),{color:'bone',lift:0,thick:0,shadow:0,rim:0,rough:0,plies:0,tex:.4,res:1,paint:bonePaint(x,y,rot,box)},{z:-26});
 const[lx,ly]=G.tf([[[ax(YA)-14,YA+40]]],{x,y,rot})[0][0];
 p.lesion=finst('thLes',[-268,-196,268,196],lesionPaint,{lift:8,res:1.1,tex:.3},{x:lx,y:ly,z:-22});
 const m=S.group({x,y,rot});g.add(p.bone,p.lesion,m);p.root=m;
 p.deep=inst('thDeep',canal(-30),{color:'#1c2150',lift:0,thick:0,shadow:0,rim:0,rough:0,plies:0,tex:.4,res:1,paint:deepPaint},{z:-76});m.add(p.deep);p.ply=[];
 [[100,'#3b2f63','#191737'],[68,'#7d4d48','#3a2038'],[34,'#c08a52','#7b4a36']].forEach(([d,a,k],i)=>{const q=inst('thPly'+i,G.add(canal(-26),canal(d)),{color:a,to:k,lift:24,thick:4,res:1,rough:1.8,plies:0,tex:.5,seed:40+i,grainy:false,paint:c=>{const o=[];for(let y=Y0+20;y<YF-20;y+=11)for(const s of[-1,1])o.push([[ax(y)+s*(hw(y)+20),y],[ax(y)+s*(hw(y)-d*.5),y+5+nz(y/20+40)*4],[ax(y)+s*(hw(y)-d-4),y+2]]);lines(c,o,{color:'#1c0c14',w:1.4,a:.4,emboss:.2});pool(c,0,-260,460,'255,196,120',.25)}},{z:-60+i*18});p.ply.push(q);m.add(q)});
 if(inner)inner(m,p); // anything that stands between the far wall and the cut face
 if(gp){p.gp=finst('thGp',[-240,20,230,340],gpPaint,{lift:14,res:1.2},{z:-12});m.add(p.gp)}
 p.face=inst('thFace',G.add(root,canal(0)),{color:'dentin',lift:26,thick:6,res:1,rough:1.1,plies:0,tex:.45,seed:77,grainy:false,paint:facePaint},{z:0});m.add(p.face);
 g.parts=p;g.geo={ax,ow,hw,canal,root,nz,at:(a,b)=>G.tf([[[a,b]]],{x,y,rot})[0][0]};return g};
return make})();
S.headline('b1',{sub:'E. faecalis in failed root canals'});
// ================= b1 the suspect in the spotlight, then the empty stage =================
{const e=B.b2.t0+.5,blame=A('b1','blamed'),can=A('b1','canals'),often=A('b1','often'),there=A('b1','there'),cx=556,cy=884;let sh;
 const g=theatre({inner:m=>{ // noir: its shadow on the far wall
  sh=finst('peash',[-330,-210,330,210],c=>{c.fillStyle='#070820';trace(c,G.offset(PEA,16));c.fill()},{shadow:0,tex:0,res:.6},{x:-84,y:-10,s:.98,rot:-29,a:.62,lift:0,z:-20});sh.exit(can,{sx:.02,a:.1},.26,'in');m.add(sh)}}).hide(e);
 const dk=L.dark(560,880,600,{});dk.set(-1e7,{p:.42}).to(blame,{p:.62,r:500},.5).to(can+.1,{p:.42,r:620},.6);
 const bm=L.beam(905,430,505,1010,60,235,{});bm.to(blame,{k:.82},.35,'back').to(can+.1,{k:1.12},.6);
 const halo=S.glow({x:cx,y:cy,r:430,color:'#ffae3c',a:.42});halo.to(blame,{a:.7},.2,'out').to(blame+.25,{a:.5},.5).to(can,{a:.12},.35);
 const red=S.glow({x:300,y:1290,r:300,color:'#ff5a3c',a:.25});for(let i=0;i<3;i++)red.to(.5+i*.75,{a:.5},.3,'sine').to(.8+i*.75,{a:.22},.4,'sine');red.to(there-.05,{a:.95},.25,'out').to(there+.3,{a:.4},.4,'sine').to(there+.75,{a:.8},.25,'out').to(there+1.05,{a:.45},.6,'sine');
 // chalk outline left behind
 const ch=L.chalk(G.tf(G.offset(PEA,10),{x:cx,y:cy,s:.86,rot:-5})[0],{dash:[17,20]});ch.to(can+.22,{v:1},.75,'io');
 const act=S.group({x:cx,y:cy,rot:-5,s:.86}),who=S.group({}),pea=L.pea(),eyes=L.eyes({y:-12,s:1.32}),mk=L.mask({y:-10,s:1.32,tail:170});who.add(pea,eyes);act.add(who,mk);act.sway({rot:.9,y:4,period:3.4});
 eyes.look(.2,-10,1,.2).look(.72,11,1,.2);eyes.look(blame,0,0,.12);
 act.to(blame,{s:.92,rot:-9},.3,'back').to(can-.12,{s:.86,rot:-5},.3);
 eyes.look(blame+.55,12,4,.18);
 who.to(can,{flip:90},.24,'in');who.hide(can+.24);
 // the empty mask hangs a moment, drops, bounces and swings from one ribbon
 mk.to(often+.05,{y:206,x:-58},.62,'bounce').to(often+.05,{rot:-31},.45,'out').to(often+.62,{rot:-17},.3,'sine').to(often+.95,{rot:-25},.34,'sine').to(often+1.32,{rot:-20},.4,'sine');
 const tag=S.tag('E. faecalis',{x:762,y:1076,size:46,color:'ink',ink:'gold',lift:14,rot:-3});tag.sway({rot:1,period:4});tag.to(can+.02,{fold:88},.22,'in').hide(can+.24);
 const f1=foreBone(880,1060,340,460,7,G.smooth([[1200,1010],[1130,1060],[1040,1130],[990,1215],[965,1300],[900,1370],[880,1480],[1210,1500]]),{z:110,blur:6,color:'#2a1a30',to:'#0c0818'}),f2=fore(G.smooth([[-90,560],[70,560],[78,640],[36,720],[30,800],[-6,880],[-90,900]]),{z:110});
 g.add(red,dk,bm,halo,ch,act,tag,f1,f2);
 S.sfx(blame,'tap',.5);S.sfx(can,'flip',.8);S.sfx(often+.3,'tap',.6);S.sfx(often+.55,'tap',.3);S.sfx(there,'thud',.35);
 S.coverAt=blame+.4}
// ================= b2 the culture plate: 54 grown in colonies =================
const plate=(()=>{const X=462,Y=1008,R=512;
const bench=c=>{const g=c.createLinearGradient(0,520,500,1450);g.addColorStop(0,'#2d4a74');g.addColorStop(.5,'#182b4c');g.addColorStop(1,'#0c1630');c.fillStyle=g;c.fillRect(-120,440,1320,1100);c.save();c.translate(540,960);c.rotate(-.2);for(let i=-20;i<=20;i++){const a=i%5?.12:.3;lines(c,[[[i*46,-900],[i*46,900]],[[-900,i*46],[900,i*46]]],{color:'#9cc0f2',w:i%5?1:1.8,a})}c.restore();const r=rng(8);for(let i=0;i<120;i++)dot(c,-60+r()*1200,520+r()*900,1+r()*2,'#cfe0fa',.18)};
const dish=c=>{const r=rng(5);
 cut(c,G.ellipse(X,Y,R),{color:'#c4d8f0',to:'#5f7fae',lift:26,rough:.6,rim:2.2});cut(c,G.ellipse(X,Y,R-11),{color:'#7f9cc6',to:'#33496f',lift:6,rough:.4});cut(c,G.ellipse(X,Y,R-22),{color:'#dbe8f8',to:'#7d99c4',lift:5,rough:.4});hole(c,G.ellipse(X,Y,R-34),{color:'#4a0a12',to:'#2b060c',depth:14,rough:.4});
 cut(c,G.ellipse(X,Y,R-42),{color:'#b92f31',to:'#6d141d',lift:5,rough:1.2,paint:q=>{pool(q,X-150,Y-190,560,'255,120,90',.42);pool(q,X+240,Y+300,460,'40,0,14',.5);
  // streaks left by the loop, three fans
  const st=[];for(const[a,n,l,sp]of[[-.5,11,330,24],[.75,9,300,26],[2.5,10,320,25]]){const p=[];for(let i=0;i<n;i++){const d=(i-n/2)*sp,ca=Math.cos(a),sa=Math.sin(a),ox=X+Math.cos(a+1.57)*250,oy=Y+Math.sin(a+1.57)*250;for(const e of i%2?[1,-1]:[-1,1])p.push([ox+ca*l*e*.5+sa*d*-1,oy+sa*l*e*.5+ca*d])}st.push(G.smooth(p,false)[0])}lines(q,st,{color:'#e8706a',w:7,a:.30,emboss:.12});lines(q,st.map(p=>p.map(([x,y])=>[x+3,y+5])),{color:'#4d0a14',w:3,a:.35});
  for(let i=0;i<520;i++){const a=r()*TAU,k=Math.sqrt(r())*460;dot(q,X+Math.cos(a)*k,Y+Math.sin(a)*k,1+r()*2.4,r()>.5?'#ff9c86':'#4a0912',.22)}}});
 // light on the glass wall
 for(const[a0,a1,w,o]of[[3.5,4.5,9,.85],[4.62,4.8,9,.6],[.5,1.15,6,.5]]){c.save();c.strokeStyle=`rgba(255,255,255,${o})`;c.lineWidth=w;c.lineCap='round';c.beginPath();c.arc(X,Y,R-16,a0,a1);c.stroke();c.restore()}};
// colonies packed inside the numerals
const DX=404,DY=1006,SZ=528,mask=(()=>{const w=800,h=600,cv=createCanvas(w/2,h/2),c=cv.getContext('2d');c.scale(.5,.5);c.font=font(SZ,800);c.textAlign='center';c.fillText('54',w/2,h/2+SZ*.36);const d=c.getImageData(0,0,w/2,h/2).data;return(x,y)=>{const i=Math.round((x-DX+w/2)/2),j=Math.round((y-DY+h/2)/2);return i>=0&&j>=0&&i<w/2&&j<h/2&&d[(j*w/2+i)*4+3]>120}})();
const cols=(()=>{const r=rng(77),q=[],ok=(x,y,R)=>{for(let k=0;k<10;k++)if(!mask(x+Math.cos(k*.628)*R*.86,y+Math.sin(k*.628)*R*.86))return false;for(const p of q)if(Math.hypot(p.x-x,p.y-y)<p.r+R-1)return false;return true};for(const[R,n]of[[27,900],[22,1600],[18,2200],[14,3600],[10.5,5200],[7.5,6500]])for(let i=0;i<n;i++){const x=DX+(r()-.5)*760,y=DY+(r()-.5)*460;if(ok(x,y,R))q.push({x,y,r:R*(.94+r()*.1)})}return q})();
const path=G.tf([G.smooth([[-60,-170],[-170,-172],[-268,-168],[-278,-90],[-286,-18],[-200,-56],[-100,-34],[-66,50],[-100,140],[-190,174],[-290,120]],false)[0].concat(G.smooth([[205,-176],[120,-50],[36,86],[170,92],[318,90]],false)[0],G.smooth([[232,-150],[230,20],[228,180]],false)[0])],{x:DX,y:DY,s:SZ/560})[0];
for(const p of cols){let b=1e9;path.forEach((v,i)=>{const d=Math.hypot(v[0]-p.x,v[1]-p.y);if(d<b){b=d;p.u=i/path.length}})}
const colony=(c,{x,y,r:R,k},i)=>{const[a,b,d,e]=k?[['#3c6cc4','#1b3a80','#6f9de4','#bcd6fa'],['#7fa9e2','#3f6cb0','#a9cbf2','#e4f0ff']][k-1]:['#e8a01c','#93520a','#ffc83e','#fff0ac'];cut(c,G.blob(x,y,R,R*.97,{seed:i+1,amp:.05}),{color:a,to:b,lift:R*.34,rough:.4,sh:.7});cut(c,G.blob(x-R*.04,y-R*.06,R*.76,R*.74,{seed:i+2,amp:.05}),{color:d,to:a,lift:R*.14,rough:.3});if(R>9)cut(c,G.ellipse(x-R*.1,y-R*.12,R*.42,R*.4),{color:mix(d,e,.55),to:d,lift:R*.1,rough:.2});oval(c,x-R*.32,y-R*.4,R*.26,R*.14,-.7,e,.95)};
const NC=15,chunks=[...Array(NC)].map((_,i)=>cols.filter(p=>Math.min(NC-1,Math.floor(p.u*NC))===i));
const others=(()=>{const r=rng(19),q=[];for(let i=0;i<900&&q.length<44;i++){const a=r()*TAU,d=Math.sqrt(r())*438,x=X+Math.cos(a)*d,y=Y+Math.sin(a)*d,R=8+r()*9;let near=false;for(let k=0;k<12&&!near;k++)near=mask(x+Math.cos(k*.52)*(R+20),y+Math.sin(k*.52)*(R+20));if(near||y>1210&&y<1312&&x<800||q.some(p=>Math.hypot(p.x-x,p.y-y)<p.r+R+10))continue;q.push({x,y,r:R,k:q.length%5===4?0:q.length%2?1:2})}return q})();
const box=q=>{const x0=Math.min(...q.map(p=>p.x-p.r)),y0=Math.min(...q.map(p=>p.y-p.r)),x1=Math.max(...q.map(p=>p.x+p.r)),y1=Math.max(...q.map(p=>p.y+p.r));return[x0-14,y0-14,x1+18,y1+20]};
return{X,Y,R,bench,dish,chunks,others,box,colony,path}})();
{const t0=B.b2.t0,e=B.b3.t0+.34,sus=A('b2','suspect'),ent=A('b2','Enterococcus'),was=A('b2','was'),top=A('b2','top'),fail=A('b2','failed'),yr=A('b2','1998'),{X,Y,path}=plate;
 const g=S.group({order:21}).hide(e);g.from(t0-.1,{x:1260},.52,'io');S.sfx(t0-.1,'slide',.8);
 g.add(inst('bench',G.rect(-110,470,1300,1010),{color:'#182b4c',lift:30,thick:3,rough:0,plies:0,tex:.4,res:1,paint:plate.bench,grainy:false},{z:-40}));
 const ds=finst('dish',[X-530,Y-530,X+540,Y+545],plate.dish,{lift:24,res:1,tex:.28},{px:X,py:Y,z:-14});ds.px=X;ds.py=Y;ds.from(t0-.1,{rot:130},.8,'out');g.add(ds);
 plate.others.reduce((a,p,i)=>{(a[i%4]=a[i%4]||[]).push(p);return a},[]).forEach((q,i)=>{const b=plate.box(q),n=finst('oth'+i,b,c=>q.forEach((p,j)=>plate.colony(c,p,j+i*20)),{lift:5,res:1.2,tex:.2},{z:-10});n.from(top+.2+i*.24,{a:0},.3,'out');g.add(n)});
 const span=fail+.25-top;plate.chunks.forEach((q,i)=>{if(!q.length)return;const b=plate.box(q),cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,n=finst('col'+i,b,c=>q.forEach((p,j)=>plate.colony(c,p,j+i*31)),{lift:8,res:1.3,tex:.2},{z:-6});n.px=cx;n.py=cy;const t=top+(i+.6)/plate.chunks.length*span;n.from(t,{s:.7,a:0},.34,'back');if(i%3===0)S.sfx(t,'pop',.22);g.add(n)});
 const dk=L.dark(440,930,640,{});dk.set(-1e7,{p:.55});g.add(dk);
 // specimen label: a strip of tape
 const tw=measure('failed teeth, all with lesions',43,700)+70,tape=S.paper([[[-tw/2,-38],...[...Array(9)].map((_,i)=>[tw/2+(i%2?7:-3),-38+i*9.5]),...[...Array(9)].map((_,i)=>[-tw/2+(i%2?-7:3),38-i*9.5])]],{x:448,y:1270,rot:-2.5,z:16,color:'#fbf0d2',to:'#e8d3a0',lift:9,thick:1.5,plies:0,rough:.5,px:0,py:0,paint:c=>{c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-tw/2-9,-38,tw+18,11);c.fillStyle=PAL.night;c.font=font(43,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText('failed teeth, all with lesions',0,15)}});tape.from(fail-.08,{x:-420,rot:-9},.42,'soft');S.sfx(fail-.08,'slide',.35);g.add(tape);
 // the loop that streaks the plate
 const loop=finst('loop',[-60,-60,620,660],c=>{const w=[[24,25],[120,128],[205,214]];c.lineCap='round';const wire=(q,ww,a,b)=>{lines(c,[q.map(([x,y])=>[x+4,y+7])],{color:'#050814',w:ww+3,a:.4});lines(c,[q],{color:a,w:ww});lines(c,[q.map(([x,y])=>[x-1.6,y-1.6])],{color:b,w:ww*.36})};c.lineWidth=9;for(const[s,k,d]of[['rgba(4,8,20,.45)',13,6],['#8d9cb4',9,0],['#f3f8ff',3,-1.6]]){c.strokeStyle=s;c.lineWidth=k;c.beginPath();c.ellipse(d,d,33,28,.78,0,7);c.stroke()}wire(w,9,'#98a7bf','#f6faff');const H=G.strip([[190,198],[400,418],[640,668]],t=>34+16*Math.min(1,t*5)+4*Math.sin(t*44)*(t>.1&&t<.45?1:0));cut(c,H,{color:'#39456a',to:'#141a33',lift:16,rough:.4,rim:2,paint:q=>{foil(q,180,190,460,480,{a:.5,angle:45});for(let i=0;i<7;i++){const u=.10+i*.045,x=lerp(190,640,u),y=lerp(198,668,u);lines(q,[[[x+26,y-24],[x-26,y+26]]],{color:'#070a18',w:5,a:.7,emboss:.35})}}});cut(c,G.strip([[176,184],[214,223]],38),{color:'#e2b14a',to:'#8d5c17',lift:8,rough:.3,paint:q=>foil(q,160,170,70,70,{a:.8})})},{lift:34,res:1.1,tex:.2},{z:60});
 loop.from(was-.1,{x:1180,y:1240},.45,'out');loop.set(was-.1,{});{const n=11,ts=top-.02;const P0=path[0];loop.k.x=loop.k.x.concat();for(let i=0;i<=n;i++){const p=path[Math.min(path.length-1,Math.round(i/n*(path.length-1)))];i?loop.to(ts+span*(i-1)/n,{x:p[0],y:p[1]},span/n,'lin'):loop.to(was+.36,{x:P0[0],y:P0[1]},Math.max(.05,ts-was-.36),'sine')}loop.exit(ts+span+.05,{x:1240,y:1330},.45,'in')}g.add(loop);
 // the lens: what one colony is made of
 const lens=S.group({x:900,y:762,z:34}),R=182;
 lens.add(finst('lensGlass',[-R-6,-R-6,R+6,R+6],c=>{cut(c,G.ellipse(0,0,R),{color:'#d5463f',to:'#7d1420',lift:0,rough:0,paint:q=>{pool(q,-50,-60,230,'255,170,120',.55);const r=rng(6);lines(q,[0,1,2,3,4].map(i=>[[-200,-120+i*66],[-60,-150+i*70],[80,-90+i*62],[210,-130+i*68]]).map(p=>G.smooth(p,false)[0]),{color:'#ff8c78',w:9,a:.25,emboss:.12});for(let i=0;i<160;i++)dot(q,(r()-.5)*360,(r()-.5)*360,2+r()*5,r()>.5?'#ffb49c':'#5d0c18',.25)}})},{lift:0,shadow:0,res:1.2,tex:.25}));
 const pg=S.group({s:.64,rot:-8,y:4}),lm=L.mask({y:-10,s:1.32,tail:110}),le=L.eyes({y:-12,s:1.32});pg.add(L.pea({hair:.8}),le,lm);pg.sway({rot:2.4,y:5,period:3.2});lens.add(pg);
 le.from(yr+.2,{a:0},.06);lm.from(yr-.08,{x:620,y:-330,rot:48,s:2.3},.42,'soft');lm.to(yr+.34,{s:1.42},.08,'out').to(yr+.42,{s:1.32},.2,'sine');le.look(yr+.55,-11,1,.16).look(yr+.95,9,2,.18);
 lens.add(finst('lensRing',[-R-40,-R-40,R+330,R+330],c=>{const H=G.strip([[R*.98,R*.98],[R*1.3,R*1.3],[R*1.7,R*1.7],[R+320,R+320]],t=>46+22*Math.sin(Math.min(1,t*1.7)*1.5)+5*Math.sin(t*20));cut(c,H,{color:'#8a4a22',to:'#30140c',lift:18,rough:.4,rim:2.2,paint:q=>{foil(q,150,150,380,380,{a:.4,angle:45});const u=rng(4);lines(q,[...Array(16)].map(()=>{const o=(u()-.5)*70;return[[150+o,150-o],[330+o*1.2,330-o*1.2+u()*8],[540+o,540-o]]}),{color:'#260d06',w:1.8,a:.4})}});cut(c,G.strip([[R*.7,R*.7],[R*.9,R*.9],[R*1.08,R*1.08]],t=>38+12*t),{color:'#f3c65a',to:'#7d4a10',lift:12,rough:.3,rim:2,paint:q=>{foil(q,110,110,110,110,{a:.85,angle:45});for(let i=0;i<4;i++){const k=R*(.86+i*.05);lines(q,[[[k+26,k-26],[k-26,k+26]]],{color:'#5a340a',w:3,a:.6,emboss:.4})}}});const ring=G.add(G.ellipse(0,0,R+24,R+24,110),G.ellipse(0,0,R-4,R-4,110));cut(c,ring,{color:'#f3c65a',to:'#8a5514',lift:14,rough:.3,rim:2.2,paint:q=>{foil(q,-R-24,-R-24,2*R+48,2*R+48,{a:.75});for(let i=0;i<110;i++){const a=i/110*TAU;lines(q,[[[Math.cos(a)*(R+17),Math.sin(a)*(R+17)],[Math.cos(a)*(R+24),Math.sin(a)*(R+24)]]],{color:'#5a340a',w:1.8,a:.6})}c.lineWidth=2;c.strokeStyle='rgba(90,52,10,.8)';c.beginPath();c.arc(0,0,R+13,0,7);c.stroke();c.strokeStyle='rgba(255,240,190,.8)';c.beginPath();c.arc(0,0,R+4,0,7);c.stroke()}});
  c.save();c.globalCompositeOperation='source-over';c.lineCap='round';for(const[a0,a1,w,o]of[[3.5,4.45,13,.34],[4.6,4.78,13,.24],[.62,.95,9,.16]]){c.strokeStyle=`rgba(255,255,255,${o})`;c.lineWidth=w;c.beginPath();c.arc(0,0,R-24,a0,a1);c.stroke()}c.restore()},{lift:26,res:1.2,tex:.22}));
 lens.from(t0+.12,{x:1500,y:1180,s:1.32,rot:26},.01,'lin');lens.k.x=[{t:-1e9,d:0,a:1500,b:1500,e:E.lin}];lens.k.y=[{t:-1e9,d:0,a:1240,b:1240,e:E.lin}];lens.k.s=[{t:-1e9,d:0,a:1.3,b:1.3,e:E.lin}];lens.k.rot=[{t:-1e9,d:0,a:24,b:24,e:E.lin}];lens.to(t0+.2,{x:500,y:940,rot:0},.62,'out').to(ent,{s:1.42},.24,'back').to(was-.05,{x:912,y:766,s:.97,rot:-4},.55,'io');
 pg.to(ent,{s:.72,rot:-4},.3,'back').to(was,{s:.64,rot:-8},.4,'io');
 const fl=S.glow({x:912,y:766,r:330,color:'#ffd27a',a:0});fl.to(yr+.24,{a:.8},.06,'out').to(yr+.31,{a:0},.28,'sine');
 g.add(lens,fl,fore(G.smooth([[-120,1130],[-40,1150],[20,1230],[36,1320],[30,1500],[-120,1500]]),{z:110,color:'#16203f',to:'#070b1a'}));
 // dive: through the lens, into the gold
 lens.to(B.b3.t0-.26,{x:-1050,y:560,s:11},.56,'in');S.sfx(B.b3.t0-.2,'whoosh',.8);
 S.sfx(t0+.25,'slide',.4);S.sfx(ent,'tap',.4);S.sfx(yr+.18,'snip',.6);S.sfx(yr+.26,'thud',.5)}
// ================= b3 the envelope of the cell, two dishes of the same test side by side: pH 11.1 and pH 11.5 =================
const env=(()=>{const R=1900,Y=866;
const bk=(w,h,draw,res=1.5)=>{let cv;return()=>{if(!cv){const k=res*LO;cv=createCanvas(Math.ceil(w*k),Math.ceil(h*k));const c=cv.getContext('2d');c.scale(k,k);c.translate(w/2,h/2);draw(c);c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.globalAlpha=.3;c.fillStyle=c.createPattern(TEX,'repeat');c.fillRect(0,0,cv.width,cv.height)}return cv}};
// d = depth below the surface, u = distance along it, cx = where the cell stands highest
const at=(cx,u,d)=>[cx+(R-d)*Math.sin(u/R),Y+R-(R-d)*Math.cos(u/R)],surf=(cx,x)=>Y+R-Math.sqrt(R*R-(x-cx)*(x-cx));
const band=(cx,d0,d1,u0,u1)=>{const a=[],b=[];for(let u=u0;u<=u1;u+=24){a.push(at(cx,u,d0));b.unshift(at(cx,u,d1))}return[[...a,...b]]};
const scene=(cx,x0,x1,dead,fl)=>c=>{const r=rng(cx),m=a=>dead?mix(mix(a,'#8d8fa6',.82),'#1c1b33',.16):a,u0=x0-cx-40,u1=x1-cx+40;
 let g=c.createLinearGradient(0,500,0,960);g.addColorStop(0,fl[0]);g.addColorStop(1,fl[1]);c.fillStyle=g;c.fillRect(x0-20,440,x1-x0+40,1060);
 // the medium: slow swirls and the light coming down through it
 for(let i=0;i<9;i++){const p=[];for(let x=x0-20;x<=x1+20;x+=40)p.push([x,520+i*52+Math.sin(x/150+i*1.3+cx)*20+Math.sin(x/61+i)*7]);cut(c,[[...p,[x1+30,1100],[x0-30,1100]]],{color:mix(fl[0],fl[1],i/8),to:mix(fl[0],fl[1],Math.min(1,i/8+.2)),lift:7,rough:1.4,sh:.35,rim:.5,seed:i+cx})}
 c.save();c.globalCompositeOperation='screen';for(let i=0;i<5;i++){const x=x0+(i+.3)*(x1-x0)/4.6;const q=c.createLinearGradient(x,500,x+190,960);q.addColorStop(0,'rgba(200,190,255,.22)');q.addColorStop(1,'rgba(200,190,255,0)');c.fillStyle=q;c.beginPath();c.moveTo(x-20,480);c.lineTo(x+46,480);c.lineTo(x+300,980);c.lineTo(x+130,980);c.fill()}c.restore();
 for(let i=0;i<46;i++){const x=x0+r()*(x1-x0),y=540+r()*330,q=2+r()*6;c.strokeStyle='rgba(220,226,255,.4)';c.lineWidth=1.4;c.beginPath();c.arc(x,y,q,0,7);c.stroke();dot(c,x-q*.3,y-q*.3,q*.24,'#ffffff',.6)}
 // cytoplasm
 cut(c,band(cx,196,760,u0-500,u1+500),{color:m('#f6ae22'),to:m('#b9680c'),lift:14,rough:1.6,paint:q=>{pool(q,cx,1150,430,dead?'190,196,225':'255,232,150',.55);const z=rng(9);for(let i=0;i<900;i++){const p=at(cx,lerp(u0,u1,z()),205+z()*420),k=1+z()*3;dot(q,p[0],p[1],k,m(z()>.5?'#ffe59a':'#8a4a08'),.4)}
   for(let i=0;i<26;i++){const p=[];let[a,b]=at(cx,lerp(u0,u1,z()),300+z()*300),h=z()*6.3;for(let k=0;k<24;k++){h+=(z()-.5)*1.3;a+=Math.cos(h)*13;b+=Math.sin(h)*13;p.push([a,b])}lines(q,[G.smooth(p,false)[0]],{color:m(i%2?'#a85a08':'#ffdf8c'),w:3.4,a:.42,emboss:.25})}
   for(let i=0;i<64;i++){const p=at(cx,lerp(u0,u1,z()),226+z()*380),k=8+z()*7;if(Math.abs(p[0]-cx)<150&&p[1]<1330)continue;cut(q,G.blob(p[0],p[1]+k*.5,k*1.15,k*.95,{seed:i+1,amp:.1}),{color:m('#c06f12'),to:m('#7c3e07'),lift:3,rough:.4});cut(q,G.blob(p[0]-k*.1,p[1]-k*.45,k*.8,k*.62,{seed:i+5,amp:.1}),{color:m('#ffd46a'),to:m('#d88c1c'),lift:2.5,rough:.3})}}});
 // cell membrane: two rows of lipids, heads out, tails in
 cut(c,band(cx,112,206,u0,u1),{color:m('#7a3f0c'),to:m('#5a2a06'),lift:5,rough:.8});const T1=[],T2=[];
 for(let u=u0;u<u1;u+=17.5){for(const e of[-3.2,3.2]){T1.push([at(cx,u+e,132),at(cx,u+e*1.6+Math.sin(u)*2,146),at(cx,u+e*.7-Math.sin(u)*2,157)]);T2.push([at(cx,u+e+6,186),at(cx,u+e*1.6+6-Math.sin(u)*2,172),at(cx,u+e*.7+6,161)])}}
 lines(c,T1,{color:m('#f0bf62'),w:3});lines(c,T2,{color:m('#d99c3e'),w:3});
 for(let u=u0;u<u1;u+=17.5)for(const[d,o]of[[126,0],[192,6]]){const p=at(cx,u+o,d);cut(c,G.ellipse(p[0],p[1],9.6,9.2,18),{color:m(d<150?'#ffd978':'#f6bd48'),to:m('#c67c18'),lift:3,rough:0,tex:.2});dot(c,p[0]-3,p[1]-3.4,2.4,m('#fff6d0'),.9)}
 // other proteins that sit in it
 for(const u of[-460,-330,-215,226,352,498,640,760]){if(u<u0+20||u>u1-20)continue;const p=at(cx,u,158),a=u/R*57.3,k=Math.abs(u)%3;cut(c,G.tf(G.svg(k?'M-24 -58 C-10 -66 -8 -40 -5 -20 L-5 20 C-8 42 -10 66 -24 60 C-40 50 -38 -48 -24 -58Z M24 -58 C10 -66 8 -40 5 -20 L5 20 C8 42 10 66 24 60 C40 50 38 -48 24 -58Z':'M-30 -40 C-26 -70 26 -70 30 -40 C34 -10 24 10 26 40 C24 70 -24 70 -26 40 C-24 10 -34 -10 -30 -40Z'),{x:p[0],y:p[1],rot:a}),{color:m('#d2603c'),to:m('#7c2a1c'),lift:6,rough:.6})}
 // wall: a thick mesh of sugar chains tied by short peptides
 for(const[lay,A0,Z0,al]of[[0,'#a35a10','#6d3807',1],[1,'#ffc94f','#cf8418',1]]){const mm=[];if(!lay)cut(c,band(cx,2,104,u0,u1),{color:m('#8d4b0c'),to:m('#5f2f06'),lift:9,rough:1.6});
  for(let k=0;k<5;k++){const d=12+k*20.5+(lay?0:9);for(let u=u0+(k&1?17:0)+(lay?0:9);u<u1;u+=34){const p=at(cx,u,d),q=at(cx,u+17,d+20.5);if(k<4)mm.push([p,[(p[0]+q[0])/2+(r()-.5)*7,(p[1]+q[1])/2],q])}}
  lines(c,mm,{color:m(lay?'#ffe7a6':'#c47a20'),w:lay?3:2.4,a:.95});
  for(let k=0;k<5;k++){const d=12+k*20.5+(lay?0:9),ln=[];for(let u=u0;u<u1;u+=12)ln.push(at(cx,u,d+Math.sin(u/9)*1.2));lines(c,[ln],{color:m(lay?'#9a560c':'#5a2a06'),w:4});for(let u=u0+(k&1?17:0)+(lay?0:9);u<u1;u+=17){const p=at(cx,u,d),h=lay?9.4:7.4,odd=Math.round(u/17)&1;cut(c,G.poly([...Array(6)].map((_,i)=>{const a=i/6*TAU+u/R;return[p[0]+Math.cos(a)*h,p[1]+Math.sin(a)*h*.9]})),{color:m(odd?A0:mix(A0,'#ff8a2a',lay?.45:.1)),to:m(Z0),lift:lay?3.4:1.5,rough:0,tex:.2,rim:.8})}}}
 // teichoic threads
 const H=[],H2=[],bd=[];for(let u=u0;u<u1;u+=11){const l=34+r()*46,s=(r()-.5)*24,b=[0,1,2,3,4].map(i=>at(cx,u+s*Math.sin(i*.9)*(dead?1.7:1)+(dead?i*i*1.6:0),-l*i/4*(dead?.62:1)));(r()>.5?H:H2).push(G.smooth(b,false)[0]);if(r()>.4)bd.push(b[4],b[3])}
 lines(c,H2,{color:m('#b8741a'),w:3.4,a:.95});lines(c,H,{color:m('#ffe09a'),w:2.6});for(const p of bd)dot(c,p[0],p[1],3.6,m('#fff0bf'));
 if(dead){// cracks run down through the dead wall
  for(const[u,s]of[[-170,1],[-20,2],[130,3],[250,4]]){const z=rng(s*7+1),p=[];for(let i=0;i<=9;i++)p.push(at(cx,u+(z()-.5)*38+i*4,-4+i*24));lines(c,[p],{color:'#0e0c1e',w:9,taper:.75});lines(c,[p.map(([x,y])=>[x+3,y+2])],{color:'#cfd3ea',w:2,a:.6,taper:.8});for(const i of[3,6])lines(c,[[p[i],[p[i][0]+(z()-.5)*70,p[i][1]+20+z()*16]]],{color:'#0e0c1e',w:5,taper:.8})}}
 g=c.createLinearGradient(0,1150,0,1430);g.addColorStop(0,'rgba(60,16,10,0)');g.addColorStop(1,'rgba(40,10,14,.6)');c.fillStyle=g;c.fillRect(x0-20,1150,x1-x0+40,350)};
// the pump: a ring of barrels in the membrane turning a shaft inside a fixed six-part head
const pal=[['#46cdb8','#12736f','#a9f4e4'],['#1f9a92','#0b4b52','#6fdccb']],greyed=p=>p.map(v=>mix(mix(v,'#8d8fa6',.85),'#1c1b33',.12));
const barrel=[0,1].flatMap(d=>[0,1].map(k=>bk(64,170,c=>{const[a,b,h]=d?greyed(pal[k]):pal[k];cut(c,G.rrect(-24,-68,48,136,23),{color:a,to:b,lift:5,rough:.4,rim:1.6});cut(c,G.rrect(-15,-58,30,116,14),{color:mix(a,'white',.14),to:a,lift:3,rough:.4});for(let i=0;i<5;i++)lines(c,[[[-14,-40+i*20],[14,-46+i*20]]],{color:b,w:2.4,a:.55,emboss:.3});oval(c,-8,-34,3.4,18,.04,h,.9)})));
const shaft=[0,1].map(d=>bk(110,220,c=>{const k=v=>d?greyed([v])[0]:v;cut(c,G.svg('M-40 -96 C-20 -88 20 -88 40 -96 L30 -66 C20 -50 17 -30 17 0 L15 98 L-15 98 L-17 0 C-17 -30 -20 -50 -30 -66Z'),{color:k('#f4e6c4'),to:k('#a5834e'),lift:8,rough:.4,rim:1.8})}));
const head=[0,1].map(d=>bk(330,260,c=>{const k=v=>d?greyed([v])[0]:v;for(const[x,s,i]of[[-92,.82,1],[92,.82,0],[-34,1,0],[36,1,1]]){const s0=G.tf(G.svg('M0 -96 C40 -98 62 -66 60 -22 C58 22 52 66 26 90 C10 102 -14 102 -30 88 C-54 62 -60 18 -58 -24 C-56 -66 -36 -96 0 -96Z'),{x,y:s<1?-4:6,s}),A=i?['#46cdb8','#0f6a68','#9ff0df']:['#f2894f','#9c3a1a','#ffd0a8'];cut(c,s0,{color:k(A[0]),to:k(A[1]),lift:10,rough:.8,rim:2,paint:q=>{const z=rng(i*3+x+400);for(let j=0;j<16;j++){const p=[];let a=x+(z()-.5)*90,b=(z()-.5)*150;for(let n=0;n<7;n++){p.push([a,b]);a+=(z()-.5)*30;b+=8+z()*8}lines(q,[G.smooth(p,false)[0]],{color:k(A[1]),w:5,a:.3,emboss:.3})}}});plies(c,s0,{n:2,step:15*s,color:k(A[0]),to:k(mix(A[0],A[2],.55)),lift:4});oval(c,x-20*s,-46*s,7,20,.35,k(A[2]),.85)}}));
const stator=[0,1].map(d=>bk(150,420,c=>{const k=v=>d?greyed([v])[0]:v;cut(c,G.svg('M-20 -196 C10 -206 46 -196 50 -160 C54 -120 46 -90 44 -58 C42 -30 26 -18 6 -20 C-2 20 -10 60 -14 100 C-18 140 -8 170 18 186 C6 200 -26 196 -40 170 C-54 140 -44 90 -36 40 C-34 10 -42 -20 -48 -50 C-56 -100 -54 -184 -20 -196Z'),{color:k('#c9a7ea'),to:k('#5f3c8c'),lift:9,rough:.8,rim:2});cut(c,G.tf(G.svg('M-12 -176 C10 -184 32 -176 34 -150 C36 -110 30 -80 26 -56 C16 -40 -10 -40 -20 -60 C-32 -100 -34 -164 -12 -176Z'),{}),{color:k('#dcc3f4'),to:k('#8f68bd'),lift:5,rough:.6})}));
const put=(c,cv,x,y,w,h,sx=1,sy=1,a=1)=>{c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(sx,sy);c.drawImage(cv,-w/2,-h/2,w,h);c.restore()};
// th(t) = shaft angle; track g = 0 alive, 1 dead
const pump=(cx,th,o={})=>{const n=S.dyn((c,t,q)=>{const G0=q.get('g',t),f=th(t),y=Y+158,both=(arr,fn)=>{if(G0<1)fn(arr[0](),1);if(G0>0)fn(arr[1](),G0)};c.translate(cx,y-60);c.scale(.92,.92);c.translate(-cx,-(y-60));
  c.save();c.globalAlpha*=.5;c.fillStyle='#2a0d06';c.filter='blur(7px)';c.beginPath();c.ellipse(cx+12,y+30,130,110,0,0,7);c.fill();c.beginPath();c.ellipse(cx+14,y+236,160,96,0,0,7);c.fill();c.restore();
  both(stator,(cv,a)=>put(c,cv,cx-150,y+100,150,420,1,1,a));
  both(shaft,(cv,a)=>put(c,cv,cx,y+152,110,220,1,1,a));
  // turning light on the shaft
  c.save();c.beginPath();c.rect(cx-15,y+110,30,120);c.clip();c.globalAlpha*=.55*(1-G0*.5);c.strokeStyle=G0>.5?'#4b4a60':'#7c5a26';c.lineWidth=6;for(let i=-1;i<8;i++){const o=((f/1.05)%1+1)%1,Y0=y+100+(i+o)*24;c.beginPath();c.moveTo(cx-17,Y0+10);c.quadraticCurveTo(cx,Y0+12,cx+17,Y0-8);c.stroke()}c.restore();
  both(head,(cv,a)=>put(c,cv,cx,y+262,330,260,1,1,a));
  if(G0<1){c.globalCompositeOperation='screen';for(let j=0;j<3;j++){const v=Math.max(0,Math.sin(f-j*2.09)),x=cx+[-92,0,92][j],q2=c.createRadialGradient(x,y+250,0,x,y+250,95);q2.addColorStop(0,`rgba(255,230,150,${.62*v*(1-G0)*(o.live??1)})`);q2.addColorStop(1,'rgba(255,200,100,0)');c.fillStyle=q2;c.fillRect(x-95,y+155,190,190)}c.globalCompositeOperation='source-over'}
  const N=10,L0=[...Array(N)].map((_,i)=>{const a=i/N*TAU+f/ (TAU)*1.9;return{z:Math.cos(a),x:Math.sin(a),k:i&1}}).filter(p=>p.z>-.25).sort((a,b)=>a.z-b.z);
  for(const p of L0){const w=Math.max(.34,.34+.72*p.z);both([barrel[p.k],barrel[2+p.k]],(cv,a)=>put(c,cv,cx+p.x*92,y+(1-Math.abs(p.z))*-3,64,170,w,.93+.07*p.z,a));if(p.z<.8){c.save();c.globalAlpha*=(1-Math.max(0,p.z))*.42;c.fillStyle='#062a30';c.beginPath();c.roundRect(cx+p.x*92-24*w,y-66,48*w,132,20*w);c.fill();c.restore()}}
 },{order:o.order,z:o.z??0});n.set(-1e8,{g:0});return n};
const hexP=(s,seed)=>{const r=rng(seed);return G.poly([...Array(6)].map((_,i)=>{const a=i/6*TAU+.2,k=s*(.92+r()*.14);return[Math.cos(a)*k,Math.sin(a)*k*.84]}))};
const crystal=(i,ov={})=>finst('cry'+i%4,[-64,-60,66,64],c=>{const s=[46,38,52,33][i%4],h=hexP(s,i%4+3);cut(c,G.tf(h,{x:5,y:9}),{color:'#8792bd',to:'#4c5688',lift:6,rough:.4});cut(c,h,{color:'#ffffff',to:'#c6cfee',lift:3,rough:.4,rim:2});plies(c,h,{n:2,step:10,color:'#e6ebfb',to:'#ffffff',lift:3});lines(c,h[0].map((p,j)=>j%2?[p,[p[0]*.2,p[1]*.2]]:null).filter(Boolean),{color:'#9aa6d0',w:1.8,a:.6,emboss:.6});oval(c,-s*.3,-s*.34,s*.26,s*.09,-.5,'#ffffff',.95)},{lift:14,res:1.3,tex:.24},ov);
return{R,Y,at,surf,scene,pump,crystal}})();
{const t0=B.b3.t0,e=B.b4.t0+.5,lab=A('b3','lab'),pr=A('b3','proton'),sv=A('b3','survive'),cal=A('b3','calcium'),hyd=A('b3','hydroxide'),unt=A('b3','until'),ph=A('b3','pH'),hi=A('b3','high'),en=A('b3','enough'),CX=276,CR=812;
 const g=S.group({order:22}).show(t0+.24).hide(e),F1=['#4a4696','#1a1a4e'],F2=['#6b3a92','#2a1146'];
 const L1=inst('env1',G.rect(-100,450,1280,1030),{color:'#1a1a4e',lift:0,thick:0,shadow:0,rim:0,rough:0,plies:0,tex:.36,res:1,rich:false,paint:env.scene(CX,-100,1180,false,F1)},{z:-30});
 const deepG=finst('envdeep',[-100,1330,1180,2360],c=>{const q=rng(5),g0=c.createLinearGradient(0,1330,0,1700);g0.addColorStop(0,'#5d2c10');g0.addColorStop(.35,'#a8600f');g0.addColorStop(1,'#f0a820');c.fillStyle=g0;c.fillRect(-120,1330,1320,1040);pool(c,540,1980,620,'255,236,160',.6);for(let i=0;i<900;i++)dot(c,-100+q()*1280,1480+q()*880,1.5+q()*4,q()>.5?'#ffe59a':'#8a4a08',.4);for(let i=0;i<20;i++){const p=[];let a=-60+q()*1200,b=1560+q()*760,h=q()*6.3;for(let k=0;k<30;k++){h+=(q()-.5)*1.2;a+=Math.cos(h)*20;b+=Math.sin(h)*20;p.push([a,b])}lines(c,[G.smooth(p,false)[0]],{color:i%2?'#a85a08':'#ffdf8c',w:6,a:.45,emboss:.3})}for(let i=0;i<46;i++){const x=-80+q()*1240,y=1540+q()*800,k=13+q()*12;cut(c,G.blob(x,y+k*.5,k*1.15,k*.95,{seed:i+1,amp:.1}),{color:'#c06f12',to:'#7c3e07',lift:4});cut(c,G.blob(x-k*.1,y-k*.45,k*.8,k*.62,{seed:i+5,amp:.1}),{color:'#ffd46a',to:'#d88c1c',lift:3})}c.globalCompositeOperation='destination-out';const g1=c.createLinearGradient(0,1330,0,1470);g1.addColorStop(0,'#000');g1.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g1;c.fillRect(-120,1300,1320,175);c.globalCompositeOperation='source-over'},{lift:0,shadow:0,res:.55,tex:.3},{z:-30});deepG.hide(t0+1.4);g.add(L1,deepG);
 // tilt up from the gold inside of the cell to its wall
 g.k.y=[{t:-1e9,d:0,a:-900,b:-900,e:E.lin}];g.to(t0+.24,{y:0},.85,'io');
 const th1=t=>t<pr?0:t<pr+.7?(t-pr)*(t-pr)/1.4*6.6:(t-pr-.35)*6.6,stop=hi+.02,w0=6.6,th2=t=>t<stop?(t-pr)*w0:(stop-pr)*w0+w0*.32*(1-Math.exp(-(t-stop)/.32));
 const p1=env.pump(CX,th1,{});const gl=S.glow({x:CX,y:1150,r:360,color:'#ffd36b',a:0});gl.to(pr,{a:.75},.4,'out').to(pr+.5,{a:.45},.8,'sine');g.add(gl,p1);
 // calcium hydroxide falls like snow and settles on the wall
 const r=rng(12),snow=(G0,cx,x0,x1,n,ta,tb,zz)=>{for(let i=0;i<n;i++){const x=lerp(x0,x1,(i*0.618+r()*.1)%1),k=.42+r()*.5,t=lerp(ta,tb,i/n)+r()*.15,y=env.surf(cx,x)-22-r()*26,q=env.crystal(i,{x:x+(r()-.5)*90,y:440,s:k,rot:r()*200,z:zz+r()*20});q.show(t);const d=1.05+r()*.6;q.to(t,{y},d,'sine').to(t,{x,rot:(r()-.5)*50},d,'sine').to(t,{fold:360*(r()>.5?1:0)},d,'sine');q.to(t+d,{y:y-5},.1,'out').to(t+d+.1,{y:y+3},.16,'sine');G0.add(q)}};
 snow(g,CX,-40,1120,22,cal-.55,unt+.4,0);
 const num=(G0,x,v,col,t,sub,sc,sk,t2)=>{const q=S.group({x:x+14,y:660,z:24});q.add(S.text('pH',{x:-190,y:27,size:76,color:'enamel',lift:10,sh:.8}),S.text(v,{x:38,y:0,size:176,color:col,lift:14,sh:.85,thick:4}));q.from(t,{y:440,rot:-7},.5,'back');S.sfx(t+.1,'thud',.5);const s=S.tag(sub,{x:x+6,y:780,size:44,color:sc,ink:sk,z:26,lift:12});s.from(t2,{s:.5,a:0},.34,'back');S.sfx(t2,'pop',.5);G0.add(q,s)};
 num(g,CX,'11.1','yellow',hyd-.05,'survived','gold','night',hyd+.62);
 // the second dish slides in
 const g2=S.group({}).show(unt-.12);g2.from(unt-.12,{x:640},.55,'io');S.sfx(unt-.12,'slide',.8);
 const mk=(key,dead)=>inst(key,G.rect(544,450,640,1030),{color:'#2a1146',lift:dead?0:34,thick:dead?0:4,shadow:dead?0:1,rim:0,rough:.8,seed:91,plies:0,tex:.36,res:1,rich:false,dir:'down',paint:env.scene(CR,544,1184,dead,F2)},{z:-30});
 const A1=mk('env2',false),A2=mk('env3',true);A2.set(-1,{wipe:0});A2.to(hi+.05,{wipe:1},.75,'io');g2.add(A1,A2);
 const p2=env.pump(CR,th2,{});p2.to(hi+.15,{g:1},.7,'io');p2.to(hi+.1,{rot:0},.1);g2.add(p2);
 snow(g2,CR,580,1110,16,unt-.4,hi+.3,0);
 num(g2,CR,'11.5','enamel',ph+.12,"didn't survive",'#4a3f63','#f1ecff',en+.02);
 g2.add(S.paper(G.rect(536,440,12,1050),{color:'cream',to:'#cdb98a',lift:12,rough:.8,z:-28,plies:0}));
 g.add(g2);
 const dk=L.dark(CX,960,760,{});dk.set(-1e7,{p:0,cx:540}).to(t0+.95,{p:.15},.4).to(unt,{p:.3},.5);g.add(dk);
 // big crystals out of focus, near the lens
 const big=(x,k,t,d,rot)=>{const n=finst('cryBig',[-150,-140,156,146],c=>{const o=(LO*.7)*3.2;c.filter=`blur(${o}px)`;const h=hexB;c.fillStyle='#39407a';trace(c,G.tf(h,{x:12,y:20}));c.fill();const g2=c.createLinearGradient(-100,-110,90,110);g2.addColorStop(0,'#dfe5fb');g2.addColorStop(1,'#7f89bd');c.fillStyle=g2;trace(c,h);c.fill();c.fillStyle='rgba(255,255,255,.35)';trace(c,G.tf(h,{s:.74}));c.fill();c.fillStyle='rgba(120,130,190,.35)';trace(c,G.tf(h,{s:.42}));c.fill();c.filter='none'},{lift:46,res:.7,tex:.16,sh:.5},{z:130,s:k,a:.94});n.k.x=[{t:-1e9,d:0,a:x,b:x,e:E.lin}];n.k.y=[{t:-1e9,d:0,a:300,b:300,e:E.lin}];n.show(t).to(t,{y:1640,rot},d,'lin');n.t1=t+d;g.add(n)};
 var hexB=G.poly([...Array(6)].map((_,i)=>[Math.cos(i/6*TAU+.3)*122,Math.sin(i/6*TAU+.3)*102]));
 big(1030,1,cal-.5,2.5,130);big(40,1.15,cal+1.1,2.5,-110);
 S.sfx(pr,'tick',.6);for(let i=0;i<7;i++)S.sfx(pr+.25+i*.42,'tick',.18);S.sfx(cal,'drop',.3);S.sfx(hi+.1,'thud',.6)}
// ================= b4 the sample wheel: exactly 29 failed teeth, 11 light up, one is full of it =================
const wheel=(()=>{const N=29,R0=304,TS=.345,CX=0,CY=0;
const tooth=G.svg(D.premolar),can=G.svg('M-46 -120 C-52 -150 -58 -180 -54 -204 C-40 -190 -24 -184 0 -184 C24 -184 42 -192 54 -206 C58 -180 52 -148 46 -118 C36 -60 30 40 22 140 C16 220 8 290 -4 338 C-10 290 -18 220 -24 140 C-32 40 -38 -60 -46 -120Z');
const les=c=>{cut(c,G.blob(-2,352,66,54,{seed:4,amp:.12}),{color:'#8d2029',to:'#5a0f1a',lift:7,rough:1.4});plies(c,G.blob(-2,352,58,46,{seed:4,amp:.12}),{n:3,step:12,color:'#b23036',to:'#ff9072',lift:4});const r=rng(8);for(let i=0;i<26;i++){const a=r()*TAU,q=r()*44;dot(c,-2+Math.cos(a)*q,352+Math.sin(a)*q*.8,3+r()*4,r()>.5?'#ffe0cf':'#7a1420',.9)}};
// one tooth, crown up, 240 x 700 units; mode 0 dark, 1 found, 2 packed
const paint=mode=>c=>{const r=rng(5+mode);les(c);
 cut(c,tooth,{color:'#fffaf0',to:'#d9c39a',lift:12,rough:.8,rim:2.4});plies(c,G.svg('M-90 -86 C-110 -130 -114 -180 -108 -216 C-100 -256 -84 -284 -52 -292 C-26 -294 -14 -270 2 -260 C18 -274 40 -288 62 -282 C92 -270 108 -240 108 -204 C106 -160 100 -122 88 -84 C60 -66 -56 -64 -90 -86Z'),{n:3,step:9,color:'#fdf6e6',to:'#e9dcc0',lift:4});
 const dn=G.svg('M-66 -92 C-86 -120 -98 -160 -94 -200 C-86 -236 -66 -248 -44 -250 C-24 -250 -12 -232 2 -224 C18 -234 36 -248 58 -244 C82 -236 96 -210 94 -186 C92 -150 80 -116 66 -88 C74 20 72 110 54 196 C44 254 26 308 8 328 C-2 336 -8 330 -14 318 C-38 270 -54 206 -64 128 C-72 60 -72 -20 -66 -92Z');
 cut(c,dn,{color:'#f8d99a',to:'#c98f48',lift:6,rough:.8,paint:q=>{const A=[];for(let y=-240;y<320;y+=9)for(const s of[-1,1])A.push([[s*8,y+8],[s*46,y],[s*100,y-10]]);lines(q,A,{color:'#8a5522',w:1.8,a:.35,emboss:.3})}});
 plies(c,dn,{n:2,step:14,color:'#f3cb84',to:'#dda85c',lift:4});
 const old=mode===0;hole(c,can,{color:old?'#5a3a2e':mode===1?'#c97a12':'#7d420a',to:old?'#2c1a1c':mode===1?'#8a4a08':'#4a2406',depth:12,rough:.6,lip:'rgba(255,240,205,.8)'});
 if(old){// what is left of the filling, dull
  cut(c,G.svg('M-30 -110 C-20 -118 18 -118 30 -108 C22 -40 18 60 14 150 C10 210 4 270 -3 306 C-8 270 -14 210 -18 150 C-22 60 -26 -40 -30 -110Z'),{color:'#b9704a',to:'#7a3f28',lift:5,rough:1.2});for(const x of[-8,6])lines(c,[[[x,-104],[x*.7,60],[x*.2-1,280]]],{color:'#5a2a18',w:2.6,a:.5,emboss:.35})}
 else{pool(c,0,-60,210,'255,220,120',mode===1?.9:.4,.4,1.5);
  const cell=(x,y,k,a)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);for(const d of[-1,1])cut(c,G.ellipse(d*10.5,0,12,10.5,20),{color:'#ffd04a',to:'#d98512',lift:3,rough:.2,rim:1});for(const d of[-1,1])oval(c,d*10.5-3,-3.6,4.6,2.6,-.4,'#fff6cf',.95);lines(c,[[[0,-8],[0,8]]],{color:'#8a4a08',w:2});c.restore()};
  if(mode===1)for(const[x,y,a]of[[-14,-150,.4],[16,-100,-.7],[-8,-40,1.1],[8,24,.2],[-4,92,1.3],[2,160,.9]])cell(x,y,1.25,a);
  else{const pts=[];for(let i=0;i<26000&&pts.length<150;i++){const y=-200+r()*520,x=(r()-.5)*112,k=clamp(1.0-(y+190)/900,.42,1);let ok=inside(can,x+7*k*Math.sign(x||1),y);for(const p of pts)if(Math.hypot(p[0]-x,p[1]-y)<17*Math.min(k,p[2])+1.5){ok=false;break}if(ok)pts.push([x,y,k])}pts.sort((a,b)=>a[1]-b[1]);for(const[x,y,k]of pts)cell(x,y,k*.98,r()*3.1)}}
 oval(c,-70,-220,9,34,.35,'#ffffff',.8);const s=c.createLinearGradient(-100,-300,120,340);c.save();c.globalCompositeOperation='source-atop';s.addColorStop(0,'rgba(255,255,255,.12)');s.addColorStop(.5,'rgba(255,255,255,0)');s.addColorStop(1,'rgba(50,14,10,.34)');c.fillStyle=s;c.fillRect(-160,-340,320,760);c.restore()};
const ang=i=>i/N*360;
const disc=c=>{const R=470,r=rng(4);cut(c,G.ellipse(0,0,R,R,160),{color:'#6f86b4',to:'#2b3f6c',lift:22,rough:.4,rim:2.4,paint:q=>{foil(q,-R,-R,2*R,2*R,{a:.3,angle:-30});q.lineWidth=1;for(let i=0;i<60;i++){q.strokeStyle=i&1?'rgba(255,255,255,.07)':'rgba(5,10,30,.12)';q.beginPath();q.arc(0,0,150+i*5.4,0,7);q.stroke()}}});
 cut(c,G.add(G.ellipse(0,0,R-8,R-8,160),G.ellipse(0,0,R-30,R-30,160)),{color:'#243a68',to:'#101b3a',lift:4,rough:.3});for(let i=0;i<N*4;i++){const a=(i/(N*4)-.25)*TAU,b=i%4===0;lines(c,[[[Math.cos(a)*(R-12),Math.sin(a)*(R-12)],[Math.cos(a)*(R-(b?28:20)),Math.sin(a)*(R-(b?28:20))]]],{color:b?'#ffd77e':'#8fb0e2',w:b?3.4:1.6,a:.9})}
 for(let i=0;i<N;i++){c.save();c.rotate(i/N*TAU);hole(c,G.svg('M-40 -432 C-20 -440 20 -440 40 -432 C46 -420 45 -372 40 -340 C32 -280 24 -224 19 -172 C14 -158 -14 -158 -19 -172 C-24 -224 -32 -280 -40 -340 C-45 -372 -46 -420 -40 -432Z'),{color:'#16244a',to:'#060b1c',depth:12,rough:.3,lip:'rgba(170,200,255,.6)'});c.save();c.translate(0,-R0);c.scale(TS,TS);paint(0)(c);c.restore();c.restore()}
 // dim: nothing detected yet
 c.save();c.globalCompositeOperation='source-atop';c.fillStyle='rgba(16,22,58,.36)';c.beginPath();c.arc(0,0,R-32,0,7);c.fill();c.restore();
 for(let i=0;i<N;i++){const a=((i+.5)/N-.25)*TAU,x=Math.cos(a)*418,y=Math.sin(a)*418;cut(c,G.ellipse(x,y,6,6,14),{color:'#f2c65a',to:'#8a5514',lift:3,rough:0});lines(c,[[[x-3,y-2],[x+3,y+2]]],{color:'#4a2a08',w:1.6})}
 cut(c,G.add(G.ellipse(0,0,156,156,90),G.ellipse(0,0,140,140,90)),{color:'#ffd778',to:'#93591a',lift:12,rough:.3,rim:2,paint:q=>foil(q,-160,-160,320,320,{a:.8})});cut(c,G.ellipse(0,0,139,139,90),{color:'#17224a',to:'#080d22',lift:0,rough:0,paint:q=>{pool(q,-30,-50,170,'120,150,240',.4);for(let i=1;i<7;i++){q.strokeStyle='rgba(140,170,240,.12)';q.lineWidth=1.4;q.beginPath();q.arc(0,0,i*21,0,7);q.stroke()}}})};
const chamber=c=>{const g=c.createLinearGradient(0,500,300,1450);g.addColorStop(0,'#24335c');g.addColorStop(1,'#0a1126');c.fillStyle=g;c.fillRect(-140,430,1400,1080);const r=rng(6);
 cut(c,G.add(G.rect(-130,430,1360,1080),G.ellipse(540,962,512,512,160)),{color:'#3c4f7e',to:'#141d3c',lift:26,rough:.8,rim:2,paint:q=>{for(let i=0;i<150;i++)lines(q,[[[-130,436+i*7.2],[1230,440+i*7.2+r()*3]]],{color:i&1?'#8ea8da':'#050a1c',w:1,a:.13});for(const[x,y]of[[34,1262],[1046,1262],[34,650],[1046,650]]){cut(q,G.ellipse(x,y,28,28),{color:'#a9bbdd',to:'#4a5d8c',lift:7,rough:.3,rim:2});cut(q,G.poly([...Array(6)].map((_,i)=>[x+Math.cos(i*1.047+.3)*14,y+Math.sin(i*1.047+.3)*14])),{color:'#1a2548',lift:0,rough:0})}for(const s of[0,1])for(let i=0;i<5;i++)hole(q,G.rrect(s?968:18,744+i*0+ (i*24)-0+ (s?0:0)-60,94,11,5),{color:'#060a1a',depth:6})}});
 for(const R of[506,496])lines(c,[[...Array(181)].map((_,i)=>[540+Math.cos(i/180*TAU)*R,962+Math.sin(i/180*TAU)*R])],{color:R>500?'#f2c65a':'#5877b8',w:R>500?3:2,a:.8})};
return{N,R0,TS,paint,disc,chamber,ang}})();
{const FOUND=[1,4,8,9,13,15,18,20,23,26,28],DOM=15,t0=B.b4.t0,e=B.b5.t0+.62,pcr=A('b4','PCR'),fnd=A('b4','found'),el=A('b4','11'),n29=A('b4','29'),dom=A('b4','dominated'),only=A('b4','only'),one=A('b4','one');
 const g=S.group({order:23}).hide(e);g.from(t0-.14,{y:-1010},.56,'io');S.sfx(t0-.14,'slide',.9);
 g.add(inst('chamber',G.rect(-120,440,1330,1060),{color:'#1b2850',lift:34,thick:4,rough:.6,plies:0,tex:.4,res:1,grainy:false,paint:wheel.chamber},{z:-40}));
 const w=S.group({x:540,y:962,z:-10});w.add(finst('disc',[-476,-476,480,484],wheel.disc,{lift:26,res:1.15,tex:.3}));w.from(t0-.1,{rot:-64},1.15,'out');w.to(t0+1.05,{rot:7},B.b5.t0-t0,'lin');
 // the reader's lamp turns once; what it finds stays lit
 const ts=pcr-.1,te=el+.16,ang=t=>-96+360*E.sine(clamp((t-ts)/(te-ts)));
 const beam=S.dyn((c,t,q)=>{const p=q.get('p',t);if(p<=0)return;const a=(ang(t)-90)*Math.PI/180;c.globalCompositeOperation='screen';for(const[hw,al]of[[.17,.20],[.115,.26],[.06,.34]]){const G1=c.createRadialGradient(0,0,130,0,0,470);G1.addColorStop(0,`rgba(255,226,150,${al*p*1.6})`);G1.addColorStop(1,`rgba(255,176,70,${al*p*.55})`);c.fillStyle=G1;c.beginPath();c.moveTo(Math.cos(a-hw)*146,Math.sin(a-hw)*146);c.arc(0,0,462,a-hw,a+hw);c.lineTo(Math.cos(a+hw)*146,Math.sin(a+hw)*146);c.arc(0,0,146,a+hw,a-hw,true);c.fill()}},{});beam.set(-1e8,{p:0});beam.to(ts-.12,{p:1},.2,'out').to(te+.02,{p:0},.4,'sine');
 const at=i=>{const want=((wheel.ang(i)+96)%360+360)%360/360;let lo=ts,hi=te;for(let k=0;k<30;k++){const m=(lo+hi)/2;(ang(m)+96)/360<want?lo=m:hi=m}return(lo+hi)/2};
 const lit=FOUND.map(i=>{const q=S.group({rot:wheel.ang(i)}),n=finst('lit',[-150,-330,150,420],wheel.paint(1),{lift:14,res:.62,tex:.22,sh:.7},{y:-wheel.R0,s:wheel.TS}),gl=S.glow({y:-wheel.R0,r:120,color:'#ffbf4a',a:.6});gl.sway({x:1,period:2});q.add(gl,n);const T=at(i);n.from(T,{s:wheel.TS*.86,a:0},.26,'back');gl.from(T,{a:1},.7,'out');S.sfx(T,'tick',.35);q.i=i;w.add(q);return q});
 w.add(beam);
 // the count in the hub stays upright
 const hub=S.group({x:540,y:962,z:-6}),cn=S.counter({y:-22,size:150,color:'yellow',lift:12,thick:4,from:0});FOUND.map(at).sort((a,b)=>a-b).forEach((T,k)=>cn.set(T,{v:k+1}));cn.show(ts-.1);const of=S.text('of 29',{y:74,size:62,color:'enamel',lift:9});of.from(n29-.1,{y:120,a:0},.3,'soft');hub.add(cn,of);
 const ring=S.dyn((c,t)=>{const p=clamp((t-n29+.08)/.62);if(p<=0||p>=1)return;c.globalCompositeOperation='screen';c.lineWidth=26*(1-p);c.strokeStyle=`rgba(190,214,255,${.8*(1-p)})`;c.beginPath();c.arc(0,0,lerp(150,470,E.out(p)),0,7);c.stroke()},{});w.add(ring);
 g.add(w,hub);const dk=L.dark(540,962,620,{});dk.set(-1e7,{p:.42}).to(dom-.1,{p:.8,r:430,cx:812,cy:900},.6);g.add(dk);
 // one tooth is lifted out: here it is most of what was found
 const mv=dom-.12;for(const n of[w,hub])n.to(mv,{x:262},.75,'io');
 {const q=lit.find(v=>v.i===DOM);q.hide(mv+.04);const a=(wheel.ang(DOM)+w.get('rot',mv+.04)-90)*Math.PI/180,x0=540+Math.cos(a)*wheel.R0,y0=962+Math.sin(a)*wheel.R0,big=S.group({x:x0,y:y0,s:wheel.TS,rot:wheel.ang(DOM)+w.get('rot',mv+.04)-360,z:0}),gl=S.glow({y:-20,r:460,color:'#ffb43c',a:.0});
  const slot=S.group({});slot.add(finst('packed',[-160,-340,160,430],wheel.paint(2),{lift:16,res:1.35,tex:.28}));big.add(gl,slot);big.show(mv+.04).to(mv+.04,{x:808,y:858,s:.93,rot:6,z:60},.8,'io');gl.to(mv+.7,{a:.55},.4,'out');big.sway({rot:.8,y:5,period:4.4});g.add(big);
  const tag=S.tag('dominant in 1',{x:800,y:1286,size:48,color:'gold',z:74,lift:16,rot:-2});tag.from(only+.1,{s:.5,a:0},.36,'back');g.add(tag);S.sfx(mv+.05,'whoosh',.6);S.sfx(only+.1,'pop',.6)}
 S.sfx(n29-.05,'thud',.5)}
// ================= b5 the scales: root-filled teeth without a lesion and with one =================
// one small gold pair, painted into a bigger sheet
const mini=(c,x,y,k,a)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);for(const d of[-1,1])cut(c,G.ellipse(d*10.5,0,12.4,11,20),{color:'#ffd453',to:'#d17d0c',lift:3.4,rough:.2,rim:1.2});for(const d of[-1,1]){oval(c,d*10.5,1,7,6,0,'#ffe58f',.55);oval(c,d*10.5-3,-3.8,4.6,2.6,-.4,'#fffbe0',.95)}lines(c,[[[0,-9],[0,9]]],{color:'#8a4a08',w:2.2});c.restore()};
const BRASS=['#f6cf6c','#8d5714'];
const scales=(()=>{const RW=208,hr=y=>112*Math.pow(Math.max(0,1-Math.pow(clamp((y+330)/396),3.3)),.58),hc=y=>46*Math.pow(Math.max(0,1-Math.pow(clamp((y+330)/388),3)),.9)+2.4,ax=y=>-9*Math.pow(clamp((y+100)/170),2);
const side=(h,y0,y1,dy=4)=>{const l=[],r=[];for(let y=y0;y<=y1;y+=dy){l.push([ax(y)-h(y),y]);r.unshift([ax(y)+h(y),y])}return[[...l,...r]]},root=side(hr,-250,66),can=side(hc,-250,56);
const win=les=>c=>{const r=rng(les?7:4),out=root[0];c.save();c.beginPath();c.arc(0,0,RW,0,7);c.clip();const g=c.createLinearGradient(-120,-200,140,220);g.addColorStop(0,'#fdebc0');g.addColorStop(1,'#d09b57');c.fillStyle=g;c.fillRect(-230,-230,460,460);
 const near=(x,y)=>{let m=1e9;for(let i=0;i<out.length;i+=2){const d=Math.hypot(out[i][0]-x,out[i][1]-y);if(d<m)m=d}return les?Math.min(m-32,(Math.hypot(x+8,(y-84)*1.08)/118-1)*110):m-32};foamBone(c,[-215,-215,430,430],{seed:les?12:31,pitch:47,strut:8,edge:3,near});
 const O=d=>[G.smooth(G.offset(root,d)[0].filter((_,i)=>i%3===0))[0]];
 cut(c,O(29),{color:'#fffbe8',to:'#ecd09a',lift:6,rough:.6});cut(c,O(21),{color:'#fff3cf',to:'#dcb673',lift:3,rough:.4});hole(c,O(15),{color:'#b04632',to:'#7c291d',depth:6,rough:.4});
 if(les){const b=d=>G.blob(-8,84,120-d,104-d,{seed:9,amp:.09});hole(c,b(0),{color:'#5a141b',to:'#34070e',depth:13,rough:1.4,lip:'rgba(255,238,200,.8)'});cut(c,b(8),{color:'#a3242d',to:'#6c121d',lift:8,rough:1.4});plies(c,b(18),{n:4,step:15,color:'#b92f36',to:'#ff9f80',lift:5});for(let i=0;i<11;i++){const a=i/11*TAU+r()*.4;vessels(c,{from:[-8+Math.cos(a)*110,84+Math.sin(a)*94],dir:a*57.3+180+(r()-.5)*50,len:40+r()*26,w:4.4,depth:2,seed:i+4,color:i%4===3?'#5877c4':'#7a0f1c',lift:2,a:.95})}for(let i=0;i<54;i++){const a=r()*TAU,q=Math.sqrt(r()),R=2.4+r()*4,x=-8+Math.cos(a)*q*96,y=84+Math.sin(a)*q*82;cut(c,G.ellipse(x,y,R,R*.94,14),{color:r()>.4?'#ffd9c4':'#f29f8a',to:'#d9705c',lift:2,rough:0})}}
 // ligament fibres
 const n=nrm(out),F=[];out.forEach((p,i)=>{if(p[1]<-215||les&&p[1]>18)return;for(let k=0;k<2;k++){const v=n[i],t=(r()-.5)*9;F.push([[p[0],p[1]],[p[0]+v[0]*16+t*v[1],p[1]+v[1]*16-t*v[0]]])}});lines(c,F,{color:'#ffb79a',w:1.8,a:.95});
 cut(c,root,{color:'#efca86',to:'#b57f3f',lift:10,rough:.7,rim:1.8});cut(c,G.offset(root,-8),{color:'#ffeaba',to:'#dfa957',lift:4,rough:.5,paint:q=>{const A=[];for(let y=-250;y<66;y+=5)for(const s of[-1,1])A.push([[ax(y)+s*hc(y),y],[ax(y)+s*lerp(hc(y),hr(y),.5),y-7],[ax(y)+s*(hr(y)-6),y-16]]);lines(q,A,{color:'#935c26',w:1.2,a:.42,emboss:.3})}});
 for(const u of[.66,.33])cut(c,side(y=>lerp(hc(y),hr(y),u),-250,52),{color:u>.5?'#f9d796':'#eebb6a',to:u>.5?'#d39a4c':'#b97a34',lift:3.4,rough:.6,a:.9,paint:q=>{const A=[];for(let y=-250;y<60;y+=5)for(const s of[-1,1])A.push([[ax(y)+s*hc(y),y],[ax(y)+s*(hr(y)-14),y-13]]);lines(q,A,{color:'#935c26',w:1.1,a:.36,emboss:.25})}});
 hole(c,can,{color:'#4c2a4f',to:'#1b0f2c',depth:9,rough:.5,lip:'rgba(255,244,212,.95)'});
 const gp=[...Array(9)].map((_,i)=>{const y=lerp(-250,40,i/8);return[ax(y),y]});cut(c,G.strip(gp,t=>lerp(38,5,Math.pow(t,1.4))),{color:'#f7ae7c',to:'#b0522a',lift:7,rough:.5,rim:1.4});lines(c,[gp.map(([x,y],i)=>[x-9*(1-i/9),y])],{color:'#ffe1c8',w:3.4,a:.75,taper:.6});
 const v=c.createRadialGradient(-30,-40,90,0,0,RW);v.addColorStop(0,'rgba(40,8,20,0)');v.addColorStop(.72,'rgba(40,8,20,.06)');v.addColorStop(1,'rgba(40,8,20,.62)');c.fillStyle=v;c.fillRect(-RW,-RW,2*RW,2*RW);c.restore()};
const pairs=c=>{const r=rng(6);const A0=[1.5,.7,2.3,1.2,1.9,.9,1.6,2.2,1.3,1.8,1.5,1.6];for(let i=0;i<12;i++){const y=-186+i*20.4,s=i%2?1:-1,k=lerp(.98,.6,i/11);mini(c,ax(y)+s*Math.max(0,hc(y)-12*k-2),y,k,A0[i])}mini(c,ax(60)+2,66,.6,.4)};
const glass=c=>{c.lineCap='round';for(const[a0,a1,w,o]of[[3.45,4.35,12,.36],[4.5,4.66,12,.26],[.55,.95,8,.16]]){c.strokeStyle=`rgba(255,255,255,${o})`;c.lineWidth=w;c.beginPath();c.arc(0,0,RW-20,a0,a1);c.stroke()}};
const frame=c=>{const O=RW+30,ring=(a,b)=>G.add(G.ellipse(0,0,a,a,140),G.ellipse(0,0,b,b,140));
 // crest with the hook
 const lf=G.svg('M0 4 C14 -10 40 -8 58 6 C74 18 96 16 104 4 C104 26 82 42 58 36 C36 30 16 26 0 30Z');for(const d of[-1,1])cut(c,G.tf(lf,{y:-O-20,sx:d}),{color:BRASS[0],to:BRASS[1],lift:8,rough:.4,rim:2,paint:q=>foil(q,-110,-O-34,220,70,{a:.7})});
 for(const d of[-1,1])lines(c,[spiral(d*84,-O-6,13,d>0?-1:4.1,1.3,d).map(p=>p)],{color:'#6b3f0c',w:3,emboss:.6});cut(c,G.add(G.ellipse(0,-O-26,24,26,40),G.ellipse(0,-O-26,11,13,30)),{color:'#ffdd86',to:BRASS[1],lift:8,rough:.3,rim:2});
 // lugs for the plate chains
 for(const d of[-1,1])cut(c,G.add(G.ellipse(d*112,O*.89,15,15,30),G.ellipse(d*112,O*.89+2,6,6,20)),{color:BRASS[0],to:BRASS[1],lift:6,rough:.3});
 cut(c,ring(O,RW),{color:'#f3c65a',to:'#8a5514',lift:15,rough:.3,rim:2.4,paint:q=>foil(q,-O,-O,2*O,2*O,{a:.8})});cut(c,ring(O-7,RW+7),{color:'#a86a1c',to:'#5e350a',lift:0,rough:.2});
 for(let i=0;i<64;i++){const a=i/64*TAU,x=Math.cos(a),y=Math.sin(a),k=RW+15;cut(c,G.ellipse(x*k,y*k,7,7,16),{color:'#ffe08c',to:'#a0641a',lift:3,rough:0,rim:1})}
 const K=[];for(let i=0;i<150;i++){const a=i/150*TAU;K.push([[Math.cos(a)*(RW+1),Math.sin(a)*(RW+1)],[Math.cos(a+.05)*(RW+7),Math.sin(a+.05)*(RW+7)]])}lines(c,K,{color:'#6b3f0c',w:1.8,a:.7});for(let i=0;i<4;i++){const a=i/4*TAU+.785,x=Math.cos(a)*(RW+15),y=Math.sin(a)*(RW+15);cut(c,G.ellipse(x,y,14,14,26),{color:'#ffdd86',to:'#8a5514',lift:5,rough:.2,rim:1.6});lines(c,[[[x-7,y-5],[x+7,y+5]]],{color:'#4a2a08',w:3})}};
const plateW=402,plateP=c=>{const w=plateW/2,h=80;c.lineCap='round';for(const d of[-1,1])for(let i=0;i<4;i++){const y=-h-34+i*10,o=i%2;cut(c,G.add(G.ellipse(d*112,y,o?4:7,8,18),G.ellipse(d*112,y,o?1.5:3.4,4,14)),{color:BRASS[0],to:BRASS[1],lift:3,rough:0})}
 const S0=G.svg(`M${-w} ${-h+22} C${-w+14} ${-h+20} ${-w+22} ${-h+12} ${-w+24} ${-h} L${w-24} ${-h} C${w-22} ${-h+12} ${w-14} ${-h+20} ${w} ${-h+22} L${w} ${h-22} C${w-14} ${h-20} ${w-22} ${h-12} ${w-24} ${h} L${-w+24} ${h} C${-w+22} ${h-12} ${-w+14} ${h-20} ${-w} ${h-22}Z`);
 cut(c,S0,{color:BRASS[0],to:BRASS[1],lift:14,rough:.4,rim:2.2,paint:q=>foil(q,-w,-h,2*w,2*h,{a:.75})});cut(c,G.offset(S0,-8),{color:'#5a1730',to:'#2a0a1c',lift:0,rough:.3,rim:.6,paint:q=>{const r=rng(3);for(let i=0;i<60;i++)lines(q,[[[-w,-h+i*2.8],[w,-h+i*2.8+r()*2]]],{color:i&1?'#b8506a':'#12040c',w:1,a:.16});pool(q,-70,-50,230,'255,170,150',.22)}});lines(c,[[...G.offset(S0,-14)[0],G.offset(S0,-14)[0][0]]],{color:'#e9b949',w:1.8,a:.8});for(const[x,y]of[[-w+30,0],[w-30,0]])cut(c,G.poly([[x,y-9],[x+7,y],[x,y+9],[x-7,y]]),{color:'#ffdd86',to:'#a0641a',lift:3,rough:0})};
// beam with scroll ends, pointer hanging from its middle
const beam=c=>{const half=G.svg('M0 -30 C40 -34 70 -14 110 -10 C160 -4 210 -14 244 -22 C262 -28 284 -22 286 -6 C288 10 270 16 260 6 C264 4 272 0 268 -6 C262 -12 246 -4 238 2 C200 20 150 22 104 20 C66 18 40 30 0 32Z');
 cut(c,G.svg('M-9 0 L9 0 L4 118 L0 146 L-4 118Z'),{color:'#ffe08c',to:'#a0641a',lift:9,rough:.2,rim:1.6});cut(c,G.poly([[0,96],[9,110],[0,126],[-9,110]]),{color:'#d8404a',to:'#7d1020',lift:4,rough:0,rim:1.2});
 for(const d of[-1,1]){const s=G.tf(half,{sx:d});cut(c,s,{color:BRASS[0],to:BRASS[1],lift:13,rough:.4,rim:2.4,paint:q=>foil(q,-290,-40,580,80,{a:.8})});hole(c,G.tf(G.svg('M44 -4 C70 -8 92 2 118 4 C96 12 66 10 44 8Z M134 5 C160 6 186 2 208 -6 C190 12 160 14 134 12Z'),{sx:d}),{color:'#3d0a1c',to:'#1d0510',depth:6,rough:.2,lip:'rgba(255,240,190,.8)'});lines(c,[[[0,-24],[40,-26],[74,-10],[112,-4],[170,-4],[226,-14]].map(([x,y])=>[x*d,y])],{color:'#fff3c4',w:2.4,a:.8})}
 for(const x of[-265,265])cut(c,G.ellipse(x,-2,9,9,20),{color:'#fff0b8',to:'#a0641a',lift:5,rough:0,rim:1.4});
 cut(c,G.ellipse(0,0,46,46,60),{color:'#f3c65a',to:'#7d4a10',lift:12,rough:.3,rim:2.4,paint:q=>foil(q,-46,-46,92,92,{a:.8})});cut(c,G.star(0,0,8,34,17),{color:'#8a5514',to:'#5e350a',lift:0,rough:.1});cut(c,G.star(0,0,8,30,14),{color:'#ffe08c',to:'#c58a2a',lift:4,rough:.1,rim:1.4});cut(c,G.ellipse(0,0,11,11,26),{color:'#d8404a',to:'#7d1020',lift:4,rough:0,rim:1.6});dot(c,-3,-4,3,'#ffd9d4')};
const column=c=>{const prof=[[-60,26],[20,24],[60,18],[96,40],[112,40],[124,20],[150,17],[330,21],[470,24],[520,20],[536,42],[556,42],[570,26],[600,34],[650,58],[690,74],[720,66],[740,92],[790,92],[860,96]],L0=G.smooth(prof.map(([y,w])=>[-w,y]),false)[0],R0=L0.map(([x,y])=>[-x,y]).reverse();
 cut(c,[[...L0,...R0]],{color:'#eebf55',to:'#7a4811',lift:20,rough:.4,rim:2.4,paint:q=>{const g=q.createLinearGradient(-60,0,60,0);for(const[t,k]of[[0,'rgba(70,30,4,.75)'],[.3,'rgba(255,240,190,.75)'],[.42,'rgba(255,240,190,.1)'],[.72,'rgba(90,44,6,.45)'],[1,'rgba(50,20,4,.85)']])g.addColorStop(t,k);q.fillStyle=g;q.fillRect(-110,-80,220,960);for(let i=0;i<7;i++){const x=-15+i*5;lines(q,[[[x,156],[x*1.18,460]]],{color:'#5e350a',w:1.6,a:.6,emboss:.5})}for(const y of[96,112,536,556,720,740])lines(q,[[[-96,y],[96,y]]],{color:'#5e350a',w:2.2,a:.8,emboss:.6})}});
 // leaves round the foot
 for(let i=-2;i<=2;i++)cut(c,G.tf(G.svg('M0 -44 C16 -26 20 6 0 34 C-20 6 -16 -26 0 -44Z'),{x:i*25,y:664,rot:i*9,s:1-Math.abs(i)*.08}),{color:'#ffdc83',to:'#a0641a',lift:5,rough:.3,rim:1.6,paint:q=>lines(q,[[[i*25,630],[i*25,694]]],{color:'#6b3f0c',w:2,a:.7})})};
const arcScale=c=>{const p=[],q=[];for(let i=0;i<=20;i++){const a=(-19+i*1.9)*Math.PI/180;p.push([Math.sin(a)*172,Math.cos(a)*172]);q.unshift([Math.sin(a)*126,Math.cos(a)*126])}cut(c,[[...p,...q]],{color:'#fff3d2',to:'#d9bb80',lift:8,rough:.5,rim:1.6});const K=[];for(let i=-6;i<=6;i++){const a=i*2.7*Math.PI/180,l=i===0?30:i%3?12:20;K.push([[Math.sin(a)*168,Math.cos(a)*168],[Math.sin(a)*(168-l),Math.cos(a)*(168-l)]])}lines(c,K,{color:'#5a1730',w:2.6});lines(c,[K[6]],{color:'#c8323e',w:5})};
// one half of the closed curtain
const drape=sd=>c=>{const r=rng(sd*17+3),x0=sd<0?-130:528,n=10,w=68,nz=noise1(sd+40);for(let i=0;i<n;i++){const X=x0+i*w,l=[],q=[];for(let y=470;y<=1500;y+=30){const v=nz(y/420+i*1.7)*13;l.push([X-10+v,y]);q.unshift([X+w+12+nz(y/380+i*1.7+9)*13,y])}
  cut(c,[[...l,...q]],{color:'#8c1f37',to:'#5c1029',lift:15,rough:.6,rim:1,paint:z=>{const g=z.createLinearGradient(X-10,0,X+w+12,0);for(const[t,k]of[[0,'rgba(24,2,14,.78)'],[.2,'rgba(80,8,30,.1)'],[.44,'rgba(255,120,104,.36)'],[.56,'rgba(255,150,120,.22)'],[.8,'rgba(60,4,26,.35)'],[1,'rgba(18,2,12,.82)']])g.addColorStop(t,k);z.fillStyle=g;z.fillRect(X-40,460,w+90,1060);
   // woven pattern, narrower where the cloth turns
   for(let j=0;j<8;j++){const Y=560+j*118+(i%2)*59,M=G.tf(G.svg('M0 -46 C10 -28 26 -22 26 0 C26 22 10 28 0 46 C-10 28 -26 22 -26 0 C-26 -22 -10 -28 0 -46Z'),{x:X+w*.5+2,y:Y,sx:.86}),I=G.tf(G.svg('M0 -26 C6 -14 14 -10 14 0 C14 10 6 14 0 26 C-6 14 -14 10 -14 0 C-14 -10 -6 -14 0 -26Z'),{x:X+w*.5+2,y:Y,sx:.86});cut(z,M,{color:'#d9694f',to:'#a83440',a:.4,lift:2,rough:.4,rim:.5});cut(z,I,{color:'#f0b45c',to:'#c8703c',a:.5,lift:1.6,rough:.3,rim:.5});for(const e of[-1,1])lines(z,[[[X+w*.5+2,Y+e*46],[X+w*.5+2+8*e,Y+e*56],[X+w*.5+2,Y+e*64]]],{color:'#e08a54',w:2.4,a:.4})}}})}
 // braid down the free edge
 const E0=sd<0?556:530,B0=[];for(let y=470;y<1500;y+=15)B0.push([E0+(sd<0?-6:6)+nz(y/420)*6,y]);for(const[x,y]of B0)cut(c,G.tf(G.ellipse(0,0,11,7,16),{x,y,rot:32}),{color:'#ffd977',to:'#a4681a',lift:3,rough:0,rim:1});
 const g=c.createLinearGradient(0,520,0,1440);g.addColorStop(0,'rgba(16,2,12,.42)');g.addColorStop(.25,'rgba(16,2,12,0)');g.addColorStop(.75,'rgba(16,2,12,.1)');g.addColorStop(1,'rgba(12,2,14,.7)');c.globalCompositeOperation='source-atop';c.fillStyle=g;c.fillRect(-200,450,1500,1100);c.globalCompositeOperation='source-over'};
return{RW,win,pairs,glass,frame,plateP,plateW,beam,column,arcScale,drape,ax,hc}})();
{const t0=B.b5.t0,T1=B.b6.t0-.2,e=T1+.62,study=A('b5','2006'),fnd=A('b5','found'),just=A('b5','just'),oft=A('b5','often'),rf=A('b5','root-filled'),wo=A('b5','without'),les=A('b5','lesion'),wi=A('b5','with'),one=A('b5','one'),PX=540,PY=650,ARM=265;
 const g=S.group({order:24}).show(t0-.2).hide(e),cl=[-1,1].map(d=>{const n=finst('drape'+d,d<0?[-140,470,572,1480]:[508,470,1220,1480],scales.drape(d),{lift:30,res:1,tex:.34},{z:-50});n.from(t0-.18,{x:d*760},.5,'io');n.to(T1,{x:d*800},.56,'io');g.add(n);return n});S.sfx(t0-.18,'slide',.9);S.sfx(T1,'slide',.9);
 const warm=S.glow({x:540,y:860,r:640,color:'#ff9a5c',a:.0});warm.to(t0+.25,{a:.34},.6,'sine').to(T1,{a:0},.2);g.add(warm);
 const rig=S.group({z:0});rig.from(study-.12,{y:-900},.62,'soft');rig.to(T1-.02,{y:-960},.44,'in');S.sfx(study+.2,'thud',.5);
 rig.add(finst('scol',[-110,-70,110,870],scales.column,{lift:24,res:1.1,tex:.3},{x:PX,y:PY,z:-6}),finst('sarc',[-70,110,70,190],scales.arcScale,{lift:8,res:1.5},{x:PX,y:PY,z:-2}));
 const bm=finst('sbeam',[-296,-54,296,152],scales.beam,{lift:18,res:1.4,tex:.26},{x:PX,y:PY,z:6});
 const md=[-1,1].map(d=>{const q=S.group({x:PX+d*ARM,y:PY+262,s:.93,z:4}),gl=S.glow({x:-4,y:-60,r:190,color:'#ffb12e',a:0}),pr=finst('spairs',[-60,-215,60,90],scales.pairs,{lift:5,res:1.6,tex:.18});
  q.add(finst('swin'+d,[-scales.RW-4,-scales.RW-4,scales.RW+4,scales.RW+4],scales.win(d>0),{lift:0,shadow:0,res:1.4,tex:.3}));
  pr.from(fnd-.05,{a:0},.3,'out');gl.to(fnd-.05,{a:.95},.22,'out').to(fnd+.3,{a:.5},.5,'sine');gl.sway({x:1,period:2.4});
  if(d>0){const rd=S.glow({x:-8,y:90,r:170,color:'#ff4a34',a:.12});rd.to(wi,{a:.95},.18,'out').to(wi+.25,{a:.35},.3,'sine').to(wi+.6,{a:.8},.2,'out').to(wi+.85,{a:.4},.4);q.add(rd)}
  // light runs down both root fillings
  const sh=S.dyn((c,t)=>{const p=(t-rf+.05)/.75;if(p<=0||p>=1)return;c.save();c.beginPath();c.arc(0,0,scales.RW,0,7);c.clip();c.globalCompositeOperation='screen';const y=lerp(-230,60,E.io(p)),G1=c.createRadialGradient(0,y,0,0,y,86);G1.addColorStop(0,'rgba(255,190,130,.95)');G1.addColorStop(1,'rgba(255,120,60,0)');c.fillStyle=G1;c.fillRect(-46,y-90,92,180);c.restore()},{});
  q.add(pr,gl,sh,finst('sglass',[-200,-200,200,200],scales.glass,{lift:0,shadow:0,res:1,tex:0}),finst('sframe',[-250,-300,250,250],scales.frame,{lift:16,res:1.3,tex:.24}),finst('splate',[-206,-124,206,84],scales.plateP,{lift:14,res:1.4,tex:.26},{y:334}));
  const num=S.counter({x:0,y:312,size:122,dp:d<0?1:0,suffix:'%',color:'yellow',lift:9,thick:4});num.show(just-.12);num.set(just-.12,{v:d<0?41:39}).to(just-.1,{v:d<0?81.5:78},oft+.32-just,'out');num.from(just-.12,{s:.6,a:0},.3,'back');
  const lb=S.text(d<0?'no lesion':'lesion',{x:0,y:387,size:43,color:'enamel',lift:4});const w=d<0?wo:wi;lb.to(w-.05,{s:1.22},.16,'out').to(w+.4,{s:1},.4,'io');q.add(num,lb);
  q.to(w-.05,{s:.965},.22,'back').to(w+.55,{s:.93},.4,'io');rig.add(q);return q});
 rig.add(bm);
 // it swings, then stands level: just as often
 const sw=[[study-.12,8,.01],[study+.42,-5.5,.5],[fnd+.05,4,.42],[fnd+.47,-2.4,.36],[just+.05,1.2,.3],[just+.36,0,.3],[wo,-1.5,.24],[wo+.5,0,.45],[wi,1.5,.24],[wi+.46,0,.4]];let pr=0;for(const[t,a,d]of sw){bm.to(t,{rot:a},d,'sine');md.forEach((q,i)=>q.to(t,{y:PY+262+(i?1:-1)*ARM*Math.sin(a*Math.PI/180),x:PX+(i?1:-1)*ARM*Math.cos(a*Math.PI/180),rot:(a-pr)*-.18},d,'sine').to(t+d,{rot:0},.3,'sine'));pr=a}
 S.sfx(just+.36,'tick',.7);S.sfx(oft+.3,'thud',.4);
 // the accusation hangs on the tooth with a lesion, until the other side shows the same
 const mk=L.mask({x:PX+ARM,y:PY+116,s:.62,z:30,tail:120});mk.from(fnd+.32,{y:PY-40,rot:24,a:0},.4,'back');mk.to(wo+.12,{rot:-34,x:PX+ARM+22,y:PY+164},.62,'bounce').to(wo+.8,{rot:-27},.4,'sine');mk.sway({rot:1.6,period:2.8});rig.add(mk);S.sfx(wo+.3,'tap',.4);
 const dk=L.dark(540,930,760,{rgb:'30,4,22'});dk.set(-1e7,{p:.62});dk.show(t0+.3);g.add(dk,rig);dk.to(T1,{p:0},.2);
 for(const d of[-1,1]){const f=fore(G.tf(G.smooth([[-140,480],[44,480],[30,620],[52,760],[18,900],[36,1080],[4,1240],[22,1500],[-140,1500]]),d>0?{x:1080,sx:-1}:{}),{z:120,blur:8,color:'#3b0a1e',to:'#12030d',rimc:'rgba(255,130,110,.3)'});f.from(t0-.1,{x:d*300},.5,'io');f.to(T1,{x:d*340},.4,'in');g.add(f)}}
// ================= b6 the light table: 25 treated roots against 25 with a first infection, cut across =================
const table=(()=>{const PIT=94,SW=496,SH=676;
// one root cut across, 92 px
const section=(c,x,y,{kind,gold,seed})=>{const r=rng(seed*31+7),A=G.blob(x,y,44+r()*2,42+r()*3,{seed,amp:.07}),C=G.tf(G.blob(0,0,27,21,{seed:seed+9,amp:.12}),{x,y,rot:r()*180});
 if(gold)cut(c,G.offset(A,7),{color:'#ffd23f',to:'#e08a08',lift:9,rough:.5,rim:2});cut(c,G.offset(A,2.5),{color:gold?'#ffe9a0':'#c9a06a',to:gold?'#d98d12':'#7d5834',lift:gold?3:7,rough:.6});cut(c,A,{color:'#fff4d8',to:'#dfb87c',lift:3,rough:.6,rim:1.6,paint:q=>{const L0=[];for(let i=0;i<64;i++){const a=i/64*TAU+r()*.05;L0.push([[x+Math.cos(a)*20,y+Math.sin(a)*17],[x+Math.cos(a+.07)*33,y+Math.sin(a+.07)*31],[x+Math.cos(a)*46,y+Math.sin(a)*44]])}lines(q,L0,{color:'#96612b',w:1,a:.42})}});cut(c,G.add(G.tf(G.ellipse(0,0,36,33),{x,y}),C),{color:'#f8dfae',to:'#d3a663',lift:2.4,rough:.6,a:.7});
 hole(c,C,{color:gold?'#a3600f':'#352a5e',to:gold?'#5a2c06':'#17102c',depth:7,rough:.4,lip:'rgba(255,250,228,.95)'});
 if(gold)pool(c,x,y,32,'255,220,110',.7);
 if(kind)cut(c,G.blob(x-11,y+5,8.5,8,{seed:seed+2,amp:.1}),{color:'#f5a878',to:'#b0522a',lift:3,rough:.3});else lines(c,[[[x-18,y-8],[x-6,y-2],[x+4,y-9],[x+17,y+3]],[[x-15,y+8],[x,y+4],[x+14,y+10]]],{color:'#c96a70',w:3,a:.8});
 const bead=(u,v,k)=>{cut(c,G.ellipse(x+u,y+v,5.2,5,14),{color:['#8fbaf2','#5b8ad8','#bcd8fb'][k%3],to:'#2f5cab',lift:2,rough:0});dot(c,x+u-1.6,y+v-1.9,1.4,'#ffffff',.95)};
 if(gold){bead(14,9,0);bead(6,13,1);mini(c,x+1,y-3,.98,-.5+r()*1.4)}else{const p=[[4,-11],[12,-6],[15,3],[4,8],[-3,-4],[11,11]],m=3+Math.floor(r()*3);for(let i=0;i<m;i++)bead(p[i][0],p[i][1],i+seed)}};
const pos=i=>[(i%5-2)*PIT,-SH/2+178+44+4+Math.floor(i/5)*PIT];
const slide=(kind,hit)=>c=>{const w=SW/2,h=SH/2;
 cut(c,G.rrect(-w,-h,SW,SH,14),{color:'#eaf6fb',to:'#a9c8df',lift:16,rough:.2,rim:3,paint:q=>{foil(q,-w,-h,SW,SH,{a:.35,angle:-38});q.strokeStyle='rgba(60,120,150,.55)';q.lineWidth=5;q.strokeRect(-w+3,-h+3,SW-6,SH-6)}});
 // cover slip
 cut(c,G.rrect(-w+9,-h+174,SW-18,SH-184,8),{color:'#f7fcff',to:'#cfe3f0',lift:5,rough:.2,rim:2,paint:q=>{pool(q,-90,-40,330,'255,255,255',.9);q.strokeStyle='rgba(70,130,165,.35)';q.lineWidth=2;q.strokeRect(-w+13,-h+178,SW-26,SH-192)}});
 // frosted end with the writing
 cut(c,G.rrect(-w+8,-h+8,SW-16,158,10),{color:kind?'#c4582a':'#33599a',to:kind?'#7c2b14':'#182f5e',lift:4,rough:.3,rim:1.4,paint:q=>{const r=rng(kind+3);for(let i=0;i<2600;i++){q.fillStyle=r()>.5?'rgba(255,255,255,.09)':'rgba(10,6,20,.12)';q.fillRect(-w+r()*SW,-h+r()*170,2,2)}lines(q,[[[-w+18,-h+18],[w-18,-h+18]],[[-w+18,-h+156],[w-18,-h+156]]],{color:'#ffffff',w:1.6,a:.4})}});
 for(let i=0;i<25;i++){const[x,y]=pos(i);section(c,x,y,{kind,seed:i+1+(kind?0:40)})}};
const bed=c=>{const g=c.createLinearGradient(0,560,0,1330);g.addColorStop(0,'#f8fbf4');g.addColorStop(.5,'#dfeaf4');g.addColorStop(1,'#a9c2dd');c.fillStyle='#141c34';c.fillRect(-160,440,1400,1100);
 cut(c,G.rrect(-140,470,1360,852,20),{color:'#6f7f9c',to:'#2c3956',lift:10,rough:.3,rim:2,paint:q=>foil(q,-140,470,1360,852,{a:.25})});hole(c,G.rrect(-120,480,1320,824,10),{color:'#ffffff',depth:8,rough:.2,paint:q=>{q.fillStyle=g;q.fillRect(-160,440,1400,1000);for(const[x,y]of[[180,800],[540,1000],[900,780],[540,640]])pool(q,x,y,420,'255,255,248',.8);for(let x=-100;x<1200;x+=30)lines(q,[[[x,470],[x,1310]]],{color:'#7ea0c8',w:1.2,a:.24});for(let y=480;y<1310;y+=30)lines(q,[[[-120,y],[1200,y]]],{color:'#7ea0c8',w:1.2,a:.24})}});
 cut(c,G.rect(-160,1306,1400,150),{color:'#46567a',to:'#111a33',lift:10,rough:.4,rim:2,paint:q=>{foil(q,-160,1306,1400,150,{a:.2});for(let x=-100;x<1200;x+=8)lines(q,[[[x,1330],[x,1400]]],{color:'#070c1c',w:2,a:.35})}})};
return{PIT,SW,SH,section,pos,slide,bed}})();
// the canal of one treated tooth where gold is most of what is there: cut across, very close
const crammed=(()=>{const C0=G.blob(0,0,452,322,{seed:15,amp:.10}),inC=d=>[G.smooth(G.offset(C0,d)[0].filter((_,i)=>i%3===0))[0]],R=900;
const face=c=>{const r=rng(5),g=c.createRadialGradient(-80,-60,300,0,0,900);g.addColorStop(0,'#ffe9b8');g.addColorStop(.5,'#eebf74');g.addColorStop(1,'#a8713a');c.fillStyle=g;c.fillRect(-R,-R,2*R,2*R);
 const e=C0[0],n=nrm(e);for(const[d,a,z]of[[300,'#dca55c','#a9713a'],[215,'#ebbd78','#bd8446'],[135,'#f6d295','#d39c55'],[66,'#ffe6b4','#e6b569']])cut(c,G.add(inC(d),C0),{color:a,to:z,lift:8,rough:1.3,rim:1.4});
 const A=[],Q=[];e.forEach((p,i)=>{for(let k=0;k<3;k++){const v=n[i],t=(r()-.5)*7,l=[0,60,140,240,380,560].map((d,j)=>{const w=Math.sin(d/90+i*.03)*9;return[p[0]+v[0]*d-v[1]*(w+t),p[1]+v[1]*d+v[0]*(w+t)]});(r()>.4?A:Q).push(l)}});lines(c,A,{color:'#8a5522',w:1.6,a:.4});lines(c,Q,{color:'#fff8dc',w:1.4,a:.45});
 e.forEach((p,i)=>{if(i%1)return;const v=n[i];for(let k=0;k<2;k++){const d=8+r()*46,t=(r()-.5)*10;oval(c,p[0]+v[0]*d-v[1]*t,p[1]+v[1]*d+v[0]*t,3.4,2.2,Math.atan2(v[1],v[0]),'#6b3f16',.8)}});
 lines(c,[[...e,e[0]]],{color:'#fff8e2',w:9,a:.9});lines(c,[[...inC(9)[0],inC(9)[0][0]]],{color:'#9a642c',w:2.4,a:.6});
 const v=c.createRadialGradient(0,0,430,0,0,900);v.addColorStop(0,'rgba(60,16,8,0)');v.addColorStop(1,'rgba(40,10,14,.62)');c.fillStyle=v;c.fillRect(-R,-R,2*R,2*R)};
const stamp=(c,sp,x,y,s,rot,dim=0)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);const h=sp.sh[1];c.globalAlpha*=.75;c.drawImage(h.c,sp.x-h.p+14,sp.y-h.p+30,h.w,h.h);c.globalAlpha/=.75;c.drawImage(sp.face,sp.x,sp.y,sp.w,sp.h);c.restore()};
const pack=(n,s0,seed,m)=>{const r=rng(seed),q=[];for(let i=0;i<9000&&q.length<n;i++){const x=(r()-.5)*980,y=(r()-.5)*720,a=r()*3.14;if(!inside(inC(m)||C0,x,y))continue;let ok=true;for(const p of q)if(Math.hypot(p.x-x,p.y-y)<s0){ok=false;break}if(ok)q.push({x,y,a,k:.9+r()*.25})}return q};
const floor=c=>{c.save();trace(c,inC(20));c.clip();const g=c.createRadialGradient(0,-40,40,0,0,480);g.addColorStop(0,'#8a4a12');g.addColorStop(.55,'#4a2140');g.addColorStop(1,'#160e2c');c.fillStyle=g;c.fillRect(-520,-420,1040,840);const sp=bakeFree([-300,-176,302,176],peaPaint({hair:.8,plain:1}),{res:.6,tex:.3});for(const p of pack(70,74,3,-30))stamp(c,sp,p.x,p.y,.23*p.k,p.a);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(50,14,30,.46)';c.fillRect(-520,-420,1040,840);c.restore()};
return{C0,inC,face,floor,pack,R}})();
{const HIT=[[0,3,6,9,11,12,16,18,21,24],[2,5,9,13,16,19,22]],t0=B.b6.t0,e=B.b7.t0+.5,meta=A('b6','meta-analyses'),find=A('b6','find'),more=A('b6','more'),fail=A('b6','failed'),teeth=A('b6','teeth'),pri=A('b6','primary'),inf=A('b6','infections'),som=A('b6','sometimes'),dom=A('b6','dominates'),CY=968,CX=[279,801];
 const g=S.group({order:23.5}).show(t0-.24).hide(e),lt=S.group({}),TX=CX[0]+table.pos(12)[0],TY=CY+table.pos(12)[1];
 lt.add(inst('bed',G.rect(-150,450,1380,1040),{color:'#141c34',lift:0,thick:0,shadow:0,rim:0,rough:0,plies:0,tex:.3,res:.9,grainy:false,paint:table.bed},{z:-20}));
 const sl=[0,1].map(i=>{const kind=i?0:1,q=S.group({x:CX[i],y:CY});q.add(finst('slide'+i,[-252,-342,252,342],table.slide(kind,HIT[i]),{lift:20,res:1.3,tex:.24}));q.from(meta-.42+i*.1,{x:CX[i]+(i?700:-700),rot:i?5:-5},.5,'soft');S.sfx(meta-.1+i*.1,'tap',.45);
  const a=i?pri-.2:find-.05,b=i?inf+.35:fail+.1,col=x=>a+(x/PITW+.5)*(b-a),PITW=470;
  const band=S.dyn((c,t)=>{const p=(t-a+.1)/(b-a+.2);if(p<=0||p>=1)return;const X=lerp(-300,300,p);c.save();c.beginPath();c.rect(-240,-166,480,490);c.clip();c.globalCompositeOperation='multiply';const G1=c.createLinearGradient(X-120,0,X+60,0);G1.addColorStop(0,'rgba(255,190,70,0)');G1.addColorStop(.75,'rgba(255,190,70,.75)');G1.addColorStop(1,'rgba(255,190,70,0)');c.fillStyle=G1;c.fillRect(-300,-170,600,500);c.restore()},{});
  const num=S.counter({x:-106,y:-257,size:120,suffix:'%',color:'enamel',lift:10,thick:4});num.show(a-.1);num.from(a-.12,{s:.6,a:0},.3,'back');const n=HIT[i].length;
  HIT[i].map(j=>({j,t:col(table.pos(j)[0])+Math.floor(j/5)*.035})).sort((u,v)=>u.t-v.t).forEach(({j,t},k)=>{const[x,y]=table.pos(j),s=finst('gs'+kind+j,[-54,-54,54,54],c=>table.section(c,0,0,{kind,gold:true,seed:j+1+(kind?0:40)}),{lift:12,res:1.5,tex:.22},{x,y});s.from(t,{s:.55,a:0},.32,'back');S.sfx(t,'pop',.24);q.add(s);num.set(t,{v:Math.round((k+1)/25*100)})});
  const lb=S.text(i?'primary':'treated',{x:134,y:i?-277:-257,size:i?42:48,color:'enamel',lift:5});q.add(band,num,lb);if(i)q.add(S.text('infection',{x:134,y:-233,size:42,color:'enamel',lift:5}));
  const w=i?pri:fail;q.to(w,{s:1.02},.16,'out').to(w+.4,{s:1},.4,'io');lt.add(q);return q});
 const gen=S.tag('genus Enterococcus',{x:540,y:1298,size:38,color:'gold',z:30,lift:14});gen.from(more,{y:1420,a:0},.36,'back');S.sfx(more,'pop',.4);lt.add(gen);g.add(lt);
 // the lamp under the table flickers on
 const off=S.dyn((c,t)=>{const u=t-(t0+.02),a=u<0?.55:u<.06?.1:u<.12?.45:u<.18?.05:u<.24?.3:u<.5?.3*(1-(u-.24)/.26):0;if(a<=0)return;c.globalCompositeOperation='multiply';c.fillStyle=`rgba(30,36,80,${a})`;c.fillRect(-300,400,1700,1100)},{});lt.add(off);S.sfx(t0+.02,'tick',.4);S.sfx(t0+.14,'tick',.4);
 // sometimes: into one canal
 const Z0=som-.06,DZ=.62,big=S.group({x:TX,y:TY,s:.05});big.show(Z0);big.to(Z0,{s:1},DZ,'io').to(Z0,{x:540,y:968},DZ,'io');lt.to(Z0,{s:14},DZ+.1,'in').to(Z0,{x:540-TX*14,y:968-TY*14},DZ+.1,'in');S.sfx(Z0,'whoosh',.9);
 big.add(finst('cfloor',[-480,-350,480,350],crammed.floor,{lift:0,shadow:0,res:1.05,tex:.3},{z:-40}));
 for(const[d,a,k,z]of[[-52,'#7a4a4a','#3a1c38',-24],[-26,'#c08a52','#7b4a36',-12]])big.add(inst('cply'+d,G.add(crammed.inC(40),crammed.inC(d)),{color:a,to:k,lift:22,thick:4,res:.9,rough:1.8,plies:0,tex:.45,grainy:false},{z}));
 // a few of the others, then the gold crowd on top
 const spots=crammed.pack(26,128,8,-62),oth=[[-330,150,1],[300,-170,2],[90,215,1],[-150,-225,2]];oth.forEach(([x,y,k],i)=>big.add((i%2?L.rod(92,i+3,k,{x,y,rot:i*50,s:.95}):L.chain(5,i+4,k,{x,y,rot:i*40,s:.95})).sway({x:5,y:5,rot:5,period:3+i*.4,phase:i*.2})));
 spots.sort((a,b)=>a.y-b.y).forEach((p,i)=>{if(oth.some(o=>Math.hypot(o[0]-p.x,o[1]-p.y)<84))return;const n=L.pea({hair:.8,plain:1},{x:p.x,y:p.y,rot:p.a*57.3,s:.33*p.k,lift:16}).sway({rot:5,x:4,y:4,period:2.2+(i%5)*.4,phase:i*.17});n.to(dom-.04+(i%4)*.03,{s:.41*p.k},.26,'back');big.add(n)});
 const hot=S.glow({x:0,y:0,r:520,color:'#ffae2e',a:.18});hot.to(dom,{a:.6},.2,'out').to(dom+.3,{a:.34},.4,'sine');big.add(hot);
 big.add(inst('cface',G.add(G.ellipse(0,0,900,900,160),crammed.C0),{color:'dentin',lift:34,thick:6,res:.85,rough:1.2,plies:0,tex:.4,grainy:false,paint:crammed.face},{z:10}));
 const mk=L.mask({x:16,y:-26,s:1.5,z:50,tail:170});mk.from(dom+.02,{y:-560,rot:26,s:2.2},.34,'soft');mk.to(dom+.36,{s:1.6},.08,'out').to(dom+.44,{s:1.5},.2,'sine');mk.sway({rot:1.4,period:2.4});big.add(mk);S.sfx(dom+.3,'thud',.6);
 g.add(big);const dk=L.dark(540,960,700,{});dk.set(-1e7,{p:0}).to(Z0+.3,{p:.6},.4);g.add(dk)}
// ================= b7 the evidence board: four small studies, one red thread =================
const board=(()=>{const CW=246,CH=292;
const pin=(c,x,y,k=1)=>{c.save();c.translate(x,y);c.scale(k,k);oval(c,7,11,15,8,.6,'#1a0c10',.45);cut(c,G.ellipse(0,0,15,15,30),{color:'#f0525a',to:'#8c1220',lift:7,rough:0,rim:1.4});cut(c,G.ellipse(-1,-3,8.5,8.5,24),{color:'#ff8c86',to:'#d22f3c',lift:3,rough:0});dot(c,-4,-6,2.8,'#fff0ec',.95);c.restore()};
const tape=(c,x,y,w,rot)=>{c.save();c.translate(x,y);c.rotate(rot);cut(c,[[[-w/2,-17],...[...Array(5)].map((_,i)=>[w/2+(i%2?5:-2),-17+i*8.5]),...[...Array(5)].map((_,i)=>[-w/2+(i%2?-5:2),17-i*8.5])]],{color:'#f7e7b4',to:'#dcc27c',a:.86,lift:3,rough:.3});for(let i=0;i<4;i++)lines(c,[[[-w/2+4,-11+i*7],[w/2-4,-11+i*7]]],{color:'#fffbe6',w:1.2,a:.4});c.restore()};
const cork=c=>{const r=rng(21),g=c.createLinearGradient(0,560,300,1340);g.addColorStop(0,'#d9a064');g.addColorStop(1,'#a3683a');c.fillStyle=g;c.fillRect(-160,440,1400,1100);
 for(let i=0;i<5200;i++){const x=-140+r()*1360,y=450+r()*900,k=r();oval(c,x,y,1.5+r()*5,1+r()*3.4,r()*3,k>.62?'#f0c48c':k>.3?'#8a5228':'#5e3418',.32+r()*.3)}for(let i=0;i<240;i++){const x=-140+r()*1360,y=450+r()*900;cut(c,G.blob(x,y,4+r()*7,3+r()*5,{seed:i+1,amp:.3}),{color:r()>.5?'#c98a52':'#8f5a30',to:'#6f4222',lift:2,rough:.4,a:.8})}
 for(let i=0;i<60;i++){const x=r()*1080,y=590+r()*700;dot(c,x,y,2.2,'#2c140a',.7);dot(c,x-.8,y-1,1,'#f3cfa0',.5)}
 // older papers underneath: a tooth chart, notes, a strip of film
 c.save();c.translate(96,1010);c.rotate(-.07);cut(c,G.rect(-230,-190,470,400),{color:'#f4e8cb',to:'#d4bf92',lift:8,rough:.7});const T=G.svg(D.premolar);for(let j=0;j<4;j++)for(let i=0;i<7;i++){const s0=G.tf(T,{x:-190+i*62,y:-132+j*92,s:.105,rot:j%2?180:0});lines(c,[[...s0[0],s0[0][0]]],{color:'#7a5a3c',w:2.2,a:.75})}lines(c,[[[-215,4],[225,4]]],{color:'#b4402f',w:2.4,a:.6});c.restore();
 c.save();c.translate(1010,1030);c.rotate(.09);cut(c,G.rect(-190,-200,380,420),{color:'#e9eef2',to:'#b9c6d4',lift:8,rough:.7});for(let i=0;i<13;i++){const p=[];for(let k=0;k<26;k++)p.push([-160+k*(9+(i%3)),-160+i*28+Math.sin(k*1.7+i)*3.4+Math.sin(k*.6)*2]);lines(c,[p.slice(0,14+Math.floor(r()*12))],{color:'#34476e',w:2.2,a:.65})}c.restore();
 c.save();c.translate(540,640);c.rotate(-.035);cut(c,G.rect(-250,-120,500,210),{color:'#23304f',to:'#0c1226',lift:9,rough:.4});for(let i=0;i<4;i++){hole(c,G.rrect(-232+i*118,-98,108,166,6),{color:'#0a1020',depth:4,rough:.2});const s0=G.tf(T,{x:-178+i*118,y:-20,s:.21,rot:(i-1.5)*3});cut(c,s0,{color:'#b9c8dc',to:'#6b7f9e',lift:0,rough:.8,a:.8})}for(let i=0;i<20;i++)for(const y of[-112,78])hole(c,G.rrect(-244+i*25,y-4,13,8,2),{color:'#d9a064',depth:2,rough:0});c.restore();
 pool(c,540,820,620,'255,226,160',.34);
 // the rail at the foot of the board
 cut(c,G.rect(-160,1304,1400,160),{color:'#6b3b1f',to:'#2c150c',lift:14,rough:.6,rim:2,paint:q=>{for(let i=0;i<46;i++){const y=1306+i*3;lines(q,[G.smooth([...Array(9)].map((_,k)=>[-160+k*180,y+Math.sin(k*1.3+i*.2)*3]),false)[0]],{color:i%3?'#3a1c0e':'#a4683a',w:1.4,a:.4})}}})};
// photo card: w x h, square window
const photo=(c,w,h,inner)=>{cut(c,G.rect(-w/2,-h/2,w,h),{color:'#fffaf0',to:'#e2d4b8',lift:12,rough:.5,rim:1.6});const p=w*.065,s=w-2*p;hole(c,G.rect(-s/2,-h/2+p,s,s*.98),{color:'#101938',depth:5,rough:.2,paint:q=>{q.save();q.translate(0,-h/2+p+s*.49);inner(q,s);q.restore();const g=q.createLinearGradient(-s/2,-h/2,s/2,-h/2+s);g.addColorStop(0,'rgba(255,255,255,.20)');g.addColorStop(.32,'rgba(255,255,255,.04)');g.addColorStop(.33,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(-s/2,-h/2,s,h)}})};
const mug=(c,s)=>{const g=c.createLinearGradient(0,-s/2,0,s/2);g.addColorStop(0,'#5a6c9c');g.addColorStop(1,'#1d2a52');c.fillStyle=g;c.fillRect(-s/2,-s/2,s,s);for(let i=0;i<7;i++)lines(c,[[[-s/2,-s/2+18+i*42],[s/2,-s/2+18+i*42]]],{color:i%2?'#a9bbe0':'#e9f0ff',w:i%2?2:3.4,a:.55});for(let i=0;i<14;i++)lines(c,[[[-s/2,-s/2+18+i*21],[-s/2+(i%2?16:30),-s/2+18+i*21]]],{color:'#ffffff',w:2.6,a:.8});pool(c,0,0,s*.62,'255,226,160',.6);oval(c,10,64,104,24,0,'#0a1230',.45)};
const crime=(c,s)=>{const g=c.createLinearGradient(0,-s/2,0,s/2);g.addColorStop(0,'#3a2440');g.addColorStop(1,'#140a1c');c.fillStyle=g;c.fillRect(-s/2,-s/2,s,s);c.save();const k=s/2/scales.RW*.985;c.scale(k,k);scales.win(true)(c);scales.pairs(c);c.restore()};
// chain of evidence: gold pair, two links, lesion. on = joined
const L1=G.add(G.rrect(-23,-13,46,26,13),G.rrect(-14.5,-5.5,29,11,5.5));
const front=on=>c=>{cut(c,G.rect(-CW/2,-CH/2,CW,CH),{color:'#fff6e0',to:'#e6d3a8',lift:12,rough:.6,rim:1.6,paint:q=>{for(let i=0;i<8;i++)lines(q,[[[-CW/2,-CH/2+44+i*32],[CW/2,-CH/2+44+i*32]]],{color:'#8fb0d8',w:1.4,a:.4})}});
 cut(c,G.rect(-CW/2+12,CH/2-86,CW-24,72),{color:on?'#b3352f':'#33599a',to:on?'#7c1a20':'#1a3264',lift:4,rough:.5});
 // the two things being linked
 c.save();c.translate(-76,-52);cut(c,G.ellipse(0,0,37,37,50),{color:'#2f3f70',to:'#141d40',lift:5,rough:.3,rim:1.6});mini(c,0,0,1.42,-.5);c.restore();
 c.save();c.translate(76,-52);cut(c,G.ellipse(0,0,37,37,50),{color:'#fbe6b6',to:'#cf9a55',lift:5,rough:.3,rim:1.6});cut(c,G.blob(0,13,21,18,{seed:3,amp:.1}),{color:'#8e1d28',to:'#5f101b',lift:3,rough:.5});plies(c,G.blob(0,13,18,15,{seed:3,amp:.1}),{n:3,step:5,color:'#b92f36',to:'#ff9f80',lift:2});cut(c,G.svg('M-13 -37 L13 -37 C13 -14 8 4 0 13 C-8 4 -13 -14 -13 -37Z'),{color:'#fff0cc',to:'#d9a85c',lift:3,rough:.3});cut(c,G.svg('M-4 -37 L4 -37 C4 -16 2 2 0 9 C-2 2 -4 -16 -4 -37Z'),{color:'#ffc63a',to:'#d98512',lift:1,rough:.1});c.restore();
 lines(c,[...Array(3)].map((_,i)=>[[-88+i*4,22+i*13],[60+(i*37)%30,22+i*13]]),{color:'#8a7a5c',w:3.4,a:.5})};
// the back is the same photograph four times: one tooth, one moment
const dial=(c,x,y,R)=>{cut(c,G.ellipse(x,y,R+7,R+7,60),{color:'#f3c65a',to:'#8a5514',lift:9,rough:.2,rim:1.8});cut(c,G.ellipse(x,y,R,R,60),{color:'#fffdf4',to:'#dfe6f2',lift:0,rough:0});for(let i=0;i<12;i++){const a=i/12*TAU;lines(c,[[[x+Math.cos(a)*(R-3),y+Math.sin(a)*(R-3)],[x+Math.cos(a)*(R-(i%3?8:13)),y+Math.sin(a)*(R-(i%3?8:13))]]],{color:'#1d2746',w:i%3?2.4:4})}for(const[a,l,w]of[[-2.2,.5,6],[-.42,.74,4.4]])lines(c,[[[x,y],[x+Math.cos(a)*R*l,y+Math.sin(a)*R*l]]],{color:'#1d2746',w});dot(c,x,y,4.6,'#c8323e')};
const back=c=>photo(c,CW,CH,(q,s)=>{const g=q.createLinearGradient(0,-s/2,0,s/2);g.addColorStop(0,'#3f5a94');g.addColorStop(1,'#131c3c');q.fillStyle=g;q.fillRect(-s/2,-s/2,s,s);pool(q,-30,-10,130,'255,232,180',.45);const sp=bakeFree([-150,-330,150,420],wheel.paint(1),{res:1,tex:0});q.drawImage(sp.sh[1].c,-44+(sp.x-sp.sh[1].p)*.275+4,-2+(sp.y-sp.sh[1].p)*.275+7,sp.sh[1].w*.275,sp.sh[1].h*.275);q.drawImage(sp.face,-44+sp.x*.275,-2+sp.y*.275,sp.w*.275,sp.h*.275);dial(q,48,18,46)});
return{CW,CH,pin,tape,cork,photo,mug,crime,L1,front,back}})();
{const t0=B.b7.t0,e=B.b8.t0+.5,sm=A('b7','Small'),dis=A('b7','disagree'),lk=A('b7','link'),les=A('b7','lesions'),snap=A('b7','snapshots'),none=A('b7','none'),prove=A('b7','prove'),cau=A('b7','cause'),PA=[196,664],PB=[884,664],MID=[540,664];
 const g=S.group({order:26}).show(t0-.2).hide(e);g.from(t0-.16,{y:-960},.52,'soft');g.to(B.b8.t0-.2,{y:1000,rot:3},.5,'in');S.sfx(B.b8.t0-.16,'whoosh',.7);S.sfx(t0-.14,'slide',.9);S.sfx(t0+.3,'thud',.5);
 g.add(inst('cork',G.rect(-150,450,1380,1040),{color:'#a3683a',lift:34,thick:4,shadow:1,rim:0,rough:0,plies:0,tex:.34,res:1,grainy:false,paint:board.cork},{z:-30}));
 const dk=L.dark(540,900,760,{rgb:'50,16,24'});dk.set(-1e7,{p:.6}).to(snap+.1,{p:.5},.3).to(cau+.1,{p:.72,r:560,cy:800},.5);g.add(dk);
 // two photographs
 const sus=S.group({x:PA[0],y:828,rot:-4,z:6}),wh=S.group({x:PB[0]-6,y:828,rot:3.5,z:6});
 sus.add(finst('mugph',[-166,-186,166,186],c=>{board.photo(c,306,346,board.mug);board.pin(c,0,-162)},{lift:14,res:1.3,tex:.26}),L.pea({hair:.8},{x:0,y:-26,s:.47,rot:-3,lift:8}).sway({rot:1.4,period:3}));
 wh.add(finst('crimeph',[-166,-186,166,186],c=>{board.photo(c,306,346,board.crime);board.pin(c,4,-162)},{lift:14,res:1.4,tex:.26}));const red=S.glow({x:0,y:30,r:150,color:'#ff4a34',a:.1});red.to(les-.05,{a:.9},.18,'out').to(les+.25,{a:.3},.3,'sine').to(les+.55,{a:.7},.2,'out').to(les+.85,{a:.25},.5);wh.add(red);wh.to(les-.05,{s:1.05},.2,'back').to(les+.5,{s:1},.4,'io');g.add(sus,wh);
 // four study cards
 const cards=[0,1,2,3].map(i=>{const on=i<2,X=[142,402,678,938][i],R0=[-3,2.2,-2,3][i],q=S.group({x:X,y:1146,rot:R0,z:10+i}),fr=S.group({}),bk=S.group({});fr.add(finst('cardf'+on,[-132,-156,132,156],board.front(on),{lift:12,res:1.4,tex:.24}));
  // links: joined, or pulled apart
  const a=[-1,1].map(d=>{const n=inst('lnk',board.L1,{color:'#f6cf6c',to:'#8d5714',lift:6,thick:2,rough:.2,rim:1.8,plies:0},{x:d*13,y:-52,rot:d>0?90:0,s:.92});n.k.rot=[{t:-1e9,d:0,a:d>0?24:-14,b:d>0?24:-14,e:E.lin}];if(!on)n.to(dis+.02,{x:d*24,y:-52+d*9,rot:d*46},.3,'back');fr.add(n);return n});
  fr.add(S.text(on?'LINK':'NO LINK',{x:0,y:97,size:50,color:'enamel',lift:4}));const pn=finst('pin1',[-20,-20,30,34],c=>board.pin(c,0,0),{lift:0,shadow:0,res:1.5},{y:-130});
  bk.add(finst('cardb',[-132,-156,132,156],board.back,{lift:12,res:1.4,tex:.24}));bk.show(snap+.1+i*.05);q.add(fr,bk,pn);
  const T=sm+.02+i*.13;q.from(T,{y:1560,rot:R0+(i%2?22:-22),s:1.2},.36,'soft');S.sfx(T+.28,'tap',.4);
  // they pull in opposite directions
  const D=on?-1:1;q.to(dis,{x:X+D*13,rot:R0+D*3.4},.16,'back').to(dis+.2,{x:X+D*5,rot:R0+D*1.2},.16,'sine').to(dis+.36,{x:X+D*11,rot:R0+D*2.6},.16,'sine').to(dis+.6,{x:X,rot:R0},.5,'io');
  const F=snap-.02+i*.05;fr.to(F,{flip:90},.12,'in').hide(F+.12);bk.set(-1,{flip:90});bk.show(F+.12);bk.to(F+.12,{flip:0},.18,'out');S.sfx(F,'flip',.35);q.sway({rot:.5,period:3.4+i*.3,phase:i*.21});g.add(q);return q});
 S.sfx(dis,'snip',.5);
 // red thread between the photographs: tightens, then breaks on "cause"
 const th=S.dyn((c,t,q)=>{const p=q.get('p',t),s=q.get('br',t),v=q.get('vib',t);if(p<=0)return;const strand=pts=>{c.lineCap=c.lineJoin='round';const go=(w,k,dx,dy)=>{c.lineWidth=w;c.strokeStyle=k;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy));c.stroke()};go(9,'rgba(30,8,10,.35)',5,10);go(7.4,'#7c1220',0,0);go(5,'#d8353f',-.6,-.8);c.lineWidth=2;c.strokeStyle='rgba(255,190,180,.75)';for(let i=2;i<pts.length-1;i+=2){const[a,b]=pts[i],[u,w]=pts[i-1];const d=Math.hypot(a-u,b-w)||1;c.beginPath();c.moveTo(a-(b-w)/d*2.4,b+(a-u)/d*2.4);c.lineTo(u+(b-w)/d*2.4,w-(a-u)/d*2.4);c.stroke()}};
  if(s<=0){const sag=q.get('sag',t),n=60,pts=[];for(let i=0;i<=n*p;i++){const u=i/n;pts.push([lerp(PA[0],PB[0],u),lerp(PA[1],PB[1],u)+sag*4*u*(1-u)+v*Math.sin(u*Math.PI*3+t*70)*5])}strand(pts)}
  else for(const[P0,d]of[[PA,1],[PB,-1]]){const pts=[],a=lerp(.35,1.5,E.out(clamp(s*1.6)))+Math.sin(t*5+d)*.10*(1-s*.4);for(let i=0;i<=26;i++){const u=i/26,l=250*u;pts.push([P0[0]+d*(Math.cos(a)*l+Math.sin(u*7+t*3)*7*u),P0[1]+Math.sin(a)*l*(.5+.5*u)+Math.sin(u*9)*6*u])}strand(pts)}},{z:20});
 th.set(-1e8,{p:0,br:0,vib:0,sag:96}).to(lk-.12,{p:1},.42,'io').to(prove,{sag:26,vib:1},.36,'in').to(cau,{br:1,vib:0},.55,'out');g.add(th);S.sfx(lk,'whoosh',.4);S.sfx(cau,'snip',.9);
 const q=S.group({x:MID[0],y:MID[1]+96,z:24});q.add(finst('query',[-84,-20,88,200],c=>{cut(c,G.svg('M-72 34 L-44 4 L44 4 L72 34 L72 184 L-72 184Z'),{color:'#fff6e0',to:'#e2cd9c',lift:12,rough:.6,rim:1.6});hole(c,G.ellipse(0,26,9,9,20),{color:'#7a4a2a',depth:4,rough:0})},{lift:16,res:1.4,tex:.26}),S.text('?',{x:0,y:112,size:150,color:'#c8323e',lift:7}));q.from(lk+.26,{y:MID[1]-60,rot:20,a:0},.36,'back');q.sway({rot:2.6,period:2.2});q.to(prove,{y:MID[1]+26},.36,'in').to(cau,{y:1700,x:600,rot:64},.62,'in').hide(cau+.62);S.sfx(lk+.4,'tap',.4);
 const who=L.chalk(G.tf(G.offset(PEA,8),{x:MID[0],y:852,s:.6,rot:-4})[0],{dash:[17,20],w:.9,z:8});who.to(cau+.02,{v:1},.42,'io');g.add(who);
 // the mask leaves the photograph and ends on a pin, on nobody
 const mp=finst('pin1b',[-20,-20,30,34],c=>board.pin(c,0,0),{lift:0,shadow:0,res:1.5},{x:MID[0],y:MID[1]-14,z:28});mp.from(none-.1,{s:2,a:0},.2,'out');
 const mk=L.mask({x:PA[0]+2,y:800,s:.63,z:34,tail:110});mk.k.rot=[{t:-1e9,d:0,a:-7,b:-7,e:E.lin}];mk.to(none,{x:MID[0],y:MID[1]+42,rot:24,s:.86},.42,'io').to(none+.42,{rot:-16},.36,'sine').to(none+.78,{rot:10},.34,'sine').to(cau+.1,{rot:-7,s:1.06,y:MID[1]+76},.4,'back').to(cau+.6,{rot:3},.5,'sine');S.sfx(none+.05,'whoosh',.4);S.sfx(none+.42,'tap',.5);
 g.add(q,mk,mp);
 // one flash for all four
 const fl=S.dyn((c,t,q)=>{const a=q.get('fa',t);if(a<=0)return;c.globalCompositeOperation='screen';c.fillStyle=`rgba(255,250,235,${a})`;c.fillRect(-300,400,1700,1000)},{z:60});fl.set(-1e8,{fa:0}).to(snap-.06,{fa:.95},.05,'out').to(snap+.0,{fa:0},.42,'sine');g.add(fl);S.sfx(snap-.05,'snip',.8)}
// ================= b8 two retreated roots, very close: nothing found before filling, and something found =================
const jaw=(()=>{const Y0=585,XS=[280,800],AP=404;
const W=y=>190*Math.pow(Math.max(0,1-Math.pow(clamp((y+300)/(AP+300)),2.8)),.6),H=y=>y<395?8+64*Math.pow(Math.max(0,1-Math.pow(clamp((y+220)/620),3.2)),.95):Math.max(3,8-(y-395)*.4),nz=noise1(71),nz2=noise1(38),ax=y=>-10*Math.pow(clamp((y-180)/220),2);
const shp=(f,y0,y1,d=0,j=0)=>{const l=[],r=[];for(let y=y0;y<=y1+.01;y+=y>330?4:8){const h=Math.max(1.5,f(y)+d);l.push([ax(y)-h-nz(y/50+j+20)*j,y]);r.unshift([ax(y)+h+nz2(y/47+j+20)*j,y])}return[[...l,...r]]};
const root=shp(W,-160,AP,0,4),can=(d=0,y1=AP+3)=>shp(H,-160,y1,d,3),RS=XS.map(x=>G.tf(root,{x,y:Y0})[0]),LE=(d=0)=>G.blob(0,0,190-d,150-d,{seed:14,amp:.11}),LY=424;
const O=(q,d)=>[G.smooth(G.offset([q],d)[0].filter((_,j)=>j%4===0))[0]];
const socket=(c,q,r,o={})=>{cut(c,O(q,58),{color:'#dcb577',to:'#b98545',lift:7,rough:1.4});cut(c,O(q,47),{color:'#fff7df',to:'#e3c084',lift:6,rough:.8});cut(c,O(q,36),{color:'#fff3cf',to:'#dcb673',lift:4,rough:.5});hole(c,O(q,26),{color:'#983a2c',to:'#6a2218',depth:9,rough:.4});const n=nrm(q),F=[[],[]];q.forEach((p,j)=>{if(p[1]<(o.y0??-1e9))return;for(let k=0;k<4;k++){const v=n[j],t=(r()-.5)*18;F[k&1].push([[p[0],p[1]],[p[0]+v[0]*15+t*.4*v[1],p[1]+v[1]*15-t*.4*v[0]],[p[0]+v[0]*29+t*v[1],p[1]+v[1]*29-t*v[0]]])}});lines(c,F[0],{color:'#f08a6a',w:2.8,a:.95});lines(c,F[1],{color:'#ffd0b2',w:1.9,a:.95})};
const bone=c=>{const r=rng(6),box=[-90,440,1260,1060];const g=c.createLinearGradient(0,560,0,1450);g.addColorStop(0,'#fbe6b5');g.addColorStop(1,'#cf9a55');c.fillStyle=g;c.fillRect(...box);
 const near=(x,y)=>{let k=1e9;RS.forEach((q,i)=>{let m=1e9;for(let j=0;j<q.length;j+=3){const d=Math.hypot(q[j][0]-x,q[j][1]-y);if(d<m)m=d}k=Math.min(k,m-64,(Math.hypot(x-XS[i],(y-Y0-LY)*1.25)/208-1)*170)});return k};
 foamBone(c,box,{seed:27,pitch:78,strut:13,edge:5,near});RS.forEach((q,i)=>{socket(c,q,r,{y0:560});hole(c,G.tf(LE(-13),{x:XS[i],y:Y0+LY}),{color:'#5a141b',to:'#34070e',depth:20,rough:2,lip:'rgba(255,238,200,.75)'})})};
// what grows back: finer, paler bone with the ligament line whole again
const fresh=c=>{const b=LE(-24),r=rng(8);c.save();trace(c,b);c.clip();const g=c.createLinearGradient(0,-150,0,170);g.addColorStop(0,'#fff3d2');g.addColorStop(1,'#e9c48a');c.fillStyle=g;c.fillRect(-240,-200,480,400);const q=G.tf(root,{y:-LY})[0];
 foamBone(c,[-225,-185,450,370],{seed:9,pitch:50,strut:13,edge:4,near:(x,y)=>{let m=1e9;for(let j=0;j<q.length;j+=3){const d=Math.hypot(q[j][0]-x,q[j][1]-y);if(d<m)m=d}return m-60},mid:'#dba868',mid2:'#b0763e',deep:'#a24e30',deep2:'#692a1a'});socket(c,q,r,{y0:-190});c.restore();
 c.save();c.globalCompositeOperation='destination-out';c.filter=`blur(${7*LO}px)`;c.lineWidth=15;c.strokeStyle='#000';trace(c,LE(-30));c.stroke();c.restore();c.filter='none'};
const lesion=c=>{const r=rng(13);cut(c,LE(0),{color:'#9c222c',to:'#5f101b',lift:12,rough:2});plies(c,LE(13),{n:5,step:19,color:'#b22c34',to:'#ffa283',lift:7,rough:1.6});for(let i=0;i<16;i++){const a=i/16*TAU+r()*.3;vessels(c,{from:[Math.cos(a)*184,Math.sin(a)*144],dir:a*57.3+180+(r()-.5)*50,len:60+r()*40,w:6,depth:3,seed:i+7,color:i%4===3?'#5877c4':'#7a0f1c',lift:3,a:.95})}for(let i=0;i<110;i++){const a=r()*TAU,q=Math.sqrt(r()),R=3+r()*6.4;cut(c,G.ellipse(Math.cos(a)*q*160,Math.sin(a)*q*122,R,R*.94,16),{color:r()>.4?'#ffdcc8':'#f4a692',to:'#d9705c',lift:3,rough:0})}pool(c,0,-40,130,'255,214,150',.45)};
const mid=(u,y)=>lerp(H(y),W(y),u);
const face=c=>{const r=rng(5),g=c.createLinearGradient(0,-60,0,AP);g.addColorStop(0,'#dcb270');g.addColorStop(1,'#c08a48');c.fillStyle=g;c.fillRect(-240,-180,480,620);
 for(const[u,a,z]of[[.94,'#fff0c6','#f4cb80'],[.68,'#fbdb97','#e9b25a'],[.42,'#f3c670','#d9963f'],[.18,'#e2a550','#b2702c']])cut(c,shp(y=>mid(u,y)+nz(y/60+u*20)*5,-160,AP-5),{color:a,to:z,lift:7,rough:1,sh:.55,rim:1.3});
 const A=[],Z=[];for(const d of[-1,1])for(let y=-160;y<AP-10;y+=5.2){const p=[];for(let i=0;i<=11;i++){const u=i/11*.94,Y=Math.min(AP-6,y-30*u*(1-clamp((y-190)/210)*1.7)+7*Math.sin(u*6.28)+nz(y/80+30)*6);p.push([ax(Y)+d*mid(u,Y),Y])}A.push(p);if(r()>.5)Z.push(p.map(([x,q])=>[x,q+2]))}lines(c,A,{color:'#8a5522',w:1.25,a:.36});lines(c,Z,{color:'#fff6da',w:1.1,a:.45});
 for(let i=1;i<8;i++){const u=i/8;for(const d of[-1,1]){const p=[];for(let y=-160;y<AP-8;y+=9)p.push([ax(y)+d*(mid(u,y)+nz(y/70+i+30)*4),y]);lines(c,[p],{color:i%3?'#a4703a':'#7d4d20',w:i%3?1.1:2,a:i%3?.28:.42,emboss:i%3?0:.4})}}
 for(let i=0;i<120;i++){const y=-150+r()*540,d=r()>.5?1:-1;oval(c,ax(y)+d*mid(.95+r()*.03,y),y,2.6,1.3,r()*3,'#5c3413',.7)}
 const lp=can(0)[0];lines(c,[lp],{color:'#fff6dc',w:8,a:.9});const s=c.createLinearGradient(-200,0,200,60);s.addColorStop(0,'rgba(255,240,200,.16)');s.addColorStop(.5,'rgba(60,28,10,0)');s.addColorStop(1,'rgba(60,18,8,.30)');c.fillStyle=s;c.fillRect(-240,-180,480,620)};
const wall=c=>{const g=c.createLinearGradient(-40,-100,40,AP);g.addColorStop(0,'#41488c');g.addColorStop(.5,'#1f2357');g.addColorStop(1,'#0c0c26');c.fillStyle=g;c.fillRect(-140,-180,280,640);const r=rng(14);for(let j=0;j<44;j++)for(let i=0;i<9;i++){const u=(i+.5+(j&1)*.5)/9*2-1,y=-150+j*12.4+(r()-.5)*5+u*u*12,h=H(y)-2;if(h<9||Math.abs(u)>1)continue;const x=ax(y)+Math.sin(u*1.35)/Math.sin(1.35)*h,k=Math.cos(u*1.3)*.8+.24;oval(c,x,y,3.8*k+.5,3.4,0,'#05061a',.9);c.save();c.globalAlpha=.5;c.strokeStyle='#7f8fe0';c.lineWidth=1.1;c.beginPath();c.ellipse(x+.6,y+.9,4*k+.6,3.6,0,-.4,2.4);c.stroke();c.restore()}pool(c,0,120,190,'255,186,104',.22,.5,1)};
const ply=(d,a,k)=>({color:a,to:k,lift:15,thick:3,res:1,rough:1.4,plies:0,tex:.45,grainy:false});
const cone=(w0,w1,y0,y1,col,to,o={})=>c=>{const p=[...Array(20)].map((_,i)=>{const y=lerp(y0,y1,i/19);return[ax(y)+(o.dx||0)*(1-i/19),y]}),wd=t=>lerp(w0,w1,Math.pow(t,1.7));cut(c,G.strip(p,wd),{color:col,to,lift:11,rough:.7,rim:2,paint:q=>{const r=rng(o.seed||3);if(o.paper){for(let i=0;i<620;i++){const t=r(),y=lerp(y0,y1,t),x=(r()-.5)*wd(t);lines(q,[[[x,y],[x+(r()-.5)*9,y+6+r()*10]]],{color:r()>.5?'#ffffff':'#b9ae92',w:1.1,a:.45})}}else{for(let i=0;i<7;i++)lines(q,[p.map(([x,y],j)=>[x+(i-3)*wd(j/19)*.13,y])],{color:i%2?'#7c3416':'#ffd9b8',w:1.6,a:.35})}}});lines(c,[p.map(([x,y],i)=>[x-wd(i/19)*.27,y])],{color:'#ffffff',w:w0*.075,a:.6,taper:.7});if(o.rings)for(let i=0;i<4;i++){const y=lerp(y0,y1,.18+i*.045),w=wd(.2)*.5;lines(c,[[[-w,y],[0,y+7],[w,y]]],{color:o.rings,w:7,a:.9})}};
const newgp=d=>c=>{const s0=shp(H,-160,AP-10,d,0);cut(c,s0,{color:'#f9ae7e',to:'#b04e26',lift:11,rough:.7,rim:2,paint:q=>{for(let i=-3;i<=3;i++){const p=[];for(let y=-160;y<AP-10;y+=9)p.push([ax(y)+i*(H(y)+d)*.27,y]);lines(q,[p],{color:i%2?'#7c3416':'#ffd9b8',w:1.7,a:.38})}const r=rng(5);for(let i=0;i<240;i++)dot(q,(r()-.5)*130,-150+r()*540,1+r()*1.6,r()>.5?'#ffe6cf':'#8a3a18',.4)}});const p=[];for(let y=-160;y<AP-30;y+=9)p.push([ax(y)-(H(y)+d)*.5,y]);lines(c,[p],{color:'#ffffff',w:7,a:.55,taper:.7})};
const oldgp=c=>{const r=rng(9);cut(c,shp(H,-160,AP-6,-5),{color:'#d9cfbf',to:'#8f7d69',lift:6,rough:2,paint:q=>{for(let i=0;i<420;i++)dot(q,-90+r()*180,-150+r()*540,1+r()*3,r()>.5?'#fffaf0':'#6d5c4c',.5)}});for(const[u,w,a,z,s]of[[-.62,40,'#dd8250','#9c421e',1],[.6,42,'#e08856','#984020',2],[-.04,62,'#f2a06c','#b2522a',3]]){const p=[...Array(16)].map((_,i)=>{const y=lerp(-160,AP-14-Math.abs(u)*70,i/15);return[ax(y)+u*(H(y)-w*.32),y]});cut(c,G.strip(p,t=>w*(1-t*.78)),{color:a,to:z,lift:7,rough:1,seed:s,rim:1.6});lines(c,[p.map(([x,y],i)=>[x-w*.2*(1-i/18),y])],{color:'#ffdcc0',w:4,a:.6,taper:.6})}};
return{Y0,XS,AP,LY,root,can,H,ax,bone,fresh,lesion,face,wall,ply,cone,oldgp,newgp}})();
{const t0=B.b8.t0,e=B.b9.t0+.5,re=A('b8','retreatment'),tri=A('b8','trial'),can=A('b8','canals'),no=A('b8','no'),det=A('b8','detectable'),bac=A('b8','bacteria'),any=A('b8','any'),bef=A('b8','before'),fil=A('b8','filling'),heal=A('b8','healed'),more=A('b8','more'),{Y0,XS}=jaw,fix=(n,o)=>{for(const k in o)n.k[k]=[{t:-1e9,d:0,a:o[k],b:o[k],e:E.lin}];return n};
 const g=S.group({order:25.5}).show(t0-.3).hide(e),w=fix(S.group({px:540,py:960}),{s:.93});w.to(t0-.2,{s:.96},can-t0,'sine').to(can,{s:1.03},.8,'io').to(can+.8,{s:1.06},B.b9.t0-can,'lin');g.add(w);
 w.add(inst('jbone',G.rect(-90,440,1260,1060),{color:'bone',lift:0,thick:0,shadow:0,rim:0,rough:0,plies:0,tex:.4,res:1,paint:jaw.bone},{z:-24}));
 const le=[];for(const i of[0,1]){const f=finst('fresh',[-226,-186,226,186],jaw.fresh,{lift:0,shadow:0,res:1.2,tex:.34},{x:XS[i],y:Y0+jaw.LY,z:-23});f.from(fil-.05,{a:0},.25,'sine');const l=S.group({x:XS[i],y:Y0+jaw.LY-24,z:-16}),rd=S.glow({x:0,y:24,r:270,color:'#ff4a34',a:.26});rd.sway({x:1,period:2});const s=finst('jles',[-204,-164,204,170],jaw.lesion,{lift:10,res:1.15,tex:.26},{y:24});l.add(s,rd);le.push(l);w.add(f,l)}
 for(const i of[0,1]){const q=S.group({x:XS[i],y:Y0}),dirty=i===1;w.add(q);
  q.add(inst('jwall',jaw.can(8),{color:'#1c2150',lift:0,thick:0,shadow:0,rim:0,rough:0,plies:0,tex:.3,res:1.1,rich:false,paint:jaw.wall},{z:-30}),inst('jp1',G.add(jaw.can(16),jaw.can(-13)),jaw.ply(0,'#7d4d48','#3a2038'),{z:-18}),inst('jp2',G.add(jaw.can(16),jaw.can(-6)),jaw.ply(0,'#c08a52','#7b4a36'),{z:-9}));
  // the old filling comes out first
  const old=finst('jold',[-100,-170,100,410],jaw.oldgp,{lift:9,res:1.05,tex:.32});old.to(re-.05+i*.14,{y:26},.12,'out').to(re+.07+i*.14,{y:-760,rot:i?3:-3},.6,'in').hide(re+.68+i*.14);S.sfx(re+i*.14,'slide',.45);q.add(old);
  // paper points go down, come back and tell
  const p=fix(S.group({}),{y:-1100});p.show(tri);p.add(finst('jpt',[-66,-760,66,390],jaw.cone(104,17,-740,372,'#fffdf4','#d3c9ae',{paper:1,dx:0,seed:4}),{lift:12,res:.95,tex:.4}));
  if(dirty){const st=finst('jst',[-50,120,50,384],c=>{const r=rng(3);for(let k=0;k<150;k++){const y=150+Math.sqrt(r())*218,u=(y+740)/1112,h=lerp(104,17,Math.pow(u,1.7))*.46;dot(c,jaw.ax(y)+(r()*2-1)*h,y,2.4+r()*5,['#4f7fd0','#8fb3e6','#efae2a','#6d97dd'][k%4],.9)}},{lift:0,shadow:0,res:1.1,tex:.2});st.show(det+.1);p.add(st)}
  p.to(no-.26,{y:0},.44,'out').to(det+.22,{y:-118},.42,'io').to(any-.12,{y:-1100},.42,'in');S.sfx(no-.05,'tap',.35);
  // what is there
  const bugs=[];if(dirty){[[L.chain(6,3,1),-30,150,84,.8],[L.rod(118,5,2),28,142,93,.86],[L.pea({hair:.8,plain:1}),-16,232,66,.2],[L.chain(4,8,2),24,236,80,.74],[L.rod(84,2,1),-10,306,84,.78],[L.chain(4,12,3),4,350,92,.5]].forEach(([n,x,y,r,s],k)=>{fix(n,{x,y,rot:r,s});n.show(re+.35);n.to(any-.06+k*.07,{s:s*1.24},.14,'out').to(any+.12+k*.07,{s},.3,'io');n.to(bef+.25,{x:(k%2?1:-1)*Math.max(3,jaw.H(y)-(k===2?21:13))},.5,'io');n.sway({rot:6,x:2,y:4,period:2+k*.3,phase:k*.2});bugs.push(n)});const gb=S.glow({y:220,r:230,color:'#7fb4ff',a:0});gb.to(bac,{a:.6},.3,'out').to(bac+.7,{a:.25},.5);q.add(gb,...bugs)}
  else{const sh=S.dyn((c,t)=>{const u=(t-det-.3)/.9;if(u<=0||u>=1)return;c.globalCompositeOperation='screen';const y=lerp(0,390,E.io(u)),h=jaw.H(y)+2,G1=c.createRadialGradient(0,y,0,0,y,120);G1.addColorStop(0,'rgba(225,242,255,.95)');G1.addColorStop(1,'rgba(150,200,255,0)');c.fillStyle=G1;c.fillRect(-h,y-120,h*2,240)},{});q.add(sh)}
  const gp=finst('jgp'+i,[-90,-170,90,404],jaw.newgp(dirty?-19:-3),{lift:9,res:1.05,tex:.3,dir:'down'},{});gp.set(-1,{wipe:0}).to(bef+.18,{wipe:1},.6,'io');q.add(gp);if(dirty){const n=bugs[2];q.kids=q.kids.filter(k=>k!==n);q.kids.push(n)}q.add(p);
  q.add(inst('jface',G.add(jaw.root,jaw.can(0)),{color:'dentin',lift:22,thick:5,res:1.05,rough:1,plies:0,tex:.42,seed:61,grainy:false,paint:jaw.face},{z:0}))}
 // after filling: one lesion closes, the other only shrinks
 le[0].to(fil+.05,{s:.12},.95,'io').to(fil+.95,{a:0},.2);le[1].to(fil+.05,{s:.68},.95,'io');
 // the result, on the layer below the bone
 const base=S.group({z:30});base.from(bef-.1,{y:420},.5,'soft');S.sfx(bef,'slide',.6);
 base.add(inst('jbase',G.hill(1168,{amp:12,seed:5,waves:1.2}),{color:'#fff1cf',to:'#d9b06e',lift:34,thick:5,rough:1.2,plies:0,tex:.36,res:.9,grainy:false,paint:c=>{const Q=y=>G.hill(y,{amp:12,seed:5,waves:1.2});cut(c,Q(1178),{color:'#f2d7a0',to:'#c08c4c',lift:4,rough:1});cut(c,Q(1188),{color:'#8e2438',to:'#4a0f22',lift:7,rough:1.2});cut(c,Q(1195),{color:'#22305a',to:'#0c1430',lift:7,rough:1});for(let i=0;i<9;i++)lines(c,[[...Array(40)].map((_,k)=>[-60+k*31,1216+i*24+Math.sin(k*.42+i*1.1)*9])],{color:i%3?'#5a78b8':'#e0b050',w:1.6,a:i%3?.20:.30})}}));
 [[79,'yellow',146,XS[0]-88,XS[0]+146],[45,'enamel',116,XS[1]-92,XS[1]+108]].forEach(([v,col,sz,x,xl],i)=>{const n=S.counter({x,y:1254,size:sz,suffix:'%',color:col,lift:12,thick:4});n.set(-1,{v:0});n.to(bef+.22,{v},.9,'out');n.to(more-.05,{s:i?1:1.08},.18,'back').to(more+.5,{s:1},.4,'io');base.add(n,S.text('healed',{x:xl,y:1264,size:46,color:'enamel',lift:6}))});g.add(base);
 for(const[s,x,c,k,t]of[['none found',XS[0],'gold','night',det+.5],['bacteria found',XS[1],'#3c5fa8','enamel',bac+.02]]){const n=S.tag(s,{x,y:652,size:44,color:c,ink:k,z:40,lift:16});n.from(t,{y:520,a:0,rot:-6},.38,'back');S.sfx(t+.1,'pop',.5);g.add(n)}
 const dk=L.dark(540,900,760,{rgb:'40,16,34'});dk.set(-1e7,{p:.6});g.add(dk)}
// ================= b9 back in the theatre: the mask comes off, the lights go up on the whole crowd, and all of it is the target =================
{const t0=B.b9.t0,e=S.dur+1,call=A('b9','call'),har=A('b9','hardy'),sur=A('b9','survivor'),mix_=A('b9','mixed'),inf=A('b9','infection'),your=A('b9','Your'),tar=A('b9','target'),who=A('b9','whole'),bact=A('b9','bacterial'),load=A('b9','load'),fix=(n,o)=>{for(const k in o)n.k[k]=[{t:-1e9,d:0,a:o[k],b:o[k],e:E.lin}];return n};
 let crowd=[],hero,flow;
 const g=theatre({gp:false,inner:(m,p)=>{const {hw,ax}=GEO,r=rng(33);
  // everyone who lives here, packed from wall to wall
  const pts=[];for(let i=0;i<9000&&pts.length<46;i++){const y=lerp(-395,262,r()),h=hw(y)-58,x=ax(y)+(r()*2-1)*h;if(h<16)continue;if(Math.hypot((x+6)*.8,(y+60)*1.15)<128)continue;if(pts.some(q=>Math.hypot(q.x-x,q.y-y)<78))continue;pts.push({x,y})}
  pts.sort((a,b)=>a.y-b.y);pts.forEach((q,i)=>{const k=i%7,n=k===2?L.pea({hair:.8,plain:1}):k%3===1?L.rod([92,112,130][i%3],i%4+2,1+i%3):L.chain(4+i%3,i%5+3,i%4),s=k===2?.21:.92;fix(n,{x:q.x,y:q.y,rot:r()*360,s});n.sway({rot:7,x:4,y:4,period:2.4+(i%5)*.35,phase:i*.17});n.gold=k===2;n.q=q;n.o.sh=.5;crowd.push(n);m.add(n)});
  // irrigant: fills the canal, streams back up and carries the load with it
  flow=S.dyn((c,t,q)=>{const v=q.get('v',t),a=q.get('fa',t);if(v<=0||a<=0)return;const A0=c.globalAlpha;c.save();trace(c,GEO.canal(-22));c.clip();const top=lerp(330,-640,v),wv=x=>Math.sin(x/60+t*7)*12+Math.sin(x/23-t*5)*5;c.beginPath();c.moveTo(-460,360);for(let x=-460;x<=460;x+=14)c.lineTo(x,top+wv(x));c.lineTo(460,360);c.closePath();const G1=c.createLinearGradient(0,top,0,340);G1.addColorStop(0,`rgba(190,240,255,${.62*a})`);G1.addColorStop(.3,`rgba(96,186,232,${.40*a})`);G1.addColorStop(1,`rgba(40,110,190,${.46*a})`);c.fillStyle=G1;c.fill();c.clip();
   c.lineCap='round';const z=rng(6);for(let i=0;i<34;i++){const x0=(z()*2-1)*.86,ph=z(),sp=.55+z()*.7,u=(ph+t*sp)%1,y=lerp(320,-560,u),h=hw(Math.max(-600,y))-26,x=ax(y)+x0*h+Math.sin(u*9+i)*10,l=60+z()*90;c.strokeStyle=`rgba(236,252,255,${(.5*Math.sin(u*3.14)*a).toFixed(3)})`;c.lineWidth=2+z()*4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.sin(i)*12,y+l*.5,x+Math.sin(i*2)*8,y+l);c.stroke()}
   for(let i=0;i<46;i++){const x0=(z()*2-1)*.9,ph=z(),sp=.3+z()*.5,u=(ph+t*sp)%1,y=lerp(320,-560,u),h=hw(Math.max(-600,y))-24,x=ax(y)+x0*h+Math.sin(t*3+i)*7,R=4+z()*11;c.strokeStyle=`rgba(255,255,255,${.75*a})`;c.lineWidth=1.8;c.beginPath();c.arc(x,y,R,0,7);c.stroke();c.fillStyle=`rgba(220,246,255,${.24*a})`;c.fill();c.fillStyle=`rgba(255,255,255,${.95*a})`;c.beginPath();c.arc(x-R*.35,y-R*.35,R*.24,0,7);c.fill()}
   c.restore();c.globalAlpha=A0},{});flow.set(-1e8,{v:0,fa:1});flow.to(tar+.12,{v:1},1.0,'io').to(load-.1,{fa:.0},1.0,'sine');m.add(flow);
  // the needle: closed end, opening on the side
  const nd=finst('needle',[-46,-900,46,40],c=>{cut(c,G.svg('M-21 -900 L21 -900 L21 -10 C21 14 10 26 0 26 C-10 26 -21 14 -21 -10Z'),{color:'#dfe8f4',to:'#8b9cb8',lift:14,rough:.2,rim:2,paint:q=>{const G1=q.createLinearGradient(-21,0,21,0);for(const[u,k]of[[0,'rgba(30,40,70,.7)'],[.22,'rgba(255,255,255,.9)'],[.38,'rgba(255,255,255,.15)'],[.7,'rgba(50,64,100,.45)'],[1,'rgba(20,28,56,.85)']])G1.addColorStop(u,k);q.fillStyle=G1;q.fillRect(-30,-910,60,960)}});hole(c,G.rrect(-2,-92,19,62,8),{color:'#1b2444',to:'#070b1c',depth:7,rough:.1,lip:'rgba(255,255,255,.9)'})},{lift:22,res:1.1,tex:.2},{z:0});nd.from(your-.05,{y:-960,x:70},.62,'out');fix(nd,{x:44});nd.k.y=[{t:-1e9,d:0,a:-1000,b:-1000,e:E.lin}];nd.to(your-.05,{y:-30},.6,'out').to(tar+.3,{y:0},.5,'sine').to(who,{y:-50},.4,'io').to(who+.4,{y:10},.5,'io').to(load+.05,{y:-1050},.55,'in');m.add(nd);S.sfx(your,'slide',.5)}}).show(t0-.2);
 g.hide(e);g.from(t0-.16,{x:1240},.5,'io');S.sfx(t0-.16,'slide',.9);
 const P0=g.parts,at=g.geo.at,[lx,ly]=[P0.lesion.get('x',0),P0.lesion.get('y',0)];
 // new bone behind the lesion
 const nb=finst('fresh9',[-280,-208,280,208],c=>{const b=G.blob(0,0,268,196,{seed:6,amp:.12});c.save();trace(c,b);c.clip();const q=c.createLinearGradient(0,-180,0,190);q.addColorStop(0,'#fff0ca');q.addColorStop(1,'#e2b87a');c.fillStyle=q;c.fillRect(-280,-210,560,420);foamBone(c,[-270,-200,540,400],{seed:12,pitch:50,strut:13,edge:4,near:()=>99,mid:'#dba868',mid2:'#b0763e',deep:'#a24e30',deep2:'#692a1a'});c.restore();c.save();c.globalCompositeOperation='destination-out';c.filter=`blur(${7*LO}px)`;c.lineWidth=14;c.strokeStyle='#000';trace(c,G.blob(0,0,268,196,{seed:6,amp:.12}));c.stroke();c.restore();c.filter='none'},{lift:0,shadow:0,res:1.1,tex:.34},{x:lx,y:ly,z:-23});nb.from(bact,{a:0},.3,'sine');
 {const k=g.kids;k.splice(k.indexOf(P0.lesion),0,nb);const pr=nb.parent;S.nodes=S.nodes.filter(n=>n!==nb);nb.parent=g}
 P0.lesion.to(load-.35,{s:.5,x:lx+46,y:ly-34},1.1,'io');
 // light: one lamp, then the house
 const cx=556,cy=884,dk=L.dark(560,880,500,{});dk.set(-1e7,{p:.72}).to(mix_-.05,{p:.22,r:860},.5,'io').to(load,{p:.34,r:760},.8);
 const bm=L.beam(905,430,505,1010,60,235,{});bm.set(-1e7,{k:.9}).to(mix_-.05,{k:2.1,p:.34},.55,'io').to(load,{p:.5,k:1.3},.9,'sine');
 const halo=S.glow({x:cx,y:cy,r:430,color:'#ffae3c',a:.42});halo.to(har,{a:.8},.2,'out').to(har+.3,{a:.5},.5).to(mix_,{a:.2},.4);
 const red=S.glow({x:lx,y:ly,r:300,color:'#ff5a3c',a:.45});red.to(load-.3,{a:.12,r:200},.9);
 // the crowd waits in the dark until the lights go up
 crowd.forEach((n,i)=>{const s=n.get('s',0),q=n.q;n.k.a=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];n.k.shade=[{t:-1e9,d:0,a:.8,b:.8,e:E.lin}];n.to(t0+.1,{a:.55},.4,'sine');const T=mix_-.12+Math.hypot(q.x,q.y+60)/900+(i%3)*.04;n.to(T,{a:1,shade:0},.28,'out').to(T,{s:s*1.22},.16,'out').to(T+.16,{s},.3,'io')});
 const stay=new Set();{const by=(f,x,y)=>crowd.map((n,i)=>({n,i,d:f(n)?Math.hypot(n.q.x-x,n.q.y-y):1e9})).sort((a,b)=>a.d-b.d)[0].i;stay.add(by(n=>n.gold,-60,120));stay.add(by(n=>!n.gold,120,40));stay.add(by(n=>!n.gold,-170,-150))}
 crowd.forEach((n,i)=>{if(stay.has(i))return;const q=n.q,T=lerp(who-.25,load-.25,clamp((q.y+395)/760))-.12+(i*37%10)*.022;n.to(T,{y:-820+q.y*.2,rot:n.get('rot',T)+(i%2?200:-240)},.85,'in').to(T,{x:q.x*.62+(i%2?70:-60)},.85,'in');n.t1=T+.85});
 // the suspect without its mask
 const act=S.group({x:cx,y:cy,rot:-5,s:.8}),pea=L.pea(),eyes=L.eyes({y:-12,s:1.32}),mk=L.mask({y:-10,s:1.32,tail:170});act.add(pea,eyes,mk);act.sway({rot:.9,y:4,period:3.4});eyes.hide(call+.02);
 act.to(har,{s:.9},.2,'back').to(har+.3,{s:.82},.4,'io').to(sur,{s:.88},.18,'back').to(sur+.3,{s:.8},.4,'io').to(mix_-.02,{s:.5,x:cx-34,y:cy+6},.55,'io');act.to(your+.05,{x:cx-126,y:cy+18,s:.44,rot:-22},.45,'io').to(who-.05,{x:cx+30,y:300,rot:150},.8,'in').hide(who+.75);
 mk.to(call,{y:-60,s:1.5,rot:6},.16,'out').to(call+.16,{x:318,y:432,rot:20,s:1.12},.62,'in').to(call+.78,{rot:13,y:424},.12,'out').to(call+.9,{rot:16,y:432},.16,'in');S.sfx(call,'snip',.4);S.sfx(call+.78,'tap',.6);
 g.add(red,dk,bm,halo,act);
 // the mask must stay where it fell when the suspect moves: hand it over to the stage
 {const T=call+1.1,m2=L.mask({x:0,y:0,s:1,z:40,tail:170}),q=act,a=q.get('rot',T)*Math.PI/180,s=q.get('s',T),X=q.get('x',T)+(318*Math.cos(a)-432*Math.sin(a))*s,Y=q.get('y',T)+(318*Math.sin(a)+432*Math.cos(a))*s;fix(m2,{x:X,y:Y,s:1.12*s,rot:16+q.get('rot',T)});m2.show(T);mk.hide(T);g.add(m2)}
 const f2=fore(G.smooth([[-90,560],[70,560],[78,640],[36,720],[30,800],[-6,880],[-90,900]]),{z:110});g.add(f2);
 S.sfx(mix_-.05,'whoosh',.5);S.sfx(tar+.15,'whoosh',.7);S.sfx(who,'whoosh',.6);S.sfx(load,'thud',.4)}
};
