// Can an apical lesion hurt the heart?  One gold thread is the evidence: tight = linked, slack = no clear link. It is never cut.
// Every picture is its own full-stage set of baked paper-relief sheets: art(box, draw) paints once, then only moves.
const M=require('../kit2/material.js');
module.exports=(S,T)=>{
const {K,G,D,E,PAL,Node,mix,lerp,clamp,measure,font,rng,noise1,createCanvas,TEX,roughen,trace}=T;
const A=S.at.bind(S),B=S.B,{sin,cos,PI,max,min,abs,round,floor,ceil}=Math,hyp=Math.hypot,LO=+(process.env.KIT_LO||1),C=v=>PAL[v]||v,GET=Node.prototype.get,DEG=PI/180;

// ================= tools =================
const ram=(cs,u)=>{const k=clamp(u)*(cs.length-1),i=min(cs.length-2,floor(k));return mix(cs[i],cs[i+1],k-i)};
const sv=s=>typeof s==='string'?G.svg(s):s,kk=c=>{const m=c.getTransform();return hyp(m.a,m.b)||1};
const sdo=s=>{let h=7;const p=s[0]||[];for(let i=0;i<p.length;i+=max(1,p.length>>3))h=(h*31+round(p[i][0]*3)+round(p[i][1]*7))|0;return abs(h)%9973+1};
const cur=p=>p.length>2?G.smooth(p,false)[0]:[...Array(13)].map((_,i)=>[lerp(p[0][0],p[1][0],i/12),lerp(p[0][1],p[1][1],i/12)]);
const loop=p=>G.smooth(p,true)[0];
const band=(p,w)=>{const n=p.length,a=[],b=[],W=typeof w==='function'?w:Array.isArray(w)?u=>lerp(w[0],w[1],u):()=>w;for(let i=0;i<n;i++){const q=p[max(0,i-1)],r=p[min(n-1,i+1)],d=hyp(r[0]-q[0],r[1]-q[1])||1,nx=-(r[1]-q[1])/d,ny=(r[0]-q[0])/d,h=W(i/(n-1))/2;a.push([p[i][0]+nx*h,p[i][1]+ny*h]);b.unshift([p[i][0]-nx*h,p[i][1]-ny*h])}return[[...a,...b]]};
const shade=(c,f,k,a=.55)=>{c.shadowColor=`rgba(3,8,28,${a})`;c.shadowBlur=f*1.6*k;c.shadowOffsetX=f*.5*k;c.shadowOffsetY=f*.85*k};
// one lit sheet: soft shadow, a visible cut edge below right, a rim of light above left, both tinted from its own colour
const cu=(c,shape,o={})=>{const s0=sv(shape),s=roughen(s0,o.rough??.8,o.seed||sdo(s0)),b=G.bbox(s);if(!(b.w>0&&b.h>0))return;const v=C(o.color||'cream'),th=o.th??2,f=o.lift??6,k=kk(c);c.save();c.globalAlpha*=o.a??1;
 if(th>0||f>0){c.fillStyle=mix(v,o.edgeTo||'ink',o.edge??.5);c.save();if(f>0)shade(c,f,k,o.sh??.55);c.translate(th*.45,th);trace(c,s);c.fill('evenodd');c.restore();for(let i=th-1;i>0;i--){c.save();c.translate(i*.45,i);trace(c,s);c.fill('evenodd');c.restore()}}
 if(o.to){const g=c.createLinearGradient(b.x+b.w*.1,b.y,b.x+b.w*.35,b.y+b.h);g.addColorStop(0,v);g.addColorStop(1,C(o.to));c.fillStyle=g}else c.fillStyle=v;trace(c,s);c.fill('evenodd');c.clip('evenodd');if(o.paint){c.save();o.paint(c);c.restore()}
 const e=(o.rim??1)*min(2.1,.45+min(b.w,b.h)*.04);if(e>0){c.lineJoin='round';c.lineWidth=e*2;for(const[q,z,al]of[[1,mix(v,o.hi||'#fff0cf',.5),.8],[-1,mix(v,'ink',.5),.5]]){c.save();c.translate(q*e*.6,q*e*.8);trace(c,s);c.globalAlpha*=al;c.strokeStyle=z;c.stroke();c.restore()}}c.restore()};
const ho=(c,shape,o={})=>M.hole(c,sv(shape),{rough:.7,...o});
const ln=(c,l,color,w,a=1,o={})=>M.lines(c,l,{color,w,a,...o});
const gr=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,v])=>g.addColorStop(o,v[0]==='r'?v:C(v)));return g};
const rad=(c,x,y,r,rgb,a,ry=r)=>{c.save();c.translate(x,y);c.scale(1,ry/r);const g=c.createRadialGradient(0,0,0,0,0,r);for(const[o,k]of[[0,1],[.35,.55],[.7,.16],[1,0]])g.addColorStop(o,`rgba(${rgb},${a*k})`);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()};
const screen=(c,f)=>{c.save();c.globalCompositeOperation='screen';f();c.restore()};
const fuzz=(c,a=.5)=>{c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.globalAlpha=a;c.fillStyle=c.createPattern(TEX,'repeat');c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore()};
// free-form baked sprite: silhouette and shadow come from what draw(c) painted. res = pixels per unit, blur = out of focus
const art=(box,draw,o={})=>{const[x0,y0,x1,y1]=box,n=S.paper(G.rect(x0,y0,x1-x0,y1-y0),{px:0,py:0,lift:12,...o});
 const make=()=>{const res=(o.res||1)*LO,pd=o.pad??8,cw=ceil((x1-x0+pd*2)*res),ch=ceil((y1-y0+pd*2)*res);let f=createCanvas(cw,ch);const c=f.getContext('2d');c.scale(res,res);c.translate(pd-x0,pd-y0);c.lineCap=c.lineJoin='round';draw(c);
  if(o.blur){const g=createCanvas(cw,ch),q=g.getContext('2d');q.filter=`blur(${o.blur*res}px)`;q.drawImage(f,0,0);f=g}
  const sh=[];if(o.shadow!==0){const k=.25/res;for(const b of[5,14,34]){const p=ceil(b*.75),t=createCanvas(ceil(cw*k)+p*2,ceil(ch*k)+p*2),q=t.getContext('2d');q.filter=`blur(${b*.25}px)`;q.drawImage(f,p,p,cw*k,ch*k);q.filter='none';q.globalCompositeOperation='source-in';q.fillStyle='#030920';q.fillRect(0,0,t.width,t.height);sh.push({c:t,p:p*4,w:t.width*4,h:t.height*4})}}
  return{face:f,sh,x:x0-pd,y:y0-pd,w:cw/res,h:ch/res,b:{x:x0,y:y0,w:x1-x0,h:y1-y0}}};
 n.bake=()=>n.sp||(n.sp=make());return n};
// a sheet kept off the stage, to be painted by a dyn
const spare=n=>{S.nodes=S.nodes.filter(q=>q!==n);return n};
const same=(n,m)=>{n.bake=()=>m.bake();return n};
// a full-stage sheet: hides what is behind it
const SB=[-140,500,1220,1470],back=(draw,o={})=>art(SB,draw,{lift:0,shadow:0,...o}),FULLS=G.rect(SB[0]-20,SB[1]-20,SB[2]-SB[0]+40,SB[3]-SB[1]+40);
// Voronoi cells of a jittered grid, corners rounded: trabecular bone, lace, crackle
const cells=(x0,y0,w,h,g,seed,{jit=.86,strut=12,ax=1,keep,round:rn=2}={})=>{const r=rng(seed),nx=ceil(w/g)+1,ny=ceil(h/(g*ax))+1,P=[],out=[];for(let j=-1;j<=ny;j++)for(let i=-1;i<=nx;i++)P.push([x0+(i+.5+(r()-.5)*jit+(j&1?.3:0))*g,y0+(j+.5+(r()-.5)*jit)*g*ax]);
 for(const p of P){const kp=keep?keep(p[0],p[1]):1;if(!kp)continue;let q=[[p[0]-2*g,p[1]-2*g],[p[0]+2*g,p[1]-2*g],[p[0]+2*g,p[1]+2*g],[p[0]-2*g,p[1]+2*g]];const st=strut*(.7+r()*.7)+(kp===true?0:(1-kp)*g*.7);for(const o of P){const dx=o[0]-p[0],dy=o[1]-p[1],d=hyp(dx,dy);if(!d||d>3.2*g)continue;const ux=dx/d,uy=dy/d,lim=d/2-st/2,f=v=>(v[0]-p[0])*ux+(v[1]-p[1])*uy-lim,n=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],fa=f(a),fb=f(b);if(fa<=0)n.push(a);if(fa*fb<0){const t=fa/(fa-fb);n.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}q=n;if(q.length<3)break}
  if(q.length<3)continue;for(let k=0;k<rn;k++)q=q.flatMap((a,i)=>{const b=q[(i+1)%q.length];return[[lerp(a[0],b[0],.24),lerp(a[1],b[1],.24)],[lerp(a[0],b[0],.76),lerp(a[1],b[1],.76)]]});const bx=G.bbox([q]);if(bx.w>g*.16&&bx.h>g*.16)out.push(q)}return out};
// contour relief: nested sheets that close, and grow rounder, on a point of light, like a map of a hill. f=[x,y,rx,ry]
const relief=(c,out,f,n,cs,{lift=6,to=.9,rough=.9,pw=1.05,th=2,lift0,rnd=1.5,rim=1}={})=>{const[x0,y0,rx=0,ry=rx]=f;for(let i=0;i<n;i++){const t=(i/(n-1))**pw*to,q=out.map(([x,y])=>{const dx=(x-x0)/(rx||1),dy=(y-y0)/(ry||1),d=hyp(dx,dy)||1,k=t**rnd,ex=rx?x0+dx/d*rx:x0,ey=rx?y0+dy/d*ry:y0;return[lerp(x,lerp(x0,ex,k),t),lerp(y,lerp(y0,ey,k),t)]});cu(c,[q],{color:ram(cs,i/(n-1)),lift:i?lift:(lift0??lift),rough,th,rim})}};
// round vessel: four strips, each narrower and nearer the light
const tube=(c,pts,w,cs,o={})=>{const p=o.raw?pts:cur(pts),n=o.n||4,W=typeof w==='function'?w:Array.isArray(w)?u=>lerp(w[0],w[1],u):()=>w,m=W(.5);for(let i=0;i<n;i++){const k=1-i*(.78/n),d=m*.075*i;cu(c,band(p.map(([x,y])=>[x-d*.62,y-d*.78]),u=>W(u)*k),{color:ram(cs,i/(n-1)),lift:i?m*.045:(o.lift??9),th:i?(m>24?1:0):(m>14?2.4:1.2),rim:o.rim??(m>24?.8:0),rough:min(.5,m*.02)})}};
const lumen=(c,x,y,rx,ry,rot,cs)=>{const e=k=>G.tf(G.ellipse(0,0,rx*k,ry*k),{x,y,rot});cu(c,e(1),{color:cs[2],lift:3});cu(c,e(.82),{color:mix(cs[3]||cs[2],'white',.4),lift:1.5,th:0});ho(c,e(.6),{color:mix(cs[0],'ink',.5),depth:6})};
const grp=(p,o={})=>{const g=S.group({z:0,...o});if(p)p.add(g);return g};
// one picture: a group about the stage centre. plane(dx,dy) = a layer that drifts by dx,dy while the picture is up
const shot=(order,t0,t1)=>{const g=S.group({order,z:0,px:540,py:980,t0,t1});g.plane=(dx=0,dy=0)=>{const p=grp(g);if(dx||dy)p.set(-1e8,{x:-dx/2,y:-dy/2}).to(t0,{x:dx/2,y:dy/2},t1-t0,'lin');return p};return g};
// everything between maskIn and maskOut is cut to a path
const maskIn=(g,path)=>{const n=S.dyn((c,t)=>{c.restore();c.save();c.setTransform(...n._scr);path(c,t);c.clip();c.save()},{});g.add(n);return n},maskOut=g=>{const n=S.dyn(c=>{c.restore();c.restore();c.save()},{});g.add(n);return n};
// scene matrix of a node, so threads stay tied to moving things
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const mat=(n,t,top)=>{let x=n.get('x',t),y=n.get('y',t),r=n.get('rot',t);const w=n.sw,s=n.get('s',t);if(w){const q=(t/w.period+w.phase)*2*PI;r+=w.rot*sin(q);x+=w.x*sin(q);y+=w.y*cos(q)}const a=cos(r*DEG),d=sin(r*DEG),sx=n.get('sx',t)*s,sy=n.get('sy',t)*s,L=mul([1,0,0,1,x+n.px,y+n.py],mul([a*sx,d*sx,-d*sy,a*sy,0,0],[1,0,0,1,-n.px,-n.py]));return n.parent&&n.parent!==top?mul(mat(n.parent,t,top),L):L};
const on=(n,x,y,top)=>t=>{const m=mat(n,t,top);return[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]};

// ================= the thread =================
// twisted gold cord along a list of points
const cord=(c,p,w,{sh=1,cs=['#6b4212','#c2821f','#f0b73a','#ffe08c']}={})=>{const n=p.length;if(n<2)return;const a0=c.globalAlpha,path=(dx,dy)=>{c.beginPath();for(let i=0;i<n;i++)i?c.lineTo(p[i][0]+dx,p[i][1]+dy):c.moveTo(p[i][0]+dx,p[i][1]+dy);c.stroke()};c.save();c.lineCap=c.lineJoin='round';
 if(sh)for(const[q,al]of[[2.7,.08],[1.9,.12],[1.25,.2]]){c.globalAlpha=a0*al*sh;c.lineWidth=w*q;c.strokeStyle='#030920';path(w*.5,w*1.15)}
 c.globalAlpha=a0;c.lineWidth=w+2.2;c.strokeStyle=cs[0];path(.5,1.3);c.lineWidth=w;c.strokeStyle=cs[1];path(0,0);
 let acc=0;const st=w*.56;for(let i=1;i<n;i++){const[x0,y0]=p[i-1],[x1,y1]=p[i],L=hyp(x1-x0,y1-y0);if(L<1e-6)continue;const an=Math.atan2(y1-y0,x1-x0);let d=st-acc;while(d<=L){const X=lerp(x0,x1,d/L),Y=lerp(y0,y1,d/L);c.save();c.translate(X,Y);c.rotate(an-.72);c.fillStyle=cs[0];c.beginPath();c.ellipse(w*.03,w*.07,w*.66,w*.27,0,0,7);c.fill();c.fillStyle=cs[2];c.beginPath();c.ellipse(0,0,w*.63,w*.215,0,0,7);c.fill();c.fillStyle=cs[3];c.beginPath();c.ellipse(-w*.03,-w*.07,w*.42,w*.075,0,0,7);c.fill();c.restore();d+=st}acc=L-(d-st)}
 c.globalAlpha=a0*.32;c.lineWidth=w*.3;c.strokeStyle='#3a1f06';path(w*.1,w*.36);c.globalAlpha=a0*.34;c.lineWidth=w*.22;c.strokeStyle='#fffbe2';path(-w*.08,-w*.3);c.restore()};
const cordOn=(c,pts,w,o)=>cord(c,cur(pts),w,o);
// live thread from a(t) to b(t). props: sag px, grow 0-1, wob px (hum), pk 0-1 and pa px (a pulse that runs along it)
const thread=(par,a,b,o={})=>{const w=o.w||15,n=S.dyn((c,t)=>{const g=clamp(n.get('grow',t));if(g<.012)return;const f=n.path(t),q=f.slice(0,max(2,ceil(f.length*g)));cord(c,q,w,o)},{});
 n.path=t=>{const P=a(t),Q=b(t),sg=n.get('sag',t),sw=abs(sg)>14?4*sin(t*1.7+(o.seed||0)):0,wob=n.get('wob',t),pa=n.get('pa',t),pk=n.get('pk',t),L=hyp(Q[0]-P[0],Q[1]-P[1])+abs(sg)*1.4,N=round(clamp(L/9,14,150)),dx=(Q[0]-P[0])/(L||1),dy=(Q[1]-P[1])/(L||1),r=[];for(let i=0;i<=N;i++){const u=i/N,e=sin(PI*u),d=wob*e*sin(t*34+u*7)+(pa?pa*min(1,u*9,(1-u)*9)*Math.exp(-(((u-pk)/.085)**2))*cos((u-pk)*24):0),s=(sg+sw)*4*u*(1-u);r.push([lerp(P[0],Q[0],u)-dy*d+sw*.6*e,lerp(P[1],Q[1],u)+s+dx*d])}return r};
 n.at=(u,t)=>{const p=n.path(t),i=clamp(u)*(p.length-1),k=min(p.length-2,floor(i));return[lerp(p[k][0],p[k+1][0],i-k),lerp(p[k][1],p[k+1][1],i-k)]};
 n.set(-1e8,{sag:o.sag||0,grow:o.grow??1,wob:0,pk:-1,pa:0});if(par)par.add(n);return n};

// ================= the heart =================
// anterior view, the apex to the viewer's right (patient's left). local box about -270..270 x -350..305, apex at AP
const AP=[128,292];
const HB={rv:[[-22,-138],[14,-164],[46,-172],[80,-160],[82,-112],[68,-50],[70,26],[84,104],[102,178],[114,236],[100,262],[62,250],[8,224],[-50,192],[-102,154],[-130,112],[-142,58],[-136,-2],[-114,-62],[-74,-110]],
 lv:[[56,-120],[104,-138],[158,-120],[204,-80],[234,-20],[242,52],[232,124],[210,190],[180,248],[152,284],[126,296],[102,284],[78,250],[60,180],[50,90],[48,0],[50,-70]],
 ra:[[-98,-178],[-148,-172],[-190,-136],[-212,-76],[-218,-6],[-208,62],[-184,114],[-148,138],[-118,122],[-104,64],[-92,-10],[-78,-76],[-72,-138]]};
const LADp=[[84,-132],[66,-72],[70,4],[84,82],[104,158],[126,240]],RCAp=[[-26,-142],[-78,-106],[-116,-48],[-134,18],[-134,82],[-112,140]];
const RED=['#8e1322','#ee3f3c','#ffb09a'],BLU=['#122a60','#3a74cc','#9cc6f6'];
const heartArt=({fat=true,draw,box,o={}}={})=>art(box||[-284,-360,286,322],c=>{
 const R1=['#3f0615','#600b1f','#86122b','#ab1c35','#ca2e40','#de4549','#f0655a'],R2=['#2f0511','#4c0919','#6e1026','#911a32','#af2a3f','#c93e49','#de5a54'],AO=['#7a1020','#bf2a2a','#e4503f','#ff8a68'],PU=['#142c62','#2552a4','#3f7cd4','#8fc0f6'],VE=['#102350','#1e448e','#3568bc','#78aaea'];
 // far vessels
 tube(c,[[-120,-200],[-190,-212],[-256,-230]],[46,36],PU);lumen(c,-258,-230,9,18,-14,PU);tube(c,[[-150,-196],[-206,-174],[-254,-166]],[28,21],PU);lumen(c,-255,-166,6,10.5,-8,PU);
 tube(c,[[-150,-120],[-210,-116],[-262,-104]],[34,28],AO);lumen(c,-262,-104,7,14,-10,AO);tube(c,[[-160,-60],[-216,-48],[-262,-38]],[30,24],AO);lumen(c,-262,-38,6,12,-10,AO);
 tube(c,[[160,-130],[216,-150],[266,-152]],[36,29],AO);lumen(c,267,-152,7,14.5,2,AO);tube(c,[[180,-88],[230,-96],[272,-90]],[30,25],AO);lumen(c,272,-90,6,12.5,8,AO);
 tube(c,[[-134,100],[-140,170],[-134,236]],[64,58],VE);lumen(c,-134,237,29,10,3,VE);
 // superior vena cava with its two roots
 tube(c,[[-116,-262],[-66,-304],[-14,-330]],[36,29],VE);tube(c,[[-136,-344],[-130,-250],[-124,-140]],[60,72],VE);lumen(c,-137,-345,30,9.5,0,VE);
 // aorta: three branches, then the arch
 for(const[p,w]of[[[[-10,-250],[-24,-300],[-36,-342]],[38,32]],[[[34,-280],[36,-318],[38,-352]],[28,25]],[[[76,-268],[94,-306],[112,-340]],[30,26]]])tube(c,p,w,AO);
 lumen(c,-37,-343,16.5,6,-15,AO);lumen(c,38,-353,13,5,0,AO);lumen(c,113,-341,13.5,5.5,24,AO);
 tube(c,[[-14,-84],[-38,-160],[-34,-228],[4,-272],[60,-274],[104,-240],[126,-186]],u=>94-18*u,AO,{n:6});
 // pulmonary trunk crosses in front and leaves to the patient's left lung
 tube(c,[[30,-130],[44,-164],[86,-206],[150,-224],[208,-216],[256,-198]],u=>112-52*u,PU,{n:6});lumen(c,257,-197,12,29,-14,PU);
 // auricles: crinkled ears
 const ear=(cx,cy,rx,ry,rot,n,k,sd)=>{const r=rng(sd);return G.smooth([...Array(n)].map((_,i)=>{const a=i/n*2*PI,q=1+(i&1?k:-k)*(.6+.6*r()),x=cos(a)*rx*q,y=sin(a)*ry*q,s=sin(rot*DEG),d=cos(rot*DEG);return[cx+x*d-y*s,cy+x*s+y*d]}),true)[0]};
 relief(c,ear(172,-128,64,40,16,24,.06,4),[156,-142,16,7],5,R1.slice(1),{lift:5});
 relief(c,loop(HB.ra),[-172,-74,11,25],8,R2,{lift:6,lift0:10});
 for(let i=0;i<8;i++)ln(c,[[[-208+i*3,-60+i*18],[-168+i*2,-70+i*19],[-120+i*1.5,-50+i*15]]],i%2?'#ffa08c':'#24040c',i%2?1.2:2,i%2?.3:.34,{taper:true});
 relief(c,ear(-66,-140,62,36,-26,22,.07,9),[-80,-152,15,6],5,R1.slice(1),{lift:5});
 // ventricles: contour sheets climbing to the light
 relief(c,loop(HB.lv),[134,-48,15,34],9,R2,{lift:6,lift0:11,pw:1.08});
 relief(c,loop(HB.rv),[-36,-32,21,28],10,R1,{lift:7,lift0:13,pw:1.06});
 // muscle fibres sweep down into the vortex of the apex
 c.save();trace(c,[loop(HB.rv)]);c.clip();for(let i=0;i<19;i++){const u=i/18,a=[[-156+u*70,-10+u*-80],[-74+u*80,60+u*-30],[26+u*48,140+u*-10],[108,262]];ln(c,[a],i%2?'#ffc0a6':'#2c050e',i%2?1.3:2.2,i%2?.2:.24,{taper:true})}c.restore();
 c.save();trace(c,[loop(HB.lv)]);c.clip();for(let i=0;i<13;i++){const u=i/12,a=[[80+u*130,-120+u*50],[96+u*138,10+u*20],[112+u*90,140+u*10],[130,280]];ln(c,[a],i%2?'#ffae9a':'#22040b',i%2?1.2:2,i%2?.18:.26,{taper:true})}c.restore();
 const vein=(p,w,cs)=>tube(c,p,w,cs,{n:3,lift:4});
 vein([[100,-122],[90,-66],[94,8],[108,84],[126,154],[142,222]],[10,4],BLU);vein([[114,34],[156,66],[194,112]],[7,2.6],BLU);vein([[-116,54],[-64,76],[-10,122],[34,182]],[7,2.6],BLU);vein([[232,-6],[204,20],[190,62]],[6,2.4],BLU);
 // epicardial fat packs the grooves
 if(fat){const lobes=(p,w,sd)=>{const q=cur(p),r=rng(sd),a=[];for(let i=1;i<q.length-1;i+=2){const e=w*(.36+r()*.26)*(1-.42*i/q.length);a.push([q[i][0]+(r()-.5)*w*.62,q[i][1]+(r()-.5)*w*.5,e])}cu(c,band(q,u=>w*(.96-.5*u)),{color:'#a86a22',lift:6,rough:2.4});a.sort((m,n)=>m[1]-n[1]);for(const[x,y,e]of a)cu(c,G.blob(x,y,e,e*.82,{seed:round(x+y+400),amp:.16}),{color:'#e2a94c',to:'#c98a30',lift:3,th:1.2,rim:0,paint:g=>{g.fillStyle='#ffdf95';g.globalAlpha=.85;trace(g,G.blob(x-e*.2,y-e*.24,e*.6,e*.44,{seed:round(x+y+500),amp:.2}));g.fill()}})};
  lobes(RCAp,38,3);lobes([[88,-140],[136,-120],[186,-88],[226,-34]],30,5);lobes(LADp,24,8)}
 // coronary arteries
 const twig=(p,w)=>tube(c,p,w,RED,{n:3,lift:4.5});
 for(const[p,w]of[[[[66,-36],[112,-8],[156,34],[190,94],[202,146]],[13,4]],[[[78,64],[120,94],[158,142],[174,198]],[11,3.6]],[[[98,140],[130,170],[150,216]],[8,3]],[[[126,4],[170,-2],[212,26]],[6.5,2.4]],[[[69,16],[36,38],[0,78]],[8,2.6]],[[[86,94],[52,122],[20,164]],[7.5,2.4]],[[[70,-56],[40,-44],[14,-14]],[6,2.2]]])twig(p,w);
 twig(LADp,[19,6.5]);
 for(const[p,w]of[[[[-134,78],[-84,106],[-26,154],[40,214]],[12,3.8]],[[[-128,-10],[-80,6],[-34,46]],[8,2.6]],[[[-78,-106],[-34,-80],[8,-38]],[7.5,2.4]],[[[-66,120],[-46,156],[-28,196]],[6,2]]])twig(p,w);twig(RCAp,[18,9]);
 // gloss, cut as thin slivers
 for(const[p,w,a,v]of[[[[-122,-34],[-130,20],[-124,72]],7,.55,'#ff9a86'],[[[-40,-118],[0,-144],[40,-154]],7,.5,'#ffb09a'],[[[-198,-92],[-206,-40],[-202,14]],7,.5,'#f08a7e'],[[[-68,-160],[-70,-208],[-52,-248]],8,.8,'#ffd2b8'],[[[52,-148],[92,-190],[146,-214]],10,.8,'#d3e8ff'],[[[-154,-324],[-151,-250],[-146,-186]],7,.8,'#cfe4ff'],[[[146,-120],[186,-88],[214,-42]],6,.4,'#ff9a86']])cu(c,band(cur(p),u=>w*sin(PI*clamp(u*.94+.03))),{color:v,a,lift:0,th:0,rim:0});
 if(draw)draw(c);fuzz(c,.5)},{res:1.6,...o});

