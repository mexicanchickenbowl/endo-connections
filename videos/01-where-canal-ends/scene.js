// 01 Where does the canal end?  One root tip (150 px = 1 mm, origin at the root tip) beside one film.
// The canal is a real path in a plane that turns with the root (theta): turned flat to the film the side exit vanishes.
module.exports=(S,T)=>{
const{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,createCanvas,font}=T,B=S.B,at=(b,w,n)=>S.at(b,w,n),col=c=>PAL[c]||c;
S.world('house',{gx:930,gy:470});
const CUT=-2000;
const RAD=Math.PI/180;

// ---------- grain for the hand-drawn layers ----------
const grain=(()=>{const n=200,c=createCanvas(n,n),x=c.getContext('2d'),r=rng(77);for(let i=0;i<5200;i++){x.fillStyle=r()>.5?`rgba(255,255,255,${.05+r()*.12})`:`rgba(10,6,20,${.05+r()*.13})`;x.fillRect(r()*n,r()*n,1+r()*2.2,1+r()*1.4)}return c})();
let grainP=null;const dust=(c,a=.8)=>{grainP=grainP||c.createPattern(grain,'repeat');c.save();c.globalAlpha*=a;c.fillStyle=grainP;c.fillRect(-900,-1100,1800,1500);c.restore()};
const poly=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
// a shape cut into the sheet: colour, shadow from the upper-left lip, light on the lower-right lip
const recess=(c,p,fill,deep='rgba(38,6,10,.75)')=>{c.save();poly(c,p);c.clip();c.fillStyle=fill;c.fillRect(-900,-1100,1800,1500);dust(c,.7);c.shadowColor=deep;c.shadowBlur=13;c.shadowOffsetX=6;c.shadowOffsetY=8;c.fillStyle='#000';c.beginPath();c.rect(-1200,-1400,2400,2200);p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill('evenodd');c.restore();
 c.save();c.lineWidth=2.4;c.strokeStyle='rgba(74,20,18,.55)';poly(c,p);c.stroke();c.restore()};

// the art melts into the backdrop a little lower than the kit's own scrim, so the subline reads
{const m=createCanvas(1080,720),q=m.getContext('2d');let g=q.createLinearGradient(0,-60,160,1980);for(const[o,k]of[[0,'#8a5820'],[.16,'#a5702f'],[.33,'#7d552c'],[.46,'#41352f'],[.58,'#262b3b'],[.78,'#273a5d'],[1,'#31517f']])g.addColorStop(o,k);q.fillStyle=g;q.fillRect(0,0,1080,720);g=q.createRadialGradient(930,470,0,930,470,640);g.addColorStop(0,'rgba(226,168,58,.78)');g.addColorStop(.45,'rgba(214,150,48,.36)');g.addColorStop(1,'rgba(214,150,48,0)');q.fillStyle=g;q.fillRect(0,0,1080,720);
 q.globalCompositeOperation='destination-in';g=q.createLinearGradient(0,606,0,690);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,1080,720);S.dyn(x=>x.drawImage(m,0,0),{hud:true,order:19})}

// ---------- depth: three cut sheets open like a cave around the picture and turn a little at every beat ----------
S.glow({x:540,y:985,r:600,color:'#6f93d6',a:.42,z:-420});
const cave=[[372,280,'#463d48','#26365f',-340,3,.10],[466,366,'#363040','#1c294b',-270,6,.09],[560,456,'#27222b','#121a34',-200,9,.08]].map(([rx,ry,a,b,z,sd,amp],i)=>S.paper(G.add([[-800,-430],[800,-430],[800,600],[-800,600]].reduce((q,p)=>(q[0].push(p),q),[[]]),G.blob(0,0,rx,ry,{seed:sd,amp,lobes:5})),{x:540,y:985,color:a,to:b,gx:0,lift:34,thick:5,z,res:.7,rough:1.2,rim:0,edge:'ink',sh:.85,px:0,py:0,tex:.5}).sway({x:5+i*3,y:3,rot:.5,period:9+i*2,phase:i*.23}));
['b2','b3','b4','b5','b6','b7','b8','b9'].forEach((b,k)=>cave.forEach((q,i)=>q.to(B[b].t0-.15+i*.05,{rot:(k%2?1:-1)*(2+i*1.5),s:1+(k%3)*.03,x:540+(k%2?-1:1)*(8+i*9)},1.1,'soft')));
{const r=rng(8);for(let i=0;i<18;i++){const x=60+r()*960,y=760+r()*640;S.paper(G.blob(0,0,2.5+r()*3.5,2+r()*2.5,{seed:i+1,amp:.3}),{x,y,color:'gold',z:-180+r()*120,lift:3,thick:0,a:.55,rough:0}).to(0,{x:x+(r()-.5)*260,y:y-160-r()*260,rot:300*(r()-.5)},S.dur,'lin').sway({x:14,y:8,period:4+r()*4,phase:r()})}}

// ---------- geometry of the root and its canal ----------
const OUT=[[-226,-1050],[-220,-780],[-206,-540],[-182,-345],[-143,-190],[-90,-76],[-34,-14],[8,0],[52,-15],[98,-80],[143,-192],[182,-345],[207,-545],[221,-790],[226,-1050]];
const outline=G.smooth(OUT,false)[0],apexI=outline.reduce((b,p,i)=>p[1]>outline[b][1]?i:b,0);
const wall=(y,side=1)=>{const h=side>0?outline.slice(apexI):outline.slice(0,apexI+1).reverse();for(let i=1;i<h.length;i++)if(h[i][1]<=y){const a=h[i-1],b=h[i];return Math.abs(lerp(a[0],b[0],(y-a[1])/((b[1]-a[1])||1)))}return 226};
const FY=-150,FX=wall(FY); // foramen: 1 mm above the root tip, on the side wall
const SIDE=[[0,-1300],[0,-900],[0,-640],[3,-460],[17,-335],[56,-240],[FX,FY],[FX+44,FY+62],[FX+84,FY+122],[FX+122,FY+182],[FX+154,FY+236]],
 TIP=[[0,-1300],[0,-900],[0,-640],[3,-460],[6,-300],[7,-130],[8,0],[8,60],[8,120],[8,190],[8,250]],IF=6,N=14;
const cache={};
const path=b=>{const k=Math.round(clamp(b)*80);if(cache[k])return cache[k];const q=SIDE.map((p,i)=>[lerp(TIP[i][0],p[0],k/80),lerp(TIP[i][1],p[1],k/80)]),g=i=>q[clamp(i,0,q.length-1)],p=[];
 for(let i=0;i<q.length-1;i++)for(let j=0;j<N;j++){const t=j/N,t2=t*t,t3=t2*t,[a,b2,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];p.push([0,1].map(m=>.5*(2*b2[m]+(c[m]-a[m])*t+(2*a[m]-5*b2[m]+4*c[m]-d[m])*t2+(3*b2[m]-a[m]-3*c[m]+d[m])*t3)))}p.push(q[q.length-1]);
 const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return cache[k]={p,L,F:L[IF*N]}};
// point at distance d past the foramen (negative = still inside the canal)
const pt=(P,d)=>{const s=clamp(P.F+d,0,P.L[P.L.length-1]);let i=1;while(i<P.L.length-1&&P.L[i]<s)i++;const u=(s-P.L[i-1])/((P.L[i]-P.L[i-1])||1);return[lerp(P.p[i-1][0],P.p[i][0],u),lerp(P.p[i-1][1],P.p[i][1],u)]};
const tan=(P,d,k=1)=>{const a=pt(P,d-6),b=pt(P,d+6),x=(b[0]-a[0])*k,y=b[1]-a[1],L=Math.hypot(x,y)||1;return[x/L,y/L]};
const ribbon=(P,d0,d1,hw,k)=>{const a=[],b=[],n=Math.max(4,Math.round((d1-d0)/9));for(let i=0;i<=n;i++){const d=lerp(d0,d1,i/n),[x,y]=pt(P,d),[tx,ty]=tan(P,d,k),h=hw(d);a.push([x*k-ty*h,y+tx*h]);b.unshift([x*k+ty*h,y-tx*h])}return[...a,...b]};
const canalHW=(d,o)=>{const base=27+Math.max(0,-d-90)*.043;return base*(1-(o.pinch||0)*.6*Math.exp(-(((d-o.dc)/(o.sig||46))**2)))};
const fileHW=q=>Math.min(3+q*.55,9+q*.0125);

// ---------- the file: steel, fluted, red wherever it is past the foramen ----------
const drawFile=(c,P,tip,k,o={})=>{const d0=o.from??-1150,hw=d=>fileHW(tip-d),body=ribbon(P,d0,tip,hw,k);
 c.save();c.translate(6,9);c.fillStyle='rgba(20,4,10,.42)';poly(c,body);c.fill();c.restore();
 const seg=(a,b,base,hi,lo)=>{if(b-a<2)return;const r=ribbon(P,a,b,hw,k);c.save();poly(c,r);c.fillStyle=base;c.fill();c.clip();
  c.fillStyle=lo;poly(c,ribbon(P,a-4,b+4,d=>hw(d)*.5,k).map(([x,y],i,A)=>i<A.length/2?[x,y]:[x+60,y]));
  c.lineWidth=5;c.lineCap='butt';const ph=((tip%22)+22)%22;for(let d=a-22-((a-tip)%22);d<b+22;d+=22){const[x,y]=pt(P,d),[tx,ty]=tan(P,d,k),h=hw(d)+2;c.strokeStyle=lo;c.beginPath();c.moveTo(x*k-ty*h-tx*7,y+tx*h-ty*7);c.lineTo(x*k+ty*h+tx*7,y-tx*h+ty*7);c.stroke();c.strokeStyle=hi;c.lineWidth=2.4;c.beginPath();c.moveTo(x*k-ty*h-tx*1,y+tx*h-ty*1);c.lineTo(x*k+ty*h+tx*13,y-tx*h+ty*13);c.stroke();c.lineWidth=5}
  c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=3;c.beginPath();for(let d=a;d<=b;d+=8){const[x,y]=pt(P,d),[tx,ty]=tan(P,d,k),h=hw(d)*.55;d===a?c.moveTo(x*k+ty*h,y-tx*h):c.lineTo(x*k+ty*h,y-tx*h)}c.stroke();c.restore();
  c.save();c.lineWidth=2.2;c.strokeStyle='rgba(16,20,44,.6)';poly(c,r);c.stroke();c.restore()};
 seg(d0,Math.min(tip,2),'#c6d3e4','rgba(255,255,255,.8)','rgba(70,92,130,.75)');if(tip>0){const r=ribbon(P,-6,tip,d=>hw(d),k);c.save();c.lineJoin='round';c.lineWidth=9;c.strokeStyle='rgba(255,246,226,.95)';poly(c,r);c.stroke();c.restore();seg(0,tip,'#e8443f','rgba(255,190,170,.85)','rgba(130,14,24,.7)')}};

