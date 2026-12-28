// 22 Root canal while pregnant. Twelve cut-paper pictures: two windows in one body (the sore molar, the calm baby), and the evidence between them.
// The belly rim is a 40-week dial: week w sits at (w-20)*4.5 degrees from straight up. The same dial fills the stage in the ibuprofen beat.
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
 S.dyn((c,t)=>{const q=r(t);if(q<4)return;c.save();c.setTransform(1,0,0,1,0,0);for(const[w,k,o]of[[46,'rgba(3,8,24,.20)',-10],[30,'rgba(3,8,24,.30)',-4],[24,'#0f2a3b',12],[9,'#e9c065',3]]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(x,y,Math.max(1,q+o),0,7);c.stroke()}c.restore()},{t0,t1:t0+d,order:order+.5});return g};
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
// ================= the belly: a stack of cut sheets that is also the 40-week dial. Units: rim radius 470, centre 0,0 =================
const deg=w=>(w-20)*4.5,pol=(a,r)=>[r*Math.sin(a*RAD),-r*Math.cos(a*RAD)];
const RO=470,RI=412,CAV=[0,-108,304,230]; // cavity: x, y, rx, ry
const shell=(k,n=150)=>{const p=[];for(let i=0;i<n;i++){const a=i/n*TAU,x=Math.cos(a),y=Math.sin(a);p.push([lerp(RI*x,CAV[0]+CAV[2]*x,k),lerp(RI*y,CAV[1]+CAV[3]*y,k)])}return p};
const ringS=(k0,k1)=>[shell(k0),shell(k1)];
const sect=(r0,r1,w0,w1)=>{const p=[],n=Math.max(3,Math.round(Math.abs(w1-w0)*2));for(let i=0;i<=n;i++)p.push(pol(deg(lerp(w0,w1,i/n)),r1));for(let i=n;i>=0;i--)p.push(pol(deg(lerp(w0,w1,i/n)),r0));return[p]};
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
// the stack of rings, from the membrane up to the dial; the middle stays open
const dialNums=(c,ink='#24345f')=>{for(let w=0;w<=40;w++){const a=deg(w),L=w%5?13:24;if(w%10===0)continue;lines(c,[[pol(a,RO-8),pol(a,RO-8-L)]],{color:ink,w:w%5?3.2:5.4,a:w%5?.75:1,emboss:.5})}[0,10,20,30,40].forEach(w=>{const a=deg(w),[x,y]=pol(a,(RO+RI)/2-1);word(c,String(w),x,y,w%20?42:42,ink,{w:800,rot:a})})};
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
 // the dial
 const s=[el(0,0,RO,RO,180)[0],el(0,0,RI,RI,180)[0]];cut(c,s,{color:'#fbf1dc',to:'#dcc79c',lift:15,rough:.8,sh:.65,paint:q=>{const g=q.createRadialGradient(0,0,RI,0,0,RO);g.addColorStop(0,'rgba(120,80,30,.32)');g.addColorStop(.16,'rgba(120,80,30,0)');g.addColorStop(.86,'rgba(255,255,255,.0)');g.addColorStop(1,'rgba(120,80,30,.28)');q.fillStyle=g;q.fillRect(-RO,-RO,2*RO,2*RO);dialNums(q)}});
 const gold=R=>{const q=[el(0,0,R+3.4,R+3.4,180)[0],el(0,0,R-3.4,R-3.4,180)[0]];cut(c,q,{color:'#ffdf8e',to:'#a8701c',lift:3,rough:.2})};gold(RO-1);gold(RI+2)};
const mkBelly=(o={})=>{const res=o.res||1,g=S.group({x:o.x,y:o.y,s:o.s||1}),b={};
 b.cav=art([-420,-460,840,860],cavityArt,{res:res*.8,shadow:0,lift:0});b.halo=S.glow({x:0,y:-112,r:300,color:'#ffc56a',a:.5});
 b.cord=art([-320,-370,560,470],cordArt,{res,lift:10,sh:.5});b.cord.sway({y:3,rot:.5,period:6.1});
 b.baby=mkBaby({x:-4,y:-114,s:.93,res});b.rings=art([-490,-490,980,980],ringsArt,{res,lift:18,sh:.75});
 g.add(b.cav,b.halo,b.cord,b.baby,b.rings);g.parts=b;return g};
// ================= the mother: portrait in stage coordinates (1080 x 860), head in its own units =================
const WL={a:'#2b6478',b:'#1c485c',c:'#10303f'},SW={hi:'#f7cba4',mid:'#e8aa80',lo:'#bf7452',ink:'#6d3228'},HR={a:'#8a4d33',b:'#5e3024',c:'#371a18'},DR={a:'#5470d2',b:'#3a4fae',c:'#232f72'};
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
const JW=[42,138,64]; // the window in her jaw: x, y, radius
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
 // the window in the jaw: skin, muscle and bone cut back in steps
 const[wx,wy,wr]=JW;[[1,'#f3b78e','#c67b58',9],[.90,'#d25a5c','#94303f',8],[.79,'#f0dcb4','#cfa971',8]].forEach(([k,a,b,l],i)=>{const s=[el(wx,wy,wr*k*1.02,wr*k,70)[0]];if(i===0){cut(c,[el(wx,wy,wr*1.14,wr*1.12,70)[0],s[0]],{color:'#ffd9b4',to:'#dc9c76',lift:4,rough:.5})}hole(c,s,{color:a,to:b,depth:l,rough:.5,sh:.7})});
 // inside: spongy bone, gum and the crowns of the two neighbours
 const W0=[el(wx,wy,wr*.70,wr*.69,70)[0]];hole(c,W0,{color:'#6d2b2c',to:'#3a1420',depth:9,rough:.4,paint:q=>{const bn=[[...cr([[wx-80,wy+4],[wx-32,wy-2],[wx,wy+4],[wx+32,wy-2],[wx+80,wy+4]],8),[wx+80,wy+90],[wx-80,wy+90]]];cut(q,bn,{color:'#f1d9a6',to:'#c9995a',lift:4,rough:.6});trabecle(q,bn,{seed:7,pitch:15,open:.75});
  for(const d of[-1,1]){const t={x:wx+d*56,y:wy+6,s:.142};cut(q,G.tf(G.svg(D.lowerMolar),t),{color:'#fffaf0',to:'#dccba8',lift:4,rough:.1})}
  cut(q,[[...cr([[wx-80,wy-16],[wx-40,wy-22],[wx-18,wy-8],[wx,wy-7],[wx+18,wy-8],[wx+40,wy-22],[wx+80,wy-16]],8),...cr([[wx+80,wy+6],[wx+30,wy+2],[wx,wy+9],[wx-30,wy+2],[wx-80,wy+6]],8)]],{color:'#f0878a',to:'#b9485a',lift:3,rough:.4})}})};
const earArt=c=>{const s=G.svg('M-16 -26 C6 -36 26 -18 22 8 C19 28 6 38 2 52 C-2 64 -18 62 -20 48 C-22 32 -30 20 -32 0 C-33 -14 -28 -22 -16 -26Z');cut(c,s,{color:SW.hi,to:SW.lo,lift:7,rough:.15});inner(c,s,-5,-6,11,'rgba(140,56,40,.55)');inner(c,s,3,4,6,'rgba(255,244,224,.7)');lines(c,[cr([[-20,-12],[-4,-22],[11,-10],[10,8],[-1,22],[-9,20],[-6,6],[-16,0]],8)],{color:'#8d4030',w:4.2,a:.6,taper:.5,emboss:.5});dot(c,-10,56,3.4,'#ffe7a8');blossom(c,-10,66,11,{color:'#ffe7ae',to:'#c98f2e',heart:'#fff6dc',lift:3,two:false})};
const hairArt=c=>{const n=11;for(let i=n-1;i>=0;i--){const u0=i/n,u1=Math.min(1,(i+1.35)/n),a=[],b=[];for(let j=0;j<=26;j++){const v=j/26,w=Math.sin(v*6+i*1.7)*.012*(v>.1?1:0);a.push(strand(clamp(u0+w),v));b.unshift(strand(clamp(u1+w*.6),v))}
  const k=mix(HR.a,HR.b,((i*5)%4)/3.6);cut(c,[[...a,...b]],{color:mix(k,'#ffffff',.05),to:HR.c,lift:6,rough:.35,sh:.6,paint:q=>{for(let j=1;j<7;j++){const u=lerp(u0,u1,j/7),p=[];for(let z=0;z<=20;z++)p.push(strand(clamp(u+Math.sin(z*.3+j)*.004),z/20));ln(q,p,j%3===1?'#d69a68':'#260f10',j%3===1?1.8:1.5,j%3===1?.5:.42)}}})}
 // blossoms pinned above the bun
 [[-150,-18,31,'#f6e9d8',10],[-186,-66,24,'#f2c9bf',30],[-120,34,19,'#f2c9bf',52]].forEach(([x,y,r,k,a])=>blossom(c,x,y,r,{color:k,to:mix(k,'pulp',.32),heart:'#f0b63f',rot:a,lift:7}));leaf(c,-172,-28,46,-98,{color:'#5fa08c'});leaf(c,-128,2,36,120,{color:'#4d8f80'})};
// the sore molar, its own sheet so that it can throb and be treated
const sore=(o={})=>c=>{const f=q=>G.tf(G.svg(q),{s:.158}),r=o.done;
 cut(c,f(D.lowerMolar),{color:'#fffdf4',to:'#e4d3ae',lift:4,rough:.1,sh:.6});cut(c,f(D.lowerMolarDentin),{color:r?'#f7dfa6':'#f7cf9a',to:r?'#dcae62':'#d98e5e',lift:2.4,rough:.1});cut(c,f(D.lowerMolarPulp),{color:r?'#ff9a4d':'#ff4a44',to:r?'#e46f1e':'#b3122a',lift:1.6,rough:.05});if(r)cut(c,G.rrect(-15,-46,30,16,5),{color:'#ffffff',to:'#d5e2f2',lift:2,rough:.1})};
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
const tagArt=c=>{const s=G.svg('M-128 -40 L-92 -76 L112 -76 Q124 -76 124 -64 L124 64 Q124 76 112 76 L-92 76 L-128 40Z');cut(c,s,{color:'#fff6e2',to:'#e6cf9f',lift:12,rough:.6});inner(c,s,-8,-10,20,'rgba(140,90,30,.4)');inner(c,s,4,5,6,'rgba(255,255,255,.9)');c.save();c.strokeStyle='#cf3b37';c.lineWidth=5;c.lineJoin='round';c.beginPath();c.moveTo(-112,-34);c.lineTo(-84,-62);c.lineTo(110,-62);c.lineTo(110,62);c.lineTo(-84,62);c.lineTo(-112,34);c.closePath();c.stroke();c.restore();
 plate(c,[el(-92,0,17,17,30)[0],el(-92,0,8,8,20)[0]],{lift:3});word(c,'Wait',18,26,86,'#24345f',{w:800})};
// the same tag, torn in two along a ragged line
const TEAR=[[14,-92],[2,-70],[16,-54],[4,-36],[20,-16],[8,2],[24,20],[10,40],[22,58],[12,76],[22,96]];
const tagHalf=side=>c=>{const k=side<0?[...TEAR,[-160,96],[-160,-96]]:[...TEAR,[160,96],[160,-96]],W=createCanvas(700,460),q=W.getContext('2d');const m=c.getTransform(),r=Math.hypot(m.a,m.b)||1;q.scale(2.4,2.4);q.translate(145,95);tagArt(q);q.globalCompositeOperation='destination-in';tr(q,[k]);q.fill();q.globalCompositeOperation='source-atop';ln(q,TEAR.map(([x,y])=>[x+side*2.5,y]),'#fffdf6',11,1);ln(q,TEAR.map(([x,y],i)=>[x+side*(6+(i%2)*2),y]),'#cdb68a',1.6,.8);c.drawImage(W,-145,-95,700/2.4,460/2.4)};
// foreground leaves, out of focus
const foreArt=c=>{for(const[p,L,k]of[[[[1150,1470],[1080,1330],[1050,1180]],150,'#0c2230'],[[[980,1500],[1010,1420],[1070,1340]],120,'#091a26'],[[[-70,1500],[-30,1400],[20,1330]],110,'#091a26']])sprig(c,p,{n:4,L,color:k,seed:7,lift:10,w:.42})};
const HP=[166,792,1.5,13]; // head: x, y, scale, tilt
const headPt=(x,y)=>{const a=HP[3]*RAD;return[HP[0]+HP[2]*(x*Math.cos(a)-y*Math.sin(a)),HP[1]+HP[2]*(x*Math.sin(a)+y*Math.cos(a))]};
const mkMother=()=>{const g=S.group({}),p={};
 p.wall=art([-120,430,1340,1010],wallArt(),{res:.9,shadow:0,lift:0,z:-190});p.lamp=art([-240,-270,480,380],lampArt,{res:1.2,lift:34,sh:.5,x:872,y:712,rot:-11,z:-70});p.shine=S.glow({x:868,y:716,r:250,color:'#ffe2a0',a:.5,z:-68});p.beam=light([-60,520,1300,860],beamDraw,{z:-60,blur:34,pulse:t=>.92+.08*Math.sin(t*2.1)});
 p.back=art([-330,-60,420,470],headBack,{res:1.5,lift:20});p.bust=art([-150,1170,600,320],bustArt,{res:1.2,lift:20});p.chain=art([-120,1096,280,190],chainArt,{res:1.3,lift:5});
 p.cloth=art([350,820,870,720],bellyCloth,{res:1.1,lift:26,sh:.6});p.belly=mkBelly({x:770,y:1215,s:330/470,res:1});
 p.face=art([-160,-260,360,500],headArt,{res:1.7,lift:18});p.hair=art([-260,-260,370,400],hairArt,{res:1.6,lift:9});p.ear=art([-50,-50,90,140],earArt,{res:1.8,lift:6,x:-22,y:24});
 p.sore=art([-40,-60,80,120],sore(),{res:3,lift:4,x:JW[0],y:JW[1]});p.ache=S.glow({x:JW[0],y:JW[1]-8,r:66,color:'#ff3b30',a:.55});
 p.head=S.group({x:HP[0],y:HP[1],s:HP[2],rot:HP[3]});p.head.add(p.back,p.face,p.ear,p.hair,p.sore,p.ache);p.head.sway({rot:.7,y:2,period:6.8});
 p.hand=art([-330,-120,580,290],handArt,{res:1.2,lift:20,x:398,y:1352,s:.94,rot:-27,z:26});p.hand.sway({rot:.8,y:2,period:5.6,phase:.3});
 p.tag=art([-140,-90,280,180],tagArt,{res:1.3,lift:20,x:604,y:884,rot:-26,z:24});p.fore=art([-120,1080,1340,460],foreArt,{res:.5,blur:7,lift:0,shadow:0,z:80});
 g.add(p.wall,p.lamp,p.shine,p.beam,p.cloth,p.belly,p.head,p.bust,p.chain,p.hand,p.tag,p.fore);g.parts=p;return g};
// ================= b1: two windows in one body. b2 first half: any trimester =================
const mom=stage(mkMother(),{order:1}),MP=mom.parts,cm=mom.cam,tPreg=at('b1','pregnant'),tRoot=at('b1','root'),tCan=at('b1','canal'),tSnip=at('b1',"doesn't")+.12,tWait=at('b1','wait');
const LIP=headPt(140,135);
// the string: tied round the tooth, out between her lips, slack, up to the tag
const inWin=S.dyn((c,t)=>{const y=-13;c.save();cordLine(c,cr([[-15,y],[0,y+4.5],[15,y+.5],[30,y+1],[46,y+5]],8),3.4,'#d8433c','#ffe9dc');c.restore()},{x:JW[0],y:JW[1]});MP.head.add(inWin);
const tagHalves=[-1,1].map(d=>{const n=art([-145,-95,292,192],tagHalf(d),{res:1.3,lift:20,x:604,y:884,rot:-26,z:24});n.t0=tSnip;return n});
const holeAt=t=>{const g=t<tSnip?MP.tag:tagHalves[0],a=g.get('rot',t)*RAD,s=g.get('s',t);return[g.get('x',t)-92*s*Math.cos(a),g.get('y',t)-92*s*Math.sin(a)]};
const string=S.dyn((c,t)=>{const b=holeAt(t),k=prog(t,tSnip+.16,.34,'in'),h=holeAt(Math.max(tSnip,t-.13)),a=[lerp(LIP[0],h[0]-60,k),lerp(LIP[1],h[1]-90,k)],sg=(74+5*Math.sin(t*1.7))*(1-.7*prog(t,tSnip,.3)),p=[];for(let i=0;i<=26;i++){const u=i/26,w=Math.sin(u*Math.PI);p.push([lerp(a[0],b[0],u)-w*6+Math.sin(u*9+t*8)*10*k*w,lerp(a[1],b[1],u)+w*sg])}cordLine(c,p,8.6,'#d8433c','#ffe9dc')},{z:22,t1:tSnip+1.1});
inWin.exit(tSnip+.18,{a:0,x:JW[0]+30},.2,'in');
mom.add(string,...tagHalves);{const k=mom.kids,mv=(n,before)=>{k.splice(k.indexOf(n),1);k.splice(k.indexOf(before),0,n)};mv(string,MP.tag);tagHalves.forEach(n=>mv(n,MP.fore))}
// words: the belly answers "pregnant", the tooth answers "root canal"
const BB=MP.belly.parts,by=BB.baby.parts;
BB.halo.to(tPreg-.08,{a:.95,s:1.16},.3,'out').to(tPreg+.4,{a:.5,s:1},.9,'io');by.arm.to(tPreg-.04,{rot:5},.34,'soft').to(tPreg+.5,{rot:0},.7,'io');by.leg.to(tPreg+.06,{rot:-4},.32,'soft').to(tPreg+.55,{rot:0},.7,'io');BB.baby.to(tPreg-.05,{s:.955},.32,'soft').to(tPreg+.45,{s:.93},.7,'io');
const sweep=S.dyn((c,t)=>{const u=prog(t,tPreg-.05,.95,'io');if(u<=0||u>=1)return;c.globalCompositeOperation='screen';const a0=deg(-4+48*u);for(let i=0;i<16;i++){const a=(a0-i*2.6-90)*RAD;c.strokeStyle=`rgba(255,206,110,${.5*(1-i/16)*Math.sin(u*Math.PI)})`;c.lineWidth=(RO-RI)*.9;c.beginPath();c.arc(0,0,(RO+RI)/2,a-.05,a);c.stroke()}});MP.belly.add(sweep);
const ache=(t,w)=>{for(const[k,q]of[[0,1],[.36,1]])MP.sore.to(t+k,{s:1.13},.11,'out').to(t+k+.11,{s:1},.24,'io');MP.ache.to(t,{a:1,s:1.35},.12,'out').to(t+.5,{a:.55,s:1},.5,'io')};ache(tRoot,1);ache(tRoot+.74,1);
const rings=S.dyn((c,t)=>{for(let i=0;i<4;i++){const u=clamp((t-tRoot-i*.27)/.75);if(u<=0||u>=1)continue;c.strokeStyle=`rgba(255,74,60,${.75*(1-u)})`;c.lineWidth=5.5*(1-u)+1;c.beginPath();c.arc(0,0,JW[2]*(1.12+u*.62),0,7);c.stroke()}},{x:JW[0],y:JW[1]});MP.head.add(rings);
cm.to(tRoot-.3,{x:-34,y:14,s:1.07},.9,'io');
// "doesn't": the tag strains, rips through and both halves drop away
MP.tag.to(tSnip-.34,{rot:-23,s:1.05},.16,'out').to(tSnip-.16,{rot:-29,s:1.09},.14,'io');MP.tag.t1=tSnip;tagHalves.forEach(n=>n.set(tSnip,{s:1.09,rot:-29}));
tagHalves[0].to(tSnip,{x:566,y:876,rot:-44},.2,'out').to(tSnip+.2,{x:452,y:1010,rot:-96},.34,'in').to(tSnip+.54,{x:400,y:1660,rot:-200},.52,'in');tagHalves[1].to(tSnip,{x:668,y:846,rot:-6},.2,'out').to(tSnip+.2,{x:860,y:770,rot:44},.3,'lin').to(tSnip+.5,{x:1290,y:900,rot:150},.5,'in');tagHalves.forEach(n=>n.t1=tSnip+1.2);
const bits=(()=>{const r=rng(31),b=[...Array(16)].map(()=>({x:r()*30-15,y:r()*150-75,vx:r()*360-180,vy:-r()*240-40,s:2.5+r()*4.5,w:r()*9}));return S.dyn((c,t)=>{const q=t-tSnip;if(q<0||q>.72)return;for(const p of b){c.save();c.translate(612+p.x+p.vx*q,880+p.y+p.vy*q+620*q*q);c.rotate(p.w+q*p.w);c.globalAlpha=clamp((.72-q)*4);c.fillStyle='rgba(6,14,34,.3)';c.fillRect(-p.s+2,-p.s*.6+4,p.s*2,p.s*1.2);c.fillStyle='#fff6e2';c.fillRect(-p.s,-p.s*.6,p.s*2,p.s*1.2);c.restore()}},{z:30})})();mom.add(bits);
S.sfx(.02,'slide',.5).sfx(tRoot,'tick',.6).sfx(tSnip-.04,'tear',1).sfx(tSnip+.7,'whoosh',.5);
S.coverAt=tPreg-.35;S.coverCam={s:1,x:0,y:0};
// ---- b2: the camera leans in to the dial; one gold coin with a molar rides through all three trimesters
const tUrg=at('b2','urgent'),tAny=at('b2','any'),tTri=at('b2','trimester'),tWa=at('b2','waiting');
cm.to(B.b2.t0-.42,{x:230,y:64,z:120,s:1.32},1.15,'io');
MP.hand.to(B.b2.t0-.3,{x:372,y:1392,rot:-20},1.1,'io');MP.fore.to(B.b2.t0-.4,{x:300,y:150},1.1,'io');MP.lamp.to(B.b2.t0-.4,{x:960,y:640},1.2,'io');MP.shine.to(B.b2.t0-.4,{x:950,y:650},1.2,'io');
const goldRing=art([-490,-490,980,540],c=>{for(const[a,b]of[[-1.5,13.8],[14.2,27.8],[28.2,40]]){const s=sect(RI+3,RO-2,a,b);plate(c,s,{lift:5,a:.5});inner(c,s,-3,-4,8,'rgba(110,60,10,.45)');for(let w=Math.max(1,Math.ceil(a));w<=b;w++){if(w===40||Math.abs(w-(a<0?7:a>28?31.6:21))<2.3)continue;const q=deg(w),L=w%5?11:20;lines(c,[[pol(q,RO-9),pol(q,RO-9-L)]],{color:'#5a3608',w:w%5?3:5,a:.7,emboss:.5})}}
 [['1st',7],['2nd',21],['3rd',31.6]].forEach(([t,w])=>{const q=deg(w),[x,y]=pol(q,(RO+RI)/2-1);word(c,t,x,y,46,'#3a2406',{w:800,rot:q,press:.5})})},{res:1,lift:4});
