// 19 Ice-cold saline. Setting: an ice cave cut from paper, with one gold sun.
// Colour code all the way through: ice blue = the cold rinse, gold = room temperature and the sun (time), red burst = pain.
// Every picture is baked once into a few rich sheets; only whole sheets move. The comment above each beat says which spoken word moves what.
const M=require('../kit2/material.js');
module.exports=(S,T)=>{
const {K,G,D,E,PAL,mix,lerp,clamp,rng,noise1,createCanvas,font,measure,lit}=T,{cut,hole,free,line,dot}=lit,B=S.B,at=(b,w,n)=>S.at(b,w,n),TAU=Math.PI*2;
const FREE=(box,draw,o)=>free(S,box,draw,o),sfx=(t,n,g)=>S.sfx(t,n,g);

// ---------- colour ramps, 0 = light, 1 = dark ----------
const rampOf=l=>t=>{const k=clamp(t)*(l.length-1),i=Math.min(l.length-2,Math.floor(k));return mix(l[i],l[i+1],k-i)};
const ice=rampOf(['#fbfeff','#e2f4fd','#bce4f8','#86c9ee','#4d9bd6','#296fb1','#174d84','#0e355f','#082240','#051528']);
const sand=rampOf(['#fffaf0','#ffedc2','#fad388','#edb052','#d28b34','#aa6524','#7d4419','#542b12','#34190d','#1c0d08']);
const blood=rampOf(['#fff0dc','#ffc7a2','#ff8f6c','#f35d4c','#d23b3c','#a62732','#761a27','#4b101c','#2a0812']);
const rgba=(h,a)=>{h=PAL[h]||h;return`rgba(${[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(',')},${a})`};

// ---------- drawing helpers, all used inside baked sheets ----------
const trace=(c,p,close=true)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()};
const clipTo=(c,p,fn)=>{c.save();trace(c,p);c.clip();fn(c);c.restore()};
const scaleOf=c=>{const m=c.getTransform();return Math.hypot(m.a,m.b)||1};
// draw something out of focus (or as a glow)
const blur=(c,px,fn,a=1,op)=>{const w=c.canvas.width,h=c.canvas.height,m=c.getTransform(),cv=createCanvas(w,h),q=cv.getContext('2d');q.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);fn(q);c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha*=a;if(op)c.globalCompositeOperation=op;c.filter=`blur(${(px*Math.hypot(m.a,m.b)).toFixed(2)}px)`;c.drawImage(cv,0,0);c.filter='none';c.restore()};
const radial=(c,x,y,r,stops,box)=>{const g=c.createRadialGradient(x,y,0,x,y,r);for(const[o,v]of stops)g.addColorStop(o,v);c.fillStyle=g;c.fillRect(...(box||[x-r,y-r,2*r,2*r]))};
const lin=(c,x0,y0,x1,y1,stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);for(const[o,v]of stops)g.addColorStop(o,v);return g};
const mid=p=>[p.reduce((a,v)=>a+v[0],0)/p.length,p.reduce((a,v)=>a+v[1],0)/p.length];
const pol=(x,y,a,r)=>[x+Math.cos(a)*r,y+Math.sin(a)*r];
// how much a facet at p (seen from o) faces the light, -1..1
const facing=(p,o=[0,0])=>{const x=p[0]-o[0],y=p[1]-o[1],L=Math.hypot(x,y)||1;return(-x*.55-y*.83)/L};
// one facet of ice: a small lit sheet with a crisp ridge
const facet=(c,p,t,{warm=0,lift=2.2,jag=.3,rim=.8,seed,ramp}={})=>{const k=v=>ramp?ramp(v):warm>0?mix(ice(v),v<.34?'#fff0dc':'#8fa4dc',warm*(v<.34?1:.5)):ice(v);cut(c,[p],{color:k(t-.05),to:k(t+.07),lift,th:0,rough:jag,rim,lit:.55,seed})};
const ridge=(c,list,w=1.8,a=.8)=>{for(const p of list){line(c,p.map(([x,y])=>[x+w*.6,y+w*.8]),{color:'#0b2c52',w,a:a*.35});line(c,p,{color:'#ffffff',w,a})}};
// bubbles frozen in the ice
const bubble=(c,x,y,r,a=1,sy=1)=>{c.save();c.translate(x,y);c.scale(1,sy);c.globalAlpha*=a;radial(c,0,0,r,[[0,'rgba(255,255,255,.05)'],[.68,'rgba(255,255,255,.16)'],[.9,'rgba(255,255,255,.75)'],[1,'rgba(255,255,255,0)']]);c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(-r*.34,-r*.4,r*.24,r*.17,-.6,0,7);c.fill();c.restore()};
const bubbles=(c,n,seed,at,[r0,r1]=[2,9],a=.8)=>{const r=rng(seed);for(let i=0;i<n;i++){const p=at(r,i);if(p)bubble(c,p[0],p[1],lerp(r0,r1,Math.pow(r(),2.4)),a*(.5+r()*.5),1+r()*.5)}};
// frost: fine white grit, thickest at the edge it grows from
const grit=(c,n,seed,at,a=.8,[r0,r1]=[.7,2.8])=>{const r=rng(seed);c.save();for(let i=0;i<n;i++){const p=at(r,i);if(!p)continue;c.fillStyle=`rgba(255,255,255,${(a*(.25+r()*.75)).toFixed(3)})`;c.beginPath();c.arc(p[0],p[1],lerp(r0,r1,Math.pow(r(),3)),0,7);c.fill()}c.restore()};
// hoar frost: one straight blade of ice with a few shorter blades at 60 degrees
const blade=(c,x,y,a,L,w,f='#ffffff')=>{const n=[-Math.sin(a)*w/2,Math.cos(a)*w/2],e=pol(x,y,a,L),m=pol(x,y,a,L*.3);c.fillStyle=f;trace(c,[[x+n[0]*.5,y+n[1]*.5],[m[0]+n[0],m[1]+n[1]],e,[m[0]-n[0],m[1]-n[1]],[x-n[0]*.5,y-n[1]*.5]]);c.fill()};
const hoar=(c,x,y,a,L,seed,{al=.95,w=L*.07}={})=>{const q=rng(seed);c.save();c.globalAlpha*=al;const go=(x,y,a,L,w,d)=>{blade(c,x+w*.22,y+w*.3,a,L,w,'rgba(30,86,140,.55)');blade(c,x,y,a,L,w);if(d<1)return;const n=d>1?4:2;for(let i=0;i<n;i++){const u=.22+i/n*.66+q()*.05,p=pol(x,y,a,L*u),l=L*(.34*(1-u)+.07)*(.8+q()*.5);for(const g of[-1,1])if(q()<(d>1?.94:.6))go(p[0],p[1],a+g*(1+q()*.12),l,Math.max(1,w*.6),d-1)}};go(x,y,a,L,w,2);c.restore()};
// rime: a row of chunky faceted ice crystals growing off a line, each with a lit face and a shaded face (nothing thin: it must never read as hair).
// side 1 grows to the right of the walking direction, -1 to the left. len may be f(u)
const shard=(c,x,y,a,L,w,t)=>{const n=[-Math.sin(a)*w/2,Math.cos(a)*w/2],e=pol(x,y,a,L),m=pol(x,y,a,L*.42),o=pol(x,y,a,-w*.25),f=n[0]*-.55+n[1]*-.83>0?1:-1;for(const d of[1,-1]){c.fillStyle=ice(d===f?t:Math.min(1,t+.26));trace(c,[o,[x+n[0]*d*.8,y+n[1]*d*.8],[m[0]+n[0]*d,m[1]+n[1]*d],e,m]);c.fill()}};
const resample=(p,gap)=>{const o=[];let d=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-6,g=Math.atan2(b[1]-a[1],b[0]-a[0]);while(d<=L){o.push([lerp(a[0],b[0],d/L),lerp(a[1],b[1],d/L),g]);d+=gap}d-=L}return o};
const rime=(c,path,side,len,seed,{gap=5,al=1,w=5,spread=.5,lean=0}={})=>{const q=rng(seed),P=resample(path,gap*3),L=typeof len==='function'?len:()=>len;c.save();for(const[k,t,a,W]of[[.86,.44,.75,1.25],[.74,.16,.95,1.05],[.44,.0,1,.9]])P.forEach(([x,y,d],i)=>{const b=L(i/P.length,x,y),z=q();if(b<20&&z>.12)return;const l=Math.max(w*1.5,b*k*(.34+.66*Math.pow(q(),1.5))),h=Math.min(l*.72,w*W*(2+q()*1.7));c.globalAlpha=al*a;shard(c,x+(q()-.5)*5,y+(q()-.5)*5,d+side*Math.PI/2+(q()-.5)*1.1*spread+lean,l,h,t)});c.restore()};
// refraction: inside polygon p the picture already on the sheet is shown again, a little shifted and larger, as through a second face of the ice
const bend=(c,p,d,k=1.04)=>{const m=c.getTransform(),W=c.canvas.width,H=c.canvas.height,cp=createCanvas(W,H),o=mid(p);cp.getContext('2d').drawImage(c.canvas,0,0);clipTo(c,p,q=>{q.translate(o[0]+d[0],o[1]+d[1]);q.scale(k,k);q.translate(-o[0],-o[1]);q.drawImage(cp,-m.e/m.a,-m.f/m.d,W/m.a,H/m.d)})};
// six-armed snow crystal, one outline
const flakeShape=(r,w=.075)=>{const h=[[.13,w],[.40,w],[.60,.30],[.70,.21],[.56,w],[.72,w],[.86,.20],[.93,.12],[.84,w],[1,w*.8]],p=[];for(let k=0;k<6;k++){const a=k*Math.PI/3-Math.PI/2,P=(u,v)=>[r*(u*Math.cos(a)-v*Math.sin(a)),r*(u*Math.sin(a)+v*Math.cos(a))];h.forEach(([u,v])=>p.push(P(u,-v)));[...h].reverse().forEach(([u,v])=>p.push(P(u,v)))}return[p]};
// room temperature = a little house, cold = a snow crystal; each struck on a brass coin
const house=(c,r)=>{cut(c,G.rect(r*.3,-r*.78,r*.2,r*.5),{color:'#a8571b',to:'#7c3b10',lift:2,rough:.1});cut(c,[[[-r*.6,r*.72],[-r*.6,-r*.06],[0,-r*.6],[r*.6,-r*.06],[r*.6,r*.72]]],{color:'#fff6e0',to:'#efd09a',lift:3,th:1.4,rough:.2});cut(c,[[[-r*.86,-r*.02],[0,-r*.82],[r*.86,-r*.02],[r*.69,r*.16],[0,-r*.49],[-r*.69,r*.16]]],{color:'#e08a2c',to:'#b05c18',lift:4,th:1.6,rough:.2});hole(c,G.rrect(-r*.16,r*.2,r*.32,r*.52,r*.04),{color:'#7a3f14',to:'#4c240a',depth:3,rough:.1});hole(c,G.ellipse(0,-r*.16,r*.13),{color:'#ffc94f',to:'#e8931f',depth:2.4,rough:.1})};
const coin=(c,r,cold)=>{cut(c,G.ellipse(0,0,r),{color:'brass',lift:0,th:r*.07,rough:.4});for(let i=0;i<40;i++){const p=pol(0,0,i/40*TAU,r*.935);dot(c,p[0],p[1],r*.014,'#fbe6ab',.9)}cut(c,G.ellipse(0,0,r*.86),{color:cold?ice(.6):'#8a4a1a',to:cold?ice(.86):'#51270c',lift:r*.05,rough:.3});if(cold)cut(c,flakeShape(r*.74),{color:'#ffffff',to:ice(.14),lift:r*.05,th:r*.02,rough:.1});else house(c,r*.74)};
const moved=(s,x,y,k=1,rot=0)=>G.tf(s,{x,y,s:k,rot});

// a baked picture laid over the art with a blend mode, revealed downwards by the property m (0-1)
const blend=([x0,y0,x1,y1],draw,op,o={})=>{const L=+(process.env.KIT_LO||1)*(o.res||.8);let cv;return S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<=0)return;if(!cv){cv=createCanvas(Math.ceil((x1-x0)*L),Math.ceil((y1-y0)*L));const q=cv.getContext('2d');q.scale(L,L);q.translate(-x0,-y0);draw(q)}c.save();if(m<1){c.beginPath();c.rect(x0,y0,x1-x0,(y1-y0)*m);c.clip()}c.globalCompositeOperation=op;c.drawImage(cv,x0,y0,x1-x0,y1-y0);c.restore()},{m:1,...o})};
// ---------- numbers and words as objects ----------
const textCv=(str,size,w,k,fill,ls=-.03)=>{const L=ls*size,wd=measure(str,size,w,L),p=size*.4,cv=createCanvas(Math.ceil((wd+2*p)*k),Math.ceil((size*1.25+2*p)*k)),q=cv.getContext('2d');q.scale(k,k);q.font=font(size,w);q.textBaseline='alphabetic';q.fillStyle=fill;let x=p;for(const g of[...str]){q.fillText(g,x,p+size);x+=measure(g,size,w)+L}return{cv,q,p,wd}};
const placeX=(al,x,t)=>(al==='center'?x-t.wd/2:al==='right'?x-t.wd:x)-t.p;
// cut into the sheet: a darker floor, the shadow of the upper edge falling in, light on the lower lip
const carve=(c,str,x,y,size,{a=ice(.66),b=ice(.9),depth=size*.075,lip='#ffffff',lipA=.8,w=800,al='center',sh=.8,paint}={})=>{const k=scaleOf(c),t=textCv(str,size,w,k,'#000'),W=t.cv.width,H=t.cv.height,X=placeX(al,x,t),Y=y-t.p-size,q=t.q;
 const l=textCv(str,size,w,k,lip);c.save();c.globalAlpha*=lipA;c.drawImage(l.cv,X+1+size*.013,Y+1.2+size*.017,W/k,H/k);c.restore();
 q.setTransform(1,0,0,1,0,0);const inv=createCanvas(W,H),v=inv.getContext('2d');v.fillRect(0,0,W,H);v.globalCompositeOperation='destination-out';v.drawImage(t.cv,0,0);
 q.globalCompositeOperation='source-in';q.fillStyle=lin(q,0,H*.2,W*.15,H*.85,[[0,a],[1,b]]);q.fillRect(0,0,W,H);q.globalCompositeOperation='source-atop';if(paint){q.save();q.scale(k,k);q.translate(t.p,t.p+size);paint(q,t.wd);q.restore();q.globalCompositeOperation='source-atop'}
 for(const[d,o]of[[1,sh],[.35,sh*.9]]){q.shadowColor=`rgba(2,7,24,${o})`;q.shadowBlur=depth*1.6*d*k;q.shadowOffsetX=depth*.55*d*k;q.shadowOffsetY=depth*.9*d*k;q.drawImage(inv,0,0)}
 c.drawImage(t.cv,X,Y,W/k,H/k);return t.wd};
// standing proud: a stack of card with a lit face
const raise=(c,str,x,y,size,{a='#fffdf6',b='#e9dcc0',edge='#7a5a2c',th=size*.045,lift=size*.085,w=800,al='center',rim=.8,sh=.6,paint}={})=>{const k=scaleOf(c),t=textCv(str,size,w,k,'#000'),W=t.cv.width,H=t.cv.height,X=placeX(al,x,t),Y=y-t.p-size,q=t.q,put=(cv,dx,dy)=>c.drawImage(cv,X+dx,Y+dy,W/k,H/k);
 const e=textCv(str,size,w,k,edge).cv;c.save();c.shadowColor=`rgba(3,7,24,${sh})`;c.shadowBlur=lift*1.7*k;c.shadowOffsetX=lift*.55*k;c.shadowOffsetY=lift*k;put(e,0,0);c.restore();for(let i=th;i>0;i-=.7)put(e,i*.45,i);
 const m=createCanvas(W,H),mq=m.getContext('2d');mq.drawImage(t.cv,0,0);q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-in';q.fillStyle=lin(q,0,H*.2,W*.12,H*.85,[[0,a],[1,b]]);q.fillRect(0,0,W,H);q.globalCompositeOperation='source-atop';if(paint){q.save();q.scale(k,k);q.translate(t.p,t.p+size);paint(q,t.wd);q.restore();q.globalCompositeOperation='source-atop'}
 const ring=(dx,dy,f)=>{const n=createCanvas(W,H),z=n.getContext('2d');z.drawImage(m,0,0);z.globalCompositeOperation='destination-out';z.drawImage(m,dx,dy);z.globalCompositeOperation='source-in';z.fillStyle=f;z.fillRect(0,0,W,H);q.drawImage(n,0,0)},u=Math.max(1,size*.014)*k;if(rim){ring(u,u*1.3,`rgba(255,255,255,${rim})`);ring(-u*.8,-u,'rgba(20,12,4,.28)')}
 put(t.cv,0,0);return t.wd};
