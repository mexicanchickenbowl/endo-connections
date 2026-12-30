// Hole in the floor. One molar in its jaw, cut open: chamber on top, the perforation in its floor, the bone between the roots below.
// Red grains = blood and disease. Pale plug = the repair. The first picture (hole) and the last (repaired, healed, on recall) show the same tooth.
module.exports=(S,T)=>{
const {K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font,createCanvas,trace}=T,M=require('../kit2/material.js'),TAU=Math.PI*2;
const B=S.B,at=S.at.bind(S);
S.world('house');S.opts.backdrop=[4,1,0];S.opts.frame=false;
{const k=S.nodes.length;S.dust({n:9,color:'tan'});S.nodes.slice(k).forEach(q=>q.o.order=-60)}
S.headline('b1',{text:'Through the floor.\nTooth lost?',sub:'What repair studies found, out to 14 years'});
const airB1=S.text('.',{hud:true,order:202,x:540,y:545,size:6,a:0,lift:0,thick:0});airB1.t0=-1.2;airB1.t1=B.b2.t0-.2;

// ---------- geometry ----------
const dense=(p,step=5,closed=true)=>{const q=closed?[...p,p[0]]:p,L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const Z=L[L.length-1],n=step<0?-step:Math.max(4,Math.round(Z/step)),o=[];let j=1;for(let i=0;i<(closed?n:n+1);i++){const d=Z*i/n;while(j<L.length-1&&L[j]<d)j++;const u=(d-L[j-1])/((L[j]-L[j-1])||1);o.push([lerp(q[j-1][0],q[j][0],u),lerp(q[j-1][1],q[j][1],u)])}return o};
const near=(pts,p)=>{let b=0,d=1e18;for(let i=0;i<pts.length;i++){const e=(pts[i][0]-p[0])**2+(pts[i][1]-p[1])**2;if(e<d){d=e;b=i}}return pts[b]};
const inside=(s,x,y)=>{let r=false;for(const p of s)for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const path=d=>G.svg(d)[0],line=(p,s=7)=>dense(G.smooth(p,false)[0],s,false);
// unit normals along an open line, pointing to its left hand side in screen space
const nor=p=>p.map((v,i)=>{const a=p[Math.max(0,i-2)],b=p[Math.min(p.length-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[1]-a[1])/l,-(b[0]-a[0])/l]});
const push=(p,d)=>{const n=nor(p);return p.map((v,i)=>[v[0]+n[i][0]*d,v[1]+n[i][1]*d])};
const clipHalf=(p,nx,ny,k)=>{const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=a[0]*nx+a[1]*ny-k,v=b[0]*nx+b[1]*ny-k;if(u<=0)o.push(a);if(u*v<0){const t=u/(u-v);o.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}return o};
const chaikin=(p,n)=>{for(;n-->0;)p=p.flatMap((a,i)=>{const b=p[(i+1)%p.length];return[[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]]});return p};
// cells of spongy bone: size(x,y) = cell width there, 0 = solid
const foam=({x0,y0,x1,y1,seed=1,size,strut=8,tries=5000})=>{const r=rng(seed),Q=[],cell=70,grid=new Map(),key=(a,b)=>a*4096+b;for(let i=0;i<tries;i++){const x=lerp(x0,x1,r()),y=lerp(y0,y1,r()),q=size(x,y);if(!(q>5))continue;let f=true;const n=Math.ceil(q/cell)+1,X=Math.floor(x/cell),Y=Math.floor(y/cell);for(let a=-n;a<=n&&f;a++)for(let b=-n;b<=n&&f;b++)for(const p of grid.get(key(X+a,Y+b))||[])if((p[0]-x)**2+(p[1]-y)**2<((p[2]+q)*.5)**2){f=false;break}if(f){const p=[x,y,q],k=key(X,Y);Q.push(p);grid.has(k)?grid.get(k).push(p):grid.set(k,[p])}}
 return Q.map(([x,y,q])=>{let o=[...Array(12)].map((_,i)=>{const a=i/12*TAU+x,R=q*(.64+.24*r());return[x+Math.cos(a)*R,y+Math.sin(a)*R]});for(const[a,b,e]of Q){const dx=a-x,dy=b-y,d=Math.hypot(dx,dy);if(!d||d>q*3)continue;const nx=dx/d,ny=dy/d;o=clipHalf(o,nx,ny,x*nx+y*ny+d*q/(q+e)-strut/2);if(o.length<3)return null}return{p:[x,y],q,o:chaikin(o,2)}}).filter(Boolean)};
const shrink=(o,p,k,dx=0,dy=0)=>o.map(([x,y])=>[p[0]+(x-p[0])*k+dx,p[1]+(y-p[1])*k+dy]);

// ---------- paint ----------
const lin=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,v])=>g.addColorStop(o,PAL[v]||v));return g};
const rad=(c,x,y,r0,r1,st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);st.forEach(([o,v])=>g.addColorStop(o,v));return g};
const flood=(c,f)=>{c.fillStyle=f;c.fillRect(-1600,-1600,4400,4400)};
const flood2=(c,x,y,w,h,v)=>{c.fillStyle=v||lin(c,x,0,x+w,0,[[0,'#0a101c'],[.4,'#3c4a62'],[.6,'#1a2436'],[1,'#060a12']]);c.fillRect(x,y,w,h)};
const glaze=(c,x,y,w,h,hi=.2,lo=.34)=>{c.save();c.globalCompositeOperation='source-atop';flood(c,lin(c,x,y,x+w*.75,y+h,[[0,`rgba(255,248,226,${hi})`],[.45,'rgba(255,248,226,0)'],[1,`rgba(24,12,30,${lo})`]]));c.restore()};
const windows=(c,cells,k0=24,k1=74)=>{const G3=[[],[],[]];for(const q of cells)G3[Math.min(2,Math.floor(clamp((q.q-k0)/(k1-k0))*3))].push(q);G3.forEach((L,i)=>{if(!L.length)return;const k=i/2;M.hole(c,L.map(q=>q.o),{color:mix('#a86f38','#7b4a25',k),to:mix('#8a5a2c','#5b331a',k),depth:5+k*5,rough:.6,lip:'rgba(255,240,206,.75)'});const I=L.filter(q=>q.q>38).map(q=>shrink(q.o,q.p,.6,3,4));if(I.length)M.hole(c,I,{color:'#5a321a',to:'#371c12',depth:5,rough:.6,lip:'rgba(226,170,104,.5)'})})};
// one small lit offcut, drawn by hand: cheap enough for thousands
const bit=(c,p,col,d=2)=>{const go=(x,y,v)=>{c.fillStyle=v;c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(a+x,b+y):c.moveTo(a+x,b+y));c.fill()};go(d*.5,d*.95,'rgba(28,3,12,.42)');go(d*.2,d*.4,'rgba(28,3,12,.4)');go(0,0,col);c.save();c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.clip();c.lineWidth=1.5;c.translate(.6,.9);c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.strokeStyle='rgba(255,226,214,.5)';c.stroke();c.restore()};
const putText=(q,s,x,y,z,w=700,ls=-.03)=>{q.font=font(z,w);q.textBaseline='alphabetic';q.textAlign='left';for(const ch of s){q.fillText(ch,x,y);x+=measure(ch,z,w)+ls*z}return x},textW=(s,z,w=700,ls=-.03)=>[...s].reduce((a,ch)=>a+measure(ch,z,w)+ls*z,0);
// letters cut out of a sheet, the shadow of the edge falling in. x is the middle, y the base line
const carve=(c,s,x,y,z,{color='#7d1a2a',to,depth=9,lip='rgba(255,246,220,.9)',al='center',w=700}={})=>{const m=c.getTransform(),k=Math.hypot(m.a,m.b)||1,wd=textW(s,z,w),pw=wd+z*.4,ph=z*1.35,X=al==='center'?x-wd/2:x,mk=()=>{const v=createCanvas(Math.ceil(pw*k),Math.ceil(ph*k)),q=v.getContext('2d');q.scale(k,k);return[v,q]},[a,qa]=mk(),[inv,qi]=mk(),[f,qf]=mk(),[l,ql]=mk();qa.fillStyle='#fff';putText(qa,s,z*.2,z*1.02,z,w);qi.fillStyle='#000';qi.fillRect(0,0,pw,ph);qi.globalCompositeOperation='destination-out';qi.drawImage(a,0,0,pw,ph);
 qf.drawImage(a,0,0,pw,ph);qf.globalCompositeOperation='source-in';qf.fillStyle=to?lin(qf,0,z*.3,0,z*1.05,[[0,color],[1,to]]):(PAL[color]||color);qf.fillRect(0,0,pw,ph);qf.globalCompositeOperation='source-atop';qf.shadowColor='rgba(8,2,12,.85)';qf.shadowBlur=depth*1.3*k;qf.shadowOffsetX=depth*.5*k;qf.shadowOffsetY=depth*.8*k;qf.drawImage(inv,0,0,pw,ph);
 ql.drawImage(a,0,0,pw,ph);ql.globalCompositeOperation='source-in';ql.fillStyle=lip;ql.fillRect(0,0,pw,ph);c.drawImage(l,X-z*.2+1.6,y-z*1.02+2.2,pw,ph);c.drawImage(f,X-z*.2,y-z*1.02,pw,ph)};
// brass: a turned bar seen from the front, cut from nested strips
const BR=['#5c360c','#a86b1c','#dc9f38','#f8d274','#fff6cf'];
const brassV=(c,shape,x,w,o={})=>{M.cut(c,shape,{color:BR[1],lift:o.lift??5,rough:.2,tex:.16,paint:q=>{q.fillStyle=lin(q,x-w/2,0,x+w/2,0,[[0,BR[1]],[.12,BR[2]],[.3,BR[4]],[.42,BR[3]],[.62,BR[2]],[.84,BR[0]],[1,BR[1]]]);q.fillRect(x-w,-2000,w*2,4000)}})};
const brassH=(c,shape,y,h,o={})=>{M.cut(c,shape,{color:BR[2],lift:o.lift??5,rough:.2,tex:.16,paint:q=>{q.fillStyle=lin(q,0,y,0,y+h,[[0,BR[3]],[.16,BR[4]],[.36,BR[3]],[.62,BR[2]],[.86,BR[1]],[1,BR[0]]]);q.fillRect(-2000,y-h,6000,h*3)}})};
const steelPaint=(c,shape,x,y,w,h,o={})=>{M.cut(c,shape,{color:'#dfe7f0',lift:o.lift??6,rough:.3,paint:q=>{flood(q,lin(q,x,y,x+w,y+h,[[0,'#f6fafd'],[.25,'#c4d0de'],[.45,'#eef3f8'],[.7,'#8fa0b6'],[1,'#5d6d86']]))}})};

// ---------- red grains ----------
const RED=['#f0605f','#dd434c','#c4303f','#a62236','#86182c'],GC=['#ee5c5b','#db454d','#c23340','#f07f74','#a32338'];
const H1=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
const GV=[...Array(11)].map((_,i)=>{const r=rng(i+20),n=5+i%2;return[...Array(n)].map((_,k)=>{const a=(k+r()*.5)/n*TAU,q=.72+r()*.45;return[Math.cos(a)*q,Math.sin(a)*q]})});
const grain=(c,x,y,r,i,spin=0,pal=GC)=>{const v=GV[Math.floor(H1(i,9)*11)],a=H1(i,8)*TAU+spin,co=Math.cos(a)*r,si=Math.sin(a)*r,go=(dx,dy,col)=>{c.fillStyle=col;c.beginPath();for(let k=0;k<v.length;k++){const X=x+dx+v[k][0]*co-v[k][1]*si,Y=y+dy+v[k][0]*si+v[k][1]*co;k?c.lineTo(X,Y):c.moveTo(X,Y)}c.fill()};go(r*.22,r*.42,'rgba(40,4,14,.6)');go(0,0,pal[Math.floor(H1(i,7)*pal.length)]);c.globalAlpha*=.4;go(-r*.14,-r*.18,'#ffb3a6');c.globalAlpha/=.4};
const grainPts=(r,x,y,s)=>{const m=GV[Math.floor(r()*11)],a=r()*6,co=Math.cos(a)*s,si=Math.sin(a)*s;return m.map(([p,q])=>[x+p*co-q*si,y+p*si+q*co])};
// a body of sand: nested red sheets with a lit edge and loose grains. top(x) = height of its surface under the crest
const sandShape=(w,h,top,seed)=>{const f=noise1(seed),p=[];for(let x=-w;x<=w;x+=7)p.push([x,-h+top(x)+f(x/24)*4]);return[[...p,[w,0],[-w,0]]]};
const sandPaint=(w,h,top,seed,{n=6,dens=74,g0=2.6,g1=4.4}={})=>c=>{const r=rng(seed),f=noise1(seed);flood(c,lin(c,0,-h,0,0,[[0,'#d23a45'],[1,'#74122a']]));for(let k=1;k<n;k++){const p=[];for(let x=-w-10;x<=w+10;x+=9)p.push([x,-h+k*h/n+top(x)*(1-k/n)+f(x/60+k*7)*Math.min(14,h/n*.4)]);M.cut(c,[[...p,[w+10,30],[-w-10,30]]],{color:RED[Math.min(4,Math.floor((k-1)*5/n))],to:RED[Math.min(4,Math.floor(k*5/n))],lift:6,rough:1.6,seed:seed+k,sh:.6,rim:.16})}
 for(let i=0;i<w*2*h/dens;i++){const x=(r()*2-1)*w,u=Math.pow(r(),1.35),y=-h+top(x)+3+u*(h-4);bit(c,grainPts(r,x,y,g0+r()*g1),mix(RED[Math.floor(r()*5)],RED[Math.floor(r()*5)],r()*.6),2.2)}};
const sand=(w,h,top,seed,o={})=>S.paper(sandShape(w,h,top,seed),{color:'#c4303f',lift:0,thick:0,shadow:0,rough:.6,plies:0,px:0,py:0,...o,paint:sandPaint(w,h,top,seed,o)});
// falling grains: st holds flow (0-1), end (where they land), w (half width of the neck); x0,y0 = the neck
const stream=(st,{x0=0,y0=0,k=1,r=7,rate=70,spread=30,g=520,v0=150,pal}={})=>S.dyn((c,t)=>{const dt=1/rate,end=st.get('y',t),fl=st.get('m',t),w0=st.get('sx',t);
 if(fl>.25){const a=clamp((fl-.25)*1.5)*.85,w=w0*(.35+.4*fl);c.save();c.globalAlpha*=a;for(const[q,col]of[[1,'#7f172b'],[.62,'#b62a3a'],[.28,'#e2545a']]){const l=[],m=[];for(let i=0;i<=16;i++){const u=i/16,y=lerp(y0,end,u),wb=Math.sin(u*7-t*9)*3.4*u,h=w*q*(1-.35*u+.5*u*u);l.push([x0+wb-h,y]);m.unshift([x0+wb+h,y])}trace(c,[[...l,...m]]);c.fillStyle=col;c.fill()}c.restore()}
 for(let i=Math.floor((t-1.6)/dt);i<=t/dt;i++){const b=i*dt,u=t-b;if(u<0)continue;const f=st.get('m',b);if(f<=0||H1(i,3)>f)continue;const w=st.get('sx',b),y=y0+k*(v0*u+.5*g*2*u*u);if(y>end+6)continue;const x=x0+(H1(i,4)-.5)*2*w+(H1(i,5)-.5)*2*spread*clamp((y-y0)/(260*k));grain(c,x,y,r*(.7+H1(i,6)*.6),i,u*6,pal)}
 if(fl>.1)for(let i=0;i<9;i++){const p=((t*2.4+i*.37)%1),a=(H1(i+Math.floor(t*2.4+i*.37)*13,2)-.5)*2;grain(c,x0+a*46*k*p*1.6,end-k*30*Math.sin(p*Math.PI)*(.4+H1(i,4)),r*.62,i+400,p*5,pal)}});
const flowState=(o={})=>S.group().set(-9,{m:0,sx:12,y:200,...o}); // m = flow, sx = half width, y = landing height

// light: a warm pool, dark edges. drawn over a set as one soft image
const lightPass=(o={})=>{const{w=1240,h=960,x=0,y=0,px=0,py=0,r0=170,r1=640,dark=.72,warm=.34,col='255,214,140',ink='10,8,34'}=o,cv=[createCanvas(w/4,h/4),createCanvas(w/4,h/4)];cv.forEach((v,i)=>{const q=v.getContext('2d');q.scale(.25,.25);q.fillStyle=i?rad(q,w/2+px,h/2+py,0,r1*.72,[[0,`rgba(${col},${warm})`],[.45,`rgba(${col},${warm*.42})`],[1,`rgba(${col},0)`]]):rad(q,w/2+px,h/2+py,r0,r1,[[0,`rgba(${ink},0)`],[.5,`rgba(${ink},${dark*.34})`],[1,`rgba(${ink},${dark})`]]);q.fillRect(0,0,w,h)});return S.dyn(c=>{c.drawImage(cv[0],x-w/2,y-h/2,w,h);c.globalCompositeOperation='screen';c.drawImage(cv[1],x-w/2,y-h/2,w,h);c.globalCompositeOperation='source-over'},o)};

// ---------- the hero tooth, cut open. 0,0 = middle of the chamber floor ----------
const L_OUT='M-92 -224 C-104 -234 -116 -250 -138 -251 C-156 -252 -168 -238 -182 -244 C-198 -252 -214 -274 -240 -268 C-276 -258 -299 -222 -301 -176 C-303 -130 -262 -84 -234 -28 C-240 0 -262 40 -280 100 C-300 170 -306 250 -300 330 C-294 410 -280 480 -258 530 C-248 552 -232 552 -224 532 C-206 486 -192 420 -180 350 C-170 280 -162 210 -136 150 C-112 100 -80 74 -40 62',
 R_OUT='M92 -222 C106 -234 122 -250 144 -248 C160 -247 172 -234 188 -242 C204 -254 224 -272 250 -260 C280 -238 298 -206 297 -166 C296 -124 258 -80 232 -26 C240 4 264 44 284 104 C304 172 312 250 306 330 C300 412 288 478 268 526 C258 548 242 548 234 528 C214 482 198 420 184 352 C172 282 164 212 138 152 C114 102 82 76 44 62',
 L_PUL='M-92 -224 C-96 -206 -99 -188 -114 -176 C-130 -160 -166 -152 -174 -126 C-180 -96 -175 -60 -160 -36 C-147 -42 -134 -38 -118 -34 C-90 -26 -50 -27 -27 -30',
 R_PUL='M92 -222 C96 -206 101 -188 116 -177 C132 -161 168 -152 176 -126 C182 -96 177 -60 162 -35 C149 -42 136 -38 120 -33 C92 -25 52 -27 28 -31',
 L_RAG=[[-27,-30],[-34,-18],[-25,-6],[-37,8],[-29,22],[-41,36],[-33,48],[-40,62]],R_RAG=[[28,-31],[35,-20],[26,-8],[38,4],[30,20],[43,34],[35,50],[44,62]];
const halfOf=(o,p,rag)=>[...path(o),...rag.slice().reverse(),...path(p).slice().reverse()];
const LH=halfOf(L_OUT,L_PUL,L_RAG),RH=halfOf(R_OUT,R_PUL,R_RAG);
const L_CAN=[[-150,-40],[-196,60],[-228,180],[-240,310],[-244,430],[-241,520]],R_CAN=[[152,-40],[200,62],[234,182],[248,310],[254,430],[252,520]];
const L_DEJ='M-233 -34 C-236 -80 -250 -120 -253 -158 C-254 -192 -246 -216 -228 -220 C-208 -222 -194 -206 -170 -202 C-146 -198 -120 -192 -101 -190',R_DEJ='M231 -32 C236 -80 250 -118 251 -154 C251 -188 242 -210 226 -214 C206 -218 190 -204 168 -200 C146 -196 122 -192 101 -189';
const toothPaint=c=>{
 flood(c,lin(c,-200,-300,120,560,[[0,'#c79a5e'],[.45,'#b8874d'],[1,'#8d6236']]));
 for(const[H,o,p,cl,dej,sd]of[[LH,L_OUT,L_PUL,L_CAN,L_DEJ,3],[RH,R_OUT,R_PUL,R_CAN,R_DEJ,8]]){
  M.plies(c,[H],{n:4,step:8,first:.8,color:'#d3aa6c',to:'#f3dfb4',lift:4,seed:sd,rough:.7});
  c.save();trace(c,[H]);c.clip();
  // tubules fan out from the pulp to the surface, in an S bend
  const O=dense(path(o),4.2,false),CN=dense(G.smooth(cl,false)[0],4,false),PU=[...dense(path(p),4,false),...CN],A=[],Q=[];
  O.forEach((q,i)=>{const n=near(PU,q),dx=q[0]-n[0],dy=q[1]-n[1],d=Math.hypot(dx,dy);if(d<16)return;const am=d*.05*(q[0]>0?1:-1)*(q[1]<0?1.4:.7),l=[];for(let k=0;k<=9;k++){const u=.05+k/9*.88,w=Math.sin(u*TAU)*am;l.push([n[0]+dx*u-dy/d*w,n[1]+dy*u+dx/d*w])}if(i%4===1)A.push(l);else if(i%4===3)Q.push(l)});
  M.lines(c,A,{color:'#7b4a1c',w:1.2,a:.2});M.lines(c,Q,{color:'#fffaf0',w:1.3,a:.12});
  // enamel in four steps, rods across it
  const cut0=dense(path(o),4,false),oE=dense(cut0.slice(0,cut0.findIndex(q=>q[1]>-29&&Math.abs(q[0])>200)),-70,false),dE=dense(path(dej).reverse(),-70,false),ring=t=>[...oE.map((q,i)=>[lerp(q[0],dE[i][0],t),lerp(q[1],dE[i][1],t)]),...dE.slice().reverse()];
  M.cut(c,[ring(0)],{color:'#fffaf0',to:'#efe1c6',lift:6,rough:.4,rim:1.3});
  [.26,.5,.74].forEach((t,i)=>M.hole(c,[ring(t)],{color:mix('#f6ead3','#dcbf8d',i/2.4),to:mix('#ead9b8','#cfa972',i/2.4),depth:5,rough:.4,lip:'rgba(255,255,250,.85)'}));
  M.lines(c,oE.map((q,i)=>[[q[0],q[1]],[lerp(q[0],dE[i][0],.5)+2,lerp(q[1],dE[i][1],.5)+1],[dE[i][0],dE[i][1]]]),{color:'#94703c',w:.8,a:.24});
  // cementum rings on the root
  const root=O.filter(q=>q[1]>-20),n=nor(root),sg=q=>q[0]>0?1:-1;[3.5,7,10.5].forEach(d=>M.lines(c,[root.map((q,k)=>[q[0]-n[k][0]*d*-1*sg(q)*-1,q[1]-n[k][1]*d*-1*sg(q)*-1])],{color:'#6b4319',w:1,a:.34}));
  // canal: nerve, vein and artery
  M.hole(c,G.strip(cl,u=>26-17*u),{color:'#a5534a',to:'#6d2b2b',depth:8,rough:.5,lip:'rgba(255,236,206,.75)'});
  const wob=(e,f,ph)=>CN.filter((_,i)=>i%4===0).map(([x,y],i,a)=>[x+e*(1-.55*i/a.length)+Math.sin(y/f+ph)*2.2,y]);
  M.lines(c,[wob(-4,30,sd)],{color:'#5f7fc0',w:4.4,taper:.5});M.lines(c,[wob(4,26,sd+2)],{color:'#e8746a',w:4.4,taper:.5});M.lines(c,[wob(0,38,sd+4)],{color:'#f2c65e',w:2.6,taper:.5});
  c.restore()}
 glaze(c,-300,-300,560,820,.22,.34)};
const heroTooth=(o={})=>S.paper([LH,RH],{color:'dentin',lift:22,thick:7,rough:.5,plies:0,paint:toothPaint,res:1.2,edge:'#7a4a22',px:0,py:0,...o});
// lining of the hollow, one strip each side: d = how far in (h = in the hole itself)
const sideIn=(P0,R0,sg,d,h)=>{const p=dense([...path(P0),...R0.slice(1)],5,false),n=nor(p);return p.map((v,i)=>{const k=v[1]>-34&&Math.abs(v[0])<60?h:d*clamp((v[1]+226)/30);return[v[0]+n[i][0]*k*sg,v[1]+n[i][1]*k*sg]})};
const lining=(d,h,col,to,lift)=>S.paper([[[-215,-224],...sideIn(L_PUL,L_RAG,1,d,h),[-215,62]],[[215,-222],...sideIn(R_PUL,R_RAG,-1,d,h),[215,62]]],{color:col,to,lift,thick:3,rough:1.1,plies:0,grainy:false,px:0,py:0});
// the far wall of the access cavity, going down into red dark
const farWall=(o={})=>S.paper(G.svg('M-116 -206 C-80 -190 80 -190 116 -204 L215 -150 L215 380 L-215 380 L-215 -150Z'),{color:'#3a1420',to:'#14070f',lift:0,thick:0,shadow:0,rim:.6,rough:.8,plies:0,px:0,py:0,...o,paint:c=>{flood(c,lin(c,0,-206,0,120,[[0,'#d8b27a'],[.09,'#a87443'],[.2,'#6d3325'],[.42,'#481823'],[1,'#1c0a14']]));M.cut(c,G.svg('M-126 -212 C-80 -194 80 -194 126 -210 L122 -192 C80 -176 -80 -176 -122 -194Z'),{color:'#f3e8d2',to:'#cdb58c',lift:4,rough:.5});flood(c,rad(c,0,190,10,170,[[0,'rgba(150,36,52,.55)'],[1,'rgba(60,10,24,0)']]))}});
// brass frame: a turned post, 0,0 = its middle; notch(i) gives n cut marks on the shaft
const brassPost=(H,{w=34,notches=0,...o}={})=>{const pr=[[-H/2,w*.78],[-H/2+16,w*.78],[-H/2+22,w*.4],[-H/2+34,w*.4],[-H/2+40,w*.62],[-H/2+58,w*.62],[-H/2+66,w*.36],[-H/2+110,w*.33],[-H*.16,w*.44],[0,w*.5]],P2=[...pr,...pr.slice(0,-1).reverse().map(([y,v])=>[-y,v])],pts=G.smooth(P2.map(([y,v])=>[v,y]),false)[0],sh=[[...pts,...pts.slice().reverse().map(([x,y])=>[-x,y])]];
 return S.paper(sh,{color:BR[1],tex:.18,lift:20,thick:5,rough:.2,plies:0,px:0,py:0,...o,paint:c=>{brassV(c,sh,0,w,{lift:0});for(const e of[-1,1])for(const[y,h,v]of[[H/2-9,18,w*1.56],[H/2-49,17,w*1.24],[H/2-78,6,w*.86],[H/2-94,5,w*.8]])brassV(c,G.rrect(-v/2,e*y-h/2,v,h,h*.45),0,v,{lift:4});brassV(c,G.rrect(-w*.62,-13,w*1.24,26,12),0,w*1.24,{lift:4});
  for(let i=0;i<notches;i++){const y=-H/2+118+(H-236)*i/(notches-1);M.hole(c,G.rrect(-w*.36,y-4,w*.72,8,3),{color:'#5a340c',to:'#2f1a05',depth:4,rough:.2,lip:'rgba(255,244,200,.9)'})}
  M.lines(c,[[[-w*.13,-H/2+60],[-w*.17,0],[-w*.13,H/2-60]]],{color:'#fffbe6',w:2.4,a:.6})}})};