S.world('house');S.opts.frame=false;S.opts.glowAt=[760,900];

// ================= tooth, bone, lesion, knots =================
const MO=G.svg(D.lowerMolar)[0],place=(p,x,y,s=1,rot=0)=>{const q=rot*DEG,a=cos(q)*s,b=sin(q)*s;return p.map(([u,v])=>[x+u*a-v*b,y+u*b+v*a])},grow=(p,d)=>G.offset([p],d)[0],MOd=G.svg(D.lowerMolar)[0].filter((_,i)=>i%3===0);
const inside=(p,x,y)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k},distTo=(p,x,y)=>{let m=1e9;for(const q of p){const d=(q[0]-x)**2+(q[1]-y)**2;if(d<m)m=d}return Math.sqrt(m)};
// a slab of jaw cut open: cortical plate, trabecular lattice over marrow, lamina dura and ligament round each socket, eaten-out beds for lesions
const boneSlab=(c,out,teeth,{pitch=62,seed=5,beds=[],rim=30,open=.8,cs=['#f3dcae','#c08f50'],deep='#5b2a1c',solid=()=>false,dark=0}={})=>{const roots=teeth.map(q=>place(MO,q.x,q.y,q.s,q.rot||0)),rs=roots.map(p=>p.filter((_,i)=>i%2===0)),od=out.filter((_,i)=>i%2===0);
 cu(c,[out],{color:mix(cs[0],'#8a5a2a',.35),to:mix(cs[1],'#6b3f1c',.4),lift:22,th:10,rough:1.4});cu(c,[grow(out,-9)],{color:mix(cs[0],'#a8743a',.2),to:cs[1],lift:7,th:3,rough:1.2});
 cu(c,[grow(out,-19)],{color:cs[0],to:mix(cs[1],'#e0b878',.3),lift:6,th:3,rough:1.1,paint:g=>{const b=G.bbox([out]),kp=([x,y])=>{if(solid(x,y))return false;if(distTo(od,x,y)<rim+pitch*.35)return false;for(let i=0;i<rs.length;i++){if(inside(roots[i],x,y)||distTo(rs[i],x,y)<30*teeth[i].s+pitch*.3)return false}for(const q of beds)if(hyp(q.x-x,q.y-y)<q.r+pitch*.5)return false;return true};
  M.trabecle(g,[grow(out,-19)],{seed,pitch,open,keep:kp,mid:'#a8713c',mid2:'#86512a',deep,strut:.25})}});
 const r=rng(seed+3);for(let i=0;i<150;i++){const b=G.bbox([out]),x=b.x+r()*b.w,y=b.y+r()*b.h;if(!inside(out,x,y))continue;c.fillStyle=`rgba(110,62,24,${.18+r()*.2})`;c.beginPath();c.ellipse(x,y,1.2+r()*1.6,.9+r(),r()*3,0,7);c.fill()}
 teeth.forEach((q,i)=>{const s=q.s,R=roots[i],cr=q.y+(q.crest??26)*s,low=p=>p.map(([x,y])=>[x,max(y,cr+2)]);
  cu(c,[low(grow(R,27*s))],{color:'#d2a565',to:'#b07d41',lift:6*s,th:3,rough:.9});cu(c,[low(grow(R,20*s))],{color:'#fff0cd',to:'#e6c78f',lift:5*s,th:2.5,rough:.6});ho(c,[low(grow(R,10.5*s))],{color:'#7d3428',to:'#4a1c17',depth:9*s,rough:.3});
  const o=grow(R,1),e=grow(R,11.5*s),L=[];for(let k=0;k<min(o.length,e.length);k+=1){if(o[k][1]<cr+4)continue;const j=(k+2)%e.length;L.push([o[k],e[j]])}ln(c,L,'#f0a68c',2.1*s,.85);ln(c,L.filter((_,k)=>k%3===0),'#ffe0c8',1.4*s,.8)});
 for(const q of beds){c.save();c.globalCompositeOperation='source-atop';const hg=c.createRadialGradient(q.x,q.y,q.r*.9,q.x,q.y,q.r*2.6);hg.addColorStop(0,'rgba(178,30,24,.72)');hg.addColorStop(.4,'rgba(196,60,30,.34)');hg.addColorStop(1,'rgba(200,80,40,0)');c.fillStyle=hg;c.fillRect(q.x-q.r*3,q.y-q.r*3,q.r*6,q.r*6);c.restore();const sp=(k,sd)=>lob(q.r*k,.05,17,sd,q.x,q.y);ho(c,[sp(1.13,4)],{color:'#8a5228',to:'#5d2f18',depth:12});ho(c,[sp(1.04,8)],{color:'#5a1f1a',to:'#2c0c10',depth:14})}
 if(dark){c.fillStyle=`rgba(10,14,40,${dark})`;c.fillRect(-200,400,1500,1200)}};
// pulp and gum on the crest between two x positions
const gumBand=(c,p,{cs=['#f2a9a6','#c65f6d'],seed=3}={})=>{cu(c,[p],{color:cs[0],to:cs[1],lift:12,th:5,rough:.8,paint:g=>{const b=G.bbox([p]),r=rng(seed);const g2=g.createLinearGradient(0,b.y,0,b.y+b.h);g2.addColorStop(0,'rgba(255,214,206,.5)');g2.addColorStop(.4,'rgba(255,190,186,0)');g2.addColorStop(1,'rgba(110,16,44,.45)');g.fillStyle=g2;g.fillRect(b.x,b.y,b.w,b.h);for(let i=0;i<b.w*b.h/170;i++){const x=b.x+r()*b.w,y=b.y+b.h*(.1+r()*.62),q=1+r()*1.1;g.fillStyle='rgba(130,30,54,.26)';g.beginPath();g.arc(x+.5,y+.7,q,0,7);g.fill();g.fillStyle='rgba(255,220,214,.26)';g.beginPath();g.arc(x-.4,y-.5,q*.6,0,7);g.fill()}
  M.vessels(g,{from:[b.x+b.w*.6,b.y+b.h],dir:-70,len:b.h*1.1,w:3.4,color:'#b23450',seed:seed+4,depth:3,lift:0,a:.5});M.vessels(g,{from:[b.x+b.w*.25,b.y+b.h],dir:-100,len:b.h*1.1,w:3,color:'#b23450',seed:seed+8,depth:3,lift:0,a:.45})}})};
// the lesion: lobed sheets of granulation tissue, hotter towards the core, fed by vessels
const lob=(r,k,n,sd,cx=0,cy=0)=>{const q=rng(sd),ph=q()*6,z=[...Array(n)].map(()=>1+(q()-.5)*2*k);return G.smooth(z.map((v,i)=>{const a=i/n*2*PI,R=r*(v+.05*sin(2*a+ph)+.035*sin(3*a+ph*2));return[cx+cos(a)*R*1.04,cy+sin(a)*R*.97]}),true)[0]};
const HOTC=['#48091a','#7c1022','#b51f2a','#e23a32','#fb6238','#ff9a4a','#ffd27a'];
const lesionArt=(r=80,{n=7,seed=4,o={}}={})=>art([-r*1.3,-r*1.3,r*1.3,r*1.3],c=>{const k=r/80,cx=-r*.1,cy=-r*.1;for(let i=0;i<n;i++){const t=i/(n-1),R=r*(1-.84*t**.92),q=lob(R,.055+.03*t,13-i,seed+i*3,cx*t,cy*t);cu(c,[q],{color:ram(HOTC,t),lift:(i?5:9)*k,th:2.6*k,rough:.9,rim:1.1*k});
  if(i<5){c.save();trace(c,[q]);c.clip();const e=rng(seed+i*9),m=i<2?11:7;for(let j=0;j<m;j++){const a=(j+e()*.6)/m*2*PI;M.vessels(c,{from:[cx*t+cos(a)*R*1.02,cy*t+sin(a)*R],dir:a/DEG+180+(e()-.5)*70,len:R*.5,w:5*k*(1-.12*i),color:i%2?'#ffb08a':'#4a0714',seed:seed+i*20+j,depth:3,lift:1.6*k,a:.7})}c.restore()}}
 const e=rng(seed+77);for(let i=0;i<34;i++){const a=e()*2*PI,z=r*(.34+.56*Math.sqrt(e())),q=(1.5+e()*2.2)*k;cu(c,G.ellipse(cos(a)*z,sin(a)*z,q),{color:e()>.35?'#ffd9b8':'#9a5fc4',lift:1.5*k,th:0,rim:.5,rough:0})}
 fuzz(c,.35)},{res:1.7,...o});
// caries eaten into a crown: brown terraces going down
const cariesArt=(r=50,{seed=6,o={}}={})=>art([-r*1.25,-r*1.25,r*1.25,r*1.25],c=>{const cs=['#c9974f','#9a6430','#6b3f1f','#40210f','#1c0d08'];for(let i=0;i<5;i++)ho(c,[lob(r*(1-i*.17),.09,12,seed+i,r*.03*i,r*.05*i)],{color:cs[i],depth:r*.11,lip:'rgba(255,226,170,.5)'})},{res:1.7,shadow:0,lift:0,...o});
// knots: turns of cord drawn once
const fray=(c,x,y,dir,w,L,sd=5)=>{const r=rng(sd);for(let i=0;i<9;i++){const a=(dir+(r()-.5)*66)*DEG,l=L*(.6+r()*.6),b=(r()-.5)*1.4;const p=[[x,y],[x+cos(a)*l*.5,y+sin(a)*l*.5],[x+cos(a+b)*l,y+sin(a+b)*l]];ln(c,[cur(p)],'#6b4212',w*.3,.9,{taper:.5});ln(c,[cur(p).map(([u,v])=>[u-.6,v-.8])],i%2?'#ffd873':'#f0b73a',w*.2,1,{taper:.6})}};
const knotArt=(w=15,o={})=>art([-w*5,-w*5,w*5,w*5],c=>{const k=w/15;cordOn(c,[[8,4],[30,22],[38,48],[30,66]].map(([a,b])=>[a*k,b*k]),w*.86);fray(c,30*k,64*k,100,w,20*k,3);cordOn(c,[[-6,6],[-14,30],[-34,44]].map(([a,b])=>[a*k,b*k]),w*.86);fray(c,-33*k,43*k,150,w,20*k,8);cordOn(c,[[-22,-6],[-20,-24],[2,-28],[24,-20],[26,2],[8,18],[-16,14],[-24,0]].map(([a,b])=>[a*k,b*k]),w);cordOn(c,[[-24,8],[-4,-12],[22,-14]].map(([a,b])=>[a*k,b*k]),w*1.02);cordOn(c,[[-12,-22],[2,-2],[16,20]].map(([a,b])=>[a*k,b*k]),w)},{res:2,lift:8,...o});
// the coronal filling that seals a root-filled molar
const coreArt=(k=1)=>art([-70,-330,70,-120],c=>{cu(c,[loop([[-36,-276],[-14,-268],[0,-262],[16,-268],[38,-276],[44,-220],[50,-150],[30,-136],[-30,-136],[-50,-150],[-44,-220]])],{color:'#eef2f6',to:'#aebccd',lift:6,th:4,rough:.8});cu(c,[loop([[-24,-258],[0,-248],[26,-258],[30,-210],[34,-160],[-34,-160],[-30,-210]])],{color:'#ffffff',to:'#cdd8e4',lift:3,th:2});ln(c,[cur([[-20,-240],[-18,-200],[-22,-168]])],'#8ea0b6',2,.5);fuzz(c,.3)},{res:1.5*k,lift:3});
// molar in the kit's own layered paper, as part of my group
const molar=(par,x,y,s,o={})=>{const g=K.tooth(S,{x,y,s,...o});par.add(g);if(o.pulp==='orange')g.add(coreArt(min(1,s*1.3)));return g};
const glowOn=(par,x,y,r,rgb,a,{per=2.4,amp=.18}={})=>{const n=S.dyn((c,t)=>{const q=n.get('v',t)*(1+amp*sin(t*2*PI/per));if(q<=0)return;c.globalCompositeOperation='screen';const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rgb},${a*q})`);g.addColorStop(.35,`rgba(${rgb},${a*q*.45})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)},{});n.set(-1e8,{v:1});if(par)par.add(n);return n};

// ================= numbers and labels as cut metal and paper =================
const GOLDF=['#fff3c4','#f7cd5c','#cf8f28'],GOLDE=['#8a5614','#3a1d06'];
const numArt=(str,size,{th=round(size*.055),face=GOLDF,edge=GOLDE,foil=.5,al='center',wt=800,hi='rgba(255,253,232,.9)',lo='rgba(96,46,4,.5)',o={}}={})=>{const w=measure(str,size,wt),x0=al==='center'?-w/2:al==='right'?-w:0;const n=art([x0-size*.08,-size*.9,x0+w+size*.14,size*.24],c=>{c.textBaseline='alphabetic';c.textAlign='left';c.font=font(size,wt);for(let i=th;i>0;i--){c.fillStyle=mix(edge[0],edge[1],i/th);c.fillText(str,x0+i*.45,i)}
 const k=kk(c),W=ceil((w+size*.3)*k),H=ceil(size*1.25*k),t=createCanvas(W,H),q=t.getContext('2d');q.scale(k,k);q.translate(-x0+size*.1,size*.95);q.font=font(size,wt);q.textBaseline='alphabetic';q.fillStyle=gr(q,0,-size*.74,size*.18,0,[[0,face[0]],[.5,face[1]],[1,face[2]]]);q.fillText(str,x0,0);if(foil)M.foil(q,x0,-size*.8,w,size*.9,{angle:-30,a:foil});q.globalCompositeOperation='source-atop';q.lineJoin='round';q.lineWidth=size*.036;q.strokeStyle=hi;q.strokeText(str,x0+size*.013,size*.015);q.strokeStyle=lo;q.strokeText(str,x0-size*.013,-size*.015);q.globalAlpha=.45;q.setTransform(1,0,0,1,0,0);q.fillStyle=q.createPattern(TEX,'repeat');q.fillRect(0,0,W,H);c.drawImage(t,x0-size*.1,-size*.95,W/k,H/k)},{res:1.5,lift:22,...o});n.w=w;return n};
// a paper tag on a string: small label, one to three words
const tagArt=(str,size=40,{color='#fff3d6',ink='#2a160a',edge='#b98a4a',hole=true,sub,o={}}={})=>{const w=measure(str,size,700),W=max(w,sub?measure(sub,size*.72,600):0)+size*1.5+(hole?size*.7:0),H=size*(sub?2.5:1.72),x0=-W/2,y0=-H/2,cx=size*.42;const n=art([x0-3,y0-3,x0+W+5,y0+H+7],c=>{const p=[[x0+(hole?cx:8),y0],[x0+W-6,y0],[x0+W,y0+6],[x0+W,y0+H-6],[x0+W-6,y0+H],[x0+(hole?cx:8),y0+H],[x0,y0+H-(hole?cx:8)],[x0,y0+(hole?cx:8)]];cu(c,[p],{color,to:mix(color,edge,.35),lift:0,th:3,rough:.5});ln(c,[p.concat([p[0]]).map(([x,y])=>[lerp(x,x0+W/2,.03),lerp(y,0,.11)])],edge,1.6,.7);if(hole){cu(c,G.ellipse(x0+size*.56,0,size*.2),{color:'#d9a441',lift:1.5,th:1});ho(c,G.ellipse(x0+size*.56,0,size*.11),{color:'#2a160a',depth:3})}c.fillStyle=ink;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(size,700);const tx=x0+W/2+(hole?size*.3:0);c.fillText(str,tx,sub?-size*.12:size*.35);if(sub){c.font=font(size*.72,600);c.globalAlpha=.86;c.fillText(sub,tx,size*.78)}fuzz(c,.3)},{res:1.6,lift:12,...o});n.W=W;n.H=H;n.hx=x0+size*.56;return n};

// ================= b1: the lesion has a rope on the heart =================
const u0=i=>(i-3.5)/3.5;
const torn=(x0,amp,sd)=>{const n=noise1(sd),m=noise1(sd+7);return y=>x0+n(y/88)*amp+m(y/23)*amp*.34};
const B1={tx:232,ty:878,ts:1.14,lx:0,ly:0};B1.lx=B1.tx+122*B1.ts;B1.ly=B1.ty+338*B1.ts;
// the chest from the front, opened: spine and ribs in cold paper, warm light where the heart hangs
const RIBC=['#1a2c5e','#3a59a0','#6d8fd0','#b4cdf2'];
const chestArt=(sx=812,o={})=>back(c=>{c.fillStyle=gr(c,-140,500,1220,1470,[[0,'#0c1632'],[.5,'#152550'],[1,'#080d22']]);c.fillRect(-160,480,1400,1010);rad(c,sx,900,600,'78,118,220',.5);
 for(let i=0;i<30;i++){const y=520+i*34;ln(c,[cur([[380,y+90],[600,y+8],[sx,y+26],[1000,y+8],[1230,y+90]])],i%2?'#6d8fd0':'#050a1e',i%2?1.4:3,i%2?.12:.3)}
 for(let i=0;i<8;i++){const Y=560+i*122,k=1+i*.05;for(const d of[-1,1]){const p=cur([[sx+d*26,Y+18],[sx+d*116,Y-22],[sx+d*236*k,Y+8],[sx+d*330*k,Y+92],[sx+d*372*k,Y+214]]);for(let q=0;q<4;q++)cu(c,band(p.map(([x,y])=>[x-q*2.6,y-q*4.4]),u=>(48+10*sin(PI*u))*(1-q*.25)),{color:mix(ram(RIBC,q/3),'#0c1632',.42+.12*abs(u0(i))),lift:q?4:17,th:q?1.5:5,rough:1.2})}}
 for(let i=0;i<9;i++){const Y=516+i*112;for(const[w,h,v,l]of[[74,92,1,14],[56,74,2,5],[34,52,3,4]])cu(c,G.rrect(sx-w/2,Y-h/2,w,h,16),{color:mix(ram(RIBC,v/3),'#0c1632',.4),lift:l,th:3,rough:1.4});cu(c,G.ellipse(sx,Y+56,40,10),{color:'#24386e',lift:4,th:2})}
 rad(c,sx-10,890,430,'255,190,120',.34);const v=c.createRadialGradient(sx-60,900,300,sx-60,900,820);v.addColorStop(0,'rgba(5,8,26,0)');v.addColorStop(1,'rgba(5,8,26,.78)');c.fillStyle=v;c.fillRect(-160,480,1400,1010);fuzz(c,.5)},{res:.9,...o});
const cliffArt=()=>{const e=torn(578,24,11),out=[[-150,902],[20,910],[60,906],[400,906],[470,902],[530,912],[568,930]];for(let y=958;y<=1480;y+=26)out.push([e(y)+(y-984)*.05,y]);out.push([-150,1482]);
 return art([-150,740,680,1482],c=>{
  // gum first: the crest of the bone then sits in front of its lower edge, as in a cut specimen
  gumBand(c,loop([[-170,820],[-60,788],[6,772],[54,812],[80,868],[84,930],[30,950],[-60,946],[-170,948]]),{seed:4});gumBand(c,loop([[372,944],[378,874],[392,818],[410,784],[442,786],[482,808],[520,834],[552,860],[570,884],[572,934],[540,950],[470,956],[400,952]]),{seed:9});
  boneSlab(c,G.smooth(out,true)[0],[{x:B1.tx,y:B1.ty,s:B1.ts},{x:B1.tx-420,y:B1.ty+4,s:B1.ts}],{seed:7,pitch:43,open:.96,rim:24,beds:[{x:B1.lx+10,y:B1.ly+4,r:112}]});fuzz(c,.45)},{res:1.15,lift:30})};
// turns of cord round the apex, cut to the silhouette of the heart
const bindArt=(w=14,turns=3)=>art([6,150,232,330],c=>{c.save();trace(c,[grow(loop(HB.lv),4),grow(loop(HB.rv),4)]);c.clip();for(let q=0;q<turns;q++){const d=(q-(turns-1)/2)*w*.9,X=106+.39*d,Y=246+.92*d;cordOn(c,[[X-100,Y+30],[X-58,Y+34],[X-8,Y+21],[X+42,Y-1],[X+92,Y-44]],w)}c.restore()},{res:2,lift:5});
{const t1=B.b1.t1+.5,g=shot(-1,-1e8,t1);
 g.plane(30,6).add(chestArt());
 const ph=g.plane(16,8),H=grp(ph,{x:806,y:908,s:1.04,rot:21,px:0,py:0});H.add(heartArt({o:{lift:36}}),bindArt());const kn=knotArt(14,{});kn.set(-1e8,{x:70,y:268,s:.95,rot:10});H.add(kn);
 const pt=g.plane(-12,4);pt.add(cliffArt());molar(pt,B1.tx-420,B1.ty+4,B1.ts);const lg=glowOn(pt,B1.lx+6,B1.ly+4,270,'255,86,40',.62,{per:1.3});const ls=lesionArt(108,{});ls.set(-1e8,{x:B1.lx+10,y:B1.ly+4});pt.add(ls);molar(pt,B1.tx,B1.ty,B1.ts,{pulp:'pdl'});const ca=cariesArt(58);ca.set(-1e8,{x:B1.tx+146,y:B1.ty-232,rot:20});pt.add(ca);const lg2=glowOn(pt,B1.lx+4,B1.ly+22,120,'255,150,70',.5,{per:1.3});
 const c1=thread(g,on(ls,62,18,g),on(H,64,270,g),{w:19});const k2=knotArt(13);k2.set(-1e8,{x:62,y:18,s:.8,rot:-30});const kg=grp(pt);kg.add(k2);kg.set(-1e8,{x:B1.lx+10,y:B1.ly+4});
 // in front: dark struts of bone, out of focus
 const pf=g.plane(-70,-8);pf.add(art([-160,1230,470,1500],c=>{const q=loop([[-160,1510],[-160,1300],[-60,1322],[60,1338],[200,1352],[330,1384],[450,1450],[470,1510]]);cu(c,[q],{color:'#0d0b1c',lift:0,th:0,rim:0});c.globalCompositeOperation='destination-out';for(const e of cells(-160,1250,640,260,78,5,{strut:20,keep:(x,y)=>inside(q,x,y)&&distTo(q,x,y)>34&&y<1400&&x>380})){trace(c,[e]);c.fill()}},{blur:8,res:.5,shadow:0,a:.86}));
 const wL=A('b1','lesion'),wH=A('b1','hurt'),wT=A('b1','heart');
 for(const n of[ls,kg])n.to(wL-.04,{s:1.12},.2,'back').to(wH+.15,{s:1.03},.5,'io');lg.to(wL-.04,{v:1.5},.16,'out').to(wH+.2,{v:1.05},.6,'io');lg2.to(wL-.04,{v:1.7},.16,'out').to(wH+.2,{v:1.05},.6,'io');c1.set(wL,{pk:0,pa:20}).to(wL,{pk:1},wH-wL+.05,'lin').set(wH+.08,{pa:0}).to(wH,{wob:7},.05,'out').to(wH+.05,{wob:0},.7,'out').sfx(wL,'tick',.5);
 H.to(wH-.02,{rot:25.5,x:792,y:918},.12,'out').to(wH+.14,{rot:20,x:808,y:906},.5,'back').to(wT,{s:1.09},.1,'out').to(wT+.1,{s:1.04},.34,'bounce').sway({rot:.5,y:3,period:3.4}).sfx(wT,'thud',.7);
 S.coverAt=wT+.3;S.coverCam={s:1.0,x:0,y:60};
}

