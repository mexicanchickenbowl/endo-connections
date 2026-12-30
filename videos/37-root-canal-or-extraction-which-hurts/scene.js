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
const creamRoots=()=>free([-180,-54,190,340],c=>{path(c,G.svg(D.lowerMolar));c.clip();const g=c.createLinearGradient(0,-50,0,340);g.addColorStop(0,'rgba(255,248,228,.74)');g.addColorStop(1,'rgba(252,236,204,.62)');c.fillStyle=g;c.fillRect(-190,-49,390,400);pool(c,-120,120,120,'255,255,246',.5);for(const x of[60,190])pool(c,x,240,90,'150,100,60',.16)},{key:'cream4',lift:0,shadow:0,tex:.25,res:1.4});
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
// the opened crown: cut enamel and dentin at both sides, the far wall of the cavity behind, dark only toward the chamber
const access=()=>free([-130,-312,130,-60],c=>{inCrown(c);const W='M-84 -330 L82 -330 L110 -172 L96 -96 C40 -84 -40 -84 -92 -96 L-108 -172Z';hole(c,W,{color:'#d8b071',to:'#3a2016',depth:12,rough:.3,paint:q=>{const g=q.createLinearGradient(0,-300,0,-100);g.addColorStop(0,'#e6c78e');g.addColorStop(.35,'#c49556');g.addColorStop(.75,'#5e3520');g.addColorStop(1,'#321a12');q.fillStyle=g;q.fillRect(-130,-330,260,260);cut(q,'M-90 -330 L90 -330 L90 -262 C60 -256 40 -236 0 -238 C-40 -236 -60 -256 -90 -262Z',{color:'#fbf6e8',to:'#d9cba8',lift:4,th:0,rough:.6,rim:.8})}})},{key:'acc',lift:0,shadow:0,res:1.6});
// chamber shut with core material; gutta-percha stays in the canals
const core=()=>free([-130,-230,130,-20],c=>{PULP(c);cut(c,G.rect(-140,-230,280,206),{color:'#eef2f8',to:'#b9c5d8',lift:0,free:1,th:0,rough:.2,rim:0})},{key:'core',lift:0,shadow:0,res:1.6});
const chamber=()=>free([-130,-230,130,-20],c=>{PULP(c);const g=c.createLinearGradient(0,-180,0,-30);g.addColorStop(0,'#321a12');g.addColorStop(1,'#4b2a1c');c.fillStyle=g;c.fillRect(-140,-230,280,206)},{key:'chamb',lift:0,shadow:0,res:1.6});
const cavit=()=>{const g=grp();g.add(core(),free([-130,-316,130,-90],c=>{inCrown(c);cut(c,'M-84 -330 L82 -330 L110 -172 L96 -110 C40 -100 -40 -100 -92 -110 L-108 -172Z',{color:'#fbfcfe',to:'#c9d3e2',lift:0,free:1,th:0,rough:.4,rim:1.2,paint:q=>groove(q,smooth([[-100,-196],[0,-184],[102,-196]]),2.4,.22)})},{key:'cavit',lift:0,shadow:0,res:1.6}));return g};
const damBack=(R0=640)=>free([-R0,-620,R0,-40],c=>{const g=c.createRadialGradient(0,-120,60,0,-120,680);g.addColorStop(0,'#6ea6ef');g.addColorStop(.36,'#3b78d0');g.addColorStop(1,'#163472');c.fillStyle=g;c.fillRect(-R0,-620,2*R0,600);
 const r=rng(12);for(let i=0;i<21;i++){const a=(-174+i*8.2+(r()-.5)*4)*PI/180,u=[cos(a),sin(a)],n=[-u[1],u[0]],r0=205+r()*40,w=20+r()*20,p=[],q=[];for(let j=0;j<=10;j++){const f=j/10,d=lerp(r0,860,f),h=w*Math.pow(f,.7)*.5+1,b=sin(f*2.4+i)*10;p.push([u[0]*d+n[0]*(b+h),-66+u[1]*d+n[1]*(b+h)]);q.push([u[0]*d+n[0]*(b-h),-66+u[1]*d+n[1]*(b-h)])}cut(c,[p.concat(q.reverse())],{color:'#5c97e8',to:'#214a98',lift:4,rough:.2,rim:1.1,a:.75})}},{key:'damB'+R0,lift:0,shadow:0,res:1});
const clampArt=()=>free([-300,-330,320,20],c=>{const st={color:'#eef4fc',to:'#6d84a8',rough:.15,th:3,free:1};cut(c,tube([[196,-92],[236,-120],[252,-190],[238,-270],[204,-330]],[26,34]),{...st,lift:0,paint:q=>line(q,[[190,-96],[230,-124],[245,-190],[231,-268],[198,-326]],5,'#ffffff',.7)});
 for(const d of[-1,1]){cut(c,G.svg('M96 -92 C130 -104 178 -118 222 -112 C250 -108 258 -92 246 -78 C232 -62 176 -62 134 -62 L104 -58Z').map(p=>p.map(([x,y])=>[d*x,y])),{...st,lift:8});hole(c,G.ellipse(d*204,-90,12,9),{color:'#17387c',to:'#0c1c44',depth:5,rough:0});line(c,[[d*108,-86],[d*160,-103],[d*222,-105]],3,'#ffffff',.75)}},{key:'clampA',lift:14,res:1.5});
const damLip=(X1=516)=>free([-X1-4,-190,X1+4,20],c=>{const gy=X=>-34-150*Math.pow(abs(((X/1100+.5)%1+1)%1-.5)*2,3.2);for(const d of[-1,1]){const X=[];for(let x=104;x<=X1;x+=8)X.push(x);const e=x=>18*Math.exp(-(((x-104)/22)**2));cut(c,[[...X.map(x=>[d*x,gy(x)-22+e(x)*.9]),...X.slice().reverse().map(x=>[d*x,gy(x)+10+e(x)])]],{color:'#79aef5',to:'#22509f',lift:0,free:1,th:3,rough:.2});line(c,X.map(x=>[d*x,gy(x)-15+e(x)*.9]),3,'#d9e9ff',.85)}},{key:'lip'+X1,lift:12,res:1.3});
// a hand file that follows the canal; pts run from the tip up to the handle
const DC=[[118,292],[117,230],[114,160],[106,100],[93,40],[80,-20],[64,-110],[56,-200],[50,-300]],MC=[[-107,292],[-111,230],[-109,165],[-102,100],[-91,42],[-78,-20],[-62,-110],[-54,-200],[-48,-300]];
const handFile=(pts,col='#ffd766',to='#c98a1c',num='20')=>free([-150,-580,150,310],c=>{const p=smooth(pts),n=p.length;cut(c,tube(pts,[5,16]),{color:'#f2f6fb',to:'#9fb0c8',lift:5,free:1,th:0,rough:0,rim:.6,paint:q=>{for(let i=2;i<n*.72;i+=Math.max(1,Math.round(n/60))){const[x,y]=p[i],w=lerp(3,8,i/n);line(q,[[x-w,y+w*.7],[x+w,y-w*.7]],2.2,'#4a5d7e',.8)}}});
 const e=p[n-1],f=p[n-6],a=Math.atan2(e[1]-f[1],e[0]-f[0])+PI/2;c.save();c.translate(...e);c.rotate(a);c.scale(.8,.8);cut(c,G.rrect(-27,4,54,16,7),{color:'#6f9be0',to:'#2a54a0',lift:5,free:1,rough:.1});cut(c,'M-20 0 L20 0 C30 -8 33 -22 32 -40 L28 -138 C27 -156 20 -166 0 -166 C-20 -166 -27 -156 -28 -138 L-32 -40 C-33 -22 -30 -8 -20 0Z',{color:col,to,lift:7,free:1,rough:.2});for(let i=0;i<6;i++)cut(c,G.rrect(-32+i*.6,-46-i*13,64-i*1.2,9,4),{color:col,to,lift:3,free:1,th:1,rough:.1});word(c,num,0,-134,26,{color:'#4a300c',w:800,press:false});c.restore()},{lift:9,res:1.5});

