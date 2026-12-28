// One visit or two? A ring-bound appointment page runs through the whole film: it is torn off a ring, stays blank, becomes the way into the canal, and clicks back on when a canal will not dry.
module.exports=(S,T)=>{
const {K,G,D,E,PAL,mix,lerp,clamp,measure,rng,lit,font,noise1}=T,{cut,hole,plies,line,dot,txt,foil,free}=lit;
const M=require('../kit2/material.js');
S.opts.backdrop=[0,1,2];S.opts.frame=false;S.world('house');
const at=(b,w,n)=>S.at(b,w,n),B=S.B,C=k=>PAL[k]||k,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,dk=(k,u)=>mix(k,'#060a1c',u),lt=(k,u)=>mix(k,'#ffffff',u);
const live=(t0,t1,...q)=>{for(const n of q.flat()){if(t0!=null)n.show(t0);if(t1!=null)n.hide(t1)}return q};
const same=(n,m)=>{n.bake=()=>m.bake();return n};
// a property as a function of time
const drive=(n,o)=>{const g=n.get.bind(n);n.get=(p,t)=>o[p]?o[p](t,g):g(p,t);return n};
const sstep=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
const pulse=(x,y,r,color,{a=.5,k=2.2,ph=0,amp=.25,...o}={})=>drive(S.glow({x,y,r,color,...o}),{a:(t,g)=>g('a',t)*a*(1-amp+amp*sin(t*k+ph))});
// soft darkness toward the edges, one pool of light
const shade=(cx,cy,r0,r1,a,o={})=>S.dyn(c=>{const g=c.createRadialGradient(cx,cy,r0,cx,cy,r1);g.addColorStop(0,'rgba(5,9,26,0)');g.addColorStop(1,`rgba(5,9,26,${a})`);c.fillStyle=g;c.fillRect(-80,560,1240,900)},o);
// a numeral or word cut from thick paper, painted on a sheet
const num=(c,s,x,y,z,{color='navy',to,lift=9,al='center',w=800,th=4,ls=0,rim=.6}={})=>{c.save();c.font=font(z,w);c.textAlign=al;c.textBaseline='alphabetic';if(ls)c.letterSpacing=ls+'px';const m=c.getTransform(),k=Math.hypot(m.a,m.b)||1,col=C(color);
 c.save();c.shadowColor='rgba(4,8,26,.55)';c.shadowBlur=lift*1.7*k;c.shadowOffsetX=lift*.5*k;c.shadowOffsetY=lift*.95*k;c.fillStyle=dk(col,.45);c.fillText(s,x,y);c.restore();
 c.fillStyle=dk(col,.42);for(let i=th;i>0;i-=.7)c.fillText(s,x+i*.45,y+i);
 const g=c.createLinearGradient(x,y-z*.75,x+z*.2,y);g.addColorStop(0,lt(col,.16));g.addColorStop(1,C(to||dk(col,.12)));c.fillStyle='rgba(255,255,255,'+rim+')';c.fillText(s,x-1,y-1.4);c.fillStyle=g;c.fillText(s,x,y);c.restore()};
const blurred=(px,f)=>(c,o)=>{const m=c.getTransform(),k=Math.hypot(m.a,m.b)||1;c.filter=`blur(${px*k}px)`;f(c,o);c.filter='none'};
// draw sharp on a side canvas, then lay it down out of focus
const defocus=(box,draw,px,k=.6)=>c=>{const w=box[2]-box[0],h=box[3]-box[1],cv=T.createCanvas(Math.ceil(w*k),Math.ceil(h*k)),q=cv.getContext('2d');q.scale(k,k);q.translate(-box[0],-box[1]);draw(q);const m=c.getTransform(),s=Math.hypot(m.a,m.b)||1;c.filter=`blur(${px*s}px)`;c.drawImage(cv,box[0],box[1],w,h);c.filter='none'};
// a bacterium in cut paper, smooth all round: slime coat, wall, body and one coiled strand of DNA. Rods, dividing rods, pairs and single cocci
const bug=(kind,seed=1,[A,Bc,Cc]=['#d6bdf0','#7e52d2','#43238c'])=>c=>{const r=rng(seed),one=kind==='one',L=one?0:kind==='pair'?22:34,R=kind==='pair'?28:30,[wk,ww]=kind==='split'?[.25,150]:kind==='pair'?[.36,66]:[0,1];
 const cap=d=>{if(one)return G.blob(0,0,R*1.1-d,R*1.04-d,{seed,amp:.04});const q=R-d,p=[],f=(x,y)=>p.push([x,y*(1-wk*Math.exp(-x*x/ww))]);for(let i=0;i<=16;i++){const a=(-90+i*11.25)*Math.PI/180;f(L+cos(a)*q,sin(a)*q)}for(let i=1;i<24;i++)f(lerp(L,-L,i/24),q);for(let i=0;i<=16;i++){const a=(90+i*11.25)*Math.PI/180;f(-L+cos(a)*q,sin(a)*q)}for(let i=1;i<24;i++)f(lerp(-L,L,i/24),-q);return[p]};
 cut(c,cap(0),{color:A,to:mix(A,'#6a3fa0',.55),lift:0,rough:.2,th:2.6,rim:1.2});cut(c,cap(4.6),{color:mix(A,Bc,.62),to:mix(Bc,Cc,.35),lift:3,rough:.2,rim:1.1});cut(c,cap(9.4),{color:Bc,to:Cc,lift:3.6,rough:.2,rim:1.3});cut(c,cap(16),{color:lt(Bc,.2),to:mix(Bc,Cc,.2),lift:2.4,rough:.2,rim:.8});
 const n=one?120:300,f=one?9:kind==='pair'?17:23,p=[...Array(n+1)].map((_,i)=>{const w=i/n*TAU,x=one?9*cos(w):-(L+2)*cos(w),q=wk*Math.exp(-x*x/ww),y=(one?8:7.4)*sin(w)*(1-q);return[x+3.1*cos(f*w+seed),y+3.1*sin(f*w+seed)*(1-q)]});
 line(c,p.map(([x,y])=>[x+.8,y+1.2]),{color:'#24104f',w:2.4,a:.5});line(c,p,{color:'#b99cec',w:1.5,a:.9});
 for(let i=0;i<(one?8:16);i++)dot(c,(r()-.5)*2*(L+R*.5),(r()-.5)*R*1.1,1+r()*1.1,'#e4d2ff',.55);
 c.save();c.globalAlpha=.85;c.fillStyle='#f6efff';c.beginPath();c.roundRect(-L-R*.34,-R+7.4,one?R*.55:L*.95,5.2,2.6);c.fill();c.restore()};
const BUG=[bug('rod',2),bug('pair',5),bug('split',9),bug('one',12)],bug0=[];
const mkBug=k=>{const b=bug0[k],n=free(S,[-78,-44,78,44],b?()=>{}:BUG[k],{lift:9,tex:.35,res:1.9});if(b)same(n,b);else bug0[k]=n;return n};
// a heaped outline: the outer edge of a ring of puffs, so every bump stays crisp
const heap=(w,h,seed,n=10,qa=.34)=>{const r=rng(seed),m=Math.min(w,h),b=[[0,0,m*.7]];for(let i=0;i<n;i++){const a=(i+r()*.35)/n*TAU,q=m*(qa+.2*r());b.push([cos(a)*(w-q),sin(a)*(h-q),q])}
 return (k,s)=>[...Array(181)].map((_,i)=>{const a=i/180*TAU,cx=cos(a),sy=sin(a);let d=m*.3;for(const[x,y,q0]of b){const X=x*(1-k*.07),Y=y*(1-k*.07),q=q0-k*s,p=X*cx+Y*sy,e=q*q-(X*X+Y*Y-p*p);if(q>0&&e>0)d=Math.max(d,p+Math.sqrt(e))}return[cx*d,sy*d]})};
// an apical lesion in smooth paper: stepped capsule, vessels cut across, round cells with nuclei
const lesionArt=(r,seed,{n=130,cs=1,nv=6}={})=>c=>{const k=r/172,R=rng(seed+90),B=(q,sd=0,amp=.062)=>G.blob(0,0,r*q*1.04,r*q*.98,{seed:seed+sd,amp,lobes:6}),loop=(q,o)=>{const z=B(q)[0];line(c,[...z,z[0]],o)};
 [['#dd9086','#a5464c'],['#d27a70','#9a3d44'],['#c8625b','#8f333b']].forEach(([a,b],i)=>cut(c,B(1-i*.072),{color:a,to:b,lift:i?5*k:0,rough:.4,rim:1.2,th:i?1:2}));
 for(const q of[.966,.896,.822]){loop(q,{color:'#6d1f2a',w:1.5*k,a:.35});loop(q-.012,{color:'#ffd9cd',w:1.1*k,a:.4})}
 hole(c,B(.775,2),{color:'#df6f66',to:'#ab3a3f',depth:10*k,rough:.3,lip:'rgba(255,220,206,.7)'});cut(c,B(.63,4,.09),{color:'#cf544d',to:'#9b2d35',lift:5*k,rough:.4,rim:1.1});cut(c,B(.45,7,.1),{color:'#b93d3f',to:'#84202b',lift:5*k,rough:.4,rim:1.1});
 const P=[],put=(q,t,m)=>{for(let i=0;i<60;i++){const a=R()*TAU,d=Math.sqrt(R())*m*r,x=cos(a)*d*1.04,y=sin(a)*d*.98;if(P.every(([X,Y,s])=>Math.hypot(X-x,Y-y)>q+s+1.3*k))return P.push([x,y,q,t,R()*TAU])}};
 // small vessels cut across, each with a few red cells inside, then the round cells between them
 for(let i=0;i<nv;i++)put((15+R()*5)*k*Math.sqrt(cs),3,.58);
 for(const[x,y,q,t,a]of P){const e=(m,d=0)=>[[...Array(22)].map((_,i)=>{const w=i/22*TAU,u=cos(w)*(q-d)*m,v=sin(w)*(q-d)*.74*m;return[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)]})];cut(c,e(1),{color:'#f3b7ab',to:'#c4666a',lift:3.4*k,rough:.2,rim:.9,th:.8});hole(c,e(1,4.4*k),{color:'#86182a',to:'#5a0c1a',depth:4*k,rough:.2});for(let i=0;i<4;i++){const w=i/4*TAU+.4,u=cos(w)*q*.36,v=sin(w)*q*.24;dot(c,x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),q*.2,'#e2474c');dot(c,x+u*cos(a)-v*sin(a)-q*.05,y+u*sin(a)+v*cos(a)-q*.06,q*.07,'#ffb3a8')}}
 for(let i=0;i<n;i++){const u=R(),t=u<.2?2:u<.55?1:0;put([6.2,8,10.6][t]*k*cs*(.92+R()*.16),t,.71)}
 for(const[x,y,q,t,a]of P){if(t===3)continue;dot(c,x+q*.16,y+q*.3,q*1.04,'#4a0a18',.45);const[f,g]=[['#c9b2ee','#9a7ad4'],['#fff2df','#e6c6a4'],['#ffd2c2','#e39a88']][t];cut(c,G.ellipse(x,y,q),{color:f,to:g,lift:0,rough:0,rim:.7*k+.2,th:0,tex:0});
  if(t===0)dot(c,x+q*.08,y+q*.08,q*.66,'#5b37ab');else if(t===1)for(let j=0;j<3;j++)dot(c,x+cos(a+j*2.1)*q*.36,y+sin(a+j*2.1)*q*.36,q*.33,'#7a4fc4');else{dot(c,x+cos(a)*q*.24,y+sin(a)*q*.24,q*.5,'#a562b4');dot(c,x+cos(a)*q*.62,y+sin(a)*q*.62,q*.26,'#ffd2c2')}
  dot(c,x-q*.36,y-q*.42,q*.17,'#ffffff',.75)}};
const relesion=(g,r,seed,o)=>{g.kids=g.kids.filter(n=>n!==g.parts.capsule&&n!==g.parts.core);g.add(free(S,[-r*1.16,-r*1.12,r*1.16,r*1.12],lesionArt(r,seed,o),{lift:8,tex:.4,res:o&&o.res||1.15}));return g};
// periodontal ligament: a smooth rose band with short, even bundles tied from root edge to bone edge
const outline=(s,step)=>{const p=s[0],L=[0];for(let i=1;i<=p.length;i++){const a=p[i-1],b=p[i%p.length];L.push(L[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}const Z=L[p.length],n=Math.round(Z/step),o=[];let j=1,A=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];A+=p[i][0]*q[1]-q[0]*p[i][1]}const g=A>0?1:-1;for(let i=0;i<n;i++){const d=Z*i/n;while(L[j]<d)j++;const a=p[j-1],b=p[j%p.length],u=(d-L[j-1])/((L[j]-L[j-1])||1),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;o.push([lerp(a[0],b[0],u),lerp(a[1],b[1],u),g*(b[1]-a[1])/l,-g*(b[0]-a[0])/l])}return o};
const ligament=(c,s,w,step,{ok=()=>true}={})=>{cut(c,G.add(G.offset(s,w),s),{color:'#b8656c',to:'#8d4450',lift:0,rough:0,rim:0,th:0});outline(s,step).forEach(([x,y,nx,ny],i)=>{if(!ok(x,y))return;if(i%13===6){for(const[k,f]of[[.32,'#e8505a'],[.7,'#5b86d6']])dot(c,x+nx*w*k,y+ny*w*k,Math.min(step,w)*.3,f);return}const e=[[x+nx*w*.04,y+ny*w*.04],[x+nx*w*.97,y+ny*w*.97]];line(c,e.map(([a,b])=>[a+step*.1,b+step*.14]),{color:'#5a1e2c',w:step*.6,a:.42,cap:'butt'});line(c,e,{color:'#e2a197',w:step*.56,cap:'butt'});line(c,e.map(([a,b])=>[a-step*.1,b-step*.08]),{color:'#f9d3c6',w:step*.16,a:.75,cap:'butt'})})};
// a whole small tooth: white crown, smooth cream root, one canal
const miniTooth=(c,x,y,H,fill)=>{const k=H/80,P=q=>G.tf(G.smooth(q.map(([a,b])=>[a,b*80])),{x,y,s:k});cut(c,P([[-15,-.46],[-5,-.5],[5,-.5],[15,-.46],[17,-.3],[12.5,-.1],[11,.12],[7,.36],[2,.5],[-3,.49],[-8,.34],[-11.5,.1],[-12.5,-.1],[-17,-.3]]),{color:'#ecd09a',to:'#c79a5c',lift:3,rough:.2,th:1.8});cut(c,P([[-15,-.46],[-5,-.5],[5,-.5],[15,-.46],[17,-.3],[13,-.11],[6,-.2],[-6,-.2],[-13,-.11],[-17,-.3]]),{color:'#ffffff',to:'#e6e0d2',lift:2.4,rough:.2});hole(c,P([[-5,-.27],[5,-.27],[5.4,-.05],[3.4,.2],[1.2,.42],[-2,.42],[-4,.2],[-5.4,-.05]]),{color:fill,to:dk(fill,.35),depth:3,rough:0})};
// foil glint that stays on the paper already drawn
const glint=(c,x,y,w,h,o)=>{c.save();c.globalCompositeOperation='source-atop';foil(c,x,y,w,h,o);c.restore()};
const GOLD=['#fff0b8','#f3cd6b','#d99a2e','#a8701c','#7a4d10'];
// a line with shading like a round metal bar or wire
const wire=(c,p,w,k=GOLD)=>{for(const[u,f]of[[1,k[4]],[.84,k[3]],[.62,k[2]],[.36,k[1]]]){c.save();c.translate(-(1-u)*w*.16,-(1-u)*w*.24);line(c,p,{color:f,w:w*u});c.restore()}c.save();c.translate(-w*.14,-w*.2);line(c,p,{color:k[0],w:w*.13,a:.95});c.restore()};
const ell=(cx,cy,rx,ry,a0,a1,n=30)=>[...Array(n+1)].map((_,i)=>{const q=(a0+(a1-a0)*i/n)*Math.PI/180;return[cx+rx*cos(q),cy+ry*sin(q)]});

// ================= the appointment page (local origin: top centre, holes at x +-150, y 44) =================
const PW=464,PH=606,HX=150,HY=44;
const sheetShape=(w=PW,h=PH)=>G.add(G.rrect(-w/2,12,w,h,13),G.ellipse(-HX,HY,12.5),G.ellipse(HX,HY,12.5));
const sheetPaint=(n,{band='#2f6cb0',big=true,w=PW,h=PH}={})=>c=>{
 const g=c.createLinearGradient(-w/2,12,w/2,h);g.addColorStop(0,'#fffaf0');g.addColorStop(.6,'#f6ecd6');g.addColorStop(1,'#e2d2b0');c.fillStyle=g;c.fillRect(-w,-20,2*w,h+80);
 for(let y=176;y<h;y+=2.6)line(c,[[-w/2,y],[w/2,y]],{color:'#b89c6a',w:.6,a:.16});
 cut(c,[[[-w/2-9,0],[w/2+9,0],[w/2+9,150],...[...Array(47)].map((_,i)=>[w/2+4-i*(w+8)/46,i%2?146:153]),[-w/2-9,150]]],{color:lt(band,.06),to:dk(band,.3),lift:5,rough:0});
 line(c,[[-w/2,137],[w/2,137]],{color:'#ffffff',w:1.6,a:.35});
 for(const X of[-HX,HX]){c.save();c.globalAlpha=.95;c.fillStyle='#e9eef6';c.beginPath();c.arc(X,HY,23,0,7);c.arc(X,HY,12.5,0,7,true);c.fill();c.restore();line(c,ell(X,HY,23,23,0,360),{color:'#0c1c3c',w:1.4,a:.4})}
 num(c,big?'VISIT':'VISIT '+n,0,big?121:122,big?72:66,{color:'#fff6e2',to:'#f1dfb8',lift:4,th:2.4,ls:big?7:6});
 if(big){num(c,n,0,494,400,{color:n==='1'?'#d99a2e':'#23406f',to:n==='1'?'#b8741c':'#152a50',lift:11,th:6});
  for(let i=0;i<3;i++)line(c,[[-190,536+i*22],[190-(i===2?120:0),536+i*22]],{color:'#8ea3c0',w:2.2,a:.75})}};
