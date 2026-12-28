// Vertical root fracture. Hero: one loose dark line.
// The rule that carries the argument: a scan line sits ON TOP of the paper and casts a shadow; a real fracture is cut THROUGH it and lets gold light out.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font})=>{
 const B=S.B,at=S.at.bind(S);
 S.world('house');{const n0=S.nodes.length;S.dust({n:14});S.nodes.slice(n0).forEach(q=>q.o.order=-70)}   // specks stay behind the art
 S.headline('b1',{sub:'Root-filled tooth on CBCT'});

 // ---------- helpers ----------
 const M=d=>G.tf(G.svg(d),{sx:-1});                       // the section is written facial-left and mirrored: facial ends up on the RIGHT, so the bone loss reads as a true letter J
 const tr=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const fill=(c,s,col)=>{tr(c,s);c.fillStyle=PAL[col]||col;c.fill('evenodd')};
 const flat={lift:2,thick:0,rim:-1};
 const smo=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 const curve=(x,k)=>{if(x<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(x<=k[i][0])return lerp(k[i-1][1],k[i][1],smo(x,k[i-1][0],k[i][0]));return k[k.length-1][1]};
 // a sheet that is baked once and stamped many times
 const mould=(shape,o)=>{const n=S.paper(shape,o);S.nodes.pop();return n};
 const stamp=(m,o)=>{const n=S.paper(m.shape,{px:0,py:0,...o});n.bake=()=>m.bake();return n};
 // a sheet whose outline passes through several states: animate m 0,1,2...
 const multi=(states,o={},steps=20)=>{const n=S.paper([states[0]],{seed:7,...o}),cache={};
  n.bakeAt=m=>{const X=states.length-1,i=Math.round(clamp(m,0,X)*steps);if(cache[i])return cache[i];const u=i/steps,k=Math.min(X-1,Math.floor(u)),f=u-k,q=mould([states[k].map((p,j)=>[lerp(p[0],states[k+1][j][0],f),lerp(p[1],states[k+1][j][1],f)])],{seed:7,...o});return cache[i]=q.bake()};return n};

 // ---------- anatomy, facial-lingual section of a root-filled lower premolar ----------
 // local units: crown top -334, neck -130, bone crest -88, root tip 335
 const A={
  outer:M('M-96 -130 C-128 -170 -146 -215 -140 -262 C-134 -300 -104 -332 -70 -334 C-40 -336 -18 -306 4 -290 C24 -300 44 -312 66 -308 C104 -300 128 -268 128 -228 C128 -192 112 -160 96 -130 C104 -60 100 40 84 120 C70 200 44 290 14 326 C4 338 -10 338 -20 326 C-50 288 -74 200 -88 120 C-102 40 -104 -60 -96 -130Z'),
  dentin:M('M-90 -126 C-108 -160 -112 -196 -106 -232 C-98 -262 -82 -276 -62 -276 C-38 -274 -20 -250 2 -244 C24 -250 40 -262 62 -258 C88 -250 96 -226 96 -200 C96 -170 98 -150 90 -126 C96 -60 92 40 76 118 C63 195 40 280 11 314 C4 322 -9 322 -16 314 C-43 278 -66 195 -80 118 C-94 40 -96 -60 -90 -126Z'),
  core:M('M-27 -112 L27 -112 C32 -170 36 -230 42 -302 C28 -298 16 -294 4 -289 C-10 -298 -24 -310 -38 -322 C-36 -240 -32 -170 -27 -112Z'),
  canal:M('M-25 -114 C-27 -60 -21 40 -15 130 C-11 200 -9 270 -5 303 C-3 308 0 308 1 303 C5 270 9 200 13 130 C21 40 27 -60 25 -114Z'),
  bone:M('M-104 -86 C-118 -98 -134 -92 -142 -76 C-160 -20 -186 60 -200 150 C-216 240 -230 330 -240 700 L254 700 C250 330 240 240 224 150 C206 50 184 -30 160 -74 C148 -94 120 -98 102 -86 L102 60 L-104 60Z'),
  marrow:M('M-118 40 C-140 40 -160 90 -172 150 C-188 240 -202 330 -210 700 L222 700 C216 330 208 240 192 160 C178 90 160 10 140 -34 C128 -56 112 -50 108 -30 L100 60Z'),
  gumF:M('M-97 -158 C-116 -162 -142 -142 -154 -112 C-170 -74 -180 -30 -200 40 C-218 110 -236 180 -244 232 C-252 258 -262 266 -266 300 L-226 330 C-214 240 -200 160 -188 100 C-176 40 -160 -20 -144 -70 C-136 -92 -118 -98 -104 -88 L-99 -130Z'),
  gumL:M('M95 -154 C116 -158 144 -140 158 -112 C178 -70 204 0 222 70 C236 130 246 190 256 228 C264 250 272 262 278 300 L242 330 C234 230 226 160 214 110 C196 30 176 -40 156 -74 C146 -92 120 -97 102 -88Z'),
  cheek:M('M-256 262 C-284 250 -296 200 -302 120 C-310 20 -318 -80 -336 -150 C-352 -204 -404 -226 -462 -214 C-540 -200 -640 -190 -1040 -190 L-1040 760 L-240 760 L-232 400 C-230 350 -234 300 -256 262Z'),
  tongue:M('M270 258 C290 214 288 90 330 -20 C372 -124 460 -176 560 -182 C660 -186 760 -178 880 -170 L880 760 L254 760 L247 400 C246 350 250 300 270 258Z'),
 };
 // the root surface as one path: down the facial side, round the tip, up the lingual side
 const ROOT=(()=>{const p=A.outer[0],n=p.length,near=(x,y)=>p.reduce((b,q,i)=>{const d=Math.hypot(q[0]-x,q[1]-y);return d<b[0]?[d,i]:b},[1e9,0])[1],a=near(99,-152),b=near(-91,60),go=d=>{const o=[];for(let i=a;;i=(i+d+n)%n){o.push(p[i]);if(i===b)break}return o},f=go(1),g=go(-1),r=Math.max(...f.map(q=>q[1]))>300?f:g,L=[0];for(let i=1;i<r.length;i++)L.push(L[i-1]+Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]));const T=L[L.length-1],N=120,o=[];let j=1;for(let i=0;i<=N;i++){const d=T*i/N;while(j<r.length-1&&L[j]<d)j++;const u=clamp((d-L[j-1])/((L[j]-L[j-1])||1));o.push([lerp(r[j-1][0],r[j][0],u),lerp(r[j-1][1],r[j][1],u)])}
  let tip=0;o.forEach((q,i)=>{if(q[1]>o[tip][1])tip=i});const step=T/N;return o.map((q,i)=>{const x=o[Math.max(0,i-3)],y=o[Math.min(N,i+3)],l=Math.hypot(y[0]-x[0],y[1]-x[1])||1;let nx=-(y[1]-x[1])/l,ny=(y[0]-x[0])/l;if(nx*q[0]+ny*(q[1]-100)<0){nx=-nx;ny=-ny}return{x:q[0],y:q[1],nx,ny,d:(i-tip)*step}})})();
 // width of the bone defect at a place on the root. d<0 is the facial side, measured from the tip
 const jag=noise1(12),W0=[
  r=>r.d<0?curve(r.y,[[-152,1],[-100,5],[-60,7]]):curve(r.d,[[0,7],[380,6]]),
  r=>r.d<0?curve(r.y,[[-152,7],[-112,16],[-70,50],[0,70],[60,64],[120,30],[180,7]]):7,
  r=>r.d<0?Math.max(curve(r.y,[[-152,8],[-112,18],[-70,50],[0,68],[60,58],[130,28],[200,16]]),curve(-r.d,[[0,54],[60,48],[150,12]])):curve(r.d,[[0,54],[60,44],[140,7]]),
  r=>r.d<0?curve(r.y,[[-152,10],[-112,22],[-70,54],[0,74],[90,78],[200,70],[330,62]]):curve(r.d,[[0,62],[70,56],[150,26],[190,7]]),
  r=>r.d<0?curve(-r.d,[[0,46],[50,38],[110,7]]):curve(r.d,[[0,46],[50,38],[110,7]]),      // plain lesion at the tip only
 ];
 const defect=k=>{const o=ROOT.map((r,i)=>{const w=W0[k](r),z=w+(w>14?jag(i/7+k*3)*5:0);return[r.x+r.nx*z,r.y+r.ny*z]}),i=ROOT.map(r=>[r.x-r.nx*16,r.y-r.ny*16]);return[...o,...i.reverse()]};
 const hotpart=k=>{const q=ROOT.map(r=>({r,w:W0[k](r)})).filter(o=>o.w>13);return[...q.map(({r,w})=>[r.x+r.nx*w,r.y+r.ny*w]),...q.map(({r})=>[r.x+r.nx*3,r.y+r.ny*3]).reverse()]};
 const jline=(off,yTop=-96,dEnd=104)=>ROOT.filter(r=>r.d<0?r.y>yTop:r.d<dEnd).map(r=>[r.x+r.nx*off,r.y+r.ny*off]);
 const pores=(()=>{const r=rng(24),o=[];for(let i=0;i<360;i++)o.push([-240+r()*480,-50+r()*620,4.5+r()*10,r(),r()*3]);return o})();
 const porePaint=(c,a,b,sh)=>{for(const[X,Y,q,k,z]of pores){c.fillStyle=k>.5?a:b;c.beginPath();c.ellipse(X,Y,q*(.8+k*.7),q*(1.1-k*.4),z,0,7);c.fill();if(sh){c.fillStyle=sh;c.beginPath();c.ellipse(X-q*.12,Y-q*.2,q*(.6+k*.5),q*.45,z,0,7);c.fill()}}};
 // the whole section as flat print: used on the scan card and inside the lens
 const print=(c,P,k)=>{c.fillStyle=PAL[P.soft]||P.soft;c.fillRect(-330,270,660,500);fill(c,A.gumF,P.gum);fill(c,A.gumL,P.gum);fill(c,A.bone,P.cort);
  c.save();tr(c,A.marrow);c.clip();c.fillStyle=P.marrow;c.fillRect(-300,-200,600,1000);porePaint(c,P.p1,P.p2,P.p3);
  if(P.trab){const r=rng(5);c.lineCap='round';for(let i=0;i<520;i++){const x=-240+r()*480,y=-60+r()*560,a=r()*3.14,l=10+r()*22;c.strokeStyle=r()>.4?P.trab:P.trab2;c.lineWidth=2+r()*3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*.5+r()*8-4,y+Math.sin(a)*l*.5+r()*8-4,x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}}
  c.restore();fill(c,A.tongue,P.soft);fill(c,A.cheek,P.soft);c.save();c.beginPath();c.rect(-260,-84,520,560);c.clip();fill(c,G.offset(A.outer,20),P.cort);fill(c,G.offset(A.outer,8),P.pdl);c.restore();
  const d=[defect(k)];if(P.soften){c.save();c.filter='blur(14px)';fill(c,d,P.void);c.filter='blur(4px)';fill(c,d,P.void);c.restore()}else fill(c,d,P.void);
  fill(c,A.outer,P.root);c.save();tr(c,A.outer);c.clip();c.fillStyle=P.enamel;c.beginPath();c.moveTo(-200,-116);c.quadraticCurveTo(0,-152,200,-116);c.lineTo(200,-400);c.lineTo(-200,-400);c.fill();c.restore();fill(c,A.dentin,P.dentin);fill(c,A.core,P.core);fill(c,A.canal,P.fill)};
 const SCAN={soft:'#1d2b4a',gum:'#24355a',cort:'#a9bfe2',marrow:'#3d548a',p1:'rgba(22,34,66,.6)',p2:'rgba(30,46,84,.55)',trab:'rgba(150,176,220,.42)',trab2:'rgba(196,214,242,.30)',pdl:'#121c36',void:'#0a1122',soften:true,root:'#b4c6e4',enamel:'#f4f8ff',dentin:'#ccdaf0',core:'#ffffff',fill:'#ffa35c'};
 const REAL={soft:'#cf7f86',gum:'gum',cort:'#f0dcb4',marrow:'#d8b47a',p1:'rgba(168,120,66,.8)',p2:'rgba(190,146,88,.75)',p3:'rgba(116,76,38,.35)',pdl:'pdl',void:'#6e2320',root:mix('dentin','marrow',.42),enamel:'enamel',dentin:'dentin',core:'#dfe6ee',fill:'orange'};

 // ---------- the line: a jagged strip that sits on the paper, in section units, bottom to top ----------
 const LINE=(()=>{const g=[[30,238],[44,160],[42,78],[56,0],[47,-66],[55,-120]],p=G.smooth(g,false)[0],n=11,r=rng(23),o=[];for(let i=0;i<=n;i++){const u=clamp(i/n+(i&&i<n?(r()-.5)*.034:0)),q=p[Math.min(p.length-1,Math.round(u*(p.length-1)))];o.push([q[0]+(i%2?1:-1)*(7+r()*8)*(i===0||i===n?.3:1),q[1]])}return o})();
 const hwL=u=>lerp(3,13.5,smo(u,0,.4))*lerp(1,.6,smo(u,.82,1));
 const edges=(P,hw)=>P.map((v,i)=>{const h=hw(i/(P.length-1)),k=P[P.length-1][1]<P[0][1]?1:-1,q=(i%2?1:-1)*h*.3;return[[v[0]+k*h,v[1]-q],[v[0]-k*h,v[1]+q]]});
 const fine=(e,n)=>e.flatMap((a,i)=>i<e.length-1?[...Array(n)].map((_,j)=>[0,1].map(z=>[0,1].map(w=>lerp(a[z][w],e[i+1][z][w],j/n)))):[a]);
 const LE=fine(edges(LINE,hwL),6);
 // sticker peel: everything beyond the fold line wraps round a cylinder of radius R and lies back over itself. peel 0 flat, 1 fully lifted; h = height of the whole strip above the page
 const ribbon=(c,peel,h,R=36,dir=[-.36,-.933])=>{const pr=q=>q[0]*dir[0]+q[1]*dir[1],all=LE.flat().map(pr),lo=Math.min(...all),hi=Math.max(...all),F=lerp(hi+1,lo-6,peel);
  const mp=q=>{const k=pr(q)-F;if(k<=0)return{x:q[0],y:q[1],h:0,a:0};const a=k/R,mv=a<Math.PI?-k+R*Math.sin(a):-k-(k-Math.PI*R),z=a<Math.PI?R*(1-Math.cos(a)):2*R;return{x:q[0]+dir[0]*mv,y:q[1]+dir[1]*mv,h:z,a:Math.min(a,Math.PI)}};
  const Q=LE.map(([a,b])=>[mp(a),mp(b)]),scr=p=>[p.x+(p.h+h)*.10,p.y-(p.h+h)*.24],shd=p=>[p.x+(p.h+h)*.62+3,p.y+(p.h+h)*.62+4];
  const quad=(f,i)=>[f(Q[i][0]),f(Q[i][1]),f(Q[i+1][1]),f(Q[i+1][0])],orient=q=>{let A=0;q.forEach((p,i)=>{const n=q[(i+1)%4];A+=p[0]*n[1]-n[0]*p[1]});return A<0?q.reverse():q};
  for(const[bl,al]of[[3+h*.05,.5],[10+h*.16,.42]]){c.save();c.filter=`blur(${bl.toFixed(1)}px)`;c.globalAlpha*=al;c.fillStyle='#02061a';c.beginPath();for(let i=0;i<Q.length-1;i++){orient(quad(shd,i)).forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p));c.closePath()}c.fill();c.restore()}
  c.save();c.lineJoin='round';for(let i=0;i<Q.length-1;i++){const q=quad(scr,i),a=(Q[i][0].a+Q[i+1][1].a)/2,back=a>Math.PI/2,col=back?mix('#5a6f9e','#b9c9e6',Math.min(1,(a-Math.PI/2)/(Math.PI/2)*1.05)):mix('#080d1b','#4a5f90',Math.sin(a)*.75);c.fillStyle=c.strokeStyle=col;c.lineWidth=1.2;c.beginPath();q.forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill();c.stroke()}
  for(const s of[1,0]){c.beginPath();Q.forEach((q,i)=>{const p=scr(q[s]);i?c.lineTo(...p):c.moveTo(...p)});c.lineWidth=s?2.2:1.4;c.strokeStyle=s?'rgba(150,176,224,.75)':'rgba(4,8,20,.6)';c.stroke()}c.restore()};
 const seat=(x,y,k)=>({x:x+45*(k-1),y:y+60*(k-1),s:k});   // where the line must stand to lie on a tooth drawn at x,y with scale k
 const loose=o=>S.dyn((c,t,n)=>ribbon(c,clamp(n.get('peel',t)+(n.get('live',t))*.05*Math.sin(t*3.1)),n.get('h',t)),{px:45,py:60,...o});

 // ---------- the real fracture: cut through the paper, gold light behind ----------
 const CUT=LINE.slice().reverse();
 const cut=(c,t,{P=CUT,w=1,r=1,o=1,glow=1}={})=>{if(r<=0||o<=0)return;const n=Math.max(2,Math.round((P.length-1)*r)+1),q=P.slice(0,n),ed=ex=>edges(q,u=>(1.6+10*w*Math.sin(Math.PI*clamp(.12+u*.86))**.6)*o+ex),poly=e=>[[...e.map(k=>k[0]),...e.map(k=>k[1]).reverse()]],f=1+.10*Math.sin(t*2.6)+.05*Math.sin(t*7.1),ga=c.globalAlpha;
  c.save();c.globalCompositeOperation='screen';c.lineCap=c.lineJoin='round';const m=c.getTransform(),z=Math.hypot(m.a,m.b);for(const[bl,k,a]of[[30,84,.34],[13,40,.55]]){c.filter=`blur(${(bl*w*z*.8).toFixed(1)}px)`;c.beginPath();q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.lineWidth=k*w*o*glow;c.strokeStyle=`rgba(255,172,48,${(a*f*glow).toFixed(3)})`;c.stroke()}c.restore();
  c.globalAlpha=ga;fill(c,poly(ed(4.5)),'#5b3212');fill(c,poly(ed(0)),'#ffd766');const e=ed(-3.5);c.save();tr(c,poly(ed(0)));c.clip();const g=c.createLinearGradient(-20,0,70,30);g.addColorStop(0,'#f2ab35');g.addColorStop(.5,'#ffdf7c');g.addColorStop(1,'#fff2b8');c.fillStyle=g;c.fillRect(-900,-900,1800,1800);
  c.beginPath();const s=ed(0);s.forEach((k,i)=>i?c.lineTo(...k[1]):c.moveTo(...k[1]));c.strokeStyle='rgba(120,62,10,.55)';c.lineWidth=6*w;c.stroke();c.restore()};

 // ---------- the scan card ----------
 const X0=540,Y0=914,CW=912,CH=678,CY=974;
 const scanCard=(k,hinge=-1)=>S.paper(G.rrect(-CW/2,-CH/2,CW,CH,34),{x:X0,y:CY,z:20,color:'#101a30',to:'#0f182c',lift:30,thick:6,rough:.5,tex:.35,res:1.15,px:hinge*CW/2,py:0,paint:c=>{
  c.save();c.translate(0,Y0-CY);print(c,SCAN,k);c.restore();
  c.strokeStyle='#5f7bb2';c.lineWidth=16;c.beginPath();c.roundRect(-CW/2+4,-CH/2+4,CW-8,CH-8,30);c.stroke();
  c.strokeStyle='rgba(207,223,245,.55)';c.lineWidth=4;c.lineCap='round';for(let i=0;i<=20;i++){const y=-250+i*25;c.beginPath();c.moveTo(CW/2-34,y);c.lineTo(CW/2-(i%5?50:66),y);c.stroke()}
  c.fillStyle='rgba(207,223,245,.9)';c.font=font(36,700);c.textAlign='left';c.fillText('CBCT',-CW/2+36,CH/2-34)}});

 // ================= b1 : a line with no fracture =================
 {const c=scanCard(4),b=B.b1;
  c.from(-.7,{y:'+=120',rot:2.4},1.1,'soft').sway({rot:.35,y:3,period:7});S.sfx(.1,'slide',.6);
  // scanning light passes over the print once
  const beam=S.dyn((x,t)=>{const u=clamp((t-.35)/(at('b1','fracture')-.35)),X=lerp(-CW/2+20,CW/2-20,E.sine(u)),al=Math.sin(Math.PI*u);if(al<=0)return;x.save();x.globalCompositeOperation='screen';x.beginPath();x.roundRect(-CW/2+12,-CH/2+12,CW-24,CH-24,24);x.clip();const g=x.createLinearGradient(X-190,0,X+14,0);g.addColorStop(0,'rgba(120,170,255,0)');g.addColorStop(.9,`rgba(140,184,255,${.34*al})`);g.addColorStop(.97,`rgba(230,242,255,${.85*al})`);g.addColorStop(1,'rgba(140,184,255,0)');x.fillStyle=g;x.fillRect(X-190,-CH/2,204,CH);x.restore()},{x:X0,y:CY,z:22});beam.t1=b.t1;
  const L=S.line=loose({x:X0-0,y:Y0,z:40});
  const f=at('b1','fracture'),r=at('b1','root'),n=at('b1','intact');
  L.set(-1,{peel:.42,h:0,live:1}).to(f-.12,{peel:0,live:0},.42,'io').to(r-.12,{peel:.98},n-r+.1,'sine').to(r+.05,{h:46},n-r,'in');S.sfx(f+.28,'tap',.8);S.sfx(r-.1,'tear',.7);
  L.to(n-.06,{x:X0+262,y:Y0+10,rot:14,peel:.6,h:78},.75,'out').to(n+.1,{live:1},.5);S.sfx(n,'whoosh',.4);
  // the paper where it lay is whole: one clean glint runs down the root
  const gl=S.dyn((x,t)=>{const u=clamp((t-n-.02)/.75);if(u<=0||u>=1)return;x.save();tr(x,A.dentin);x.clip();x.globalCompositeOperation='screen';const y=lerp(-200,360,u),g=x.createLinearGradient(0,y-90,30,y+90);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-200,y-90,400,200);x.restore()},{x:X0,y:Y0,z:21});
  S.cam.to(.1,{s:1.03,y:-2},n-.2,'sine').to(b.end-.45,{s:1,y:0},.8);
  c.to(b.end-.3,{x:X0-260,y:760,s:.12,rot:-24,a:0},.55,'in').hide(b.end+.3);S.sfx(b.end-.3,'whoosh',.5);
  S.coverAt=lerp(r-.12,n-.02,.47);S.coverCam={s:1.1,x:6,y:64};
 }

 // ================= b2 : 56 of 65, twice =================
 const LX=176,RY=[790,1140];
 const icon=G.tf(A.outer,{sx:.152,sy:.092});
 const zig=(c,k,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.beginPath();[[2,-20],[-3,-11],[3,-3],[-2,5],[3,12],[0,21]].forEach(([x,y],i)=>i?c.lineTo(x*k,y*k):c.moveTo(x*k,y*k));c.stroke()};
 const mPlain=mould(icon,{color:'#8fa6cb',to:'#7189b3',lift:7,thick:3,rough:.5,res:1.4}),mLine=mould(icon,{color:'yellow',to:'#e0a636',lift:7,thick:3,rough:.5,res:1.4,paint:c=>{zig(c,1.05,7,'#0a1020')}});
 const tags=[];
 {const b=B.b2,t0=b.t0-.05,deal=.95,hit=[at('b2','56'),at('b2','56',1)],go=[at('b2','showed')-.05,at('b2','and')-.05],out=B.b3.t0-.2,r=rng(9);
  for(const g of[0,1]){for(let k=0;k<65;k++){const i=k%13,j=Math.floor(k/13),x=362+i*54.5,y=RY[g]+(j-2)*63.5,ti=t0+(i+j*1.6)/20*deal+g*.12,ex=out+r()*.32;
    const p=stamp(mPlain,{x,y,z:0,lift:7});p.from(ti,{y:'-=120',s:.2,rot:-50+r()*30},.42,'back');
    if(k<56){const u=lerp(go[g],hit[g]+.1,k/55);p.t1=u+.12;const q=stamp(mLine,{x,y,z:6,lift:9});q.from(u,{s:1.7,rot:14},.26,'out').exit(ex,{y:'+=260',rot:r()*160-80,a:0},.42,'in')}
    else p.exit(ex,{y:'+=260',rot:r()*160-80,a:0},.42,'in')}
   const tg=S.tag(g?'No fracture':'Fractured',{x:LX,y:RY[g]-118,color:g?'steel':'cream',size:40,z:50});tg.from(t0+.25+g*.15,{x:'-=330'},.55,'soft');tags.push(tg);
   const n=S.counter({x:LX,y:RY[g]+2,size:158,color:'yellow',z:40,lift:12});n.from(go[g]+.02,{s:.5,a:0},.3,'back').to(go[g],{v:56},hit[g]-go[g]+.1,'lin').to(hit[g]+.1,{s:1.14},.12,'out').to(hit[g]+.22,{s:1},.3,'soft').exit(out,{x:'-=340'},.35);
   S.text('of 65',{x:LX,y:RY[g]+104,size:54,color:'enamel',z:40}).from(go[g]+.12,{a:0,y:'+=24'},.35).exit(out+.04,{x:'-=340'},.35);
   S.sfx(go[g],'slide',.6);S.sfx(hit[g]+.1,'thud',.7)}
  S.sfx(t0,'flip',.5);
  // the loose line comes back for its word, then goes to work
  const L=S.line;L.to(b.t0+.05,{x:790,y:930,rot:6,s:.92,h:90},.8,'io').to(at('b2','that')-.1,{x:640,y:900,rot:-7,s:1.06},.45,'back').to(go[0]-.12,{x:330,y:668,s:.12,rot:0,h:0,peel:.1,live:0},.34,'in').hide(go[0]+.2);
 }

 // ================= b3 : wrong both ways, one in five =================
 const TW=134,TH=322,TX=i=>388+i*147,TY=[790,1138];
 {const tile=(real,mark)=>mould(G.rrect(-TW/2,-TH/2,TW,TH,20),{color:real?'#6b4522':'#16213d',to:real?'#4e3420':'#101a31',lift:14,thick:4,rough:.4,res:1.35,paint:c=>{
   c.save();c.scale(.43,.43);const P=real?REAL:SCAN;
   if(!real){fill(c,G.offset(A.outer,12),'#22345c')}
   fill(c,A.outer,P.root);c.save();tr(c,A.outer);c.clip();c.fillStyle=PAL[P.enamel]||P.enamel;c.beginPath();c.moveTo(-200,-116);c.quadraticCurveTo(0,-152,200,-116);c.lineTo(200,-400);c.lineTo(-200,-400);c.fill();c.restore();fill(c,A.dentin,P.dentin);fill(c,A.core,P.core);fill(c,A.canal,P.fill);
   if(mark==='cut')cut(c,0,{w:1.9,glow:.7});if(mark==='line'){const e=edges(LINE,u=>hwL(u)*1.6);fill(c,[[...e.map(k=>k[0]),...e.map(k=>k[1]).reverse()]],'#070c1a')}
   c.restore();c.strokeStyle=real?'rgba(242,191,71,.55)':'rgba(110,142,200,.75)';c.lineWidth=6;c.beginPath();c.roundRect(-TW/2+3,-TH/2+3,TW-6,TH-6,17);c.stroke()}});
  const T={cut:tile(true,'cut'),whole:tile(true),line:tile(false,'line'),clean:tile(false)},b=B.b3,t0=b.t0-.02,odd=[3,1],out=B.b4.t0-.28;
  const s0=[at('b3','cbct')-.02,at('b3','and')-.16],s1=[at('b3','misses')+.34,at('b3','invents')+.16],one=at('b3','one')-.1;
  const frame=mould(G.add(G.rrect(-TW/2-7,-TH/2-7,TW+14,TH+14,26),G.rrect(-TW/2+6,-TH/2+6,TW-12,TH-12,15)),{color:'gold',to:'gold2',lift:6,thick:3,rough:.3,res:1.3});
  for(const g of[0,1]){const pass=i=>lerp(s0[g],s1[g],(i+.5)/5);
   for(let i=0;i<5;i++){const o=i===odd[g],x=TX(i),y=TY[g],td=t0+.1+i*.13+g*.2,p=pass(i),z=o?34:14;
    const a=stamp(g?T.whole:T.cut,{x,y,z,lift:14}).from(td,{y:'+=520',rot:14-i*5},.62,'soft').to(p-.1,{flip:90},.15,'in').hide(p+.05);a.sway({rot:.6,y:2,period:4,phase:i*.2+g*.4});
    const q=stamp(g?T.clean:(o?T.clean:T.line),{x,y,z,lift:14}).from(p+.05,{flip:-90},.22,'out');q.sway({rot:.6,y:2,period:4,phase:i*.2+g*.4});
    if(o){const u0=g?at('b3','invents')-.08:at('b3','fractures')-.05,f=stamp(frame,{x,y,z:36,lift:6});f.from(u0,{s:1.5,a:0},.3,'out').to(u0,{s:1.1},.4,'back').to(one+.05,{y:'-=14'},.22,'out').to(one+.27,{y:'+=14'},.4,'soft').exit(out+i*.04,{x:g?'+=1000':'-=1000',rot:g?16:-16},.42,'in');f.sway({rot:.6,y:2,period:4,phase:i*.2+g*.4});const u=g?at('b3','invents')-.08:at('b3','fractures')-.05;q.to(u,{s:1.1,lift:34},.4,'back').to(one+.05,{y:'-=14'},.22,'out').to(one+.27,{y:'+=14'},.4,'soft')}else q.to(one,{shade:.42,s:.95},.35);
    q.exit(out+i*.04,{x:g?'+=1000':'-=1000',rot:g?16:-16},.42,'in')}
   // the scanner bar that turns truth into scan
   const bar=S.group({x:TX(0)-96,y:TY[g],z:60});bar.add(S.glow({x:0,y:0,r:210,color:'#7fb0ff',a:.7}),S.paper(G.rrect(-13,-TH/2-22,26,TH+44,13),{color:'pale',to:'sky',lift:22,thick:4}));bar.from(s0[g]-.22,{a:0},.18,'out').to(s0[g],{x:TX(4)+96},s1[g]-s0[g],'lin').exit(s1[g]-.04,{a:0,x:'+=60'},.2);S.sfx(s0[g],'slide',.7);
   S.sfx(g?at('b3','invents')-.05:at('b3','fractures')-.05,'pop',.6);
   const n=S.text('1 in 5',{x:LX,y:RY[g]+6,size:104,color:'yellow',z:62,lift:14});n.from(one+g*.1,{s:1.9,a:0,rot:-7},.34,'out').exit(out,{x:'-=340'},.34);
   const w=S.text(g?'invented':'missed',{x:LX,y:RY[g]-18,size:56,color:'enamel',z:62}).from(g?at('b3','invents')-.05:at('b3','misses')-.05,{a:0,x:'-=60'},.35).to(one-.12,{y:RY[g]+92},.35,'io').exit(out+.04,{x:'-=340'},.34);
   tags[g].exit(out+.02,{x:'-=340'},.34)}
  S.sfx(t0+.1,'flip',.5);S.sfx(one+.2,'thud',.8);S.sfx(out,'whoosh',.5);
  // the loose line lands on a root it does not belong to
  const u=at('b3','invents')-.12,l=loose({...seat(TX(1),TY[1],.475),z:66});l.set(-1,{peel:.4,h:0});l.from(u,{y:'-=300',h:150,rot:-26,s:.8},.42,'in').to(u+.42,{live:1.2},.1).exit(out+.04,{x:'+=1000',rot:16},.42,'in');
 }

 // ================= the real section: bone, gum, root =================
 const C={cheek:'#d98288',cheek2:'#b2525f',mus:'rgba(120,34,48,.30)',tongue:'#d0676d',tongue2:'#a8434c'};
 const SEC=S.group({x:X0,y:Y0,z:0});SEC.set(-1,{a:0});
 const P=(sh,o)=>{const n=S.paper(sh,o);SEC.add(n);return n};
 P('M-330 270 L330 270 L330 760 L-330 760Z',{color:'#b9545f',to:'#8f3640',lift:4,thick:0,res:1});
 P(A.bone,{color:'#f0dcb4',to:'bone',lift:16,thick:5,res:1});
 P(A.marrow,{color:'#d8b47a',to:'marrow',...flat,res:1,paint:c=>porePaint(c,REAL.p1,REAL.p2,REAL.p3)});
 const cl=s=>[s[0].filter(([x,y])=>y>=-84)];
 P(cl(G.offset(A.outer,21)),{color:'#f0dcb4',lift:0,shadow:0,thick:0,rim:-.6});P(cl(G.offset(A.outer,8)),{color:'pdl',lift:0,shadow:0,thick:0,rim:0});
 P(A.gumF,{color:'gum',to:mix('gum','pulp',.3),lift:9,thick:4});P(A.gumL,{color:'gum',to:mix('gum','pulp',.3),lift:9,thick:4});
 P(A.tongue,{color:C.tongue,to:C.tongue2,lift:16,thick:5,res:1,paint:c=>{c.strokeStyle='rgba(110,30,42,.26)';c.lineWidth=8;c.lineCap='round';for(let i=0;i<12;i++){c.beginPath();c.moveTo(-330-i*46,700);c.quadraticCurveTo(-370-i*48,300,-460-i*44,-110+i*4);c.stroke()}}});
 P(A.cheek,{color:C.cheek,to:C.cheek2,lift:16,thick:5,res:1,paint:c=>{c.strokeStyle=C.mus;c.lineWidth=9;c.lineCap='round';for(let i=0;i<9;i++){c.beginPath();c.moveTo(392+i*44,-140+i*6);c.quadraticCurveTo(360+i*52,200,330+i*56,740);c.stroke()}c.strokeStyle='rgba(255,214,210,.35)';c.lineWidth=16;c.beginPath();c.moveTo(270,268);c.bezierCurveTo(300,250,310,200,316,120);c.bezierCurveTo(324,20,332,-80,350,-146);c.stroke()}});
 const VOID=multi([0,1,2,3].map(defect),{color:'#7d2423',to:'#3f1415',lift:0,shadow:0,thick:0,rim:-1.4,rough:1.6});SEC.add(VOID);
 const vglow=S.dyn((c,t,n)=>{c.save();c.globalCompositeOperation='screen';c.lineJoin='round';const d=[hotpart(Math.round(VOID.get('m',t)))];tr(c,d);c.fillStyle='rgba(255,150,50,.22)';c.fill();for(const[b,w,a]of[[22,30,.8],[7,12,.9]]){c.filter=`blur(${b}px)`;tr(c,d);c.lineWidth=w;c.strokeStyle=`rgba(255,190,70,${a})`;c.stroke()}c.restore()},{});vglow.set(-1,{a:0});SEC.add(vglow);
 const RO=P(A.outer,{color:'enamel',to:mix('enamel','dentin',.28),lift:12,thick:4,edge:'#a8895c',paint:c=>{c.fillStyle=REAL.root;c.beginPath();c.moveTo(-200,-116);c.quadraticCurveTo(0,-152,200,-116);c.lineTo(200,400);c.lineTo(-200,400);c.fill()}});
 P(A.dentin,{color:'dentin',to:mix('dentin','marrow',.3),...flat});P(A.core,{color:'#e6ebf2',to:'#c9d3de',...flat});P(A.canal,{color:'orange',to:mix('orange','rust',.35),...flat});
 const CR=S.dyn((c,t,n)=>cut(c,t,{r:n.get('r',t),o:n.get('o',t)}));CR.set(-1,{r:0,o:1});SEC.add(CR);
 const pulse=(n,t,a=1,d=.9)=>n.to(t,{a},.18,'out').to(t+.25,{a:0},d,'io');

 // ================= b4 : read the bone =================
 {const b=B.b4,t=b.t0,bone=at('b4','bone'),th=at('b4','third'),ne=at('b4','nearly');
  SEC.set(t-.24,{a:1,s:.93,x:268,y:1790,rot:3}).to(t-.24,{y:928,rot:0},.8,'soft');S.sfx(t-.1,'whoosh',.5);
  VOID.to(bone-.08,{m:1},.75,'out');S.sfx(bone-.08,'tear',.8);pulse(vglow,bone+.25,.7);
  // bone chips fall out of the gap
  const r=rng(3);for(let i=0;i<8;i++){const q=S.paper(G.blob(0,0,7+r()*9,6+r()*6,{seed:i+2,amp:.3}),{x:268+120+r()*40,y:870+i*22,color:'bone',z:30,lift:12,thick:3});q.show(bone).to(bone,{x:'+='+(30+r()*90)},.8,'out').to(bone,{y:'-='+(10+r()*40)},.18,'out').to(bone+.18,{y:'+=520',rot:300*r()},.75,'in').hide(bone+.95)}
  const st=at('b4','one'),H=540,by=1290,cx=[686,900],PN=S.group({x:0,y:0,z:30});
  const card=S.paper(G.rrect(-250,-346,500,692,36),{x:794,y:976,color:'#1b2030',to:'#17223a',lift:26,thick:4,rough:.4});PN.add(card);
  const ttl=S.text('27 confirmed fractures',{x:794,y:680,size:38,color:'enamel',weight:600,lift:3});PN.add(ttl);
  for(const x of cx){const g=S.paper(G.rrect(-98,-H,196,H,14),{x,y:by,color:'#2a3654',to:'#24304c',lift:2,thick:0,rim:-1,rough:.3,dir:'up'});g.from(st+.45,{wipe:0},.6,'out');PN.add(g)}
  const s1=K.stat(S,{x:cx[0],y:by,w:196,h:H*9/27,color:'steel',label:'Line',value:'9',size:80,sub:'of 27'}),s2=K.stat(S,{x:cx[1],y:by,w:196,h:H*25/27,color:'yellow',label:'Bone loss',value:'25',size:120,sub:'of 27'});PN.add(s1,s2);
  s1.from(th-.1,{wipe:0},.55,'out');s2.from(ne-.1,{wipe:0},.8,'out');S.sfx(th-.1,'slide',.6);S.sfx(ne-.1,'slide',.8);
  PN.from(st-.1,{x:'+=620',rot:5},.7,'soft').exit(b.end-.25,{y:'+=820',rot:4},.5,'in');S.sfx(st-.1,'slide',.6);
  // the line shows up on this root for its word, then goes again; the bone glows for its own
  const li=at('b4','line'),l=loose({...seat(268,928,.93),z:24});l.set(-1,{peel:.0,h:0}).from(li-.12,{h:120,y:'-=120',a:0},.3,'in').to(at('b4','of')-.1,{peel:.7,h:60,x:'+=70',y:'+=420',rot:40},.7,'in').hide(at('b4','of')+.6);
  pulse(vglow,at('b4','bone',1)-.05,.9,1);pulse(vglow,ne+.05,1,1.2);
 }

 // ================= b5 : follow the J =================
 {const b=B.b5,t=b.t0,j=at('b5','j'),tip=at('b5','tip'),sd=at('b5','side'),pts=jline(35);
  SEC.to(t-.2,{x:646,y:930,s:.95},.85,'io');
  S.cam.to(t+.2,{s:1.03,y:4},1.4,'sine').to(b.end-.5,{s:1,y:0},.7);
  VOID.to(tip-.3,{m:2},.6,'back').to(at('b5','up')-.05,{m:3},sd-at('b5','up')+.25,'io');S.sfx(tip-.3,'tear',.5);S.sfx(at('b5','up'),'tear',.6);
  S.JT=S.paper(G.strip(pts,[23,23]),{color:'gold',to:'#ffdf8e',lift:12,thick:4,along:pts,alongW:70,cap:'round'});SEC.add(S.JT);
  S.JT.set(-1,{reveal:0}).to(j-.12,{reveal:1},1.05,'io');S.sfx(j-.1,'slide',.7);
  pulse(vglow,tip-.1,.7,.7);pulse(vglow,sd-.02,1,.9);
  // the count, so the shape is not taken for proof
  const g=S.group({x:206,y:1094,z:30}),W=290,H=436;g.add(S.paper(G.rrect(-W/2,-H/2,W,H,32),{color:'#1b2030',to:'#17223a',lift:24,thick:4,rough:.4,paint:c=>{c.textBaseline='alphabetic';c.textAlign='left';const row=(y,v,col,l)=>{c.fillStyle=PAL[col];c.font=font(100,700);c.fillText(v,-W/2+26,y);const w=measure(v,100,700);c.font=font(38,600);c.fillStyle=PAL.enamel;c.fillText('of 65',-W/2+40+w,y);c.font=font(36,600);c.fillText(l,-W/2+28,y+44)};c.fillStyle=PAL.enamel;c.font=font(38,700);c.fillText('J shape seen',-W/2+28,-H/2+58);row(-50,'34','yellow','fractured');row(118,'12','steel','not fractured');c.fillStyle='rgba(143,166,203,.35)';c.fillRect(-W/2+26,14,W-52,3)}}));
  g.from(at('b5','the')-.1,{x:'-=340',rot:-7},.6,'soft').exit(b.end-.25,{x:'-=340'},.4);S.sfx(at('b5','the')-.1,'slide',.5);
  SEC.to(b.end-.28,{y:'+=900'},.5,'in').set(b.end+.24,{a:0});
 }

 // ================= periodontal probe: tip at 0,0 =================
 const probe=(o={})=>{const g=S.group(o),bands=c=>{c.fillStyle='#161c2b';for(const[a,b]of[[84,168],[224,308]])c.fillRect(-40,-b,80,b-a)};
  g.add(S.paper(G.strip([[0,-300],[2,-352],[26,-398],[72,-440]],[18,22]),{color:'#dfe7f1',to:'#a9b8cd',lift:14,thick:3,rough:.3}),
   S.paper(G.strip([[62,-432],[340,-680]],[34,40]),{color:'#c4d0e0',to:'#8d9db8',lift:20,thick:5,rough:.3,paint:c=>{c.strokeStyle='rgba(20,30,56,.35)';c.lineWidth=5;for(let i=0;i<9;i++){const x=110+i*14,y=-475-i*12.5;c.beginPath();c.moveTo(x-20,y-22);c.lineTo(x+20,y+22);c.stroke()}}}),
   S.paper([[[-5,-3],[-3,0],[3,0],[5,-3],[9,-322],[-9,-322]]],{color:'#eef3f9',to:'#c3cfdf',lift:12,thick:3,rough:.2,res:1.5,paint:bands}));return g};

 // ================= b6 : facial view, narrow pocket and wide pocket =================
 {const b=B.b6,t=b.t0,GX=[168,418,664,914],my=852,V=S.group({x:0,y:0,z:10});
  const facial='M-80 16 C-98 -44 -114 -104 -110 -156 C-106 -196 -72 -206 -42 -218 C-16 -228 16 -228 42 -218 C72 -206 106 -196 110 -156 C114 -104 98 -44 80 16 C74 140 58 300 24 410 C12 436 -12 436 -24 410 C-58 300 -74 140 -80 16Z';
  V.add(S.paper(G.rect(-120,my-70,1320,800),{color:'#5a1f1f',to:'#3a1516',lift:4,thick:0,res:1}));
  const teeth=GX.map((x,i)=>{const n=S.paper(facial,{x,y:my,s:1,color:'enamel',to:'#eadcc0',lift:14,thick:5,px:0,py:0,paint:c=>{c.fillStyle='#dcb878';c.beginPath();c.moveTo(-200,-2);c.quadraticCurveTo(0,44,200,-2);c.lineTo(200,500);c.lineTo(-200,500);c.fill();c.strokeStyle='rgba(150,120,80,.22)';c.lineWidth=7;c.lineCap='round';for(const k of[-34,34]){c.beginPath();c.moveTo(k,-186);c.quadraticCurveTo(k*1.25,-120,k*1.05,-46);c.stroke()}c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-56,-118,13,44,.12,0,7);c.fill()}});if(i%2)n.set(-1,{shade:.3});V.add(n);return n});
  // gum with the pockets cut out of it
  const mg=x=>{let d=1e9;for(const g of[-82,...GX,1164])d=Math.min(d,Math.abs(x-g));const u=clamp(d/124);return my+24-122*Math.pow(u,2.5)},top=[],slit=22,scoop=96,dep=250;
  for(let x=-120;x<=1200;x+=7){if(Math.abs(x-GX[0])<slit||Math.abs(x-GX[2])<scoop)continue;top.push([x,mg(x)]);
   if(Math.abs(x+7-GX[0])<slit&&!(Math.abs(x-GX[0])<slit)){const y0=mg(GX[0]-slit);for(const[a,c]of[[-22,6],[-19,60],[-17,140],[-16,215],[-11,240],[0,dep],[11,240],[16,215],[17,140],[19,60],[22,6]])top.push([GX[0]+a,y0+c])}
   if(Math.abs(x+7-GX[2])<scoop&&!(Math.abs(x-GX[2])<scoop)){const y0=mg(GX[2]);for(let k=0;k<=24;k++){const a=Math.PI-(k/24)*Math.PI,X=Math.cos(a),Y=Math.sin(a);top.push([GX[2]+scoop*Math.sign(X)*Math.pow(Math.abs(X),.62),lerp(mg(GX[2]-scoop),y0+dep-18,Math.pow(Y,.72))])}}}
  // light inside the pocket, then the gum in front
  V.add(S.paper([[[GX[0]-24,my+22],[GX[0]+24,my+22],[GX[0]+24,my+290],[GX[0]-24,my+290]]],{color:'#6d2422',to:'#38100f',lift:0,thick:0,rim:0,shadow:0}));
  const hot=S.glow({x:GX[0],y:my+150,r:230,color:'gold',a:0});V.add(hot);
  const gum=S.paper([[...top,[1200,1560],[-120,1560]]],{color:'#e39aa2',to:'#b9545f',lift:20,thick:7,res:1.1,rough:.8,paint:c=>{const r=rng(6);c.fillStyle='rgba(178,72,86,.20)';c.beginPath();c.moveTo(-120,1150);for(let x=-120;x<=1200;x+=40)c.lineTo(x,1142+16*Math.sin(x/70));c.lineTo(1200,1600);c.lineTo(-120,1600);c.fill();for(let i=0;i<620;i++){c.fillStyle=r()>.5?'rgba(255,224,222,.34)':'rgba(160,62,76,.20)';c.beginPath();c.arc(r()*1200-60,880+r()*250,2+r()*2.4,0,7);c.fill()}c.strokeStyle='rgba(168,46,62,.30)';c.lineWidth=4;c.lineCap='round';for(let i=0;i<9;i++){const x=20+i*130+r()*40;c.beginPath();c.moveTo(x,1400);c.quadraticCurveTo(x+r()*60-30,1270,x+r()*70-35,1190);c.stroke()}}});V.add(gum);
  V.from(t-.2,{y:'+=860'},.75,'soft');S.sfx(t-.15,'slide',.7);
  // probe walk
  const p=probe({x:GX[0]-150,y:760,z:44}),dip=70,G0=GX[0],pr=at('b6','probe'),dp=at('b6','deep'),nr=at('b6','narrow'),wd=at('b6','wide'),th=at('b6','than');
  const y=(x,d)=>mg(x)+d;
  p.from(t+.05,{y:'-=500',x:'+=260'},.5,'soft');
  p.to(pr-.12,{x:G0-74,y:y(G0-74,dip)},.26,'io').to(pr+.16,{y:y(G0-74,-24)},.12,'out').to(pr+.26,{x:G0-42,y:y(G0-42,dip)},.24,'io').to(dp-.3,{y:y(G0,-30),x:G0},.2,'out').to(dp-.08,{y:y(G0,dep-14)},.36,'in');
  S.sfx(pr,'tap',.5);S.sfx(pr+.4,'tap',.5);S.sfx(dp+.26,'thud',.8);
  // side to side: the walls stop it
  [1,-1,1,-1,0].forEach((d,i)=>p.to(nr+i*.13,{rot:d*1.6,x:G0+d*4},.12,'io'));
  hot.to(dp+.24,{a:.85},.2,'out').to(dp+.8,{a:.25},.8).to(at('b6','suspicious')-.05,{a:.95},.25).to(at('b6','suspicious')+.5,{a:.35},.6);
  const G2=GX[2];p.to(th-.18,{y:y(G0,-60)},.22,'in').to(th+.05,{x:G2-10,y:y(G2,-70)},.28,'io').to(wd-.12,{y:y(G2,dep-44)},.24,'in');S.sfx(wd+.08,'tap',.6);
  [-62,60,-50,0].forEach((d,i)=>p.to(wd+.14+i*.2,{x:G2+d,rot:d*-.09},.2,'io'));
  // labels in the colour of their bars
  S._nt=S.tag('Narrow',{x:G0,y:1186,size:44,color:'yellow',z:40});S._nt.from(nr-.08,{s:.4,a:0},.35,'back');S._wt=S.tag('Wide',{x:G2,y:1186,size:44,color:'steel',z:40});S._wt.from(wd-.08,{s:.4,a:0},.35,'back');
  // result bars, one baseline, 100% = 400 px
  const res=(x,v,txt,col,tt)=>{const g=S.group({x,y:0,z:38}),W=196;g.add(S.paper(G.rrect(-W/2,770,W,552,28),{color:'#1b2030',to:'#17223a',lift:24,thick:4,rough:.4,px:0,py:1040}),S.paper(G.rrect(-70,-400,140,400,10),{x:0,y:1300,color:'#2a3654',lift:2,thick:0,rim:-1,rough:.3,px:0,py:0}));
    const bar=S.paper(G.rrect(-70,-v*4,140,v*4,Math.min(10,v)),{x:0,y:1300,color:col,to:mix(col,'night',.1),lift:12,thick:4,rough:.4,dir:'up',px:0,py:0}).from(tt-.08,{wipe:0},.6,'out');
    const n=S.text(txt,{x:0,y:826,size:90,color:col,lift:6}).from(tt-.08,{a:0,s:.6},.35,'back'),l=S.text('fractured',{x:0,y:880,size:36,weight:600,color:'enamel',lift:3});g.add(bar,n,l);S.sfx(tt-.08,'slide',.7);return g};
  const g1=res(GX[1],77,'77%','yellow',at('b6','suspicious')).from(at('b6','pocket')-.1,{y:'+=640'},.55,'soft'),g2=res(GX[3],9.6,'10%','steel',wd).from(at('b6','more')-.05,{y:'+=640'},.55,'soft');
  const e=b.end-.22;for(const n of[V,g1,g2,S._nt,S._wt])n.exit(e,{y:'+=900'},.45,'in');p.exit(e-.05,{y:'-=700',x:'+=300'},.4,'in');S.sfx(e,'whoosh',.5);
 }

 // ================= b7 : a fracture with no line =================
 {const b=B.b7,t=b.t0,c=scanCard(3,1),mi=at('b7','missing'),li=at('b7','line'),op=at('b7',"doesn't"),cl=at('b7','clear');
  SEC.set(t+.02,{a:1,x:X0,y:Y0+760,s:.9}).to(t+.02,{y:Y0+30},.6,'soft').to(op-.1,{y:Y0+12,s:.94},.6,'io');CR.set(t,{r:1,o:.9});S.JT.set(t,{a:0});VOID.set(t,{m:3});
  c.from(t-.18,{x:'+=1100',rot:9},.55,'soft').to(op-.08,{flip:84,lift:60},cl-op+.12,'in').to(op-.08,{x:'+=60'},.5,'in').exit(cl+.02,{x:'+=260',a:0},.22);S.sfx(t-.15,'slide',.7);S.sfx(op-.05,'flip',.8);
  // a ring looks for the line and finds none
  const ring=S.paper(G.add(G.ellipse(0,0,68),G.ellipse(0,0,54)),{x:X0+50,y:Y0-130,color:'gold',lift:22,thick:5,z:50});ring.from(mi-.3,{s:2,a:0},.3,'out').to(mi,{y:Y0+30,x:X0+66},.32,'io').to(mi+.32,{y:Y0+190,x:X0+38},li-mi-.1,'io').to(li+.22,{y:Y0+60,x:X0+50},.2,'io').exit(op-.06,{s:1.6,a:0},.2);S.sfx(mi-.2,'pop',.4);
  // light pours out of the real cut
  const fl=S.glow({x:X0+48,y:Y0+50,r:420,color:'gold',a:0,z:12});fl.to(op+.1,{a:.9},cl-op,'in').to(cl+.12,{a:.42},.8,'out').exit(b.end-.2,{a:0},.25);S.sfx(cl-.05,'thud',.8);
  CR.to(cl-.1,{o:1.35},.25,'out').to(cl+.15,{o:1},.5,'soft');
  const W=276,H=376,g=S.group({x:200,y:1112,z:30});g.add(S.paper(G.rrect(-W/2,-H/2,W,H,32),{color:'gold',to:'#e2a838',lift:26,thick:5,rough:.4,paint:c=>{c.fillStyle=PAL.night;c.textAlign='left';const x=-W/2+28;c.font=font(150,700);c.fillText('70',x-4,-46);c.font=font(46,700);c.fillText('of 112',x,14);c.fillText('fractured',x,66);c.globalAlpha=.85;c.font=font(36,600);c.fillText('deep pocket,',x,122);c.fillText('no line',x,162)}}));
  g.from(op+.32,{x:'-=340',rot:-8},.5,'soft').exit(B.b8.t0-.2,{x:'-=340'},.32);
  S.cam.to(op,{s:1.04,x:0,y:-14},.9,'sine').to(b.end-.3,{s:1,y:0},.6);
 }

 // ================= b8 : who was in the studies =================
 {const b=B.b8,t=b.t0,sh=G.tf(A.outer,{sx:.215,sy:.142}),flagged=[4,12,17,21,26,33,35,38],home=22,cols=10,su=at('b8','suspicious'),ev=at('b8','everyday'),out=B.b9.t0-.25,r=rng(14),pos=k=>[88+(k%cols)*100.5,686+Math.floor(k/cols)*113];
  const mC=mould(sh,{color:'enamel',to:'#e2d3b4',lift:9,thick:4,rough:.6,res:1.3,paint:c=>{c.fillStyle='#d8b577';c.beginPath();c.moveTo(-60,-16);c.quadraticCurveTo(0,-22,60,-16);c.lineTo(60,80);c.lineTo(-60,80);c.fill()}});
  const mF=mould(G.add(G.svg('M-4 -46 L4 -46 L4 34 L-4 34Z')),{color:'#f6efdd',lift:6,thick:2,rough:.3,res:1.4}),mG=mould(G.svg('M4 -46 L50 -30 L4 -12Z'),{color:'red',to:'#c23b42',lift:8,thick:3,rough:.4,res:1.4});
  const [hx,hy]=pos(home);SEC.to(t-.2,{y:'+=900'},.48,'in').set(t+.3,{a:0});CR.set(t+.5,{r:0});S.sfx(t-.1,'whoosh',.5);
  const plain=[],fl=[];for(let k=0;k<40;k++){const[x,y]=pos(k),d=Math.hypot(x-hx,y-hy)/900,ti=t+.16+d*.75;
   if(flagged.includes(k)){const g=S.group({x,y,z:30}),f=S.group({x:14,y:-40});g.add(stamp(mC,{x:0,y:0}));f.add(stamp(mF,{x:0,y:0}),stamp(mG,{x:0,y:0}).sway({rot:5,period:1.6,phase:r()}));g.add(f);f.from(ti+.35,{s:0,rot:-60},.35,'back');g.from(ti,{s:0,rot:-40},.35,'back');fl.push(g)}
   else{const n=stamp(mC,{x,y,z:2});n.from(ti,{s:0,rot:-40},.35,'back');plain.push([n,x,y])}}
  // the flagged ones lift out and gather on the study card
  const SX=540,SY=1010,card=S.group({x:SX,y:SY,z:20});card.add(S.paper(G.rrect(-330,-240,660,480,36),{color:'#1b2030',to:'#17223a',lift:34,thick:5,rough:.4}));const tg=S.tag('In the studies',{x:0,y:-172,size:50,color:'red',ink:'night'});card.add(tg);
  card.from(su-.5,{y:'+=700',rot:-6},.6,'soft');S.sfx(su-.45,'slide',.6);
  fl.forEach((g,i)=>{const cx=-216+(i%4)*144,cy=-14+Math.floor(i/4)*142;g.to(su-.1+i*.05,{x:SX+cx,y:SY+cy,s:1.12},.55,'soft');
   const k=.46,nx=812,ny=1224;g.to(ev-.34,{x:nx+cx*k,y:ny+cy*k,s:1.12*k},.6,'io').exit(out,{y:'+=700'},.4,'in')});S.sfx(su,'pop',.6);
  plain.forEach(([n,x,y])=>{n.to(su-.4,{shade:.5},.4);const d=Math.hypot(x-150,y-700)/1100;n.to(ev-.08+d*.5,{shade:0,s:1.22},.25,'out').to(ev+.17+d*.5,{s:1.04},.4,'soft');n.exit(out-.12+r()*.12,{y:'+=700',rot:r()*60-30},.34,'in')});
  tg.to(ev-.34,{s:1.5,y:-166},.6,'io');card.to(ev-.34,{x:812,y:1212,s:.46},.6,'io').exit(out,{y:'+=700'},.4,'in');S.sfx(ev-.3,'whoosh',.5);
  const lg=S.glow({x:330,y:880,r:620,color:'gold',a:0,z:-20});lg.to(ev,{a:.55},.7).exit(out,{a:0},.3);
  S.tag('Everyday',{x:222,y:1212,size:64,color:'gold',z:60}).from(ev+.04,{s:.4,a:0},.4,'back').exit(out-.06,{x:'-=460'},.32,'in');
 }

 // ================= lens =================
 const lens=(r,o)=>{const g=S.group(o),disc=S.group({}),hd=S.paper(G.tf(G.rrect(-21,r+16,42,190,20),{rot:-38}),{color:'#a9702a',to:'#7d4f1c',lift:18,thick:6}),cu=S.paper(G.tf(G.rrect(-25,r+12,50,50,10),{rot:-38}),{color:'gold2',lift:8,thick:4}),ring=S.paper(G.add(G.ellipse(0,0,r+22),G.ellipse(0,0,r)),{color:'gold',to:'gold2',lift:24,thick:7});g.add(hd,disc,cu,ring,S.dyn(c=>{c.save();c.beginPath();c.arc(0,0,r,0,7);c.clip();const q=c.createRadialGradient(-r*.4,-r*.5,r*.1,0,0,r*1.05);q.addColorStop(0,'rgba(255,255,255,.22)');q.addColorStop(.5,'rgba(255,255,255,0)');q.addColorStop(.86,'rgba(10,16,40,0)');q.addColorStop(1,'rgba(10,16,40,.42)');c.fillStyle=q;c.fillRect(-r,-r,2*r,2*r);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=8;c.lineCap='round';c.beginPath();c.arc(0,0,r-18,3.6,4.35);c.stroke();c.restore()}));g.disc=disc;return g};
 const lensCut=(r,k,cx,cy,par)=>S.dyn((c,t,n)=>{c.save();c.beginPath();c.arc(0,0,r,0,7);c.clip();c.scale(k,k);c.translate(-cx,-cy);cut(c,t,{...par,r:1,o:n.get('o',t)});c.restore()});

 // ================= b9 : three ways to look =================
 {const b=B.b9,t=b.t0,CX=[196,540,884],W=324,H=690,cy=970,out=B.b10.t0-.25,tin=at('b9','inside'),tfl=at('b9','flap'),tex=at('b9','extraction'),un=at('b9','under'),af=at('b9','after');
  const clipC=(sh)=>sh,G9=CX.map((x,i)=>{const g=S.group({x,y:cy,z:0});g.add(S.paper(G.rrect(-W/2,-H/2,W,H,34),{color:'#1b2540',to:'#141c30',lift:24,thick:5,rough:.4}));g.from(t-.12+i*.1,{y:'+=820',rot:6-i*6},.65,'soft').exit(out+i*.05,{y:'+=860'},.42,'in');return g});S.sfx(t-.1,'flip',.6);
  const LBL=['Inside','Under a flap','Extracted'],TT=[tin,tfl,tex];
  const paintRoot=c=>{c.fillStyle='#dcb878';c.beginPath();c.moveTo(-200,-118);c.quadraticCurveTo(0,-96,200,-118);c.lineTo(200,400);c.lineTo(-200,400);c.fill()};
  const block=(y,col,to,o={})=>S.paper([[[-W/2+6,y],[W/2-6,y],...G.rrect(-W/2+6,y,W-12,H/2-y-6,28)[0].filter(p=>p[1]>y+60)]].map(p=>{const q=G.rrect(-W/2+6,y,W-12,H/2-y-6,28)[0];return q.map(([a,b])=>b<y+40?[a<0?-W/2+6:W/2-6,y]:[a,b])}),{color:col,to,lift:12,thick:4,...o});
  // a thin gold cut left on each root once the lens has found it
  const CP=CUT.map(([x,y])=>[x-46+ (y>0?6:0),y+10]),found=(g,when,o={})=>{const n=S.dyn((c,t2,n)=>cut(c,t2,{P:CP,w:.62,r:n.get('r',t2),glow:.9}),o);n.set(-1,{r:0}).set(when,{r:1});n.from(when,{a:0},.3,'out');g.add(n);return n};
  // 1. inside the root: the filling comes out, the wall shows the cut
  {const g=G9[0],k=S.group({x:0,y:-10,s:.86});g.add(block(-70,'bone','marrow',{paint:c=>porePaint(c,REAL.p1,REAL.p2,REAL.p3)}),S.paper(G.tf(cl(G.offset(A.outer,9)),{y:-10,s:.86}),{color:'pdl',lift:0,thick:0,shadow:0,rim:0}));g.add(k);
   k.add(S.paper(A.outer,{color:'enamel',to:'#e2cfa6',lift:12,thick:4,paint:paintRoot}),S.paper(A.dentin,{color:'dentin',to:mix('dentin','marrow',.3),...flat}));
   const wide=M('M-40 -118 C-42 -60 -34 40 -24 130 C-17 200 -12 270 -7 303 C-4 309 1 309 4 303 C9 270 15 200 22 130 C32 40 42 -60 40 -118 C44 -170 46 -230 48 -304 C30 -300 16 -294 4 -289 C-10 -298 -28 -312 -46 -325 C-46 -240 -42 -170 -40 -118Z');
   k.add(S.paper(wide,{color:'#6a3f1f',to:'#3a2013',lift:0,thick:0,shadow:0,rim:-1.5}));found(k,tin+.42);
   const gp=S.paper(M('M-37 -118 C-39 -60 -31 40 -22 130 C-15 200 -11 270 -6 300 C-3 305 0 305 3 300 C8 270 13 200 20 130 C29 40 39 -60 37 -118Z'),{color:'orange',to:mix('orange','rust',.35),lift:5,thick:2});k.add(gp);gp.to(tin-.28,{y:'-=560'},.62,'in').hide(tin+.3);S.sfx(tin-.2,'slide',.6)}
  // 2. under a flap: the gum folds down, the root is bare
  {const g=G9[1],k=S.group({x:0,y:-10,s:.86});g.add(block(-62,'bone','marrow',{paint:c=>porePaint(c,REAL.p1,REAL.p2,REAL.p3)}),S.paper(M('M-104 -92 C-128 -10 -118 120 -84 190 C-50 236 50 236 84 190 C118 120 128 -10 104 -92Z'),{y:-6,color:'#7a2a27',to:'#4a1a1a',lift:0,shadow:0,thick:0,rim:-1.5}));
   k.add(S.paper(A.outer,{color:'enamel',to:'#e2cfa6',lift:12,thick:4,paint:paintRoot}));found(k,tfl+.02);g.add(k);
   // bone still covers the tip
   g.add(S.paper('M-156 196 C-110 150 -70 176 -40 172 C0 168 40 180 70 172 C110 160 130 160 156 190 L156 300 C156 322 140 334 120 334 L-120 334 C-140 334 -156 322 -156 300Z',{color:'bone',to:'marrow',lift:9,thick:4,paint:c=>porePaint(c,REAL.p1,REAL.p2,REAL.p3)}));
   const top=[];for(let x=-156;x<=156;x+=6){const u=Math.abs(x)/156;top.push([x,-100-62*Math.pow(u,2.2)])}
   const gm=S.paper([[...top,[156,214],[-156,214]]],{color:'#e39aa2',to:'#c4626c',lift:14,thick:6,px:0,py:214,paint:c=>{const r=rng(8);for(let i=0;i<190;i++){c.fillStyle=r()>.5?'rgba(255,224,222,.36)':'rgba(160,62,76,.2)';c.beginPath();c.arc(r()*312-156,-80+r()*280,2+r()*2.2,0,7);c.fill()}}});g.add(gm);
   gm.to(un-.1,{fold:86},.44,'in').hide(un+.34);
   const gb=S.paper([[...top.map(([x,y])=>[x,214+(214-y)*.29]).map(([x,y])=>[x,y]),[156,214],[-156,214]]],{color:'#c65f68',to:'#a8434c',lift:16,thick:6,px:0,py:214});g.add(gb);gb.from(un+.34,{sy:.05},.3,'soft');S.sfx(un,'flip',.7)}
  // 3. after extraction: the root leaves its socket
  {const g=G9[2],k=S.group({x:0,y:-10,s:.86});g.add(block(-62,'bone','marrow',{paint:c=>porePaint(c,REAL.p1,REAL.p2,REAL.p3)}),S.paper(G.tf(cl(G.offset(A.outer,9)),{y:-10,s:.86}),{color:'#5a1f1f',to:'#32100f',lift:0,thick:0,shadow:0,rim:-1.5}));
   const top=[];for(let x=-156;x<=156;x+=6){const u=Math.abs(x)/156;top.push([x,-96-50*Math.pow(u,2.2)])}
   g.add(S.paper([[...top,...top.slice().reverse().map(([x,y])=>[x,-34-10*Math.cos(x/60)])]],{color:'#e39aa2',to:'#c4626c',lift:10,thick:5}));
   k.add(S.paper(A.outer,{color:'enamel',to:'#e2cfa6',lift:16,thick:5,paint:paintRoot}));found(k,tex+.12);g.add(k);
   k.to(af-.06,{y:'-=84',rot:-9,x:'-=4',s:.9},.6,'soft');S.sfx(af,'pop',.7)}
  G9.forEach((g,i)=>{const tg=S.tag(LBL[i],{x:0,y:H/2-58,size:42,color:i?'cream':'cream'});g.add(tg);tg.from(TT[i]-.12,{s:.4,a:0},.35,'back')});
  // the lens hops along
  const R=88,L=lens(R,{x:CX[0]+30,y:640,z:60}),face=(paint,a,z)=>{const q=S.paper(G.ellipse(0,0,R+4),{color:'dentin',to:'#cfa566',lift:0,thick:0,shadow:0,rim:0,res:1.6,paint});q.show(a).hide(z);const k=lensCut(R,1.3,4,46,{P:CP,w:.85,glow:.7});k.set(-1,{o:0}).show(a).hide(z);L.disc.add(q,k);return k};
  const wall=c=>{c.fillStyle='#6a3f1f';c.fillRect(-60,-120,120,240);c.fillStyle='rgba(40,18,8,.4)';c.fillRect(-60,-120,26,240)},surf=c=>{c.fillStyle='#dcb878';c.fillRect(-120,-120,240,240);c.strokeStyle='rgba(150,104,50,.28)';c.lineWidth=5;for(let i=0;i<7;i++){c.beginPath();c.moveTo(-96+i*32,-120);c.quadraticCurveTo(-88+i*32,0,-98+i*32,120);c.stroke()}};
  const c1=face(wall,-1,un),c2=face(surf,un,af+.02),c3=face(surf,af+.02,1e9);
  L.from(t+.1,{x:'-=460',y:'+=200',rot:-30},.65,'soft').to(at('b9','eye')-.2,{y:'+=120',x:'-=20'},.5,'io').to(tin-.02,{x:CX[0]+2,y:1000},.4,'soft').to(un+.02,{x:CX[1]+60,y:820},.3,'io').to(tfl-.16,{x:CX[1]+2,y:1000},.32,'soft').to(af,{x:CX[2]-120,y:830},.3,'io').to(tex-.12,{x:CX[2]+6,y:916},.4,'soft').exit(out-.04,{x:'+=460',y:'-=40'},.34,'in');
  c1.to(tin+.3,{o:1.1},.35,'back');c2.to(tfl-.02,{o:1.1},.35,'back');c3.to(tex+.08,{o:1.1},.35,'back');S.sfx(tin+.3,'tick',.7);S.sfx(tfl,'tick',.7);S.sfx(tex+.1,'tick',.7);
 }

 // ================= b10 : see it, then call it =================
 {const b=B.b10,t=b.t0,bn=at('b10','bone'),pk=at('b10','pocket'),ca=at('b10','call'),fr=at('b10','fracture'),on=at('b10','once'),se=at('b10','seen');
  SEC.set(t-.2,{a:1,x:X0,y:Y0+800,s:.94,rot:0}).to(t-.2,{y:Y0+12},.75,'soft');S.sfx(t-.15,'slide',.7);VOID.set(t-.3,{m:3});S.JT.set(t-.3,{a:1,reveal:0}).to(bn-.2,{reveal:1},.7,'io');pulse(vglow,bn,1,1);S.sfx(bn-.1,'slide',.6);
  // probe down the facial side, between gum and root
  const p=probe({x:X0+105,y:Y0+172,z:24,rot:3});p.from(pk-.34,{y:'-=620',x:'+=60'},.5,'io');S.sfx(pk+.1,'thud',.7);pulse(vglow,pk+.12,.9,.9);
  // the loose line tries once more, slides off and ends at the foot
  const l=loose({...seat(X0,Y0+12,.94),z:46});l.set(-1,{peel:.12,h:0,live:0}).from(ca-.12,{y:'-=60',h:130,a:0,peel:.3},.36,'in').to(fr-.1,{x:X0-380,rot:-62,peel:.5,h:70},.55,'io').to(fr-.1,{y:Y0+205,s:.8},.62,'in').to(fr+.42,{h:8},.12,'out');S.sfx(fr+.44,'tap',.7);
  // the lens settles, the two halves part
  const R=150,LX2=X0+30,LY=Y0+46,L=lens(R,{x:LX2,y:LY,z:60}),k=1.75,q=S.paper(G.ellipse(0,0,R+4),{color:'dentin',lift:0,thick:0,shadow:0,rim:0,res:1.4,paint:c=>{c.save();c.scale(k,k);c.translate(-46,-36);print(c,REAL,3);c.restore()}}),cu=lensCut(R,k,46,36,{w:1,glow:1});cu.set(-1,{o:0});L.disc.add(q,cu);
  L.from(on-.1,{x:'-=560',y:'+=330',rot:-24},.75,'soft').sway({y:2,rot:.4,period:5});cu.to(se-.08,{o:1.35},.4,'back');S.sfx(on,'slide',.6);S.sfx(se-.05,'thud',.9);
  const fl=S.glow({x:LX2,y:LY,r:420,color:'gold',a:0,z:58});fl.to(se-.08,{a:.8},.25,'out').to(se+.3,{a:.32},.9);
  S.cam.to(on-.1,{s:1.04,x:0,y:-14},1.6,'sine');
 }
};
