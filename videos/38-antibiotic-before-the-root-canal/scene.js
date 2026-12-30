// Real things only: a heart with a new valve, a new knee, the capsule, the tooth and the patients. Nothing stands in for anything else.
module.exports=(S,T)=>{
const {K,G,D,E,PAL,Node,mix,lerp,clamp,measure,font,rng,noise1,createCanvas,roughen,TEX}=T;
const LO=+(process.env.KIT_LO||1),PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,GET=Node.prototype.get;
const A=S.at.bind(S),B=S.B;
S.opts.frame=false;S.opts.backdrop=[2,5,4];S.opts.glowAt=[560,860];
S.world('house');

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
const blobs=(cs,x0,x1,base,up=true,st=5,fill=0)=>{const p=[];for(let x=x0;x<=x1;x+=st){let y=base;for(const[X,Y,R]of cs){const d=R*R-(x-X)**2;if(d>0||fill&&abs(x-X)<R*1.7){const k=d>0?Math.sqrt(d):-Math.min(R*.12,Math.sqrt(-d)*.2),v=up?Y-k:Y+k;y=up?Math.min(y,v):Math.max(y,v)}}p.push([x,y])}return p};
// branching vessels, drawn as little raised tubes
const vessel=(c,p,w,col,{hi='#ffd9c4',lift=3,tip=.35}={})=>{const q=p.length>2?smooth(p):p,n=q.length,L=[],R=[];q.forEach((a,i)=>{const u=q[Math.max(0,i-1)],z=q[Math.min(n-1,i+1)],d=Math.hypot(z[0]-u[0],z[1]-u[1])||1,h=w/2*lerp(1,tip,i/(n-1));L.push([a[0]-(z[1]-u[1])/d*h,a[1]+(z[0]-u[0])/d*h]);R.unshift([a[0]+(z[1]-u[1])/d*h,a[1]-(z[0]-u[0])/d*h])});const k=scale(c);c.save();c.globalCompositeOperation='source-atop';if(lift){c.shadowColor='rgba(16,3,12,.6)';c.shadowBlur=lift*1.6*k;c.shadowOffsetX=lift*.5*k;c.shadowOffsetY=lift*.8*k}path(c,[[...L,...R]]);c.fillStyle=C(col);c.fill();c.restore();if(w>2.2){c.save();c.globalCompositeOperation='source-atop';line(c,q.slice(0,Math.ceil(n*.86)).map(([x,y])=>[x-w*.17,y-w*.2]),Math.max(.7,w*.24),hi,.5);c.restore()}};
const branch=(c,x,y,a,len,w,n,r,col,o={})=>{const p=[[x,y]];let d=a;const N=6,bend=(r()-.5)*(o.curl??1.1);for(let i=0;i<N;i++){d+=bend/N+(r()-.5)*.28;x+=cos(d)*len/N;y+=sin(d)*len/N;p.push([x,y]);if(n>0&&i>1&&i<N-1&&r()<.4)branch(c,x,y,d+(r()>.5?1:-1)*(.5+r()*.6),len*(.4+r()*.25),w*.5,n-1,r,col,o)}vessel(c,p,w,col,{lift:w*.6,...o});if(n>0){branch(c,x,y,d-.35-r()*.3,len*(.55+r()*.2),w*.62,n-1,r,col,o);branch(c,x,y,d+.35+r()*.3,len*(.5+r()*.2),w*.55,n-1,r,col,o)}};
// heartbeat, 0..1, twice per beat like lub-dub
const BEAT=.98,pulse=t=>{const ph=((t*BEAT)%1+1)%1;return Math.exp(-(((ph-.14)/.055)**2))+.5*Math.exp(-(((ph-.36)/.06)**2))};
const beating=(n,amp=.03)=>{n.k.amp=[{t:-1e9,d:0,a:amp,b:amp,e:E.lin}];n.get=function(p,t){const v=GET.call(n,p,t);return p==='s'?v*(1+GET.call(n,'amp',t)*pulse(t)):v};return n};
const label=(t,o)=>S.text(t,{size:38,weight:700,color:'enamel',lift:5,lh:1.05,ls:-.012,...o});
// a small printed paper label pinned beside the thing it names
const plate=(t,{size=38,color='#f6e7c4',ink='night',...o}={})=>{const L=String(t).split('\n'),w=Math.max(...L.map(l=>measure(l,size,700)))+size*1.1,h=size*(.56+1.06*L.length);return free([-w/2,-h/2,w/2,h/2],c=>{const r=Math.min(size*.4,h*.24);cut(c,G.rrect(-w/2,-h/2,w,h,r),{color,to:mix(C(color),'#b98a4a',.35),lift:0,free:1,th:3,rough:.6,rim:1.1});cut(c,G.rrect(-w/2+6,-h/2+6,w-12,h-12,r*.7),{color:lt(color,.35),to:color,lift:2,rough:.4});L.forEach((l,i)=>word(c,l,0,-h/2+size*(1.02+i*1.06),size,{color:ink}))},{lift:12,...o})};
// clip everything between two orders to a moving outline: open() before it, close() after it
const clipGate=(order0,order1,shapeAt,t0,t1)=>{const on=t=>t>=t0&&t<t1;S.dyn((c,t,n)=>{const s=shapeAt(t);c.restore();c.save();c.setTransform(...n._scr);path(c,s);c.clip();c.save()},{order:order0,hud:true}).show(t0).hide(t1);S.dyn(c=>{c.restore();c.restore();c.save()},{order:order1,hud:true}).show(t0).hide(t1)};

// ================= the capsule, tick and cross, a round window, plain grounds =================
const paintCap=(c,L=['#d5483f','#8c1f27'],Q=['#e9f1fb','#a9bfdf'],beads=true)=>{cut(c,G.rrect(-60,-26,120,52,26),{color:Q[0],to:Q[1],lift:0,free:1,th:3.4,rough:.2});c.save();c.beginPath();c.rect(-70,-40,68,80);c.clip();cut(c,G.rrect(-60,-26,120,52,26),{color:L[0],to:L[1],lift:0,th:0,rough:.2});c.restore();cut(c,G.rect(-4,-28,8,56),{color:'#f6fbff',to:'#c9d7ea',lift:3,rough:.1});line(c,[[-44,-13],[-14,-13]],6,beads?'#ffd9cd':'#ffffff',.8);line(c,[[14,-13],[42,-13]],6,'#ffffff',.95);if(beads)for(let i=0;i<14;i++)dot(c,12+((i*37)%40),2+((i*23)%19),2.4,i%2?'#f2bf47':'#d9564c',.75)};
const capsule=(o={})=>free([-66,-32,66,32],c=>paintCap(c),{key:'capR',lift:12,res:3,rot:-14,...o});
const dummyCap=(o={})=>free([-66,-32,66,32],c=>paintCap(c,['#f6f1e4','#cdc4ae'],['#fffdf6','#dcd4c0'],false),{key:'capW',lift:12,res:3,rot:-14,...o});
const badge=(ok,o={})=>free([-52,-52,52,58],c=>{cut(c,G.ellipse(0,0,46,46,60),{color:'#fffaf0',to:'#dfe6f0',lift:0,free:1,rough:.4,th:5,rim:1.5});cut(c,G.ellipse(0,0,38,38,60),{color:ok?'#2f8f5b':'#c23b2e',to:ok?'#1d6a40':'#8f241c',lift:2,rough:.3});cut(c,G.tf(G.svg(D[ok?'check':'cross']),{s:.29}),{color:'#fffdf6',to:'#e8edf5',lift:3,rough:.2})},{key:'bdg'+ok,lift:14,res:2.4,...o});
// capsule with its verdict beside it: drop(t) brings the capsule, mark(t) the tick or cross
const verdict=(ok,o={})=>{const g=grp(o);g.cap=capsule({x:-70,y:0,s:1.45});g.bad=badge(ok,{x:88,y:0,s:1.05});g.add(g.cap,g.bad);g.drop=t=>{g.cap.from(t,{y:-190,a:0,rot:26},.42,'back');S.sfx(t+.1,'pop',.7);return g};g.mark=t=>{g.bad.from(t,{s:0,rot:-50},.36,'back');S.sfx(t+.05,ok?'tick':'thud',.8);return g};return g};
// a round window with a brass rim, clipped to its circle
const porthole=(R0,kids,o={})=>{const g=grp(o),on=S.dyn(c=>{const m=c.getTransform();c.restore();c.save();c.setTransform(m);c.beginPath();c.arc(0,0,R0,0,7);c.clip();c.save()}),end=S.dyn(c=>{c.restore();c.restore();c.save()}),rim=free([-R0-28,-R0-28,R0+28,R0+34],c=>{cut(c,G.add(G.ellipse(0,0,R0+20,R0+20,110),G.ellipse(0,0,R0-4,R0-4,110)),{color:'gold',lift:0,free:1,th:6,rough:.2,rim:1.7});cut(c,G.add(G.ellipse(0,0,R0+13,R0+13,110),G.ellipse(0,0,R0+7,R0+7,110)),{color:'#8a5614',lift:0,th:0,rough:0,rim:.4});c.save();c.globalAlpha=.34;c.strokeStyle='#ffffff';c.lineWidth=R0*.045;c.lineCap='round';c.beginPath();c.arc(0,0,R0*.90,PI*1.08,PI*1.40);c.stroke();c.restore()},{lift:24,res:1.6});g.add(on,...kids,end,rim);return g};
// blue ground: wide rings of cut paper, darker to the edge
const blueGround=(c,x0,x1,cx,cy,{a='#2a5296',b='#111d42'}={})=>{const g=c.createLinearGradient(0,430,0,1500);g.addColorStop(0,b);g.addColorStop(.55,mix(a,b,.35));g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x0,410,x1-x0,1120);for(let i=0;i<6;i++){const R=980-i*140;cut(c,G.ellipse(cx,cy,R*.86,R,90),{color:mix(b,a,(i+1)/6),to:mix(dk(b,.3),dk(a,.3),(i+1)/6),lift:11,free:1,rough:1.5,th:3,rim:1,hi:.35})}};
const strip38=(x,w=12)=>c=>cut(c,G.rect(x-w/2,400,w,1140),{color:'#fff6e0',to:'#dcc79a',lift:0,free:1,th:4,rough:.5,rim:1.3});
// bacteria: short chains of cocci
const germArt=(n,sd)=>{const g=[],r=rng(sd);let a=-.4+r()*.5,x=0,y=0;for(let i=0;i<n;i++){g.push([x,y]);a+=(r()-.5)*1.1;x+=cos(a)*23;y+=sin(a)*23}const mx=g.reduce((s,q)=>s+q[0],0)/n,my=g.reduce((s,q)=>s+q[1],0)/n;return g.map(([X,Y])=>[X-mx,Y-my])};
const paintGerm=(c,g,R=15,col=['#ffd98a','#e0732c','#7d2a10'])=>{g.forEach(([x,y],i)=>{cut(c,G.ellipse(x,y,R,R,30),{color:col[0],to:col[1],rad:[x-R*.35,y-R*.45,R*1.6],lift:i?3.5:0,free:i?0:1,th:2.6,rough:.5,edge:col[2],rim:.8});oval(c,x-R*.34,y-R*.42,R*.3,R*.2,-.6,'#fff6dc',.6);c.save();c.globalAlpha=.35;c.strokeStyle=col[2];c.lineWidth=1.3;c.beginPath();c.arc(x+R*.1,y+R*.12,R*.62,.2,1.9);c.stroke();c.restore()})};
const germ=(n,sd,R=15,key='g')=>{const g=germArt(n,sd),b=G.bbox([g]),q=free([b.x-R-3,b.y-R-3,b.x+b.w+R+3,b.y+b.h+R+3],c=>paintGerm(c,g,R),{key:key+n+'_'+sd+'_'+R,res:2,lift:8});return q};
// ================= valves =================
// three leaflets seen from above, local radius 100; m 0 closed .. 1 open
const paintLeaves=(c,m,{R=80,rot=-90,col='#f6e3bd',to='#c79a62',vein='#9c6a3a',thick=1,bent=-1}={})=>{for(let k=0;k<3;k++){const a0=(rot+k*120)*PI/180,a1=a0+TAU/3,P0=[R*cos(a0),R*sin(a0)],P1=[R*cos(a1),R*sin(a1)],arc=[],edge=[],mm=k===bent?.55:m;for(let i=0;i<=22;i++){const a=lerp(a0,a1,i/22);arc.push([(R+5)*cos(a),(R+5)*sin(a)])}
  for(let i=0;i<=26;i++){const t=i/26,q=t<.5?1-t*2:t*2-1,an=t<.5?a0:a1,of=7*sin(q*TAU)*(1-q*.4),cl=[R*q*cos(an)-of*sin(an),R*q*sin(an)+of*cos(an)],a=lerp(a0,a1,t),r=R*(.99-.17*sin(t*PI)),op=[r*cos(a),r*sin(a)],x=lerp(cl[0],op[0],mm),y=lerp(cl[1],op[1],mm);edge.push([x,y])}
  if(k===bent)for(const q of edge){const d=Math.hypot(q[0]-P1[0],q[1]-P1[1]);if(d<90){q[0]+=10*sin(d/90*PI);q[1]+=14*sin(d/90*PI)}}
  cut(c,[[...arc,...edge.slice().reverse()]],{color:col,to,lift:6,th:2*thick,rough:.5,rim:1,seed:k+3,paint:q=>{for(let j=1;j<9;j++){const a=lerp(a0,a1,j/9),e=edge[Math.round(j/9*26)],s=[R*cos(a),R*sin(a)],mid=[lerp(s[0],e[0],.5)+4*sin(j),lerp(s[1],e[1],.5)-4*cos(j)];line(q,[s,mid,e],1.5,vein,.26)}for(const f of[.72,.88]){line(q,edge.map((e,i)=>{const a=lerp(a0,a1,i/26);return[lerp(R*cos(a),e[0],f),lerp(R*sin(a),e[1],f)]}),1.6,'#fff7e2',.5)}pool(q,R*.9*cos((a0+a1)/2),R*.9*sin((a0+a1)/2),R*.7,'92,44,20',.34)}});
  line(c,edge,3.4,'#fffaf0',.75)}};
// sewing ring of a new tissue valve: cloth, stitches, three posts
const paintRing=(c,{R=100,r=78,stitch='#3f73c4'}={})=>{cut(c,G.add(G.ellipse(0,0,R,R,80),G.ellipse(0,0,r,r,70)),{color:'#fffaf0',to:'#cbbb99',lift:8,free:1,th:4,rough:.5,rim:1.2});cut(c,G.add(G.ellipse(0,0,R-5,R-5,80),G.ellipse(0,0,R-15,R-15,70)),{color:'#ffffff',to:'#e9dec6',lift:2.5,rough:.4});
 for(let i=0;i<72;i++){const a=i/72*TAU;line(c,[[(r+3)*cos(a),(r+3)*sin(a)],[(R-2)*cos(a+.05),(R-2)*sin(a+.05)]],1,'#8d7a55',.28)}
 for(let i=0;i<24;i++){const a=(i+.5)/24*TAU,p=[(r+4)*cos(a),(r+4)*sin(a)],q=[(R-4)*cos(a+.07),(R-4)*sin(a+.07)];line(c,[[p[0]+1.4,p[1]+2],[q[0]+1.4,q[1]+2]],4.4,'#1b2c55',.35);line(c,[p,q],3.8,stitch);line(c,[[p[0]-.8,p[1]-1],[q[0]-.8,q[1]-1]],1.2,'#d8e6ff',.7)}
 for(let k=0;k<3;k++){const a=(-90+k*120)*PI/180,x=(r+2)*cos(a),y=(r+2)*sin(a);cut(c,G.ellipse(x,y,12,12,24),{color:'#f5f8fc',to:'#93a6c0',lift:5,th:2.4,rough:.2});cut(c,G.ellipse(x,y,6.5,6.5,18),{color:'#ffffff',to:'#c3d0e2',lift:1.5,rough:0});dot(c,x-1.6,y-2,1.8,'#ffffff')}};

// ================= the heart seen from the front: 480 wide, apex to the viewer's right =================
const HL=G.svg('M-150 -112 C-206 -50 -214 40 -178 120 C-140 200 -40 262 40 288 C70 298 100 304 124 298')[0],HR=G.svg('M142 -138 C214 -106 246 -30 238 62 C230 150 190 226 150 272 C142 284 134 292 124 298')[0];
const at1=(p,t)=>{const f=clamp(t)*(p.length-1),i=Math.min(p.length-2,Math.floor(f)),u=f-i;return[lerp(p[i][0],p[i+1][0],u),lerp(p[i][1],p[i+1][1],u)]};
const lon=(u,t)=>{const a=at1(HL,t),b=at1(HR,t);return[lerp(a[0],b[0],u),lerp(a[1],b[1],u)-26*sin(u*PI)*(1-t)*(1-t)]};
const lonLine=(u,n=26,t0=0,t1=1)=>[...Array(n+1)].map((_,i)=>lon(u,lerp(t0,t1,i/n)));
const BODY=[[...lonLine(0,40),...[...Array(16)].map((_,i)=>lon(1,1-i/40)),...lonLine(1,40).reverse().slice(16),...[...Array(19)].map((_,i)=>lon(1-(i+1)/20,0))]];
const openEnd=(c,x,y,rx,ry,rot,col)=>{const s=G.tf(G.ellipse(0,0,rx,ry,32),{x,y,rot}),q=G.tf(G.ellipse(0,0,rx*.7,ry*.66,28),{x,y,rot});cut(c,s,{color:lt(col,.42),to:lt(col,.12),lift:2,rough:.4});hole(c,q,{color:'#3a0a12',to:'#14040a',depth:4,rough:.2})};
const vesselTube=(c,p,w,col,o={})=>{const s=tube(p,w),q=smooth(p),W=typeof w==='number'?()=>w:Array.isArray(w)?t=>lerp(w[0],w[1],t):w,n=q.length;cut(c,s,{color:col,to:dk(col,.34),lift:o.lift??9,free:o.free,th:4,rough:.8,rim:1.1});c.save();path(c,s);c.clip();for(const[f,a,k,cc]of[[-.30,.42,.20,'#ffe2d2'],[-.16,.16,.16,'#ffd0bd'],[.34,.30,.30,'#22040c']]){const z=q.map((v,i)=>{const u=q[Math.max(0,i-1)],r=q[Math.min(n-1,i+1)],d=Math.hypot(r[0]-u[0],r[1]-u[1])||1,h=W(i/(n-1))*f;return[v[0]+(r[1]-u[1])/d*h*-1*(o.flip||1),v[1]+(r[0]-u[0])/d*h*(o.flip||1)]});line(c,z,W(.5)*k,cc,a)}for(let i=4;i<n-2;i+=4){const v=q[i],u=q[i-1],r=q[i+1],d=Math.hypot(r[0]-u[0],r[1]-u[1])||1,h=W(i/(n-1))*.5,nx=-(r[1]-u[1])/d,ny=(r[0]-u[0])/d;groove(c,[[v[0]+nx*h,v[1]+ny*h],[v[0]+(r[0]-u[0])/d*4,v[1]+(r[1]-u[1])/d*4],[v[0]-nx*h,v[1]-ny*h]],1.1,.2)}c.restore()};
const fatPad=(c,p,w,seed=2)=>{const q=smooth(p),n=q.length,r=noise1(seed),r2=noise1(seed+9),mk=k=>{const L=[],R=[];q.forEach(([x,y],i)=>{const t=i/(n-1),u=q[Math.max(0,i-1)],z=q[Math.min(n-1,i+1)],d=Math.hypot(z[0]-u[0],z[1]-u[1])||1,h=w*k*(1-.7*t)*.5,a=h*(1+.5*r(i/2.6))+1.5,b=h*(1+.5*r2(i/2.9))+1.5;L.push([x-(z[1]-u[1])/d*a,y+(z[0]-u[0])/d*a]);R.unshift([x+(z[1]-u[1])/d*b,y-(z[0]-u[0])/d*b])});return[[...L,...R]]};cut(c,mk(1),{color:'#f7cf8d',to:'#c98d4a',lift:4,th:1.6,rough:.4,rim:.9});cut(c,mk(.62),{color:'#ffe9bd',to:'#eeb970',lift:1.6,rough:.3,rim:.7})};

// kind: 'plain' | 'transplant' (stitch line under the great vessels)
const paintHeart=(c,kind='plain',LADu=.60)=>{const art='#d5493f',ven='#3f6fbe';
 // behind: caval veins, lung veins, arch and its three branches
 vesselTube(c,[[206,-118],[262,-134],[300,-160]],[44,40],'#b9423f',{free:1,lift:0});openEnd(c,301,-161,12,20,-30,'#b9423f');
 vesselTube(c,[[210,-84],[272,-80],[306,-92]],[40,36],'#a83a3a',{free:1,lift:0});openEnd(c,307,-92,11,18,-16,'#a83a3a');
 vesselTube(c,[[-160,-322],[-166,-250],[-158,-120]],[62,72],mix(ven,'navy',.18),{free:1,lift:0});openEnd(c,-160,-322,31,12,-4,ven);
 vesselTube(c,[[-150,100],[-168,170],[-170,214]],[70,62],mix(ven,'navy',.3),{free:1,lift:0});openEnd(c,-170,214,31,11,2,ven);
 for(const[p,w,e]of[[[[-26,-300],[-40,-346],[-50,-386]],33,[-50,-386,16,7,14]],[[[34,-318],[36,-360],[42,-396]],29,[42,-396,14,6,-8]],[[[92,-304],[112,-344],[132,-376]],30,[132,-376,15,7,-28]]]){vesselTube(c,p,w,art,{free:1,lift:0});openEnd(c,...e,art)}
 vesselTube(c,[[-38,-96],[-62,-180],[-52,-262],[14,-312],[98,-300],[150,-244],[160,-178]],t=>lerp(92,72,t),art,{free:1,lift:9});
 // right atrium with its frilled ear
 cut(c,'M-118 -190 C-182 -200 -238 -132 -240 -44 C-240 40 -210 118 -160 140 C-122 130 -96 70 -92 -20 C-92 -90 -100 -150 -118 -190Z',{color:'#b43a3a',to:'#72202b',lift:8,free:1,th:5,rough:1,paint:q=>{for(let i=0;i<11;i++){const x=-236+i*13;groove(q,smooth([[x+44,-196],[x+4,-90],[x+6,20],[x+44,142]]),1.6,.26)}pool(q,-190,-90,130,'255,176,140',.34)}});
 // muscle: overlapping strips that run from base to apex
 cut(c,BODY,{color:'#a32c33',to:'#5f1420',lift:12,free:1,th:6,rough:.8});
 const n=15;for(let i=n-1;i>=0;i--){const u0=i/n,u1=(i+1.18)/n,L=lonLine(u0,34),R=lonLine(Math.min(1,u1),34).reverse(),lm=1-abs(u0-.34)*1.35,col=mix('#9d2a34','#e8675a',clamp(lm)),fr=noise1(i+3);const sL=L.map(([x,y],k)=>[x+fr(k/3)*5*sin(k/34*PI),y]);cut(c,[[...sL,...R]],{color:col,to:mix(col,'#4a0d1b',.52),lift:5,th:1.6,rough:1,rim:.85,seed:i+5,paint:q=>{for(let j=1;j<7;j++){const p=lonLine(lerp(u0,u1,j/7)+.004*sin(j*3+i),20);line(q,p,1.5,j%2?'#3b0914':'#ffc3a8',j%2?.26:.2)}}})}
 c.save();c.globalCompositeOperation='source-atop';path(c,BODY);c.clip();pool(c,-70,-20,190,'255,190,150',.34);pool(c,190,200,220,'40,4,20',.44);pool(c,-190,170,170,'40,4,20',.40);c.restore();
 // auricle of the left atrium
 cut(c,G.smooth([[118,-142],[132,-176],[160,-190],[178,-176],[202,-188],[222,-166],[214,-146],[240,-128],[232,-102],[206,-104],[196,-84],[170,-98],[148,-92],[128,-110]]),{color:'#c4483f',to:'#7c222b',lift:8,th:3,rough:.6,paint:q=>{for(let i=0;i<7;i++)groove(q,[[126+i*8,-124-i*4],[160+i*9,-150+i*7],[182+i*8,-150+i*12]],1.4,.26)}});
 // lung artery in front, in blue
 vesselTube(c,[[18,-92],[46,-172],[104,-232],[196,-250]],t=>lerp(96,60,t),ven,{lift:11,free:1});openEnd(c,198,-250,13,30,2,ven);
 cut(c,G.smooth([[-150,-134],[-126,-176],[-94,-190],[-62,-178],[-46,-150],[-62,-134],[-54,-112],[-82,-104],[-96,-86],[-122,-96],[-142,-108]]),{color:'#c4453f',to:'#7a212b',lift:9,th:3,rough:.6,paint:q=>{for(let i=0;i<7;i++)groove(q,[[-146+i*10,-128-i*5],[-110+i*7,-140+i*3],[-92+i*6,-108+i*4]],1.4,.26)}});
 // fat in the grooves, coronary arteries and veins
 const LAD=lonLine(LADu,30,.02,.94),RCA=[[-58,-120],[-104,-84],[-138,-14],[-146,60],[-126,128],[-70,186]],CX=[[96,-128],[150,-112],[204,-66],[230,-6]];
 fatPad(c,RCA,34,4);fatPad(c,LAD.filter((_,i)=>i%4===0),36,9);fatPad(c,CX,24,14);
 const vn=(p,w)=>vessel(c,p,w,'#4a76c4',{hi:'#cfe0ff',lift:2}),ar=(p,w)=>vessel(c,p,w,'#c3202f',{hi:'#ffc7b8',lift:3.4});
 vn(LAD.filter((_,i)=>i%5===0).map(([x,y])=>[x+13,y+2]),8);vn(RCA.map(([x,y])=>[x+11,y+5]),6.5);
 const run=(u0,t0,u1,t1,w,bow=.02)=>{const p=[...Array(7)].map((_,i)=>{const s=i/6,q=lon(lerp(u0,u1,s)+bow*sin(s*PI),lerp(t0,t1,s*.7+s*s*.3));return q});vessel(c,p,w,'#b81c2b',{lift:w*.55,tip:.42});return p};
 const U=LADu,R1=1-U;run(U,.10,U+R1*.74,.42,9.5,.05);run(U+R1*.40,.255,U+R1*.52,.52,5.5,-.02);if(kind==='bare'){run(U,.31,U+R1*.66,.62,8.5,.05);run(U,.52,U+R1*.52,.78,7,.04);
  run(U,.22,U-U*.32,.40,7,-.03);run(U,.42,U-U*.28,.60,6.4,-.03);
  run(.115,.44,.15+U*.36,.60,7.5,.03);run(.15,.62,.17+U*.34,.76,6.6,.03);}
 {const p=at1(smooth(CX),.60);vessel(c,smooth([p,[p[0]+13,p[1]+48],[p[0]+10,p[1]+104],[p[0]-8,p[1]+152]]),8,'#b81c2b',{lift:4,tip:.42})}
 ar(LAD.filter((_,i)=>i%5===0),11);ar(RCA,10);ar(CX,8.5);
 if(kind==='transplant'){}
};
const HBOX=[-262,-412,330,316];
// window cut through the wall in steps, dark inside
const paintWindow=(c,R=112,x=0,y=0)=>{const cols=[['#f08d7c','#b7453f'],['#d65f55','#93303a'],['#b23d42','#6c1c2a']];for(let i=0;i<3;i++){const k=R+22-i*9,s=G.blob(x,y,k,k*.98,{seed:6+i,amp:.025});cut(c,G.add(s,G.blob(x,y,k-11,(k-11)*.98,{seed:7+i,amp:.025})),{color:cols[i][0],to:cols[i][1],lift:i?0:6,free:1,th:i?0:3,rough:.8,rim:1.1,sh:.6});hole(c,G.blob(x,y,k-9,(k-9)*.98,{seed:7+i,amp:.025}),{color:i<2?cols[i+1][0]:'#4a0f1a',to:i<2?cols[i+1][1]:'#1b050c',depth:10,rough:.6})}
};
const heart=(o={},{win=true,kind='plain',amp=.03,res=1.35}={})=>{const g=grp(o),b=beating(grp({}),amp),h={g,b};g.add(b);h.body=free(HBOX,c=>paintHeart(c,kind),{key:'heart'+kind+res,res,lift:14});b.add(h.body);
 if(win){h.win=grp({x:6,y:62});b.add(h.win);h.win.add(free([-156,-156,156,156],c=>paintWindow(c),{key:'hwin',res:1.6,lift:3}));
  h.valve=grp({});h.win.add(h.valve);h.leaf=pfree([-96,-96,96,96],(c,m)=>{c.save();path(c,G.ellipse(0,0,88));c.fillStyle='#3a0a14';c.fill();pool(c,0,8,80,'214,54,58',.75*m+.1,'source-atop');c.restore();paintLeaves(c,m)},{steps:9,key:'leafA',res:2.2,lift:3});h.leaf.get=function(p,t){return p==='m'?clamp(pulse(t+.05)*1.05):GET.call(h.leaf,p,t)};
  h.ring=free([-112,-112,112,112],c=>paintRing(c),{key:'ringA',res:2.2,lift:9});h.valve.add(h.leaf,h.ring)}
 return h};

