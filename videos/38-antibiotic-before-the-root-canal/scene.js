// One gold umbrella stands for antibiotic cover; the rain is chains of strep. It belongs over four kinds of heart, not over a new knee.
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

// ================= the umbrella: gold paper, eight ribs, a capsule on the front panel =================
// 0,0 is the middle of the open hem; m: 0 furled, 1 open, 2 pulled out of shape toward the right
const UR=245,UH=168,FAZ=[-90,-54,-18,18,54,90],BAZ=[-90,-62,-22,22,62,90];
const prof=(s,u)=>{const o=[sin(s*PI/2*.985),1-cos(s*PI/2)],q=[sin(PI*(s*.6+.07)),s];return[lerp(q[0],o[0],u),lerp(q[1],o[1],u)]};
const rib=(az,s,u,pull,back)=>{const k=sin(u*PI/2),R=lerp(25,UR,k),H=lerp(322,UH,u*u),sx=sin(az*PI/180),[X,Y]=prof(s,u),e=(back?30:-15)*k;let x=R*sx*X,y=-UH+H*Y+e*cos(az*PI/180)*Y;if(pull&&sx>0){const w=sx*X;x+=pull*285*Math.pow(w,1.35);y+=pull*(30*w*w-52*w*(1-w))}return[x,y]};
const hemK=(a,b,u,pull,back)=>{const p=rib(a,1,u,pull,back),q=rib(b,1,u,pull,back),d=Math.hypot(q[0]-p[0],q[1]-p[1])*.19*(back?.5:1)*(1-.55*pull)+3,o=[];for(let i=0;i<=12;i++){const t=i/12;o.push([lerp(p[0],q[0],t),lerp(p[1],q[1],t)-d*4*t*(1-t)*(u<.5?-.6:1)])}return o};
const side=(az,u,pull,back,n=16,s0=0)=>[...Array(n+1)].map((_,i)=>rib(az,lerp(s0,1,i/n),u,pull,back));
const paintCanopy=(c,m)=>{const u=clamp(m),pull=clamp(m-1),hem=[];for(let k=0;k<5;k++)hem.push(hemK(FAZ[k],FAZ[k+1],u,pull));
 const all=[[...side(-90,u,pull),...hem.flat(),...side(90,u,pull).reverse()]];
 cut(c,all,{color:'#c98a22',to:'#8f5a12',lift:0,free:1,th:5,rough:.4,edge:'#6d420d'});
 const tone=[['#e3a531','#bd7d1c'],['#ffe07c','#e8ae3b'],['#fbcf54','#dc9d2c'],['#f0ba42','#c98a20'],['#d6962a','#9f6916']];
 for(let k=0;k<5;k++){const a=side(FAZ[k],u,pull),b=side(FAZ[k+1],u,pull).reverse(),g=[[...a,...hem[k],...b]],w=G.bbox(g).w;
  cut(c,g,{color:tone[k][0],to:tone[k][1],lift:4,rough:.3,th:1.4,rim:.9});
  if(w>26){ // a second, lighter sheet inside each panel, embossed rings and a pierced border along the hem
   const mid=(FAZ[k]+FAZ[k+1])/2,in1=(s,f)=>{const q=rib(lerp(mid,FAZ[k],f),s,u,pull),r=rib(lerp(mid,FAZ[k+1],f),s,u,pull);return[q,r]},L=[],R=[],kk=.80;for(let i=0;i<=12;i++){const[q,r]=in1(lerp(.10,.80,i/12),kk);L.push(q);R.unshift(r)}
   const lo=[];for(let i=1;i<10;i++){const t=i/10,q=L[12],r=R[0];lo.push([lerp(q[0],r[0],t),lerp(q[1],r[1],t)-w*.13*4*t*(1-t)*(1-.5*pull)])}
   cut(c,[[...L,...lo,...R]],{color:mix(tone[k][0],'#fff2c4',.34),to:mix(tone[k][1],'#f7cf6b',.42),lift:2.4,rough:.3,rim:1,paint:q=>{for(const s of[.28,.42,.56,.70]){const p=[];for(let i=0;i<=10;i++){const t=i/10,[a1,b1]=in1(s,1);p.push([lerp(a1[0],b1[0],t),lerp(a1[1],b1[1],t)-w*.12*4*t*(1-t)])}groove(q,p,1.6,.3,'#7a4a0c','#fff7d8')}for(let i=-3;i<=3;i++){const p=[];for(let j=0;j<=10;j++)p.push(rib(mid+(FAZ[k+1]-mid)*i*.24,lerp(.1,.82,j/10),u,pull));line(q,p,1.1,'#8a560f',.22)}}});
   if(u>.6)for(let i=1;i<=6;i++){const t=i/7,a0=rib(FAZ[k],.905,u,pull),b0=rib(FAZ[k+1],.905,u,pull),r=Math.min(6.2,w*.042);hole(c,G.ellipse(lerp(a0[0],b0[0],t),lerp(a0[1],b0[1],t)-w*.155*4*t*(1-t)*(1-.5*pull),r*.8,r*1.15,16),{color:'#5a3409',depth:2.4,rough:0})}}
  line(c,hem[k].map(([x,y])=>[x,y-3.5]),2.6,'#fff0bd',.62)}
 for(let k=0;k<6;k++){const p=side(FAZ[k],u,pull);line(c,p.map(([x,y])=>[x+2.6,y+1]),6,'#5a3307',.32);line(c,p,4.6,'#a86c17',1);line(c,p.map(([x,y])=>[x-1.1,y-.8]),1.7,'#ffedb4',.85);const e=p[p.length-1];dot(c,e[0]+1.6,e[1]+2.4,6.4,'#4b2b08',.5);dot(c,e[0],e[1],5.8,'#c98f2f');dot(c,e[0]-1.6,e[1]-1.8,2.2,'#fff3cc')}
 if(pull>.04)for(let i=0;i<9;i++){const s=.30+i*.075,p=[];for(let j=0;j<=12;j++)p.push(rib(14+j*6.2,s,u,pull));line(c,p,2.6,'#6f430a',.42*pull);line(c,p.map(([x,y])=>[x,y+2.4]),1.6,'#fff3c8',.4*pull)}
 // light from the upper left over the whole dome
 c.save();path(c,all);c.clip();const g=c.createRadialGradient(-90*u,-UH+44,10,-60*u,-UH+70,260);g.addColorStop(0,'rgba(255,252,232,.55)');g.addColorStop(.5,'rgba(255,240,190,.06)');g.addColorStop(1,'rgba(60,26,2,.20)');c.fillStyle=g;c.fillRect(-300,-260,900,520);c.restore();
 cut(c,[[...Array(33)].map((_,i)=>{const a=i/32*TAU,r=lerp(13,25,u)+2.4*cos(a*8);return[r*cos(a),-UH+4+r*.52*sin(a)]})],{color:'#a86a16',to:'#6f430c',lift:3,rough:0,rim:1.1})};
const paintLining=(c,m)=>{const u=clamp(m),pull=clamp(m-1),h=[];for(let k=0;k<5;k++)h.push(hemK(BAZ[k],BAZ[k+1],u,pull,true));const sh=[[...h.flat(),...side(90,u,pull,true,14,.4).reverse(),...side(-90,u,pull,true,14,.4)]];
 cut(c,sh,{color:'#7a4c17',to:'#3a2009',lift:0,free:1,th:3,rough:.4});if(u<.4)return;
 c.save();path(c,sh);c.clip();for(let k=0;k<5;k++){const a=BAZ[k],b=BAZ[k+1];for(let i=1;i<5;i++){const p=side(lerp(a,b,i/5),u,pull,true,8,.3);line(c,p,1.4,'#e8b75c',.16)}}pool(c,-60,-20,240,'255,196,96',.28);c.restore();
 const run=[0,-UH+lerp(250,104,u)];for(const az of BAZ){const p=side(az,u,pull,true,10,.25);line(c,p.map(([x,y])=>[x+2,y+2]),5,'#1c0d02',.5);line(c,p,3.4,'#c9ced8',.95);const q=rib(az,.62,u,pull,true);line(c,[[run[0]+2,run[1]+3],[q[0]+2,q[1]+3]],4.6,'#1c0d02',.45);line(c,[run,q],3.2,'#dfe6ef',.95)}};
const umbrella=(o={})=>{const U={b:grp({...o}),f:grp({...o})};
 U.lin=pfree([-262,-190,552,190],paintLining,{steps:20,max:2,key:'lin',lift:10,res:1.7});
 U.shaft=free([-16,-UH-6,16,250],c=>{cut(c,G.rrect(-6.5,-UH,13,410,6),{color:'steel',cyl:'x',lift:0,free:1,th:2,rough:.2});cut(c,G.rrect(-11,-68,22,26,5),{color:'brass',cyl:'x',lift:3,rough:.2});cut(c,G.rrect(-10,150,20,16,4),{color:'brass',cyl:'x',lift:3,rough:.2})},{key:'shaft',lift:7,res:1.7});
 U.hook=free([-26,150,92,300],c=>{const p=[[0,160],[0,214],[4,250],[27,274],[56,262],[66,232]],s=tube(p,t=>lerp(23,19,t));cut(c,s,{color:'#8c2f2b',to:'#4e1419',lift:0,free:1,th:4,rough:.4});const q=smooth(p);for(let i=5;i<q.length-3;i+=7){const a=q[i],b=q[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/d,(b[0]-a[0])/d];line(c,[[a[0]+n[0]*8,a[1]+n[1]*8],[a[0]-n[0]*8,a[1]-n[1]*8]],1.8,'#2c070b',.45)}line(c,q.map(([x,y])=>[x-4.5,y-1.5]).slice(2,-3),3.2,'#ffc9ae',.55);cut(c,G.rrect(-13,156,26,12,4),{color:'gold',cyl:'x',lift:2,rough:.1})},{key:'hook',lift:9,res:1.7});
 U.b.add(U.lin,U.shaft,U.hook);
 U.tip=free([-12,-UH-52,12,-UH+8],c=>{cut(c,`M-7 ${-UH+6} L-4.5 ${-UH-34} C-4 ${-UH-46} 4 ${-UH-46} 4.5 ${-UH-34} L7 ${-UH+6}Z`,{color:'brass',cyl:'x',lift:0,free:1,th:2,rough:.1});cut(c,G.ellipse(0,-UH-22,8,3.6),{color:'gold',lift:2,rough:0})},{key:'tip',lift:6,res:1.7});
 U.can=pfree([-262,-232,552,176],paintCanopy,{steps:20,max:2,key:'can',lift:16,res:1.7});
 U.cap=free([-66,-32,66,32],c=>{cut(c,G.rrect(-60,-26,120,52,26),{color:'#e9f1fb',to:'#a9bfdf',lift:0,free:1,th:3.4,rough:.2});c.save();c.beginPath();c.rect(-70,-40,68,80);c.clip();cut(c,G.rrect(-60,-26,120,52,26),{color:'#d5483f',to:'#8c1f27',lift:0,th:0,rough:.2});c.restore();cut(c,G.rect(-4,-28,8,56),{color:'#f6fbff',to:'#c9d7ea',lift:3,rough:.1});line(c,[[-44,-13],[-14,-13]],6,'#ffd9cd',.8);line(c,[[14,-13],[42,-13]],6,'#ffffff',.95);for(let i=0;i<14;i++)dot(c,12+((i*37)%40),2+((i*23)%19),2.4,i%2?'#f2bf47':'#d9564c',.75)},{key:'cap',x:0,y:-84,s:.98,rot:-16,lift:8,res:2});
 U.f.add(U.tip,U.can,U.cap);
 for(const g of[U.b,U.f])g.sway({rot:1.5,y:3,period:4.2});
 U.to=(t,p,d,e)=>{U.b.to(t,p,d,e);U.f.to(t,p,d,e);return U};U.set=(t,p)=>{U.b.set(t,p);U.f.set(t,p);return U};U.show=t=>{U.b.show(t);U.f.show(t);return U};U.hide=t=>{U.b.hide(t);U.f.hide(t);return U};
 U.m=(t,m,d=.4,e='out')=>{U.can.to(t,{m},d,e);U.lin.to(t,{m},d,e);return U};
 U.open=(t,d=.42)=>{U.m(t,1,d,'out');U.cap.to(t+.04,{s:.98,a:1},.42,'spring');S.sfx(t,'whoosh',.8);return U};
 U.shut=(t,d=.3)=>{U.m(t,0,d,'io');U.cap.to(t,{s:0},.2,'in');S.sfx(t+d-.06,'snip',.7);return U};
 U.can.set(-1e8,{m:1});U.lin.set(-1e8,{m:1});return U};

// ================= the rain: chains of strep that bounce off gold paper =================
const germArt=(n,sd)=>{const g=[],r=rng(sd);let a=-.4+r()*.5,x=0,y=0;for(let i=0;i<n;i++){g.push([x,y]);a+=(r()-.5)*1.1;x+=cos(a)*23;y+=sin(a)*23}const mx=g.reduce((s,q)=>s+q[0],0)/n,my=g.reduce((s,q)=>s+q[1],0)/n;return g.map(([X,Y])=>[X-mx,Y-my])};
const paintGerm=(c,g,R=15,col=['#ff8f7c','#d8404a','#7d1426'])=>{g.forEach(([x,y],i)=>{cut(c,G.ellipse(x,y,R,R,30),{color:col[0],to:col[1],rad:[x-R*.35,y-R*.45,R*1.6],lift:i?3.5:0,free:i?0:1,th:2.6,rough:.5,edge:col[2],rim:.8});oval(c,x-R*.34,y-R*.42,R*.3,R*.2,-.6,'#fff1e6',.85);c.save();c.globalAlpha=.35;c.strokeStyle=col[2];c.lineWidth=1.3;c.beginPath();c.arc(x+R*.1,y+R*.12,R*.62,.2,1.9);c.stroke();c.restore()})};
const germ=(n,sd,R=15,key='g')=>{const g=germArt(n,sd),b=G.bbox([g]),q=free([b.x-R-3,b.y-R-3,b.x+b.w+R+3,b.y+b.h+R+3],c=>paintGerm(c,g,R),{key:key+n+'_'+sd+'_'+R,res:2,lift:8});return q};
const GERM=[[3,1],[2,2],[4,3],[1,4],[3,5],[5,6]].map(([n,s])=>{const q=germ(n,s);S.nodes.pop();return q});
const drops=[],R0=rng(38),US=[];
const drop=(t,x,y,o={})=>{const d={t,x,y,vx:0,vy:200,g:560,k:Math.floor(R0()*GERM.length),s:.8+R0()*.34,r:R0()*360,rv:(R0()-.5)*160,floor:1318,die:3,set:'a',...o};drops.push(d);return d};
// steady rain between two times over a range of x
const rain=(t0,t1,x0,x1,y,rate,o={})=>{const n=Math.round((t1-t0)*rate);for(let i=0;i<n;i++){const u=((i*.618)%1+R0()*.08)%1;drop(t0+(i+R0()*.7)/rate,lerp(x0,x1,u),typeof y==='function'?y(lerp(x0,x1,u)):y,{vx:(R0()-.5)*16,...o})}};
const settle=()=>{for(const d of drops){const pos=q=>[d.x+d.vx*q,d.y+d.vy*q+.5*d.g*q*q];d.end=d.t+d.die;let was=true;for(let q=0;q<d.die;q+=1/60){const[x,y]=pos(q),T=d.t+q;if(!d.noU)for(const U of US){const ux=GET.call(U.b,'x',T),uy=GET.call(U.b,'y',T),us=GET.call(U.b,'s',T),um=U.can.get('m',T);if(T>=U.b.t0&&T<U.b.t1&&um>.7){const w=UR*us,k=(x-ux)/w;if(abs(k)<.985){const top=uy-UH*us*Math.sqrt(1-k*k)-14;if(y>=top&&was){d.hit={q,x,y:top,vx:k*250+(k>=0?1:-1)*(40+R0()*70),vy:-(200+R0()*90)};d.end=T+.66;break}was=y<top}else was=y<uy}}if(d.hit)break;const fl=typeof d.floor==='function'?d.floor(x,T):d.floor;if(y>=fl){d.end=T+.2;d.land=T;break}}}};
const farRain=(n,x0,x1,y0,y1,{s=.42,a=.55,seed=5,v=330}={})=>S.dyn((c,t)=>{const r=rng(seed),A0=c.globalAlpha;for(let i=0;i<n;i++){const X=lerp(x0,x1,(i*.618+r()*.05)%1),k=Math.floor(r()*GERM.length),sp=v*(.8+r()*.5),ph=r(),h=y1-y0,q=((t*sp/h+ph)%1+1)%1,m=GERM[k].bake(),sc=s*(.75+r()*.5);c.save();c.globalAlpha=A0*a*Math.min(1,q*8,(1-q)*6);c.translate(X-q*30,y0+q*h);c.rotate(r()*6+t*(r()-.5));c.scale(sc,sc);c.drawImage(m.face,m.x,m.y,m.w,m.h);c.restore()}});
const drawRain=(set,order,scr)=>S.dyn((c,t)=>{const A0=c.globalAlpha;for(const d of drops){if(d.set!==set||t<d.t||t>=d.end)continue;const q=t-d.t;let x,y,a=clamp(q/.12),s=d.s,h=d.hit;if(h&&q>h.q){const w=q-h.q;x=h.x+h.vx*w;y=h.y+h.vy*w+540*w*w;a*=clamp((d.end-t)/.3)}else{const e=d.land&&t>d.land?d.land-d.t:q;x=d.x+d.vx*e;y=d.y+d.vy*e+.5*d.g*e*e;if(d.land&&t>d.land){const u=(t-d.land)/.2;a*=1-u;s*=1+u*.4}else a*=clamp((d.end-t)/.35)}
 const m=GERM[d.k].bake(),sh=m.sh[0];c.save();c.translate(x,y);c.save();c.translate(6,10);c.rotate((d.r+d.rv*q)*PI/180);c.scale(s,s);c.globalAlpha=A0*a*.5;c.drawImage(sh.c,m.x-sh.p,m.y-sh.p,sh.w,sh.h);c.restore();c.rotate((d.r+d.rv*q)*PI/180);c.scale(s,s);c.globalAlpha=A0*a;c.drawImage(m.face,m.x,m.y,m.w,m.h);c.restore()}},{order});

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
 cut(c,G.blob(-140,-46,30,56,{seed:3,amp:.05}),{color:'#fbeccb',to:'#c99f62',lift:9,th:4,rough:.8});cut(c,G.blob(-139,-45,21,44,{seed:3,amp:.05}),{color:'#eed4a0',to:'#c0935a',lift:2,rough:.5});cut(c,'M-122 -86 C-108 -80 -104 -20 -122 -6 C-116 -30 -116 -60 -122 -86Z',{color:'#ffffff',to:'#ccd6e4',lift:3,rough:.2});
 // healed cut on the skin, with its marks
 const sc=smooth([[40,-196],[-86,-180],[-160,-100],[-172,-20],[-150,66]]);groove(c,sc.map(([x,y])=>[x+9,y+9]),3,.5);for(let i=6;i<sc.length-4;i+=6){const a=sc[i],b=sc[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/d,(b[0]-a[0])/d];line(c,[[a[0]+9-n[0]*1,a[1]+9-n[1]*1],[a[0]+9+n[0]*-15,a[1]+9+n[1]*-15]],3.4,'#f6e7c4',.95)}};
