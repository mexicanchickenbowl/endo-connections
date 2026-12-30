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
const ACC=G.svg('M-88 -330 L92 -330 L80 -116 L-76 -116 Z'),FILEP2=resamp(cr([[2,-360],[5,-300],[30,-150],[74,-30],[100,120],[114,240],[117,290]],14),160),FILEP=resamp(cr([[2,-360],[0,-300],[-26,-150],[-66,-30],[-92,120],[-102,240],[-104,292]],14),160);
const txBase=done=>c=>{const O=[el(0,0,160,160,120)[0]];c.save();tr(c,O);c.clip();c.fillStyle=lg(c,0,-160,0,40,[[0,'#3e6ab8'],[1,'#1d3a78']]);c.fillRect(-170,-170,340,340);rad(c,0,-120,130,'#cfe2ff',.35);
 const bn=[[...cr([[-175,24],[-110,28],[-64,14],[0,26],[64,14],[110,28],[175,24]],8),[175,180],[-175,180]]];cut(c,bn,{color:'#f3dbab',to:'#c4955a',lift:5,rough:.6});const T0=tf0(D.lowerMolar);trabecle(c,bn,{seed:7,pitch:27,open:.78,keep:([x,y])=>!(Math.abs(x)<92&&y<158&&!(Math.abs(x)<22&&y>50))});
 c.save();tr(c,bn);c.clip();cut(c,G.offset(T0,8),{color:'#fff1d2',to:'#e2bf88',lift:2,rough:.3});hole(c,G.offset(T0,4),{color:'#b8505a',to:'#7c2a3c',depth:3,rough:.2});c.restore();
 cut(c,T0,{color:'#fffdf5',to:'#e2cda2',lift:7,rough:.2});inner(c,T0,-5,-7,12,'rgba(120,70,20,.4)');inner(c,T0,3,4,5,'rgba(255,255,255,.95)');const d=tf0(D.lowerMolarDentin);cut(c,d,{color:'#fbe3ae',to:'#d3a05a',lift:4,rough:.2});inner(c,d,-4,-5,10,'rgba(130,70,20,.4)');
 c.save();tr(c,T0);c.clip();// open access: a funnel over the whole chamber roof; behind the pulp the canals are already shaped: pale, clean walls with one continuous taper, irrigant standing in them
 const sh=G.offset(tf0(D.lowerMolarPulp),2.2);hole(c,tf0(ACC),{color:'#ecd7ab',to:'#c4a06a',depth:9,rough:.2,sh:.7});hole(c,sh,{color:'#fffaf0',to:'#f1dfba',depth:4,rough:.15,sh:.55,paint:q=>{for(const P of[FILEP,FILEP2]){const z=P.filter(v=>v[1]>-70&&v[1]<268).map(v=>[v[0]*TXS,TXY+v[1]*TXS]);ln(q,z,'#6fb2ee',4.6,.75);ln(q,z.map(([x,y])=>[x-.8,y]),'#e2f3ff',1.8,.95)}const y=TXY-78*TXS;ln(q,[[-30,y],[30,y]],'#6fb2ee',3.6,.7);ln(q,[[-26,y-1],[20,y-1]],'#dff1ff',1.2,.9)}});c.restore();
 // gum, then the dam stretched round the neck and held by a clamp
 const gm=[[...cr([[-175,2],[-120,4],[-84,-10],[-72,-4]],8),...cr([[-70,14],[-84,24],[-120,30],[-175,28]],8)]];for(const s of[1,-1]){const g=[gm[0].map(([x,y])=>[x*s,y])];cut(c,g,{color:'#f58f92',to:'#c04a5e',lift:4,rough:.4})}
 if(!done)for(const s of[1,-1]){const dm=[[...cr([[-178,-46],[-130,-34],[-92,-20],[-72,-15]],8),[-70,-6],...cr([[-92,-9],[-130,-18],[-178,-28]],8)].map(([x,y])=>[x*s,y])];cut(c,dm,{color:'#6fa4ee',to:'#2b57a8',lift:7,rough:.2});inner(c,dm,2,3,4,'rgba(230,242,255,.8)');const cl=[[...cr([[-108,-36],[-92,-34],[-78,-27],[-68,-20]],6),[-68,-12],...cr([[-80,-17],[-94,-23],[-110,-26]],6)].map(([x,y])=>[x*s,y])];cut(c,cl,{color:'#f4f8fc',to:'#8496ad',lift:5,rough:.1})}
 c.restore()};