const coinW=t=>{const a=prog(t,tUrg+.2,tAny-tUrg-.3,'io'),b=prog(t,tAny-.05,tTri+.42-tAny,'io');return lerp(4,13,a)+lerp(0,24.2,b)};
const ringOn=S.dyn((c,t)=>{const w=t<tUrg?-1:coinW(t);if(w<0)return;c.save();c.beginPath();c.moveTo(0,0);c.arc(0,0,520,Math.PI-.25,(deg(w)-90)*RAD);c.closePath();c.clip();const m=goldRing.bake();c.drawImage(m.face,m.x,m.y,m.w,m.h);c.restore()},{t0:tUrg});
S.nodes=S.nodes.filter(n=>n!==goldRing);
const coinArt=c=>{plate(c,el(0,0,74,74,90),{lift:12});cut(c,G.star?el(0,0,62,62,80):el(0,0,62,62,80),{color:'#24557a',to:'#122c4a',lift:4,rough:.2});inner(c,el(0,0,62,62,80),8,11,14,'rgba(2,8,26,.8)');for(let i=0;i<40;i++){const a=i/40*TAU;ln(c,[[Math.cos(a)*65,Math.sin(a)*65],[Math.cos(a)*71,Math.sin(a)*71]],'#7a4a0c',2,.55)}c.save();c.translate(0,-1);const f=q=>G.tf(G.svg(q),{s:.155});cut(c,f(D.lowerMolar),{color:'#fffdf4',to:'#e4d3ae',lift:6,rough:.1});cut(c,f(D.lowerMolarDentin),{color:'#f7dca2',to:'#dfae66',lift:2.4,rough:.1});cut(c,f(D.lowerMolarPulp),{color:'#ff5a4c',to:'#c21f2c',lift:1.6,rough:.05});c.restore()};
const coin=art([-90,-90,180,180],coinArt,{res:2,lift:18,z:0});coin.from(tUrg-.12,{y:'-=460',rot:-50},.42,'soft');
{const g=coin.get.bind(coin);coin.get=(p,t)=>{if(p==='x'||p==='y'){const d=p==='x'?0:1,q=pol(deg(coinW(t)),(RO+RI)/2+4);return q[d]+g(p,t)}if(p==='rot')return g(p,t)+Math.sin(coinW(t)*.9)*7+deg(coinW(t))*.12;return g(p,t)}}
MP.belly.add(ringOn,coin);
S.sfx(tUrg+.1,'tap',.8).sfx(tAny,'slide',.6);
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
 vessels(c,{from:[1130,1330],dir:200,len:300,w:20,color:'#b3283a',seed:9,depth:4,spread:.8,lift:6});vessels(c,{from:[1130,1378],dir:196,len:320,w:17,color:'#3b5ea8',seed:12,depth:4,spread:.8,lift:6});vessels(c,{from:[-40,1250],dir:-20,len:220,w:13,color:'#b3283a',seed:4,depth:3,lift:5});
 // lamina dura: the bright solid wall of the socket, then the ligament space
 const S1=SOCK(44),S0=SOCK(30);cut(c,[S1[0]],{color:'#fff3d6',to:'#e6c68e',lift:5,rough:1});hole(c,S0,{color:'#a34350',to:'#5f1a30',depth:20,rough:1,sh:.8});
 const r=rng(3);for(let i=4;i<256;i+=1.4){const k=Math.round(i),a=outN(k,2),b=outN(Math.min(258,Math.max(1,k+Math.round((r()-.5)*7+(k<130?-3:3)))),32);lines(c,[cr([a,[(a[0]+b[0])/2+(r()-.5)*4,(a[1]+b[1])/2+(r()-.5)*4],b],4)],{color:r()>.4?'#ffc7ad':'#e88f86',w:2.2+r()*2,a:.8,emboss:.3})}};
const rootArt=c=>{cut(c,ROOTS,{color:'#ecd3a0',to:'#b98d55',lift:22,rough:.8,sh:.7});inner(c,ROOTS,-14,-20,40,'rgba(96,48,16,.6)');inner(c,ROOTS,10,14,16,'rgba(255,250,230,.85)');
 // cementum lines, then dentin with its tubules
 for(let j=1;j<4;j++)ln(c,OUTL.map((_,i)=>outN(i,-j*5.5)),'#9a6a34',1.6,.32);
 const IN=[[...OUTL.slice(8,252).map((_,i)=>outN(i+8,-22))]];c.save();tr(c,[[...IN[0],[1000,380],[0,380]]]);c.clip();const D2=[[...IN[0]]];cut(c,D2,{color:'#fbe6b4',to:'#dcae69',lift:9,rough:.6});inner(c,D2,-12,-16,34,'rgba(120,62,20,.45)');inner(c,D2,8,11,12,'rgba(255,252,236,.9)');
 const LW=resamp(OUTL.slice(8,132).map((_,i)=>outN(i+8,-22)),120),CW=resamp(CL,120),RW=resamp(OUTL.slice(128,252).map((_,i)=>outN(i+128,-22)),120),CZ=resamp(CRR,120);
 for(const[A0,Z0,s]of[[LW,CW,1],[RW,CZ,-1]])for(let i=2;i<118;i++){const a=A0[i],b=Z0[i],mx=lerp(a[0],b[0],.5),my=lerp(a[1],b[1],.5);const p=cr([b,[lerp(b[0],a[0],.33),lerp(b[1],a[1],.33)-9],[mx,my-3],[lerp(b[0],a[0],.75),lerp(b[1],a[1],.75)+8],a],5);ln(c,p,'#a8712f',1.5,.36);ln(c,p.map(([x,y])=>[x,y+2]),'#fffbe8',1.3,.5)}
 c.restore();
 // infected canal: dark, with dead tissue and biofilm, narrowest just before the opening
 c.save();tr(c,ROOTS);c.clip();hole(c,CANAL,{color:'#47202c',to:'#17070f',depth:20,rough:1.2,sh:.85,lip:'rgba(255,232,190,.6)',paint:q=>{const r=rng(6);for(let i=0;i<16;i++){const u=r(),a=CW[Math.round(u*115)],b=CZ[Math.round(u*115)]||a;const z=RL.length;cut(q,G.blob(lerp(a[0],b[0]||a[0],.2+r()*.6),a[1],16+r()*22,12+r()*18,{seed:i+2,amp:.3}),{color:i%2?'#6b3a3c':'#54404a',to:'#2a1520',lift:4,rough:1.6,a:.9})}}});c.restore();
 const r=rng(16);for(let i=0;i<150;i++){const u=Math.pow(r(),.8),k=Math.round(u*118),sd=r()>.5,a=(sd?CW:[...CZ].reverse())[k];if(!a)continue;const x=a[0]+(sd?1:-1)*(4+r()*16),y=a[1]+(r()-.5)*8,rot=r()*180,q=5+r()*4;c.save();tr(c,CANAL);c.clip();cut(c,G.tf(G.rrect(-q*1.5,-q*.55,q*3,q*1.1,q*.55),{x,y,rot}),{color:r()>.5?'#cfe07a':'#8fb06a',to:'#4f7040',lift:2,rough:.1});c.restore()}};
// the lesion, drawn at full size, laid over bone and ligament but under the root
const lesArt=c=>{const s=G.blob(0,0,262,214,{seed:11,amp:.10});cut(c,G.offset(s,12),{color:'#f6dcaa',to:'#b67f46',lift:6,rough:5});
 hole(c,s,{color:'#a8233a',to:'#4e0a20',depth:30,rough:4,sh:.85,lip:'rgba(255,232,196,.75)',paint:q=>{const r=rng(4);
  // fibrous capsule, granulation tissue, and pus nearest the opening, each sheet cut back from the last
  for(let i=0;i<120;i++){const a=i/120*TAU+r()*.04;lines(q,[cr([0,1,2,3].map(j=>{const u=a+j*.09,k=.965-j*.012-r()*.05;return[Math.cos(u)*262*k,Math.sin(u)*214*k]}),4)],{color:r()>.5?'#e98a86':'#6d1027',w:3,a:.5,taper:.5})}
  [[.86,'#c93347','#7d1430'],[.72,'#dd4a50','#97203a'],[.56,'#ea6f5c','#b5333f']].forEach(([k,u,v],i)=>{const z=G.tf(G.blob(0,0,262,214,{seed:23+i*5,amp:.13}),{y:-(1-k)*120,s:k});cut(q,z,{color:u,to:v,lift:10,rough:3.4,paint:w=>{for(let j=0;j<46;j++){const a=r()*TAU,m=Math.sqrt(r())*k,x=Math.cos(a)*250*m,y=Math.sin(a)*200*m-(1-k)*120,d=5+r()*9;rad(w,x,y,d*1.7,'#ffb9a6',.4);rad(w,x+3,y+4,d*1.5,'#5c0c24',.35)}}});inner(q,z,-8,-10,20,'rgba(80,8,30,.5)')});
  for(let i=0;i<6;i++)vessels(q,{from:[Math.cos(i*1.05+.4)*226,Math.sin(i*1.05+.4)*180],dir:i*60+203,len:96,w:9,color:'#7c1026',seed:i+31,depth:3,lift:4});
  const p=G.tf(G.blob(0,0,118,92,{seed:8,amp:.16}),{y:-104});cut(q,p,{color:'#ffeeb0',to:'#d9a94a',lift:9,rough:3});inner(q,p,-6,-8,16,'rgba(150,90,20,.5)');for(let i=0;i<26;i++){const a=r()*TAU,k=Math.sqrt(r());rad(q,Math.cos(a)*96*k,-104+Math.sin(a)*72*k,8+r()*8,i%2?'#fffbe0':'#c08a34',.5)}}})};
const apexFore=c=>{for(const[p,w]of[[[[-120,1180],[40,1210],[120,1310],[150,1480]],[120,70]],[[[-120,1390],[60,1370],[190,1400]],[90,60]],[[[1190,980],[1096,1060],[1060,1190],[1110,1330]],[96,70]]]){const s=G.strip(cr(p,12),w);cut(c,s,{color:'#54263a',to:'#1c0b1c',lift:16,rough:2});inner(c,s,8,10,16,'rgba(255,170,130,.35)')}};
const apx=S.group({}),AX={};
AX.bone=art([-90,410,1260,1060],apexBone,{res:.95,shadow:0,lift:0,z:-60});AX.les=art([-300,-250,600,500],lesArt,{res:1,lift:0,shadow:0,x:612,y:1086,z:-40});AX.red=S.glow({x:612,y:1040,r:430,color:'#ff3a2e',a:.32,z:-30});AX.root=art([60,410,760,640],rootArt,{res:1,lift:34,sh:.7,z:0});AX.fore=art([-140,930,1360,560],apexFore,{res:.5,blur:8,shadow:0,lift:0,z:90});
const germs=(()=>{const r=rng(27),b=[...Array(26)].map((_,i)=>({p:r(),x:r()*2-1,y:r(),s:4+r()*4,w:r()*180,v:.10+r()*.10}));return S.dyn((c,t)=>{const go=clamp((t-at('b2','waiting')-.1)/.4);for(const g of b){const u=(g.p+(t-7)*g.v)%1,a=u<.42?[lerp(570,606,u/.42),lerp(846,986,u/.42)]:[606+g.x*190*(u-.42)/.58,986+(60+g.y*150)*(u-.42)/.58],f=Math.min(1,u*8)*Math.min(1,(1-u)*5)*go;c.save();c.globalAlpha=f;c.translate(a[0]+Math.sin(t*2+g.w)*4,a[1]);c.save();c.translate(1.5,3);c.rotate((g.w+t*40)*RAD);c.fillStyle='rgba(40,4,14,.34)';c.beginPath();c.roundRect(-g.s*1.5,-g.s*.6,g.s*3,g.s*1.2,g.s*.6);c.fill();c.restore();c.rotate((g.w+t*40)*RAD);c.fillStyle='#b9cf63';c.beginPath();c.roundRect(-g.s*1.5,-g.s*.6,g.s*3,g.s*1.2,g.s*.6);c.fill();c.fillStyle='rgba(255,255,230,.7)';c.beginPath();c.roundRect(-g.s*1.1,-g.s*.42,g.s*1.6,g.s*.4,g.s*.2);c.fill();c.restore()}},{z:6})})();
const tCo=at('b2','complicate'),tTh=at('b2','things');
const chips=(()=>{const r=rng(8),b=[...Array(34)].map((_,i)=>{const a=r()*TAU;return{t:i%2?tCo:tTh,a,k:.72+(i%2?0:.28),s:6+r()*13,w:r()*200,vx:Math.cos(a)*(40+r()*90),vy:-40-r()*90,sh:G.blob(0,0,1,.8,{seed:i+3,amp:.3})}});return S.dyn((c,t)=>{for(const g of b){const q=t-g.t-.05;if(q<0||q>1.1)continue;const x=612+Math.cos(g.a)*250*g.k+g.vx*q,y=1086+Math.sin(g.a)*206*g.k+g.vy*q+420*q*q;c.save();c.globalAlpha=clamp((1.1-q)*2.5);const ro=(g.w+q*220)*RAD,ly=(dx,dy,k,f)=>{c.save();c.translate(x+dx*g.s,y+dy*g.s);c.rotate(ro);c.scale(g.s*k,g.s*k);tr(c,g.sh);c.fillStyle=f;c.fill();c.restore()};ly(.3,.55,1.02,'rgba(20,4,10,.38)');ly(.06,.12,1,'#a9743c');ly(0,0,.96,'#e9c88e');ly(-.12,-.16,.70,'#fff0cd');c.restore()}},{z:10})})();
apx.add(AX.bone,AX.les,AX.red,chips,germs,AX.root,AX.fore);
AX.les.k.s=[{t:-1e9,d:0,a:.40,b:.40,e:u=>u}];AX.les.to(tCo-.06,{s:.44},.05,'out').to(tCo,{s:.74},.34,'back').to(tTh-.04,{s:.70},.06,'out').to(tTh+.02,{s:1.02},.38,'back').to(tTh+.45,{s:1.05},1.2,'out');
AX.red.to(tCo-.05,{a:.75,s:1.1},.2,'out').to(tCo+.3,{a:.4,s:1},.25,'io').to(tTh-.05,{a:.85,s:1.25},.2,'out').to(tTh+.3,{a:.55,s:1.15},.6,'io');
// the coin flies at us, and its root tip opens into the close-up
const tIr=tWa+.1;{const a=tWa-.18,q=pol(deg(coinW(a)),(RO+RI)/2+4),k=330/470,[x0,y0,p]=seen(mom,770+q[0]*k,1215+q[1]*k,a),n=twin(coin,{hud:true,lift:26,order:2,x:x0,y:y0,s:p*k});coin.t1=a;n.t0=a;n.t1=tIr+.55;n.to(a,{s:p*k*1.3,y:'-=30'},.13,'out').to(a+.13,{x:740,y:560,s:8.4},.42,'in')}
iris(apx,600,985,tIr,.55,{order:3});mom.set(tIr+.55,{a:0});apx.cam.to(tIr,{s:1.05,y:20},2.4,'sine');
S.sfx(tWa-.05,'whoosh',.8).sfx(tCo,'thud',.7).sfx(tTh+.04,'thud',.9);
// ================= one tooth, twice: the same outlines painted as a radiograph and as living tissue. 1240 x 1000, centre 0,0 =================
const TS=.95,TX0=0,TY0=-12,tt=(q,o={})=>G.tf(typeof q==='string'?G.svg(q):q,{x:TX0+(o.x||0)*TS,y:TY0+(o.y||0)*TS,sx:TS*(o.sx||1),sy:TS*(o.sy||1),rot:o.rot||0});
const TEETH=[{x:-402,sx:-.96,sy:.97,y:6,rot:2},{x:0},{x:404,sx:1.0,sy:.94,y:-2,rot:-3}];
const CREST=[[-660,28],[-560,40],[-402,52],[-250,44],[-198,-6],[-150,40],[0,70],[150,44],[200,-4],[252,40],[404,56],[560,40],[660,20]].map(([x,y])=>[x*TS+TX0,y*TS+TY0]);
const LES=[[-112,322,82,72,3],[124,322,88,76,8]].map(([x,y,a,b,s])=>G.blob(TX0+x*TS,TY0+y*TS,a*TS,b*TS,{seed:s,amp:.09}));
const CARIES=G.svg('M150 -262 C172 -226 176 -176 160 -140 C140 -120 112 -128 92 -152 C70 -170 74 -206 96 -226 C112 -244 130 -254 150 -262Z');
const toothScene=xr=>c=>{const p=(a,b)=>xr?b:a,box=G.rect(-640,-520,1280,1040);
 c.fillStyle=p('#7a2438','#0b1118');c.fillRect(-640,-520,1280,1040);
 if(!xr){c.fillStyle=lg(c,0,-520,0,60,[[0,'#3b1a35'],[.55,'#7e2a45'],[1,'#a23a4e']]);c.fillRect(-640,-520,1280,620);rad(c,-60,-300,520,'#ff9a7a',.22);for(let i=0;i<7;i++)ln(c,cr([[-660,-470+i*52],[-200,-440+i*52],[240,-474+i*52],[660,-440+i*52]],10),'#ffb6a0',2,.10)}
 else{c.fillStyle=lg(c,0,-520,0,60,[[0,'#060a0f'],[1,'#141c26']]);c.fillRect(-640,-520,1280,620);rad(c,40,-420,480,'#7f94a8',.10)}
 // bone
 const cs=cr(CREST,12),bone=[[...cs,[640,520],[-640,520]]];cut(c,bone,{color:p('#f4dcb2','#8c98a3'),to:p('#c79458','#59646f'),lift:xr?0:14,rough:1.2,rim:xr?.3:1,paint:q=>{if(!xr)rad(q,-300,120,420,'#fff4d8',.5);else rad(q,0,250,560,'#b7c2cc',.28)}});
 const OP=TEETH.map(o=>resamp(tt(D.lowerMolar,o)[0],150)),inP=(x,y,q)=>{let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i][1]>y)!==(q[j][1]>y)&&x<(q[j][0]-q[i][0])*(y-q[i][1])/(q[j][1]-q[i][1])+q[i][0])r=!r;return r},near=(x,y)=>{let d=1e9;for(const q of OP){if(inP(x,y,q))return 0;for(const v of q)d=Math.min(d,Math.hypot(v[0]-x,v[1]-y))}return d};
 trabecle(c,bone,{seed:21,pitch:xr?46:62,open:.82,strut:xr?.34:.27,keep:([x,y])=>near(x,y)>(xr?34:42)&&!LES.some(l=>{const b=G.bbox(l);return Math.hypot(x-b.x-b.w/2,y-b.y-b.h/2)<b.w*.56})&&cs.every(([X,Y])=>Math.abs(X-x)>24||y>Y+30),mid:p('#b77a4a','#4a5560'),mid2:p('#8c4c34','#363f49'),deep:p('#5c1e2c','#222a33'),a:xr?.8:.94});
 // nerve canal far below, as on every lower molar film
 {const n=cr([[-660,440],[-300,470],[120,462],[660,404]],14);if(xr){ln(c,n,'#2a333d',34,.55);ln(c,n.map(([x,y])=>[x,y-19]),'#c4ced8',4,.5);ln(c,n.map(([x,y])=>[x,y+19]),'#c4ced8',4,.5)}else{hole(c,G.strip(n,40),{color:'#8a3a36',to:'#4a1622',depth:9});cut(c,G.strip(n.map(([x,y])=>[x,y+4]),16),{color:'#ffd36e',to:'#c98a2c',lift:4,rough:.6});ln(c,n.map(([x,y])=>[x,y-10]),'#c62f3c',7,.95)}}
 // sockets, lamina dura, ligament
 for(const o of TEETH){const s=tt(D.lowerMolar,o),b=o.x===0?1:.8;c.save();tr(c,bone);c.clip();cut(c,G.offset(s,15),{color:p('#fff3d6','#dfe7ee'),to:p('#e8c98f','#a9b6c2'),lift:xr?0:3,rough:.8,rim:.4,a:xr?.85:1});hole(c,G.offset(s,8),{color:p('#a23c48','#1b232c'),to:p('#6b1f30','#11181f'),depth:xr?3:8,rough:.6});
  if(!xr){const q=resamp(G.offset(s,8)[0],220),z=resamp(s[0],220);const r=rng(5);for(let i=0;i<220;i+=2){const a=q[i];let bi=0,d=1e9;for(let k=-14;k<15;k++){const v=z[(i+k+220)%220],e=Math.hypot(v[0]-a[0],v[1]-a[1]);if(e<d){d=e;bi=(i+k+220)%220}}ln(c,[a,z[bi]],r()>.5?'#ffc4ae':'#d9716f',2,.8)}}c.restore()}
 // the sore root tips: bone lost
 LES.forEach((l,i)=>{const b=G.bbox(l),X=b.x+b.w/2,Y=b.y+b.h/2;if(xr){hole(c,l,{color:'#1c232b',to:'#080c11',depth:12,rough:2.4,sh:.7,lip:'rgba(220,230,240,.35)'})}else{cut(c,G.offset(l,7),{color:'#ffe0b0',to:'#c08a4e',lift:4,rough:3});hole(c,l,{color:'#e0364a',to:'#7a0f2a',depth:14,rough:2.4,paint:q=>{for(const[k,u]of[[.74,'#f0604f'],[.48,'#ffa652'],[.26,'#ffe59a']])cut(q,G.tf(G.blob(0,0,b.w/2,b.h/2,{seed:i*7+Math.round(k*10),amp:.12}),{x:X,y:Y-10*(1-k),s:k}),{color:u,to:mix(u,'#7a0f2a',.35),lift:5,rough:1.6})}})}});
 // teeth
 for(const o of TEETH){const s=tt(D.lowerMolar,o),d=tt(D.lowerMolarDentin,o),q=tt(D.lowerMolarPulp,o),hero=o.x===0;
  cut(c,s,{color:p('#fffdf5','#f7fbff'),to:p('#e2cda2','#b8c5d1'),lift:p(16,5),rough:.5,paint:k=>{const b=G.bbox(s);k.fillStyle=lg(k,0,b.y,0,b.y+b.h,xr?[[0,'rgba(255,255,255,.5)'],[.42,'rgba(255,255,255,0)'],[.46,'rgba(110,126,142,.55)'],[1,'rgba(84,98,112,.75)']]:[[0,'rgba(255,255,255,.4)'],[.40,'rgba(255,255,255,0)'],[.44,'rgba(196,146,82,.5)'],[1,'rgba(180,124,66,.55)']]);k.fillRect(b.x,b.y,b.w,b.h);if(!xr)for(let i=1;i<26;i++){const Y=b.y+i*10;ln(k,cr([[b.x,Y+16],[b.x+b.w/2,Y-8],[b.x+b.w,Y+16]],8),'#b9975c',1.2,.22)}}});inner(c,s,-9,-12,24,p('rgba(120,70,20,.4)','rgba(20,30,44,.5)'));inner(c,s,6,8,9,p('rgba(255,255,255,.95)','rgba(255,255,255,.6)'));
  cut(c,d,{color:p('#fbe3ae','#ccd6df'),to:p('#d5a35c','#8b99a6'),lift:p(8,3),rough:.5});inner(c,d,-8,-11,22,p('rgba(130,70,20,.42)','rgba(20,30,44,.42)'));
  if(!xr){c.save();tr(c,d);c.clip();const b=G.bbox(d),pc=TX0+o.x*TS,r=rng(4);for(let i=0;i<120;i++){const Y=b.y+(i+.5)/120*b.h;for(const e of[-1,1]){const Z=cr([[pc+e*4,Y+10],[pc+e*60,Y],[pc+e*110,Y+6],[pc+e*170,Y-8]],5);ln(c,Z,'#9a6426',1.1,.28);ln(c,Z.map(([x,y])=>[x,y+1.6]),'#fff8e0',1,.36)}}c.restore()}
  // roots darker towards the tip on film; pulp
  hole(c,q,{color:p(hero?'#d8232f':'#e8515a',hero?'#46525d':'#5a6773'),to:p(hero?'#6e0a20':'#a8283a','#39444e'),depth:p(9,3),rough:.4,paint:k=>{if(xr)return;const b=G.bbox(q),X=TX0+o.x*TS;for(const[dx,sg]of[[-92,1],[100,-1]]){vessels(k,{from:[X+dx,b.y+b.h-70],dir:-90+sg*13,len:176,w:12,color:hero?'#ff9484':'#ffb9ac',seed:7+dx,depth:3,clip:q,lift:2.6,curl:.3,spread:.55});vessels(k,{from:[X+dx+8,b.y+b.h-70],dir:-90+sg*14,len:166,w:8,color:'#5f86d8',seed:19+dx,depth:3,clip:q,lift:2,curl:.3,spread:.5});ln(k,cr([[X+dx-7,b.y+b.h-60],[X+dx*.86-6,b.y+190],[X+dx*.62,b.y+90],[X+dx*.5,b.y+44]],10),'#ffd98a',5,.95)}if(hero){rad(k,X+60,b.y+60,110,'#ffd27a',.7);rad(k,X,b.y+150,170,'#ff4a30',.4)}}});
  if(hero){const k=tt(CARIES);cut(c,G.offset(k,7),{color:p('#c08244','#8593a0'),to:p('#8a4f22','#5b6772'),lift:0,rough:3.4,rim:.5});hole(c,k,{color:p('#8a4d24','#39444e'),to:p('#4e2610','#28313a'),depth:p(12,5),rough:3.6,paint:g=>{[[-13,'#6b3718','#2a333c'],[-24,'#472010','#1a2129'],[-36,'#241009','#0c1116']].forEach(([e,u,v],i)=>hole(g,G.offset(k,e),{color:p(u,v),depth:p(9,3),rough:4,seed:i+4,sh:.75,lip:p('rgba(255,210,150,.4)','rgba(200,214,226,.2)')}))}})}}
 // gum collar
 const gt=[[-660,-62],[-560,-30],[-402,-16],[-262,-40],[-200,-104],[-146,-42],[0,-12],[150,-42],[202,-104],[260,-40],[404,-16],[560,-36],[660,-70]].map(([x,y])=>[x*TS+TX0,y*TS+TY0]),gb=[[660,28],[404,34],[260,30],[200,-14],[148,32],[0,44],[-150,32],[-200,-14],[-262,32],[-402,36],[-660,30]].map(([x,y])=>[x*TS+TX0,y*TS+TY0]);
 if(!xr){const g=[[...cr(gt,12),...cr(gb,12)]];cut(c,g,{color:'#f58f92',to:'#c04a5e',lift:12,rough:1.4,paint:q=>{const r=rng(8);for(let i=0;i<620;i++){const x=-640+r()*1280,y=-120+r()*170;dot(q,x,y,1.8+r()*1.6,'#8f2338',.20);dot(q,x+1.4,y+1.8,1.5,'#ffe0dc',.32)}for(let i=0;i<9;i++)vessels(q,{from:[-600+i*150,20],dir:-90+(r()-.5)*50,len:60,w:4.5,color:'#b02a40',seed:i+3,depth:3,lift:1,a:.6})}});inner(c,g,-6,-10,20,'rgba(120,16,40,.5)');inner(c,g,5,8,10,'rgba(255,230,224,.7)')}
 else{const g=[[...cr(gt.map(([x,y])=>[x,y+4]),12),...cr(gb,12)]];c.save();c.globalCompositeOperation='screen';fillS(c,g,'#4a5866',.36);c.restore();
  // film grain, edge fog, the small dot of a real film
  rad(c,-560,-420,420,'#000000',.5);rad(c,560,460,420,'#000000',.45);c.save();c.globalCompositeOperation='soft-light';c.fillStyle='rgba(120,160,190,.34)';c.fillRect(-640,-520,1280,1040);c.restore()}};
