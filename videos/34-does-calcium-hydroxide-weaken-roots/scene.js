// Hero: an hourglass that is an immature incisor. White paste level = dressing time, wall thickness = root development,
// a hairline at the neck = weaker or fractured. Bars are to scale: b6 4 px per percent, b7 20 px per month, b2 folded on its exact midline.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
const R=Math.PI/180,B=S.B,at=(b,w,n)=>S.at(b,w,n),HGH=359,HGW=232;
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const rotAt=(x,y,a)=>{const c=Math.cos(a*R),s=Math.sin(a*R);return[c,s,-s,c,x-c*x+s*y,y-s*x-c*y]};
const trk=(n,o)=>{for(const p in o)n.k[p]=[{t:-1e9,d:0,a:o[p],b:o[p],e:E.lin}];return n};
const wk=k=>k*40/525; // paste level (0-1) at the end of week k when the tooth stands in its frame

// ---------- the incisor, drawn from two numbers: dev 0 thin and open .. 1 thick and closed, L = root end ----------
const WX=1.13,NECK=-45,RU=[.15,.35,.6,.84,1],O0=[90,96,102,102,91],O1=[87,78,60,36,14],C0=[60,71,84,89,81],C1=[25,20,14,8,4];
const geoC={},half=p=>G.smooth(p,false)[0],full=h=>[[...h,...h.slice(1,-1).reverse().map(([x,y])=>[-x,y])]];
const ry=(u,L)=>NECK+u*(L-NECK);
function geo(d,L){const k=d.toFixed(3)+'|'+L;if(geoC[k])return geoC[k];const m=1-clamp(d*1.6),l=(a,b)=>lerp(a,b,d);
 const o=[...half([[0,-325-m*3],[36,-322+m*9],[70,-326-m*3],[104,-318],[127,-297],[138,-258],[135,-206],[123,-150],[105,-95],[90,NECK],...RU.map((u,i)=>[l(O0[i],O1[i]),ry(u,L)-(i===4?10*d+4:0)])]),[l(83,8),L],[0,L]];
 const n=[...half([[0,-284],[54,-286],[92,-272],[109,-236],[108,-196],[101,-146],[94,-95],[85,NECK],...RU.map((u,i)=>[l(O0[i],O1[i])-5,ry(u,L)-(i===4?10*d+4:0)])]),[l(80,5),L-2],[0,L-2]];
 const yt=l(-214,-178),c=[...half([[0,yt+13],[l(30,13),yt+2],[l(54,24),yt+16],[l(64,33),-122],[l(58,25),NECK],...RU.map((u,i)=>[l(C0[i],C1[i]),ry(u,L)-(i===4?6+12*d:0)])]),[l(79,3),L-1-13*d],[0,L-1-13*d]];
 for(const h of[o,n,c])for(const p of h)p[0]*=WX;return geoC[k]={o,n,c,outer:full(o),dentin:full(n),canal:full(c)}}
const wAt=(h,y)=>{for(let i=1;i<h.length;i++){const[a,b]=[h[i-1],h[i]];if((a[1]<=y&&b[1]>=y)&&b[1]>a[1])return lerp(a[0],b[0],(y-a[1])/(b[1]-a[1]))}return 0};
const bakes={},bake=(key,shape,o)=>bakes[key]||(bakes[key]=(()=>{const q=S.paper(shape(),{seed:7,res:1.5,rough:.8,...o});S.nodes.splice(S.nodes.indexOf(q),1);return q.bake()})());
const path=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
const sprite=(c,scr,m,lift,A)=>{if(lift>0){const M=scr.slice(),s=m.sh[lift<9?0:lift<24?1:2];M[4]+=Math.cos(S._la)*lift*1.05*S._z;M[5]+=Math.sin(S._la)*lift*1.05*S._z;c.setTransform(...M);c.globalAlpha=A*.62;c.drawImage(s.c,m.x-s.p,m.y-s.p,s.w,s.h);c.setTransform(...scr)}c.globalAlpha=A;c.drawImage(m.face,m.x,m.y,m.w,m.h)};
const tubules=(d,L,gold)=>c=>{const g=geo(d,L),r=rng(4);c.lineCap='round';for(let y=-262;y<L-6;y+=5.5){for(const q of[-1,1]){const a=wAt(g.c,Math.max(y,-190))+2,b=wAt(g.n,y+(y<-60?-14:9))-2,yy=y+(y<-60?-14:9);if(b-a<7)continue;c.strokeStyle=gold?`rgba(255,250,220,${.22+r()*.2})`:`rgba(${r()>.5?'138,92,34':'255,244,214'},${.12+r()*.2})`;c.lineWidth=1.3+r();c.beginPath();c.moveTo(q*a,y+r()*3);c.bezierCurveTo(q*lerp(a,b,.35),y+5,q*lerp(a,b,.6),yy-6,q*b,yy);c.stroke()}}
 if(!gold){c.strokeStyle='rgba(122,80,30,.32)';c.lineWidth=5;path(c,g.dentin);c.stroke()}};
const enamelPaint=(d,L)=>c=>{c.fillStyle='#b98f52';c.beginPath();c.moveTo(-200,NECK+2);c.quadraticCurveTo(0,NECK-34,200,NECK+2);c.lineTo(200,L+60);c.lineTo(-200,L+60);c.fill();c.strokeStyle='rgba(150,120,70,.16)';c.lineWidth=2;for(let i=-9;i<=9;i++){c.beginPath();c.moveTo(i*15.5,-336);c.quadraticCurveTo(i*14,-300,i*11.5,-268);c.stroke()}for(const q of[-1,1])for(let y=-250;y<-70;y+=13){c.beginPath();c.moveTo(q*146,y-10);c.lineTo(q*100,y+3);c.stroke()}};
const pasteTex=()=>bake('paste',()=>G.rect(-170,-360,340,760),{color:'#fffefa',to:'#f4f0e6',rough:0,rim:0,thick:0,res:1.2,tex:.42,lit:.4});
const JAG=(()=>{const r=rng(21),a=[];for(let x=-170;x<=170;x+=17)a.push([x,-24+x*.09+(r()-.5)*30]);return a})();
const ribbon=(c,p,w)=>{const n=p.length-1,a=[],b=[];p.forEach((v,i)=>{const q=p[Math.min(i+1,n)],m=p[Math.max(i-1,0)],L=Math.hypot(q[0]-m[0],q[1]-m[1])||1,h=w*(1-.72*i/n)/2*(i%3===1?1.25:.9);a.push([v[0]-(q[1]-m[1])/L*h,v[1]+(q[0]-m[0])/L*h]);b.unshift([v[0]+(q[1]-m[1])/L*h,v[1]-(q[0]-m[0])/L*h])});c.beginPath();[...a,...b].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
const crackLine=(c,p,w,A,hot=1)=>{c.lineCap=c.lineJoin='round';const go=()=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};if(hot)for(const[k,a]of[[6,.10],[4,.16],[2.6,.26]]){c.lineWidth=w*k;c.strokeStyle=`rgba(255,96,44,${a*A*hot})`;go()}c.fillStyle=`rgba(255,240,218,${.85*A})`;ribbon(c,p.map(([x,y])=>[x+1.2,y+1.6]),w+4.5);c.fillStyle=`rgba(26,13,11,${A})`;ribbon(c,p,w)};
const cut=(p,v)=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T=L[L.length-1]*v,o=[p[0]];for(let i=1;i<p.length;i++){if(L[i]<=T)o.push(p[i]);else{const u=(T-L[i-1])/(L[i]-L[i-1]);o.push([lerp(p[i-1][0],p[i][0],u),lerp(p[i-1][1],p[i][1],u)]);break}}return o};