// ================= the new knee, side view: kneecap to the left, thigh to the right =================
const paintKnee=c=>{const skin=['#26396a','#131d3b'],fib=(q,p0,p1,n,col,a)=>{for(let i=0;i<n;i++){const u=i/(n-1);line(q,smooth(p0.map((v,k)=>[lerp(v[0],p1[k][0],u),lerp(v[1],p1[k][1],u)])),1.6,col,a)}};
 // skin, fat and the muscle sheets beneath it
 const leg='M620 -176 C440 -196 220 -204 60 -190 C-40 -184 -138 -150 -166 -74 C-182 -26 -166 26 -150 66 C-136 110 -126 160 -122 230 C-118 310 -116 390 -110 760 L104 760 C120 560 150 380 154 288 C156 224 142 186 134 160 C200 150 420 152 620 160Z';
 cut(c,leg,{color:skin[0],to:skin[1],lift:0,free:1,th:7,rough:1.2,rim:1.4});
 for(const[d,a,b]of[[12,'#4a659f','#26396a'],[24,'#1f3160','#121b37']])cut(c,G.offset(G.svg(leg),-d),{color:a,to:b,lift:5,th:2,rough:1,rim:.9});
 // thigh and calf muscles as strips
 const strip=(top,bot,n,c0,c1)=>{for(let i=n-1;i>=0;i--){const u=i/n,v=(i+1.25)/n,L=smooth(top.map((p,k)=>[lerp(p[0],bot[k][0],u),lerp(p[1],bot[k][1],u)])),R=smooth(top.map((p,k)=>[lerp(p[0],bot[k][0],v),lerp(p[1],bot[k][1],v)]));cut(c,[[...L,...R.reverse()]],{color:mix(c0,c1,u),to:mix(c0,'#2a0a18',.55),lift:4,th:1.4,rough:.8,rim:.8,paint:q=>{for(let j=1;j<5;j++)line(q,smooth(top.map((p,k)=>[lerp(p[0],bot[k][0],lerp(u,v,j/5)),lerp(p[1],bot[k][1],lerp(u,v,j/5))])),1.3,j%2?'#30060f':'#ffc9b4',.24)}})}};
 strip([[620,-146],[420,-166],[220,-160],[96,-138],[10,-122]],[[620,-74],[420,-78],[240,-80],[110,-92],[10,-112]],5,'#b84a4c','#8a2c38');
 strip([[620,30],[420,34],[250,44],[150,84],[96,128]],[[620,132],[420,128],[250,126],[160,132],[100,140]],5,'#a8414a','#7a2432');
 strip([[96,150],[128,220],[122,330],[84,520],[70,760]],[[40,160],[44,260],[42,380],[40,540],[36,760]],4,'#a8414a','#7a2432');
 // bone: the shell is cut open to show the lattice and the marrow
 const bone=(s,inner,keep,sd)=>{cut(c,s,{color:'#fbeccb',to:'#c99f62',lift:9,th:4,rough:.9,rim:1.3});cut(c,G.offset(SH(s),-7),{color:'#efd6a4',to:'#c0935a',lift:2,rough:.6});c.save();path(c,G.offset(SH(s),-15));c.clip();lattice(c,G.bbox(SH(s)),sd,keep);c.restore();if(inner){hole(c,inner,{color:'#d9a45c',to:'#8f5a2c',depth:7,rough:1.2,paint:(q,b)=>{const r=rng(sd);for(let i=0;i<70;i++)oval(q,b.x+r()*b.w,b.y+r()*b.h,3+r()*8,2+r()*5,r()*3,r()>.5?'#f4c684':'#7a4720',.35)}})}};
 bone('M22 250 L36 206 C48 176 82 172 90 196 C92 236 78 300 74 420 L66 760 L36 760 C36 560 34 330 22 250Z',null,null,31);
 bone('M620 -84 C430 -78 240 -84 110 -104 C62 -120 6 -124 -34 -110 C-86 -90 -98 -36 -80 6 C-62 48 -14 66 30 56 C64 48 80 24 92 -2 C200 -12 420 -8 620 -6Z','M620 -62 C470 -58 330 -60 236 -66 C216 -56 216 -38 236 -28 C340 -26 470 -26 620 -26Z',null,12);
 bone('M-92 118 L98 118 C100 158 64 190 54 240 C46 330 42 460 40 760 L-46 760 C-50 480 -54 340 -62 250 C-68 200 -96 160 -92 118Z','M-26 330 C-14 312 8 312 18 330 L14 760 L-26 760Z',null,17);
 // tray, keel and insert
 cut(c,'M-20 116 L22 116 L14 232 C11 250 -9 250 -12 232Z',{color:'steel',cyl:'x',lift:7,th:3,rough:.3});for(const s of[-1,1])cut(c,`M${s*14} 126 L${s*62} 126 L${s*12} 196Z`,{color:'#c2cede',to:'#7f93b0',lift:4,rough:.3});
 cut(c,'M-94 74 C-58 92 44 94 100 68 L102 104 L-96 104Z',{color:'#ffffff',to:'#d3dbe6',lift:6,th:3,rough:.4,paint:q=>{groove(q,smooth([[-86,90],[0,99],[94,86]]),1.6,.24)}});
 cut(c,G.rrect(-104,102,214,23,7),{color:'steel',cyl:'y',lift:9,th:4,rough:.2});for(let i=0;i<8;i++)dot(c,-82+i*24,114,2.6,'#5f7391',.7);
 // femoral shell: a polished J that wraps the end of the bone
 const Jo=G.svg('M30 -148 L64 -146 C66 -132 40 -128 14 -128 C-62 -128 -116 -92 -116 -24 C-116 44 -60 86 6 86 C62 86 104 58 112 14 L88 6 C78 36 50 58 8 58 C-44 58 -88 28 -88 -24 C-88 -70 -50 -102 12 -102 L30 -102Z');
 cut(c,Jo,{color:'#ffffff',to:'#7e92b0',lift:11,th:5,rough:.3,rim:1.6,edge:'#4c5f7e',paint:q=>{const g=q.createLinearGradient(-120,-120,110,90);for(const[o,v]of[[0,'#8fa3c0'],[.12,'#ffffff'],[.26,'#b9c7da'],[.40,'#7f93b1'],[.52,'#f6faff'],[.60,'#ffffff'],[.74,'#93a7c3'],[.88,'#5f7494'],[1,'#c4d1e2']])g.addColorStop(o,v);q.fillStyle=g;q.fillRect(-140,-170,280,280);const p=[];for(let a=60;a<=250;a+=6)p.push([-2+100*cos(a*PI/180),-22+98*sin(a*PI/180)]);line(q,p,5,'#ffffff',.85);line(q,p.map(([x,y])=>[x*.9,y*.9-2]),2.4,'#2e4164',.35)}});
 cut(c,G.rrect(-18,-66,26,74,8),{color:'steel',cyl:'x',lift:4,rough:.2,a:.95});
 // tendon over the kneecap down to the shin
 const ten=[[150,-134],[20,-160],[-92,-138],[-142,-70],[-138,20],[-112,110],[-82,196]];cut(c,tube(ten,t=>30+16*sin(t*PI)),{color:'#fff3da',to:'#d8b98a',lift:8,th:3,rough:.9,paint:q=>{const p=smooth(ten);for(let j=-3;j<=3;j++)line(q,p.map(([x,y],i)=>[x+j*5.2*(i/p.length>.35?1:.3),y+j*5.2*(i/p.length>.35?.2:1)]),1.4,j%2?'#a9834c':'#ffffff',.4)}});
 cut(c,G.blob(-140,-46,30,56,{seed:3,amp:.05}),{color:'#fbeccb',to:'#c99f62',lift:9,th:4,rough:.8});cut(c,G.blob(-139,-45,21,44,{seed:3,amp:.05}),{color:'#eed4a0',to:'#c0935a',lift:2,rough:.5});cut(c,'M-122 -86 C-108 -80 -104 -20 -122 -6 C-116 -30 -116 -60 -122 -86Z',{color:'#ffffff',to:'#ccd6e4',lift:3,rough:.2});};
const lattice=(c,b,sd,keep)=>{const g=30,cells=latticeCells(b,g,sd);for(const q of cells){if(keep&&!keep(q))continue;hole(c,[q],{color:'#a8713a',to:'#5e3517',depth:4,rough:0,lip:'rgba(255,244,214,.6)'})}};
const latticeCells=(b,g,sd,strut=9)=>{const r=rng(sd),nx=Math.ceil(b.w/g)+1,ny=Math.ceil(b.h/g)+1,P=[],o=[];for(let j=-1;j<=ny;j++)for(let i=-1;i<=nx;i++)P.push([b.x+(i+.5+(r()-.5)*.8+(j&1?.3:0))*g,b.y+(j+.5+(r()-.5)*.8)*g]);for(const p of P){let q=[[p[0]-g*2,p[1]-g*2],[p[0]+g*2,p[1]-g*2],[p[0]+g*2,p[1]+g*2],[p[0]-g*2,p[1]+g*2]];const st=strut*(.7+r()*.6);for(const w of P){const dx=w[0]-p[0],dy=w[1]-p[1],d=Math.hypot(dx,dy);if(!d||d>3.2*g)continue;const ux=dx/d,uy=dy/d,lim=d/2-st/2,f=v=>(v[0]-p[0])*ux+(v[1]-p[1])*uy-lim,n=[];for(let i=0;i<q.length;i++){const a=q[i],e=q[(i+1)%q.length],fa=f(a),fb=f(e);if(fa<=0)n.push(a);if(fa*fb<0){const t=fa/(fa-fb);n.push([lerp(a[0],e[0],t),lerp(a[1],e[1],t)])}}q=n;if(q.length<3)break}if(q.length<3)continue;for(let k=0;k<2;k++){const n=[];for(let i=0;i<q.length;i++){const a=q[i],e=q[(i+1)%q.length];n.push([lerp(a[0],e[0],.25),lerp(a[1],e[1],.25)],[lerp(a[0],e[0],.75),lerp(a[1],e[1],.75)])}q=n}o.push(q)}return o};
const KBOX=[-196,-214,632,772];
const knee=(o={},res=1.25)=>{const g=grp(o),k={g};k.art=free(KBOX,paintKnee,{key:'knee'+res,res,lift:18});k.shine=S.dyn((c,t)=>{const u=GET.call(k.shine,'m',t);if(u<=0||u>=1)return;c.save();path(c,G.svg('M30 -148 L64 -146 C66 -132 40 -128 14 -128 C-62 -128 -116 -92 -116 -24 C-116 44 -60 86 6 86 C62 86 104 58 112 14 L88 6 C78 36 50 58 8 58 C-44 58 -88 28 -88 -24 C-88 -70 -50 -102 12 -102 L30 -102Z'));c.clip();c.fillStyle='rgba(255,255,255,.85)';const x=lerp(-170,170,u);c.beginPath();c.moveTo(x,-160);c.lineTo(x+44,-160);c.lineTo(x-26,100);c.lineTo(x-70,100);c.fill();c.restore()},{});g.add(k.art,k.shine);k.glint=t=>k.shine.set(t,{m:0}).to(t,{m:1},.6,'lin');return k};