const filmArt=c=>{const s=G.rrect(-620,-500,1240,1000,40);cut(c,s,{color:'#eaf1f6',to:'#a8b9c8',lift:16,rough:.4});inner(c,s,8,10,10,'rgba(255,255,255,.95)');const w=G.rrect(-588,-468,1176,936,26);c.save();tr(c,w);c.clip();c.scale(.96,.96);toothScene(true)(c);c.restore();inner(c,w,10,14,22,'rgba(0,0,0,.8)');c.save();tr(c,w);c.clip();const g=c.createLinearGradient(-588,-468,300,500);[[0,.16],[.24,.04],[.3,.17],[.36,.02],[1,0]].forEach(([o,a])=>g.addColorStop(o,`rgba(214,234,255,${a})`));c.fillStyle=g;c.fillRect(-600,-480,1200,960);c.restore();dot(c,-552,-432,11,'#dbe6ee',.7);dot(c,-552,-432,6,'#0b1118',.9)};
// ================= b3: a hanging baby scale. The film is tied to it by two threads, one tight, one slack =================
const NW={a:'#6d4a78',b:'#4a2f5c',c:'#281a3c'};
const nurseryArt=c=>{c.fillStyle=lg(c,0,560,200,1440,[[0,NW.a],[.55,NW.b],[1,NW.c]]);c.fillRect(-120,540,1340,900);
 // wallpaper: pressed stripes, small moons, stars and blossoms
 for(let i=0;i<17;i++){const x=-110+i*82;c.fillStyle=i%2?'rgba(255,220,240,.035)':'rgba(10,4,30,.06)';c.fillRect(x,540,41,900);ln(c,[[x,540],[x,1440]],'#e9c9e6',1.3,.12)}
 const r=rng(6);for(let j=0;j<6;j++)for(let i=0;i<8;i++){const x=-60+i*164+(j%2)*82,y=636+j*122,k=mix(NW.a,'#ffffff',.10);if((i+j)%3===0)cut(c,[[...cr([[x+16,y-26],[x-14,y-24],[x-28,y+2],[x-10,y+26],[x+18,y+24]],8),...cr([[x+18,y+24],[x-2,y+12],[x-6,y-6],[x+16,y-26]],8)]],{color:k,to:mix(k,'ink',.25),lift:5,rough:.6});else if((i+j)%3===1)cut(c,G.star?G.star(x,y,5,22,9):el(x,y,14,14),{color:k,to:mix(k,'ink',.25),lift:5,rough:.5});else blossom(c,x,y,22,{color:k,heart:mix(k,'#ffffff',.3),lift:4,two:false})}
 rad(c,800,960,560,'#ffd9a0',.34);rad(c,60,1420,560,'#0c0620',.55);rad(c,1160,1440,460,'#0c0620',.45);
 // shelf and wainscot, low and dark behind the caption line
 const W=G.rect(-120,1262,1340,190);cut(c,W,{color:'#53345f',to:'#2a1a3a',lift:14,rough:.8});for(let i=0;i<9;i++){const q=G.rrect(-96+i*150,1296,122,170,10);hole(c,q,{color:'#3e2749',to:'#2a1a38',depth:7,rough:.4});}
 const Q=(k,a=.34)=>mix(k,NW.b,a);[[112,1233,196,30,'#7f93dc','#46589f'],[104,1205,182,28,'#fff0d8','#cfae83'],[116,1178,172,27,'#e8a39a','#a85c66'],[106,1152,164,26,'#dfe9f3','#93a8c6'],[112,1127,150,25,'#f3cf7c','#b9852e']].forEach(([x,y,w,h,k,q],i)=>{const s=[[...cr([[x-w/2+12,y+h/2],[x-w/2-5,y],[x-w/2+12,y-h/2]],8),[x+w/2-8,y-h/2-2],[x+w/2,y-h/2+6],[x+w/2-2,y+h/2-5],[x+w/2-9,y+h/2]]];cut(c,s,{color:Q(k,.26),to:Q(q,.36),lift:8,rough:.6,sh:.6});inner(c,s,-4,-6,9,'rgba(30,8,40,.5)');ln(c,cr([[x-w/2+16,y+1],[x,y+2+i%2],[x+w/2-3,y+1]],8),'#2a1236',2.6,.42);for(let j=0;j<Math.floor(w/17);j++)dot(c,x-w/2+20+j*17,y-h*.24,1.9,'#fff2dc',.55)});
 for(const[x,y,d]of[[86,1112,-1],[142,1112,1]]){const s=G.tf(G.svg('M-34 0 C-40 -22 -20 -30 -4 -26 L-6 -52 L28 -52 L28 -8 C28 0 22 4 14 4 L-24 4 C-31 4 -33 2 -34 0Z'),{x,y,s:.86});cut(c,s,{color:Q('#fbe9d0',.2),to:Q('#d0a47c',.32),lift:7,rough:.6});for(let j=0;j<4;j++)ln(c,[[x-4,y-22-j*6],[x+23,y-22-j*6]],'#8a5a48',1.7,.45);ln(c,cr([[x-26,y-9],[x-10,y-16],[x+4,y-18]],6),'#8a5a48',1.7,.4);dot(c,x-2,y-24,4.4,Q('#e07a72',.15))}
 {const x=318,b=1246;cut(c,G.rrect(x-66,b-17,132,17,7),{color:Q('#d9a266',.25),to:Q('#8a5430',.3),lift:8,rough:.5});[[112,'#7fb0a4'],[98,'#e8a24e'],[84,'#d96a62'],[70,'#7f93dc'],[56,'#f0cf7a']].forEach(([w,k],i)=>{const s=G.rrect(x-w/2,b-43-i*27,w,27,13);cut(c,s,{color:Q(k,.2),to:Q(mix(k,'#2a1236',.4),.25),lift:7,rough:.4,sh:.6});inner(c,s,-4,-7,9,'rgba(30,8,40,.5)');inner(c,s,3,5,5,'rgba(255,240,220,.5)')});const s=el(x,b-168,21,21,40);cut(c,s,{color:Q('#d96a62',.15),to:Q('#7e2a38',.25),lift:7,rough:.3});rad(c,x-6,b-175,9,'#fff0dc',.6)}
 cut(c,G.rrect(-130,1246,1360,24,6),{color:'#8a5f8c',to:'#5a3a66',lift:9,rough:.5})};
// brass scale head: dial with a shaded low zone and no invented figures
const scaleHead=c=>{plate(c,G.strip([[0,-330],[0,-120]],[15,15]),{m:'brass',lift:8});plate(c,G.rrect(-46,-176,92,56,20),{m:'brass',lift:9});screw(c,0,-148,13,30,'gold');
 plate(c,el(0,0,150,150,120),{m:'brass',lift:18,a:.7});for(let i=0;i<48;i++){const a=i/48*TAU;ln(c,[[Math.cos(a)*142,Math.sin(a)*142],[Math.cos(a)*149,Math.sin(a)*149]],'#6b430d',2.2,.5)}
 const f=el(0,0,126,126,110);hole(c,f,{color:'#fffaf0',to:'#e9dcc0',depth:8,rough:.1,sh:.55,paint:q=>{const Z=(a0,a1,r0,r1)=>{const p=[];for(let i=0;i<=20;i++)p.push(pol(lerp(a0,a1,i/20),r1));for(let i=20;i>=0;i--)p.push(pol(lerp(a0,a1,i/20),r0));return[p]};
  cut(q,Z(-118,-52,74,118),{color:'#f2a65a',to:'#d8743a',lift:3,rough:.3});cut(q,Z(-50,118,74,118),{color:'#dfe9f3',to:'#b8c9dc',lift:3,rough:.3});for(let i=0;i<=40;i++){const a=-118+i*5.9;ln(q,[pol(a,118),pol(a,i%5?107:98)],'#2c3557',i%5?2.2:4,i%5?.6:.95)}word(q,'LOW',...pol(-99,95),26,'#4a1c06',{w:800,rot:-99,press:.35});word(q,'birth weight',0,58,23,'#4a5270',{w:700,press:.5})}});
 plate(c,G.rrect(-30,140,60,40,12),{m:'brass',lift:7})};
const needleArt=c=>{const s=G.svg('M-7 34 L-3.2 -104 L0 -114 L3.2 -104 L7 34 Q0 44 -7 34Z');cut(c,s,{color:'#d8332f',to:'#8d1420',lift:6,rough:0});screw(c,0,0,17,20,'gold')};
// cloth sling, its cords and the sleeping newborn
const slingBack=c=>{for(const d of[-1,1]){const p=cr([[0,-196],[d*92,-128],[d*204,-34]],10);cut(c,G.strip(p,10),{color:'#f6e8cc',to:'#b99a68',lift:7,rough:.2});for(let i=0;i<p.length-1;i+=1)ln(c,[[p[i][0]-3,p[i][1]+2],[p[i][0]+3,p[i][1]+7]],'#8a6a3a',1.6,.5)}
 plate(c,[el(0,-204,25,25,40)[0],el(0,-204,12,12,30)[0]],{m:'brass',lift:8});
 const s=loop([[-214,-46],[-150,-40],[0,-34],[150,-40],[214,-46],[206,30],[150,104],[0,132],[-150,104],[-206,30]]);cut(c,s,{color:'#3c4ea6',to:'#1b2458',lift:12,rough:.8});inner(c,s,10,26,40,'rgba(6,8,40,.75)');for(let i=0;i<22;i++)ln(c,cr([[-200+i*19,-40],[-190+i*18,20],[-150+i*14,110]],6),'#8fa0ee',1.4,.16)};
const bundleArt=c=>{const s=loop([[-196,-22],[-168,-62],[-96,-84],[0,-92],[62,-86],[96,-52],[100,-6],[70,40],[0,70],[-110,64],[-180,26]]);cut(c,s,{color:'#fff4e2',to:'#dcbf97',lift:12,rough:.5});inner(c,s,-14,-22,34,'rgba(150,96,50,.5)');inner(c,s,9,12,14,'rgba(255,255,255,.95)');
 c.save();tr(c,s);c.clip();const f=(p,w)=>{const z=cr(p,10);cut(c,G.strip(z,[w,w*.3]),{color:'#fffaf0',to:'#e2c8a2',lift:7,rough:.4});ln(c,z.map(([x,y])=>[x+4,y+9]),'#9a6f3e',5,.26)};f([[84,-80],[20,-30],[-70,0],[-190,12]],26);f([[96,-20],[30,24],[-60,44],[-150,50]],22);f([[-20,-94],[-70,-50],[-130,-30],[-196,-26]],17);
 for(let i=0;i<9;i++){const x=-170+i*30,y=-46+Math.sin(i*1.9)*20;blossom(c,x,y,8.5,{color:'#f2b7a4',heart:'#e0963c',lift:1.6,two:false})}c.restore();
 // fist
 const h=(x,y,r,o)=>flesh(c,limb([[x,y,r],[x+o[0],y+o[1],r*.9]]),{lift:4,hi:.7});h(44,-92,17,[-20,4]);for(let i=0;i<4;i++)flesh(c,el(22+i*10,-103+Math.abs(i-1.4)*2.4,7.2,8.4,20),{lift:2.4,hi:.6})};
const slingFront=c=>{const s=loop([[-216,-48],[-196,-8],[-110,26],[0,36],[110,26],[196,-8],[216,-48],[222,24],[160,124],[0,164],[-160,124],[-222,24]]);cloth(c,s,[[[[-200,-20],[-150,60],[-60,140]],24],[[[200,-20],[150,60],[60,140]],24],[[[-60,36],[-40,90],[0,150]],18]],{n:26,seed:12,lift:16});
 const h=G.strip(cr([[-214,-44],[-196,-8],[-110,27],[0,37],[110,27],[196,-8],[214,-44]],10),11);cut(c,h,{color:'#e6ecff',to:'#93a6ea',lift:5,rough:.4});for(const d of[-1,1])plate(c,[el(d*204,-34,16,16,30)[0],el(d*204,-34,7,7,20)[0]],{lift:4,m:'brass'})};
const mkNewborn=()=>{const g=S.group({}),h=art([-270,-240,320,340],babyHead,{res:1.05,lift:10,sh:.45,px:-20,py:0,s:.64,rot:70,x:84,y:-28});g.add(h);g.head=h;return g};
// a number on a hanging plate
const plaqueArt=(w,h,m,num,z,l1,l2,zs=32)=>c=>{const g=m==='gold',k=g?'#3a2406':'#1d2b4c';plate(c,G.rrect(-w/2,0,w,h,20),{m,lift:14,a:.55});hole(c,G.rrect(-w/2+12,12,w-24,h-24,12),{color:g?'#f3c65c':'#dfe8f1',to:g?'#d39a34':'#aebfd3',depth:4,rough:.2,sh:.35});for(const d of[-1,1])screw(c,d*(w/2-27),27,8,30*d,m);
 word(c,num,0,14+z*.52,z,k,{w:800,press:.6,ls:-2});const y=20+z*1.0;ln(c,[[-w/2+44,y+4],[w/2-44,y+4]],k,2.4,.35);word(c,l1,0,y+16+zs*.55,zs,k,{w:700,press:.4});word(c,l2,0,y+18+zs*1.72,zs,k,{w:700,press:.4})};