const lattice=(c,b,sd,keep)=>{const g=30,cells=latticeCells(b,g,sd);for(const q of cells){if(keep&&!keep(q))continue;hole(c,[q],{color:'#a8713a',to:'#5e3517',depth:4,rough:0,lip:'rgba(255,244,214,.6)'})}};
const latticeCells=(b,g,sd,strut=9)=>{const r=rng(sd),nx=Math.ceil(b.w/g)+1,ny=Math.ceil(b.h/g)+1,P=[],o=[];for(let j=-1;j<=ny;j++)for(let i=-1;i<=nx;i++)P.push([b.x+(i+.5+(r()-.5)*.8+(j&1?.3:0))*g,b.y+(j+.5+(r()-.5)*.8)*g]);for(const p of P){let q=[[p[0]-g*2,p[1]-g*2],[p[0]+g*2,p[1]-g*2],[p[0]+g*2,p[1]+g*2],[p[0]-g*2,p[1]+g*2]];const st=strut*(.7+r()*.6);for(const w of P){const dx=w[0]-p[0],dy=w[1]-p[1],d=Math.hypot(dx,dy);if(!d||d>3.2*g)continue;const ux=dx/d,uy=dy/d,lim=d/2-st/2,f=v=>(v[0]-p[0])*ux+(v[1]-p[1])*uy-lim,n=[];for(let i=0;i<q.length;i++){const a=q[i],e=q[(i+1)%q.length],fa=f(a),fb=f(e);if(fa<=0)n.push(a);if(fa*fb<0){const t=fa/(fa-fb);n.push([lerp(a[0],e[0],t),lerp(a[1],e[1],t)])}}q=n;if(q.length<3)break}if(q.length<3)continue;for(let k=0;k<2;k++){const n=[];for(let i=0;i<q.length;i++){const a=q[i],e=q[(i+1)%q.length];n.push([lerp(a[0],e[0],.25),lerp(a[1],e[1],.25)],[lerp(a[0],e[0],.75),lerp(a[1],e[1],.75)])}q=n}o.push(q)}return o};
const KBOX=[-196,-214,632,772];
const knee=(o={},res=1.25)=>{const g=grp(o),k={g};k.art=free(KBOX,paintKnee,{key:'knee'+res,res,lift:18});k.shine=S.dyn((c,t)=>{const u=GET.call(k.shine,'m',t);if(u<=0||u>=1)return;c.save();path(c,G.svg('M30 -148 L64 -146 C66 -132 40 -128 14 -128 C-62 -128 -116 -92 -116 -24 C-116 44 -60 86 6 86 C62 86 104 58 112 14 L88 6 C78 36 50 58 8 58 C-44 58 -88 28 -88 -24 C-88 -70 -50 -102 12 -102 L30 -102Z'));c.clip();c.fillStyle='rgba(255,255,255,.85)';const x=lerp(-170,170,u);c.beginPath();c.moveTo(x,-160);c.lineTo(x+44,-160);c.lineTo(x-26,100);c.lineTo(x-70,100);c.fill();c.restore()},{});g.add(k.art,k.shine);k.glint=t=>k.shine.set(t,{m:0}).to(t,{m:1},.6,'lin');return k};

// ================= storm, clouds, hills =================
// one cloud: rounded top (or belly), stacked sheets that lighten toward the middle, a few curled lines
const cloud=(c,cs,x0,x1,base,{a='#22325a',b='#5f80b8',n=5,step=14,lift=9,up=true,wob=7,seed=1,free1=1,fill=0}={})=>{const w=noise1(seed);for(let i=0;i<n;i++){const u=i/(n-1||1),q=cs.map(([X,Y,R])=>[X-i*2,Y+(up?1:-1)*i*step*.86,R*(1-i*.035)]),bb=up?base-(i?2:0):base+(i?2:0),tp=blobs(q,x0+i*step*.9,x1-i*step*.9,bb,up,5,fill),bt=[];for(let x=x1-i*step*.9;x>=x0+i*step*.9;x-=12)bt.push([x,bb+(up?1:-1)*(4+wob*w(x/70+i))]);cut(c,[[...tp,...bt]],{color:mix(a,b,u),to:mix(mix(a,b,u),up?'#d79a5c':'#101a35',up?.22:.42),lift:i?lift*.7:lift,free:i?0:free1,th:i?2:4,rough:1,rim:1.05,hi:.34})}
 cs.forEach(([X,Y,R],j)=>{if(R<44)return;const p=[],s=j%2?1:-1;for(let i=0;i<=26;i++){const t=i/26,r=R*(.52-.42*t),q=(up?-2.5:.7)+s*t*4.6;p.push([X-n*2+cos(q)*r,Y+(up?4:-4)+sin(q)*r])}groove(c,p,2,.24,'#0b1530','#cfe0ff')})};
const bumps=(x0,x1,y,n,r0,r1,sd,amp=30)=>{const r=rng(sd),o=[];for(let i=0;i<n;i++){const u=(i+.5)/n;o.push([lerp(x0,x1,u)+(r()-.5)*30,y+(r()-.5)*amp-sin(u*PI)*amp*.8,lerp(r0,r1,r())])}return o};
const storm=(c,[x0,y0,x1,y1],{glow=[430,1190,620],seed=4,cols=['#101a38','#1f3767','#4a6c9c','#eeb055','#3a3344']}={})=>{const g=c.createLinearGradient(0,y0,0,y1),h=y1-y0;[0,.34,.58,.745,.93].forEach((o,i)=>g.addColorStop(o,cols[i]));c.fillStyle=g;c.fillRect(x0,y0,x1-x0,h);pool(c,...glow,'255,196,104',.75,'screen');pool(c,glow[0],glow[1],glow[2]*.4,'255,232,176',.55,'screen');
 const r=rng(seed),band=(y,n,r0,r1,sd,a,b,st,drop)=>cloud(c,bumps(x0-40,x1+40,y,n,r0,r1,sd,34),x0-90,x1+90,y+drop,{a,b,n:4,step:st,seed:sd,lift:13,wob:12,fill:1});
 band(y0+520,10,84,132,3,'#22396c','#4d70a8',16,230);band(y0+650,10,82,118,7,'#3a5888','#8ea9cf',13,220);band(y0+800,9,84,112,9,'#8d6a58','#f3c884',11,200);
 for(let i=0;i<220;i++){const x=x0+r()*(x1-x0),y=y0+r()*h,l=40+r()*80;line(c,[[x,y],[x-l*.2,y+l]],1.2+r()*1.4,r()>.3?'#eaf0ff':'#0c1734',.06+r()*.12)}
 pool(c,x0+60,y0+470,420,'8,12,34',.55);pool(c,x1-40,y0+520,420,'8,12,34',.45)};
const hills=(c,x0,x1,{y=1290,a='#253d6b',b='#13203f',seed=3,n=3,gap=38,glow}={})=>{for(let i=0;i<n;i++){const f=noise1(seed+i),k=i/(n-1||1),p=[];for(let x=x0;x<=x1;x+=16)p.push([x,y+i*gap+26*f(x/260+i)+12*sin(x/170+i*2+seed)]);
 for(let j=0;j<3;j++)cut(c,[[...p.map(([X,Y])=>[X,Y+j*(9+i*2)]),[x1,y+330],[x0,y+330]]],{color:mix(mix(a,b,k),j?'#0a1024':glow||'#7fa0d6',j?.10*j:.12),to:mix(b,'#0a1024',.3),lift:j?4:13,free:i||j?0:1,th:j?1.6:3,rough:1.3,rim:1.1,hi:.42,paint:j<2?null:q=>{for(let m=1;m<5;m++)groove(q,p.map(([X,Y])=>[X,Y+24+m*(13+i*2)+4*f(X/120+m)]),1.5,.2,'#060c20','#a9c6f5')}})}};
// big, dark, out-of-focus chains close to the lens
const nearGerm=(n,sd,R=54,blur=7)=>{const g=germArt(n,sd).map(([x,y])=>[x/23*R*1.5,y/23*R*1.5]),b=G.bbox([g]);return free([b.x-R-24,b.y-R-24,b.x+b.w+R+24,b.y+b.h+R+24],c=>paintGerm(c,g,R,['#8e2f3f','#4a1426','#240815']),{key:'ng'+n+sd+R,blur,lift:26,tex:.2,res:.8})};
// ================= lower molar forceps with a whole molar in the beaks: white crown, smooth cream roots =================
const beak=(k=0)=>[smooth([[0,8],[-17,-28],[-36,-78],[-42,-132],[-26,-186],[22,-228],[92,-252],[170,-262],[232,-226],[196,-176],[120,-172],[72,-156],[46,-120],[35,-74],[17,-28]].map(([x,y])=>[x+k,y]),true)];
const bar=(c,p,w,dark)=>{const s=tube(p,t=>w*(1-.12*t));cut(c,s,{color:dark?'dark':'steel',cyl:'y',lift:dark?4:9,free:1,th:4,rough:.25,rim:1.4});const q=smooth(p),n=q.length;const L0=q.slice(Math.floor(n*.30),Math.floor(n*.86));let acc=0;for(let i=1;i<L0.length;i++){const a=L0[i-1],b=L0[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d,h=w*.30;for(;acc<d;acc+=7.5){const X=lerp(a[0],b[0],acc/d),Y=lerp(a[1],b[1],acc/d);for(const k of[-1,1])line(c,[[X+nx*h-5*k,Y+ny*h],[X-nx*h+5*k,Y-ny*h]],1.3,'#1b2746',dark?.5:.34)}acc-=d}line(c,q.slice(2,-2).map(([x,y])=>[x,y-w*.30]),2.6,'#ffffff',dark?.3:.8)};
const forcepsB=()=>free([150,-300,1010,60],c=>bar(c,[[210,-216],[330,-190],[480,-150],[680,-92],[1000,0]],50,true),{key:'forB',lift:14,res:1.3,x:0,y:48});
const forcepsF=()=>free([-60,-330,1010,30],c=>{bar(c,[[210,-216],[350,-252],[510,-258],[700,-230],[1000,-170]],54);cut(c,beak(),{color:'steel',lift:10,free:1,th:5,rough:.25,rim:1.6,paint:q=>{line(q,smooth([[2,-10],[-6,-70],[-4,-128],[14,-172],[60,-206],[130,-224]]),5,'#ffffff',.75);line(q,smooth([[14,-14],[20,-70],[26,-122],[52,-160],[110,-186]]),4,'#5d7191',.55)}});
 cut(c,G.ellipse(210,-218,56,56,60),{color:'steel',lift:9,th:5,rough:.2,rim:1.6});for(let i=0;i<3;i++){c.save();c.globalAlpha=.35;c.strokeStyle='#33456b';c.lineWidth=1.6;c.beginPath();c.arc(210,-218,46-i*7,0,7);c.stroke();c.restore()}cut(c,G.ellipse(210,-218,23,23,40),{color:'brass',lift:5,th:3,rough:.1,rim:1.3});line(c,[[196,-230],[224,-206]],5,'#4d2e08',.9)},{key:'forF',lift:22,res:1.4,x:0,y:48});
const creamRoots=()=>free([-180,-54,190,340],c=>{path(c,G.svg(D.lowerMolar));c.clip();const g=c.createLinearGradient(0,-50,0,340);g.addColorStop(0,'rgba(255,248,228,.74)');g.addColorStop(1,'rgba(252,236,204,.62)');c.fillStyle=g;c.fillRect(-190,-49,390,400);pool(c,-120,120,120,'255,255,246',.5);for(const x of[60,190])pool(c,x,240,90,'150,100,60',.16)},{key:'cream4',lift:0,shadow:0,tex:.25,res:1.4});
const heldMolar=(o={})=>{const g=grp(o);g.add(forcepsB(),K.tooth(S,{x:0,y:0,s:1,cut:false}),creamRoots(),forcepsF());return g};

// ================= picture 1: storm. A heart with a new valve, a new knee, one umbrella =================
const HX=286,HY=1118,HS=.9,KX=826,KY=1112,KS=.9,TX=806;
const P1=grp({order:10}),U1=umbrella({x:HX+6,y:900,s:1.26});
const sky1=free([-110,430,1190,1500],c=>storm(c,[-110,430,1190,1500]),{key:'sky1',lift:0,shadow:0,z:-220,s:1.13,px:540,py:960});
const bank1=free([-140,430,1310,900],c=>{cloud(c,[[-60,470,150],[120,500,140],[300,470,150],[470,500,130],[620,520,150],[800,560,190],[1000,540,190],[1160,500,170],[1270,480,150]],-140,1310,470,{a:'#111a36',b:'#3d5588',n:6,step:16,up:false,seed:8,lift:16})},{key:'bank1',lift:26,z:-90}).sway({x:9,period:9});
const hill1=free([-140,1210,1310,1660],c=>hills(c,-140,1310,{y:1282}),{key:'hill1',lift:20,z:-30});
const H1=heart({x:HX,y:HY,s:HS}),N1=knee({x:KX,y:KY,s:KS});H1.g.sway({rot:.9,period:4.6});N1.g.sway({rot:.5,period:5.6});
// the molar that hangs in the cloud
const T1=grp({x:TX,y:770}),t1=K.tooth(S,{x:0,y:0,s:.45,pulp:'pdl'});T1.add(t1);
const puff1=free([-260,-150,280,60],c=>{cloud(c,[[-190,-20,52],[-120,-44,70],[-60,-8,44]],-250,-10,20,{a:'#3a5488',b:'#8fabd9',n:4,step:11,seed:3,lift:8});cloud(c,[[70,-6,42],[130,-40,68],[205,-14,56]],24,268,24,{a:'#354e80',b:'#86a3d3',n:4,step:11,seed:4,lift:8,free1:1})},{key:'puff1',lift:16}).sway({x:6,period:6.4});T1.add(puff1);t1.sway({rot:2.2,period:4.6});
const near1=grp({z:120});{const a=nearGerm(3,1,58),b=nearGerm(2,2,50);a.set(-1e8,{x:592,y:1372,rot:-14}).sway({x:10,y:16,rot:4,period:6});b.set(-1e8,{x:1058,y:700,rot:60}).sway({x:8,y:18,rot:5,period:7,phase:.4});near1.add(a,b)}
const rain1=drawRain('a');
const far1=farRain(26,-40,1120,560,1330);P1.add(sky1,bank1,far1,hill1,U1.b,N1.g,H1.g,T1,U1.f,rain1,near1);
US.push(U1);
{const v=A('b1','valve')-.1,a=A('b1','Antibiotic')-.1,rc=A('b1','root')-.05,k=A('b1','knee')-.1,u=A('b1','Usually')-.08;
 S.headline('b1',{sub:'What the guidelines say'});
 // the camera follows the sentence: heart, tooth in the cloud, knee, and out again
 const nk=A('b1','New',1)-.12,cam=(t,s,cx,cy,tx,ty,d,e='io')=>P1.to(t,{s,x:tx-s*cx,y:ty-s*cy},d,e);P1.o.px=0;P1.o.py=0;P1.set(-1e8,{s:1,x:0,y:0});
 cam(v-.42,1.17,300,1000,420,1000,.75);cam(a+.2,1.2,310,985,440,1000,rc-a-.3,'sine');cam(rc-.1,1.26,690,815,560,880,.62);cam(nk,1.24,850,1078,640,1010,.55);cam(u-.02,1,0,0,0,0,.72);
 U1.set(-1e8,{x:452,y:884,rot:9});
 // the valve turns in its seat and settles
 H1.valve.to(v,{rot:120},.7,'back');H1.ring.to(v,{s:1.12},.2,'out').to(v+.24,{s:1},.45,'spring');S.sfx(v,'tick',.7);
 // the umbrella comes down over the heart
 U1.to(a-.34,{x:HX+40,y:842,rot:-7},.32,'io').to(a,{x:HX+6,y:900,rot:0},.55,'spring');S.sfx(a-.3,'whoosh',.8);S.sfx(a+.05,'thud',.35);
 U1.cap.to(a,{s:1.3},.16,'out').to(a+.18,{s:.98},.5,'spring');
 t1.to(rc,{s:.52},.2,'out').to(rc+.22,{s:.45},.5,'spring');
 N1.glint(k);S.sfx(k,'slide',.5);U1.to(k-.05,{x:500,y:872,rot:16},.5,'io').to(u,{x:HX+6,y:900,rot:0},.85,'spring');S.sfx(u,'whoosh',.6);N1.g.to(k,{y:KY-18},.2,'out').to(k+.22,{y:KY},.4,'bounce')}

// ================= picture 2: one giant heart with four numbered doors, four groups =================
const P2=grp({order:14}),B2=beating(grp({px:540,py:980}),.012);
const HK=2.25,HCX=524,HCY=905,DW=344,DH=274,WC=[[318,806],[756,806],[352,1140],[752,1140]];
const chest2=free([-120,430,1200,1500],c=>{const g=c.createRadialGradient(540,930,60,540,930,760);g.addColorStop(0,'#7a2a35');g.addColorStop(.5,'#3a1830');g.addColorStop(1,'#0e1230');c.fillStyle=g;c.fillRect(-140,410,1400,1120);
 // the lungs behind, lobes in stacked sheets with their airways
 for(const d of[-1,1]){const X=x=>540+d*x,lobe=k=>[smooth([[X(330+k),420],[X(560),400],[X(760),620],[X(760),1100],[X(640),1500],[X(300+k*1.4),1480],[X(392+k),1290],[X(330+k),1080],[X(410+k),900],[X(372+k),700]],true)];for(let i=0;i<4;i++)cut(c,lobe(i*24),{color:mix('#3d3f6e','#6b6ea6',i/3),to:'#23254a',lift:10,free:1,rough:1.4,th:3,hi:.35});const r=rng(d+7);for(let i=0;i<4;i++)branch(c,X(400),640+i*190,d>0?-.25+i*.22:PI+.25-i*.22,150,11,3,r,'#8f93c9',{hi:'#d5d8ff',curl:.8})}
 pool(c,540,900,560,'255,150,110',.30,'screen')},{key:'chest2',lift:0,shadow:0,z:-160,s:1.1,px:540,py:960});
const bare=free(HBOX,c=>paintHeart(c,'bare',.47),{key:'heartbare',res:2.3,x:HCX,y:HCY,s:HK,lift:26});
// the sac round the heart, cut open and folded back at both edges, close to us
const sac=free([-190,430,1270,1500],c=>{for(const d of[-1,1]){const X=x=>540+d*x;for(let i=0;i<4;i++){const k=i*17,s=[smooth([[X(500+k),430],[X(474+k),600],[X(520+k),760],[X(560+k),930],[X(528+k),1110],[X(470+k),1260],[X(436+k),1400],[X(470+k),1500],[X(740),1500],[X(740),430]],true)];cut(c,s,{color:mix('#8c4350','#2a1430',i/3),to:mix('#5a2438','#150c24',i/3),lift:14,free:1,rough:1.6,th:4,hi:.42,paint:i?null:q=>{const r=rng(5+d);for(let j=0;j<5;j++)branch(q,X(640),560+j*190,d>0?PI-.4+j*.2:.4-j*.2,130,6,3,r,'#c65a5c',{lift:1})}})}}},{key:'sac',lift:30,z:70,res:.8});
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
 w.veg=[[30,14,5,3],[62,38,4,8],[-4,34,4,12],[38,-16,3,21],[-38,-10,3,5],[2,-50,3,31],[74,2,3,17]].map(([x,y,n,sd],i)=>{const q=germ(n,sd,10,'v');q.set(-1e8,{x,y,rot:i*47});return q});w.g.add(...w.veg)}