// ================= b2: a century ago, one tooth was tied to every ache =================
const SEP=['#6b3f1c','#a06a32','#cf9f5e','#f0d29a','#fff0cc'];
const wallArt=()=>back(c=>{c.fillStyle=gr(c,-140,500,1220,1470,[[0,'#d9b276'],[.5,'#c08f50'],[1,'#7c4d24']]);c.fillRect(-160,480,1400,1010);
 // wainscot and wallpaper of an old surgery
 for(let i=0;i<24;i++){const x=-140+i*60;cu(c,G.rect(x,480,56,1000),{color:mix('#c79a5a','#a87238',(i%2)*.5+.1),to:'#7a4b22',lift:3,th:1,rough:.6});for(let j=0;j<13;j++){const y=560+j*74+(i%2)*37;c.save();c.translate(x+28,y);c.globalAlpha=.3;cu(c,'M0 -22 C10 -10 10 8 0 22 C-10 8 -10 -10 0 -22Z',{color:'#8a5526',lift:2,th:0});cu(c,G.ellipse(0,0,4),{color:'#f0d29a',lift:1,th:0});c.restore()}}
 rad(c,560,860,640,'255,226,160',.4);const v=c.createRadialGradient(540,900,380,540,900,860);v.addColorStop(0,'rgba(50,22,6,0)');v.addColorStop(1,'rgba(44,18,6,.78)');c.fillStyle=v;c.fillRect(-160,480,1400,1010);fuzz(c,.55)},{res:.8});
// bone as an engraver would cut it: shaft with two heads
const shaft=(c,a,b,w,cs=['#7a4a20','#d9b073','#fff0cc'],h=1.5)=>{if(w<8){cu(c,band([a,b],w),{color:cs[2],lift:2,th:1.2,rim:0,rough:.2});for(const q of[a,b])cu(c,G.ellipse(q[0],q[1],w*.68),{color:cs[2],lift:1,th:.8,rim:0,rough:.1});return}const L=hyp(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,p=[...Array(15)].map((_,i)=>[lerp(a[0],b[0],i/14)+uy*sin(PI*i/14)*w*.25,lerp(a[1],b[1],i/14)-ux*sin(PI*i/14)*w*.25]),W=u=>w*(1+(h-1)*Math.pow(abs(u*2-1),5)*1.2);for(let q=0;q<3;q++)cu(c,band(p.map(([x,y])=>[x-q*w*.09,y-q*w*.09]),u=>W(u)*(1-q*.3)),{color:cs[q],lift:q?2:5,th:q?0:2,rough:.6});for(const[x,y]of[a,b])for(const d of[-1,1])cu(c,G.ellipse(x-uy*d*w*.42,y+ux*d*w*.42,w*.52,w*.46),{color:cs[1],to:cs[0],lift:2.5,th:1.2,rough:.5})};
const JT={shL:[-116,44],shR:[116,44],elL:[-158,212],elR:[166,196],wrR:[200,44],hipL:[-62,352],hipR:[62,352],wrL:[-150,372]};
const skeletonArt=()=>art([-300,-250,360,640],c=>{
 // the sheet of the wall chart with rods and cord
 cu(c,G.rect(-250,-232,560,900),{color:'#f3d9a4',to:'#c99c5c',lift:20,th:4,rough:2.2,paint:g=>{for(let i=0;i<70;i++){const y=-230+i*13;ln(g,[[[-250,y],[310,y+2]]],'#a4743c',1,.13)}const r=rng(5);for(let i=0;i<14;i++){const x=-250+r()*560,y=-230+r()*860,q=20+r()*60;const h=g.createRadialGradient(x,y,q*.5,x,y,q);h.addColorStop(0,'rgba(120,70,24,0)');h.addColorStop(.86,'rgba(120,70,24,.16)');h.addColorStop(1,'rgba(120,70,24,0)');g.fillStyle=h;g.fillRect(x-q,y-q,2*q,2*q)}}});ln(c,[[[-226,-206],[286,-206],[286,640]],[[-226,-206],[-226,640]]],'#8a5526',4,.55);ln(c,[[[-214,-194],[274,-194],[274,640]],[[-214,-194],[-214,640]]],'#8a5526',1.6,.55);
 // body in nested sheets
 const S1='#b17d42',S2='#c79657',S3='#dcb377',lay=(k,v,l)=>{cu(c,band(cur([[-104,40],[-140,120],[-160,212],[-164,300],[-150,392],[-146,450]]),u=>(76-26*u)*k),{color:v,lift:l,rough:1});cu(c,band(cur([[104,40],[142,116],[170,196]]),u=>(76-20*u)*k),{color:v,lift:l,rough:1});cu(c,band(cur([[166,206],[184,130],[202,54],[208,-10]]),u=>(56-10*u)*k),{color:v,lift:l,rough:1});const m=1-(1-k)*.3;cu(c,[loop([[0,20],[70,24],[126,40],[122,130],[102,240],[108,330],[128,420],[120,660],[10,660],[0,470],[-10,660],[-120,660],[-128,420],[-108,330],[-102,240],[-122,130],[-126,40],[-70,24]].map(([x,y])=>[x*m,330+(y-330)*m]))],{color:v,lift:l,rough:1});cu(c,[loop([[0,-206],[56,-190],[78,-130],[70,-70],[36,-18],[32,40],[-32,40],[-36,-18],[-70,-70],[-78,-130],[-56,-190]].map(([x,y])=>[x*m,-90+(y+90)*m]))],{color:v,lift:l,rough:1})};lay(1,S1,10);lay(.78,S2,5);lay(.56,S3,4);
 const cs=['#7a4a20','#d9b073','#fff0cc'];
 // spine, pelvis, ribs, shoulders
 for(let i=0;i<17;i++){const y=-14+i*20.5,w=18+i*1.1;cu(c,G.rrect(-w/2,y,w,16,5),{color:cs[2],to:cs[1],lift:3,th:2,rough:.6})}
 for(const d of[-1,1]){const w=[[d*8,322],[d*44,290],[d*96,296],[d*104,330],[d*78,356],[d*54,380],[d*26,392],[d*10,366]];cu(c,[loop(w)],{color:cs[1],to:cs[0],lift:6,th:2});cu(c,[loop(w.map(([x,y])=>[lerp(x,d*52,.24),lerp(y,334,.24)]))],{color:cs[2],to:cs[1],lift:3,th:1});ho(c,G.ellipse(d*40,372,9,12),{color:'#8a5526',depth:4});
  cu(c,[loop([[d*62,40],[d*108,50],[d*98,96],[d*74,136],[d*62,90]])],{color:cs[1],to:cs[0],lift:4,th:1.5});
  for(let i=0;i<8;i++){const y=44+i*20,q=62+22*sin(PI*(i+1.4)/9);cu(c,band(cur([[d*8,y],[d*q*.72,y-7],[d*q,y+14],[d*q*.74,y+34],[d*14,y+40]]),8),{color:cs[2],to:cs[1],lift:3.4,th:1.6,rough:.5})}
  shaft(c,[d*10,30],[d*106,34],9,cs,1.3)}
 cu(c,[loop([[-9,52],[9,52],[12,96],[7,168],[0,182],[-7,168],[-12,96]])],{color:cs[2],to:cs[1],lift:4,th:2});
 shaft(c,[-116,44],[-156,206],19,cs);shaft(c,[-164,222],[-158,366],10,cs);shaft(c,[-152,222],[-142,368],11,cs);shaft(c,[116,44],[164,190],19,cs);shaft(c,[158,184],[193,54],10,cs);shaft(c,[173,188],[208,56],11,cs);
 for(const d of[-1,1])shaft(c,[d*62,354],[d*76,640],24,cs);
 // hands
 const hand=(x,y,dir,f)=>{for(let i=0;i<7;i++)cu(c,G.ellipse(x+(i%4-1.5)*9,y+(i>3?9:0)*dir,6,5),{color:cs[2],lift:2,th:1});for(let i=0;i<5;i++){const a=(dir>0?90:-90)+(i-2)*13*dir*-f+(i===0?-26*dir*-f:0);let px=x+(i-2)*8.5*f,py=y+13*dir;for(const[l,w]of[[25,7],[17,6],[12,5],[9,4.4]].slice(i===0?1:0)){const ex=px+cos(a*DEG)*l,ey=py+sin(a*DEG)*l;shaft(c,[px,py],[ex,ey],w,cs,1.35);px=ex+cos(a*DEG)*3;py=ey+sin(a*DEG)*3}}};hand(202,36,-1,1);hand(-150,382,1,1);
 // skull with its row of teeth
 cu(c,[loop([[0,-196],[42,-186],[62,-146],[56,-106],[44,-90],[38,-62],[-38,-62],[-44,-90],[-56,-106],[-62,-146],[-42,-186]])],{color:cs[2],to:cs[1],lift:8,th:3});cu(c,[loop([[-40,-84],[-34,-52],[-20,-30],[0,-24],[20,-30],[34,-52],[40,-84],[30,-70],[0,-60],[-30,-70]])],{color:'#f3dcae',to:cs[1],lift:5,th:2});
 for(const d of[-1,1]){ho(c,[loop([[d*12,-126],[d*30,-134],[d*42,-120],[d*36,-104],[d*18,-102]])],{color:'#4a2812',depth:8});ln(c,[cur([[d*44,-98],[d*52,-92],[d*46,-82]])],'#8a5526',2,.7)}ho(c,'M0 -104 L9 -84 L0 -80 L-9 -84Z',{color:'#4a2812',depth:4});
 for(let i=0;i<8;i++)for(const y of[-70,-57])cu(c,G.rrect(-26+i*6.6,y,5.8,11,2),{color:'#fffaf0',lift:1.2,th:.8,rim:.4});ln(c,[cur([[-20,-182],[0,-190],[26,-180]]),cur([[0,-192],[3,-176],[-2,-160]])],'#a06a32',1.4,.6);fuzz(c,.5)},{res:1.25,lift:22});
const jointArt=(r=34)=>art([-r*1.4,-r*1.4,r*1.4,r*1.4],c=>{for(const[k,v,l]of[[1,'#7c1220',5],[.76,'#b3222c',3],[.54,'#dc4238',3],[.32,'#ff8a54',2],[.15,'#ffd9a0',2]])cu(c,[lob(r*k,.05,11,round(k*50))],{color:v,lift:l,th:1.6});for(let i=0;i<12;i++){const a=i/12*2*PI;ln(c,[[[cos(a)*r*1.1,sin(a)*r*1.1],[cos(a)*r*1.32,sin(a)*r*1.32]]],'#8e1322',3,.9)}},{res:2,lift:8});
// antique molar forceps: beaks down, handles off to the right. two halves that close on a slotted pivot
const NI=['#35363c','#6e7076','#aaa79f','#f3eee0'];
const forcepsArt=side=>art([-230,-190,640,330],c=>{const f=side<0?-1:1,beak=cur([[0,0],[f*64,20],[f*142,84],[f*166,170],[f*146,246],[f*106,296]]),hd=side<0?cur([[0,0],[54,-52],[150,-96],[300,-112],[460,-116],[640,-140]]):cur([[0,0],[70,-14],[170,-28],[310,-22],[470,-16],[640,-34]]),W=u=>58-14*sin(PI*u)-26*u**5,H=u=>50-14*sin(PI*min(1,u*1.6))+8*u;
 for(let q=0;q<4;q++){const k=1-q*.22;cu(c,band(hd.map(([x,y])=>[x,y-q*3]),u=>H(u)*k),{color:NI[q],to:mix(NI[q],'#2a1a10',.3),lift:q?3:16,th:q?1:6,rough:.5})}
 for(let i=0;i<34;i++){const j=round(lerp(hd.length*.42,hd.length-4,i/33)),[x,y]=hd[j];ln(c,[[[x-9,y-20],[x+9,y+10]],[[x+9,y-20],[x-9,y+10]]],'#2c2a2c',1.6,.5)}
 for(let q=0;q<4;q++){const k=1-q*.22;cu(c,band(beak.map(([x,y])=>[x-f*q*1.5-2*q,y-q*2.4]),u=>W(u)*k),{color:NI[q],to:mix(NI[q],'#2a1a10',.25),lift:q?3:16,th:q?1:6,rough:.5})}
 for(let i=0;i<9;i++){const j=round(lerp(beak.length*.66,beak.length-3,i/8)),[x,y]=beak[j];ln(c,[[[x-f*4,y-2],[x-f*17,y+3]]],'#232228',3,.7)}
 M.foil(c,-230,-190,870,520,{angle:-38,a:.36});
 if(side>0){cu(c,G.ellipse(0,0,37),{color:'#8c8a86',lift:7,th:4});cu(c,G.ellipse(-1,-2,29),{color:'#d9d5c9',to:'#8d8a86',lift:3});ho(c,G.tf(G.rrect(-24,-4.5,48,9,3),{rot:-34}),{color:'#2b2a2e',depth:4})}fuzz(c,.4)},{res:1.4,lift:34});
const B2={tx:742,ty:1086,s:.82};
const ridgeArt=()=>art([-150,1000,1230,1482],c=>{const s=B2.s,y=B2.ty+26*s,out=[[-150,y+4],[100,y],[330,y+2],[540,y-10],[716,y+2],[890,y-10],[1060,y+2],[1230,y],[1230,1482],[-150,1482]];
 // gum has already closed in round the empty sockets
 const g=(x0,x1,sd,a,b)=>gumBand(c,loop([[x0,y+30],[x0+6,y-a],[lerp(x0,x1,.3),y-a-20],[lerp(x0,x1,.7),y-b-20],[x1-6,y-b],[x1,y+30],[lerp(x0,x1,.66),y+40],[lerp(x0,x1,.33),y+40]]),{seed:sd,cs:['#e0a078','#a4563f']});
 g(-160,B2.tx-680-96*s,3,30,30);g(B2.tx-680+96*s,B2.tx-340-92*s,5,30,30);g(B2.tx-340+92*s,B2.tx-104*s,7,30,56);g(B2.tx+106*s,B2.tx+340-92*s,9,56,30);g(B2.tx+340+92*s,1240,11,30,30);
 boneSlab(c,[...Array(47)].map((_,i)=>[-150+i*30,y+6*sin(i*.9)+3*sin(i*2.3)]).concat([[1230,1482],[-150,1482]]),[{x:B2.tx,y:B2.ty,s},{x:B2.tx-340,y:B2.ty+4,s},{x:B2.tx+340,y:B2.ty+4,s},{x:B2.tx-680,y:B2.ty+4,s}],{seed:21,pitch:40,open:.95,rim:20,cs:['#f0d29a','#a87238'],deep:'#4a2412'});
 c.save();c.globalCompositeOperation='source-atop';c.fillStyle='rgba(120,62,16,.18)';c.fillRect(-150,1000,1400,500);c.restore();fuzz(c,.5)},{res:1.1,lift:30});
const bottleArt=()=>art([-170,560,150,1500],c=>{cu(c,'M-150 1500 L-150 900 C-150 850 -110 830 -96 800 L-96 700 L30 700 L30 800 C44 830 96 850 96 900 L96 1500Z',{color:'#1c0d06',to:'#2a1408',lift:0,th:0});cu(c,G.rrect(-110,640,154,64,14),{color:'#24110a',lift:0,th:0});c.globalAlpha=.4;cu(c,G.rect(60,900,12,560),{color:'#c98a40',lift:0,th:0,rim:0})},{blur:9,res:.5,shadow:0,a:.94});
{const t0=B.b2.t0-.12,t1=B.b2.t1+.75,g=shot(-.9,t0,t1),wF=A('b2','focal'),wT=A('b2','theory'),wg=A('b2','teeth'),wP=A('b2','pulled'),wD=A('b2','distant'),wS=A('b2','disease');
 // a sheet slides over from the right
 g.set(-1e8,{x:1330,rot:3}).to(t0,{x:0,rot:0},.46,'out').sfx(t0,'slide',.8);
 g.plane(24,4).add(wallArt());const pc=g.plane(16,4),sk=grp(pc,{x:292,y:838,px:0,py:-230});sk.add(skeletonArt());sk.set(-1e8,{rot:.6}).sway({rot:.5,period:5});
 const J=['shL','shR','elL','elR','wrR'].map(k=>{const j=jointArt(k==='wrR'?30:36);j.set(-1e8,{x:JT[k][0],y:JT[k][1],s:.86});sk.add(j);return j});
 const pr=g.plane(-14,3);pr.add(ridgeArt());const T0=grp(pr,{x:B2.tx,y:B2.ty,px:0,py:-60});const tt=molar(T0,0,0,B2.s,{cut:false});
 const fp=grp(T0,{x:0,y:-338*B2.s-58,px:0,py:0}),fL=forcepsArt(-1),fR=forcepsArt(1);fp.add(fL,fR);fL.set(-1e8,{rot:9});fR.set(-1e8,{rot:-7});
 // cords of the theory: from the root tips to every joint
 const cords=J.map((j,i)=>{const h=thread(g,on(T0,i%2?-84:96,(i%2?322:330)*B2.s,g),on(sk,JT[['shL','shR','elL','elR','wrR'][i]][0],JT[['shL','shR','elL','elR','wrR'][i]][1],g),{w:9.5,seed:i,grow:0});h.to(wF+.1+i*.13,{grow:1},.42,'out');return h});
 J.forEach((j,i)=>{const t=wF+.45+i*.13;j.to(t,{s:1.12},.12,'out').to(t+.12,{s:1},.3,'back');j.to(wP+.12+i*.03,{x:JT[['shL','shR','elL','elR','wrR'][i]][0]+9,y:JT[['shL','shR','elL','elR','wrR'][i]][1]+3},.1,'out').to(wP+.3+i*.03,{x:JT[['shL','shR','elL','elR','wrR'][i]][0],y:JT[['shL','shR','elL','elR','wrR'][i]][1]},.6,'spring');for(const[k,w]of[[0,wD],[1,wS]])j.to(w+i*.05,{s:1.5-.12*k},.12,'out').to(w+.12+i*.05,{s:1.12},.36,'io')});
 S.sfx(wF+.1,'tick',.5);S.sfx(wT,'tick',.4);
 fL.to(wg-.16,{rot:0},.16,'in');fR.to(wg-.16,{rot:0},.16,'in').sfx(wg,'tap',.8);
 T0.to(wg+.02,{rot:-5},.13,'io').to(wg+.15,{rot:4},.13,'io').to(wP-.06,{y:B2.ty+10,rot:0},.08,'in').to(wP+.02,{y:B2.ty-262,rot:-7,x:B2.tx+18},.34,'out').to(wP+.36,{y:B2.ty-238,rot:-4},.5,'io').to(wP+.9,{y:B2.ty-248,rot:-6},1.2,'io').sfx(wP,'snip',.9);
 for(const h of cords)h.to(wP,{wob:9},.05,'out').to(wP+.08,{wob:0},.8,'out');
 const pf=g.plane(-90,0);pf.add(bottleArt());
}

// ================= b3: ten studies, one rope, a heavy number, a fraying strand =================
const spineC=['#1c2c58','#243a6e','#17324a','#331a3c','#451526','#2a2f52','#35211f','#1f2747'];
const shelfArt=()=>art([-160,500,2300,1470],c=>{c.fillStyle='#070a18';c.fillRect(-160,500,2460,970);const r=rng(31);let y=596;for(let row=0;row<4;row++){const H=226,yb=y+H;let x=-160;while(x<2300){const w=24+r()*36,h=H-10-r()*42,v=spineC[floor(r()*spineC.length)],lean=r()<.05?(r()-.5)*9:0,dk=.12+r()*.2;c.save();c.translate(x+w/2,yb);c.rotate(lean*DEG);cu(c,G.rrect(-w/2,-h,w,h,4),{color:mix(mix(v,'white',.1),'#070a18',dk),to:mix(v,'#070a18',dk+.25),lift:5,th:2,rough:.7});const g=mix('#c99a3c','#070a18',.3+dk);for(const q of[.1,.16,.8])cu(c,G.rect(-w/2+1.5,-h+h*q,w-3,q>.5?7:4),{color:g,lift:1,th:0,rim:.5});if(r()<.6)cu(c,G.rect(-w/2+4,-h+h*.3,w-8,h*.22),{color:mix(r()<.5?'#cdb78a':g,'#070a18',.35),lift:1.4,th:0});for(let i=0;i<3;i++){c.fillStyle='rgba(6,8,20,.6)';c.fillRect(-w/2+7,-h+h*.34+i*h*.055,w-14,2.6)}c.restore();x+=w+1.5+(r()<.06?14:0)}
  cu(c,G.rect(-170,yb,2490,22),{color:'#4a2a1c',to:'#22110c',lift:9,th:4,rough:1});for(let i=0;i<60;i++){const X=-160+r()*2400;ln(c,[[[X,yb+5+r()*12],[X+60+r()*120,yb+5+r()*12]]],'#120807',1.2,.5)}y=yb+22}
 for(const[x,Y,R,a]of[[420,900,560,.34],[1880,860,520,.36]])rad(c,x,Y,R,'255,186,104',a);c.fillStyle='rgba(8,10,30,.34)';c.fillRect(-160,500,2460,970);fuzz(c,.5)},{res:.8,lift:0,shadow:0});
// one study: a printed page whose corner shows what it looked at
const CW=224,CH=316,cardArt=i=>art([-CW/2-3,-CH/2-3,CW/2+6,CH/2+8],c=>{const r=rng(50+i),v=mix('#fff6e0','#ecd9b2',r()*.5);cu(c,G.rect(-CW/2,-CH/2,CW,CH),{color:v,to:mix(v,'#c9a468',.35),lift:0,th:5,rough:1.2});ln(c,[[[-CW/2+9,-CH/2+9],[CW/2-9,-CH/2+9],[CW/2-9,CH/2-9],[-CW/2+9,CH/2-9],[-CW/2+9,-CH/2+9]]],'#a97a3e',1.6,.55);
 for(let k=0;k<4;k++)cu(c,G.rect(-CW/2+100,-CH/2+30+k*15,94-(k===3?40:r()*14),k?5:8),{color:k?'#8f7450':'#4a2c17',lift:0,th:0,rim:0});for(let k=0;k<11;k++)for(const X of[-CW/2+20,8])if(k*15<150)cu(c,G.rect(X,-CH/2+146+k*14,82-(r()<.2?34:r()*8),4.4),{color:'#a88c62',lift:0,th:0,rim:0,a:.85});
 c.save();c.translate(-CW/2+50,-CH/2+66);c.scale(.27,.27);const q=G.svg(D.lowerMolar),dn=G.svg(D.lowerMolarDentin),pu=G.svg(D.lowerMolarPulp);cu(c,[lob(96,.06,12,i+3,120,366)],{color:'#7c1022',lift:8,th:6,rough:1});cu(c,[lob(72,.06,12,i+9,116,360)],{color:'#c8302e',lift:4,th:4});cu(c,[lob(44,.06,12,i+5,112,354)],{color:'#ff7a46',lift:3,th:3});cu(c,q,{color:'#fffaf0',to:'#e2c998',lift:14,th:9,rough:1,edge:.35});cu(c,dn,{color:'#eccb8c',lift:0,th:0,rim:.8});cu(c,pu,{color:'#5a2f20',lift:0,th:0,rim:0});c.restore();
 cu(c,G.ellipse(-CW/2+100,-CH/2+16,1),{color:'#d9a441',lift:0,th:0});fuzz(c,.45)},{res:1.25,lift:16});
const whipArt=(w=34)=>art([-w*1.4,-w*1.1,w*1.4,w*1.1],c=>{for(let i=0;i<7;i++){const x=-w*.95+i*w*.31;cordOn(c,[[x-w*.1,-w*.62],[x,0],[x+w*.12,w*.62]],w*.32,{cs:['#4a0a18','#a31f30','#d8404a','#ff9a8c']})}},{res:2,lift:6});
const fan={px:474,py:1560,r:592,a0:-32.6,da:7.25};
{const t0=B.b3.t0-.16,wM=A('b3','meta-analysis'),wL=A('b3','linked'),wS=A('b3','lesions'),wN=A('b3','38%'),wR=A('b3','risk'),wC=A('b3','cardiovascular'),wB=A('b3','but'),g=shot(-.8,t0,wB+.34);
 // iris: the red joint of the old chart opens on the library
 const OX=430,OY=890;maskIn(g,(c,t)=>{c.beginPath();const k=E.io(clamp((t-t0)/.55));c.arc(OX,OY,12+k*1150,0,7)});
 const dive=grp(g,{px:300,py:868}),track=grp(dive);
 const pb=grp(track);pb.add(shelfArt());pb.to(wS-.42,{x:210},1.2,'io');
 const deck=grp(track);const cs=[...Array(10)].map((_,i)=>{const a=fan.a0+i*fan.da,n=cardArt(i);n.set(-1e8,{x:fan.px,y:fan.py+260,rot:a-46,s:.94});const X=fan.px+sin(a*DEG)*fan.r,Y=fan.py-cos(a*DEG)*fan.r,t=t0+.22+i*.08;n.to(t,{x:X,y:Y,rot:a,s:1},.42,'back').sway({rot:.5,y:2,period:4.2,phase:i*.09}).sfx(t,'tick',.28);deck.add(n);return n});
 const Q=[1012,722],rope=[];
 cs.forEach((n,i)=>{const h=thread(track,on(n,-CW/2+22,-CH/2+22,track),()=>Q,{w:7.5,seed:i,grow:0,sag:-150+i*15});h.to(wL-.1+i*.03,{grow:1},.5,'out').to(wL+.4+i*.03,{sag:-96+i*10},.4,'back').to(wS-.42,{sag:0},.7,'io');});
 S.sfx(wL-.1,'whoosh',.45);
 // the rope runs on to the heart
 const H=grp(track,{x:1900,y:838,s:.97,rot:61,px:0,py:0});H.add(heartArt({o:{lift:36}}),bindArt());const kn=knotArt(14);kn.set(-1e8,{x:70,y:268,s:.95,rot:-30});H.add(kn);
 const rp=thread(track,()=>Q,on(H,64,272,track),{w:32,grow:0});rp.to(wL+.42,{grow:1},.95,'io');const wh=whipArt(32);wh.set(-1e8,{x:Q[0]+14,y:Q[1]+6,rot:25,s:0});wh.to(wL+.4,{s:1},.25,'back');track.add(wh);
 track.to(wS-.42,{x:-1000},1.2,'io').sfx(wS-.42,'slide',.5);
 // 38% drops on two cords and the rope feels it
 const num=numArt('38%',272),nx=1338,ny=1252,N=grp(track,{x:nx,y:ny,px:0,py:-470});N.add(num);N.set(-1e8,{y:ny-760,rot:-2});N.to(wN-.3,{y:ny},.36,'in').to(wN+.06,{y:ny-16},.12,'out').to(wN+.18,{y:ny},.18,'in');N.to(wN+.06,{rot:2.4},.5,'io').to(wN+.56,{rot:-1.5},.6,'io').to(wN+1.16,{rot:.8},.6,'io').to(wN+1.76,{rot:0},.8,'io').sfx(wN+.06,'thud',1);
 rp.to(wN+.06,{sag:42},.1,'out').to(wN+.16,{sag:22},.7,'spring');H.to(wN+.06,{rot:65,x:1886},.1,'out').to(wN+.16,{rot:62},.7,'spring');
 for(const[u,dx]of[[.25,-176],[.72,166]]){const h=thread(track,t=>rp.at(u,t),on(N,dx,-196,track),{w:9,grow:0});h.set(wN-.02,{grow:1})}
 const T1=tagArt('higher risk',44),T2=tagArt('association only',38,{color:'#f7d987'});[[T1,1808,1170,wR-.42,-2],[T2,1822,1252,wR+.18,1.6]].forEach(([n,x,y,t,r])=>{n.set(-1e8,{x:x+420,y,rot:r+9}).to(t,{x,rot:r},.42,'back').sfx(t+.1,'tap',.5).sway({rot:.8,period:3.1});track.add(n)});
 H.to(wC,{s:1.03},.1,'out').to(wC+.1,{s:.97},.34,'bounce').to(wC+.62,{s:1.02},.1,'out').to(wC+.72,{s:.97},.34,'bounce').sfx(wC,'thud',.5);
 const pf=g.plane(-40,0);pf.add(art([-160,1180,1240,1560],c=>cordOn(c,[[-160,1290],[120,1380],[520,1440],[900,1530]],96,{cs:['#120a10','#24130f','#3a2212','#5a3a18'],sh:0}),{blur:10,res:.4,shadow:0,a:.9}));pf.set(-1e8,{}).to(wS-.42,{x:-1500},1.2,'io');
 // dive into the rope
 dive.to(wB-.02,{s:6.2,rot:-26,x:240,y:-78},.36,'in');maskOut(g);
}
const strandC=['#5c360e','#b87a1e','#e9ae38','#ffe49a'];
{const wB=A('b3','but'),wr=A('b3','rated'),wc=A('b3','certainty'),wv=A('b3','very'),wl=A('b3','low'),t0=wB+.34,t1=B.b4.t0+.55,g=shot(-.79,t0,t1);g.set(-1e8,{s:1.16}).to(t0,{s:1},.7,'out').to(t0+.7,{s:1.04},2,'lin');
 g.plane(20,0).add(back(c=>{c.fillStyle=gr(c,-140,500,1220,1470,[[0,'#2a0a1c'],[.5,'#4a1024'],[1,'#120514']]);c.fillRect(-160,480,1400,1010);for(let i=0;i<9;i++){const R=880-i*96;cu(c,[lob(R,.03,30,i+3,560,820).map(([x,y])=>[x,820+(y-820)*.62])],{color:mix('#22081a','#8a2430',i/8),lift:14,th:3,rough:1.4,a:.9})}rad(c,560,800,420,'255,150,90',.42);fuzz(c,.55)},{res:.7}));
 const pb=g.plane(36,0);pb.add(art([-160,540,1240,1420],c=>{cordOn(c,[[-160,1180],[300,1090],[800,1180],[1240,1080]],44,{cs:['#2a0d14','#5a2420','#8a4a2a','#b8763a']});cordOn(c,[[-160,640],[400,690],[1240,600]],34,{cs:['#2a0d14','#5a2420','#8a4a2a','#b8763a']})},{blur:5,res:.5,a:.6}));
 // stumps of the great rope: three plies, each a bundle of fibres, bursting open at the end
 const stump=f=>art([-760,-330,430,330],c=>{const r=rng(f>0?5:9),ply=(o,len,sd)=>{const p=[...Array(40)].map((_,i)=>{const u=i/39,X=-760+len*u;return[X,sin(X/92+o)*62*(1-.25*u**6)+(u>.8?(u-.8)*5*(o-2)*46:0)]});for(let q=0;q<4;q++)cu(c,band(p.map(([x,y])=>[x-q*4,y-q*7]),u=>(112*(1-q*.23))*(1-.62*max(0,u-.72)/.28)),{color:strandC[q],lift:q?5:16,th:q?1:5,rough:1.6});const s=rng(sd);for(let i=0;i<34;i++){const e=(s()-.5)*96,sh=s()*6;ln(c,[p.slice(floor(s()*18),20+floor(s()*20)).map(([x,y],j)=>[x,y+e+sin(j*.5+sh)*3])],i%3?'#6b4212':'#ffeeb8',i%3?2.4:1.8,i%3?.5:.7)}};
  ply(0,900,3);ply(2.1,960,5);ply(4.2,930,7);
  for(let i=0;i<64;i++){const X=60+r()*170,Y=(r()-.5)*170,a=(Y/85*44+(r()-.5)*50)*DEG,L=70+r()*190,b=(r()-.5)*2.6;const p=cur([[X-40,Y*.8],[X+cos(a)*L*.5,Y+sin(a)*L*.5],[X+cos(a+b)*L,Y+sin(a+b)*L]]);ln(c,[p.map(([x,y])=>[x+1.6,y+2.4])],'#4a2a0c',5,.7,{taper:.7});ln(c,[p],['#c98a28','#f0b73a','#ffe08c'][i%3],3.6,1,{taper:.7})}fuzz(c,.45)},{res:1,lift:36});
 const pr=grp(g),L=stump(1),R=stump(-1);L.set(-1e8,{x:150,y:806,rot:2});R.set(-1e8,{x:930,y:826,rot:182});L.to(wc,{x:128},.3,'out').to(wv,{x:108},.25,'out');R.to(wc,{x:952},.3,'out').to(wv,{x:972},.25,'out');
 // the strands that still cross the gap
 const st=[[-64,-54,24,-1.2],[-30,-12,26,.9],[8,36,23,-.7],[44,60,25,1.3],[70,20,20,1.7],[-6,-40,22,-1.6]].map(([a,b,w,k],i)=>{const n=S.dyn((c,t)=>{const m=n.get('v',t),ax=170+(L.get('x',t)-150),ay=806+a,bx=912+(R.get('x',t)-930),by=826+b,wv2=sin(t*3+i)*3;if(m<=.001){cord(c,cur([[ax,ay],[lerp(ax,bx,.3),lerp(ay,by,.3)+k*16+wv2],[lerp(ax,bx,.7),lerp(ay,by,.7)-k*14-wv2],[bx,by]]),w);return}
   const e=E.out(m),cu1=(x,y,d)=>{const tx=x+d*lerp(330,214,e),ty=y+k*e*150,p=cur([[x,y],[x+d*lerp(150,150,e),y+k*e*30],[tx,ty],[tx-d*e*70,ty+k*e*64]].slice(0,e>.15?4:3));cord(c,p,w*.94);const q=p[p.length-1],s=p[p.length-4];const an=Math.atan2(q[1]-s[1],q[0]-s[0]);c.lineCap='round';for(let j=0;j<7;j++){const z=an+(j-3)*.26;c.strokeStyle=j%2?'#ffe08c':'#d79a30';c.lineWidth=2.6;c.beginPath();c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]+cos(z)*22,q[1]+sin(z)*22,q[0]+cos(z+k*.5)*(36+j*2),q[1]+sin(z+k*.5)*(36+j*2));c.stroke()}};cu1(ax,ay,1);cu1(bx,by,-1)},{});n.set(-1e8,{v:0});pr.add(n);return n});pr.add(L,R);
 [[0,wc-.1],[3,wc+.24],[4,wv-.12],[1,wv+.06],[5,wv+.22]].forEach(([i,t])=>st[i].to(t,{v:1},.34,'lin').sfx(t,'tear',.5));
 g.to(wv,{rot:-.7},.1,'out').to(wv+.1,{rot:0},.4,'back');
 // GRADE: one of four
 const disc=on2=>art([-108,-128,108,112],c=>{cu(c,G.ellipse(0,0,96),{color:on2?'#f2bf47':'#5a3440',to:on2?'#c0801f':'#371a2c',lift:0,th:7,rough:.6});if(on2){M.foil(c,-96,-96,192,192,{angle:-36,a:.5});cu(c,G.ellipse(0,0,78),{color:'#ffdf85',to:'#e0a030',lift:4});cu(c,[[[-13,-54],[13,-54],[13,-13],[54,-13],[54,13],[13,13],[13,54],[-13,54],[-13,13],[-54,13],[-54,-13],[-13,-13]]],{color:'#5a2408',lift:0,th:0,rim:.6})}else ho(c,G.ellipse(0,0,74),{color:'#1c0a18',to:'#0e0510',depth:14});cu(c,G.ellipse(0,-104,15),{color:on2?'#d79a30':'#6a4450',lift:3,th:2});ho(c,G.ellipse(0,-104,7),{color:'#12060e',depth:3})},{res:1.3,lift:20});
 const dk=disc(false),lit=disc(true),X=[186,422,658,894];X.forEach((x,i)=>{const n=i?same(art([0,0,1,1],()=>{}, {lift:20}),dk):dk,k=grp(pr,{x,y:1128,px:0,py:-330}),t=wr-.12+i*.07;k.add(n);k.set(-1e8,{y:480,rot:4}).to(t,{y:1128},.42,'back').to(t,{rot:-2.4},.42,'io').to(t+.42,{rot:1.4},.5,'io').to(t+.92,{rot:0},.6,'io').sfx(t+.2,'tick',.4);const h=thread(g,()=>[x+(i<2?-30:30)*(i%3?.4:1),840],on(k,0,-106,g),{w:7});h.set(-1e8,{a:0}).set(t+.02,{a:1});if(!i){const s=lit;s.set(-1e8,{s:0}).to(wl-.06,{s:1},.3,'back').sfx(wl,'pop',.8);k.add(s);glowOn(k,0,0,210,'255,190,80',.55).set(-1e8,{v:0}).to(wl,{v:1},.2,'out')}});
 const tg=tagArt('GRADE',40,{hole:false});tg.set(-1e8,{x:540,y:1284,s:0}).to(wv,{s:1},.3,'back');pr.add(tg);
}