const railArt=c=>{for(const[x,w]of[[-6,62],[1092,66]]){const s=G.rrect(x-w/2,700,w,800,26);cut(c,s,{color:'#2a1836',to:'#120a1e',lift:16,rough:.6});inner(c,s,8,6,12,'rgba(255,190,150,.3)')}const s=G.rrect(-140,1366,1360,64,30);cut(c,s,{color:'#2c1939',to:'#110a1d',lift:18,rough:.6});inner(c,s,5,9,12,'rgba(255,190,150,.35)')};
const t3={c:B.b3,s:at('b3','study'),l:at('b3','linked'),x:at('b3','x-rays'),low:at('b3','low'),w:at('b3','weight'),br:at('b3','british'),pt:at('b3','partly'),ag:at('b3','agreed')},t4=B.b4.t0,tNei=at('b4','neither'),tCau=at('b4','cause'),tCul=at('b4','culprit'),tWhat=at('b4','whatever'),tXr=at('b4','x-ray'),tNec=at('b4','necessary');
const SC=[806,756],scl=S.group({}),L3={};
L3.wall=art([-120,540,1340,900],nurseryArt,{res:.85,shadow:0,lift:0,z:-170});L3.head=art([-160,-340,320,530],scaleHead,{res:1.25,lift:26,x:SC[0],y:SC[1],z:-10,s:.94});L3.needle=art([-24,-124,48,180],needleArt,{res:1.6,lift:5,x:SC[0],y:SC[1],z:-9,s:.94,rot:24});
L3.sway=S.group({x:SC[0],y:SC[1]+158});L3.sl=S.group({y:236,s:1.16});L3.back=art([-240,-240,480,390],slingBack,{res:1.25,lift:18});L3.bundle=art([-215,-125,340,215],bundleArt,{res:1.35,lift:9});L3.nb=mkNewborn();L3.front=art([-240,-70,480,260],slingFront,{res:1.25,lift:14});
L3.sl.add(L3.back,L3.nb,L3.bundle,L3.front);L3.sway.add(L3.sl);L3.sway.sway({rot:1.5,period:4.6});L3.nb.head.sway({rot:1.4,period:5.2});
L3.halo=S.glow({x:SC[0],y:1130,r:330,color:'#ffcf86',a:.34,z:-20});L3.rail=art([-140,680,1360,780],railArt,{res:.5,blur:7,shadow:0,lift:0,z:80});
// the film: arrives full stage, then hangs on the left
const FR3={x:192,y:806,s:.345,rot:-5},film=art([-630,-510,1260,1030],filmArt,{res:1,x:540,y:962,z:20,lift:30,sh:.65});
const fp=(x,y,t)=>{const s=film.get('s',t),a=film.get('rot',t)*RAD;return[film.get('x',t)+s*(x*Math.cos(a)-y*Math.sin(a)),film.get('y',t)+s*(x*Math.sin(a)+y*Math.cos(a))]};
film.from(t3.c.t0-.28,{x:1760,rot:5},.52,'soft').to(at('b3','2004')-.1,{...FR3},.86,'io');
const swA=t=>L3.sway.get('rot',t)*RAD+1.5*RAD*Math.sin(t/4.6*TAU),swP=(x,y)=>t=>{const a=swA(t),X=x*1.16,Y=236+y*1.16;return[L3.sway.get('x',t)+X*Math.cos(a)-Y*Math.sin(a),L3.sway.get('y',t)+X*Math.sin(a)+Y*Math.cos(a)]},ringPt=swP(-18,-204),eyePt=swP(-206,-36);
// gold thread: loose, then tight on "linked"; steel thread: stays slack
const thr=(p0,p1,sag,n=28)=>{const p=[];for(let i=0;i<=n;i++){const u=i/n;p.push([lerp(p0[0],p1[0],u),lerp(p0[1],p1[1],u)+4*u*(1-u)*sag])}return p};
const tight=t=>{const a=prog(t,t3.l-.06,.16,'in'),q=t-t3.l-.1;return lerp(150,16,a)+(q>0?Math.sin(q*26)*20*Math.exp(-q*4.2):0)+prog(t,tNei,.4,'io')*170};
const slack=t=>84+7*Math.sin(t*1.6)+prog(t,tNei,.45,'io')*120-(t>t3.pt?Math.sin(clamp((t-t3.pt)/.5)*Math.PI)*70:0);
const T1=t=>{const u=prog(t,t3.s-.1,.5,'io');const a=fp(600,60,t),b=ringPt(t);return[a,[lerp(a[0],b[0],u),lerp(a[1],b[1],u)],u]},T2=t=>{const u=prog(t,t3.br-.5,.55,'io');const a=fp(40,500,t),b=eyePt(t);return[a,[lerp(a[0],b[0],u),lerp(a[1],b[1],u)],u]};
const drop1=t=>prog(t,tNei+.12,.6,'in')*900,drop2=t=>prog(t,tNei+.2,.6,'in')*900;
L3.t2=S.dyn((c,t)=>{const[a,b,u]=T2(t);if(u<=0)return;const p=thr(a,[b[0],b[1]+drop2(t)],slack(t)*u);cordLine(c,p,6,'#b9c9dc','#ffffff')},{z:4,t0:t3.br-.5});
L3.t1=S.dyn((c,t)=>{const[a,b,u]=T1(t);if(u<=0)return;const p=thr(a,[b[0],b[1]+drop1(t)],tight(t)*u);cordLine(c,p,8.5,'#e9b440','#fff3c4')},{z:12,t0:t3.s-.1});
const mid=(T0,sg,dr,k)=>t=>{const[a,b]=T0(t);return[lerp(a[0],b[0],k),lerp(a[1],b[1]+dr(t),k)+4*k*(1-k)*sg(t)]},m1=mid(T1,tight,drop1,.40),m2=mid(T2,slack,drop2,.24);
const hang=(n,m)=>{const g=n.get.bind(n);n.get=(p,t)=>p==='x'?m(t)[0]+g(p,t):p==='y'?m(t)[1]+g(p,t):g(p,t);return n};
L3.p1=hang(art([-185,-22,370,300],c=>{lines(c,[[[-120,6],[0,-14],[120,6]]],{color:'#8a5a14',w:5});plaqueArt(330,262,'gold','2.27',138,'odds ratio','95% CI 1.11 to 4.66')(c)},{res:1.3,lift:22,z:24}),m1);L3.p1.t0=t3.l-.02;L3.p1.from(t3.l-.02,{s:.12,rot:-34},.36,'back').sway({rot:2.2,period:3.1});
L3.p2=hang(art([-160,-22,320,262],c=>{lines(c,[[[-90,6],[0,-14],[90,6]]],{color:'#5f7391',w:5});plaqueArt(296,222,'steel','1.9',110,'odds ratio, term','95% CI 1.0 to 3.4',29)(c)},{res:1.3,lift:20,z:16}),m2);L3.p2.t0=t3.pt-.06;L3.p2.from(t3.pt-.06,{s:.12,rot:30},.38,'back').sway({rot:2.6,period:3.7,phase:.3});
scl.add(L3.wall,L3.halo,L3.head,L3.needle,L3.sway,L3.t2,L3.p2,L3.t1,L3.p1,L3.rail);
// "low": the pan rises, the needle swings down the scale and settles
const lowT=t3.low;L3.sway.to(t3.l+.02,{y:'+=9'},.12,'out').to(t3.l+.16,{y:'-=9'},.4,'back').to(lowT-.05,{y:'-=18',rot:-1.6},.5,'back').to(lowT+.5,{rot:0},.7,'io');L3.needle.to(lowT-.05,{rot:-78},.42,'back').to(lowT+.5,{rot:-68},.5,'io');
// ================= order of b2b, b3, b4: the film slides over the close-up, shrinks to show the scale, grows back, then rolls up like a blind =================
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
// pressure rings leave the sore root tip, bacteria drift out of the canals
L4.r=S.dyn((c,t)=>{for(const[t0,k]of[[tWhat,1],[tXr-.1,.7],[tNec,1.1]])for(const p of LP)for(let i=0;i<2;i++){const q=(t-t0-i*.16)/.8;if(q<0||q>1)continue;c.save();c.globalAlpha=(1-q)*.8*Math.min(1,k);c.lineWidth=7*(1-q)+2;c.strokeStyle='#ff6a3c';c.beginPath();c.arc(p[0],p[1],p[2]*(.9+q*1.0),0,7);c.stroke();c.lineWidth*=.35;c.strokeStyle='#ffe2b0';c.stroke();c.restore()}},{z:2});
L4.b=(()=>{const r=rng(41),b=[...Array(34)].map((_,i)=>({k:i%2,p:r(),a:r()*TAU,d:.2+r()*.75,w:r()*180,v:.10+r()*.08,s:3.6+r()*2.4}));return S.dyn((c,t)=>{for(const g of b){const p=LP[g.k],u=(g.p+t*g.v)%1,x=p[0]+(g.k?6:-2)+Math.cos(g.a)*p[2]*g.d*u,y=p[1]-34+Math.sin(g.a)*p[2]*g.d*u*.8+30*u,f=Math.min(1,u*6)*Math.min(1,(1-u)*4);c.save();c.globalAlpha=f;c.translate(x,y);c.rotate((g.w+t*50)*RAD);c.fillStyle='rgba(30,4,12,.45)';c.beginPath();c.roundRect(-g.s*1.5+1.5,-g.s*.6+3,g.s*3,g.s*1.2,g.s*.6);c.fill();c.fillStyle='#d5e07c';c.beginPath();c.roundRect(-g.s*1.5,-g.s*.6,g.s*3,g.s*1.2,g.s*.6);c.fill();c.restore()}},{z:2})})();
L4.sh=S.dyn((c,t)=>{const x=rollX(t),g=c.createLinearGradient(x,0,x+190,0);g.addColorStop(0,'rgba(4,8,24,.62)');g.addColorStop(.35,'rgba(4,8,24,.26)');g.addColorStop(1,'rgba(4,8,24,0)');c.fillStyle=g;c.fillRect(x-10,420,200,1080)},{z:3});
liv.add(L4.t,L4.g1,L4.g2,L4.g3,L4.b,L4.r,L4.sh);stage(liv,{order:9});vis(liv,[tRoll-.1,tUn+.42]);
// the rolled part of the film, with light sliding round it
S.dyn((c,t)=>{const x=rollX(t);if(x>1160)return;const u=clamp((1180-x)/690),R=20+9*u,X=x-R*.2;c.save();const g=c.createLinearGradient(X-R,0,X+R,0);[[0,'#5a6c80'],[.16,'#dfeaf3'],[.30,'#ffffff'],[.52,'#a9bccd'],[.82,'#4c5d70'],[1,'#27333f']].forEach(([o,k])=>g.addColorStop(o,k));c.fillStyle='rgba(4,8,24,.4)';c.fillRect(X-R-9,452,12,1014);c.fillStyle=g;c.fillRect(X-R,452,2*R,1014);
 // turns of film seen at the cut edge
 for(const[o,a]of[[.62,.5],[.78,.36],[.9,.24]]){c.strokeStyle=`rgba(20,30,42,${a})`;c.lineWidth=2;c.beginPath();c.moveTo(X+R*o,452);c.lineTo(X+R*o,1466);c.stroke()}
 c.globalAlpha=.16;c.strokeStyle='#ffffff';c.lineWidth=3;for(let i=0;i<9;i++){const y=520+i*108+((1180-x)*.6)%108;c.beginPath();c.moveTo(X-R*.7,y);c.lineTo(X+R*.5,y+26);c.stroke()}c.restore()},{order:11,t0:tRoll,t1:tUn+.42});
S.sfx(t3.c.t0-.2,'slide',.8).sfx(at('b3','2004')-.05,'whoosh',.5).sfx(t3.l+.04,'snip',.55).sfx(lowT,'thud',.6).sfx(t3.pt,'tap',.6).sfx(tNei+.1,'drop',.6).sfx(tGrow,'slide',.6).sfx(tRoll+.05,'flip',.8).sfx(tNec,'thud',.7);
for(const g of[flm,liv])g.cam.to(tRoll+.1,{s:1.13,y:22,x:14},2.2,'sine').to(tUn-.04,{s:1,y:0,x:0},.38,'io');
// ================= b5a: the lab. A sliced female phantom on the bench, the x-ray tube at its jaw, one gold sensor deep in the abdomen =================
const t5={f:at('b5','fetal'),d:at('b5','dose'),lab:at('b5','lab'),ph:at('b5','phantom'),sl:at('b5','sliver'),yr:at('b5','yearly'),li:at('b5','limit')},t5s=at('b5','the');
const labWall=c=>{c.fillStyle=lg(c,0,560,0,1440,[[0,'#5d7f95'],[.5,'#3d5d78'],[1,'#1b2c45']]);c.fillRect(-120,520,1340,940);
 // steel panels with rivets, a shelf of lead bricks, a round lead-glass window, conduit
 const r=rng(5);for(let j=0;j<4;j++)for(let i=0;i<5;i++){const x=-110+i*268+(j%2)*-90,y=540+j*232;const k=mix('#54768d','#22374f',j*.26+r()*.10);const s=G.rrect(x,y,256,220,9);cut(c,s,{color:k,to:mix(k,'ink',.32),lift:9,rough:.5,rim:1});inner(c,s,5,6,9,'rgba(214,238,250,.32)');for(const[u,v]of[[16,16],[240,16],[16,204],[240,204]]){dot(c,x+u+1.5,y+v+2.5,6,'#0c1a2c',.45);dot(c,x+u,y+v,5.4,'#9db7c6');dot(c,x+u-1.4,y+v-1.6,2,'#eaf4fa',.9)}for(let q=0;q<7;q++)ln(c,[[x+20+r()*90,y+22+r()*180],[x+130+r()*110,y+22+r()*180]],'#dff0f8',1,.07)}
 const W=[930,1046];plate(c,[el(...W,196,196,90)[0]],{m:'steel',lift:18,a:.5});for(let i=0;i<14;i++){const a=i/14*TAU;screw(c,W[0]+Math.cos(a)*175,W[1]+Math.sin(a)*175,9,i*40,'steel')}hole(c,el(...W,152,152,80),{color:'#f2c97a',to:'#7a4a2a',depth:16,rough:.2,sh:.8,paint:q=>{rad(q,W[0]-30,W[1]-40,210,'#fff1c2',.95);cut(q,G.rect(W[0]-170,W[1]+44,340,130),{color:'#5a3a2c',to:'#2b1a1c',lift:4,rough:.4});
  // a person at the controls behind the glass, soft and small
  cut(q,loop([[W[0]-58,W[1]+70],[W[0]-50,W[1]+10],[W[0]-18,W[1]-8],[W[0]+16,W[1]-8],[W[0]+48,W[1]+10],[W[0]+56,W[1]+70]]),{color:'#dfe9f2',to:'#8fa6bd',lift:5,rough:.5});cut(q,el(W[0],W[1]-40,27,32,30),{color:'#a9714c',to:'#7a4a2e',lift:4,rough:.3});cut(q,loop([[W[0]-30,W[1]-34],[W[0]-28,W[1]-72],[W[0]+4,W[1]-82],[W[0]+30,W[1]-66],[W[0]+30,W[1]-36],[W[0]+20,W[1]-56],[W[0]-14,W[1]-58]]),{color:'#33211c',lift:3,rough:.4})}});
 c.save();tr(c,el(...W,152,152,80));c.clip();const g=c.createLinearGradient(W[0]-160,W[1]-160,W[0]+120,W[1]+160);[[0,.5],[.28,.08],[.36,.36],[.46,.05],[1,.02]].forEach(([o,a])=>g.addColorStop(o,`rgba(255,250,232,${a})`));c.fillStyle=g;c.fillRect(W[0]-170,W[1]-170,340,340);c.restore();
 // trefoil sign
 const Q=[118,1086],sg=G.tf(G.rrect(-96,-96,192,192,18),{x:Q[0],y:Q[1],rot:0});cut(c,sg,{color:'#f6c93f',to:'#d89a1c',lift:10,rough:.5});inner(c,sg,5,6,8,'rgba(255,250,210,.8)');for(let i=0;i<3;i++)cut(c,G.arc(Q[0],Q[1],20,70,-120+i*120,-60+i*120),{color:'#3b1f3a',to:'#241226',lift:3,rough:.3});cut(c,el(...Q,12,12,24),{color:'#3b1f3a',lift:3,rough:.2});for(const[u,v]of[[-80,-80],[80,-80],[-80,80],[80,80]])screw(c,Q[0]+u,Q[1]+v,7,u,'steel');
 plate(c,G.rrect(748,640,300,116,16),{m:'steel',lift:12,a:.5});hole(c,G.rrect(764,656,268,84,8),{color:'#5a1a1c',to:'#36100f',depth:7,rough:.2});word(c,'X-RAY ON',898,698,46,'#8d3a30',{w:800,press:0});for(const x of[757,1039])for(const y of[649,747])screw(c,x,y,5,x,'steel');
 for(const[y,w]of[[1238,26],[1276,18]]){const p=G.rect(-120,y,1340,w);cut(c,p,{color:'#8ea9ba',to:'#3a5268',lift:9,rough:.2});ln(c,[[-120,y+w*.3],[1220,y+w*.3]],'#eef8ff',w*.12,.6)}
 rad(c,560,930,640,'#dff2ff',.20);rad(c,-60,1420,520,'#071223',.6);rad(c,1140,1440,560,'#071223',.55)};