const brassPlate=(w,h,o={})=>S.paper(G.rrect(-w/2,-h/2,w,h,h*.2),{color:BR[1],to:BR[0],tex:.18,lift:18,thick:6,rough:.3,plies:0,px:0,py:0,...o,paint:c=>{const H=h/2;brassH(c,G.rrect(-w/2+2,-H+1,w-4,h*.32,8),-H+1,h*.32);brassH(c,G.rect(-w/2+14,-H+h*.35,w-28,h*.3),-H+h*.35,h*.3,{lift:3});brassH(c,G.rrect(-w/2+2,H-h*.33,w-4,h*.32,8),H-h*.33,h*.32);
 for(let x=-w/2+34;x<w/2-20;x+=26)M.cut(c,G.ellipse(x,0,h*.12),{color:'#ffe9ae',to:'#c98a2c',lift:2.5,rough:0});M.foil(c,-w/2,-H,w,h,{a:.34,angle:-14})}});
// one steel claw of the forceps, its tip at 0,0; s = 1 left, -1 right
const CL=[[-96,-560],[-150,-420],[-176,-290],[-160,-170],[-104,-78],[-46,-30],[0,-6]],claw=s=>{const g=S.group({z:78}),wf=u=>lerp(128,30,Math.pow(u,1.25))+10*Math.sin(u*Math.PI),sh=G.tf(G.strip(CL,wf),{sx:s}),mid=G.smooth(CL,false)[0];g.add(S.paper(sh,{color:'#3b475e',to:'#151c2c',tex:.25,lift:38,thick:9,rough:.4,plies:0,px:0,py:0,paint:c=>{c.scale(s,1);const loc=G.strip(CL,wf);flood(c,lin(c,-230,-300,-60,-240,[[0,'#9fb0c8'],[.35,'#5b6b87'],[1,'#1b2438']]));M.plies(c,loc,{n:3,step:11,color:'#4a5975',to:'#8393ad',lift:6,rough:.4});M.lines(c,[mid.slice(0,-14)],{color:'#0d1322',w:20,a:.8,taper:.7,emboss:.6});
  const n=mid.length,N=nor(mid);for(let i=0;i<9;i++){const k=n-3-Math.round(i*n*.031),p=mid[k],q=N[k],h=wf(k/(n-1))/2;M.cut(c,[[[p[0]+q[0]*(h-9)-6,p[1]+q[1]*(h-9)-5],[p[0]+q[0]*(h+7),p[1]+q[1]*(h+7)],[p[0]+q[0]*(h-9)+6,p[1]+q[1]*(h-9)+5]]],{color:'#e4ecf6',to:'#76859d',lift:3,rough:.1})}M.foil(c,-260,-600,300,640,{a:.42,angle:-24})}}));return g};

// ===================== A (b1): the molar in the jaw; the bur goes through the floor of the chamber =====================
const JAW={};
const tA={thr:at('b1','through'),flo:at('b1','floor'),too:at('b1','tooth'),lost:at('b1','lost')},outA=B.b2.t0+.5;
const A=S.group({x:540,y:958}).hide(outA);
{
// the furcation arch: the inner surface of the left root, the roof, the inner surface of the right root
const AR=(()=>{const tail=q=>{const p=dense(path(q),5,false);let k=0;p.forEach((v,i)=>{if(v[1]>p[k][1])k=i});return p.slice(k).filter(v=>v[1]<380)};return dense([...tail(L_OUT),...tail(R_OUT).reverse()],6,false)})(),ARN=nor(AR),ARM=AR.reduce((b,v,i)=>v[1]<AR[b][1]-.01||(Math.abs(v[1]-AR[b][1])<3&&Math.abs(v[0])<Math.abs(AR[b][0]))?i:b,0);
// a saddle of soft tissue hugging that arch: top = how deep under the roof, side = how wide beside the roots, reach = how far down them
const saddle=(top,side,reach,seed=1,w=96)=>{const f=noise1(seed),g=noise1(seed+9),C=[2,262],U=[],Lo=[];AR.forEach((p,i)=>{const d=Math.abs(i-ARM)*6;if(d>reach)return;const e=1-d/reach,dx=C[0]-p[0],dy=C[1]-p[1],L=Math.hypot(dx,dy)||1,t=Math.min(L*.82,(5+top*Math.exp(-((d/w)**2))+side*Math.pow(e,.5))*(1+.2*f(i*.19)+.05*g(i*.63))*Math.pow(Math.min(1,e*3.2),.75)+1.5);U.push(p);Lo.unshift([p[0]+dx/L*t,p[1]+dy/L*t])});const sm=Lo.map((p,i)=>{let x=0,y=0,n=0;for(let k=-5;k<=5;k++){const q=Lo[i+k];if(q){x+=q[0];y+=q[1];n++}}return[x/n,y/n]});return[...U,...sm.slice(1,-1)]};
const DEF=saddle(104,34,318,7);
const crestY=x=>18+5*Math.sin(x/90)-14*Math.exp(-(((Math.abs(x)-345)/50)**2)),BONE=(()=>{const p=[];for(let x=-660;x<=660;x+=12)p.push([x,crestY(x)]);return[...p,[660,560],[-660,560]]})();
const sock=[L_OUT,R_OUT].map(q=>G.offset([dense([...path(q)],6)],9)[0]);
const bonePaint=(c,healed)=>{
 flood(c,lin(c,-300,20,200,540,[[0,'#f1d9a6'],[.5,'#ddb77a'],[1,'#a97a45']]));
 const O=[dense(path(L_OUT),8,false),dense(path(R_OUT),8,false)].flat(),dist=(x,y)=>{const q=near(O,[x,y]);return Math.hypot(q[0]-x,q[1]-y)},big=[path(L_OUT),path(R_OUT)];
 const cr=k=>{const p=[];for(let x=-660;x<=660;x+=14)p.push([x,crestY(x)+k+4*Math.sin(x/47+k)]);return p};
 [15,32].forEach((k,i)=>M.cut(c,[[...cr(k),[700,640],[-700,640]]],{color:mix('#e9cc93','#d3aa6b',i*.6),to:mix('#c99d60','#a87a45',i*.6),lift:5,rough:1.2,seed:i+3}));
 M.lines(c,[8,24,44].map(cr),{color:'#7d5426',w:1.2,a:.4,emboss:.6});
 const dz=healed?null:[G.offset([DEF],16)[0]];windows(c,(JAW.cells=foam({x0:-660,y0:62,x1:660,y1:460,seed:11,strut:10,tries:5200,size:(x,y)=>{if(inside(big,x,y)||(dz&&inside(dz,x,y)))return 0;const d=dist(x,y);return d<22?0:26+Math.min(44,d*.34)+(y>300?8:0)}})));
 for(const s of sock){M.lines(c,[G.offset([s],4)[0]],{color:'#fff0c8',w:7,a:.85});M.hole(c,[s],{color:'#e79298',to:'#b8586a',depth:2.4,rough:.3,lip:'rgba(255,238,200,.8)'});M.lines(c,[G.offset([s],-4)[0]],{color:'#ffd6d0',w:2.4,a:.55})}
 if(!healed)[12,5].forEach((d,i)=>M.hole(c,[G.offset([DEF],d)[0]],{color:['#b98450','#7a4428'][i],to:['#9a6234','#54281a'][i],depth:6,rough:1.2,seed:i+2,lip:'rgba(255,232,190,.6)'}));
 flood(c,rad(c,0,120,60,640,[[0,'rgba(255,240,200,.16)'],[.45,'rgba(255,240,200,0)'],[1,'rgba(20,14,40,.62)']]))};
// neighbours, whole crowns, further back and cooler
const nb=s=>{const o=G.tf(G.svg('M-176 -30 C-176 -80 -186 -120 -184 -160 C-182 -206 -160 -246 -120 -262 C-96 -272 -78 -262 -56 -252 C-34 -262 -10 -282 26 -282 C64 -282 84 -262 104 -256 C136 -254 164 -226 176 -184 C186 -146 176 -96 160 -40 C150 20 140 60 136 120 L-150 120 C-152 60 -166 20 -176 -30Z'),{sx:s});
 return S.paper(o,{x:s*-468,y:2,z:-40,color:'#e9dfcf',to:'#a9a6b2',lift:16,thick:5,rough:.6,plies:0,px:0,py:0,paint:c=>{c.scale(s,1);M.plies(c,o.map(p=>p.map(([x,y])=>[x*s,y])),{n:3,step:11,color:'#d5cfc9',to:'#efe8dc',lift:4,rough:.6});M.lines(c,[[[-60,-250],[-52,-206],[-66,-160],[-56,-110]],[[104,-252],[92,-214],[104,-170],[96,-130]],[[-52,-206],[-10,-196],[30,-206],[92,-214]],[[-52,-206],[-90,-214],[-124,-206]]],{color:'#8a6b45',w:6,a:.5,taper:.7,emboss:.7});for(let i=0;i<7;i++)M.lines(c,[[[-180,-60+i*7],[-60,-44+i*7],[60,-44+i*7],[176,-62+i*7]]],{color:'#a4875b',w:1,a:.3});flood(c,lin(c,150,-260,-190,60,[[0,'rgba(255,250,235,.12)'],[.5,'rgba(40,44,80,.10)'],[1,'rgba(16,20,52,.62)']]))}})};
// gum: a papilla between the crowns, the attachment hugging each neck
const gumL=[[-660,-26],[-560,-40],[-470,-46],[-392,-34],[-352,-60],[-322,-108],[-306,-128],[-292,-104],[-270,-62],[-240,-34],[-229,-8],[-236,26],[-300,30],[-360,14],[-430,30],[-660,30]];
const gum=s=>{const g=G.smooth(gumL.map(([x,y])=>[x*-s,y]));return S.paper(g,{z:-12,color:'gum',to:'#a94a58',lift:12,thick:5,rough:.8,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,0,-130,0,40,[[0,'#f7b1aa'],[.45,'#e58a90'],[1,'#b23f52']]));M.plies(c,g,{n:3,step:9,color:'#e68f95',to:'#fbbcb0',lift:4,rough:.8});const r=rng(7+s);M.hole(c,[...Array(380)].flatMap(()=>G.ellipse((r()*430+228)*-s,-120+r()*150,2+r()*2,1.6+r()*1.6,8)),{color:'#b9606c',depth:2.4,rough:0,lip:'rgba(255,226,220,.8)'});M.vessels(c,{from:[-s*640,14],dir:s>0?0:180,len:250,w:6,color:'#a52f43',seed:5,depth:3,a:.6});glaze(c,-660,-130,1320,170,.1,.4)}})};
// what is inside the hollow
A.add(S.glow({x:0,y:-130,r:560,color:'#ffd58a',a:.42,z:-60}));
A.add(nb(1),nb(-1),gum(1),gum(-1));
A.add(farWall());
const dA=x=>15*Math.exp(-((x/64)**2));
const sA=sand(200,170,dA,3);sA.set(-9,{y:-24});A.add(sA);
const fl=flowState({m:.72,sx:15,y:80});
// the level falls above and rises below
sA.to(-1,{y:-20},tA.flo+1,'lin').to(tA.flo,{y:4},outA-tA.flo,'sine');
fl.to(tA.flo,{m:1,sx:24},.35,'out');
const bone=S.paper([BONE],{color:'bone',lift:16,thick:5,rough:1.2,plies:0,paint:c=>bonePaint(c,true),res:1,px:0,py:0,z:-6});A.add(bone);Object.assign(JAW,{BONE,DEF,saddle,bonePaint,nb,gum});
// blood and chips: they run along the ligament and soak the first marrow spaces under the roof, further down with every moment
const redPaint=sd=>c=>{flood(c,lin(c,0,60,0,330,[[0,'#d23a45'],[.5,'#a8212f'],[1,'#74122a']]));const r=rng(sd);for(let i=0;i<260;i++)bit(c,grainPts(r,(r()*2-1)*190,60+r()*280,2+r()*3.6),r()<.16?'#f3dcae':mix(RED[Math.floor(r()*5)],RED[Math.floor(r()*5)],r()*.6),1.8)};
JAW.redPaint=redPaint;bonePaint(createCanvas(8,8).getContext('2d'),true);
const soakC=JAW.cells.map(q=>{let d=1e9;AR.forEach((p,i)=>{if(Math.abs(i-ARM)*6<215)d=Math.min(d,Math.hypot(p[0]-q.p[0],p[1]-q.p[1]))});return{q,d}}).filter(v=>v.d<112&&Math.abs(v.q.p[0])<170).sort((a,b)=>a.d-b.d);
soakC.forEach(({q,d},i)=>{const n=S.paper([q.o],{color:'#b02434',lift:0,thick:0,shadow:0,rim:0,rough:.6,plies:0,grainy:false,px:q.p[0],py:q.p[1],dir:'down',paint:c=>{M.hole(c,[q.o],{color:'#c8303f',to:'#8a1527',depth:6,rough:.6,lip:'rgba(255,214,190,.7)'});if(q.q>34)M.hole(c,[shrink(q.o,q.p,.6,3,4)],{color:'#8a1527',to:'#4a0a18',depth:5,rough:.6,lip:'rgba(240,120,120,.4)'});const r=rng(i+3);for(let k=0;k<12;k++)bit(c,grainPts(r,q.p[0]+(r()-.5)*q.q,q.p[1]+(r()-.5)*q.q,1.6+r()*2.4),r()<.2?'#f3dcae':RED[Math.floor(r()*4)],1.4)}});n.set(-9,{wipe:0}).to(tA.thr+.3+d*.007+i*.03,{wipe:1},.6,'sine');A.add(n)});
const stain=S.morph([saddle(5,4,70,5)],[saddle(52,20,262,5)],{color:'#c4303f',to:'#74122a',lift:3,thick:2,rough:.9,plies:0,grainy:false,rim:.5,px:0,py:0,paint:redPaint(2)});
stain.set(-9,{m:.03}).to(-1,{m:.16},tA.thr+1.2,'lin').to(tA.thr+.2,{m:.62},.5,'out').to(tA.thr+.7,{m:1},outA-tA.thr-.7,'sine');A.add(stain);
A.add(fl,stream(fl,{y0:-34,r:7,rate:80,spread:16}));
A.add(lining(28,10,'#8c5a36','#5f3522',10),lining(14,5,'#bd8c55','#8f6137',9));
const T1=S.group({px:0,py:330});T1.add(heroTooth());A.add(T1);
// the bur: a ruby and steel round bur, still turning in the hole
const bur=S.group({x:2,y:14}),RB=27;
{const HDY=58,HD=G.tf(G.svg('M-92 -700 L-92 -410 C-92 -384 -78 -366 -52 -362 L-30 -358 L-26 -334 L26 -334 L30 -358 L52 -362 C78 -366 92 -384 92 -410 L92 -700Z'),{y:HDY}),SH=[[[-7,-20],[-7.5,-58],[-11.5,-104],[-12,-290],[12,-290],[11.5,-104],[7.5,-58],[7,-20]]];
bur.add(S.paper(SH,{color:'#c4cfdc',tex:.2,lift:14,thick:3,rough:.1,plies:0,px:0,py:0,res:1.6,paint:c=>{flood(c,lin(c,-12,0,12,0,[[0,'#6f7e96'],[.26,'#ffffff'],[.46,'#d5dee9'],[.74,'#7b8aa2'],[1,'#a9b6c8']]));for(const y of[-112,-118])M.lines(c,[[[-14,y],[14,y+1]]],{color:'#3d4a60',w:1.6,a:.55});flood(c,lin(c,0,-70,0,-18,[[0,'rgba(40,52,76,0)'],[1,'rgba(40,52,76,.4)']]))}}),
 S.paper(G.ellipse(0,0,RB),{color:'#3b475e',tex:.2,lift:13,thick:3,rough:.2,plies:0,px:0,py:0,res:1.6,paint:c=>flood(c,rad(c,-8,-10,2,RB*1.3,[[0,'#4a5670'],[.6,'#2f394e'],[1,'#1a2132']]))}),
 // seven curved carbide blades on the ball, a dark flute between each, turning
 S.dyn((c,t)=>{const sp=bur.get('m',t)*2.3,NB=7,tw=.95,K=12;c.save();c.beginPath();c.arc(0,0,RB-.4,0,7);c.clip();
  for(let i=0;i<NB;i++){const l0=i/NB*TAU+sp,l1=l0+TAU/NB*.6,P=[],Q=[];for(let k=0;k<=K;k++){const la=(k/K-.5)*Math.PI*.98,cy=Math.cos(la),y=Math.sin(la)*RB,a=l0+tw*la,b=l1+tw*la;P.push([Math.sin(a)*cy*RB,y,Math.cos(a)]);Q.push([Math.sin(b)*cy*RB,y,Math.cos(b)])}
   for(let k=0;k<K;k++){const z=(P[k][2]+Q[k][2]+P[k+1][2]+Q[k+1][2])/4;if(z<.04)continue;const mx=(P[k][0]+Q[k][0])/2/RB,li=clamp(.42-.5*mx+.3*z-.2*((k+.5)/K-.3));c.fillStyle=mix('#6b7a93','#f4f8fc',li);c.beginPath();c.moveTo(P[k][0],P[k][1]);c.lineTo(Q[k][0],Q[k][1]);c.lineTo(Q[k+1][0],Q[k+1][1]+.6);c.lineTo(P[k+1][0],P[k+1][1]+.6);c.fill()}
   c.lineWidth=1.3;c.strokeStyle='rgba(255,255,255,.9)';c.beginPath();let on=false;for(let k=0;k<=K;k++){if(Q[k][2]<.1){on=false;continue}c[on?'lineTo':'moveTo'](Q[k][0],Q[k][1]);on=true}c.stroke()}
  c.fillStyle=rad(c,-9,-11,1,RB*1.25,[[0,'rgba(255,255,255,.5)'],[.35,'rgba(226,234,244,.2)'],[.8,'rgba(20,26,44,.18)'],[1,'rgba(10,14,28,.6)']]);c.fillRect(-RB,-RB,RB*2,RB*2);c.restore();
  // smear of the turning head
  c.lineCap='round';for(const[r,a0,w,al]of[[RB+3,.5,2,.34],[RB+6,3.5,1.4,.22],[RB+2,2.2,1.6,.26]]){c.strokeStyle=`rgba(236,242,250,${al})`;c.lineWidth=w;c.beginPath();c.arc(0,0,r,a0+sp*1.7,a0+sp*1.7+.9);c.stroke()}}),
 // the head of the handpiece, just inside the picture
 S.paper(HD,{color:'#aebace',to:'#3d4a63',tex:.22,lift:26,thick:8,rough:.2,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,-92,0,92,0,[[0,'#56647e'],[.2,'#e9eff6'],[.36,'#ffffff'],[.56,'#b9c5d5'],[.82,'#5c6b85'],[1,'#8795ab']]));M.plies(c,HD,{n:2,step:9,color:'#8e9db4',to:'#d9e2ec',lift:4,rough:.2});c.translate(0,HDY);M.cut(c,G.rrect(-30,-360,60,28,5),{color:'#e9eff6',to:'#5c6b85',lift:4,rough:.1,paint:q=>{q.fillStyle=lin(q,-30,0,30,0,[[0,'#56647e'],[.3,'#ffffff'],[.6,'#aab7c9'],[1,'#4d5c75']]);q.fillRect(-40,-370,80,50)}});for(const y of[-352,-345,-338])M.lines(c,[[[-28,y],[28,y]]],{color:'#2c3850',w:1.6,a:.6});M.lines(c,[[[-92,-420],[92,-420]],[[-92,-432],[92,-432]]],{color:'#2c3850',w:3,a:.5,emboss:.6});M.foil(c,-92,-700,184,340,{a:.4,angle:-70})}}));}
bur.set(-9,{m:0}).to(-1,{m:14},tA.flo+1.6,'lin').to(-1,{y:20},tA.thr+.8,'lin').to(tA.thr,{y:-14},.12,'out').to(tA.thr+.12,{y:62},.16,'in').to(tA.flo-.02,{y:-560},.6,'in').hide(tA.flo+.62).sway({x:1.6,rot:.35,period:.083});
A.add(bur);
S.sfx(.05,'tick',.5);S.sfx(tA.thr+.24,'thud',.9);S.sfx(tA.flo,'drop',.7);
// it breaks through: the tooth jolts, a flake of floor falls
T1.to(tA.thr+.2,{rot:-1.6,y:7},.07,'out').to(tA.thr+.27,{rot:0,y:0},.7,'spring');
[[-16,[[-17,-5],[-4,-9],[15,-6],[19,3],[2,8],[-13,6]],30],[19,[[-11,-10],[6,-12],[13,1],[4,10],[-9,7]],-40],[2,[[-8,-5],[9,-7],[11,4],[-5,7]],70]].forEach(([x,sh,r],i)=>{const q=S.paper([sh],{x,y:56,color:'#ead2a0',to:'#a87a44',lift:7,thick:4,rough:.8,plies:0});q.set(-9,{s:.6}).show(tA.thr+.22+i*.03).to(tA.thr+.22+i*.03,{y:[84,90,80][i],x:x*2.6,rot:r*4},.3,'in').to(tA.thr+.52+i*.03,{x:x*3.4,rot:r*4.4},.5,'out');A.add(q)});
// sparks of dentin thrown up while it cuts
A.add(S.dyn((c,t)=>{const dt=1/26;for(let i=Math.floor((t-.7)/dt);i<=t/dt;i++){const b=i*dt,u=t-b;if(b>tA.flo+.05||u<0)continue;const q=H1(i,1)>.5?1:-1,vx=q*(120+H1(i,2)*230),vy=-(260+H1(i,3)*330),x=q*34+vx*u,y=-32+vy*u+900*u*u;if(y>-24&&u>.1)continue;c.save();c.globalAlpha*=clamp((.7-u)*4);grain(c,x,y,4+H1(i,4)*5,i,u*9,['#fff0cf','#eacb8f','#fff8e6','#d3a765']);c.restore()}}));
A.add(lightPass({z:29,y:10,px:-10,py:-60,r0:210,r1:660,dark:.62,warm:.12}));
// forceps: two steel claws hang at the edges of the frame, then close on the neck of the tooth
const fL=claw(1),fR=claw(-1);fL.set(-9,{x:-432,y:-22,rot:5});fR.set(-9,{x:436,y:-34,rot:-5});
for(const[f,s]of[[fL,1],[fR,-1]])f.to(tA.too-.1,{x:s*-456},.3,'out').to(tA.lost-.16,{x:s*-286,rot:s*-3},.34,'io').to(tA.lost+.18,{x:s*-306,rot:0},.8,'spring').sway({y:4,rot:.5,period:5,phase:s*.2});
A.add(fL,fR);S.sfx(tA.lost+.06,'snip',.9);
A.to(0,{s:1.012},tA.too,'lin').to(tA.too-.1,{s:1.045,y:944},1.1,'io');
}

// ---------- small whole teeth for crowds: 0,0 = neck of the tooth, crown up ----------
const MT={
 mol:'M-27 -2 C-31 -20 -34 -39 -26 -50 C-20 -57 -13 -54 -7 -49 C-3 -53 4 -53 8 -49 C14 -56 23 -56 28 -48 C34 -37 31 -19 27 -2 C31 16 28 42 21 62 C18 69 13 67 11 59 C9 44 6 30 0 22 C-6 30 -9 44 -11 59 C-13 67 -18 69 -21 62 C-28 42 -31 16 -27 -2Z',
 tri:'M-29 -2 C-33 -20 -35 -38 -27 -49 C-20 -56 -13 -52 -8 -48 C-3 -54 5 -54 9 -48 C15 -55 24 -54 29 -46 C34 -36 32 -18 28 -2 C32 14 31 38 26 56 C23 62 18 60 16 52 C14 40 11 31 7 27 C8 44 6 60 2 72 C0 76 -4 76 -5 71 C-9 58 -9 42 -8 27 C-12 32 -15 42 -17 54 C-19 62 -24 63 -27 57 C-32 38 -33 14 -29 -2Z',
 pre:'M-18 -2 C-23 -19 -24 -38 -16 -49 C-10 -56 -5 -51 0 -51 C6 -57 13 -55 18 -47 C24 -36 22 -18 18 -2 C18 22 13 50 5 69 C2 74 -4 74 -7 68 C-14 48 -19 22 -18 -2Z',
 can:'M-18 -2 C-22 -21 -21 -36 -11 -49 C-6 -56 -1 -64 2 -64 C7 -61 11 -53 15 -45 C22 -32 21 -16 18 -2 C18 26 13 58 4 79 C1 84 -4 83 -7 77 C-15 54 -19 26 -18 -2Z',
 inc:'M-15 -2 C-19 -21 -23 -43 -21 -56 C-14 -60 14 -60 21 -56 C23 -43 19 -21 15 -2 C15 24 10 50 3 69 C0 73 -4 72 -6 67 C-13 48 -16 22 -15 -2Z'};