// --- window 3: a hole in the wall between the two sides, with a patch that covers only part of it
{const w=W[2];const HO=G.blob(4,6,92,82,{seed:4,amp:.05});w.back=free(WB,c=>{frame(c);c.save();path(c,WS);c.clip();c.fillStyle='#b5474a';c.fillRect(-200,-170,400,340);const HX3=4,HY3=6,flow=(y,x)=>{const s=y<HY3?-1:1,d=abs(y-HY3);return y+s*Math.max(0,118-d*.72)*Math.exp(-Math.pow((x-HX3)/118,2))+7*sin(x/70+y/40)};
  for(const s of[-1,1])for(let i=7;i>=0;i--){const y0=HY3+s*(i*24-4),y1=HY3+s*(i*24+30),L=[],R=[];for(let x=-200;x<=200;x+=8){L.push([x,flow(y0,x)]);R.unshift([x,flow(y1,x)])}cut(c,[[...L,...R]],{color:mix('#a93a40','#d56a60',(i%3)/2*.7+.1),to:'#6e1f2b',lift:6,th:2,rough:.8,rim:1,hi:.4,paint:q=>{for(const k of[.3,.55,.8]){const y=lerp(y0,y1,k);groove(q,[...Array(26)].map((_,j)=>[-200+j*16,flow(y,-200+j*16)]),1.4,.26,'#2c0812','#e08a7c')}}})}
  for(let k=0;k<3;k++)cut(c,G.add(G.offset(HO,22-k*8),G.offset(HO,12-k*8)),{color:['#f7b19c','#ffcab4','#f2a08d'][k],to:'#b0504c',lift:5,rough:.7});
  hole(c,HO,{color:'#27468a',to:'#0c1638',depth:16,rough:.7,paint:q=>{pool(q,-20,-10,110,'110,150,230',.55,'screen');const r=rng(6);for(let i=0;i<9;i++)line(q,smooth([[-100,-70+i*19],[-20,-60+i*17+r()*10],[100,-76+i*20]]),2.4,i%2?'#89a9e8':'#0a1230',.3)}});c.restore();innerShade(c)},{key:'w3',res:WR2,lift:4});
 // blood that still slips through the gap
 w.jet=S.dyn((c,t)=>{const a=GET.call(w.jet,'m',t);if(a<=.01)return;c.save();path(c,G.offset(HO,-2));c.clip();const r=rng(14);for(let i=0;i<26;i++){const u=((t*(.9+r()*.6)+r())%1+1)%1,y0=36+r()*44,x=lerp(96,-86,u),y=y0+8*sin(u*7+i)-u*22,R=4+r()*4.5;c.globalAlpha=a*Math.min(1,u*6,(1-u)*5);c.fillStyle='rgba(5,5,24,.45)';c.beginPath();c.ellipse(x+2,y+3,R*1.5,R,0,0,7);c.fill();c.fillStyle=i%3?'#e2474b':'#ff8a78';c.beginPath();c.ellipse(x,y,R*1.5,R,-.15,0,7);c.fill();c.fillStyle='rgba(255,226,210,.7)';c.beginPath();c.ellipse(x-R*.4,y-R*.35,R*.5,R*.24,-.2,0,7);c.fill()}c.restore()},{});w.jet.k.m=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];
 w.patch=free([-112,-104,118,62],c=>{const s=G.smooth([[-96,-92],[4,-100],[104,-88],[112,-20],[104,30],[40,42],[-30,30],[-100,14],[-106,-40]]);cut(c,s,{color:'#ffe9b4',to:'#d9a24c',lift:0,free:1,th:3.4,rough:.8,rim:1.2,paint:q=>{for(let i=-24;i<24;i++){line(q,[[i*9,-110],[i*9+4,60]],2.2,'#8a5a1c',.22);line(q,[[i*9+2,-110],[i*9+6,60]],1.2,'#ffffff',.35)}for(let i=0;i<22;i++){line(q,[[-120,-104+i*8],[120,-104+i*8]],2.2,'#8a5a1c',.20);line(q,[[-120,-102+i*8],[120,-102+i*8]],1.1,'#ffffff',.32)}}})},{key:'patch3',res:WR2,lift:11});
 w.sew=free([-126,-118,132,76],c=>{const s=G.smooth([[-96,-92],[4,-100],[104,-88],[112,-20],[104,30],[40,42],[-30,30],[-100,14],[-106,-40]]);const q=G.offset(s,-9)[0],n=Math.round(q.length/26);for(let i=0;i<q.length;i+=n){const a=q[i],b=G.offset(s,8)[0][i];line(c,[[a[0]+1.2,a[1]+2],[b[0]+1.2,b[1]+2]],4,'#1b2c55',.4);line(c,[a,b],3.4,'#3f73c4');line(c,[[a[0]-.8,a[1]-.8],[lerp(a[0],b[0],.7)-.8,lerp(a[1],b[1],.7)-.8]],1.1,'#d8e6ff',.8)}},{key:'sew3',res:WR2,lift:3});
 w.g.add(w.back,w.jet,w.patch,w.sew)}
// --- window 4: a donor heart sewn in, with a leaflet that no longer meets the others
{const w=W[3];w.back=free(WB,c=>{frame(c);chamber(c,{seed:15,a:'#4a63a8',b:'#1f2c5c',deep:'#0c1230',lite:'150,180,255',lx:-60,ly:-20});innerShade(c)},{key:'w4',res:WR2,lift:4});
 w.small=beating(grp({x:-74,y:22,s:.40}),.05);w.hrt=free(HBOX,c=>paintHeart(c,'bare',.55),{key:'heartsmall',res:1.35,lift:16});w.small.add(w.hrt);
 w.st=[[[-198,-206],[-164,-198],[-130,-205]],[[-104,-214],[-60,-203],[-15,-216]],[[-2,-176],[36,-152],[82,-146]],[[-203,158],[-169,166],[-134,159]]].map((l,i)=>{const p=smooth(l),b=G.bbox([p]);return free([b.x-24,b.y-26,b.x+b.w+24,b.y+b.h+26],c=>{line(c,p.map(([x,y])=>[x+1,y+2.4]),7,'#ffd9c8',.5);line(c,p,5,'#3a0a16',.95);const n=5;for(let j=0;j<n;j++){const t=.09+.82*j/(n-1),v=at1(p,t),u=at1(p,t+.03),d=Math.hypot(u[0]-v[0],u[1]-v[1])||1,nx=-(u[1]-v[1])/d,ny=(u[0]-v[0])/d;line(c,[[v[0]-nx*14+2,v[1]-ny*14+3.4],[v[0]+nx*14+2,v[1]+ny*14+3.4]],7.4,'#16060f',.5);line(c,[[v[0]-nx*14,v[1]-ny*14],[v[0]+nx*14,v[1]+ny*14]],6,'#fffaf0');line(c,[[v[0]-nx*12-1.2,v[1]-ny*12-1],[v[0]+nx*8-1.2,v[1]+ny*8-1]],1.8,'#ffffff')}},{key:'st'+i,res:1.8,lift:4})});w.small.add(...w.st);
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
 w.open=t=>{const dir=L?1:-1;w.front.to(t,{flip:88*dir},.2,'in').hide(t+.2);w.inside.t0=t+.2;w.inside.set(-1e8,{flip:92*dir}).to(t+.2,{flip:158*dir},.42,'soft');S.sfx(t+.05,'flip',.6)}});
const seal=free([-112,-112,112,112],c=>{const p=[];for(let i=0;i<96;i++){const a=i/96*TAU,r=100+5*cos(a*16);p.push([r*cos(a),r*sin(a)])}cut(c,[p],{color:'gold',lift:0,free:1,th:6,rough:.2,rim:1.6});cut(c,G.ellipse(0,0,84,84,70),{color:'#ffe08a',to:'#d79a2c',lift:3,rough:.2});hole(c,G.add(G.ellipse(0,0,80,80,70),G.ellipse(0,0,75,75,70)),{color:'#8a5614',depth:2,rough:0});word(c,'4',-3,58,164,{color:'#4a2606',w:800});glint(c,-100,-100,200,200,{a:.35})},{x:540,y:972,lift:20,res:1.7});
B2.add(bare,...W.map(w=>w.g),seal);P2.add(chest2,B2,sac);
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
 W[1].veg.forEach((n,i)=>{n.to(e2+i*.05,{y:'+=290',x:'+='+((i%3-1)*30),rot:'+='+(i%2?160:-140)},.62,'in').hide(e2+.7+i*.05)});S.sfx(e2+.05,'drop',.6);
 go(ce,2);S.sfx(ce,'whoosh',.45);
 W[2].patch.set(-1e8,{a:0}).to(co-.02,{a:1},.07).from(co,{x:196,y:-206,rot:34,s:1.22},.4,'soft').sfx(co+.3,'tap',.6);W[2].sew.from(co+.36,{wipe:0},.42,'io').sfx(co+.4,'tick',.4).sfx(co+.6,'tick',.4);W[2].jet.set(-1e8,{m:1});
 go(tr,3);S.sfx(tr,'whoosh',.45);
 W[3].small.to(tr+.1,{y:4,s:.44},.2,'out').to(tr+.32,{y:22,s:.40},.4,'bounce');W[3].st.forEach((n,i)=>n.from(ts+i*.08,{s:1.7,a:0},.2,'in'));S.sfx(ts,'snip',.5);S.sfx(ts+.16,'snip',.4);W[3].lens.from(vd-.05,{s:0},.42,'back').sfx(vd,'pop',.6);
 // the four labels, one per door while it is close, all four on "those patients"
 const TX4=['Valve or repair','Past endocarditis','Certain congenital','Transplant + valve disease'],T0=[p1+.42,pa+.34,ce+.34,tr+.34],T1=[pa,ce,tr,B.b4.t0-.12];
 TX4.forEach((s,i)=>{plate(s,{size:50,x:540,y:1290,order:30,res:1.4}).from(T0[i],{y:'+=60',a:0},.32,'soft').exit(T1[i]-.02,{y:'+=50',a:0},.18,'in')});
 const all=B.b4.t0-.16;P2.to(all,{s:1,x:0,y:0},.62,'io');S.sfx(all,'whoosh',.5);
 [['Valve or repair',0],['Past endocarditis',1],['Certain congenital',2],['Transplant with\nvalve disease',3]].forEach(([s,i])=>{const n=plate(s,{size:36,x:WC[i][0],y:WC[i][1]+DH/2-(i===3?18:4),order:30,res:1.4});n.from(all+.42+i*.06,{s:.5,a:0},.3,'back');W[i].tag=n})}

// ================= picture 3: two glass rain gauges on a weather bench. Odds, drawn to scale from zero =================
const P3=grp({order:18}),GX=[272,800],GY=1226,FULL=400,GW=150;
const sky3=free([-120,420,1200,1520],c=>{storm(c,[-120,420,1200,1520],{glow:[800,980,560],seed:11,cols:['#0c1430','#18305e','#335a94','#5f7fae','#22335c']});
  // hanging cloud bank with the two root tips of a molar let into it
  cloud(c,[[-60,520,130],[90,560,120],[250,530,140],[420,560,120],[580,520,130],[760,540,130],[930,560,120],[1100,530,140]],-160,1240,430,{a:'#121b38',b:'#40598e',n:5,step:15,up:false,seed:21,lift:14,free1:0})},{key:'sky3',lift:40});