// ================= lower molar forceps with a whole molar in the beaks: white crown, smooth cream roots =================
const beak=(k=0)=>[smooth([[0,8],[-17,-28],[-36,-78],[-42,-132],[-26,-186],[22,-228],[92,-252],[170,-262],[232,-226],[196,-176],[120,-172],[72,-156],[46,-120],[35,-74],[17,-28]].map(([x,y])=>[x+k,y]),true)];
const bar=(c,p,w,dark)=>{const s=tube(p,t=>w*(1-.12*t));cut(c,s,{color:dark?'dark':'steel',cyl:'y',lift:dark?4:9,free:1,th:4,rough:.25,rim:1.4});const q=smooth(p),n=q.length;const L0=q.slice(Math.floor(n*.30),Math.floor(n*.86));let acc=0;for(let i=1;i<L0.length;i++){const a=L0[i-1],b=L0[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d,h=w*.30;for(;acc<d;acc+=7.5){const X=lerp(a[0],b[0],acc/d),Y=lerp(a[1],b[1],acc/d);for(const k of[-1,1])line(c,[[X+nx*h-5*k,Y+ny*h],[X-nx*h+5*k,Y-ny*h]],1.3,'#1b2746',dark?.5:.34)}acc-=d}line(c,q.slice(2,-2).map(([x,y])=>[x,y-w*.30]),2.6,'#ffffff',dark?.3:.8)};
const forcepsB=()=>free([150,-300,1010,60],c=>bar(c,[[210,-216],[330,-190],[480,-150],[680,-92],[1000,0]],50,true),{key:'forB',lift:14,res:1.3,x:0,y:48});
const forcepsF=()=>free([-60,-330,1010,30],c=>{bar(c,[[210,-216],[350,-252],[510,-258],[700,-230],[1000,-170]],54);cut(c,beak(),{color:'steel',lift:10,free:1,th:5,rough:.25,rim:1.6,paint:q=>{line(q,smooth([[2,-10],[-6,-70],[-4,-128],[14,-172],[60,-206],[130,-224]]),5,'#ffffff',.75);line(q,smooth([[14,-14],[20,-70],[26,-122],[52,-160],[110,-186]]),4,'#5d7191',.55)}});
 cut(c,G.ellipse(210,-218,56,56,60),{color:'steel',lift:9,th:5,rough:.2,rim:1.6});for(let i=0;i<3;i++){c.save();c.globalAlpha=.35;c.strokeStyle='#33456b';c.lineWidth=1.6;c.beginPath();c.arc(210,-218,46-i*7,0,7);c.stroke();c.restore()}cut(c,G.ellipse(210,-218,23,23,40),{color:'brass',lift:5,th:3,rough:.1,rim:1.3});line(c,[[196,-230],[224,-206]],5,'#4d2e08',.9)},{key:'forF',lift:22,res:1.4,x:0,y:48});
const creamRoots=()=>free([-180,-54,190,340],c=>{path(c,G.svg(D.lowerMolar));c.clip();const g=c.createLinearGradient(0,-50,0,340);g.addColorStop(0,'rgba(255,248,228,.74)');g.addColorStop(1,'rgba(252,236,204,.62)');c.fillStyle=g;c.fillRect(-190,-49,390,400);pool(c,-120,120,120,'255,255,246',.5);for(const x of[60,190])pool(c,x,240,90,'150,100,60',.16)},{key:'cream4',lift:0,shadow:0,tex:.25,res:1.4});
const heldMolar=(o={})=>{const g=grp(o);g.add(forcepsB(),K.tooth(S,{x:0,y:0,s:1,cut:false}),creamRoots(),forcepsF());return g};

// ================= picture 1: a heart with a new valve and a new knee, before the same root canal =================
const HX=286,HY=1148,HS=.86,KX=846,KY=1098,KS=.9,ROW=722;
const P1=grp({order:10}),HG=grp(),RG=grp(),KG=grp();
const chestArt=(c,cx,x0,x1)=>{const g=c.createRadialGradient(cx,930,60,cx,930,820);g.addColorStop(0,'#2f5fae');g.addColorStop(.5,'#1a2f62');g.addColorStop(1,'#0b1330');c.fillStyle=g;c.fillRect(x0,410,x1-x0,1130);
 for(const d of[-1,1]){const X=x=>cx+d*x,lobe=k=>[smooth([[X(286+k),400],[X(500),380],[X(720),620],[X(740),1100],[X(620),1500],[X(280+k*1.4),1480],[X(372+k),1290],[X(300+k),1080],[X(372+k),900],[X(326+k),700]],true)];for(let i=0;i<4;i++)cut(c,lobe(i*24),{color:mix('#3d3f6e','#6b6ea6',i/3),to:'#23254a',lift:10,free:1,rough:1.4,th:3,hi:.35});const r=rng(d+7);for(let i=0;i<4;i++)branch(c,X(372),640+i*190,d>0?-.25+i*.22:PI+.25-i*.22,150,11,3,r,'#8f93c9',{hi:'#d5d8ff',curl:.8})}
 pool(c,cx,960,520,'255,150,110',.30,'screen')};
const chest1=free([-620,420,1330,1520],c=>chestArt(c,HX,-640,1350),{key:'chest1',lift:0,shadow:0,res:.9});
const H1=heart({x:HX,y:HY,s:HS}),N1=knee({x:KX,y:KY,s:KS});H1.g.sway({rot:.7,period:4.6});N1.g.sway({rot:.4,period:5.6});HG.add(chest1,H1.g);
// the root canal itself: a lower molar in its jaw with a file in the canal
const rootCanal=(s=.5)=>{const J=K.jaw(S,{x:0,y:26,s,pulp:'pdl'}),f=K.file(S,{color:'purple',iso:'',len:1010,x:-104,y:292,s:.62,rot:1.5});J.add(f);const bg=free([-260,-260,260,260],c=>{const g=c.createRadialGradient(0,-60,20,0,-60,300);g.addColorStop(0,'#8a4a4e');g.addColorStop(1,'#33142a');c.fillStyle=g;c.fillRect(-260,-260,520,520)},{key:'mouthR',lift:0,shadow:0});return{J,f,kids:[bg,J]}};
const rc1=rootCanal(.5),L1=porthole(196,rc1.kids,{x:808,y:1098});
// what comes first: the capsule, then an arrow down to the tooth
const cap1=capsule({x:770,y:ROW+18,s:2.1}),tick1=badge(true,{x:968,y:ROW+22,s:1.32}),arr1=free([-40,-52,40,60],c=>cut(c,'M-13 -46 L13 -46 L13 6 L34 6 L0 48 L-34 6 L-13 6Z',{color:'gold',lift:0,free:1,th:5,rough:.4,rim:1.6}),{x:808,y:852,s:.86,lift:12,res:1.8});RG.add(arr1);
KG.add(free([534,420,1330,1520],c=>{blueGround(c,534,1330,846,1010)},{key:'ground1',lift:30,res:.9}),N1.g,free([526,396,554,1545],strip38(540),{key:'strip',lift:16}));
const v1=verdict(false,{x:812,y:ROW}),n1=S.tag('Usually not',{x:812,y:ROW+118,size:50,color:'cream'});
P1.add(HG,RG,KG,L1,cap1,tick1,v1,n1);
{const v=A('b1','valve')-.1,a=A('b1','Antibiotic')-.12,bf=A('b1','before')-.06,rc=A('b1','root')-.08,nk=A('b1','New',1)-.34,k=A('b1','knee')-.06,u=A('b1','Usually')-.10,nt=A('b1','not')-.12;
 S.headline('b1',{sub:'What the guidelines say'});
 // the heart alone first, large and in the middle; the new valve turns into its seat
 const Z=1.2;HG.set(-1e8,{s:Z,x:540-Z*HX,y:1096-Z*(HY+20)});H1.valve.to(v,{rot:120},.7,'back');H1.ring.to(v,{s:1.14},.2,'out').to(v+.24,{s:1},.45,'spring');S.sfx(v,'tick',.7);
 // it makes room: capsule, then the root canal
 HG.to(a-.34,{s:1,x:0,y:0},.52,'io');S.sfx(a-.3,'slide',.6);
 cap1.from(a,{y:ROW-190,a:0,rot:30},.44,'back').sfx(a+.12,'pop',.8);tick1.from(a+.3,{s:0,rot:-50},.36,'back').sfx(a+.34,'tick',.8);
 arr1.from(bf,{y:'-=40',a:0},.26,'back');
 L1.from(rc-.12,{s:.1,a:0},.42,'back').sfx(rc,'pop',.5);rc1.f.set(-1e8,{y:292-240}).to(rc+.12,{y:292},.6,'io').to(rc+.78,{y:262},.24,'io').to(rc+1.02,{y:292},.24,'io');S.sfx(rc+.3,'tick',.4);
 // the knee comes in from the right; the capsule and its tick stay with the heart, the tooth stands between the two
 KG.from(nk,{x:600},.56,'soft').sfx(nk,'slide',.8);arr1.exit(nk-.06,{a:0},.16);
 cap1.to(nk,{x:HX-74,y:ROW,s:1.45},.56,'io');tick1.to(nk,{x:HX+86,y:ROW,s:1.05},.56,'io');L1.to(nk,{x:540,y:ROW+26,s:.46},.56,'io');
 N1.glint(k+.1);N1.g.to(k,{y:KY-16},.18,'out').to(k+.2,{y:KY},.4,'bounce');S.sfx(k+.1,'thud',.4);
 v1.drop(u);v1.mark(nt);n1.from(u+.10,{s:.3,a:0},.32,'back')}

// ================= picture 2: one giant heart with four numbered doors, four groups =================
const P2=grp({order:14}),B2=beating(grp({px:540,py:980}),.012);
const HK=2.25,HCX=524,HCY=905,DW=344,DH=274,WC=[[318,806],[756,806],[352,1140],[752,1140]];
const chest2=free([-120,430,1200,1500],c=>{const g=c.createRadialGradient(540,930,60,540,930,760);g.addColorStop(0,'#2f5fae');g.addColorStop(.5,'#1a2f62');g.addColorStop(1,'#0b1330');c.fillStyle=g;c.fillRect(-140,410,1400,1120);
 // the lungs behind, lobes in stacked sheets with their airways
 for(const d of[-1,1]){const X=x=>540+d*x,lobe=k=>[smooth([[X(330+k),420],[X(560),400],[X(760),620],[X(760),1100],[X(640),1500],[X(300+k*1.4),1480],[X(392+k),1290],[X(330+k),1080],[X(410+k),900],[X(372+k),700]],true)];for(let i=0;i<4;i++)cut(c,lobe(i*24),{color:mix('#3d3f6e','#6b6ea6',i/3),to:'#23254a',lift:10,free:1,rough:1.4,th:3,hi:.35});const r=rng(d+7);for(let i=0;i<4;i++)branch(c,X(400),640+i*190,d>0?-.25+i*.22:PI+.25-i*.22,150,11,3,r,'#8f93c9',{hi:'#d5d8ff',curl:.8})}
 pool(c,540,900,560,'255,150,110',.30,'screen')},{key:'chest2',lift:0,shadow:0,z:-160,s:1.1,px:540,py:960});
const bare=free(HBOX,c=>paintHeart(c,'bare',.47),{key:'heartbare',res:2.3,x:HCX,y:HCY,s:HK,lift:26});
// the sac round the heart, cut open and folded back at both edges, close to us
const sac=free([-190,430,1270,1500],c=>{for(const d of[-1,1]){const X=x=>540+d*x;for(let i=0;i<4;i++){const k=i*17,s=[smooth([[X(500+k),430],[X(474+k),600],[X(520+k),760],[X(560+k),930],[X(528+k),1110],[X(470+k),1260],[X(436+k),1400],[X(470+k),1500],[X(740),1500],[X(740),430]],true)];cut(c,s,{color:mix('#34508f','#101a3c',i/3),to:mix('#1c2c5c','#0a1128',i/3),lift:14,free:1,rough:1.6,th:4,hi:.42,paint:i?null:q=>{const r=rng(5+d);for(let j=0;j<5;j++)branch(q,X(640),560+j*190,d>0?PI-.4+j*.2:.4-j*.2,130,6,3,r,'#6f8fd0',{lift:1,hi:'#d5e2ff'})}})}}},{key:'sac',lift:30,z:70,res:.8});
const wshape=(w=DW,h=DH,r=54,seed=3)=>G.smooth([[-w/2+r,-h/2],[0,-h/2-5],[w/2-r,-h/2],[w/2-8,-h/2+r*.36],[w/2,0],[w/2-6,h/2-r*.4],[w/2-r,h/2],[0,h/2+5],[-w/2+r,h/2],[-w/2+7,h/2-r*.38],[-w/2,0],[-w/2+8,-h/2+r*.36]]);
const WS=wshape();
const wallStep=(c,k,col,to,l)=>cut(c,G.add(...[G.offset(WS,k),G.offset(WS,k-10)]),{color:col,to,lift:l,free:1,th:2,rough:.8,rim:1.1});
// inside of a heart chamber: nested wavy sheets that step down into the dark, and round cords of muscle across the corners
const chamber=(c,{seed=1,a='#b23c42',b='#5a1622',deep='#2a0812',lite='255,150,110',lx=-40,ly=-30}={})=>{path(c,WS);c.fillStyle=deep;c.fill();c.save();c.clip();const g=c.createRadialGradient(lx,ly,10,lx,ly,200);g.addColorStop(0,mix(b,deep,.35));g.addColorStop(1,deep);c.fillStyle=g;c.fillRect(-240,-200,480,400);const r=rng(seed),N=6;
 const open=i=>{const u=i/(N-1),rx=lerp(104,162,u),ry=lerp(70,124,u),f=noise1(seed*7+i),p=[];for(let k=0;k<120;k++){const an=k/120*TAU,q=1+.055*sin(an*(7+i%3)+i*1.7+seed)+.05*f(k/120*9+(k>100?(k-100)/20*0:0));const e=1/Math.pow(Math.pow(abs(cos(an)),3)+Math.pow(abs(sin(an)),3),1/3);p.push([rx*q*e*cos(an),ry*q*e*sin(an)])}return p};
 for(let i=0;i<N;i++){const u=i/(N-1),o=open(i),big=G.rect(-215,-180,430,360)[0];cut(c,G.add([big],[o]),{color:mix(mix(b,a,.12),mix(a,'#ff9c86',.16),u),to:mix(deep,b,.25+.6*u),lift:9,th:2.2,rough:.5,rim:1.1,hi:.5,paint:q=>{for(const k of[1.045,1.085])groove(q,[...o,o[0]].map(([x,y])=>[x*k,y*k]),1.3,.22,'#22060e','#ffc9b0')}})}
 for(const[p,w]of[[[[-190,-96],[-128,-92],[-92,-150]],17],[[[188,60],[136,78],[120,150]],19],[[[-186,40],[-150,72],[-126,146]],15],[[[70,-150],[120,-96],[190,-70]],15]]){const f=(seed+w)%2?1:.94,z=p.map(([x,y])=>[x*f,y*f]);cut(c,tube(z,t=>w*(1.25-.5*sin(t*PI))),{color:mix(a,'#ff9c86',.30),to:mix(b,deep,.2),lift:8,th:2,rough:.5,rim:1.1,paint:q=>line(q,smooth(z).map(([x,y])=>[x-w*.16,y-w*.2]),w*.2,'#ffd9c4',.35)})}
 pool(c,lx,ly,220,lite,.26,'screen');c.restore()};
const frame=(c,x=0)=>{for(const[k,a,b,l]of[[26,'#d9615a','#8e2a36',10],[17,'#f0917f','#b14a4c',5],[8,'#ffc0a8','#d5766a',4]])wallStep(c,k,a,b,l)};
const innerShade=c=>{const k=scale(c);c.save();path(c,WS);c.clip();c.shadowColor='rgba(3,4,20,.85)';c.shadowBlur=26*k;c.shadowOffsetX=9*k;c.shadowOffsetY=14*k;c.beginPath();c.rect(-400,-400,800,800);for(const p of WS){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.fillStyle='#04081c';c.fill('evenodd');c.restore()};
const WB=[-DW/2-32,-DH/2-34,DW/2+32,DH/2+36],WR2=2.5;
// native leaflets, soft and pink
const pinkLeaf={col:'#ffb9a4',to:'#c4685e',vein:'#a8423f'};
// --- window 1: a new tissue valve, and a repaired valve with ring and clip
const W=[];
for(let i=0;i<4;i++){const g=grp({x:WC[i][0],y:WC[i][1]});W.push({g})}
{const w=W[0];w.back=free(WB,c=>{frame(c);chamber(c,{seed:4,lx:70,ly:-30});
  // the repaired valve on the right, seen from above: two soft leaflets that meet in a curve
  const an=k=>G.smooth([[86,-78+k],[140-k,-70+k],[166-k,-28],[158-k,22-k*.4],[126,60-k],[86,68-k],[46,60-k],[14+k,22-k*.4],[6+k,-28],[32+k,-70+k]]);cut(c,an(-14),{color:'#e8907e',to:'#93353e',lift:7,th:3,rough:.7,paint:q=>{for(const k of[-4,-9]){const o=an(k)[0];line(q,[...o,o[0]],1.6,k<-5?'#ffd2c0':'#6b1722',.4)}}});hole(c,an(0),{color:'#4a0f1a',to:'#1b050c',depth:8,rough:.4});
  const mt=smooth([[2,-38],[34,-6],[86,6],[138,-6],[170,-38]]);cut(c,[[...mt,[176,-60],[140,-92],[86,-98],[32,-92],[-4,-60]]].map(p=>p.map(([x,y])=>[clamp(x,8,164),Math.max(y,-76+abs(x-86)*abs(x-86)*.0032)])),{color:'#ffc2ad',to:'#cc7263',lift:6,rough:.4,paint:q=>{for(let j=0;j<13;j++)line(q,[[40+j*7.6,-84],[16+j*11.6,24]],1.2,'#a8423f',.26);pool(q,86,-66,70,'120,30,30',.32)}});
  cut(c,[[...mt.map(([x,y])=>[x,y+2]),[150,46],[122,62],[86,70],[50,62],[22,46]]].map(p=>p.map(([x,y])=>[clamp(x,9,163),y])),{color:'#ffae9a',to:'#b85a53',lift:4,rough:.4,paint:q=>{for(const x of[42,130])groove(q,smooth([[x,-2],[x+(x-86)*.06,30],[x+(x-86)*.10,64]]),2,.3)}});line(c,mt.slice(4,-4),3,'#fff0e4',.7);innerShade(c)},{key:'w1',res:WR2,lift:4});
 w.valve=grp({x:-85,y:-6,s:.77});const lf=pfree([-96,-96,96,96],(c,m)=>{c.save();path(c,G.ellipse(0,0,88));c.fillStyle='#3a0a14';c.fill();pool(c,0,8,80,'214,54,58',.75*m+.1,'source-atop');c.restore();paintLeaves(c,m)},{steps:9,key:'leafA',res:2.2,lift:3});lf.get=(p,t)=>p==='m'?clamp(pulse(t+.05)*1.05):GET.call(lf,p,t);w.valve.add(lf,free([-112,-112,112,112],c=>paintRing(c),{key:'ringA',res:2.2,lift:9}));
 w.ring=free([-12,-100,184,88],c=>{const o=G.smooth([[86,-88],[146,-78],[176,-28],[167,28],[132,68],[86,78],[40,68],[5,28],[-4,-28],[26,-78]]),i=G.offset(o,-14);cut(c,G.add(o,i),{color:'#f7fbff',to:'#a3b6d2',lift:0,free:1,th:3.4,rough:.3,rim:1.3});cut(c,G.add(G.offset(o,-4),G.offset(o,-10)),{color:'#ffffff',to:'#d5dfeb',lift:1.6,rough:.2});const q=o[0],n=G.offset(o,-14)[0],st=q.length/20;for(let k=0;k<20;k++){const a=q[Math.round(k*st)%q.length],b=n[Math.round(k*st+2)%q.length];line(c,[[a[0]+1.2,a[1]+1.8],[b[0]+1.2,b[1]+1.8]],4,'#10321f',.4);line(c,[a,b],3.4,'#3f9a5c');line(c,[[a[0]-.6,a[1]-.8],[lerp(a[0],b[0],.6)-.6,lerp(a[1],b[1],.6)-.8]],1.1,'#d4f2d6',.8)}},{key:'dring',res:WR2,lift:8});
 w.clip=free([58,-4,114,70],c=>{const p=smooth([[86,6],[84,32],[87,64]]);line(c,p.map(([x,y])=>[x+1,y+1.6]),5,'#ffd9c8',.6);line(c,p,3.4,'#6b1722',.95);for(let i=0;i<5;i++){const v=at1(p,.10+i*.19),k=i%2?1.5:-1.5;line(c,[[v[0]-13+1.4,v[1]-k+2.4],[v[0]+13+1.4,v[1]+k+2.4]],4.8,'#2a0610',.45);line(c,[[v[0]-13,v[1]-k],[v[0]+13,v[1]+k]],4,'#3f73c4');line(c,[[v[0]-12,v[1]-k-1.1],[v[0]+9,v[1]+k-1.1]],1.3,'#d8e6ff',.85)}},{key:'mend',res:WR2,lift:3});
 w.g.add(w.back,w.valve,w.ring,w.clip)}
// --- window 2: a valve that was infected once: scar, and the chains that made it
{const w=W[1];w.back=free(WB,c=>{frame(c);chamber(c,{seed:9,lx:0,ly:-20});cut(c,G.add(G.blob(0,0,122,118,{seed:4,amp:.03}),G.ellipse(0,0,100,98)),{color:'#e8907e',to:'#9c3a40',lift:7,th:3,rough:.8,paint:q=>{for(const R of[106,113]){const o=G.ellipse(0,0,R,R*.98,80)[0];line(q,[...o,o[0]],1.6,R>110?'#ffd2c0':'#6b1722',.4)}}});c.save();path(c,G.ellipse(0,0,100,98));c.clip();c.fillStyle='#2a0710';c.fillRect(-120,-120,240,240);paintLeaves(c,.10,{R:97,rot:-90,...pinkLeaf,thick:1.2});
  // ragged tear, thick pale scar round it
  const tear=G.blob(34,20,18,13,{seed:12,amp:.16});cut(c,G.blob(33,20,42,33,{seed:5,amp:.13}),{color:'#fff0d8',to:'#d9a288',lift:4,rough:1.4,paint:q=>{const r=rng(3);for(const k of[.62,.80]){const o=G.blob(33,20,42*k,33*k,{seed:5,amp:.13})[0];line(q,[...o,o[0]],1.8,'#b06a58',.45)}}});hole(c,tear,{color:'#3a0a14',to:'#12030a',depth:5,rough:.5,lip:'rgba(255,244,226,.8)'});cut(c,G.blob(-38,-6,19,13,{seed:8,amp:.2}),{color:'#ffeed6',to:'#d9a288',lift:3,rough:1});cut(c,G.blob(2,-46,15,11,{seed:9,amp:.2}),{color:'#ffeed6',to:'#d9a288',lift:3,rough:1});c.restore();innerShade(c)},{key:'w2',res:WR2,lift:4});w.g.add(w.back);
 // what endocarditis grows on a valve: matte, friable, tan-grey clumps along the line of closure. They shrink away on "past" and leave the scar
 const vegArt=(sd,R)=>c=>{const r=rng(sd),n=4+Math.floor(r()*3);for(let i=0;i<n;i++){const a=r()*TAU,d=i?R*(.3+r()*.45):0,k=R*(i?.40+r()*.28:.74);cut(c,G.blob(d*cos(a),d*sin(a)*.8,k,k*(.74+r()*.2),{seed:sd*7+i,amp:.17}),{color:mix('#dccdaa','#a99b80',r()),to:'#857a66',lift:i?2.5:0,free:i?0:1,th:2,rough:1.6,rim:.7,hi:.3,lit:.6,edge:'#5e5546',paint:q=>{const z=rng(sd+i);for(let j=0;j<8;j++)dot(q,(z()-.5)*R*2.4,(z()-.5)*R*2.4,1+z()*1.7,z()>.5?'#6f6553':'#f3e8cc',.45)}})}};
 w.veg=[[26,15,25,3],[58,33,16,8],[-34,20,21,12],[1,-44,19,21],[-62,36,13,5],[4,2,15,31]].map(([x,y,R,sd],i)=>{const q=free([-R*1.8,-R*1.7,R*1.8,R*1.7],vegArt(sd,R),{key:'veg'+sd,res:WR2,lift:5});q.set(-1e8,{x,y,rot:i*47});return q});w.g.add(...w.veg)}
// --- window 3: a hole in the wall between the two sides, with a patch that covers only part of it
{const w=W[2];const HO=G.blob(8,8,76,58,{seed:4,amp:.05}),GAP=[-50,46];
 // the patch: thin woven Dacron, a little larger than the hole, except at one edge where a slit stays open
 const PT=[G.blob(12,4,98,78,{seed:9,amp:.025})[0].map(([x,y])=>{const an=Math.atan2(y-4,x-12),d=abs(((an-2.42+PI)%TAU+TAU)%TAU-PI),f=1-.40*Math.exp(-Math.pow(d/.46,2));return[12+(x-12)*f,4+(y-4)*f]})];
 w.back=free(WB,c=>{frame(c);c.save();path(c,WS);c.clip();c.fillStyle='#b5474a';c.fillRect(-200,-170,400,340);const HX3=8,HY3=8,flow=(y,x)=>{const s=y<HY3?-1:1,d=abs(y-HY3);return y+s*Math.max(0,86-d*.72)*Math.exp(-Math.pow((x-HX3)/104,2))+7*sin(x/70+y/40)};
  for(const s of[-1,1])for(let i=7;i>=0;i--){const y0=HY3+s*(i*24-4),y1=HY3+s*(i*24+30),L=[],R=[];for(let x=-200;x<=200;x+=8){L.push([x,flow(y0,x)]);R.unshift([x,flow(y1,x)])}cut(c,[[...L,...R]],{color:mix('#a93a40','#d56a60',(i%3)/2*.7+.1),to:'#6e1f2b',lift:6,th:2,rough:.8,rim:1,hi:.4,paint:q=>{for(const k of[.3,.55,.8]){const y=lerp(y0,y1,k);groove(q,[...Array(26)].map((_,j)=>[-200+j*16,flow(y,-200+j*16)]),1.4,.26,'#2c0812','#e08a7c')}}})}
  // the edge of the defect: the wall seen in its thickness, then the other chamber beyond it, in a darker, bluer red
  for(let k=0;k<3;k++)cut(c,G.add(G.offset(HO,24-k*8),G.offset(HO,14-k*8)),{color:['#f7b19c','#ffcab4','#f2a08d'][k],to:'#b0504c',lift:5,rough:.7});
  hole(c,HO,{color:'#7a2148',to:'#1c0616',depth:18,rough:.7,paint:q=>{pool(q,-14,-8,90,'214,96,140',.42,'screen');for(const[p,w0]of[[[[-80,-30],[-30,-6],[8,-34],[60,-52]],15],[[[-70,40],[-16,26],[30,44],[90,30]],17],[[[-10,-60],[14,-10],[4,60]],12]])cut(q,tube(p,t=>w0*(1.2-.5*sin(t*PI))),{color:'#a23a60',to:'#4a1230',lift:6,th:2,rough:.6,rim:.9,hi:.35});pool(q,50,40,80,'10,2,12',.6)}});c.restore();innerShade(c)},{key:'w3',res:WR2,lift:4});
 // blood crossing the wall: a broad stream into the open hole, then a thin jet through the slit the patch leaves
 w.jet=S.dyn((c,t)=>{const a=GET.call(w.jet,'m',t);if(a<=.01)return;const k=E.io(clamp(a-1)),T=[lerp(6,GAP[0]+12,k),lerp(16,GAP[1]-6,k)],P=[[-196,lerp(92,84,k)],[-140,lerp(84,82,k)],[lerp(-70,-96,k),lerp(52,68,k)],T],W0=lerp(66,26,k),W1=lerp(34,9,k),q=smooth(P),n=q.length,s=G.strip(P,[W0,W1]);c.save();c.globalAlpha*=Math.min(1,a);c.save();c.translate(2,5);path(c,s);c.fillStyle='rgba(22,4,12,.34)';c.fill();c.restore();path(c,s);const g=c.createLinearGradient(P[0][0],P[0][1],T[0],T[1]);g.addColorStop(0,'rgba(226,71,75,0)');g.addColorStop(.28,'rgba(232,84,80,.92)');g.addColorStop(.75,'#c9303a');g.addColorStop(1,'#6a1020');c.fillStyle=g;c.fill();c.clip();c.lineCap='round';for(let j=-1;j<=2;j++){const z=q.map(([x,y],i)=>{const u=q[Math.max(0,i-1)],r=q[Math.min(n-1,i+1)],d=Math.hypot(r[0]-u[0],r[1]-u[1])||1,h=lerp(W0,W1,i/(n-1))*.19*j;return[x-(r[1]-u[1])/d*h,y+(r[0]-u[0])/d*h]});if(j%2===0)continue;c.setLineDash([70,56]);c.lineDashOffset=-t*(150+j*30)+j*37;c.strokeStyle='rgba(255,196,180,.5)';c.lineWidth=lerp(4,2.4,k);c.beginPath();z.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}c.restore()},{});w.jet.k.m=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];
 w.patch=free([-112,-92,124,96],c=>{cut(c,PT,{color:'#f8f4e8',to:'#cfc9b6',lift:0,free:1,th:2.2,rough:.5,rim:1.1,paint:q=>{for(let i=-30;i<32;i++){line(q,[[i*4.6,-100],[i*4.6+3,100]],1.5,'#8c8874',.20);line(q,[[i*4.6+1.6,-100],[i*4.6+4.6,100]],.9,'#ffffff',.5)}for(let i=0;i<46;i++){line(q,[[-120,-100+i*4.4],[130,-98+i*4.4]],1.5,'#8c8874',.18);line(q,[[-120,-98.4+i*4.4],[130,-96.4+i*4.4]],.9,'#ffffff',.45)}pool(q,-30,-30,110,'255,255,250',.4);pool(q,70,60,90,'60,50,70',.25)}})},{key:'patch3',res:WR2,lift:9});
 // one continuous running suture right round the edge of the patch
 w.sew=free([-112,-92,124,96],c=>{const q=G.offset(PT,-8)[0],p=[...q,q[0],q[1]];c.save();line(c,p.map(([x,y])=>[x+1.2,y+2.2]),5,'#3a3550',.32);line(c,p,1.8,'#24509c',.95);c.setLineDash([9,6]);line(c,p,4.2,'#3f73c4');line(c,p.map(([x,y])=>[x-.7,y-1]),1.3,'#d8e6ff',.85);c.restore()},{key:'sew3',res:WR2,lift:2});
 w.g.add(w.back,w.jet,w.patch,w.sew)}
// --- window 4: a donor heart sewn in, with a leaflet that no longer meets the others
{const w=W[3];w.back=free(WB,c=>{frame(c);chamber(c,{seed:15,a:'#4a63a8',b:'#1f2c5c',deep:'#0c1230',lite:'150,180,255',lx:-60,ly:-20});innerShade(c)},{key:'w4',res:WR2,lift:4});
 // the donor heart: one clean suture line right round each join, and the recipient's own vessels a shade darker beyond it
 const RG4=[[-163,-212,35,0,6],[-58,-218,44,-4,7],[75,-205,39,45,7],[-165,166,33,4,6]],ringPts=([x,y,h,a,b],n=14)=>{const ca=cos(a*PI/180),sa=sin(a*PI/180);return[...Array(n+1)].map((_,i)=>{const s=i/n*2-1;return[x+s*h*ca-b*(1-s*s)*sa,y+s*h*sa+b*(1-s*s)*ca]})};
 w.small=beating(grp({x:-74,y:22,s:.40}),.05);w.hrt=free(HBOX,c=>{paintHeart(c,'bare',.55);c.save();c.globalCompositeOperation='source-atop';c.fillStyle='rgba(22,6,40,.40)';for(const p of[[[-215,-420],[-122,-420],[-122,-212],[-215,-212]],[[-112,-420],[340,-420],[340,-212],[200,-214],[102,-178],[48,-232],[-4,-252],[-14,-218],[-102,-218]],[[-215,166],[-128,166],[-128,240],[-215,240]]]){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.fill()}c.restore()},{key:'hearttx',res:1.35,lift:16});w.small.add(w.hrt);
 w.st=free([-215,-250,125,190],c=>{for(const R of RG4){const p=ringPts(R);c.save();line(c,p.map(([x,y])=>[x+1.5,y+4.5]),12,'#1a0610',.42);line(c,p,11,'#fff0e2',.8);line(c,p,2.4,'#1d4690',.95);c.lineCap='butt';c.setLineDash([9,6]);c.strokeStyle='#3f73c4';c.lineWidth=5.4;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.strokeStyle='#d8e6ff';c.lineWidth=1.5;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x-.8,y-1.4):c.moveTo(x-.8,y-1.4));c.stroke();c.restore()}},{key:'st4',res:1.8,lift:3});w.small.add(w.st);
 // the valve in close-up beside it
 w.lens=grp({x:92,y:8,s:.84});w.lens.add(free([-116,-116,116,116],c=>{cut(c,G.ellipse(0,0,108,108,70),{color:'gold',lift:0,free:1,th:4,rough:.3,rim:1.3});cut(c,G.ellipse(0,0,96,96,64),{color:'#d9756a',to:'#8a2c38',lift:3,rough:.5});c.save();path(c,G.ellipse(0,0,84));c.clip();c.fillStyle='#24060e';c.fillRect(-90,-90,180,180);pool(c,14,24,70,'226,64,60',.8);paintLeaves(c,.05,{R:80,rot:-90,...pinkLeaf,bent:0,thick:1.2});c.restore()},{key:'lens4',res:WR2,lift:12}));
 w.g.add(w.back,w.small,w.lens)}
// doors: cut from the heart's own surface, numbered, cream inside
const doorFace=(i)=>c=>{const m=bare.bake(),[wx,wy]=WC[i];cut(c,WS,{color:'#8e2a34',to:'#5a1622',lift:0,free:1,th:4,rough:0});c.save();path(c,WS);c.clip();c.drawImage(m.face,HCX+m.x*HK-wx,HCY+m.y*HK-wy,m.w*HK,m.h*HK);c.restore();const p=G.offset(WS,-9)[0];c.save();c.setLineDash([11,9]);line(c,[...p,p[0]].map(([x,y])=>[x+1,y+1.6]),3.2,'#ffd9c4',.5);line(c,[...p,p[0]],3,'#2a0610',.75);c.restore();
 // brass number on the door
 cut(c,G.ellipse(0,0,70,70,60),{color:'gold',lift:9,th:4,rough:.3,rim:1.3});cut(c,G.add(G.ellipse(0,0,62,62,50),G.ellipse(0,0,57,57,50)),{color:'#a8701c',lift:0,th:0,rough:0,rim:0});word(c,String(i+1),0,37,106,{color:'#4a2606',w:800})};
const doorBack=c=>{cut(c,WS,{color:'#fbeccb',to:'#d9b27a',lift:0,free:1,th:4,rough:.8,rim:1.2});const p=G.offset(WS,-12)[0];line(c,[...p,p[0]],2,'#a87a3c',.45);for(let i=0;i<9;i++)groove(c,[[-DW/2+30,-DH/2+34+i*26],[DW/2-30,-DH/2+36+i*26]],1.2,.12)};
const goldRim=free([-DW/2-24,-DH/2-26,DW/2+24,DH/2+28],c=>{cut(c,G.add(G.offset(WS,17),G.offset(WS,2)),{color:'gold',lift:0,free:1,th:4,rough:.4,rim:1.4});const p=G.offset(WS,10)[0];for(let i=0;i<p.length;i+=7)dot(c,p[i][0],p[i][1],2.1,'#7a4a10',.8)},{key:'grim',res:1.8});S.nodes.pop();
W.forEach((w,i)=>{const L=i%2===0,hx=L?-DW/2:DW/2;w.rim=free([-DW/2-24,-DH/2-26,DW/2+24,DH/2+28],()=>{},{lift:9});w.rim.bake=()=>goldRim.bake();
 w.front=free([-DW/2-6,-DH/2-8,DW/2+8,DH/2+10],doorFace(i),{res:1.5,lift:5,px:hx,py:0});w.inside=free([-DW/2-6,-DH/2-8,DW/2+8,DH/2+10],doorBack,{key:'doorback',res:1.2,lift:14,px:hx,py:0});w.g.add(w.rim,w.front,w.inside);w.inside.show(1e8);
 w.open=t=>{const dir=L?1:-1;w.front.to(t,{flip:88*dir},.24,'in').hide(t+.24);S.sfx(t+.05,'flip',.6)}});