// ---------- hero root ----------
const hero=S.group({x:540,y:1200,z:0});hero.set(-1,{theta:0,bend:1,tip:100,pinch:0,dc:-75,hot:0,cy:CUT});
const hp=(p,t)=>hero.get(p,t),hk=t=>Math.sin(hp('theta',t)*RAD);
const inner=[...G.smooth(OUT.map(([x,y])=>[x*(y<-700?.93:.89),y<-60?y-14:y-26-(1-Math.abs(x)/60)*10]),false)[0]];
const lines=rng(12),cem=[...Array(26)].map((_,i)=>[-1040+i*42+lines()*12,lines()]);
const rootOut=S.paper([outline],{color:'#dcb876',to:'#b98f52',lift:20,thick:6,px:8,py:0,res:1.5,rough:1.2,paint:c=>{c.strokeStyle='rgba(112,70,30,.28)';c.lineWidth=3;for(const[y,k]of cem){c.beginPath();c.moveTo(-240,y-20);c.quadraticCurveTo(0,y+34+k*10,240,y-22);c.stroke()}}});
const rootIn=S.paper([inner],{color:'#f6e2b4',to:'#e6c389',lift:2,thick:0,rim:-1,px:8,py:0,res:1.5,rough:1,shadow:0,paint:c=>{const P=path(1);c.lineWidth=1.6;for(let i=0;i<72;i++){const y=-1020+i*15;for(const s of[-1,1]){c.strokeStyle=`rgba(150,100,48,${.10+.10*((i*7)%5)/5})`;c.beginPath();c.moveTo(s*30,y);c.bezierCurveTo(s*90,y+4,s*130,y+34,s*230,y+38);c.stroke()}}}});
const surf=S.dyn((c,t)=>{const th=hp('theta',t),w=rootOut.get('sx',t);c.save();const cy=hp('cy',t);c.beginPath();c.rect(-600,cy,1200,1400-cy);c.clip();poly(c,inner.map(([x,y])=>[8+(x-8)*w,y]));c.clip();c.lineWidth=5;for(let i=0;i<9;i++){const a=(i*40+17+th)*RAD,co=Math.cos(a);if(co<=.05)continue;c.strokeStyle=`rgba(140,92,42,${.2*co})`;c.beginPath();for(let y=-1040;y<=-60;y+=40){const x=wall(y)*.9*Math.sin(a)*w;y===-1040?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}c.restore()});
const canal=S.dyn((c,t)=>{const P=path(hp('bend',t)),k=hk(t),w=rootOut.get('sx',t),o={pinch:hp('pinch',t),dc:hp('dc',t)},b=hp('bend',t);c.save();const cy=hp('cy',t);c.beginPath();c.rect(-600,cy,1200,1400-cy);c.clip();poly(c,outline.map(([x,y])=>[8+(x-8)*w,y]));c.clip();const r=ribbon(P,-1000,lerp(4,34,b*k),d=>canalHW(d,o),k),g=c.createLinearGradient(0,-900,0,0);g.addColorStop(0,'#b83f3a');g.addColorStop(1,'#d8574c');recess(c,r,g);
 const co=Math.sqrt(1-k*k)*b;if(co>.12){const[x,y]=pt(P,0);c.fillStyle='#6d1c1e';c.beginPath();c.ellipse(x*k,y,30*co,30,0,0,7);c.fill();c.strokeStyle='rgba(255,226,170,.7)';c.lineWidth=3;c.stroke()}c.restore()});
const file=S.dyn((c,t)=>{const tip=hp('tip',t);if(tip<-1050)return;drawFile(c,path(hp('bend',t)),tip,hk(t))});
const flash=S.dyn((c,t)=>{const h=hp('hot',t);if(h<=.01)return;const[x,y]=pt(path(hp('bend',t)),Math.max(0,hp('tip',t)-22)),k=hk(t),R=60+45*h,g=c.createRadialGradient(x*k,y,0,x*k,y,R);g.addColorStop(0,`rgba(255,120,90,${.6*h})`);g.addColorStop(1,'rgba(255,90,70,0)');c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(x*k-R,y-R,2*R,2*R);c.globalCompositeOperation='source-over'});
const cutLine=S.dyn((c,t)=>{const y=hp('cy',t);if(y<-1040)return;const W=wall(y);c.fillStyle='#fff3d2';c.beginPath();c.ellipse(4,y+2,W+1,11,0,0,7);c.fill();c.strokeStyle='rgba(120,78,36,.55)';c.lineWidth=2.5;c.stroke();const h=canalHW(y-FY-20,{dc:0});c.fillStyle='#a5332f';c.beginPath();c.ellipse(1,y+2,h,7,0,0,7);c.fill()});
hero.add(rootOut,rootIn,surf,canal,cutLine,file,flash);
const follow=(n,f)=>{const g=n.get.bind(n);n.get=(p,t)=>p==='x'?f(t)[0]:p==='y'?f(t)[1]:g(p,t);return n};
const onPath=(n,prop)=>follow(n,t=>{const[x,y]=pt(path(hp('bend',t)),hp(prop,t));return[x*hk(t),y]});
const mkRing=(prop,r=50,w=12)=>{const q=onPath(S.paper(G.add(G.ellipse(0,0,r),G.ellipse(0,0,r-w)),{color:'gold',to:'gold2',lift:10,thick:4,px:0,py:0,rough:.4}),prop);hero.add(q);return q};
const sheets=[rootOut,rootIn];for(const q of sheets)q.set(-1,{sx:.84});
const turn=(t,a,d,e='io')=>{hero.to(t,{theta:a},d,e);for(const q of sheets)q.to(t,{sx:lerp(.84,1,Math.abs(Math.sin(a*RAD)))},d,e)};
for(const q of sheets){const g=q.get.bind(q),b=G.bbox(q.shape),pad=10+(q.o.thick??3),y0=b.y-pad,h=b.h+2*pad;q.get=(p,t)=>p==='wipe'?clamp((y0+h-hp('cy',t))/h):g(p,t)}
const cut=(t,y,d)=>{if(y===null)hero.set(t,{cy:CUT});else hero.set(t-.01,{cy:-1040}).to(t,{cy:y},d,'io')};
const tipXY=t=>{const[x,y]=pt(path(hp('bend',t)),hp('tip',t)),s=hp('s',t);return[hp('x',t)+x*hk(t)*s,hp('y',t)+y*s]};

// ---------- bone with a socket, cut in two halves that open and close around the root ----------
const PD=24,sock=G.offset([outline],-PD)[0][3]&&(()=>{const a=G.offset([outline],PD)[0],b=G.offset([outline],-PD)[0];return G.bbox([a]).w>G.bbox([b]).w?a:b})(),sI=sock.reduce((b,p,i)=>p[1]>sock[b][1]?i:b,0),sL=sock.slice(0,sI+1),sR=sock.slice(sI);
const holes=(()=>{const r=rng(41),seeds=[],o=[];for(let y=-800;y<470;y+=70)for(let x=-960;x<640;x+=80)seeds.push([x+(Math.round((y+800)/70)%2?40:0)+(r()-.5)*66,y+(r()-.5)*54]);
 const near=(x,y)=>{let m=1e9,q=0;for(let i=0;i<sock.length;i+=2){const d=Math.hypot(sock[i][0]-x,sock[i][1]-y);if(d<m){m=d;q=i}}return[m,sock[q]]},ins=(x,y)=>y<PD&&Math.abs(x-8)<wall(Math.min(-1,y))+PD*(y<-60?1:.6);
 for(const[X,Y]of seeds){if(ins(X,Y)||near(X,Y)[0]<30||r()<.05)continue;let q=[[X-100,Y-100],[X+100,Y-100],[X+100,Y+100],[X-100,Y+100]];
  for(const[u,v]of seeds){const dx=u-X,dy=v-Y,L=Math.hypot(dx,dy);if(!L||L>230)continue;const f=p=>((p[0]-X)*dx+(p[1]-Y)*dy)/L-(L/2-6-3*Math.sin(X+v)),n=[];for(let i=0;i<q.length;i++){const A=q[i],C=q[(i+1)%q.length],fa=f(A),fb=f(C);if(fa<=0)n.push(A);if(fa*fb<0){const w=fa/(fa-fb);n.push([lerp(A[0],C[0],w),lerp(A[1],C[1],w)])}}q=n;if(q.length<3)break}
  if(q.length<3)continue;for(let k=0;k<3;k++)q=q.flatMap((A,i)=>{const C=q[(i+1)%q.length];return[[lerp(A[0],C[0],.25),lerp(A[1],C[1],.25)],[lerp(A[0],C[0],.75),lerp(A[1],C[1],.75)]]});
  q=q.map(([x,y])=>{const[m,s]=near(x,y),i=ins(x,y);if(m>31&&!i)return[x,y];const k=(i?-1:1)*31/(m||1);return[s[0]+(x-s[0])*k,s[1]+(y-s[1])*k]});for(let k=0;k<4;k++)q=q.map((p,i)=>{const a=q[(i-1+q.length)%q.length],b=q[(i+1)%q.length];return[(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4]});let A=0,Pm=0;q.forEach((p,i)=>{const c=q[(i+1)%q.length];A+=p[0]*c[1]-c[0]*p[1];Pm+=Math.hypot(p[0]-c[0],p[1]-c[1])});if(Math.abs(A)/2>620&&2*Math.PI*Math.abs(A)/Pm/Pm>.66&&!q.some(([x,y])=>ins(x,y)||near(x,y)[0]<22))o.push(q)}return o})();
const boneShade=c=>{const g=c.createRadialGradient(8,-330,290,8,-330,960);g.addColorStop(0,'rgba(52,22,14,0)');g.addColorStop(1,'rgba(52,22,14,.5)');c.fillStyle=g;c.fillRect(-900,-1050,1460,1480)};
const bonePaint=c=>{c.lineWidth=20;c.strokeStyle='rgba(255,242,212,.7)';c.beginPath();sock.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();const r=rng(9);for(let i=0;i<520;i++){c.fillStyle=r()>.5?'rgba(120,78,36,.20)':'rgba(255,240,205,.22)';c.beginPath();c.ellipse(-880+r()*1440,-760+r()*1130,2+r()*4,1.5+r()*2.5,r()*3,0,7);c.fill()}boneShade(c)};
const LO=[[-900,-1050],...sL,[sock[sI][0],420],[-900,420]],RO=[...sR,[560,-1050],[560,420],[sock[sI][0],420]],cx=q=>q.reduce((a,p)=>a+p[0],0)/q.length;
const boneC={color:'#e6c48e',to:'#cfa468',lift:12,thick:6,res:1,rough:1.4,px:0,py:0,paint:bonePaint},site=S.group({x:540,y:1200,z:-40});
const back=S.paper([[[-900,-1050],[560,-1050],[560,420],[-900,420]]],{color:'#bd8352',to:'#9a6240',lift:0,thick:0,shadow:0,rim:0,px:0,py:0,res:1,rough:0,paint:boneShade});
const pdl=S.paper([sock],{color:'pdl',lift:0,thick:0,shadow:0,rim:0,px:0,py:0,res:1,paint:c=>{c.lineWidth=2.2;for(let i=2;i<sock.length-2;i+=2){const[x,y]=sock[i],[u,v]=sock[i+2],L=Math.hypot(u-x,v-y)||1;c.strokeStyle=i%4?'rgba(217,136,146,.5)':'rgba(199,74,66,.45)';c.beginPath();c.moveTo(x,y);c.lineTo(x+(v-y)/L*34+3,y-(u-x)/L*34-6);c.moveTo(x,y);c.lineTo(x-(v-y)/L*34+3,y+(u-x)/L*34-6);c.stroke()}}});
const boneAll=S.paper([[[-900,-1050],...sL.slice(0,-1),...sR,[560,-1050],[560,420],[-900,420]],...holes],boneC);
const half=(o,sgn)=>{const g=S.group({});const bk=S.paper([o],{color:'#bd8352',to:'#9a6240',lift:12,thick:4,px:0,py:0,res:1,rough:1,paint:boneShade}),f=S.paper([o,...holes.filter(h=>h.every(p=>(p[0]-8)*sgn>6))],{...boneC,lift:4});g.add(bk,f);return g},hL=half(LO,-1),hR=half(RO,1);
site.add(back,pdl,boneAll,hL,hR);for(const q of[hL,hR])q.a0=0;
const solid=[back,pdl,boneAll];
const openBone=t=>{for(const q of solid)q.hide(t);hL.show(t).to(t,{x:-980,rot:3},.62,'in').hide(t+.62);hR.show(t).to(t,{x:760,rot:-3},.62,'in').hide(t+.62)};

// ---------- films ----------
const FW=212,FT=-540,FB=78;
const radiograph=bone=>{const w=2*FW,h=FB-FT,c=createCanvas(w*1.5,h*1.5),x=c.getContext('2d'),r=rng(bone?31:32),k=.84,fo=outline.map(([a,b])=>[8+(a-8)*k,b]),of=d=>{const A=G.offset([fo],d)[0],Z=G.offset([fo],-d)[0];return G.bbox([A]).w>G.bbox([Z]).w?A:Z};x.scale(1.5,1.5);x.translate(FW,-FT);
 x.fillStyle=bone?'#23375c':'#0f1a33';x.fillRect(-FW,FT,w,h);
 if(bone){for(let i=0;i<520;i++){const a=-FW+r()*w,b=FT+r()*h,l=10+r()*26,q=r()*3.14;x.strokeStyle=r()>.42?`rgba(150,178,222,${.10+r()*.22})`:`rgba(8,14,34,${.18+r()*.3})`;x.lineWidth=2+r()*4;x.lineCap='round';x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+Math.cos(q)*l*.6+r()*8,b+Math.sin(q)*l*.6-r()*8,a+Math.cos(q)*l,b+Math.sin(q)*l);x.stroke()}
  x.lineWidth=9;x.strokeStyle='rgba(196,214,242,.75)';poly(x,of(24));x.stroke();x.fillStyle='#0a1228';poly(x,of(19));x.fill()}
 const g=x.createLinearGradient(-190,0,190,0);g.addColorStop(0,'#7f98c0');g.addColorStop(.3,'#b4c5e0');g.addColorStop(.72,'#a9bbd9');g.addColorStop(1,'#6f89b4');x.fillStyle=g;poly(x,fo);x.fill();x.save();x.clip();x.strokeStyle='rgba(228,238,252,.6)';x.lineWidth=9;poly(x,fo);x.stroke();
 const P=path(1),cn=ribbon(P,-1000,-10,d=>canalHW(d,{dc:0})*.9,0);x.shadowColor='rgba(40,62,104,.9)';x.shadowBlur=16;const cg=x.createLinearGradient(0,-560,0,-150);cg.addColorStop(0,'rgba(44,66,108,.85)');cg.addColorStop(.6,'rgba(60,84,128,.55)');cg.addColorStop(.96,'rgba(80,104,150,0)');x.fillStyle=cg;poly(x,cn);x.fill();x.restore();
 const out=createCanvas(c.width,c.height),y=out.getContext('2d');y.filter='blur(2px)';y.drawImage(c,0,0);return out};
const T84=84,TB=(()=>{const P=path(1),y=pt(P,T84)[1]-150;let d=T84;while(pt(P,d)[1]>y)d-=.5;return d})(); // file tip before and after stepping back 1 mm
const mkFilm=(bone)=>{const g=S.group({x:540,y:1200,z:24}),im=radiograph(bone),m=16,win=G.rrect(-FW,FT,2*FW,FB-FT,20);g.set(-1,{exp:1,err:0,gap:0,sub:0});
 const frame=S.paper(G.rrect(-FW-m,FT-m,2*FW+2*m,FB-FT+2*m,32),{color:'#dfe7f3',to:'#a9bbd8',lift:26,thick:6,rough:.5,px:0,py:-240}),glass=S.paper(win,{color:'#0f1a33',to:'#152444',lift:0,thick:0,rim:-1,rough:.3,shadow:0,px:0,py:-240}),
 print=S.paper(win,{color:'#23375c',lift:0,thick:0,rim:0,rough:.3,shadow:0,lit:.5,tex:.45,dir:'left',px:0,py:-240,paint:c=>c.drawImage(im,-FW,FT,2*FW,FB-FT)});
 const cg=print.get.bind(print);print.get=(p,t)=>p==='wipe'?g.get('exp',t):cg(p,t);
 const fl=S.dyn((c,t)=>{const e=g.get('exp',t);if(e<=0)return;const P=path(1),tip=hp('ftip',t)||hp('tip',t),[,y]=pt(P,tip),er=g.get('err',t);if(y<FT)return;c.save();c.beginPath();c.rect(-FW+2*FW*(1-e),FT,2*FW*e,FB-FT);c.clip();const L=y-FT+20,b=[],a=[];for(let i=0;i<=30;i++){const q=L*i/30,h=fileHW(q);a.push([-h,y-q]);b.unshift([h,y-q])}
   c.shadowColor='rgba(235,244,255,.75)';c.shadowBlur=14;c.fillStyle='#fffdf6';poly(c,[...a,...b]);c.fill();c.shadowBlur=0;c.save();poly(c,[...a,...b]);c.clip();c.strokeStyle='rgba(130,150,190,.5)';c.lineWidth=3.5;for(let q=0;q<L;q+=20){c.beginPath();c.moveTo(-26,y-q+7);c.lineTo(26,y-q-7);c.stroke()}
   if(er>0&&y>0){c.fillStyle=`rgba(232,58,56,${er})`;c.fillRect(-60,-2,120,y+30)}c.restore();
   if(er>0&&y>0){c.globalAlpha*=er;c.shadowColor='rgba(255,70,60,.9)';c.shadowBlur=26;c.strokeStyle='rgba(255,120,100,.85)';c.lineWidth=3;poly(c,[...a.filter(p=>p[1]>-2),...b.filter(p=>p[1]>-2)]);c.stroke()}
   c.restore()});
 // gold bracket under the file tip: the gap that makes the file look short
 const gap=S.dyn((c,t)=>{const q=g.get('gap',t);if(q<=0)return;const[,y]=pt(path(1),hp('tip',t)),y0=y+12,y1=0;if(y1-y0<14)return;const m0=(y0+y1)/2,h=(y1-y0)/2*q;c.lineCap='round';for(const[w,k]of[[17,'#14213f'],[9,PAL.yellow]]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(0,m0-h);c.lineTo(0,m0+h);c.moveTo(-24*q,m0-h);c.lineTo(24*q,m0-h);c.moveTo(-24*q,m0+h);c.lineTo(24*q,m0+h);c.stroke()}});
 // step back by exactly 150 px = 1 mm: old tip level, then an arrow up to the new one
 const step=S.dyn((c,t)=>{const q=g.get('sub',t);if(q<=0)return;const y0=pt(path(1),T84)[1],y1=y0-150*Math.min(1,q),x=-66;c.lineCap='round';c.setLineDash([12,13]);for(const[w,k]of[[11,'#14213f'],[5,'#fffdf6']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(-104,y0);c.lineTo(20,y0);c.stroke()}c.setLineDash([]);if(y0-y1<30)return;for(const[w,k]of[[21,'#14213f'],[11,PAL.yellow]]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(x,y0-12);c.lineTo(x,y1+12);c.moveTo(x-22,y1+32);c.lineTo(x,y1+8);c.lineTo(x+22,y1+32);c.stroke()}});
 g.add(frame,glass,print,fl,gap,step);g.frame=frame;g.tipXY=t=>{const[,y]=pt(path(1),hp('tip',t)),s=g.get('s',t);return[g.get('x',t),g.get('y',t)+y*s]};return g};
// thin gold line: same height, same file
const level=(f,t0,t1,z=30)=>{const n=S.dyn((c,t)=>{const p=n.get('m',t);if(p<=0)return;const a=f.tipXY(t),b=tipXY(t),x0=b[0]-lerp(16,58,clamp((20-hp('tip',t))/45)),x1=lerp(x0,a[0]+24,p);c.lineCap='round';c.setLineDash([20,15]);for(const[w,s]of[[11,'rgba(8,12,28,.5)'],[6,PAL.yellow]]){c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.moveTo(x0,b[1]);c.lineTo(x1,b[1]);c.stroke()}c.setLineDash([]);},{z});n.show(t0).set(-1,{m:0}).to(t0,{m:1},.5,'out');if(t1!==undefined)n.exit(t1,{a:0},.25);return n};

// ================= b1  the film says short; turn the root and it is through =================
S.headline('b5',{text:'2026:\na minority'});S.headline('b3',{text:'The side\nexit'});S.headline('b10',{text:'Stop just\ninside'});S.headline('b1',{sub:'Where does the canal really end?'});
const f1=mkFilm(true),tS=at('b1','short'),tP=B.b1.words[3].t1+.02,tA=at('b1','already'),tF=at('b1','foramen');
// frame 0 already shows the payoff: the red tip is out through the side. Then the film slaps down over it and says 'short'.
hero.set(-1,{theta:90,tip:40,hot:.9}).to(-.35,{tip:T84},.7,'out').to(.1,{hot:.25},.5);for(const q of sheets)q.set(-1,{sx:1});
f1.set(-1,{s:1.06,x:-130,y:1130,rot:-19}).to(-.4,{x:540,y:1216},.92,'io').to(-.25,{rot:3.4},.8,'io').to(.55,{rot:1.6},.5,'soft').to(.52,{s:1.03},.14,'out').to(.66,{s:1.06},.3,'soft');f1.frame.set(-1,{lift:60}).to(.05,{lift:20},.47,'in');S.sfx(.02,'whoosh',.6);S.sfx(.5,'thud',.7);
f1.to(at('b1','looks')-.02,{gap:1},.42,'back');S.sfx(at('b1','looks'),'tick',.8);f1.to(tS+.02,{rot:-1.4},.16,'out').to(tS+.18,{rot:.6},.2,'sine');
f1.to(tP,{x:278,s:1,y:1200},.85,'soft').to(tP,{rot:-9},.3,'out').to(tP+.32,{rot:0},.6,'soft').to(tP,{flip:-48},.28,'out').to(tP+.28,{flip:0},.55,'soft');f1.frame.to(tP,{lift:58},.25,'out').to(tP+.35,{lift:26},.5);S.sfx(tP,'flip',.9);
for(const g of[hero,site])g.to(tP,{x:760},.85,'soft');
S.sfx(tP+.25,'whoosh',.5);
hero.to(tA,{hot:.6},.25,'out').to(tA+.25,{hot:.15},.4).to(tF-.05,{hot:1},.18,'out').to(tF+.15,{hot:.25},.6);
hero.set(-1,{r1:0});const ring1=mkRing('r1',62,13).from(tF-.08,{s:2.4,a:0},.42,'back');S.sfx(tF-.06,'pop',.8);S.sfx(tA,'tick',.7);
const lv1=level(f1,tF+.12,B.b2.t0-.12);
S.cam.set(-1,{s:1.09,y:6}).to(-.1,{s:1,y:0},.9,'soft').to(tP+.15,{s:1.045,x:2,y:10},1.7,'sine').to(B.b2.t0-.1,{s:1,x:0,y:0},.7,'io');

// ================= b2  51 of 100 premolar canals =================
const t2=B.b2.t0-.08;openBone(t2);ring1.exit(t2-.02,{a:0,s:1.5},.2);
const GX=434,GY=688,DX=64.2,DY=63.4,MS=.086,GC=-183,mo=G.smooth([[-206,-700],...OUT.slice(2,-2).map(p=>[p[0],Math.max(p[1],-680)]),[210,-700]],false)[0],face=c=>{c.beginPath();c.roundRect(-23,-24.5,46,49,5)},
 mini=on=>S.paper(G.rrect(-27,-28.5,54,57,8),{color:on?'yellow':'#dfe7f3',to:on?'gold2':'#a9bbd8',lift:8,thick:3,rough:.3,res:3,px:0,py:0,paint:c=>{const P=path(1);if(!on){c.fillStyle='#1c2d52';face(c);c.fill()}c.save();face(c);c.clip();c.translate(on?-4:0,18);c.scale(MS,MS);c.lineJoin='round';
  poly(c,mo);c.lineWidth=on?46:70;c.strokeStyle=on?'#7a4a1c':'#0a1228';c.stroke();c.fillStyle=on?'#f8e8c4':'#a9bbd9';c.fill();poly(c,ribbon(P,-1000,on?20:-60,d=>46+Math.max(0,-d)*.03,on?1:0));c.fillStyle=on?'#b8382f':'#5f769f';c.fill();
  c.fillStyle='#fffdf6';poly(c,ribbon(P,-1000,on?6:-20,()=>on?19:22,on?1:0));c.fill();if(on){const r=ribbon(P,0,160,()=>30,1);poly(c,r);c.lineWidth=26;c.strokeStyle='#fff6e2';c.stroke();c.fillStyle='#d81f22';c.fill()}c.restore()}});
const pOff=mini(false),pOn=mini(true),grid=S.group({x:GC,z:4,order:21,px:GX,py:GY});pOff.hide(-9);pOn.hide(-9);
const clone=(p,x,y)=>{const n=S.paper(p.shape,{x,y,px:0,py:0,lift:8});n.bake=()=>p.bake();return n};
const tH=at('b2','half'),tFs=at('b2','films'),off=[],on=[];
// pull back from the one film to a hundred: film and grid share one move, so the film becomes the first card
const tB=1.4,FS=.118;f1.to(t2,{x:GX+GC,y:GY+231*FS*.74,s:FS,sy:.74,rot:0},tB,'io').to(t2,{gap:0},.3);grid.set(t2-.01,{x:278-GX,y:969-GY,s:1/FS}).to(t2,{x:GC,y:0,s:1},tB,'io');grid.show(t2);hero.to(t2,{x:1460,rot:5},.55,'in');S.sfx(t2,'whoosh',.6);
for(let j=0;j<10;j++)for(let i=0;i<10;i++){const k=j*10+i,q=clone(pOff,GX+i*DX,GY+j*DY);if(k)q.from(t2-.02+(i+j)*.035,{s:0,rot:-14},.42,'back');const r=tFs-.04+(i+j)*.024;q.to(r,{s:1.17},.12,'out').to(r+.12,{s:1},.22,'soft');off.push(q);grid.add(q)}
S.sfx(t2+.5,'slide',.5);S.sfx(tFs,'tick',.5);
for(let k=0;k<51;k++){const u=tH-.14+k/51*.8,q=clone(pOn,GX+k%10*DX,GY+Math.floor(k/10)*DY);off[k].to(u,{flip:88,s:1.12},.12,'in').hide(u+.12);q.from(u+.12,{flip:-88,s:1.3},.3,'back');on.push(q);grid.add(q)}
S.sfx(tH-.12,'flip',.9);S.sfx(tH+.25,'flip',.6);
grid.to(tH-.66,{x:0},.62,'io');S.sfx(tH-.6,'slide',.4);
const n51=S.counter({x:214,y:846,size:184,color:'yellow',suffix:'%',from:0,z:30}).from(tH-.2,{a:0,s:.7},.3,'back');n51.to(tH-.12,{v:51},.85,'lin').to(tH+.75,{s:1.1},.16,'out').to(tH+.91,{s:1},.3,'soft');S.sfx(tH+.75,'thud',.7);
const l51=S.text('of premolar\ncanals',{x:214,y:994,size:50,color:'enamel',z:30,lh:1.1}).from(tH+.1,{a:0,y:'+=26'},.4);
const key=[[pOn,'through',1144],[pOff,'inside',1236]].map(([p,w,y],i)=>{const g=S.group({x:0,y,z:30}),ic=clone(p,96,0);ic.set(-1,{s:1.3});g.add(ic,S.text(w,{x:148,y:0,size:44,color:'enamel',align:'left'}));g.from(tH+.36+i*.18,{a:0,x:-60},.45);return g});
const t3=B.b3.t0-.06;for(const q of[n51,l51,...key])q.exit(t3-.05,{a:0,x:'-=60'},.28);

// ================= b3  the side exit, and why a flat film hides it =================
grid.to(t3-.04,{s:5},.4,'in').to(t3+.04,{a:0},.26,'lin').hide(t3+.32);
hero.t1=1e9;const vis=[[-1e9,t2+.56]];const show=(a,b)=>vis.push([a,b]);{const g=hero.get.bind(hero);hero.get=(p,t)=>p==='a'?(vis.some(([a,b])=>t>=a&&t<b)?g('a',t):0):g(p,t)}
const H3={x:410,y:1262,s:1.42};hero.set(t3-.02,{tip:-1200,hot:0,x:GX,y:GY+20,s:MS,rot:0}).to(t3,H3,.62,'soft');S.sfx(t3,'whoosh',.7);
const tE=at('b3','exits'),tBe=at('b3','beside'),tT=at('b3','tip'),tFl=at('b3','flat'),tFi=at('b3','film'),tHi=at('b3','hide');
hero.set(-1,{r3:-640}).to(t3+.35,{r3:-330},Math.max(.3,tE-t3-.35),'sine').to(tE-.02,{r3:0},.62,'io');
const ring3=mkRing('r3',56,13).from(t3+.3,{a:0,s:.4},.35,'back');S.sfx(tE+.5,'pop',.7);
const sc=(x,y)=>[H3.x+x*H3.s,H3.y+y*H3.s],[cfx,cfy]=sc(FX,FY),[cax,cay]=sc(10,-2),tRt=at('b3','root');
const c1=S.callout('foramen',{x:872,y:918,tx:cfx,ty:cfy,r:82,t0:tBe-.12,t1:tT+.42,size:48,z:60}),c2=S.callout('root tip',{x:872,y:1244,tx:cax,ty:cay,r:20,t0:tRt-.1,t1:tT+.42,size:48,color:'sky',z:60});
const tX=tT+.44; // move to the beam set-up
hero.to(tX,{x:690,y:1212,s:.98},.5,'soft').to(tX+.02,{tip:T84},.5,'out');ring3.exit(tX,{a:0,s:1.4},.25);
const f2=mkFilm(false);f2.set(-1,{x:248,y:1212,s:.98,exp:0}).from(tX,{x:-300,rot:-9},.6,'soft');S.sfx(tX,'slide',.7);
const tube=S.group({x:1006,y:940,z:16}),cap=(x,w,h,c1,c2,o={})=>S.paper(G.rrect(x,-h/2,w,h,o.r||18),{color:c1,to:c2,lift:o.lift||18,thick:5,px:0,py:0,paint:o.paint});
tube.add(cap(40,320,470,'#33456b','#1c2947',{r:30}),cap(-62,190,520,'#f4ecdc','#cdbf9f',{r:14,paint:c=>{c.fillStyle='rgba(120,96,56,.22)';c.fillRect(-62,150,220,130);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(-62,-205,220,34)}}),cap(-84,40,556,'#3f5f96','#23365c',{r:12,lift:12}));
tube.from(tX+.08,{x:1400},.55,'soft');
// the beam spreads from the tube; a ghost of root and file rides it to the film and loses its bend on the way
const bm=(()=>{const c=createCanvas(780,760),x=c.getContext('2d');x.filter='blur(16px)';let g=x.createLinearGradient(760,0,0,0);g.addColorStop(0,'rgba(255,222,140,.85)');g.addColorStop(.35,'rgba(255,208,116,.5)');g.addColorStop(1,'rgba(255,200,104,.2)');x.fillStyle=g;x.beginPath();x.moveTo(790,170);x.lineTo(790,590);x.lineTo(0,710);x.lineTo(0,50);x.closePath();x.fill();x.filter='none';return c})();
const beam=S.dyn((c,t)=>{const p=beam.get('m',t),A=beam.get('v',t);if(p<=0||A<=0)return;const W=760*p;c.globalCompositeOperation='screen';const a0=c.globalAlpha;c.globalAlpha=a0*A*.72;c.drawImage(bm,780-W,0,W,760,940-W,560,W,760);c.lineCap='round';for(let i=0;i<9;i++){const k=(i-4)/4,u=(t*1.1+i*.37)%1,X=lerp(930,300,u),L=130,f=Math.sin(Math.min(1,u*1.05)*Math.PI);if(X<940-W)continue;const Y=x=>940+k*lerp(185,290,(930-x)/640);c.globalAlpha=a0*A*f*.55;c.strokeStyle='#fff3cf';c.lineWidth=5;c.beginPath();c.moveTo(X,Y(X));c.lineTo(Math.min(928,X+L),Y(Math.min(928,X+L)));c.stroke()}c.globalAlpha=a0;c.globalCompositeOperation='source-over'},{z:12});
beam.set(-1,{m:0,v:1}).show(tFl-.12).to(tFl-.12,{m:1},.4,'out');S.sfx(tFl-.12,'whoosh',.8);
const tG=tFi-.12,gD=Math.max(.5,tHi-tG+.02),ghost=S.dyn((c,t)=>{const m=ghost.get('m',t);if(m<=0||m>=1)return;const P=path(1);for(const[lag,al]of[[.2,.22],[.1,.4],[0,1]]){const p=clamp(m-lag);if(p<=0)continue;const k=1-p,w=lerp(1,.84,p),A=al*Math.min(1,p*7),fd=(r,g,b,a)=>{const q=c.createLinearGradient(0,-545,0,-430);q.addColorStop(0,`rgba(${r},${g},${b},0)`);q.addColorStop(1,`rgba(${r},${g},${b},${a*A})`);return q};c.save();c.translate(lerp(690,248,p),1212);c.scale(.98,.98);c.beginPath();c.rect(-420,-545,840,640);c.clip();poly(c,outline.map(([a,b])=>[8+(a-8)*w,b]));c.fillStyle=fd(158,190,238,.5);c.fill();c.lineWidth=6;c.strokeStyle=fd(228,240,255,.95);c.stroke();poly(c,ribbon(P,-1000,T84,d=>fileHW(T84-d),k));c.shadowColor='rgba(235,244,255,.9)';c.shadowBlur=16;c.fillStyle=fd(255,253,246,1);c.fill();c.restore()}},{z:30});
ghost.set(-1,{m:0}).to(tG,{m:1},gD,'io');S.sfx(tG,'slide',.6);
f2.to(tG+gD*.72,{exp:1},.24,'out');S.sfx(tG+gD,'tick',.8);f2.to(tG+gD-.04,{s:1.02},.12,'out').to(tG+gD+.08,{s:.98},.3,'soft');beam.to(tG+gD+.1,{v:.35},.5,'sine');
const lv3=level(f2,tG+gD+.04,at('b4','aiming')-.1);
hero.set(-1,{r4:0});const ring4=mkRing('r4',58,13).from(tG+gD-.02,{a:0,s:2},.35,'back');
S.cam.to(tE,{s:1.05,x:14},1.4,'sine').to(tX,{s:1,x:0},.6,'io');

// ================= b4  subtract a little, aim for the pinch =================
const tSub=at('b4','subtract'),tAim=at('b4','aiming')-.05,tPi=at('b4','pinch'),tC=at('b4','constriction');
hero.to(tSub-.05,{tip:TB},.55,'io');f2.to(tSub-.05,{sub:1},.55,'io');S.sfx(tSub-.05,'slide',.7);beam.to(B.b4.t0-.1,{v:0},.5).hide(B.b4.t0+.45);
const tab1=S.tag('\u22121 mm',{x:248,y:1264,size:56,color:'#fffaf0',z:46}).from(at('b4','habit')-.08,{s:.4,a:0},.4,'back').to(tSub-.05,{s:1.12},.14,'out').to(tSub+.09,{s:1},.3,'soft').exit(tAim-.04,{x:-260},.45);
f2.to(tAim,{x:-330,rot:-8},.55,'in').hide(tAim+.56);tube.to(tAim-.1,{x:1420},.55,'in').hide(tAim+.5);ring4.exit(tAim,{a:0},.25);
hero.to(tAim+.05,{x:322,y:1262,s:1.75},.85,'io');S.sfx(tAim+.05,'whoosh',.6);
hero.to(tPi-.1,{pinch:1},.55,'back').to(tPi+.1,{tip:-86},.5,'soft');S.sfx(tPi-.05,'snip',.6);
// two paper wedges squeeze the walls together
const P1=path(1),wq=pt(P1,-75),wt=tan(P1,-75),wn=[-wt[1],wt[0]],ang=Math.atan2(wn[1],wn[0])/RAD;
const wedges=[1,-1].map(s=>{const g=S.group({x:wq[0],y:wq[1],rot:ang+(s<0?180:0)}),q=S.paper('M0 0 L50 -42 L50 -17 L118 -17 L118 17 L50 17 L50 42Z',{x:13,color:'yellow',to:'gold2',lift:10,thick:4,px:0,py:0});g.add(q);hero.add(g);q.from(tPi-.3,{x:150,a:0},.36,'out').to(tPi-.02,{x:12},.3,'back').to(tC-.12,{x:70,a:0},.3,'in').hide(tC+.2);return q});
// bracket from waist to foramen, 75 px at 150 px per mm = 0.5 mm
const br=S.dyn((c,t)=>{const p=br.get('m',t);if(p<=0)return;const o=-74,a=[],m=16;for(const d of[-75,-75+75*p]){const[x,y]=pt(P1,d),[tx,ty]=tan(P1,d),h=d<-40?16:32;c.strokeStyle='rgba(110,62,20,.75)';c.lineWidth=3;c.setLineDash([7,7]);c.beginPath();c.moveTo(x-ty*h,y+tx*h);c.lineTo(x+ty*(o+18),y-tx*(o+18));c.stroke();c.setLineDash([])}for(let i=0;i<=m;i++){const d=lerp(-75,-75+75*p,i/m),[x,y]=pt(P1,d),[tx,ty]=tan(P1,d);a.push([x+ty*o,y-tx*o,tx,ty])}c.lineCap='round';for(const[w,s]of[[13,'rgba(60,34,8,.5)'],[7,PAL.yellow]]){c.lineWidth=w;c.strokeStyle=s;c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));for(const q of[a[0],a[m]]){c.moveTo(q[0]-q[3]*17,q[1]+q[2]*17);c.lineTo(q[0]+q[3]*17,q[1]-q[2]*17)}c.stroke()}});hero.add(br);br.set(-1,{m:0}).show(tC-.15).to(tC-.12,{m:1},.4,'out');S.sfx(tC-.1,'tick',.8);
const n05=S.text('0.5 mm',{x:834,y:930,size:118,color:'yellow',z:50}).from(tC-.06,{s:.6,a:0},.4,'back'),l05=S.text('to the foramen,\nages 18 to 25',{x:834,y:1050,size:44,color:'enamel',z:50,lh:1.12}).from(tC+.12,{a:0,y:'+=22'},.4);
S.cam.to(tPi-.3,{s:1.06,x:10,y:20},1.6,'sine').to(B.b5.t0-.1,{s:1,x:0,y:0},.5,'io');