const KINDS=['tri','inc','mol','can','pre','tri','inc','pre','can','mol','tri'];
// spots on the root where the wall was perforated, one per kind
const PERF={mol:[16,30],tri:[-22,28],pre:[5,30],can:[-4,34],inc:[4,28]};
const toothInk=(c,kind,x,y,s,rot,{dim=0,red=false,socket=true,lift=5,rich=false,cream=false}={})=>{const o=G.tf(G.svg(MT[kind]),{x,y,s,rot}),cr=G.tf([clipHalf(G.svg(MT[kind])[0],0,1,-1)],{x,y,s,rot}),q=(a,b)=>mix(red?mix(a,'#c72f3f',red===true?.72:red):a,'#2b4285',dim*(b||1));
 if(socket)M.hole(c,G.offset(o,3.4*s),{color:'#4a2018',to:'#1f0c12',depth:5*s,rough:.4,lip:'rgba(255,232,190,.7)'});
 M.cut(c,o,{color:q(cream?'#f3e0b6':'#e8c88e'),to:q(cream?'#cfa46a':'#a9743f'),lift:lift*s,rough:.4});M.cut(c,cr,{color:q('#fffaf0'),to:q('#d9c5a2'),lift:2.6*s,rough:.4,rim:1.2});
 if(rich){M.plies(c,G.tf([clipHalf(G.svg(MT[kind])[0],0,-1,-1)],{x,y,s,rot}),{n:2,step:3*s,first:1,color:q('#edd09a'),to:q('#f8e6bf'),lift:1.6,rough:.3});M.plies(c,G.tf([clipHalf(G.svg(MT[kind])[0],0,1,-1)],{x,y,s,rot}),{n:2,step:3.4*s,first:1,color:q('#fffdf6'),to:q('#ffffff'),lift:1.6,rough:.3})}
 const L=(p,w,a)=>M.lines(c,G.tf(p,{x,y,s,rot}),{color:q('#7d5a34'),w:w*s,a,taper:.6,emboss:.7});
 if(kind==='mol'||kind==='tri')L([[[-7,-48],[-4,-36],[-9,-24]],[[9,-48],[7,-36],[11,-25]]],2.4,.6);else if(kind==='pre')L([[[0,-50],[1,-38],[-2,-28]]],2.4,.6);else L([[[-7,-46],[-8,-30],[-6,-16]],[[7,-46],[8,-30],[6,-16]]],1.8,.4);
 L([[[-10,8],[-12,26],[-10,46]]],1.6,.35)};
// a tooth marked for extraction: a red pencil line round it and a cross over the crown, the root left clean
const crossInk=(c,kind)=>{const w={mol:17,tri:17,pre:11,can:10,inc:12}[kind],h=17,y=-26;for(const s of[-1,1]){const p=[[-s*w,y-h],[-s*w*.2,y-h*.3],[s*w*.3,y+h*.34],[s*w,y+h]];M.cut(c,G.strip(p,u=>7.4-2.4*u),{color:'#e0303e',to:'#a5172b',lift:1.8,rough:.5,rim:.8})}},
 marked=(kind,o={})=>{const sh=G.svg(MT[kind]),ring=G.offset(sh,4.6);return S.paper(ring,{color:'#d8303c',to:'#8e1426',lift:8,thick:3,rough:.3,plies:0,px:0,py:0,res:2.3,...o,paint:c=>{flood(c,lin(c,-30,-50,30,60,[[0,'#f0505a'],[1,'#a5172b']]));toothInk(c,kind,0,0,1,0,{socket:false,rich:true,lift:2.5});crossInk(c,kind)}})};

// ===================== B (b2): the 55 perforated teeth of the series, 11 by 5 on a navy tray. Twelve are lifted out =====================
const tB={in:B.b2.t0-.12,perf:at('b2','perforations'),one:at('b2','one'),five:at('b2','five'),pul:at('b2','pulled'),hop:at('b2','hopeless')},outB=B.b3.t0+.42;
const Bg=S.group({x:540,y:960}).show(tB.in-.02).hide(outB);
{
const PULL=[[2,8],[5,10],[1,4,7],[3,9],[0,5,8]]; // 2+2+3+2+3 = 12 of 55
const TOP=-336,PIT=112,HT=104,EXT={mol:[-57,69],tri:[-56,76],pre:[-57,74],can:[-64,84],inc:[-60,73]},BY0=232,BH=126;
const spot=(i,j)=>{const kind=KINDS[(j*3+i*4)%11],[a,b]=EXT[kind],s=HT/(b-a);return{x:(j-5)*90,y:TOP+i*PIT-a*s,s,rot:0,kind}};
// the perforation: a notch 16 px wide cut into the outline of the root, at varied heights, most near the middle of the root
const notch=(kind,i,j)=>{const P=dense(G.svg(MT[kind])[0],2),sd=H1(i*11+j,3)>.5?1:-1,ty=lerp(16,46,(H1(i*11+j,4)+H1(i*11+j,5))/2);let b=null;for(const p of P){if(p[0]*sd<=2)continue;const e=Math.abs(p[1]-ty)*3-Math.abs(p[0]);if(!b||e<b[2])b=[p[0],p[1],e]}const cx=b[0]-sd*2.6,cy=b[1],R=9.4;return[...Array(18)].map((_,k)=>{const a=k/18*TAU,q=[cx+Math.cos(a)*R,cy+Math.sin(a)*R*1.08];return inside([P],q[0],q[1])?q:near(P,q)})};
const notchInk=(c,sh)=>M.hole(c,[sh],{color:'#b01c30',to:'#4c0714',depth:3.2,rough:.2,lip:'rgba(255,236,206,.9)'});
const tf1=(sh,t)=>G.tf([sh],{x:t.x,y:t.y,s:t.s})[0];
// the tray: navy felt, a thin gold line under every row, a dark bed under every tooth
const TR=G.rrect(-560,TOP-22,1120,5*PIT+34,18);
const tray=S.paper(TR,{z:-40,color:'#1c2d5a',to:'#0e1836',lift:22,thick:8,rough:.5,plies:0,px:0,py:0,res:1,paint:c=>{flood(c,lin(c,-400,TOP,300,TOP+5*PIT,[[0,'#2f4a86'],[.45,'#1d3162'],[1,'#101b3c']]));
 const r=rng(4);for(let i=0;i<2600;i++){c.fillStyle=r()<.5?'rgba(150,180,240,.07)':'rgba(4,8,24,.12)';c.fillRect(-560+r()*1120,TOP-22+r()*(5*PIT+34),2.2,1.2)}
 M.hole(c,G.rrect(-524,TOP-10,1048,5*PIT+10,12),{color:'#223a70',to:'#111d42',depth:9,rough:.3,lip:'rgba(170,196,255,.45)'});
 for(let i=0;i<5;i++){const y=TOP+i*PIT+HT+2;brassH(c,G.rect(-512,y,1024,4.5),y,4.5,{lift:2});M.lines(c,[[[-512,y+8],[512,y+8]]],{color:'#050a1c',w:3,a:.5})}
 for(let i=0;i<5;i++)for(let j=0;j<11;j++){const t=spot(i,j),o=G.tf(G.svg(MT[t.kind]),{x:t.x,y:t.y,s:t.s});if(PULL[i].includes(j)){M.hole(c,G.offset(o,3),{color:'#070c1e',to:'#02040c',depth:9,rough:.3,lip:'rgba(196,214,255,.7)'});M.hole(c,G.offset(o,-5),{color:'#04070f',to:'#010206',depth:6,rough:.3,lip:'rgba(120,150,220,.25)'})}else M.hole(c,G.offset(o,3),{color:'#0a1128',to:'#050916',depth:5,rough:.3,lip:'rgba(170,196,255,.4)'})}
 brassH(c,G.rect(-560,TOP-22,1120,7),TOP-22,7,{lift:2});brassH(c,G.rect(-560,TOP+5*PIT+5,1120,7),TOP+5*PIT+5,7,{lift:2})}});
Bg.add(tray);
const seat=[],fly=S.group({z:52}),rows=[...Array(5)].map((_,i)=>{const g=S.group({z:-20+i}),keep=[...Array(11)].map((_,j)=>j).filter(j=>!PULL[i].includes(j)).map(j=>({...spot(i,j),j}));
 g.add(S.paper(keep.flatMap(t=>G.tf(G.svg(MT[t.kind]),{x:t.x,y:t.y,s:t.s})),{color:'#efd9aa',lift:9,thick:3,rough:.4,plies:0,px:0,py:0,res:1.6,paint:c=>{for(const t of keep)toothInk(c,t.kind,t.x,t.y,t.s,0,{socket:false,rich:true,cream:true,lift:0})}}));
 const d1=S.paper(keep.map(t=>tf1(notch(t.kind,i,t.j),t)),{color:'#a5172b',lift:0,thick:0,shadow:0,rim:0,rough:.2,plies:0,grainy:false,res:1.6,dir:'right',paint:c=>{for(const t of keep)notchInk(c,tf1(notch(t.kind,i,t.j),t))}});d1.set(-9,{wipe:0}).to(tB.perf-.1+i*.05,{wipe:1},.55,'sine');g.add(d1);
 for(const j of PULL[i]){const t=spot(i,j),nt=notch(t.kind,i,j),sg=S.group({x:t.x,y:t.y,s:t.s}),a=S.paper(G.svg(MT[t.kind]),{color:'#efd9aa',lift:9,thick:3,rough:.4,plies:0,px:0,py:0,res:2,paint:c=>toothInk(c,t.kind,0,0,1,0,{socket:false,rich:true,cream:true,lift:0})}),b=marked(t.kind,{a:0}),dot=S.paper([nt],{color:'#a5172b',lift:0,thick:0,shadow:0,rim:0,rough:.2,plies:0,grainy:false,res:2,paint:c=>notchInk(c,nt)});dot.set(-9,{a:0}).to(tB.perf-.05+i*.05+j*.045,{a:1},.2,'out');sg.add(a,b,dot);g.add(sg);seat.push({sg,b,t,i,j,nt})}
 return g});
Bg.add(...rows);
// the count, on a navy band under the tray; the twelve end up in a heap on its left
const band=S.group({z:44});band.add(S.paper(G.rrect(-580,BY0,1160,BH+60,10),{color:'#16254c',to:'#0a1230',lift:26,thick:8,rough:.4,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,0,BY0,0,BY0+BH,[[0,'#2a437c'],[.5,'#172750'],[1,'#0c1530']]));brassH(c,G.rect(-580,BY0,1160,8),BY0,8,{lift:3});brassH(c,G.rect(-580,BY0+14,1160,3),BY0+14,3,{lift:1});flood(c,lin(c,-560,0,-150,0,[[0,'rgba(3,6,18,.5)'],[1,'rgba(3,6,18,0)']]))}}));
const SZ=108,wN=textW('12 of 55',SZ,800),nX=-196;
band.add(S.text('12 of 55',{x:nX+wN/2,y:BY0+BH/2+8,size:SZ,weight:800,color:'#ffe08a',to:'#c98a2c',thick:6,lift:10,res:1.4}),S.text('judged hopeless,\nextracted',{x:nX+wN+34,y:BY0+BH/2+8,size:40,weight:700,align:'left',color:'enamel',lift:4,thick:1.5,ls:-.012,lh:1.08}));
Bg.add(S.glow({x:0,y:-120,r:520,color:'#8fb0ff',a:.22,z:-60}),lightPass({z:40,y:-40,py:-110,r0:330,r1:760,dark:.38,warm:.08}).from(tB.in+.1,{a:0},.5,'sine'),band,fly);
// moves
tray.set(-9,{y:900}).to(tB.in,{y:0},.5,'soft');rows.forEach((g,i)=>g.set(-9,{y:900}).to(tB.in,{y:0},.5,'soft'));
band.set(-9,{y:900}).to(tB.in,{y:0},.5,'soft');band.kids[1].from(tB.five-.3,{y:'+=150',s:.8,a:0},.4,'back');band.kids[2].from(tB.five+.1,{x:'+=60',a:0},.36,'out');S.sfx(tB.in,'slide',.8);S.sfx(tB.in+.4,'thud',.5);S.sfx(tB.five-.02,'thud',.8);S.sfx(tB.perf,'tick',.4);
const HEAP=[[-486,322,96],[-432,330,-78],[-376,324,104],[-322,332,-96],[-268,326,84],[-458,292,-62],[-402,290,70],[-346,294,-108],[-292,292,58],[-428,262,-84],[-372,258,98],[-318,264,-70]];
seat.forEach(({sg,b,t,i,j,nt},n)=>{const u=tB.one+n*.035,p=tB.pul-.14+((n*5)%12)*.028,r=H1(n,1)>.5?1:-1,[hx,hy,hr]=HEAP[(n*5)%12];b.to(u,{a:1},.16,'out');sg.to(u,{y:t.y-12,s:t.s*1.12},.3,'back');sg.to(p,{y:t.y-60,rot:r*10},.14,'out').hide(p+.14);
 const f=S.group({z:(n*5)%12}),m=marked(t.kind,{lift:14,thick:3,res:2}),d=S.paper([nt],{color:'#a5172b',lift:0,thick:0,shadow:0,rim:0,rough:.2,plies:0,grainy:false,res:2,paint:c=>notchInk(c,nt)});f.add(m,d);
 f.show(p+.14).set(-9,{x:t.x,y:t.y-60,s:t.s*1.12,rot:r*10}).to(p+.14,{x:hx+46,rot:hr},.5,'io').to(p+.14,{y:Math.min(t.y-110,hy-200)-H1(n,3)*40},.2,'out').to(p+.34,{y:hy-6,s:.8},.3,'in').to(p+.64,{y:hy-13,rot:hr+r*5},.09,'out').to(p+.73,{y:hy-6,rot:hr},.2,'bounce');fly.add(f)});
fly.kids.sort((a,b)=>a.o.z-b.o.z);
S.sfx(tB.pul,'snip',.8);S.sfx(tB.pul+.7,'thud',.8);
Bg.set(-9,{s:1.03}).to(tB.in,{s:1.0},2.2,'out');
}

// ---------- a set seen through a growing opening: shape(t) gives the outline on screen, 0 = nothing yet, null = wide open ----------
const through=(grp,shape,{w=20,cols=['#2a1505','#dc9f38','#fff0bd']}={})=>{S.nodes=S.nodes.filter(n=>n!==grp);return S.dyn((c,t)=>{const p=shape(t);if(p===0||t<grp.t0||t>=grp.t1)return;c.save();c.setTransform(1,0,0,1,0,0);if(p){trace(c,[p]);c.clip()}c.globalAlpha=1;S._node(c,grp,t,[1,0,0,1,0,0],1,0);c.restore();
 if(p){c.save();c.setTransform(1,0,0,1,0,0);c.lineJoin='round';for(const[q,v,a]of[[w*3.4,'#05070f',.22],[w*2.2,'#05070f',.34],[w*1.35,cols[0],1],[w,cols[1],1],[w*.3,cols[2],1]]){c.globalAlpha=a;c.lineWidth=q;c.strokeStyle=v;trace(c,[p]);c.stroke()}c.restore()}},{})};
const archPts=(x,y,w,h)=>{const r=w/2,p=[];for(let i=0;i<=28;i++){const a=Math.PI+i/28*Math.PI;p.push([x+Math.cos(a)*r,y+r+Math.sin(a)*r])}return[...p,[x+r,y+h],[x-r,y+h]]}; // x = middle, y = top

// ===================== C (b3): a cabinet of ten repaired teeth, and what lies below it =====================
const tC={in:B.b3.t0-.2,pct:at('b3','90%'),but:at('b3','But'),only:at('b3','only'),cnt:at('b3','counts'),cho:at('b3','chosen'),out:B.b4.t0+.62};tC.open=Math.max(tC.in+1.25,tC.pct-.95);
const C=S.group({x:540,y:960,px:0,py:0}).show(tC.in-.02).hide(tC.out),cab=S.group(),NX=[-432,-216,0,216,432],NW=166,NH=236,NY=[-306,98],MISS=8; // the tenth that did not do well: lower row, fourth
{
const cells=[...Array(10)].map((_,i)=>({x:NX[i%5],y:NY[Math.floor(i/5)],i})),arches=d=>cells.map(q=>archPts(q.x,q.y-d,NW+2*d,NH+d*(d>0?1:2)));
const wood=(c,x,y,w,h,sd)=>{const f=noise1(sd),l=[],m=[];for(let i=0;i<h/9;i++){const p=[];for(let k=0;k<=24;k++){const X=x+w*k/24;p.push([X,y+i*9+f(X/210+i*.13)*16+f(X/60+i)*2.4])}(i%3?l:m).push(p)}M.lines(c,l,{color:'#05091a',w:1.3,a:.3});M.lines(c,m,{color:'#7d9bd4',w:1.2,a:.16})};
// back of the niches
cab.add(S.paper(G.rect(-690,-420,1380,930),{z:-46,color:'#0d1630',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{flood(c,'#0b1228');for(const q of cells){const a=archPts(q.x,q.y-6,NW+30,NH+20);c.save();trace(c,[a]);c.clip();flood(c,lin(c,0,q.y,0,q.y+NH,[[0,'#2a4378'],[.6,'#17264c'],[1,'#0a1128']]));for(let k=0;k<13;k++){const an=Math.PI+k/12*Math.PI;M.lines(c,[[[q.x,q.y+NW/2+10],[q.x+Math.cos(an)*120,q.y+NW/2+Math.sin(an)*120]]],{color:'#0a1330',w:3,a:.5,emboss:.25})}c.restore()}}}));
// a warm light in nine of them
const lit=cells.map(q=>{const n=S.paper([archPts(q.x,q.y-6,NW+30,NH+20)],{z:-44,color:'#ffdf98',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,res:.6,a:0,paint:c=>{flood(c,rad(c,q.x,q.y+72,6,230,[[0,'#fff3cd'],[.3,'#f9cf73'],[.68,'#c07c2b'],[1,'#6a3b12']]));for(let k=0;k<19;k++){const an=Math.PI+k/18*Math.PI;M.lines(c,[[[q.x+Math.cos(an)*40,q.y+70+Math.sin(an)*40],[q.x+Math.cos(an)*170,q.y+70+Math.sin(an)*170]]],{color:'#fff6d6',w:5,a:.24})}}});cab.add(n);return n});
// the teeth, each with a pale plug where its wall was open
const TT=[['tri',-22,26],['can',-3,38],['mol',0,24],['pre',7,30],['tri',21,30],['inc',4,40],['mol',17,34],['pre',-5,20],['can',5,30],['mol',0,24]],SC=1.62;
const teeth=cells.map(q=>{const[k,a,b]=TT[q.i],miss=q.i===MISS,g=S.group({x:q.x,y:q.y+118,z:-30});
 g.add(S.paper(G.rrect(-52,103,104,20,8),{color:BR[2],to:BR[0],tex:.2,lift:8,thick:3,rough:.3,plies:0,paint:c=>{brassH(c,G.rrect(-52,103,104,11,5),103,11);brassH(c,G.rrect(-44,114,88,9,4),114,9)}}));
 const t=S.paper(G.tf(G.svg(MT[k]),{s:SC}),{color:'dentin',tex:.22,lift:12,thick:5,rough:.5,plies:0,px:0,py:100,paint:c=>{c.save();c.scale(SC,SC);toothInk(c,k,0,0,1,0,{socket:false,rich:true,lift:0,cream:true});{const CN={mol:[[[-11,-7],[-18,20],[-18,50]],[[11,-7],[18,20],[16,48]]],tri:[[[-13,-7],[-20,20],[-22,48]],[[0,-7],[1,20],[0,42]],[[13,-7],[20,20],[21,48]]]}[k]||[[[0,-9],[1,20],[2,52]]];c.save();trace(c,G.offset(G.svg(MT[k]),-4.5));c.clip();M.lines(c,CN.map(p=>G.smooth(p,false)[0]),{color:'#b3541f',w:6.4,a:1});M.lines(c,CN.map(p=>G.smooth(p,false)[0]),{color:'#f6a366',w:4.4,a:1});M.cut(c,G.rrect(-(CN.length>1?15:6),-15,CN.length>1?30:12,10,3),{color:'#fffaf0',to:'#d9c8a8',lift:1,rough:.2});c.restore()}M.hole(c,G.blob(a,b,8.4,9.4,{seed:q.i+2,amp:.2}),{color:'#6b2a20',to:'#2a0d10',depth:3,rough:.2});M.cut(c,G.blob(a,b,7.4,8.4,{seed:q.i+2,amp:.2}),{color:'#ffffff',to:'#b9c3cf',lift:1.6,rough:.2,paint:c=>{const r=rng(q.i+5);for(let i=0;i<16;i++){c.fillStyle=r()>.5?'rgba(120,130,146,.5)':'rgba(255,255,255,.9)';c.fillRect(a-8+r()*16,b-9+r()*18,1.1,1.1)}}});c.restore()}});
 t.set(-9,{shade:.2});g.add(t);if(miss)g.add(S.paper(G.svg('M2 40 C10 44 14 50 13 60 C16 74 11 80 13 96 C14 108 10 116 6 106 C3 92 7 82 2 70 C-4 60 -4 48 2 40Z'),{color:'#d8303c',to:'#7f1226',lift:4,thick:2,rough:.4,plies:0,dir:'down'}).set(-9,{wipe:0}).to(tC.pct+1.0,{wipe:1},1.1,'sine'),S.paper(G.blob(12,108,34,9,{seed:4,amp:.16}),{color:'#a51d30',to:'#5e0d1e',lift:2,thick:2,rough:.4,plies:0}).set(-9,{s:0}).to(tC.pct+1.8,{s:1},.6,'out'));
 cab.add(g);return{g,t}});
// the front: walnut-blue wood, brass round every arch, a frieze with the figure
const front=S.paper([[[-690,-420],[690,-420],[690,424],[-690,424]],...arches(0)],{z:4,color:'#1b2c55',to:'#0f1a38',lift:30,thick:9,rough:.6,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,-500,-400,400,430,[[0,'#3a5a99'],[.35,'#223a6c'],[1,'#111c3c']]));wood(c,-690,-420,1380,850,5);
 for(const a of arches(17))M.cut(c,[a],{color:'#2b477f',to:'#17274f',lift:7,rough:.5});for(const a of arches(9)){M.cut(c,[a],{color:BR[2],to:BR[0],lift:6,rough:.3,tex:.16,paint:q=>{const b=G.bbox([a]);M.foil(q,b.x,b.y,b.w,b.h,{a:.8,angle:-40})}})}
 for(const x of[-540,-324,-108,108,324,540])for(const y of[-300,104]){M.cut(c,G.rrect(x-9,y+76,18,166,4),{color:'#4668ab',to:'#1c2f5e',lift:5,rough:.4});brassH(c,G.rrect(x-15,y+66,30,14,4),y+66,14);brassH(c,G.rrect(x-15,y+236,30,12,4),y+236,12)}
 brassH(c,G.rect(-700,-352,1400,14),-352,14);brassH(c,G.rect(-700,-48,1400,10),-48,10);brassH(c,G.rect(-700,70,1400,10),70,10);brassH(c,G.rect(-700,352,1400,16),352,16);for(let x=-684;x<690;x+=36)M.cut(c,G.rrect(x,-338,24,14,3),{color:BR[3],to:BR[1],lift:3,rough:.2,tex:.16});
 M.hole(c,G.rrect(-516,-30,1032,92,16),{color:'#0e1838',to:'#1b2d5a',depth:9,rough:.4,lip:'rgba(190,210,255,.5)'})}});
