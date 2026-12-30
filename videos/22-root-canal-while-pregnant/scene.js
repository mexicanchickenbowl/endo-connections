// 22 Root canal while pregnant. The real things: the treated molar, the pregnant women, the newborns, the phantom, the study groups and the drug.
// Night look: navy rooms with gold trim. Counts are drawn exactly; bars start at zero and are to scale.
const M=require('../kit2/material.js');
module.exports=(S,T)=>{
const {K,G,D,E,PAL,mix,lerp,clamp,rng,noise1,font,measure,createCanvas}=T,{cut,hole,plies,lines,foil,vessels,trabecle}=M;
const B=S.B,at=(b,w,n)=>S.at(b,w,n),RAD=Math.PI/180,LO=+(process.env.KIT_LO||1),TAU=Math.PI*2;
S.world('house',{gx:820,gy:470});S.opts.frame=false;S.opts.backdrop=[3,2,4];S.opts.glowAt=[620,900];
S.headline('b1',{sub:"It doesn't have to wait"});

// ================= tools =================
// smooth curve through points
const cr=(p,n=12)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,u=t*t,v=u*t;o.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*u+(3*b[j]-a[j]-3*c[j]+d[j])*v)))}}o.push(p[p.length-1]);return o};
const loop=(p,n=10)=>{const m=p.length,o=[];for(let i=0;i<m;i++){const a=p[(i-1+m)%m],b=p[i],c=p[(i+1)%m],d=p[(i+2)%m];for(let k=0;k<n;k++){const t=k/n,u=t*t,v=u*t;o.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*u+(3*b[j]-a[j]-3*c[j]+d[j])*v)))}}return[o]};
const resamp=(p,n)=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const Z=L[L.length-1],o=[];let j=1;for(let i=0;i<n;i++){const d=Z*i/(n-1);while(j<L.length-1&&L[j]<d)j++;const u=(d-L[j-1])/((L[j]-L[j-1])||1);o.push([lerp(p[j-1][0],p[j][0],u),lerp(p[j-1][1],p[j][1],u)])}return o};
const tr=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
const fillS=(c,s,f,a=1)=>{c.save();c.globalAlpha*=a;tr(c,typeof s==='string'?G.svg(s):s);c.fillStyle=PAL[f]||f;c.fill('evenodd');c.restore()};
const ln=(c,p,col,w,a=1)=>{c.save();c.globalAlpha*=a;c.strokeStyle=PAL[col]||col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore()};
const dot=(c,x,y,r,f,a=1)=>{c.save();c.globalAlpha*=a;c.fillStyle=PAL[f]||f;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore()};
const rad=(c,x,y,r,col,a,k=1)=>{const q=T.hex(PAL[col]||col),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,T.rgb(q,a));g.addColorStop(.45,T.rgb(q,a*.45));g.addColorStop(1,T.rgb(q,0));c.save();c.translate(x,y);c.scale(1,k);c.translate(-x,-y);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()};
const lg=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,k])=>g.addColorStop(o,PAL[k]||k));return g};
const word=(c,t,x,y,z,col='night',{w=700,al='center',a=1,rot=0,press=.4,ls=0}={})=>{c.save();c.translate(x,y);c.rotate(rot*RAD);c.font=font(z,w);if(ls)c.letterSpacing=ls+'px';c.textAlign=al;c.textBaseline='alphabetic';c.globalAlpha*=a;if(press){c.fillStyle=`rgba(255,255,255,${press})`;c.fillText(t,z*.012+.6,z*.36+z*.02+.8)}c.fillStyle=PAL[col]||col;c.fillText(t,0,z*.36);c.restore()};
const el=(x,y,a,b,n=64)=>G.ellipse(x,y,a,b,n);
// a free sprite: draw(c) lays many small lit sheets on clear air; silhouette and shadow come from what was drawn. blur = out of focus
const bake=([x,y,w,h],draw,o)=>{const res=(o.res||1)*LO,cw=Math.max(2,Math.ceil(w*res)),ch=Math.max(2,Math.ceil(h*res));let f=createCanvas(cw,ch),c=f.getContext('2d');c.scale(res,res);c.translate(-x,-y);draw(c);
 if(o.blur){const g=createCanvas(cw,ch),q=g.getContext('2d');q.filter=`blur(${o.blur*res}px)`;q.drawImage(f,0,0);f=g}
 const sh=[];if(o.shadow!==0){const k=.25;for(const b of[6,16,38]){const p=Math.ceil(b*.75),t=createCanvas(Math.ceil(w*k)+p*2,Math.ceil(h*k)+p*2),q=t.getContext('2d');q.filter=`blur(${b*.25}px)`;q.drawImage(f,p,p,w*k,h*k);q.filter='none';q.globalCompositeOperation='source-in';q.fillStyle='#030920';q.fillRect(0,0,t.width,t.height);sh.push({c:t,p:p*4,w:t.width*4,h:t.height*4})}}
 return{face:f,sh,x,y,w:cw/res,h:ch/res,b:{x,y,w,h}}};
const art=(box,draw,o={})=>{const n=S.paper(G.rect(...box),{px:0,py:0,lift:12,...o});n.bake=()=>n.sp||(n.sp=bake(box,draw,n.o));return n};
// one shared paper-grain pattern instead of a fresh 1 MB copy for every cut sheet: same pixels, a tenth of the memory
{const q=Object.getPrototypeOf(T.createCanvas(2,2).getContext('2d')),mk=q.createPattern;if(!mk.shared){let one=null;const f=function(i,r){return i===T.TEX&&r==='repeat'?(one=one||mk.call(this,i,r)):mk.call(this,i,r)};f.shared=1;q.createPattern=f}}
const twin=(n,o={})=>{const q=S.paper(G.rect(0,0,2,2),{px:0,py:0,lift:12,...o});q.bake=()=>n.bake();return q}; // same sheet, second node
// a whole set with a camera of its own (set.cam: x y z s rot) and, if wanted, seen only through an opening: path(c,t) in screen space.
// Two sets can be on screen together, each with its own view, and nothing jumps when one of them leaves
const stage=(g,o={})=>{S.nodes=S.nodes.filter(n=>n!==g);g.cam=new T.Node(S,{});g.cam.k={};const C=g.cam,q=C.k;const n=S.dyn((c,t)=>{const sv=[S._cx,S._cy,S._cz,S._cr,S._z],z=q.s?C.get('s',t):1,r=((q.rot?C.get('rot',t):0)+Math.sin(t*.27)*.12)*RAD,A=Math.cos(r)*z,D1=Math.sin(r)*z;
  S._cx=(q.x?C.get('x',t):0)+Math.sin(t*.43)*7+Math.sin(t*.19+1)*6;S._cy=(q.y?C.get('y',t):0)+Math.sin(t*.31+2)*7;S._cz=(q.z?C.get('z',t):0)+Math.sin(t*.23)*10;S._z=z;S._cr=[A,D1,-D1,A,540-540*A+960*D1,960-540*D1-960*A];
  c.save();if(n.path){c.setTransform(1,0,0,1,0,0);c.beginPath();n.path(c,t);c.clip()}S._node(c,g,t,[1,0,0,1,0,0],1,0);c.restore();[S._cx,S._cy,S._cz,S._cr,S._z]=sv},{order:0,...o});n.set=g;g.node=n;n.path=o.path;return g};
const prog=(t,a,d,e='io')=>{const u=clamp((t-a)/d);return(E[e]||E.io)(u)};

// ================= shared paper parts =================
const petalS=(L,W)=>G.svg(`M0 0 C${-W*.55} ${-L*.25} ${-W*.62} ${-L*.78} ${-W*.2} ${-L*.97} C${-W*.08} ${-L*1.03} ${W*.08} ${-L*1.03} ${W*.2} ${-L*.97} C${W*.62} ${-L*.78} ${W*.55} ${-L*.25} 0 0Z`);
// five-petal paper blossom, layered
const blossom=(c,x,y,r,{color='#dfe8fb',to,heart='gold',rot=0,lift=4,n=5,two=true,rough=.35,a=1}={})=>{to=to||mix(color,'ink',.22);const go=(R,o,q)=>{for(let i=0;i<n;i++)cut(c,G.tf(petalS(R,R*1.02),{x,y,rot:rot+o+i*360/n}),{color:mix(color,'#ffffff',q),to,lift:lift*(r>14?1:.6),rough,a,tex:.4,paint:r>22?k=>{const u=(rot+o+i*360/n)*RAD;for(const d of[-.16,0,.16]){const s=Math.sin(u+d),z=-Math.cos(u+d);ln(k,[[x+s*R*.22,y+z*R*.22],[x+s*R*.8,y+z*R*.8]],mix(color,'ink',.35),Math.max(1,R*.018),.35)}}:null})};go(r,0,0);if(two&&r>16)go(r*.66,180/n,.18);cut(c,el(x,y,r*.2,r*.2,20),{color:heart,to:'gold2',lift:lift*.7,rough:.2,a});if(r>26)for(let i=0;i<9;i++){const q=i/9*TAU;dot(c,x+Math.cos(q)*r*.3,y+Math.sin(q)*r*.3,Math.max(1.2,r*.035),'#ffe6a6',a)}};
const leaf=(c,x,y,L,rot,{color='#2f6d7f',to,w=.36,lift=4,vein=true,rough=.5,a=1}={})=>{const s=G.tf(G.svg(`M0 0 C${-L*w} ${-L*.28} ${-L*w*.8} ${-L*.72} 0 ${-L} C${L*w*.8} ${-L*.72} ${L*w} ${-L*.28} 0 0Z`),{x,y,rot});cut(c,s,{color,to:to||mix(color,'ink',.3),lift,rough,a,paint:vein?k=>{k.save();k.translate(x,y);k.rotate(rot*RAD);k.fillStyle='rgba(6,14,34,.16)';k.fillRect(0,-L,L,L);ln(k,[[0,0],[0,-L*.94]],mix(color,'#ffffff',.35),Math.max(1,L*.014),.55);for(let i=1;i<6;i++){const v=-L*i/6.6,m=L*w*.62*Math.sin(Math.PI*(.12+i/6.6*.86));for(const d of[-1,1])ln(k,[[0,v],[d*m,v-L*.09]],mix(color,'#ffffff',.3),Math.max(.8,L*.008),.38)}k.restore()}:null})};
const sprig=(c,pts,{n=7,L=90,color='#2f6d7f',stem,seed=3,tip=true,w=.36,lift=4,ang=52}={})=>{const p=cr(pts,16),r=rng(seed);lines(c,[p],{color:stem||mix(color,'ink',.25),w:Math.max(3,L*.06),taper:.6});for(let i=0;i<n;i++){const u=(i+.7)/(n+.4),k=Math.min(p.length-2,Math.floor(u*(p.length-1))),a=Math.atan2(p[k+1][1]-p[k][1],p[k+1][0]-p[k][0])/RAD+90,q=L*(1-.42*u)*(.88+r()*.24);for(const d of[-1,1])leaf(c,p[k][0],p[k][1],q,a+d*(ang+r()*12),{color:mix(color,d<0?'#ffffff':'ink',.05+r()*.09),w,lift})}if(tip){const k=p.length-1,a=Math.atan2(p[k][1]-p[k-1][1],p[k][0]-p[k-1][0])/RAD+90;leaf(c,p[k][0],p[k][1],L*.62,a,{color:mix(color,'#ffffff',.1),w,lift})}};
const plate=(c,s,{lift=8,m='gold',a=.62,ang=-30,paint}={})=>{const k={gold:['#f6cf6a','#b57a22'],brass:['#e8bf62','#95601c'],steel:['#eef4fa','#8fa3bf'],dark:['#54658a','#1d2942']}[m];cut(c,s,{color:k[0],to:k[1],lift,rough:.35,rim:1.3,paint:q=>{const b=G.bbox(typeof s==='string'?G.svg(s):s);foil(q,b.x,b.y,b.w,b.h,{a,angle:ang});if(paint)paint(q)}})};
const screw=(c,x,y,r,rot=30,m='gold')=>{plate(c,el(x,y,r,r,24),{lift:2.5,m});c.save();c.translate(x,y);c.rotate(rot*RAD);c.fillStyle='rgba(40,20,4,.62)';c.fillRect(-r*.68,-r*.13,r*1.36,r*.26);c.restore()};
// thread or string with a twist, drawn live: points -> cotton cord
const cordLine=(c,p,w,col,hi)=>{c.lineCap=c.lineJoin='round';const go=(dx,dy,k,l,d)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy));c.strokeStyle=k;c.lineWidth=l;c.setLineDash(d||[]);c.stroke()};go(5,9,'rgba(2,8,24,.34)',w*1.25);go(0,0,mix(col,'ink',.4),w);go(-w*.06,-w*.1,col,w*.76);go(-w*.12,-w*.2,hi,w*.26,[w*.9,w*.9]);c.setLineDash([])};
// soft inner light and shade that make a flat sheet read as pressed, rounded paper
const inner=(c,s,dx,dy,b,col)=>{s=typeof s==='string'?G.svg(s):s;const m=c.getTransform(),k=Math.hypot(m.a,m.b)||1,q=G.bbox(s),e=b*3+Math.abs(dx)+Math.abs(dy)+40;c.save();tr(c,s);c.clip('evenodd');c.shadowColor=col;c.shadowBlur=b*k;c.shadowOffsetX=dx*k;c.shadowOffsetY=dy*k;c.fillStyle='#000';c.beginPath();c.rect(q.x-e,q.y-e,q.w+2*e,q.h+2*e);for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.fill('evenodd');c.restore()};
// visible only inside these time windows
const vis=(g,...w)=>{g.k.a=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];for(const[a,b]of w){g.set(a,{a:1});if(b!==undefined)g.set(b,{a:0})}return g};
// opening in screen space with a cut paper edge: the set appears inside a growing circle
const iris=(g,x,y,t0,d,{R=1240,e='io',order=1}={})=>{const r=t=>R*prog(t,t0,d,e);stage(g,{order,t0,path:(c,t)=>{const q=t<t0+d?r(t):9999;if(q>=9999)c.rect(-9,-9,1100,1940);else c.arc(x,y,Math.max(.1,q),0,7)}});
 S.dyn((c,t)=>{const q=r(t);if(q<4)return;c.save();c.setTransform(1,0,0,1,0,0);for(const[w,k,o]of[[46,'rgba(3,8,24,.20)',-10],[30,'rgba(3,8,24,.30)',-4],[24,'#16305f',12],[9,'#e9c065',3]]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(x,y,Math.max(1,q+o),0,7);c.stroke()}c.restore()},{t0,t1:t0+d,order:order+.5});return g};