const seal=free([-112,-112,112,112],c=>{const p=[];for(let i=0;i<96;i++){const a=i/96*TAU,r=100+5*cos(a*16);p.push([r*cos(a),r*sin(a)])}cut(c,[p],{color:'gold',lift:0,free:1,th:6,rough:.2,rim:1.6});cut(c,G.ellipse(0,0,84,84,70),{color:'#ffe08a',to:'#d79a2c',lift:3,rough:.2});hole(c,G.add(G.ellipse(0,0,80,80,70),G.ellipse(0,0,75,75,70)),{color:'#8a5614',depth:2,rough:0});word(c,'4',-3,58,164,{color:'#4a2606',w:800});glint(c,-100,-100,200,200,{a:.35})},{x:540,y:972,lift:20,res:1.7});
const vig2=free([-130,430,1210,1500],c=>{for(const[x,y,r,a]of[[-80,560,470,.78],[1160,560,470,.78],[-80,1380,470,.8],[1160,1380,470,.8],[-140,970,330,.7],[1220,970,330,.7],[540,470,300,.4],[540,1480,300,.5]])pool(c,x,y,r,'8,10,34',a)},{key:'vig2',lift:0,shadow:0,tex:0,res:.4});
B2.add(bare,vig2,...W.map(w=>w.g),seal);P2.add(chest2,B2,sac);
{const t=B.b2.t0-.34,z=B.b2.t0-.02,li=A('b2','limits')-.1,f=A('b2','four')-.12,w=A('b2','worst')-.06,en=A('b2','endocarditis')-.08;
 // dive through the new valve: its leaflets open and the next picture is inside
 const vx=HX+6*HS,vy=HY+62*HS;P1.o.px=0;P1.to(t,{s:9.5,x:540-9.5*vx,y:960-9.5*vy},.62,'in');S.sfx(t,'whoosh',.9);
 P1.hide(t+.62);const R=q=>{const e=clamp((q-t)/.62),s=lerp(1,9.5,e*e*e);return clamp((q-t+.12)/.3)*62*HS*s};
 const at=q=>{const e=clamp((q-t)/.62),k=e*e*e;return[lerp(vx,540,k),lerp(vy,960,k)]};
 clipGate(13.9,14.9,q=>{const[x,y]=at(q),r=q>=t+.6?2400:R(q);return G.ellipse(x,y,r,r,90)},t-.1,t+.64);
 S.dyn((c,q)=>{const[x,y]=at(q),r=R(q);c.save();c.strokeStyle='rgba(10,2,10,.55)';for(const[w0,a]of[[60,.18],[34,.26],[16,.4]]){c.globalAlpha=a*clamp((t+.6-q)/.2);c.lineWidth=w0;c.beginPath();c.arc(x,y,Math.max(0,r-w0*.4),0,7);c.stroke()}c.restore()},{order:14.95,hud:true}).show(t-.1).hide(t+.62);
 P2.show(t-.1);P2.set(-1e8,{s:1.05,x:-.05*540,y:-.05*960}).to(t+.05,{s:.8,x:.2*540,y:.2*960},.85,'out').to(li+.1,{s:1,x:0,y:0},f-li+.25,'io');
 // gold rims close round the four doors on "limits"
 W.forEach((q,i)=>{q.rim.set(-1e8,{s:1.35,a:0}).to(li+i*.07,{a:1},.12).to(li+i*.07,{s:1},.34,'soft');S.sfx(li+i*.07,'tick',.45)});
 W.forEach((q,i)=>q.open(f-.05+i*.11));
 seal.from(f+.36,{s:2.1,a:0,rot:-24},.34,'in').sfx(f+.66,'thud',.7);B2.to(f+.68,{amp:.03},.05).to(f+1.0,{amp:.012},.2);
 // the heavy beat: these hearts do worst
 B2.to(w,{amp:.05},.08).to(w+1.25,{amp:.012},.3);S.sfx(w,'thud',.8);
 const red=S.dyn((c,q)=>{const k=clamp((q-w)/.2)*clamp((en+.9-q)/.35);if(k<=0)return;c.globalAlpha*=k*(.55+.45*pulse(q));for(const[x,y]of WC)pool(c,x,y,230,'255,40,46',.85,'screen')},{});B2.add(red);
 // b3: from door to door
 const Z=2.52,go=(q,i,d=.5,e='io',s=Z)=>P2.to(q,{s,x:540-s*WC[i][0],y:984-s*WC[i][1]},d,e);
 const p1=A('b3','Prosthetic')-.22,re=A('b3','repair')-.1,pa=A('b3','past')-.24,e2=A('b3','endocarditis')-.02,ce=A('b3','certain')-.24,co=A('b3','congenital')-.1,tr=A('b3','heart')-.22,ts=A('b3','transplants')-.12,vd=A('b3','valve')-.12;
 seal.exit(p1,{s:0,rot:40},.3,'in');S.sfx(p1,'whoosh',.6);
 go(p1,0,.62);W[0].valve.to(p1+.5,{rot:120},.6,'back');S.sfx(p1+.75,'tick',.7);
 W[0].ring.to(re-.06,{s:1.1,rot:-7},.16,'out').to(re+.1,{s:1,rot:0},.4,'spring').sfx(re-.02,'tick',.6);W[0].clip.from(re+.18,{wipe:0},.4,'io').sfx(re+.2,'tick',.5);S.sfx(re+.5,'snip',.6);
 go(pa,1);S.sfx(pa,'whoosh',.45);
 W[1].veg.forEach((n,i)=>{n.to(e2+i*.06,{s:0},.5,'in').hide(e2+.52+i*.06)});S.sfx(e2+.05,'slide',.4);
 go(ce,2);S.sfx(ce,'whoosh',.45);
 W[2].patch.set(-1e8,{a:0}).to(co+.04,{a:1},.07).from(co+.06,{x:110,y:-150,rot:18,s:1.16},.32,'soft').sfx(co+.3,'tap',.6);W[2].sew.set(-1e8,{a:0}).to(co+.32,{a:1},.05).from(co+.32,{wipe:0},.34,'io').sfx(co+.36,'tick',.4).sfx(co+.54,'tick',.4);W[2].jet.set(-1e8,{m:1}).to(co+.22,{m:2},.3,'io');
 go(tr,3);S.sfx(tr,'whoosh',.45);
 W[3].small.to(tr+.1,{y:4,s:.44},.2,'out').to(tr+.32,{y:22,s:.40},.4,'bounce');S.sfx(ts,'snip',.5);S.sfx(ts+.16,'snip',.4);W[3].lens.to(vd-.05,{s:.96},.14,'out').to(vd+.1,{s:.84},.45,'spring').sfx(vd,'pop',.6);
 // the four labels, one per door while it is close, all four on "those patients"
 const TX4=['Valve or repair','Past endocarditis','Certain congenital','Transplant + valve disease'],T0=[p1+.42,pa+.34,ce+.34,tr+.34],T1=[pa,ce,tr,B.b4.t0-.12];
 TX4.forEach((s,i)=>{plate(s,{size:50,x:540,y:1290,order:30,res:1.4}).from(T0[i],{y:'+=60',a:0},.32,'soft').exit(T1[i]-.02,{y:'+=50',a:0},.18,'in')});
 const all=B.b4.t0-.16;P2.to(all,{s:1,x:0,y:0},.62,'io');S.sfx(all,'whoosh',.5);
 [['Valve or repair',0],['Past endocarditis',1],['Certain congenital',2],['Transplant with\nvalve disease',3]].forEach(([s,i])=>{const n=plate(s,{size:36,x:WC[i][0],y:WC[i][1]+DH/2-(i===3?18:4),order:30,res:1.4});n.from(all+.42+i*.06,{s:.5,a:0},.3,'back');W[i].tag=n})}

// ================= picture 3: the same extraction, without and with the antibiotic; infected valves stand for the odds, to scale =================
const P3=grp({order:18}),CX3=[270,810];
const ground3=free([-120,420,1200,1520],c=>{blueGround(c,-120,1200,270,1000,{a:'#26427c',b:'#0f1a3a'});c.save();c.beginPath();c.rect(540,400,700,1160);c.clip();blueGround(c,540,1200,810,1000,{a:'#3a74c4',b:'#16306a'});c.restore();c.save();c.translate(0,0);strip38(540)(c);c.restore()},{key:'ground3',lift:40,res:.9});
// the extraction itself, once per column: a molar just lifted out of its bleeding socket in gum and bone
const pip=(p,x,y)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])k=!k}return k};
const block3=()=>free([-276,-80,276,378],c=>{const top=[];for(let x=-268;x<=268;x+=8)top.push([x,-46+7*sin(x/52+1)-12*Math.exp(-Math.pow((abs(x)-222)/40,2))]);
 cut(c,G.rrect(-268,6,536,366,16),{color:'#fbeccb',to:'#c99f62',lift:0,free:1,th:6,rough:.9,rim:1.5});cut(c,G.rrect(-258,16,516,346,12),{color:'#efd6a4',to:'#c0935a',lift:2,rough:.6});
 const sk=G.offset(G.svg(D.lowerMolar),30)[0];c.save();path(c,G.rrect(-250,40,500,314,10));c.clip();lattice(c,{x:-260,y:30,w:520,h:330},23,q=>{const mx=q.reduce((s,v)=>s+v[0],0)/q.length,my=q.reduce((s,v)=>s+v[1],0)/q.length;return my>58&&!pip(sk,mx,my)});c.restore();
 stamp(c,sock4,{lift:0});
 cut(c,[[...top,[268,40],[-268,40]]],{color:'#ee9aa0',to:'#b84f60',lift:6,th:4,rough:.7,rim:1.5,paint:q=>{const r=rng(4);for(let i=0;i<300;i++)dot(q,-268+r()*536,-58+r()*98,1.5,r()>.5?'#ffd3d4':'#8a2f42',.4);for(const[p,w0]of[[[[-262,8],[-222,-4],[-190,10]],6],[[[262,4],[226,-6],[196,8]],6]])vessel(q,p,w0,'#b8404e',{hi:'#ffb6b0',lift:1.5,tip:.5})}})},{key:'block3',lift:16,res:1.35});
const wound3=()=>free([-190,-90,190,110],c=>stamp(c,wound,{lift:0}),{key:'wound3',lift:0,shadow:0,res:1.5});
// what a root looks like fresh out of its socket: white enamel down to the neck, cream root, blood at the tips
const fresh3=()=>free([-180,-312,190,340],c=>{const o=G.svg(D.lowerMolar);path(c,o);c.clip();const cej=smooth([[-172,-40],[-110,-58],[-40,-48],[20,-52],[100,-60],[176,-42]]);c.save();path(c,[[...cej,[190,-320],[-190,-320]]]);c.clip();pool(c,-60,-200,240,'255,255,255',.55);c.restore();groove(c,cej,2.4,.34,'#8a6a3c','#ffffff')},{key:'fresh3',lift:0,shadow:0,tex:.25,res:1.4});
const blood3=()=>free([-180,230,190,340],c=>{const o=G.svg(D.lowerMolar);path(c,o);c.clip();for(const X of[-105,117]){cut(c,G.blob(X,322,36,30,{seed:X>0?3:5,amp:.22}),{color:'#d8343d',to:'#7a1420',lift:0,free:1,th:0,rough:1.2,rim:.8,hi:.5});cut(c,G.blob(X+(X>0?-12:10),284,12,24,{seed:7,amp:.2}),{color:'#c9303a',to:'#8c1722',lift:0,free:1,th:0,rough:1,rim:.6})}},{key:'blood3',lift:0,shadow:0,tex:.25,res:1.4});
const ext3=[0,1].map(i=>{const o=grp({px:CX3[i],py:588}),g=grp({x:CX3[i]+(i?-30:30),y:1046,s:.72,sx:i?1:-1}),t=grp(),w=wound3(),bl=blood3();t.add(forcepsB(),K.tooth(S,{x:0,y:0,s:1,cut:false}),creamRoots(),fresh3(),bl,forcepsF());g.add(block3(),w,t);o.add(g);return{o,g,t,w,bl}}),cap3=capsule({x:CX3[1]-176,y:748,s:1.35});
const n3a=S.tag('No antibiotic',{x:CX3[0],y:918,size:50,color:'cream'}),n3b=S.tag('Antibiotic',{x:CX3[1],y:918,size:50,color:'gold'});
// one infected valve: a pale three-cusp valve in its gold ring, tan vegetations on the cusp edges and one short chain of streptococci
const sickValve=(o={})=>free([-54,-54,54,58],c=>{cut(c,G.ellipse(0,0,49,49,60),{color:'gold',lift:0,free:1,th:4,rough:.2,rim:1.5});cut(c,G.ellipse(0,0,41.5,41.5,50),{color:'#d9756a',to:'#8a2c38',lift:2,rough:.3});c.save();path(c,G.ellipse(0,0,37,37,50));c.clip();c.fillStyle='#2a0710';c.fillRect(-50,-50,100,100);c.save();c.scale(.38,.38);paintLeaves(c,.17,{R:98,rot:-90,col:'#ffd9c8',to:'#d98f80',vein:'#b06a60',thick:2.2});c.restore();c.restore();
 for(const[x,y,R,sd]of[[17,7,10,3],[-3,-20,6.5,8]]){const r=rng(sd);for(let i=0;i<4;i++){const a=r()*TAU,d=i?R*(.3+r()*.4):0,k=R*(i?.5+r()*.2:.8);cut(c,G.blob(x+d*cos(a),y+d*sin(a)*.8,k,k*.84,{seed:sd+i,amp:.16}),{color:mix('#e0d2b0','#a99b80',r()),to:'#857a66',lift:1.6,th:1.2,rough:.8,rim:.6,hi:.3,lit:.6,edge:'#4e4638'})}}
 paintGerm(c,[[-9,13],[-18,17],[-26,23]],5.2)},{key:'sick',lift:9,res:2.6,...o});
const sick3=[];for(let i=0;i<15;i++){const L=i<10,k=L?i:i-10,q=sickValve({x:CX3[L?0:1]+((k%5)-2)*103,y:L?1012+Math.floor(k/5)*103:1012});q.nth=k;q.col=L?0:1;sick3.push(q)}
const one3=S.text('1.0',{x:CX3[0],y:1204,size:118,color:'cream',lift:9}),num3=S.text('0.49',{x:CX3[1],y:1204,size:118,color:'yellow',lift:10}),or3a=label('reference',{x:CX3[0],y:1290,size:42,color:'#e9dfc6',lift:4}),or3=label('odds ratio',{x:CX3[1],y:1290,size:42,color:'#ffe9b0',lift:4});
const same3=S.tag('Odds of endocarditis',{x:CX3[1],y:1112,size:40,color:'blue'});
P3.add(ground3,...ext3.map(e=>e.o),cap3,n3a,n3b,...sick3,same3,one3,num3,or3a,or3);
{const y=A('b4','2022')-.26,st=A('b4','study')-.1,ti=A('b4','tied')-.2,ab=A('b4','antibiotics')-.12,hf=A('b4','half')-.05,en=A('b4','endocarditis')-.05,iv=A('b4','invasive')-.08;
 S.headline('b4',{sub:'US claims data, association only'});
 P3.from(y,{y:-1000},.55,'soft').sfx(y,'slide',.7);W.forEach(w=>w.tag.exit(y+.1,{a:0},.12));P2.hide(y+.6);
 // out it comes, the same in both columns: rock, then lift, and the socket bleeds
 ext3.forEach((e,i)=>{const d=i*.12;e.t.to(st-.2+d,{rot:4},.14,'io').to(st-.06+d,{rot:-5},.16,'io').to(st+.1+d,{y:-262,rot:-2},.44,'back');e.w.set(-1e8,{a:0}).to(st+.12+d,{a:1},.1);e.bl.set(-1e8,{a:0}).to(st+.12+d,{a:1},.1);S.sfx(st+.14+d,'pop',i?.5:.8);e.t.sway({rot:.7,period:3.2,phase:i})});
 n3a.set(-1e8,{y:1272}).from(y+.5,{s:.3,a:0},.3,'back');
 // the two extractions step back to the top of their columns; what follows from them is counted below
 ext3.forEach(e=>e.o.to(ti,{s:.40},.5,'io'));n3a.to(ti,{y:918},.5,'io');S.sfx(ti,'slide',.5);
 cap3.from(ab,{y:560,a:0,rot:30},.42,'back').sfx(ab+.1,'pop',.8);n3b.from(ab+.1,{s:.3,a:0},.3,'back');
 // every infected valve on the left, about half as many on the right: they rise out of the socket
 for(const q of sick3){const t=ti+.46+q.nth*.075;q.from(t,{x:CX3[q.col],y:846,s:.15,a:0},.34,'back');if(q.nth%2===0)S.sfx(t,'tick',.3);q.to(en+q.nth*.02,{s:1.1},.12,'out').to(en+.14+q.nth*.02,{s:1},.34,'spring')}
 one3.from(hf-.24,{s:.3,a:0},.36,'back').sfx(hf-.24,'pop',.5);num3.from(hf+.06,{s:.3,a:0},.46,'back').sfx(hf+.06,'pop',.8);const od=A('b4','odds')-.05;or3.from(od,{a:0,y:'+=20'},.28);or3a.from(od,{a:0,y:'+=20'},.28);same3.from(en-.04,{s:.3,a:0},.32,'back');
 // the invasive step itself
 ext3.forEach((e,i)=>{e.t.to(iv,{rot:5},.16,'io').to(iv+.18,{rot:-5},.2,'io').to(iv+.4,{rot:-2,y:-330},.36,'back')});S.sfx(iv+.1,'snip',.5)}

// ================= picture 4: extraction and surgery drove the signal; then one root-filled tooth over a slide rule =================
const P4=grp({order:22}),A4=grp(),JX=470,JY=980,JS=.86;
const mouth=free([-160,420,1260,1500],c=>{const g=c.createLinearGradient(0,440,0,1100);g.addColorStop(0,'#0a1230');g.addColorStop(1,'#1d3468');c.fillStyle=g;c.fillRect(-170,410,1440,1100);
 // cheek and tongue as folded sheets round a lamp-lit middle
 for(let i=0;i<7;i++){const k=i/6,L=[],R=[];for(let y=400;y<=1500;y+=30){const w=lerp(520,120,k)+34*sin(y/130+i*.9);L.push([JX+20-w*1.12,y]);R.push([JX+60+w*1.2,y])}cut(c,[[...L,[-200,1500],[-200,400]]],{color:mix('#3a5ca4','#0e1736',k*.9),to:mix('#1f356c','#0a1128',k),lift:13,free:1,rough:1.6,th:4,rim:1.2,hi:.4});cut(c,[[...R,[1400,1500],[1400,400]]],{color:mix('#3a5ca4','#0e1736',k*.9),to:mix('#1f356c','#0a1128',k),lift:13,free:1,rough:1.6,th:4,rim:1.2,hi:.4})}
 // the tongue, far back and soft
 cut(c,G.smooth([[JX-330,1500],[JX-300,900],[JX-150,780],[JX+60,760],[JX+250,800],[JX+360,930],[JX+380,1500]]),{color:'#3f66b4',to:'#16285a',lift:16,rough:1.4,th:4,rim:1.2,hi:.4});pool(c,JX+10,760,430,'150,196,255',.34,'screen')},{key:'mouth',lift:0,shadow:0,z:-140,s:1.08,px:540,py:960});
const J4=K.jaw(S,{x:JX,y:JY,s:JS,pulp:'pulp'});J4.parts.teeth[1].set(-1e8,{a:0});
// the open socket: torn gum, blood, the ridge of bone between the two roots
const wound=free([-190,-90,190,110],c=>{const r=rng(7),top=[];for(let x=-156;x<=156;x+=6)top.push([x,-26-26*Math.pow(abs(x)/156,3)+5*sin(x/21+.6)+2.4*sin(x/9)]);const s=[[...top,[162,-34],[160,20],[156,96],[66,100],[34,72],[0,54],[-34,72],[-66,100],[-156,96],[-160,20],[-162,-34]]];c.beginPath();c.rect(-190,-90,380,90+58);c.clip();
 cut(c,G.offset(s,9),{color:'#e88d94',to:'#a8434f',lift:0,free:1,th:3,rough:.7,rim:1.2});hole(c,s,{color:'#9c1f2b',to:'#33070f',depth:12,rough:.7,lip:'rgba(255,190,180,.6)',paint:q=>{for(let i=0;i<34;i++){const x=(r()-.5)*300,y=-10+r()*90;oval(q,x,y,5+r()*16,4+r()*8,r()*3,i%3?'#c9303a':'#5a0f18',.5)}for(let i=0;i<13;i++){const x=(r()-.5)*290,y=-4+r()*70,w=6+r()*8;oval(q,x,y,w,w*.7,0,'#e2474b',.75);oval(q,x-w*.3,y-w*.25,w*.3,w*.16,-.4,'#ffffff',.7)}}});},{key:'wound',lift:0,shadow:0,res:1.5});
// the lifted molar held by lower molar forceps: front beak in the furcation, handles off to the right
const X4=grp();const xt=K.tooth(S,{x:0,y:0,s:1,cut:false});
const LMo=(d,y=26)=>[G.offset(G.svg(D.lowerMolar),d)[0].map(([a,b])=>[a,Math.max(b,y)])];
const sock4=free([-200,10,200,370],c=>{c.beginPath();c.rect(-200,44,400,330);c.clip();cut(c,LMo(14),{color:'#fbeccb',to:'#dcb679',lift:0,free:1,th:0,rough:.3,rim:1.1});cut(c,LMo(10),{color:'#ef9d92',to:'#b04c50',lift:3,free:1,th:0,rough:.3,rim:1});hole(c,LMo(2),{color:'#5a0f1a',to:'#2b0a10',depth:11,rough:.3,lip:'rgba(255,205,190,.6)',paint:q=>{for(const X of[-105,117])pool(q,X,300,70,'226,70,72',.45);const r=rng(21);for(let i=0;i<26;i++){const X=i%2?-105:117;oval(q,X+(r()-.5)*46,150+r()*170,4+r()*8,3+r()*4,r()*3,i%3?'#c9303a':'#5a0f18',.45)}}})},{key:'sock4',lift:0,shadow:0,res:1.5});
X4.add(forcepsB(),xt,creamRoots(),forcepsF());
// surgery on the neighbour, drawn in that tooth's own coordinates: cut along the gum margin, one releasing cut, the flap turned aside,
// the bone plate bare below the gum line and a round window over the root tip with the cut root end in it
const TX4=JX-398*JS,U4=(x,y)=>[TX4+x*JS,JY+y*JS],SG=grp({x:TX4,y:JY,s:JS}),HNG=-6,APX=[117,296];
const MRG=smooth([[HNG,-50],[60,-41],[130,-44],[192,-62]]),REL=smooth([[192,-62],[206,60],[217,200],[222,470]]),FLP=[[...MRG,...REL.slice(1),[HNG+4,470]]];
const bared=free([-20,-76,238,482],c=>{cut(c,G.offset(FLP,5),{color:'#c23a44',to:'#7a1624',lift:0,free:1,th:2,rough:1});hole(c,FLP,{color:'#fff3d6',to:'#e0bd84',depth:9,rough:.6,lip:'rgba(255,190,180,.7)',paint:q=>{const r=rng(9);
  // the neck of the root above the crest, the bone plate below it, the root showing as a soft ridge
  cut(q,[[...smooth([[-10,30],[40,22],[110,34],[170,24],[222,30]]),[222,-70],[-10,-70]]],{color:'#fbf2dc',to:'#e6d2a4',lift:0,th:0,rough:.3,rim:.6});groove(q,smooth([[-10,30],[40,22],[110,34],[170,24],[222,30]]),2,.32,'#8a6a3c','#ffffff');
  c.save();q.globalCompositeOperation='source-atop';const g=q.createLinearGradient(60,0,180,0);g.addColorStop(0,'rgba(120,84,40,.16)');g.addColorStop(.42,'rgba(255,255,244,.5)');g.addColorStop(.62,'rgba(255,255,244,.34)');g.addColorStop(1,'rgba(120,84,40,.2)');q.fillStyle=g;q.beginPath();q.moveTo(70,34);q.lineTo(166,30);q.lineTo(150,250);q.lineTo(92,250);q.closePath();q.fill();c.restore();
  for(let i=0;i<90;i++){const x=r()*216,y=40+r()*420;if(Math.hypot(x-APX[0],y-APX[1])>72)oval(q,x,y,1.6+r()*1.8,1.3+r()*1.2,r()*3,'#b98548',.5)}
  // the window in the bone: red soft tissue in the crypt, the root end cut flat with its canal
  hole(q,G.ellipse(APX[0],APX[1],62,59,40),{color:'#b3303a',to:'#4a0d17',depth:9,rough:.7,lip:'rgba(255,238,205,.7)',paint:z=>{for(let i=0;i<24;i++)oval(z,APX[0]-54+r()*108,APX[1]-2+r()*56,4+r()*7,3+r()*4,r()*3,i%2?'#e2474b':'#6b131d',.6);
   cut(z,[[[APX[0]-31,APX[1]-70],[APX[0]+31,APX[1]-70],[APX[0]+26,APX[1]],[APX[0]-26,APX[1]]]],{color:'#fbf0d4',to:'#d9bf8c',lift:6,th:0,rough:.3,rim:1});cut(z,G.ellipse(APX[0],APX[1],26,10,24),{color:'#f1dcae',to:'#c9a66c',lift:1.5,th:0,rough:.2,rim:.9});cut(z,G.ellipse(APX[0],APX[1],6.5,3.6,12),{color:'#e8742c',to:'#a8461a',lift:0,th:0,rough:0,rim:.4})}});
  pool(q,110,470,120,'150,20,30',.3);for(const[x,y,R]of[[199,10,5],[209,96,4],[214,170,5.5],[217,260,4],[219,370,5],[30,-40,4],[120,-40,3.4]]){dot(q,x,y,R,'#d8343d');dot(q,x-R*.3,y-R*.3,R*.3,'#ffd0c8',.8)}}})},{key:'bared',lift:0,shadow:0,res:1.6});