const txPulp=c=>{const q=tf0(D.lowerMolarPulp);c.save();c.beginPath();c.rect(-100,TXY-112*TXS,200,300);c.clip();fillS(c,G.offset(q,3.2),'#eac98c');c.restore();cut(c,G.offset(q,-1.6),{color:'#ff5a50',to:'#b81a2e',lift:1.4,rough:.2});inner(c,G.offset(q,-1.6),-2,-3,5,'rgba(90,4,20,.5)')};
const ORF=TXY-42*TXS,txGp=c=>{const q=G.offset(tf0(D.lowerMolarPulp),1);c.save();c.beginPath();c.rect(-100,ORF,200,200);c.clip();cut(c,q,{color:'#ff9a44',to:'#dc6420',lift:1.2,rough:.1});inner(c,q,1,1.2,1.4,'rgba(255,226,180,.55)');inner(c,q,-1.2,-1.2,1.6,'rgba(120,40,6,.45)');c.restore()};
const txTop=c=>{c.save();tr(c,tf0(D.lowerMolar));c.clip();const k={color:'#f6f8fa',to:'#b7c3d0',lift:0,rough:.1,rim:0},a=tf0(G.svg('M-89 -340 L93 -340 L81 -114 L-77 -114 Z'));c.save();c.beginPath();c.rect(-100,-140,200,140+ORF);c.clip();cut(c,G.offset(tf0(D.lowerMolarPulp),2.4),k);c.restore();cut(c,a,k);inner(c,a,-3,-5,9,'rgba(60,84,116,.5)');inner(c,a,2,3,4,'rgba(255,255,255,.95)');ln(c,cr([[-36,-108],[-12,-101],[14,-103],[38,-110]],8),'#8fa0b4',1.6,.6);c.restore()};
const txRing=c=>{const s=[el(0,0,174,174,140)[0],el(0,0,157,157,140)[0]];cut(c,s,{color:'#ffdf8e',to:'#a8701c',lift:12,rough:.2,rim:1.4});const e=[el(0,0,160,160,140)[0],el(0,0,155,155,140)[0]];cut(c,e,{color:'#fff3cc',to:'#c08a30',lift:3,rough:.1})};
const mkTx=(o,fileD)=>{const g=S.group({x:o.x,y:o.y,s:o.s||1,z:o.z||24}),p={};p.base=art([-170,-170,340,340],txBase(o.done),{res:2,lift:26,sh:.7});p.pulp=art([-90,-80,180,240],txPulp,{res:2,lift:0,shadow:0});p.gp=art([-90,-80,180,240],txGp,{res:2,lift:0,shadow:0});p.top=art([-50,-124,100,130],txTop,{res:2,lift:0,shadow:0});p.ring=art([-185,-185,370,370],txRing,{res:1.6,lift:12,sh:.5});
 p.gp.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];p.gp.o.dir='up';p.pulp.o.dir='down';p.top.k.a=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];
 p.file=S.dyn((c,t)=>{let u=fileD(t),FP=FILEP;if(Array.isArray(u)){FP=u[1]?FILEP2:FILEP;u=u[0]}if(u==null||u<=0)return;const off=(1-u)*400,P=q=>[q[0]*TXS,TXY+(q[1])*TXS];c.save();c.beginPath();c.rect(-170,-250,340,420);c.clip();
  // the part of the file that is inside follows the canal; the shaft above stands straight in the access
  const p=[];for(let i=0;i<160;i++){const y=FP[i];if(y[1]<=292-off)p.push(P(y))}const h0=-322-off*.62;const pts=[P([4,h0]),...p.filter(q=>q[1]>P([0,h0])[1])];if(pts.length<3){c.restore();return}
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
 if(HFLOWER)[[-150,-18,31,'#f6e9d8',10],[-186,-66,24,'#f2c9bf',30],[-120,34,19,'#f2c9bf',52]].forEach(([x,y,r,k,a])=>blossom(c,x,y,r,{color:k,to:mix(k,'pulp',.32),heart:'#f0b63f',rot:a,lift:7}));if(HFLOWER){leaf(c,-172,-28,46,-98,{color:'#8fb0e8'});leaf(c,-128,2,36,120,{color:'#7f9fdc'})}};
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
const mom=stage(mkMother(),{order:1,t1:B.b2.t0+.4}),MP=mom.parts,cm=mom.cam,tPreg=at('b1','pregnant'),tRoot=at('b1','root'),tCan=at('b1','canal'),tHave=at('b1',"doesn't"),tWait=at('b1','wait');
const LIP=headPt(146,133),TC=[614,840];
const tDis=tHave+.22,fd1=t=>{if(t<tDis+.2){const a=.62+.38*prog(t,tRoot-.1,.5,'soft'),s=t>tCan+.2?.045*(1-Math.cos((t-tCan-.2)*7.5)):0;return[a-s-.6*prog(t,tDis,.2,'in'),0]}const s=t>tDis+.5?.045*(1-Math.cos((t-tDis-.5)*7.5)):0;return[.4+.6*prog(t,tDis+.2,.3,'soft')-s,1]};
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
const SKN=[{hi:'#f7cba4',mid:'#e8aa80',lo:'#bf7452',ink:'#6d3228'},{hi:'#efc39c',mid:'#d99a66',lo:'#a2603c',ink:'#5a2a1c'},{hi:'#d09868',mid:'#ac7046',lo:'#724026',ink:'#3c1c10'},{hi:'#a8714c',mid:'#825032',lo:'#4e2b1c',ink:'#28120c'}];
const HRC=[{a:'#8a4d33',b:'#5e3024',c:'#371a18'},{a:'#4e342c',b:'#2e1c1a',c:'#160c0e'},{a:'#b9783c',b:'#8a5226',c:'#4e2a14'},{a:'#d6a85a',b:'#a8762e',c:'#6a4418'},{a:'#5a3a4a',b:'#38222e',c:'#1c1018'},{a:'#3a3038',b:'#231c24',c:'#100c12'}];
const DRS=['#5470d2','#2f8a94','#d06a7c','#7a5ab4','#e2a644','#4f94cc','#c05a92','#e8dfc8'];
let HFLOWER=true;
// one standing woman in profile, the b1 head on a whole figure. She faces right. Units inside: feet 0,0, crown -1000; drawn at FS, so feet 0,0 and about 340 tall.
// o: skin hair dress k (belly 0 to 1.2) bib pearls flower born (holds her newborn) seed
const FS=.34,bellyB=k=>14+70*k;
const dressPts=k=>{const B=bellyB(k);return[[16,-832],[38,-806],[58,-770],[80,-722],[84,-698],[75,-668],[64,-646],[62+B*.5,-628],[62+B*.9,-598],[62+B,-562],[62+B*.93,-524],[62+B*.66,-484],[62+B*.3,-450],[60,-412],[70,-322],[84,-250],[40,-240],[-40,-240],[-94,-250],[-86,-340],[-80,-430],[-90,-505],[-72,-590],[-58,-640],[-70,-730],[-64,-790],[-34,-826]]};
const capOn=(c,k='#dfe9fb')=>{ // knit cap on the baby's head, in babyHead units
 const s=[[...cr([[-214,-96],[-190,-140],[-140,-172],[-84,-180],[-28,-160],[14,-112],[30,-50],[18,6]],10),...cr([[18,6],[-8,-22],[-36,-60],[-80,-88],[-130,-100],[-176,-98],[-214,-96]],8)]];cut(c,s,{color:k,to:mix(k,'#3d5cb4',.4),lift:6,rough:.4,paint:q=>{for(let i=0;i<13;i++){const u=i/12,x0=lerp(-206,14,u),y0=lerp(-98,0,u*u)-(1-Math.abs(u-.5)*2)*4;ln(q,cr([[x0,y0],[lerp(x0,-80,.5),lerp(y0,-176,.55)],[-80+u*30,-178]],6),mix(k,'#3d5cb4',.5),3,.4)}}});inner(c,s,-8,-10,20,'rgba(40,60,120,.45)');inner(c,s,5,7,9,'rgba(255,255,255,.9)');
 const b=G.strip(cr([[-218,-90],[-176,-88],[-130,-90],[-80,-78],[-36,-50],[-8,-12],[20,14]],10),26);cut(c,b,{color:'#ffffff',to:k,lift:5,rough:.3});for(let i=0;i<16;i++){const u=i/15,x=lerp(-214,16,u),y=[-90,-89,-88,-89,-90,-88,-84,-78,-70,-60,-50,-38,-26,-14,-2,10][i];ln(c,[[x-2,y-11],[x+2,y+11]],mix(k,'#3d5cb4',.55),2.6,.45)}
 cut(c,el(-86,-190,22,20,24),{color:'#ffffff',to:k,lift:5,rough:1.2})};
const swaddle=(c,s,k='#fff6e6')=>{cut(c,s,{color:k,to:mix(k,'#b08a5e',.5),lift:9,rough:.4});inner(c,s,-10,-14,26,'rgba(140,96,50,.5)');inner(c,s,7,9,12,'rgba(255,255,255,.95)')};
const womanArt=o=>c=>{const sk=SKN[o.skin||0],hr=HRC[o.hair||0],dr=o.born?'#f0b83c':DRS[o.dress||0],dk=mix(dr,'ink',.5),k=o.born?.08:(o.k??1),B=bellyB(k),kh=clamp(k/1.1);
 const skin=(s,l=8,d=18)=>{cut(c,s,{color:sk.hi,to:sk.lo,lift:l,rough:.3,tex:.4});inner(c,s,-d*.4,-d*.5,d,T.rgb(T.hex(sk.ink),.5));inner(c,s,d*.3,d*.4,d*.6,'rgba(255,244,222,.6)')};
 c.save();c.scale(FS,FS);
 const HX=4,HY=-932,HSC=.295,HR0=5,head=f=>{c.save();c.translate(HX,HY);c.rotate(HR0*RAD);c.scale(HSC,HSC);const a={...SW},b={...HR},fl=HFLOWER;Object.assign(SW,sk);Object.assign(HR,hr);HFLOWER=!!o.flower;try{f()}finally{Object.assign(SW,a);Object.assign(HR,b);HFLOWER=fl}c.restore()};
 // legs and shoes: the far leg a step behind and in shade
 for(const[x,far]of[[-34,1],[10,0]]){const L=limb([[x+2,-270,31],[x+8,-176,33],[x+2,-70,17],[x,-26,15]]);skin(L,6,16);if(far){c.save();tr(c,L);c.clip();c.fillStyle='rgba(30,14,40,.32)';c.fillRect(-200,-300,400,320);c.restore()}
  const sh=G.svg(`M${x-22} 0 C${x-26} -26 ${x-8} -36 ${x+12} -30 C${x+30} -24 ${x+52} -16 ${x+66} -10 C${x+76} -6 ${x+72} 0 ${x+64} 0Z`);cut(c,sh,{color:far?'#1b2a5a':'#2b417f',to:'#0c1530',lift:5,rough:.2});if(!far)ln(c,cr([[x-12,-22],[x+14,-20],[x+50,-8]],6),'#f3cf78',3,.9)}
 // neck, nape and bun behind the dress collar
 head(()=>headBack(c));
 // dress: printed cloth with folds, the belly catching the light, a hem with its shadow
 const d=loop(dressPts(k),8);
 cut(c,d,{color:mix(dr,'#ffffff',.14),to:dk,lift:14,rough:.6,paint:q=>{const r=rng(o.seed||3),bl=mix(dr,'#ffffff',.55),lf=mix(dr,'#ffffff',.3);for(let i=0;i<58;i++){const x=-100+((i*.618)%1)*300,y=-830+(i+.5)/58*590;blossom(q,x,y,13+r()*5,{color:bl,to:mix(bl,dr,.5),heart:'#f6d98a',lift:1.4,two:false,rot:r()*70,a:.92});if(i%3===0)leaf(q,x+17,y+11,18,100+r()*60,{color:lf,lift:1,vein:false})}
  const F=[[[[70,-640],[62+B*.5,-520],[62+B*.1,-420],[64,-250]],26],[[[20,-470],[26,-380],[34,-246]],22],[[[-30,-480],[-34,-380],[-30,-246]],22],[[[-70,-500],[-78,-400],[-84,-250]],18],[[[-40,-780],[-52,-700],[-44,-640]],16]];
  for(const[p,w]of F){const z=cr(p,10);for(let i=0;i<6;i++){ln(q,z.map(([x,y])=>[x+4,y+3]),T.rgb(T.hex(mix(dr,'ink',.8)),.10),w-i*w*.13);ln(q,z.map(([x,y])=>[x-w*.34,y-w*.2]),'rgba(235,240,255,.05)',w*.7-i*w*.08)}}
  q.fillStyle=lg(q,0,-300,0,-236,[[0,'rgba(6,10,40,0)'],[1,'rgba(6,10,40,.45)']]);q.fillRect(-120,-300,260,70)}});
 inner(c,d,-16,-20,46,T.rgb(T.hex(mix(dr,'ink',.78)),.62));inner(c,d,9,12,18,'rgba(255,250,236,.55)');
 c.save();tr(c,d);c.clip();rad(c,62+B*.55,-560,40+B*.9,'#ffffff',.05+.12*kh);c.restore();
 // hem band
 {const h=G.strip(cr([[86,-252],[40,-242],[-40,-242],[-96,-252]],8),13);cut(c,h,{color:mix(dr,'#ffffff',.6),to:mix(dr,'#ffffff',.15),lift:3,rough:.3})}
 // ribbon under the bust
 {const R=G.strip(cr([[-60,-644],[0,-640],[66,-650]],8),[15,13]);cut(c,R,{color:'#ffd977',to:'#c28a2c',lift:4,rough:.3});inner(c,R,2,3,4,'rgba(255,250,230,.8)')}
 // neckline, bib, bead chain
 cut(c,G.strip(cr([[-38,-828],[-8,-808],[22,-826],[44,-800]],8),11),{color:mix(dr,'#ffffff',.7),to:mix(dr,'#ffffff',.25),lift:3,rough:.3});
 if(o.bib&&!o.born){const b=loop([[22,-824],[48,-798],[74,-752],[90,-706],[84,-664],[66,-640],[38,-650],[32,-720],[22,-786]],8);c.save();tr(c,d);c.clip();cut(c,b,{color:'#e2f1f8',to:'#6f9fbd',lift:6,rough:.5,paint:q=>{for(let i=0;i<12;i++)ln(q,[[20+i*8,-830],[28+i*8,-630]],'#ffffff',2.4,.4);for(let i=0;i<7;i++)ln(q,[[20,-800+i*24],[100,-806+i*24]],'#5d8fb0',1.2,.25)}});inner(c,b,-5,-6,12,'rgba(40,90,130,.45)');inner(c,b,3,4,5,'rgba(255,255,255,.9)');c.restore()}
 if(o.pearls||o.bib){const p=resamp(cr([[-40,-834],[-12,-812],[18,-820],[34,-806]],10),9);p.forEach(([x,y])=>{cut(c,el(x,y,5.4,5.4,14),{color:'#ffffff',to:'#8c9dba',lift:2,rough:0});dot(c,x-1.6,y-2,1.7,'#ffffff')})}
 // her face, ear and hair
 head(()=>{headArt(c);c.save();c.translate(-22,24);earArt(c);c.restore();hairArt(c)});
 // her newborn against the chest: face, knit cap, swaddle with a tucked fold
 if(o.born){const bs=loop([[52,-770],[104,-764],[136,-720],[140,-640],[124,-560],[92,-520],[52,-530],[36,-600],[34,-700]],8);swaddle(c,bs);c.save();tr(c,bs);c.clip();for(const[p,w]of[[[[40,-730],[90,-690],[140,-600]],[40,22]],[[[136,-716],[90,-640],[50,-560]],[30,16]]]){const z=cr(p,10);cut(c,G.strip(z,w),{color:'#fffaf0',to:'#e2c8a2',lift:6,rough:.3});ln(c,z.map(([x,y])=>[x+4,y+8]),'#9a6f3e',4,.22)}for(let i=0;i<7;i++)blossom(c,56+((i*.618)%1)*70,-740+i*30,7,{color:'#8fb0f0',heart:'#e0b63c',lift:1.2,two:false});c.restore();
  c.save();c.translate(128,-800);c.rotate(8*RAD);c.scale(.40,.40);babyHead(c);capOn(c);c.restore()}
 // near arm: sleeve, upper arm, forearm and the hand with its fingers
 const E=o.born?[-84,-610]:[lerp(-66,-86,kh),lerp(-640,-652,kh)],phi=o.born?-6:lerp(55,8,kh),th=(phi+17.7)*RAD,HS=.37,W=[E[0]+HS*(300*Math.cos(th)+96*Math.sin(th)),E[1]+HS*(300*Math.sin(th)-96*Math.cos(th))];
 skin(limb([[-14,-786,30],[(E[0]-14)/2-6,(E[1]-786)/2,27],[E[0],E[1],24]]),10,22);
 c.save();c.translate(W[0],W[1]);c.rotate(th);c.scale(HS,HS);{const a={...SW};Object.assign(SW,sk);try{handArt(c)}finally{Object.assign(SW,a)}}c.restore();
 const sl=limb([[-14,-794,37],[lerp(-14,E[0],.25),lerp(-790,E[1],.25),35],[lerp(-14,E[0],.5),lerp(-786,E[1],.5),32]]);cut(c,sl,{color:mix(dr,'#ffffff',.2),to:dk,lift:8,rough:.4});inner(c,sl,-8,-10,20,T.rgb(T.hex(mix(dr,'ink',.75)),.6));inner(c,sl,5,7,9,'rgba(255,250,236,.5)');
 c.restore()};
// the same figure as one flat cut silhouette, for counting many: clear belly, head with bun, skirt, legs
const silh=(c,x,y,s,col,to,k=.8)=>{c.save();c.translate(x,y);c.scale(s*FS,s*FS);const o={color:col,to,lift:5,rough:.3,sh:.5};for(const lx of[-30,12])cut(c,limb([[lx,-262,26],[lx+4,-150,24],[lx,-20,14]]),{...o,lift:0});for(const lx of[-30,12])cut(c,G.svg(`M${lx-18} 0 C${lx-20} -24 ${lx+10} -28 ${lx+30} -20 L${lx+60} -8 C${lx+66} -4 ${lx+62} 0 ${lx+56} 0Z`),{...o,lift:0});
 cut(c,limb([[0,-840,26],[2,-800,30]]),{...o,lift:0});cut(c,loop(dressPts(k),8),o);cut(c,el(-56,-930,38,36,24),{...o,lift:0});cut(c,loop([[6,-1000],[48,-984],[66,-940],[70,-910],[86,-884],[70,-874],[66,-852],[40,-838],[0,-846],[-34,-880],[-46,-930],[-34,-978]],8),o);c.restore()};

// ================= b2, first half: three women, one per trimester, each with her molar under treatment =================
const tUrg=at('b2','urgent'),tAny=at('b2','any'),tTri=at('b2','trimester'),tWa=at('b2','waiting'),TRX=[164,494,824];
const tri=S.group({}),L2={};L2.wall=art([-160,500,1420,980],nightWall({w:329,x:41,h:790}),{res:.8,shadow:0,lift:0,z:-120});tri.add(L2.wall);
const tTx=[tAny-.75,tAny-.02,tTri-.02];
const WBOX=[-52,-350,140,362],W2S=2.7,W2Y=1650;
L2.w=[[0,0,0,0],[2,1,1,.6],[1,2,2,1.15]].map(([skin,hair,dress,k],i)=>{const g=S.group({x:TRX[i]-64,y:W2Y,s:W2S,z:4});g.add(art(WBOX,womanArt({skin,hair,dress,seed:i+4,bib:true,k}),{res:2.4,lift:22,sh:.6}));return g});
L2.tx=TRX.map((x,i)=>{const t0=tTx[i],n=mkTx({x:x+104,y:806,s:.53,z:12},t=>t<t0+.1?null:prog(t,t0+.1,.45,'soft')-(t>t0+.6?.05*(1-Math.cos((t-t0-.6)*8)):0));n.from(t0-.05,{s:.05,a:0},.38,'back');return n});
L2.lab=['1st','2nd','3rd'].map((s,i)=>{const n=art([-90,-52,180,104],c=>{card(c,-80,-40,160,80,18,'gold');word(c,s,0,1,62,'#24345f',{w:800})},{res:1.5,lift:14,x:TRX[i]+104,y:950,z:20,s:.9});n.from(tTx[i]+.02,{s:.2,a:0},.34,'back');return n});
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
const lesArt=c=>granuloma(c,0,0,262,214,11,{pus:40,px:-34,py:-46});
const lesArtOld=c=>{const s=G.blob(0,0,262,214,{seed:11,amp:.10});cut(c,G.offset(s,12),{color:'#f6dcaa',to:'#b67f46',lift:6,rough:5});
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
iris(apx,TRX[2]+104,806,tIr,.55,{order:3});tri.set(tIr+.56,{a:0});apx.cam.to(tIr,{s:1.05,y:20},2.4,'sine');
S.sfx(tWa-.05,'whoosh',.8).sfx(tCo,'thud',.7).sfx(tTh+.04,'thud',.9);
// ================= one tooth, twice: the same outlines painted as a radiograph and as living tissue. 1240 x 1000, centre 0,0 =================
const TS=.95,TX0=0,TY0=-12,tt=(q,o={})=>G.tf(typeof q==='string'?G.svg(q):q,{x:TX0+(o.x||0)*TS,y:TY0+(o.y||0)*TS,sx:TS*(o.sx||1),sy:TS*(o.sy||1),rot:o.rot||0});
const TEETH=[{x:-402,sx:-.96,sy:.97,y:6,rot:2},{x:0},{x:404,sx:1.0,sy:.94,y:-2,rot:-3}];
const CREST=[[-660,28],[-560,40],[-402,52],[-250,44],[-198,-6],[-150,40],[0,70],[150,44],[200,-4],[252,40],[404,56],[560,40],[660,20]].map(([x,y])=>[x*TS+TX0,y*TS+TY0]);
// an irregular lobed outline with a scalloped (resorbed) margin; no rings anywhere
const lobed=(x,y,rx,ry,seed,sc=.07,n=180)=>{const r=rng(seed),p1=r()*7,p2=r()*7,p3=r()*7,p4=r()*7,m=5+Math.floor(r()*2),o=[];for(let i=0;i<n;i++){const a=i/n*TAU,R=1+.12*Math.sin(2*a+p1)+.08*Math.sin(3*a+p2)+.04*Math.sin(5*a+p3)+sc*Math.abs(Math.sin(m*a+p4));o.push([x+Math.cos(a)*rx*R,y+Math.sin(a)*ry*R])}return[o]};
// periapical granuloma: bone eaten back in scallops, mottled dark-red granulation tissue, a few short vessels and round capillary loops, optional pus at the foramen
const granuloma=(c,x,y,rx,ry,seed,{pus=0,px=0,py=0,rim=1}={})=>{const s=lobed(x,y,rx,ry,seed,.05);
 if(rim)cut(c,G.offset(s,rx*.055),{color:'#ffe9c2',to:'#c9995c',lift:3,rough:.8});
 hole(c,s,{color:'#8a1d33',to:'#480a1d',depth:Math.max(5,rx*.09),rough:.8,sh:.8,lip:'rgba(255,232,196,.55)',paint:q=>{const m=lobed(x,y+ry*.03,rx*.86,ry*.86,seed+5,.03);
  cut(q,m,{color:'#a82a3a',to:'#5e1026',lift:Math.max(3,rx*.05),rough:1.2,paint:w=>{const r=rng(seed+9);
   for(let i=0;i<110;i++){const a=r()*TAU,k=Math.sqrt(r())*.9,X=x+Math.cos(a)*rx*k,Y=y+Math.sin(a)*ry*k,d=rx*(.04+r()*.09);rad(w,X,Y,d*1.7,i%3?'#d8525c':'#32061a',.4)}
   for(let i=0;i<3;i++){const a=i*2.1+r(),k=.3+r()*.3,X=x+Math.cos(a)*rx*k,Y=y+Math.sin(a)*ry*k,l=rx*(.28+r()*.16),d=a+1.4,p=cr([[X,Y],[X+Math.cos(d)*l*.5+Math.cos(a)*l*.16,Y+Math.sin(d)*l*.5+Math.sin(a)*l*.16],[X+Math.cos(d)*l,Y+Math.sin(d)*l]],8),wd=Math.max(3.2,rx*.05);ln(w,p.map(([u,v])=>[u+wd*.2,v+wd*.3]),'#4a0a1c',wd,.6);ln(w,p,'#d8525c',wd*.62,.9);ln(w,p.map(([u,v])=>[u-wd*.14,v-wd*.16]),'#ffb4ac',wd*.2,.7)}
   for(let i=0;i<8;i++){const a=r()*TAU,k=.2+r()*.6,X=x+Math.cos(a)*rx*k,Y=y+Math.sin(a)*ry*k,d=Math.max(3,rx*(.03+r()*.025));w.save();w.lineWidth=Math.max(1.4,d*.42);w.strokeStyle='rgba(74,10,28,.55)';w.beginPath();w.arc(X+1,Y+1.4,d,0,7);w.stroke();w.strokeStyle='rgba(246,150,146,.85)';w.beginPath();w.arc(X,Y,d,0,7);w.stroke();w.restore()}}});
  inner(q,m,-rx*.03,-rx*.04,rx*.09,'rgba(50,4,20,.55)');inner(q,m,rx*.02,rx*.03,rx*.05,'rgba(255,190,180,.35)');
  if(pus){const p=G.blob(x+px,y+py,pus,pus*.78,{seed:seed+2,amp:.2});cut(q,p,{color:'#fff0b8',to:'#d6a548',lift:Math.max(3,pus*.09),rough:1.6});inner(q,p,-pus*.06,-pus*.08,pus*.2,'rgba(150,90,20,.5)');const r=rng(seed+3);for(let i=0;i<14;i++){const a=r()*TAU,k=Math.sqrt(r())*.7;rad(q,x+px+Math.cos(a)*pus*k,y+py+Math.sin(a)*pus*.78*k,pus*(.12+r()*.1),i%2?'#fffbe0':'#c08a34',.5)}}}})};
const LESC=[[-108,340,86,76,3],[120,342,94,82,8]].map(([x,y,a,b,s])=>[TX0+x*TS,TY0+y*TS,a*TS,b*TS,s]);
const LES=LESC.map(([x,y,a,b,s])=>lobed(x,y,a,b,s,.08));
// caries: a ragged opening through the enamel, an undermining cavity in the dentin that reaches the distal pulp horn
const CAROPEN=G.svg('M146 -300 L157 -286 L151 -272 L159 -259 L150 -247 L154 -232 L178 -234 L171 -249 L181 -262 L173 -275 L185 -284 L178 -300Z'),CARIES=loop([[150,-242],[172,-230],[180,-202],[168,-174],[146,-157],[120,-148],[98,-142],[84,-152],[90,-170],[99,-196],[108,-222],[126,-240]],8);
const ACC2=G.svg('M-66 -290 C-22 -266 30 -266 70 -288 L58 -120 L-58 -120Z');
const toothScene=(xr,done)=>c=>{const p=(a,b)=>xr?b:a,box=G.rect(-640,-520,1280,1040);
 c.fillStyle=p('#1d3a76','#0b1118');c.fillRect(-640,-520,1280,1040);
 if(!xr){c.fillStyle=lg(c,0,-520,0,60,[[0,'#2c4f96'],[.55,'#1f3c7c'],[1,'#16295a']]);c.fillRect(-640,-520,1280,620);rad(c,-60,-300,520,'#a9c8ff',.22)}
 else{c.fillStyle=lg(c,0,-520,0,60,[[0,'#060a0f'],[1,'#141c26']]);c.fillRect(-640,-520,1280,620);rad(c,40,-420,480,'#7f94a8',.10)}
 // bone
 const cs=cr(CREST,12),bone=[[...cs,[640,520],[-640,520]]];cut(c,bone,{color:p('#f4dcb2','#8c98a3'),to:p('#c79458','#59646f'),lift:xr?0:14,rough:1.2,rim:xr?.3:1,paint:q=>{if(!xr)rad(q,-300,120,420,'#fff4d8',.5);else rad(q,0,250,560,'#b7c2cc',.28)}});
 const OP=TEETH.map(o=>resamp(tt(D.lowerMolar,o)[0],150)),inP=(x,y,q)=>{let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i][1]>y)!==(q[j][1]>y)&&x<(q[j][0]-q[i][0])*(y-q[i][1])/(q[j][1]-q[i][1])+q[i][0])r=!r;return r},near=(x,y)=>{let d=1e9;for(const q of OP){if(inP(x,y,q))return 0;for(const v of q)d=Math.min(d,Math.hypot(v[0]-x,v[1]-y))}return d};
 trabecle(c,bone,{seed:21,pitch:xr?46:62,open:.82,strut:xr?.34:.27,keep:([x,y])=>near(x,y)>(xr?34:42)&&!LESC.some(l=>Math.hypot(x-l[0],y-l[1])<l[2]*(xr?.62:1.12))&&cs.every(([X,Y])=>Math.abs(X-x)>24||y>Y+30),mid:p('#b77a4a','#4a5560'),mid2:p('#8c4c34','#363f49'),deep:p('#5c1e2c','#222a33'),a:xr?.8:.94});
 // nerve canal far below, as on every lower molar film
 {const n=cr([[-660,440],[-300,470],[120,462],[660,404]],14);if(xr){ln(c,n,'#2a333d',34,.55);ln(c,n.map(([x,y])=>[x,y-19]),'#c4ced8',4,.5);ln(c,n.map(([x,y])=>[x,y+19]),'#c4ced8',4,.5)}else{hole(c,G.strip(n,40),{color:'#8a3a36',to:'#4a1622',depth:9});cut(c,G.strip(n.map(([x,y])=>[x,y+4]),16),{color:'#ffd36e',to:'#c98a2c',lift:4,rough:.6});ln(c,n.map(([x,y])=>[x,y-10]),'#c62f3c',7,.95)}}
 // sockets, lamina dura, ligament: one smooth band
 for(const o of TEETH){const s=tt(D.lowerMolar,o);c.save();tr(c,bone);c.clip();cut(c,G.offset(s,15),{color:p('#fff3d6','#dfe7ee'),to:p('#e8c98f','#a9b6c2'),lift:xr?0:3,rough:.8,rim:.4,a:xr?.85:1});hole(c,G.offset(s,8),{color:p('#a23c48','#1b232c'),to:p('#6b1f30','#11181f'),depth:xr?3:8,rough:.6});
  if(!xr)cut(c,G.offset(s,5),{color:'#f3aaa0',to:'#c96a70',lift:2,rough:.4});c.restore()}
 // the sore root tips. Film: a diffuse grey halo, darkest at the apex, lamina dura lost there, trabeculae fading in at the margin. Tissue: a granuloma in a scalloped bone crypt
 LESC.forEach(([X,Y,a,b,sd],i)=>{if(xr){c.save();tr(c,bone);c.clip();const k=done===true?.8:1;for(const[dx,dy,r,al]of[[0,.05,1.9,.96],[.3,.3,1.3,.6],[-.34,.2,1.2,.55]]){const gx=X+dx*a,gy=Y+dy*b,g=c.createRadialGradient(gx,gy,0,gx,gy,r*a);for(const[o,v]of[[0,1],[.45,.9],[.75,.4],[1,0]])g.addColorStop(o,`rgba(12,17,23,${v*al*k})`);c.fillStyle=g;c.fillRect(gx-r*a,gy-r*a,2*r*a,2*r*a)}c.restore()}else granuloma(c,X,Y,a,b,sd)});
 // the gum lies behind the cut teeth: a collar that ends at each neck, a pointed papilla on the bone crest between two teeth. It never crosses a tooth
 const gt=[[-660,-66],[-590,-58],[-548,-20],[-402,-10],[-262,-30],[-216,-96],[-200,-116],[-184,-96],[-146,-30],[0,-6],[150,-30],[188,-96],[202,-116],[218,-96],[260,-30],[404,-10],[548,-22],[592,-62],[660,-72]].map(([x,y])=>[x*TS+TX0,y*TS+TY0]),gb=[[660,30],[404,56],[260,36],[200,2],[148,36],[0,62],[-150,36],[-200,2],[-262,36],[-402,54],[-660,32]].map(([x,y])=>[x*TS+TX0,y*TS+TY0]);
 if(!xr){const g=[[...cr(gt,10),...cr(gb,12)]];cut(c,g,{color:'#f79a9a',to:'#c4506a',lift:6,rough:.8,paint:q=>{const r=rng(8);for(let i=0;i<620;i++){const x=-640+r()*1280,y=-130+r()*190;dot(q,x,y,1.8+r()*1.6,'#8f2338',.18);dot(q,x+1.4,y+1.8,1.5,'#ffe0dc',.3)}}});inner(c,g,-5,-8,16,'rgba(120,16,40,.5)');inner(c,g,4,6,8,'rgba(255,230,224,.7)')}
 else{const g=[[...cr(gt,10),...cr(gb,12)]];c.save();c.globalCompositeOperation='screen';fillS(c,g,'#4a5866',.3);c.restore()}
 // teeth: one unbroken outline from cusp to apex
 for(const o of TEETH){const s=tt(D.lowerMolar,o),d=tt(D.lowerMolarDentin,o),q=tt(D.lowerMolarPulp,o),hero=o.x===0;
  cut(c,s,{color:p('#fffdf5','#f7fbff'),to:p('#e2cda2','#b8c5d1'),lift:p(16,5),rough:.5,paint:k=>{const b=G.bbox(s);k.fillStyle=lg(k,0,b.y,0,b.y+b.h,xr?[[0,'rgba(255,255,255,.5)'],[.42,'rgba(255,255,255,0)'],[.46,'rgba(110,126,142,.55)'],[1,'rgba(84,98,112,.75)']]:[[0,'rgba(255,255,255,.4)'],[.40,'rgba(255,255,255,0)'],[.44,'rgba(196,146,82,.5)'],[1,'rgba(180,124,66,.55)']]);k.fillRect(b.x,b.y,b.w,b.h);if(!xr)for(let i=1;i<26;i++){const Y=b.y+i*10;ln(k,cr([[b.x,Y+16],[b.x+b.w/2,Y-8],[b.x+b.w,Y+16]],8),'#b9975c',1.2,.22)}}});inner(c,s,-9,-12,24,p('rgba(120,70,20,.4)','rgba(20,30,44,.5)'));inner(c,s,6,8,9,p('rgba(255,255,255,.95)','rgba(255,255,255,.6)'));
  cut(c,d,{color:p('#fbe3ae','#ccd6df'),to:p('#d5a35c','#8b99a6'),lift:p(8,3),rough:.5});inner(c,d,-8,-11,22,p('rgba(130,70,20,.42)','rgba(20,30,44,.42)'));
  if(!xr){c.save();tr(c,d);c.clip();const b=G.bbox(d),pc=TX0+o.x*TS;for(let i=0;i<120;i++){const Y=b.y+(i+.5)/120*b.h;for(const e of[-1,1]){const Z=cr([[pc+e*4,Y+10],[pc+e*60,Y],[pc+e*110,Y+6],[pc+e*170,Y-8]],5);ln(c,Z,'#9a6426',1.1,.28);ln(c,Z.map(([x,y])=>[x,y+1.6]),'#fff8e0',1,.36)}}c.restore()}
  const car=tt(CARIES),opn=tt(CAROPEN),Yo=TY0-44*TS;
  // caries first, so that the chamber is cut into it and the track runs into the horn
  if(hero&&!done){c.save();tr(c,s);c.clip();for(const[k,al]of p([[22,.16],[16,.2],[10,.26],[5,.34]],[[9,.2],[5,.3],[2,.4]]))fillS(c,G.offset(car,k),p('#8a5322','#2e3842'),al);const cx=TX0+132*TS,cy=TY0-200*TS,g=c.createRadialGradient(cx,cy,6,cx,cy,84);if(xr){g.addColorStop(0,'rgba(20,26,34,.9)');g.addColorStop(1,'rgba(34,42,52,.78)')}else{g.addColorStop(0,'#261006');g.addColorStop(.6,'#4a2610');g.addColorStop(1,'#6e3d18')}for(const[k,al]of[[2,.5],[0,.7],[-3,1]]){c.save();c.globalAlpha=al;c.fillStyle=g;tr(c,G.offset(car,k));c.fill();c.restore()}c.fillStyle=g;tr(c,opn);c.fill();if(!xr){inner(c,car,-5,-8,14,'rgba(14,4,0,.7)');const r=rng(12);for(let i=0;i<26;i++){const a=r()*TAU,k=Math.sqrt(r())*.8;rad(c,cx+Math.cos(a)*40*k,cy+Math.sin(a)*40*k,5+r()*8,i%2?'#7a4a20':'#160802',.35)}}c.restore()}
  // pulp: vital and red in the two neighbours; dead, dull grey-brown and full of bacteria in the carious tooth
  const dead=hero&&!xr;
  hole(c,q,{color:p(dead?(done?'#5a4638':'#7c6252'):'#e8515a',hero?'#46525d':'#5a6773'),to:p(dead?(done?'#2e221c':'#3a2924'):'#a8283a','#39444e'),depth:p(9,3),rough:.4,paint:k=>{if(xr)return;if(!dead){inner(k,q,8,10,16,'rgba(255,190,180,.55)');return}if(done)return;const r=rng(31);for(let i=0;i<16;i++){const b=G.blob(TX0+(-80+r()*160)*TS,TY0+(-120+r()*70)*TS,10+r()*16,7+r()*10,{seed:i+4,amp:.3});cut(k,b,{color:i%2?'#6b5146':'#54433e',to:'#2c1e1c',lift:2,rough:1.2,a:.8})}
    const R=[[-62,-104,20],[-30,-74,-40],[8,-100,70],[44,-66,10],[70,-110,-30],[84,-140,50],[-78,-136,-20],[-96,-10,70],[-106,70,80],[-110,150,100],[-108,232,84],[96,-6,110],[112,80,96],[120,170,84],[120,250,92],[-20,-112,5],[30,-56,-60]];
    for(const[x,y,ro]of R){const z=G.tf(G.rrect(-9,-3.4,18,6.8,3.4),{x:TX0+x*TS,y:TY0+y*TS,rot:ro});cut(k,z,{color:'#c9b2f2',to:'#7453c0',lift:1.6,rough:.1})}}});
  if(hero&&done){c.save();c.beginPath();c.rect(-640,Yo,1280,700);c.clip();cut(c,G.offset(q,-3),{color:xr?'#ffffff':'#ff9f4d',to:xr?'#e6eef5':'#d85f1f',lift:2,rough:.2});if(!xr)inner(c,G.offset(q,-3),2,3,3,'rgba(255,240,206,.9)');c.restore();
   // core: chamber, access and the old cavity, one grey-white block. No dam, no clamp
   const core=xr?['#dfe7ee','#c3ced8']:['#f1f4f7','#b4c0cd'];c.save();tr(c,s);c.clip();c.save();c.beginPath();c.rect(-640,-520,1280,520+Yo);c.clip();cut(c,G.offset(q,-2),{color:core[0],to:core[1],lift:0,rough:.2,rim:0});c.restore();cut(c,tt(ACC2),{color:core[0],to:core[1],lift:0,rough:.2,rim:0});cut(c,tt(G.svg('M40 -300 L170 -304 L176 -236 L150 -200 L50 -190Z')),{color:core[0],to:core[1],lift:0,rough:.2,rim:0});cut(c,G.offset(car,6),{color:core[0],to:core[1],lift:0,rough:.6,rim:0});cut(c,opn,{color:core[0],to:core[1],lift:0,rough:.2,rim:0});const all=tt(ACC2);inner(c,all,-4,-6,10,xr?'rgba(60,76,92,.35)':'rgba(70,90,120,.45)');if(!xr)inner(c,all,3,4,5,'rgba(255,255,255,.9)');c.restore()}}
 if(xr){
  // film grain, edge fog, the small dot of a real film
  rad(c,-560,-420,420,'#000000',.5);rad(c,560,460,420,'#000000',.45);c.save();c.globalCompositeOperation='soft-light';c.fillStyle='rgba(120,160,190,.34)';c.fillRect(-640,-520,1280,1040);c.restore()}};