// invasive dentistry, small and exact: a molar in the forceps over the open glass
const tooth3=heldMolar({x:4,y:702-GY,s:.29,sx:-1,rot:5});tooth3.sway({rot:1.6,y:3,period:4.4});
// the bench: planks with grain and brass screws
const bench=free([-140,1262,1220,1520],c=>{for(let r=0;r<3;r++){const y=1284+r*60;let x=-140-r*160;for(let k=0;x<1220;k++){const w=430+((k*97+r*53)%5)*50,s=G.rrect(x,y,w-6,64,5);cut(c,s,{color:mix('#6b4326','#8a5a32',((k*3+r)%4)/3),to:'#33201a',lift:7,free:1,th:4,rough:1.1,rim:1.2,paint:q=>{const n=noise1(k*7+r*3+1);for(let i=0;i<9;i++){const p=[];for(let X=x;X<=x+w;X+=18)p.push([X,y+5+i*7+3.5*n(X/70+i*.6)+2*sin(X/50+i)]);line(q,p,1.3,i%3?'#1c0f0c':'#e0a56a',i%3?.34:.2)}const kx=x+w*(.3+.12*k%.5),ky=y+34;for(let i=0;i<4;i++){q.save();q.globalAlpha=.4;q.strokeStyle='#1c0f0c';q.lineWidth=1.4;q.beginPath();q.ellipse(kx,ky,16-i*3.6,8-i*1.8,0,0,7);q.stroke();q.restore()}}});for(const q of[x+18,x+w-26]){cut(c,G.ellipse(q,y+18,6,6),{color:'brass',lift:2,rough:0});line(c,[[q-3.4,y+15],[q+3.4,y+21]],1.6,'#3a2208',.8)}x+=w}}cut(c,G.rect(-140,1262,1360,26),{color:'#a87242',to:'#6b4326',lift:8,free:1,th:4,rough:1.2,rim:1.4})},{key:'bench',lift:20});
const tubeShape=(w,top,bot=0,ry=20)=>{const p=[];for(let i=0;i<=20;i++){const a=PI-i/20*PI;p.push([w*cos(a),bot+ry*sin(a)])}for(let i=0;i<=20;i++){const a=-i/20*PI;p.push([w*cos(a),top+ry*sin(a)*1])}return[p]};
const gauge=(x,name)=>{const g=grp({x,y:GY}),q={g};
 q.back=free([-172,-468,172,30],c=>{const s=tubeShape(GW,-436);path(c,s);const l=c.createLinearGradient(-GW,0,GW,0);for(const[o,v]of[[0,'#070d22'],[.2,'#16264d'],[.5,'#23407a'],[.8,'#16264d'],[1,'#070d22']])l.addColorStop(o,v);c.fillStyle=l;c.fill();c.save();c.clip();for(let i=0;i<=10;i++)line(c,[...Array(13)].map((_,k)=>{const a=PI+k/12*PI;return[GW*cos(a),-i*40+18*sin(a)]}),1.4,'#a9c6f5',.12);pool(c,20,-220,150,'130,170,240',.22,'screen');c.restore();cut(c,G.add(G.ellipse(0,-436,GW+8,27,60),G.ellipse(0,-436,GW-3,19,60)),{color:'#c9d8ee',to:'#5f7aa6',lift:0,free:1,th:1,rough:0})},{key:'gback',lift:16,res:1.5});
 q.fill=v=>{const L=FULL*v,n=free([-GW-4,-L-6,GW+4,30],c=>{const s=tubeShape(GW-4,-L);path(c,s);const l=c.createLinearGradient(-GW,0,GW,0);for(const[o,k]of[[0,'#6d1222'],[.22,'#c2313c'],[.42,'#ea5a55'],[.7,'#b82c3a'],[1,'#560d1c']])l.addColorStop(o,k);c.fillStyle=l;c.fill();c.save();c.clip();const r=rng(8+Math.round(v*10)),N=Math.round(L/400*210);for(let k=0;k<3;k++)for(let i=0;i<N/3;i++){const gm=germArt(2+Math.floor(r()*4),i*3+k),X=(r()*2-1)*(GW-8),Y=-r()*L*1.0+6,rot=r()*6,d=1-abs(X/GW)**2*.5,z=(k+1)/3;const pts=gm.map(([a,b])=>[X+(a*cos(rot)-b*sin(rot))*.62,Y+(a*sin(rot)+b*cos(rot))*.62]);c.save();c.globalAlpha=.45+.5*z;paintGerm(c,pts,9.4,[mix('#7a1626','#ff9382',z*d),mix('#4e0c1a','#d43c47',z*d),'#4a0a18']);c.restore()}const h=c.createLinearGradient(-GW,0,GW,0);h.addColorStop(0,'rgba(20,2,14,.62)');h.addColorStop(.25,'rgba(20,2,14,0)');h.addColorStop(.72,'rgba(20,2,14,0)');h.addColorStop(1,'rgba(20,2,14,.66)');c.fillStyle=h;c.fillRect(-GW-5,-L-30,2*GW+10,L+70);c.restore()},{shadow:0,lift:0,res:1.4,dir:'up'});return n};
 q.top=free([-GW-4,-24,GW+4,24],c=>{cut(c,G.ellipse(0,0,GW-4,19,60),{color:'#ff9a88',to:'#c93b45',lift:0,free:1,th:0,rough:0,rim:1.2,paint:p=>{const r=rng(4);for(let i=0;i<26;i++){const a=r()*TAU,d=Math.sqrt(r());oval(p,d*cos(a)*GW*.9,d*sin(a)*15,9,4.4,0,i%2?'#ffc2b2':'#9e2434',.45)}}})},{key:'gtop',shadow:0,lift:0,res:1.4});
 q.front=free([-226,-476,226,96],c=>{ // glass edges, shine, engraved scale, brass feet and rim
  const s=tubeShape(GW+7,-436,4,24);c.save();path(c,G.add(s,tubeShape(GW-1,-436,0,20)));c.fillStyle='rgba(214,230,252,.62)';c.fill('evenodd');c.restore();for(const[X,w,a]of[[-GW+20,17,.34],[-GW+46,5,.4],[GW-28,9,.24]]){const l=c.createLinearGradient(0,-430,0,0);l.addColorStop(0,`rgba(255,255,255,${a})`);l.addColorStop(.6,`rgba(255,255,255,${a*.45})`);l.addColorStop(1,`rgba(255,255,255,${a*.8})`);c.fillStyle=l;c.beginPath();c.roundRect(X-w/2,-416,w,408,w/2);c.fill()}
  for(let i=0;i<=20;i++){const y=-i*20,big=i%10===0,mid=i%5===0,w=big?52:mid?36:20;line(c,[[GW-2-w,y+1.6],[GW-4,y+1.6]],big?4:2.6,'#040a20',.5);line(c,[[GW-2-w,y],[GW-4,y]],big?4:2.6,'#eef5ff',.9)}
  const rim=G.add(G.ellipse(0,-436,GW+22,33,70),G.ellipse(0,-440,GW-1,19,70));c.save();c.beginPath();c.rect(-300,-437,600,90);c.clip();cut(c,rim,{color:'brass',lift:0,free:1,th:5,rough:0,rim:1.4});c.restore();
  cut(c,G.rrect(-176,2,352,24,8),{color:'brass',cyl:'x',lift:5,free:1,rough:.2,th:3});cut(c,G.rrect(-206,20,412,66,12),{color:'#7a4c2a',to:'#3d2417',lift:8,free:1,th:5,rough:.7,rim:1.3,paint:p=>{for(let i=0;i<8;i++)line(p,[[-210,26+i*8],[-60,24+i*8+3*sin(i)],[80,28+i*8],[210,25+i*8]],1.3,i%2?'#1c0f0c':'#e0a56a',.24)}});cut(c,G.rrect(-172,27,344,50,9),{color:'brass',lift:3,th:2,rough:.3});for(const X of[-158,158])dot(c,X,52,4,'#5d3a0c');word(c,name,0,66,40,{color:'#3a2106',w:800})},{lift:14,res:1.5});
 return q};
const near3=grp({z:120});{const a=nearGerm(3,9,60),b=nearGerm(2,14,52);a.set(-1e8,{x:12,y:1376,rot:-20}).sway({x:9,y:14,rot:4,period:6.4});b.set(-1e8,{x:1072,y:1352,rot:50}).sway({x:8,y:14,rot:4,period:7.2,phase:.3});near3.add(a,b)}
const GL=gauge(GX[0],'No antibiotic'),GR=gauge(GX[1],'Antibiotic'),fl=GL.fill(1),fr=GR.fill(.49);
const U3=umbrella({x:GX[1]-4,y:810,s:1.06}),rain3=drawRain('c'),in3=grp({x:-GX[0],y:-GY}),far3=farRain(34,-40,1120,560,1290,{s:.4,a:.5,seed:9,v:520});
in3.add(drawRain('ci'));GL.g.add(GL.back,tooth3,fl,GL.top,in3,GL.front);GR.g.add(GR.back,fr,GR.top,GR.front);
const one3=S.text('1.0',{x:0,y:-292,size:150,color:'cream',lift:9}),num3=S.text('0.49',{x:-8,y:-314,size:138,color:'yellow',lift:10}),or3=label('odds ratio',{x:-14,y:-222,size:42,color:'#ffe9b0',lift:4});
const lvl3=S.dyn((c,t)=>{const p=E.out(clamp((t-lvl3.t)/.45));if(p<=0)return;const y=GY-FULL,x0=GX[0]+GW+16,x1=GX[1]+GW-4;c.save();c.lineCap='round';c.setLineDash([18,14]);for(const[dy,cc,a]of[[3,'#1c0d02',.5],[0,PAL.yellow,1]]){c.globalAlpha=a;c.strokeStyle=cc;c.lineWidth=5.5;c.beginPath();c.moveTo(x0,y+dy);c.lineTo(lerp(x0,x1,p),y+dy);c.stroke()}c.restore()},{});
const tag3=grp({x:GX[0]-6,y:GY-142});tag3.add(plate('US claims data,\nassociation only',{size:36,res:1.5}));
GL.g.add(one3);GR.g.add(num3,or3);U3.b.sway({rot:1,y:2,period:4.6});U3.f.sway({rot:1,y:2,period:4.6});
P3.add(sky3,far3,bench,U3.b,GL.g,GR.g,U3.f,rain3,lvl3,tag3,near3);US.push(U3);
{const y=A('b4','2022')-.26,ab=A('b4','antibiotics')-.14,hf=A('b4','half')-.05,x=B.b5.t0;
 P3.from(y,{y:-1000},.55,'soft').sfx(y,'slide',.7);
 W.forEach(w=>w.tag.exit(y+.1,{a:0},.12));P2.hide(y+.6);
 const T0=ab,T1=hf+.12;for(const[n,q,v]of[[fl,GL,1],[fr,GR,.49]]){n.set(-1e8,{wipe:0});n.to(T0,{wipe:1},T1-T0,'sine');q.top.set(-1e8,{y:0}).to(T0,{y:-FULL*v},T1-T0,'sine');q.top.show(T0)}
 S.sfx(ab,'drop',.6);U3.cap.to(ab,{s:1.35},.16,'out').to(ab+.18,{s:.98},.5,'spring');
 one3.from(hf-.1,{s:.3,a:0},.4,'back').sfx(hf-.1,'pop',.5);lvl3.t=hf+.08;num3.from(hf+.12,{s:.3,a:0},.5,'back').sfx(hf+.12,'pop',.8);or3.from(A('b4','odds')-.05,{a:0,y:'+=22'},.3);
 const e=A('b4','endocarditis')-.06;num3.to(e,{s:1.1},.16,'out').to(e+.18,{s:1},.5,'spring');
 tag3.from(A('b4','after')-.06,{y:'+=70',a:0,rot:-5},.4,'soft').sfx(A('b4','after'),'tap',.5);
 // rain: into the open glass on the left, off the paper on the right
 const lev=(v,t)=>GY-FULL*v*E.sine(clamp((t-T0)/(T1-T0)));
 rain(y-.7,x+.7,GX[0]-120,GX[0]+120,640,11,{set:'ci',noU:1,vy:320,floor:(X,t)=>lev(1,t)-4});rain(y-.6,x+.7,GX[1]-250,GX[1]+250,560,17,{set:'c',vy:320,floor:1262});
 for(const d of[-40,30])for(let q=y;q<x+.6;q+=.42)drop(q,GX[0]+d,786,{set:'ci',noU:1,vy:120,g:600,floor:(X,t)=>lev(1,t)-4})}

// ================= picture 4: extraction and surgery drove the signal; then one root-filled tooth over a slide rule =================
const P4=grp({order:22}),A4=grp(),JX=470,JY=1010,JS=.98;
const mouth=free([-160,420,1260,1500],c=>{const g=c.createLinearGradient(0,440,0,1100);g.addColorStop(0,'#160c22');g.addColorStop(1,'#4a1530');c.fillStyle=g;c.fillRect(-170,410,1440,1100);
 // cheek and tongue as folded sheets round a lamp-lit middle
 for(let i=0;i<7;i++){const k=i/6,L=[],R=[];for(let y=400;y<=1500;y+=30){const w=lerp(520,120,k)+34*sin(y/130+i*.9);L.push([JX+20-w*1.12,y]);R.push([JX+60+w*1.2,y])}cut(c,[[...L,[-200,1500],[-200,400]]],{color:mix('#7e2a3e','#210f26',k*.9),to:mix('#4a1530','#120a1c',k),lift:13,free:1,rough:1.6,th:4,rim:1.2,hi:.4});cut(c,[[...R,[1400,1500],[1400,400]]],{color:mix('#7e2a3e','#210f26',k*.9),to:mix('#4a1530','#120a1c',k),lift:13,free:1,rough:1.6,th:4,rim:1.2,hi:.4})}
 pool(c,JX+10,760,430,'255,170,110',.42,'screen')},{key:'mouth',lift:0,shadow:0,z:-140,s:1.08,px:540,py:960});
const J4=K.jaw(S,{x:JX,y:JY,s:JS,pulp:'pulp'});J4.parts.teeth[1].set(-1e8,{a:0});
// the open socket: torn gum, blood, the ridge of bone between the two roots
const wound=free([-190,-90,190,110],c=>{const r=rng(7),top=[];for(let x=-156;x<=156;x+=6)top.push([x,-26-26*Math.pow(abs(x)/156,3)+5*sin(x/21+.6)+2.4*sin(x/9)]);const s=[[...top,[162,-34],[160,20],[156,96],[66,100],[34,72],[0,54],[-34,72],[-66,100],[-156,96],[-160,20],[-162,-34]]];c.beginPath();c.rect(-190,-90,380,90+58);c.clip();
 cut(c,G.offset(s,9),{color:'#e88d94',to:'#a8434f',lift:0,free:1,th:3,rough:.7,rim:1.2});hole(c,s,{color:'#9c1f2b',to:'#33070f',depth:12,rough:.7,lip:'rgba(255,190,180,.6)',paint:q=>{for(let i=0;i<34;i++){const x=(r()-.5)*300,y=-10+r()*90;oval(q,x,y,5+r()*16,4+r()*8,r()*3,i%3?'#c9303a':'#5a0f18',.5)}for(let i=0;i<13;i++){const x=(r()-.5)*290,y=-4+r()*70,w=6+r()*8;oval(q,x,y,w,w*.7,0,'#e2474b',.75);oval(q,x-w*.3,y-w*.25,w*.3,w*.16,-.4,'#fff',.7)}}});},{key:'wound',lift:0,shadow:0,res:1.5});
// the lifted molar held by lower molar forceps: front beak in the furcation, handles off to the right
const X4=grp();const xt=K.tooth(S,{x:0,y:0,s:1,cut:false});
const LMo=(d,y=26)=>[G.offset(G.svg(D.lowerMolar),d)[0].map(([a,b])=>[a,Math.max(b,y)])];
const sock4=free([-200,10,200,370],c=>{c.beginPath();c.rect(-200,44,400,330);c.clip();cut(c,LMo(14),{color:'#fbeccb',to:'#dcb679',lift:0,free:1,th:0,rough:.3,rim:1.1});cut(c,LMo(10),{color:'#ef9d92',to:'#b04c50',lift:3,free:1,th:0,rough:.3,rim:1});hole(c,LMo(2),{color:'#5a0f1a',to:'#2b0a10',depth:11,rough:.3,lip:'rgba(255,205,190,.6)',paint:q=>{for(const X of[-105,117])pool(q,X,300,70,'226,70,72',.45);const r=rng(21);for(let i=0;i<26;i++){const X=i%2?-105:117;oval(q,X+(r()-.5)*46,150+r()*170,4+r()*8,3+r()*4,r()*3,i%3?'#c9303a':'#5a0f18',.45)}}})},{key:'sock4',lift:0,shadow:0,res:1.5});
X4.add(forcepsB(),xt,creamRoots(),forcepsF());
// surgery: the gum flap opens like a page
const FP=[[128,898],[176,880],[222,850],[262,820],[287,880],[304,942],[310,1010],[306,1072],[232,1076],[150,1078]],bared=free([100,800,340,1110],c=>{const s=[smooth(FP,true)];cut(c,G.offset(s,5),{color:'#c23a44',to:'#7a1624',lift:0,free:1,th:2,rough:1.4});hole(c,s,{color:'#fff0cf',to:'#dcb679',depth:9,rough:1,lip:'rgba(255,190,180,.7)',paint:q=>{const r=rng(9);for(let i=0;i<46;i++)oval(q,120+r()*190,840+r()*240,2+r()*2.6,2+r()*2,0,i%3?'#b98548':'#c23a44',.6);for(let i=0;i<9;i++)groove(q,smooth([[120,880+i*26],[210,868+i*26+r()*12],[320,884+i*26]]),1.3,.18);hole(q,G.blob(236,985,34,32,{seed:4,amp:.05}),{color:'#a3262f',to:'#4a0d17',depth:7,rough:.8,paint:z=>{for(let i=0;i<14;i++)oval(z,210+r()*52,960+r()*50,4+r()*5,3+r()*3,0,i%2?'#e2474b':'#6b131d',.7)}});pool(q,150,1080,120,'150,20,30',.35)}});for(let i=0;i<9;i++){const u=i/8,x=lerp(296,308,u),y=lerp(890,1066,u);dot(c,x+2*sin(i*3),y,4.5+2*cos(i*2),'#d8343d');dot(c,x-1,y-2,1.4,'#fff',.8)}},{key:'bared',lift:0,shadow:0,res:1.5});
const flapArt=back=>c=>{const s=[smooth(FP,true)];cut(c,s,back?{color:'#d8565e',to:'#8a2230',lift:0,free:1,th:4,rough:1,rim:1.3,paint:q=>{for(const[p,w]of[[[[186,1074],[190,1010],[176,950],[182,900]],8],[[[189,1000],[206,960],[214,920]],5.5],[[[252,1072],[250,1010],[264,950],[268,880]],8],[[[251,1004],[236,966],[234,926]],5.5]])vessel(q,p,w,'#9c1c28',{hi:'#ff9c94',lift:2,tip:.45})}}:{color:'#eda6ae',to:'#c96f7d',lift:0,free:1,th:4,rough:.6,rim:1.3,paint:q=>{const r=rng(3);for(let i=0;i<300;i++)dot(q,120+r()*200,820+r()*260,1.6,r()>.5?'#ffd3d4':'#a84a5a',.35)}})};
const fl1=free([100,800,340,1110],flapArt(0),{key:'flap1',px:215,py:1078,lift:9,res:1.4}),fl2=free([100,800,340,1110],flapArt(1),{key:'flap2',px:215,py:1078,lift:18,res:1.4});
const scal=free([-36,-620,36,8],c=>{cut(c,'M2 0 C-14 -24 -20 -62 -16 -108 L-10 -134 L12 -134 L13 -60 C12 -30 8 -10 2 0Z',{color:'steel',lift:0,free:1,th:2.4,rough:.1,rim:1.5,paint:q=>{line(q,smooth([[1,-6],[-9,-40],[-12,-104]]),3,'#ffffff',.9);cut(q,G.rrect(-4,-124,9,52,4),{color:'#3a4a6b',lift:0,th:0,rough:0,rim:.4})}});cut(c,'M-14 -128 L14 -128 L20 -190 L22 -620 L-22 -620 L-20 -190Z',{color:'steel',cyl:'x',lift:6,free:1,th:4,rough:.2,rim:1.4,paint:q=>{for(let i=0;i<16;i++)groove(q,[[-19,-214-i*13],[19,-214-i*13]],3,.42,'#22345a','#ffffff');word(q,'15',0,-160,22,{color:'#22345a'});groove(q,[[0,-440],[0,-618]],6,.3,'#22345a','#ffffff')}})},{key:'scal',lift:18,res:1.5});
const tagW=grp({x:842,y:800});{const st=free([-70,-130,70,40],c=>{line(c,smooth([[2,-120],[-26,-60],[-2,6]]),5,'#4a2606',.5);line(c,smooth([[0,-124],[-28,-64],[-4,2]]),4,'#f4ca5c');line(c,smooth([[0,-124],[26,-64],[4,2]]),4,'#cf9326')},{lift:5});const tg=free([-150,-24,150,130],c=>{cut(c,'M-140 34 L-112 0 L112 0 L140 34 L140 122 L-140 122Z',{color:'gold',lift:0,free:1,th:5,rough:.4,rim:1.6});cut(c,'M-128 40 L-106 12 L106 12 L128 40 L128 110 L-128 110Z',{color:'#ffe08a',to:'#dba02f',lift:3,rough:.3});hole(c,G.ellipse(0,16,9,9),{color:'#4a1530',depth:3,rough:0});word(c,'0.49',0,103,92,{color:'#4a2606',w:800})},{lift:18,res:1.5});tagW.add(st,tg)}
const rain4=drawRain('d'),front4=grp({z:110});{const a=nearGerm(3,3,64),b=nearGerm(2,5,54);a.set(-1e8,{x:1040,y:1300,rot:30}).sway({x:12,y:14,rot:5,period:6});b.set(-1e8,{x:20,y:1330,rot:80}).sway({x:10,y:14,rot:4,period:7});front4.add(a,b)}
J4.add(sock4,wound,X4);A4.add(mouth,J4,bared,fl1,fl2,scal,tagW,rain4,front4);

