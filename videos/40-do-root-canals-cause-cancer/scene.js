// Hero: movie-set fronts, turned in real perspective. A front is a claim; whatever stands behind it is the evidence, and every claim gets turned around.
// Red front = "root canals cause cancer" (its one prop is Price's 1923 book). Blue front = "root canals protect". Wide front = the Swedish registers.
// In b9 both fronts fall flat and become the platform for the only solid thing in the video: the infected tooth.
const {Path2D}=require('@napi-rs/canvas');
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font,createCanvas})=>{
 const B=S.B,at=(b,w,n)=>S.at(b,w,n)-.08,RAD=Math.PI/180,FY=1262,CH=385,F=1600,TAU=Math.PI*2;
 S.world('stage',{seed:7});S.opts.scrim=true;
 {const n0=S.nodes.length;S.dust({n:11});S.nodes.slice(n0).forEach(q=>{q.o.order=-45})}
 S.headline('b1',{sub:'A look behind both claims'});
 const fall=t=>t<.7?Math.pow(t/.7,2.7):1-.05*Math.sin((t-.7)/.3*Math.PI);
 const ease=(t,t0,d,e='out')=>(E[e]||e)(clamp((t-t0)/d));

 // ---------- small drawing helpers ----------
 const pc={},P2=d=>pc[d]||(pc[d]=new Path2D(d)),ptsPath=p=>{const q=new Path2D();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();return q};
 const col=c=>PAL[c]||c;
 const baked=(shape,o)=>{const n=S.paper(shape,{shadow:0,thick:0,rough:0,rim:0,px:0,py:0,...o});S.nodes=S.nodes.filter(q=>q!==n);return()=>n.sp||n.bake()};
 const put=(c,b)=>{const p=b();c.drawImage(p.face,p.x,p.y,p.w,p.h)};
 const GR=(()=>{const n=256,cv=createCanvas(n,n),x=cv.getContext('2d'),im=x.createImageData(n,n),r=rng(9);for(let i=0;i<n*n;i++){const k=r()-.5;im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=k>0?255:0;im.data[i*4+3]=Math.abs(k)*58}x.putImageData(im,0,0);x.lineWidth=1;for(let i=0;i<220;i++){const a=r()*6.28,X=r()*n,Y=r()*n,l=5+r()*16;x.strokeStyle=r()>.5?'rgba(255,255,255,.13)':'rgba(0,0,0,.10)';x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke()}return cv})();
 const word=(c,s,x,y,z,color,w=700,al='center')=>{c.font=font(z,w);c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=col(color);c.fillText(s,x,y)};
 const pill=(c,s,x,y,z,bg='gold',ink='night')=>{const w=measure(s,z,700)+z*1.1,h=z*1.62;c.fillStyle='rgba(6,8,22,.35)';c.beginPath();c.roundRect(x-w/2+4,y-h/2+7,w,h,h/2);c.fill();c.fillStyle=col(bg);c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h/2);c.fill();word(c,s,x,y+z*.36,z,ink)};
 // a flat, printed cutaway molar (for posters, tags and rows)
 const tooth=(c,{x=0,y=0,s=1,pulp='orange',lesion=0,caries=0,shadow=.28}={})=>{c.save();c.translate(x,y);c.scale(s,s);const O=P2(D.lowerMolar);
  if(shadow){c.save();c.translate(12,16);c.fillStyle=`rgba(14,6,20,${shadow})`;c.fill(O);c.restore()}
  if(lesion){for(const[X]of[[-105]]){c.fillStyle='#e6565b';c.beginPath();c.ellipse(X,334,62*lesion,54*lesion,.2,0,TAU);c.fill();c.fillStyle='#8d2329';c.beginPath();c.ellipse(X+2,340,36*lesion,30*lesion,.2,0,TAU);c.fill()}}
  let g=c.createLinearGradient(0,-310,0,330);g.addColorStop(0,'#fffaf0');g.addColorStop(.4,'#f0e4cb');g.addColorStop(1,'#e2c894');c.fillStyle=g;c.fill(O);
  c.save();c.clip(O);c.fillStyle='#cfa767';c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.lineTo(260,420);c.lineTo(-260,420);c.fill();c.restore();
  g=c.createLinearGradient(0,-240,0,320);g.addColorStop(0,'#efd19a');g.addColorStop(1,'#d6ab68');c.fillStyle=g;c.fill(P2(D.lowerMolarDentin));
  g=c.createLinearGradient(0,-150,0,310);g.addColorStop(0,col(pulp));g.addColorStop(1,mix(pulp,'pdl',.22));c.fillStyle=g;c.fill(P2(D.lowerMolarPulp));
  if(caries){c.save();c.clip(O);c.fillStyle='#5d3420';c.fill(P2('M92 -330 C64 -300 58 -262 74 -238 C84 -214 74 -196 92 -178 C112 -160 140 -170 156 -186 C180 -196 214 -190 226 -220 L226 -340Z'));c.fillStyle='#2f1710';c.fill(P2('M112 -330 C92 -296 92 -262 104 -240 C112 -218 122 -204 142 -212 C170 -222 206 -214 220 -240 L220 -340Z'));c.restore()}
  c.restore()};
 const SHIELD='M0 -130 C40 -104 84 -96 116 -98 C122 -10 96 84 0 140 C-96 84 -122 -10 -116 -98 C-84 -96 -40 -104 0 -130Z';
 const shield=(c,{x=0,y=0,s=1,rot=0}={})=>{c.save();c.translate(x,y);c.rotate(rot*RAD);c.scale(s,s);const O=P2(SHIELD);c.save();c.translate(9,13);c.fillStyle='rgba(8,12,40,.34)';c.fill(O);c.restore();c.fillStyle='#f4c14e';c.fill(O);c.save();c.scale(.86,.86);c.clip(O);c.fillStyle='#dfe9f7';c.fillRect(-140,-150,280,310);c.fillStyle='#b9cdea';c.fillRect(0,-150,140,310);c.fillStyle='#6f9ad6';c.fillRect(-140,-32,280,34);c.fillRect(-17,-150,34,310);c.restore();c.restore()};
 // irregular cell with a dark nucleus
 const cellG=[...Array(6)].map((_,i)=>({o:ptsPath(G.blob(0,0,1,1,{seed:11+i*3,amp:.26,lobes:7})[0]),n:ptsPath(G.blob(.05,.04,.5,.46,{seed:31+i,amp:.22,lobes:4})[0])}));
 const cell=(c,x,y,r,i,t)=>{const q=cellG[i%6],k=r*(1+.035*Math.sin(t*2+i*1.7));c.save();c.translate(x,y);c.rotate(i+Math.sin(t*.8+i)*.06);c.scale(k,k);c.save();c.translate(.1,.14);c.fillStyle='rgba(30,4,22,.4)';c.fill(q.o);c.restore();c.fillStyle=['#7d2f63','#8f3868','#6c2858'][i%3];c.fill(q.o);c.lineWidth=.07;c.strokeStyle='rgba(255,190,205,.55)';c.stroke(q.o);c.fillStyle='#34123a';c.fill(q.n);c.fillStyle='rgba(236,150,186,.85)';c.beginPath();c.arc(-.1,-.08,.1,0,TAU);c.arc(.2,.12,.07,0,TAU);c.fill();c.restore()};

 // ---------- floor of the set ----------
 const floorY=Z=>FY-CH+CH*F/(F+Z);
 S.paper(G.poly([[-260,floorY(760)],[1340,floorY(760)],[1340,1900],[-260,1900]]),{color:'#3a3038',to:'#2b3858',z:0,order:-50,lift:0,shadow:0,rough:.8,thick:0,paint:c=>{const vy=FY-CH;c.lineWidth=3;const r=rng(6);for(let i=-26;i<=26;i++){const x=540+i*104;c.strokeStyle='rgba(8,8,20,.5)';c.lineWidth=3;c.beginPath();c.moveTo(540,vy);c.lineTo(540+(x-540)*2.6,vy+CH*2.6);c.stroke();c.strokeStyle='rgba(255,220,170,.07)';c.beginPath();c.moveTo(541,vy);c.lineTo(546+(x-540)*2.6,vy+CH*2.6);c.stroke();for(let j=0;j<2;j++){const k=.72+r()*1.1,X=540+(x-540)*k,Y=vy+CH*k;c.strokeStyle='rgba(8,8,20,.42)';c.beginPath();c.moveTo(X,Y);c.lineTo(X+104*k,Y);c.stroke()}}
  c.save();c.translate(540,1250);c.scale(1,.3);const g=c.createRadialGradient(0,0,30,0,0,620);g.addColorStop(0,'rgba(255,206,128,.34)');g.addColorStop(.6,'rgba(255,196,120,.10)');g.addColorStop(1,'rgba(255,190,120,0)');c.fillStyle=g;c.fillRect(-900,-900,1800,2600);c.restore();const h=c.createLinearGradient(0,floorY(760),0,floorY(760)+60);h.addColorStop(0,'rgba(6,8,20,.6)');h.addColorStop(1,'rgba(6,8,20,0)');c.fillStyle=h;c.fillRect(-260,floorY(760),1600,60)}});
 const back=S.glow({x:560,y:960,r:560,color:'#ffc766',a:.22});back.o.order=-48;

 // ---------- the set front: a real slab turned (turn, degrees) and tipped back (tilt) in perspective, with timber braces behind ----------
 const flat=({W=600,H=640,face,rear,x=540,order=0,book=false,braces=true,ropes=false})=>{const T=20,DP=190,R=1.5,tex=createCanvas(W*R,H*R),tx=tex.getContext('2d'),WOOD='#c69a60';
  const n=S.dyn((c,t,n)=>{const g=p=>n.get(p,t),s=g('s'),th=(g('turn')+1.6*Math.sin(t*.9+order))*RAD,ph=(g('tilt')+(ropes?.0:.35*Math.sin(t*1.3)))*RAD,dz=g('dz'),br=1-g('fold2'),vx=(540-g('x'))/s*.8,ct=Math.cos(th),st=Math.sin(th),cp=Math.cos(ph),sp=Math.sin(ph),fh=book?34:2,dp=T+22+(DP-T-22)*br;
   const wd=(u,h,w)=>{const h2=h*cp-w*sp+T*Math.max(0,sp),w2=h*sp+w*cp;return[u*ct-w2*st,-h2,u*st+w2*ct+dz]},pr=([X,Y,Z])=>{const k=F/(F+Z);return[vx+(X-vx)*k,-CH+(Y+CH)*k,Z]},q=(u,h,w)=>pr(wd(u,h,w));
   const quad=(P)=>{c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()};
   // long soft shadow from the light behind the set
   const sl=g('shl');if(sl>0&&!ropes)for(const k of[.9,1,1.1]){const L=H*sl*k,f=(u,h)=>{const[X,Y,Z]=wd(u,h,0),y=-Y*sl*k;return pr([X-y*.42,0,Z-y*.62])};quad([f(-W/2,0),f(W/2,0),f(W/2,H),f(-W/2,H)]);c.fillStyle='rgba(5,8,26,.17)';c.fill()}
   const cam=[vx,-CH,-F];
   const box=(o,a,b,d,color,grainy=true)=>{const P=(i,j,k)=>wd(o[0]+a[0]*i+b[0]*j+d[0]*k,o[1]+a[1]*i+b[1]*j+d[1]*k,o[2]+a[2]*i+b[2]*j+d[2]*k),m=P(.5,.5,.5),fs=[[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],[[0,1,0],[1,1,0],[1,1,1],[0,1,1]],[[0,0,0],[0,1,0],[0,1,1],[0,0,1]],[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]];
     return{z:m[2],draw(){fs.forEach((f,fi)=>{const v=f.map(e=>P(...e)),A=v[1].map((e,i)=>e-v[0][i]),C=v[3].map((e,i)=>e-v[0][i]);let N=[A[1]*C[2]-A[2]*C[1],A[2]*C[0]-A[0]*C[2],A[0]*C[1]-A[1]*C[0]];const fc=[0,1,2].map(i=>(v[0][i]+v[2][i])/2),l=Math.hypot(...N)||1;N=N.map(e=>e/l);if(N.reduce((e,x,i)=>e+x*(fc[i]-m[i]),0)<0)N=N.map(e=>-e);if(N.reduce((e,x,i)=>e+x*(fc[i]-cam[i]),0)>=0)return;
       const li=clamp(.56+.4*Math.max(0,-N[1])+.26*Math.max(0,-N[2])+.14*N[0]*-1,0.25,1),p=v.map(pr);quad(p);c.fillStyle=mix('#160d12',color,li);c.fill();c.strokeStyle='rgba(255,238,205,.22)';c.lineWidth=1;c.stroke();
       if(grainy&&fi<4){c.strokeStyle='rgba(70,38,14,.28)';c.lineWidth=1.3;for(const e of[.3,.62]){const a0=[lerp(p[0][0],p[3][0],e),lerp(p[0][1],p[3][1],e)],a1=[lerp(p[1][0],p[2][0],e+.06),lerp(p[1][1],p[2][1],e+.06)];c.beginPath();c.moveTo(...a0);c.lineTo(...a1);c.stroke()}}})}}};
   const bits=[];
   if(braces&&br>.04)for(const u0 of[-1,1].map(m=>m*(W/2-82))){const h1=H*.72,a=[0,fh-h1,dp-T-20],L=Math.hypot(a[1],a[2]);bits.push(box([u0-13,0,T],[0,H*.8,0],[26,0,0],[0,0,22],WOOD),box([u0-13,h1,T+20],a,[26,0,0],[0,a[2]/L*24,-a[1]/L*24],'#d3a86d'),box([u0-13,2,T+20],[0,fh,dp-T-20],[26,0,0],[0,22,0],WOOD))}
   if(braces&&br>.04)bits.push(box([-(W/2-52),fh,dp-6],[W-104,0,0],[0,26,0],[0,0,28],'#d3a86d'));
   const bk=g('bk');if(book&&bk<900){const bo=[-86+bk,0,DP-44],bb=box(bo,[172,0,0],[0,34,0],[0,0,104],'#7a4524',false),d0=bb.draw;bb.draw=()=>{d0();if(ct<-.3){const p=[q(bo[0]+172,34,bo[2]+104),q(bo[0],34,bo[2]+104),q(bo[0]+172,0,bo[2]+104)];c.save();c.transform((p[1][0]-p[0][0])/172,(p[1][1]-p[0][1])/172,(p[2][0]-p[0][0])/34,(p[2][1]-p[0][1])/34,p[0][0],p[0][1]);let e=c.createLinearGradient(0,0,0,34);e.addColorStop(0,'rgba(255,210,150,.35)');e.addColorStop(.35,'rgba(255,210,150,.05)');e.addColorStop(1,'rgba(20,6,4,.5)');c.fillStyle=e;c.fillRect(0,0,172,34);c.fillStyle='#e0ab45';for(const X of[10,15,60,65,157,162])c.fillRect(X,0,2.2,34);c.font=font(12,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText('PRICE',38.5,21.4);c.font=font(27,700);c.fillText('1923',111,26.8);c.restore()}};bits.push(bb)}
   bits.sort((a,b)=>b.z-a.z);
   const l=q(-W/2,H/2,0),rr=q(W/2,H/2,0),front=rr[0]>l[0];
   if(ropes){c.strokeStyle='#d8b173';c.lineWidth=7/Math.max(.5,s);for(const u of[-W*.36,W*.36]){const p=q(u,H-6,T/2);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0],p[1]-900/s);c.stroke()}}
   if(front)bits.forEach(b=>b.draw());
   for(const[a,b]of[[[-W/2,0],[-W/2,H]],[[W/2,0],[W/2,H]],[[-W/2,H],[W/2,H]],[[-W/2,0],[W/2,0]]]){quad([q(a[0],a[1],0),q(b[0],b[1],0),q(b[0],b[1],T),q(a[0],a[1],T)]);c.fillStyle=a[0]===b[0]?'#d9b47c':'#a87c47';c.fill()}
   const Q=front?(U,V)=>q(lerp(-W/2,W/2,U),H*(1-V),0):(U,V)=>q(lerp(W/2,-W/2,U),H*(1-V),T);
   tx.setTransform(R,0,0,R,W/2*R,0);tx.globalAlpha=1;(front?face:rear)(tx,t,n);tx.setTransform(1,0,0,1,0,0);tx.globalAlpha=.55;tx.fillStyle=tx.createPattern(GR,'repeat');tx.fillRect(0,0,W*R,H*R);tx.globalAlpha=1;
   const C4=[Q(0,0),Q(1,0),Q(1,1),Q(0,1)];c.save();quad(C4);c.clip();const tw=W*R,hh=H*R;
   if(Math.abs(sp)>.22){const N=110;for(let j=0;j<N;j++){const a=Q(0,j/N),b=Q(1,j/N),d=Q(0,(j+1)/N);c.save();c.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);c.drawImage(tex,0,j*hh/N,tw,hh/N,0,0,1,1.35);c.restore()}}
   else{const N=Math.max(40,Math.ceil(Math.abs(C4[1][0]-C4[0][0])*s/3));for(let i=0;i<N;i++){const a=Q(i/N,0),b=Q((i+1)/N,0),d=Q(i/N,1);c.save();c.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);c.drawImage(tex,i*tw/N,0,tw/N,hh,0,0,1.3,1);c.restore()}}
   c.restore();quad(C4);const da=front?.42*Math.abs(st)+.34*Math.abs(sp):.10+.3*Math.abs(st);c.fillStyle=`rgba(7,8,28,${da.toFixed(3)})`;c.fill();c.strokeStyle='rgba(255,244,215,.35)';c.lineWidth=2;c.stroke();
   if(!front)bits.forEach(b=>b.draw());
  },{x,y:FY,order});n.set(-9,{shl:.3});return n};

 // ---------- painted faces (x from -W/2 to W/2, y down from the top) ----------
 const poster=(W,H,a,b,ray,cy=330)=>baked(G.rect(-W/2,0,W,H),{color:a,to:b,paint:c=>{for(let i=0;i<20;i+=2){const p=i/20*TAU,q=(i+1)/20*TAU;c.fillStyle=ray;c.beginPath();c.moveTo(0,cy);c.lineTo(Math.cos(p)*900,cy+Math.sin(p)*900);c.lineTo(Math.cos(q)*900,cy+Math.sin(q)*900);c.fill()}const g=c.createRadialGradient(0,cy,60,0,cy,470);g.addColorStop(0,'rgba(255,226,190,.30)');g.addColorStop(1,'rgba(255,226,190,0)');c.fillStyle=g;c.fillRect(-W/2,0,W,H);c.strokeStyle='rgba(255,246,225,.9)';c.lineWidth=9;c.strokeRect(-W/2+17,17,W-34,H-34)}});
 const redBg=poster(600,640,'#db5557','#962b3a','rgba(110,16,34,.30)'),blueBg=poster(600,640,'#4a83d6','#24498f','rgba(16,40,98,.34)');
 const cells=[[-208,560,54],[-120,586,44],[-232,462,40],[-36,584,38],[54,590,46],[146,566,56],[226,590,40],[232,486,46],[-250,376,28],[250,398,30],[-160,494,32],[176,474,30],[4,520,27],[-244,598,30],[104,524,26]];
 const redFace=(c,t)=>{put(c,redBg);cells.forEach(([x,y,r],i)=>{if(i%2)cell(c,x,y,r,i,t)});tooth(c,{x:0,y:322,s:.8,pulp:'orange'});cells.forEach(([x,y,r],i)=>{if(!(i%2))cell(c,x,y,r,i,t)})};

 // the film's poster rolls down over the red front in b2
 const tFilm=at('b2','film'),t97=at('b2','97%'),tWom=at('b2','women'),tBr=at('b2','breast'),tRc=at('b2','root'),tSide=at('b2','same'),tSe=at('b2','Searches');
 const filmBg=baked(G.rect(-300,0,600,640),{color:'#38202c',to:'#231a33',paint:c=>{const g=c.createRadialGradient(20,430,40,20,430,380);g.addColorStop(0,'rgba(236,140,120,.42)');g.addColorStop(1,'rgba(236,140,120,0)');c.fillStyle=g;c.fillRect(-300,0,600,640)}});
 const ribbon=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);c.lineCap='butt';for(const[w,k]of[[21,'rgba(40,6,30,.35)'],[16,'#f18bb0']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(-22,44);c.bezierCurveTo(0,4,22,-16,18,-36);c.bezierCurveTo(14,-54,-14,-54,-18,-36);c.bezierCurveTo(-22,-16,0,4,22,44);c.stroke()}c.strokeStyle='#ffc3d8';c.lineWidth=16;c.beginPath();c.moveTo(-22,44);c.bezierCurveTo(-8,18,4,4,11,-10);c.stroke();c.restore()};
 const filmFace=(c,t)=>{put(c,filmBg);
  // sprocket holes, running
  c.fillStyle='#120d18';c.fillRect(-300,0,54,640);c.fillRect(246,0,54,640);c.fillStyle='#e9dcc4';const o=(t*95)%52;for(let y=-52;y<692;y+=52)for(const x of[-287,259]){c.beginPath();c.roundRect(x,y+o+10,28,30,7);c.fill()}
  // the woman the claim is about, one side lit
  c.save();c.translate(34,480);const k=ease(t,tFilm+.2,.6,'soft'),pw=ease(t,tWom,.45,'back');c.translate(0,(1-k)*220);
  c.fillStyle='#5a2f2b';c.fill(P2('M-78 -82 C-90 -186 90 -186 78 -82 C80 -30 96 8 88 52 C50 66 -50 66 -88 52 C-96 8 -80 -30 -78 -82Z'));
  const BODY='M-25 -50 L-25 -8 C-30 16 -72 24 -114 36 C-162 50 -184 94 -190 190 L190 190 C184 94 162 50 114 36 C72 24 30 16 25 -8 L25 -50Z';
  c.fillStyle='#d9a27c';c.fill(P2(BODY));c.fillStyle='rgba(110,50,40,.35)';c.fill(P2('M-25 -34 C-10 -14 10 -14 25 -34 L25 -10 C10 8 -10 8 -25 -10Z'));
  c.fillStyle='#e9b790';c.beginPath();c.ellipse(0,-92,50,63,0,0,TAU);c.fill();
  c.fillStyle='#6a3831';c.fill(P2('M-56 -80 C-62 -166 62 -166 56 -80 C50 -112 26 -130 -8 -132 C-30 -128 -50 -112 -56 -80Z'));
  c.fillStyle='#8fb3e6';c.fill(P2('M-190 190 C-184 100 -164 58 -132 44 C-112 104 -56 122 0 122 C56 122 112 104 132 44 C164 58 184 100 190 190Z'));
  if(pw>0){c.save();c.beginPath();c.rect(-220,-190,220,400);c.clip();c.globalAlpha=.24*clamp(pw);c.fillStyle='#ffd27a';c.fill(P2(BODY));c.beginPath();c.ellipse(0,-92,50,63,0,0,TAU);c.fill();c.restore();c.globalAlpha=clamp(pw);c.setLineDash([10,9]);c.lineWidth=3;c.strokeStyle='rgba(255,244,220,.75)';c.beginPath();c.moveTo(0,-166);c.lineTo(0,160);c.stroke();c.setLineDash([]);c.globalAlpha=1}
  const sd=ease(t,tSide,.5,'io');if(sd>0){c.setLineDash([3,14]);c.lineCap='round';c.lineWidth=8;c.strokeStyle='#ffd27a';c.beginPath();c.moveTo(-122,-58);c.lineTo(-118,lerp(-58,62,sd));c.stroke();c.setLineDash([])}
  const kr=ease(t,tBr,.45,'back');if(kr>0){c.fillStyle='rgba(255,246,228,.96)';c.beginPath();c.arc(-106,104,46*kr,0,TAU);c.fill();ribbon(c,-106,106,.68*kr)}
  const kt=ease(t,tRc,.45,'back');if(kt>0){c.strokeStyle='#ffd27a';c.lineWidth=5;c.beginPath();c.moveTo(-90,-88);c.lineTo(-34,-68);c.stroke();c.fillStyle='#fff6e4';c.beginPath();c.arc(-126,-96,50*kt,0,TAU);c.fill();c.save();c.translate(-126,-97);c.scale(kt,kt);tooth(c,{s:.118,shadow:0});c.restore();c.fillStyle='#ffd27a';c.beginPath();c.arc(-32,-67,8*kt,0,TAU);c.fill()}
  c.restore();
  const kn=ease(t,t97,.5,'back');if(t>t97){c.save();c.translate(0,122);c.scale(lerp(1.5,1,kn),lerp(1.5,1,kn));c.globalAlpha=clamp((t-t97)/.12);word(c,'97%',4,82,204,'rgba(6,4,14,.6)');word(c,'97%',0,74,204,'enamel');c.restore();c.globalAlpha=clamp((t-t97-.12)/.2);pill(c,'the film\u2019s claim, not data',0,250,33);c.globalAlpha=1}};
 const rolled=(c,p,H,draw)=>{if(p<=0)return;if(p>=1)return draw();const y=p*H;c.save();c.beginPath();c.rect(-600,0,1200,y);c.clip();draw();c.restore();const r=30*(1-p)+10,g=c.createLinearGradient(0,y-r,0,y+r);g.addColorStop(0,'#6d5560');g.addColorStop(.4,'#f3e7d2');g.addColorStop(1,'#4a3644');c.fillStyle='rgba(8,4,16,.4)';c.fillRect(-300,y+r,600,14);c.fillStyle=g;c.fillRect(-300,y-r,600,2*r)};
 const redAll=(c,t)=>{const p=t<B.b5.t0-.1?ease(t,tFilm,.6,'io'):0;if(p<1)redFace(c,t);rolled(c,p,640,()=>filmFace(c,t))};

 // ---------- backs: bare canvas, timber, one card holder ----------
 const backBg=(W,H)=>baked(G.rect(-W/2,0,W,H),{color:'#8c6a48',to:'#6d4f38',paint:c=>{c.lineWidth=1;for(let x=-W/2;x<W/2;x+=7){c.strokeStyle='rgba(255,230,190,.05)';c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<H;y+=7){c.strokeStyle='rgba(30,14,8,.10)';c.beginPath();c.moveTo(-W/2,y);c.lineTo(W/2,y);c.stroke()}
   const bar=(x,y,w,h)=>{c.fillStyle='rgba(20,10,10,.32)';c.fillRect(x+5,y+8,w,h);const v=h>w,g=v?c.createLinearGradient(x,0,x+w,0):c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#d9b27a');g.addColorStop(1,'#b58750');c.fillStyle=g;c.fillRect(x,y,w,h);c.strokeStyle='rgba(90,52,22,.35)';c.lineWidth=1.6;for(let i=1;i<4;i++){c.beginPath();if(v){c.moveTo(x+w*i/4,y);c.bezierCurveTo(x+w*i/4+4,y+h*.3,x+w*i/4-4,y+h*.6,x+w*i/4,y+h)}else{c.moveTo(x,y+h*i/4);c.bezierCurveTo(x+w*.3,y+h*i/4+3,x+w*.6,y+h*i/4-3,x+w,y+h*i/4)}c.stroke()}};
   bar(-W/2,0,W,38);bar(-W/2,H-38,W,38);bar(-W/2,0,38,H);bar(W/2-38,0,38,H);for(const[x,y,a,b]of[[-W/2,0,1,1],[W/2,0,-1,1],[-W/2,H,1,-1],[W/2,H,-1,-1]]){c.fillStyle='#9a6f42';c.beginPath();c.moveTo(x,y);c.lineTo(x+a*104,y);c.lineTo(x,y+b*104);c.fill();c.strokeStyle='rgba(255,235,200,.3)';c.lineWidth=2;c.stroke();c.fillStyle='#e9d8b8';for(const[u,v]of[[20,62],[62,20],[22,22]]){c.beginPath();c.arc(x+a*u,y+b*v,3.4,0,TAU);c.fill()}}}});
 const holder=(c,t,cardOn,pulse)=>{const w=280,h=330,x=-w/2,y=150;c.fillStyle='rgba(16,8,10,.35)';c.beginPath();c.roundRect(x+8,y+14,w,h,14);c.fill();c.fillStyle='#d09a3a';c.beginPath();c.roundRect(x,y,w,h,14);c.fill();c.fillStyle='#231a22';c.beginPath();c.roundRect(x+18,y+18,w-36,h-36,8);c.fill();
   if(!cardOn){c.save();c.setLineDash([20,14]);c.lineWidth=5+2.5*pulse;c.strokeStyle=mix('#b9a98c','#ffe9b8',pulse);c.strokeRect(x+44,y+44,w-88,h-88);c.setLineDash([]);c.restore()}
   c.fillStyle='#8a6325';for(const[a,b]of[[14,14],[w-14,14],[14,h-14],[w-14,h-14]]){c.beginPath();c.arc(x+a,y+b,5,0,TAU);c.fill()}};
 const bb1=backBg(600,640),tNo=at('b2','no');
 const redBack=(c,t)=>{put(c,bb1);const p=t>tNo&&t<tNo+1.6?Math.abs(Math.sin((t-tNo)*Math.PI/.8)):.0;holder(c,t,false,p)};

 // ---------- blue front: the rebuttal ----------
 const t45=at('b5','45%'),tOne=at('b5','one'),t13=at('b5','2013'),tHead=at('b5','head'),tB6=B.b6.t0-.2;
 const HEAD='M-14 -120 C40 -126 74 -92 74 -46 C74 -34 84 -22 92 -6 C94 2 80 4 78 10 C80 20 74 24 74 32 C74 46 66 58 42 56 C30 56 24 62 24 78 C26 104 44 120 74 132 L74 150 L-96 150 L-96 132 C-70 122 -58 104 -60 74 C-62 52 -92 24 -92 -30 C-92 -86 -58 -118 -14 -120Z';
 const headNeck=(c,x,y,s,lit)=>{c.save();c.translate(x,y);c.scale(s,s);const O=P2(HEAD);c.fillStyle='#5b82bd';c.fill(O);if(lit>0){c.save();c.clip(O);c.globalAlpha=lit;const g=c.createRadialGradient(6,58,6,6,58,120);g.addColorStop(0,'#ff6a5e');g.addColorStop(.55,'rgba(238,92,90,.75)');g.addColorStop(1,'rgba(230,86,91,0)');c.fillStyle=g;c.fillRect(-120,-130,240,290);c.restore()}c.restore()};
 const card0=(c,hw,hh,t)=>{c.fillStyle='rgba(42,72,130,.30)';const n=7;for(let i=0;i<n;i++)c.fillRect(-hw*.78,-hh*.80+i*hh*.23,hw*1.56*[.7,1,.94,.98,.8,1,.62][i],hh*.07)};
 const blueFace=(c,t)=>{put(c,blueBg);const on=t<B.b7.t0,p=on?ease(t,t45-.12,.5,'io'):0;tooth(c,{x:lerp(0,-20,p),y:lerp(322,448,p),s:lerp(.8,.5,p)});shield(c,{x:lerp(104,64,p),y:lerp(424,500,p),s:lerp(1.18,.76,p),rot:6+1.5*Math.sin(t*1.6)});if(!on)return;
  const num=(k1,k2)=>{if(t<t45)return;const k=ease(t,t45,.5,'back');c.save();c.translate(0,122);c.scale(lerp(1.5,1,k),lerp(1.5,1,k));c.globalAlpha=clamp((t-t45)/.12);if(k2)word(c,'45%',4,82,204,k2);word(c,'45%',0,74,204,k1);c.restore();c.globalAlpha=1};
  num('enamel','rgba(8,16,50,.5)');
  const ka=ease(t,tOne,.35,'back');if(ka>0){const k=ease(t,t13,Math.max(.6,tHead-t13),'soft'),hw=lerp(74,280,k)*ka,hh=lerp(94,300,k)*ka,cy=lerp(452,320,k),pull=20*Math.sin(clamp(k)*Math.PI)+14*clamp(k),wob=3*Math.sin(t*9)*(1-clamp(k));c.save();c.translate(0,cy);c.rotate(wob*RAD*.5);
   const path=()=>{c.beginPath();c.moveTo(-hw,-hh);c.quadraticCurveTo(0,-hh+pull*1.4,hw,-hh);c.quadraticCurveTo(hw-pull,0,hw,hh);c.quadraticCurveTo(0,hh-pull*1.4,-hw,hh);c.quadraticCurveTo(-hw+pull,0,-hw,-hh);c.closePath()};
   c.save();c.translate(6,10);path();c.fillStyle='rgba(8,14,44,.32)';c.fill();c.restore();c.save();path();c.clip();c.globalAlpha=lerp(1,.9,clamp(k));c.fillStyle='#f6efdd';c.fillRect(-320,-340,640,680);c.globalAlpha=1;
   if(k>.02){c.strokeStyle=`rgba(255,255,255,${.75*clamp(k)})`;c.lineWidth=2.5;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(a*hw,b*hh);c.lineTo(a*hw*.45+i*26*b,b*hh*.45-i*26*a);c.stroke()}}
   c.globalAlpha=1-clamp(k*1.8);card0(c,hw,hh,t);c.globalAlpha=1;const hl=ease(t,tHead,.35,'back');if(t>t13)headNeck(c,lerp(0,0,k),lerp(20,130,clamp(k)),lerp(.42,1.0,clamp(k)),clamp(hl)*(.8+.2*Math.sin(t*3)));
   c.save();c.translate(0,-cy);num('#1b3266');c.restore();c.restore();
   if(k>0)for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){c.save();c.translate(a*(hw-6),b*(hh-6));c.rotate(Math.atan2(b,a));c.fillStyle='rgba(8,14,44,.35)';c.fillRect(-18,-12,44,30);c.fillStyle='#f2bf47';c.fillRect(-22,-15,44,30);c.fillStyle='#b67f1c';c.fillRect(-22,-15,10,30);c.restore()}
   c.restore()}
  if(t>t45){c.globalAlpha=clamp((t-t45-.12)/.2);pill(c,'the rebuttal\u2019s claim, overstated',0,250,32);c.globalAlpha=1}};
 const tCard=B.b6.t0+.62;
 const blueBack=(c,t)=>{put(c,bb1);holder(c,t,t<tCard,0);if(t<tCard){c.save();c.translate(0,315);c.rotate(-2*RAD);c.fillStyle='#f6efdd';c.fillRect(-74,-94,148,188);card0(c,74,94,t);headNeck(c,0,26,.42,1);c.restore()}};

 // ---------- fronts on stage ----------
 const red=flat({face:redAll,rear:redBack,x:575,order:0,book:true}),blue=flat({face:blueFace,rear:blueBack,x:1640,order:1});
 const RG=S.group({order:0,px:540,py:1262});RG.add(red);
 const tC=at('b1','cancer'),tN=at('b1','No'),tBo=at('b1','both');
 red.from(-.7,{y:'+=70',tilt:-7},1.3,'soft');
 red.to(tC,{tilt:-7,shl:1},.55,'back').to(tN-.05,{tilt:0},.5,'io').to(tN,{turn:-57,dz:190,x:505,shl:.55},.95,'soft');back.to(tN,{a:.6,x:760},.9);
 S.sfx(tC,'whoosh',.5);S.sfx(tN,'whoosh',.8);
 blue.to(tBo,{x:1228,dz:60},.8,'soft');S.sfx(tBo,'slide',.8);
 red.to(B.b2.t0-.2,{turn:0,dz:0,x:540,shl:.3},.75,'io');blue.to(B.b2.t0-.2,{x:1700},.6,'in');back.to(B.b2.t0-.2,{a:.25,x:540},.8);
 S.sfx(tFilm,'slide',.8);S.sfx(t97,'thud',.7);S.sfx(tBr,'pop',.4);S.sfx(tRc,'pop',.4);
 red.to(tSe,{turn:180},.95,'io');S.sfx(tSe,'whoosh',.9);

 // ---------- people ----------
 const HP='M-8 -44 C18 -48 35 -32 36 -13 C36 -6 41 0 46 7 C47 11 39 12 38 15 C39 19 37 21 37 24 C37 31 33 37 21 37 C13 37 9 38 7 44 L8 70 L-26 70 L-24 32 C-40 20 -44 -6 -36 -24 C-30 -37 -20 -43 -8 -44Z';
 const person=({x,y,s=1,left=false,role='patient',order=20,color='#8fb3e6',skin='#d9a27c',hair='#5a3527',legs='#35507f',cane=false})=>{const g=S.group({x,y,s,sx:left?-1:1,order}),p={},q=(d,o)=>{const n=S.paper(d,{lift:7,thick:3,rough:.7,...o});g.add(n);return n};
  const doc=role==='clinician';p.legB=q('M-26 -156 L10 -156 L4 -14 L-28 -14Z',{color:mix(legs,'night',.25)});p.shB=q('M-32 -18 L4 -18 C14 -14 24 -12 26 -2 L26 2 L-32 2Z',{color:'#1d1a26'});
  p.legF=q('M-22 -156 L34 -156 L30 -12 L-4 -12Z',{color:legs});p.shF=q('M-6 -16 L30 -16 C42 -12 52 -8 54 2 L54 6 L-6 6Z',{color:'#2a2230'});
  if(cane){p.cane=q(G.strip([[52,-146],[60,-70],[64,4]],9),{color:'#b9874e',lift:4})}
  p.body=q(doc?'M-40 -262 C-14 -276 20 -276 38 -258 C50 -216 50 -130 54 -84 L-48 -84 C-50 -140 -54 -214 -40 -262Z':'M-38 -260 C-14 -274 18 -274 36 -256 C46 -218 44 -176 42 -142 L-40 -142 C-46 -184 -48 -226 -38 -260Z',{color,to:mix(color,'night',.16),paint:doc?c=>{c.fillStyle='#3f73c4';c.fill(P2('M-6 -280 L38 -280 L30 -214Z'));c.strokeStyle='rgba(40,50,80,.35)';c.lineWidth=3;c.beginPath();c.moveTo(30,-214);c.lineTo(34,-84);c.stroke()}:undefined});
  p.head=S.group({x:0,y:-322,px:0,py:46});p.head.add(S.paper(HP,{color:skin,to:mix(skin,'pulp',.18),lift:5,thick:2,rough:.5}),S.paper(role==='clinician'?'M-10 -52 C22 -58 42 -38 38 -20 C24 -26 12 -24 2 -26 C2 -12 -6 -6 -12 4 L-20 22 C-42 24 -50 -8 -42 -28 C-36 -44 -24 -50 -10 -52Z':role==='old'?'M-10 -51 C16 -56 34 -44 36 -28 C20 -34 0 -32 -10 -22 C-12 -8 -14 4 -22 18 C-42 20 -48 -8 -42 -28 C-36 -44 -24 -49 -10 -51Z':'M-8 -54 C28 -58 46 -36 39 -14 C28 -24 14 -28 2 -26 C4 -6 -4 10 -8 24 C-8 44 -16 62 -36 64 C-58 62 -60 38 -54 10 C-58 -30 -38 -52 -8 -54Z',{color:hair,lift:4,thick:3,rough:.9}));g.add(p.head);
  p.arm=S.group({x:-2,y:-238});p.arm.add(S.paper('M-6 88 L16 88 L16 112 C16 126 -4 126 -6 112Z',{color:skin,lift:3,thick:2,rough:.5}),S.paper('M-18 -12 C-8 -24 14 -22 18 -8 L22 96 L-8 98Z',{color:mix(color,'night',.10),lift:6,thick:3,rough:.7}));g.add(p.arm);g.parts=p;g.shadeTo=(t,v,d=.4)=>{const w=n=>{if(n.kids)n.kids.forEach(w);else n.to(t,{shade:v},d)};w(g);return g};return g};
 const pat=person({x:150,y:1304,s:1.02});pat.parts.head.set(-9,{rot:-25});pat.from(-.8,{x:'-=60'},1.1,'soft');
 pat.shadeTo(tC,.5).shadeTo(tN+.1,0,.6);pat.to(tC+.05,{x:'-=16',rot:-3},.35,'out').to(tN+.3,{x:'+=16',rot:0},.6,'io');pat.parts.head.to(tN+.2,{rot:-8},.6,'io');pat.parts.arm.to(tC,{rot:-24},.35,'back').to(tN+.3,{rot:-4},.6,'io');
 pat.exit(B.b2.t0-.2,{x:'-=330'},.6,'in');

 // ---------- b2: two searches come up empty ----------
 const mag=(o,label)=>{const g=K.magnifier(S,{x:o.x,y:o.y,r:104,rot:o.rot});g.o.order=30;const tg=S.tag(label,{size:35,color:o.color||'gold',x:0,y:214,rot:-o.rot});g.add(tg);g.tg=tg;return g};
 const m1=mag({x:470,y:905,rot:34},'PubMed'),m2=mag({x:618,y:985,rot:-34},'Europe PMC');
 m1.from(tSe+.35,{x:-220,y:1240,rot:70},.7,'soft').to(tSe+1.15,{x:560,y:865},.7,'io').to(tNo-.05,{x:408,y:1042,rot:46},.6,'soft');
 m2.from(tSe+.5,{x:1300,y:760,rot:-80},.75,'soft').to(tSe+1.3,{x:560,y:1010},.6,'io').to(tNo-.05,{x:676,y:812,rot:-46},.6,'soft');
 S.sfx(tSe+.4,'slide',.5);
 m1.exit(B.b3.t0-.3,{x:-260,y:1200},.4,'in');m2.exit(B.b3.t0-.3,{x:1340,y:1200},.4,'in');

 // ---------- b3: zoom into the book under the strut, open it ----------
 const T3=B.b3.t0,tOld=at('b3','older'),tWes=at('b3','Weston'),tRab=at('b3','rabbit'),tExp=at('b3','experiments'),tLa=at('b3','lacked'),tCon=at('b3','controls');
 const bkS={s:3.35,x:0,y:-212};                                                               // book front sits near (540,1304) at rest
 RG.py=1300;RG.to(T3-.12,bkS,.85,'io');S.sfx(T3,'whoosh',.5);
 const T4=B.b4.t0,tCar=at('b4','careful'),tShown=at('b4','shown'),tCan=at('b4','cancer');
 RG.to(tWes-.05,{s:4.6,a:0},.4,'in');
 // open book in screen coordinates: gutter at x 540
 const BK=S.group({order:10,px:540,py:1306});
 const pageR='M540 1300 C600 1262 700 1258 1016 1284 L944 1002 C760 984 620 986 540 1012Z',pageL='M540 1300 C480 1262 380 1258 64 1284 L136 1002 C320 984 460 986 540 1012Z';
 const lines=(m,sd)=>c=>{const r=rng(sd);for(let j=0;j<11;j++){const v=(j+.7)/11.6,y=lerp(1012,1268,Math.pow(v,1.12)),a=lerp(22,28,v),b=lerp(372,440,v)*(j%5===4?.62:.94+r()*.06);c.strokeStyle='rgba(74,58,48,.34)';c.lineWidth=lerp(6,10,v);c.beginPath();c.moveTo(540+m*a,y+16);c.quadraticCurveTo(540+m*lerp(a,b,.4),y-4,540+m*b,y+3);c.stroke()}const g=c.createLinearGradient(540,0,540+m*110,0);g.addColorStop(0,'rgba(70,40,20,.5)');g.addColorStop(1,'rgba(70,40,20,0)');c.fillStyle=g;c.fillRect(m<0?430:540,980,110,330)};
 const pg={color:'#f3e6c9',to:'#e2cda2',lift:3,thick:0,rough:.8};
 const cvL=S.paper('M540 1322 L40 1306 L122 992 L540 1000Z',{color:'#7a4524',to:'#5a2f18',lift:16,thick:7,px:540}),cvR=S.paper('M540 1322 L1040 1306 L958 992 L540 1000Z',{color:'#7a4524',to:'#5a2f18',lift:16,thick:7,px:540});
 const stR=S.paper('M540 1312 C600 1276 700 1272 1022 1298 L948 1004 C760 988 620 990 540 1016Z',{color:'#cdb487',lift:3,thick:4,px:540}),stL=S.paper('M540 1312 C480 1276 380 1272 58 1298 L132 1004 C320 988 460 990 540 1016Z',{color:'#cdb487',lift:3,thick:4,px:540});
 const pR=S.paper(pageR,{...pg,px:540,paint:lines(1,3)}),pL=S.paper(pageL,{...pg,px:540,paint:lines(-1,8)});
 const front=S.paper('M540 1310 L1034 1296 L952 984 L540 990Z',{color:'#8a5029',to:'#663619',lift:14,thick:6,px:540,paint:c=>{c.strokeStyle='#e0ab45';c.lineWidth=7;c.stroke(P2('M572 1284 L1000 1272 L930 1006 L572 1012Z'));c.save();c.transform(1,-.02,-.12,.62,768,1150);word(c,'1923',0,44,150,'#e0ab45');c.restore()}});
 BK.add(cvR,cvL,stR,stL,pR,pL,front);
 const tOp=tWes+.38;for(const n of[cvL,stL,pL])n.set(-1,{flip:90}).show(tOp+.2).to(tOp+.2,{flip:0},.34,'out');front.to(tOp,{flip:90},.22,'in').hide(tOp+.22);
 BK.set(-1,{x:-247}).from(tWes-.02,{y:'+=300',s:.8},.42,'soft').to(tOp,{x:0},.5,'io');S.sfx(tWes,'slide',.6);S.sfx(tOp+.1,'flip',.8);

 // rabbits stand up from the page
 const RB=[[-134,-52],[-146,-96],[-132,-150],[-92,-190],[-36,-204],[20,-196],[58,-196],[78,-226],[104,-244],[134,-238],[158,-214],[166,-196],[156,-178],[128,-166],[108,-150],[104,-104],[104,-50],[122,-26],[128,-6],[112,0],[70,0],[60,-26],[52,-54],[20,-46],[-4,-40],[14,-24],[22,-6],[8,0],[-60,0],[-104,-4]],RBs=G.smooth(RB,true),EAR='M94 -232 C62 -262 34 -318 40 -366 C74 -350 112 -296 118 -240Z',EAR2='M112 -236 C96 -276 88 -330 104 -372 C130 -346 142 -286 134 -236Z';
 const rabbit=(x,y,s,tone,i)=>{const g=S.group({x,y,s});g.add(S.paper(G.blob(-146,-74,26,24,{seed:4+i,amp:.12,lobes:7}),{color:mix(tone,'white',.5),lift:4}),S.paper(EAR2,{color:mix(tone,'marrow',.35),lift:5}),S.paper(EAR,{color:tone,lift:6,paint:c=>{c.fillStyle='rgba(217,136,146,.75)';c.fill(P2('M96 -244 C74 -272 54 -314 56 -344 C80 -326 104 -286 108 -248Z'))}}),
   S.paper(RBs,{color:tone,to:mix(tone,'marrow',.42),lift:12,thick:5,rough:1,paint:c=>{c.strokeStyle='rgba(120,84,46,.42)';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-6,-44);c.bezierCurveTo(6,-120,-66,-140,-104,-104);c.stroke();c.beginPath();c.moveTo(58,-190);c.bezierCurveTo(76,-172,92,-160,112,-156);c.stroke();c.fillStyle='#2a1a18';c.beginPath();c.arc(126,-206,7.5,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(128.5,-209,2.4,0,TAU);c.fill();c.fillStyle='#d98892';c.beginPath();c.ellipse(161,-196,7,6,0,0,TAU);c.fill();c.strokeStyle='rgba(120,84,46,.45)';c.lineWidth=2;for(const a of[-6,4,14]){c.beginPath();c.moveTo(148,-186);c.lineTo(112,-186+a);c.stroke()}}}));
  // the tooth goes under the skin of the back: drop, then a skin patch with stitches closes over it
  const td=tExp-.1+i*.13,tt=S.paper(D.mini,{x:-42,y:-146,s:.74,rot:-12,color:'enamel',to:'#e2cfa4',lift:6,thick:3,px:0,py:0});tt.from(td,{y:'-=520',rot:120},.42,'in');
  const skp=ptsPath(G.blob(-42,-144,58,62,{seed:9+i,amp:.05})[0]),MN=P2(D.mini),sk=S.dyn((c,t)=>{const k=ease(t,td+.4,.28,'back');c.save();c.translate(-42,-144);c.scale(k,k);c.translate(42,144);c.fillStyle=mix(tone,'white',.28);c.fill(skp);c.lineWidth=3;c.strokeStyle='rgba(120,84,46,.35)';c.stroke(skp);c.save();c.translate(-42,-144);c.rotate(-12*RAD);c.scale(.76,.76);c.save();c.translate(5,8);c.fillStyle='rgba(96,62,32,.42)';c.fill(MN);c.restore();c.fillStyle='#fffdf4';c.fill(MN);c.lineWidth=3;c.strokeStyle='rgba(120,84,46,.5)';c.stroke(MN);c.restore();c.restore()});sk.show(td+.4);tt.hide(td+.5);
  const stc=S.dyn((c,t)=>{const k=ease(t,td+.5,.35);c.strokeStyle='#a8393f';c.lineWidth=4;c.lineCap='round';for(let q=0;q<6;q++){if(q/6>k)break;const a=(-150+q*24)*RAD,X=-42+Math.cos(a)*58,Y=-144+Math.sin(a)*62;c.beginPath();c.moveTo(X-Math.cos(a)*10,Y-Math.sin(a)*10);c.lineTo(X+Math.cos(a)*10,Y+Math.sin(a)*10);c.stroke()}});stc.show(td+.45);
  g.add(tt,sk,stc);if(i===0)S.sfx(td+.4,'pop',.5);g.to(td+.4,{sy:.94},.08,'out').to(td+.48,{sy:1},.4,'spring');return g};
 const rabs=[[196,'#f3e8d2'],[528,'#e3cda6'],[860,'#f0dfc0']].map(([x,c],i)=>{const g=rabbit(x,1256,.92,c,i);g.o.order=22;g.from(tRab+i*.12,{fold:88,y:'+=20'},.5,'back');return g});S.sfx(tRab,'flip',.6);
 // the comparison group that was never properly there: dashed outlines
 const rp=ptsPath(RBs[0]),dash=[196,528,860].map((x,i)=>S.dyn((c,t)=>{c.setLineDash([17,12]);c.lineDashOffset=-t*9;c.lineWidth=6;c.lineJoin='round';c.strokeStyle='#dbe7f8';c.fillStyle='#27324e';for(const q of[P2(EAR2),P2(EAR),rp]){c.fill(q);c.stroke(q)}c.setLineDash([])},{x,y:976,s:.9,order:8}).from(tLa+i*.16,{y:'+=210',a:0},.55,'soft'));S.sfx(tLa,'whoosh',.4);
 const ad=S.tag('animal data',{x:540,y:1298,size:40,color:'gold',order:26}).from(tRab+.15,{s:.4,a:0},.4,'back').sway({rot:1.5,period:3.4});
 S.cam.to(tWes,{s:1.05,y:30},.7,'io').to(tLa-.1,{s:1,y:0},.9,'io');
 for(const n of rabs)n.exit(T4-.18,{fold:88},.3,'in');dash.forEach(n=>n.exit(T4-.22,{a:0,y:'+=120'},.3,'in'));ad.exit(T4-.2,{s:.5,a:0},.25,'in');

 // ---------- b4: what Price wrote ----------
 const PG=S.group({order:14,px:540,py:1318});
 const ruled=[];for(let j=0;j<13;j++){const y=-292+j*47;ruled.push([y,j])}
 PG.add(S.paper(G.rect(78,612,944,700),{color:'#7a4524',to:'#5a2f18',lift:26,thick:8,rough:1}),S.paper(G.rect(98,626,912,672),{color:'#cdb487',lift:3,thick:5}),
  S.paper(G.rect(98,622,900,668),{color:'#f5e9ce',to:'#e6d3ab',lift:4,thick:2,rough:.8,paint:c=>{const w=[.96,1,.93,.98,.55,0,0,0,0,0,.92,1,.64];w.forEach((k,j)=>{if(!k)return;c.fillStyle='rgba(80,62,50,.30)';c.beginPath();c.roundRect(160,672+j*46,770*k,15,6);c.fill()});c.fillStyle='rgba(80,62,50,.75)';word(c,'392',930,1272,36,'rgba(80,62,50,.8)',600,'right');const g=c.createLinearGradient(98,0,190,0);g.addColorStop(0,'rgba(80,46,20,.42)');g.addColorStop(1,'rgba(80,46,20,0)');c.fillStyle=g;c.fillRect(98,622,92,680)}}));
 const gl=[0,1,2,3].map(j=>S.paper(G.rrect(160,902+j*46,770*[.94,1,.96,.9][j],15,6),{color:'#c0ab88',lift:0,shadow:0,thick:0,rim:0,px:160}));PG.add(...gl);gl.forEach((n,j)=>n.exit(tCar-.12+j*.05,{sx:.02,a:0},.3,'in'));
 const hi=[[150,884,730,108],[150,994,620,108]].map(([x,y,w,h],i)=>S.paper(G.poly([[x,y+8],[x+w,y],[x+w+10,y+h-8],[x-6,y+h]]),{color:'#f7cd57',to:'#f0b93a',lift:3,thick:0,rough:2.5,dir:'right'}));PG.add(...hi);
 hi[0].from(tCar,{wipe:0},.42,'io');hi[1].from(tCar+.36,{wipe:0},.42,'io');S.sfx(tCar,'slide',.7);
 const qt=[['\u201cvery careful',512,938],['not to say\u201d',456,1048]].map(([s,x,y],i)=>S.text(s,{x,y,size:114,color:'#1b2748',lift:7,order:15}));PG.add(...qt);qt[0].from(tCar+.12,{y:'+=26',a:0},.4,'back');qt[1].from(tCar+.48,{y:'+=26',a:0},.4,'back');
 PG.from(T4-.02,{sy:.12,y:'+=8'},.55,'soft');S.sfx(T4,'flip',.8);BK.exit(T4+.2,{y:'+=360'},.3,'in');
 S.cam.to(tCar+.2,{s:1.035,y:4},2,'sine').to(tShown-.1,{s:1,y:0},.5,'io');
 PG.to(tShown-.1,{sy:.06},.34,'in').exit(tShown+.18,{a:0},.12);S.sfx(tShown,'flip',.6);
 // back out: the closed book is still under the strut, then it slides away and the front sags
 RG.to(tWes+.6,{s:3.35},.01);RG.to(tShown+.02,{a:1},.16,'lin');RG.to(tShown+.12,{s:1,y:0},.62,'io');
 red.to(tCan,{bk:900},.7,'in');red.to(tCan+.16,{tilt:10.5},.9,'spring');S.sfx(tCan,'slide',.7);S.sfx(tCan+.3,'thud',.7);

 // ---------- b5: the rebuttal rolls in ----------
 const T5=B.b5.t0,tReb=at('b5','rebuttal');
 red.to(T5-.05,{turn:360,x:285,s:.79,tilt:7},.85,'io');blue.set(T5-.3,{x:1500,s:.79,dz:0});blue.to(tReb-.1,{x:795},.8,'soft');S.sfx(tReb,'slide',.9);
 blue.to(t45-.32,{x:540,s:1},.6,'io');red.to(t45-.36,{x:-420},.6,'io');S.sfx(t45,'thud',.7);S.sfx(tOne,'pop',.5);S.sfx(t13,'slide',.6);S.sfx(tHead,'tick',.5);
 S.cam.to(tHead,{s:1.05,y:-6},1.6,'sine').to(tB6,{s:1,y:0},.6,'io');

 // ---------- b6: behind the blue front, one small card; it opens into the numbers ----------
 blue.to(tB6,{turn:180},.8,'io');S.sfx(tB6,'whoosh',.9);
 const sc=S.paper(G.rect(-74,-94,148,188),{x:540,y:950,color:'cream',lift:20,thick:3,order:40,px:0,py:0,paint:c=>{card0(c,74,94,0);headNeck(c,0,26,.42,1)}});
 sc.show(tCard).to(tCard,{s:2.1,flip:86,y:968},.3,'in').hide(tCard+.3);
 const pan=S.paper(G.rrect(-476,-346,952,692,36),{x:540,y:970,color:'#1b2030',to:'#17223a',lift:26,thick:4,rough:.4,px:0,py:0,order:38});pan.from(tCard+.28,{s:.3,flip:-86},.42,'soft');blue.hide(tCard+.75);S.sfx(tCard+.1,'flip',.7);
 const X1=886,PXU=330,Xo=v=>X1+PXU*Math.log(v),tSig=at('b6','significant'),tCav=at('b6','caries'),tPro=at('b6','protective'),tUn=at('b6','untreated');
 const line1=S.paper(G.rrect(X1-4,712,8,540,4),{color:'cream',lift:4,thick:1,order:41,dir:'down'});line1.from(tCard+.55,{wipe:0},.4,'out');
 const nd=S.text('no difference',{x:X1-26,y:676,size:36,weight:600,color:'cream',order:41,lift:4}).from(tCard+.65,{a:0,y:'+=16'},.35);
 const icon=(x,y,o)=>{const n=S.group({x,y,order:42});n.add(S.paper(D.lowerMolar,{s:o.s,px:0,py:0,color:'enamel',lift:12,thick:4,paint:c=>tooth(c,{...o,s:1,shadow:0})}));return n};
 const i1=icon(188,812,{s:.42,pulp:'orange'}),i2=icon(188,1132,{s:.42,pulp:'pulp',caries:1});i1.from(tCard+.6,{s:.2,a:0},.45,'back');i2.from(tUn,{s:.2,a:0},.45,'back');
 const ci=(a,m,b,y,c,t0)=>{const g=S.group({order:43}),bar=S.paper(G.rrect(Xo(a),y-13,Xo(b)-Xo(a),26,13),{color:c,to:mix(c,'amber',.25),lift:8,thick:3,dir:'right'}),d=S.paper(G.ellipse(Xo(m),y,27),{color:c,lift:9,thick:3,paint:q=>{q.fillStyle='#17223a';q.beginPath();q.arc(Xo(m),y,11,0,TAU);q.fill()}});g.add(bar,d);bar.from(t0,{wipe:0},.6,'out');d.from(t0+.22,{s:0},.4,'back');S.sfx(t0,'slide',.6);return g};
 ci(.30,.55,1.01,858,'yellow',tSig-.12);ci(.19,.32,.55,1178,'steel',tCav);
 const nmid=(Xo(.30)+Xo(1.01))/2;
 const n1=S.text('0.30 to 1.01',{x:598,y:772,size:94,color:'yellow',order:44}).from(tSig,{y:'+=30',a:0},.45,'back');
 const l1=S.text('95% CI, includes no difference',{x:598,y:928,size:35,weight:600,color:'cream',order:44,lift:4}).from(tSig+.25,{a:0,y:'+=14'},.35);
 const n2=S.text('0.19 to 0.55',{x:598,y:1092,size:94,color:'steel',order:44}).from(tCav+.12,{y:'+=30',a:0},.45,'back');
 const hit=S.paper(G.ellipse(0,0,44),{x:X1,y:858,color:'yellow',a:.5,lift:0,shadow:0,thick:0,rim:0,order:42,px:0,py:0});hit.from(tSig+.42,{s:.3},.5,'out').exit(tSig+.75,{a:0,s:1.7},.45,'out');line1.to(tSig+.4,{x:'+=7'},.08,'out').to(tSig+.48,{x:'-=7'},.6,'spring');
 const ax=S.dyn(c=>{c.strokeStyle='#c9d3de';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-60,0);c.lineTo(-20,0);c.moveTo(-60,0);c.lineTo(-44,-13);c.moveTo(-60,0);c.lineTo(-44,13);c.stroke();word(c,'lower odds of cancer',-2,12,35,'steel',600,'left')},{x:448,y:1268,order:44});ax.from(tCav+.4,{a:0,x:'+=30'},.4,'out');
 // the paper shield tips over: bare cardboard behind
 const shF=S.paper(SHIELD,{x:226,y:1166,s:.76,color:'yellow',lift:16,thick:5,order:46,px:0,py:140,paint:c=>shield(c,{})}),shB=S.paper(SHIELD,{x:226,y:1166,s:.76,color:'#b98c57',to:'#94683a',lift:16,thick:5,order:46,px:0,py:140,paint:c=>{c.strokeStyle='rgba(80,48,20,.35)';c.lineWidth=3;for(let x=-120;x<130;x+=15){c.beginPath();c.moveTo(x,-140);c.lineTo(x,150);c.stroke()}c.fillStyle='#e6d3ab';c.save();c.rotate(-.5);c.fillRect(-70,-14,140,28);c.restore()}});
 shF.from(at('b6','looked'),{x:'-=300',rot:-30},.5,'back').to(tPro+.05,{flip:88},.24,'in').hide(tPro+.29);shB.set(-1,{flip:-88}).show(tPro+.29).to(tPro+.29,{flip:0},.22,'out').to(tPro+.45,{rot:-34,y:'+=34',x:'-=6'},.75,'bounce');S.sfx(tPro+.1,'flip',.6);S.sfx(tPro+.75,'thud',.5);
 const T7=B.b7.t0,chart=S.nodes.filter(n=>(n.o.order>=38&&n.o.order<=46)&&n!==sc);
 chart.forEach(n=>{const y=n.get('y',T7-.3);n.to(T7-.28,{y:'+=900'},.45,'in');n.t1=Math.min(n.t1,T7+.17)});S.sfx(T7-.2,'whoosh',.6);

 // ---------- b7: the crowd front is flown in ----------
 const tSwe=at('b7','Swedish'),t5m=at('b7','5'),tLink=at('b7','link'),tTo=at('b7','tooth'),tDi=at('b7','digestive'),tCs=at('b7','cancers'),CW=944,CHH=596;
 const crowdBg=baked(G.rect(-CW/2,0,CW,CHH),{color:'#1c2a4a',to:'#16223c',paint:c=>{c.strokeStyle='rgba(246,239,221,.55)';c.lineWidth=5;c.strokeRect(-CW/2+14,14,CW-28,CHH-28)}});
 const PER='M0 -58 C14 -58 23 -48 23 -35 C23 -22 13 -12 0 -12 C-13 -12 -23 -22 -23 -35 C-23 -48 -14 -58 0 -58Z M-31 40 C-31 6 -20 -9 0 -9 C20 -9 31 6 31 40Z',perB=baked(G.svg(PER),{color:'#4d8fdc',to:'#2f66b4',rim:1,res:1.6}),perY=baked(G.svg(PER),{color:'#fbd04f',to:'#e2a92c',rim:1,res:1.6});
 const tFill0=tSwe-.05,tFill1=at('b7','million')+.25;
 const crowdFace=(c,t)=>{put(c,crowdBg);for(let j=0;j<5;j++)for(let i=0;i<10;i++){const k=j*10+i,u=tFill0+(k/49)*(tFill1-tFill0-.3),s=ease(t,u,.3,'back');if(t<u)continue;const X=(i-4.5)*88,Y=196+j*80,b=1.6*Math.sin(t*1.7+k*1.3);c.save();c.translate(X,Y+b);c.scale(.73*s,.73*s);c.fillStyle='rgba(4,8,24,.45)';c.save();c.translate(5,8);c.fill(P2(PER));c.restore();put(c,j===2||i===3?perY:perB);c.restore()}
  if(t>t5m){const k=ease(t,t5m,.5,'back');c.save();c.globalAlpha=clamp((t-t5m)/.12);c.translate(-CW/2+48,96);c.scale(lerp(1.3,1,k),lerp(1.3,1,k));word(c,'5 million+',0,24,104,'enamel',700,'left');c.restore();c.globalAlpha=clamp((t-t5m-.25)/.25);word(c,'adults in',CW/2-46,74,37,'pale',600,'right');word(c,'each study',CW/2-46,116,37,'pale',600,'right');c.globalAlpha=1}};
 const bbW=backBg(CW,CHH),crowd=flat({W:CW,H:CHH,face:crowdFace,rear:c=>put(c,bbW),order:2,braces:false,ropes:true});
 crowd.from(T7-.18,{y:'-=760',turn:9},.8,'soft');S.sfx(T7,'slide',.5);S.sfx(t5m,'thud',.6);
 crowd.to(tLink-.05,{x:276,y:902,s:.485},.65,'io');
 // record tag: an infected root on file
 const TAG='M-150 -120 L-96 -176 L96 -176 L150 -120 L150 176 L-150 176Z';
 const tag=S.group({x:276,y:1128,order:6});
 const tagS=S.paper(G.add(G.svg(TAG),G.ellipse(0,-140,15)),{color:'cream',to:'#e8d9b8',lift:16,thick:4,px:0,py:0,paint:c=>{c.strokeStyle='#c08a3a';c.lineWidth=7;c.beginPath();c.arc(0,-140,22,0,TAU);c.stroke();tooth(c,{x:0,y:-14,s:.262,pulp:'pdl',lesion:1.25,shadow:.12});word(c,'Code 3051',0,154,46,'navy')}});
 const tagStr=S.dyn(c=>{c.strokeStyle='#d8b173';c.lineWidth=7;c.beginPath();c.moveTo(0,-140);c.lineTo(0,-236);c.stroke()});tag.add(tagS,tagStr);tag.sway({rot:1.3,period:3.2});
 tag.from(tTo-.05,{y:'-=360'},.6,'soft');S.sfx(tTo,'drop',.6);
 // torso with the organs in question
 const TX=790,TY=622,TR=S.group({x:TX,y:TY,order:4});
 const TORSO='M-56 -40 L-56 58 C-60 96 -110 104 -168 122 C-226 142 -244 190 -248 270 C-250 330 -232 360 -214 384 C-204 470 -206 560 -222 760 L222 760 C206 560 204 470 214 384 C232 360 250 330 248 270 C244 190 226 142 168 122 C110 104 60 96 56 58 L56 -40Z';
 const org={eso:G.strip([[0,-40],[-5,90],[-3,210],[12,300],[44,356]],[40,46]),sto:G.smooth([[26,366],[48,330],[76,292],[124,276],[168,304],[186,372],[178,448],[140,512],[76,548],[10,552],[-34,536],[-36,502],[6,496],[50,474],[70,434],[60,398]],true),duo:G.strip([[-30,520],[-84,508],[-126,542],[-132,604],[-94,650],[-30,652]],38),pan:G.smooth([[-104,560],[-70,540],[-30,562],[20,574],[84,570],[142,538],[186,494],[208,506],[206,540],[160,586],[96,618],[26,626],[-28,622],[-66,634],[-102,612]],true)};
 const dim={eso:'#a7707c',sto:'#b57d84',duo:'#8f6170',pan:'#b98a72'};
 TR.add(S.paper(TORSO,{color:'#3a63a8',to:'#24437c',lift:20,thick:5,paint:c=>{const g=c.createRadialGradient(20,400,30,20,400,330);g.addColorStop(0,'rgba(10,18,44,.55)');g.addColorStop(1,'rgba(10,18,44,0)');c.fillStyle=g;c.fillRect(-300,-40,600,820)}}));
 const lung='M-26 150 C-70 126 -130 150 -156 220 C-176 280 -174 330 -160 352 C-120 330 -70 330 -34 344 C-24 290 -22 210 -26 150Z';for(const m of[1,-1])TR.add(S.paper(G.tf(G.svg(lung),{sx:m}),{color:'#4a74b8',to:'#35599a',lift:3,thick:1,a:.75}));
 const oN={};const spots=(sd,box,k)=>c=>{const r=rng(sd);for(let i=0;i<46;i++){c.fillStyle=r()>.5?'rgba(255,235,220,.10)':'rgba(60,14,20,.12)';c.beginPath();c.ellipse(box[0]+r()*box[2],box[1]+r()*box[3],k*(.4+r()),k*(.3+r()*.6),r()*3,0,TAU);c.fill()}};
 for(const k of['duo','pan','eso','sto']){const b=G.bbox(org[k]);oN[k]=S.paper(org[k],{color:dim[k],to:mix(dim[k],'pdl',.3),lift:9,thick:4,paint:spots(k.length+b.w|0,[b.x,b.y,b.w,b.h],k==='pan'?15:22)});TR.add(oN[k])}
 const lit={};for(const k of['pan','eso']){const b=G.bbox(org[k]),gw=S.glow({x:b.x+b.w/2,y:b.y+b.h/2+(k==='eso'?60:0),r:210,color:'#ffbe3d',a:.0});lit[k+'G']=gw;lit[k]=S.paper(org[k],{color:'#fbd257',to:'#ec9f2b',lift:9,thick:4,paint:spots(3,[b.x,b.y,b.w,b.h],k==='pan'?15:20)});const i=TR.kids.indexOf(oN[k]);TR.add(gw,lit[k]);TR.kids.splice(i+1,0,...TR.kids.splice(-2));lit[k].from(tCs+(k==='eso'?0:.22),{a:0},.3,'out');gw.to(tCs+(k==='eso'?0:.22),{a:.75},.35,'out').to(tCs+.9,{a:.42},.6,'io')}
 TR.from(tDi-.35,{x:'+=560'},.65,'soft');S.sfx(tCs,'pop',.6);S.sfx(tDi-.3,'slide',.5);
 const lab=(s,x,y,t0,o={})=>S.tag(s,{x,y,size:36,order:9,...o}).from(t0,{s:.5,a:0},.35,'back');
 const lE=lab('esophagus',646,756,tCs+.05),lP=lab('pancreas',650,1292,tCs+.27);
 const link=S.dyn((c,t)=>{const k=ease(t,tDi-.1,.55,'io');if(k<=0)return;c.lineWidth=8;c.lineCap='round';c.setLineDash([2,16]);c.strokeStyle='#ffd27a';const go=(p)=>{const L=560;c.save();c.beginPath();c.rect(430,560,lerp(0,360,k),800);c.clip();c.stroke(P2(p));c.restore()};go('M436 1080 C560 1040 640 960 764 900');go('M436 1160 C520 1200 600 1210 700 1206')},{order:8});link.t0=tDi-.1;link.exit(B.b8.t0+.05,{a:0},.25);

 // ---------- b8: by cancer, by age, then turn the records around ----------
 const T8=B.b8.t0,tCa8=at('b8','cancer'),tAge=at('b8','age'),tRec=at('b8','records'),tSep=at('b8','separate'),tInf=at('b8','infection'),tTre=at('b8','treatment');
 tag.exit(T8-.05,{y:'-=300'},.4,'in');
 const lS=lab('stomach: no clear difference',648,1006,tCa8+.05,{color:'steel',size:34});
 oN.sto.to(tCa8-.05,{s:1.12},.3,'back').to(tCa8+.4,{s:1},.4,'io');
 const yg=person({x:168,y:1244,s:.86,color:'#f4c14e',hair:'#6a3c22',legs:'#8a5a1e',skin:'#e2ab82',order:7}),od=person({x:356,y:1244,s:.86,role:'old',color:'#a9b6cb',hair:'#e6eaf0',legs:'#6d7b95',skin:'#c4a28c',cane:true,order:7});
 yg.from(tCa8+.3,{y:'+=420'},.5,'soft');od.from(tCa8+.42,{y:'+=420'},.5,'soft');od.shadeTo(-1,.08,0);od.parts.arm.set(-1,{rot:-29});
 const aY=lab('under 50',164,1286,tAge,{size:36,order:12}),aO=lab('50 and up',368,1286,tAge+.15,{color:'steel',size:36,order:12});S.sfx(tAge,'pop',.4);
 const off=tRec-.12;for(const n of[yg,od,aY,aO])n.exit(off,{x:'-=560'},.4,'in');for(const n of[TR,lE,lP,lS])n.exit(off,{x:'+=620'},.4,'in');
 crowd.to(off,{x:540,y:FY-4,s:1},.6,'io');crowd.to(off+.12,{turn:180},.75,'io');S.sfx(off,'whoosh',.9);
 // same tag, now tied to a treated tooth and a pulled one
 const TG=S.group({x:540,y:866,order:12});TG.add(S.paper(G.add(G.svg(TAG),G.ellipse(0,-140,15)),{color:'cream',to:'#e8d9b8',lift:18,thick:4,px:0,py:0,paint:c=>{c.strokeStyle='#c08a3a';c.lineWidth=7;c.beginPath();c.arc(0,-140,22,0,TAU);c.stroke();tooth(c,{x:0,y:-14,s:.262,pulp:'pdl',lesion:1.25,shadow:.12});word(c,'Code 3051',0,154,46,'navy')}}),S.dyn(c=>{c.strokeStyle='#d8b173';c.lineWidth=7;c.beginPath();c.moveTo(0,-140);c.lineTo(0,-196);c.stroke()}));
 TG.from(tRec+.42,{y:'-=420'},.5,'soft').sway({rot:1,period:3});
 const blk=(x,pulled,t0)=>{const g=S.group({x,y:1058,s:.52,order:10}),BL='M-214 40 C-150 12 -60 26 0 34 C60 26 150 12 214 40 L214 330 C214 356 200 368 176 368 L-176 368 C-200 368 -214 356 -214 330Z',GUM='M-220 -28 C-170 -64 -140 -70 -116 -44 C-60 -30 60 -30 118 -44 C142 -70 172 -64 220 -28 L220 62 C150 84 -150 84 -220 62Z';
   g.add(S.paper(BL,{color:'bone',to:'#c79c5f',lift:16,thick:7,paint:c=>{const r=rng(5+x);for(let i=0;i<70;i++){c.fillStyle='rgba(150,104,54,.5)';c.beginPath();c.ellipse(-210+r()*420,60+r()*300,4+r()*11,3+r()*8,r()*3,0,TAU);c.fill()}}}));
   const les=S.paper(G.blob(-105,318,50,42,{seed:3}),{color:'red',to:'pulp',lift:1,rim:0,thick:0}),sock=S.paper([G.offset(G.svg(D.lowerMolar),7)[0].map(([a,b])=>[a,Math.max(b,18)])],{color:'pdl',lift:0,shadow:0,thick:0,rim:0});
   const tt=K.tooth(S,{x:0,y:0,s:1,pulp:pulled?'pdl':'orange'});if(pulled){g.add(les,sock,S.paper(GUM,{color:'gum',to:mix('gum','pulp',.22),lift:8,thick:4,paint:c=>{c.fillStyle='#5d2f2c';c.beginPath();c.ellipse(0,-32,104,16,0,0,TAU);c.fill()}}),tt);tt.to(t0+.28,{y:-330,rot:9},.55,'soft')}else g.add(les,sock,S.paper(GUM,{color:'gum',to:mix('gum','pulp',.22),lift:8,thick:4}),tt);g.from(t0,{y:'+=460'},.5,'soft');g.tt=tt;return g};
 const bL=blk(214,false,tRec+.5),bR=blk(866,true,tRec+.6);
 // one string from the same tag round the neck of each tooth
 const str2=S.dyn((c,t)=>{const k=ease(t,tRec+1.05,.45,'io');if(k<=0)return;c.lineCap='round';const Lq=[[[404,986],[350,1066],[282,1022]],[[676,936],[738,944],[794,886]]],loop=[[214,1024,66,13,2],[861,884,66,13,11]];for(const[w,q]of[[13,'rgba(20,10,10,.35)'],[8,'#f2bf47']])Lq.forEach((p,i)=>{const o=w>9?5:0;c.lineWidth=w;c.strokeStyle=q;c.beginPath();for(let j=0;j<=20;j++){const u=j/20*k,X=(1-u)**2*p[0][0]+2*u*(1-u)*p[1][0]+u*u*p[2][0],Y=(1-u)**2*p[0][1]+2*u*(1-u)*p[1][1]+u*u*p[2][1]+o;j?c.lineTo(X,Y):c.moveTo(X,Y)}c.stroke();const e=ease(t,tRec+1.4,.3);if(e>0){const[X,Y,a,b,rt]=loop[i];for(const d of[0,11]){c.beginPath();c.ellipse(X,Y+d+o,a,b,rt*RAD,i?Math.PI:0,i?Math.PI*(1-e):Math.PI*e,!!i);c.stroke()}}})},{order:11});str2.t0=tRec+1;
 const lb1=lab('root canal',214,1288,tInf,{order:14}),lb2=lab('pulled',866,1288,tInf+.12,{order:14,color:'steel'});
 const rip=K.crack(S,[[-14,186],[-2,160],[-16,132],[0,104],[-8,74]],{w:26,glow:false});TG.add(rip);rip.open(tSep,.42);TG.to(tSep,{rot:-3},.12,'out').to(tSep+.12,{rot:3},.14,'io').to(tSep+.3,{rot:0},.7,'spring');

 // ---------- b9: both fronts fall flat ----------
 const T9=B.b9.t0,tPv=at('b9','proven'),tGe=at('b9','evidence');
 for(const n of[TG,bL,bR,str2,lb1,lb2])n.exit(T9-.34,{y:'-=900'},.45,'in');crowd.exit(T9-.34,{y:'-=900'},.45,'in');S.sfx(T9-.3,'whoosh',.6);
 red.set(T9-.5,{turn:360,x:-420,s:.79,tilt:0,dz:0,shl:.3});red.to(T9-.2,{x:285},.65,'soft');
 const blue2=flat({face:blueFace,rear:blueBack,x:1500,order:-1});blue2.show(T9-.4).set(-1,{s:.79}).to(T9-.2,{x:795},.65,'soft');S.sfx(T9-.1,'slide',.7);
 const drop=(n,t,y)=>{n.to(t-.12,{fold2:1},.12,'lin').to(t-.1,{x:540,s:1.0},.62,'io').to(t,{tilt:90,shl:0},.62,fall);if(y)n.to(t+.2,{y:'-='+y},.3,'io')};
 drop(blue2,tPv,0);drop(red,tGe,21);S.sfx(tPv+.42,'thud',.9);S.sfx(tGe+.42,'thud',1);
 back.to(tGe,{a:.75,y:900},.8,'out').to(tGe+1.4,{a:.5},1.2,'io');
 const puff=t0=>{const r=rng(t0*7|0),q=[...Array(14)].map((_,i)=>[i%2?1:-1,r(),r(),r()]);const n=S.dyn((c,t)=>{const u=(t-t0)/1.1;if(u<0||u>1)return;for(const[m,a,b,d]of q){const X=540+m*(262+a*40+(40+d*150)*E.out(u)),Y=1244-b*26-(16+a*60)*E.out(u),R=(26+34*b)*(.6+1.1*u),g=c.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,`rgba(240,224,196,${.42*(1-u)})`);g.addColorStop(.6,`rgba(240,224,196,${.18*(1-u)})`);g.addColorStop(1,'rgba(240,224,196,0)');c.fillStyle=g;c.fillRect(X-R,Y-R,2*R,2*R)}},{order:3});n.t0=t0;n.t1=t0+1.12};puff(tPv+.43);puff(tGe+.43);

 // ---------- b10: the solid tooth ----------
 const T10=B.b10.t0,tTell=at('b10','Tell'),tPat=at('b10','patients'),tTr=at('b10','treat'),tIn=at('b10','infected'),tTo10=at('b10','tooth');
 const BL='M-236 44 C-168 14 -70 28 0 34 C70 28 168 14 236 44 L236 356 C236 384 222 396 196 396 L-196 396 C-222 396 -236 384 -236 356Z',GUM='M-240 -26 C-186 -66 -142 -72 -116 -44 C-60 -30 60 -30 118 -44 C144 -72 188 -66 240 -26 L240 64 C160 88 -160 88 -240 64Z';
 const HR=S.group({x:540,y:878,s:.84,order:4});
 const ang=t=>12*Math.sin((t-tGe)*1.05+.6);
 HR.add(S.dyn((c,t)=>{const a=ang(t),N=16;for(let k=N;k>0;k--){const X=k*a*.32,Y=-k*1.1;c.save();c.translate(X,Y);const f=k/N;c.fillStyle=mix('#c39a5e','#7d5a34',f);c.fill(P2(BL));c.fillStyle=mix('#c7707c','#8d4552',f);c.fill(P2(GUM));c.fillStyle=mix('#dccba8','#a8925f',f);c.save();c.beginPath();c.rect(-300,-400,600,420);c.clip();c.fill(P2(D.lowerMolar));c.restore();c.restore()}}));
 HR.add(S.paper(BL,{color:'bone',to:'#cba164',lift:10,thick:0,paint:c=>{const r=rng(12);for(let i=0;i<150;i++){const x=-230+r()*460,y=60+r()*330,k=4+r()*12;c.fillStyle='rgba(150,104,54,.55)';c.beginPath();c.ellipse(x,y,k,k*.7,r()*3,0,TAU);c.fill();c.fillStyle='rgba(96,58,28,.35)';c.beginPath();c.ellipse(x-1.5,y-2,k*.7,k*.42,r()*3,0,TAU);c.fill()}}}));
 const lesG=S.group({x:-104,y:322});const l1g=S.paper(G.blob(0,0,72,60,{seed:3,amp:.1}),{color:'red',to:'pulp',lift:1,rim:0,thick:0}),l2g=S.paper(G.blob(4,6,44,36,{seed:6,amp:.12}),{color:'#8d2329',to:'#5a161c',lift:0,shadow:0,rim:0,thick:0});lesG.add(l1g,l2g);HR.add(lesG);
 const lg=S.glow({x:-104,y:322,r:150,color:'#ff6a4d',a:0});HR.add(lg);
 // new bone closes in from the rim of the lesion
 const hr=rng(21),pores=[...Array(34)].map(()=>[hr()*TAU,Math.sqrt(hr()),3+hr()*7,hr()*3]),HB=ptsPath(G.blob(0,0,82,70,{seed:3,amp:.1})[0]);
 const heal=S.dyn((c,t)=>{const k=ease(t,tTo10+.2,1.2,'io');if(k<=0)return;const q=1-.5*k;c.save();c.translate(-104,322);c.beginPath();c.rect(-120,-120,240,240);c.ellipse(1,-5*k,74*q,61*q,.1,0,TAU,true);c.clip('evenodd');c.globalAlpha=clamp(k*5);c.fillStyle='#e6cb95';c.fill(HB);for(const[a,b,z,o]of pores){const X=Math.cos(a)*74*b,Y=Math.sin(a)*62*b;c.fillStyle='rgba(150,104,54,.55)';c.beginPath();c.ellipse(X,Y,z,z*.7,o,0,TAU);c.fill();c.fillStyle='rgba(96,58,28,.3)';c.beginPath();c.ellipse(X-1,Y-1.5,z*.7,z*.42,o,0,TAU);c.fill()}c.restore();c.save();c.translate(-104,322);c.globalAlpha=clamp(k*3);c.strokeStyle='rgba(255,243,210,.8)';c.lineWidth=5;c.beginPath();c.ellipse(1,-5*k,74*q,61*q,.1,0,TAU);c.stroke();c.restore()});HR.add(heal);
 HR.add(S.paper([G.offset(G.svg(D.lowerMolar),8)[0].map(([a,b])=>[a,Math.max(b,24)])],{color:'pdl',lift:0,shadow:0,thick:0,rim:0}));
 HR.add(S.paper(GUM,{color:'gum',to:mix('gum','pulp',.22),lift:8,thick:0}));
 const hT=K.tooth(S,{x:0,y:0,s:1,pulp:'pdl'});HR.add(hT);const gp=S.paper(D.lowerMolarPulp,{color:'orange',to:mix('orange','rust',.4),lift:0,shadow:0,thick:0,rim:0,dir:'up'});hT.add(gp);gp.set(-1,{wipe:0}).to(tTr,{wipe:1},1.0,'io').show(tTr);
 HR.from(tGe+.1,{y:'+=250',s:.7},.95,'soft');S.sfx(tTr,'slide',.7);
 HR.kids.slice(1).forEach(k=>k);
 lg.to(tIn,{a:.95},.3,'out').to(tIn+.45,{a:0},.7,'io');lesG.to(tIn,{s:1.12},.25,'out').to(tIn+.3,{s:1},.5,'spring');S.sfx(tIn,'pop',.5);
 const doc=person({x:948,y:1306,s:1.06,left:true,role:'clinician',color:'#f3ecdc',legs:'#2a54a0',hair:'#3a2a26',skin:'#c98f68'}),pt2=person({x:132,y:1306,s:1.06});
 doc.from(tTell-.25,{x:'+=330'},.65,'soft');pt2.from(at('b10','worried')-.05,{x:'-=330'},.65,'soft');
 doc.parts.arm.to(tTell+.35,{rot:-62},.5,'back').to(tTr-.1,{rot:-84},.5,'back').to(tTo10+.8,{rot:-40},.7,'io');doc.parts.head.to(tTr,{rot:-4},.4,'io');pt2.parts.head.to(tTr,{rot:-6},.5,'io');pt2.parts.arm.to(tPat+.2,{rot:-14},.4,'io');
 S.cam.to(tTr,{s:1.05,y:-6},1.8,'sine');
 S.coverAt=tN+1.15;
};