// ---- the tooth in the forceps, and the socket it leaves
const held=(o={})=>{const g=grp(o);g.tooth=K.tooth(S,{x:0,y:0,s:1,cut:false});g.add(forcepsB(),g.tooth,creamRoots(),forcepsF());return g};
// a stretch of jaw whose middle tooth is out; layers go in after the gum
const openJaw=(o)=>{const j=K.jaw(S,{pulp:'pulp',...o});j.parts.tooth.set(-1e8,{a:0});return j};
// at home the patient wears no bib: a plain vest covers it
const atHome=(p,col='#2b4f93')=>{const v=free([-126,-336,126,6],c=>{cut(c,'M-52 -332 C-46 -282 -24 -254 0 -248 C24 -254 46 -282 52 -332 L112 -306 C122 -200 118 -100 116 2 L-116 2 C-118 -100 -122 -200 -112 -306Z',{color:lt(col,.12),to:dk(col,.3),lift:0,free:1,th:3,rough:.5,rim:1.3,paint:q=>{groove(q,[[0,-240],[0,4]],4,.5);for(let i=0;i<4;i++){dot(q,12,-206+i*52,6,'#f0c65a');dot(q,10,-208+i*52,2,'#fff3cf')}}})},{lift:6,res:1.4});p.add(v);p.kids.splice(p.kids.indexOf(p.parts.torso)+1,0,p.kids.pop());return p};
// one patient in a navy dental chair
const chair=(o={})=>free([-300,-760,300,40],c=>{cut(c,'M-150 -470 C-236 -440 -262 -300 -262 -60 L-262 60 L262 60 L262 -60 C262 -300 236 -440 150 -470 Q0 -500 -150 -470Z',{color:'#31518f',to:'#131f42',lift:0,free:1,th:9,rough:.8,paint:q=>{for(let i=-3;i<=3;i++){line(q,[[i*62,-500],[i*76,60]],4,'#0c1530',.6);line(q,[[i*62+4,-500],[i*76+4,60]],2,'#7fa0d6',.35)}}});for(const u of[-1,1])cut(c,G.rrect(u*70-13,-560,26,120,6),{color:'steel',cyl:'x',lift:6,free:1,rough:.2});cut(c,G.rrect(-172,-742,344,250,74),{color:'#3f66ad',to:'#1a2c5c',lift:14,free:1,th:9,rough:.6,paint:q=>{line(q,[[-150,-616],[150,-616]],4,'#0c1530',.5);line(q,[[-150,-612],[150,-612]],2,'#8fb0e6',.4);for(let i=-7;i<=7;i++)line(q,[[i*20-5,-724],[i*20+5,-724]],3,'#e9c66a',.75)}})},{key:'chair',lift:26,res:1,...o});

// ================= 1: the two treatments side by side. Left the file works through a rubber dam, right the molar comes out =================
S.headline('b1',{sub:'Root canal or extraction'});
const P1=grp({order:10}),J1Y=990,J1S=.8;
const jl=K.jaw(S,{x:262,y:J1Y,s:J1S,neighbours:false,gap:1100,seed:4,pulp:'pdl'}),tl=jl.parts.tooth;
const f1=handFile(MC,'#e2504a','#9c1f28','25'),f1b=handFile(DC);
tl.add(access(),f1);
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
const PH=grp({x:318,y:968,rot:-4});
PH.add(free([-226,-352,226,372],c=>{cut(c,G.rrect(-214,-340,428,690,54),{color:'#24324f',to:'#0a1022',lift:0,free:1,th:9,rough:.2,rim:1.8});cut(c,G.rrect(-206,-332,412,674,48),{color:'gold',lift:0,th:0,rough:.1,a:.5});cut(c,G.rrect(-201,-327,402,664,44),{color:'#0c1428',to:'#050a18',lift:0,th:0,rough:.1});hole(c,G.rrect(-190,-316,380,642,36),{color:'#eaf2fd',to:'#bdd2ef',depth:7,rough:.1});cut(c,'M-190 -280 Q-190 -316 -154 -316 L154 -316 Q190 -316 190 -280 L190 -232 L-190 -232Z',{color:'#2c58a6',to:'#173268',lift:4,rough:.1});word(c,'Pain, 0 to 10?',0,-258,44,{color:'#fff3cf',w:800,max:340})},{lift:26,res:1.4}));
const days=[1,3,5,7].map((d,i)=>{const n=free([-180,-62,180,64],c=>{cut(c,G.rrect(-172,-56,344,112,24),{color:'#ffffff',to:'#dbe7f7',lift:0,free:1,th:3,rough:.2,rim:1});word(c,'Day '+d,-152,16,50,{color:'#16264d',w:800,al:'left'});const x0=10,x1=146;line(c,[[x0,22],[x1,22]],9,'#a9c0e2');for(let k=0;k<=10;k++)line(c,[[lerp(x0,x1,k/10),k%10?15:8],[lerp(x0,x1,k/10),k%10?29:36]],3,'#3d5f99');word(c,'0',x0,-8,36,{color:'#3d5f99',w:700});word(c,'10',x1-6,-8,36,{color:'#3d5f99',w:700})},{x:0,y:-162+i*128,lift:7,res:1.6});PH.add(n);return n});
const pt2=K.person(S,{x:800,y:1470,s:1.12,skin:'tan',hair:'long',hairColor:'brown',clothes:'#c9ac55',mood:'worried',pose:'rest'});atHome(pt2,'#274a8c');
const n2=S.text('2,674 adults',{x:790,y:694,size:74,color:'yellow',lift:9});
P2.add(night('n2',-120,1200,700,950,{a:'#3667b2',b:'#14264f'}),pt2,PH,n2);
{const t=B.b2.t0-.1,co=A('b2','cohort')-.1,tr=A('b2','tracked')-.05,wk=A('b2','week')-.05;swap(P1,P2,t);
 n2.from(co-.1,{s:.4,a:0},.34,'back').sfx(co+.05,'pop',.6);
 days.forEach((n,i)=>{const u=lerp(t+.45,wk-.1,i/3);n.from(u,{y:'+=60',a:0,s:.8},.3,'back').sfx(u+.05,'tick',.7)});pt2.nod(tr,6,.3).nod(wk,-4,.4);PH.sway({rot:.7,period:3.2});
 pt2.pose(wk-.2,'cheek',.5)}