// ----- the root canal tooth and the slide rule
const B4=grp(),LX=v=>540+440*Math.log2(v),RY=1084;
const edge4=free([-60,400,1300,1540],c=>{const e=k=>[[...Array(24)].map((_,i)=>[k+13*sin(i*.9+k)+7*sin(i*2.3),400+i*50]).concat([[1300,1550],[1300,400]])];[['#7e2a3e','#3a1230'],['#d9756a','#9a3a44'],['#f3dcb0','#c79a5c'],['#fff3d8','#e2be86'],['#6b3a26','#3d1c15']].forEach(([a,b],i)=>cut(c,e(-46+i*15),{color:a,to:b,lift:i?9:0,free:1,th:4,rough:1.4,rim:1.3}))},{key:'edge4',lift:40,res:.9});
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
const bead4=free([-30,-30,30,30],c=>{cut(c,G.ellipse(0,0,25,25,40),{color:'#fff6e4',to:'#e8c98f',lift:0,free:1,th:3,rough:.2});cut(c,G.ellipse(0,0,19,19,36),{color:'#ff6a5c',to:'#8c1422',rad:[-7,-8,30],lift:3,rough:.2});oval(c,-7,-8,6,4,-.6,'#fff',.9)},{lift:12,res:2});
// what the number says, on a card pinned to the bone
const card4=grp({x:846,y:806});card4.add(free([-196,-150,196,150],c=>{cut(c,G.rrect(-188,-140,376,280,22),{color:'gold',lift:0,free:1,th:6,rough:.6,rim:1.6});cut(c,G.rrect(-176,-128,352,256,15),{color:'#fff6dd',to:'#eed3a0',lift:4,rough:.5,paint:q=>{for(let i=0;i<9;i++)line(q,[[-170,-112+i*30],[170,-112+i*30]],1.2,'#a87a3c',.16)}});word(c,'1.04',0,20,164,{color:'#8c1f27',w:800,max:330});word(c,'odds ratio, 95% CI',0,68,37,{color:'night',w:700,max:326});word(c,'mixed heart risks',0,110,37,{color:'#5c3a1c',w:700,max:326});for(const[x,y]of[[-164,-116],[164,-116]]){cut(c,G.ellipse(x,y,9,9),{color:'brass',lift:3,rough:0});dot(c,x-3,y-3,2.4,'#fff',.8)}},{lift:24,res:1.5}));
// the other end of the question: a heart valve in a brass ring, and a chain whose middle link is not clear
const val4=beating(grp({x:176,y:822,s:1.22}),.035);val4.add(free([-116,-116,116,116],c=>{cut(c,G.ellipse(0,0,108,108,70),{color:'gold',lift:0,free:1,th:5,rough:.3,rim:1.5});cut(c,G.ellipse(0,0,95,95,64),{color:'#d9756a',to:'#8a2c38',lift:4,rough:.6});c.save();path(c,G.ellipse(0,0,83));c.clip();c.fillStyle='#24060e';c.fillRect(-90,-90,180,180);paintLeaves(c,.04,{R:80,rot:-90,...pinkLeaf,thick:1.2});c.restore()},{lift:20,res:1.9}));
const ring4=(w,h,t)=>G.add(G.rrect(-w/2,-h/2,w,h,h/2),G.rrect(-w/2+t,-h/2+t,w-2*t,h-2*t,(h-2*t)/2));
const lk=(o)=>free([-52,-32,52,32],c=>cut(c,ring4(94,50,12),{color:'gold',lift:0,free:1,th:3.4,rough:.2,rim:1.5}),{key:'link4',lift:9,res:1.9,...o}),lkA=lk({x:334,y:846,rot:8}),lkC=lk({x:466,y:858,rot:-6}),lkB=lk({x:400,y:852,rot:2,s:.92});
const ghost=S.dyn((c,t)=>{const a=clamp((t-ghost.t)/.4);if(a<=0)return;c.save();c.translate(400,852);c.rotate(.035);c.globalAlpha*=a;c.setLineDash([9,8]);c.lineCap='round';for(const[d,cc,w]of[[2,'#1c0d02',5],[0,'#fff0bd',4]]){c.strokeStyle=cc;c.lineWidth=w;c.beginPath();c.roundRect(-43,-22+d,86,44,22);c.stroke()}c.restore()},{});
B4.add(edge4,bb,vig4,RT,val4,lkA,lkC,lkB,ghost,card4,rule,ci,one4,bead4);
P4.add(A4,B4);
{const T=B.b5.t0-.3,ex=A('b5','extractions')-.08,su=A('b5','surgery')-.12,dr=A('b5','drove')-.08,y4=A('b5','2024')-.3,ma=A('b5','meta')-.05,no=A('b5','no')-.06,ln=A('b5','link')-.1,bt=A('b5','between')-.02,rc=A('b5','root')-.05,ca=A('b5','canals')-.04,en=A('b5','endocarditis')-.05;
 P4.from(T,{y:980},.5,'soft').sfx(T,'slide',.8);P3.hide(T+.5);
 // out it comes: rock, then lift
 X4.to(ex-.16,{rot:5},.14,'io').to(ex-.02,{rot:-6},.16,'io').to(ex+.14,{y:-182,rot:-3},.42,'back');S.sfx(ex+.1,'pop',.9);X4.sway({rot:.8,period:2.6});
 wound.set(-1e8,{a:0}).to(ex+.13,{a:1},.08);
 const burst=(t,x,y,n,sp=1)=>{for(let i=0;i<n;i++)drop(t+R0()*.24,x+(R0()-.5)*200,y+(R0()-.5)*20,{set:'d',noU:1,vx:(R0()-.5)*520*sp,vy:-(330+R0()*430)*sp,g:1150,die:1.5,floor:1500,s:.75+R0()*.5})};
 burst(ex+.18,JX,JY+20,17);S.sfx(ex+.3,'thud',.5);
 scal.set(-1e8,{x:296,y:852,rot:-27}).from(su-.34,{x:-60,y:520,a:0},.3,'soft').to(su,{x:306,y:1070},.3,'io').to(su+.5,{x:236,y:792,rot:-34},.4,'io');S.sfx(su,'snip',.8);
 bared.show(su+.16);fl1.show(su+.16).to(su+.2,{fold:88},.17,'in').hide(su+.37);fl2.t0=su+.37;fl2.set(-1e8,{fold:92}).to(su+.37,{fold:150},.34,'soft');burst(su+.3,226,960,15,.9);S.sfx(su+.32,'tear',.5);
 tagW.from(dr-.02,{y:560,rot:26},.4,'soft').sfx(dr+.1,'tick',.7);tagW.to(dr+.4,{rot:-9},.3,'io').to(dr+.7,{rot:4},.35,'io').to(dr+1.05,{rot:0},.3,'io');burst(dr+.05,JX,JY+20,15,1.08);burst(dr+.1,226,960,10);
 A4.set(-1e8,{px:0}).to(T+.5,{s:1.05,x:-.05*JX,y:-.05*JY},2.2,'sine');
 // the next sheet slides across
 B4.from(y4,{x:1330},.52,'io');A4.to(y4,{x:-430},.52,'io').hide(y4+.54);S.sfx(y4,'slide',.8);
 rule.from(ma,{x:-1300},.5,'soft').sfx(ma,'slide',.6);
 one4.from(no-.06,{y:-260,a:0},.24,'in').sfx(no+.16,'tick',.9);
 ghost.t=ln;lkB.to(ln,{a:0,s:1.15},.34,'io');lkA.to(ln+.05,{rot:24,y:852},.5,'spring');lkC.to(ln+.05,{rot:-22,y:866},.5,'spring');S.sfx(ln,'pop',.6);
 ci.set(-1e8,{m:0,a:0}).to(bt,{a:1},.05).to(bt,{m:1},.5,'out').sfx(bt,'slide',.6);
 bead4.set(-1e8,{x:XM+2,y:1046,a:0}).to(rc-.06,{a:1},.1).to(rc+.02,{y:RY+108,x:XM},.36,'in').to(rc+.38,{y:RY+96},.1,'out').to(rc+.48,{y:RY+108},.12,'in');S.sfx(rc+.36,'drop',.9);
 card4.from(ca+.1,{s:.2,a:0,rot:-9},.42,'back').sfx(ca+.12,'pop',.8);val4.to(en,{amp:.08},.05).to(en+.9,{amp:.035},.2)}

// ================= picture 5: extreme close-up. One root tip fills the stage; gold marks what the guidelines name =================
const P5=grp({order:26}),A5=grp(),AS=1.62,AX=516,AY=742,ap=K.apex(S,{x:AX,y:AY,s:AS,curve:.22,laterals:0,pulp:'pdl',seed:5,w:1000,h:860});
for(const k of['bone','root','canal'])if(ap.parts[k])ap.parts[k].o.res=1.65;
const AQ=ap.at.path,FO=ap.at.foramen,CO=ap.at.constriction,al=(x,y)=>[AX+x*AS,AY+y*AS];
// how wide the canal is at a height (same rule as the kit's drawing)
const cwA=y=>y<62?lerp(8.5,43,Math.pow(clamp((62-y)/440),.66)):lerp(8.5,27,Math.pow(clamp((y-62)/(FO[1]-62)),.8));
const ribbonA=(p,k,d=0)=>{const a=[],b=[];p.forEach((v,i)=>{const q=p[Math.max(0,i-1)],r=p[Math.min(p.length-1,i+1)],l=Math.hypot(r[0]-q[0],r[1]-q[1])||1,h=cwA(v[1])*k+d,nx=-(r[1]-q[1])/l,ny=(r[0]-q[0])/l;a.push([v[0]+nx*h,v[1]+ny*h]);b.unshift([v[0]-nx*h,v[1]-ny*h])});return[...a,...b]};
const upTo=AQ.filter(p=>p[1]<=CO[1]+2);
// a hand file that follows the curve down to working length
const fileA=pfree([-90,-420,130,110],(c,m)=>{const n=Math.max(3,Math.round(upTo.length*m)),p=upTo.slice(0,n),L=p.length,s=ribbonA(p,0).length;const w=t=>lerp(38,7,t),tb=tube(p.filter((_,i)=>i%3===0||i===L-1),w);cut(c,tb,{color:'steel',lift:7,free:1,th:3,rough:.1,rim:1.5,paint:q=>{for(let i=0;i<L-1;i+=4){const a=p[i],b=p[Math.min(L-1,i+4)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d,h=w(i/L)*.6;line(q,[[a[0]+nx*h,a[1]+ny*h],[b[0]-nx*h+(b[0]-a[0])*1.6,b[1]-ny*h+(b[1]-a[1])*1.6]],3.4,'#22345a',.75);line(q,[[a[0]+nx*h,a[1]+ny*h+5],[b[0]-nx*h+(b[0]-a[0])*1.6,b[1]-ny*h+(b[1]-a[1])*1.6+5]],2,'#ffffff',.85)}}})},{steps:22,lift:9,res:1.65,x:AX,y:AY,s:AS});
// gold leaf laid along the canal wall
const goldCan=free([-120,-430,150,190],c=>{const o=[ribbonA(AQ,1,9)],i=[ribbonA(AQ,1,-1)];cut(c,G.add(o,i),{color:'gold',lift:6,free:1,th:2.6,rough:.3,rim:1.4});},{lift:6,res:1.65,x:AX,y:AY,s:AS,dir:'down'});
const [FX,FY]=al(...FO),RC=[AX+58*AS,AY+128*AS],RR=150;
// the ring that closes round the periapical region: sewn gold braid
const ring5=S.dyn((c,t)=>{const q=E.io(clamp((t-ring5.t)/.62));if(q<=0)return;c.save();c.translate(...RC);const a0=-PI*.75,a1=a0+TAU*q;c.lineCap='butt';for(const[w,col,dx,dy,a]of[[30,'#0b0408',5,9,.5],[28,'#7a4a10',1.5,3,1],[26,'#cf9326',0,0,1],[17,'#f4ca5c',0,0,1],[7,'#fff3c6',-1,-1.6,.9]]){c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(dx,dy,RR,a0,a1);c.stroke()}c.globalAlpha=.6;for(let i=0;i<120;i++){const an=a0+i/120*TAU;if(an>a1)break;c.strokeStyle='#8a5614';c.lineWidth=2;c.beginPath();c.moveTo(cos(an)*(RR-11),sin(an)*(RR-11));c.lineTo(cos(an+.05)*(RR+11),sin(an+.05)*(RR+11));c.stroke()}c.globalAlpha=1;const h=[cos(a1)*RR,sin(a1)*RR];if(q<1){dot(c,h[0],h[1],19,'#fff3c6');dot(c,h[0],h[1],12,'#cf9326')}c.restore()},{});
const warm5=S.dyn((c,t)=>{const q=clamp((t-ring5.t-.3)/.4);if(q<=0)return;pool(c,RC[0],RC[1],RR+30,'255,205,110',.34*q,'screen')},{});
// big luggage labels: who says it, and the words they use
const tagTall=(big,lines,{red='#8c1f27',...o}={})=>free([-146,-150,146,136],c=>{cut(c,'M-138 -88 L-84 -140 L84 -140 L138 -88 L138 126 L-138 126Z',{color:'gold',lift:0,free:1,th:6,rough:.5,rim:1.6});cut(c,'M-127 -83 L-79 -129 L79 -129 L127 -83 L127 115 L-127 115Z',{color:'#fff4d6',to:'#ecd09a',lift:4,rough:.4});hole(c,G.ellipse(0,-108,11,11),{color:'#4a1530',depth:4,rough:0,lip:'rgba(207,147,38,1)'});word(c,big,0,-22,74,{color:red,w:800});lines.forEach((l,i)=>word(c,l,0,38+i*50,46,{color:'night',w:700,max:236}))},{lift:22,res:1.6,...o});
const ticket=(big,small,{w=400,...o}={})=>free([-w/2-8,-88,w/2+8,92],c=>{cut(c,`M${-w/2+38} -80 L${w/2} -80 L${w/2} 80 L${-w/2+38} 80 L${-w/2} 36 L${-w/2} -36Z`,{color:'gold',lift:0,free:1,th:6,rough:.5,rim:1.6});cut(c,`M${-w/2+43} -69 L${w/2-11} -69 L${w/2-11} 69 L${-w/2+43} 69 L${-w/2+11} 31 L${-w/2+11} -31Z`,{color:'#fff4d6',to:'#ecd09a',lift:4,rough:.4});hole(c,G.ellipse(-w/2+32,0,11,11),{color:'#4a1530',depth:4,rough:0,lip:'rgba(207,147,38,1)'});word(c,big,24,-6,70,{color:'#8c1f27',w:800});word(c,small,24,46,44,{color:'night',w:700,max:w-96})},{lift:22,res:1.6,...o});
const cord=(a,b,sag,o={})=>free([Math.min(a[0],b[0])-20,Math.min(a[1],b[1])-20,Math.max(a[0],b[0])+20,Math.max(a[1],b[1])+sag+20],c=>{const p=smooth([a,[lerp(a[0],b[0],.5),lerp(a[1],b[1],.5)+sag],b]);line(c,p.map(([x,y])=>[x+2,y+5]),7,'#1c0508',.45);line(c,p,6,'#a8701c');line(c,p,3.4,'#f4ca5c');for(const e of[a,b]){dot(c,e[0]+1,e[1]+3,10,'#4a2606',.6);dot(c,e[0],e[1],9,'#cf9326');dot(c,e[0]-2,e[1]-3,3.4,'#fff3c6')}},{lift:7,res:1.4,...o});
const cE=[AX+4,al(0,-34)[1]],tE=ticket('ESC','root canals',{x:212,y:716,w:384,rot:-3}),cdE=cord([56,722],cE,62),tA=tagTall('AHA',['periapical','region'],{x:914,y:952,rot:2}),cdA=cord([RC[0]+RR*.94,RC[1]-RR*.34],[914,846],36);
const U5=umbrella({x:596,y:1722,s:2.75}),rain5=drawRain('e'),front5=grp({z:130}),pre5=grp();{const a=nearGerm(3,6,74,9),b=nearGerm(2,8,60,8);a.set(-1e8,{x:1064,y:1290,rot:70}).sway({x:12,y:18,rot:5,period:6});b.set(-1e8,{x:22,y:1120,rot:15}).sway({x:10,y:16,rot:4,period:7});front5.add(a,b)}
const lamp5=free([-60,420,1200,1520],c=>{pool(c,560,900,620,'255,214,150',.30,'screen');for(const[x,y,r,a]of[[-20,560,460,.62],[1120,560,460,.62],[0,1360,440,.55],[1090,1360,440,.55]])pool(c,x,y,r,'26,8,14',a)},{key:'lamp5',lift:0,shadow:0,tex:0,res:.4});
A5.add(ap,goldCan,fileA,warm5,lamp5,rain5,front5,cdE,tE,ring5,cdA,tA);P5.add(A5);
US.push(U5);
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
 // the gold canopy opens again under the tip
 for(const g of[U5.b,U5.f]){g.o.order=g===U5.b?27.9:28;g.t0=cv-.3}
 U5.set(-1e8,{y:2180});U5.can.set(-1e8,{m:0});U5.lin.set(-1e8,{m:0});U5.to(cv-.3,{y:1722},.5,'soft');U5.open(cv,.45);
 for(let q=t+.7;q<x-.3;q+=.36)drop(q,FX+6+(R0()-.5)*14,FY+8,{set:'e',vy:60,g:640,die:1.6,floor:1420,s:.95+R0()*.3})}