// ring through one hole: back stays behind the page, front lies over it
const ringFront=(x,y,o={})=>free(S,[-34,-50,34,52],c=>wire(c,ell(0,0,21,38,-206,72,34),11),{x,y,lift:9,tex:.25,...o});
const ringBack=(x,y,o={})=>free(S,[-34,-50,34,52],c=>wire(c,ell(0,0,21,38,0,360,44),11,['#c79a48','#a8701c','#7a4d10','#5a370a','#3a2206']),{x,y,lift:4,tex:.25,...o});
// ================= b1: a necrotic molar in the jaw, its second visit torn off a ring =================
{const t1=at('b2','necrotic')-.21,X0=402,Y0=880,s0=1.05,snap=at('b1','not')-.08,slip=at('b1','second')-.06;
 const jaw=K.jaw(S,{x:X0,y:Y0,s:s0,pulp:'pdl',seed:4}),ix=()=>jaw.kids.indexOf(jaw.parts.tooth);jaw.o.order=0;
 const L=[[-112,364,70,5],[124,362,74,9]].map(([x,y,r,seed])=>K.lesion(S,{x,y,r,seed,s:1}));L.forEach((l,i)=>relesion(l,[70,74][i],[5,9][i],{n:46,cs:1.5,nv:3,res:1.7}));for(const l of L){l.parent=jaw;S.nodes=S.nodes.filter(q=>q!==l);jaw.kids.splice(ix(),0,l)}
 // the ligament of all three teeth as one even rose band
 {const lo=G.svg(D.lowerMolar),lg=free(S,[-640,20,640,430],c=>{c.save();c.beginPath();c.rect(-700,30,1400,420);c.clip();for(const X of[-398,0,398])ligament(c,G.tf(lo,{x:X}),9.4,6);c.restore()},{lift:0,shadow:0,tex:.4,res:1.3});lg.parent=jaw;S.nodes=S.nodes.filter(q=>q!==lg);jaw.kids.splice(jaw.kids.indexOf(jaw.parts.gum),0,lg)}
 const g1=pulse(X0-112*s0,Y0+372*s0,190,'#ff5a34',{a:.62,order:3}),g2=pulse(X0+124*s0,Y0+372*s0,190,'#ff5a34',{a:.62,ph:1,order:3});
 const sh=shade(X0,1010,300,860,.78,{order:4});
 // brass rod under the header
 const rod=free(S,[520,618,1150,690],c=>{cut(c,G.rrect(556,640,620,21,10),{color:'brass',cyl:'y',lift:0,rough:.2});for(const X of[548,1010])cut(c,G.rrect(X-9,634,18,33,6),{color:'gold',cyl:'y',lift:4,rough:.1});cut(c,G.ellipse(540,650.5,17),{color:'gold',lift:5,rough:0});dot(c,534,644,5,'#fff6d0',.9)},{order:18,lift:16});
 const px=752,py=664,yR=676;
 const rb=[-HX,HX].map(d=>ringBack(px+d,yR,{order:17}));
 // the page and two more sheets under it, one block swinging from the right-hand hole
 const pg=S.group({x:px,y:py,px:HX,py:HY,order:21});
 pg.add(S.paper(G.tf(sheetShape(),{x:9,y:12}),{color:'#d9c7a0',to:'#b89f72',lift:30,thick:3,plies:0}),S.paper(G.tf(sheetShape(),{x:4,y:6}),{color:'#efe2c4',to:'#cdb78c',lift:4,thick:2,plies:0}),S.paper(sheetShape(),{color:'cream',lift:5,thick:3,plies:0,rough:.5,tex:.45,paint:sheetPaint('2')}),
  free(S,[120,500,240,626],c=>{cut(c,[[[232,520],[146,620],[232,620]]],{color:'#0b1430',lift:0,rim:0,rough:0,a:.32});cut(c,G.smooth([[232,528],[196,548],[168,584],[150,618],[178,602],[206,580],[232,528]]),{color:'#fffdf4',to:'#cdb88e',lift:7,rough:.2})},{lift:3}));
 const HANG=-28.8,sw=(u,w,k)=>u<=0?0:1-Math.exp(-k*u)*(cos(w*u)+k/w*sin(w*u));
 drive(pg,{rot:t=>1.1*sin(t*1.9)*(1-clamp((t-snap)/.2))+HANG*sw(t-snap,5.4,1.25)-7*Math.exp(-1.5*Math.max(0,t-slip))*sin(5.4*Math.max(0,t-slip)),y:(t,g)=>g('y',t)+10*sstep(t,slip,slip+.07)});
 const f2=ringFront(px+HX,yR,{order:23});
 // the left ring springs open
 const o1=free(S,[-34,-50,34,52],c=>wire(c,ell(0,0,21,38,-206,-62,22),11),{x:px-HX,y:yR,order:23,px:0,py:-36,lift:9,tex:.25}),o2=free(S,[-34,-50,34,52],c=>wire(c,ell(0,0,21,38,-62,72,22),11),{x:px-HX,y:yR,order:23,px:0,py:-36,lift:9,tex:.25});
 o1.to(snap,{rot:34},.34,'back');o2.to(snap,{rot:-52},.34,'back');rb[0].hide(snap);
 const bits=[...Array(9)].map((_,i)=>{const a=-160+i*17,q=S.paper(G.poly([[-9,7],[9,5],[1,-10]]),{x:px-HX,y:yR+30,color:i%2?'gold':'cream',lift:8,thick:1.5,plies:0,order:24});q.show(snap);q.to(snap,{x:px-HX+cos(a*.01745)*(120+i*13),rot:200+i*60},.9,'out').to(snap,{y:yR+30+sin(a*.01745)*(90+i*9)},.32,'out').to(snap+.32,{y:'+=620'},.75,'in');q.hide(snap+1.07);return q});
 S.sfx(snap,'snip',.9).sfx(snap+.06,'whoosh',.8).sfx(slip,'tick',.7);
 S.cam.to(-9,{s:1,x:0,y:0},.01).to(.1,{s:1.045,x:-8},2.9,'sine');
 live(null,t1,jaw,g1,g2,sh,rod,rb[1],pg,f2,o1,o2)}
// ================= b2: ten trial sheets cover the stage, then part over two root tips that heal in lockstep =================
const AU1='#e0a438',BL2='#2f6cb0'; // gold is one visit, blue is two or more, all the way through
{const t0=at('b2','ten')-.36,part=at('b2','necrotic')-.12,cols=[102,321,540,759,978],tint=['#fffaf0','#f5ead0','#eef2f6','#fff6e2','#f1e6cc'];
 const deal=i=>t0+i*.078;
 for(let i=0;i<10;i++){const r=rng(i+3),row=i<5?0:1,X=cols[i%5]+(r()-.5)*8,Y=row?1184+(r()-.5)*8:830+(r()-.5)*8,rot=(r()-.5)*4.4;
  const q=free(S,[-124,-216,124,268],c=>{
   cut(c,G.rrect(-117,-209,234,470,9),{color:tint[(i*3)%5],to:'#dccaa4',lift:0,rough:.8,th:3,paint:p=>{for(let y=-60;y<264;y+=3)line(p,[[-120,y],[120,y]],{color:'#a98f5e',w:.6,a:.13})}});
   cut(c,[[[-117,-209],[1,-209],[1,-150],[-117,-150]]],{color:AU1,to:'#b87c1e',lift:3,rough:.3});cut(c,[[[1,-209],[117,-209],[117,-150],[1,-150]]],{color:BL2,to:'#1c4680',lift:3,rough:.3});
   num(c,String(i+1),0,14,i===9?172:196,{color:'#22385f',to:'#131f3e',lift:7,th:4,ls:i===9?-8:0});
   miniTooth(c,-57,82,98,'#ee8f34');miniTooth(c,57,82,98,'#4a2418');line(c,[[0,40],[0,132]],{color:'#8194b4',w:2,a:.7});
   for(let k=0;k<2;k++)line(c,[[-96,214+k*13],[96-(k?56:0),214+k*13]],{color:'#8194b4',w:3,a:.6})},{x:X,y:Y,rot,lift:20,order:40});
  q.from(deal(i),{x:'+=760',y:row?'+=240':'-=90',rot:'+=46'},.5,'soft');q.exit(part+(Math.abs(i%5-2))*.035,{y:row?'+=470':'-=470',rot:(r()-.5)*14},.46,'in');if(i%3===0)S.sfx(deal(i)+.05,'slide',.55)}
 S.sfx(part,'whoosh',.8);

 // two root tips, edge to edge
 const tIn=part-.06,tOut=B.b3.t0+.42,R=172,sc=.8,Yc=930,w0=at('b2','no')-.06,steps=[[w0,.8],[at('b2','clear')-.04,.62],[at('b2','difference')-.04,.45],[at('b2','healing')-.04,.3]];
 const Lk=t=>{let v=1;for(const[a,q]of steps){if(t<a)break;v=lerp(v,q,E.soft(clamp((t-a)/.42)))}return v};
 const cwOf=fo=>y=>y<62?lerp(8.5,43,Math.pow(clamp((62-y)/440),.66)):lerp(8.5,27,Math.pow(clamp((y-62)/(fo[1]-62)),.8));
 const ribbon=(p,cw,k,yE)=>{const q=p.filter(v=>v[1]<=yE),a=[],b=[];q.forEach((v,i)=>{const u=q[Math.max(0,i-1)],w=q[Math.min(q.length-1,i+1)],d=Math.hypot(w[0]-u[0],w[1]-u[1])||1,h=cw(v[1])*k;a.push([v[0]-(w[1]-u[1])/d*h,v[1]+(w[0]-u[0])/d*h]);b.unshift([v[0]+(w[1]-u[1])/d*h,v[1]-(w[0]-u[0])/d*h])});return[[...a,...b]]};
 const ends=[];
 [[270,1,3],[810,-1,8]].forEach(([X,dir,seed],k)=>{
  const g=K.apex(S,{x:X,y:Yc,s:sc,w:700,h:1090,curve:.17*dir,pulp:'pdl',lesion:R,seed});g.o.order=5;const p=g.parts,A=g.at.apex,cx=A[0]+dir*14;
  // fresh bone in stepped rings, waiting under the lesion
  {const rs=p.root.shape,b=G.bbox(G.offset(rs,24)),lg=free(S,[b.x-4,b.y-4,b.x+b.w+4,b.y+b.h+4],c=>ligament(c,rs,21.5,11),{lift:0,shadow:0,tex:.4});lg.parent=g;S.nodes=S.nodes.filter(q=>q!==lg);g.kids.splice(g.kids.indexOf(p.bone)+1,0,lg)}
  const nb=free(S,[-R-6,-R-6,R+6,R+6],c=>{const bl=q=>G.blob(0,0,R*.99*q,R*.94*q,{seed:seed+2,amp:.07,lobes:6});for(let j=0;j<6;j++)cut(c,bl(1-j*.155),{color:mix('#e2c48c','#fff8e6',j/5),to:mix('#c39a5c','#ecd6a8',j/5),lift:j?6:0,rough:.8,rim:1.3});
   M.trabecle(c,bl(.985),{seed:seed+4,pitch:27,open:1,strut:.3,mid:'#c79a60',mid2:'#94653a',deep:'#5b2f1d',keep:([x,y])=>{const d=Math.hypot(x,y/.95)/R,u=(1-d)/.155;return d<.955&&Math.abs(u-Math.round(u))>.2}});
   c.globalCompositeOperation='destination-out';c.save();c.translate(-cx,-(A[1]+R*.5));T.trace(c,G.offset(p.root.shape,44));c.fill();c.restore();c.globalCompositeOperation='source-over'},{x:cx,y:A[1]+R*.5,lift:0,shadow:0});
  nb.parent=g;S.nodes=S.nodes.filter(q=>q!==nb);g.kids.splice(g.kids.indexOf(p.lesion),0,nb);
  relesion(p.lesion,R,seed);drive(p.lesion,{x:()=>cx,y:t=>A[1]+4+(R*.5-4)*Lk(t),s:t=>Lk(t)*(1+.012*sin(t*3))});ends.push([X+sc*(cx),t=>Yc+sc*(A[1]+4+(R*.5-4)*Lk(t)+R*.955*Lk(t))]);
  // fillings: one visit is filled at once; the other is dressed first, then filled
  const cw=cwOf(g.at.foramen),mk=(col,to,hi)=>{const sh=ribbon(g.at.path,cw,.96,70);return S.paper(sh,{color:col,to,lift:2,thick:0,rim:.8,plies:0,rough:.3,tex:.35,res:1.1,dir:'down',paint:c=>{cut(c,G.offset(sh,-5),{color:lt(col,.12),to,lift:3,rough:.3,rim:1.2});const e=g.at.path.filter((v,i)=>i%4===0&&v[1]<40);M.lines(c,[e.map(([x,y])=>[x-cw(y)*.42,y])],{color:hi,w:6,a:.65,taper:.4});M.lines(c,[e.map(([x,y])=>[x+cw(y)*.3,y]),e.map(([x,y])=>[x+cw(y)*.62,y])],{color:dk(to,.3),w:2,a:.4,taper:.4})}})};
  const gp=mk('#e58a30','#b75a1c','#ffe2b0');g.add(gp);gp.set(-9,{wipe:0});
  if(k){const wh=mk('#f7f2e6','#d5cbb6','#ffffff');g.add(wh);wh.set(-9,{wipe:0});const a=at('b2','teeth')-.05,b=at('b2','cochrane')+.1;wh.to(a,{wipe:1},.62,'io').to(b,{wipe:0},.34,'io');gp.to(b+.42,{wipe:1},.6,'io')}
  else gp.to(at('b2','teeth')-.05,{wipe:1},.62,'io');
  live(tIn,tOut,g);
  live(tIn,tOut,pulse(X+sc*cx,Yc+sc*(A[1]+R*.5),260,'#ff5a34',{a:.42,ph:0,order:6}).to(w0,{a:.35},1.6));
 });
 live(tIn,tOut,shade(540,1080,360,800,.7,{order:7}),
  free(S,[528,600,552,1420],c=>{cut(c,G.rect(535,600,10,820),{color:'gold',cyl:'x',lift:0,rough:.2})},{order:8,lift:14}));
 for(const[s,x,col]of[['1 visit',188,AU1],['2+ visits',878,BL2]]){const q=S.tag(s,{x,y:752,size:52,color:col,ink:col===AU1?'night':'enamel',order:12,lift:16,thick:4});q.from(at('b2','teeth')+(x>500?.12:0),{s:.3,a:0},.36,'back');q.exit(B.b3.t0+.02,{a:0},.2)}
 // a level line resting under both lesions: it rises, and stays level
 live(w0-.3,tOut,S.dyn((c,t)=>{const p=E.soft(clamp((t-w0+.3)/.5)),[xa,fa]=ends[0],[xb,fb]=ends[1],ya=fa(t)+10,yb=fb(t)+10;c.save();c.lineCap='round';c.shadowColor='rgba(3,6,20,.8)';c.shadowBlur=9;c.shadowOffsetY=5;c.strokeStyle='#ffd66e';c.lineWidth=6;c.setLineDash([22,15]);c.beginPath();c.moveTo(lerp(540,xa,p),lerp((ya+yb)/2,ya,p));c.lineTo(lerp(540,xb,p),lerp((ya+yb)/2,yb,p));c.stroke();c.setLineDash([]);for(const[x,y]of[[lerp(540,xa,p),ya],[lerp(540,xb,p),yb]]){c.fillStyle='#ffd66e';c.beginPath();c.arc(x,y,12,0,7);c.fill();c.shadowColor='transparent';c.fillStyle='#8a5a12';c.beginPath();c.arc(x,y,5,0,7);c.fill()}c.restore()},{order:11}));
 for(const[a]of steps)S.sfx(a,'tick',.8);
 S.cam.to(t0,{s:1,x:0,y:0},1,'io').to(part,{s:1.07,y:26},B.b3.t0-part+.3,'sine')}