// point of a set as it lands on the screen at time t (plane z 0)
const seen=(g,x,y,t)=>{const C=g.cam,k=C.k,z=k.s?C.get('s',t):1,cz=k.z?C.get('z',t):0,p=1700/(1700-cz)*z;return[540+p*(x-540-(k.x?C.get('x',t):0)),960+p*(y-960-(k.y?C.get('y',t):0)),p]};
// ================= the baby: calm, whole and the same in every picture. Units: about 500 x 380, facing left =================
const SK={lo:'#d58e69',mid:'#f4bb92',hi:'#ffe0bf',ink:'#7a3d30'};
// tapered limb with round ends through [x,y,r] points
const limb=(pts,n=10)=>{const q=cr(pts,n),l=[],r=[],N=q.length;q.forEach((p,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(N-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d;l.push([p[0]+nx*p[2],p[1]+ny*p[2]]);r.unshift([p[0]-nx*p[2],p[1]-ny*p[2]])});
 const cap=(p,a0)=>[1,2,3,4,5,6,7,8].map(i=>{const a=a0+Math.PI/2-Math.PI*i/9;return[p[0]+Math.cos(a)*p[2],p[1]+Math.sin(a)*p[2]]}),e=q[N-1],f=q[N-2],s=q[0],g=q[1];
 return[[...l,...cap(e,Math.atan2(e[1]-f[1],e[0]-f[0])),...r,...cap(s,Math.atan2(s[1]-g[1],s[0]-g[0]))]]};
const flesh=(c,s,{lift=7,lo=SK.lo,mid=SK.mid,d=20,sh=.42,ply=0,hi=.75,sd=.6}={})=>{cut(c,s,{color:mix(mid,'#ffffff',.12),to:lo,lift,rough:.3,sh,tex:.4});if(ply)plies(c,s,{n:1,step:ply,color:mix(mid,'#ffffff',.2),to:mid,lift:3,first:1,rough:.3,sh:.2,tex:.3});
 inner(c,s,-d*.5,-d*.62,d*1.5,`rgba(150,62,44,${sd})`);inner(c,s,d*.42,d*.55,d*1.1,`rgba(255,244,222,${hi})`)};
const crease=(c,p,w=3,a=.5)=>{lines(c,[cr(p,8)],{color:'#a9593f',w,a,taper:.7,emboss:.6})};
const babyTorso=c=>{
 // the far leg is hidden behind the near one: its tip looked like something else
 const T0=loop([[-30,-92],[44,-134],[130,-138],[206,-100],[252,-28],[262,52],[238,124],[180,166],[108,172],[44,146],[-6,98],[-46,36],[-54,-32]]);
 flesh(c,T0,{lift:9,d:44,ply:13});
 rad(c,120,-40,150,'#fff2da',.42);
 // the line of the spine, softly pressed into the sheet
 c.save();tr(c,T0);c.clip();{const q=cr([[112,-128],[176,-104],[226,-44],[240,24],[226,88]],10);for(const[d,k,v]of[[-5,'255,246,228',.07],[5,'160,72,50',.055]])for(let i=0;i<6;i++)ln(c,q.map(([x,y])=>[x+d,y+d*.8]),`rgba(${k},${v})`,17-i*2.8)}c.restore();
 crease(c,[[212,96],[196,128],[160,146],[132,150]],3.6,.42)};
const toe=(c,x,y,r)=>{cut(c,el(x,y,r,r*.9,20),{color:SK.hi,to:SK.mid,lift:2.4,rough:.1,sh:.42});dot(c,x-r*.28,y-r*.25,r*.34,'#fff8ea',.7)};
const babyLeg=c=>{
 flesh(c,limb([[166,92,70],[92,88,65],[18,94,52],[-20,102,46]]),{lift:11,d:26});
 crease(c,[[40,42],[60,58],[68,82]],3,.34);
 flesh(c,limb([[-22,106,42],[22,144,38],[74,172,31],[100,180,28]]),{lift:9,d:17});
 crease(c,[[62,142],[74,158],[76,178]],3,.45);crease(c,[[-60,104],[-46,116],[-40,130]],3,.36);
 const F=loop([[118,158],[132,186],[116,210],[70,218],[24,221],[-4,214],[-4,196],[24,184],[58,170],[90,152]]);flesh(c,F,{lift:8,d:13});
 crease(c,[[92,168],[100,184],[96,202]],2.6,.36);
 [[-12,208,13],[-7,192,9.6],[5,183,8.6],[17,177,7.8],[28,172,6.8]].forEach(q=>toe(c,...q))};
const HEADP='M-100 -166 C-168 -168 -217 -130 -223 -82 C-225 -67 -222 -57 -220 -49 C-223 -43 -233 -39 -239 -30 C-243 -21 -239 -12 -229 -11 C-232 -7 -237 -3 -236 4 C-236 9 -229 10 -226 11 C-231 13 -233 20 -228 25 C-225 29 -221 31 -220 37 C-216 54 -196 68 -168 71 C-138 74 -114 66 -90 62 C-38 56 18 28 22 -46 C24 -118 -34 -165 -100 -166Z';
const babyHead=c=>{const H=G.svg(HEADP);
 cut(c,H,{color:'#fbc9a2',to:'#dc946d',lift:12,rough:.2,sh:.45,tex:.4});
 inner(c,H,-20,-24,54,'rgba(150,62,44,.55)');inner(c,H,12,15,26,'rgba(255,246,226,.85)');
 c.save();tr(c,H);c.clip();rad(c,-120,-96,120,'#fff2da',.6);rad(c,-176,22,56,'#ffd9b8',.6);rad(c,-168,16,40,'#ee6a5e',.55);c.restore();
 // downy hair: a thin sheet over the skull, combed in fine lines
 const cap=[[...cr([[-196,-112],[-168,-148],[-100,-168],[-34,-150],[12,-96],[24,-36],[2,14]],10),...cr([[2,14],[-14,-8],[-8,-34],[-28,-48],[-24,-78],[-52,-90],[-66,-116],[-96,-116],[-120,-134],[-150,-122],[-176,-126],[-196,-112]],8)]];
 cut(c,cap,{color:'#a87048',to:'#7a4a30',lift:2.4,rough:.8,a:.62,sh:.3,rim:.6});
 const hr=rng(8);for(let i=0;i<54;i++){const u=i/53,a=(-146+u*176)*RAD,k=.80+hr()*.2,x=-90+Math.cos(a)*112*k,y=-52+Math.sin(a)*112*k,l=20+hr()*20,d=a+Math.PI/2+.3;c.save();tr(c,cap);lines(c,[cr([[x,y],[x+Math.cos(d)*l*.5,y+Math.sin(d)*l*.5],[x+Math.cos(d+.4)*l,y+Math.sin(d+.4)*l]],5)],{color:hr()>.45?'#5b3623':'#d09a6c',w:2.4,a:.5,taper:.8});c.restore()}
 lines(c,[cr([[-108,-166],[-104,-186],[-86,-194],[-74,-182],[-82,-170],[-93,-175]],9)],{color:'#7a4a30',w:7,a:.9,taper:.7,emboss:.3});lines(c,[cr([[-92,-166],[-80,-180],[-60,-182],[-52,-170]],8)],{color:'#7a4a30',w:6,a:.85,taper:.8,emboss:.3});
 // ear
 const EA=G.svg('M-70 -48 C-46 -56 -28 -38 -32 -14 C-35 6 -50 20 -63 14 C-73 8 -68 -6 -73 -16 C-80 -30 -84 -44 -70 -48Z');cut(c,EA,{color:'#ffdcb8',to:'#d88f69',lift:6,rough:.15,sh:.45});inner(c,EA,-5,-6,10,'rgba(150,62,44,.5)');
 lines(c,[cr([[-70,-36],[-54,-41],[-44,-26],[-48,-8],[-57,-2],[-61,-10],[-55,-20]],8)],{color:'#a04c39',w:4,a:.55,taper:.6,emboss:.5});
 // closed eye with lid, brow, nostril, mouth
 const L=G.svg('M-210 -42 C-206 -64 -174 -70 -156 -48 C-166 -32 -196 -28 -210 -42Z');cut(c,L,{color:'#ffe9d0',to:'#eeb089',lift:2.6,rough:.08,sh:.32});inner(c,L,0,-6,10,'rgba(170,80,60,.4)');
 lines(c,[cr([[-154,-49],[-168,-37],[-186,-32],[-206,-40]],10)],{color:'#4a221b',w:6,a:.95,taper:.3});
 for(const[x,y,X,Y]of[[-163,-41,-155,-31],[-172,-36,-166,-24],[-182,-33,-179,-20],[-192,-34,-193,-21],[-201,-37,-206,-26]])lines(c,[cr([[x,y],[(x+X)/2-1.5,(y+Y)/2+1.5],[X,Y]],4)],{color:'#4a221b',w:3.2,a:.85,taper:.7});
 lines(c,[cr([[-150,-84],[-172,-95],[-196,-90],[-208,-80]],8)],{color:'#8a5238',w:6,a:.5,taper:.6});
 dot(c,-229,-18,3,SK.ink,.6);lines(c,[cr([[-227,11],[-215,14],[-204,8]],7)],{color:'#98352f',w:4.6,a:.85,taper:.55});lines(c,[cr([[-203,1],[-199,8],[-203,15]],5)],{color:'#98352f',w:2.6,a:.5});
 crease(c,[[-204,54],[-186,48],[-168,50]],2.8,.4)};
const babyArm=c=>{
 flesh(c,limb([[16,-24,46],[0,18,42],[-24,58,35],[-34,70,33]]),{lift:11,d:20});
 flesh(c,limb([[-32,72,34],[-74,76,31],[-116,68,24],[-138,62,21]]),{lift:9,d:15});
 crease(c,[[-20,40],[-38,48],[-56,46]],3,.45);crease(c,[[-124,44],[-117,64],[-122,88]],3.2,.5);
 const P=loop([[-136,36],[-164,30],[-190,38],[-200,58],[-190,80],[-162,88],[-136,80]]);flesh(c,P,{lift:7,d:11});
 [[-187,36,11,-32],[-199,49,11.4,-14],[-201,64,10.8,6],[-192,78,9.8,24]].forEach(([x,y,r,q])=>{const f=G.tf(G.rrect(-r*1.55,-r*.88,r*3.1,r*1.76,r*.88),{x,y,rot:q});cut(c,f,{color:SK.hi,to:SK.mid,lift:3.2,rough:.08,sh:.45});inner(c,f,-2,-4,6,'rgba(160,70,50,.45)')});
 const t=G.tf(G.rrect(-19,-9.4,38,18.8,9.4),{x:-166,y:42,rot:-34});cut(c,t,{color:'#ffebd2',to:SK.mid,lift:4,rough:.08,sh:.45});inner(c,t,-2,-4,6,'rgba(160,70,50,.4)')};
const mkBaby=(o={})=>{const res=o.res||1,g=S.group({x:o.x||0,y:o.y||0,s:o.s||1}),b={};
 b.torso=art([-80,-170,370,410],babyTorso,{res,lift:10,sh:.5});b.leg=art([-90,0,340,250],babyLeg,{res,lift:9,sh:.4,px:150,py:90});
 b.head=art([-270,-240,320,340],babyHead,{res,lift:11,sh:.45,px:-20,py:0});b.arm=art([-250,-100,340,240],babyArm,{res,lift:10,sh:.45,px:18,py:-20});
 g.add(b.torso,b.leg,b.head,b.arm);g.parts=b;
 b.head.sway({rot:1.1,y:1.5,period:6.4});b.arm.sway({rot:1.5,period:5.2,phase:.2});b.leg.sway({rot:1.2,period:7.1,phase:.4});b.torso.sway({rot:.5,period:6.4,phase:.1});return g};
// ================= the belly: a stack of cut sheets cut away to show the uterus. Units: rim radius 470, centre 0,0 =================
const deg=w=>(w-20)*4.5,pol=(a,r)=>[r*Math.sin(a*RAD),-r*Math.cos(a*RAD)];
const RO=470,RI=412,CAV=[0,-108,304,230]; // cavity: x, y, rx, ry
const shell=(k,n=150)=>{const p=[];for(let i=0;i<n;i++){const a=i/n*TAU,x=Math.cos(a),y=Math.sin(a);p.push([lerp(RI*x,CAV[0]+CAV[2]*x,k),lerp(RI*y,CAV[1]+CAV[3]*y,k)])}return p};
const ringS=(k0,k1)=>[shell(k0),shell(k1)];
const WB={wine:'#6d2340',rose:'#c25a66',blush:'#e79a94'};
// inside: gold-lit water, placenta with its vessels, drifting specks
const cavityArt=c=>{const s=[shell(.86)],[X,Y]=CAV;tr(c,s);c.save();c.clip();const g=c.createRadialGradient(X-20,Y-10,20,X,Y,360);[[0,'#ffe3a6'],[.34,'#fcbd76'],[.6,'#e0806a'],[.82,'#a03a57'],[1,'#5a1d42']].forEach(([o,k])=>g.addColorStop(o,k));c.fillStyle=g;c.fillRect(-420,-460,840,840);
 // soft folds of the water light
 const r=rng(12);for(let i=0;i<9;i++){const a=r()*TAU,R=170+r()*120;rad(c,X+Math.cos(a)*R,Y+Math.sin(a)*R*.75,70+r()*70,i%2?'#ffb874':'#8a2f55',.22)}
 for(let i=0;i<70;i++){const a=r()*TAU,R=Math.sqrt(r())*300;dot(c,X+Math.cos(a)*R,Y+Math.sin(a)*R*.76,1+r()*2.6,r()>.4?'#ffe7b4':'#ffc27a',.18+r()*.35)}
 c.restore();
 // placenta: a lobed cake lying on the upper right wall
 const n=11,lob=[];for(let i=0;i<n;i++){const a=(-30+i*9.2)*RAD,x=X+Math.sin(a)*286,y=Y-Math.cos(a)*214;lob.push([x,y,34+8*Math.sin(i*2.1)])}
 c.save();tr(c,s);c.clip();
 lob.forEach(([x,y,q],i)=>{const b=G.blob(x,y,q*1.3,q*1.12,{seed:i+3,amp:.09});cut(c,b,{color:'#a93a4d',to:'#6f1d38',lift:9,rough:.8});inner(c,b,-7,-9,20,'rgba(50,6,26,.6)');inner(c,b,5,7,12,'rgba(255,190,170,.5)')});
 const plateS=[[...cr(lob.map(([x,y])=>{const u=x-X,v=y-Y;return[X+u*.965,Y+v*.965]}),6),...cr(lob.map(([x,y])=>{const u=x-X,v=y-Y;return[X+u*.80,Y+v*.78]}).reverse(),6)]];
 cut(c,plateS,{color:'#d9707a',to:'#9c3450',lift:8,rough:1.2});inner(c,plateS,-6,-8,16,'rgba(80,10,34,.5)');
 const ins=[X+184,Y-124];[[150,60,'#8f2341',9],[-140,95,'#3f5fa8',8],[20,70,'#8f2341',8],[-60,70,'#3f5fa8',7],[100,60,'#3f5fa8',6],[-100,66,'#8f2341',7]].forEach(([d,l,k,w],i)=>vessels(c,{from:ins,dir:d,len:l,w,color:k,seed:i+21,depth:3,lift:2.4,clip:plateS,hi:'rgba(255,220,214,.6)'}));
 c.restore()};
// twisted cord from the placenta to the baby
const cordPts=[[182,-232],[140,-276],[78,-268],[20,-224],[-60,-150],[-150,-84],[-222,-30],[-244,28],[-206,76],[-130,86],[-58,52],[-20,0]];
const cordArt=c=>{const p=resamp(cr(cordPts,14),220),s=G.strip(p,[26,24]);cut(c,s,{color:'#f0a9a4',to:'#c9687a',lift:9,rough:.4,sh:.55});inner(c,s,-3,-5,9,'rgba(110,20,50,.55)');inner(c,s,3,4,6,'rgba(255,240,230,.7)');
 c.save();tr(c,s);c.clip();for(const[ph,k,w]of[[0,'#a5283f',6.5],[TAU/3,'#a5283f',6.5],[2*TAU/3,'#3e62ad',9]]){let on=null;const seg=[];p.forEach(([x,y],i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(219,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,q=i*.36+ph,o=Math.sin(q)*11,f=Math.cos(q)>-.1,P=[x-(b[1]-a[1])/d*o,y+(b[0]-a[0])/d*o];if(f){if(!on)seg.push(on=[]);on.push(P)}else on=null});lines(c,seg.filter(q=>q.length>2),{color:k,w,a:.85});lines(c,seg.filter(q=>q.length>2).map(q=>q.map(([x,y])=>[x-1.5,y-2])),{color:'#ffd9cf',w:w*.28,a:.65})}c.restore()};
// the stack of rings, from the membrane up to the hem of the opening; the middle stays open
const ringsArt=c=>{
 const L=(k0,k1,o,paint)=>{const s=ringS(k0,k1);cut(c,s,{rough:1,sh:.5,...o,paint:q=>paint&&paint(q,s)});inner(c,s,3,4,7,`rgba(255,240,226,${o.hi??.5})`);inner(c,s,-3,-5,10,`rgba(60,10,34,${o.lo??.28})`)};
 // membrane, decidua, muscle of the uterus
 L(.9,1.0,{color:'#f6c9bd',to:'#d98d92',lift:7,a:.92});
 L(.82,.965,{color:'#e48a8c',to:'#b4495f',lift:9});
 L(.56,.90,{color:'#c4505c',to:'#83263f',lift:13},(q,s)=>{const r=rng(5);for(let i=0;i<150;i++){const a=i/150*TAU,k0=.60+r()*.22,p=[];for(let j=0;j<=6;j++){const u=a+j*.022,k=k0+Math.sin(j*1.1+i)*.012,x=Math.cos(u),y=Math.sin(u);p.push([lerp(RI*x,CAV[2]*x,k),lerp(RI*y,CAV[1]+CAV[3]*y,k)])}lines(q,[p],{color:i%2?'#7a1e36':'#f0a59c',w:2.6,a:i%2?.34:.4,taper:.5})}});
 // abdominal muscle, fat, skin, dress
 L(.42,.64,{color:'#b4414e',to:'#8a2b40',lift:9},(q,s)=>{for(let i=0;i<220;i++){const a=i/220*TAU,x=Math.cos(a),y=Math.sin(a),P=k=>[lerp(RI*x,CAV[2]*x,k),lerp(RI*y,CAV[1]+CAV[3]*y,k)];ln(q,[P(.44),P(.63)],i%2?'#7d2036':'#e08c86',2,.36)}});
 L(.30,.48,{color:'#ffd98f',to:'#e3a350',lift:8},(q,s)=>{const r=rng(9);for(let i=0;i<170;i++){const a=i/170*TAU+r()*.03,k=.36+r()*.1,x=Math.cos(a),y=Math.sin(a),X=lerp(RI*x,CAV[2]*x,k),Y=lerp(RI*y,CAV[1]+CAV[3]*y,k);cut(q,el(X,Y,6+r()*4,5+r()*3,14),{color:'#ffe7ae',to:'#eab560',lift:1.6,rough:.2,sh:.4})}});
 L(.16,.35,{color:'#f2bd95',to:'#cf8d68',lift:10,hi:.7});
 // the dress, printed with small blossoms
 L(-.12,.21,{color:'#4a63c4',to:'#2f3f92',lift:12,hi:.6},(q,s)=>{for(let i=0;i<46;i++){const a=i/46*TAU+.05,k=i%2?.07:.13,x=Math.cos(a),y=Math.sin(a);blossom(q,lerp(RI*x,CAV[2]*x,k),lerp(RI*y,CAV[1]+CAV[3]*y,k),8.5,{color:'#c9d6fb',two:false,lift:1.6,rot:i*31})}});
 // the edge of the opening in her dress: blue hem with gold piping
 const s=[el(0,0,RO,RO,180)[0],el(0,0,RI,RI,180)[0]];cut(c,s,{color:'#3d5cb4',to:'#1b2f74',lift:15,rough:.5,sh:.65});inner(c,s,5,8,12,'rgba(200,216,255,.45)');for(let i=0;i<72;i++){const a=i/72*360,p=pol(a,(RO+RI)/2),q=pol(a+3,(RO+RI)/2);ln(c,[p,q],'#ffdf8e',5,.9)}
 const gold=R=>{const q=[el(0,0,R+3.4,R+3.4,180)[0],el(0,0,R-3.4,R-3.4,180)[0]];cut(c,q,{color:'#ffdf8e',to:'#a8701c',lift:3,rough:.2})};gold(RO-1);gold(RI+2)};
const mkBelly=(o={})=>{const res=o.res||1,g=S.group({x:o.x,y:o.y,s:o.s||1}),b={};
 b.cav=art([-420,-460,840,860],cavityArt,{res:res*.8,shadow:0,lift:0});b.halo=S.glow({x:0,y:-112,r:300,color:'#ffc56a',a:.5});
 b.cord=art([-320,-370,560,470],cordArt,{res,lift:10,sh:.5});b.cord.sway({y:3,rot:.5,period:6.1});
 b.baby=mkBaby({x:-4,y:-114,s:.93,res});b.rings=art([-490,-490,980,980],ringsArt,{res,lift:18,sh:.75});
 g.add(b.cav,b.halo,b.cord,b.baby,b.rings);g.parts=b;return g};
// ================= shared Night surroundings =================
// a navy treatment-room wall: tall panels with one gold bead each
const nightWall=(o={})=>c=>{c.fillStyle=lg(c,0,540,200,1440,[[0,'#30549c'],[.5,'#1f3c78'],[1,'#0f2049']]);c.fillRect(-160,500,1420,980);
 const w=o.w||268;for(let i=-1;i<6;i++){const x=(o.x??4)+i*(w+14),s=G.rrect(x,520,w,o.h||700,10),k=mix('#2f5299','#1e3b76',.35+.3*((i+4)%2));cut(c,s,{color:k,to:mix(k,'#0b1a40',.5),lift:10,rough:.4});const q=[G.rrect(x+20,540,w-40,(o.h||700)-40,6)[0],G.rrect(x+25,545,w-50,(o.h||700)-50,5)[0]];cut(c,q,{color:'#e9c065',to:'#9a6b22',lift:2,rough:.1,a:.75})}
 const y=520+(o.h||700)+14,b=G.rect(-160,y,1420,280);cut(c,b,{color:'#1b3568',to:'#0b1838',lift:12,rough:.5});cut(c,G.rect(-160,y,1420,7),{color:'#f0c96c',to:'#a8762a',lift:3,rough:.2});
 rad(c,o.lx||560,o.ly||900,620,'#9cc0ff',.20);rad(c,1160,1440,520,'#040a1c',.45);rad(c,-60,1440,520,'#040a1c',.45)};
// a picture that slides in from the right behind one gold edge
const slideIn=(g,t0,d,order)=>{const X=t=>lerp(1130,-60,prog(t,t0,d,'io'));stage(g,{order,t0,path:(c,t)=>{const x=t>t0+d?-90:X(t);c.rect(x,-9,1300,1940)}});g.cam.set(-1e8,{x:-420}).to(t0,{x:0},d,'io');
 S.dyn((c,t)=>{const x=X(t);c.save();c.setTransform(1,0,0,1,0,0);let k=c.createLinearGradient(x-70,0,x,0);k.addColorStop(0,'rgba(3,8,24,0)');k.addColorStop(1,'rgba(3,8,24,.55)');c.fillStyle=k;c.fillRect(x-70,440,70,1010);k=c.createLinearGradient(x,0,x+16,0);[[0,'#a8762a'],[.35,'#ffe9ac'],[1,'#b57a22']].forEach(([o,v])=>k.addColorStop(o,v));c.fillStyle=k;c.fillRect(x,440,14,1010);c.restore()},{t0,t1:t0+d,order:order+.5});return g};
// navy card with a gold bead; m 'gold' | 'steel' | 'yellow' | 'red' for lit cards
const card=(c,x,y,w,h,r=20,m='navy')=>{const k={navy:['#274a90','#122859'],gold:['#ffdb7c','#d79a30'],steel:['#eef4fb','#b4c5d9'],yellow:['#ffd95f','#e0a32a'],red:['#e5524a','#a3222e'],cream:['#fffaf0','#e4d6b8']}[m];cut(c,G.rrect(x,y,w,h,r),{color:'#f3cf78',to:'#a06f22',lift:14,rough:.2});const s=G.rrect(x+6,y+6,w-12,h-12,Math.max(4,r-5));cut(c,s,{color:k[0],to:k[1],lift:3,rough:.2});inner(c,s,4,6,8,'rgba(255,255,255,.35)')};
// ================= the treatment itself: lower molar in its bone, dam on, file down the mesial canal. Circle of radius 160 =================
const TXS=.425,TXY=14,tf0=(q,o={})=>G.tf(typeof q==='string'?G.svg(q):q,{y:TXY+(o.y||0),x:o.x||0,s:TXS});
const ACC=G.svg('M-46 -330 L50 -330 L40 -140 L-40 -140 Z'),FILEP=resamp(cr([[2,-360],[0,-300],[-26,-150],[-66,-30],[-92,120],[-102,240],[-104,292]],14),160);
const txBase=c=>{const O=[el(0,0,160,160,120)[0]];c.save();tr(c,O);c.clip();c.fillStyle=lg(c,0,-160,0,40,[[0,'#3e6ab8'],[1,'#1d3a78']]);c.fillRect(-170,-170,340,340);rad(c,0,-120,130,'#cfe2ff',.35);
 const bn=[[...cr([[-175,24],[-110,28],[-64,14],[0,26],[64,14],[110,28],[175,24]],8),[175,180],[-175,180]]];cut(c,bn,{color:'#f3dbab',to:'#c4955a',lift:5,rough:.6});const T0=tf0(D.lowerMolar);trabecle(c,bn,{seed:7,pitch:27,open:.78,keep:([x,y])=>!(Math.abs(x)<92&&y<158&&!(Math.abs(x)<22&&y>50))});
 c.save();tr(c,bn);c.clip();cut(c,G.offset(T0,8),{color:'#fff1d2',to:'#e2bf88',lift:2,rough:.3});hole(c,G.offset(T0,4),{color:'#b8505a',to:'#7c2a3c',depth:3,rough:.2});c.restore();
 cut(c,T0,{color:'#fffdf5',to:'#e2cda2',lift:7,rough:.2});inner(c,T0,-5,-7,12,'rgba(120,70,20,.4)');inner(c,T0,3,4,5,'rgba(255,255,255,.95)');const d=tf0(D.lowerMolarDentin);cut(c,d,{color:'#fbe3ae',to:'#d3a05a',lift:4,rough:.2});inner(c,d,-4,-5,10,'rgba(130,70,20,.4)');
 c.save();tr(c,T0);c.clip();hole(c,tf0(ACC),{color:'#8a5a3a',to:'#5a2c22',depth:7,rough:.2});hole(c,tf0(D.lowerMolarPulp),{color:'#7a4a34',to:'#3c1a18',depth:5,rough:.2});c.restore();
 // gum, then the dam stretched round the neck and held by a clamp
 const gm=[[...cr([[-175,2],[-120,4],[-84,-10],[-72,-4]],8),...cr([[-70,14],[-84,24],[-120,30],[-175,28]],8)]];for(const s of[1,-1]){const g=[gm[0].map(([x,y])=>[x*s,y])];cut(c,g,{color:'#f58f92',to:'#c04a5e',lift:4,rough:.4})}
 for(const s of[1,-1]){const dm=[[...cr([[-178,-46],[-130,-34],[-92,-20],[-72,-15]],8),[-70,-6],...cr([[-92,-9],[-130,-18],[-178,-28]],8)].map(([x,y])=>[x*s,y])];cut(c,dm,{color:'#6fa4ee',to:'#2b57a8',lift:7,rough:.2});inner(c,dm,2,3,4,'rgba(230,242,255,.8)');const cl=[[...cr([[-108,-36],[-92,-34],[-78,-27],[-68,-20]],6),[-68,-12],...cr([[-80,-17],[-94,-23],[-110,-26]],6)].map(([x,y])=>[x*s,y])];cut(c,cl,{color:'#f4f8fc',to:'#8496ad',lift:5,rough:.1})}
 c.restore()};
const txPulp=c=>{const q=tf0(D.lowerMolarPulp);cut(c,G.offset(q,-1),{color:'#ff5a50',to:'#b81a2e',lift:2,rough:.2});inner(c,q,-2,-3,5,'rgba(90,4,20,.5)')};
const txGp=c=>{const q=G.offset(tf0(D.lowerMolarPulp),-1);cut(c,q,{color:'#ff9f4d',to:'#d85f1f',lift:2.4,rough:.1});inner(c,q,2,3,3,'rgba(255,240,206,.9)')};
const txTop=c=>{c.save();tr(c,tf0(D.lowerMolar));c.clip();cut(c,tf0(G.svg('M-47 -340 L51 -340 L41 -152 L-41 -152 Z')),{color:'#ffffff',to:'#c9d8ea',lift:3,rough:.1});c.restore()};
const txRing=c=>{const s=[el(0,0,174,174,140)[0],el(0,0,157,157,140)[0]];cut(c,s,{color:'#ffdf8e',to:'#a8701c',lift:12,rough:.2,rim:1.4});const e=[el(0,0,160,160,140)[0],el(0,0,155,155,140)[0]];cut(c,e,{color:'#fff3cc',to:'#c08a30',lift:3,rough:.1})};
const mkTx=(o,fileD)=>{const g=S.group({x:o.x,y:o.y,s:o.s||1,z:o.z||24}),p={};p.base=art([-170,-170,340,340],txBase,{res:2,lift:26,sh:.7});p.pulp=art([-90,-80,180,240],txPulp,{res:2,lift:0,shadow:0});p.gp=art([-90,-80,180,240],txGp,{res:2,lift:0,shadow:0});p.top=art([-40,-120,80,90],txTop,{res:2,lift:0,shadow:0});p.ring=art([-185,-185,370,370],txRing,{res:1.6,lift:12,sh:.5});
 p.gp.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];p.gp.o.dir='up';p.pulp.o.dir='down';p.top.k.a=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];
 p.file=S.dyn((c,t)=>{const u=fileD(t);if(u==null||u<=0)return;const off=(1-u)*400,P=q=>[q[0]*TXS,TXY+(q[1])*TXS];c.save();c.beginPath();c.rect(-170,-250,340,420);c.clip();
  // the part of the file that is inside follows the canal; the shaft above stands straight in the access
  const p=[];for(let i=0;i<160;i++){const y=FILEP[i];if(y[1]<=292-off)p.push(P(y))}const h0=-322-off*.62;const pts=[P([4,h0]),...p.filter(q=>q[1]>P([0,h0])[1])];if(pts.length<3){c.restore();return}
  const n=pts.length;for(const[dx,k,l]of[[2.2,'rgba(30,10,10,.4)',6],[0,'#55677f',5.4],[-.8,'#e9f1f8',3.2]]){c.strokeStyle=k;c.lineCap='round';for(let i=1;i<n;i++){c.lineWidth=l*(i>n*.45?lerp(1,.5,(i-n*.45)/(n*.55)):1);c.beginPath();c.moveTo(pts[i-1][0]+dx,pts[i-1][1]);c.lineTo(pts[i][0]+dx,pts[i][1]);c.stroke()}}
  c.strokeStyle='#3d4e66';c.lineWidth=1.3;for(let i=Math.floor(n*.42);i<n-3;i+=4){const[x,y]=pts[i];c.beginPath();c.moveTo(x-2.4,y+1.5);c.lineTo(x+2.4,y-1.5);c.stroke()}
  const[hx,hy]=P([4,h0]);c.fillStyle='rgba(3,10,30,.35)';c.beginPath();c.roundRect(hx-7,hy-40,22,46,6);c.fill();const g=c.createLinearGradient(hx-11,0,hx+11,0);[[0,'#b3202c'],[.35,'#ff7a6c'],[1,'#8d1420']].forEach(([o,k])=>g.addColorStop(o,k));c.fillStyle=g;c.beginPath();c.roundRect(hx-10.5,hy-44,21,46,6);c.fill();c.strokeStyle='rgba(60,4,12,.6)';c.lineWidth=1.6;for(let i=0;i<6;i++){c.beginPath();c.moveTo(hx-9,hy-36+i*6);c.lineTo(hx+9,hy-36+i*6);c.stroke()}
  c.restore()});
 g.add(p.base,p.pulp,p.gp,p.top,p.file,p.ring);g.parts=p;return g};