// ================= picture 6: a body in radiograph blue. Pacemaker, stent, new hip: the umbrella shuts =================
const P6=grp({order:27}),C6=grp(),C6a=grp(),U6=umbrella({}),H2=1040,SPX=372;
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
const loupe6=grp({x:636,y:1196});loupe6.add(st6,free([-142,-142,142,142],c=>{cut(c,G.add(G.ellipse(0,0,136,136,90),G.ellipse(0,0,116,116,80)),{color:'gold',lift:0,free:1,th:6,rough:.2,rim:1.7});cut(c,G.add(G.ellipse(0,0,130,130,90),G.ellipse(0,0,124,124,80)),{color:'#8a5614',lift:0,th:0,rough:0,rim:.4});c.save();c.globalAlpha=.5;c.strokeStyle='#fff';c.lineWidth=7;c.lineCap='round';c.beginPath();c.arc(0,0,102,PI*1.08,PI*1.42);c.stroke();c.restore()},{lift:26,res:1.6}));
const plP=plate('Pacemaker',{size:42,x:890,y:1152,rot:-2,res:1.5}),plS=plate('Stent',{size:42,x:864,y:1254,rot:2,res:1.5});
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
C6a.add(xray6);C6.add(h6,lead6,spark6,pace,loupe6,cold6,plP,plS,hip6,shine6,cdJ,tJ);P6.add(C6a,U6.b,C6);U6.f.o.order=28;
{const t=B.b7.t0-.52,pm=A('b7','Pacemakers'),sn=A('b7','stents')-.1,dn=A('b7',"don't")-.06,jo=A('b7','joints')-.32,yr=A('b7','2015')-.1,ge=A('b7','generally')-.05,no=A('b7','no')-.08;
 // the canopy swells over everything and lifts again to roof the next picture
 U5.to(t,{s:6.3,x:560,y:1540},.42,'in');U6.to(t+.46,{s:2.3,x:556,y:738},.5,'out');S.sfx(t,'whoosh',.8);P5.hide(t+.44);P6.show(t+.42);U5.hide(t+.44);U6.b.show(t+.44);U6.f.show(t+.44);U6.set(-1e8,{s:6.3,x:560,y:1540});
 pace.from(pm-.02,{s:1.16,rot:5},.5,'soft').sfx(pm+.05,'thud',.6);plP.from(pm+.36,{s:.4,a:0},.3,'back');
 loupe6.from(sn-.12,{s:0},.4,'back').sfx(sn-.05,'pop',.6);st6.set(-1e8,{m:0}).to(sn+.12,{m:1},.5,'out').sfx(sn+.14,'tick',.6);plS.from(sn+.24,{s:.4,a:0},.3,'back');
 // it shuts: no cover here, and the light goes cold
 U6.shut(dn,.26);cold6.to(dn+.05,{m:.72},.4,'io').to(jo+.1,{m:.18},.6,'io');U6.to(dn+.5,{s:1.26,x:986,y:1118,rot:180},.75,'io');S.sfx(dn+.5,'whoosh',.5);S.sfx(dn+1.22,'tap',.6);
 // tilt down to the hip; the furled umbrella is only a walking stick
 for(const g of[C6,C6a])g.to(jo,{y:-H2},.68,'io');S.sfx(jo,'whoosh',.6);shine6.to(jo+.6,{m:1},.7,'lin');
 tJ.from(yr-.08,{y:'-=520',rot:18},.46,'soft').to(yr+.42,{rot:-7},.3,'io').to(yr+.74,{rot:-3},.3,'io').sfx(yr+.2,'tap',.6);cdJ.from(yr+.1,{a:0},.2);tJ.to(ge,{s:1.07},.14,'out').to(ge+.16,{s:1},.4,'spring');
 U6.to(no-.16,{y:1070},.16,'out').to(no,{y:1118},.14,'in');S.sfx(no+.1,'thud',.8)}

// ================= picture 7: a card catalogue of evidence. Every drawer is stuffed except one =================
const P7=grp({order:32}),C7=grp({px:540,py:985}),DW7=338,DH7=236;
const grain=(q,x,y,w,h,sd,a=1)=>{const n=noise1(sd),r=rng(sd);for(let i=0;i<h/9;i++){const p=[];for(let X=x-6;X<=x+w+6;X+=16)p.push([X,y+4+i*9+5*n(X/90+i*.35)+2.4*sin(X/46+i)]);line(q,p,1.4,i%3?'#1c0d08':'#ffc98a',(i%3?.30:.20)*a)}const kx=x+w*(.18+.64*r()),ky=y+h*(.25+.5*r());for(let i=0;i<5;i++){q.save();q.globalAlpha=.34*a;q.strokeStyle='#1c0d08';q.lineWidth=1.5;q.beginPath();q.ellipse(kx,ky,24-i*4.6,11-i*2.1,.1,0,7);q.stroke();q.restore()}};
// drawer front, centred at 0,0: raised panel, brass card holder, cup pull
const drawerFront=(c,label,sd,gold)=>{const w=DW7,h=DH7,z=measure(label,38,700)>236?34:38;cut(c,G.rrect(-w/2,-h/2,w,h,8),{color:mix('#a5653a','#8a5130',(sd%3)/2),to:'#5a321f',lift:0,free:1,th:8,rough:.8,rim:1.7,paint:q=>grain(q,-w/2,-h/2,w,h,sd)});cut(c,G.add(G.rrect(-w/2+15,-h/2+15,w-30,h-30,6),G.rrect(-w/2+25,-h/2+25,w-50,h-50,4)),{color:'#c98752',to:'#6d3f25',lift:4,rough:.6,rim:1.2});
 cut(c,G.rrect(-134,-88,268,82,9),{color:'brass',lift:8,th:4,rough:.3,rim:1.5});cut(c,G.rrect(-122,-77,244,60,4),{color:gold?'#ffe49a':'#fff6dd',to:gold?'#eab742':'#e9d3a4',lift:0,th:0,rough:.3,rim:.5});word(c,label,0,-47+z*.36,z,{color:gold?'#7a1622':'night',w:gold?800:700,max:236});
 cut(c,'M-70 90 L-70 60 C-70 22 -40 6 0 6 C40 6 70 22 70 60 L70 90Z',{color:'brass',lift:5,th:3,rough:.15,rim:1.3});c.save();c.fillStyle='rgba(12,5,4,.62)';c.beginPath();c.ellipse(0,93,60,7,0,0,7);c.fill();c.restore();
 cut(c,'M-57 88 L-57 60 C-55 30 -32 16 0 16 C32 16 55 30 57 60 L57 88 C30 94 -30 94 -57 88Z',{color:'brass',lift:11,th:4,rough:.1,rim:1.7,paint:q=>{const g=q.createLinearGradient(0,14,0,92);for(const[o,v]of[[0,'#fff3c4'],[.22,'#f1cd6c'],[.6,'#c1862a'],[.88,'#7c4b11'],[1,'#e7bd5a']])g.addColorStop(o,v);q.fillStyle=g;q.fillRect(-60,10,120,90);q.save();q.globalAlpha=.75;q.strokeStyle='#fffbe6';q.lineWidth=5;q.lineCap='round';q.beginPath();q.arc(-4,66,40,PI*1.12,PI*1.5);q.stroke();q.restore();line(q,[[-54,84],[54,84]],3,'#fff0b8',.8)}});};
const stuffed=(c,sd)=>{const r=rng(sd*7+3),w=DW7-26,top=-DH7/2-4;for(let k=0;k<4;k++){let x=-w/2+r()*10;while(x<w/2-36){const cw=46+r()*64,h=16+r()*26+(3-k)*9;const X1=Math.min(x+cw,w/2);if(X1-x>26){cut(c,G.rrect(x,top-h,X1-x,h+30,4),{color:['#fff2d0','#f0dcae','#cfdcee','#f3c9a8','#fff8e6','#e3b75a'][Math.floor(r()*6)],to:'#b99a68',lift:4,free:1,th:2,rough:.8,rim:1.1,paint:q=>{for(let i=0;i<3;i++)line(q,[[x+7,top-h+8+i*6],[X1-8,top-h+8+i*6]],1.2,'#5b6b8c',.35)}});if(r()>.6){cut(c,G.rrect(x+6,top-h-9,24,16,3),{color:['#d9564c','#4a76c4','#e3a531'][Math.floor(r()*3)],lift:2,free:1,rough:.5})}}x+=cw*(.72+r()*.3)}}};
const CELLS=[[0,0,'Cohorts'],[1,0,'Case-control'],[2,0,'Registers'],[0,1,'Claims data'],[2,1,'Case-crossover'],[0,2,'Time trends'],[1,2,'Meta-analyses'],[2,2,'Self-controlled']],cx7=i=>180+i*360,cy7=j=>722+j*266;
const cab7=free([-90,420,1170,1540],c=>{cut(c,G.rect(-90,420,1260,1120),{color:'#6b3d24',to:'#3a2015',lift:0,free:1,rough:0,paint:q=>grain(q,-90,420,1260,1120,3)});
 for(let j=-1;j<4;j++)for(let i=0;i<3;i++){const x=cx7(i),y=cy7(j);cut(c,G.add(G.rrect(x-DW7/2-9,y-DH7/2-9,DW7+18,DH7+18,10),G.rrect(x-DW7/2-2,y-DH7/2-2,DW7+4,DH7+4,8)),{color:'#8a5432',to:'#4a2a1a',lift:4,rough:.6,rim:1.3});hole(c,G.rrect(x-DW7/2-3,y-DH7/2-3,DW7+6,DH7+6,8),{color:'#1a0c08',to:'#0a0406',depth:14,rough:.4})}
 for(const x of[0,360,720,1080]){cut(c,G.rect(x-8,420,16,1120),{color:'#9c6038',to:'#5a321f',cyl:'x',lift:5,rough:.6})}
 for(const[i,j,l]of CELLS){c.save();c.translate(cx7(i),cy7(j)+7);stuffed(c,i*5+j*3+1);drawerFront(c,l,i*3+j*7+2);c.restore()}for(const i of[0,1,2]){c.save();c.translate(cx7(i),cy7(3)+7);stuffed(c,i+40);drawerFront(c,'',i+21);c.restore()}
 const g=c.createRadialGradient(540,930,120,540,960,800);g.addColorStop(0,'rgba(255,206,130,.30)');g.addColorStop(.45,'rgba(255,190,110,.04)');g.addColorStop(1,'rgba(14,4,10,.72)');c.fillStyle=g;c.fillRect(-90,420,1260,1120)},{key:'cab7',lift:0,shadow:0,res:1.25});
// the one that matters, pulled out toward us: m 0 shut .. 1 open
const drw7=pfree([-230,-150,230,430],(c,m)=>{const S1=1+.24*m,oy=216*m,yf=oy-DH7/2*S1,w0=DW7/2-8,w1=DW7/2*S1-13;if(m>.02){const yb=lerp(-DH7/2+8,-DH7/2+34,m);hole(c,[[[-w0,-DH7/2+2],[w0,-DH7/2+2],[w1,yf+8],[-w1,yf+8]]],{color:'#241008',to:'#0c0506',depth:16,rough:.2,sh:.9});
  // sides, floor and back of the box, lit by the lamp
  const f=[[-w0+20,yb],[w0-20,yb],[w1-16,yf+6],[-w1+16,yf+6]];cut(c,[f],{color:'#7d4a2c',to:'#c98a52',lift:0,free:1,th:0,rough:.3,rim:.6,paint:q=>{for(let i=-9;i<=9;i++)line(q,[[i*(w0-20)/9,yb],[i*(w1-16)/9,yf+8]],1.3,i%2?'#1c0d08':'#ffc98a',.28);const r=rng(4);for(let i=0;i<150;i++){const u=r(),x=(r()*2-1)*lerp(w0-20,w1-16,u);dot(q,x,lerp(yb,yf,u),1+r()*1.8,'#ffe9c4',.35)}pool(q,-30,lerp(yb,yf,.6),200,'255,216,150',.55*m,'screen')}});
  for(const d of[-1,1])cut(c,[[[d*(w0-20),yb],[d*w0,-DH7/2+6],[d*w1,yf+6],[d*(w1-16),yf+6]]],{color:d<0?'#5a321f':'#a5653a',to:d<0?'#2a150c':'#6d3f25',lift:3,free:1,th:0,rough:.3});cut(c,[[[-w0,-DH7/2+6],[w0,-DH7/2+6],[w0-20,yb],[-w0+20,yb]]],{color:'#3a2015',to:'#1c0d08',lift:2,free:1,th:0,rough:.3});
  // a web in the corner, nothing else
  if(m>.5){c.save();c.globalAlpha=(m-.5)*2;const X=w0-22,Y=yb+2;for(let i=0;i<6;i++){const a=PI*.52+i*PI*.095;line(c,[[X,Y],[X+cos(a)*92,Y+sin(a)*88]],1.6,'#f2ead8',.75)}for(const R of[24,44,64,82]){const p=[];for(let i=0;i<=20;i++){const a=PI*.52+i/20*PI*.475,k=R*(1-.12*Math.abs(sin(i/20*5*PI)));p.push([X+cos(a)*k*1.03,Y+sin(a)*k])}line(c,p,1.5,'#f2ead8',.7)}c.restore()}}
 c.save();c.translate(0,oy);c.scale(S1,S1);drawerFront(c,'Randomized trials',5,true);cut(c,G.rrect(-DW7/2,-DH7/2-5*m,DW7,11*m+.1,4),{color:'#e0a56a',to:'#a5653a',lift:0,free:1,th:0,rough:.3,rim:.8});c.restore()},{steps:16,x:cx7(1),y:cy7(1)+7,lift:24,res:1.6});
// a paper moth is all that comes out
const moth7=S.dyn((c,t)=>{const u=(t-moth7.t)/2.3;if(u<=0||u>=1)return;const x=540+(-90*sin(u*7))+u*u*420-40*u,y=930-470*Math.pow(u,1.15)+44*sin(u*11),f=.35+.65*abs(sin(t*21)),a=clamp(u*8);for(const sh of[1,0]){c.save();c.translate(x+(sh?18:0),y+(sh?30:0));c.rotate(.5*cos(u*9)-.2);c.globalAlpha=sh?a*.35:a;for(const d of[-1,1]){c.save();c.scale(d*f*1.05,1.05);const up='M2 -4 C20 -44 74 -58 88 -34 C94 -12 56 14 4 10Z',lo='M2 4 C28 8 62 26 50 50 C34 66 10 40 2 14Z';if(sh){c.fillStyle='#050208';path(c,G.svg(up));c.fill();path(c,G.svg(lo));c.fill()}else{path(c,G.svg(lo));c.fillStyle='#b99a68';c.fill();path(c,G.svg(up));const g=c.createLinearGradient(0,-50,80,10);g.addColorStop(0,'#fff2d0');g.addColorStop(1,'#cfa566');c.fillStyle=g;c.fill();line(c,[[4,0],[80,-34]],2,'#8a6130',.5);line(c,[[6,4],[70,-8]],2,'#8a6130',.4);dot(c,58,-28,8,'#6d4322',.8);dot(c,56,-30,3,'#fff6dd',.9)}c.restore()}if(!sh){oval(c,0,4,5,17,0,'#6d4322');line(c,[[-2,-12],[-12,-30]],1.6,'#6d4322');line(c,[[2,-12],[12,-30]],1.6,'#6d4322')}c.restore()}},{});
const near7=free([-140,1120,1220,1600],c=>{for(const[x,y,w,h,r,k]of[[-120,1330,330,250,-.2,'#7d6238'],[20,1400,300,220,.12,'#5b4a30'],[1000,1320,330,260,.22,'#6b5532'],[860,1420,330,220,-.1,'#4a3c28']]){c.save();c.translate(x+w/2,y+h/2);c.rotate(r);cut(c,G.rrect(-w/2,-h/2,w,h,10),{color:k,to:dk(k,.5),lift:16,free:1,th:6,rough:1,paint:q=>{for(let i=0;i<6;i++)line(q,[[-w/2+22,-h/2+34+i*28],[w/2-22,-h/2+34+i*28]],4,'#1c0d08',.3)}});c.restore()}},{key:'near7',blur:7,lift:26,res:.7,z:120,tex:.15});
C7.add(cab7,drw7,moth7);P7.add(C7,near7);
{const t=B.b8.t0-.34,rz=A('b8','randomized')-.05,tr=A('b8','trial')-.12,ts=A('b8','tested')-.02,wk=A('b8','works'),gd=A('b8','Guideline')-.2;
 P7.from(t,{x:1290},.5,'soft').sfx(t,'slide',.8);P6.to(t,{x:-340},.5,'out').hide(t+.5);U6.hide(t+.3);U6.to(t,{x:'-=340'},.4,'out');
 C7.set(-1e8,{s:1.0}).to(t+.5,{s:1.09},wk-t-.3,'sine');
 drw7.set(-1e8,{m:0}).to(rz,{s:1.05},.16,'out').to(tr,{m:1,s:1},.62,'soft');S.sfx(tr,'slide',.9);S.sfx(tr+.5,'thud',.6);moth7.t=ts+.1;S.sfx(ts+.15,'whoosh',.25);
 near7.sway({x:8,period:7})}