const filmArt=done=>c=>{const s=G.rrect(-620,-500,1240,1000,40);cut(c,s,{color:'#eaf1f6',to:'#a8b9c8',lift:16,rough:.4});inner(c,s,8,10,10,'rgba(255,255,255,.95)');const w=G.rrect(-588,-468,1176,936,26);c.save();tr(c,w);c.clip();c.scale(.96,.96);toothScene(true,done)(c);c.restore();inner(c,w,10,14,22,'rgba(0,0,0,.8)');c.save();tr(c,w);c.clip();const g=c.createLinearGradient(-588,-468,300,500);[[0,.16],[.24,.04],[.3,.17],[.36,.02],[1,0]].forEach(([o,a])=>g.addColorStop(o,`rgba(214,234,255,${a})`));c.fillStyle=g;c.fillRect(-600,-480,1200,960);c.restore();dot(c,-552,-432,11,'#dbe6ee',.7);dot(c,-552,-432,6,'#0b1118',.9)};
const filmDone=art([-630,-510,1260,1030],filmArt(true),{res:.62,lift:26});S.nodes=S.nodes.filter(n=>n!==filmDone);
// ================= b3: the film, and two newborns: low birth weight beside usual weight. The two odds ratios below =================
const t3={c:B.b3,s:at('b3','study'),l:at('b3','linked'),x:at('b3','x-rays'),low:at('b3','low'),w:at('b3','weight'),br:at('b3','british'),pt:at('b3','partly'),ag:at('b3','agreed')},t4=B.b4.t0,tNei=at('b4','neither'),tCau=at('b4','cause'),tCul=at('b4','culprit'),tWhat=at('b4','whatever'),tXr=at('b4','x-ray'),tNec=at('b4','necessary');
// swaddled newborn body: head end on the right, wrapped blanket with a tucked fold, a small fist with its wrist band
const bundleArt=c=>{const s=loop([[104,-22],[84,-70],[20,-94],[-70,-88],[-150,-66],[-204,-30],[-212,6],[-186,36],[-120,56],[-30,66],[50,58],[96,26]]);cut(c,s,{color:'#ffffff',to:'#cfd9ee',lift:12,rough:.4});inner(c,s,-14,-22,34,'rgba(60,84,140,.42)');inner(c,s,9,12,14,'rgba(255,255,255,.95)');
 c.save();tr(c,s);c.clip();for(let i=0;i<5;i++){const x=-206+i*13;ln(c,cr([[x,-60],[x-8,0],[x+2,60]],6),i%2?'#8fb0f0':'#f3a9b8',6,.8)}
 const f=(p,w,k)=>{const z=cr(p,10),g=G.strip(z,w);cut(c,g,{color:'#ffffff',to:k,lift:8,rough:.3});ln(c,z.map(([x,y])=>[x+5,y+10]),'#4a64a0',5,.18)};f([[110,-64],[40,-20],[-50,26],[-170,62]],[50,26],'#d5def0');f([[70,-104],[10,-40],[-30,10],[-40,70]],[40,20],'#dfe6f4');f([[112,30],[60,10],[20,-30],[10,-96]],[30,16],'#e6ecf7');
 for(let i=0;i<7;i++)blossom(c,-150+((i*.618)%1)*150,-50+i*14,7.5,{color:'#a9c0f4',heart:'#e0b63c',lift:1.4,two:false,rot:i*40});c.restore();
 const h=loop([[30,-76],[52,-86],[72,-78],[78,-58],[64,-44],[42,-46],[28,-58]],8);cut(c,h,{color:SK.hi,to:SK.lo,lift:5,rough:.15});inner(c,h,-4,-5,9,'rgba(150,62,44,.5)');inner(c,h,3,4,5,'rgba(255,244,222,.8)');for(const[x,y]of[[70,-70],[73,-60],[68,-51]])crease(c,[[x-10,y-2],[x-2,y],[x+2,y+2]],2.2,.4);
 const wb=G.tf(G.rrect(-9,-17,18,34,5),{x:26,y:-58,rot:-22});cut(c,wb,{color:'#ffffff',to:'#c9d8ee',lift:3,rough:.1});c.save();c.translate(26,-58);c.rotate(-22*RAD);c.fillStyle='#3f6fc0';c.fillRect(-9,-4,18,5);c.restore()};