// ================= b4: one crowd, two banners =================
// a chain of paper people cut from one folded strip
const dollRow=(n,h,cs,{sd=3,w=h*.46,res=1,line=true}={})=>art([-n*w/2-4,-h-4,n*w/2+6,8],c=>{const one=(cx,k)=>{const U=(x,y)=>[cx+x*h,-h+y*h],m=(p)=>[...p.map(([x,y])=>U(x,y)),...p.slice().reverse().map(([x,y])=>U(-x,y))],sk=k%2;const e=w/h/2;const body=sk?[[.03,.2],[.05,.235],[.1,.262],[e,.4],[e,.452],[.098,.36],[.085,.46],[.17,.74],[.066,.75],[.062,.965],[.09,.985],[.09,1],[.02,1],[.02,.755]]:[[.03,.2],[.05,.235],[.115,.262],[e,.4],[e,.452],[.108,.36],[.098,.6],[.104,.965],[.13,.985],[.13,1],[.03,1],[.018,.66]];return{b:m(body),hd:G.ellipse(cx,-h+h*.115,h*.083,h*.098)[0]}};
 for(let k=0;k<n;k++){const cx=(k-(n-1)/2)*w,{b,hd}=one(cx,k+sd),v=k%2?cs[0]:cs[1];cu(c,[b],{color:v,to:mix(v,'#0a1330',.22),lift:h*.02,th:max(1.5,h*.012),rough:.5});cu(c,[hd],{color:v,to:mix(v,'#0a1330',.14),lift:h*.02,th:max(1.5,h*.012),rough:.4});if(line&&h>150){ln(c,[[[cx,-h*.76],[cx,-h*.36]]],mix(v,'#0a1330',.5),1.6,.35);c.save();c.globalAlpha=.4;c.fillStyle=mix(v,'white',.6);c.beginPath();c.ellipse(cx-h*.03,-h*.91,h*.02,h*.04,.4,0,7);c.fill();c.restore()}}
 for(let k=0;k<=n;k++){const x=(k-n/2)*w;ln(c,[[[x,-h*.61],[x,-h*.54]]],'#0a1330',1.6,.4)}fuzz(c,.4)},{res,lift:18});
// small root-filled molar for emblems
const icoTooth=(k=.4,{fill='#ef9149',lesion=0,o={}}={})=>art([-215*k,-330*k,235*k,470*k],c=>{c.scale(k,k);if(lesion){cu(c,[lob(lesion,.06,12,5,122,356)],{color:'#7c1022',lift:10,th:8});cu(c,[lob(lesion*.74,.06,12,9,118,350)],{color:'#c8302e',lift:6,th:5});cu(c,[lob(lesion*.44,.06,12,5,114,344)],{color:'#ff7a46',lift:4,th:4})}
 cu(c,D.lowerMolar,{color:'#fffaf0',to:'#e0c694',lift:16,th:11,rough:1,edge:.35});cu(c,[grow(G.svg(D.lowerMolar)[0],-14)],{color:'#fff',to:'#f0dfba',lift:0,th:0,a:.5});cu(c,D.lowerMolarDentin,{color:'#f2d9a4',to:'#cf9f5e',lift:0,th:0,rim:1.2});cu(c,D.lowerMolarPulp,{color:mix(fill,'white',.15),to:mix(fill,'rust',.3),lift:0,th:0,rim:1.4});fuzz(c,.4)},{res:min(3,.55/k*1.2),lift:12,...o});
const duskArt=()=>back(c=>{c.fillStyle=gr(c,0,500,0,1470,[[0,'#101a3e'],[.4,'#27407c'],[.62,'#7a5a86'],[.8,'#e0905a'],[1,'#f6c070']]);c.fillRect(-160,480,1400,1010);
 for(let i=0;i<8;i++){const R=760-i*86;cu(c,G.ellipse(540,1090,R*1.05,R*.8),{color:mix(ram(['#1c2f66','#4a4e8c','#b8706e','#f2a864','#ffdf9a'],i/7),'#101a3e',.12),lift:12,th:2.5,rough:1.6,a:.86})}
 for(let q=0;q<3;q++){const n=noise1(q+3),p=[[-160,1480]];for(let x=-160;x<=1240;x+=20)p.push([x,1010+q*52+n(x/170)*34]);p.push([1240,1480]);cu(c,[p],{color:['#b8706e','#8a5a80','#54467a'][q],to:'#1b2248',lift:14,th:3,rough:1.2})}fuzz(c,.5)},{res:.75});
const bannerArt=(yr,cold)=>art([-226,-250,232,268],c=>{const a=cold?['#dfe6f2','#93a6cc']:['#fff0cd','#e0b36a'],W=206;cu(c,[[[-W,-222],[W,-222],[W,164],[W*.5,190],[0,164],[-W*.5,190],[-W,164]]],{color:a[0],to:a[1],lift:0,th:5,rough:1.2,paint:g=>{for(let i=0;i<9;i++){const x=-W+i*W/4,h=g.createLinearGradient(x-30,0,x+30,0);h.addColorStop(0,'rgba(60,40,30,0)');h.addColorStop(.5,'rgba(60,40,30,.13)');h.addColorStop(.62,'rgba(255,255,255,.22)');h.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=h;g.fillRect(x-30,-230,60,470)}}});
 ln(c,[[[-W+14,-206],[W-14,-206],[W-14,154],[W*.5,177],[0,152],[-W*.5,177],[-W+14,154],[-W+14,-206]]],cold?'#3a5590':'#a8601e',3,.7);for(let i=0;i<27;i++){const x=-W+8+i*15.2,u=abs(((x+W)/(W))%1-.5)*2;ln(c,[[[x,190-26*u],[x+(i%2?2:-2),214-26*u]]],cold?'#6c86bc':'#c98a30',4,.95)}
 for(let q=0;q<4;q++)cu(c,G.rrect(-W-18,-240+q*3,2*W+36,30-q*7,10),{color:ram(['#4a2412','#8a4e26','#c98a4a','#ffe0ac'],q/3),lift:q?1:9,th:q?0:3});for(const d of[-1,1])cu(c,G.ellipse(d*(W+18),-226,13,19),{color:'#e2a63e',to:'#8a5614',lift:5,th:3});
 c.textAlign='center';c.font=font(122,800);c.textBaseline='alphabetic';const n=numC(c,yr,0,-98,118,cold);fuzz(c,.45)},{res:1.3,lift:30});
// numerals straight onto a sheet
const numC=(c,str,x,y,size,cold,cs=cold?['#4a6cb8','#24407e','#152650']:['#c9502e','#97261f','#5a1016'])=>{c.save();c.font=font(size,800);c.textAlign='center';c.textBaseline='alphabetic';for(let i=6;i>0;i--){c.fillStyle=cs[2];c.fillText(str,x+i*.4,y+i*.9)}c.fillStyle=gr(c,0,y-size*.7,0,y,[[0,cs[0]],[1,cs[1]]]);c.fillText(str,x,y);c.lineWidth=1.6;c.strokeStyle='rgba(255,240,214,.55)';c.strokeText(str,x-.6,y-.8);c.restore()};
{const t0=B.b4.t0-.18,w1=A('b4','One'),wL=A('b4','large'),wC=A('b4','cohort'),w2=A('b4','two'),wD=A('b4','different'),wA=A('b4','answers'),wY=A('b5','2009'),t1=A('b5','paper')+.06,g=shot(-.7,t0,t1);
 g.set(-1e8,{y:960}).to(t0,{y:0},.42,'out').sfx(t0,'whoosh',.6);
 const zoom=grp(g,{px:288,py:890}),L=(dx,dy)=>{const p=grp(zoom);p.set(-1e8,{x:-dx/2,y:-dy/2}).to(t0,{x:dx/2,y:dy/2},t1-t0,'lin');return p};
 L(10,0).add(duskArt());
 // rows unfold like a paper chain, far to near
 const rows=[[15,120,1068,['#7a5a8e','#8e6a9c'],.0],[12,164,1128,['#a26e8c','#b87e94'],.06],[9,216,1206,['#d09088','#e6a894'],.12],[7,268,1306,['#f2c088','#ffe0ae'],.18]];
 const rw=rows.map(([n,h,y,cs,d],i)=>{const p=L(20+i*14,0),q=dollRow(n,h,cs,{sd:i,res:h>200?1:1.3});q.set(-1e8,{x:540+(i%2?24:-30),y,sx:.06,sy:.9}).to(t0+.2+d,{sx:1,sy:1},.5,'back').sfx(t0+.2+d,'slide',.22).sway({x:4+i*2,period:4+i*.6,phase:i*.22});for(const[k,w]of[[0,wL],[1,wC]])q.to(w+i*.07,{y:y-14-i*2},.12,'out').to(w+.12+i*.07,{y},.3,'bounce');p.add(q);return q});
 // the two answers: the same picture, once tight, once slack
 const mk=(yr,cx,cold,t)=>{const p=L(26,0),b=grp(p,{x:cx,y:838,px:0,py:-250});b.add(bannerArt(yr,cold));const tt=icoTooth(.27);tt.set(-1e8,{x:-122,y:30});const hh=heartArt({o:{res:.62,lift:14}});hh.set(-1e8,{x:104,y:30,s:.262,rot:24});b.add(tt,hh);const h=thread(b,()=>[-122+32,30+90],on(hh,100,286,b),{w:9.5,sag:0});b.set(-1e8,{y:300,rot:cold?3:-3}).to(t,{y:838},.4,'back').to(t,{rot:0},.8,'spring').sfx(t+.08,'flip',.6).sway({rot:.7,period:3.6,phase:cold?.4:0});return{b,h,hh}};
 const a=mk('2009',288,false,w2-.16),b=mk('2020',792,true,w2+.02);
 a.h.to(wD,{wob:6},.05,'out').to(wD+.05,{wob:0},.7,'out');a.hh.to(wD,{rot:29},.12,'out').to(wD+.12,{rot:25},.4,'back');b.h.to(wD-.02,{sag:46},.5,'bounce').sfx(wD,'drop',.5);b.hh.to(wD,{rot:4},.5,'back');
 const pf=L(90,0);pf.add(dollRow(5,560,['#161230','#1d1739'],{sd:1,res:.5,line:false}));pf.kids[0].o.shadow=0;pf.kids[0].set(-1e8,{x:520,y:1700}).to(t0+.3,{y:1716},.6,'out');
 // on "2009" the camera goes to the first banner
 zoom.to(wY-.06,{s:1.9,x:250,y:70},.62,'io');
}

// ================= b5: a snapshot in time =================
const deskArt=()=>back(c=>{c.fillStyle='#1a0e12';c.fillRect(-160,480,1400,1010);const r=rng(8);for(let i=0;i<7;i++){const y=490+i*146,v=ram(['#4a2420','#5e3026','#3e1d1c','#54291f'],r());cu(c,G.rect(-170,y,1420,143),{color:v,to:mix(v,'#12060a',.45),lift:8,th:4,rough:.9,paint:g=>{for(let k=0;k<16;k++){const Y=y+6+k*8.6+r()*4,ph=r()*6,am=2+r()*5;ln(g,[[...Array(40)].map((_,j)=>[-170+j*37,Y+sin(j*.32+ph)*am])],k%3?'#1c0b0c':'#9a5a3c',1.2+r()*1.8,k%3?.45:.3)}if(r()<.7){const X=60+r()*960,Y=y+70;for(let k=0;k<6;k++){c.lineWidth=1.8;c.strokeStyle=`rgba(20,8,8,${.55-.05*k})`;c.beginPath();c.ellipse(X,Y,10+k*13,5+k*7,0,0,7);c.stroke()}}}})}rad(c,560,930,620,'255,180,110',.3);const v=c.createRadialGradient(540,930,360,540,930,860);v.addColorStop(0,'rgba(10,4,14,0)');v.addColorStop(1,'rgba(10,4,14,.82)');c.fillStyle=v;c.fillRect(-160,480,1400,1010);fuzz(c,.5)},{res:.8});
const PW=968,PH=706,PB=196,photoArt=()=>art([-PW/2-3,-PH/2-3,PW/2+8,PH/2+10],c=>{cu(c,G.rrect(-PW/2,-PH/2,PW,PH,12),{color:'#fbf3e0',to:'#e2cfa8',lift:0,th:7,rough:.7});ho(c,G.rrect(-PW/2+34,-PH/2+34,PW-68,PH-PB-34,6),{color:'#12304c',to:'#0b1a34',depth:12,rough:.4,paint:g=>{for(let i=0;i<7;i++)cu(g,[lob(560-i*76,.04,26,i+2,40,-90).map(([x,y])=>[x,-90+(y+90)*.66])],{color:ram(['#0d2440','#1a4a66','#3a7a88','#8ab4a4'],i/6*.86),lift:9,th:2,rough:1.2,a:.9})}});fuzz(c,.4)},{res:1.15,lift:46});
// a loupe on the front artery: plaque already narrows it
const loupeArt=(r=122)=>art([-r-26,-r-26,r+30,r+34],c=>{cu(c,G.ellipse(0,0,r+18),{color:'#f2c04c',to:'#8a5614',lift:0,th:6});M.foil(c,-r-20,-r-20,2*r+40,2*r+40,{angle:-40,a:.5});ho(c,G.ellipse(0,0,r),{color:'#7c1428',to:'#4a0a1a',depth:12,paint:g=>{for(let i=0;i<12;i++)ln(g,[cur([[-r,-r+i*24],[0,-r+i*24+14],[r,-r+i*24-6]])],'#c23a44',3,.3);const wall=[[10,-r-10],[2,-60],[-4,0],[2,60],[12,r+10]],wc=cur(wall),wx=y=>wc[round(clamp((y+r+10)/(2*r+20))*(wc.length-1))][0];cu(g,band(cur(wall),r*1.42),{color:'#b02c42',lift:9,th:3});cu(g,band(cur(wall),r*1.2),{color:'#f3a08c',lift:5,th:2});for(const d of[-1,1])ln(g,[cur(wall.map(([x,y])=>[x+d*r*.54,y]))],'#c8505c',2.4,.7);ho(g,band(cur(wall),r*.94),{color:'#a01424',to:'#6a0a18',depth:10});
  // blood squeezed past the plaque
  const pl=d=>loop([[.5,-.82],[.36,-.6],[.17,-.3],[.09,-.02],[.13,.26],[.3,.52],[.5,.78],[.54,.4],[.55,0],[.54,-.44]].map(([x,y])=>[wx(y*r)+d*x*r,y*r]));for(const d of[-1,1])for(const[k,v]of[[0,'#c08a34'],[1,'#e8b95a'],[2,'#fbe2a0'],[3,'#fff6d2']])cu(g,[pl(d).map(([x,y])=>[lerp(x,d*r*.4,k*.17),lerp(y,0,k*.19)])],{color:v,lift:4,th:1.6});for(let i=0;i<8;i++){const y=-104+i*30;cu(g,G.tf(G.ellipse(0,0,9,6.4),{x:wx(y),y,rot:i*40}),{color:'#ff6a5a',to:'#b01c28',lift:3,th:1.4})}}});c.save();c.globalAlpha=.5;c.lineWidth=7;c.strokeStyle='#fffbe8';c.beginPath();c.arc(0,0,r-14,3.5,4.5);c.stroke();c.restore();fuzz(c,.35)},{res:1.5,lift:26});