// ================= picture 8: a jointed paper head chews by day and by night; every bite sheds more than one tap of the mirror =================
const P8=grp({order:34}),JP=[404,884],B8=B.b8;
const sky8=free([-120,420,1200,1540],c=>{const g=c.createLinearGradient(0,420,0,1500);g.addColorStop(0,'#101a40');g.addColorStop(.55,'#24427f');g.addColorStop(1,'#101a38');c.fillStyle=g;c.fillRect(-120,410,1340,1140);const r=rng(6);
 // sky in rings of cut paper, with stars pricked through
 for(let i=0;i<6;i++){const R=1000-i*130;cut(c,G.ellipse(540,1010,R*.86,R,90),{color:mix('#16245a','#4d79c4',i/6),to:mix('#101a40','#2f569c',i/6),lift:12,free:1,rough:1.6,th:3,rim:1,hi:.35})}for(let i=0;i<70;i++){const x=-60+r()*1240,y=560+r()*640;cut(c,G.star(x,y,2+r()*5,1+r()*1.6,4,r()*90),{color:'#ffe9b0',lift:0,th:0,rough:0,rim:0,a:.4+r()*.5})}},{key:'sky8',lift:0,shadow:0,z:-160,s:1.08,px:540,py:960});
// one wheel carries sun and moon: half a turn is half a day
const wheel=grp({x:1000,y:1236});wheel.add(free([-190,-690,190,-310],c=>{const cx=0,cy=-500;pool(c,cx,cy,190,'255,214,110',.6);for(let i=0;i<20;i++){const a=i/20*TAU,b=a+TAU/40;cut(c,[[[cx+92*cos(a-.1),cy+92*sin(a-.1)],[cx+(i%2?164:182)*cos(a),cy+(i%2?164:182)*sin(a)],[cx+92*cos(a+.1),cy+92*sin(a+.1)]]],{color:i%2?'#eab742':'#ffe08a',to:'#cf9326',lift:5,free:1,th:2,rough:.3})}cut(c,G.ellipse(cx,cy,112,112,80),{color:'#ffe9a4',to:'#eaa93a',lift:9,free:1,th:4,rough:.3,rim:1.5,paint:q=>{for(let i=0;i<48;i++){const a=i/48*TAU;line(q,[[cx+20*cos(a),cy+20*sin(a)],[cx+108*cos(a),cy+108*sin(a)]],2,i%2?'#fff6d2':'#b87a1c',.35)}}});cut(c,G.ellipse(cx,cy,46,46,50),{color:'#fff3c6',to:'#f4ca5c',lift:4,rough:.2})},{key:'sun8',lift:20,res:1.3}),free([-190,310,190,690],c=>{const cy=500;pool(c,0,cy,190,'200,220,255',.5);cut(c,G.ellipse(0,cy,120,120,90),{color:'#f4f7ff',to:'#a9bcdf',lift:0,free:1,th:5,rough:.6,rim:1.5,paint:q=>{for(const[x,y,r]of[[-40,-30,28],[34,-54,18],[44,24,34],[-26,52,22],[-72,18,13],[6,2,11]])hole(q,G.blob(x,cy+y,r,r*.94,{seed:r,amp:.05}),{color:'#c3d0ea',to:'#8ba2cc',depth:5,rough:.4});pool(q,70,cy+60,130,'30,44,96',.5)}})},{key:'moon8',lift:20,res:1.3}));
const skin8=['#c98058','#8a4a35'];
// back layer: neck with its opened vessels, nape and hair
const neck8=free([-140,420,960,1560],c=>{cut(c,G.svg('M60 700 C40 860 70 1000 150 1110 C190 1200 170 1380 130 1560 L640 1560 C600 1430 590 1330 612 1216 L620 900 Z'),{color:mix(skin8[0],'#5a2a2a',.35),to:'#4a2230',lift:0,free:1,th:7,rough:1.2,rim:1.6});
 cut(c,G.svg('M250 1010 C300 1100 290 1300 262 1560 L560 1560 C536 1420 530 1290 556 1170 L520 1010Z'),{color:'#7a2433',to:'#3a0f1f',lift:-0,th:0,rough:1.2,paint:q=>{for(let i=0;i<13;i++){const x=262+i*24;cut(q,tube([[x,1000],[x-10,1200],[x-22,1560]],20),{color:mix('#b84a4c','#d9756a',(i%3)/2),to:'#6a1c2a',lift:4,rough:.8,th:1.4,rim:.8})}}});
 const g=G.svg('M250 1010 C300 1100 290 1300 262 1560 L560 1560 C536 1420 530 1290 556 1170 L520 1010Z');c.save();c.beginPath();c.rect(-140,990,1100,600);c.clip();cut(c,G.add(G.offset(g,10),g),{color:'#e8a27a',to:'#a35c42',lift:5,free:1,th:3,rough:.8,rim:1.4});c.restore();
 vesselTube(c,[[470,1010],[452,1130],[428,1290],[410,1560]],58,'#3f6fbe',{free:1,lift:10});vesselTube(c,[[396,1010],[380,1150],[352,1320],[330,1560]],46,'#d5493f',{free:1,lift:10})},{key:'neck8',lift:22,res:1.15});
// upper head: face, hair, ear, and a window that shows the upper jaw
const FACE='M905 966 C924 958 936 940 922 922 C914 912 912 906 930 902 C964 900 990 884 984 860 C972 826 934 786 908 742 C894 716 896 700 902 676 C912 640 908 590 884 540 C840 440 700 380 520 380 C280 380 90 520 66 740 C60 830 90 940 150 1010 L300 1010 L352 1010 C380 1010 404 1000 420 980 L432 900 C470 836 560 804 660 806 C760 806 840 850 868 916 Z';
const TU=[[874,34,62,'i'],[838,40,60,'i'],[796,46,72,'c'],[750,44,62,'p'],[705,44,60,'p'],[646,70,58,'m'],[575,70,56,'m'],[511,56,50,'m']],TL=[[866,30,54,'i'],[834,32,56,'i'],[798,40,68,'c'],[755,42,58,'p'],[711,46,56,'p'],[652,72,54,'M'],[577,72,52,'m'],[508,62,48,'m']];
// crown seen from the cheek: flat edge, one point, one cusp, two cusps, three on the lower first molar
const EDGE={i:[[.47,.90],[.41,1],[0,1.01]],c:[[.47,.74],[.24,.94],[0,1.05]],p:[[.48,.76],[.26,.94],[0,1.02]],m:[[.49,.80],[.40,.97],[.25,1.02],[.10,.96],[0,.89]],M:[[.49,.80],[.42,.95],[.32,1],[.21,.95],[.155,.90],[.09,.98],[0,1.02]]};
const tooth8=(c,x,w,h,y0,up,sd,k)=>{const d=up?-1:1,L=[[.36,-.42],[.42,0],[.49,.36],[.50,.60],...EDGE[k]],q=(s,[a,b])=>[x+s*w*a,y0+d*h*b],p=[...L.map(v=>q(1,v)),...L.slice(0,-1).reverse().map(v=>q(-1,v))];cut(c,[smooth(p,true)],{color:'#fffaf0',to:'#d9c9a6',lift:6,free:1,th:3,rough:.3,rim:1.5,paint:z=>{pool(z,x-w*.16,y0+d*h*.35,w*.7,'255,255,255',.7);pool(z,x+w*.3,y0+d*h*.9,w*.6,'120,90,60',.26);for(const g of k==='m'?[0]:k==='M'?[-.155,.155]:[])groove(z,smooth([[x+g*w,y0+d*h*.92],[x+g*w*.9,y0+d*h*.7],[x+g*w*.8,y0+d*h*.5]]),2.2,.3)}})};
const upper8=free([20,360,1010,1120],c=>{
 // upper jaw bone and gum seen through the cheek window
 const bn=smooth([[884,866],[820,820],[700,790],[560,790],[468,830],[452,900],[500,926],[640,930],[780,928],[890,926]],true);cut(c,[bn],{color:'#fbeccb',to:'#cfa869',lift:0,free:1,th:3,rough:1,rim:1.3});c.save();path(c,G.offset([bn],-12));c.clip();for(const q of latticeCells({x:440,y:780,w:460,h:120},28,12,9))hole(c,[q],{color:'#a8713a',to:'#5e3517',depth:4,rough:0,lip:'rgba(255,244,214,.6)'});c.restore();
 TU.forEach(([x,w,h,k],i)=>tooth8(c,x,w,h,908,false,i,k));
 const gm=[...Array(47)].map((_,i)=>{const x=472+i*9.2;let y=900;for(const[X,w]of TU)if(abs(x-X)<w/2)y=900+12*Math.pow(abs(x-X)/(w/2),2)-8;return[x,y+6]});cut(c,[[...gm,[900,884],[886,866],[700,858],[540,862],[468,880]]],{color:'#ee9aa0',to:'#b84f60',lift:5,free:1,th:3,rough:.6,rim:1.5,paint:q=>{const r=rng(4);for(let i=0;i<260;i++)dot(q,470+r()*430,860+r()*50,1.4,r()>.5?'#ffd3d4':'#8a2f42',.4)}});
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
 const er='M300 800 C262 786 238 820 244 872 C250 926 284 970 312 964 C336 958 330 930 336 906 C348 872 352 818 300 800Z';cut(c,er,{color:'#d68d64',to:'#9a543c',lift:9,free:1,th:4,rough:.5,rim:1.7});hole(c,'M300 822 C274 814 262 838 266 872 C270 906 292 938 308 932 C316 924 304 904 312 886 C324 866 330 834 300 822Z',{color:'#a35c42',to:'#6d3426',depth:6,rough:.4});cut(c,'M298 842 C284 842 280 862 286 884 C292 902 304 908 306 894 C304 874 316 854 298 842Z',{color:'#d68d64',to:'#a35c42',lift:3,rough:.3})},{key:'upper8',lift:26,res:1.35});
// lower jaw, one piece on the pin
const jaw8=grp({px:JP[0],py:JP[1]});const LB='M392 850 C372 862 376 896 396 908 C400 980 420 1060 470 1120 C520 1176 640 1196 760 1190 C840 1186 886 1160 892 1110 C894 1076 884 1050 880 1030 L880 1012 L500 1012 C470 1000 452 960 448 912 C444 880 420 842 392 850Z';
jaw8.add(free([330,820,980,1300],c=>{
 cut(c,G.svg(LB),{color:'#fbeccb',to:'#c99f62',lift:0,free:1,th:6,rough:.9,rim:1.6});c.save();path(c,G.offset(G.svg(LB),-15));c.clip();for(const q of latticeCells({x:380,y:850,w:530,h:360},31,15,10))hole(c,[q],{color:'#a8713a',to:'#5e3517',depth:5,rough:0,lip:'rgba(255,244,214,.6)'});c.restore();
 {const n=[[470,1000],[520,1110],[660,1146],[800,1120]];cut(c,tube(n,24),{color:'#5a1c22',lift:0,th:0,rough:.4});vessel(c,n,9,'#d5493f');vessel(c,n.map(([x,y])=>[x,y+8]),6,'#f2bf47',{hi:'#fff3c6'})}
 TL.forEach(([x,w,h,k],i)=>tooth8(c,x,w,h,1034,true,i+3,k));
 const gm=[...Array(47)].map((_,i)=>{const x=468+i*9;let y=1040;for(const[X,w]of TL)if(abs(x-X)<w/2)y=1040-12*Math.pow(abs(x-X)/(w/2),2)+8;return[x,y-6]});cut(c,[[...gm,[890,1052],[880,1078],[700,1088],[540,1084],[466,1052]]],{color:'#ee9aa0',to:'#b84f60',lift:6,free:1,th:3,rough:.6,rim:1.5,paint:q=>{const r=rng(5);for(let i=0;i<260;i++)dot(q,470+r()*430,1036+r()*50,1.4,r()>.5?'#ffd3d4':'#8a2f42',.4)}});
 // chin and lower lip
 cut(c,G.svg('M868 1000 C890 990 922 998 930 1014 C934 1034 912 1044 904 1056 C900 1078 928 1096 926 1134 C922 1182 880 1214 820 1222 C720 1236 590 1230 500 1190 C474 1176 456 1152 450 1122 L486 1112 C510 1138 532 1152 560 1160 C680 1172 800 1162 838 1120 C862 1090 872 1050 868 1000Z'),{color:skin8[0],to:skin8[1],lift:14,free:1,th:7,rough:1,rim:2,edge:'#4a2230',paint:q=>pool(q,880,1120,90,'255,214,170',.4)});
 cut(c,'M866 1000 C886 988 920 992 932 1010 C930 1028 906 1034 888 1030 C874 1024 866 1014 866 1000Z',{color:'#d8564c',to:'#8c1f27',lift:5,free:1,th:3,rough:.4,rim:1.5});
 // the chewing muscle over the angle of the jaw
 for(let i=0;i<7;i++){const x=452+i*24;cut(c,tube([[x+36,866],[x+12,990],[x-2,1150]],t=>lerp(26,20,t)),{color:mix('#b84a4c','#e07a6c',(i%3)/2),to:'#6a1c2a',lift:5,free:1,th:1.8,rough:.8,rim:1})}},{key:'jaw8',lift:18,res:1.35}));
const pin8=free([-44,-44,44,44],c=>{cut(c,G.ellipse(0,0,36,36,50),{color:'gold',lift:0,free:1,th:6,rough:.1,rim:1.7});cut(c,G.ellipse(0,0,25,25,40),{color:'#ffe08a',to:'#cf9326',lift:3,rough:.1});line(c,[[-15,8],[15,-8]],6,'#6f430c',.9)},{x:JP[0],y:JP[1],lift:16,res:1.6});
const mou8=free([420,780,930,1240],c=>{const s=[smooth([[884,880],[700,800],[520,810],[440,900],[440,1040],[520,1140],[700,1180],[860,1150],[900,1040]],true)];cut(c,s,{color:'#6a1a28',to:'#2a0812',lift:0,free:1,th:0,rough:.6,paint:q=>{for(let i=0;i<9;i++)line(q,smooth([[440,830+i*38],[640,810+i*42],[900,850+i*36]]),2,'#b84a4c',.18)}})},{key:'mou8',lift:0,shadow:0});
const tong8=free([500,980,850,1100],c=>cut(c,G.smooth([[520,1080],[560,1020],[660,1000],[770,1002],[826,1022],[836,1046],[780,1070],[640,1092]]),{color:'#e8777c',to:'#9a3444',lift:0,free:1,th:4,rough:.6,rim:1.6,paint:q=>{const r=rng(3);for(let i=0;i<200;i++)dot(q,520+r()*310,1000+r()*90,1.8,r()>.5?'#ffc3c0':'#8a2f42',.45)}}),{key:'tong8',lift:8});
// the apple, one bite smaller each time
const apple8=pfree([-170,-190,170,170],(c,m)=>{const o=[smooth([[0,-104],[52,-128],[112,-102],[136,-20],[112,72],[56,128],[0,118],[-56,128],[-112,72],[-136,-20],[-112,-102],[-52,-128]],true)];let cutS=o;const bites=[[-128,-30,52],[-120,46,50],[-84,-92,46]].slice(0,Math.round(m*3));c.save();const all=createCanvas(1,1);cut(c,o,{color:'#e2473f',to:'#7d1426',rad:[-40,-50,210],lift:0,free:1,th:7,rough:.6,rim:1.9,paint:q=>{for(let i=-7;i<=7;i++)line(q,smooth([[i*4,-112],[i*19,-20],[i*5,122]]),2,i%2?'#ffb09a':'#5a0d1c',.26);pool(q,-46,-52,80,'255,214,190',.65)}});cut(c,'M-6 -108 C-2 -140 8 -160 26 -176 L38 -170 C22 -152 14 -134 10 -106Z',{color:'#8a5432',to:'#4a2a1a',lift:5,free:1,th:3,rough:.4});cut(c,'M20 -140 C52 -176 104 -172 128 -146 C96 -124 52 -120 20 -140Z',{color:'#6fae6a',to:'#2f6b46',lift:7,free:1,th:3,rough:.5,rim:1.4,paint:q=>line(q,[[24,-142],[122,-148]],2.4,'#d4f2d6',.7)});c.restore();
 for(const[x,y,r]of bites){c.save();c.globalCompositeOperation='destination-out';for(let i=0;i<4;i++){c.beginPath();c.arc(x-14+i*5,y-r*.8+i*r*.55,r*.62,0,7);c.fill()}c.beginPath();c.arc(x-r*.7,y,r,0,7);c.fill();c.restore();c.save();c.globalCompositeOperation='source-atop';c.strokeStyle='#fff3d0';c.lineWidth=30;for(let i=0;i<4;i++){c.beginPath();c.arc(x-14+i*5,y-r*.8+i*r*.55,r*.62+6,-1.2,1.3);c.stroke()}c.restore()}},{steps:3,lift:24,res:1.4,x:1010,y:1030});