// a small cut-paper plate with one to three words
const plate=(c,str,x,y,size,{color='#f3fbff',to='#cfe8f8',ink='#10294f',lift=8,edge,pad=.62,r=.36}={})=>{const w=measure(str,size,700)+size*pad*2,h=size*1.62;cut(c,G.rrect(x-w/2,y-h/2,w,h,h*r),{color,to,lift,th:3,edge,rough:.5});c.save();c.font=font(size,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='rgba(255,255,255,.55)';c.fillText(str,x+.8,y+size*.36+1.3);c.fillStyle=ink;c.fillText(str,x,y+size*.36);c.restore();return w};

// ---------- the tooth, drawn once into a picture so it can sit inside other sheets ----------
const toothPic=(()=>{const mem={};return(pulp='sky',kind='lowerMolar',res=1.35)=>{const key=pulp+kind+res;if(mem[key])return mem[key];const g=K.tooth(S,{kind,pulp,s:1,x:0,y:0});S.nodes=S.nodes.filter(n=>n!==g);const L=+(process.env.KIT_LO||1),k=res*L,w=430,h=690,cv=createCanvas(Math.ceil(w*k),Math.ceil(h*k)),q=cv.getContext('2d');q.scale(k,k);q.translate(215,330);for(const n of g.kids){const m=n.bake();q.drawImage(m.face,m.x,m.y,m.w,m.h)}return mem[key]={cv,x:-215,y:-330,w,h}}})();
const putTooth=(c,x,y,s,{pulp,kind,rot=0,sh=.6,lift=16,a=1,res}={})=>{const t=toothPic(pulp,kind,res),k=scaleOf(c);c.save();c.translate(x,y);c.rotate(rot*Math.PI/180);c.scale(s,s);c.globalAlpha*=a;if(sh){c.shadowColor=`rgba(3,10,34,${sh})`;c.shadowBlur=lift*1.8*k;c.shadowOffsetX=lift*.5*k;c.shadowOffsetY=lift*k}c.drawImage(t.cv,t.x,t.y,t.w,t.h);c.restore()};
const TIPS=[[-105,326],[117,326]]; // root tips of the lower molar at s 1

// ---------- pain: rings that spread from a hot core, cut like a relief map ----------
const ache=(c,x,y,r,seed=1,{a=1,sy=.94,cut0=0,hot=1}={})=>{c.save();c.globalAlpha*=a;radial(c,x,y,r*2.1,[[0,rgba('#ff4a3a',.6*hot)],[.42,rgba('#f0332f',.3*hot)],[1,rgba('#c01c28',0)]]);
 [[1.02,.62,.80,8],[.8,.48,.64,7],[.6,.34,.5,6],[.41,.2,.36,5],[.23,.03,.16,4]].slice(cut0).forEach(([k,t0,t1,l],i)=>{const p=G.blob(x,y,r*k,r*k*sy,{seed:seed+i,amp:.075,lobes:7});cut(c,p,{color:blood(t0),to:blood(t1),lift:l*r/90,th:2.2*r/90,rough:.7,rim:.9});if(i<2){const q=rng(seed+i*7),n=i?5:7;for(let j=0;j<n;j++){const A=(j+q()*.7)/n*TAU+i*.4,R=r*k*.95,p0=[x+Math.cos(A)*R,y+Math.sin(A)*R*sy];M.vessels(c,{from:p0,dir:A*180/Math.PI+180+(q()-.5)*50,len:r*(i?.2:.27),w:r*(i?.032:.044),color:blood(t0+.2),seed:seed*9+j+i*20,depth:3})}}});c.restore()};
// one thin ring of pain that runs outward; t is a loop position 0-1
const throb=(c,x,y,r,u,a=1)=>{if(u<=0||u>=1)return;c.save();c.globalAlpha*=a*Math.sin(Math.PI*Math.min(1,u*1.05))*.9;c.strokeStyle='#ff6a55';c.lineWidth=lerp(9,2,u);c.beginPath();c.ellipse(x,y,r*(.8+u*1.2),r*(.8+u*1.2)*.94,0,0,7);c.stroke();c.restore()};

// ---------- the sun: time ----------
const sunRays=(c,r,n=28,{r1=1.56,seed=4}={})=>{const q=rng(seed);for(const[k,off,a,b,l]of[[1,.5,'#b9731f','#7c4413',5],[.86,0,'#f6c65a','#c9831f',7]])for(let i=0;i<n;i++){const A=(i+off)/n*TAU,L=r*(1.12+(r1-1.12)*k*(i%2?.62:1)*(.92+q()*.16)),h=Math.PI/n*.62;cut(c,[[pol(0,0,A-h,r*.98),pol(0,0,A-h*.34,L*.96),pol(0,0,A,L),pol(0,0,A+h*.34,L*.96),pol(0,0,A+h,r*.98)]],{color:a,to:b,lift:l,th:1.4,rough:.4,rim:.9})}};
const sunFace=(c,r,label,{size=r*.98}={})=>{const ring=(k,a,b,l,o={})=>cut(c,G.ellipse(0,0,r*k),{color:a,to:b,lift:l,th:2.4,rough:.7,...o});ring(1,'#d99a35','#a5661b',10);ring(.93,'#f8d379','#dc9c36',6);
 for(let i=0;i<60;i++){const a=i/60*TAU;line(c,[pol(0,0,a,r*.83),pol(0,0,a,r*.9)],{color:'#8a4f14',w:r*.012,a:.6})}
 ring(.79,'#e9ad45','#bf7c24',5);ring(.72,'#ffe6a6','#f0bb58',6,{paint:q=>{for(let i=0;i<46;i++){const a=i/46*TAU;line(q,[pol(0,0,a,r*.34),pol(0,0,a,r*.7)],{color:'#b87a28',w:1.4,a:.28})}}});ring(.54,'#fff0c4','#f7cd74',5);
 radial(c,-r*.25,-r*.3,r*.9,[[0,'rgba(255,255,255,.5)'],[1,'rgba(255,255,255,0)']]);if(label)raise(c,label,0,size*.36,size,{a:'#7a4310',b:'#4d2708',edge:'#fff2c8',th:2,lift:2,rim:.25,sh:.25})};
const sun=(x,y,r,z,label,o={})=>{const g=S.group({x,y,z}),R=r*1.62;g.parts={halo:S.glow({x:0,y:0,r:r*3.1,color:'#ffcf7a',a:o.halo??.62}),rays:FREE([-R,-R,R,R],c=>sunRays(c,r),{lift:10,res:o.res||1}),face:FREE([-r-4,-r-4,r+6,r+8],c=>sunFace(c,r,label,o),{lift:14,res:o.res||1.1})};g.add(g.parts.halo,g.parts.rays,g.parts.face);g.parts.rays.set(0,{rot:0}).to(0,{rot:S.dur*3},S.dur,'lin');return g};

// ---------- landscape pieces ----------
// sky cut in rings round the light, gold in the middle, night at the rim
const DAWN=['#ffd694','#fbc27a','#f0a96e','#d8926f','#b0869a','#7f8cb4','#5480a8','#356794','#234d7b','#173961','#0f294a','#0a1c36'];
const NIGHT=['#5fa3d6','#4a8dc4','#3b7ab2','#2f689e','#26588b','#1e4877','#183b65','#133054','#0f2746','#0c1f39','#09182e','#071325'];
const skyRings=(c,x,y,cols,{r0=120,step=78,seed=3,sx=1.25,sy=.92}={})=>{c.fillStyle=cols[cols.length-1];c.fillRect(-400,-200,2000,2400);const n=cols.length;for(let i=n-2;i>=0;i--){const R=r0+i*step+i*i*3.4,p=G.blob(x,y,R*sx,R*sy,{seed:seed+i%4,amp:.05,lobes:6});cut(c,p,{color:cols[i],to:mix(cols[i],cols[Math.min(n-1,i+2)],.45),lift:9,th:0,rough:1.6,rim:.5,lit:.4})}};
// a range of ice peaks; the faces turned to the sun take its colour
const peaks=(c,y,h,n,{seed=1,x0=-140,x1=1220,t=.5,warm=.3,sunX=900,base=1500,lift=10}={})=>{const r=rng(seed),P=[];for(let i=0;i<n;i++)P.push([lerp(x0,x1,(i+.5+(r()-.5)*.7)/n),y-h*(.35+r()*.65),(x1-x0)/n*(.75+r()*.6)]);P.sort((a,b)=>a[1]-b[1]);
 for(const[X,Y,w]of P){const L=[X-w,base],R=[X+w,base],k=X<sunX?1:-1,m=[X+(r()-.5)*w*.3,Y+(base-Y)*.34],jag=(a,b,s)=>{const o=[a];for(let i=1;i<6;i++){const u=i/6;o.push([lerp(a[0],b[0],u)+(r()-.5)*w*.1*s,lerp(a[1],b[1],u)+(r()-.5)*h*.05])}o.push(b);return o},e1=jag([X,Y],[X-w*.95,y+h*.32],1),e2=jag([X,Y],[X+w*.95,y+h*.32],1),sp=jag([X,Y],[X+(r()-.5)*w*.5,y+h*.36],1.4);
  cut(c,[[...e1,L,R,...e2.slice().reverse()]],{color:ice(t),to:ice(t+.2),lift,th:1.5,rough:1,rim:.7});
  const lit1=k>0?e2:e1;cut(c,[[...sp,...lit1.slice().reverse()]],{color:mix(ice(t-.26),mix('#ffdcb4','#f0b9a0',r()),warm),to:mix(ice(t-.02),'#9a86b4',warm),lift:1.5,th:0,rough:.6,rim:.6});
  for(let i=0;i<4;i++){const u=.12+r()*.5,s=sp[Math.min(5,Math.floor(u*6))];line(c,[s,[s[0]+k*w*(.1+r()*.22),s[1]+h*(.05+r()*.12)]],{color:'#ffffff',w:1.4,a:.4})}}};
// broken ice lying about: small many-sided lumps
const lump=(c,x,y,r,seed,{t=.25,warm=0,lift=6}={})=>{const q=rng(seed),n=5+Math.floor(q()*2),tl=(q()-.5)*1.1,o=[...Array(n)].map((_,i)=>pol(0,0,(i+q()*.7)/n*TAU,r*(.7+q()*.5))).map(([a,b])=>[a*1.25,b*.72]).map(([a,b])=>[x+a*Math.cos(tl)-b*Math.sin(tl),y+a*Math.sin(tl)+b*Math.cos(tl)]),k=[x+(q()-.5)*r*.9,y-(q()*.5)*r*.7];cut(c,[o],{color:ice(t+.1),to:ice(t+.3),lift,th:2.4,edge:ice(t+.42),rough:.4});for(let i=0;i<n;i++){const a=o[i],b=o[(i+1)%n],m=mid([a,b,k]);facet(c,[a,b,k],clamp(t+.12-facing(m,[x,y])*.2+(q()-.5)*.1),{warm:warm*clamp((m[0]-x)/r+.4),lift:1,rim:.6})}};
const rubble=(c,x0,x1,y,n,seed,{r0=16,r1=58,t=.25,warm=0,rows=3,drop=46}={})=>{const q=rng(seed);for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const X=lerp(x0,x1,(i+q())/n),R=lerp(r0,r1,Math.pow(q(),1.6))*(1+j*.18);lump(c,X,y+j*drop+(q()-.5)*drop*.7,R,seed*97+j*31+i,{t:t+(q()-.5)*.14,warm:warm*clamp(X/1080)})}};
// icicle hanging from (x,y): a long tapering cone in flat facets
const icicle=(c,x,y,w,L,seed,{t=.3,warm=0,lift=9,a=1,edge,n=9,con=1}={})=>{const r=rng(seed),l=[],R=[],m=[];for(let i=0;i<=n;i++){const u=i/n,h=w/2*Math.pow(1-u,.82)*(1+(i&&i<n?(r()-.5)*.24:0)),dx=(r()-.5)*w*.05*u;l.push([x-h+dx,y+L*u]);R.push([x+h+dx,y+L*u]);m.push([x+dx-h*(.1+r()*.25),y+L*u])}c.save();c.globalAlpha*=a;cut(c,[[...l,...R.slice().reverse()]],{color:ice(t),to:ice(t+.22),lift,th:3,edge:edge||ice(t+.4),rough:.6});
 for(let i=0;i<n;i++){facet(c,[l[i],m[i],m[i+1],l[i+1]],clamp(t+(-.18+(r()-.5)*.13)*con),{lift:.8,rim:.5*con,jag:.2});facet(c,[m[i],R[i],R[i+1],m[i+1]],clamp(t+(.12+(r()-.5)*.16)*con),{warm:warm*(.5+r()*.5),lift:.8,rim:.5*con,jag:.2})}
 line(c,m.slice(0,-1),{color:'#ffffff',w:Math.max(1.2,w*.03),a:.75*con});line(c,l.slice(0,-1).map(([a,b])=>[a+w*.06,b]),{color:'#ffffff',w:Math.max(1,w*.018),a:.6*con});c.restore()};
const crystal=(c,[x0,y0,x1,y1],nx,ny,seed,{tone=()=>.5,warm=()=>0,jit=.62,lift=3,rim=.7,base=.5,ramp}={})=>{const r=rng(seed),P=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)P.push([lerp(x0,x1,(i+(i&&i<nx?(r()-.5)*jit:0)+(j&1?.25:-.25)*(i&&i<nx?1:0))/nx),lerp(y0,y1,(j+(j&&j<ny?(r()-.5)*jit:0))/ny)]);c.fillStyle=(ramp||ice)(base);c.fillRect(x0,y0,x1-x0,y1-y0);const Q=(i,j)=>P[j*(nx+1)+i];
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=Q(i,j),b=Q(i+1,j),d=Q(i+1,j+1),e=Q(i,j+1),f=r()<.5?[[a,b,d],[a,d,e]]:[[a,b,e],[b,d,e]];for(const p of f){const m=mid(p);facet(c,p,clamp(tone(m[0],m[1],r)),{warm:warm(m[0],m[1]),lift,rim,jag:.5,ramp})}}};
// fog as layers of vellum: one union of soft lobes, lighter along the upper edge
const vellum=(c,x,y,w,h,seed,a=.5,col='#e9f6ff')=>{const q=rng(seed),L=[];for(let i=0;i<=9;i++){const u=i/9,k=.35+.65*Math.sin(Math.PI*u);L.push([x-w/2+w*u,y-(q()-.5)*h*.24*k,w*.075+w*.05*q(),h*(.28+q()*.24)*k])}L.push([x,y+h*.1,w*.5,h*.2]);const go=(dx,dy,g)=>{c.beginPath();for(const[X,Y,rx,ry]of L){c.moveTo(X+dx+rx*g,Y+dy);c.ellipse(X+dx,Y+dy,rx*g,ry*g,0,0,TAU)}c.fill()};c.save();c.fillStyle=rgba('#ffffff',a);go(-2,-3,1.02);c.globalCompositeOperation='destination-out';c.fillStyle='#000';go(0,0,1);c.globalCompositeOperation='source-over';c.fillStyle=lin(c,0,y-h*.5,0,y+h*.5,[[0,rgba(col,a)],[1,rgba(col,a*.45)]]);go(0,0,1);c.restore()};
// everything on the sheet outside polygon p
const outside=(c,p,fn)=>{c.save();c.beginPath();c.rect(-900,-600,2900,2900);p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip('evenodd');fn(c);c.restore()};
// a solid crust of ice on a wall: broad facets in two rows with a broken outer edge
const crust=(c,path,side,len,seed,{gap=40,closed=false}={})=>{const q=rng(seed),P=resample(path,gap),off=(i,k)=>{const[x,y,d]=P[i];return pol(x,y,d+side*Math.PI/2,k)};if(closed&&P.length%2)P.pop();if(closed)P.push(P[0]);const N=P.length,wd=P.map((_,i)=>len(i/N)*(i%2?.62+q()*.2:.88+q()*.24)),I=P.map((_,i)=>off(i,0)),M1=P.map((_,i)=>{const p=off(i,wd[i]*(.42+q()*.16));return[p[0],p[1]+(q()-.5)*gap*.4]}),O=P.map((_,i)=>{const p=off(i,wd[i]);return[p[0],p[1]+(q()-.5)*gap*.5]});if(closed)for(const A of[M1,O])A[N-1]=A[0];
 c.save();c.shadowColor='rgba(4,16,44,.5)';c.shadowBlur=14*scaleOf(c);c.shadowOffsetX=4*scaleOf(c);c.shadowOffsetY=8*scaleOf(c);trace(c,[...I,...O.slice().reverse()]);c.fillStyle=ice(.4);c.fill();c.restore();
 for(let i=0;i<N-1;i++){const T=[[I[i],I[i+1],M1[i]],[M1[i],I[i+1],M1[i+1]],[M1[i],M1[i+1],O[i]],[O[i],M1[i+1],O[i+1]]];T.forEach((t,j)=>facet(c,t,clamp(.27-facing(pol(0,0,P[i][2]+side*Math.PI/2,1))*.12+[.04,.16,-.10,.10][j]+(q()-.5)*.2),{lift:1.8,rim:.8,jag:.2}))}
 ridge(c,[O],2.2,.95);ridge(c,[M1],1.3,.5)};

// ---------- the hero: a molar frozen in a cut block of ice ----------
const OUT=[[-402,-258],[-314,-350],[-96,-378],[150,-372],[322,-322],[408,-204],[422,44],[404,244],[312,350],[84,384],[-160,378],[-338,326],[-418,186],[-430,-30]];
const N0=OUT.length,shrinkRing=(fx,fy,j,seed)=>{const r=rng(seed);return OUT.map(([x,y])=>[x*fx+(r()-.5)*j,y*fy+(r()-.5)*j])};
const R1=shrinkRing(.925,.93,8,3),halfRing=(A,fx,fy,j,seed)=>{const r=rng(seed);return A.map((p,i)=>{const q=A[(i+1)%A.length];return[(p[0]+q[0])/2*fx+(r()-.5)*j,(p[1]+q[1])/2*fy+(r()-.5)*j]})};
const R2=halfRing(R1,.86,.95,26,8),R3=halfRing(R2,.80,.965,20,12);
const inWin=(q,m=0)=>{const a=q()*TAU,k=Math.sqrt(q())*(1-m);return[Math.cos(a)*236*k,Math.sin(a)*300*k]};
// everything behind and around the tooth. warm = how much sun the right-hand facets carry
const blockBack=(c,{warm=0,tooth,pulp}={})=>{const q=rng(21),W=m=>warm*clamp((m[0]+120)/420)*clamp(1.1-(m[1]+200)/900);
 cut(c,[OUT],{color:ice(.1),to:ice(.5),lift:0,th:9,edge:ice(.58),rough:1});
 for(let i=0;i<N0;i++){const j=(i+1)%N0,p=[OUT[i],OUT[j],R1[j],R1[i]],m=mid(p),d=facing(m);facet(c,p,clamp(.3-d*.3+(q()-.5)*.05),{warm:W(m)*1.1,lift:1.4,jag:.7})}
 for(let i=0;i<N0;i++){const j=(i+1)%N0;for(const[p,o]of[[[R1[i],R1[j],R2[i]],0],[[R2[i],R1[j],R2[j]],.11]]){const m=mid(p),d=facing(m);facet(c,p,clamp(.3-d*.2+o+(q()-.5)*.13),{warm:W(m),lift:3,jag:.4})}}
 // hatching and grit inside some facets
 for(let i=0;i<N0;i++){const j=(i+1)%N0;if(q()<.62){const L=[];for(let k=1;k<6;k++){const u=k/6;L.push([[lerp(R1[i][0],R1[j][0],u),lerp(R1[i][1],R1[j][1],u)],[lerp(lerp(R1[i][0],R1[j][0],u),R2[i][0],.55+q()*.3),lerp(lerp(R1[i][1],R1[j][1],u),R2[i][1],.55+q()*.3)]])}M.lines(c,L,{color:'#ffffff',w:1.8,a:.4,taper:.9})}}
 for(let i=0;i<N0;i++){const j=(i+1)%N0;for(const[p,o]of[[[R2[i],R2[j],R3[i]],.12],[[R3[i],R2[j],R3[j]],.24]]){const m=mid(p),d=facing(m);facet(c,p,clamp(.42+d*.1+o+(q()-.5)*.2),{warm:W(m)*.7,lift:3.4,jag:.4});if(tooth&&q()<.62)clipTo(c,p,z=>{z.globalAlpha=.62;putTooth(z,tooth[0]+m[0]*.52,tooth[1]+m[1]*.1,tooth[2]*1.02,{pulp,sh:0});z.globalAlpha=1;const b=G.bbox([p]);z.fillStyle=lin(z,b.x,b.y,b.x+b.w,b.y+b.h,[[0,rgba(ice(.3),.5)],[1,rgba(ice(.62),.62)]]);z.fillRect(b.x,b.y,b.w,b.h)})}}
 // the clear heart of the block: lit from behind, darker to the rim
 hole(c,[R3],{color:ice(.5),to:ice(.72),depth:30,sh:.8,rough:.6,paint:p=>{radial(p,-10,-30,390,[[0,rgba('#a9e0f7',.95)],[.34,rgba('#5db0e2',.75)],[.7,rgba('#1f64a6',.35)],[1,rgba('#0b2f5c',.0)]]);
  const z=rng(5);for(let i=0;i<11;i++){const a=z()*TAU,b=a+.5+z()*.7,u=[(z()-.5)*180,(z()-.5)*240];p.save();p.globalAlpha=.10+z()*.13;trace(p,[u,pol(0,0,a,430),pol(0,0,b,430)]);p.fillStyle=z()<.5?'#eafaff':'#0a2c57';p.fill();p.restore()}
  for(const[x,w,a]of[[-250,60,.11],[-150,20,.10],[-70,90,.08],[90,30,.10]]){trace(p,[[x,-380],[x+w,-380],[x+w+250,400],[x+190,400]]);p.fillStyle=`rgba(255,255,255,${a})`;p.fill()}}});
 // strings of bubbles that froze as they rose
 bubbles(c,120,31,r=>{const s=Math.floor(r()*9),a=s/9*TAU+.3;const u=.3+r()*.62;return[Math.cos(a+(r()-.5)*.1)*246*u,Math.sin(a+(r()-.5)*.1)*306*u]},[1.6,6],.75);
 ridge(c,[[...R1,R1[0]]],2.2,.85);ridge(c,[[...R2,R2[0]]],1.4,.42);ridge(c,[[...R3,R3[0]]],2,.72);
 grit(c,900,44,r=>{const i=Math.floor(r()*N0),j=(i+1)%N0,u=r(),k=Math.pow(r(),2)*.2,a=[lerp(OUT[i][0],OUT[j][0],u),lerp(OUT[i][1],OUT[j][1],u)];return[a[0]*(1-k),a[1]*(1-k)]},.85)};
// what lies between us and the tooth: two faces of the ice that bend the picture, light, bubbles, rime along the rim
const FACE=[[[96,-352],[262,-250],[252,-34],[52,-150]],[[-256,30],[-70,-34],[-6,150],[-104,330],[-246,300]]],FSH=[[13,8],[-13,7]];
const bends=c=>FACE.forEach((p,i)=>bend(c,p,FSH[i]));
const blockFront=c=>{
 FACE.forEach((p,i)=>{const b=G.bbox([p]);clipTo(c,p,q=>{q.fillStyle=lin(q,b.x,b.y,b.x+b.w,b.y+b.h,i?[[0,'rgba(255,255,255,.20)'],[.5,'rgba(255,255,255,.02)'],[1,'rgba(12,54,104,.20)']]:[[0,'rgba(255,255,255,.26)'],[.55,'rgba(255,255,255,.05)'],[1,'rgba(12,54,104,.16)']]);q.fillRect(b.x,b.y,b.w,b.h);blur(q,5,z=>{z.strokeStyle='rgba(255,255,255,.7)';z.lineWidth=7;trace(z,p);z.stroke()},.6)});ridge(c,[[...p,p[0]]],1.6,.55)});
 // light sliding over the front face
 for(const[x,w,a]of[[-176,44,.2],[-112,13,.26],[116,24,.12]])clipTo(c,R3,q=>{trace(q,[[x,-380],[x+w,-380],[x+w-250,400],[x-250,400]]);q.fillStyle=lin(q,0,-340,0,340,[[0,`rgba(255,255,255,${a*1.5})`],[.6,`rgba(255,255,255,${a*.35})`],[1,`rgba(255,255,255,${a*.8})`]]);q.fill()});
 bubbles(c,40,77,r=>inWin(r,.02),[3,11],.95);
 // rime grows in from the rim, longest in two corners
 const ring=[...R3,R3[0]],pk=(u,m,s)=>Math.exp(-Math.pow((u-m)/s,2));rime(c,ring,1,u=>8+72*pk(u,.285,.05)+76*pk(u,.80,.042),17,{gap:3.6,w:4.4,spread:.62});
 grit(c,520,91,r=>{const i=Math.floor(r()*N0),u=r(),j=(i+1)%N0,k=Math.pow(r(),2.2)*.3,a=[lerp(R3[i][0],R3[j][0],u),lerp(R3[i][1],R3[j][1],u)];return[a[0]*(1-k),a[1]*(1-k)]},.85)};
const CRACK=[[262,-236],[188,-168],[160,-70],[96,-14],[80,92],[18,152],[10,250]];
const blockCrack=c=>{const br=[[[188,-168],[224,-92],[230,-14]],[[160,-70],[98,-96],[38,-78]],[[96,-14],[146,60],[156,136]],[[80,92],[30,88],[-30,112]],[[18,152],[60,196],[66,250]]];
 c.fillStyle='rgba(235,250,255,.15)';trace(c,[...CRACK.slice(0,5),[60,196],[156,136],[230,-14]]);c.fill();M.lines(c,[CRACK,...br],{color:'#0b2c52',w:8,a:.22,taper:.7});blur(c,5,q=>M.lines(q,[CRACK],{color:'#dff6ff',w:12,a:.9,taper:.6}),.8);M.lines(c,[CRACK],{color:'#ffffff',w:6.5,a:.98,taper:.7});M.lines(c,br,{color:'#ffffff',w:3.8,a:.9,taper:.85})};

S.world('house',{gx:900,gy:430});S.nodes=[];S.opts.frame=false;S.opts.backdrop=[1,0,0];S.headline('b1',{sub:'What the pain trials found'});

