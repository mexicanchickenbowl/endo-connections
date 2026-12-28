// 20 Who gets a flare-up? An upper incisor is a candle: crown down, root up, and the root tip is the wick.
// A chapel of bone at night. One flame carries the argument from the sore tooth to the votive stand, the two niches, the capsule and the verdict.
const M=require('../kit2/material.js');
module.exports=(S,T)=>{
const{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font,createCanvas,TEX,hex,rgb,trace}=T,B=S.B,at=(b,w,n)=>S.at(b,w,n),TAU=Math.PI*2;
const own={cut:(c,s,o={})=>M.cut(c,s,o),hole:(c,s,o={})=>M.hole(c,s,o),line:(c,p,{color='#0a1330',w=3,a=1}={})=>M.lines(c,[p],{color,w,a}),dot:(c,x,y,r,f,a=1)=>{c.save();c.globalAlpha*=a;c.fillStyle=PAL[f]||f;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore()},
 txt:(c,t,x,y,z,{color='night',w=700,al='center',a=1,max}={})=>{c.save();if(max)while(measure(t,z,w)>max&&z>8)z--;c.font=font(z,w);c.textAlign=al;c.textBaseline='alphabetic';c.globalAlpha*=a;c.fillStyle=PAL[color]||color;c.fillText(t,x,y);c.restore();return z},foil:(c,x,y,w,h,o)=>M.foil(c,x,y,w,h,{a:.4,...o})};
const L=T.lit||own,{cut,hole,line,dot,txt}=L,lt=(c,k=.3)=>mix(c,'#ffffff',k),dk=(c,k=.3)=>mix(c,'ink',k);
// a sprite painted on clear air: its silhouette and its shadow come from what was drawn
const bakeFree=([x0,y0,x1,y1],draw,o)=>{const LO=+(process.env.KIT_LO||1),res=(o.res||((x1-x0)*(y1-y0)>5e5?1:1.25))*LO,pad=10,cw=Math.ceil((x1-x0+pad*2)*res),ch=Math.ceil((y1-y0+pad*2)*res),f=createCanvas(cw,ch),c=f.getContext('2d');c.scale(res,res);c.translate(pad-x0,pad-y0);draw(c,o);c.setTransform(1,0,0,1,0,0);c.globalAlpha=o.tex??.42;c.globalCompositeOperation='source-atop';c.fillStyle=c.createPattern(TEX,'repeat');c.fillRect(0,0,cw,ch);c.globalAlpha=1;
 const sh=[];if(o.shadow!==0){const k=.25/res;for(const b of[5,14,34]){const p=Math.ceil(b*.75),t=createCanvas(Math.ceil(cw*k)+p*2,Math.ceil(ch*k)+p*2),q=t.getContext('2d');q.filter=`blur(${b*.25}px)`;q.drawImage(f,p,p,cw*k,ch*k);q.filter='none';q.globalCompositeOperation='source-in';q.fillStyle='#030920';q.fillRect(0,0,t.width,t.height);sh.push({c:t,p:p*4,w:t.width*4,h:t.height*4})}}
 return{face:f,sh,x:x0-pad,y:y0-pad,w:cw/res,h:ch/res,b:{x:x0,y:y0,w:x1-x0,h:y1-y0}}};
const free=(box,draw,o={})=>{const n=S.paper(G.rect(box[0],box[1],box[2]-box[0],box[3]-box[1]),{px:0,py:0,lift:12,...o});n.bake=()=>n.sp||(n.sp=bakeFree(box,draw,n.o));return n};
const same=(n,m)=>{n.bake=()=>m.bake();return n};
const walk=(n,f)=>{if(n.kids)n.kids.forEach(k=>walk(k,f));if(n.shape||n.bake)f(n);return n};
const shadeAll=(n,v)=>walk(n,k=>{k.k.shade=[{t:-1e9,d:0,a:v,b:v,e:x=>x}]});
const shadeTo=(n,t,v,d=.5)=>walk(n,k=>k.to(t,{shade:v},d,'sine'));
const jolt=(n,t,a=2,k=6,d=.07)=>{for(let i=0;i<k;i++)n.to(t+i*d,{rot:(i%2?-1:1)*a*(1-i/k)},d,'sine');n.to(t+k*d,{rot:0},d,'sine');return n};
// a set is one opaque picture; its children draw in the order they are added
const set=(order,o={})=>S.group({z:0,order,...o});
const FULL=(m=170)=>G.rect(-m,440,1080+2*m,1060);

// ---------- light ----------
const disc=(color,stops)=>{const cv=createCanvas(256,256),c=cv.getContext('2d'),g=c.createRadialGradient(128,128,0,128,128,128),q=hex(color);for(const[o,a]of stops)g.addColorStop(o,rgb(q,a));c.fillStyle=g;c.fillRect(0,0,256,256);return cv};
const DISC={},discOf=c=>DISC[c]||(DISC[c]=disc(c,[[0,.95],[.28,.52],[.62,.15],[1,0]]));
// warm pool that breathes with its flame (screen). animate g 0-1
const pool=(o={})=>{const r=o.r||500,cv=discOf(o.color||'#ff9a3c'),N=noise1((o.seed||1)*5+2),n=S.dyn((x,t)=>{const f=1+(N(t*5.3)*.1+N(t*13)*.05)*(o.fl??1),a=clamp(f*n.get('g',t));if(a<.01)return;x.globalAlpha*=a;x.globalCompositeOperation='screen';const s=r*(1+N(t*3.1+7)*.03);x.drawImage(cv,-s,-s*(o.ry||1),2*s,2*s*(o.ry||1));x.globalCompositeOperation='source-over'},{...o,a:o.a||1});n.set(-1e9,{g:o.a??.5});return n};
// dusk that falls off away from the light (multiply)
const VEIL={};
const veil=(o={})=>{const col=o.color||'#232650',wm=o.warm||'#fff1d8',md=o.ember||mix('#ffffff',col,.62),key=[col,wm,md,o.in??.2,o.mid??.5].join(),r=o.r||1300,ry=r*(o.ry||1),cv=VEIL[key]||(VEIL[key]=(()=>{const c0=createCanvas(256,256),c=c0.getContext('2d'),g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#fffaf0');g.addColorStop(o.in??.2,wm);g.addColorStop(o.mid??.5,md);g.addColorStop(1,col);c.fillStyle=g;c.fillRect(0,0,256,256);return c0})());
 const n=S.dyn((x,t)=>{const a=clamp(n.get('g',t));if(a<.01)return;x.save();x.beginPath();x.rect(-170-(o.x||0),440-(o.y||0),1420,1060);x.clip();x.globalAlpha*=a;x.globalCompositeOperation='multiply';x.fillStyle=col;const Q=3000;x.fillRect(-Q,-Q,2*Q,Q-ry+1);x.fillRect(-Q,ry-1,2*Q,Q);x.fillRect(-Q,-ry,Q-r+1,2*ry);x.fillRect(r-1,-ry,Q,2*ry);x.drawImage(cv,-r,-ry,2*r,2*ry);x.restore()},{...o,a:o.a||1});n.set(-1e9,{g:o.a??1});return n};

// ---------- the flame: six sheets of paper, cut again for every frame ----------
const curveC=pts=>{const n=pts.length,o=[];for(let i=0;i<n;i++){const b=pts[i],c=pts[(i+1)%n],a=b[2]?b:pts[(i-1+n)%n],d=c[2]?c:pts[(i+2)%n],N=Math.max(3,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/6));for(let k=0;k<N;k++){const t=k/N,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}return o};
const SIL=[[0,-.004],[.075,.006],[.16,.05],[.236,.13],[.27,.235],[.256,.34],[.216,.425],[.205,.49],[.272,.615,1],[.166,.57],[.122,.61],[.098,.69],[.093,.79],[.09,.89],[.05,1,1],[.02,.9],[-.014,.8],[-.052,.705],[-.09,.65],[-.12,.69],[-.166,.785,1],[-.163,.68],[-.168,.585],[-.2,.485],[-.244,.385],[-.264,.27],[-.236,.14],[-.16,.05],[-.075,.006]];
const LAY=[['#7e1b1f','#a92a24',1,1,0],['#cf3f27','#e25a2b',.8,.84,.02],['#ef7429','#f59334',.6,.67,.035],['#f8ab36','#fbc552',.42,.51,.05],['#fddb7b','#fff0b4',.27,.36,.065],['#fffaf0','#fff6df',.14,.2,.08]];
const flamePts=(t,h,w,k,seed,tipA=.1)=>{const[,,sw,sh,up]=LAY[k],N=noise1(seed*13+k*7+1),N2=noise1(seed*29+k*11+3),q=[];for(const[x,y,c]of SIL){const am=Math.pow(clamp(y),1.35),sway=(Math.sin(t*3.1-y*2.6+seed+k*.8)*.05+N(t*2.1+y*.7+k)*.07)*am*(1-k*.07),lick=c?1+N2(t*2.6+x*9+k*3)*(y>.95?tipA:.1):1+N2(t*1.7+y*3)*.03;q.push([(x*sw*(1+N(t*1.4+5)*.05)+sway)*w*1.75,-(up+y*sh*lick)*h,c])}return curveC(q)};
// animate h (height in px above the wick) and on (0-1)
const flame=(o={})=>{const seed=o.seed||1,n=S.dyn((c,t)=>{const h=n.get('h',t),w=n.get('w',t)||h*.6,on=clamp(n.get('on',t));if(h<5||on<=.01)return;const al=c.globalAlpha,m=c.getTransform(),kk=Math.hypot(m.a,m.b)||1;
 for(let k=0;k<LAY.length;k++){const Y=LAY[k];if(k&&h*Y[3]<11)continue;
  const p=flamePts(t,h,w,k,seed,o.tipA),top=Math.min(...p.map(v=>v[1]));
  c.save();c.globalAlpha=al*on;const z=Math.min(1,h/260);c.shadowColor=k?'rgba(60,6,10,.5)':'rgba(20,2,12,.55)';c.shadowBlur=(k?9:16)*kk*z;c.shadowOffsetX=(k?2.5:5)*kk*z;c.shadowOffsetY=(k?4:8)*kk*z;const g=c.createLinearGradient(0,0,0,top);g.addColorStop(0,Y[1]);g.addColorStop(.55,Y[0]);g.addColorStop(1,k<2?mix(Y[0],'#4a0f16',.4):Y[1]);c.fillStyle=g;trace(c,[p]);c.fill();c.restore();
  c.save();trace(c,[p]);c.clip();c.globalAlpha=al*on*(.3-k*.035);c.fillStyle=c.createPattern(TEX,'repeat');c.fillRect(-w,top-20,2*w,-top+40);
  c.globalAlpha=al*on;c.lineJoin='round';const e=Math.min(1,h/200);c.lineWidth=4*e;c.translate(1.3*e,1.8*e);trace(c,[p]);c.strokeStyle=`rgba(255,240,205,${k<2?.55:.75})`;c.stroke();c.translate(-2.6*e,-3.6*e);trace(c,[p]);c.strokeStyle='rgba(60,6,8,.28)';c.stroke();
  if(k<4&&h*Y[3]>90){c.translate(1.3*e,1.8*e);for(const[q,a]of[[.93,.3],[.865,.2]]){const l=p.map(([x,y])=>[x*q,y*q-h*Y[4]*(1-q)-h*.012]);c.lineWidth=Math.max(1,h*.0035);trace(c,[l]);c.strokeStyle=`rgba(70,8,10,${a})`;c.stroke();c.translate(.9,1.2);trace(c,[l]);c.strokeStyle=`rgba(255,236,190,${a})`;c.stroke();c.translate(-.9,-1.2)}}
  c.restore()}
 const N=o.embers??Math.round(clamp(h/42,0,12));if(N&&!o.calm){const r=rng(seed*77+5);for(let i=0;i<N;i++){const life=1.3+r()*1.1,per=life+r()*.8,ph=r()*per,x0=(r()-.5)*w*.6,dx=(r()-.5)*w*.95,sz=(2.6+r()*5.5)*Math.min(1.5,Math.max(.55,h/300)),sp=r()*6,u=(((t+ph)%per)+per)%per/life;if(u>1)continue;c.save();c.globalAlpha=al*on*Math.min(1,u*6)*(1-u*u);c.translate(x0+dx*u+Math.sin(u*7+sp)*h*.035,-h*(.5+u*.9)-u*20);c.rotate(sp+u*5);c.fillStyle=mix('#ffe08a',mix('#e4572a','#4a1418',clamp(u*2-1)),clamp(u*1.6));c.beginPath();c.moveTo(-sz,-sz*.5);c.lineTo(sz*.8,-sz*.7);c.lineTo(sz,sz*.45);c.lineTo(-sz*.7,sz*.6);c.closePath();c.fill();c.restore()}}
},o);n.set(-1e9,{h:o.h??420,w:o.w??0,on:o.on??1});return n};
// curls of vellum smoke that unroll upward, widen and thin out
const smoke=(o={})=>{const n=S.dyn((c,t)=>{const u=(t-n.t0)/(o.d||1.6);if(u<=0||u>=1)return;const H=o.h||240,m=c.getTransform(),kk=Math.hypot(m.a,m.b)||1;for(let j=0;j<3;j++){const p=[],lead=clamp(u*1.9-j*.1),tail=clamp(u*1.6-.62-j*.06);if(lead-tail<.03)continue;for(let i=0;i<=34;i++){const v=lerp(tail,lead,i/34);p.push([Math.sin(v*8.4+j*2.1-u*2.6)*(5+v*38)*(H/260)+(j-1)*v*26,-v*H-u*24])}c.save();c.globalAlpha*=.62*Math.pow(1-u,.8)*(j===1?1:.8);c.shadowColor='rgba(20,8,18,.45)';c.shadowBlur=9*kk;c.shadowOffsetX=3*kk;c.shadowOffsetY=6*kk;const g=c.createLinearGradient(0,0,0,-H);g.addColorStop(0,['#f3e3c8','#fff6e2','#e2d7cb'][j]);g.addColorStop(1,['#b9bccb','#d9dbe4','#a9aec2'][j]);c.fillStyle=g;trace(c,G.strip(p,v=>(H/260)*lerp(7,17,v)*Math.pow(Math.sin(Math.PI*clamp(v,.02,.98)),.7)));c.fill();c.restore()}},{...o});n.show(o.t||0);n.hide((o.t||0)+(o.d||1.6));return n};

// ---------- the upper jaw, cut open between canine and midline ----------
D.canine='M-62 -40 C-84 -104 -108 -186 -110 -246 C-112 -272 -98 -286 -78 -296 C-48 -312 -22 -336 -4 -346 C2 -350 10 -349 17 -343 C38 -322 66 -304 92 -290 C108 -280 112 -266 110 -248 C106 -186 84 -104 62 -40 C74 44 70 148 54 238 C42 304 26 356 6 370 C-4 378 -12 370 -20 352 C-46 296 -62 220 -68 140 C-74 72 -72 12 -62 -40Z';
D.canineDentin='M-56 -40 C-72 -98 -92 -168 -92 -226 C-92 -246 -78 -252 -60 -262 C-38 -276 -18 -298 0 -304 C18 -298 42 -274 66 -260 C84 -250 94 -242 92 -224 C90 -168 70 -96 56 -40 C68 44 64 146 48 232 C36 296 20 344 4 356 C-12 342 -38 282 -60 140 C-66 72 -66 10 -56 -40Z';
D.caninePulp='M-20 -70 C-30 -112 -38 -158 -34 -196 C-26 -222 -10 -240 0 -248 C10 -240 28 -220 34 -196 C38 -158 30 -112 20 -70 C20 14 16 130 9 220 C7 264 5 300 2 334 C-3 300 -8 240 -12 150 C-17 56 -20 4 -20 -70Z';
const KINDS={incisor:{cej:42,hw:106,tip:-331,edge:317},canine:{cej:46,hw:110,tip:-371,edge:347},premolar:{cej:58,hw:121,tip:-342,edge:307}};
const denseP=(p,step)=>{const q=[...p,p[0]],A=[0];for(let i=1;i<q.length;i++)A.push(A[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const Z=A[A.length-1],n=Math.round(Z/step),o=[];let j=1;for(let i=0;i<n;i++){const d=Z*i/n;while(A[j]<d)j++;const u=(d-A[j-1])/((A[j]-A[j-1])||1);o.push([lerp(q[j-1][0],q[j][0],u),lerp(q[j-1][1],q[j][1],u)])}return o};
const normals=p=>{let A=0;const n=p.length;for(let i=0;i<n;i++){const q=p[(i+1)%n];A+=p[i][0]*q[1]-q[0]*p[i][1]}const g=A>0?1:-1;return p.map((v,i)=>{const a=p[(i-1+n)%n],b=p[(i+1)%n],Q=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[g*(b[1]-a[1])/Q,-g*(b[0]-a[0])/Q]})};
const inside=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
// the ligament: one row of short, even, parallel bundles, each tied to the root at one end and to the bone at the other
const ligament=(c,out,gap,{step=15,w=9,skip=()=>false,tilt=.55,ground=['#a9594c','#7a3630'],col=['#f2bba4','#eaa891','#e59d87'],depth=6}={})=>{const sp=[G.offset([out],gap)[0]];hole(c,sp,{color:ground[0],to:ground[1],depth,rough:.1});
 c.save();trace(c,sp);c.clip();const o=denseP(out,step),n=normals(o),h=w/2,e=h*1.4;o.forEach((p,i)=>{if(skip(p))return;const v=n[i],x=-v[1],y=v[0],k=tilt*gap*Math.abs(v[0]),A=[p[0]-v[0]*3,p[1]-v[1]*3],Z=[p[0]+v[0]*(gap+3),p[1]+v[1]*(gap+3)+k],m=[(A[0]+Z[0])/2,(A[1]+Z[1])/2],f=(d,u,s)=>{c.fillStyle=s;c.beginPath();c.moveTo(A[0]-x*e+d,A[1]-y*e+u);c.quadraticCurveTo(m[0]-x*h*.6+d,m[1]-y*h*.6+u,Z[0]-x*e+d,Z[1]-y*e+u);c.lineTo(Z[0]+x*e+d,Z[1]+y*e+u);c.quadraticCurveTo(m[0]+x*h*.6+d,m[1]+y*h*.6+u,A[0]+x*e+d,A[1]+y*e+u);c.closePath();c.fill()};
  f(w*.14,w*.24,'rgba(58,12,14,.4)');f(0,0,col[(i*5)%3])});c.restore()};
// a hollow in the bone with one source of heat: every ply is cut closer to the place where the root opens into it
const HEAT=[['#6e1d1a','#3e0f13'],['#93291f','#5f1717'],['#b8402b','#84261e'],['#d9663c','#aa4128'],['#f29a56','#d66c38'],['#ffd084','#f3a24e']],DULL=[['#651d1b','#3b0f13'],['#84291f','#541716'],['#a23c2d','#6f221e'],['#bb5641','#8a3329']];
const emberP=(c,cx,cy,r,fx,fy,{seed=6,cool=false,ry=.95}={})=>{const e=k=>G.tf(G.blob(0,0,r,r*ry,{seed,amp:.1}),{x:cx,y:cy,s:k}),b=k=>G.tf(G.blob(0,0,r,r*ry,{seed,amp:.1}),{x:cx+(fx-cx)*(1-k),y:cy+(fy-cy)*(1-k),s:k});
 cut(c,e(1.25),{color:'#e8c890',to:'#c9995a',lift:7,rough:.6});cut(c,e(1.12),{color:'#fbeccb',to:'#e6c690',lift:5,rough:.5});
 (cool?DULL:HEAT).forEach(([p,q],i)=>hole(c,b((cool?[1,.76,.53,.31]:[1,.81,.63,.46,.3,.16])[i]),{color:p,to:q,depth:[15,8,7,6,5,4][i],rough:.35}))};
const ember=o=>free([-o.r*1.5,-o.r*1.5,o.r*1.5,o.r*1.5],c=>emberP(c,0,0,o.r,o.fx,o.fy,o),{lift:3,res:1.8,tex:.3,...o});
// teeth: [{k,x,edge(y of the incisal edge),s,p(pulp),les(radius of the hollow at the tip)}] from left to right
const upperJaw=(teeth,o={})=>{const g=S.group({}),P={teeth:[]},x0=-150,x1=1230,top=o.top??430;
 for(const q of teeth){const k=KINDS[q.k];q.y=q.edge-k.edge*q.s;q.tip=[q.x-4*q.s,q.y+k.tip*q.s];q.out=denseP(G.tf(G.svg(D[q.k]),{x:q.x,y:q.y,sx:q.s,sy:-q.s})[0],7);q.cej=q.y+k.cej*q.s;q.hw=k.hw*q.s}
 const mid=teeth.slice(0,-1).map((a,i)=>{const b=teeth[i+1];return{x:(a.x+a.hw+b.x-b.hw)/2,y:(a.cej+b.cej)/2,s:(a.s+b.s)/2}}),line2=(fT,fM)=>{const p=[[x0-60,fT(teeth[0])]];teeth.forEach((q,i)=>{p.push(...fT(q,1));if(mid[i])p.push(...fM(mid[i]))});p.push([x1+60,fT(teeth[teeth.length-1])]);return G.smooth(p,false)[0]};
 const crest=line2((q,f)=>f?[[q.x-q.hw*.5,q.cej-50*q.s],[q.x,q.cej-56*q.s],[q.x+q.hw*.5,q.cej-50*q.s]]:q.cej-56*q.s,m=>[[m.x,m.y-20*m.s]]),
  margin=line2((q,f)=>f?[[q.x-q.hw*.62,q.cej+26*q.s],[q.x,q.cej+4*q.s],[q.x+q.hw*.62,q.cej+26*q.s]]:q.cej+4*q.s,m=>[[m.x-9*m.s,m.y+104*m.s],[m.x,m.y+126*m.s],[m.x+9*m.s,m.y+104*m.s]]);
 const yAt=(l,x)=>{for(let i=1;i<l.length;i++)if(l[i][0]>=x){const a=l[i-1],b=l[i];return lerp(a[1],b[1],clamp((x-a[0])/((b[0]-a[0])||1)))}return l[l.length-1][1]};
 const dist=(x,y)=>{let d=1e9;for(const q of teeth){if(Math.abs(q.x-x)>q.hw+120)continue;if(inside(q.out,x,y))return 0;for(let i=0;i<q.out.length;i+=2)d=Math.min(d,Math.hypot(q.out[i][0]-x,q.out[i][1]-y))}return d};
 const shape=[[[x0,top],[x1,top],...crest.slice().reverse().filter(p=>p[0]>x0&&p[0]<x1),[x0,crest[0][1]]]];
 P.bone=S.paper(shape,{color:'bone',to:mix('bone','marrow',.45),lift:26,thick:5,res:1.05,plies:0,tex:.4,paint:c=>{
  const nz=noise1(o.seed||7),les=teeth.filter(q=>q.les);
  M.trabecle(c,shape,{seed:o.seed||11,pitch:52,open:.95,strut:.2,mid:'#ad7a42',mid2:'#7c4c28',deep:'#5a2f1c',keep:([x,y])=>y<yAt(crest,x)-46&&dist(x,y)>31&&les.every(q=>Math.hypot(x-q.tip[0],y-q.tip[1]+q.les*.34)>q.les*1.28+3)});
  // cortical crest in three stepped plates
  const X=[];for(let x=x0-20;x<=x1+20;x+=12)X.push(x);[[42,'#dab377','#c89c5e',5],[29,'#ecd09c','#dcb87f',4],[15,'#f8e8c6','#ecd2a2',4]].forEach(([h,a,b,l],i)=>cut(c,[[...X.map(x=>[x,yAt(crest,x)+5]),...X.slice().reverse().map(x=>[x,yAt(crest,x)-h-nz(x/36+i*9)*h*.22])]],{color:a,to:b,lift:l,rough:.4}));
  for(const q of les)emberP(c,q.tip[0],q.tip[1]-q.les*.34,q.les,q.tip[0],q.tip[1]-4);
  for(const q of teeth){const off=d=>[G.offset([q.out],d)[0].filter(p=>p[1]<yAt(crest,p[0])+8)];if(!q.les||1){const cl=c.save();c.beginPath();c.rect(x0,top,x1-x0,2000);if(q.les){c.moveTo(q.tip[0]+q.les*1.02,q.tip[1]-q.les*.34);c.arc(q.tip[0],q.tip[1]-q.les*.34,q.les*1.02,0,TAU)}c.clip('evenodd');
   cut(c,off(24),{color:'#e2be86',to:'#c89a5c',lift:6,rough:.5});cut(c,off(17),{color:'#fdf0d2',to:'#ecd2a2',lift:4,rough:.4});ligament(c,q.out,10,{step:9.5,w:5.6,depth:4,skip:p=>p[1]>yAt(crest,p[0])+6});c.restore()}}
 }});
 // gum: mucosa, attached gum and a pale free margin, stippled like orange peel
 const gx=margin.filter(p=>p[0]>x0-30&&p[0]<x1+30),up=(x,h)=>yAt(crest,x)-h-10*Math.sin(x/47)-6*Math.sin(x/19),gs=[[...gx,...gx.slice().reverse().filter((_,i)=>i%3===0).map(p=>[p[0],up(p[0],62)])]];
 P.gum=S.paper(gs,{color:'gum',to:mix('gum','pulp',.3),lift:14,thick:5,res:1.05,plies:0,tex:.35,paint:c=>{const b=G.bbox(gs),gr=c.createLinearGradient(0,b.y,0,b.y+b.h);gr.addColorStop(0,'#a94455');gr.addColorStop(.5,'#d8838e');gr.addColorStop(1,'#eba3aa');c.fillStyle=gr;c.fillRect(b.x-9,b.y-9,b.w+18,b.h+18);
  const r=rng(5);for(let i=0;i<34;i++){const x=lerp(x0,x1,(i+r()*.8)/34);M.vessels(c,{from:[x,up(x,60)],dir:90+(r()-.5)*50,len:40+r()*24,w:3.2,depth:3,seed:i+3,color:i%3===2?'#5a6fb4':'#8e2233',a:.7,lift:1})}
  const band=(a,b2)=>[[...gx.map(p=>[p[0],p[1]-a]),...gx.slice().reverse().filter((_,i)=>i%2===0).map(p=>[p[0],b2(p)])]];
  cut(c,band(0,p=>Math.min(up(p[0],20),p[1]-26)),{color:'#e9a0a8',to:'#d67d8a',lift:5,rough:.5,paint:q=>{for(let i=0;i<5200;i++){const x=lerp(x0,x1,r()),y=lerp(b.y+30,b.y+b.h,r()),k=1.1+r()*1.1;q.fillStyle='rgba(134,38,58,.32)';q.beginPath();q.ellipse(x,y,k*1.25,k,0,0,7);q.fill();q.fillStyle='rgba(255,232,230,.5)';q.beginPath();q.ellipse(x+.8,y+1.2,k*.9,k*.55,0,0,7);q.fill()}}});
  cut(c,band(0,p=>p[1]-15),{color:'#f8c4c6',to:'#ea9ea8',lift:4,rough:.3})}});
 g.add(P.bone,P.gum);teeth.forEach(q=>{const t=K.tooth(S,{kind:q.k,upper:true,x:q.x,y:q.y,s:q.s,pulp:q.p||'pulp'});P.teeth.push(t);g.add(t)});
 g.parts=P;g.t=teeth;return g};

// ================= b1: the sore tooth is already alight =================
S.opts.backdrop=[2,0,1];S.opts.glowAt=[846,640];S.world('house');
const HX=866,row1=()=>[{k:'premolar',x:28,edge:1378,s:.88},{k:'premolar',x:238,edge:1380,s:.9},{k:'canine',x:446,edge:1396,s:.93},{k:'incisor',x:646,edge:1370,s:.87},{k:'incisor',x:HX,edge:1388,s:1.03,p:'red',les:136},{k:'incisor',x:1092,edge:1388,s:1.03}];
const s1=set(12),mouth=S.paper(FULL(),{color:'#1c1330',to:'#120d24',lift:0,thick:0,rim:0,rough:0,shadow:0,grainy:false}),J1=upperJaw(row1()),h1=J1.t[4],hero1=J1.parts.teeth[4];
s1.add(mouth,J1);
const V1=veil({x:HX-6,y:690,r:1180,ry:1,color:'#4a5292',warm:'#fff1d6',ember:'#a8a0c8',in:.17,mid:.46,a:1}),P1=pool({x:HX,y:690,r:560,a:.5,seed:1}),R1=pool({x:h1.tip[0],y:h1.tip[1]-10,r:250,a:.5,color:'#ff3b2c',seed:4});
s1.add(V1,P1,R1);
const F1=flame({x:h1.tip[0],y:h1.tip[1]+16,h:440,w:250,seed:1,order:195,z:0}),HL=pool({x:HX+4,y:470,r:430,a:.34,seed:1,order:194,fl:.6});
// embers rise when the flame surges
{const t=at('b1','flare-up?')-.08;F1.to(t,{h:566,w:268},.34,'out').to(t+.34,{h:474,w:254},.8,'spring');P1.to(t,{g:.85},.25,'out').to(t+.3,{g:.55},.8,'sine');HL.to(t,{g:.6},.25,'out').to(t+.3,{g:.38},.8,'sine');S.sfx(t,'whoosh',.8);
 const u=at('b1','already')-.05,v=at('b1','hurts')-.05;jolt(hero1,u,1.5,7,.07);R1.to(u,{g:1,},.22,'out').to(u+.3,{g:.6},.3,'sine').to(v,{g:1.15},.2,'out').to(v+.3,{g:.75},.4,'sine');F1.to(v,{h:548,w:266},.26,'out').to(v+.26,{h:484,w:254},.7,'spring');S.sfx(v,'thud',.6);
 S.cam.to(at('b1','More'),{s:1.05,x:22,y:-20},2.4,'sine')}
S.headline('b1',{sub:'What raises the risk, and what helps'});
S.coverAt=B.b1.t1-.35;S.coverCam={s:1,x:40,y:60};

// ================= b2: a votive stand of one hundred teeth, three of them alight =================
const T2=B.b2.t0,tBack=at('b2','patients')-.12;
const s2=set(14);
// night wall of cut stone with a tall pointed arch, moonlight falling in from the left
const archP=(x0,x1,yb,yt,k=1)=>`M${x0} ${yb} L${x0} ${yt+230*k} C${x0} ${yt+110*k} ${lerp(x0,x1,.28)} ${yt+30*k} ${(x0+x1)/2} ${yt} C${lerp(x0,x1,.72)} ${yt+30*k} ${x1} ${yt+110*k} ${x1} ${yt+230*k} L${x1} ${yb}Z`;
const stoneWall=(c,b,{seed=3,col='#22305a',joint='#0d1530',h=74}={})=>{const r=rng(seed);for(let y=b.y,j=0;y<b.y+b.h;y+=h,j++){for(let x=b.x-(j%2)*70;x<b.x+b.w;){const w=120+r()*90;cut(c,G.rrect(x+3,y+3,w-6,h-6,9),{color:mix(col,r()>.5?'#2d3f73':'#1a2650',r()*.7),to:mix(col,'#101a38',.55),lift:3,rough:1,rim:.5});x+=w}}};
const wall2=S.paper(FULL(),{color:'#17224a',to:'#0e1630',lift:0,thick:0,rim:0,rough:0,shadow:0,plies:0,grainy:false,res:1,paint:c=>{stoneWall(c,{x:-170,y:440,w:1420,h:1060});
 for(const[k,col,t2]of[[0,'#33477f','#1d2b56'],[26,'#22336a','#152148'],[50,'#141f45','#0b1330']])cut(c,archP(60+k,1020-k,1600,560+k*.9),{color:col,to:t2,lift:9,rough:.8});
 hole(c,archP(132,948,1600,626),{color:'#2b4684',to:'#0a1230',depth:26,rough:.6});
 // a lancet window high in the niche lets the moon in
 for(const x of[420,540,660]){hole(c,archP(x-36,x+36,840,646,.32),{color:'#6485cc',to:'#2f4c92',depth:8,rough:.3});line(c,[[x,664],[x,838]],{color:'#0d1733',w:5});line(c,[[x-34,760],[x+34,760]],{color:'#0d1733',w:4})}
 c.save();c.globalCompositeOperation='screen';for(const x of[420,540,660]){const g=c.createLinearGradient(x,680,x+360,1400);g.addColorStop(0,'rgba(150,186,246,.30)');g.addColorStop(1,'rgba(120,160,235,0)');c.fillStyle=g;c.beginPath();c.moveTo(x-34,700);c.lineTo(x+34,700);c.lineTo(x+470,1420);c.lineTo(x+250,1420);c.closePath();c.fill()}c.restore()}});
s2.add(wall2);
// ten tiers of ten: rows overlap like seats in a theatre; each row is one baked sheet
const OUT=G.svg(D.incisor),DEN=G.svg(D.incisorDentin),PUL=G.svg(D.incisorPulp);
const mini=(c,x,y,s,o)=>{const f=q=>G.tf(q,{x,y:y-316*s,sx:s,sy:-s});cut(c,f(OUT),{color:o.o,to:o.o2,lift:3.4,rough:.25,th:1.6});c.save();c.beginPath();c.moveTo(x-140*s,y-262*s);c.quadraticCurveTo(x,y-300*s,x+140*s,y-262*s);c.lineTo(x+140*s,y+20);c.lineTo(x-140*s,y+20);c.closePath();c.clip();cut(c,f(OUT),{color:o.e,to:o.e2,lift:0,rough:.25,th:0});c.restore();hole(c,f(DEN),{color:o.d,to:o.d2,depth:2.2,rough:.1});hole(c,f(PUL),{color:o.p,depth:1.6,rough:0})};
const COLD={o:'#9fb3de',o2:'#6379ac',e:'#eaf1ff',e2:'#a9bbe2',d:'#8599c6',d2:'#5b70a2',p:'#1d2a50'},WARM={o:'#ffdf9f',o2:'#d08d3c',e:'#fffaf0',e2:'#f3cf96',d:'#f3cf8c',d2:'#c98d44',p:'#7e2a22'};
const TIER=[...Array(10)].map((_,k)=>{const u=k/9,s=lerp(.158,.236,u),gap=lerp(76,101,u);return{y:lerp(896,1336,Math.pow(u,1.1)),s,gap,x:540+(k%2?1:-1)*gap*.25}}),spot=(k,i)=>[TIER[k].x+(i-4.5)*TIER[k].gap,TIER[k].y];
const LIT=[[8,7],[4,2],[6,4]],tL=[at('b2','three')-.06,at('b2','three')+.3,at('b2','three')+.62];
TIER.forEach((q,k)=>{const w=q.gap*5+34,hT=646*q.s,row=free([-w-30,-hT-8,w+30,k===9?122:64],c=>{
  cut(c,G.poly([[-w+16,-15],[w-16,-15],[w,10],[-w,10]]),{color:'#6a7fb4',to:'#3f538a',lift:0,rough:.4,th:0});cut(c,G.rrect(-w,8,2*w,k===9?110:50,3),{color:'#30427a',to:'#17224a',lift:3,rough:.5});cut(c,G.rect(-w-4,6,2*w+8,5),{color:'#a67c34',to:'#6f5226',lift:2,rough:.2});
  for(let i=0;i<10;i++)if(!LIT.some(([a,b])=>a===k&&b===i))mini(c,(i-4.5)*q.gap,0,q.s,COLD)},{x:q.x,y:q.y,lift:10,res:1.1,tex:.35});
 s2.add(row);row.from(T2-.34+k*.022,{y:'+='+(260+k*36)},.62,'soft');
 LIT.forEach(([a,b],j)=>{if(a!==k)return;const[x,y]=spot(a,b),base=o=>free([-32,-160,32,6],c=>mini(c,0,0,q.s,o),{x,y,lift:6,res:1.6});const cold=base(COLD),warm=base(WARM);for(const n of[cold,warm]){n.from(T2-.34+k*.022,{y:'+='+(260+k*36)},.62,'soft');s2.add(n)}warm.set(-1e9,{a:0}).to(tL[j],{a:1},.2)})});
const V2=veil({x:560,y:1050,r:1000,ry:.92,color:'#1a2148',warm:'#ffffff',ember:'#8f9ccb',in:.18,mid:.55,a:.9});s2.add(V2);
const F2=LIT.map(([a,b],j)=>{const[x,y]=spot(a,b),tip=y-646*TIER[a].s,h=lerp(104,150,a/9),p=pool({x,y:tip-10,r:330,a:0,seed:j+2,color:'#ff8a2e'});s2.add(p);p.to(tL[j],{g:1.15},.16,'out').to(tL[j]+.2,{g:.86},.6,'sine');const f=j?flame({x,y:tip+7,h:0,seed:j+5}):null;if(f){s2.add(f);f.to(tL[j],{h:h*1.35},.2,'out').to(tL[j]+.2,{h},.6,'spring')}return{x,y:tip+7,h}});
// the hero flame leaves the jaw, shrinks and lands on the first wick
F1.to(T2-.3,{x:F2[0].x,y:F2[0].y,h:F2[0].h,w:F2[0].h*.62},tL[0]-T2+.3,'io');HL.to(T2-.35,{g:0},.3);tL.forEach((t,j)=>S.sfx(t,j?'pop':'whoosh',.5));
s2.from(T2-.36,{y:'+=1060'},.52,'out');s1.hide(T2+.2);HL.hide(T2+.2);S.sfx(T2-.3,'slide',.6);
// the count, cut from the same gold and cream as the stand
const N2=[S.text('3',{x:176,y:706,size:168,color:'yellow',to:'gold2',order:30,lift:14}),S.text('in 100',{x:420,y:716,size:118,color:'enamel',order:30,lift:12}),S.text('root canals',{x:760,y:733,size:52,weight:600,color:'enamel',order:30,lift:8})];
s2.add(...N2);
N2[0].from(tL[0],{s:.3,rot:-14,a:0},.45,'back');N2[1].from(at('b2','hundred')-.1,{y:'+=60',a:0},.4,'back');N2[2].from(at('b2','root')-.05,{x:'+=80',a:0},.4,'soft');
S.cam.to(T2-.3,{s:1,x:0,y:0},.5,'io');S.cam.to(T2+.5,{s:1.035,y:6},2.4,'sine');
F1.hide(tL[0]+.12);
// from here on the same flame burns inside the stand's own layer
const F1b=flame({x:F2[0].x,y:F2[0].y,h:F2[0].h,w:F2[0].h*.62,seed:1,order:16,z:0});F1b.show(tL[0]+.12);

// ---------- the same night, a door opens: back, unplanned ----------
const s2b=set(20),DX=[214,866],DY=596;
const wall2b=S.paper(FULL(),{color:'#161f42',to:'#0c1329',lift:0,thick:0,rim:0,rough:0,shadow:0,plies:0,grainy:false,res:1,paint:c=>{stoneWall(c,{x:-170,y:440,w:1420,h:1060},{seed:9,col:'#1d2a56',h:92});
 for(const[k,a,b2]of[[74,'#7b5424','#4a3014'],[50,'#b98330','#7d5520'],[26,'#8f6328','#5d3e18']])cut(c,G.rect(DX[0]-k,DY-k,DX[1]-DX[0]+2*k,1000),{color:a,to:b2,lift:8,rough:.5});
 hole(c,G.rect(DX[0],DY,DX[1]-DX[0],1000),{color:'#ffce73',to:'#e07f2e',depth:20,rough:.3,paint:q=>{const g=q.createRadialGradient(540,900,40,540,960,620);g.addColorStop(0,'#fff6d8');g.addColorStop(.35,'#ffd885');g.addColorStop(.75,'#f0a044');g.addColorStop(1,'#b85f22');q.fillStyle=g;q.fillRect(0,400,1080,1200);
  // the street behind: gables, lit windows and one lamp
  const r=rng(15),gab=(x,w,y,a,b2,lf)=>{cut(q,G.poly([[x,1500],[x,y+54],[x+w*.2,y+54],[x+w*.2,y+27],[x+w*.35,y+27],[x+w*.35,y],[x+w*.65,y],[x+w*.65,y+27],[x+w*.8,y+27],[x+w*.8,y+54],[x+w,y+54],[x+w,1500]]),{color:a,to:b2,lift:lf,rough:.4,paint:p=>{for(let j=0;j<9;j++)for(let i=0;i<Math.floor(w/42);i++){const X=x+13+i*42,Y=y+72+j*62;hole(p,G.rrect(X,Y,24,38,3),{color:r()>.35?'#fff3c4':'#a8601f',to:r()>.35?'#ffdf94':'#8a4c18',depth:3,rough:.1});line(p,[[X+12,Y],[X+12,Y+38]],{color:'#8a4f1c',w:2.4});line(p,[[X,Y+18],[X+24,Y+18]],{color:'#8a4f1c',w:2.4})}}})};
  gab(196,130,742,'#eeb25a','#c9792c',5);gab(700,200,690,'#e9a850','#c06f28',5);gab(312,128,812,'#f3bf6c','#d38a3a',6);gab(640,110,800,'#f3bf6c','#d38a3a',6);
  const lx=792;c.save();q.globalCompositeOperation='screen';const lg=q.createRadialGradient(lx,752,4,lx,752,150);lg.addColorStop(0,'rgba(255,250,214,.95)');lg.addColorStop(.3,'rgba(255,236,170,.4)');lg.addColorStop(1,'rgba(255,220,140,0)');q.fillStyle=lg;q.fillRect(lx-160,592,320,320);q.globalCompositeOperation='source-over';c.restore();
  cut(q,G.rrect(lx-5,796,10,700,3),{color:'#4a2c14',to:'#2a170a',cyl:'x',lift:5,rough:.2});cut(q,G.poly([[lx-22,722],[lx+22,722],[lx+14,790],[lx-14,790]]),{color:'#fffbe2',to:'#ffe9a0',lift:0,rough:.1,th:0});for(const d of[-1,0,1])line(q,[[lx+d*21,722],[lx+d*13,790]],{color:'#3a210e',w:3.4});cut(q,G.poly([[lx-28,724],[lx,694],[lx+28,724]]),{color:'#5a3618',to:'#321c0c',lift:4,rough:.2});cut(q,G.rrect(lx-17,788,34,10,3),{color:'#5a3618',lift:3,rough:.1});cut(q,G.ellipse(lx,692,6),{color:'gold',lift:2,rough:0})}})}});
s2b.add(wall2b);
// the patient, first only a shape against the light
const pat=K.person(S,{x:560,y:1440,s:1.24,skin:'tan',hair:'long',hairColor:'black',mood:'pain',clothes:'#3d5fae'});shadeAll(pat,.74);
const SK='#dba877',lump=free([6,-500,150,-330],c=>{cut(c,'M70 -468 C101 -464 127 -440 125 -406 C123 -377 100 -357 54 -358 C30 -361 22 -396 34 -424 C44 -447 56 -462 70 -468Z',{color:lt(SK,.12),to:dk(SK,.05),lift:0,rough:.3,th:4,paint:q=>{const g=q.createRadialGradient(90,-400,6,86,-398,60);g.addColorStop(0,'rgba(222,50,44,.6)');g.addColorStop(.55,'rgba(222,60,50,.3)');g.addColorStop(1,'rgba(222,58,48,0)');q.fillStyle=g;q.fillRect(0,-520,180,220);q.fillStyle='rgba(255,240,220,.16)';q.beginPath();q.ellipse(96,-442,17,6,.6,0,7);q.fill()}});
 // the inner side melts into the cheek
 c.globalCompositeOperation='destination-out';const g=c.createLinearGradient(30,0,92,0);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,-520,98,220);c.globalCompositeOperation='source-over'},{lift:0,shadow:0,px:60,py:-404});
pat.parts.head.kids.splice(1,0,(()=>{pat.parts.head.add(lump);return pat.parts.head.kids.pop()})());
s2b.add(pat);
const sore=pool({x:640,y:950,r:230,a:0,color:'#ff3326',seed:6});s2b.add(sore);
// the door leaf swings on its left hinge
const leaf=S.paper(G.rect(DX[0],DY,DX[1]-DX[0],1000),{px:DX[0],py:1000,color:'#2c4a8a',to:'#15254e',lift:26,thick:9,plies:0,res:1,paint:c=>{for(const[x,y,w,h]of[[258,640,250,300],[572,640,250,300],[258,990,250,420],[572,990,250,420]]){cut(c,G.rect(x-14,y-14,w+28,h+28),{color:'#3a5ca4',to:'#223a70',lift:5,rough:.5});hole(c,G.rect(x,y,w,h),{color:'#1c3163',to:'#142450',depth:9,rough:.4});cut(c,G.rect(x+24,y+24,w-48,h-48),{color:'#345498',to:'#223a72',lift:6,rough:.5})}
 cut(c,G.ellipse(832,1010,24),{color:'gold',lift:7,rough:.2});cut(c,G.ellipse(829,1005,12),{color:'#fff0b8',lift:1,rough:0});cut(c,G.rect(440,956,200,26),{color:'gold',lift:4,rough:.2});
 M.lines(c,[[[440,802],[540,706],[640,802]]],{color:'#e6d9b8',w:4});cut(c,G.ellipse(540,704,9),{color:'gold',lift:4,rough:0});cut(c,G.rrect(404,796,272,104,12),{color:'#c98d4a',to:'#8a5626',lift:12,rough:.5,th:4,paint:q=>{const N=noise1(3);for(let k=0;k<9;k++)M.lines(q,[[...Array(12)].map((_,i)=>[404+i*26,804+k*12+N(i*.4+k)*7])],{color:'#5d3614',w:1.6,a:.4})}});txt(c,'CLOSED',540,868,56,{color:'#fff6de',w:800,press:1})}});
s2b.add(leaf);leaf.set(-1e9,{flip:0});
// a brass bell on a spring above the door
const bell=S.group({x:306,y:652,s:1.05});bell.add(free([-120,-70,120,96],c=>{M.lines(c,[G.smooth([[-86,-64],[-60,-40],[-20,-52],[10,-34],[0,-6]],false)[0]],{color:'#6b431a',w:9});M.lines(c,[G.smooth([[-86,-66],[-60,-42],[-20,-54],[10,-36],[0,-8]],false)[0]],{color:'#f4ca5c',w:4});cut(c,G.ellipse(0,70,15),{color:'#8d5a16',lift:3,rough:.1});cut(c,'M-12 -14 L12 -14 C26 6 34 34 58 62 L-58 62 C-34 34 -26 6 -12 -14Z',{color:'brass',cyl:'x',lift:0,rough:.2,th:4});cut(c,G.rrect(-64,56,128,13,6),{color:'gold',cyl:'x',lift:3,rough:.1});cut(c,G.ellipse(0,-16,13,9),{color:'gold',lift:2,rough:.1})},{lift:16}));
s2b.add(bell);
const V2b=veil({x:560,y:940,r:1050,ry:.95,color:'#141a3a',warm:'#fff4dc',ember:'#c79a78',in:.3,mid:.6,a:.8});s2b.add(V2b);
s2b.from(tBack-.42,{x:'+=1240'},.5,'out');s2.hide(tBack+.12);F1b.hide(tBack+.1);S.sfx(tBack-.4,'slide',.6);
{const t=at('b2','back')-.12,u=at('b2','unplanned')-.05;leaf.to(t,{flip:97},.62,'soft');leaf.hide(t+.6);S.sfx(t,'whoosh',.6);
 for(const[v,a]of[[t+.18,15],[u,22]]){for(let i=0;i<9;i++)bell.to(v+i*.11,{rot:(i%2?-1:1)*a*(1-i/9)},.11,'sine');bell.to(v+.99,{rot:0},.12);S.sfx(v,'tick',.6)}
 pat.from(tBack-.42,{},.1).to(t+.1,{x:548,s:1.31},1.6,'soft');shadeTo(pat,t+.15,.4,.7);
 const p=at('b2','pain')-.08,q=at('b2','swelling')-.12;shadeTo(pat,p,.16,.5);sore.to(p,{g:.95},.25,'out').to(p+.3,{g:.6},.4,'sine').to(q,{g:.85},.4,'sine');jolt(pat.parts.head,p,2.4,6,.07);S.sfx(p,'thud',.5);
 lump.set(-1e9,{s:.42,a:0}).to(q,{a:1},.12).to(q,{s:1.12},.6,'back').to(q+.6,{s:1.02},.4,'sine');pat.parts.armR.to(q,{rot:'-=5',x:'+=10'},.5,'soft');S.sfx(q,'pop',.5);
 S.cam.to(t,{s:1.1,x:14,y:-14},2.6,'sine')}

// ================= b3 and b4: two niches in the bone, one scale =================
const U=49,Y0=930,CX=[280,800],T3=B.b3.t0,T4=B.b4.t0,RR=[5.83,2.18];
const s3=set(24),nicheP=(x,k=0)=>archP(x-222+k,x+222-k,1338,606+k*.9,.92);
const wall3=S.paper(FULL(),{color:'bone',to:mix('bone','marrow',.6),lift:0,thick:0,rim:0,rough:0,shadow:0,plies:0,grainy:false,res:1.5,tex:.4,paint:c=>{const full=FULL(),nd=(x,y)=>Math.min(...CX.map(cx=>{const dx=Math.max(0,Math.abs(x-cx)-222),dy=y<836?Math.max(0,836-y):0;return y<836?Math.hypot(x-cx,(y-836)*.97)-226:dx}));
 M.trabecle(c,full,{seed:23,pitch:56,open:.95,strut:.21,mid:'#ab7740',mid2:'#7b4a27',deep:'#4f281a',keep:([x,y])=>nd(x,y)>40&&!(x>470&&x<610)&&y<1330});
 cut(c,G.rect(-170,1352,1420,200),{color:'#e9cb94',to:'#c0935a',lift:7,rough:.7});
 for(const x of CX){cut(c,nicheP(x,-32),{color:'#d9b27a',to:'#bd8c4e',lift:8,rough:.8});cut(c,nicheP(x,-19),{color:'#f3dfb8',to:'#dcb87e',lift:6,rough:.7});cut(c,nicheP(x,-7),{color:'#fff4dc',to:'#ecd3a4',lift:5,rough:.5});
  cut(c,nicheP(x,0),{color:'#e2a08c',to:'#a9574c',lift:4,rough:.25});cut(c,nicheP(x,9),{color:'gold',to:'gold2',lift:3,rough:.12});
  hole(c,nicheP(x,14),{color:'#5a1c26',to:'#230c1e',depth:26,rough:.4,paint:q=>{// back wall: concentric plies, like the wall of a socket
   for(const[k,a,b2]of[[34,'#4a1723','#1f0b1c'],[66,'#3b131f','#190919']])hole(q,nicheP(x,k),{color:a,to:b2,depth:11,rough:.9});
   // a scallop shell fills the vault, its hinge behind the wick; flutes run down the wall below it
   const SY=882,n=13,RX=146,RY=196,pt=(u,k)=>{const t=Math.PI*(1-u);return[x+Math.cos(t)*RX*k,SY-Math.sin(t)*RY*k]};
   for(let i=-2;i<=2;i++)hole(q,`M${x+i*52-17} 1345 L${x+i*52-17} 940 C${x+i*52-17} 916 ${x+i*52+17} 916 ${x+i*52+17} 940 L${x+i*52+17} 1345Z`,{color:'#33101c',to:'#12060f',depth:7,rough:.5});
   for(let j=0;j<n;j++){const i=j%2?n-1-(j>>1):j>>1,u0=i/n+.004,u1=(i+1)/n-.004,um=(u0+u1)/2,p=[pt(u0,.12),pt(u0,.55),pt(u0,.93)];for(let k=0;k<=8;k++){const u=lerp(u0,u1,k/8);p.push(pt(u,.94+.07*Math.sin(Math.PI*k/8)))}p.push(pt(u1,.93),pt(u1,.55),pt(u1,.12));cut(q,[p],{color:i%2?'#7d3338':'#8c3b3c',to:i%2?'#45182a':'#51202c',lift:5,rough:.35,th:2,paint:w=>{M.lines(w,[[pt(um,.2),pt(um,.6),pt(um,.95)]],{color:'#ffb48a',w:2.2,a:.28});for(const k of[.5,.68,.84])M.lines(w,[[0,.25,.5,.75,1].map(v=>pt(lerp(u0,u1,v),k+.03*Math.sin(Math.PI*v)))],{color:'#2a0d1a',w:1.8,a:.55})}})}
   cut(q,G.ellipse(x,SY+4,34,20),{color:'#8c3b3c',to:'#451829',lift:6,rough:.3})}});
  }
 // two brackets hold up the paper shelf on the left: three sheets are a bridge, not a floor
 for(const[x,d]of[[CX[0]-214,1],[CX[0]+214,-1]]){cut(c,G.svg(`M${x-d*34} 1212 L${x+d*30} 1212 L${x+d*30} 1224 C${x+d*26} 1240 ${x+d*8} 1238 ${x-d*2} 1256 C${x-d*8} 1270 ${x-d*18} 1282 ${x-d*34} 1286Z`),{color:'#fbe6bd',to:'#b98748',lift:9,rough:.4,th:4,paint:q=>{for(const k of[0,1])M.lines(q,[G.smooth([[x+d*(22-k*10),1228],[x+d*(4-k*8),1236+k*4],[x-d*(12+k*6),1258+k*6]],false)[0]],{color:'#8d5e2a',w:2.4,a:.6})}});cut(c,G.rect(x-37,1206,74,8),{color:'brass',lift:3,rough:.2})}
 // the brass scale let into the pillar between them
 cut(c,G.rrect(503,Y0-6.35*U,74,6.9*U,8),{color:'brass',lift:7,rough:.2,cyl:'x',paint:q=>{q.globalAlpha=1;for(let i=0;i<=60;i++){const y=Y0-i*U/10,b=i%10===0;q.fillStyle='rgba(58,32,6,.82)';q.fillRect(503,y-(b?1.6:.8),b?26:i%5===0?18:11,b?3.2:1.6);q.fillStyle='rgba(255,246,206,.6)';q.fillRect(503,y+(b?1.8:1),b?26:i%5===0?18:11,1.1)}for(let i=1;i<=6;i++)txt(q,String(i),555,Y0-i*U+11,31,{color:'#4a2a08',w:800})}});
 for(const y of[Y0-6.22*U,Y0+.4*U]){dot(c,540,y,6,'#5c3a0c');dot(c,539,y-1,4.4,'#ffe9a8')}}});
s3.add(wall3);
// sheets of evidence: one for every pooled study
const sheet1=(w,sag)=>free([-w/2-26,-26,w/2+26,40],c=>{const n=30,top=[],mid=[],bot=[],f=u=>sag*(1-Math.pow(2*u-1,2));for(let i=0;i<=n;i++){const u=i/n;top.push([lerp(-w/2+18,w/2-18,u),-15+f(u)]);mid.unshift([lerp(-w/2-4,w/2+4,u),f(u)]);bot.push([lerp(-w/2-4,w/2+4,u),f(u)])}
 cut(c,[[...top,...mid]],{color:'#fffaea',to:'#e9d9b4',lift:0,rough:.2,th:0,paint:q=>{for(let k=0;k<3;k++)M.lines(q,[top.map(([x,y],i)=>[x*(1+k*.01),y+4+k*3.6]).filter((p,i)=>Math.abs(p[0])<w*.42)],{color:'#8a7a5c',w:1.3,a:.55})}});
 cut(c,[[...bot,...bot.slice().reverse().map(([x,y])=>[x,y+5])]],{color:'#d9c394',to:'#a5854f',lift:2.5,rough:.35,th:1,rim:.8})},{lift:7,res:1.8,tex:.35});
const thin=[0,1,2].map(i=>sheet1(452,13));thin.slice().reverse().forEach((n,j)=>{const i=2-j;n.k.x=[{t:-1e9,d:0,a:CX[0],b:CX[0],e:x=>x}];n.k.y=[{t:-1e9,d:0,a:1190+i*8.5,b:1190+i*8.5,e:x=>x}];s3.add(n)});
const block=[...Array(11)].map((_,i)=>{const n=sheet1(372,1);if(i)same(n,sheet1.b);else sheet1.b=n;n.k.x=[{t:-1e9,d:0,a:CX[1]+((i*37)%11-5)*1.3,b:CX[1]+((i*37)%11-5)*1.3,e:x=>x}];n.k.y=[{t:-1e9,d:0,a:1200+i*11,b:1200+i*11,e:x=>x}];return n});block.slice().reverse().forEach(n=>s3.add(n));
// the two candles: tooth and flame rock together on their base
const cand=[0,1].map(i=>{const g=S.group({x:CX[i],y:1204,px:0,py:0}),t=K.tooth(S,{kind:'incisor',upper:true,x:0,y:-316*.42,s:.42,pulp:i?'pdl':'red'}),tip=-(316+331)*.42,gl=pool({x:0,y:tip-60,r:360,a:0,seed:i+3}),red=pool({x:-1,y:tip,r:86,a:i?0:.5,color:'#ff3b2c',seed:9}),f=flame({x:-1.6,y:tip+8,h:0,seed:i+11,tipA:.03});g.add(t,gl,red,f);s3.add(g);return{g,t,gl,red,f}});
// scale: height above the wick; the flame starts 8 px down inside the tip
const hOf=r=>r*U+8;
// thread at 1: no added risk
const thread=S.dyn((c,t)=>{const X1=62+956*clamp(thread.get('g',t));if(X1<64)return;c.save();c.beginPath();c.rect(40,Y0-U-24,X1-40,48);c.clip();c.lineWidth=3.4;c.setLineDash([15,9]);for(const[dx,dy,s2]of[[1.5,3,'rgba(8,4,20,.6)'],[0,0,'#f7d068']]){c.strokeStyle=s2;c.beginPath();c.moveTo(62,Y0-U+dy);c.lineTo(503,Y0-U+dy);c.moveTo(577,Y0-U+dy);c.lineTo(1018,Y0-U+dy);c.stroke()}c.setLineDash([]);c.restore()},{});s3.add(thread);thread.set(-1e9,{g:0}).to(T3+.3,{g:1},.85,'io');S.sfx(T3+.3,'slide',.3);
const V3=veil({x:CX[0],y:850,r:1150,ry:.95,color:'#1a1330',warm:'#ffe7c0',ember:'#9a6654',in:.16,mid:.46,a:.96}),V4=veil({x:500,y:900,r:940,ry:.92,color:'#171029',warm:'#fff0d4',ember:'#b98667',in:.26,mid:.64,a:0});
s3.kids.splice(1,0,...(()=>{s3.add(V3,V4);return s3.kids.splice(-2)})());
const lab=S.text('no added risk',{x:440,y:Y0-U-15,size:19.5,weight:600,color:'enamel',res:3,lift:3});s3.add(lab);
s3.from(T3-.36,{x:'-=1240'},.5,'out');s2b.hide(T3+.16);S.sfx(T3-.34,'slide',.6);
S.cam.to(T3-.36,{s:1.9,x:-165,y:-150},.04,'lin');
{const[A,Q]=cand,g=at('b3','beforehand')-.1,t=at('b3','strongest')-.1,u=at('b3','thin')-.35;
 A.f.set(-1e9,{h:0}).to(T3+.62,{h:hOf(1)},.5,'spring');A.gl.set(-1e9,{g:.16}).to(T3+.62,{g:.42},.5,'sine');S.sfx(T3+.62,'pop',.4);lab.from(T3+.8,{a:0,x:'+=16'},.35,'soft');
 // what the flame stands for
 const pb=S.tag('pain before',{x:194,y:963,size:34,color:'red',ink:'enamel',res:2.4,r:14});pb.set(-1e9,{s:.54});s3.add(pb);pb.from(at('b3','pain')-.05,{y:'+=26',a:0,rot:-8},.4,'back');pb.exit(u,{a:0},.2);S.sfx(at('b3','pain'),'tap',.45);A.red.set(-1e9,{g:.35}).to(at('b3','pain')-.05,{g:1.1},.2,'out').to(at('b3','pain')+.2,{g:.7},.6,'sine');jolt(A.t,at('b3','pain')-.05,2.2,6,.07);
 A.f.to(t,{h:hOf(RR[0])*1.12},.55,'out').to(t+.55,{h:hOf(RR[0])},.6,'spring');A.gl.to(t,{g:.9},.4,'out').to(t+.5,{g:.66},.5,'sine');S.sfx(t,'whoosh',.8);
 // down to the foot of the candle
 S.cam.to(T3+.2,{y:-140,x:-160},2.6,'sine').to(u,{y:172,x:-194,s:1.72},.95,'io');
 for(let i=0;i<7;i++)A.g.to(u+.55+i*.34,{rot:(i%2?-1:1)*(3.4-i*.36)},.34,'sine');A.g.to(u+.55+7*.34,{rot:0},.4,'sine');
 thin.forEach((n,i)=>{for(let k=0;k<6;k++)n.to(u+.5+k*.3+i*.03,{sy:k%2?1.5:.75,y:(k%2?'+=':'-=')+(2+i)},.3,'sine')});S.sfx(u+.5,'tick',.4)}
// the number hangs on a board from the roof beam, like a hymn number
const board=(txt1,o={})=>{const g=S.group({x:o.x,y:o.y,order:o.order??30,hud:o.hud!==false}),w=o.w||430,h=o.h||210;g.add(free([-w/2-16,-h/2-330,w/2+16,h/2+24],c=>{for(const d of[-1,1])for(let y=-h/2-320,i=0;y<-h/2+6;y+=19,i++)cut(c,i%2?G.rrect(d*w*.34-3,y,6,25,3):G.add(G.ellipse(d*w*.34,y+12,8.5,13),G.ellipse(d*w*.34,y+12,4,8)),{color:'brass',lift:2,rough:0,th:1});
 cut(c,G.rrect(-w/2,-h/2,w,h,18),{color:'#6b451c',to:'#3f2710',lift:0,rough:.6,th:6});cut(c,G.rrect(-w/2+9,-h/2+9,w-18,h-18,12),{color:'brass',lift:3,rough:.2});hole(c,G.rrect(-w/2+17,-h/2+17,w-34,h-34,8),{color:'#231434',to:'#140b22',depth:9,rough:.3})},{lift:26,tex:.35}));const n=S.text(txt1,{size:o.size||132,color:'yellow',to:'gold2',lift:9,x:0,y:2});g.add(n);return{g,n}};
const b3n=board('RR 5.8',{x:800,y:738,w:470,h:184,size:124});
{const t=at('b3','strongest')+.05;b3n.g.from(t,{y:'-=560',rot:-5},.7,'back').to(t+.7,{rot:0},.8,'spring');b3n.g.sway({rot:.7,period:4.2});b3n.g.exit(T4-.3,{y:'-=620'},.35,'in');S.sfx(t+.3,'thud',.4)}
// labels on the evidence
const e3=S.tag('3 studies\nvery low certainty',{x:CX[0],y:1277,size:34,color:'cream',res:2.4,r:14}),e4=S.tag('11 studies\nmoderate certainty',{x:CX[1],y:1270,size:34,color:'gold',res:1.6,r:14});
s3.add(e3,e4);
// the certainty hangs under the number from the start, then leads the eye down to the thin shelf it stands on
{const t=at('b3','strongest')+.2,u=at('b3','thin')-.35;e3.set(-1e9,{x:516,y:802,s:.58});e3.from(t,{y:'-=60',a:0},.4,'back');e3.to(u,{x:CX[0],y:1277,s:1},.95,'io');S.sfx(u+.9,'tap',.5)}
// ---------- pull back: the second niche ----------
{const[A,Q]=cand,t=at('b4','twice')-.1,u=at('b4','firmer')-.12;
 S.cam.to(T4-.34,{s:1,x:0,y:0},1.05,'io').to(T4+1.2,{s:1.03,x:8,y:4},3,'sine');V3.to(T4-.3,{g:0},.9,'sine');V4.to(T4-.3,{g:.96},.9,'sine');lab.exit(T4-.3,{a:0},.25);
 Q.gl.set(-1e9,{g:0}).to(T4+.1,{g:.45},.4);A.gl.to(T4,{g:.92},.6,'sine');Q.f.set(-1e9,{h:0}).to(T4+.1,{h:hOf(1)},.45,'spring');S.sfx(T4+.1,'pop',.4);
 Q.f.to(t,{h:hOf(RR[1])*1.3},.35,'out').to(t+.35,{h:hOf(RR[1])},.7,'spring');Q.gl.to(t,{g:.95},.3,'out').to(t+.35,{g:.72},.5,'sine');S.sfx(t,'whoosh',.6);
 const n=S.text('RR 2.2',{x:CX[1],y:700,size:122,color:'yellow',to:'gold2',lift:10}),v=S.text('vs vital teeth',{x:CX[1],y:785,size:42,weight:600,color:'enamel',lift:6}),n5=S.text('5.8',{x:142,y:1050,size:76,color:'enamel',lift:6}),r5=S.text('RR',{x:142,y:992,size:42,weight:600,color:'enamel',lift:4}),nr=S.text('no added\nrisk',{x:930,y:Y0-U+44,size:34,weight:600,color:'enamel',lift:5});
 s3.add(n,v,n5,r5,nr);const pt4=S.tag('pain',{x:142,y:931,size:36,color:'red',ink:'enamel',r:13,res:1.6});s3.add(pt4);pt4.from(T4+.36,{a:0,x:'-=60'},.4,'soft');n.from(t,{s:.4,a:0},.45,'back');v.from(t+.25,{y:'+=24',a:0},.35,'soft');for(const q of[n5,r5])q.from(T4+.3,{a:0,x:'-=60'},.4,'soft');nr.from(T4+.45,{a:0},.35);
 // ten more sheets slam in under the tooth, from the floor up
 block.forEach((q,i)=>{if(i)q.from(u+(10-i)*.045,{x:'+=620'},.24,'out')});S.sfx(u,'slide',.6);S.sfx(u+.62,'thud',.9);
 Q.g.to(u+.6,{y:'-=9'},.09,'out').to(u+.69,{y:'+=9'},.16,'bounce');e4.from(u+.55,{y:'+=46',a:0},.4,'back');
 for(let i=0;i<8;i++)A.g.to(T4+1+i*.42,{rot:(i%2?-1:1)*1.7},.42,'sine')}

// ================= b5: a wall of eight portraits; the model pins a flag on every one =================
const T5=B.b5.t0,s5=set(28),PX=[152,398,644,890],PY=[630,946],SH=[824,1130];
const PROF=[[-20,112],[-15,74],[-38,63],[-57,53],[-64,40],[-58,29],[-67,20],[-59,13],[-69,4],[-62,-7],[-65,-13],[-86,-21],[-67,-46],[-62,-58],[-65,-80],[-52,-106],[-10,-126],[48,-112],[74,-62],[64,-12],[47,26],[46,72],[104,106],[116,136],[-78,136],[-62,114]];
const wall5=S.paper(FULL(),{color:'#1d443f',to:'#0f2826',lift:0,thick:0,rim:0,rough:0,shadow:0,plies:0,grainy:false,res:1,paint:c=>{
 // damask cut in two greens: a tooth in a lozenge of leaves
 const mot=(x,y)=>{for(const d of[-1,1]){cut(c,G.tf(G.svg('M0 62 C46 40 58 -4 30 -44 C26 -16 12 6 0 20Z'),{x,y,sx:d}),{color:'#285a52',to:'#1c423d',lift:2.4,rough:.3});cut(c,G.tf(G.svg('M0 -66 C22 -58 34 -44 30 -24 C16 -30 6 -44 0 -66Z'),{x,y,sx:d}),{color:'#2f675d',to:'#20483f',lift:2,rough:.3})}cut(c,G.tf(G.svg(D.mini),{x,y:y-4,s:.3}),{color:'#3b7a6e',to:'#285a51',lift:2,rough:.2})};
 for(let j=0;j<8;j++)for(let i=-1;i<9;i++)mot(i*152+(j%2)*76,470+j*92);
 // a candle shelf under the first row
 for(const x of[28,275,521,767,1013])cut(c,`M${x-13} 838 L${x+13} 838 L${x+13} 852 C${x+12} 872 ${x+4} 880 ${x} 896 C${x-4} 880 ${x-12} 872 ${x-13} 852Z`,{color:'brass',lift:5,rough:.2});
 cut(c,G.rect(-170,822,1420,20),{color:'#7a5027',to:'#4a2d13',lift:12,rough:.4});cut(c,G.rect(-170,819,1420,6),{color:'brass',lift:2,rough:.2});
 // picture rail, dado and skirting in dark wood
 cut(c,G.rect(-170,1140,1420,400),{color:'#5a3a1a',to:'#2a190c',lift:14,rough:.6,paint:q=>{const N=noise1(4);for(let k=0;k<26;k++)M.lines(q,[[...Array(48)].map((_,i)=>[-170+i*30,1150+k*10+N(i*.23+k*2.1)*9])],{color:k%3?'#1d1007':'#8d6232',w:1.6,a:.35})}});
 for(let i=-1;i<6;i++){const x=i*212+14;cut(c,G.rrect(x,1172,188,180,6),{color:'#6d4720',to:'#3a2410',lift:5,rough:.4});hole(c,G.rrect(x+12,1184,164,160,4),{color:'#3b230f',to:'#24140a',depth:5,rough:.3});cut(c,G.poly([[x+26,1198],[x+162,1198],[x+162,1340],[x+26,1340]]),{color:'#5e3d1c',to:'#33200e',lift:4,rough:.4})}
 cut(c,G.rect(-170,1130,1420,22),{color:'#8a5d2b',to:'#573815',lift:5,rough:.4});cut(c,G.rect(-170,1126,1420,7),{color:'brass',lift:2,rough:.2})}});
s5.add(wall5);
const HAIR5=['#3b2a2a','#6a3b22','#20232f','#b98a4a','#2a1d22','#7a3a26','#8f96a6','#3a2a1e'],BG5=['#24386e','#6e2c3a','#2f5a86','#4a2a56','#7a4a1c','#28456e','#5a2434','#33407a'],
 HAT=[c=>cut(c,G.smooth([[-58,-92],[-40,-122],[0,-138],[46,-126],[82,-84],[80,-30],[62,6],[52,-10],[44,-46],[14,-62],[-20,-70]]),{color:c.h,to:dk(c.h,.3),lift:5}),
  c=>{cut(c,G.ellipse(80,-104,34,30),{color:lt(c.h,.08),to:dk(c.h,.3),lift:4});cut(c,G.smooth([[-60,-90],[-30,-130],[30,-134],[74,-98],[78,-50],[56,-18],[40,-50],[2,-72],[-34,-74]]),{color:c.h,to:dk(c.h,.3),lift:5})},
  c=>cut(c,G.smooth([[-62,-88],[-34,-130],[22,-138],[76,-104],[92,-40],[96,40],[104,112],[40,118],[34,40],[30,-20],[10,-56],[-28,-72]]),{color:c.h,to:dk(c.h,.35),lift:6}),
  c=>{cut(c,G.smooth([[-62,34],[-40,18],[-14,4],[20,-30],[34,-20],[24,30],[-4,66],[-40,76],[-70,62]]),{color:c.h,to:dk(c.h,.3),lift:4});cut(c,G.smooth([[50,-90],[76,-60],[68,-14],[52,10],[46,-30],[40,-64]]),{color:c.h,to:dk(c.h,.3),lift:4})},
  c=>{for(let i=0;i<13;i++){const a=(-196+i*19)*Math.PI/180;cut(c,G.blob(12+Math.cos(a)*76,-62+Math.sin(a)*72,31,30,{seed:i+2,amp:.07}),{color:mix(c.h,'#ffffff',i%2?.1:.02),to:dk(c.h,.3),lift:3})}cut(c,G.blob(16,-84,66,48,{seed:5,amp:.05}),{color:c.h,to:dk(c.h,.25),lift:3})},
  c=>{cut(c,G.smooth([[70,-110],[112,-96],[128,-40],[112,30],[96,44],[98,-10],[84,-60],[64,-84]]),{color:lt(c.h,.08),to:dk(c.h,.3),lift:4});cut(c,G.smooth([[-60,-88],[-34,-128],[24,-136],[76,-100],[78,-64],[40,-60],[2,-74],[-34,-76]]),{color:c.h,to:dk(c.h,.3),lift:5});cut(c,G.ellipse(76,-90,13,17),{color:'gold',lift:3})},
  c=>{cut(c,G.smooth([[-20,-98],[20,-104],[70,-96],[80,-44],[64,4],[50,-8],[42,-46],[20,-66]]),{color:c.h,to:dk(c.h,.25),lift:4});cut(c,'M-104 -84 C-70 -96 -50 -100 -44 -112 C-30 -146 50 -150 80 -98 C70 -84 -30 -78 -104 -84Z',{color:'#4a5d8c',to:'#26345c',lift:6})},
  c=>cut(c,G.smooth([[-62,-84],[-36,-128],[24,-136],[80,-104],[92,-36],[84,30],[52,40],[24,20],[22,-30],[2,-58],[-34,-70]]),{color:c.h,to:dk(c.h,.3),lift:6})];
const TS5=.178,scal=(rx,ry,n,d)=>[[...Array(n*8)].map((_,i)=>{const a=i/(n*8)*TAU,k=1+d*Math.abs(Math.sin(a*n/2));return[Math.cos(a)*rx*k,Math.sin(a)*ry*k]})];
const port=PY.flatMap((y,j)=>PX.map((x,i)=>{const k=j*4+i,g=S.group({x,y,px:0,py:-190}),fl=[1,-1,1,-1,-1,1,-1,1][k];
 const face=pain=>free([-130,-196,130,166],c=>{c.h=HAIR5[k];M.lines(c,[[[-58,-128],[0,-186],[58,-128]]],{color:'#d9a743',w:3.4});cut(c,G.ellipse(0,-186,8),{color:'gold',lift:3});
  cut(c,scal(108,132,26,.045),{color:'gold',lift:0,rough:.2,th:6});cut(c,G.ellipse(0,0,101,125),{color:'#b9822e',to:'#e9bd58',lift:3,rough:.2});for(let i=0;i<34;i++){const a=i/34*TAU;dot(c,Math.cos(a)*96,Math.sin(a)*120,3,'#fff0b8',.9)}cut(c,G.ellipse(0,0,90,114),{color:'gold',lift:3,rough:.2});
  hole(c,G.ellipse(0,0,82,106),{color:lt(BG5[k],.12),to:dk(BG5[k],.35),depth:11,rough:.2,paint:q=>{for(let i=0;i<5;i++)hole(q,G.ellipse(0,-6,74-i*13,96-i*15),{color:mix(BG5[k],'#ffffff',.05+i*.035),depth:2,rough:.3,a:.8})}});
  c.save();trace(c,G.ellipse(0,0,82,106));c.clip();c.translate(fl*-4,12);c.scale(fl*.78,.78);if(pain)cut(c,G.ellipse(-52,13,18,15),{color:'#8c1f2a',to:'#4e0f1a',lift:0,rough:0,th:0});const head=[G.smooth(pain?PROF.flatMap((p,i)=>i===6?[[-62,33],[-66,25]]:i===7?[[-45,14]]:i===8?[[-67,1]]:[p]):PROF)[0]];cut(c,head,{color:'#fbf1dc',to:'#d9bf92',lift:7,rough:.2,th:2});
  cut(c,G.smooth([[-78,140],[-50,112],[-16,96],[46,84],[106,104],[126,150],[-78,150]]),{color:['#d9a24a','#8fb3e6','#e98f6a','#cfdff5','#c74a42','#f2bf47','#9db7da','#e6cf9f'][k],lift:5,rough:.3});HAT[k](c);
  if(pain){const g=c.createRadialGradient(-22,24,2,-22,24,54);g.addColorStop(0,'rgba(226,52,40,.72)');g.addColorStop(1,'rgba(226,60,44,0)');c.save();trace(c,head);c.clip();c.fillStyle=g;c.fillRect(-90,-60,160,160);c.restore();M.lines(c,[[[-46,-57],[-61,-48],[-46,-40]],[[-66,-78],[-42,-66]]],{color:'#5d3820',w:4.6});cut(c,G.svg('M-16 -116 C-6 -100 -4 -92 -10 -86 C-16 -80 -26 -84 -26 -94 C-26 -102 -20 -108 -16 -116Z'),{color:'#bfe2fb',to:'#5f9bd6',lift:3,rough:0})}else{M.lines(c,[[[-50,-52],[-58,-47],[-50,-43]]],{color:'#8a6a44',w:3,a:.8});M.lines(c,[[[-60,13],[-46,16]]],{color:'#8a6a44',w:2.4,a:.8})}cut(c,G.ellipse(18,-24,9,14),{color:'#ecd3a6',to:'#cba878',lift:1.4,rough:.1});if(k===3){c.lineWidth=4;c.strokeStyle='#26345c';c.beginPath();c.arc(-54,-46,15,0,7);c.moveTo(-39,-48);c.lineTo(14,-40);c.stroke()}c.restore()},{lift:16,res:1.25,s:.8}),fr=face(false),fr2=k===5?face(true):null;
 // the tooth that is being treated again hangs under its owner; orange filling from the first root canal
 const tt=free([-34,-140,34,10],c=>{const s=TS5,f=q=>G.tf(q,{x:0,y:-316*s,sx:s,sy:-s});cut(c,f(OUT),{color:'#fdf6e6',to:'#cfae78',lift:0,rough:.2,th:3});hole(c,f(DEN),{color:'#efcd8f',to:'#cb9850',depth:2.6,rough:.1});hole(c,f(PUL),{color:'orange',to:'#c65f22',depth:1.6,rough:0});cut(c,f(G.svg('M-8 -196 L8 -196 L2 296 L-2 296Z')),{color:'#ffb272',lift:1,rough:0,th:0})},{lift:9,x:62,y:SH[j]-y,res:1.7});
 const pin=S.group({x:-96,y:SH[j]-y,px:0,py:0,s:.86});pin.add(free([-10,-84,96,8],c=>{cut(c,G.rrect(-3,-80,6,84,3),{color:'brass',cyl:'x',lift:0,rough:0,th:2});cut(c,'M2 -78 C30 -88 52 -66 90 -72 L72 -51 L88 -28 C54 -24 32 -44 2 -32Z',{color:'#ffd76a',to:'#d9931f',lift:4,rough:.3,th:2,paint:q=>L.foil(q,0,-90,92,70,{a:.5})});dot(c,0,-80,6,'#fff3c4')},{lift:9,res:1.6}));
 const gl=pool({x:46,y:40,r:210,a:0,seed:k+1});if(fr2)fr2.set(-1e9,{a:0});g.add(fr,...(fr2?[fr2]:[]),gl,tt,pin);s5.add(g);g.sway({rot:.5,period:5+k*.3,phase:k*.21});return{g,fr,fr2,tt,pin,gl,x,y}}));
const V5=veil({x:540,y:800,r:1150,ry:.86,color:'#0f1c26',warm:'#fff4dc',ember:'#b99a78',in:.24,mid:.6,a:.92});s5.add(V5);
const spot5=pool({x:414,y:648,r:300,a:.55,color:'#ffd58a',fl:.3,seed:8});s5.add(spot5);
const lens=K.magnifier(S,{x:414,y:648,r:112,z:0,rot:-32});s5.add(lens);
s5.from(T5-.34,{y:'-=1080'},.5,'out');s3.hide(T5+.18);S.cam.to(T5-.3,{s:1,x:0,y:0},.4,'sine');S.sfx(T5-.34,'slide',.6);
{const m=at('b5','2023')-.05,one=at('b5','one')-.1,eig=at('b5','eight')-.08,fl=at('b5','flagged')-.1,go=(t,k,d,e='io')=>{const p=port[k];for(const n of[lens,spot5])n.to(t,{x:p.x,y:p.y},d,e)};
 // picking: the lens cannot make up its mind
 go(T5+.3,6,.5);go(T5+1.0,3,.5);go(at('b5','harder')-.1,4,.55);
 // the model: one sweep, a flag for everyone
 const ord=[0,1,2,3,7,6,5,4];go(m-.35,0,.35);ord.forEach((k,i)=>{const t=m+i*.17;if(i)go(t-.1,k,.17,'lin');const q=port[k].pin;q.from(t+.02,{s:.2,rot:-80},.4,'back');S.sfx(t+.02,'tick',.35)});
 for(const n of[lens])n.exit(m+8*.17+.1,{x:'-=560',y:'+=80'},.5,'in');spot5.to(m+8*.17+.1,{g:0},.4);
 const W=port[5],f=flame({x:W.x+61,y:SH[1]-646*TS5+7,h:0,seed:21});s5.add(f);
 f.to(one,{h:176},.28,'out').to(one+.28,{h:132},.7,'spring');W.gl.to(one,{g:1},.2,'out').to(one+.25,{g:.75},.6,'sine');jolt(W.tt,one,3,6,.07);for(const n of[W.fr,W.fr2])n.to(one,{s:.88},.4,'back');W.fr2.to(one,{a:1},.12);S.sfx(one,'whoosh',.7);
 port.forEach((p,k)=>{if(k!==5){shadeTo(p.fr,one,.42,.5);p.tt.to(one,{shade:.4},.5);p.pin.to(fl+k*.05,{rot:74+k*4},.3,'in').to(fl+.3+k*.05,{rot:'+='+(150+k*20),y:'+=640',x:'+='+(k%2?46:-30)},.62,'in');p.pin.hide(fl+.95+k*.05)}});S.sfx(fl,'drop',.5);
 const a=S.text('1',{x:128,y:1230,size:170,color:'yellow',to:'gold2',lift:12}),b=S.text('in 8',{x:300,y:1238,size:128,color:'enamel',lift:11}),l=S.text('flagged patients\nhad a flare-up',{x:470,y:1238,size:50,weight:600,align:'left',color:'enamel',lift:6});s5.add(a,b,l);
 a.from(one,{s:.3,rot:-16,a:0},.45,'back');b.from(eig,{y:'+=60',a:0},.4,'back');l.from(at('b5','retreatments')-.05,{x:'+=70',a:0},.4,'soft');
 S.cam.to(one,{s:1.02,x:0,y:0},2.6,'sine');
 // a brass plate on the dado says what a flag means, until the answer lands there
 const pq=free([-380,-56,380,56],c=>{cut(c,G.rrect(-364,-46,728,92,14),{color:'brass',lift:0,rough:.2,th:5});hole(c,G.rrect(-353,-35,706,70,9),{color:'#3a2410',to:'#1f1208',depth:5,rough:.1});cut(c,G.tf(G.svg('M2 -78 C30 -88 52 -66 90 -72 L72 -51 L88 -28 C54 -24 32 -44 2 -32Z'),{x:-326,y:30,s:.62}),{color:'#ffd76a',to:'#d9931f',lift:2,rough:.2,th:1});cut(c,G.rrect(-328,-20,5,44,2),{color:'brass',lift:1,rough:0,th:0});txt(c,'= flagged by the 2023 model',34,16,43,{color:'#ffe2a0',w:700})},{x:540,y:1240,lift:11,res:1.5});s5.add(pq);pq.from(m-.35,{y:'+=120',a:0},.42,'back');pq.exit(one-.22,{y:'+=150',rot:5},.26,'in')}

// ================= b6 and b7: the apothecary. Two dead, painless teeth; one capsule, two halves =================
const T6=B.b6.t0,T7=B.b7.t0,s6=set(26),TX=[258,822],BY=1214,TS=.46,TY=BY-646*TS,H6=162;
const flask=(c,x,y,w,h,col,o={})=>{const nw=w*(o.neck||.36),X=x-w/2,Y=x+w/2,a=x-nw/2,b=x+nw/2,p=(m=0)=>`M${X+m} ${y-8} L${X+m} ${y-h*.56} C${X+m} ${y-h*.7+m} ${a+m*.6} ${y-h*.68+m} ${a+m*.6} ${y-h*.79} L${a+m*.6} ${y-h*.88} L${b-m*.6} ${y-h*.88} L${b-m*.6} ${y-h*.79} C${b-m*.6} ${y-h*.68+m} ${Y-m} ${y-h*.7+m} ${Y-m} ${y-h*.56} L${Y-m} ${y-8} Q${Y-m} ${y-m*.7} ${Y-9} ${y-m*.7} L${X+9} ${y-m*.7} Q${X+m} ${y-m*.7} ${X+m} ${y-8}Z`;
 cut(c,p(),{color:lt(col,.24),to:dk(col,.3),lift:8,rough:.2,th:3});hole(c,p(6),{color:dk(col,.35),to:dk(col,.62),depth:5,rough:.1});
 const ly=y-h*(o.fill??.44);c.save();trace(c,G.svg(p(6)));c.clip();cut(c,G.rect(X,ly,w,h),{color:lt(col,.12),to:dk(col,.12),lift:0,rough:.4,th:2});cut(c,G.ellipse(x,ly,w/2-5,5),{color:lt(col,.4),lift:0,rough:0,th:0});
 c.fillStyle='rgba(255,255,255,.3)';c.fillRect(X+11,y-h*.6,5,h*.52);c.fillStyle='rgba(255,255,255,.14)';c.fillRect(X+20,y-h*.58,3,h*.48);c.fillStyle='rgba(255,196,120,.3)';c.fillRect(Y-13,y-h*.54,4,h*.44);c.restore();
 cut(c,G.rrect(a-6,y-h*.92,nw+12,h*.055,4),{color:lt(col,.3),to:dk(col,.2),lift:3,rough:.1});if(o.stop==='cork')cut(c,G.poly([[a+3,y-h*.92],[a,y-h*1.0],[b,y-h*1.0],[b-3,y-h*.92]]),{color:'#c79a62',to:'#8a6236',lift:3,rough:.6});else{cut(c,G.ellipse(x,y-h*.965,nw*.44,h*.055),{color:lt(col,.4),to:dk(col,.15),lift:4,rough:.1});c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(x-nw*.14,y-h*.98,nw*.1,h*.013,0,0,7);c.fill()}
 if(o.lab!==0){cut(c,G.rrect(X+w*.13,y-h*.43,w*.74,h*.29,3),{color:'#f1e2bf',to:'#d4b986',lift:3,rough:.4,paint:q=>{q.strokeStyle='rgba(120,70,30,.6)';q.lineWidth=1.6;q.strokeRect(X+w*.13+5,y-h*.43+5,w*.74-10,h*.29-10)}});const cx=x,cy=y-h*.285,k=h*.09;if(o.ic==='tooth')cut(c,G.tf(G.svg(D.mini),{x:cx,y:cy,s:h*.0014}),{color:'#8a5a3a',lift:1,rough:0,th:0});else if(o.ic==='leaf'){for(const d of[-1,1])cut(c,G.tf(G.svg('M0 0 C14 -6 18 -20 12 -32 C2 -26 -2 -12 0 0Z'),{x:cx,y:cy+k*.8,sx:d*k/22,sy:k/22}),{color:'#4f7a4a',lift:1,rough:0,th:0})}else M.lines(c,[[[cx-w*.24,cy-5],[cx+w*.24,cy-5]],[[cx-w*.18,cy+6],[cx+w*.18,cy+6]]],{color:'#7a5a36',w:2.6,a:.8})}};
const wall6=S.paper(FULL(),{color:'#532817',to:'#26100d',lift:0,thick:0,rim:0,rough:0,shadow:0,plies:0,grainy:false,res:1,paint:c=>{const N=noise1(8),r=rng(12),grain=(q,x,y,w,h,n,col='#1f0c08')=>{for(let k=0;k<n;k++){const yy=y+(k+.5)*h/n;M.lines(q,[[...Array(Math.ceil(w/28)+1)].map((_,i)=>[x+i*28,yy+N(i*.21+k*1.7)*h/n*.9])],{color:k%4?col:'#a8623a',w:1.5,a:.3})}};
 // three bays with a round-headed back
 hole(c,G.rect(-170,440,1420,602),{color:'#2b1217',to:'#190a12',depth:22,rough:.4});
 for(const[x0,x1]of[[-128,172],[200,526],[554,880],[908,1210]])hole(c,archP(x0,x1,1040,520,.7),{color:'#3a1a1c',to:'#1f0d15',depth:12,rough:.5});
 // upper and lower row of bottles
 const C=['#2a56b8','#c47a1e','#2f7a5a','#7a3f8c','#a93f35','#8ea6c8','#3a6fc4','#b9862c'],row=(y,xs)=>xs.forEach(([x,w,h,k,o])=>flask(c,x,y,w,h,C[k],o||{}));
 row(792,[[56,92,170,0,{ic:'leaf'}],[146,64,140,1,{stop:'cork'}],[250,100,178,2,{ic:'tooth',stop:'cork'}],[354,76,150,3],[452,96,176,1,{ic:'leaf'}],[620,96,176,6,{ic:'tooth'}],[716,70,146,7,{stop:'cork'}],[818,100,180,3,{ic:'leaf'}],[952,84,160,2,{stop:'cork'}],[1040,96,176,0,{ic:'tooth'}]]);
 const plank=(y,h)=>{cut(c,G.rect(-170,y,1420,h),{color:'#8a4a26',to:'#54280f',lift:12,rough:.4,paint:q=>grain(q,-170,y,1420,h,3)});cut(c,G.rect(-170,y-3,1420,6),{color:'#d69a52',to:'#9a622c',lift:2,rough:.2})};plank(792,24);
 row(1036,[[44,86,176,3,{ic:'leaf'}],[142,74,150,6,{stop:'cork'}],[372,82,172,7,{ic:'leaf',stop:'cork'}],[466,68,140,2],[616,74,150,1,{stop:'cork'}],[704,84,176,0,{ic:'leaf'}],[938,78,158,5,{stop:'cork'}],[1036,92,180,2,{ic:'tooth'}]]);
 plank(1036,24);
 // a bank of small drawers
 cut(c,G.rect(-170,1062,1420,200),{color:'#6b3519',to:'#3a190c',lift:3,rough:.3,paint:q=>grain(q,-170,1062,1420,200,14)});
 for(let i=-1;i<8;i++){const x=i*156-6;hole(c,G.rrect(x,1074,144,122,6),{color:'#2b1008',depth:6,rough:.2});cut(c,G.rrect(x+5,1079,134,112,5),{color:'#8c4d27',to:'#582a12',lift:5,rough:.3,paint:q=>grain(q,x,1085,140,140,9)});cut(c,G.rrect(x+34,1090,76,36,5),{color:'brass',lift:3,rough:.1});cut(c,G.rrect(x+40,1096,64,24,2),{color:'#f1e2bf',to:'#d4b986',lift:1,rough:.2,th:0});cut(c,G.ellipse(x+72,1158,13),{color:'gold',lift:6,rough:.1})}
 for(const x of[186,540,894]){cut(c,G.rect(x-15,440,30,620),{color:'#9a5630',to:'#5b2b14',lift:9,rough:.4});for(const d of[-6,0,6])M.lines(c,[[[x+d,470],[x+d,1030]]],{color:d?'#3a1a0c':'#d9955a',w:2.4,a:.6});cut(c,G.ellipse(x,804,19),{color:'gold',lift:6,rough:.1});cut(c,G.ellipse(x,804,9),{color:'#7a4a14',lift:0,rough:0,th:0})}
 // marble counter
 cut(c,G.rect(-170,BY-10,1420,26),{color:'#efe6da',to:'#c9b7a6',lift:14,rough:.4,paint:q=>{for(let i=0;i<16;i++){const x=-150+i*92+r()*40;M.lines(q,[G.smooth([[x,BY-10],[x+30,BY-2],[x+44,BY+6],[x+90,BY+16]],false)[0]],{color:'#8d7a86',w:1.6,a:.5})}}});cut(c,G.rect(-170,BY+15,1420,200),{color:'#7a4022',to:'#30130b',lift:7,rough:.3,paint:q=>{grain(q,-170,BY+15,1420,200,12)}})}});
s6.add(wall6);
const V6=veil({x:540,y:900,r:1090,ry:.84,color:'#1b1029',warm:'#ffe9c8',ember:'#a8705a',in:.2,mid:.6,a:.95});s6.add(V6);
const plate=(t,x)=>free([-150,-34,150,34],c=>{cut(c,G.rrect(-138,-29,276,58,10),{color:'brass',lift:0,rough:.2,th:4});hole(c,G.rrect(-130,-22,260,44,6),{color:'#3a1b0f',to:'#24100a',depth:4,rough:.1});txt(c,t,0,14,42,{color:'#ffe2a0',w:700})},{x,y:BY+50,lift:9,res:1.3});
const pl=[plate('penicillin',TX[0]),plate('placebo',TX[1])];s6.add(...pl);
// the bill spike: every trial is one slip
const SP=540,spike=free([-70,-300,70,24],c=>{cut(c,G.ellipse(0,6,60,14),{color:'brass',lift:0,rough:.1,th:5});cut(c,G.ellipse(0,0,22,8),{color:'gold',lift:3,rough:.1});cut(c,G.poly([[-4,0],[-3.4,-270],[0,-292],[3.4,-270],[4,0]]),{color:'steel',cyl:'x',lift:4,rough:0,th:1})},{x:SP,y:BY-4,lift:8,res:1.4});
s6.add(spike);
const slip=(y,yr,rot,gold)=>{const n=free([-112,-42,112,42],c=>{const r=rng(+yr),e=[[-102,-32]];for(let i=1;i<9;i++)e.push([-102+i*25.5,-32+(r()-.5)*2]);e.push([102,-32],[103,31]);for(let i=1;i<18;i++)e.push([102-i*12,i%2?26:32]);e.push([-102,31]);cut(c,[e],{color:gold?'#f6cf6a':'#f2e8d2',to:gold?'#d79a35':'#cdbd9c',lift:0,rough:.2,th:2,paint:q=>{q.globalAlpha=.4;for(let i=0;i<3;i++){q.fillStyle=gold?'#8a5a14':'#7d8fb4';q.fillRect(-88,-18+i*17,176,1.4)}}});txt(c,yr,0,17,50,{color:'#26325c',w:800,press:1});cut(c,G.poly([[-3.4,-42],[3.4,-42],[3.6,-23],[-3.6,-23]]),{color:'steel',cyl:'x',lift:1,rough:0,th:0});M.lines(c,[[[-12,-22],[0,-19],[12,-22]]],{color:'#7a6a4c',w:2,a:.8})},{x:SP,y,rot,lift:7,res:1.5});s6.add(n);return n};
const SL=[slip(BY-46,'1985',-2.5,1),slip(BY-112,'1993',2.2),slip(BY-178,'2001',-1.6),slip(BY-244,'2022',1.8)];
// the two teeth: dark canals, no red ring
const T67=TX.map((x,i)=>{const g=S.group({x,y:BY-2,px:0,py:0}),gl=pool({x:0,y:-646*TS-70,r:330,a:.55,seed:i+6}),t=K.tooth(S,{kind:'incisor',upper:true,x:0,y:-316*TS,s:TS,pulp:'pdl'}),f=flame({x:-2,y:-646*TS+9,h:H6,w:H6*.62,seed:i*9+4,tipA:.05});g.add(gl,t,f);s6.add(g);return{g,t,f,gl}});
// a gold thread runs round each dead canal on the words that name it
const RIM=T67.map(q=>{const P=[...G.offset(G.tf(PUL,{x:-1,y:-316*TS,sx:TS,sy:-TS}),5)[0]],k0=P.reduce((b,p,i)=>p[1]<P[b][1]?i:b,0),R=[...P.slice(k0),...P.slice(0,k0),P[k0]],n=S.dyn((c,t)=>{const g=clamp(n.get('g',t)),a=clamp(n.get('o',t));if(g<=0||a<=0)return;const m=Math.ceil(R.length*g);c.globalAlpha*=a;c.lineJoin='round';c.lineCap='round';for(const[d,w,s2]of[[2.5,7,'rgba(20,6,16,.55)'],[0,6,'#a8701c'],[-.8,3.4,'#ffe28a']]){c.lineWidth=w;c.strokeStyle=s2;c.beginPath();R.slice(0,m).forEach(([x,y],i)=>i?c.lineTo(x+d*.5,y+d):c.moveTo(x+d*.5,y+d));c.stroke()}},{});n.set(-1e9,{g:0,o:1});q.g.add(n);return n});
// capsule halves, cut as snuffers: open end down
const half6=gold=>free([-84,-206,84,20],c=>{const a=gold?'#ffd97c':'#fffaf0',b=gold?'#c9821d':'#cdbfa6',p='M-75 0 L-75 -112 C-75 -204 75 -204 75 -112 L75 0 C60 13 -60 13 -75 0Z';cut(c,p,{color:a,to:b,lift:0,rough:.15,th:3,paint:q=>{const g=q.createLinearGradient(-75,0,75,0);g.addColorStop(0,'rgba(60,20,10,.10)');g.addColorStop(.2,'rgba(255,255,255,.55)');g.addColorStop(.34,'rgba(255,255,255,.08)');g.addColorStop(.7,'rgba(70,26,10,.12)');g.addColorStop(1,'rgba(50,16,20,.55)');q.fillStyle=g;q.fillRect(-80,-206,160,226);q.save();q.globalAlpha=.5;L.foil(q,-80,-206,160,226,{a:gold?.4:.12});q.restore()}});
 cut(c,'M-77 2 L-77 -24 C-60 -12 60 -12 77 -24 L77 2 C60 15 -60 15 -77 2Z',{color:lt(a,.2),to:b,lift:3,rough:.1,paint:q=>{const g=q.createLinearGradient(-75,0,75,0);g.addColorStop(0,'rgba(255,255,255,.1)');g.addColorStop(.2,'rgba(255,255,255,.6)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(50,16,20,.5)');q.fillStyle=g;q.fillRect(-80,-40,160,60)}});
 M.lines(c,[[...Array(17)].map((_,i)=>{const u=i/16*2-1;return[u*73,-36+10*(1-u*u)]})],{color:gold?'#8a5410':'#9d8c70',w:2.4,a:.7});c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-40,-142,10,24,.42,0,7);c.fill()},{lift:20,res:1.7,tex:.22});
const cC=half6(0),cG=half6(1);s6.add(cC,cG);
const beads=S.dyn((c,t)=>{const u=t-beads.t0;if(u<0||u>1.6)return;const r=rng(31);for(let i=0;i<54;i++){const x=(r()-.5)*150,v=(r()-.5)*300,d=r()*.28,g=u-d,q=r();if(g<0)continue;let y=(r()-.5)*60-r()*80*g*3+980*g*g,gy=BY-878;if(y>gy)y=gy-Math.abs(Math.sin((y-gy)*.02))*16*Math.max(0,1-g);const X=x+v*Math.min(g,.62);c.globalAlpha=clamp(3.4-u*2.4);c.fillStyle='rgba(20,6,14,.4)';c.beginPath();c.arc(X+3,y+5,7,0,7);c.fill();c.fillStyle=q>.5?'#ffd873':'#fff6e4';c.beginPath();c.arc(X,y,7,0,7);c.fill();c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(X-2,y-2.4,2.2,0,7);c.fill()}},{x:540,y:878});s6.add(beads);
// the brass level that will not come to rest
const lev=S.group({x:540,y:TY-H6-24,px:0,py:0}),LV=[];
lev.add(free([-390,-46,390,46],c=>{cut(c,G.rrect(-378,-34,756,64,12),{color:'brass',lift:0,rough:.2,th:7});hole(c,G.rrect(-360,-22,200,40,8),{color:'#6b3519',to:'#3c1a0c',depth:4,rough:.1});hole(c,G.rrect(160,-22,200,40,8),{color:'#6b3519',to:'#3c1a0c',depth:4,rough:.1});for(const x of[-346,-174,174,346])cut(c,G.ellipse(x,-2,8),{color:'gold',lift:2,rough:0});hole(c,G.rrect(-122,-24,244,42,21),{color:'#2b4b2a',to:'#16301b',depth:6,rough:.1});cut(c,G.rrect(-114,-17,228,28,14),{color:'#c9e86a',to:'#7fae3a',lift:0,rough:.1,th:0})},{lift:18,res:1.2}));
const bub=S.dyn((c,t)=>{const x=clamp(-lev.get('rot',t)*22,-82,82);c.fillStyle='rgba(20,40,10,.35)';c.beginPath();c.ellipse(x+2,1,25,11,0,0,7);c.fill();c.fillStyle='#f6ffd0';c.beginPath();c.ellipse(x,-3,24,10,0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(x-8,-7,8,2.6,0,0,7);c.fill();c.strokeStyle='#17301a';c.lineWidth=4;for(const d of[-31,31]){c.beginPath();c.moveTo(d,-18);c.lineTo(d,12);c.stroke()}const g=c.createLinearGradient(0,-18,0,-4);g.addColorStop(0,'rgba(255,255,255,.65)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-108,-17,216,12)},{});lev.add(bub);s6.add(lev);
// ---- timing, b6
s6.show(T6-.36);s5.to(T6-.34,{y:'+=1080'},.5,'in');s5.hide(T6+.18);S.cam.to(T6-.34,{s:1,x:0,y:0},.4,'sine');S.sfx(T6-.3,'slide',.6);
{const t=at('b6','Penicillin')-.18,u=at('b6','case')-.12,ux=.961,uy=-.276,cx=540,cy=880,ps=1.42;
 const pose=(n,dx,rot)=>n.set(-1e9,{x:cx+ux*dx,y:cy+uy*dx-900,rot,s:ps});pose(cG,26,-106);pose(cC,-26,74);cC.set(-1e9,{s:ps*.95});
 for(const n of[cG,cC]){n.to(t,{y:'+=900'},.5,'bounce')}S.sfx(t+.3,'thud',.8);
 // pull apart, spill, turn into snuffers
 cG.to(u,{x:cx-150,y:cy+42},.26,'out').to(u+.3,{x:TX[0],y:TY-H6-12,rot:0,s:.84},.7,'io');cC.to(u,{x:cx+150,y:cy-42},.26,'out').to(u+.3,{x:TX[1],y:TY-H6-12,rot:0,s:.84},.7,'io');beads.show(u+.05);beads.hide(u+1.7);S.sfx(u,'pop',.6);
 T67.forEach((q,i)=>q.g.from(T6-.3,{a:1},.1));pl.forEach((n,i)=>n.from(u+.6+i*.12,{y:'+=70',a:0},.4,'back'));
 SL[0].from(at('b6','1985')-.1,{y:'-=330',rot:14,a:0},.42,'bounce');S.sfx(at('b6','1985')+.05,'tap',.6);
 const pn=at('b6','painless')-.05,nv=at('b6','non-vital')-.05;T67.forEach((q,i)=>{q.t.to(pn+i*.08,{y:'-=20'},.14,'out').to(pn+.14+i*.08,{y:'+=20'},.2,'bounce')});
 RIM.forEach((n,i)=>{n.to(nv+i*.1,{g:1},.5,'io').to(at('b6','beat')-.2,{o:0},.3)});S.sfx(nv,'slide',.35);
 S.cam.to(at('b6','1985'),{s:1.06,x:0,y:-8},3.4,'sine');
 const b=at('b6','beat')-.1,p=at('b6','placebo')-.06,[A,Q]=T67;
 cG.to(b,{y:TY+44},.26,'in');A.f.to(b+.1,{h:30,w:40},.2,'in');A.gl.to(b+.1,{g:.12},.25);S.sfx(b+.24,'thud',.8);s6.add(smoke({x:TX[0]+6,y:TY-120,t:b+.42,d:1.5,h:230}));cG.to(b+.5,{y:TY-34},.5,'soft');
 cC.to(p,{y:TY-52},.22,'in').to(p+.24,{x:TX[1]+122,y:TY-196,rot:46},.45,'out');Q.f.to(p+.08,{h:H6*.62,w:H6*.8},.14,'in').to(p+.24,{h:H6*1.42,w:H6*.74},.2,'out').to(p+.44,{h:H6,w:H6*.62},.6,'spring');Q.gl.to(p+.24,{g:.95},.15,'out').to(p+.4,{g:.55},.5,'sine');S.sfx(p+.24,'whoosh',.7)}
// ---- timing, b7
{const [A,Q]=T67,l=at('b7','Later')-.1,k=at('b7','confirm')-.12,m=at('b7','2022')-.12,v=at('b7','meta-analysis')-.05,z=at('b7','small')-.1;
 SL[1].from(l,{y:'-=280',rot:-12,a:0},.4,'bounce');SL[2].from(l+.42,{y:'-=240',rot:12,a:0},.4,'bounce');S.sfx(l+.2,'tap',.5);S.sfx(l+.62,'tap',.5);
 cG.to(k,{x:TX[0]-122,y:TY-196,rot:-46},.42,'out');A.f.to(k,{h:H6*1.42,w:H6*.74},.24,'out').to(k+.24,{h:H6,w:H6*.62},.7,'spring');A.gl.to(k,{g:.95},.2,'out').to(k+.3,{g:.55},.5,'sine');S.sfx(k,'whoosh',.8);
 SL[3].from(m,{y:'-=240',rot:-14,a:0},.4,'bounce');S.sfx(m+.2,'tap',.6);cG.exit(k+1.2,{x:'-=300',y:'-=160'},.4,'in');cC.exit(k+1.3,{x:'+=300',y:'-=160'},.4,'in');
 lev.from(v,{y:'-=430'},.45,'bounce');S.sfx(v+.25,'thud',.7);
 // rocks for as long as it is on stage: too little evidence to hold it still
 const R=[3.2,-2.9,2.4,-3.1,2.7,-2.2,2.9,-2.5];let tt=v+.42;R.forEach((r,i)=>{const d=.52+(i%3)*.05;lev.to(tt,{rot:r},d,'sine');const dh=Math.tan(r*Math.PI/180)*(TX[1]-540);A.f.to(tt,{h:H6+dh},d,'sine');Q.f.to(tt,{h:H6-dh},d,'sine');tt+=d});
 SL.forEach((n,i)=>{for(let j=0;j<4;j++)n.to(z+j*.16+i*.04,{rot:(j%2?-1:1)*(5-j),s:j?.9:.94},.16,'sine')});
 S.cam.to(T7+.1,{s:1.12,x:0,y:7},4.4,'sine')}

// ================= b8: will it still heal? The hollow at the root tip, very close; then London =================
// the kit's root tip turned over for an upper tooth: every sheet is cut again upside down, so the light still falls from above
const turn=(n,o={})=>{const q=S.paper(G.tf(n.shape,{sy:-1}),{...n.o,res:(n.o.res||1.1)*(o.res||1),paint:n.o.paint?(c,r)=>{c.save();c.scale(1,-1);n.o.paint(c,r);c.restore();o.after&&o.after(c)}:undefined});return q};
const apexUp=(o={})=>{const a=K.apex(S,{...o,x:-9000,y:-9000,lesion:0}),g=S.group({x:o.x,y:o.y,s:o.s||1}),P={};a.hide(-1e8);for(const k of['bone','root','canal','fill'])if(a.parts[k])P[k]=turn(a.parts[k],{res:o.res,after:k==='bone'?c=>ligament(c,G.tf(a.parts.root.shape,{sy:-1})[0],21.5,{step:15.5,w:9.4}):null});g.parts=P;const f=p=>[p[0],-p[1]];g.at={foramen:f(a.at.foramen),apex:f(a.at.apex),constriction:f(a.at.constriction),path:a.at.path.map(f),laterals:a.at.laterals.map(f)};return g};
const T8=B.b8.t0,tLon=at('b8','London')-.3,s8=set(34);
const A8=apexUp({x:500,y:1056,s:1.62,curve:.3,fill:.7,pulp:'pdl',seed:5,w:900,h:760,res:1.5});
s8.add(S.paper(FULL(),{color:'#5a301d',to:'#331710',lift:0,thick:0,rim:0,rough:0,shadow:0,grainy:false}));
const HO=[A8.at.foramen[0]-8,A8.at.foramen[1]-50],R8=136;
// new bone: paler, finer, laid down in rings from the rim inward
const NBS=G.blob(0,0,R8*1.27,R8*1.24,{seed:9,amp:.03}),SOCK=G.tf([G.offset(A8.parts.root.shape,64)[0]],{x:-HO[0],y:-HO[1]}),newB=S.paper(NBS,{color:'#fff1d2',to:'#f0d2a0',x:HO[0],y:HO[1],px:0,py:0,lift:0,thick:0,rim:0,plies:0,shadow:0,rough:.3,res:1.9,paint:c=>{const sh=NBS;M.trabecle(c,sh,{seed:77,pitch:27,open:.92,strut:.27,mid:'#dcb277',mid2:'#c08d52',deep:'#a26c3c',keep:()=>true});
 // the socket lining and the ligament round the tip are left open: they come back too
 c.save();c.globalCompositeOperation='destination-out';trace(c,SOCK);c.fillStyle='#000';c.fill();c.restore()}});
const les8=ember({x:HO[0],y:HO[1],r:R8,fx:8,fy:46,seed:6,res:2.2});
A8.add(A8.parts.bone,newB,les8,A8.parts.root,A8.parts.canal,A8.parts.fill);s8.add(A8);
const w8=([x,y])=>[500+x*1.62,1056+y*1.62],FO=w8(A8.at.foramen),V8=veil({x:FO[0],y:FO[1]-20,r:1000,ry:.98,color:'#1a1536',warm:'#fff2da',ember:'#b07e62',in:.26,mid:.6,a:.95}),P8=pool({x:FO[0],y:FO[1]-60,r:420,a:.6,seed:12}),F8=flame({x:FO[0]+2,y:FO[1]+10,h:250,w:158,seed:33});
s8.add(V8,P8,F8);
{const t=T8,u=at('b8','heal')-.05,v=at('b8','Usually')-.2;
 // dive from the candle into the same root tip
 T67.forEach(q=>{q.f.to(t-.34,{h:20},.2,'in')});lev.exit(t-.4,{y:'-=520'},.3,'in');S.cam.to(t-.34,{s:3,x:TX[0]-540,y:TY-960},.36,'in');s6.hide(t+.06);S.cam.to(t+.03,{s:1.25,x:FO[0]-540,y:FO[1]-930},.01,'lin').to(t+.05,{s:1.04,x:14,y:0},1.0,'out').to(v,{s:1.1,x:30,y:-34},2.2,'sine');s8.show(t+.03);S.sfx(t-.3,'whoosh',.8);
 F8.from(t,{h:320},.6,'out');F8.to(u,{h:0,w:30},.42,'in');P8.to(u,{g:0},.5,'sine');s8.add(smoke({x:FO[0],y:FO[1]-10,t:u+.3,d:1.7,h:330}));S.sfx(u+.3,'drop',.4);
 [.82,.6,.38,.17,0].forEach((k,i)=>{les8.to(v+i*.14,{s:Math.max(k,.001)},.13,'soft');S.sfx(v+i*.14,'tick',.35)});les8.hide(v+.72)}

// ---------- London by night: two towers of bone on one ground line ----------
const s8b=set(36),GY=1316,H100=570,TWX=[290,790],PC=[75,84],TW=216;
const sky8=S.paper(FULL(),{color:'#17224d',to:'#3a4f88',lift:0,thick:0,rim:0,rough:0,shadow:0,plies:0,grainy:false,res:1.1,paint:c=>{const r=rng(44),g=c.createLinearGradient(0,480,0,1330);g.addColorStop(0,'#0f173e');g.addColorStop(.42,'#2a3e7c');g.addColorStop(.74,'#6470a8');g.addColorStop(1,'#d8a283');c.fillStyle=g;c.fillRect(-200,430,1500,1100);
 for(let i=0;i<110;i++){const x=r()*1080,y=490+r()*360,k=1+r()*1.8,o=.35+r()*.6;if(y>540&&y<735&&x>130&&x<950)continue;dot(c,x,y,k,'#fff4d0',o)}
 // the moon in a stack of haloes, each ring its own sheet
 for(const[k,a,b]of[[158,'#22316a','#2a3b78'],[118,'#2b3c7a','#35488a'],[82,'#38509a','#4a60a4']])cut(c,G.blob(540,672,k,k*.97,{seed:k,amp:.02}),{color:a,to:b,lift:5,rough:.4,rim:.6});
 cut(c,G.ellipse(540,672,54),{color:'#fff8e0',to:'#e9d29c',lift:8,rough:.3,paint:q=>{for(const[x,y,s2]of[[516,652,12],[566,688,15],[564,646,7],[518,696,8]])hole(q,G.ellipse(x,y,s2),{color:'#e3cc98',depth:3,rough:.2})}});
 const cl=(x,y,w,h,a,b)=>{for(const[dx,dy,k,co]of[[-w*.08,-h*.16,1.1,a],[0,0,1,b]]){const P=[[-1,0],[-.86,-.3],[-.62,-.34],[-.44,-.72],[-.16,-.98],[.12,-.84],[.28,-.56],[.5,-.66],[.72,-.44],[.84,-.18],[1,.02],[.7,.17],[.2,.13],[-.3,.19],[-.76,.15]].map(([u,v])=>[x+dx+u*w*k,y+dy+v*h*k]);cut(c,G.smooth(P),{color:co,to:dk(co,.14),lift:6,rough:.4,paint:q=>{M.lines(q,[G.smooth(P.slice(2,10).map(([X,Y])=>[X,Y+13]),false)[0]],{color:'#cdd7ff',w:2,a:.3})}})}};
 cl(96,818,170,66,'#33488a','#4259a0');cl(1000,806,180,70,'#33488a','#4259a0');cl(392,930,150,46,'#50629f','#6072ae');cl(760,962,170,48,'#50629f','#6072ae');
 const win=(q,x,y,w,h,k=.5)=>{if(r()<k){q.fillStyle=r()>.3?'#ffd47a':'#ffefc2';q.fillRect(x,y,w,h)}};
 // the far city, paler with distance: roofs, spires and one glass needle
 for(const[co,to2,y0,a0,sd]of[['#6a74a8','#a98c98',1104,58,3],['#4d5f9c','#75709a',1160,64,9]]){const q=rng(sd),p=[[-180,1420]];for(let x=-180;x<1260;){const w=34+q()*58,h=y0-q()*a0,t=q();if(t>.8)p.push([x,h],[x+w*.42,h],[x+w*.5,h-52-q()*30],[x+w*.58,h],[x+w,h]);else if(t>.55)p.push([x,h+16],[x+w/2,h-8],[x+w,h+16]);else p.push([x,h],[x+w,h]);x+=w}p.push([1260,1420]);cut(c,[p],{color:co,to:to2,lift:7,rough:.3});if(sd===3)cut(c,G.poly([[616,1400],[640,900],[646,886],[652,900],[676,1400]]),{color:'#8391c4',to:'#b2a0b4',lift:5,rough:.1,paint:w=>{M.lines(w,[[[646,890],[640,1400]],[[646,890],[658,1400]]],{color:'#e6ebff',w:1.8,a:.5})}})}
 const far='#30427c',far2='#26356a';
 c.save();c.translate(1000,1002);for(const[R,w,co]of[[172,10,'#5a70b0'],[158,3,'#a9b8e6']]){c.shadowColor='rgba(6,10,34,.5)';c.shadowBlur=6;c.shadowOffsetX=3;c.shadowOffsetY=6;c.lineWidth=w;c.strokeStyle=co;c.beginPath();c.arc(0,0,R,0,7);c.stroke()}c.shadowColor='transparent';for(let i=0;i<24;i++){const a=i/24*TAU;line(c,[[0,0],[Math.cos(a)*158,Math.sin(a)*158]],{color:'#a4b4e4',w:1.6,a:.65});cut(c,G.ellipse(Math.cos(a)*184,Math.sin(a)*184,9,7),{color:'#ffd98a',lift:2,rough:0,th:0})}cut(c,G.poly([[-8,0],[8,0],[70,340],[40,340]]),{color:'#5a70b4',lift:4,rough:.2});cut(c,G.poly([[-8,0],[8,0],[-40,340],[-70,340]]),{color:'#5a70b4',lift:4,rough:.2});cut(c,G.ellipse(0,0,16),{color:'#a9b8e6',lift:4,rough:0});c.restore();
 // St Paul's
 {const x=66,y=1190;cut(c,G.rect(x-150,y-120,300,260),{color:far,to:far2,lift:9,rough:.4});cut(c,G.rect(x-96,y-126,192,12),{color:'#8c9ed4',to:'#5b70ae',lift:4,rough:.2});cut(c,G.rect(x-84,y-214,168,92),{color:'#3a4d8c',to:far,lift:6,rough:.3});for(let i=0;i<8;i++)cut(c,G.rect(x-78+i*21,y-206,9,82),{color:'#8c9ed4',to:'#5b70ae',lift:3,rough:.1,th:0});cut(c,G.rect(x-92,y-220,184,10),{color:'#8c9ed4',to:'#5b70ae',lift:4,rough:.2});cut(c,`M${x-86} ${y-218} C${x-84} ${y-336} ${x+84} ${y-336} ${x+86} ${y-218}Z`,{color:'#7d92cf',to:'#445aa2',lift:7,rough:.3,paint:q=>{for(let i=-3;i<=3;i++)M.lines(q,[G.smooth([[x+i*24,y-218],[x+i*19,y-276],[x+i*6,y-310]],false)[0]],{color:'#2b3c78',w:3,a:.6})}});cut(c,G.rect(x-15,y-350,30,44),{color:'#8ca2da',lift:4,rough:.2});cut(c,`M${x-16} ${y-348} C${x-12} ${y-374} ${x+12} ${y-374} ${x+16} ${y-348}Z`,{color:'gold',lift:3,rough:.1});line(c,[[x,y-368],[x,y-404]],{color:'#e8c060',w:4});line(c,[[x-9,y-392],[x+9,y-392]],{color:'#e8c060',w:4});for(let i=0;i<9;i++)for(let j=0;j<4;j++)win(c,x-134+i*31,y-98+j*30,10,16,.45)}
 // Elizabeth Tower in the gap between the two bone towers
 {const x=540,w=104,y=1400,t=888;cut(c,G.rect(x-w/2,t+120,w,y-t-120),{color:'#c4924a',to:'#7a5226',lift:14,rough:.3,paint:q=>{for(const d of[-46,46])cut(q,G.rect(x+d-5,t+120,10,500),{color:'#dcae62',to:'#8f6428',lift:3,rough:.1,th:0});for(let i=0;i<5;i++)for(let j=0;j<14;j++){hole(q,G.rrect(x-42+i*18.6,t+140+j*34,9,25,4),{color:j%3===1&&r()>.3?'#ffe09a':'#4a2f16',depth:3,rough:0})}for(let j=1;j<5;j++)cut(q,G.rect(x-w/2,t+134+j*102,w,5),{color:'#e2b766',lift:2,rough:0,th:0})}});
  cut(c,G.rect(x-w/2-8,t,w+16,124),{color:'#dcae5c',to:'#9a6c2c',lift:9,rough:.2});cut(c,G.rect(x-w/2-14,t+114,w+28,12),{color:'gold',lift:4,rough:.2});cut(c,G.rect(x-w/2-14,t-6,w+28,12),{color:'gold',lift:4,rough:.2});
  cut(c,G.ellipse(x,t+60,48),{color:'gold',lift:4,rough:.1});cut(c,G.ellipse(x,t+60,41),{color:'#fffdf2',to:'#ffeab4',lift:0,rough:.1,th:0});for(let i=0;i<12;i++){const a=i/12*TAU;line(c,[[x+Math.cos(a)*32,t+60+Math.sin(a)*32],[x+Math.cos(a)*38,t+60+Math.sin(a)*38]],{color:'#26325c',w:3})}line(c,[[x,t+60],[x-13,t+40]],{color:'#26325c',w:6});line(c,[[x,t+60],[x+6,t+29]],{color:'#26325c',w:4});dot(c,x,t+60,4,'#26325c');
  for(const d of[-1,1])cut(c,G.poly([[x+d*56,t-4],[x+d*52,t-40],[x+d*48,t-4]]),{color:'gold',lift:3,rough:.1});
  cut(c,G.poly([[x-w/2-2,t-4],[x-22,t-76],[x+22,t-76],[x+w/2+2,t-4]]),{color:'#5a70b0',to:'#33458a',lift:6,rough:.2,paint:q=>{for(let i=0;i<5;i++)win(q,x-36+i*17,t-34,8,16,1)}});cut(c,G.rect(x-20,t-106,40,32),{color:'gold',lift:4,rough:.2,paint:q=>{for(const d of[-11,-1,9])hole(q,G.rrect(x+d-2,t-102,7,24,3),{color:'#5a3a12',depth:2,rough:0})}});cut(c,G.poly([[x-24,t-104],[x,t-196],[x+24,t-104]]),{color:'#6a80c0',to:'#3a4d92',lift:5,rough:.2});line(c,[[x,t-190],[x,t-222]],{color:'#e8c060',w:4});cut(c,G.ellipse(x,t-196,5),{color:'gold',lift:2,rough:0})}
 // near roofs with chimneys, two street lamps, the embankment and the river
 for(const[x,w,h]of[[-60,120,120],[60,90,170],[150,70,110],[424,52,104],[614,50,118],[880,80,120],[950,110,170],[1050,120,130]]){cut(c,G.rect(x+w*.68,GY-h-44,13,40),{color:'#2c3b70',to:'#18224a',lift:4,rough:.2});cut(c,G.poly([[x,1400],[x,GY-h],[x+w/2,GY-h-24],[x+w,GY-h],[x+w,1400]]),{color:'#263569',to:'#141d42',lift:9,rough:.4,paint:q=>{for(let i=0;i<Math.floor(w/22);i++)for(let j=0;j<Math.floor(h/28);j++)win(q,x+10+i*22,GY-h+14+j*28,9,13,.5)}})}
 for(const x of[442,638]){c.save();c.globalCompositeOperation='screen';const q=c.createRadialGradient(x,GY-126,2,x,GY-126,86);q.addColorStop(0,'rgba(255,236,180,.95)');q.addColorStop(.3,'rgba(255,204,120,.38)');q.addColorStop(1,'rgba(255,180,90,0)');c.fillStyle=q;c.fillRect(x-90,GY-216,180,180);c.restore();cut(c,G.rrect(x-3.5,GY-108,7,112,2),{color:'#3a4a86',to:'#161f46',cyl:'x',lift:4,rough:0});cut(c,G.rect(x-10,GY-16,20,18),{color:'#3a4a86',to:'#161f46',lift:3,rough:0});cut(c,G.ellipse(x,GY-126,13),{color:'#fffbe6',to:'#ffe6a4',lift:2,rough:0});cut(c,G.rrect(x-9,GY-112,18,6,2),{color:'gold',lift:2,rough:0});cut(c,G.ellipse(x,GY-141,4),{color:'gold',lift:1,rough:0})}
 cut(c,G.rect(-170,GY-4,1420,200),{color:'#2f4180',to:'#121a3c',lift:10,rough:.4,paint:q=>{for(const[x,co,k]of[[60,'#ffd98a',.3],[442,'#ffe2a0',.55],[540,'#ffd98a',.5],[638,'#ffe2a0',.55],[1000,'#ffd98a',.3]])for(let j=0;j<11;j++){const w2=8+r()*26;line(q,[[x-w2/2+(r()-.5)*14,GY+16+j*8],[x+w2/2+(r()-.5)*14,GY+16+j*8]],{color:co,w:2.6,a:k*(1-j/13)})}for(let i=0;i<34;i++){const x=r()*1120-20,y=GY+14+r()*80,w2=20+r()*60;line(q,[[x,y],[x+w2,y+1]],{color:'#7f95d2',w:2,a:.22})}}});cut(c,G.rect(-170,GY-9,1420,15),{color:'#a8906a',to:'#5f4d34',lift:5,rough:.3})}});
s8b.add(sky8);
const V8b=veil({x:540,y:940,r:1130,ry:.86,color:'#1b2350',warm:'#fff3dc',ember:'#a9aed0',in:.3,mid:.68,a:.8});s8b.add(V8b);
// one course of bone = 5 in 100
const course=(h)=>free([-TW/2-10,-h-4,TW/2+10,6],c=>{cut(c,G.rrect(-TW/2,-h,TW,h,5),{color:'#fbe9c4',to:'#dcb67e',lift:0,rough:.4,th:3,paint:q=>{const sh=G.rrect(-TW/2+7,-h+6,TW-14,h-11,4);cut(q,sh,{color:'#e9c891',to:'#cfa264',lift:0,rough:0,th:0});M.trabecle(q,sh,{seed:h*3+5,pitch:17,open:.9,strut:.24,mid:'#c08d52',mid2:'#8d5a30',deep:'#5b321c',keep:()=>true})}});line(c,[[-TW/2+3,-h+2],[TW/2-3,-h+2]],{color:'#fffaf0',w:2.6,a:.9})},{lift:7,res:1.5,tex:.3});
const CH=H100/20,full5=course(CH),part=course(CH*.8);
const tow=TWX.map((x,k)=>{const n=PC[k]/5,L2=[];for(let i=0;i<Math.ceil(n-1e-9);i++){const m=n-i<.999?part:same(course(CH),full5);m.k.x=[{t:-1e9,d:0,a:x,b:x,e:z=>z}];m.k.y=[{t:-1e9,d:0,a:GY-i*CH,b:GY-i*CH,e:z=>z}];s8b.add(m);L2.push(m)}return L2});
// the outline of 100 in 100
const ghost=S.dyn((c,t)=>{const a=ghost.get('g',t);if(a<.01)return;for(const x of TWX){c.save();c.setLineDash([15,10]);c.globalAlpha*=a;for(const[d,w,s2]of[[2,5,'rgba(8,10,30,.55)'],[0,4,'#ffe08a']]){c.lineWidth=w;c.strokeStyle=s2;c.beginPath();c.moveTo(x-TW/2-8+d,GY);c.lineTo(x-TW/2-8+d,GY-H100+d);c.lineTo(x+TW/2+8+d,GY-H100+d);c.lineTo(x+TW/2+8+d,GY);c.stroke()}c.restore()}},{});ghost.set(-1e9,{g:0});s8b.add(ghost);
// at the foot: a lit candle and an unlit one
const foot=[0,1].map(i=>{const x=i?934:146,g=S.group({x,y:GY-2}),s=.24,t=free([-34,-166,34,8],c=>mini(c,0,0,s,i?{...WARM,p:'#7a4a34'}:{...WARM,p:'#a8322a'}),{lift:9,res:1.8});g.add(t);let f;if(!i){f=flame({x:-1,y:-646*s+8,h:0,seed:41});g.add(pool({x:0,y:-646*s-40,r:190,a:.55,seed:5}),f)}s8b.add(g);return{g,f}});
{const t=tLon,h=at('b8','healing')-.1,l=at('b8','less')-.1,p=at('b8','pain')-.08;
 s8b.from(t,{y:'+=1060'},.5,'out');s8.hide(t+.55);S.sfx(t,'slide',.6);S.cam.to(t,{s:1,x:0,y:0},.5,'io').to(t+1,{s:1.03,y:3},4.4,'sine');
 ghost.to(h-.45,{g:.95},.4,'sine');
 const N15=15;tow.forEach((L2,k)=>L2.forEach((n,i)=>{const w=i<N15?h+i*.075:l+(i-N15)*.2;n.from(w,{y:'-=64',a:0},.2,'bounce');if(i%3===0)S.sfx(w,'tap',.25)}));
 const n1=S.text('75%',{x:TWX[0],y:675,size:128,color:'enamel',lift:12}),n2=S.text('84%',{x:TWX[1],y:675,size:128,color:'yellow',to:'gold2',lift:12});s8b.add(n1,n2);n1.from(h+N15*.075,{s:.4,a:0},.42,'back');n2.from(l+.45,{s:.4,a:0},.42,'back');S.sfx(l+.5,'pop',.5);
 const t1=S.tag('pain',{x:TWX[0],y:1250,size:46,color:'red',ink:'enamel',r:14}),t2=S.tag('no pain',{x:TWX[1],y:1250,size:46,color:'cream',r:14}),cap=S.text('Roots healed, first treatments',{x:540,y:587,size:44,weight:600,color:'enamel',lift:5});s8b.add(t1,t2,cap);cap.from(h-.2,{a:0,y:'+=20'},.35,'soft');t2.from(l+.1,{y:'+=50',a:0},.4,'back');t1.from(p,{y:'+=50',a:0},.4,'back');
 foot[0].f.to(p,{h:150},.3,'out').to(p+.3,{h:112},.6,'spring');S.sfx(p,'whoosh',.5)}

// ================= b9: inside the canal. What stays behind could do both =================
const T9=B.b9.t0,s9=set(42);
s9.add(S.paper(FULL(),{color:'#5a301d',to:'#331710',lift:0,thick:0,rim:0,rough:0,shadow:0,grainy:false}));
const Z9=1.92,A9=apexUp({x:596,y:1134,s:Z9,curve:.3,fill:null,pulp:'pdl',seed:8,w:940,h:760,laterals:[[.8,-1]],res:1.6}),w9=([x,y])=>[596+x*Z9,1134+y*Z9],l9=([x,y])=>[(x-596)/Z9,(y-1134)/Z9];
const LT=w9(A9.at.laterals[0]),FM=w9(A9.at.foramen),HB=[LT[0]-104,LT[1]-34],les9=ember({x:l9(HB)[0],y:l9(HB)[1],s:1/Z9,r:112,fx:98,fy:32,seed:9,cool:true});
A9.add(A9.parts.bone,les9,A9.parts.root,A9.parts.canal);s9.add(A9);
const pathAt=u=>{const P=A9.at.path,i=clamp(u)*(P.length-1),k=Math.min(P.length-2,Math.floor(i));return w9([lerp(P[k][0],P[k+1][0],i-k),lerp(P[k][1],P[k+1][1],i-k)])};
const V9=veil({x:pathAt(.72)[0],y:pathAt(.72)[1]-30,r:1010,ry:.98,color:'#161233',warm:'#fff1da',ember:'#a87663',in:.24,mid:.58,a:1}),G9=pool({x:pathAt(.7)[0],y:pathAt(.7)[1],r:300,a:0,color:'#a8e05a',fl:.5,seed:3}),P9=pool({x:FM[0],y:FM[1]-70,r:330,a:.3,seed:15});s9.add(V9,G9,P9);
// a film of bacteria on the canal wall: rods, pairs and short chains, all smooth
const CW9=G.tf(A9.parts.canal.shape,{x:596,y:1134,s:Z9}),bx9=G.bbox(CW9),film9=free([bx9.x-6,bx9.y-6,bx9.x+bx9.w+6,bx9.y+bx9.h+6],c=>{c.save();trace(c,CW9);c.clip();const P=[];for(let i=0;i<=26;i++)P.push(pathAt(lerp(.34,.94,i/26)));for(const[k,al,a,b]of[[1,.62,'#8da74a','#566b2c'],[.7,.5,'#bcd272','#86a045']]){c.globalAlpha=al;cut(c,G.strip(P,t=>k*2*lerp(66,19,t)*(1-.09*Math.sin(t*25+k*7))*Math.min(1,(1-t)*8+.1)),{color:a,to:b,lift:0,rough:0,th:0})}c.restore()},{lift:0,shadow:0,res:1.4,tex:.25});s9.add(film9);
const bug=({x,y,r,color,kind,rot})=>{const hi=lt(color,.38),lo=dk(color,.28),W=r*1.75,H=r*1.15,n=free([-W-8,-H-8,W+8,H+10],c=>{
  const ball=(X,Y,q)=>{cut(c,G.ellipse(X,Y,q),{color,to:lo,lift:3,rough:0,th:2.6});cut(c,G.ellipse(X-q*.1,Y-q*.13,q*.7),{color:hi,to:color,lift:1.4,rough:0,th:0});c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(X-q*.34,Y-q*.42,q*.26,q*.13,-.55,0,7);c.fill()};
  if(kind==='rod'){const w=r*1.62,h=r*.56;cut(c,G.rrect(-w,-h,2*w,2*h,h),{color,to:lo,lift:3,rough:0,th:2.6});cut(c,G.rrect(-w*.86,-h*.74,w*1.72,h*1.3,h*.65),{color:hi,to:color,lift:1.4,rough:0,th:0});M.lines(c,[[[0,-h*.9],[-h*.12,0],[0,h*.9]]],{color:lo,w:r*.13,a:.55});c.strokeStyle='rgba(255,255,255,.75)';c.lineCap='round';c.lineWidth=r*.13;c.beginPath();c.moveTo(-w*.68,-h*.42);c.lineTo(-w*.16,-h*.42);c.stroke()}
  else if(kind==='pair'){ball(r*.62,r*.1,r*.72);ball(-r*.6,-r*.06,r*.76)}
  else{ball(r*1.02,r*.3,r*.58);ball(0,-r*.02,r*.62);ball(-r*1.02,r*.22,r*.6)}},{x,y,lift:7,res:1.8,tex:.25});n.k.rot=[{t:-1e9,d:0,a:rot,b:rot,e:z=>z}];return n};
const MB=[];{const r=rng(19),col=['#86bd4c','#9466c0','#a9cf58','#6aa84a','#7a52ae'];for(let i=0;i<22;i++){const u=.45+i*.0208,[x,y]=pathAt(u),a=pathAt(u+.012),b=pathAt(u-.012),dir=Math.atan2(a[1]-b[1],a[0]-b[0])*57.3,g=clamp((u-.45)/.44),d=(i%2?1:-1)*lerp(38,8,g)*(.55+r()*.45),kind=['rod','pair','chain'][(i*2+(i>>2))%3],m=bug({x:x+d,y,r:lerp(23,12.5,g)*(.86+r()*.28),color:col[(i*3)%5],kind,rot:kind==='rod'?dir+(r()-.5)*44:dir+(r()-.5)*120});MB.push(m);s9.add(m)}}
const F9=flame({x:FM[0]+3,y:FM[1]+8,h:0,seed:52});s9.add(F9);
// two threads, dashed: suggested, not shown
const thr=(pts)=>{const P=G.smooth(pts,false)[0],n=S.dyn((c,t)=>{const u=clamp(n.get('g',t));if(u<=0)return;const k=Math.max(2,Math.ceil(P.length*u)),q=P.slice(0,k);c.save();c.lineCap='round';c.lineJoin='round';c.setLineDash([22,17]);for(const[dx,dy,w,s2]of[[4,8,12,'rgba(10,4,20,.5)'],[0,0,11,'#9a6414'],[-1,-1.5,7,'#ffdd7c']]){c.lineWidth=w;c.strokeStyle=s2;c.beginPath();q.forEach(([x,y],i)=>i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy));c.stroke()}c.setLineDash([]);if(u>.97){const e=P[P.length-1],b=P[Math.max(0,P.length-5)],a=Math.atan2(e[1]-b[1],e[0]-b[0]);c.translate(e[0],e[1]);c.rotate(a);for(const[dx,dy,s2]of[[4,7,'rgba(10,4,20,.5)'],[0,0,'#ffdd7c']]){c.fillStyle=s2;c.beginPath();c.moveTo(24+dx,dy);c.lineTo(-10+dx,-17+dy);c.lineTo(-3+dx,dy);c.lineTo(-10+dx,17+dy);c.closePath();c.fill()}}c.restore()},{});n.set(-1e9,{g:0});return n};
const o9=pathAt(.66),TA=thr([[o9[0]+46,o9[1]-6],[o9[0]+190,o9[1]-60],[FM[0]+148,FM[1]+36],[FM[0]+62,FM[1]-58]]),TB=thr([[o9[0]-46,o9[1]+18],[o9[0]-130,o9[1]+92],[HB[0]+112,HB[1]+168],[HB[0]+38,HB[1]+84]]);s9.add(TA,TB);
const lf=S.tag('flare-up',{x:566,y:684,size:46,color:'red',ink:'enamel',r:14}),ln=S.tag('not healed',{x:210,y:HB[1]-172,size:46,color:'cream',r:14});s9.add(lf,ln);
{const t=T9,i=at('b9','infection')-.1,c=at('b9','canal')-.1,u=at('b9','canal')+.12,b=at('b9','cause')-.02;
 S.cam.to(t-.32,{s:3.4,x:146-540,y:1240-960},.34,'in');s8b.hide(t+.05);s9.show(t+.02);S.cam.to(t+.02,{s:1.5,x:pathAt(.55)[0]-540,y:pathAt(.55)[1]-960},.01,'lin').to(t+.04,{s:1.16,x:28,y:46},1.3,'out').to(i,{s:1.04,x:0,y:6},2.4,'sine');S.sfx(t-.26,'whoosh',.7);
 MB.forEach((m,k)=>{const w=i+k*.032;m.from(w,{s:.1,a:0},.34,'back');m.sway({rot:7+k%4,period:1.9+k%5*.3,phase:k*.13})});film9.from(i-.05,{wipe:0},.85,'soft');G9.to(i,{g:.62},.6,'sine').to(c,{g:1},.25,'out').to(c+.3,{g:.6},.6,'sine');S.sfx(i,'pop',.5);
 TA.to(u,{g:1},.42,'soft');TB.to(b-.4,{g:1},.42,'soft');S.sfx(u,'slide',.5);
 F9.to(u+.36,{h:205},.26,'out').to(u+.62,{h:165},.6,'spring');P9.to(u+.36,{g:.95},.2,'out').to(u+.62,{g:.6},.6,'sine');les9.to(b,{s:1.12/Z9},.2,'out').to(b+.2,{s:1/Z9},.5,'spring');lf.from(u+.36,{s:.5,a:0},.34,'back');ln.from(b,{s:.5,a:0},.34,'back');S.sfx(b,'thud',.5)}

// ================= b10: the decision. Whom to warn, and when to open the jar =================
const T10=B.b10.t0,s10=set(44),J10=upperJaw([{k:'canine',x:-72,edge:1344,s:.86},{k:'incisor',x:172,edge:1338,s:.92,p:'red',les:112},{k:'incisor',x:438,edge:1338,s:.92,p:'pdl'},{k:'incisor',x:660,edge:1326,s:.82},{k:'canine',x:884,edge:1344,s:.86},{k:'premolar',x:1100,edge:1340,s:.86}],{seed:29}),a10=J10.t[1],b10=J10.t[2];
s10.add(S.paper(FULL(),{color:'#1c1330',to:'#120d24',lift:0,thick:0,rim:0,rough:0,shadow:0,grainy:false}),J10);
const V10=veil({x:330,y:820,r:1180,ry:.94,color:'#171a3c',warm:'#fff0d4',ember:'#b98a70',in:.24,mid:.56,a:1}),R10=pool({x:a10.tip[0],y:a10.tip[1],r:200,a:.5,color:'#ff3b2c',seed:4}),P10=pool({x:a10.tip[0],y:a10.tip[1]-60,r:340,a:.55,seed:9});s10.add(V10,R10,P10);
const F10=flame({x:a10.tip[0],y:a10.tip[1]+12,h:150,seed:61});s10.add(F10);
// a niche cut into the same bone holds the capsule and the patient who needs it
const NX=838,nic=(k=0)=>archP(NX-206+k,NX+206-k,1420,600+k*.9,.8),niche10=S.paper(nic(-34),{color:'#d9b27a',to:'#a8743c',lift:22,thick:6,plies:0,rough:.6,res:1.2,paint:c=>{cut(c,nic(-20),{color:'#f3dfb8',to:'#d6ae72',lift:6,rough:.6});cut(c,nic(-8),{color:'#fff4dc',to:'#e6c890',lift:5,rough:.4});hole(c,nic(),{color:'#27356f',to:'#11193f',depth:26,rough:.4,paint:q=>{for(const[k,a,b]of[[30,'#1f2b5f','#0e1536'],[64,'#192450','#0b112c']])hole(q,nic(k),{color:a,to:b,depth:10,rough:.7});const r=rng(5);for(let i=0;i<26;i++)dot(q,NX-190+r()*380,640+r()*330,1.4+r()*1.8,'#ffe6a0',.3+r()*.4)}});
 cut(c,G.rect(NX-206,1176,412,30),{color:'#8a4a26',to:'#54280f',lift:12,rough:.3});cut(c,G.rect(NX-206,1173,412,6),{color:'gold',lift:2,rough:.1});hole(c,G.rect(NX-206,1206,412,230),{color:'#1a1233',to:'#0d0a1f',depth:10,rough:.2})}});s10.add(niche10);
const P10b=pool({x:NX,y:1040,r:300,a:.2,seed:14,fl:.4});s10.add(P10b);
// the feverish patient: a cameo with a thermometer
const por=S.group({x:NX,y:752,s:.93});{const c8={h:'#5b3426'};
 por.add(free([-134,-150,134,150],c=>{cut(c,scal(104,126,24,.045),{color:'gold',lift:0,rough:.2,th:6});cut(c,G.ellipse(0,0,97,119),{color:'#b9822e',to:'#e9bd58',lift:3,rough:.2});for(let i=0;i<32;i++){const a=i/32*TAU;dot(c,Math.cos(a)*92,Math.sin(a)*114,2.8,'#fff0b8',.9)}cut(c,G.ellipse(0,0,86,108),{color:'gold',lift:3,rough:.2});hole(c,G.ellipse(0,0,79,101),{color:'#6a8fd0',to:'#2c4688',depth:11,rough:.2});
  c.save();trace(c,G.ellipse(0,0,79,101));c.clip();c.translate(-2,10);c.scale(.76,.76);cut(c,[G.smooth(PROF)[0]],{color:'#fbe6cf',to:'#d9a987',lift:7,rough:.2,th:2});cut(c,G.smooth([[-78,140],[-50,114],[-16,100],[46,90],[106,106],[126,150],[-78,150]]),{color:'#8fb3e6',lift:5,rough:.3});cut(c,G.smooth([[-62,-88],[-34,-130],[22,-138],[76,-104],[92,-40],[92,30],[78,60],[50,40],[34,20],[30,-20],[10,-56],[-28,-72]]),{color:'#7a4a30',to:'#3f2418',lift:6});M.lines(c,[[[-58,-57],[-40,-63]]],{color:'#5b3426',w:3.4,a:.9});M.lines(c,[[[-52,-46],[-46,-42],[-38,-45]]],{color:'#5b3426',w:3,a:.9});c.restore()},{lift:16,res:2}));
 const inOval=(draw,o={})=>free([-84,-106,84,106],c=>{c.save();trace(c,G.ellipse(0,0,78,100));c.clip();c.translate(-2,10);c.scale(.76,.76);trace(c,[G.smooth(PROF)[0]]);c.clip();draw(c);c.restore()},{lift:0,shadow:0,res:2,tex:.2,...o});
 const hot=inOval(c=>{const g=c.createRadialGradient(-22,-4,4,-16,0,86);g.addColorStop(0,'rgba(232,58,40,.85)');g.addColorStop(.5,'rgba(232,80,56,.5)');g.addColorStop(1,'rgba(232,90,60,.12)');c.fillStyle=g;c.fillRect(-120,-150,260,300)}),
  spr=free([-84,-106,84,106],c=>{c.save();trace(c,G.ellipse(0,0,78,100));c.clip();c.translate(-2,10);c.scale(.76,.76);
   // the side of the jaw swells and the redness has run on past the pen line drawn round it
   const sw=[G.smooth([[-61,44],[-47,31],[-22,24],[10,20],[36,26],[47,46],[45,78],[52,104],[78,122],[74,140],[-40,140],[-28,118],[-34,100],[-52,84],[-62,64]])[0]];
   cut(c,sw,{color:'#fbdcc0',to:'#eeb592',lift:5,rough:.2,th:2.4,paint:q=>{for(const[x,y,r,a]of[[-12,56,62,.95],[6,92,52,.72],[22,122,46,.5]]){const g=q.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,`rgba(214,44,38,${a})`);g.addColorStop(.45,`rgba(222,62,50,${a*.72})`);g.addColorStop(1,'rgba(230,90,70,0)');q.fillStyle=g;q.fillRect(-130,-30,280,220)}
    q.fillStyle='rgba(255,246,234,.55)';q.beginPath();q.ellipse(-28,40,17,5,-.28,0,7);q.fill()}});
   c.save();c.lineCap='round';c.lineWidth=4;c.strokeStyle='#1e2a5a';c.setLineDash([8,9]);c.beginPath();c.ellipse(-8,59,40,29,-.08,0,7);c.stroke();c.restore();
   c.restore()},{lift:0,shadow:0,res:2.4,tex:.25,px:-10,py:40});
 hot.set(-1e9,{a:0});spr.set(-1e9,{a:0});
 // thermometer: glass, brass scale and a red thread that climbs
 const th=S.group({x:-44,y:21,rot:-118});th.add(free([-14,-128,14,18],c=>{cut(c,G.rrect(-8,-122,16,128,8),{color:'#f4f8ff',to:'#b9cbe8',lift:0,rough:.05,th:2});cut(c,G.ellipse(0,8,9,10),{color:'#d9382e',to:'#8e1420',lift:0,rough:.05,th:0});for(let i=0;i<11;i++)line(c,[[1,-24-i*8.6],[i%5?5:7,-24-i*8.6]],{color:'#26325c',w:1.5,a:.8})},{lift:8,res:2.4}));
 const mer=S.dyn((c,t)=>{const h=mer.get('h',t);c.fillStyle='#e0332b';c.beginPath();c.roundRect(-3.4,-h,5,h+6,2.5);c.fill()},{});mer.set(-1e9,{h:26});th.add(mer);por.add(hot,spr,th);por.hot=hot;por.spr=spr;por.mer=mer;por.th=th}
s10.add(por);
// the jar and its capsule
const cap10=S.group({x:NX,y:1172,s:.92});{const a=half6(1),b=half6(0);a.k.x=[{t:-1e9,d:0,a:0,b:0,e:z=>z}];b.set(-1e9,{x:0,y:-92,rot:180,s:.5});a.set(-1e9,{x:0,y:-78,rot:0,s:.53});cap10.add(b,a)}
s10.add(cap10);
const jar=S.group({x:NX,y:1172,s:.87});jar.add(free([-128,-292,128,14],c=>{const p='M-104 0 L-104 -132 C-104 -286 104 -286 104 -132 L104 0Z';c.save();trace(c,G.svg(p));const g=c.createLinearGradient(-104,0,104,0);g.addColorStop(0,'rgba(214,232,255,.62)');g.addColorStop(.1,'rgba(214,232,255,.2)');g.addColorStop(.5,'rgba(214,232,255,.08)');g.addColorStop(.88,'rgba(190,214,250,.2)');g.addColorStop(1,'rgba(224,238,255,.6)');c.fillStyle=g;c.fill();c.lineWidth=4;c.strokeStyle='rgba(236,244,255,.85)';c.stroke();c.restore();c.save();c.lineCap='round';c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=10;c.beginPath();c.moveTo(-80,-34);c.lineTo(-80,-132);c.bezierCurveTo(-78,-176,-64,-206,-40,-222);c.stroke();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=5;c.beginPath();c.moveTo(-62,-30);c.lineTo(-62,-128);c.stroke();c.restore();cut(c,G.rrect(-112,-10,224,18,8),{color:'brass',lift:3,rough:.1});cut(c,G.ellipse(0,-252,13,7),{color:'brass',lift:2,rough:.1});cut(c,G.ellipse(0,-268,18),{color:'gold',lift:4,rough:.1})},{lift:7,res:1.6,tex:.12}));s10.add(jar);
// labels: two to warn, one to hold back for
const r1=S.tag('painful',{x:a10.x,y:1186,size:46,color:'red',ink:'enamel',r:14}),r2=S.tag('non-vital',{x:b10.x,y:1186,size:46,color:'gold',r:14}),r3=S.tag('only for fever or\nspreading infection',{x:NX-12,y:1262,size:38,color:'cream',r:14,res:1.4});s10.add(r1,r2,r3);
{const t=T10,w=at('b10','warn')-.1,p=at('b10','painful')-.1,n=at('b10','non-vital')-.1,s=at('b10','save')-.15,a=at('b10','antibiotics')-.05,f=at('b10','fever')-.1,q=at('b10','spreading')-.1;
 S.cam.to(t-.22,{s:2.2,x:FM[0]-540,y:FM[1]-960},.24,'in');s9.hide(t+.05);s10.show(t+.02);S.cam.to(t+.02,{s:2.1,x:a10.tip[0]-540,y:a10.tip[1]-940},.01,'lin').to(t+.04,{s:1.13,x:300-540,y:-52},1.15,'out').to(s-.05,{s:1.22,x:286,y:-58},.75,'io').to(q+.42,{s:1,x:0,y:0},.72,'io');S.sfx(t-.18,'whoosh',.6);
 jolt(J10.parts.teeth[1],p,2,7,.07);R10.to(p,{g:1.15},.2,'out').to(p+.3,{g:.7},.5,'sine');F10.to(p,{h:206},.24,'out').to(p+.24,{h:158},.7,'spring');P10.to(p,{g:.95},.2,'out').to(p+.3,{g:.6},.6,'sine');r1.from(p+.02,{y:'+=70',a:0,rot:-6},.42,'back');S.sfx(p,'thud',.5);
 jolt(J10.parts.teeth[2],n,1.4,5,.07);r2.from(n+.02,{y:'+=70',a:0,rot:6},.42,'back');S.sfx(n,'tap',.6);[r1,r2].forEach((k,i)=>k.to(s-.02+i*.05,{y:1420},.32,'in').to(q+.74+i*.1,{y:1186},.44,'back'));
 jar.from(a-.05,{y:'-=460'},.42,'bounce');S.sfx(a+.2,'thud',.6);P10b.to(a,{g:.5},.4);
 por.th.from(s+.3,{x:'-=70',y:'+=38',a:0},.4,'back');por.mer.to(f,{h:104},.5,'out');por.hot.to(f,{a:1},.45,'sine');por.th.to(f,{rot:-112},.12,'out').to(f+.12,{rot:-118},.5,'spring');S.sfx(f,'flip',.45);por.spr.set(-1e9,{s:.35}).to(q,{a:1},.12).to(q,{s:1},.7,'back');r3.from(q+.9,{y:'+=60',a:0},.42,'back');S.sfx(q+.95,'tap',.5);
 jar.to(q-.02,{y:'-=70',rot:6},.24,'out').to(q+.22,{x:'+=86',y:1170,rot:12},.42,'bounce');P10b.to(q+.1,{g:1},.4,'out');cap10.to(q+.16,{x:'-=80',y:'-=34',rot:-10},.22,'out').to(q+.38,{y:'+=34',rot:0},.3,'bounce');S.sfx(q+.2,'pop',.5)}
};