const cotBack=c=>{ // cart, clear tub seen from the side, mattress
 for(const x of[-104,104]){plate(c,G.rrect(x-7,30,14,190,5),{m:'steel',lift:5})}plate(c,G.rrect(-128,24,256,20,8),{m:'steel',lift:8});
 const t=G.svg('M-146 -84 L146 -84 L128 26 L-128 26Z');cut(c,t,{color:'#a9cbf6',to:'#4d79bd',lift:8,rough:.1,a:.55});cut(c,G.rrect(-126,-8,252,32,12),{color:'#ffffff',to:'#c3d3e8',lift:6,rough:.3})};
const cotFront=lab=>c=>{const t=G.svg('M-146 -84 L146 -84 L128 26 L-128 26Z');c.save();tr(c,G.svg('M-146 -84 L146 -84 L128 26 L-128 26Z'));c.clip();const g=c.createLinearGradient(-146,-84,120,30);[[0,.42],[.2,.06],[.27,.26],[.36,.03],[1,.10]].forEach(([o,a])=>g.addColorStop(o,`rgba(226,240,255,${a})`));c.fillStyle=g;c.fillRect(-150,-90,300,120);c.restore();for(const q of t)ln(c,[...q,q[0]],'#e6f1ff',3.4,.9);plate(c,G.rrect(-152,-92,304,13,6),{m:'steel',lift:4});
 const lo=lab==='Low';card(c,-132,38,264,74,12,lo?'gold':'cream');word(c,lab+' weight',0,75,37,'#1d2f5e',{w:800})};
const mkCot=(lab,k,sc)=>{const g=S.group({s:sc}),nb=S.group({x:21*k,y:-58*k-8,s:k});nb.add(art([-270,-240,320,340],c=>{babyHead(c);capOn(c,lab==='Low'?'#f6d7de':'#dfe9fb')},{res:1.3,lift:10,sh:.45,px:-20,py:0,s:.64,rot:70,x:84,y:-28}),art([-225,-125,350,215],bundleArt,{res:1.5,lift:9}));g.add(art([-160,-100,320,330],cotBack,{res:1.6,lift:18}),nb,art([-162,-104,324,226],cotFront(lab),{res:1.8,lift:6,sh:.4}));g.nb=nb;return g};
// odds-ratio plate: the number large on the left, what it is on the right, the interval below
const orArt=(m,num,a,b,ci)=>c=>{card(c,-255,0,510,180,22,m);const k='#1d2f5e';word(c,num,-138,62,100,k,{w:800,press:.6,ls:-3});word(c,a,-24,30,30,k,{w:800,al:'left'});word(c,b,-24,68,30,k,{w:700,al:'left'});word(c,'odds ratio',-24,104,30,k,{w:700,al:'left'});word(c,ci,0,148,36,k,{w:800})};
// lit viewer box on the wall: the film hangs on it
const viewer=c=>{const s=G.rrect(-250,-206,500,412,18);cut(c,s,{color:'#3a5ea8',to:'#15295a',lift:18,rough:.3});cut(c,[G.rrect(-250,-206,500,412,18)[0],G.rrect(-240,-196,480,392,12)[0]],{color:'#f3cf78',to:'#a06f22',lift:3,rough:.1});const w=G.rrect(-226,-182,452,364,8);hole(c,w,{color:'#f4f9ff',to:'#c2d8f2',depth:7,rough:.1,sh:.6,paint:q=>{rad(q,0,0,330,'#ffffff',.9)}});plate(c,G.rrect(-70,-226,140,24,8),{m:'steel',lift:6});for(const x of[-150,150])plate(c,G.rrect(x-16,-190,32,14,4),{m:'steel',lift:4})};
const railArt=c=>{for(const[x0,d]of[[-70,1],[1150,-1]]){for(let i=0;i<3;i++){const x=x0+d*i*58,b=G.rrect(x-13,1010,26,480,12);cut(c,b,{color:'#16294f',to:'#060d22',lift:10,rough:.3});inner(c,b,4,5,6,'rgba(150,190,240,.4)')}const r=G.rrect(d>0?-120:1000,990,200,34,16);cut(c,r,{color:'#1b3160',to:'#081128',lift:12,rough:.3});inner(c,r,3,5,6,'rgba(150,190,240,.45)')}};
const scl=S.group({}),L3={};
L3.wall=art([-160,500,1420,980],nightWall({w:240,x:20,h:560}),{res:.8,shadow:0,lift:0,z:-120});
const FR3={x:560,y:728,s:.29,rot:0},CTY=1000,CTS=1.3,CX3=[226,862];
L3.view=art([-262,-232,524,450],viewer,{res:1.2,lift:22,sh:.7,x:FR3.x,y:FR3.y,s:.875,z:-30});L3.vg=S.glow({x:FR3.x,y:FR3.y,r:330,color:'#dbeaff',a:.28,z:-28});
L3.low=mkCot('Low',.56,CTS);L3.us=mkCot('Usual',.74,CTS);for(const[g,x]of[[L3.low,CX3[0]],[L3.us,CX3[1]]]){g.k.x=[{t:-1e9,d:0,a:x,b:x,e:u=>u}];g.k.y=[{t:-1e9,d:0,a:CTY,b:CTY,e:u=>u}]}
L3.gl=S.glow({x:CX3[0],y:CTY-50,r:260,color:'#ffd35a',a:0,z:-4});
// the link the study drew: a gold cord from the film to the low-weight newborn; on 'x-rays' a glint runs along it
const LK=cr([[326,716],[236,712],[172,776],[166,896]],12);
L3.link=S.dyn((c,t)=>{const u=prog(t,t3.l-.05,.4,'io');if(u<=0)return;const n=Math.max(2,Math.round(LK.length*u)),p=LK.slice(0,n);c.save();c.lineCap=c.lineJoin='round';for(const[d,k,w]of[[5,'rgba(3,8,24,.45)',11],[0,'#a8701c',11],[-1.5,'#ffe29a',5]]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y+d):c.moveTo(x,y+d));c.stroke()}for(const q of[LK[0],p[n-1]]){c.fillStyle='#a8701c';c.beginPath();c.arc(q[0],q[1],14,0,7);c.fill();c.fillStyle='#ffe29a';c.beginPath();c.arc(q[0]-1,q[1]-1,9,0,7);c.fill()}
 const g=prog(t,t3.x-.05,.55,'io');if(g>0&&g<1){const q=LK[Math.min(LK.length-1,Math.round(g*(LK.length-1)))],z=c.createRadialGradient(q[0],q[1],0,q[0],q[1],34);z.addColorStop(0,'rgba(255,255,240,1)');z.addColorStop(.4,'rgba(255,236,170,.7)');z.addColorStop(1,'rgba(255,220,120,0)');c.globalCompositeOperation='screen';c.fillStyle=z;c.fillRect(q[0]-36,q[1]-36,72,72)}c.restore()},{z:30});
L3.p1=art([-268,-14,536,214],orArt('gold','2.27','2004 JAMA study','case-control','95% CI 1.11 to 4.66'),{res:1.3,lift:22,x:274,y:1146,z:24});L3.p1.from(t3.l-.02,{y:'+=330'},.4,'back');
L3.p2=art([-268,-14,536,214],orArt('steel','1.9','British cohort','term births only','95% CI 1.0 to 3.4'),{res:1.3,lift:22,x:806,y:1146,z:24});L3.p2.from(t3.br-.04,{y:'+=330'},.4,'back');
L3.rail=art([-140,960,1360,540],railArt,{res:.5,blur:5,shadow:0,lift:0,z:70});
// the film: arrives full stage, then hangs on the left
const film=art([-630,-510,1260,1030],filmArt(false),{res:1,x:540,y:962,z:20,lift:30,sh:.65});
film.from(t3.c.t0-.28,{x:1760,rot:5},.52,'soft').to(at('b3','2004')-.1,{...FR3},.86,'io');
scl.add(L3.wall,L3.vg,L3.view,L3.gl,L3.us,L3.low,L3.link,L3.rail,L3.p1,L3.p2);
L3.vg.to(t3.x-.06,{a:.85,s:1.12},.16,'out').to(t3.x+.3,{a:.28,s:1},.5,'io');L3.low.nb.to(t3.w-.05,{rot:-5},.16,'out').to(t3.w+.14,{rot:3},.22,'io').to(t3.w+.38,{rot:0},.3,'io');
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
const LP=LESC.map(l=>[540+l[0],962+l[1],l[2]]);
L4.g1=S.glow({x:LP[0][0],y:LP[0][1],r:230,color:'#ff3a22',a:.16});L4.g2=S.glow({x:LP[1][0],y:LP[1][1],r:250,color:'#ff3a22',a:.16});L4.g3=S.glow({x:560,y:800,r:10,color:'#ff5a2a',a:0});
for(const[t,k]of[[tWhat,1],[tWhat+.62,.6],[tXr-.1,.7],[tNec,1.15],[tNec+.5,.8]])for(const g of[L4.g1,L4.g2])g.to(t-.05,{a:.2+.26*k,s:1+.2*k},.14,'out').to(t+.12,{a:.16,s:1},.42,'io');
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
  // the control desk behind the glass, nobody in the room during the exposure
  cut(q,G.rrect(W[0]-96,W[1]+6,84,46,6),{color:'#31508c',to:'#14264e',lift:4,rough:.3});for(let i=0;i<3;i++)dot(q,W[0]-78+i*22,W[1]+24,5,['#ffc861','#9fd0ff','#dff0ff'][i],.9);cut(q,G.rrect(W[0]+20,W[1]-10,70,62,6),{color:'#28447e',to:'#101f44',lift:4,rough:.3});hole(q,G.rrect(W[0]+28,W[1]-2,54,36,4),{color:'#9fd0ff',to:'#3f6fb0',depth:3,rough:.1})}});
 c.save();tr(c,el(...W,152,152,80));c.clip();const g=c.createLinearGradient(W[0]-160,W[1]-160,W[0]+120,W[1]+160);[[0,.5],[.28,.08],[.36,.36],[.46,.05],[1,.02]].forEach(([o,a])=>g.addColorStop(o,`rgba(255,250,232,${a})`));c.fillStyle=g;c.fillRect(W[0]-170,W[1]-170,340,340);c.restore();
 // trefoil sign
 const Q=[118,1086],sg=G.tf(G.rrect(-96,-96,192,192,18),{x:Q[0],y:Q[1],rot:0});cut(c,sg,{color:'#f6c93f',to:'#d89a1c',lift:10,rough:.5});inner(c,sg,5,6,8,'rgba(255,250,210,.8)');for(let i=0;i<3;i++)cut(c,G.arc(Q[0],Q[1],20,70,-120+i*120,-60+i*120),{color:'#1d2f5e',to:'#101c40',lift:3,rough:.3});cut(c,el(...Q,12,12,24),{color:'#1d2f5e',lift:3,rough:.2});for(const[u,v]of[[-80,-80],[80,-80],[-80,80],[80,80]])screw(c,Q[0]+u,Q[1]+v,7,u,'steel');
 plate(c,G.rrect(748,640,300,116,16),{m:'steel',lift:12,a:.5});hole(c,G.rrect(764,656,268,84,8),{color:'#5a1a1c',to:'#36100f',depth:7,rough:.2});word(c,'X-RAY ON',898,698,46,'#b0574c',{w:800,press:0});for(const x of[757,1039])for(const y of[649,747])screw(c,x,y,5,x,'steel');
 for(const[y,w]of[[1238,26],[1276,18]]){const p=G.rect(-120,y,1340,w);cut(c,p,{color:'#8ea9ba',to:'#3a5268',lift:9,rough:.2});ln(c,[[-120,y+w*.3],[1220,y+w*.3]],'#eef8ff',w*.12,.6)}
 rad(c,560,930,640,'#dff2ff',.20);rad(c,-60,1420,520,'#071223',.6);rad(c,1140,1440,560,'#071223',.55)};