// ================= 2b: the odds of severe pain. Each tooth stands on the scale at its own odds ratio =================
const P2b=grp({order:12}),OX=v=>196+474*Math.log(v),RY=1100;
const rule=free([-60,RY-20,1140,1330],c=>{cut(c,G.rrect(40,RY,1000,206,22),{color:'#dfe8f3',to:'#93a6c4',lift:0,free:1,th:7,rough:.3,rim:1.8});hole(c,G.rrect(64,RY+74,952,58,10),{color:'#16264d',to:'#0a1230',depth:9,rough:.2});
 for(const v of[1,2,3,4,5]){const x=OX(v);groove(c,[[x,RY+72],[x,RY+52]],5,.85,'#1b2746','#ffffff');word(c,String(v),x,RY+46,44,{color:'#16264d',w:800})}for(let v=1.5;v<5;v+=1)groove(c,[[OX(v),RY+72],[OX(v),RY+60]],3,.6,'#1b2746','#ffffff');
 word(c,'Odds ratio, severe pain (95% CI)',540,RY+180,42,{color:'#16264d',w:700,max:930})},{lift:20,res:1.3});
const same=free([OX(1)-14,RY+66,OX(1)+14,RY+142],c=>cut(c,G.rrect(OX(1)-6,RY+72,12,62,5),{color:'gold',lift:0,free:1,rough:.1}),{lift:6,res:1.6});
const ci=free([OX(1.1)-4,RY+80,OX(4.11)+6,RY+128],c=>{cut(c,G.rrect(OX(1.1),RY+88,OX(4.11)-OX(1.1),30,8),{color:'#f0705c',to:'#b8303a',lift:0,free:1,th:2,rough:.1})},{px:OX(2.13),lift:5,res:1.6});
const pt=free([-30,-30,30,34],c=>cut(c,G.ellipse(0,0,23,23,40),{color:'#fff3cf',to:'#f0c04a',lift:0,free:1,th:4,rough:.1,rim:1.6}),{x:OX(2.13),y:RY+103,lift:8,res:2});
const rc2=grp({x:OX(1),y:RY-150,s:.44}),rt2=K.tooth(S,{x:0,y:0,s:1,pulp:'orange'});rt2.add(cavit());rc2.add(rt2);
const ex2=held({x:OX(2.13),y:RY-190,s:.56});
const n2a=tag('Root canal',196,752,42,'gold'),n2b=tag('Simple extraction',560,676,44,'cream'),v2=S.text('2.1',{x:872,y:985,size:190,color:'yellow',lift:14});
P2b.add(night('n2b',-120,1200,560,940),rule,same,ci,pt,rc2,ex2,n2a,n2b,v2);
{const t=A('b2','Even')-.22,si=A('b2','simple')-.06,hi=A('b2','higher')-.08,se=A('b2','severe')-.05,rc=A('b2','root')-.08;swap(P2,P2b,t);
 ex2.from(si-.2,{x:640,y:RY-60,rot:8},.7,'back').sfx(si+.1,'pop',.6);ex2.to(si+.8,{rot:-3},.5,'sine').to(si+1.3,{rot:2},.6,'sine').to(si+1.9,{rot:0},.6,'sine');n2b.from(si+.12,{a:0,s:.4},.36,'soft');
 pt.from(hi,{x:OX(1),s:.4},.6,'io').sfx(hi+.5,'tap',.8);v2.from(hi+.42,{s:.3,a:0},.36,'back').sfx(hi+.46,'thud',.6);
 ci.from(se-.1,{sx:0},.5,'soft').sfx(se,'slide',.5);
 rc2.to(rc,{s:.49},.16,'out').to(rc+.2,{s:.44},.4,'spring');n2a.to(rc,{s:1.14},.16,'out').to(rc+.2,{s:1},.4,'spring');same.to(rc,{sy:1.25},.14,'out').to(rc+.16,{sy:1},.4,'spring')}

// ================= 3: average pain the next day on the 0 to 10 scale the patients used =================
const P3=grp({order:13}),SY=v=>1286-54.5*v;
const mk3=(x,j)=>windowed(x,836,330,470,[night('n3'+x,x-60,x+400,x+165,1000,{a:'#3667b2',b:'#14264f'}),j]);
const j3a=K.jaw(S,{x:205,y:1090,s:.62,pulp:'orange',seed:6});j3a.parts.tooth.add(cavit());
const j3b=openJaw({x:875,y:1130,s:.62,seed:7}),half=d=>clipTo(d<0?G.rect(-200,-330,204,700):G.rect(4,-330,204,700),[K.tooth(S,{x:0,y:0,s:1,cut:false}),creamRoots(),free([-16,-330,16,120],c=>{inCrown(c);cut(c,G.rrect(d<0?-3:-9,-330,12,450,3),{color:'#e8cf9c',to:'#b98a4e',lift:0,free:1,th:0,rough:.8})},{shadow:0,lift:0})]);
const hA=half(-1),hB=half(1);j3b.add(sockN(),woundN(),hA,hB);
const w3a=mk3(40,j3a),w3b=mk3(710,j3b);
const scale3=free([430,690,650,1330],c=>{cut(c,G.rrect(446,704,188,608,26),{color:'#fbf5e6',to:'#d5dfee',lift:0,free:1,th:7,rough:.5,rim:1.6});cut(c,G.add(G.rrect(454,712,172,592,20),G.rrect(458,716,164,584,17)),{color:'gold',lift:0,th:0,rough:.1});for(let v=0;v<=10;v++){const y=SY(v)+0;line(c,[[508,y],[572,y]],v%5?4:7,'#1b2a52',.9);if(v%5===0)word(c,String(v),540,y+(v===10?46:-14),42,{color:'#16264d',w:800})}},{lift:20,res:1.4});
const mark3=(x,v,d,col,to)=>free([-90,-20,90,24],c=>cut(c,G.svg(`M${-d*78} -13 L${d*28} -13 L${d*52} 0 L${d*28} 13 L${-d*78} 13Z`),{color:col,to,lift:0,free:1,th:3,rough:.1,rim:1.3}),{x,y:SY(v),lift:10,res:1.6});
const m3a=mark3(452,1.7,1,'#f4ca5c','#cf9326'),m3b=mark3(628,2.7,-1,'#f0705c','#b8303a');
const v3a=S.text('1.7',{x:205,y:704,size:140,color:'yellow',lift:12}),v3b=S.text('2.7',{x:875,y:704,size:140,color:'enamel',lift:12}),l3a=label('Root canal',{x:205,y:796,size:42}),l3b=label('Surgical extraction',{x:868,y:796,size:38});
const gap3=free([-40,-46,40,46],c=>{for(const y of[-27.25,27.25])cut(c,G.rrect(-30,y-4,60,8,3),{color:'#24509f',to:'#16326e',lift:0,free:1,th:1,rough:0});cut(c,G.rrect(-4,-27,8,54,3),{color:'#24509f',to:'#16326e',lift:0,free:1,th:1,rough:0})},{x:540,y:SY(2.2),lift:6,res:2});
const g3=tag('1 point',540,SY(2.7)-62,44,'gold'),d3=tag('Day 1 average',540,662,36,'cream');
P3.add(night('n3',-120,1200,540,960),w3a,w3b,scale3,m3a,m3b,v3a,v3b,l3a,l3b,gap3,g3,d3);
{const t=B.b3.t0-.12,av=A('b3','averages')-.08,nx=A('b3','next')-.05,dy=A('b3','day')-.06,wd=A('b3','widest')-.05,one=A('b3','one')-.08,pn=A('b3','point')-.05;swap(P2b,P3,t);
 hA.to(av-.1,{x:-34,y:-104,rot:-9},.6,'back').sfx(av,'snip',.7);hB.to(av+.05,{x:38,y:-78,rot:10},.6,'back');
 m3a.from(av,{y:SY(0)},.7,'soft');m3b.from(av+.1,{y:SY(0)},.8,'soft').sfx(av+.1,'slide',.6);l3a.from(av+.1,{a:0,y:'+=30'},.3);l3b.from(av+.2,{a:0,y:'+=30'},.3);
 d3.from(nx,{s:.3,a:0},.34,'back').sfx(nx+.04,'pop',.6);v3a.from(dy,{s:.3,a:0},.34,'back').sfx(dy+.04,'thud',.5);v3b.from(dy+.24,{s:.3,a:0},.34,'back').sfx(dy+.28,'thud',.5);
 m3a.to(wd,{x:462},.16,'out').to(wd+.18,{x:452},.3,'back');m3b.to(wd,{x:618},.16,'out').to(wd+.18,{x:628},.3,'back');
 gap3.from(one,{s:0},.3,'back').sfx(one+.05,'tap',.8);g3.from(one+.05,{s:.3,a:0},.34,'back').to(pn+.2,{s:1.12},.14,'out').to(pn+.36,{s:1},.36,'spring')}