// carved apron and turned feet
const bay=x=>{const u=((x+432)/288%1+1)%1;return 492-38*Math.pow(Math.sin(Math.PI*u),.7)+9*Math.cos(6*Math.PI*u)},apE=(()=>{const p=[];for(let x=-690;x<=690;x+=9)p.push([x,bay(x)]);return p})(),FX=[-432,-144,144,432],footP=G.smooth([[478,20],[492,31],[502,17],[512,15],[530,27],[552,33],[576,22],[590,13],[600,25],[612,27]].map(([y,w])=>[w,y]),false)[0],footS=x=>[...footP.map(([w,y])=>[x+w,y]),...footP.slice().reverse().map(([w,y])=>[x-w,y])];
const feet=S.paper(FX.map(footS),{z:-2,color:BR[1],tex:.18,lift:18,thick:5,rough:.2,plies:0,px:0,py:0,paint:c=>{for(const x of FX){brassV(c,[footS(x)],x,60,{lift:0});for(const[y,h,w]of[[488,9,64],[506,6,38],[592,6,34],[602,12,56]])brassV(c,G.rrect(x-w/2,y-h/2,w,h,h*.45),x,w,{lift:3})}}});
const apron=S.paper([[[-690,400],[690,400],...apE.slice().reverse()]],{z:0,color:'#2a4680',to:'#14234a',lift:26,thick:8,rough:.5,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,0,400,0,500,[[0,'#16264e'],[.4,'#33528f'],[1,'#1b2f5e']]));wood(c,-690,400,1380,110,31);M.cut(c,G.strip(apE.map(([x,y])=>[x,y-7]),()=>10),{color:BR[2],to:BR[0],lift:4,rough:.2,tex:.16});M.cut(c,G.strip(apE.map(([x,y])=>[x,y-20]),()=>3),{color:'#6f92d6',to:'#4263a4',lift:2,rough:.2});for(const x of[-288,0,288]){const fan=[...Array(7)].map((_,i)=>{const a=Math.PI+.35+i*(Math.PI-.7)/6;return G.strip([[x+Math.cos(a)*9,446+Math.sin(a)*4],[x+Math.cos(a)*30,444+Math.sin(a)*13],[x+Math.cos(a)*46,445+Math.sin(a)*19]],u=>3+9*Math.sin(Math.PI*(.15+u*.8)))}).flat();M.cut(c,fan,{color:BR[3],to:BR[1],lift:3,rough:.2,tex:.16})}}});
cab.add(feet,apron,front);
const big=S.text('90%',{x:-312,y:13,z:26,size:164,weight:800,color:'#ffe08a',to:'#b9741d',thick:8,lift:14,res:1.4});big.from(tC.pct-.3,{y:-640,s:1.12,rot:-9},.42,'in').to(tC.pct+.12,{y:19},.06,'out').to(tC.pct+.18,{y:13},.3,'back');
const lab=S.text('favorable at 12+ months,\nany site',{x:150,y:16,z:14,size:46,weight:700,align:'center',color:'enamel',lift:4,thick:1.5,ls:-.012,lh:.94});lab.from(tC.pct+.45,{x:210,a:0},.4,'out');cab.add(big,lab);
S.sfx(tC.pct+.1,'thud',.9);
let n=0;cells.forEach((q,i)=>{if(i===MISS)return;const u=tC.pct+.1+n++*.1;lit[i].to(u,{a:1},.22,'out');teeth[i].t.to(u,{shade:0},.2,'out').to(u,{s:1.12},.14,'out').to(u+.14,{s:1},.45,'spring');teeth[i].t.to(tC.cho+n*.045,{y:-20},.15,'out').to(tC.cho+.15+n*.045,{y:0},.4,'bounce');S.sfx(u,'tick',.26)});
teeth[MISS].t.to(tC.pct+1.0,{rot:-7},.7,'spring');
// the band says what was pooled, until the result lands on it
const pool=S.text('7 studies pooled',{x:0,y:17,z:14,size:66,weight:700,color:'enamel',lift:5,thick:1.5,ls:-.012});pool.to(tC.pct-.26,{a:0},.16,'lin').hide(tC.pct-.08);cab.add(pool);
C.set(-9,{y:2060}).to(tC.in,{y:948},.5,'soft').to(tC.in+.5,{y:960},.2,'io');S.sfx(tC.in,'slide',.9);S.sfx(tC.in+.4,'thud',.8);
// under the cabinet: the pulled teeth nobody counted
const low=S.group({y:0}),low2=S.group({y:0});
low.add(S.paper(G.rect(-700,424,1400,640),{z:-20,color:'#101a36',to:'#070c1c',lift:0,shadow:0,thick:0,rough:0,rim:0,plies:0,paint:c=>{flood(c,lin(c,0,424,0,960,[[0,'#04060f'],[.16,'#0f1a36'],[.62,'#1a2a52'],[1,'#0a1126']]));for(let i=0;i<9;i++){const y=600+i*i*5.2;M.lines(c,[[[-700,y],[0,y+3],[700,y-2]]],{color:'#04070f',w:3,a:.6,emboss:.3})}for(let i=-9;i<10;i++)M.lines(c,[[[i*60,600],[i*190,1064]]],{color:'#04070f',w:2.4,a:.45,emboss:.25})}}));
low.add(S.glow({x:-60,y:690,r:520,color:'#f0a35c',a:.5,z:-16}));
const HP=[[-500,770,2.1,74],[-392,846,2.3,-62],[430,770,2.2,-78],[330,700,1.8,58],[-250,712,1.9,-80],[-70,690,1.8,82],[150,716,2,-64],[-330,800,2.2,38],[70,790,2.3,98],[-120,812,2.4,-52],[250,830,2.4,72],[500,850,2.5,-30],[-520,900,2.6,-84]],HK=['tri','can','mol','inc','tri','pre','mol','can','tri','mol','pre','tri','mol'];
const heap=HP.map(([x,y,s,rot],i)=>{const n=S.paper(G.svg(MT[HK[i]]),{x,y:y-(i<6?30:44),s,rot,z:i<6?0:26,color:'dentin',lift:24,thick:4,rough:.5,plies:0,px:0,py:8,res:2.5,paint:c=>{toothInk(c,HK[i],0,0,1,0,{socket:false,rich:true,lift:3});crossInk(c,HK[i]);const[a,b]=PERF[HK[i]];M.cut(c,G.blob(a,b,10,11,{seed:i+4,amp:.3}),{color:'#d0303f',to:'#8c1528',lift:1,rough:.3});M.hole(c,G.blob(a,b,6.4,7,{seed:i+3,amp:.24}),{color:'#3a0812',to:'#12030a',depth:3,rough:.2});c.save();c.globalCompositeOperation='source-atop';flood(c,`rgba(20,16,50,${i<6?.36:.06})`);c.restore()}});(i<6?low:low2).add(n);return n});
const nc=S.tag('Not counted',{x:0,y:590,z:60,size:62,color:'cream',lift:20,thick:4});low2.add(nc);nc.from(tC.cnt-.04,{y:478,rot:-9,a:0},.42,'bounce').sway({rot:1.4,period:3.4});S.sfx(tC.cnt+.12,'tap',.8);
C.add(low,cab,low2,lightPass({z:64,r0:300,r1:760,dark:.5,warm:.1,py:-40}).from(tC.in,{a:0},.34,'sine'));
for(const g of[cab,low,low2])g.to(tC.but-.12,{y:12},.16,'sine').to(tC.but+.05,{y:-452},.72,'io').to(tC.out-1.02,{y:-300},.62,'in');
S.sfx(tC.but+.05,'whoosh',.6);
heap.forEach((h,i)=>h.to(tC.only+.4+i*.02,{rot:`+=${H1(i,4)>.5?5:-5}`},.5,'spring'));
}

// ===================== D (b4, b5): inside the vault between the roots. fourteen steps in the arch = fourteen years =====================
const tD={in:B.b4.t0-.32,coh:at('b4','cohort'),heal:at('b4','healed'),rare:at('b4','rarely'),team:at('b5','team'),kept:at('b5','kept'),wat:at('b5','watching'),by:at('b5','By'),yrs:at('b5','years'),dis:at('b5','disease'),pct:at('b5','62%'),out:B.b6.t0+.6};
const Dg=S.group({x:540,y:960}).show(tD.in-.02).hide(tD.out);
{
const R=256,AY=106,FL=338,AP=-150,HGT=FL-AP,LW=14; // arch radius, springing line, floor and apex of the opening
const archD=(d,x=0)=>{const r=R+d,p=[[-r-6-x,560]];p.push([-r-2-x,330]);for(let i=0;i<=40;i++){const a=Math.PI+i/40*Math.PI;p.push([Math.cos(a)*r,AY+Math.sin(a)*r])}p.push([r+2+x,330],[r+6+x,560]);return p};
const HLr=[[-78,-302],[-66,-291],[-71,-274],[-58,-262],[-64,-243],[-79,-229],[-69,-212],[-73,-196],[-57,-184],[-62,-166],[-72,-157],[-64,-146]],HRr=[[80,-302],[69,-286],[73,-271],[61,-251],[76,-236],[70,-221],[59,-209],[66,-190],[78,-178],[67,-163],[70,-155],[64,-146]];
const A0=archD(0),mid=A0.length>>1,halfL=[[-760,-306],...HLr,...A0.slice(0,mid).reverse().filter(q=>q[0]<-62),[-760,560]],halfR=[[760,-306],...HRr,...A0.slice(mid).filter(q=>q[0]>64),[760,560]];
// far wall and the light that shines through healed bone
Dg.add(S.paper(G.rect(-760,-470,1520,1040),{z:-110,color:'#2a1018',to:'#0c050d',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{flood(c,rad(c,-40,40,20,420,[[0,'#7b2430'],[.5,'#3d1320'],[1,'#12060f']]));{const Z=foam({x0:-330,y0:-190,x1:330,y1:430,seed:61,strut:9,tries:3000,size:()=>46}),z=Z.map(q=>q.o);flood(c,rad(c,-40,20,20,440,[[0,'#c23a47'],[.55,'#86202f'],[1,'#3a0d1a']]));M.hole(c,z,{color:'#5a1522',to:'#23080f',depth:10,rough:.5,lip:'rgba(255,170,160,.6)'});M.hole(c,Z.map(q=>shrink(q.o,q.p,.6,3,4)),{color:'#35101a',to:'#12050a',depth:7,rough:.6,lip:'rgba(230,120,120,.32)'})}flood(c,rad(c,-40,20,80,430,[[0,'rgba(60,8,20,0)'],[.6,'rgba(36,8,20,.42)'],[1,'rgba(10,3,10,.86)']]))}}));
const sun=S.paper(G.rect(-420,-300,840,760),{z:-100,color:'#ffe3a0',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,res:.7,a:0,paint:c=>{flood(c,rad(c,0,30,10,430,[[0,'#fffbe6'],[.26,'#ffe08d'],[.6,'#e79a35'],[1,'#8a4614']]));for(let i=0;i<36;i++){const a=i/36*TAU;M.lines(c,[[[Math.cos(a)*30,30+Math.sin(a)*30],[Math.cos(a)*460,30+Math.sin(a)*460]]],{color:'#fff8dc',w:i%2?9:4,a:.28})}}});Dg.add(sun);
// new bone, in plates that lock together from the walls inward
const seeds=[];{const r=rng(24);for(let j=0;j<5;j++)for(let i=0;i<4;i++)seeds.push([-240+i*160+(j&1?46:-24)+(r()-.5)*62,-116+j*122+(r()-.5)*56])}
const cellOf=(k,o,g=-1.2)=>{const[x,y]=seeds[k];o=o||[[x-260,y-260],[x+260,y-260],[x+260,y+260],[x-260,y+260]];seeds.forEach(([a,b],i)=>{if(i===k||o.length<3)return;const dx=a-x,dy=b-y,d=Math.hypot(dx,dy),nx=dx/d,ny=dy/d;o=clipHalf(o,nx,ny,x*nx+y*ny+d/2-g)});return o};
const pore=foam({x0:-380,y0:-250,x1:380,y1:560,seed:15,strut:15,tries:4200,size:(x,y)=>54+14*H1(Math.round(x),2)}),plates=seeds.map((q,k)=>{const o=dense(cellOf(k),14),h=pore.map(v=>cellOf(k,v.o,8)).filter(v=>v.length>4&&G.bbox([v]).w>16&&G.bbox([v]).h>16).map(v=>chaikin(dense(v,9),2));
 const n=S.paper([o,...h],{z:-62,color:'#e9c88e',to:'#a87440',lift:16,thick:8,rough:.7,plies:0,px:q[0],py:q[1],paint:c=>{flood(c,lin(c,-200,-200,200,420,[[0,'#f6dfb0'],[.5,'#dcb478'],[1,'#a26d3a']]));for(const v of h)M.lines(c,[[...G.offset([v],7)[0],G.offset([v],7)[0][0]]],{color:'#8b5a2b',w:2.2,a:.45,emboss:.7});const g=rng(k+4);for(let i=0;i<70;i++){const x=q[0]+(g()-.5)*260,y=q[1]+(g()-.5)*260;c.fillStyle='rgba(110,66,28,.4)';c.beginPath();c.ellipse(x,y,2.6,1.3,g()*3,0,7);c.fill()}}});
 return{n,d:Math.min(R-Math.abs(q[0]),q[1]>AY?600:R-Math.hypot(q[0],q[1]-AY)),y:q[1],k}}).sort((a,b)=>(a.d-a.y*.12)-(b.d-b.y*.12));
const kn0=tD.coh-.25,kn1=tD.heal+.3;plates.forEach(({n,k},i)=>{const[x,y]=seeds[k],u=kn0+(kn1-kn0)*i/(plates.length-1);n.from(u,{x:(x>0?1:-1)*70,y:46,s:.5,rot:(i%2?1:-1)*24,a:0},.5,'back');if(i%4===0)S.sfx(u+.2,'tick',.3)});
Dg.add(plates.map(q=>q.n));
sun.to(tD.heal-.1,{a:1},.8,'io');
// the ligament: one smooth band inside the whole arch, a pale line of cortical bone on its bone side. Wide and red while diseased, thin and even once healed
const ligS=(a,b)=>[[...archD(-a),...archD(-b).reverse()]];
const ligSick=S.paper(ligS(-1,30),{color:'#c22a3a',to:'#7d1226',lift:0,thick:0,shadow:0,rim:0,rough:.5,plies:0,grainy:false,px:0,py:0,paint:c=>{flood(c,lin(c,-260,-150,260,400,[[0,'#d8404a'],[.5,'#b02434'],[1,'#7d1226']]));M.lines(c,[archD(-30)],{color:'#4a0a18',w:4,a:.5});M.lines(c,[archD(-4)],{color:'#ff9a90',w:3,a:.4})}}),
 ligWell=S.paper(ligS(-1,LW+6),{color:'#e79298',lift:0,thick:0,shadow:0,rim:0,rough:.3,plies:0,grainy:false,px:0,py:0,paint:c=>{flood(c,lin(c,-260,-150,260,400,[[0,'#f2a6a6'],[.5,'#e48a92'],[1,'#c96a78']]));M.cut(c,ligS(LW,LW+6),{color:'#fff3d6',to:'#ecd2a0',lift:2.5,rough:.3});M.lines(c,[archD(-3)],{color:'#ffd9d2',w:2.4,a:.6});M.lines(c,[archD(-LW+2)],{color:'#b65a6a',w:2,a:.45})}});
ligWell.set(-9,{a:0}).to(tD.heal-.1,{a:1},.7,'io');ligSick.to(tD.heal+.1,{a:0},.6,'io').hide(tD.heal+.8);Dg.add(ligSick,ligWell);
// the red level: 100% = the full height of the opening, base at zero
const LV2=x=>3*Math.sin(x/37),level=sand(330,420,LV2,71,{n:8,g0:3,g1:5}),lev=v=>FL+420-v*HGT;level.set(-9,{y:lev(0)+16});Dg.add(level);
const f1=flowState({m:0,sx:7,y:FL-10}),f2=flowState({m:0,sx:7,y:FL-10});Dg.add(f1,f2,stream(f1,{x0:-58,y0:-150,r:8,rate:46,spread:12}),stream(f2,{x0:60,y0:-150,r:8,rate:46,spread:12}));
// the zero line of the red level: a gold rule on a dark navy base, right across the opening
Dg.add(S.paper(G.rect(-R-4,FL,2*R+8,260),{color:'#101a3a',to:'#060a1a',lift:0,thick:0,shadow:0,rim:0,rough:0,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,0,FL,0,FL+120,[[0,'#1c2d5a'],[.3,'#101a3a'],[1,'#060a1a']]));brassH(c,G.rect(-R-4,FL,2*R+8,7),FL,7,{lift:3});M.lines(c,[[[-R,FL+13],[R,FL+13]]],{color:'#e9b34f',w:2,a:.6})}}));
// chamber above, still holding red, and the pale plug that keeps it there
Dg.add(S.paper(G.rect(-760,-470,1520,180),{z:-22,color:'#4c1420',to:'#1b0810',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{flood(c,lin(c,0,-420,0,-290,[[0,'#2a0c16'],[1,'#6e1f2c']]))}}));
const top=sand(760,96,x=>22-26*Math.exp(-((x/170)**2))+6*Math.sin(x/90),73,{n:3,g0:3,g1:5});top.set(-9,{y:-286});Dg.add(top);
const plug=S.group({px:0,py:-226}),pls=[[...HLr.map(([x,y])=>[x-7,y]),[-46,-140],[0,-133],[48,-140],...HRr.slice().reverse().map(([x,y])=>[x+7,y])]];
plug.add(S.paper(pls,{z:-12,color:'#f4f6f3',to:'#a9b4bd',tex:.4,lift:10,thick:5,rough:.9,plies:0,px:0,py:-226,paint:c=>{flood(c,lin(c,-70,-300,70,-130,[[0,'#ffffff'],[.5,'#e2e7e8'],[1,'#9facb8']]));const r=rng(12);for(let i=0;i<150;i++){const x=(r()-.5)*160,y=-304+r()*176,s=1+r()*2.6;bit(c,grainPts(r,x,y,s),r()>.5?'#ffffff':'#98a5b1',1)}for(let i=0;i<5;i++)M.vessels(c,{from:[(r()-.5)*90,-290+i*34],dir:r()*360,len:60,w:2,color:'#8a97a4',seed:i+3,depth:1,lift:0,a:.5})}}));
const seam=[HLr.map(([x,y])=>[x-2,y+2]),HRr.map(([x,y])=>[x+2,y+2]),[[-20,-304],[-8,-276],[-26,-248],[-4,-222],[-18,-192],[4,-168],[-6,-134]]].map((p,i)=>{const n=S.paper(G.strip(p,u=>i<2?10:9*(1-.4*u)),{z:-10,color:'#c22a3a',to:'#7d1226',lift:1,thick:1,rough:.7,plies:0,along:p,alongW:46});n.set(-9,{reveal:0});plug.add(n);return n});
Dg.add(plug);
// the two roots: tubules, filled canals, and the stepped arch
const roots=S.paper([halfL,halfR],{z:0,color:'#e2bd85',to:'#a9743f',lift:34,thick:12,rough:.6,plies:0,px:0,py:0,edge:'#6b3f1c',res:1,paint:c=>{
 flood(c,lin(c,-300,-306,260,520,[[0,'#f3dfb4'],[.5,'#dcb57a'],[1,'#9c6936']]));
 for(const s of[-1,1]){const can=line([[s*436,-306],[s*462,-180],[s*486,0],[s*498,200],[s*500,560]],9),A=[],Q=[],out=dense(archD(130).slice(s<0?0:mid,s<0?mid+1:undefined),15,false);
  out.forEach((q,i)=>{const n=near(can,q),dx=q[0]-n[0],dy=q[1]-n[1],d=Math.hypot(dx,dy),l=[];for(let k=0;k<=10;k++){const u=k/10,w=Math.sin(u*TAU)*d*.05*s;l.push([n[0]+dx*u-dy/d*w,n[1]+dy*u+dx/d*w])}(i%2?A:Q).push(l)});
  for(let y=-296;y<560;y+=16){const n=near(can,[s*600,y+20]);(((y+296)/16)%2?A:Q).push([[n[0]+s*8,n[1]],[n[0]+s*90,y+8],[s*760,y-14]])}
  M.lines(c,A,{color:'#7b4a1c',w:2,a:.26});M.lines(c,Q,{color:'#fffaf0',w:2.2,a:.24});
  const K0=G.strip(can.filter((_,i)=>i%6===0),u=>56-16*u);M.lines(c,[can.map(q=>[q[0]-33,q[1]]),can.map(q=>[q[0]+31,q[1]])],{color:'#fff3d2',w:5,a:.55});M.hole(c,K0,{color:'#5c2c18',to:'#2c120c',depth:10,rough:.6,lip:'rgba(255,240,206,.8)'});M.cut(c,G.strip(can.filter((_,i)=>i%6===0),u=>42-14*u),{color:'#f3a064',to:'#b85a26',lift:5,rough:.5,paint:q=>M.lines(q,[can.map(v=>[v[0]-9,v[1]])],{color:'#ffe0bd',w:5,a:.6})})}
 // chamber floor: a paler rind and the lip of the hole
 M.lines(c,[[[-760,-296],[-400,-293],[-76,-291]],[[76,-291],[400,-293],[760,-296]]],{color:'#fff6df',w:9,a:.6});
 // fourteen steps
 for(let k=14;k>=1;k--){const u=k/14;M.hole(c,[archD(k*9.2)],{color:mix('#7a4724','#e9c891',u),to:mix('#4a2614','#b98a50',u),depth:4.6,rough:.35,lip:`rgba(255,246,216,${.45+.4*u})`,sh:.7})}
 flood(c,rad(c,-60,-60,240,900,[[0,'rgba(255,238,196,.12)'],[.4,'rgba(255,238,196,0)'],[1,'rgba(18,8,30,.62)']]))}});
Dg.add(roots);
// a year lights a step: gold runs up both sides to the keystone
const YR=[...Array(14)].map((_,i)=>i<5?lerp(B.b5.t0-.05,tD.kept,i/4):i<10?lerp(tD.kept+.34,Math.max(tD.wat+.24,tD.kept+.8),(i-5)/4):lerp(tD.by,tD.yrs,(i-10)/3));
const T5=YR[4]+.12,T10=YR[9]+.12,rl=[...Array(14)].map((_,k)=>{const p=dense(archD((k+1)*9.2-4.4),9,false),h=p.length>>1;return[p.slice(0,h).filter(q=>q[0]<-70||q[1]>-60),p.slice(h).reverse().filter(q=>q[0]>70||q[1]>-60)]});
Dg.add(S.dyn((c,t)=>{c.lineCap='round';c.lineJoin='round';rl.forEach((pr,k)=>{const u=E.out(clamp((t-YR[k])/.42));if(u<=0)return;const hot=1-clamp((t-YR[k]-.3)/.9);for(const p of pr){const n=Math.max(2,Math.round(p.length*u));const go=(w,v,a)=>{c.globalAlpha=a;c.lineWidth=w;c.strokeStyle=v;c.beginPath();for(let i=0;i<n;i++)c[i?'lineTo':'moveTo'](p[i][0],p[i][1]);c.stroke()};if(hot>0)go(20,'#ffcf6a',.22*hot);go(6.4,'#8a5414',.9);go(5,'#f6c451',1);go(1.6,'#fff6cf',.9)}})}));
YR.forEach((u,k)=>S.sfx(u,'tick',k%5===4||k===13?.6:.25));
// what the years brought: exact heights 6, 30, 62 of 100
f1.to(tD.wat-.1,{m:.4},.3).to(tD.dis-.05,{m:1,sx:14},.3).to(tD.pct+1.1,{m:.35,sx:7},1);f2.to(tD.wat+.1,{m:.25},.3).to(tD.dis+.05,{m:1,sx:14},.3).to(tD.pct+1.1,{m:.3,sx:7},1);
seam[0].to(tD.kept-.1,{reveal:1},.7,'out');seam[1].to(tD.wat-.1,{reveal:1},.6,'out');seam[2].to(tD.dis-.08,{reveal:1},.3,'out');
plug.to(tD.dis-.06,{rot:-3.4,y:9},.35,'back').sway({x:0});S.sfx(tD.dis-.06,'snip',.9);
for(const[u,v,d]of[[T5,.06,.34],[T10,.30,.4],[tD.pct-.3,.62,.42]]){level.to(u,{y:lev(v)},d,'soft');for(const f of[f1,f2])f.to(u,{y:FL-v*HGT},d,'out')}
S.sfx(T5+.1,'drop',.4);S.sfx(T10+.1,'drop',.6);S.sfx(tD.pct-.3,'whoosh',.7);S.sfx(tD.pct,'thud',1);
sun.to(tD.wat,{a:.55},1.2,'io').to(tD.dis,{a:.18},1.4,'io');
const pen=(v,s,a)=>{const y=FL-v*HGT,n=S.paper([[[-486,-22],[-494,-30],[-290,-30],[-248,0],[-290,30],[-494,30],[-486,22]]],{y,z:30,color:BR[3],to:BR[1],tex:.2,lift:14,thick:4,rough:.4,plies:0,px:-248,py:0,paint:c=>{flood(c,lin(c,-500,-30,-290,34,[[0,'#ffe6a3'],[.5,'#e9b34f'],[1,'#a86b1c']]));M.foil(c,-500,-32,260,64,{a:.35});c.fillStyle='#2a1606';c.font=font(44,800);c.textAlign='left';c.textBaseline='alphabetic';c.fillText(s,-478,15);const w=measure(s,44,800);c.font=font(34,700);c.fillText(a,-468+w,13)}});Dg.add(n);return n};
pen(.06,'6%','5 yrs').from(T5+.02,{sx:.05,a:0},.36,'back');pen(.30,'30%','10 yrs').from(T10+.04,{sx:.05,a:0},.36,'back');
const n62=S.text('62%',{x:0,y:FL-.62*HGT+118,z:34,size:206,weight:800,color:'#fff7e2',to:'#e9cfa0',thick:9,lift:18,res:1.3}),l62=S.text('disease again by 14 years,\nnot tooth loss',{x:0,y:FL-62,z:28,size:41,weight:700,color:'#fff3dc',lift:6,thick:1.5,ls:-.012,lh:1.12});
n62.from(tD.pct-.12,{y:'+=170',s:.7,a:0},.42,'back');l62.from(tD.pct+.36,{y:'+=40',a:0},.4,'out');Dg.add(n62,l62);
Dg.add(lightPass({z:38,r0:320,r1:760,dark:.56,warm:.1,py:-40}));
// dark bone in front, out of the light
const fg=(()=>{const p=[];for(let x=-720;x<=720;x+=14)p.push([x,378-26*Math.pow(Math.abs(x)/620,3)+4*Math.sin(x/60)]);return[[...p,[720,620],[-720,620]]]})();
Dg.add(S.paper(fg,{z:62,color:'#2b1a1c',to:'#120a14',lift:34,thick:7,rough:1.4,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,0,300,0,470,[[0,'#56341f'],[.35,'#2c1a1c'],[1,'#120a14']]));M.hole(c,foam({x0:-720,y0:330,x1:720,y1:560,seed:77,strut:13,tries:1500,size:(x,y)=>y<402-26*Math.pow(Math.abs(x)/620,3)?0:62}).map(q=>q.o),{color:'#160b12',to:'#0a060c',depth:6,rough:.5,lip:'rgba(200,140,90,.28)'})}}));
Dg.set(-9,{s:1.1}).to(tD.in,{s:1},1.5,'out').to(tD.heal+.2,{s:1.032},B.b5.t0-tD.heal-.2,'sine').to(B.b5.t0,{s:1},.7,'io');
// 'rarely': calm, but alive. A slow warm light crosses the healed bone, and the plug's sparkle settles
Dg.add(S.dyn((c,t)=>{const u=clamp((t-tD.rare+.25)/2.1);if(u<=0||u>=1)return;const x=lerp(-520,520,u),a=Math.sin(u*Math.PI)*.34;c.save();trace(c,[archD(-LW-6)]);c.clip();c.globalCompositeOperation='screen';c.transform(1,0,-.35,1,0,0);c.fillStyle=lin(c,x-190,0,x+190,0,[[0,'rgba(255,236,180,0)'],[.5,`rgba(255,236,180,${a})`],[1,'rgba(255,236,180,0)']]);c.fillRect(x-190,-300,380,900);c.restore();
 for(const[sx,sy,ph]of[[-34,-262,0],[22,-214,.35],[-8,-168,.7]]){const v=clamp((t-tD.rare+.1-ph)/.9);if(v<=0||v>=1)continue;const r=16*Math.sin(v*Math.PI);c.save();c.globalCompositeOperation='screen';c.fillStyle=`rgba(255,255,255,${.85*Math.sin(v*Math.PI)})`;c.beginPath();for(let k=0;k<8;k++){const a=k/8*TAU,q=k%2?r*.2:r;c[k?'lineTo':'moveTo'](sx+Math.cos(a)*q,sy+Math.sin(a)*q)}c.fill();c.restore()}},{z:20}));