// ---- phantom: outline half-width by height, cut into slabs seen from a little above ----
const PW=cr([[0,26],[14,50],[44,72],[84,81],[124,79],[158,70],[186,54],[204,45],[226,42],[244,48],[262,84],[284,136],[312,170],[346,178],[392,170],[440,166],[490,158],[540,146],[588,146],[640,162],[700,182],[790,190]],8);
const pw=y=>{for(let i=1;i<PW.length;i++)if(PW[i][0]>=y){const a=PW[i-1],b=PW[i];return lerp(a[1],b[1],(y-a[0])/((b[0]-a[0])||1))}return PW[PW.length-1][1]},pd=y=>pw(y)*.25;
const SL=[0,30,60,90,120,150,180,208,238,268,304,340,376,412,448,484,520,556,592,628,664,700,736,772],SENS=17; // slab 17 carries the sensor
const arcF=(y,sg,n=30)=>[...Array(n+1)].map((_,i)=>{const a=Math.PI*i/n;return[-Math.cos(a)*pw(y),y+sg*Math.sin(a)*pd(y)]});
const slabArt=i=>c=>{const y0=SL[i],y1=SL[i+1]||y0+34,top=[[...arcF(y0,-1),...arcF(y0,1).reverse()]],rim=[...arcF(y0,1)],bot=[...arcF(y1,1)];const L=[];for(let k=0;k<=5;k++)L.push([-pw(lerp(y0,y1,k/5)),lerp(y0,y1,k/5)]);const R=L.map(([x,y])=>[-x,y]).reverse();const side=[[...L,...bot,...R,...[...rim].reverse()]],all=[[...arcF(y0,-1).slice().reverse().map(p=>p),...L.slice(1),...bot,...R.slice(0,-1)]];
 const head=y0<205,neck=y0>=205&&y0<262,k0=mix('#e9c79a','#c99866',clamp(y0/900));cut(c,side,{color:k0,to:mix(k0,'#8a5630',.35),lift:0,rough:.2,rim:.6,paint:q=>{const w=pw((y0+y1)/2);q.fillStyle=lg(q,-w,0,w,0,[[0,'rgba(120,62,24,.30)'],[.16,'rgba(255,248,226,.50)'],[.42,'rgba(255,240,206,.12)'],[.78,'rgba(96,44,20,.32)'],[1,'rgba(52,20,16,.68)']]);q.fillRect(-w-20,y0-60,2*w+40,140);
  // face pressed across the slabs
  if(head){const f=(p,w,a,k='#7a4424')=>{ln(q,cr(p,8).map(([x,y])=>[x+2,y+3]),'#fff4da',w*.8,a*.8);ln(q,cr(p,8),k,w,a)};f([[-60,98],[-40,90],[-20,98]],4.5,.6);f([[20,98],[40,90],[60,98]],4.5,.6);f([[-58,116],[-40,122],[-22,116]],4,.7);f([[22,116],[40,122],[58,116]],4,.7);f([[-4,104],[-13,146],[-4,153],[8,151]],4,.55);f([[-24,178],[-8,173],[0,176],[8,173],[24,178]],4.5,.7);f([[-15,186],[0,190],[15,186]],3.5,.5)}
  // slab number and drilled marks
  if(!head&&!neck){const yy=(y0+y1)/2+pd(y1)*.93;word(q,String(i+1),w*.52,yy-6,15,'#6b3c1c',{w:700,a:.75,press:.5})}
  ln(q,arcF(y1-2,1),'#4a2412',3,.55);ln(q,arcF(y0+4,1),'#fff6de',2.4,.65)}});
 // top face: tissue-equivalent section with plug holes
 cut(c,top,{color:'#f4dcb4',to:'#d2a672',lift:0,rough:.15,rim:.9,paint:q=>{const w=pw(y0),d=pd(y0);ln(q,[...arcF(y0,1)],'#fffaf0',3,.8);if(y0>260){for(const s of[-1,1])cut(q,G.tf(G.blob(0,0,w*.32,d*.55,{seed:i*2+s+9,amp:.1}),{x:s*w*.40,y:y0-d*.05}),{color:y0<520?'#e3a48c':'#d9b48a',to:y0<520?'#b8705e':'#b98a5c',lift:2,rough:.3});cut(q,el(0,y0+d*.5,w*.12,d*.24,24),{color:'#fff7e6',to:'#e6d2ae',lift:2,rough:.3})}for(let j=-2;j<=2;j++)for(let k=-5;k<=5;k++){const x=k*w*.17,y=y0+j*d*.36;if((x/w)**2+((y-y0)/d)**2>.78)continue;q.save();q.translate(x,y);q.scale(1,.42);dot(q,0,2.6,5.6,'#6b3a1c',.7);dot(q,0,0,5,'#fff1d6',.95);dot(q,.6,1,3.2,'#b07a48',.7);q.restore()}}})};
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
const jaw=[PX[0]-52*PS,PX[1]+168*PS];
// beam: a pale cone from the tube through the jaw, level with the teeth, and out behind the head. Nothing points at the abdomen
L5.beam=S.dyn((c,t)=>{const k=Math.max(0,...[[t5.d-.02,1]].map(([a,h])=>t<a?0:h*Math.exp(-(t-a)*3.2)*Math.min(1,(t-a)/.05)));if(k<.01)return;c.save();c.globalCompositeOperation='screen';const g=c.createLinearGradient(370,0,700,0);g.addColorStop(0,`rgba(226,246,255,${.9*k})`);g.addColorStop(.5,`rgba(206,236,255,${.62*k})`);g.addColorStop(.72,`rgba(200,232,255,${.34*k})`);g.addColorStop(1,'rgba(180,220,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(374,770);c.lineTo(700,766);c.lineTo(700,900);c.lineTo(374,866);c.closePath();c.fill();c.restore()},{z:14});
// the little that scatters down the body, drawn as one hair-thin broken line to the sensor
L5.scat=S.dyn((c,t)=>{const lift=L5.slabs[SENS-1].get('y',t)*PS,a=[jaw[0]+30,jaw[1]+lift*1.2],b=[PX[0],PX[1]+SL[SENS]*PS],p=cr([a,[PX[0]+18,900+lift*.8],[PX[0]-34,1060+lift*.6],[PX[0]+10,1160+lift*.3],b],14),u=clamp((t-t5.d-.06)/.42);if(u<=0)return;const n=Math.max(2,Math.round(p.length*u));c.save();c.globalAlpha=.9;c.lineCap='round';c.strokeStyle='rgba(60,24,4,.35)';c.lineWidth=5;c.beginPath();p.slice(0,n).forEach(([x,y],i)=>i?c.lineTo(x+1,y+3):c.moveTo(x+1,y+3));c.stroke();c.setLineDash([3,11]);c.lineDashOffset=-t*60;c.strokeStyle='#fff2b8';c.lineWidth=3.4;c.beginPath();p.slice(0,n).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore()},{z:12});
L5.on=art([740,632,316,132],c=>{const g=G.rrect(764,656,268,84,8);cut(c,g,{color:'#ff8a4a',to:'#d8372a',lift:0,rough:.2});rad(c,898,690,150,'#ffe9a8',.8);word(c,'X-RAY ON',898,698,46,'#fffbe6',{w:800,press:0})},{res:1.4,shadow:0,lift:0,z:-189,a:0});L5.onG=S.glow({x:898,y:698,r:260,color:'#ff6a3a',a:0,z:-180});for(const[a,h]of[[t5.d-.04,.5]]){L5.on.to(a,{a:1},.05,'out').to(a+h,{a:0},.25,'io');L5.onG.to(a,{a:.6},.05,'out').to(a+h,{a:0},.25,'io')}
lab.add(L5.wall,L5.on,L5.onG,L5.ph,L5.beam,L5.tube,L5.scat,L5.fore);
// on "phantom" the slabs lift apart from the abdomen up, one after another, and the gold sensor shows
for(let i=0;i<SENS;i++){const k=SENS-i;L5.slabs[i].to(t5.lab-.10+(SENS-1-i)*.014,{y:-(46+k*1.6)},.5,'back')}
L5.gl.to(t5.d+.42,{a:.9,s:1.2},.14,'out').to(t5.lab+.1,{a:.85,s:1.3},.3,'out');
L5.tube.to(t5.f-.3,{x:'+=16'},.4,'io').to(t5.d-.04,{x:'-=12'},.07,'out').to(t5.d+.05,{x:'+=12'},.35,'io');
// ================= b5b: the yearly limit is a stack of exactly 100 sheets, 5 px each. The measured dose is less than the one gold sheet on top =================
const SY=1300,SH=5,SN=100,ST=SY-SN*SH,SX=214; // stack: base, sheet, count, top edge, left edge
const deskBack=c=>{c.fillStyle=lg(c,0,560,0,1440,[[0,'#24465a'],[.55,'#1a3247'],[1,'#0a1626']]);c.fillRect(-120,520,1340,940);const r=rng(14);
 // the lab behind, thrown out of focus: round window, sign, panels
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){c.fillStyle=`rgba(120,170,196,${.05+r()*.06})`;c.fillRect(-90+i*300+j*-60,540+j*150,276,136)}
 rad(c,930,700,170,'#ffd48a',.75);dot(c,930,700,110,'#ffe3a8',.38);rad(c,170,720,120,'#f6c93f',.5);for(let i=0;i<16;i++)dot(c,60+r()*1000,590+r()*230,8+r()*26,r()>.5?'#ffe1a0':'#bfe3f2',.05+r()*.10)};
const deskTop=c=>{const s=loop([[-140,1262],[540,1250],[1240,1262],[1260,1520],[-160,1520]]);cut(c,s,{color:'#3a2c33',to:'#160f1a',lift:12,rough:.8,paint:q=>{for(let i=0;i<26;i++){const y=1262+i*8+Math.sin(i)*3;ln(q,cr([[-140,y],[300,y+4*Math.sin(i*1.7)],[760,y-3],[1240,y+2]],10),i%2?'#6b4d4a':'#120b14',1.6,.4)}rad(q,520,1290,560,'#ffce8a',.25)}})};
// front of the stack: one hundred cut edges; the print sits on them like a painted book edge
const edgeOff=(()=>{const r=rng(33);return[...Array(SN)].map(()=>[(r()-.5)*9,r()])})();
const stackArt=c=>{ // top face of the pile, seen a little from above
 const tf=[[[SX+4,ST],[SX+120,ST-62],[1300,ST-62],[1300,ST]]];cut(c,tf,{color:'#fffaf0',to:'#e8dcc6',lift:0,rough:.4,paint:q=>{for(let i=0;i<5;i++)ln(q,[[SX+20+i*22,ST-6-i*11],[1300,ST-6-i*11]],'#c9b796',1.2,.3)}});
 for(let i=0;i<SN;i++){const y=SY-(i+1)*SH,[o,k]=edgeOff[i],x=SX+o,ten=(i+1)%10===0;c.fillStyle=ten?mix('#c9d6e4','#aebfd2',k*.5):mix('#fff8ea','#ead9b8',k*.8);c.fillRect(x,y,1300-x,SH);c.fillStyle='rgba(255,255,255,.75)';c.fillRect(x,y,1300-x,1.1);c.fillStyle='rgba(96,60,30,.42)';c.fillRect(x,y+SH-1.3,1300-x,1.3);c.fillStyle='rgba(60,34,20,.20)';c.fillRect(x,y,3,SH)}
 c.fillStyle=lg(c,SX,0,1100,0,[[0,'#ffe59a'],[.4,'#f2b83a'],[.7,'#fff0b8'],[1,'#c88a24']]);c.fillRect(SX+2,ST,1300,SH);c.fillStyle='rgba(90,50,8,.55)';c.fillRect(SX+2,ST+SH-1,1300,1);
 const g=c.createLinearGradient(SX,0,1140,0);[[0,'rgba(50,26,14,.42)'],[.05,'rgba(50,26,14,.10)'],[.2,'rgba(255,240,200,.16)'],[.7,'rgba(60,30,20,.10)'],[1,'rgba(30,14,20,.55)']].forEach(([o,k])=>g.addColorStop(o,k));c.fillStyle=g;c.fillRect(SX-6,ST+SH,1300,SN*SH-SH);const v=c.createLinearGradient(0,ST,0,SY);v.addColorStop(0,'rgba(255,240,206,.18)');v.addColorStop(.6,'rgba(60,30,20,0)');v.addColorStop(1,'rgba(40,20,24,.42)');c.fillStyle=v;c.fillRect(SX-6,ST+SH,1300,SN*SH-SH)};
const printArt=c=>{word(c,'1 mSv',648,1002,250,'#1d3a78',{w:800,press:0,ls:-4});word(c,'yearly public limit',640,1166,70,'#1d3a78',{w:700,press:0});c.save();c.globalCompositeOperation='source-atop';for(let i=0;i<SN;i++){const y=SY-(i+1)*SH;c.fillStyle='rgba(190,212,250,.42)';c.fillRect(200,y,1000,1.2);c.fillStyle='rgba(6,14,44,.55)';c.fillRect(200,y+SH-1.4,1000,1.4);if(edgeOff[i][1]>.6){c.fillStyle='rgba(255,248,230,.13)';c.fillRect(200,y,1000,SH)}}c.restore()};
const leafS=G.svg('M-236 -98 C-120 -108 120 -94 236 -102 L240 92 C140 104 -110 88 -238 100Z');
const leafArt=c=>{cut(c,leafS,{color:'#ffd873',to:'#c88a24',lift:14,rough:.8,rim:1.6,paint:q=>{foil(q,-240,-110,480,220,{a:.75,angle:-24});for(let i=0;i<7;i++)ln(q,cr([[-236,-80+i*28],[-60,-88+i*29],[120,-74+i*28],[236,-84+i*28]],10),i%2?'#fff3c4':'#8f5a12',1.4,.28)}});inner(c,leafS,-8,-10,22,'rgba(110,60,6,.5)');inner(c,leafS,6,8,9,'rgba(255,252,220,.95)');word(c,'<1%',0,0,176,'#4a2a04',{w:800,press:.7,ls:-4})};
const tweezArt=c=>{ // tips at 0,0, body to the upper right
 const A=G.svg('M-6 4 C60 -26 190 -96 330 -170 C430 -222 560 -272 700 -318 L716 -272 C580 -226 452 -176 352 -124 C220 -56 80 12 4 18 Z'),B1=G.svg('M-10 -8 C40 -62 150 -160 300 -236 C420 -296 560 -340 696 -372 L708 -330 C574 -298 440 -252 324 -196 C180 -124 70 -40 -2 8 Z');for(const[s,k]of[[A,1],[B1,0]]){cut(c,s,{color:k?'#c8d5e0':'#f2f7fb',to:k?'#66798f':'#93a7bb',lift:14,rough:.2,rim:1.2});inner(c,s,-3,-9,12,'rgba(30,50,80,.6)');inner(c,s,3,6,6,'rgba(255,255,255,.95)')}for(let i=0;i<9;i++)ln(c,[[330+i*20,-228-i*9.4],[344+i*20,-196-i*9.4]],'#4f647c',4,.6)};
// brass height gauge: ten divisions, two jaws
const gaugeArt=c=>{const b=G.rrect(38,690,84,700,8);plate(c,b,{m:'brass',lift:16,a:.65});for(let i=0;i<=50;i++){const y=SY-i*10,L=i%5===0;ln(c,[[122,y],[L?84:102,y]],'#4a2c08',L?4:2,.85);ln(c,[[122,y+2.4],[L?84:102,y+2.4]],'#fff3c6',1.2,.5)}for(const[y,t]of[[SY-15,'0'],[SY-250,'50'],[ST+14,'100']])word(c,t,62,y,26,'#3f2506',{w:800,press:.4,rot:0});const j=G.svg(`M34 ${SY+2} L300 ${SY+2} L318 ${SY+12} L150 ${SY+36} L34 ${SY+36}Z`);plate(c,j,{m:'brass',lift:9})};
const jawArt=c=>{const j=G.svg('M-92 -40 L24 -40 L40 -26 L190 -14 L206 -2 L-92 -2 Z');plate(c,G.rrect(-96,-58,132,74,10),{m:'gold',lift:12});plate(c,j,{m:'gold',lift:9});screw(c,-30,-26,13,34,'brass');for(const x of[-78,14])screw(c,x,-26,6,x,'brass')};
const loupeArt=c=>{const s=[el(1196,1356,232,232,90)[0],el(1196,1356,180,180,80)[0]];cut(c,s,{color:'#1a1320',to:'#070510',lift:16,rough:.4});inner(c,s,9,12,16,'rgba(255,196,120,.45)')};
const stk=S.group({}),L6={};
L6.bg=art([-120,520,1340,940],deskBack,{res:.4,blur:16,shadow:0,lift:0,z:-220});L6.desk=art([-160,1230,1420,300],deskTop,{res:.8,lift:0,shadow:0,z:-20});L6.st=art([SX-14,ST-70,1100-SX+80,SN*SH+76],stackArt,{res:1.15,lift:30,sh:.8});L6.pr=art([230,850,880,360],printArt,{res:1.15,lift:0,shadow:0});L6.pr.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];L6.pr.o.dir='right';
L6.g=art([20,670,310,730],gaugeArt,{res:1.2,lift:16,z:8});L6.j=art([-110,-70,330,96],jawArt,{res:1.4,lift:14,x:104,y:ST-104,z:14});
L6.leaf=art([-250,-112,500,226],leafArt,{res:1.4,lift:30,sh:.7,z:30,x:660,y:ST-26});L6.tw=art([-24,-384,750,414],tweezArt,{res:1.1,lift:36,sh:.6,x:900,y:560,z:34});L6.fore=art([930,1090,520,440],loupeArt,{res:.45,blur:9,shadow:0,lift:0,z:90});L6.gl=S.glow({x:470,y:720,r:330,color:'#ffcf6a',a:0,z:-10});
L6.run=S.dyn((c,t)=>{const q=(t-t5.sl-.5)/1.1;if(q<0||q>1.9)return;c.save();c.globalCompositeOperation='screen';for(const o of[0,.55]){const x=lerp(1120,560,clamp(q-o)),a=Math.sin(Math.PI*clamp(q-o));if(a<=0)continue;const g=c.createRadialGradient(x,0,0,x,0,120);g.addColorStop(0,`rgba(255,240,180,${.9*a})`);g.addColorStop(1,'rgba(255,210,110,0)');c.save();c.translate(0,ST+2);c.scale(1,.12);c.fillStyle=g;c.fillRect(x-120,-120,240,240);c.restore()}c.restore()});
stk.add(L6.bg,L6.desk,L6.st,L6.pr,L6.run,L6.g,L6.j,L6.gl,L6.leaf,L6.tw,L6.fore);
// the leaf lies flat on the pile as a hair of gold, is lifted, and turns to face us
const tS=t5.sl;for(const[k,v]of[['sy',.05],['sx',1.0]])L6.leaf.k[k]=[{t:-1e9,d:0,a:v,b:v,e:u=>u}];
L6.leaf.to(tS-.06,{y:ST-60,rot:-3},.22,'out').to(tS+.12,{sy:1,x:470,y:ST-86,rot:-4},.5,'back').to(tS+.7,{rot:-2},.8,'sine').to(t5.yr,{y:'-=4'},.9,'sine');
L6.tw.to(tS-.42,{x:884,y:ST-34},.34,'out').to(tS-.06,{y:ST-74},.22,'out').to(tS+.12,{x:694,y:ST-108,rot:-4},.5,'back').to(tS+.7,{rot:-2},.8,'sine').to(t5.yr,{y:'-=4'},.9,'sine');L6.gl.to(tS+.1,{a:.5},.3,'out');
L6.j.to(t5.yr-.16,{y:ST+4},.3,'bounce');L6.pr.to(t5.yr-.1,{wipe:1},.5,'io');
// ================= b6: a sunlit arcade. Two rows of eight women; in each row exactly one delivers early =================
const ARC={a:'#f6c9a0',b:'#d98f6a',c:'#8f4a48',deep:'#5a2a3c'};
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
 const d=big?loop([[4,-262],[-16,-256],[-31,-226],[-34,-206],[-50,-184],[-66,-152],[-60,-120],[-50,-92],[-54,-52],[-20,-46],[20,-48],[54,-54],[48,-104],[38,-146],[25,-186],[27,-228],[20,-256]]):loop([[4,-262],[-16,-256],[-31,-226],[-31,-204],[-30,-176],[-38,-140],[-46,-96],[-54,-52],[-20,-46],[20,-48],[54,-54],[48,-104],[38,-146],[25,-186],[27,-228],[20,-256]]);
 cut(c,d,{color:mix(dr,'#ffffff',.10),to:dk,lift:5,rough:.5,paint:q=>{const r=rng(o.seed||3);if(o.pat===0)for(let i=0;i<46;i++){const x=-70+((i*.618)%1)*130,y=-250+i*4.6;blossom(q,x,y,6.5+r()*2,{color:mix(dr,'#ffffff',.55),heart:'#f6d98a',lift:.8,two:false,rot:r()*70})}
  if(o.pat===1)for(let i=0;i<13;i++)ln(q,cr([[-74,-250+i*17],[-20,-240+i*17],[60,-252+i*17]],8),mix(dr,'#ffffff',.6),3.2,.7);
  if(o.pat===2)for(let j=0;j<15;j++)for(let i=0;i<10;i++)dot(q,-70+i*15+(j%2)*7.5,-250+j*14,2.6,mix(dr,'#ffffff',.65),.85);
  if(o.pat===3)for(let i=0;i<12;i++)ln(q,cr([[-6+i*2,-190],[-40+i*8,-120],[-56+i*10,-44]],8),mix(dr,'ink',.35),2,.4);
  // folds from the belly to the hem
  for(let i=0;i<6;i++){const p=cr([[big?-40+i*12:-20+i*8,big?-108:-172],[-44+i*17,-76],[-50+i*20,-46]],8);ln(q,p.map(([x,y])=>[x+2,y+1]),mix(dr,'ink',.5),3,.34);ln(q,p,mix(dr,'#ffffff',.5),2,.42)}}});
 inner(c,d,-9,-10,20,T.rgb(T.hex(mix(dr,'ink',.72)),.7));inner(c,d,6,8,11,'rgba(255,250,232,.6)');if(big)rad(c,-38,-160,44,'#ffffff',.26);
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
 if(big){sk(limb([[8,-214,8.4],[14,-184,7.4],[-8,-160,6.4],[-34,-168,5.6]]),3);for(let i=0;i<3;i++)sk(limb([[-36,-171+i*4,3],[-47,-169+i*5,2.6]],4),1.2)}
 else{ // newborn in both arms
  const b=G.tf(loop([[-34,-6],[-24,-18],[4,-20],[30,-12],[34,4],[16,16],[-14,16],[-32,8]]),{x:-26,y:-196,rot:-14});cut(c,b,{color:'#fffaf0',to:'#dcc6a2',lift:4,rough:.4});inner(c,b,-4,-5,9,'rgba(150,96,50,.5)');sk(el(-54,-196,10.5,10.5,24),2);ln(c,cr([[-60,-196],[-57,-194],[-54,-196]],4),lo,1.6,.9);ln(c,cr([[-62,-203],[-54,-208],[-46,-202]],6),hc,3,.8);sk(limb([[10,-216,8.4],[16,-186,7.4],[-10,-178,6.6],[-40,-184,5.4]]),3);for(let i=0;i<3;i++)sk(limb([[-40,-187+i*4,2.8],[-50,-187+i*4.4,2.4]],4),1.2)}
 cut(c,sl,{color:mix(dr,'#ffffff',.2),to:dk,lift:3.4,rough:.3});inner(c,sl,-4,-5,9,T.rgb(T.hex(mix(dr,'ink',.7)),.6))};
// arches of one row, floor at y=0, 8 bays 130 wide
const BAY=130,BX=i=>85+i*BAY;
const arcadeArt=(sd,top)=>c=>{const w=G.rect(-120,-420,1340,430);cut(c,w,{color:ARC.a,to:ARC.b,lift:0,rough:0,rim:0,paint:q=>{const r=rng(sd);for(let j=0;j<11;j++)for(let i=0;i<13;i++){const x=-120+i*112+(j%2)*56,y=-420+j*40;q.fillStyle=`rgba(${r()>.5?'255,240,214':'120,50,40'},${.05+r()*.08})`;q.fillRect(x+2,y+2,108,36);ln(q,[[x,y],[x+112,y]],'#a85f48',1.4,.3)}}});
 for(let i=-1;i<9;i++){const x=BX(i),s=G.svg(`M${x-50} 10 L${x-50} -286 C${x-50} -364 ${x+50} -364 ${x+50} -286 L${x+50} 10Z`);cut(c,G.offset(s,8),{color:'#ffe6c6',to:'#cf8a66',lift:5,rough:.4});hole(c,s,{color:mix('#3f7f8c','#2a5a74',(i%2)*.6),to:'#1c3450',depth:18,rough:.3,sh:.8,paint:q=>{ // garden beyond the arch
   q.fillStyle=lg(q,0,-360,0,0,[[0,'#6fb0ac'],[.4,'#3f8291'],[.75,'#2c5a78'],[1,'#1c3a5a']]);q.fillRect(x-60,-370,120,390);cut(q,G.hill?[[...cr([[x-70,-120],[x-20,-150+((i*37)%30)],[x+30,-116],[x+70,-140]],8),[x+70,20],[x-70,20]]]:s,{color:'#2f6b7c',to:'#1d4460',lift:4,rough:1.2});cut(q,[[...cr([[x-70,-70],[x-10,-92+((i*53)%26)],[x+70,-66]],8),[x+70,20],[x-70,20]]],{color:'#235468',to:'#14304a',lift:4,rough:1.2})}});
  // capital and base of the column between bays
  const X=x+BAY/2;cut(c,G.rrect(X-15,-286,30,14,4),{color:'#fff0d8',to:'#d89a74',lift:3,rough:.3});cut(c,G.rrect(X-11,-272,22,262,3),{color:'#ffe2be',to:'#c98862',lift:4,rough:.3});ln(c,[[X-4,-268],[X-4,-16]],'#fff6e4',2.4,.7);ln(c,[[X+5,-268],[X+5,-16]],'#a8603f',2.4,.45);cut(c,G.rrect(X-16,-14,32,16,3),{color:'#fff0d8',to:'#cf8f6a',lift:3,rough:.3})}
 rad(c,300,-300,460,'#fff0c8',.26);rad(c,1160,-60,420,'#5a2030',.35)};
const FL1=950,BH=118,FL2=1408;
const beamFr=c=>{const s=G.rect(-120,FL1,1340,BH);cut(c,s,{color:'#fff0da',to:'#d9a27c',lift:16,rough:.5});inner(c,s,0,-14,22,'rgba(130,60,40,.5)');inner(c,s,0,8,8,'rgba(255,255,255,.95)');for(const y of[FL1+11,FL1+BH-12]){ln(c,[[-120,y],[1220,y]],'#a8603f',2.4,.55);ln(c,[[-120,y+2.6],[1220,y+2.6]],'#ffffff',1.6,.8)}for(let i=0;i<34;i++){const x=-110+i*40;for(const y of[FL1+BH-5])cut(c,G.rrect(x,y-4,24,9,3),{color:'#f8d9b8',to:'#c98862',lift:2,rough:.2})}
 const P=G.rrect(360,FL1+6,360,BH-16,12);plate(c,G.offset(P,6),{m:'gold',lift:6});hole(c,P,{color:'#1c4058',to:'#0d2237',depth:9,rough:.2,sh:.8})};
// carved gold number: hollow with gold leaf inside
const carve=(c,t,x,y,z,w=800)=>{c.save();c.font=font(z,w);c.textAlign='center';c.textBaseline='alphabetic';c.letterSpacing='-2px';const Y=y+z*.36;c.fillStyle='rgba(255,255,255,.95)';c.fillText(t,x+2.4,Y+3);c.fillStyle='#7a3f1c';c.fillText(t,x-1.6,Y-2.2);const g=c.createLinearGradient(0,y-z*.4,0,y+z*.4);g.addColorStop(0,'#c98718');g.addColorStop(.45,'#ffd45e');g.addColorStop(1,'#f3b52e');c.fillStyle=g;c.fillText(t,x,Y);c.restore()};
const numArt=c=>carve(c,'1 in 8',540,FL1+BH/2+1,120);
const lab1=c=>{word(c,'dental',176,FL1+38,42,'#6b2f2a',{w:800,press:.7});word(c,'treatment',176,FL1+80,42,'#6b2f2a',{w:800,press:.7});cut(c,G.svg(`M306 ${FL1+76} L328 ${FL1+38} L350 ${FL1+76}Z`),{color:'#c8455a',to:'#7d2436',lift:4,rough:.3})};
const lab2=c=>{word(c,'none',908,FL1+38,42,'#6b2f2a',{w:800,press:.7});word(c,'needed',908,FL1+80,42,'#6b2f2a',{w:800,press:.7});cut(c,G.svg(`M740 ${FL1+42} L762 ${FL1+80} L784 ${FL1+42}Z`),{color:'#2f7f86',to:'#174a55',lift:4,rough:.3})};
const hedge=c=>{const r=rng(19);for(let i=0;i<30;i++){const x=-80+i*42,l=70+r()*70;for(let k=0;k<3;k++)leaf(c,x+r()*20,1500,l+60*k*.5,-24+k*24+(r()-.5)*20,{color:'#241a3a',to:'#0c0818',lift:3,vein:false})}};
const W1=[[0,0,0,0,0],[2,1,3,1,2],[1,3,1,2,1],[3,2,3,3,2],[1,5,2,4,0],[0,4,0,5,3],[2,2,4,6,1],[3,0,1,7,3]],W2=[[2,2,2,4,1],[0,1,1,6,0],[3,0,0,1,2],[1,1,4,2,3],[0,3,1,3,2],[2,0,3,0,0],[1,5,0,5,1],[3,2,2,7,0]],EARLY=3;
const nicheArt=c=>{const s=G.svg('M-50 4 L-50 -286 C-50 -364 50 -364 50 -286 L50 4Z');cut(c,s,{color:'#ffe08a',to:'#d08f22',lift:0,rough:.3,paint:q=>{foil(q,-60,-370,120,380,{a:.6,angle:-30});for(let i=0;i<26;i++){const a=i/26*TAU;ln(q,[[Math.cos(a)*46,-250+Math.sin(a)*46],[Math.cos(a)*260,-250+Math.sin(a)*260]],i%2?'#fff6d0':'#b5751a',i%2?5:3,.34)}rad(q,0,-250,120,'#fffbe0',.8)}});inner(c,s,10,16,18,'rgba(90,40,10,.6)')};
const mkW=(w,i,row,x)=>{const o={skin:w[0],hair:w[1],style:w[2],dress:w[3],pat:w[4],seed:i*7+row,bib:row===0},bx=[-96,-346,168,356],g=S.group({x:BX(i)+x,y:row?FL2:FL1+2,z:row?14:10,s:.97});g.w=art(bx,womanArt(o),{res:1.5,lift:14,sh:.6});g.add(g.w);if(i===EARLY){g.n=art([-56,-370,112,380],nicheArt,{res:1.2,shadow:0,lift:0,a:0,x:BX(i),y:row?FL2+8:FL1,z:-66});g.b=art(bx,womanArt({...o,born:true}),{res:1.6,lift:18,sh:.6,a:0});g.add(g.b)}return g};
const frz=S.group({}),L7={};
L7.top=art([-120,-420,1340,432],arcadeArt(3),{res:.95,shadow:0,lift:0,z:-70,y:FL1});L7.bot=art([-120,-420,1340,432],arcadeArt(8),{res:.95,shadow:0,lift:0,z:-70,y:FL2+8});
L7.r1=W1.map((w,i)=>mkW(w,i,0,4));L7.r2=W2.map((w,i)=>mkW(w,i,1,4));
L7.beam=art([-120,FL1-10,1340,BH+24],beamFr,{res:1,lift:26,sh:.7,z:6});L7.num=art([340,FL1,400,BH],numArt,{res:1.5,shadow:0,lift:0,z:6});L7.l1=art([60,FL1,310,BH],lab1,{res:1.5,shadow:0,lift:0,z:6});L7.l2=art([720,FL1,300,BH],lab2,{res:1.5,shadow:0,lift:0,z:6});
L7.g1=S.glow({x:BX(EARLY)+4,y:FL1-180,r:240,color:'#ffd35a',a:0,z:8});L7.g2=S.glow({x:BX(EARLY)+4,y:FL2-190,r:240,color:'#ffd35a',a:0,z:12});L7.fore=art([-120,1290,1340,230],hedge,{res:.5,blur:7,shadow:0,lift:0,z:70});
frz.add(L7.top,L7.bot,L7.r1[EARLY].n,L7.r2[EARLY].n,L7.g1,...L7.r1,L7.beam,L7.num,L7.l1,L7.l2,L7.g2,...L7.r2,L7.fore);
const t6={in:at('b6','in'),an:at('b6','analysis'),ab:at('b6','about'),one:at('b6','1'),w:at('b6','women'),dl:at('b6','delivered'),ea:at('b6','early'),tr:at('b6','treatment'),dn:at('b6','dental'),ne:at('b6','needed'),no:at('b6','none')};
// pop up from the floor, one after another
for(const[row,L]of[[0,L7.r1],[1,L7.r2]])L.forEach((g,i)=>{const t0=t6.in+.10+i*.075+row*.16;g.k.sy=[{t:-1e9,d:0,a:.02,b:.02,e:u=>u}];g.to(t0,{sy:1},.46,'back');
 const nod=(t,h=16)=>g.to(t,{y:'-='+h},.12,'out').to(t+.12,{y:'+='+h},.3,'bounce');
 if(row===0)nod(t6.dn+i*.045,15);else nod(t6.ne+.02+i*.045,15);
 if(i!==EARLY)g.w.to(t6.one,{shade:.30},.4,'io').to(t6.dn-.1+(row?0:0),{shade:.08},.4,'io');
 if(i===EARLY){g.n.to(t6.one-.04,{a:1},.22,'out');g.to(t6.one,row?{s:1.0,y:'+=12',z:18}:{s:1.05,z:26},.34,'back');g.w.to(t6.dl-.02+row*.08,{a:0},.12,'lin');g.b.to(t6.dl-.06+row*.08,{a:1},.10,'lin').to(t6.dl-.06+row*.08,{s:1.09},.12,'out').to(t6.dl+.08+row*.08,{s:1},.3,'back')}});