// ---- phantom: outline half-width by height, cut into slabs seen from a little above ----
const PW=cr([[0,24],[12,48],[40,72],[80,82],[118,80],[146,74],[168,64],[188,48],[204,40],[226,38],[246,44],[258,96],[270,150],[288,180],[316,192],[352,190],[400,176],[446,166],[494,156],[540,144],[588,146],[640,164],[700,184],[790,192]],8);
const pw=y=>{for(let i=1;i<PW.length;i++)if(PW[i][0]>=y){const a=PW[i-1],b=PW[i];return lerp(a[1],b[1],(y-a[0])/((b[0]-a[0])||1))}return PW[PW.length-1][1]},pd=y=>pw(y)*.25;
const SL=[0,30,60,90,120,150,180,208,238,268,304,340,376,412,448,484,520,556,592,628,664,700,736,772],SENS=17; // slab 17 carries the sensor
const arcF=(y,sg,n=30)=>[...Array(n+1)].map((_,i)=>{const a=Math.PI*i/n;return[-Math.cos(a)*pw(y),y+sg*Math.sin(a)*pd(y)]});
const slabArt=i=>c=>{const y0=SL[i],y1=SL[i+1]||y0+34,top=[[...arcF(y0,-1),...arcF(y0,1).reverse()]],rim=[...arcF(y0,1)],bot=[...arcF(y1,1)];const L=[];for(let k=0;k<=5;k++)L.push([-pw(lerp(y0,y1,k/5)),lerp(y0,y1,k/5)]);const R=L.map(([x,y])=>[-x,y]).reverse();const side=[[...L,...bot,...R,...[...rim].reverse()]],all=[[...arcF(y0,-1).slice().reverse().map(p=>p),...L.slice(1),...bot,...R.slice(0,-1)]];
 const head=y0<205,neck=y0>=205&&y0<262,k0=mix('#f8e4cf','#e2c3a6',clamp(y0/900));cut(c,side,{color:k0,to:mix(k0,'#a87f68',.35),lift:0,rough:.2,rim:.6,paint:q=>{const w=pw((y0+y1)/2);q.fillStyle=lg(q,-w,0,w,0,[[0,'rgba(40,62,100,.26)'],[.16,'rgba(255,248,226,.50)'],[.42,'rgba(255,240,206,.12)'],[.78,'rgba(40,58,96,.30)'],[1,'rgba(16,28,60,.62)']]);q.fillRect(-w-20,y0-60,2*w+40,140);
  // the moulded face runs across the head slabs: brow, eye hollows, nose with its shadow, lips, chin
  if(head){for(const e of[-1,1]){rad(q,e*30,106,24,'#6b4a3c',.42,.6);ln(q,cr([[e*14,92],[e*32,86],[e*50,94]],6),'#fff6e4',4,.55)}ln(q,[[-3,98],[-5,142]],'#fff8ea',7,.6);ln(q,[[5,100],[7,140]],'#8a6652',5,.3);ln(q,cr([[-15,144],[0,152],[15,144]],6),'#7a5646',4,.5);ln(q,cr([[-22,172],[0,177],[22,172]],6),'#8a5a4a',4.4,.6);ln(q,cr([[-16,180],[0,186],[16,180]],6),'#fff6e4',3,.45);rad(q,0,204,26,'#fff6e4',.35,.5)}
  // slab number and drilled marks
  if(!head&&!neck){const yy=(y0+y1)/2+pd(y1)*.93;word(q,String(i+1),w*.52,yy-6,15,'#4a5f80',{w:700,a:.75,press:.5})}
  ln(q,arcF(y1-2,1),'#7a5a50',2.4,.4);ln(q,arcF(y0+4,1),'#fff6de',2.4,.65)}});
 // top face: tissue-equivalent section with plug holes
 cut(c,top,{color:'#fff3e4',to:'#e6cbb0',lift:0,rough:.15,rim:.9,paint:q=>{const w=pw(y0),d=pd(y0);ln(q,[...arcF(y0,1)],'#fffaf0',3,.8);if(y0>260){for(const s of[-1,1])cut(q,G.tf(G.blob(0,0,w*.32,d*.55,{seed:i*2+s+9,amp:.1}),{x:s*w*.40,y:y0-d*.05}),{color:y0<520?'#e9b7a8':'#dfe3ea',to:y0<520?'#c08474':'#aebccd',lift:2,rough:.3});cut(q,el(0,y0+d*.5,w*.12,d*.24,24),{color:'#fff7e6',to:'#e6d2ae',lift:2,rough:.3})}for(let j=-2;j<=2;j++)for(let k=-5;k<=5;k++){const x=k*w*.17,y=y0+j*d*.36;if((x/w)**2+((y-y0)/d)**2>.78)continue;q.save();q.translate(x,y);q.scale(1,.42);dot(q,0,3,7.6,'#3a4d6e',.8);dot(q,0,0,6.8,'#fff1d6',.95);dot(q,.8,1.4,4.6,'#6f86a6',.85);q.restore()}}})};
const tubeArt=c=>{ // dental x-ray head, cone to the right at 0,0
 const yo=G.svg('M-520 -250 L-330 -196 L-300 -150 L-316 -118 L-350 -134 L-372 -158 L-540 -204Z');cut(c,yo,{color:'#8fa8bb',to:'#3f566d',lift:16,rough:.5});inner(c,yo,5,8,10,'rgba(255,255,255,.6)');plate(c,el(-326,-140,34,34,40),{m:'steel',lift:8});screw(c,-326,-140,12,20,'steel');
 const b=G.svg('M-470 -116 C-476 -150 -452 -170 -420 -170 L-260 -166 C-214 -164 -190 -128 -188 -80 L-188 80 C-190 128 -214 160 -260 162 L-420 166 C-456 166 -474 146 -470 112Z');cut(c,b,{color:'#f4f6f3',to:'#b4c2cc',lift:26,rough:.5});inner(c,b,-18,-26,44,'rgba(40,66,92,.6)');inner(c,b,12,16,20,'rgba(255,255,255,.95)');ln(c,cr([[-462,-60],[-330,-52],[-190,-58]],10),'#5f7a8f',4,.5);ln(c,cr([[-462,-55],[-330,-47],[-190,-53]],10),'#ffffff',3,.8);
 const lb=G.rrect(-420,10,150,62,10);hole(c,lb,{color:'#223a55',to:'#14263c',depth:5,rough:.2});{const mo=G.tf(G.svg(D.lowerMolar),{x:-312,y:40,s:.072});mo.forEach(q=>ln(c,[...q,q[0]],'#ffc861',2.6,.95));for(let i=0;i<4;i++){c.fillStyle=i<2?'#ffc861':'rgba(255,200,97,.28)';c.fillRect(-402+i*15,52-i*7,9,12+i*7)}}for(let i=0;i<5;i++)ln(c,[[-430+i*18,104],[-420+i*18,136]],'#5f7a8f',6,.55);dot(c,-236,-104,13,'#1c3148');dot(c,-238,-106,9,'#ffb23e');dot(c,-241,-109,3,'#fff6d6');
 const cl=G.svg('M-192 -72 L-150 -66 L-150 66 L-192 72Z');cut(c,cl,{color:'#6d879c',to:'#2f465c',lift:10,rough:.3});const cn=G.svg('M-152 -52 L0 -52 L0 52 L-152 52Z');cut(c,cn,{color:'#e8eff2',to:'#93a6b4',lift:12,rough:.3});inner(c,cn,-4,-18,20,'rgba(40,66,92,.65)');inner(c,cn,3,10,8,'rgba(255,255,255,.95)');for(const x of[-124,-20])ln(c,[[x,-52],[x,52]],'#6c8699',4,.6);cut(c,G.rrect(-10,-58,16,116,6),{color:'#d5e2ea',to:'#7d92a3',lift:5,rough:.2});const rc=G.svg('M4 -44 L58 -36 L58 36 L4 44Z');cut(c,rc,{color:'#55708a',to:'#22364c',lift:8,rough:.2});inner(c,rc,3,5,6,'rgba(220,236,250,.6)');hole(c,G.rrect(40,-26,16,52,3),{color:'#0e1a2c',to:'#060c18',depth:3,rough:.1});ln(c,[[10,-30],[36,-26]],'#dff0ff',2,.6)};