// opens out of the lit middle niche of the cabinet
const c0=()=>archPts(540,960+NY[1]-300,NW,NH);through(Dg,t=>{const u=clamp((t-tD.in)/.62);if(u<=0)return 0;if(u>=1)return null;const e=Math.pow(u,1.7),k=1+e*9;return archPts(540,lerp(960+NY[1]-300+NH*.4,900,e)-NH*.4*k,NW*k,NH*k*1.1)});
S.sfx(tD.in,'whoosh',.8);
}

// ===================== F (b6, first half): the molar from above, as the microscope sees it. 84 px = 1 mm =====================
const tF={in:B.b6.t0-.36,big:at('b6','Bigger'),hol:at('b6','holes'),rel:at('b6','relapsed'),more:at('b6','more'),so:at('b6','So'),had:at('b6','already'),gum:at('b6','gum'),poc:at('b6','pocket')},outF=tF.so+.56;
const mtaFlood=(c,x,y,w,h,sd,n=300)=>{flood(c,lin(c,x,y,x+w*.8,y+h,[[0,'#ffffff'],[.5,'#e3e8ea'],[1,'#a3b0bc']]));const r=rng(sd);for(let i=0;i<n;i++)bit(c,grainPts(r,x+r()*w,y+r()*h,1+r()*3),['#ffffff','#a9b5c0','#cfd7dc','#8f9cab'][Math.floor(r()*4)],1)};
const Fg=S.group({x:540,y:960}).show(tF.in-.02).hide(outF);
{
const MM=84,CY=-58,TR=tF.hol-.06; // the middle of the hole, and the moment it breaks open
const polar=(n,f)=>[...Array(n)].map((_,i)=>{const a=i/n*TAU;return f(a,i)}),jr=noise1(77),jq=noise1(31),rim2=(rx,ry,A,sd,n=150)=>polar(n,(a,i)=>{const u=i/n,cy=(f,q)=>lerp(f(u*q+sd),f((u-1)*q+sd),clamp((u-.8)*5)),k=1+A*(1.5*cy(jr,7)+.75*cy(jq,19)+.5*cy(jr,47));return[Math.cos(a)*rx*k,CY+Math.sin(a)*ry*k]}),BIG=rim2(196,158,.07,3),SML=rim2(126,104,.07,9,72);
const FLR=dense(G.smooth([[-284,-140],[-140,-196],[70,-188],[250,-140],[312,-14],[268,132],[92,194],[-108,202],[-276,154],[-322,8]].map(([x,y])=>[x,y+CY]))[0],8),cav=d=>G.offset([FLR],d)[0],OR=[[-248,-98+CY,26,23],[-252,96+CY,25,26],[256,-6+CY,23,40]];
// the crown from above: five cusps, so three notches in the outline
const CRN=dense(polar(240,a=>{const c=Math.cos(a),s=Math.sin(a),r=1/Math.pow(Math.pow(Math.abs(c)/484,2.7)+Math.pow(Math.abs(s)/470,2.7),1/2.7);let k=1;for(const[d,h,w]of[[107,.07,.12],[52,.06,.12],[-92,.07,.14]]){let u=a-d*Math.PI/180;u=Math.atan2(Math.sin(u),Math.cos(u));k-=h*Math.exp(-((u/w)**2))}return[c*r*k,CY+30+s*r*k]}),8);
// round it: the blue rubber dam, stretched over the clamp; one steel wing of the clamp shows at the corner
const RC=a=>{const c=Math.cos(a),q=Math.sin(a);return 1/Math.pow(Math.pow(Math.abs(c)/484,2.7)+Math.pow(Math.abs(q)/470,2.7),1/2.7)};
Fg.add(S.paper(G.rect(-760,-560,1520,1120),{z:-130,color:'#2f6fc0',to:'#123a7c',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{flood(c,rad(c,-60,CY-40,200,900,[[0,'#5a9ae6'],[.5,'#2f6fc0'],[1,'#143c80']]));
 // the sheet is pulled tight from the tooth: soft sheen running outward, a dark lip where it turns under the crown
 const l=[],d=[];for(let i=0;i<44;i++){const a=i/44*TAU+.07,r=RC(a);(i%2?l:d).push([[Math.cos(a)*(r+30),CY+30+Math.sin(a)*(r+30)],[Math.cos(a+.02)*(r+190),CY+30+Math.sin(a+.02)*(r+190)],[Math.cos(a+.03)*(r+420),CY+30+Math.sin(a+.03)*(r+420)]])}M.lines(c,l,{color:'#a9d2ff',w:26,a:.16,taper:.9});M.lines(c,d,{color:'#0c2c66',w:30,a:.2,taper:.9});
 M.hole(c,[G.offset([CRN],34)[0]],{color:'#1c4c96',to:'#0c2c66',depth:10,rough:.3,lip:'rgba(190,224,255,.6)'});M.hole(c,[G.offset([CRN],14)[0]],{color:'#0e2a5c',to:'#081a3e',depth:8,rough:.3,lip:'rgba(150,200,255,.4)'})}}));
{const A0=.5,A1=1.08,o=[],n=[];for(let i=0;i<=30;i++){const a=lerp(A0,A1,i/30),r=RC(a),e=Math.sin(i/30*Math.PI);o.push([Math.cos(a)*(r+34+78*Math.pow(e,.7)),CY+30+Math.sin(a)*(r+34+78*Math.pow(e,.7))]);n.unshift([Math.cos(a)*(r-40),CY+30+Math.sin(a)*(r-40)])}const WG=[[...o,...n]],am=(A0+A1)/2,hx=Math.cos(am)*(RC(am)+66),hy=CY+30+Math.sin(am)*(RC(am)+66);
Fg.add(S.paper(WG,{z:-9,color:'#dfe7f0',to:'#5d6d86',tex:.18,lift:20,thick:7,rough:.15,plies:0,px:0,py:0,res:1.2,paint:c=>{flood(c,lin(c,hx-140,hy-140,hx+100,hy+110,[[0,'#f6f9fc'],[.3,'#c3cedb'],[.55,'#8f9db2'],[.75,'#dfe6ee'],[1,'#56657e']]));M.foil(c,hx-200,hy-200,400,400,{a:.35,angle:-40});M.hole(c,G.ellipse(hx,hy,21),{color:'#16356e',to:'#0a2050',depth:6,rough:0,lip:'rgba(255,255,255,.9)'});M.lines(c,[o.slice(3,-3).map(([x,y])=>[x-Math.cos(am)*9,y-Math.sin(am)*9])],{color:'#ffffff',w:3,a:.7})}}))}
const floorPaint=c=>{flood(c,rad(c,-20,CY,30,380,[[0,'#eecb92'],[.5,'#d2a266'],[1,'#8f5d36']]));
 M.hole(c,[cav(-14)],{color:'#bd8d55',to:'#92623a',depth:7,rough:.5,lip:'rgba(255,240,206,.75)'});M.hole(c,[cav(-29)],{color:'#cb9d63',to:'#a16d40',depth:5,rough:.5,lip:'rgba(255,240,206,.6)'});
 const L=[],Lw=[];for(const[x,y,a,b]of OR)for(let k=1;k<5;k++)(k%2?L:Lw).push(polar(50,(q,i)=>{const w=1+.05*jr(i*.4+k*3+x);return[x+Math.cos(q)*(a+k*15)*w,y+Math.sin(q)*(b+k*15)*w]}));M.lines(c,L.map(p=>[...p,p[0]]),{color:'#7a4a22',w:2,a:.3});M.lines(c,Lw.map(p=>[...p,p[0]]),{color:'#ffeec8',w:2,a:.3});
 // the dark map of grooves between the canals
 M.lines(c,[[[-248,-98+CY],[-170,-50+CY],[-80,-16+CY],[0,CY]],[[-252,96+CY],[-172,54+CY],[-84,28+CY],[0,CY]],[[256,-6+CY],[170,4+CY],[86,0+CY],[0,CY]],[[-248,-98+CY],[-268,-6+CY],[-252,96+CY]]],{color:'#5f3318',w:10,a:.75,taper:.4,emboss:.8});
 for(const[x,y,a,b]of OR){M.hole(c,[G.ellipse(x,y,a+8,b+8)[0]],{color:'#a3683a',to:'#7a4726',depth:6,rough:.8,lip:'rgba(255,240,206,.85)'});M.hole(c,[G.ellipse(x,y,a,b)[0]],{color:'#5b2c1a',to:'#2c120e',depth:9,rough:.8,lip:'rgba(255,220,170,.6)'});M.cut(c,G.ellipse(x+1,y+3,a*.64,b*.68),{color:'#f2a066',to:'#a9501f',lift:4,rough:.5});M.lines(c,[[[x-a*.3,y-b*.3],[x-a*.05,y-b*.45]]],{color:'#ffe3c4',w:4,a:.8})}};
// under the floor: red
Fg.add(S.paper(G.rect(-270,CY-230,540,460),{z:-120,color:'#b52a3b',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{flood(c,rad(c,0,CY,30,280,[[0,'#8c1a2c'],[.55,'#d8404a'],[1,'#6b1226']]));const r=rng(9);for(let i=0;i<1100;i++)bit(c,grainPts(r,(r()-.5)*520,CY+(r()-.5)*440,3+r()*6),RED[Math.floor(r()*5)],2.4)}}));
const fA=S.paper([cav(20),SML],{z:-62,color:'#c99a61',to:'#8b5a34',lift:10,thick:8,rough:.5,plies:0,px:0,py:0,res:1,paint:floorPaint}),fB=S.paper([cav(20),BIG],{z:-62,color:'#c99a61',to:'#8b5a34',lift:14,thick:14,rough:1,plies:0,px:0,py:0,res:1,edge:'#5e3016',paint:floorPaint});fA.hide(TR);fB.show(TR);Fg.add(fA,fB);
// a small repair: one neat patch, flush with the floor
const patch=(R,k,sd,n)=>S.paper([R.map(([x,y])=>[x*k,CY+(y-CY)*k])],{z:-60,color:'#d3dbe2',to:'#8494a6',tex:.3,lift:8,thick:5,rough:.8,plies:0,px:0,py:CY,res:1.2,paint:c=>{flood(c,lin(c,-150,CY-150,140,CY+160,[[0,'#eef3f6'],[.45,'#c6d0d9'],[1,'#7f90a3']]));const r=rng(sd);for(let i=0;i<n;i++){const a=r()*TAU,q=Math.sqrt(r());bit(c,grainPts(r,Math.cos(a)*q*200,CY+Math.sin(a)*q*160,1.4+r()*3.4),['#ffffff','#93a2b3','#b9c5d0','#74859a'][Math.floor(r()*4)],1.2)}if(n>300){const w=[];for(let i=0;i<4;i++){const p=[];for(let k=0;k<=14;k++){const a=-2.9+i*.12+k*.17;p.push([Math.cos(a)*(150-i*30),CY+24+Math.sin(a)*(112-i*24)])}w.push(p)}M.lines(c,w,{color:'#5f7086',w:5,a:.32,emboss:.9,taper:.7})}}});
const p1=patch(SML,.97,5,160).hide(TR);Fg.add(p1);
// the big repair sits loose: a red gap opens round it, cracks run out through the floor
const jag=(p,w0,w1=0)=>{const n=nor(p),A=[],Z=[];p.forEach(([x,y],i)=>{const u=i/(p.length-1),h=lerp(w0,w1,Math.pow(u,.8))/2;A.push([x+n[i][0]*h,y+n[i][1]*h]);Z.unshift([x-n[i][0]*h,y-n[i][1]*h])});return[[...A,...Z]]}; // a sharp crack along a line
const crack=(a,r1,sd)=>{const r=rng(sd),p=[];for(let k=0;k<=7;k++){const u=k/7,q=lerp(.86,r1,u),b=a+(k%2?1:-1)*(.035+.05*r())*(k>0&&k<7);p.push([Math.cos(b)*196*q,CY+Math.sin(b)*158*q])}return p};
const CK=[[-2.72,1.5,3,1],[2.66,1.5,8,1],[.02,1.42,13,1],[-1.12,1.42,21,0],[-1.98,1.42,34,0],[.62,1.5,55,0],[-.5,1.5,5,0],[3.2,1.62,29,0],[2.1,1.36,41,0]].map(([a,r1,sd],i)=>{const p=crack(a,r1,sd),q=p[3],br=[q,[q[0]+Math.cos(a+.8)*20,q[1]+Math.sin(a+.8)*20],[q[0]+Math.cos(a+.45)*42,q[1]+Math.sin(a+.45)*42]],sh=[...jag(p,24,1.5),...jag(br,8,1)];const n=S.paper(sh,{z:-61,color:'#d8303c',to:'#8c1529',lift:0,shadow:0,thick:0,rim:0,rough:.3,plies:0,grainy:false,along:p,alongW:90,paint:c=>{M.hole(c,jag(p,24,1.5),{color:'#f05a5c',to:'#8c1529',depth:5,rough:.3,lip:'rgba(255,238,206,.95)'})}});n.set(-9,{reveal:0}).to(tF.rel-.04+i*.03,{reveal:1},.4,'out');return n});Fg.add(CK);
Fg.add(S.glow({x:0,y:CY,r:330,color:'#ff5a4e',a:.42,z:-58}).set(-9,{a:0}).to(tF.rel,{a:.42},.5,'out'));
const plug=patch(BIG,.985,6,900);plug.show(TR).set(-9,{s:.34}).to(TR,{s:1.03},.2,'out').to(TR+.2,{s:1},.24,'spring').to(tF.rel-.06,{s:.885,rot:-3.4,x:-3},.34,'back').to(tF.more-.06,{s:.87,rot:3},.4,'back');Fg.add(plug);
const ck2=[[[-194,-26],[-160,-52],[-138,-34],[-112,-58],[-92,-46],[-70,-66]],[[186,52],[158,58],[140,40],[112,62],[96,50]],[[34,-157],[22,-126],[42,-104],[28,-80],[38,-60]],[[-66,152],[-50,122],[-68,104],[-48,80]]].map((p,i)=>{p=p.map(([x,y])=>[x*.97,y*.97+CY]);const sh=jag(p,13,1),n=S.paper(sh,{z:-56,color:'#b01f33',to:'#5e0d1e',lift:0,shadow:0,thick:0,rim:0,rough:.3,plies:0,grainy:false,along:p,alongW:50,px:0,py:CY,paint:c=>M.hole(c,sh,{color:'#c8293a',to:'#6d0f22',depth:3,rough:.3,lip:'rgba(255,255,255,.95)'})});n.set(-9,{reveal:0}).to(tF.rel+.04+i*.05,{reveal:1},.34,'out').to(tF.rel-.06,{s:.885,rot:-3.4,x:-3},.34,'back').to(tF.more-.06,{s:.87,rot:3},.4,'back');return n});Fg.add(ck2);
// pieces of the floor torn loose
const AN=[0,.62,1.35,2.05,2.6,3.3,4.05,4.7,5.5],rj=AN.map((a,i)=>[.36,.7].map((u,k)=>[u,(H1(i,k+2)-.5)*.16]));
AN.forEach((a0,i)=>{const a1=AN[(i+1)%9]+(i===8?TAU:0),arc=(o,a,b)=>o.map((p,k)=>[p,k/o.length*TAU]).concat(o.map((p,k)=>[p,(k/o.length+1)*TAU])).filter(q=>q[1]>=a&&q[1]<=b).map(q=>q[0]),ray=(k,a)=>rj[k%9].map(([u,j])=>[Math.cos(a+j)*lerp(126,190,u),CY+Math.sin(a+j)*lerp(104,154,u)]),o=[...arc(SML,a0,a1),...ray(i+1,a1),...arc(BIG,a0,a1).reverse(),...ray(i,a0).reverse()],m=(a0+a1)/2,cx=Math.cos(m)*128,cy=CY+Math.sin(m)*108,far=720+H1(i,5)*260;
 const n=S.paper([o],{z:-20,color:'#d7ab70',to:'#8b5a34',lift:22,thick:9,rough:.8,plies:0,px:cx,py:cy,paint:floorPaint});n.show(TR).hide(TR+.62).to(TR,{x:Math.cos(m)*far,y:Math.sin(m)*far*.86,rot:(H1(i,6)-.5)*420,s:1.75},.6,'out');Fg.add(n)});
// walls of the chamber, step over step
const ring=(d,z,cols,steps)=>S.paper([CRN,cav(d)],{z,color:cols[0],to:cols[1],lift:22,thick:9,rough:.6,plies:0,px:0,py:0,res:1,edge:'#7c4d26',paint:c=>{flood(c,lin(c,-380,-340,340,300,[[0,cols[0]],[1,cols[1]]]));steps.forEach(([k,a,b])=>M.hole(c,[cav(k)],{color:a,to:b,depth:6,rough:.5,lip:'rgba(255,248,224,.85)'}))}});
Fg.add(ring(10,-36,['#e2b97e','#a06a3e'],[[19,'#d3a467','#8a5a36']]),ring(30,-8,['#f8dfb0','#c8955c'],[[48,'#f0d09a','#bb8751'],[39,'#e6be82','#ab7646']]));
// the enamel table: each cusp a stack of white sheets, grooves between them
const CUSP=[[-306,314,196,156],[14,384,172,128],[302,300,184,158],[-262,-326,232,150],[238,-324,232,150]];
const hit=(poly,a)=>{let m=0;const c=Math.cos(a),q=Math.sin(a);for(let i=0;i<poly.length;i++){const A=poly[i],Z=poly[(i+1)%poly.length],x1=A[0],y1=A[1]-CY,x2=Z[0],y2=Z[1]-CY,d=(x2-x1)*q-(y2-y1)*c;if(Math.abs(d)<1e-9)continue;const t=(x1*(y2-y1)-y1*(x2-x1))/((c*(y2-y1)-q*(x2-x1))||1e-9),u=Math.abs(x2-x1)>Math.abs(y2-y1)?(t*c-x1)/(x2-x1):(t*q-y1)/(y2-y1);if(t>0&&u>=-1e-6&&u<=1+1e-6)m=Math.max(m,t)}return m},RIDGE=(b,w,k)=>{const o=[],n=[];for(let i=0;i<=26;i++){const v=i/26*2-1,a=b+v*(w-k*.05),e=hit(CRN,a),g=hit(cav(78),a),f=k/6.2+.1+.5*Math.pow(Math.abs(v),6)*(1-k/6.2);o.push([Math.cos(a)*lerp(e,g,f*.5),CY+Math.sin(a)*lerp(e,g,f*.5)]);n.unshift([Math.cos(a)*lerp(g,e,f*.5),CY+Math.sin(a)*lerp(g,e,f*.5)])}return[...o,...n]};
Fg.add(S.paper([CRN,cav(58)],{z:26,color:'#fff8e9',to:'#cdbb9c',tex:.3,lift:36,thick:13,rough:.5,plies:0,px:0,py:0,res:1,edge:'#c3ab80',paint:c=>{flood(c,lin(c,-480,-360,440,380,[[0,'#f1e4ca'],[.5,'#dfcca6'],[1,'#a8926f']]));
 CUSP.forEach(([x,y,rx,ry],i)=>{const o=G.blob(x,y+CY,rx,ry,{seed:i+11,amp:.07});M.cut(c,o,{color:'#fbf2df',to:'#dccaa6',lift:8,rough:.8,rim:1.3});M.plies(c,o,{n:4,step:19,first:.8,color:'#f0e4cb',to:'#ffffff',lift:6,rough:.8})});
 for(const[b,w]of[[Math.PI,.42],[0,.4]])for(let k=0;k<5;k++)M.cut(c,[RIDGE(b,w,k)],{color:mix('#f3e8d2','#ffffff',k/4),to:mix('#dccaa6','#efe6d6',k/4),lift:6,rough:.8,rim:1.2});
 M.lines(c,[[[-104,232+CY],[-132,300+CY],[-126,380+CY],[-146,480+CY]],[[150,226+CY],[176,300+CY],[164,370+CY],[196,470+CY]],[[-6,-240+CY],[-16,-310+CY],[-4,-460+CY]],[[-342,-172+CY],[-392,-204+CY],[-436,-216+CY],[-486,-246+CY]],[[-336,178+CY],[-392,206+CY],[-440,210+CY],[-490,232+CY]],[[338,-164+CY],[392,-198+CY],[436,-208+CY],[486,-240+CY]],[[330,166+CY],[388,190+CY],[436,196+CY],[486,222+CY]]].map(p=>G.smooth(p,false)[0]),{color:'#7d5a34',w:8,a:.6,taper:.5,emboss:.8});
 M.hole(c,[cav(74)],{color:'#f7ecd6',to:'#cbb893',depth:6,rough:.5,lip:'rgba(255,255,255,.95)'});M.hole(c,[cav(66)],{color:'#e2c28e',to:'#a98552',depth:5,rough:.5,lip:'rgba(255,255,250,.9)'})}}));
// a brass calliper laid across it: set at 3 mm, then forced open
const BY=142,BH=116,JL=[[0,CY-14],[-9,CY-6],[-16,CY+24],[-23,CY+72],[-42,CY+128],[-44,BY+44],[6,BY+44],[0,BY-20]],jaw=s=>S.paper([JL.map(([x,y])=>[x*s,y])],{z:34,color:BR[2],to:BR[1],tex:.16,lift:18,thick:6,rough:.2,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,s<0?0:-44,0,s<0?44:0,0,[[0,'#fff0bd'],[.4,'#e6ac45'],[1,'#8e5716']]));M.foil(c,-50,CY-20,100,320,{a:.5,angle:-60});M.lines(c,[[[s*-5,CY+8],[s*-6,BY+30]]],{color:'#fffbe6',w:3,a:.8})}});
const jL=jaw(1),jR=jaw(-1);for(const[j,s]of[[jL,-1],[jR,1]])j.set(-9,{x:s*(1.5*MM-12)}).to(TR,{x:s*192},.2,'out').to(TR+.2,{x:s*183},.4,'spring');
const beam=S.paper(G.rrect(-282,BY,564,BH,22),{z:38,color:BR[2],to:BR[1],tex:.16,lift:24,thick:8,rough:.25,plies:0,px:0,py:BY,paint:c=>{flood(c,lin(c,-260,BY,240,BY+BH+40,[[0,'#ffeeb8'],[.4,'#e9b652'],[.75,'#c98d32'],[1,'#8e5716']]));M.foil(c,-282,BY,564,BH,{a:.45,angle:-16});M.hole(c,G.rrect(-262,BY+12,524,BH-24,14),{color:'#f3cf7a',to:'#d79c3a',depth:5,rough:.2,lip:'rgba(255,252,230,.9)'});for(let i=-12;i<=12;i++){const x=i*MM/4,L=i%2?5:9;M.lines(c,[[[x,BY+12],[x,BY+12+L]],[[x,BY+BH-12],[x,BY+BH-12-L]]],{color:'#4a2708',w:2.6,a:.8})}for(const x of[-272,272])M.cut(c,G.ellipse(x,BY+BH/2,5),{color:'#fff0bd',to:'#7a4a12',lift:2,rough:0});for(const s of[-1,1]){M.lines(c,[[[s*1.5*MM,BY+4],[s*1.5*MM,BY+30]],[[s*1.5*MM,BY+BH-4],[s*1.5*MM,BY+BH-30]]],{color:'#7a0f20',w:5,a:1});M.cut(c,[[[s*1.5*MM-11,BY+3],[s*1.5*MM+11,BY+3],[s*1.5*MM,BY+19]]],{color:'#b01f33',to:'#6d0f22',lift:2,rough:0})}}});
const SZ3=96,w3=textW('3 mm',SZ3,800,-.035),wG=textW('>',SZ3,800,-.035),wA=w3+wG+24,tx=o=>({y:BY+BH/2+2,z:42,size:SZ3,weight:800,color:'#8a1024',to:'#4d0815',lift:3,thick:2.5,sh:.5,...o});
const n3=S.text('3 mm',tx({x:0})),nG=S.text('>',tx({x:-wA/2+wG/2}));n3.to(TR-.02,{x:wA/2-w3/2},.2,'back');nG.show(TR+.04).from(TR+.04,{s:2.4,x:-wA/2-60,rot:-30},.26,'back');
const cal=S.group({px:0,py:BY+50}).add(jL,jR,beam,n3,nG);cal.to(TR,{rot:-2.4,y:8},.09,'out').to(TR+.09,{rot:0,y:0},.5,'spring');Fg.add(cal);
const lF=S.tag('relapsed more often',{x:0,y:303,z:40,size:45,color:'cream',lift:18,thick:4});lF.from(tF.rel-.06,{y:470},.36,'back');Fg.add(lF);
Fg.add(lightPass({z:30,r0:320,r1:780,dark:.5,warm:.1,px:-20,py:CY-10,ink:'6,10,36'}));
Fg.set(-9,{s:1.2,rot:-5}).to(tF.in,{s:.9,rot:0},.72,'out').to(TR,{s:.93},.08,'out').to(TR+.08,{s:.9},.5,'out').to(TR+.6,{s:.925},1.6,'sine').to(tF.so-.02,{x:-720},.52,'io');
const iris=[540,734];through(Fg,t=>{const u=clamp((t-tF.in)/.46);if(u<=0)return 0;if(u>=1)return null;const r=26+Math.pow(u,1.8)*1010;return polar(64,a=>[540+Math.cos(a)*r,lerp(iris[1],930,u)+Math.sin(a)*r])},{w:26});
S.sfx(tF.in,'whoosh',.7);S.sfx(TR,'snip',1);S.sfx(TR+.06,'thud',.9);S.sfx(tF.rel,'tear',.6);
}