for(const g of[L7.g1,L7.g2])g.to(t6.one,{a:.55},.3,'out').to(t6.dl-.04,{a:1,s:1.25},.16,'out').to(t6.dl+.2,{a:.62,s:1.05},.5,'io');
L7.num.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];L7.num.o.dir='right';L7.num.to(t6.one-.06,{wipe:1},.5,'io');for(const[n,t]of[[L7.l1,t6.dn-.05],[L7.l2,t6.ne-.05]]){n.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];n.o.dir='right';n.to(t,{wipe:1},.36,'io')}
// ================= b7: two giant anesthetic cartridges on a pharmacy shelf. 100 px of liquid = 1 percentage point, one shared zero =================
const Z0=1306,PT=100,CX1=188,CX2=498,CW=278; // zero line, scale, centres, glass width
const shelfBack=c=>{c.fillStyle=lg(c,0,560,0,1440,[[0,'#1f5a4c'],[.5,'#174438'],[1,'#0a201f']]);c.fillRect(-120,520,1340,940);const r=rng(7);
 for(let j=0;j<9;j++)for(let i=-1;i<11;i++){const x=-60+i*124+(j%2)*62,y=540+j*78,k=mix('#2f7a66','#123a33',r()*.8+j*.03),s=G.rrect(x,y,118,72,7);cut(c,s,{color:k,to:mix(k,'ink',.3),lift:3,rough:.4,rim:.9});ln(c,[[x+12,y+9],[x+70+r()*30,y+9]],'#d8fff0',3,.16)}
 rad(c,330,900,560,'#ffdf98',.42);rad(c,1120,1440,520,'#04100f',.6);rad(c,-80,560,360,'#04100f',.4)};
// amber bottles on the shelf behind, a little soft
const bottlesArt=c=>{const b=(x,y,w,h,k)=>{const s=G.svg(`M${x-w/2} ${y} L${x-w/2} ${y-h*.66} C${x-w/2} ${y-h*.80} ${x-w*.2} ${y-h*.78} ${x-w*.2} ${y-h*.88} L${x-w*.2} ${y-h} L${x+w*.2} ${y-h} L${x+w*.2} ${y-h*.88} C${x+w*.2} ${y-h*.78} ${x+w/2} ${y-h*.80} ${x+w/2} ${y-h*.66} L${x+w/2} ${y}Z`);cut(c,s,{color:k,to:mix(k,'ink',.55),lift:12,rough:.3});inner(c,s,10,12,14,'rgba(255,236,190,.6)');inner(c,s,-10,-14,24,'rgba(30,8,4,.6)');cut(c,G.rrect(x-w*.26,y-h-22,w*.52,34,5),{color:'#2e2a34',to:'#14101a',lift:5,rough:.3});const l=G.rrect(x-w*.40,y-h*.54,w*.8,h*.34,4);cut(c,l,{color:'#fbf0d8',to:'#d9c39c',lift:3,rough:.7});for(let i=0;i<4;i++)ln(c,[[x-w*.3,y-h*.47+i*h*.065],[x+w*(.1+.05*(i%3)),y-h*.47+i*h*.065]],'#7a5a3a',3,.5)};
 b(700,872,120,216,'#b5601c');b(832,872,96,176,'#8d3f1c');b(960,872,136,236,'#c47a22');b(1090,872,110,190,'#7a3a24');const p=G.rect(620,872,620,26);cut(c,p,{color:'#a8703c',to:'#5c3520',lift:14,rough:.6});for(let i=0;i<4;i++)ln(c,[[620,877+i*5],[1240,876+i*5]],i%2?'#e0b070':'#4a2814',1.4,.4)};
const woodArt=c=>{const s=G.rect(-140,Z0+26,1400,200);cut(c,s,{color:'#8d5a32',to:'#2c1712',lift:18,rough:.7,paint:q=>{const r=rng(4);for(let i=0;i<34;i++){const y=Z0+30+i*5;ln(q,cr([[-140,y],[200+r()*200,y+(r()-.5)*7],[760,y+(r()-.5)*6],[1260,y]],10),i%2?'#d79a5c':'#2a120c',1.6,.34)}}});inner(c,s,0,9,8,'rgba(255,222,160,.8)')};
// glass body in front of the liquid: graduations, edges, light, cap
const glassArt=(lab,m)=>c=>{const w=CW/2,g=G.svg(`M${-w} 24 L${-w} -534 C${-w} -566 ${-w*.50} -560 ${-w*.46} -588 L${-w*.46} -606 L${w*.46} -606 L${w*.46} -588 C${w*.50} -560 ${w} -566 ${w} -534 L${w} 24 C${w} 34 ${-w} 34 ${-w} 24Z`);
 c.save();tr(c,g);c.clip();const q=c.createLinearGradient(-w,0,w,0);[[0,'rgba(235,255,250,.62)'],[.05,'rgba(235,255,250,.14)'],[.12,'rgba(255,255,255,.34)'],[.20,'rgba(255,255,255,.40)'],[.235,'rgba(255,255,255,.03)'],[.70,'rgba(255,255,255,.02)'],[.86,'rgba(4,30,34,.16)'],[.93,'rgba(255,255,255,.24)'],[1,'rgba(4,30,34,.50)']].forEach(([o,k])=>q.addColorStop(o,k));c.fillStyle=q;c.fillRect(-w,-600,2*w,640);c.restore();
 for(const[d,k,l]of[[0,'rgba(236,255,250,.95)',4],[5,'rgba(10,50,50,.35)',3]]){c.strokeStyle=k;c.lineWidth=l;tr(c,G.offset(g,-d));c.stroke()}
 // scale: every 1 percentage point long, tenths short
 for(let i=0;i<=50;i++){if(i<19)continue;const y=-i*PT/10,L=i%10===0?50:i%5===0?30:17;ln(c,[[w-10,y+1.6],[w-10-L,y+1.6]],'rgba(255,255,255,.75)',2,.8);ln(c,[[w-10,y],[w-10-L,y]],'#0c2f35',i%10===0?4:2,.85);if(i%10===0)word(c,String(i/10),w-82,y,36,'#0c2f35',{w:800,press:.7})}
 // rubber stopper below zero, aluminium cap above
 const st=G.rrect(-w+7,2,2*w-14,34,8);cut(c,st,{color:'#5b5f78',to:'#23253a',lift:6,rough:.2});ln(c,[[-w+12,12],[w-12,12]],'#a5aac6',3,.6);
 plate(c,G.svg(`M${-w*.50} -590 L${-w*.50} -600 L${-w*.60} -606 L${-w*.60} -664 C${-w*.58} -674 ${w*.58} -674 ${w*.60} -664 L${w*.60} -606 L${w*.50} -600 L${w*.50} -590Z`),{m,lift:12,a:.75});for(let i=0;i<11;i++)ln(c,[[-w*.54+i*w*.108,-658],[-w*.54+i*w*.108,-612]],'#2a2030',1.8,.24);cut(c,G.rrect(-w*.2,-684,w*.4,14,5),{color:'#c8453a',to:'#7d1f22',lift:4,rough:.2});
 // printed colour band and the paper label with the result
 const L=G.svg(`M${-w-5} -188 C${-w*.4} -180 ${w*.4} -180 ${w+5} -188 L${w+5} -16 C${w*.4} -8 ${-w*.4} -8 ${-w-5} -16Z`);cut(c,L,{color:'#fff8e8',to:'#e0cfae',lift:9,rough:.7});inner(c,L,-16,-4,26,'rgba(120,76,34,.5)');inner(c,L,14,4,20,'rgba(120,76,34,.22)');ln(c,[[-w+14,-52],[w-14,-52]],'#b8935a',2,.0);word(c,lab,0,-38,lab.length>11?34:40,'#26304d',{w:800,press:.6})};
const glassBack=c=>{const w=CW/2,g=G.svg(`M${-w} 24 L${-w} -534 C${-w} -566 ${-w*.50} -560 ${-w*.46} -588 L${-w*.46} -606 L${w*.46} -606 L${w*.46} -588 C${w*.50} -560 ${w} -566 ${w} -534 L${w} 24 C${w} 34 ${-w} 34 ${-w} 24Z`);cut(c,g,{color:'#8fc4b8',to:'#3a7468',lift:0,a:.34,rough:0});inner(c,g,8,10,26,'rgba(2,20,22,.6)')};
const liq=(cx,h,t0,cols,sd)=>{const r=rng(sd),b=[...Array(18)].map(()=>[r()*2-1,r(),2+r()*5,.10+r()*.16]);const lev=t=>h*prog(t,t0,1.25,'soft'),w=CW/2-9;return S.dyn((c,t)=>{const L=lev(t);if(L<2)return;const v=Math.exp(-Math.max(0,t-t0-.9)*1.8)*(t>t0+.3?1:0),tl=Math.sin((t-t0)*7)*9*v+Math.sin(t*1.3)*1.2,e=15;c.save();c.translate(cx,Z0);const p=()=>{c.beginPath();c.moveTo(-w,8);c.lineTo(-w,-L+tl);for(let i=0;i<=20;i++){const a=Math.PI*(1-i/20);c.lineTo(Math.cos(a)*w,-L+tl*Math.cos(a)*-1+Math.sin(a)*e)}c.lineTo(w,8);c.closePath()};
  const g=c.createLinearGradient(-w,0,w,0);g.addColorStop(0,cols[2]);g.addColorStop(.18,cols[0]);g.addColorStop(.5,cols[1]);g.addColorStop(1,cols[2]);p();c.fillStyle=g;c.globalAlpha=.93;c.fill();c.save();p();c.clip();const q=c.createLinearGradient(0,-L,0,0);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(.3,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(20,10,10,.36)');c.fillStyle=q;c.fillRect(-w,-L-20,2*w,L+40);for(const[x,o,s,k]of b){const u=(o+t*k*.5)%1,y=-u*L;c.globalAlpha=.55*Math.sin(Math.PI*u);c.strokeStyle='#ffffff';c.lineWidth=1.6;c.beginPath();c.arc(x*w*.8+Math.sin(t*2+o*9)*4,y,s,0,7);c.stroke()}c.restore();
  c.globalAlpha=1;c.beginPath();c.ellipse(0,-L+tl*.0,w,e,tl*.0012,0,7);const f=c.createLinearGradient(-w,0,w,0);f.addColorStop(0,cols[3]);f.addColorStop(.4,'#fffdf0');f.addColorStop(1,cols[1]);c.fillStyle=f;c.fill();c.strokeStyle=cols[2];c.lineWidth=2;c.stroke();c.restore()},{z:2})};
// free-standing molar, 1:1 outline units; canals can be filled
const molArt=c=>{const o=G.svg(D.lowerMolar),d=G.svg(D.lowerMolarDentin),q=G.svg(D.lowerMolarPulp);cut(c,o,{color:'#fffdf5',to:'#dcc49a',lift:18,rough:.5,paint:k=>{k.fillStyle=lg(k,0,-306,0,330,[[0,'rgba(255,255,255,.4)'],[.40,'rgba(255,255,255,0)'],[.44,'rgba(196,146,82,.5)'],[1,'rgba(170,114,60,.6)']]);k.fillRect(-220,-320,440,660)}});inner(c,o,-9,-12,24,'rgba(120,70,20,.45)');inner(c,o,6,8,9,'rgba(255,255,255,.95)');cut(c,d,{color:'#fbe3ae',to:'#cf9c55',lift:8,rough:.5});inner(c,d,-8,-11,22,'rgba(130,70,20,.42)');c.save();tr(c,d);c.clip();for(let i=0;i<110;i++){const y=-230+i*5;for(const e of[-1,1])ln(c,cr([[e*6,y+10],[e*70,y],[e*170,y-8]],5),'#9a6426',1.1,.26)}c.restore();hole(c,q,{color:'#8c2230',to:'#4a0c1c',depth:10,rough:.4})};
const gpArt=c=>{const q=G.svg(D.lowerMolarPulp);cut(c,G.offset(q,-2),{color:'#ff9f4d',to:'#d85f1f',lift:3,rough:.3});inner(c,q,-6,-8,12,'rgba(130,40,6,.55)');inner(c,q,4,5,6,'rgba(255,240,206,.9)')};
// chrome aspirating syringe: needle tip at 0,0, body up to the right after rotation
const syrArt=c=>{plate(c,G.svg('M-2.4 0 L-3 -190 L3 -190 L2.4 -4Z'),{m:'steel',lift:4});cut(c,G.svg('M-13 -186 L-9 -232 L9 -232 L13 -186Z'),{color:'#3f8fd0',to:'#1f4f86',lift:6,rough:.2});plate(c,G.rrect(-17,-258,34,30,5),{m:'steel',lift:7});
 const br=G.rrect(-37,-566,74,312,12);cut(c,br,{color:'#f2f7fb',to:'#8296ae',lift:14,rough:.2,rim:1.3});inner(c,br,-8,-6,14,'rgba(30,50,84,.65)');inner(c,br,6,5,8,'rgba(255,255,255,.95)');hole(c,G.rrect(-21,-546,42,268,10),{color:'#6d86a2',to:'#33475f',depth:8,rough:.1});cut(c,G.rrect(-17,-540,34,256,6),{color:'#ffd975',to:'#dd9c2c',lift:3,rough:.1});ln(c,[[-9,-530],[-9,-292]],'#fffbe2',5,.8);
 for(let i=0;i<5;i++)ln(c,[[4,-500+i*44],[17,-500+i*44]],'#5a3a08',2,.7);plate(c,G.rrect(-86,-596,172,34,16),{m:'steel',lift:12});plate(c,G.rrect(-8,-742,16,150,4),{m:'steel',lift:6});const rg=[el(0,-790,46,50,50)[0],el(0,-790,27,31,40)[0]];plate(c,rg,{m:'steel',lift:12})};
const pTag=c=>{const s=G.svg('M-128 -40 L128 -46 L132 118 L-126 122 L-154 40Z');cut(c,s,{color:'#fff6e2',to:'#dcc6a0',lift:14,rough:.7});inner(c,s,-7,-9,16,'rgba(140,90,40,.4)');inner(c,s,5,7,8,'rgba(255,255,255,.95)');plate(c,[el(-122,38,15,15,30)[0],el(-122,38,7,7,20)[0]],{m:'brass',lift:4});word(c,'P = .30',12,12,68,'#26304d',{w:800,press:.7});word(c,'not significant',10,80,31,'#26304d',{w:700,press:.6})};
const foreBot=c=>{const s=G.svg('M1004 1500 L1004 1330 C1004 1270 1060 1270 1060 1216 L1060 1150 L1200 1150 L1200 1500Z');cut(c,s,{color:'#2a1512',to:'#0c0608',lift:18,rough:.3});inner(c,s,12,10,16,'rgba(255,176,90,.5)')};
const crp=S.group({}),L8={};const t7={c:at('b7','cohort'),no:at('b7','no'),sg:at('b7','significant'),mj:at('b7','major'),df:at('b7','defects'),an:at('b7','anesthetic'),of:at('b7','often'),rt:at('b7','root'),cn:at('b7','canals')};
L8.bg=art([-120,520,1340,940],shelfBack,{res:.85,shadow:0,lift:0,z:-190});L8.bt=art([600,600,640,320],bottlesArt,{res:.7,blur:2.4,lift:20,z:-120});L8.wood=art([-140,Z0+10,1400,220],woodArt,{res:.9,lift:16,z:-10});
const gb=[-CW/2-16,-700,CW+32,750];L8.b1=art(gb,glassBack,{res:.8,lift:22,sh:.5,x:CX1,y:Z0});L8.b2=twin(L8.b1,{lift:22,sh:.5,x:CX2,y:Z0});L8.q1=liq(CX1,480,t7.c-.14,['#ffe08a','#f7bd3a','#b8741a','#ffe9a6'],5);L8.q2=liq(CX2,330,t7.c-.14,['#e4eef8','#a9bfd8','#5d7898','#eaf3fb'],9);
L8.f1=art(gb,glassArt('anesthetic','gold'),{res:1.2,lift:0,shadow:0,x:CX1,y:Z0,z:4});L8.f2=art(gb,glassArt('no anesthetic','steel'),{res:1.2,lift:0,shadow:0,x:CX2,y:Z0,z:4});
L8.n1=art([-150,-76,300,152],c=>word(c,'4.8%',2,0,114,'#7a3f06',{w:800,press:.8,ls:-5}),{res:1.4,lift:0,shadow:0,x:CX1,y:Z0-114,z:5});L8.n2=art([-150,-76,300,152],c=>word(c,'3.3%',2,0,114,'#2c4672',{w:800,press:.8,ls:-5}),{res:1.4,lift:0,shadow:0,x:CX2,y:Z0-114,z:5});
L8.zero=art([-60,-12,700,24],c=>{plate(c,G.rect(-60,-4,700,8),{m:'gold',lift:4})},{res:1.2,lift:4,x:10,y:Z0,z:5});
L8.mol=S.group({x:838,y:1108,s:.68,z:10});L8.mol.add(art([-230,-330,460,680],molArt,{res:.95,lift:24}));L8.gp=art([-180,-190,360,520],gpArt,{res:.95,lift:0,shadow:0});L8.gp.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];L8.mol.add(L8.gp);L8.gg=S.glow({x:838,y:1108,r:300,color:'#ff9a3c',a:0,z:9});
L8.str=S.dyn((c,t)=>{const y=L8.tag.get('y',t),x=L8.tag.get('x',t);if(t<t7.sg-.2)return;const a=[CX2*.88+100,Z0-552],b=[x-122,y+38];cordLine(c,cr([a,[lerp(a[0],b[0],.45),Math.max(a[1],b[1])+20],b],16),5,'#d8c49a','#fff8e4')},{z:12});
L8.tag=art([-170,-60,320,200],pTag,{res:1.3,lift:22,sh:.6,x:796,y:700,z:14,px:-122,py:38});L8.syr=art([-100,-850,200,860],syrArt,{res:1,lift:34,sh:.6,x:946,y:1086,rot:15,s:.92,z:30});L8.drop=S.dyn((c,t)=>{const u=(t-t7.an-.35)/.5;if(u<0||u>2.6)return;const x=L8.syr.get('x',t),y=L8.syr.get('y',t),r=Math.min(1,u)*9,f=Math.max(0,u-1.2);c.save();c.globalAlpha=f>0?Math.max(0,1-f*1.2):1;c.translate(x-2,y+8+f*f*160);c.fillStyle='#ffd35a';c.beginPath();c.moveTo(0,-r*1.7);c.bezierCurveTo(r*.9,-r*.3,r,r,0,r);c.bezierCurveTo(-r,r,-r*.9,-r*.3,0,-r*1.7);c.fill();c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(-r*.3,r*.1,r*.24,0,7);c.fill();c.restore()},{z:30});
L8.pl=art([-290,-60,580,120],c=>{for(const x of[-190,190])ln(c,[[x,-60],[x,-20]],'#c9973f',5,1);plate(c,G.rrect(-274,-36,548,76,10),{m:'brass',lift:12});inner(c,G.rrect(-274,-36,548,76,10),-5,-7,14,'rgba(90,46,6,.5)');for(const x of[-254,254])screw(c,x,2,7,x,'gold');word(c,'major birth defects',0,2,50,'#3a2004',{w:800,press:.55,ls:-.5})},{res:1.4,lift:16,x:345,y:664,z:12});
L8.fore=art([900,980,320,540],foreBot,{res:.45,blur:9,shadow:0,lift:0,z:92});
L8.box=S.group({x:345*.12,y:Z0*.12,s:.88});L8.box.add(L8.b1,L8.b2,L8.q1,L8.q2,L8.f1,L8.f2,L8.n1,L8.n2,L8.zero);
crp.add(L8.bg,L8.bt,L8.wood,L8.box,L8.pl,L8.gg,L8.mol,L8.str,L8.tag,L8.syr,L8.drop,L8.fore);
for(const n of[L8.n1,L8.n2])n.from(t7.no-.06,{s:.3,a:0},.32,'back');
L8.tag.from(t7.sg-.1,{y:590,x:720,rot:-60,a:0},.5,'back').sway({rot:2.6,period:3.3});
L8.syr.from(t7.an-.34,{x:1230,y:520},.55,'soft').to(t7.an+.3,{y:'-=9'},.3,'io').to(t7.rt+.2,{x:'+=26',y:'-=40'},.7,'io');
L8.gp.to(t7.rt-.05,{wipe:1},.7,'io');L8.gg.to(t7.rt,{a:.55},.3,'out').to(t7.cn+.25,{a:.3},.5,'io');L8.mol.to(t7.rt-.06,{s:.73},.2,'out').to(t7.cn+.1,{s:.71},.4,'io');
L8.pl.from(t7.mj-.14,{y:'-=150',rot:-5},.42,'bounce');
// ================= b8: the evidence cabinet. The first-trimester drawer holds a few thin sheets; the drawer for trials is empty =================
const t8={f:at('b8','first-trimester'),d:at('b8','data'),th:at('b8','thin'),no:at('b8','no'),tr:at('b8','trial'),ra:at('b8','randomized'),rt:at('b8','root'),pr:at('b8','pregnancy')};
const WD={a:'#b8783f',b:'#7a4726',c:'#3b1f16'};
const grain=(c,s,seed,n=26)=>{const b=G.bbox(s),r=rng(seed);c.save();tr(c,s);c.clip();for(let i=0;i<n;i++){const y=b.y+(i+.5)/n*b.h+(r()-.5)*6,q=[];for(let k=0;k<=6;k++)q.push([b.x+b.w*k/6,y+Math.sin(k*1.2+i*.5+seed)*5+(r()-.5)*4]);ln(c,cr(q,6),i%3?'#4a2614':'#f0b878',1+r()*1.6,.16+r()*.16)}for(let i=0;i<2;i++){const x=b.x+r()*b.w,y=b.y+r()*b.h;for(let k=1;k<5;k++){c.strokeStyle='rgba(60,28,12,.22)';c.lineWidth=1.4;c.beginPath();c.ellipse(x,y,k*9,k*4,0,0,7);c.stroke()}}c.restore()};
const holder=(c,x,y,w,h,t,z,sub)=>{const f=G.rrect(x-w/2-12,y-h/2-12,w+24,h+24,8);plate(c,f,{m:'brass',lift:8});for(const d of[-1,1])screw(c,x+d*(w/2+4),y,5,d*20,'gold');hole(c,G.rrect(x-w/2,y-h/2,w,h,3),{color:'#fdf4df',to:'#e6d3ae',depth:5,rough:.2,sh:.5});if(sub){word(c,t,x,y-h*.20,z,'#2b2338',{w:800,press:.6});word(c,sub,x,y+h*.24,z*.8,'#2b2338',{w:700,press:.6})}else word(c,t,x,y,z,'#2b2338',{w:800,press:.6})};
const pull=(c,x,y,w=92)=>{const s=G.svg(`M${x-w/2} ${y-10} C${x-w/2} ${y+38} ${x+w/2} ${y+38} ${x+w/2} ${y-10}Z`);plate(c,s,{m:'brass',lift:14,a:.7});inner(c,s,0,-10,12,'rgba(60,30,4,.6)');plate(c,G.rrect(x-w/2-8,y-22,w+16,16,6),{m:'brass',lift:5})};
const front=(c,x,y,w,h,seed,k=0)=>{const s=G.rrect(x,y,w,h,8);cut(c,s,{color:mix(WD.a,'#ffd9a0',.12-k*.1),to:WD.b,lift:14,rough:.4});grain(c,s,seed);inner(c,s,-8,-10,18,'rgba(40,16,8,.6)');inner(c,s,5,7,8,'rgba(255,224,170,.75)');const p=G.rrect(x+16,y+16,w-32,h-32,6);ln(c,p[0].concat([p[0][0]]),'#3b1f16',3,.45);ln(c,p[0].map(([a,b])=>[a+2,b+2.4]).concat([[p[0][0][0]+2,p[0][0][1]+2.4]]),'#ffd9a0',2,.45)};
// cabinet face: three columns, small closed drawers
const cabArt=c=>{c.fillStyle='#2b1512';c.fillRect(-120,480,1340,1000);const f=G.rect(-120,480,1340,1000);cut(c,f,{color:WD.b,to:WD.c,lift:0,rough:0});grain(c,f,3,60);const r=rng(12);const T={'1,2':'cohorts','2,2':'case-control','3,0':'guidelines','3,1':'phantom doses','1,3':'x-rays','2,3':'surveys','3,3':'reviews'};for(let j=0;j<5;j++)for(let i=-1;i<4;i++){const w=338,h=182,x=20+i*354-90,y=510+j*196,lab=T[j+','+i]||'';hole(c,G.rrect(x-6,y-6,w+12,h+12,9),{color:'#2a120e',to:'#160808',depth:8,rough:.3});if(lab)for(let q=0;q<7;q++){const a=x+16+r()*46,b=x+w-16-r()*46,u=y-6-(7-q)*2.6-r()*4;cut(c,[[[a,u+r()*3],[b,u-r()*3],[b+2,y+30],[a-2,y+30]]],{color:q%3===1?'#e9d3a6':'#fdf5e2',to:q%3===1?'#cda667':'#e3d3b4',lift:2.6,rough:.3})}front(c,x,y,w,h,j*7+i+3,j*.1);const cx=x+w/2;holder(c,cx,y+62,206,46,lab,27);pull(c,cx,y+132,84)}
 rad(c,300,820,560,'#ffd08a',.34);rad(c,1140,560,420,'#180808',.55);rad(c,1160,1460,560,'#120606',.6)};
