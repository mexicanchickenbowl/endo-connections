// Real things only: the tooth in its rubber dam, the tooth in the forceps, the patients who rated the pain, the socket. Nothing stands in for pain or fear.
module.exports=(S,T)=>{
const {K,G,D,E,PAL,Node,mix,lerp,clamp,measure,font,rng,noise1,createCanvas,roughen,TEX}=T;
const LO=+(process.env.KIT_LO||1),PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,GET=Node.prototype.get;
const A=S.at.bind(S),B=S.B;
S.opts.frame=false;S.opts.backdrop=[2,5,2];S.opts.glowAt=[540,900];S.world('house');
// ================= cut paper, painted once into sprites =================
const C=n=>PAL[n]||n,SH=s=>typeof s==='string'?G.svg(s):s,dk=(c,k=.3)=>mix(c,'ink',k),lt=(c,k=.3)=>mix(c,'#fff3da',k);
const path=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
const seedOf=b=>1+(Math.abs(Math.round(b.x*7+b.y*13+b.w*3+b.h*5))%997);
const METAL={gold:['#fff3c6','#f4ca5c','#cf9326','#f9dc88','#bb7d1c','#eab742'],brass:['#f8e3a6','#d9a743','#a8701c','#eac56a','#8d5a16','#cf9b38'],steel:['#ffffff','#d5dfeb','#93a6c0','#eff5fb','#7d92b0','#bccadb'],dark:['#6d7f9f','#3a4a6b','#1d2942','#50628a','#18223a','#33425f']};
const strips=(c,b,ax,col)=>{const g=ax==='y'?c.createLinearGradient(0,b.y,0,b.y+b.h):c.createLinearGradient(b.x,0,b.x+b.w,0),q=METAL[col],k=q?[q[2],q[1],q[0],q[1],q[5],q[4],dk(q[4],.25)]:[dk(col,.2),lt(col,.18),lt(col,.55),lt(col,.1),dk(col,.06),dk(col,.2),dk(col,.36)],e=[0,.08,.2,.36,.56,.76,.9,1];k.forEach((v,i)=>{g.addColorStop(Math.min(1,e[i]+(i?.012:0)),v);g.addColorStop(e[i+1],v)});return g};
const scale=c=>{const m=c.getTransform();return Math.hypot(m.a,m.b)||1};
// one more sheet: shadow, cut edge, gradient, light from the top left, bright rim
function cut(c,shape,o={}){const s0=SH(shape),b=G.bbox(s0);if(!(b.w>0&&b.h>0))return;const s=roughen(s0,o.rough??.7,o.seed||seedOf(b)),k=scale(c),op=c.globalCompositeOperation,L=o.lift??5,mt=METAL[o.color],col=mt?mt[1]:C(o.color||'cream'),to=o.to?C(o.to):mix(col,'ink',.1),th=o.th??Math.min(2.6,L*.36);
 c.save();if(o.a!==undefined)c.globalAlpha*=o.a;
 if(L>0){c.save();if(!o.free)c.globalCompositeOperation='source-atop';path(c,s);c.fillStyle='#070d24';c.shadowColor=`rgba(4,8,26,${o.sh??.58})`;c.shadowBlur=L*1.9*k;c.shadowOffsetX=L*.55*k;c.shadowOffsetY=L*.95*k;c.fill('evenodd');c.restore()}
 if(th>.2){c.fillStyle=o.edge?C(o.edge):dk(col,.42);for(let i=th;i>0;i-=.8){c.save();c.translate(i*.45,i);path(c,s);c.fill('evenodd');c.restore()}}
 path(c,s);if(o.cyl)c.fillStyle=strips(c,b,o.cyl===true?'x':o.cyl,mt?o.color:col);else if(mt){const g=c.createLinearGradient(b.x,b.y,b.x+b.w,b.y+b.h*.6);mt.forEach((v,i)=>g.addColorStop(i/(mt.length-1),v));c.fillStyle=g}else if(o.rad){const[x,y,r]=o.rad,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,to);c.fillStyle=g}else{const g=c.createLinearGradient(b.x,b.y,b.x+b.w*.35,b.y+b.h);g.addColorStop(0,col);g.addColorStop(1,to);c.fillStyle=g}c.fill('evenodd');
 c.save();path(c,s);c.clip('evenodd');
 if(!o.cyl&&o.lit!==0){const l=o.lit??1,g=c.createLinearGradient(b.x,b.y,b.x+b.w*.6,b.y+b.h);g.addColorStop(0,`rgba(255,246,222,${.22*l})`);g.addColorStop(.42,'rgba(255,246,222,0)');g.addColorStop(1,`rgba(6,10,34,${.19*l})`);c.fillStyle=g;c.fillRect(b.x-9,b.y-9,b.w+18,b.h+18)}
 if(o.paint){c.save();o.paint(c,b);c.restore()}
 const r=o.rim??1;if(r>0){const ring=(dx,dy,f)=>{c.save();c.beginPath();c.rect(b.x-30,b.y-30,b.w+60,b.h+60);for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy));c.closePath()}c.fillStyle=f;c.fill('evenodd');c.restore()};ring(1.1*r,1.5*r,`rgba(255,243,214,${o.hi??.55})`);ring(-1*r,-1.3*r,'rgba(5,9,32,.26)')}
 c.restore();c.restore();c.globalCompositeOperation=op;return s}
// a cut-out: the darker sheet below, with the shadow of the edge falling into it
function hole(c,shape,o={}){const s0=SH(shape),b=G.bbox(s0);if(!(b.w>0&&b.h>0))return;const s=roughen(s0,o.rough??.6,o.seed||seedOf(b)),k=scale(c),d=o.depth??6;c.save();path(c,s);if(o.rad){const[x,y,r]=o.rad,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,C(o.color));g.addColorStop(1,C(o.to));c.fillStyle=g}else if(o.to){const g=c.createLinearGradient(b.x,b.y,b.x+b.w*.3,b.y+b.h);g.addColorStop(0,C(o.color||'night'));g.addColorStop(1,C(o.to));c.fillStyle=g}else c.fillStyle=C(o.color||'night');c.fill('evenodd');path(c,s);c.clip('evenodd');if(o.paint){c.save();o.paint(c,b);c.restore()}
 c.save();c.shadowColor=`rgba(3,6,22,${o.sh??.78})`;c.shadowBlur=d*1.7*k;c.shadowOffsetX=d*.6*k;c.shadowOffsetY=d*k;c.beginPath();c.rect(b.x-80,b.y-80,b.w+160,b.h+160);for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.fillStyle='#04081c';c.fill('evenodd');c.restore();
 c.save();c.beginPath();c.rect(b.x-30,b.y-30,b.w+60,b.h+60);for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x-1.2,y-1.6):c.moveTo(x-1.2,y-1.6));c.closePath()}c.fillStyle=o.lip||'rgba(255,238,205,.42)';c.fill('evenodd');c.restore();c.restore();return s}