// ===================== P (b6, second half): the same molar from the side, with a gum pocket beside its root. 32 px = 1 mm in tooth units =====================
const outP=B.b7.t0+.62;
const Pg=S.group({x:540,y:960}).show(tF.so-.04).hide(outP);
// the repaired molar, cut open: core in the chamber, plug in the floor, canals filled. Add its parts to a group in tooth units
const repaired=(g,res=1.05)=>{
 const core=S.paper([[...path(L_PUL).map(([x,y])=>[x-16,y]),[-30,-22],[30,-22],...path(R_PUL).slice().reverse().map(([x,y])=>[x+16,y])]],{color:'#fdf6e6',to:'#cdbb9a',lift:6,thick:3,rough:.6,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,-160,-220,150,-20,[[0,'#ffffff'],[.5,'#f3e8d2'],[1,'#cbb892']]));const w=[];for(let k=0;k<7;k++)w.push([[-190,-206+k*27],[-90,-198+k*27],[20,-204+k*27],[190,-196+k*27]]);M.lines(c,w,{color:'#a98f66',w:2,a:.4,emboss:.7});M.cut(c,[[[-140,-240],[140,-240],[124,-190],[60,-184],[0,-190],[-60,-184],[-124,-190]]],{color:'#ffffff',to:'#e9dfca',lift:5,rough:.5})}});
 const plugI=S.paper([[...L_RAG.map(([x,y])=>[x-9,y]),...R_RAG.slice().reverse().map(([x,y])=>[x+9,y])]],{color:'#f4f6f3',to:'#9fabb7',tex:.3,lift:6,thick:4,rough:.6,plies:0,px:0,py:0,res:1.4,paint:c=>mtaFlood(c,-52,-36,104,102,12,90)});
 g.add(core,plugI,heroTooth({res}),S.paper([...G.strip(L_CAN,u=>19-12*u),...G.strip(R_CAN,u=>19-12*u)],{color:'orange',to:'#c4601c',lift:3,thick:2,rough:.4,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,0,-40,0,520,[[0,'#ff9a4a'],[.5,'#f08232'],[1,'#c4601c']]));M.lines(c,[L_CAN.map(([x,y])=>[x-3,y]),R_CAN.map(([x,y])=>[x-3,y])],{color:'#ffe0c0',w:3,a:.7})}}));return{core,plugI}};
{
const MM=32,TIP=[285,100],PD=4.35*MM,ROT=4,rr=ROT*Math.PI/180,MAR=[TIP[0]+Math.sin(rr)*PD+24,TIP[1]-Math.cos(rr)*PD]; // probe tip at the base of the pocket, 4.35 mm below the gum margin
Pg.add(S.paper(G.rect(-760,-560,1520,1140),{z:-110,color:'#1c2d5a',to:'#0a1230',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,res:.5,paint:c=>{flood(c,rad(c,-60,-160,60,820,[[0,'#5a7ac0'],[.35,'#2c4684'],[.7,'#16254c'],[1,'#080e24']]))}}));
const PT=S.group({x:-232,y:-70,s:.9,px:0,py:0});Pg.add(PT);
// bone: the crest is lower beside this root
const cY=x=>18+5*Math.sin(x/90)-14*Math.exp(-(((Math.abs(x)-345)/50)**2))+150*Math.exp(-(((x-296)/62)**2)),BONEP=(()=>{const p=[];for(let x=-700;x<=760;x+=10)p.push([x,cY(x)]);return[...p,[760,560],[-700,560]]})();
PT.add(JAW.nb(1));
PT.add(S.paper([BONEP],{color:'bone',lift:16,thick:5,rough:1.2,plies:0,paint:c=>{JAW.bonePaint(c,true);const l=[];for(let x=220;x<=400;x+=8)l.push([x,cY(x)+7]);M.lines(c,[l],{color:'#fff0c8',w:7,a:.85})},res:1,px:0,py:0}));
// the pocket: a dark space between root and gum
const WALL=[[TIP[0]+2,TIP[1]+5],[304,74],[314,34],[319,-6],[MAR[0],MAR[1]]],SURF=dense(path(R_OUT),6,false).filter(p=>p[0]>200&&p[1]>-96&&p[1]<108);
PT.add(S.paper([[...SURF,...G.smooth(WALL,false)[0].slice().reverse()]],{color:'#3a0d18',to:'#16060c',lift:0,thick:0,shadow:0,rim:0,rough:.4,plies:0,grainy:false,paint:c=>{flood(c,lin(c,0,-90,0,104,[[0,'#5a1522'],[.4,'#2c0a14'],[1,'#14060a']]))}}));
repaired(PT);
// gum on the pocket side: free margin standing off the tooth, attached again below the pocket, down to the lowered crest
const GP2=G.smooth([[MAR[0],MAR[1]],[MAR[0]+10,MAR[1]-12],[MAR[0]+26,MAR[1]-12],[372,-38],[430,-26],[540,-22],[900,-20],[900,120],[520,110],[440,116],[396,140],[360,176],[326,196],[304,190],[297,160],[290,124],[TIP[0]+2,TIP[1]+5],[304,74],[314,34],[319,-6]]);
PT.add(S.paper(GP2,{color:'gum',to:'#a94a58',lift:12,thick:5,rough:.8,plies:0,px:0,py:0,res:1.1,paint:c=>{flood(c,lin(c,0,-60,0,200,[[0,'#f9b9b0'],[.45,'#e58a90'],[1,'#b8485a']]));M.plies(c,GP2,{n:1,step:10,color:'#e68f95',to:'#fbbcb0',lift:3,rough:.8});const r=rng(12);M.hole(c,[...Array(260)].flatMap(()=>G.ellipse(350+r()*440,-36+r()*60,2+r()*2,1.6+r()*1.6,8)),{color:'#b9606c',depth:2.4,rough:0,lip:'rgba(255,226,220,.8)'});
 // the raw lining of the pocket
 M.lines(c,[G.smooth(WALL,false)[0].map(([x,y])=>[x+5,y])],{color:'#b51f34',w:9,a:.85});glaze(c,280,-130,420,320,.1,.36)}}));
// periodontal probe: marks at 3, 6 and 8 mm, dark from 3 to 6; angled shank and a knurled handle
const pr=S.group({x:TIP[0],y:TIP[1],rot:ROT,px:0,py:0}),SHK=[[0,0],[0,-330],[10,-372],[60,-452],[150,-580],[280,-760]],PW=u=>u<.4?16+8*(u/.4):u<.52?24+26*((u-.4)/.12):50;
{const shaft=[[-7,3],[7,3],[10,-330],[-10,-330]],hand=G.strip(SHK.slice(1),u=>u<.12?20:u<.3?lerp(20,30,(u-.12)/.18):u<.42?lerp(30,52,(u-.3)/.12):52);
pr.add(S.paper([shaft,...hand],{color:'#dfe7f0',to:'#5d6d86',tex:.18,lift:18,thick:4,rough:.1,plies:0,px:0,py:0,res:1.5,paint:c=>{flood(c,lin(c,-10,0,60,-40,[[0,'#7f8ea5'],[.12,'#ffffff'],[.2,'#ccd6e2'],[.5,'#8a99b0'],[.8,'#e6ecf3'],[1,'#5e6d86']]));
 c.save();trace(c,[shaft]);c.clip();flood(c,lin(c,-10,0,10,0,[[0,'#7f8ea5'],[.3,'#ffffff'],[.55,'#ccd6e2'],[1,'#5e6d86']]));c.fillStyle=lin(c,-10,0,10,0,[[0,'#0a101c'],[.35,'#3c4a62'],[.6,'#1a2436'],[1,'#060a12']]);c.fillRect(-12,-6*MM,24,3*MM);c.fillStyle='#0f1626';for(const k of[3,6,8])c.fillRect(-12,-k*MM-2.5,24,5);c.restore();
 const K=G.smooth(SHK.slice(3),false)[0],N=nor(K);for(let i=3;i<K.length-2;i+=2)M.lines(c,[[[K[i][0]+N[i][0]*24,K[i][1]+N[i][1]*24],[K[i][0]-N[i][0]*24,K[i][1]-N[i][1]*24]]],{color:'#35425a',w:2.4,a:.5});M.foil(c,0,-800,320,480,{a:.3,angle:-50})}}))}
const p0={x:TIP[0]+Math.sin(rr)*520+120,y:TIP[1]-Math.cos(rr)*520-200},p1={x:TIP[0]+Math.sin(rr)*(PD+26),y:TIP[1]-Math.cos(rr)*(PD+26)};
pr.set(-9,p0).to(tF.had-.24,p1,.36,'out').to(tF.had+.16,{x:TIP[0],y:TIP[1]},Math.max(.24,tF.gum-tF.had-.14),'io').to(tF.gum+.06,{y:TIP[1]-7},.1,'out').to(tF.gum+.16,{y:TIP[1]},.3,'spring');PT.add(pr);S.sfx(tF.gum+.02,'tap',.8);S.sfx(tF.had-.1,'slide',.5);
// the depth, measured beside the probe: from the gum margin to its tip
const BX=372,bk=S.paper([[[MAR[0]+8,MAR[1]-5],[BX+6,MAR[1]-5],[BX+6,TIP[1]+5],[TIP[0]+14,TIP[1]+5],[TIP[0]+14,TIP[1]-5],[BX-5,TIP[1]-5],[BX-5,MAR[1]+5],[MAR[0]+8,MAR[1]+5]]],{color:BR[3],to:BR[1],tex:.16,lift:10,thick:3,rough:.2,plies:0,dir:'down',px:BX,py:MAR[1]});bk.set(-9,{wipe:0}).to(tF.gum-.12,{wipe:1},.28,'out');PT.add(bk);
// the reading, on a navy plate
const LX=300,LY=170,lab=S.group({x:LX,y:LY,px:0,py:0});
lab.add(S.paper(G.rrect(-142,-112,284,224,18),{color:'#1c2d5a',to:'#0c1532',lift:20,thick:6,rough:.4,plies:0,paint:c=>{flood(c,lin(c,-140,-112,140,112,[[0,'#34529a'],[.5,'#1d3162'],[1,'#0e1836']]));brassH(c,G.rect(-142,-112,284,7),-112,7,{lift:2});brassH(c,G.rect(-142,105,284,7),105,7,{lift:2})}}),
 S.text('\u2265 4 mm',{x:0,y:-38,size:84,weight:800,color:'#ffe08a',to:'#c98a2c',thick:5,lift:8,res:1.4}),S.text('gum pocket\nat the start',{x:0,y:50,size:40,weight:700,color:'enamel',lift:4,thick:1.5,ls:-.012,lh:1.08}));
lab.from(tF.gum-.04,{x:LX+80,s:.8,a:0},.36,'back');Pg.add(lab);
Pg.add(lightPass({w:1800,h:1160,z:40,r0:380,r1:900,dark:.36,warm:.1,px:90,py:-40,ink:'6,8,30'}));
Pg.set(-9,{x:1780}).to(tF.so-.02,{x:540},.52,'io').to(tF.so+.5,{s:1.03},1.9,'sine').to(B.b7.t0+.02,{x:1780},.56,'io');
S.sfx(tF.so-.02,'whoosh',.7);
}

// ===================== G (b7): the hole itself, in section, as big as the stage. clean, press, pack =====================
const tG={in:B.b7.t0+.02,rig:at('b7','right'),cle:at('b7','clean'),edg:at('b7','edges'),sto:at('b7','stop'),ble:at('b7','bleeding'),and:at('b7','and'),sea:at('b7','seal'),mta:at('b7','MTA')},outG=B.b8.t0+.5;
const Gg=S.group({x:540,y:960}).show(tG.in-.02).hide(outG);
{
const HW=150,FY=-44,FB=84,RY=x=>138+Math.pow(Math.max(0,Math.abs(x)-120)/440,2)*170,R0=RY(HW),wav=(y,s)=>6*Math.sin(y/37+s*2)+4*Math.sin(y/15+s); // half width of the hole, chamber floor, roof between the roots
const wallX=(y,s)=>s*(HW+wav(y,s)),wall=s=>{const p=[];for(let y=FY+8;y<=RY(HW)-6;y+=9)p.push([wallX(y,s),y]);return p};
const block=s=>{const top=[],bot=[];for(let x=HW+14;x<=800;x+=14)top.push([s*x,FY-10*Math.pow((x-HW)/600,1.6)*4+3*Math.sin(x/70)]);for(let x=800;x>=HW+8;x-=14)bot.push([s*x,RY(x)]);return[[s*(HW+2),FY+8],[s*(HW+6),FY+2],...top,...bot,...wall(s).reverse()]},BL=block(-1),BR2=block(1);
// the chamber: an open, dark hollow. Lit access walls at the sides, and the floor seen a little from above, with the two canal openings
Gg.add(S.paper(G.rect(-780,-560,1560,1140),{z:-120,color:'#1a1630',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,0,-420,0,FY-FB,[[0,'#0a0e22'],[.5,'#1c1830'],[1,'#33212a']]));
 // far wall, deep in shadow
 for(let k=0;k<4;k++){const p=[];for(let x=-620;x<=620;x+=20)p.push([x,-372+k*58+Math.pow(Math.abs(x)/620,2)*(70-k*12)+5*Math.sin(x/80+k)]);M.cut(c,[[...p,[620,FY-FB+10],[-620,FY-FB+10]]],{color:mix('#1c1c38','#3a2c3a',k/3),to:mix('#12122a','#241a28',k/3),lift:8,rough:.8,seed:k+2,rim:0})}
 flood(c,rad(c,0,FY-FB-90,40,520,[[0,'rgba(10,8,24,.55)'],[1,'rgba(10,8,24,0)']]));
 // the floor of the chamber, seen from above
 const far=[],FE=x=>FY-FB+16*Math.pow(Math.abs(x)/520,2);for(let x=-560;x<=560;x+=20)far.push([x,FE(x)]);const FLO=[[...far,[800,FY+14],[-800,FY+14]]];
 M.cut(c,FLO,{color:'#e2bd85',to:'#a9743f',lift:5,rough:.6,paint:q=>{flood(q,lin(q,-400,FY-FB,300,FY+10,[[0,'#f6e2b6'],[.5,'#dcb57a'],[1,'#b07a44']]));M.lines(q,[far.map(([x,y])=>[x,y+7])],{color:'#fff6df',w:5,a:.6});
  M.lines(q,[[[-336,FY-FB/2-2],[-240,FY-FB/2+4],[-150,FY-FB/2+2]],[[150,FY-FB/2+2],[240,FY-FB/2+4],[336,FY-FB/2-2]]],{color:'#6b4319',w:7,a:.5,taper:.3,emboss:.7});
  for(const s of[-1,1]){const x=s*352,y=FY-FB/2-4;M.hole(q,G.ellipse(x,y,82,27),{color:'#c79a5e',to:'#9a6a3a',depth:5,rough:.5,lip:'rgba(255,244,214,.85)'});M.hole(q,G.ellipse(x,y+2,58,19),{color:'#8a5730',to:'#5c3520',depth:6,rough:.5,lip:'rgba(255,232,190,.6)'});M.hole(q,G.ellipse(x,y+4,36,12),{color:'#2c120e',to:'#120608',depth:7,rough:.4,lip:'rgba(236,180,130,.45)'})}
  // far half of the rim of the hole
  M.hole(q,G.ellipse(0,FY-2,HW+16,50),{color:'#b98a58',to:'#8a5c36',depth:5,rough:1.4,lip:'rgba(255,240,206,.8)'})}});
 // inside the hole: its far wall, pale dentin in shade
 c.save();c.beginPath();c.ellipse(0,FY-2,HW+6,43,0,Math.PI,TAU);c.lineTo(HW+6,R0+60);c.lineTo(-HW-6,R0+60);c.closePath();c.clip();flood(c,lin(c,0,FY-46,0,R0+30,[[0,'#8a6240'],[.3,'#b58a58'],[1,'#6a4630']]));flood(c,lin(c,-HW,0,HW,0,[[0,'rgba(30,14,16,.55)'],[.3,'rgba(30,14,16,0)'],[.7,'rgba(30,14,16,0)'],[1,'rgba(30,14,16,.6)']]));for(let k=1;k<4;k++)M.lines(c,[[[-HW,FY-2+k*46],[0,FY+10+k*46],[HW,FY-2+k*46]]],{color:'#5c3a22',w:2,a:.35});c.restore();
 // access walls: lit dentin, left and right
 for(const s of[-1,1]){const w=[[s*800,-600],[s*404,-600],[s*424,-430],[s*452,-250],[s*486,FY-FB-10],[s*560,FY-FB+18],[s*800,FY-FB+30]];M.cut(c,[w],{color:s<0?'#f3dfb4':'#d9b47a',to:s<0?'#b98a52':'#8a5a30',lift:14,rough:.6,paint:q=>{flood(q,lin(q,s*420,0,s*760,0,[[0,s<0?'#fbeac2':'#e6c690'],[.4,s<0?'#dcb57a':'#b98a52'],[1,s<0?'#9c6936':'#6a4526']]));M.plies(q,[w],{n:3,step:16,first:.6,color:'#c9995a',to:'#f0d6a4',lift:5,rough:.7});flood(q,lin(q,0,-420,0,-200,[[0,'rgba(10,8,30,.6)'],[1,'rgba(10,8,30,0)']]))}})}
 c.fillStyle=lin(c,0,R0-40,0,R0+200,[[0,'#3b0f1c'],[1,'#14060d']]);c.fillRect(-HW-10,R0-10,2*HW+20,400)}}));
Gg.add(S.glow({x:-60,y:-300,r:380,color:'#ffe3a0',a:.3,z:-90}));
// red: what wells up out of the bone
const wel=sand(190,520,x=>-30*Math.exp(-((x/70)**2))+5*Math.sin(x/22)+120*Math.pow(clamp((Math.abs(x)-126)/60),2),81,{n:9,g0:3.4,g1:5.6}),wl=v=>v+520;wel.o.z=-40;wel.set(-9,{y:wl(FY-34)}).sway({y:7,period:1.05});
const boil=flowState({m:.7,y:FY-34});
Gg.add(wel,boil,S.dyn((c,t)=>{const dt=1/46,L=boil.get('y',t);for(let i=Math.floor((t-1.1)/dt);i<=t/dt;i++){const b=i*dt,u=t-b;if(u<0||H1(i,1)>boil.get('m',b))continue;const vx=(H1(i,2)-.5)*230,vy=-(170+H1(i,3)*260),x=(H1(i,4)-.5)*190+vx*u,y=L+14+vy*u+760*u*u;if(y>L+22&&u>.2)continue;grain(c,x,y,4+H1(i,5)*7,i,u*8)}},{z:-36}));
const spill=[-1,1].map(s=>{const n=S.paper(G.smooth([[0,2],[s*40,-11],[s*96,-15],[s*150,-10],[s*196,-13],[s*236,-6],[s*276,-3],[s*330,1.5],[s*276,4],[s*200,6],[s*90,7]]),{x:s*96,y:FY-8,z:14,color:'#cf2f3e',to:'#7d1226',lift:5,thick:4,rough:1.6,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,0,-16,0,8,[[0,'#ea5a5b'],[1,'#8c1529']]));const r=rng(s+5);for(let i=0;i<110;i++)bit(c,grainPts(r,s*r()*260,-13+r()*18,2+r()*4),RED[Math.floor(r()*4)],1.6)}});n.set(-9,{sx:.5}).to(tG.rig-.1,{sx:1},.7,'out').to(tG.ble-.06,{sx:.04},.5,'io').hide(tG.ble+.46);return n});
// bone under the roof, with the ligament between
const bt=x=>RY(x)+30+3*Math.sin(x/90),BN=(()=>{const p=[];for(let x=-790;x<=790;x+=10)p.push([x,bt(x)]);return[[...p,[790,620],[-790,620]]]})();
{const p=[],q=[];for(let x=-790;x<=790;x+=14){p.push([x,RY(x)-10]);q.unshift([x,bt(x)+12])}Gg.add(S.paper([[...p,...q]],{z:-14,color:'#e48a92',to:'#c96a78',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,grainy:false,paint:c=>{flood(c,lin(c,0,R0-10,0,R0+200,[[0,'#f2a6a6'],[.25,'#e48a92'],[1,'#c96a78']]));const a=[],b=[];for(let x=-790;x<=790;x+=14){a.push([x,RY(x)+5]);b.push([x,bt(x)-5])}M.lines(c,[a],{color:'#ffd9d2',w:3,a:.6});M.lines(c,[b],{color:'#b65a6a',w:2.4,a:.5})}}))}
// the wound in the ligament under the hole: red until the bleeding stops
const wound=S.paper(G.blob(0,R0+14,HW+18,22,{seed:4,amp:.12}),{z:-13,color:'#b51f34',to:'#7a1024',lift:0,shadow:0,thick:0,rim:0,rough:1.2,plies:0,grainy:false});wound.to(tG.ble-.02,{a:0},.4,'io').hide(tG.ble+.4);Gg.add(wound);
Gg.add(S.paper(BN,{z:-8,color:'bone',to:'#8a5f36',lift:16,thick:6,rough:1.3,plies:0,px:0,py:0,res:1,paint:c=>{flood(c,lin(c,-300,160,240,520,[[0,'#f3dba8'],[.5,'#d5ad70'],[1,'#8f6236']]));M.plies(c,BN,{n:3,step:11,color:'#e2c188',to:'#caa064',lift:5,rough:1.2});{const a=[];for(let x=-790;x<=790;x+=14)a.push([x,bt(x)+6]);M.lines(c,[a],{color:'#fff3d6',w:7,a:.8})}windows(c,foam({x0:-790,y0:190,x1:790,y1:600,seed:21,strut:11,tries:4200,size:(x,y)=>y<bt(x)+40?0:36+18*H1(Math.round(x),2)}),26,62)}}));