const flapArt=back=>c=>{cut(c,FLP,back?{color:'#d8565e',to:'#8a2230',lift:0,free:1,th:4,rough:.8,rim:1.3,paint:q=>{for(const[p,w]of[[[[40,470],[52,280],[38,130],[46,20]],8],[[[50,260],[84,190],[96,110]],5.5],[[[150,470],[148,280],[164,140],[160,10]],8],[[[150,260],[122,200],[118,130]],5.5]])vessel(q,p,w,'#9c1c28',{hi:'#ff9c94',lift:2,tip:.45});pool(q,110,60,150,'255,200,190',.25)}}:{color:'#f0aab2',to:'#c96f7d',lift:0,free:1,th:4,rough:.6,rim:1.3,paint:q=>{const mg=smooth([[-10,70],[70,58],[150,66],[226,56]]);q.save();path(q,[[...mg,[236,490],[-10,490]]]);q.fillStyle='rgba(168,52,74,.42)';q.fill();q.restore();groove(q,mg,1.8,.25,'#7a2438','#ffd9d9');const r=rng(3);for(let i=0;i<260;i++)dot(q,r()*220,-60+r()*128,1.6,r()>.5?'#ffd3d4':'#a84a5a',.35)}})};
const fl1=free([-20,-76,238,482],flapArt(0),{key:'flap1',px:HNG,py:160,lift:9,res:1.5}),fl2=free([-20,-76,238,482],flapArt(1),{key:'flap2',px:HNG,py:160,lift:18,res:1.5});
// a small retractor holds the flap aside
const retr=free([-250,170,-20,480],c=>{const p=[[-236,476],[-190,392],[-128,292],[-96,244]];cut(c,tube(p,t=>lerp(50,40,t)),{color:'steel',cyl:'x',lift:0,free:1,th:4,rough:.2,rim:1.5,paint:q=>{line(q,smooth(p).map(([x,y])=>[x-11,y-5]),3,'#ffffff',.8)}});cut(c,G.tf(G.rrect(-30,-46,60,74,20),{x:-90,y:226,rot:-32}),{color:'#f2f6fb',to:'#8fa2be',lift:5,th:3,rough:.2,rim:1.5,paint:q=>line(q,[[-104,196],[-92,236]],4,'#ffffff',.8)})},{key:'retr',lift:16,res:1.5});
SG.add(bared,fl1,fl2,retr);
const scal=free([-36,-620,36,8],c=>{cut(c,'M2 0 C-14 -24 -20 -62 -16 -108 L-10 -134 L12 -134 L13 -60 C12 -30 8 -10 2 0Z',{color:'steel',lift:0,free:1,th:2.4,rough:.1,rim:1.5,paint:q=>{line(q,smooth([[1,-6],[-9,-40],[-12,-104]]),3,'#ffffff',.9);cut(q,G.rrect(-4,-124,9,52,4),{color:'#3a4a6b',lift:0,th:0,rough:0,rim:.4})}});cut(c,'M-14 -128 L14 -128 L20 -190 L22 -620 L-22 -620 L-20 -190Z',{color:'steel',cyl:'x',lift:6,free:1,th:4,rough:.2,rim:1.4,paint:q=>{for(let i=0;i<16;i++)groove(q,[[-19,-214-i*13],[19,-214-i*13]],3,.42,'#22345a','#ffffff');word(q,'15',0,-160,22,{color:'#22345a'});groove(q,[[0,-440],[0,-618]],6,.3,'#22345a','#ffffff')}})},{key:'scal',lift:18,res:1.5});
J4.add(sock4,wound,X4);const nEx=S.tag('Extraction',{x:800,y:1236,size:50,color:'cream'}),nSu=S.tag('Surgery',{x:190,y:672,size:50,color:'cream'}),nDr=S.tag('0.49',{x:776,y:842,size:74,color:'gold',sub:'driven by these'});A4.add(mouth,J4,SG,scal,nEx,nSu,nDr);

// ----- the root canal tooth and the slide rule
const B4=grp(),LX=v=>540+440*Math.log2(v),RY=1084;
const edge4=free([-60,400,1300,1540],c=>{const e=k=>[[...Array(24)].map((_,i)=>[k+13*sin(i*.9+k)+7*sin(i*2.3),400+i*50]).concat([[1300,1550],[1300,400]])];[['#2f4d8c','#101a3c'],['#d9756a','#9a3a44'],['#f3dcb0','#c79a5c'],['#fff3d8','#e2be86'],['#6b3a26','#3d1c15']].forEach(([a,b],i)=>cut(c,e(-46+i*15),{color:a,to:b,lift:i?9:0,free:1,th:4,rough:1.4,rim:1.3}))},{key:'edge4',lift:40,res:.9});
const bb=K.boneBlock(S,{x:560,y:985,s:1,w:1330,h:1000,seed:6});
const vig4=free([-20,420,1220,1500],c=>{pool(c,560,860,560,'255,206,140',.30,'screen');for(const[x,y,r,a]of[[40,560,420,.5],[1100,560,460,.5],[60,1290,420,.45],[1080,1300,420,.45]])pool(c,x,y,r,'30,10,14',a)},{key:'vig4',lift:0,shadow:0,tex:0,res:.4});
const RT=grp({x:568,y:526,s:1.5}),PO=G.svg(D.premolar);
const sockB=free([-190,-20,190,420],c=>{const o=PO,ln=(d,a,b,l)=>cut(c,G.offset(o,d),{color:a,to:b,lift:l,free:1,rough:.7,rim:1.3,th:2.4});ln(46,'#c89a5c','#9a6a35',8);ln(35,'#e9c993','#c89a5c',6);ln(25,'#fff0cf','#e6c48c',6);hole(c,G.offset(o,15),{color:'#8a3a30',to:'#4a1a17',depth:7,rough:.4});
 cut(c,G.offset(o,12),{color:'#f2a596',to:'#c9665f',lift:3,free:1,th:1.6,rough:.3,rim:1.1});cut(c,G.offset(o,6),{color:'#ffd0bd',to:'#e08a7c',lift:2,free:1,th:1.2,rough:.3,rim:1})},{key:'sockB',lift:0,shadow:0,res:1.9});
const rt=K.tooth(S,{kind:'premolar',x:0,y:0,s:1,pulp:'orange'});RT.add(sockB,rt);
// the rule: steel, engraved, a dark channel in which the interval slides
const rule=free([-90,RY-14,1190,RY+250],c=>{cut(c,G.rrect(-84,RY,1268,238,16),{color:'#dfe8f3',to:'#8fa3c2',lift:0,free:1,th:7,rough:.3,rim:1.8,paint:q=>{const r=rng(3);for(let i=0;i<120;i++){const y=RY+r()*238,x=-80+r()*1000;line(q,[[x,y],[x+120+r()*260,y]],1,r()>.5?'#ffffff':'#4d6288',.22)}}});
 for(const[y,h]of[[RY+66,84]]){hole(c,G.rect(-90,y,1290,h),{color:'#16264d',to:'#0a1230',depth:11,rough:.2,sh:.9,paint:q=>{for(let i=0;i<6;i++)line(q,[[-90,y+9+i*14],[1200,y+9+i*14]],1.2,'#7ea0e0',.16)}})}
 for(const[v,L]of[[.5,2],[.6,0],[.7,0],[.8,0],[.9,0],[1,2],[1.1,0],[1.2,0],[1.3,0],[1.4,0],[1.5,1],[1.6,0],[1.7,0],[1.8,0],[1.9,0],[2,2]]){const x=LX(v),h=L===2?30:L?22:14;groove(c,[[x,RY+64],[x,RY+64-h]],L===2?5:3,.85,'#1b2746','#ffffff');groove(c,[[x,RY+154],[x,RY+154+h*.55]],L===2?5:3,.7,'#1b2746','#ffffff')}
 for(const[v,s,dx]of[[.5,'0.5',46],[2,'2',-34]])word(c,s,LX(v)+dx,RY+48,44,{color:'#1b2746',w:800});word(c,'1',LX(1)+30,RY+48,46,{color:'#1b2746',w:800});
 word(c,'lower odds',250,RY+212,40,{color:'#1b2746',w:700});word(c,'higher odds',842,RY+212,40,{color:'#1b2746',w:700});word(c,'no difference',540,RY+212,40,{color:'#8c2f1b',w:800});
 for(const x of[24,1056]){cut(c,G.ellipse(x,RY+108,30,30,40),{color:'brass',lift:6,th:3,rough:.2,rim:1.3});line(c,[[x-13,RY+118],[x+13,RY+98]],5,'#4d2e08',.9)}},{key:'rule4',lift:30,res:1.4});
const X0=LX(.73),X1=LX(1.49),XM=LX(1.04);
const ci=pfree([X0-26,RY+58,X1+26,RY+162],(c,m)=>{const a=lerp(XM-8,X0,m),b=lerp(XM+8,X1,m);cut(c,G.rect(a,RY+74,b-a,68),{color:'#ff9a78',to:'#c9403f',lift:0,free:1,th:4,rough:.4,rim:1.4,paint:q=>{for(let i=0;i<60;i++)line(q,[[X0+i*9-30,RY+144],[X0+i*9,RY+72]],1.5,i%2?'#ffd6bd':'#8c1f27',.2)}});for(const[x,d]of[[a,-1],[b,1]]){cut(c,G.rrect(d<0?x-4:x-14,RY+66,18,84,5),{color:'gold',lift:5,free:1,th:3,rough:.2,rim:1.3})}if(m>.8){c.globalAlpha=(m-.8)*5;word(c,'0.73',X0+68,RY+122,42,{color:'#fff6e4',w:800});word(c,'1.49',X1-66,RY+122,42,{color:'#fff6e4',w:800})}},{steps:18,lift:12,res:1.4});
const one4=free([524,RY-40,556,RY+176],c=>{cut(c,G.rect(536.5,RY-4,7,172),{color:'gold',cyl:'x',lift:0,free:1,th:2,rough:.1});cut(c,G.poly([[526,RY-14],[554,RY-14],[540,RY+12]]),{color:'gold',lift:2,free:1,th:2,rough:.1})},{lift:9,res:1.6});
const bead4=free([-30,-30,30,30],c=>{cut(c,G.ellipse(0,0,25,25,40),{color:'#fff6e4',to:'#e8c98f',lift:0,free:1,th:3,rough:.2});cut(c,G.ellipse(0,0,19,19,36),{color:'#ff6a5c',to:'#8c1422',rad:[-7,-8,30],lift:3,rough:.2});oval(c,-7,-8,6,4,-.6,'#ffffff',.9)},{lift:12,res:2});
// what the number says, on a card pinned to the bone
const card4=grp({x:846,y:806});card4.add(free([-196,-150,196,150],c=>{cut(c,G.rrect(-188,-140,376,280,22),{color:'gold',lift:0,free:1,th:6,rough:.6,rim:1.6});cut(c,G.rrect(-176,-128,352,256,15),{color:'#fff6dd',to:'#eed3a0',lift:4,rough:.5,paint:q=>{for(let i=0;i<9;i++)line(q,[[-170,-112+i*30],[170,-112+i*30]],1.2,'#a87a3c',.16)}});word(c,'1.04',0,20,164,{color:'#8c1f27',w:800,max:330});word(c,'odds ratio, 95% CI',0,68,37,{color:'night',w:700,max:326});word(c,'mixed heart risks',0,110,37,{color:'#5c3a1c',w:700,max:326});for(const[x,y]of[[-164,-116],[164,-116]]){cut(c,G.ellipse(x,y,9,9),{color:'brass',lift:3,rough:0});dot(c,x-3,y-3,2.4,'#ffffff',.8)}},{lift:24,res:1.5}));
// the other end of the question: a heart valve in a brass ring, and the vein that would have to carry bacteria there
const val4=beating(grp({x:176,y:822,s:1.22}),.035);val4.add(free([-116,-116,116,116],c=>{cut(c,G.ellipse(0,0,108,108,70),{color:'gold',lift:0,free:1,th:5,rough:.3,rim:1.5});cut(c,G.ellipse(0,0,95,95,64),{color:'#d9756a',to:'#8a2c38',lift:4,rough:.6});c.save();path(c,G.ellipse(0,0,83));c.clip();c.fillStyle='#24060e';c.fillRect(-90,-90,180,180);paintLeaves(c,.04,{R:80,rot:-90,...pinkLeaf,thick:1.2});c.restore()},{lift:20,res:1.9}));
const VP=[[566,1046],[492,1056],[398,1016],[322,950],[262,884]],ves4=free([230,850,600,1090],c=>{vesselTube(c,VP,t=>lerp(30,40,t),'#3f6fbe',{free:1,lift:10});for(const[k,n,sd]of[[.22,3,1],[.5,4,3],[.78,3,5]]){const[x,y]=at1(smooth(VP),k);paintGerm(c,germArt(n,sd).map(([a,b])=>[x+a*.42,y+b*.34]),6.4,['#ffd07a','#e0732c','#7d2a10'])}},{key:'ves4',lift:12,res:1.6}),
 ves4b=free([230,850,600,1090],c=>{const q=smooth(VP),n=q.length;for(const[a,b]of[[0,.2],[.8,1]])vesselTube(c,q.slice(Math.floor(a*n),Math.ceil(b*n)).filter((_,i,z)=>i%4===0||i===z.length-1),34,'#3f6fbe',{free:1,lift:10});const s=G.strip(VP,t=>lerp(30,40,t));c.save();c.setLineDash([13,10]);for(const[d,k,w]of[[2,'#1c0d02',5],[0,'#d9e6ff',3.6]]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y+d):c.moveTo(x,y+d));c.closePath()}c.stroke()}c.restore()},{key:'ves4b',lift:8,res:1.6}),
 q4=free([-60,-60,60,66],c=>{cut(c,G.ellipse(0,0,52,52,60),{color:'gold',lift:0,free:1,th:6,rough:.4,rim:1.6});cut(c,G.ellipse(0,0,43,43,60),{color:'#fff6dd',to:'#eed3a0',lift:3,rough:.3});word(c,'?',0,27,78,{color:'#8c1f27',w:800})},{x:398,y:1004,lift:18,res:2});
B4.add(edge4,bb,vig4,ves4,ves4b,RT,val4,q4,card4,rule,ci,one4,bead4);
P4.add(A4,B4);
{const T=B.b5.t0-.3,ex=A('b5','extractions')-.08,su=A('b5','surgery')-.12,dr=A('b5','drove')-.08,y4=A('b5','2024')-.3,ma=A('b5','meta')-.05,no=A('b5','no')-.06,ln=A('b5','link')-.1,bt=A('b5','between')-.02,rc=A('b5','root')-.05,ca=A('b5','canals')-.04,en=A('b5','endocarditis')-.05;
 P4.from(T,{y:980},.5,'soft').sfx(T,'slide',.8);P3.hide(T+.5);
 // out it comes: rock, then lift
 X4.to(ex-.16,{rot:5},.14,'io').to(ex-.02,{rot:-6},.16,'io').to(ex+.14,{y:-182,rot:-3},.42,'back');S.sfx(ex+.1,'pop',.9);X4.sway({rot:.8,period:2.6});
 wound.set(-1e8,{a:0}).to(ex+.13,{a:1},.08);
 S.sfx(ex+.3,'thud',.5);
 {const[ax,ay]=U4(HNG,-50),[bx,by]=U4(192,-62),[cx,cy]=U4(214,250),[dx,dy]=U4(207,110);scal.set(-1e8,{x:ax,y:ay,rot:-40}).from(su-.5,{x:-80,y:ay-260,a:0},.26,'soft').to(su-.22,{x:bx,y:by},.2,'io').to(su,{x:cx,y:cy,rot:-36},.3,'io').to(su+.46,{x:dx,y:dy,rot:-40},.4,'io');S.sfx(su-.2,'snip',.6);S.sfx(su,'snip',.8)}
 bared.show(su+.2);fl1.show(su+.2).to(su+.22,{flip:88},.17,'in').hide(su+.39);fl2.t0=su+.39;fl2.set(-1e8,{flip:92}).to(su+.39,{flip:146},.34,'soft');S.sfx(su+.32,'tear',.5);retr.from(su+.6,{x:'-=160',y:'+=260'},.34,'soft').sfx(su+.8,'tick',.5);
 nEx.from(ex+.16,{s:.3,a:0},.3,'back').sfx(ex+.2,'pop',.5);nSu.from(su+.3,{s:.3,a:0},.3,'back').sfx(su+.18,'pop',.5);nDr.from(dr-.02,{s:.3,a:0},.36,'back').sfx(dr+.06,'pop',.8);
 A4.set(-1e8,{px:0}).to(T+.5,{s:1.05,x:44-.05*JX,y:-.05*JY},2.2,'sine');
 // the next sheet slides across
 B4.from(y4,{x:1330},.52,'io');A4.to(y4,{x:-430},.52,'io').hide(y4+.54);S.sfx(y4,'slide',.8);
 rule.from(ma,{x:-1300},.5,'soft').sfx(ma,'slide',.6);
 one4.from(no-.06,{y:-260,a:0},.24,'in').sfx(no+.16,'tick',.9);
 ves4.set(-1e8,{wipe:1}).to(ln,{a:0},.3,'io');ves4b.from(ln-.04,{a:0},.3,'io');q4.from(ln+.06,{s:0,rot:-40},.4,'back').sfx(ln+.1,'pop',.7);
 ci.set(-1e8,{m:0,a:0}).to(bt,{a:1},.05).to(bt,{m:1},.5,'out').sfx(bt,'slide',.6);
 bead4.set(-1e8,{x:XM+2,y:1046,a:0}).to(rc-.06,{a:1},.1).to(rc+.02,{y:RY+108,x:XM},.36,'in').to(rc+.38,{y:RY+96},.1,'out').to(rc+.48,{y:RY+108},.12,'in');S.sfx(rc+.36,'drop',.9);
 card4.from(ca+.1,{s:.2,a:0,rot:-9},.42,'back').sfx(ca+.12,'pop',.8);val4.to(en,{amp:.08},.05).to(en+.9,{amp:.035},.2)}

// ================= picture 5: extreme close-up. One root tip fills the stage; gold marks what the guidelines name =================
const P5=grp({order:26}),A5=grp();
// drawn for this video: the last millimetres of a root in its socket. The canal narrows steadily to the constriction and ends in a small foramen just beside the tip
const ROOT5=[smooth([[262,440],[280,620],[324,780],[396,900],[468,975],[530,1022],[568,1032],[612,1018],[668,962],[718,872],[752,750],[768,620],[776,440]])];
const CAN5=smooth([[506,420],[508,620],[518,780],[538,890],[556,950],[568,990],[578,1040]]),CY5=945,cw5=y=>y<=CY5?lerp(11,50,Math.pow(clamp((CY5-y)/500),.9)):lerp(11,17,Math.pow(clamp((y-CY5)/88),1.2));
const rib5=(p,d=0)=>{const a=[],b=[];p.forEach((v,i)=>{const q=p[Math.max(0,i-1)],r=p[Math.min(p.length-1,i+1)],l=Math.hypot(r[0]-q[0],r[1]-q[1])||1,h=cw5(v[1])+d,nx=-(r[1]-q[1])/l,ny=(r[0]-q[0])/l;a.push([v[0]+nx*h,v[1]+ny*h]);b.unshift([v[0]-nx*h,v[1]-ny*h])});return[...a,...b]};
const bone5=K.boneBlock(S,{x:560,y:985,s:1,w:1330,h:1000,seed:11,marrow:false});
const dim5=free([-60,420,1200,1520],c=>{c.fillStyle='rgba(16,22,58,.30)';c.fillRect(-60,420,1260,1100);for(const[x,y,r,a]of[[-20,560,520,.6],[1120,560,520,.6],[0,1360,480,.6],[1090,1360,480,.6]])pool(c,x,y,r,'10,14,44',a)},{key:'dim5',lift:0,shadow:0,tex:0,res:.4});
const apex5=free([110,430,900,1120],c=>{cut(c,G.offset(ROOT5,66),{color:'#c89a5c',to:'#9a6a35',lift:9,free:1,rough:.8,rim:1.3,th:3});cut(c,G.offset(ROOT5,56),{color:'#fff3d6',to:'#e6c48c',lift:5,rough:.6,rim:1.3,th:2});
 // the ligament: one smooth band, with faint ties fixed at both ends
 hole(c,G.offset(ROOT5,31),{color:'#e59a8c',to:'#b85a56',depth:7,rough:.4,paint:q=>{const a=G.offset(ROOT5,1)[0],b=G.offset(ROOT5,31)[0],n=a.length;for(let i=6;i<n-6;i+=5){const p=a[i],e=b[Math.round(i/n*b.length)],e2=b.reduce((m,v)=>Math.hypot(v[0]-p[0],v[1]-p[1])<Math.hypot(m[0]-p[0],m[1]-p[1])?v:m,e);line(q,[p,e2],5,'#ffd0c2',.26)}}});
 cut(c,ROOT5,{color:'#e9d09a',to:'#c7a468',lift:6,rough:.5,rim:1.4,th:3});
 cut(c,G.offset(ROOT5,-15),{color:'#f6e2b6',to:'#dcbb80',lift:2,rough:.4,rim:1,th:0,paint:q=>{for(const[d,a]of[[-52,.2],[-90,.17],[-128,.14],[-166,.11]]){const o=G.offset(ROOT5,d)[0];if(o&&o.length>4)groove(q,o,2,a,'#8a5a26','#fff6e0')}pool(q,430,640,330,'255,250,230',.32);pool(q,720,900,260,'120,80,40',.2)}});
 cut(c,[rib5(CAN5,10)],{color:'#fdf2d6',to:'#e8cf9c',lift:2,rough:.3,rim:.9,th:0});
 hole(c,[rib5(CAN5,0)],{color:'#5a3428',to:'#24120e',depth:8,rough:.3,lip:'rgba(255,238,205,.5)',paint:q=>{const r=rng(5);for(let i=0;i<40;i++){const v=at1(CAN5,r()*.97),h=cw5(v[1])*.7;oval(q,v[0]+(r()-.5)*2*h,v[1],3+r()*5,2+r()*3,r()*3,r()>.5?'#8a5a44':'#1a0c0a',.45)}}})},{key:'apex5',lift:14,res:1.45});
