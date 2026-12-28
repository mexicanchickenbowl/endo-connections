// Hero: the round book. A lesion on a radiograph is a dark lid; what lies under it is tissue.
// Rules for the whole video: a gold ring is only ever the epithelial lining of a cyst, solid red means no cyst, a white rim is only ever
// the border seen on film, and a lid opens only when the study had histology.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font,createCanvas})=>{
 const B=S.B,at=(b,w,n)=>S.at(b,w,n),TAU=Math.PI*2,rad=d=>d*Math.PI/180;
 S.opts.scrim=false;                                                   // cards sit below the header; only the jaw in b9 and b10 needs to melt
 const back=S.world('house');
 {const n0=S.nodes.length;S.dust({n:10});S.nodes.slice(n0).forEach(q=>{q.o.order=-60})}
 S.headline('b1',{sub:'Can the X-ray tell you?'});
 {const m=createCanvas(1080,760),q=m.getContext('2d');back[0].o.paint(q);q.globalCompositeOperation='destination-in';const g=q.createLinearGradient(0,562,0,644);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,1080,760);
  S.dyn((c,t)=>{const a=clamp((t-B.b9.t0+.1)/.25);if(a<=0)return;c.globalAlpha=a;c.drawImage(m,0,0)},{hud:true,order:189})}

 S.dyn(c=>{c.fillStyle='rgba(22,32,54,.92)';c.fillRect(0,1419,1080,60)},{hud:true,order:45.5}).sub=true;     // no sliver of bone under the dip of the ground
 // ---------- helpers ----------
 const ghost=(shape,o)=>{const q=S.paper(shape,{px:0,py:0,...o});S.nodes.pop();return q};                                   // bake only
 const inst=(p,o={})=>{const n=S.paper(p.shape,{px:0,py:0,...p.o,...o});n.bake=()=>p.bake();if(p.bakeAt)n.bakeAt=p.bakeAt;return n}; // many copies, one bake
 const flex=(fn,N,o={})=>{const f0=fn(0),n=S.paper(f0.shape,{px:0,py:0,...o,...f0.o}),c={};n.bakeAt=m=>{const i=Math.round(clamp(m)*N);if(!c[i]){const f=fn(i/N);c[i]=ghost(f.shape,{...o,...f.o,seed:o.seed||7}).bake()}return c[i]};return n};
 const tr=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const NIGHT='#0b1120',FILM='#4a5f86',FILM2='#30415f',ROOT='#d3dbe6',ROOT2='#a3b3ca',LUMEN='#2a0f12';

 // spongy bone as it looks on film (cool) or in section (warm)
 const film=(x0,y0,x1,y1,seed,k=1)=>{const r=rng(seed),st=25*k,nx=Math.ceil((x1-x0)/st)+2,ny=Math.ceil((y1-y0)/st)+2,L=[...Array(nx*ny)].map((_,i)=>[x0+(i%nx-.5+(Math.floor(i/nx)%2)*.5+(r()-.5)*.7)*st,y0+(Math.floor(i/nx)-.5+(r()-.5)*.7)*st,st*(.2+r()*.34),r(),(r()-.5)*2.2,r()]);
  return c=>{for(const[x,y,R,q,a,h]of L){c.fillStyle=`rgba(13,22,48,${.12+h*.26})`;c.beginPath();c.ellipse(x,y,R*(.9+q*.7),R*(.95-q*.3),a,0,7);c.fill();c.strokeStyle=`rgba(196,214,242,${.08+h*.2})`;c.lineWidth=R*.2;c.beginPath();c.ellipse(x,y,R*(.95+q*.7),R*(1-q*.3),a,.2,2.7);c.stroke()}}};
 const spongy=(n,x0,x1,y0,y1,seed,big=11)=>{const r=rng(seed),L=[...Array(n)].map(()=>[lerp(x0,x1,r()),lerp(y0,y1,r()),big*(.35+r()*.9),r(),r()*3]);return c=>{for(const[x,y,R,k,a]of L){c.globalAlpha=.4+k*.3;c.fillStyle='#a87c42';c.beginPath();c.ellipse(x,y,R*(.7+k*.8),R*(1.05-k*.45),a,0,7);c.fill();c.globalAlpha=.5;c.strokeStyle='#f1d6a2';c.lineWidth=R*.16;c.beginPath();c.ellipse(x,y,R*(.7+k*.8),R*(1.05-k*.45),a,.3,2.4);c.stroke()}c.globalAlpha=1}};
 // inflamed tissue: fibres round the outside, cells everywhere, a few small vessels. No ring, no hole.
 const tissue=(R,seed,cx=0,cy=0)=>{const r=rng(seed);const F=[...Array(Math.round(R*.9))].map(()=>[R*(.72+r()*.3),r()*TAU,.12+r()*.3,r(),r()]),C=[...Array(Math.round(R*R/42))].map(()=>[Math.sqrt(r())*R*.98,r()*TAU,r(),r()]),V=[...Array(9)].map(()=>[Math.sqrt(r())*R*.62,r()*TAU,r()*6.28,r()]);
  return c=>{c.save();c.translate(cx,cy);c.lineCap='round';for(const[q,a,l,p,w]of F){c.strokeStyle=p>.5?`rgba(255,190,176,${.16+w*.2})`:`rgba(112,18,34,${.16+w*.22})`;c.lineWidth=R*(.008+w*.014);c.beginPath();c.arc(0,0,q,a,a+l);c.stroke()}
   for(const[q,a,b,p]of V){const x=q*Math.cos(a),y=q*Math.sin(a),l=R*(.1+p*.12);c.strokeStyle='rgba(120,20,36,.5)';c.lineWidth=R*.034;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*Math.cos(b+.6),y+l*Math.sin(b+.6),x+l*1.7*Math.cos(b),y+l*1.7*Math.sin(b));c.stroke();c.strokeStyle='rgba(255,150,140,.65)';c.lineWidth=R*.013;c.stroke()}
   for(const[q,a,p,w]of C){c.fillStyle=p>.6?`rgba(255,206,190,${.25+w*.3})`:`rgba(108,16,38,${.22+w*.34})`;c.beginPath();c.arc(q*Math.cos(a),q*Math.sin(a),Math.max(.9,R*(.007+w*.009)),0,7);c.fill()}c.restore()}};
 const inner=(c,r0,R,a=.42)=>{c.save();c.beginPath();c.arc(0,0,r0,0,7);c.clip();c.strokeStyle=`rgba(5,8,25,${a})`;c.lineWidth=R*.13;c.beginPath();c.arc(R*.045,R*.06,r0+R*.045,0,7);c.stroke();c.restore()};
 // small printed discs, one bake each: closed lid, solid tissue, cyst
 const RIM='#93a5c2',discSp=(kind,R,{rim=RIM,rw=R*.07,seed=5,...o}={})=>ghost(G.ellipse(0,0,R),{color:rim,to:mix(rim,'navy',.18),lift:7,thick:3,rough:.5,rim:.6,...o,paint:c=>{const r0=R-rw;c.save();c.beginPath();c.arc(0,0,r0,0,7);c.clip();
   if(kind==='closed'){const g=c.createRadialGradient(R*.2,R*.25,0,0,0,r0);g.addColorStop(0,'#1c2844');g.addColorStop(1,NIGHT);c.fillStyle=g;c.fillRect(-R,-R,2*R,2*R)}
   else{const g=c.createLinearGradient(-R*.5,-R,R*.5,R);g.addColorStop(0,'#ee6a68');g.addColorStop(1,'#bf3b42');c.fillStyle=g;c.fillRect(-R,-R,2*R,2*R);tissue(r0,seed)(c);
    if(kind==='cyst'){const r1=R*.62,r2=R*.42;c.fillStyle='rgba(70,8,20,.4)';c.beginPath();c.arc(R*.03,R*.04,r1+R*.05,0,7);c.fill();const h=c.createLinearGradient(-r1,-r1,r1,r1);h.addColorStop(0,'#ffdc7a');h.addColorStop(1,'#e2a32c');c.fillStyle=h;c.beginPath();c.arc(0,0,r1,0,7);c.fill();c.fillStyle=LUMEN;c.beginPath();c.arc(0,0,r2,0,7);c.fill();inner(c,r2,R*.8,.6)}}
   c.restore();inner(c,r0,R)}});
 // root outline: blunt parabolic tip that runs into a slow taper. u = distance above the tip.
 const hw=(u,W,cc,k=.05)=>{const p=Math.sqrt(Math.max(u,0)/cc),L=W+k*u;return p<=0?0:Math.pow(Math.pow(p,-4)+Math.pow(L,-4),-.25)};
 const rootShape=(tip,top,W,cc,k,grow=0)=>{const a=[],b=[],n=54;for(let i=0;i<=n;i++){const u=(tip+grow-top)*Math.pow(i/n,2),x=hw(u,W+grow,cc,k);a.push([x,tip+grow-u]);b.unshift([-x,tip+grow-u])}return[[...b,...a]]};
 const canalShape=(tip,top,w0,w1)=>[[[-w1,top],[w1,top],[lerp(w1,w0,.6),lerp(top,tip,.6)],[w0,tip],[-w0,tip],[-lerp(w1,w0,.6),lerp(top,tip,.6)]]];
 // lid of the book: a disc with a notch for the root tip, hinged on its left edge and opening toward the viewer. m 0..1 = 0..180 degrees
 const lidPts=(R,tip,cc)=>[...Array(150)].map((_,i)=>{const a=i/150*TAU,x=R*Math.cos(a);let y=R*Math.sin(a);if(tip!==undefined&&y<0)y=Math.max(y,Math.min(tip+8-cc*x*x,0));return[x,y]});
 const swing=(pts,R,m,F=R*8)=>{const q=m*Math.PI,c=Math.cos(q),s=Math.sin(q);return pts.map(([x,y])=>{const d=x+R,p=F/(F-d*s);return[-R+d*c*p,y*p]})};
 const lid=(R,{tip,cc=.014,N=60,pts,...o}={})=>{const P=pts||lidPts(R,tip,cc);return flex(m=>{const q=m*Math.PI,front=m<=.5;return{shape:[swing(P,R,m)],o:{color:front?mix('#18223c','#33456c',Math.sin(q)*.7):mix('#5b719b','#40557e',Math.min(1,(m-.5)*3)),to:front?mix(NIGHT,'#22304f',Math.sin(q)*.7):'#2c3d60',paint:c=>{const Z=swing(P.map(([x,y])=>[x*.9,y*.9]),R,m);if(front)return;c.strokeStyle='rgba(225,236,252,.4)';c.lineWidth=R*.022;tr(c,[Z]);c.stroke()}}}},N,{thick:5,rough:.6,lift:3,rim:.9,seed:12,...o})};
 const ticks=(t,q)=>q.forEach((n,i)=>n(t+i*.05));

 // ---------- the film: a root, its lamina dura running into the white border, and the closed book ----------
 const HR=215,HTIP=-HR+20,HC=.0135,LX=20,LY=80;
 const mkFilm=()=>{const g=S.group({x:540,y:975}),p={},W=960,H=694,x0=-W/2+16,y0=-H/2+16,x1=-x0,y1=-y0;
  const nb=(x,tip,w,c)=>{const s=G.tf(rootShape(tip,y0-10,w,.016,.09),{x}),s2=G.tf(rootShape(tip,y0-10,w,.016,.09,9),{x}),s3=G.tf(rootShape(tip,y0-10,w,.016,.09,16),{x});c.fillStyle='rgba(214,226,244,.62)';tr(c,s3);c.fill();c.fillStyle='#1b2742';tr(c,s2);c.fill();const q=c.createLinearGradient(x-w,0,x+w,0);q.addColorStop(0,'#a9b8ce');q.addColorStop(.5,'#8d9fbb');q.addColorStop(1,'#7488a8');c.fillStyle=q;tr(c,s);c.fill();c.fillStyle='rgba(38,52,82,.75)';tr(c,G.tf(canalShape(tip-6,y0-10,3,11),{x}));c.fill()};
  p.plate=S.paper(G.rrect(x0-4,y0-4,W-24,H-24,20),{color:FILM,to:FILM2,lift:0,thick:0,rim:0,shadow:0,rough:0,seed:51,paint:c=>{film(x0,y0,x1,y1,8,1.15)(c);nb(-392,-20,66,c);nb(428,-60,60,c);
    const t2=LY+HTIP;c.fillStyle='rgba(226,235,248,.86)';tr(c,G.tf(rootShape(t2,y0-10,82,HC,.1,19),{x:LX}));c.fill();c.fillStyle='#152039';tr(c,G.tf(rootShape(t2,y0-10,82,HC,.1,10),{x:LX}));c.fill()}});
  p.les=S.group({x:LX,y:LY});
  p.page=S.paper(G.ellipse(0,0,HR-10),{color:'#ee6765',to:'#b93840',lift:0,thick:0,rim:0,shadow:0,rough:0,seed:52,paint:c=>{tissue(HR-10,31)(c);inner(c,HR-14,HR,.5)}});
  p.rim=S.paper(G.add(G.blob(0,0,HR+5,HR+5,{seed:4,amp:.012}),G.ellipse(0,0,HR-19)),{color:'#f3f0e6',to:'#d3d9e2',lift:5,thick:4,rough:1,seed:53});
  const tip=LY+HTIP;p.root=S.paper(G.tf(rootShape(tip,y0-10,82,HC,.1),{x:LX}),{color:ROOT,to:ROOT2,lift:5,thick:3,rough:.7,seed:54,paint:c=>{const q=c.createLinearGradient(LX-90,0,LX+90,0);q.addColorStop(0,'rgba(255,255,255,.25)');q.addColorStop(.5,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(40,58,96,.35)');c.fillStyle=q;c.fillRect(LX-140,y0-20,280,500)}});
  p.canal=S.paper(G.tf(canalShape(tip-7,y0-10,6,19),{x:LX}),{color:'#2b3957',to:'#1a2541',lift:0,thick:0,rim:0,shadow:0,rough:.4,seed:55});
  p.gp=S.paper(G.tf(canalShape(tip-12,y0-10,5,16),{x:LX}),{color:'orange',to:mix('orange','rust',.3),lift:2,thick:1,rim:.6,rough:.4,seed:56,dir:'up'}).set(-9,{wipe:0});
  p.frame=S.paper(G.add(G.rrect(-W/2,-H/2,W,H,34),G.rrect(x0,y0,x1-x0,y1-y0,22)),{color:'#e9eef6',to:'#b9c7dc',lift:20,thick:5,rough:.5,seed:57});
  p.lid=lid(HR-16);p.dark=S.paper(G.ellipse(0,0,HR-8),{color:NIGHT,lift:0,thick:0,rim:0,shadow:0,rough:0});p.page.show(1e9);p.les.add(p.dark,p.page,p.rim);p.L2=S.group({x:LX,y:LY});p.L2.add(p.lid);
  g.add(p.plate,p.les,p.root,p.canal,p.gp,p.frame,p.L2);g.parts=p;return g};

 // =================== b1  the lid opens on solid tissue ===================
 const F1=mkFilm(),f1=F1.parts;F1.from(-.7,{y:'+=120',rot:-3,s:.95},1.15,'soft').sway({rot:.35,y:3,period:6});
 {const a=at('b1','white')-.1,b=at('b1',"doesn't")+.05;f1.les.add(S.dyn((c,t)=>{const u=(t-a)/(b-a);if(u<=0||u>=1.12)return;const f=clamp(u/.12)*clamp((1.12-u)/.16),q0=rad(-62+400*Math.min(E.sine(clamp(u)),1));c.globalCompositeOperation='screen';c.lineCap='butt';
   for(let i=0;i<46;i++){const q=q0-i*.05,k=(1-i/46)**1.6*f;c.strokeStyle=`rgba(255,250,225,${.95*k})`;c.lineWidth=26;c.beginPath();c.arc(0,0,HR-7,q-.052,q);c.stroke()}
   const X=(HR-7)*Math.cos(q0),Y=(HR-7)*Math.sin(q0),g=c.createRadialGradient(X,Y,0,X,Y,130);g.addColorStop(0,`rgba(255,246,214,${f})`);g.addColorStop(.22,`rgba(255,224,140,${.72*f})`);g.addColorStop(.5,`rgba(255,196,90,${.26*f})`);g.addColorStop(1,'rgba(255,190,80,0)');c.fillStyle=g;c.fillRect(X-130,Y-130,260,260);c.globalCompositeOperation='source-over'}));f1.rim.to(a,{s:1.03},.25,'out').to(b-.1,{s:1},.4,'spring');S.sfx(a,'slide',.5)}
 {const t=at('b1',"doesn't")-.06;f1.page.show(t+.03);f1.lid.to(t,{m:.37},.55,'out').to(t,{lift:58},.5,'out').to(t+.6,{m:.615},.75,'back').to(t+.6,{lift:22},.7,'io');S.sfx(t,'flip',.9)}
 S.callout('Not a cyst',{x:858,y:1236,tx:690,ty:1110,r:20,t0:at('b1','make')+.25,t1:at('b2','put')-.3,size:44});
 S.cam.set(-9,{s:1,x:0,y:0});

 // =================== b2  ten bordered lesions, three rings ===================
 const MR=66,CX=i=>148+(i%5)*196,CY=i=>738+Math.floor(i/5)*226,RINGS=[1,4,7];
 const mini=[0,1].map(v=>ghost(G.rrect(-92,-107,184,214,16),{color:'#e4eaf3',to:'#b6c4da',lift:12,thick:4,rough:.5,seed:60+v,paint:c=>{c.save();c.beginPath();c.roundRect(-85,-100,170,200,11);c.clip();const g=c.createLinearGradient(0,-100,60,100);g.addColorStop(0,FILM);g.addColorStop(1,FILM2);c.fillStyle=g;c.fillRect(-95,-110,190,220);film(-85,-100,85,100,14+v*3,.62)(c);
   for(const[gr,cl]of[[6,'rgba(226,235,248,.85)'],[3,'#152039'],[0,'#c3cedd']]){c.fillStyle=cl;tr(c,rootShape(-31,-112,25,.045,.1,gr));c.fill()}c.fillStyle='#2b3957';tr(c,canalShape(-34,-112,2,5));c.fill();c.restore()}}));
 const pageRim={rim:'#fbf6e8',rw:MR*.115},pg={solid:[3,4].map(s=>discSp('solid',MR,{...pageRim,seed:s})),cyst:[discSp('cyst',MR,{...pageRim,seed:9})]},miniLid=lid(MR*.885,{thick:3});S.nodes=S.nodes.filter(n=>n!==miniLid);
 const ten=at('b2','ten'),put=at('b2','put');
 f1.lid.to(put-.42,{m:0,lift:3},.36,'in');S.sfx(put-.1,'tap',.8);
 F1.to(put-.04,{x:CX(0),y:CY(0),s:.21,rot:-6},.5,'io').exit(put+.44,{a:0},.06);S.sfx(put,'whoosh',.6);
 const swT=at('b2','under')-.12,swD=Math.max(1.5,at('b2','microscope')-swT+1.05),sx0=-270,sx1=1370;
 const cards=[...Array(10)].map((_,i)=>{const g=S.group({x:CX(i),y:CY(i),z:i*.1}),cy=RINGS.includes(i),page=inst(cy?pg.cyst[0]:pg.solid[i%2],{y:28,lift:2,rot:i*47}),L=inst(miniLid,{y:28,lift:2,seed:12});g.add(inst(mini[i%2]),page,L);g.lid=L;g.cy=cy;
  if(!i)g.show(put+.42);else g.from(ten-.18+i*.06,{x:CX(0),y:CY(0),rot:-14+i*3},.5,'soft').sfx(ten-.18+i*.06,'tap',.25);
  const to=swT+(CX(i)-sx0)/(sx1-sx0)*swD+.02;L.to(to,{m:.57},.42,'back').to(to,{lift:14},.3,'out');if(i<5)S.sfx(to,'flip',.4);g.sway({rot:.5,period:4+i%3,phase:i*.13});return g});
 // the lens that stands for the microscope
 const lens=(r,o={})=>{const g=S.group({z:80,...o}),tint=S.dyn(c=>{const q=c.createRadialGradient(-r*.3,-r*.4,r*.1,0,0,r);q.addColorStop(0,'rgba(235,245,255,.26)');q.addColorStop(.7,'rgba(190,215,250,.10)');q.addColorStop(1,'rgba(160,190,235,.22)');c.fillStyle=q;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=r*.045;c.lineCap='round';c.beginPath();c.arc(0,0,r*.84,rad(198),rad(246));c.stroke();c.beginPath();c.arc(0,0,r*.84,rad(254),rad(262));c.stroke()}),w=r*.15;
  const h=S.group({rot:-61});h.add(S.paper(G.rrect(-r*.1,r+w*.6,r*.2,r*.34,8),{color:'#8f5c22',lift:16,thick:4}),S.paper(G.rrect(-r*.155,r*1.36,r*.31,r*1.05,r*.13),{color:'#2a54a0',to:'#173266',lift:24,thick:7}));
  g.ring=S.paper(G.add(G.ellipse(0,0,r+w),G.ellipse(0,0,r)),{color:'#e8edf4',to:'#9fb0c8',lift:28,thick:7});g.tint=tint;g.add(h,tint,g.ring);return g};
 const L2=lens(212,{x:sx0,y:851}).show(swT-.1);L2.to(swT,{x:sx1},swD,'lin').to(swT,{rot:6},swD,'sine');L2.hide(swT+swD+.05);S.sfx(swT,'whoosh',.6);
 {const t=at('b2','three')-.08;cards.forEach((g,i)=>{if(g.cy)g.to(t+RINGS.indexOf(i)*.09,{s:1.13,z:40},.4,'back').sfx(t+RINGS.indexOf(i)*.09,'pop',.6);else{for(const k of g.kids)k.to(t,{shade:.42},.35,'out');g.to(t,{s:.95},.35,'out')}});
  S.text('3 of 10',{x:288,y:1196,size:138,color:'yellow',z:20}).from(t,{y:'+=60',a:0},.4,'back').exit(B.b3.t0-.18,{a:0,y:'+=50'},.2);
  S.text('bordered lesions\nwere cysts',{x:570,y:1200,size:50,color:'enamel',align:'left',lh:1.12,z:20}).from(t+.18,{x:'+=40',a:0},.4,'soft').exit(B.b3.t0-.18,{a:0,y:'+=50'},.2)}

 // =================== b3  bigger is not proof ===================
 const b3=B.b3.t0,most=at('b3','most'),big=at('b3','larger');
 cards.forEach((g,i)=>{if(i===7){g.lid.to(b3-.3,{m:0},.24,'in');g.to(b3-.3,{s:1},.2);g.exit(b3+.02,{a:0,s:.8},.2)}else g.exit(b3-.28+(i%5)*.03,{y:'+=900',rot:(i%2?1:-1)*(20+i*4)},.5,'in')});
 {const R=240,X0=250,CM=360,TOP=1172;
  const ruler=S.paper(G.rrect(-26,0,960,124,10),{x:X0,y:TOP,px:0,py:0,color:'cream',to:'tan',lift:16,thick:5,z:-10,paint:c=>{c.fillStyle='#14213f';for(let i=0;i<=26;i++){const q=i%10===0,h=q?52:i%5===0?38:24;c.fillRect(i*CM/10-(q?3:1.5),0,q?6:3,h)}c.font=font(48,700);c.textAlign='center';c.textBaseline='alphabetic';for(const n of[0,1,2])c.fillText(n+(n===1?' cm':''),n*CM+(n?0:4),102)}}).from(b3-.12,{x:'+=900'},.5,'out').exit(most-.05,{y:'+=420'},.4,'in');S.sfx(b3-.1,'slide',.6);
  const solo=S.group({x:0,y:0,z:0}),face=inst(discSp('closed',R,{rw:9,lift:16,thick:6}),{x:X0+R,y:TOP-R-4,px:-R,py:R}),gs=S.dyn((c,t)=>{const u=t-big;if(u<0)return;const a=clamp(u/.25)*(.55+.3*Math.sin(u*17))*clamp((most-.02-t)/.15);c.globalAlpha*=clamp(a);c.strokeStyle='#f4c14e';c.lineWidth=20;c.setLineDash([40,26]);c.lineDashOffset=-u*40;c.beginPath();c.arc(0,0,R*.6,0,7);c.stroke();c.setLineDash([])},{x:X0+R,y:TOP-R-4,px:-R,py:R});
  solo.add(face,gs);solo.show(b3-.06);for(const q of[face,gs]){q.set(-9,{s:.42});q.to(big-.12,{s:1},.75,'back')}
  solo.from(b3-.06,{x:540-(X0+R*.42),y:966-(TOP-R*.42-4)+26,s:.68},.42,'io');solo.t0=b3-.06;S.sfx(big-.1,'whoosh',.5);
  const line=S.dyn((c,t)=>{const p=E.out(clamp((t-b3-.25)/.35))*clamp((most-t)/.15);if(p<=0)return;c.strokeStyle='rgba(246,239,221,.95)';c.lineWidth=5;c.setLineDash([16,13]);c.beginPath();c.moveTo(0,0);c.lineTo(0,-(TOP-702)*p);c.stroke();c.setLineDash([])},{x:X0+CM,y:TOP,z:12}).show(b3+.25);
  S.tag('1 cm',{x:X0+CM,y:664,size:46,color:'cream',z:14}).from(b3+.35,{s:.4,a:0},.3,'back').exit(most-.1,{a:0},.15);
  solo.exit(most-.02,{s:1.12,a:0},.16,'out')}
 const DR=39,sp={closed:discSp('closed',DR),solid:discSp('solid',DR,{seed:3}),solid2:discSp('solid',DR,{seed:6}),cyst:discSp('cyst',DR,{seed:9})};
 const flipAB=(a,b,t,d=.15)=>{a.to(t,{flip:90},d,'in');a.t1=t+d;b.set(-9,{flip:-90});b.show(t+d);b.to(t+d,{flip:0},d*1.7,'back')};
 const P3=i=>[540+(i%11-5)*86,[694,804,948][Math.floor(i/11)]];
 const plate3=S.paper(G.rrect(-492,-201,984,402,26),{x:540,y:826,px:0,py:0,color:FILM,to:FILM2,z:-30,lift:20,thick:5,rough:.5,paint:c=>{film(-492,-201,492,201,21,1)(c);c.strokeStyle='rgba(230,238,250,.75)';c.lineWidth=5;c.beginPath();c.roundRect(-484,-193,968,386,20);c.stroke()}}).from(most-.08,{s:.3,a:0},.45,'back');S.sfx(most-.05,'pop',.9);
 const r3=rng(3),wave0=at('b3','surgical')-.05,wave1=at('b3','granulomas')+.2,D3=[...Array(33)].map((_,i)=>{const[x,y]=P3(i),a=inst(sp.closed,{x,y,z:2}),b=inst(i>=22?sp.cyst:i%2?sp.solid:sp.solid2,{x,y,z:2,rot:i*61});a.from(most-.02+r3()*.12,{x:530,y:930,s:2.2},.55,'soft');
  const row=Math.floor(i/11),t=lerp(wave0,wave1,(row*11+i%11)/33);flipAB(a,b,t,.12);if(i%11===0)S.sfx(t,'flip',.5);return b});
 S.text('33 lesions of 1 cm or more',{x:540,y:1130,size:60,color:'enamel',z:20}).from(at('b3','lesions')-.1,{y:'+=40',a:0},.4,'soft').exit(at('b3','granulomas')-.2,{a:0,y:'+=30'},.16);
 {const t=at('b3','granulomas')-.06,u=B.b4.t0-.2;S.text('22 of 33',{x:328,y:1168,size:138,color:'#ff7f80',z:20}).from(t,{y:'+=60',a:0},.4,'back').exit(u,{a:0,y:'+=50'},.2);S.sfx(t,'thud',.5);
  S.text('lesions 1 cm or\nmore: granulomas',{x:628,y:1170,size:48,color:'enamel',align:'left',lh:1.12,z:20}).from(t+.15,{x:'+=40',a:0},.4,'soft').exit(u,{a:0,y:'+=50'},.2)}

 // =================== b4  CBCT and a one-word stamp score the same ===================
 const b4=B.b4.t0,LXc=285,RXc=795,cell=i=>[(i%5-2)*68,(Math.floor(i/5)-3)*70],Y4=868,isCyst=i=>i>=12,F35=[...Array(35)].map((_,i)=>i).sort((a,b)=>Math.floor(b/5)-Math.floor(a/5)||a%5-b%5);
 // bottom 23: four full rows plus three at the left of the next row up
 const RANK={};F35.forEach((k,j)=>RANK[k]=j);const hit=k=>RANK[k]<23,row5=Y4+cell(10)[1]-35;
 const plate4=ghost(G.rrect(-190,-264,380,528,24),{color:FILM,to:FILM2,lift:20,thick:5,rough:.5,paint:c=>{film(-190,-264,190,264,33,.9)(c);c.strokeStyle='rgba(230,238,250,.75)';c.lineWidth=5;c.beginPath();c.roundRect(-182,-256,364,512,18);c.stroke()}});
 plate3.to(b4+.1,{x:LXc,y:Y4,sx:.386,sy:1.31},.55,'io');plate3.exit(b4+.62,{a:0},.12);
 const PL=inst(plate4,{x:LXc,y:Y4,z:-30}).show(b4+.6);
 const mostly=at('b4','mostly'),s4=30/DR,D4=[...Array(35)].map((_,k)=>{const[cx,cy]=cell(k),x=LXc+cx,y=Y4+cy,from=k<33?P3(k):[540,1500],a=inst(sp.closed,{x:from[0],y:from[1],z:2}),t0=b4-.1+(k%11)*.012;
  if(k<33){flipAB(D3[k],a,t0,.09);a.to(b4+.16+(k%11)*.018,{x,y,s:s4},.5,'io')}else{a.set(-9,{s:s4,x,y});a.from(b4+.7+(k-33)*.08,{s:0},.3,'back')}
  const b=inst(hit(k)?sp.cyst:k%2?sp.solid:sp.solid2,{x,y,z:2,s:s4,rot:k*61});flipAB(a,b,mostly-.16+(34-RANK[k])/35*.55,.12);return b});
 S.sfx(b4+.15,'whoosh',.5);S.sfx(mostly-.1,'flip',.7);
 const cb=at('b4','CBCT'),all=at('b4','all'),calling=at('b4','Calling'),slots=S.paper(G.rrect(-190,-264,380,528,24),{x:RXc,y:Y4,px:0,py:-264,z:-28,color:'#1d2942',to:'#182238',lift:20,thick:5,rough:.5,paint:c=>{c.strokeStyle='rgba(230,238,250,.4)';c.lineWidth=5;c.beginPath();c.roundRect(-182,-256,364,512,18);c.stroke();for(let k=0;k<35;k++){const[x,y]=cell(k);c.fillStyle='#0c1322';c.beginPath();c.arc(x,y,28,0,7);c.fill();c.strokeStyle='rgba(160,180,215,.55)';c.lineWidth=3;c.stroke()}}}).from(b4+.55,{x:'+=620'},.5,'soft');S.sfx(b4+.6,'slide',.5);
 S.text('Histology',{x:LXc,y:1200,size:62,color:'enamel',z:20}).from(mostly-.1,{y:'+=40',a:0},.35,'soft').exit(calling-.12,{a:0,y:'+=30'},.2);
 const okSp=ghost(G.ellipse(0,0,29),{color:'#fbf4e2',to:'#e6dcc2',lift:7,thick:3,rough:.5,paint:c=>{c.fillStyle='#1b3266';tr(c,G.tf(G.svg(D.check),{s:.15}));c.fill()}});
 // scanner hoop: back half behind the plate, front half before it
 const band=(a0,a1,h)=>{const p=[],q=[],n=44;for(let i=0;i<=n;i++){const a=rad(lerp(a0,a1,i/n));p.push([252*Math.cos(a),62*Math.sin(a)-h/2]);q.unshift([252*Math.cos(a),62*Math.sin(a)+h/2])}return[[...p,...q]]};
 const hb=S.paper(band(180,360,56),{x:RXc,y:1190,z:-60,order:-40,px:0,py:0,color:'#1b3266',to:'#142449',lift:10,thick:3}),hf=S.paper(band(0,180,60),{x:RXc,y:1190,z:30,px:0,py:0,color:'#5b8fdc',to:'#2a54a0',lift:22,thick:6,paint:c=>{c.fillStyle='#fffdf6';c.font=font(40,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText('CBCT',0,77);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;for(const h of[-22,22]){c.beginPath();for(let i=0;i<=44;i++){const a=rad(i/44*180);c[i?'lineTo':'moveTo'](252*Math.cos(a),62*Math.sin(a)+h)}c.stroke()}}});
 const ht=cb-.02,hd=Math.max(1.1,at('b4','right')-cb+.1),hy0=1170,hy1=628;for(const q of[hb,hf]){q.from(cb-.3,{y:'+=260',a:0},.3,'out');q.to(ht,{y:hy1},hd,'sine').exit(ht+hd+.02,{a:0,y:'-=20'},.2,'out')}S.sfx(ht,'slide',.5);
 F35.slice(0,23).forEach((k,j)=>{const[cx,cy]=cell(k),y=Y4+cy,u=clamp((hy0-y-50)/(hy0-hy1),.02,1),t=ht+Math.acos(1-2*u)/Math.PI*hd+(k%5)*.02;inst(okSp,{x:RXc+cx,y,z:4}).from(t,{s:0,rot:-50},.28,'back').exit(B.b5.t0-.22+(k%5)*.02,{y:'+=700',a:0},.3,'in');if(j%5===0)S.sfx(t,'tick',.5)});
 const num=(x,t,c)=>S.text('23 of 35',{x,y:1206,size:96,color:c,z:20}).from(t,{y:'+=50',a:0},.35,'back').exit(B.b5.t0-.22,{a:0,y:'+=40'},.2);
 num(RXc,at('b4','23')-.08,'enamel');S.text('CBCT was right',{x:RXc,y:1289,size:44,color:'enamel',z:20}).from(at('b4','right')-.1,{y:'+=30',a:0},.3,'soft').exit(B.b5.t0-.22,{a:0,y:'+=40'},.2);
 // the stamp
 {const g=S.group({x:LXc,y:Y4+126,z:60});g.add(S.paper(G.rrect(-34,-196,68,100,18),{color:'#1b3266',lift:16,thick:5}),S.paper(G.ellipse(0,-214,78,56),{color:'#3f73c4',to:'#2a54a0',lift:22,thick:7}),S.paper(G.rrect(-176,-124,352,64,16),{color:'#2a54a0',to:'#1b3266',lift:20,thick:6}),S.paper(G.rrect(-196,-70,392,190,18),{color:'cream',to:'tan',lift:24,thick:8,paint:c=>{c.fillStyle='#14213f';c.font=font(118,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText('CYST',0,66);c.strokeStyle='#14213f';c.lineWidth=5;c.beginPath();c.roundRect(-180,-54,360,158,10);c.stroke()}}));
  g.from(calling-.1,{x:'-=640',y:'-=60',rot:-16,s:1.12},Math.max(.3,all-calling-.02),'out').to(all-.1,{y:'-=50',rot:-3},.1,'out').to(all,{y:Y4+126,rot:0,s:1},.09,'in').to(all+.36,{y:'-=26',s:1.07,rot:-7},.16,'out').exit(all+.5,{x:'-=700',rot:-24},.36,'in');S.sfx(all+.07,'thud',1);
  for(const q of[PL,...D4])q.to(all+.09,{y:'+=9'},.05,'out').to(all+.14,{y:'-=9'},.3,'spring')}
 {const chk=ghost(G.tf(G.svg(D.check),{s:.155}),{color:'#fffdf6',lift:3,thick:2,rough:.3}),n=[];F35.slice(0,23).forEach((k,j)=>{const[cx,cy]=cell(k);n.push(inst(chk,{x:LXc+cx,y:Y4+cy+1,z:6}).from(all+.5+j*.018,{s:0},.25,'back').exit(B.b5.t0-.22,{a:0},.12))});
  num(LXc,at('b4',"would've")-.05,'yellow');S.text('Call them all cysts',{x:LXc,y:1289,size:44,color:'enamel',z:20}).from(at('b4',"would've")+.05,{y:'+=30',a:0},.3,'soft').exit(B.b5.t0-.22,{a:0,y:'+=40'},.2)}
 {const t=at('b4','tied')-.1;S.paper(G.rrect(-440,-7,880,14,6),{x:540,y:row5,px:-440,py:0,color:'#fffdf6',z:30,lift:10,thick:3,rough:.2,dir:'right'}).from(t-.08,{wipe:0},.35,'out').exit(B.b5.t0-.22,{a:0},.15);
  const e=S.group({x:540,y:Y4+80,z:32});e.add(S.paper(G.ellipse(0,0,54),{color:'#fffdf6',to:'tan',lift:16,thick:5}),S.paper(G.add(G.rrect(-26,-19,52,13,3),G.rrect(-26,6,52,13,3)),{color:'#14213f',lift:1,thick:0,rim:0}));e.from(t,{s:0,rot:-90},.4,'back').exit(B.b5.t0-.22,{a:0,s:.5},.15);S.sfx(t,'tap',.9)}
 D4.forEach((q,k)=>q.exit(B.b5.t0-.24+(k%5)*.015,{y:'+=800'},.36,'in'));PL.exit(B.b5.t0-.24,{y:'+=800',rot:-8},.4,'in');slots.exit(B.b5.t0-.2,{y:'+=800',rot:8},.4,'in');

 // =================== b5, b6  the two kinds of cyst ===================
 const b5=B.b5.t0,CR=186,CTIP=-94,CC=.02,CLY=84,CTOP=-334;
 const ringShape=(r,th,g0,g1)=>{const o=[],q=[],n=120;for(let i=0;i<=n;i++){const a=rad(lerp(g0,g1,i/n));const s=r+th/2+3.5*Math.sin(a*17)+2*Math.sin(a*7+1),u=r-th/2+2.6*Math.sin(a*11+2);o.push([s*Math.cos(a),s*Math.sin(a)]);q.unshift([u*Math.cos(a),u*Math.sin(a)])}return[[...o,...q]]};
 const lining=(r,th,g0,g1)=>c=>{const n=Math.round((g1-g0)/5);for(let i=0;i<=n;i++)for(const[k,sz]of[[.26,3.6],[-.05,3.1],[-.3,2.6]]){const a=rad(lerp(g0,g1,(i+(k<0?.5:0))/n)),q=r+th*k;c.fillStyle='rgba(150,84,16,.62)';c.beginPath();c.ellipse(q*Math.cos(a),q*Math.sin(a),sz*1.15,sz*.8,a,0,7);c.fill()}};
 const mkCard=(kind,x)=>{const g=S.group({x,y:972}),p={},pocket=kind==='pocket',cr=pocket?104:88,cy=pocket?22:52,th=27,ga=pocket?21:20;
  p.block=S.paper(G.rrect(-230,CTOP,460,668,30),{color:'#ecd09a',to:'#cda063',lift:24,thick:7,rough:1,seed:pocket?71:72,px:0,py:0,paint:c=>{spongy(330,-230,230,CTOP,334,pocket?5:6,11)(c);c.strokeStyle='#f8e8c4';c.lineWidth=16;c.beginPath();c.roundRect(-222,CTOP+8,444,652,24);c.stroke();
    c.fillStyle='#f7e6bf';tr(c,G.ellipse(0,CLY,CR+17));c.fill();tr(c,rootShape(CLY+CTIP,CTOP-10,76,CC,.06,17));c.fill();c.fillStyle='#4b2a1f';tr(c,G.ellipse(0,CLY,CR+6));c.fill();tr(c,rootShape(CLY+CTIP,CTOP-10,76,CC,.06,8));c.fill()}});
  const L=S.group({y:CLY});p.floor=S.paper(G.ellipse(0,cy,cr+4),{color:'#3a1519',to:'#1c090c',lift:0,thick:0,rim:0,shadow:0,rough:0,paint:c=>{const q=c.createRadialGradient(0,cy,0,0,cy,cr);q.addColorStop(0,'rgba(120,40,44,.45)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(-200,-200,400,400);const r=rng(4);c.strokeStyle='rgba(240,200,180,.28)';c.lineCap='round';for(let i=0;i<11;i++){const a=r()*TAU,d=cr*(.25+r()*.55),b=r()*3,l=9+r()*14;c.lineWidth=2.5+r()*2;c.beginPath();c.moveTo(d*Math.cos(a),cy+d*Math.sin(a)*.8);c.lineTo(d*Math.cos(a)+l*Math.cos(b),cy+d*Math.sin(a)*.8+l*Math.sin(b));c.stroke()}}});
  const g0=-90+ga,g1=270-ga,RO={color:'#ffd469',to:'#e0a02a',lift:7,thick:4,rough:.8};p.ring=S.group({y:cy});p.ring.add(S.paper(ringShape(cr-4,th,g0,g1),{...RO,seed:75,px:0,py:0,paint:lining(cr-4,th,g0,g1)}));if(!pocket){p.gap=S.paper(ringShape(cr-4,th,-90-ga-1.5,-90+ga+1.5),{...RO,seed:76,paint:lining(cr-4,th,-90-ga,-90+ga)});p.ring.add(p.gap)}
  p.red=S.paper(G.add(G.blob(0,0,CR,CR,{seed:pocket?6:9,amp:.022}),G.ellipse(0,cy,cr+7)),{color:'#ee6765',to:'#b93840',lift:6,thick:4,rough:1.2,seed:pocket?73:74,paint:tissue(CR,pocket?41:44)});
  L.add(p.floor,p.ring,p.red);
  p.root=S.paper(rootShape(CLY+CTIP,CTOP+2,76,CC,.06),{color:'#f1d9a6',to:'#d9b071',lift:9,thick:4,rough:.9,seed:77,paint:c=>{for(const i of[-1,1]){for(let y=CTOP-30;y<CLY+CTIP-6;y+=8){c.strokeStyle=`rgba(150,104,48,${.1+.07*Math.sin(y*.9)})`;c.lineWidth=1.8;c.beginPath();c.moveTo(i*14,y+20);c.bezierCurveTo(i*36,y+20,i*50,y,i*96,y+2);c.stroke()}}{const q=c.createLinearGradient(-90,0,90,0);q.addColorStop(0,'rgba(120,76,30,.35)');q.addColorStop(.2,'rgba(120,76,30,0)');q.addColorStop(.8,'rgba(120,76,30,0)');q.addColorStop(1,'rgba(120,76,30,.42)');c.fillStyle=q;c.fillRect(-120,CTOP-10,240,400)}}});
  p.canal=S.paper(canalShape(CLY+CTIP+(pocket?3:-13),CTOP+2,pocket?17:13,27),{color:'#4b2a1f',to:pocket?'#24100f':'#331a14',lift:0,thick:0,rim:0,shadow:0,rough:.6,seed:78});
  p.fx=S.group();p.lid=lid(CR+3,{tip:CTIP,cc:CC});p.L2=S.group({y:CLY});p.L2.add(p.lid);
  p.name=S.tag(pocket?'Pocket cyst':'True cyst',{y:296,size:42,color:'night',lift:12,z:0});
  g.add(p.block,L,p.root,p.canal,p.fx,p.L2,p.name);g.parts=p;g.cy=CLY+cy;return g};
 const PC=mkCard('pocket',290),TC=mkCard('true',790),pc=PC.parts,tc=TC.parts;
 PC.from(b5-.06,{y:'+=1100',rot:-7},.62,'soft').sfx(b5-.05,'whoosh',.6);TC.from(b5+.06,{y:'+=1100',rot:7},.66,'soft');
 pc.name.from(at('b5','cysts')+.05,{s:.5,a:0},.3,'back');
 const offLid=(q,t)=>{q.lid.to(t,{m:.6},.42,'out').to(t,{lift:26},.3,'out');q.L2.exit(t+.42,{y:'+=1200',x:'-=120',rot:-40},.55,'in');S.sfx(t,'flip',.7)};
 const op=at('b5','open'),rev=at('b5','1998'),sealed=at('b5','sealed');
 offLid(pc,op-.5);offLid(tc,rev-.1);tc.name.from(rev+.25,{s:.5,a:0},.3,'back');
 // the open passage: a pale ribbon runs from the canal into the hollow, or stops at the root tip
 const ribbon=(q,pts,head,t,d,stop)=>{const w=15,rb=S.paper(G.strip(pts,w),{color:'#dcecff',to:'#8fb3e6',lift:5,thick:2,rough:.3,along:pts,alongW:60,shadow:1}),pl=pts.length>2?G.smooth(pts,false)[0]:pts,L=[0];for(let i=1;i<pl.length;i++)L.push(L[i-1]+Math.hypot(pl[i][0]-pl[i-1][0],pl[i][1]-pl[i-1][1]));
  rb.from(t,{reveal:0},d,'io');const h=S.paper(stop?G.rrect(-19,-7,38,13,4):'M-24 -14 L24 -14 L0 24Z',{color:'#dcecff',to:'#a9c8f2',lift:7,thick:2,px:0,py:0}),n=24,T=L[L.length-1];h.show(t);
  const pos=u=>{const D0=T*u;let i=1;while(i<pl.length-1&&L[i]<D0)i++;const k=clamp((D0-L[i-1])/((L[i]-L[i-1])||1));return[lerp(pl[i-1][0],pl[i][0],k),lerp(pl[i-1][1],pl[i][1],k),Math.atan2(pl[i][1]-pl[i-1][1],pl[i][0]-pl[i-1][0])*180/Math.PI-90]};
  const h0=pos(0);h.set(-9,{x:h0[0],y:h0[1],rot:h0[2]});let pr=h0[2];for(let i=1;i<=n;i++){let[x,y,r]=pos(E.io(i/n));while(r-pr>180)r-=360;while(r-pr<-180)r+=360;pr=r;h.to(t+d*(i-1)/n,{x,y,rot:r},d/n,'lin')}q.fx.add(rb,h);return[rb,h]};
 const yc=PC.cy,a1=ribbon(pc,[[0,CTOP+30],[0,-60],[0,yc-72],[34,yc-20],[24,yc+38],[-30,yc+40],[-46,yc-4]],1,op-.02,1.15);S.sfx(op,'slide',.6);
 const a2=ribbon(tc,[[0,CTOP+30],[0,CLY+CTIP-22]],0,at('b5','argued')-.25,.6,true);
 tc.gap.set(-9,{a:0,y:-150}).to(sealed-.3,{a:1},.08).to(sealed-.24,{y:0},.26,'in').to(sealed+.02,{s:1.12},.09,'out').to(sealed+.11,{s:1},.35,'spring');tc.gap.t0=sealed-.3;S.sfx(sealed,'tap',1);
 tc.ring.to(sealed+.02,{s:1.07},.12,'out').to(sealed+.14,{s:1},.4,'spring');for(const q of a2)q.to(sealed,{y:'-=26'},.1,'out').to(sealed+.1,{y:'+=26'},.35,'bounce');
 TC.to(sealed,{rot:1.2},.12,'out').to(sealed+.12,{rot:0},.5,'spring');
 {const a=at('b5','less')-.1,d=1.05,cr=84;tc.ring.add(S.dyn((c,t)=>{const u=(t-a)/d;if(u<=0||u>=1.15)return;const f=clamp(u/.12)*clamp((1.15-u)/.16),q0=rad(-90+380*E.sine(clamp(u)));c.globalCompositeOperation='screen';for(let i=0;i<34;i++){const q=q0-i*.06,k=(1-i/34)**1.5*f;c.strokeStyle=`rgba(255,235,170,${.85*k})`;c.lineWidth=26;c.beginPath();c.arc(0,0,cr,q-.062,q);c.stroke()}c.globalCompositeOperation='source-over'}));S.sfx(a,'slide',.4);
  const k=at('b5','heal')-.1;for(const q of a2)for(const e of[0,.32])q.to(k+e,{y:'-=22'},.12,'out').to(k+e+.12,{y:'+=22'},.18,'in');S.sfx(k+.28,'tick',.6);S.sfx(k+.6,'tick',.6)}
 // scalpel, tip at 0,0 pointing left
 const scalpel=(o={})=>{const g=S.group({z:60,...o});g.add(S.paper('M196 -30 L640 -24 C668 -22 668 26 640 28 L196 30Z',{color:'#c9d3de',to:'#7f93b0',lift:24,thick:7,paint:c=>{c.fillStyle='rgba(30,46,80,.4)';for(let i=0;i<9;i++)c.fillRect(262+i*17,-24,7,52);c.fillStyle='#2a54a0';c.fillRect(440,-40,26,90)}}),S.paper('M0 4 C44 -20 96 -34 150 -35 L214 -22 L214 20 L150 22 C96 34 40 26 0 4Z',{color:'#f7fafd',to:'#a9bad0',lift:20,thick:4,paint:c=>{c.strokeStyle='rgba(60,84,126,.45)';c.lineWidth=4;c.beginPath();c.moveTo(150,-35);c.lineTo(150,22);c.stroke();c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=6;c.beginPath();c.moveTo(8,8);c.bezierCurveTo(44,26,96,32,150,20);c.stroke()}}));return g};
 const surg=at('b5','surgery'),SC=scalpel({x:914,y:1072,rot:14}).from(surg-.34,{x:'+=520',y:'+=130'},.55,'back');S.sfx(surg-.3,'slide',.8);
 // b6: same two pictures, hung from one beam
 const b6=B.b6.t0,bac=at('b6','bacteria'),both=at('b6','both'),nosig=at('b6','no'),heal=at('b6','healing');
 for(const q of[...a1,...a2])q.exit(b6+.1,{a:0},.25);SC.to(b6-.05,{x:978,y:1100},.5,'io');
 const bug=(par,x,y,r,t,i,o={})=>{const q=S.paper(i%3===1?G.rrect(-r*1.35,-r*.62,r*2.7,r*1.24,r*.6):G.blob(0,0,r,r,{seed:i+2,amp:.07}),{x,y,color:'#c6a6ff',to:'#8a63e6',lift:5,thick:3,px:0,py:0,rot:i*50});par.add(q);q.from(t,{s:0},.35,'back').sway({rot:12,x:2.5,y:4,period:2.2+i%4*.3,phase:i*.21});return q};
 [pc,tc].forEach((q,k)=>[[-6,-286,14],[8,-238,13],[-7,-192,13],[6,-146,12],[-4,-102,11],[3,-60,10]].forEach(([x,y,r],i)=>bug(q.fx,x,y,r,bac-.12+i*.07+k*.04,i+k*7)));S.sfx(bac-.08,'pop',.8);S.sfx(bac+.2,'pop',.5);
 const BY=664,beam=S.group({x:540,y:BY,z:40});beam.add(S.paper(G.rrect(-292,-15,584,30,14),{color:'#fbf4e2',to:'tan',lift:20,thick:6}),...[-1,1].map(d=>S.paper(G.ellipse(d*250,0,13),{color:'#8f5c22',lift:4,thick:2})));
 const knob=S.paper(G.ellipse(0,0,30),{x:540,y:BY,z:44,color:'#3f73c4',to:'#1b3266',lift:18,thick:5}).from(both-.2,{s:0},.35,'back');
 beam.from(both-.25,{y:'-=520'},.42,'out');S.sfx(both-.1,'thud',.6);
 const cords=S.dyn((c,t)=>{const rot=beam.get('rot',t),a=clamp((t-both-.12)/.15);if(a<=0)return;c.globalAlpha=a;c.strokeStyle='#f1e4c4';c.lineWidth=6;for(const[d,g]of[[-1,PC],[1,TC]]){const bx=540+d*250*Math.cos(rad(rot)),by=BY+d*250*Math.sin(rad(rot)),s=g.get('s',t),gx=g.get('x',t),gy=g.get('y',t)+CTOP*s+16;for(const e of[-1,1]){c.beginPath();c.moveTo(bx,by);c.lineTo(gx+e*70*s,gy);c.stroke()}}},{z:20}).show(both);
 const CS=.875,cyy=1024;for(const q of[PC,TC])q.to(both-.25,{s:CS,y:cyy},.45,'io');
 const rock=[[both+.2,5,.34],[both+.55,-4.4,.5],[both+1.05,3,.45]];rock.push([Math.max(nosig-.02,both+1.4),0,.9]);
 rock.forEach(([t,r,d],i)=>{const e=i===rock.length-1?'spring':'sine',dy=250*Math.sin(rad(r));beam.to(t,{rot:r},d,e);PC.to(t,{y:cyy-dy,rot:r*.4},d,e);TC.to(t,{y:cyy+dy,rot:r*.4},d,e)});
 S.sfx(rock[3][0]+.2,'tap',.8);
 SC.to(nosig-.1,{x:1060,y:1130},.6,'io').to(heal-.3,{x:972},.35,'out').to(heal+.05,{x:1026},.5,'io');
 {const g=S.group({x:540,y:BY,z:42}),c=S.dyn(c=>{c.strokeStyle='#f1e4c4';c.lineWidth=6;c.beginPath();c.moveTo(-84,64);c.lineTo(0,0);c.lineTo(84,64);c.stroke()});g.add(c,S.tag('Healing\nnot compared',{y:110,size:38,color:'gold',lift:22}));g.from(heal-.5,{sy:0,rot:14},.5,'back').exit(B.b7.t0-.24,{y:'-=500',a:0},.35,'in');g.to(heal,{rot:-5},.35,'sine').to(heal+.35,{rot:0},.7,'spring');S.sfx(heal-.35,'drop',.6)}
 // they leave
 const b7=B.b7.t0;PC.exit(b7-.2,{x:'-=700',rot:-14},.45,'in');TC.exit(b7-.2,{x:'+=700',rot:14},.45,'in');beam.exit(b7-.24,{y:'-=500',a:0},.35,'in');knob.exit(b7-.24,{y:'-=500',a:0},.35,'in');cords.hide(b7-.22);SC.exit(b7-.24,{x:'+=400'},.3,'in');

 // =================== b7  root canal treatment, then the cohort ===================
 const F7=mkFilm(),f7=F7.parts,p82=at('b7','82%');F7.from(b7-.08,{y:'+=800',rot:4},.6,'soft').sfx(b7-.05,'whoosh',.5);F7.sway({rot:.3,y:2,period:6});
 f7.gp.to(at('b7','root')-.1,{wipe:1},Math.max(.8,at('b7','treatment')-at('b7','root')+.25),'io');S.sfx(at('b7','root')-.1,'slide',.6);
 S.cam.to(b7+.2,{s:1.025,y:-6},1.7,'sine').to(p82-.35,{s:1,y:0},.5,'io');
 const GS=60,g7=S.group({x:361,y:962}),gc=i=>[(i%10-4.5)*GS,(Math.floor(i/10)-4.5)*GS],g7p=S.paper(G.rrect(-322,-322,644,644,26),{color:FILM,to:FILM2,lift:22,thick:6,rough:.5,px:0,py:0,paint:c=>{film(-326,-326,326,326,45,1)(c);c.strokeStyle='rgba(230,238,250,.8)';c.lineWidth=6;c.beginPath();c.roundRect(-313,-313,626,626,20);c.stroke()}});
 g7.add(g7p);const GR=26,gClosed=discSp('closed',GR,{rw:1.6,lift:3,thick:0}),gNew=ghost(G.ellipse(0,0,GR),{color:'#e9eff8',to:'#c3d0e4',lift:0,shadow:0,thick:0,rough:.4,paint:film(-GR,-GR,GR,GR,3,.35)});
 const [h0x,h0y]=gc(0);F7.to(p82-.42,{x:361+h0x-LX*.12,y:962+h0y-LY*.12,s:.12},.5,'io').exit(p82+.04,{a:0},.08);g7.from(p82-.36,{a:0,s:.92},.35,'out');S.sfx(p82-.35,'whoosh',.6);
 const gMark=ghost(G.add(G.ellipse(0,0,GR+3.5),G.ellipse(0,0,GR-1.5)),{color:'#dbe8fb',lift:0,shadow:0,thick:0,rough:0,rim:0}),mkD=Math.max(1.2,at('b7','lesions')-p82),shr0=at('b7','had')-.1,shr=at('b7','shrunk'),res=at('b7','resolved'),G7=[...Array(100)].map((_,i)=>{const[x,y]=gc(i),n=inst(gNew,{x,y}),d=inst(gClosed,{x,y});g7.add(n,d);if(i<82){const k=inst(gMark,{x,y});g7.add(k);k.from(p82+i/82*mkD,{s:1.5,a:0},.22,'out');k.to(shr0+(i<9?res-shr0-.1:(i-9)/73*(shr+.2-shr0)),{a:0},.3)}d.from(p82-.22+((i%10)+Math.floor(i/10))*.022,{s:0},.3,'back');n.show(1e9);
  if(i<9){n.t0=res-.12+i*.02;d.to(res-.1+i*.03,{s:0},.4,'in');d.hide(res+.5+i*.03)}else if(i<82){const t=shr0+(i-9)/73*(shr+.2-shr0);n.t0=t;d.to(t,{s:.63},.4,'back')}return d});
 S.sfx(shr-.12,'slide',.7);S.sfx(res-.05,'pop',.7);
 const col=[];{const X=872,ex=B.b8.t0-.2;col.push(S.counter({x:X,y:752,size:140,suffix:'%',color:'yellow',z:20,from:0}).from(p82-.1,{a:0,y:'+=40'},.3,'out').to(p82-.02,{v:82},mkD+.1,'lin'));
  col.push(S.text('smaller or gone\nat 2 years',{x:X,y:876,size:40,color:'enamel',lh:1.14,z:20}).from(at('b7','cohort')-.1,{a:0,y:'+=30'},.35,'soft'));
  const leg=(y,t,txt,k)=>{const g=S.group({x:X-132,y,z:20});if(k!=='open')g.add(inst(gNew,{s:1.35,lift:6}));if(k!=='gone')g.add(inst(gClosed,{s:k==='shr'?.85:1.35}));g.add(S.text(txt,{x:49,y:0,size:42,color:'enamel',align:'left'}));g.from(t,{x:'+=60',a:0},.35,'soft');col.push(g)};
  leg(1056,shr-.1,'73% shrank','shr');leg(1140,res-.1,'9% resolved','gone');col.forEach((q,i)=>q.exit(ex+i*.02,{x:'+=420'},.32,'in'))}

 // =================== b8  no lid opens ===================
 const b8=B.b8.t0,nob=at('b8','nobody'),knows=at('b8','knows');g7.to(b8-.16,{x:540,s:1.04},.55,'io');
 const LR=208,L8=lens(LR,{x:-300,y:950}).show(b8-.1);{const a=b8-.02,d=Math.max(1,nob-b8-.32);L8.to(a,{x:905},d,'sine').to(a+d,{x:540},.5,'io');S.sfx(a,'whoosh',.5);
  G7.forEach((d0,i)=>{const X=540+gc(i)[0]*1.04,u=clamp((X+300)/1205,.02,.99),t=a+Math.acos(1-2*u)/Math.PI*d-.05+(Math.floor(i/10)%3)*.015;d0.to(t,{x:'+=6'},.05,'out').to(t+.05,{x:'-=11'},.08,'sine').to(t+.13,{x:'+=8'},.08,'sine').to(t+.21,{x:'-=3'},.12,'out')});for(let k=0;k<4;k++)S.sfx(a+d*(.35+k*.15),'tick',.5)}
 // the shut disc under the glass
 const BR=158,bd=S.group({x:540,y:950,z:70}),bFilm=S.paper(G.ellipse(0,0,LR+4),{color:FILM,to:FILM2,lift:0,shadow:0,thick:0,rough:0,rim:0,paint:film(-LR,-LR,LR,LR,77,1.5)}),bGrp=S.group(),bBase=S.paper(G.ellipse(0,0,BR),{color:'#a9b9d2',to:'#7b8dac',lift:10,thick:4,rough:.8}),bIn=S.paper(G.ellipse(0,0,BR-9),{color:'#060a14',lift:0,shadow:0,thick:0,rim:0}),bLid=lid(BR-11,{}),q8=S.text('?',{size:230,color:'cream',y:4});
 bGrp.add(bBase,bIn,bLid);bd.add(bFilm,bGrp,q8);bFilm.from(nob-.1,{s:.1,a:0},.3,'out').exit(B.b9.t0-.12,{a:0},.12);bd.show(nob-.1);bGrp.from(nob-.06,{s:.17},.5,'back');q8.from(knows-.06,{s:0,rot:-40},.4,'back').sway({rot:3,period:2.6});S.sfx(nob-.05,'pop',.7);S.sfx(knows-.05,'tap',.6);
 {const t=at('b8','how');for(const[a,m,d]of[[0,.035,.12],[.14,0,.1],[.42,.045,.12],[.56,0,.1]]){bLid.to(t+a,{m},d,'sine');bGrp.to(t+a,{rot:m?-2.5:0},d,'sine')}S.sfx(t+.24,'tick',.6);S.sfx(t+.66,'tick',.6)}

 // =================== b9, b10  one jaw: treat the canal, and the lesion that will not go ===================
 const b9=B.b9.t0,PT=262,JS=.8,JY=884,TIP=331,J=S.group({x:540,y:JY,s:JS,z:0}),XS=[-3,-2,-1,0,1,2,3,4,5];
 {const x0=-PT*3.6,x1=PT*5.8,crest=[],gp=[];const u=X=>Math.abs(((X/PT+.5)%1+1)%1-.5)*2;for(let X=x0;X<=x1;X+=16)crest.push([X,44-42*Math.pow(u(X),2.4)]);
  J.add(S.paper([[...crest,[x1,1080],[x0,1080]]],{color:'#ecd09a',to:'#c0935a',lift:16,thick:5,res:1,seed:81,paint:spongy(1150,x0,x1,50,1080,9,14)}));
  J.sock=S.group();for(const i of XS){const s=G.offset(G.svg(D.incisor),9)[0].map(([a,b])=>[a+i*PT,Math.max(b,40)]),s2=G.offset(G.svg(D.incisor),18)[0].map(([a,b])=>[a+i*PT,Math.max(b,44)]);J.sock.add(S.paper([s2],{color:'#f8e8c4',lift:0,shadow:0,thick:0,rim:0,rough:.6}),S.paper([s],{color:'pdl',lift:0,shadow:0,thick:0,rim:0,rough:.6}))}
  J.les=S.group();J.add(J.les,J.sock);
  for(let X=x0;X<=x1;X+=12)gp.push([X,-22-128*Math.pow(u(X),2.8)]);for(let X=x1;X>=x0;X-=12)gp.push([X,78+8*Math.sin(X/50)-12*u(X)]);
  J.add(S.paper([gp],{color:'gum',to:mix('gum','pulp',.25),lift:12,thick:5,res:1,seed:82}))}
 const PULP='M-40 -186 C-26 -174 -12 -180 0 -188 C12 -180 26 -174 40 -186 C40 -146 32 -108 27 -70 C25 10 22 100 17 180 C14 230 10 272 5 306 L-5 306 C-10 272 -14 230 -17 180 C-22 100 -25 10 -27 -70 C-32 -108 -40 -146 -40 -186Z',FILL='M-25 -64 C-10 -70 10 -70 25 -64 C23 10 20 100 15 180 C12 230 8 270 4 300 L-4 300 C-8 270 -12 230 -15 180 C-20 100 -23 10 -25 -64Z',PLUG='M-44 -262 C-20 -274 20 -274 44 -262 L30 -66 C10 -72 -10 -72 -30 -66Z';
 const teeth={};for(const i of XS){const t=K.tooth(S,{kind:'incisor',x:i*PT,y:0,s:1,pulp:'pulp'}),dk=i===0||i===3;t.kids.pop();t.add(S.paper(PULP,{color:dk?'#4b2a1f':'pulp',to:dk?'#2a1310':mix('pulp','pdl',.25),lift:2,thick:0,rim:-1}));if(dk){t.mic=S.group();t.plug=S.paper(PLUG,{color:'#fbf4e2',to:'#ddd0b0',lift:3,thick:2});t.fill=S.paper(FILL,{color:'orange',to:mix('orange','rust',.25),lift:4,thick:2,dir:'up'});t.add(t.mic,t.fill,t.plug)}J.add(t);teeth[i]=t}
 // healing lesion on tooth 0: two rings of new bone wait under the dark lid
 const ZR=122,ZIN=30,les0=S.group({x:0,y:TIP+ZR-ZIN}),newBone=(k,s,cl)=>S.paper(G.ellipse(0,0,ZR),{s:k,px:0,py:-ZR+ZIN,color:cl,to:mix(cl,'bone',.4),lift:0,shadow:0,thick:0,rim:.8,rough:1.4,seed:s,paint:spongy(90,-ZR,ZR,-ZR,ZR,s,6)});
 {const dark=inst(discSp('closed',ZR,{rim:'#fbf6e8',rw:9,lift:4,thick:2}),{py:-ZR+ZIN,lift:4});les0.add(S.paper(G.ellipse(0,0,ZR+8),{color:'#b98a4e',lift:0,shadow:0,thick:0,rim:0}),newBone(1,83,'#fdf3da'),newBone(.7,84,'#f3e2ba'),dark);J.les.add(les0);les0.show(b9+.48);
  const s1=at('b9','start')-.06,s2=at('b9','there')-.04;dark.to(s1,{s:.7},.42,'back').to(s2,{s:.4},.5,'back');S.sfx(s1,'tap',.7);S.sfx(s2,'tap',.7)}
 J.from(b9-.12,{y:'+=1050'},.7,'soft').sfx(b9-.1,'whoosh',.6);
 L8.to(b9-.22,{x:'+=120',y:'-=60'},.12,'out').exit(b9-.12,{x:1500,y:700,rot:40},.45,'in');q8.exit(b9-.2,{y:'+=600',rot:80,a:0},.4,'in');g7.exit(b9-.14,{y:'+=1200',rot:-7},.5,'in');
 bGrp.to(b9-.1,{s:ZR*JS/BR,y:JY+(TIP+ZR-ZIN)*JS-950},.6,'io');bd.hide(b9+.54);
 {const t0=teeth[0],pr=at('b9','problem'),tr0=at('b9','treat');[[0,-150,13],[-8,-112,11],[8,-76,11],[-7,-36,11],[7,2,11],[-6,42,10],[6,82,10],[-4,122,9],[4,160,9],[-2,198,8],[2,234,7]].forEach(([x,y,r],i)=>{const q=bug(t0.mic,x,y,r,pr-.12+i*.05,i);const g=tr0-.3+(234-y)/384*.72;q.exit(g,{fold:86,a:0,y:'-=22'},.2,'in')});S.sfx(pr-.08,'pop',.8);S.sfx(pr+.25,'pop',.5);
  t0.fill.set(-9,{wipe:0}).to(tr0-.24,{wipe:1},.85,'io');t0.plug.from(tr0+.52,{y:'-=70',a:0},.3,'back');S.sfx(tr0-.2,'slide',.8);
  S.cam.to(b9+.7,{s:1.06,x:0,y:22},1.8,'sine').to(B.b10.t0-.1,{s:1,x:0,y:0},.8,'io')}

 // b10: along the same jaw to a filled tooth whose lesion stayed
 const b10=B.b10.t0,JX2=150,JY2=628,LXs=JX2+3*PT*JS;J.to(b10-.08,{x:JX2,y:JY2},.95,'io');S.sfx(b10,'whoosh',.5);
 const RA=150,RB=208,per=at('b10','persists'),gro=at('b10','grows'),aty=at('b10','atypical'),nee=at('b10','needs'),su=at('b10','surgery');
 const rag=a=>(1-.85*Math.exp(-(((a-4.712)/.75)**2)))*(.05*Math.sin(3*a+.6)+.042*Math.sin(5*a+2)+.034*Math.sin(8*a+1)+.03*Math.sin(13*a+2.4)+.014*Math.sin(21*a+.3));
 const lesOut=(R,g,grow=0)=>[[...Array(150)].map((_,i)=>{const a=i/150*TAU,k=R*(1+g*rag(a))+grow;return[k*Math.cos(a),k*Math.sin(a)+R]})];  // origin at the top of the lesion
 const les3=S.group({x:3*PT,y:TIP-34,s:.55}).to(b10-.05,{s:1},.6,'out'),par=m=>[lerp(RA,RB,clamp(m*2)),clamp(m*2-1)],fx=(grow,o)=>flex(m=>{const[R,g]=par(m);return{shape:lesOut(R,g,grow),o:{}}},36,{rough:.8,...o});
 {const rim=fx(6,{color:'#fbf6e8',to:'#dfd6bf',lift:5,thick:3,seed:91}),red=S.paper(lesOut(RB,1,-9),{color:'#ee6765',to:'#b93840',lift:0,shadow:0,thick:0,rim:0,rough:.8,seed:92,paint:c=>{tissue(RB,47,0,RB)(c)}}),dk=fx(-7,{color:'#1a2541',to:NIGHT,lift:2,thick:3,seed:93});
  const ql=lesOut(RB,1,-9)[0].map(([x,y])=>[x,y-RB]),Lq=Math.max(...ql.map(p=>-p[0])),L3=lid(Lq,{pts:ql,seed:93,F:2300}),lg=S.group({y:RB});lg.add(L3);
  const old=S.dyn((c,t)=>{const p=E.back(clamp((t-per+.1)/.35));if(t<per-.1)return;const R=RA*lerp(1.35,1.02,p);c.globalAlpha*=clamp((t-per+.1)/.15);c.strokeStyle='#f6efdd';c.lineWidth=9;c.setLineDash([24,17]);c.beginPath();c.arc(0,RA,R,0,7);c.stroke();c.setLineDash([])});
  les3.add(rim,red,dk,lg,old);for(const q of[rim,dk])q.to(gro-.1,{m:.5},.55,'back').to(aty-.12,{m:1},.5,'back');red.show(su-.3);lg.show(su-.12);dk.hide(su-.1);old.exit(su-.35,{a:0},.2);
  L3.to(su-.1,{m:.36},.6,'back').to(su-.1,{lift:30},.4,'out');J.les.add(les3);S.sfx(per-.05,'tap',.8);S.sfx(gro-.05,'whoosh',.4);S.sfx(aty-.08,'tear',.7);S.sfx(su-.08,'flip',.9)}
 const LYs=JY2+(TIP-34+RB)*JS;
 const SC2=scalpel({x:LXs+92,y:LYs+34,rot:10,z:50}).from(nee-.2,{x:'+=620',y:'+=120'},.5,'out');SC2.to(su-.12,{x:'-=70',y:'-=6',rot:14},.5,'back');S.sfx(nee-.15,'slide',.8);
 // the sections go onto one glass slide
 const SX=330,SY=1212,gl=S.group({x:SX,y:SY,z:40});gl.add(S.paper(G.rrect(-279,-96,558,192,12),{color:'#eaf2fc',to:'#c4d6ee',lift:20,thick:5,rough:.3,paint:c=>{c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.moveTo(-279,-30);c.lineTo(-160,-96);c.lineTo(-96,-96);c.lineTo(-279,6);c.fill()}}));gl.from(nee-.1,{x:'-=640',rot:-8},.5,'soft');
 const secP=(rc)=>ghost(G.blob(0,0,64,63,{seed:4,amp:.03}),{color:'#ee6a68',to:'#bf3b42',lift:8,thick:3,rough:.8,paint:c=>{tissue(63,12)(c);if(rc){const g=c.createLinearGradient(-rc,-rc,rc,rc);g.addColorStop(0,'#ffdc7a');g.addColorStop(1,'#e2a32c');c.fillStyle=g;c.beginPath();c.arc(0,2,rc,0,7);c.fill();c.fillStyle=LUMEN;c.beginPath();c.arc(0,2,rc-12,0,7);c.fill();c.save();c.translate(0,2);inner(c,rc-12,50,.6);c.restore()}}});
 [0,27,43,29].forEach((rc,i)=>{const n=inst(secP(rc),{x:SX-201+i*134,y:SY,z:44+i,rot:-6+i*4}),t=su+.24+i*.11;n.from(t,{x:LXs,y:LYs,s:1.5,rot:-60},.5,'soft');S.sfx(t+.2,'tap',.35)});
 // the lens starts on the shut lesion and ends on the sections
 const L10=lens(150,{x:LXs,y:JY2+(TIP-34+RA)*JS,z:90}).from(b10+.1,{x:'+=500',y:'+=500',rot:30},.75,'soft');L10.to(per-.35,{x:1300,y:1500},.5,'in');L10.hide(per+.2);

 S.coverAt=at('b1',"doesn't")+.5;S.coverCam={s:1.05,x:0,y:62};
};