const flash=(t,d=.4)=>{const n=S.dyn((c,q)=>{const a=n.get('v',q);if(a<=.004)return;c.globalAlpha=a;c.fillStyle='#fffdf2';c.fillRect(-200,400,1500,1200)},{order:44,t0:t-.1,t1:t+d+.1});n.set(-1e8,{v:0}).to(t-.04,{v:1},.05,'lin').to(t+.03,{v:0},d,'out');return n};
{const wP=A('b5','paper'),wT=A('b5','tied'),wR=A('b5','root'),wK=A('b5','canals'),w6=A('b5','62%'),wH=A('b5','higher'),wE=A('b5','existing'),wC=A('b5','coronary'),wB=A('b5','but'),t0=wP+.0,g=shot(-.6,t0,wB+.5);flash(wP,.5);S.sfx(wP,'pop',.9);
 g.plane(16,0).add(deskArt());
 // older prints under it, a camera in front
 const pu=g.plane(26,0);for(const[x,y,r,s]of[[196,1236,14,.62],[930,716,-16,.6]]){const n=art([-PW/2,-PH/2,PW/2+8,PH/2+10],c=>{cu(c,G.rrect(-PW/2,-PH/2,PW,PH,12),{color:'#b9a27c',to:'#7a5f48',lift:0,th:7});ho(c,G.rrect(-PW/2+34,-PH/2+34,PW-68,PH-PB-34,6),{color:'#2a2138',to:'#160f22',depth:12});fuzz(c,.4)},{res:.6,lift:26});n.set(-1e8,{x,y,rot:r,s});pu.add(n)}
 const P=grp(g,{x:540,y:956,px:0,py:0});P.set(-1e8,{rot:-9,s:1.28,y:900}).to(t0,{rot:-3.2,s:1,y:956},.5,'out').to(t0+.5,{rot:-2.2},6,'lin');P.add(photoArt());
 const t1=molar(P,-316,-92,.6,{pulp:'orange'}),t2=molar(P,-84,-84,.6,{pulp:'orange'});[t1,t2].forEach((q,i)=>{const pp=q.parts.pulp,dk=S.paper(D.lowerMolarPulp,{color:'#5a3322',lift:0,thick:0,rim:0,shadow:0,plies:0});q.kids.splice(q.kids.indexOf(pp),0,dk);dk.parent=q;S.nodes=S.nodes.filter(z=>z!==dk);pp.o.dir='down';pp.set(-1e8,{wipe:0}).to(wR-.06+i*.16,{wipe:1},.5,'io').sfx(wR+i*.16,'tick',.4);const kc=q.kids[q.kids.length-1];kc.set(-1e8,{a:0,y:-26}).to(wK+.08+i*.12,{a:1,y:0},.24,'back');q.to(wR-.06+i*.16,{s:.63},.14,'out').to(wR+.1+i*.16,{s:.6},.34,'back')});
 const H=grp(P,{x:252,y:-90,s:.64,rot:22,px:0,py:0});H.add(heartArt({o:{lift:26,res:1.2}}),bindArt());const kn=knotArt(14);kn.set(-1e8,{x:70,y:268,s:.95,rot:10});H.add(kn);
 const c0=thread(P,on(t1,117,320,P),on(t2,-102,322,P),{w:13,grow:0}),c1=thread(P,on(t2,117,320,P),on(H,64,270,P),{w:15,grow:0});c0.to(wT-.1,{grow:1},.24,'lin');c1.to(wT+.12,{grow:1},.3,'out').to(wT+.42,{wob:7},.05,'out').to(wT+.47,{wob:0},.7,'out').sfx(wT,'tick',.5);H.to(wT+.4,{rot:27},.1,'out').to(wT+.5,{rot:23},.5,'back');
 const lp=grp(P,{x:378,y:-176,px:-70,py:60});const ll=loupeArt(108);lp.add(ll);lp.set(-1e8,{s:0}).to(wE-.1,{s:1},.42,'back').sfx(wE,'pop',.6).to(wC,{s:1.08},.12,'out').to(wC+.12,{s:1},.4,'back');
 H.to(wC,{s:.67},.1,'out').to(wC+.1,{s:.64},.34,'bounce').sfx(wC,'thud',.4);
 // 62% is pressed into the white border
 const n6=numArt('62%',186,{face:['#e2503a','#b3222c','#6e0f1e'],edge:['#4a0812','#26040a'],foil:.22,th:9,o:{lift:14}});n6.set(-1e8,{x:-232,y:300,s:2.1,a:0}).set(w6-.1,{a:1}).to(w6-.1,{s:1},.16,'in').sfx(w6+.05,'thud',1);P.add(n6);P.to(w6+.06,{y:966,s:1.012},.06,'out').to(w6+.12,{y:956,s:1},.4,'spring');
 const lb=tagArt('higher odds',50,{color:'#f7d987'});lb.set(-1e8,{x:760,y:240,rot:6}).to(wH-.08,{x:218,rot:-1.5},.42,'back').sfx(wH,'slide',.4);P.add(lb);
 const pf=g.plane(-60,0);pf.add(art([-160,1250,420,1560],c=>{cu(c,G.rrect(-140,1312,470,300,40),{color:'#0c0710',lift:0,th:0,rim:0});cu(c,G.ellipse(70,1420,128,128),{color:'#1a121f',lift:0,th:0,rim:0});cu(c,G.ellipse(70,1420,92,92),{color:'#2a2036',lift:0,th:0,rim:0});cu(c,G.rrect(-60,1274,130,60,16),{color:'#0c0710',lift:0,th:0,rim:0})},{blur:9,res:.45,shadow:0,a:.9}));
 // the print is swept off the desk
 g.kids.forEach(()=>0);P.to(wB-.04,{x:-900,rot:-26,y:760},.42,'in').sfx(wB,'whoosh',.7);
}
// ---- most teeth: an open mouth with exactly 25 of 32 teeth
const toothTop=(c,kind,w,h,v)=>{const cs=[mix(v,'#6b3f1c',.4),mix(v,'#b98a4a',.12),v,mix(v,'white',.45)];if(kind==='i'){cu(c,[loop([[-w/2,-h*.36],[0,-h*.5],[w/2,-h*.36],[w*.42,h*.4],[0,h*.5],[-w*.42,h*.4]])],{color:cs[1],to:cs[0],lift:7,th:4});cu(c,G.ellipse(0,-h*.12,w*.36,h*.2),{color:cs[3],to:cs[2],lift:3,th:1.4});return}
 const N=kind==='m'?14:12,out=G.smooth([...Array(N)].map((_,i)=>{const a=i/N*2*PI,q=kind==='m'?1+.07*cos(4*a):kind==='c'?1+.05*cos(2*a):1;return[cos(a)*w/2*q,sin(a)*h/2*q]}),true)[0];cu(c,[out],{color:cs[1],to:cs[0],lift:8,th:5});cu(c,[out.map(([x,y])=>[x*.84,y*.84])],{color:cs[2],to:cs[1],lift:4,th:2});
 if(kind==='c'){cu(c,G.ellipse(0,0,w*.2,h*.2),{color:cs[3],lift:3,th:1.4});return}
 const cp=kind==='m'?[[-.21,-.2],[.21,-.2],[-.21,.2],[.21,.2]]:[[0,-.23],[0,.23]];for(const[x,y]of cp)for(const[k,q]of[[.24,2],[.15,3]])cu(c,[lob(w*k*(kind==='m'?.92:1.25),.06,9,round(x*20+y*50+30),x*w,y*h)],{color:cs[q],lift:3,th:1.6});ln(c,kind==='m'?[cur([[-w*.34,h*.02],[0,-h*.03],[w*.34,h*.02]]),cur([[0,-h*.34],[w*.03,0],[-w*.02,h*.34]])]:[cur([[-w*.32,0],[0,h*.04],[w*.32,0]])],'#6b3f1c',3,.7)};
// 16 places a jaw, from one side to the other; the seven gaps are healed ridges
const KINDS=['m','m','m','p','p','c','i','i','i','i','c','p','p','m','m','m'],MW={m:78,p:54,c:50,i:46},MISS={up:[0,4,15],lo:[0,2,15,12]};
const arcPos=up=>{const W=KINDS.map(k=>MW[k]),tot=W.reduce((a,b)=>a+b,0),P=[];const cx=540,cy=up?1000:972,rx=430,ry=up?322:332,pt=u=>{const a=lerp(180+(up?8:-8),up?352:8,u)*DEG;return[cx+cos(a)*rx,cy+sin(a)*ry*(up?1:1)]};const L=[0];const n=400;for(let i=1;i<=n;i++){const a=pt((i-1)/n),b=pt(i/n);L.push(L[i-1]+hyp(b[0]-a[0],b[1]-a[1]))}let acc=0;W.forEach((w,i)=>{const s=(acc+w/2)/tot*L[n];acc+=w;let k=L.findIndex(v=>v>=s);const u=k/n,p=pt(u),q=pt(min(1,u+.004)),o=pt(max(0,u-.004));P.push({x:p[0],y:p[1],rot:Math.atan2(q[1]-o[1],q[0]-o[0])/DEG,w:w*L[n]/tot*.95,k:KINDS[i]})});return P};
const mouthArt=()=>back(c=>{c.fillStyle='#14040c';c.fillRect(-160,480,1400,1010);cu(c,G.rect(-170,480,1420,1010),{color:'#7c1c30',to:'#4a0c20',lift:0,th:0});for(const[k,v]of[[1.32,'#8e2438'],[1.2,'#a83046']])cu(c,[[...Array(80)].map((_,i)=>{const a=i/80*2*PI;return[540+cos(a)*430*k,986+sin(a)*338*k]})],{color:v,lift:14,th:4,rough:1.4});
 const ring=(o,q)=>[...Array(100)].map((_,i)=>{const a=i/100*2*PI;return[540+cos(a)*(430+o),986+sin(a)*(332+o)*q]});cu(c,[ring(62,1)],{color:'#e08a90',to:'#c4586a',lift:16,th:7,rough:1.3});cu(c,[ring(48,1)],{color:'#f2a8a4',to:'#d47480',lift:7,th:3,rough:1.2});
 ho(c,[ring(-52,1)],{color:'#6a1428',to:'#380818',depth:26,rough:1.2,paint:g=>{for(let i=0;i<5;i++)cu(g,[ring(-74-i*38,1)],{color:ram(['#5c1024','#430a1c','#2c0614','#1a040e'],i/4),lift:12,th:3,rough:1.3});
  // folds of the palate above, tongue below
  for(let i=0;i<5;i++)for(const d of[-1,1])ln(g,[cur([[540+d*12,744+i*34],[540+d*70,734+i*36],[540+d*(150-i*10),756+i*36]])],'#b84a58',9-i,.55,{taper:true,emboss:.2});ln(g,[[[540,712],[540,900]]],'#b84a58',5,.5);
  const tg=[[330,1300],[352,1186],[430,1118],[540,1100],[650,1118],[728,1186],[750,1300]];cu(g,[loop(tg.concat([[540,1340]]))],{color:'#c8505c',to:'#8a2438',lift:18,th:6});cu(g,[loop(tg.map(([x,y])=>[lerp(x,540,.13),lerp(y,1236,.13)]).concat([[540,1330]]))],{color:'#e07478',to:'#b03c4c',lift:7,th:3});const r=rng(6);for(let i=0;i<240;i++){g.fillStyle='rgba(255,190,180,.4)';g.beginPath();g.arc(360+r()*360,1130+r()*170,1.4+r()*1.6,0,7);g.fill()}ln(g,[[[540,1116],[538,1230]]],'#7c1c30',6,.5,{taper:true})}});
 for(const up of[true,false]){const P=arcPos(up),m=MISS[up?'up':'lo'];P.forEach((p,i)=>{c.save();c.translate(p.x,p.y);c.rotate((p.rot+(up?0:180))*DEG);if(m.includes(i)){cu(c,G.ellipse(0,0,p.w*.4,23),{color:'#d87884',to:'#b8505f',lift:4,th:3});cu(c,G.ellipse(-2,-2,p.w*.28,13),{color:'#f0a4a2',lift:2,th:1.4})}else ho(c,G.ellipse(0,2,p.w*.52,42),{color:'#8e2438',depth:8});c.restore()})}fuzz(c,.45)},{res:1});
{const wB=A('b5','but'),wO=A('b5','only'),wM=A('b5','most'),wR=A('b5','remained'),t0=wB-.3,t1=B.b6.t0+.2,g=shot(-.62,t0,t1);g.set(-1e8,{s:1.06}).to(wB,{s:1},1.8,'out');
 const pb=g.plane(14,0);pb.add(mouthArt());let n=0;const total=32-MISS.up.length-MISS.lo.length;if(total!==25)throw Error('teeth '+total);
 const lamp={};for(const k of Object.keys(MW)){lamp[k]=0}
 const order=[];for(const up of[true,false])arcPos(up).forEach((p,i)=>{if(!MISS[up?'up':'lo'].includes(i))order.push({...p,up,i})});
 order.sort((a,b)=>Math.atan2(a.y-986,a.x-540)-Math.atan2(b.y-986,b.x-540));
 order.forEach((p,k)=>{const h=p.k==='m'?86:p.k==='p'?74:p.k==='c'?66:48,mk=v=>art([-p.w/2-12,-h/2-12,p.w/2+14,h/2+18],c=>toothTop(c,p.k,p.w,h,v),{res:1.3,lift:12}),a=mk('#cdb490'),b=mk('#ffe9b4'),q=grp(pb,{x:p.x,y:p.y,rot:p.rot+(p.up?0:180),px:0,py:0});q.add(a,b);b.set(-1e8,{a:0});const t=wO+.1+k*.036;b.to(t,{a:1},.08,'lin');q.to(t,{s:1.2},.08,'out').to(t+.08,{s:1.04},.26,'back');if(k%3===0)S.sfx(t,'tick',.35)});
 const num=numArt('25+',250,{o:{lift:30}});num.set(-1e8,{x:530,y:1052,s:.5,a:0}).set(wM-.12,{a:1}).to(wM-.12,{s:1},.34,'back').sfx(wM,'thud',.8);g.add(num);const tg=tagArt('teeth',54,{hole:false});tg.set(-1e8,{x:540,y:1138,s:0}).to(wM+.16,{s:1},.3,'back');g.add(tg);
}

// ================= b6: the same people, sixteen years of film =================
const VEL=['#2a0710','#5c0e1e','#8e1a2c','#b82c3a','#d8505a'];
const curtainArt=()=>art([0,520,700,1480],c=>{const r=rng(4);cu(c,G.rect(0,520,690,960),{color:VEL[0],lift:0,th:0});let x=0,i=0;while(x<690){const w=52+r()*34;for(let q=0;q<4;q++){const k=1-q*.24,sway=8*sin(i*1.7);cu(c,band([...Array(20)].map((_,j)=>[x+w/2-q*3+sin(j*.3+i)*sway*.4,520+j*50.6]),u=>w*k*(.94+.06*sin(u*7+i))),{color:VEL[min(4,q+1)],to:mix(VEL[min(4,q+1)],'#12040a',.45),lift:q?4:12,th:q?1:3,rough:1})}x+=w*.86;i++}
 for(let k=0;k<46;k++){const X=k*15.4;ln(c,[[[X,1330],[X+(k%2?3:-3),1372]]],k%2?'#f2bf47':'#b87a1e',5,.95)}cu(c,G.rect(0,1306,690,26),{color:'#f2bf47',to:'#a86a1c',lift:6,th:3});M.foil(c,0,1306,690,26,{angle:-20,a:.4});fuzz(c,.5)},{res:.85,lift:30});
const SCR={x:76,y:560,w:928,h:592};
const hallArt=()=>back(c=>{c.fillStyle=gr(c,0,480,0,1470,[[0,'#160a18'],[1,'#07040c']]);c.fillRect(-160,480,1400,1010);for(let i=0;i<14;i++)cu(c,G.rect(-160+i*102,480,98,1000),{color:mix('#2c1424','#1a0a18',(i%2)*.7),to:'#0a050e',lift:6,th:2,rough:.8});cu(c,G.rrect(SCR.x-34,SCR.y-30,SCR.w+68,SCR.h+64,16),{color:'#c98a30',to:'#6b4212',lift:22,th:8});M.foil(c,SCR.x-34,SCR.y-30,SCR.w+68,SCR.h+64,{angle:-30,a:.45});cu(c,G.rrect(SCR.x-20,SCR.y-20,SCR.w+40,SCR.h+42,12),{color:'#2a1018',lift:3,th:2});
 ho(c,G.rect(SCR.x,SCR.y,SCR.w,SCR.h),{color:'#fff6dc',to:'#ecd9b0',depth:14,rough:.4,paint:g=>{for(let i=0;i<6;i++)cu(g,[lob(620-i*92,.03,28,i+5,540,840).map(([x,y])=>[x,840+(y-840)*.66])],{color:ram(['#e6d2a8','#f4e4c0','#fff8e4'],i/5),lift:7,th:2,rough:1.1,a:.85})}});fuzz(c,.45)},{res:.85});
// one row of the audience from behind: seat, shoulders, head, a rim of light from the screen
const audArt=(n,w,h,cs,sd,res)=>art([-n*w/2-10,-h-10,n*w/2+10,220],c=>{const r=rng(sd);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*w,k=.92+r()*.16,hr=h*.2*k,hy=-h*.72*k,hv=mix(cs[0],cs[1],r()),sty=floor(r()*4),rimL=(p,a=.75)=>{c.save();trace(c,[p]);c.clip();c.lineWidth=h*.022;c.strokeStyle='#ffe3a8';c.globalAlpha=a;c.translate(0,h*.008);trace(c,[p]);c.stroke();c.restore()};
  const sh=loop([[x-w*.44,140],[x-w*.42,-h*.2],[x-w*.3,-h*.36],[x-w*.1,-h*.42],[x+w*.1,-h*.42],[x+w*.3,-h*.36],[x+w*.42,-h*.2],[x+w*.44,140]]);cu(c,[sh],{color:hv,to:'#08050e',lift:h*.04,th:3,rough:.9,rim:.4});rimL(sh);cu(c,G.rect(x-h*.07,-h*.56,h*.14,h*.2),{color:hv,lift:0,th:0,rim:0});
  const hd=G.ellipse(x,hy,hr*.86,hr)[0];if(sty===1){const b=G.ellipse(x,hy-hr*1.05,hr*.4)[0];cu(c,[b],{color:hv,lift:4,th:2,rim:.4});rimL(b)}if(sty===2){const b=loop([[x-hr*1.02,hy+hr*1.1],[x-hr*.98,hy-hr*.2],[x-hr*.5,hy-hr*.98],[x,hy-hr*1.1],[x+hr*.5,hy-hr*.98],[x+hr*.98,hy-hr*.2],[x+hr*1.02,hy+hr*1.1],[x,hy+hr*1.24]]);cu(c,[b],{color:hv,lift:5,th:2,rim:.4});rimL(b)}else{for(const d of[-1,1])cu(c,G.ellipse(x+d*hr*.86,hy+hr*.1,hr*.16,hr*.24),{color:hv,lift:2,th:1,rim:.4});cu(c,[hd],{color:hv,to:mix(hv,'#08050e',.5),lift:6,th:2,rim:.4});rimL(hd)}
  const st=loop([[x-w*.46,220],[x-w*.47,h*.02],[x-w*.36,-h*.1],[x,-h*.13],[x+w*.36,-h*.1],[x+w*.47,h*.02],[x+w*.46,220]]);cu(c,[st],{color:cs[2],to:'#14040a',lift:h*.05,th:4,rough:.9});rimL(st,.4);for(const d of[-1,0,1])cu(c,G.ellipse(x+d*w*.22,h*.12,h*.018),{color:'#c98a30',lift:2,th:1})}fuzz(c,.4)},{res,lift:26});
// time runs along both edges of the film
const holes=(y,dir)=>S.dyn((c,t)=>{const v=S._film(t)*dir;c.save();c.beginPath();c.rect(SCR.x,y-18,SCR.w,36);c.clip();c.fillStyle='#2a1a26';c.fillRect(SCR.x,y-18,SCR.w,36);for(let i=-1;i<20;i++){const x=SCR.x+(((i*50+v)%1000)+1000)%1000-30;c.fillStyle='#fff6dc';c.beginPath();c.roundRect(x,y-10,28,20,5);c.fill();c.fillStyle='rgba(120,70,30,.35)';c.fillRect(x+2,y-10,24,3)}c.restore()},{});
{const wF=A('b6','Followed'),wN=A('b6','nearly'),wY=A('b6','years'),wS=A('b6','same'),wC=A('b6','cohort'),w0=A('b6','no'),wL=A('b6','link'),wW=A('b6','new'),wH=A('b6','heart'),t0=B.b6.t0-.36,t1=B.b7.t0+.3,open=t0+.36,g=shot(-.5,t0,t1);
 const hall=grp(g,{px:540,py:860});hall.set(-1e8,{a:0,s:1.05}).set(open,{a:1}).to(open,{s:1},1.4,'out');
 const vk=[[wN-.1,0],[wY+.25,1]];S._film=t=>{const u=clamp((t-vk[0][0])/(vk[1][0]-vk[0][0]));return 1900*E.io(u)+max(0,t-open)*26};
 hall.add(hallArt(),holes(SCR.y+58,-1),holes(SCR.y+SCR.h-22,-1));
 // film leader: a hand sweeps the years away
 hall.add(S.dyn((c,t)=>{const u=clamp((t-wN+.1)/(wY+.35-wN)),q=n1.get('v',t);if(q<=0)return;c.globalAlpha=q*.55;const x=540,y=812;c.fillStyle='#c9a25c';c.beginPath();c.moveTo(x,y);c.arc(x,y,182,-PI/2,-PI/2+u*4*2*PI%(2*PI)+.001);c.fill();c.globalAlpha=q*.8;c.strokeStyle='#8a5a2a';c.lineWidth=4;for(const r of[182,160]){c.beginPath();c.arc(x,y,r,0,7);c.stroke()}c.lineWidth=2.5;c.beginPath();c.moveTo(SCR.x,y);c.lineTo(SCR.x+SCR.w,y);c.moveTo(x,SCR.y);c.lineTo(x,SCR.y+SCR.h);c.stroke()},{}));const n1=S.group({});n1.set(-1e8,{v:1}).to(wY+.3,{v:0},.3,'out');
 const tt=molar(hall,236,848,.6,{pulp:'orange'});const H=grp(hall,{x:838,y:850,s:.56,rot:24,px:0,py:0});H.add(heartArt({o:{lift:24,res:1.1}}),bindArt());const kn=knotArt(14);kn.set(-1e8,{x:70,y:268,s:.95,rot:10});H.add(kn);
 const c0=thread(hall,on(tt,117,322,hall),on(H,64,270,hall),{w:15});c0.to(w0-.02,{sag:88},.62,'bounce').sfx(w0,'drop',.7);H.to(w0,{rot:9},.5,'back');tt.to(w0,{rot:-1},.3,'io');
 const ct=S.counter({size:158,color:'blue',from:0,dp:1,lift:12});ct.set(-1e8,{x:528,y:770}).to(wN-.1,{v:15.8},wY+.3-wN,'io').to(wY+.3,{s:1.1},.1,'out').to(wY+.4,{s:1},.3,'back').sfx(wY+.3,'thud',.6);hall.add(ct);
 const l1=tagArt('years',50,{hole:false,color:'#dfe6f2',edge:'#4a6cb8',ink:'#152650'}),l2=tagArt('median follow-up',36,{hole:false,color:'#fff3d6'});l1.set(-1e8,{x:528,y:894,s:0}).to(wY,{s:1},.3,'back');l2.set(-1e8,{x:528,y:966,s:0}).to(wY+.3,{s:1},.3,'back');hall.add(l1,l2);
 for(let k=0;k<3;k++){const t=[wW,wH,wH+.62][k];H.to(t,{s:.592},.1,'out').to(t+.1,{s:.56},.34,'bounce')}S.sfx(wH,'thud',.45);
 const cl=curtainArt(),cr=same(art([0,0,1,1],()=>{},{lift:30}),cl);for(const[n,d]of[[cl,1],[cr,-1]]){n.px=0;n.py=960;n.set(-1e8,{x:d>0?-760:1840,sx:d*1,y:0}).to(t0,{x:d>0?-130:1210},.32,'out').to(open,{sx:d*.26,x:d>0?-92:1172},.62,'io');g.add(n)}S.sfx(t0,'slide',.7);S.sfx(open,'whoosh',.5);
 const a1=audArt(8,150,190,['#2a1c34','#3a2440','#4a1020'],5,1),a2=audArt(5,290,360,['#150c1c','#1f1226','#2c0a16'],9,.8);const pa=g.plane(-30,0),pc=g.plane(-70,0);pa.add(a1);pc.add(a2);a1.set(-1e8,{x:556,y:1500}).to(open-.1,{y:1290},.6,'back');a2.set(-1e8,{x:520,y:1880}).to(open,{y:1522},.7,'out');
 a1.to(wS,{y:1268},.16,'out').to(wS+.16,{y:1290},.4,'bounce');a2.to(wC-.02,{y:1500},.16,'out').to(wC+.14,{y:1522},.4,'bounce');
}