S.headline('b1',{sub:'Necrotic teeth: what the trials show'});
S.headline('b2',{sub:'924 necrotic teeth, 1+ year'});
// ================= b3: the lab bench. A paper point brings bacteria; two culture jars are filled to 94 and 68 on one scale =================
{const t0=B.b3.t0,tIn=t0-.3,tOut=B.b4.t0+.5,U=4.9,Y0=1290,XS=[272,808];
 const bottle=(c,x,y,w,h,col,liq,lv=.6,neck=.34)=>{const nw=w*neck,sh=G.smooth([[x-w/2,y],[x-w/2,y-h*.58],[x-w*.42,y-h*.7],[x-nw/2,y-h*.8],[x-nw/2,y-h],[x+nw/2,y-h],[x+nw/2,y-h*.8],[x+w*.42,y-h*.7],[x+w/2,y-h*.58],[x+w/2,y]]);cut(c,sh,{color:lt(col,.06),to:dk(col,.35),lift:9,rough:.4,rim:1.2,paint:q=>{q.fillStyle=C(liq);q.globalAlpha=.85;q.fillRect(x-w,y-h*lv*.7,w*2,h);q.globalAlpha=1;line(q,[[x-w,y-h*lv*.7],[x+w,y-h*lv*.7]],{color:'#ffffff',w:2.4,a:.45});q.fillStyle='rgba(255,255,255,.28)';q.fillRect(x-w*.36,y-h*.62,w*.09,h*.54);q.fillStyle='rgba(4,10,26,.25)';q.fillRect(x+w*.2,y-h,w*.4,h)}});
  cut(c,G.rrect(x-nw*.72,y-h-13,nw*1.44,18,5),{color:'#8a5a32',to:'#5a3820',lift:4,rough:.4});cut(c,G.rrect(x-w*.3,y-h*.42,w*.6,h*.24,4),{color:'#e9dcc0',to:'#c4b28c',lift:3,rough:.4});for(let i=0;i<2;i++)line(c,[[x-w*.22,y-h*.35+i*9],[x+w*(i?.05:.2),y-h*.35+i*9]],{color:'#3c4a66',w:2.4,a:.6})};
 const flask=(c,x,y,w,h,liq)=>{const sh=G.smooth([[x-w/2,y-8],[x-w*.43,y-26],[x-w*.12,y-h*.62],[x-w*.12,y-h],[x+w*.12,y-h],[x+w*.12,y-h*.62],[x+w*.43,y-26],[x+w/2,y-8],[x+w*.42,y],[x-w*.42,y]]);cut(c,sh,{color:'#4f8791',to:'#214f5b',lift:9,rough:.3,rim:1.3,paint:q=>{q.fillStyle=C(liq);q.globalAlpha=.9;q.fillRect(x-w,y-h*.34,w*2,h);q.globalAlpha=1;line(q,[[x-w,y-h*.34],[x+w,y-h*.34]],{color:'#fff',w:2.4,a:.5});q.fillStyle='rgba(255,255,255,.3)';q.fillRect(x-w*.08,y-h,w*.04,h*.6)}});cut(c,G.rrect(x-w*.17,y-h-7,w*.34,12,5),{color:'#7fb0b6',lift:3,rough:.2})};
 const wall=free(S,[-70,560,1150,1470],defocus([-70,560,1150,1470],c=>{const g=c.createLinearGradient(0,560,0,1470);g.addColorStop(0,'#1d5560');g.addColorStop(.6,'#113742');g.addColorStop(1,'#08202a');c.fillStyle=g;c.fillRect(-90,540,1300,960);
   for(let i=0;i<9;i++)cut(c,G.rect(-90+i*146,540,140,960),{color:mix('#1f5964','#123b46',(i*5%9)/9),to:'#0b2a34',lift:3,rough:.5,rim:.6});
   const gl=c.createRadialGradient(540,800,30,540,800,560);gl.addColorStop(0,'rgba(255,214,130,.62)');gl.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=gl;c.fillRect(-90,540,1300,960);
   const sh=y=>{cut(c,G.rect(-90,y,1300,24),{color:'#9a6a3c',to:'#6a4424',lift:10,rough:.6});cut(c,G.rect(-90,y+20,1300,9),{color:'#4a2d18',lift:0,rough:.4})};
   const r=rng(12),col=['#3f7f8a','#2f6773','#5a8f86','#6b5a86'],lq=['#e0a03c','#8c5fb0','#d9743c','#4f9f94','#e6c56c'];
   let x=-30;for(let i=0;x<1130;i++){const w=62+r()*52,h=120+r()*70;i%4===2?flask(c,x+w*.75,836,w*1.5,h*.95,lq[i%5]):bottle(c,x+w*.6,836,w,h,col[i%4],lq[(i*2)%5],.4+r()*.5);x+=w*(i%4===2?1.55:1.2)+14}sh(836);
   x=-60;for(let i=0;x<1130;i++){const w=76+r()*56,h=138+r()*60;i%3===1?flask(c,x+w*.75,1090,w*1.5,h,lq[(i+2)%5]):bottle(c,x+w*.6,1090,w,h,col[(i+1)%4],lq[(i*3+1)%5],.4+r()*.5);x+=w*(i%3===1?1.55:1.2)+16}sh(1090);const ov=c.createRadialGradient(540,900,60,540,900,700);ov.addColorStop(0,'rgba(10,44,54,.30)');ov.addColorStop(1,'rgba(5,20,28,.78)');c.fillStyle=ov;c.fillRect(-90,540,1300,960)},3.2,.8),{order:14,lift:40,res:.8});
 wall.from(tIn,{y:'+=920'},.56,'soft');S.sfx(tIn,'whoosh',.75);
 const lamp=pulse(540,860,560,'#ffc870',{a:.34,k:1.4,order:15}),vg=shade(540,940,330,860,.72,{order:16});live(tIn+.3,tOut,vg);live(tIn+.35,tOut,lamp);
 // bench
 const bench=free(S,[-70,1262,1150,1500],c=>{cut(c,G.rect(-90,1272,1280,230),{color:'#8d5a30',to:'#4c2c16',lift:0,rough:.7,th:0,paint:q=>{const f=noise1(5);for(let i=0;i<34;i++){const y=1296+i*6.4;line(q,[...Array(40)].map((_,k)=>[-90+k*33,y+f(k/6+i*.21)*7]),{color:i%3?'#3a200f':'#c08a52',w:i%3?1.7:1.2,a:.4})}}});cut(c,G.rect(-90,1272,1280,17),{color:'#d9a566',to:'#b47a40',lift:5,rough:.5})},{order:18,lift:26});
 bench.from(t0+1.35,{y:'+=330'},.5,'soft');

 // giant paper point with bacteria on its wet tip
 const ps=3,pp=S.group({x:470,y:1150,s:ps,rot:38,order:30});const pt=K.paperPoint(S,{x:0,y:0,s:1,wet:.24,tint:'#8f6bbd'});pp.add(pt);
 pp.from(t0+.02,{x:'+=560',y:'-=760'},.5,'soft');S.sfx(t0+.1,'slide',.7);
 const bw=at('b3','bacteria')-.1,go=at('b3','1997')-.16,bugs=[];
 [[-30,-14,25,8,'rod'],[27,-30,21,-50,'coccus'],[-30,-74,20,82,'rod'],[24,-92,19,-64,'rod'],[2,20,17,120,'coccus'],[44,8,20,-20,'rod'],[-58,-44,14,10,'coccus'],[-24,-128,15,64,'rod'],[27,-146,13,0,'coccus'],[-62,14,17,-60,'rod'],[58,-66,12,30,'coccus']].forEach(([x,y,r,rot,kind],i)=>{const q=mkBug((kind==='rod'?0:1)+(i%3===2?2:0));q.set(-9,{x,y,rot,s:kind==='rod'?r*1.5/64:r/33});q.from(bw-.25+i*.055,{s:0,x:x*3.6,y:y+(i%2?90:-70)},.42,'back');q.sway({rot:7,x:1.6,y:1.4,period:1.1+i*.13,phase:i*.21});pp.add(q);bugs.push(q)});
 S.sfx(bw,'pop',.8).sfx(bw+.2,'pop',.5);
 const halo=pulse(500,1120,330,'#a06bff',{a:.5,order:29,k:3});live(bw-.2,go+.2,halo);
 // it is dropped into the second jar
 pp.to(go,{x:XS[1]+6,y:1010,s:.5,rot:6},.62,'io').to(go+.62,{y:1290},.26,'in');pp.hide(go+.87);S.sfx(go,'whoosh',.6).sfx(go+.86,'drop',.9);

 // culture jars
 const jw=344,lvl=[[at('b3','94%')-.5,94],[at('b3','68%')-.42,68]],heal=[at('b3','healed')-.06,at('b3','68%')+.45],lid=[at('b3','none')-.06,at('b3','some')-.08];
 XS.forEach((X,k)=>{const L=t=>lvl[k][1]*E.io(clamp((t-lvl[k][0])/.85)),g=S.group({x:X,y:Y0,order:22+k}),H=100*U,iw=jw-30,purple=k===1;
  g.add(free(S,[-190,-24,190,34],c=>{const q=c.createRadialGradient(0,4,20,0,4,180);q.addColorStop(0,'rgba(8,4,4,.75)');q.addColorStop(1,'rgba(8,4,4,0)');c.save();c.scale(1,.16);c.fillStyle=q;c.fillRect(-190,-190,380,380);c.restore()},{lift:0,shadow:0,tex:0}));
  // back of the glass
  g.add(free(S,[-jw/2-10,-H-54,jw/2+10,20],c=>{const s=G.rrect(-jw/2,-H-46,jw,H+60,24);cut(c,s,{color:'#2d6670',to:'#0f3541',lift:0,rough:.1,rim:1.4,a:.9,paint:q=>{q.fillStyle='rgba(190,235,240,.16)';q.fillRect(-jw/2,-H-46,26,H+60);q.fillRect(jw/2-14,-H-46,14,H+60)}});cut(c,G.rrect(-jw/2+6,-12,jw-12,24,12),{color:'#8fc3c8',to:'#3d7a86',lift:3,rough:.1,a:.85})},{lift:18}));
  // the liquid is a full 0-100 sheet, uncovered from the bottom, so its height is the number
  const lq=S.paper(G.rect(-iw/2,-H,iw,H),{color:purple?'#8d68b4':'#f0bd55',to:purple?'#553077':'#c27a22',lift:0,thick:0,rim:0,shadow:0,plies:0,rough:0,tex:.4,dir:'up',res:1,paint:c=>{const f=noise1(purple?8:3),r=rng(purple?5:9);
    for(let j=0;j<8;j++){const y=-H+j*H/8;cut(c,[[...[...Array(24)].map((_,i)=>[-iw/2-10+i*(iw+20)/23,y+12+f(i/3+j*4)*11]),[iw/2+12,20],[-iw/2-12,20]]],{color:purple?mix('#a583cb','#4a2a6b',j/7):mix('#ffd983','#c67d22',j/7),lift:4,rough:.3,rim:1.4,sh:.3})}
    if(purple){for(let i=0;i<260;i++){const x=(r()-.5)*iw,y=-H*Math.pow(r(),.8),q=1.6+r()*3.4;dot(c,x+1,y+1.4,q,'#2a1240',.6);dot(c,x,y,q,r()>.5?'#d9c1f2':'#b18ae0',.85)}}
    else for(let i=0;i<34;i++){const x=(r()-.5)*iw*.9,y=-H*r(),q=2+r()*5;c.strokeStyle='rgba(255,250,224,.8)';c.lineWidth=1.5;c.beginPath();c.arc(x,y,q,0,7);c.stroke();dot(c,x-q*.35,y-q*.35,q*.28,'#ffffff',.9)}
    const g2=c.createLinearGradient(-iw/2,0,iw/2,0);g2.addColorStop(0,'rgba(255,255,255,.25)');g2.addColorStop(.18,'rgba(255,255,255,0)');g2.addColorStop(.8,'rgba(10,6,30,0)');g2.addColorStop(1,'rgba(10,6,30,.4)');c.fillStyle=g2;c.fillRect(-iw/2,-H,iw,H)}});
  drive(lq,{wipe:t=>L(t)/100});g.add(lq);
  const top=free(S,[-iw/2-2,-16,iw/2+2,16],c=>{cut(c,G.ellipse(0,0,iw/2,12),{color:purple?'#c9aee8':'#ffe9ab',to:purple?'#9a78c4':'#f3c765',lift:3,rough:.1,rim:1.6});cut(c,G.ellipse(-10,1,iw*.36,6),{color:purple?'#dcc8f2':'#fff4cf',lift:0,rim:0,rough:.2,a:.7})},{lift:5});drive(top,{y:t=>-H*L(t)/100+1.4*sin(t*2.3+k)});top.show(lvl[k][0]+.03);g.add(top);
  if(purple){// colonies bloom in the cloudy jar
   const r=rng(21),cl=[...Array(4)].map((_,v)=>free(S,[-50,-50,50,50],c=>{const q=rng(40+v);cut(c,G.blob(0,0,40,36,{seed:v+3,amp:.2}),{color:'#6d3fa0',to:'#3e1e63',lift:0,rough:.6});cut(c,G.blob(-2,-3,29,26,{seed:v+8,amp:.22}),{color:'#9c6fd1',to:'#6d3fa0',lift:4,rough:.5});for(let i=0;i<16;i++){const a=q()*TAU,d=q()*28,X=cos(a)*d,Y=sin(a)*d,z=q()*3.1;c.save();c.translate(X,Y);c.rotate(z);cut(c,G.rrect(-9,-4,18,8,4),{color:i%3?'#e6d4fa':'#c49cf0',lift:2,rough:0,rim:.8});c.restore()}},{lift:8,tex:.4}));
   const pos=[[-106,-50],[-54,-41],[26,-41],[106,-56],[104,-248],[-106,-258],[-14,-43],[-62,-292],[50,-298],[-4,-256]];
   pos.forEach(([x,y],i)=>{const n=i<4?cl[i]:same(free(S,[-50,-50,50,50],()=>{},{lift:8}),cl[i%4]);n.o.x=0;n.set(-9,{x,y});const a=lid[1]-.12+i*.045,z=.7+r()*.3;n.set(-9,{s:z}).from(a,{s:0,rot:-90},.5,'back');n.sway({rot:5,x:4,y:5,period:2.4+i*.17,phase:i*.13});g.add(n)})}
  // scale engraved on the glass: every tick is ten points, the long line is 100
  g.add(free(S,[-jw/2-10,-H-60,jw/2+10,24],c=>{for(let i=0;i<=10;i++){const y=-i*H/10,w=i%5?30:52;line(c,[[jw/2-16-w,y+1.6],[jw/2-16,y+1.6]],{color:'#04121a',w:4,a:.5,cap:'butt'});line(c,[[jw/2-16-w,y],[jw/2-16,y]],{color:'#fffbe8',w:i%5?3.4:5,a:.95,cap:'butt'})}
    c.fillStyle='rgba(255,255,255,.62)';c.beginPath();c.roundRect(-jw/2+12,-H-30,13,H+14,7);c.fill();c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.roundRect(-jw/2+31,-H-24,6,H-30,4);c.fill();c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.roundRect(jw/2-10,-H-30,4,H+20,3);c.fill()},{lift:0,shadow:0,tex:0}));
  const n=S.counter({x:-9,y:-H*.36,size:124,suffix:'%',color:purple?'enamel':'night',lift:7});drive(n,{v:t=>Math.round(L(t))});n.from(lvl[k][0]+.1,{s:.6,a:0},.3,'back');n.to(lvl[k][0]+.84,{s:1.12},.12,'out').to(lvl[k][0]+.96,{s:1},.3,'soft');g.add(n);
  const hl=S.text('healed',{x:-9,y:-H*.36+86,size:60,color:purple?'enamel':'night',lift:4});hl.from(heal[k],{a:0,y:'+=26'},.3,'soft');g.add(hl);
  // stopper with a paper label that turns over to the culture result
  const cap=S.group({x:0,y:-H-44});cap.add(free(S,[-jw/2-20,-64,jw/2+20,34],c=>{cut(c,G.rrect(-jw/2-8,-8,jw+16,30,12),{color:'#a9d3d5',to:'#4f8a94',lift:0,rough:.1,rim:1.5});cut(c,G.rrect(-jw/2+4,-54,jw-8,54,10),{color:'#b9824a',to:'#7d5128',lift:6,rough:.5,paint:q=>{const r=rng(3+k);for(let i=0;i<110;i++)dot(q,(r()-.5)*jw,-54+r()*54,1+r()*2.6,r()>.5?'#5a3518':'#dcae74',.6)}})},{lift:14}));
  const lab=S.tag(['No growth','Growth'][k],{x:0,y:-24,size:50,color:k?'#6d3fa0':'gold',ink:k?'enamel':'night',lift:12,thick:3,r:12});lab.from(lid[k],{sy:.02,a:1,y:'-=26'},.32,'back');cap.add(lab);g.add(cap);
  g.from(go-.12+k*.12,{y:'+=820'},.58,'soft');S.sfx(go+.3+k*.12,'tap',.7).sfx(lvl[k][0]+.05,'whoosh',.5).sfx(lvl[k][0]+.8,'thud',.8).sfx(lid[k],k?'pop':'flip',.8);live(null,tOut,g)});
 // dark glassware close to the lens
 const fg=free(S,[-120,760,260,1480],defocus([-120,760,260,1480],c=>{cut(c,G.smooth([[-90,1480],[-90,1060],[-60,980],[8,930],[14,800],[74,800],[80,930],[120,990],[128,1480]]),{color:'#0a2530',to:'#04101a',lift:0,rim:2.4,rough:.2});line(c,[[92,1010],[104,1460]],{color:'#8fd0d6',w:7,a:.35})},9,.5),{x:-86,y:40,z:60,order:37,lift:0,shadow:0,tex:.2});
 const fg2=free(S,[860,700,1200,1480],defocus([860,700,1200,1480],c=>{c.save();c.translate(1130,1500);c.rotate(-.24);cut(c,G.rrect(-34,-820,68,900,30),{color:'#0b2833',to:'#04101a',lift:0,rim:2.4,rough:.2});line(c,[[-20,-780],[-20,60]],{color:'#8fd0d6',w:7,a:.3});c.restore()},9,.5),{x:44,z:60,order:37,lift:0,shadow:0,tex:.2});
 for(const q of[fg,fg2])q.from(t0+.1,{x:q===fg?'-=240':'+=260'},.6,'soft');fg.sway({x:5,period:9});fg2.sway({x:5,period:8});
 live(null,tOut,wall,bench,fg,fg2);
 S.cam.to(t0-.05,{s:1.02,y:0},.3).to(go,{s:1},.6).to(at('b3','healed'),{s:1.035,y:6},3.4,'sine')}