// ================= the mother: portrait in stage coordinates (1080 x 860), head in its own units =================
const WL={a:'#2f559e',b:'#1d3a76',c:'#0e1f48'},SW={hi:'#f7cba4',mid:'#e8aa80',lo:'#bf7452',ink:'#6d3228'},HR={a:'#8a4d33',b:'#5e3024',c:'#371a18'},DR={a:'#5470d2',b:'#3a4fae',c:'#232f72'};
const flower=(c,x,y,r,k,o={})=>blossom(c,x,y,r,{color:k,to:mix(k,'ink',.28),heart:o.heart||mix(k,'#ffffff',.3),lift:7,rot:o.rot||0,rough:.6});
// tone-on-tone paper garden on the wall
const wallArt=(tone=WL,seed=4)=>c=>{c.fillStyle=lg(c,0,440,300,1440,[[0,mix(tone.a,'#ffffff',.04)],[.5,tone.b],[1,tone.c]]);c.fillRect(-120,420,1340,1040);
 const r=rng(seed);for(let i=0;i<13;i++)ln(c,[[-120,470+i*86],[1220,470+i*86]],mix(tone.a,'#ffffff',.12),1.4,.10);
 const g=(x,y,q,rot,L)=>sprig(c,[[x,y],[x+Math.sin((rot-8)*RAD)*L*.5,y-Math.cos((rot-8)*RAD)*L*.5],[x+Math.sin(rot*RAD)*L,y-Math.cos(rot*RAD)*L]],{n:6,L:q,color:mix(tone.a,tone.b,.35+r()*.4),seed:Math.floor(r()*99),lift:7,w:.3});
 g(60,1180,150,-18,560);g(330,1000,120,14,420);g(640,1080,140,-10,520);g(900,1010,150,20,470);g(1110,1240,150,-16,520);g(480,860,104,-26,330);g(780,820,104,12,300);
 [[214,690,92,8],[448,640,66,30],[610,770,54,0],[1010,900,96,16],[838,640,58,22],[60,860,80,40],[700,960,60,10]].forEach(([x,y,q,a],i)=>flower(c,x,y,q,mix(tone.a,'#ffffff',.06+.05*(i%3)),{rot:a}));
 rad(c,520,820,560,'#ffdca0',.20);rad(c,1140,1400,560,'#04101c',.5);rad(c,-60,1420,520,'#04101c',.5)};
// ---------- head: chin to crown 400 units, looking down ----------
const FACE='M44 -198 C96 -182 128 -140 133 -94 C136 -70 131 -48 126 -33 C123 -16 131 4 141 25 C150 42 166 56 171 68 C175 79 168 88 156 91 C148 93 141 94 138 99 C137 107 141 112 149 116 C158 121 157 129 147 133 C144 134 144 136 147 138 C156 142 154 153 144 157 C135 160 133 166 136 173 C143 187 140 204 123 213 C106 222 84 222 60 219 C30 215 -4 206 -26 184 C-42 166 -46 120 -46 66 L-80 60 L-140 -40 L-70 -190 Z';
const hairU=(u,v)=>{const A0=[[46,-200],[-26,-236],[-118,-224],[-196,-150],[-226,-44],[-212,40]],B0=[[12,-26],[-12,-44],[-44,-32],[-62,4],[-84,62],[-140,116]],i=Math.min(4,Math.floor(v*5));const g=q=>{const c=hairU[q===A0?'a':'b']||(hairU[q===A0?'a':'b']=resamp(cr(q,16),101));return c[Math.round(v*100)]};const a=g(A0),b=g(B0);return[lerp(a[0],b[0],u),lerp(a[1],b[1],u)]};
const hairStart=u=>{const p=hairStart.p||(hairStart.p=resamp(cr([[46,-200],[70,-160],[72,-110],[54,-66],[26,-40],[8,-14]],14),101));return p[Math.round(u*100)]};
const strand=(u,v)=>{const p=hairU(u,v),s=hairStart(u),k=clamp(1-v/.26);return[lerp(p[0],s[0],k*k),lerp(p[1],s[1],k*k)]};
const headBack=c=>{ // neck, nape and the low bun, behind the face
 const N=G.svg('M52 150 C58 200 40 240 42 286 C44 320 62 346 96 372 L-190 392 C-172 330 -166 250 -178 160 C-184 100 -170 40 -140 0 L-30 10Z');cut(c,N,{color:SW.mid,to:SW.lo,lift:8,rough:.3});inner(c,N,-16,10,40,'rgba(120,48,34,.6)');inner(c,N,10,0,22,'rgba(255,236,206,.5)');
 c.save();tr(c,N);c.clip();rad(c,10,214,150,'#6e2c20',.8,.55);c.restore();crease(c,[[-60,226],[-30,280],[14,336]],4.4,.34);
 const bx=-214,by=84,R=94;cut(c,G.blob(bx,by,R,R*.94,{seed:4,amp:.04}),{color:HR.b,to:HR.c,lift:12,rough:.8});
 for(let i=0;i<10;i++){const a=i*38,k=1-i*.072,s=G.tf(G.svg('M-78 6 C-74 -58 -10 -88 46 -62 C76 -46 84 -18 78 8 C58 -28 14 -46 -26 -30 C-54 -18 -66 0 -78 6Z'),{x:bx,y:by,rot:a,s:1.06*k});cut(c,s,{color:mix(HR.a,HR.b,(i%3)/2.4),to:HR.c,lift:5,rough:.5,paint:q=>{for(let j=0;j<4;j++){const z=G.tf([cr([[-66+j*5,2-j*4],[-40+j*3,-44+j*7],[10,-66+j*9],[62-j*3,-30+j*7]],8)],{x:bx,y:by,rot:a,s:1.06*k})[0];ln(q,z,j%2?'#c98a5c':'#2a1210',1.8,.4)}}})}};
const headArt=c=>{const F=G.svg(FACE);
 cut(c,F,{color:SW.hi,to:SW.mid,lift:14,rough:.22,sh:.5,tex:.42});
 inner(c,F,-16,-22,52,'rgba(142,58,40,.55)');inner(c,F,9,12,20,'rgba(255,246,226,.85)');
 c.save();tr(c,F);c.clip();rad(c,66,78,64,'#e9655a',.34,.8);rad(c,90,-120,90,'#fff3de',.42);rad(c,150,40,34,'#fff3de',.4);rad(c,20,60,70,'#b96a4a',.3);rad(c,96,-26,44,'#b9624a',.28,.7);
 rad(c,118,190,40,'#b9624a',.25);c.restore();
 // nose wing, lips
 lines(c,[cr([[137,66],[129,75],[131,87],[142,90]],8)],{color:SW.ink,w:4,a:.5,taper:.5,emboss:.5});dot(c,150,88,3.6,SW.ink,.5);
 const U=G.svg('M108 131 C120 126 136 114 149 116 C158 121 157 129 147 133 C134 134 120 135 108 131Z'),Lw=G.svg('M108 131 C122 137 136 137 147 138 C156 142 154 153 144 157 C130 160 116 148 108 131Z');
 cut(c,Lw,{color:'#df6f6a',to:'#b2434c',lift:2.5,rough:.05,sh:.35});inner(c,Lw,3,4,6,'rgba(255,220,214,.7)');cut(c,U,{color:'#cf5c5c',to:'#a63a46',lift:2.5,rough:.05,sh:.3});lines(c,[cr([[104,128],[118,133],[134,134],[147,135]],8)],{color:'#742233',w:3.2,a:.8,taper:.3});
 // lowered eyelid, lashes, brow
 const E1=G.svg('M66 0 C74 -26 108 -32 121 -8 C114 12 86 18 66 0Z');cut(c,E1,{color:'#ffdfc0',to:'#dd9a74',lift:3.4,rough:.05,sh:.34});inner(c,E1,0,-7,12,'rgba(150,64,48,.45)');lines(c,[cr([[70,-12],[92,-30],[118,-20]],8)],{color:SW.ink,w:2.6,a:.36,taper:.5});
 lines(c,[cr([[64,0],[84,11],[104,10],[122,-4]],10)],{color:'#2d1416',w:6.4,a:.97,taper:.2});
 [[78,8,76,21],[88,11,89,26],[98,11,103,27],[107,8,117,23],[114,4,129,17],[120,-1,138,8]].forEach(([x,y,X,Y])=>lines(c,[cr([[x,y],[(x+X)/2-2.4,(y+Y)/2+2.4],[X,Y]],5)],{color:'#2d1416',w:3.8,a:.95,taper:.75}));
 lines(c,[cr([[50,-42],[72,-63],[101,-66],[128,-53]],10)],{color:'#4a241b',w:12,a:.95,taper:.62});lines(c,[cr([[56,-47],[76,-64],[101,-67],[124,-56]],10)],{color:'#8a5238',w:3,a:.6,taper:.5});
 crease(c,[[100,118],[95,130],[99,142]],3,.4);
 };
const earArt=c=>{const s=G.svg('M-16 -26 C6 -36 26 -18 22 8 C19 28 6 38 2 52 C-2 64 -18 62 -20 48 C-22 32 -30 20 -32 0 C-33 -14 -28 -22 -16 -26Z');cut(c,s,{color:SW.hi,to:SW.lo,lift:7,rough:.15});inner(c,s,-5,-6,11,'rgba(140,56,40,.55)');inner(c,s,3,4,6,'rgba(255,244,224,.7)');lines(c,[cr([[-20,-12],[-4,-22],[11,-10],[10,8],[-1,22],[-9,20],[-6,6],[-16,0]],8)],{color:'#8d4030',w:4.2,a:.6,taper:.5,emboss:.5});dot(c,-10,56,3.4,'#ffe7a8');blossom(c,-10,66,11,{color:'#ffe7ae',to:'#c98f2e',heart:'#fff6dc',lift:3,two:false})};
const hairArt=c=>{const n=11;for(let i=n-1;i>=0;i--){const u0=i/n,u1=Math.min(1,(i+1.35)/n),a=[],b=[];for(let j=0;j<=26;j++){const v=j/26,w=Math.sin(v*6+i*1.7)*.012*(v>.1?1:0);a.push(strand(clamp(u0+w),v));b.unshift(strand(clamp(u1+w*.6),v))}
  const k=mix(HR.a,HR.b,((i*5)%4)/3.6);cut(c,[[...a,...b]],{color:mix(k,'#ffffff',.05),to:HR.c,lift:6,rough:.35,sh:.6,paint:q=>{for(let j=1;j<7;j++){const u=lerp(u0,u1,j/7),p=[];for(let z=0;z<=20;z++)p.push(strand(clamp(u+Math.sin(z*.3+j)*.004),z/20));ln(q,p,j%3===1?'#d69a68':'#260f10',j%3===1?1.8:1.5,j%3===1?.5:.42)}}})}
 // blossoms pinned above the bun
 [[-150,-18,31,'#f6e9d8',10],[-186,-66,24,'#f2c9bf',30],[-120,34,19,'#f2c9bf',52]].forEach(([x,y,r,k,a])=>blossom(c,x,y,r,{color:k,to:mix(k,'pulp',.32),heart:'#f0b63f',rot:a,lift:7}));leaf(c,-172,-28,46,-98,{color:'#8fb0e8'});leaf(c,-128,2,36,120,{color:'#7f9fdc'})};
// ---------- hand ----------
const handArt=c=>{const arm=limb([[-300,96,66],[-170,58,58],[-60,16,44],[4,0,39]]);cut(c,arm,{color:SW.hi,to:SW.lo,lift:12,rough:.3});inner(c,arm,-10,-20,40,'rgba(142,58,40,.6)');inner(c,arm,8,12,20,'rgba(255,244,222,.75)');
 const fg=(p,nail=true)=>{const s=limb(p);cut(c,s,{color:SW.hi,to:SW.mid,lift:6,rough:.1,sh:.5});inner(c,s,-3,-7,12,'rgba(142,58,40,.55)');inner(c,s,3,4,7,'rgba(255,244,222,.75)');const e=p[p.length-1],q=p[p.length-2],a=Math.atan2(e[1]-q[1],e[0]-q[0])/RAD;if(nail){const N=G.tf(G.rrect(-9,-7,20,14,7),{x:e[0]+Math.cos(a*RAD)*3-1,y:e[1]+Math.sin(a*RAD)*3-2,rot:a});cut(c,N,{color:'#ffd3cb',to:'#e88f8d',lift:1.2,rough:0,sh:.3})}const m=p[1];crease(c,[[m[0]-3,m[1]-m[2]*.6],[m[0]+1,m[1]],[m[0]-2,m[1]+m[2]*.5]],2.4,.36)};
 fg([[70,40,20],[112,68,18],[150,84,14]]);
 fg([[78,26,20],[134,46,17],[186,60,13]]);fg([[84,6,21],[150,18,18],[212,30,13.5]]);fg([[84,-14,21],[156,-10,18],[220,2,13.5]]);fg([[78,-32,20],[142,-38,17],[198,-32,13]]);
 // thumb rests along the side
 const s=limb([[10,-20,30],[62,-62,20],[114,-82,14]]);cut(c,s,{color:SW.hi,to:SW.mid,lift:7,rough:.1});inner(c,s,-3,-7,12,'rgba(142,58,40,.5)');inner(c,s,3,4,7,'rgba(255,244,222,.75)');const N=G.tf(G.rrect(-9,-7,20,14,7),{x:116,y:-83,rot:-14});cut(c,N,{color:'#ffd3cb',to:'#e88f8d',lift:1.2,rough:0,sh:.3})
 const P=loop([[-34,-37],[10,-50],[60,-60],[100,-42],[114,-10],[108,30],[78,50],[20,44],[-34,36]]);cut(c,P,{color:SW.hi,to:SW.mid,lift:8,rough:.2});inner(c,P,-8,-14,26,'rgba(142,58,40,.5)');inner(c,P,6,9,14,'rgba(255,244,222,.8)');
 [[92,-32],[98,-8],[94,16],[84,36]].forEach(([x,y])=>{rad(c,x,y,12,'#fff2dc',.6);rad(c,x+3,y+6,10,'#b9624a',.25)});
 {const s=G.tf(G.rrect(-6,-21,12,42,6),{x:122,y:-10,rot:4});plate(c,s,{lift:4})}
};
// ---------- dress, bib, belly cloth ----------
const cloth=(c,s,folds,{lift=14,n=40,seed=5,keep}={})=>{cut(c,s,{color:DR.a,to:DR.c,lift,rough:.8,paint:q=>{const b=G.bbox(s),r=rng(seed);for(let i=0;i<n;i++){const x=b.x+((i*.618)%1)*b.w,y=b.y+(i+.5)/n*b.h;if(keep&&!keep(x,y))continue;blossom(q,x,y,12+r()*5,{color:'#a9bdf6',to:'#6f86d8',two:false,lift:1.4,rot:r()*70,a:.9});if(i%3===0)leaf(q,x+16,y+10,17,100+r()*60,{color:'#7f96e6',lift:1,vein:false})}
  for(const[p,w]of folds){const z=cr(p,10);for(let i=0;i<7;i++){ln(q,z.map(([x,y])=>[x+4,y+3]),'rgba(14,20,70,.10)',w-i*w*.12);ln(q,z.map(([x,y])=>[x-w*.34,y-w*.2]),'rgba(190,206,255,.05)',w*.7-i*w*.08)}}}});inner(c,s,-14,-18,46,'rgba(12,18,66,.6)');inner(c,s,8,11,18,'rgba(196,212,255,.6)')};
const bustArt=c=>{const s=loop([[-120,1196],[-20,1186],[60,1212],[118,1252],[190,1262],[270,1246],[344,1252],[398,1294],[410,1346],[388,1400],[352,1460],[-60,1480],[-140,1360]]);
 cloth(c,s,[[[[330,1262],[352,1320],[330,1420]],34],[[[60,1220],[110,1310],[120,1440]],30],[[[214,1262],[250,1340],[232,1440]],24]],{n:16,seed:8});
 // neckline band
 cut(c,G.strip(cr([[-30,1180],[60,1210],[118,1250],[190,1261],[270,1246],[330,1246]],10),13),{color:'#dfe7ff',to:'#8fa3e6',lift:4,rough:.4});
 // paper bib with its bead chain
 const b=G.svg('M96 1222 C150 1248 236 1250 300 1232 C336 1262 372 1330 372 1440 L84 1440 C76 1360 78 1290 96 1222Z');cut(c,b,{color:'#cfe6f0',to:'#4b7f9e',lift:9,rough:.7,paint:q=>{for(let i=0;i<30;i++){ln(q,[[60+i*12,1210],[60+i*12+8,1450]],'#ffffff',3,.35);ln(q,[[64+i*12,1210],[64+i*12+8,1450]],'#5d8fb0',1.4,.35)}for(let i=0;i<9;i++)ln(q,[[60,1262+i*24],[390,1256+i*24]],'#5d8fb0',1.2,.2)}});inner(c,b,-10,-12,26,'rgba(40,90,130,.45)');inner(c,b,5,7,9,'rgba(255,255,255,.9)')};
const chainArt=c=>{const p=resamp(cr([[-96,1120],[-40,1172],[36,1206],[108,1236]],14),24);p.forEach(([x,y],i)=>{cut(c,el(x,y,6.4,6.4,16),{color:'#ffffff',to:'#8c9dba',lift:3,rough:0});dot(c,x-2,y-2.4,2,'#ffffff')});plate(c,G.tf(G.rrect(-10,-18,20,40,6),{x:114,y:1246,rot:-24}),{m:'steel',lift:5})};
const bellyCloth=c=>{const s=loop([[372,1480],[372,1390],[392,1290],[430,1180],[492,1050],[590,930],[690,868],[790,848],[900,868],[1000,926],[1080,1010],[1150,1120],[1200,1280],[1200,1480],[780,1520]]);
 cloth(c,s,[[[[424,1300],[450,1190],[520,1040],[610,930]],26],[[[400,1400],[410,1300],[432,1230]],22],[[[1000,940],[1070,1020],[1130,1130]],26],[[[700,880],[770,862],[850,866]],14]],{n:64,seed:3,keep:(x,y)=>Math.hypot(x-770,y-1215)>345});
 {const q=cr([[404,1330],[446,1184],[506,1058],[600,944],[694,884],[790,864],[896,883],[992,940],[1070,1022],[1136,1128]],14);c.save();c.setLineDash([11,8]);ln(c,q.map(([x,y])=>[x+1.4,y+2]),'#1b2560',3,.6);ln(c,q,'#cfdcff',2.6,.9);c.restore()}
 // ribbon under the bust
 const R=G.strip(cr([[352,1500],[364,1400],[388,1300],[416,1222]],10),[22,10]);cut(c,R,{color:'#ffd977',to:'#c28a2c',lift:7,rough:.4});inner(c,R,2,3,4,'rgba(255,250,230,.8)')};
// ---------- dental lamp ----------
const lampArt=c=>{plate(c,G.strip(cr([[120,-250],[70,-190],[16,-150],[0,-92]],10),34),{m:'steel',lift:12,a:.5});
 const Y=G.strip(cr([[-168,0],[-160,-66],[-110,-98],[0,-104],[110,-98],[160,-66],[168,0]],10),20);plate(c,Y,{m:'steel',lift:9,a:.5});screw(c,0,-104,24,20,'steel');
 for(const d of[-1,1]){const h=G.rrect(d*196-17,-62,34,124,17);cut(c,h,{color:'#3c5478',to:'#1b2a48',lift:9,rough:.2});inner(c,h,6,7,9,'rgba(190,214,250,.6)');for(let i=-3;i<4;i++)ln(c,[[d*196-13,i*15],[d*196+13,i*15]],'#0e1a34',3,.5)}
 const H=G.rrect(-176,-88,352,176,66);cut(c,H,{color:'#e9f0f7',to:'#7d93b1',lift:18,rough:.3});inner(c,H,-10,-14,26,'rgba(30,50,90,.55)');inner(c,H,6,9,9,'rgba(255,255,255,.95)');
 const L=G.rrect(-150,-63,300,126,48);hole(c,L,{color:'#fff3cf',to:'#ffd07a',depth:9,rough:0,sh:.45,paint:q=>{for(let i=0;i<13;i++){const x=-150+i*23.2;cut(q,G.rrect(x+1,-70,21,140,4),{color:i%2?'#fffdf2':'#fff0c4',to:'#ffd98f',lift:2.6,rough:.1,sh:.25,rim:.8})}rad(q,0,0,170,'#ffffff',.95,.6)}});
 cut(c,G.rrect(-46,-20,92,40,20),{color:'#eef4fa',to:'#8ea3bf',lift:7,rough:.1});inner(c,G.rrect(-46,-20,92,40,20),4,5,5,'rgba(255,255,255,.95)')};
