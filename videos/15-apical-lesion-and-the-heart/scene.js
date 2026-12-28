// Hero: one gold thread between a root-tip lesion and a heart. Tight = linked, slack = no clear link.
module.exports=(S,{K,G,D,E,PAL,Node,mix,lerp,clamp,measure,font,rng,noise1})=>{
const A=S.at.bind(S),B=S.B,sin=Math.sin,PI=Math.PI,hyp=Math.hypot,GET=Node.prototype.get;

// ================= helpers =================
// scene matrix of a node, so threads can stay tied to moving things
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const mat=(n,t)=>{let x=n.get('x',t),y=n.get('y',t),r=n.get('rot',t);const w=n.sw,s=n.get('s',t);if(w){const q=(t/w.period+w.phase)*2*PI;r+=w.rot*sin(q);x+=w.x*sin(q);y+=w.y*Math.cos(q)}const c=Math.cos(r*PI/180),d=sin(r*PI/180),sx=n.get('sx',t)*s,sy=n.get('sy',t)*s,L=mul([1,0,0,1,x+n.px,y+n.py],mul([c*sx,d*sx,-d*sy,c*sy,0,0],[1,0,0,1,-n.px,-n.py]));return n.parent?mul(mat(n.parent,t),L):L};
const on=(n,x,y)=>t=>{const m=mat(n,t);return[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]};
const blend=(f,g,n,p)=>t=>{const k=n.get(p,t),a=f(t),b=g(t);return[lerp(a[0],b[0],k),lerp(a[1],b[1],k)]};

// gold paper twine along a list of points
const twine=(c,p,w,{sh=1,dark}={})=>{if(p.length<2)return;const path=(dx,dy)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy));c.stroke()},a0=c.globalAlpha;c.save();c.lineCap=c.lineJoin='round';
 if(sh)for(const[q,al]of[[2.7,.10],[1.9,.13],[1.2,.16]]){c.globalAlpha=a0*al*sh;c.lineWidth=w*q;c.strokeStyle='#030920';path(w*.6,w*1.35)}
 c.globalAlpha=a0;c.lineWidth=w+3;c.strokeStyle='#7d4e16';path(.8,1.8);c.lineWidth=w;c.strokeStyle=dark||'#f2bf47';path(0,0);
 c.lineWidth=Math.max(1.4,w*.2);c.strokeStyle='rgba(138,84,16,.62)';let acc=0,step=w*.95;c.beginPath();for(let i=1;i<p.length;i++){const[x0,y0]=p[i-1],[x1,y1]=p[i],L=hyp(x1-x0,y1-y0)||1,ux=(x1-x0)/L,uy=(y1-y0)/L;let d=step-acc;while(d<=L){const X=x0+ux*d,Y=y0+uy*d,h=w*.42;c.moveTo(X-ux*h*.8-uy*h,Y-uy*h*.8+ux*h);c.lineTo(X+ux*h*.8+uy*h,Y+uy*h*.8-ux*h);d+=step}acc=L-(d-step)}c.stroke();
 c.lineWidth=w*.2;c.strokeStyle='rgba(255,248,214,.6)';path(-w*.12,-w*.26);c.restore()};
// thread from a(t) to b(t). props: sag px, grow 0-1, wob px, pk packet position, pa packet height, fray 0-1
const thread=(a,b,o={})=>{const w=o.w||11,r=rng((o.seed||3)+70),fib=[...Array(10)].map((_,j)=>({o:(j-4.5)/4.5+(r()-.5)*.3,c:r()*.5+.25,g:.03+r()*.13,f:2+r()*3,p:r()*6,k:j===4||j===6}));
 const n=S.dyn((c,t)=>{const g=clamp(n.get('grow',t));if(g<.012)return;const P=a(t),Q=b(t),sg=n.get('sag',t)+(n.get('sag',t)>14?5*sin(t*1.9):0),wob=n.get('wob',t),pa=n.get('pa',t),pk=n.get('pk',t),fr=n.get('fray',t),L=hyp(Q[0]-P[0],Q[1]-P[1])+Math.abs(sg)*1.4,N=Math.round(clamp(L/8,16,150)),dx=(Q[0]-P[0])/(L||1),dy=(Q[1]-P[1])/(L||1);
  const at=(u,off=0)=>{const e=sin(PI*clamp(u)),d=wob*e*sin(t*30+u*7)+(pa?pa*Math.min(1,u*9,(1-u)*9)*Math.exp(-(((u-pk)/.075)**2))*Math.cos((u-pk)*26):0)+off;return[lerp(P[0],Q[0],u)-dy*d,lerp(P[1],Q[1],u)+sg*4*u*(1-u)+dx*d]};
  const seg=(u0,u1)=>{const q=[];for(let i=0;i<=N;i++){const u=lerp(u0,u1,i/N);q.push(at(u))}return q};
  if(fr<=.02){twine(c,seg(0,g),w);return}
  const c0=.52-.30*fr,c1=.52+.30*fr;twine(c,seg(0,c0+.02),w);twine(c,seg(c1-.02,1),w);
  if(o.front)return;fibres(c,t,fr,c0,c1,at)},{z:0,order:o.order??30});
 const fibres=(c,t,fr,c0,c1,at)=>{c.save();c.lineCap='round';for(const f of fib){const spread=f.o*(o.spread||34)*fr,run=(u0,u1,col,lw,ox,oy)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();for(let i=0;i<=40;i++){const u=lerp(u0,u1,i/40),k=(u-c0)/(c1-c0),e=sin(PI*clamp(k)),[x,y]=at(u,spread*e+4*fr*e*sin(u*22*f.f/3+f.p+t*1.3));i?c.lineTo(x+ox,y+oy):c.moveTo(x+ox,y+oy)}c.stroke()};const both=(u0,u1)=>{if(u1<=u0)return;run(u0,u1,'rgba(3,9,32,.28)',5,4,9);run(u0,u1,'#8a5a1a',4.2,.6,1.2);run(u0,u1,f.k?'#f2bf47':'#e2ac3c',3,0,0)};
   if(f.k)both(c0,c1);else{const m=lerp(c0,c1,f.c+.1),h=f.g*fr*.9;both(c0,m-h);both(m+h,c1)}}c.restore()};
 if(o.front)n.front=S.dyn((c,t)=>{const fr=n.get('fray',t);if(fr<=.02||t>=n.t1||t<n.t0)return;c.globalAlpha*=n.get('a',t);const P=a(t),Q=b(t),sg=n.get('sag',t)+5*sin(t*1.9),L=hyp(Q[0]-P[0],Q[1]-P[1])||1,dx=(Q[0]-P[0])/L,dy=(Q[1]-P[1])/L;fibres(c,t,fr,.52-.30*fr,.52+.30*fr,(u,off=0)=>[lerp(P[0],Q[0],u)-dy*off,lerp(P[1],Q[1],u)+sg*4*u*(1-u)+dx*off])},{z:0,order:o.front});
 n.set(-1e8,{sag:o.sag||0,grow:o.grow??1,wob:0,pk:-1,pa:0,fray:0,k:0});n.at=(u,t)=>{const P=a(t),Q=b(t);return[lerp(P[0],Q[0],u),lerp(P[1],Q[1],u)+n.get('sag',t)*4*u*(1-u)]};return n};
// thread wound across something, in its own coordinates
const wind=(g,lines,w=11)=>{const n=S.dyn((c,t)=>{const k=n.get('grow',t);if(k<=.01)return;lines.forEach((l,i)=>{const u=clamp(k*lines.length-i),q=G.smooth(l,false)[0],m=Math.max(2,Math.round(q.length*u));if(u>0)twine(c,q.slice(0,m),w,{sh:.7})})},{z:0});n.set(-1e8,{grow:1});g.add(n);return n};
const pin=(g,x,y,r=13)=>{const n=S.paper(G.ellipse(x,y,r),{color:'gold',to:'gold2',lift:5,thick:3,rough:.4});g.add(n);return n};

// copies of the same thing share their baked sheets (saves memory and time)
const share=(n,src)=>{if(n===src)return n;if(n.shape&&src.shape)n.bake=()=>src.bake();if(n.kids&&src.kids)n.kids.forEach((k,i)=>{if(src.kids[i])share(k,src.kids[i])});return n},FIRST={},one=(key,n)=>{FIRST[key]?share(n,FIRST[key]):FIRST[key]=n;return n};