const upTo=CAN5.filter(p=>p[1]<=CY5+2);
// a hand file that follows the curve down to the constriction and stops there
const fileA=pfree([420,410,620,970],(c,m)=>{const n=Math.max(3,Math.round(upTo.length*m)),p=upTo.slice(0,n),L=p.length;const w=t=>lerp(42,13,t),tb=tube(p.filter((_,i)=>i%3===0||i===L-1),w);cut(c,tb,{color:'steel',lift:7,free:1,th:3,rough:.1,rim:1.5,paint:q=>{for(let i=0;i<L-1;i+=3){const a=p[i],b=p[Math.min(L-1,i+3)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d,h=w(i/L)*.62;line(q,[[a[0]+nx*h,a[1]+ny*h],[b[0]-nx*h+(b[0]-a[0])*1.2,b[1]-ny*h+(b[1]-a[1])*1.2]],3.4,'#22345a',.75);line(q,[[a[0]+nx*h,a[1]+ny*h+5],[b[0]-nx*h+(b[0]-a[0])*1.2,b[1]-ny*h+(b[1]-a[1])*1.2+5]],2,'#ffffff',.85)}}})},{steps:22,lift:9,res:1.5});
// gold leaf laid along the canal wall
const goldCan=free([420,410,640,1060],c=>{cut(c,G.add([rib5(CAN5,11)],[rib5(CAN5,1)]),{color:'gold',lift:6,free:1,th:2.6,rough:.3,rim:1.4})},{lift:6,res:1.5,dir:'down'});
const RC=[572,1026],RR=150;
// the ring that closes round the periapical region: sewn gold braid
const ring5=S.dyn((c,t)=>{const q=E.io(clamp((t-ring5.t)/.62));if(q<=0)return;c.save();c.translate(...RC);const a0=-PI*.75,a1=a0+TAU*q;c.lineCap='butt';for(const[w,col,dx,dy,a]of[[30,'#0b0408',5,9,.5],[28,'#7a4a10',1.5,3,1],[26,'#cf9326',0,0,1],[17,'#f4ca5c',0,0,1],[7,'#fff3c6',-1,-1.6,.9]]){c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(dx,dy,RR,a0,a1);c.stroke()}c.globalAlpha=.6;for(let i=0;i<120;i++){const an=a0+i/120*TAU;if(an>a1)break;c.strokeStyle='#8a5614';c.lineWidth=2;c.beginPath();c.moveTo(cos(an)*(RR-11),sin(an)*(RR-11));c.lineTo(cos(an+.05)*(RR+11),sin(an+.05)*(RR+11));c.stroke()}c.globalAlpha=1;const h=[cos(a1)*RR,sin(a1)*RR];if(q<1){dot(c,h[0],h[1],19,'#fff3c6');dot(c,h[0],h[1],12,'#cf9326')}c.restore()},{});
const warm5=S.dyn((c,t)=>{const q=clamp((t-ring5.t-.3)/.4);if(q<=0)return;pool(c,RC[0],RC[1],RR+30,'255,205,110',.34*q,'screen')},{});
// big luggage labels: who says it, and the words they use
const tagTall=(big,lines,{red='#8c1f27',...o}={})=>free([-146,-150,146,136],c=>{cut(c,'M-138 -88 L-84 -140 L84 -140 L138 -88 L138 126 L-138 126Z',{color:'gold',lift:0,free:1,th:6,rough:.5,rim:1.6});cut(c,'M-127 -83 L-79 -129 L79 -129 L127 -83 L127 115 L-127 115Z',{color:'#fff4d6',to:'#ecd09a',lift:4,rough:.4});hole(c,G.ellipse(0,-108,11,11),{color:'#4a1530',depth:4,rough:0,lip:'rgba(207,147,38,1)'});word(c,big,0,-22,74,{color:red,w:800});lines.forEach((l,i)=>word(c,l,0,38+i*50,46,{color:'night',w:700,max:236}))},{lift:22,res:1.6,...o});
const ticket=(big,small,{w=400,...o}={})=>free([-w/2-8,-88,w/2+8,92],c=>{cut(c,`M${-w/2+38} -80 L${w/2} -80 L${w/2} 80 L${-w/2+38} 80 L${-w/2} 36 L${-w/2} -36Z`,{color:'gold',lift:0,free:1,th:6,rough:.5,rim:1.6});cut(c,`M${-w/2+43} -69 L${w/2-11} -69 L${w/2-11} 69 L${-w/2+43} 69 L${-w/2+11} 31 L${-w/2+11} -31Z`,{color:'#fff4d6',to:'#ecd09a',lift:4,rough:.4});hole(c,G.ellipse(-w/2+32,0,11,11),{color:'#4a1530',depth:4,rough:0,lip:'rgba(207,147,38,1)'});word(c,big,24,-6,70,{color:'#8c1f27',w:800});word(c,small,24,46,44,{color:'night',w:700,max:w-96})},{lift:22,res:1.6,...o});
const cord=(a,b,sag,o={})=>free([Math.min(a[0],b[0])-20,Math.min(a[1],b[1])-20,Math.max(a[0],b[0])+20,Math.max(a[1],b[1])+sag+20],c=>{const p=smooth([a,[lerp(a[0],b[0],.5),lerp(a[1],b[1],.5)+sag],b]);line(c,p.map(([x,y])=>[x+2,y+5]),7,'#1c0508',.45);line(c,p,6,'#a8701c');line(c,p,3.4,'#f4ca5c');for(const e of[a,b]){dot(c,e[0]+1,e[1]+3,10,'#4a2606',.6);dot(c,e[0],e[1],9,'#cf9326');dot(c,e[0]-2,e[1]-3,3.4,'#fff3c6')}},{lift:7,res:1.4,...o});
const cE=[466,690],tE=ticket('ESC','root canals',{x:200,y:716,w:372,rot:-3}),cdE=cord([52,722],cE,62),tA=tagTall('AHA',['periapical','region'],{x:914,y:952,rot:2}),cdA=cord([RC[0]+RR*.94,RC[1]-RR*.34],[914,846],36);
const v5=verdict(true,{x:236,y:1216,s:1.12}),pl5=free([-196,-84,196,90],c=>{cut(c,G.rrect(-188,-76,376,152,30),{color:'gold',lift:0,free:1,th:6,rough:.4,rim:1.6});cut(c,G.rrect(-178,-66,356,132,22),{color:'#22386c',to:'#0f1a3c',lift:3,rough:.4,rim:1})},{x:232,y:1216,lift:22,res:1.4});
const lamp5=free([-60,420,1200,1520],c=>{pool(c,562,960,520,'255,220,160',.34,'screen')},{key:'lamp5',lift:0,shadow:0,tex:0,res:.4});
A5.add(bone5,dim5,apex5,goldCan,fileA,warm5,lamp5,cdE,tE,ring5,cdA,tA,pl5,v5);P5.add(A5);
{const t=B.b6.t0-.3,cv=A('b6','covers')-.18,rt5=A('b6','root')-.06,nm=A('b6','name')-.05,ah=A('b6','AHA')-.06,pe=A('b6','periapical')-.1,rg=A('b6','region')-.04,x=B.b7.t0;
 // dive into the root tip above the rule
 const vx=565,vy=1040;P4.to(t,{s:3.6,x:560-3.6*vx,y:1000-3.6*vy},.6,'in');S.sfx(t,'whoosh',.9);P4.hide(t+.6);
 const k=q=>{const e=clamp((q-t)/.6);return e*e*e},ctr=q=>[lerp(vx,560,k(q)),lerp(vy,1000,k(q))],R=q=>q>=t+.57?2400:clamp((q-t-.1)/.5)**2*1050;
 clipGate(25.9,26.9,q=>{const[x,y]=ctr(q);return G.ellipse(x,y,R(q)*.82+1,R(q)+1,90)},t+.08,t+.62);
 S.dyn((c,q)=>{const[x,y]=ctr(q),r=R(q);c.save();for(const[w0,a,col]of[[70,.2,'#0e0408'],[40,.3,'#0e0408'],[14,1,'#cf9326'],[6,1,'#fff3c6']]){c.globalAlpha=a*clamp((t+.56-q)/.1);c.strokeStyle=col;c.lineWidth=w0;c.beginPath();c.ellipse(x,y,r*.82+2,r+2,0,0,7);c.stroke()}c.restore()},{order:26.95,hud:true}).show(t+.08).hide(t+.6);
 P5.show(t+.06);A5.set(-1e8,{s:1.16,x:-.16*560,y:-.16*1000}).to(t+.1,{s:1,x:0,y:0},1.1,'out').to(pe-.1,{s:1.045,x:-.045*620,y:-.045*1000},2.2,'sine');
 // file down the canal while the sentence runs, gold on "root canals"
 fileA.set(-1e8,{m:.22}).to(t+.7,{m:.62},.5,'io').to(cv+.1,{m:1},rt5-cv+.1,'io');S.sfx(t+.75,'tick',.5);S.sfx(rt5+.02,'tap',.6);
 goldCan.set(-1e8,{wipe:0}).to(rt5,{wipe:1},.55,'io').sfx(rt5,'slide',.6);
 tE.from(rt5+.16,{x:-260,rot:-24},.45,'soft').sfx(rt5+.3,'tap',.6);cdE.from(rt5+.42,{a:0},.16);tE.to(nm,{s:1.08},.14,'out').to(nm+.16,{s:1},.4,'spring');
 ring5.t=pe;S.sfx(pe,'slide',.6);S.sfx(pe+.55,'tick',.8);tA.from(ah,{x:1420,rot:22},.45,'soft').sfx(ah+.2,'tap',.6);cdA.from(pe+.3,{a:0},.16);tA.to(rg,{s:1.07},.14,'out').to(rg+.16,{s:1},.4,'spring');
 // both name it: the capsule covers this step
 pl5.from(cv-.14,{x:'-=460'},.36,'soft').sfx(cv-.1,'slide',.4);v5.drop(cv);v5.mark(rt5+.1)}

// ================= picture 6: a body in radiograph blue. Pacemaker, stent, new hip: the umbrella shuts =================
const P6=grp({order:27}),C6=grp(),C6a=grp(),H2=1040,SPX=372;
const xray6=free([-70,430,1150,2560],c=>{const g=c.createLinearGradient(0,430,0,2560);for(const[o,k]of[[0,'#0c1534'],[.22,'#1d3c70'],[.42,'#122550'],[.6,'#183465'],[.78,'#1f3f74'],[1,'#0b1330']])g.addColorStop(o,k);c.fillStyle=g;c.fillRect(-80,420,1240,2150);
 for(const[x,y,r,a]of[[470,980,620,.36],[430,1900,640,.34]])pool(c,x,y,r,'120,176,245',a,'screen');
 // lungs: two dark fields in stacked sheets
 for(const d of[-1,1])for(let i=0;i<3;i++){const X=v=>SPX+d*(v+i*22);cut(c,[smooth([[X(120),520+i*14],[X(330),560+i*14],[X(500),800],[X(560),1160],[X(520),1430-i*14],[X(260),1400-i*14],[X(150),1200],[X(110),860]],true)],{color:mix('#0f2048','#1a3569',i/2),to:'#0a1536',lift:9,rough:1.5,th:3,hi:.3,rim:1})}
 // ribs, back to front, then the spine
 for(let i=8;i>=0;i--){const y=560+i*103,w=t=>lerp(40,30,t);for(const d of[-1,1]){const p=d>0?[[SPX+34,y],[SPX+190,y-34],[SPX+420,y+16],[SPX+620,y+150],[SPX+720,y+320]]:[[SPX-34,y],[SPX-170,y-30],[SPX-330,y+26],[SPX-460,y+180]];cut(c,tube(p,w),{color:'#7aa2dc',to:'#2f5597',lift:9,rough:1,th:3,rim:1.2,hi:.5,a:.94,paint:q=>{const s=smooth(p);line(q,s.map(([a,b])=>[a,b-9]),5,'#cfe3ff',.30);line(q,s.map(([a,b])=>[a,b+10]),6,'#0c1c44',.35)}})}}
 for(let i=0;i<21;i++){const y=470+i*88,k=i>16?1.24:1;cut(c,`M${SPX-120*k} ${y+4} C${SPX-90} ${y-24} ${SPX-60} ${y-20} ${SPX-44} ${y-12} L${SPX+44} ${y-12} C${SPX+60} ${y-20} ${SPX+90} ${y-24} ${SPX+120*k} ${y+4} C${SPX+90} ${y+14} ${SPX+60} ${y+18} ${SPX+44} ${y+16} L${SPX-44} ${y+16} C${SPX-60} ${y+18} ${SPX-90} ${y+14} ${SPX-120*k} ${y+4}Z`,{color:'#6b95d3',to:'#2c5194',lift:6,rough:.8,th:2});cut(c,G.rrect(SPX-52*k,y-35,104*k,66,16),{color:'#9dc0ee',to:'#4470b2',lift:8,rough:.9,th:3,rim:1.3,paint:q=>{for(let j=0;j<4;j++)groove(q,[[SPX-60,y-22+j*14],[SPX+60,y-20+j*14]],1.2,.16,'#0c1c44','#dcebff')}});cut(c,`M${SPX-9} ${y-16} L${SPX+9} ${y-16} L${SPX+13} ${y+28} L${SPX} ${y+44} L${SPX-13} ${y+28}Z`,{color:'#c6dcf8',to:'#6d97d4',lift:4,rough:.5})}
 // collar bones
 for(const p of[[[SPX+66,706],[SPX+230,662],[SPX+430,676],[SPX+640,628],[SPX+800,610]],[[SPX-66,706],[SPX-210,664],[SPX-450,640]]])cut(c,tube(p,t=>50-16*sin(t*PI)),{color:'#a9caf2',to:'#4c7abd',lift:12,rough:1,th:4,rim:1.4,paint:q=>{const s=smooth(p);line(q,s.map(([a,b])=>[a,b-11]),5,'#eef6ff',.5)}});
 for(let i=0;i<70;i++){const y=430+i*31;line(c,[[-70,y],[1150,y+6]],1,'#bcd6ff',.05)}},{key:'xray6',lift:0,shadow:0,z:-60,res:1});
const h6=beating(grp({x:404,y:1160,s:1.06,px:0,py:0}),.03);h6.add(free(HBOX,c=>paintHeart(c,'bare',.55),{key:'heart6',res:1.5,lift:24}));
// the pacemaker: titanium can, clear header, two leads
const PMX=828,PMY=934;
const paintPace=c=>{const can=[smooth([[-178,-40],[-172,56],[-126,130],[-24,166],[92,152],[166,92],[188,0],[178,-86],[126,-112],[-138,-112]],true)];
 cut(c,G.tf(can,{}),{color:'#cbd7e6',to:'#6f84a4',lift:0,free:1,th:9,rough:.4,rim:2,edge:'#3a4a68'});cut(c,G.offset(can,-9),{color:'#f2f6fb',to:'#8fa2be',lift:4,rough:.3,rim:1.6});
 cut(c,G.offset(can,-22),{color:'steel',lift:3,rough:.3,rim:1.2,paint:q=>{const r=rng(2);for(let i=0;i<200;i++){const y=-110+r()*280,x=-190+r()*300;line(q,[[x,y],[x+60+r()*120,y]],1,r()>.5?'#ffffff':'#4a5f84',.2)}const z=[[-150,34],[-92,34],[-78,20],[-64,34],[-50,34],[-40,48],[-24,-62],[-6,92],[8,34],[34,34],[52,14],[72,34],[150,34]];groove(q,z,9,.75,'#22345a','#ffffff');line(q,z,3,'#7fc3ff',.9)}});
 cut(c,G.smooth([[-146,-104],[-160,-150],[-126,-184],[40,-190],[122,-172],[138,-104]]),{color:'#cfe6fb',to:'#6f9fd2',lift:7,free:1,th:5,rough:.4,rim:1.8,hi:.8,paint:q=>{for(const y of[-160,-128]){cut(q,G.rrect(-150,y-11,190,22,8),{color:'#24406f',to:'#122448',lift:0,th:0,rough:.2});cut(q,G.rrect(-96,y-9,30,18,4),{color:'gold',cyl:'y',lift:2,rough:0});cut(q,G.rrect(-10,y-9,30,18,4),{color:'gold',cyl:'y',lift:2,rough:0});for(let i=0;i<5;i++)line(q,[[-58+i*9,y-9],[-54+i*9,y+9]],3,'#d5dfeb',.9)}for(const x of[70,102]){cut(q,G.ellipse(x,-146,13,13),{color:'steel',lift:3,rough:0});line(q,[[x-7,-150],[x+7,-142]],3,'#22345a')}line(q,[[-120,-176],[30,-181]],5,'#ffffff',.7)}})};
const pace=grp({x:PMX,y:PMY,s:1});const loop6=free([-250,-60,240,230],c=>{for(const d of[0,20]){const p=[];for(let a=-10;a<=205;a+=9)p.push([(214-d)*cos(a*PI/180)-6,(196-d)*sin(a*PI/180)+4]);cut(c,tube(p.filter((_,i)=>i%2===0),13),{color:'#eef3fb',to:'#8ea3c4',lift:6,free:1,th:3,rough:.3,rim:1.3})}},{key:'loop6',lift:14,res:1.3});
pace.add(loop6,free([-210,-205,215,190],paintPace,{key:'pace',lift:30,res:1.7}));
const LD=[[[670,774],[598,704],[476,662],[334,684],[254,752],[238,850]],[[670,806],[604,734],[480,692],[350,712],[276,768],[256,856]]];
const lead6=free([190,600,700,900],c=>{for(const p of LD){cut(c,tube(p,13),{color:'#f6f9ff',to:'#9db0cf',lift:9,free:1,th:3,rough:.2,rim:1.4,paint:q=>{const s=smooth(p);for(let i=0;i<s.length;i+=2)line(q,[[s[i][0]-6,s[i][1]-6],[s[i][0]+6,s[i][1]+6]],1.4,'#33507f',.4)}})}},{lift:16,res:1.4});
const spark6=S.dyn((c,t)=>{const ph=((t*BEAT)%1+1)%1,u=clamp(1-ph/.30);if(ph>.36)return;for(const p of LD){const q=smooth(p),v=at1(q,1-u);pool(c,v[0],v[1],54,'255,226,130',.95,'screen');dot(c,v[0],v[1],7,'#fff8d8')}},{});
// loupe over the coronary artery: the stent opens
const st6=pfree([-130,-130,130,130],(c,m)=>{const h=lerp(20,60,m);c.save();path(c,G.ellipse(0,0,122));c.clip();c.fillStyle='#8a2c38';c.fillRect(-140,-140,280,280);c.rotate(-.32);
 for(let i=0;i<15;i++){const y=-190+i*27;cut(c,tube([[-190,y+8*sin(i)],[-60,y-8],[60,y+9],[190,y]],28),{color:mix('#c14a4b','#e8806f',(i%3)/3),to:'#7a212d',lift:4,rough:.8,rim:.8})}
 const W=x=>78+5*sin(x/60),lum=x=>h+(1-m)*8*cos(x/34)+2*sin(x/19);const xs=[...Array(41)].map((_,i)=>-190+i*9.5);
 cut(c,[[...xs.map(x=>[x,-W(x)]),...xs.slice().reverse().map(x=>[x,W(x)])]],{color:'#e2574b',to:'#a42c34',lift:9,rough:.6,th:3,rim:1.4});
 cut(c,[[...xs.map(x=>[x,-W(x)+13]),...xs.slice().reverse().map(x=>[x,W(x)-13])]],{color:'#ffe0a6',to:'#d9a24c',lift:4,rough:1.2,rim:1.2,paint:q=>{const r=rng(3);for(let i=0;i<90;i++)oval(q,-190+r()*380,(r()>.5?1:-1)*(30+r()*36),3+r()*7,2+r()*4,r()*3,r()>.5?'#fff3cf':'#c07f35',.5)}});
 hole(c,[[...xs.map(x=>[x,-lum(x)]),...xs.slice().reverse().map(x=>[x,lum(x)])]],{color:'#8c1722',to:'#3a0710',depth:9,rough:.4,paint:q=>{const r=rng(9);for(let i=0;i<26;i++){const x=-180+r()*360,y=(r()*2-1)*h*.8;oval(q,x,y,11,6.5,r(),i%3?'#d8323b':'#ff7d6a',.8);oval(q,x-3,y-2,4,1.8,r(),'#ffd2c4',.6)}}});
 for(const back of[1,0])for(const dir of[-1,1])for(let k=0;k<8;k++){let seg=[];const fl=()=>{if(seg.length>1){if(back)line(c,seg,3.4,'#5c6f92',.8);else{line(c,seg.map(([x,y])=>[x+1.4,y+3]),6,'#1c0508',.5);line(c,seg,5.4,'#c4d1e3');line(c,seg.map(([x,y])=>[x-.8,y-1.2]),2,'#ffffff',.95)}}seg=[]};for(let x=-168;x<=168;x+=5){const th=dir*x/lerp(28,52,m)+k*TAU/8,z=sin(th);if((z>0)===!back)seg.push([x,(h-2)*cos(th)]);else fl()}fl()}
 c.restore()},{steps:12,lift:0,shadow:0,res:1.7});
const loupe6=grp({x:636,y:1196});loupe6.add(st6,free([-142,-142,142,142],c=>{cut(c,G.add(G.ellipse(0,0,136,136,90),G.ellipse(0,0,116,116,80)),{color:'gold',lift:0,free:1,th:6,rough:.2,rim:1.7});cut(c,G.add(G.ellipse(0,0,130,130,90),G.ellipse(0,0,124,124,80)),{color:'#8a5614',lift:0,th:0,rough:0,rim:.4});c.save();c.globalAlpha=.5;c.strokeStyle='#ffffff';c.lineWidth=7;c.lineCap='round';c.beginPath();c.arc(0,0,102,PI*1.08,PI*1.42);c.stroke();c.restore()},{lift:26,res:1.6}));
const plP=plate('Pacemaker',{size:44,x:842,y:1082,rot:-2,res:1.5}),plS=plate('Stent',{size:44,x:872,y:1250,rot:2,res:1.5});
// ----- further down the same body: a new hip
const HPX=420,HPY=H2+896;
const sector=(R,r,a0,a1,n=44)=>{const p=[];for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n)*PI/180;p.push([R*cos(a),R*sin(a)])}for(let i=n;i>=0;i--){const a=lerp(a0,a1,i/n)*PI/180;p.push([r*cos(a),r*sin(a)])}return[p]};
const paintHip=c=>{const skin='M-620 -620 L330 -620 C420 -470 470 -260 474 -40 C478 260 420 560 400 860 L-620 860Z';cut(c,skin,{color:'#2d4682',to:'#15224a',lift:0,free:1,th:8,rough:1.4,rim:1.6});for(const[d,a,b]of[[14,'#6f8fcb','#33539a'],[30,'#22386c','#121d40']])cut(c,G.offset(G.svg(skin),-d),{color:a,to:b,lift:6,th:2,rough:1.1,rim:1});
 // muscle fans from the pelvis to the outer hip and down the thigh
 const fan=(A,Bb,n,c0,c1)=>{for(let i=n-1;i>=0;i--){const u=i/n,v=(i+1.3)/n,L=smooth(A.map((p,k)=>[lerp(p[0],Bb[k][0],u),lerp(p[1],Bb[k][1],u)])),R=smooth(A.map((p,k)=>[lerp(p[0],Bb[k][0],v),lerp(p[1],Bb[k][1],v)]));cut(c,[[...L,...R.reverse()]],{color:mix(c0,c1,u),to:mix(c0,'#2a0a18',.5),lift:5,th:1.6,rough:.9,rim:.9,paint:q=>{for(let j=1;j<6;j++)line(q,smooth(A.map((p,k)=>[lerp(p[0],Bb[k][0],lerp(u,v,j/6)),lerp(p[1],Bb[k][1],lerp(u,v,j/6))])),1.4,j%2?'#30060f':'#ffc9b4',.24)}})}};
 fan([[-160,-560],[60,-360],[250,-120],[318,70]],[[330,-560],[384,-330],[408,-120],[388,110]],7,'#b84a4c','#8a2c38');fan([[330,150],[318,330],[296,560],[290,860]],[[424,60],[416,300],[374,560],[360,860]],5,'#a8414a','#7a2432');fan([[-150,330],[-60,470],[20,640],[60,860]],[[-430,470],[-330,560],[-190,700],[-120,860]],7,'#a8414a','#7a2432');
 // femoral vessels and the fibres of the joint capsule
 for(const[p,w,k,b]of[[[[-70,150],[10,330],[46,560],[60,880]],40,'#3f6fbe','#cfe0ff'],[[[-24,150],[58,330],[90,560],[100,880]],30,'#c9302f','#ffc7b8']]){cut(c,tube(p,t=>w*(1-.2*t)),{color:k,to:dk(k,.4),lift:9,free:1,th:3,rough:.7,rim:1.3});line(c,smooth(p).map(([x,y])=>[x-w*.2,y]),5,b,.55);}
 {const cap=smooth([[150,-104],[214,-60],[286,30],[300,104],[262,190],[196,262],[96,268],[10,240],[-64,186],[-40,60],[60,-60]],true);cut(c,[cap],{color:'#c9787a',to:'#7a2f45',lift:9,free:1,th:4,rough:1,rim:1.4,paint:q=>{for(let i=0;i<46;i++){const a=lerp(-50,150,i/45)*PI/180,k=6*sin(i*1.7),p=smooth([[120*cos(a),120*sin(a)],[lerp(120*cos(a),236,.55)+k,lerp(120*sin(a),176,.55)-k],[238+k,176+k]]);line(q,p,i%3?1.8:3.4,i%3?'#3a0b1c':'#ffd9cd',i%3?.34:.38)}for(let i=0;i<7;i++){const a=lerp(-30,130,i/6)*PI/180;oval(q,206*cos(a)+10,206*sin(a)+10,26,9,a+1.57,'#f0a79c',.3)}}})}
 // pelvis cut open to its lattice
 const pel='M-640 -470 C-430 -560 -170 -520 10 -390 C110 -320 176 -230 196 -130 L150 -112 C110 -170 40 -196 -30 -190 C-130 -176 -196 -96 -192 6 C-186 100 -120 176 -30 190 C-60 260 -110 330 -190 392 C-300 470 -470 500 -640 500 Z',fo=G.blob(-300,300,96,70,{seed:4,amp:.05});cut(c,G.add(G.svg(pel),fo),{color:'#fbeccb',to:'#c99f62',lift:14,free:1,th:6,rough:1.1,rim:1.6});cut(c,G.add(G.offset(G.svg(pel),-9),G.offset(fo,8)),{color:'#efd6a4',to:'#c0935a',lift:3,rough:.7});c.save();path(c,G.add(G.offset(G.svg(pel),-22),G.offset(fo,22)));c.clip('evenodd');for(const q of latticeCells({x:-640,y:-560,w:860,h:1080},42,5,12)){let far=true;for(const[x,y]of q)if(Math.hypot(x+300,y-300)<(104+24)||Math.hypot(x,y)<206){far=false;break}if(far)hole(c,[q],{color:'#a8713a',to:'#5e3517',depth:6,rough:0,lip:'rgba(255,244,214,.65)'})}c.restore();
 // screws, cup and liner
 for(const a of[238,262]){c.save();c.rotate(a*PI/180);cut(c,'M170 -9 L286 -6 L300 0 L286 6 L170 9Z',{color:'steel',cyl:'y',lift:6,free:1,th:3,rough:.1});for(let i=0;i<13;i++)line(c,[[182+i*8,-10],[186+i*8,10]],2.6,'#33456b',.7);c.restore()}
 cut(c,sector(184,150,128,322),{color:'steel',lift:9,free:1,th:5,rough:.3,rim:1.6,paint:q=>{const r=rng(8);for(let i=0;i<520;i++){const a=(128+r()*194)*PI/180,d=165+r()*22;cut(q,G.ellipse(d*cos(a),d*sin(a),4.2,4.2,10),{color:'#d5dfeb',to:'#6f84a4',lift:1.6,rough:0,th:0,rim:.5})}}});cut(c,sector(151,114,131,319),{color:'#ffffff',to:'#cfd8e4',lift:6,free:1,th:3,rough:.3,rim:1.4});
 // thigh bone with the stem inside
 const fem='M146 244 C104 268 88 330 102 420 C116 540 120 680 118 880 L306 880 C308 680 322 500 352 350 C384 250 400 150 354 88 C322 54 280 66 262 108 C250 148 238 172 212 192 C188 214 168 232 146 244Z';cut(c,fem,{color:'#fbeccb',to:'#c99f62',lift:12,free:1,th:6,rough:1,rim:1.6});cut(c,G.offset(G.svg(fem),-10),{color:'#efd6a4',to:'#c0935a',lift:3,rough:.6});c.save();path(c,G.offset(G.svg(fem),-24));c.clip();for(const q of latticeCells({x:80,y:50,w:320,h:840},34,8,10))hole(c,[q],{color:'#a8713a',to:'#5e3517',depth:5,rough:0,lip:'rgba(255,244,214,.6)'});c.restore();
 cut(c,'M118 214 L214 118 C262 148 284 214 280 300 C274 430 252 560 232 700 L214 860 L196 860 C184 700 170 560 150 440 C138 360 126 290 118 214Z',{color:'steel',cyl:'x',lift:11,free:1,th:5,rough:.2,rim:1.8});cut(c,'M124 226 L212 138 C246 168 266 226 264 300 C262 344 258 380 252 416 L160 416 C148 350 134 290 124 226Z',{color:'#b3c2d8',to:'#7f93b0',lift:2,rough:.4,paint:q=>{const r=rng(5);for(let i=0;i<420;i++)dot(q,110+r()*170,130+r()*300,2.6,r()>.5?'#eef3fb':'#5a6e92',.6)}});
 cut(c,'M40 92 L92 40 L206 142 C210 166 172 206 146 206Z',{color:'steel',cyl:'x',lift:10,free:1,th:4,rough:.2,rim:1.6});
 cut(c,G.ellipse(0,0,112,112,90),{color:'#ffffff',to:'#7e92b0',lift:13,free:1,th:5,rough:.1,rim:2,edge:'#4c5f7e',paint:q=>{const g=q.createLinearGradient(-90,-110,80,110);for(const[o,v]of[[0,'#9fb3cf'],[.16,'#ffffff'],[.34,'#c3d0e2'],[.46,'#7388a9'],[.56,'#eef4fb'],[.7,'#9fb2cc'],[.86,'#4f6488'],[1,'#c4d1e2']])g.addColorStop(o,v);q.fillStyle=g;q.fillRect(-120,-120,240,240);oval(q,-44,-54,26,15,-.7,'#ffffff',.95);pool(q,40,60,90,'20,34,74',.45);pool(q,66,-20,46,'255,214,140',.35,'screen')}})};