const sensArt=c=>{plate(c,el(0,4,46,17,50),{m:'gold',lift:6});hole(c,el(0,2,33,11,40),{color:'#ffdf80',to:'#b7791c',depth:4,rough:.1});c.save();c.scale(1,.34);dot(c,0,3,17,'#7a4408',.9);dot(c,-3,-4,10,'#fff3c0');c.restore()};
const deskArt=c=>{const s=loop([[640,1500],[660,1330],[760,1262],[960,1236],[1240,1230],[1260,1500]]);cut(c,s,{color:'#14263c',to:'#070f1c',lift:20,rough:.6});inner(c,s,8,14,16,'rgba(150,200,230,.4)');plate(c,el(1010,1330,60,46,50),{m:'steel',lift:9});ln(c,[[1010,1330],[1050,1300]],'#ffb23e',8);const p=cr([[1130,560],[1090,700],[1150,860],[1080,1010],[1140,1240]],14);cut(c,G.strip(p,40),{color:'#142338',to:'#070e1a',lift:16,rough:.5})};
const lab=S.group({}),L5={},PX=[566,664],PS=.985;
L5.wall=art([-120,520,1340,940],labWall,{res:.85,shadow:0,lift:0,z:-190});L5.ph=S.group({x:PX[0],y:PX[1],s:PS});L5.slabs=SL.map((y,i)=>art([-206,y-54,412,142],slabArt(i),{res:1.25,lift:5,sh:.55}));L5.sens=art([-60,-26,120,60],sensArt,{res:2,lift:3,x:0,y:SL[SENS]});
L5.gl=S.glow({x:0,y:SL[SENS],r:150,color:'#ffd35a',a:.0});for(let i=SL.length-1;i>=0;i--){L5.ph.add(L5.slabs[i]);if(i===SENS)L5.ph.add(L5.gl,L5.sens)}
L5.tube=art([-560,-280,640,470],tubeArt,{res:1.1,lift:34,sh:.7,x:432,y:822,z:26,rot:2,s:.92});L5.fore=art([600,540,660,960],deskArt,{res:.5,blur:8,shadow:0,lift:0,z:84});
L5.lab=art([700,1180,360,90],c=>{const x=776;cut(c,G.strip([[x-90,1224],[x+20,1224]],5),{color:'#ffe29a',to:'#a8701c',lift:3,rough:0});card(c,x,1188,268,72,16,'gold');word(c,'Dose sensor',x+134,1225,40,'#1d2f5e',{w:800})},{res:1.5,lift:14,z:16});L5.lab.from(t5.d+.3,{x:'+=40',a:0},.3,'back').to(t5.ph+.02,{a:0},.15,'lin');
L5.lb2=art([400,1236,340,96],c=>{card(c,416,1246,300,72,16,'gold');word(c,'Lab phantom',566,1283,42,'#1d2f5e',{w:800})},{res:1.5,lift:14,z:18});L5.lb2.from(t5.ph-.04,{y:'+=120',a:0},.34,'back');
const jaw=[PX[0]-52*PS,PX[1]+168*PS];
// beam: a pale cone from the tube through the jaw, level with the teeth, and out behind the head. Nothing points at the abdomen
L5.beam=S.dyn((c,t)=>{const k=Math.max(0,...[[t5.d-.02,1]].map(([a,h])=>t<a?0:h*Math.exp(-(t-a)*3.2)*Math.min(1,(t-a)/.05)));const q=.3+k*.7;c.save();c.globalCompositeOperation='screen';const g=c.createLinearGradient(484,0,650,0);g.addColorStop(0,`rgba(214,240,255,${.85*q})`);g.addColorStop(.6,`rgba(190,228,255,${.5*q})`);g.addColorStop(1,'rgba(180,220,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(484,800);c.lineTo(650,782);c.lineTo(650,882);c.lineTo(484,848);c.closePath();c.fill();c.restore()},{z:27});
// the little that scatters down the body, drawn as one hair-thin broken line to the sensor
L5.scat=S.dyn((c,t)=>{const lift=L5.slabs[SENS-1].get('y',t)*PS,a=[jaw[0]+30,jaw[1]+lift*1.2],b=[PX[0],PX[1]+SL[SENS]*PS],p=cr([a,[PX[0]+18,900+lift*.8],[PX[0]-34,1060+lift*.6],[PX[0]+10,1160+lift*.3],b],14),u=clamp((t-t5.d-.06)/.42);if(u<=0)return;const n=Math.max(2,Math.round(p.length*u));c.save();c.globalAlpha=.9;c.lineCap='round';c.strokeStyle='rgba(60,24,4,.35)';c.lineWidth=5;c.beginPath();p.slice(0,n).forEach(([x,y],i)=>i?c.lineTo(x+1,y+3):c.moveTo(x+1,y+3));c.stroke();c.setLineDash([3,11]);c.lineDashOffset=-t*60;c.strokeStyle='#fff2b8';c.lineWidth=3.4;c.beginPath();p.slice(0,n).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore()},{z:12});
L5.on=art([740,632,316,132],c=>{const g=G.rrect(764,656,268,84,8);cut(c,g,{color:'#ff8a4a',to:'#d8372a',lift:0,rough:.2});rad(c,898,690,150,'#ffe9a8',.8);word(c,'X-RAY ON',898,698,46,'#fffbe6',{w:800,press:0})},{res:1.4,shadow:0,lift:0,z:-189,a:0});L5.onG=S.glow({x:898,y:698,r:260,color:'#ff6a3a',a:0,z:-180});for(const[a,h]of[[t5.d-.04,.5]]){L5.on.to(a,{a:1},.05,'out').to(a+h,{a:0},.25,'io');L5.onG.to(a,{a:.6},.05,'out').to(a+h,{a:0},.25,'io')}
lab.add(L5.wall,L5.on,L5.onG,L5.ph,L5.tube,L5.beam,L5.scat,L5.lab,L5.lb2);
// on "phantom" the slabs lift apart from the abdomen up, one after another, and the gold sensor shows
for(let i=0;i<SENS;i++){const k=SENS-i;L5.slabs[i].to(t5.lab-.10+(SENS-1-i)*.014,{y:-(46+k*1.6)},.5,'back')}
L5.gl.to(t5.d+.42,{a:.9,s:1.2},.14,'out').to(t5.lab+.1,{a:.85,s:1.3},.3,'out');
L5.tube.to(t5.f-.3,{x:'+=16'},.4,'io').to(t5.d-.04,{x:'-=12'},.07,'out').to(t5.d+.05,{x:'+=12'},.35,'io');
// ================= b5b: the yearly limit as one plain bar from zero. 480 px = 1 mSv, so 1% is 4.8 px, and the dose is below that =================
const LB=1262,LH=480,LX=622,LW2=112,lim=S.group({}),L6={};
L6.card=art([540,600,620,860],c=>{card(c,560,628,560,820,26);rad(c,820,900,300,'#8fb4f6',.16);cut(c,G.rect(LX,LB,LW2,4),{color:'#9fb6d8',to:'#5f7aa6',lift:2,rough:.1});word(c,'0',LX-26,LB-4,34,'#cfe0fb',{w:700,press:0});hole(c,G.rrect(LX,LB-LH,LW2,LH,4),{color:'#16305f',to:'#0a1a3c',depth:7,rough:.1})},{res:1.1,lift:34,sh:.8});
L6.bar=art([LX-4,LB-LH-6,LW2+8,LH+10],c=>{const s=G.rect(LX+3,LB-LH+3,LW2-6,LH-3);cut(c,s,{color:'#dce8f7',to:'#93add0',lift:2,rough:.1});for(let i=1;i<10;i++)ln(c,[[LX+3,LB-i*LH/10],[LX+LW2-3,LB-i*LH/10]],'#4d6c9b',2,.55)},{res:1.4,lift:0,shadow:0});
L6.sl=S.dyn((c,t)=>{const a=prog(t,t5.sl-.08,.25,'out');if(a<=0)return;c.save();c.globalAlpha=a;c.fillStyle='#ffc93a';c.fillRect(LX,LB-LH*.009,LW2,LH*.009);c.strokeStyle='#ffd35a';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(LX+LW2,LB-2.2);c.lineTo(lerp(LX+LW2,LX+LW2+62,a),LB-2.2-52*a);c.stroke();c.fillStyle='#ffe29a';c.beginPath();c.arc(LX+LW2,LB-2.2,5,0,7);c.fill();c.globalCompositeOperation='screen';const g=c.createRadialGradient(LX+LW2/2,LB,0,LX+LW2/2,LB,120);g.addColorStop(0,'rgba(255,214,110,.55)');g.addColorStop(1,'rgba(255,214,110,0)');c.fillStyle=g;c.save();c.translate(0,LB);c.scale(1,.35);c.translate(0,-LB);c.fillRect(LX-90,LB-130,LW2+180,260);c.restore();c.restore()});
L6.n=art([730,1040,320,220],c=>{word(c,'<1%',898,1108,142,'#ffd35a',{w:800,press:0,ls:-4});word(c,'fetal dose',898,1196,44,'#fff3da',{w:700,press:0})},{res:1.4,lift:8,sh:.7});L6.n.from(t5.sl-.04,{s:.3,a:0},.36,'back');
L6.m=art([730,740,320,200],c=>{word(c,'1 mSv',898,796,92,'#fff3da',{w:800,press:0,ls:-2});word(c,'yearly',898,864,44,'#cfe0fb',{w:700,press:0});word(c,'public limit',898,912,44,'#cfe0fb',{w:700,press:0})},{res:1.4,lift:8,sh:.7});L6.m.to(t5.yr-.06,{s:1.08},.16,'out').to(t5.yr+.14,{s:1},.34,'io');
lim.add(L6.card,L6.bar,L6.sl,L6.n,L6.m);
// arches of one row, floor at y=0, 8 bays 130 wide
const BAY=102,BX=i=>304+i*BAY,AH=40;
const arcadeArt=(sd,top)=>c=>{const w=G.rect(-120,-420,1340,430);cut(c,w,{color:ARC.a,to:ARC.b,lift:0,rough:0,rim:0,paint:q=>{const r=rng(sd);for(let j=0;j<11;j++)for(let i=0;i<13;i++){const x=-120+i*112+(j%2)*56,y=-420+j*40;q.fillStyle=`rgba(${r()>.5?'220,234,255':'8,18,50'},${.05+r()*.08})`;q.fillRect(x+2,y+2,108,36);ln(q,[[x,y],[x+112,y]],'#10224e',1.4,.4)}}});
 for(let i=-3;i<8;i++){const x=BX(i),s=G.svg(`M${x-AH} 10 L${x-AH} -262 C${x-AH} -326 ${x+AH} -326 ${x+AH} -262 L${x+AH} 10Z`);cut(c,G.offset(s,7),{color:'#f3cf78',to:'#a06f22',lift:5,rough:.4});hole(c,s,{color:mix('#2d5199','#23447f',(i%2)*.6),to:'#0f1f48',depth:18,rough:.3,sh:.8,paint:q=>{ // garden beyond the arch
   q.fillStyle=lg(q,0,-360,0,0,[[0,'#4d79c4'],[.4,'#2f569f'],[.75,'#20407e'],[1,'#132a58']]);q.fillRect(x-60,-370,120,390);rad(q,x-20,-250,90,'#a9c8ff',.25)}});
  // capital and base of the column between bays
  const X=x+BAY/2;cut(c,G.rrect(X-13,-262,26,13,4),{color:'#f3cf78',to:'#a06f22',lift:3,rough:.3});cut(c,G.rrect(X-9,-249,18,239,3),{color:'#5c86d2',to:'#27478a',lift:4,rough:.3});ln(c,[[X-3,-245],[X-3,-16]],'#cfe0ff',2.2,.7);ln(c,[[X+4,-245],[X+4,-16]],'#0f2048',2.2,.45);cut(c,G.rrect(X-14,-14,28,16,3),{color:'#f3cf78',to:'#a06f22',lift:3,rough:.3})}
 rad(c,300,-300,460,'#a9c8ff',.2);rad(c,1160,-60,420,'#040a1c',.35)};
const FL1=905,BH=110,FL2=1300,WS6=.82;
const beamFr=c=>{const s=G.rect(-120,FL1,1340,BH);cut(c,s,{color:'#2d5199',to:'#142b60',lift:16,rough:.5});inner(c,s,0,-14,22,'rgba(4,10,30,.5)');inner(c,s,0,8,8,'rgba(200,220,255,.5)');for(const y of[FL1+11,FL1+BH-12]){ln(c,[[-120,y],[1220,y]],'#f0c96c',3,.95);ln(c,[[-120,y+2.6],[1220,y+2.6]],'#0a1838',1.6,.5)}for(let i=0;i<34;i++){const x=-110+i*40;for(const y of[FL1+BH-5])cut(c,G.rrect(x,y-4,24,9,3),{color:'#f0c96c',to:'#a06f22',lift:2,rough:.2})}
 const P=G.rrect(360,FL1+6,360,BH-16,12);plate(c,G.offset(P,6),{m:'gold',lift:6});hole(c,P,{color:'#16305f',to:'#0a1a3c',depth:9,rough:.2,sh:.8})};
// carved gold number: hollow with gold leaf inside
const carve=(c,t,x,y,z,w=800)=>{c.save();c.font=font(z,w);c.textAlign='center';c.textBaseline='alphabetic';c.letterSpacing='-2px';const Y=y+z*.36;c.fillStyle='rgba(2,8,28,.9)';c.fillText(t,x+2.4,Y+3);c.fillStyle='#7a3f1c';c.fillText(t,x-1.6,Y-2.2);const g=c.createLinearGradient(0,y-z*.4,0,y+z*.4);g.addColorStop(0,'#c98718');g.addColorStop(.45,'#ffd45e');g.addColorStop(1,'#f3b52e');c.fillStyle=g;c.fillText(t,x,Y);c.restore()};
const numArt=c=>carve(c,'1 in 8',540,FL1+BH/2+1,110);
const rowLab=(a,b)=>c=>{card(c,-118,-62,236,124,18);word(c,a,0,-22,40,'#fff3da',{w:800,press:0});word(c,b,0,24,40,'#fff3da',{w:800,press:0})};
const ledge=c=>{const s=G.rect(-120,0,1340,190);cut(c,s,{color:'#2d5199',to:'#0f2150',lift:14,rough:.4});inner(c,s,0,8,10,'rgba(200,220,255,.45)');cut(c,G.rect(-120,0,1340,7),{color:'#f3cf78',to:'#a06f22',lift:3,rough:.1});for(let i=0;i<34;i++)cut(c,G.rrect(-110+i*40,16,24,8,3),{color:'#f0c96c',to:'#a06f22',lift:2,rough:.2})};
const hedge=c=>{const r=rng(19);for(let i=0;i<30;i++){const x=-80+i*42,l=70+r()*70;for(let k=0;k<3;k++)leaf(c,x+r()*20,1500,l+60*k*.5,-24+k*24+(r()-.5)*20,{color:'#0e1c40',to:'#060d22',lift:3,vein:false})}};
const W1=[[0,0,0,0,0],[2,1,3,1,2],[1,3,1,2,1],[3,2,3,3,2],[1,5,2,4,0],[0,4,0,5,3],[2,2,4,6,1],[3,0,1,7,3]],W2=[[2,2,2,4,1],[0,1,1,6,0],[3,0,0,1,2],[1,1,4,2,3],[0,3,1,3,2],[2,0,3,0,0],[1,5,0,5,1],[3,2,2,7,0]],EARLY=3;
const nicheArt=c=>{const s=G.svg(`M${-AH} 4 L${-AH} -262 C${-AH} -326 ${AH} -326 ${AH} -262 L${AH} 4Z`);cut(c,s,{color:'#ffe08a',to:'#d08f22',lift:0,rough:.3,paint:q=>{foil(q,-60,-370,120,380,{a:.6,angle:-30});for(let i=0;i<26;i++){const a=i/26*TAU;ln(q,[[Math.cos(a)*46,-250+Math.sin(a)*46],[Math.cos(a)*260,-250+Math.sin(a)*260]],i%2?'#fff6d0':'#b5751a',i%2?5:3,.34)}rad(q,0,-250,120,'#fffbe0',.8)}});inner(c,s,10,16,18,'rgba(90,40,10,.6)')};
const mkW=(w,i,row,x)=>{const o={skin:w[0],hair:w[1],dress:w[3],seed:i*7+row,bib:row===0},bx=WBOX,g=S.group({x:BX(i)+x,y:row?FL2:FL1+2,z:row?14:10,s:WS6});g.w=art(bx,womanArt(o),{res:1.5,lift:14,sh:.6});g.add(g.w);if(i===EARLY){g.n=art([-56,-370,112,380],nicheArt,{res:1.2,shadow:0,lift:0,a:0,x:BX(i),y:row?FL2:FL1,z:-66});g.b=art(bx,womanArt({...o,born:true}),{res:1.6,lift:18,sh:.6,a:0});g.add(g.b)}return g};
const frz=S.group({}),L7={};
L7.top=art([-120,-420,1340,432],arcadeArt(3),{res:.95,shadow:0,lift:0,z:-70,y:FL1});L7.bot=art([-120,-420,1340,432],arcadeArt(8),{res:.95,shadow:0,lift:0,z:-70,y:FL2});L7.ledge=art([-120,-4,1340,200],ledge,{res:.8,lift:20,sh:.7,y:FL2,z:16});
L7.r1=W1.map((w,i)=>mkW(w,i,0,-8));L7.r2=W2.map((w,i)=>mkW(w,i,1,-8));
L7.beam=art([-120,FL1-10,1340,BH+24],beamFr,{res:1,lift:26,sh:.7,z:6});L7.num=art([340,FL1,400,BH],numArt,{res:1.5,shadow:0,lift:0,z:6});L7.l1=art([-126,-70,252,140],rowLab('dental','treatment'),{res:1.5,lift:16,sh:.7,x:128,y:FL1-150,z:22});L7.l2=art([-126,-70,252,140],rowLab('none','needed'),{res:1.5,lift:16,sh:.7,x:128,y:FL2-140,z:22});
L7.g1=S.glow({x:BX(EARLY)+4,y:FL1-150,r:200,color:'#ffd35a',a:0,z:8});L7.g2=S.glow({x:BX(EARLY)+4,y:FL2-150,r:200,color:'#ffd35a',a:0,z:12});L7.fore=art([-120,1290,1340,230],hedge,{res:.5,blur:7,shadow:0,lift:0,z:70});
frz.add(L7.top,L7.bot,L7.r1[EARLY].n,L7.r2[EARLY].n,L7.g1,...L7.r1,L7.beam,L7.num,L7.g2,L7.ledge,...L7.r2,L7.l1,L7.l2);
const t6={in:at('b6','in'),an:at('b6','analysis'),ab:at('b6','about'),one:at('b6','1'),w:at('b6','women'),dl:at('b6','delivered'),ea:at('b6','early'),tr:at('b6','treatment'),dn:at('b6','dental'),ne:at('b6','needed'),no:at('b6','none')};
// pop up from the floor, one after another
for(const[row,L]of[[0,L7.r1],[1,L7.r2]])L.forEach((g,i)=>{const t0=t6.in+.10+i*.075+row*.16;g.k.sy=[{t:-1e9,d:0,a:.02,b:.02,e:u=>u}];g.to(t0,{sy:1},.46,'back');
 const nod=(t,h=16)=>g.to(t,{y:'-='+h},.12,'out').to(t+.12,{y:'+='+h},.3,'bounce');
 if(row===0)nod(t6.dn+i*.045,15);else nod(t6.ne+.02+i*.045,15);
 if(i!==EARLY)g.w.to(t6.one,{shade:.26},.4,'io').to(t6.dl,{shade:.44},.35,'io').to(t6.dn-.1,{shade:.10},.4,'io');
 if(i===EARLY){g.n.to(t6.one-.04,{a:1},.22,'out');g.to(t6.one,{s:WS6*1.07,z:row?18:26},.34,'back').to(t6.dl+.1,{y:'-=14'},.22,'out').to(t6.ea,{y:'+=14'},.3,'io').to(t6.ea+.32,{y:'-=10'},.2,'out').to(t6.ea+.56,{y:'+=10'},.4,'bounce');g.w.to(t6.dl-.02+row*.08,{a:0},.12,'lin');g.b.to(t6.dl-.06+row*.08,{a:1},.10,'lin')}});
for(const g of[L7.g1,L7.g2])g.to(t6.one,{a:.55},.3,'out').to(t6.dl-.04,{a:1,s:1.25},.16,'out').to(t6.dl+.2,{a:.62,s:1.05},.5,'io');
L7.yr=art([340,FL1,400,BH],c=>carve(c,'2008',540,FL1+BH/2+1,102),{res:1.5,shadow:0,lift:0,z:6});L7.beam&&frz.add(L7.yr);frz.kids.splice(frz.kids.indexOf(L7.g2),0,frz.kids.splice(frz.kids.indexOf(L7.yr),1)[0]);L7.yr.from(at('b6','2008')-.1,{a:0,y:'+=20'},.25,'out').to(t6.one-.12,{a:0},.12,'lin');L7.num.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];L7.num.o.dir='right';L7.num.to(t6.one-.06,{wipe:1},.5,'io');for(const[n,t,i]of[[L7.l1,t6.dn-.05,0],[L7.l2,t6.ne-.05,1]]){n.from(t6.in+.3+i*.16,{x:'-=280'},.42,'back').to(t,{s:1.1},.14,'out').to(t+.16,{s:1},.34,'io')}
// ================= b7: anesthetic at the molar, and the two rates as plain bars from one zero. 80 px = 1 percentage point =================
// aspirating cartridge syringe: needle tip at 0,0, body straight up. Thumb ring, piston rod, finger grip, metal barrel with a window, glass carpule with stopper and solution, hub, long 27-gauge needle with its bevel
const syrArt=c=>{plate(c,G.svg('M-1 0 L-2.7 -15 L-2.7 -152 L2.7 -152 L2.7 -7Z'),{m:'steel',lift:3});ln(c,[[-.8,-16],[-.8,-150]],'#ffffff',1.1,.85);
 const hb=G.svg('M-8 -148 L-13 -190 L13 -190 L8 -148Z');cut(c,hb,{color:'#ffe072',to:'#c2921a',lift:5,rough:.15});inner(c,hb,2,3,3,'rgba(255,252,226,.9)');for(const x of[-5,0,5])ln(c,[[x*.7,-152],[x,-188]],'#8a6208',1.4,.5);
 plate(c,G.rrect(-19,-216,38,28,5),{m:'steel',lift:6});for(let i=0;i<4;i++)ln(c,[[-18,-210+i*6],[18,-208+i*6]],'#4a5d78',1.4,.6);
 const br=G.rrect(-37,-508,74,296,11);cut(c,br,{color:'#f4f8fc',to:'#7f93ab',lift:14,rough:.2,rim:1.3});inner(c,br,-9,-6,15,'rgba(30,50,84,.65)');inner(c,br,6,5,8,'rgba(255,255,255,.95)');
 hole(c,G.rrect(-25,-490,50,258,9),{color:'#5d7896',to:'#2a3e58',depth:7,rough:.1,sh:.8,paint:q=>{const g=G.rrect(-21,-486,42,250,6);cut(q,g,{color:'#f2faff',to:'#b4d6f2',lift:2,rough:.05,rim:0});
   cut(q,G.rect(-18,-430,36,182),{color:'#d4ecff',to:'#86bdea',lift:0,rough:0,rim:0});plate(q,G.rrect(-21,-252,42,17,3),{m:'steel',lift:2});
   const st=G.rrect(-18.5,-464,37,36,4);cut(q,st,{color:'#ec6258',to:'#9c2a2a',lift:2,rough:.1});for(const y of[-455,-446,-437])ln(q,[[-18,y],[18,y]],'#6e1418',1.6,.55);plate(q,G.rect(-5,-490,10,28),{m:'steel',lift:1});
   cut(q,G.rect(-21,-352,42,50),{color:'#ffffff',to:'#e2e9f0',lift:0,rough:0,rim:0,a:.9});q.fillStyle='#2f6fc0';q.fillRect(-21,-346,42,9);q.fillStyle='rgba(40,60,100,.55)';for(const y of[-330,-322,-314])q.fillRect(-15,y,26,3);
   ln(q,[[-13,-480],[-13,-242]],'#ffffff',4.5,.75);dot(q,8,-412,4,'#ffffff',.85);dot(q,10,-396,2.4,'#ffffff',.7)}});
 for(let i=0;i<5;i++)ln(c,[[25,-470+i*52],[36,-470+i*52]],'#42566f',2,.6);
 plate(c,G.rrect(-94,-534,188,32,15),{m:'steel',lift:12});plate(c,G.rrect(-7,-664,14,134,4),{m:'steel',lift:6});plate(c,[el(0,-712,50,54,50)[0],el(0,-712,31,35,40)[0]],{m:'steel',lift:12})};
const crp=S.group({}),L8={};const t7={c:at('b7','cohort'),no:at('b7','no'),sg:at('b7','significant'),mj:at('b7','major'),df:at('b7','defects'),an:at('b7','anesthetic'),of:at('b7','often'),rt:at('b7','root'),cn:at('b7','canals')};
const JX=400,JY=1000,JS=.84,TIP=[JX+(-123*TS)*JS,JY+(TY0-58*TS)*JS],SYR=-32,SYS=.8,AX7=[Math.sin(SYR*RAD),-Math.cos(SYR*RAD)];
L8.jaw=twin(L4.t,{lift:0,shadow:0,x:JX,y:JY,s:JS,z:-6});
L8.gp=art([-214,-520,428,1040],toothScene(false,'gp'),{res:1,lift:0,shadow:0,x:JX,y:JY,s:JS,z:-6});L8.gp.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];L8.gp.o.dir='up';L8.gg=S.glow({x:JX,y:1060,r:260,color:'#ff9a3c',a:0,z:-5});
const ZB=1246,PP=80,BXS=[728,926],BWD=130;
L8.card=art([570,600,600,860],c=>{card(c,590,630,560,830,26);word(c,'Major birth defects',824,684,42,'#fff3da',{w:800,press:0});word(c,'anesthetic',BXS[0],1286,36,'#ffe29a',{w:700,press:0});word(c,'none',BXS[1],1286,36,'#cfe0fb',{w:700,press:0});cut(c,G.rect(614,ZB,414,6),{color:'#f3cf78',to:'#a06f22',lift:3,rough:.1})},{res:1.2,lift:34,sh:.8,z:20});
const bar7=(i,v,a,b,k)=>{const n=art([BXS[i]-BWD/2-4,ZB-v*PP-4,BWD+8,v*PP+4],c=>{const s=G.rect(BXS[i]-BWD/2,ZB-v*PP,BWD,v*PP);cut(c,s,{color:a,to:b,lift:0,rough:.1});inner(c,s,5,7,8,'rgba(255,255,255,.7)');for(let q=1;q<v;q++)ln(c,[[BXS[i]-BWD/2,ZB-q*PP],[BXS[i]+BWD/2,ZB-q*PP]],k,1.6,.35)},{res:1.2,lift:12,z:21});n.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];n.o.dir='up';n.to(t7.c-.1,{wipe:1},.95,'soft');return n};
L8.b1=bar7(0,4.8,'#ffd766','#d99a26','#6b430d');L8.b2=bar7(1,3.3,'#dce8f7','#8fa9cc','#2c4672');
const val7=(i,v,k)=>{const y=ZB-v*PP-42;const n=art([BXS[i]-110,y-56,220,112],c=>word(c,v+'%',BXS[i],y,84,k,{w:800,press:0,ls:-3}),{res:1.5,lift:7,sh:.7,z:23});n.from(t7.no-.06,{y:'+=40',a:0},.34,'back');return n};
L8.n1=val7(0,4.8,'#ffd766');L8.n2=val7(1,3.3,'#e6effb');
L8.p=art([640,706,370,70],c=>{word(c,'P = .30, not significant',824,740,34,'#cfe0fb',{w:700,press:0})},{res:1.5,lift:5,sh:.5,z:23});L8.p.from(t7.sg-.08,{y:'-=24',a:0},.34,'back');
// periodontal ligament injection: the needle slides along the mesial root surface into the sulcus, about 30 degrees to the long axis, and a small pale-blue bleb spreads in the tissue
const tOut=t7.of-.44;
L8.syr=art([-110,-780,220,800],syrArt,{res:1.3,lift:28,sh:.6,x:TIP[0]+AX7[0]*14,y:TIP[1]+AX7[1]*14,rot:SYR,s:SYS,z:12});L8.syr.from(t7.c-.55,{x:'+='+AX7[0]*520,y:'+='+AX7[1]*520},.8,'soft').to(t7.an-.34,{x:'+='+AX7[0]*26,y:'+='+AX7[1]*26},.24,'out').to(t7.an-.06,{x:'-='+AX7[0]*44,y:'-='+AX7[1]*44},.24,'out').to(tOut,{x:'+='+AX7[0]*760,y:'+='+AX7[1]*760},.4,'in');
L8.num=S.dyn((c,t)=>{const u=prog(t,t7.an-.02,.8,'out')*(1-prog(t,t7.rt-.1,.5,'io'));if(u<=0)return;const R=12+30*u,x=TIP[0]+5,y=TIP[1]+24+6*u;c.save();c.translate(x,y);c.scale(.72,1.2);const g=c.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,`rgba(226,244,255,${.95*Math.min(1,u*2)})`);g.addColorStop(.55,`rgba(176,220,252,${.8*Math.min(1,u*2)})`);g.addColorStop(1,'rgba(150,205,250,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.restore()},{z:10});
L8.tag=art([-150,-70,300,140],c=>{card(c,-140,-58,280,116,18,'cream');word(c,'43%',0,-18,64,'#1d2f5e',{w:800});word(c,'endodontic',0,32,36,'#1d2f5e',{w:700})},{res:1.5,lift:16,x:164,y:704,s:.96,z:14});L8.tag.from(t7.of-.02,{y:'-=260'},.42,'back');
L8.bg=art([-160,440,1420,1040],c=>{c.fillStyle=lg(c,0,440,0,1480,[[0,'#2c4f96'],[.55,'#1f3c7c'],[1,'#16295a']]);c.fillRect(-160,440,1420,1040)},{res:.5,lift:0,shadow:0,z:-40});crp.add(L8.bg,L8.jaw,L8.gg,L8.gp,L8.num,L8.syr,L8.tag,L8.card,L8.b1,L8.b2,L8.n1,L8.n2,L8.p);
L8.gp.to(t7.rt-.05,{wipe:1},.7,'io');L8.gg.to(t7.rt,{a:.45},.3,'out').to(t7.cn+.25,{a:.2},.5,'io');
// ================= b8: all 210 pregnancies of the anesthetic cohort, 112 of them lit; then a randomized trial with nobody in its chairs =================
const t8={f:at('b8','first-trimester'),d:at('b8','data'),th:at('b8','thin'),n:at('b8','no'),tr:at('b8','trial'),rz:at('b8','randomized'),pr:at('b8','pregnancy')};
const cab=S.group({}),L9={},NC=21,NR=10,GX=47,GY=51,GY0=828,NALL=210,NLIT=112;
L9.wall=art([-160,500,1420,980],nightWall({w:1052,x:14,h:796}),{res:.7,shadow:0,lift:0,z:-60});
// one small pregnant figure in profile, 100 units tall, standing on y 0: head, bun, body with a clear belly, legs
const MBODY=loop([[1,-79],[-6,-76],[-9,-66],[-8,-50],[-10,-34],[-12,-10],[9,-10],[11,-24],[19,-34],[21,-45],[15,-56],[8,-64],[6,-74]],6),MHEAD=el(2,-89,8.6,9.6,18),MBUN=el(-8,-94,4.6,4.6,10),MLEG=[G.rrect(-9,-12,6.5,12,2),G.rrect(1,-12,6.5,12,2)];
const mini=(c,x,y,h,col,to,gold)=>{const s=h/100;c.save();c.translate(x,y);c.scale(s*1.45,s);c.fillStyle='rgba(3,8,24,.5)';for(const q of[MBODY,MHEAD]){c.save();c.translate(5,6);tr(c,q);c.fill();c.restore()}
 for(const q of[...MLEG,MBUN,MBODY,MHEAD]){c.fillStyle=lg(c,-14,-100,16,0,[[0,col],[1,to]]);tr(c,q);c.fill()}c.save();tr(c,MBODY);c.clip();rad(c,12,-46,13,gold?'#fff6d0':'#c7d6ee',gold?.85:.4);c.restore();c.save();tr(c,MHEAD);c.clip();rad(c,5,-93,7,gold?'#fff6d0':'#c7d6ee',gold?.7:.35);c.restore();c.restore()};
const cell=i=>[540+((i%NC)-(NC-1)/2)*GX-3,GY0+Math.floor(i/NC)*GY];
L9.all=art([20,GY0-60,1040,NR*GY+20],c=>{for(let i=0;i<NALL;i++){const[x,y]=cell(i);mini(c,x,y,47,'#7f95b9','#44577c',false)}},{res:1.6,lift:0,shadow:0,z:4});L9.all.o.dir='down';L9.all.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];L9.all.to(B.b8.t0-.2,{wipe:1},.5,'io');
L9.lit=art([20,GY0-60,1040,NR*GY+20],c=>{for(let i=0;i<NLIT;i++){const[x,y]=cell(i);mini(c,x,y,47,'#ffe08a','#d99a26',true)}},{res:1.6,lift:0,shadow:0,z:5});L9.lit.o.dir='down';L9.lit.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];L9.lit.to(t8.f-.1,{wipe:1},.7,'io');
L9.gl=S.glow({x:540,y:GY0+2.2*GY,r:520,color:'#ffd35a',a:0,z:3});L9.gl.to(t8.f,{a:.3},.5,'io').to(t8.th,{a:.12},.5,'io');
L9.n=art([40,620,1000,160],c=>{word(c,'112',60,694,132,'#ffd35a',{w:800,al:'left',press:0,ls:-4});word(c,'of 210 in the',300,664,52,'#fff3da',{w:800,al:'left',press:0});word(c,'first trimester',300,724,52,'#fff3da',{w:800,al:'left',press:0});word(c,'anesthetic',1016,668,38,'#cfe0fb',{w:700,al:'right',press:0});word(c,'cohort, 2015',1016,716,38,'#cfe0fb',{w:700,al:'right',press:0})},{res:1.4,lift:10,sh:.7,z:8});L9.n.from(t8.f-.16,{y:'-=60',a:0},.4,'back').to(t8.th-.04,{s:1.02},.14,'out').to(t8.th+.12,{s:1},.3,'io');
L9.lit.to(t8.th-.02,{a:.72},.3,'io');
cab.add(L9.wall,L9.gl,L9.all,L9.lit,L9.n);
// a dental chair from the side, floor on y 0, patient facing right: base, column, back, seat, leg rest, head rest, arm rest
const chairArt=c=>{plate(c,G.rrect(-62,-12,124,12,6),{m:'steel',lift:6});plate(c,G.svg('M-16 -12 L-11 -66 L11 -66 L16 -12Z'),{m:'steel',lift:5});
 const up=(p,w,k,to)=>{const g=G.strip(cr(p,8),w);cut(c,g,{color:k,to,lift:8,rough:.3});inner(c,g,3,4,5,'rgba(255,255,255,.5)');inner(c,g,-3,-4,6,'rgba(10,20,50,.45)')};
 cut(c,G.rrect(-64,-76,118,14,7),{color:'#dfe7f1',to:'#8497b0',lift:6,rough:.2});
 up([[-52,-86],[-84,-128],[-112,-176]],[24,20],'#6f9be6','#2f56a8');up([[-58,-84],[-10,-88],[44,-84]],[24,22],'#6f9be6','#2f56a8');up([[46,-82],[84,-70],[118,-46]],[20,16],'#6f9be6','#2f56a8');
 const hr=G.tf(G.rrect(-22,-11,44,22,10),{x:-122,y:-196,rot:58});cut(c,hr,{color:'#86adf0',to:'#3a62b4',lift:8,rough:.3});inner(c,hr,3,4,5,'rgba(255,255,255,.5)');
 plate(c,G.strip(cr([[-70,-112],[-30,-118],[8,-112]],6),[7,7]),{m:'steel',lift:6});plate(c,G.rect(4,-112,6,26),{m:'steel',lift:4})};