// light that falls: a blurred shape, baked once, laid over with screen
const lightShape=(box,draw,blur,res=.3)=>{let k=null;return()=>{if(k)return k;const[x,y,w,h]=box,a=createCanvas(Math.ceil(w*res),Math.ceil(h*res)),c=a.getContext('2d');c.scale(res,res);c.translate(-x,-y);draw(c);const g=createCanvas(a.width,a.height),q=g.getContext('2d');q.filter=`blur(${blur*res}px)`;q.drawImage(a,0,0);return k=g}};
const light=(box,draw,o={})=>{const k=lightShape(box,draw,o.blur||30),f=o.pulse||(()=>1);return S.dyn((c,t)=>{c.globalCompositeOperation=o.blend||'screen';c.globalAlpha*=f(t);c.drawImage(k(),...box);c.globalCompositeOperation='source-over'},o)};
const beamDraw=c=>{const g=c.createLinearGradient(870,700,190,1050);g.addColorStop(0,'rgba(255,238,196,.62)');g.addColorStop(.5,'rgba(255,226,170,.26)');g.addColorStop(1,'rgba(255,220,160,0)');c.fillStyle=g;c.beginPath();c.moveTo(724,660);c.lineTo(1000,742);c.lineTo(560,1130);c.lineTo(110,1190);c.lineTo(190,800);c.closePath();c.fill()};
const HP=[166,792,1.5,13]; // head: x, y, scale, tilt
const headPt=(x,y)=>{const a=HP[3]*RAD;return[HP[0]+HP[2]*(x*Math.cos(a)-y*Math.sin(a)),HP[1]+HP[2]*(x*Math.sin(a)+y*Math.cos(a))]};
const mkMother=()=>{const g=S.group({}),p={};
 p.wall=art([-120,430,1340,1010],wallArt(),{res:.9,shadow:0,lift:0,z:-190});p.lamp=art([-240,-270,480,380],lampArt,{res:1.2,lift:34,sh:.5,x:950,y:690,rot:-11,z:-70});p.shine=S.glow({x:946,y:694,r:230,color:'#ffe2a0',a:.5,z:-68});p.beam=light([-60,520,1300,860],beamDraw,{z:-60,blur:34,pulse:t=>.92+.08*Math.sin(t*2.1)});
 p.back=art([-330,-60,420,470],headBack,{res:1.5,lift:20});p.bust=art([-150,1170,600,320],bustArt,{res:1.2,lift:20});p.chain=art([-120,1096,280,190],chainArt,{res:1.3,lift:5});
 p.cloth=art([350,820,870,720],bellyCloth,{res:1.1,lift:26,sh:.6});p.belly=mkBelly({x:770,y:1215,s:330/470,res:1});
 p.face=art([-160,-260,360,500],headArt,{res:1.7,lift:18});p.hair=art([-260,-260,370,400],hairArt,{res:1.6,lift:9});p.ear=art([-50,-50,90,140],earArt,{res:1.8,lift:6,x:-22,y:24});
 p.head=S.group({x:HP[0],y:HP[1],s:HP[2],rot:HP[3]});p.head.add(p.back,p.face,p.ear,p.hair);p.head.sway({rot:.7,y:2,period:6.8});
 p.hand=art([-330,-120,580,290],handArt,{res:1.2,lift:20,x:398,y:1352,s:.94,rot:-27,z:26});p.hand.sway({rot:.8,y:2,period:5.6,phase:.3});
 g.add(p.wall,p.lamp,p.shine,p.beam,p.cloth,p.belly,p.head,p.bust,p.chain,p.hand);g.parts=p;return g};
// ================= b1: she is pregnant, and her molar is being treated now. Dam on, file down the canal =================
const mom=stage(mkMother(),{order:1}),MP=mom.parts,cm=mom.cam,tPreg=at('b1','pregnant'),tRoot=at('b1','root'),tCan=at('b1','canal'),tHave=at('b1',"doesn't"),tWait=at('b1','wait');
const LIP=headPt(146,133),TC=[614,840];
const fd1=t=>{const a=.62+.38*prog(t,tRoot-.1,.5,'soft'),s=t>tCan+.2?.045*(1-Math.cos((t-tCan-.2)*7.5)):0;return a-s};
const tx1=mkTx({x:TC[0],y:TC[1],z:24},fd1);tx1.sway({rot:.5,y:2,period:5});
const lead=S.dyn((c,t)=>{const a=LIP,b=[TC[0]-150,TC[1]+82];c.save();c.lineCap='round';for(const[d,k,w]of[[4,'rgba(3,8,24,.4)',7],[0,'#a8701c',7],[-1,'#ffe29a',3.6]]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(a[0]+6,a[1]+d);c.quadraticCurveTo(lerp(a[0],b[0],.6),a[1]+d-6,b[0],b[1]+d);c.stroke()}c.fillStyle='#ffe29a';c.beginPath();c.arc(a[0]+4,a[1],8,0,7);c.fill();c.fillStyle='#a8701c';c.beginPath();c.arc(a[0]+4,a[1],3.6,0,7);c.fill();c.restore()},{z:22});
mom.add(lead,tx1);
const BB=MP.belly.parts,by=BB.baby.parts;
BB.halo.to(tPreg-.08,{a:.95,s:1.16},.3,'out').to(tPreg+.4,{a:.5,s:1},.9,'io');by.arm.to(tPreg-.04,{rot:5},.34,'soft').to(tPreg+.5,{rot:0},.7,'io');by.leg.to(tPreg+.06,{rot:-4},.32,'soft').to(tPreg+.55,{rot:0},.7,'io');BB.baby.to(tPreg-.05,{s:.955},.32,'soft').to(tPreg+.45,{s:.93},.7,'io');
tx1.to(tRoot-.08,{s:1.07},.16,'out').to(tRoot+.12,{s:1.03},.4,'io');
tx1.parts.pulp.k.wipe=[{t:-1e9,d:0,a:1,b:1,e:u=>u}];tx1.parts.pulp.o.dir='up';tx1.parts.pulp.to(tHave,{wipe:0},.95,'io');
cm.to(tRoot-.3,{x:12,y:-14,s:1.05},1.2,'io');
S.sfx(.02,'slide',.5).sfx(tRoot,'tick',.6).sfx(tCan+.25,'tick',.4).sfx(tHave+.1,'slide',.5);
S.coverAt=tPreg-.35;S.coverCam={s:1,x:0,y:0};
// ================= b6: the women of the study, standing in two rows. Two rows of eight women; in each row exactly one delivers early =================
const ARC={a:'#3f68b6',b:'#1f3d7d'};
const SKN=[['#ffd9b8','#f0b088','#c67a58'],['#eec19a','#d9965f','#9c5c38'],['#c98d60','#a4663c','#6a3a22'],['#96603f','#73432a','#432317']];
const HRC=['#3a2622','#6b3b22','#1f1a22','#a5622c','#c9964a','#4b2a3a'];
const DRS=['#c8455a','#2f7f86','#e08a3a','#6b4aa0','#3f6fc0','#4f9a5f','#b8487f','#33588f'];
// one standing woman in profile, facing left; feet at 0,0, about 332 tall. o: skin hair style dress pattern bib born
const womanArt=o=>c=>{const[hi,mid,lo]=SKN[o.skin],sk=(s,l=3)=>{cut(c,s,{color:hi,to:mid,lift:l,rough:.2,tex:.4});inner(c,s,-3,-4,7,T.rgb(T.hex(lo),.75));inner(c,s,2.4,3,5,'rgba(255,246,226,.6)')},hc=HRC[o.hair],dr=o.born?'#f0b83c':DRS[o.dress],dk=mix(dr,'ink',.42),big=!o.born;
 // hair that falls behind
 const H=[-2,-291];
 if(o.style===1){const s=loop([[-6,-324],[24,-312],[32,-284],[34,-240],[28,-204],[10,-200],[6,-240],[0,-280]]);cut(c,s,{color:hc,to:mix(hc,'ink',.5),lift:3,rough:.5});for(let i=0;i<5;i++)ln(c,cr([[8+i*4,-312],[18+i*3,-260],[14+i*3,-206]],6),mix(hc,'#ffffff',.3),1.2,.4)}
 if(o.style===3){for(let i=0;i<15;i++){const a=i/15*TAU;cut(c,el(8+Math.cos(a)*25,-300+Math.sin(a)*25,12,12,16),{color:hc,to:mix(hc,'ink',.4),lift:1.6,rough:.4})}}
 // legs and shoes
 for(const[x,l]of[[14,1],[-14,0]]){sk(limb([[x,-74,9.5],[x+2,-40,7.6],[x,-12,5.6]]),2);const s=G.svg(`M${x-26} 0 C${x-26} -9 ${x-12} -10 ${x-7} -17 L${x+8} -17 C${x+10} -8 ${x+10} -4 ${x+9} 0Z`);cut(c,s,{color:mix(dk,'#ffffff',.1),to:'#1c1426',lift:2,rough:.2})}
 // dress
 const kk=o.k??1,DB=[[4,-262],[-16,-256],[-31,-226],[-34,-206],[-50,-184],[-66,-152],[-60,-120],[-50,-92],[-54,-52],[-20,-46],[20,-48],[54,-54],[48,-104],[38,-146],[25,-186],[27,-228],[20,-256]],DN=[[4,-262],[-16,-256],[-31,-226],[-31,-204],[-30,-176],[-38,-140],[-44,-112],[-47,-88],[-54,-52],[-20,-46],[20,-48],[54,-54],[48,-104],[38,-146],[25,-186],[27,-228],[20,-256]];
 const d=loop(big?DB.map((p,i)=>[lerp(DN[i][0],p[0],kk),lerp(DN[i][1],p[1],kk)]):DN);
 cut(c,d,{color:mix(dr,'#ffffff',.10),to:dk,lift:5,rough:.5,paint:q=>{const r=rng(o.seed||3);if(o.pat===0)for(let i=0;i<46;i++){const x=-70+((i*.618)%1)*130,y=-250+i*4.6;blossom(q,x,y,6.5+r()*2,{color:mix(dr,'#ffffff',.55),heart:'#f6d98a',lift:.8,two:false,rot:r()*70})}
  if(o.pat===1)for(let i=0;i<13;i++)ln(q,cr([[-74,-250+i*17],[-20,-240+i*17],[60,-252+i*17]],8),mix(dr,'#ffffff',.6),3.2,.7);
  if(o.pat===2)for(let j=0;j<15;j++)for(let i=0;i<10;i++)dot(q,-70+i*15+(j%2)*7.5,-250+j*14,2.6,mix(dr,'#ffffff',.65),.85);
  if(o.pat===3)for(let i=0;i<12;i++)ln(q,cr([[-6+i*2,-190],[-40+i*8,-120],[-56+i*10,-44]],8),mix(dr,'ink',.35),2,.4);
  // folds from the belly to the hem
  for(let i=0;i<6;i++){const p=cr([[big?-40+i*12:-20+i*8,big?-108:-172],[-44+i*17,-76],[-50+i*20,-46]],8);ln(q,p.map(([x,y])=>[x+2,y+1]),mix(dr,'ink',.5),3,.34);ln(q,p,mix(dr,'#ffffff',.5),2,.42)}}});
 inner(c,d,-9,-10,20,T.rgb(T.hex(mix(dr,'ink',.72)),.7));inner(c,d,6,8,11,'rgba(255,250,232,.6)');if(big)rad(c,-38,-160,44,'#ffffff',.26*kk);
 // sash
 const sa=big?cr([[-37,-200],[-10,-190],[25,-194]],8):cr([[-32,-196],[-6,-188],[25,-192]],8);cut(c,G.strip(sa,7),{color:mix(dr,'#ffffff',.55),to:mix(dr,'#ffffff',.1),lift:2,rough:.2});
 // neck and head
 sk(limb([[6,-272,10],[4,-256,11]]),2);const f=loop([[-2,-321],[-22,-314],[-29,-300],[-28,-293],[-34,-285],[-28,-281],[-28,-274],[-22,-265],[-8,-262],[10,-272],[22,-290],[20,-310]],8);sk(f,3);
 ln(c,cr([[-24,-294],[-19,-291],[-14,-293]],6),lo,2.1,.9);ln(c,cr([[-26,-304],[-20,-307],[-14,-305]],6),hc,2.2,.8);ln(c,cr([[-27,-275],[-22,-273],[-18,-275]],6),'#b4454a',2.1,.8);rad(c,-14,-281,9,'#e8604a',.35);
 // hair in front
 const cap=loop([[-24,-312],[-16,-326],[4,-332],[24,-322],[32,-300],[26,-280],[14,-274],[12,-292],[0,-304],[-12,-308]],8);cut(c,cap,{color:mix(hc,'#ffffff',.08),to:mix(hc,'ink',.45),lift:3,rough:.4});for(let i=0;i<5;i++)ln(c,cr([[-18+i*5,-318+i*1.4],[4+i*4,-318+i*4],[18+i*2,-292+i*3]],6),mix(hc,'#ffffff',.35),1.2,.5);
 if(o.style===0){cut(c,el(30,-316,14,13,24),{color:hc,to:mix(hc,'ink',.45),lift:3,rough:.4});ln(c,cr([[20,-318],[30,-324],[39,-316]],6),mix(hc,'#ffffff',.4),1.3,.6)}
 if(o.style===2){const p=cr([[24,-300],[34,-270],[28,-236],[34,-206]],8);cut(c,G.strip(p,[15,7]),{color:hc,to:mix(hc,'ink',.4),lift:3,rough:.7});for(let i=0;i<6;i++){const k=p[Math.min(p.length-1,i*4+2)];ln(c,[[k[0]-6,k[1]-3],[k[0]+5,k[1]+3]],mix(hc,'#ffffff',.4),1.4,.6)}}
 if(o.style===4){const s=loop([[-26,-308],[-10,-330],[16,-330],[34,-306],[34,-270],[42,-236],[16,-232],[-6,-244],[-20,-262],[-6,-266],[10,-280],[4,-304]],8);cut(c,s,{color:mix(DRS[(o.dress+3)%8],'#ffffff',.35),to:mix(DRS[(o.dress+3)%8],'ink',.2),lift:3.4,rough:.4});for(let i=0;i<4;i++)ln(c,cr([[-6+i*8,-322],[18+i*4,-290],[10+i*8,-240]],6),'#ffffff',1.3,.4)}
 // dental bib on its chain
 if(o.bib&&big){ln(c,cr([[16,-262],[-4,-250],[-20,-246]],6),'#e9eef5',2,.95);const b=G.svg('M-28 -248 L2 -242 L-3 -198 L-36 -204Z');cut(c,b,{color:'#eaf6ff',to:'#a9cbe6',lift:3.4,rough:.3});for(let i=1;i<4;i++)ln(c,[[-29-i*1.6,-248+i*11],[1-i*1.1,-242+i*11]],'#7fa9cc',1.1,.6);dot(c,-25,-245,2.6,'#8ea0b8');dot(c,0,-240,2.6,'#8ea0b8')}
 // arms
 const sl=G.tf(G.svg('M-11 -6 C-13 12 -10 26 -6 34 L12 34 C15 20 14 6 10 -6 C4 -12 -6 -12 -11 -6Z'),{x:8,y:-240,rot:big?6:10});
 if(big){sk(limb([[8,-214,8.4],[14,-184,7.4],[-8,-160,6.4],[lerp(-20,-34,kk),-168,5.6]]),3);for(let i=0;i<3;i++)sk(limb([[lerp(-22,-36,kk),-171+i*4,3],[lerp(-33,-47,kk),-169+i*5,2.6]],4),1.2)}
 else{ // newborn in both arms
  const b=G.tf(loop([[-34,-6],[-24,-18],[4,-20],[30,-12],[34,4],[16,16],[-14,16],[-32,8]]),{x:-26,y:-196,rot:-14});cut(c,b,{color:'#fffaf0',to:'#dcc6a2',lift:4,rough:.4});inner(c,b,-4,-5,9,'rgba(150,96,50,.5)');sk(el(-54,-196,10.5,10.5,24),2);ln(c,cr([[-60,-196],[-57,-194],[-54,-196]],4),lo,1.6,.9);ln(c,cr([[-62,-203],[-54,-208],[-46,-202]],6),hc,3,.8);sk(limb([[10,-216,8.4],[16,-186,7.4],[-10,-178,6.6],[-40,-184,5.4]]),3);for(let i=0;i<3;i++)sk(limb([[-40,-187+i*4,2.8],[-50,-187+i*4.4,2.4]],4),1.2)}
 cut(c,sl,{color:mix(dr,'#ffffff',.2),to:dk,lift:3.4,rough:.3});inner(c,sl,-4,-5,9,T.rgb(T.hex(mix(dr,'ink',.7)),.6))};