// a drawer in two sheets: the box seen from above (grows as it is pulled) and the front board
const web=(c,x,y,R)=>{const A=[4,24,44,66,88].map(a=>a*RAD);A.forEach(a=>ln(c,[[x,y],[x+Math.cos(a)*R,y+Math.sin(a)*R*.62]],'#efe6ff',1.7,.62));for(let k=1;k<6;k++){const q=k/5.6;for(let i=0;i<4;i++){const a=A[i],b=A[i+1],m=(a+b)/2,f=q*R,g=f*.86;ln(c,cr([[x+Math.cos(a)*f,y+Math.sin(a)*f*.62],[x+Math.cos(m)*g,y+Math.sin(m)*g*.62],[x+Math.cos(b)*f,y+Math.sin(b)*f*.62]],6),'#efe6ff',1.4,.55)}}};
const boxIn=(w,d,empty)=>c=>{const x=-w/2,q=.90,bk=-w*q/2,IN=[[[bk,-d],[-bk,-d],[w/2-10,0],[x+10,0]]];cut(c,[[[bk-12,-d-6],[-bk+12,-d-6],[w/2+2,4],[x-2,4]]],{color:'#c98c52',to:'#6b3c20',lift:16,rough:.3});hole(c,IN,{color:'#4b3a52',to:'#1d1426',depth:26,rough:.2,sh:.9,paint:g=>{for(let i=0;i<10;i++){const u=i/9,y=lerp(-d,0,u);ln(g,[[lerp(bk,x+10,u),y],[lerp(-bk,w/2-10,u),y]],'#8a74a0',1.2,.16)}for(const s of[-1,1])cut(g,[[[s*w*q/2,-d],[s*(w/2-10),0],[s*(w/2-40),0],[s*(w*q/2-24),-d]]],{color:'#8a5a34',to:'#4a2816',lift:5,rough:.3});rad(g,-w*.12,-d*.5,w*.36,'#ffe0b0',.22);if(empty)web(g,bk+24,-d+2,178)}})};
const boxFr=(w,h,lab,sub,z)=>c=>{const F=G.rrect(-w/2-10,-6,w+20,h,10);cut(c,F,{color:'#d69a5c',to:'#8a5230',lift:26,rough:.4,sh:.7});grain(c,F,lab.length,24);inner(c,F,-10,-14,24,'rgba(50,20,8,.65)');inner(c,F,6,8,10,'rgba(255,232,186,.85)');holder(c,0,sub?66:62,w*.70,sub?92:66,lab,z,sub);pull(c,0,h-64,120)};
// three translucent sheets standing in the box
const thinSheets=(c,w,d)=>{[[-.70,-.18,.74],[-.44,.10,.80],[-.20,-.06,.86]].forEach(([y0,dx,k],i)=>{const Y=d*y0,W=w*.70*k,H=150,x=dx*w*.2;const s=[cr([[x-W/2,Y+30],[x-W/2+4,Y-H*.5],[x-W/2-3,Y-H]],8).concat(cr([[x-W/2-3,Y-H],[x,Y-H-7],[x+W/2,Y-H+4]],8),[[x+W/2-3,Y+30]])];c.save();c.globalAlpha=.60;cut(c,s,{color:'#fffef6',to:'#dfe9ee',lift:8,rough:.6});c.restore();c.save();tr(c,s);c.clip();for(let q=0;q<5;q++)ln(c,[[x-W*.40,Y-H+26+q*19],[x-W*.40+W*(.5+.25*((q*7+i)%3)/2),Y-H+26+q*19]],'#5d6f8c',4,.42);const g=c.createLinearGradient(x-W/2,0,x+W/2,0);g.addColorStop(0,'rgba(255,240,200,.5)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(90,120,150,.28)');c.fillStyle=g;c.fillRect(x-W/2-9,Y-H-12,W+18,H+50);c.restore();ln(c,cr([[x-W/2-3,Y-H],[x,Y-H-7],[x+W/2,Y-H+4]],8),'#ffffff',3,.95)})};
const lampB=c=>{const g=c.createLinearGradient(160,560,620,1300);g.addColorStop(0,'rgba(255,232,180,.50)');g.addColorStop(1,'rgba(255,210,140,0)');c.fillStyle=g;c.beginPath();c.moveTo(60,520);c.lineTo(330,520);c.lineTo(760,1240);c.lineTo(60,1240);c.closePath();c.fill()};
const lampC=c=>{const g=c.createLinearGradient(520,560,700,1200);g.addColorStop(0,'rgba(255,232,180,.30)');g.addColorStop(.7,'rgba(255,224,160,.42)');g.addColorStop(1,'rgba(255,210,140,0)');c.fillStyle=g;c.beginPath();c.moveTo(500,500);c.lineTo(700,500);c.lineTo(980,1190);c.lineTo(390,1190);c.closePath();c.fill()};
const foreKn=c=>{const s=loop([[-160,1500],[-140,1250],[-40,1206],[60,1260],[96,1380],[90,1510]]);cut(c,s,{color:'#22100e',to:'#0a0405',lift:18,rough:.5});inner(c,s,12,14,18,'rgba(255,190,110,.45)')};
const cab=S.group({}),L9={},k0=(n,o)=>{for(const p in o)n.k[p]=[{t:-1e9,d:0,a:o[p],b:o[p],e:u=>u}]};
L9.bg=art([-120,480,1340,1000],cabArt,{res:.9,shadow:0,lift:0,z:-150});
// closed, each front fills one place in the cabinet; pulled, it comes forward and the box opens behind it
L9.d1=S.group({z:-20});L9.i1=art([-330,-230,660,250],boxIn(600,196),{res:1.2,lift:30,sh:.8});L9.th=S.glow({x:0,y:-150,r:300,color:'#ffe9b0',a:0});L9.s1=art([-300,-330,600,350],c=>thinSheets(c,600,196),{res:1.25,lift:10,sh:.4});L9.r1=art([-330,-30,660,270],boxFr(600,216,'1st trimester',null,56),{res:1.25,lift:34,sh:.8});L9.d1.add(L9.i1,L9.th,L9.s1,L9.r1);
L9.d2=S.group({z:20});L9.i2=art([-400,-210,800,230],boxIn(720,172,true),{res:1.1,lift:34,sh:.8});L9.r2=art([-400,-30,800,300],boxFr(720,250,'randomized trials','of root canals in pregnancy',48),{res:1.2,lift:40,sh:.85});L9.d2.add(L9.i2,L9.r2);
L9.c2=art([626,1086,364,208],c=>{front(c,638,1098,338,182,26,.3);holder(c,807,1162,276,62,'randomized trials',29,'of root canals');pull(c,807,1230,84)},{res:1.2,shadow:0,lift:0,z:-149});L9.c2.t1=t8.tr-.10;L9.d2.t0=t8.tr-.10;k0(L9.d1,{x:457,y:706,sx:.55,sy:.82});k0(L9.d2,{x:810,y:1093,sx:.46,sy:.74});for(const n of[L9.i1,L9.s1,L9.i2])k0(n,{sy:.03});
L9.d1.to(t8.f+.06,{x:298,y:890,sx:1,sy:1},.52,'back');L9.i1.to(t8.f+.06,{sy:1},.46,'out');L9.s1.to(t8.f+.16,{sy:1},.50,'back');
L9.d2.to(t8.tr-.10,{x:668,y:1180,sx:1.02,sy:1.02},.52,'back');L9.i2.to(t8.tr-.10,{sy:1},.46,'out');
// "thin": light comes straight through the few sheets
L9.th.to(t8.th-.06,{a:1,s:1.2},.22,'out').to(t8.th+.5,{a:.34,s:1},.7,'io');L9.s1.to(t8.th-.06,{y:-34,rot:-1.6},.26,'out').to(t8.th+.24,{y:0,rot:0},.5,'io');
L9.lamp=light([-20,480,900,900],lampB,{blur:34,blend:'screen',z:30,pulse:t=>1-.7*prog(t,t8.no,.6)});L9.lamp2=light([300,460,800,800],lampC,{blur:34,blend:'screen',z:34,pulse:t=>prog(t,t8.tr+.1,.6)*(1+.12*Math.sin(t*2.3))});L9.fore=art([-200,1180,340,350],foreKn,{res:.45,blur:9,shadow:0,lift:0,z:96});
// dust rises from the empty box
L9.dust=(()=>{const r=rng(77),b=[...Array(34)].map(()=>[r()*2-1,r(),1.8+r()*3.8,.4+r()*.8,r()*6.3]);return S.dyn((c,t)=>{const q=t-t8.ra;if(q<0)return;for(const[x,o,s,v,f]of b){const u=(o*.4+q*v*.22),a=Math.min(1,q*2)*Math.max(0,1-u);if(a<=0)continue;c.save();c.globalAlpha=a*.85;c.fillStyle='#ffe6b4';c.beginPath();c.arc(676+x*280*(.6+u*.5)+Math.sin(t*1.4+f)*16,1100-u*360,s,0,7);c.fill();c.restore()}},{z:40})})();
const mothWing=c=>{const u=G.svg('M2 -4 C10 -40 52 -62 84 -52 C92 -34 78 -10 54 0 C34 6 14 6 2 4Z'),l=G.svg('M2 0 C22 0 48 6 58 22 C60 42 40 52 24 42 C12 32 4 16 2 0Z');cut(c,l,{color:'#e6cfa2',to:'#b58a56',lift:3,rough:.4});ln(c,cr([[10,8],[30,18],[46,34]],6),'#7a5230',2,.5);cut(c,u,{color:'#fff8e4',to:'#dcb887',lift:4,rough:.4,paint:q=>{ln(q,cr([[70,-54],[62,-30],[44,-2]],8),'#8a5c34',4,.55);ln(q,cr([[56,-56],[48,-30],[32,2]],8),'#8a5c34',2.4,.45);dot(q,54,-34,8,'#7a4a2a',.75);dot(q,54,-34,4,'#ffe7b0',.9)}});inner(c,u,-4,-5,8,'rgba(120,70,30,.4)')};
const mothBody=c=>{lines(c,[cr([[-2,-18],[-8,-34],[-20,-42]],6),cr([[2,-18],[8,-34],[20,-42]],6)],{color:'#7a5230',w:2.4,a:.9});cut(c,el(0,4,7.5,24,24),{color:'#d9b27a',to:'#8a5c34',lift:4,rough:.5});for(let i=0;i<4;i++)ln(c,[[-6,4+i*6],[6,4+i*6]],'#6b4224',1.8,.45);dot(c,0,-17,6,'#a87444')};
L9.moth=S.group({z:44});{const W=art([-10,-70,110,130],mothWing,{res:1.6,lift:9,sh:.35}),V=twin(W,{}),B9=art([-26,-48,52,84],mothBody,{res:1.6,lift:9,sh:.35});for(const[n,s]of[[W,1],[V,-1]])n.get=(g=>(p,t)=>p==='sx'?s*(.30+.70*Math.abs(Math.cos((t-t8.ra)*13))):g(p,t))(n.get.bind(n));L9.moth.add(W,V,B9);
 const P=cr([[600,1096],[566,1010],[652,930],[770,968],[836,858],[790,742],[900,680],[1010,742],[1180,600]],16);L9.moth.t0=t8.ra-.02;L9.moth.get=(g=>(p,t)=>{if(p==='x'||p==='y'||p==='rot'){const u=clamp((t-t8.ra)/2.5)*(P.length-1.01),i=Math.floor(u),f=u-i,a=P[i],b=P[Math.min(P.length-1,i+1)];if(p==='rot')return 16*Math.sin(t*3.1)+clamp((b[0]-a[0])*1.4,-26,26);return p==='x'?lerp(a[0],b[0],f)+Math.sin(t*9)*5:lerp(a[1],b[1],f)+Math.cos(t*13)*7}if(p==='s')return .9+.62*clamp((t-t8.ra)/.8);return g(p,t)})(L9.moth.get.bind(L9.moth))}
cab.add(L9.bg,L9.c2,L9.d1,L9.d2,L9.moth,L9.dust,L9.lamp,L9.lamp2,L9.fore);
// ================= b9: the belly dial in macro. The ibuprofen tablet rolls along the weeks; a yellow gate at 20, a red gate at 30 =================
const t9={i:at('b9','ibuprofen'),d:at('b9','different'),f:at('b9','fda'),l:at('b9','limit'),n:at('b9','nsaids'),t:at('b9','20'),w:at('b9','weeks'),a:at('b9','avoid'),af:at('b9','after'),th:at('b9','30')};
const WR=1500,WC=[540,2424],WD9=2.2,W0=19; // radius, centre, degrees per week, week at the sprite's own top
const wa=w=>(w-W0)*WD9,wp=(w,r)=>{const a=wa(w)*RAD;return[Math.sin(a)*r,-Math.cos(a)*r]};
const band=(r0,r1,w0,w1,n)=>{n=n||Math.max(8,Math.round((w1-w0)*3));const p=[];for(let i=0;i<=n;i++)p.push(wp(lerp(w0,w1,i/n),r1));for(let i=n;i>=0;i--)p.push(wp(lerp(w0,w1,i/n),r0));return[p]};
const wheelArt=c=>{const A=-3,Z=41,r=rng(9);
 // inside of the belly, from deep to the dial
 const mus=band(900,1098,A,Z);cut(c,mus,{color:'#a02f45',to:'#5a1230',lift:0,rough:0});for(let j=0;j<16;j++){const q=[];for(let i=0;i<=60;i++){const w=lerp(A,Z,i/60);q.push(wp(w,1090-j*12+Math.sin(i*.55+j)*4))}lines(c,[q],{color:j%2?'#e07a78':'#701a34',w:5+r()*3,a:.7,emboss:.5})}
 const fat=band(1090,1156,A,Z);cut(c,fat,{color:'#f0c25e',to:'#b9782a',lift:12,rough:1});for(let i=0;i<330;i++){const w=lerp(A,Z,(i+.5)/330),p=wp(w,1123+((i%3)-1)*18+(r()-.5)*6),z=10+r()*5;cut(c,el(...p,z,z,14),{color:mix('#ffe9a8','#f2c05a',r()),to:'#c98c34',lift:2.4,rough:.1});dot(c,p[0]-3,p[1]-3.6,2.6,'#ffffff',.7)}
 const skn=band(1152,1204,A,Z);cut(c,skn,{color:'#f7c7a0',to:'#c9825e',lift:14,rough:.6});inner(c,skn,0,-9,16,'rgba(150,62,44,.5)');
 const drs=band(1200,1330,A,Z);cut(c,drs,{color:'#4b60d6',to:'#27337f',lift:18,rough:.6});for(let i=0;i<72;i++){const w=lerp(A,Z,(i+.5)/72),p=wp(w,1262+((i%2)?22:-22));blossom(c,p[0],p[1],25+r()*5,{color:'#a9bdf6',to:'#6f86d8',heart:'#f2c14e',lift:3,rot:r()*70});if(i%2)leaf(c,p[0]+24,p[1]-14,30,60+wa(w)+r()*60,{color:'#7f96e6',lift:2})}
 for(let i=0;i<190;i+=1){const a=wp(lerp(A,Z,i/190),1214),b=wp(lerp(A,Z,(i+.55)/190),1214);ln(c,[a,b],'#dfe6ff',4,.9)}
 // the dial: plain pale paper up to 20, yellow to 30, red to 40
 const D0=1332,D1=1492,sc=(w0,w1,a,b)=>{const s=band(D0,D1,w0,w1);cut(c,s,{color:a,to:b,lift:16,rough:.35});inner(c,s,0,-16,26,T.rgb(T.hex(mix(b,'ink',.45)),.45));inner(c,s,0,9,9,'rgba(255,255,255,.75)')};
 sc(A,20,'#faf3e2','#dccfb4');sc(20,30,'#ffd257','#e0a028');sc(30,Z,'#e9584a','#a92a2c');
 for(const[r0,r1]of[[D0-6,D0+3],[D1-2,D1+8]])plate(c,band(r0,r1,A,Z,140),{m:'gold',lift:5,a:.5});
 for(let w=0;w<=40;w++){const big=w%5===0,k=w>30?'#fff1e6':'#2c2f55',a=wp(w,D1-6),b=wp(w,D1-(big?46:26));ln(c,[a,b],k,big?7:4,.9);ln(c,[[a[0]+2.6,a[1]],[b[0]+2.6,b[1]]],'#ffffff',1.6,.4)}
 for(const w of[0,10,20,30,40]){const p=wp(w,1396),go=(k,pr)=>word(c,String(w),p[0],p[1],w===20||w===30?138:104,k,{w:800,rot:wa(w),press:pr,ls:-3,a:w===20||w===30?1:.72});if(w!==30)go(w===40?'#fff1e6':'#23264a',w===40?.12:.75);else for(const[a,b,k,pr]of[[24,30,'#23264a',.6],[30,36,'#fff6ec',.12]]){c.save();tr(c,band(1300,1500,a,b));c.clip();go(k,pr);c.restore()}}
 for(const w of[15,25]){const p=wp(w,1392);word(c,'weeks',p[0],p[1],62,w===15?'#4a4a6a':'#5a3c0a',{w:700,rot:wa(w),press:.55,ls:-1})}
 // plates that carry the two thresholds
 };
const wallB=c=>{ // the same wall as in the portrait, seen close
 c.fillStyle=lg(c,0,560,0,1240,[[0,WL.a],[1,WL.b]]);c.fillRect(-140,500,1380,900);c.save();c.translate(540,760);c.scale(2.0,2.0);c.translate(-430,-820);wallArt(WL,3)(c);c.restore();rad(c,470,840,560,'#ffe6b0',.42);rad(c,-80,560,380,'#0a2430',.5);rad(c,1160,620,420,'#0a2430',.5)};
// slab gate that comes down from above; 0,0 = middle of its lower edge
const gateArt=(k0,k1,ink,t)=>c=>{const s=G.rrect(-122,-520,244,520,16);cut(c,s,{color:k0,to:k1,lift:22,rough:.4});inner(c,s,-12,-12,28,T.rgb(T.hex(mix(k1,'ink',.5)),.6));inner(c,s,8,10,12,'rgba(255,255,255,.75)');const b=G.rrect(-122,-46,244,46,14);c.save();tr(c,b);c.clip();c.fillStyle=k0;c.fillRect(-130,-52,260,60);for(let i=-3;i<9;i++){const q=[[[-150+i*46,4],[-127+i*46,4],[-97+i*46,-52],[-120+i*46,-52]]];fillS(c,q,ink)}c.restore();inner(c,b,-6,-8,14,'rgba(10,8,30,.5)');inner(c,b,4,6,6,'rgba(255,255,255,.6)');ln(c,[[-122,-50],[122,-50]],ink,5,.85);
 word(c,t,0,-94,84,ink,{w:800,press:ink==='#fff4e4'?.1:.6,ls:-2});for(const x of[-98,98])screw(c,x,-160,9,x,'steel');for(const x of[-98,98]){const p=G.rect(x-5,-520,10,352);plate(c,p,{m:'steel',lift:3})}};