function drawTooth(c,t,n,g){const q=p=>g.get(p,t),A=q('a')*(n.parentA??1),d=Math.round(clamp(q('dev'))*24)/24,L=Math.round(q('L')/5)*5,gm=geo(d,L),k=d.toFixed(3)+'|'+L,brk=q('brk'),scr=n._scr;
 const lvl=q('lvl'),flow=q('flow'),res=q('res'),lit=q('lit'),grey=q('grey'),sal=q('sal'),crk=q('crk'),snap=q('snap'),ys=L-lvl*(L+200);
  if(lit>.01){c.save();c.globalAlpha=A*lit*.55;c.globalCompositeOperation='screen';const r=c.createRadialGradient(0,60,40,0,60,330);r.addColorStop(0,'rgba(255,196,70,.75)');r.addColorStop(1,'rgba(255,190,60,0)');c.fillStyle=r;c.fillRect(-340,-280,680,700);c.restore()}
 const body=M=>{c.setTransform(...M);
  sprite(c,M,bake('o'+k,()=>gm.outer,{color:'#fbf5e8',to:mix('enamel','dentin',.22),thick:5,paint:enamelPaint(d,L)}),18,A);
  sprite(c,M,bake('n'+k,()=>gm.dentin,{color:'#efd29a',to:'#dcb673',thick:0,rim:-1,paint:tubules(d,L)}),0,A);
  if(lit>.01){const b=bake('g'+k,()=>gm.dentin,{color:'#ffd766',to:'#f0b02e',thick:0,rim:.6,paint:tubules(d,L,1)});if(!b.fade){b.fade=1;const f=b.face.getContext('2d'),r=b.face.height/b.h;f.setTransform(r,0,0,r,-b.x*r,-b.y*r);f.globalAlpha=1;f.globalCompositeOperation='destination-out';const G1=f.createLinearGradient(0,-190,0,-80);G1.addColorStop(0,'#000');G1.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=G1;f.fillRect(-300,-400,600,900)}sprite(c,M,b,0,A*lit)}
  // canal
  c.save();c.globalAlpha=A;path(c,gm.canal);c.clip();let h=c.createLinearGradient(-90,0,90,0);h.addColorStop(0,'#1b1012');h.addColorStop(1,'#35211f');c.fillStyle=h;c.fillRect(-180,-360,360,800);
  const T=pasteTex(),tex=()=>{c.globalAlpha=A;c.drawImage(T.face,T.x,T.y,T.w,T.h);if(grey>.01){c.globalAlpha=A*grey;c.fillStyle='#7f8795';c.fillRect(-200,-380,400,840)}};
  const w=x=>wAt(gm.c,clamp(x,-170,L-8));
  if(res>.01){const yr=lerp(-96,-196,res),yw=Math.max(yr+16,-142),W=w(-140)+8;c.save();c.beginPath();c.moveTo(-W,yr-4);c.quadraticCurveTo(0,yr+20*(1-res)+8,W,yr-4);c.lineTo(W,yw);c.bezierCurveTo(W-4,yw+46,9,yw+52,6,Math.min(-24,ys));c.lineTo(-6,Math.min(-24,ys));c.bezierCurveTo(-9,yw+52,-W+4,yw+46,-W,yw);c.closePath();c.clip();tex();h=c.createLinearGradient(-60,0,70,0);h.addColorStop(0,'rgba(90,70,60,0)');h.addColorStop(1,'rgba(90,70,60,.28)');c.fillStyle=h;c.fillRect(-120,-300,240,400);c.restore()}
  if(lvl>.003){c.save();c.beginPath();const pile=flow*20,wob=x=>sal?4*Math.sin(x*.09+t*3.2):2.5*Math.sin(x*.05+1);c.moveTo(-190,ys+30);for(let x=-130;x<=130;x+=6)c.lineTo(x,ys-pile*Math.exp(-x*x/900)+Math.abs(x)*.05*(sal?0:1)+wob(x));c.lineTo(190,ys+30);c.lineTo(190,L+60);c.lineTo(-190,L+60);c.closePath();c.clip();
   if(sal){c.fillStyle='#5fa6e0';c.fillRect(-200,-380,400,900);h=c.createLinearGradient(0,ys,0,L);h.addColorStop(0,'rgba(190,226,250,.85)');h.addColorStop(.25,'rgba(150,204,242,.35)');h.addColorStop(1,'rgba(30,80,150,.4)');c.fillStyle=h;c.fillRect(-200,-380,400,900);c.fillStyle='rgba(235,248,255,.8)';for(let i=0;i<7;i++){const H=L-ys-20,y=L-10-((t*26+i*61)%Math.max(30,H)),W=w(y)*.6;c.beginPath();c.arc(Math.sin(i*2.4)*W,y,3+i%3*1.6,0,7);c.fill()}}
   else tex();
   c.restore();c.save();c.globalAlpha=A;c.strokeStyle=sal?'rgba(240,250,255,.9)':'rgba(255,255,255,.85)';c.lineWidth=4;c.beginPath();for(let x=-130;x<=130;x+=6){const y=ys-pile*Math.exp(-x*x/900)+Math.abs(x)*.05*(sal?0:1)+wob(x)+2;x===-130?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();c.restore()}
  if(flow>.01&&ys>-40){c.globalAlpha=A*Math.min(1,flow*1.5);c.fillStyle='#fbf7ec';c.beginPath();const a=[],b=[];for(let y=-44;y<=ys-8;y+=7){const s=2.2*Math.sin(y*.028+t*5.2),v=(5.2+1.6*Math.sin(y*.085-t*13))*flow;a.push([s-v,y]);b.unshift([s+v,y])}[...a,...b].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.fill();c.fillStyle='rgba(120,100,80,.22)';c.beginPath();b.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));b.slice().reverse().forEach(([x,y])=>c.lineTo(x-3,y));c.fill();
   c.fillStyle='#fffdf6';const H=Math.max(20,ys+30);for(let i=0;i<9;i++){const u=((t*1.5+i*.137)%1),y=-34+u*u*H,x=Math.sin(i*4.1)*(10+u*12);c.globalAlpha=A*flow*.95;c.beginPath();c.arc(x,Math.min(y,ys-4),2.6+i%3*1.3,0,7);c.fill()}}
  c.globalAlpha=A;c.strokeStyle='rgba(24,10,10,.062)';c.save();c.translate(3,4);path(c,gm.canal);for(const v of[34,29,24,19,15,11,7,4]){c.lineWidth=v;c.stroke()}c.restore();c.restore();
  if(lit>.01){c.globalAlpha=A*lit*.9;c.lineWidth=3.5;c.lineJoin='round';const e=c.createLinearGradient(0,-170,0,-70);e.addColorStop(0,'rgba(255,240,184,0)');e.addColorStop(1,'#fff0b8');c.strokeStyle=e;path(c,gm.canal);c.stroke()}
  if(crk>.01){const x0=wAt(gm.o,-62),x1=wAt(gm.c,64),r=rng(12),a=[-x0-3,-62],b=[-x1+2,64],p=[a];for(const[u,o]of[[.07,3],[.16,-4],[.24,5],[.31,1],[.42,-7],[.5,-1],[.57,6],[.7,-3],[.79,-6],[.9,3]])p.push([lerp(a[0],b[0],u)+o,lerp(a[1],b[1],u)+o*.5]);p.push(b);c.globalAlpha=1;crackLine(c,cut(p,crk),7,A,1.25)}
 };
 if(brk>.002||snap>.01){const side=up=>{c.beginPath();c.moveTo(-400,JAG[0][1]);JAG.forEach(p=>c.lineTo(...p));c.lineTo(400,JAG[JAG.length-1][1]);const y=up?-460:L+160;c.lineTo(400,y);c.lineTo(-400,y);c.closePath();c.clip()};
  c.save();c.setTransform(...scr);side(0);body(scr);c.restore();
  const M=mul(scr,mul([1,0,0,1,-6*brk,-9*brk],rotAt(-90,-30,-11*brk)));c.save();c.setTransform(...M);side(1);body(M);c.restore();
  if(snap>.01){c.save();c.setTransform(...scr);const w=wAt(gm.o,-30)+2,p=JAG.filter(v=>Math.abs(v[0])<w);crackLine(c,cut([[-w,JAG[4][1]],...p,[w,JAG[JAG.length-5][1]]],snap),5,A*(1-.75*brk));c.restore()}
 }else body(scr)}