// ================= 4a: in the chair. Left a patient behind the rubber dam, right a patient with the forceps in =================
const P4=grp({order:14}),PX=[276,806],PY=1500,PS=1.34;
const pe=[K.person(S,{x:PX[0],y:PY,s:PS,skin:'brown',hair:'short',hairColor:'black',clothes:'#c9ac55',mood:'calm',pose:'rest'}),K.person(S,{x:PX[1],y:PY,s:PS,skin:'light',hair:'bun',hairColor:'brown',clothes:'#5b86c8',mood:'worried',pose:'rest'})];
// the dam on the face: frame, sheet, one clamped molar coming through
const faceDam=()=>free([-112,-96,112,104],c=>{cut(c,G.rrect(-92,-78,184,164,20),{color:'#5a97ea',to:'#24509f',lift:0,free:1,th:3,rough:.5,rim:1.2,paint:q=>{for(let i=0;i<14;i++){const a=i/14*TAU;groove(q,[[cos(a)*40,8+sin(a)*32],[cos(a)*120,8+sin(a)*110]],3,.22,'#0f2c66','#cfe2ff')}}});cut(c,'M-102 -86 L-86 -86 L-86 74 Q-86 84 -76 84 L76 84 Q86 84 86 74 L86 -86 L102 -86 L102 80 Q102 100 82 100 L-82 100 Q-102 100 -102 80Z',{color:'steel',lift:6,free:1,th:3,rough:.1,rim:1.4});
 for(const d of[-1,1])cut(c,G.rrect(d*42-17,-2,34,20,7),{color:'steel',lift:5,th:2,rough:.1});cut(c,G.rrect(-29,-22,58,56,17),{color:'#fffdf4',to:'#dccfae',lift:6,th:3,rough:.3,rim:1.4});hole(c,G.ellipse(0,6,13,11,30),{color:'#5a2d1c',to:'#2a120c',depth:4,rough:.2})},{lift:12,res:2});
const dam4=faceDam();dam4.o.x;pe[0].parts.head.add(dam4);dam4.set(-1e8,{x:0,y:-366,s:.74});
// forceps reaching into the open mouth, small, from the right
const fx4=grp({x:802,y:990,s:.46,sy:-1});const fT=K.tooth(S,{x:0,y:0,s:1,cut:false});fx4.add(forcepsB(),forcepsF());
const n4=[tag('Root canal',PX[0],1284,46,'gold'),tag('Extraction',PX[1],1284,46,'cream')];
P4.add(clipTo(G.rect(-120,400,654,1130),[night('n4a',-120,560,276,860,{a:'#3667b2',b:'#14264f'}),chair({x:PX[0],y:PY-90,s:1.04}),pe[0]]),clipTo(G.rect(546,400,700,1130),[night('n4b',520,1200,806,860,{a:'#2a5296',b:'#111d42'}),chair({x:PX[1],y:PY-90,s:1.04}),pe[1],fx4]),free([530,400,550,1530],c=>cut(c,G.rect(533,400,14,1130),{color:'gold',cyl:'x',lift:0,free:1,th:3,rough:.4,rim:1.4}),{lift:14}),...n4);
{const t=B.b4.t0-.12,ex=A('b4','extraction')-.1,hu=A('b4','hurt')-.05,mo=A('b4','more')-.05,ch=A('b4','chair')-.05;swap(P3,P4,t);
 n4[0].from(t+.4,{a:0,y:'+=60'},.34,'back');n4[1].from(ex-.05,{a:0,y:'+=60'},.34,'back').sfx(ex,'pop',.6);
 fx4.from(ex-.1,{x:1300,y:1080},.6,'soft').sfx(ex,'whoosh',.5);fx4.to(hu+.05,{rot:4},.2,'io').to(hu+.28,{rot:-4},.24,'io').to(hu+.55,{rot:3},.24,'io').to(hu+.8,{rot:0},.3,'io');
 pe[1].mood(hu,'pain');pe[1].nod(hu,-6,.2).nod(hu+.5,5,.3);pe[0].nod(ch,3,.4);n4[1].to(mo,{s:1.14},.14,'out').to(mo+.18,{s:1},.36,'spring')}

// ================= 4b: 92 of every 100 root canal patients =================
const P4b=grp({order:15}),SK=['#f1cda9','#dba877','#a9714a','#6e4730'],HC=['#26202a','#5b3a26','#cf9f52','#a4502a','#a9adb8'];
const mini=(c,x,y,on,i)=>{const r=rng(i*7+3),sk=SK[Math.floor(r()*4)],hc=HC[Math.floor(r()*5)],k=on?0:.62,f=v=>mix(v,'#1c2f60',k);cut(c,`M${x-22} ${y+31} C${x-23} ${y+12} ${x-13} ${y+5} ${x} ${y+5} C${x+13} ${y+5} ${x+23} ${y+12} ${x+22} ${y+31}Z`,{color:on?'#ffd35c':'#5f7db4',to:on?'#d08e1e':'#2b467f',lift:2,free:1,th:2,rough:.2});cut(c,G.rrect(x-10,y+12,20,19,3),{color:f('#e6f1ff'),to:f('#a9c6ea'),lift:1,th:0,rough:.1});cut(c,G.ellipse(x,y-9,13,15.5,26),{color:f(sk),to:f(dk(sk,.12)),lift:2,free:1,th:1.5,rough:.1});cut(c,`M${x-14.5} ${y-8} C${x-17} ${y-29} ${x+17} ${y-29} ${x+14.5} ${y-8} C${x+9} ${y-17} ${x-7} ${y-18} ${x-14.5} ${y-8}Z`,{color:f(hc),to:f(dk(hc,.3)),lift:1,free:1,th:1,rough:.1})};
const cx4=i=>74+(i%10)*56,cy4=i=>682+Math.floor(i/10)*66;
const base4=free([30,630,620,1330],c=>{for(let i=0;i<100;i++)mini(c,cx4(i),cy4(i),false,i)},{lift:6,res:1.5});
const rows4=[...Array(10)].map((_,r)=>free([30,cy4(r*10)-36,620,cy4(r*10)+36],c=>{for(let i=r*10;i<Math.min(92,r*10+10);i++)mini(c,cx4(i),cy4(i),true,i)},{lift:4,res:1.6,dir:'right',px:326,py:cy4(r*10)}));
const v4=S.text('92%',{x:836,y:716,size:168,color:'yellow',lift:14}),l4=S.text('hurt less\nthan expected',{x:836,y:846,size:54,color:'enamel',lift:7,lh:1.08});
const p4=K.person(S,{x:842,y:1490,s:.8,skin:'brown',hair:'short',hairColor:'black',clothes:'#c9ac55',mood:'worried',pose:'rest'});
P4b.add(night('n4c',-120,1200,700,980),base4,...rows4,v4,l4,chair({x:842,y:1450,s:.66}),p4);
{const t=A('b4','Most')-.2,rc=A('b4','root')-.05,pa=A('b4','patients')-.05,ex=A('b4','expected')-.08,wo=A('b4','worse')-.05;swap(P4,P4b,t);
 rows4.forEach((n,i)=>n.from(lerp(rc,ex,i/9),{wipe:0},.26,'lin'));S.sfx(rc,'tick',.6).sfx(pa,'tick',.6).sfx(ex-.1,'tick',.6);
 v4.from(ex-.02,{s:.3,a:0},.34,'back').sfx(ex+.02,'thud',.7);l4.from(ex+.22,{a:0,y:'+=36'},.32,'soft');p4.mood(wo,'calm');p4.nod(wo,7,.25).nod(wo+.4,0,.3)}