S.headline('b3',{sub:'Teeth fully healed at five years'});
// ================= b4: both pages on the rod. All 55 teeth on VISIT 1; VISIT 2 is blank, and its zero is a real hole =================
const HOLE=[804,1086],HRX=88,HRY=140,dive=B.b5.t0-.42;
{const t0=B.b4.t0,tIn=t0-.42,tOut=dive+.72,w=524,h=760,y0=662,XA=274,XB=804,o0=38;
 const wall=free(S,[-70,560,1150,1470],c=>{const g=c.createLinearGradient(0,560,1080,1470);g.addColorStop(0,'#24365e');g.addColorStop(1,'#0c1430');c.fillStyle=g;c.fillRect(-90,540,1300,960);for(let i=0;i<16;i++)cut(c,G.rect(-90+i*82,540,76,960),{color:mix('#2a3f6c','#16244a',(i*7%5)/5),to:'#101b3a',lift:3,rough:.4,rim:.5})},{order:o0,lift:30,res:.7});
 wall.from(tIn,{y:'-=940'},.5,'soft');wall.hide(at('b4','never')-.25);S.sfx(tIn,'whoosh',.8);
 const rod=free(S,[-70,618,1150,690],c=>{cut(c,G.rrect(-60,640,1200,21,10),{color:'brass',cyl:'y',lift:0,rough:.2});for(const X of[18,540,1062])cut(c,G.rrect(X-9,634,18,33,6),{color:'gold',cyl:'y',lift:4,rough:.1})},{order:o0+.2,lift:16});rod.from(tIn,{y:'-=940'},.5,'soft');
 const mk=(X,n,band,hole2)=>{const g=S.group({x:X,y:y0,px:0,py:HY,order:o0+(n==='1'?1:2)}),shp=hole2?G.add(sheetShape(w,h),G.ellipse(HOLE[0]-X,HOLE[1]-y0,HRX,HRY)):sheetShape(w,h);
  for(const[d,a,b,l]of[[7,'#d9c7a0','#b89f72',26],[3.5,'#efe2c4','#cdb78c',4]])g.add(S.paper(G.tf(shp,{x:d*.6,y:d}),{color:a,to:b,lift:l,thick:3,plies:0}));
  g.add(S.paper(shp,{color:'cream',lift:4,thick:3,plies:0,rough:.4,tex:.45,paint:c=>{sheetPaint(n,{band,big:false,w,h})(c);if(n==='2')for(let i=0;i<8;i++)line(c,[[-226,196+i*62],[226,196+i*62]],{color:'#8ea3c0',w:2.4,a:.55})}}));
  g.from(tIn+.03+(n==='1'?0:.1),{y:'-=940'},.56,'soft');const a0=tIn+.5+(n==='1'?0:.1);drive(g,{rot:t=>t<a0-.3?0:(n==='1'?-2.4:2.6)*Math.exp(-2.3*(t-a0+.3))*sin(6.2*(t-a0+.3))+.25*sin(t*1.3+(n==='1'?0:2))});return g};
 const pB=mk(XB,'2','#2f6cb0',true),pA=mk(XA,'1','#c98a24',false);
 // 11 x 5 single-rooted teeth
 const TH=80,tooth=(c,fill)=>{const o=G.smooth([[-15,-TH*.46],[-5,-TH*.5],[5,-TH*.5],[15,-TH*.46],[17,-TH*.3],[12.5,-TH*.1],[11,TH*.12],[7,TH*.36],[2,TH*.5],[-3,TH*.49],[-8,TH*.34],[-11.5,TH*.1],[-12.5,-TH*.1],[-17,-TH*.3]]);
   cut(c,o,{color:'#e8c98c',to:'#c4985a',lift:0,rough:.2,th:1.6});cut(c,G.smooth([[-15,-TH*.46],[-5,-TH*.5],[5,-TH*.5],[15,-TH*.46],[17,-TH*.3],[13,-TH*.11],[6,-TH*.2],[-6,-TH*.2],[-13,-TH*.11],[-17,-TH*.3]]),{color:'#fffaf0',to:'#e6dcc6',lift:2,rough:.2});
   hole(c,G.smooth([[-5,-TH*.27],[5,-TH*.27],[5.4,-TH*.05],[3.4,TH*.2],[1.2,TH*.42],[-2,TH*.42],[-4,TH*.2],[-5.4,-TH*.05]]),{color:fill||'#3a1c14',to:fill?'#c0621f':'#1c0c0a',depth:3,rough:0})};
 const TX=i=>-216.5+(i%11)*43.3,TY=i=>198+Math.floor(i/11)*85,t55=at('b4','finished')-.3,dt=.0165,base=free(S,[-22,-52,22,54],c=>tooth(c,null),{lift:7,tex:.4,res:1.5}),teeth=[];
 for(let i=0;i<55;i++){const n=i?same(free(S,[-22,-52,22,54],()=>{},{lift:7}),base):base;n.set(-9,{x:TX(i),y:TY(i)});n.from(t55+i*dt,{s:.1,y:'+=46'},.34,'back');teeth.push(n)}pA.add(teeth);
 const fill0=at('b4','one')-.12;for(let r=0;r<5;r++){const f=free(S,[-245,-52,245,54],c=>{for(let k=0;k<11;k++){c.save();c.translate(TX(k),0);cut(c,G.smooth([[-4.6,-TH*.28],[4.6,-TH*.28],[5,-TH*.05],[3.2,TH*.2],[1.2,TH*.4],[-2,TH*.4],[-3.8,TH*.2],[-5,-TH*.05]]),{color:'#ffb24d',to:'#e0701e',lift:2.4,rough:0,rim:1});c.restore()}},{lift:0,shadow:0,tex:.3,res:1.5,dir:'right'});f.set(-9,{y:TY(r*11)});f.from(fill0+r*.07,{wipe:0},.42,'io');pA.add(f);S.sfx(t55+r*11*dt,'tick',.7)}
 S.sfx(fill0,'slide',.8);
 // count on the band
 const tagN=S.counter({x:0,y:622,size:70,suffix:' teeth',color:'#22385f',lift:4});drive(tagN,{v:t=>clamp(Math.floor((t-t55)/dt)+1,0,55)});tagN.show(t55);pA.add(tagN);
 // the zero: a raised ring, then its middle is punched out
 const zx=HOLE[0]-XB,zy=HOLE[1]-y0,tz=at('b4','never')-.08,core=G.ellipse(0,0,HRX+1,HRY+1);
 const plug=S.paper(core,{color:'#f4e9d0',lift:0,thick:0,rim:.35,plies:0,x:zx,y:zy,px:0,py:0,rough:.4,tex:.45,paint:c=>{c.translate(-zx,-zy);sheetPaint('2',{big:false,w,h})(c);for(let i=0;i<8;i++)line(c,[[-226,196+i*62],[226,196+i*62]],{color:'#8ea3c0',w:2.4,a:.55})}});plug.to(tz+.2,{s:1.18,lift:40},.14,'out').to(tz+.34,{y:'+=760',x:'-=120',rot:-64,s:1.5},.7,'in');plug.hide(tz+1.04);plug.show(tz+.12);pB.add(plug);
 const whole=S.paper(sheetShape(w,h),{color:'cream',lift:0,thick:0,plies:0,shadow:0,rough:.4,tex:.45,paint:c=>{sheetPaint('2',{band:'#2f6cb0',big:false,w,h})(c);for(let i=0;i<8;i++)line(c,[[-226,196+i*62],[226,196+i*62]],{color:'#8ea3c0',w:2.4,a:.55})}});whole.hide(tz+.16);pB.add(whole);
 const ring=S.paper(G.add(G.ellipse(0,0,HRX+76,HRY+74),G.ellipse(0,0,HRX,HRY)),{color:'#2b4d80',to:'#152a50',lift:16,thick:7,rough:.4,x:zx,y:zy});ring.from(tz-.1,{s:1.9,a:0,rot:-14},.26,'in');pB.add(ring);S.sfx(tz+.14,'thud',1).sfx(tz+.36,'pop',.8);
 // rings in front
 const rf=[];for(const X of[XA,XB])for(const d of[-HX,HX]){const q=ringFront(X+d,674,{order:o0+3});q.from(tIn+(X===XB?.12:.03),{y:'-=940'},.54,'soft');rf.push(q)}
 // dive through the hole
 pB.to(dive,{s:1},.01);const hx=zx,hy=zy;const DV=t=>E.in(clamp((t-dive)/.68));
 {const g=pB.get.bind(pB);pB.get=(p,t)=>{const u=DV(t);if(p==='s')return lerp(1,8.2,u);if(p==='x')return g('x',t)+lerp(0,540-HOLE[0],u)-hx*(lerp(1,8.2,u)-1);if(p==='y')return g('y',t)+lerp(0,1000-HOLE[1],u)-(hy-HY)*(lerp(1,8.2,u)-1);if(p==='rot')return g('rot',t)*(1-clamp((t-dive+.3)/.3));return g(p,t)}}
 pA.to(dive+.02,{x:'-=900',rot:-7},.5,'in');for(const q of[rod,...rf])q.to(dive+.02,{y:'-=300'},.36,'in');S.sfx(dive,'whoosh',1);
 live(null,tOut,rod,pA,pB,rf);
 S.cam.to(tIn,{s:1,x:0,y:0},.4)}
S.headline('b4',{gold:['two']});
// ================= b5: extreme close-up. Inside the canal: the dressing fills the main space, bacteria live on in the side tunnels =================
{const t0=B.b5.t0,tIn=at('b4','never')-.27,tOut=B.b6.t0+.5,g=S.group({px:540,py:1000,order:0}),nz=noise1(17),R0=[-100,540,1180,1490];
 const xL=y=>318+30*sin(y/165+.6)+nz(y/46)*9,xR=y=>752+32*sin(y/185+2.4)+nz(y/42+40)*9,ys=[...Array(48)].map((_,i)=>520+i*21),band=(d)=>[[...ys.map(y=>[xL(y)-d,y]),...ys.slice().reverse().map(y=>[xR(y)+d,y])]];
 // side tunnels: [side, y at the canal, width, bend, y drift outward]
 const TU=[[-1,700,36,16,-34],[-1,802,44,-20,14],[-1,912,34,18,-10],[-1,1016,48,22,30],[-1,1128,36,-16,18],[-1,1236,44,18,44],[1,712,40,-18,-30],[1,820,34,16,-8],[1,972,86,-34,150],[1,1138,34,14,62],[1,1246,46,-18,60]];
 const run=([d,y,w,b,dr])=>{const x0=d<0?xL(y)+16:xR(y)-16,x1=d<0?-130:1210;return[...Array(9)].map((_,i)=>{const u=i/8;return[lerp(x0,x1,u),y+dr*u*u+b*sin(u*4.6)]})},paths=TU.map(run);
 const wall=free(S,R0,c=>{const g0=c.createLinearGradient(0,540,300,1490);g0.addColorStop(0,'#d7a662');g0.addColorStop(.5,'#b67f42');g0.addColorStop(1,'#7c4c22');c.fillStyle=g0;c.fillRect(-120,520,1330,1000);
   const f=noise1(4),A=[],Bk=[];for(let i=0;i<150;i++){const y=540+i*6.4;for(const d of[-1,1]){const x0=d<0?-110:1190,p=[...Array(16)].map((_,k)=>{const u=k/15,x=lerp(d<0?xL(y):xR(y),x0,u);return[x,y+f(i*.13+u*2.2+(d>0?30:0))*17+u*u*(d>0?46:10)]});(i%2?A:Bk).push(p)}}M.lines(c,A,{color:'#5f3614',w:2,a:.42});M.lines(c,Bk,{color:'#ffe6b4',w:1.8,a:.42});
   for(const[d,a,b,dp]of[[128,'#e0b673','#b8823f',15],[74,'#ecca8d','#cb9650',13],[34,'#f8e3b6','#dcb473',12]]){hole(c,band(d),{color:a,to:b,depth:dp,rough:1.3,lip:'rgba(255,246,220,.8)'});c.save();T.trace(c,band(d-2));c.clip();M.lines(c,A,{color:'#6b4018',w:1.7,a:.30});M.lines(c,Bk,{color:'#fff3d2',w:1.6,a:.42});c.restore()}
   // tunnels with their bright collars
   TU.forEach((q,i)=>{const p=paths[i],w=q[2];cut(c,G.strip(p,[w+30,w+18]),{color:'#fff0cd',to:'#dcb67a',lift:7,rough:.7,rim:1.5});cut(c,G.strip(p,[w+15,w+9]),{color:'#efd29a',to:'#c4925a',lift:4,rough:.5,rim:1.2})});
   hole(c,band(0),{color:'#3a1826',to:'#160811',depth:30,rough:1});
   TU.forEach((q,i)=>{const p=paths[i],w=q[2],s=q[0]<0?1:-1;hole(c,G.strip([[p[0][0]+s*26,p[0][1]],...p],[w,w*.74]),{color:'#3b1a2c',to:'#1b0a16',depth:9,rough:.5})});
   // damp floor of the canal: shed debris and slime
   const r=rng(31);for(let i=0;i<420;i++){const y=560+r()*900,x=lerp(xL(y)+14,xR(y)-14,r()),q=2+r()*6;c.fillStyle=r()>.6?'rgba(150,96,150,.30)':'rgba(92,46,72,.55)';c.beginPath();c.ellipse(x,y,q*1.5,q*.8,r()*3,0,7);c.fill()}},{lift:0,shadow:0,res:1,tex:.5});
 // biofilm clinging to both walls
 const film=free(S,R0,c=>{for(const d of[-1,1])for(const[k,col,to,l]of[[0,'#5a3a7e','#3a2358',9],[1,'#7a55a6','#523378',7],[2,'#9d78c8','#6d4a9a',5]]){const f=noise1(50+k+d),p=ys.map((y,i)=>{const x=d<0?xL(y):xR(y),W=(46-k*14)*(1+.42*f(i/2.6));return[x-d*W,y]}),e=ys.slice().reverse().map(y=>[(d<0?xL(y):xR(y))+d*3,y]);cut(c,[[...G.smooth(p,false)[0],...e]],{color:col,to,lift:l,rough:1,rim:1.4,sh:.5})}
   const r=rng(77);for(let i=0;i<120;i++){const y=560+r()*880,d=r()>.5?1:-1,x=(d<0?xL(y):xR(y))-d*(5+r()*24),a=r()*3;c.save();c.translate(x,y);c.rotate(a);cut(c,G.rrect(-9,-3.6,18,7.2,3.6),{color:r()>.4?'#cdb0ee':'#a27fd8',lift:2,rough:0,rim:.7});c.restore()}},{lift:6,res:.9,tex:.45});
 g.add(wall,film);
 // the bacteria: a few baked bodies used many times
 const f0=at('b5','calcium')-.16,f1=at('b5','between')+.1,front=t=>lerp(560,1470,E.sine(clamp((t-f0)/(f1-f0))));
 const rr=rng(6);for(let i=0;i<15;i++){const y=664+(i%5)*146+rr()*50,x=lerp(xL(y)+96,xR(y)-96,((i*2)%3)/2*.9+rr()*.1),n=mkBug(i%4),s0=.62+rr()*.42;n.set(-9,{x,y,rot:rr()*360});n.sway({x:9,y:8,rot:8,period:2.3+rr()*1.6,phase:rr()});const seen=tt=>clamp((front(tt)-y+6)/60);drive(n,{s:t=>s0*(1-E.in(seen(t)))});g.add(n)}
 // calcium hydroxide: a creamy column that never touches the walls or the tunnels
 const inL=y=>xL(y)+50+10*sin(y/60),inR=y=>xR(y)-50-10*sin(y/70+1),col=[[...ys.map(y=>[inL(y),y]),...ys.slice().reverse().map(y=>[inR(y),y])]],lx=536,ly=812;
 const paste=S.paper(col,{color:'#fdf9ee',to:'#ddd2bc',lift:20,thick:5,rim:1.4,plies:0,rough:1.2,tex:.35,res:1,dir:'down',paint:c=>{
   for(let k=0;k<15;k++){const y=600+k*62,p=[],q=[];for(let i=0;i<=20;i++){const u=i/20,x=lerp(280,800,u);p.push([x,y+66*sin(u*Math.PI)+10*sin(u*9+k)])}cut(c,[[...p,[840,1560],[240,1560]]],{color:mix('#fffdf6','#e8dfca',(k%3)/2.4),to:'#d8ccb2',lift:6,rough:.8,rim:1.5,sh:.32})}
   const r=rng(9);for(let i=0;i<64;i++){const y=600+r()*860,x=lerp(inL(y)+16,inR(y)-16,r());if(Math.abs(y-ly)<74&&Math.abs(x-lx)<190)continue;const q=5+r()*9,a=r()*2;cut(c,[[...Array(6)].map((_,j)=>[x+cos(a+j*1.047)*q,y+sin(a+j*1.047)*q*.86])],{color:'#ffffff',to:'#d9e2ea',lift:3.4,rough:0,rim:1})}
   num(c,'Ca(OH)',lx-17,ly+30,82,{color:'#2b4d80',to:'#14284c',lift:6,th:4,w:800});num(c,'2',lx+142,ly+48,52,{color:'#2b4d80',to:'#14284c',lift:5,th:3,w:800})}});
 drive(paste,{wipe:t=>clamp((front(t)-G.bbox(col).y)/G.bbox(col).h)});paste.show(f0);g.add(paste);
 const tongue=free(S,[-190,-70,190,70],c=>{cut(c,G.smooth([[-172,-60],[172,-60],[168,-6],[120,30],[62,22],[14,56],[-38,40],[-86,48],[-140,20],[-170,-8]]),{color:'#fffdf6',to:'#d8ccb2',lift:0,rough:.8,rim:1.6,th:4});cut(c,G.smooth([[-150,-60],[150,-60],[140,-26],[80,-4],[10,20],[-60,8],[-130,-16]]),{color:'#ffffff',to:'#ece3d0',lift:5,rough:.6})},{lift:18});
 drive(tongue,{x:t=>{const y=front(t);return(inL(y)+inR(y))/2},y:t=>front(t)-2,sx:t=>{const y=front(t);return(inR(y)-inL(y))/338}});tongue.show(f0);tongue.hide(f1+.02);g.add(tongue);S.sfx(f0,'slide',.9).sfx(f0+.5,'drop',.5);
 // survivors in the tunnels
 const w1=at('b5','reliably')-.1,w2=at('b5','clear')-.08,w3=at('b5','bacteria')-.08,surv=[];
 TU.forEach((q,i)=>{const p=G.smooth(paths[i],false)[0],big=q[2]>70,us=big?[.17,.36,.58,.80]:[.20+.07*(i%3),.62+.05*(i%2)];us.forEach((u,j)=>{const k=Math.round(u*(p.length-1)),v=p[k],w=p[Math.min(p.length-1,k+3)],an=Math.atan2(w[1]-v[1],w[0]-v[0])*57.3,n=mkBug((i+j)%4),s0=q[2]/(big?88:72);
   n.set(-9,{x:v[0],y:v[1],rot:an,s:s0});const a=w1+(i%4)*.07+j*.05;n.to(a,{s:s0*1.2},.16,'out').to(a+.16,{s:s0},.4,'soft');n.sway({x:big?9:6,y:2.5,rot:6,period:1.15+.13*((i*3+j)%7),phase:(i*.37+j*.2)%1});
   if(j===0&&i%2===0||big&&j<2){const m=p[Math.round((big&&j?.135:.012)*(p.length-1))];n.to(w2+(i%3)*.06,{x:m[0]+(q[0]<0?20:-20),y:m[1]},.5,'io')}surv.push(n);g.add(n)})});
 // two of them come back out on to the dressing
 [[-1,3,.86],[1,8,1.12],[1,10,.8]].forEach(([d,i,s0],j)=>{const m=paths[i][0],n=mkBug(j*2%4);n.set(-9,{x:m[0]-d*66,y:m[1]-14+j*10,rot:-30+j*50});n.from(w3+j*.07,{x:'+='+d*70,s:.2},.4,'back');n.sway({x:5,y:4,rot:9,period:1.3+j*.2});n.set(-9,{s:s0});g.add(n)});
 S.sfx(w1,'tick',.9).sfx(w2,'pop',.7).sfx(w3,'pop',.9);
 // light finds them
 for(const[x,y,r,k]of[[900,1010,300,0],[150,1010,230,1],[160,770,200,2],[930,770,190,3],[930,1240,210,4],[150,1220,200,5]]){const q=pulse(x,y,r,'#b98bff',{a:.62,k:4.4,ph:k,amp:.3});q.set(-9,{a:0}).to(w1+k*.04,{a:1},.3);g.add(q)}
 g.add(shade(540,1000,330,820,.72));
 const edge=free(S,[-160,540,1240,1500],defocus([-160,540,1240,1500],c=>{cut(c,G.smooth([[-170,1200],[-60,1230],[40,1330],[150,1420],[180,1520],[-170,1520]]),{color:'#5a3417',to:'#241208',lift:0,rim:3,rough:1});cut(c,G.smooth([[1250,560],[900,560],[960,640],[1050,690],[1090,800],[1250,860]]),{color:'#4c2b13',to:'#1f0f07',lift:0,rim:3,rough:1})},11,.4),{lift:0,shadow:0,tex:.2,res:.6});edge.set(-9,{z:0});edge.sway({x:6,y:4,period:8});g.add(edge);
 drive(g,{s:t=>lerp(.86,1,E.out(clamp((t-dive)/.95)))});
 const dim=S.dyn((c,t)=>{const k=1-sstep(t,dive,dive+.6),q=c.createRadialGradient(HOLE[0],HOLE[1],70,HOLE[0],HOLE[1],210);q.addColorStop(0,`rgba(8,8,26,${.36*k})`);q.addColorStop(1,`rgba(8,10,30,${.97*k})`);c.fillStyle=q;c.fillRect(-90,560,1260,900)},{order:1});live(tIn,dive+.7,dim);live(tIn,tOut,g);
 S.cam.to(dive+.1,{s:1.02},.6).to(at('b5','didn')-.1,{s:1.16,x:62,y:20},1.5,'io')}