// ==================== b1: the frozen molar ====================
// 0 s: complete. 'saline' the crack runs and splinters fly, 'ease' the red dims (it does not go out), 'about' a drop gathers, 'day' the sun comes up
{const sal=at('b1','saline'),ez=at('b1','ease'),ab=at('b1','about'),day=at('b1','day'),pulp='#8fdcf8';
 const sky=S.paper(G.rect(-160,420,1400,1080),{z:-320,color:'navy',shadow:0,rich:false,rough:0,res:.8,tex:.3,paint:c=>skyRings(c,905,1050,DAWN,{seed:4,r0:150,step:84})});
 const sn=sun(912,1120,172,-270,'',{});sn.to(day-.7,{y:786},1.25,'soft');sn.parts.halo.set(0,{a:.4}).to(day-.4,{a:.9},.9,'sine');
 const pk=FREE([-160,760,1240,1500],c=>{peaks(c,1130,300,6,{seed:11,t:.4,warm:.5,sunX:900,base:1520});peaks(c,1260,230,5,{seed:23,t:.58,warm:.35,sunX:900,base:1520})},{z:-210,lift:18,res:.8});
 // the cave mouth we look out of
 const mouth=[[-20,900],[30,760],[18,690],[96,640],[150,560],[330,610],[560,560],[770,604],[900,566],[1010,640],[1052,760],[1036,900],[1066,1040],[1030,1210],[1070,1330],[980,1500],[90,1500],[40,1330],[74,1180],[16,1040]];
 const cave=S.paper(G.add(G.rect(-180,380,1440,1160),[mouth.slice().reverse()]),{z:-90,color:ice(.8),to:ice(.95),lift:26,rough:1.6,res:.8,grainy:false,plies:0,tex:.4,paint:c=>M.plies(c,[[[-180,380],[1260,380],[1260,1540],[-180,1540]],mouth],{n:4,step:26,color:ice(.7),to:ice(.93),lift:9})});
 const h=S.group({x:484,y:990,z:0,rot:-5}),TP=[0,-34,.9,0],tip=TIPS.map(([x,y])=>[TP[0]+x*TP[2],TP[1]+(y-2)*TP[2]]);
 const back=FREE([-436,-386,432,400],c=>{blockBack(c,{tooth:TP,pulp});tip.forEach((p,i)=>ache(c,p[0],p[1],104,5+i*4));putTooth(c,TP[0],TP[1],TP[2],{pulp,sh:.7,lift:20});bends(c)},{lift:30,res:1.15,tex:.36});
 // the same block with its red gone quiet, laid over the first on 'ease'
 const calm=FREE([-436,60,432,400],c=>{clipTo(c,[[-436,60],[432,60],[432,400],[-436,400]],q=>{blockBack(q,{tooth:TP,pulp});tip.forEach((p,i)=>ache(q,p[0],p[1],70,5+i*4,{a:.62,hot:.35}));putTooth(q,TP[0],TP[1],TP[2],{pulp,sh:.7,lift:20})});bends(c);c.globalCompositeOperation='destination-in';c.fillStyle=lin(c,0,84,0,170,[[0,'rgba(0,0,0,0)'],[1,'#000000']]);c.fillRect(-500,40,1000,420);c.globalCompositeOperation='source-over'},{lift:0,shadow:0,res:1.15,tex:.36});calm.set(0,{a:0}).to(ez,{a:1},.7,'sine');
 const ring=S.dyn((c,t)=>{const k=t<ez?1:Math.max(.25,1-(t-ez)*1.4);tip.forEach((p,i)=>{for(const o of[0,.5])throb(c,p[0],p[1],86,((t/1.5+o+i*.13)%1),k*.85)})});
 const gl=tip.map(([x,y])=>S.glow({x,y,r:220,color:'#ff3d30',a:.5}));gl.forEach((g,k)=>{for(let t=0;t<ez-.3;t+=.75)g.to(t+k*.1,{a:.72},.25,'sine').to(t+.27+k*.1,{a:.42},.42,'sine');g.to(ez,{a:.14},.7,'sine')});
 const front=FREE([-436,-386,432,400],blockFront,{lift:0,shadow:0,res:1.15,tex:.3});
 const crack=FREE([-60,-260,290,280],blockCrack,{lift:0,shadow:0,res:1.1,tex:0,dir:'down'});crack.show(sal-.06).set(sal-.06,{wipe:0}).to(sal-.06,{wipe:1},.22,'out');
 h.add(back,calm,ring,...gl,front,crack);h.sway({rot:.5,y:4,period:6});
 h.to(sal-.05,{rot:-6.2,s:1.015},.09,'out').to(sal+.05,{rot:-5,s:1},.55,'spring');sfx(sal-.04,'thud',.8);sfx(sal,'snip',.7);
 // splinters thrown off by the crack
 {const q=rng(14);for(let i=0;i<9;i++){const a=-2.6+q()*2.3,n=FREE([-34,-34,34,34],c=>lump(c,0,0,14+q()*15,60+i,{t:.12}),{x:720+q()*90,y:760+q()*90,z:30+i,lift:14,tex:.3});n.from(sal,{s:.2},.12,'out').to(sal,{x:'+='+(Math.cos(a)*(170+q()*220)).toFixed(0),rot:200-q()*400},.95,'out').to(sal,{y:'+='+(-90-q()*130).toFixed(0)},.32,'out').to(sal+.32,{y:'+='+(520+q()*160).toFixed(0)},.6,'in');n.t1=sal+.93}}
 // a drop gathers on the sunlit corner and falls
 {const dr=FREE([-22,-8,22,62],c=>{cut(c,'M0 -6 C5 14 19 24 19 38 C19 51 10 58 0 58 C-10 58 -19 51 -19 38 C-19 24 -5 14 0 -6Z',{color:ice(.1),to:ice(.42),lift:3,th:1.5,edge:ice(.6),rough:.2});c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(-7,32,3.6,8,.3,0,7);c.fill()},{x:905,y:1012,z:34,lift:8,tex:.2});dr.from(ab-.25,{s:0},.75,'soft').to(day+.1,{y:'+=330'},.44,'in');dr.t1=day+.54;sfx(day+.5,'drop',.7)}
 const bed=FREE([-120,1262,1200,1470],c=>{cut(c,G.smooth([[-120,1470],[-120,1352],[60,1330],[250,1366],[470,1352],[700,1372],[930,1340],[1200,1352],[1200,1470]],true),{color:ice(.1),to:ice(.42),lift:10,rough:1.2});rubble(c,-80,300,1356,6,5,{r0:20,r1:52,t:.28,rows:2,drop:44});rubble(c,640,1160,1360,8,8,{r0:20,r1:50,t:.28,rows:2,drop:44})},{z:24,lift:14,res:1,tex:.4});
 // dark ice close to us, a little out of focus
 const fg=FREE([-160,540,1240,1420],c=>blur(c,2.6,q=>{icicle(q,14,540,176,500,3,{t:.88,n:4,con:.4});icicle(q,132,540,84,216,5,{t:.92,n:3,con:.4});icicle(q,1062,540,140,330,7,{t:.86,n:4,con:.45});icicle(q,974,540,58,136,9,{t:.9,n:3,con:.4})}),{z:62,lift:26,res:.7});
 const o=B.b2.t0-.12;S.b1={h,out:o,bg:[sky,sn,pk,cave],near:[bed,fg]};sfx(day-.6,'whoosh',.45);
 S.coverAt=day+.08;S.coverCam={s:1.1,x:0,y:40}}