const hip6=free([-500,-480,500,560],paintHip,{key:'hip6',x:HPX,y:HPY,lift:0,shadow:0,res:1.4});
const shine6=S.dyn((c,t)=>{const u=GET.call(shine6,'m',t);if(u<=0||u>=1)return;c.save();c.translate(HPX,HPY);path(c,G.ellipse(0,0,110));c.clip();c.rotate(-.5);c.fillStyle='rgba(255,255,255,.8)';c.fillRect(lerp(-190,170,u),-160,44,320);c.fillRect(lerp(-190,170,u)+58,-160,12,320);c.restore()},{});shine6.set(-1e8,{m:0});
const cold6=S.dyn((c,t)=>{const k=GET.call(cold6,'m',t);if(k<=0)return;c.save();c.globalCompositeOperation='multiply';c.globalAlpha*=k;c.fillStyle='#7f97cf';c.fillRect(-120,380,1320,2300);c.restore()},{});cold6.set(-1e8,{m:0});
const tJ=tagTall('ADA',['in general,','no'],{x:794,y:H2+1186,rot:-3}),cdJ=cord([786,H2+1080],[903,H2+792],10);
C6a.add(xray6);C6.add(h6,lead6,spark6,pace,loupe6,cold6,plP,plS,hip6,shine6,cdJ,tJ);const v6=verdict(false,{x:206,y:718,s:1.3}),v6b=verdict(false,{x:846,y:H2+748,s:1.1});C6.add(v6,v6b);P6.add(C6a,C6);
{const t=B.b7.t0-.52,pm=A('b7','Pacemakers'),sn=A('b7','stents')-.1,dn=A('b7',"don't")-.06,jo=A('b7','joints')-.32,yr=A('b7','2015')-.1,ge=A('b7','generally')-.05,no=A('b7','no')-.08;
 P6.from(t,{y:1000},.54,'soft').sfx(t,'slide',.8);P5.to(t,{y:'-=360'},.54,'out').hide(t+.56);
 pace.from(pm-.02,{s:1.16,rot:5},.5,'soft').sfx(pm+.05,'thud',.6);plP.from(pm+.36,{s:.4,a:0},.3,'back');
 loupe6.from(sn-.12,{s:0},.4,'back').sfx(sn-.05,'pop',.6);st6.set(-1e8,{m:0}).to(sn+.12,{m:1},.5,'out').sfx(sn+.14,'tick',.6);plS.from(sn+.24,{s:.4,a:0},.3,'back');
 // no antibiotic for these
 v6.drop(dn-.16);v6.mark(A('b7','qualify')-.08);cold6.to(dn+.05,{m:.34},.4,'io').to(jo+.1,{m:.10},.6,'io');
 // tilt down to the hip
 for(const g of[C6,C6a])g.to(jo,{y:-H2},.68,'io');S.sfx(jo,'whoosh',.6);shine6.to(jo+.6,{m:1},.7,'lin');
 tJ.from(yr-.08,{y:'-=520',rot:18},.46,'soft').to(yr+.42,{rot:-7},.3,'io').to(yr+.74,{rot:-3},.3,'io').sfx(yr+.2,'tap',.6);cdJ.from(yr+.1,{a:0},.2);tJ.to(ge,{s:1.07},.14,'out').to(ge+.16,{s:1},.4,'spring');
 v6b.drop(ge-.1);v6b.mark(no-.02)}

// ================= picture 7: the trial nobody has run. Patients split by chance into two groups; it stays an outline =================
const P7=grp({order:32}),C7=grp({px:540,py:985});
const ground7=free([-120,420,1200,1520],c=>blueGround(c,-120,1200,540,980,{a:'#3667b2',b:'#14264f'}),{key:'ground7',lift:0,shadow:0,res:.9});
// six patients in six dental chairs, seen from the front and a little above; three chairs to a group
const lerp2=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
const Q7=(u,v,h)=>[.92*u-.6*v,.26*u+.42*v-h],rq7=(p,k=.2)=>[smooth(p.flatMap((v,i)=>{const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length];return[[lerp(v[0],a[0],k),lerp(v[1],a[1],k)],[lerp(v[0],b[0],k),lerp(v[1],b[1],k)]]}),true)];
const LEA=['#f4ecd8','#c4b28a'],LEB=['#e6dcc2','#b09c72'];
const chair7=()=>free([-190,-390,100,80],c=>{
 cut(c,G.ellipse(-24,17,96,24,48),{color:'steel',lift:5,free:1,th:5,rough:.2,rim:1.4});cut(c,G.rrect(-42,-108,36,124,8),{color:'steel',lift:3,th:2,rough:.2,rim:1.2});
 // leg rest, seat, back, headrest: cream leather with a gold edge
 const pad=(p,col,lift=5)=>{cut(c,G.offset(rq7(p),5),{color:'gold',lift,free:1,th:3,rough:.3,rim:1.2});cut(c,rq7(p),{color:col[0],to:col[1],lift:2,th:2,rough:.4,rim:1.4})};
 pad([Q7(-50,98,108),Q7(50,98,108),Q7(48,205,44),Q7(-48,205,44)],LEB);
 pad([Q7(-58,-4,112),Q7(58,-4,112),Q7(58,96,112),Q7(-58,96,112)],LEA);
 pad([Q7(-58,-48,306),Q7(58,-48,306),Q7(60,0,118),Q7(-60,0,118)],LEA,7);
 line(c,[Q7(0,-44,292),Q7(0,-6,132)],3,'#8a7648',.3);line(c,[Q7(-54,-20,200),Q7(54,-20,200)],3,'#8a7648',.22);
 pad([Q7(-32,-56,300),Q7(32,-56,300),Q7(30,-66,352),Q7(-30,-66,352)],LEB,6);
 for(const u of[-66,66]){cut(c,tube([Q7(u,36,118),Q7(u,36,170)],()=>9),{color:'steel',lift:2,th:1.5,rough:.2,rim:1});cut(c,tube([Q7(u,-6,174),Q7(u,76,174)],()=>12),{color:'#33487c',to:'#16244c',lift:4,th:2.4,rough:.3,rim:1.2})}},{key:'chair7',lift:16,res:1.3});
const SK7={light:['#f6cfae','#d49a78'],tan:['#e2ad80','#b47a52'],brown:['#b87c54','#8a5234'],deep:['#8a5638','#5c3420']},HR7={brown:'#5a3320',black:'#1c1a26',grey:'#a9adb8'};
const patient7=([skin,hair,hc,cl],i)=>free([-170,-400,100,60],c=>{const sk=SK7[skin],hcol=HR7[hc],limb=(p,w,col,to,lift=3)=>cut(c,tube(p,w),{color:col,to,lift,th:2.4,rough:.4,rim:1.2}),tr=mix(cl,'#1a2244',.55),trd=mix(tr,'#000000',.35),cld=mix(cl,'#000000',.32);
 // far leg, far arm
 limb([Q7(-22,10,131),Q7(-24,96,136)],()=>40,tr,trd);limb([Q7(-24,90,136),Q7(-21,186,74)],t=>lerp(34,26,t),tr,trd);oval(c,...Q7(-21,204,74),24,13,-.5,'#1a1f38',1);
 limb([Q7(-46,-30,258),Q7(-62,10,186)],t=>lerp(30,25,t),cl,cld);limb([Q7(-62,6,186),Q7(-40,58,154)],t=>lerp(24,20,t),cl,cld);oval(c,...Q7(-36,66,152),12,10,.4,sk[1],1);
 // trunk
 const TT=[Q7(-44,-32,266),Q7(44,-32,266),Q7(34,10,122),Q7(-34,10,122)];cut(c,rq7(TT,.24),{color:cl,to:cld,lift:5,th:3,rough:.5,rim:1.4});
 // near leg, shoe
 limb([Q7(22,10,131),Q7(24,96,136)],()=>42,tr,trd,4);limb([Q7(24,90,136),Q7(21,186,74)],t=>lerp(35,27,t),tr,trd,4);oval(c,...Q7(21,205,74),25,14,-.5,'#1a1f38',1);oval(c,Q7(21,205,74)[0]-5,Q7(21,205,74)[1]-4,12,5,-.5,'#4a5478',.7);
 // neck, bib on its chain
 limb([Q7(0,-34,262),Q7(0,-40,292)],()=>24,sk[1],mix(sk[1],'#000000',.25),2);
 const BB=[Q7(-31,-27,252),Q7(31,-27,252),Q7(30,-9,182),Q7(-30,-9,182)];cut(c,rq7(BB,.14),{color:'#eef5ff',to:'#b6cbe8',lift:4,th:1.6,rough:.3,rim:1.3,paint:q=>{line(q,[lerp2(BB[0],BB[3],.2),lerp2(BB[1],BB[2],.2)],2,'#8aa3cc',.5)}});
 const n0=Q7(-20,-38,272),n1=Q7(20,-38,272);for(const[a,b]of[[BB[0],n0],[BB[1],n1]]){line(c,[a,b],2.6,'#dfe6f2',.95);oval(c,a[0],a[1],5,4,0,'#f4f7fc',1);oval(c,a[0],a[1],2.5,2,0,'#6a7896',1)}
 // near arm lies on the armrest
 limb([Q7(46,-30,258),Q7(62,10,186)],t=>lerp(31,26,t),cl,cld,5);limb([Q7(62,6,186),Q7(42,60,156)],t=>lerp(25,21,t),cl,cld,5);oval(c,...Q7(38,68,154),13,10,.4,sk[0],1);
 // head: a plain, calm face turned a little to its right
 const[hx,hy]=Q7(0,-42,318);
 if(hair==='long')cut(c,[smooth([[hx-34,hy-14],[hx-40,hy+34],[hx-30,hy+66],[hx-4,hy+56],[hx+30,hy+70],[hx+42,hy+36],[hx+36,hy-12],[hx,hy-40]],true)],{color:hcol,to:mix(hcol,'#000000',.3),lift:3,th:2,rough:.5,rim:1.2});
 if(hair==='bun')cut(c,G.ellipse(hx+16,hy-42,17,15,24),{color:hcol,to:mix(hcol,'#000000',.3),lift:3,th:2,rough:.5,rim:1.2});
 oval(c,hx+30,hy+4,6,10,.1,sk[1],1);
 cut(c,[smooth([[hx-27,hy-8],[hx-26,hy+12],[hx-17,hy+30],[hx-4,hy+38],[hx+12,hy+34],[hx+25,hy+18],[hx+30,hy-6],[hx+22,hy-30],[hx,hy-38],[hx-20,hy-28]],true)],{color:sk[0],to:sk[1],lift:4,th:2.4,rough:.4,rim:1.5,paint:q=>{pool(q,hx-12,hy-8,34,'255,244,226',.35);
  for(const ex of[-15,7]){line(q,smooth([[hx+ex-6,hy+2],[hx+ex,hy+4.5],[hx+ex+6,hy+2]]),2.4,'#2a1a14',.85);line(q,[[hx+ex-7,hy-8],[hx+ex+7,hy-9]],2.2,mix(hcol,'#3a2a20',.5),.7)}
  line(q,smooth([[hx-5,hy+4],[hx-8,hy+15],[hx-3,hy+17]]),1.8,mix(sk[1],'#000000',.35),.6);line(q,smooth([[hx-11,hy+25],[hx-4,hy+26.5],[hx+4,hy+25]]),2.2,'#8a3a34',.75)}});
 // hair
 const cap=hair==='curly'?[smooth([[hx-29,hy-6],[hx-33,hy-22],[hx-22,hy-38],[hx-6,hy-46],[hx+12,hy-45],[hx+28,hy-34],[hx+36,hy-16],[hx+34,hy+4],[hx+27,hy-10],[hx+16,hy-22],[hx-2,hy-25],[hx-18,hy-20]],true)]:[smooth([[hx-28,hy-8],[hx-29,hy-24],[hx-18,hy-37],[hx,hy-42],[hx+18,hy-38],[hx+30,hy-24],[hx+33,hy-2],[hx+29,hy+8],[hx+25,hy-10],[hx+14,hy-21],[hx-4,hy-22],[hx-20,hy-17]],true)];
 cut(c,cap,{color:hcol,to:mix(hcol,'#000000',.3),lift:3,th:2,rough:hair==='curly'?1.6:.5,rim:1.2,paint:q=>{for(let k=0;k<5;k++)line(q,smooth([[hx-22+k*11,hy-22],[hx-16+k*10,hy-34],[hx-6+k*8,hy-40]]),1.4,mix(hcol,'#ffffff',.35),.35)}})},{key:'pat7'+i,lift:12,res:1.3});
const LOOK=[['light','long','brown','#5a8fd0'],['brown','short','black','#d9a24a'],['tan','bun','grey','#a85468'],['deep','curly','black','#4a9a78'],['light','short','grey','#8a78c8'],['tan','long','black','#d0764e']];
const SP7=[[452,1000],[326,1066],[200,1132]],S7=.9,crowd7=grp(),ppl=[];
for(let k=0;k<3;k++)for(const g of[0,1]){const i=k*2+g,[x,y]=SP7[k],o={x:g?1080-x:x,y,s:S7,sx:g?-1:1},ch=grp(o),pg=grp(o);ch.add(chair7());const p=patient7(LOOK[i],i);pg.add(p);ppl.push(pg);crowd7.add(ch,pg)}
// the light over the chairs
const lamp7=free([-120,420,1200,1520],c=>{pool(c,540,930,560,'255,236,190',.26,'screen');for(const[x,y,r,a]of[[-40,560,420,.5],[1120,560,420,.5],[-20,1400,420,.55],[1100,1400,420,.55]])pool(c,x,y,r,'8,12,40',a)},{key:'lamp7',lift:0,shadow:0,tex:0,res:.4});
const head7=free([-150,-120,150,70],c=>{cut(c,G.rrect(-9,-120,18,90,6),{color:'steel',lift:3,th:2,rough:.2,rim:1});cut(c,G.ellipse(0,0,120,40,48),{color:'steel',lift:8,free:1,th:6,rough:.2,rim:1.6});cut(c,G.ellipse(0,10,96,24,40),{color:'#fff6d8',to:'#ffd98a',lift:1,th:0,rough:.2,rim:1,paint:q=>{for(const x of[-52,0,52])oval(q,x,10,17,11,0,'#ffffff',.9)}})},{x:540,y:640,s:.72,key:'head7',lift:26,res:1.3});
// a tray in front of each group: the capsule, and the dummy that looks like it
const tray7=(x,real,word)=>{const g=grp({x,y:1168}),t=free([-110,-52,110,64],c=>{cut(c,G.rrect(-6,10,12,52,4),{color:'steel',lift:2,th:2,rough:.2,rim:1});cut(c,G.ellipse(0,0,100,34,40),{color:'steel',lift:7,free:1,th:5,rough:.2,rim:1.6});cut(c,G.ellipse(0,-2,84,25,40),{color:'#e9eef8',to:'#aab8d2',lift:1,th:0,rough:.2,rim:1})},{key:'tray7',lift:18,res:1.4});g.add(t,real?capsule({x:0,y:-10,s:.9,rot:-8}):dummyCap({x:0,y:-10,s:.9,rot:8}));return g};
const trA=tray7(424,true),trB=tray7(656,false);
const hA=S.tag('Antibiotic',{x:168,y:676,size:44,color:'gold'}),hB=S.tag('Placebo',{x:928,y:676,size:44,color:'cream'});
const zero7=S.text('0',{x:292,y:1272,size:128,color:'yellow',lift:12}),zt7=S.text('randomized trials',{x:600,y:1276,size:58,color:'cream',lift:7});
C7.add(ground7,crowd7,lamp7,head7,trA,trB,hA,hB,zero7,zt7);P7.add(C7);
{const t=B.b8.t0-.34,rz=A('b8','randomized')-.08,tr=A('b8','trial')-.08,ts=A('b8','tested')-.06,wk=A('b8','works')-.05;
 P7.from(t,{x:1290},.5,'soft').sfx(t,'slide',.8);P6.to(t,{x:-340},.5,'out').hide(t+.5);
 // chance decides who gets which: the two trays come down, one to each group
 trA.from(rz,{y:'-=90',a:0},.3,'back').sfx(rz+.1,'tap',.5);hA.from(rz+.06,{y:'-=60',a:0},.32,'back');trB.from(tr,{y:'-=90',a:0},.3,'back').sfx(tr+.1,'tap',.5);hB.from(tr+.06,{y:'-=60',a:0},.32,'back');
 // it has never happened: the patients are gone, six chairs stay empty, the count is nought
 ppl.forEach((p,i)=>p.exit(ts-.06+i*.03,{y:'-=26',a:0},.3,'in'));S.sfx(ts,'slide',.4);zero7.from(ts+.04,{s:2,a:0},.34,'in').sfx(ts+.34,'thud',.9);zt7.from(ts+.3,{x:'+=60',a:0},.32,'soft');zero7.to(wk,{s:1.12},.14,'out').to(wk+.16,{s:1},.4,'spring')}

// ================= picture 8: a head in section chews; every bite sends more bacteria into the blood than one dental visit =================
const P8=grp({order:34}),JP=[404,884],B8=B.b8;
const sky8=free([-120,420,1200,1540],c=>{const g=c.createLinearGradient(0,420,0,1500);g.addColorStop(0,'#101a40');g.addColorStop(.55,'#24427f');g.addColorStop(1,'#101a38');c.fillStyle=g;c.fillRect(-120,410,1340,1140);const r=rng(6);
 // plain blue rings of cut paper
 for(let i=0;i<6;i++){const R=1000-i*130;cut(c,G.ellipse(540,1010,R*.86,R,90),{color:mix('#16245a','#4d79c4',i/6),to:mix('#101a40','#2f569c',i/6),lift:12,free:1,rough:1.6,th:3,rim:1,hi:.35})}},{key:'sky8',lift:0,shadow:0,z:-160,s:1.08,px:540,py:960});
const skin8=['#c98058','#8a4a35'];
// back layer: neck with its opened vessels, nape and hair
const neck8=free([-140,420,960,1560],c=>{cut(c,G.svg('M60 700 C40 860 70 1000 150 1110 C190 1200 170 1380 130 1560 L640 1560 C600 1430 590 1330 612 1216 L620 900 Z'),{color:mix(skin8[0],'#5a2a2a',.35),to:'#4a2230',lift:0,free:1,th:7,rough:1.2,rim:1.6});
 cut(c,G.svg('M250 1010 C300 1100 290 1300 262 1560 L560 1560 C536 1420 530 1290 556 1170 L520 1010Z'),{color:'#7a2433',to:'#3a0f1f',lift:-0,th:0,rough:1.2,paint:q=>{for(let i=0;i<13;i++){const x=262+i*24;cut(q,tube([[x,1000],[x-10,1200],[x-22,1560]],20),{color:mix('#b84a4c','#d9756a',(i%3)/2),to:'#6a1c2a',lift:4,rough:.8,th:1.4,rim:.8})}}});
 const g=G.svg('M250 1010 C300 1100 290 1300 262 1560 L560 1560 C536 1420 530 1290 556 1170 L520 1010Z');c.save();c.beginPath();c.rect(-140,990,1100,600);c.clip();cut(c,G.add(G.offset(g,10),g),{color:'#e8a27a',to:'#a35c42',lift:5,free:1,th:3,rough:.8,rim:1.4});c.restore();
 vesselTube(c,[[396,1010],[380,1150],[352,1320],[330,1560]],46,'#d5493f',{free:1,lift:10})},{key:'neck8',lift:22,res:1.15});
// upper head: face, hair, ear, and a window that shows the upper jaw
const FACE='M905 966 C924 958 936 940 922 922 C914 912 912 906 930 902 C964 900 990 884 984 860 C972 826 934 786 908 742 C894 716 896 700 902 676 C912 640 908 590 884 540 C840 440 700 380 520 380 C280 380 90 520 66 740 C60 830 90 940 150 1010 L300 1010 L352 1010 C380 1010 404 1000 420 980 L432 900 C470 836 560 804 660 806 C760 806 840 850 868 916 Z';
const TU=[[874,34,62,'i'],[838,40,60,'i'],[796,46,64,'c'],[750,44,62,'p'],[705,44,60,'p'],[646,70,58,'m'],[575,70,56,'m'],[511,56,50,'m']],TL=[[866,30,54,'i'],[834,32,56,'i'],[798,40,60,'c'],[755,42,58,'p'],[711,46,56,'p'],[652,72,54,'M'],[577,72,52,'m'],[508,62,48,'m']];
// crown seen from the cheek: flat edge, one point, one cusp, two cusps, three on the lower first molar
// each tooth from the cheek side, crown and root in one piece: chisel incisors, a pointed canine, single-rooted premolars, two-rooted molars
const TSH={i:{c:[[-.42,0],[-.5,.5],[-.46,.9],[-.2,1.01],[.36,1],[.48,.86],[.5,.5],[.42,0]],r:[[[.36,-.4],[.24,-.95],[.1,-1.16],[-.1,-1.16],[-.24,-.95],[-.36,-.4]]]},
 c:{c:[[-.44,0],[-.5,.5],[-.42,.8],[-.1,1.03],[.1,1.03],[.42,.8],[.5,.5],[.44,0]],r:[[[.38,-.5],[.26,-1.2],[.1,-1.44],[-.1,-1.44],[-.26,-1.2],[-.38,-.5]]]},
 p:{c:[[-.46,0],[-.5,.5],[-.42,.84],[0,1.02],[.42,.84],[.5,.5],[.46,0]],r:[[[.38,-.45],[.26,-1.02],[.1,-1.22],[-.1,-1.22],[-.26,-1.02],[-.38,-.45]]]},
 m:{c:[[-.47,0],[-.5,.5],[-.46,.82],[-.27,1],[-.02,.84],[.25,1],[.46,.82],[.5,.5],[.47,0]],r:[[[.45,-.3],[.4,-.9],[.31,-1.1],[.2,-1.1],[.12,-.9],[.05,-.36]],[[-.05,-.36],[-.12,-.94],[-.2,-1.14],[-.31,-1.14],[-.4,-.94],[-.45,-.3]]]}};TSH.M=TSH.m;
const tooth8=(c,x,w,h,y0,up,sd,k)=>{const d=up?-1:1,T=TSH[k],q=([a,b])=>[x+w*a,y0+d*h*b],crown=[smooth(T.c.map(q),true)];
 for(const r of T.r){const s=[smooth([q([r[0][0],.12]),...r.map(q),q([r[r.length-1][0],.12])],true)];cut(c,G.offset(s,4),{color:'#d98a80',to:'#a85a56',lift:0,th:0,rough:.2,rim:.5});cut(c,s,{color:'#ecd9ae',to:'#cfae78',lift:1.5,th:0,rough:.3,rim:.8})}
 cut(c,crown,{color:'#fffdf6',to:'#e3d6b8',lift:5,th:2.4,rough:.3,rim:1.5,paint:z=>{pool(z,x-w*.16,y0+d*h*.35,w*.7,'255,255,255',.7);pool(z,x+w*.3,y0+d*h*.9,w*.6,'120,90,60',.24);if(k==='m'||k==='M')groove(z,smooth([[x-.02*w,y0+d*h*.86],[x-.02*w,y0+d*h*.62],[x,y0+d*h*.42]]),2.2,.28)}})};