// ================= b2, first half: three women, one per trimester, each with her molar under treatment =================
const tUrg=at('b2','urgent'),tAny=at('b2','any'),tTri=at('b2','trimester'),tWa=at('b2','waiting'),TRX=[205,548,891];
const tri=S.group({}),L2={};L2.wall=art([-160,500,1420,980],nightWall({w:329,x:41,h:790}),{res:.8,shadow:0,lift:0,z:-120});tri.add(L2.wall);
const tTx=[tAny-.75,tAny-.02,tTri-.02];
L2.w=[[0,1,0,4,0,.12],[2,2,0,6,1,.62],[1,3,1,2,2,1.2]].map(([skin,hair,style,dress,pat,k],i)=>{const g=S.group({x:TRX[i]+60,y:1330,s:1.86,z:4});g.add(art([-104,-346,176,356],womanArt({skin,hair,style,dress,pat,seed:i+4,bib:true,k}),{res:2.2,lift:22,sh:.6}));return g});
L2.tx=TRX.map((x,i)=>{const t0=tTx[i],n=mkTx({x:x-100,y:790,s:.50,z:12},t=>t<t0+.1?null:prog(t,t0+.1,.45,'soft')-(t>t0+.6?.05*(1-Math.cos((t-t0-.6)*8)):0));n.from(t0-.05,{s:.05,a:0},.38,'back');return n});
L2.lab=['1st','2nd','3rd'].map((s,i)=>{const n=art([-90,-52,180,104],c=>{card(c,-80,-40,160,80,18,'gold');word(c,s,0,1,62,'#24345f',{w:800})},{res:1.5,lift:14,x:TRX[i]-92,y:1262,z:20});n.from(tTx[i]+.02,{s:.2,a:0},.34,'back');return n});
tri.add(...L2.w,...L2.tx,...L2.lab);
L2.w.forEach((g,i)=>g.to(tTx[i],{y:'-=16'},.13,'out').to(tTx[i]+.13,{y:'+=16'},.3,'bounce'));
slideIn(tri,B.b2.t0-.34,.5,2);tri.cam.to(tUrg,{s:1.03,y:6},3,'sine');mom.set(B.b2.t0+.2,{a:0});
S.sfx(B.b2.t0-.3,'slide',.8);tTx.forEach(t=>S.sfx(t,'pop',.6));
// ================= b2, second half: extreme close-up of the root tip. Waiting lets the lesion eat the bone =================
const RL=cr([[96,420],[196,560],[300,718],[392,846],[478,944],[560,1004]],14),RR=cr([[560,1004],[618,1002],[664,948],[706,838],[736,690],[756,540],[772,420]],14),ROOTS=[[...RL,...RR.slice(1)]];
const CL=cr([[404,420],[446,560],[494,706],[540,838],[574,928],[588,956]],12),CRR=cr([[616,944],[602,916],[586,832],[566,700],[548,560],[536,420]],12),FOR=[[588,956],[588,968],[576,1024],[650,1018],[626,962],[616,944]];
const CANAL=[[...CL,...FOR.slice(1),...CRR.slice(1)]];
const OUTL=resamp([...RL,...RR.slice(1)],260),dRoot=(x,y)=>{let d=1e9;for(const p of OUTL)d=Math.min(d,Math.hypot(p[0]-x,p[1]-y));return d};
const outN=(i,d)=>{const a=OUTL[Math.max(0,i-2)],b=OUTL[Math.min(259,i+2)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[OUTL[i][0]-(b[1]-a[1])/L*-d*-1,OUTL[i][1]+(b[0]-a[0])/L*d*1]};
const SOCK=(d)=>[[...OUTL.map((_,i)=>outN(i,d)),[1000,300],[-100,300]]];
const apexBone=c=>{c.fillStyle='#4a1a2c';c.fillRect(-90,410,1260,1060);const R=G.rect(-90,410,1260,1060);cut(c,R,{color:'#f3dab0',to:'#c6935a',lift:0,rough:0,rim:0,paint:q=>{rad(q,300,760,520,'#fff4d8',.5);rad(q,1080,1400,520,'#7d4a26',.5)}});
 trabecle(c,R,{seed:14,pitch:112,open:.84,strut:.26,keep:([x,y])=>dRoot(x,y)>74&&!(y<1004&&x>140&&x<740&&dRoot(x,y)<150&&false),mid:'#b5764a',mid2:'#8a4a34',deep:'#5a1c2e'});
 // marrow with fat cells and thin vessels seen through the cells

 // lamina dura: the bright solid wall of the socket, then the ligament space
 const S1=SOCK(44),S0=SOCK(30);cut(c,[S1[0]],{color:'#fff3d6',to:'#e6c68e',lift:5,rough:1});hole(c,S0,{color:'#a34350',to:'#5f1a30',depth:20,rough:1,sh:.8});
 cut(c,[[...OUTL.map((_,i)=>outN(i,23)),[1000,300],[-100,300]]],{color:'#f0a39a',to:'#c4626c',lift:3,rough:.5})};
const rootArt=c=>{cut(c,ROOTS,{color:'#ecd3a0',to:'#b98d55',lift:22,rough:.8,sh:.7});inner(c,ROOTS,-14,-20,40,'rgba(96,48,16,.6)');inner(c,ROOTS,10,14,16,'rgba(255,250,230,.85)');
 // cementum lines, then dentin with its tubules
 for(let j=1;j<4;j++)ln(c,OUTL.map((_,i)=>outN(i,-j*5.5)),'#9a6a34',1.6,.32);
 const IN=[[...OUTL.slice(8,252).map((_,i)=>outN(i+8,-22))]];c.save();tr(c,[[...IN[0],[1000,380],[0,380]]]);c.clip();const D2=[[...IN[0]]];cut(c,D2,{color:'#fbe6b4',to:'#dcae69',lift:9,rough:.6});inner(c,D2,-12,-16,34,'rgba(120,62,20,.45)');inner(c,D2,8,11,12,'rgba(255,252,236,.9)');
 const LW=resamp(OUTL.slice(8,132).map((_,i)=>outN(i+8,-22)),120),CW=resamp(CL,120),RW=resamp(OUTL.slice(128,252).map((_,i)=>outN(i+128,-22)),120),CZ=resamp(CRR,120);
 for(const[A0,Z0,s]of[[LW,CW,1],[RW,CZ,-1]])for(let i=2;i<118;i++){const a=A0[i],b=Z0[i],mx=lerp(a[0],b[0],.5),my=lerp(a[1],b[1],.5);const p=cr([b,[lerp(b[0],a[0],.33),lerp(b[1],a[1],.33)-9],[mx,my-3],[lerp(b[0],a[0],.75),lerp(b[1],a[1],.75)+8],a],5);ln(c,p,'#a8712f',1.5,.36);ln(c,p.map(([x,y])=>[x,y+2]),'#fffbe8',1.3,.5)}
 c.restore();
 // infected canal: dark, with dead tissue and biofilm, narrowest just before the opening
 c.save();tr(c,ROOTS);c.clip();hole(c,CANAL,{color:'#47202c',to:'#17070f',depth:20,rough:1.2,sh:.85,lip:'rgba(255,232,190,.6)',paint:q=>{const r=rng(6);for(let i=0;i<16;i++){const u=r(),a=CW[Math.round(u*115)],b=CZ[Math.round(u*115)]||a;const z=RL.length;cut(q,G.blob(lerp(a[0],b[0]||a[0],.2+r()*.6),a[1],16+r()*22,12+r()*18,{seed:i+2,amp:.3}),{color:i%2?'#6b3a3c':'#54404a',to:'#2a1520',lift:4,rough:1.6,a:.9})}}});c.restore();
 const r=rng(16);for(let i=0;i<150;i++){const u=Math.pow(r(),.8),k=Math.round(u*118),sd=r()>.5,a=(sd?CW:[...CZ].reverse())[k];if(!a)continue;const x=a[0]+(sd?1:-1)*(4+r()*16),y=a[1]+(r()-.5)*8,rot=r()*180,q=5+r()*4;c.save();tr(c,CANAL);c.clip();cut(c,G.tf(G.rrect(-q*1.5,-q*.55,q*3,q*1.1,q*.55),{x,y,rot}),{color:r()>.5?'#cdb8f0':'#9d7fd6',to:'#5a3f97',lift:2,rough:.1});c.restore()}};
// the lesion, drawn at full size, laid over bone and ligament but under the root
const lesArt=c=>{const s=G.blob(0,0,262,214,{seed:11,amp:.10});cut(c,G.offset(s,12),{color:'#f6dcaa',to:'#b67f46',lift:6,rough:5});
 hole(c,s,{color:'#a8233a',to:'#4e0a20',depth:30,rough:4,sh:.85,lip:'rgba(255,232,196,.75)',paint:q=>{const r=rng(4);
  // fibrous capsule, granulation tissue, and pus nearest the opening, each sheet cut back from the last
  for(let i=0;i<120;i++){const a=i/120*TAU+r()*.04;lines(q,[cr([0,1,2,3].map(j=>{const u=a+j*.09,k=.965-j*.012-r()*.05;return[Math.cos(u)*262*k,Math.sin(u)*214*k]}),4)],{color:r()>.5?'#e98a86':'#6d1027',w:3,a:.5,taper:.5})}
  [[.86,'#c93347','#7d1430'],[.72,'#dd4a50','#97203a'],[.56,'#ea6f5c','#b5333f']].forEach(([k,u,v],i)=>{const z=G.tf(G.blob(0,0,262,214,{seed:23+i*5,amp:.13}),{y:-(1-k)*120,s:k});cut(q,z,{color:u,to:v,lift:10,rough:3.4,paint:w=>{for(let j=0;j<46;j++){const a=r()*TAU,m=Math.sqrt(r())*k,x=Math.cos(a)*250*m,y=Math.sin(a)*200*m-(1-k)*120,d=5+r()*9;rad(w,x,y,d*1.7,'#ffb9a6',.4);rad(w,x+3,y+4,d*1.5,'#5c0c24',.35)}}});inner(q,z,-8,-10,20,'rgba(80,8,30,.5)')});
  const p=G.tf(G.blob(0,0,118,92,{seed:8,amp:.16}),{y:-104});cut(q,p,{color:'#ffeeb0',to:'#d9a94a',lift:9,rough:3});inner(q,p,-6,-8,16,'rgba(150,90,20,.5)');for(let i=0;i<26;i++){const a=r()*TAU,k=Math.sqrt(r());rad(q,Math.cos(a)*96*k,-104+Math.sin(a)*72*k,8+r()*8,i%2?'#fffbe0':'#c08a34',.5)}}})};
const apexFore=c=>{for(const[p,w]of[[[[-120,1180],[40,1210],[120,1310],[150,1480]],[120,70]],[[[-120,1390],[60,1370],[190,1400]],[90,60]],[[[1190,980],[1096,1060],[1060,1190],[1110,1330]],[96,70]]]){const s=G.strip(cr(p,12),w);cut(c,s,{color:'#54263a',to:'#1c0b1c',lift:16,rough:2});inner(c,s,8,10,16,'rgba(255,170,130,.35)')}};
const apx=S.group({}),AX={};
AX.bone=art([-90,410,1260,1060],apexBone,{res:.95,shadow:0,lift:0,z:-60});AX.les=art([-300,-250,600,500],lesArt,{res:1,lift:0,shadow:0,x:612,y:1086,z:-40});AX.red=S.glow({x:612,y:1040,r:430,color:'#ff3a2e',a:.32,z:-30});AX.root=art([60,410,760,640],rootArt,{res:1,lift:34,sh:.7,z:0});AX.fore=art([-140,930,1360,560],apexFore,{res:.5,blur:8,shadow:0,lift:0,z:90});
const germs=(()=>{const r=rng(27),b=[...Array(26)].map((_,i)=>({p:r(),x:r()*2-1,y:r(),s:4+r()*4,w:r()*180,v:.10+r()*.10}));return S.dyn((c,t)=>{const go=clamp((t-at('b2','waiting')-.1)/.4);for(const g of b){const u=(g.p+(t-7)*g.v)%1,a=u<.42?[lerp(570,606,u/.42),lerp(846,986,u/.42)]:[606+g.x*190*(u-.42)/.58,986+(60+g.y*150)*(u-.42)/.58],f=Math.min(1,u*8)*Math.min(1,(1-u)*5)*go;c.save();c.globalAlpha=f;c.translate(a[0]+Math.sin(t*2+g.w)*4,a[1]);c.save();c.translate(1.5,3);c.rotate((g.w+t*40)*RAD);c.fillStyle='rgba(40,4,14,.34)';c.beginPath();c.roundRect(-g.s*1.5,-g.s*.6,g.s*3,g.s*1.2,g.s*.6);c.fill();c.restore();c.rotate((g.w+t*40)*RAD);c.fillStyle='#a98be0';c.beginPath();c.roundRect(-g.s*1.5,-g.s*.6,g.s*3,g.s*1.2,g.s*.6);c.fill();c.fillStyle='rgba(255,255,230,.7)';c.beginPath();c.roundRect(-g.s*1.1,-g.s*.42,g.s*1.6,g.s*.4,g.s*.2);c.fill();c.restore()}},{z:6})})();
const tCo=at('b2','complicate'),tTh=at('b2','things');
const chips=(()=>{const r=rng(8),b=[...Array(34)].map((_,i)=>{const a=r()*TAU;return{t:i%2?tCo:tTh,a,k:.72+(i%2?0:.28),s:6+r()*13,w:r()*200,vx:Math.cos(a)*(40+r()*90),vy:-40-r()*90,sh:G.blob(0,0,1,.8,{seed:i+3,amp:.3})}});return S.dyn((c,t)=>{for(const g of b){const q=t-g.t-.05;if(q<0||q>1.1)continue;const x=612+Math.cos(g.a)*250*g.k+g.vx*q,y=1086+Math.sin(g.a)*206*g.k+g.vy*q+420*q*q;c.save();c.globalAlpha=clamp((1.1-q)*2.5);const ro=(g.w+q*220)*RAD,ly=(dx,dy,k,f)=>{c.save();c.translate(x+dx*g.s,y+dy*g.s);c.rotate(ro);c.scale(g.s*k,g.s*k);tr(c,g.sh);c.fillStyle=f;c.fill();c.restore()};ly(.3,.55,1.02,'rgba(20,4,10,.38)');ly(.06,.12,1,'#a9743c');ly(0,0,.96,'#e9c88e');ly(-.12,-.16,.70,'#fff0cd');c.restore()}},{z:10})})();
apx.add(AX.bone,AX.les,AX.red,chips,germs,AX.root);
AX.les.k.s=[{t:-1e9,d:0,a:.40,b:.40,e:u=>u}];AX.les.to(tCo-.06,{s:.44},.05,'out').to(tCo,{s:.74},.34,'back').to(tTh-.04,{s:.70},.06,'out').to(tTh+.02,{s:1.02},.38,'back').to(tTh+.45,{s:1.05},1.2,'out');
AX.red.to(tCo-.05,{a:.75,s:1.1},.2,'out').to(tCo+.3,{a:.4,s:1},.25,'io').to(tTh-.05,{a:.85,s:1.25},.2,'out').to(tTh+.3,{a:.55,s:1.15},.6,'io');
// the third woman's root tip opens into the close-up
const tIr=tWa+.02;
iris(apx,TRX[2]-100,850,tIr,.55,{order:3});tri.set(tIr+.56,{a:0});apx.cam.to(tIr,{s:1.05,y:20},2.4,'sine');
S.sfx(tWa-.05,'whoosh',.8).sfx(tCo,'thud',.7).sfx(tTh+.04,'thud',.9);
// ================= one tooth, twice: the same outlines painted as a radiograph and as living tissue. 1240 x 1000, centre 0,0 =================
const TS=.95,TX0=0,TY0=-12,tt=(q,o={})=>G.tf(typeof q==='string'?G.svg(q):q,{x:TX0+(o.x||0)*TS,y:TY0+(o.y||0)*TS,sx:TS*(o.sx||1),sy:TS*(o.sy||1),rot:o.rot||0});
const TEETH=[{x:-402,sx:-.96,sy:.97,y:6,rot:2},{x:0},{x:404,sx:1.0,sy:.94,y:-2,rot:-3}];
const CREST=[[-660,28],[-560,40],[-402,52],[-250,44],[-198,-6],[-150,40],[0,70],[150,44],[200,-4],[252,40],[404,56],[560,40],[660,20]].map(([x,y])=>[x*TS+TX0,y*TS+TY0]);
const LES=[[-112,322,82,72,3],[124,322,88,76,8]].map(([x,y,a,b,s])=>G.blob(TX0+x*TS,TY0+y*TS,a*TS,b*TS,{seed:s,amp:.09}));
const CARIES=G.svg('M150 -262 C172 -226 176 -176 160 -140 C140 -120 112 -128 92 -152 C70 -170 74 -206 96 -226 C112 -244 130 -254 150 -262Z');
const toothScene=(xr,done)=>c=>{const p=(a,b)=>xr?b:a,box=G.rect(-640,-520,1280,1040);
 c.fillStyle=p('#1d3a76','#0b1118');c.fillRect(-640,-520,1280,1040);
 if(!xr){c.fillStyle=lg(c,0,-520,0,60,[[0,'#2c4f96'],[.55,'#1f3c7c'],[1,'#16295a']]);c.fillRect(-640,-520,1280,620);rad(c,-60,-300,520,'#a9c8ff',.22)}
 else{c.fillStyle=lg(c,0,-520,0,60,[[0,'#060a0f'],[1,'#141c26']]);c.fillRect(-640,-520,1280,620);rad(c,40,-420,480,'#7f94a8',.10)}
 // bone
 const cs=cr(CREST,12),bone=[[...cs,[640,520],[-640,520]]];cut(c,bone,{color:p('#f4dcb2','#8c98a3'),to:p('#c79458','#59646f'),lift:xr?0:14,rough:1.2,rim:xr?.3:1,paint:q=>{if(!xr)rad(q,-300,120,420,'#fff4d8',.5);else rad(q,0,250,560,'#b7c2cc',.28)}});
 const OP=TEETH.map(o=>resamp(tt(D.lowerMolar,o)[0],150)),inP=(x,y,q)=>{let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i][1]>y)!==(q[j][1]>y)&&x<(q[j][0]-q[i][0])*(y-q[i][1])/(q[j][1]-q[i][1])+q[i][0])r=!r;return r},near=(x,y)=>{let d=1e9;for(const q of OP){if(inP(x,y,q))return 0;for(const v of q)d=Math.min(d,Math.hypot(v[0]-x,v[1]-y))}return d};
 trabecle(c,bone,{seed:21,pitch:xr?46:62,open:.82,strut:xr?.34:.27,keep:([x,y])=>near(x,y)>(xr?34:42)&&!LES.some(l=>{const b=G.bbox(l);return Math.hypot(x-b.x-b.w/2,y-b.y-b.h/2)<b.w*.56})&&cs.every(([X,Y])=>Math.abs(X-x)>24||y>Y+30),mid:p('#b77a4a','#4a5560'),mid2:p('#8c4c34','#363f49'),deep:p('#5c1e2c','#222a33'),a:xr?.8:.94});
 // nerve canal far below, as on every lower molar film
 {const n=cr([[-660,440],[-300,470],[120,462],[660,404]],14);if(xr){ln(c,n,'#2a333d',34,.55);ln(c,n.map(([x,y])=>[x,y-19]),'#c4ced8',4,.5);ln(c,n.map(([x,y])=>[x,y+19]),'#c4ced8',4,.5)}else{hole(c,G.strip(n,40),{color:'#8a3a36',to:'#4a1622',depth:9});cut(c,G.strip(n.map(([x,y])=>[x,y+4]),16),{color:'#ffd36e',to:'#c98a2c',lift:4,rough:.6});ln(c,n.map(([x,y])=>[x,y-10]),'#c62f3c',7,.95)}}
 // sockets, lamina dura, ligament
 for(const o of TEETH){const s=tt(D.lowerMolar,o),b=o.x===0?1:.8;c.save();tr(c,bone);c.clip();cut(c,G.offset(s,15),{color:p('#fff3d6','#dfe7ee'),to:p('#e8c98f','#a9b6c2'),lift:xr?0:3,rough:.8,rim:.4,a:xr?.85:1});hole(c,G.offset(s,8),{color:p('#a23c48','#1b232c'),to:p('#6b1f30','#11181f'),depth:xr?3:8,rough:.6});
  if(!xr)cut(c,G.offset(s,5),{color:'#f3aaa0',to:'#c96a70',lift:2,rough:.4});c.restore()}
 // the sore root tips: bone lost
 if(done!==true)LES.forEach((l,i)=>{const b=G.bbox(l),X=b.x+b.w/2,Y=b.y+b.h/2;if(xr){hole(c,l,{color:'#1c232b',to:'#080c11',depth:12,rough:2.4,sh:.7,lip:'rgba(220,230,240,.35)'})}else{cut(c,G.offset(l,7),{color:'#ffe0b0',to:'#c08a4e',lift:4,rough:3});hole(c,l,{color:'#e0364a',to:'#7a0f2a',depth:14,rough:2.4,paint:q=>{for(const[k,u]of[[.7,'#d8384a']])cut(q,G.tf(G.blob(0,0,b.w/2,b.h/2,{seed:i*7+Math.round(k*10),amp:.12}),{x:X,y:Y-10*(1-k),s:k}),{color:u,to:mix(u,'#7a0f2a',.35),lift:5,rough:1.6})}})}});
 // teeth
 for(const o of TEETH){const s=tt(D.lowerMolar,o),d=tt(D.lowerMolarDentin,o),q=tt(D.lowerMolarPulp,o),hero=o.x===0;
  cut(c,s,{color:p('#fffdf5','#f7fbff'),to:p('#e2cda2','#b8c5d1'),lift:p(16,5),rough:.5,paint:k=>{const b=G.bbox(s);k.fillStyle=lg(k,0,b.y,0,b.y+b.h,xr?[[0,'rgba(255,255,255,.5)'],[.42,'rgba(255,255,255,0)'],[.46,'rgba(110,126,142,.55)'],[1,'rgba(84,98,112,.75)']]:[[0,'rgba(255,255,255,.4)'],[.40,'rgba(255,255,255,0)'],[.44,'rgba(196,146,82,.5)'],[1,'rgba(180,124,66,.55)']]);k.fillRect(b.x,b.y,b.w,b.h);if(!xr)for(let i=1;i<26;i++){const Y=b.y+i*10;ln(k,cr([[b.x,Y+16],[b.x+b.w/2,Y-8],[b.x+b.w,Y+16]],8),'#b9975c',1.2,.22)}}});inner(c,s,-9,-12,24,p('rgba(120,70,20,.4)','rgba(20,30,44,.5)'));inner(c,s,6,8,9,p('rgba(255,255,255,.95)','rgba(255,255,255,.6)'));
  cut(c,d,{color:p('#fbe3ae','#ccd6df'),to:p('#d5a35c','#8b99a6'),lift:p(8,3),rough:.5});inner(c,d,-8,-11,22,p('rgba(130,70,20,.42)','rgba(20,30,44,.42)'));
  if(!xr){c.save();tr(c,d);c.clip();const b=G.bbox(d),pc=TX0+o.x*TS,r=rng(4);for(let i=0;i<120;i++){const Y=b.y+(i+.5)/120*b.h;for(const e of[-1,1]){const Z=cr([[pc+e*4,Y+10],[pc+e*60,Y],[pc+e*110,Y+6],[pc+e*170,Y-8]],5);ln(c,Z,'#9a6426',1.1,.28);ln(c,Z.map(([x,y])=>[x,y+1.6]),'#fff8e0',1,.36)}}c.restore()}
  // roots darker towards the tip on film; pulp
  hole(c,q,{color:p(hero?'#d8232f':'#e8515a',hero?'#46525d':'#5a6773'),to:p(hero?'#6e0a20':'#a8283a','#39444e'),depth:p(9,3),rough:.4,paint:k=>{if(xr)return;const b=G.bbox(q),X=TX0+o.x*TS;inner(k,q,8,10,16,'rgba(255,190,180,.55)');if(hero){rad(k,X+60,b.y+60,110,'#ffd27a',.7);rad(k,X,b.y+150,170,'#ff4a30',.4)}}});
  if(hero&&done){cut(c,G.offset(q,-3),{color:xr?'#ffffff':'#ff9f4d',to:xr?'#dfe9f2':'#d85f1f',lift:2,rough:.2});cut(c,tt(G.svg('M-62 -282 C-20 -262 30 -262 66 -282 L52 -150 L-50 -150Z')),{color:'#ffffff',to:'#eef4fa',lift:2,rough:.2})}if(hero&&!done){const k=tt(CARIES);cut(c,G.offset(k,7),{color:p('#c08244','#8593a0'),to:p('#8a4f22','#5b6772'),lift:0,rough:3.4,rim:.5});hole(c,k,{color:p('#8a4d24','#39444e'),to:p('#4e2610','#28313a'),depth:p(12,5),rough:3.6,paint:g=>{[[-13,'#6b3718','#2a333c'],[-24,'#472010','#1a2129'],[-36,'#241009','#0c1116']].forEach(([e,u,v],i)=>hole(g,G.offset(k,e),{color:p(u,v),depth:p(9,3),rough:4,seed:i+4,sh:.75,lip:p('rgba(255,210,150,.4)','rgba(200,214,226,.2)')}))}})}}
 // gum collar
 const gt=[[-660,-62],[-560,-30],[-402,-16],[-262,-40],[-200,-104],[-146,-42],[0,-12],[150,-42],[202,-104],[260,-40],[404,-16],[560,-36],[660,-70]].map(([x,y])=>[x*TS+TX0,y*TS+TY0]),gb=[[660,28],[404,34],[260,30],[200,-14],[148,32],[0,44],[-150,32],[-200,-14],[-262,32],[-402,36],[-660,30]].map(([x,y])=>[x*TS+TX0,y*TS+TY0]);
 if(!xr){const g=[[...cr(gt,12),...cr(gb,12)]];cut(c,g,{color:'#f58f92',to:'#c04a5e',lift:12,rough:1.4,paint:q=>{const r=rng(8);for(let i=0;i<620;i++){const x=-640+r()*1280,y=-120+r()*170;dot(q,x,y,1.8+r()*1.6,'#8f2338',.20);dot(q,x+1.4,y+1.8,1.5,'#ffe0dc',.32)}for(let i=0;i<0;i++)vessels(q,{from:[-600+i*150,20],dir:-90+(r()-.5)*50,len:60,w:4.5,color:'#b02a40',seed:i+3,depth:3,lift:1,a:.6})}});inner(c,g,-6,-10,20,'rgba(120,16,40,.5)');inner(c,g,5,8,10,'rgba(255,230,224,.7)')}
 else{const g=[[...cr(gt.map(([x,y])=>[x,y+4]),12),...cr(gb,12)]];c.save();c.globalCompositeOperation='screen';fillS(c,g,'#4a5866',.36);c.restore();
  // film grain, edge fog, the small dot of a real film
  rad(c,-560,-420,420,'#000000',.5);rad(c,560,460,420,'#000000',.45);c.save();c.globalCompositeOperation='soft-light';c.fillStyle='rgba(120,160,190,.34)';c.fillRect(-640,-520,1280,1040);c.restore()}};
const filmArt=done=>c=>{const s=G.rrect(-620,-500,1240,1000,40);cut(c,s,{color:'#eaf1f6',to:'#a8b9c8',lift:16,rough:.4});inner(c,s,8,10,10,'rgba(255,255,255,.95)');const w=G.rrect(-588,-468,1176,936,26);c.save();tr(c,w);c.clip();c.scale(.96,.96);toothScene(true,done)(c);c.restore();inner(c,w,10,14,22,'rgba(0,0,0,.8)');c.save();tr(c,w);c.clip();const g=c.createLinearGradient(-588,-468,300,500);[[0,.16],[.24,.04],[.3,.17],[.36,.02],[1,0]].forEach(([o,a])=>g.addColorStop(o,`rgba(214,234,255,${a})`));c.fillStyle=g;c.fillRect(-600,-480,1200,960);c.restore();dot(c,-552,-432,11,'#dbe6ee',.7);dot(c,-552,-432,6,'#0b1118',.9)};
const filmDone=art([-630,-510,1260,1030],filmArt(true),{res:.5,lift:26});S.nodes=S.nodes.filter(n=>n!==filmDone);
// ================= b3: the film, and two newborns: low birth weight beside usual weight. The two odds ratios below =================
const t3={c:B.b3,s:at('b3','study'),l:at('b3','linked'),x:at('b3','x-rays'),low:at('b3','low'),w:at('b3','weight'),br:at('b3','british'),pt:at('b3','partly'),ag:at('b3','agreed')},t4=B.b4.t0,tNei=at('b4','neither'),tCau=at('b4','cause'),tCul=at('b4','culprit'),tWhat=at('b4','whatever'),tXr=at('b4','x-ray'),tNec=at('b4','necessary');
const bundleArt=c=>{const s=loop([[-196,-22],[-168,-62],[-96,-84],[0,-92],[62,-86],[96,-52],[100,-6],[70,40],[0,70],[-110,64],[-180,26]]);cut(c,s,{color:'#fff4e2',to:'#dcbf97',lift:12,rough:.5});inner(c,s,-14,-22,34,'rgba(150,96,50,.5)');inner(c,s,9,12,14,'rgba(255,255,255,.95)');
 c.save();tr(c,s);c.clip();const f=(p,w)=>{const z=cr(p,10);cut(c,G.strip(z,[w,w*.3]),{color:'#fffaf0',to:'#e2c8a2',lift:7,rough:.4});ln(c,z.map(([x,y])=>[x+4,y+9]),'#9a6f3e',5,.26)};f([[84,-80],[20,-30],[-70,0],[-190,12]],26);f([[96,-20],[30,24],[-60,44],[-150,50]],22);f([[-20,-94],[-70,-50],[-130,-30],[-196,-26]],17);
 for(let i=0;i<9;i++){const x=-170+i*30,y=-46+Math.sin(i*1.9)*20;blossom(c,x,y,8.5,{color:'#8fb0f0',heart:'#e0b63c',lift:1.6,two:false})}c.restore()};