const tabArt=c=>{const s=el(0,0,128,128,90);cut(c,s,{color:'#ff9d7c',to:'#b8432f',lift:20,rough:.3});inner(c,s,-16,-20,40,'rgba(110,20,16,.6)');inner(c,s,12,15,18,'rgba(255,236,214,.9)');const f=el(0,0,104,104,80);cut(c,f,{color:'#ffa98a',to:'#d8604a',lift:5,rough:.2});inner(c,f,-8,-10,20,'rgba(120,24,20,.45)');inner(c,f,6,8,8,'rgba(255,240,222,.7)');word(c,'ibuprofen',0,-14,43,'#6d1717',{w:800,press:.5});ln(c,[[-72,34],[72,34]],'#8f2a20',7,.55);ln(c,[[-72,38],[72,38]],'#ffe2cc',3,.8);for(let i=0;i<30;i++){const a=i/30*TAU;ln(c,[[Math.cos(a)*112,Math.sin(a)*112],[Math.cos(a)*121,Math.sin(a)*121]],'#8f2a20',3,.4)}};
const foreLf=c=>{for(const[p,L]of[[[[-60,1500],[-10,1400],[60,1320]],120],[[[1150,1500],[1110,1390],[1040,1300]],128],[[[1180,1420],[1150,1320],[1120,1230]],90]])sprig(c,p,{n:4,L,color:'#0b2530',seed:9,lift:10,w:.42})};
const whl=S.group({}),LA={};
LA.wall=art([-140,500,1380,900],wallB,{res:.8,shadow:0,lift:0,z:-180});LA.w=S.group({x:WC[0],y:WC[1]});LA.disc=art([-1130,-1524,2260,900],wheelArt,{res:.95,lift:40,sh:.75,z:0});
// week shown at the top of the wheel, and the tablet's own week, both driven by keys on a hidden node
const K9=S.group({x:12.6,y:9.3,s:1.12});S.nodes=S.nodes.filter(n=>n!==K9);
K9.to(t9.i+.15,{x:15.6},t9.l-t9.i-.2,'sine').to(t9.l,{x:21.4},t9.t-t9.l+.35,'io').to(t9.w+.25,{x:25.2},t9.af-t9.w-.1,'io').to(B.b9.t1-.02,{x:20},.27,'io');
K9.to(t9.i+.30,{y:12.4},t9.l-t9.i-.25,'sine').to(t9.l+.05,{y:17.2},t9.t-t9.l-.15,'io').to(t9.t-.06,{y:24.6},t9.a-t9.t+.35,'io').to(t9.af-.12,{y:26.9},t9.th-t9.af+.10,'in').to(t9.th+.02,{y:25.1},.42,'out').to(t9.th+.44,{y:25.5},.2,'io').to(B.b9.t1+.02,{y:9},.34,'in');
K9.to(t9.t-.12,{s:.62},.34,'back');
const wc=t=>K9.get('x',t),pw9=t=>K9.get('y',t),ps9=t=>K9.get('s',t);
{const n=LA.w,g=n.get.bind(n);n.get=(p,t)=>p==='rot'?(W0-wc(t))*WD9:g(p,t)}
LA.g1=S.group({rot:wa(20)});LA.s1=art([-140,-540,280,560],gateArt('#ffcf4a','#d99a22','#23264a','limit'),{res:1.2,lift:34,sh:.7,x:0,y:-WR-560});LA.g1.add(LA.s1);
LA.g2=S.group({rot:wa(30)});LA.s2=art([-140,-540,280,560],gateArt('#e8503f','#9c2226','#fff4e4','avoid'),{res:1.2,lift:34,sh:.7,x:0,y:-WR-560});LA.g2.add(LA.s2);
LA.w.add(LA.g1,LA.g2,LA.disc);
// the tablet: on the rim at its own week, turning by the distance it has rolled
LA.hop=S.group({y:0});S.nodes=S.nodes.filter(n=>n!==LA.hop);LA.hop.k.y=[{t:-1e9,d:0,a:-620,b:-620,e:u=>u}];LA.hop.to(t9.i-.12,{y:0},.62,'bounce').to(t9.d,{y:-46},.16,'out').to(t9.d+.16,{y:0},.26,'bounce').to(t9.th-.01,{y:-40},.14,'out').to(t9.th+.13,{y:0},.32,'bounce');
LA.tab=art([-140,-140,280,280],tabArt,{res:1.35,lift:26,sh:.7,z:16});{const n=LA.tab,g=n.get.bind(n),pos=t=>{const a=(pw9(t)-wc(t))*WD9*RAD,R=WR+10+126*ps9(t)-LA.hop.get('y',t);return[WC[0]+Math.sin(a)*R,WC[1]-Math.cos(a)*R]};const roll0=t=>(pw9(t)-25.6)*WD9*RAD*WR/(126*.62)/RAD;let L=[];const N=900,ta=t9.i-.2,tb=B.b9.t1+1;{let q=0,pv=pw9(ta);for(let i=0;i<=N;i++){const t=lerp(ta,tb,i/N),w=pw9(t);q+=(w-pv)*WD9*WR/(126*ps9(t));pv=w;L.push(q)}const at0=x=>L[Math.max(0,Math.min(N,Math.round((x-ta)/(tb-ta)*N)))],a=at0(t9.d-.1),e=at0(t9.th+.7),f=Math.max(1,Math.round((e-a)/360))*360/(e-a);L=L.map(v=>(v-a)*f);if(process.env.W22)console.log('roll',e-a,f)}
 n.get=(p,t)=>p==='x'?pos(t)[0]:p==='y'?pos(t)[1]:p==='rot'?L[Math.max(0,Math.min(N,Math.round((t-ta)/(tb-ta)*N)))]+4:p==='s'?ps9(t):g(p,t)}
LA.fore=art([-260,1080,1620,440],foreLf,{res:.45,blur:9,shadow:0,lift:0,z:92});LA.gl=S.glow({x:540,y:900,r:380,color:'#ff5a3c',a:0,z:4});
// sparks and dust where the tablet meets the closed gate
LA.hit=S.dyn((c,t)=>{const q=t-t9.th;if(q<0||q>.7)return;const a=(29.0-wc(t))*WD9*RAD,x=WC[0]+Math.sin(a)*(WR+90),y=WC[1]-Math.cos(a)*(WR+90),r=rng(5);for(let i=0;i<16;i++){const u=r()*TAU,v=160+r()*300,s=5+r()*7;c.save();c.globalAlpha=clamp((.7-q)*2.4);c.translate(x+Math.cos(u)*v*q,y+Math.sin(u)*v*q+420*q*q);c.rotate(u+q*8);c.fillStyle=i%3?'#ffd35a':'#ffb09a';c.fillRect(-s/2,-s/3,s,s*.66);c.restore()}},{z:20});
whl.add(LA.wall,LA.w,LA.gl,LA.tab,LA.hit,LA.fore);
LA.s1.to(t9.l-.10,{y:-WR-172},.40,'back').to(B.b9.t1-.04,{y:-WR-620},.26,'in');LA.s2.to(t9.a-.12,{y:-WR+6},.30,'bounce').to(B.b9.t1-.04,{y:-WR-620},.26,'in');
LA.g2.to(t9.th,{rot:'+=.5'},.05,'out').to(t9.th+.05,{rot:'-=.5'},.4,'spring');LA.gl.to(t9.a-.05,{a:.30},.15,'out').to(t9.a+.3,{a:.08},.4,'io').to(t9.th-.02,{a:.4},.08,'out').to(t9.th+.2,{a:.1},.5,'io');
// ================= the cuts: how each picture turns into the next one =================
// b4 > b5: the film, flat again, shrinks into the phantom's mouth and the laboratory stands round it
const tS5=t5.sl,tDv=tS5-.60;
stage(lab,{order:8});vis(lab,[tUn+.30,tS5+.12]);film.to(tUn+.37,{x:jaw[0]+8,y:jaw[1]-4,s:.022,rot:-3},.40,'io').to(tUn+.70,{a:0},.07,'lin');flm.set(tS5+.1,{a:0});lab.cam.set(-1e8,{s:1.16}).to(tUn+.37,{s:1},.6,'out');
// inside b5: dive at the gold sensor; the stack of a hundred sheets opens out of it
lab.cam.to(tDv,{s:3.2,x:PX[0]-540+18,y:PX[1]+SL[SENS]*PS-960},.56,'in');iris(stk,558,1216,tS5-.30,.44,{order:13});
// b5 > b6: a sheet of the gold leaf sweeps across like a turning page
const tPg=B.b6.t0-.36,pgX=t=>lerp(1240,-420,prog(t,tPg,.50,'io'));
stage(frz,{order:14,path:(c,t)=>{const x=pgX(t)+150;c.rect(t>tPg+.5?-9:x,-9,1300,1940)}});vis(frz,[tPg,B.b7.t0+.2]);stk.set(tPg+.5,{a:0});
S.dyn((c,t)=>{const x=pgX(t);if(x<-400||x>1235)return;c.save();c.setTransform(1,0,0,1,0,0);const w=300,s=c.createLinearGradient(x+w,0,x+w+120,0);s.addColorStop(0,'rgba(4,8,24,.55)');s.addColorStop(1,'rgba(4,8,24,0)');c.fillStyle=s;c.fillRect(x+w,480,120,960);const s2=c.createLinearGradient(x-90,0,x,0);s2.addColorStop(0,'rgba(4,8,24,0)');s2.addColorStop(1,'rgba(4,8,24,.5)');c.fillStyle=s2;c.fillRect(x-90,480,90,960);
 const g=c.createLinearGradient(x,0,x+w,0);[[0,'#7c4c10'],[.06,'#d59b35'],[.18,'#ffe7a0'],[.30,'#f3c254'],[.52,'#c98d28'],[.70,'#f7d37a'],[.84,'#fff1bd'],[1,'#a26a1a']].forEach(([o,k])=>g.addColorStop(o,k));c.fillStyle=g;c.fillRect(x,480,w,960);c.globalAlpha=.22;for(let i=0;i<30;i++){c.strokeStyle=i%2?'#fff6cf':'#7a4a0e';c.lineWidth=1.6;c.beginPath();c.moveTo(x,500+i*32);c.bezierCurveTo(x+90,488+i*32,x+200,514+i*32,x+w,498+i*32);c.stroke()}c.restore()},{t0:tPg,t1:tPg+.55,order:14.5});
// b6 > b7: tilt down, storey by storey; b7 > b8: track to the right, past the cabinet's side post
const tT7=B.b7.t0-.44,tT8=B.b8.t0-.42,dT=.56,sy7=t=>lerp(1430,500,prog(t,tT7,dT)),sx8=t=>lerp(1110,-72,prog(t,tT8,dT));
L8.sill=art([-60,-34,1240,76],c=>{const s=G.rect(-60,-30,1240,54);cut(c,s,{color:'#c98a54',to:'#6b3c22',lift:18,rough:.4});inner(c,s,0,-12,18,'rgba(50,20,8,.6)');inner(c,s,0,7,7,'rgba(255,226,176,.8)');for(let i=0;i<12;i++)ln(c,[[-60,-22+i*4],[1180,-20+i*4]],'#4a2614',1.4,.2)},{res:.9,lift:26,sh:.8,y:530,z:0});crp.add(L8.sill);
stage(crp,{order:15,path:(c,t)=>c.rect(-9,t>tT7+dT?-9:sy7(t),1100,1940)});vis(crp,[tT7,tT8+dT+.02]);crp.cam.set(-1e8,{y:-930}).to(tT7,{y:0},dT,'io').to(tT8,{x:1182},dT,'io');frz.cam.to(tT7,{y:930},dT,'io');
L9.post=art([-90,480,80,1000],c=>{const s=G.rect(-74,480,60,1000);cut(c,s,{color:'#c98a54',to:'#5f341e',lift:18,rough:.4});inner(c,s,-10,0,16,'rgba(50,20,8,.6)');inner(c,s,8,0,7,'rgba(255,226,176,.7)')},{res:.8,lift:26,sh:.8});cab.kids.splice(cab.kids.indexOf(L9.d1),0,L9.post);
stage(cab,{order:16,path:(c,t)=>c.rect(t>tT8+dT?-9:sx8(t),-9,1300,1940)});vis(cab,[tT8,B.b9.t0]);cab.cam.set(-1e8,{x:-1182}).to(tT8,{x:0},dT,'io');
// b8 > b9: into the empty drawer. Its dark becomes the night the dial rises from
const tE=B.b9.t0-.50,tN=tE+.44;cab.cam.to(tE,{s:6.6,x:128,y:140},.46,'in');cab.set(tN+.04,{a:0});
stage(whl,{order:17,t0:tN,t1:B.b10.t0-.05});whl.cam.set(-1e8,{y:-420}).to(tN,{y:0},.62,'out');
S.dyn((c,t)=>{const a=t<tN?clamp((t-tE-.22)/.2):1-clamp((t-tN-.02)/.42);if(a<=0)return;c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=a;const g=c.createRadialGradient(540,960,60,540,960,760);g.addColorStop(0,'#2c2036');g.addColorStop(1,'#0d0915');c.fillStyle=g;c.fillRect(0,440,1080,1010);c.restore()},{t0:tE,t1:tN+.5,order:17.5});
S.sfx(tUn,'flip',.6).sfx(tUn+.42,'whoosh',.6).sfx(t5.d,'tick',.8).sfx(t5.lab-.05,'slide',.5).sfx(tDv+.2,'whoosh',.7).sfx(tS5+.06,'snip',.5).sfx(t5.yr+.08,'thud',.6).sfx(tPg+.04,'slide',.9);
S.sfx(t6.in+.2,'pop',.5).sfx(t6.one,'tap',.8).sfx(t6.dl,'pop',.6).sfx(t6.dn,'tick',.5).sfx(t6.ne,'tick',.5).sfx(tT7,'slide',.8).sfx(t7.c-.1,'drop',.6).sfx(t7.no,'pop',.6).sfx(t7.sg,'flip',.6).sfx(t7.mj+.1,'thud',.5).sfx(t7.an,'slide',.4).sfx(t7.rt,'whoosh',.4);
S.sfx(tT8,'slide',.8).sfx(t8.f+.1,'slide',.6).sfx(t8.tr,'slide',.7).sfx(tE+.1,'whoosh',.8).sfx(t9.i+.42,'drop',.7).sfx(t9.l,'slide',.6).sfx(t9.t-.05,'tick',.6).sfx(t9.a+.1,'thud',.9).sfx(t9.th,'tap',.8);
// ================= b10: the dial shrinks back into her belly. Tooth treated, film taken, week checked =================
const tX=B.b10.t0-.06,tA={tr:at('b10','treat'),to:at('b10','tooth'),x:at('b10','x-rays'),ne:at('b10','need'),ch:at('b10','check'),w:at('b10','week'),bf:at('b10','before'),p:at('b10','prescribing')};
coin.t1=tX-2;ringOn.t1=tX-2;mom.set(tX,{a:1});
cm.set(tX,{x:160,y:-70,z:0,s:4.5}).to(tX+.02,{x:0,y:0,s:1},.95,'out');
MP.belly.set(tX,{x:700});MP.cloth.set(tX,{x:-70});MP.hand.set(tX,{x:330,y:1356,rot:-27});MP.fore.set(tX,{x:70,y:140});MP.lamp.set(tX,{x:1500,y:300});MP.shine.set(tX,{x:900,y:700,a:.6});
// yellow and red weeks, first flat on the dial, then fanned out with their word
const YR=[[20,30,'#ffd257','#e0a028','#33250a','limit'],[30,40,'#ea5748','#a5282c','#fff3e6','avoid']],RF=RO+88;
const arcW=(c,t,r,w,z,col,pr=.4)=>{c.save();c.font=font(z,800);const W=[...t].map(k=>c.measureText(k).width),L=W.reduce((a,b)=>a+b,0);let a=deg(w)-L/2/r/RAD;[...t].forEach((k,i)=>{const h=W[i]/2/r/RAD;a+=h;const[x,y]=pol(a,r);word(c,k,x,y,z,col,{w:800,rot:a,press:pr});a+=h});c.restore()};
const dialB=c=>{const s=[el(0,0,RO,RO,180)[0],el(0,0,RI,RI,180)[0]];cut(c,s,{color:'#fbf1dc',to:'#dcc79c',lift:0,rough:.8,paint:q=>{for(const[a,b,k,z]of YR){const u=sect(RI-4,RO+4,a,b);const g=q.createLinearGradient(0,-RO,0,RO*.4);g.addColorStop(0,k);g.addColorStop(1,z);q.save();tr(q,u);q.fillStyle=g;q.fill();q.restore();ln(q,[pol(deg(a),RI),pol(deg(a),RO)],'#5a3608',2.4,.5)}
 const g=q.createRadialGradient(0,0,RI,0,0,RO);g.addColorStop(0,'rgba(120,80,30,.32)');g.addColorStop(.16,'rgba(120,80,30,0)');g.addColorStop(.86,'rgba(255,255,255,.0)');g.addColorStop(1,'rgba(120,80,30,.28)');q.fillStyle=g;q.fillRect(-RO,-RO,2*RO,2*RO);
 for(let w=0;w<=40;w++){if(w%10===0&&w<40)continue;const e=deg(w),L=w%5?13:24;lines(q,[[pol(e,RO-8),pol(e,RO-8-L)]],{color:w<20?'#24345f':w<30?'#33250a':'#fff3e6',w:w%5?3.2:5.4,a:.85,emboss:w<30?.5:0})}
 for(const w of[0,10]){const[x,y]=pol(deg(w),(RO+RI)/2-1);word(q,String(w),x,y,42,'#24345f',{w:800,rot:deg(w)})}}})};
const nums=c=>{for(const w of[20,30]){const[x,y]=pol(deg(w),(RO+RI)/2-1);word(c,String(w),x,y,44,w===20?'#24345f':'#fff6ec',{w:800,rot:deg(w),press:w===20?.6:.1})}};
const fanA=i=>c=>{const[a,b,k,z,ink,t]=YR[i],s=sect(RI+4,RF,a+(i?.12:0),b-(i?0:.12));cut(c,s,{color:k,to:z,lift:22,rough:.5,sh:.7});inner(c,s,-7,-11,22,'rgba(90,24,8,.45)');inner(c,s,6,9,9,'rgba(255,255,255,.7)');for(let w=a;w<=b;w++){const q=deg(w),L=w%5?14:26;ln(c,[pol(q,RF-7),pol(q,RF-7-L)],ink,w%5?3.4:6,.8)}arcW(c,t,(RI+RF)/2-12,a+(i?6.25:6.15),i?84:90,ink,i?.12:.55);const[x,y]=pol(deg(a+1.62),(RI+RF)/2-12);word(c,String(a),x,y,66,ink,{w:800,rot:deg(a+1.62),press:i?.12:.55,ls:-2})};
const pt=art([-RO-20,-RO-20,2*RO+40,2*RO+40],dialB,{res:1.25,lift:0,shadow:0}),nm=art([-RO-20,-RO-20,2*RO+40,RO+60],nums,{res:1.2,lift:0,shadow:0});for(const n of[pt,nm])n.set(-1e8,{a:0}).set(tX,{a:1});nm.to(tA.bf-.1,{a:0},.1,'lin');
const fans=[0,1].map(i=>{const n=art([-40,-RF-30,RF+80,RF+90],fanA(i),{res:1.1,lift:26,sh:.7,a:0});n.k.sx=[{t:-1e9,d:0,a:.86,b:.86,e:u=>u}];n.k.sy=[{t:-1e9,d:0,a:.86,b:.86,e:u=>u}];const t0=(i?tA.bf+.16:tA.bf-.04);n.set(t0,{a:1}).to(t0,{sx:1,sy:1},.42,'back');return n});
MP.belly.add(pt,nm,fans[1],fans[0]);
// a gold runner goes along the weeks while we "check the week"
const run=S.dyn((c,t)=>{const u=prog(t,tA.ch+.02,tA.bf-tA.ch+.10,'io');if(u<=0||u>=1)return;const w=lerp(2,38,u),a0=deg(w);c.save();c.globalCompositeOperation='screen';for(let i=0;i<14;i++){const a=(a0-i*2.4-90)*RAD;c.strokeStyle=`rgba(255,214,120,${.55*(1-i/14)*Math.min(1,Math.sin(u*Math.PI)*2)})`;c.lineWidth=RO-RI;c.beginPath();c.arc(0,0,(RO+RI)/2,a-.045,a);c.stroke()}c.restore();const[x,y]=pol(a0,RO+16);c.save();c.globalAlpha=Math.min(1,Math.sin(u*Math.PI)*4);c.translate(x,y);c.rotate(a0*RAD);c.fillStyle='rgba(4,8,24,.4)';c.beginPath();c.moveTo(4,12);c.lineTo(-20,-30);c.lineTo(28,-30);c.fill();c.fillStyle='#ffd35a';c.beginPath();c.moveTo(0,6);c.lineTo(-24,-36);c.lineTo(24,-36);c.fill();c.fillStyle='#fff3c0';c.beginPath();c.moveTo(-3,-4);c.lineTo(-19,-32);c.lineTo(-4,-32);c.fill();c.restore()});MP.belly.add(run);
// the treated molar: canals fill, the ache goes out
const done=art([-40,-60,80,120],sore({done:true}),{res:3,lift:4,x:JW[0],y:JW[1]});done.k.wipe=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];done.o.dir='up';done.to(tA.to-.08,{wipe:1},.55,'io');
const warm=S.glow({x:JW[0],y:JW[1],r:86,color:'#ffbf4a',a:0});warm.to(tA.to,{a:.9,s:1.2},.3,'out').to(tA.to+.5,{a:.42,s:1},.6,'io');MP.head.add(done,warm);MP.ache.set(tX,{a:.5}).to(tA.to-.05,{a:0},.4,'io');MP.sore.to(tA.to+.4,{s:1.1},.12,'out').to(tA.to+.52,{s:1},.3,'io');done.to(tA.to+.4,{s:1.1},.12,'out').to(tA.to+.52,{s:1},.3,'io');
// the film, hung on a clip
const pf=S.group({x:534,y:560,z:18}),cl=art([-40,-26,80,70],c=>{plate(c,G.rrect(-28,-8,56,44,8),{m:'steel',lift:8});plate(c,G.rrect(-36,22,72,14,5),{m:'steel',lift:6});screw(c,0,8,7,20,'brass')},{res:1.4,lift:12,y:92});
pf.add(S.dyn(c=>cordLine(c,[[0,-60],[0,92]],6,'#d8c49a','#fff8e4')),twin(film,{y:236,s:.232,lift:26,sh:.7}),cl);pf.sway({rot:1.1,period:3.7});pf.from(tA.x-.30,{y:'-=460',rot:9},.46,'back');pf.k.a=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];pf.set(tA.x-.31,{a:1});
const fsh=S.glow({x:534,y:796,r:300,color:'#dff0ff',a:0,z:20});fsh.to(tA.x+.06,{a:.95},.06,'out').to(tA.x+.14,{a:0},.45,'io');
// the tablet waits outside the fan
const nsA=c=>{const s=el(0,0,128,128,90);cut(c,s,{color:'#ff9d7c',to:'#b8432f',lift:20,rough:.3});inner(c,s,-16,-20,40,'rgba(110,20,16,.6)');inner(c,s,12,15,18,'rgba(255,236,214,.9)');const f=el(0,0,108,108,80);cut(c,f,{color:'#ffa98a',to:'#d8604a',lift:5,rough:.2});inner(c,f,-8,-10,20,'rgba(120,24,20,.45)');inner(c,f,6,8,8,'rgba(255,240,222,.7)');word(c,'NSAIDs',0,0,53,'#6d1717',{w:800,press:.5,ls:-1})};
const ns=art([-140,-140,280,280],nsA,{res:1.2,lift:26,sh:.7,x:922,y:742,s:.80,z:22,rot:10});ns.k.a=[{t:-1e9,d:0,a:0,b:0,e:u=>u}];ns.set(tA.p-.1,{a:1}).from(tA.p-.1,{y:'-=300',rot:-140},.42,'bounce');
mom.add(pf,fsh,ns);{const k=mom.kids;k.splice(k.indexOf(MP.fore),1);k.push(MP.fore)}
S.sfx(tX,'whoosh',.8).sfx(tA.to,'slide',.5).sfx(tA.x-.02,'snip',.8).sfx(tA.ch+.1,'slide',.5).sfx(tA.bf,'tap',.8).sfx(tA.bf+.2,'tap',.9).sfx(tA.p+.12,'drop',.7);
};