// ==================== b2: one trial, two rinses ====================
// wide: 'large' the whole crowd of 302, 'randomized' every molar flips to its colour and walks to its side (151 + 151)
{const t0=B.b2.t0-.2,big=at('b2','large'),rnd=at('b2','randomized'),out=at('b2','painful')-.1;
 const field=S.group({x:0,y:0,z:2});field.from(t0,{y:900},.5,'out');field.t1=out+.35;sfx(t0,'slide',.8);S.b1.h.to(t0,{s:.86,y:1090},.5,'io');[S.b1.h,...S.b1.bg,...S.b1.near].forEach(n=>n.hide(t0+.52));
 const HZ=762,wall=FREE([-160,560,1240,1500],c=>{
  crystal(c,[-160,560,1240,1010],13,3,17,{tone:(x,y,r)=>.24+(y-560)/450*.22+(r()-.5)*(x>90&&x<990&&y>620&&y<900?.09:.24),warm:(x,y)=>clamp((x-820)/300)*.6*clamp(1-(y-560)/320)});
  // the frozen lake
  c.save();c.beginPath();c.rect(-160,1000,1400,500);c.clip();c.fillStyle=lin(c,0,1000,0,1420,[[0,ice(.3)],[.25,ice(.42)],[1,ice(.72)]]);c.fillRect(-160,1000,1400,500);
  for(let i=0;i<13;i++){const x=540+(i-6)*150;trace(c,[[540+(i-6)*16,HZ],[540+(i-6)*16+6,HZ],[x*1+(i-6)*170+60,1500],[x*1+(i-6)*170,1500]]);c.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(8,40,86,.10)';c.fill()}
  const q=rng(8),L=[];for(let i=0;i<26;i++){const y=1010+Math.pow(q(),1.4)*400,x=q()*1300-100,k=(y-HZ)/600,p=[[x,y]];for(let j=0;j<4;j++)p.push([p[j][0]+(q()-.3)*190*k,p[j][1]+(q()-.5)*40*k]);L.push(p)}M.lines(c,L,{color:'#ffffff',w:3,a:.55,taper:.8});c.restore();
  // snow line where the wall meets the lake
  cut(c,G.smooth([[-160,1022],[-160,992],[60,1000],[260,986],[460,1000],[650,988],[860,1000],[1060,986],[1240,996],[1240,1020],[900,1016],[540,1024],[180,1016]],true),{color:ice(.02),to:ice(.22),lift:5,rough:1.2});
  carve(c,'302',352,882,286,{a:ice(.62),b:ice(.86),depth:20});carve(c,'molars',800,881,108,{a:ice(.62),b:ice(.82),depth:9});
  grit(c,700,9,r=>[r()*1300-120,570+r()*r()*420],.6)},{lift:0,shadow:0,res:1,tex:.34});
 // 12 rows a side, 7+8+...+17+19 = 151
 const rows=[7,8,9,10,11,12,13,14,15,16,17,19],q=rng(19),L=[],LO=+(process.env.KIT_LO||1);let total=0;
 const spr=rows.map((n,i)=>{const gap=lerp(46,15,i/11),pitch=(516-gap)/n,s=pitch*.93/376,y=HZ+pitch*8.9,k=1.25*LO*Math.max(1,1),w=Math.ceil(430*s*k),h=Math.ceil(690*s*k),haze=i/11*.42;
  const mk=(tint,a)=>{const cv=createCanvas(w,h),x=cv.getContext('2d');x.scale(s*k,s*k);x.translate(215,330);const t=toothPic('pdl');for(const p of TIPS)radial(x,p[0],p[1],120,[[0,'rgba(255,70,52,.95)'],[.5,'rgba(240,50,44,.55)'],[1,'rgba(220,30,40,0)']]);x.drawImage(t.cv,t.x,t.y,t.w,t.h);x.globalCompositeOperation='source-atop';x.fillStyle=rgba(tint,a);x.fillRect(-300,-400,700,800);x.fillStyle=lin(x,0,-300,0,330,[[0,'rgba(255,255,255,.22)'],[.6,'rgba(255,255,255,0)'],[1,'rgba(8,24,60,.2)']]);x.fillRect(-300,-400,700,800);x.fillStyle=rgba(ice(.34),haze);x.fillRect(-300,-400,700,800);return cv};
  return{n,gap,pitch,s,y,w:w/k,h:h/k,cv:{0:null,make:()=>[mk('#fff4dc',.05),mk('#2f9df0',.5),mk('#ffae1a',.52)]}}});
 for(let i=rows.length-1;i>=0;i--){const R=spr[i],n=R.n,slot=[];for(let j=0;j<n;j++)slot.push(24+R.pitch*(j+.5));for(let j=0;j<n;j++)slot.push(540+R.gap+R.pitch*(j+.5));
  const even=slot.map((_,j)=>24+(1032/(2*n))*(j+.5)),mixd=slot.map((_,j)=>j).map(v=>[q(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
  mixd.forEach((dst,src)=>{L.push({R,x0:even[src],x1:slot[dst],cold:dst<n,d:q()*.34,e:q(),hop:.5+q()});total++})}
 if(total!==302)throw Error('302 molars expected, got '+total);
 const crowd=S.dyn((c,t)=>{for(const m of L){const R=m.R,cv=R.pics||(R.pics=R.cv.make()),a=clamp((t-rnd-m.d)/.34),b=E.io(clamp((t-rnd-.3-m.d*.7)/.62)),fl=Math.cos(a*Math.PI),x=lerp(m.x0,m.x1,b),hop=Math.sin(Math.PI*b)*R.pitch*.55*m.hop+Math.sin(Math.PI*a)*R.pitch*.4,pic=a<.5?cv[0]:cv[m.cold?1:2],bob=Math.sin(t*2.1+m.e*6.3)*R.pitch*.012,w=R.w*Math.max(.06,Math.abs(fl));
   c.globalAlpha=.34;c.fillStyle='#06214a';c.beginPath();c.ellipse(x+R.pitch*.1,R.y+R.pitch*.02,R.pitch*.42,R.pitch*.11,0,0,7);c.fill();
   c.globalAlpha=.2;c.save();c.translate(x,R.y);c.scale(1,-.5);c.drawImage(pic,-w/2,-R.h*.955,w,R.h);c.restore();
   c.globalAlpha=1;c.drawImage(pic,x-w/2,R.y-R.h*.955-hop+bob,w,R.h)}},{});
 field.add(wall,crowd);sfx(rnd,'flip',.8);sfx(rnd+.3,'whoosh',.5);
 // dark ice near the lens
 const nf=FREE([-160,560,1240,1440],c=>blur(c,3,q=>{for(const[x,y,r,s]of[[-10,1408,150,3],[1096,1412,140,4]])lump(q,x,y,r,s,{t:.76});icicle(q,-6,560,120,250,31,{t:.84});icicle(q,1090,560,120,210,33,{t:.84})}),{z:40,lift:20,res:.7});nf.from(t0,{y:900},.5,'out');nf.t1=out+.35}

// extreme close-up: two root canals side by side. 'painful' the tips throb, 'final' the canals are emptied, 'rinse' needles stand ready,
// 'ice-cold' blue runs down on the left and frost grows into the dentin, 'room' gold runs down on the right and nothing freezes
{const t0=at('b2','painful')-.42,got=at('b2','got'),fin=at('b2','final'),rin=at('b2','rinse'),cold=at('b2','ice-cold'),room=at('b2','room'),t1=B.b3.t0+.25,mk=(side)=>{const L=side<0,g=S.group({x:L?0:0,y:0,z:10}),q=S.group({x:L?252:828,y:966}),a=K.apex(S,{x:0,y:0,s:1.5,curve:L?-.16:.16,pulp:'pdl',fill:.42,fillColor:L?'#5cbcf0':'#b9dad6',w:380,h:620,seed:L?3:5}),P=a.at,sc=1.5;
  const back=S.paper(G.rect(-285,-470,570,960),{color:'#3a1c14',shadow:0,rough:0,rich:false,res:.6});
  const red=FREE([-285,-40,285,500],c=>ache(c,P.apex[0]*sc,P.apex[1]*sc+22,124,L?4:9,{}),{lift:0,shadow:0,res:1});
  const ring=S.dyn((c,t)=>{for(const o of[0,.5])throb(c,P.apex[0]*sc,P.apex[1]*sc+22,100,(t/1.35+o)%1,.9)});
  a.parts.fill.set(0,{wipe:0}).to(L?cold:room-.12,{wipe:1},L?.95:.62,'sine');a.parts.canal.to(fin-.28,{wipe:0},.62,'io');
  // tip of the needle about 1.4 mm short of the constriction (110 units = 1 mm)
  const path=P.path.map(([x,y])=>[x*sc,y*sc]),TY=(P.constriction[1]-150)*sc,k0=path.reduce((b,p,i)=>Math.abs(p[1]-TY)<Math.abs(path[b][1]-TY)?i:b,0),kC=path.reduce((b,p,i)=>Math.abs(p[1]-P.constriction[1]*sc)<Math.abs(path[b][1]-P.constriction[1]*sc)?i:b,0),half=i=>lerp(64,14,clamp(i/kC)),tan=path[Math.max(0,k0-8)],rot=Math.atan2(-(path[k0][0]-tan[0]),path[k0][1]-tan[1])*180/Math.PI,go=L?cold:room;
  // blood-red tip sits between bone and root
  const kids=a.kids.slice(),bone=kids[0],rest=kids.slice(1);const gb=S.group({s:sc});gb.add(bone);const gr=S.group({s:sc});gr.add(...rest);
  q.add(back,gb,red,ring,gr);
  if(L){
   // the cold soaks into the root, then frost blades
   const rs=a.parts.root.shape[0].map(([x,y])=>[x*sc,y*sc]),chill=blend([-330,-560,330,300],c=>clipTo(c,rs,z=>{for(let i=0;i<path.length;i+=6)radial(z,path[i][0],path[i][1],lerp(300,150,i/path.length),[[0,'rgba(74,164,232,.30)'],[.5,'rgba(74,164,232,.16)'],[1,'rgba(74,164,232,0)']])}),'color',{m:0});chill.to(cold+.1,{m:1},1.1,'sine');
   const upTo=Math.floor(kC*1.02),wall=d=>path.slice(4,upTo).map((p,i)=>[p[0]+d*(half(i+4)+5),p[1]]),grow=(u)=>lerp(92,30,u);
   const fr=FREE([-300,-560,300,330],c=>{clipTo(c,rs,z=>{crust(z,wall(-1),1,grow,31);crust(z,wall(1),-1,grow,33);const r=rng(6);for(const[u,d,o,k]of[[.10,-1,196,25],[.30,-1,150,17],[.52,-1,128,21],[.76,-1,86,13],[.20,1,176,17],[.42,1,150,24],[.64,1,112,15],[.88,1,72,11]]){const i=Math.floor(u*upTo);cut(z,moved(flakeShape(k,.085),path[i][0]+d*o,path[i][1],1,r()*60),{color:'#ffffff',to:ice(.14),lift:3,th:1.2,rough:.1})}grit(z,700,3,q=>{const i=Math.floor(q()*upTo),d=q()<.5?1:-1;return[path[i][0]+d*(half(i)+q()*q()*170),path[i][1]+(q()-.5)*30]},.9)})},{lift:0,shadow:0,dir:'down',res:1.15,tex:.2});fr.show(cold).set(cold,{wipe:0}).to(cold+.12,{wipe:1},1.15,'sine');q.add(chill,fr)}
  const n=K.needle(S,{x:path[k0][0]-(L?1:1),y:-900,rot,s:1.36,len:470,stop:520,color:L?'blue2':'gold'});n.from(got-.1,{y:-1300},.8,'soft');n.to(rin-.1,{y:path[k0][1]},.55,'io');q.add(n);
  // the stream: out of the side vent, round below the tip, back up along both walls
  const flow=S.dyn((c,t)=>{const T0=t-go;if(T0<0)return;for(let i=0;i<30;i++){const v=T0*.62-i/30;if(v<0)continue;const u=v%1,d=i%2?1:-1,deep=i%5===0,at=w=>{const k=deep?(w<.4?lerp(k0,kC-6,w/.4):lerp(kC-6,0,(w-.4)/.6)):lerp(k0-6,0,w),j=clamp(Math.round(k),0,path.length-1);return[path[j][0]+d*half(j)*(deep&&w<.4?.1+w:.66),path[j][1]]},p=[at(Math.max(0,u-.05)),at(Math.max(0,u-.025)),at(u)];line(c,p,{color:'#ffffff',w:5,a:.75*Math.sin(Math.PI*u)});if(i%3===0)dot(c,p[2][0],p[2][1]-6,4.6,'#ffffff',.8*Math.sin(Math.PI*u))}});q.add(flow);
  // a rounded front, so the liquid never ends in a straight cut
  const cap=S.dyn((c,t)=>{const f=a.parts.fill,w=f.get('wipe',t);if(w<=.02||w>=.97)return;const m=f.bake(),y=(m.y+m.h*w+f.get('y',t))*sc-5,i=path.reduce((b,p,j)=>Math.abs(p[1]-y)<Math.abs(path[b][1]-y)?j:b,0),r=half(i)*1.02,x=path[i][0];c.fillStyle=lin(c,x-r,0,x+r,0,L?[[0,'#a9dcf6'],[.5,'#7cc0ea'],[1,'#4f97d0']]:[[0,'#e8f4f0'],[.5,'#c4deda'],[1,'#8db5b1']]);c.beginPath();c.ellipse(x,y,r,r*.62,0,0,Math.PI);c.lineTo(x-r,y-7);c.lineTo(x+r,y-7);c.fill();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=3.4;c.beginPath();c.ellipse(x,y,r-3,r*.62-3,0,.25,2.7);c.stroke()});q.kids=q.kids.filter(z=>z!==n&&z!==flow);cap.parent=null;q.add(cap);q.kids.push(n,flow);
  g.add(q);g.from(t0,{x:L?-640:640},.42,'out');g.t1=t1+.4;return{g,q,a,n}};
 const Lp=mk(-1),Rp=mk(1);sfx(t0,'whoosh',.7);sfx(t0+.4,'thud',.8);sfx(got,'slide',.5);sfx(cold,'pop',.6);sfx(room,'pop',.5);
 // the seam: each half brings its own edge, ice on the left, brass on the right
 {const q=rng(5),e=[],i0=[];for(let i=0;i<=16;i++){const y=540+i*60;e.push([545,y]);i0.push([500-q()*22*(i%2?1.2:.3),y+(q()-.5)*20])}
  const si=FREE([470,540,548,1480],c=>{cut(c,[[...i0,...e.slice().reverse()]],{color:ice(.2),to:ice(.5),lift:14,th:0,rough:.8});for(let i=0;i<16;i++){const k=[522+(q()-.5)*14,lerp(i0[i][1],i0[i+1][1],.5)];facet(c,[i0[i],i0[i+1],k],.16+q()*.12);facet(c,[i0[i],k,e[i]],.06+q()*.12);facet(c,[k,i0[i+1],e[i+1],e[i]],.34+q()*.16)}},{lift:16}),
  br=FREE([538,540,576,1480],c=>{cut(c,G.rect(541,540,30,960),{color:'gold',lift:12,th:3,rough:.8,cyl:'x'});for(let y=580;y<1480;y+=74)cut(c,G.ellipse(556,y,6),{color:'gold',lift:3,th:1.2,rough:.1})},{lift:16});Lp.g.add(si);Rp.g.add(br)}
 const C1=FREE([-90,-90,92,98],c=>coin(c,84,true),{x:462,y:716,z:34,lift:20,res:1.3}),C2=FREE([-90,-90,92,98],c=>coin(c,84,false),{x:618,y:716,z:35,lift:20,res:1.3});
 C1.from(t0+.42,{s:.2,rot:-90},.5,'spring').hide(t1+.4);C2.from(t0+.5,{s:.2,rot:90},.5,'spring').hide(t1+.4);sfx(t0+.45,'tap',.6);
 C1.to(cold-.06,{s:1.28,rot:16},.16,'out').to(cold+.12,{s:1,rot:0},.55,'spring');C2.to(room-.06,{s:1.28,rot:-12},.16,'out').to(room+.12,{s:1,rot:0},.55,'spring')}

// ==================== b3: six hours later ====================
// 'hours later' one hand sweeps from 12 to 6 and paints six hours gold; the clock is a pair of doors that split on that line.
// Behind them: ten layers of ice and ten layers of rock, one zero line, 67 px a point. 'three' pain rises to 3.33 on the right, 'ten' all ten layers light up,
// 'half' it rises to 0.47 on the left. The numbers float on the surface.
{const t0=B.b3.t0-.3,U=67,Z0=1290,Y=v=>Z0-U*v,CY=(Y(0)+Y(10))/2,CX=540,go=at('b3','hours')+.04,open=at('b3','pain')-.2,three=at('b3','three'),ten=at('b3','ten'),room=at('b3','room'),cold=at('b3','ice-cold'),half=at('b3','half'),t1=B.b4.t0+.2;
 // ---- the doors
 const clock=(c,L)=>{c.save();c.beginPath();c.rect(L?-200:CX,400,L?CX+200:900,1200);c.clip();
  if(L)crystal(c,[-160,470,570,1500],6,8,41,{tone:(x,y,r)=>.62+(r()-.5)*.22+(y-900)/3200});else crystal(c,[510,470,1240,1500],6,8,43,{ramp:sand,tone:(x,y,r)=>.62+(r()-.5)*.2+(y-900)/3200});
  const e=(r,o)=>cut(c,G.ellipse(CX,CY,r),{rough:.6,...o});
  e(424,{color:'brass',lift:26,th:9});e(398,{color:L?ice(.82):sand(.82),to:L?ice(.95):sand(.95),lift:5});for(let i=0;i<72;i++){const p=pol(CX,CY,i/72*TAU,411);dot(c,p[0],p[1],3.6,'#fbe6ab',.95);dot(c,p[0]+1,p[1]+1.2,2.6,'#8a5716',.5)}
  e(386,{color:'brass',lift:6,th:3});e(374,{color:L?ice(.06):'#fff3d6',to:L?ice(.28):'#ecc988',lift:5});e(300,{color:L?ice(.14):'#fbe3b2',to:L?ice(.36):'#dfb064',lift:6});
  for(let i=0;i<60;i++){const a=i/60*TAU,k=i%5?16:30;line(c,[pol(CX,CY,a,366),pol(CX,CY,a,366-k)],{color:L?'#123a6b':'#5c3210',w:i%5?3:7,cap:'butt',a:.9})}
  for(let i=0;i<12;i++){const a=(i-3)/12*TAU,p=pol(CX,CY,a,304);if(i%3){c.save();c.translate(...pol(CX,CY,a,306));c.rotate(a);cut(c,G.rrect(-24,-9,48,18,4),{color:L?ice(.78):sand(.78),lift:3,rough:.2});c.restore()}else if(i&&i!==6)raise(c,String(i),p[0],p[1]+42,116,{a:L?ice(.76):sand(.72),b:L?ice(.9):sand(.88),edge:L?'#ffffff':'#fff0cc',th:2.5,lift:5,rim:.3})}
  // guilloche: fine engraved petals round the axis
  const W=[];for(let i=0;i<48;i++){const a=i/48*TAU;W.push([...Array(13)].map((_,k)=>pol(CX,CY,a+Math.sin(k/12*Math.PI)*.34,70+k/12*186)));W.push([...Array(13)].map((_,k)=>pol(CX,CY,a-Math.sin(k/12*Math.PI)*.34,70+k/12*186)))}M.lines(c,W,{color:L?'#2a6aa8':'#a8691f',w:1.5,a:.42});
  // 12 and 6 are shared by both doors
  for(const[s,y]of[['12',CY-304+42],['6',CY+304+42]])raise(c,s,CX,y,116,{a:L?ice(.76):sand(.72),b:L?ice(.9):sand(.88),edge:L?'#ffffff':'#fff0cc',th:2.5,lift:5,rim:.3});c.restore()};
 const dL=FREE([-160,440,CX,1500],c=>clock(c,true),{z:40,lift:30,res:.95}),dR=FREE([CX,440,1240,1500],c=>clock(c,false),{z:40,lift:30,res:.95});
 // six hours, painted by the hand
 const gold=(()=>{let cv;const L=+(process.env.KIT_LO||1);return S.dyn((c,t,n)=>{const a=n.get('m',t);if(a<=0)return;if(!cv){cv=createCanvas(Math.ceil(300*L),Math.ceil(600*L));const q=cv.getContext('2d');q.scale(L,L);q.translate(0,300);cut(q,G.arc(0,0,64,244,-90,90),{color:'#ffd166',to:'#e2952a',lift:0,th:0,rough:.3});for(let i=0;i<37;i++){const b=-Math.PI/2+i/36*Math.PI;line(q,[pol(0,0,b,70),pol(0,0,b,240)],{color:i%6?'#c57a1c':'#8a4a10',w:i%6?1.6:4,a:i%6?.5:.75})}lit.foil(q,0,-300,300,600,{a:.4})}c.save();c.beginPath();c.moveTo(0,0);c.arc(0,0,400,-Math.PI/2,-Math.PI/2+a*Math.PI);c.closePath();c.clip();c.drawImage(cv,0,-300,300,600);c.restore()},{x:CX,y:CY,z:41,m:0})})();
 const hand=FREE([-44,-260,44,268],c=>{const P='M0 262 L30 178 L13 166 L11 -150 C30 -162 40 -182 40 -204 C40 -230 22 -246 0 -246 C-22 -246 -40 -230 -40 -204 C-40 -182 -30 -162 -11 -150 L-13 166 L-30 178Z';cut(c,P,{color:'#173a6c',to:'#0a1f42',lift:0,th:5,rough:.4});cut(c,'M0 262 L0 -150 L-11 -150 L-13 166 L-30 178Z',{color:'#3f73b4',to:'#1d4a86',lift:0,th:0,rough:.1});hole(c,G.ellipse(0,-204,21),{color:'#e9b44c',to:'#b97a20',depth:5,rough:.1});cut(c,G.ellipse(0,0,46),{color:'brass',lift:6,th:3,rough:.2});cut(c,G.ellipse(0,0,24),{color:'#173a6c',lift:4,rough:.1})},{x:CX,y:CY,z:43,rot:180,lift:22,res:1.2});
 const face=[dL,dR,gold,hand];face.forEach(n=>n.from(t0,{y:'-=1000'},.42,'out'));sfx(t0,'whoosh',.8);sfx(t0+.4,'thud',1);
 hand.to(go,{rot:360},.72,'io');gold.to(go,{m:1},.72,'io');for(let i=0;i<6;i++)sfx(go+.08+i*.11,'tick',.8);
 dL.to(open-.06,{x:14},.08,'out').to(open+.02,{x:-760},.5,'in');dR.to(open-.06,{x:-14},.08,'out').to(open+.02,{x:760},.5,'in');gold.to(open-.06,{x:CX-14},.08,'out').to(open+.02,{x:CX+760},.5,'in');dL.t1=dR.t1=gold.t1=open+.54;hand.to(open+.02,{y:'+=1000',rot:'+=64'},.46,'in');hand.t1=open+.5;sfx(open,'slide',1);
 // ---- ten layers each side
 const strata=(c,L)=>{const x0=L?-160:566,x1=L?514:1240,q=rng(L?61:67),R=L?ice:sand,hide=L?-1:1;c.fillStyle=R(.5);c.fillRect(x0,440,x1-x0,1100);
  crystal(c,[x0,440,x1,Y(10)+12],7,2,71,{ramp:L?undefined:sand,tone:(x,y,r)=>.5+(r()-.5)*.2});
  for(let i=10;i>=1;i--){const top=Y(i),t=L?.30+(10-i)*.045:.34+(10-i)*.046,edge=[];for(let x=x0;x<=x1;x+=22)edge.push([x,top+(q()-.5)*2.4]);
   cut(c,[[...edge,[x1,1520],[x0,1520]]],{color:R(t),to:R(t+.13),lift:8,th:0,rough:.2,rim:1.1});clipTo(c,[[x0,top],[x1,top],[x1,top+U+2],[x0,top+U+2]],z=>{
    if(L){const n=9;for(let k=0;k<n;k++){const a=lerp(x0,x1,k/n)+q()*20,w=(x1-x0)/n,m=[a+w*(.3+q()*.4),top+U*(.55+q()*.6)];facet(z,[[a,top+4],[a+w,top+4],m],clamp(t-.03+(q()-.5)*.16),{lift:1.6,rim:.5});if(q()<.6)facet(z,[m,[a+w,top+4],[a+w*1.4,top+U+4],[a+w*.4,top+U+4]],clamp(t+.05+(q()-.5)*.14),{lift:1.6,rim:.5})}
     bubbles(z,9,300+i,r=>[lerp(x0,x1,r()),top+8+r()*(U-14)],[1.6,6],.6)}
    else{// a timber wall: one board per point, grain that bends round the knots, brass nails
     const kn=[[],[[930,.5,15]],[],[[700,.46,17]],[[1010,.55,13]],[],[[640,.52,14]],[[885,.5,18]],[],[[760,.5,15]],[[1000,.5,14]]][i]||[],bend=(x,u)=>kn.reduce((s,[kx,ku,r])=>s+(u-ku<0?-1:1)*r*.92*Math.exp(-Math.pow((x-kx)/(r*2.6),2))*Math.max(0,1-Math.abs(u-ku)*1.5),0),L1=[];
     for(let k=0;k<7;k++){const u=(k+.7)/7.4;L1.push([...Array(60)].map((_,j)=>{const x=lerp(x0,x1,j/59);return[x,top+u*U+bend(x,u)+Math.sin(j*.26+i*2+k*.6)*1.9]}))}M.lines(z,L1,{color:R(clamp(t+.28)),w:2,a:.5});M.lines(z,L1.map(p=>p.map(([x,y])=>[x,y+2])),{color:R(Math.max(0,t-.26)),w:1.4,a:.45});
     for(const[kx,ku,r]of kn)for(let j=0;j<4;j++)cut(z,G.blob(kx,top+ku*U,r*1.5*(1-j*.24),r*.86*(1-j*.24),{seed:i*7+j,amp:.08}),{color:R(clamp(t+.10+j*.08)),to:R(clamp(t+.24+j*.08)),lift:j?1:0,th:0,rough:.3,rim:.5});
     const J=[0,905,690,1010,760,640,945,720,860,665,960][i];line(z,[[J,top+3],[J,top+U]],{color:R(1),w:3.4,cap:'butt',a:.75});line(z,[[J+3,top+3],[J+3,top+U]],{color:R(clamp(t-.2)),w:1.8,cap:'butt',a:.7});for(const X of[J-17,J+20])for(const Yy of[.28,.74]){cut(z,G.ellipse(X,top+Yy*U,4.6),{color:'gold',to:'#8a5716',lift:2,th:.8,rough:0});dot(z,X-1.3,top+Yy*U-1.5,1.3,'#fff3cf',.9)}}})}
  // darker toward the outer edge, so the middle holds the eye
  c.fillStyle=lin(c,L?-60:1140,0,L?340:740,0,[[0,'rgba(3,10,28,.62)'],[1,'rgba(3,10,28,0)']]);c.fillRect(x0,440,x1-x0,1100)};
 const wL=FREE([-160,440,514,1500],c=>strata(c,true),{z:-60,lift:0,shadow:0,res:.95,tex:.4}),wR=FREE([566,440,1240,1500],c=>strata(c,false),{z:-60,lift:0,shadow:0,res:.95,tex:.4}),gut=S.paper(G.rect(500,440,80,1060),{z:-70,color:'#060e20',shadow:0,rough:0,rich:false,res:.5});
 // pain: a red mass whose top is the value, exactly
 const mass=(c,L,h)=>{const x0=L?-160:566,x1=L?514:1240,top=Z0-h,q=rng(L?81:83);radial(c,(x0+x1)/2,top,360,[[0,'rgba(255,92,66,.5)'],[1,'rgba(255,60,50,0)']],[x0,top-300,x1-x0,300]);
  c.save();c.beginPath();c.rect(x0,top,x1-x0,500);c.clip();c.fillStyle=lin(c,0,top,0,top+240,[[0,blood(.3)],[.35,blood(.46)],[1,blood(.72)]]);c.fillRect(x0,top,x1-x0,500);
  const layers=Math.max(1,Math.round(h/38));for(let i=1;i<layers+2;i++){const y=top+i*36+6,p=[];for(let x=x0;x<=x1;x+=16)p.push([x,y+Math.sin(x/47+i*1.9)*9+Math.sin(x/19+i)*3.5]);cut(c,[[...p,[x1,1500],[x0,1500]]],{color:blood(.34+i*.075),to:blood(.46+i*.08),lift:6,th:0,rough:.8,rim:.9})}
  if(!L){let i=0;for(const[X,Yo,d,len,w]of[[566,.42,8,230,8],[1240,.70,190,300,9],[700,1.1,-58,150,6]])M.vessels(c,{from:[X,top+Yo*h],dir:d,len,w,color:blood(.66),seed:7+i++*5,depth:3,a:.6,side:.05})}
  c.fillStyle='#ffd9bd';c.fillRect(x0,top,x1-x0,4.5);c.fillStyle='rgba(255,140,105,.8)';c.fillRect(x0,top+4.5,x1-x0,5);c.restore()};
 const h3=3.33*U,h0=.47*U,mR=FREE([566,Z0-h3-300,1240,Z0+160],c=>mass(c,false,h3),{z:-20,y:h3+12,lift:0,shadow:0,res:1,tex:.4}),mL=FREE([-160,Z0-h0-300,514,Z0+160],c=>mass(c,true,h0),{z:-20,y:h0+12,lift:0,shadow:0,res:1,tex:.4});
 mR.show(open).set(open,{a:0}).to(three-.62,{a:1},.2,'lin').to(three-.6,{y:0},.72,'soft');mL.show(open).set(open,{a:0}).to(half-.3,{a:1},.12,'lin').to(half-.28,{y:0},.6,'spring');sfx(three-.55,'whoosh',.6);sfx(three+.05,'thud',.6);sfx(half,'drop',.8);
 const num=(s,x,o)=>FREE([-250,-230,250,30],c=>raise(c,s,0,0,250,o),{x,y:Z0+90,z:-6,lift:16,res:1.1,tex:.4});
 const n3=num('3.3',822,{a:'#fff6de',b:'#f0cf94',edge:'#6b3710',th:11}),n0=num('0.5',254,{a:'#ffffff',b:'#bfe3f7',edge:'#123f73',th:11});
 n3.show(three-.62).to(three-.6,{y:Z0-h3-6},.78,'soft').sway({rot:.9,y:3,period:3.1});n0.show(half-.32).to(half-.3,{y:Z0-h0-6},.7,'spring').sway({rot:.8,y:2.4,period:2.7});
 // the shelf that carries the zero line
 const shelf=FREE([-160,Z0-2,1240,1500],c=>{for(const L of[1,0]){const x0=L?-160:540,x1=L?540:1240,R=L?ice:sand;cut(c,G.rect(x0,Z0,x1-x0,230),{color:R(.72),to:R(.92),lift:0,th:0,rough:.3});const q=rng(L?91:93);for(let i=0;i<8;i++){const x=lerp(x0,x1,i/8)+q()*20;facet(c,[[x,Z0+8],[x+88,Z0+8],[x+30+q()*40,Z0+60+q()*40]],.74+q()*.14,{ramp:R,lift:2,rim:.4})}}cut(c,G.rect(-160,Z0,1400,9),{color:'brass',lift:5,th:2,rough:.1})},{z:6,lift:14,res:.8});
 // the ruler
 const rule=FREE([-52,Y(10)-46,52,Z0+40],c=>{cut(c,G.rrect(-46,Y(10)-40,92,Z0-Y(10)+74,14),{color:'brass',lift:0,th:5,rough:.4});cut(c,G.rrect(-37,Y(10)-31,74,Z0-Y(10)+56,9),{color:'#fff4d8',to:'#e8cd96',lift:4,rough:.3});
  for(let i=0;i<=100;i++){const y=Y(i/10),k=i%10?(i%5?9:15):24;for(const d of[-1,1])line(c,[[d*36,y],[d*(36-k),y]],{color:'#3a2208',w:i%10?1.5:4,cap:'butt',a:.9})}for(let i=0;i<=10;i++){c.font=font(i%5?34:44,800);c.textAlign='center';c.fillStyle='rgba(255,255,255,.8)';c.fillText(String(i),.8,Y(i)+(i%5?12.5:16.5));c.fillStyle=i%5?'#5c3a12':'#2a1606';c.fillText(String(i),0,Y(i)+(i%5?11.5:15.5))}},{x:CX,y:0,z:12,lift:18,res:1.25});
 // 'out of ten': light runs up the layers
 const run=S.dyn((c,t)=>{for(let i=1;i<=10;i++){const u=(t-ten+.42-(i*.052))/.42;if(u<=0||u>=1)continue;c.fillStyle=`rgba(255,236,190,${(.4*Math.sin(Math.PI*u)).toFixed(3)})`;c.fillRect(566,Y(i),700,U-3);c.fillStyle=`rgba(214,242,255,${(.34*Math.sin(Math.PI*u)).toFixed(3)})`;c.fillRect(-160,Y(i),674,U-3)}},{z:-30});run.show(ten-.4).hide(ten+.7);for(let i=0;i<10;i++)sfx(ten-.36+i*.052,'tick',.35);
 const lab=FREE([-190,-44,190,48],c=>plate(c,'Mean pain, 0 to 10',0,0,38,{color:'#fffaf0',to:'#ecd9ae',ink:'#3a2208',edge:'#9a6a24',pad:.7}),{x:CX,y:568,z:26,lift:14,res:1.3});lab.from(open+.3,{y:470},.4,'soft');
 const em=(x,L)=>FREE([-76,-76,78,82],c=>coin(c,70,L),{x,y:706,z:14,lift:16,res:1.3}),eL=em(100,true),eR=em(980,false);
 eR.to(room-.05,{s:1.35,rot:14},.16,'out').to(room+.12,{s:1,rot:0},.5,'spring');eL.to(cold-.05,{s:1.35,rot:-14},.16,'out').to(cold+.12,{s:1,rot:0},.5,'spring');sfx(room,'tap',.5);sfx(cold,'tap',.5);
 // rime creeps over the cold side while it is named
 const fr=FREE([-160,440,514,1300],c=>{crust(c,[[-70,1290],[-70,440]],1,u=>96+44*Math.pow(Math.sin(u*8+.5),2),71,{gap:62});crust(c,[[-70,476],[500,476]],1,u=>92+58*Math.pow(Math.sin(u*6.5+1.2),2),75,{gap:58})},{z:-26,lift:3,res:1,tex:.2});fr.show(cold-.1).set(cold-.1,{a:0,x:-60}).to(cold-.1,{a:.9,x:0},.7,'out');
 for(const n of[wL,wR,gut,mR,mL,n3,n0,shelf,rule,lab,eL,eR,fr])n.t1=t1;
 // everything of this picture lies under the face that rises next
 for(const n of[wL,wR,gut,mR,mL,n3,n0,shelf,rule,run,lab,eL,eR,fr])n.o.order=-90+(n.o.z||0)*.2;for(const n of[wL,wR,gut,shelf,rule,eL,eR])n.show(open-.08)}

// ==================== b4: did the operator know? ====================
// extreme close-up: the operator's eyes. 'operator' a blink, 'knew' the eyes go to the frosted syringe, 'cold' a snow crystal shines in both lenses
const skin=rampOf(['#fbe3c8','#efc79f','#dfa878','#c78655','#a4683f','#7f4a2c','#5a3120','#3b1f15']);
{const t0=B.b4.t0-.28,opr=at('b4','operator'),knew=at('b4','knew'),cold=at('b4','cold'),out=at('b4','small')+.12,EX=212;
 const wall=S.paper(G.rect(-160,420,1400,1100),{z:-40,color:ice(.86),shadow:0,rough:0,rich:false,res:.6,tex:.3,paint:c=>{crystal(c,[-160,420,1240,1500],8,7,97,{tone:(x,y,r)=>.84+(r()-.5)*.1});radial(c,190,700,520,[[0,'rgba(255,214,140,.34)'],[1,'rgba(255,200,120,0)']]);for(const[x,y,r]of[[60,1010,64],[1020,960,58],[1050,700,40],[24,760,34]])blur(c,4,q=>{q.fillStyle='rgba(255,214,140,.5)';q.beginPath();q.arc(x,y,r,0,7);q.fill()},.5)}});
 const f=S.group({x:540,y:868,z:0}),eye=d=>G.smooth([[-120,4],[-78,-48],[-6,-70],[66,-52],[116,20],[66,46],[-4,52],[-76,38]].map(([x,y])=>[d*(x)+d*EX*1,y]),true)[0].map(p=>p),EY=[-1,1].map(d=>{const e=G.smooth([[-122,2],[-80,-50],[-8,-72],[64,-54],[116,22],[64,48],[-6,54],[-78,38]],true)[0];return e.map(([x,y])=>[d*EX+(d<0?x:-x),y])});
 const ball=FREE([-370,-110,370,110],c=>{for(const e of EY){const m=mid(e);cut(c,[e.map(([x,y])=>[m[0]+(x-m[0])*1.14,m[1]+(y-m[1])*1.3])],{color:'#fbf6ee',to:'#d9d2cc',lift:0,th:0,rough:.1});M.lines(c,[0,1,2,3,4,5].map(i=>{const s=i<3?-1:1,x=m[0]+s*112,y=m[1]+(i%3-1)*17;return[[x,y],[x-s*18,y+(i%2?3:-3)],[x-s*40,y+(i%3-1)*5]]}),{color:'#d2715f',w:2,a:.45,taper:.9});clipTo(c,e,q=>{q.fillStyle=lin(q,0,-74,0,20,[[0,'rgba(40,16,12,.62)'],[.55,'rgba(40,16,12,.16)'],[1,'rgba(40,16,12,0)']]);q.fillRect(-400,-110,800,220)})}},{lift:0,shadow:0,res:1.2,tex:.2});
 const iris=d=>FREE([-70,-70,70,70],c=>{cut(c,G.ellipse(0,0,63),{color:'#2b1a10',lift:2,th:0,rough:.4});cut(c,G.ellipse(0,0,58),{color:'#8a5a24',to:'#5a3514',lift:0,th:0,rough:.2});const q=rng(9);for(let i=0;i<72;i++){const a=i/72*TAU+(q()-.5)*.05;line(c,[pol(0,0,a,25+q()*5),pol(0,0,a+(q()-.5)*.1,44+q()*12)],{color:['#e2ab55','#b77d33','#f1cc83','#6f4519'][i%4],w:1.5+q()*2.4,a:.85})}cut(c,G.ellipse(0,0,27),{color:'#120a08',lift:2,th:0,rough:.3});c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(-19,-24,12,9,-.5,0,7);c.fill();c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(21,20,6,5,0,0,7);c.fill()},{x:d*EX+d*-4,y:-12,lift:0,shadow:0,res:1.4,tex:.2});
 const I=[iris(-1),iris(1)];
 const lid=d=>{const e=EY[d<0?0:1],m=mid(e);return FREE([m[0]-150,-120,m[0]+150,80],c=>{cut(c,[e.map(([x,y])=>[m[0]+(x-m[0])*1.12,m[1]+(y-m[1])*1.18+4])],{color:skin(.42),to:skin(.6),lift:3,rough:.2});line(c,G.smooth([[m[0]-108,24],[m[0]-50,50],[m[0]+10,54],[m[0]+70,44],[m[0]+112,22]],false)[0],{color:'#2a140c',w:7,a:.9})},{y:-150,lift:4,res:1})},L=[lid(-1),lid(1)];
 // the face: one sheet with two eye openings, contour plies round the sockets, a raised nose
 const face=FREE([-500,-340,500,640],c=>{const o=G.smooth([[-452,-350],[-470,-120],[-458,60],[-430,250],[-350,470],[-240,650],[240,650],[350,470],[430,250],[458,60],[470,-120],[452,-350]],true);
  cut(c,G.add(o,[EY[0]],[EY[1]]),{color:skin(.30),to:skin(.56),lift:0,th:6,edge:skin(.8),rough:.8});
  // contour plies: side of the head, temples
  for(const[k,t]of[[.93,.33],[.85,.29]])cut(c,G.add(G.smooth([[-452,-350],[-470,-120],[-458,60],[-430,250],[-350,470],[-240,650],[240,650],[350,470],[430,250],[458,60],[470,-120],[452,-350]].map(([x,y])=>[x*k,y]),true),[EY[0]],[EY[1]]),{color:skin(t-.03),to:skin(t+.22),lift:4,th:0,rough:1,rim:.4});
  for(const e of EY){const m=mid(e);for(const[k,ky,t,l]of[[1.46,1.95,.40,-1],[1.32,1.62,.46,-1],[1.2,1.34,.52,-1]]){const r=G.smooth(e.filter((_,i)=>i%7===0).map(([x,y])=>[m[0]+(x-m[0])*k,m[1]-6+(y-m[1])*ky]),true);hole(c,G.add(r,[e]),{color:skin(t),to:skin(t+.12),depth:6,rough:.6,sh:.55})}
   cut(c,G.add(G.smooth(e.filter((_,i)=>i%7===0).map(([x,y])=>[m[0]+(x-m[0])*1.1,m[1]+(y-m[1])*(y<m[1]?1.3:1.16)]),true),[e]),{color:skin(.26),to:skin(.42),lift:5,th:1,rough:.3});
   // lashes on the upper lid, short ones below
   const d=m[0]<0?-1:1,up=e.filter(([x,y])=>y<m[1]+8).sort((p,q)=>d*(p[0]-q[0])),at_=u=>up[Math.round(clamp(u)*(up.length-1))];
   for(let i=0;i<11;i++){const u=.30+i*.066,[x,y]=at_(u),k=(u-.3)/.66,dx=d*(5+30*k),dy=-(17+15*Math.sin(Math.PI*Math.min(1,.25+k*.7))),w=7.5;c.fillStyle='#23110a';c.beginPath();c.moveTo(x-d*w/2,y+3);c.quadraticCurveTo(x+dx*.10-d*w*.3,y+dy*.72,x+dx,y+dy);c.quadraticCurveTo(x+dx*.42+d*w*.35,y+dy*.42,x+d*w/2,y+3);c.closePath();c.fill()}
   M.lines(c,[up.map(([x,y])=>[x,y-1])],{color:'#23110a',w:10,a:.96,taper:.6});
   M.lines(c,[G.smooth([[-112,-62],[-60,-98],[6,-112],[70,-96],[112,-46]].map(([x,y])=>[m[0]+(m[0]<0?x:-x),y]),false)[0]],{color:'#6b3a22',w:5,a:.6,taper:.6})}
  // nose: lit left plane, shaded right plane
  cut(c,G.smooth([[-34,-150],[-24,-60],[-58,60],[-92,170],[0,230],[96,170],[60,60],[26,-60],[36,-150]],true),{color:skin(.2),to:skin(.42),lift:9,th:0,rough:.8});cut(c,G.smooth([[8,-140],[10,-50],[22,70],[30,190],[92,168],[58,60],[26,-60],[34,-142]],true),{color:skin(.46),to:skin(.6),lift:3,th:0,rough:.6});
  M.lines(c,[[[-16,-132],[-20,-108],[-13,-84]],[[17,-136],[21,-110],[15,-88]],[[-190,-196],[0,-206],[190,-194]],[[-150,-226],[0,-234],[160,-224]]],{color:'#7a4429',w:4,a:.5,taper:.8});
  const g=rng(3);for(let i=0;i<26;i++){const d=g()<.5?-1:1;dot(c,d*(110+g()*220),86+g()*70,1.6+g()*2,'#8a4d2c',.4)}},{lift:18,res:1,tex:.4});
 const brow=d=>FREE([-150,-50,150,50],c=>{const q=rng(12),P=G.smooth([[-122,20],[-60,-10],[10,-22],[76,-14],[124,10]],false)[0];cut(c,G.strip([[-122,20],[-60,-10],[10,-22],[76,-14],[124,10]],u=>9+20*Math.sin(Math.PI*Math.min(1,u*1.2+.1))),{color:'#3a2115',lift:0,rough:1});P.forEach(([x,y],i)=>{for(let k=0;k<4;k++)blade(c,x+(q()-.5)*8,y+(q()-.5)*20,-.5+(i/P.length)*.75+(q()-.5)*.3,26+q()*14,4.5,['#2b170e','#4b2c1b','#5f3a24'][k%3])})},{x:d*EX,y:-140,sx:d<0?-1:1,lift:6,res:1.1});
 const BR=[brow(-1),brow(1)];
 // mask: white, pleated, with a nose wire
 const top=[[-452,176],[-330,150],[-210,122],[-112,84],[0,66],[112,84],[210,122],[330,150],[452,176]],mask=FREE([-520,30,520,660],c=>{for(const d of[-1,1])for(const[x,y,q]of[[404,186,96],[404,420,118]])line(c,G.smooth([[d*x,y],[d*(x+60),y-60],[d*(x+120),y-q]],false)[0],{color:'#dfe6e4',w:13,a:1});
  cut(c,[[...G.smooth(top,false)[0],[470,660],[-470,660]]],{color:'#fdfdf8',to:'#b9c7cb',lift:0,th:5,rough:.7});for(let k=0;k<5;k++){const y=196+k*78,p=G.smooth([[-470,y+26],[-240,y+4],[0,y-8+k*3],[240,y+4],[470,y+26]],false)[0];cut(c,[[...p,[470,680],[-470,680]]],{color:mix('#f7f8f3','#c6d2d4',k*.13),to:mix('#c3cfd2','#92a5ad',k*.18),lift:9,th:0,rough:.5,rim:1.2});M.lines(c,[p.map(([x,Y])=>[x,Y+13])],{color:'#8fa3ab',w:2,a:.55})}
  const W=G.smooth(top.slice(1,8).map(([x,y])=>[x*.72,y+31]),false)[0];cut(c,G.strip(top.slice(1,8).map(([x,y])=>[x*.7,y+31]),17),{color:'#ffffff',to:'#c9d4d6',lift:5,th:2,rough:.2});const q=rng(4);for(let i=0;i<260;i++)dot(c,(q()-.5)*860,200+q()*440,1.4,'#8fa3ab',.35);M.lines(c,[G.smooth(top.map(([x,y])=>[x*.97,y+9]),false)[0]],{color:'#8fa3ab',w:2,a:.7})},{lift:20,res:1,tex:.45});
 // cap: navy cloth printed with little molars
 const mo='M-15 -14 C-9 -20 -4 -15 0 -13 C4 -15 9 -20 15 -14 C20 -4 13 2 12 9 C11 18 8 21 5 18 C3 10 2 6 0 6 C-2 6 -3 10 -5 18 C-8 21 -11 18 -12 9 C-13 2 -20 -4 -15 -14Z',cap=FREE([-560,-380,560,-60],c=>{const e=G.smooth([[-540,-92],[-440,-130],[-260,-184],[0,-208],[260,-184],[440,-130],[540,-92]],false)[0];cut(c,[[[-560,-380],[560,-380],...e.slice().reverse()]],{color:'#2a5796',to:'#143564',lift:0,th:5,rough:.6});for(let j=0;j<4;j++)for(let i=0;i<13;i++){const x=-540+i*90+(j%2)*45,y=-352+j*62;if(y>-262+Math.pow(Math.abs(x)/540,2)*96)continue;cut(c,G.tf(G.svg(mo),{x,y,s:1.25,rot:((i*37+j*53)%40)-20}),{color:'#7fa9d8',to:'#5583ba',lift:2,rough:.1})}
  M.lines(c,[[[-300,-380],[-270,-280],[-250,-200]],[[-90,-380],[-80,-300],[-76,-220]],[[150,-380],[136,-300],[128,-216]],[[340,-380],[310,-280],[286,-186]]],{color:'#0c2347',w:12,a:.42,taper:.7});cut(c,G.strip([[-560,-104],[-440,-146],[-260,-200],[0,-224],[260,-200],[440,-146],[560,-104]],38),{color:'#3a6cb0',to:'#1d4680',lift:8,th:2,rough:.4});for(let i=0;i<40;i++){const u=i/39,p=e[Math.floor(u*(e.length-1))];line(c,[[p[0]-6,p[1]-8],[p[0]+6,p[1]-9]],{color:'#cfe0f4',w:2.4,a:.6})}},{lift:18,res:1,tex:.45});
 // protective glasses
 const lens=d=>G.smooth([[-168,-66],[-150,-112],[0,-126],[130,-112],[166,-70],[158,24],[104,104],[-20,118],[-126,96],[-166,16]].map(([x,y])=>[d*(212+(-x)*-1*1)+(d<0?0:0),y]),true)[0],LN=[-1,1].map(d=>G.smooth([[-168,-60],[-146,-112],[0,-126],[128,-110],[160,-64],[148,30],[92,102],[-22,116],[-128,92],[-168,18]].map(([x,y])=>[d*(212-x*1)*1,y]),true)[0]);
 const spec=FREE([-520,-190,520,150],c=>{for(const d of[-1,1])cut(c,[[[d*372,-70],[d*520,-96],[d*520,-54],[d*376,-28]]],{color:'#1c2c4a',to:'#0b1428',lift:4,th:3,rough:.2});for(const e of LN){clipTo(c,e,q=>{q.fillStyle='rgba(214,238,255,.07)';q.fillRect(-600,-200,1200,400);const m=mid(e);trace(q,[[m[0]-120,-140],[m[0]-52,-140],[m[0]-150,130],[m[0]-230,130]]);q.fillStyle='rgba(255,255,255,.17)';q.fill();trace(q,[[m[0]-30,-140],[m[0]-12,-140],[m[0]-112,130],[m[0]-132,130]]);q.fillStyle='rgba(255,255,255,.13)';q.fill();q.fillStyle=lin(q,0,30,0,120,[[0,'rgba(150,205,240,0)'],[1,'rgba(150,205,240,.28)']]);q.fillRect(-600,0,1200,200)});const m=mid(e),out=e.map(([x,y])=>[m[0]+(x-m[0])*1.115,m[1]+(y-m[1])*1.15]);cut(c,G.add([out],[e]),{color:'#33496f',to:'#0d1830',lift:9,th:4,rough:.2,rim:1.3});cut(c,G.add([e.map(([x,y])=>[m[0]+(x-m[0])*1.03,m[1]+(y-m[1])*1.04])],[e]),{color:'gold',lift:2,th:0,rough:.1})}
  cut(c,'M-52 -58 C-30 -92 30 -92 52 -58 L48 -34 C26 -62 -26 -62 -48 -34Z',{color:'#33496f',to:'#0d1830',lift:8,th:4,rough:.2,rim:1.2});for(const d of[-1,1])cut(c,G.ellipse(d*386,-52,8),{color:'gold',lift:3,rough:0})},{lift:18,res:1.15,tex:.3});
 // the headlight clipped to the bridge
 const lamp=FREE([-60,-60,60,60],c=>{cut(c,G.ellipse(0,0,46),{color:'#33496f',to:'#0d1830',lift:0,th:5,rough:.2});cut(c,G.ellipse(0,0,36),{color:'brass',lift:4,rough:.1});cut(c,G.ellipse(0,0,28),{color:'#fffbe8',to:'#ffdf94',lift:-1,rough:.1});for(let i=0;i<8;i++)line(c,[pol(0,0,i/8*TAU,9),pol(0,0,i/8*TAU,24)],{color:'#d8a848',w:2.4,a:.7})},{y:-112,lift:14,res:1.3}),lg=S.glow({x:0,y:-112,r:170,color:'#ffe6a8',a:.75});
 const gl=[-1,1].map(d=>FREE([-50,-50,50,50],c=>{radial(c,0,0,46,[[0,'rgba(190,232,255,.9)'],[.5,'rgba(120,200,250,.4)'],[1,'rgba(120,200,250,0)']]);cut(c,flakeShape(30,.095),{color:'#ffffff',to:'#e6f7ff',lift:1,rough:0})},{x:d*EX+d*-4-42,y:10,lift:0,shadow:0,res:1.6,tex:0}));
 f.add(ball,...I,...gl,...L,face,...BR,mask,cap,spec,lamp,lg);f.from(t0,{y:1900},.55,'soft');sfx(t0,'whoosh',.8);
 I.forEach(n=>n.to(opr+.1,{x:'+=20',y:'+=2'},.12,'out').to(knew-.02,{x:'-=62',y:'+=20'},.16,'out'));L.forEach(n=>n.to(opr-.12,{y:0},.09,'in').to(opr+.02,{y:-150},.14,'out').to(cold+.32,{y:0},.09,'in').to(cold+.45,{y:-150},.14,'out'));BR.forEach((n,i)=>n.to(knew,{y:'-=20',rot:i?5:-5},.22,'out'));f.to(knew-.02,{rot:-2.2,x:528},.4,'soft');gl.forEach((n,i)=>n.from(cold-.14,{s:.1,rot:-80},.42,'spring'));sfx(knew,'pop',.6);sfx(cold-.1,'tap',.7);
 // two syringes held up in front: anyone can see which one is frosted
 const syr=(L)=>{const g=K.syringe(S,{x:L?512:568,y:1596,s:1.46,rot:L?-40:40,z:26,fluid:L?'#8fd6fb':'#dcebe6'}),p=g.parts;p.fluid.o.to=L?'#3f97dc':'#a3c4bf';const tag=FREE([-60,-60,62,64],c=>coin(c,50,L),{x:0,y:-352,rot:L?40:-40,lift:8,res:1.6,tex:.3});g.add(tag);
  if(L){const fr=FREE([-130,-560,130,-190],c=>{crust(c,[[-46,-220],[-46,-526]],-1,u=>20+16*Math.pow(Math.sin(u*7+.4),2),3,{gap:30});crust(c,[[46,-220],[46,-526]],1,u=>20+18*Math.pow(Math.sin(u*6+1.6),2),5,{gap:30});grit(c,260,9,q=>[(q()-.5)*96,-520+q()*290],.9,[.8,3])},{lift:3,res:1.4,tex:.2});g.add(fr)}g.from(t0+.16,{x:L?300:780,y:2300},.62,'soft');return g},sL=syr(true),sR=syr(false);
 sL.to(knew-.05,{rot:-36,x:528,y:1570},.3,'back').to(cold-.1,{rot:-41,y:1560},.18,'out').to(cold+.1,{rot:-37},.5,'spring');sfx(t0+.4,'tap',.5);
 // a dark fold of drape close to us, so the names stay readable
 const nf=FREE([-160,1290,1240,1440],c=>{cut(c,G.smooth([[-160,1470],[-160,1330],[80,1350],[330,1338],[540,1356],[760,1336],[1000,1352],[1240,1328],[1240,1470]],true),{color:'#123058',to:'#0a1c38',lift:0,rough:1});M.lines(c,[[[-100,1352],[120,1376],[380,1362]],[[600,1376],[840,1358],[1140,1372]]],{color:'#3f6ca6',w:3,a:.4,taper:.7})},{z:40,lift:22,res:.8});nf.from(t0+.05,{y:900},.5,'out');
 for(const n of[wall,f,sL,sR,nf]){if(n===wall)n.from(t0,{y:1500},.5,'out');n.hide(out)}}

// 'A small trial' a surgical drape falls over the eyes; in front of it a brass balance with 16 painful molars a side.
// 'hid that' two equal hoods drop over the coins; 'no clear difference' it rocks near level and never locks
{const t0=at('b4','small')-.3,ps=at('b4','painful'),pp=at('b4','pulpitis'),hid=at('b4','hid'),fnd=at('b4','found'),dif=at('b4','difference'),t1=B.b5.t0+.3,PX=540,PY=758,ARM=318;
 const drape=FREE([-160,420,1240,1520],c=>{cut(c,G.rect(-160,420,1400,1070),{color:'#1c4076',to:'#0c2145',lift:0,th:0,rough:.5});const q=rng(6);let x=-170;while(x<1250){const w=54+q()*92,A=[],B2=[],b1=(q()-.5)*30;for(let i=0;i<=10;i++){const y=420+i*110;A.push([x+Math.sin(i*.5+x*.01)*7+b1*i*.06,y]);B2.push([x+w+Math.sin(i*.45+x*.013+1)*8+b1*i*.1,y])}clipTo(c,[...A,...B2.slice().reverse()],z=>{z.fillStyle=lin(z,x,0,x+w,0,[[0,'rgba(150,196,250,.34)'],[.18,'rgba(110,160,226,.2)'],[.55,'rgba(8,20,50,.05)'],[1,'rgba(3,9,26,.55)']]);z.fillRect(x-40,400,w+80,1140)});M.lines(c,[A],{color:'#a9cdf5',w:2.6,a:.42});x+=w}
   // weave, stitched hem of the opening
   for(let y=430;y<1500;y+=9)line(c,[[-160,y],[1240,y]],{color:y%2?'#ffffff':'#000000',w:1,a:.045});radial(c,540,930,640,[[0,'rgba(255,226,160,.34)'],[.45,'rgba(255,214,140,.13)'],[1,'rgba(2,6,20,.0)']]);c.fillStyle=lin(c,0,1180,0,1420,[[0,'rgba(4,10,28,0)'],[1,'rgba(4,10,28,.72)']]);c.fillRect(-160,1180,1400,340);c.fillStyle=lin(c,0,430,0,760,[[0,'rgba(4,10,28,.55)'],[1,'rgba(4,10,28,0)']]);c.fillRect(-160,430,1400,340);for(const s of[0,1]){c.fillStyle=lin(c,s?1140:-60,0,s?880:200,0,[[0,'rgba(3,8,24,.6)'],[1,'rgba(3,8,24,0)']]);c.fillRect(-160,420,1400,1100)}},{z:36,lift:30,res:.95,tex:.6});
 drape.from(t0,{y:'-=1100',sy:1.12},.42,'in').to(t0+.42,{sy:1.015},.1,'out').to(t0+.52,{sy:1},.3,'soft');sfx(t0+.02,'whoosh',.8);sfx(t0+.4,'thud',.6);
 const met={color:'brass',rough:.3},stand=FREE([-230,-20,230,600],c=>{
   cut(c,'M-17 0 L17 0 L25 494 L-25 494Z',{...met,cyl:'x',lift:0,th:5});for(const[y,w,h]of[[40,34,18],[96,28,12],[330,38,20],[362,30,12],[452,46,22]]){cut(c,G.rrect(-w,y,w*2,h,h/2),{...met,cyl:'x',lift:5});}
   // vine cut from the post
   for(let i=0;i<5;i++){const y=128+i*38,d=i%2?1:-1;hole(c,G.tf(G.svg('M0 0 C10 -12 12 -26 0 -36 C-12 -26 -10 -12 0 0Z'),{x:d*3,y:y+18,s:.62,rot:d*24}),{color:'#5c3a0c',to:'#9a6620',depth:3,rough:.1})}
   cut(c,'M-206 528 C-190 492 -110 500 -62 480 L62 480 C110 500 190 492 206 528Z',{...met,cyl:'y',lift:6,th:4});cut(c,G.rrect(-222,526,444,34,8),{color:'#6a3f1c',to:'#3c220e',lift:6,th:6,rough:.6});for(let i=0;i<6;i++)M.lines(c,[[[-214,532+i*5],[-80,531+i*5.3],[60,534+i*5],[214,532+i*5.1]]],{color:'#24130a',w:1.4,a:.5})},{x:PX,y:PY,z:38,lift:22,res:1.15});
 const beam=FREE([-ARM-40,-80,ARM+40,130],c=>{cut(c,'M-6 6 L6 6 L1.6 122 L-1.6 122Z',{color:'#d8433a',to:'#7c1f20',lift:3,rough:.1});
   const o=G.svg(`M${-ARM-14} -12 C${-ARM*.62} -40 ${-ARM*.2} -34 0 -70 C${ARM*.2} -34 ${ARM*.62} -40 ${ARM+14} -12 L${ARM+14} 14 C${ARM*.6} 0 ${ARM*.25} 14 0 34 C${-ARM*.25} 14 ${-ARM*.6} 0 ${-ARM-14} 14Z`),cutout=[];for(const d of[-1,1])for(let i=0;i<5;i++){const x=d*(56+i*47),h=17-i*2.6;cutout.push(...G.tf(G.svg('M-19 0 C-12 -10 12 -10 19 0 C12 10 -12 10 -19 0Z'),{x,y:-13+i*1.2,sy:h/10}))}
   cut(c,G.add(o,cutout),{...met,lift:5,th:6});for(const d of[-1,1]){line(c,[[d*40,-40],[d*170,-26],[d*300,-13]],{color:'#fff3c6',w:2.4,a:.85});cut(c,G.add(G.ellipse(d*ARM,2,20),G.ellipse(d*ARM,2,8)),{...met,lift:4})}cut(c,G.ellipse(0,-8,30),{...met,lift:6,th:4});cut(c,G.ellipse(0,-8,19),{color:'#d8433a',to:'#8a2422',lift:3,rough:.2});c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(-6,-15,5,4,-.6,0,7);c.fill()},{x:PX,y:PY,z:40,lift:20,res:1.2});
 // one pan: 6 + 5 + 3 + 2 = 16 molars with inflamed pulps, chains, a bowl with the number struck into it
 const link=(c,a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L/13);for(let i=0;i<=n;i++){const u=i/n;c.save();c.translate(lerp(a[0],b[0],u),lerp(a[1],b[1],u));c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));c.lineWidth=5.4;c.strokeStyle='rgba(20,10,2,.55)';c.beginPath();c.ellipse(1.5,2.5,8,i%2?1.6:4.2,0,0,7);c.stroke();c.lineWidth=3.6;c.strokeStyle=i%2?'#ffe9a8':'#c8922f';c.beginPath();c.ellipse(0,0,8,i%2?1.6:4.2,0,0,7);c.stroke();c.restore()}};
 const pan=d=>{const g=S.group({x:PX+d*ARM,y:PY,z:42+d*.1}),R=386,q=rng(d<0?21:22),back=FREE([-216,-20,216,420],c=>{link(c,[0,14],[0,R-10]);link(c,[0,10],[-188,R]);link(c,[0,10],[188,R]);cut(c,G.ellipse(0,R,200,19),{color:'#7c4d12',to:'#c08a2c',lift:0,rough:.2})},{lift:12,res:1.1}),
   pile=FREE([-210,60,210,430],c=>{let n=0;[2,3,5,6].forEach((k,j)=>{for(let i=0;i<k;i++){const x=(i-(k-1)/2)*62.5+(q()-.5)*5,y=R-16-(3-j)*66;putTooth(c,x,y-326*.198+4,.198,{pulp:'red',rot:(q()-.5)*13,sh:.6,lift:10,res:1.1});n++}});if(n!==16)throw Error('16 molars per pan')},{lift:12,res:1.35,tex:.3}),
   hot=S.glow({x:0,y:R-110,r:230,color:'#ff3a2c',a:0}),
   bowl=FREE([-218,R-26,218,R+176],c=>{cut(c,`M-206 ${R} C-190 ${R+96} -104 ${R+150} 0 ${R+150} C104 ${R+150} 190 ${R+96} 206 ${R} C150 ${R+26} -150 ${R+26} -206 ${R}Z`,{color:'#e3b04a',to:'#8a5a18',lift:0,th:7,rough:.5});clipTo(c,G.svg(`M-206 ${R} C-190 ${R+96} -104 ${R+150} 0 ${R+150} C104 ${R+150} 190 ${R+96} 206 ${R} C150 ${R+26} -150 ${R+26} -206 ${R}Z`)[0],z=>{z.fillStyle=lin(z,-206,0,206,0,[[0,'rgba(60,30,4,.5)'],[.24,'rgba(255,244,200,.5)'],[.42,'rgba(255,244,200,.06)'],[.75,'rgba(90,48,8,.12)'],[1,'rgba(40,20,2,.6)']]);z.fillRect(-220,R-10,440,190);for(let i=0;i<46;i++){const x=-200+i*8.9;line(z,[[x,R+14],[x*.96,R+30]],{color:'#5c3a0c',w:2,a:.5})}line(z,G.smooth([[-198,R+34],[-90,R+54],[90,R+54],[198,R+34]],false)[0],{color:'#5c3a0c',w:3,a:.55});line(z,G.smooth([[-198,R+36.5],[-90,R+56.5],[90,R+56.5],[198,R+36.5]],false)[0],{color:'#fff0bc',w:2,a:.6})});
    line(c,G.smooth([[-204,R+2],[-150,R+17],[0,R+22],[150,R+17],[204,R+2]],false)[0],{color:'#fff3c6',w:4,a:.9});raise(c,'16',0,R+138,118,{a:'#fff6d8',b:'#f0cf86',edge:'#6b420e',th:5,lift:7})},{lift:20,res:1.25});
   // the coin on top of the beam end, and the hood that hides it
   const cn=FREE([-70,-70,72,76],c=>coin(c,62,d<0),{y:-74,lift:14,res:1.4}),hood=FREE([-104,-104,104,116],c=>{const P=G.smooth([[-76,96],[-84,20],[-58,-58],[0,-92],[58,-58],[84,20],[76,96],[40,104],[0,98],[-40,104]],true);cut(c,P,{color:'#36588f',to:'#14294f',lift:0,th:5,rough:.8});clipTo(c,P[0],z=>{for(const[x,w]of[[-70,30],[-30,26],[14,30],[50,32]]){z.fillStyle=lin(z,x,0,x+w,0,[[0,'rgba(170,206,250,.32)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(3,9,26,.42)']]);z.fillRect(x,-100,w,220)}});cut(c,G.strip([[-60,-44],[0,-58],[60,-44]],12),{color:'gold',lift:3,th:1,rough:.3});raise(c,'?',0,62,112,{a:'#ffe7a6',b:'#e2a83a',edge:'#5c3a0c',th:3,lift:4})},{y:-70,lift:18,res:1.4});
   g.add(back,pile,hot,bowl,cn,hood);g.parts={cn,hood,hot};hood.from(hid-.16+(d>0?.1:0),{y:-420},.26,'in').to(hid+.1+(d>0?.1:0),{sy:.9,sx:1.08},.07,'out').to(hid+.17+(d>0?.1:0),{sy:1,sx:1},.35,'spring');sfx(hid+.1+(d>0?.1:0),'tap',.7);hot.to(ps-.05,{a:.62},.3,'out').to(pp+.1,{a:.34},.4,'sine').to(pp+.5,{a:.55},.3,'sine').to(pp+.85,{a:.3},.5,'sine');return g},Lp=pan(-1),Rp=pan(1);
 const vs=FREE([-70,-60,70,60],c=>{cut(c,G.ellipse(0,0,56),{color:'brass',lift:0,th:5,rough:.4});cut(c,G.ellipse(0,0,46),{color:'#1c4076',to:'#0c2145',lift:4,rough:.3});raise(c,'vs',0,17,54,{a:'#fff3d0',b:'#ecc878',edge:'#5c3a0c',th:2.4,lift:3})},{x:PX,y:1010,z:39,lift:14,res:1.4});
 const lab=FREE([-220,-40,220,44],c=>plate(c,'patients per group',0,0,35,{color:'#fff4d6',to:'#e6c88c',ink:'#3a2208',edge:'#8a5a18'}),{x:PX,y:1266,z:41.5,lift:12,res:1.3});
 // the beam and its pans move as one: ends follow the angle, pans hang a little late
 const tilt=(t,deg,d,e)=>{const r=deg*Math.PI/180;beam.to(t,{rot:deg},d,e);Lp.to(t+.03,{x:PX-ARM*Math.cos(r),y:PY-ARM*Math.sin(r)},d,e);Rp.to(t+.03,{x:PX+ARM*Math.cos(r),y:PY+ARM*Math.sin(r)},d,e)};
 const up=t0+.3,all=[stand,beam,Lp,Rp,vs,lab];for(const n of all)n.from(up,{y:'+=980'},.62,'soft');sfx(up+.42,'thud',.5);
 let t=up+.66,a=[3.4,-2.7,2.3,-1.9,2.1,-1.5,1.6,-1.2,1.1,-1.3,1.0,-1.1,1.2],i=0;for(;;){const d=i<3?.42:.62;if(t+d>B.b5.t0-.32)break;tilt(t,a[Math.min(i,a.length-1)],d,'sine');Lp.to(t+.05,{rot:a[Math.min(i,a.length-1)]*-.5},d,'sine');Rp.to(t+.05,{rot:a[Math.min(i,a.length-1)]*-.5},d,'sine');t+=d+.045;i++}
 sfx(ps,'pop',.4);sfx(fnd,'tick',.5);sfx(dif,'tick',.5);S.b4={drape,all,t1}}

// ==================== b5: nine trials pooled ====================
// The view tilts up from the balance to the roof of the ice cave. Everything hangs from one zero line: 1 point less pain = 246 px, all at 24 h.
// left the 302-molar trial (2.42 - 0.34 = 2.08), right the blinded trial (no clear difference, so a hood and no length), in between nine slabs of ice freeze into 1.08.
// 'meta-analysis' the nine slabs arrive, 'one point' the number stands up, 'next day' one sun rises behind it, 'low certainty' fog drifts over and the icicle thins and sways
{const b=S.b4,t0=B.b5.t0-.3,meta=at('b5','meta-analysis'),sits=at('b5','sits'),btw=at('b5','between'),one=at('b5','one'),pt=at('b5','point'),next=at('b5','next'),day=at('b5','day'),low=at('b5','low'),cert=at('b5','certainty'),t1=B.b6.t0+.32,Z0=690,U=246,X1=226,X2=540,X3=884,Y1=Z0+2.08*U,Y2=Z0+1.08*U;
 for(const n of[b.drape,...b.all]){n.to(t0,{y:'+=1010'},.56,'io');n.hide(t0+.57)}sfx(t0,'whoosh',.8);
 const mouth=[[330,1500],[322,1340],[366,1216],[450,1122],[520,1062],[640,1000],[770,964],[900,972],[1000,1030],[1064,1120],[1120,1260],[1140,1500]];
 const sky=S.paper(G.rect(200,900,1040,600),{z:-60,color:'#7f8cb4',shadow:0,rough:0,rich:false,res:.8,tex:.3,paint:c=>{skyRings(c,870,1190,DAWN,{seed:9,r0:120,step:64,sx:1.35,sy:.95});peaks(c,1330,170,7,{seed:31,x0:260,x1:1240,t:.46,warm:.45,sunX:870,base:1520})}});
 const sn=sun(872,1400,124,-50,'',{});
 const wall=S.paper(G.add(G.rect(-180,380,1440,1160),[mouth.slice().reverse()]),{z:-40,color:ice(.66),to:ice(.8),lift:26,rough:1.4,res:.95,grainy:false,plies:0,tex:.4,paint:c=>{M.plies(c,[[[-180,380],[1260,380],[1260,1540],[-180,1540]],mouth],{n:3,step:20,color:ice(.5),to:ice(.78),lift:8});
   const o=mid(mouth);outside(c,mouth.map(([x,y])=>[o[0]+(x-o[0])*1.13,o[1]+(y-o[1])*1.2]),z=>{crystal(z,[-180,380,1260,1540],10,8,51,{tone:(x,y,r)=>.60+(r()-.5)*.2+Math.max(0,-(x-420))/700*.12+(y>1150?.1:0),warm:(x,y)=>clamp(1-Math.hypot(x-800,(y-1120)*1.1)/460)*.7});
   // the grooves of 1 and 2 points, cut across the wall
   for(const k of[1,2]){const y=Z0+U*k;line(z,[[96,y],[k>1?420:760,y]],{color:'#04122a',w:6,a:.6,cap:'butt'});line(z,[[96,y+4.5],[k>1?420:760,y+4.5]],{color:'#e2f5ff',w:2.4,a:.65,cap:'butt'})}});grit(c,500,3,r=>[r()*1300-100,690+Math.pow(r(),2)*260],.6)}});
 // the roof: thick ice whose lower edge is the zero line
 const roof=FREE([-180,380,1260,820],c=>{const q=rng(61),e=[];for(let i=0;i<=30;i++)e.push([-180+i*48,Z0+(q()-.5)*3]);cut(c,[[[-180,380],[1260,380],...e.slice().reverse()]],{color:ice(.2),to:ice(.5),lift:20,th:0,rough:.4});clipTo(c,[[-180,380],[1260,380],...e.slice().reverse()],z=>crystal(z,[-180,520,1260,Z0+30],16,2,63,{tone:(x,y,r)=>.28+(r()-.5)*.24+(y-560)/600}));
   cut(c,G.rect(-180,Z0-4,1440,10),{color:'brass',lift:6,th:2,rough:.2});crust(c,[[-180,Z0+5],[1260,Z0+5]],1,u=>17+15*Math.pow(Math.sin(u*31+1),2),5,{gap:34});
   for(const[s,x]of[['302 molars',X1],['9 trials',X2],['16 vs 16',X3]])plate(c,s,x,Z0-50,37,{color:'#f6fcff',to:'#c3e2f5',ink:'#0e2c55',edge:'#3c74ab'})},{z:10,lift:22,res:1.1});
 // ruler, same make as before, four times the scale
 const rule=FREE([-50,Z0-20,50,Z0+U*2.3+30],c=>{const h=U*2.3;cut(c,G.rrect(-42,Z0-14,84,h+34,12),{color:'brass',lift:0,th:5,rough:.4});cut(c,G.rrect(-34,Z0-6,68,h+18,8),{color:'#fff4d8',to:'#e8cd96',lift:4,rough:.3});for(let i=0;i<=23;i++){const y=Z0+i*U/10,k=i%10?(i%5?12:20):32;line(c,[[33,y],[33-k,y]],{color:'#3a2208',w:i%10?2.4:5,cap:'butt',a:.9})}for(const k of[0,1,2]){c.font=font(50,800);c.textAlign='center';c.fillStyle='rgba(255,255,255,.8)';c.fillText(String(k),-15.2,Z0+k*U+(k?18.5:36));c.fillStyle='#2a1606';c.fillText(String(k),-16,Z0+k*U+(k?17.5:35))}},{x:76,y:0,z:14,lift:18,res:1.2});
 // the long, thin one
 const long=FREE([-90,-8,90,Y1-Z0+14],c=>{icicle(c,0,-4,128,Y1-Z0+4,71,{t:.3,lift:8});bubbles(c,16,5,r=>[(r()-.5)*56*(1-0),20+r()*330],[2,6],.8);crust(c,[[-72,2],[72,2]],1,()=>24,9,{gap:26})},{x:X1,y:Z0,z:8,lift:22,res:1.2});
 // the hood: no clear difference, so no length is drawn
 const hood=FREE([-120,-20,120,270],c=>{line(c,[[0,0],[0,64]],{color:'#0a1a38',w:7,a:.6});line(c,[[-1.5,0],[-1.5,64]],{color:'#e8b64c',w:4.5});cut(c,G.ellipse(0,2,11),{color:'brass',lift:3,rough:.1});const P=G.smooth([[-78,226],[-88,140],[-58,76],[0,54],[58,76],[88,140],[78,226],[40,236],[0,228],[-40,236]],true);cut(c,P,{color:'#36588f',to:'#14294f',lift:0,th:6,rough:.8});clipTo(c,P[0],z=>{for(const[x,w]of[[-78,34],[-36,28],[8,32],[48,34]]){z.fillStyle=lin(z,x,0,x+w,0,[[0,'rgba(170,206,250,.32)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(3,9,26,.42)']]);z.fillRect(x,40,w,210)}});cut(c,G.strip([[-58,92],[0,78],[58,92]],13),{color:'gold',lift:3,th:1,rough:.3});raise(c,'?',0,200,120,{a:'#ffe7a6',b:'#e2a83a',edge:'#5c3a0c',th:4,lift:5})},{x:X3,y:Z0-2,z:9,lift:22,res:1.2});hood.sway({rot:2.2,period:2.6});
 // the pooled one: nine slabs, together exactly 1.08 points long
 const H=Y2-Z0,W2=u=>150*Math.pow(1-u,.62),slab=[...Array(9)].map((_,i)=>{const a=i/9,z=(i+1)/9,y0=H*a,y1=H*z,q=rng(80+i);return FREE([-170,y0-6,170,y1+10],c=>{const l=[],r=[],n=4;for(let k=0;k<=n;k++){const u=lerp(a,z,k/n),w=W2(u)*(1+(k%n?(q()-.5)*.05:0));l.push([-w,H*u]);r.push([w,H*u])}const p=[...l,...r.slice().reverse()];cut(c,[p],{color:ice(.12+i*.035),to:ice(.4+i*.03),lift:0,th:3,edge:ice(.68),rough:.5});clipTo(c,p,v=>{const m=5+Math.round(W2(a)/34),w=W2(a);for(let k=0;k<m;k++){const x0=lerp(-w,w,k/m),x1=lerp(-w,w,(k+1)/m),xm=lerp(x0,x1,.3+q()*.4);facet(v,[[x0,y0],[x1,y0],[xm,y1+3]],clamp(.14+k/m*.34+(q()-.5)*.2),{lift:1.4,rim:.6});facet(v,[[x1,y0],[xm,y1+3],[xm+(x1-x0),y1+3]],clamp(.26+k/m*.34+(q()-.5)*.2),{lift:1.4,rim:.6})}bubbles(v,4,90+i,r=>[(r()-.5)*w*1.7,y0+6+r()*(y1-y0-10)],[2,5],.8)});line(c,[l[0],r[0]],{color:'#ffffff',w:2.4,a:.9});line(c,[[l[n][0],y1-1.5],[r[n][0],y1-1.5]],{color:'#0b3a6d',w:3,a:.6})},{lift:10,res:1.25})});
 const pool=S.group({x:X2,y:Z0,z:12});slab.forEach((n,i)=>{pool.add(n);const T1=meta-.3+i*.075,d=i%2?1:-1;n.from(T1,{x:d*760,rot:d*26,y:-40},.42,'out');sfx(T1+.36,'tick',.5+i*.03)});const fr=FREE([-190,-10,190,90],c=>crust(c,[[-162,2],[162,2]],1,u=>20+16*Math.pow(Math.sin(u*9),2),11,{gap:33}),{lift:3,res:1.2});fr.from(meta+.75,{a:0},.25);pool.add(fr);
 pool.to(sits,{sy:1.035,sx:.985},.12,'out').to(sits+.14,{sy:1,sx:1},.5,'spring');sfx(sits+.05,'thud',.5);
 // a brass thread from the tip to the ruler
 const thr=S.paper(G.rect(-212,-2,424,4),{x:328,y:Y2,z:13,color:'gold',rough:0,plies:0,rich:false,lift:4,dir:'left'});thr.set(0,{wipe:0}).show(btw).to(btw,{wipe:1},.45,'out');
 // the number stands on the snow in the mouth of the cave
 const num=FREE([-380,-230,380,40],c=>raise(c,'1 point',0,0,184,{a:'#ffffff',b:'#c5e6f9',edge:'#123f73',th:12,lift:14}),{x:566,y:1236,z:20,lift:16,res:1.2,tex:.4});num.from(one-.12,{y:1640},.5,'back');sfx(one+.2,'thud',.8);
 const lab=FREE([-260,-40,260,44],c=>plate(c,'out of 10, at 24 h',0,0,40,{color:'#fff8e6',to:'#ecd29a',ink:'#3a2208',edge:'#9a6a24'}),{x:566,y:1290,z:22,lift:12,res:1.3});lab.from(pt+.1,{y:1560},.42,'soft');
 const snow=FREE([-160,1230,1240,1500],c=>{cut(c,G.smooth([[-160,1500],[-160,1290],[60,1262],[240,1290],[430,1312],[640,1314],[840,1286],[1020,1258],[1240,1286],[1240,1500]],true),{color:ice(.42),to:ice(.8),lift:8,rough:1});rubble(c,-120,210,1312,4,15,{r0:24,r1:58,t:.5,rows:2,drop:44});rubble(c,880,1200,1312,4,18,{r0:24,r1:58,t:.5,rows:2,drop:44});c.fillStyle=lin(c,0,1310,0,1400,[[0,'rgba(3,10,30,0)'],[1,'rgba(3,10,30,.62)']]);c.globalCompositeOperation='source-atop';c.fillRect(-160,1300,1400,200);c.globalCompositeOperation='source-over'},{z:18,lift:18,res:1});
 sn.to(next-.12,{y:1080},.95,'soft');sn.parts.halo.set(0,{a:.2}).to(next,{a:.85},.8,'sine');sfx(next-.1,'whoosh',.4);
 // fog drifts across the pooled icicle: we see it, but not sharply
 const fg=(x,y,w,h,sd,al,z)=>FREE([-w*.62,-h*.8,w*.62,h*.8],c=>vellum(c,0,0,w,h,sd,al,'#f6fcff'),{x,y,z,lift:7,res:1,tex:.4}),f1=fg(-420,764,326,104,5,.74,15),f2=fg(1500,850,350,112,8,.70,16),f3=fg(-460,928,290,86,11,.66,17);
 f1.show(low-.5).to(low-.5,{x:506},1.2,'out').to(low+.7,{x:530},2.4,'lin');f2.show(low-.4).to(low-.4,{x:580},1.2,'out').to(low+.8,{x:554},2.4,'lin');f3.show(low-.25).to(low-.25,{x:512},1.2,'out').to(low+.95,{x:540},2.4,'lin');sfx(low-.3,'whoosh',.35);
 pool.to(low-.05,{a:.62},.5,'sine').to(low,{rot:1.6},.3,'sine').to(low+.3,{rot:-1.4},.4,'sine').to(cert+.3,{rot:1},.42,'sine').to(cert+.72,{rot:-.7},.45,'sine').to(cert+1.17,{rot:0},.4,'sine');
 const dark=FREE([-160,540,1240,1420],c=>blur(c,3,q=>{icicle(q,1100,540,130,420,33,{t:.88,n:4,con:.4})}),{z:44,lift:22,res:.7});
 const g=[sky,sn,wall,roof,rule,long,hood,pool,snow,dark];for(const n of g)n.from(t0,{y:'-=1010'},.56,'io');
 S.b5={all:[...g,thr,num,lab,f1,f2,f3],t1}}

// ==================== b6: two diagnoses, the same ice ====================
// The view tilts down into the bone. Left: inflamed tissue at both root tips. Right: a thin, even ligament.
// 'less pain' ice locks over the left tooth and the red shrinks (it stays), 'symptomatic ...' light on the left, 'but not' the same ice locks over the right tooth and nothing changes
{const p=S.b5,t0=B.b6.t0-.3,rev=at('b6','review'),less=at('b6','less'),pain=at('b6','pain'),sym=at('b6','symptomatic'),but=at('b6','but'),not=at('b6','not'),nor=at('b6','normal'),tis=at('b6','tissue'),t1=B.b7.t0+.3,s=1.5,JX=241,JY=741,RX=JX+398*s;
 for(const n of p.all){n.to(t0,{y:'-=1010'},.56,'io');n.hide(t0+.57)}sfx(t0,'whoosh',.8);
 const back=FREE([-160,420,1240,1000],c=>{crystal(c,[-160,420,1240,1000],12,4,87,{tone:(x,y,r)=>.62+(r()-.5)*.2,warm:x=>clamp((x-560)/500)*.35});c.fillStyle=lin(c,0,560,0,800,[[0,'rgba(3,10,30,.55)'],[1,'rgba(3,10,30,.05)']]);c.fillRect(-160,420,1400,580)},{z:-60,lift:0,shadow:0,res:.8,tex:.4});
 const jaw=K.jaw(S,{x:JX,y:JY,s,z:0,pulp:'pdl',seed:6}),TL=TIPS.map(([x,y])=>[JX+x*s,JY+(y+4)*s]),TR=TIPS.map(([x,y])=>[RX+x*s,JY+(y+4)*s]);
 // the inflamed tissue lies in front of the bone and behind the roots
 const [bone,...rest]=jaw.kids.slice(),nS=jaw.parts.sockets.length,hot=FREE([-80,1040,600,1440],c=>TL.forEach((q,i)=>ache(c,q[0],q[1],108,3+i*5)),{lift:0,shadow:0,res:1.1}),calm=FREE([-80,1040,600,1440],c=>TL.forEach((q,i)=>ache(c,q[0],q[1],70,3+i*5,{a:.75,hot:.4})),{lift:0,shadow:0,res:1.1});calm.set(0,{a:0});
 const ring=S.dyn((c,t)=>{const k=t<pain?1:Math.max(.22,1-(t-pain)*1.2);TL.forEach((q,i)=>{for(const o of[0,.5])throb(c,q[0],q[1],88,(t/1.4+o+i*.17)%1,k)})}),gl=TL.map(([x,y])=>S.glow({x,y,r:230,color:'#ff3d30',a:.42}));
 const A=S.group({x:JX,y:JY,s});A.add(bone);const C=S.group({x:JX,y:JY,s});C.add(...rest);S.nodes=S.nodes.filter(n=>n!==jaw);
 const g=S.group({x:0,y:0,z:0});g.add(A,calm,hot,ring,...gl,C);
 hot.to(pain-.05,{a:0},.75,'sine');calm.to(pain-.1,{a:1},.4,'sine');gl.forEach((n,i)=>{for(let t=t0+.6;t<pain-.4;t+=.72)n.to(t+i*.1,{a:.66},.25,'sine').to(t+.27+i*.1,{a:.36},.4,'sine');n.to(pain,{a:.12},.7,'sine')});
 // the block of ice, the same one for both teeth
 const SH=[[-292,-150],[-236,-236],[-60,-262],[120,-254],[258,-206],[300,-70],[292,120],[262,246],[110,292],[-90,288],[-250,236],[-304,60]],SI=(()=>{const r=rng(5);return SH.map(([x,y],i)=>{const q=SH[(i+1)%SH.length];return[(x+q[0])/2*(.90+r()*.04),(y+q[1])/2*(.90+r()*.04)]})})();
 const shell=()=>FREE([-330,-290,330,320],c=>{const n=SH.length,q=rng(4);c.save();trace(c,SH);c.fillStyle=lin(c,-200,-260,200,280,[[0,'rgba(190,232,255,.30)'],[.45,'rgba(120,200,250,.10)'],[1,'rgba(40,130,210,.24)']]);c.fill();c.restore();
   for(let i=0;i<n;i++){const j=(i+1)%n;for(const[P,o]of[[[SH[i],SH[j],SI[i]],0],[[SI[i],SH[j],SI[j]],.12]]){const m=mid(P);c.save();c.globalAlpha=.78+q()*.16;facet(c,P,clamp(.24-facing(m)*.22+o+(q()-.5)*.14),{lift:2,jag:.4});c.restore()}}
   for(const[x,w,a]of[[-150,64,.20],[-58,16,.26],[130,34,.14]])clipTo(c,SI,z=>{trace(z,[[x,-290],[x+w,-290],[x+w-200,300],[x-200,300]]);z.fillStyle=`rgba(255,255,255,${a})`;z.fill()});
   ridge(c,[[...SH,SH[0]]],3,.95);ridge(c,[[...SI,SI[0]]],1.8,.7);bubbles(c,30,9,r=>[(r()-.5)*470,(r()-.5)*470],[2.5,9],.85);rime(c,[...SI,SI[0]],1,u=>6+58*Math.exp(-Math.pow((u-.085)/.05,2))+54*Math.exp(-Math.pow((u-.56)/.05,2))+34*Math.exp(-Math.pow((u-.33)/.03,2)),21,{gap:3.2,w:4.4,spread:.6});grit(c,520,6,r=>{const i=Math.floor(r()*n),j=(i+1)%n,u=r(),k=1-Math.pow(r(),2)*.2;return[lerp(SH[i][0],SH[j][0],u)*k,lerp(SH[i][1],SH[j][1],u)*k]},.9)},{x:0,y:0,lift:22,res:1.2,tex:.3});
 const sL=shell(),sR=shell(),CYL=1064;sL.o.z=24;sR.o.z=24;sL.k.x=undefined;
 sL.set(0,{x:-420,y:CYL-40,rot:-10}).show(less-.42).to(less-.42,{x:JX+9,y:CYL,rot:0},.5,'in').to(less+.08,{s:1.03},.07,'out').to(less+.15,{s:1},.4,'spring');sR.set(0,{x:1500,y:CYL-40,rot:10}).show(not-.42).to(not-.42,{x:RX+9,y:CYL,rot:0},.5,'in').to(not+.08,{s:1.03},.07,'out').to(not+.15,{s:1},.4,'spring');sfx(less-.4,'slide',.5);sfx(less+.08,'thud',1);sfx(not-.4,'slide',.5);sfx(not+.08,'thud',1);
 // name plates, then what happened
 const pl=(str,x,y,o,z=30)=>FREE([-230,-44,230,50],c=>plate(c,str,0,0,o.size||40,o),{x,y,z,lift:14,res:1.3}),n1=pl('Symptomatic',JX+9,668,{color:'#fff1ea',to:'#f0b8a4',ink:'#5c1418',edge:'#a63a34'}),n2=pl('Normal',RX+9,668,{color:'#fff8e6',to:'#ecd29a',ink:'#3a2208',edge:'#9a6a24'}),r1=pl('Less pain',JX+9,746,{color:'#f6fcff',to:'#b9dff5',ink:'#0e2c55',edge:'#3c74ab'}),r2=pl('No difference',RX+9,746,{color:'#f6fcff',to:'#b9dff5',ink:'#0e2c55',edge:'#3c74ab'});
 r1.from(pain-.05,{y:690,a:0},.35,'soft');r2.from(nor-.05,{y:690,a:0},.35,'soft');sfx(pain,'pop',.5);sfx(nor,'pop',.5);
 n1.to(sym-.08,{s:1.12},.14,'out').to(sym+.1,{s:1},.4,'spring');n2.to(nor-.3,{s:1.12},.14,'out').to(nor-.12,{s:1},.4,'spring');
 // light moves to the side we talk about
 const shade=d=>FREE([-160,420,1240,1500],c=>{c.fillStyle=lin(c,d>0?430:650,0,d>0?700:380,0,[[0,'rgba(2,8,26,0)'],[1,'rgba(2,8,26,.62)']]);c.fillRect(-160,420,1400,1080)},{z:28,lift:0,shadow:0,res:.4,tex:0}),dR=shade(1),dL=shade(-1);dR.set(0,{a:0}).to(less-.6,{a:1},.5,'sine').to(but-.25,{a:0},.4,'sine');dL.set(0,{a:0}).to(but-.2,{a:1},.45,'sine').to(tis+.1,{a:.0},.45,'sine');dR.show(t0+.5);dL.show(t0+.5);
 S.cam.to(sym-.1,{x:-26,y:6,s:1.03},.9,'io').to(but-.2,{x:26,y:6,s:1.03},.6,'io').to(tis+.05,{x:0,y:0,s:1},.55,'io');
 // dark ice at the edges of the view
 const nf=FREE([-160,540,1240,1440],c=>blur(c,3,q=>{lump(q,-34,1420,128,4,{t:.8});lump(q,1116,1424,130,9,{t:.8});icicle(q,-22,540,110,300,61,{t:.88,n:4,con:.4});icicle(q,1104,540,110,250,63,{t:.88,n:4,con:.4})}),{z:42,lift:20,res:.7});
 const dg=at('b6','Diagnosis'),mt=at('b6','matter');n1.from(dg+.12,{s:.2,rot:-14},.42,'spring');n2.from(mt-.05,{s:.2,rot:14},.42,'spring');sfx(dg+.2,'tap',.6);sfx(mt,'tap',.6);
 const all=[back,g,nf];for(const n of all)n.from(t0,{y:'+=1010'},.56,'io');S.b6={all:[...all,n1,n2,sL,sR,r1,r2,dL,dR],t1}}

// ==================== b7: the thaw ====================
// The view swings right to a wide frozen landscape. Three days pass on one wheel: sun 1, sun 2, sun 3. The block sinks as they pass:
// 'difference' to two thirds, 'fade' to one third, 'day or two' the last sliver goes. A bare, calm molar is left in the puddle.
{const p=S.b6,t0=B.b7.t0-.3,any=at('b7','any'),dif=at('b7','difference'),ten=at('b7','tends'),fade=at('b7','fade'),day=at('b7','day'),two=at('b7','two'),t1=B.b8.t0+.2,W0=1180;
 for(const n of p.all){n.to(t0,{x:'-='+W0},.56,'io');n.hide(t0+.57)}sfx(t0,'whoosh',.8);
 const sky=FREE([-160,420,1240,1300],c=>{skyRings(c,795,850,['#ffe0a6','#fbc27a','#ee9f6b','#cf8878','#9f82a0','#6f86b6','#4a78a6','#336595','#234e7e','#183a62','#102a4b'],{seed:12,r0:170,step:66,sx:1.3,sy:1});const q=rng(4);for(let i=0;i<60;i++){const x=q()*1300-100,y=560+q()*q()*300;if(Math.hypot(x-795,(y-850)*1.4)>560)dot(c,x,y,1.4+q()*2.2,'#fff6d8',.4+q()*.5)}},{z:-120,lift:0,shadow:0,res:.85,tex:.35});
 // the wheel of days; the suns stay upright while it turns
 const wh=S.group({x:600,y:1400,z:-100}),R=600,sun3=[1,2,3].map((k,i)=>{const a=(19+i*62)*Math.PI/180,n=sun(R*Math.sin(a),-R*Math.cos(a),122,0,String(k),{halo:.55});wh.add(n);return n});
 const TURN=[[any-.3,-62,.95],[fade-.42,-62,.8]];let ac=0;TURN.forEach(([t,d,l])=>{ac+=d;wh.to(t,{rot:ac},l,'io');sun3.forEach(n=>n.to(t,{rot:-ac},l,'io'))});sfx(any+.35,'tick',.7);sfx(fade+.15,'tick',.7);
 const far=FREE([-160,760,1240,1240],c=>{peaks(c,1090,230,8,{seed:41,t:.38,warm:.55,sunX:795,base:1240})},{z:-80,lift:12,res:.85}),near=FREE([-160,860,1240,1260],c=>{peaks(c,1160,210,6,{seed:52,t:.54,warm:.35,sunX:795,base:1260})},{z:-50,lift:14,res:.85});
 // the lake: thin plates of ice, light of the sky in them
 const lake=FREE([-160,1130,1240,1500],c=>{c.fillStyle=lin(c,0,1130,0,1420,[[0,ice(.3)],[.4,ice(.5)],[1,ice(.78)]]);c.fillRect(-160,1130,1400,380);radial(c,795,1130,560,[[0,'rgba(255,206,140,.7)'],[.5,'rgba(255,190,130,.2)'],[1,'rgba(255,190,130,0)']],[-160,1130,1400,300]);const q=rng(33);for(let j=0;j<6;j++){const y=1140+j*j*9+j*14,h=6+j*5;for(let i=0;i<9-j;i++){const w=(120+q()*150)*(1+j*.35),x=-120+i*(1360/(9-j))+q()*70;cut(c,[[[x,y+q()*5],[x+w*.4,y-h*.3],[x+w,y+q()*6],[x+w*.86,y+h],[x+w*.3,y+h*1.25]]],{color:ice(.12+j*.05+q()*.1),to:ice(.34+j*.07),lift:4,th:1.5,edge:ice(.6),rough:.5})}}cut(c,G.smooth([[-160,1146],[-160,1122],[120,1130],[420,1120],[760,1130],[1010,1118],[1240,1128],[1240,1146]],true),{color:ice(.04),to:ice(.26),lift:5,rough:1})},{z:-20,lift:10,res:.95,tex:.4});
 // the block: back, tooth, front. Only the ice sinks
 const BX=296,BY=1322,k=.84,TP=[0,8,.94],mk=(draw,z,o)=>FREE([-436*k,-790*k,436*k,30],c=>{c.scale(k,k);c.translate(0,-386);draw(c)},{x:BX,y:BY,z,res:1.3,...o});
 const ib=mk(c=>blockBack(c,{}),4,{lift:20}),tooth=FREE([-190,-560,210,20],c=>putTooth(c,TP[0],-20-326*TP[2]*k,TP[2]*k,{pulp:'#b9e4f7',sh:.55,lift:14,res:1.2}),{x:BX,y:BY,z:6,lift:10,res:1.3}),iF=mk(c=>{c.save();trace(c,R3);c.fillStyle=lin(c,-200,-300,200,300,[[0,'rgba(196,234,255,.34)'],[.5,'rgba(120,200,250,.14)'],[1,'rgba(30,110,190,.34)']]);c.fill();c.restore();
   {const tmp=createCanvas(c.canvas.width,c.canvas.height),q=tmp.getContext('2d');q.setTransform(c.getTransform());blockBack(q,{});outside(c,R3,z=>{z.save();z.setTransform(1,0,0,1,0,0);z.globalAlpha=.66;z.drawImage(tmp,0,0);z.restore()})}// the lower facets lie in front of the root tips
   blockFront(c)},8,{lift:0,shadow:0});
 // melt water running down and spreading
 const pud=FREE([-330,-40,330,50],c=>{cut(c,G.blob(0,6,300,32,{seed:7,amp:.1,lobes:6}),{color:'#8fd6f7',to:'#2f7fc4',lift:4,th:2,edge:'#174d84',rough:.8});cut(c,G.blob(-20,4,214,19,{seed:9,amp:.12}),{color:'#c6ecfc',to:'#5fb1e4',lift:2,rough:.6});line(c,[[-150,-8],[-60,-13],[70,-11]],{color:'#ffffff',w:4,a:.85})},{x:BX,y:BY+2,z:3,lift:6,res:1.1});pud.set(0,{sx:.86,sy:.6}).to(any,{sx:1,sy:.8},.9,'sine').to(ten,{sx:1.12,sy:1},1.3,'sine');
 const melt=[[any-.12,.70,1.0,.95],[ten+.12,.40,1.05,.72],[fade+.2,.20,1.1,.48],[day-.12,.03,1.14,.4]];for(const n of[ib,iF]){melt.forEach(([t,sy,sx,d])=>n.to(t,{sy,sx},d,'sine'));n.to(day+.12,{a:0},.18,'sine');n.t1=day+.32}
 const drip=S.dyn((c,t)=>{if(t<any-.2||t>two+.1)return;for(let i=0;i<11;i++){const u=((t-any)*1.5+i*.37)%1.0,h=lerp(360,40,clamp((t-any)/1.7)),x=BX+(i%2?1:-1)*(210+((i*47)%60)-(i%3)*34),y=BY-h*(.75+(i%4)*.08)+u*u*h;c.globalAlpha=.9*(1-Math.pow(u,6));c.fillStyle='#9fd6f5';c.beginPath();c.moveTo(x,y-13);c.bezierCurveTo(x+2,y-6,x+6.5,y-2,x+6.5,y+4);c.arc(x,y+4,6.5,0,Math.PI);c.bezierCurveTo(x-6.5,y-2,x-2,y-6,x,y-13);c.fill();c.fillStyle='#ffffff';c.beginPath();c.ellipse(x-2.4,y+3,1.4,3,.2,0,7);c.fill()}},{z:9});[ten,fade,day].forEach(t=>sfx(t+.05,'drop',.6));sfx(day+.1,'drop',.8);
 // the snow bank that carries the number
 const bank=FREE([430,960,1240,1500],c=>{const e=[[446,1500],[452,1360],[478,1220],[526,1126],[610,1066],[760,1040],[960,1054],[1110,1026],[1240,1036],[1240,1500]];cut(c,G.smooth(e,true),{color:'#ffffff',to:ice(.34),lift:10,th:8,edge:ice(.42),rough:1.3});clipTo(c,G.smooth(e,true)[0],z=>{for(let i=0;i<4;i++)cut(z,G.smooth(e.map(([x,y])=>[x+22+i*12,y+34+i*46]),true),{color:mix('#ffffff',ice(.24),i*.22),to:ice(.3+i*.07),lift:5,th:0,rough:1.2,rim:.8});radial(z,795,1040,420,[[0,'rgba(255,206,140,.42)'],[1,'rgba(255,206,140,0)']]);grit(z,900,3,r=>[450+r()*790,1040+r()*360],.9);z.fillStyle=lin(z,0,1310,0,1410,[[0,'rgba(4,18,46,0)'],[1,'rgba(4,18,46,.72)']]);z.fillRect(400,1300,900,200)});carve(c,'48\u201372 h',792,1210,136,{a:ice(.6),b:ice(.86),depth:12,lipA:1})},{z:14,lift:22,res:1.15,tex:.4});
 const lab=FREE([-240,-44,240,48],c=>plate(c,'tends to disappear',0,0,40,{color:'#fff8e6',to:'#ecd29a',ink:'#3a2208',edge:'#9a6a24'}),{x:792,y:1276,z:16,lift:12,res:1.3});lab.from(ten-.1,{y:1330,a:0},.4,'soft');
 const nf=FREE([-160,540,1240,1440],c=>blur(c,3,q=>{lump(q,-20,1424,120,14,{t:.82});lump(q,150,1448,90,15,{t:.86});icicle(q,-10,540,120,260,71,{t:.9,n:4,con:.4});icicle(q,1098,540,120,190,73,{t:.9,n:4,con:.4})}),{z:42,lift:20,res:.7});
 const all=[sky,wh,far,near,lake,pud,ib,tooth,iF,bank,nf];for(const n of all)n.from(t0,{x:'+='+W0},.56,'io');[sky,wh,far,near,lake,pud,ib,tooth,iF,drip,bank,lab,nf].forEach((n,i)=>{n.o.order=42.2+i*.04});S.b7={all:[...all,lab,drip],t1,tip:[BX+117*TP[2]*k,BY-24]}}

// ==================== b8: healing, not tested ====================
// We dive into one root tip: a periapical lesion in the bone. 'changes' the cold fluid comes down the canal, 'healing' a blank film card slides over:
// the only thing cut out of it is a question mark, and its dot lies exactly on the lesion
{const p=S.b7,t0=B.b8.t0-.3,ch=at('b8','changes'),per=at('b8','periapical'),heal=at('b8','healing'),still=at('b8','still'),un=at('b8','untested'),t1=B.b9.t0-.32,s=1.36,k1=1.05,DX=540,DY=1168;
 const a=K.apex(S,{x:0,y:0,s,curve:.22,laterals:1,pulp:'pdl',fill:1,fillColor:'#7cc9f3',lesion:118,w:1320,h:1010,seed:8}),P=a.at,L=[P.foramen[0]*s-6,P.foramen[1]*s+74],GX=DX-k1*L[0],GY=DY-k1*L[1];
 const g=S.group({x:GX,y:GY+14});g.add(a);const th=S.dyn((c,t)=>{for(const o of[0,.5])throb(c,L[0],L[1],150,(t/1.9+o)%1,t<heal?.75:.35)}),gw=S.glow({x:L[0],y:L[1],r:330,color:'#ff4a34',a:.3});g.add(gw,th);
 a.parts.fill.set(0,{wipe:0}).to(ch-.25,{wipe:1},.75,'sine');sfx(ch-.2,'pop',.5);
 g.to(per,{s:k1,y:GY},.9,'sine');for(const n of p.all)n.hide(t0+.62);sfx(t0,'whoosh',.9);sfx(t0+.45,'thud',.6);
 // a brass loupe opens out of the root tip; the bone lives inside it until it fills the stage
 S.nodes=S.nodes.filter(n=>n!==g);const port=S.dyn((c,t)=>{const u=clamp((t-t0)/.6),e=u<1?.06*u+.94*u*u*u*(u*(u*6-15)+10):1,cx=lerp(p.tip[0],540,e),cy=lerp(p.tip[1],1000,e),r=lerp(0,800,Math.pow(e,.9)),k=lerp(.34,1,e),qx=lerp(DX,540,e),qy=lerp(DY-70,1000,e);if(u<1&&r<2)return;
  if(u<1){c.save();c.shadowColor='rgba(3,7,24,.6)';c.shadowBlur=60;c.shadowOffsetY=22;c.fillStyle='#8c5a18';c.beginPath();c.arc(cx,cy,r+15,0,7);c.fill();c.restore();c.save();c.beginPath();c.arc(cx,cy,r,0,7);c.clip()}
  S._node(c,g,t,[k,0,0,k,cx-k*qx,cy-k*qy],1,0);
  if(u<1){c.restore();c.lineWidth=30;c.strokeStyle='rgba(4,8,26,.34)';c.beginPath();c.arc(cx,cy,Math.max(1,r-14),0,7);c.stroke();for(const[w,d,f]of[[18,8,'#7a4a12'],[14,8,'#d99a35'],[7,6,'#f8d98a'],[2,3,'#fff3cc']]){c.lineWidth=w;c.strokeStyle=f;c.beginPath();c.arc(cx,cy,r+d,0,7);c.stroke()}}},{order:43});port.show(t0);
 // the question mark, drawn round its dot
 const DR=78,qm=(q,dx,dy,f)=>{q.save();q.translate(dx,dy);q.strokeStyle=q.fillStyle=f;q.lineWidth=106;q.lineJoin='round';q.beginPath();q.arc(0,-326,116,193*Math.PI/180,395*Math.PI/180);q.bezierCurveTo(64,-210,2,-204,0,-146);q.lineTo(0,-120);q.stroke();q.beginPath();q.arc(0,0,DR,0,7);q.fill();q.restore()},CY=988;
 const card=FREE([-400,-400,400,410],c=>{const f=G.rrect(-356,-350,712,680,30);cut(c,f,{color:'#fffaf0',to:'#dcc698',lift:0,th:10,edge:'#a98a52',rough:.7});cut(c,G.rrect(-330,-324,660,628,22),{color:'#fbf3e0',to:'#e7d6b0',lift:4,rough:.5});cut(c,G.rrect(-306,-300,612,580,18),{color:'#fffaf0',to:'#efe2c6',lift:4,rough:.4});
   const r=rng(4);c.save();trace(c,G.rrect(-306,-300,612,580,18)[0]);c.clip();for(let i=0;i<40;i++)line(c,[[-306,-292+i*15.4],[306,-292+i*15.4]],{color:'#a8884c',w:1.1,a:.17});for(let i=0;i<5;i++)line(c,[[-306+i*153,-300],[-306+i*153,300]],{color:'#a8884c',w:1.1,a:.13});radial(c,-200,-240,560,[[0,'rgba(255,255,255,.55)'],[1,'rgba(255,255,255,0)']]);c.restore();
   for(const[x,y,q]of[[-346,-340,-42],[346,-340,42]]){c.save();c.translate(x,y);c.rotate(q*Math.PI/180);c.globalAlpha=.9;cut(c,G.rect(-56,-18,112,36),{color:'#cfeafa',to:'#8cc0e0',lift:3,rough:.9});c.restore()}
   const o=[0,DY-CY];qm(c,o[0]+5.5,o[1]+10.5,'#ffffff');qm(c,o[0]-2,o[1]-3,'#8a6c38');qm(c,o[0]+1,o[1]+3,'#b8985a');c.save();c.globalCompositeOperation='destination-out';qm(c,o[0]+3.5,o[1]+8,'#000');c.restore()},{x:DX,y:CY,z:0,order:44,lift:36,res:1.35,tex:.5});
 card.from(heal-.36,{x:1580,rot:24,y:CY-60},.62,'soft').to(still-.05,{rot:-1.4},.16,'out').to(still+.12,{rot:0},.45,'spring');sfx(heal-.3,'slide',.9);sfx(heal+.2,'tap',.6);sfx(un,'tap',.6);
 gw.to(heal,{a:.55},.4,'sine').to(un-.05,{a:.85},.18,'out').to(un+.16,{a:.5},.5,'sine');
 S.b8={g:port,card,t1,DX,DY,CY}}

// ==================== b9: what to do ====================
// Through the dot of the question mark into the operator's own view: an upper molar in its rubber dam, opened, seen from above.
// 'cold rinse' the frosted syringe comes in and ice-blue fluid fills the chamber, 'hurt' red rings, 'on top of' the tray with the usual tablets slides under the hand
{const {g:pg,card,t1:t0,DX,DY,CY}=S.b8,D0=.62,cold=at('b9','cold'),rin=at('b9','rinse'),alr=at('b9','already'),hurt=at('b9','hurt'),on=at('b9','on'),usu=at('b9','usual'),ctl=at('b9','control'),STOP=ctl+.3,TX=388,TY=954,TS=.90;
 // the dive: the card grows round its dot, our new view grows behind it
 const N=11,Wd=S.group({x:0,y:DY-1000,px:540,py:1000,s:.2,z:0,order:43.5});Wd.show(t0).to(t0,{s:1,y:0},D0,t=>clamp(2.6*t*t*t));card.to(t0,{s:N,y:1000-(DY-CY)*N},D0,'in').hide(t0+D0);pg.hide(t0+D0*.68);sfx(t0+.05,'whoosh',1);
 const pet=rampOf(['#8fd6cc','#4fada6','#2c8786','#1a676b','#104d54','#0a363e','#06232b','#03141a']),loc=([x,y])=>[TX+x*TS,TY+y*TS];
 // upper first molar from the occlusal side: facial up, mesial right. 58 units = 1 mm
 const O=G.smooth([[-10,-274],[90,-302],[200,-294],[272,-222],[262,-80],[240,60],[234,190],[182,284],[60,314],[-60,294],[-160,302],[-252,240],[-274,110],[-262,-40],[-240,-170],[-190,-264],[-100,-294]],true),A=[[150,-172],[198,-72],[172,60],[114,152],[40,152],[-34,52],[-94,-38],[-82,-98],[10,-152],[90,-184]],AC=[55,-15],As=k=>G.smooth(A.map(([x,y])=>[AC[0]+(x-AC[0])*k,AC[1]+(y-AC[1])*k]),true),ORI=[[120,-98,21],[136,-30,12],[-24,-42,19],[58,78,29]];
 const dam=FREE([-90,566,1170,1450],c=>{c.fillStyle=pet(.62);c.fillRect(-90,480,1260,1040);radial(c,TX-40,TY-110,900,[[0,rgba(pet(.12),1)],[.32,rgba(pet(.3),1)],[.62,rgba(pet(.55),1)],[1,rgba(pet(.92),1)]],[-90,480,1260,1040]);
   const r=rng(12);for(let i=0;i<26;i++){const a=(i+r()*.7)/26*TAU,w=.018+r()*.05,L=[1.12+r()*.12,2.2+r()*2.2],q=(u,v)=>[TX+Math.cos(a+v)*u*262*TS*1.04,TY+Math.sin(a+v)*u*296*TS*1.04],up=facing([Math.cos(a+1.57),Math.sin(a+1.57)]);c.save();c.globalAlpha=.34+r()*.3;cut(c,G.smooth([q(L[0],-w*.3),q((L[0]+L[1])/2,-w),q(L[1],-w*.5),q(L[1]*1.04,0),q(L[1],w*.5),q((L[0]+L[1])/2,w),q(L[0],w*.3)],true),{color:pet(.30-up*.16),to:pet(.46),lift:5,th:0,rough:.6,rim:.8});c.restore()}
   const T=k=>G.tf(O,{x:TX,y:TY,s:TS*k});cut(c,T(1.10),{color:pet(.14),to:pet(.42),lift:7,th:3,edge:pet(.7),rough:.8});cut(c,T(1.058),{color:pet(.3),to:pet(.56),lift:3,rough:.6});hole(c,T(1.016),{color:pet(.86),to:pet(.98),depth:12,rough:.5});
   c.fillStyle=lin(c,0,560,0,760,[[0,'rgba(2,14,20,.55)'],[1,'rgba(2,14,20,0)']]);c.fillRect(-90,480,1260,300)},{lift:0,shadow:0,res:1,tex:.9});
 const ring=S.dyn((c,t)=>{const T=Math.min(t,STOP),k=1-.5*clamp((t-rin-.2)/.8)+.45*clamp((t-hurt+.1)/.25);for(const o of[0,1/3,2/3])throb(c,TX,TY,262,((T-STOP)/2.4+.48+o+99)%1,k)}),halo=S.glow({x:TX,y:TY,r:470,color:'#ff3d30',a:.5});halo.to(rin+.1,{a:.26},.8,'sine').to(hurt-.05,{a:.46},.14,'out').to(hurt+.12,{a:.28},.5,'sine');
 const tooth=FREE([-330,-350,330,360],c=>{cut(c,O,{color:'#fff6e4',to:'#c9b184',lift:14,th:12,edge:'#a58a5a',rough:.8});const T=k=>G.tf(O,{s:k});cut(c,T(.955),{color:'#f2e4c6',to:'#cdb588',lift:3,rough:.7});
   clipTo(c,T(.955)[0],z=>{for(const[x,y,rx,ry,sd,tx,ty]of[[-46,24,60,150,3,-6,-6],[132,-176,128,122,5,26,-24],[-128,-166,122,114,7,-24,-22],[104,168,156,132,9,8,30],[-162,176,108,112,11,-22,18]])for(let i=0;i<6;i++){const k=1-i*.155,p=G.blob(x+tx*i*.2,y+ty*i*.2,rx*k,ry*k,{seed:sd,amp:.09,lobes:6});cut(z,sd===3?G.tf(G.blob(0,0,rx*k,ry*k,{seed:sd,amp:.06}),{x,y,rot:38}):p,{color:mix('#efe0bf','#ffffff',i/5),to:mix('#d3bb8c','#f5ead2',i/5),lift:3.4,th:1.6,edge:'#b99d6a',rough:.7,rim:.9})}
     for(const[rx,ry,a,b,d]of[[80,60,'#ead9b4','#d8c293',4],[50,36,'#e0ca9c','#c9ae78',5]])hole(z,G.blob(-176,6,rx,ry,{seed:4,amp:.12}),{color:a,to:b,depth:d,rough:.6});
     for(const[f,w0,w1]of[[[[-8,-292],[-4,-222],[2,-150]],15,7],[[[-70,306],[-88,214],[-124,104],[-168,22]],16,8],[[[252,2],[220,-6],[186,-10]],13,6]])hole(z,G.strip(f,[w0,w1]),{color:'#c9ad78',to:'#97763f',depth:5,rough:.6,sh:.7});});
   // the opening: enamel, then dentine in steps down to the floor
   [[1,'#fffdf4','#e6d8b8',15],[.93,'#f0d6a2','#d5b072',9],[.87,'#e6c388','#c89f60',8],[.81,'#d9b173','#b98e50',8],[.75,'#c99d5f','#a37a40',8],[.69,'#8f6536','#5e3d1c',12]].forEach(([k,a,b,d])=>hole(c,As(k),{color:a,to:b,depth:d,rough:.6}));
   clipTo(c,As(.69)[0],z=>{const r=rng(8);for(let i=0;i<150;i++){const x=-50+r()*210,y=-140+r()*250;dot(z,x,y,.8+r()*1.8,r()<.5?'#3d2510':'#c39a62',.35)}for(const f of[[ORI[3],[104,30],ORI[1],ORI[0]],[ORI[0],[50,-86],ORI[2]],[ORI[2],[8,26],ORI[3]]]){const q=G.smooth(f.map(e=>[e[0],e[1]]),false)[0];line(z,q,{color:'#2a1507',w:7,a:.7});line(z,q.map(([x,y])=>[x+1.6,y+2.4]),{color:'#d2a869',w:1.6,a:.6})}});
   for(const[x,y,q]of ORI){radial(c,x,y,q*2.5,[[0,'rgba(255,70,48,.8)'],[.5,'rgba(236,48,40,.34)'],[1,'rgba(200,30,30,0)']]);hole(c,G.ellipse(x,y,q,q*.88),{color:'#8c1a1c',to:'#3a0810',depth:6,rough:.4});hole(c,G.ellipse(x+1,y+2,q*.6,q*.5),{color:'#2c060c',to:'#0d0206',depth:4,rough:.3})}},{x:TX,y:TY,s:TS,lift:22,res:1.35,tex:.45});
 const og=ORI.map(([x,y,q])=>{const[X,Y]=loc([x,y]);return S.glow({x:X,y:Y,r:q*4.2,color:'#ff4a34',a:.75})});og.forEach(n=>n.to(rin+.05,{a:.32},.8,'sine').to(hurt-.05,{a:.8},.14,'out').to(hurt+.12,{a:.4},.5,'sine'));
 // the clamp: two jaws on the tooth and the bow behind it
 const clampS=FREE([-520,-470,320,460],c=>{const bow=G.strip([[-176,-384],[-320,-342],[-428,-196],[-458,-6],[-430,190],[-330,336],[-196,372]],t=>40+18*Math.sin(Math.PI*t));cut(c,bow,{color:'steel',lift:16,th:9,rough:.4});const bl=G.smooth([[-176,-384],[-320,-342],[-428,-196],[-458,-6],[-430,190],[-330,336],[-196,372]],false)[0];line(c,bl.map(([x,y])=>[x-7,y-5]),{color:'#ffffff',w:7,a:.8});line(c,bl.map(([x,y])=>[x+13,y+9]),{color:'#3c4f68',w:4,a:.5});
   for(const[sh,h]of[[[[-228,-318],[-190,-388],[-96,-422],[20,-428],[140,-412],[226,-352],[236,-300],[190,-312],[96,-326],[-8,-298],[-104,-316],[-186,-286],[-214,-276]],[10,-374]],[[[-268,250],[-246,340],[-160,398],[-30,416],[96,404],[196,346],[214,292],[176,306],[62,336],[-58,316],[-160,324],[-236,268]],[-30,366]]]){cut(c,G.smooth(sh,true),{color:'steel',lift:12,th:8,rough:.4});hole(c,G.ellipse(h[0],h[1],23),{color:pet(.7),to:pet(.9),depth:7,rough:.2})}},{x:TX,y:TY,s:TS,lift:20,res:1.15,tex:.4});
 // the cold fluid in the chamber and the frost it leaves on the rim
 const flu=FREE([-130,-220,240,180],c=>{const p=As(.86);c.save();c.globalAlpha=.80;trace(c,p[0]);c.fillStyle=lin(c,-90,-180,190,160,[[0,'#d3f1ff'],[.45,'#7cc8f3'],[1,'#2f87cf']]);c.fill();c.restore();clipTo(c,p[0],z=>{for(const[x,y,q]of ORI){radial(z,x,y,q*2.2,[[0,'rgba(20,50,110,.72)'],[.45,'rgba(150,40,70,.40)'],[1,'rgba(150,40,60,0)']])}for(const[k,a]of[[.74,.5],[.5,.4],[.28,.34]]){const q=As(k)[0];line(z,q.concat([q[0]]),{color:'#ffffff',w:3,a})}radial(z,0,-110,130,[[0,'rgba(255,255,255,.75)'],[1,'rgba(255,255,255,0)']]);bubbles(z,26,5,r=>[-70+r()*250,-160+r()*300],[3,11],1)});line(c,[...p[0],p[0][0]],{color:'#ffffff',w:4,a:.85})},{x:TX+AC[0]*TS*0,y:TY,s:TS,lift:0,shadow:0,res:1.4,tex:.15});
 flu.k.s=undefined;delete flu.k.s;flu.set(-1,{s:TS,a:0}).to(rin-.12,{a:1},.4,'sine');
 const frost=FREE([-300,-330,300,340],c=>{const p=As(1.02)[0];crust(c,[...p,p[0]],-1,u=>20+34*Math.pow(Math.sin(u*TAU*1.5+.5),2),14,{gap:27,closed:true});grit(c,260,9,r=>{const a=r()*TAU,k=1.05+Math.pow(r(),2)*.45;return[AC[0]+Math.cos(a)*140*k,AC[1]+Math.sin(a)*168*k]},.95,[.9,3.4])},{x:TX,y:TY,lift:3,res:1.35,tex:.15});delete frost.k.s;frost.set(-1,{s:TS,a:0}).to(rin+.12,{a:1},.7,'sine');
 const cg=S.glow({x:TX+50,y:TY-14,r:270,color:'#8fd8ff',a:0});cg.to(rin-.1,{a:.42},.5,'sine');
 // the frosted syringe with its bent needle in the palatal canal
 const RT=64,HX=664,HY=806,q=185*1.32,sy=K.syringe(S,{x:HX-q*Math.sin(RT*Math.PI/180),y:HY+q*Math.cos(RT*Math.PI/180),s:1.32,rot:RT,fluid:'#8fd6fb'}),sp=sy.parts;sp.fluid.o.to='#3f97dc';sp.needle.set(-1,{a:0});
 sy.add(FREE([-60,-60,62,64],c=>coin(c,50,true),{x:0,y:-372,rot:-RT,lift:8,res:1.6,tex:.3}));
 sy.add(FREE([-130,-560,130,-190],c=>{crust(c,[[-46,-220],[-46,-526]],-1,u=>20+16*Math.pow(Math.sin(u*7+.4),2),3,{gap:30});crust(c,[[46,-220],[46,-526]],1,u=>20+18*Math.pow(Math.sin(u*6+1.6),2),5,{gap:30});grit(c,260,9,z=>[(z()-.5)*96,-520+z()*290],.9,[.8,3])},{lift:3,res:1.4,tex:.2}));
 const E1=loc([ORI[3][0],ORI[3][1]]),ndl=FREE([400,760,720,1080],c=>{const u=[Math.sin(RT*Math.PI/180),-Math.cos(RT*Math.PI/180)],p=G.smooth([[HX+u[0]*20,HY+u[1]*20],[HX-u[0]*50,HY-u[1]*50],[HX-u[0]*112,HY-u[1]*112],[492,908],[462,962],E1],false)[0];cut(c,G.strip(p.filter((_,i)=>i%6===0||i===p.length-1),[17,12]),{color:'steel',lift:9,th:3,rough:.1});line(c,p.map(([x,y])=>[x-2,y-2.4]),{color:'#ffffff',w:3,a:.9})},{lift:14,res:1.4,tex:.15});
 const mouth=FREE([E1[0]-40,E1[1]-40,E1[0]+40,E1[1]+40],c=>radial(c,E1[0],E1[1]+2,21,[[0,'rgba(10,22,54,.96)'],[.5,'rgba(16,40,86,.86)'],[1,'rgba(20,60,120,0)']]),{lift:0,shadow:0,res:1.3});mouth.show(cold+.04);
 const sg=S.group({x:0,y:0});sg.add(ndl,sy);sg.from(cold-.42,{x:560,y:-270},.5,'soft');sfx(cold-.36,'slide',.9);sfx(cold+.04,'tap',.6);sp.plunger.to(rin-.15,{y:'+=56'},1.1,'sine');sp.fluid.to(rin-.15,{wipe:.72},1.1,'sine');sfx(rin-.05,'drop',.8);sfx(rin+.25,'pop',.4);
 // the tray with the usual tablets, in front
 const tray=FREE([470,1040,1220,1540],c=>{c.save();c.translate(560,1128);c.rotate(-6*Math.PI/180);cut(c,G.rrect(0,0,760,440,64),{color:'steel',lift:26,th:12,rough:.5});hole(c,G.rrect(26,26,708,400,46),{color:'#d8e2ec',to:'#8fa2b8',depth:14,rough:.4});cut(c,G.rrect(42,44,690,390,30),{color:'#fffaf0',to:'#e9d9b6',lift:5,rough:1});c.save();trace(c,G.rrect(42,44,690,390,30)[0]);c.clip();const r=rng(6);for(let i=0;i<13;i++)for(let j=0;j<8;j++)dot(c,66+i*54+(j%2)*27,66+j*48,3,'#c8b283',.55);c.restore();
   const tab=(x,y,R,a,b)=>{cut(c,G.ellipse(x,y,R),{color:a,to:b,lift:12,th:12,edge:'#b79a62',rough:.4});cut(c,G.ellipse(x,y,R*.84),{color:mix(a,'#ffffff',.5),to:b,lift:2,rough:.3});line(c,[[x-R*.62,y+R*.14],[x+R*.62,y-R*.14]],{color:'#a88a55',w:5,a:.8});line(c,[[x-R*.62,y+R*.14+4],[x+R*.62,y-R*.14+4]],{color:'#ffffff',w:2,a:.9})};tab(486,176,52,'#fffdf6','#e2d0a6');c.restore()},{lift:34,res:1.2,tex:.45});
 const pill=K.pill(S,{x:776,y:1292,s:1.42,a:'gold',b:'cream',rot:-12,z:0});
 const tg=S.group({x:0,y:0});tg.add(tray,pill);tg.from(on-.30,{x:620,y:240,rot:8},.62,'soft');sfx(on-.25,'slide',.9);sfx(on+.25,'thud',.6);
 // three labels, no more
 const pl=(str,x,y,o)=>FREE([-230,-44,230,52],c=>plate(c,str,0,0,42,o),{x,y,lift:14,res:1.4}),l1=pl('Already hurts',170,1250,{color:'#fff1ea',to:'#f0b8a4',ink:'#5c1418',edge:'#a63a34'}),l2=pl('Cold final rinse',858,968,{color:'#f6fcff',to:'#b9dff5',ink:'#0e2c55',edge:'#3c74ab'}),l3=pl('Usual pain control',826,1134,{color:'#fff8e6',to:'#ecd29a',ink:'#3a2208',edge:'#9a6a24'});
 l2.from(rin-.02,{s:.3,rot:8},.4,'spring');l1.from(alr-.02,{s:.3,rot:-8},.4,'spring');l3.from(usu-.04,{s:.3,rot:6},.4,'spring');sfx(rin,'tap',.5);sfx(alr,'tap',.5);sfx(usu,'tap',.5);
 Wd.add(dam,halo,ring,tooth,...og,flu,frost,cg,clampS,sg,mouth,tg,l1,l2,l3)}
};