// ================= b7: at the foramen =================
const AX={x:356,y:884,s:1.3};
const qRing=(r=118)=>art([-r-20,-r-20,r+20,r+20],c=>{for(let i=0;i<18;i++){const a0=i/18*2*PI,p=[...Array(7)].map((_,j)=>{const a=a0+j/6*.21;return[cos(a)*r,sin(a)*r]});cu(c,band(p,13),{color:'#ffdf85',to:'#c0801f',lift:5,th:3,rough:.4})}},{res:1.6,lift:12});
const chestSide=()=>art([660,480,1260,1490],c=>{const e=torn(742,20,17),p=[[1260,480]];for(let y=480;y<=1490;y+=22)p.push([e(y),y]);p.push([1260,1490]);p.splice(1,0,[e(480),480]);cu(c,[p],{color:'#d8e4fb',to:'#8fa6d6',lift:30,th:7,rough:1.4});cu(c,[p.map(([x,y])=>[x<1200?x+13:x,y])],{color:'#4a68ac',to:'#2c437c',lift:7,th:3,rough:1.3});cu(c,[p.map(([x,y])=>[x<1200?x+26:x,y])],{color:'#1f3468',to:'#0f1a3c',lift:8,th:3,rough:1.2,paint:g=>{for(let i=0;i<7;i++){const Y=560+i*138,q=cur([[1300,Y-60],[1120,Y-40],[930,Y+10],[800,Y+90],[740,Y+190]]);for(let k=0;k<3;k++)cu(g,band(q.map(([x,y])=>[x-k*3,y-k*5]),u=>46*(1-k*.28)),{color:mix(ram(RIBC,k/3),'#0f1a3c',.52),lift:k?4:14,th:k?1.5:4})}}});fuzz(c,.45)},{res:.95,lift:40});
{const wB=A('b7','Both'),wP=A('b7','papers'),wR=A('b7','root'),wK=A('b7','canals'),wT=A('b7','though'),wC=A('b7','Cohorts'),wO=A('b7','looked'),wL=A('b7','lesions'),wS=A('b7','split'),t0=B.b7.t0-.02,t1=B.b8.t0+.1,g=shot(-.4,t0,t1+.36);
 // iris out of the projected tooth
 maskIn(g,(c,t)=>{c.beginPath();c.arc(236,1040,6+E.io(clamp((t-t0)/.5))*1250,0,7)});S.sfx(t0,'whoosh',.5);
 const z=grp(g,{px:AX.x+60,py:1100});z.set(-1e8,{s:1.22}).to(t0,{s:1},.9,'out').to(wC-.1,{x:-14},.6,'io');const pb=grp(z);
 const ap=K.apex(S,{x:AX.x,y:AX.y,s:AX.s,w:1440,h:800,curve:.35,fill:.98,fillColor:'orange',seed:5,pulp:'#3a1d14'});pb.add(ap);const pf=ap.parts.fill;pf.set(-1e8,{wipe:.0}).to(wR-.12,{wipe:1},.62,'io').sfx(wR,'slide',.35);
 const F=ap.at.foramen,FX=AX.x+F[0]*AX.s,FY=AX.y+F[1]*AX.s;
 const gg=glowOn(pb,AX.x+20,AX.y-120,360,'255,170,80',.6);gg.set(-1e8,{v:0}).to(wR,{v:1},.3,'out').to(wK+.3,{v:.25},.6,'io');
 const vg=S.dyn(c=>{const h=c.createRadialGradient(FX,FY-120,240,FX,FY-120,900);h.addColorStop(0,'rgba(20,8,12,0)');h.addColorStop(1,'rgba(16,6,14,.8)');c.fillStyle=h;c.fillRect(-300,300,1700,1300)},{});pb.add(vg);
 // nobody asked what was here
 const rg=qRing(116),q=numArt('?',170,{o:{lift:16}});const Q=grp(z,{x:FX+14,y:FY+58,px:0,py:0});Q.add(rg,q);q.set(-1e8,{y:60});rg.sway({rot:2,period:3});Q.set(-1e8,{s:0}).to(wT-.1,{s:1},.36,'back').sfx(wT,'pop',.6).to(wL-.2,{s:0},.22,'in');
 // the bone is eaten away in steps and the lesion fills it
 const bed=art([-250,-250,250,250],c=>{const h=c.createRadialGradient(0,0,90,0,0,245);h.addColorStop(0,'rgba(150,24,20,.9)');h.addColorStop(.6,'rgba(190,50,28,.42)');h.addColorStop(1,'rgba(200,80,40,0)');c.fillStyle=h;c.fillRect(-250,-250,500,500);for(const[k,v,w]of[[1.13,'#8a5228','#5d2f18'],[1.03,'#5a1f1a','#2c0c10']])ho(c,[lob(158*k,.05,17,round(k*9))],{color:v,to:w,depth:14})},{res:1.2,shadow:0});const ls=lesionArt(150,{seed:9,o:{lift:20}});const Lg=grp(z,{x:FX+16,y:FY+64,px:0,py:0});Lg.add(bed);const lg=glowOn(Lg,0,0,300,'255,90,44',.6,{per:1.3});Lg.add(ls);Lg.set(-1e8,{s:0}).to(wL-.1,{s:1.06},.42,'back').to(wL+.32,{s:1},.3,'io').sfx(wL,'pop',.8);
 // four cohorts, four hearts
 const cs=grp(g);cs.set(-1e8,{x:560}).to(wC-.12,{x:0},.5,'out').sfx(wC-.1,'slide',.6);cs.add(chestSide());
 const hs0=heartArt({o:{res:.55,lift:14}}),hs=[704,866,1034,1200].map((y,i)=>{const n=i?same(art([0,0,1,1],()=>{},{lift:14}),hs0):hs0;n.set(-1e8,{x:948+(i%2?26:-8),y:y-10,s:.262,rot:i<2?30:18}).sway({rot:1.6,period:3+i*.3,phase:i*.2});cs.add(n);n.set(wO+i*.06,{}).to(wO+i*.06,{s:.29},.1,'out').to(wO+.1+i*.06,{s:.262},.3,'back');return n});
 const cords=hs.map((h,i)=>{const n=thread(g,t=>{const p=on(Lg,90,-30+i*24,g)(t);return p},on(h,116,280,g),{w:12.5,seed:i*2,grow:0,sag:i<2?40:26});n.to(wL+.16+i*.05,{grow:1},.3,'out');return n});
 cords.forEach((n,i)=>{const t=wS-.03+(i%2)*.05;if(i<2){n.to(t,{sag:0},.14,'in').to(t+.14,{wob:9},.04,'out').to(t+.18,{wob:0},.7,'out');hs[i].to(t+.1,{rot:40},.1,'out').to(t+.2,{rot:35},.4,'back')}else{n.to(t,{sag:i===2?116:92},.55,'bounce');hs[i].to(t,{rot:4},.5,'back')}});S.sfx(wS,'snip',.8);
 // dive into the red
 Lg.to(t1-.44,{s:.94},.08,'out').to(t1-.36,{s:9.5,x:540,y:1000},.36,'in');cs.to(t1-.36,{x:700},.3,'in');cords.forEach(n=>n.to(t1-.36,{grow:0},.14,'in'));S.sfx(t1-.34,'whoosh',.6);maskOut(g);
}

// ================= b8: in the blood, one level drops =================
const VC=[540,850];
const veinArt=()=>art([-140,430,1220,1470],c=>{c.fillStyle='#22040e';c.fillRect(-160,410,1400,1080);const r=rng(17);
 for(let i=0;i<10;i++){const R=900-i*84,cs=['#3a0815','#520c1c','#6c1224','#86182c','#a02234','#b8303c','#cc4444','#de6250','#ee8a66','#ffba8a'],q=lob(R,.028,34,i+3,0,0).map(([x,y])=>[VC[0]+x+(i-9)*3,VC[1]+y*.8]);cu(c,[q],{color:cs[i],to:mix(cs[i],'#22040e',.42),lift:20-i,th:4,rough:1.5,paint:g=>{if(i>7)return;const n=round(R*2*PI/92),q0=(R-46)/R;for(let k=0;k<n;k++){const a=(k+.5*(i%2)+r()*.3)/n*2*PI,X=VC[0]+cos(a)*R*q0,Y=VC[1]+sin(a)*R*q0*.8;c.save();g.translate(X,Y);g.rotate(Math.atan2(sin(a)*.8,cos(a))+PI/2);cu(g,G.ellipse(0,0,15,6.5),{color:mix(cs[i],'#ffc0a0',.24),lift:2.4,th:1.2});cu(g,G.ellipse(-1,-1,7,3),{color:mix(cs[i],'#3a0815',.4),lift:0,th:0,rim:0});ln(g,[[[46,-30],[40,0],[46,30]]],mix(cs[i],'#ffd0b0',.4),1.8,.4);c.restore()}}})}
 rad(c,VC[0],VC[1],520,'255,200,140',.6);const v=c.createRadialGradient(540,860,330,540,860,880);v.addColorStop(0,'rgba(20,2,10,0)');v.addColorStop(1,'rgba(20,2,10,.7)');c.fillStyle=v;c.fillRect(-160,410,1400,1080);fuzz(c,.5)},{res:.75,lift:0,shadow:0});
const redCell=(r,o={})=>art([-r*1.1,-r*.86,r*1.12,r*.9],c=>{const e=(k,dx=0,dy=0)=>[lob(r*k,.02,14,3).map(([x,y])=>[x+dx,y*.74+dy])];cu(c,e(1),{color:'#a81a28',to:'#6a0c1c',lift:0,th:r*.09,rough:.6});cu(c,e(.9,-r*.02,-r*.03),{color:'#d43a38',to:'#a81a28',lift:r*.04,th:1.5});cu(c,e(.76,-r*.03,-r*.04),{color:'#ee5a4a',to:'#c02c30',lift:r*.04,th:1.5});ho(c,e(.54,0,0),{color:'#b01e2a',to:'#7c101e',depth:r*.1});cu(c,e(.38,r*.02,r*.03),{color:'#c22c32',to:'#9a1826',lift:2,th:0});c.globalAlpha=.6;ln(c,[cur([[-r*.74,-r*.2],[-r*.5,-r*.48],[-r*.1,-r*.62]])],'#ffc8b0',r*.05,.8,{taper:true});c.globalAlpha=1;fuzz(c,.4)},{res:min(1.6,140/r),lift:16,...o});
// each marker in the shape it really has: CRP five rings, IL-6 four rods, TNF three lobes, IL-1 beta one barrel of strands
const MKC=[['#8a4a08','#e89a28','#ffd77a'],['#123a6a','#3f86cf','#a9d4fb'],['#4a1f6a','#9a5fc4','#dcb6f2'],['#0f4a3a','#3fa884','#a8e6c8']];
const mol=(c,k,x,y,r,rot)=>{const[a,b,h]=MKC[k];c.save();c.translate(x,y);c.rotate(rot);const L=r*.12;if(k===0){for(let i=0;i<5;i++){const q=i/5*2*PI;cu(c,G.ellipse(cos(q)*r*.6,sin(q)*r*.6,r*.43),{color:b,to:a,lift:L,th:2,rough:.2});cu(c,G.ellipse(cos(q)*r*.58-r*.05,sin(q)*r*.58-r*.07,r*.24),{color:h,lift:0,th:0,rim:0})}cu(c,G.ellipse(0,0,r*.2),{color:'#5a2a08',lift:0,th:0,rim:0})}
 else if(k===1){for(let i=0;i<4;i++){c.save();c.translate((i-1.5)*r*.44,(i%2?.12:-.12)*r);c.rotate((i%2?.14:-.14));cu(c,G.rrect(-r*.2,-r*.8,r*.4,r*1.6,r*.2),{color:b,to:a,lift:L,th:2,rough:.2});cu(c,G.rrect(-r*.12,-r*.66,r*.12,r*1.2,r*.06),{color:h,lift:0,th:0,rim:0});c.restore()}}
 else if(k===2){for(let i=0;i<3;i++){const q=(i/3+.083)*2*PI;cu(c,G.ellipse(cos(q)*r*.46,sin(q)*r*.46,r*.52),{color:b,to:a,lift:L,th:2,rough:.2});cu(c,G.ellipse(cos(q)*r*.44-r*.08,sin(q)*r*.44-r*.1,r*.28),{color:h,lift:0,th:0,rim:0})}cu(c,G.ellipse(0,0,r*.2),{color:a,lift:0,th:0,rim:0})}
 else{cu(c,G.ellipse(0,0,r*.92),{color:b,to:a,lift:L,th:2,rough:.4});for(let i=0;i<6;i++){c.save();c.rotate(i*PI/3);cu(c,G.rrect(r*.24,-r*.13,r*.58,r*.26,r*.12),{color:h,lift:1.5,th:1,rim:.4});c.restore()}cu(c,G.ellipse(0,0,r*.22),{color:a,lift:0,th:0,rim:0})}c.restore()};
const TW=98,TX=[156,412,668,924],LV=742,columnArt=k=>art([-TW+6,-26,TW-6,430],c=>{const L=[MKC[k][2],MKC[k][1],MKC[k][0]],W=TW-10;c.fillStyle=gr(c,0,0,0,430,[[0,mix(L[1],'#fff0c8',.52)],[.5,mix(L[1],'#6a2010',.12)],[1,mix(L[2],'#22040e',.3)]]);c.beginPath();c.ellipse(0,2,W,17,0,PI,0);c.lineTo(W,430);c.lineTo(-W,430);c.closePath();c.fill();c.save();c.clip();const r=rng(k*7+3),R=27;for(let j=0;j<10;j++)for(let i=-2;i<=2;i++){const x=i*42+(j%2?21:0)+(r()-.5)*12,y=46+j*42+(r()-.5)*12;if(abs(x)>W+8)continue;mol(c,k,x,y,R*(.86+r()*.22),r()*6)}const g=c.createLinearGradient(-W,0,W,0);g.addColorStop(0,'rgba(20,4,10,.42)');g.addColorStop(.2,'rgba(20,4,10,0)');g.addColorStop(.75,'rgba(20,4,10,0)');g.addColorStop(1,'rgba(20,4,10,.5)');c.fillStyle=g;c.fillRect(-W,-30,2*W,470);c.restore();
 cu(c,G.ellipse(0,2,W,17),{color:mix(L[0],'#fff8e0',.4),to:L[0],lift:3,th:2,rough:.3});cu(c,G.ellipse(-8,0,W*.7,10),{color:mix(L[0],'#ffffff',.66),lift:0,th:0,rim:.5});fuzz(c,.35)},{res:1.3,lift:0,shadow:0});
