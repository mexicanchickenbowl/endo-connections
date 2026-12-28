// Do lateral canals matter?  Look: the X-ray film against the true tissue, in a histology lab.
// Shot list (camera distance / what moves on which word)
//  b1  close, full bleed    a film rolled half off one huge root tip: white line on film, red tissue with loose orange crumbs underneath; it rolls shut on "filled", whips off on "isn't"
//  b2  machine, then inside a steel blade cuts the root in its wax block ("sectioned"), a ribbon of sections runs to the camera; then inside the branch: the dashed plug lets go on "material",
//                           strands wind round seven separate crumbs on "tangled", inflamed cells crowd in on "inflamed"
//  b3  wide                 four whole teeth in lit arches, three of them light up at their side branches on "three in four"; the number stands on a brass plate
//  b4  close, from the side a hot plugger presses filling into the branch; the healed bone is only a dashed wish on "heals better"
//  b5  rose window          56 failures, one light each, 34 turn purple on "bacteria"; the window of the 107 successes rolls in on "successes", none purple
//  b6  extreme close, wide  inside one light: dead tissue fills the branch, the bone beside it stays sound; then 59 of the 107 lights go dark, past the gold half mark, failures 44 of 56 beside them
//  b7  the journal page     both windows unroll into full-length bars: 7 of 56 and 31 of 107 orange; the P value is blank
//  b8  pop-up book          one study is stamped on the page; the page turns; two identical roots, filled and unfilled, results blank
//  b9  film, very close     light runs along the white line; a brass loupe shows what lies under it
//  b10 inside, then the row through the loupe: bacteria on the branch walls; then a needle and irrigant in every canal, a short way into the branches; the film slides over and shows none of them
// Colours: white = what the film shows, orange = filling material, red = inflamed tissue, near black = dead tissue, purple = bacteria, pale blue = irrigant.
const M=require('../kit2/material.js');
module.exports=(S,T)=>{const{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font,createCanvas,lit,TEX}=T;
 const B=S.B,LO=+(process.env.KIT_LO||1),at=(b,w,n)=>S.at(b,w,n)-.08,TAU=Math.PI*2;
 const{cut,hole,lines}=M;
 // ---------------------------------------------------------------- small tools
 const path=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const open=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))};
 const once=f=>{let v;return()=>v||(v=f())};
 // a big sheet painted once; draw it with put()
 const plate=(x,y,w,h,draw,res=1)=>once(()=>{const k=res*LO,cv=createCanvas(Math.ceil(w*k),Math.ceil(h*k)),c=cv.getContext('2d');c.scale(k,k);c.translate(-x,-y);draw(c);return{cv,x,y,w:cv.width/k,h:cv.height/k}});
 const put=(c,p,a=1)=>{const v=p();if(a<1)c.globalAlpha*=a;c.drawImage(v.cv,v.x,v.y,v.w,v.h)};
 const smooth=(p,closed=false)=>G.smooth(p,closed)[0];
 const dense=(p,step=5,closed=true)=>{const q=closed?[...p,p[0]]:p,L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const Z=L[L.length-1],n=Math.max(4,Math.round(Z/step)),o=[];let j=1;for(let i=0;i<(closed?n:n+1);i++){const d=Z*i/n;while(j<L.length-1&&L[j]<d)j++;const u=(d-L[j-1])/((L[j]-L[j-1])||1);o.push([lerp(q[j-1][0],q[j][0],u),lerp(q[j-1][1],q[j][1],u)])}return o};
 const near=(pts,p)=>{let b=0,d=1e18;for(let i=0;i<pts.length;i++){const e=(pts[i][0]-p[0])**2+(pts[i][1]-p[1])**2;if(e<d){d=e;b=i}}return[pts[b],Math.sqrt(d),b]};
 const inside=(s,x,y)=>{let r=false;for(const p of s)for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
 const nrm=(p,closed=true)=>{let A=0;const n=p.length;for(let i=0;i<n;i++){const q=p[(i+1)%n];A+=p[i][0]*q[1]-q[0]*p[i][1]}const g=A>0?1:-1;return p.map((v,i)=>{const a=p[closed?(i-1+n)%n:Math.max(0,i-1)],b=p[closed?(i+1)%n:Math.min(n-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[g*(b[1]-a[1])/L,-g*(b[0]-a[0])/L]})};
 const soft=(p,n=2,closed=true)=>{for(let k=0;k<n;k++)p=p.map((v,i)=>{const a=p[(i-1+p.length)%p.length],b=p[(i+1)%p.length];return!closed&&(i===0||i===p.length-1)?v:[(a[0]+2*v[0]+b[0])/4,(a[1]+2*v[1]+b[1])/4]});return p};
 const clipHalf=(p,nx,ny,k)=>{const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=a[0]*nx+a[1]*ny-k,v=b[0]*nx+b[1]*ny-k;if(u<=0)o.push(a);if(u*v<0){const t=u/(u-v);o.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}return o};
 const chaikin=(p,n)=>{for(;n-->0;)p=p.flatMap((a,i)=>{const b=p[(i+1)%p.length];return[[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]]});return p};
 // packed rounded cells of varying size: the holes of spongy bone
 const foam=({x0,y0,x1,y1,seed=1,size,strut=7,tries=9000})=>{const r=rng(seed),P=[],cell=60,grid=new Map(),key=(x,y)=>Math.floor(x/cell)*4096+Math.floor(y/cell);for(let i=0;i<tries;i++){const x=lerp(x0,x1,r()),y=lerp(y0,y1,r()),q=size(x,y);if(!(q>4))continue;let f=true;const n=Math.ceil(q/cell)+1;for(let a=-n;a<=n&&f;a++)for(let b=-n;b<=n&&f;b++){const L=grid.get((Math.floor(x/cell)+a)*4096+Math.floor(y/cell)+b);if(L)for(const p of L)if((p[0]-x)**2+(p[1]-y)**2<((p[2]+q)*.5)**2){f=false;break}}if(f){const p=[x,y,q];P.push(p);const k=key(x,y);grid.has(k)?grid.get(k).push(p):grid.set(k,[p])}}
  const out=[];for(const[x,y,q]of P){let poly=[...Array(12)].map((_,i)=>{const a=i/12*6.283+x,R=q*(.66+.22*r());return[x+Math.cos(a)*R,y+Math.sin(a)*R]});for(const[a,b,e]of P){const dx=a-x,dy=b-y;if(Math.abs(dx)>q*3||Math.abs(dy)>q*3)continue;const d=Math.hypot(dx,dy);if(!d||d>q*3)continue;const nx=dx/d,ny=dy/d;poly=clipHalf(poly,nx,ny,x*nx+y*ny+d*q/(q+e)-strut/2);if(poly.length<3)break}if(poly.length>2)out.push(chaikin(poly,2))}return out};
 const grad=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);for(const[o,k]of st)g.addColorStop(o,k);return g};
 const pool=(c,x,y,r,st)=>{const g=c.createRadialGradient(x,y,0,x,y,r);for(const[o,k]of st)g.addColorStop(o,k);return g};
 const grain=(c,x,y,w,h,a=.5)=>{c.save();c.globalAlpha*=a;c.fillStyle=c.createPattern(TEX,'repeat');c.fillRect(x,y,w,h);c.restore()};
 // a label with a line; it lies flat (no parallax) but above the picture
 const label=(str,{order=40,...o})=>{const g=S.callout(str,{size:46,r:0,z:0,...o});g.o.order=order;return g};
 const say=(str,o)=>S.text(str,{size:44,weight:600,color:'enamel',ls:-.01,lift:5,thick:1,...o});
 // a round opening: r in screen pixels, for a sheet that is itself scaled by k
 const iris=(c,x,y,r,k=1)=>{c.beginPath();c.arc(x,y,Math.max(.5,r/Math.max(.01,k)),0,7);c.clip()};
 // colours of the tissue, and of the same thing on film
 const C={gp:'#f2914a',gp2:'#cf6420',tis:'#dd4b4e',tis2:'#9a2530',void:'#2a110d',irr:'#a9dbf7'};
 // ================================================================ one huge root tip, seen as tissue and as a film
 const tipGeo=once(()=>{const ax=dense(smooth([[232,1330],[262,1238],[318,1112],[396,966],[492,808],[600,642],[716,470],[800,350]]),4,false);
  const L=[0];for(let i=1;i<ax.length;i++)L.push(L[i-1]+Math.hypot(ax[i][0]-ax[i-1][0],ax[i][1]-ax[i-1][1]));const Z=L[L.length-1],N=ax.map((p,i)=>{const a=ax[Math.max(0,i-3)],b=ax[Math.min(ax.length-1,i+3)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});
  const idx=d=>clamp(d/Z)*(ax.length-1),P=(d,v)=>{const q=idx(d),i=Math.min(ax.length-2,Math.floor(q)),u=q-i,x=lerp(ax[i][0],ax[i+1][0],u),y=lerp(ax[i][1],ax[i+1][1],u),nx=lerp(N[i][0],N[i+1][0],u),ny=lerp(N[i][1],N[i+1][1],u);return[x+nx*v,y+ny*v]};
  const wob=noise1(12),hw=d=>d<=0?0:432*Math.pow(1-Math.exp(-d/265),.70)+8*wob(d/90)*clamp(d/200),cw=d=>lerp(10,45,Math.pow(clamp((d-20)/900),.8));
  const ds=(a,b,n,p=1)=>[...Array(n+1)].map((_,i)=>a+(b-a)*Math.pow(i/n,p)),top=Z;
  const out=soft([...ds(0,top,150,1.6).map(d=>P(d,-hw(d))).reverse(),...ds(0,top,150,1.6).slice(1).map(d=>P(d,hw(d)))],2,false);
  const canal=(k=1,g=0,end=0,wide=0)=>{const q=ds(end,top,70,1.3),w=d=>cw(d)*k+g+(d<34&&!end?wide*(1-d/34):0);const e=end?q.map(d=>w(d)*Math.sqrt(clamp((d-end)/16+.04))):q.map(w);return[[...q.map((d,i)=>P(d,-e[i])).reverse(),...q.map((d,i)=>P(d,e[i]))]]};
  // the side branch: leaves the canal at d 585, reaches the surface at d 505
  const lat=smooth([P(588,cw(588)*.2),P(584,105),P(556,185),P(552,262),P(520,335),P(500,hw(500)+8)]);const LP=dense(lat,4,false),LN=nrm(LP,false);
  const on=(u,v=0)=>{const q=clamp(u)*(LP.length-1),i=Math.min(LP.length-2,Math.floor(q)),f=q-i,n=LN[i],m=LN[i+1];return[lerp(LP[i][0],LP[i+1][0],f)+lerp(n[0],m[0],f)*v,lerp(LP[i][1],LP[i+1][1],f)+lerp(n[1],m[1],f)*v]};
  const wn=noise1(5),lw=u=>33+16*Math.exp(-u*7)+13*Math.exp(-(1-u)*9)+4*wn(u*7),branch=(g=0,a=0,b=1)=>{const q=[...Array(61)].map((_,i)=>a+(b-a)*i/60);return[[...q.map(u=>on(u,-lw(u)-g)),...q.map(u=>on(u,lw(u)+g)).reverse()]]};
  return{P,hw,cw,ds,top,out:[out],canal,on,lw,branch,mid:on(.52),LP}});
 // seven separate pieces of filling material along the branch, none touching the next or both walls
 const CR=[[.12,-10,19,15],[.255,11,16,13],[.385,-9,18,14],[.515,10,15,13],[.64,-11,18,13],[.765,9,15,12],[.89,-8,17,13]];
 const tipCells=once(()=>{const g=tipGeo(),o=dense(g.out[0],14,false);const size=(X,Y)=>{if(inside(g.out,X,Y))return 0;const d=near(o,[X,Y])[1];return d<58?0:lerp(30,104,clamp((d-58)/230))};const b={x0:-130,y0:480,x1:1210,y1:1470};return{A:foam({...b,seed:41,size,strut:15,tries:15000}),B:foam({...b,seed:77,size:(x,y)=>size(x,y)*.86,strut:9,tries:15000})}});
 const tipPaint=(c,X,{bone=true,br=[0,1]}={})=>{ // X = true paints it as a film; bone:false = the root alone, on clear air; br = how much of the branch this cut shows
  const g=tipGeo(),q=bone?tipCells():null,R=[[-140,470],[1220,470],[1220,1480],[-140,1480]],off=d=>[soft(G.offset(g.out,d)[0],2)],r=rng(8);
  const lam=X?['#6e93c6','#bdd6f2','#d3e6fb']:['#dcb679','#f1d9ab','#fff3d8'];
  if(bone){// marrow space, two lattices of bone
  c.fillStyle=X?grad(c,0,560,500,1420,[[0,'#0e1d3d'],[1,'#071026']]):grad(c,0,560,500,1420,[[0,'#6a2c20'],[1,'#34130f']]);c.fillRect(-140,470,1360,1010);
  if(!X){for(let i=0;i<520;i++){const x=-120+r()*1320,y=600+r()*840;if(inside(g.out,x,y))continue;const k=5+r()*15;c.fillStyle=r()>.45?'rgba(236,170,90,.30)':'rgba(190,60,48,.42)';c.beginPath();c.arc(x,y,k,0,7);c.fill();c.fillStyle='rgba(255,236,190,.22)';c.beginPath();c.arc(x-k*.3,y-k*.35,k*.4,0,7);c.fill()}
   for(let i=0;i<9;i++)M.vessels(c,{from:[700+r()*420,900+r()*480],dir:r()*360,len:150,w:7,color:i%2?'#c8372f':'#8e2130',seed:i+3,depth:3,lift:2})}
  cut(c,[R,...q.B],X?{color:'#1a315c',to:'#101f41',lift:5,rough:.4,sh:.5,tex:.3}:{color:'#b57f45',to:'#80512a',lift:9,rough:.5,sh:.75});
  if(X){c.fillStyle='rgba(120,164,222,.05)';c.fillRect(-140,470,1360,1010)}
  cut(c,[R,...q.A],X?{color:'#4a70a8',to:'#26467a',lift:6,rough:.4,sh:.5,tex:.3,rim:.7}:{color:'#f3dcab',to:'#c9985a',lift:14,rough:.6,sh:.8,rim:1.2,paint:x=>{for(let i=0;i<1500;i++){const X0=-120+r()*1320,Y0=600+r()*840;x.fillStyle=r()>.5?'rgba(124,78,34,.28)':'rgba(255,248,226,.5)';x.beginPath();x.ellipse(X0,Y0,1+r()*2.6,.8+r()*1.2,r()*3,0,7);x.fill()}}});
  // lamina dura in steps, then the ligament
  }else{path(c,off(25));c.clip()}
  if(bone){cut(c,off(58),{color:lam[0],to:X?'#4f77ae':'#bb884a',lift:X?4:12,rough:.8,rim:1.3});if(!X)cut(c,off(45),{color:lam[1],to:'#dcb87f',lift:9,rough:.7,rim:1.4});cut(c,off(34),{color:lam[2],to:X?'#9fc0e6':'#eed6a8',lift:X?4:7,rough:.6,rim:1.5})}
  hole(c,off(23),X?{color:'#0a1734',to:'#081126',depth:6,rough:.3,lip:'rgba(210,232,255,.5)'}:{color:'#7d3a30',to:'#451d17',depth:13,rough:.3});
  if(!X){const o=dense(g.out[0],6,false),n=nrm(o,false),A=[],Bf=[];o.forEach((v,i)=>{const e=[v[0]+n[i][0]*24-n[i][1]*9,v[1]+n[i][1]*24+n[i][0]*9];(i%3?A:Bf).push([[v[0]-n[i][0]*2,v[1]-n[i][1]*2],[(v[0]+e[0])/2+(r()-.5)*5,(v[1]+e[1])/2+(r()-.5)*5],e])});lines(c,A,{color:'#e99a82',w:2.6,a:.95});lines(c,Bf,{color:'#ffd6bd',w:1.7,a:.95});
   for(let i=0;i<60;i++){const k=Math.floor(r()*o.length),d=23*(.35+r()*.4);cut(c,G.ellipse(o[k][0]+n[k][0]*d,o[k][1]+n[k][1]*d,3.4+r()*2.6),{color:r()>.4?'#c5332f':'#4467b2',lift:2,rough:0,tex:0})}}
  // cementum with its growth lines
  const D0=d=>lerp(34,13,clamp(d/620)),o=g.out[0],n=nrm(o,false),dOf=i=>{const m=(o.length-1)/2;return Math.pow(Math.abs(i-m)/m,1.6)*g.top},inn=(k)=>soft(o.map((v,i)=>[v[0]-n[i][0]*D0(dOf(i))*k,v[1]-n[i][1]*D0(dOf(i))*k]),3,false);
  cut(c,g.out,{color:X?'#5f86bb':'#d3a262',to:X?'#466ba3':'#9f6c37',lift:X?3:8,rough:.5,rim:1.2,paint:x=>{if(X)return;for(const u of[.2,.4,.6,.8])lines(x,[inn(u)],{color:'#5f3a14',w:1.7,a:.5});for(let i=0;i<420;i++){const k=Math.floor(r()*o.length),d=D0(dOf(k))*(.15+r()*.7);x.fillStyle='rgba(66,34,12,.75)';x.beginPath();x.ellipse(o[k][0]-n[k][0]*d,o[k][1]-n[k][1]*d,2.6,1.5,Math.atan2(n[k][1],n[k][0])+1.57,0,7);x.fill()}}});
  // dentin: sheets stepping down towards the canal, tubules running through all of them
  const den=inn(1),cd=dense(g.canal(1,3)[0],5),dc=dense(den,9,false),dq=dc.map(v=>near(cd,v)[0]),step=t=>[soft(dc.map((p,i)=>[lerp(p[0],dq[i][0],t),lerp(p[1],dq[i][1],t)]),8,false)];
  const lay=X?[['#7399cb','#5378b0'],['#7da3d3','#5b81b8'],['#6f96c9','#4f75ad'],['#6289bd','#456ba3']]:[['#fae7bd','#e3ba76'],['#f2d59b','#d6a660'],['#e6be7b','#c08c49'],['#d5a45f','#a77237']];
  lay.forEach(([a,b],i)=>hole(c,i?step([0,.27,.52,.76][i]):[den],{color:a,to:b,depth:X?4:10,rough:.6,lip:X?'rgba(230,242,255,.22)':'rgba(255,248,226,.85)',sh:X?.4:.72}));
  {const tb=dense(den,X?11:5.2,false),ln=tb.map(v=>{const[k,d]=near(cd,v);if(d<18)return null;const dx=v[0]-k[0],dy=v[1]-k[1];return[...Array(11)].map((_,j)=>{const u=.03+j/10*.955,a=Math.sin(u*6.283)*d*.042;return[k[0]+dx*u-dy/d*a,k[1]+dy*u+dx/d*a]})}).filter(Boolean);
   if(X){lines(c,ln.filter((_,i)=>i%2),{color:'#3d639c',w:1.6,a:.22})}else{lines(c,ln.filter((_,i)=>i%2),{color:'#74441a',w:1.9,a:.42});lines(c,ln.filter((_,i)=>!(i%2)),{color:'#fff6de',w:1.8,a:.55})}}
  // canal, with the harder pale wall beside it
  cut(c,g.canal(1,12),{color:X?'#8fb3e0':'#ffeecd',to:X?'#6f97cb':'#e8c58c',lift:X?2:6,rough:.4,rim:1.3});hole(c,g.canal(1,0,0,10),{color:X?'#2a4a80':'#4a1c14',to:X?'#1d3868':'#2a0f0b',depth:X?5:13,rough:.3});
  if(!X)cut(c,g.canal(1,-3,0,6).map(p=>p),{color:'#c43a3c',to:'#8c1f2a',lift:2,rough:.8,paint:x=>{for(let i=0;i<30;i++){const[a,b]=g.P(r()*44,(r()-.5)*16);x.fillStyle='rgba(255,190,176,.5)';x.beginPath();x.arc(a,b,1.5+r()*2,0,7);x.fill()}}});
  // branch
  if(X){c.save();c.shadowColor='rgba(210,232,255,.95)';c.shadowBlur=34*c.getTransform().a;c.fillStyle='#fff';path(c,g.canal(.92,-2,46));c.fill();path(c,g.branch(-3,0,.975));c.fill();c.restore();
   cut(c,g.canal(.92,-2,46),{color:'#ffffff',to:'#eef5ff',lift:3,rough:.7,rim:.6,tex:.2});cut(c,g.branch(-3,0,.975),{color:'#ffffff',to:'#f2f8ff',lift:0,rough:.8,rim:0,tex:.2});path(c,g.canal(.8,-8,60));c.fillStyle='#fff';c.fill()}
  else{cut(c,g.branch(15,Math.max(.02,br[0]),Math.min(.985,br[1])),{color:'#ffeecd',to:'#e6c186',lift:6,rough:.6,rim:1.3});hole(c,g.branch(0,...br),{color:'#7c1c22',to:'#4a0f14',depth:14,rough:.7});
   cut(c,g.branch(-5,...br),{color:'#e4575a',to:'#a92a35',lift:3,rough:1.6,rim:1.5,paint:x=>{for(let i=0;i<150;i++){const u=r()*1.02,v=(r()-.5)*1.7*g.lw(u),a=g.on(u,v),b=g.on(u+.05+r()*.08,v+(r()-.5)*26),m=g.on(u+.04,v+(r()-.5)*30);x.strokeStyle=r()>.5?'rgba(255,190,178,.62)':'rgba(116,14,28,.45)';x.lineWidth=1.6+r()*3;x.lineCap='round';x.beginPath();x.moveTo(...a);x.quadraticCurveTo(...m,...b);x.stroke()}}});
   // main canal filling: a cone of gutta-percha in its thin coat of sealer
   cut(c,g.canal(1,-2,46),{color:'#fbe6c6',to:'#d9b98a',lift:3,rough:1,rim:1});cut(c,g.canal(1,-7,54),{color:'#f79a52',to:C.gp2,lift:4,rough:.5,rim:1.5,paint:x=>{const l=(v,a,b)=>dense(g.ds(a,b,40).map(d=>g.P(d,g.cw(d)*v)),8,false);lines(x,[l(-.5,80,900)],{color:'#ffe3c0',w:9,a:.7,taper:.5});lines(x,[l(.42,80,900)],{color:'#8a3a0e',w:7,a:.35,taper:.5});for(let d=90;d<900;d+=46)lines(x,[[-.8,-.4,0,.4,.8].map(v=>g.P(d+12*(1-v*v),g.cw(d)*v))],{color:'#a24a16',w:2,a:.32})}})}
  grain(c,-140,470,1360,1010,X?.25:.22);
  // light from the upper left, dark towards the lower right
  c.fillStyle=grad(c,60,560,900,1440,[[0,X?'rgba(200,226,255,.20)':'rgba(255,240,205,.16)'],[.45,'rgba(255,255,255,0)'],[1,X?'rgba(4,10,34,.42)':'rgba(24,6,14,.36)']]);c.fillRect(-140,470,1360,1010)};
 const crumbShape=(i,k=1)=>{const[u,v,a,b]=CR[i],[x,y]=tipGeo().on(u,v);return G.blob(x,y,a*k,b*k,{seed:i*7+4,amp:.32,lobes:5})};
 const crumbCut=(c,s,seed=1)=>cut(c,s,{color:'#ffa85e',to:'#d0641d',lift:6,rough:.8,rim:1.6,paint:x=>{const b=G.bbox(s),r=rng(seed*9+2);x.fillStyle='rgba(255,236,204,.75)';x.beginPath();x.moveTo(b.x,b.y+b.h*.5);x.lineTo(b.x+b.w*.35,b.y+b.h*.3);x.lineTo(b.x+b.w*.8,b.y);x.lineTo(b.x,b.y);x.fill();x.fillStyle='rgba(140,56,12,.35)';x.beginPath();x.moveTo(b.x+b.w,b.y+b.h*.45);x.lineTo(b.x+b.w*.45,b.y+b.h*.7);x.lineTo(b.x+b.w*.5,b.y+b.h);x.lineTo(b.x+b.w,b.y+b.h);x.fill();for(let i=0;i<9;i++){x.fillStyle=r()>.5?'rgba(255,246,226,.9)':'rgba(122,48,10,.5)';x.beginPath();x.arc(b.x+r()*b.w,b.y+r()*b.h,.9+r()*1.4,0,7);x.fill()}}});
 const tipTrue=plate(-90,500,1260,930,c=>tipPaint(c,false));
 const tipFilm=plate(-90,500,1260,930,c=>tipPaint(c,true));
 S.headline('b1',{sub:'What tissue sections show'});S.world('house');S.opts.frame=false;S.opts.glowAt=[560,1000];
 // a piece of film (or any plate) rolled back along a slanted line. X0 = where the roll touches, measured along the slant from the pivot; r = roll radius
 const rolled=(c,film,{x,y,rot,X0,r=46,x0=-200,x1=1300})=>{const a=rot*Math.PI/180,L=2600,flat=()=>{c.rotate(-a);c.translate(-x,-y);put(c,film)};
  c.save();c.translate(x,y);c.rotate(a);
  // shadow of the roll on what lies under the film
  {const g=c.createLinearGradient(X0,0,X0+r*4.4,0);g.addColorStop(0,'rgba(6,4,16,.86)');g.addColorStop(.3,'rgba(6,4,16,.62)');g.addColorStop(.62,'rgba(6,4,16,.2)');g.addColorStop(1,'rgba(6,4,16,0)');c.fillStyle=g;c.fillRect(X0,-L/2,r*4.4,L)}
  c.save();c.beginPath();c.rect(X0-L,-L/2,L+1,L);c.clip();flat();c.restore();
  {const g=c.createLinearGradient(X0-r*2.2,0,X0,0);g.addColorStop(0,'rgba(3,8,28,0)');g.addColorStop(1,'rgba(3,8,28,.62)');c.fillStyle=g;c.fillRect(X0-r*2.2,-L/2,r*2.2,L)}
  // the edge of the sheet curls over: its pale back, a bend with a soft light on it, a free edge that throws a shadow on the film
  const W=y=>78+y*.075+4*Math.sin(y/118),ys=[];for(let y=-640;y<=700;y+=20)ys.push(y);const flap=g=>{c.beginPath();c.moveTo(X0,-L/2);c.lineTo(X0,L/2);[...ys].reverse().forEach(y=>c.lineTo(X0-W(y)-g,y));c.closePath()};
  for(let q=11;q>=0;q--){flap(2+q*3.6);c.fillStyle='rgba(3,8,30,.075)';c.fill()}
  c.save();flap(0);c.clip();c.fillStyle='#c3d3ea';c.fillRect(X0-300,-L/2,300,L);c.save();c.translate(2*X0+Math.PI*r*.7,0);c.scale(-1,1);c.rotate(-a);c.translate(-x,-y);path(c,tipGeo().branch(-3));c.fillStyle='rgba(255,255,255,.40)';c.fill();path(c,tipGeo().canal(1,-3));c.fill();c.restore();
  const g=c.createLinearGradient(X0-130,0,X0,0);for(const[o,k]of[[0,'rgba(24,40,92,.20)'],[.40,'rgba(24,40,92,.06)'],[.62,'rgba(255,255,255,.30)'],[.74,'rgba(255,255,255,.62)'],[.83,'rgba(255,255,255,.16)'],[.91,'rgba(18,30,74,.34)'],[1,'rgba(8,14,42,.80)']])g.addColorStop(o,k);c.fillStyle=g;c.fillRect(X0-300,-L/2,300,L);c.restore();
  c.strokeStyle='rgba(12,22,60,.55)';c.lineWidth=5;c.beginPath();ys.forEach((y,i)=>i?c.lineTo(X0-W(y)-2,y):c.moveTo(X0-W(y)-2,y));c.stroke();c.strokeStyle='#f7faff';c.lineWidth=3;c.beginPath();ys.forEach((y,i)=>i?c.lineTo(X0-W(y),y):c.moveTo(X0-W(y),y));c.stroke();
  c.restore()};
 // ================================================================ b1: film over tissue
 {const g=tipGeo(),tL=at('b1','looks'),tF=at('b1','filled'),tI=at('b1',"isn't"),wipe=at('b2','histology')-.1,off=wipe+.5;
  const roll=S.dyn((c,t,n)=>{const X0=n.get('m',t);if(X0<-900)return;rolled(c,tipFilm,{x:640,y:955,rot:31+n.get('fold',t),X0:X0+Math.sin(t*2.1)*3.5,r:42+n.get('v',t)})},{order:5});
  const live=S.dyn(c=>put(c,tipTrue),{order:1}).hide(off);
  const cr=CR.map((q,i)=>{const s=crumbShape(i),b=G.bbox(s),n=S.paper(s,{order:3,lift:5,thick:0});n.bake=once(()=>{const k=1.6*LO,pad=14,w=b.w+2*pad,h=b.h+2*pad,cv=createCanvas(Math.ceil(w*k),Math.ceil(h*k)),c=cv.getContext('2d');c.scale(k,k);c.translate(pad-b.x,pad-b.y);crumbCut(c,s,i);return{face:cv,sh:[],x:b.x-pad,y:b.y-pad,w:cv.width/k,h:cv.height/k,b}});return n.sway({rot:5,x:1.4,y:1.6,period:2.4+i*.3,phase:i*.21}).hide(off)});
  // the roll creeps back over the branch while the line says it looks filled, then whips off
  roll.set(-1,{m:-8});roll.to(Math.max(.55,tL-.55),{m:700},Math.max(.5,tF-tL+.42),'io');roll.set(tI-.32,{m:640}).to(tI-.3,{m:-860},.62,'in').hide(tI+.34);S.sfx(Math.max(.4,tL-.5),'slide',.6);S.sfx(tI-.25,'whoosh',.9);
  // light runs along the white line on "filled"
  S.dyn((c,t)=>{const u=(t-tF+.12)/.6;if(u<0||u>1.25)return;c.save();path(c,g.branch(0));c.clip();c.globalCompositeOperation='source-over';for(const[d,a]of[[0,.95],[.08,.6],[-.08,.6]]){const[x,y]=g.on(clamp(u+d,0,1));c.fillStyle=pool(c,x,y,90,[[0,`rgba(255,246,214,${a*(1-clamp((u-1)*4))})`],[1,'rgba(255,240,200,0)']]);c.fillRect(x-90,y-90,180,180)}c.restore();const[x,y]=g.on(clamp(u));c.globalCompositeOperation='screen';c.fillStyle=pool(c,x,y,230,[[0,`rgba(190,220,255,${.7*(1-clamp((u-1)*4))})`],[1,'rgba(150,196,255,0)']]);c.fillRect(x-230,y-230,460,460)},{order:6});S.sfx(tF,'tick',.6);
  const[mx,my]=g.on(.55),red=S.glow({x:mx,y:my,r:330,color:'red',a:0,order:4});red.to(tI+.02,{a:.75},.25,'out').to(tI+.3,{a:.14},.8,'sine').hide(off);
  cr.forEach((n,i)=>n.to(tI+.02+i*.035,{s:1.42},.16,'out').to(tI+.18+i*.035,{s:1},.55,'spring'));
  S.cam.set(-1,{x:0,y:0,s:1.04}).to(tF-.3,{s:1.1,x:30,y:-6},Math.max(.3,tI-tF+.2),'io').to(tI-.02,{x:112,y:-14,s:1.36},Math.max(.3,wipe-tI-.06),'soft');
  const fr=plate(-200,380,1480,1140,c=>{const k=c.getTransform().a;c.filter=`blur(${15*k}px)`;c.fillStyle='#120710';path(c,[[[-200,1120],[-50,1180],[50,1290],[90,1420],[80,1520],[-200,1520]]]);c.fill();path(c,[[[1280,500],[1130,560],[1070,680],[1096,850],[1190,960],[1280,1000]]]);c.fill();c.filter='none'},.5);S.dyn(c=>put(c,fr,.88),{order:7,z:70}).hide(off).sway({x:8,y:5,period:7});
  S.coverAt=.0;S.coverCam={s:1.1,x:-10,y:74}}
 // ================================================================ b2: the microtome. The blade rises over the old picture and comes to rest under a wax block
 {const EY=934,tU=at('b2','histology')-.1,tC=tU+.36,tD=at('b2','None')-.34,end=tD+.62;
  const g=tipGeo(),W0=620,H0=430,SC=.56; // one section: 620 x 430, the root at .56
  const rootOn=(c,x,y,br,cr)=>{c.save();c.translate(x,y);c.scale(SC,SC);c.translate(-500,-1400);tipPaint(c,false,{bone:false,br});c.restore();if(cr){c.save();c.translate(x,y);c.scale(SC,SC);c.translate(-500,-1400);cr.forEach(i=>crumbCut(c,crumbShape(i),i));c.restore()}};
  const steel=(c,x0,y0,x1,y1)=>grad(c,x0,y0,x1,y1,[[0,'#8fa3bd'],[.12,'#dfe8f2'],[.24,'#a9bace'],[.46,'#f3f8fd'],[.6,'#8ea2bd'],[.8,'#c6d3e2'],[1,'#6c829f']]);
  const brushed=(c,x,y,w,h,n,seed)=>{const r=rng(seed);for(let i=0;i<n;i++){const Y=y+r()*h,X=x+r()*w*.7;c.strokeStyle=r()>.5?'rgba(255,255,255,.16)':'rgba(20,34,66,.10)';c.lineWidth=.6+r()*1.2;c.beginPath();c.moveTo(X,Y);c.lineTo(X+w*(.1+r()*.5),Y);c.stroke()}};
  const screw=(c,x,y,r0,col='brass')=>{lit.cut(c,G.ellipse(x,y,r0),{color:col,lift:9});c.save();for(let i=0;i<30;i++){const a=i/30*TAU;c.strokeStyle='rgba(60,34,6,.55)';c.lineWidth=2;c.beginPath();c.moveTo(x+Math.cos(a)*r0*.99,y+Math.sin(a)*r0*.99);c.lineTo(x+Math.cos(a)*r0*.84,y+Math.sin(a)*r0*.84);c.stroke()}c.restore();lit.cut(c,G.ellipse(x,y,r0*.72),{color:col,lift:4});lit.hole(c,G.tf(G.rrect(-r0*.52,-r0*.1,r0*1.04,r0*.2,2),{x,y,rot:-28}),{color:'#3a2208',depth:3,rough:0})};
  // the machine behind
  const back=plate(-100,480,1280,960,c=>{c.fillStyle=grad(c,0,480,300,1420,[[0,'#24505a'],[.5,'#1a3a48'],[1,'#0f2233']]);c.fillRect(-100,480,1280,960);c.fillStyle=pool(c,520,720,620,[[0,'rgba(255,214,140,.42)'],[.5,'rgba(255,196,120,.12)'],[1,'rgba(255,196,120,0)']]);c.fillRect(-100,480,1280,960);
   const r=rng(3);for(let i=0;i<2600;i++){const x=-100+r()*1280,y=480+r()*960,k=1.5+r()*4;c.fillStyle=r()>.5?'rgba(190,232,232,.07)':'rgba(2,12,24,.12)';c.beginPath();c.arc(x,y,k,0,7);c.fill()} // hammered enamel
   cut(c,G.rrect(120,430,840,1100,60),{color:'#2c5f68',to:'#17353f',lift:22,rim:1.4,rough:.4});cut(c,G.rrect(160,430,760,1100,40),{color:'#214a55',to:'#122a35',lift:-1,rough:.4});hole(c,G.rrect(190,430,700,1100,24),{color:'#10222e',to:'#081019',depth:26,rough:.4});
   for(const x of[214,804]){lit.cut(c,G.rect(x,420,62,1100),{color:'steel',cyl:'x',lift:16});for(let y=520;y<1400;y+=22)lit.line(c,[[x+8,y],[x+(y%110===80?34:20),y]],{color:'#1b2c49',w:2.4,a:.7});lit.cut(c,G.rect(x+48,420,9,1100),{color:'brass',lift:3})}
   for(const[x,y]of[[76,690],[76,1010],[1010,690]])screw(c,x,y,24)});
  const wheel=plate(-300,-300,600,600,c=>{lit.cut(c,[...G.ellipse(0,0,286),...G.ellipse(0,0,226)],{color:'steel',lift:18});lit.cut(c,[...G.ellipse(0,0,274),...G.ellipse(0,0,240)],{color:'dark',lift:3});for(let i=0;i<3;i++)lit.cut(c,G.tf([[[-26,-232],[26,-232],[36,-40],[-36,-40]]],{rot:i*120+20}),{color:'steel',lift:10});for(let i=0;i<72;i++){const a=i/72*TAU;lit.line(c,[[Math.cos(a)*262,Math.sin(a)*262],[Math.cos(a)*(i%6?252:244),Math.sin(a)*(i%6?252:244)]],{color:'#dfe8f2',w:2.2,a:.85})}screw(c,0,0,66);const a=2.3;lit.cut(c,G.ellipse(Math.cos(a)*256,Math.sin(a)*256,42),{color:'#5a2a1c',to:'#2c120c',lift:20});lit.cut(c,G.ellipse(Math.cos(a)*256-6,Math.sin(a)*256-8,28),{color:'#8a4a30',to:'#4a2014',lift:5})});
  // carriage, cassette and wax block; the block's lower edge is at y 0
  const wax=(c,x,y,w,h,k=1)=>{cut(c,[[[x+18,y],[x+w-18,y],[x+w,y+h],[x,y+h]]],{color:'#fbf1d9',to:'#e2c994',lift:16*k,rough:1.2,rim:2,paint:q=>{const r=rng(5);for(let i=0;i<60;i++){q.strokeStyle=r()>.5?'rgba(255,255,255,.35)':'rgba(196,158,92,.22)';q.lineWidth=1+r()*5;q.beginPath();const X=x+r()*w,Y=y+r()*h;q.moveTo(X,Y);q.quadraticCurveTo(X+40,Y+(r()-.5)*40,X+90+r()*90,Y+(r()-.5)*30);q.stroke()}q.fillStyle=pool(q,x+w*.36,y+h*.4,w*.6,[[0,'rgba(255,255,250,.55)'],[1,'rgba(255,255,250,0)']]);q.fillRect(x,y,w,h)}})};
  const head=plate(-380,-820,760,840,c=>{lit.cut(c,G.rrect(-250,-840,500,470,18),{color:'dark',lift:20});lit.cut(c,G.rrect(-222,-840,444,440,12),{color:'steel',lift:5});brushed(c,-220,-820,440,420,120,8);for(const x of[-170,170])screw(c,x,-560,40);
   lit.cut(c,G.rrect(-300,-470,600,62,10),{color:'steel',cyl:'y',lift:14}); // jaw
   lit.cut(c,G.rrect(-332,-452,664,60,8),{color:'#8fc3cf',to:'#5b93a6',lift:12});for(let i=0;i<20;i++)lit.hole(c,G.rrect(-314+i*32,-440,18,34,4),{color:'#28505f',depth:4,rough:0}); // cassette
   wax(c,-W0/2,-H0+24,W0,H0-24);c.save();path(c,[[[-W0/2+14,-H0+24],[W0/2-14,-H0+24],[W0/2-2,-6],[-W0/2+2,-6]]]);c.clip();rootOn(c,0,-2,[0,1],[0,1,2,3,4,5,6]);c.fillStyle='rgba(255,244,216,.13)';c.fillRect(-400,-440,800,440);c.restore();
   lit.line(c,[[-W0/2+4,-3],[W0/2-4,-3]],{color:'#fffaf0',w:5,a:.9})},1.1);
  // the ribbon: four sections edge to edge, painted flat and laid in perspective
  const sect=(c,y,i)=>{const e=noise1(i+3),X=-W0/2,p=[];for(let k=0;k<=30;k++)p.push([X+W0*k/30,y+3+e(k/2.2)*3]);for(let k=0;k<=18;k++)p.push([X+W0+e(k/2+9)*4,y+3+(H0-6)*k/18]);for(let k=30;k>=0;k--)p.push([X+W0*k/30,y+H0-3+e(k/2.2+40)*3]);for(let k=18;k>=0;k--)p.push([X+e(k/2+70)*4,y+3+(H0-6)*k/18]);
   cut(c,[p],{color:'#fdf6e4',to:'#ecd9ae',lift:3,rough:.5,rim:1.6,paint:q=>{const r=rng(i+20);for(let k=0;k<26;k++){q.strokeStyle='rgba(188,150,86,.20)';q.lineWidth=1.4;const Y=y+r()*H0;q.beginPath();q.moveTo(X,Y);q.bezierCurveTo(X+200,Y+(r()-.5)*24,X+400,Y+(r()-.5)*24,X+W0,Y);q.stroke()}}});
   c.save();path(c,[p]);c.clip();rootOn(c,0,y+H0-6,[[0,1],[0,1],[0,.72],[0,.44]][i],[[0,1,2,3,4,5,6],[0,2,3,5,6],[0,1,3,4],[0,1]][i]);c.fillStyle='rgba(255,246,222,.10)';c.fillRect(X,y,W0,H0);c.restore()};
  const NS=4,rib=plate(-W0/2-12,0,W0+24,H0*NS,c=>{for(let i=0;i<NS;i++)sect(c,H0*(NS-1-i),i)},1.15); // bottom of the canvas = the first section cut
  const knife=plate(-120,EY-10,1320,1040,c=>{lit.cut(c,[[[-120,EY],[1200,EY],[1200,EY+1000],[-120,EY+1000]]],{color:'#c4d1e0',to:'#6f86a4',lift:0,rough:0,paint:q=>{q.fillStyle=grad(q,-120,EY,1200,EY+330,[[0,'#7f95b2'],[.14,'#dce6f1'],[.25,'#9fb3cb'],[.45,'#f6fafe'],[.58,'#9db0c9'],[.78,'#e3ebf4'],[1,'#7d93b0']]);q.fillRect(-120,EY,1320,1000);brushed(q,-120,EY+44,1320,900,520,11);q.fillStyle=grad(q,0,EY,0,EY+46,[[0,'#ffffff'],[.2,'#eef4fa'],[.8,'#a7b9cf'],[1,'#5f7694']]);q.fillRect(-120,EY,1320,46);lit.line(q,[[-120,EY+47],[1200,EY+47]],{color:'#ffffff',w:2.4,a:.9});q.fillStyle=grad(q,0,EY+80,0,EY+520,[[0,'rgba(12,24,52,0)'],[1,'rgba(12,24,52,.62)']]);q.fillRect(-120,EY+80,1320,900)}});lit.line(c,[[-120,EY+1],[1200,EY+1]],{color:'#ffffff',w:4})},1);
  const strokes=[at('b2','sectioned')-.05,at('b2','lateral')-.04,at('b2','canals'),at('b2','like')+.1].map((t,i,a)=>i?Math.max(t,a[i-1]+.44):t);
  const adv=t=>1.25+strokes.reduce((a,s)=>a+E.io(clamp((t-s-.10)/.26)),0)*.72,yAt=v=>{const s=1/(1-.19*v);return[EY+500*(s-1),s]};
  // everything of this picture sits in one group, so the dive scales it as a whole
  const mt=S.group({order:10,px:600,py:1130}).show(tU-.02).hide(end);S.mt=mt;
  const bk=S.dyn(c=>put(c,back)).show(tC),wh=S.dyn(c=>put(c,wheel),{x:1096,y:900}).show(tC);let rot=0;for(const s of strokes){rot+=180;wh.to(s-.04,{rot},.46,'io')}
  const hd=S.dyn(c=>put(c,head),{x:530,y:EY-16}).show(tC);for(const s of strokes){hd.to(s-.06,{y:EY-34},.08,'out').to(s+.02,{y:EY+262},.22,'in').to(s+.25,{y:EY-16},.24,'soft');S.sfx(s+.06,'snip',.8)}
  const kn=S.group({y:560});kn.to(tU,{y:-520},.36,'io').to(tC+.08,{y:0},.5,'back');S.sfx(tU,'whoosh',.8);S.sfx(tC+.45,'thud',.6);kn.add(S.dyn((c,t)=>{put(c,knife);const a=clamp((tC+.10-t)/.2);if(a>0){c.save();c.beginPath();c.rect(-120,EY+50,1320,980);c.clip();c.translate(0,2*EY+560);c.scale(1,-1);c.globalAlpha*=.34*a;put(c,tipTrue);c.restore()}}));
  const rb=S.dyn((c,t)=>{const v=rib(),A=adv(t),k=v.cv.height/(H0*NS),n=150,R=[];for(let i=0;i<=n;i++){const vm=A*i/n,[y,s]=yAt(vm);R.push({vm,y,s,x:530+Math.sin(vm*1.35+.4)*18*vm+Math.sin(t*1.3-vm*2.2)*3*vm,w:(W0-6)*s/2})}
   const edge=(dx,dy,g=0)=>[[...R.map(q=>[q.x-q.w-g+dx*q.s,q.y+dy*q.s]),...R.slice().reverse().map(q=>[q.x+q.w+g+dx*q.s,q.y+dy*q.s])]];
   for(const[d,a]of[[26,.12],[18,.16],[11,.22],[5,.3]]){path(c,edge(d*.8,d*.55,d*.2));c.fillStyle=`rgba(6,14,40,${a})`;c.fill()}
   c.save();path(c,edge(0,0));c.clip();for(let i=n-1;i>=0;i--){const a=R[i],b=R[i+1];if(a.y>1440)continue;const vm=(a.vm+b.vm)/2,h=(b.vm-a.vm)*H0,w=a.w+b.w+4,x=(a.x+b.x)/2,src=(NS-(A-vm))*H0;c.drawImage(v.cv,0,(src-h/2)*k,v.cv.width,Math.max(1,h*k),x-w/2-10*a.s,a.y,w+20*a.s,b.y-a.y+1);const q=Math.cos(vm*2.6-t*1.1)*.5+Math.exp(-vm*7)*1.5;c.fillStyle=q>0?`rgba(8,16,44,${(.22*q).toFixed(3)})`:`rgba(255,252,236,${(-.22*q).toFixed(3)})`;c.fillRect(x-w/2-10,a.y,w+20,b.y-a.y+.6)}
   c.restore();c.lineWidth=3;c.strokeStyle='rgba(255,255,246,.85)';open(c,R.map(q=>[q.x-q.w,q.y]));c.stroke();c.strokeStyle='rgba(120,84,30,.5)';open(c,R.map(q=>[q.x+q.w,q.y]));c.stroke()}).show(tC+.1);
  // the histologist's brush keeps the ribbon in line, close to the camera
  const brush=plate(-120,-20,240,560,c=>{c.filter=`blur(${1.6*c.getTransform().a}px)`;const r=rng(4);lit.cut(c,[smooth([[0,0],[22,46],[34,120],[36,176],[-36,176],[-34,120],[-20,46]],true)],{color:'#4a2f22',to:'#1d110d',lift:0});for(let i=0;i<70;i++){const x=(r()-.5)*66;lit.line(c,[[x,176],[x*.92,110],[x*.35,20+r()*26]],{color:r()>.5?'#a9764c':'#150b08',w:1.6,a:.6})}lit.cut(c,[[[-40,168],[40,168],[33,300],[-33,300]]],{color:'brass',cyl:'x',lift:8});for(const y of[190,204,270])lit.line(c,[[-38,y],[38,y]],{color:'#6b430e',w:3,a:.7});lit.cut(c,[smooth([[-32,296],[32,296],[44,420],[40,560],[-40,560],[-44,420]],true)],{color:'#b3322c',cyl:'x',lift:6});c.filter='none'},1);
  const br=S.dyn(c=>put(c,brush),{x:868,y:1120,rot:-34,s:1.2,z:40}).show(tC+.12).sway({rot:1.8,x:5,y:7,period:2.4});
  for(const s of strokes)br.to(s+.1,{x:846,y:1106},.16,'out').to(s+.26,{x:868,y:1120},.3,'soft');
  mt.add(bk,wh,hd,kn,rb,br);mt.to(tC+.1,{s:1.05},tD-tC-.12,'sine').to(tD,{s:2.7,x:-60,y:-150},.6,'in');
  S.cam.to(tU,{x:0,y:0,s:1},.36,'io');
  S.set2={tD,end}}
 // ================================================================ inside the branch, as close as the camera goes. One world used by b2 (tissue and material) and by b10 (bacteria)
 const den=(()=>{const n1=noise1(31),n2=noise1(47),n3=noise1(8);
  const cy=x=>988+52*(x-540)/540+24*Math.sin(x/205+.5),hh=(x,k)=>176+(k<0?15*n1(x/88)+9*n3(x/34):15*n2(x/96)+9*n3(x/37+9))+110*Math.exp(-Math.max(0,x+10)/62)+92*Math.exp(-Math.max(0,1034-x)/40);
  const off=[0,20,58,104,158,222,300],wT=(x,i=0)=>cy(x)-hh(x,-1)-off[i]*(1+.2*n1(x/150+i*7))-(i?7*n2(x/40+i*5):0),wB=(x,i=0)=>cy(x)+hh(x,1)+off[i]*(1+.2*n2(x/150+i*7))+(i?7*n1(x/43+i*5):0);
  const xs=(a,b,k=9)=>{const o=[];for(let x=a;x<b;x+=k)o.push(x);o.push(b);return o},band=(i,a=-130,b=1210,g=0)=>[[...xs(a,b).map(x=>[x,wT(x,i)-g]),...xs(a,b).reverse().map(x=>[x,wB(x,i)+g])]];
  const surf=y=>1040+22*Math.sin((y-640)/210)+5*n3(y/60);
  return{cy,hh,wT,wB,xs,band,surf}})();
 // a dentin block with the branch cut right through it (clear opening), its shadow falling into the opening
 const wallPaint=c=>{const{wT,wB,xs,band,surf}=den,r=rng(17),col=['#c98a45','#d8a45d','#e6bd7b','#f0d29b','#f7e2b6','#fdf1d3'];
  c.fillStyle=grad(c,0,480,300,1480,[[0,'#fff4d8'],[1,'#e9cd96']]);c.fillRect(-130,470,1340,1030);
  for(let i=6;i>=1;i--)hole(c,band(i),{color:col[i-1],to:mix(col[i-1],'#7a451a',.22),depth:13,rough:1.3,lip:'rgba(255,248,226,.9)',sh:.7});
  // dentinal tubules: open channels running from the wall into the dentin
  const tub=(dir)=>{for(let x=-120,i=0;x<1060;x+=13+r()*9,i++){const f=dir<0?wT:wB,y0=f(x,0)+dir*2,k=(x-540)*.0004+(r()-.5)*.05,pts=[...Array(13)].map((_,j)=>{const u=j/12;return[x+dir*0+Math.sin(u*5.8+x*.004)*24*u+k*560*u+(r()-.5)*1.4,y0+dir*u*560]}),w=3.6+r()*2.6;
    c.save();c.lineCap='round';open(c,smooth(pts));c.strokeStyle='rgba(255,247,222,.5)';c.lineWidth=w+3;c.stroke();c.strokeStyle='rgba(96,50,18,.62)';c.lineWidth=w;c.stroke();c.translate(1.3,1.6);c.strokeStyle='rgba(176,112,54,.75)';c.lineWidth=w*.42;c.stroke();c.restore();
    if(i%3===0){const q=pts[4+Math.floor(r()*5)],z=[q[0]+(r()>.5?1:-1)*(18+r()*10),q[1]+dir*(12+r()*16)];c.strokeStyle='rgba(84,42,14,.5)';c.lineWidth=2;c.beginPath();c.moveTo(...q);c.lineTo(...z);c.stroke()}}};
  c.save();path(c,[[[-130,470],[1210,470],[1210,1500],[-130,1500]],...band(0,-130,1210,4)]);c.clip('evenodd');tub(-1);tub(1);c.restore();
  // steps again as light edges, so the channels seem to run through every sheet
  for(let i=1;i<=5;i++){lines(c,[xs(-130,1210).map(x=>[x,wT(x,i)])],{color:'#fffbe8',w:3.2,a:.75});lines(c,[xs(-130,1210).map(x=>[x,wT(x,i)+4])],{color:'#5a2f10',w:3.5,a:.28});lines(c,[xs(-130,1210).map(x=>[x,wB(x,i)])],{color:'#5a2f10',w:4,a:.34});lines(c,[xs(-130,1210).map(x=>[x,wB(x,i)+3.5])],{color:'#fffbe8',w:2.6,a:.7})}
  // cementum and ligament at the root surface on the right
  const ys=[];for(let y=470;y<=1500;y+=10)ys.push(y);
  cut(c,[[...ys.map(y=>[surf(y)-66,y]),[1240,1500],[1240,470]]],{color:'#c28f52',to:'#94632f',lift:12,rough:1.2,rim:1.6,paint:q=>{for(const k of[-52,-40,-27,-14,-4])lines(q,[ys.map(y=>[surf(y)+k,y])],{color:'#5a3412',w:2.6,a:.5});for(let i=0;i<60;i++){const y=470+r()*1030,x=surf(y)-60+r()*54;q.fillStyle='rgba(58,28,10,.85)';q.beginPath();q.ellipse(x,y,3.6,6.5,r(),0,7);q.fill();for(let k=0;k<5;k++){q.strokeStyle='rgba(58,28,10,.55)';q.lineWidth=1;q.beginPath();q.moveTo(x,y);q.lineTo(x+(r()-.5)*22,y+(r()-.5)*22);q.stroke()}}}});
  hole(c,[[...ys.map(y=>[surf(y),y]),[1240,1500],[1240,470]]],{color:'#7a2e2c',to:'#431516',depth:18,rough:1});
  for(let y=470;y<1500;y+=13){const p=[[surf(y)-6,y],[surf(y)+44,y-16+(r()-.5)*8],[surf(y)+110,y-36+(r()-.5)*10],[1236,y-52]];cut(c,G.strip(p,5+r()*5),{color:mix('#f2a794','#c25a55',r()),lift:3,rough:.6,tex:.2})}
  // main canal filling on the left, in its sealer coat
  const gx=y=>56+16*Math.sin((y-700)/150),L=(d)=>[[...ys.map(y=>[gx(y)+d,y]),[-160,1500],[-160,470]]];
  cut(c,L(17),{color:'#fbe9cc',to:'#d6b383',lift:14,rough:2,rim:1.6});cut(c,L(0),{color:'#f79b52',to:'#c65a1c',lift:7,rough:1.2,rim:2,paint:q=>{lines(q,[ys.map(y=>[gx(y)-26,y])],{color:'#ffe0b8',w:15,a:.55});lines(q,[ys.map(y=>[gx(y)-92,y])],{color:'#7e330b',w:22,a:.22});for(let y=500;y<1500;y+=44+r()*22)lines(q,[[[-150,y+18],[-60,y+8],[gx(y),y-10]]],{color:'#9c4512',w:3,a:.34,emboss:.4});for(let i=0;i<240;i++){q.fillStyle=r()>.5?'rgba(255,238,206,.6)':'rgba(120,48,10,.35)';q.beginPath();q.arc(-140+r()*210,480+r()*1010,1+r()*2.4,0,7);q.fill()}}});
  // open the branch: clear it and let the walls throw their shadow in
  const op=[[...xs(gx(988)+18,1062).map(x=>[x,wT(x,0)]),...xs(gx(988)+18,1062).reverse().map(x=>[x,wB(x,0)])]];
  for(const f of[wT,wB]){const g=f===wT?-1:1,q=xs(gx(988)+4,1000,12).map(x=>[x,f(x,0)+g*6]);cut(c,G.strip(q,17),{color:'#fff0d2',to:'#dcb476',lift:9,rough:1,rim:1.8})}
  c.save();c.globalCompositeOperation='destination-out';path(c,op);c.fillStyle='#000';c.fill();c.restore();
  const k=c.getTransform().a;c.save();path(c,op);c.clip();for(const[b,ox,oy,a]of[[46,14,30,.72],[14,5,9,.7]]){c.shadowColor=`rgba(16,2,10,${a})`;c.shadowBlur=b*k;c.shadowOffsetX=ox*k;c.shadowOffsetY=oy*k;c.fillStyle='#000';c.beginPath();c.rect(-600,0,2400,2200);op[0].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill('evenodd')}c.restore();
  for(const f of[wT,wB]){for(let x=96;x<990;x+=24+r()*10){const y=f(x,0)+(f===wT?-7:7);c.fillStyle='rgba(66,28,8,.85)';c.beginPath();c.ellipse(x,y,5.4,3.4,0,0,7);c.fill();c.fillStyle='rgba(255,248,226,.7)';c.beginPath();c.ellipse(x+.8,y+3.4,4.6,1.4,0,0,7);c.fill()}}
  grain(c,-130,470,1340,1030,.18);
  c.save();c.globalCompositeOperation='source-atop';c.fillStyle=pool(c,520,960,820,[[0,'rgba(255,236,190,.16)'],[.5,'rgba(255,236,190,0)'],[1,'rgba(18,6,22,.62)']]);c.fillRect(-130,470,1340,1030);c.restore()};
 const inWall=plate(-110,480,1300,1000,wallPaint);
 // the tissue bed under the opening: loose, wavy collagen, small vessels, fibroblasts
 const bedPaint=(c,{seed=5,hot=1}={})=>{const{cy}=den,r=rng(seed),W=(n,a,b,wd,cols,lift,al=1)=>{for(let i=0;i<n;i++){const x0=-130+r()*900,len=240+r()*420,v0=(r()-.5)*2*250,p=[];for(let j=0;j<=9;j++){const x=x0+len*j/9;p.push([x,cy(x)+v0+Math.sin(x/(62+a*r())+i*1.7)*b+(r()-.5)*7])}const w=wd*(.6+r()*.8),q=smooth(p);cut(c,G.strip(q,u=>w*Math.sin(Math.PI*clamp(u*.94+.03))**.6+1.2),{color:cols[Math.floor(r()*cols.length)],lift,rough:.5,rim:.8,tex:.25,a:al})}};
  c.fillStyle=grad(c,0,680,240,1300,[[0,'#7e1a22'],[1,'#4a0d14']]);c.fillRect(-130,470,1340,1030);
  W(46,40,20,17,['#a4262f','#8f1e29','#b5303a'],4);W(44,40,22,13,['#c83e45','#d4504f','#b5333c'],5);
  // capillaries with red cells
  for(const[y,sd,d]of[[-96,3,4],[92,12,-6],[8,21,3]]){const v=M.vessels(c,{from:[70,cy(70)+y],dir:d+4,len:520,w:23,color:'#a01724',seed:sd,depth:3,lift:5,side:.05,spread:.7,curl:.7,hi:'rgba(255,190,178,.5)'});for(const[p,w]of v)if(w>9)for(let i=1;i<p.length-1;i++)if(r()>.35){const[X,Y]=p[i],k=w*.24;c.fillStyle='#e8433f';c.beginPath();c.ellipse(X+(r()-.5)*w*.3,Y+(r()-.5)*w*.3,k*1.25,k,r()*3,0,7);c.fill();c.fillStyle='rgba(255,196,180,.7)';c.beginPath();c.ellipse(X-k*.2,Y-k*.25,k*.5,k*.3,0,0,7);c.fill()}}
  W(30,60,20,9,['#ea7c76','#df6063','#f19488'],5);W(12,110,15,4.6,['#ffb7a4','#fba493'],3);
  // spindle cells along the fibres
  for(let i=0;i<34;i++){const x=80+r()*960,y=cy(x)+(r()-.5)*330,a=(r()-.5)*.7;c.save();c.translate(x,y);c.rotate(a);cut(c,[smooth([[-34,0],[-10,-6],[10,-6],[36,0],[10,6],[-10,6]],true)],{color:'#f7b0a2',to:'#d8686a',lift:3,rough:.2,tex:.2});c.fillStyle='#6e1228';c.beginPath();c.ellipse(0,0,10,4,0,0,7);c.fill();c.fillStyle='rgba(255,190,190,.6)';c.beginPath();c.ellipse(-3,-1.4,4,1.2,0,0,7);c.fill();c.restore()}
  c.fillStyle=pool(c,540,980,620,[[0,'rgba(255,150,120,.20)'],[1,'rgba(40,0,14,.35)']]);c.fillRect(-130,470,1340,1030)};
 const inBed=plate(-110,640,1300,720,c=>bedPaint(c),.9);
 // a broken bit of gutta-percha and sealer: flat facets round one high point
 const chunk=(a,b,seed)=>once(()=>{const r=rng(seed*13+5),n=8+Math.floor(r()*3),p=[...Array(n)].map((_,i)=>{const t=(i+(r()-.5)*.8)/n*TAU,k=.74+r()*.36;return[Math.cos(t)*a*k,Math.sin(t)*b*k]}),q=chaikin(p,1),tl=(r()-.5)*1.2,R=[[-a*.42,-b*(.30+tl*.2)],[a*.06,-b*(.16-r()*.3)],[a*.44,-b*(.22-tl*.4)]],k=1.5*LO,pad=26,w=a*2.3+2*pad,H=b*2.3+2*pad,cv=createCanvas(Math.ceil(w*k),Math.ceil(H*k)),c=cv.getContext('2d');c.scale(k,k);c.translate(w/2,H/2);
  cut(c,[q.map(([x,y])=>[x*1.1+3,y*1.12+3])],{color:'#f6e3c2',to:'#c69a60',lift:12,rough:1.6,rim:1.4,sh:.7}); // its coat of sealer
  cut(c,[q],{color:'#f28c40',to:'#b9541a',lift:4,rough:.4,rim:0,paint:x=>{const top=v=>R.reduce((m,h)=>Math.hypot(h[0]-v[0],h[1]-v[1])<Math.hypot(m[0]-v[0],m[1]-v[1])?h:m),face=(s,l)=>{path(x,[s]);x.fillStyle=l>0?mix('#f58f42','#ffd59c',clamp(l)):mix('#e57f34','#99400c',clamp(-l));x.fill();x.strokeStyle=l>0?'rgba(255,238,204,.55)':'rgba(120,46,8,.3)';x.lineWidth=1.3;x.stroke()};
    p.forEach((v,i)=>{const z=p[(i+1)%n],h=top(v),g=top(z),m=[(v[0]+z[0])/2-(h[0]+g[0])/2,(v[1]+z[1])/2-(h[1]+g[1])/2],l=-(m[0]*.5/a+m[1]*.95/b)*1.1+(r()-.5)*.35;face([h,[v[0]*1.25,v[1]*1.25],[z[0]*1.25,z[1]*1.25],g],l)});
    for(let i=0;i<30;i++){x.fillStyle=r()>.5?'rgba(255,248,228,.9)':'rgba(120,46,8,.5)';x.beginPath();x.arc((r()-.5)*2*a,(r()-.5)*2*b,.9+r()*1.8,0,7);x.fill()}for(let i=0;i<3;i++){const X=(r()-.5)*a*1.2,Y=(r()-.5)*b*1.1;hole(x,G.blob(X,Y,5+r()*4,4+r()*3,{seed:i+seed,amp:.3}),{color:'#a34a14',to:'#7c3208',depth:3,rough:.2})}}});
  path(c,[q]);c.strokeStyle='rgba(255,244,218,.6)';c.lineWidth=1.5;c.stroke();return{face:cv,sh:[],x:-w/2,y:-H/2,w:cv.width/k,h:cv.height/k,b:{x:-a,y:-b,w:2*a,h:2*b}}});
 const spriteAt=(bake,x,y,o={})=>{const n=S.paper(G.rect(-4,-4,8,8),{x,y,px:0,py:0,lift:0,...o});n.bake=bake;return n};
 // cells of an inflamed tissue: neutrophil, lymphocyte, plasma cell
 const cell=[0,1,2].map(kind=>once(()=>{const k=1.6*LO,R=34,cv=createCanvas(Math.ceil(2*R*k),Math.ceil(2*R*k)),c=cv.getContext('2d'),r=rng(kind+4);c.scale(k,k);c.translate(R,R);const nuc=(x,y,a,b,t=0)=>{c.save();c.translate(x,y);c.rotate(t);cut(c,G.ellipse(0,0,a,b,26),{color:'#8c1734',to:'#520a22',lift:2.5,rough:.3,tex:.3,rim:1});c.restore()};
  if(kind===0){cut(c,G.blob(0,0,23,22,{seed:4,amp:.1,lobes:6}),{color:'#ffd9cc',to:'#ee9f90',lift:7,rough:.3,rim:1.4});for(let i=0;i<26;i++){const a=r()*TAU,d=r()*18;c.fillStyle='rgba(206,86,80,.55)';c.beginPath();c.arc(Math.cos(a)*d,Math.sin(a)*d,1.2,0,7);c.fill()}nuc(-8,-6,8,6.5,.5);nuc(5,-8,7,6,-.4);nuc(8,5,8,6.5,1);nuc(-4,8,6.5,5.5,0)}
  else if(kind===1){cut(c,G.blob(0,0,18,17,{seed:9,amp:.08,lobes:5}),{color:'#f8b8aa',to:'#d9776f',lift:6,rough:.3,rim:1.3});nuc(1,0,13.5,13)}
  else{cut(c,G.blob(0,0,26,18,{seed:6,amp:.1,lobes:4}),{color:'#ffc4b2',to:'#e08477',lift:7,rough:.3,rim:1.4});nuc(-9,0,11.5,11.5);for(let i=0;i<6;i++){const a=i/6*TAU;c.fillStyle='#4a081c';c.beginPath();c.arc(-9+Math.cos(a)*7,Math.sin(a)*7,2,0,7);c.fill()}}
  return{face:cv,sh:[],x:-R,y:-R,w:cv.width/k,h:cv.height/k,b:{x:-24,y:-24,w:48,h:48}}}));
 // soft dark fibres right in front of the lens
 const foreFib=(list,color,blur=10)=>plate(-160,430,1400,1080,c=>{const k=c.getTransform().a;c.filter=`blur(${blur*k}px)`;for(const[p,w]of list){path(c,G.strip(smooth(p),w));c.fillStyle=color;c.fill()}c.filter=`blur(${blur*k*.8}px)`;for(const[p,w]of list){c.strokeStyle='rgba(255,150,120,.28)';c.lineWidth=5;open(c,smooth(p).map(([x,y])=>[x-w*.18,y-w*.3]));c.stroke()}c.filter='none'},.5);
 // ---------------------------------------------------------------- b2, second half: none truly filled
 {const{cy,wT,wB,xs}=den,tD=at('b2','None')-.34,tT=at('b2','truly'),tM=at('b2','material'),tG=at('b2','tangled'),tI=at('b2','inflamed'),end=at('b3','three')-.05;
  const mic=S.group({order:20,px:540,py:985}).show(tD+.14).hide(end+.45);S.mic=mic;
  mic.set(-1,{x:62,y:150,s:.36,rot:9,a:0}).to(tD+.14,{a:1},.2,'out');mic.to(tD+.14,{x:0,y:0,s:1,rot:0},.52,'soft');S.sfx(tD+.1,'whoosh',.7);
  const tO=B.b3.t0-.08,round=(c,t,q=1)=>{const r=q*(t<tD+.6?lerp(70,1500,E.in(clamp((t-tD-.12)/.42))):t>tO?lerp(900,455,E.out(clamp((t-tO)/.12)))*mic.get('s',t):0);if(r)iris(c,540,985,r,mic.get('s',t))},seen=(x,y)=>{for(let q=tD;q<tD+.6;q+=.02)if(lerp(70,1500,E.in(clamp((q-tD-.12)/.42)))/mic.get('s',q)>Math.hypot(x-540,y-985)+60)return q;return tD+.6};S.round=round;
  const bed=S.dyn((c,t)=>{round(c,t,.965);put(c,inBed)},{px:540,py:985});bed.to(tI,{sy:1.05},.4,'out').to(tI+.4,{sy:1.02},.6,'sine');mic.add(bed);
  const CH=[[176,908,54,41],[300,1052,47,37],[424,925,53,42],[552,1074,49,38],[676,950,52,41],[802,1092,47,37],[922,985,44,35]];
  const col=['#f6a192','#e46d6c','#ffbba8','#d95058'];
  const strand=(i,p,w,t,lift)=>{const n=S.paper(G.strip(p,u=>w*(.35+.65*Math.sin(Math.PI*clamp(u))**.6)),{color:col[i%4],to:mix(col[i%4],'#8c1f2c',.4),lift,thick:2,rough:.8,along:p,alongW:w*3,rim:1.2,plies:0});n.set(-1,{reveal:0}).to(t,{reveal:1},.55,'io').sway({rot:1.6,y:2,period:2.6+i%3*.4,phase:i*.19});if(p.some(([x,y])=>Math.hypot(x-540,y-985)>425))n.hide(tO+.05);return n};
  // behind each crumb, the crumb, then over it
  CH.forEach(([x,y,a,b],i)=>{const g=i%2?-1:1;mic.add(strand(i+1,[[x-a-54,y+g*62],[x-a*.5,y+g*30],[x+a*.35,y-g*26],[x+a+26,y-g*52],[x+a+72,y-g*30]],15,tG-.1+i*.05,4))});
  CH.forEach(([x,y,a,b],i)=>{const n=spriteAt(chunk(a,b,i+2),x,y).sway({rot:5,x:3,y:4,period:2.6+i*.23,phase:i*.17}).show(seen(x,y));const t=tM+.04+(1-x/1000)*.3;n.to(t,{s:1.24},.15,'out').to(t+.15,{s:1},.5,'spring');n.to(tG+.1+i*.05,{rot:(i%2?-1:1)*13},.3,'io').to(tG+.4+i*.05,{rot:(i%2?-1:1)*7},.5,'spring');if(Math.abs(x-540)>330)n.hide(tO+.06);mic.add(n)});
  CH.forEach(([x,y,a,b],i)=>{const g=i%2?1:-1;mic.add(strand(i,[[x-a-58,y-g*20],[x-a*.62,y+g*34],[x-a*.05,y+g*6],[x+a*.42,y-g*32],[x+a+30,y-g*8],[x+a+76,y+g*34]],13,tG+i*.05,7))});
  // the dashed plug: what "truly filled" would look like. It runs in, then lets go
  mic.add(S.dyn((c,t)=>{const p=E.io(clamp((t-tT+.06)/.62)),q=E.io(clamp((t-tM)/.34)),u=p*(1-q);if(u<=.01)return;const pl=[[...xs(96,1010).map(x=>[x,wT(x)+20]),...xs(96,1010).reverse().map(x=>[x,wB(x)-20])]];c.save();c.beginPath();c.rect(60,500,lerp(20,980,u),1000);c.clip();path(c,pl);c.fillStyle='rgba(255,170,92,.50)';c.fill();c.lineWidth=15;c.setLineDash([34,24]);c.lineDashOffset=-t*46;c.lineCap='round';c.strokeStyle='rgba(60,14,10,.55)';c.save();c.translate(2,4);c.stroke();c.restore();c.lineWidth=11;c.strokeStyle='#fff6e2';c.stroke();c.restore()}));S.sfx(tT,'slide',.4);S.sfx(tM,'tear',.5);S.sfx(tG,'slide',.5);
  mic.add(S.dyn((c,t)=>{round(c,t);put(c,inWall)}));
  // cells crowd in
  {const r=rng(21),put0=[];for(let i=0,k=0;i<220&&k<27;i++){const x=130+r()*850,y=lerp(wT(x)+34,wB(x)-34,r());if(CH.some(([a,b,q,w])=>Math.hypot((x-a)/(q+30),(y-b)/(w+30))<1)||put0.some(([a,b])=>Math.hypot(x-a,y-b)<50))continue;put0.push([x,y]);const n=spriteAt(cell[k%3],x,y).sway({x:3,y:3,rot:6,period:2+r()*1.4,phase:r()});if(Math.hypot(x-540,y-985)>420)n.hide(tO+.05);n.from(tI-.12+k*.02,{s:0,x:x+(r()-.5)*120,y:y+(y<cy(x)?-60:60)},.5,'back');mic.add(n);k++}}
  const hot=S.glow({x:560,y:1000,r:520,color:'red',a:0});hot.to(tI-.05,{a:.5},.35,'out').to(tI+.5,{a:.16},.7,'sine');mic.add(hot);S.sfx(tI,'pop',.5);
  const f=foreFib([[[[-170,1120],[-20,1230],[120,1330],[300,1520]],120],[[[820,430],[980,560],[1090,700],[1260,760]],96]],'#24060f',11);S.dyn(c=>put(c,f,.9),{order:21,z:70}).show(tD+.55).to(tO-.02,{a:0},.12).hide(tO+.12).sway({x:9,y:6,period:7});
  label('Filling material',{x:330,y:640,tx:424,ty:905,r:0,size:42,color:'#ffb066',t0:tM+.18,t1:tO-.3,order:40,z:0});
  label('Inflamed tissue',{x:760,y:1236,tx:748,ty:1040,r:0,size:42,color:'#ff9c96',t0:tI+.12,t1:tO-.3,order:41,z:0});
  S.cam.to(tD+.6,{s:1.07,x:-12,y:-10},Math.max(1,end-tD-.7),'sine')}
 // ================================================================ four whole teeth cut lengthwise: root end at 0,0, crown up, 560 of root and about 320 of crown. Shared by b3, b8 and b10
 const TOOTH=[
  {W:88,bend:26,len:150,crown:[[92,600],[112,690],[122,790],[116,852],[92,872],[0,876],[-92,872],[-116,852],[-122,790],[-112,690],[-92,600]],br:[{d0:210,d1:158,side:1,w:11},{d0:330,d1:292,side:-1,w:7}]},
  {W:98,bend:-20,len:120,crown:[[104,596],[132,660],[138,740],[124,806],[84,842],[44,820],[6,792],[-34,816],[-76,832],[-120,798],[-136,736],[-130,660],[-104,596]],br:[{d0:100,d1:62,side:1,w:8},{d0:88,d1:44,side:-1,w:8},{d0:150,d1:124,side:-1,w:7}]},
  {W:92,bend:16,len:190,crown:[[98,600],[122,676],[126,756],[96,826],[48,880],[8,912],[-38,884],[-90,832],[-124,760],[-122,676],[-98,600]],br:[{d0:262,d1:200,side:1,w:10},{d0:168,d1:116,side:-1,w:10}]},
  {W:94,bend:-32,len:150,crown:[[102,596],[128,660],[132,736],[114,800],[70,832],[30,808],[-4,790],[-40,806],[-80,822],[-118,790],[-132,730],[-128,660],[-102,596]],br:[]},
  {W:104,bend:22,len:150,crown:[[110,600],[134,664],[140,744],[122,812],[78,842],[34,816],[0,800],[-40,816],[-86,836],[-124,800],[-140,738],[-134,664],[-110,600]],br:[{d0:262,d1:196,side:1,w:14}]}].map((o,ti)=>{
  const CEJ=552,ax=d=>o.bend*Math.exp(-Math.max(0,d)/o.len),sl=d=>(ax(d+2)-ax(d-2))/4,n1=noise1(ti*3+2);
  const hw=d=>d<=0?0:Math.min(1.12*o.W,o.W*Math.pow(1-Math.exp(-d/105),.64)*(1+.08*clamp((d-150)/330)))+2.4*n1(d/52+ti*9)*clamp(d/40);
  const P=(d,v)=>{const k=sl(d),L=Math.hypot(1,k);return[ax(d)+v/L,-d+v*k/L]},cw=d=>lerp(6,17,Math.pow(clamp((d-16)/480),.85));
  const ds=[...Array(101)].map((_,i)=>CEJ*Math.pow(i/100,1.6)),cr=dense(smooth([P(CEJ,hw(CEJ)),...o.crown.map(([x,d])=>[x+ax(d),-d]),P(CEJ,-hw(CEJ))]),7,false);
  const outer=soft([...ds.slice(1).map(d=>P(d,hw(d))),...cr,...ds.slice(1).reverse().map(d=>P(d,-hw(d))),P(0,0)],2),out=[outer];
  const top=Math.max(...o.crown.map(c=>c[1])),horn=o.crown.length>12;
  const canal=(g=0,end=0)=>{const q=ds.filter(d=>d>=end),w=d=>(cw(d)+g)*(end?Math.sqrt(clamp((d-end)/9+.05)):1),H=horn?[[21,600],[36,650],[42,700],[30,690],[0,664],[-28,686],[-40,694],[-36,650],[-21,600]]:[[20,600],[27,660],[26,712],[12,752],[0,762],[-12,752],[-26,712],[-27,660],[-20,600]],h=smooth([P(CEJ,w(CEJ)),...H.map(([x,d])=>[x+Math.sign(x)*g+ax(d),-d-(g>0?g*.5:0)]),P(CEJ,-w(CEJ))]);return[soft([...q.map(d=>P(d,w(d))),...dense(h,6,false),...q.map(d=>P(d,-w(d))).reverse()],1)]};
  const br=o.br.map((b,i)=>{const e=hw(b.d1)+3,a=cw(b.d0),p=dense(smooth([P(b.d0,b.side*a*.2),P(lerp(b.d0,b.d1,.10),b.side*lerp(a,e,.26)),P(lerp(b.d0,b.d1,.42),b.side*lerp(a,e,.5)),P(lerp(b.d0,b.d1,.72),b.side*lerp(a,e,.76)),P(b.d1,b.side*e)]),2.5,false);const wv=noise1(i+ti*4+2);return{...b,p,at:u=>p[Math.round(clamp(u)*(p.length-1))],shape:(g=0,u0=0,u1=1)=>{const q=p.slice(Math.floor(u0*(p.length-1)),Math.ceil(u1*(p.length-1))+1);return G.strip(q,u=>2*(b.w*(.72+.5*Math.exp(-u*9)+.12*wv(u*5)+.22*Math.exp(-(1-u)*10))+g))}}});
  return{...o,ti,ax,hw,cw,P,out,canal,br,ds,CEJ,top}});
 // paint one tooth. X = as a film; branches: show the side branches as open red-brown channels; canal: what is in the main canal; k = size on screen, to thin the lines
 const toothPaint=(c,g,{X=false,branches=false,canal='void',k=1,cg=0}={})=>{const r=rng(g.ti*5+9),o=dense(g.out[0],5),n=nrm(o),D0=d=>lerp(15,4,clamp(d/g.CEJ)),th=v=>{const d=-v[1];return d>g.CEJ?4+34*Math.pow(clamp((d-g.CEJ)/150),.75):D0(d)};
  const den=soft(o.map((v,i)=>{const t=th(v);return[v[0]-n[i][0]*t,v[1]-n[i][1]*t]}),4),pc=dense(g.canal(3+cg)[0],5);
  if(X){path(c,[soft(G.offset([o],15)[0],2)]);c.fillStyle='#7ea4d6';c.fill();path(c,[soft(G.offset([o],8)[0],2)]);c.fillStyle='#071026';c.fill()}
  cut(c,[o],{color:X?'#5f86bb':'#cf9d5c',to:X?'#426aa4':'#97642f',lift:X?3:16,rough:.4,rim:1.3,paint:x=>{x.save();x.beginPath();x.rect(-400,-1000,800,1000-g.CEJ+2);x.clip();x.fillStyle=X?grad(x,-120,-900,140,-560,[[0,'#dcebfd'],[1,'#a6c4ea']]):grad(x,-130,-900,150,-540,[[0,'#ffffff'],[.55,'#f7eeda'],[1,'#dccaa4']]);x.fillRect(-400,-1000,800,1000);if(!X){for(let i=0;i<o.length;i+=3){if(-o[i][1]<g.CEJ+16)continue;const t=th(o[i]);lines(x,[[o[i],[o[i][0]-n[i][0]*t*.5+2,o[i][1]-n[i][1]*t*.5],[o[i][0]-n[i][0]*t,o[i][1]-n[i][1]*t]]],{color:'#b79a66',w:1.1,a:.35})}}x.restore();if(!X)for(const u of[.3,.62])lines(x,[soft(o.map((v,i)=>[v[0]-n[i][0]*th(v)*u,v[1]-n[i][1]*th(v)*u]),2)],{color:'#5f3a14',w:1.2,a:.32})}});
  const dq=den.map(v=>near(pc,v)[0]),step=t=>[soft(den.map((p,i)=>[lerp(p[0],dq[i][0],t),lerp(p[1],dq[i][1],t)]),5)];
  (X?[['#7ba1d2','#5378b0'],['#6f96c9','#4f75ad'],['#6289bd','#456ba3']]:[['#fbe9c2','#e8c488'],['#efd29b','#d3a765'],['#e0b476','#b9853f']]).forEach(([a,b],i)=>hole(c,i?step([0,.34,.68][i]):[den],{color:a,to:b,depth:X?3:7,rough:.5,lip:X?'rgba(230,242,255,.25)':'rgba(255,248,226,.85)',sh:X?.35:.62}));
  {const tb=dense(den,(X?13:6.5)/Math.sqrt(k)),ln=tb.map(v=>{const[q,d]=near(pc,v);if(d<10)return null;const dx=v[0]-q[0],dy=v[1]-q[1];return[0,.14,.28,.42,.56,.7,.84,.97].map(u=>{const a=Math.sin(u*6.283)*d*.05;return[q[0]+dx*u-dy/d*a,q[1]+dy*u+dx/d*a]})}).filter(Boolean);lines(c,ln.filter((_,i)=>i%2),{color:X?'#3d639c':'#74441a',w:1.15/Math.sqrt(k),a:X?.2:.36});if(!X)lines(c,ln.filter((_,i)=>!(i%2)),{color:'#fff6de',w:1.15/Math.sqrt(k),a:.5})}
  const V={void:['#54221a','#260d0a'],film:['#ffffff','#eaf3ff'],dark:['#16305f','#0b1a3a']}[canal]||[canal,mix(canal,'#5a1c08',.35)];
  // branches first, kept inside the root, so that the canal lies over their mouths
  if(branches){c.save();path(c,[o]);c.clip();for(const b of g.br)cut(c,b.shape(3.4,.0,1),{color:'#ffeecd',to:'#e6c186',lift:3,rough:.3,rim:1});for(const b of g.br)hole(c,b.shape(0),{color:'#8c2024',to:'#55121a',depth:5,rough:.3});c.restore()}
  cut(c,g.canal(4.5+cg),{color:X?'#8fb3e0':'#ffeecd',to:X?'#6f97cb':'#e6c186',lift:X?1.5:4,rough:.3,rim:1.1});
  if(branches)for(const b of g.br)hole(c,b.shape(0,0,.3),{color:'#8c2024',to:'#6f1a20',depth:2,rough:.2,sh:.3});
  hole(c,g.canal(cg),{color:V[0],to:V[1],depth:X?(canal==='dark'?5:0):8,rough:.3,sh:canal==='void'?.85:.6});
  if(X&&canal==='film'){c.save();c.shadowColor='rgba(214,234,255,.9)';c.shadowBlur=16*c.getTransform().a;path(c,g.canal(-1.5,18));c.fillStyle='#fff';c.fill();c.restore()}};
 // a tooth as a baked sheet of its own
 const toothPlate=(i,opt,res=1)=>plate(-172,-950,344,985,c=>toothPaint(c,TOOTH[i],opt),res);
 // ================================================================ b3: four teeth in a cabinet, three of them with side branches
 S.headline('b3',{size:104});
 {const t0=B.b3.t0-.06,tw=['three','in','four'].map(w=>at('b3',w)),tT=at('b3','teeth'),tB=at('b3','side'),out=B.b4.t0-.1,SY=1140,X=[146,409,671,934],AY=1112,K0=.645;
  const arch=(x,w,y,h)=>[[[x-w,y+h],[x-w,y+w],...[...Array(33)].map((_,i)=>{const a=Math.PI*(1+i/32);return[x+Math.cos(a)*w,y+w+Math.sin(a)*w]}),[x+w,y+w],[x+w,y+h]]];
  const wall=plate(-160,440,1400,1040,c=>{const r=rng(12);c.fillStyle=grad(c,0,460,200,1200,[[0,'#2f4a78'],[1,'#1c2f54']]);c.fillRect(-160,440,1400,1040);
   for(let i=0;i<5;i++)for(let j=0;j<7;j++){const x=14.5+i*262.6,y=520+j*96;lit.cut(c,G.star(x,y,4,13,5),{color:'gold',lift:3})}
   X.forEach((x,i)=>{lit.cut(c,arch(x,122,520,760),{color:'gold',lift:12});lit.cut(c,arch(x,113,529,760),{color:'#2c4672',to:'#1b2f54',lift:3});lit.cut(c,arch(x,106,536,760),{color:'brass',lift:4});hole(c,arch(x,99,543,760),{color:'#1d3764',to:'#0b152c',depth:30,rough:.3,sh:.95,paint:q=>{for(let k=0;k<13;k++){const a=Math.PI*(1+k/12);q.strokeStyle='rgba(150,190,250,.16)';q.lineWidth=2;q.beginPath();q.moveTo(x+Math.cos(a)*18,642+Math.sin(a)*18);q.lineTo(x+Math.cos(a)*96,642+Math.sin(a)*96);q.stroke()}for(let y=666;y<1140;y+=34){q.strokeStyle='rgba(150,190,250,.10)';q.lineWidth=2;q.beginPath();q.moveTo(x-100,y);q.lineTo(x+100,y);q.stroke()}}})});
   lit.cut(c,G.rect(-160,SY,1400,30),{color:'#6a4227',cyl:'y',lift:18});lit.cut(c,G.rect(-160,SY+27,1400,8),{color:'gold',cyl:'y',lift:3});cut(c,G.rect(-160,SY+35,1400,300),{color:'#33201a',to:'#150d12',lift:2,rough:.3,paint:q=>{for(let i=0;i<140;i++){const y=SY+36+r()*260;q.strokeStyle=r()>.5?'rgba(170,110,64,.24)':'rgba(0,0,0,.25)';q.lineWidth=1+r()*3;q.beginPath();q.moveTo(-160,y);q.bezierCurveTo(300,y+(r()-.5)*24,700,y+(r()-.5)*24,1240,y);q.stroke()}}});
   lit.cut(c,G.rrect(70,SY+46,940,140,22),{color:'brass',lift:12});for(const[x,y]of[[92,SY+68],[988,SY+68],[92,SY+164],[988,SY+164]])lit.cut(c,G.ellipse(x,y,8),{color:'gold',lift:3});lit.hole(c,G.rrect(112,SY+58,856,116,10),{color:'#1d1520',depth:6,rough:.2});
   for(const x of X){lit.cut(c,G.ellipse(x,SY+2,58,11),{color:'brass',cyl:'y',lift:8});lit.cut(c,G.rect(x-5,AY-34,10,64),{color:'brass',cyl:'x',lift:5})}});
  const base=i=>toothPlate(i,{k:.6},.8),gold=i=>plate(-172,-520,344,540,c=>{const g=TOOTH[i];c.save();path(c,g.out);c.clip();for(const b of g.br)cut(c,b.shape(4,.02,1),{color:'#fff3d4',to:'#e8c384',lift:5,rough:.3,rim:1.2});for(const b of g.br){hole(c,b.shape(.5),{color:'#ffdf7a',to:'#f2a62c',depth:4,rough:.3,sh:.45});lines(c,[b.p.map(([x,y])=>[x-1,y-1.6])],{color:'#fffbe6',w:b.w*.5,a:.9})}c.globalCompositeOperation='destination-out';path(c,g.canal(-1));c.fill();c.restore()},.9);
  const J=TOOTH[0].br[0].at(.4),hall=S.group({order:19,px:X[0]+J[0]*K0,py:AY+J[1]*K0}).show(t0).hide(out+.5);S.hall=hall;hall.set(-1,{s:3.4}).to(t0,{s:1},.62,'soft');
  hall.add(S.dyn(c=>put(c,wall)));
  X.forEach((x,i)=>{const tI=tw[i],lamp=S.dyn(c=>{c.save();path(c,arch(x,99,543,597));c.clip();c.fillStyle=pool(c,x,900,440,[[0,'rgba(255,206,108,1)'],[.42,'rgba(226,142,46,.95)'],[1,'rgba(116,58,22,.92)']]);c.fillRect(x-130,470,260,720);c.fillStyle=grad(c,0,540,0,680,[[0,'rgba(40,14,8,.75)'],[1,'rgba(40,14,8,0)']]);c.fillRect(x-130,470,260,220);c.restore()},{a:0}),bp=base(i),go=i<3?gold(i):null,g=TOOTH[i];
   const th=S.group({x,y:AY,s:K0});th.add(S.dyn(c=>{c.save();c.translate(26,30);path(c,g.out);c.fillStyle='rgba(4,8,26,.5)';c.fill();c.restore();put(c,bp)}));
   if(i<3){const Q=g.br.map(b=>b.p[0]),cx=Q.reduce((a,v)=>a+v[0],0)/Q.length,cy=Q.reduce((a,v)=>a+v[1],0)/Q.length;lamp.to(tI,{a:1},.3,'out');
    th.add(S.dyn((c,t)=>{const u=E.out(clamp((t-tI)/.5));if(u<=0)return;c.save();c.beginPath();c.arc(cx,cy,12+u*190,0,7);c.clip();put(c,go);c.restore();const p=.6+.25*Math.sin(t*3+i)+.5*clamp(1-Math.abs(t-tB-.2-i*.12)/.35);c.globalCompositeOperation='screen';for(const b of g.br){const e=b.at(.55);c.fillStyle=pool(c,e[0],e[1],110,[[0,`rgba(255,200,90,${clamp(.75*p*u).toFixed(3)})`],[1,'rgba(255,160,40,0)']]);c.fillRect(e[0]-110,e[1]-110,220,220)}}));
    th.to(tI-.06,{y:AY-16,s:K0*1.03},.14,'out').to(tI+.08,{y:AY,s:K0},.5,'spring');S.sfx(tI,'pop',.6+.1*i)}
   hall.add(lamp,th)});
  // the number stands on the plate
  const num=S.text('75%',{x:300,y:SY+116,size:142,color:'gold',lift:10,thick:5}),lab=S.text('of 493 teeth',{x:700,y:SY+118,size:72,color:'cream',lift:6,thick:2});num.from(tT-.06,{s:.2,a:0},.4,'back');lab.from(tT+.16,{x:'+=80',a:0},.45,'soft');S.sfx(tT,'thud',.7);
  hall.add(num,lab);
  const cur=plate(-240,380,1560,1140,c=>{const k=c.getTransform().a;c.filter=`blur(${13*k}px)`;for(const d of[-1,1]){const X=v=>540+d*(540+v);for(let i=0;i<4;i++){const x=v=>X(70-i*36+10*Math.sin(v/130+i*1.4)+(v-380)*.02);c.fillStyle=['#2a0a16','#3c1020','#521628','#3a0f1f'][i];c.beginPath();c.moveTo(X(220),380);for(let v=380;v<=1520;v+=30)c.lineTo(x(v),v);c.lineTo(X(220),1520);c.fill()}}c.filter='none'},.5);S.dyn(c=>put(c,cur,.95),{order:20.5,z:70}).show(t0+.3).from(t0+.3,{sx:1.16,a:0},.45,'soft').to(out-.08,{sx:1.3,a:0},.3,'in').hide(out+.3).sway({x:5,y:3,period:7});
  S.mic.to(t0-.02,{x:hall.px-540,y:hall.py-985,s:.03},.46,'io').hide(t0+.42);S.sfx(t0,'whoosh',.6);
  S.cam.to(t0-.05,{s:1,x:0,y:0},.5,'io').to(t0+.6,{s:1.045,x:0,y:2},out-t0-.6,'sine')}
 // ================================================================ a root from the side: canal, one side branch, ligament and bone. With a lateral lesion (b4) or with sound bone (b6)
 const SIDE=(()=>{const n1=noise1(71),n2=noise1(33),wn=noise1(17),Y0=430,Y1=1480,LX=812,LY=1004,LR=204;
  const ax=y=>330-96*(y-480)/950+9*Math.sin((y-480)/190),cw=y=>lerp(60,33,clamp((y-480)/950)),sx=y=>650-62*(y-480)/950+13*Math.sin((y-480)/165+1)+4*n1(y/60),ys=[];for(let y=Y0;y<=Y1;y+=8)ys.push(y);
  const side=(f,g=0)=>ys.map(y=>[f(y)+g,y]),BP=dense(smooth([[ax(868),868],[ax(868)+60,872],[430,892],[505,930],[572,944],[sx(985)+8,985]]),4,false),BN=nrm(BP,false),bw=u=>17+11*Math.exp(-u*9)+8*Math.exp(-(1-u)*8)+2.4*wn(u*6),
   br=(g=0,a=0,b=1)=>{const n=BP.length-1,i0=Math.floor(a*n),i1=Math.ceil(b*n),q=[];for(let i=i0;i<=i1;i++)q.push(i);return[[...q.map(i=>[BP[i][0]-BN[i][0]*(bw(i/n)+g),BP[i][1]-BN[i][1]*(bw(i/n)+g)]),...q.reverse().map(i=>[BP[i][0]+BN[i][0]*(bw(i/n)+g),BP[i][1]+BN[i][1]*(bw(i/n)+g)])]]};
  const les=(k,sd=5)=>G.blob(LX,LY,LR*k,LR*1.08*k,{seed:sd,amp:.09,lobes:7}),R=[[-150,Y0],[1230,Y0],[1230,Y1],[-150,Y1]];
  const cells=sick=>{const sz=k=>(x,y)=>{const a=x-sx(y)-44,b=sick?Math.hypot(x-LX,(y-LY)/1.08)-LR*1.16:400;if(a<0||b<0)return 0;return lerp(30,104,clamp(Math.min(a,b)/190))*k};return{A:foam({x0:560,y0:Y0,x1:1250,y1:Y1,seed:52,size:sz(1),strut:16,tries:12000}),B:foam({x0:560,y0:Y0,x1:1250,y1:Y1,seed:91,size:sz(.84),strut:9,tries:12000})}};
  const world=(sick,res=1)=>plate(-130,460,1350,1000,c=>{const r=rng(44),q=cells(sick);
   c.fillStyle=grad(c,600,460,1100,1440,[[0,'#6a2c20'],[1,'#2f110f']]);c.fillRect(-150,Y0,1400,1060);
   for(let i=0;i<420;i++){const x=560+r()*680,y=Y0+r()*1050,k=5+r()*15;c.fillStyle=r()>.45?'rgba(236,170,90,.30)':'rgba(190,60,48,.42)';c.beginPath();c.arc(x,y,k,0,7);c.fill();c.fillStyle='rgba(255,236,190,.22)';c.beginPath();c.arc(x-k*.3,y-k*.35,k*.4,0,7);c.fill()}
   cut(c,[R,...q.B],{color:'#b57f45',to:'#80512a',lift:9,rough:.5,sh:.75});
   cut(c,[R,...q.A],{color:'#f3dcab',to:'#c9985a',lift:15,rough:.6,sh:.85,rim:1.3,paint:x=>{for(let i=0;i<1300;i++){x.fillStyle=r()>.5?'rgba(124,78,34,.28)':'rgba(255,248,226,.5)';x.beginPath();x.ellipse(560+r()*680,Y0+r()*1040,1+r()*2.6,.8+r()*1.2,r()*3,0,7);x.fill()}}});
   if(sick){
   // the lateral lesion: bone gone, fleshy tissue in its place, sheet under sheet
   hole(c,les(1.05),{color:'#8c4a32',to:'#5a2a1c',depth:16,rough:2.4,lip:'rgba(255,244,214,.9)'});
   [['#7e2027','#4f1018',.97],['#a22e33','#6a161f',.84],['#c2464a','#87232c',.66],['#d96a66','#a5373c',.44]].forEach(([a,b,k],i)=>hole(c,les(k,5+i),{color:a,to:b,depth:i?9:26,rough:2,lip:'rgba(255,190,176,.55)',sh:.8}));
   c.save();path(c,les(.97));c.clip();for(let i=0;i<7;i++){const a=i/7*TAU+.5;M.vessels(c,{from:[LX+Math.cos(a)*LR*.9,LY+Math.sin(a)*LR*.96],dir:a*57.3+180+(i%2?38:-38),len:170,w:9,color:i%2?'#e8574f':'#6d1026',seed:i+13,depth:3,lift:2,curl:1.1,side:.16})}c.restore();
   for(let i=0;i<95;i++){const a=r()*TAU,d=Math.sqrt(r())*LR*.86,x=LX+Math.cos(a)*d,y=LY+Math.sin(a)*d*1.06,k=5+r()*4.5;cut(c,G.ellipse(x,y,k*1.25,k,14),{color:'#f0a096',to:'#cc625e',lift:3,rough:.3,tex:.2,rim:.8});c.fillStyle='rgba(116,14,42,.9)';c.beginPath();c.arc(x+.6,y,k*.46,0,7);c.fill()}
   }
   // lamina dura, broken where the branch opens; then the ligament
   const wallY=y=>Math.abs(y-LY)<LR*.98,seg=(a,b)=>ys.filter(y=>y>=a&&y<=b);
   const at0=BP[BP.length-1][1];for(const[a,b]of sick?[[Y0,LY-LR*.93],[LY+LR*.93,Y1]]:[[Y0,at0-26],[at0+26,Y1]]){const s=seg(a,b);cut(c,[[...s.map(y=>[sx(y)+20,y]),...s.slice().reverse().map(y=>[sx(y)+58,y])]],{color:'#dcb679',to:'#bb884a',lift:12,rough:1,rim:1.3});cut(c,[[...s.map(y=>[sx(y)+20,y]),...s.slice().reverse().map(y=>[sx(y)+38,y])]],{color:'#fff3d8',to:'#eed6a8',lift:7,rough:.7,rim:1.5})}
   const lig=(s)=>{hole(c,[[...s.map(y=>[sx(y)-4,y]),...s.slice().reverse().map(y=>[sx(y)+24,y])]],{color:'#7d3a30',to:'#451d17',depth:12,rough:.4});const A=[],F=[];s.forEach((y0,i)=>{for(const o of[0,4]){const y=y0+o,e=[[sx(y),y],[sx(y)+12,y-6+(r()-.5)*5],[sx(y)+26,y-12]];(i%3?A:F).push(e)}});lines(c,A,{color:'#e99a82',w:2.6,a:.95});lines(c,F,{color:'#ffd6bd',w:1.7,a:.95})};if(sick){lig(seg(Y0,LY-LR*.8));lig(seg(LY+LR*.8,Y1))}else lig(ys);
   // the root
   const poly=(f,g)=>[[...side(f,g),[-150,Y1],[-150,Y0]]];
   cut(c,poly(sx,0),{color:'#d3a262',to:'#9f6c37',lift:18,rough:.7,rim:1.6,paint:x=>{for(const u of[-5,-11,-17])lines(x,[side(sx,u)],{color:'#5f3a14',w:1.9,a:.5});for(let i=0;i<120;i++){const y=Y0+r()*1040;x.fillStyle='rgba(66,34,12,.75)';x.beginPath();x.ellipse(sx(y)-4-r()*16,y,1.8,3.2,r(),0,7);x.fill()}}});
   [['#fae7bd','#e3ba76',0],['#f2d59b','#d6a660',.3],['#e6be7b','#c08c49',.58],['#d5a45f','#a77237',.8]].forEach(([a,b,t],i)=>hole(c,[soft([...ys.map(y=>[lerp(sx(y)-24,ax(y)+cw(y),t)+(i?7*n2(y/42+i*9):0),y]),...ys.slice().reverse().map(y=>[lerp(-170,ax(y)-cw(y),t)+(i?7*n1(y/40+i*7):0),y])],2)],{color:a,to:b,depth:11,rough:.8,lip:'rgba(255,248,226,.88)',sh:.72}));
   {const A=[],F=[];for(let y=Y0-60,i=0;y<Y1+60;y+=5.4,i++)for(const s of[1,-1]){const a=ax(y)+s*cw(y),b=s>0?sx(y)-26:-150;(i%2?A:F).push([0,.14,.28,.42,.56,.7,.84,1].map(u=>[lerp(a,b,u),y+Math.sin(u*6.28)*9-s*0-u*26]))}lines(c,A,{color:'#74441a',w:1.9,a:.42});lines(c,F,{color:'#fff6de',w:1.8,a:.55})}
   cut(c,[[...side(y=>ax(y)-cw(y),-13),...side(y=>ax(y)+cw(y),13).reverse()]],{color:'#ffeecd',to:'#e8c58c',lift:6,rough:.5,rim:1.4});cut(c,br(11,.03,.985),{color:'#ffeecd',to:'#e6c186',lift:6,rough:.6,rim:1.3});
   hole(c,[[...side(y=>ax(y)-cw(y)),...side(y=>ax(y)+cw(y)).reverse()]],{color:'#54221a',to:'#260d0a',depth:16,rough:.5});hole(c,br(0,0,1),{color:'#7c2a22',to:'#3a100f',depth:11,rough:.6});
   grain(c,-130,460,1350,1000,.22);c.fillStyle=pool(c,520,900,900,[[0,'rgba(255,240,205,.14)'],[.45,'rgba(255,240,205,0)'],[1,'rgba(20,5,16,.58)']]);c.fillRect(-150,Y0,1400,1060)},res);
  const gpPaint=(c,s,hi)=>cut(c,s,{color:'#f9a259',to:'#c95f1e',lift:4,rough:.8,rim:1.6,paint:x=>{hi(x);const r=rng(6);for(let i=0;i<200;i++){x.fillStyle=r()>.5?'rgba(255,238,206,.6)':'rgba(120,48,10,.35)';x.beginPath();x.arc(120+r()*560,480+r()*980,.8+r()*1.9,0,7);x.fill()}}});
  const main=plate(120,460,360,1000,c=>{cut(c,[[...side(y=>ax(y)-cw(y),2),...side(y=>ax(y)+cw(y),-2).reverse()]],{color:'#fbe9cc',to:'#d6b383',lift:3,rough:1});gpPaint(c,[[...side(y=>ax(y)-cw(y),8),...side(y=>ax(y)+cw(y),-8).reverse()]],x=>{lines(x,[side(y=>ax(y)-cw(y)*.45)],{color:'#ffe3c0',w:12,a:.65});lines(x,[side(y=>ax(y)+cw(y)*.5)],{color:'#8a3a0e',w:10,a:.3})})},1);
  const run=plate(260,800,440,260,c=>{cut(c,br(-1),{color:'#fbe9cc',to:'#d6b383',lift:2,rough:1});const e=BP[BP.length-1];gpPaint(c,[...br(-5,0,1),G.ellipse(e[0]+1,e[1],bw(1)-3,bw(1)-3)],x=>{lines(x,[BP.map(([a,b])=>[a-2,b-7])],{color:'#ffe9cb',w:8,a:.8})})},1.2);
  return{ax,cw,sx,side,BP,BN,bw,br,les,LX,LY,LR,Y0,Y1,ys,world,main,run}})();
 // ================================================================ b4: the belief. A hot plugger drives filling into the branch; the healed bone is only a dashed wish
 S.headline('b4',{size:98});
 {const{ax,cw,sx,side,BP,BN,bw,br,les,LX,LY,LR,main,run}=SIDE,world=SIDE.world(true);
  const ghost=once(()=>foam({x0:LX-LR,y0:LY-LR*1.1,x1:LX+LR,y1:LY+LR*1.1,seed:7,size:(x,y)=>Math.hypot(x-LX,(y-LY)/1.08)<LR*.98?66:0,strut:15,tries:5000}));
  // the plugger: a steel cone with depth rings, its tip heated
  const PW=y=>33-y*.030,cap=[...Array(17)].map((_,i)=>{const a=Math.PI*i/16;return[Math.cos(a)*33,Math.sin(a)*9]});
  const plug=plate(-80,-900,160,930,c=>{const s=[[...cap,[-PW(-900),-900],[PW(-900),-900]]];lit.cut(c,s,{color:'steel',cyl:'x',lift:0});c.save();path(c,s);c.clip();c.fillStyle=grad(c,-40,0,40,0,[[0,'rgba(18,28,58,.55)'],[.16,'rgba(18,28,58,0)'],[.27,'rgba(255,255,255,.75)'],[.36,'rgba(255,255,255,.1)'],[.62,'rgba(18,28,58,.12)'],[1,'rgba(14,22,50,.72)']]);c.fillRect(-90,-900,180,930);const r=rng(5);for(let i=0;i<120;i++){const y=-880+r()*890;c.strokeStyle=r()>.5?'rgba(255,255,255,.16)':'rgba(16,28,60,.13)';c.lineWidth=1;c.beginPath();c.moveTo(-60,y);c.lineTo(60,y+(r()-.5)*2);c.stroke()}
   for(const y of[-118,-204,-290,-376]){const k=PW(y);c.fillStyle='rgba(10,16,40,.78)';c.fillRect(-k,y-6,2*k,12);c.fillStyle='rgba(255,255,255,.6)';c.fillRect(-k,y+6,2*k,2.4);c.fillStyle='rgba(8,12,34,.35)';c.fillRect(-k,y-9,2*k,3)}c.restore()},1.1);
  const hotTip=plate(-80,-300,160,340,c=>{path(c,[[...cap,[-PW(-280),-280],[PW(-280),-280]]]);c.fillStyle=grad(c,0,8,0,-190,[[0,'rgba(255,214,120,.96)'],[.14,'rgba(255,138,44,.92)'],[.42,'rgba(214,52,24,.62)'],[.75,'rgba(120,20,40,.25)'],[1,'rgba(90,20,60,0)']]);c.fill()},1);
  const tB=at('b4','belief'),tS=at('b4','simple'),tF=at('b4','fill'),tH=at('b4','heals'),tX=at('b4','better'),t0=B.b4.t0-.12,out=B.b5.t0-.12;
  const w=S.group({order:22,px:BP[40][0],py:BP[40][1]}).show(t0-.08).hide(out+.62);S.lat={w,LX,LY,LR};
  // dive out of the cabinet: through the lit branch of the third tooth
  const J=TOOTH[2].br[0].at(.5),jx=671+J[0]*.645,jy=1112+J[1]*.645,Z=3.3,D0=t0-.16;S.hall.to(D0,{s:Z,x:BP[40][0]-S.hall.px-(jx-S.hall.px)*Z,y:BP[40][1]-S.hall.py-(jy-S.hall.py)*Z},.5,'io').hide(D0+.52);
  w.set(-1,{s:1/Z}).to(D0,{s:1},.5,'io');S.sfx(D0,'whoosh',.7);
  const round=(c,t)=>{if(t<D0+.56)iris(c,BP[40][0],BP[40][1],lerp(0,1500,E.in(clamp((t-D0-.1)/.42))),w.get('s',t))};
  w.add(S.dyn((c,t)=>{round(c,t);put(c,world)}));
  // the lesion's wishful bone: dashed struts knit from the rim inwards
  w.add(S.dyn((c,t)=>{const p=E.io(clamp((t-tH)/.8)),q=E.out(clamp((t-tX)/.4));if(p<=0)return;const g=ghost(),k=1.08*LR*(1-p);c.save();path(c,les(.99));c.clip();c.beginPath();c.rect(LX-400,LY-400,800,800);c.ellipse(LX,LY,Math.max(.01,k),Math.max(.01,k*1.08),0,0,7);c.clip('evenodd');path(c,[[[LX-260,LY-260],[LX+260,LY-260],[LX+260,LY+260],[LX-260,LY+260]],...g]);c.fillStyle=`rgba(255,238,204,${(.30+.26*q).toFixed(3)})`;c.fill('evenodd');path(c,g);c.setLineDash([15,11]);c.lineDashOffset=-t*20;c.lineCap='round';c.lineWidth=8;c.strokeStyle='rgba(50,12,12,.5)';c.save();c.translate(2,4);c.stroke();c.restore();c.lineWidth=5.5;c.strokeStyle='#fff6e2';c.stroke();c.restore();
    c.save();path(c,les(1.0));c.setLineDash([26,18]);c.lineDashOffset=t*26;c.lineCap='round';c.lineWidth=11;c.strokeStyle=`rgba(255,246,226,${(p*.95).toFixed(3)})`;c.stroke();c.restore()}));
  S.sfx(tH,'slide',.5);S.sfx(tX,'tick',.6);
  const press=t=>{const a=E.io(clamp((t-tB+.15)/Math.max(.4,tS-tB+.2))),b=E.io(clamp((t-tF+.10)/.62));return lerp(lerp(560,716,a),846,b)},flow=t=>E.io(clamp((t-tF-.02)/.66));
  w.add(S.dyn((c,t)=>{round(c,t);const y=press(t),x=ax(y),u=flow(t),h=clamp((t-t0-.1)/.7),top=Math.max(y-2,714);
   if(u>0){const i=Math.round(u*(BP.length-1)),P=BP[i];c.save();c.beginPath();br(6,0,u)[0].forEach(([a,b],k)=>k?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.moveTo(P[0]+bw(u)+3,P[1]);c.arc(P[0],P[1],bw(u)+3,0,-TAU,true);c.clip();put(c,run);c.restore()}
   c.save();c.beginPath();c.moveTo(60,top-4);c.quadraticCurveTo(ax(top),top+16,520,top-4);c.lineTo(520,1500);c.lineTo(60,1500);c.clip();put(c,main);c.restore();
   // softened, glowing filling round the tip
   c.save();c.globalCompositeOperation='screen';c.beginPath();side(y=>ax(y)-cw(y)).forEach(([a,b],k)=>k?c.lineTo(a,b):c.moveTo(a,b));side(y=>ax(y)+cw(y)).reverse().forEach(([a,b])=>c.lineTo(a,b));c.closePath();c.clip();c.fillStyle=pool(c,ax(top),top+16,170,[[0,`rgba(255,190,90,${(.85*h).toFixed(3)})`],[.5,`rgba(255,120,40,${(.3*h).toFixed(3)})`],[1,'rgba(255,100,20,0)']]);c.fillRect(60,top-170,460,380);c.restore();
   c.save();c.translate(x,y);c.rotate(.098);for(const[d,a]of[[22,.16],[13,.22],[6,.26]]){c.fillStyle=`rgba(20,6,10,${a})`;c.fillRect(-34+d,-700,68,704)}put(c,plug);c.save();c.globalAlpha*=h*(.88+.12*Math.sin(t*7));put(c,hotTip);c.restore();c.restore();
   c.globalCompositeOperation='screen';c.fillStyle=pool(c,x,y-10,300,[[0,`rgba(255,150,60,${(.42*h).toFixed(3)})`],[1,'rgba(255,110,30,0)']]);c.fillRect(x-300,y-310,600,600)}));
  // a crumb of filling and sealer reaches the outer end
  const puff=spriteAt(chunk(30,25,9),BP[BP.length-1][0]+16,BP[BP.length-1][1]+3).set(-1,{s:0}).to(tF+.52,{s:1.15},.2,'back').to(tF+.72,{s:1},.3,'spring');w.add(puff);S.sfx(tF,'thud',.7);
  const f=plate(-160,430,1400,1080,c=>{const k=c.getTransform().a;c.filter=`blur(${12*k}px)`;for(const[p,wd]of[[[[-170,1010],[-60,1180],[70,1330],[260,1560]],170],[[[1010,430],[1090,560],[1160,700],[1300,820]],150]]){path(c,G.strip(smooth(p),wd));c.fillStyle='#1c0b12';c.fill()}c.filter='none'},.5);S.dyn(c=>put(c,f,.94),{order:23,z:70}).show(t0+.42).hide(out+.1).sway({x:10,y:6,period:7});
  S.cam.to(t0+.45,{x:34,y:16,s:1.09},Math.max(.6,tH-t0-.5),'sine').to(tH,{x:96,y:22,s:1.14},Math.max(.5,out-tH-.05),'io')}
 // ================================================================ one light per tooth: root-shaped panes with a canal and one side branch, set in a rose window. The inner ring is 955 long, so the window can be rolled out into a bar
 const RIN=152,RLEN=258,BAR=955;
 const fan=(N,m)=>{const A=TAU*(1-m),W=BAR/N/2;return i=>{const u=(i+.5)/N-.5;if(A<.03)return{x:u*BAR,y:0,a:0,wi:W,wo:W};const R=BAR/A,p=u*A;return{x:R*Math.sin(p),y:R-R*Math.cos(p),a:p,wi:W,wo:W*(R+RLEN)/R}}};
 const GL={lit:{g:['#ffdf98','#ffc968','#fff1cd'],canal:'#8f4a1c',br:'#8a3f16',hi:'#fffdf0'},bac:{g:['#9b52ee','#7a30d2','#c795ff'],canal:'#35105f',br:'#fbeaff',hi:'#efdcff'},dead:{g:['#1b1521','#0d0912','#2d2536'],canal:'#000',br:'#000',hi:'#75698a'},gp:{g:['#ffa04c','#ee7520','#ffdcae'],canal:'#a23f0a',br:'#fff3dd',hi:'#fff1dc'}};
 const PV=[[0,.2],[.018,.52],[.05,.68],[.12,.77],[.3,.81],[.5,.82],[.62,.83],[.68,.97],[.80,1.07],[.92,1.02],[.985,.80]];
 const paneAt=(c,q,L,i,st,fine)=>{const K0=GL[st],w=v=>lerp(q.wi,q.wo,v)*.82,W=w(.85),top=Math.min(15,W*.62);c.save();c.translate(q.x,q.y);c.rotate(q.a);c.translate(0,-5);const H=L-10;
  const s=[...PV.map(([v,k])=>[w(v)*k,-v*H]),[w(1)*.42,-H-top*.2],[0,-H+top],[-w(1)*.42,-H-top*.2],...PV.slice().reverse().map(([v,k])=>[-w(v)*k,-v*H])],r=rng(i*7+3),tn=r();
  path(c,[fine?soft(s,1):s]);const g=c.createLinearGradient(0,0,0,-H);g.addColorStop(0,mix(K0.g[0],K0.g[1],tn*.7));g.addColorStop(.55,mix(K0.g[1],K0.g[0],tn*.6));g.addColorStop(.66,mix(K0.g[1],K0.g[2],.35));g.addColorStop(.74,K0.g[2]);g.addColorStop(1,mix(K0.g[2],K0.g[0],tn*.5));c.fillStyle=g;c.fill();
  if(fine){c.save();c.clip();for(let y=-8;y>-H*.64;y-=5.2){c.strokeStyle=st==='dead'?'rgba(150,130,170,.14)':'rgba(110,56,10,.16)';c.lineWidth=1;c.beginPath();c.moveTo(-W,y-4);c.quadraticCurveTo(0,y+2,W,y-4);c.stroke()}
   c.fillStyle=`rgba(255,255,255,${st==='dead'?.05:.34})`;c.beginPath();c.moveTo(-W*1.2,0);c.lineTo(-W*.5,0);c.lineTo(-W*.62,-H);c.lineTo(-W*1.4,-H);c.fill();c.fillStyle='rgba(60,14,20,.16)';c.beginPath();c.moveTo(W*1.2,0);c.lineTo(W*.46,0);c.lineTo(W*.66,-H);c.lineTo(W*1.4,-H);c.fill();c.restore();
   // the lead line between crown and root
   c.strokeStyle='rgba(24,12,20,.85)';c.lineWidth=Math.max(1.2,W*.10);c.beginPath();c.moveTo(-w(.66)*.98,-H*.66);c.quadraticCurveTo(0,-H*.66+W*.5,w(.66)*.98,-H*.66);c.stroke()}
  // canal, chamber, one side branch
  const k=v=>w(v)*lerp(.11,.17,clamp(v/.6)),CH=[...[.03,.2,.4,.58].map(v=>[k(v),-v*H]),[w(.66)*.32,-H*.665],[w(.7)*.42,-H*.72],[w(.72)*.34,-H*.785],[0,-H*.705],[-w(.72)*.34,-H*.785],[-w(.7)*.42,-H*.72],[-w(.66)*.32,-H*.665],...[.58,.4,.2,.03].map(v=>[-k(v),-v*H])];path(c,[fine?soft(CH,1):CH]);c.fillStyle=K0.canal;c.fill();
  const bw=Math.max(1.3,W*.17),B0=[0,-H*.37],B1=[w(.3)*.44,-H*.36],B2=[w(.28)*.80,-H*.30];c.lineCap='round';if(st==='bac'||st==='gp'){c.strokeStyle=st==='bac'?'rgba(244,214,255,.55)':'rgba(255,240,214,.6)';c.lineWidth=bw*2.6;c.beginPath();c.moveTo(...B0);c.quadraticCurveTo(...B1,...B2);c.stroke()}c.strokeStyle=K0.br;c.lineWidth=bw*1.25;c.beginPath();c.moveTo(...B0);c.quadraticCurveTo(...B1,...B2);c.stroke();
  if(fine&&st==='bac')for(let j=0;j<7;j++){const u=r(),x=lerp(B0[0],B2[0],u)+(r()-.5)*W*.5,y=lerp(B0[1],B2[1],u)+(r()-.5)*W*.9,z=W*(.11+r()*.08);c.fillStyle='#fff4ff';c.beginPath();c.arc(x,y,z,0,7);c.fill();c.strokeStyle='#5a1ea0';c.lineWidth=z*.4;c.stroke()}
  if(fine){path(c,[soft(s,1)]);c.strokeStyle=K0.hi;c.globalAlpha=st==='dead'?.34:.6;c.lineWidth=1.2;c.stroke()}c.restore()};
 const bloom=(c,w,h,b,a)=>{const k=c.getTransform(),cv=c.canvas,t=createCanvas(cv.width,cv.height),q=t.getContext('2d');q.filter=`blur(${b*k.a}px)`;q.drawImage(cv,0,0);c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='screen';c.globalAlpha=a;c.drawImage(t,0,0);c.restore()};
 const panes=(c,N,m,L,st,fine)=>{const f=fan(N,m);for(let i=0;i<N;i++)paneAt(c,f(i),L,i,typeof st==='function'?st(i):st,fine)};
 // in the ring, light no 1 stands just right of twelve o'clock; the rest follow clockwise
 const ring=(c,N,st)=>{for(let i=0;i<N;i++){const a=(i+.5)/N*TAU,W=BAR/N/2;paneAt(c,{x:Math.sin(a)*RIN,y:-Math.cos(a)*RIN,a,wi:W,wo:W*(RIN+RLEN)/RIN},RLEN,i,st,true)}};
 const roseLit=(N,res)=>plate(-490,-490,980,980,c=>{c.save();for(const[d,a]of[[34,.12],[22,.18],[12,.24]]){c.fillStyle=`rgba(3,5,20,${a})`;c.beginPath();c.arc(d*.6,d,474,0,7);c.fill()}c.restore();c.fillStyle='#160f1e';c.beginPath();c.arc(0,0,420,0,7);c.fill();ring(c,N,'lit');bloom(c,980,980,9,.5);
  // stone ring with round lights, gold fillets, the hub
  const O=(r0,r1)=>[...G.ellipse(0,0,r0),...G.ellipse(0,0,r1)];cut(c,O(470,414),{color:'#36518f',to:'#1a2b57',lift:16,rough:.5,rim:1.6});for(let i=0;i<36;i++){const a=(i+.5)/36*TAU,x=Math.sin(a)*442,y=-Math.cos(a)*442;hole(c,G.ellipse(x,y,i%3===1?15:9),{color:'#ffe2a0',to:'#e8b45a',depth:7,rough:.3,lip:'rgba(255,230,170,.8)'})}
  lit.cut(c,O(475,464),{color:'gold',lift:6});lit.cut(c,O(420,409),{color:'gold',lift:6});cut(c,G.ellipse(0,0,150),{color:'#243a72',to:'#111d42',lift:14,rough:.4,rim:1.4,paint:q=>{for(let i=0;i<48;i++){const a=i/48*TAU;q.strokeStyle='rgba(170,200,255,.10)';q.lineWidth=2;q.beginPath();q.moveTo(Math.cos(a)*30,Math.sin(a)*30);q.lineTo(Math.cos(a)*138,Math.sin(a)*138);q.stroke()}q.fillStyle=pool(q,-40,-60,190,[[0,'rgba(150,186,255,.22)'],[1,'rgba(150,186,255,0)']]);q.fillRect(-160,-160,320,320)}});lit.cut(c,O(154,143),{color:'gold',lift:5})},res);
 const roseSt=(N,st,res)=>plate(-490,-490,980,980,c=>{ring(c,N,st);if(st!=='dead')bloom(c,980,980,8,.55);c.save();c.globalCompositeOperation='destination-in';const p=[...G.ellipse(0,0,409)];path(c,p);c.fill();c.restore();c.save();c.globalCompositeOperation='destination-out';c.beginPath();c.arc(0,0,154,0,7);c.fill();c.restore()},res);
 const sector=(c,N,n)=>{if(n>=N)return;c.beginPath();c.moveTo(0,0);c.arc(0,0,520,-Math.PI/2,-Math.PI/2+n/N*TAU);c.closePath();c.clip()};
 const R56=roseLit(56,1.75),R107=roseLit(107,1.75),P56=roseSt(56,'bac',1.75),D56=roseSt(56,'dead',1),D107=roseSt(107,'dead',1.75);
 // the wall they are set in
 const chapel=plate(-170,430,1420,1060,c=>{const r=rng(9);c.fillStyle='#0b1230';c.fillRect(-170,430,1420,1060);for(let j=0,y=430;y<1500;j++,y+=86)for(let x=-170-r()*120;x<1260;){const w=120+r()*130;cut(c,G.rrect(x+2,y+2,w-4,82,5),{color:mix('#2a3f78','#1c2c5a',r()),to:mix('#1a2852','#121d40',r()),lift:5,rough:1.6,rim:1.1,tex:.7});x+=w}
  {c.save();c.globalCompositeOperation='screen';for(let i=0;i<22;i++){const a=i/22*TAU+.1+(r()-.5)*.1,w=.035+r()*.05;path(c,[[[540,985],[540+Math.cos(a-w)*1000,985+Math.sin(a-w)*1000],[540+Math.cos(a+w)*1000,985+Math.sin(a+w)*1000]]]);c.fillStyle=pool(c,540,985,820,[[0,'rgba(255,214,130,.22)'],[.6,'rgba(255,206,120,.08)'],[1,'rgba(255,206,120,0)']]);c.fill()}c.restore()}
  for(const[k,w,al]of[[640,20,1],[610,7,.9]]){const p=[];for(let i=0;i<=60;i++){const a=Math.PI*(1+i/60);p.push([540+Math.cos(a)*k*.94,1000+Math.sin(a)*k*.92])}const s=G.strip([[540-k*.94,1500],...p,[540+k*.94,1500]],w);k===640?cut(c,s,{color:'#3a5594',to:'#22366c',lift:12,rough:.5}):lit.cut(c,s,{color:'gold',lift:5})}
  c.fillStyle=pool(c,540,960,860,[[0,'rgba(255,214,130,.34)'],[.4,'rgba(255,196,110,.12)'],[.7,'rgba(10,14,40,.2)'],[1,'rgba(4,6,24,.8)']]);c.fillRect(-170,430,1420,1060)},.9);
 const pillars=plate(-220,400,1520,1120,c=>{const k=c.getTransform().a;c.filter=`blur(${13*k}px)`;for(const[s,x]of[[1,38],[-1,1046]]){path(c,[[[x-s*200,400],[x+s*96,400],[x+s*40,520],[x+s*8,660],[x,820],[x,1320],[x+s*30,1360],[x+s*30,1520],[x-s*200,1520]]]);c.fillStyle='#050816';c.fill()}c.filter=`blur(${7*k}px)`;c.strokeStyle='rgba(255,214,140,.30)';c.lineWidth=6;for(const[s,x]of[[1,38],[-1,1046]]){open(c,smooth([[x+s*92,410],[x+s*38,520],[x+s*6,660],[x-s*2,820],[x-s*2,1320]]));c.stroke()}c.filter='none'},.5);
 // ================================================================ b5: the lesion becomes a window. 56 failures, 34 with bacteria; then the window of the 107 successes rolls in
 {const t0=B.b5.t0-.14,tS=at('b5','six'),tF=at('b5','failures'),tB=at('b5','bacteria'),tR=at('b5','branches'),tU=Math.max(tR+.3,at('b5','successes')-.16),tN=at('b5','none'),{LX,LY,LR}=S.lat,t6=B.b6.t0-.16,tMore=at('b6','More'),tHalf=Math.max(at('b6','half'),tMore+.5),t7=B.b7.t0-.12;
  const sweep=Math.max(.7,Math.min(1.1,tR-tB+.1)),nB=t=>t<tB?0:Math.min(34,Math.floor(34*E.io(clamp((t-tB)/sweep))+1e-6)),dT=at('b6','tissue'),n44=t=>Math.min(44,Math.floor(44*E.io(clamp((t-tMore-.3)/.9))+1e-6)),n59=t=>t<tMore?1:Math.max(1,Math.min(59,Math.floor(59*E.io(clamp((t-tMore)/Math.max(.8,tHalf-tMore+.35)))+1e-6)));
  const wall=S.dyn((c,t)=>{if(t<t0+.6){const r=lerp(LR*1.1,1600,E.in(clamp((t-t0-.02)/.5)));c.save();c.beginPath();c.arc(LX,LY,r,0,7);c.clip();put(c,chapel);c.restore();c.strokeStyle='#f0c25c';c.lineWidth=9;c.beginPath();c.arc(LX,LY,r,0,7);c.stroke();c.strokeStyle='rgba(255,244,206,.7)';c.lineWidth=2.5;c.beginPath();c.arc(LX,LY,r-3,0,7);c.stroke()}else put(c,chapel)},{order:24}).show(t0).hide(t7+.62);
  S.S5={t0,t7};
  const f=S.group({x:LX,y:LY,order:26}).show(t0).hide(t7+.3),halo=S.glow({x:0,y:0,r:760,color:'gold',a:.32});f.add(halo);
  f.add(S.dyn((c,t)=>{if(t>t7)c.globalAlpha*=1-clamp((t-t7)/.22);put(c,R56);const n=t<t6+1?nB(t):0,q=1-clamp((t-t6+.05)/.35);if(n>0&&q>0){c.save();c.globalAlpha*=q;sector(c,56,n);put(c,P56);c.restore();
    // the newest light flares as it turns
    if(t<tB+sweep+.3){const a=(n-.5)/56*TAU,X=Math.sin(a)*250,Y=-Math.cos(a)*250;c.globalCompositeOperation='screen';c.fillStyle=pool(c,X,Y,120,[[0,'rgba(220,160,255,.85)'],[1,'rgba(170,90,255,0)']]);c.fillRect(X-120,Y-120,240,240);c.globalCompositeOperation='source-over'}
    const p=clamp(1-Math.abs(t-tR-.18)/.4);if(p>0){c.save();c.globalCompositeOperation='screen';c.globalAlpha*=p*.55;sector(c,56,n);put(c,P56);c.restore()}}
   const d=n44(t);if(d>0){c.save();sector(c,56,d);put(c,D56);c.restore()}}));
  // hub: first how many failures, then how many of them held bacteria
  const h1=S.text('56',{x:0,y:-26,size:178,color:'cream',lift:8,thick:4}).set(-1,{s:0}).to(tF-.05,{s:1},.4,'back').to(tB-.02,{s:.2,a:0},.18,'in'),h2=S.text('failures',{x:0,y:76,size:54,color:'cream',lift:4,thick:1}).set(-1,{a:0}).to(tF+.12,{a:1},.25).to(tU-.05,{a:0},.2);
  const cnt=S.counter({x:0,y:-42,size:198,color:'gold',from:0}).set(-1,{a:0,s:.5}).to(tB,{a:1,s:.82},.25,'back').to(tB+.01,{v:34},sweep,'io').to(tU-.05,{s:1,y:-28},.3,'out').to(t6-.05,{a:0},.2),of=S.text('of 56',{x:0,y:46,size:62,color:'cream',lift:4,thick:1}).set(-1,{a:0}).to(tB+.1,{a:1},.25).to(tU-.05,{y:88,s:1.2},.3,'out').to(t6-.05,{a:0},.2);h2.to(tB,{y:100,s:.8},.3,'io');
  f.add(h1,h2,cnt,of);
  f.set(-1,{s:LR*1.1/474});f.to(t0,{x:540,y:1590,s:2.15},.62,'io').to(tS-.06,{x:540,y:1000,s:.95},.85,'io');f.to(tU,{x:277,y:948,s:.565},.6,'io');S.sfx(t0,'whoosh',.6);S.sfx(tB,'slide',.5);S.sfx(tB+sweep,'thud',.6);
  const g=S.group({x:1480,y:948,s:.565,order:27}).show(tU-.05).hide(t7+.3),halo2=S.glow({x:0,y:0,r:760,color:'gold',a:.32});g.add(halo2);S.w107=g;S.w56=f;
  const wheel=S.dyn((c,t)=>{if(t>t7)c.globalAlpha*=1-clamp((t-t7)/.22);put(c,R107);const n=t<t6?0:n59(t),q=1-clamp((t-t7+.05)/.4);if(n>0&&q>0){const u=E.io(clamp((t-dT+.12)/.5));if(u>0){c.save();c.globalAlpha*=q;sector(c,107,n);put(c,D107);c.restore()}}});wheel.set(-1,{rot:148}).to(tU+.02,{rot:0},.72,'out');g.add(wheel);
  g.to(tU+.02,{x:803},.72,'out');S.sfx(tU,'slide',.6);S.sfx(tU+.7,'thud',.7);
  const z1=S.text('0',{x:0,y:-28,size:198,color:'gold',lift:8,thick:4}).set(-1,{s:0}).to(tN-.06,{s:1},.36,'back').to(t6-.05,{a:0},.2),z2=S.text('of 107',{x:0,y:88,size:74,color:'cream',lift:4,thick:1}).set(-1,{a:0}).to(tN+.04,{a:1},.25).to(t6-.05,{a:0},.2);g.add(z1,z2);
  halo2.to(tN-.04,{a:.85},.2,'out').to(tN+.2,{a:.32},.7,'sine');S.sfx(tN,'pop',.6);
  const L1=S.text('Failures',{x:277,y:1281,size:66,color:'cream',lift:6,thick:2,order:28}).from(tU+.3,{y:'+=60',a:0},.4,'back').hide(t6+.2),L2=S.text('Successes',{x:803,y:1281,size:66,color:'cream',lift:6,thick:2,order:28}).from(tU+.5,{y:'+=60',a:0},.4,'back').hide(t6+.2);L1.to(t6-.1,{y:1480,a:0},.25,'in');L2.to(t6-.06,{y:1480,a:0},.25,'in');
  const pl=S.dyn(c=>put(c,pillars),{order:30,z:70}).show(t0+.35).hide(t7+.4).sway({x:7,y:4,period:8});pl.from(t0+.35,{a:0},.3);pl.to(tU,{sx:1.13},.6,'io');pl.to(t7-.05,{a:0},.3);
  S.cam.to(t0,{x:0,y:0,s:1},.5,'io');
  // ============================================================== b6: one light goes dark, then 59 of the 107, past the half mark; 44 of the 56 failures beside them
  f.to(t6,{x:-420,y:760},.4,'in').set(t6+.6,{x:-260,y:742,s:.275}).to(tMore+.15,{x:160},.55,'back');
  g.to(t6,{x:530,y:1760,s:2.7},.5,'io').to(tMore-.34,{x:618,y:996,s:.79},.62,'io');S.sfx(t6,'whoosh',.5);S.sfx(dT,'drop',.6);
  
  const c2=S.counter({x:0,y:-28,size:184,color:'gold',from:1}).set(-1,{a:0,s:.6}).to(tMore+.2,{a:1,s:1},.25,'back'),D=Math.max(.8,tHalf-tMore+.35);c2.set(tMore,{v:1}).to(tMore+.005,{v:59},D,'io').to(t7-.05,{a:0},.2);const o2=S.text('of 107',{x:0,y:84,size:72,color:'cream',lift:4,thick:1}).set(-1,{a:0}).to(tMore+.3,{a:1},.25).to(t7-.05,{a:0},.2);g.add(c2,o2);S.sfx(tMore,'slide',.5);
  // the half mark: a gold hand at six o'clock
  const hand=S.dyn(c=>{lit.cut(c,[[[-5,150],[5,150],[7,446],[-7,446]]],{color:'gold',cyl:'x',lift:8});lit.cut(c,G.ellipse(0,446,46),{color:'gold',lift:10});lit.txt(c,'half',0,456,34,{color:'#2a1a08',w:800,press:false})},{px:0,py:0}).show(tMore+.1);hand.set(-1,{s:0}).to(tMore+.12,{s:1},.45,'back').to(t7-.05,{s:0},.25,'in');g.add(hand);S.sfx(tHalf+.1,'thud',.6);
  const T1=S.text('44 of 56',{x:148,y:918,size:50,color:'cream',lift:6,thick:2,order:29}).show(tMore).from(tMore+.6,{a:0,y:'+=40'},.35,'back').to(t7-.1,{a:0},.2).hide(t7+.2),T2=S.text('failures',{x:148,y:966,size:44,color:'cream',lift:5,thick:1,order:29}).show(tMore).from(tMore+.7,{a:0,y:'+=40'},.35,'back').to(t7-.1,{a:0},.2).hide(t7+.2);
  const tq=at('b6','successes');halo2.to(tq,{a:.75},.25,'out').to(tq+.3,{a:.3},.7,'sine')
  // inside that one light: dead tissue in the branch, sound bone beside it
  {const{BP,bw,br,sx,ys}=SIDE,W=SIDE.world(false,1.5),tD=at('b6','Dead'),tR0=at('b6','rule'),tO=tMore-.42,px=BP[60][0],py=BP[60][1],m=S.group({order:29,px,py,x:540-px,y:985-py}).show(t6+.1).hide(tO+.44);m.set(-1,{sx:-1.2,sy:1.2}).to(t6+.1,{sx:-1.62,sy:1.62},.6,'soft').to(t6+.72,{sx:-1.74,sy:1.74,rot:-1.6},Math.max(.5,tO-t6-.74),'sine');
   const rd=t=>t<t6+.75?lerp(10,1300,E.in(clamp((t-t6-.1)/.5))):t>tO?lerp(1150,0,E.io(clamp((t-tO)/.42))):0,clipD=(c,t)=>{const r=rd(t);if(r)iris(c,px,py,r,m.get('sy',t))};
   const tissue=dead=>plate(260,800,440,260,c=>{const r=rng(dead?8:9);cut(c,br(-2,0,1),dead?{color:'#34262f',to:'#120c12',lift:4,rough:2.2,rim:1}:{color:'#d9484c',to:'#8c1f2a',lift:3,rough:1.6,rim:1.3});c.save();path(c,br(-3,0,1));c.clip();const n=BP.length-1;for(let i=0;i<(dead?210:120);i++){const k=Math.floor(r()*n),[x,y]=BP[k],h=(r()-.5)*2*bw(k/n)*.92,X=x+(r()-.5)*8,Y=y+h;if(dead){const z=1.4+r()*4.6;if(r()>.42)cut(c,G.blob(X,Y,z*1.3,z,{seed:i,amp:.35,lobes:4}),{color:r()>.5?'#5a4652':'#241a22',to:'#0d080d',lift:1.6,rough:.3,tex:.2,rim:.6});else{c.strokeStyle=r()>.5?'rgba(140,116,132,.5)':'rgba(0,0,0,.6)';c.lineWidth=1+r()*1.6;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+8+r()*10,Y+(r()-.5)*12,X+16+r()*16,Y+(r()-.5)*14);c.stroke()}}else{c.strokeStyle=r()>.5?'rgba(255,196,184,.6)':'rgba(116,14,28,.45)';c.lineWidth=1+r()*2;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+12,Y+(r()-.5)*14,X+30+r()*20,Y+(r()-.5)*12);c.stroke()}}c.restore()},2),red=tissue(false),blk=tissue(true);
   m.add(S.dyn((c,t)=>{clipD(c,t);put(c,W);put(c,red);const u=E.io(clamp((t-tD-.22)/.75));if(u>0){const P=BP[Math.round(u*(BP.length-1))];c.save();c.beginPath();c.rect(200,700,P[0]-200+6*Math.sin(t*9),500);c.arc(P[0],P[1],bw(u)+7,0,7);c.clip();put(c,blk);c.restore()}put(c,SIDE.main);
    // the bone stays sound: gold light runs down its struts
    const v=(t-tR0+.05)/.95;if(v>0){const g=c.createLinearGradient(0,lerp(560,1420,v)-190,0,lerp(560,1420,v)+190);g.addColorStop(0,'rgba(255,206,104,0)');g.addColorStop(.5,'rgba(255,206,104,.62)');g.addColorStop(1,'rgba(255,206,104,0)');c.save();c.beginPath();ys.forEach((y,i)=>i?c.lineTo(sx(y)+20,y):c.moveTo(sx(y)+20,y));c.lineTo(1240,1480);c.lineTo(1240,430);c.closePath();c.clip();c.globalCompositeOperation='overlay';c.fillStyle=g;c.fillRect(500,430,760,1050);c.globalCompositeOperation='screen';c.globalAlpha*=.35;c.fillRect(500,430,760,1050);c.restore()}}));
   S.sfx(tD+.2,'drop',.6);S.sfx(tR0,'slide',.4);
   // the rim of the round opening
   m.add(S.dyn((c,t)=>{const r=rd(t);if(!r)return;const k=m.get('sy',t),q=Math.max(.5,r/k);c.lineWidth=16/k;c.strokeStyle='rgba(12,6,20,.45)';c.beginPath();c.arc(px,py+5/k,q+4/k,0,7);c.stroke();c.lineWidth=9/k;c.strokeStyle='#f0c25c';c.beginPath();c.arc(px,py,q,0,7);c.stroke()}));
   label('Dead tissue',{x:742,y:1205,tx:556,ty:1010,r:0,size:46,color:'#cbb9c6',t0:tD+.5,t1:tO-.12,order:40,z:0});label('Sound bone',{x:232,y:700,tx:214,ty:900,r:0,size:46,color:'#ffd98a',t0:Math.min(tR0,at('b6',"didn't")+.05),t1:tO-.12,order:41,z:0})}}
 // ================================================================ b7: both windows roll out into bars of the same length, on a page of the study
 const BK=(()=>{const t7=S.S5.t7,t8=B.b8.t0-.10,tM=at('b7','Material'),tO=at('b7','more'),tA=at('b7','authors'),tN=at('b7','never'),tP=at('b7','tested'),L=148,Y1=905,Y2=1197,X0=540-BAR/2,W1=BAR*7/56,W2=BAR*31/107,INK='#1d2c5c',OR='#c4560f';
  const comb=(N,st)=>plate(-500,-L-34,1000,L+70,c=>{if(st==='lit'){for(const[d,a]of[[22,.14],[13,.18],[6,.24]]){c.fillStyle=`rgba(60,36,8,${a})`;c.fillRect(-484+d*.6,-L-10+d,968,L+18)}c.fillStyle='#160f1e';c.fillRect(-484,-L-10,968,L+18)}panes(c,N,1,L,st,true);if(st==='gp'){c.save();c.globalCompositeOperation='source-atop';c.fillStyle='rgba(232,92,10,.26)';c.fillRect(-500,-L-34,1000,L+70);c.restore()}if(st!=='dead')bloom(c,1000,L+70,6,st==='gp'?.35:.4);if(st==='lit')for(const y of[-L-16,4])lit.cut(c,G.rrect(-490,y,980,13,4),{color:'gold',cyl:'y',lift:6})},1.25);
  const C={56:comb(56,'lit'),107:comb(107,'lit')},Cg={56:comb(56,'gp'),107:comb(107,'gp')};
  // a page of a journal: laid paper, two columns of print, a double rule
  const paperBg=(c,seed,print)=>{const r=rng(seed);cut(c,[[[-60,560],[1140,560],[1140,1440],[-60,1440]]],{color:'#fbf2dc',to:'#ead8b0',lift:0,rough:0,rim:0,paint:q=>{for(let y=560;y<1440;y+=7){q.strokeStyle='rgba(150,112,52,.07)';q.lineWidth=1.4;q.beginPath();q.moveTo(-60,y);q.lineTo(1140,y+(r()-.5)*2);q.stroke()}
    if(print)for(const[x,y,w,n]of print)for(let i=0;i<n;i++){const k=i===n-1?.55:.9+r()*.1;let X=x;while(X<x+w*k-8){const b=12+r()*38;q.fillStyle='rgba(40,52,100,.17)';q.fillRect(X,y+i*17,Math.min(b,x+w*k-X),6);X+=b+7}}
    q.fillStyle=grad(q,-60,0,150,0,[[0,'rgba(80,46,10,.42)'],[.35,'rgba(80,46,10,.14)'],[1,'rgba(80,46,10,0)']]);q.fillRect(-60,560,260,880);q.fillStyle=pool(q,430,820,880,[[0,'rgba(255,252,238,.55)'],[.5,'rgba(255,248,226,.05)'],[1,'rgba(96,58,16,.34)']]);q.fillRect(-60,560,1200,880)}})};
  const bg=plate(-60,560,1200,880,c=>paperBg(c,21,[[660,928,358,6],[62,1318,955,6],[62,592,955,2]]),1);
  const tagP=plate(-150,-70,320,170,c=>{cut(c,[[[-128,-46],[118,-46],[118,52],[-128,52],[-150,3]]],{color:'#fffaf0',to:'#ecdcb8',lift:14,rough:.6,rim:1.6});lit.hole(c,G.ellipse(-122,3,9),{color:'#7a5a2a',depth:3,rough:0});lit.txt(c,'P =',-44,24,58,{color:INK,w:800});c.save();c.setLineDash([11,9]);c.strokeStyle=INK;c.lineWidth=4;c.globalAlpha=.75;c.beginPath();c.roundRect(14,-27,88,60,8);c.stroke();c.restore()},1.4);
  const n7=t=>Math.min(7,Math.floor(7*clamp((t-tM)/.75)+1e-6)),n31=t=>Math.min(31,Math.floor(31*clamp((t-tM)/.95)+1e-6)),chip=chunk(25,20,3);
  const gobo=plate(-60,560,1200,880,c=>{const k=c.getTransform().a;c.filter=`blur(${11*k}px)`;c.fillStyle='rgba(92,54,18,.30)';c.beginPath();c.rect(-120,500,1320,1000);const cx=600,cy=930,sx=1.18,sy=.86;for(let i=0;i<22;i++){const a=(i+.5)/22*TAU,b=TAU/22*.40,P=(q,r)=>[cx+Math.cos(q+.25)*r*sx-Math.sin(q+.25)*r*.22,cy+Math.sin(q+.25)*r*sy];const m=[P(a-b*.8,200),P(a-b,470),P(a-b*.6,520),P(a+b*.6,520),P(a+b,470),P(a+b*.8,200)];m.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.fill('evenodd');c.fillStyle='rgba(255,226,150,.20)';c.beginPath();c.ellipse(cx,cy,190,140,.2,0,7);c.fill();c.filter='none'},.4);
  // the finished page, drawn for any moment
  const page=(c,t)=>{put(c,bg);c.save();c.beginPath();c.rect(-60,560,1200,880);c.clip();c.translate(16*Math.sin(t*.55),7*Math.cos(t*.45));put(c,gobo);c.restore();
   for(const[N,y,n,Y,lab,w]of[[56,Y1,n7(t),717,'failures',W1],[107,Y2,n31(t),1312,'successes',W2]]){const a=clamp((t-t7-.75)/.12);if(a>0){c.save();c.translate(540,y);c.globalAlpha*=a;put(c,C[N]);if(n>0){const p=clamp(1-Math.abs(t-tO-.25)/.4);c.save();c.beginPath();c.rect(-BAR/2-1,-L-8,BAR*n/N+1,L+12);c.clip();put(c,Cg[N]);if(p>0){c.globalCompositeOperation='screen';c.globalAlpha*=p*.5;put(c,Cg[N])}c.restore()}c.restore()}
    const b=E.out(clamp((t-tM+.05)/.3));if(b>0){c.save();c.globalAlpha*=b;c.translate(0,(1-b)*18);const s=`${n} of ${N}`,W=measure(s,104,800);lit.txt(c,s,62,Y,104,{color:OR,w:800,al:'left'});lit.txt(c,lab,62+W+22,Y,60,{color:INK,w:700,al:'left'});c.restore()}}
   for(const[N,y,m,d]of[[56,Y1,7,.75],[107,Y2,31,.95]])for(let i=0;i<m;i++){const tl=tM+d*(i+1)/m,u=(t-tl+.30)/.30;if(u<=0||u>1.35)continue;const v=chip(),X=X0+BAR*(i+.5)/N,q=Math.min(1,u),k=(N===56?.52:.36)*(u>1?1+(u-1)*1.6:1);c.save();c.globalAlpha*=clamp(u*4)*(u>1?1-(u-1)/.35:1);c.translate(X,lerp(y-L-86,y-L*.36,q*q));c.rotate(i*1.3+u*2.4);c.scale(k,k);c.drawImage(v.face,v.x,v.y,v.w,v.h);c.restore()}
   {const b=E.back(clamp((t-tM+.25)/.35));if(t>tM-.25){const v=chip();c.save();c.translate(812,696);c.scale(b,b);c.drawImage(v.face,v.x,v.y,v.w,v.h);c.restore();c.save();c.globalAlpha*=clamp(b);lit.txt(c,'material',846,710,46,{color:INK,w:700,al:'left'});c.restore()}}};
  const bracket=(c,t)=>{const x1=X0+W1,x2=X0+W2,q=E.io(clamp((t-tN+.1)/.5));if(q<=0)return;const p=[[x1,Y1+16],[x1,976],[x2,976],[x2,Y2-L-20]],d=[[x1,976],[x2,976],[x2+70,976]];c.save();c.lineCap='round';c.lineJoin='round';c.setLineDash([15,13]);c.lineWidth=6;c.strokeStyle=INK;const Z=dense(p,3,false);open(c,Z.slice(0,Math.max(2,Math.round(Z.length*q))));c.stroke();if(q>.9){open(c,d.slice(1));c.setLineDash([]);c.lineWidth=3;c.stroke()}c.restore()};
  const book=S.group({order:25,px:540,py:980}).show(t7-.04);book.set(-1,{y:900}).to(t7-.04,{y:0},.5,'soft');S.sfx(t7,'slide',.6);
  return{t7,t8,tM,tO,tA,tN,tP,L,Y1,Y2,X0,W1,W2,INK,OR,C,Cg,paperBg,page,bracket,tagP,book}})();
 {const{t7,t8,tN,tP,L,Y1,Y2,page,bracket,tagP,book}=BK;
  const live=S.dyn((c,t)=>{page(c,t);bracket(c,t)});book.add(live);BK.live=live;
  // the rolling out itself, drawn above everything
  const un=S.dyn((c,t)=>{const p=E.io(clamp((t-t7-.02)/.86));for(const[N,cx,cy,s0,y]of[[56,138,742,.275,Y1],[107,618,996,.79,Y2]]){const m=p,s=lerp(s0,1,p),l=lerp(RLEN,L,p),f=fan(N,m),ox=lerp(cx,540,p),oy=lerp(cy-RIN*s0,y,p);c.save();c.translate(ox,oy);c.scale(s,s);
    const I=[],O=[];for(let i=0;i<=N;i++){const q=f(i-.5),X=Math.sin(q.a),Y=-Math.cos(q.a);I.push([q.x-X*7,q.y-Y*7]);O.push([q.x+X*(l+8),q.y+Y*(l+8)])}path(c,[[...I,...O.slice().reverse()].map(([x,y])=>[x+9,y+14])]);c.fillStyle='rgba(20,10,20,.28)';c.fill();path(c,[[...I,...O.slice().reverse()]]);c.fillStyle='#160f1e';c.fill();for(let i=0;i<N;i++)paneAt(c,f(i),l,i,'lit',false);
    for(const e of[I,O]){c.lineCap='round';c.lineJoin='round';open(c,e);c.strokeStyle='#8a5a14';c.lineWidth=14;c.stroke();c.strokeStyle='#f0c25c';c.lineWidth=10;c.stroke();c.strokeStyle='rgba(255,248,214,.8)';c.lineWidth=2.5;c.stroke()}c.restore()}},{order:26.5}).show(t7).hide(t7+.89);
  S.sfx(t7+.1,'whoosh',.6);S.sfx(BK.tM,'drop',.6);S.sfx(tP,'flip',.5);
  // the tag where a P value would be: it drops, swings, and later falls away
  const tg=S.dyn(c=>put(c,tagP),{x:X0t(),y:976}).show(tN);function X0t(){return BK.X0+BK.W2+66+128}
  tg.o.px=-122;tg.o.py=3;tg.set(-1,{rot:-74,s:.5}).to(tN+.16,{rot:0,s:1},.75,'bounce').sway({rot:1.6,period:2.3});book.add(tg);BK.tag=tg;
  const dk=plate(-200,400,1480,1120,c=>{const k=c.getTransform().a;c.filter=`blur(${16*k}px)`;c.fillStyle='#1a0d0a';path(c,[[[1280,980],[1150,1030],[1090,1130],[1066,1260],[1090,1420],[1120,1520],[1280,1520]]]);c.fill();path(c,[[[-200,520],[-60,560],[4,640],[-6,760],[-70,860],[-200,900]]]);c.fill();c.filter='none'},.5);S.dyn(c=>put(c,dk,.86),{order:27,z:70}).show(t7+.5).from(t7+.5,{a:0},.5).to(t8,{a:0},.25).hide(t8+.3).sway({x:9,y:6,period:7});
  S.cam.to(t7,{x:0,y:0,s:1},.4,'io').to(BK.tM+1,{s:1.0},.4)}
 // ================================================================ b8: the bars were one page of one study. The page turns to the trial still wanted: two identical roots, one branch filled, one empty, results blank
 {const{t8,book,live,tag,page,bracket,paperBg,INK}=BK,tO=at('b8','One'),tC=at('b8',"can't"),tI=at('b8','In'),tR=Math.max(tI+.75,at('b8','researchers')),tQ=at('b8','controlled'),tS=at('b8','studies'),t9=B.b9.t0-.14,off=t9+.62;
  live.hide(tI+.0);tag.to(tC-.02,{rot:26},.16,'out').to(tC+.14,{y:1640,x:'+=60',rot:118},.62,'in').hide(Math.min(tI-.02,tC+.78));S.sfx(tC,'snip',.5);
  // desk and the block of pages beneath
  const under=S.group({order:24.9,px:540,py:980}).show(t8-.02).hide(off);
  const desk=plate(-460,360,2000,1240,c=>{const r=rng(6);c.fillStyle=grad(c,0,360,400,1600,[[0,'#4a2a1a'],[1,'#1c0f0c']]);c.fillRect(-460,360,2000,1240);for(let i=0;i<520;i++){const y=360+r()*1240;c.strokeStyle=r()>.5?'rgba(190,120,70,.16)':'rgba(10,4,4,.24)';c.lineWidth=.8+r()*4;c.beginPath();c.moveTo(-460,y);c.bezierCurveTo(200,y+(r()-.5)*40,800,y+(r()-.5)*40,1540,y+(r()-.5)*16);c.stroke()}c.fillStyle=pool(c,520,820,1000,[[0,'rgba(255,196,110,.30)'],[.6,'rgba(30,12,10,.1)'],[1,'rgba(8,3,8,.72)']]);c.fillRect(-460,360,2000,1240)},.5);
  const block=plate(-120,500,1360,1040,c=>{for(const[d,a]of[[46,.16],[30,.2],[16,.28]]){c.fillStyle=`rgba(6,2,6,${a})`;c.fillRect(-74+d*.4,560+d,1230+d*.5,900)}cut(c,G.rrect(-76,546,1240,916,10),{color:'#8c2f2a',to:'#5a1a1c',lift:10,rough:.5});for(let i=9;i>=0;i--)cut(c,G.rect(-60,560,1200+i*1.9,880+i*1.7),{color:i%2?'#fff8e6':'#e8d8b4',to:i%2?'#e2cfa4':'#cdb787',lift:1.6,rough:.6,rim:.6,tex:.3})},.8);
  // the next page: two niches cut through it, spongy bone behind, a light in each
  const NX=[288,792],niche=(x,w,y,h)=>[[[x-w,y+h],[x-w,y+w*.9],...[...Array(33)].map((_,i)=>{const a=Math.PI*(1+i/32);return[x+Math.cos(a)*w,y+w*.9+Math.sin(a)*w*.9]}),[x+w,y+w*.9],[x+w,y+h]]];
  const next=plate(-60,560,1200,880,c=>{paperBg(c,33,[[62,1306,955,4]]);for(const x of NX){cut(c,niche(x,236,500,584),{color:'#f3b13c',to:'#c77d16',lift:12,rough:.5,rim:1.5});cut(c,niche(x,226,510,574),{color:'#3f62ab',to:'#294683',lift:6,rough:.6,rim:1.3});cut(c,niche(x,208,526,558),{color:'#2f4f94',to:'#1f3a72',lift:5,rough:.6,rim:1.2});hole(c,niche(x,190,542,542),{color:'#1c3568',to:'#0c1a3c',depth:22,rough:.4,sh:.9});
    c.save();path(c,niche(x,189,543,541));c.clip();const f=foam({x0:x-210,y0:560,x1:x+210,y1:1110,seed:60,size:(X,Y)=>lerp(56,98,clamp(Math.abs(X-x)/200)),strut:12,tries:5000});cut(c,[[[x-230,560],[x+230,560],[x+230,1160],[x-230,1160]],...f],{color:'#7f9fd8',to:'#46669f',lift:9,rough:.6,rim:1.2});c.fillStyle=pool(c,x-30,860,330,[[0,'rgba(255,220,150,.50)'],[.55,'rgba(255,206,120,.14)'],[1,'rgba(6,12,36,.5)']]);c.fillRect(x-210,560,420,600);c.restore()}},1);
  under.add(S.dyn(c=>put(c,desk)),S.dyn(c=>put(c,block)),S.dyn(c=>put(c,next)).show(tI-.06));
  // camera: back to see the whole page, forward again into the pop-up
  for(const q of[book,under])q.to(t8,{s:.8,y:4,rot:-1.4},.6,'io').to(tI+.18,{s:1.02,y:0,rot:0},.95,'io');
  // "one": the number stamped on the page
  const seal=plate(-190,-190,380,380,c=>{const n=36,p=[...Array(n*2)].map((_,i)=>{const a=i/(n*2)*TAU,k=i%2?152:168;return[Math.cos(a)*k,Math.sin(a)*k]});cut(c,[soft(p,1)],{color:'#c93a34',to:'#8a1c22',lift:20,rough:.4,rim:2});lit.cut(c,[...G.ellipse(0,0,136),...G.ellipse(0,0,127)],{color:'gold',lift:2});hole(c,G.ellipse(0,0,120),{color:'#b22c2a',to:'#7c171e',depth:5,rough:.3});lit.txt(c,'1',0,50,190,{color:'#fff4dc',w:800});lit.txt(c,'study',0,96,50,{color:'#ffe2b0',w:700})},1.3);
  const st=S.dyn(c=>put(c,seal),{x:826,y:902}).show(tO-.05).hide(tI);st.set(-1,{s:1.75,rot:-26}).to(tO-.05,{s:1,rot:-9},.24,'in');S.sfx(tO+.22,'thud',.8);book.add(st);
  // the turning sheet: the finished page (seal included) bends round its left edge
  const snap=plate(-60,560,1200,880,c=>{page(c,tI-.05);c.save();c.translate(826,902);c.rotate(-9*Math.PI/180);put(c,seal);c.restore()},1);
  const tT=tI,dT=.72;
  const TW=1330,TH=1080,sheet=once(()=>createCanvas(Math.ceil(TW*LO),Math.ceil(TH*LO)));
  book.add(S.dyn((c,t)=>{const p=E.io(clamp((t-tT)/dT)),th=p*Math.PI,v=snap(),n=64,W=1200,k=v.cv.width/W,cv=sheet(),q0=cv.getContext('2d');let x=0,z=0;const q=[];for(let i=0;i<=n;i++){const u=i/n,f=clamp(th-Math.sin(th)*.95*(1-u)+Math.sin(th)*.25*u,0,Math.PI);q.push([x,z,f]);x+=Math.cos(f)*W/n;z+=Math.sin(f)*W/n}
   const far=-60+q[n][0];if(p<.98){const X=Math.max(-60,far),g=c.createLinearGradient(X-20,0,X+320,0);g.addColorStop(0,`rgba(20,8,4,${(.55*Math.sin(th)+.1).toFixed(3)})`);g.addColorStop(1,'rgba(20,8,4,0)');c.fillStyle=g;c.fillRect(X-20,560,Math.max(0,Math.min(340,1160-X)),880)}
   q0.setTransform(1,0,0,1,0,0);q0.clearRect(0,0,cv.width,cv.height);const px=X=>Math.round((X+130)*LO);
   for(let i=0;i<n;i++){const[a,za,f]=q[i],[b,zb]=q[i+1],pa=1/(1-za*.0002),pb=1/(1-zb*.0002),s=(pa+pb)/2,xa=px(-60+a*pa),xb=px(-60+b*pb),h=880*s*LO,y=(TH/2-440*s)*LO,w=Math.abs(xb-xa),L=Math.cos(f),X=Math.min(xa,xb);if(w<1)continue;
    if(xb>xa)q0.drawImage(v.cv,i/n*W*k,0,W/n*k,v.cv.height,X,y,w,h);else{q0.fillStyle='#efe0bd';q0.fillRect(X,y,w,h);q0.fillStyle='rgba(40,52,100,.10)';for(let j=0;j<40;j++)q0.fillRect(X,y+h*(j+.6)/40,w,h/150)}
    q0.fillStyle=L>0?`rgba(40,18,6,${((1-L)*.42).toFixed(3)})`:`rgba(255,250,232,${((1+L)*.35).toFixed(3)})`;q0.fillRect(X,y,w,h)}
   c.drawImage(cv,-130,1000-TH/2,cv.width/LO,cv.height/LO)}).show(tT-.01).hide(tT+dT+.02));S.sfx(tT,'flip',.8);
  // the two roots spring up out of the page
  const PT=1.0,T5=TOOTH.length>4?TOOTH[4]:TOOTH[2],face=toothPlate(TOOTH.indexOf(T5),{branches:true,canal:'#ef8d44',k:1},1.15),card=plate(-190,-960,380,1010,c=>{const o=G.offset(T5.out,11)[0];for(const[d,a]of[[34,.10],[22,.16],[12,.24]]){path(c,[o.map(([x,y])=>[x+d*.7,y+d])]);c.fillStyle=`rgba(4,8,30,${a})`;c.fill()}cut(c,[soft(o,2)],{color:'#fffaf0',to:'#e2d3ae',lift:4,rough:.4,rim:1.4})},1);
  const orange=plate(-172,-520,344,540,c=>{const g=T5;c.save();path(c,g.out);c.clip();for(const b of g.br){cut(c,b.shape(-.6,.0,1),{color:'#fbe9cc',to:'#d6b383',lift:2,rough:.4});cut(c,b.shape(-3,.0,1),{color:'#ffa257',to:'#cc601c',lift:3,rough:.4,rim:1.3});lines(c,[b.p.map(([x,y])=>[x-1,y-3])],{color:'#ffe6c6',w:4,a:.8})}c.globalCompositeOperation='destination-out';path(c,g.canal(-2));c.fill();c.restore()},1.6);
  NX.forEach((x,i)=>{const g=S.group({x:x-4,y:1058,px:0,py:0}).show(tI+.3);g.set(-1,{sy:.02,s:PT}).to(tI+.34+i*.09,{sy:1},.62,'back');S.sfx(tI+.4+i*.09,'pop',.5);
   g.add(S.dyn(c=>{put(c,card);put(c,face)}));
   if(!i){const b=T5.br[0],n=b.p.length-1;g.add(S.dyn((c,t)=>{const u=E.io(clamp((t-tR)/.7));if(u<=0)return;const P=b.p[Math.round(u*n)];c.save();c.beginPath();c.rect(b.p[0][0]-30,-560,P[0]-b.p[0][0]+30,600);c.arc(P[0],P[1],b.w*1.5,0,7);c.clip();put(c,orange);c.restore();const p=clamp(1-Math.abs(t-tR-.7)/.35);if(p>0){c.globalCompositeOperation='screen';c.fillStyle=pool(c,P[0],P[1],90,[[0,`rgba(255,170,80,${(.8*p).toFixed(3)})`],[1,'rgba(255,140,40,0)']]);c.fillRect(P[0]-90,P[1]-90,180,180)}}))}
   else{const b=T5.br[0],m=b.at(.55);g.add(S.dyn((c,t)=>{const p=clamp((t-tR-.2)/.3)*clamp(1.2-(t-tR-.5)/.8);if(p<=0)return;c.globalCompositeOperation='screen';c.fillStyle=pool(c,m[0],m[1],130,[[0,`rgba(255,120,110,${(.6*Math.min(1,p)).toFixed(3)})`],[1,'rgba(255,90,90,0)']]);c.fillRect(m[0]-130,m[1]-130,260,260)}))}
   under.add(g);
   // name on a paper band, blank result hanging from it
   const band=S.dyn(c=>{const w=i?260:210;cut(c,[[[-w/2,-38],[w/2,-38],[w/2-14,0],[w/2,38],[-w/2,38],[-w/2+14,0]]],i?{color:'#2f4f94',to:'#1f3a72',lift:10,rough:.5,rim:1.4}:{color:'#f0893c',to:'#c45a16',lift:10,rough:.5,rim:1.4});lit.txt(c,i?'Unfilled':'Filled',0,18,54,{color:'#fff8e8',w:800})},{x,y:1118});band.set(-1,{sx:0}).to(tR+i*.16,{sx:1},.4,'back');band.show(tR-.02);under.add(band);
   const cd=S.dyn(c=>{for(const X of[-96,96])lit.line(c,[[X,-92],[X,-46]],{color:'#7a5a2a',w:3,a:.9});cut(c,G.rrect(-176,-50,352,106,12),{color:'#fffaf0',to:'#ecdcb8',lift:14,rough:.6,rim:1.6});lit.txt(c,'Healed',-150,18,50,{color:INK,w:800,al:'left'});c.save();c.setLineDash([11,9]);c.strokeStyle=INK;c.lineWidth=4;c.globalAlpha=.75;c.beginPath();c.roundRect(38,-28,116,62,8);c.stroke();c.restore()},{x,y:1226,px:0,py:-90});cd.show(tQ-.02);cd.set(-1,{sy:0,rot:0}).to(tQ+i*.14,{sy:1},.5,'back').sway({rot:1.7,period:2.4,phase:i*.3});under.add(cd);S.sfx(tQ+i*.14,'flip',.5)});
  book.hide(off);
  const fr=plate(-200,400,1480,1120,c=>{const k=c.getTransform().a;c.filter=`blur(${14*k}px)`;path(c,[[[-200,1180],[-40,1240],[40,1380],[60,1520],[-200,1520]]]);c.fillStyle='#140a0c';c.fill();path(c,[[[1280,520],[1110,560],[1040,680],[1090,820],[1280,900]]]);c.fill();c.filter='none'},.5);S.dyn(c=>put(c,fr,.9),{order:30,z:70}).show(tI+.5).hide(off).from(tI+.5,{a:0},.4).sway({x:8,y:5,period:7});
  S.cam.to(tQ-.3,{s:1.04,x:0,y:14},Math.max(.6,t9-tQ+.2),'sine');S.S8={t9,off}}
 // ================================================================ b9: the film again, very close. The white line, and a brass loupe that shows what lies under it
 {const{t9}=S.S8,g=tipGeo(),tW=at('b9','white'),tMt=at('b9','material'),tN=Math.max(tMt+.3,at('b9','went')),tI=Math.max(tN+.2,at('b9','It')-.1),tC=at('b9',"can't"),tK=at('b9','clean'),t10=B.b10.t0-.16,ZM=1.95,[mx,my]=g.on(.5),RT=-27;
  const box=[mx-420,my-330,840,660],film=plate(...box,c=>{tipPaint(c,true);const r=rng(14);for(let i=0;i<5200;i++){c.fillStyle=r()>.5?'rgba(236,246,255,.16)':'rgba(6,16,48,.14)';c.beginPath();c.arc(box[0]+r()*box[2],box[1]+r()*box[3],.4+r()*.9,0,7);c.fill()}for(let i=0;i<9;i++){const x=box[0]+r()*box[2],y=box[1]+r()*box[3];c.strokeStyle='rgba(240,248,255,.22)';c.lineWidth=.5+r()*.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+40+r()*50,y+(r()-.5)*30,x+90+r()*110,y+(r()-.5)*70);c.stroke()}},1.7),tis=plate(...box,c=>{tipPaint(c,false);CR.forEach((_,i)=>crumbCut(c,crumbShape(i,1.12),i))},2.1);
  const f=S.group({x:540-mx,y:968-my,px:mx,py:my,order:32}).show(t9-.02).hide(t10+.6);S.film9=f;
  f.set(-1,{s:ZM,rot:RT,x:1960-mx}).to(t9,{x:540-mx},.56,'soft');S.sfx(t9,'slide',.8);f.to(tW-.1,{s:ZM*1.05},Math.max(.8,tI-tW),'sine');
  f.add(S.dyn((c,t)=>{ // shadow of the sheet on the book, then the film
   c.save();for(const[d,a]of[[30,.2],[18,.24],[8,.3]]){c.fillStyle=`rgba(2,4,18,${a})`;c.fillRect(box[0]-d,box[1]-d,box[2]+2*d,box[3]+2*d)}c.restore();put(c,film);
   // light runs along the white line
   for(const[t0,d]of[[tW-.05,1.0],[tMt+.05,Math.max(.6,tN-tMt+.1)]]){const u=(t-t0)/d;if(u<0||u>1.3)continue;const k=1-clamp((u-1)*4);c.save();c.globalCompositeOperation='screen';for(const[o,a,r]of[[0,.95,64],[.06,.5,46],[-.06,.5,46]]){const[x,y]=g.on(clamp(u+o));c.fillStyle=pool(c,x,y,r,[[0,`rgba(255,240,200,${(a*k).toFixed(3)})`],[1,'rgba(160,200,255,0)']]);c.fillRect(x-r,y-r,2*r,2*r)}c.restore()}}));S.sfx(tW,'tick',.5);
  // "where material went": the crumbs themselves run out along the line, then sink under the white
  const run9=CR.map((q,i)=>{const sh=crumbShape(i,1.3),b=G.bbox(sh);return{u:q[0],v:q[1],p:plate(b.x-12,b.y-12,b.w+24,b.h+24,c=>crumbCut(c,sh,i),2.1)}});
  f.add(S.dyn((c,t)=>{run9.forEach(({u,v,p},i)=>{const s0=tMt-.02+(6-i)*.06,q=E.out(clamp((t-s0)/(.38+.42*u))),a=clamp(q*7)*(1-clamp((t-tN-.12-i*.03)/.35));if(a<=0)return;const[x,y]=g.on(u*q,v*q),[X,Y]=g.on(u,v);c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate((1-q)*-3.2);c.translate(-X,-Y);put(c,p);c.restore()})}).show(tMt-.05).hide(tN+.75));S.sfx(tMt,'slide',.45);
  // the loupe: brass ring, knurled, a turned handle; it rides along the line
  const R=208,ringP=plate(-300,-300,900,1000,c=>{c.save();for(const[d,a]of[[40,.14],[26,.2],[14,.26]]){c.fillStyle=`rgba(2,3,16,${a})`;path(c,[...G.ellipse(d*.7,d,R+36),...G.ellipse(d*.7,d,R-2)]);c.fill('evenodd')}c.restore();
    c.save();c.translate(0,0);c.rotate(-38*Math.PI/180);c.translate(0,R+30);for(const[d,a]of[[30,.2],[16,.26]]){c.fillStyle=`rgba(2,3,16,${a})`;c.fillRect(-26+d*.2,0,60,640)}lit.cut(c,[[[-22,-14],[22,-14],[17,46],[-17,46]]],{color:'brass',cyl:'x',lift:6});lit.cut(c,G.rrect(-28,40,56,26,8),{color:'gold',cyl:'x',lift:6});lit.cut(c,[smooth([[-23,64],[23,64],[34,190],[36,330],[28,520],[-28,520],[-36,330],[-34,190]],true)],{color:'#5a2a1c',to:'#2a100c',cyl:'x',lift:8});c.restore();
    const O=(a,b)=>[...G.ellipse(0,0,a),...G.ellipse(0,0,b)];lit.cut(c,O(R+36,R),{color:'brass',lift:14});for(let i=0;i<96;i++){const a=i/96*TAU;lit.line(c,[[Math.cos(a)*(R+35),Math.sin(a)*(R+35)],[Math.cos(a)*(R+24),Math.sin(a)*(R+24)]],{color:'#5a3a0c',w:3,a:.75})}lit.cut(c,O(R+22,R+4),{color:'gold',lift:5});lit.cut(c,O(R+6,R-3),{color:'dark',lift:3})},1.25);
  const glass=plate(-R-4,-R-4,2*R+8,2*R+8,c=>{c.save();c.beginPath();c.arc(0,0,R,0,7);c.clip();c.fillStyle=pool(c,0,0,R,[[0,'rgba(255,255,255,0)'],[.78,'rgba(20,10,30,.04)'],[.93,'rgba(14,6,26,.38)'],[1,'rgba(10,4,20,.7)']]);c.fillRect(-R,-R,2*R,2*R);c.strokeStyle='rgba(255,255,255,.55)';c.lineCap='round';c.lineWidth=13;c.beginPath();c.arc(0,0,R-26,Math.PI*1.10,Math.PI*1.42);c.stroke();c.lineWidth=7;c.beginPath();c.arc(0,0,R-26,Math.PI*1.47,Math.PI*1.53);c.stroke();c.fillStyle='rgba(255,255,255,.10)';c.beginPath();c.ellipse(-50,-90,110,60,-.6,0,7);c.fill();c.restore()},1.2);
  // where on the line the lens looks (0 = main canal, 1 = root surface)
  const look=S.dyn(()=>{},{}).set(-1,{m:.30}).to(tI+.55,{m:.62},Math.max(.7,tK-tI-.6),'io').to(t10,{m:.56},.3);
  const lens=S.group({order:33,px:0,py:0}).show(tI-.05).hide(t10+.6),on=(u,t)=>{const[x,y]=g.on(u),s=f.get('s',t),a=RT*Math.PI/180,dx=(x-mx)*s,dy=(y-my)*s;return[540+dx*Math.cos(a)-dy*Math.sin(a),968+dx*Math.sin(a)+dy*Math.cos(a)]};
  const arr=S.dyn(()=>{},{}).set(-1,{m:0}).to(tI-.05,{m:1},.6,'back'),dive=S.dyn(()=>{},{}).set(-1,{m:0}).to(t10,{m:1},.52,'in');
  const circ=t=>{const u=look.get('m',t),[lx,ly]=on(u,t),k=arr.get('m',t),q=dive.get('m',t);return{X:lerp(lerp(1360,lx,k),540,q),Y:lerp(lerp(1700,ly,k),985,q)+Math.sin(t*1.7)*3*(1-q),sc:lerp(1,5.6,q),u,q,R}};
  lens.add(S.dyn((c,t)=>{const{X,Y,sc,u,q}=circ(t);c.translate(X,Y);c.scale(sc,sc);const[tx,ty]=g.on(u),z=3.05*(1-.35*q);c.beginPath();c.arc(0,0,R,0,7);c.clip();c.save();c.rotate(RT*Math.PI/180);c.scale(z,z);c.translate(-tx,-ty);put(c,tis);c.restore();
    const p=clamp(1-Math.abs(t-tK-.25)/.55);if(p>0){c.globalCompositeOperation='screen';c.fillStyle=pool(c,0,0,R,[[0,`rgba(255,70,60,${(.42*p).toFixed(3)})`],[1,'rgba(255,40,40,0)']]);c.fillRect(-R,-R,2*R,2*R)}}));
  const rim=S.group({order:35,px:0,py:0}).show(tI-.05).hide(t10+.6);rim.add(S.dyn((c,t)=>{const{X,Y,sc}=circ(t);c.translate(X,Y);c.scale(sc,sc);put(c,glass);put(c,ringP)}));
  S.sfx(tI,'whoosh',.5);S.sfx(tC+.1,'tap',.6);S.sfx(tK,'drop',.4);S.L9={t10,circ};
  S.cam.to(t9,{x:0,y:0,s:1},.4,'io')}
 // ================================================================ b10, first half: through the loupe into the branch. Bacteria live on its walls
 const coc=(c,x,y,r,col,sd)=>{cut(c,G.blob(x,y,r,r,{seed:sd,amp:.07,lobes:5}),{color:mix(col,'#ffffff',.22),to:mix(col,'#24104e',.5),lift:r*.42,rough:.25,rim:1.4,sh:.75});c.strokeStyle=mix(col,'#24104e',.35);c.globalAlpha=.55;c.lineWidth=1.2;c.beginPath();c.arc(x,y,r*.72,0,7);c.stroke();c.globalAlpha=1;c.strokeStyle='rgba(255,246,255,.9)';c.lineCap='round';c.lineWidth=Math.max(1.4,r*.15);c.beginPath();c.arc(x,y,r*.55,3.5,4.6);c.stroke()};
 const rodAt=(c,x,y,L,r,a,col)=>{c.save();c.translate(x,y);c.rotate(a);cut(c,G.rrect(-L/2,-r,L,2*r,r),{color:mix(col,'#ffffff',.2),to:mix(col,'#24104e',.5),lift:r*.5,rough:.25,rim:1.4,sh:.75});for(const u of[-.3,-.1,.1,.3]){c.strokeStyle=mix(col,'#24104e',.4);c.globalAlpha=.4;c.lineWidth=1.3;c.beginPath();c.moveTo(u*L,-r*.72);c.quadraticCurveTo(u*L+r*.25,0,u*L,r*.72);c.stroke()}c.globalAlpha=1;c.strokeStyle='rgba(255,246,255,.85)';c.lineCap='round';c.lineWidth=Math.max(1.4,r*.2);c.beginPath();c.moveTo(-L*.34,-r*.42);c.lineTo(L*.08,-r*.46);c.stroke();c.restore()};
 const PUR=['#9468dc','#7a4cc4','#b48bf0','#8a5ad2','#c3a0fb'];
 // small free ones: single, pair, chain, rod, long rod
 const bug=[c=>coc(c,0,0,19,PUR[0],3),c=>{coc(c,-13,3,16,PUR[2],4);coc(c,14,-3,16,PUR[2],7)},c=>[[-42,9],[-15,-5],[13,5],[40,-8]].forEach(([x,y],i)=>coc(c,x,y,15,PUR[1],i+9)),c=>rodAt(c,0,0,66,13,0,PUR[3]),c=>{rodAt(c,0,0,88,11,0,PUR[4])}].map(f=>once(()=>{const k=1.6*LO,W=140,H=70,cv=createCanvas(Math.ceil(W*k),Math.ceil(H*k)),c=cv.getContext('2d');c.scale(k,k);c.translate(W/2,H/2);f(c);return{face:cv,sh:[],x:-W/2,y:-H/2,w:cv.width/k,h:cv.height/k,b:{x:-40,y:-20,w:80,h:40}}}));
 // a colony: three steps of slime with cells packed into it; it hangs from the upper wall (d=1) or stands on the lower one (d=-1)
 const colony=(sd,w,h,d)=>{const pad=40;return plate(-w/2-pad,d>0?-60:-h-50,w+2*pad,h+110,c=>{const r=rng(sd*7+1),n=noise1(sd+20),prof=(k,g)=>{const p=[];for(let i=0;i<=40;i++){const u=i/40,x=lerp(-w/2,w/2,u)*(1-.05*g),y=h*k*Math.pow(Math.sin(Math.PI*clamp(u*.96+.02)),.55)*(.80+.24*n(u*4.4+g*3))+(i%2?1:-1)*1.4;p.push([x,d*y])}return[soft([[-w/2-6,-d*46],...p,[w/2+6,-d*46]],2)]};
   cut(c,prof(1,0),{color:'#5d3a9c',to:'#38206c',lift:15,rough:1,rim:1.5,sh:.8});cut(c,prof(.8,1),{color:'#7950bb',to:'#4d2f8c',lift:8,rough:.8,rim:1.3});cut(c,prof(.56,2),{color:'#9068d2',to:'#6340a6',lift:7,rough:.8,rim:1.2});
   // cells, back to front
   const P=[];for(let i=0;i<900&&P.length<w*h/520;i++){const u=.05+r()*.9,m=h*Math.pow(Math.sin(Math.PI*u),.55)*.93,y=-6+r()*(m+4),x=lerp(-w/2,w/2,u),q=r()<.34?1:0,R=q?18:11+r()*5;if(P.some(v=>Math.hypot(v[0]-x,v[1]-y)<(v[2]+R)*.82))continue;P.push([x,y,R,q])}
   P.sort((a,b)=>a[1]-b[1]);for(const[x,y,R,q]of P){const col=PUR[Math.floor(r()*5)];q?rodAt(c,x,d*y,40+r()*18,8+r()*2.5,(r()-.5)*2.4,col):coc(c,x,d*y,R,col,Math.floor(r()*99))}
   // threads of slime
   for(let i=0;i<12;i++){const u=.1+r()*.8,x=lerp(-w/2,w/2,u),y=h*.62*r();lines(c,[smooth([[x-26,d*y],[x-6,d*(y+8)],[x+10,d*(y-5)],[x+30,d*(y+6)]])],{color:'#dcc4ff',w:1.8,a:.55})}},1.15)};
 {const{t10,circ}=S.L9,{cy,wT,wB}=den,tM=at('b10','matter'),tB=at('b10','bacteria'),tL=Math.max(tB+.55,at('b10','live')),tI=at('b10','Irrigate')-.12;
  const mac=S.group({order:34,px:540,py:985}).show(t10).hide(tI+.52);S.mac={g:mac,tI};mac.set(-1,{s:.66,rot:7,a:0}).to(t10,{s:1,rot:0},.74,'io');mac.to(t10+.02,{a:1},.17,'out');
  const rd=(c,t)=>{const s=mac.get('s',t);if(t<t10+.6){const{X,Y,sc,R}=circ(t);c.beginPath();c.arc(540+(X-540-mac.get('x',t))/s,985+(Y-985-mac.get('y',t))/s,Math.max(1,(R-1)*sc/s),0,7);c.clip()}else if(t>tI)iris(c,540,985,lerp(900,455,E.out(clamp((t-tI)/.12)))*s,s)};
  mac.add(S.dyn((c,t)=>{rd(c,t);put(c,inBed)}));
  for(const[x,y,a,b,i]of[[392,948,50,40,3],[640,1034,46,37,5],[868,980,44,36,8]])mac.add(spriteAt(chunk(a,b,i),x,y).sway({rot:4,x:2,y:3,period:3+i*.1,phase:i*.13}).show(x>800?t10+.3:t10+.02).from(x>800?t10+.3:t10+.02,{a:0},.14));
  // colonies push out from behind the walls, one after the other
  const CO=[[196,1,210,78,1],[250,-1,230,86,2],[438,1,250,92,3],[502,-1,240,74,4],[700,1,260,84,5],[748,-1,270,98,6],[930,1,190,70,7],[968,-1,170,72,8]];
  CO.forEach(([x,d,w,h,sd],i)=>{const p=colony(sd,w,h,d),y=(d>0?wT(x)-4:wB(x)+4),k=Math.atan(((d>0?wT:wB)(x+60)-(d>0?wT:wB)(x-60))/120)*57.3,n=S.dyn((c,t)=>put(c,p),{x,y,rot:k,px:0,py:0});const t0=i<2?tM-.06+i*.12:tB-.10+(i-2)*.085;n.set(-1,{y:y-d*(h+44)}).to(t0,{y:y-d*h*.12},.42,'back').to(Math.max(t0+.5,tL+i*.03),{y:y+d*2},.5,'soft');n.show(Math.max(t10+.45,t0-.02));if(Math.hypot(Math.abs(x-540)+w/2,185)>455)n.hide(tI+.05);mac.add(n);if(i%2===0)S.sfx(t0,'pop',.35)});
  // free cells between the fibres
  const FR=[[300,1010,2,-10],[352,884,0,0],[468,1010,3,22],[545,930,1,12],[556,1080,4,-14],[690,948,2,16],[744,1050,0,0],[806,912,3,-24],[930,1062,1,-18],[118,960,3,60],[962,912,0,0],[612,884,0,0],[420,1096,1,30],[846,1090,0,0]];
  FR.forEach(([x,y,k,rot],i)=>{const n=spriteAt(bug[k],x,y,{rot}).sway({x:7,y:7,rot:9,period:1.9+i%5*.33,phase:i*.21});const t0=i===9||i===1?tM+.1+i*.02:tB+.02+i*.045;n.from(t0,{s:0,x:x-34,y:y+(y<985?-26:26)},.42,'back').show(t0);if(Math.hypot(x-540,y-985)>390)n.hide(tI+.05);mac.add(n)});
  // "live": three of them divide
  [[470,962,3,-12],[646,968,0,0],[786,994,3,18]].forEach(([x,y,k,rot],i)=>{const t0=tL-.05+i*.13,dx=k?34:20,a=rot*Math.PI/180;for(const q of[-1,1]){const n=spriteAt(bug[k],x,y,{rot}).show(tB+.3+i*.06).from(tB+.3+i*.06,{s:0},.34,'back');n.to(t0,{sx:1.28,sy:.86},.16,'in').to(t0+.16,{sx:1,sy:1,x:x+q*dx*Math.cos(a),y:y+q*dx*Math.sin(a)},.42,'spring');mac.add(n)}S.sfx(t0+.12,'pop',.4)});
  mac.add(S.dyn((c,t)=>{rd(c,t);put(c,inWall)}));
  // a violet breath of light when they come
  mac.add(S.dyn((c,t)=>{const p=clamp((t-tB+.05)/.3)*clamp(1.25-(t-tB)/1.3)+.45*clamp(1-Math.abs(t-tL-.15)/.4);if(p<=0)return;c.globalCompositeOperation='screen';c.fillStyle=pool(c,560,990,560,[[0,`rgba(168,110,255,${(.38*Math.min(1,p)).toFixed(3)})`],[1,'rgba(120,60,255,0)']]);c.fillRect(-20,430,1160,1120)}));
  const fb=plate(-200,420,1480,1120,c=>{const k=c.getTransform().a;c.filter=`blur(${10*k}px)`;for(const[x,y,r]of[[-6,1254,120],[128,1352,104],[-60,1090,70],[1094,700,96],[1010,588,84],[1150,840,60]]){c.fillStyle=pool(c,x-r*.3,y-r*.4,r*1.5,[[0,'#6b45b0'],[.6,'#34185f'],[1,'#1b0b38']]);c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.filter='none'},.5);
  S.dyn(c=>put(c,fb,.92),{order:34.5,z:70}).show(tB-.1).from(tB-.1,{a:0,x:-60},.45).to(tI-.02,{a:0},.12).hide(tI+.12).sway({x:8,y:6,period:6});
  S.cam.to(t10+.6,{s:1.06,x:10,y:4},Math.max(.8,tI-t10-.7),'sine')}
 // ================================================================ b10, second half: the row in its bone. A needle and irrigant in every canal; the film slides over and shows none of the branches
 {const tI=S.mac.tI,tA=Math.max(tI+.46,at('b10','as')),tE=at('b10','every'),tT=at('b10','tooth'),tW=at('b10','whatever'),tF=at('b10','film'),tS=at('b10','shows');
  const X=[149,409,673,931],AY=1222,CG=4,BW=4.5,NT=112,U=.40,ED=541;
  const MID=[18,279,541,802,1062],crest=x=>{const d=Math.min(...MID.map(m=>Math.abs(x-m)));return 742+44*Math.pow(Math.min(1,d/40),2)},bone=[[...[...Array(236)].map((_,i)=>{const x=-170+i*6;return[x,crest(x)]}),[1240,1490],[-170,1490]]];
  const outs=TOOTH.slice(0,4).map((g,i)=>dense(g.out[0],14).map(([x,y])=>[x+X[i],y+AY]));
  const cells=once(()=>{const size=k=>(x,y)=>{if(y<crest(x)+16)return 0;let m=1e9;for(const o of outs){if(inside([o],x,y))return 0;m=Math.min(m,near(o,[x,y])[1])}return m<40?0:lerp(26,92,clamp((m-40)/120))*k};const b={x0:-160,y0:740,x1:1230,y1:1480,tries:11000};return{A:foam({...b,seed:23,strut:12,size:size(1)}),B:foam({...b,seed:58,strut:8,size:size(.8)})}});
  const paint=(c,F)=>{const r=rng(4),q=cells();
   c.fillStyle=F?grad(c,0,700,300,1450,[[0,'#0f2044'],[1,'#071026']]):grad(c,0,700,300,1450,[[0,'#6f2a20'],[1,'#30100f']]);c.fillRect(-170,440,1420,1050);
   if(!F)for(let i=0;i<560;i++){const x=-160+r()*1400,y=770+r()*700,k=4+r()*13;c.fillStyle=r()>.42?'rgba(236,160,84,.34)':'rgba(196,54,46,.46)';c.beginPath();c.arc(x,y,k,0,7);c.fill();c.fillStyle='rgba(255,236,190,.25)';c.beginPath();c.arc(x-k*.3,y-k*.35,k*.38,0,7);c.fill()}
   cut(c,[bone[0],...q.B],F?{color:'#1b335f',to:'#112245',lift:4,rough:.4,sh:.5}:{color:'#94602f',to:'#633c1c',lift:8,rough:.5,sh:.75});
   cut(c,[bone[0],...q.A],F?{color:'#426799',to:'#26467a',lift:5,rough:.4,sh:.5,rim:.7}:{color:'#d8ab6b',to:'#a2703a',lift:13,rough:.6,sh:.8,rim:1.1,paint:x=>{for(let i=0;i<1200;i++){x.fillStyle=r()>.5?'rgba(104,62,24,.28)':'rgba(255,244,216,.42)';x.beginPath();x.ellipse(-160+r()*1400,760+r()*720,1+r()*2.4,.8+r()*1.1,r()*3,0,7);x.fill()}}});
   // gum between the necks
   const gum=d=>[[...[...Array(236)].map((_,i)=>{const x=-170+i*6;return[x,crest(x)-5-d*(1.25-.5*Math.min(1,Math.min(...MID.map(m=>Math.abs(x-m)))/40))]}),[1240,430],[-170,430]]];
   for(const[d,a,b]of F?[[0,'#1a3260','#122549']]:[[0,'#a43f42','#7e2a30'],[18,'#c96460','#a24344'],[44,'#e28a82','#c4605c'],[82,'#f0a69c','#d97c74']])cut(c,gum(d),{color:a,to:b,lift:F?2:7,rough:.8,rim:1.1});
   if(!F)for(let i=0;i<170;i++){const x=-160+r()*1390,y=600+r()*150;lines(c,[[[x,y],[x+(r()-.5)*10,y+16+r()*18]]],{color:r()>.5?'#ffd0c4':'#8f3236',w:1.6,a:.4})}
   outs.forEach((o,i)=>{const g=TOOTH[i];if(F&&i>1)return;c.save();path(c,bone);c.clip();const off=d=>[soft(G.offset([o],d)[0],2)];cut(c,off(33),F?{color:'#8db3e2',to:'#6a92c8',lift:3,rough:.5}:{color:'#f4deb0',to:'#d2a868',lift:9,rough:.6,rim:1.4});if(!F)cut(c,off(24),{color:'#fff2d2',to:'#ecd2a0',lift:4,rough:.5,rim:1.2});hole(c,off(15),F?{color:'#0a1734',to:'#081126',depth:4,rough:.3}:{color:'#8c3a34',to:'#5a1f1e',depth:9,rough:.3});
     if(!F){const O=dense(o,5.5),n=nrm(O);lines(c,O.map((v,j)=>[[v[0]-n[j][0]*2,v[1]-n[j][1]*2],[v[0]+n[j][0]*16-n[j][1]*6,v[1]+n[j][1]*16+n[j][0]*6]]),{color:'#f3a796',w:1.8,a:.8})}c.restore();
     c.save();c.translate(X[i],AY);toothPaint(c,g,F?{X:true,canal:'dark',k:1}:{canal:'void',k:1,cg:CG});
     if(!F){c.save();path(c,g.out);c.clip();for(const b of g.br)cut(c,b.shape(BW+4,.0,1),{color:'#ffeecd',to:'#e6c186',lift:3,rough:.3,rim:1.1});for(const b of g.br){hole(c,b.shape(BW),{color:'#c8393e',to:'#8a1c26',depth:6,rough:.4});c.save();path(c,b.shape(BW-1));c.clip();for(let k=0;k<70;k++){const u=r(),[x,y]=b.at(u);c.strokeStyle=r()>.5?'rgba(255,186,172,.7)':'rgba(96,8,20,.5)';c.lineWidth=1+r()*1.2;c.beginPath();c.moveTo(x-9,y+(r()-.5)*22);c.quadraticCurveTo(x,y+(r()-.5)*20,x+11,y+(r()-.5)*24);c.stroke()}
        // bacteria at the far end
        for(let k=0;k<26;k++){const u=.50+.48*r(),[x,y]=b.at(u),v=(r()-.5)*2*(b.w*.7+BW-3),R=3.4+r()*2.4;coc(c,x+(r()-.5)*4,y+v,R,PUR[Math.floor(r()*5)],k)}c.restore()}
       path(c,g.canal(CG+.5));c.globalCompositeOperation='destination-out';c.fill();c.globalCompositeOperation='source-over';hole(c,g.canal(CG),{color:'#54221a',to:'#260d0a',depth:8,rough:.3,sh:.85});c.beginPath();c.rect(-300,-700,600,760);for(const s of g.canal(CG-1))s.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip('evenodd');for(const b of g.br)hole(c,b.shape(BW-.5,0,.18),{color:'#8c2430',to:'#5a141c',depth:2,rough:.2,sh:.3});c.restore()}
     c.restore()});
   c.save();c.globalCompositeOperation='source-atop';c.fillStyle=pool(c,500,960,860,F?[[0,'rgba(190,220,255,.12)'],[.5,'rgba(120,160,220,0)'],[1,'rgba(2,6,24,.55)']]:[[0,'rgba(255,226,160,.20)'],[.5,'rgba(255,220,150,0)'],[1,'rgba(20,4,14,.62)']]);c.fillRect(-170,440,1420,1050);c.restore()};
  const base=plate(-170,440,1420,1050,c=>paint(c,false),1);
  // irrigant: every main canal, and the first part of every branch
  const blue=plate(-170,440,1420,1050,c=>{const r=rng(9);TOOTH.slice(0,4).forEach((g,i)=>{c.save();c.translate(X[i],AY);const w=g.canal(CG-1,10);c.save();path(c,g.out);c.clip();
    for(const b of g.br){path(c,b.shape(BW-1));c.fillStyle='#5cb4e8';c.fill();lines(c,[b.p.map(([x,y])=>[x,y-b.w*.4])],{color:'#e8f8ff',w:3.6,a:.9})}
    path(c,w);c.fillStyle=grad(c,-26,0,26,0,[[0,'#b6e4fb'],[.35,'#6fc0ee'],[1,'#2b86c4']]);c.fill();path(c,w);c.clip();c.shadowColor='rgba(16,70,130,.6)';c.shadowBlur=8;c.lineWidth=2;c.strokeStyle='rgba(40,110,170,.55)';path(c,w);c.stroke();c.shadowBlur=0;
    lines(c,[g.ds.filter(d=>d>26).map(d=>g.P(d,-(g.cw(d)+CG)*.52))],{color:'#e9f8ff',w:3,a:.75});for(let k=0;k<34;k++){const d=30+r()*560,[x,y]=g.P(Math.min(d,550),(r()-.5)*1.5*(g.cw(Math.min(d,550))+CG)),R=1.6+r()*3;c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=1.2;c.beginPath();c.arc(x,y-(d>550?d-550:0),R,0,7);c.stroke()}c.restore();c.restore()})},1);
  const needle=i=>plate(-44,-960,88,960-NT+14,c=>{const g=TOOTH[i],p=[];for(let d=NT;d<=960;d+=8)p.push(g.P(d,0));c.save();c.translate(4,5);path(c,G.strip(p,15));c.fillStyle='rgba(4,22,52,.6)';c.fill();c.restore();const tip=q=>{const[x,y]=p[0];path(c,G.strip(p,q));c.fill();c.beginPath();c.arc(x,y,q/2,0,7);c.fill()};c.fillStyle='#1c2740';tip(14.5);c.fillStyle='#75829a';tip(11.5);lines(c,[p.map(([a,b])=>[a+3,b])],{color:'#3a475f',w:3.4,a:.9});lines(c,[p.map(([a,b])=>[a-1.8,b])],{color:'#ffffff',w:3.4,a:.95});lines(c,[p.map(([a,b])=>[a-4.6,b])],{color:'#aab6c9',w:1.6,a:.9});const v=g.P(NT+18,0);c.fillStyle='#0a1326';c.beginPath();c.ellipse(v[0]+2.6,v[1],3.8,10,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.2;c.beginPath();c.ellipse(v[0]+3.2,v[1]+.8,3.8,10,0,-.6,1.6);c.stroke()},1.4);
  const film=plate(-170,440,ED+170,1050,c=>{paint(c,true);const r=rng(3);c.fillStyle=grad(c,ED-13,0,ED,0,[[0,'rgba(196,222,255,.20)'],[1,'rgba(226,240,255,.72)']]);c.fillRect(ED-9,440,9,1050);lit.cut(c,G.ellipse(ED-36,648,10),{color:'#7ea4d6',to:'#4f77ae',lift:5});for(let i=0;i<40;i++){c.strokeStyle='rgba(220,236,255,.10)';c.lineWidth=1;const x=-160+r()*690,y=620+r()*780;c.beginPath();c.moveTo(x,y);c.lineTo(x+30+r()*60,y+(r()-.5)*20);c.stroke()}},1);
  const gB=TOOTH[2].br[0],J=gB.at(.5),row=S.group({order:33.6,px:X[2]+J[0],py:AY+J[1]}).show(tI);row.set(-1,{s:3.6,x:540-X[2]-J[0],y:985-AY-J[1]}).to(tI,{s:1,x:0,y:0},.66,'soft');
  S.mac.g.to(tI,{x:row.px-540,y:row.py-985,s:.05},.5,'io');S.sfx(tI,'whoosh',.6);
  row.add(S.dyn(c=>put(c,base)));
  const st=i=>tA+.02+i*.13+(i===3?Math.max(0,tE-tA-.36):0);
  // flow: out of the vent, down to the end and back up; then a short way into each branch
  row.add(S.dyn((c,t)=>{TOOTH.slice(0,4).forEach((g,i)=>{const u=t-st(i)-.22;if(u<=0)return;const up=E.out(clamp(u/.7))*760,dn=E.out(clamp(u/.3))*(NT-8),y0=AY-NT;c.save();c.beginPath();c.rect(X[i]-150,y0-up,300,up);c.rect(X[i]-150,y0,300,dn);for(const b of g.br){const q=t-st(i)-.40;if(q<=0)continue;const e=E.out(clamp(q/.8))*(U+.035*Math.sin(t*2.3+b.d0)),m=b.p.length-1;for(let k=0;k<=Math.round(e*m);k+=2){const[x,y]=b.p[k];c.moveTo(X[i]+x+15,AY+y);c.arc(X[i]+x,AY+y,15,0,7)}}
     c.save();c.beginPath();c.rect(X[i]-150,y0-up,300,up+dn);c.clip();c.beginPath();for(const s of g.canal(CG-.6,8))s.forEach(([x,y],k)=>k?c.lineTo(X[i]+x,AY+y):c.moveTo(X[i]+x,AY+y));c.closePath();c.clip();const v=blue();c.drawImage(v.cv,v.x,v.y,v.w,v.h);c.restore();
     for(const b of g.br){const q=t-st(i)-.40;if(q<=0)continue;const e=E.out(clamp(q/.8))*(U+.035*Math.sin(t*2.3+b.d0)),m=b.p.length-1;c.save();c.beginPath();for(let k=0;k<=Math.round(e*m);k+=2){const[x,y]=b.p[k];c.moveTo(X[i]+x+14,AY+y);c.arc(X[i]+x,AY+y,14,0,7)}c.clip();const v=blue();c.drawImage(v.cv,v.x,v.y,v.w,v.h);c.restore()}
     c.restore()})}));
  X.forEach((x,i)=>{const p=needle(i),n=S.dyn(c=>put(c,p),{x,y:AY});n.set(-1,{y:AY-560}).to(st(i)-.26,{y:AY},.44,'soft').sway({y:3,period:1.5,phase:i*.27});row.add(n);S.sfx(st(i),'drop',.45)});
  // moving streaks and a swirl at the mouth of every branch
  row.add(S.dyn((c,t)=>{TOOTH.slice(0,4).forEach((g,i)=>{const a=clamp((t-st(i)-.5)/.4);if(!a)return;c.save();c.translate(X[i],AY);c.lineCap='round';c.save();path(c,g.canal(CG-2,12));c.clip();for(const[v,o,k]of[[.72,0,1],[-.68,40,.8]]){c.strokeStyle=`rgba(255,255,255,${(.75*a*k).toFixed(2)})`;c.lineWidth=2.6;c.setLineDash([24,62]);c.lineDashOffset=-t*150+o;open(c,g.ds.filter(d=>d>20&&d%1<1).map(d=>g.P(d,v*(g.cw(d)+CG-3))));c.stroke()}c.restore();c.setLineDash([]);
     for(const b of g.br){const[x,y]=b.at(.20),w=t*5.2*b.side;c.strokeStyle=`rgba(255,255,255,${(.9*a).toFixed(2)})`;c.lineWidth=2.6;for(const s of[0,Math.PI]){c.beginPath();for(let k=0;k<=12;k++){const f=k/12,R=10.5*(1-f*.72),q=w+s+f*3.4;k?c.lineTo(x+Math.cos(q)*R,y+Math.sin(q)*R*.86):c.moveTo(x+Math.cos(q)*R,y+Math.sin(q)*R*.86)}c.stroke()}}
     // the last, plain tooth gets the same: a pulse on "every tooth"
     const p=clamp(1-Math.abs(t-tT-.12)/.42);if(p>0){c.globalCompositeOperation='screen';for(const d of[80,240,400,560]){const[x,y]=g.P(Math.min(d,550),0);c.fillStyle=pool(c,x,y-(d>550?10:0),110,[[0,`rgba(130,214,255,${(.55*p).toFixed(3)})`],[1,'rgba(90,180,255,0)']]);c.fillRect(x-110,y-120,220,240)}}c.restore()})}));
  // the film
  const fm=S.group({}).show(tW-.12);fm.set(-1,{x:-790,rot:-2.2}).to(tW-.12,{x:0,rot:0},Math.max(.62,Math.min(.95,tF-tW+.22)),'soft');fm.add(S.dyn((c,t)=>{c.save();for(const[d,a]of[[54,.12],[34,.18],[18,.24],[8,.28]]){c.fillStyle=`rgba(10,3,14,${a})`;c.fillRect(ED-40,440,40+d,1050)}c.restore();put(c,film);
    for(let i=0;i<2;i++){const u=(t-tS+.12-i*.1)/.7;if(u<0||u>1.1)continue;const d=lerp(640,30,E.io(clamp(u))),g=TOOTH[i],[x,y]=g.P(Math.min(d,550),0),k=Math.sin(Math.PI*clamp(u/1.1));c.save();c.globalCompositeOperation='screen';c.fillStyle=pool(c,X[i]+x,AY+y-(d>550?d-550:0),90,[[0,`rgba(200,226,255,${(.7*k).toFixed(3)})`],[1,'rgba(150,190,255,0)']]);c.fillRect(X[i]+x-90,AY+y-200,180,300);c.restore()}}));row.add(fm);S.sfx(tW-.1,'slide',.8);S.sfx(tF,'tap',.4);
  label('On film',{x:279,y:1276,tx:279,ty:1276,size:46,color:'#cfe3ff',t0:tF+.18,order:41});label('In the tooth',{x:802,y:1276,tx:802,ty:1276,size:46,color:'#ffe2b0',t0:tF+.34,order:42});
  const fr=plate(-200,400,1480,1120,c=>{const k=c.getTransform().a;c.filter=`blur(${13*k}px)`;c.fillStyle='#1c0a10';path(c,[[[1280,980],[1130,1040],[1060,1160],[1030,1300],[1060,1520],[1280,1520]]]);c.fill();path(c,[[[-200,560],[-30,600],[24,720],[4,900],[-60,1010],[-200,1040]]]);c.fill();c.filter='none'},.5);S.dyn(c=>put(c,fr,.9),{order:34.6,z:70}).show(tI+.3).from(tI+.3,{a:0},.4).sway({x:7,y:5,period:7});
  S.cam.to(tI,{s:1,x:0,y:0},.5,'io').to(tI+.6,{s:1.03,x:0,y:6},Math.max(1,tF-tI),'sine')}
};