// ================= 5a: one molar socket. The clot is lost and bare bone is left =================
const P5=grp({order:16}),J5=openJaw({x:540,y:852,s:1.24,seed:11});
const bare=free([-200,-70,200,370],c=>{const ins=LMo(2,-20);cut(c,LMo(15,-16),{color:'#fbeccb',to:'#dcb679',lift:0,free:1,th:0,rough:.3,rim:1.1});c.save();c.beginPath();c.rect(-200,-70,400,102);c.clip();cut(c,LMo(15,-30),{color:'#f0a0a6',to:'#b84a5c',lift:0,th:0,rough:.5,rim:1.4});c.restore();hole(c,ins,{color:'#e9d6ac',to:'#a98452',depth:15,rough:.3,lip:'rgba(255,205,190,.5)',paint:q=>{const r=rng(5);for(let i=0;i<54;i++){const X=i%2?-108:117;oval(q,X+(r()-.5)*70,70+r()*250,2.6+r()*4,2+r()*3,r()*3,'#7d5426',.55)}for(const X of[-106,117])pool(q,X,330,80,'70,40,20',.6);pool(q,0,0,150,'255,248,224',.4)}})},{lift:0,shadow:0,res:1.6});
const clotA=free([-200,-90,200,360],c=>{const s=LMo(-1,-34);cut(c,s,{color:'#a01c29',to:'#4c0813',lift:0,free:1,th:0,rough:.6,rim:1.2,paint:q=>{const r=rng(8);for(let i=0;i<70;i++){const X=i%3?(i%2?-106:117):(r()-.5)*230,Y=i%3?40+r()*270:-24+r()*70;oval(q,X+(r()-.5)*56,Y,8+r()*20,5+r()*11,r()*3,i%4?'#c22a36':'#5c0b17',.38)}pool(q,-70,0,110,'255,120,110',.5);line(q,smooth([[-118,-12],[-50,-22],[40,-18],[112,-10]]),7,'#ffb0a6',.55)}})},{lift:4,res:1.6,dir:'down'});
const rim5=woundN();const hot5=S.glow({x:540,y:1090,r:430,color:'#ff3324',a:0});
J5.add(bare,clotA);
const cal5=K.calendar(S,{x:540,y:702,s:.38,label:'1',sub:'Day'});
const n5a=tag('Blood clot',236,1286,46,'cream'),n5b=tag('Bare bone',540,1286,48,'gold');
P5.add(clipTo(G.rect(-60,400,1240,1130),[night('n5',-120,1200,540,760,{a:'#3667b2',b:'#14264f'}),J5,hot5]),cal5,n5a,n5b);n5a.set(-1e8,{x:540});
{const t=B.b5.t0-.14,de=A('b5','delayed')-.05,ri=A('b5','risk')-.02,dr=A('b5','dry')-.1,so=A('b5','socket')-.05;swap(P4b,P5,t);
 n5a.from(t+.5,{s:.3,a:0},.32,'back').sfx(t+.55,'pop',.5);
 cal5.page(de,'2','Day',.34);cal5.page(ri+.12,'3','Day',.34);S.sfx(de,'flip',.7).sfx(ri+.14,'flip',.7);
 clotA.to(ri-.1,{s:.97},.3,'io').exit(dr,{y:34,s:.9,a:0},.5,'in').sfx(dr,'tear',.8);n5a.exit(dr,{a:0,y:'+=60'},.25);n5b.from(so-.1,{s:.3,a:0},.34,'back').sfx(so-.05,'thud',.7);hot5.to(so,{a:.8},.3,'out');pulse(hot5,so+.32,so+2.4,.4,.8)}

// ================= 5b: one hundred sockets. One is dry; four more may be =================
const P5b=grp({order:17});
const cell=(c,x,y,dry)=>{const k=.112,sk=G.tf(LMo(0,-34),{x,y:y-6,s:k});cut(c,G.rrect(x-23,y-27,46,56,7),{color:'#f3dfb4',to:'#cfa366',lift:2,free:1,th:2,rough:.3,rim:.7});cut(c,G.rrect(x-23,y-27,46,17,6),{color:'#ec98a4',to:'#c4596c',lift:1,th:0,rough:.3,rim:.6});hole(c,sk,dry?{color:'#fff6de',to:'#c9a469',depth:4,rough:0}:{color:'#a81f2d',to:'#5a0d18',depth:3,rough:0})};
const cx5=i=>84+(i%20)*48,cy5=i=>668+Math.floor(i/20)*66,HOT=27,MAY=[33,48,71,85];
const base5=free([40,630,1040,980],c=>{for(let i=0;i<100;i++)cell(c,cx5(i),cy5(i),i===HOT)},{lift:7,res:1.5});
const ring5=(i,solid)=>free([-36,-42,36,44],c=>{if(solid)cut(c,G.add(G.rrect(-32,-37,64,75,11),G.rrect(-24,-29,48,59,7)),{color:'#ff5a44',to:'#c01f2a',lift:0,free:1,th:3,rough:.1});else{c.setLineDash([9,7]);c.strokeStyle='#ff6a50';c.lineWidth=6;c.beginPath();c.roundRect(-27,-32,54,65,8);c.stroke()}},{x:cx5(i),y:cy5(i)+1,lift:solid?9:4,res:2});
const r5=ring5(HOT,true),m5=MAY.map(i=>ring5(i,false));
const v5=S.text('1% to 5%',{x:348,y:1108,size:142,color:'yellow',lift:14}),l5=S.text('of routine extractions',{x:348,y:1222,size:54,color:'enamel',lift:7});
const p5=K.person(S,{x:866,y:1490,s:.82,skin:'light',hair:'bun',hairColor:'brown',clothes:'#5b86c8',mood:'worried',pose:'rest'}),hot5bx=atHome(p5,'#274a8c'),hot5b=S.glow({x:926,y:1120,r:150,color:'#ff3324',a:0});
P5b.add(night('n5b',-120,1200,760,1060),base5,...m5,r5,v5,l5,p5,hot5b);
{const t=A('b5','uncommon')-.34,un=A('b5','uncommon')-.02,ro=A('b5','routine')-.05,pa=A('b5','pain')-.1,se=A('b5','severe')-.08;swap(P5,P5b,t);
 r5.from(un+.14,{s:2.4,a:0},.34,'in').sfx(un+.42,'tap',.8);m5.forEach((n,i)=>n.from(ro+i*.09,{s:.2,a:0},.28,'back').sfx(ro+i*.09,'tick',.5));
 v5.from(un+.2,{s:.4,a:0},.36,'back').sfx(un+.24,'thud',.6);l5.from(ro,{a:0,y:'+=36'},.32,'soft');
 p5.mood(pa,'pain');p5.pose(pa-.05,'cheek',.42,'back');hot5b.to(se,{a:.8},.2,'out');pulse(hot5b,se+.24,B.b6.t0+.5,.45,.8);p5.nod(se,8,.25).nod(se+.3,3,.3)}