const glassBack=()=>art([-TW-4,560,TW+4,1200],c=>{c.fillStyle='rgba(30,8,24,.5)';c.beginPath();c.roundRect(-TW,580,2*TW,640,[8,8,TW,TW]);c.fill();c.lineWidth=4;c.strokeStyle='rgba(200,224,255,.5)';c.stroke()},{res:1,lift:20});
const glassFront=k=>art([-TW-4,560,TW+4,1200],c=>{c.save();c.beginPath();c.roundRect(-TW,580,2*TW,640,[8,8,TW,TW]);c.clip();for(const[x,w,a]of[[-TW+13,20,.42],[-TW+42,6,.34],[TW-26,9,.26],[TW-10,5,.4]]){const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.4,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x,600,w,600)}if(k===0){const r=rng(5);for(let i=0;i<26;i++){c.fillStyle='rgba(255,214,130,.0)';c.fillRect(0,0,0,0)}}c.restore();c.lineWidth=3;c.strokeStyle='rgba(235,245,255,.62)';c.beginPath();c.roundRect(-TW+2,582,2*TW-4,640,[8,8,TW,TW]);c.stroke()},{res:1.2,lift:0,shadow:0});
const stopper=k=>art([-TW-16,470,TW+20,612],c=>{const[a,b,h]=MKC[k];cu(c,G.rrect(-TW-8,496,2*TW+16,100,16),{color:mix(b,'white',.1),to:a,lift:10,th:7,rough:.6});for(let i=0;i<23;i++){const u=-1+i/11,x=sin(u*1.42)*(TW+2);cu(c,G.rrect(x-3.4*cos(u*1.3)-1,508,6.8*cos(u*1.3)+2,76,3),{color:h,to:b,lift:2,th:0,rim:.4,a:.8})}cu(c,G.rrect(-TW-10,486,2*TW+20,24,11),{color:h,to:b,lift:4,th:2});fuzz(c,.4)},{res:1.2,lift:14});
const wrapLabel=(str,k)=>art([-TW-5,980,TW+6,1106],c=>{cu(c,G.rect(-TW-2,986,2*TW+4,108),{color:'#fffaf0',to:'#e2d3b2',lift:5,th:3,rough:.7,paint:g=>{g.fillStyle=MKC[k][1];g.fillRect(-TW-6,986,2*TW+12,15);for(let i=0;i<20;i++){g.fillStyle='rgba(60,40,30,.55)';g.fillRect(-TW+16+i*8.6,1076,i%3?2.4:5,12)}const h=g.createLinearGradient(-TW,0,TW,0);h.addColorStop(0,'rgba(60,20,20,.34)');h.addColorStop(.2,'rgba(255,255,255,.2)');h.addColorStop(.7,'rgba(255,255,255,0)');h.addColorStop(1,'rgba(50,16,20,.4)');g.fillStyle=h;g.fillRect(-TW-6,980,2*TW+12,120)}});c.font=font(56,800);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#2a1016';c.fillText(str,0,1059);fuzz(c,.3)},{res:1.5,lift:8});
const rackArt=()=>art([-160,1090,1240,1480],c=>{cu(c,G.rect(-170,1112,1420,380),{color:'#7a3a22',to:'#2c100c',lift:26,th:6,rough:1.2,paint:g=>{for(let i=0;i<24;i++){const y=1120+i*13;ln(g,[[...Array(36)].map((_,j)=>[-170+j*41,y+sin(j*.3+i*.7)*5])],i%3?'#2c100c':'#c9783c',1.6,i%3?.4:.3)}}});cu(c,G.rect(-170,1104,1420,24),{color:'#c9783c',to:'#8a4a26',lift:6,th:3,rough:1});M.foil(c,-170,1104,1420,24,{angle:-20,a:.3});for(const x of TX){cu(c,'M'+(x-TW-18)+' 1128 C'+(x-TW+4)+' 1166 '+(x+TW-4)+' 1166 '+(x+TW+18)+' 1128Z',{color:'#a85c30',to:'#6a321c',lift:4,th:3})}fuzz(c,.5)},{res:.95,lift:30});
{const wC=A('b8','C-reactive'),wP=A('b8','protein'),wF=A('b8','fell'),wT=A('b8','treatment'),wM=A('b8','meta-analysis'),wO=A('b8','Other'),wI=A('b8','inflammatory'),wK=A('b8','markers'),wD=A('b8',"didn't"),wc=A('b8','clearly'),wg=A('b8','change'),t0=B.b8.t0+.02,t1=B.b9.t0+.12,g=shot(-.3,t0,t1);
 maskIn(g,(c,t)=>{c.beginPath();c.arc(540,1000,8+E.io(clamp((t-t0)/.4))*1250,0,7)});
 const z=grp(g,{px:540,py:900});z.set(-1e8,{s:1.12}).to(t0,{s:1},.7,'out');
 const pb=grp(z);pb.set(-1e8,{s:1.1}).to(t0,{s:1},t1-t0,'lin');pb.px=540;pb.py=850;pb.add(veinArt());
 // red cells rush out of the vessel towards us
 const c0=redCell(70);[...Array(11)].forEach((_,i)=>{const n=i?same(art([0,0,1,1],()=>{},{lift:16}),c0):c0,a=i*2.4+.5,pr=2.9,ph=i/11*pr;for(let k=-1;k<5;k++){const t=t0-ph+k*pr;n.set(t,{x:VC[0]+cos(a+k)*46,y:VC[1]+sin(a+k)*34,s:.1,rot:i*50+k*70}).to(t,{x:VC[0]+cos(a+k)*820,y:VC[1]+sin(a+k)*640,s:1.7,rot:i*50+k*70+80},pr,'in')}pb.add(n)});
 // four samples in a rack
 const names=['CRP','IL-6','TNF-α','IL-1β'],pt=g.plane(-10,0),cols=[],tubes=names.map((nm,k)=>{const q=grp(pt,{x:TX[k],y:0,px:0,py:1120}),co=columnArt(k);co.set(-1e8,{x:0,y:LV});const sw=grp(q);sw.add(glassBack(),co,glassFront(k));q.add(stopper(k),wrapLabel(nm,k));cols.push(co);return q});
 pt.add(rackArt());
 for(let k=0;k<4;k++)cols[k].sway({y:1.6,period:2.4,phase:k*.2});
 // the level before treatment, one gold line across all four
 const L0=S.dyn((c,t)=>{const u=clamp(L0.get('v',t));if(u<=0)return;const e=lerp(-10,1096,u);for(let i=0;i<40;i++){const x=-10+i*28;if(x>e)break;cord(c,[[x,LV],[min(e,x+16),LV]],8)}},{});L0.set(-1e8,{v:1});pt.add(L0);
 const tb=tagArt('before treatment',38,{color:'#f7d987',hole:false});tb.set(-1e8,{x:606,y:LV-54}).sway({rot:.5,period:3});pt.add(tb);
 // CRP: drains to a lower level, slowly enough to watch
 const DY=196;tubes[0].to(wC-.02,{s:1.05},.2,'back').to(wF+1.1,{s:1},.5,'io');cols[0].to(wF-.02,{y:LV+DY+16},.62,'io').to(wF+.6,{y:LV+DY-7},.24,'io').to(wF+.84,{y:LV+DY},.3,'io').sfx(wF,'drop',.8);
 const ar=art([-46,-8,48,DY-6],c=>{cu(c,[[[-13,0],[13,0],[13,DY-96],[42,DY-96],[0,DY-34],[-42,DY-96],[-13,DY-96]]],{color:'#fff3c4',to:'#e8a838',lift:9,th:5,rough:.6});M.foil(c,-46,0,92,DY,{angle:-30,a:.4});fuzz(c,.3)},{res:1.5,lift:12});ar.set(-1e8,{x:TX[0],y:LV+12,sy:0,s:1}).to(wF+.2,{sy:1},.42,'back');pt.add(ar);
 // the others tremble and settle on the line
 [[1,wI],[2,wK],[3,wD]].forEach(([k,t])=>{cols[k].to(t,{y:LV-13},.12,'out').to(t+.12,{y:LV+11},.16,'io').to(t+.28,{y:LV-5},.16,'io').to(t+.44,{y:LV},.3,'io').sfx(t,'tick',.5);tubes[k].to(t,{rot:1},.1,'out').to(t+.1,{rot:-.8},.14,'io').to(t+.24,{rot:0},.3,'back')});
 const n4=numArt('1 of 4',150,{o:{lift:20}});n4.set(-1e8,{x:330,y:1560}).to(wM-.2,{y:1300},.4,'back').sfx(wM,'thud',.7).to(wg-.04,{s:1.05},.1,'out').to(wg+.06,{s:1},.3,'back');pt.add(n4);const tl=tagArt('low certainty',50);tl.set(-1e8,{x:1360,y:1246,rot:6}).to(wM+.1,{x:790,rot:-1.4},.44,'back').sfx(wM+.2,'tap',.4);pt.add(tl);
 // large cells pass close to the lens
 const pf=g.plane(-120,30),f1=redCell(150,{blur:7,res:.5,lift:0}),f2=redCell(96,{blur:5,res:.5,lift:0});f1.set(-1e8,{x:1150,y:640,rot:24,a:.95}).to(t0,{x:1128,y:590,rot:50},t1-t0,'lin');f2.set(-1e8,{x:-10,y:1190,rot:-30,a:.95}).to(t0,{x:30,y:1150,rot:10},t1-t0,'lin');pf.add(f1,f2);
 maskOut(g);
}

// ================= b9: the missing plank =================
const crack=torn(540,30,23),GL=-244,GR=114;
const skyArt=()=>art([-140,420,1220,1470],c=>{c.fillStyle=gr(c,0,430,0,1470,[[0,'#2f7f86'],[.28,'#86c0b0'],[.5,'#f6dfae'],[.62,'#f3b98a'],[.8,'#7d8f94'],[1,'#1c3f4a']]);c.fillRect(-160,400,1400,1090);
 for(let i=0;i<7;i++)cu(c,G.ellipse(500,846,330-i*40),{color:ram(['#a9d2b8','#d6e2b4','#fbe7b0','#fff3cc'],i/6),lift:10,th:2,rough:1.2,a:.9});for(let i=0;i<28;i++){const a=i/28*2*PI;cu(c,[[[500+cos(a-.03)*340,846+sin(a-.03)*340],[500+cos(a)*640,846+sin(a)*640],[500+cos(a+.03)*340,846+sin(a+.03)*340]]],{color:'#ffeeb8',lift:0,th:0,rim:0,a:.16})}
 // far tablelands hide the foot of the sun
 for(let q=0;q<4;q++){const n=rng(q+21),p=[[-170,1490]];let x=-170,y=934+q*34;while(x<1260){const w=70+n()*110;const h=y+(n()-.5)*40;p.push([x,h],[x+w*.8,h+(n()-.5)*5]);x+=w}p.push([1260,1490]);cu(c,[p],{color:['#eccfa4','#d2bd9c','#a9ac9a','#7f9795'][q],to:['#cfae90','#a9a08c','#7d918d','#4b727a'][q],lift:10,th:3,rough:1.2,paint:g=>{for(let k=0;k<4;k++)ln(g,[[...Array(24)].map((_,j)=>[-170+j*62,y+34+k*22+sin(j*.9+k+q)*6])],'#fff0d0',2,.3)}})}
 // canyon walls fade into the haze, five sheets a side
 for(let i=0;i<5;i++){const v=ram(['#d8b89a','#a9a49a','#6f8d92','#456f78','#25505c'],i/4),w=70+i*44,e=torn(0,18+i*5,40+i),f=torn(0,18+i*5,60+i),l=[[-170,900+i*18]],r=[[1250,900+i*18]];for(let y=900+i*18;y<=1490;y+=26){l.push([480-84-i*22+e(y)-(y-900)*.03,y]);r.push([480+84+i*22+f(y)+(y-900)*.03,y])}l.push([-170,1490]);r.push([1250,1490]);for(const q of[l,r])cu(c,[q],{color:v,to:mix(v,'#1c3f4a',.5),lift:12,th:3,rough:1.3,paint:g=>{for(let k=0;k<12;k++){const y=930+i*18+k*46;ln(g,[[...Array(24)].map((_,j)=>[-170+j*62,y+sin(j*.8+k+i)*9])],k%2?'#fff0d0':'#143844',2,.2)}}})}
 // birds low in the gorge
 for(const[x,y,k]of[[452,1206,1],[508,1176,.7],[530,1246,.85]])for(const d of[-1,1])cu(c,[loop([[x,y],[x+d*16*k,y-13*k],[x+d*34*k,y-9*k],[x+d*18*k,y-4*k]])],{color:'#fff6de',to:'#d8cfae',lift:5,th:1.6,rough:.3});
 // clouds of torn paper
 for(const[x,y,k,s]of[[180,620,1,3],[860,560,1.2,5],[420,560,.7,8],[1010,700,.8,9]])for(let q=0;q<3;q++)cu(c,[loop([...Array(11)].map((_,i)=>{const a=i/11*2*PI,z=1+(i%2?.12:-.06);return[x+cos(a)*(120-q*24)*k*z,y+q*3+sin(a)*(30-q*6)*k*z]}))],{color:['#cfe2d0','#e9efd9','#fffbe8'][q],lift:q?4:9,th:2,rough:1.6,a:.92});fuzz(c,.5)},{res:.8,lift:0,shadow:0});
const LTX=372,LTY=876,LTS=.8;
const cliffL=()=>{const out=[[-430,900],[-200,896],[LTX-130,900],[LTX+96,898],[500,906],[crack(918),918]];for(let y=944;y<=1500;y+=26)out.push([crack(y),y]);out.push([-430,1500]);return art([-430,760,620,1482],c=>{gumBand(c,loop([[-430,836],[-160,822],[LTX-150,806],[LTX-96,850],[LTX-84,920],[LTX-180,934],[-430,936]]),{seed:4});gumBand(c,loop([[LTX+82,920],[LTX+92,846],[LTX+118,806],[LTX+150,822],[532,862],[556,900],[540,936],[LTX+120,934]]),{seed:9});boneSlab(c,G.smooth(out,true)[0],[{x:LTX,y:LTY,s:LTS},{x:LTX-324,y:LTY+3,s:LTS}],{seed:27,pitch:37,open:.95,rim:20});for(let i=0;i<4;i++){const y=1230+i*56;ln(c,[[...Array(30)].map((_,j)=>[-430+j*36,y+sin(j*.5+i)*7]).filter(([x,y])=>x<crack(y)-10)],'#8a5a2a',3,.35)}fuzz(c,.45)},{res:1,lift:34})};
const cliffR=()=>{const out=[];for(let y=1500;y>=930;y-=26)out.push([crack(y),y]);out.push([crack(914),914],[600,902],[700,898],[770,886],[800,812],[850,798],[1010,792],[1240,796],[1240,1500]);
 return art([470,770,1260,1490],c=>{const O=G.smooth(out,true)[0];cu(c,[O],{color:'#6a1024',to:'#3a0816',lift:22,th:10,rough:1.4});c.save();trace(c,[O]);c.clip();const n=noise1(9),m=noise1(31);
  const lay=[['#f0a8a0',0,28],['#e9c274',28,30],['#a81e34',58,86],['#f0c8b4',144,12],['#8e152a',156,96],['#f0c8b4',252,12],['#b3283a',264,92],['#e9c274',356,26],['#7c1022',382,300]];const top=x=>x<770?896+n(x/60)*5:lerp(886,796,clamp((x-770)/40))+n(x/60)*4;
  for(const[v,d,h]of lay){const a=[],b=[];for(let x=470;x<=1260;x+=16){const y=top(x)*lerp(1,.0,0)+d+m(x/110+d)*9;a.push([x,y]);b.unshift([x,y+h+8])}cu(c,[[...a,...b]],{color:v,to:mix(v,'#2a0410',.36),lift:7,th:3,rough:1.1,paint:g=>{if(h<60&&v!=='#e9c274')return;if(v==='#e9c274'){const r=rng(d+5);for(let i=0;i<90;i++){const x=480+r()*770,y=top(x)+d+r()*h;cu(g,G.ellipse(x,y,8+r()*7,6+r()*4),{color:'#f6dc98',to:'#d6a24c',lift:1.6,th:.8,rim:.5})}return}for(let k=0;k<h/7;k++){const off=d+6+k*7;ln(g,[[...Array(40)].map((_,j)=>{const x=470+j*20;return[x,top(x)+off+sin(x*.03+k*.9)*3]})],k%3?'#3a0614':'#ff9a86',k%3?1.8:1.3,k%3?.4:.34)}}})}
  for(const[x,y,r,cs]of[[650,1012,17,['#7a1020','#d2342f','#ff9a80','#ffc8b0']],[700,1032,13,['#142c62','#2f62b8','#8fc0f6','#c8e0ff']],[610,1180,14,['#142c62','#2f62b8','#8fc0f6','#c8e0ff']],[660,1200,20,['#7a1020','#d2342f','#ff9a80','#ffc8b0']],[860,1000,15,['#142c62','#2f62b8','#8fc0f6','#c8e0ff']]])lumen(c,x,y,r,r*.92,0,cs);c.restore();fuzz(c,.5)},{res:1,lift:34})};
// brain in profile: folds are cords of pink paper on a dark ground
const brainArt=()=>art([-112,-108,112,124],c=>{const S0='#6a1c3a',cut1=(l,w)=>{ln(c,l.map(cur),S0,w,.9,{taper:.35});ln(c,l.map(p=>cur(p).map(([x,y])=>[x+w*.55,y+w*.6])),'#ffd6cc',w*.42,.65,{taper:true})};
 cu(c,[loop([[8,46],[32,46],[37,82],[33,118],[17,118],[13,84]])],{color:'#eab09c',to:'#a85a5e',lift:6,th:3});cu(c,[loop([[30,34],[62,32],[90,44],[88,70],[62,84],[34,72]])],{color:'#cf6a84',to:'#7a2744',lift:7,th:3});cut1([0,1,2,3,4].map(i=>[[34,46+i*7],[62,40+i*8.4],[88,50+i*5]]),2.4);
 const O=loop([[-100,-6],[-94,-46],[-68,-78],[-26,-95],[22,-95],[64,-78],[93,-44],[100,-2],[90,30],[62,42],[30,38],[4,48],[-24,56],[-52,48],[-64,28],[-88,22]]);relief(c,O,[-24,-44,36,20],7,['#8e3350','#b04a68','#c8627c','#dc7e90','#ec9aa4','#f8b8b6'],{lift:4,lift0:10,to:.86,th:1.8,rim:.6});
 c.save();trace(c,[O]);c.clip();cut1([[[-58,24],[-24,8],[12,2],[48,-16]]],7);cut1([[[-6,-98],[4,-68],[-8,-44],[6,-22],[-2,0]],[[-40,-92],[-26,-64],[-40,-42],[-24,-20],[-30,6]],[[28,-94],[36,-64],[24,-44],[38,-24]],[[56,-86],[52,-60],[70,-48],[60,-32],[78,-18]]],5);cut1([[[-100,-36],[-78,-46],[-60,-36],[-44,-46]],[[-102,-8],[-78,-16],[-62,-4],[-44,-14]],[[100,-32],[82,-24],[88,-8],[70,0],[58,14]],[[102,8],[82,12],[68,22]],[[-62,40],[-30,27],[0,31],[32,16],[62,8]],[[-46,55],[-16,43],[14,45],[44,32]],[[-78,-74],[-62,-60],[-68,-48]],[[-14,-30],[-10,-14],[-16,2]],[[14,-60],[18,-44],[14,-34]],[[-90,12],[-74,6],[-62,14]]],3.8);c.restore();fuzz(c,.4)},{res:1.9,lift:18});
const slat=i=>art([-37,-30,38,38],c=>{const v=mix('#fff3d6','#e8cf9c',(i%3)*.3);cu(c,[[[-33,25],[33,25],[27,-25],[-27,-25]]],{color:v,to:mix(v,'#a9743a',.4),lift:0,th:6,rough:.8,paint:g=>{for(let k=0;k<4;k++){g.fillStyle='rgba(110,72,36,.6)';g.fillRect(-20,-15+k*9,k===3?24:40,3.4)}g.fillStyle='#b3222c';g.fillRect(-20,-21,16,3.6)}});fuzz(c,.4)},{res:1.8,lift:9});
const post=()=>art([-16,-112,18,44],c=>{cu(c,G.rrect(-10,-106,20,146,4),{color:'#a86a36',to:'#5a3018',lift:6,th:4,rough:1});for(let i=0;i<5;i++)ln(c,[[[-6+i*3,-100],[-7+i*3,30]]],'#3a1c0c',1.2,.5);for(let i=0;i<4;i++)cordOn(c,[[-11,-92+i*7],[0,-88+i*7],[12,-93+i*7]],6)},{res:1.8,lift:10});
// a resident in scrubs, cut like the people of the cohort
const docArt=()=>art([-52,-172,66,8],c=>{const sc='#2f8f8a',sk='#d9a07a';for(const d of[-1,1]){cu(c,[[[d*3,-74],[d*24,-74],[d*20,-6],[d*5,-6]]],{color:sc,to:'#165450',lift:4,th:2.4});cu(c,G.rrect(d*13-11,-9,23,10,4),{color:'#f5f0e2',to:'#b9b19c',lift:3,th:2})}cu(c,band(cur([[-20,-118],[-34,-96],[-37,-72]]),[14,10]),{color:sk,to:'#a86a4a',lift:3,th:2});cu(c,[loop([[-26,-122],[0,-130],[26,-122],[27,-96],[24,-66],[0,-62],[-24,-66],[-27,-96]])],{color:'#46b0a8',to:'#1f6e6a',lift:5,th:3});cu(c,[[[-8,-128],[8,-128],[0,-112]]],{color:sk,lift:1,th:1});cu(c,G.rrect(6,-104,13,14,2),{color:'#2f8f8a',lift:1.5,th:1});cu(c,G.ellipse(0,-146,19,21),{color:sk,to:'#b87a56',lift:5,th:3});cu(c,[loop([[-21,-148],[-18,-168],[0,-172],[18,-168],[21,-148],[0,-157]])],{color:'#1f6e6a',to:'#134a48',lift:3,th:2});for(const d of[-1,1]){cu(c,G.ellipse(d*7,-145,2.6,3),{color:'#2a160a',lift:0,th:0,rim:0})}cu(c,band(cur([[22,-116],[40,-104],[56,-112]]),[13,9]),{color:sk,to:'#a86a4a',lift:4,th:2});cu(c,G.ellipse(57,-112,6.5),{color:sk,lift:2,th:1});fuzz(c,.35)},{res:2,lift:12});
{const wB=A('b9','But'),wN=A('b9','no'),wT=A('b9','trial'),wS=A('b9','shown'),wR=A('b9','root'),wP=A('b9','prevent'),wH=A('b9','heart'),wA=A('b9','attacks'),wK=A('b9','strokes'),t0=wB-.32,t1=B.b10.t0+.42,g=shot(-.2,t0,t1);
 // scene change: sky drops from the flies, two halves of ground close with a bump, then crack open
 const sky=g.plane(16,0),sw=grp(sky);sw.add(skyArt());sw.set(-1e8,{y:-1060}).to(t0,{y:0},.3,'out').sfx(t0,'whoosh',.6);
 const pm=g.plane(-14,0),cl=grp(pm),cr=grp(pm);cl.set(-1e8,{x:-900}).to(t0,{x:0},.3,'in').to(t0+.3,{x:-10},.05,'out').to(wN-.04,{x:GL},.62,'out');cr.set(-1e8,{x:760}).to(t0,{x:0},.3,'in').to(t0+.3,{x:8},.05,'out').to(wN-.04,{x:GR},.62,'out');S.sfx(t0+.3,'thud',.9);S.sfx(wN,'tear',.9);
 g.to(t0+.3,{y:9},.05,'out').to(t0+.35,{y:0},.25,'bounce');
 const br=brainArt();br.set(-1e8,{x:830,y:702,s:1.04});cr.add(br);cr.add(cliffR());const hh=heartArt({o:{res:.9,lift:20}});hh.set(-1e8,{x:640,y:764,s:.46,rot:12}).sway({rot:.6,period:3.2});cr.add(hh);
 cl.add(cliffL());molar(cl,LTX-324,LTY+3,LTS);const tt=molar(cl,LTX,LTY,LTS,{pulp:'orange'});
 // bridge: ropes tied to posts on both sides, studies for planks, one place empty
 const pL=[post(),post()],pR=[post(),post()];pL[0].set(-1e8,{x:488,y:884,s:.9});pL[1].set(-1e8,{x:470,y:934});pR[0].set(-1e8,{x:592,y:884,s:.9});pR[1].set(-1e8,{x:610,y:934});cl.add(pL[0]);cr.add(pR[0]);
 const back2=grp(pm),deck=grp(pm);
 const F=thread(back2,on(pL[0],0,2,pm),on(pR[0],0,2,pm),{w:9,sag:0}),HF=thread(back2,on(pL[0],0,-92,pm),on(pR[0],0,-92,pm),{w:7,sag:0}),N=thread(deck,on(pL[1],0,6,pm),on(pR[1],0,6,pm),{w:11,sag:0});
 for(const n of[F,HF,N])n.set(-1e8,{grow:0}).set(t0+.29,{grow:1});for(const[n,s]of[[F,46],[HF,54],[N,52]])n.to(wN-.04,{sag:s},.62,'out').to(wN+.6,{wob:3},.05,'out').to(wN+.66,{wob:0},.7,'out');
 const NP=8,mid=(u,t)=>{const a=F.at(u,t),b=N.at(u,t);return[(a[0]+b[0])/2,(a[1]+b[1])/2]};
 for(let i=0;i<NP;i++){if(i===4||i===5)continue;const n=spare(slat(i)),u=(i+.5)/NP,G0=S.dyn((c,t)=>{const op=clamp((t-wN-.02-i*.03)/.4);if(op<=0)return;const[x,y]=mid(u,t);c.save();c.translate(x,y);c.scale(lerp(.2,1,E.out(op)),1);const sp=n.bake();c.drawImage(sp.face,sp.x,sp.y,sp.w,sp.h);c.restore()},{});deck.add(G0)}
 // the empty place
 const gap=grp(deck,{px:0,py:0});const gh=S.dyn((c,t)=>{const v=clamp(gh.get('v',t));if(v<=0)return;const a=mid(4.05/NP,t),b=mid(5.95/NP,t),q=[[a[0]-6,a[1]+27],[b[0]+6,b[1]+27],[b[0],b[1]-27],[a[0],a[1]-27],[a[0]-6,a[1]+27]];c.save();c.fillStyle=`rgba(255,240,190,${.2*v})`;c.beginPath();q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.fill();c.setLineDash([17,12]);c.lineDashOffset=-t*26;c.lineJoin='round';for(const[w,s,d]of[[11,'rgba(60,20,8,.5)',4],[8,'#b3222c',0],[3,'#ff9a7a',-2]]){c.lineWidth=w;c.strokeStyle=s;c.globalAlpha=v;c.beginPath();q.forEach(([x,y],i)=>i?c.lineTo(x,y+d):c.moveTo(x,y+d));c.stroke()}c.restore()},{});gh.set(-1e8,{v:0}).to(wT+.1,{v:1},.25,'out');gap.add(gh);
 cl.add(pL[1]);cr.add(pR[1]);
 const HN=thread(deck,on(pL[1],0,-90,pm),on(pR[1],0,-90,pm),{w:9,sag:0});HN.set(-1e8,{grow:0}).set(t0+.29,{grow:1}).to(wN-.04,{sag:60},.62,'out').to(wN+.6,{wob:3},.05,'out').to(wN+.66,{wob:0},.7,'out');
 const doc=docArt();const dp=grp(deck,{px:0,py:0});dp.add(doc);doc.px=0;doc.py=0;const wx=S.group({});wx.set(-1e8,{v:-.06}).to(wT+.22,{v:.44},.9,'io');dp.get=function(k,t){if(k==='x')return mid(clamp(wx.get('v',t)),t)[0]-(wx.get('v',t)<0?-wx.get('v',t)*400:0);if(k==='y')return mid(clamp(wx.get('v',t)),t)[1]+12-abs(sin(clamp((t-wT-.22)/.9)*PI*4))*9;return GET.call(this,k,t)};doc.to(wP-.12,{rot:-10},.14,'out').to(wP+.02,{rot:8},.14,'in').to(wP+.2,{rot:0},.4,'back').to(wA,{rot:-5},.3,'io').to(wA+.5,{rot:0},.4,'io');
 const tg=tagArt('trial',56,{color:'#fff3d6',ink:'#97261f'});const tk=grp(deck,{px:0,py:-70});tk.add(tg);tk.set(-1e8,{x:0,y:0,s:0}).to(wT+.12,{s:1},.34,'back').sfx(wT+.12,'pop',.7).sway({rot:3,period:2.2});const tkG=tk.get;tk.get=function(k,t){if(k==='x')return mid(5/NP,t)[0]+4;if(k==='y')return mid(5/NP,t)[1]+112;return GET.call(this,k,t)};
 for(const d of[-1,1])deck.add(S.dyn((c,t)=>{const v=clamp(tk.get('s',t));if(v<=.05)return;const a=mid((5+d*.7)/NP,t);cord(c,[[a[0],a[1]+27],[lerp(a[0],a[0]-d*4,v),a[1]+27+46*v]],5)},{}));
 // a line thrown for the heart falls short
 const e1=S.group({});e1.set(-1e8,{x:0,y:0}).to(wP+.06,{x:118,y:-96},.2,'out').to(wP+.26,{x:150,y:40},.24,'in').to(wP+.5,{x:84,y:136},.26,'in').to(wP+.76,{x:44,y:130},.5,'io').to(wP+1.26,{x:56,y:133},.6,'io');const hand=on(doc,56,-112,pm);
 const th=thread(pm,hand,t=>{const p=hand(t);return[p[0]+e1.get('x',t),p[1]+e1.get('y',t)]},{w:7,grow:0});th.set(wP+.02,{grow:1}).to(wP+.06,{sag:-20},.2,'out').to(wP+.3,{sag:10},.3,'io').sfx(wP+.06,'whoosh',.4);
 // the goal on the far side
 for(const t of[wH,wA])hh.to(t,{s:.5},.09,'out').to(t+.09,{s:.46},.3,'bounce');S.sfx(wH,'thud',.5);const bg=glowOn(cr,830,700,170,'255,120,120',.9);cr.kids.unshift(cr.kids.pop());bg.set(-1e8,{v:0}).to(wK-.04,{v:1.2},.12,'out').to(wK+.2,{v:.2},.5,'io');br.to(wK-.04,{s:1.16},.12,'back').to(wK+.12,{s:1.04},.4,'back').sfx(wK,'pop',.5);
 const og=glowOn(cl,LTX,LTY-10,220,'255,170,70',.55);og.set(-1e8,{v:0}).to(wR,{v:1},.15,'out').to(wR+.5,{v:.2},.5,'io');
 // haze in the gorge and dark rock in front
 const hz=g.plane(60,0);hz.add(art([-160,1180,1240,1470],c=>{c.fillStyle=gr(c,0,1190,0,1460,[[0,'rgba(246,223,190,0)'],[1,'rgba(246,223,190,.34)']]);c.fillRect(-160,1180,1400,300)},{res:.3,shadow:0,lift:0}));
 const pf=g.plane(-80,0);pf.add(art([-180,1250,1260,1490],c=>{for(const q of[[[-180,1290],[-60,1300],[60,1346],[150,1378],[250,1430],[300,1500],[-180,1500]],[[1260,1300],[1150,1312],[1050,1352],[930,1392],[860,1440],[830,1500],[1260,1500]]])cu(c,[loop(q)],{color:'#0d2028',lift:0,th:0,rim:0})},{blur:8,res:.45,shadow:0,a:.92}));
}

// ================= b10: chairside =================
const roomArt=()=>art([-140,500,1220,1470],c=>{c.fillStyle=gr(c,0,500,0,1470,[[0,'#cfe6df'],[.6,'#9fcac6'],[1,'#5f9a9c']]);c.fillRect(-160,480,1400,1010);
 for(let i=0;i<15;i++)cu(c,G.rect(-160+i*96,480,94,1000),{color:mix('#cbe4dc','#a6d0ca',(i%2)*.8),to:'#6fa8a8',lift:3,th:1,rough:.5});
 // window with a garden cut in three greens
 cu(c,G.rrect(-60,520,330,430,10),{color:'#fbf6e6',to:'#d6cba8',lift:14,th:7});ho(c,G.rrect(-36,544,282,382,4),{color:'#ffeec0',to:'#cfe8d8',depth:10,paint:g=>{for(let i=0;i<4;i++)cu(g,G.ellipse(120,640,120-i*26),{color:ram(['#ffe7a8','#fff8dc'],i/3),lift:4,th:0,a:.8});for(let q=0;q<3;q++){const n=noise1(q+4),p=[[-60,960]];for(let x=-60;x<=280;x+=14)p.push([x,790+q*44+n(x/60)*34]);p.push([280,960]);cu(g,[p],{color:['#a9cf9a','#6fae86','#3f8272'][q],lift:7,th:2})}}});cu(c,G.rect(98,540,14,390),{color:'#fbf6e6',to:'#d6cba8',lift:5,th:3});cu(c,G.rect(-40,728,290,14),{color:'#fbf6e6',to:'#d6cba8',lift:5,th:3});
 // cabinet with a row of paper instruments
 cu(c,G.rrect(842,980,460,520,10),{color:'#f7f1df',to:'#cdbf98',lift:18,th:8});for(let i=0;i<3;i++){cu(c,G.rrect(866,1030+i*122,400,104,8),{color:'#fffaf0',to:'#dccfae',lift:5,th:4});cu(c,G.rrect(1010,1050+i*122,110,14,7),{color:'#d9a441',lift:4,th:2})}cu(c,G.rect(826,962,500,28),{color:'#8a5a34',to:'#5a3018',lift:8,th:4});
 const v=c.createRadialGradient(560,880,380,560,880,900);v.addColorStop(0,'rgba(14,40,60,0)');v.addColorStop(1,'rgba(14,40,60,.66)');c.fillStyle=v;c.fillRect(-160,480,1400,1010);rad(c,600,820,560,'255,236,180',.5);fuzz(c,.5)},{res:.8,lift:0,shadow:0});
const chairArt=()=>art([230,560,1000,1500],c=>{cu(c,G.rrect(330,780,560,760,120),{color:'#2c5a86',to:'#12304f',lift:24,th:10});cu(c,G.rrect(356,806,508,700,100),{color:'#3a6fa0',to:'#1a3d62',lift:5,th:3});for(let i=0;i<4;i++)ln(c,[cur([[380,960+i*110],[610,980+i*110],[840,960+i*110]])],'#12304f',4,.4);cu(c,G.rrect(556,740,108,90,10),{color:'#c9d4e0',to:'#7a8aa0',lift:8,th:4});cu(c,G.rrect(446,594,328,214,86),{color:'#3a6fa0',to:'#173a5e',lift:16,th:9});cu(c,G.rrect(470,614,280,170,66),{color:'#5a92c4',to:'#2c5a86',lift:5,th:3});fuzz(c,.45)},{res:.95,lift:30});
const lampArt=()=>art([700,430,1240,760],c=>{cu(c,band(cur([[1240,470],[1130,500],[1060,560]]),34),{color:'#f5f0e2',to:'#a9a08a',lift:12,th:6});cu(c,G.ellipse(1050,566,30),{color:'#d9a441',to:'#8a5614',lift:8,th:4});c.save();c.translate(960,610);c.rotate(-24*DEG);cu(c,G.rrect(-122,-58,244,116,40),{color:'#fbf6e6',to:'#b9b19c',lift:16,th:8});for(const x of[-66,0,66]){cu(c,G.ellipse(x,8,31),{color:'#e2a63e',to:'#8a5614',lift:4,th:3});cu(c,G.ellipse(x,8,24),{color:'#fffbe0',to:'#ffe28a',lift:2,th:0})}c.restore();fuzz(c,.4)},{res:1.1,lift:26});
// the patient, lying back with closed eyes: skin, hair and wool in contour sheets like the heart
const SKN=['#8f5238','#b9744e','#d6946a','#ebb488','#f7cfa6','#ffe6c6'],HRS=['#4c576a','#74809a','#a0acc0','#ccd5e2','#f0f4fa'],mir=p=>[...p,...p.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
const strand=(c,p,w,k)=>{const q=cur(p),W=u=>w*(.3+.7*sin(PI*min(1,u*1.1+.16)))*(1-.6*u*u);cu(c,band(q,W),{color:HRS[k],to:HRS[max(0,k-1)],lift:5,th:2.6,rough:.5});ln(c,[q.slice(2,-3).map(([x,y])=>[x-w*.14,y-w*.12])],HRS[min(4,k+1)],2,.7,{taper:true});ln(c,[q.slice(2,-3).map(([x,y])=>[x+w*.16,y+w*.14])],HRS[max(0,k-2)],1.6,.45,{taper:true})};
const patientArt=()=>art([-360,-250,360,680],c=>{const r=rng(8);
 // hair behind the head
 cu(c,[loop([[0,-226],[84,-214],[144,-160],[162,-78],[158,4],[150,74],[118,126],[-118,126],[-150,74],[-158,4],[-162,-78],[-144,-160],[-84,-214]])],{color:HRS[0],to:'#333c4e',lift:16,th:5});
 for(const d of[-1,1])for(let i=0;i<7;i++)strand(c,[[d*(34+i*9),-214+i*6],[d*(140+i*2),-128+i*10],[d*(160-i*3),-10+i*8],[d*(146-i*7),104-i*4],[d*(118-i*6),128-i*3]],30,1+(i%3));
 // shoulders: knitted cardigan, blouse, neck
 cu(c,[loop([[-56,226],[-150,252],[-262,290],[-326,372],[-346,520],[-350,720],[350,720],[346,520],[326,372],[262,290],[150,252],[56,226],[0,280]])],{color:'#a0587c',to:'#54284a',lift:18,th:8,rough:1.1,paint:g=>{g.lineWidth=2.2;g.strokeStyle='rgba(255,196,214,.3)';g.beginPath();for(let y=230;y<720;y+=13)for(let x=-352;x<352;x+=15){g.moveTo(x,y);g.lineTo(x+7,y+8);g.lineTo(x+14,y)}g.stroke();g.lineWidth=2;g.strokeStyle='rgba(50,14,44,.3)';g.beginPath();for(let y=234;y<720;y+=13)for(let x=-352;x<352;x+=15){g.moveTo(x,y);g.lineTo(x+7,y+8);g.lineTo(x+14,y)}g.stroke()}});
 for(const d of[-1,1]){for(const[q,v]of[[1,'#8a466c'],[.72,'#a8608a'],[.44,'#bf7a9e']])cu(c,band(cur([[d*286,336],[d*316,460],[d*318,600],[d*312,720]]),u=>(74+8*u)*q),{color:v,to:mix(v,'#3a1838',.4),lift:q===1?13:4,th:q===1?5:2,a:q===1?1:.75});ln(c,[cur([[d*236,356],[d*226,470],[d*236,600]])],'#3a1838',6,.35,{taper:true})}
 cu(c,[loop([[-70,214],[-104,250],[-70,330],[0,400],[70,330],[104,250],[70,214],[0,240]])],{color:'#fff8ea',to:'#d9c9a6',lift:9,th:4});
 cu(c,band([[0,74],[0,150],[0,240]],u=>124+34*u),{color:SKN[2],to:SKN[3],lift:9,th:4,paint:g=>{const h=g.createLinearGradient(-70,0,80,0);h.addColorStop(0,'rgba(255,232,202,.42)');h.addColorStop(.45,'rgba(255,232,202,0)');h.addColorStop(1,'rgba(110,44,28,.42)');g.fillStyle=h;g.fillRect(-120,60,240,220);const q=g.createLinearGradient(0,130,0,214);q.addColorStop(0,'rgba(96,36,24,.55)');q.addColorStop(1,'rgba(96,36,24,0)');g.fillStyle=q;g.fillRect(-120,60,240,170)}});ln(c,[cur([[-44,196],[-14,232],[0,238]]),cur([[44,196],[14,232],[0,238]])],SKN[0],3,.5,{taper:true});for(const d of[-1,1])cu(c,[[[d*62,204],[d*98,236],[d*66,322],[d*6,268],[d*30,240]]],{color:'#fff8ea',to:'#d9c9a6',lift:7,th:4,rough:1});
 // ears with a small gold stud
 for(const d of[-1,1]){for(const[k,v]of[[1,1],[.76,2],[.5,3]])cu(c,G.tf(G.ellipse(0,0,24*k,40*k),{x:d*(122-(1-k)*6),y:-6,rot:d*9}),{color:SKN[v],lift:4,th:k===1?3:1});ln(c,[cur([[d*130,-32],[d*138,-6],[d*126,20],[d*116,6]])],SKN[0],3,.6);cu(c,G.ellipse(d*121,37,6),{color:'#ffd66e',to:'#b87a1e',lift:3,th:2})}
 // face: sheets climbing to the light
 const F=loop(mir([[0,-192],[58,-184],[104,-140],[122,-66],[120,8],[110,64],[90,116],[52,158],[0,176]]));relief(c,F,[-18,-34,40,70],5,[mix(SKN[2],SKN[3],.35),SKN[3],mix(SKN[3],SKN[4],.6)],{lift:2.4,lift0:13,to:.62,pw:1,rnd:1.2,th:1.6,rim:.4});c.save();trace(c,[F]);c.clip();rad(c,-34,-70,150,'255,240,214',.5,130);{const h=c.createLinearGradient(20,0,124,30);h.addColorStop(0,'rgba(140,60,36,0)');h.addColorStop(1,'rgba(140,60,36,.36)');c.fillStyle=h;c.fillRect(-140,-210,290,400)}for(const d of[-1,1])rad(c,d*68,58,54,'226,96,78',.42,44);c.restore();
 for(const d of[-1,1]){
  // closed eyes
  rad(c,d*52,-30,52,'140,60,40',.4,36);for(const[a,b,y,v]of[[37,21,-29,mix(SKN[2],SKN[3],.75)],[33,17,-29,mix(SKN[3],SKN[4],.45)]])cu(c,G.ellipse(d*52,y,a,b),{color:v,to:SKN[3],lift:2.4,th:1.4,rim:.55});rad(c,d*52-4,-35,24,'255,240,214',.6,11);ln(c,[cur([[d*20,-42],[d*50,-53],[d*86,-41]])],SKN[1],2.6,.55,{taper:true});const L=cur([[d*17,-27],[d*34,-13],[d*52,-9],[d*70,-13],[d*88,-28]]);ln(c,[L],'#3d2018',6,1,{taper:true});for(let i=0;i<8;i++){const[x,y]=L[round(4+i*(L.length-8)/7)],a=(90-d*(i-3.2)*13)*DEG;ln(c,[cur([[x,y],[x+cos(a)*8,y+sin(a)*8],[x+cos(a-d*.4)*15,y+sin(a-d*.4)*13]])],'#3d2018',2.6,.9,{taper:.7})}
  ln(c,[cur([[d*24,6],[d*50,15],[d*78,5]]),cur([[d*96,-34],[d*106,-42],[d*112,-52]]),cur([[d*97,-26],[d*110,-28],[d*118,-32]]),cur([[d*95,-17],[d*107,-13],[d*114,-10]])],SKN[0],2.4,.5,{taper:true});
  const bw=cur([[d*18,-72],[d*48,-90],[d*92,-70]]);cu(c,band(bw,u=>14*(1-.6*u)),{color:'#b3b2b6',to:'#8f8d95',lift:3,th:1.6,rough:1.4});for(let i=0;i<9;i++){const[x,y]=bw[round(1+i*(bw.length-4)/8)];ln(c,[[[x,y+5],[x+d*10,y-5]]],i%2?'#ece9e6':'#6f6c76',1.7,.75)}
  ln(c,[cur([[d*34,46],[d*56,72],[d*62,106]])],SKN[0],3.4,.5,{taper:true})}
 // nose, mouth, chin
 for(const[k,v,l]of[[1,mix(SKN[2],SKN[3],.8),6],[.78,mix(SKN[3],SKN[4],.5),2.4],[.56,SKN[4],2]])cu(c,[loop([[0,-58],[9,-46],[13,-6],[25,28],[34,47],[25,61],[0,67],[-25,61],[-34,47],[-25,28],[-13,-6],[-9,-46]].map(([x,y])=>[x*k-(1-k)*5,14+(y-14)*(.5+.5*k)]))],{color:v,lift:l,th:1.6,rim:.55});for(const d of[-1,1])ln(c,[cur([[d*16,-60],[d*12,-40],[d*13,-14]])],SKN[1],2.6,.38,{taper:true});cu(c,band(cur([[-5,-40],[-7,0],[-6,36]]),u=>9*sin(PI*(u*.8+.12))),{color:'#fff4e0',lift:0,th:0,rim:0,a:.85});for(const d of[-1,1])cu(c,G.tf(G.ellipse(0,0,7,3.8),{x:d*14,y:60,rot:-d*18}),{color:'#6e3424',lift:0,th:0,rim:0});ln(c,[cur([[-5,76],[-4,86]]),cur([[6,76],[5,86]])],SKN[0],2.4,.4);
 cu(c,[loop([[-52,98],[-24,90],[-8,86],[0,90],[8,86],[24,90],[52,98],[24,106],[0,109],[-24,106]])],{color:'#c4685c',to:'#a84a46',lift:3,th:2});cu(c,[loop([[-46,102],[-20,109],[0,111],[20,109],[46,102],[28,123],[0,130],[-28,123]])],{color:'#de8674',to:'#bd5f56',lift:3,th:2.4});cu(c,G.ellipse(-6,119,19,4.6),{color:'#f6b09a',lift:0,th:0,rim:0,a:.8});ln(c,[cur([[-60,92],[-50,99],[-22,106],[0,109],[22,106],[50,99],[60,92]])],'#5e2220',4,.95,{taper:true});rad(c,-4,150,26,'255,232,204',.55,18);
 for(const[y,w]of[[-134,44],[-118,56],[-102,48]])ln(c,[cur([[-w,y+3],[-w*.3,y-4],[w*.4,y-2],[w,y+4]])],SKN[1],2.6,.42,{taper:true});
 // fringe swept from the parting
 for(let i=0;i<9;i++)strand(c,[[42-i*3,-212+i*2],[-22-i*8,-200+i*8],[-88-i*5,-150+i*11],[-126+i*2,-84+i*12]],32,[2,3,1,3,2,4,2,3,2][i]);for(let i=0;i<6;i++)strand(c,[[36+i*3,-212+i*2],[84+i*4,-190+i*9],[122+i,-140+i*13],[134-i*2,-70+i*12]],30,[2,3,2,4,2,3][i]);
 // paper bib on a bead chain
 cu(c,[loop([[-128,330],[-60,322],[0,326],[60,322],[128,330],[150,480],[156,720],[-156,720],[-150,480]])],{color:'#dcecfa',to:'#8db4dc',lift:12,th:5,rough:.8,paint:g=>{for(let y=330;y<720;y+=20)for(let x=-150;x<160;x+=20){g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(x+((y/20|0)%2)*10,y,2.6,0,7);g.fill();g.fillStyle='rgba(60,100,150,.22)';g.beginPath();g.arc(x+((y/20|0)%2)*10+1.4,y+2,2.6,0,7);g.fill()}}});
 for(const d of[-1,1]){const q=cur([[d*118,334],[d*112,290],[d*92,246],[d*76,214]]);q.filter((_,i)=>i%2===0).forEach(([x,y])=>cu(c,G.ellipse(x,y,4.4),{color:'#f3f7fb',to:'#8a99ac',lift:2,th:1.4,rim:.5}));cu(c,G.rrect(d*118-13,326,26,30,5),{color:'#dfe7ef',to:'#7a8aa0',lift:4,th:3})}fuzz(c,.4)},{res:1.35,lift:34});
// window in the chest: ribs either side, heart inside
const chestHole=(r=150)=>art([-r-30,-r-30,r+34,r+36],c=>{cu(c,[lob(r+15,.045,34,4)],{color:'#ffffff',to:'#cfe0ee',lift:9,th:3,rough:2});cu(c,[lob(r+6,.03,30,5)],{color:'#f0b0a4',to:'#b85a60',lift:4,th:3});ho(c,[lob(r,.03,26,6)],{color:'#1f3468',to:'#0c1632',depth:18,paint:g=>{for(let i=0;i<4;i++)for(const d of[-1,1]){const Y=-r*.86+i*r*.5,p=cur([[d*18,Y-8],[d*r*.5,Y-22],[d*r*.92,Y+14],[d*r*1.08,Y+70]]);for(let q=0;q<4;q++)cu(g,band(p.map(([x,y])=>[x-q*1.6,y-q*2.6]),26*(1-q*.26)),{color:mix(ram(RIBC,q/3),'#0c1632',.4),lift:q?3:10,th:q?1:3})}rad(g,0,0,r,'255,190,120',.4)}});fuzz(c,.4)},{res:1.3,lift:14});
// the lens: jaw cut open at the treated tooth
const LR=226,lensBack=()=>art([-LR-40,-LR-40,LR+44,LR+48],c=>{cu(c,G.ellipse(0,0,LR+30),{color:'#f2c04c',to:'#7c4a10',lift:0,th:10});M.foil(c,-LR-34,-LR-34,2*LR+68,2*LR+68,{angle:-40,a:.55});cu(c,G.ellipse(0,0,LR+15),{color:'#c98a30',to:'#f2c04c',lift:0,th:0});c.save();c.beginPath();c.arc(0,0,LR,0,7);c.clip();c.fillStyle='#f0c8bc';c.fillRect(-LR,-LR,2*LR,2*LR);for(let i=0;i<5;i++)cu(c,G.ellipse(-20,-LR*.7,LR*1.3-i*44,LR*.9-i*30),{color:ram(['#a83c50','#d8707a','#f2a8a4','#ffd8cc'],i/4),lift:7,th:2,rough:1});
 gumBand(c,loop([[-LR-30,-86],[-150,-104],[-112,-84],[-100,-30],[-104,20],[-LR-30,20]]),{seed:4});gumBand(c,loop([[104,20],[100,-40],[118,-88],[160,-104],[LR+30,-88],[LR+30,20]]),{seed:8});
 boneSlab(c,[[-LR-40,-10],[-150,-6],[-90,-10],[90,-10],[150,-6],[LR+40,-10],[LR+40,LR+40],[-LR-40,LR+40]].flatMap((p,i,a)=>{const q=a[(i+1)%a.length];return[...Array(8)].map((_,k)=>[lerp(p[0],q[0],k/8),lerp(p[1],q[1],k/8)])}),[{x:-16,y:-24,s:.62},{x:-16-252,y:-22,s:.62},{x:-16+252,y:-22,s:.62}],{seed:33,pitch:28,open:.95,rim:12,beds:[{x:58,y:182,r:56}]});c.restore();ho(c,(p=>[p[0]])(G.ellipse(0,0,1)),{color:'#000',depth:0});fuzz(c,.35)},{res:1.35,lift:34});
const lensFront=()=>art([-LR-6,-LR-6,LR+6,LR+6],c=>{c.save();c.beginPath();c.arc(0,0,LR,0,7);c.clip();const g=c.createRadialGradient(-30,-40,LR*.62,0,0,LR);g.addColorStop(0,'rgba(20,10,30,0)');g.addColorStop(1,'rgba(20,10,30,.46)');c.fillStyle=g;c.fillRect(-LR,-LR,2*LR,2*LR);c.lineWidth=14;c.strokeStyle='rgba(255,255,255,.5)';c.beginPath();c.arc(0,0,LR-24,3.5,4.4);c.stroke();c.lineWidth=8;c.beginPath();c.arc(0,0,LR-24,4.52,4.72);c.stroke();c.lineWidth=7;c.strokeStyle='rgba(40,14,10,.55)';c.beginPath();c.arc(0,2,LR,0,7);c.stroke();c.restore()},{res:1.2,shadow:0,lift:0});
// bone rings that close over the lesion, one sheet at a time
const newBone=()=>art([-76,-76,78,78],c=>{const O=lob(67,.035,17,4);cu(c,[O],{color:'#f3dcae',to:'#d0a566',lift:0,th:0,rough:.8,rim:.4,paint:g=>{M.trabecle(g,[O],{seed:31,pitch:19,open:.86,keep:([x,y])=>hyp(x,y)<60&&hyp(x,y)>14,mid:'#a8713c',mid2:'#86512a',deep:'#6a2f1c',strut:.3});for(const r of[49,32,17]){const q=lob(r,.045,15,r);ln(g,[q.concat([q[0]])],'#7a4a22',2.2,.5);ln(g,[q.concat([q[0]]).map(([x,y])=>[x+.8,y+1.2])],'#fff3d6',1.4,.7)}}});fuzz(c,.35)},{res:3,shadow:0,lift:0});
// thread wound into a loose coil
const tag2=(ls,size=44,{color='#fff3d6',ink='#2a160a',edge='#b98a4a',o={}}={})=>{const w=max(...ls.map(q=>measure(q,size,700)))+size*1.3,h=ls.length*size*1.16+size*1.25,x0=-w/2,y0=-h/2,q=size*.42;return art([x0-3,y0-3,x0+w+5,y0+h+7],c=>{const p=[[x0+q,y0],[x0+w-q,y0],[x0+w,y0+q],[x0+w,y0+h-6],[x0+w-6,y0+h],[x0+6,y0+h],[x0,y0+h-6],[x0,y0+q]];cu(c,[p],{color,to:mix(color,edge,.35),lift:0,th:4,rough:.5});ln(c,[p.concat([p[0]]).map(([x,y])=>[x*.93,y*.94])],edge,1.6,.7);cu(c,G.ellipse(0,y0+size*.46,size*.2),{color:'#d9a441',lift:1.5,th:1});ho(c,G.ellipse(0,y0+size*.46,size*.11),{color:'#2a160a',depth:3});c.fillStyle=ink;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(size,700);ls.forEach((v,i)=>c.fillText(v,0,y0+size*(1.62+i*1.16)));fuzz(c,.3)},{res:1.6,lift:14,...o})};
const coilArt=(w=15)=>art([-120,-70,130,76],c=>{for(let i=0;i<5;i++){const y=22-i*11,rx=84-i*4+(i%2)*8,p=[...Array(40)].map((_,k)=>{const a=k/39*2*PI+.4*i;return[cos(a)*rx+(i%2?5:-4),y+sin(a)*24]});cord(c,p,w,{sh:.8})}cordOn(c,[[78,-10],[108,8],[116,40]],w);fray(c,116,42,80,w,20,4)},{res:1.6,lift:12});
{const wT=A('b10','treat'),wL=A('b10','lesion'),wI=A('b10','infection'),wD=A('b10',"don't"),wP=A('b10','promise'),wH=A('b10','healthier'),wE=A('b10','heart'),t0=B.b10.t0-.12,g=shot(-.1,t0,1e9),LX=258,LY=990,PX=672,HX=692,HY=1236;
 // the room slides over like a page
 g.set(-1e8,{x:-1360,rot:-2}).to(t0,{x:0,rot:0},.46,'out').sfx(t0,'slide',.8);
 const pb=grp(g);pb.set(-1e8,{x:-10}).to(t0,{x:8},6,'out');pb.add(roomArt());
 const pm=grp(g);pm.add(lampArt());const cg=grp(pm,{x:PX-610,y:0});cg.add(chairArt());
 const pat=patientArt();pat.px=0;pat.py=700;pat.set(-1e8,{x:PX,y:812}).sway({y:3,period:3.8});pm.add(pat);
 const ch=grp(pm,{x:HX,y:HY,px:0,py:0});ch.add(chestHole(150));const H=grp(ch,{x:0,y:6,s:.42,rot:18,px:0,py:0});const ties=grp(null);const kt=knotArt(20);kt.set(-1e8,{x:64,y:266,s:1,rot:10});ties.add(bindArt(20,2),kt);S.nodes=S.nodes.filter(q=>q!==ties);H.add(heartArt({o:{res:.95,lift:18}}),ties);ties.to(wD+.02,{a:0},.12,'lin');
 // light from the lamp
 const bm=art([330,560,1060,1260],c=>{c.fillStyle=gr(c,930,620,560,1080,[[0,'rgba(255,240,190,.62)'],[1,'rgba(255,240,190,0)']]);c.beginPath();c.moveTo(880,640);c.lineTo(1010,590);c.lineTo(800,1200);c.lineTo(360,1000);c.closePath();c.fill()},{blur:26,res:.3,shadow:0,lift:0});pm.add(bm);
 // lens over the jaw
 const lz=grp(g,{x:LX,y:LY,px:0,py:0});lz.add(art([-70,LR-10,70,LR+330],c=>{cu(c,G.rrect(-30,LR+10,60,330,26),{color:'#8a4a26',to:'#4a2210',lift:0,th:9});cu(c,G.rrect(-38,LR+4,76,46,12),{color:'#f2c04c',to:'#8a5614',lift:6,th:4});for(let i=0;i<5;i++)ln(c,[[[-20+i*9,LR+60],[-21+i*9,LR+320]]],'#2c100a',2,.4)},{res:1,lift:20}),lensBack());
 const inn=grp(lz);maskIn(inn,c=>{c.beginPath();c.arc(0,0,LR,0,7)});
 molar(inn,-16-252,-22,.62);molar(inn,-16+252,-22,.62);const les=grp(inn,{x:58,y:182,px:0,py:0});const lg=glowOn(les,0,0,130,'255,90,44',.7,{per:1.3});const la=lesionArt(54,{seed:9,o:{lift:10,res:2.4}});les.add(la);
 const T1=molar(inn,-16,-24,.62,{pulp:'orange'}),pp=T1.parts.pulp,dk=S.paper(D.lowerMolarPulp,{color:'#4a2418',lift:0,thick:0,rim:0,shadow:0,plies:0});T1.kids.splice(T1.kids.indexOf(pp),0,dk);dk.parent=T1;S.nodes=S.nodes.filter(q=>q!==dk);pp.o.dir='down';pp.set(-1e8,{wipe:0}).to(wT-.1,{wipe:1},.62,'io').sfx(wT,'slide',.35);
 maskOut(inn);lz.add(lensFront());lz.sway({y:2.5,rot:.4,period:4.2});
 la.to(wL-.04,{s:1.2},.16,'back').to(wL+.3,{s:1.06},.4,'io');lg.to(wL-.04,{v:1.6},.14,'out').to(wL+.4,{v:1},.5,'io');
 {const kc=T1.kids[T1.kids.length-1];kc.set(-1e8,{a:0,y:-30}).to(wT+.42,{a:1,y:0},.26,'back').sfx(wT+.55,'tap',.4)}
 const nb=spare(newBone()),hr=S.group({}),RB=lob(1,.05,17,4);hr.set(-1e8,{v:68});[49,32,17].forEach((r,i)=>hr.to(wI+i*.26,{v:r},.22,'back').sfx(wI+i*.26,'tap',.5));la.to(wI,{s:.86},.22,'io').to(wI+.26,{s:.57},.22,'io').to(wI+.52,{s:.29},.22,'io');lg.to(wI+.1,{v:.5},.4,'io').to(wI+.5,{v:.12},.5,'io');
 les.add(S.dyn((c,t)=>{const R=hr.get('v',t);if(R>=67.5)return;const sp=nb.bake(),ring=d=>{RB.forEach(([x,y],i)=>i?c.lineTo(x*R,y*R+d):c.moveTo(x*R,y*R+d));c.closePath()};c.save();c.beginPath();c.rect(-90,-90,180,180);ring(0);c.clip('evenodd');c.drawImage(sp.face,sp.x,sp.y,sp.w,sp.h);c.restore();for(const[w,v,d]of[[4,'rgba(66,20,8,.62)',1.6],[2.6,'#fff0cd',-.4]]){c.lineWidth=w;c.strokeStyle=v;c.beginPath();ring(d);c.stroke()}},{}));
 // the thread: slack from the lesion to the heart, then let go and wound up
 const th=thread(g,on(les,34,18,g),t=>{const p=on(H,46,276,g)(t),q=rl.get('v',t);return[lerp(p[0],500,q),lerp(p[1],1292,q)]},{w:12,sag:60});const rl=S.group({});rl.set(-1e8,{v:0}).to(wD+.02,{v:1},.5,'in');th.to(wD+.1,{sag:8},.42,'in').to(wD+.5,{a:0},.08,'lin').sfx(wD+.05,'whoosh',.3);
 const kl=coilArt(15);kl.set(-1e8,{x:500,y:1290,s:0,rot:-40}).to(wD+.42,{s:1,rot:0},.42,'back').sfx(wP,'drop',.5);g.add(kl);
 const L1=tagArt('Reason to treat',46,{color:'#f7d987'}),L2=tag2(['No','promise'],50);L1.set(-1e8,{x:-420,y:1276,rot:-8}).to(wI+.1,{x:262,rot:-1.6},.44,'back').sfx(wI+.2,'tap',.6);L2.set(-1e8,{x:1300,y:1226,rot:12,a:0}).set(wP-.02,{a:1}).to(wP,{x:938,rot:2.2},.44,'back').sfx(wP+.1,'tap',.6);g.add(L1,L2);
 for(const t of[wE,wE+.8])H.to(t,{s:.455},.1,'out').to(t+.1,{s:.42},.34,'bounce');S.sfx(wE,'thud',.4);
}
};