// the repair goes in from the bottom, layer on layer
const lay=[[R0+4,60,3],[R0-56,60,5],[R0-116,0,8]].map(([y1,h,sd],i)=>{const y0=i===2?FY+3:y1-h,f=noise1(sd),up=[],dn=[];for(let x=-184;x<=184;x+=8){up.push([x,y0+(i===2?1.4*Math.sin(x/40)+30*Math.pow(clamp((Math.abs(x)-150)/34),2):f(x/30)*9)]);dn.unshift([x,y1+(i?12:0)+f(x/34+9)*(i?6:2)])}return S.paper([[...up,...dn]],{z:-4+i*.4,color:'#eef1f2',to:'#9eabb8',tex:.35,lift:8,thick:4,rough:1,plies:0,px:0,py:y1,paint:c=>{mtaFlood(c,-190,y0-14,380,y1-y0+40,sd,520);M.lines(c,[up.map(([x,y])=>[x,y+7])],{color:'#ffffff',w:4,a:.7})}})});
const TT3=[tG.sea+.05,tG.sea+.05+(tG.mta-tG.sea-.07)*.5,tG.mta-.02],lump=TT3.map((u,i)=>{const o=G.blob(0,0,82,56,{seed:i+4,amp:.13}),n=S.paper(o,{z:-3,color:'#eef1f2',to:'#9eabb8',tex:.35,lift:14,thick:6,rough:1,plies:0,px:0,py:0,paint:c=>mtaFlood(c,-100,-70,200,140,i+21,110)});n.show(u-.2).set(-9,{y:FY-420,x:8-i*7,rot:i*40}).to(u-.2,{y:[R0-70,R0-126,FY-24][i]},.17,'in').hide(u-.02);return n});
{const cap=S.paper([[...Array(25)].map((_,i)=>{const a=Math.PI+i/24*Math.PI;return[Math.cos(a)*(HW+4),FY+2+Math.sin(a)*40]})],{z:-4.5,color:'#f6f8f6',to:'#b9c4ce',tex:.35,lift:3,thick:2,rough:.8,plies:0,px:0,py:FY,paint:c=>mtaFlood(c,-160,FY-44,320,50,31,90)});cap.show(TT3[2]-.035).set(-9,{sy:.3}).to(TT3[2]-.035,{sy:1},.12,'out');Gg.add(cap)}
lay.forEach((n,i)=>{n.show(TT3[i]-.035).set(-9,{sy:.4}).to(TT3[i]-.035,{sy:1.05},.09,'out').to(TT3[i]+.055,{sy:1},.24,'spring')});Gg.add(lay,lump);
// the two halves of the floor
const dent=S.paper([BL,BR2],{z:4,color:'#e2bd85',to:'#a9743f',lift:36,thick:12,rough:.5,plies:0,px:0,py:0,res:1.1,edge:'#6b3f1c',paint:c=>{
 flood(c,lin(c,-300,-150,280,360,[[0,'#f8e4b8'],[.5,'#e2bb80'],[1,'#a26d3a']]));
 for(const s of[-1,1]){const A=[],Q=[];for(let i=0;i<40;i++){const x=HW-40+i*17,l=[];for(let k=0;k<=12;k++){const u=k/12;l.push([s*(x+(x-HW)*.12*u+Math.sin(u*TAU)*6),lerp(FY-10,RY(x)+20,u)])}(i%2?A:Q).push(l)}M.lines(c,A,{color:'#7b4a1c',w:2.2,a:.24});M.lines(c,Q,{color:'#fffaf0',w:2.4,a:.24})}
 for(const O of[BL,BR2]){M.lines(c,[7,15,25].map(d=>O.slice(2,-2).filter(q=>q[1]>FY+40&&Math.abs(q[0])>HW+20).map(([x,y])=>[x,y-d])),{color:'#6b4319',w:2,a:.4});M.lines(c,[O.filter(q=>q[1]<FY+4).map(([x,y])=>[x,y+7]),O.filter(q=>q[1]<FY+4).map(([x,y])=>[x,y+17])],{color:'#fff8e2',w:7,a:.6})}
 for(const s of[-1,1])M.lines(c,[9,20,33].map(d=>wall(s).map(([x,y])=>[x+s*d,y])),{color:'#8a5a2c',w:2.4,a:.34,emboss:.8});
 for(const O of[BL,BR2])M.plies(c,[O],{n:4,step:13,first:.7,color:'#d3aa6c',to:'#f6e4bc',lift:5,rough:.8});
 flood(c,rad(c,-40,-120,260,860,[[0,'rgba(255,240,200,.1)'],[.4,'rgba(255,240,200,0)'],[1,'rgba(18,8,30,.6)']]))}});Gg.add(dent);
// torn, stained splinters along both walls, scraped away one after another
const pS=tG.cle-.02,pL2=Math.max(.6,tG.sto-.3-pS),N1=6,wt=(s,i)=>pS+pL2*(s<0?.02+.4*(i+.6)/N1:.56+.42*(i+.6)/N1);
for(const s of[-1,1]){const f=noise1(s+40),cut=[0,.13,.34,.47,.68,.83,1],E0=RY(HW)-FY-2,rag=y=>{const v=(y-FY)/E0;return 15+13*f(v*5+2)+11*f(v*13)+6*f(v*31)+(H1(Math.round(y/7),s+4)-.5)*9+13*Math.exp(-(((v-.02)/.07)**2))};
 for(let i=0;i<N1;i++){const a=FY+3+E0*cut[i],b=FY+3+E0*cut[i+1]+2,ym=(a+b)/2,q=[],w=[],ja=(H1(i,s+11)-.5)*14,jb=(H1(i+1,s+11)-.5)*14;for(let y=a;y<=b;y+=6.5)q.push([-s*rag(y),y-ym]);for(let y=b;y>=a;y-=14)w.push([s*(9+wallX(y,s)*s-wallX(ym,s)*s),y-ym]);
 const n=S.paper([[...q,[-s*2,b-ym+jb],...w,[-s*2,a-ym+ja]]],{x:wallX(ym,s),y:ym,z:8,color:'#c98a5c',to:'#5e0f1c',lift:9,thick:5,rough:1.6,plies:0,px:0,py:0,edge:'#5a1a1c',paint:c=>{flood(c,lin(c,-s*40,0,s*10,0,[[0,'#8c1f2c'],[.42,'#b9604a'],[.8,'#d9a76c'],[1,'#e2bb80']]));M.lines(c,[-.35,0,.3].map(k=>[[-s*46,(b-a)*k-5],[-s*14,(b-a)*k+3],[s*14,(b-a)*k-2]]),{color:'#5e2418',w:2,a:.45});for(let k=0;k<9;k++)bit(c,grainPts(rng(k+i*9+s),-s*(4+H1(k,i)*26),(H1(k,i+3)-.5)*(b-a),2+H1(k,5)*3),RED[k%4],1.4)}}),u=wt(s,i);
 n.to(u,{x:`+=${-s*(70+H1(i,8)*90)}`,y:`-=${90+H1(i,9)*90}`,rot:-s*(120+H1(i,7)*160)},.24,'out').to(u+.24,{y:'+=640',rot:`+=${-s*150}`},.5,'in').hide(u+.74);Gg.add(n)}}
// spoon excavator
const EX=[[0,8],[14,-14],[34,-58],[46,-120],[72,-230],[92,-360],[104,-560],[108,-800]],exc=S.group({z:30});
exc.add(S.paper([...G.strip(EX,u=>17+17*Math.pow(u,.7)),...G.tf(G.ellipse(0,0,31,24),{rot:-34})],{color:'#dfe7f0',to:'#5d6d86',tex:.18,lift:26,thick:6,rough:.1,plies:0,px:0,py:0,res:1.2,paint:c=>{flood(c,lin(c,-30,-10,130,-60,[[0,'#ffffff'],[.3,'#c3cedb'],[.55,'#f4f7fa'],[.8,'#8494ab'],[1,'#4d5c75']]));M.cut(c,G.tf(G.ellipse(0,0,31,24),{rot:-34}),{color:'#f6fafd',to:'#7e8ea6',lift:5,rough:0});M.hole(c,G.tf(G.ellipse(2,1,23,16),{rot:-34}),{color:'#b3c0d0',to:'#f2f6fa',depth:4,rough:0});for(const y of[-300,-312,-324,-336])M.lines(c,[[[60,y],[130,y+4]]],{color:'#3d4a60',w:4,a:.6})}}));
exc.set(-9,{x:-20,y:-620,rot:-8}).to(pS-.4,{x:-HW+34,y:FY-6,rot:-8},.36,'out').to(pS,{y:RY(HW)-20,x:-HW+30},pL2*.42,'io').to(pS+pL2*.44,{y:FY-40,x:0,rot:-14},pL2*.05,'out').to(pS+pL2*.5,{y:FY-4,x:HW-34,rot:-22},pL2*.06,'io').to(pS+pL2*.56,{y:RY(HW)-22,x:HW-30},pL2*.42,'io').to(pS+pL2+.01,{x:90,y:-760,rot:-6},.34,'in').hide(pS+pL2+.38);Gg.add(exc);
Gg.add(S.dyn((c,t)=>{const dt=1/60;for(let i=Math.floor((t-.8)/dt);i<=t/dt;i++){const b=i*dt,u=t-b;if(u<0||b<pS||b>pS+pL2||(b>pS+pL2*.43&&b<pS+pL2*.57))continue;const s=b<pS+pL2*.5?-1:1,x=exc.get('x',b)-s*0+-s*(80+H1(i,2)*250)*u,y=exc.get('y',b)-(140+H1(i,3)*300)*u+900*u*u;grain(c,x,y,3+H1(i,4)*6,i,u*10,['#fff0cf','#eacb8f','#fff8e6','#c98a5c'])}},{z:34}));
// cotton pellet in its pliers, pressed gently, soaking up the red
const pel=S.group({z:26}),LB=[...[...Array(12)].map((_,i)=>{const a=i/12*TAU+.2;return[Math.cos(a)*98,Math.sin(a)*86,46+6*H1(i,2),i]}),...[...Array(7)].map((_,i)=>{const a=i/7*TAU+.5;return[Math.cos(a)*56,Math.sin(a)*48,48+7*H1(i,3),i+12]}),[14,16,50,20],[-10,-12,52,21]],CB=[dense([...Array(156)].map((_,i)=>{const a=i/156*TAU,k=1+.055*Math.abs(Math.sin((a-.2)*6))-.02;return[Math.cos(a)*138*k,Math.sin(a)*124*k]}),6)],prong=(s,z)=>S.paper(G.strip([[s*10,-92],[s*22,-150],[s*40,-260],[s*52,-460],[s*58,-820]],u=>18+16*u),{z,color:'#d3dce7',to:'#56657e',tex:.18,lift:22,thick:5,rough:.1,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,s*30-24,0,s*30+34,0,[[0,'#7e8da5'],[.3,'#ffffff'],[.6,'#c2cdd9'],[1,'#5b6a83']]));for(let i=0;i<5;i++)M.lines(c,[[[s*4,-100-i*9],[s*34,-104-i*9]]],{color:'#3d4a60',w:3,a:.6})}});
pel.add(prong(-1,-4),S.paper(CB,{z:0,color:'#fffaf0',to:'#cfc3b2',tex:.5,lift:26,thick:8,rough:4,plies:0,px:0,py:128,paint:c=>{flood(c,rad(c,-40,-50,10,210,[[0,'#ffffff'],[.6,'#f3ead9'],[1,'#b9ab99']]));LB.forEach(([x,y,q,i])=>{const u=clamp((y+x*.5+90)/230);M.cut(c,G.blob(x,y,q,q*.9,{seed:i+3,amp:.07}),{color:mix('#fffefa','#f1e8d8',u),to:mix('#f3ebdc','#cdbfa9',u),lift:11,rough:1.4,rim:.45,sh:.2,tex:.5})});c.save();c.globalCompositeOperation='source-atop';flood(c,rad(c,-46,-56,20,230,[[0,'rgba(255,255,255,.34)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(70,44,40,.4)']]));c.restore()}}));
const soak=S.group({z:1,px:0,py:128}),SKC=(()=>{const v=createCanvas(640,560),q=v.getContext('2d');q.scale(2,2);q.translate(160,140);trace(q,CB);q.clip();q.fillStyle=lin(q,0,-20,0,130,[[0,'#f6bdb2'],[.3,'#e0606a'],[1,'#98182c']]);q.fillRect(-160,-140,320,280);LB.forEach(([x,y,a,i])=>{const u=clamp((y+30)/140);M.cut(q,G.blob(x,y,a,a*.9,{seed:i+3,amp:.07}),{color:mix('#f6b9ae','#cf4150',u),to:mix('#e07078','#96182c',u),lift:9,rough:1.4,rim:.45,sh:.26})});return v})();
soak.add(S.dyn((c,t)=>{const u=soak.get('m',t);if(u<=0)return;const L=lerp(150,2,u);for(const[d,al,sd]of[[0,.2,0],[15,.34,2],[31,.55,5],[48,1,9]]){c.save();c.globalAlpha*=al;c.beginPath();c.moveTo(-170,180);for(let x=-170;x<=170;x+=4)c.lineTo(x,L+d-13*Math.abs(Math.sin(x/31+sd))+7*Math.sin(x/15+sd*2)+4*Math.sin(x/6+sd));c.lineTo(170,180);c.closePath();c.clip();c.drawImage(SKC,-160,-140,320,280);c.restore()}}));
soak.set(-9,{m:0}).to(tG.ble-.02,{m:1},.42,'out');pel.add(soak,prong(1,4));
const pY=FY+52;pel.set(-9,{x:30,y:-900,rot:4}).to(tG.sto-.17,{x:0,y:FY-112,rot:0},.32,'soft').to(tG.ble-.17,{y:pY},.2,'io').to(tG.ble+.03,{y:pY+10},.2,'sine').to(tG.and-.05,{y:-900,x:40,rot:5},.3,'in').hide(tG.and+.27);
pel.kids[1].to(tG.ble-.02,{sx:1.07,sy:.9},.22,'out').to(tG.and-.05,{sx:1,sy:1},.2,'out');soak.to(tG.ble-.02,{sx:1.07,sy:.9},.22,'out').to(tG.and-.05,{sx:1,sy:1},.2,'out');Gg.add(pel);
wel.to(tG.cle-.3,{y:wl(FY+44)},.6,'io').to(tG.ble-.02,{y:wl(RY(HW)+6)},.3,'io').to(tG.ble+.34,{y:wl(RY(HW)+70)},.3,'io');boil.to(tG.cle-.3,{m:.42,y:FY+44},.6,'io').to(tG.ble-.1,{m:0},.1);
// plugger packs the pale cement
const plu=S.group({z:28});plu.add(S.paper([[[-52,0],[52,0],[50,-20],[30,-58],[24,-150],[34,-330],[44,-800],[-44,-800],[-34,-330],[-24,-150],[-30,-58],[-50,-20]]],{color:'#dfe7f0',to:'#5d6d86',tex:.18,lift:24,thick:6,rough:.1,plies:0,px:0,py:0,res:1.1,paint:c=>{flood(c,lin(c,-46,0,46,0,[[0,'#76869e'],[.26,'#ffffff'],[.46,'#dbe3ec'],[.7,'#8c9cb3'],[.86,'#c9d3df'],[1,'#4d5c75']]));for(let k=0;k<4;k++)M.lines(c,[[[-60,-190-k*13],[60,-186-k*13]]],{color:'#35425a',w:5,a:.55});M.lines(c,[[[-60,-7],[60,-7]]],{color:'#ffffff',w:4,a:.8})}}));
plu.set(-9,{y:-760});{const lv=[R0-56,R0-116,FY];TT3.forEach((u,i)=>{plu.to(u-.17,{y:lv[i]-8},.15,'in').to(u-.02,{y:lv[i]+5},.07,'out');if(i<2)plu.to(u+.07,{y:lv[i]-250},.1,'io')})}plu.to(tG.mta+.24,{y:FY+1},.1,'sine').to(tG.mta+.4,{y:-820},.4,'in').hide(tG.mta+.84);Gg.add(plu);
// flush with the floor: a line of light runs across
Gg.add(S.dyn((c,t)=>{const u=clamp((t-tG.mta-.55)/.55);if(u<=0||u>=1)return;const x=lerp(-420,420,E.io?E.io(u):u);c.globalCompositeOperation='screen';c.fillStyle=lin(c,x-150,0,x+150,0,[[0,'rgba(255,244,200,0)'],[.5,`rgba(255,244,200,${.9*Math.sin(u*Math.PI)})`],[1,'rgba(255,244,200,0)']]);c.fillRect(x-150,FY-4,300,9);c.globalCompositeOperation='source-over'},{z:18}));
Gg.add(lightPass({z:40,r0:300,r1:780,dark:.52,warm:.12,py:-140,ink:'16,8,34'}));
Gg.set(-9,{x:-700}).to(tG.in,{x:540},.56,'io').to(tG.rig-.1,{s:1.05},.7,'io').to(tG.cle+.2,{s:1.02},2,'sine').to(TT3[2]-.02,{y:964},.06,'out').to(TT3[2]+.05,{y:960},.4,'spring').to(tG.mta+.3,{s:1},.9,'io');
S.sfx(tG.in,'whoosh',.7);S.sfx(pS+.05,'tear',.6);S.sfx(pS+pL2*.58,'tear',.6);S.sfx(tG.ble,'thud',.4);TT3.forEach((u,i)=>S.sfx(u,'tap',.7+.15*i));
}