const cotBack=c=>{ // cart, clear tub seen from the side, mattress
 for(const x of[-104,104]){plate(c,G.rrect(x-7,30,14,190,5),{m:'steel',lift:5})}plate(c,G.rrect(-128,24,256,20,8),{m:'steel',lift:8});
 const t=G.svg('M-146 -84 L146 -84 L128 26 L-128 26Z');cut(c,t,{color:'#a9cbf6',to:'#4d79bd',lift:8,rough:.1,a:.55});cut(c,G.rrect(-126,-8,252,32,12),{color:'#ffffff',to:'#c3d3e8',lift:6,rough:.3})};
const cotFront=lab=>c=>{const t=G.svg('M-146 -84 L146 -84 L128 26 L-128 26Z');c.save();tr(c,G.svg('M-146 -84 L146 -84 L128 26 L-128 26Z'));c.clip();const g=c.createLinearGradient(-146,-84,120,30);[[0,.42],[.2,.06],[.27,.26],[.36,.03],[1,.10]].forEach(([o,a])=>g.addColorStop(o,`rgba(226,240,255,${a})`));c.fillStyle=g;c.fillRect(-150,-90,300,120);c.restore();for(const q of t)ln(c,[...q,q[0]],'#e6f1ff',3.4,.9);plate(c,G.rrect(-152,-92,304,13,6),{m:'steel',lift:4});
 const lo=lab==='Low';card(c,-132,38,264,74,12,lo?'gold':'cream');word(c,lab+' weight',0,75,37,'#1d2f5e',{w:800})};
const mkCot=(lab,k)=>{const g=S.group({s:1}),nb=S.group({x:-(-14)*k,y:-70*k+2,s:k});nb.add(art([-270,-240,320,340],babyHead,{res:1.1,lift:10,sh:.45,px:-20,py:0,s:.64,rot:70,x:84,y:-28}),art([-215,-125,340,215],bundleArt,{res:1.2,lift:9}));g.add(art([-160,-100,320,330],cotBack,{res:1.2,lift:18}),nb,art([-162,-104,324,226],cotFront(lab),{res:1.5,lift:6,sh:.4}));g.nb=nb;return g};
const orArt=(w,h,m,num,top,l1,l2)=>c=>{card(c,-w/2,0,w,h,22,m);const k='#1d2f5e';word(c,top,0,37,38,k,{w:800});word(c,num,0,124,146,k,{w:800,press:.6,ls:-3});word(c,l1,0,204,34,k,{w:700});word(c,l2,0,244,34,k,{w:700})};
const scl=S.group({}),L3={};
L3.wall=art([-160,500,1420,980],nightWall({w:240,x:20,h:470}),{res:.8,shadow:0,lift:0,z:-120});
L3.low=mkCot('Low',.60);L3.us=mkCot('Usual',.86);for(const[g,x]of[[L3.low,560],[L3.us,886]]){g.k.x=[{t:-1e9,d:0,a:x,b:x,e:u=>u}];g.k.y=[{t:-1e9,d:0,a:890,b:890,e:u=>u}]}
L3.gl=S.glow({x:560,y:850,r:210,color:'#ffd35a',a:0,z:-4});
L3.link=S.dyn((c,t)=>{const u=prog(t,t3.l-.05,.4,'io');if(u<=0)return;const a=[352,806],b=[lerp(352,452,u),806+0*u];c.save();c.lineCap='round';for(const[d,k,w]of[[5,'rgba(3,8,24,.45)',11],[0,'#a8701c',11],[-1.5,'#ffe29a',5]]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(a[0],a[1]+d);c.lineTo(b[0],b[1]+d);c.stroke()}for(const p of[a,b]){c.fillStyle='#a8701c';c.beginPath();c.arc(p[0],p[1],14,0,7);c.fill();c.fillStyle='#ffe29a';c.beginPath();c.arc(p[0]-1,p[1]-1,9,0,7);c.fill()}c.restore()},{z:30});
L3.p1=art([-256,-14,512,300],orArt(490,274,'gold','2.27','2004 JAMA study','odds ratio','95% CI 1.11 to 4.66'),{res:1.3,lift:22,x:282,y:1040,z:24});L3.p1.from(t3.l-.02,{y:'+=330'},.4,'back');
L3.p2=art([-256,-14,512,300],orArt(490,274,'steel','1.9','British cohort','odds ratio, term births only','95% CI 1.0 to 3.4'),{res:1.3,lift:22,x:798,y:1040,z:24});L3.p2.from(t3.br-.04,{y:'+=330'},.4,'back');
// the film: arrives full stage, then hangs on the left
const FR3={x:186,y:806,s:.272,rot:-2},film=art([-630,-510,1260,1030],filmArt(false),{res:1,x:540,y:962,z:20,lift:30,sh:.65});
film.from(t3.c.t0-.28,{x:1760,rot:5},.52,'soft').to(at('b3','2004')-.1,{...FR3},.86,'io');
scl.add(L3.wall,L3.gl,L3.us,L3.low,L3.link,L3.p1,L3.p2);
const lowT=t3.low;L3.gl.to(lowT-.05,{a:.85,s:1.15},.25,'out').to(lowT+.5,{a:.45,s:1},.6,'io');L3.low.to(lowT-.06,{y:'-=16'},.14,'out').to(lowT+.1,{y:'+=16'},.3,'bounce');L3.p2.to(t3.pt,{s:1.04},.14,'out').to(t3.pt+.16,{s:1},.3,'io');
// ================= order of b2b, b3, b4: the film slides over the close-up, shrinks beside the newborns, grows back, then a gold edge wipes it into the living tooth =================
const tUn=at('b5','the')-.60;
const flm=S.group({});flm.add(film);
const tCov=t3.c.t0+.22,tGrow=tNei+.42,tFull=tGrow+.62,tRoll=tCul-.12;
stage(scl,{order:4});vis(scl,[tCov,tFull]);apx.set(tCov+.04,{a:0});
film.to(tGrow,{x:540,y:962,s:1,rot:0},.62,'io');
// right-hand edge of the film in screen space: 1180 = whole, 540 = half the molar
const RX=S.group({x:1230});RX.to(tRoll,{x:860},.5,'io').to(tWhat-.05,{x:492},.62,'io').to(tUn,{x:1230},.36,'io');const rollX=t=>RX.get('x',t);S.nodes=S.nodes.filter(n=>n!==RX);
stage(flm,{order:10,path:(c,t)=>{const x=rollX(t);c.rect(-200,-9,(t<tRoll?1500:x)+200,1940)}});
// ---- the same tooth alive ----
const liv=S.group({}),L4={};L4.t=art([-640,-520,1280,1040],toothScene(false),{res:1,lift:0,shadow:0,x:540,y:962});
const LP=LES.map(l=>{const b=G.bbox(l);return[540+b.x+b.w/2,962+b.y+b.h/2,b.w/2]});
L4.g1=S.glow({x:LP[0][0],y:LP[0][1],r:230,color:'#ff3a22',a:.30});L4.g2=S.glow({x:LP[1][0],y:LP[1][1],r:250,color:'#ff3a22',a:.34});L4.g3=S.glow({x:560,y:800,r:260,color:'#ff5a2a',a:.26});
for(const[t,k]of[[tWhat,1],[tWhat+.62,.6],[tXr-.1,.7],[tNec,1.15],[tNec+.5,.8]])for(const g of[L4.g1,L4.g2,L4.g3])g.to(t-.05,{a:.42+.5*k,s:1+.24*k},.14,'out').to(t+.12,{a:.36,s:1},.42,'io');
// bacteria drift out of the canals
L4.b=(()=>{const r=rng(41),b=[...Array(34)].map((_,i)=>({k:i%2,p:r(),a:r()*TAU,d:.2+r()*.75,w:r()*180,v:.10+r()*.08,s:3.6+r()*2.4}));return S.dyn((c,t)=>{for(const g of b){const p=LP[g.k],u=(g.p+t*g.v)%1,x=p[0]+(g.k?6:-2)+Math.cos(g.a)*p[2]*g.d*u,y=p[1]-34+Math.sin(g.a)*p[2]*g.d*u*.8+30*u,f=Math.min(1,u*6)*Math.min(1,(1-u)*4);c.save();c.globalAlpha=f;c.translate(x,y);c.rotate((g.w+t*50)*RAD);c.fillStyle='rgba(30,4,12,.45)';c.beginPath();c.roundRect(-g.s*1.5+1.5,-g.s*.6+3,g.s*3,g.s*1.2,g.s*.6);c.fill();c.fillStyle='#a98be0';c.beginPath();c.roundRect(-g.s*1.5,-g.s*.6,g.s*3,g.s*1.2,g.s*.6);c.fill();c.restore()}},{z:2})})();
L4.sh=S.dyn((c,t)=>{const x=rollX(t),g=c.createLinearGradient(x,0,x+190,0);g.addColorStop(0,'rgba(4,8,24,.62)');g.addColorStop(.35,'rgba(4,8,24,.26)');g.addColorStop(1,'rgba(4,8,24,0)');c.fillStyle=g;c.fillRect(x-10,420,200,1080)},{z:3});
liv.add(L4.t,L4.g1,L4.g2,L4.g3,L4.b,L4.sh);stage(liv,{order:9});vis(liv,[tRoll-.1,tUn+.42]);
// the gold edge between film and tooth
S.dyn((c,t)=>{const x=rollX(t);if(x>1160)return;c.save();const g=c.createLinearGradient(x-7,0,x+9,0);[[0,'#a8762a'],[.35,'#ffe9ac'],[1,'#b57a22']].forEach(([o,k])=>g.addColorStop(o,k));c.fillStyle='rgba(4,8,24,.4)';c.fillRect(x-16,452,10,1014);c.fillStyle=g;c.fillRect(x-7,452,15,1014);c.restore()},{order:11,t0:tRoll,t1:tUn+.42});
S.sfx(t3.c.t0-.2,'slide',.8).sfx(at('b3','2004')-.05,'whoosh',.5).sfx(t3.l,'tap',.5).sfx(lowT,'thud',.6).sfx(t3.br,'slide',.6).sfx(tGrow,'slide',.6).sfx(tRoll+.05,'slide',.8).sfx(tNec,'thud',.7);
for(const g of[flm,liv])g.cam.to(tRoll+.1,{s:1.13,y:22,x:14},2.2,'sine').to(tUn-.04,{s:1,y:0,x:0},.38,'io');
// ================= b5a: the lab. A sliced female phantom on the bench, the x-ray tube at its jaw, one gold sensor deep in the abdomen =================
const t5={f:at('b5','fetal'),d:at('b5','dose'),lab:at('b5','lab'),ph:at('b5','phantom'),sl:at('b5','sliver'),yr:at('b5','yearly'),li:at('b5','limit')},t5s=at('b5','the');
const labWall=c=>{c.fillStyle=lg(c,0,560,0,1440,[[0,'#3a62ae'],[.5,'#26478a'],[1,'#122450']]);c.fillRect(-120,520,1340,940);
 // steel panels with rivets, a shelf of lead bricks, a round lead-glass window, conduit
 const r=rng(5);for(let j=0;j<4;j++)for(let i=0;i<5;i++){const x=-110+i*268+(j%2)*-90,y=540+j*232;const k=mix('#3a62ae','#1a3368',j*.26+r()*.10);const s=G.rrect(x,y,256,220,9);cut(c,s,{color:k,to:mix(k,'ink',.32),lift:9,rough:.5,rim:1});inner(c,s,5,6,9,'rgba(214,238,250,.32)');for(const[u,v]of[[16,16],[240,16],[16,204],[240,204]]){dot(c,x+u+1.5,y+v+2.5,6,'#0c1a2c',.45);dot(c,x+u,y+v,5.4,'#9db7c6');dot(c,x+u-1.4,y+v-1.6,2,'#eaf4fa',.9)}for(let q=0;q<7;q++)ln(c,[[x+20+r()*90,y+22+r()*180],[x+130+r()*110,y+22+r()*180]],'#dff0f8',1,.07)}
 const W=[944,950];plate(c,[el(...W,196,196,90)[0]],{m:'steel',lift:18,a:.5});for(let i=0;i<14;i++){const a=i/14*TAU;screw(c,W[0]+Math.cos(a)*175,W[1]+Math.sin(a)*175,9,i*40,'steel')}hole(c,el(...W,152,152,80),{color:'#a9c8ff',to:'#2c4f96',depth:16,rough:.2,sh:.8,paint:q=>{rad(q,W[0]-30,W[1]-40,210,'#e8f1ff',.8);cut(q,G.rect(W[0]-170,W[1]+44,340,130),{color:'#1b3568',to:'#0c1a3c',lift:4,rough:.4});
  // a person at the controls behind the glass, soft and small
  cut(q,loop([[W[0]-58,W[1]+70],[W[0]-50,W[1]+10],[W[0]-18,W[1]-8],[W[0]+16,W[1]-8],[W[0]+48,W[1]+10],[W[0]+56,W[1]+70]]),{color:'#dfe9f2',to:'#8fa6bd',lift:5,rough:.5});cut(q,el(W[0],W[1]-40,27,32,30),{color:'#a9714c',to:'#7a4a2e',lift:4,rough:.3});cut(q,loop([[W[0]-30,W[1]-34],[W[0]-28,W[1]-72],[W[0]+4,W[1]-82],[W[0]+30,W[1]-66],[W[0]+30,W[1]-36],[W[0]+20,W[1]-56],[W[0]-14,W[1]-58]]),{color:'#33211c',lift:3,rough:.4})}});
 c.save();tr(c,el(...W,152,152,80));c.clip();const g=c.createLinearGradient(W[0]-160,W[1]-160,W[0]+120,W[1]+160);[[0,.5],[.28,.08],[.36,.36],[.46,.05],[1,.02]].forEach(([o,a])=>g.addColorStop(o,`rgba(255,250,232,${a})`));c.fillStyle=g;c.fillRect(W[0]-170,W[1]-170,340,340);c.restore();
 // trefoil sign
 const Q=[118,1086],sg=G.tf(G.rrect(-96,-96,192,192,18),{x:Q[0],y:Q[1],rot:0});cut(c,sg,{color:'#f6c93f',to:'#d89a1c',lift:10,rough:.5});inner(c,sg,5,6,8,'rgba(255,250,210,.8)');for(let i=0;i<3;i++)cut(c,G.arc(Q[0],Q[1],20,70,-120+i*120,-60+i*120),{color:'#1d2f5e',to:'#101c40',lift:3,rough:.3});cut(c,el(...Q,12,12,24),{color:'#1d2f5e',lift:3,rough:.2});for(const[u,v]of[[-80,-80],[80,-80],[-80,80],[80,80]])screw(c,Q[0]+u,Q[1]+v,7,u,'steel');
 plate(c,G.rrect(748,640,300,116,16),{m:'steel',lift:12,a:.5});hole(c,G.rrect(764,656,268,84,8),{color:'#5a1a1c',to:'#36100f',depth:7,rough:.2});word(c,'X-RAY ON',898,698,46,'#b0574c',{w:800,press:0});for(const x of[757,1039])for(const y of[649,747])screw(c,x,y,5,x,'steel');
 for(const[y,w]of[[1238,26],[1276,18]]){const p=G.rect(-120,y,1340,w);cut(c,p,{color:'#8ea9ba',to:'#3a5268',lift:9,rough:.2});ln(c,[[-120,y+w*.3],[1220,y+w*.3]],'#eef8ff',w*.12,.6)}
 rad(c,560,930,640,'#dff2ff',.20);rad(c,-60,1420,520,'#071223',.6);rad(c,1140,1440,560,'#071223',.55)};
// ---- phantom: outline half-width by height, cut into slabs seen from a little above ----
const PW=cr([[0,26],[14,50],[44,72],[84,81],[124,79],[158,70],[186,54],[204,45],[226,42],[244,48],[262,84],[284,136],[312,170],[346,178],[392,170],[440,166],[490,158],[540,146],[588,146],[640,162],[700,182],[790,190]],8);
const pw=y=>{for(let i=1;i<PW.length;i++)if(PW[i][0]>=y){const a=PW[i-1],b=PW[i];return lerp(a[1],b[1],(y-a[0])/((b[0]-a[0])||1))}return PW[PW.length-1][1]},pd=y=>pw(y)*.25;
const SL=[0,30,60,90,120,150,180,208,238,268,304,340,376,412,448,484,520,556,592,628,664,700,736,772],SENS=17; // slab 17 carries the sensor
const arcF=(y,sg,n=30)=>[...Array(n+1)].map((_,i)=>{const a=Math.PI*i/n;return[-Math.cos(a)*pw(y),y+sg*Math.sin(a)*pd(y)]});
const slabArt=i=>c=>{const y0=SL[i],y1=SL[i+1]||y0+34,top=[[...arcF(y0,-1),...arcF(y0,1).reverse()]],rim=[...arcF(y0,1)],bot=[...arcF(y1,1)];const L=[];for(let k=0;k<=5;k++)L.push([-pw(lerp(y0,y1,k/5)),lerp(y0,y1,k/5)]);const R=L.map(([x,y])=>[-x,y]).reverse();const side=[[...L,...bot,...R,...[...rim].reverse()]],all=[[...arcF(y0,-1).slice().reverse().map(p=>p),...L.slice(1),...bot,...R.slice(0,-1)]];
 const head=y0<205,neck=y0>=205&&y0<262,k0=mix('#f8e4cf','#e2c3a6',clamp(y0/900));cut(c,side,{color:k0,to:mix(k0,'#a87f68',.35),lift:0,rough:.2,rim:.6,paint:q=>{const w=pw((y0+y1)/2);q.fillStyle=lg(q,-w,0,w,0,[[0,'rgba(40,62,100,.26)'],[.16,'rgba(255,248,226,.50)'],[.42,'rgba(255,240,206,.12)'],[.78,'rgba(40,58,96,.30)'],[1,'rgba(16,28,60,.62)']]);q.fillRect(-w-20,y0-60,2*w+40,140);
  // face pressed across the slabs
  // slab number and drilled marks
  if(!head&&!neck){const yy=(y0+y1)/2+pd(y1)*.93;word(q,String(i+1),w*.52,yy-6,15,'#4a5f80',{w:700,a:.75,press:.5})}
  ln(q,arcF(y1-2,1),'#7a5a50',2.4,.4);ln(q,arcF(y0+4,1),'#fff6de',2.4,.65)}});
 // top face: tissue-equivalent section with plug holes
 cut(c,top,{color:'#fff3e4',to:'#e6cbb0',lift:0,rough:.15,rim:.9,paint:q=>{const w=pw(y0),d=pd(y0);ln(q,[...arcF(y0,1)],'#fffaf0',3,.8);if(y0>260){for(const s of[-1,1])cut(q,G.tf(G.blob(0,0,w*.32,d*.55,{seed:i*2+s+9,amp:.1}),{x:s*w*.40,y:y0-d*.05}),{color:y0<520?'#e9b7a8':'#dfe3ea',to:y0<520?'#c08474':'#aebccd',lift:2,rough:.3});cut(q,el(0,y0+d*.5,w*.12,d*.24,24),{color:'#fff7e6',to:'#e6d2ae',lift:2,rough:.3})}for(let j=-2;j<=2;j++)for(let k=-5;k<=5;k++){const x=k*w*.17,y=y0+j*d*.36;if((x/w)**2+((y-y0)/d)**2>.78)continue;q.save();q.translate(x,y);q.scale(1,.42);dot(q,0,2.6,5.6,'#4a5f80',.7);dot(q,0,0,5,'#fff1d6',.95);dot(q,.6,1,3.2,'#8ea3bd',.7);q.restore()}}})};
const tubeArt=c=>{ // dental x-ray head, cone to the right at 0,0
 const yo=G.svg('M-520 -250 L-330 -196 L-300 -150 L-316 -118 L-350 -134 L-372 -158 L-540 -204Z');cut(c,yo,{color:'#8fa8bb',to:'#3f566d',lift:16,rough:.5});inner(c,yo,5,8,10,'rgba(255,255,255,.6)');plate(c,el(-326,-140,34,34,40),{m:'steel',lift:8});screw(c,-326,-140,12,20,'steel');
 const b=G.svg('M-470 -116 C-476 -150 -452 -170 -420 -170 L-260 -166 C-214 -164 -190 -128 -188 -80 L-188 80 C-190 128 -214 160 -260 162 L-420 166 C-456 166 -474 146 -470 112Z');cut(c,b,{color:'#f4f6f3',to:'#b4c2cc',lift:26,rough:.5});inner(c,b,-18,-26,44,'rgba(40,66,92,.6)');inner(c,b,12,16,20,'rgba(255,255,255,.95)');ln(c,cr([[-462,-60],[-330,-52],[-190,-58]],10),'#5f7a8f',4,.5);ln(c,cr([[-462,-55],[-330,-47],[-190,-53]],10),'#ffffff',3,.8);
 const lb=G.rrect(-420,10,150,62,10);hole(c,lb,{color:'#223a55',to:'#14263c',depth:5,rough:.2});{const mo=G.tf(G.svg(D.lowerMolar),{x:-312,y:40,s:.072});mo.forEach(q=>ln(c,[...q,q[0]],'#ffc861',2.6,.95));for(let i=0;i<4;i++){c.fillStyle=i<2?'#ffc861':'rgba(255,200,97,.28)';c.fillRect(-402+i*15,52-i*7,9,12+i*7)}}for(let i=0;i<5;i++)ln(c,[[-430+i*18,104],[-420+i*18,136]],'#5f7a8f',6,.55);dot(c,-236,-104,13,'#1c3148');dot(c,-238,-106,9,'#ffb23e');dot(c,-241,-109,3,'#fff6d6');
 const cl=G.svg('M-192 -72 L-150 -66 L-150 66 L-192 72Z');cut(c,cl,{color:'#6d879c',to:'#2f465c',lift:10,rough:.3});const cn=G.svg('M-152 -52 L0 -52 L0 52 L-152 52Z');cut(c,cn,{color:'#e8eff2',to:'#93a6b4',lift:12,rough:.3});inner(c,cn,-4,-18,20,'rgba(40,66,92,.65)');inner(c,cn,3,10,8,'rgba(255,255,255,.95)');for(const x of[-124,-20])ln(c,[[x,-52],[x,52]],'#6c8699',4,.6);cut(c,G.rrect(-10,-58,16,116,6),{color:'#d5e2ea',to:'#7d92a3',lift:5,rough:.2})};