S.headline('b5',{sub:'8 studies, 257 cases'});
// ================= b6: a weathervane in a storm. Lightning lights two equal flames; the two arrows point to opposite ones =================
{const t0=B.b6.t0,tIn=t0-.42,tOut=B.b7.t0+.42,o0=14;
 const box=[-110,540,1190,1490];
 const cloud=(c,x,y,w,h,seed,[a,b],{n=4,l=18,warm='#ffb27a',wa=.6,curl=1}={})=>{const f=heap(w,h,seed),s=Math.min(w,h)*.085;for(let k=0;k<n;k++){const p=f(k,s).map(([u,v])=>[x+u-k*3,y+v-k*5]);cut(c,[p],{color:mix(a,b,k/(n-.6)),to:mix(a,b,Math.max(0,k/(n-.6)-.34)),lift:k?8:l,rough:.4,rim:1.5,th:k?1.5:3});if(!k)line(c,[...p,p[0]],{color:warm,w:2.8,a:wa})}
  if(curl){const R=Math.min(w,h)*.3,d=x<540?1:-1,p=[...Array(46)].map((_,i)=>{const t=i/45,q=t*TAU*1.55;return[x-8+d*cos(q)*R*(1-t*.8),y-16+sin(q)*R*.86*(1-t*.8)]});line(c,p.map(([u,v])=>[u+2,v+3]),{color:dk(a,.45),w:7,a:.55});line(c,p,{color:lt(b,.24),w:4.6,a:.9})}};
 const sky=free(S,box,c=>{const g=c.createLinearGradient(0,600,0,1400);g.addColorStop(0,'#252a5c');g.addColorStop(.42,'#6b4684');g.addColorStop(.72,'#e07a4c');g.addColorStop(1,'#ffc873');c.fillStyle=g;c.fillRect(-130,520,1340,1000);
   for(let i=0;i<6;i++)cut(c,G.add(G.rect(-140,500,1360,1060),G.ellipse(540,1150,190+i*104,150+i*78,80)),{color:mix('#ffb45f','#2c2a62',i/5),to:mix('#d8644a','#1b1a4a',i/5),lift:10,rough:.9,rim:1.3});
   for(const[x,y,w,h,sd]of[[250,1236,150,58,31],[470,1262,170,60,32],[700,1250,180,64,33],[900,1240,150,60,34]])cloud(c,x,y,w,h,sd,['#8d4a78','#d98a72'],{n:3,l:9,warm:'#ffe0a0',wa:.8,curl:0})},{order:o0,lift:0,shadow:0,res:.85});
 // storm heaps from both sides
 const DK=['#262257','#7467b4'],D2=['#1d1b4a','#574c98'];
 const LST=[[-34,1010,170,150,3,D2],[22,1330,190,130,4,D2],[-20,720,200,130,5,DK],[-70,880,190,130,9,DK],[-52,1180,190,150,11,DK]],RST=[[1112,1000,170,150,13,D2],[1060,1330,200,130,14,D2],[1096,724,200,132,15,DK],[1152,884,200,130,16,DK],[1138,1182,190,150,17,DK]];
 const cl=[LST,RST].map((q,i)=>free(S,i?[820,540,1500,1490]:[-420,540,260,1490],c=>q.forEach(([x,y,w,h,s,k])=>cloud(c,x,y,w,h,s,k)),{order:o0+1+i*.1,lift:30,res:.85}));
 // a full dark sheet of heaps rides with each side, so the change is a clean cover
 const cv=[-1,1].map(d=>free(S,d<0?[-760,540,70,1490]:[1010,540,1840,1490],c=>{c.fillStyle='#221f52';c.fillRect(d<0?-780:1040,520,820,1000);for(let j=0;j<5;j++)for(let i=0;i<4;i++)cloud(c,(d<0?-1:1)*(60+i*200+(j%2)*90)+(d<0?0:1080),620+j*190,150,104,j*4+i+(d<0?40:70),(i+j)%2?DK:D2,{n:3,l:12,curl:(i+j)%3===0})},{order:o0+(d<0?1.05:1.15),lift:0,shadow:0,res:.6}));
 [cl[0],cv[0]].forEach((q,i)=>q.set(-9,{x:-640}).to(tIn,{x:560},.42,'in').to(tIn+.46,{x:i?-330:0},i?.56:.62,'soft'));[cl[1],cv[1]].forEach((q,i)=>q.set(-9,{x:640}).to(tIn,{x:-560},.42,'in').to(tIn+.46,{x:i?330:0},i?.56:.62,'soft'));
 S.sfx(tIn,'whoosh',1).sfx(tIn+.4,'thud',.5);
 cl[0].sway({x:9,y:5,period:9});cl[1].sway({x:9,y:6,period:8,phase:.4});
 // storm hanging under the header, open in the middle for the finial
 const topC=free(S,box,c=>{for(const[x,y,w,h,s,k]of[[300,610,150,74,21,D2],[790,612,160,76,22,D2],[150,622,170,86,23,DK],[940,620,180,88,24,DK]])cloud(c,x,y,w,h,s,k,{n:3,l:16})},{order:o0+2,lift:24,res:.85});topC.from(tIn+.44,{y:'-=220'},.5,'soft');topC.sway({x:14,period:11});
 // roof ridge
 const f0=x=>1318-54*Math.exp(-Math.pow((x-540)/300,2)),roof=free(S,[-110,1220,1190,1500],c=>{for(let j=5;j>=0;j--){for(let i=-2;i<22;i++){const x=i*62+(j%2?31:0)-20,y=f0(x+30)+j*36-6;cut(c,[[[x,y-12],[x+58,y-12],[x+58,y+24],...[...Array(9)].map((_,k)=>[x+58-k*7.25,y+24+17*sin(k/8*Math.PI)]),[x,y+24]]],{color:mix('#5b579c','#2a2a60',(j*.18+((i*7+j*3)%5)*.07)),to:'#1d1f4a',lift:6,rough:.5,rim:1.3})}}
   const top=[...Array(60)].map((_,i)=>[-130+i*23,f0(-130+i*23)-16]);wire(c,top,20,['#ffe9b0','#d9a857','#a8701c','#6b440f','#3a2408']);for(let i=0;i<14;i++){const x=-60+i*92;if(Math.abs(x-540)<60)continue;cut(c,G.ellipse(x,f0(x)-28,11,13),{color:'gold',lift:3,rough:.1})}},{order:o0+8,lift:26});
 roof.from(tIn+.44,{y:'+=260'},.5,'soft');
 // the vane: post, molar finial, two arrows
 const wk=at('b6','weak')-.1,sp=at('b6','two')-.12,op=at('b6','opposite')-.06,V=S.group({x:540,y:1296,order:o0+6}),mol='M-74 -34 C-86 -62 -66 -86 -40 -80 C-26 -77 -12 -66 0 -66 C12 -66 26 -77 40 -80 C66 -86 86 -62 74 -34 C68 -12 66 6 62 26 C57 54 48 82 38 82 C26 82 27 46 18 26 C12 14 -12 14 -18 26 C-27 46 -26 82 -38 82 C-48 82 -57 54 -62 26 C-66 6 -68 -12 -74 -34 Z';
 const Y1=-446,Y2=-276;
 V.add(free(S,[-60,-560,60,30],c=>{cut(c,[[[-8,-484],[8,-484],[12,20],[-12,20]]],{color:'brass',cyl:'x',lift:0,rough:.2,th:4});for(const[y,w]of[[-486,17],[-362,20],[-190,22],[-22,30]]){cut(c,G.ellipse(0,y,w,w*.92),{color:'gold',cyl:'x',lift:5,rough:.1});cut(c,G.rrect(-w*.8,y+w*.72,w*1.6,8,4),{color:'brass',cyl:'x',lift:3,rough:.1})}},{lift:14}),
  free(S,[-110,-110,110,110],c=>{const s=G.tf(G.svg(mol),{s:1.02});cut(c,s,{color:'gold',lift:0,rough:.4,th:6,angle:.7});cut(c,G.tf(G.svg(mol),{s:.78,y:-2}),{color:'#f7d57e',to:'#c98a2a',lift:4,rough:.3,rim:1.6});M.lines(c,[G.smooth([[-47,-51],[-22,-42],[0,-47],[22,-42],[47,-51]],false)[0]],{color:'#8a5710',w:4,a:.6});glint(c,-90,-100,180,200,{a:.55})},{y:-556,lift:18}));
 // arrow drawn pointing left, head at x -342
 const arrowArt=c=>{for(const s of[-1,1]){const sp2=[...Array(30)].map((_,i)=>{const a=i/29*4.6,r=34-i*.98;return[-128+cos(a+1.57)*r*1.1,s*(26-r*.35)+s*(18-18*cos(a))*.9]});wire(c,sp2,6);wire(c,sp2.map(([x,y])=>[-x*.62+48,y]),6)}
   cut(c,G.rrect(-262,-11,520,22,7),{color:'brass',cyl:'y',lift:5,rough:.2,th:3});cut(c,[[[-342,0],[-218,-68],[-240,-15],[-240,15],[-218,68]]],{color:'gold',lift:7,rough:.4,th:5});cut(c,[[[-316,0],[-244,-40],[-256,0],[-244,40]]],{color:'#fff0b8',to:'#e0a53a',lift:3,rough:.2});
   cut(c,[[[196,-13],[236,-62],[342,-62],[308,0],[342,62],[236,62],[196,13]]],{color:'gold',lift:7,rough:.4,th:5});for(let i=0;i<4;i++)for(const s of[-1,1])line(c,[[222+i*22,s*8],[252+i*22,s*51]],{color:'#8a5710',w:4.4,a:.6});glint(c,-340,-66,684,132,{a:.45})};
 const spin=(t,end,w)=>{ // degrees about the post: idles in the wind, whips round on "two", locks on "opposite"
   if(t<sp)return end-180+16*sin(t*1.7+w);const u=clamp((t-sp)/(op+.32-sp));return lerp(end-180-540,end,E.out(u))+22*Math.exp(-3.2*Math.max(0,t-op-.2))*sin(11*Math.max(0,t-op-.2))};
 const lock=t=>E.soft(clamp((t-op)/.7)),droop=t=>{const u=Math.max(0,t-wk);return u?1-Math.exp(-3*u)*cos(9*u):0};
 [[Y1,1,0,'2017'],[Y2,-1,1,'2026']].forEach(([y,dir,k,yr])=>{const a=S.group({y}),ax=S.group({s:.82}),th=t=>spin(t,0,k*2);ax.add(free(S,[-356,-80,356,80],arrowArt,{lift:14}));drive(ax,{sx:t=>dir*cos(th(t)*Math.PI/180)});a.add(ax);
   // a sign plate that hangs from one screw once the evidence is called weak
   const pv=k?-96:96,pl=S.group({x:pv,px:pv,py:0});pl.set(-9,{x:0});pl.add(free(S,[-120,-50,120,54],c=>{cut(c,G.rrect(-112,-43,224,86,16),{color:'#2a4080',to:'#16224c',lift:0,rough:.4,th:5,rim:1.4});for(const v of[-33,33])line(c,[[-98,v],[98,v]],{color:'#e9b95a',w:2.6});for(const x of[-96,96])cut(c,G.ellipse(x,0,7),{color:'gold',lift:2,rough:0});num(c,yr,0,24,68,{color:'#fff3d6',to:'#e8d3a2',lift:4,th:2.6})},{lift:14}));a.add(pl);pl.from(sp-.35+k*.1,{s:.2,a:0},.4,'back');
   drive(pl,{rot:t=>(k?1:-1)*8*droop(t)});
   drive(a,{rot:t=>-dir*(5.5*lock(t)+2*droop(t)+1.2*sin(t*5+k*2)*droop(t))+1.1*sin(t*1.5+k)});V.add(a)});
 drive(V,{rot:t=>1*sin(t*1.25)+(t>wk?1.6*(1-Math.exp(-2.6*(t-wk))*cos(7*(t-wk))):0)});V.from(tIn+.46,{y:'+=700'},.6,'back');
 // lightning strikes both tags at once and lights two equal flames
 const FX=[160,915],FY=1186,st=op+.1;
 const bolt=(p,w)=>{const L=[],R=[];p.forEach(([x,y],i)=>{const q=w*(1-i/(p.length-1))*.5+1;L.push([x-q,y]);R.unshift([x+q,y])});return[[...L,...R]]};
 [[[236,660],[262,742],[196,790],[238,868],[168,924],[196,990],[158,1100]],[[846,664],[812,748],[884,800],[842,876],[916,930],[886,996],[917,1100]]].forEach((p,k)=>{const q=free(S,k?[770,640,960,1130]:[120,640,310,1130],c=>{c.save();c.shadowColor='rgba(255,226,140,1)';c.shadowBlur=26;c.fillStyle='#ffe9a8';T.trace(c,bolt(p,30));c.fill();c.fill();c.restore();cut(c,bolt(p,30),{color:'#fffbe2',to:'#ffcf52',lift:0,rough:.2,rim:2,th:3});line(c,[p[2],[p[2][0]+(k?46:-46),p[2][1]+42],[p[2][0]+(k?30:-30),p[2][1]+86]],{color:'#ffe9a8',w:6})},{order:o0+5,lift:0,shadow:0});live(st-.04,st+.34,q);drive(q,{a:t=>{const u=t-st;return u<.05?1:u<.09?.35:u<.18?1:Math.max(0,1-(u-.18)/.16)}})});
 const fl=drive(S.dyn(c=>{c.fillStyle='#fff4cf';c.fillRect(-100,560,1280,860)},{order:o0+4.9}),{a:t=>{const u=t-st;return u<0?0:.62*Math.exp(-9*u)}});live(st,st+.6,fl);
 const flameArt=[['M0 0 C-46 -4 -62 -44 -44 -82 C-36 -66 -28 -62 -22 -66 C-34 -104 -10 -132 6 -160 C10 -130 40 -112 44 -72 C48 -80 48 -90 46 -98 C66 -66 58 -6 0 0 Z']];
 FX.forEach((x,k)=>{const g=S.group({x,y:FY,order:o0+8.5}),mk=(s,a,b,l)=>S.paper(G.tf(G.svg(flameArt[0][0]),{s}),{color:a,to:b,lift:l,thick:2.6,plies:s>1?3:0,step:7,rough:.4,px:0,py:0});
   const A=mk(1.28,'#e8512a','#9c2218',16),Q=mk(.94,'#ff8f2e','#e0611c',6),Z=mk(.58,'#ffdf78','#f7a52c',5);A.sway({rot:3,period:.9,phase:k*.3});Q.sway({rot:4.6,x:2,period:.7,phase:.2+k*.3});Z.sway({rot:6.4,x:2,period:.52,phase:.5+k*.2});g.add(A,Q,Z);g.from(st+.1,{s:0},.46,'back');g.show(st);g.hide(tOut);
   live(st+.1,tOut,pulse(x,FY-70,250,'#ff8a3a',{a:.62,k:7,ph:k*2,amp:.14,order:o0+5.2}))});
 // two screws drop out
 for(const[x,y,d]of[[444,1296+Y1+12,-1],[636,1296+Y2+12,1]]){const q=S.group({x,y,order:o0+8.7});q.add(free(S,[-24,-24,24,24],c=>{cut(c,[[...Array(6)].map((_,j)=>[cos(j*1.047)*19,sin(j*1.047)*19])],{color:'gold',lift:0,rough:0,th:4});line(c,[[-10,4],[10,-4]],{color:'#7a4d10',w:4.4})},{lift:12}));q.show(wk);q.to(wk,{x:x+d*34,rot:d*420},1.1,'out').to(wk,{y:y-60},.24,'out').to(wk+.24,{y:'+=560'},.86,'in');q.hide(wk+1.1)}
 [['1 visit',FX[0]+6,0],['2+ visits',FX[1]-8,1]].forEach(([s,x,k])=>{const q=S.tag(s,{x,y:1214,size:54,color:k?BL2:AU1,ink:k?'enamel':'night',order:o0+9,lift:20,thick:5});q.from(sp+.1+k*.16,{y:'+=160',a:0},.42,'back');q.sway({y:3,period:3.4,phase:k*.5});q.hide(tOut);S.sfx(sp+.2+k*.16,'pop',.5)});
 S.sfx(sp,'whoosh',.9).sfx(st,'thud',1).sfx(st+.02,'tear',.6).sfx(wk,'snip',.8).sfx(wk+.1,'drop',.6);
 // driven rain and wind
 const rn=rng(5),drops=[...Array(70)].map(()=>[rn()*1400-160,rn()*900,rn()*.7+.6,rn()]);
 const rain=S.dyn((c,t)=>{c.lineCap='round';for(const[x,y,v,p]of drops){const u=((t*v*1.25+p)%1),X=x-u*230,Y=560+((y+u*950)%950);c.globalAlpha=.12+.15*v;c.strokeStyle='#dfe6ff';c.lineWidth=1.6+v;c.beginPath();c.moveTo(X,Y);c.lineTo(X-13,Y+54);c.stroke()}},{order:o0+10});
 const sun=pulse(540,1120,470,'#ffb060',{a:.6,k:1.6,order:o0+.5}),vg=shade(540,1000,400,900,.5,{order:o0+11});
 live(tIn+.42,tOut,rain,sun,sky,vg);live(null,tOut,cl,topC,roof,V);live(tIn,tIn+1.2,cv);
 S.cam.to(tIn+.1,{s:1,x:0,y:0},.4).to(op,{s:1.04,y:6},2.4,'sine')}