// the gum: a narrow collar round each neck, with a papilla between neighbours
const collar8=(c,TT,x0,x1,y0,d,sd)=>{const m=[];for(let x=x0;x<=x1;x+=6){let y=y0-d*11;for(const[X,w]of TT)if(abs(x-X)<w/2)y=y0-d*11+d*15*(1-Math.pow(abs(x-X)/(w/2),2));m.push([x,y])}cut(c,[[...m,...m.slice().reverse().map(([x,y])=>[x,y0+d*30+3*sin(x/37)])]],{color:'#f0a0a6',to:'#b84f60',lift:4,free:1,th:2.4,rough:.5,rim:1.4,paint:q=>{const r=rng(sd);for(let i=0;i<150;i++)dot(q,x0+r()*(x1-x0),y0-14+r()*40,1.3,r()>.5?'#ffd3d4':'#8a2f42',.38)}})};
const upper8=free([20,360,1010,1120],c=>{
 // upper jaw bone and gum seen through the cheek window
 const bn=smooth([[884,866],[820,812],[700,780],[560,782],[468,824],[452,900],[500,926],[640,930],[780,928],[890,926]],true);cut(c,[bn],{color:'#fbeccb',to:'#cfa869',lift:0,free:1,th:3,rough:1,rim:1.3});c.save();path(c,G.offset([bn],-12));c.clip();for(const q of latticeCells({x:440,y:770,w:460,h:130},28,12,9))hole(c,[q],{color:'#a8713a',to:'#5e3517',depth:4,rough:0,lip:'rgba(255,244,214,.6)'});c.restore();
 TU.forEach(([x,w,h,k],i)=>tooth8(c,x,w,h,908,false,i,k));collar8(c,TU,474,896,908,1,4);
 // face
 cut(c,G.svg(FACE),{color:skin8[0],to:skin8[1],lift:16,free:1,th:8,rough:1,rim:2,edge:'#4a2230',paint:q=>{for(const[d,k,a]of[[16,'#e0a077',.55],[34,'#eab58c',.35]]){path(q,G.offset(G.svg(FACE),-d));q.save();q.globalAlpha=a;q.fillStyle=k;q.fill();q.restore()}pool(q,700,700,260,'255,214,170',.30);pool(q,764,790,96,'214,84,64',.34)}});
 cut(c,G.add(G.svg('M432 912 C470 836 560 800 660 800 C770 800 846 846 876 914 L866 920 C836 860 760 818 660 818 C566 818 482 850 446 916 Z')),{color:'#f2c39c',to:'#c98058',lift:4,free:1,rough:.7,rim:1.3});
 // temple muscle, cut open: the strips that close the jaw
 const tm=smooth([[470,742],[470,640],[540,566],[640,560],[700,620],[690,700],[620,760],[540,782]],true);hole(c,[tm],{color:'#7a2433',to:'#3a0f1f',depth:10,rough:.8,paint:q=>{for(let i=0;i<12;i++){const a=lerp(-168,-14,i/11)*PI/180;cut(q,tube([[565,790],[565+110*cos(a),770+120*sin(a)],[570+190*cos(a),760+250*sin(a)]],t=>lerp(12,34,t)),{color:mix('#b84a4c','#e07a6c',(i%3)/2),to:'#6a1c2a',lift:4,th:1.4,rough:.8,rim:.9})}}});cut(c,G.add(G.offset([tm],7),[tm]),{color:'#f2c39c',to:'#b56a48',lift:4,rough:.6,free:1,rim:1.4});
 // nose wing, lip, brow, closed eye
 cut(c,'M906 896 C880 892 868 868 884 850 C900 838 924 846 930 866',{color:'#d99268',to:'#a35c42',lift:4,rough:.4,rim:1.3});hole(c,G.ellipse(934,890,17,7),{color:'#4a2230',depth:3,rough:0});cut(c,'M868 924 C884 916 908 918 924 926 C938 940 926 958 905 966 C888 962 874 946 868 924Z',{color:'#d8564c',to:'#8c1f27',lift:5,free:1,th:3,rough:.4,rim:1.5});
 {cut(c,G.smooth([[752,694],[778,672],[816,664],[850,672],[872,692],[846,716],[812,726],[776,718]]),{color:'#dc9a72',to:'#a9634a',lift:5,free:1,th:3,rough:.4,rim:1.6,paint:q=>{for(const k of[0,1])groove(q,smooth([[766,690-k*9],[812,680-k*8],[860,688-k*9]]),1.8,.24)}});const e=smooth([[752,696],[778,719],[814,728],[848,717],[873,693]]);line(c,e.map(([x,y])=>[x+2,y+4]),9,'#4a2230',.4);line(c,e,7,'#3a1522');cut(c,'M738 640 C780 604 840 604 884 634 C842 626 790 630 748 656Z',{color:'#2b3766',to:'#151b3a',lift:5,rough:.6})}
 // hair in overlapping waves, ear, jaw pin seat
 for(let i=0;i<9;i++){const u=i/8,x0=lerp(800,60,u),p=[[lerp(860,250,u),lerp(520,470,u)],[lerp(640,150,u),lerp(500,520,u)],[lerp(500,80,u),lerp(560,700,u)],[lerp(452,120,u),lerp(700,900,u)],[lerp(440,190,u),lerp(800,1040,u)]];cut(c,tube(p,t=>lerp(92,46,t)),{color:mix('#3c4c86','#1c2550',(i%4)/3),to:'#0c1230',lift:7,free:1,th:3,rough:1,rim:1.3,hi:.5,paint:q=>{const s=smooth(p);for(let j=-3;j<=3;j++)line(q,s.map(([x,y])=>[x+j*9,y+j*3]),1.8,j%2?'#0a0f28':'#8fa8e8',.32)}})}
 const er='M300 800 C262 786 238 820 244 872 C250 926 284 970 312 964 C336 958 330 930 336 906 C348 872 352 818 300 800Z';cut(c,er,{color:'#d68d64',to:'#9a543c',lift:9,free:1,th:4,rough:.5,rim:1.7});hole(c,'M300 822 C274 814 262 838 266 872 C270 906 292 938 308 932 C316 924 304 904 312 886 C324 866 330 834 300 822Z',{color:'#a35c42',to:'#6d3426',depth:6,rough:.4});cut(c,'M298 842 C284 842 280 862 286 884 C292 902 304 908 306 894 C304 874 316 854 298 842Z',{color:'#d68d64',to:'#a35c42',lift:3,rough:.3});
 // the jaw joint, seen through a small window in front of the ear: the head of the mandible in its socket in the temporal bone, the disc between them
 hole(c,G.ellipse(408,882,62,60,50),{color:'#7a2433',to:'#3a0f1f',depth:9,rough:.4,paint:q=>{cut(q,[smooth([[330,806],[486,806],[486,872],[470,892],[452,884],[440,862],[424,848],[404,842],[384,848],[370,864],[358,884],[344,892],[330,880]],true)],{color:'#fbeccb',to:'#c99f62',lift:5,th:2,rough:.5,rim:1.2,paint:z=>{const r=rng(7);for(let i=0;i<26;i++)oval(z,336+r()*146,808+r()*30,3+r()*4,2+r()*3,r()*3,'#a8713a',.5)}});
  cut(q,[smooth([[380,950],[388,912],[378,886],[386,868],[404,860],[422,868],[430,886],[428,912],[440,950]],true)],{color:'#fff3d6',to:'#d2aa6c',lift:5,th:2,rough:.4,rim:1.3});
  cut(q,tube([[364,880],[380,860],[404,851],[428,859],[446,878]],t=>6+9*Math.pow(abs(t-.5)*2,1.5)),{color:'#e6eefa',to:'#9fb3d4',lift:2.5,th:1.2,rough:.3,rim:1})}});cut(c,G.add(G.ellipse(408,882,70,68,50),G.ellipse(408,882,62,60,50)),{color:'#f2c39c',to:'#b56a48',lift:4,rough:.5,free:1,rim:1.4})},{key:'upper8',lift:26,res:1.35});
// lower jaw, one piece on the pin
const jaw8=grp({px:JP[0],py:JP[1]});const LB='M392 850 C372 862 376 896 396 908 C400 980 420 1060 470 1120 C520 1176 640 1196 760 1190 C840 1186 886 1160 892 1110 C894 1076 884 1050 880 1030 L880 1012 L500 1012 C470 1000 452 960 448 912 C444 880 420 842 392 850Z';
jaw8.add(free([330,820,980,1300],c=>{
 cut(c,G.svg(LB),{color:'#fbeccb',to:'#c99f62',lift:0,free:1,th:6,rough:.9,rim:1.6});c.save();path(c,G.offset(G.svg(LB),-15));c.clip();for(const q of latticeCells({x:380,y:850,w:530,h:360},31,15,10))hole(c,[q],{color:'#a8713a',to:'#5e3517',depth:5,rough:0,lip:'rgba(255,244,214,.6)'});c.restore();
 {const n=[[470,1000],[520,1110],[660,1146],[800,1120]];cut(c,tube(n,24),{color:'#5a1c22',lift:0,th:0,rough:.4});vessel(c,n,9,'#d5493f');vessel(c,n.map(([x,y])=>[x,y+8]),6,'#f2bf47',{hi:'#fff3c6'})}
 TL.forEach(([x,w,h,k],i)=>tooth8(c,x,w,h,1034,true,i+3,k));collar8(c,TL,470,892,1034,-1,5);
 // chin and lower lip
 cut(c,G.svg('M868 1000 C890 990 922 998 930 1014 C934 1034 912 1044 904 1056 C900 1078 928 1096 926 1134 C922 1182 880 1214 820 1222 C720 1236 590 1230 500 1190 C474 1176 456 1152 450 1122 L486 1112 C510 1138 532 1152 560 1160 C680 1172 800 1162 838 1120 C862 1090 872 1050 868 1000Z'),{color:skin8[0],to:skin8[1],lift:14,free:1,th:7,rough:1,rim:2,edge:'#4a2230',paint:q=>pool(q,880,1120,90,'255,214,170',.4)});
 cut(c,'M866 1000 C886 988 920 992 932 1010 C930 1028 906 1034 888 1030 C874 1024 866 1014 866 1000Z',{color:'#d8564c',to:'#8c1f27',lift:5,free:1,th:3,rough:.4,rim:1.5});
},{key:'jaw8',lift:18,res:1.35}));
// the chewing muscle, from the cheekbone to the angle of the jaw
const mas8=free([410,820,620,1170],c=>{cut(c,[smooth([[458,838],[540,830],[606,842],[598,930],[566,1040],[532,1150],[440,1160],[424,1100],[436,960]],true)],{color:'#8a2c38',to:'#55141f',lift:7,free:1,th:3,rough:.8,rim:1.2});
  for(let i=5;i>=0;i--){const tp=[472+i*25,838],bt=[440+i*17,1154],p=[tp,[lerp(tp[0],bt[0],.5)+7,lerp(tp[1],bt[1],.5)],bt];cut(c,tube(p,t=>lerp(31,21,t)*(1+.14*sin(t*PI))),{color:mix('#b84a4c','#e07a6c',(i%3)/2),to:'#6a1c2a',lift:4,th:1.6,rough:.8,rim:1,paint:q=>{const s=smooth(p);for(const o of[-5,5])line(q,s.map(([x,y])=>[x+o,y]),1.4,o<0?'#ffc9b4':'#30060f',.24)}})}
  cut(c,[smooth([[462,836],[540,828],[606,840],[600,872],[548,892],[486,884],[458,864]],true)],{color:'#f6e0cf',to:'#caa090',lift:3,th:1.6,rough:.5,rim:1,a:.92})},{key:'mas8',lift:14,res:1.35,px:536,py:845});
const mou8=free([420,780,930,1240],c=>{const s=[smooth([[884,880],[700,800],[520,810],[440,900],[440,1040],[520,1140],[700,1180],[860,1150],[900,1040]],true)];cut(c,s,{color:'#6a1a28',to:'#2a0812',lift:0,free:1,th:0,rough:.6,paint:q=>{for(let i=0;i<9;i++)line(q,smooth([[440,830+i*38],[640,810+i*42],[900,850+i*36]]),2,'#b84a4c',.18)}})},{key:'mou8',lift:0,shadow:0});
const tong8=free([470,950,880,1150],c=>cut(c,G.smooth([[486,1130],[498,1020],[556,982],[670,968],[786,972],[846,990],[860,1020],[842,1062],[760,1112],[600,1136]]),{color:'#ee858a',to:'#9a3444',lift:0,free:1,th:4,rough:.6,rim:1.6,paint:q=>{const r=rng(3);for(let i=0;i<260;i++)dot(q,490+r()*370,970+r()*160,1.8,r()>.5?'#ffc3c0':'#8a2f42',.4);pool(q,640,990,200,'255,214,206',.4);groove(q,smooth([[520,1040],[660,1014],[830,1020]]),2,.2,'#7a2438','#ffd0cc')}}),{key:'tong8',lift:8,res:1.3});
// the apple, one bite smaller each time
const apple8=pfree([-170,-190,170,170],(c,m)=>{const o=[smooth([[0,-104],[52,-128],[112,-102],[136,-20],[112,72],[56,128],[0,118],[-56,128],[-112,72],[-136,-20],[-112,-102],[-52,-128]],true)];let cutS=o;const bites=[[-128,-30,52],[-120,46,50],[-84,-92,46]].slice(0,Math.round(m*3));c.save();const all=createCanvas(1,1);cut(c,o,{color:'#e2473f',to:'#7d1426',rad:[-40,-50,210],lift:0,free:1,th:7,rough:.6,rim:1.9,paint:q=>{for(let i=-7;i<=7;i++)line(q,smooth([[i*4,-112],[i*19,-20],[i*5,122]]),2,i%2?'#ffb09a':'#5a0d1c',.26);pool(q,-46,-52,80,'255,214,190',.65)}});cut(c,'M-6 -108 C-2 -140 8 -160 26 -176 L38 -170 C22 -152 14 -134 10 -106Z',{color:'#8a5432',to:'#4a2a1a',lift:5,free:1,th:3,rough:.4});cut(c,'M20 -140 C52 -176 104 -172 128 -146 C96 -124 52 -120 20 -140Z',{color:'#6fae6a',to:'#2f6b46',lift:7,free:1,th:3,rough:.5,rim:1.4,paint:q=>line(q,[[24,-142],[122,-148]],2.4,'#d4f2d6',.7)});c.restore();
 for(const[x,y,r]of bites){c.save();c.globalCompositeOperation='destination-out';for(let i=0;i<4;i++){c.beginPath();c.arc(x-14+i*5,y-r*.8+i*r*.55,r*.62,0,7);c.fill()}c.beginPath();c.arc(x-r*.7,y,r,0,7);c.fill();c.restore();c.save();c.globalCompositeOperation='source-atop';c.strokeStyle='#fff3d0';c.lineWidth=30;for(let i=0;i<4;i++){c.beginPath();c.arc(x-14+i*5,y-r*.8+i*r*.55,r*.62+6,-1.2,1.3);c.stroke()}c.restore()}},{steps:3,lift:24,res:1.4,x:1010,y:1030});
// the vein: fine branches from the gum margins of the lower chewing teeth join in front of the chewing muscle, cross the edge of the jaw and run down the neck.
// It bends with the jaw. The chains of cocci leave the gum margin and travel inside it.
const TRUNK=[[604,1128,1],[578,1180,1],[536,1240,.5],[492,1304,.12],[456,1420,0],[436,1590,0]],TRIB=[[[712,1049],[694,1090],[646,1118]],[[652,1050],[642,1088],[622,1116]],[[580,1050],[586,1088],[598,1112]]];
const onJaw=([x,y],a,k=1)=>{const dx=x-JP[0],dy=y-JP[1];return[lerp(x,JP[0]+dx*cos(a)-dy*sin(a),k),lerp(y,JP[1]+dx*sin(a)+dy*cos(a),k)]};
const flow8=[],R8=rng(38),run8=(t,tr,o={})=>flow8.push({t,tr,k:flow8.length%5,s:.9+R8()*.25,d:1.7+R8()*.6,off:(R8()-.5)*15,...o}),G8s=[0,1,2,3,4].map(i=>{const q=germ([2,3,3,4,2][i],i*2+1,7,'f');S.nodes.pop();return q});
const rain8=S.dyn((c,t)=>{const a=GET.call(jaw8,'rot',t)*PI/180,tk=TRUNK.map(([x,y,k])=>onJaw([x,y],a,k)),tb=TRIB.map(p=>[...p.map(v=>onJaw(v,a)),tk[0]]),sm=p=>smooth(p),A0=c.globalAlpha;c.save();c.lineCap=c.lineJoin='round';
 const stroke=(p,w,col,dx=0,dy=0,al=1)=>{c.globalAlpha=A0*al;c.strokeStyle=col;c.lineWidth=w;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy));c.stroke()},ST=sm(tk),SB=tb.map(sm);
 for(const p of SB)stroke(p,20,'#050a22',2,5,.4);stroke(ST,46,'#050a22',3,7,.42);
 for(const p of SB)stroke(p,17,'#1d3a7c');stroke(ST,42,'#1d3a7c');for(const p of SB)stroke(p,12,'#4a7ad0');stroke(ST,35,'#4a7ad0');
 for(const p of SB)stroke(p,3,'#bcd4ff',-3,-3,.7);stroke(ST,6,'#bcd4ff',-9,-4,.6);stroke(ST,8,'#16306a',10,4,.4);c.globalAlpha=A0;
 c.beginPath();for(const p of[...SB.map(q=>G.strip(q,15)[0]),G.strip(ST,38)[0]]){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.clip();
 for(const d of flow8){const u=(t-d.t)/d.d;if(u<0||u>1)continue;const p=[...SB[d.tr].slice(0,-1),...ST],v=.02+.96*E.sine(u),[x,y]=at1(p,v),[x2,y2]=at1(p,Math.min(1,v+.012)),m=G8s[d.k].bake(),inT=clamp((v-.16)/.08),an=Math.atan2(y2-y,x2-x),s=d.s*lerp(.62,1,inT);c.save();c.translate(x-sin(an)*d.off*inT,y+cos(an)*d.off*inT);c.rotate(an);c.scale(s,s);c.globalAlpha=A0*clamp(u*14)*clamp((1-u)*7);c.drawImage(m.face,m.x,m.y,m.w,m.h);c.restore()}c.restore()},{});
const nCh=S.tag('Every day',{x:222,y:706,size:56,color:'gold'}),nDe=S.tag('Dental visit',{x:238,y:706,size:56,color:'cream'});
const mir8=grp({x:1560,y:860,rot:-66});mir8.add(K.mirror(S,{x:0,y:0,s:.72}));
const G8=grp({px:520,py:1000}),HD8=grp({x:-44});HD8.add(neck8,mou8,tong8,jaw8,mas8,rain8,upper8,apple8,mir8);G8.add(sky8,HD8);P8.add(G8,nCh,nDe);
{const gd=A('b8','Guideline')-.16,ev=A('b8','everyday')-.08,ch=A('b8','chewing')-.04,cs=A('b8','causes')-.02,th=A('b8','than')-.06,de=A('b8','dentistry')-.06;
 P8.from(gd,{x:1290},.52,'soft').sfx(gd,'slide',.8);P7.to(gd,{x:-340},.52,'out').hide(gd+.54);
 G8.to(ev,{s:1.035},3.2,'sine');nCh.from(ev-.06,{s:.3,a:0},.32,'back').exit(de-.5,{a:0},.16);nDe.from(de-.24,{s:.3,a:0},.32,'back');
 const open=(t,a,d=.2)=>{jaw8.to(t,{rot:a},d,'io');mas8.to(t,{rot:a*.78},d,'io');tong8.to(t,{y:a*1.1-8,rot:a*.3},d,'io')};
 open(gd+.35,3.5,.4);open(ev-.36,12.5,.3);
 const bites=[ev+.02,ch+.10,cs+.12,th-.10];
 apple8.set(-1e8,{m:0}).from(gd+.3,{x:1500,rot:40},.6,'soft').to(ev-.3,{x:958,y:1006,rot:-8},.28,'io');
 bites.forEach((t,i)=>{open(t,0,.13);S.sfx(t+.1,i%2?'tap':'snip',.75);if(i<3){apple8.to(t+.1,{m:(i+1)/3},.01).to(t+.12,{x:1040,rot:6},.2,'out');if(i<2)apple8.to(bites[i+1]-.24,{x:958,rot:-8},.22,'io');open(bites[i+1]-.3,11,.24)}
  G8.to(t+.08,{y:7},.06,'out').to(t+.14,{y:0},.2,'spring');
  if(i<3)for(let j=0;j<11;j++)run8(t+.06+j*.05,j%3)});
 apple8.to(th+.1,{x:1500,rot:60},.4,'in');open(de-.3,6,.24);
 mir8.to(de-.36,{x:820,y:968,rot:-58},.32,'soft').to(de+.02,{x:790,y:988},.07,'in').to(de+.1,{x:818,y:966},.22,'out');S.sfx(de+.05,'tick',.9);run8(de+.1,0,{s:1.1,k:1,off:0})}

// ================= picture 9: the opening again. Four heart groups get the capsule; knee, pacemaker and stent usually do not =================
const P9=grp({order:40}),H9X=280,H9Y=968,H9S=1.24,K9X=940,K9Y=1050,K9S=.8;
const stamp=(c,n,o={},m)=>{const p=m!==undefined?n.bakeAt(m):n.bake(),L=o.lift??6;c.save();c.imageSmoothingQuality='high';c.translate(o.x||0,o.y||0);if(o.rot)c.rotate(o.rot*PI/180);c.scale(o.s||1,o.s||1);const sh=p.sh[0];if(sh&&L){c.save();c.globalAlpha*=.55;c.translate(L*.5,L);c.drawImage(sh.c,p.x-sh.p,p.y-sh.p,sh.w,sh.h);c.restore()}c.drawImage(p.face,p.x,p.y,p.w,p.h);c.restore()};
const heart4=free(HBOX,c=>{c.save();c.scale(1/HK,1/HK);c.translate(-HCX,-HCY);stamp(c,bare,{x:HCX,y:HCY,s:HK,lift:0});W.forEach((w,i)=>{c.save();c.translate(...WC[i]);stamp(c,w.back,{lift:4});
  if(i===0){c.save();c.translate(-85,-6);c.scale(.77,.77);stamp(c,w.valve.kids[0],{lift:2},0);stamp(c,w.valve.kids[1]);c.restore();stamp(c,w.ring);stamp(c,w.clip)}
  if(i===2){stamp(c,w.patch);stamp(c,w.sew,{lift:0})}
  if(i===3){c.save();c.translate(-74,22);c.scale(.4,.4);stamp(c,w.hrt);stamp(c,w.st);c.restore();stamp(c,w.lens.kids[0],{x:92,y:8,s:.84})}
  const r=goldRim.bake();stamp(c,{bake:()=>r});c.restore()});c.restore()},{lift:18,res:1.9});
const h9=beating(grp({x:H9X,y:H9Y,s:H9S}),.022),glow9=S.dyn((c,t)=>{const k=GET.call(glow9,'m',t);if(k<=.01)return;for(const[x,y]of WC)pool(c,(x-HCX)/HK,(y-HCY)/HK,104,'255,214,110',.55*k*(.6+.4*pulse(t)),'screen')},{});glow9.set(-1e8,{m:0});h9.add(heart4,glow9);
const chest9=free([-620,420,1330,1520],c=>chestArt(c,HX,-640,1350),{key:'chest1',lift:0,shadow:0,res:.9}),HG9=grp(),KG9=grp();HG9.add(chest9,h9);
const N9=knee({x:K9X,y:K9Y,s:K9S});N9.g.sway({rot:.4,period:5.4});
const pc9=grp({x:700,y:916,s:.6,rot:-6});pc9.add(free([-210,-205,215,190],paintPace,{key:'pace',lift:30,res:1.7}));
const lp9=free([-96,-46,96,46],c=>{const h=29,L=80;for(const back of[1,0])for(const dir of[-1,1])for(let k=0;k<7;k++){let seg=[];const fl=()=>{if(seg.length>1){if(back)line(c,seg,3.2,'#4d6188',1);else{line(c,seg.map(([x,y])=>[x+1,y+2.4]),5.6,'#1c2746',.7);line(c,seg,5,'#c9d5e6');line(c,seg.map(([x,y])=>[x-.7,y-1.2]),1.9,'#ffffff',.95)}}seg=[]};for(let x=-L;x<=L;x+=3){const th=dir*x/25+k*TAU/7,z=sin(th);if((z>0)===!back)seg.push([x+4*sin(th)*(back?-1:1),h*cos(th)]);else fl()}fl()}},{x:696,y:1136,rot:-5,s:1.36,lift:22,res:2.4});
KG9.add(free([534,420,1330,1520],c=>{blueGround(c,534,1330,846,1010)},{key:'ground1',lift:30,res:.9}),N9.g,pc9,lp9,free([526,396,554,1545],strip38(540),{key:'strip',lift:16}));
const v9a=verdict(true,{x:286,y:ROW}),v9b=verdict(false,{x:812,y:ROW});
const p9a=plate('Four heart groups',{size:46,color:'#ffd873',x:286,y:1294,res:1.5}),p9b=plate('Not routinely',{size:46,color:'#cfe0f5',x:812,y:1294,res:1.5});
P9.add(HG9,KG9,v9a,v9b,p9a,p9b);
{const t=B.b9.t0-.46,pr=A('b9','precaution')-.12,hs=A('b9','hearts')-.06,le=A('b9','least')-.06,inf=A('b9','infection')-.05,kn=A('b9','knee')-.10,us=A('b9','usually')-.07,dn=A('b9',"doesn't")-.06;
 P9.from(t,{y:-1000},.52,'soft').sfx(t,'slide',.8);P8.hide(t+.54);
 v9a.drop(pr);v9a.mark(hs+.1);glow9.to(hs,{m:1},.3).to(le,{m:1.5},.2).to(le+1.6,{m:.35},.8);p9a.from(hs+.02,{y:'+=90',a:0,rot:-6},.42,'soft').sfx(hs+.14,'tap',.6);
 h9.to(le,{amp:.06},.08).to(le+1.4,{amp:.022},.4);S.sfx(le,'thud',.6);v9a.cap.to(inf,{s:1.75},.16,'out').to(inf+.18,{s:1.45},.5,'spring');
 N9.glint(kn);N9.g.to(kn,{y:K9Y-16},.18,'out').to(kn+.2,{y:K9Y},.4,'bounce');v9b.drop(us);v9b.mark(dn);p9b.from(dn+.05,{y:'+=90',a:0,rot:6},.42,'soft').sfx(dn+.17,'tap',.6)}

S.coverAt=B.b2.t0-.46;S.coverCam={s:1.0,x:0,y:86};
};