// ================= heart, front view, apex to the viewer's right =================
const V={ // local coordinates, about 460 x 640
 svc:'M-152 -286 C-134 -296 -112 -296 -94 -286 C-94 -230 -90 -190 -80 -140 L-150 -120 C-154 -180 -154 -230 -152 -286Z',ivc:'M-160 80 L-100 108 L-104 206 C-120 214 -142 212 -156 204Z',
 ra:'M-92 -164 C-148 -178 -204 -126 -212 -44 C-218 40 -190 112 -138 126 C-108 122 -98 40 -80 -30 C-74 -80 -72 -140 -92 -164Z',
 body:'M-96 -108 C-44 -140 56 -150 128 -122 C200 -92 238 -12 228 78 C218 168 180 246 136 270 C108 282 72 262 22 232 C-46 192 -118 172 -146 122 C-162 62 -142 -62 -96 -108Z',
 rv:'M-96 -108 C-60 -130 0 -140 62 -138 C40 -70 48 20 74 110 C90 170 108 220 126 262 C100 276 66 258 22 232 C-46 192 -118 172 -146 122 C-162 62 -142 -62 -96 -108Z',
 la:'M112 -122 C132 -154 190 -156 216 -120 C226 -92 196 -66 164 -74 C138 -80 112 -96 112 -122Z'};
const LAD=[[84,-116],[64,-62],[66,10],[88,104],[126,226]],RCA=[[-46,-124],[-96,-74],[-118,0],[-124,76],[-104,144]],BR=[[[65,-30],[110,6],[158,40],[192,96]],[[76,64],[122,98],[162,150],[176,196]],[[67,14],[26,48],[-14,66],[-58,72]],[[-124,84],[-66,110],[-4,166],[44,214]]];
const heart=(x,y,s,order,o={})=>{const g=S.group({x,y,s,z:0,order}),b=S.group({}),P=(sh,q)=>{const n=S.paper(sh,{lift:7,thick:3,...q});b.add(n);return n},tube=(pts,w,c,q={})=>P(G.strip(pts,w),{color:c,to:mix(typeof c==='string'?c:'red','night',.28),...q});g.add(b);
 const art='#d9544d',vein='#3f73c4';
 tube([[70,-196],[-30,-206],[-130,-196],[-212,-176]],40,mix(vein,'navy',.3));                     // right pulmonary artery, behind
 tube([[176,-112],[214,-126],[254,-128]],30,'#b34a48');tube([[176,-70],[220,-76],[258,-70]],28,'#b34a48');  // left pulmonary veins
 P(V.ivc,{color:mix(vein,'navy',.2)});
 tube([[-40,-300],[-52,-344],[-56,-376]],28,art);tube([[14,-316],[12,-352],[16,-388]],25,art);tube([[66,-304],[80,-340],[92,-370]],25,art);
 tube([[-24,-80],[-44,-180],[-30,-262],[34,-300],[104,-266],[126,-190]],[80,66],art,{lift:9});   // aorta
 P(V.svc,{color:vein,to:mix(vein,'navy',.35)});
 P(V.ra,{color:'#b8433f',to:'#8d2c30',lift:9});
 b.body=P(V.body,{color:'#d64f48',to:'#982b31',lift:12,thick:6,paint:c=>{c.save();const q=G.svg(V.rv)[0];c.beginPath();q.forEach(([X,Y],i)=>i?c.lineTo(X,Y):c.moveTo(X,Y));c.closePath();c.fillStyle='rgba(255,150,120,.16)';c.fill();
  c.lineCap='round';for(let i=0;i<16;i++){const u=i/15;c.strokeStyle=i%2?'rgba(90,16,24,.16)':'rgba(255,190,160,.13)';c.lineWidth=5;c.beginPath();c.moveTo(110+u*110,-96+u*70);c.quadraticCurveTo(150+u*70,60+u*40,120+u*30,250-u*40);c.stroke();c.beginPath();c.moveTo(-130+u*180,-90-u*20);c.quadraticCurveTo(-120+u*170,60,-120+u*230,140+u*110);c.stroke()}
  const h=c.createRadialGradient(150,-20,4,150,-20,110);h.addColorStop(0,'rgba(255,214,190,.42)');h.addColorStop(1,'rgba(255,214,190,0)');c.fillStyle=h;c.fillRect(-250,-250,560,560);c.restore()}});
 const fat='#f0bf85',cor='#8f1f2b';
 BR.forEach(l=>{b.add(S.paper(G.strip(l,[11,4]),{color:fat,lift:2,thick:1,rim:.5,rough:.6}),S.paper(G.strip(l,[5,2]),{color:cor,lift:0,thick:0,rim:0,rough:.2,shadow:0}))});
 [LAD,RCA].forEach(l=>{b.add(S.paper(G.strip(l,[21,8]),{color:fat,lift:3,thick:2,rough:1}),S.paper(G.strip(l,[9,3]),{color:cor,lift:0,thick:0,rim:0,rough:.3,shadow:0}))});
 tube([[4,-62],[34,-140],[84,-196],[150,-210],[222,-186]],[88,46],vein,{lift:10});                  // pulmonary trunk
 P(V.la,{color:'#bd4742',to:'#8d2c30',lift:8});
 // slow two-part beat on the inner group only
 b.set(-1e8,{amp:o.amp??.03,rate:1});b.get=(p,t)=>{const v=GET.call(b,p,t);if(p!=='s')return v;const ph=((t*(o.rate||1.02)+(o.ph||0))%1+1)%1;return v*(1+GET.call(b,'amp',t)*(Math.exp(-(((ph-.14)/.06)**2))+.55*Math.exp(-(((ph-.36)/.07)**2))))};
 one('heart',g);FIRST.heartKids=FIRST.heartKids||[...b.kids];if(g!==FIRST.heart)b.kids.forEach((k,i)=>share(k,FIRST.heartKids[i]));g.b=b;g.apex=on(b,128,254);return g};
const BODY=G.svg(V.body)[0],edgeX=y=>{const x=[];for(let i=0;i<BODY.length;i++){const[a,b]=BODY[i],[c,d]=BODY[(i+1)%BODY.length];if((b-y)*(d-y)<0)x.push(a+(c-a)*(y-b)/(d-b))}return[Math.min(...x),Math.max(...x)]};
const apexLoop=(h,w)=>wind(h.b,[[230,208],[248,228]].map(([l,r])=>{const x0=edgeX(l)[0]+1,x1=edgeX(r)[1]-1;return[0,.25,.5,.75,1].map(u=>[lerp(x0,x1,u),lerp(l,r,u)+9*sin(PI*u)])}),w);

// ================= tooth with a dead pulp, a lesion and a hidden root filling =================
const HOT=[117,336];
const molar=(x,y,s,order,o={})=>{const g=K.tooth(S,{x,y,s,pulp:o.pulp||'pdl'});g.o.order=order;one('outer',g.parts.outer);one('dentin',g.parts.dentin);if(!o.pulp)one('dead',g.parts.pulp);const r=o.r||62,first=n=>{g.add(n);g.kids.splice(o.k||0,0,g.kids.pop());o.k=(o.k||0)+1;return n};o.k=0;
 if(o.lesion!==false){g.halo=first(S.glow({x:HOT[0],y:HOT[1],r:r*2.6,color:'red',a:.55}));g.les=S.group({x:HOT[0],y:HOT[1]});g.les.add(S.paper(G.blob(0,0,r*1.1,r,{seed:3,amp:.16}),{color:'#8e2430',to:'pdl',lift:5,thick:2}),S.paper(G.blob(-2,-2,r*.84,r*.76,{seed:5,amp:.18}),{color:'red',to:'#b52f3c',lift:4,thick:2}),S.paper(G.blob(-8,-8,r*.44,r*.38,{seed:7,amp:.2}),{color:'#ff8f7c',to:'red',lift:3,thick:1}));one('les'+r,g.les);first(g.les)}
 g.fill=S.paper(D.lowerMolarPulp,{color:'orange',to:mix('orange','rust',.35),lift:2,thick:1,rim:.6,dir:'down'});one('fill',g.fill);g.fill.set(-1e8,{wipe:o.filled?1:0});g.add(g.fill);return g};
const caries=g=>{const n=S.paper(G.blob(140,-196,44,54,{seed:11,amp:.2}),{color:'#5a3420',to:'#2c1710',lift:0,thick:0,rim:-1});g.add(n);const m=S.paper(G.blob(112,-160,34,26,{seed:4,amp:.25}),{color:'#3a2015',lift:0,thick:0,rim:0,shadow:0});g.add(m);return[n,m]};

// ================= set =================
S.world('cavern',{y:980,rx:1.5,ry:1.12,seed:5,n:4});S.opts.scrim=true;{const r=rng(8);for(let i=0;i<16;i++){const q=S.paper(G.blob(0,0,3+r()*4,2+r()*3,{seed:i+1,amp:.3}),{x:r()*1080,y:480+r()*860,color:'gold',z:-30,order:3,lift:3,thick:0,a:.7,rough:0});q.to(0,{x:'+='+(r()-.5)*260,y:'-='+(120+r()*260),rot:300*(r()-.5)},S.dur,'lin').sway({x:14,y:8,period:4+r()*4,phase:r()})}}
S.headline('b1',{sub:'What the evidence shows'});S.headline('b8',{sub:'1 of 4, low certainty'});
const JX=275,JY=946,JS=.87,EDGE=262;