// ================= b7: the European flag is a rubber dam. Twelve folded stars round an isolated molar, sealed in one visit =================
{const t0=B.b7.t0,tIn=t0-.4,split=B.b8.t0-.34,tOut=split+.62,cx=540,cy=984,R=297,Q=.93,o0=31;
 const damArt=c=>{const g=c.createRadialGradient(cx,cy,120,cx,cy,820);g.addColorStop(0,'#3f6fe0');g.addColorStop(.4,'#2449ae');g.addColorStop(1,'#0d1d5c');c.fillStyle=g;c.fillRect(-90,520,1260,1000);
   const r=rng(14),n=54;for(let i=0;i<n;i++){const a=(i+r()*.6)/n*TAU,w=.018+r()*.045,r0=236+r()*70,r1=980,lt0=i%2===0,p=[[cx+cos(a)*r0*1.12,cy+sin(a)*r0],[cx+cos(a+w)*r1,cy+sin(a+w)*r1],[cx+cos(a-w*.7)*r1,cy+sin(a-w*.7)*r1]];cut(c,[p],{color:lt0?'#4f7fec':'#1a3790',to:lt0?'#1c3c9c':'#0c1a52',lift:lt0?7:3,rough:.5,rim:lt0?1.2:.4,sh:.34})}
   for(const[k,al]of[[1,.5],[1.09,.34],[1.2,.22]])line(c,ell(cx,cy,262*Q*k,214*Q*k,0,360,80),{color:'#9dbcff',w:2.2,a:al});
   for(let i=0;i<520;i++){const a=r()*TAU,d=260+r()*620;dot(c,cx+cos(a)*d,cy+sin(a)*d,1+r()*1.4,'#0a1650',.4)}
   // rolled lip where the dam hugs the tooth
   cut(c,G.add(G.ellipse(cx-2,cy,268*Q,216*Q,90),G.ellipse(cx-2,cy,238*Q,186*Q,90)),{color:'#5b8bf2',to:'#1a378f',lift:9,rough:.4,rim:1.6,th:3});cut(c,G.add(G.ellipse(cx-2,cy,252*Q,200*Q,90),G.ellipse(cx-2,cy,236*Q,184*Q,90)),{color:'#2b53bd',to:'#122a78',lift:3,rough:.4,rim:1})};
 const halves=[-1,1].map(d=>{const h=S.group({order:o0+(d<0?.1:0)});h.add(free(S,d<0?[-80,540,cx+1,1500]:[cx-1,540,1160,1500],c=>{c.save();c.beginPath();c.rect(d<0?-100:cx-1.5,520,d<0?cx+101.5:700,1000);c.clip();damArt(c);c.restore()},{lift:34,res:1,tex:.5}));return h});
 // frame with its pegs, close to the lens
 [-1,1].forEach((d,k)=>{halves[k].add(free(S,d<0?[-60,540,120,1500]:[960,540,1140,1500],c=>{const X=d<0?26:1054,p=[...Array(20)].map((_,i)=>[X+d*-18*sin(i/19*Math.PI),540+i*50]);wire(c,p,30,['#f4f8ff','#c2cfe2','#8597b5','#4c5c7c','#222d49']);for(let i=0;i<5;i++){const y=700+i*150,x=X+d*-18*sin((y-540)/950*Math.PI);cut(c,G.ellipse(x-d*24,y,15,12),{color:'#dfe8f6',to:'#7c8dad',lift:7,rough:.1,th:3});cut(c,G.blob(x-d*30,y,26,17,{seed:i+3,amp:.1}),{color:'#3a64cc',to:'#17317f',lift:5,rough:.4,rim:1.2});cut(c,G.ellipse(x-d*22,y,9,7),{color:'#f4f8ff',to:'#9aabc8',lift:3,rough:0})}},{lift:22}))});
 // folded gold stars
 const starArt=c=>{const s=G.star(0,0,20,50,5)[0];cut(c,[s],{color:'gold',lift:0,rough:0,th:4.5});for(let i=0;i<10;i++){const a=s[i],b=s[(i+1)%10],lx=(a[0]+b[0])*-.5,ly=(a[1]+b[1])*-.5,k=clamp((lx*.55+ly*.83)/34*.5+.5);c.fillStyle=mix('#a8650f','#fff0b0',Math.pow(k,.9));c.beginPath();c.moveTo(0,0);c.lineTo(...a);c.lineTo(...b);c.closePath();c.fill()}for(let i=0;i<10;i++)line(c,[[0,0],s[i]],{color:i%2?'#fff6cf':'#8a5210',w:1.6,a:.75});c.save();T.trace(c,[s]);c.clip();foil(c,-50,-50,100,100,{a:.4});c.restore()};
 const S0=free(S,[-58,-58,58,60],starArt,{lift:15,res:1.5,tex:.35}),ts=at('b7','2023')-.1,tl=at('b7','guideline')+.12,ok=at('b7','properly')-.08;
 for(let i=0;i<12;i++){const n=i?same(free(S,[-58,-58,58,60],()=>{},{lift:15}),S0):S0,a=(i*30-90)*Math.PI/180;n.set(-9,{x:cx+cos(a)*R*1.04,y:cy+sin(a)*R,s:.9});const q=ts+(tl-ts)*i/11;n.from(q,{s:2.1,a:0,rot:-70},.3,'in').to(q+.3,{s:.8},.06).to(q+.36,{s:.9},.3,'soft');n.to(ok+.16+i*.045,{s:1.1},.12,'out').to(ok+.28+i*.045,{s:.9},.34,'soft');halves[i>0&&i<6?1:0].add(n);if(i%2===0)S.sfx(q+.28,'tick',.75)}
 // the isolated tooth
 const tg=S.group({x:cx,y:cy,px:0,py:0,order:o0+1}),sc=.565*Q,oc=K.occlusal(S,{x:0,y:0,s:sc});tg.add(oc);
 const O=[[-184,-100,25,25],[-180,90,25,25],[113,2,30,42]],f0=at('b7','guideline')+.3;
 O.forEach(([x,y,a,b],i)=>{const q=free(S,[-60,-60,60,60],c=>{cut(c,G.ellipse(0,0,a*sc*1.05,b*sc*1.05),{color:'#f0953a',to:'#b9581a',lift:3,rough:.2,th:2});cut(c,G.ellipse(-1,-1,a*sc*.62,b*sc*.62),{color:'#ffc27a',to:'#e0812c',lift:2,rough:.2})},{lift:4});q.set(-9,{x:x*sc,y:y*sc});q.from(f0+i*.13,{s:0},.3,'back');tg.add(q);S.sfx(f0+i*.13,'tap',.6)});
 // clamp: two jaws with forceps holes and the bow behind the tooth
 const ig=S.group({s:Q});tg.add(ig);ig.add(free(S,[-300,-260,320,260],c=>{const st={color:'steel',rough:.3};
   const bow=G.smooth([[140,-206],[196,-184],[234,-112],[246,0],[234,112],[196,184],[140,206],[136,172],[178,148],[202,90],[211,0],[202,-90],[178,-148],[136,-172]]);cut(c,bow,{...st,lift:0,th:5});line(c,ell(136,0,92,176,-60,60,30),{color:'#ffffff',w:5,a:.6});
   for(const s of[-1,1]){const J=G.tf(G.smooth([[-196,-150],[-170,-196],[-96,-232],[20,-240],[128,-226],[176,-186],[158,-158],[96,-176],[60,-160],[24,-182],[-40,-184],[-78,-166],[-110,-176],[-166,-140]]),{sy:-s});cut(c,J,{...st,lift:9,th:6,rim:1.6});for(const X of[-62,78])hole(c,G.ellipse(X,s*208,15,12),{color:'#12307f',to:'#081748',depth:6,rough:.1});M.lines(c,[G.smooth([[-160,s*176],[-90,s*213],[20,s*222],[120,s*208],[160,s*184]],false)[0]],{color:'#ffffff',w:4,a:.55,taper:.6})}},{lift:16}));
 // sealed: a white filling, then the gold coin
 const tone=at('b7','one')-.1,seal=S.paper(G.smooth([[-138,-78],[-60,-86],[40,-84],[96,-62],[104,0],[96,66],[34,76],[-60,86],[-136,78],[-146,0]]),{x:-6,y:0,color:'#fffdf7',to:'#e2dccb',lift:8,thick:3,rough:.7,px:-20,py:0,plies:3,step:12});seal.from(f0+.5,{s:1.5,a:0},.24,'in');ig.add(seal);S.sfx(f0+.7,'thud',.6);
 const coin=S.group({x:-8,y:0});coin.add(free(S,[-150,-150,150,154],c=>{const e=G.star(0,0,126,137,44);cut(c,e,{color:'gold',lift:0,rough:0,th:8});cut(c,G.ellipse(0,0,122),{color:'#f7d57a',to:'#cf8f2c',lift:4,rough:.2,rim:1.6});hole(c,G.ellipse(0,0,108),{color:'#f3c65e',to:'#c78526',depth:5,rough:.2});for(let i=0;i<40;i++){const a=i/40*TAU;dot(c,cos(a)*115,sin(a)*115,2.4,'#8a5710',.6)}num(c,'1',0,30,150,{color:'#2b3f70',to:'#142247',lift:5,th:5});num(c,'visit',0,80,54,{color:'#2b3f70',to:'#142247',lift:3,th:2.4,w:700});glint(c,-140,-140,280,280,{a:.35})},{lift:22,tex:.35}));
 coin.from(tone,{s:2.5,a:0,rot:-24},.26,'in').to(tone+.26,{s:.93},.07).to(tone+.33,{s:1},.34,'soft');ig.add(coin);S.sfx(tone+.24,'thud',1);
 const chk=S.paper(G.svg('M-62 4 L-30 -22 L-6 10 L58 -66 L88 -40 L-2 66 Z'),{x:158,y:124,s:.86,color:'#54b46a',to:'#23743f',lift:18,thick:6,rough:.5,px:0,py:0});const chb=free(S,[-96,-96,96,100],c=>{cut(c,G.ellipse(0,0,84),{color:'#fffaf0',to:'#dccfb2',lift:0,rough:.4,th:5});line(c,ell(0,0,72,72,0,360,60),{color:'#2f8a4c',w:4,a:.8})},{x:160,y:126,s:.86,lift:18});
 chb.from(ok-.05,{s:0},.3,'back');chk.from(ok,{s:2.4,a:0,rot:-20},.24,'in').to(ok+.24,{s:.79},.06).to(ok+.3,{s:.86},.3,'soft');ig.add(chb,chk);S.sfx(ok+.2,'thud',.9).sfx(ok+.3,'pop',.6);
 // the flame of the storm still burns on this tooth; on "asymptomatic" it goes out
 {const as=at('b7','asymptomatic')+.12,fg=S.group({x:-6,y:62});[[1.3,'#e8512a','#a92a1c',16],[.94,'#ff8f2e','#e0611c',6],[.56,'#ffdf78','#f7a52c',5]].forEach(([s,a,b,l],i)=>{const q=S.paper(G.tf(G.svg('M0 0 C-46 -4 -62 -44 -44 -82 C-36 -66 -28 -62 -22 -66 C-34 -104 -10 -132 6 -160 C10 -130 40 -112 44 -72 C48 -80 48 -90 46 -98 C66 -66 58 -6 0 0 Z'),{s}),{color:a,to:b,lift:l,thick:2.6,plies:i?0:3,step:7,rough:.4,px:0,py:0});q.sway({rot:4+i*2,period:.8-i*.13,phase:i*.3});fg.add(q)});
  fg.to(as-.02,{s:1.12},.1,'out').to(as+.1,{s:.5},.2,'io').to(as+.3,{s:.62},.08).to(as+.38,{s:0},.18,'in');fg.hide(as+.58);tg.add(fg);S.sfx(as+.5,'pop',.6);}
 // the dam drops over the storm and later parts to both sides
 for(const h of halves)h.set(-9,{y:-960}).to(tIn,{y:0},.5,'soft');tg.set(-9,{y:cy-960}).to(tIn,{y:cy},.5,'soft').to(tIn+.5,{s:1.03},.1).to(tIn+.6,{s:1},.35,'soft');S.sfx(tIn,'whoosh',.9).sfx(tIn+.42,'thud',.6);
 halves[0].to(split,{x:-700},.6,'in');halves[1].to(split,{x:700},.6,'in');tg.to(split-.04,{s:.2,y:'+=140',rot:16},.4,'in');tg.hide(split+.36);S.sfx(split,'whoosh',.9);
 const gl=pulse(cx,cy,440,'#8fb4ff',{a:.34,k:1.7,order:o0+.5}),vg=shade(cx,cy,330,860,.6,{order:o0+2});live(tIn+.4,split+.05,gl,vg);live(tIn,tOut,halves);tg.show(tIn);
 S.cam.to(tIn+.1,{s:1,x:0,y:0},.5).to(at('b7','recommends'),{s:1.025,y:7},2.2,'sine').to(split,{s:1,y:0},.5)}