// ---------- tooth in its hourglass frame ----------
function hourglass({x,y,s,order=20,frame=true,ghost=false,...o}){const g=S.group({x,y,s,order});trk(g,{dev:0,L:325,lvl:0,flow:0,res:0,lit:0,grey:0,sal:0,crk:0,brk:0,snap:0,tip:0,wkA:0,band:0,bandR:0,dim:0,...o});
 const q=S.group({});g.add(q);const G0=Object.getPrototypeOf(q).get;q.get=(p,t)=>{if(p!=='x'&&p!=='y'&&p!=='rot')return G0.call(q,p,t);let X=0,Y=0,r=0;const a=g.get('tip',t);if(a){const v=Math.abs(a)*R,z=Math.sign(a);X=z*(HGW*(1-Math.cos(v))+HGH*Math.sin(v));Y=-(HGH*(Math.cos(v)-1)+HGW*Math.sin(v));r=a}
  if(g.ride&&t>g.ride.a&&t<g.ride.b){const b=g.ride.beam.get('rot',t),sc=g.get('s',t),dx=g.get('x',t)-g.ride.x,dy=g.get('y',t)-g.ride.y,C=Math.cos(b*R),Z=Math.sin(b*R);X+=(dx*C-dy*Z-dx)/sc;Y+=(dx*Z+dy*C-dy)/sc;r+=b}return p==='x'?X:p==='y'?Y:r};
 const post=k=>S.paper(`M-9 -330 L9 -330 L9 -292 C24 -286 24 -262 10 -254 L8 -20 C20 -12 20 12 8 20 L10 254 C24 262 24 286 9 292 L9 330 L-9 330 L-9 292 C-24 286 -24 262 -10 254 L-8 20 C-20 12 -20 -12 -8 -20 L-10 -254 C-24 -262 -24 -286 -9 -292Z`,{x:k*196,color:'#d9a437',to:'#a8701f',lift:12,thick:4});
 const plate=k=>S.paper(k<0?G.add(G.rrect(-HGW,-HGH,HGW*2,20,8),G.rrect(-HGW+26,-HGH+20,HGW*2-52,15,5)):G.add(G.rrect(-HGW,HGH-20,HGW*2,20,8),G.rrect(-HGW+26,HGH-35,HGW*2-52,15,5)),{color:'#f0bf4c',to:'#c98a26',lift:16,thick:5,rough:.6});
 const ruler=S.paper(G.rrect(164,-54,64,380,8),{color:'#223254',to:'#1a2743',lift:8,thick:3,rough:.4}),num=S.dyn((c,t)=>{const z=u=>g.get(u,t);{c.save();c.translate(196,-24);c.rotate(-g.get('tip',t)*R);c.fillStyle='#cfdff5';c.font=font(30,700);c.textAlign='center';c.fillText('wk',0,10);c.restore()}const ys=z('L')-z('lvl')*(z('L')+200),w=(325-ys)/40,rr=-(g.get('tip',t)),A=c.globalAlpha,bA=z('band'),bR=z('bandR'),dim=z('dim');
  for(let k=1;k<=8;k++){const y=325-40*k,on=clamp((w-k+.6)/.5),gb=clamp(bA-k+1),rb=clamp(bR-(k-5))*(k>4?1:0);c.globalAlpha=A*(k>4?1-.7*dim:1);c.fillStyle='rgba(143,179,230,.16)';c.beginPath();c.roundRect(169,y+2.5,54,35,5);c.fill();if(on>0){c.globalAlpha=A*on*(k>4?1-.8*dim:1);c.fillStyle='#fbf6e8';c.beginPath();c.roundRect(169,y+2.5,54,35,5);c.fill()}if(gb>0){c.globalAlpha=A*gb;c.fillStyle='#f4c14e';c.beginPath();c.roundRect(169,y+2.5,54,35,5);c.fill()}if(rb>0){c.globalAlpha=A*rb;c.fillStyle='#e6565b';c.beginPath();c.roundRect(169,y+2.5,54,35,5);c.fill()}
   c.globalAlpha=A*(k>4?1-.55*dim:1);c.save();c.translate(196,y+20);c.rotate(rr*R);c.fillStyle=(on>.5||gb>.5||rb>.5)&&!(k>4&&dim>.5)?'#141b2c':'#cfdff5';c.font=font(32,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText(k,0,11.5);c.restore()}});
 if(frame!==null){const f=[post(-1),post(1),ruler,num,plate(-1),plate(1)];q.add(...f);g.f=f;
  const off=[{x:'-=260'},{x:'+=260'},{x:'+=260'},{x:'+=260'},{y:'-=300'},{y:'+=300'}];
  g.frameOff=(t,d=.5)=>{f.forEach((p,i)=>p.to(t,{...off[i],a:0},d,'in'));return g};
  g.frameOn=(t,d=.6)=>{f.forEach((p,i)=>{const b=i<4?{x:i===0?-196:i===1?196:0}:{y:0};p.to(t+(i>3?.12:0),{...b,a:1},d,'soft')});return g};
  if(!frame)f.forEach((p,i)=>{const o={a:0};if(i<4)o.x=[-456,456,260,260][i];else o.y=[-300,300][i-4];p.set(-1e8,o)})}
 if(ghost){const gm=geo(0,325);q.add(S.dyn((c,t)=>{c.setLineDash([15,13]);c.lineDashOffset=-t*14;c.lineCap='round';c.lineWidth=5.5;c.strokeStyle='#cfdff5';path(c,gm.outer);c.stroke();c.lineWidth=4;c.globalAlpha*=.6;path(c,gm.canal);c.stroke();c.setLineDash([])}))}
 else{const n=S.dyn((c,t,m)=>drawTooth(c,t,m,g));q.add(n)}
 g.q=q;return g}
const stand=(s,floor=1316)=>floor-HGH*s;

// ---------- sheep and lamb ----------
function sheep({x,y,s,lamb=false,order=18,rot=0}){const g=S.group({x,y,s,order,rot}),f=lamb?['#f3e6cc','#e0cba4']:['#4a3b40','#2e2429'],w=lamb?['#fffaf0','#eadfca']:['#f0e6d2','#cdbd9e'],pk='#dd97a0';
 const wool=(cx,cy,rx,ry,n,amp=.1,ph=0)=>[[...Array(180)].map((_,i)=>{const a=i/180*2*Math.PI,k=1+amp*Math.abs(Math.sin(a*n/2+ph));return[cx+rx*k*Math.cos(a),cy+ry*k*Math.sin(a)]})];
 const curl=(seed,cx,cy,rx,ry,n)=>c=>{const r=rng(seed);c.strokeStyle='rgba(120,96,60,.28)';c.lineWidth=4;c.lineCap='round';for(let i=0;i<n;i++){const a=r()*6.28,k=Math.sqrt(r()),X=cx+Math.cos(a)*rx*k,Y=cy+Math.sin(a)*ry*k;c.beginPath();c.arc(X,Y,9+r()*8,r()*6,r()*6+3.6);c.stroke()}};
 const ear=k=>{const e=S.group({x:k*62,y:-62});e.add(S.paper(G.tf(G.svg('M0 -20 C40 -52 108 -48 146 -8 C120 34 52 40 0 22Z'),{sx:k,sy:1}),{color:f[0],to:f[1],lift:8,thick:4}),S.paper(G.tf(G.svg('M22 -8 C50 -28 92 -26 118 -4 C94 20 54 22 22 10Z'),{sx:k,sy:1}),{color:pk,lift:1,thick:0}));e.sway({rot:k*5,period:lamb?1.7:2.6,phase:k*.2});return e};
 const body=S.paper(wool(0,210,lamb?170:205,lamb?190:215,15,.09),{color:w[0],to:w[1],lift:22,thick:6,paint:curl(3,0,210,190,190,60)});
 const face=S.paper('M-74 -88 C-92 -20 -72 60 -54 112 C-44 156 44 156 54 112 C72 60 92 -20 74 -88 C44 -124 -44 -124 -74 -88Z',{color:f[0],to:f[1],lift:16,thick:5});
 const cap=S.paper(wool(0,-104,lamb?72:96,lamb?44:56,11,.16,.4),{color:w[0],to:w[1],lift:9,thick:4,paint:curl(5,0,-104,70,36,16)});
 const eyes=S.dyn((c,t)=>{const bl=(t%3.1)<.12?.12:1;for(const k of[-1,1]){c.save();c.translate(k*44,-24);c.scale(1,bl);c.fillStyle=lamb?'#2a1f22':'#f6efdd';c.beginPath();c.ellipse(0,0,lamb?15:19,17,0,0,7);c.fill();if(lamb){c.fillStyle='#fff';c.beginPath();c.arc(5,-6,5,0,7);c.fill()}else{c.fillStyle='#1a1214';c.beginPath();c.ellipse(k*-2,2,12,11,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(k*-2+4,-3,4,0,7);c.fill()}c.restore()}});
 const muz=S.group({x:0,y:0});muz.add(S.dyn(c=>{c.fillStyle=lamb?'#d98892':'#8d7075';c.beginPath();c.moveTo(-26,84);c.quadraticCurveTo(0,74,26,84);c.quadraticCurveTo(16,106,0,108);c.quadraticCurveTo(-16,106,-26,84);c.fill();c.strokeStyle=lamb?'#a8636c':'#b79a9e';c.lineWidth=4.5;c.lineCap='round';c.beginPath();c.moveTo(0,108);c.lineTo(0,120);c.moveTo(-26,122);c.quadraticCurveTo(-12,134,0,120);c.quadraticCurveTo(12,134,26,122);c.stroke()}));muz.sway({x:lamb?1.5:4,y:2,period:.9});
 const h=S.group({px:0,py:130});h.add(ear(-1),ear(1),face,eyes,muz,cap);h.sway({rot:lamb?4:2.5,period:lamb?2.4:3.6});g.add(body,h);g.head=h;return g}

// ---------- evidence placard ----------
function marker(n,{x,y,s=1,order=48}){const g=S.group({x,y,s,order});g.add(S.paper('M52 -64 L78 -46 L92 58 L62 62Z',{color:'#a8741c',lift:8,thick:2}),S.paper('M-52 -64 L52 -64 L64 62 L-64 62Z',{color:'#f7cb55',to:'#eab139',lift:16,thick:5,paint:c=>{c.fillStyle='#141b2c';c.fillRect(-90,-70,180,20);c.font=font(98,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText(n,0,42)}}));return g}

// ================= stage =================
S.world('house',{gx:900,gy:430});S.dust();
const table=S.paper(G.rect(-220,0,1520,520),{x:0,y:1316,px:0,py:0,order:9,color:'#24304c',to:'#1a2338',lift:20,thick:0,rough:.8,paint:c=>{c.fillStyle='rgba(143,179,230,.30)';c.fillRect(-300,-10,1700,15)}});
const disc=S.group({x:540,y:950,order:5});disc.add(S.paper(G.ellipse(0,0,425),{color:'#3a3d50',to:'#2b456f',lift:22,thick:3,a:.75}),S.paper(G.ellipse(0,0,335),{color:'#4b5063',to:'#3a5c92',lift:18,thick:3,a:.8}));
const floor=(t,y,d=.6)=>table.to(t,{y},d,'io');

// ---------- b1: it is an hourglass, and it is running ----------
S.headline('b1',{sub:'What lab and patient studies show'});
const settle=t=>t>=1?1:1-Math.exp(-4.4*t)*Math.cos(15*t);
const H=hourglass({x:540,y:stand(.93),s:.93,dev:0,lvl:wk(3.4),flow:1,res:.92,order:24});
H.set(-.5,{tip:-7}).to(-.45,{tip:0},2.4,settle);
H.to(0,{lvl:wk(4.6)},at('b1','months')-.1,'lin').to(at('b1','months')-.08,{lvl:.68},1.0,'io').to(0,{res:.7},at('b1','months')-.1,'lin').to(at('b1','months')-.08,{res:0},.5,'in').to(at('b1','months')+.35,{flow:0},.35);
H.to(at('b1','might')-.12,{crk:1},.55,'out');S.sfx(at('b1','months')-.05,'slide',.6);S.sfx(at('b1','might')-.1,'tear',.8);
S.cam.to(at('b1','weaken')-.25,{s:1.1,x:-14,y:27},1.1,'io').to(B.b2.t0-.25,{s:1,x:0,y:0},.8,'io');

// ---------- b2: the strength block folds in half ----------
{const t0=B.b2.t0;floor(t0-.2,1268);
 H.to(t0-.2,{x:800,s:.74,y:stand(.74,1268)},.8,'io').to(t0+.5,{lvl:.94},at('b2','year')-t0-.5,'sine');
 const bx=330,w=236,blk=S.group({x:bx,y:1268,order:16});
 const ribs=c=>{c.strokeStyle='rgba(20,27,44,.14)';c.lineWidth=3;for(let y=-385;y<0;y+=25){c.beginPath();c.moveTo(-140,y);c.lineTo(140,y);c.stroke()}};
 const dash=S.dyn((c,t)=>{c.setLineDash([16,12]);c.lineWidth=5;c.strokeStyle='#f6efdd';c.lineCap='round';c.strokeRect(-w/2+3,-397,w-6,195);c.setLineDash([])}),low=S.paper(G.rect(-w/2,-200,w,200),{color:'#f4c14e',to:'#e0a632',lift:14,thick:5,paint:ribs}),top=S.paper(G.rect(-w/2,-400,w,200),{color:'#f7cb60',to:'#f4c14e',lift:14,thick:5,px:0,py:-200,paint:ribs});
 const half=S.text('½',{x:0,y:-100,size:190,color:'night',lift:3}),pred=S.text('predicted',{x:0,y:-300,size:42,weight:700,color:'cream',lift:4});
 blk.add(dash,low,top,half,pred);const tl=t0+.3,th=at('b2','halve')-.12;
 for(const q of[low,top])q.o.dir='up';
 blk.from(tl,{y:'+=430'},.7,'soft').sfx(tl,'slide',.6);dash.show(th);top.to(th,{fold:180},.7,'io');S.sfx(th+.55,'thud',.7);half.from(th+.5,{s:.3,a:0},.45,'back');pred.from(th+.25,{a:0},.4,'out');
 const lab=S.text('strength',{x:bx,y:1301,size:42,color:'cream',order:47,lift:3}).from(tl+.25,{a:0},.35,'out');
 const ts=at('b2','sheep')-.15,sh=sheep({x:208,y:960,s:.95,order:8});sh.from(ts,{x:'-=460',rot:-14},.6,'out');S.sfx(ts,'whoosh',.6);
 for(const q of[blk,lab])q.to(ts+.3,{x:512},.55,'back');H.to(ts+.36,{x:848},.5,'back');
 S.tag('about 1 year',{x:848,y:676,size:42,color:'cream',order:30}).from(at('b2','year')-.35,{s:.4,a:0},.4,'back').exit(B.b3.t0-.25,{a:0,y:'-=40'},.25);S.sfx(at('b2','year')-.3,'pop',.5);
 const e=B.b3.t0-.2;sh.exit(e,{x:-330},.45,'in');blk.exit(e,{y:'+=460'},.4,'in');lab.exit(e,{a:0},.2)}

// ---------- b3: a level seesaw ----------
const T2=hourglass({x:210,y:1000,s:.7,frame:false,dev:.35,L:260,order:23});
{const t0=B.b3.t0,te=B.b4.t0,PX=540,PY=1204,top=1186,ty=top-260*.7;floor(t0-.2,1316);
 const saw=S.group({x:PX,y:PY,order:19});const beam=S.paper('M-470 -14 C-200 -30 200 -30 470 -14 L470 10 C200 24 -200 24 -470 10Z',{color:'#f0bf4c',to:'#c98a26',lift:16,thick:6,px:0,py:0});
 const ful=S.paper('M0 -8 L92 112 L-92 112Z',{x:PX,y:PY+2,order:18,color:'#2f5aa6',to:'#21417c',lift:14,thick:6}),pin=S.paper(G.ellipse(0,0,19),{x:PX,y:PY,order:21,color:'cream',lift:5});
 saw.add(beam);const all=[saw,ful,pin];all.forEach(q=>q.from(t0-.1,{y:'+=330'},.65,'soft'));
 H.frameOff(t0-.15,.4);H.to(t0-.1,{x:870,y:ty,s:.7,L:260,dev:.35,res:0,lvl:0,crk:0},.75,'io');
 const ta=at('b3','another');T2.from(ta-.15,{y:'-=700'},.5,'in').sfx(ta+.33,'thud',.7);
 const t1=ta+.35,tn=at('b3','no')-.1;saw.to(t0+.5,{rot:8},.55,'bounce').sfx(t0+.7,'tap',.5).to(t1,{rot:-7},.35,'out').to(t1+.35,{rot:6},.7,'sine').to(t1+1.05,{rot:-5},.7,'sine').to(t1+1.75,{rot:4},.7,'sine').to(t1+2.45,{rot:-3},Math.max(.3,tn-t1-2.45),'sine').to(tn+.02,{rot:0},1.0,settle);
 for(const q of[H,T2])q.ride={a:t0+.45,b:te-.2,beam:saw,x:PX,y:PY};
 const lm=at('b3','lamb')-.12,la=sheep({x:540,y:1000,s:.98,lamb:true,order:8});la.from(lm,{y:'+=420'},.6,'back').sfx(lm,'pop',.7);
 const tm=at('b3','months');H.to(at('b3','treated')-.1,{lvl:.8},1.0,'sine');T2.set(-1,{sal:1}).to(at('b3','treated')+.1,{lvl:.8},1.0,'sine');
 const cn=S.counter({x:540,y:684,size:128,suffix:' months',color:'yellow',order:26,from:3});cn.from(tm-.15,{y:'+=40',a:0},.3,'soft').set(tm+.4,{v:6}).set(tm+.9,{v:9}).to(tm+.4,{s:1.1},.01).to(tm+.41,{s:1},.3,'out').to(tm+.9,{s:1.16},.01).to(tm+.91,{s:1},.4,'out').sfx(tm-.1,'tick',.5).sfx(tm+.4,'tick',.5).sfx(tm+.9,'tick',.6);
 const c2=S.text('330 lamb teeth, lab',{x:540,y:776,size:42,weight:600,color:'cream',lift:4,order:26}).from(tm+.2,{a:0,y:'+=20'},.35,'out');
 const tg=(s,x,c,t)=>{const q=S.tag(s,{x,y:58,size:42,color:c,lift:10});saw.add(q);q.from(t,{s:.4,a:0},.35,'back');return q};tg('paste',330,'cream',at('b3','treated')-.05);tg('saline',-330,'sky',at('b3','difference')-.1);S.sfx(at('b3','difference')-.1,'pop',.5);
 S.sfx(tn+.1,'tap',.6);
 const e=te-.25;la.exit(e,{y:'+=430'},.4,'in');cn.exit(e,{a:0,y:'-=50'},.25);c2.exit(e,{a:0,y:'-=40'},.25);all.forEach(q=>q.exit(e+.12,{y:'+=330'},.4,'in'));T2.to(e,{x:-260,rot:-24},.45,'in')}

// ---------- b4: mature roots, four weeks ----------
{const t0=B.b4.t0,te=B.b5.t0;
 H.to(t0-.12,{x:290,y:stand(.93),s:.93,L:325,lvl:0},.8,'io');H.frameOn(t0+.25,.6);S.sfx(t0+.6,'thud',.5);
 // 27 lab studies as 27 sheets
 const ts=at('b4','meta-analysis')-.15,X0=626,r=rng(6),cards=[];for(let i=0;i<27;i++){const c=i%9,w=Math.floor(i/9),q=S.paper(G.rect(-17,-22,34,44),{x:X0+c*45,y:688+w*56,rot:(r()-.5)*8,order:24,color:'cream',lift:6,thick:2,res:1.3,paint:k=>{k.fillStyle='rgba(42,84,160,.55)';for(const[a,b]of[[-14,20],[-6,22],[1,18],[8,22],[15,14]])k.fillRect(-11,a,b,3.6)}});q.from(ts+i*.03,{x:1180,y:'+=160',rot:90},.45,'out');cards.push(q)}
 S.sfx(ts,'whoosh',.5);S.sfx(ts+.5,'flip',.5);
 const cl=S.text('27 lab studies',{x:X0+180,y:868,size:46,weight:700,color:'cream',lift:4,order:24}).from(at('b4','lab')-.1,{a:0,y:'+=20'},.35,'out');
 // walls thicken and the root end closes
 const tm=at('b4','mature')-.15,tf=at('b4','four')-.1;H.to(tm,{dev:1},.9,'io');S.sfx(tm,'slide',.5);
 const f0=t0+1.0;H.to(f0-.1,{flow:1,res:.9},.4).to(f0,{lvl:wk(2)},tm+.4-f0,'lin').to(tm+.4,{lvl:wk(4.02)},Math.max(.3,tf-tm-.35),'lin').to(tf+.35,{lvl:wk(6.6)},te-tf,'lin').to(f0+.4,{res:.4},te-f0-.5,'lin');
 H.to(tf,{bandR:4},.7,'out').to(tf+.05,{crk:1},.6,'out');S.sfx(tf+.05,'tear',.7);
 const n4=S.text('4+',{x:X0+180,y:1040,size:270,color:'yellow',order:26}).from(tf-.02,{s:.3,a:0},.45,'back'),nw=S.text('weeks',{x:X0+180,y:1196,size:96,color:'cream',order:26}).from(at('b4','weeks')-.1,{a:0,y:'+=30'},.35,'soft'),nm=S.text('mature roots',{x:X0+180,y:1272,size:46,weight:600,color:'cream',order:26,lift:4}).from(at('b4','on')-.15,{a:0},.3,'out');
 S.cam.to(tm,{s:1.05,x:0,y:6},1.6,'io').to(te-.3,{s:1,x:0,y:0},.7,'io');
 const e=te-.2;cards.forEach((q,i)=>q.exit(e+(i%9)*.012,{x:'+=560',rot:30},.35,'in'));cl.exit(e,{x:'+=500',a:0},.35);for(const q of[n4,nw,nm])q.exit(e,{x:'+=500',a:0},.35)}

// ---------- b5: from the lab to the patient, and a second suspect ----------
const GX=[-286,0,308,594],LS=.86,JD=.3,JL=260;
const T3=hourglass({x:0,y:0,s:1,frame:null,dev:JD-.05,L:JL,order:23}),T4=hourglass({x:0,y:0,s:1,frame:null,dev:JD-.05,L:JL,order:23});
const jaw=S.group({order:12});
{const ww=1000,cr=x=>{let m=1e9;for(const X of[-576,...GX,884])m=Math.min(m,Math.abs(x-X));return clamp(m/150)},r=rng(5),sp=[];for(let i=0;i<620;i++)sp.push([r()*2*ww-ww,-30-r()*760,5+r()*13,r()]);
 const bone=[],gum=[];for(let x=-ww;x<=ww;x+=14)bone.push([x,-26+34*Math.pow(cr(x),2)]);for(let x=-ww;x<=ww;x+=10)gum.push([x,50+92*Math.pow(cr(x),2.6)]);for(let x=ww;x>=-ww;x-=10)gum.push([x,-58+8*Math.sin(x/50)+10*cr(x)]);
 jaw.add(S.paper([[...bone,[ww,-820],[-ww,-820]]],{color:'bone',to:mix('bone','marrow',.3),lift:16,thick:4,res:1,paint:c=>{for(const[X,Y,q,k]of sp){c.fillStyle=k>.5?'rgba(176,132,74,.85)':'rgba(196,154,94,.75)';c.beginPath();c.ellipse(X,Y,q*(.8+k*.7),q*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.35)';c.beginPath();c.ellipse(X-q*.12,Y-q*.2,q*(.6+k*.5),q*.45,k*3,0,7);c.fill()}}}));
 GX.forEach((X,i)=>{const k=i===0||i===3?LS:1,o=G.offset(geo(Math.round((k<1?JD-.05:JD)*24)/24,JL).outer,10)[0].map(([a,b])=>[a*k+X,-b*k+(k<1?6:0)]).map(([a,b])=>[a,Math.min(b,-20)]);jaw.add(S.paper(G.ellipse(X,-(JL-4)*k+(k<1?6:0),94*k,36*k),{color:'pdl',lift:0,thick:0,rim:0,rough:1,shadow:0}),S.paper([o],{color:'pdl',lift:0,thick:0,rim:0,rough:.6,shadow:0}))});
 jaw.add(S.paper([gum],{color:'gum',to:mix('gum','pulp',.25),lift:12,thick:4,res:1.1}))}
const jawTo=(t,x,y,s,d,e,set)=>{const f=set?((n,p)=>n.set(t,p)):((n,p)=>n.to(t,p,d,e));f(jaw,{x,y,s});[T3,T2,T4].forEach((n,i)=>{const X=GX[[0,2,3][i]],k=i===1?1:LS;f(n,{x:x+X*s,y:y+(k<1?6*s:0),s:s*k,rot:180})})};
{const t0=B.b5.t0,te=B.b6.t0,tp=at('b5','patients')-.2;
 S.sfx(tp,'whoosh',.7);floor(t0-.1,1500,.7);
 const y1=948,s1=1.05,y2=1000,s2=.83,x2=540-154*s2;
 jaw.show(tp-.02);T3.show(tp-.02);T4.show(tp-.02);jawTo(tp-.03,540,y1-1000,s1,0,0,true);T2.set(tp-.03,{sal:0,lvl:0,dev:JD,L:JL});jawTo(tp,540,y1,s1,.85,'soft');
 H.frameOff(tp-.05,.4);H.to(tp-.05,{x:540,y:y1,s:s1,rot:180,dev:JD,L:JL,flow:0,res:0,crk:0,lvl:.8},.85,'io');
 // one light, then the other suspect
 const spot=trk(S.dyn((c,t,n)=>{const r=n.get('r',t),k=n.get('dark',t);if(k<.01)return;const g=c.createRadialGradient(0,0,r*.55,0,0,r*1.25);g.addColorStop(0,'rgba(7,9,20,0)');g.addColorStop(1,`rgba(7,9,20,${.76*k})`);c.fillStyle=g;c.fillRect(-1800,-1800,3600,3600)},{x:540,y:900,order:44}),{r:420,dark:0});
 const ta=at('b5',"there's")-.15,tb=at('b5','second')-.1,tr=at('b5','root')-.1,tz=at('b5','1992')-.25;
 spot.to(tp+.6,{dark:1,r:330},.6,'io').to(tb,{r:400,x:560},.6,'io').to(tz,{dark:0,r:900},.7,'io');
 const string=(m,x,y,t)=>S.dyn((c,q)=>{const p=E.out(clamp((q-t)/.35));if(p<=0)return;const a=m.get('x',q),b=m.get('y',q);c.globalAlpha=m.get('a',q);c.strokeStyle='#e6565b';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(lerp(a,x,.5*p),lerp(b,y,.5*p)+26*p,lerp(a,x,p),lerp(b,y,p));c.stroke();if(p>.9){c.fillStyle='#e6565b';c.beginPath();c.arc(x,y,13,0,7);c.fill();c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.arc(x-4,y-4,4,0,7);c.fill()}},{order:47});
 const m1=marker('1',{x:196,y:1010,s:1.15}),m2=marker('2',{x:884,y:1010,s:1.15});
 string(m1,522,880,ta+.15).hide(tz+.3);string(m2,622,850,tr-.05).hide(tz+.3);
 m1.from(ta,{y:'+=120',a:0,rot:-14},.45,'back').sfx(ta,'pop',.6).exit(tz,{a:0,y:'+=60'},.3);m2.from(tb,{y:'+=120',a:0,rot:14},.45,'back').sfx(tb,'pop',.6).exit(tz,{a:0,y:'+=60'},.3);
 H.to(tb,{grey:.75},.45).to(tr,{lit:1},.45,'out').to(tz,{grey:0},.5).to(tz+.2,{lit:0},.6);
 // the series: every incisor filled
 const s0=tz;jaw.to(s0,{x:x2,y:y2,s:s2},.9,'io');H.to(s0,{x:x2,y:y2,s:s2,lvl:0},.9,'io');jawToOthers(s0,x2,y2,s2,.9);
 function jawToOthers(t,x,y,s,d){[T3,T2,T4].forEach((n,i)=>{const X=GX[[0,2,3][i]],k=i===1?1:LS;n.to(t,{x:x+X*s,y:y+(k<1?6*s:0),s:s*k},d,'io')})}
 const tv=at('b5','every')-.05;[T3,H,T2,T4].forEach((n,i)=>n.to(Math.max(tv+i*.1,s0+.95),{lvl:.86},.75,'io'));S.sfx(tv,'slide',.7);
 [T3,H,T2,T4].forEach((n,i)=>n.to(at('b5','got')+i*.07,{y:'-=14'},.16,'out').to(at('b5','got')+.16+i*.07,{y:'+=14'},.3,'bounce'));
 // jaw leaves, two teeth stay
 const e=te-.3;jaw.to(e,{y:'-=900'},.55,'in');jaw.t1=e+.6;for(const n of[T3,T4]){n.to(e,{y:'-=900'},.55,'in');n.t1=e+.6}}

// ---------- b6: podiums, 4 px per percent, one baseline ----------
const FL=1268;
{const t0=B.b6.t0,te=B.b7.t0,xl=290,xr=770,w=330;floor(t0-.25,FL,.6);
 const sb=.8;H.to(t0-.25,{x:xl,rot:360,s:sb,y:FL-165*sb,dev:0,L:165},.8,'io').set(t0+.6,{rot:0});T2.to(t0-.2,{x:xr,rot:0,s:sb,y:FL-300*sb,dev:.72,L:300},.8,'io');S.sfx(t0+.4,'thud',.5);
 const pod=(x,v,c,lab,size,t)=>{const h=v*4,p=S.paper(G.rrect(-w/2,-h,w,h+6,10),{x,y:FL,px:0,py:0,order:20,color:c,to:mix(c,'night',.12),lift:16,thick:5,rough:.5,dir:'up',paint:q=>{q.fillStyle=PAL.night;q.textAlign='center';q.textBaseline='alphabetic';q.font=font(size,700);q.fillText(v+'%',0,-h+(h>200?size*.92:h/2+size*.36))}});p.from(t,{wipe:0},.75,'out').sfx(t,'slide',.7);
  const l=S.text(lab,{x,y:1301,size:42,color:'cream',order:47,lift:3});l.from(t0+.45,{a:0},.35,'out');return{p,l,h}};
 const ta=at('b6','77%')-.15,tb=at('b6','far')-.15,a=pod(xl,77,'red','least developed',132,ta),b=pod(xr,28,'yellow','most developed',100,tb);
 H.to(ta,{y:FL-165*.6-a.h,s:.6},.75,'out');T2.to(ta,{y:FL-300*.6,s:.6},.75,'out').to(tb,{y:'-='+b.h},.75,'out');
 H.to(at('b6','least')-.1,{lit:1},.3,'out').to(ta-.05,{lit:0},.4);T2.to(at('b6','most')-.1,{lit:1},.3,'out').to(tb,{lit:0},.5);
 const tf=at('b6','fractured')-.12;H.to(tf,{snap:1},.22,'out').to(tf+.2,{brk:1},.5,'back');S.sfx(tf,'snip',.8);
 const e=te-.15;for(const q of[a,b]){q.p.exit(e,{wipe:0},.5,'io');q.l.exit(e,{a:0},.2)}H.to(e,{y:'+='+a.h},.5,'io');T2.to(e,{y:'+='+b.h},.5,'io')}

// ---------- b7: chained suspects. Columns 20 px per month, one baseline ----------
{const t0=B.b7.t0,te=B.b8.t0,s=.82,t1=t0+.36;
 H.to(t1,{x:202,s,y:FL-165*s},.6,'io');T2.to(t1,{x:668,s,y:FL-235*s,L:235,dev:.42},.6,'io');
 const col=(x,v,t)=>{const h=v*20,w=176,p=S.paper(G.rrect(-w/2,-h,w,h+6,10),{x,y:FL,px:0,py:0,order:20,color:'#fdfaf1',to:'#ded8c8',lift:16,thick:5,rough:.6,dir:'up',paint:q=>{q.fillStyle=PAL.night;q.textAlign='center';q.textBaseline='alphabetic';q.font=font(80,700);q.fillText(v.toFixed(1),0,-h+82);q.font=font(38,600);q.fillText('months',0,-h+124)}});p.from(t,{wipe:0},.8,'out');return{p,h}};
 const tl=at('b7','dressed')-.1,a=col(418,14.6,tl),b=col(898,7.1,tl+.25);S.sfx(tl,'slide',.7);
 const la=S.text('fractured: 5 teeth',{x:305,y:1301,size:42,color:'cream',order:47,lift:3}).from(at('b7','fractured')-.12,{a:0},.3,'out'),lb=S.text('not fractured',{x:783,y:1301,size:42,color:'cream',order:47,lift:3}).from(at('b7','fractured')+.15,{a:0},.3,'out');
 const mt=S.text('mean dressing\ntime',{x:900,y:1062,size:40,weight:600,color:'cream',order:26,lift:4}).from(at('b7','longer')-.1,{a:0,y:'+=16'},.3,'out');
 const my=FL-165*s-325*s-64,m2=marker('2',{x:192,y:my,s:.98,order:40}),m1=marker('1',{x:418,y:FL-62,s:.98,order:40}),ts=at('b7','separate')-.15,tc=at('b7',"can't")-.15;
 const chain=S.dyn((c,t)=>{const p=E.out(clamp((t-tc-.2)/.4));if(p<=0)return;c.globalAlpha=Math.min(m1.get('a',t),m2.get('a',t));const x0=m2.get('x',t)+54,y0=m2.get('y',t)+12,x1=m1.get('x',t)-54,y1=m1.get('y',t)-10,D=Math.hypot(x1-x0,y1-y0),sag=Math.max(0,(430-D)*.34),n=13;for(let i=0;i<n*p;i++){const u=(i+.5)/n,X=lerp(x0,x1,u),Y=lerp(y0,y1,u)+4*sag*u*(1-u),v=(i+.6)/n,X2=lerp(x0,x1,v),Y2=lerp(y0,y1,v)+4*sag*v*(1-v),an=Math.atan2(Y2-Y,X2-X);c.save();c.translate(X,Y);c.rotate(an);for(const[o,k]of[[3,'rgba(5,8,20,.5)'],[0,i%2?'#c98a26':'#ffd766']]){c.strokeStyle=k;c.lineWidth=i%2?8:7;c.beginPath();c.ellipse(o*.6,o,20,i%2?4:11,0,0,7);c.stroke()}c.restore()}},{order:41});
 m2.from(tc-.05,{y:'-=300',a:0},.45,'bounce').sfx(tc+.2,'tap',.6);m1.from(tc+.05,{x:'+=260',a:0},.45,'soft');
 m1.to(ts,{x:'+=74',rot:9},.22,'out').to(ts+.3,{x:'-=74',rot:0},.55,settle).to(ts+.95,{x:'+=60',rot:7},.2,'out').to(ts+1.2,{x:'-=60',rot:0},.55,settle);m2.to(ts,{x:'-=34',rot:-10},.22,'out').to(ts+.3,{x:'+=34',rot:-4},.55,settle);S.sfx(ts+.18,'snip',.5);
 m1.to(tl,{y:FL-a.h-62},.8,'out');H.to(at('b7','immature')-.35,{lit:1},.4,'out');
 const e=te-.2;a.p.exit(e,{wipe:0},.4,'io');b.p.exit(e,{wipe:0},.4,'io');for(const q of[la,lb,mt])q.exit(e,{a:0},.2);m1.exit(e,{y:'-=300',a:0},.35,'in');m2.exit(e,{y:'-=300',a:0},.35,'in');chain.hide(e+.35)}

// ---------- b8: short dressings, two studies that lean apart, and an empty frame ----------
const G3=hourglass({x:540,y:stand(.65),s:.65,ghost:true,order:21});
{const t0=B.b8.t0,s=.65;floor(t0-.15,1316,.6);
 H.to(t0-.1,{x:290,s,y:stand(s),L:325,dev:.3,lit:0,snap:0,brk:0,crk:0},.7,'io').to(t0-.1,{lvl:wk(.15)},.5,'io').set(t0-.1,{bandR:0});T2.to(t0-.1,{x:790,s,y:stand(s),L:325,dev:.3},.7,'io').to(t0-.1,{lvl:wk(.15)},.5,'io');H.frameOn(t0+.15,.55);T2.frameOn(t0+.25,.55);S.sfx(t0+.55,'thud',.5);
 const ts=Math.max(at('b8','shorter')-.1,t0+.5),td=at('b8','disagree')-.15,tn=at('b8','no')-.12;
 for(const q of[H,T2])q.to(ts,{flow:1,res:.9},.35).to(ts+.1,{lvl:wk(2)},Math.max(.8,td-ts-.3),'lin').to(td-.1,{flow:0,res:0},.3).to(ts+.1,{band:2},Math.max(.8,td-ts-.3),'lin');
 H.to(td,{x:240,tip:-9},.5,'back').to(td+.12,{crk:1},.5,'out');T2.to(td,{x:838,tip:9},.5,'back');S.sfx(td+.1,'tear',.6);
 const ga=S.tag('weaker',{x:190,y:720,size:42,color:'orange',order:30}).from(td+.1,{s:.4,a:0},.4,'back').sway({rot:2,period:3}),gb=S.tag('no difference',{x:880,y:720,size:42,color:'cream',order:30}).from(td+.3,{s:.4,a:0},.4,'back').sway({rot:-2,period:3.3});S.sfx(td+.3,'pop',.5);
 H.to(tn-.05,{x:206,tip:-5},.5,'io');T2.to(tn-.05,{x:862,tip:5},.5,'io');
 G3.from(tn,{y:'-=900'},.65,'bounce').sfx(tn+.25,'thud',.6);const gc=S.tag('patients: ?',{x:540,y:720,size:42,color:'blue',order:30}).from(at('b8','patient')-.1,{s:.4,a:0},.4,'back');
 const e=B.b9.t0-.2;ga.exit(e,{a:0,y:'-=40'},.25);gb.exit(e,{a:0,y:'-=40'},.25);gc.exit(e,{a:0,y:'-=40'},.25);H.to(e,{x:-320},.5,'in');H.t1=e+.55;G3.exit(e+.03,{x:-320},.5,'in')}

// ---------- b9: lay the hourglass down inside four weeks ----------
{const t0=B.b9.t0,tw=at('b9','weeks')-.12,sA=.93,sB=1.12;
 T2.to(t0-.2,{x:430,s:sA,y:stand(sA),tip:0},.75,'io').to(t0+.35,{flow:1,res:.8},.3).to(t0+.35,{lvl:wk(2.6)},Math.max(.3,tw-t0-.25),'lin').to(t0+.2,{band:4},.7,'out');
 T2.to(tw,{tip:90},.95,'bounce').to(tw,{x:540-591*sB,s:sB,y:stand(sB)},.7,'io').to(tw+.1,{flow:0,res:0},.35);S.sfx(tw+.3,'thud',.9);
 T2.to(at('b9','months')-.15,{dim:1},.4);S.sfx(at('b9','months')-.1,'tick',.5);
 const g=S.tag('up to 1 month',{x:540,y:690,size:52,color:'gold',order:30,sub:'injured mature teeth, 2020 guideline'}).from(at('b9','months')-.12,{y:'-=60',a:0},.45,'back');
 T2.to(at('b9','thin')-.15,{dev:0,lit:1},.8,'io').sfx(at('b9','thin')-.1,'slide',.5);
 S.cam.to(at('b9','thin')-.2,{s:1.03,x:0,y:-4},2.4,'io')}
S.coverAt=B.b1.t1+.05;S.coverCam={s:1.0,x:0,y:0};
};