// the place nobody was randomized to: a pregnant woman in dashed outline, lying back in the chair
const ghost=c=>{const body=loop([[-116,-196],[-96,-206],[-70,-186],[-40,-170],[-8,-166],[10,-148],[4,-126],[-10,-112],[-44,-98],[-66,-104],[-92,-136],[-112,-170]],6),head=el(-130,-222,19,20,24),bun=el(-150,-230,9,9,14),leg=G.strip(cr([[-40,-104],[14,-112],[50,-104],[88,-86],[122,-62]],8),[20,17,14,12]),foot=loop([[116,-70],[136,-78],[140,-62],[124,-52]],4);
 c.lineCap=c.lineJoin='round';for(const q of[leg,body,head,bun,[foot]].map(q=>Array.isArray(q[0][0])?q:[q])){tr(c,q);c.fillStyle='rgba(190,214,255,.13)';c.fill();c.setLineDash([9,7]);c.strokeStyle='#e4eeff';c.lineWidth=3.4;tr(c,q);c.stroke()}c.setLineDash([]);ln(c,cr([[-78,-166],[-50,-142],[-22,-146]],6),'#e4eeff',3.2,.7)};
const emp=S.group({}),LE={};LE.wall=twin(L9.wall,{shadow:0,lift:0,z:-60});
const signArt=(lab,m)=>c=>{card(c,-150,-48,300,96,18,m);word(c,lab,0,0,lab.length>10?40:46,'#1d2f5e',{w:800});for(const x of[-128,128])dot(c,x,-30,5,'#1d2f5e',.5)};
const RY=[884,1128];
LE.arm=[['Root canal','gold'],['No treatment','steel']].map(([l,m],i)=>{const g=S.group({x:0,y:RY[i],z:4});
 g.add(art([30,-4,1020,30],c=>{const f=G.rrect(44,2,992,16,8);cut(c,f,{color:'#3d64b0',to:'#152a5c',lift:6,rough:.3});inner(c,f,2,3,4,'rgba(200,222,255,.6)')},{res:1,lift:8,sh:.6}));
 g.add(art([-160,-58,320,116],signArt(l,m),{res:1.3,lift:18,sh:.7,x:186,y:-118,rot:-1.5,s:.92}));
 for(let k=0;k<3;k++){const x=404+k*238;g.add(art([-150,-230,310,236],chairArt,{res:1.3,lift:14,sh:.6,x:x+40,y:2,s:.8}));const n=art([-176,-250,330,210],ghost,{res:1.4,lift:0,shadow:0,x:x+52,y:20,s:.8});n.to(t8.rz-.1+k*.07+i*.14,{a:.35},.12,'out').to(t8.rz+.06+k*.07+i*.14,{a:1},.3,'io');g.add(n)}
 g.from(t8.n-.2+i*.1,{y:'+=40'},.4,'soft');return g});