S.headline('b7',{sub:'Asymptomatic lesions only'});
// ================= b8: a rope bridge of ten planks toward an equals sign. Seven are cracked =================
{const t0=B.b8.t0,tIn=split8(),tOut=B.b9.t0+.42;function split8(){return t0-.42}
 const VP=430,HH=915,D=i=>1+i*.13,sagA=at('b8','proven')-.12,qA=at('b8','equal')-.1;
 const sag=t=>34+44*sstep(t,at('b8','high'),at('b8','bias'))*.4+(t>sagA?62*(1-Math.exp(-2.4*(t-sagA))*cos(8*(t-sagA))):0)+3*sin(t*2.1);
 const yD=(d,t)=>VP+HH/d+sag(t)*sin(Math.PI*clamp((d-1)/1.3))/Math.sqrt(d),wD=d=>404/d,xs=t=>5*sin(t*1.1);
 const box=[-90,540,1170,1490];
 // canyon: pale far walls, dark near walls, a river far below
 const back=free(S,box,c=>{const g=c.createLinearGradient(0,600,0,1420);g.addColorStop(0,'#ffe6a8');g.addColorStop(.22,'#bfe0c0');g.addColorStop(.5,'#4e9486');g.addColorStop(1,'#0c3036');c.fillStyle=g;c.fillRect(-110,520,1300,1000);
   for(let i=0;i<4;i++)cut(c,G.add(G.rect(-120,500,1320,560),G.ellipse(540,770,150+i*92,128+i*70,80)),{color:mix('#ffe9b4','#8cc4ae',i/3),to:mix('#e8c988','#5a9f90',i/3),lift:7,rough:1,rim:1.2});
   const f=noise1(8);for(const d of[-1,1])for(let k=0;k<6;k++){const X=k=>540+d*(232+k*47),p=[];for(let y=640;y<=1500;y+=14)p.push([X(k)+d*((y-640)*(-.13+.03*k)+f(y/52+k*7+(d>0?50:0))*26)+d*(Math.floor((y+k*31)/92)%2?13:0),y]);const e=d<0?-140:1220;cut(c,[[[p[0][0]+d*40,630-k*12],...p,[e,1500],[e,600-k*26]]],{color:['#cfe6bd','#93c9ae','#5a9f90','#2f6f6c','#1a4b4e','#0f3337'][k],to:['#7fb79c','#4f9484','#2c6a66','#174447','#0c2c30','#071c20'][k],lift:16,rough:1.6,rim:1.5,paint:q=>{for(let j=0;j<16;j++){const y=620+j*56+k*9;line(q,[...Array(26)].map((_,i)=>{const x=lerp(X(k)-d*60,e,i/25);return[x,y+f(i/3+j*3+k)*13+ (x-540)*d*.05]}),{color:j%2?'#ffffff':'#04181c',w:j%2?2:3.4,a:j%2?.2:.3})}for(let j=0;j<9;j++){const y=660+j*86+k*17,x=X(k)-d*(14+(j*37+k*11)%60);cut(q,G.blob(x,y,24+((j*7+k)%4)*7,9+((j+k)%3)*3,{seed:j+k*5,amp:.2}),{color:['#e9f4d2','#b7dcc0','#7dbbaa','#4a8f8a','#2b6466','#1d4a4d'][k],lift:3,rim:1,rough:.6,a:.7})}}})}
   // floor and river
   c.save();T.trace(c,G.smooth([[250,1500],[330,1300],[392,1120],[430,1000],[650,1000],[690,1120],[760,1300],[840,1500]]));c.clip();const h=c.createLinearGradient(0,960,0,1480);h.addColorStop(0,'#2b7472');h.addColorStop(1,'#04161b');c.fillStyle=h;c.fillRect(200,940,700,600);for(let j=0;j<4;j++)cut(c,G.strip([[540+j*8,980],[500-j*6,1080],[580+j*10,1200],[500-j*8,1340],[570,1520]],[30-j*7,190-j*42]),{color:mix('#2f8f9a','#c8f4ee',j/3.4),lift:3,rough:.8,rim:.8,a:.75});c.restore()},{order:0,lift:0,shadow:0,res:1});
 const sun=pulse(540,740,330,'#ffe09a',{a:.75,k:1.3,order:.5});
 const mist=S.dyn((c,t)=>{for(const[y,h,a,v,x0]of[[1010,120,.24,11,0],[1180,150,.2,-15,300],[880,90,.24,8,600]]){for(let i=-1;i<3;i++){const X=((x0+t*v+i*700)%2100+2100)%2100-500;const q=c.createRadialGradient(0,0,10,0,0,360);q.addColorStop(0,`rgba(226,250,236,${a})`);q.addColorStop(1,'rgba(226,250,236,0)');c.save();c.translate(X,y);c.scale(1,h/360);c.fillStyle=q;c.fillRect(-360,-360,720,720);c.restore()}}},{order:1});
 // far ledge with the sign nobody has reached
 const ledge=free(S,[250,760,830,960],c=>{cut(c,G.smooth([[286,846],[340,822],[470,812],[610,812],[742,822],[796,846],[770,900],[690,948],[390,948],[310,900]]),{color:'#c9b27a',to:'#4a5a44',lift:0,rough:1.4,rim:1.6,th:5});cut(c,G.smooth([[290,842],[360,818],[540,806],[720,818],[792,842],[700,836],[540,828],[380,836]]),{color:'#7fae5c',to:'#4d7d3e',lift:4,rough:2});const r=rng(4);for(let i=0;i<70;i++){const x=300+r()*480,y=838-14*sin((x-290)/500*Math.PI)-6;line(c,[[x,y+8],[x+(r()-.5)*12,y-8-r()*12]],{color:r()>.5?'#a9cf74':'#3f6e36',w:3})}},{order:2,lift:16});
 const sg=S.group({x:540,y:820,order:2.5});sg.add(free(S,[-20,-60,20,26],c=>cut(c,G.rrect(-9,-56,18,78,4),{color:'#8a5a32',to:'#543318',lift:0,rough:.6,th:3}),{lift:8}));
 const face=(ch)=>free(S,[-104,-86,104,88],c=>{cut(c,G.star(0,0,79,85,30),{color:'gold',lift:0,rough:0,th:6});cut(c,G.ellipse(0,0,70),{color:ch==='='?'#fff1c4':'#fbe0a0',to:'#e3a43a',lift:4,rough:.2});if(ch==='=')for(const y of[-27,9])cut(c,G.rrect(-41,y,82,20,5),{color:'#2b4d80',to:'#14284c',lift:4,rough:.2});else num(c,'?',0,41,118,{color:'#c3402f',to:'#8a2318',lift:5,th:4})},{y:-112,px:0,py:0,lift:16});
 const eq=face('='),qm=face('?');eq.to(qA,{flip:90},.16,'in');eq.hide(qA+.16);qm.from(qA+.16,{flip:-90},.34,'back');sg.add(eq,qm);sg.sway({rot:1,period:4});
 // ten planks
 const BAD=[1,2,4,5,6,8,9],ft=i=>at('b8','trials')+.02+BAD.indexOf(i)*(at('b8','bias')-.12-at('b8','trials'))/6,pl=[];
 for(let i=9;i>=0;i--){const d0=D(i),d1=d0+.092,w0=wD(d0),w1=wD(d1),h=HH*(1/d0-1/d1),th=17/d0,q=S.group({order:4+(9-i)*.1,px:0,py:-h/2}),r=rng(i+11);
  const board=(bad)=>free(S,[-w0-10,-h-8,w0+10,th+8],c=>{const A=bad?'#ffb43c':'#b98452',Z=bad?'#d9681c':'#7d5230';cut(c,[[[-w0,-2],[w0,-2],[w0-1,th],[-w0+1,th]]],{color:dk(Z,.35),to:dk(Z,.6),lift:0,rough:.8,th:0});const s=[[[-w0,0],[-w0*.4,1],[w0*.3,-1],[w0,0],[w1,-h],[w1*.2,-h+1],[-w1*.5,-h-1],[-w1,-h]]];
     cut(c,s,{color:A,to:Z,lift:3,rough:1,rim:1.5,paint:p=>{const f=noise1(i*3+(bad?50:1));for(let k=0;k<9;k++){const y=-h*(k+.5)/9;line(p,[...Array(22)].map((_,j)=>[-w0+j*w0*2/21,y+f(j/3+k*5)*h*.07]),{color:k%2?dk(Z,.45):lt(A,.3),w:Math.max(1,2.2/d0),a:.45})}for(let k=0;k<2;k++){const X=(r()-.5)*w0*1.4;line(p,ell(X,-h*(.35+r()*.3),16/d0,6/d0,0,360),{color:dk(Z,.5),w:2/d0,a:.6})}}});
     for(const s2 of[-1,1])for(const u of[.3,.72])cut(c,G.ellipse(s2*(lerp(w0,w1,u)-24/d0),-h*u,5.4/d0,4/d0),{color:'#5a6270',to:'#2a303c',lift:1.6,rough:0});
     if(bad){const z=[],e=[],X0=(r()-.5)*w0*.5;for(let k=0;k<=7;k++){const u=k/7,X=X0+(k%2?1:-1)*(8+r()*13)/d0*1.5;z.push([X-7/d0,-h*u*1.06+3]);e.unshift([X+(9+r()*8)/d0,-h*u*1.06+3])}const ck=[[...z,...e]];cut(c,G.offset(ck,3.4/d0),{color:'#ffe2a0',lift:0,rim:0,rough:0,th:0});hole(c,ck,{color:'#3a1408',to:'#120606',depth:4/d0,rough:0});for(let m=0;m<3;m++){const X=X0+(m-1)*w0*(.32+r()*.2),Y=-h*(.15+r()*.5);line(c,[[X,Y],[X+22/d0,Y-h*.16],[X+30/d0,Y-h*.06],[X+58/d0,Y-h*.26]],{color:'#5a1f0a',w:3.4/d0,a:.85})}}},{lift:12,px:0,py:-h/2});
  const good=board(false);q.add(good);if(BAD.includes(i)){const bd=board(true),a=ft(i);good.to(a-.12,{fold:90},.12,'in');good.hide(a);bd.from(a,{fold:-90},.26,'back');q.add(bd);q.to(a+.05,{rot:(i%2?1:-1)*(1.1+.5*(i%3))},.35,'back');S.sfx(a,i%3?'snip':'flip',.75)}
  drive(q,{x:t=>540+xs(t)*(1-i*.08),y:(t)=>yD(d0,t),rot:(t,g)=>g('rot',t)+.5*sin(t*1.7+i)*(1-i*.06)+(t>sagA?(BAD.includes(i)?1:.2)*2.2*(i%2?1:-1)*(1-Math.exp(-3*(t-sagA))):0)});pl.push(q)}
 // ropes: hand lines, deck lines and a cord to every plank, all following the sag
 const rope=(c,p,w,col=['#4a2f18','#a87c48','#e2bd84'])=>{line(c,p,{color:col[0],w:w*1.24});line(c,p,{color:col[1],w});c.save();c.setLineDash([w*.55,w*.62]);line(c,p,{color:col[2],w:w*.62,a:.8,cap:'butt'});c.restore()};
 const ropes=S.dyn((c,t)=>{const X=xs(t);for(const s of[-1,1]){c.save();c.shadowColor='rgba(2,14,18,.5)';c.shadowBlur=9;c.shadowOffsetY=6;
   for(let i=9;i>=0;i--){const d=D(i)+.045,x=540+X*(1-i*.08)+s*(wD(d)-9/d),y=yD(d,t)-6/d,yr=yD(d,t)-(330-66*sin(Math.PI*clamp((d-.8)/1.5)))/d;rope(c,[[540+X*(1-i*.08)+s*442/d,yr],[x,y]],6.6/d)}
   const P=[];for(let d=.74;d<=2.34;d+=.05)P.push([540+X*(1-(d-1)*.6)+s*442/d,yD(d,t)-(330-66*sin(Math.PI*clamp((d-.8)/1.5)))/d]);for(let i=0;i<P.length-1;i++){const d=.74+i*.05;rope(c,[P[i],P[i+1]],19/d)}c.restore()}},{order:6});
 // posts: far pair on the ledge, near pair beside the lens
 const far=free(S,[300,650,780,870],c=>{for(const s of[-1,1]){cut(c,G.rrect(540+s*193-9,676,18,172,5),{color:'#9a6a3c',to:'#5a381c',cyl:'x',lift:0,rough:.6,th:3});cut(c,G.rrect(540+s*193-12,700,24,15,5),{color:'#e2bd84',to:'#a87c48',lift:3,rough:.4})}},{order:3,lift:10});
 const near=[-1,1].map(d=>free(S,d<0?[-140,860,190,1500]:[890,860,1220,1500],defocus(d<0?[-140,860,190,1500]:[890,860,1220,1500],c=>{const x=d<0?18:1062;cut(c,G.rrect(x-52,930,104,620,16),{color:'#3c2716',to:'#150c08',lift:0,rough:1.2,rim:2.4,th:6});for(let i=0;i<5;i++)cut(c,G.rrect(x-61,1002+i*25,122,24,11),{color:i%2?'#8f6a3e':'#a87f4c',to:'#4a321a',lift:5,rough:.6})},4,.6),{order:7,z:40,lift:22,tex:.3}));near[0].sway({x:4,period:8});near[1].sway({x:4,period:9});
 // the count
 const bA=at('b8','trials')-.32,bd=S.group({x:206,y:652,s:.9,px:0,py:0,order:8});bd.add(free(S,[-190,-30,190,330],c=>{for(const s of[-1,1])wire(c,[[s*96,-24],[s*96,52]],7);cut(c,G.rrect(-172,42,344,264,20),{color:'#17464a',to:'#0a2328',lift:0,rough:.8,th:6,rim:1.6});cut(c,G.rrect(-160,54,320,240,14),{color:'#1f5a5c',to:'#0f3338',lift:4,rough:.6});for(const x of[-146,146])for(const y of[68,280])cut(c,G.ellipse(x,y,6),{color:'gold',lift:2,rough:0});num(c,'of 10',62,176,74,{color:'#fff3d6',to:'#e4cf9c',lift:4,th:2.6});num(c,'high risk',0,234,46,{color:'#ffb84a',to:'#f09a2c',lift:3,th:2,w:700});num(c,'of bias',0,278,46,{color:'#ffb84a',to:'#f09a2c',lift:3,th:2,w:700})},{lift:26}));
 const n7=S.counter({x:-92,y:128,size:160,color:'#ffb43c',lift:8});drive(n7,{v:t=>BAD.filter(i=>t>=ft(i)).length});for(const i of BAD)n7.to(ft(i),{s:1.14},.05,'out').to(ft(i)+.05,{s:1},.12);bd.add(n7);
 bd.from(bA,{y:'-=460',rot:-7},.55,'soft');bd.sway({rot:1.2,period:3.6});S.sfx(bA+.1,'whoosh',.5).sfx(sagA,'thud',.8).sfx(sagA+.05,'tear',.5).sfx(qA+.1,'flip',.9);
 const vg=shade(560,960,360,880,.62,{order:9});
 live(tIn,tOut,back,sun,mist,ledge,sg,pl,ropes,far,near,vg);live(null,tOut,bd);
 S.cam.to(tIn,{s:1.1,x:0,y:-16},.02).to(tIn+.05,{s:1.02,y:0},1.3,'soft').to(at('b8','so'),{s:1.08,y:-22},2.2,'sine')}