const sensArt=c=>{plate(c,el(0,4,46,17,50),{m:'gold',lift:6});hole(c,el(0,2,33,11,40),{color:'#ffdf80',to:'#b7791c',depth:4,rough:.1});c.save();c.scale(1,.34);dot(c,0,3,17,'#7a4408',.9);dot(c,-3,-4,10,'#fff3c0');c.restore()};
const deskArt=c=>{const s=loop([[640,1500],[660,1330],[760,1262],[960,1236],[1240,1230],[1260,1500]]);cut(c,s,{color:'#14263c',to:'#070f1c',lift:20,rough:.6});inner(c,s,8,14,16,'rgba(150,200,230,.4)');plate(c,el(1010,1330,60,46,50),{m:'steel',lift:9});ln(c,[[1010,1330],[1050,1300]],'#ffb23e',8);const p=cr([[1130,560],[1090,700],[1150,860],[1080,1010],[1140,1240]],14);cut(c,G.strip(p,40),{color:'#142338',to:'#070e1a',lift:16,rough:.5})};
const lab=S.group({}),L5={},PX=[566,664],PS=.985;
L5.wall=art([-120,520,1340,940],labWall,{res:.85,shadow:0,lift:0,z:-190});L5.ph=S.group({x:PX[0],y:PX[1],s:PS});L5.slabs=SL.map((y,i)=>art([-206,y-54,412,142],slabArt(i),{res:1.25,lift:5,sh:.55}));L5.sens=art([-60,-26,120,60],sensArt,{res:2,lift:3,x:0,y:SL[SENS]});
L5.gl=S.glow({x:0,y:SL[SENS],r:150,color:'#ffd35a',a:.0});for(let i=SL.length-1;i>=0;i--){L5.ph.add(L5.slabs[i]);if(i===SENS)L5.ph.add(L5.gl,L5.sens)}
L5.tube=art([-560,-280,590,470],tubeArt,{res:1.1,lift:34,sh:.7,x:366,y:816,z:26,rot:3,s:.92});L5.fore=art([600,540,660,960],deskArt,{res:.5,blur:8,shadow:0,lift:0,z:84});
L5.lab=art([700,1180,360,90],c=>{const x=776;cut(c,G.strip([[x-90,1224],[x+20,1224]],5),{color:'#ffe29a',to:'#a8701c',lift:3,rough:0});card(c,x,1188,268,72,16,'gold');word(c,'Dose sensor',x+134,1225,40,'#1d2f5e',{w:800})},{res:1.5,lift:14,z:16});L5.lab.from(t5.d+.3,{x:'+=40',a:0},.3,'back').to(t5.ph+.02,{a:0},.15,'lin');
L5.lb2=art([400,1236,340,96],c=>{card(c,416,1246,300,72,16,'gold');word(c,'Lab phantom',566,1283,42,'#1d2f5e',{w:800})},{res:1.5,lift:14,z:18});L5.lb2.from(t5.ph-.04,{y:'+=120',a:0},.34,'back');
const jaw=[PX[0]-52*PS,PX[1]+168*PS];
// beam: a pale cone from the tube through the jaw, level with the teeth, and out behind the head. Nothing points at the abdomen
L5.beam=S.dyn((c,t)=>{const k=Math.max(0,...[[t5.d-.02,1]].map(([a,h])=>t<a?0:h*Math.exp(-(t-a)*3.2)*Math.min(1,(t-a)/.05)));if(k<.01)return;c.save();c.globalCompositeOperation='screen';const g=c.createLinearGradient(370,0,700,0);g.addColorStop(0,`rgba(226,246,255,${.9*k})`);g.addColorStop(.5,`rgba(206,236,255,${.62*k})`);g.addColorStop(.72,`rgba(200,232,255,${.34*k})`);g.addColorStop(1,'rgba(180,220,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(374,770);c.lineTo(700,766);c.lineTo(700,900);c.lineTo(374,866);c.closePath();c.fill();c.restore()},{z:14});
// the little that scatters down the body, drawn as one hair-thin broken line to the sensor
L5.scat=S.dyn((c,t)=>{const lift=L5.slabs[SENS-1].get('y',t)*PS,a=[jaw[0]+30,jaw[1]+lift*1.2],b=[PX[0],PX[1]+SL[SENS]*PS],p=cr([a,[PX[0]+18,900+lift*.8],[PX[0]-34,1060+lift*.6],[PX[0]+10,1160+lift*.3],b],14),u=clamp((t-t5.d-.06)/.42);if(u<=0)return;const n=Math.max(2,Math.round(p.length*u));c.save();c.globalAlpha=.9;c.lineCap='round';c.strokeStyle='rgba(60,24,4,.35)';c.lineWidth=5;c.beginPath();p.slice(0,n).forEach(([x,y],i)=>i?c.lineTo(x+1,y+3):c.moveTo(x+1,y+3));c.stroke();c.setLineDash([3,11]);c.lineDashOffset=-t*60;c.strokeStyle='#fff2b8';c.lineWidth=3.4;c.beginPath();p.slice(0,n).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore()},{z:12});
L5.on=art([740,632,316,132],c=>{const g=G.rrect(764,656,268,84,8);cut(c,g,{color:'#ff8a4a',to:'#d8372a',lift:0,rough:.2});rad(c,898,690,150,'#ffe9a8',.8);word(c,'X-RAY ON',898,698,46,'#fffbe6',{w:800,press:0})},{res:1.4,shadow:0,lift:0,z:-189,a:0});L5.onG=S.glow({x:898,y:698,r:260,color:'#ff6a3a',a:0,z:-180});for(const[a,h]of[[t5.d-.04,.5]]){L5.on.to(a,{a:1},.05,'out').to(a+h,{a:0},.25,'io');L5.onG.to(a,{a:.6},.05,'out').to(a+h,{a:0},.25,'io')}
lab.add(L5.wall,L5.on,L5.onG,L5.ph,L5.beam,L5.tube,L5.scat,L5.lab,L5.lb2);
// on "phantom" the slabs lift apart from the abdomen up, one after another, and the gold sensor shows
for(let i=0;i<SENS;i++){const k=SENS-i;L5.slabs[i].to(t5.lab-.10+(SENS-1-i)*.014,{y:-(46+k*1.6)},.5,'back')}
L5.gl.to(t5.d+.42,{a:.9,s:1.2},.14,'out').to(t5.lab+.1,{a:.85,s:1.3},.3,'out');
L5.tube.to(t5.f-.3,{x:'+=16'},.4,'io').to(t5.d-.04,{x:'-=12'},.07,'out').to(t5.d+.05,{x:'+=12'},.35,'io');
// ================= b5b: the yearly limit as one plain bar from zero. 480 px = 1 mSv, so 1% is 4.8 px, and the dose is below that =================
const LB=1262,LH=480,LX=622,LW2=112,lim=S.group({}),L6={};
L6.card=art([540,600,620,860],c=>{card(c,560,628,560,820,26);rad(c,820,900,300,'#8fb4f6',.16);cut(c,G.rect(LX-26,LB,LW2+52,7),{color:'#f3cf78',to:'#a06f22',lift:3,rough:.1});hole(c,G.rrect(LX,LB-LH,LW2,LH,4),{color:'#16305f',to:'#0a1a3c',depth:7,rough:.1})},{res:1.1,lift:34,sh:.8});
L6.bar=art([LX-4,LB-LH-6,LW2+8,LH+10],c=>{const s=G.rect(LX+3,LB-LH+3,LW2-6,LH-3);cut(c,s,{color:'#dce8f7',to:'#93add0',lift:2,rough:.1});for(let i=1;i<10;i++)ln(c,[[LX+3,LB-i*LH/10],[LX+LW2-3,LB-i*LH/10]],'#4d6c9b',2,.55)},{res:1.4,lift:0,shadow:0});L6.bar.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];L6.bar.o.dir='up';L6.bar.to(t5.yr-.1,{wipe:1},.55,'io');
L6.sl=S.dyn((c,t)=>{const a=prog(t,t5.sl-.08,.25,'out');if(a<=0)return;c.save();c.globalAlpha=a;c.fillStyle='#ffc93a';c.fillRect(LX,LB-LH*.01,LW2,LH*.01);c.strokeStyle='#ffd35a';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(LX+LW2+8,LB-3);c.lineTo(lerp(LX+LW2+8,LX+LW2+54,a),LB-3-46*a);c.stroke();c.globalCompositeOperation='screen';const g=c.createRadialGradient(LX+LW2/2,LB,0,LX+LW2/2,LB,120);g.addColorStop(0,'rgba(255,214,110,.55)');g.addColorStop(1,'rgba(255,214,110,0)');c.fillStyle=g;c.save();c.translate(0,LB);c.scale(1,.35);c.translate(0,-LB);c.fillRect(LX-90,LB-130,LW2+180,260);c.restore();c.restore()});
L6.n=art([730,1040,320,220],c=>{word(c,'<1%',898,1108,142,'#ffd35a',{w:800,press:0,ls:-4});word(c,'fetal dose',898,1196,44,'#fff3da',{w:700,press:0})},{res:1.4,lift:8,sh:.7});L6.n.from(t5.sl-.04,{s:.3,a:0},.36,'back');
L6.m=art([730,740,320,200],c=>{word(c,'1 mSv',898,796,92,'#fff3da',{w:800,press:0,ls:-2});word(c,'yearly',898,864,44,'#cfe0fb',{w:700,press:0});word(c,'public limit',898,912,44,'#cfe0fb',{w:700,press:0})},{res:1.4,lift:8,sh:.7});L6.m.from(t5.yr-.06,{x:'+=60',a:0},.36,'soft');
lim.add(L6.card,L6.bar,L6.sl,L6.n,L6.m);
// arches of one row, floor at y=0, 8 bays 130 wide
const BAY=130,BX=i=>85+i*BAY;
const arcadeArt=(sd,top)=>c=>{const w=G.rect(-120,-420,1340,430);cut(c,w,{color:ARC.a,to:ARC.b,lift:0,rough:0,rim:0,paint:q=>{const r=rng(sd);for(let j=0;j<11;j++)for(let i=0;i<13;i++){const x=-120+i*112+(j%2)*56,y=-420+j*40;q.fillStyle=`rgba(${r()>.5?'220,234,255':'8,18,50'},${.05+r()*.08})`;q.fillRect(x+2,y+2,108,36);ln(q,[[x,y],[x+112,y]],'#10224e',1.4,.4)}}});
 for(let i=-1;i<9;i++){const x=BX(i),s=G.svg(`M${x-50} 10 L${x-50} -286 C${x-50} -364 ${x+50} -364 ${x+50} -286 L${x+50} 10Z`);cut(c,G.offset(s,8),{color:'#f3cf78',to:'#a06f22',lift:5,rough:.4});hole(c,s,{color:mix('#2d5199','#23447f',(i%2)*.6),to:'#0f1f48',depth:18,rough:.3,sh:.8,paint:q=>{ // garden beyond the arch
   q.fillStyle=lg(q,0,-360,0,0,[[0,'#4d79c4'],[.4,'#2f569f'],[.75,'#20407e'],[1,'#132a58']]);q.fillRect(x-60,-370,120,390);rad(q,x-20,-250,90,'#a9c8ff',.25)}});
  // capital and base of the column between bays
  const X=x+BAY/2;cut(c,G.rrect(X-15,-286,30,14,4),{color:'#f3cf78',to:'#a06f22',lift:3,rough:.3});cut(c,G.rrect(X-11,-272,22,262,3),{color:'#5c86d2',to:'#27478a',lift:4,rough:.3});ln(c,[[X-4,-268],[X-4,-16]],'#cfe0ff',2.4,.7);ln(c,[[X+5,-268],[X+5,-16]],'#0f2048',2.4,.45);cut(c,G.rrect(X-16,-14,32,16,3),{color:'#f3cf78',to:'#a06f22',lift:3,rough:.3})}
 rad(c,300,-300,460,'#a9c8ff',.2);rad(c,1160,-60,420,'#040a1c',.35)};
const FL1=950,BH=118,FL2=1408;
const beamFr=c=>{const s=G.rect(-120,FL1,1340,BH);cut(c,s,{color:'#2d5199',to:'#142b60',lift:16,rough:.5});inner(c,s,0,-14,22,'rgba(4,10,30,.5)');inner(c,s,0,8,8,'rgba(200,220,255,.5)');for(const y of[FL1+11,FL1+BH-12]){ln(c,[[-120,y],[1220,y]],'#f0c96c',3,.95);ln(c,[[-120,y+2.6],[1220,y+2.6]],'#0a1838',1.6,.5)}for(let i=0;i<34;i++){const x=-110+i*40;for(const y of[FL1+BH-5])cut(c,G.rrect(x,y-4,24,9,3),{color:'#f0c96c',to:'#a06f22',lift:2,rough:.2})}
 const P=G.rrect(360,FL1+6,360,BH-16,12);plate(c,G.offset(P,6),{m:'gold',lift:6});hole(c,P,{color:'#16305f',to:'#0a1a3c',depth:9,rough:.2,sh:.8})};
// carved gold number: hollow with gold leaf inside
const carve=(c,t,x,y,z,w=800)=>{c.save();c.font=font(z,w);c.textAlign='center';c.textBaseline='alphabetic';c.letterSpacing='-2px';const Y=y+z*.36;c.fillStyle='rgba(2,8,28,.9)';c.fillText(t,x+2.4,Y+3);c.fillStyle='#7a3f1c';c.fillText(t,x-1.6,Y-2.2);const g=c.createLinearGradient(0,y-z*.4,0,y+z*.4);g.addColorStop(0,'#c98718');g.addColorStop(.45,'#ffd45e');g.addColorStop(1,'#f3b52e');c.fillStyle=g;c.fillText(t,x,Y);c.restore()};
const numArt=c=>carve(c,'1 in 8',540,FL1+BH/2+1,120);
const lab1=c=>{word(c,'dental',176,FL1+38,42,'#fff3da',{w:800,press:0});word(c,'treatment',176,FL1+80,42,'#fff3da',{w:800,press:0});cut(c,G.svg(`M306 ${FL1+76} L328 ${FL1+38} L350 ${FL1+76}Z`),{color:'#ffd766',to:'#a8701c',lift:4,rough:.3})};
const lab2=c=>{word(c,'none',908,FL1+38,42,'#fff3da',{w:800,press:0});word(c,'needed',908,FL1+80,42,'#fff3da',{w:800,press:0});cut(c,G.svg(`M740 ${FL1+42} L762 ${FL1+80} L784 ${FL1+42}Z`),{color:'#ffd766',to:'#a8701c',lift:4,rough:.3})};
const hedge=c=>{const r=rng(19);for(let i=0;i<30;i++){const x=-80+i*42,l=70+r()*70;for(let k=0;k<3;k++)leaf(c,x+r()*20,1500,l+60*k*.5,-24+k*24+(r()-.5)*20,{color:'#0e1c40',to:'#060d22',lift:3,vein:false})}};
const W1=[[0,0,0,0,0],[2,1,3,1,2],[1,3,1,2,1],[3,2,3,3,2],[1,5,2,4,0],[0,4,0,5,3],[2,2,4,6,1],[3,0,1,7,3]],W2=[[2,2,2,4,1],[0,1,1,6,0],[3,0,0,1,2],[1,1,4,2,3],[0,3,1,3,2],[2,0,3,0,0],[1,5,0,5,1],[3,2,2,7,0]],EARLY=3;
const nicheArt=c=>{const s=G.svg('M-50 4 L-50 -286 C-50 -364 50 -364 50 -286 L50 4Z');cut(c,s,{color:'#ffe08a',to:'#d08f22',lift:0,rough:.3,paint:q=>{foil(q,-60,-370,120,380,{a:.6,angle:-30});for(let i=0;i<26;i++){const a=i/26*TAU;ln(q,[[Math.cos(a)*46,-250+Math.sin(a)*46],[Math.cos(a)*260,-250+Math.sin(a)*260]],i%2?'#fff6d0':'#b5751a',i%2?5:3,.34)}rad(q,0,-250,120,'#fffbe0',.8)}});inner(c,s,10,16,18,'rgba(90,40,10,.6)')};
const mkW=(w,i,row,x)=>{const o={skin:w[0],hair:w[1],style:w[2],dress:w[3],pat:w[4],seed:i*7+row,bib:row===0},bx=[-96,-346,168,356],g=S.group({x:BX(i)+x,y:row?FL2:FL1+2,z:row?14:10,s:.97});g.w=art(bx,womanArt(o),{res:1.5,lift:14,sh:.6});g.add(g.w);if(i===EARLY){g.n=art([-56,-370,112,380],nicheArt,{res:1.2,shadow:0,lift:0,a:0,x:BX(i),y:row?FL2+8:FL1,z:-66});g.b=art(bx,womanArt({...o,born:true}),{res:1.6,lift:18,sh:.6,a:0});g.add(g.b)}return g};
const frz=S.group({}),L7={};
L7.top=art([-120,-420,1340,432],arcadeArt(3),{res:.95,shadow:0,lift:0,z:-70,y:FL1});L7.bot=art([-120,-420,1340,432],arcadeArt(8),{res:.95,shadow:0,lift:0,z:-70,y:FL2+8});
L7.r1=W1.map((w,i)=>mkW(w,i,0,4));L7.r2=W2.map((w,i)=>mkW(w,i,1,4));
L7.beam=art([-120,FL1-10,1340,BH+24],beamFr,{res:1,lift:26,sh:.7,z:6});L7.num=art([340,FL1,400,BH],numArt,{res:1.5,shadow:0,lift:0,z:6});L7.l1=art([60,FL1,310,BH],lab1,{res:1.5,shadow:0,lift:0,z:6});L7.l2=art([720,FL1,300,BH],lab2,{res:1.5,shadow:0,lift:0,z:6});
L7.g1=S.glow({x:BX(EARLY)+4,y:FL1-180,r:240,color:'#ffd35a',a:0,z:8});L7.g2=S.glow({x:BX(EARLY)+4,y:FL2-190,r:240,color:'#ffd35a',a:0,z:12});L7.fore=art([-120,1290,1340,230],hedge,{res:.5,blur:7,shadow:0,lift:0,z:70});
frz.add(L7.top,L7.bot,L7.r1[EARLY].n,L7.r2[EARLY].n,L7.g1,...L7.r1,L7.beam,L7.num,L7.l1,L7.l2,L7.g2,...L7.r2);
const t6={in:at('b6','in'),an:at('b6','analysis'),ab:at('b6','about'),one:at('b6','1'),w:at('b6','women'),dl:at('b6','delivered'),ea:at('b6','early'),tr:at('b6','treatment'),dn:at('b6','dental'),ne:at('b6','needed'),no:at('b6','none')};
// pop up from the floor, one after another
for(const[row,L]of[[0,L7.r1],[1,L7.r2]])L.forEach((g,i)=>{const t0=t6.in+.10+i*.075+row*.16;g.k.sy=[{t:-1e9,d:0,a:.02,b:.02,e:u=>u}];g.to(t0,{sy:1},.46,'back');
 const nod=(t,h=16)=>g.to(t,{y:'-='+h},.12,'out').to(t+.12,{y:'+='+h},.3,'bounce');
 if(row===0)nod(t6.dn+i*.045,15);else nod(t6.ne+.02+i*.045,15);
 if(i!==EARLY)g.w.to(t6.one,{shade:.30},.4,'io').to(t6.dn-.1+(row?0:0),{shade:.08},.4,'io');
 if(i===EARLY){g.n.to(t6.one-.04,{a:1},.22,'out');g.to(t6.one,row?{s:1.0,y:'+=12',z:18}:{s:1.05,z:26},.34,'back');g.w.to(t6.dl-.02+row*.08,{a:0},.12,'lin');g.b.to(t6.dl-.06+row*.08,{a:1},.10,'lin').to(t6.dl-.06+row*.08,{s:1.09},.12,'out').to(t6.dl+.08+row*.08,{s:1},.3,'back')}});
for(const g of[L7.g1,L7.g2])g.to(t6.one,{a:.55},.3,'out').to(t6.dl-.04,{a:1,s:1.25},.16,'out').to(t6.dl+.2,{a:.62,s:1.05},.5,'io');
L7.yr=art([340,FL1,400,BH],c=>carve(c,'2008',540,FL1+BH/2+1,112),{res:1.5,shadow:0,lift:0,z:6});L7.beam&&frz.add(L7.yr);frz.kids.splice(frz.kids.indexOf(L7.g2),0,frz.kids.pop());L7.yr.from(at('b6','2008')-.1,{a:0,y:'+=20'},.25,'out').to(t6.one-.12,{a:0},.12,'lin');L7.num.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];L7.num.o.dir='right';L7.num.to(t6.one-.06,{wipe:1},.5,'io');for(const[n,t]of[[L7.l1,t6.dn-.05],[L7.l2,t6.ne-.05]]){n.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];n.o.dir='right';n.to(t,{wipe:1},.36,'io')}
// ================= b7: anesthetic at the molar, and the two rates as plain bars from one zero. 80 px = 1 percentage point =================
// chrome aspirating syringe: needle tip at 0,0, body up to the right after rotation
const syrArt=c=>{plate(c,G.svg('M-2.4 0 L-3 -190 L3 -190 L2.4 -4Z'),{m:'steel',lift:4});cut(c,G.svg('M-13 -186 L-9 -232 L9 -232 L13 -186Z'),{color:'#3f8fd0',to:'#1f4f86',lift:6,rough:.2});plate(c,G.rrect(-17,-258,34,30,5),{m:'steel',lift:7});
 const br=G.rrect(-37,-566,74,312,12);cut(c,br,{color:'#f2f7fb',to:'#8296ae',lift:14,rough:.2,rim:1.3});inner(c,br,-8,-6,14,'rgba(30,50,84,.65)');inner(c,br,6,5,8,'rgba(255,255,255,.95)');hole(c,G.rrect(-21,-546,42,268,10),{color:'#6d86a2',to:'#33475f',depth:8,rough:.1});cut(c,G.rrect(-17,-540,34,256,6),{color:'#ffd975',to:'#dd9c2c',lift:3,rough:.1});ln(c,[[-9,-530],[-9,-292]],'#fffbe2',5,.8);
 for(let i=0;i<5;i++)ln(c,[[4,-500+i*44],[17,-500+i*44]],'#5a3a08',2,.7);plate(c,G.rrect(-86,-596,172,34,16),{m:'steel',lift:12});plate(c,G.rrect(-8,-742,16,150,4),{m:'steel',lift:6});const rg=[el(0,-790,46,50,50)[0],el(0,-790,27,31,40)[0]];plate(c,rg,{m:'steel',lift:12})};