// ===================== H (b8): the guide's page on time of repair; under it the dog studies behind it, and the human trial that is not there =====================
const tH={in:B.b8.t0-.2,imm:at('b8','immediate'),fav:at('b8','favorable'),but:at('b8','but'),cas:at('b8','case'),spe:at('b8','speed'),res:at('b8','rests'),mai:at('b8','mainly'),dog:at('b8','dog'),not:at('b8','not'),hum:at('b8','human'),tri:at('b8','trials')},outH=B.b9.t0+.55;
const Hg=S.group({x:540,y:960}).show(tH.in-.02).hide(outH);
// a small lower molar cut open, for the guide's rows: 0 = hole sealed, 1 = hole left open, 2 = open and bleeding into the bone
const miniMolar=(c,x,y,k,st)=>{c.save();c.translate(x,y);c.scale(k,k);
 const crest=[];for(let X=-330;X<=330;X+=20)crest.push([X,24+5*Math.sin(X/60)]);M.cut(c,[[...crest,[360,330],[-360,330]]],{color:'#d9b47a',to:'#a87a45',lift:3,rough:.6});
 M.hole(c,[[-150,150],[-60,120],[40,150],[-30,210]].map(([a,b],i)=>G.blob(a*.6,b+40,30,24,{seed:i+2,amp:.2})[0]).concat([G.blob(-300,150,26,30,{seed:7})[0],G.blob(300,170,24,30,{seed:8})[0]]),{color:'#9a6234',to:'#6e3a22',depth:3,rough:.4});
 for(const q of[L_OUT,R_OUT])M.lines(c,[dense(path(q),9,false).filter(p=>p[1]>26)],{color:'#e48a92',w:16,a:1});
 // chamber and hole
 const CH=[...path(L_PUL),...L_RAG.slice(1),...R_RAG.slice().reverse(),...path(R_PUL).slice().reverse()];trace(c,[CH]);c.fillStyle=st?'#3a1a20':'#f6ecd6';c.fill();
 if(st===0){M.cut(c,[[...L_RAG.map(([a,b])=>[a-6,b]),...R_RAG.slice().reverse().map(([a,b])=>[a+6,b])]],{color:'#ffffff',to:'#b4c0cc',lift:3,rough:.3});M.lines(c,[[[-170,-110],[170,-110]],[[-176,-70],[176,-70]]],{color:'#b09a72',w:6,a:.5})}
 if(st===2){trace(c,[[...L_RAG.map(([a,b])=>[a-6,b]),...R_RAG.slice().reverse().map(([a,b])=>[a+6,b])]]);c.fillStyle='#c4303f';c.fill();M.cut(c,[JAW.saddle(60,22,250,5)],{color:'#d8303c',to:'#8c1529',lift:3,rough:.9});M.cut(c,G.blob(0,-52,120,30,{seed:3,amp:.2}),{color:'#d8303c',to:'#8c1529',lift:2,rough:.9})}
 for(const[H,o]of[[LH,L_OUT],[RH,R_OUT]]){M.cut(c,[H],{color:'#f1dcae',to:'#c79a5e',lift:5,rough:.3});const en=dense(path(o),8,false).filter(p=>p[1]<-28);M.lines(c,[en],{color:'#ffffff',w:44,a:1});M.lines(c,[en],{color:'#d9c8a6',w:5,a:.7})}
 c.save();trace(c,[LH,RH]);c.clip();for(const cl of[L_CAN,R_CAN])M.lines(c,[G.smooth(cl,false)[0]],{color:st?'#8a3a34':'#f3a064',w:26,a:1});c.restore();
 c.restore()};
{
const NV=['#3a5a99','#223a6c','#111c3c'];
// the wall: the navy panelling of the display case, gold rails
Hg.add(S.paper(G.rect(-760,-560,1520,1140),{z:-60,color:NV[1],to:NV[2],lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,res:.7,px:0,py:0,paint:c=>{flood(c,lin(c,-500,-400,400,460,[[0,NV[0]],[.4,NV[1]],[1,NV[2]]]));
 for(let i=-4;i<=4;i++){M.hole(c,G.rrect(i*176-76,-330,152,700,10),{color:'#27417a',to:'#15234a',depth:6,rough:.4,lip:'rgba(170,196,255,.35)'});M.lines(c,[[[i*176-56,-310],[i*176-56,350]],[[i*176+56,-310],[i*176+56,350]]],{color:'#0a1330',w:2,a:.4})}
 brassH(c,G.rect(-760,-352,1520,10),-352,10);brassH(c,G.rect(-760,366,1520,8),366,8)}}));
Hg.add(S.glow({x:0,y:-60,r:760,color:'#9db8ff',a:.2,z:-58}));
// ---- the page ----
const TW=980,TH=704,top=S.group({z:0,px:0,py:-346});
const slab=S.paper(G.rrect(-TW/2,-346,TW,TH+8,26),{z:4,color:'#f3ead8',to:'#c9b797',lift:26,thick:16,rough:.9,plies:0,px:0,py:0,res:1.15,edge:'#8f7a5c',paint:c=>{flood(c,lin(c,-400,-346,380,360,[[0,'#fffaf0'],[.5,'#f0e5cf'],[1,'#c8b594']]));M.plies(c,G.rrect(-TW/2,-346,TW,TH+8,26),{n:2,step:14,color:'#e9dcc2',to:'#fbf4e4',lift:5,rough:.8});
 // header: whose page this is
 M.cut(c,G.rrect(-452,-330,118,48,10),{color:'#24407c',to:'#111d42',lift:4,rough:.3});c.fillStyle='#fff3d0';c.font=font(36,800);c.textAlign='center';c.textBaseline='alphabetic';c.fillText('AAE',-393,-293);
 c.fillStyle='#5a4a40';c.font=font(36,700);c.textAlign='left';c.fillText('Perforation: prognosis',-318,-293);
 carve(c,'Time of repair',-452,-218,68,{al:'left',color:'#2a1e1c',to:'#4d3a30',depth:4,lip:'rgba(255,255,255,.95)',w:800});
 M.lines(c,[[[-452,-200],[452,-200]]],{color:'#8a6a48',w:4,a:.7});M.lines(c,[[[-452,-280],[452,-280]]],{color:'#8a6a48',w:1.6,a:.4})}});top.add(slab);
const ROWS=[['Favorable','Immediate repair','#5fb573','#1f6a3e'],['Questionable','Delayed repair','#f3bf4d','#a86c18'],['Unfavorable','No repair, or gross extrusion','#e2565f','#8f1c32']];
const rows2=ROWS.map(([a,b,c0,c1],i)=>{const y=-186+i*176,h=162,n=S.paper(G.rrect(-452,y,904,h,20),{z:16,color:c0,to:c1,tex:.4,lift:16,thick:10,rough:.5,plies:0,px:0,py:y+h/2,res:1.15,paint:c=>{flood(c,lin(c,-446,y,200,y+h*1.6,[[0,mix(c0,'#ffffff',.42)],[.4,mix(c0,'#ffffff',.14)],[1,c0]]));M.plies(c,G.rrect(-452,y,904,h,20),{n:2,step:8,color:mix(c0,c1,.18),to:mix(c0,'#ffffff',.24),lift:4,rough:.4});
 // the tooth of this row, on its own tile
 const tx=-366,ty=y+h/2;M.cut(c,G.rrect(tx-72,ty-70,144,140,18),{color:'#1d3162',to:'#0e1836',lift:6,rough:.3});c.save();trace(c,G.rrect(tx-68,ty-66,136,132,15));c.clip();miniMolar(c,tx,ty+12,.2,i);
 if(i===1){M.cut(c,G.ellipse(tx+38,ty+34,27),{color:'#fffdf4',to:'#dccaa4',lift:5,rough:0});M.lines(c,[[[tx+38,ty+34],[tx+38,ty+16]],[[tx+38,ty+34],[tx+51,ty+41]]],{color:'#33200a',w:5,a:1,taper:1,emboss:.2});for(let k=0;k<12;k++){const q=k/12*TAU;M.lines(c,[[[tx+38+Math.cos(q)*21,ty+34+Math.sin(q)*21],[tx+38+Math.cos(q)*24.5,ty+34+Math.sin(q)*24.5]]],{color:'#8a5a2c',w:2.4,a:.9})}}c.restore();
 const ink=mix(c1,'#000000',i===1?.62:.5);carve(c,a,-276,ty-8,60,{al:'left',color:ink,to:mix(ink,c1,.3),depth:4,lip:'rgba(255,255,255,.6)',w:800});
 let z=62;while(z>40&&textW(b,z,700,-.02)>712)z-=2;c.fillStyle='rgba(255,255,255,.5)';putText(c,b,-274,ty+55,z,700,-.02);c.fillStyle=ink;putText(c,b,-275,ty+53.5,z,700,-.02)}});return n});top.add(rows2);
const med=S.group({x:352,y:-146,z:34}),MD=[...Array(56)].map((_,i)=>{const a=i/56*TAU,r=i%2?74:68;return[Math.cos(a)*r,Math.sin(a)*r]});med.add(S.paper([MD],{color:'#e9b34f',to:'#a4681c',tex:.18,lift:22,thick:7,rough:.2,plies:0,px:0,py:0,res:1.3,paint:c=>{flood(c,rad(c,-24,-28,5,106,[[0,'#fff3c4'],[.45,'#f0bf55'],[1,'#a4681c']]));M.hole(c,G.ellipse(0,0,54),{color:'#d99b34',to:'#f6d179',depth:5,rough:.2,lip:'rgba(255,250,224,.9)'});M.cut(c,G.strip([[-29,2],[-9,23],[30,-24]],18),{color:'#2f8a50',to:'#14512f',lift:6,rough:.3})}}));top.add(med);
Hg.add(top);
// ---- two plates under the page ----
const PS=.6,PY0=122,PHH=234,PWW=488,plate=(x,paint)=>{const g=S.group({x,y:0,px:0,py:PY0+PHH/2});g.add(S.paper(G.rrect(-PWW/2,PY0,PWW,PHH,16),{color:'#1c2d5a',to:'#0c1532',lift:22,thick:8,rough:.4,plies:0,px:0,py:PY0+PHH/2,paint:c=>{flood(c,lin(c,-200,PY0,200,PY0+PHH,[[0,'#3a5a99'],[.5,'#1d3162'],[1,'#0e1836']]));brassH(c,G.rrect(-PWW/2+7,PY0+7,PWW-14,PHH-14,11),PY0+7,PHH-14,{lift:2});M.cut(c,G.rrect(-PWW/2+12,PY0+12,PWW-24,PHH-24,8),{color:'#223a70',to:'#0c1532',lift:0,rough:.3,paint:q=>{q.fillStyle=rad(q,-40,PY0+90,10,330,[[0,'#3c5c9c'],[.6,'#1a2b58'],[1,'#0b1330']]);q.fillRect(-300,PY0,600,PHH)}});M.hole(c,G.rrect(-PWW/2+12,PY0+12,PWW-24,PHH-24,8),{color:'rgba(0,0,0,0)',depth:8,rough:.2,lip:'rgba(255,240,190,.5)'});paint&&paint(c)}}));return g};
// the dog's two-rooted lower premolar, cut open: root filled, the hole in the furcation sealed with a pale plug (Pitt Ford's model)
const DT='M0 -150 C10 -150 18 -128 30 -104 C38 -110 46 -108 50 -96 C56 -80 66 -62 72 -44 C76 -30 70 -22 66 -10 C70 20 74 70 70 120 C68 146 56 156 50 140 C42 110 36 70 26 40 C20 20 12 8 0 6 C-12 8 -20 20 -26 40 C-36 70 -42 110 -50 140 C-56 156 -68 146 -70 120 C-74 70 -70 20 -66 -10 C-70 -22 -76 -30 -72 -44 C-66 -62 -56 -80 -50 -96 C-46 -108 -38 -110 -30 -104 C-18 -128 -10 -150 0 -150Z';
const dogTooth=(c,x,y,k)=>{c.save();c.translate(x,y);c.scale(k,k);const o=G.svg(DT),cr=[clipHalf(o[0],0,1,-34)],crest=[];for(let X=-130;X<=130;X+=10)crest.push([X,-4+4*Math.sin(X/30)]);
 M.cut(c,[[...crest,[130,160],[-130,160]]],{color:'#f1d9a6',to:'#b98a52',lift:4,rough:.8});M.hole(c,[[-104,50],[-100,112],[0,74],[4,128],[102,48],[98,110]].map(([a,b],i)=>G.blob(a,b,15+i%3*3,13+i%2*4,{seed:i+2,amp:.2})[0]),{color:'#9a6234',to:'#6e3a22',depth:4,rough:.5,lip:'rgba(255,240,206,.7)'});
 M.cut(c,[[...crest.map(([X,Y])=>[X,Y-16-8*Math.cos(X/24)]),...crest.slice().reverse()]],{color:'#f2a6a6',to:'#c96a78',lift:3,rough:.6});
 M.lines(c,[dense(o[0],5).filter(p=>p[1]>-4)],{color:'#e48a92',w:9,a:1});
 M.cut(c,o,{color:'#f3dfb4',to:'#c79a5e',lift:6,rough:.4});M.cut(c,cr,{color:'#ffffff',to:'#e2d3b4',lift:3,rough:.4,rim:1.2});M.cut(c,G.svg('M0 -112 C10 -106 22 -84 32 -62 C40 -46 50 -40 44 -34 L-44 -34 C-50 -40 -40 -46 -32 -62 C-22 -84 -10 -106 0 -112Z'),{color:'#f6ecd4',to:'#e6d2a8',lift:1,rough:.4});
 M.hole(c,G.svg('M0 -92 C14 -80 26 -62 28 -44 C28 -34 22 -30 16 -28 L-16 -28 C-22 -30 -28 -34 -28 -44 C-26 -62 -14 -80 0 -92Z'),{color:'#fbf3e0',to:'#d9c8a4',depth:3,rough:.3});
 for(const s of[-1,1])M.cut(c,G.strip([[s*17,-30],[s*30,10],[s*46,70],[s*56,128]],u=>12-7*u),{color:'#f3a064',to:'#b3541f',lift:2,rough:.3});
 M.hole(c,[[[-11,-30],[11,-30],[13,9],[-13,9]]],{color:'#6b2a20',depth:3,rough:.3});M.cut(c,[[[-9,-29],[9,-29],[11,8],[-11,8]]],{color:'#ffffff',to:'#aab7c4',lift:3,rough:.3});c.restore()};
const pD=plate(-256,c=>dogTooth(c,-140,PY0+126,.64)),pH=plate(256);
// the same space for a human trial: a pale paper cut-out of a molar, a dashed gold edge, nothing in it
const HO=(()=>{const a=dense(path(L_OUT),6,false),b=dense(path(R_OUT),6,false);return G.tf([[...a,...b.reverse(),...G.smooth([[92,-222],[50,-206],[0,-212],[-50,-206],[-92,-224]],false)[0].slice(1,-1)]],{y:PY0+100,s:.225})})();
const cutout=S.paper(HO,{color:'#fbf4e2',to:'#e6d8ba',lift:12,thick:4,rough:.6,plies:0,grainy:false,px:0,py:PY0+116,paint:c=>{flood(c,lin(c,-100,PY0+30,100,PY0+230,[[0,'#fffdf4'],[1,'#e2d3b2']]));c.save();c.setLineDash([13,10]);c.lineWidth=4.5;c.lineJoin='round';c.strokeStyle='#c98d32';trace(c,G.offset(HO,-8));c.stroke();c.restore()}});pH.add(cutout);
// the beagle, head and shoulders
const dg=S.group({x:76,y:PY0+PHH-12+300,s:.63,px:0,py:-300}),DS=(d,c0,c1,o,pt,np=3)=>{const sh=typeof d==='string'?G.svg(d):d,n=S.paper(sh,{color:c0,to:c1,lift:14,thick:6,rough:.7,plies:0,px:0,py:0,res:1.3,...o,paint:c=>{const b=G.bbox(sh);flood(c,lin(c,b.x,b.y,b.x+b.w*.7,b.y+b.h,[[0,mix(c0,'#ffffff',.22)],[.45,c0],[1,c1]]));M.plies(c,sh,{n:np,step:13,first:.8,color:mix(c0,c1,.25),to:mix(c0,'#ffffff',.18),lift:6,rough:1});pt&&pt(c,b)}});return n};
const bust=DS('M-62 -500 C-96 -452 -150 -404 -196 -300 L186 -300 C178 -360 150 -420 108 -458 L70 -520Z','#a9693a','#5a3322',{},c=>{M.cut(c,G.svg('M-66 -510 C-100 -452 -156 -400 -206 -290 L-92 -290 C-84 -350 -60 -400 -34 -450Z'),{color:'#4a2f28',to:'#241517',lift:7,rough:1.4});M.cut(c,G.svg('M40 -470 C70 -440 96 -400 108 -350 C112 -326 110 -306 104 -290 L-6 -290 C-4 -340 10 -400 40 -470Z'),{color:'#fff3dc',to:'#cdb597',lift:7,rough:1.4})});
const head=S.group({px:0,py:-520});
head.add(DS('M-64 -574 C-54 -612 0 -628 46 -622 C84 -616 104 -598 110 -566 C134 -560 170 -556 190 -540 C206 -524 206 -492 194 -474 C176 -448 140 -438 112 -442 C84 -436 40 -450 0 -468 C-40 -490 -70 -530 -64 -574Z','#b9713d','#6f3f26',{},c=>{M.cut(c,G.svg('M64 -640 C60 -606 72 -580 104 -556 C88 -526 84 -480 100 -430 L240 -430 L240 -566 C180 -572 130 -566 112 -574 C100 -590 88 -612 92 -640Z'),{color:'#fff4df',to:'#d6bf9f',lift:7,rough:1});M.lines(c,[[[200,-486],[168,-472],[136,-476],[110,-460]]],{color:'#5a3626',w:6,a:.8,taper:.5});for(const[x,y]of[[152,-500],[140,-492],[162,-490],[130,-502]])M.hole(c,G.ellipse(x,y,3.6),{color:'#6a4a36',depth:2,rough:0});M.cut(c,G.svg('M168 -548 C196 -552 216 -538 212 -518 C204 -504 178 -506 170 -520Z'),{color:'#3a2a30',to:'#0c080c',lift:7,rough:.3});M.lines(c,[[[180,-539],[194,-538]]],{color:'#ffffff',w:5,a:.7});M.hole(c,G.ellipse(80,-556,17,16),{color:'#fff1d8',to:'#c79a68',depth:4,rough:.2});M.cut(c,G.ellipse(83,-555,12.6),{color:'#4a2716',to:'#140a08',lift:3,rough:0});M.cut(c,G.ellipse(87,-560,4.2),{color:'#ffffff',lift:1,rough:0});M.lines(c,[[[54,-582],[76,-588],[98,-580]]],{color:'#4a2716',w:7,a:.7,taper:.7})}),
 DS('M-20 -606 C-62 -606 -96 -560 -104 -500 C-110 -450 -94 -398 -58 -392 C-22 -390 6 -430 16 -484 C24 -530 22 -590 -20 -606Z','#7d4629','#3d2018',{px:-14,py:-596,lift:20},c=>{M.cut(c,G.svg('M-22 -590 C-52 -584 -78 -548 -86 -500 C-90 -464 -80 -426 -58 -414 C-70 -450 -66 -500 -52 -540 C-44 -562 -34 -580 -22 -590Z'),{color:'#a05c36',to:'#6a3a22',lift:4,rough:1})},2));
head.kids[1].sway({rot:2,period:2.2});
const col=S.paper(G.strip([[-74,-440],[-30,-410],[40,-398],[104,-414]],34),{color:'#c43a45',to:'#741426',lift:10,thick:4,rough:.4,plies:0,paint:c=>{M.lines(c,[[[-74,-430],[-30,-400],[40,-388],[104,-404]],[[-74,-450],[-30,-420],[40,-408],[104,-424]]],{color:'#ffd6c0',w:3,a:.6});for(let i=0;i<5;i++)M.cut(c,G.ellipse(-52+i*36,-424+13*Math.sin(i*.9),6),{color:'#ffe9ae',to:'#a86b1c',lift:3,rough:0})}}),dtag=S.paper(G.ellipse(66,-368,25),{color:'#f8d274',to:'#a86b1c',tex:.16,lift:10,thick:4,rough:.1,plies:0,px:62,py:-396,paint:c=>{flood(c,rad(c,58,-376,3,34,[[0,'#fff6cf'],[.6,'#e9b34f'],[1,'#a86b1c']]))}});dtag.sway({rot:7,period:1.3});
dg.add(bust,col,dtag,head);pD.add(dg);
// the lower rail of the frame runs in front of the dog's shoulders
pD.add(S.paper(G.rrect(-PWW/2+2,PY0+PHH-20,PWW-4,20,8),{color:'#1c2d5a',to:'#0c1532',lift:6,thick:3,rough:.3,plies:0,paint:c=>{flood(c,lin(c,0,PY0+PHH-20,0,PY0+PHH,[[0,'#16254c'],[1,'#0c1532']]));brassH(c,G.rect(-PWW/2+9,PY0+PHH-19,PWW-18,6),PY0+PHH-19,6,{lift:1})}}));
const tgD=S.tag('Dog studies',{x:0,y:PY0-17,size:44,color:'gold',lift:14}),tgH=S.tag('No human trials',{x:0,y:PY0-17,size:44,color:'cream',lift:14});pD.add(tgD);pH.add(tgH);
Hg.add(pD,pH);
const lpH=lightPass({x:540,y:960,r0:360,r1:820,dark:.42,warm:.08,px:-40,py:-40,ink:'6,8,30'});lpH.show(tH.in+.1).hide(outH).from(tH.in+.1,{a:0},.4,'sine');
// moves: the page comes up, the line that matters steps forward
Hg.set(-9,{y:1900}).to(tH.in,{y:960},.5,'soft');
S.sfx(tH.in,'slide',.8);S.sfx(tH.in+.42,'thud',.8);
rows2.forEach((n,i)=>n.from(tH.in+.3+i*.09,{x:760+i*60},.42,'soft'));
rows2[0].to(tH.imm-.05,{s:1.045},.32,'back').to(tH.but+.1,{s:1},.5,'io');for(const n of[rows2[1],rows2[2]])n.to(tH.imm-.05,{shade:.3},.35,'out').to(tH.but+.2,{shade:0},.6,'io');
med.set(-9,{s:0,rot:-60}).to(tH.fav-.08,{s:1.1,rot:0},.26,'back').to(tH.fav+.2,{s:1},.3,'spring');S.sfx(tH.fav+.05,'thud',.8);S.sfx(tH.imm,'slide',.5);
Hg.to(tH.imm-.1,{s:1.02},1.6,'sine').to(tH.but-.1,{s:1},.5,'io');
// 'but': the page moves up and makes room for what stands behind it
const tP=tH.but-.02;top.to(tP,{s:PS,y:6},.6,'io');S.sfx(tH.but,'whoosh',.7);
for(const[p,i]of[[pD,0],[pH,1]]){p.set(-9,{y:520}).to(tP+.16+i*.1,{y:0},.5,'soft');p.kids[0].set(-9,{shade:.5})}S.sfx(tP+.6,'thud',.6);
// the dog plate is dark until its name is spoken
for(const n of[bust,col,dtag,...head.kids])n.set(-9,{shade:.6}).to(tH.dog-.12,{shade:0},.2,'out');pD.kids[0].to(tH.dog-.12,{shade:0},.2,'out');
head.to(tH.dog-.02,{rot:-3.4,y:5},.12,'out').to(tH.dog+.12,{rot:0,y:0},.7,'spring');pD.to(tH.dog-.1,{s:1.03},.14,'out').to(tH.dog+.04,{s:1},.5,'spring');
tgD.from(tH.dog-.04,{s:.3,a:0},.3,'back');S.sfx(tH.dog-.1,'pop',.7);
// the other plate lights up on 'not': only the cut-out
pH.kids[0].to(tH.not-.04,{shade:0},.2,'out');cutout.from(tH.not,{y:'-=60',rot:-8,a:0},.34,'back').sway({rot:1.2,period:3.6});pH.to(tH.not-.02,{s:1.03},.14,'out').to(tH.not+.12,{s:1},.5,'spring');
tgH.from(tH.hum-.1,{s:.3,a:0},.3,'back');S.sfx(tH.not,'pop',.7);S.sfx(tH.hum-.06,'pop',.6);
}

// ===================== I (b9): the molar of the first shot, repaired. The forceps let go, the bone fills in, and the recall films land =====================
const tI={in:B.b9.t0-.18,flo:at('b9','floor'),isn:at('b9',"isn't"),aut:at('b9','automatic'),ext:at('b9','extraction'),hea:at('b9','healed'),stl:at('b9','still'),chk:at('b9','checking'),yrs:at('b9','years')};
const Ig=S.group({x:540,y:960}).show(tI.in-.02);
{
const Z=.56,TX=-44,CY=-204,KZ=Z/.86,LG=98;
Ig.add(S.paper(G.rect(-900,-900,1800,1700),{z:-90,color:'#1c2d5a',to:'#0a1230',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,px:0,py:0,res:.5,paint:c=>flood(c,rad(c,-40,-240,60,900,[[0,'#6a8ad0'],[.3,'#34529a'],[.65,'#16254c'],[1,'#080e24']]))}));
const TG=S.group({px:TX,py:CY+150*Z}),T9=S.group({x:TX,y:CY,px:0,py:0,s:Z});TG.add(T9);Ig.add(TG);
T9.add(JAW.nb(1),JAW.nb(-1),JAW.gum(1),JAW.gum(-1));
// what is left of the lesion under the plug, then sound bone in its place
T9.add(S.paper([G.offset([JAW.DEF],20)[0]],{z:-16,color:'#5c1a2a',to:'#22070f',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,px:0,py:0,paint:c=>{flood(c,rad(c,0,190,10,170,[[0,'#a03043'],[1,'#3a0c1a']]));const q=rng(5);for(let i=0;i<260;i++)bit(c,grainPts(q,(q()*2-1)*130,60+q()*250,3+q()*4),mix(RED[2],RED[4],q()),1.6)}}));
const sick=S.paper([JAW.BONE,JAW.DEF],{color:'bone',lift:16,thick:5,rough:1.2,plies:0,paint:c=>JAW.bonePaint(c),res:.95,px:0,py:0,z:-10}),well=S.paper([JAW.BONE],{color:'bone',lift:16,thick:5,rough:1.2,plies:0,paint:c=>JAW.bonePaint(c,true),res:.95,px:0,py:0,z:-9}),gw=S.glow({x:0,y:190,r:260,color:'#ffdc8e',a:0,z:-7});
T9.add(sick,well,gw);well.set(-9,{a:0}).to(tI.hea-.04,{a:1},.5,'io');gw.to(tI.hea,{a:.7},.35,'out').to(tI.hea+.5,{a:0},.9,'sine');S.sfx(tI.hea+.1,'pop',.6);
// chamber closed with a core, the hole with its plug, the canals filled
repaired(T9);
// the section sits in a navy frame, on the ledge the films will stand on
for(const[x0,w,e]of[[-1400,1400-356+TX,-356+TX-8],[TX+374,1000,TX+374]])TG.add(S.paper(G.rect(x0,-900,w,1500),{color:'#1c2d5a',to:'#0c1532',lift:16,thick:6,rough:.3,plies:0,res:.7,paint:c=>{flood(c,lin(c,-500,-400,500,300,[[0,'#34529a'],[.5,'#1d3162'],[1,'#0e1836']]));brassV(c,G.rect(e,-900,8,1500),e+4,8,{lift:2})}}));
const ledge=S.paper(G.rect(-760,LG,1520,620),{color:'#1c2d5a',to:'#0c1532',lift:18,thick:8,rough:.3,plies:0,px:0,py:LG,paint:c=>{flood(c,lin(c,0,LG,0,LG+300,[[0,'#2c4684'],[.2,'#1a2b58'],[1,'#0b1330']]));brassH(c,G.rect(-760,LG,1520,9),LG,9,{lift:2})}});Ig.add(ledge);
// first the tooth fills the picture; when the films are due it moves up and makes room
{const u=tI.stl-.56;TG.set(-9,{s:1.3,y:92}).to(u,{s:1,y:0},.5,'io');ledge.set(-9,{y:172}).to(u,{y:0},.5,'io');S.sfx(u,'slide',.5)}
Ig.add(lightPass({z:20,r0:380,r1:900,dark:.4,warm:.08,py:-80,ink:'6,8,30'}));
// the forceps let go
const cL=claw(1),cR=claw(-1);for(const[f,s]of[[cL,1],[cR,-1]]){f.o.z=60;f.set(-9,{x:TX+s*-232*KZ,y:CY-34*KZ,s:.9*KZ,rot:s*1}).to(tI.isn-.04,{x:TX+s*-318*KZ,rot:s*13},.26,'back').to(tI.aut,{x:TX+s*-420*KZ,y:CY-80*KZ,rot:s*9},.4,'io').to(tI.ext-.06,{x:s*-960,y:CY-420,rot:s*34},.5,'in').hide(tI.ext+.46)}
TG.add(cL,cR);S.sfx(tI.isn,'snip',.9);S.sfx(tI.ext,'whoosh',.6);
// three recall films of the same tooth: root filled, plug in the floor, bone between the roots
const FW=312,FH=204,TO9=(()=>{const a=dense(path(L_OUT),6,false),b=dense(path(R_OUT),6,false);return[[...a,...b.reverse(),...G.smooth([[92,-222],[50,-206],[0,-212],[-50,-206],[-92,-224]],false)[0].slice(1,-1)]]})(),filmPaint=(k)=>c=>{const X=-FW/2,Y=-FH/2;flood(c,lin(c,X,Y,X+FW,Y+FH,[[0,'#f4f6fa'],[1,'#c4ccd8']]));c.save();trace(c,G.rrect(X+9,Y+9,FW-18,FH-18,10));c.clip();flood(c,lin(c,0,Y,0,Y+FH,[[0,'#04070e'],[1,'#0a1220']]));
 const K=.285;c.translate(0,-16);c.scale(K,K);c.lineJoin='round';c.lineCap='round';
 // jaw bone: grey, with its lattice
 const cr=[];for(let x=-600;x<=600;x+=20)cr.push([x,22+6*Math.sin(x/70)]);trace(c,[[...cr,[600,460],[-600,460]]]);c.fillStyle=lin(c,0,20,0,440,[[0,'#5d7088'],[1,'#74879e']]);c.fill();
 const q=rng(40+k);for(let i=0;i<340;i++){const x=(q()*2-1)*560,y=44+q()*400;c.fillStyle=q()<.55?'rgba(10,18,32,.42)':'rgba(190,208,226,.22)';c.beginPath();c.ellipse(x,y,9+q()*17,7+q()*12,q()*3,0,TAU);c.fill()}
 // ligament space: one thin dark line round the roots; then the tooth
 c.save();c.beginPath();c.rect(-700,26,1400,600);c.clip();trace(c,TO9);c.strokeStyle='rgba(8,14,26,.9)';c.lineWidth=17;c.stroke();c.strokeStyle='rgba(214,226,238,.5)';c.lineWidth=4;trace(c,G.offset(TO9,13));c.stroke();c.restore();
 trace(c,TO9);c.fillStyle=lin(c,0,-240,0,520,[[0,'#b9c8d8'],[.4,'#a4b5c8'],[1,'#8ea1b8']]);c.fill();
 c.save();trace(c,TO9);c.clip();c.beginPath();c.rect(-400,-300,800,272);c.clip();trace(c,TO9);c.strokeStyle='rgba(236,243,250,.9)';c.lineWidth=84;c.stroke();c.restore();
 // crown restoration, root fillings and the plug: the brightest things on the film
 c.fillStyle='#ffffff';trace(c,[[...path(L_PUL).map(([x,y])=>[x-18,y]),[-30,-22],[30,-22],...path(R_PUL).slice().reverse().map(([x,y])=>[x+18,y])]]);c.fill();trace(c,[[[-150,-236],[150,-236],[132,-180],[-132,-180]]]);c.fill();
 trace(c,[...G.strip(L_CAN,u=>24-13*u),...G.strip(R_CAN,u=>24-13*u)]);c.fill();trace(c,[[...L_RAG.map(([x,y])=>[x-9,y]),...R_RAG.slice().reverse().map(([x,y])=>[x+9,y])]]);c.fill();
 c.setTransform&&0;c.restore();c.save();trace(c,G.rrect(X+9,Y+9,FW-18,FH-18,10));c.clip();flood(c,lin(c,X,Y,X+FW*.8,Y+FH,[[0,'rgba(200,226,255,.18)'],[.3,'rgba(200,226,255,0)'],[1,'rgba(4,8,18,.3)']]));c.restore()};
['5 years','10 years','14 years'].forEach((s,k)=>{const x=(k-1)*336,u=[tI.stl-.10,tI.chk-.10,tI.yrs-.12][k],f=S.group({x,y:218,px:0,py:0,z:30+k,rot:[-1.2,.5,1.1][k]});f.add(S.paper(G.rrect(-FW/2,-FH/2,FW,FH,16),{color:'#eef2f7',to:'#b9c3d1',tex:.18,lift:24,thick:5,rough:.2,plies:0,px:0,py:0,res:1.5,paint:filmPaint(k)}),S.tag(s,{x:0,y:FH/2+2,size:38,color:'gold',lift:10,z:4}));f.from(u,{y:900},.40,'soft').to(u+.4,{s:1.03},.08,'out').to(u+.48,{s:1},.16,'io');S.sfx(u+.3,'tap',.7);Ig.add(f)});
// what to carry to the chair
const tagI=(x,y,ln,u,s)=>{const W=Math.max(...ln.map(q=>measure(q,40,700)))+48,H=ln.length*50+40,g=S.group({x,y:-420,px:0,py:0,z:34});g.add(S.paper(G.strip([[0,-260],[3,-90],[0,y+420-H/2+4]],5),{color:'#e9b34f',to:'#8a5716',lift:8,thick:1.5,rough:0,plies:0}),S.paper([[[-W/2+18,y+420-H/2-14],[W/2-18,y+420-H/2-14],[W/2,y+420-H/2+6],[W/2,y+420+H/2],[-W/2,y+420+H/2],[-W/2,y+420-H/2+6]]],{color:'#fff8ea',to:'#dccba8',tex:.4,lift:26,thick:6,rough:.8,plies:0,res:1.2,paint:c=>{const Y=y+420;flood(c,lin(c,-W/2,Y-H/2,W/2,Y+H/2,[[0,'#ffffff'],[1,'#e2d2b2']]));M.lines(c,[[[-W/2+9,Y-H/2+10],[-W/2+9,Y+H/2-9],[W/2-9,Y+H/2-9],[W/2-9,Y-H/2+10]]],{color:'#c98d32',w:3,a:.7});M.cut(c,G.ellipse(0,Y-H/2+3,11),{color:'#f8d274',to:'#8a5716',lift:3,rough:0});M.hole(c,G.ellipse(0,Y-H/2+3,5),{color:'#3a2208',depth:2,rough:0});c.font=font(40,700);c.textAlign='center';c.fillStyle='#2a1a30';ln.forEach((q,i)=>c.fillText(q,0,Y-H/2+57+i*50))}}));g.from(u,{y:-1050},.42,'soft').set(-9,{rot:0}).to(u+.24,{rot:s*5},.16,'out').to(u+.4,{rot:0},1.1,'spring');S.sfx(u+.3,'tap',.7);Ig.add(g);return g};
tagI(-390,-236,['Seal it','right away'],tI.ext+.1,1);tagI(356,-212,['> 3 mm or','gum pocket:','more relapse'],tI.stl-.12,-1);

Ig.set(-9,{y:-80}).to(tI.in,{y:972},.46,'soft').to(tI.in+.46,{y:960},.24,'io');S.sfx(tI.in,'slide',.8);S.sfx(tI.in+.42,'thud',.9);
}
};