// ================= 6: the phone call 24 hours later, and the visit with the most pain: the root canal filling =================
const P6=grp({order:18});
const p6=K.person(S,{x:262,y:1500,s:1.3,skin:'tan',hair:'short',hairColor:'grey',clothes:'#5b86c8',mood:'calm',pose:'cheek'});
const hs=free([-44,-140,44,146],c=>{cut(c,G.rrect(-32,-126,64,252,26),{color:'#33446c',to:'#0e1730',lift:0,free:1,th:6,rough:.1,rim:1.8});cut(c,G.rrect(-11,-134,14,20,5),{color:'#2a3a60',to:'#0e1730',lift:0,free:1,th:2,rough:.1});cut(c,G.rrect(-23,-112,46,30,8),{color:'#4d6293',to:'#1d2c55',lift:2,rough:.1});for(let i=0;i<4;i++)line(c,[[-14+i*9,-105],[-14+i*9,-89]],3,'#0a1022',.8);line(c,[[-23,96],[23,96]],3,'#8fb0e6',.5)},{lift:10,res:1.8,rot:0});
atHome(p6,'#2b4f93');const FO=p6.parts.armR.fore;hs.set(-1e8,{x:-42,y:176,rot:0,s:.8});FO.add(hs);FO.kids.splice(0,0,FO.kids.pop());
const j6=K.jaw(S,{x:812,y:1040,s:.84,neighbours:false,gap:1100,seed:14,pulp:'pdl'}),t6=j6.parts.tooth;
const gp6=S.paper(D.lowerMolarPulp,{color:'orange',to:'#c95d18',lift:0,thick:0,rim:0,plies:0,shadow:0,dir:'up'});t6.add(access(),gp6,chamber());gp6.set(-1e8,{wipe:0});
const cone6=K.gpCone(S,{x:117,y:292,s:.95,len:460,rot:-6});t6.add(cone6);
j6.add(damBack());j6.kids.splice(0,0,j6.kids.pop());j6.add(damLip(),clampArt());
const w6=windowed(584,646,456,660,[night('n6',540,1100,812,900),j6]);
const n6=tag('Most common',812,1250,48,'gold'),n6b=tag('24 hours later',262,1284,44,'cream');
P6.add(night('n6b',-120,1200,262,860,{a:'#3667b2',b:'#14264f'}),p6,w6,n6b,n6);
{const t=B.b6.t0-.12,ph=A('b6','phone')-.05,dis=A('b6','disagrees')-.05,nd=A('b6','next-day')-.05,pa=A('b6','pain')-.05,mc=A('b6','most')-.05,rc=A('b6','root')-.08,fi=A('b6','filling')-.05;swap(P5b,P6,t);
 hs.to(ph,{rot:5},.08).to(ph+.1,{rot:-5},.1).to(ph+.22,{rot:0},.12);S.sfx(ph,'tick',.8);p6.nod(ph+.2,9,.3).nod(dis+.2,4,.3);
 n6b.from(nd,{s:.3,a:0},.34,'back').sfx(nd+.04,'pop',.6);p6.mood(pa,'pain');
 w6.from(dis-.1,{x:620},.55,'soft').sfx(dis,'slide',.6);n6.from(mc,{s:.3,a:0},.34,'back').sfx(mc+.05,'pop',.7);
 cone6.from(mc+.1,{y:-300},.7,'soft');gp6.to(rc,{wipe:1},.95,'io').sfx(rc,'slide',.5);cone6.exit(fi+.1,{y:-260},.4)}

// ================= 7a: the trial that has not been found. Two groups, still empty =================
const P7=grp({order:19});
const box7=x=>S.dyn((c,t)=>{const p=E.out(clamp((t-B.b7.t0-.1)/.5));if(p<=0)return;c.save();c.setLineDash([26,18]);c.lineCap='round';for(const[d,k,w,a]of[[4,'#060d24',7,.5],[0,'#fff0c4',6,1]]){c.globalAlpha=a*p;c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.roundRect(x-234,812+d,468,318,34);c.stroke()}c.restore()},{});
const LOOK=[['light','long','brown','#5a8fd0'],['brown','short','black','#c9ac55'],['tan','bun','grey','#5b86c8'],['deep','curly','black','#c9ac55'],['light','short','grey','#5a8fd0'],['tan','long','black','#c9ac55']];
const X7=[122,278,434,646,802,958].map((x,i)=>x+(i<3?-3:3)*0),ppl=LOOK.map(([skin,hair,hairColor,clothes],i)=>K.person(S,{x:X7[i],y:1106,s:.38,skin,hair,hairColor,clothes}));
const seat7=S.dyn((c,t)=>{const p=clamp((t-A('b7','trial')-.1)/.35);if(p<=0)return;c.save();c.setLineDash([13,10]);c.lineCap='round';for(const x of X7){c.globalAlpha=.95*p;c.strokeStyle='#cfe0f5';c.lineWidth=4.4;c.beginPath();c.ellipse(x,924,34,41,0,0,7);c.stroke();c.beginPath();c.moveTo(x-60,1098);c.bezierCurveTo(x-66,1026,x-54,994,x-19,984);c.lineTo(x+19,984);c.bezierCurveTo(x+54,994,x+66,1026,x+60,1098);c.closePath();c.stroke()}c.restore()},{});
const n7=[tag('Root canal',278,734,50,'gold'),tag('Extraction',802,734,50,'cream')],z7=S.text('0',{x:262,y:1232,size:180,color:'yellow',lift:14}),zt=S.text('randomized trials found',{x:672,y:1236,size:56,color:'enamel',lift:7});
P7.add(night('n7',-120,1200,540,980,{a:'#3667b2',b:'#14264f'}),box7(278),box7(802),seat7,...ppl,...n7,z7,zt);
{const t=B.b7.t0-.12,ra=A('b7','randomized')-.05,tr=A('b7','trial')-.05,tu=A('b7','turned')-.05;swap(P6,P7,t);
 ppl.forEach((p,i)=>p.exit(tr-.1+i*.04,{y:1340,a:0},.34,'in'));S.sfx(tr,'whoosh',.6);z7.from(tr+.2,{s:2,a:0},.32,'in').sfx(tr+.48,'thud',.9);zt.from(tu-.1,{x:'+=60',a:0},.32,'soft')}