const crp=S.group({}),L8={};const t7={c:at('b7','cohort'),no:at('b7','no'),sg:at('b7','significant'),mj:at('b7','major'),df:at('b7','defects'),an:at('b7','anesthetic'),of:at('b7','often'),rt:at('b7','root'),cn:at('b7','canals')};
const JX=286,JY=1000,JS=.84;
L8.jaw=twin(L4.t,{lift:0,shadow:0,x:JX,y:JY,s:JS,z:-6});
L8.gp=art([-214,-520,428,1040],toothScene(false,'gp'),{res:1,lift:0,shadow:0,x:JX,y:JY,s:JS,z:-6});L8.gp.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];L8.gp.o.dir='up';L8.gg=S.glow({x:JX,y:1060,r:260,color:'#ff9a3c',a:0,z:-5});
const ZB=1246,PP=80,BXS=[728,926],BWD=130;
L8.card=art([570,600,600,860],c=>{card(c,590,630,560,830,26);word(c,'Major birth defects',824,684,42,'#fff3da',{w:800,press:0});word(c,'anesthetic',BXS[0],1286,36,'#ffe29a',{w:700,press:0});word(c,'none',BXS[1],1286,36,'#cfe0fb',{w:700,press:0});cut(c,G.rect(614,ZB,414,6),{color:'#f3cf78',to:'#a06f22',lift:3,rough:.1})},{res:1.2,lift:34,sh:.8,z:20});
const bar7=(i,v,a,b,k)=>{const n=art([BXS[i]-BWD/2-4,ZB-v*PP-4,BWD+8,v*PP+4],c=>{const s=G.rect(BXS[i]-BWD/2,ZB-v*PP,BWD,v*PP);cut(c,s,{color:a,to:b,lift:0,rough:.1});inner(c,s,5,7,8,'rgba(255,255,255,.7)');for(let q=1;q<v;q++)ln(c,[[BXS[i]-BWD/2,ZB-q*PP],[BXS[i]+BWD/2,ZB-q*PP]],k,1.6,.35)},{res:1.2,lift:12,z:21});n.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];n.o.dir='up';n.to(t7.c-.1,{wipe:1},.95,'soft');return n};
L8.b1=bar7(0,4.8,'#ffd766','#d99a26','#6b430d');L8.b2=bar7(1,3.3,'#dce8f7','#8fa9cc','#2c4672');
const val7=(i,v,k)=>{const y=ZB-v*PP-42;const n=art([BXS[i]-110,y-56,220,112],c=>word(c,v+'%',BXS[i],y,84,k,{w:800,press:0,ls:-3}),{res:1.5,lift:7,sh:.7,z:23});n.from(t7.no-.06,{y:'+=40',a:0},.34,'back');return n};
L8.n1=val7(0,4.8,'#ffd766');L8.n2=val7(1,3.3,'#e6effb');
L8.p=art([640,706,370,70],c=>{word(c,'P = .30, not significant',824,740,34,'#cfe0fb',{w:700,press:0})},{res:1.5,lift:5,sh:.5,z:23});L8.p.from(t7.sg-.08,{y:'-=24',a:0},.34,'back');
L8.syr=art([-100,-850,200,860],syrArt,{res:1.1,lift:28,sh:.6,x:JX+158,y:918,rot:9,s:.60,z:12});L8.syr.from(t7.c-.5,{y:'-=190',x:'+=34'},.7,'soft').to(t7.an-.3,{y:'-=26',x:'+=5'},.25,'out').to(t7.an-.02,{y:'+=34',x:'-=6'},.22,'out').to(t7.rt-.25,{y:'-=420',x:'+=70'},.5,'in');
L8.num=S.glow({x:JX+150,y:930,r:120,color:'#9fd0ff',a:0,z:10});L8.num.to(t7.an,{a:.95,s:1.5},.5,'out').to(t7.of+.2,{a:0},.6,'io');
L8.tag=art([-150,-70,300,140],c=>{card(c,-140,-58,280,116,18,'cream');word(c,'43%',0,-18,64,'#1d2f5e',{w:800});word(c,'endodontic',0,32,36,'#1d2f5e',{w:700})},{res:1.5,lift:16,x:146,y:686,s:.92,z:14});L8.tag.from(t7.of-.06,{y:'-=240'},.42,'back');
L8.bg=art([-160,440,1420,1040],c=>{c.fillStyle=lg(c,0,440,0,1480,[[0,'#2c4f96'],[.55,'#1f3c7c'],[1,'#16295a']]);c.fillRect(-160,440,1420,1040)},{res:.5,lift:0,shadow:0,z:-40});crp.add(L8.bg,L8.jaw,L8.gg,L8.gp,L8.num,L8.syr,L8.tag,L8.card,L8.b1,L8.b2,L8.n1,L8.n2,L8.p);
L8.gp.to(t7.rt-.05,{wipe:1},.7,'io');L8.gg.to(t7.rt,{a:.45},.3,'out').to(t7.cn+.25,{a:.2},.5,'io');
// ================= b8: the 112 first-trimester exposures, every one drawn; then a randomized trial with nobody in it =================
const t8={f:at('b8','first-trimester'),d:at('b8','data'),th:at('b8','thin'),n:at('b8','no'),tr:at('b8','trial'),rz:at('b8','randomized'),pr:at('b8','pregnancy')};
const cab=S.group({}),L9={},NC=16,NR=7,GX=62.4,GY=76;
L9.wall=art([-160,500,1420,980],nightWall({w:1052,x:14,h:796}),{res:.7,shadow:0,lift:0,z:-60});
const oneArt=i=>art([-104,-346,176,356],womanArt({skin:i%4,hair:(i*5)%6,style:[0,3,1,2,4,0,2,1][i],dress:[4,0,3,2,7,1,5,6][i],pat:i%4,seed:i,bib:true,k:.1}),{res:.62,lift:22,sh:.5});
const eight=[...Array(8)].map((_,i)=>oneArt(i));S.nodes=S.nodes.filter(n=>!eight.includes(n));
L9.rows=[...Array(NR)].map((_,r)=>{const n=art([-20,-80,1100,92],c=>{for(let k=0;k<NC;k++){const m=eight[(k*3+r*5+(k>>2))%8].bake(),x=540+(k-(NC-1)/2)*GX,s=.232;c.save();c.translate(x+4,0);c.scale(s,s);c.globalAlpha=.55;c.drawImage(m.sh[1].c,m.x-m.sh[1].p+10,m.y-m.sh[1].p+20,m.sh[1].w,m.sh[1].h);c.globalAlpha=1;c.drawImage(m.face,m.x,m.y,m.w,m.h);c.restore()}},{res:1.5,lift:0,shadow:0,y:862+r*GY,z:4});n.o.dir='right';n.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];n.to(t8.f-.28+r*.085,{wipe:1},.5,'io');return n});
L9.n=art([40,620,1000,170],c=>{word(c,'112',56,706,156,'#ffd35a',{w:800,al:'left',press:0,ls:-5});word(c,'first-trimester exposures',336,676,50,'#fff3da',{w:800,al:'left',press:0});word(c,'in the main cohort',336,734,42,'#cfe0fb',{w:700,al:'left',press:0})},{res:1.4,lift:10,sh:.7,z:8});L9.n.from(t8.f-.16,{y:'-=60',a:0},.4,'back').to(t8.th-.04,{s:1.02},.14,'out').to(t8.th+.12,{s:1},.3,'io');
cab.add(L9.wall,...L9.rows,L9.n);
// an unfilled place in a trial: a pregnant woman in dashed outline
const ghost=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);const dress=loop([[4,-262],[-16,-256],[-31,-226],[-34,-206],[-50,-184],[-66,-152],[-60,-120],[-50,-92],[-54,-52],[-20,-46],[20,-48],[54,-54],[48,-104],[38,-146],[25,-186],[27,-228],[20,-256]]),head=loop([[4,-332],[-16,-326],[-26,-306],[-28,-293],[-37,-284],[-28,-279],[-26,-268],[-8,-262],[14,-270],[28,-290],[26,-318]],8),bun=el(38,-318,14,14,24),feet=[[[-24,-46],[-22,-14],[-40,-2],[-10,-2],[-8,-46]],[[8,-46],[10,-14],[-6,-2],[24,-2],[24,-46]]];c.lineCap=c.lineJoin='round';for(const q of[dress,head,bun,...feet.map(f=>[f])]){tr(c,q);c.fillStyle='rgba(190,214,255,.10)';c.fill();c.setLineDash([12,9]);c.strokeStyle='#dbe8ff';c.lineWidth=4.6;tr(c,q);c.stroke()}c.setLineDash([]);
 const arm=cr([[10,-226],[18,-188],[-8,-164],[-34,-168]],8);ln(c,arm,'#dbe8ff',4.6,.75);c.restore()};
const emp=S.group({}),LE={};LE.wall=twin(L9.wall,{shadow:0,lift:0,z:-60});
const armArt=lab=>c=>{card(c,-240,0,480,452,24);card(c,-190,22,380,78,16,lab==='Root canal'?'gold':'steel');word(c,lab,0,61,48,'#1d2f5e',{w:800})};
LE.arm=[['Root canal',282],['No treatment',798]].map(([l,x],i)=>{const g=S.group({x,y:640,z:4});g.add(art([-250,-10,500,476],armArt(l),{res:1.2,lift:22,sh:.7}));for(let k=0;k<3;k++){const n=art([-76,-352,150,360],c=>ghost(c,0,0,1),{res:1.3,lift:0,shadow:0,x:4+(k-1)*142,y:440,s:.95});n.from(t8.rz-.12+k*.07+i*.14,{a:0,y:'+=26'},.3,'soft');g.add(n)}g.from(t8.n+.02+i*.1,{y:'+=60'},.4,'soft');return g});
LE.n=art([180,1100,760,230],c=>{word(c,'0',246,1206,220,'#ffd35a',{w:800,press:0});word(c,'randomized trials',340,1182,70,'#fff3da',{w:800,al:'left',press:0});word(c,'found',342,1252,50,'#cfe0fb',{w:700,al:'left',press:0})},{res:1.4,lift:12,sh:.7,z:12});LE.n.from(t8.rz-.05,{s:.4,a:0},.4,'back');
emp.add(LE.wall,...LE.arm,LE.n);
// ================= b9 and b10: the same woman as her weeks go by, and what may be prescribed. Then the whole plan beside her =================
const t9={i:at('b9','ibuprofen'),d:at('b9','different'),l:at('b9','limit'),ns:at('b9','nsaids'),t:at('b9','20'),a:at('b9','avoid'),af:at('b9','after'),th:at('b9','30')},tA={tr:at('b10','treat'),to:at('b10','tooth'),x:at('b10','x-rays'),ne:at('b10','need'),ch:at('b10','check'),w:at('b10','week'),bf:at('b10','before'),p:at('b10','prescribing')};
const whl=S.group({}),LW={};LW.wall=art([-160,500,1420,980],nightWall({w:380,x:14,h:800}),{res:.8,shadow:0,lift:0,z:-100});
const WX=226,wk=[.34,.66,1.05].map(k=>art([-108,-346,180,356],womanArt({skin:1,hair:1,style:1,dress:4,pat:0,seed:5,k}),{res:2.4,lift:24,sh:.6}));
LW.w=S.group({x:WX,y:1334,s:2.02,z:6});LW.w.add(...wk);wk[1].k.a=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];wk[2].k.a=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];
const grow=(i,t)=>{wk[i].to(t,{a:1},.22,'lin');wk[i-1].to(t+.2,{a:0},.16,'lin');LW.w.to(t,{s:2.07},.14,'out').to(t+.16,{s:2.02},.34,'io')};grow(1,t9.t-.06);grow(2,t9.th-.06);
LW.gl=S.glow({x:WX-70,y:1030,r:210,color:'#ffd35a',a:0,z:4});for(const t of[t9.t,t9.th,tA.w])LW.gl.to(t-.05,{a:.8,s:1.15},.2,'out').to(t+.35,{a:.25,s:1},.6,'io');
LW.bot=K.pillBottle(S,{x:566,y:986,s:.86,z:8,label:'IBUPROFEN',sub:'NSAID',color:'#e08a2c'});
const tabArt=c=>{const s=el(0,0,82,82,90);cut(c,s,{color:'#ffb49a',to:'#c4543f',lift:16,rough:.2});inner(c,s,-9,-12,22,'rgba(110,20,16,.5)');inner(c,s,7,9,10,'rgba(255,240,226,.9)');for(const[d,k]of[[0,'rgba(120,30,24,.55)'],[2.4,'rgba(255,236,222,.8)']])ln(c,[[-50,d],[50,d]],k,3.4)};
const tabs=[[792,752],[950,800],[812,908]].map(([x,y],i)=>{const n=art([-92,-92,184,184],tabArt,{res:1.4,lift:18,sh:.7,x,y,rot:-16+i*22,z:9});n.from(t9.i-.1+i*.12,{x:600,y:700,s:.4,rot:-160},.46,'soft');return n});
const rowArt=(pre,num,m,ink,w)=>c=>{card(c,-300,-68,600,136,24,m);word(c,pre,-232,4,40,ink,{w:700,press:0});word(c,num,-112,0,118,ink,{w:800,press:m==='red'?0:.4,ls:-3});word(c,'weeks',22,4,40,ink,{w:700,press:0});word(c,w,186,-20,70,ink,{w:800,press:0});word(c,'NSAIDs',186,36,40,ink,{w:700,press:0})};
LW.r=[['from','20','yellow','#2a1d05','Limit',1086,t9.l],['after','30','red','#fff6ec','Avoid',1240,t9.a]].map(([pre,n,m,k,w,y,t],i)=>{const g=art([-312,-80,624,164],rowArt(pre,n,m,k,w),{res:1.3,lift:20,sh:.7,x:736,y,z:14});g.from(t-.1,{x:'+=720'},.42,'back');const tn=i?t9.th:t9.t;g.to(tn-.06,{s:1.05},.13,'out').to(tn+.1,{s:1},.3,'io');const tb=i?tA.p:tA.w;g.to(tb-.04,{s:1.05},.14,'out').to(tb+.14,{s:1},.34,'io');return g});
// limit: three tablets become one; avoid: none
tabs[1].to(t9.l+.05,{x:1240,rot:120},.42,'in');tabs[2].to(t9.l+.14,{x:1240,rot:160},.42,'in');tabs[0].to(t9.l+.3,{x:850,y:826,s:1.3},.4,'back').to(t9.th-.04,{shade:.45},.2,'io').exit(B.b10.t0-.12,{y:'-=420'},.36,'in');
LW.x=art([-70,-70,140,140],c=>{const s=el(0,0,62,62,70);cut(c,s,{color:'#e5524a',to:'#8f1a26',lift:10,rough:.1});inner(c,s,4,6,7,'rgba(255,220,210,.7)');for(const d of[45,-45])cut(c,G.tf(G.rrect(-38,-8,76,16,7),{rot:d}),{color:'#ffffff',to:'#ffe1da',lift:3,rough:.1})},{res:1.5,lift:16,x:850,y:830,z:12});LW.x.from(t9.th-.1,{s:.1,a:0},.3,'back');
// b10: bottle and cross leave; the treated molar and the film take their place
const tX=B.b10.t0-.12;LW.bot.exit(tX,{y:'-=420'},.36,'in');LW.x.exit(tX,{y:'-=420'},.36,'in');
LW.tx=mkTx({x:592,y:816,s:.98,z:10},t=>null);LW.tx.from(tA.tr-.24,{y:'-=440'},.5,'soft');LW.tx.parts.pulp.k.a=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];LW.tx.parts.gp.to(tA.tr+.1,{wipe:1},.72,'io');LW.tx.parts.top.to(tA.to+.22,{a:1},.16,'out');LW.tx.to(tA.to+.3,{s:1.02},.13,'out').to(tA.to+.44,{s:.98},.3,'io');
LW.film=twin(filmDone,{x:912,y:816,s:.212,rot:2,lift:26,sh:.7,z:11});LW.film.from(tA.x-.22,{x:'+=460',rot:20},.44,'soft');LW.fl=S.glow({x:898,y:816,r:260,color:'#dff0ff',a:0,z:12});LW.fl.to(tA.x+.1,{a:.8},.06,'out').to(tA.x+.18,{a:0},.45,'io');
whl.add(LW.wall,LW.gl,LW.w,LW.bot,...tabs,LW.x,LW.tx,LW.film,LW.fl,...LW.r);
for(const n of[AX.fore,L5.fore,L7.fore])S.nodes=S.nodes.filter(q=>q!==n);
// ================= the cuts: how each picture turns into the next one =================
// b4 > b5: the film, flat again, shrinks into the phantom's mouth and the laboratory stands round it
const tS5=t5.sl,tCd=t5.ph+.10;
stage(lab,{order:8});vis(lab,[tUn+.30,B.b6.t0+.2]);film.to(tUn+.37,{x:jaw[0]+8,y:jaw[1]-4,s:.022,rot:-3},.40,'io').to(tUn+.70,{a:0},.07,'lin');flm.set(tS5+.1,{a:0});lab.cam.set(-1e8,{s:1.16}).to(tUn+.37,{s:1},.6,'out').to(tCd,{x:266},.62,'io');
// inside b5: the phantom moves over and the limit card slides in beside it
stage(lim,{order:12,t0:tCd,t1:B.b6.t0+.2});lim.cam.set(-1e8,{x:-640}).to(tCd,{x:0},.62,'io');
// b5 > b6: a sheet of gold leaf sweeps across like a turning page
const tPg=B.b6.t0-.36,pgX=t=>lerp(1240,-420,prog(t,tPg,.50,'io'));
stage(frz,{order:14,path:(c,t)=>{const x=pgX(t)+150;c.rect(t>tPg+.5?-9:x,-9,1300,1940)}});vis(frz,[tPg,B.b7.t0+.2]);
S.dyn((c,t)=>{const x=pgX(t);if(x<-400||x>1235)return;c.save();c.setTransform(1,0,0,1,0,0);const w=300,s=c.createLinearGradient(x+w,0,x+w+120,0);s.addColorStop(0,'rgba(4,8,24,.55)');s.addColorStop(1,'rgba(4,8,24,0)');c.fillStyle=s;c.fillRect(x+w,480,120,960);const s2=c.createLinearGradient(x-90,0,x,0);s2.addColorStop(0,'rgba(4,8,24,0)');s2.addColorStop(1,'rgba(4,8,24,.5)');c.fillStyle=s2;c.fillRect(x-90,480,90,960);
 const g=c.createLinearGradient(x,0,x+w,0);[[0,'#7c4c10'],[.06,'#d59b35'],[.18,'#ffe7a0'],[.30,'#f3c254'],[.52,'#c98d28'],[.70,'#f7d37a'],[.84,'#fff1bd'],[1,'#a26a1a']].forEach(([o,k])=>g.addColorStop(o,k));c.fillStyle=g;c.fillRect(x,480,w,960);c.globalAlpha=.22;for(let i=0;i<30;i++){c.strokeStyle=i%2?'#fff6cf':'#7a4a0e';c.lineWidth=1.6;c.beginPath();c.moveTo(x,500+i*32);c.bezierCurveTo(x+90,488+i*32,x+200,514+i*32,x+w,498+i*32);c.stroke()}c.restore()},{t0:tPg,t1:tPg+.55,order:14.5});
// b6 > b7: tilt down past one navy ledge
const tT7=B.b7.t0-.44,dT=.56,sy7=t=>lerp(1430,500,prog(t,tT7,dT));
L8.sill=art([-60,-34,1240,76],c=>{const s=G.rect(-60,-30,1240,54);cut(c,s,{color:'#2d5199',to:'#122859',lift:18,rough:.3});cut(c,G.rect(-60,-30,1240,8),{color:'#f3cf78',to:'#a06f22',lift:3,rough:.1})},{res:.9,lift:26,sh:.8,y:530,z:0});crp.add(L8.sill);
stage(crp,{order:15,path:(c,t)=>c.rect(-9,t>tT7+dT?-9:sy7(t),1100,1940)});vis(crp,[tT7,B.b8.t0+.2]);crp.cam.set(-1e8,{y:-930}).to(tT7,{y:0},dT,'io');frz.cam.to(tT7,{y:930},dT,'io');
slideIn(cab,B.b8.t0-.40,.52,16);vis(cab,[B.b8.t0-.42,t8.n+.3]);
slideIn(emp,t8.n-.28,.48,17);vis(emp,[t8.n-.3,B.b9.t0+.2]);
slideIn(whl,B.b9.t0-.38,.52,18);
S.sfx(tUn,'flip',.6).sfx(tUn+.42,'whoosh',.6).sfx(t5.d,'tick',.8).sfx(t5.lab-.05,'slide',.5).sfx(tCd,'slide',.6).sfx(tS5,'pop',.6).sfx(t5.yr,'slide',.5).sfx(tPg+.04,'slide',.9);
S.sfx(t6.in+.2,'pop',.5).sfx(t6.one,'tap',.8).sfx(t6.dl,'pop',.6).sfx(t6.dn,'tick',.5).sfx(t6.ne,'tick',.5).sfx(tT7,'slide',.8).sfx(t7.c-.1,'slide',.6).sfx(t7.no,'pop',.6).sfx(t7.sg,'tap',.6).sfx(t7.an,'slide',.4).sfx(t7.of,'tap',.5).sfx(t7.rt,'whoosh',.4);
S.sfx(B.b8.t0-.36,'slide',.8).sfx(t8.f,'pop',.5).sfx(t8.n-.24,'slide',.8).sfx(t8.rz,'thud',.6).sfx(B.b9.t0-.34,'slide',.8).sfx(t9.i+.1,'drop',.6).sfx(t9.l,'slide',.6).sfx(t9.t,'tick',.6).sfx(t9.a,'slide',.7).sfx(t9.th,'thud',.8);
S.sfx(tX,'whoosh',.7).sfx(tA.to+.25,'tap',.6).sfx(tA.x,'snip',.7).sfx(tA.w,'tap',.7).sfx(tA.p,'tap',.8);
};