// ---- jaw: a block of bone with a clean cut edge on the right ----
const jaw=S.group({x:JX,y:JY,s:JS,z:0,order:10});
{const gap=398,r=rng(15),L=-760,R=EDGE,sp=[];for(let i=0;i<330;i++)sp.push([L+r()*(R-L),46+r()*560,5+r()*13,r()]);const per=X=>Math.abs(((X/gap+.5)%1+1)%1-.5)*2,crest=[],cut=[];for(let X=L;X<=R;X+=15)crest.push([X,30-34*Math.pow(per(X),2.2)]);for(let Y=20;Y<=640;Y+=40)cut.push([R+9*sin(Y/53)+5*sin(Y/19),Y]);
 const spots=c=>{for(const[X,Y,q,k]of sp){c.fillStyle=k>.5?'rgba(176,132,74,.85)':'rgba(196,154,94,.75)';c.beginPath();c.ellipse(X,Y,q*(.8+k*.7),q*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.35)';c.beginPath();c.ellipse(X-q*.12,Y-q*.2,q*(.6+k*.5),q*.45,k*3,0,7);c.fill()}};
 jaw.add(S.paper([[...crest,...cut,[L,640]]],{color:'bone',to:mix('bone','marrow',.35),lift:26,thick:13,res:1,paint:c=>{spots(c);c.strokeStyle='rgba(250,228,180,.9)';c.lineWidth=20;c.lineJoin='round';c.beginPath();[...crest,...cut].forEach(([X,Y],i)=>i?c.lineTo(X-2,Y+4):c.moveTo(X,Y+4));c.stroke()}}));
 const gp=[];for(let X=L;X<=R+4;X+=12)gp.push([X,-34-150*Math.pow(per(X),3.2)]);for(let X=R+4;X>=L;X-=12)gp.push([X,64+10*sin(X/60)-14*per(X)]);
 jaw.add(S.paper([gp],{color:'gum',to:mix('gum','pulp',.22),lift:12,thick:6,res:1}));
 for(const X of[-gap,0]){const o=G.offset(G.svg(D.lowerMolar),9)[0].filter(([a,b])=>b>-26).map(([a,b])=>[a+X,b]);jaw.add(S.paper([o],{color:'#3a1d17',to:'#24110e',lift:0,thick:0,rim:-1.4,rough:.8,shadow:0}))}
 jaw.nb=K.tooth(S,{x:-gap,y:0,s:1,pulp:'pulp'});one('outer',jaw.nb.parts.outer);one('dentin',jaw.nb.parts.dentin);jaw.add(jaw.nb)}
const T=molar(JX,JY,JS,20),decay=caries(T);
const H=heart(800,946,.84,24,{ph:.2}),hLoop=apexLoop(H,13);
const warm=S.glow({x:800,y:910,r:430,color:'gold',a:.42,z:0,order:6});

// ================= b1: the thread plucks the heart =================
const b1=B.b1,tl=A('b1','lesion'),th=A('b1','heart');
const lesT=on(T,HOT[0]+6,HOT[1]),TH=thread(lesT,blend(H.apex,t=>on(T,0,0)(t),{get:()=>0},'k'),{order:26,w:13});
jaw.from(-.6,{x:'-=70'},1.1,'soft');T.from(-.6,{x:'-=70'},1.1,'soft');H.from(-.6,{y:'-=60',rot:-5},1.2,'spring');
TH.set(-1e8,{sag:26}).to(-.3,{sag:5},.7,'spring');
T.les.to(tl-.05,{s:1.28},.3,'back').to(tl+.35,{s:1},.5,'sine').sway({rot:3,period:3.4});T.halo.to(tl-.05,{a:1},.3,'out').to(tl+.6,{a:.6},.6);S.sfx(tl,'pop',.6);
TH.set(tl+.05,{pa:26,pk:0}).to(tl+.05,{pk:1.02},th-tl-.02,'sine').to(th,{pa:0},.02).set(th+.05,{pk:-1});
H.to(th-.05,{rot:9,x:'-=14',y:'+=6'},.28,'out').to(th+.3,{rot:5},.8,'spring');TH.to(th-.02,{wob:7},.08).to(th+.1,{wob:0},.7,'out');S.sfx(th-.03,'thud',.6);
S.coverAt=th+.24;S.coverCam={s:1.06,x:0,y:90};

// ================= b2: the theory, and the string on the tooth =================
{const t0=B.b2.t0,cent=A('b2','century'),foc=A('b2','focal'),inf=A('b2','infection'),theo=A('b2','theory'),pull=A('b2','pulled'),dist=A('b2','distant'),dis=A('b2','disease');
 // a person, with the heart back inside the chest
 const hp=[[0,-345],[30,-338],[47,-312],[46,-282],[34,-252],[22,-238],[24,-218],[56,-204],[92,-192],[112,-166],[120,-120],[126,-66],[134,-6],[140,34],[146,66],[136,92],[120,84],[114,50],[108,8],[100,-46],[90,-96],[82,-122],[80,-70],[74,-22],[82,30],[86,90],[80,150],[72,206],[74,256],[64,312],[62,330],[80,344],[72,352],[34,350],[32,316],[28,256],[22,200],[16,130],[6,66]];
 const F=S.group({x:816,y:962,s:.96,z:0,order:14});F.add(S.paper(G.smooth([...hp,...hp.slice(1).reverse().map(([x,y])=>[-x,y])]),{color:'#7fa6dd',to:'#35609f',lift:24,thick:7,paint:c=>{c.strokeStyle='rgba(20,33,63,.22)';c.lineWidth=5;c.lineCap='round';for(const d of[-1,1]){c.beginPath();c.moveTo(d*58,-196);c.quadraticCurveTo(d*18,-190,d*4,-184);c.stroke()}c.beginPath();c.moveTo(-15,-268);c.quadraticCurveTo(0,-256,15,-268);c.stroke()}}));
 F.from(t0-.1,{y:'+=780'},.85,'soft').sfx(t0,'whoosh',.5);
 H.to(t0-.1,{x:826,y:836,s:.16,rot:0},.8,'io');warm.to(t0-.1,{a:0},.4);H.b.to(t0,{amp:.05},.1);
 hLoop.to(t0-.1,{grow:0},.15);
 // targets the theory blamed on the mouth: joints and organs far away
 const mouth=[0,-262],tg=[[-104,-168],[127,-62],[40,28],[-52,206],[53,206]],dot=S.paper(G.blob(...mouth,13,10,{seed:2}),{color:'red',lift:3,thick:2});
 const lines=tg.map(([x,y],i)=>{const n=thread(()=>mouth,()=>[x,y],{w:6,sag:0,grow:0,seed:i});F.add(n);n.set(-1e8,{sag:[-26,-30,10,20,14][i]}).to(theo-.1+i*.07,{grow:1},.5,'out');return n});S.sfx(theo-.05,'slide',.5);
 F.add(dot);dot.from(inf-.05,{s:0},.4,'back');S.sfx(inf-.05,'tick',.6);
 tg.forEach(([x,y],i)=>{const u=(i<3?dist:dis)-.06+(i%3)*.09,gl=S.glow({x,y,r:84,color:'red',a:.95}),q=S.paper(G.blob(x,y,21,20,{seed:20+i}),{color:'red',to:'#a62836',lift:4,thick:2});F.add(gl,q);gl.from(u,{s:.2,a:0},.4,'out');q.from(u,{s:0},.45,'back').sway({rot:6,period:2,phase:i*.2})});S.sfx(dist-.05,'pop',.5);
 // thread leaves the heart, winds round the neck of the tooth and pulls
 const nk=[[-126,-66],[-60,-52],[0,-48],[60,-52],[128,-66]],neck=wind(T,[nk,nk.map(([x,y])=>[x*.98,y+17])],14);neck.set(-1e8,{grow:0}).to(foc-.35,{grow:1},.5,'sine');
 TH.exit(t0-.1,{a:0},.12);
 const up=S.group({x:560,y:420}),fly=S.dyn(()=>{},{}),str=thread(blend(lesT,on(T,122,-62),fly,'k'),blend(H.apex,on(up,0,0),fly,'j'),{order:27,w:12,seed:6});
 fly.set(-1e8,{k:0,j:0}).to(t0-.05,{j:1},.6,'io').to(t0+.05,{k:1},.6,'io');str.show(t0-.1);str.to(t0-.05,{sag:210},.35,'out').to(foc-.1,{sag:60},.4,'sine').to(theo-.05,{sag:0},.2,'in').to(theo+.15,{wob:5},.02).to(theo+.17,{wob:0},.6,'out');S.sfx(theo+.12,'tap',.5);
 // rock, rock, out
 T.to(theo+.12,{rot:6},.16,'out').to(theo+.3,{rot:-4},.2,'sine').to(theo+.52,{rot:5},.18,'sine');
 T.to(pull-.12,{y:'+=8',rot:-3},.1).to(pull,{x:356,y:796,s:.57,rot:26},.75,'spring');up.to(pull-.02,{x:560,y:380},.5,'out');S.sfx(pull,'snip',.7);str.set(pull+.02,{wob:9}).to(pull+.03,{wob:0},.6);
 T.to(pull+.75,{rot:14},.7,'sine').to(pull+1.45,{rot:21},.7,'sine');
 // the neighbour goes the same way
 const nneck=wind(jaw.nb,[nk],14);nneck.set(-1e8,{grow:0}).to(theo,{grow:1},.3);const nup=t=>[90,430],ns=thread(on(jaw.nb,110,-62),nup,{order:27,w:12,seed:8,sag:30});ns.from(theo+.05,{a:0},.2).to(pull,{sag:0},.2);
 jaw.nb.to(pull+.28,{x:-206,y:-176,s:.58,rot:-20},.7,'spring').to(pull+1,{rot:-10},.8,'sine');S.sfx(pull+.28,'snip',.5);
 // ---- leave ----
 const e=B.b3.t0-.1;F.to(e,{y:'+=820'},.55,'in');F.t1=e+.56;str.exit(e,{a:0},.2);ns.exit(e,{a:0},.2);neck.to(e,{grow:0},.2);jaw.to(e,{y:'+=800'},.65,'in');jaw.nb.set(e+.7,{x:-398,y:0,s:1,rot:0});nneck.hide(e+.2)}

// ================= b3: ten studies on one line =================
const b3=B.b3,TH3=thread(lesT,H.apex,{order:26,w:12,grow:0,seed:3,front:29,spread:46});
{const t0=b3.t0,meta=A('b3','meta-analysis'),link=A('b3','linked'),num=A('b3','38%'),hi=A('b3','higher'),cer=A('b3','certainty'),very=A('b3','very'),low=A('b3','low'),but=A('b3','but')-.1,e=B.b4.t0-.1;
 T.to(t0-.05,{x:128,y:884,s:.55,rot:0},.8,'io');H.to(t0-.05,{x:914,y:926,s:.55,rot:0},.8,'io');H.b.to(t0,{amp:.03},.1);
 TH3.set(-1e8,{sag:16}).to(link-.08,{grow:1},.42,'out');hLoop.to(link+.25,{grow:1},.12);H.to(link+.28,{rot:6},.2,'out').to(link+.5,{rot:2},.7,'spring');{const cv=A('b3','cardiovascular');H.to(cv-.08,{s:.61,rot:-3},.2,'out').to(cv+.14,{s:.55,rot:2},.5,'spring');TH3.to(cv,{wob:5},.05).to(cv+.08,{wob:0},.6);S.sfx(cv-.05,'thud',.35)}
 // make room for the certainty scale
 T.to(but,{x:122,y:802,s:.45},.7,'io');H.to(but,{x:930,y:838,s:.46},.7,'io');TH3.to(link+.3,{wob:6},.05).to(link+.36,{wob:0},.6);S.sfx(link-.05,'whoosh',.6);
 const hook=T.les.to(A('b3','lesions')-.05,{s:1.35},.25,'back');hook.to(A('b3','lesions')+.3,{s:1},.5,'sine');
 // cards: exactly ten
 const r=rng(12);for(let i=0;i<10;i++){const u=.075+i*.0885,g=S.group({x:0,y:0,s:1.14,z:0,order:28});g.to(but,{s:1},.7,'io');g.add(S.paper(G.rect(-28,0,56,84),{color:'cream',to:'tan',lift:9,thick:2,rough:.8,px:0,py:0,paint:c=>{c.fillStyle='rgba(20,33,63,.85)';c.fillRect(-20,16,34,6);c.fillStyle='rgba(42,84,160,.38)';for(let k=0;k<6;k++)c.fillRect(-20,30+k*8,[40,36,40,28,38,22][k],4)}}),S.paper(G.rrect(-5,-13,10,30,3),{color:'gold2',to:'rust',lift:5,thick:2}));one('card',g);
  const f=t=>TH3.at(u,Math.max(t,link+.4));
  g.from(meta-.05+i*.055,{y:'-=250',rot:(r()-.5)*70},.5,'soft').sway({rot:2.4,period:2.2+r(),phase:r()});
  g.to(very-.05+i*.03,{rot:(i%2?1:-1)*(9+r()*7)},.35,'out').to(very+.35+i*.03,{rot:(i%2?-1:1)*(4+r()*6)},.8,'sine');
  g.to(e+i*.03,{y:'+=560',x:'+='+Math.round((r()-.5)*220),rot:(r()-.5)*260},.7,'in');g.t1=e+.75+i*.03;g.get=(p,t)=>GET.call(g,p,t)+(p==='y'?f(t)[1]-2:p==='x'?f(t)[0]:0)}
 S.sfx(meta,'flip',.6);
 const ten=S.tag('10 studies',{x:508,y:810,size:56,color:'cream',order:40,z:0}).from(meta+.15,{s:.5,a:0},.4,'back').exit(num-.3,{a:0,y:'-=30'},.25);
 const n=S.text('38%',{size:240,x:508,y:812,color:'yellow',order:40,z:0,lift:14,thick:6}).from(num-.1,{s:.4,a:0},.55,'back').to(but,{x:536,y:716,s:1},.7,'io');S.sfx(num-.05,'thud',.6);
 const l1=S.text('higher risk',{size:62,x:508,y:946,color:'enamel',order:40,z:0}).from(hi-.1,{y:'+=26',a:0},.35).to(but,{x:536,y:836,s:.93},.7,'io'),l2=S.text('association only',{size:43,x:508,y:1000,color:'gold',order:40,z:0}).from(hi+.35,{y:'+=20',a:0},.35).to(but,{x:536,y:884,s:.93},.7,'io');
 // certainty scale: four steps, only the lowest is lit
 const q=S.group({x:540,y:1214,z:0,order:36}),steps=['Very low','Low','Moderate','High'];q.add(S.text('Certainty of evidence',{size:42,x:-440,y:-92,align:'left',color:'enamel'}));
 steps.forEach((s,i)=>{const X=-330+i*220,mk=(col,to,ink)=>S.paper(G.rrect(-104,-46,208,92,16),{x:X,y:0,color:col,to,lift:12,thick:5,px:0,py:0,paint:c=>{c.fillStyle=ink;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(42,700);c.fillText(s,0,15)}});q.add(mk('#33476c','#26385a','rgba(207,223,245,.62)').from(cer-.12+i*.07,{y:'+=60',a:0},.4,'soft'));if(!i){const w=mk('red','#c23b47','#fffdf6');q.add(w);w.from(very-.08,{s:.6,a:0},.45,'back').to(low,{s:1.12},.2,'out').to(low+.2,{s:1.02},.4,'sine')}});
 q.from(cer-.14,{y:'+=20'},.3);S.sfx(cer-.1,'slide',.5);S.sfx(very-.05,'thud',.6);
 TH3.to(very-.05,{fray:1,sag:30},1.1,'out');S.sfx(very,'tear',.7);n.to(very,{a:.5,s:.95},.7);l1.to(very,{a:.6},.7);
 for(const k of[n,l1,l2,q])k.exit(e,{a:0,y:'-=40'},.3);TH3.exit(e+.1,{a:0},.35)}

// ================= the cohort: nine folded paper dolls =================
const dolls=[];{const d='M0 -66 C15 -66 25 -55 25 -41 C25 -30 19 -21 10 -17 L10 -12 C26 -10 36 -4 60 4 L60 24 L32 18 L40 58 L22 58 L20 72 L4 72 L0 48 L-4 72 L-20 72 L-22 58 L-40 58 L-32 18 L-60 24 L-60 4 C-36 -4 -26 -10 -10 -12 L-10 -17 C-19 -21 -25 -30 -25 -41 C-25 -55 -15 -66 0 -66Z';
 for(let i=0;i<9;i++){const n=S.paper(d,{x:60+i*120,y:1246,z:0,order:34+(i%2)*.1,color:i%2?'#e9dcbd':'cream',to:i%2?'#cdb98c':'#e8d9b4',lift:10,thick:3,px:0,py:72,rough:.7});one('doll'+i%2,n);dolls.push(n)}
 dolls.move=(t,open,d=.6)=>{dolls.forEach((n,i)=>{const X=60+i*120;if(open){n.set(t-.02,{x:540+(i-4)*9,sx:.1,y:1246,a:0}).to(t,{a:1},.08).to(t,{x:X},d+Math.abs(i-4)*.03,'soft').to(t,{sx:1},d+.1,'soft')}else n.to(t,{x:540+(i-4)*9,sx:.1},d,'in').to(t+d*.75,{a:0},d*.25)});S.sfx(t,'slide',.5)};
 dolls.wave=(t,h=16)=>dolls.forEach((n,i)=>n.to(t+i*.06,{y:'-='+h},.14,'out').to(t+i*.06+.14,{y:1246},.3,'bounce'));
 dolls.forEach(n=>n.set(-1e8,{a:0}))}

let tag09;
// ================= b4: one cohort, two answers =================
const hSide=on(H.b,-206,-30),TOP=thread(on(T,118,-62),hSide,{order:26,w:13,grow:0,seed:4}),LOW=thread(on(T,118,-40),H.apex,{order:25,w:13,grow:0,seed:5});
{const t0=B.b4.t0,big=A('b4','large'),two=A('b4','two'),ans=A('b4','different'),e=B.b5.t0-.05;
 T.to(t0-.05,{x:176,y:850,s:.68},.7,'io');T.les.to(t0,{s:0},.4,'in');T.halo.to(t0,{a:0},.3);decay.forEach(n=>n.to(t0,{a:0},.3));hLoop.to(t0,{grow:0},.2);H.to(t0-.05,{x:868,y:872,s:.72,rot:0},.7,'io');
 dolls.move(big-.12,true,.6);dolls.wave(A('b4','cohort')+.15,12);
 TOP.to(two-.12,{grow:1},.4,'out').to(two+.25,{wob:6},.04).to(two+.3,{wob:0},.6);H.to(two+.26,{rot:-3},.2,'out').to(two+.5,{rot:0},.5,'spring');S.sfx(two-.08,'whoosh',.5);
 LOW.set(-1e8,{sag:40}).to(ans-.12,{grow:1},.4,'out').to(ans-.05,{sag:170},.8,'spring');S.sfx(ans-.08,'drop',.5);
 const ride=(n,th,u)=>{n.get=(p,t)=>GET.call(n,p,t)+(p==='x'?th.at(u,t)[0]:p==='y'?th.at(u,t)[1]:0)},a=S.tag('2009',{x:0,y:0,size:50,color:'yellow',order:41,z:0}).from(two+.12,{s:.5,a:0},.4,'back'),b=S.tag('2020',{x:0,y:0,size:50,color:'steel',order:41,z:0}).from(ans+.2,{s:.5,a:0},.4,'back');
 b.exit(e,{a:0,y:'+=40'},.3);LOW.exit(e,{a:0},.3);tag09=a;a.to(B.b5.t0-.05,{s:.84},.6,'io');ride(b,LOW,.5);const p4=pin(H.b,-206,-30,15);p4.from(two+.2,{s:0},.3,'back');p4.hide(B.b6.t0+2)}

// ================= b5: the 2009 snapshot =================
const shot=[];{const b=B.b5,p=A('b5','paper'),mul_=A('b5','multiple'),rc=A('b5','canals'),n62=A('b5','62%'),odds=A('b5','odds'),cor=A('b5','coronary'),only=A('b5','only'),most=A('b5','most'),tee=A('b5','teeth');
 T.to(b.t0-.05,{x:222,y:812,s:.47},.7,'io');H.to(b.t0-.05,{x:826,y:834,s:.45},.7,'io');
 const back=S.paper(G.rect(-450,-180,900,360),{x:540,y:810,color:'#6f98d3',to:'#294f8d',lift:0,thick:0,rough:0,z:0,order:18,paint:c=>{const g=c.createRadialGradient(180,-10,10,180,-10,420);g.addColorStop(0,'rgba(255,232,180,.38)');g.addColorStop(1,'rgba(255,232,180,0)');c.fillStyle=g;c.fillRect(-460,-200,920,400)}});
 const frame=S.paper(G.add(G.rrect(-484,-200,968,520,10),G.rrect(-440,-160,880,326,6)),{x:540,y:810,color:'cream',to:'#eadfc4',lift:22,thick:6,rough:.6,z:0,order:33,px:0,py:60});
 for(const q of[back,frame])q.from(p-.42,{y:'-=760',rot:-7},.5,'soft');S.sfx(p-.4,'whoosh',.5);S.sfx(p+.05,'flip',.8);
 const fl=S.dyn((c,t)=>{const g=c.createRadialGradient(540,860,120,540,860,760);g.addColorStop(0,'rgba(255,253,246,1)');g.addColorStop(.45,'rgba(255,253,246,.8)');g.addColorStop(1,'rgba(255,253,246,0)');c.fillStyle=g;c.fillRect(-60,100,1200,1520)},{z:0,order:60});fl.set(-1e8,{a:0}).set(p+.02,{a:.92}).to(p+.07,{a:0},.45,'out');fl.show(p).hide(p+.6);
 H.b.to(p,{amp:0},.02);
 const T2=molar(424,812,.47,20,{lesion:false});T2.from(mul_-.12,{y:'+=230',s:.2},.5,'back');S.sfx(mul_-.08,'pop',.5);
 const nk=[[-126,-66],[-60,-52],[0,-48],[60,-52],[128,-66]],w1=wind(T,[nk],15),w2=wind(T2,[nk],15);w1.set(-1e8,{grow:0}).to(A('b5','tied')-.1,{grow:1},.3);w2.set(-1e8,{grow:0}).to(mul_+.2,{grow:1},.3);
 const link=S.dyn(()=>{},{});link.set(-1e8,{k:0}).to(mul_-.05,{k:1},.4,'io');TOP.hide(mul_-.05);
 const t1=thread(on(T,118,-62),on(T2,-118,-62),{order:21,w:11}).show(mul_+.12),t2=thread(blend(on(T,118,-62),on(T2,118,-62),link,'k'),hSide,{order:26,w:11,seed:4}).show(mul_-.05);
 tag09.get=(p,t)=>GET.call(tag09,p,t)+(p==='x'||p==='y'?(t<mul_-.05?TOP:t2).at(.5,t)[p==='x'?0:1]:0);tag09.hide(B.b6.t0+1.6);
 t2.to(mul_+.4,{wob:6},.04).to(mul_+.46,{wob:0},.6);
 for(const q of[T,T2])q.fill.to(A('b5','root')-.05,{wipe:1},rc-A('b5','root')+.55,'io');S.sfx(A('b5','root'),'slide',.5);
 const big=S.text('62%',{size:140,x:98,y:1056,align:'left',color:'navy',order:42,z:0,lift:3,thick:1}).from(n62-.1,{s:.5,a:0},.5,'back');S.sfx(n62-.05,'thud',.6);
 const lb=S.text('higher odds',{size:54,x:424,y:1060,align:'left',color:'navy',order:42,z:0,lift:2,thick:0}).from(A('b5','higher')-.05,{x:'-=40',a:0},.4);
 const pill=S.tag('25+ teeth',{x:872,y:1056,size:44,color:'yellow',order:43,z:0}).from(most+.02,{s:.5,a:0},.4,'back');S.sfx(most,'pop',.5);
 // existing disease: the coronary arteries light up, already narrowed
 const hot=S.group({}),glow=[LAD,RCA,...BR].map((l,i)=>S.paper(G.strip(l,i<2?[17,7]:[9,4]),{color:'yellow',lift:1,thick:1,rim:0,along:l,alongW:60}));hot.add(...glow);H.b.add(hot);glow.forEach((q,i)=>q.set(-1e8,{reveal:0}).to(cor-.08+i*.07,{reveal:1},.5,'out'));
 [[66,-28],[80,70],[-118,-6]].forEach(([x,y],i)=>{const q=S.paper(G.blob(x,y,17,15,{seed:i+3}),{color:'#3a1d17',lift:3,thick:2});hot.add(q);q.from(A('b5','disease')-.1+i*.1,{s:0},.35,'back')});S.sfx(cor,'tick',.5);hot.hide(B.b6.t0+1.2);
 // most teeth remained: exactly 25, 13 above and 12 below
 dolls.move(only-.25,false,.35);
 const row=[];for(let i=0;i<25;i++){const up=i<13,k=up?i-6:i-13-5.5,q=S.paper(D.mini,{x:540+k*69,y:(up?1194:1272)+(up?-1:1)*(-.34*k*k*.55)*1,s:.6,sy:up?-1:1,color:'yellow',to:'#e0a030',z:0,order:35,lift:8,thick:3,px:0,py:0});one('mini'+(i<13),q);q.from(most-.1+i*((B.b5.t1-most-.35)/25)*.8,{s:0,rot:-30},.35,'back');q.to(B.b6.t0-.15+(i%5)*.02,{y:'+=420'},.45,'in');q.t1=B.b6.t0+.5;row.push(q)}
 shot.push(back,frame,T,T2,H,big,lb,pill);shot.t=[t1,t2];shot.wind=[w1]}

// ================= b6: the snapshot becomes a film =================
const HB={};{const b=B.b6,t0=b.t0-.12,coh=A('b6','cohort'),same=A('b6','same'),no=A('b6','no'),lk=A('b6','link'),nw=A('b6','new'),hd=A('b6','heart'),e=B.b7.t0-.15,W0=760,run=coh+.15-t0,dist=W0*3+850;
 for(const q of shot)q.to(t0,{x:'-='+dist},run,'sine');S.sfx(t0,'whoosh',.5);S.sfx(t0+.6,'slide',.4);S.sfx(t0+1.3,'slide',.4);
 for(const q of[shot[0],shot[1],shot[3],shot[5],shot[6],shot[7],...shot.t])q.t1=t0+run;for(const q of shot.wind)q.to(t0+run,{grow:0},.01);
 const F=S.group({x:540-3*W0,y:815,z:0,order:18}),hole=[];for(let x=-W0/2+20;x<W0*3.5+500;x+=54)for(const y of[-196,196])hole.push(...G.rrect(x-14,y-11,28,22,5));
 F.add(S.paper(G.add(G.rect(-W0/2,-224,W0*4+520,448),hole),{color:'#1a1820',to:'#0f1220',lift:24,thick:4,rough:.4,res:1}));
 const sag=[34,78,122,150];for(let i=0;i<4;i++){const X=i*W0,g=S.group({x:X});F.add(g);g.add(S.paper(G.rrect(-352,-168,704,336,10),{color:i<3?'#6f98d3':'#7ea8e2',to:'#294f8d',lift:0,thick:0,rim:-1,rough:.4,paint:c=>{const q=c.createRadialGradient(180,-10,10,180,-10,380);q.addColorStop(0,'rgba(255,232,180,.4)');q.addColorStop(1,'rgba(255,232,180,0)');c.fillStyle=q;c.fillRect(-360,-180,720,360)}}));
  const a=molar(-262,0,.42,0,{lesion:false,filled:true}),a2=molar(-92,0,.42,0,{lesion:false,filled:true}),h=heart(234,22,.44,0,{ph:i*.21,amp:.045}),nk=[[-126,-66],[-60,-52],[0,-48],[60,-52],[128,-66]];g.add(a,a2);wind(a,[nk],15);wind(a2,[nk],15);
  const c1=thread(()=>[-212,-26],()=>[-142,-26],{w:9}),c2=thread(()=>[-42,-26],()=>[234-206*.44,22-30*.44],{w:10,sag:sag[i],seed:i+2});g.add(c1,h,c2);
  if(i===3){HB.h=h;HB.g=g;c2.set(-1e8,{sag:96}).to(no-.05,{sag:158},.9,'spring')}}
 F.add(S.paper(G.rrect(4*W0-352,-168,704,336,10),{color:'#22304f',to:'#1a2542',lift:0,thick:0,rim:-1}));F.from(t0,{x:'+='+dist},run,'sine');
 // years pass with the frames
 const n=S.counter({x:612,y:1112,align:'right',size:150,dp:1,color:'yellow',order:40,z:0,lift:12}).from(t0+.85,{a:0,s:.7},.35,'back');n.to(t0+.2,{v:15.8},run-.2,'sine');
 const yr=S.text('years',{size:64,x:640,y:1130,align:'left',color:'enamel',order:40,z:0}).from(t0+.92,{a:0,x:'+=40'},.4);S.sfx(coh+.1,'tick',.6);
 dolls.move(same-.12,true,.45);dolls.wave(coh+.35,7);
 S.sfx(no,'drop',.6);
 HB.h.b.to(nw-.1,{amp:.08},.3);const gl=S.glow({x:234,y:10,r:220,color:'gold',a:.55});HB.g.add(gl);HB.g.kids.splice(1,0,HB.g.kids.pop());gl.from(nw-.1,{a:0},.5);S.sfx(hd,'thud',.4);
 F.to(e,{x:'-=1500'},.75,'in');F.t1=e+.76;n.exit(e-.2,{a:0,y:'+=30'},.2);yr.exit(e-.2,{a:0,y:'+=30'},.2);dolls.move(e-.24,false,.26)}

// ================= b7: which question did they ask? =================
const Q=[],QT=[];{const b=B.b7,ask=A('b7','asked'),rt=A('b7','root'),cn=A('b7','canals'),tho=A('b7','though'),co=A('b7','cohorts'),les=A('b7','lesions'),are=A('b7','are'),spl=(A('b7','are')+A('b7','split'))/2;
 const M=S.group({x:0,y:0,z:0,order:30,px:140,py:760}),r=rng(31),sp=[];for(let i=0;i<150;i++)sp.push([-80+r()*1240,560+r()*860,12+r()*34,r()]);
 const root=q=>G.svg(`M${318-q} 520 C${322-q} 690 ${360-q} 850 ${424-q*.8} 984 C${456-q*.6} 1052 ${498-q*.3} ${1118+q*.8} 540 ${1126+q} C${580+q*.3} ${1122+q*.8} ${606+q*.6} 1056 ${632+q*.8} 976 C${684+q} 846 ${716+q} 690 ${728+q} 520Z`);
 M.add(S.paper(G.rect(-120,540,1320,960),{color:'#dcb679',to:'#c09055',lift:30,thick:8,res:1,paint:c=>{for(const[X,Y,R,k]of sp){c.fillStyle=k>.5?'rgba(150,104,54,.75)':'rgba(168,122,68,.7)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(92,58,28,.4)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}}}));
 M.add(S.paper(root(44),{color:'#f3dfb4',to:'#e6c88f',lift:3,thick:2}),S.paper(root(22),{color:'#4b2a1f',to:'#35190f',lift:0,thick:0,rim:-1}),S.paper(root(4),{color:'#dcc08a',to:'#c9a368',lift:6,thick:3}),
  S.paper(root(-20),{color:'dentin',to:mix('dentin','marrow',.3),lift:1,thick:0,rim:0,paint:c=>{c.strokeStyle='rgba(150,104,50,.18)';c.lineWidth=3;for(let i=0;i<34;i++){const y=560+i*17;c.beginPath();c.moveTo(330,y-40);c.quadraticCurveTo(430,y-14,500,y+18);c.stroke();c.beginPath();c.moveTo(720,y-40);c.quadraticCurveTo(630,y-14,560,y+18);c.stroke()}}}));
 const cv=[[524,500],[527,720],[533,920],[541,1112]];M.add(S.paper(G.strip(cv,[112,16]),{color:'#6b3b22',lift:0,thick:0,rim:-1}));const gp=S.paper(G.strip([[524,500],[527,720],[533,920],[540,1100]],[96,12]),{color:'orange',to:'#c9652a',lift:5,thick:3,paint:c=>{c.strokeStyle='rgba(120,50,14,.35)';c.lineWidth=5;for(const d of[-18,14]){c.beginPath();c.moveTo(524+d*1.6,500);c.quadraticCurveTo(530+d,800,539+d*.1,1090);c.stroke()}}});M.add(gp);
 const e0=b.t0-.12;M.from(e0,{x:'+=1240'},.7,'soft').sfx(e0,'whoosh',.5);
 // the empty question: a dashed ring where a lesion would sit
 const ring=S.dyn((c,t)=>{const k=ring.get('grow',t);if(k<=0)return;c.beginPath();c.arc(541,1190,86,0,7);c.fillStyle=`rgba(40,18,14,${.62*k})`;c.fill();c.setLineDash([26,17]);c.lineDashOffset=-t*26;c.lineCap='round';c.lineWidth=8;c.strokeStyle='rgba(60,28,16,.55)';c.beginPath();c.arc(544,1195,92,-1.6,-1.6+6.28*k);c.stroke();c.strokeStyle='#ff9a86';c.beginPath();c.arc(541,1190,92,-1.6,-1.6+6.28*k);c.stroke();c.setLineDash([])},{});ring.set(-1e8,{grow:0}).to(tho-.3,{grow:1},.5,'out');M.add(ring);
 const qm=S.text('?',{x:541,y:1188,size:120,color:'#ff9a86'});M.add(qm);qm.from(tho-.05,{s:.2,a:0},.4,'back');S.sfx(tho-.1,'pop',.6);
 const lens=K.magnifier(S,{x:530,y:830,r:158,rot:-52});lens.o.order=44;lens.add(S.dyn(c=>{const g=c.createRadialGradient(-50,-60,10,0,0,158);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(.6,'rgba(255,246,220,.12)');g.addColorStop(1,'rgba(255,255,255,.2)');c.fillStyle=g;c.beginPath();c.arc(0,0,158,0,7);c.fill()},{}));lens.from(ask-.15,{x:'+=620',y:'-=120',rot:-20},.75,'soft').sway({x:5,y:7,rot:1,period:3});S.sfx(ask,'slide',.4);
 gp.to(cn-.1,{shade:0},.1);
 lens.to(tho-.35,{y:'-=70',x:'+=20'},.5,'io');lens.exit(co-.34,{x:'+=760',y:'-=60',a:0},.32);
 const zo=co-.12;M.to(zo,{s:.2},.55,'io').to(zo+.3,{a:0},.25);M.t1=zo+.56;S.sfx(zo,'whoosh',.4);
 // four cohorts, two answers
 H.set(e0-.2,{x:1400,y:948,s:.86,rot:0});H.to(co+.02,{x:792},.65,'soft');H.b.to(e0,{amp:.03},.1);warm.set(e0,{x:792,y:930}).to(co+.2,{a:.35},.6);
 for(let i=0;i<4;i++){const q=i?molar(136,697+i*166,.235,20+i*.01,{r:122}):T,Y=697+i*166;if(!i){q.set(e0,{x:136,y:Y,s:.235,rot:0,a:0});q.les.set(e0,{s:0});q.fill.set(e0,{wipe:0});q.to(co-.02,{a:1},.15).to(co-.02,{s:.27},.2,'out').to(co+.2,{s:.235},.3,'sine')}else q.from(co+i*.09,{s:.05,x:'-=60'},.45,'back');
  const k=les-.1+i*.05;if(i){q.les.from(k,{s:0},.4,'back');q.halo.from(k,{a:0},.4)}else{q.les.to(k,{s:1.95},.4,'back');q.halo.to(k,{a:.55},.4)}
  const end=[[-196,-96],[-210,-6],[-168,112],[-62,184]][i],tight=i<2,th=thread(on(q,HOT[0]+20,HOT[1]),on(H.b,...end),{order:26+i*.01,w:12,grow:0,seed:i+2,sag:42});QT.push(th);th.to(les+.12+i*.05,{grow:1},.38,'out');const p=pin(H.b,...end,15);p.from(les+.38+i*.05,{s:0},.3,'back');p.exit(B.b8.t0-.05,{s:0},.15);
  if(tight)th.to(spl-.05,{sag:0},.22,'in').to(spl+.18,{wob:7},.03).to(spl+.22,{wob:0},.7);else th.to(spl-.05,{sag:i===2?140:104},.9,'spring');if(i)Q.push(q)}
 S.sfx(les-.05,'pop',.5);S.sfx(spl,'snip',.6);H.to(spl+.16,{rot:3,x:'-=10'},.2,'out').to(spl+.38,{rot:0,x:792},Math.max(.2,Math.min(.6,b.end-spl-.4)),'sine')}

// ================= b8: one marker of four =================
{const b=B.b8,t0=b.t0+.02,cr=A('b8','c-reactive'),fell=A('b8','fell'),aft=A('b8','after'),tr=A('b8','treatment'),oth=A('b8','other'),mk=A('b8','markers'),did=A('b8',"didn't"),cl=A('b8','clearly'),e=B.b9.t0-.1;
 Q.forEach((q,i)=>q.exit(t0+i*.04,{x:'-=300'},.35));QT.forEach(q=>q.exit(t0-.08,{a:0},.16));H.to(t0,{x:1440},.48,'io');warm.to(t0,{a:0},.4);
 T.to(t0+.02,{x:JX,y:JY,s:JS},.8,'io');T.les.to(t0+.02,{s:1},.8,'io');T.halo.to(t0+.1,{a:.6},.5);
 jaw.set(t0-.1,{x:JX,y:JY+800}).to(t0+.1,{y:JY},.75,'soft');
 const mkDrop=(x,y,l,i)=>{const g=S.group({x,y,z:0,order:22});g.body=S.paper(D.drop,{s:.86,color:'#d8434b',to:'#8e2030',lift:18,thick:7,px:0,py:0,paint:c=>{c.save();c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.ellipse(-52,34,13,46,.35,0,7);c.fill();c.restore()}});g.add(g.body);g.add(S.text(l,{x:0,y:46,size:l.length>4?50:60,color:'white',lift:3,thick:1}));g.from(cr+.38+i*.08,{y:'-=200',a:0,s:.6},.5,'soft').sway({y:4,rot:1,period:2.6,phase:i*.23});return g};
 const dp=[['CRP',660,792],['IL-6',900,792],['TNF-α',660,1130],['IL-1β',900,1130]].map(([l,x,y],i)=>mkDrop(x,y,l,i));S.sfx(cr+.4,'drop',.6);
 dp[0].to(fell-.05,{y:'+=62',s:.64},.75,'soft');const pale=S.paper(D.drop,{s:.86,color:'#f0a49a',to:'#d9776f',lift:0,thick:0,px:0,py:0,a:0});dp[0].add(pale);dp[0].kids.splice(1,0,dp[0].kids.pop());pale.to(fell,{a:1},.7);S.sfx(fell,'drop',.7);
 const badge=(x,y,t,ok)=>{const g=S.group({x,y,z:0,order:40});g.add(S.paper(G.ellipse(0,0,37),{color:ok?'green':'steel',lift:10,thick:4}),S.paper(ok?G.tf(G.svg(D.arrow),{rot:90,s:.15}):G.rrect(-18,-5,36,10,4),{color:'night',lift:0,thick:0,rim:0,shadow:0}));g.from(t,{s:0},.4,'back');return g};
 const bd=[badge(738,760,fell+.35,true)];
 {const m=A('b8','meta-analysis');dp[0].to(m,{y:'+=16',s:.6},.22,'out').to(m+.22,{y:'-=16',s:.64},.5,'spring');bd[0].to(m,{y:'+=16'},.22,'out').to(m+.22,{y:'-=16'},.5,'spring')}
 // treatment: canals filled from the crown down, lesion shrinks by about half
 T.fill.to(aft-.1,{wipe:1},.9,'io');T.les.to(tr,{s:.55},1.3,'io');T.halo.to(tr,{a:.25},1);S.sfx(aft,'slide',.5);
 [1,2,3].forEach((k,j)=>{const g=dp[k],u=oth-.05+j*.12;for(let i=0;i<5;i++)g.to(u+i*.09,{rot:i===4?0:(i%2?-6:6)},.09,'sine');bd.push(badge(g.get('x',1e6)+84,g.get('y',1e6)-62,did-.05+j*.13,false))});S.sfx(oth,'tick',.5);S.sfx(did,'tap',.5);
 dp.forEach((g,i)=>g.exit(e+i*.05,{y:'+=700'},.5,'in'));bd.forEach(g=>g.exit(e-.05,{s:0},.2))}

// ================= b9: the trial that isn't there =================
const SH=150,HOLE=[548,1010];let T9,end9;{const b=B.b9,t0=b.t0-.1,tri=A('b9','trial'),shown=A('b9','shown'),rc=A('b9','root'),pre=A('b9','prevent'),ha=A('b9','heart'),at=A('b9','attacks'),st=A('b9','strokes'),e=B.b10.t0-.1;
 for(const q of[jaw,T])q.to(t0,{x:'-='+SH},.8,'io');
 H.set(t0-.2,{x:1400,y:966,s:.74,rot:0});H.to(t0+.1,{x:868},.7,'soft').to(st-.42,{y:838,s:.58},.45,'io');warm.set(t0,{x:868,y:950}).to(t0+.3,{a:.3},.5);
 // a card-shaped hole
 const hw=104,hh=140,card=G.rrect(-hw,-hh,hw*2,hh*2,14),hole=S.group({x:HOLE[0],y:HOLE[1],z:0,order:19});
 hole.add(S.paper(card,{color:'#0c1222',to:'#141b2c',lift:0,thick:0,rim:-2.4}),S.dyn((c,t)=>{c.setLineDash([24,16]);c.lineDashOffset=-t*22;c.lineCap='round';c.lineWidth=7;c.strokeStyle='#f4ecdc';c.beginPath();c.roundRect(-hw,-hh,hw*2,hh*2,14);c.stroke();c.setLineDash([]);c.fillStyle='rgba(207,223,245,.16)';for(let i=0;i<4;i++)c.fillRect(-hw+30,8+i*26,[148,130,148,86][i],10)},{}),S.text('Trial',{x:0,y:-78,size:54,color:'#8d9bb8',lift:0,thick:0}));
 hole.from(tri-.12,{s:.3,a:0},.5,'back').sfx(tri-.08,'thud',.6);
 end9=S.group({x:HOLE[0]-hw-14,y:HOLE[1]+6});const st9=on(T,HOT[0]+4,HOT[1]-6);
 T9=thread(st9,on(end9,0,0),{order:27,w:12,grow:0,sag:36,seed:9});T9.to(t0+.45,{grow:1},.6,'out');S.sfx(t0+.5,'whoosh',.4);
 // reaches for the heart, falls short, drops into the gap
 end9.to(pre-.1,{x:HOLE[0]+hw-6,y:HOLE[1]-46},ha-pre+.15,'out').to(at-.1,{x:HOLE[0]-26,y:HOLE[1]+84},.7,'bounce');T9.to(pre-.1,{sag:0},.4,'io').to(at-.1,{sag:96},.7,'spring');S.sfx(at,'drop',.6);
 T.fill.to(rc-.05,{shade:0},.1);T.to(rc-.08,{s:JS*1.04},.18,'out').to(rc+.12,{s:JS},.4,'sine');
 H.to(ha-.05,{s:.8},.18,'out').to(ha+.13,{s:.74},clamp(st-ha-.6,.05,.4),'sine');
 // brain
 const br=S.group({x:866,y:1180,z:0,order:24}),bl={color:'#e39aa2',to:'#b9606f',lift:14,thick:5};br.add(S.paper('M4 60 C26 74 42 92 48 138 L16 144 C12 112 -4 92 -18 74Z',{color:'#d9aa8c',to:'#b07f63',lift:8,thick:3}),S.paper('M36 54 C70 40 132 40 142 64 C140 100 86 114 54 100 C36 88 30 68 36 54Z',{color:'#c9747f',to:'#94485a',lift:9,thick:3,paint:c=>{c.strokeStyle='rgba(90,24,40,.35)';c.lineWidth=3;for(let i=0;i<5;i++){c.beginPath();c.moveTo(38,60+i*9);c.quadraticCurveTo(90,50+i*11,142,60+i*9);c.stroke()}}}),
  S.paper('M-152 26 C-176 -36 -136 -106 -70 -118 C-14 -142 78 -132 122 -86 C164 -48 164 18 130 44 C108 66 66 74 34 64 C0 88 -52 90 -84 68 C-122 70 -146 54 -152 26Z',{...bl,paint:c=>{c.lineCap='round';for(const[col,w,o]of[['rgba(96,24,44,.55)',7,0],['rgba(255,226,220,.4)',3,-5]]){c.strokeStyle=col;c.lineWidth=w;for(const p of['M-84 66 C-60 30 -20 26 20 20 C60 12 90 0 104 -20','M-10 -126 C-22 -90 -2 -70 -14 -36 C-20 -10 -8 6 4 20','M30 -124 C22 -92 42 -72 28 -42 C24 -20 36 -4 44 12','M-128 -72 C-100 -78 -96 -48 -72 -56 C-50 -64 -60 -92 -40 -100','M-150 -10 C-120 -20 -110 4 -84 -8 C-60 -18 -50 4 -34 -10','M70 -118 C62 -86 90 -78 78 -48','M150 -30 C124 -40 112 -18 92 -30','M-120 40 C-100 26 -84 36 -70 22','M50 56 C62 36 90 40 104 24 C116 12 130 16 142 6']){const q=G.svg(p)[0];c.beginPath();q.forEach(([X,Y],i)=>i?c.lineTo(X+o*.4,Y+o):c.moveTo(X+o*.4,Y+o));c.stroke()}}}}));
 br.from(st-.12,{s:.2,a:0},.5,'back').sway({rot:1.5,y:4,period:3.4});S.sfx(st-.08,'pop',.6);
 br.exit(e,{x:'+=420'},.45,'in');hole.exit(e+.05,{s:.3,a:0},.35,'in')}

// ================= b10: treat the infection =================
{const b=B.b10,t0=b.t0-.1,tr=A('b10','treat'),le=A('b10','lesion'),inf=A('b10','infection'),pro=A('b10','promise'),he=A('b10','heart'),dn=A('b10',"don't");
 for(const q of[jaw,T])q.to(t0,{x:'+='+SH},.8,'io');H.to(t0,{x:800,y:946,s:.84},.8,'io');warm.to(t0,{x:800,y:910,a:.42},.8);
 T.les.to(le-.05,{s:.78},.2,'back').to(le+.3,{s:.6},.4,'sine');T.halo.to(le-.05,{a:.9},.2).to(le+.4,{a:.4},.5);S.sfx(le,'pop',.5);
 // bone closes over it, layer by layer
 const bc='#cdae7c',lay=[[74,68,'#c99f62',5,1],[62,58,'#d6af72',8,1],[92,84,bc,2,0]].map(([rx,ry,c,sd,ed],i)=>{const ox=HOT[0]+[2,-6,2][i],oy=HOT[1]+[2,6,2][i],q=S.paper(G.blob(ox,oy,rx,ry,{seed:sd,amp:.14}),{color:c,to:ed?mix(c,'marrow',.25):'#bd9f72',lift:ed?3:0,thick:ed?2:0,rim:ed?1:0,shadow:ed?1:0,lit:ed?1:0,paint:c=>{const r=rng(sd+3);for(let k=0;k<11;k++){const X=ox+(r()-.5)*rx*1.7,Y=oy+(r()-.5)*ry*1.7,R=4+r()*8;c.fillStyle='rgba(180,138,80,.8)';c.beginPath();c.ellipse(X,Y,R*1.2,R*.95,r()*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.35)';c.beginPath();c.ellipse(X-1,Y-2,R*.8,R*.5,r()*3,0,7);c.fill()}}});T.add(q);T.kids.splice(2+i,0,T.kids.pop());q.from(inf-.15+i*.34,{s:0,rot:-30},.6,'soft');if(ed)q.hide(inf+1.6);return q});
 // healed ligament space round the root tip again
 {const pdl=S.paper([G.offset(G.svg(D.lowerMolar),9)[0].filter(([x,y])=>x>40&&y>200)],{color:'#2a1511',lift:0,thick:0,rim:0,rough:.6,shadow:0,dir:'down'});T.add(pdl);T.kids.splice(5,0,T.kids.pop());pdl.from(inf+.75,{wipe:0},.5,'io')}S.sfx(inf-.1,'slide',.6);
 T.les.to(inf+.2,{s:.3},.7);T.halo.to(inf-.1,{a:0},.8);
 // the loose end falls to the ground, then the whole thread winds into a coil
 end9.to(t0,{x:640,y:1262},.7,'bounce');T9.to(t0,{sag:30},.5);
 const CX=602,CY=1276,free=S.dyn(()=>{},{});free.set(-1e8,{k:0}).to(pro-.15,{k:1},.65,'io');T9.hide(pro-.15);
 const last=thread(blend(on(T,HOT[0]+4,HOT[1]-6),()=>[CX+96,CY-4],free,'k'),()=>[640,1262],{order:29,w:12,seed:9,sag:30});last.show(pro-.15).to(pro-.1,{sag:-60},.3,'out').to(pro+.2,{sag:0},.3,'in');last.t1=pro+.5;
 const coil=S.dyn((c,t)=>{const k=coil.get('grow',t);if(k<=.01)return;const N=260,p=[];for(let i=0;i<=N*k;i++){const u=i/N,a=u*4.2*2*PI+.4,r=lerp(40,104,u)+5*sin(u*21);p.push([CX+r*Math.cos(a)+6*sin(u*9),CY+r*.30*sin(a)-u*10+3*sin(u*31)])}if(k>.96){const[x,y]=p[p.length-1];for(let i=1;i<=14;i++)p.push([x+i*4.6*(k-.96)/.04,y+6*sin(i/14*3)+i*.9])}const n=p.length,h=Math.max(1,Math.floor(n/5));for(let s=0;s<n-1;s+=h)twine(c,p.slice(s,Math.min(n,s+h+1)),12,{sh:.4})},{z:0,order:29});coil.set(-1e8,{grow:0}).to(pro+.05,{grow:1},.95,'out');S.sfx(pro,'drop',.6);
 H.b.to(pro,{amp:.02},.2).to(he-.1,{amp:.055},.2);S.sfx(he,'thud',.4)}

// ================= camera =================
S.cam.to(.2,{s:1.06,x:0,y:14},b1.t1-.2,'sine').to(B.b2.t0-.1,{s:1,x:0,y:0},.7,'io');
S.cam.to(A('b2','pulled')-.05,{s:1.05,x:-10,y:0},.8,'soft').to(b3.t0-.1,{s:1,x:0,y:0},.7);
S.cam.to(B.b7.t0+.5,{s:1.06,x:0,y:30},1.8,'sine').to(A('b7','cohorts')-.12,{s:1,x:0,y:0},.5);
S.cam.to(A('b10','because'),{s:1.05,x:-14,y:14},2.4,'sine');
};