const rain8=drawRain('h');
const mir8=grp({x:1560,y:860,rot:-66});mir8.add(K.mirror(S,{x:0,y:0,s:.72}));
const day8=S.dyn((c,t)=>{const k=GET.call(day8,'m',t);if(k<=0)return;c.save();c.globalAlpha*=k;const g=c.createLinearGradient(0,500,0,1450);g.addColorStop(0,'rgba(150,200,250,.55)');g.addColorStop(1,'rgba(255,214,140,.40)');c.fillStyle=g;c.fillRect(-120,400,1340,1150);c.restore()},{});day8.set(-1e8,{m:0});
const G8=grp({px:520,py:1000}),HD8=grp({x:-44});HD8.add(neck8,mou8,tong8,jaw8,upper8,pin8,apple8,rain8,mir8);G8.add(sky8,day8,wheel,HD8);P8.add(G8);
{const gd=A('b8','Guideline')-.16,ev=A('b8','everyday')-.08,ch=A('b8','chewing')-.04,cs=A('b8','causes')-.02,th=A('b8','than')-.06,de=A('b8','dentistry')-.06;
 // through the empty drawer into the night
 C7.to(gd,{s:4.2,y:420},.5,'in');near7.to(gd,{y:400},.3,'in');P7.hide(gd+.5);S.sfx(gd,'whoosh',.8);
 const e=q=>clamp((q-gd)/.5)**3,sh=q=>{const k=e(q),s=lerp(1.09,4.6,k),cx=540,cy=lerp(985,1010,k),w=clamp((q-gd-.02)/.2);return q>=gd+.48?[G.rect(-900,-400,2900,3000)[0]]:[[[cx-150*s*w,cy-95*s*w],[cx+150*s*w,cy-95*s*w],[cx+176*s*w,cy+70*s*w],[cx-176*s*w,cy+70*s*w]]]};
 clipGate(33.9,34.9,sh,gd+.02,gd+.52);P8.show(gd+.02);G8.set(-1e8,{s:.74}).to(gd+.05,{s:1},.62,'out').to(ev,{s:1.035},3.2,'sine');
 const open=(t,a,d=.2)=>{jaw8.to(t,{rot:a},d,'io');tong8.to(t,{y:a*4.6,rot:a*.4},d,'io')};
 open(gd+.35,3.5,.4);open(ev-.36,12.5,.3);
 const bites=[ev+.02,ch+.10,cs+.12,th-.10];
 apple8.set(-1e8,{m:0}).from(gd+.3,{x:1500,rot:40},.6,'soft').to(ev-.3,{x:958,y:1006,rot:-8},.28,'io');
 bites.forEach((t,i)=>{open(t,0,.13);S.sfx(t+.1,i%2?'tap':'snip',.75);if(i<3){apple8.to(t+.1,{m:(i+1)/3},.01).to(t+.12,{x:1040,rot:6},.2,'out');if(i<2)apple8.to(bites[i+1]-.24,{x:958,rot:-8},.22,'io');open(bites[i+1]-.3,11,.24)}
  G8.to(t+.08,{y:7},.06,'out').to(t+.14,{y:0},.2,'spring');
  for(let j=0;j<15;j++){const T=TU[Math.floor(R0()*TU.length)];drop(t+.08+R0()*.3,T[0]+(R0()-.5)*30,980+R0()*40,{set:'h',noU:1,vx:-60+(R0()-.5)*200,vy:60+R0()*120,g:760,die:1.5,floor:1420,s:.72+R0()*.42})}});
 wheel.set(-1e8,{rot:-28}).to(gd+.2,{rot:0},.8,'out');[ev-.05,ch+.05,cs+.08].forEach((t,i)=>{wheel.to(t,{rot:180*(i+1)},.42,'io');day8.to(t+.05,{m:i%2?1:0},.36,'io')});day8.set(-1e8,{m:1});
 apple8.to(th+.1,{x:1500,rot:60},.4,'in');open(de-.3,6,.24);
 mir8.to(de-.36,{x:968,y:936,rot:-58},.32,'soft').to(de+.02,{x:944,y:950},.07,'in').to(de+.1,{x:972,y:930},.22,'out');S.sfx(de+.05,'tick',.9);drop(de+.09,868,1010,{set:'h',noU:1,vx:0,vy:20,g:420,die:1.6,floor:1420,s:1.15,k:2})}

// ================= picture 9: after the storm. Four heart groups under gold; knee, pacemaker and stent out in the open =================
const P9=grp({order:40}),H9X=298,H9Y=1084,H9S=.93,K9X=850,K9Y=1108,K9S=.84,T9X=818,SX9=630,SY9=1270;
const stamp=(c,n,o={},m)=>{const p=m!==undefined?n.bakeAt(m):n.bake(),L=o.lift??6;c.save();c.imageSmoothingQuality='high';c.translate(o.x||0,o.y||0);if(o.rot)c.rotate(o.rot*PI/180);c.scale(o.s||1,o.s||1);const sh=p.sh[0];if(sh&&L){c.save();c.globalAlpha*=.55;c.translate(L*.5,L);c.drawImage(sh.c,p.x-sh.p,p.y-sh.p,sh.w,sh.h);c.restore()}c.drawImage(p.face,p.x,p.y,p.w,p.h);c.restore()};
const sky9=free([-120,430,1200,1520],c=>{const g=c.createLinearGradient(0,430,0,1330);for(const[o,k]of[[0,'#1a3268'],[.26,'#3464a6'],[.5,'#7ea9d6'],[.72,'#ffd99a'],[1,'#ffae5e']])g.addColorStop(o,k);c.fillStyle=g;c.fillRect(-130,420,1340,1110);
 // rays of cut paper: gold at the sun, sky-blue where they end
 for(let i=0;i<21;i++){const a=PI+(i+.5)/21*PI,b=i%2?.030:.050,R=1250;cut(c,[[[SX9+150*cos(a-b*.5),SY9+150*sin(a-b*.5)],[SX9+R*cos(a-b),SY9+R*sin(a-b)],[SX9+R*cos(a+b),SY9+R*sin(a+b)],[SX9+150*cos(a+b*.5),SY9+150*sin(a+b*.5)]]],{rad:[SX9,SY9,i%2?760:900],color:'#fff0bf',to:i%2?'#4f82c2':'#5c8fcb',lift:6,free:1,th:1.6,rough:.7,rim:1,hi:.5,a:.62,lit:0})}
 // the sun, stacked like a rosette
 pool(c,SX9,SY9,620,'255,214,130',.7,'screen');for(let i=0;i<5;i++){const R=262-i*46,s=[];for(let k=0;k<180;k++){const an=k/180*TAU,q=R+(i<3?5-i:0)*cos(an*28+i);s.push([SX9+q*cos(an),SY9+q*sin(an)])}cut(c,[s],{color:['#ffb85c','#ffc877','#ffd892','#ffe7b0','#fff6da'][i],to:['#f29a3c','#ffb75c','#ffcb7c','#ffdc9c','#ffedc4'][i],lift:9,free:1,th:3,rough:.4,rim:1.3})}
 cloud(c,[[-50,860,84],[60,880,70],[140,900,52]],-160,220,930,{a:'#6f9bd0',b:'#eef4fb',n:4,step:11,seed:5,lift:10});cloud(c,[[960,900,56],[1040,872,80],[1150,880,84]],890,1230,930,{a:'#86aeda',b:'#fff3d8',n:4,step:11,seed:9,lift:10});
 for(const[x,y,r]of[[-60,480,420],[1140,480,420]])pool(c,x,y,r,'8,14,44',.6)},{key:'sky9',lift:0,shadow:0,z:-200,s:1.1,px:540,py:960});
const bank9=free([-140,430,1220,760],c=>{cloud(c,[[-40,470,130],[110,500,120],[270,470,130],[430,480,120],[560,470,100]],-140,650,450,{a:'#1d3565',b:'#6c90c6',n:5,step:14,up:false,seed:12,lift:14});cloud(c,[[980,470,120],[1110,480,130],[1200,460,110]],880,1240,450,{a:'#1d3565',b:'#7d9fd0',n:5,step:13,up:false,seed:15,lift:14,free1:1})},{key:'bank9',lift:22,z:-80}).sway({x:8,period:9});
const hill9=free([-140,1190,1220,1660],c=>hills(c,-140,1220,{y:1262,a:'#3f7f86',b:'#17324f',seed:6,glow:'#ffd58a'}),{key:'hill9',lift:20,z:-20});
const heart4=free(HBOX,c=>{c.save();c.scale(1/HK,1/HK);c.translate(-HCX,-HCY);stamp(c,bare,{x:HCX,y:HCY,s:HK,lift:0});W.forEach((w,i)=>{c.save();c.translate(...WC[i]);stamp(c,w.back,{lift:4});
  if(i===0){c.save();c.translate(-85,-6);c.scale(.77,.77);stamp(c,w.valve.kids[0],{lift:2},0);stamp(c,w.valve.kids[1]);c.restore();stamp(c,w.ring);stamp(c,w.clip)}
  if(i===2){for(let j=0;j<13;j++){const x=-62+(j*47)%136,y=52+(j*29)%34;oval(c,x+2,y+3,9,6,0,'#050818',.5);oval(c,x,y,9,6,0,j%3?'#e2474b':'#ff8a78');oval(c,x-3,y-2,3,1.4,0,'#ffe2d2',.8)}stamp(c,w.patch)}
  if(i===3){c.save();c.translate(-74,22);c.scale(.4,.4);stamp(c,w.hrt);w.st.forEach(q=>stamp(c,q));c.restore();stamp(c,w.lens.kids[0],{x:92,y:8,s:.84})}
  const r=goldRim.bake();stamp(c,{bake:()=>r});c.restore()});c.restore()},{lift:18,res:1.9});
const h9=beating(grp({x:H9X,y:H9Y,s:H9S}),.022),glow9=S.dyn((c,t)=>{const k=GET.call(glow9,'m',t);if(k<=.01)return;for(const[x,y]of WC)pool(c,(x-HCX)/HK,(y-HCY)/HK,104,'255,214,110',.55*k*(.6+.4*pulse(t)),'screen')},{});glow9.set(-1e8,{m:0});h9.add(heart4,glow9);
const U9=umbrella({x:H9X+4,y:890,s:1.2}),N9=knee({x:K9X,y:K9Y,s:K9S});N9.g.sway({rot:.5,period:5.4});
const T9=grp({x:T9X,y:744});T9.add(K.tooth(S,{x:0,y:0,s:.36,pulp:'orange'}));const puff9=free([-220,-120,230,50],c=>{cloud(c,[[-150,-10,48],[-92,-32,58],[-44,0,36]],-212,-8,22,{a:'#7f9fce',b:'#f1f5fb',n:4,step:9,seed:3,lift:7});cloud(c,[[54,0,36],[106,-28,56],[168,-6,46]],16,222,26,{a:'#7593c4',b:'#e6eef8',n:4,step:9,seed:4,lift:7,free1:1})},{key:'puff9',lift:13,y:34}).sway({x:5,period:6.2});T9.add(puff9);T9.kids[0].sway({rot:1.6,period:4.8});
// a pacemaker stands on the hill with a stent lying in front of it
const pc9=grp({x:622,y:1146,s:.37,rot:-7});pc9.add(free([-210,-205,215,190],paintPace,{key:'pace',lift:30,res:1.7}));
const lp9=free([-96,-46,96,46],c=>{const h=29,L=80;for(const back of[1,0])for(const dir of[-1,1])for(let k=0;k<7;k++){let seg=[];const fl=()=>{if(seg.length>1){if(back)line(c,seg,3.2,'#4d6188',1);else{line(c,seg.map(([x,y])=>[x+1,y+2.4]),5.6,'#1c2746',.7);line(c,seg,5,'#c9d5e6');line(c,seg.map(([x,y])=>[x-.7,y-1.2]),1.9,'#ffffff',.95)}}seg=[]};for(let x=-L;x<=L;x+=3){const th=dir*x/25+k*TAU/7,z=sin(th);if((z>0)===!back)seg.push([x+4*sin(th)*(back?-1:1),h*cos(th)]);else fl()}fl()}},{x:626,y:1246,rot:-5,lift:16,res:1.9});
const p9a=plate('Four heart groups',{size:46,color:'#ffd873',x:H9X,y:1290,res:1.5}),p9b=plate('Not routinely',{size:46,color:'#cfe0f5',x:868,y:1290,res:1.5});
const rain9=drawRain('k'),near9=free([-190,1300,1270,1600],c=>{cloud(c,[[-90,1430,110],[40,1480,96]],-180,150,1590,{a:'#0a1430',b:'#1d3560',n:4,step:12,seed:31,lift:12});cloud(c,[[1050,1480,96],[1180,1430,110]],940,1260,1590,{a:'#0a1430',b:'#1d3560',n:4,step:12,seed:32,lift:12})},{key:'near9',lift:20,blur:4,res:.7,z:130,tex:.1});
const beam9=S.dyn((c,t)=>{const k=GET.call(beam9,'m',t);if(k<=0)return;pool(c,740,1150,640,'255,226,150',.34*k,'screen')},{});beam9.set(-1e8,{m:0});
P9.add(sky9,bank9,hill9,beam9,U9.b,N9.g,pc9,lp9,h9,T9,U9.f,rain9,near9,p9a,p9b);US.push(U9);
{const t=B.b9.t0-.46,pr=A('b9','precaution')-.1,hs=A('b9','hearts')-.06,le=A('b9','least')-.06,inf=A('b9','infection')-.05,kn=A('b9','knee')-.12,us=A('b9','usually')-.07,dn=A('b9',"doesn't")-.04;
 // the canopy opens toward us, covers the page, and settles over the heart
 P9.show(t);for(const n of[sky9,bank9,hill9,beam9,N9.g,pc9,lp9,h9,T9,rain9,near9,p9a,p9b])n.show(Math.max(n.t0,t+.42));
 U9.set(-1e8,{s:.4,x:1240,y:1560,rot:-30});U9.can.set(-1e8,{m:.2});U9.lin.set(-1e8,{m:.2});U9.m(t,1,.3,'out');U9.to(t,{s:6.4,x:560,y:1560,rot:0},.43,'in').to(t+.48,{s:1.32,x:H9X+4,y:836},.6,'out');S.sfx(t,'whoosh',.9);P8.hide(t+.44);
 U9.to(pr,{s:1.2,y:890},.5,'spring');S.sfx(pr+.06,'thud',.5);
 glow9.to(hs,{m:1},.3).to(le,{m:1.5},.2).to(le+1.6,{m:.35},.8);p9a.from(hs+.02,{y:'+=90',a:0,rot:-6},.42,'soft').sfx(hs+.14,'tap',.6);
 h9.to(le,{amp:.06},.08).to(le+1.4,{amp:.022},.4);S.sfx(le,'thud',.6);U9.cap.to(inf,{s:1.3},.16,'out').to(inf+.18,{s:.98},.5,'spring');
 // it is pulled toward the knee, strains, and lets go
 N9.glint(kn);U9.m(kn,1.94,us-kn,'out');U9.f.to(kn,{rot:3},us-kn,'out').to(us,{rot:0},.7,'spring');U9.b.to(kn,{rot:3},us-kn,'out').to(us,{rot:0},.7,'spring');S.sfx(kn,'slide',.7);
 U9.m(us,1,.55,'spring');S.sfx(us,'snip',.8);S.sfx(us+.06,'whoosh',.6);
 p9b.from(dn,{y:'+=90',a:0,rot:6},.42,'soft').sfx(dn+.12,'tap',.6);beam9.to(us+.2,{m:1},1.2,'io');
 rain(t+.3,inf+.9,30,560,690,7,{set:'k'});rain(inf-.35,inf+.5,60,540,690,16,{set:'k'});for(const d of[-38,42])for(let q=t+.5;q<us;q+=.62)drop(q,T9X+d,744+122,{set:'k',vy:30,g:520,die:.5,s:.6,noU:1})}

// ================= rain of the opening =================
U1.hide(B.b2.t0+.4);U3.hide(B.b5.t0+.3);
{const n=B.b2.t0+.3;rain(-1.6,n,20,560,720,13,{floor:(x,t)=>1330});
 for(const[a,b]of[[TX-47,-1.2],[TX+52,-.9]])for(let q=b;q<n;q+=.5)drop(q,a,770+146,{vy:30,g:520,die:.56});
 rain(-1.2,A('b1','Usually')-.2,640,1040,770,3.4,{die:.44})}
S.coverAt=A('b1','not')+.1;S.coverCam={s:1.05,x:14,y:74};
settle();
};