// ================= b5  single pinch: one of four =================
const t5=B.b5.t0-.08;for(const q of[n05,l05])q.exit(t5-.02,{a:0,x:'+=80'},.28);br.exit(t5-.02,{a:0},.2);
hero.to(t5,{x:-620,rot:5},.55,'in');show(t3-.02,t5+.62);
const prof={single:v=>v<.64?lerp(96,24,E.sine(v/.64)):lerp(24,62,E.sine((v-.64)/.36)),parallel:v=>v<.4?lerp(96,36,E.sine(v/.4)):36,flare:v=>lerp(34,92,v*v*.6+v*.4),taper:v=>lerp(100,14,v)};
const RT=G.smooth([[-98,-226],[-97,-150],[-90,-60],[-76,24],[-52,86],[-22,112],[4,116],[30,110],[56,84],[78,24],[91,-60],[97,-150],[98,-226]],false),RTi=G.smooth([[-86,-226],[-85,-150],[-78,-62],[-63,18],[-42,68],[-18,88],[4,92],[24,88],[46,66],[66,18],[79,-62],[85,-150],[86,-226]],false);
const CW=226,CH=470,card=(kind,z=20)=>{const g=S.group({z});g.set(-1,{morph:0,out:0});const mk=(a,b)=>S.paper(G.rrect(-CW/2,-CH/2,CW,CH,24),{color:a,to:b,lift:16,thick:6,rough:.8,px:0,py:0}),base=mk('#c3cfdf','#93a7c4'),gold=mk('yellow','gold2');gold.o.dir='up';gold.set(-1,{wipe:0});const ro=S.paper(RT,{color:'#cfa663',to:'#b08548',lift:6,thick:3,rough:.7,px:0,py:0}),ri=S.paper(RTi,{color:'#f6e2b4',to:'#e8c88f',lift:0,thick:0,shadow:0,rim:-1,rough:.5,px:0,py:0});g.set(-1,{dim:0});for(const q of[base,gold,ro,ri]){const f=q.get.bind(q);q.get=(p,t)=>p==='shade'?g.get('dim',t)*.5:f(p,t)}
 const cv=S.dyn((c,t)=>{const m=g.get('morph',t),h=342,y0=-226,p=[],q=[];for(let i=0;i<=40;i++){const v=i/40,w=lerp(prof.single(v),prof[kind](v),m)/2;p.push([-w,y0+v*h]);q.unshift([w,y0+v*h])}c.save();poly(c,RT[0]);c.clip();recess(c,[[p[0][0],y0-30],...p,...q,[q[q.length-1][0],y0-30]],'#cf5047');const dm=g.get('dim',t);if(dm>0){c.fillStyle=`rgba(5,12,38,${dm*.5})`;poly(c,[[p[0][0],y0],...p,...q]);c.fill()}c.restore();
  const o=g.get('out',t);if(o>0){c.lineCap='round';for(const s of[0,1]){const A=(s?q.slice().reverse():p).slice(17,17+Math.round(23*o)+1);for(const[w,k]of[[17,'#fffdf6'],[10,'#14213f']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();A.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}}}});
 const lab=S.text(kind==='flare'||kind==='taper'?'other':kind,{x:0,y:176,size:46,color:'night',lift:0,shadow:0,thick:0,rim:0});g.add(base,gold,ro,ri,cv,lab);g.gold=gold;g.lab=lab;return g};
const r1=['single','parallel','parallel','flare'].map(k=>card(k)),X5=i=>173+i*245,Y5=888;
r1.forEach((g,i)=>{const t=t5+.12+i*.12;g.set(-1,{x:X5(i),y:Y5}).from(t,{x:500,y:1010,s:.25,rot:-20+i*12},.62,'soft').sway({rot:.7,y:3,period:4.2,phase:i*.21});if(i)g.to(at('b5','micro-CT')+.55+i*.14,{morph:1},.6,'io')});S.sfx(t5+.15,'flip',.7);S.sfx(t5+.4,'flip',.5);S.sfx(at('b5','found')-.1,'tick',.6);
const scan=(t,d,x0,x1,y0,y1)=>{const n=S.dyn((c,t)=>{const p=n.get('m',t),y=lerp(y0,y1,p),g=c.createLinearGradient(0,y-110,0,y+4);g.addColorStop(0,'rgba(143,200,255,0)');g.addColorStop(1,'rgba(160,214,255,.5)');c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(x0,Math.max(y0,y-110),x1-x0,Math.min(110,y-y0)+4);c.globalCompositeOperation='source-over';c.shadowColor='rgba(160,214,255,.95)';c.shadowBlur=22;c.fillStyle='#eef7ff';c.beginPath();c.roundRect(x0-14,y-4,x1-x0+28,8,4);c.fill();c.shadowBlur=0},{z:40});n.set(-1,{m:0}).from(t,{a:0},.15).to(t,{m:1},d,'sine').exit(t+d-.05,{a:0},.2);S.sfx(t,'slide',.5);return n};
const tM=at('b5','micro-CT');scan(tM-.05,.95,46,1034,Y5-236,Y5+236);r1.forEach((g,i)=>g.lab.from(tM+.8+i*.09,{a:0,y:'+=24'},.35));
const tSi=at('b5','single'),tO=at('b5','one'),tFo=at('b5','four');
r1[0].to(tSi-.05,{s:1.07},.25,'out').to(tSi+.2,{s:1},.35,'soft');
r1[0].gold.to(tO-.08,{wipe:1},.42,'out');r1[0].to(tO-.08,{y:Y5-6,s:1.05},.45,'back');S.sfx(tO-.05,'pop',.8);
r1.slice(1).forEach((g,i)=>g.to(tO+.05+i*.05,{y:Y5+14,s:.96},.45,'soft'));
const n24=S.counter({x:270,y:1240,size:146,color:'yellow',suffix:'%',dp:1,from:0,z:20}).from(tO-.05,{a:0,s:.7},.3,'back');n24.to(tO-.02,{v:24.6},.6,'out');
const l24=S.text('single constriction,\nmolar canals',{x:530,y:1236,size:46,color:'enamel',align:'left',z:20,lh:1.12}).from(tO+.15,{a:0,x:'+=40'},.45);

// ================= b6  every canal, but parallel counted =================
const t6=B.b6.t0-.08,X6=i=>452+i*166,Y6=[772,1150],s6=.63,tEv=at('b6','every'),tCo=at('b6','counted'),tPa=at('b6','parallel');
n24.to(t6,{x:206,y:786,s:.62},.55,'io');l24.exit(t6-.02,{a:0},.2);
r1.forEach((g,i)=>{g.to(t6+i*.04,{x:X6(i),y:Y6[0],s:s6},.6,'io');g.lab.exit(t6,{a:0},.2)});S.sfx(t6,'slide',.7);
const y26=S.text('2026',{x:206,y:706,size:50,color:'enamel',z:20}).from(t6+.3,{a:0},.35),k26=S.text('single only',{x:206,y:860,size:42,color:'enamel',z:20}).from(t6+.36,{a:0},.35);
const r2=['single','single','parallel','taper'].map(k=>card(k)),t62=at('b6','2022'),t63=at('b6','study');
r2.forEach((g,i)=>{g.set(-1,{x:X6(i),y:Y6[1],s:s6,morph:1}).from(t63-.12+i*.13,{y:1560,rot:10-i*6},.6,'soft');g.lab.hide(-9);g.gold.to(tEv-.08+i*.05,{wipe:1},.42,'out');g.to(tEv-.08+i*.05,{y:Y6[1]-14},.18,'out').to(tEv+.12+i*.05,{y:Y6[1]},.35,'soft')});S.sfx(t63-.1,'slide',.7);scan(at('b6','found')-.02+.28,.85,X6(0)-76,X6(3)+76,Y6[1]-148,Y6[1]+148);S.sfx(tEv-.05,'pop',.8);
const y22=S.text('2022',{x:206,y:1084,size:50,color:'enamel',z:20}).from(t62,{a:0},.35),n100=S.counter({x:206,y:1164,size:93,color:'yellow',suffix:'%',from:0,z:20}).from(tEv-.08,{a:0,s:.7},.3,'back');n100.to(tEv-.06,{v:100},.5,'out');const k22=S.text('any constriction',{x:206,y:1238,size:42,color:'enamel',z:20}).from(tEv+.15,{a:0},.35);
// same shape, two verdicts: the two parallel cards leave their rows and stand side by side
const all6=[...r1,...r2],tBu=at('b6','but')-.06,tWa=at('b6','walls'),tTo=at('b6','too'),pr=[r1[2],r2[2]];
all6.forEach((g,i)=>{if(!pr.includes(g))g.to(tBu+(i%4)*.035,{y:'+=560',rot:i%2?16:-16,a:0},.46,'in')});for(const q of[n24,y26,k26,y22,n100,k22])q.exit(tBu,{a:0,x:'-=90'},.28);
pr.forEach((g,i)=>{g.to(tBu+.08+i*.07,{x:i?790:290,y:906,s:1.04,rot:0},.62,'soft');const l=S.text('parallel',{x:0,y:178,size:46,color:'night',lift:0,shadow:0,thick:0,rim:0});g.add(l);l.from(tPa-.14,{a:0,y:'+=22'},.32);g.to(tPa-.06+i*.1,{out:1},.42,'out')});S.sfx(tBu,'whoosh',.7);S.sfx(tPa-.06,'tick',.7);S.sfx(tPa+.06,'tick',.7);
const eq=S.group({x:540,y:868,z:50});eq.add(...[-26,26].map(y=>S.paper(G.rrect(-58,y-15,116,30,9),{color:'#f4ecdc',to:'#d8cbb0',lift:12,thick:5})),S.text('same\nshape',{x:0,y:110,size:44,color:'enamel',lh:1.08}));eq.from(tWa-.2,{s:.2,a:0,rot:-24},.42,'back');S.sfx(tWa-.16,'pop',.6);
const mark=(shape,c,x,y,t)=>{const g=S.group({x,y,z:60});g.add(S.paper(G.ellipse(0,0,54),{color:'navy',lift:14,thick:5}),S.paper(G.tf(G.svg(D[shape]),{s:.27,x:shape==='check'?-1:0,y:shape==='check'?3:0}),{color:c,lift:3,thick:2}));g.from(t,{s:0,rot:-50},.42,'back');return g};
const mk1=mark('cross','#e6ecf5',290+112,700,tWa+.06),mk2=mark('check','yellow',790+112,700,tTo-.1);S.sfx(tWa+.08,'tap',.6);S.sfx(tTo-.08,'pop',.7);
const vd=[['2026\nnot counted','enamel',290,tWa+.1],['2022\ncounted','yellow',790,tTo-.06]].map(([w,c,x,t])=>S.text(w,{x,y:1238,size:50,color:c,z:40,lh:1.1}).from(t,{a:0,y:'+=26'},.35));

// ================= b7  no fixed distance =================
const t7=B.b7.t0-.08,tAl=at('b7','almost'),tTw=at('b7','two'),tAw=at('b7','away'),MM=195,RY=1264,RX=592,HX=262;
all6.forEach((g,i)=>g.to(t7+(i%4)*.03,{x:320,y:980,s:.2,rot:(i<4?-24:24)},.42,'in').hide(t7+.42+(i%4)*.03));for(const q of[mk1,mk2,eq,...vd])q.exit(t7-.04,{a:0},.22);S.sfx(t7,'flip',.7);
show(t7+.1,1e9);hero.set(t7,{x:-420,y:RY,rot:6,s:1.3,bend:0,tip:-1200,pinch:1,dc:-110,hot:0}).to(t7+.08,{x:HX,rot:0},.7,'soft');
const ruler=S.paper(G.rrect(-62,-3*MM-46,124,3*MM+92,16),{x:RX,y:RY,color:'#f6efdd',to:'#dccba4',lift:18,thick:6,rough:.6,z:14,order:21,px:0,py:-300,paint:c=>{c.fillStyle='#14213f';c.textBaseline='middle';c.textAlign='left';for(let i=0;i<=30;i++){const y=-i*MM/10,big=i%10===0,mid=i%5===0;c.globalAlpha=big?1:.7;c.fillRect(-62,y-(big?3:1.5),big?56:mid?40:22,big?6:3)}c.globalAlpha=1;c.font=font(58,700);for(let i=0;i<=3;i++)c.fillText(String(i),8,-i*MM+2)}}).from(t7+.25,{y:2050,rot:7},.7,'soft');S.sfx(t7+.3,'slide',.6);
// constriction position in mm above the root tip
hero.set(-1,{mm:.75});{const g=hero.get.bind(hero);const end=B.b8.t0-.1;hero.get=(p,t)=>p==='dc'&&t>=t7&&t<end?-g('mm',t)*150:g(p,t)}
hero.to(t7+.8,{mm:1.15},Math.max(.3,(tAl-t7-.8)*.55),'sine').to(tAl-.45,{mm:.08},.5,'io').to(tTw-.42,{mm:2.63},.62,'io').to(tAw-.1,{mm:.55},.8,'sine').to(tAw+.75,{mm:1.8},.85,'sine');
const band=S.dyn((c,t)=>{const p=band.get('m',t);if(p<=0)return;const y0=RY-.08*MM,y1=RY-lerp(.08,2.63,p)*MM;c.fillStyle='rgba(8,12,28,.35)';c.beginPath();c.roundRect(RX+70,y1-7,22,y0-y1+18,10);c.fill();c.fillStyle=PAL.yellow;c.beginPath();c.roundRect(RX+68,y1-9,20,y0-y1+18,10);c.fill()},{z:16,order:22});band.set(-1,{m:0}).show(tAl-.05).to(tTw-.42,{m:1},.62,'io');
const ptr=S.dyn((c,t)=>{const y=RY-hp('mm',t)*MM,x0=HX+7*1.3;c.lineCap='round';for(const[w,s]of[[12,'rgba(60,34,8,.5)'],[6,PAL.yellow]]){c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.moveTo(x0+34,y);c.lineTo(RX-58,y);c.stroke()}for(const s of[-1,1])for(const[o,k]of[[4,'rgba(60,20,8,.5)'],[0,PAL.yellow]]){c.fillStyle=k;c.beginPath();c.moveTo(x0+s*17+o,y+o);c.lineTo(x0+s*62+o,y-24+o);c.lineTo(x0+s*62+o,y+24+o);c.closePath();c.fill()}c.fillStyle='rgba(60,34,8,.5)';c.beginPath();c.moveTo(RX-26,y+4);c.lineTo(RX-66,y-22);c.lineTo(RX-66,y+30);c.fill();c.fillStyle=PAL.yellow;c.beginPath();c.moveTo(RX-30,y);c.lineTo(RX-68,y-26);c.lineTo(RX-68,y+26);c.fill()},{z:18,order:23});ptr.from(at('b7','constriction')-.1,{a:0},.3);
const num=(v,x,y,t)=>{const g=S.group({x,y,z:20}),w=measure(v,106,700,-2.97);g.add(S.text(v,{x:0,y:0,size:106,color:'yellow',align:'left'}),S.text('mm',{x:w+12,y:20,size:52,color:'yellow',align:'left'}));g.from(t,{a:0,s:.6},.4,'back');return g};
const nA=num('0.08',694,1240,tAl-.06),nB=num('2.63',694,752,tTw+.02);S.sfx(tAl-.05,'pop',.6);S.sfx(tTw-.4,'whoosh',.6);S.sfx(tTw+.05,'pop',.7);
const lAB=S.text('constriction\nto root tip,\nmolars',{x:698,y:908,size:46,color:'enamel',align:'left',z:20,lh:1.12}).from(at('b7','constriction')+.1,{a:0,y:'+=20'},.4);
const tab7=S.tag('1 mm',{x:842,y:RY-MM,size:58,color:'#fffaf0',z:40}).from(tAw-.16,{x:1300},.42,'back'),arm7=S.paper(`M-8 -9 L120 -9 L120 9 L-8 9Z`,{x:RX+74,y:RY-MM,color:'#fffaf0',lift:8,thick:3,z:38}).from(tAw-.16,{x:1100},.42,'back');S.sfx(tAw,'tap',.8);
S.cam.to(t7+.8,{s:1.03,x:-6},2,'sine').to(B.b8.t0-.2,{s:1,x:0},.5,'io');

// ================= b8  the locator =================
const t8=B.b8.t0-.08,tLo=at('b8','locators'),tFn=at('b8','foramen'),tCn=at('b8','constriction'),tOv=at('b8','overshoot');
for(const q of[nA,nB,lAB,band,ptr])q.exit(t8-.04,{a:0},.2);tab7.exit(t8,{x:1400},.4);arm7.exit(t8,{x:1200},.35);
ruler.to(t8,{flip:88},.3,'in').hide(t8+.3);S.sfx(t8+.1,'flip',.8);
hero.to(t8,{x:292,y:1262,s:.92,bend:1},.7,'io').set(t8,{dc:-140}).to(t8+.35,{tip:-330},.6,'out');cut(t8+.05,-500,.6);
// device
const dev=S.group({x:796,y:990,z:22}),DR=156,NR=(a)=>(a-90)*RAD;
dev.add(S.paper(G.rrect(-222,-282,444,564,48),{color:'#30497a',to:'#1c2d50',lift:24,thick:8,rough:.4,px:0,py:0,paint:c=>{c.fillStyle='rgba(255,255,255,.08)';c.fillRect(-222,-282,444,16);c.fillStyle=PAL.enamel;c.font=font(42,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText('apex locator',0,246)}}),
 S.paper(G.rrect(-192,-250,384,302,26),{color:'#f6efdd',to:'#dfd2b2',lift:0,thick:0,rim:-1,rough:.3,px:0,py:0,paint:c=>{const arc=(a,b,k)=>{c.strokeStyle=k;c.lineWidth=44;c.beginPath();c.arc(0,10,DR,NR(a),NR(b));c.stroke()};arc(-82,18,'#7d93b5');arc(18,42,PAL.yellow);arc(42,82,'#dd4a45');c.strokeStyle='rgba(20,33,63,.75)';for(let a=-80;a<=80;a+=10){c.lineWidth=a%20?2.5:5;c.beginPath();c.arc(0,10,1,0,.01);c.moveTo(Math.cos(NR(a))*(DR-22),10+Math.sin(NR(a))*(DR-22));c.lineTo(Math.cos(NR(a))*(DR-(a%20?34:42)),10+Math.sin(NR(a))*(DR-(a%20?34:42)));c.stroke()}}}));
const lamp=S.dyn((c,t)=>{const v=lamp.get('m',t);if(v<=.01)return;const a=NR(30),x=Math.cos(a)*DR,y=10+Math.sin(a)*DR,g=c.createRadialGradient(x,y,0,x,y,90);g.addColorStop(0,`rgba(255,226,120,${.95*v})`);g.addColorStop(1,'rgba(255,214,96,0)');c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(x-90,y-90,180,180);c.globalCompositeOperation='source-over'});
const ndl=S.paper('M-9 26 L9 26 L4 -138 L0 -152 L-4 -138Z',{x:0,y:10,color:'#14213f',lift:8,thick:3,px:0,py:0,rough:.2}),hub=S.paper(G.ellipse(0,10,24),{color:'#d8574c',to:'#8f2a28',lift:6,thick:3});
{const g=ndl.get.bind(ndl);ndl.get=(p,t)=>{if(p!=='rot')return g(p,t);const d=hp('tip',t),a=d<0?lerp(30,-72,clamp(-d/420)):lerp(30,72,clamp(d/130));return a+Math.sin(t*17)*.8+hp('hunt',t)*(Math.sin(t*7.5)*17+Math.sin(t*12.7)*8)}}
const btn=[-120,0,120].map((x,i)=>S.paper(G.ellipse(x,128,i===1?36:28),{color:i===1?'yellow':'#8fa3c0',to:i===1?'gold2':'#64799c',lift:8,thick:4}));
dev.add(lamp,ndl,hub,...btn);dev.from(t8+.28,{flip:-88},.42,'soft');lamp.set(-1,{m:0});
hero.set(-1,{hunt:0,r8:0,r9:-140});
// clip on the shaft and a curling wire
const clipXY=t=>{const[x,y]=pt(path(hp('bend',t)),hp('tip',t)-418),s=hp('s',t);return[hp('x',t)+x*s,Math.max(657,hp('y',t)+y*s)]};
const wire=S.dyn((c,t)=>{const[x,y]=clipXY(t),X=dev.get('x',t)-150,Y=990-276,p=wire.get('m',t);const w=Math.sin(t*1.6)*8;c.lineCap='round';for(const[lw,k,o]of[[14,'rgba(6,10,26,.4)',6],[11,'#131c33',0],[4,'rgba(140,170,220,.55)',-2]]){c.lineWidth=lw;c.strokeStyle=k;c.beginPath();c.moveTo(x+30,y+o);c.bezierCurveTo(x+130,y+120+w+o,X-150,Y+90+w+o,X-70,Y-30+o);c.bezierCurveTo(X-30,Y-84+o,X+4,Y-60+o,X,Y+10+o);c.stroke()}},{z:20});wire.from(t8+.62,{a:0},.25);
const clip=follow(S.group({z:26}),t=>clipXY(t));clip.add(S.paper('M-44 -24 L52 -18 L60 0 L52 18 L-44 24 L-34 8 L-44 0 L-34 -8Z',{color:'#d8574c',to:'#8f2a28',lift:12,thick:5}),S.paper(G.ellipse(16,0,8),{color:'#f6efdd',lift:2,thick:1}));clip.from(t8+.55,{a:0},.25);
hero.to(tLo-.05,{tip:-250},.4,'io').to(tFn-1.0,{tip:0},.98,'io');S.sfx(tFn-.95,'slide',.5);
const ring8=mkRing('r8',50,13).from(tFn-.08,{s:2.3,a:0},.4,'back');lamp.to(tFn-.04,{m:1},.2,'out').to(tFn+.5,{m:.7},.4).to(tCn-.35,{m:0},.3);S.sfx(tFn-.04,'pop',.9);ring8.to(tFn+.34,{s:1.12},.18,'out').to(tFn+.52,{s:1},.3,'soft');
// loose dashed ring that never settles on the waist
const loose=S.dyn((c,t)=>{const j=[Math.sin(t*5.1)*20+Math.sin(t*8.7)*9,Math.cos(t*4.3)*17+Math.sin(t*7.9)*9],[x,y]=pt(path(1),-140);c.save();c.translate(x+j[0],y+j[1]);c.rotate(t*.9);c.setLineDash([21,15]);for(const[w,k]of[[18,'#14213f'],[10,'#fffaf0']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.ellipse(0,0,60+Math.sin(t*3.7)*7,57,0,0,7);c.stroke()}c.restore()});hero.add(loose);
loose.from(tCn-.3,{a:0},.3).to(tOv-.35,{a:0},.3).hide(tOv);hero.to(tCn-.55,{tip:-132},.5,'io').to(tCn-.2,{hunt:1},.3).to(tOv-.5,{hunt:0},.25);S.sfx(tCn-.1,'tick',.7);
hero.to(tOv-.2,{tip:158},.42,'out').to(tOv,{hot:.9},.2,'out').to(tOv+.3,{hot:.25},.5);S.sfx(tOv-.08,'whoosh',.8);S.sfx(tOv+.1,'thud',.5);

const bdg=(mk,t0,t1)=>{const g=S.group({x:200,y:-262});g.add(S.paper(G.ellipse(0,0,56),{color:'navy',lift:14,thick:5}),mk);g.from(t0,{flip:-88,s:1.25},.34,'back');if(t1)g.to(t1-.12,{flip:88},.12,'in').hide(t1);dev.add(g);return g};
bdg(S.paper(G.tf(G.svg(D.check),{s:.28,x:-1,y:3}),{color:'yellow',lift:3,thick:2}),tFn+.02,tCn-.2);
bdg(S.text('?',{x:0,y:-2,size:84,color:'#fffaf0',lift:3}),tCn-.2,tOv-.02);
bdg(S.paper(G.tf(G.svg(D.cross),{s:.27}),{color:'#f0574f',lift:3,thick:2}),tOv-.02);S.sfx(tCn-.18,'flip',.5);

// ================= b9  extracted teeth, then back in the mouth with a check film =================
const t9=B.b9.t0-.06,tEx=at('b9','extracted'),tPt=at('b9','patients'),tTk=at('b9','take'),tRa=at('b9','radiograph'),tEr=at('b9','errors');
dev.to(t9,{x:1420,rot:6},.5,'in').hide(t9+.5);wire.exit(t9-.02,{a:0},.16);clip.exit(t9-.02,{a:0},.16);ring8.exit(t9,{a:0},.2);S.sfx(t9,'slide',.6);
hero.to(t9,{tip:-1200,hot:0},.42,'in');
// pull back: the root tip belongs to a whole extracted tooth on a lab tray. Tray group is anchored at that tooth's root tip.
const tray=S.group({x:540,y:1264,z:-8,order:21}),TS=.92;
let trayIn;{const strokePath=(c,p)=>{const s=G.svg(p);c.beginPath();for(const q of s)q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
 const mkT=(d,cej,gr,pd,o)=>{const g=S.group(o),q=S.paper(G.svg(d),{color:'enamel',to:'#e2d3b4',lift:16,thick:6,res:1.4,px:0,py:0,paint:c=>{c.fillStyle='#e6c68d';c.beginPath();c.moveTo(-300,cej);c.quadraticCurveTo(0,cej-46,300,cej);c.lineTo(300,500);c.lineTo(-300,500);c.fill();c.strokeStyle='rgba(130,84,36,.55)';c.lineWidth=4;c.beginPath();c.moveTo(-300,cej);c.quadraticCurveTo(0,cej-46,300,cej);c.stroke();c.strokeStyle='rgba(130,84,36,.17)';c.lineWidth=3;const g=c.createLinearGradient(-190,0,190,0);g.addColorStop(0,'rgba(255,255,255,.3)');g.addColorStop(.45,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(80,44,12,.26)');c.fillStyle=g;c.fillRect(-300,-400,600,900);c.lineCap='round';c.strokeStyle='rgba(120,88,44,.4)';c.lineWidth=5;gr.forEach(p=>strokePath(c,p))}}),pu=S.paper(G.svg(pd),{color:'#d4584d',to:'#a52f2c',lift:0,thick:0,shadow:0,rim:-1.2,res:1.4,px:0,py:0,dir:'down',a:.94});g.add(q,pu);g.pulp=pu;pu.set(-1,{wipe:0});return g};
 const ty=-626,th=676;tray.add(S.paper(G.rrect(-505,ty,1010,th,54),{color:'#8fa3c0',to:'#5d7499',lift:26,thick:9,rough:.6}),S.paper(G.rrect(-470,ty+34,940,th-68,34),{color:'#f3ecdb',to:'#dccfb0',lift:0,thick:0,rim:-1,rough:.4,paint:c=>{c.strokeStyle='rgba(63,95,150,.20)';c.lineWidth=2;for(let x=-470;x<=470;x+=47){c.beginPath();c.moveTo(x,ty);c.lineTo(x,ty+th);c.stroke()}for(let y=ty+34;y<ty+th;y+=47){c.beginPath();c.moveTo(-470,y);c.lineTo(470,y);c.stroke()}}}));
 const a=mkT(D.lowerMolar,-62,['M-54 -262 C-40 -230 -46 -210 -58 -186','M74 -256 C62 -226 66 -206 78 -184'],D.lowerMolarPulp,{x:-282,y:-318,s:.86,rot:-7,px:0,py:0}),m=mkT(D.premolar,-62,['M2 -270 C8 -240 4 -214 0 -190'],'M-34 -96 C-46 -130 -52 -166 -46 -200 C-32 -176 -14 -166 0 -168 C14 -166 32 -176 46 -200 C52 -166 46 -130 34 -96 C28 -20 24 90 17 190 C14 246 24 272 50 284 L43 306 C6 296 -8 256 -10 190 C-16 90 -28 -20 -34 -96Z',{x:0,y:-341*TS,s:TS,px:0,py:0}),n=mkT(D.incisor,-44,['M-34 -306 C-32 -270 -34 -250 -38 -226','M34 -306 C32 -270 34 -250 38 -226'],D.incisorPulp,{x:284,y:-306,s:.88,rot:8,px:0,py:0});tray.add(a,m,n);trayIn=[a,m,n];
 a.from(tEx-.42,{x:-900,rot:-60},.6,'soft');n.from(tEx-.28,{x:900,rot:60},.6,'soft');a.sway({rot:.6,period:5});n.sway({rot:.6,period:4.6,phase:.3});
 // scan: each canal is uncovered as the line crosses it
 const t0=at('b9','teeth')-.12,d=.86,Y0=672,Y1=1236,hit=y=>t0+d*Math.acos(1-2*clamp((y-Y0)/(Y1-Y0)))/Math.PI;scan(t0,d,76,1004,Y0,Y1);for(const g of[a,m,n]){const b=G.bbox(g.pulp.shape),s=g.get('s',-5),y=1264+g.get('y',-5),A=hit(y+b.y*s),Z=hit(y+(b.y+b.h)*s);g.pulp.to(A,{wipe:1},Math.max(.2,Z-A),'sine')}}
const tz=t9+.3,sm=.40;tray.from(tz,{x:292,s:2.3,a:0},.6,'soft');hero.to(tz,{x:540,s:sm,y:1262},.6,'soft');{const g=hero.get.bind(hero);const f=(t,a,b)=>clamp((t-a)/(b-a));hero.get=(p,t)=>{if(p!=='a')return g(p,t);const v=g('a',t);if(t>=tz+.2&&t<tPt+.4)return v*(t<tPt?1-f(t,tz+.2,tz+.42):f(t,tPt+.02,tPt+.2));return v}}S.sfx(tz,'whoosh',.5);S.sfx(tEx-.1,'tap',.6);
// back in the mouth: zoom in, bone closes from both sides
const tIn=tPt-.12;tray.to(tIn,{x:746,y:1200,s:2.3,a:0},.5,'in').hide(tIn+.5);cut(tIn-.02,null,.01);hero.to(tIn,{x:746,y:1200,s:1},.55,'io').set(tIn,{pinch:0,bend:1});
site.set(tIn-.05,{x:746,y:1200});const tCl=tPt+.05,win=(n,list)=>{const g=n.get.bind(n);n.t0=-1e9;n.t1=1e9;n.get=(p,t)=>p==='a'?(list.some(([a,b])=>t>=a&&t<b)?g('a',t):0):g(p,t)};
hL.set(tCl-.02,{x:-1000,rot:-3}).to(tCl,{x:0,rot:0},.62,'soft');hR.set(tCl-.02,{x:700,rot:3}).to(tCl,{x:0,rot:0},.62,'soft');for(const q of solid)win(q,[[-1e9,t2],[tCl+.62,1e9]]);for(const q of[hL,hR])win(q,[[t2,t2+.62],[tCl,tCl+.64]]);S.sfx(tCl+.3,'thud',.7);
// a file goes in too far; the film shows it
hero.to(tTk-.1,{tip:252},Math.max(.7,tRa-tTk+.25),'io').to(tEr-.1,{hot:.8},.2,'out').to(tEr+.15,{hot:.2},.5);S.sfx(tTk,'slide',.6);
win(f1,[[-1e9,t2+tB],[tRa-.32,1e9]]);f1.set(tRa-.34,{x:-320,y:1200,s:1,rot:-10,gap:0,err:0,flip:0}).set(tRa-.34,{sy:1}).to(tRa-.32,{x:262},.6,'soft').to(tRa-.32,{rot:0},.7,'soft');S.sfx(tRa-.3,'slide',.8);
f1.to(tEr-.08,{err:1},.25,'out');S.sfx(tEr-.05,'tick',.9);
const lv9=level(f1,tEr+.05);

// ================= b10  find the foramen, stop just inside =================
const tS2=at('b10','subtract'),tFm=at('b10','film'),tFd=at('b10','find'),tFr=at('b10','foramen'),tSt=at('b10','stop'),tIs=at('b10','inside');
const tab10=S.group({x:264,y:1012,z:46}),strike=S.paper(G.rrect(-140,-6,280,12,6),{color:'#e8443f',to:'#b32428',lift:5,thick:3,dir:'right',px:0,py:0,rot:-17});tab10.add(S.tag('\u22121 mm',{x:0,y:0,size:64,color:'#fffaf0'}),strike);strike.set(-1,{wipe:0}).to(tS2+.12,{wipe:1},.26,'out');
tab10.from(B.b10.words[0].t0-.1,{s:.3,a:0,rot:-14},.42,'back').to(tS2+.14,{s:1.08},.1,'out').to(tS2+.24,{s:1},.3,'soft').to(tFm-.02,{rot:16},.3,'out').exit(tFm+.25,{y:1760,rot:70},.6,'in');S.sfx(tS2+.12,'tear',.6);S.sfx(B.b10.words[0].t0-.05,'tap',.7);S.sfx(tFm+.25,'drop',.7);
hero.to(tFd-.05,{tip:0},Math.max(.7,tFr-tFd+.15),'io');S.sfx(tFd,'slide',.6);hero.set(-1,{r10:0});
const ring10=mkRing('r10',72,14).from(tFr-.08,{s:2.3,a:0},.42,'back');S.sfx(tFr-.05,'pop',.9);
hero.to(tIs-.3,{tip:-27},.5,'io');S.sfx(tIs,'tick',.8);ring10.to(tIs,{s:1.14},.2,'out').to(tIs+.2,{s:1},.4,'soft');
f1.to(tFd,{err:0},.4);
const halo=S.dyn((c,t)=>{const v=halo.get('m',t)*(.8+.2*Math.sin(t*2.4)),[x,y]=[FX+14,FY];if(v<=.01)return;const g=c.createRadialGradient(x,y,20,x,y,190);g.addColorStop(0,`rgba(255,216,110,${.42*v})`);g.addColorStop(1,'rgba(255,206,96,0)');c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(x-190,y-190,380,380);c.globalCompositeOperation='source-over'});hero.add(halo);hero.kids.splice(hero.kids.indexOf(halo),1);hero.kids.unshift(halo);halo.set(-1,{m:0}).to(tIs-.1,{m:1},.4,'out');
// it looks short again, and this time that is right
f1.to(tIs+.12,{gap:1},.45,'back');const okB=S.group({x:746+FX+92,y:1200+FY-104,z:60});okB.add(S.paper(G.ellipse(0,0,50),{color:'navy',lift:16,thick:5}),S.paper(G.tf(G.svg(D.check),{s:.25,x:-1,y:3}),{color:'yellow',lift:3,thick:2}));okB.from(at('b10','it')-.1,{s:0,rot:-60},.45,'back').sway({rot:2.5,period:3.4});S.sfx(at('b10','it')-.08,'pop',.7);
S.cam.to(tFr,{s:1.03,x:6,y:10},2.6,'sine');

S.coverAt=B.b1.t1+.12;S.coverCam={s:1.0,x:14,y:60};
};