// ================= 7b: why the groups differ. The pulled tooth is broken down and cracked, the saved one is sound but for a small lesion =================
const P7b=grp({order:20}),S7=1.02,G7=540/S7,J7=K.jaw(S,{x:270,y:966,s:S7,gap:G7,seed:21,pulp:'pulp'}),tS=J7.parts.tooth,tP=J7.parts.teeth[2];J7.parts.teeth[0].set(-1e8,{a:0});
const cavity=()=>free([-130,-310,30,-180],c=>{hole(c,'M-90 -296 C-74 -282 -50 -282 -34 -294 C-38 -262 -44 -238 -62 -226 C-82 -238 -88 -264 -90 -296Z',{color:'#c98f4c',to:'#8a5222',depth:4,rough:.8});hole(c,'M-78 -292 C-68 -281 -56 -281 -46 -291 C-48 -266 -52 -250 -62 -241 C-74 -250 -76 -270 -78 -292Z',{color:'#5a2c12',to:'#241006',depth:7,rough:.8})},{lift:0,shadow:0,res:1.6});tS.add(cavity());
// the crown is gone: wipe the whole tooth down to just above the gum and put the broken stump on
const CUT=-70;for(const n of Object.values(tP.parts))for(const k of[].concat(n))if(k&&k.bake&&k.set){const m=k.bake();k.o.dir='up';k.set(-1e8,{wipe:clamp((m.y+m.h-CUT)/m.h)})}
const TS=G.svg(D.lowerMolar)[0],xAt=(y,v)=>{let r=0;TS.forEach((a,i)=>{const b=TS[(i+1)%TS.length];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1]){const x=lerp(a[0],b[0],(y-a[1])/(b[1]-a[1]));if(x*v>r*v)r=x}});return r},xl=xAt(CUT,-1),xr=xAt(CUT,1);
tP.add(free([-190,-240,190,10],c=>{const top=[[xl,-70],[xl-5,-126],[xl-2,-176],[xl+12,-206],[xl+24,-172],[xl+44,-158],[xl+58,-112],[-52,-86],[-26,-68],[0,-74],[22,-60],[44,-72],[66,-58],[88,-84],[xr-22,-92],[xr-10,-122],[xr+3,-104],[xr,-70]],s=[[...top,[xr-2,-40],[xl+2,-40]]];
 cut(c,s,{color:'#ecd2a0',to:'#c39353',lift:0,free:1,th:0,rough:1.6,rim:1.6});cut(c,[[[xl,-44],[xl-5,-126],[xl-2,-176],[xl+12,-206],[xl+19,-172],[xl+15,-110],[xl+12,-50]]],{color:'#fffdf6',to:'#dccfae',lift:3,free:1,th:1,rough:1,rim:1.4});cut(c,[[[xr-13,-50],[xr-14,-100],[xr-8,-122],[xr+3,-104],[xr,-44]]],{color:'#fffdf6',to:'#dccfae',lift:3,free:1,th:1,rough:1,rim:1.4});
 // soft brown caries over the whole broken face, open to the pulp chamber
 const f=[[xl+24,-172],[xl+44,-158],[xl+58,-112],[-52,-86],[-26,-68],[0,-74],[22,-60],[44,-72],[66,-58],[88,-84],[xr-22,-92]];cut(c,[[...f,[xr-26,-66],[78,-42],[40,-40],[-40,-42],[-70,-66],[xl+36,-110],[xl+20,-150]]],{color:'#7a431e',to:'#3a1a0a',lift:0,th:0,rough:2.2,rim:.8,paint:q=>{const r=rng(4);for(let i=0;i<40;i++)oval(q,(r()-.5)*230,-40-r()*110,4+r()*10,3+r()*6,r()*3,i%2?'#a8662e':'#2a1006',.5)}});c.globalCompositeOperation='destination-out';const g=c.createLinearGradient(0,-60,0,-42);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');c.fillStyle=g;c.fillRect(-200,-60,400,80);c.globalCompositeOperation='source-over'},{lift:0,shadow:0,res:1.6}));
const crack=free([-10,-80,150,330],c=>{const p=[[52,-62],[66,-22],[58,8],[82,44],[74,82],[100,122],[92,160],[114,204],[108,246],[120,300]];line(c,p.map(([x,y])=>[x+4,y+3]),4,'#ffe9c0',.6);line(c,p,6.5,'#1a0804');line(c,[[82,44],[102,60],[110,82]],3.4,'#1a0804');line(c,[[100,122],[82,142],[78,160]],3.4,'#1a0804')},{lift:0,shadow:0,dir:'down',res:1.6});tP.add(crack);crack.set(-1e8,{wipe:0});
const n7P=tag('Pulled',810,1290,46,'cream'),n7S=tag('Saved',270,1290,46,'gold');
P7b.add(clipTo(G.rect(-60,400,1240,1130),[night('n7b',-120,1200,540,820,{a:'#3667b2',b:'#14264f'}),J7]),n7P,n7S);
{const t=A('b7','and')-.12,pu=A('b7','pulled')-.05,di=A('b7','differ')-.1,sa=A('b7','saved')-.05,be=A('b7','begin')-.05;swap(P7,P7b,t);
 n7P.from(pu+.1,{s:.3,a:0},.34,'back').sfx(pu+.14,'pop',.6);crack.to(di-.1,{wipe:1},.5,'io').sfx(di-.06,'snip',.8);n7S.from(sa,{s:.3,a:0},.34,'back').sfx(sa+.04,'pop',.6);
 tS.to(be,{s:1.04},.16,'out').to(be+.18,{s:1},.3,'io');tP.to(be+.05,{rot:-2},.12,'sine').to(be+.18,{rot:2},.16,'sine').to(be+.36,{rot:0},.2,'sine')}

// ================= 8a: a worried patient and a tooth that can be kept. The forceps come, and go away again =================
const P8=grp({order:21});
const p8=K.person(S,{x:806,y:1500,s:1.3,skin:'deep',hair:'curly',hairColor:'black',clothes:'#c9ac55',mood:'worried',pose:'rest'});
const j8=K.jaw(S,{x:276,y:1006,s:.84,seed:21,pulp:'pulp'});j8.parts.tooth.add(cavity());
const fc8=grp({x:276,y:1040,s:.84,sx:-1});fc8.add(forcepsB(),forcepsF());fc8.kids=[...fc8.kids];
const w8=windowed(40,646,472,660,[night('n8',0,560,276,860),j8,fc8]),x8=badge(false,{x:276,y:1206,s:1.6});
P8.add(night('n8b',-120,1200,806,860,{a:'#3667b2',b:'#14264f'}),chair({x:806,y:1410,s:1.02}),p8,w8,x8);
{const t=B.b8.t0-.14,fe=A('b8','Fear')-.05,pa=A('b8','pain')-.05,po=A('b8','poor')-.05,pl=A('b8','pull')-.05,to=A('b8','tooth')-.05;swap(P7b,P8,t);
 p8.nod(fe+.1,-7,.25).nod(pa,6,.3);fc8.from(fe+.1,{x:-420,y:940},.8,'soft').sfx(fe+.2,'whoosh',.5);fc8.to(fe+.95,{rot:3},.2,'sine').to(fe+1.15,{rot:-2},.2,'sine');
 x8.from(po,{s:0,rot:-60},.36,'back').sfx(po+.05,'thud',.9);fc8.to(pl,{x:-520,y:900,rot:-8},.6,'in').sfx(pl+.05,'slide',.6);x8.exit(pl+.3,{s:0,a:0},.24);p8.mood(to,'calm')}

// ================= 8b: what does decide. Four real things to weigh at the chair =================
const P9=grp({order:22}),TX=[285,795],TY=[797,1143],TW=466,TH=310;
const tile=(i,kids)=>{const cx=TX[i%2],cy=TY[i>>1],x=cx-TW/2,y=cy-TH/2;const g=windowed(x,y,TW,TH,[night('n9'+i,x-60,x+TW+60,cx,cy,{a:'#3b6fbe',b:'#152a58'}),...kids.map(k=>k)]);return g};
const bar9=(i,t)=>{const cx=TX[i%2],cy=TY[i>>1];return free([-TW/2-2,-34,TW/2+2,36],c=>{cut(c,G.rrect(-TW/2+8,-31,TW-16,62,18),{color:'#fbe9b4',to:'#e2ac3c',lift:0,free:1,th:3,rough:.2,rim:1.3});word(c,t,0,16,46,{color:'#14213f',w:800,max:TW-40})},{x:cx,y:cy+TH/2-42,lift:9,res:1.6})};
// restorability: a prepared stump with sound walls, and the crown that will fit over it
const j9=K.jaw(S,{x:TX[0],y:868,s:.58,seed:17,pulp:'orange'}),t9=j9.parts.tooth;const CP=-96;for(const n of Object.values(t9.parts))for(const k of[].concat(n))if(k&&k.bake&&k.set){const m=k.bake();k.o.dir='up';k.set(-1e8,{wipe:clamp((m.y+m.h-CP)/m.h)})}
const prep=free([-170,-260,170,-60],c=>{cut(c,'M-134 -92 L-128 -112 L-112 -116 L-94 -232 C-60 -244 60 -244 92 -232 L112 -116 L130 -112 L136 -92Z',{color:'#f6e3b8',to:'#cfa468',lift:0,free:1,th:0,rough:.5,rim:1.6});cut(c,'M-56 -238 C-30 -244 30 -244 54 -238 L66 -130 C40 -120 -40 -120 -66 -130Z',{color:'#eef3fa',to:'#b4c2d6',lift:2,th:0,rough:.3})},{lift:0,shadow:0,res:1.6});
const crown9=free([-190,-340,190,-90],c=>{cut(c,'M-138 -100 C-158 -150 -164 -210 -150 -262 C-138 -304 -104 -312 -74 -300 C-46 -288 -30 -290 -4 -302 C24 -314 52 -290 78 -300 C112 -312 144 -300 154 -258 C166 -208 158 -150 140 -100 C90 -88 -90 -88 -138 -100Z',{color:'#fffef8',to:'#d3dbe8',lift:0,free:1,th:5,rough:.3,rim:2,paint:q=>{groove(q,smooth([[-74,-298],[-60,-262],[-66,-230]]),3,.25);groove(q,smooth([[-4,-300],[4,-256],[-4,-222]]),3,.25);groove(q,smooth([[78,-298],[66,-262],[72,-232]]),3,.25);pool(q,-90,-200,70,'255,255,255',.9)}})},{lift:14,res:1.6});t9.add(core(),prep,crown9);
// prognosis: two periapical films of the same tooth
const s9a=K.scan(S,{x:TX[1]-108,y:782,s:.40,rot:-3,lesion:true,filled:true}),s9b=K.scan(S,{x:TX[1]+108,y:782,s:.40,rot:3,lesion:true,filled:true,healed:true});
// cost: the written estimate, both ways
const est=free([-176,-128,176,140],c=>{cut(c,G.rrect(-166,-118,332,250,10),{color:'#ffffff',to:'#dce6f4',lift:0,free:1,th:4,rough:.4});cut(c,G.rect(-166,-118,332,60),{color:'#2c58a6',to:'#173268',lift:0,th:0,rough:.2});word(c,'Estimate',0,-74,42,{color:'#fff3cf',w:800});for(const[y,a]of[[-8,'Root canal'],[62,'Extraction']]){word(c,a,-150,y,36,{color:'#16264d',w:700,al:'left',max:190});word(c,'$',76,y,40,{color:'#16264d',w:800});line(c,[[92,y+4],[150,y+4]],4,'#5574a8')}},{x:TX[0],y:1112,rot:-2,s:.9,lift:16,res:1.7});
const pen=free([-14,-190,14,8],c=>{cut(c,'M0 4 L-10 -26 L10 -26Z',{color:'steel',lift:0,free:1,th:1,rough:.1});cut(c,G.rrect(-11,-180,22,156,8),{color:'gold',cyl:'x',lift:0,free:1,th:3,rough:.1})},{x:TX[0]+150,y:1168,rot:32,lift:12,res:1.7});
// patient preference: the patient talks, the resident listens
const p9a=K.person(S,{x:TX[1]-112,y:1290,s:.47,skin:'deep',hair:'curly',hairColor:'black',clothes:'#c9ac55',mood:'calm',pose:'rest'}),p9b=K.person(S,{x:TX[1]+118,y:1290,s:.47,role:'resident',skin:'light',hair:'cap',mood:'calm',pose:'rest'});
const T9=[tile(0,[j9]),tile(1,[s9a,s9b]),tile(2,[est,pen]),tile(3,[p9b,p9a])],N9=['Restorability','Prognosis','Cost','Patient preference'].map((s,i)=>bar9(i,s));
P9.add(night('n9',-120,1200,540,960));T9.forEach((g,i)=>{const w=grp({px:TX[i%2],py:TY[i>>1]});w.add(g,N9[i]);T9[i]=w;P9.add(w)});
{const t=A('b8','Decide')-.16,w=[A('b8','restorability')-.12,A('b8','prognosis')-.12,A('b8','cost')-.12,A('b8','patient')-.1];swap(P8,P9,t);
 T9.forEach((g,i)=>{g.set(-1e8,{s:.93,a:.34}).to(w[i],{s:1.04,a:1},.2,'out').to(w[i]+.2,{s:1},.3,'io').sfx(w[i]+.06,'pop',.7);N9[i].from(w[i]+.04,{y:'+=40',a:0},.3,'back')});
 crown9.from(w[0]+.25,{y:-190},.6,'soft').sfx(w[0]+.75,'tap',.6);s9a.to(w[1]+.1,{y:'-=14'},.18,'out').to(w[1]+.28,{y:'+=14'},.22,'io');s9b.to(w[1]+.35,{y:'-=14'},.18,'out').to(w[1]+.53,{y:'+=14'},.22,'io');pen.to(w[2]+.1,{x:'+=14',y:'-=4'},.2,'sine').to(w[2]+.32,{x:'-=10'},.2,'sine').to(w[2]+.55,{x:'+=8'},.2,'sine');
 p9a.pose(w[3]+.25,'clasp',.5);p9a.nod(w[3]+.4,7,.3).nod(w[3]+.9,0,.4);p9b.nod(w[3]+.6,6,.3).nod(w[3]+1,0,.4)}

S.coverAt=A('b1','more')+.05;S.coverCam={s:1,x:0,y:40};
};