// ================= b9: the decision. The paper point chooses the page =================
{const t0=B.b9.t0,tIn=t0-.4,w=524,h=760,y0=662,XA=274,XB=806,G9=S.group({px:540,py:1000,order:14}),Z=1.6,PX=172,pull=at('b9','if')-.34,dn=at('b9','no')-.55,up=at('b9','finishing')-.45;
 // starts close on the first page, then pulls back to both
 const zk=t=>1-E.io(clamp((t-pull)/.85)),arr=t=>1-E.soft(clamp((t-tIn)/.52));
 drive(G9,{s:t=>1+(Z-1+.035*sstep(t,t0,pull))*zk(t)+.012*sstep(t,pull+.8,S.dur),x:t=>426*zk(t)+1420*arr(t),y:t=>(-160-80*sstep(t,t0,dn+.4)+70*sstep(t,up,up+.7))*zk(t),rot:t=>5*arr(t)});
 const add=(...n)=>{G9.add(...n);return n[0]};
 add(free(S,[-260,540,1340,1500],c=>{const g=c.createLinearGradient(0,560,1080,1470);g.addColorStop(0,'#27406b');g.addColorStop(1,'#0b1330');c.fillStyle=g;c.fillRect(-280,520,1640,1000);for(let i=0;i<20;i++)cut(c,G.rect(-266+i*82,520,76,1000),{color:mix('#2d4676','#152249',(i*7%5)/5),to:'#0f1937',lift:3,rough:.4,rim:.5})},{lift:40,res:.8}));
 add(pulse(XB,1040,420,'#7fb0ff',{a:.3,k:1.5}));
 add(free(S,[-260,618,1340,690],c=>{cut(c,G.rrect(-250,640,1590,21,10),{color:'brass',cyl:'y',lift:0,rough:.2});for(const X of[18,540,1062])cut(c,G.rrect(X-9,634,18,33,6),{color:'gold',cyl:'y',lift:4,rough:.1})},{lift:16}));
 // bone, ligament and gum round the root, with a small lesion at the tip
 const RT=G.tf(G.svg(D.premolar),{x:-106,y:373,s:.82}),inP=(s,x,y)=>{let r=false;for(const p of s)for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[u,v]=p[j];if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)r=!r}return r};
 const BB=G.smooth([[-270,342],[-214,336],[-172,346],[-106,372],[-42,346],[-6,334],[30,346],[48,390],[40,452],[54,520],[44,590],[60,652],[54,730],[-110,744],[-270,730]]),solid=G.offset(RT,21);
 const socket=q=>{cut(q,BB,{color:'#ecd3a4',to:'#b98d5c',lift:12,rough:1.2,rim:1.8,th:4,paint:p=>M.trabecle(p,BB,{seed:7,pitch:37,open:1,strut:.105,mid:'#c08a55',mid2:'#8d5a35',deep:'#5a2222',keep:([x,y])=>y>372&&!inP(solid,x,y)})});
  q.save();q.beginPath();q.rect(-300,352,700,400);q.clip();cut(q,G.offset(RT,15),{color:'#f6e2b8',to:'#c79a62',lift:3,rough:.3,rim:1.2});ligament(q,RT,9.5,7);
  hole(q,G.blob(-103,656,62,54,{seed:4,amp:.06,lobes:6}),{color:'#6a2024',to:'#3a0f14',depth:7,rough:.5});q.save();q.translate(-103,655);lesionArt(50,6,{n:34,cs:1.75,nv:2})(q);q.restore();q.restore();
  for(const g of[[[-54,302],[-34,300],[-6,312],[26,330],[50,356],[38,372],[4,360],[-24,358],[-46,366],[-52,340]],[[-158,302],[-178,300],[-206,312],[-236,322],[-272,326],[-272,362],[-226,358],[-190,358],[-166,366],[-160,340]]])cut(q,G.smooth(g),{color:'#e08a92',to:'#a3485a',lift:7,rough:.6,rim:1.6,th:3,paint:p=>{const r=rng(5);for(let i=0;i<130;i++){const x=-272+r()*324,y=300+r()*66;dot(p,x,y,1.2,'#7d2f42',.4);dot(p,x-.8,y-.9,.8,'#ffd9d6',.5)}}})};
 // a page with a deep window in it
 const WN=G.rrect(-238,112,476,560,16),pageB=(n,band)=>{const g=S.group({px:0,py:HY}),shp=sheetShape(w,h);for(const[d,a,b,l]of[[7,'#d9c7a0','#b89f72',28],[3.5,'#efe2c4','#cdb78c',4]])g.add(S.paper(G.tf(shp,{x:d*.6,y:d}),{color:a,to:b,lift:l,thick:3,plies:0}));
  g.add(S.paper(shp,{color:'cream',lift:4,thick:3,plies:0,rough:.4,tex:.4,paint:c=>{const g2=c.createLinearGradient(-w/2,12,w/2,h);g2.addColorStop(0,'#fffaf0');g2.addColorStop(1,'#e2d2b0');c.fillStyle=g2;c.fillRect(-w,-20,2*w,h+80);
   cut(c,[[[-w/2-9,0],[w/2+9,0],[w/2+9,94],...[...Array(53)].map((_,i)=>[w/2+4-i*(w+8)/52,i%2?90:97]),[-w/2-9,94]]],{color:lt(band,.06),to:dk(band,.3),lift:5,rough:0});
   for(const X of[-HX,HX]){c.fillStyle='#e9eef6';c.beginPath();c.arc(X,HY,22,0,7);c.arc(X,HY,12.5,0,7,true);c.fill()}
   num(c,'VISIT '+n,0,74,60,{color:'#fff6e2',to:'#f1dfb8',lift:4,th:2.2,ls:3});
   hole(c,WN,{color:'#1d3568',to:'#0c1738',depth:18,rough:.5,lip:1,paint:q=>{for(let i=4;i>=0;i--){const k=i/4;cut(q,G.ellipse(-104,392,120+k*220,300+k*230,70),{color:mix('#3d66ab','#1a2f60',k),to:mix('#24427c','#101c44',k),lift:i<4?6:0,rough:.8,rim:.8,sh:.35})}socket(q)}});
   cut(c,G.add(G.rrect(-247,103,494,578,22),WN),{color:'#fff6e0',to:'#dcc79c',lift:5,rough:.4,rim:1.5})}}));return g};
 const pA=pageB('1','#c98a24');pA.set(-9,{x:XA,y:y0});add(pA);
 const pB=pageB('2','#2f6cb0'),tb=at('b9','rebook')-.34;pB.set(-9,{x:XB,y:y0});pB.from(tb,{y:'+=980',rot:5},.5,'soft').to(tb+.5,{y:y0+9},.07,'out').to(tb+.57,{y:y0},.3,'soft');add(pB);
 // a premolar cut open, with its access
 const PS=G.svg(D.premolarPulp),acc=G.smooth([[-34,-262],[0,-238],[34,-262],[30,-170],[26,-96],[-26,-96],[-30,-170]]),ts=.82,TY=y0+373;
 const mkT=(X)=>{const g=S.group({x:X,y:TY,s:ts});g.add(K.tooth(S,{kind:'premolar',x:0,y:0,s:1,pulp:'pdl'}));const cav=free(S,[-46,-280,46,-60],c=>hole(c,acc,{color:'#4a2c1c',to:'#241210',depth:9,rough:.4}),{lift:0,shadow:0});g.add(cav);
  const lay=(col,to,o={})=>{const q=S.paper(PS,{color:col,to,lift:o.lift??0,thick:0,rim:.7,shadow:0,plies:0,rough:.2,tex:.35,res:1.4,dir:'down',paint:c=>{o.p?o.p(c):(cut(c,G.offset(PS,-3.4),{color:lt(col,.14),to,lift:3,rough:.3,rim:1.2}),M.lines(c,[[[-14,-120],[-13,40],[-7,200],[-1,300]]],{color:'#ffffff',w:5,a:.55,taper:.4}))}});q.set(-9,{wipe:0});g.add(q);return q};
  return{g,lay}};
 const cleanP=c=>{hole(c,PS,{color:'#f8e8c6',to:'#dcb87e',depth:9,rough:.2});for(let i=0;i<30;i++)line(c,[[-30,-150+i*16],[30,-146+i*16]],{color:'#b98a4a',w:1,a:.3})};
 const plug=(col,to)=>S.paper(G.offset(acc,-1.5),{color:col,to,lift:6,thick:2,rough:.5,plies:2,step:8});
 const pp=(X,wet)=>{const q=S.group({x:X,y:y0+640});const k=K.paperPoint(S,{x:0,y:0,s:1.16,wet:wet?.44:0,...(wet?{tint:'#4f9be0'}:{})});k.set(-9,{sx:1.5});q.add(k);q.k9=k;return q};
 // ---- first page: clean, dry, quiet, filled
 const A=mkT(XA-106);add(A.g);const cA=A.lay('#f8e8c6','#dcb87e',{p:cleanP}),fA=A.lay('#f0953a','#b9581a'),tc=at('b9','clean')-.12,td=at('b9','dry')-.1,tq=at('b9','no')-.1,tf=at('b9','finishing')-.14,tt=at('b9','today')+.08;
 cA.to(tc,{wipe:1},.4,'io');fA.to(tf,{wipe:1},.5,'io');const sA=plug('#fffdf6','#ddd6c4');sA.from(tt,{y:'-=150',a:0},.28,'in').to(tt+.28,{sy:.92},.05).to(tt+.33,{sy:1},.2);A.g.add(sA);
 // flame at the root tip, for acute symptoms; it goes out
 const fl=S.group({x:3,y:372});[[1,'#e8512a','#a92a1c',12],[.7,'#ff8f2e','#e0611c',5],[.4,'#ffd968','#f7a52c',4]].forEach(([s,a,b,l],i)=>{const q=S.paper(G.tf(G.svg('M0 0 C-46 -4 -62 -44 -44 -82 C-36 -66 -28 -62 -22 -66 C-34 -104 -10 -132 6 -160 C10 -130 40 -112 44 -72 C48 -80 48 -90 46 -98 C66 -66 58 -6 0 0 Z'),{s:s*.9}),{color:a,to:b,lift:l,thick:2,plies:0,rough:.4,px:0,py:0});q.sway({rot:4+i*2,period:.8-i*.13,phase:i*.3});fl.add(q)});
 const pA1=pp(XA+PX,false),inA=t=>1-E.io(clamp((t-td)/.55));drive(pA1,{x:t=>lerp(XA+PX,XA-105,inA(t)),y:t=>y0+640-20*inA(t)-150*sin(Math.PI*clamp((t-td)/.55))*.9,rot:t=>7*sin(Math.PI*clamp((t-td)/.55))});add(pA1);
 fl.to(tq-.04,{s:1.12},.1,'out').to(tq+.08,{s:.5},.2,'io').to(tq+.28,{s:.62},.08).to(tq+.36,{s:0},.18,'in');fl.hide(tq+.56);const flw=S.group({x:XA-106,y:TY,s:ts});flw.add(fl);add(flw);
 // glint down the dry point
 add(drive(S.dyn((c,t)=>{const u=(t-td-.6)/.7;if(u<0||u>1)return;const y=-500+u*480;c.save();c.scale(.44,1);const g=c.createRadialGradient(0,y,2,0,y,64);g.addColorStop(0,'rgba(255,250,220,.95)');g.addColorStop(1,'rgba(255,240,190,0)');c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(-80,y-80,160,160);c.restore()},{x:XA+PX,y:y0+640}),{}));
 const ck=S.group({x:XA+52,y:y0+512}),tr=at('b9','reasonable')-.08;ck.add(free(S,[-70,-70,70,74],c=>{cut(c,G.ellipse(0,0,60),{color:'#fffaf0',to:'#dccfb2',lift:0,rough:.4,th:4});line(c,ell(0,0,50,50,0,360,60),{color:'#2f8a4c',w:3.4,a:.8});cut(c,G.tf(G.svg('M-62 4 L-30 -22 L-6 10 L58 -66 L88 -40 L-2 66 Z'),{s:.56,x:-6}),{color:'#54b46a',to:'#23743f',lift:6,rough:.4,th:3})},{lift:16}));ck.from(tr,{s:2.2,a:0,rot:-20},.24,'in').to(tr+.24,{s:.92},.06).to(tr+.3,{s:1},.3,'soft');add(ck);
 S.sfx(tc,'slide',.6).sfx(td,'whoosh',.5).sfx(tq+.1,'pop',.6).sfx(tf,'slide',.8).sfx(tt+.26,'tap',.8).sfx(tr+.22,'thud',.8);
 // ---- second page: the canal weeps, so it is dressed and rebooked
 const RG=S.group({});add(RG);RG.from(pull-.02,{x:'+=620'},.8,'soft');const Bt=mkT(XB-106);RG.add(Bt.g);const cB=Bt.lay('#f8e8c6','#dcb87e',{p:cleanP}),wB=Bt.lay('#6fb0ea','#2f6cb0'),dB=Bt.lay('#fdf9ee','#d5cbb6'),tw=at('b9','won')-.16,ds=at('b9','dress')-.12;cB.set(-8,{wipe:1});wB.set(-8,{wipe:1});
 {const g=wB.get.bind(wB);wB.get=(p,t)=>p==='a'?.72+.12*sin(t*3):g(p,t)}
 dB.to(ds,{wipe:1},.42,'io');const sB=plug('#e9dfe6','#b7a7b8');sB.from(ds+.36,{y:'-=150',a:0},.24,'in');Bt.g.add(sB);
 const pB1=pp(XB+PX,true),inB=t=>1-E.io(clamp((t-tw)/.55));drive(pB1,{x:t=>lerp(XB+PX,XB-105,inB(t)),y:t=>y0+626-10*inB(t)-150*sin(Math.PI*clamp((t-tw)/.55))*.9,rot:t=>7*sin(Math.PI*clamp((t-tw)/.55))});RG.add(pB1);
 // a drop gathers and falls from the wet tip
 const drop=free(S,[-18,-34,18,20],c=>{cut(c,G.svg('M0 -30 C4 -16 14 -6 14 4 C14 12 8 17 0 17 C-8 17 -14 12 -14 4 C-14 -6 -4 -16 0 -30 Z'),{color:'#8cc4f4',to:'#2f6cb0',lift:0,rough:.1,rim:1.4});dot(c,-5,3,3.4,'#ffffff',.9)},{lift:7});const dT=tw+1.65+Math.ceil((tb+.7-tw-1.65)/1.7)*1.7,dU=t=>t>=dT?.95:((t-tw-.7)%1.7+1.7)%1.7;drive(drop,{x:()=>XB+PX,y:t=>{const u=dU(t);return y0+636+(u<1?4*u:4+260*(u-1)*(u-1)*2)},s:t=>{const u=dU(t);return 1.45*(u<1?.2+.8*E.out(u):1)},a:t=>{const u=dU(t);return u>1.34?0:1}});drop.show(tw+.7);RG.add(drop);
 const lb=S.tag('Ca(OH)₂',{x:XB+48,y:y0+600,size:42,color:'enamel',ink:'navy',lift:14,thick:3});lb.from(ds+.3,{s:.3,a:0},.36,'back');add(lb);
 S.sfx(tw,'whoosh',.5).sfx(tw+.75,'drop',.7).sfx(ds,'slide',.8).sfx(tb+.05,'whoosh',.8).sfx(tb+.48,'snip',.9).sfx(tb+.52,'thud',.8);
 // rings; the sprung one closes again
 for(const d of[-HX,HX])add(ringFront(XA+d,674));add(ringFront(XB+HX,674));
 const mkH=(a0,a1)=>free(S,[-34,-50,34,52],c=>wire(c,ell(0,0,21,38,a0,a1,22),11),{x:XB-HX,y:674,px:0,py:-36,lift:9,tex:.25}),r1=mkH(-206,-62),r2=mkH(-62,72);r1.set(-9,{rot:34}).to(tb+.46,{rot:0},.12,'in');r2.set(-9,{rot:-52}).to(tb+.46,{rot:0},.12,'in');add(r1,r2);
 add(drive(S.glow({x:XB-HX,y:700,r:130,color:'#fff0b0'}),{a:t=>{const u=t-tb-.56;return u<0?0:.9*Math.exp(-3*u)}}));
 G9.show(tIn);S.sfx(tIn,'whoosh',.9);
 S.cam.to(t0-.1,{s:1,x:0,y:0},.5)}
S.headline('b9',{sub:'Finish only with no acute symptoms'});
S.coverAt=1.9;
};