LE.arm[1].parts=null;
LE.n=art([120,1150,860,180],c=>{card(c,150,1170,780,140,26);word(c,'0',232,1242,132,'#ffd35a',{w:800,press:0});word(c,'randomized trials',306,1222,62,'#fff3da',{w:800,al:'left',press:0});word(c,'found',308,1278,42,'#cfe0fb',{w:700,al:'left',press:0})},{res:1.4,lift:16,sh:.7,z:12});LE.n.from(t8.rz-.05,{s:.4,a:0},.4,'back');
emp.add(LE.wall,...LE.arm,LE.n);
// ================= b9: the b1 woman, standing, as her weeks go by; the bottle, three tablets on a tray, and the two rules =================
const t9={i:at('b9','ibuprofen'),d:at('b9','different'),l:at('b9','limit'),ns:at('b9','nsaids'),t:at('b9','20'),a:at('b9','avoid'),af:at('b9','after'),th:at('b9','30')},tA={tr:at('b10','treat'),to:at('b10','tooth'),x:at('b10','x-rays'),ne:at('b10','need'),ch:at('b10','check'),w:at('b10','week'),bf:at('b10','before'),p:at('b10','prescribing')};
const whl=S.group({}),LW={};LW.wall=art([-160,500,1420,980],nightWall({w:380,x:14,h:800}),{res:.8,shadow:0,lift:0,z:-100});
const WX=176,W9S=2.8,W9Y=1660,wk=[.34,.66,1.05].map(k=>art(WBOX,womanArt({skin:0,hair:0,dress:0,seed:5,k,pearls:true,flower:true}),{res:2.6,lift:24,sh:.6}));
LW.w=S.group({x:WX,y:W9Y,s:W9S,z:6});LW.w.add(...wk);wk[1].k.a=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];wk[2].k.a=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];
const grow=(i,t)=>{wk[i].to(t,{a:1},.22,'lin');wk[i-1].to(t+.2,{a:0},.16,'lin');LW.w.to(t,{s:W9S*1.025},.14,'out').to(t+.16,{s:W9S},.34,'io')};grow(1,t9.t-.06);grow(2,t9.th-.06);
LW.gl=S.glow({x:WX+110,y:W9Y-560*FS*W9S,r:210,color:'#ffd35a',a:0,z:4});for(const t of[t9.t,t9.th])LW.gl.to(t-.05,{a:.8,s:1.15},.2,'out').to(t+.35,{a:.25,s:1},.6,'io');
const TRY=[742,980];
LW.bot=K.pillBottle(S,{x:TRY[0],y:TRY[1]-44,s:.78,z:8,label:'IBUPROFEN',sub:'NSAID',color:'#e08a2c'});
// tray: navy with a gold rim. Tablets: the oblong film-coated tablet of the bottle, never a disc
LW.tray=art([-260,-56,520,112],c=>{const s=G.rrect(-240,-36,480,72,32);cut(c,G.offset(s,8),{color:'#f6d57e',to:'#a06f22',lift:12,rough:.2});hole(c,s,{color:'#234584',to:'#0e2050',depth:9,rough:.1,sh:.8});inner(c,s,5,7,8,'rgba(200,220,255,.4)')},{res:1.4,lift:16,sh:.7,x:TRY[0],y:TRY[1],z:8});
const tabArt=grey=>c=>{const s=G.rrect(-56,-24,112,48,24),k=grey?['#d3d8df','#7f8996','rgba(40,48,62,.55)']:['#f0a468','#a9561f','rgba(96,36,8,.55)'];cut(c,s,{color:k[0],to:k[1],lift:9,rough:.12});inner(c,s,-6,-9,15,k[2]);inner(c,s,5,7,7,'rgba(255,246,230,.9)');ln(c,[[-34,-11],[26,-12]],'#ffffff',5,grey?.4:.5);ln(c,[[1.4,-15],[1.4,16]],'rgba(255,255,255,.45)',2);ln(c,[[0,-16],[0,16]],k[2],2.2);
 if(grey){const b=G.tf(G.rrect(-84,-5.5,168,11,5.5),{rot:-28});cut(c,b,{color:'#f0564c',to:'#a3222e',lift:5,rough:.1});inner(c,b,2,2,3,'rgba(255,226,220,.7)')}};
const TBX=[-146,0,146],tabs=TBX.map((dx,i)=>{const n=art([-66,-34,132,68],tabArt(false),{res:1.6,lift:12,sh:.7,x:TRY[0]+dx,y:TRY[1]-5,rot:[-7,3,9][i],z:9});n.from(t9.i-.1+i*.12,{x:TRY[0],y:TRY[1]-330,s:.4,rot:-160},.46,'soft');return n});
LW.tabG=art([-96,-60,192,120],tabArt(true),{res:1.6,lift:12,sh:.7,x:TRY[0],y:TRY[1]-5,rot:3,z:9});LW.tabG.from(t9.a-.04,{a:0},.22,'lin').to(t9.th-.05,{s:1.14},.13,'out').to(t9.th+.1,{s:1},.3,'io');tabs[1].to(t9.a+.2,{a:0},.1,'lin');
// limit: two of the three go back into the bottle. avoid: the last one greys, a thin red bar through it, and the cap goes on
for(const[i,d]of[[0,0],[2,.1]])tabs[i].to(t9.l+.02+d,{x:TRY[0],y:TRY[1]-390,rot:90,s:.8},.3,'out').to(t9.l+.32+d,{y:TRY[1]-300,a:0,s:.5},.18,'in');
{const cp=LW.bot.parts.cap;cp.set(-1e8,{x:92,y:-50,rot:24}).to(t9.a+.12,{x:0,y:0,rot:0},.34,'bounce')}
const rowArt=(pre,num,m,ink,w)=>c=>{card(c,-300,-68,600,136,24,m);word(c,pre,-232,4,40,ink,{w:700,press:0});word(c,num,-112,0,118,ink,{w:800,press:m==='red'?0:.4,ls:-3});word(c,'weeks',22,4,40,ink,{w:700,press:0});word(c,w,186,-20,70,ink,{w:800,press:0});word(c,'NSAIDs',186,36,40,ink,{w:700,press:0})};
const RUL=[['from','20','yellow','#2a1d05','Limit'],['after','30','red','#fff6ec','Avoid']];
LW.r=RUL.map(([pre,n,m,k,w],i)=>{const t=i?t9.a:t9.l,g=art([-312,-80,624,164],rowArt(pre,n,m,k,w),{res:1.3,lift:20,sh:.7,x:742,y:i?1246:1100,z:14});g.from(t-.1,{x:'+=720'},.42,'back');const tn=i?t9.th:t9.t;g.to(tn-.06,{s:1.05},.13,'out').to(tn+.1,{s:1},.3,'io');return g});
whl.add(LW.wall,LW.gl,LW.w,LW.bot,LW.tray,...tabs,LW.tabG,...LW.r);
// ================= b10: back to her. The b1 picture again: her profile, the calm baby, and the same molar, now filled; its film; the two rules =================
const tX=B.b10.t0-.40,FC={x:226,y:-150,s:.69},finB=S.group({}),finF=S.group({}),LF={};
LF.wall=twin(LW.wall,{shadow:0,lift:0,z:-100});finB.add(LF.wall);
const MC=[500,842],MS=1.44;
LF.tx=mkTx({x:MC[0],y:MC[1],s:MS,z:10,done:true},t=>null);LF.tx.parts.pulp.k.a=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];LF.tx.parts.gp.to(tA.tr+.02,{wipe:1},.7,'io');LF.tx.parts.top.to(tA.to+.2,{a:1},.18,'out');LF.tx.to(tA.to+.26,{s:MS*1.04},.13,'out').to(tA.to+.4,{s:MS},.3,'io');
LF.film=twin(filmDone,{x:884,y:786,s:.312,rot:1.5,lift:26,sh:.7,z:11});LF.film.from(tA.x-.22,{x:'+=470',rot:16},.44,'soft');LF.fl=S.glow({x:884,y:786,r:300,color:'#dff0ff',a:0,z:12});LF.fl.to(tA.x+.1,{a:.8},.06,'out').to(tA.x+.18,{a:0},.45,'io');
const rowS=(pre,num,m,ink,w)=>c=>{card(c,-178,-66,356,132,22,m);word(c,pre,-150,-22,34,ink,{w:700,press:0,al:'left'});word(c,num,-14,-24,84,ink,{w:800,press:m==='red'?0:.4,ls:-2});word(c,'weeks',46,-22,34,ink,{w:700,press:0,al:'left'});word(c,w+' NSAIDs',0,32,42,ink,{w:800,press:0})};
LF.r=RUL.map(([pre,n,m,k,w],i)=>{const g=art([-190,-78,380,160],rowS(pre,n,m,k,w),{res:1.4,lift:20,sh:.7,x:884,y:i?1236:1090,z:14});const tb=i?tA.p:tA.w;g.to(tb-.04,{s:1.07},.14,'out').to(tb+.14,{s:1},.34,'io');return g});
finF.add(LF.tx,LF.film,LF.fl,...LF.r);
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
// b9 > b10: one gold edge again, and behind it her portrait, smaller, with the finished work round it
{const t0=tX,d=.52,X=t=>lerp(1130,-60,prog(t,t0,d,'io')),path=(c,t)=>{const x=t>t0+d?-90:X(t);c.rect(x,-9,1300,1940)};
 stage(finB,{order:19,t0,path});stage(mom,{order:19.2,t0,path});stage(finF,{order:19.4,t0,path});
 mom.cam.set(-1e8,{x:FC.x-300,y:FC.y,s:FC.s}).to(t0,{x:FC.x},d,'io');finB.cam.set(-1e8,{x:-300}).to(t0,{x:0},d,'io');finF.cam.set(-1e8,{x:-300}).to(t0,{x:0},d,'io');
 mom.set(t0-.06,{a:1});for(const n of[MP.wall,MP.lamp,MP.shine,MP.beam,tx1,lead])n.set(t0-.08,{a:0});
 BB.halo.to(tA.w-.06,{a:1,s:1.2},.2,'out').to(tA.w+.4,{a:.5,s:1},.7,'io');
 S.dyn((c,t)=>{const x=X(t);c.save();c.setTransform(1,0,0,1,0,0);let k=c.createLinearGradient(x-70,0,x,0);k.addColorStop(0,'rgba(3,8,24,0)');k.addColorStop(1,'rgba(3,8,24,.55)');c.fillStyle=k;c.fillRect(x-70,440,70,1010);k=c.createLinearGradient(x,0,x+16,0);[[0,'#a8762a'],[.35,'#ffe9ac'],[1,'#b57a22']].forEach(([o,v])=>k.addColorStop(o,v));c.fillStyle=k;c.fillRect(x,440,14,1010);c.restore()},{t0,t1:t0+d,order:19.6})}
S.sfx(tUn,'flip',.6).sfx(tUn+.42,'whoosh',.6).sfx(t5.d,'tick',.8).sfx(t5.lab-.05,'slide',.5).sfx(tCd,'slide',.6).sfx(tS5,'pop',.6).sfx(t5.yr,'slide',.5).sfx(tPg+.04,'slide',.9);
S.sfx(t6.in+.2,'pop',.5).sfx(t6.one,'tap',.8).sfx(t6.dl,'pop',.6).sfx(t6.dn,'tick',.5).sfx(t6.ne,'tick',.5).sfx(tT7,'slide',.8).sfx(t7.c-.1,'slide',.6).sfx(t7.no,'pop',.6).sfx(t7.sg,'tap',.6).sfx(t7.an,'slide',.4).sfx(t7.of,'tap',.5).sfx(t7.rt,'whoosh',.4);
S.sfx(B.b8.t0-.36,'slide',.8).sfx(t8.f,'pop',.5).sfx(t8.n-.24,'slide',.8).sfx(t8.rz,'thud',.6).sfx(B.b9.t0-.34,'slide',.8).sfx(t9.i+.1,'drop',.6).sfx(t9.l,'slide',.6).sfx(t9.t,'tick',.6).sfx(t9.a,'slide',.7).sfx(t9.th,'thud',.8);
S.sfx(tX,'whoosh',.7).sfx(tA.to+.25,'tap',.6).sfx(tA.x,'snip',.7).sfx(tA.w,'tap',.7).sfx(tA.p,'tap',.8);
};