const line=(c,p,w=3,col='ink',a=1)=>{c.save();c.globalAlpha*=a;c.strokeStyle=C(col);c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore()};
// a line pressed into the paper: dark groove with a light lower lip
const groove=(c,p,w=2,a=.4,dkc='#1a0c14',ltc='#fff0d4')=>{line(c,p.map(([x,y])=>[x+w*.5,y+w*.75]),w,ltc,a*.6);line(c,p,w,dkc,a)};
const dot=(c,x,y,r,f,a=1)=>{c.save();c.globalAlpha*=a;c.fillStyle=C(f);c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore()};
const oval=(c,x,y,rx,ry,rot,f,a=1)=>{c.save();c.globalAlpha*=a;c.fillStyle=C(f);c.beginPath();c.ellipse(x,y,rx,ry,rot,0,7);c.fill();c.restore()};
const lum=c=>{const h=C(c);return(parseInt(h.slice(1,3),16)*.3+parseInt(h.slice(3,5),16)*.59+parseInt(h.slice(5,7),16)*.11)/255};
const word=(c,t,x,y,z,{color='night',w=700,al='center',a=1,max,press=true,ls=0}={})=>{c.save();if(max)while(measure(t,z,w)>max&&z>8)z-=1;c.font=font(z,w);c.textAlign=al;c.textBaseline='alphabetic';c.globalAlpha*=a;if(press){c.fillStyle=lum(color)<.5?'rgba(255,248,226,.45)':'rgba(3,8,26,.55)';c.fillText(t,x+z*.012,y+z*.028)}c.fillStyle=C(color);c.fillText(t,x,y);c.restore();return z};
const pool=(c,x,y,r,col,a=1,op)=>{c.save();if(op)c.globalCompositeOperation=op;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.45,`rgba(${col},${a*.42})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()};
const glint=(c,x,y,w,h,{a=.5,n=2,tilt=.35}={})=>{c.save();const g=c.createLinearGradient(x,y,x+w,y+h*tilt+w*.2);for(let i=0;i<n;i++){const o=(i+.35)/n;g.addColorStop(clamp(o-.16),'rgba(255,255,255,0)');g.addColorStop(clamp(o),`rgba(255,253,235,${a*(i?.6:1)})`);g.addColorStop(clamp(o+.1),'rgba(255,255,255,0)')}c.fillStyle=g;c.fillRect(x,y,w,h);c.restore()};
// free-form sprite: everything drawn by draw(c) becomes one lit piece with its own soft shadow
const bakeFree=([x0,y0,x1,y1],draw,o)=>{const area=(x1-x0)*(y1-y0),res=(o.res||(area>5e5?1:1.3))*LO,pad=12,cw=Math.ceil((x1-x0+pad*2)*res),ch=Math.ceil((y1-y0+pad*2)*res),f=createCanvas(cw,ch),c=f.getContext('2d');c.scale(res,res);c.translate(pad-x0,pad-y0);draw(c);c.setTransform(1,0,0,1,0,0);if(o.blur){const z=createCanvas(cw,ch),q=z.getContext('2d');q.filter=`blur(${o.blur*res}px)`;q.drawImage(f,0,0);c.clearRect(0,0,cw,ch);c.drawImage(z,0,0)}c.globalAlpha=o.tex??.42;c.globalCompositeOperation='source-atop';c.fillStyle=c.createPattern(TEX,'repeat');c.fillRect(0,0,cw,ch);c.globalAlpha=1;
 const sh=[];if(o.shadow!==0){const k=.25/res;for(const b of[5,14,34]){const p=Math.ceil(b*.75),t=createCanvas(Math.ceil(cw*k)+p*2,Math.ceil(ch*k)+p*2),q=t.getContext('2d');q.filter=`blur(${b*.25}px)`;q.drawImage(f,p,p,cw*k,ch*k);q.filter='none';q.globalCompositeOperation='source-in';q.fillStyle='#030920';q.fillRect(0,0,t.width,t.height);sh.push({c:t,p:p*4,w:t.width*4,h:t.height*4})}}
 return{face:f,sh,x:x0-pad,y:y0-pad,w:cw/res,h:ch/res,b:{x:x0,y:y0,w:x1-x0,h:y1-y0}}};
const memo={};
const free=(box,draw,o={})=>{const n=S.paper(G.rect(box[0],box[1],box[2]-box[0],box[3]-box[1]),{px:0,py:0,lift:12,seed:3,...o}),bk=()=>bakeFree(box,draw,n.o);n.bake=()=>n.sp||(n.sp=o.key?memo[o.key]||(memo[o.key]=bk()):bk());return n};
// a sprite whose drawing depends on a number m (0..max): baked in steps
const pfree=(box,draw,{steps=16,max=1,...o}={})=>{const n=free(box,()=>{},o),cache={};n.bakeAt=m=>{const i=Math.round(clamp(m,0,max)*steps);if(o.key){const k=o.key+i;return memo[k]||(memo[k]=bakeFree(box,c=>draw(c,i/steps),n.o))}return cache[i]||(cache[i]=bakeFree(box,c=>draw(c,i/steps),n.o))};return n};
const grp=(o={})=>S.group(o);
const smooth=(p,closed=false)=>G.smooth(p,closed)[0];
const tube=(p,w)=>G.strip(p,w);
const label=(t,o)=>S.text(t,{size:38,weight:700,color:'enamel',lift:5,lh:1.05,ls:-.012,...o});
const plate=(t,{size=38,color='#f6e7c4',ink='night',...o}={})=>{const L=String(t).split('\n'),w=Math.max(...L.map(l=>measure(l,size,700)))+size*1.1,h=size*(.56+1.06*L.length);return free([-w/2,-h/2,w/2,h/2],c=>{const r=Math.min(size*.4,h*.24);cut(c,G.rrect(-w/2,-h/2,w,h,r),{color,to:mix(C(color),'#b98a4a',.35),lift:0,free:1,th:3,rough:.6,rim:1.1});cut(c,G.rrect(-w/2+6,-h/2+6,w-12,h-12,r*.7),{color:lt(color,.35),to:color,lift:2,rough:.4});L.forEach((l,i)=>word(c,l,0,-h/2+size*(1.02+i*1.06),size,{color:ink}))},{lift:12,...o})};
const badge=(ok,o={})=>free([-52,-52,52,58],c=>{cut(c,G.ellipse(0,0,46,46,60),{color:'#fffaf0',to:'#dfe6f0',lift:0,free:1,rough:.4,th:5,rim:1.5});cut(c,G.ellipse(0,0,38,38,60),{color:ok?'#2f8f5b':'#c23b2e',to:ok?'#1d6a40':'#8f241c',lift:2,rough:.3});cut(c,G.tf(G.svg(D[ok?'check':'cross']),{s:.29}),{color:'#fffdf6',to:'#e8edf5',lift:3,rough:.2})},{key:'bdg'+ok,lift:14,res:2.4,...o});
const blueGround=(c,x0,x1,cx,cy,{a='#2a5296',b='#111d42'}={})=>{const g=c.createLinearGradient(0,430,0,1500);g.addColorStop(0,b);g.addColorStop(.55,mix(a,b,.35));g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x0,410,x1-x0,1120);for(let i=0;i<6;i++){const R=980-i*140;cut(c,G.ellipse(cx,cy,R*.86,R,90),{color:mix(b,a,(i+1)/6),to:mix(dk(b,.3),dk(a,.3),(i+1)/6),lift:11,free:1,rough:1.5,th:3,rim:1,hi:.35})}};
const beak=(k=0)=>[smooth([[0,8],[-17,-28],[-36,-78],[-42,-132],[-26,-186],[22,-228],[92,-252],[170,-262],[232,-226],[196,-176],[120,-172],[72,-156],[46,-120],[35,-74],[17,-28]].map(([x,y])=>[x+k,y]),true)];
const bar=(c,p,w,dark)=>{const s=tube(p,t=>w*(1-.12*t));cut(c,s,{color:dark?'dark':'steel',cyl:'y',lift:dark?4:9,free:1,th:4,rough:.25,rim:1.4});const q=smooth(p),n=q.length;const L0=q.slice(Math.floor(n*.30),Math.floor(n*.86));let acc=0;for(let i=1;i<L0.length;i++){const a=L0[i-1],b=L0[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d,h=w*.30;for(;acc<d;acc+=7.5){const X=lerp(a[0],b[0],acc/d),Y=lerp(a[1],b[1],acc/d);for(const k of[-1,1])line(c,[[X+nx*h-5*k,Y+ny*h],[X-nx*h+5*k,Y-ny*h]],1.3,'#1b2746',dark?.5:.34)}acc-=d}line(c,q.slice(2,-2).map(([x,y])=>[x,y-w*.30]),2.6,'#ffffff',dark?.3:.8)};
const forcepsB=()=>free([150,-300,1010,60],c=>bar(c,[[210,-216],[330,-190],[480,-150],[680,-92],[1000,0]],50,true),{key:'forB',lift:14,res:1.3,x:0,y:48});
const forcepsF=()=>free([-60,-330,1010,30],c=>{bar(c,[[210,-216],[350,-252],[510,-258],[700,-230],[1000,-170]],54);cut(c,beak(),{color:'steel',lift:10,free:1,th:5,rough:.25,rim:1.6,paint:q=>{line(q,smooth([[2,-10],[-6,-70],[-4,-128],[14,-172],[60,-206],[130,-224]]),5,'#ffffff',.75);line(q,smooth([[14,-14],[20,-70],[26,-122],[52,-160],[110,-186]]),4,'#5d7191',.55)}});
 cut(c,G.ellipse(210,-218,56,56,60),{color:'steel',lift:9,th:5,rough:.2,rim:1.6});for(let i=0;i<3;i++){c.save();c.globalAlpha=.35;c.strokeStyle='#33456b';c.lineWidth=1.6;c.beginPath();c.arc(210,-218,46-i*7,0,7);c.stroke();c.restore()}cut(c,G.ellipse(210,-218,23,23,40),{color:'brass',lift:5,th:3,rough:.1,rim:1.3});line(c,[[196,-230],[224,-206]],5,'#4d2e08',.9)},{key:'forF',lift:22,res:1.4,x:0,y:48});
const creamRoots=()=>free([-180,-70,190,340],c=>{path(c,G.svg(D.lowerMolar));c.clip();const g=c.createLinearGradient(0,-50,0,340);g.addColorStop(0,'rgba(255,248,228,.74)');g.addColorStop(1,'rgba(252,236,204,.62)');c.fillStyle=g;c.beginPath();c.moveTo(-200,-66);c.bezierCurveTo(-90,-30,90,-30,200,-66);c.lineTo(200,350);c.lineTo(-200,350);c.closePath();c.fill();pool(c,-120,120,120,'255,255,246',.5);for(const x of[60,190])pool(c,x,240,90,'150,100,60',.16)},{key:'cream5',lift:0,shadow:0,tex:.25,res:1.4});
const woundN=()=>free([-190,-90,190,110],c=>{const r=rng(7),top=[];for(let x=-156;x<=156;x+=6)top.push([x,-26-26*Math.pow(abs(x)/156,3)+5*sin(x/21+.6)+2.4*sin(x/9)]);const s=[[...top,[162,-34],[160,20],[156,96],[66,100],[34,72],[0,54],[-34,72],[-66,100],[-156,96],[-160,20],[-162,-34]]];c.beginPath();c.rect(-190,-90,380,90+58);c.clip();
 cut(c,G.offset(s,9),{color:'#e88d94',to:'#a8434f',lift:0,free:1,th:3,rough:.7,rim:1.2});hole(c,s,{color:'#9c1f2b',to:'#33070f',depth:12,rough:.7,lip:'rgba(255,190,180,.6)',paint:q=>{for(let i=0;i<34;i++){const x=(r()-.5)*300,y=-10+r()*90;oval(q,x,y,5+r()*16,4+r()*8,r()*3,i%3?'#c9303a':'#5a0f18',.5)}for(let i=0;i<13;i++){const x=(r()-.5)*290,y=-4+r()*70,w=6+r()*8;oval(q,x,y,w,w*.7,0,'#e2474b',.75);oval(q,x-w*.3,y-w*.25,w*.3,w*.16,-.4,'#fff',.7)}}});},{key:'wound',lift:0,shadow:0,res:1.5});
const LMo=(d,y=26)=>[G.offset(G.svg(D.lowerMolar),d)[0].map(([a,b])=>[a,Math.max(b,y)])];
const sockN=()=>free([-200,10,200,370],c=>{c.beginPath();c.rect(-200,44,400,330);c.clip();cut(c,LMo(14),{color:'#fbeccb',to:'#dcb679',lift:0,free:1,th:0,rough:.3,rim:1.1});cut(c,LMo(10),{color:'#ef9d92',to:'#b04c50',lift:3,free:1,th:0,rough:.3,rim:1});hole(c,LMo(2),{color:'#5a0f1a',to:'#2b0a10',depth:11,rough:.3,lip:'rgba(255,205,190,.6)',paint:q=>{for(const X of[-105,117])pool(q,X,300,70,'226,70,72',.45);const r=rng(21);for(let i=0;i<26;i++){const X=i%2?-105:117;oval(q,X+(r()-.5)*46,150+r()*170,4+r()*8,3+r()*4,r()*3,i%3?'#c9303a':'#5a0f18',.45)}}})},{key:'sock4',lift:0,shadow:0,res:1.5});

// ================= shared parts of this video =================
const night=(key,x0=-120,x1=1200,cx=540,cy=900,o)=>free([x0,420,x1,1520],c=>blueGround(c,x0,x1,cx,cy,o),{key,lift:0,shadow:0,res:.9});
// everything between open and close is cut to one outline
const clipTo=(shape,kids,o={})=>{const g=grp(o),s=SH(shape),on=S.dyn(c=>{const m=c.getTransform();c.restore();c.save();c.setTransform(m);path(c,s);c.clip();c.save()}),end=S.dyn(c=>{c.restore();c.restore();c.save()});g.add(on,...kids,end);return g};
// a navy window with a gold rim; its corners are square enough to look into a mouth
const frameArt=(x,y,w,h)=>c=>{const r=26;cut(c,G.add(G.rrect(x-13,y-13,w+26,h+26,r+10),G.rrect(x,y,w,h,r)),{color:'gold',lift:0,free:1,th:6,rough:.4,rim:1.6});cut(c,G.add(G.rrect(x-6,y-6,w+12,h+12,r+4),G.rrect(x-1,y-1,w+2,h+2,r)),{color:'#1d3a78',to:'#0f1d44',lift:1,th:0,rough:.2})};
const windowed=(x,y,w,h,kids,o={})=>{const g=grp(o);g.add(clipTo(G.rrect(x,y,w,h,26),kids),free([x-16,y-16,x+w+16,y+h+22],frameArt(x,y,w,h),{lift:14,res:1.1}));return g};
const swap=(P,Q,t,d=1)=>{Q.from(t,{x:1290*d},.5,'soft').sfx(t,'slide',.8);P.to(t,{x:-330*d},.5,'out').hide(t+.52)};
const tag=(t,x,y,size=44,color='cream',o={})=>S.tag(t,{x,y,size,color,...o});
const pulse=(n,t0,t1,lo,hi,d=.34)=>{for(let t=t0,i=0;t<t1;t+=d,i++)n.to(t,{a:i%2?lo:hi},d,'sine')};

// ---- the tooth under treatment: straight-line access, canals cleaned, rubber dam behind the crown, clamp at the neck
const inCrown=c=>{path(c,G.svg(D.lowerMolar));c.clip()};
const PULP=c=>{path(c,G.svg(D.lowerMolarPulp));c.clip();c.beginPath();c.rect(-140,-230,280,202);c.clip()};
// the opened tooth: an access through the middle of the occlusal surface with both marginal ridges standing, the chamber unroofed, and two tapered canals about a quarter of the root wide
const PSP=G.offset(G.svg(D.lowerMolarPulp),2.5),LUM=[[-107,300],[-112,230],[-109,165],[-98,90],[-84,18],[-68,-40]],LUD=[[119,298],[118,230],[112,165],[101,92],[87,22],[70,-40]],lumen=(a=7,b=23)=>[...tube(LUM,[a,b]),...tube(LUD,[a,b])];
const CAV='M-70 -334 L52 -334 L60 -150 C62 -128 82 -112 84 -78 C84 -60 78 -50 70 -44 C50 -36 20 -41 0 -41 C-20 -41 -50 -36 -68 -44 C-78 -50 -84 -60 -82 -78 C-80 -112 -74 -128 -72 -150Z',REST='M-70 -334 L52 -334 L60 -150 L61 -124 C30 -116 -40 -116 -73 -124 L-72 -150Z';
const dentinFill=c=>{c.save();path(c,PSP);c.clip();const g=c.createLinearGradient(-120,0,120,0);g.addColorStop(0,'#f3dfb3');g.addColorStop(.5,'#e7cb96');g.addColorStop(1,'#efd8a8');c.fillStyle=g;c.fillRect(-140,-170,280,500);c.restore()};
const cavity0=(c,o={})=>hole(c,CAV,{color:'#f8ead0',to:'#d6b47c',depth:10,sh:.6,rough:.3,paint:q=>{cut(q,'M-90 -334 L90 -334 L90 -280 C60 -274 40 -256 0 -258 C-40 -256 -60 -274 -90 -280Z',{color:'#fbf6e8',to:'#d9cba8',lift:4,th:0,rough:.6,rim:.8});const g=q.createLinearGradient(0,-250,0,-40);g.addColorStop(0,'rgba(70,36,14,0)');g.addColorStop(1,'rgba(70,36,14,.2)');q.fillStyle=g;q.fillRect(-100,-260,200,230);groove(q,smooth([[-58,-52],[-20,-60],[20,-60],[58,-52]]),2.4,.3,'#5a3418');if(o.paint)o.paint(q)}});
const opened=()=>free([-130,-320,130,322],c=>{inCrown(c);dentinFill(c);for(const s of lumen())hole(c,[s],{color:'#7a4a2c',to:'#2c170e',depth:3,rough:.1,lip:'rgba(255,240,205,.55)'});cavity0(c)},{key:'opened',lift:0,shadow:0,res:1.7});
// root filled and restored: gutta-percha in both canals to the orifices with a thin line of sealer, core in the chamber, restoration in the access
const gpArt=(c,up=1)=>{for(const s of lumen(9,26))cut(c,[s],{color:'#fdf8ea',to:'#d8d2c0',lift:0,free:1,th:0,rough:.1,rim:0});for(const s of lumen(5.5,20))cut(c,[s],{color:'#f7a055',to:'#d2601c',lift:0,th:0,rough:.1,rim:.7,paint:q=>{for(const X of[-110,112])pool(q,X-5,120,26,'255,226,190',.5)}})};
const filled=()=>free([-130,-320,130,322],c=>{inCrown(c);dentinFill(c);gpArt(c);c.save();path(c,G.svg(D.lowerMolarPulp));c.clip();cut(c,G.rect(-100,-170,200,134),{color:'#e3e9f2',to:'#a9b7cc',lift:0,th:0,rough:.2,rim:0});c.restore();cut(c,REST,{color:'#fbfcfe',to:'#c9d3e2',lift:0,th:0,rough:.4,rim:1.2,paint:q=>groove(q,smooth([[-70,-250],[-10,-240],[56,-250]]),2.2,.2)})},{key:'filledT',lift:0,shadow:0,res:1.7});
const damBack=(R0=640)=>free([-R0,-620,R0,-40],c=>{const g=c.createRadialGradient(0,-120,60,0,-120,680);g.addColorStop(0,'#6ea6ef');g.addColorStop(.36,'#3b78d0');g.addColorStop(1,'#163472');c.fillStyle=g;c.fillRect(-R0,-620,2*R0,600);
 const r=rng(12);for(let i=0;i<21;i++){const a=(-174+i*8.2+(r()-.5)*4)*PI/180,u=[cos(a),sin(a)],n=[-u[1],u[0]],r0=205+r()*40,w=20+r()*20,p=[],q=[];for(let j=0;j<=10;j++){const f=j/10,d=lerp(r0,860,f),h=w*Math.pow(f,.7)*.5+1,b=sin(f*2.4+i)*10;p.push([u[0]*d+n[0]*(b+h),-66+u[1]*d+n[1]*(b+h)]);q.push([u[0]*d+n[0]*(b-h),-66+u[1]*d+n[1]*(b-h)])}cut(c,[p.concat(q.reverse())],{color:'#5c97e8',to:'#214a98',lift:4,rough:.2,rim:1.1,a:.75})}},{key:'damB'+R0,lift:0,shadow:0,res:1});
const clampArt=()=>free([-300,-330,320,20],c=>{const st={color:'#eef4fc',to:'#6d84a8',rough:.15,th:3,free:1};cut(c,tube([[196,-92],[236,-120],[252,-190],[238,-270],[204,-330]],[26,34]),{...st,lift:0,paint:q=>line(q,[[190,-96],[230,-124],[245,-190],[231,-268],[198,-326]],5,'#ffffff',.7)});
 for(const d of[-1,1]){cut(c,G.svg('M96 -92 C130 -104 178 -118 222 -112 C250 -108 258 -92 246 -78 C232 -62 176 -62 134 -62 L104 -58Z').map(p=>p.map(([x,y])=>[d*x,y])),{...st,lift:8});hole(c,G.ellipse(d*204,-90,12,9),{color:'#17387c',to:'#0c1c44',depth:5,rough:0});line(c,[[d*108,-86],[d*160,-103],[d*222,-105]],3,'#ffffff',.75)}},{key:'clampA',lift:14,res:1.5});
const damLip=(X1=516)=>free([-X1-4,-190,X1+4,20],c=>{const gy=X=>-34-150*Math.pow(abs(((X/1100+.5)%1+1)%1-.5)*2,3.2);for(const d of[-1,1]){const X=[];for(let x=104;x<=X1;x+=8)X.push(x);const e=x=>18*Math.exp(-(((x-104)/22)**2));cut(c,[[...X.map(x=>[d*x,gy(x)-22+e(x)*.9]),...X.slice().reverse().map(x=>[d*x,gy(x)+10+e(x)])]],{color:'#79aef5',to:'#22509f',lift:0,free:1,th:3,rough:.2});line(c,X.map(x=>[d*x,gy(x)-15+e(x)*.9]),3,'#d9e9ff',.85)}},{key:'lip'+X1,lift:12,res:1.3});
// a hand file that follows the canal; pts run from the tip up to the handle
const MC=[[-107,290],[-112,226],[-109,165],[-98,90],[-84,18],[-71,-60],[-61,-150],[-55,-240],[-51,-318]];
const handFile=(pts,col='#ffd766',to='#c98a1c',num='20')=>free([-150,-580,150,310],c=>{const p=smooth(pts),n=p.length;cut(c,tube(pts,[5,16]),{color:'#f2f6fb',to:'#9fb0c8',lift:5,free:1,th:0,rough:0,rim:.6,paint:q=>{for(let i=2;i<n*.72;i+=Math.max(1,Math.round(n/60))){const[x,y]=p[i],w=lerp(3,8,i/n);line(q,[[x-w,y+w*.7],[x+w,y-w*.7]],2.2,'#4a5d7e',.8)}}});
 const e=p[n-1],f=p[n-6],a=Math.atan2(e[1]-f[1],e[0]-f[0])+PI/2;c.save();c.translate(...e);c.rotate(a);c.scale(.8,.8);cut(c,G.rrect(-27,4,54,16,7),{color:'#6f9be0',to:'#2a54a0',lift:5,free:1,rough:.1});cut(c,'M-20 0 L20 0 C30 -8 33 -22 32 -40 L28 -138 C27 -156 20 -166 0 -166 C-20 -166 -27 -156 -28 -138 L-32 -40 C-33 -22 -30 -8 -20 0Z',{color:col,to,lift:7,free:1,rough:.2});for(let i=0;i<6;i++)cut(c,G.rrect(-32+i*.6,-46-i*13,64-i*1.2,9,4),{color:col,to,lift:3,free:1,th:1,rough:.1});word(c,num,0,-134,26,{color:'#4a300c',w:800,press:false});c.restore()},{lift:9,res:1.5});

// ---- the tooth in the forceps, and the socket it leaves
const CEJ=x=>-68+24*(1-Math.min(1,(x/150)**2));
const whole=()=>free([-200,-320,200,352],c=>{const O=G.svg(D.lowerMolar),en=[[-220,-340],[220,-340]];for(let x=220;x>=-220;x-=10)en.push([x,CEJ(x)]);
 cut(c,O,{color:'#f8ecd2',to:'#dfc291',lift:0,free:1,th:5,rough:.4,rim:1.6,paint:q=>{pool(q,-120,120,120,'255,255,246',.5);for(const x of[60,190])pool(q,x,240,90,'150,100,60',.18);groove(q,smooth([[0,50],[3,14],[0,-34]]),3,.22,'#7a5630');
  cut(q,[en],{color:'#fffefa',to:'#e9e0cb',lift:2.5,th:0,rough:.15,rim:.8,sh:.4,paint:e=>{pool(e,-112,-236,90,'255,255,255',.9);pool(e,150,-150,120,'120,110,90',.22);groove(e,smooth([[-54,-268],[-47,-222],[-52,-170]]),3,.2,'#8a7a5e');groove(e,smooth([[74,-262],[68,-220],[72,-176]]),3,.2,'#8a7a5e');for(let i=0;i<5;i++)line(e,smooth([[-176,-200+i*26],[0,-186+i*26],[176,-200+i*26]]),1.4,'#ffffff',.35)}})}})},{key:'whole',lift:10,res:1.5});
const held=(o={})=>{const g=grp(o);g.tooth=whole();g.add(forcepsB(),g.tooth,forcepsF());return g};
// a stretch of jaw whose middle tooth is out; layers go in after the gum
const openJaw=(o)=>{const j=K.jaw(S,{pulp:'pulp',...o});j.parts.tooth.set(-1e8,{a:0});return j};
// at home the patient wears no bib: a plain vest covers it
const atHome=(p,col='#2b4f93')=>{const v=free([-126,-336,126,6],c=>{cut(c,'M-52 -332 C-46 -282 -24 -254 0 -248 C24 -254 46 -282 52 -332 L112 -306 C122 -200 118 -100 116 2 L-116 2 C-118 -100 -122 -200 -112 -306Z',{color:lt(col,.12),to:dk(col,.3),lift:0,free:1,th:3,rough:.5,rim:1.3,paint:q=>{groove(q,[[0,-240],[0,4]],4,.5);for(let i=0;i<4;i++){dot(q,12,-206+i*52,6,'#f0c65a');dot(q,10,-208+i*52,2,'#fff3cf')}}})},{lift:6,res:1.4});p.add(v);p.kids.splice(p.kids.indexOf(p.parts.torso)+1,0,p.kids.pop());return p};
// ---- people: the kit's body with a face drawn for this video: jawline, ears, the shadow on the neck. Worry and pain are drawn with brows, lids and folds only
const SKN={light:'#f1cda9',tan:'#dba877',brown:'#a9714a',deep:'#6e4730'},HRC={black:'#26202a',brown:'#5b3a26',blond:'#cf9f52',red:'#a4502a',grey:'#a9adb8'};
const human=o=>{const p=K.person(S,{...o,mood:'calm'}),P=p.parts,H=P.head,sk=SKN[o.skin]||o.skin,hc0=HRC[o.hairColor]||'#5b3a26',hb=o.hairColor==='grey'?'#7d828f':dk(hc0,.15),sd=(k,v)=>mix(k,'#5e2416',v*.9),jw=o.jaw??0,age=o.age||0,key='hm'+[o.skin,o.hairColor,jw,age].join(),J=71+jw*8,CH=-350;
 P.face.t0=1e9;for(const n of Object.values(P.moods))n.t0=1e9;
 const fb=`M0 ${CH} C${-24-jw*8} ${CH} ${-J+12} ${CH-12} ${-J} -406 C${-J-10} -438 -90 -478 -85 -506 C-77 -556 -38 -574 0 -574 C38 -574 77 -556 85 -506 C90 -478 ${J+10} -438 ${J} -406 C${J-12} ${CH-12} ${24+jw*8} ${CH} 0 ${CH}Z`;
 const cv=(c,q,w,col,a=1)=>line(c,smooth(q),w,col,a);
 const face=free([-112,-586,112,-312],c=>{c.save();c.fillStyle='rgba(58,20,14,.34)';c.beginPath();c.moveTo(-J+10,-396);c.bezierCurveTo(-40,CH+36,40,CH+36,J-10,-396);c.closePath();c.fill();c.restore();
  for(const d of[-1,1])cut(c,G.ellipse(d*88,-452,15,25),{color:d>0?sd(sk,.1):sk,to:sd(sk,.18),lift:0,free:1,rough:.3,th:3,paint:q=>{cv(q,[[d*84,-470],[d*94,-466],[d*96,-450],[d*90,-436]],3,sd(sk,.42),.7);oval(q,d*86,-450,5,10,0,sd(sk,.4),.6)}});
  cut(c,fb,{color:lt(sk,.12),to:sd(sk,.08),lift:4,free:1,rough:.4,th:4,paint:q=>{q.fillStyle='rgba(60,20,24,.12)';path(q,G.svg('M14 -574 C80 -560 92 -500 86 -470 C84 -436 74 -396 40 -362 L0 -344 L120 -338 L120 -580Z'));q.fill();pool(q,-40,-436,44,'255,244,226',.3);pool(q,-20,-540,60,'255,244,226',.22);
   for(const d of[-1,1])cv(q,[[d*(J-4),-420],[d*(J-16),-384],[d*30,CH+10]],7,sd(sk,.3),.16);cv(q,[[-13,CH+17],[0,CH+13],[13,CH+17]],3,sd(sk,.34),.4);
   if(age){for(const d of[-1,1]){cv(q,[[d*20,-442],[d*36,-436],[d*52,-440]],2.4,sd(sk,.36),.5);cv(q,[[d*58,-466],[d*68,-470],[d*74,-478]],2.2,sd(sk,.36),.5)}for(const Y of[-526,-538])cv(q,[[-30,Y],[0,Y-4],[30,Y]],2.2,sd(sk,.32),.45)}}});
  cut(c,'M-6 -464 C-5 -442 -15 -428 -13 -419 C-7 -412 7 -412 13 -419 C15 -428 5 -442 6 -464Z',{color:lt(sk,.18),to:sd(sk,.04),lift:2.4,rough:.2,th:1,rim:.7});for(const d of[-1,1])oval(c,d*7,-417,3.6,2.2,0,sd(sk,.5),.7);cv(c,[[-2,-408],[-2,-402]],2,sd(sk,.3),.4)},{key:key+'f',lift:10,px:0,py:-350,res:2});
 const brow=(c,d,q)=>cut(c,tube(q.map(([x,y])=>[d*x,y]),[8.5,4]),{color:hb,to:dk(hb,.3),lift:0,free:1,rough:.3,th:0,rim:.5});
 const eye=(c,d,ry,dx=0,dy=0)=>{const x=d*35;hole(c,`M${x-17} -456 Q${x} ${-456-ry*1.5} ${x+17} -456 Q${x} ${-456+ry*1.1} ${x-17} -456Z`,{color:'#ffffff',to:'#dbe4f0',depth:2.5,rough:0,sh:.4,lip:'rgba(0,0,0,0)',paint:q=>{dot(q,x+dx,-457+dy,8.4,'#4a2c1a');dot(q,x+dx,-457+dy,4.2,'#120806');dot(q,x+dx-3,-460+dy,2.6,'#ffffff')}});cv(c,[[x-17,-456],[x,-456-ry*.76],[x+17,-456]],3.8,'#2a1814');cv(c,[[x-15,-466-ry*.3],[x,-470-ry*.5],[x+15,-466-ry*.3]],2,sd(sk,.36),.5)};
 const shut=(c,d)=>{const x=d*35;cv(c,[[x-17,-458],[x-6,-452],[x+6,-452],[x+17,-459]],5,'#2a1814');cv(c,[[x-13,-446],[x,-442],[x+13,-447]],2.4,sd(sk,.4),.6);for(const k of[0,1])cv(c,[[d*55,-460+k*7],[d*60,-461+k*8],[d*64,-464+k*11]],2.2,sd(sk,.42),.6)};
 const fold=(c,d)=>cv(c,[[d*16,-424],[d*27,-408],[d*31,-388],[d*29,-376]],2.8,sd(sk,.4),.65),wince=c=>{for(const d of[-1,1]){shut(c,d);brow(c,d,[[9,-479],[30,-493],[57,-491]]);fold(c,d)}for(const X of[-5,5])cv(c,[[X,-503],[X*1.5,-494],[X,-486]],2.6,sd(sk,.42),.7)},fret=c=>{for(const d of[-1,1]){eye(c,d,12.5,2,2);brow(c,d,[[13,-507],[32,-503],[57,-488]])}for(const Y of[-524,-535])cv(c,[[-22,Y],[0,Y-5],[22,Y]],2.4,sd(sk,.3),.5)};
 // the jaw dropped: more chin below, the mouth an open arch with the tongue and the lower teeth in view
 const gape=c=>{cut(c,`M${-J+3} -404 C${-J+12} ${CH+6} -26 ${CH+22} 0 ${CH+22} C26 ${CH+22} ${J-12} ${CH+6} ${J-3} -404Z`,{color:sd(sk,.02),to:sd(sk,.1),lift:0,free:1,th:0,rough:.2,rim:0});
  hole(c,'M-27 -398 C-14 -406 14 -406 27 -398 C34 -384 30 -352 16 -344 C6 -340 -6 -340 -16 -344 C-30 -352 -34 -384 -27 -398Z',{color:'#5a1218',to:'#2a070c',depth:4,rough:0,lip:'rgba(255,200,190,.5)',paint:q=>{cut(q,'M-25 -404 C-10 -409 10 -409 25 -404 L22 -391 C8 -395 -8 -395 -22 -391Z',{color:'#ffffff',to:'#dcdfe6',lift:2,th:0,rough:0,rim:0});for(let i=-3;i<=3;i++)line(q,[[i*6.6,-404],[i*6.6,-393]],1,'#8d8088',.6);cut(q,G.ellipse(0,-355,18,9,30),{color:'#dc6c76',to:'#a83c4a',lift:0,th:0,rough:0,rim:.6});for(let i=-3;i<=3;i++)cut(q,G.rrect(i*6.5-3,-366+Math.abs(i)*-1.6,6,10,2.4),{color:'#ffffff',to:'#d8dce4',lift:1,th:0,rough:0,rim:0})}});cv(c,[[-20,-343],[0,-338],[20,-343]],3.4,'#8f3a35',.85)};
 const FX={calm:c=>{for(const d of[-1,1]){eye(c,d,10.5,d>0?0:1,1);brow(c,d,[[16,-489],[36,-495],[57,-489]])}cv(c,[[-24,-394],[-10,-387],[10,-387],[24,-394]],5,'#8f3a35');cv(c,[[-10,-377],[0,-374],[10,-377]],2.6,sd(sk,.32),.6)},
  worried:c=>{fret(c);cv(c,[[-19,-385],[-8,-391],[8,-391],[19,-385]],5,'#8f3a35');cv(c,[[-9,-376],[0,-378],[9,-376]],2.4,sd(sk,.32),.6)},
  pain:c=>{wince(c);cut(c,'M-27 -393 C-14 -399 14 -399 27 -393 C31 -386 29 -377 24 -372 C10 -377 -10 -377 -24 -372 C-29 -377 -31 -386 -27 -393Z',{color:'#6b1d1c',lift:0,free:1,rim:0,th:0,rough:0});cut(c,'M-23 -391 C-10 -396 10 -396 23 -391 C26 -386 24 -380 21 -377 C8 -381 -8 -381 -21 -377 C-24 -380 -26 -386 -23 -391Z',{color:'#ffffff',to:'#dcdfe6',lift:0,th:0,rough:0,rim:0});cv(c,[[-24,-384],[0,-387],[24,-384]],1.8,'#7a6a68',.9);for(let i=-3;i<=3;i++)line(c,[[i*6.4,-394],[i*6.4,-378]],1.2,'#8d8088',.7)},
  openw:c=>{gape(c);fret(c)},open:c=>{gape(c);wince(c)}};
 const M={},m0=o.mood||'calm';for(const m of new Set([m0,...(o.moods||['calm','worried','pain'])])){M[m]=free([-92,-548,92,-318],c=>FX[m](c),{key:key+m,lift:0,shadow:0,px:0,py:-350,res:2.2});if(m!==m0)M[m].t0=1e9}
 const mine=[face,...Object.values(M)];H.add(...mine);H.kids=[...mine,...H.kids.filter(k=>!mine.includes(k))];
 let cur=m0;p.mood=(t,m)=>{if(m===cur||!M[m])return p;M[cur].t1=t;M[m].t0=t;M[m].t1=1e9;cur=m;return p};return p};
// the operator's gloved hand on extraction forceps, seen from the front: both beaks (facial and lingual) run to the tips at 0,0
const grip=()=>free([-10,-120,700,230],c=>{for(const d of[1,-1]){bar(c,[[150,d*-4],[220,d*-28],[310,d*-38],[410,d*-34]],30,d<0);cut(c,tube([[164,d*-6],[112,d*-30],[56,d*-27],[4,d*-7]],[30,10]),{color:'steel',cyl:'y',lift:6,free:1,th:3,rough:.2,rim:1.4,paint:q=>line(q,smooth([[150,d*-12],[104,d*-32],[52,d*-29],[8,d*-10]]),2.6,'#ffffff',.7)})}
 cut(c,G.ellipse(160,0,27,27,40),{color:'steel',lift:6,free:1,th:4,rough:.2,rim:1.6});cut(c,G.ellipse(160,0,11,11,30),{color:'brass',lift:3,th:2,rough:.1,rim:1.2});line(c,[[153,-6],[167,6]],3,'#4d2e08',.9);
 // glove: wrist and palm first, then four fingers folded over the handles and the thumb along the upper one
 const gl={color:'#74b4f2',to:'#2f6cc4',rough:.5,rim:1.4,th:4};cut(c,tube([[330,24],[450,90],[660,200]],[120,170]),{...gl,lift:8,free:1,paint:q=>{for(let i=0;i<3;i++)groove(q,smooth([[440+i*12,26+i*8],[426+i*12,96+i*8],[440+i*12,166+i*8]]),2.4,.2,'#123a80','#d6e8ff')}});
 for(let i=0;i<4;i++){const x=236+i*39,w=38-i*2;cut(c,G.tf(G.rrect(-w/2,-66+i*3,w,112-i*5,17),{x,y:0,rot:6}),{...gl,lift:5,free:1,th:3,paint:q=>{groove(q,[[x-w/2+4,-20+i*2],[x+w/2-4,-16+i*2]],2,.22,'#123a80','#d6e8ff');pool(q,x-6,-46,20,'255,255,255',.35)}})}
 cut(c,G.tf(G.rrect(-62,-21,124,42,20),{x:214,y:-62,rot:16}),{...gl,lift:6,free:1,th:3,paint:q=>{groove(q,[[204,-80],[212,-48]],2,.2,'#123a80','#d6e8ff');pool(q,176,-70,22,'255,255,255',.4)}})},{key:'grip',lift:20,res:1.5});
// one patient in a navy dental chair
const chair=(o={})=>free([-300,-760,300,40],c=>{cut(c,'M-150 -470 C-236 -440 -262 -300 -262 -60 L-262 60 L262 60 L262 -60 C262 -300 236 -440 150 -470 Q0 -500 -150 -470Z',{color:'#31518f',to:'#131f42',lift:0,free:1,th:9,rough:.8,paint:q=>{for(let i=-3;i<=3;i++){line(q,[[i*62,-500],[i*76,60]],4,'#0c1530',.6);line(q,[[i*62+4,-500],[i*76+4,60]],2,'#7fa0d6',.35)}}});for(const u of[-1,1])cut(c,G.rrect(u*70-13,-560,26,120,6),{color:'steel',cyl:'x',lift:6,free:1,rough:.2});cut(c,G.rrect(-172,-742,344,250,74),{color:'#3f66ad',to:'#1a2c5c',lift:14,free:1,th:9,rough:.6,paint:q=>{line(q,[[-150,-616],[150,-616]],4,'#0c1530',.5);line(q,[[-150,-612],[150,-612]],2,'#8fb0e6',.4);for(let i=-7;i<=7;i++)line(q,[[i*20-5,-724],[i*20+5,-724]],3,'#e9c66a',.75)}})},{key:'chair',lift:26,res:1,...o});

// ================= 1: the two treatments side by side. Left the file works through a rubber dam, right the molar comes out =================
S.headline('b1',{sub:'Root canal or extraction'});
const P1=grp({order:10}),J1Y=990,J1S=.8;
const jl=K.jaw(S,{x:262,y:J1Y,s:J1S,neighbours:false,gap:1100,seed:4,pulp:'pdl'}),tl=jl.parts.tooth;
const f1=handFile(MC,'#e2504a','#9c1f28','25');
tl.add(opened(),f1);
const hotL=S.glow({x:262+J1S*-105,y:J1Y+J1S*322,r:120,color:'#ff4a34',a:0});
const dB=damBack();jl.add(dB);jl.kids.splice(0,0,jl.kids.pop());jl.add(damLip(),clampArt());
const jr=openJaw({x:806,y:J1Y+8,s:J1S,seed:9}),X1=held({y:-34,rot:-2}),hotR=S.glow({x:806,y:J1Y+150,r:330,color:'#ff3a2a',a:0});
jr.add(sockN(),woundN(),X1);
const left1=clipTo(G.rect(-120,400,654,1130),[night('n1'),jl,hotL]),right1=clipTo(G.rect(546,400,700,1130),[night('n1b',420,1300,860,900),jr,hotR]);
const seam=free([530,400,550,1530],c=>cut(c,G.rect(533,400,14,1130),{color:'gold',cyl:'x',lift:0,free:1,th:3,rough:.4,rim:1.4}),{lift:14});
const n1L=tag('Root canal',262,1292,42,'gold'),n1R=tag('Extraction',806,1292,42,'cream');
P1.add(left1,right1,seam,n1L,n1R);
{const p=A('b1','Pulling')-.05,h=A('b1','hurt')-.08,m=A('b1','more')-.05,r=A('b1','root')-.05,e=B.b2.t0;
 for(let t=-.2,i=0;t<e;t+=.42,i++)f1.to(t,{y:i%2?0:-30},.42,'sine');
 X1.to(-.1,{rot:3},.4,'sine').to(p,{rot:-5,y:-48},.26,'io').to(p+.28,{rot:5,y:-64},.3,'io').to(h-.02,{rot:-3,y:-112},.36,'back').to(h+.5,{rot:1.5},.6,'sine').to(h+1.1,{rot:-1},.8,'sine');S.sfx(p,'tap',.7).sfx(h,'tear',.7);
 hotR.to(h,{a:.95},.2,'out');pulse(hotR,h+.25,e+.4,.55,.95);n1R.to(m,{s:1.14},.14,'out').to(m+.16,{s:1},.36,'spring');
 hotL.to(r,{a:.75},.24,'out');pulse(hotL,r+.3,e+.4,.4,.75);n1L.to(r,{s:1.12},.14,'out').to(r+.16,{s:1},.36,'spring');
 S.cam.set(-1,{s:1.03,x:0,y:0}).to(-.4,{s:1},2.6,'io')}

// ================= 2a: how the cohort was tracked: a pain question by text message on days 1, 3, 5 and 7 =================
const P2=grp({order:11});
const PH=grp({x:300,y:1030,rot:-4});
PH.add(free([-226,-352,226,372],c=>{cut(c,G.rrect(-214,-340,428,690,54),{color:'#24324f',to:'#0a1022',lift:0,free:1,th:9,rough:.2,rim:1.8});cut(c,G.rrect(-206,-332,412,674,48),{color:'gold',lift:0,th:0,rough:.1,a:.5});cut(c,G.rrect(-201,-327,402,664,44),{color:'#0c1428',to:'#050a18',lift:0,th:0,rough:.1});hole(c,G.rrect(-190,-316,380,642,36),{color:'#eaf2fd',to:'#bdd2ef',depth:7,rough:.1});cut(c,'M-190 -280 Q-190 -316 -154 -316 L154 -316 Q190 -316 190 -280 L190 -232 L-190 -232Z',{color:'#2c58a6',to:'#173268',lift:4,rough:.1});word(c,'Pain, 0 to 10?',0,-258,44,{color:'#fff3cf',w:800,max:340})},{lift:26,res:1.4}));
// each day's message: a bubble with its tail, the day, and the 0 to 10 row to answer on
const days=[1,3,5,7].map((d,i)=>{const n=free([-196,-62,184,68],c=>{cut(c,G.add(G.rrect(-172,-56,344,112,28),[[[-168,22],[-194,58],[-140,50]]]),{color:'#ffffff',to:'#d5e3f6',lift:0,free:1,th:3,rough:.2,rim:1});cut(c,G.rrect(-172,-56,344,112,28),{color:'#ffffff',to:'#dbe7f7',lift:0,th:0,rough:.2,rim:0});word(c,'Day '+d,-150,16,50,{color:'#16264d',w:800,al:'left'});const x0=10,x1=146;line(c,[[x0,22],[x1,22]],9,'#a9c0e2');for(let k=0;k<=10;k++)line(c,[[lerp(x0,x1,k/10),k%10?15:8],[lerp(x0,x1,k/10),k%10?29:36]],3,'#3d5f99');word(c,'0',x0,-8,36,{color:'#3d5f99',w:700});word(c,'10',x1-6,-8,36,{color:'#3d5f99',w:700})},{x:0,y:-162+i*128,lift:7,res:1.6});PH.add(n);return n});
// the patient's thumb on the edge of the phone, about to answer
const th2=free([120,150,290,400],c=>{const sk=SKN.tan,sd=(k,v)=>mix(k,'#5e2416',v*.9);cut(c,G.tf(G.ellipse(0,0,62,96,40),{x:252,y:330,rot:-24}),{color:sk,to:sd(sk,.2),lift:0,free:1,th:4,rough:.4,rim:1.2});cut(c,G.add(tube([[246,306],[214,270],[186,246]],[58,44]),G.ellipse(182,242,22,22,30)),{color:lt(sk,.1),to:sd(sk,.12),lift:6,free:1,th:3,rough:.3,rim:1.3,paint:q=>{cut(q,G.tf(G.rrect(-13,-12,26,22,9),{x:178,y:238,rot:-40}),{color:'#fbe6d6',to:'#e3bfa6',lift:1,th:0,rough:.2,rim:.6});line(q,[[222,262],[206,282]],2.4,sd(sk,.4),.5)}})},{lift:16,res:1.6});PH.add(th2);
const pt2=human({x:800,y:1470,s:1.12,skin:'tan',hair:'long',hairColor:'brown',clothes:'#c9ac55',mood:'worried',jaw:-.3});atHome(pt2,'#274a8c');
const n2=tag('2,674 adults',306,652,56,'gold');
P2.add(night('n2',-120,1200,700,950,{a:'#3667b2',b:'#14264f'}),pt2,PH,n2);
{const t=B.b2.t0-.1,co=A('b2','cohort')-.1,tr=A('b2','tracked')-.05,wk=A('b2','week')-.05;swap(P1,P2,t);
 n2.from(t+.3,{s:.4,a:0},.34,'back').to(co,{s:1.14},.14,'out').to(co+.16,{s:1},.36,'spring').sfx(co+.05,'pop',.6);
 days.forEach((n,i)=>{if(!i)return;const u=lerp(tr-.5,wk-.1,(i-1)/2);n.from(u,{y:'+=60',a:0,s:.8},.3,'back').sfx(u+.05,'tick',.7)});th2.to(t+.9,{x:-8,y:-6},.2,'sine').to(t+1.15,{x:0,y:0},.25,'sine').to(tr,{x:-8,y:-6},.2,'sine').to(tr+.25,{x:0,y:0},.25,'sine');pt2.nod(tr,6,.3).nod(wk,-4,.4);PH.sway({rot:.7,period:3.2});
 pt2.pose(wk-.2,'cheek',.5)}

// ================= 2b: the odds of severe pain. Two windows, each tied by a gold leader to its own place on the odds ratio scale =================
const P2b=grp({order:12}),OX=v=>196+474*Math.log(v),RY=1104;
const rule=free([-60,RY-20,1140,1330],c=>{cut(c,G.rrect(40,RY,1000,206,22),{color:'#dfe8f3',to:'#93a6c4',lift:0,free:1,th:7,rough:.3,rim:1.8});hole(c,G.rrect(64,RY+26,952,58,10),{color:'#16264d',to:'#0a1230',depth:9,rough:.2});
 for(const v of[1,2,3,4,5]){const x=OX(v);groove(c,[[x,RY+88],[x,RY+108]],5,.85,'#1b2746','#ffffff');word(c,String(v),x,RY+150,44,{color:'#16264d',w:800})}for(let v=1.5;v<5;v+=1)groove(c,[[OX(v),RY+88],[OX(v),RY+100]],3,.6,'#1b2746','#ffffff');
 word(c,'Odds ratio, severe pain',660,RY+190,38,{color:'#16264d',w:700,max:600})},{lift:20,res:1.3});
const same=free([OX(1)-14,RY+18,OX(1)+14,RY+94],c=>cut(c,G.rrect(OX(1)-6,RY+24,12,62,5),{color:'gold',lift:0,free:1,rough:.1}),{lift:6,res:1.6});
const ci=free([OX(1.1)-4,RY+32,OX(4.11)+6,RY+80],c=>{cut(c,G.rrect(OX(1.1),RY+40,OX(4.11)-OX(1.1),30,8),{color:'#f0705c',to:'#b8303a',lift:0,free:1,th:2,rough:.1})},{px:OX(2.13),lift:5,res:1.6});
const pt=free([-30,-30,30,34],c=>cut(c,G.ellipse(0,0,23,23,40),{color:'#fff3cf',to:'#f0c04a',lift:0,free:1,th:4,rough:.1,rim:1.6}),{x:OX(2.13),y:RY+55,lift:8,res:2});
const lead=x=>free([x-12,1070,x+12,RY+40],c=>{for(const[k,w,o]of[['#0c1634',9,2],['#ffd35c',5,0]])line(c,[[x,1076+o],[x,RY+30+o]],w,k);dot(c,x,1078,8,'#ffd35c')},{lift:5,res:1.6,dir:'down'}),le2=[lead(OX(1)),lead(OX(2.13))];
// left: the root-filled, restored molar in bone. Right: the forceps lift the molar out of its socket (the opening picture, closer)
const j2a=K.jaw(S,{x:OX(1)+4,y:892,s:.6,pulp:'pdl',seed:6});j2a.parts.tooth.add(filled());
const j2b=openJaw({x:OX(2.13),y:930,s:.56,seed:9}),X2=held({y:0,rot:0}),hot2=S.glow({x:OX(2.13),y:1010,r:200,color:'#ff3a2a',a:0});j2b.add(sockN(),woundN(),X2);
const w2a=windowed(40,648,320,430,[night('n2c',-20,420,200,860,{a:'#3667b2',b:'#14264f'}),j2a]),w2b=windowed(384,648,340,430,[night('n2d',330,780,554,860),j2b,hot2]);
const n2a=tag('Root canal = 1',200,662,40,'gold'),n2b=tag('Simple extraction',554,662,38,'cream'),v2=S.text('2.1',{x:892,y:760,size:176,color:'yellow',lift:14}),v2l=label('odds ratio',{x:892,y:862,size:46}),v2c=label('95% CI\n1.1 to 4.1',{x:892,y:968,size:44,color:'#ffb3a4',lh:1.12});
P2b.add(night('n2b',-120,1200,560,940),rule,same,ci,pt,w2a,w2b,...le2,n2a,n2b,v2,v2l,v2c);
{const t=A('b2','Even')-.22,si=A('b2','simple')-.06,hi=A('b2','higher')-.08,se=A('b2','severe')-.05,rc=A('b2','root')-.08;swap(P2,P2b,t);
 X2.to(si-.1,{rot:-5,y:-40},.22,'io').to(si+.14,{rot:5,y:-60},.26,'io').to(si+.42,{rot:-2,y:-116},.36,'back').to(si+1,{rot:2},.6,'sine').to(si+1.7,{rot:-1},.8,'sine');S.sfx(si+.42,'tear',.6);hot2.to(si+.42,{a:.8},.2,'out');pulse(hot2,si+.7,B.b3.t0,.45,.8);n2b.from(si-.1,{a:0,s:.4},.36,'soft');
 pt.from(hi,{x:OX(1),s:.4},.6,'io').sfx(hi+.5,'tap',.8);le2[1].set(-1e8,{wipe:0}).to(hi+.45,{wipe:1},.3,'out');v2.from(hi+.42,{s:.3,a:0},.36,'back').sfx(hi+.46,'thud',.6);v2l.from(hi+.6,{a:0,y:'+=30'},.3,'soft');
 ci.from(se-.1,{sx:0},.5,'soft').sfx(se,'slide',.5);v2c.from(se+.1,{a:0,y:'+=30'},.3,'soft');
 w2a.to(rc,{s:1.04},.16,'out').to(rc+.2,{s:1},.4,'spring');n2a.to(rc,{s:1.14},.16,'out').to(rc+.2,{s:1},.4,'spring');same.to(rc,{sy:1.25},.14,'out').to(rc+.16,{sy:1},.4,'spring')}

// ================= 3: average pain the next day on the 0 to 10 scale the patients used =================
const P3=grp({order:13}),SY=v=>1280-54*v;
const mk3=(x,j)=>windowed(x,700,366,376,[night('n3'+x,x-60,x+430,x+183,900,{a:'#3667b2',b:'#14264f'}),j]);
const j3a=K.jaw(S,{x:223,y:884,s:.53,pulp:'pdl',seed:6});j3a.parts.tooth.add(filled());
const j3b=openJaw({x:857,y:900,s:.53,seed:7}),half=d=>clipTo(d<0?G.rect(-200,-330,204,700):G.rect(4,-330,204,700),[whole(),free([-16,-330,16,120],c=>{inCrown(c);cut(c,G.rrect(d<0?-3:-9,-330,12,450,3),{color:'#e8cf9c',to:'#b98a4e',lift:0,free:1,th:0,rough:.8})},{shadow:0,lift:0})]);
const hA=half(-1),hB=half(1);j3b.add(sockN(),woundN(),hA,hB);
const w3a=mk3(40,j3a),w3b=mk3(674,j3b);
// a ruler with ticks on both edges: every numeral sits level with its own pair of ticks
const scale3=free([424,684,656,1330],c=>{cut(c,G.rrect(440,696,200,620,26),{color:'#fbf5e6',to:'#d5dfee',lift:0,free:1,th:7,rough:.5,rim:1.6});cut(c,G.add(G.rrect(446,702,188,608,21),G.rrect(450,706,180,600,18)),{color:'gold',lift:0,th:0,rough:.1});for(let v=0;v<=10;v++){const y=SY(v),L=v%5?24:44,w=v%5?4:7;line(c,[[452,y],[452+L,y]],w,'#1b2a52',.92);line(c,[[628-L,y],[628,y]],w,'#1b2a52',.92);const z=v%5?30:44;word(c,String(v),540,y+z*.355,z,{color:v%5?'#3b4f7c':'#16264d',w:800})}},{lift:20,res:1.5});
const mark3=(x,v,d,col,to)=>free([-110,-20,110,24],c=>cut(c,G.svg(`M${-d*100} -13 L${d*74} -13 L${d*100} 0 L${d*74} 13 L${-d*100} 13Z`),{color:col,to,lift:0,free:1,th:3,rough:.1,rim:1.3}),{x,y:SY(v),lift:10,res:1.6});
const m3a=mark3(348,1.7,1,'#f4ca5c','#cf9326'),m3b=mark3(732,2.7,-1,'#f0705c','#b8303a');
const v3a=S.text('1.7',{x:134,y:SY(1.7)+14,size:104,color:'yellow',lift:12}),v3b=S.text('2.7',{x:944,y:SY(2.7)+22,size:104,color:'enamel',lift:12}),l3a=label('Root canal',{x:150,y:1290,size:38}),l3b=label('Surgical extraction',{x:860,y:1246,size:36});
// the gap: a bracket beside the scale from one average up to the other, its label off to the side
const gap3=free([-40,-40,40,40],c=>{const h=27;for(const[k,w,o]of[['#0c1634',9,2],['#fff0c4',5,0]]){line(c,[[14,-h+o],[-8,-h+o],[-8,h+o],[14,h+o]],w,k);line(c,[[-8,o-6],[-30,o-20]],w,k)}},{x:416,y:SY(2.2),lift:6,res:2});
const g3=tag('1 point',286,SY(2.2)-40,44,'gold'),d3=tag('Day 1 average',540,662,36,'cream');
P3.add(night('n3',-120,1200,540,960),w3a,w3b,scale3,m3a,m3b,v3a,v3b,l3a,l3b,gap3,g3,d3);
{const t=B.b3.t0-.12,av=A('b3','averages')-.08,nx=A('b3','next')-.05,dy=A('b3','day')-.06,wd=A('b3','widest')-.05,one=A('b3','one')-.08,pn=A('b3','point')-.05;swap(P2b,P3,t);
 hA.to(av-.1,{x:-34,y:-60,rot:-9},.6,'back').sfx(av,'snip',.7);hB.to(av+.05,{x:38,y:-44,rot:10},.6,'back');
 m3a.from(av,{y:SY(0)},.7,'soft');m3b.from(av+.1,{y:SY(0)},.8,'soft').sfx(av+.1,'slide',.6);l3a.from(av+.1,{a:0,y:'+=30'},.3);l3b.from(av+.2,{a:0,y:'+=30'},.3);
 d3.from(nx,{s:.3,a:0},.34,'back').sfx(nx+.04,'pop',.6);v3a.from(dy,{s:.3,a:0},.34,'back').sfx(dy+.04,'thud',.5);v3b.from(dy+.24,{s:.3,a:0},.34,'back').sfx(dy+.28,'thud',.5);
 m3a.to(wd,{x:338},.16,'out').to(wd+.18,{x:348},.3,'back');m3b.to(wd,{x:742},.16,'out').to(wd+.18,{x:732},.3,'back');
 gap3.from(one,{s:0},.3,'back').sfx(one+.05,'tap',.8);g3.from(one+.05,{s:.3,a:0},.34,'back').to(pn+.2,{s:1.12},.14,'out').to(pn+.36,{s:1},.36,'spring')}

// ================= 4a: in the chair. Left the isolated field, a clamped molar in a rubber dam on its frame; right the mouth open and the operator's forceps on a lower molar =================
const P4=grp({order:14}),PX=[268,812],PY=1640,PS=1.6;
const pe=[human({x:PX[0],y:PY,s:PS,skin:'brown',hair:'short',hairColor:'black',clothes:'#c9ac55',mood:'calm',jaw:.7}),human({x:PX[1],y:PY,s:PS,skin:'light',hair:'bun',hairColor:'brown',clothes:'#5b86c8',mood:'worried',moods:['worried','openw','open'],jaw:-.6})];
// the dam as it is used: a sheet wider than the face on a U-shaped frame with pins, one lower molar through it, opened, in a winged clamp
const dam4=K.clampDam(S,{x:0,y:-348,s:.335,orifices:3});dam4.set(-1e8,{sy:.92});pe[0].parts.head.add(dam4);
const fx4=grp({x:826,y:1060,rot:50,s:1.12});fx4.add(grip());
const n4=[tag('Root canal',PX[0],1284,46,'gold'),tag('Extraction',PX[1]-40,1296,46,'cream')];
P4.add(clipTo(G.rect(-120,400,654,1130),[night('n4a',-120,560,276,860,{a:'#3667b2',b:'#14264f'}),chair({x:PX[0],y:PY-107,s:1.24}),pe[0]]),clipTo(G.rect(546,400,700,1130),[night('n4b',520,1200,806,860,{a:'#2a5296',b:'#111d42'}),chair({x:PX[1],y:PY-107,s:1.24}),pe[1],fx4]),free([530,400,550,1530],c=>cut(c,G.rect(533,400,14,1130),{color:'gold',cyl:'x',lift:0,free:1,th:3,rough:.4,rim:1.4}),{lift:14}),...n4);
{const t=B.b4.t0-.12,ex=A('b4','extraction')-.1,hu=A('b4','hurt')-.05,mo=A('b4','more')-.05,ch=A('b4','chair')-.05;swap(P3,P4,t);
 n4[0].from(t+.4,{a:0,y:'+=60'},.34,'back');n4[1].from(ex-.05,{a:0,y:'+=60'},.34,'back').sfx(ex,'pop',.6);
 pe[1].mood(ex-.3,'openw');fx4.from(ex-.2,{x:1330,y:1420},.6,'soft').sfx(ex,'whoosh',.5);fx4.to(hu+.05,{rot:55},.2,'io').to(hu+.28,{rot:45},.24,'io').to(hu+.55,{rot:53},.24,'io').to(hu+.8,{rot:50},.3,'io');
 pe[1].mood(hu,'open');pe[1].nod(hu,-4,.2).nod(hu+.5,3,.3);pe[0].nod(ch,2,.4);n4[1].to(mo,{s:1.14},.14,'out').to(mo+.18,{s:1},.36,'spring')}

// ================= 4b: 92 of every 100 root canal patients =================
const P4b=grp({order:15}),SK=['#f1cda9','#dba877','#a9714a','#6e4730'],HC=['#26202a','#5b3a26','#cf9f52','#a4502a','#a9adb8'];
const mini=(c,x,y,on,i)=>{const r=rng(i*7+3),sk=SK[Math.floor(r()*4)],hc=HC[Math.floor(r()*5)],k=on?0:.62,f=v=>mix(v,'#1c2f60',k);cut(c,`M${x-22} ${y+31} C${x-23} ${y+12} ${x-13} ${y+5} ${x} ${y+5} C${x+13} ${y+5} ${x+23} ${y+12} ${x+22} ${y+31}Z`,{color:on?'#ffd35c':'#5f7db4',to:on?'#d08e1e':'#2b467f',lift:2,free:1,th:2,rough:.2});cut(c,G.rrect(x-10,y+12,20,19,3),{color:f('#e6f1ff'),to:f('#a9c6ea'),lift:1,th:0,rough:.1});cut(c,G.ellipse(x,y-9,13,15.5,26),{color:f(sk),to:f(dk(sk,.12)),lift:2,free:1,th:1.5,rough:.1});cut(c,`M${x-14.5} ${y-8} C${x-17} ${y-29} ${x+17} ${y-29} ${x+14.5} ${y-8} C${x+9} ${y-17} ${x-7} ${y-18} ${x-14.5} ${y-8}Z`,{color:f(hc),to:f(dk(hc,.3)),lift:1,free:1,th:1,rough:.1})};
const cx4=i=>74+(i%10)*56,cy4=i=>682+Math.floor(i/10)*66;
const base4=free([30,630,620,1330],c=>{for(let i=0;i<100;i++)mini(c,cx4(i),cy4(i),false,i)},{lift:6,res:1.5});
const rows4=[...Array(10)].map((_,r)=>free([30,cy4(r*10)-36,620,cy4(r*10)+36],c=>{for(let i=r*10;i<Math.min(92,r*10+10);i++)mini(c,cx4(i),cy4(i),true,i)},{lift:4,res:1.6,dir:'right',px:326,py:cy4(r*10)}));
const v4=S.text('92%',{x:836,y:716,size:168,color:'yellow',lift:14}),l4=S.text('hurt less\nthan expected',{x:836,y:846,size:54,color:'enamel',lift:7,lh:1.08});
const p4=human({x:842,y:1490,s:.8,skin:'brown',hair:'short',hairColor:'black',clothes:'#c9ac55',mood:'worried',pose:'rest'});
P4b.add(night('n4c',-120,1200,700,980),base4,...rows4,v4,l4,chair({x:842,y:1450,s:.66}),p4);
{const t=A('b4','Most')-.2,rc=A('b4','root')-.05,pa=A('b4','patients')-.05,ex=A('b4','expected')-.08,wo=A('b4','worse')-.05;swap(P4,P4b,t);
 rows4.forEach((n,i)=>n.from(lerp(rc,ex,i/9),{wipe:0},.26,'lin'));S.sfx(rc,'tick',.6).sfx(pa,'tick',.6).sfx(ex-.1,'tick',.6);
 v4.from(ex-.02,{s:.3,a:0},.34,'back').sfx(ex+.02,'thud',.7);l4.from(ex+.22,{a:0,y:'+=36'},.32,'soft');p4.mood(wo,'calm');p4.nod(wo,7,.25).nod(wo+.4,0,.3)}

// ================= 5a: one molar socket. The clot is lost and the socket stands empty: two root-shaped voids with bare bone walls =================
const P5=grp({order:16}),J5=openJaw({x:540,y:822,s:1.24,seed:11});
// outline of the root part of the molar that left, open upward (no lid): d = offset, y = where it starts, up = how far the opening is carried
const LMx=(d,y,up)=>[LMo(d,y)[0].map(([a,b])=>[a,b<=y+.01?up:b])];
const void5=free([-240,-70,240,374],c=>{c.beginPath();c.rect(-240,-56,480,440);c.clip();
 c.save();c.beginPath();c.rect(-214,28,428,360);c.clip();cut(c,LMx(16,-50,-130),{color:'#fff3d6',to:'#e3c287',lift:0,free:1,th:0,rough:.3,rim:1.1});cut(c,LMx(10,-50,-130),{color:'#ead6aa',to:'#b89562',lift:2,th:0,rough:1.2,rim:1,paint:q=>{const r=rng(5);for(let i=0;i<150;i++){const X=(r()-.5)*400,Y=30+r()*330;oval(q,X,Y,1.6+r()*3.4,1.2+r()*2.4,r()*3,i%3?'#8a6230':'#fff6de',.5)}}});c.restore();
 c.save();c.beginPath();c.rect(-240,-56,480,84);c.clip();cut(c,LMx(24,-40,-130),{color:'#e58a96',to:'#b3475a',lift:0,free:1,th:0,rough:.5,rim:1.2,paint:q=>{for(const d of[-1,1])pool(q,d*150,-10,60,'190,40,60',.35)}});c.restore();
 hole(c,LMx(-12,-50,-130),{color:'#2a4688',to:'#060b1e',depth:15,rough:.5,lip:'rgba(255,232,196,.4)',paint:q=>{const g=q.createLinearGradient(0,-50,0,330);g.addColorStop(0,'rgba(6,10,30,0)');g.addColorStop(.45,'rgba(6,10,30,.55)');g.addColorStop(1,'rgba(4,7,22,.9)');q.fillStyle=g;q.fillRect(-214,-60,428,440);const r=rng(9);for(const X of[-106,118])for(let i=0;i<9;i++)oval(q,X+(r()-.5)*34,262+r()*44,3+r()*6,2+r()*3.4,r()*3,i%2?'#aab3c6':'#6f7890',.8)}});
 for(const d of[-1,1])cut(c,G.tf(G.ellipse(0,0,25,19,40),{x:d*140+1,y:-36,rot:d*10}),{color:'#ee98a2',to:'#b8384c',lift:2,th:1,rough:.5,rim:1.5,paint:q=>pool(q,d*140-7,-43,16,'255,230,226',.55)})},{lift:0,shadow:0,res:1.6});
const clotS=[LMo(-11,-6)[0].map(([a,b])=>[a,b<=-5.99?-6-20*(1-Math.min(1,(a/112)**2)):b])];
const clotA=free([-200,-40,200,360],c=>{cut(c,clotS,{color:'#8c1622',to:'#3a0610',lift:0,free:1,th:0,rough:.6,rim:1.2,hi:.3,paint:q=>{const r=rng(8);for(let i=0;i<70;i++){const X=i%3?(i%2?-106:117):(r()-.5)*200,Y=i%3?40+r()*270:-10+r()*60;oval(q,X+(r()-.5)*50,Y,8+r()*18,5+r()*10,r()*3,i%4?'#a82030':'#4c0712',.36)}pool(q,-50,-6,90,'255,110,100',.4);line(q,smooth([[-92,-12],[-40,-22],[40,-21],[92,-11]]),6,'#f08a80',.5)}})},{lift:5,res:1.6});
const hot5=S.glow({x:540,y:1060,r:430,color:'#ff3324',a:0});
J5.add(void5,clotA);
const cal5=K.calendar(S,{x:540,y:688,s:.34,label:'1',sub:'Day'});
const n5a=tag('Blood clot',540,1302,46,'cream'),n5b=tag('Bare bone',540,1302,48,'gold');
P5.add(clipTo(G.rect(-60,400,1240,1130),[night('n5',-120,1200,540,760,{a:'#3667b2',b:'#14264f'}),J5,hot5]),cal5,n5a,n5b);n5a.set(-1e8,{x:540});
{const t=B.b5.t0-.14,de=A('b5','delayed')-.05,ri=A('b5','risk')-.02,dr=A('b5','dry')-.1,so=A('b5','socket')-.05;swap(P4b,P5,t);
 n5a.from(t+.5,{s:.3,a:0},.32,'back').sfx(t+.55,'pop',.5);
 cal5.page(de,'2','Day',.34);cal5.page(ri+.12,'3','Day',.34);S.sfx(de,'flip',.7).sfx(ri+.14,'flip',.7);
 clotA.to(ri-.1,{s:.97},.3,'io').exit(dr,{y:-70,s:.86,a:0},.5,'in').sfx(dr,'tear',.8);n5a.exit(dr,{a:0,y:'+=60'},.25);n5b.from(so-.1,{s:.3,a:0},.34,'back').sfx(so-.05,'thud',.7);hot5.to(so,{a:.7},.3,'out');pulse(hot5,so+.32,so+2.4,.35,.7)}

// ================= 5b: one hundred sockets. One is dry; four more may be =================
const P5b=grp({order:17});
const cell=(c,x,y,dry)=>{const sk=G.tf(LMo(-4,-30),{x,y:y-5,s:.142});cut(c,G.rrect(x-28,y-30,56,60,8),{color:'#f3dfb4',to:'#c99c5e',lift:2,free:1,th:2,rough:.3,rim:.8});cut(c,'M'+(x-28)+' '+(y-12)+' L'+(x-28)+' '+(y-24)+' Q'+(x-28)+' '+(y-30)+' '+(x-22)+' '+(y-30)+' L'+(x+22)+' '+(y-30)+' Q'+(x+28)+' '+(y-30)+' '+(x+28)+' '+(y-24)+' L'+(x+28)+' '+(y-12)+' Q'+x+' '+(y-6)+' '+(x-28)+' '+(y-12)+'Z',{color:'#f0a0aa',to:'#c4596c',lift:1,th:0,rough:.2,rim:.6});hole(c,sk,dry?{color:'#fffaf0',to:'#e9d3a6',depth:3,rough:0,sh:.5}:{color:'#9a1826',to:'#4a0812',depth:3,rough:0})};
const cx5=i=>75+(i%10)*62,cy5=i=>673+Math.floor(i/10)*66,HOT=34,MAY=[17,52,68,81];
const base5=free([40,636,668,1306],c=>{for(let i=0;i<100;i++)cell(c,cx5(i),cy5(i),i===HOT||MAY.includes(i))},{lift:7,res:1.5});
const ring5=(i,solid)=>free([-40,-42,40,44],c=>{if(solid)cut(c,G.add(G.rrect(-35,-37,70,74,13),G.rrect(-28,-30,56,60,8)),{color:'gold',lift:0,free:1,th:3,rough:.1,rim:1.4});else{c.setLineDash([10,7.6]);c.lineCap='butt';for(const[k,w,dy]of[['#3a2406',7,2],['#ffd35c',5.4,0]]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.roundRect(-31,-33+dy,62,66,10);c.stroke()}}},{x:cx5(i),y:cy5(i),lift:solid?9:4,res:2});
const r5=ring5(HOT,true),m5=MAY.map(i=>ring5(i,false));
const z5=(()=>{let z=96;while(measure('1% to 5%',z,800)>360)z-=2;return z})();
const v5=S.text('1% to 5%',{x:866,y:694,size:z5,color:'yellow',lift:14}),l5=S.text('of routine\nextractions',{x:866,y:776,size:46,color:'enamel',lift:7,lh:1.08});
const p5=human({x:866,y:1500,s:1,skin:'light',hair:'bun',hairColor:'brown',clothes:'#5b86c8',mood:'worried',jaw:-.6});atHome(p5,'#274a8c');const hot5b=S.glow({x:916,y:1090,r:170,color:'#ff3324',a:0});
P5b.add(night('n5b',-120,1200,760,1060),base5,...m5,r5,v5,l5,p5,hot5b);
{const t=A('b5','uncommon')-.34,un=A('b5','uncommon')-.02,ro=A('b5','routine')-.05,pa=A('b5','pain')-.1,se=A('b5','severe')-.08;swap(P5,P5b,t);
 r5.from(un+.14,{s:2.4,a:0},.34,'in').sfx(un+.42,'tap',.8);m5.forEach((n,i)=>n.from(ro+i*.09,{s:.2,a:0},.28,'back').sfx(ro+i*.09,'tick',.5));
 v5.from(un+.2,{s:.4,a:0},.36,'back').sfx(un+.24,'thud',.6);l5.from(ro,{a:0,y:'+=36'},.32,'soft');
 p5.mood(pa,'pain');p5.pose(pa-.05,'cheek',.42,'back');hot5b.to(se,{a:.7},.2,'out');pulse(hot5b,se+.24,B.b6.t0+.5,.4,.7);p5.nod(se,8,.25).nod(se+.3,3,.3)}

// ================= 6: the phone call 24 hours later, and the visit with the most pain: the root canal filling =================
const P6=grp({order:18});
const p6=human({x:262,y:1500,s:1.3,skin:'tan',hair:'short',hairColor:'grey',clothes:'#5b86c8',mood:'calm',age:1,jaw:.3});atHome(p6,'#2b4f93');p6.parts.armR.set(-1e8,{a:0});
// the arm that holds the phone: elbow out, forearm up to the ear
const arm6=free([104,-420,276,-120],c=>{const sl={color:'#6f98d6',to:'#33599f',rough:.5,rim:1.3,th:4};cut(c,tube([[150,-246],[192,-204],[228,-168]],[86,72]),{...sl,lift:0,free:1});cut(c,tube([[230,-170],[198,-280],[152,-392]],[74,50]),{...sl,lift:6,free:1,paint:q=>groove(q,smooth([[214,-200],[190,-290],[158,-376]]),3,.2,'#16306a','#cfe0ff')});cut(c,G.tf(G.rrect(-31,-9,62,18,7),{x:154,y:-386,rot:22}),{color:'#a9c6f0',to:'#5b86c8',lift:3,rough:.4})},{lift:12,res:1.5});
p6.add(arm6);
// a phone seen edge-on at the ear: the palm behind it, four fingers round its near edge
const ph6=free([66,-552,178,-362],c=>{const sk=SKN.tan,sd=(k,v)=>mix(k,'#5e2416',v*.9);cut(c,G.tf(G.ellipse(0,0,31,52,40),{x:136,y:-438,rot:14}),{color:sk,to:sd(sk,.2),lift:0,free:1,th:3,rough:.4,rim:1.2});
 c.save();c.translate(100,-458);c.rotate(.13);cut(c,G.rrect(-18,-82,36,164,13),{color:'#34446e',to:'#0a1022',lift:5,free:1,th:3,rough:.1,rim:1.5});cut(c,G.rrect(-2,-75,13,150,5),{color:'gold',cyl:'x',lift:0,th:0,rough:.1,rim:.6});glint(c,-16,-70,12,140,{a:.35,n:1});for(const y of[-44,-14])cut(c,G.rrect(-20,y,5,20,2),{color:'#5a6f9f',lift:1,free:1,th:0,rough:0});c.restore();
 for(let i=0;i<4;i++){const y=-494+i*26,x=116+i*-2.6,w=50-Math.abs(i-1.4)*5;cut(c,G.tf(G.rrect(-w/2,-11.5,w,23,11),{x,y,rot:-8}),{color:lt(sk,.1),to:sd(sk,.14),lift:3,free:1,th:2,rough:.3,rim:1.1,paint:q=>{line(q,[[x+3,y-9],[x+1,y+9]],2,sd(sk,.42),.45);oval(q,x-w/2+8,y+1,5,6.4,0,'#f6dcc8',.55)}})}},{lift:9,res:2,px:0,py:-350});
const arcs6=S.dyn((c,t)=>{const u=t-B.b6.t0-.2;if(u<0)return;c.save();c.lineCap='round';for(let i=0;i<3;i++){const a=clamp(u*3-i*.4)*(.3+.7*Math.max(0,sin(u*7-i*1.2)));for(const[k,w,o]of[['#2b1c04',8,2],['#ffd35c',5.4,0]]){c.globalAlpha=a*(o?.5:1);c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(118,-532+o,18+i*16,-1.75,-.2);c.stroke()}}c.restore()},{});
p6.parts.head.add(ph6,arcs6);
const j6=K.jaw(S,{x:812,y:958,s:.8,neighbours:false,gap:1100,seed:14,pulp:'pdl'}),t6=j6.parts.tooth;
const gp6=free([-140,-48,140,312],c=>gpArt(c),{lift:0,shadow:0,res:1.7,dir:'up'});gp6.set(-1e8,{wipe:0});
const CN6=[...LUD,[58,-120],[47,-236],[40,-360]],cone6=free([20,-380,140,304],c=>{cut(c,tube(CN6,[5,17]),{color:'#f9a45a',to:'#d2601c',lift:0,free:1,th:0,rough:.1,rim:.9,paint:q=>{line(q,smooth(CN6.map(([x,y])=>[x-3,y])),2,'#ffe3c4',.6);for(const y of[-150,-176,-202])line(q,[[40,y],[76,y+3]],2.4,'#7a3410',.7);cut(q,G.rect(20,-322,80,24),{color:'#49b86a',to:'#1f8a44',lift:0,th:0,rough:0,rim:0})}})},{lift:5,res:1.7,dir:'down'}),plug6=K.plugger(S,{x:-66,y:-46,s:.8,rot:-7,hot:0});t6.add(opened(),gp6,cone6,plug6);
j6.add(damBack());j6.kids.splice(0,0,j6.kids.pop());j6.add(damLip(),clampArt());
const w6=windowed(584,646,456,600,[night('n6',540,1100,812,900),j6]);
const n6=tag('Pain most common',540,1298,48,'gold'),n6b=tag('24 hours later',236,1196,42,'cream');
P6.add(night('n6b',-120,1200,262,860,{a:'#3667b2',b:'#14264f'}),p6,w6,n6b,n6);
{const t=B.b6.t0-.12,ph=A('b6','phone')-.05,dis=A('b6','disagrees')-.05,nd=A('b6','next-day')-.05,pa=A('b6','pain')-.05,mc=A('b6','most')-.05,rc=A('b6','root')-.08,fi=A('b6','filling')-.05;swap(P5b,P6,t);
 S.sfx(ph,'tick',.8);p6.nod(ph+.2,4,.3).nod(dis+.2,1,.3);
 n6b.from(nd,{s:.3,a:0},.34,'back').sfx(nd+.04,'pop',.6);p6.mood(pa,'pain');
 w6.from(ph-.25,{x:620},.55,'soft').sfx(ph-.15,'slide',.6);n6.from(mc,{s:.3,a:0},.34,'back').sfx(mc+.05,'pop',.7);
 cone6.set(-1e8,{wipe:0}).to(nd,{wipe:1},.8,'io').to(pa+.1,{y:-16},.18,'sine').to(pa+.3,{y:0},.22,'sine');gp6.to(rc,{wipe:1},.95,'io').sfx(rc,'slide',.5);
 plug6.from(rc+.35,{y:-520},.5,'soft');plug6.heat(fi-.12,1,.3)}

// ================= 7a: the trial that has not been found. Two arms of three dental chairs; the patients go and the chairs stay empty =================
const P7=grp({order:19});
const box7=x=>S.dyn((c,t)=>{const p=E.out(clamp((t-B.b7.t0-.1)/.5));if(p<=0)return;c.save();c.setLineDash([26,18]);c.lineCap='round';for(const[d,k,w,a]of[[4,'#060d24',7,.5],[0,'#fff0c4',6,1]]){c.globalAlpha=a*p;c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.roundRect(x-150,690+d,300,640,34);c.stroke()}c.restore()},{});
const LOOK=[['light','long','brown','#5a8fd0',-.5,0],['brown','short','black','#c9ac55',.6,0],['tan','bun','grey','#5b86c8',0,1],['deep','curly','black','#c9ac55',.3,0],['light','short','grey','#5a8fd0',.5,1],['tan','long','black','#c9ac55',-.4,0]];
const AX=[186,894],seat7=i=>[AX[i<3?0:1],1100+(i%3)*196],bib7=()=>free([-70,-420,70,-250],c=>{c.strokeStyle='#dfe7f1';c.lineWidth=4;c.setLineDash([3,8]);c.lineCap='round';c.beginPath();c.moveTo(-60,-414);c.quadraticCurveTo(-66,-370,-52,-344);c.moveTo(60,-414);c.quadraticCurveTo(66,-370,52,-344);c.stroke();c.setLineDash([]);cut(c,'M-62 -348 L62 -348 L68 -266 Q68 -256 58 -256 L-58 -256 Q-68 -256 -68 -266Z',{color:'#dcebfb',to:'#9fc0e8',lift:0,free:1,th:3,rough:.6,paint:q=>{for(let i=0;i<6;i++)line(q,[[-70,-340+i*16],[70,-340+i*16]],1.8,'#7fa3d6',.35);for(let i=0;i<8;i++)line(q,[[-60+i*17,-350],[-60+i*17,-254]],1.8,'#ffffff',.4)}});for(const d of[-1,1])cut(c,G.rrect(d*56-8,-356,16,18,4),{color:'steel',lift:2,free:1,rough:.1})},{key:'bib7',lift:5,res:1.5});
const rows7=[0,1,2].map(()=>grp()),ch7=[],ppl=LOOK.map(([skin,hair,hairColor,clothes,jaw,age],i)=>{const[x,y]=seat7(i),k=.61,c7=grp({x,y:y-41,s:.776*k}),b=bib7();c7.add(chair({x:0,y:0,s:1}),b);b.set(-1e8,{s:1/.776,y:66});ch7.push(c7);const p=human({x,y,s:k,skin,hair,hairColor,clothes,jaw,age});rows7[i%3].add(c7,p);return p});
const n7=[tag('Root canal',AX[0],668,46,'gold'),tag('Extraction',AX[1],668,46,'cream')],z7=S.text('0',{x:540,y:880,size:230,color:'yellow',lift:14}),zt=S.text('randomized\ntrials found',{x:540,y:1040,size:56,color:'enamel',lift:7,lh:1.1});
P7.add(night('n7',-120,1200,540,980,{a:'#3667b2',b:'#14264f'}),...rows7,box7(AX[0]),box7(AX[1]),...n7,z7,zt);
{const t=B.b7.t0-.12,ra=A('b7','randomized')-.05,tr=A('b7','trial')-.05,tu=A('b7','turned')-.05;swap(P6,P7,t);
 ppl.forEach((p,i)=>p.exit(tr-.1+(i%3)*.06,{y:'+=240',a:0},.34,'in'));ch7.forEach((c,i)=>c.to(tr+.2,{a:.5},.4,'io'));S.sfx(tr,'whoosh',.6);z7.from(ra-.1,{s:2,a:0},.32,'in').sfx(ra+.18,'thud',.9);zt.from(tr+.1,{y:'+=40',a:0},.32,'soft')}

// ================= 7b: why the groups differ. Saved: deep caries to a pulp horn, the pulp inflamed, the walls sound. Pulled: crown gone, pulp necrotic, caries below the crest, a fine crack down the root =================
const P7b=grp({order:20}),S7=1.02,G7=540/S7,J7=K.jaw(S,{x:270,y:966,s:S7,gap:G7,seed:21,pulp:'pulp'}),tS=J7.parts.tooth,tP=J7.parts.teeth[2];J7.parts.teeth[0].set(-1e8,{a:0});
const cavity=()=>free([-150,-300,110,-10],c=>{c.save();path(c,G.svg(D.lowerMolarPulp));c.clip();{const g=c.createLinearGradient(-100,0,70,0);g.addColorStop(0,'rgba(84,2,12,.9)');g.addColorStop(.55,'rgba(110,8,18,.55)');g.addColorStop(1,'rgba(120,10,20,0)');c.fillStyle=g;c.fillRect(-130,-170,260,150);const h=c.createLinearGradient(0,-30,0,150);h.addColorStop(0,'rgba(100,6,16,.6)');h.addColorStop(1,'rgba(100,6,16,0)');c.fillStyle=h;c.fillRect(-130,-30,90,190)}c.restore();
 const cs='M-66 -286 C-60 -280 -50 -280 -44 -286 C-42 -262 -40 -240 -28 -222 C-22 -196 -38 -168 -62 -150 C-76 -138 -98 -142 -106 -160 C-110 -186 -92 -210 -72 -224 C-66 -244 -66 -264 -66 -286Z';inCrown(c);
 hole(c,cs,{color:'#b0733a',to:'#6e3f1a',depth:5,rough:1.2,lip:'rgba(255,230,190,.35)',paint:q=>{const r=rng(3);for(let i=0;i<26;i++)oval(q,-68+(r()-.5)*70,-190+(r()-.5)*90,3+r()*7,2+r()*5,r()*3,i%2?'#d19a58':'#4a260e',.45)}});hole(c,'M-62 -282 C-58 -278 -52 -278 -48 -282 C-46 -256 -46 -238 -42 -220 C-40 -200 -50 -178 -66 -164 C-78 -156 -92 -160 -94 -170 C-94 -190 -82 -206 -68 -216 C-62 -238 -62 -262 -62 -282Z',{color:'#4a260e',to:'#1c0c04',depth:6,rough:1})},{key:'deepCar',lift:0,shadow:0,res:1.7});
const cav7=cavity();tS.add(cav7);
// the crown is gone: wipe the whole tooth down to just above the gum and put the broken stump on
const CUT=-70;for(const n of Object.values(tP.parts))for(const k of[].concat(n))if(k&&k.bake&&k.set){const m=k.bake();k.o.dir='up';k.set(-1e8,{wipe:clamp((m.y+m.h-CUT)/m.h)})}
const TS=G.svg(D.lowerMolar)[0],xAt=(y,v)=>{let r=0;TS.forEach((a,i)=>{const b=TS[(i+1)%TS.length];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1]){const x=lerp(a[0],b[0],(y-a[1])/(b[1]-a[1]));if(x*v>r*v)r=x}});return r},xl=xAt(CUT,-1),xr=xAt(CUT,1);
// necrotic pulp: the chamber and both canals dark and empty, with debris
tP.add(free([-130,-80,130,316],c=>{c.beginPath();c.rect(-130,-76,260,400);c.clip();cut(c,PSP,{color:'#4b2a1f',to:'#241208',lift:0,free:1,th:0,rough:.3,rim:0,paint:q=>{const r=rng(6);for(let i=0;i<60;i++){const u=r(),X=(i%2?-1:1)*lerp(60,112,u)+(r()-.5)*22,Y=lerp(-60,300,u);oval(q,X,Y,1.6+r()*3,1.2+r()*2,r()*3,i%3?'#8a6a48':'#120804',.6)}}})},{lift:0,shadow:0,res:1.6}));
// caries on the distal root surface running below the bone crest
tP.add(free([90,-80,170,90],c=>{path(c,TS&&G.svg(D.lowerMolar));c.clip();hole(c,'M112 -76 C104 -40 110 8 126 46 C134 62 150 70 162 60 L170 -80Z',{color:'#8a5222',to:'#3a1c0a',depth:5,rough:1.4,lip:'rgba(255,230,190,.3)',paint:q=>{const r=rng(2);for(let i=0;i<16;i++)oval(q,128+(r()-.5)*40,-10+(r()-.5)*110,3+r()*6,2+r()*4,r()*3,i%2?'#b57a3c':'#241006',.5)}})},{lift:0,shadow:0,res:1.6}));
tP.add(free([-190,-240,190,10],c=>{const top=[[xl,-70],[xl-5,-126],[xl-2,-176],[xl+12,-206],[xl+24,-172],[xl+44,-158],[xl+58,-112],[-52,-86],[-26,-68],[0,-74],[22,-60],[44,-72],[66,-58],[88,-84],[xr-22,-92],[xr-10,-122],[xr+3,-104],[xr,-70]],s=[[...top,[xr-2,-40],[xl+2,-40]]];
 cut(c,s,{color:'#ecd2a0',to:'#c39353',lift:0,free:1,th:0,rough:1.6,rim:1.6});cut(c,[[[xl,-44],[xl-5,-126],[xl-2,-176],[xl+12,-206],[xl+19,-172],[xl+15,-110],[xl+12,-50]]],{color:'#fffdf6',to:'#dccfae',lift:3,free:1,th:1,rough:1,rim:1.4});cut(c,[[[xr-13,-50],[xr-14,-100],[xr-8,-122],[xr+3,-104],[xr,-44]]],{color:'#fffdf6',to:'#dccfae',lift:3,free:1,th:1,rough:1,rim:1.4});
 const f=[[xl+24,-172],[xl+44,-158],[xl+58,-112],[-52,-86],[-26,-68],[0,-74],[22,-60],[44,-72],[66,-58],[88,-84],[xr-22,-92]];cut(c,[[...f,[xr-26,-66],[78,-42],[40,-40],[-40,-42],[-70,-66],[xl+36,-110],[xl+20,-150]]],{color:'#6b3a1a',to:'#2a1208',lift:0,th:0,rough:2.2,rim:.8,paint:q=>{const r=rng(4);for(let i=0;i<40;i++)oval(q,(r()-.5)*230,-40-r()*110,4+r()*10,3+r()*6,r()*3,i%2?'#96592a':'#1c0a04',.5)}});c.globalCompositeOperation='destination-out';const g=c.createLinearGradient(0,-60,0,-42);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');c.fillStyle=g;c.fillRect(-200,-60,400,80);c.globalCompositeOperation='source-over'},{lift:0,shadow:0,res:1.6}));
// the crack: one fine line with a paper-thin gap in the dentin of the distal root, running with the canal; beside it a narrow V of lost bone
const CR=[[112,-44],[121,8],[131,60],[138,120],[142,180],[141,236],[136,286]],crack=free([96,-60,160,300],c=>{const p=smooth(CR);line(c,p.map(([x,y])=>[x+2.2,y+1]),2,'#fff0cf',.7);line(c,p,2.6,'#1a0804');line(c,p.map(([x,y],i)=>[x+.8*sin(i*.9),y]),1,'#000000',.9)},{lift:0,shadow:0,dir:'down',res:2.2});tP.add(crack);crack.set(-1e8,{wipe:0});
const vloss=free([150,10,215,230],c=>hole(c,'M151 22 C168 14 190 18 204 30 C198 84 186 150 170 214 C166 160 160 90 151 22Z',{color:'#8a2636',to:'#2c0a14',depth:7,rough:.8,lip:'rgba(255,220,190,.45)'}),{x:G7,lift:0,shadow:0,res:1.6,dir:'down'});J7.add(vloss);J7.kids.splice(J7.kids.indexOf(J7.parts.gum),0,J7.kids.pop());vloss.set(-1e8,{wipe:0});
const n7P=tag('Pulled',810,1290,46,'cream'),n7S=tag('Saved',270,1290,46,'gold');
P7b.add(clipTo(G.rect(-60,400,1240,1130),[night('n7b',-120,1200,540,820,{a:'#3667b2',b:'#14264f'}),J7]),n7P,n7S);
{const t=A('b7','and')-.12,pu=A('b7','pulled')-.05,di=A('b7','differ')-.1,sa=A('b7','saved')-.05,be=A('b7','begin')-.05;swap(P7,P7b,t);
 n7P.from(pu+.1,{s:.3,a:0},.34,'back').sfx(pu+.14,'pop',.6);crack.to(di-.1,{wipe:1},.6,'io').sfx(di-.06,'snip',.8);vloss.to(di+.2,{wipe:1},.5,'io');n7S.from(sa,{s:.3,a:0},.34,'back').sfx(sa+.04,'pop',.6);
 tS.to(be,{s:1.04},.16,'out').to(be+.18,{s:1},.3,'io');tP.to(be+.05,{rot:-2},.12,'sine').to(be+.18,{rot:2},.16,'sine').to(be+.36,{rot:0},.2,'sine')}

// ================= 8a: a worried patient and a tooth that can be kept. The forceps close on it, wait, let go and leave; a file goes in instead =================
const P8=grp({order:21});
const p8=human({x:806,y:1500,s:1.3,skin:'deep',hair:'curly',hairColor:'black',clothes:'#c9ac55',mood:'worried',jaw:.2});
let whole8;const j8=K.jaw(S,{x:276,y:1006,s:.84,seed:21,pulp:'pulp'}),t8=j8.parts.tooth,cav8=cavity(),acc8=free([-130,-320,130,322],c=>{inCrown(c);dentinFill(c);for(const s of lumen())hole(c,[s],{color:'#7a4a2c',to:'#2c170e',depth:3,rough:.1,lip:'rgba(255,240,205,.55)'});cavity0(c)},{lift:0,shadow:0,res:1.7,dir:'down'}),f8=handFile(MC,'#e2504a','#9c1f28','25');whole8=grp();whole8.add(whole(),free([-90,-300,-10,-220],c=>{pool(c,-54,-262,44,'110,80,50',.4);hole(c,'M-72 -282 C-60 -273 -46 -273 -36 -281 C-34 -262 -44 -248 -54 -244 C-64 -248 -74 -262 -72 -282Z',{color:'#7a4a22',to:'#2a1206',depth:4,rough:.9,lip:'rgba(255,240,210,.5)'})},{lift:0,shadow:0,res:1.7}));t8.add(cav8,acc8,f8,whole8);acc8.set(-1e8,{wipe:0});
// both beaks: the lingual one behind the crown, the facial one in front, tips at the neck
const fcB=grp({x:276,y:912,s:.84,sx:-1}),fcF=grp({x:276,y:912,s:.84,sx:-1});fcB.add(forcepsB(),free([-60,-290,260,30],c=>cut(c,beak(),{color:'dark',lift:0,free:1,th:4,rough:.25,rim:1.2}),{key:'bkB',lift:6,res:1.4,x:0,y:48}));fcF.add(forcepsF());
const w8=windowed(40,646,472,660,[night('n8',0,560,276,860),fcB,j8,fcF]);
P8.add(night('n8b',-120,1200,806,860,{a:'#3667b2',b:'#14264f'}),chair({x:806,y:1410,s:1.02}),p8,w8);
{const t=B.b8.t0-.14,fe=A('b8','Fear')-.05,pa=A('b8','pain')-.05,po=A('b8','poor')-.05,pl=A('b8','pull')-.05,to=A('b8','tooth')-.05;swap(P7b,P8,t);
 p8.nod(fe+.1,-5,.25).nod(pa,4,.3);S.sfx(fe+.2,'whoosh',.5);
 [[fcB,-34],[fcF,34]].forEach(([g,o])=>{g.from(fe+.05,{x:-460+o,y:800},.6,'soft').set(fe+.05,{x:276+o}).to(fe+.68,{x:276},.14,'in').to(pa,{rot:2.5},.14,'sine').to(pa+.2,{rot:-2},.16,'sine').to(pa+.42,{rot:1.5},.16,'sine').to(pa+.62,{rot:0},.12,'sine').to(po-.02,{x:276+o},.18,'out').to(po+.2,{x:-520+o,y:790,rot:-8},.5,'in').hide(po+.75)});S.sfx(fe+.7,'tap',.7).sfx(po+.24,'slide',.6);
 whole8.exit(po+.5,{a:0},.3);acc8.to(pl-.02,{wipe:1},.34,'io');cav8.exit(pl+.05,{a:0},.25);f8.from(pl,{y:-620},.45,'soft').sfx(pl+.36,'tick',.7);f8.to(to+.22,{y:-26},.2,'sine').to(to+.42,{y:0},.2,'sine');p8.mood(to,'calm');p8.nod(to,3,.3)}

// ================= 8b: what does decide. Four real things to weigh at the chair, each in a frame with its name on a tab =================
const P9=grp({order:22}),TX=[285,795],TY=[827,1165],TW=466,TH=286;
const tile=(i,kids)=>{const cx=TX[i%2],cy=TY[i>>1],x=cx-TW/2,y=cy-TH/2;return windowed(x,y,TW,TH,[night('n9'+i,x-60,x+TW+60,cx,cy,{a:'#3b6fbe',b:'#152a58'}),...kids])};
const bar9=(i,t)=>{const cx=TX[i%2],cy=TY[i>>1],w=measure(t,42,800)+54;return free([-w/2-4,-30,w/2+4,32],c=>{cut(c,G.rrect(-w/2,-27,w,54,16),{color:'#fbe9b4',to:'#e2ac3c',lift:0,free:1,th:3,rough:.2,rim:1.3});word(c,t,0,15,42,{color:'#14213f',w:800})},{x:cx,y:cy-TH/2-4,lift:9,res:2.6})};
// restorability: the root-filled tooth prepared, a band of sound dentin all round the core (the ferrule), and the crown coming down on it
const j9=K.jaw(S,{x:TX[0],y:TY[0]+84,s:.58,seed:17,pulp:'pdl'}),t9=j9.parts.tooth;const CP=-96;for(const n of Object.values(t9.parts))for(const k of[].concat(n))if(k&&k.bake&&k.set){const m=k.bake();k.o.dir='up';k.set(-1e8,{wipe:clamp((m.y+m.h-CP)/m.h)})}
const rf9=free([-130,-100,130,322],c=>{c.beginPath();c.rect(-130,-97,260,420);c.clip();dentinFill(c);gpArt(c)},{lift:0,shadow:0,res:1.7});
const prep=free([-170,-260,170,-60],c=>{cut(c,'M-134 -92 L-128 -112 L-112 -116 L-94 -232 C-60 -244 60 -244 92 -232 L112 -116 L130 -112 L136 -92Z',{color:'#f6e3b8',to:'#cfa468',lift:0,free:1,th:0,rough:.5,rim:1.6,paint:q=>{for(const d of[-1,1])groove(q,[[d*112,-118],[d*74,-126]],2,.3,'#7a5630')}});cut(c,'M-70 -238 C-30 -246 30 -246 68 -238 L74 -128 C40 -120 -40 -120 -76 -128Z',{color:'#e3e9f2',to:'#a9b7cc',lift:2,th:0,rough:.3})},{lift:0,shadow:0,res:1.8});
const crown9=free([-190,-340,190,-90],c=>{cut(c,'M-138 -100 C-158 -150 -164 -210 -150 -262 C-138 -304 -104 -312 -74 -300 C-46 -288 -30 -290 -4 -302 C24 -314 52 -290 78 -300 C112 -312 144 -300 154 -258 C166 -208 158 -150 140 -100 C90 -88 -90 -88 -138 -100Z',{color:'#fffef8',to:'#d3dbe8',lift:0,free:1,th:5,rough:.3,rim:2,paint:q=>{groove(q,smooth([[-74,-298],[-60,-262],[-66,-230]]),3,.25);groove(q,smooth([[-4,-300],[4,-256],[-4,-222]]),3,.25);groove(q,smooth([[78,-298],[66,-262],[72,-232]]),3,.25);pool(q,-90,-200,70,'255,255,255',.9)}})},{lift:14,res:1.8});t9.add(rf9,prep,crown9);
// prognosis: the root half of the same tooth on two films a year apart. The dark area at the mesial root tip is 80 px wide, then a third of that with new trabeculae
const film9=(healed,x,y,rot)=>free([-116,-150,116,140],c=>{cut(c,G.rrect(-112,-132,224,264,16),{color:'#f2f6fb',to:'#a9bbd4',lift:0,free:1,th:4,rough:.4,rim:1.4});hole(c,G.rrect(-101,-121,202,242,9),{color:'#0b1428',depth:7,rough:.2,paint:q=>{const k=.62,F=d=>G.tf(G.svg(d),{x:10,y:-212*k,s:k}),O=F(D.lowerMolar),r=rng(healed?8:8),tr=(n,col,a,box)=>{for(let i=0;i<n;i++){const X=box[0]+r()*box[2],Y=box[1]+r()*box[3],an=r()*6.3,l=5+r()*12;line(q,[[X,Y],[X+cos(an)*l*.5+(r()-.5)*4,Y+sin(an)*l*.5],[X+cos(an)*l,Y+sin(an)*l]],1+r()*1.5,col,a*(.6+r()*.4))}};
  const g=q.createLinearGradient(0,-121,0,121);g.addColorStop(0,'#5f7698');g.addColorStop(1,'#3a4d70');q.fillStyle=g;q.fillRect(-101,-121,202,242);tr(230,'#a9bfdc',.42,[-101,-121,202,242]);tr(120,'#1c2b4a',.4,[-101,-121,202,242]);
  path(q,G.offset(O,11));q.fillStyle='rgba(205,222,245,.62)';q.fill();path(q,G.offset(O,6));q.fillStyle='#0d1730';q.fill();
  const R=healed?13:40,soft=(X,Y,rr,a)=>{const h=q.createRadialGradient(X,Y,rr*.25,X,Y,rr);h.addColorStop(0,`rgba(6,11,26,${a})`);h.addColorStop(.74,`rgba(8,14,32,${a*.86})`);h.addColorStop(1,'rgba(8,14,32,0)');q.fillStyle=h;q.beginPath();q.arc(X,Y,rr,0,7);q.fill()};soft(-55,80,R,.97);if(healed){tr(46,'#c4d6ee',.62,[-90,48,72,66]);soft(-55,76,11,.8)}
  path(q,O);const tg=q.createLinearGradient(0,-121,0,100);tg.addColorStop(0,'#c5d5ea');tg.addColorStop(1,'#93aacb');q.fillStyle=tg;q.fill();path(q,F(D.lowerMolarPulp));q.fillStyle='rgba(92,116,154,.5)';q.fill();for(const s of lumen(6,21)){path(q,G.tf([s],{x:10,y:-212*k,s:k}));q.fillStyle='#ffffff';q.fill()}
  const sh=q.createLinearGradient(-101,-121,101,121);sh.addColorStop(0,'rgba(190,220,255,.16)');sh.addColorStop(.5,'rgba(190,220,255,0)');sh.addColorStop(1,'rgba(2,5,16,.3)');q.fillStyle=sh;q.fillRect(-101,-121,202,242)}});
 },{x,y,rot,lift:14,res:2});
const s9a=film9(false,TX[1]-114,TY[0]+10,-2),s9b=film9(true,TX[1]+114,TY[0]+10,2);
// cost: the written estimate, both ways
const est=free([-176,-128,176,140],c=>{cut(c,G.rrect(-166,-118,332,250,10),{color:'#ffffff',to:'#dce6f4',lift:0,free:1,th:4,rough:.4});cut(c,G.rect(-166,-118,332,60),{color:'#2c58a6',to:'#173268',lift:0,th:0,rough:.2});word(c,'Estimate',0,-74,42,{color:'#fff3cf',w:800});for(const[y,a]of[[-8,'Root canal'],[62,'Extraction']]){word(c,a,-150,y,36,{color:'#16264d',w:700,al:'left',max:190});word(c,'$',76,y,40,{color:'#16264d',w:800});line(c,[[92,y+4],[150,y+4]],4,'#5574a8')}},{x:TX[0]-10,y:TY[1]+10,rot:-2,s:1,lift:16,res:2});
const pen=free([-14,-190,14,8],c=>{cut(c,'M0 4 L-10 -26 L10 -26Z',{color:'steel',lift:0,free:1,th:1,rough:.1});cut(c,G.rrect(-11,-180,22,156,8),{color:'gold',cyl:'x',lift:0,free:1,th:3,rough:.1})},{x:TX[0]+152,y:TY[1]+78,rot:32,lift:12,res:1.7});
// patient preference: the patient talks, the resident listens
const p9a=human({x:TX[1]-112,y:TY[1]+250,s:.64,skin:'deep',hair:'curly',hairColor:'black',clothes:'#c9ac55',mood:'calm',jaw:.2}),p9b=human({x:TX[1]+118,y:TY[1]+250,s:.64,role:'resident',skin:'light',hair:'cap',mood:'calm'});
const T9=[tile(0,[j9]),tile(1,[s9a,s9b]),tile(2,[est,pen]),tile(3,[p9b,p9a])],N9=['Restorability','Prognosis','Cost','Patient preference'].map((s,i)=>bar9(i,s));
P9.add(night('n9',-120,1200,540,960));T9.forEach((g,i)=>{const w=grp({px:TX[i%2],py:TY[i>>1]});w.add(g,N9[i]);T9[i]=w});[3,2,1,0].forEach(i=>P9.add(T9[i]));
{const t=A('b8','Decide')-.16,w=[A('b8','restorability')-.12,A('b8','prognosis')-.12,A('b8','cost')-.12,A('b8','patient')-.1];swap(P8,P9,t);
 // the first picture fills the stage; each next one slides out from behind the one before it
 T9[0].set(-1e8,{s:1.86,x:540-TX[0],y:985-TY[0]}).to(w[1]-.3,{s:1,x:0,y:0},.5,'io');T9[1].from(w[1]-.05,{x:-TW-44},.45,'soft').sfx(w[1],'slide',.6);T9[2].from(w[2]-.05,{y:-TH-52},.45,'soft').sfx(w[2],'slide',.6);T9[3].from(w[3]-.05,{x:-TW-44},.45,'soft').sfx(w[3],'slide',.6);
 crown9.set(-1e8,{y:-58}).to(w[0]+.5,{y:0},.5,'io').sfx(w[0]+.95,'tap',.6);s9a.to(w[1]+.5,{y:'-=10'},.18,'out').to(w[1]+.68,{y:'+=10'},.22,'io');s9b.to(w[1]+.8,{y:'-=10'},.18,'out').to(w[1]+.98,{y:'+=10'},.22,'io');pen.to(w[2]+.4,{x:'+=14',y:'-=4'},.2,'sine').to(w[2]+.62,{x:'-=10'},.2,'sine').to(w[2]+.85,{x:'+=8'},.2,'sine');
 p9a.pose(w[3]+.45,'clasp',.5);p9a.nod(w[3]+.6,7,.3).nod(w[3]+1.1,0,.4);p9b.nod(w[3]+.8,6,.3).nod(w[3]+1.2,0,.4)}

S.coverAt=A('b1','more')+.05;S.coverCam={s:1,x:0,y:40};
};
