// Hole in the floor. The tooth's own hollow is an hourglass: chamber on top, the hole as its neck, the bone between the roots below.
// Red grains = contamination and disease. Pale plug = the repair. Brass = time. Sets A to H are eight different pictures; each covers the one before it.
module.exports=(S,T)=>{
const {K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font,createCanvas,trace}=T,M=require('../kit2/material.js'),TAU=Math.PI*2;
const B=S.B,at=S.at.bind(S);
S.world('house');S.opts.backdrop=[4,1,0];S.opts.frame=false;
{const k=S.nodes.length;S.dust({n:9,color:'tan'});S.nodes.slice(k).forEach(q=>q.o.order=-60)}
S.headline('b1',{text:'Through the floor.\nTooth lost?',sub:'What repair studies found, out to 14 years'});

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
  O.forEach((q,i)=>{const n=near(PU,q),dx=q[0]-n[0],dy=q[1]-n[1],d=Math.hypot(dx,dy);if(d<16)return;const am=d*.05*(q[0]>0?1:-1)*(q[1]<0?1.4:.7),l=[];for(let k=0;k<=9;k++){const u=.05+k/9*.88,w=Math.sin(u*TAU)*am;l.push([n[0]+dx*u-dy/d*w,n[1]+dy*u+dx/d*w])}(i%2?A:Q).push(l)});
  M.lines(c,A,{color:'#7b4a1c',w:1.1,a:.42});M.lines(c,Q,{color:'#fffaf0',w:1.1,a:.55});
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

// ===================== A (b1): the molar is the hourglass =====================
const tA={thr:at('b1','through'),flo:at('b1','floor'),too:at('b1','tooth'),lost:at('b1','lost')},outA=B.b2.t0+.5;
const A=S.group({x:540,y:958}).hide(outA);
{
const HOL=G.svg('M-46 26 L48 26 C54 62 92 78 112 132 C142 214 96 314 -2 313 C-98 312 -140 210 -112 132 C-92 78 -52 62 -46 26Z')[0];
const crestY=x=>18+5*Math.sin(x/90)-14*Math.exp(-(((Math.abs(x)-345)/50)**2)),BONE=(()=>{const p=[];for(let x=-660;x<=660;x+=12)p.push([x,crestY(x)]);return[...p,[660,560],[-660,560]]})();
const sock=[L_OUT,R_OUT].map(q=>G.offset([dense([...path(q)],6)],9)[0]);
const bonePaint=c=>{
 flood(c,lin(c,-300,20,200,540,[[0,'#f1d9a6'],[.5,'#ddb77a'],[1,'#a97a45']]));
 const O=[dense(path(L_OUT),8,false),dense(path(R_OUT),8,false)].flat(),dist=(x,y)=>{const q=near(O,[x,y]);return Math.hypot(q[0]-x,q[1]-y)},big=[path(L_OUT),path(R_OUT)];
 const cr=k=>{const p=[];for(let x=-660;x<=660;x+=14)p.push([x,crestY(x)+k+4*Math.sin(x/47+k)]);return p};
 [15,32].forEach((k,i)=>M.cut(c,[[...cr(k),[700,640],[-700,640]]],{color:mix('#e9cc93','#d3aa6b',i*.6),to:mix('#c99d60','#a87a45',i*.6),lift:5,rough:1.2,seed:i+3}));
 M.lines(c,[8,24,44].map(cr),{color:'#7d5426',w:1.2,a:.4,emboss:.6});
 windows(c,foam({x0:-660,y0:62,x1:660,y1:460,seed:11,strut:10,tries:5200,size:(x,y)=>{if(inside(big,x,y)||Math.hypot(x*1.04,y-190)<152)return 0;const d=dist(x,y);return d<22?0:26+Math.min(44,d*.34)+(y>300?8:0)}}));
 for(const s of sock){M.lines(c,[G.offset([s],9)[0]],{color:'#fff0c8',w:7,a:.75});M.hole(c,[s],{color:'#5b2a22',to:'#30141a',depth:9,rough:.4,lip:'rgba(255,238,200,.8)'});const q=dense(s,9);M.lines(c,q.map((v,i)=>{const a=q[(i-1+q.length)%q.length],z=q[(i+1)%q.length],l=Math.hypot(z[0]-a[0],z[1]-a[1])||1;return[[v[0],v[1]],[v[0]+(z[1]-a[1])/l*10,v[1]-(z[0]-a[0])/l*10+4]]}),{color:'#d98f78',w:1.6,a:.7})}
 [34,22,11].forEach((d,i)=>M.hole(c,[G.offset([HOL],d)[0]],{color:['#c39157','#9a6234','#6e3a22'][i],to:['#a87440','#7c4826','#54281a'][i],depth:8,rough:1.2,seed:i+2,lip:'rgba(255,232,190,.6)'}));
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
const dA=x=>58*Math.exp(-((x/50)**2)),dB=x=>Math.pow(Math.abs(x)/120,1.6)*52;
const sA=sand(200,170,dA,3),sB=sand(150,210,dB,5);sA.set(-9,{y:-24});sB.set(-9,{y:398});A.add(sA,sB);
const fl=flowState({m:.72,sx:17,y:216});A.add(fl);
A.add(stream(fl,{y0:-34,r:8,rate:80,spread:34}));
// the level falls above and rises below
sA.to(-1,{y:-14},tA.flo+1,'lin').to(tA.flo,{y:34},outA-tA.flo,'sine');sB.to(-1,{y:380},tA.flo+1,'lin').to(tA.flo,{y:322},outA-tA.flo,'sine');
fl.to(-1,{y:196},tA.flo+1,'lin').to(tA.flo,{m:1,sx:27},.35,'out').to(tA.flo+.01,{y:140},outA-tA.flo,'sine');
const bone=S.paper([BONE,HOL],{color:'bone',lift:16,thick:5,rough:1.2,plies:0,paint:bonePaint,res:1,px:0,py:0,z:-6});A.add(bone);
A.add(lining(28,10,'#8c5a36','#5f3522',10),lining(14,5,'#bd8c55','#8f6137',9));
A.add(S.dyn(c=>{c.lineCap='round';for(const[x,y,r,a0,a1,w,a]of[[0,190,97,2.55,3.75,9,.3],[0,190,97,3.95,4.12,9,.3],[0,190,84,2.75,3.3,4,.2]]){c.strokeStyle=`rgba(255,244,230,${a})`;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a0,a1);c.stroke()}}));
const T1=S.group({px:0,py:330});T1.add(heroTooth());A.add(T1);
// the bur: a ruby and steel round bur, still turning in the hole
const bur=S.group({x:2,y:14}),RB=41;
bur.add(S.paper([[[-13,-24],[13,-24],[11,-130],[15,-190],[15,-520],[-15,-520],[-15,-190],[-11,-130]]],{color:'#c4cfdc',tex:.2,lift:16,thick:3,rough:.2,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,-15,0,15,0,[[0,'#8796ab'],[.28,'#ffffff'],[.5,'#cfd9e5'],[.8,'#6d7c94'],[1,'#9aa8bb']]));for(const y of[-150,-160,-196,-300,-312,-324])M.lines(c,[[[-16,y],[16,y+2]]],{color:'#3d4a60',w:2,a:.6});M.cut(c,G.rect(-16,-300,32,24),{color:'#d9a33c',to:'#8c5a1c',lift:2,rough:0})}}),
 S.paper(G.ellipse(0,0,RB),{color:'#b9c5d3',tex:.2,lift:14,thick:3,rough:.3,plies:0,px:0,py:0,paint:c=>flood(c,rad(c,-14,-18,4,RB*1.5,[[0,'#ffffff'],[.3,'#d5deea'],[.7,'#8291a8'],[1,'#46536d']]))}),
 S.dyn((c,t)=>{c.save();c.beginPath();c.arc(0,0,RB-1.5,0,7);c.clip();const on=bur.get('m',t);for(let i=0;i<9;i++){const u=((i/9+on*3.1)%1),x=(u*2-1)*RB*1.02,w=Math.sqrt(Math.max(0,1-(x/RB)**2));c.lineWidth=2+5*w;c.strokeStyle='rgba(28,38,60,.72)';c.beginPath();for(let k=0;k<=10;k++){const v=k/10*2-1,X=x+Math.sin(v*1.5)*9;c[k?'lineTo':'moveTo'](X,v*RB)}c.stroke();c.lineWidth=1.6;c.strokeStyle='rgba(255,255,255,.8)';c.beginPath();for(let k=0;k<=10;k++){const v=k/10*2-1,X=x+3.4+Math.sin(v*1.5)*9;c[k?'lineTo':'moveTo'](X,v*RB)}c.stroke()}c.restore()}));
bur.set(-9,{m:0}).to(-1,{m:14},tA.flo+1.6,'lin').to(-1,{y:20},tA.thr+.8,'lin').to(tA.thr,{y:-14},.12,'out').to(tA.thr+.12,{y:62},.16,'in').to(tA.flo-.02,{y:-560},.6,'in').hide(tA.flo+.62).sway({x:1.6,rot:.35,period:.083});
A.add(bur);
S.sfx(.05,'tick',.5);S.sfx(tA.thr+.24,'thud',.9);S.sfx(tA.flo,'drop',.7);
// it breaks through: the tooth jolts, a flake of floor falls
T1.to(tA.thr+.2,{rot:-1.6,y:7},.07,'out').to(tA.thr+.27,{rot:0,y:0},.7,'spring');
[[-16,[[-17,-5],[-4,-9],[15,-6],[19,3],[2,8],[-13,6]],30],[19,[[-11,-10],[6,-12],[13,1],[4,10],[-9,7]],-40],[2,[[-8,-5],[9,-7],[11,4],[-5,7]],70]].forEach(([x,sh,r],i)=>{const q=S.paper([sh],{x,y:56,color:'#ead2a0',to:'#a87a44',lift:7,thick:4,rough:.8,plies:0});q.show(tA.thr+.22+i*.03).to(tA.thr+.22+i*.03,{y:214+i*8,x:x*3.2,rot:r*5},.42,'in').to(tA.thr+.66+i*.03,{y:'+=26'},1.6,'out').hide(tA.lost+.2);A.add(q)});
// sparks of dentin thrown up while it cuts
A.add(S.dyn((c,t)=>{const dt=1/26;for(let i=Math.floor((t-.7)/dt);i<=t/dt;i++){const b=i*dt,u=t-b;if(b>tA.flo+.05||u<0)continue;const q=H1(i,1)>.5?1:-1,vx=q*(120+H1(i,2)*230),vy=-(260+H1(i,3)*330),x=q*34+vx*u,y=-32+vy*u+900*u*u;if(y>-24&&u>.1)continue;c.save();c.globalAlpha*=clamp((.7-u)*4);grain(c,x,y,4+H1(i,4)*5,i,u*9,['#fff0cf','#eacb8f','#fff8e6','#d3a765']);c.restore()}}));
// brass frame and plinth
A.add(S.paper(G.rect(-700,352,1400,190),{z:4,color:'#1c2438',to:'#0f1626',lift:14,rough:.6,plies:0,paint:c=>{flood(c,lin(c,0,350,0,440,[[0,'#2a2a3c'],[1,'#111828']]));for(let i=0;i<9;i++)M.lines(c,[[[-700,372+i*12],[-200,368+i*12+Math.sin(i)*5],[240,374+i*12],[700,370+i*12]]],{color:'#b98a45',w:1.4,a:.3})}}));
const pL=brassPost(590,{x:-392,y:26,z:22,w:42,notches:14}),pR=brassPost(590,{x:392,y:26,z:22,w:42,notches:14}),pT=brassPlate(900,46,{y:-290,z:26}),pB=brassPlate(980,52,{y:337,z:28});A.add(pL,pR,pB,pT);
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
const toothInk=(c,kind,x,y,s,rot,{dim=0,red=false,socket=true,lift=5,rich=false}={})=>{const o=G.tf(G.svg(MT[kind]),{x,y,s,rot}),cr=G.tf([clipHalf(G.svg(MT[kind])[0],0,1,-1)],{x,y,s,rot}),q=(a,b)=>mix(red?mix(a,'#c72f3f',red===true?.72:red):a,'#2b4285',dim*(b||1));
 if(socket)M.hole(c,G.offset(o,3.4*s),{color:'#4a2018',to:'#1f0c12',depth:5*s,rough:.4,lip:'rgba(255,232,190,.7)'});
 M.cut(c,o,{color:q('#e8c88e'),to:q('#a9743f'),lift:lift*s,rough:.4});M.cut(c,cr,{color:q('#fffaf0'),to:q('#d9c5a2'),lift:2.6*s,rough:.4,rim:1.2});
 if(rich){M.plies(c,[clipHalf(G.svg(MT[kind])[0],0,-1,-1)],{n:2,step:3,first:1,color:q('#edd09a'),to:q('#f8e6bf'),lift:1.6,rough:.3});M.plies(c,[clipHalf(G.svg(MT[kind])[0],0,1,-1)],{n:2,step:3.4,first:1,color:q('#fffdf6'),to:q('#ffffff'),lift:1.6,rough:.3})}
 const L=(p,w,a)=>M.lines(c,G.tf(p,{x,y,s,rot}),{color:q('#7d5a34'),w:w*s,a,taper:.6,emboss:.7});
 if(kind==='mol'||kind==='tri')L([[[-7,-48],[-4,-36],[-9,-24]],[[9,-48],[7,-36],[11,-25]]],2.4,.6);else if(kind==='pre')L([[[0,-50],[1,-38],[-2,-28]]],2.4,.6);else L([[[-7,-46],[-8,-30],[-6,-16]],[[7,-46],[8,-30],[6,-16]]],1.8,.4);
 L([[[-10,8],[-12,26],[-10,46]]],1.6,.35)};

// ===================== B (b2): fifty-five perforated teeth in five terraces =====================
const tB={in:B.b2.t0-.12,perf:at('b2','perforations'),one:at('b2','one'),five:at('b2','five'),pul:at('b2','pulled'),hop:at('b2','hopeless')},outB=B.b3.t0+.42;
const Bg=S.group({x:540,y:960}).show(tB.in-.02).hide(outB);
{
const ROW=[[-258,.6,.84,83,-14],[-178,.44,.89,86,14],[-95,.28,.95,89,-14],[-9,.12,1.01,92,14],[80,0,1.08,94,0]],PULL=[[2,8],[5,10],[1,4,7],[3,9],[0,5,8]]; // 2+2+3+2+3 = 12 of 55
const bow=x=>-50*(x/540)**2,spot=(i,j)=>{const[y,,s,p,dx]=ROW[i],x=(j-5)*p+dx;return{x,y:y+bow(x),s:s*(j===5&&i===2?1:.94+H1(i*11+j,5)*.12),rot:-9*(x/540)+(H1(i*11+j,6)-.5)*7,kind:KINDS[(j*3+i*4)%11]}};
// apse: pleats fanning out from the light
const apse=S.paper(G.rect(-680,-460,1360,560),{z:-150,color:'#22345c',to:'#121b34',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{flood(c,rad(c,0,-120,30,760,[[0,'#f0c56a'],[.22,'#b98138'],[.5,'#4d4152'],[1,'#141d38']]));for(let k=0;k<5;k++){const r0=760-k*132,p=[];for(let i=0;i<=44;i++){const a=Math.PI+i/44*Math.PI;p.push([Math.cos(a)*(r0+(i%2?0:26)),-60+Math.sin(a)*(r0+(i%2?0:26))*.86])}M.cut(c,[[...p,[r0,120],[-r0,120]]],{color:mix('#1c2a4e','#d9a24a',Math.pow(k/4,1.3)),to:mix('#111a33','#8a5c2c',k/4),lift:10,rough:1,paint:q=>{const g=[];for(let i=0;i<=44;i++){const a=Math.PI+i/44*Math.PI;g.push([[Math.cos(a)*90,-60+Math.sin(a)*78],[Math.cos(a)*r0*1.05,-60+Math.sin(a)*r0*.9]])}M.lines(q,g,{color:'#0c1226',w:3,a:.3,emboss:.35})}})}}});apse.set(-9,{y:820}).to(tB.in,{y:0},.46,'soft');
Bg.add(apse,S.glow({x:0,y:-250,r:430,color:'#ffd27e',a:.55,z:-120}).from(tB.in+.2,{a:0},.4,'sine'));
const seat=[],fly=S.group({z:52}),rows=ROW.map(([y,k,s],i)=>{
 const g=S.group({z:-60+i*17}),crest=[];for(let x=-690;x<=690;x+=10){let d=1e9;for(let j=0;j<11;j++)d=Math.min(d,Math.abs(x-spot(i,j).x));crest.push([x,y+bow(x)+6*s-11*s*(1-Math.exp(-((d/(27*s))**4)))])}
 const body=[[...crest,[690,520],[-690,520]]],tint=v=>mix(v,'#1f3168',k);
 g.add(S.paper(body,{color:tint('#e4c38a'),to:tint('#9a6c3c'),lift:26,thick:6,rough:.8,plies:0,px:0,py:0,paint:c=>{
  flood(c,lin(c,0,y-50,60,y+130,[[0,tint('#f0d6a2')],[.5,tint('#cfa066')],[1,tint('#6d4526')]]));
  const T0=[...Array(11)].map((_,j)=>spot(i,j));
  const pores=foam({x0:-690,y0:y+20+-50,x1:690,y1:i<4?y+150:460,seed:30+i,strut:i<4?5:7,tries:i<4?2600:5200,size:(X,Y)=>{if(Y<y+bow(X)+34*s)return 0;let d=1e9;for(const t of T0)d=Math.min(d,Math.abs(X-t.x-(Y-t.y)*-Math.tan(t.rot*Math.PI/180)));return d<31*s&&Y<y+bow(X)+92*s?0:18+12*H1(Math.round(X),3)+Math.max(0,Math.min(30,(Y-y-110)*.16))}}).map(q=>q.o);M.hole(c,pores,{color:tint('#8a5829'),to:tint('#5c371b'),depth:4.4,rough:.4,lip:'rgba(255,236,196,.55)'});
  // gum collar along the crest
  const low=crest.map(([x,Y],n)=>[x,Y+21*s+3*Math.sin(x/19)]).reverse();M.cut(c,[[...crest,...low]],{color:tint('#ee9a9b'),to:tint('#b04a5a'),lift:4,rough:.6,rim:1.2});
  T0.forEach((t,j)=>{if(PULL[i].includes(j)){const o=G.tf(G.svg(MT[t.kind]),{x:t.x,y:t.y,s:t.s,rot:t.rot}),low=[clipHalf(G.offset(o,3.4*s)[0],0,-1,-(t.y-2*s))];M.hole(c,low,{color:'#5a1420',to:'#16060d',depth:10*s,rough:.5,lip:'rgba(255,226,190,.85)'})}else M.hole(c,G.offset(G.tf(G.svg(MT[t.kind]),{x:t.x,y:t.y,s:t.s,rot:t.rot}),3.4*s),{color:'#4a2018',to:'#1f0c12',depth:5*s,rough:.4,lip:'rgba(255,232,190,.7)'})});
  c.save();c.globalCompositeOperation='source-atop';flood(c,lin(c,-600,0,600,0,[[0,'rgba(8,12,36,.62)'],[.24,'rgba(8,12,36,0)'],[.76,'rgba(8,12,36,0)'],[1,'rgba(8,12,36,.62)']]));c.restore()}}));
 const keep=[...Array(11)].map((_,j)=>j).filter(j=>!PULL[i].includes(j)).map(j=>spot(i,j));g.add(S.paper(keep.flatMap(t=>G.tf(G.svg(MT[t.kind]),{x:t.x,y:t.y,s:t.s,rot:t.rot})),{color:tint('#e8c88e'),lift:7,thick:3,rough:.4,plies:0,px:0,py:0,paint:c=>{for(const t of keep)toothInk(c,t.kind,t.x,t.y,t.s,t.rot,{dim:k*.62,socket:false,lift:0});c.save();c.globalCompositeOperation='source-atop';flood(c,lin(c,-600,0,600,0,[[0,'rgba(8,12,36,.5)'],[.24,'rgba(8,12,36,0)'],[.76,'rgba(8,12,36,0)'],[1,'rgba(8,12,36,.5)']]));c.restore()}}));
 // the perforations: a red spot on every root, wiped on from left to right
 const spots=[...Array(11)].map((_,j)=>{const t=spot(i,j),[a,b]=PERF[t.kind],r=t.rot*Math.PI/180;return[t.x+(a*Math.cos(r)-b*Math.sin(r))*t.s,t.y+(a*Math.sin(r)+b*Math.cos(r))*t.s,t.s,j]}),dots=js=>S.paper(js.flatMap(([x,yy,q,j])=>G.blob(x,yy,7.4*q,7.8*q,{seed:j+3,amp:.22})),{color:'#d8303c',to:'#8e1426',lift:3,thick:1.5,rough:.3,plies:0,rim:.9});
 const d1=dots(spots.filter(q=>!PULL[i].includes(q[3])));d1.o.dir='right';d1.set(-9,{wipe:0}).to(tB.perf-.1+i*.05,{wipe:1},.55,'sine');
 for(const j of PULL[i]){const t=spot(i,j),mk=(red,o={})=>S.paper(G.svg(MT[t.kind]),{x:0,y:0,color:'dentin',lift:6,thick:3,rough:.4,plies:0,px:0,py:0,res:red?2.3:1.3,...o,paint:c=>toothInk(c,t.kind,0,0,1,0,{dim:red?0:k*.62,red,socket:false,rich:red})}),sg=S.group({x:t.x,y:t.y,rot:t.rot,s:t.s}),a=mk(false),b=mk(true,{a:0}),dot=S.paper(G.blob(...PERF[t.kind],7.4,7.8,{seed:j+3,amp:.22}),{color:'#d8303c',to:'#8e1426',lift:2,thick:1,rough:.3,plies:0});dot.set(-9,{s:0}).to(tB.perf-.05+i*.05+j*.045,{s:1},.25,'back');sg.add(a,b,dot);g.add(sg);seat.push({sg,b,t,i,j,k})}
 g.add(d1);if(i<4)g.set(-9,{shade:0});return g});
Bg.add(...rows);
// front ledge with the count cut into it
const LED=(()=>{const p=[];for(let x=-690;x<=690;x+=14)p.push([x,172-30*(x/540)**2+5*Math.sin(x/70)]);return[[...p,[690,520],[-690,520]]]})(),SZ=158,wN=textW('12 of 55',SZ),wL=Math.max(textW('judged hopeless,',45,700),textW('extracted',45,700)),x0=-(wN+44+wL)/2;
const ledge=S.paper(LED,{z:44,color:'#d9b57a',to:'#8d6236',lift:40,thick:9,rough:1.2,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,0,150,40,440,[[0,'#f3dcaa'],[.4,'#dcb67c'],[1,'#7a4f2b']]));for(const[d,v]of[[16,'#e9cb93'],[31,'#deba80']])M.cut(c,[LED[0].map(([x,y])=>[x,y>500?y:y+d])],{color:v,to:mix(v,'#8a5a2c',.5),lift:6,rough:1.3});
 windows(c,foam({x0:-690,y0:205,x1:690,y1:430,seed:51,strut:7,tries:2600,size:(X,Y)=>{const b=X>x0-40&&X<-x0+30&&Y<346;return b||Y<222-30*(X/540)**2?0:24+Math.min(30,Math.abs(Math.abs(X)+x0)*.1)}}),18,60);
 carve(c,'12 of 55',x0,324,SZ,{al:'left',color:'#8a1526',to:'#c2303e',depth:10});for(const[l,y]of[['judged hopeless,',268],['extracted',320]]){c.font=font(45,700);c.textAlign='left';c.fillStyle='rgba(255,246,220,.75)';c.fillText(l,x0+wN+45,y+2);c.fillStyle='#3a1a14';c.fillText(l,x0+wN+44,y)}
 c.save();c.globalCompositeOperation='source-atop';flood(c,lin(c,-600,0,600,0,[[0,'rgba(20,10,30,.6)'],[.2,'rgba(20,10,30,0)'],[.8,'rgba(20,10,30,0)'],[1,'rgba(20,10,30,.6)']]));c.restore()}});
Bg.add(ledge,lightPass({z:46,y:-40,py:-150,r0:300,r1:720,dark:.42,warm:.1}).from(tB.in+.1,{a:0},.5,'sine'),fly);
// moves
rows.forEach((g,i)=>g.set(-9,{y:900}).to(tB.in+.06+i*.07,{y:0},.6,'soft'));
ledge.set(-9,{y:420}).to(tB.five-.34,{y:0},.6,'soft');S.sfx(tB.in,'slide',.8);S.sfx(tB.in+.4,'thud',.5);S.sfx(tB.five-.02,'thud',.8);S.sfx(tB.perf,'tick',.4);
seat.forEach(({sg,b,t,i,j,k},n)=>{const u=tB.one+n*.035,p=tB.pul-.08+((n*5)%12)*.05,r=H1(n,1)>.5?1:-1;b.to(u,{a:1},.16,'out');sg.to(u,{y:t.y-16,s:t.s*1.1},.3,'back');sg.to(p,{y:t.y-150,rot:t.rot+r*16},.2,'out').hide(p+.2);
 const f=S.paper(G.svg(MT[t.kind]),{color:'dentin',lift:26,thick:4,rough:.4,plies:0,px:0,py:0,res:2.3,paint:c=>toothInk(c,t.kind,0,0,1,0,{red:true,socket:false,rich:true})}),X=t.x*1.25+(H1(n,2)-.5)*260;f.show(p+.2).set(-9,{x:t.x,y:t.y-150,s:t.s*1.1,rot:t.rot+r*16}).to(p+.2,{x:X,s:2.3+H1(n,3)*.8,rot:r*(150+H1(n,4)*160)},.8,'in').to(p+.2,{y:900},.8,'in').hide(p+1.02);fly.add(f)});
S.sfx(tB.pul,'snip',.8);S.sfx(tB.pul+.7,'thud',.8);
Bg.set(-9,{s:1.06}).to(tB.in,{s:1.0},2.2,'out').to(tB.pul-.1,{s:1.045},1.6,'sine');
}

// ---------- a set seen through a growing opening: shape(t) gives the outline on screen, 0 = nothing yet, null = wide open ----------
const through=(grp,shape,{w=20,cols=['#2a1505','#dc9f38','#fff0bd']}={})=>{S.nodes=S.nodes.filter(n=>n!==grp);return S.dyn((c,t)=>{const p=shape(t);if(p===0||t<grp.t0||t>=grp.t1)return;c.save();c.setTransform(1,0,0,1,0,0);if(p){trace(c,[p]);c.clip()}c.globalAlpha=1;S._node(c,grp,t,[1,0,0,1,0,0],1,0);c.restore();
 if(p){c.save();c.setTransform(1,0,0,1,0,0);c.lineJoin='round';for(const[q,v,a]of[[w*3.4,'#05070f',.22],[w*2.2,'#05070f',.34],[w*1.35,cols[0],1],[w,cols[1],1],[w*.3,cols[2],1]]){c.globalAlpha=a;c.lineWidth=q;c.strokeStyle=v;trace(c,[p]);c.stroke()}c.restore()}},{})};
const archPts=(x,y,w,h)=>{const r=w/2,p=[];for(let i=0;i<=28;i++){const a=Math.PI+i/28*Math.PI;p.push([x+Math.cos(a)*r,y+r+Math.sin(a)*r])}return[...p,[x+r,y+h],[x-r,y+h]]}; // x = middle, y = top

// ===================== C (b3): a cabinet of ten repaired teeth, and what lies below it =====================
const tC={in:B.b3.t0-.2,pct:at('b3','90%'),but:at('b3','But'),only:at('b3','only'),cnt:at('b3','counts'),cho:at('b3','chosen'),out:B.b4.t0+.62};tC.open=Math.max(tC.in+1.25,tC.pct-.95);
const C=S.group({x:540,y:960}).show(tC.in-.02).hide(tC.out),cab=S.group(),NX=[-432,-216,0,216,432],NW=166,NH=236,NY=[-306,98],MISS=8; // the tenth that did not do well: lower row, fourth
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
 const t=S.paper(G.tf(G.svg(MT[k]),{s:SC}),{color:'dentin',tex:.22,lift:12,thick:5,rough:.5,plies:0,px:0,py:100,paint:c=>{c.save();c.scale(SC,SC);toothInk(c,k,0,0,1,0,{socket:false,rich:true,lift:0});M.hole(c,G.blob(a,b,8.4,9.4,{seed:q.i+2,amp:.2}),{color:'#6b2a20',to:'#2a0d10',depth:3,rough:.2});M.cut(c,G.blob(a,b,7.4,8.4,{seed:q.i+2,amp:.2}),{color:'#ffffff',to:'#b9c3cf',lift:1.6,rough:.2,paint:c=>{const r=rng(q.i+5);for(let i=0;i<16;i++){c.fillStyle=r()>.5?'rgba(120,130,146,.5)':'rgba(255,255,255,.9)';c.fillRect(a-8+r()*16,b-9+r()*18,1.1,1.1)}}});c.restore()}});
 t.set(-9,{shade:.5});g.add(t);if(miss)g.add(S.paper(G.svg('M2 40 C10 44 14 50 13 60 C16 74 11 80 13 96 C14 108 10 116 6 106 C3 92 7 82 2 70 C-4 60 -4 48 2 40Z'),{color:'#d8303c',to:'#7f1226',lift:4,thick:2,rough:.4,plies:0,dir:'down'}).set(-9,{wipe:0}).to(tC.pct+1.0,{wipe:1},1.1,'sine'),S.paper(G.blob(12,108,34,9,{seed:4,amp:.16}),{color:'#a51d30',to:'#5e0d1e',lift:2,thick:2,rough:.4,plies:0}).set(-9,{s:0}).to(tC.pct+1.8,{s:1},.6,'out'));
 cab.add(g);return{g,t}});
// the front: walnut-blue wood, brass round every arch, a frieze with the figure
const front=S.paper([[[-690,-420],[690,-420],[690,424],[-690,424]],...arches(0)],{z:4,color:'#1b2c55',to:'#0f1a38',lift:30,thick:9,rough:.6,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,-500,-400,400,430,[[0,'#3a5a99'],[.35,'#223a6c'],[1,'#111c3c']]));wood(c,-690,-420,1380,850,5);
 for(const a of arches(17))M.cut(c,[a],{color:'#2b477f',to:'#17274f',lift:7,rough:.5});for(const a of arches(9)){M.cut(c,[a],{color:BR[2],to:BR[0],lift:6,rough:.3,tex:.16,paint:q=>{const b=G.bbox([a]);M.foil(q,b.x,b.y,b.w,b.h,{a:.8,angle:-40})}})}
 for(const x of[-540,-324,-108,108,324,540])for(const y of[-300,104]){M.cut(c,G.rrect(x-9,y+76,18,166,4),{color:'#4668ab',to:'#1c2f5e',lift:5,rough:.4});brassH(c,G.rrect(x-15,y+66,30,14,4),y+66,14);brassH(c,G.rrect(x-15,y+236,30,12,4),y+236,12)}
 brassH(c,G.rect(-700,-352,1400,14),-352,14);brassH(c,G.rect(-700,-48,1400,10),-48,10);brassH(c,G.rect(-700,70,1400,10),70,10);brassH(c,G.rect(-700,352,1400,16),352,16);for(let x=-684;x<690;x+=36)M.cut(c,G.rrect(x,-338,24,14,3),{color:BR[3],to:BR[1],lift:3,rough:.2,tex:.16});
 M.hole(c,G.rrect(-516,-30,1032,92,16),{color:'#0e1838',to:'#1b2d5a',depth:9,rough:.4,lip:'rgba(190,210,255,.5)'})}});
cab.add(front);
const big=S.text('90%',{x:-312,y:13,z:26,size:164,weight:800,color:'#ffe08a',to:'#b9741d',thick:8,lift:14,res:1.4});big.from(tC.pct,{y:-150,s:1.5,a:0,rot:-7},.42,'in');
const lab=S.text('favorable at 12+ months,\nany site',{x:150,y:16,z:14,size:46,weight:700,align:'center',color:'enamel',lift:4,thick:1.5,ls:-.012,lh:.94});lab.from(tC.pct+.45,{x:210,a:0},.4,'out');cab.add(big,lab);
S.sfx(tC.pct+.4,'thud',.9);
let n=0;cells.forEach((q,i)=>{if(i===MISS)return;const u=tC.pct+.1+n++*.1;lit[i].to(u,{a:1},.22,'out');teeth[i].t.to(u,{shade:0},.2,'out').to(u,{s:1.12},.14,'out').to(u+.14,{s:1},.45,'spring');teeth[i].t.to(tC.cho+n*.045,{y:-20},.15,'out').to(tC.cho+.15+n*.045,{y:0},.4,'bounce');S.sfx(u,'tick',.26)});
teeth[MISS].t.to(tC.pct+1.0,{rot:-7},.7,'spring');
// doors
const door=s=>{const a=s<0?-640:0,b=s<0?0:640,m=(a+b)/2;return S.paper(G.rect(a,-430,640,900),{x:0,y:0,z:62,color:'#22386b',to:'#0e1836',lift:44,thick:10,rough:.5,plies:0,px:s*640,py:0,paint:c=>{flood(c,lin(c,a,-430,b,470,[[0,'#4467ab'],[.4,'#284480'],[1,'#121e42']]));wood(c,a,-430,640,900,s+9);
 for(const[y,h]of[[-372,190],[-150,232],[114,226]]){const X=s<0?-556:42,W=514;M.hole(c,G.rrect(X,y,W,h,10),{color:'#192a58',to:'#223a74',depth:9,rough:.4,lip:'rgba(170,196,255,.5)'});M.cut(c,G.rrect(X+24,y+22,W-48,h-44,8),{color:'#3f61a6',to:'#1d3164',lift:9,rough:.4,paint:q=>wood(q,X,y,W,h,y+s*7+400)})}
 const X=s<0?-532:66,W=466,PY=-98,PH=128;M.cut(c,G.rrect(X,PY,W,PH,16),{color:BR[2],to:BR[1],lift:9,rough:.3,tex:.16,paint:q=>{flood(q,lin(q,X,PY,X+W*.6,PY+PH,[[0,'#fbe19a'],[.45,'#dca243'],[1,'#8e5716']]));M.foil(q,X,PY,W,PH,{a:.5,angle:-20})}});for(const x of[X+22,X+W-22])M.cut(c,G.ellipse(x,PY+PH/2,8),{color:'#fff0bd',to:'#7a4a12',lift:3,rough:0});
 carve(c,s<0?'7 studies':'pooled',X+W/2,PY+92,84,{color:'#4a2708',to:'#6d3f10',depth:5,lip:'rgba(255,250,224,.9)'});
 const hx=s*-1*-22;c.save();c.shadowColor='rgba(2,5,20,.7)';c.shadowBlur=14;c.shadowOffsetY=9;c.lineWidth=11;c.strokeStyle='#c98d32';c.beginPath();c.arc(s*21,170,28,0,7);c.stroke();c.shadowColor='rgba(0,0,0,0)';c.lineWidth=3;c.strokeStyle='#fff0bd';c.beginPath();c.arc(s*21-1.5,168,30,2.6,4.8);c.stroke();c.restore();M.cut(c,G.ellipse(s*21,142,13),{color:'#f3cd74',to:'#8a5716',lift:4,rough:0})}})};
for(const k of cab.kids||cab.children||[])k.show(tC.in+.35);
const dl=door(-1),dr=door(1);cab.add(dl,dr);
for(const[d,s]of[[dl,-1],[dr,1]]){d.set(-9,{x:s*700}).to(tC.in,{x:0},.36,'in').to(tC.in+.36,{x:s*14},.09,'out').to(tC.in+.45,{x:0},.16,'io');d.to(tC.open,{flip:s*-5},.16,'out').to(tC.open+.14,{flip:s*81},.8,'io')}
S.sfx(tC.in,'slide',.9);S.sfx(tC.in+.35,'thud',1);S.sfx(tC.open,'whoosh',.6);
// under the cabinet: the pulled teeth nobody counted
const low=S.group({y:0});
low.add(S.paper(G.rect(-700,424,1400,640),{z:-20,color:'#101a36',to:'#070c1c',lift:0,shadow:0,thick:0,rough:0,rim:0,plies:0,paint:c=>{flood(c,lin(c,0,424,0,960,[[0,'#04060f'],[.16,'#0f1a36'],[.62,'#1a2a52'],[1,'#0a1126']]));for(let i=0;i<9;i++){const y=600+i*i*5.2;M.lines(c,[[[-700,y],[0,y+3],[700,y-2]]],{color:'#04070f',w:3,a:.6,emboss:.3})}for(let i=-9;i<10;i++)M.lines(c,[[[i*60,600],[i*190,1064]]],{color:'#04070f',w:2.4,a:.45,emboss:.25})}}));
low.add(S.glow({x:-60,y:700,r:470,color:'#d9574f',a:.34,z:-16}));
const HP=[[-500,770,2.1,74],[-392,846,2.3,-62],[430,770,2.2,-78],[330,700,1.8,58],[-250,712,1.9,-80],[-70,690,1.8,82],[150,716,2,-64],[-330,800,2.2,38],[70,790,2.3,98],[-120,812,2.4,-52],[250,830,2.4,72],[500,850,2.5,-30],[-520,900,2.6,-84]],HK=['tri','can','mol','inc','tri','pre','mol','can','tri','mol','pre','tri','mol'];
const heap=HP.map(([x,y,s,rot],i)=>{const n=S.paper(G.svg(MT[HK[i]]),{x,y,s,rot,z:i<6?0:26,color:'dentin',lift:24,thick:4,rough:.5,plies:0,px:0,py:8,res:2.5,paint:c=>{toothInk(c,HK[i],0,0,1,0,{red:.3,socket:false,rich:true,lift:3});const[a,b]=PERF[HK[i]];M.cut(c,G.blob(a,b,10,11,{seed:i+4,amp:.3}),{color:'#d0303f',to:'#8c1528',lift:1,rough:.3});M.hole(c,G.blob(a,b,6.4,7,{seed:i+3,amp:.24}),{color:'#3a0812',to:'#12030a',depth:3,rough:.2});c.save();c.globalCompositeOperation='source-atop';flood(c,`rgba(20,16,50,${i<6?.46:.2})`);c.restore()}});low.add(n);return n});
const nc=S.tag('Not counted',{x:0,y:612,z:60,size:62,color:'cream',lift:20,thick:4});low.add(nc);nc.from(tC.cnt-.04,{y:500,rot:-9,a:0},.42,'bounce').sway({rot:1.4,period:3.4});S.sfx(tC.cnt+.12,'tap',.8);
low.show(tC.in+.35);C.add(low,cab,lightPass({z:64,r0:300,r1:760,dark:.5,warm:.1,py:-40}).from(tC.in,{a:0},.34,'sine'));
low.set(-9,{y:0});for(const g of[cab,low])g.to(tC.but,{y:12},.3,'sine').to(tC.only-.3,{y:-452},.85,'io').to(tC.out-1.02,{y:-300},.62,'in');
S.sfx(tC.only-.3,'whoosh',.6);
heap.forEach((h,i)=>h.to(tC.only+.4+i*.02,{rot:`+=${H1(i,4)>.5?5:-5}`},.5,'spring'));
}

// ===================== D (b4, b5): inside the vault between the roots. fourteen steps in the arch = fourteen years =====================
const tD={in:B.b4.t0-.32,coh:at('b4','cohort'),heal:at('b4','healed'),rare:at('b4','rarely'),team:at('b5','team'),kept:at('b5','kept'),wat:at('b5','watching'),by:at('b5','By'),yrs:at('b5','years'),dis:at('b5','disease'),pct:at('b5','62%'),out:B.b6.t0+.6};
const Dg=S.group({x:540,y:960}).show(tD.in-.02).hide(tD.out);
{
const R=256,AY=106,FL=365,AP=-150,HGT=FL-AP; // arch radius, springing line, floor and apex of the opening
const archD=(d,x=0)=>{const r=R+d,p=[[-r-6-x,560]];p.push([-r-2-x,330]);for(let i=0;i<=40;i++){const a=Math.PI+i/40*Math.PI;p.push([Math.cos(a)*r,AY+Math.sin(a)*r])}p.push([r+2+x,330],[r+6+x,560]);return p};
const HLr=[[-78,-302],[-66,-291],[-71,-274],[-58,-262],[-64,-243],[-79,-229],[-69,-212],[-73,-196],[-57,-184],[-62,-166],[-72,-157],[-64,-146]],HRr=[[80,-302],[69,-286],[73,-271],[61,-251],[76,-236],[70,-221],[59,-209],[66,-190],[78,-178],[67,-163],[70,-155],[64,-146]];
const A0=archD(0),mid=A0.length>>1,halfL=[[-760,-306],...HLr,...A0.slice(0,mid).reverse().filter(q=>q[0]<-62),[-760,560]],halfR=[[760,-306],...HRr,...A0.slice(mid).filter(q=>q[0]>64),[760,560]];
// far wall and the light that shines through healed bone
Dg.add(S.paper(G.rect(-760,-470,1520,1040),{z:-110,color:'#2a1018',to:'#0c050d',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{flood(c,rad(c,-40,40,20,420,[[0,'#7b2430'],[.5,'#3d1320'],[1,'#12060f']]));windows(c,foam({x0:-330,y0:-190,x1:330,y1:430,seed:61,strut:9,tries:3000,size:()=>46}).map(q=>({...q,q:30})));flood(c,rad(c,-40,40,60,420,[[0,'rgba(120,26,40,.42)'],[.6,'rgba(36,8,20,.78)'],[1,'rgba(10,3,10,.94)']]))}}));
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
// the red level: 100% = the full height of the opening, base at zero
const LV2=x=>3*Math.sin(x/37),level=sand(330,420,LV2,71,{n:8,g0:3,g1:5}),lev=v=>FL+420-v*HGT;level.set(-9,{y:lev(0)+16});Dg.add(level);
const f1=flowState({m:0,sx:7,y:FL-10}),f2=flowState({m:0,sx:7,y:FL-10});Dg.add(f1,f2,stream(f1,{x0:-58,y0:-150,r:8,rate:46,spread:12}),stream(f2,{x0:60,y0:-150,r:8,rate:46,spread:12}));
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
 for(const s of[-1,1]){const can=line([[s*436,-306],[s*462,-180],[s*486,0],[s*498,200],[s*500,560]],9),A=[],Q=[],out=dense(archD(130).slice(s<0?0:mid,s<0?mid+1:undefined),7,false);
  out.forEach((q,i)=>{const n=near(can,q),dx=q[0]-n[0],dy=q[1]-n[1],d=Math.hypot(dx,dy),l=[];for(let k=0;k<=10;k++){const u=k/10,w=Math.sin(u*TAU)*d*.05*s;l.push([n[0]+dx*u-dy/d*w,n[1]+dy*u+dx/d*w])}(i%2?A:Q).push(l)});
  for(let y=-296;y<560;y+=8){const n=near(can,[s*600,y+20]);(((y+296)/8)%2?A:Q).push([[n[0]+s*8,n[1]],[n[0]+s*90,y+8],[s*760,y-14]])}
  M.lines(c,A,{color:'#7b4a1c',w:1.6,a:.42});M.lines(c,Q,{color:'#fffaf0',w:1.6,a:.55});
  const K0=G.strip(can.filter((_,i)=>i%6===0),u=>56-16*u);M.lines(c,[can.map(q=>[q[0]-33,q[1]]),can.map(q=>[q[0]+31,q[1]])],{color:'#fff3d2',w:5,a:.55});M.hole(c,K0,{color:'#5c2c18',to:'#2c120c',depth:10,rough:.6,lip:'rgba(255,240,206,.8)'});M.cut(c,G.strip(can.filter((_,i)=>i%6===0),u=>42-14*u),{color:'#f3a064',to:'#b85a26',lift:5,rough:.5,paint:q=>M.lines(q,[can.map(v=>[v[0]-9,v[1]])],{color:'#ffe0bd',w:5,a:.6})})}
 // chamber floor: a paler rind and the lip of the hole
 M.lines(c,[[[-760,-296],[-400,-293],[-76,-291]],[[76,-291],[400,-293],[760,-296]]],{color:'#fff6df',w:9,a:.6});
 // fourteen steps
 for(let k=14;k>=1;k--){const u=k/14;M.hole(c,[archD(k*9.2)],{color:mix('#7a4724','#e9c891',u),to:mix('#4a2614','#b98a50',u),depth:4.6,rough:.35,lip:`rgba(255,246,216,${.45+.4*u})`,sh:.7})}
 flood(c,rad(c,-60,-60,240,900,[[0,'rgba(255,238,196,.12)'],[.4,'rgba(255,238,196,0)'],[1,'rgba(18,8,30,.62)']]))}});
Dg.add(roots);
// a year lights a step: gold runs up both sides to the keystone
const YR=[...Array(14)].map((_,i)=>i<5?lerp(tD.team-.1,tD.kept,i/4):i<10?lerp(tD.kept+.34,Math.max(tD.wat+.24,tD.kept+.8),(i-5)/4):lerp(tD.by,tD.yrs,(i-10)/3));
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
const pen=(v,s,a)=>{const y=FL-v*HGT,n=S.paper([[[-532,-30],[-300,-30],[-250,0],[-300,30],[-532,30]]],{y,z:30,color:BR[3],to:BR[1],tex:.2,lift:14,thick:4,rough:.4,plies:0,px:-540,py:0,paint:c=>{flood(c,lin(c,-540,-30,-300,34,[[0,'#ffe6a3'],[.5,'#e9b34f'],[1,'#a86b1c']]));M.foil(c,-540,-32,300,64,{a:.35});c.fillStyle='#2a1606';c.font=font(46,800);c.textAlign='left';c.textBaseline='alphabetic';c.fillText(s,-494,16);const w=measure(s,46,800);c.font=font(35,700);c.fillText(a,-482+w,14)}});Dg.add(n);return n};
pen(.06,'6%','5 yrs').from(T5+.02,{x:-300},.4,'soft');pen(.30,'30%','10 yrs').from(T10+.04,{x:-300},.4,'soft');
const n62=S.text('62%',{x:0,y:FL-.62*HGT+118,z:34,size:206,weight:800,color:'#fff7e2',to:'#e9cfa0',thick:9,lift:18,res:1.3}),l62=S.text('disease again by 14 years,\nnot tooth loss',{x:0,y:FL-62,z:28,size:41,weight:700,color:'#fff3dc',lift:6,thick:1.5,ls:-.012,lh:1.12});
n62.from(tD.pct-.12,{y:'+=170',s:.7,a:0},.42,'back');l62.from(tD.pct+.36,{y:'+=40',a:0},.4,'out');Dg.add(n62,l62);
Dg.add(lightPass({z:38,r0:320,r1:760,dark:.56,warm:.1,py:-40}));
// dark bone in front, out of the light
const fg=(()=>{const p=[];for(let x=-720;x<=720;x+=14)p.push([x,378-26*Math.pow(Math.abs(x)/620,3)+4*Math.sin(x/60)]);return[[...p,[720,620],[-720,620]]]})();
Dg.add(S.paper(fg,{z:62,color:'#2b1a1c',to:'#120a14',lift:34,thick:7,rough:1.4,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,0,300,0,470,[[0,'#56341f'],[.35,'#2c1a1c'],[1,'#120a14']]));M.hole(c,foam({x0:-720,y0:330,x1:720,y1:560,seed:77,strut:13,tries:1500,size:(x,y)=>y<402-26*Math.pow(Math.abs(x)/620,3)?0:62}).map(q=>q.o),{color:'#160b12',to:'#0a060c',depth:6,rough:.5,lip:'rgba(200,140,90,.28)'})}}));
Dg.set(-9,{s:1.1}).to(tD.in,{s:1},1.5,'out').to(tD.rare-.2,{s:1.022},2.2,'sine').to(tD.dis,{s:1},2,'sine');
// opens out of the lit middle niche of the cabinet
const c0=()=>archPts(540,960+NY[1]-300,NW,NH);through(Dg,t=>{const u=clamp((t-tD.in)/.62);if(u<=0)return 0;if(u>=1)return null;const e=Math.pow(u,1.7),k=1+e*9;return archPts(540,lerp(960+NY[1]-300+NH*.4,900,e)-NH*.4*k,NW*k,NH*k*1.1)});
S.sfx(tD.in,'whoosh',.8);
}

// ===================== F (b6, first half): straight down into the chamber, as the microscope sees it. 100 px = 1 mm =====================
const tF={in:B.b6.t0-.36,big:at('b6','Bigger'),hol:at('b6','holes'),rel:at('b6','relapsed'),more:at('b6','more'),so:at('b6','So'),had:at('b6','already'),gum:at('b6','gum'),poc:at('b6','pocket')},outF=tF.so+.56;
const mtaFlood=(c,x,y,w,h,sd,n=300)=>{flood(c,lin(c,x,y,x+w*.8,y+h,[[0,'#ffffff'],[.5,'#e3e8ea'],[1,'#a3b0bc']]));const r=rng(sd);for(let i=0;i<n;i++)bit(c,grainPts(r,x+r()*w,y+r()*h,1+r()*3),['#ffffff','#a9b5c0','#cfd7dc','#8f9cab'][Math.floor(r()*4)],1)};
const Fg=S.group({x:540,y:960}).show(tF.in-.02).hide(outF);
{
const FLR=dense(G.smooth([[-340,-176],[-150,-238],[90,-222],[300,-170],[372,-20],[318,160],[110,236],[-130,250],[-330,196],[-386,10]])[0],9),cav=d=>G.offset([FLR],d)[0],WALL=[[-800,-560],[800,-560],[800,560],[-800,560]];
const polar=(n,f)=>[...Array(n)].map((_,i)=>{const a=i/n*TAU;return f(a,i)}),jr=noise1(77),jq=noise1(31),rim2=(rx,ry,A,sd,n=150)=>polar(n,(a,i)=>{const u=i/n,cy=(f,q)=>lerp(f(u*q+sd),f((u-1)*q+sd),clamp((u-.8)*5)),k=1+A*(1.5*cy(jr,7)+.75*cy(jq,19)+.5*cy(jr,47));return[Math.cos(a)*rx*k,8+Math.sin(a)*ry*k]}),BIG=rim2(254,190,.07,3),SML=rim2(60,55,.13,9,44).map(([x,y])=>[x-6,y]);
const OR=[[-284,-118,33,29],[-290,112,31,33],[292,-8,28,50]];
const floorPaint=c=>{flood(c,rad(c,-20,0,30,470,[[0,'#f0d09a'],[.5,'#d9ab6f'],[1,'#9a673c']]));
 M.hole(c,[cav(-16)],{color:'#c4955c',to:'#99683c',depth:7,rough:.5,lip:'rgba(255,240,206,.75)'});M.hole(c,[cav(-34)],{color:'#cfa26a',to:'#a97645',depth:5,rough:.5,lip:'rgba(255,240,206,.6)'});
 // growth lines ripple round every canal
 const L=[],Lw=[];for(const[x,y,a,b]of OR)for(let k=1;k<9;k++)(k%2?L:Lw).push(polar(50,(q,i)=>{const w=1+.05*jr(i*.4+k*3+x);return[x+Math.cos(q)*(a+k*13)*w,y+Math.sin(q)*(b+k*13)*w]}));M.lines(c,L.map(p=>[...p,p[0]]),{color:'#7a4a22',w:1.5,a:.34});M.lines(c,Lw.map(p=>[...p,p[0]]),{color:'#ffeec8',w:1.5,a:.34});
 // the dark map of grooves between the canals
 M.lines(c,[[[-284,-118],[-190,-62],[-90,-20],[0,6]],[[-290,112],[-196,66],[-96,34],[0,8]],[[292,-8],[190,4],[96,0],[0,8]],[[-284,-118],[-306,-10],[-290,112]]],{color:'#5f3318',w:9,a:.7,taper:.4,emboss:.8});
 for(const[x,y,a,b]of OR){M.hole(c,[G.ellipse(x,y,a+8,b+8)[0]],{color:'#a3683a',to:'#7a4726',depth:6,rough:.8,lip:'rgba(255,240,206,.85)'});M.hole(c,[G.ellipse(x,y,a,b)[0]],{color:'#5b2c1a',to:'#2c120e',depth:9,rough:.8,lip:'rgba(255,220,170,.6)'});M.cut(c,G.ellipse(x+1,y+3,a*.62,b*.66),{color:'#f2a066',to:'#a9501f',lift:4,rough:.5});M.lines(c,[[[x-a*.3,y-b*.3],[x-a*.05,y-b*.45]]],{color:'#ffe3c4',w:4,a:.8})}};
// under the floor: red
const red=S.paper(G.rect(-330,-280,660,560),{z:-120,color:'#b52a3b',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{flood(c,rad(c,0,0,30,330,[[0,'#dc3d49'],[.6,'#9a1f33'],[1,'#4b0c1e']]));const r=rng(9);for(let i=0;i<1500;i++)bit(c,grainPts(r,(r()-.5)*620,(r()-.5)*520,3+r()*6),RED[Math.floor(r()*5)],2.4)}});Fg.add(red);
const TR=tF.hol-.06,fA=S.paper([cav(24),SML],{z:-62,color:'#c99a61',to:'#8b5a34',lift:10,thick:8,rough:.5,plies:0,px:0,py:0,res:1,paint:floorPaint}),fB=S.paper([cav(24),BIG],{z:-62,color:'#c99a61',to:'#8b5a34',lift:14,thick:12,rough:1,plies:0,px:0,py:0,res:1,edge:'#6b3a1c',paint:floorPaint});fA.hide(TR);fB.show(TR);Fg.add(fA,fB);
// a small repair: one neat pale patch
const p1=S.paper([SML.map(([x,y])=>[-6+(x+6)*.93,8+(y-8)*.92])],{z:-60,color:'#eef1f2',to:'#aab6c1',tex:.3,lift:6,thick:4,rough:.6,plies:0,px:-6,py:8,paint:c=>mtaFlood(c,-70,-52,130,122,5,60)}).hide(TR);Fg.add(p1);
// red creeps back round the repair and out along the grooves
const halo=S.paper([rim2(300,230,.15,21,170)],{z:-61,color:'#c4303f',to:'#7d1226',lift:5,thick:4,rough:1.4,plies:0,px:0,py:8,res:1,paint:c=>{flood(c,rad(c,0,8,150,300,[[0,'#7d1226'],[.55,'#c2303e'],[1,'#e2565a']]));const r=rng(14);for(let i=0;i<1500;i++){const a=r()*TAU,k=.72+r()*.62;bit(c,grainPts(r,Math.cos(a)*236*k,8+Math.sin(a)*188*k,2.4+r()*5),RED[Math.floor(r()*5)],2.4)}}});
halo.show(TR+.1).set(-9,{s:.76}).to(tF.rel-.02,{s:1},.62,'out');Fg.add(halo);
const TG=[[[-190,-62],[-226,-86],[-262,-106]],[[-196,66],[-232,86],[-268,102]],[[236,2],[262,-2],[284,-6]]].map((p,i)=>{const n=S.paper(G.strip(p,u=>(26-12*u)*(1+.3*Math.sin(u*7+i))),{z:-60.5,color:'#cf2f3e',to:'#8c1529',lift:2,thick:2,rough:1.6,plies:0,along:p,alongW:70});n.set(-9,{reveal:0}).to(tF.rel+.3+i*.06,{reveal:1},.5,'out');return n});Fg.add(TG);
// the big repair, with its size cut through it
const plug=S.paper([BIG.map(([x,y],i)=>[x*.972,8+(y-8)*.968])],{z:-50,color:'#eef1f2',to:'#97a5b2',tex:.3,lift:20,thick:10,rough:.8,plies:0,px:0,py:8,res:1.2,paint:c=>{mtaFlood(c,-240,-190,480,400,6,900);M.lines(c,[rim2(222,160,.05,5)].map(p=>[...p,p[0]]),{color:'#7f8d9c',w:3,a:.35,emboss:.8});carve(c,'> 3 mm',4,28,114,{color:'#8a1024',to:'#d63a47',depth:11,lip:'rgba(255,255,255,.95)',w:800});c.font=font(43,700);c.textAlign='center';for(const[s,y]of[['relapsed',84],['more often',130]]){c.fillStyle='rgba(255,255,255,.9)';c.fillText(s,1,y+2);c.fillStyle='#43121f';c.fillText(s,0,y)}}});
plug.show(TR).set(-9,{s:.26}).to(TR,{s:1.05},.2,'out').to(TR+.2,{s:1},.34,'spring');Fg.add(plug);
const ck=[[[-236,-52],[-214,-70],[-196,-66],[-178,-92],[-152,-96],[-138,-122],[-104,-128],[-92,-150]],[[-178,-92],[-170,-116],[-176,-136]],[[232,64],[210,78],[204,100],[176,108],[166,132],[140,142]],[[176,108],[158,98],[146,104]],[[34,-182],[28,-160],[44,-142],[34,-118],[50,-100]],[[-216,92],[-194,98],[-188,122],[-158,128],[-150,150]]].map((p,i)=>{const n=S.paper(G.strip(p,u=>10*(1-.8*u)+2),{z:-48,color:'#c8293a',to:'#6d0f22',lift:0,shadow:.4,thick:1,rough:.9,plies:0,along:p,alongW:50});n.set(-9,{reveal:0}).to(tF.rel+i*.05,{reveal:1},.38,'out');return n});Fg.add(ck);
// pieces of the floor torn loose, and the brass 3 mm gauge that breaks
const AN=[0,.62,1.35,2.05,2.6,3.3,4.05,4.7,5.5],rj=AN.map((a,i)=>[.36,.7].map((u,k)=>[u,(H1(i,k+2)-.5)*.16]));
AN.forEach((a0,i)=>{const a1=AN[(i+1)%9]+(i===8?TAU:0),arc=(o,a,b)=>o.map((p,k)=>[p,k/o.length*TAU]).concat(o.map((p,k)=>[p,(k/o.length+1)*TAU])).filter(q=>q[1]>=a&&q[1]<=b).map(q=>q[0]),ray=(k,a)=>rj[k%9].map(([u,j])=>{const rr=61+(236-61)*u,ry=56+(186-56)*u;return[Math.cos(a+j)*rr-6*(1-u),8+Math.sin(a+j)*ry]}),o=[...arc(SML,a0,a1),...ray(i+1,a1),...arc(BIG,a0,a1).reverse(),...ray(i,a0).reverse()],m=(a0+a1)/2,cx=Math.cos(m)*140,cy=8+Math.sin(m)*116,far=720+H1(i,5)*260;
 const n=S.paper([o],{z:-20,color:'#d7ab70',to:'#8b5a34',lift:22,thick:9,rough:.8,plies:0,px:cx,py:cy,paint:floorPaint});n.show(TR).hide(TR+.62).to(TR,{x:Math.cos(m)*far,y:Math.sin(m)*far*.86,rot:(H1(i,6)-.5)*420,s:1.75},.6,'out');Fg.add(n)});
[0,1,2,3].forEach(i=>{const a0=-.42+i*Math.PI/2,p=[...Array(17)].map((_,k)=>{const a=a0+k/16*(Math.PI/2-.012);return[Math.cos(a)*161,8+Math.sin(a)*161]}),m=a0+Math.PI/4,s=G.strip(p,22);
 const n=S.paper(s,{z:-30,color:BR[2],to:BR[1],tex:.16,lift:16,thick:5,rough:.2,plies:0,px:Math.cos(m)*161,py:8+Math.sin(m)*161,paint:c=>{flood(c,lin(c,-160,-160,160,170,[[0,'#fff0bd'],[.35,'#e6ac45'],[.7,'#b97b25'],[1,'#7e4b12']]));for(let k=0;k<60;k++){const a=k/60*TAU,L=k%5?6:12;M.lines(c,[[[Math.cos(a)*(172),8+Math.sin(a)*172],[Math.cos(a)*(172-L),8+Math.sin(a)*(172-L)]]],{color:'#3f2407',w:2.4,a:.85})}M.lines(c,[p.map(([x,y])=>[x*.985,8+(y-8)*.985])],{color:'#fffbe6',w:2.4,a:.7})}});
 n.to(TR-.16,{s:1.05},.14,'in').to(TR,{x:Math.cos(m)*900,y:Math.sin(m)*760,rot:(i%2?1:-1)*150,s:1.7},.55,'out').hide(TR+.58);Fg.add(n)});
const tab=S.paper(G.rrect(-76,-186,152,60,14),{z:-24,color:BR[3],to:BR[1],tex:.16,lift:18,thick:4,rough:.3,plies:0,px:0,py:-156,paint:c=>{flood(c,lin(c,-70,-186,60,-126,[[0,'#fff0bd'],[.5,'#e9b34f'],[1,'#a86b1c']]));c.font=font(44,800);c.textAlign='center';c.fillStyle='#33190a';c.fillText('3 mm',0,-140)}});tab.to(TR,{y:-620,x:60,rot:34,s:1.5},.5,'out').hide(TR+.54);Fg.add(tab);
// walls of the chamber, step over step, then the enamel rim
const ring=(d,z,cols,steps)=>S.paper([WALL,cav(d)],{z,color:cols[0],to:cols[1],lift:26,thick:11,rough:.6,plies:0,px:0,py:0,res:1,edge:'#7c4d26',paint:c=>{flood(c,lin(c,-420,-340,380,360,[[0,cols[0]],[1,cols[1]]]));const O=cav(d+4),N=polar(230,(a,i)=>{const q=near(O,[Math.cos(a)*600,Math.sin(a)*480]);return[q,[q[0]*1.6,q[1]*1.7]]});M.lines(c,N.filter((_,i)=>i%2),{color:'#7b4a1c',w:1.3,a:.3});M.lines(c,N.filter((_,i)=>!(i%2)),{color:'#fffaf0',w:1.3,a:.4});steps.forEach(([k,a,b])=>M.hole(c,[cav(k)],{color:a,to:b,depth:7,rough:.5,lip:'rgba(255,248,224,.85)'}))}});
Fg.add(ring(26,-34,['#e6bf86','#a87242'],[[50,'#d8ab6f','#90603a'],[38,'#c4925a','#774a2b']]),ring(64,0,['#f7dcaa','#c8955c'],[[90,'#efcd95','#b98650'],[77,'#e2b87c','#a26e40']]));
Fg.add(S.paper([WALL,cav(102)],{z:44,color:'#fff8e9',to:'#cdbb9c',tex:.3,lift:34,thick:12,rough:.5,plies:0,px:0,py:0,res:1,edge:'#b99a68',paint:c=>{flood(c,lin(c,-520,-360,480,380,[[0,'#ffffff'],[.5,'#fbf1dc'],[1,'#cfc3b4']]));M.hole(c,[cav(128)],{color:'#f7ecd6',to:'#c6b391',depth:6,rough:.5,lip:'rgba(255,255,255,.95)'});M.hole(c,[cav(114)],{color:'#e2c28e',to:'#a98552',depth:6,rough:.5,lip:'rgba(255,255,250,.9)'});M.lines(c,polar(200,a=>{const q=near(cav(132),[Math.cos(a)*700,Math.sin(a)*520]);return[q,[q[0]*1.5,q[1]*1.5]]}),{color:'#a4875b',w:1,a:.28})}}));
Fg.add(lightPass({z:48,r0:330,r1:760,dark:.5,warm:.13,py:-10,ink:'14,12,46'}));
Fg.set(-9,{s:1.34,rot:-5}).to(tF.in,{s:1,rot:0},.72,'out').to(TR,{s:1.035},.08,'out').to(TR+.08,{s:1},.5,'out').to(TR+.6,{s:1.03},1.6,'sine').to(tF.so-.02,{x:-720},.52,'io');
const iris=[540,734];through(Fg,t=>{const u=clamp((t-tF.in)/.46);if(u<=0)return 0;if(u>=1)return null;const r=26+Math.pow(u,1.8)*1010;return polar(64,a=>[540+Math.cos(a)*r,lerp(iris[1],930,u)+Math.sin(a)*r])},{w:26});
S.sfx(tF.in,'whoosh',.7);S.sfx(TR,'snip',1);S.sfx(TR+.06,'thud',.9);
}

// ===================== P (b6, second half): the gum pocket beside the root, in section. 76 px = 1 mm =====================
const outP=B.b7.t0+.62;
const Pg=S.group({x:540,y:960}).show(tF.so-.04).hide(outP);
{
const MM=76,GT=-196,PB=GT+4.35*MM; // gum margin, floor of the pocket: 4.35 mm deep
const ROOT=line([[-92,-520],[-70,-400],[-74,-310],[-112,-226],[-166,-168],[-182,-120],[-190,0],[-178,160],[-164,300],[-156,520]],8),CEJ=-158;
const inner=line([[-58,GT+16],[-70,GT+60],[-96,-60],[-126,30],[-154,PB-26],[-174,PB+4]],8);
const GUM=[...inner.slice().reverse(),[-46,GT],[-18,GT-10],[24,GT-4],[86,GT+32],[170,GT+104],[262,GT+190],[330,GT+290],[372,GT+400],[392,GT+500],[398,560],[-150,560],[-170,PB+90]];
const gumS=[[...GUM.slice(0,inner.length),...dense(G.smooth(GUM.slice(inner.length,-3),false)[0],10,false),...GUM.slice(-3)]];
// mouth behind: cheek in long soft folds
Pg.add(S.paper(G.rect(-760,-560,1520,1140),{z:-110,color:'#5d1c2b',to:'#1b0812',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{flood(c,lin(c,-200,-400,560,500,[[0,'#a2404a'],[.45,'#6b2131'],[1,'#22091a']]));for(let k=0;k<7;k++){const p=[];for(let y=-560;y<=580;y+=20)p.push([120+k*76+46*Math.sin(y/170+k*.7)+20*Math.sin(y/60+k*2),y]);M.cut(c,[[...p,[900,580],[900,-560]]],{color:mix('#a8444f','#3c1022',k/6),to:mix('#6f2333','#1c0713',k/6),lift:16,rough:1.6,seed:k+4,sh:.9})}for(let i=0;i<2;i++)M.vessels(c,{from:[720,-330+i*420],dir:180+(i%2?20:-10),len:300,w:9,color:'#c04452',seed:i+31,depth:3,a:.4})}}));
Pg.add(S.paper([[[-200,-560],[-30,-560],[-20,GT],[-60,60],[-150,PB+60],[-210,PB+60]]],{z:-40,color:'#3a0d1a',to:'#120409',lift:0,shadow:0,thick:0,rim:0,rough:1,plies:0,paint:c=>flood(c,lin(c,0,GT-150,0,PB+40,[[0,'rgba(58,13,26,0)'],[.3,'#4a1422'],[1,'#12040a']]))}));
// bone crest, set well below its normal height
const cr=x=>PB+66+16*Math.sin(x/70)+Math.pow(Math.max(0,x-60)/210,2.2)*70,BN=(()=>{const p=[];for(let x=-150;x<=330;x+=10)p.push([x,cr(x)]);return[[...p,[352,cr(330)+90],[360,580],[-146,580],[-160,PB+130]]]})();
const bone=S.paper(BN,{z:-4,color:'bone',to:'#a97a45',lift:14,thick:5,rough:1.2,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,-100,PB+40,200,560,[[0,'#f6e0b0'],[.5,'#ddb77a'],[1,'#9b6c3c']]));M.plies(c,BN,{n:3,step:13,color:'#e6c78e',to:'#d1a86c',lift:5,rough:1.1});windows(c,foam({x0:-130,y0:PB+100,x1:350,y1:580,seed:8,strut:10,tries:2400,size:(x,y)=>y<cr(x)+44||x<-108||x>318?0:34+16*H1(Math.round(x),2)}),24,60)}});
// gum: epithelium, fibres, vessels
const gumP=S.paper(gumS,{z:-8,color:'gum',to:'#a13a4c',lift:26,thick:10,rough:.7,plies:0,px:0,py:0,res:1,edge:'#8e2b3d',paint:c=>{flood(c,lin(c,-100,GT,330,420,[[0,'#ffc2b8'],[.4,'#ec9096'],[1,'#b8475a']]));
 [[16,'#f3a3a3','#c85c6b'],[32,'#e5858c','#b04858'],[50,'#d56b77','#98364a']].forEach(([d,a,b],i)=>M.hole(c,[G.offset(gumS,-d)[0]],{color:a,to:b,depth:7,rough:1.1,seed:i+5,lip:'rgba(255,232,226,.75)'}));
 // rete pegs along the outer skin
 const O=dense(G.smooth(GUM.slice(inner.length,-3),false)[0],15,false),N=nor(O);M.lines(c,O.map((p,i)=>[[p[0]-N[i][0]*-14,p[1]-N[i][1]*-14],[p[0]-N[i][0]*-34,p[1]-N[i][1]*-34]]),{color:'#a13a4c',w:4,a:.6,taper:.8,emboss:.6});
 // fibres run from the root into the gum
 for(let i=0;i<34;i++){const y=GT+60+i*13,q=[];for(let k=0;k<=12;k++)q.push([-120+k*32,y+40*Math.sin(k/12*2.4)+k*k*.9]);M.lines(c,[q],{color:i%2?'#8e2d40':'#ffd0c6',w:1.7,a:i%2?.3:.34})}
 M.vessels(c,{from:[352,470],dir:252,len:250,w:12,color:'#b3263a',seed:3,depth:3});M.vessels(c,{from:[318,500],dir:262,len:210,w:8,color:'#5f6fb8',seed:22,depth:3,a:.8});
 // stippling, lit from upper left
 const r=rng(3);M.hole(c,[...Array(520)].flatMap(()=>{const u=r(),k=Math.floor(u*(O.length-1)),t=5+r()*66;return G.ellipse(O[k][0]+N[k][0]*t,O[k][1]+N[k][1]*t,2.6+r()*2.6,2+r()*2,8)}),{color:'#b8505f',depth:2.6,rough:0,lip:'rgba(255,236,230,.8)'});
 // raw lining of the pocket
 M.cut(c,[[...inner,...push(inner,-26).reverse()]],{color:'#b51f34',to:'#7a1024',lift:4,rough:2.2});glaze(c,-160,GT,560,620,.2,.36)}});
// the tooth: enamel cap, dentin, cementum
const TS=[[...ROOT,[-900,520],[-900,-520]]],tooth=S.paper(TS,{z:6,color:'dentin',lift:30,thick:9,rough:.5,plies:0,px:0,py:0,res:1,paint:c=>{flood(c,lin(c,-540,-350,-100,460,[[0,'#f0d5a0'],[.5,'#dcb57a'],[1,'#a06d3a']]));
 const PU=line([[-486,-260],[-474,-120],[-478,40],[-490,220],[-500,520]],9),A=[],Q=[];dense(ROOT,6,false).forEach((q,i)=>{const n=near(PU,[q[0]-60,q[1]+24]),dx=q[0]-n[0],dy=q[1]-n[1],d=Math.hypot(dx,dy),l=[];for(let k=0;k<=10;k++){const u=k/10,w=Math.sin(u*TAU)*d*.04;l.push([n[0]+dx*u-dy/d*w,n[1]+dy*u+dx/d*w])}(i%2?A:Q).push(l)});M.lines(c,A,{color:'#7b4a1c',w:1.5,a:.4});M.lines(c,Q,{color:'#fffaf0',w:1.5,a:.55});
 M.hole(c,[[...PU,[-900,520],[-900,-300],[-520,-300]]],{color:'#b04a48',to:'#6d2029',depth:14,rough:.8,lip:'rgba(255,238,206,.85)'});M.plies(c,[[...PU.map(([x,y])=>[x-10,y]),[-900,520],[-900,-290],[-530,-290]]],{n:3,step:15,color:'#c9605a',to:'#8c2f38',lift:5,rough:1.2});c.save();trace(c,[[...PU.map(([x,y])=>[x-14,y]),[-900,520],[-900,-290],[-540,-290]]]);c.clip();M.vessels(c,{from:[-528,430],dir:272,len:560,w:13,color:'#e8746a',seed:9,depth:3});c.restore();
 const en=ROOT.filter(q=>q[1]<CEJ+6),k0=en.length,cap=t=>[...en,...en.slice().reverse().map((q,i)=>{const u=i/(k0-1);return[q[0]-t*138*Math.pow(clamp(u*1.35),.7),q[1]+t*10]})];
 M.cut(c,[cap(1)],{color:'#fffaf0',to:'#dccaa4',lift:8,rough:.4,rim:1.4});[.74,.5,.27].forEach((t,i)=>M.cut(c,[cap(t)],{color:mix('#f3e4c6','#ffffff',i/2),to:mix('#e2cfa8','#f2e7d2',i/2),lift:5,rough:.4,rim:1.2}));
 const rt=ROOT.filter(q=>q[1]>CEJ);[7,14].forEach((d,i)=>M.lines(c,[push(rt,-d)],{color:'#6b4319',w:2,a:.45}));
 // calculus on the root, down in the pocket
 const r=rng(6);for(let i=0;i<26;i++){const q=rt[4+Math.floor(r()*24)];M.cut(c,G.blob(q[0]-3-r()*5,q[1],5+r()*7,6+r()*9,{seed:i+3,amp:.3}),{color:['#6d5a34','#8a7440','#4e4028'][i%3],to:'#3a2d1c',lift:3,rough:.4})}
 glaze(c,-560,-350,460,800,.2,.3)}});
const pud=sand(40,150,x=>2*Math.sin(x/9),51,{n:3,g0:2,g1:4});pud.o.z=-12;pud.set(-9,{x:-164,y:PB+152}).to(tF.gum,{y:PB+62},1.2,'sine');Pg.add(pud,gumP,bone);
// red works its way down the open pocket
const pf=flowState({m:.15,sx:5,y:PB-6});Pg.add(pf,stream(pf,{x0:-172,y0:GT-6,r:6.4,rate:52,spread:4,g:300,v0:90}));
Pg.add(tooth);
// periodontal probe: a mark at every millimetre, black from 4 to 5
const pr=S.group({x:-168,y:PB-6,rot:11.5}),PW=y=>9+Math.min(16,-y*.03),pol=[...Array(41)].map((_,i)=>{const y=-i*20;return[y,PW(y)]}),psh=[[...pol.map(([y,w])=>[w/2,y]),...pol.slice().reverse().map(([y,w])=>[-w/2,y])]];psh[0].unshift([-3,4],[3,4]);
pr.add(S.paper(psh,{color:'#dfe7f0',to:'#5d6d86',tex:.18,lift:20,thick:3,rough:.1,plies:0,px:0,py:0,res:1.3,paint:c=>{flood(c,lin(c,-12,0,12,0,[[0,'#7f8ea5'],[.3,'#ffffff'],[.55,'#ccd6e2'],[1,'#5e6d86']]));for(let k=1;k<=10;k++){const y=-k*MM;if(k===4||k===9){flood2(c,-20,y-MM,40,MM)}c.fillStyle='#0f1626';c.fillRect(-20,y-3,40,6)}}}));
pr.set(-9,{y:-590,x:-20}).to(tF.had-.2,{y:GT-30,x:-101},.34,'out').to(tF.had+.16,{y:PB-6,x:-168},Math.max(.24,tF.gum-tF.had-.1),'io').to(tF.gum+.07,{y:PB-15},.1,'out').to(tF.gum+.17,{y:PB-8},.3,'spring');pf.to(tF.gum-.1,{m:1},.4);Pg.add(pr);S.sfx(tF.gum+.02,'tap',.8);S.sfx(tF.had-.1,'slide',.5);
// depth mark: a brass bracket from the gum margin to the floor of the pocket
const bk=S.paper([[[-30,GT-4],[18,GT-4],[18,GT+5],[-1,GT+5],[-1,PB-9],[18,PB-9],[18,PB],[-150,PB],[-150,PB-9],[-11,PB-9],[-11,GT+5],[-30,GT+5]]],{z:24,color:BR[3],to:BR[1],tex:.16,lift:12,thick:4,rough:.2,plies:0,dir:'down',px:-6,py:GT});bk.set(-9,{wipe:0}).to(tF.gum-.12,{wipe:1},.28,'out');
const nP=S.text('\u2265 4 mm',{x:236,y:-6,z:30,size:118,weight:800,color:'#fff7e2',to:'#f0d3a4',thick:7,lift:16,res:1.3}),lP=S.text('gum pocket\nat the start',{x:232,y:122,z:26,size:46,weight:700,color:'#fff3dc',lift:6,thick:1.5,ls:-.012,lh:1.06});
nP.from(tF.gum-.04,{y:'+=90',s:.7,a:0},.36,'back');lP.from(tF.gum+.14,{x:'+=60',a:0},.32,'out');Pg.add(bk,nP,lP);
Pg.add(lightPass({z:40,r0:330,r1:800,dark:.46,warm:.12,px:-60,py:-60,ink:'18,6,30'}));
Pg.set(-9,{x:1780}).to(tF.so-.02,{x:540},.52,'io').to(tF.so+.5,{s:1.03},1.9,'sine').to(B.b7.t0+.02,{x:1780},.56,'io');
S.sfx(tF.so-.02,'whoosh',.7);
}

// ===================== G (b7): the hole itself, in section, as big as the stage. clean, press, pack =====================
const tG={in:B.b7.t0+.02,rig:at('b7','right'),cle:at('b7','clean'),edg:at('b7','edges'),sto:at('b7','stop'),ble:at('b7','bleeding'),and:at('b7','and'),sea:at('b7','seal'),mta:at('b7','MTA')},outG=B.b8.t0+.5;
const Gg=S.group({x:540,y:960}).show(tG.in-.02).hide(outG);
{
const HW=150,FY=-112,RY=x=>196+Math.pow(Math.max(0,Math.abs(x)-120)/440,2)*170,wav=(y,s)=>6*Math.sin(y/37+s*2)+4*Math.sin(y/15+s); // half width of the hole, chamber floor, roof between the roots
const wallX=(y,s)=>s*(HW+wav(y,s)),wall=s=>{const p=[];for(let y=FY+8;y<=RY(HW)-6;y+=9)p.push([wallX(y,s),y]);return p};
const block=s=>{const top=[],bot=[];for(let x=HW+14;x<=800;x+=14)top.push([s*x,FY-10*Math.pow((x-HW)/600,1.6)*4+3*Math.sin(x/70)]);for(let x=800;x>=HW+8;x-=14)bot.push([s*x,RY(x)]);return[[s*(HW+2),FY+8],[s*(HW+6),FY+2],...top,...bot,...wall(s).reverse()]},BL=block(-1),BR2=block(1);
// chamber behind: warm rock steps going up to the light, red dark below
Gg.add(S.paper(G.rect(-780,-560,1560,1140),{z:-120,color:'#caa06a',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{flood(c,lin(c,0,-380,0,-60,[[0,'#fbe7b8'],[.55,'#d5a567'],[1,'#8a5733']]));for(let k=0;k<7;k++){const p=[];for(let x=-780;x<=780;x+=16)p.push([x,-330+k*36-Math.pow(Math.abs(x)/780,2)*(150-k*14)+7*Math.sin(x/90+k*1.7)]);M.cut(c,[[...p,[780,600],[-780,600]]],{color:mix('#f7dda6','#a06a3c',k/6),to:mix('#c8955a','#5e3520',k/6),lift:12,rough:1.2,seed:k+2,paint:q=>{const l=[];for(let x=-780;x<=780;x+=26)l.push([[x*.72,-420],[x,-60]]);M.lines(q,l,{color:'#5a3118',w:1.6,a:.22})}})}
 c.fillStyle=lin(c,0,FY-10,0,300,[[0,'#6b1d2b'],[.4,'#3b0f1c'],[1,'#14060d']]);c.fillRect(-300,FY-6,600,700)}}));
Gg.add(S.glow({x:0,y:-330,r:420,color:'#ffe3a0',a:.5,z:-90}));
// red: what wells up out of the bone
const wel=sand(190,520,x=>-30*Math.exp(-((x/70)**2))+5*Math.sin(x/22),81,{n:9,g0:3.4,g1:5.6}),wl=v=>v+520;wel.o.z=-40;wel.set(-9,{y:wl(FY-34)}).sway({y:7,period:1.05});
const boil=flowState({m:.7,y:FY-34});
Gg.add(wel,boil,S.dyn((c,t)=>{const dt=1/46,L=boil.get('y',t);for(let i=Math.floor((t-1.1)/dt);i<=t/dt;i++){const b=i*dt,u=t-b;if(u<0||H1(i,1)>boil.get('m',b))continue;const vx=(H1(i,2)-.5)*230,vy=-(170+H1(i,3)*260),x=(H1(i,4)-.5)*190+vx*u,y=L+14+vy*u+760*u*u;if(y>L+22&&u>.2)continue;grain(c,x,y,4+H1(i,5)*7,i,u*8)}},{z:-36}));
const spill=[-1,1].map(s=>{const n=S.paper([[[0,0],[s*60,-13],[s*150,-15],[s*224,-9],[s*262,2],[s*200,5],[s*90,6]].map(([x,y])=>[x,y])],{x:s*96,y:FY-8,z:14,color:'#cf2f3e',to:'#7d1226',lift:5,thick:4,rough:1.6,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,0,-16,0,8,[[0,'#ea5a5b'],[1,'#8c1529']]));const r=rng(s+5);for(let i=0;i<110;i++)bit(c,grainPts(r,s*r()*260,-13+r()*18,2+r()*4),RED[Math.floor(r()*4)],1.6)}});n.set(-9,{sx:.5}).to(tG.rig-.1,{sx:1},.7,'out').to(tG.ble-.06,{sx:.04},.5,'io').hide(tG.ble+.46);return n});
// bone under the roof, with the ligament between
const bt=x=>RY(x)+34+5*Math.sin(x/33)+(Math.abs(x)<150?44*Math.exp(-((x/96)**4)):0),BN=(()=>{const p=[];for(let x=-790;x<=790;x+=10)p.push([x,bt(x)]);return[[...p,[790,620],[-790,620]]]})();
Gg.add(S.paper([-1,1].map(s=>{const p=[],q=[];for(let x=HW-6;x<=790;x+=14){p.push([s*x,RY(x)-14]);q.unshift([s*x,bt(x)+20])}return[...p,...q,[s*(HW+16),RY(HW)+22],[s*(HW-2),RY(HW)+12]]}),{z:-14,color:'#c9505a',to:'#6d1826',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,paint:c=>{flood(c,'#8e2436');const l=[];for(let x=-790;x<=790;x+=9)l.push([[x,RY(x)-10],[x+9*Math.sin(x/50),bt(x)+18]]);M.lines(c,l,{color:'#f3a79c',w:2.6,a:.75})}}));
const clot=S.paper([[[-176,0],[-120,-16],[-60,-9],[0,-18],[70,-10],[130,-17],[176,-2],[176,60],[-176,60]]],{y:RY(HW)+2,z:-12,color:'#8c1529',to:'#4a0a18',lift:4,thick:4,rough:1.8,plies:0,a:0,px:0,py:0});clot.to(tG.ble+.2,{a:1},.2);Gg.add(clot);
Gg.add(S.paper(BN,{z:-8,color:'bone',to:'#8a5f36',lift:16,thick:6,rough:1.3,plies:0,px:0,py:0,res:1,paint:c=>{flood(c,lin(c,-300,220,240,520,[[0,'#f3dba8'],[.5,'#d5ad70'],[1,'#8f6236']]));M.plies(c,BN,{n:3,step:12,color:'#e2c188',to:'#caa064',lift:5,rough:1.2});windows(c,foam({x0:-790,y0:250,x1:790,y1:600,seed:21,strut:11,tries:4200,size:(x,y)=>y<bt(x)+42?0:36+18*H1(Math.round(x),2)}),26,62);flood(c,rad(c,0,230,30,230,[[0,'rgba(150,20,40,.6)'],[1,'rgba(150,20,40,0)']]))}}));

// the repair goes in from the bottom, layer on layer
const lay=[[RY(HW)-8,96,3],[RY(HW)-100,102,5],[RY(HW)-198,0,8]].map(([y1,h,sd],i)=>{const y0=i===2?FY+3:y1-h,f=noise1(sd),up=[],dn=[];for(let x=-184;x<=184;x+=8){up.push([x,y0+(i===2?1.4*Math.sin(x/40):f(x/30)*9)]);dn.unshift([x,y1+(i?14:4)+f(x/34+9)*7])}return S.paper([[...up,...dn]],{z:-4+i*.4,color:'#eef1f2',to:'#9eabb8',tex:.35,lift:8,thick:4,rough:1,plies:0,px:0,py:y1,paint:c=>{mtaFlood(c,-190,y0-14,380,y1-y0+40,sd,520);M.lines(c,[up.map(([x,y])=>[x,y+7])],{color:'#ffffff',w:4,a:.7})}})});
const TT3=[tG.sea-.02,tG.sea+(tG.mta-tG.sea)*.52,tG.mta-.02];lay.forEach((n,i)=>{n.show(TT3[i]-.17).set(-9,{y:-300,sx:.46,sy:1.25}).to(TT3[i]-.17,{y:-46},.15,'in').to(TT3[i]-.02,{y:0,sx:1.04,sy:.9},.08,'out').to(TT3[i]+.06,{sx:1,sy:1},.22,'spring')});Gg.add(lay);
// the two halves of the floor
const dent=S.paper([BL,BR2],{z:4,color:'#e2bd85',to:'#a9743f',lift:36,thick:12,rough:.5,plies:0,px:0,py:0,res:1.1,edge:'#6b3f1c',paint:c=>{
 flood(c,lin(c,-300,-150,280,360,[[0,'#f8e4b8'],[.5,'#e2bb80'],[1,'#a26d3a']]));
 for(const s of[-1,1]){const A=[],Q=[];for(let i=0;i<92;i++){const x=HW-40+i*7.4,l=[];for(let k=0;k<=12;k++){const u=k/12;l.push([s*(x+(x-HW)*.12*u+Math.sin(u*TAU)*9),lerp(FY-40,RY(x)+20,u)])}(i%2?A:Q).push(l)}M.lines(c,A,{color:'#7b4a1c',w:1.8,a:.42});M.lines(c,Q,{color:'#fffaf0',w:1.8,a:.6})}
 for(const O of[BL,BR2]){M.lines(c,[7,15,25].map(d=>O.slice(2,-2).filter(q=>q[1]>FY+40&&Math.abs(q[0])>HW+20).map(([x,y])=>[x,y-d])),{color:'#6b4319',w:2,a:.4});M.lines(c,[O.filter(q=>q[1]<FY+4).map(([x,y])=>[x,y+7]),O.filter(q=>q[1]<FY+4).map(([x,y])=>[x,y+17])],{color:'#fff8e2',w:7,a:.6})}
 for(const s of[-1,1])M.lines(c,[9,20,33].map(d=>wall(s).map(([x,y])=>[x+s*d,y])),{color:'#8a5a2c',w:2.4,a:.34,emboss:.8});
 for(const s of[-1,1]){const cn=line([[s*372,FY-14],[s*384,FY+40],[s*420,60],[s*470,190],[s*530,330],[s*600,520]],8),w0=u=>78*Math.pow(1-u,2.2)+44,stp=cn.filter((_,i)=>i%5===0);M.plies(c,G.strip(stp,u=>w0(u)+44),{n:3,step:8,first:.5,color:'#d3a669',to:'#efd3a0',lift:4,rough:.8});M.hole(c,G.strip(stp,w0),{color:'#7a3a26',to:'#34120f',depth:13,rough:.9,lip:'rgba(255,240,206,.9)'});M.hole(c,G.strip(stp,u=>w0(u)*.62),{color:'#4a1a16',to:'#1c0908',depth:9,rough:.9,lip:'rgba(236,160,120,.4)'});M.lines(c,[cn.map(([x,y],i)=>[x-10+3*Math.sin(i/5),y+30]),cn.map(([x,y],i)=>[x+8+3*Math.cos(i/4),y+44])],{color:'#c9564f',w:6,a:.75,taper:.4})}
 flood(c,rad(c,-40,-120,260,860,[[0,'rgba(255,240,200,.1)'],[.4,'rgba(255,240,200,0)'],[1,'rgba(18,8,30,.6)']]))}});Gg.add(dent);
// torn, stained splinters along both walls, scraped away one after another
const pS=tG.cle-.02,pL2=Math.max(.6,tG.sto-.12-pS),N1=6,wt=(s,i)=>pS+pL2*(s<0?.02+.4*(i+.6)/N1:.56+.42*(i+.6)/N1);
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
const pel=S.group({z:26}),CB=G.blob(0,0,143,128,{seed:9,amp:.07}),prong=(s,z)=>S.paper(G.strip([[s*10,-92],[s*22,-150],[s*40,-260],[s*52,-460],[s*58,-820]],u=>18+16*u),{z,color:'#d3dce7',to:'#56657e',tex:.18,lift:22,thick:5,rough:.1,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,s*30-24,0,s*30+34,0,[[0,'#7e8da5'],[.3,'#ffffff'],[.6,'#c2cdd9'],[1,'#5b6a83']]));for(let i=0;i<5;i++)M.lines(c,[[[s*4,-100-i*9],[s*34,-104-i*9]]],{color:'#3d4a60',w:3,a:.6})}});
pel.add(prong(-1,-4),S.paper(CB,{z:0,color:'#fffaf0',to:'#cfc3b2',tex:.5,lift:26,thick:8,rough:4,plies:0,px:0,py:128,paint:c=>{flood(c,rad(c,-40,-50,10,210,[[0,'#ffffff'],[.6,'#f3ead9'],[1,'#b9ab99']]));const r=rng(4);for(let i=0;i<170;i++){const a=r()*TAU,q=r()*130,x=Math.cos(a)*q,y=Math.sin(a)*q*.9,b=r()*TAU,l=30+r()*50,k=(r()-.5)*40;M.lines(c,[[[x,y],[x+Math.cos(b)*l*.5-Math.sin(b)*k,y+Math.sin(b)*l*.5+Math.cos(b)*k],[x+Math.cos(b)*l,y+Math.sin(b)*l]]],{color:i%3?'#ffffff':'#a3937f',w:i%3?2.4:1.8,a:i%3?.6:.34,emboss:.5})}}}));
const soak=S.paper([[...CB[0].filter(q=>q[1]>34),...(()=>{const o=[];for(let x=-134;x<=134;x+=5)o.push([x,44+10*Math.sin(x/19)+9*Math.sin(x/7+1)-(H1(x+200,2)>.72?22:0)]);return o})()]],{z:1,color:'#c2303e',to:'#8c1529',lift:0,shadow:0,thick:0,rim:0,rough:2.4,plies:0,dir:'up',px:0,py:128,paint:c=>{flood(c,lin(c,0,20,0,130,[[0,'#ee9a98'],[.3,'#d5444f'],[1,'#8c1529']]));const r=rng(6);for(let i=0;i<90;i++){const x=(r()-.5)*260,y=20+r()*110;M.lines(c,[[[x,y],[x+20*(r()-.5),y-16],[x+30*(r()-.5),y-34]]],{color:'#ffb3ad',w:2,a:.4,emboss:.4})}}});soak.set(-9,{wipe:0}).to(tG.ble-.02,{wipe:1},.4,'out');pel.add(soak,prong(1,4));
const pY=24;pel.set(-9,{x:30,y:-900,rot:4}).to(tG.sto-.1,{x:0,y:FY-96,rot:0},Math.max(.24,tG.ble-tG.sto-.02),'soft').to(tG.ble-.02,{y:pY},.24,'io').to(tG.ble+.22,{y:pY+10},.16,'sine').to(tG.and+.02,{y:-900,x:40,rot:5},.36,'in').hide(tG.and+.42);
pel.kids[1].to(tG.ble-.02,{sx:1.07,sy:.9},.22,'out').to(tG.and+.02,{sx:1,sy:1},.2,'out');soak.to(tG.ble-.02,{sx:1.07,sy:.9},.22,'out').to(tG.and+.02,{sx:1,sy:1},.2,'out');Gg.add(pel);
wel.to(tG.cle-.3,{y:wl(FY+44)},.6,'io').to(tG.ble-.02,{y:wl(RY(HW)+6)},.3,'io').to(tG.ble+.34,{y:wl(RY(HW)+70)},.3,'io');boil.to(tG.cle-.3,{m:.42,y:FY+44},.6,'io').to(tG.ble-.1,{m:0},.1);
// plugger packs the pale cement
const plu=S.group({z:28});plu.add(S.paper([[[-52,0],[52,0],[50,-20],[30,-58],[24,-150],[34,-330],[44,-800],[-44,-800],[-34,-330],[-24,-150],[-30,-58],[-50,-20]]],{color:'#dfe7f0',to:'#5d6d86',tex:.18,lift:24,thick:6,rough:.1,plies:0,px:0,py:0,res:1.1,paint:c=>{flood(c,lin(c,-46,0,46,0,[[0,'#76869e'],[.26,'#ffffff'],[.46,'#dbe3ec'],[.7,'#8c9cb3'],[.86,'#c9d3df'],[1,'#4d5c75']]));for(let k=0;k<4;k++)M.lines(c,[[[-60,-190-k*13],[60,-186-k*13]]],{color:'#35425a',w:5,a:.55});M.lines(c,[[[-60,-7],[60,-7]]],{color:'#ffffff',w:4,a:.8})}}));
plu.set(-9,{y:-760});{const lv=[RY(HW)-104,RY(HW)-202,FY];TT3.forEach((u,i)=>{plu.to(u-.17,{y:lv[i]-8},.15,'in').to(u-.02,{y:lv[i]+5},.07,'out');if(i<2)plu.to(u+.07,{y:lv[i]-330},.1,'io')})}plu.to(tG.mta+.24,{y:FY+1},.1,'sine').to(tG.mta+.4,{y:-820},.4,'in').hide(tG.mta+.84);Gg.add(plu);
// flush with the floor: a line of light runs across
Gg.add(S.dyn((c,t)=>{const u=clamp((t-tG.mta-.55)/.55);if(u<=0||u>=1)return;const x=lerp(-420,420,E.io?E.io(u):u);c.globalCompositeOperation='screen';c.fillStyle=lin(c,x-150,0,x+150,0,[[0,'rgba(255,244,200,0)'],[.5,`rgba(255,244,200,${.9*Math.sin(u*Math.PI)})`],[1,'rgba(255,244,200,0)']]);c.fillRect(x-150,FY-4,300,9);c.globalCompositeOperation='source-over'},{z:18}));
Gg.add(lightPass({z:40,r0:300,r1:780,dark:.52,warm:.12,py:-140,ink:'16,8,34'}));
Gg.set(-9,{x:-700}).to(tG.in,{x:540},.56,'io').to(tG.rig-.1,{s:1.05},.7,'io').to(tG.cle+.2,{s:1.02},2,'sine').to(TT3[2]-.02,{y:964},.06,'out').to(TT3[2]+.05,{y:960},.4,'spring').to(tG.mta+.3,{s:1},.9,'io');
S.sfx(tG.in,'whoosh',.7);S.sfx(pS+.05,'tear',.6);S.sfx(pS+pL2*.58,'tear',.6);S.sfx(tG.ble,'thud',.4);TT3.forEach((u,i)=>S.sfx(u,'tap',.7+.15*i));
}

// ===================== H (b8): a museum hall. the guide is a tablet; what it stands on is a dog, and an empty outline of a person =====================
const tH={in:B.b8.t0-.2,imm:at('b8','immediate'),fav:at('b8','favorable'),but:at('b8','but'),cas:at('b8','case'),spe:at('b8','speed'),res:at('b8','rests'),mai:at('b8','mainly'),dog:at('b8','dog'),not:at('b8','not'),hum:at('b8','human'),tri:at('b8','trials')},outH=B.b9.t0+.55;
const Hg=S.group({x:540,y:960}).show(tH.in-.02).hide(outH);
{
const FLR=1044,PT=366,PH=64; // floor, top of the beam, its height
const wal=S.paper(G.rect(-1500,-900,3000,2500),{z:-60,color:'#1f4d4a',to:'#0a1f24',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,res:.6,px:0,py:0,paint:c=>{flood(c,lin(c,-600,-700,700,1100,[[0,'#3f8a80'],[.45,'#23585a'],[1,'#0c262e']]));
 for(const k of[0,1])M.cut(c,[...Array(14)].flatMap((_,i)=>G.rect((i*2+k-13)*108-44,-900,88,1862)),{color:k?'#2f716e':'#286264',to:'#12353b',lift:9,rough:.5});M.lines(c,[...Array(27)].flatMap((_,i)=>[-30,30].map(d=>[[(i-13)*108+d,-900],[(i-13)*108+d,950]])),{color:'#0b262b',w:3,a:.4});
 M.cut(c,G.rect(-1500,930,3000,120),{color:'#1c4a4c',to:'#0b2227',lift:10,rough:.5});brassH(c,G.rect(-1500,922,3000,16),922,16);brassH(c,G.rect(-1500,-560,3000,16),-560,16)}});
const lamp=x=>{const g=S.group({x,y:150,z:-52}),fan=[...Array(9)].map((_,i)=>{const a=(-162+i*18)*Math.PI/180,b=a+18*Math.PI/180,r=172-Math.abs(i-4)*9;return[[Math.cos(a)*34,Math.sin(a)*34],[Math.cos(a+.02)*r,Math.sin(a+.02)*r],[Math.cos((a+b)/2)*(r+16),Math.sin((a+b)/2)*(r+16)],[Math.cos(b-.02)*r,Math.sin(b-.02)*r],[Math.cos(b)*34,Math.sin(b)*34]]});g.add(S.glow({x:0,y:-90,r:430,color:'#ffd98c',a:.75}),S.paper(fan,{color:'#ffe9b4',to:'#c98a35',tex:.2,lift:16,thick:5,rough:.3,plies:0,px:0,py:0,paint:c=>{flood(c,rad(c,0,-20,20,210,[[0,'#fffbe2'],[.5,'#ffd983'],[1,'#c07a28']]));for(const f of fan)M.plies(c,[f],{n:2,step:9,color:'#ffe3a0',to:'#fff6d0',lift:3,rough:.2})}}),S.paper([[[-52,-26],[52,-26],[34,30],[14,66],[8,150],[-8,150],[-14,66],[-34,30]]],{color:BR[2],to:BR[0],tex:.16,lift:18,thick:6,rough:.3,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,-50,0,50,0,[[0,BR[1]],[.3,BR[4]],[.55,BR[2]],[1,BR[0]]]));brassH(c,G.rrect(-56,-30,112,18,6),-30,18);brassH(c,G.rrect(-36,24,72,12,5),24,12)}}));return g};
// person cut out of the wall: nothing behind the outline
const PHF=dense(G.svg('M0 -516 C36 -516 64 -488 64 -452 C64 -424 50 -402 30 -392 L30 -380 C52 -376 74 -376 90 -384 C112 -398 128 -422 138 -450 C134 -494 128 -540 122 -588 C116 -598 112 -608 114 -616 L200 -616 C204 -604 200 -596 194 -586 C202 -540 210 -492 212 -446 C212 -420 202 -402 188 -386 C162 -352 132 -330 118 -300 C106 -262 102 -222 102 -182 C104 -122 102 -64 98 -18 C114 -14 124 -8 124 0 L22 0 C22 -50 18 -104 8 -150 L0 -152')[0],9,false),PX=386,per=[[...PHF,...PHF.slice().reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[x+PX,y+FLR])];
const voi=S.paper(per,{z:-57,color:'#071318',to:'#020608',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,a:0,paint:c=>{flood(c,lin(c,PX-200,400,PX+200,1050,[[0,'#123339'],[1,'#03090c']]));M.hole(c,G.offset(per,-3),{color:'#0b2329',to:'#03080b',depth:30,rough:.2,lip:'rgba(160,226,210,.5)'});M.hole(c,G.offset(per,-24),{color:'#061318',to:'#010304',depth:18,rough:.2,lip:'rgba(120,190,180,.28)'})}}),
 seamL=S.dyn((c,t,n)=>{c.lineCap='round';c.lineJoin='round';for(const[d,w,k]of[[4,11,'rgba(2,10,14,.7)'],[0,9,'#ffe7b0']]){c.save();c.translate(d*.6,d);c.setLineDash([30,22]);c.lineDashOffset=0;c.lineWidth=w;c.strokeStyle=k;trace(c,per);c.stroke();c.restore()}},{z:-56,a:0});
const sha=S.paper(per,{z:-58,color:'#123238',to:'#071a1f',lift:14,thick:4,rough:.4,plies:0}); // before the light comes on it looks like a second bearer
const flo=S.paper(G.rect(-1500,FLR-6,3000,560),{z:-58,color:'#6d4a32',to:'#1d1418',lift:10,thick:4,rough:.4,plies:0,res:.62,paint:c=>{flood(c,lin(c,0,FLR,0,FLR+420,[[0,'#a87a50'],[.3,'#6d4a34'],[1,'#1d141a']]));for(let i=0;i<8;i++){const y=FLR+4+i*i*9+i*14;M.lines(c,[[[-1500,y],[1500,y+2]]],{color:'#24140f',w:4,a:.6,emboss:.5})}for(let i=-14;i<=14;i++)M.lines(c,[[[i*110,FLR],[i*260,FLR+500]]],{color:'#24140f',w:4,a:.45,emboss:.5});M.lines(c,[[[-1500,FLR+2],[1500,FLR+2]]],{color:'#ffe0b0',w:5,a:.5})}});
// ---- the dog, a seated beagle. 0,0 = floor under its chest, 620 tall ----
const dg=S.group({x:-356,y:FLR,px:0,py:0}),DS=(d,c0,c1,o,pt,np=3)=>{const sh=typeof d==='string'?G.svg(d):d,n=S.paper(sh,{color:c0,to:c1,lift:18,thick:7,rough:.7,plies:0,px:0,py:0,res:.9,...o,paint:c=>{const b=G.bbox(sh);flood(c,lin(c,b.x,b.y,b.x+b.w*.7,b.y+b.h,[[0,mix(c0,'#ffffff',.22)],[.45,c0],[1,c1]]));M.plies(c,sh,{n:np,step:13,first:.8,color:mix(c0,c1,.25),to:mix(c0,'#ffffff',.18),lift:6,rough:1});pt&&pt(c,b)}});return n},fur=(c,L,k,o={})=>M.lines(c,L.map(([x,y,a,l])=>{const r=a*Math.PI/180;return[[x,y],[x+Math.cos(r)*l*.5-Math.sin(r)*l*.1,y+Math.sin(r)*l*.5+Math.cos(r)*l*.1],[x+Math.cos(r)*l,y+Math.sin(r)*l]]}),{color:k,w:4.6,taper:.8,a:.5,emboss:.7,...o}),fr=(sd,n,x,y,w,h,a)=>{const r=rng(sd);return[...Array(n)].map(()=>[x+r()*w,y+r()*h,a+(r()-.5)*40,20+r()*24])};
const tail=DS('M-176 -34 C-240 -10 -330 -26 -372 -92 C-392 -128 -404 -176 -388 -196 C-372 -206 -362 -176 -348 -146 C-322 -96 -262 -84 -190 -92Z','#5a3a2a','#2c1a18',{z:-6,px:-180,py:-60},(c)=>{M.cut(c,G.svg('M-404 -210 L-340 -210 L-338 -138 C-352 -124 -372 -118 -386 -122Z'),{color:'#fff4df',to:'#cbb497',lift:5,rough:1.4})});tail.sway({rot:5,period:.8});
const legF=DS('M34 -260 L112 -250 C110 -170 104 -90 112 -46 C134 -40 162 -30 164 -6 L160 4 L44 4 C40 -80 40 -160 34 -260Z','#d9c6aa','#8f7a66',{z:-4,x:44});
const body=DS('M-34 -548 C-64 -500 -78 -440 -108 -372 C-150 -290 -196 -210 -206 -120 C-212 -60 -206 -20 -186 4 L-20 4 L60 -60 C104 -110 128 -190 134 -262 C140 -330 118 -392 98 -440 L60 -560Z','#a9693a','#5a3322',{z:-2},c=>{M.cut(c,G.svg('M-60 -560 C-90 -470 -128 -390 -166 -310 C-216 -220 -224 -110 -214 20 L-130 20 C-120 -80 -96 -170 -60 -230 C-20 -300 -10 -380 -14 -470Z'),{color:'#4a2f28',to:'#241517',lift:8,rough:1.6});M.cut(c,G.svg('M70 -470 C120 -430 160 -330 142 -240 C128 -160 100 -100 60 -50 C40 -120 46 -210 56 -290 C62 -350 50 -420 70 -470Z'),{color:'#fff3dc',to:'#cdb597',lift:8,rough:1.8});fur(c,fr(3,34,-170,-420,110,360,100),'#8a6350');fur(c,fr(5,26,58,-400,66,300,96),'#a08466');fur(c,fr(8,22,-70,-460,110,330,98),'#f0b27c',{a:.4})});
const hau=DS('M-196 -60 C-196 -150 -150 -214 -86 -214 C-22 -212 14 -160 8 -104 C6 -74 -6 -54 -16 -40 C24 -40 66 -36 78 -14 L76 4 L-176 4 C-190 -14 -196 -36 -196 -60Z','#b87542','#6a3c25',{z:2},c=>{M.cut(c,G.svg('M-60 -34 C-10 -46 60 -46 84 -14 L84 12 L-80 12Z'),{color:'#fff3dc',to:'#cbb294',lift:7,rough:1.4});fur(c,fr(13,34,-170,-190,150,130,70),'#f1b98a',{a:.45});fur(c,fr(17,20,-170,-170,150,130,76),'#6b3a22');M.lines(c,[[[26,-20],[28,2]],[[50,-20],[53,2]]],{color:'#6a4a36',w:5,a:.6})});
const legN=DS('M20 -300 C60 -312 104 -296 114 -262 C112 -180 100 -100 106 -48 C130 -42 158 -30 160 -8 L156 4 L36 4 C34 -80 26 -170 20 -300Z','#fff1d8','#bda282',{z:6},c=>{fur(c,fr(21,18,36,-280,60,200,94),'#a98a68');M.lines(c,[[[116,-22],[118,2]],[[136,-20],[139,2]]],{color:'#6a4a36',w:5,a:.6})});
const head=S.group({z:10,px:0,py:-520});
head.add(DS('M-64 -574 C-54 -612 0 -628 46 -622 C84 -616 104 -598 110 -566 C134 -560 170 -556 190 -540 C206 -524 206 -492 194 -474 C176 -448 140 -438 112 -442 C84 -436 40 -450 0 -468 C-40 -490 -70 -530 -64 -574Z','#b9713d','#6f3f26',{},c=>{M.cut(c,G.svg('M64 -640 C60 -606 72 -580 104 -556 C88 -526 84 -480 100 -430 L240 -430 L240 -566 C180 -572 130 -566 112 -574 C100 -590 88 -612 92 -640Z'),{color:'#fff4df',to:'#d6bf9f',lift:7,rough:1});M.lines(c,[[[200,-486],[168,-472],[136,-476],[110,-460]]],{color:'#5a3626',w:6,a:.8,taper:.5});for(const[x,y]of[[152,-500],[140,-492],[162,-490],[130,-502]])M.hole(c,G.ellipse(x,y,3.6),{color:'#6a4a36',depth:2,rough:0});M.cut(c,G.svg('M168 -548 C196 -552 216 -538 212 -518 C204 -504 178 -506 170 -520Z'),{color:'#3a2a30',to:'#0c080c',lift:7,rough:.3});M.lines(c,[[[180,-539],[194,-538]]],{color:'#ffffff',w:5,a:.7});M.hole(c,G.ellipse(80,-556,17,16),{color:'#fff1d8',to:'#c79a68',depth:4,rough:.2});M.cut(c,G.ellipse(83,-555,12.6),{color:'#4a2716',to:'#140a08',lift:3,rough:0});M.cut(c,G.ellipse(87,-560,4.2),{color:'#ffffff',lift:1,rough:0});M.lines(c,[[[54,-582],[76,-588],[98,-580]]],{color:'#4a2716',w:7,a:.7,taper:.7});fur(c,fr(29,20,-40,-600,110,110,20),'#f3bd8b',{a:.4})}),
 DS('M-20 -606 C-62 -606 -96 -560 -104 -500 C-110 -450 -94 -398 -58 -392 C-22 -390 6 -430 16 -484 C24 -530 22 -590 -20 -606Z','#7d4629','#3d2018',{z:10,px:-14,py:-596,lift:26},c=>{fur(c,fr(31,26,-86,-570,80,150,96),'#d18f5f',{a:.42});fur(c,fr(37,22,-86,-570,80,150,96),'#2c1712')},1));
head.kids[1].sway({rot:2,period:2.2});
const col=S.paper(G.strip([[-74,-440],[-30,-410],[40,-398],[104,-414]],34),{z:8,color:'#c43a45',to:'#741426',lift:12,thick:5,rough:.4,plies:0,paint:c=>{M.lines(c,[[[-74,-430],[-30,-400],[40,-388],[104,-404]],[[-74,-450],[-30,-420],[40,-408],[104,-424]]],{color:'#ffd6c0',w:3,a:.6});for(let i=0;i<5;i++)M.cut(c,G.ellipse(-52+i*36,-424+13*Math.sin(i*.9),6),{color:'#ffe9ae',to:'#a86b1c',lift:3,rough:0})}}),tag=S.paper(G.ellipse(66,-368,25),{z:9,color:'#f8d274',to:'#a86b1c',tex:.16,lift:12,thick:4,rough:.1,plies:0,px:62,py:-396,paint:c=>{flood(c,rad(c,58,-376,3,34,[[0,'#fff6cf'],[.6,'#e9b34f'],[1,'#a86b1c']]));M.hole(c,G.tf(G.svg(MT.mol),{x:66,y:-370,s:.27}),{color:'#6d3f10',to:'#4a2708',depth:3,rough:0})}});tag.sway({rot:7,period:1.3});
dg.add(tail,legF,body,hau,legN,col,tag,head);
// ---- beam and tablet, one stiff piece: its balance point is the dog's head ----
const top=S.group({z:0,px:-330,py:PT+PH});
top.add(S.paper(G.rrect(-760,PT,1520,PH,14),{color:'#8a5a34',to:'#3b2216',lift:22,thick:16,rough:.7,plies:0,px:0,py:0,res:.9,paint:c=>{flood(c,lin(c,-600,PT,600,PT+PH,[[0,'#c98d58'],[.5,'#97633a'],[1,'#5b3722']]));const f=noise1(4),l=[],m=[];for(let i=0;i<11;i++){const p=[];for(let k=0;k<=40;k++)p.push([-760+k*38,PT+3+i*6+f(k/5+i*.4)*7]);(i%2?l:m).push(p)}M.lines(c,l,{color:'#3b2012',w:2.6,a:.5});M.lines(c,m,{color:'#ffd9a4',w:2,a:.35});for(const x of[-690,-240,240,690])M.cut(c,G.ellipse(x,PT+PH/2,11),{color:'#fff0bd',to:'#8a5716',lift:4,rough:0})}}));
const TW=980,TH=704,slab=S.paper(G.rrect(-TW/2,-346,TW,TH+8,26),{z:4,color:'#f3ead8',to:'#c9b797',lift:26,thick:20,rough:.9,plies:0,px:0,py:0,res:1.1,edge:'#8f7a5c',paint:c=>{flood(c,lin(c,-400,-346,380,360,[[0,'#fffaf0'],[.5,'#f0e5cf'],[1,'#c8b594']]));M.plies(c,G.rrect(-TW/2,-346,TW,TH+8,26),{n:2,step:14,color:'#e9dcc2',to:'#fbf4e4',lift:5,rough:.8});
 M.lines(c,[[[-432,-208],[432,-208]]],{color:'#8a6a48',w:4,a:.7})}});top.add(slab);const ttl=S.paper(G.rect(-452,-318,904,106),{z:15.5,color:'#fff',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,px:0,py:0,res:1.15,paint:c=>{c.clearRect(-3000,-3000,6000,6000);c.globalCompositeOperation='source-over';carve(c,'Time of repair',-430,-240,74,{al:'left',color:'#3a2a24',to:'#5d463a',depth:5,lip:'rgba(255,255,255,.95)',w:800})}});top.add(ttl);ttl.to(tH.but-.02,{a:0},.26,'out');
const ROWS=[['Favorable','Immediate repair','#5fb573','#1f6a3e','#f0fae9'],['Questionable','Delayed repair','#f3bf4d','#a86c18','#fff6dc'],['Unfavorable','No repair','#e2565f','#8f1c32','#ffe9e4']];
const ico=(c,x,y,i)=>{M.cut(c,G.rrect(x-68,y-68,136,136,20),{color:['#d3ecd0','#fdeabd','#fbd0cb'][i],to:['#93c79a','#e2b765','#d88c8c'][i],lift:6,rough:.3});c.save();trace(c,G.rrect(x-68,y-68,136,136,20));c.clip();toothInk(c,'mol',x,y+(i===2?-14:-6),i===2?.98:1.02,0,{socket:false,rich:true,lift:5});const Y=y+(i===2?-14:-6);
 if(i===0){M.hole(c,G.blob(x,Y+12,10,13,{seed:3,amp:.14}),{color:'#6b2a20',depth:3,rough:.2});M.cut(c,G.blob(x,Y+12,8.6,11.4,{seed:3,amp:.14}),{color:'#ffffff',to:'#c3ced9',lift:3,rough:.2})}
 if(i===1){M.hole(c,G.blob(x,Y+11,11,13,{seed:4,amp:.2}),{color:'#a51d30',to:'#4a0a18',depth:4,rough:.2});M.cut(c,G.ellipse(x+40,y+36,27),{color:'#fffdf4',to:'#dccaa4',lift:6,rough:0});M.lines(c,[[[x+40,y+36],[x+40,y+19]],[[x+40,y+36],[x+52,y+42]]],{color:'#33200a',w:5,a:1,taper:1,emboss:.2});for(let k=0;k<12;k++){const a=k/12*TAU;M.lines(c,[[[x+40+Math.cos(a)*22,y+36+Math.sin(a)*22],[x+40+Math.cos(a)*25,y+36+Math.sin(a)*25]]],{color:'#8a5a2c',w:2.4,a:.9})}}
 if(i===2){M.hole(c,G.blob(x,Y+9,14,15,{seed:6,amp:.24}),{color:'#8c1529',to:'#30060f',depth:5,rough:.2});M.cut(c,G.svg('M'+(x-6)+' '+(Y+14)+' C'+(x-10)+' '+(Y+34)+' '+(x-26)+' '+(Y+46)+' '+(x-22)+' '+(Y+62)+' C'+(x-12)+' '+(Y+78)+' '+(x+14)+' '+(Y+78)+' '+(x+22)+' '+(Y+62)+' C'+(x+24)+' '+(Y+46)+' '+(x+10)+' '+(Y+34)+' '+(x+6)+' '+(Y+14)+'Z'),{color:'#d8303c',to:'#7d1226',lift:5,rough:.8})}c.restore()};
const rows2=ROWS.map(([a,b,c0,c1,c2],i)=>{const y=-184+i*174,h=156,n=S.paper(G.rrect(-452,y,904,h,20),{z:16,color:c0,to:c1,tex:.4,lift:16,thick:10,rough:.5,plies:0,px:0,py:y+h/2,res:1.15,paint:c=>{flood(c,lin(c,-446,y,200,y+h*1.6,[[0,mix(c0,'#ffffff',.3)],[.4,c0],[1,c1]]));M.plies(c,G.rrect(-452,y,904,h,20),{n:2,step:8,color:mix(c0,c1,.25),to:mix(c0,'#ffffff',.14),lift:4,rough:.4});ico(c,-366,y+h/2,i);c.textAlign='left';
 carve(c,a,-284,y+h/2-2,58,{al:'left',color:i===1?'#3a2208':mix(c1,'#000000',.35),to:mix(c1,'#000000',.1),depth:4,lip:'rgba(255,255,255,.55)',w:800});c.font=font(50,800);c.fillStyle='rgba(0,0,0,.28)';c.fillText(b,-281,y+h/2+55);c.fillStyle=i===1?'#fffdf2':'#ffffff';c.fillText(b,-282,y+h/2+53)}});return n});top.add(rows2);
const med=S.group({x:330,y:-108,z:34}),MD=[...Array(56)].map((_,i)=>{const a=i/56*TAU,r=i%2?98:90;return[Math.cos(a)*r,Math.sin(a)*r]});med.add(S.paper([MD],{color:'#e9b34f',to:'#a4681c',tex:.18,lift:26,thick:8,rough:.2,plies:0,px:0,py:0,res:1.2,paint:c=>{flood(c,rad(c,-30,-36,6,140,[[0,'#fff3c4'],[.45,'#f0bf55'],[1,'#a4681c']]));M.hole(c,G.ellipse(0,0,72),{color:'#d99b34',to:'#f6d179',depth:6,rough:.2,lip:'rgba(255,250,224,.9)'});M.cut(c,G.strip([[-38,2],[-12,30],[40,-32]],24),{color:'#2f8a50',to:'#14512f',lift:8,rough:.3})}}));top.add(med);
Hg.add(wal,S.glow({x:-20,y:40,r:900,color:'#ffe2a0',a:.55,z:-57}),lamp(-800),lamp(800),flo);
// light: a warm cone over the dog, then one over the gap
const cone=(x,a)=>{const cv=createCanvas(320,360),q=cv.getContext('2d');q.scale(.4,.4);for(let i=0;i<14;i++){const u=i/13,w0=lerp(30,120,u),w1=lerp(140,400,u);q.fillStyle=lin(q,0,0,0,760,[[0,'rgba(255,230,165,.075)'],[1,'rgba(255,230,165,.03)']]);q.beginPath();q.moveTo(400-w0,0);q.lineTo(400+w0,0);q.lineTo(400+w1,760);q.lineTo(400-w1,760);q.fill()}q.save();q.translate(400,760);q.scale(1,.2);q.fillStyle=rad(q,0,0,10,400,[[0,'rgba(255,236,180,.85)'],[1,'rgba(255,236,180,0)']]);q.fillRect(-400,-400,800,800);q.restore();return S.dyn(c=>{c.save();c.globalCompositeOperation='screen';c.drawImage(cv,x-400,FLR-748,800,900);c.restore()},{a,z:-57.5})};
const c1=cone(-330,.3),c2=cone(PX,0);Hg.add(c1,c2,voi,seamL,sha,dg,top);
// an onlooker in the dark, back to us
const vis=S.paper(G.tf(G.svg('M-300 420 C-300 250 -240 190 -110 160 C-70 150 -52 130 -56 100 C-92 78 -118 30 -116 -30 C-116 -110 -64 -150 0 -150 C64 -150 116 -110 116 -30 C118 30 92 78 56 100 C52 130 70 150 110 160 C240 190 300 250 300 420Z'),{s:1.15}),{x:770,y:850,z:150,color:'#10252d',to:'#040a10',lift:40,thick:9,rough:.4,plies:0,res:.7,px:0,py:0,paint:c=>{flood(c,lin(c,-260,-160,160,260,[[0,'#2c5257'],[.22,'#15323a'],[1,'#050c12']]));for(let i=0;i<30;i++){const u=i/29*2-1;M.lines(c,[[[u*40+10,-168],[u*128,-90],[u*146,0],[u*104,112]]],{color:i%2?'#02070b':'#4a7d80',w:4,a:.42,taper:.5})}M.cut(c,G.strip([[-150,190],[-70,176],[0,182],[70,176],[150,190]],30),{color:'#214950',to:'#0a1b21',lift:8,rough:.5});M.lines(c,[[[-250,230],[-140,196],[-60,186]],[[250,230],[140,196],[60,186]]],{color:'#3f7073',w:6,a:.5})}});vis.from(tH.but+.1,{x:1250,y:1000},1.1,'out').sway({y:4,period:3.4});
Hg.add(vis);
const lpH=lightPass({x:540,y:960,r0:330,r1:800,dark:.5,warm:.12,px:-40,py:-40,ink:'4,14,22'});lpH.show(tH.in+.1).hide(outH).from(tH.in+.1,{a:0},.4,'sine');
// moves: the hall comes up, the tablet lands, the line that matters steps forward
Hg.set(-9,{y:1900}).to(tH.in,{y:960},.5,'soft');top.set(-9,{y:0});slab.set(-9,{shade:0});
S.sfx(tH.in,'slide',.8);S.sfx(tH.in+.42,'thud',.8);
rows2.forEach((n,i)=>n.from(tH.in+.3+i*.09,{x:760+i*60},.42,'soft'));
rows2[0].to(tH.imm-.05,{s:1.06,z:44},.32,'back').to(tH.but+.1,{s:1,z:16},.5,'io');for(const n of[rows2[1],rows2[2]])n.to(tH.imm-.05,{shade:.34},.35,'out').to(tH.but+.2,{shade:.05},.6,'io');
med.set(-9,{s:0,rot:-60}).to(tH.fav-.08,{s:1.1,rot:0},.26,'back').to(tH.fav+.2,{s:1},.3,'spring');S.sfx(tH.fav+.05,'thud',.8);S.sfx(tH.imm,'slide',.5);
const CS=.56,CY=742;Hg.to(tH.imm-.1,{s:1.03},1.6,'sine').to(tH.but-.02,{s:CS,y:CY},Math.max(.95,tH.res-tH.but-.05),'io').to(tH.res+.1,{s:CS*1.025},3,'sine');S.sfx(tH.but,'whoosh',.8);
// the dog is in the dark until its name is spoken
for(const n of dg.kids)n.kids?n.kids.forEach(q=>q.set(-9,{shade:.62}).to(tH.dog-.12,{shade:0},.2,'out')):n.set(-9,{shade:.62}).to(tH.dog-.12,{shade:0},.2,'out');c1.to(tH.dog-.12,{a:1},.2,'out');head.to(tH.dog-.02,{rot:-3.4,y:5},.12,'out').to(tH.dog+.12,{rot:0,y:0},.7,'spring');dg.to(tH.dog-.02,{sy:.985},.1,'out').to(tH.dog+.1,{sy:1},.6,'spring');S.sfx(tH.dog-.1,'pop',.7);
// light on the right: only an outline. the beam gives way
c2.to(tH.not+.02,{a:1},.16,'out');voi.to(tH.not+.02,{a:1},.12,'out');seamL.to(tH.not+.08,{a:1},.2,'out');sha.to(tH.not+.02,{a:0},.12,'out');S.sfx(tH.not,'pop',.7);
top.to(tH.hum-.02,{rot:.9},.1,'out').to(tH.hum+.1,{rot:6.2},.42,'in').to(tH.hum+.52,{rot:4.9},.18,'out').to(tH.hum+.7,{rot:5.5},.4,'io');S.sfx(tH.hum+.08,'tear',.7);S.sfx(tH.hum+.5,'thud',1);head.to(tH.hum+.5,{y:9,rot:3},.1,'out').to(tH.hum+.6,{y:3,rot:2},.6,'spring');
Hg.add(S.dyn((c,t)=>{for(let i=0;i<26;i++){const b=tH.hum+.12+H1(i,1)*.55,u=t-b;if(u<0||u>1)continue;const x=PX+(H1(i,2)-.5)*700,y=PT+80+(H1(i,3)-.5)*30+620*u*u+40*u;if(y>FLR)continue;c.globalAlpha=1-u*.6;grain(c,x,y,5+H1(i,4)*8,i,u*7,['#c98d58','#e9c89a','#8a5a34','#f0e5cf'])}},{z:30}));
}

// ===================== I (b9): the finished tooth, a timer you turn over again. fourteen plates in the ring = the fourteen years it was followed =====================
const tI={in:B.b9.t0-.18,flo:at('b9','floor'),isn:at('b9',"isn't"),aut:at('b9','automatic'),ext:at('b9','extraction'),hea:at('b9','healed'),stl:at('b9','still'),chk:at('b9','checking'),yrs:at('b9','years')};
const Ig=S.group({x:540,y:960}).show(tI.in-.02);
{
const CY=-30,HS=.625,RS={res:.72};
// dawn: scalloped rings, night at the edge, gold in the middle
Ig.add(S.paper([[...[...Array(57)].map((_,i)=>{const x=-700+i*25;return[x,470+16*Math.abs(Math.sin(i*Math.PI/4))]}),[700,-1180],[-700,-1180]]],{z:-90,color:'#1b2350',to:'#0c1030',lift:30,thick:8,rough:.3,plies:0,px:0,py:0,paint:c=>{flood(c,rad(c,0,CY,60,900,[[0,'#ffd98a'],[.3,'#d9825a'],[.6,'#4a2f6a'],[1,'#12173c']]));
 const pal=['#141a42','#1f2558','#33306c','#56397a','#834a7c','#b26272','#d98560','#f0ad5e','#fccf78'];for(let k=0;k<9;k++){const R=720-k*70,n=44-k*3,p=[];for(let i=0;i<n*6;i++){const a=i/(n*6)*TAU+k*.07,q=R+13*Math.abs(Math.sin(i/6*Math.PI));p.push([Math.cos(a)*q,CY+Math.sin(a)*q])}M.cut(c,[p],{color:pal[k],to:mix(pal[k],'#0c1030',.42),lift:12,rough:.5,paint:q=>{const l=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU+k*.07;l.push([[Math.cos(a)*(R-78),CY+Math.sin(a)*(R-78)],[Math.cos(a)*(R+6),CY+Math.sin(a)*(R+6)]])}M.lines(q,l,{color:k>5?'#fff0c0':'#0a0e2a',w:2.4,a:k>5?.35:.3,emboss:.5})}})}
 flood(c,lin(c,0,120,0,470,[[0,'rgba(12,14,44,0)'],[1,'rgba(10,12,38,.8)']]))}}));
const sunI=S.glow({x:0,y:CY,r:430,color:'#ffe9ae',a:.5,z:-80});Ig.add(sunI);
// the ring of years
const seg=(i,d=0)=>{const A0=150*Math.PI/180,W=240*Math.PI/180/14,a=A0+i*W+.022,b=A0+(i+1)*W-.022,r0=303-d,r1=343+d,p=[];for(let k=0;k<=8;k++){const q=lerp(a,b,k/8);p.push([Math.cos(q)*r1,CY+Math.sin(q)*r1])}for(let k=8;k>=0;k--){const q=lerp(a,b,k/8);p.push([Math.cos(q)*r0,CY+Math.sin(q)*r0])}return p};
Ig.add(S.paper([...Array(14)].map((_,i)=>seg(i,3)),{z:-60,color:'#4a3140',to:'#1a1230',lift:10,thick:4,rough:.3,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,-340,-380,340,300,[[0,'#7a5560'],[.5,'#41294a'],[1,'#1a1230']]));for(let i=0;i<14;i++)M.hole(c,[seg(i,-7)],{color:'#2a1a34',to:'#160e26',depth:5,rough:.2,lip:'rgba(255,214,170,.35)'})}}));
const yrs=[...Array(14)].map((_,i)=>{const o=seg(i),b=G.bbox([o]),cx=b.x+b.w/2,cy=b.y+b.h/2,n=S.paper([o],{z:-56,color:BR[3],to:BR[1],tex:.16,lift:12,thick:5,rough:.2,plies:0,px:cx,py:cy,a:0,paint:c=>{flood(c,lin(c,b.x,b.y,b.x+b.w,b.y+b.h,[[0,'#fff6cf'],[.4,'#f8cd66'],[1,'#c07f26']]));M.plies(c,[o],{n:2,step:6,color:'#f3c25a',to:'#fff0bd',lift:3,rough:.2})}}),u=tI.yrs-.04+i*.05;n.to(u,{a:1},.05).to(u,{s:1.16},.1,'out').to(u+.1,{s:1},.3,'spring');S.sfx(u,'tick',.4+i*.02);return n});
Ig.add(yrs);
// base
const base=S.paper([[[-318,250],[318,250],[330,268],[388,284],[404,302],[404,470],[-404,470],[-404,302],[-388,284],[-330,268]]],{z:-20,color:'#5b3a63',to:'#22163a',lift:24,thick:9,rough:.4,plies:0,px:0,py:0,res:1.2,paint:c=>{flood(c,lin(c,-380,250,300,480,[[0,'#8d5a74'],[.4,'#573560'],[1,'#22163a']]));brassH(c,G.rrect(-322,246,644,20,8),246,20);brassH(c,G.rrect(-406,290,812,13,5),290,13);carve(c,'Recall for years',0,352,62,{color:'#2c1838',to:'#44284e',depth:6,lip:'rgba(255,206,214,.4)',w:800})}});Ig.add(base);
const gl=S.text('Recall for years',{x:0,y:331,z:2,size:62,weight:800,color:'#fff0bd',to:'#e2a23a',thick:4,lift:9,ls:-.03,res:1.3});gl.from(tI.yrs-.04,{s:1.5,a:0},.26,'in');S.sfx(tI.yrs+.18,'thud',.6);Ig.add(gl);
// ---- the turning part: frame, tooth, bone. it swings about 0,130 ----
const T9=S.group({x:0,y:CY-146,px:0,py:130,sx:HS,sy:HS});
const cham=[[...path(L_PUL),...path(R_PUL).slice().reverse()]],core=S.paper([[...path(L_PUL).map(([x,y])=>[x-16,y]),[-30,-22],[30,-22],...path(R_PUL).slice().reverse().map(([x,y])=>[x+16,y])]],{z:-8,color:'#fdf6e6',to:'#cdbb9a',lift:6,thick:3,rough:.6,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,-160,-220,150,-20,[[0,'#ffffff'],[.5,'#f3e8d2'],[1,'#cbb892']]));const w=[];for(let k=0;k<7;k++)w.push([[-190,-206+k*27],[-90,-198+k*27],[20,-204+k*27],[190,-196+k*27]]);M.lines(c,w,{color:'#a98f66',w:2,a:.4,emboss:.7});M.cut(c,[[[-140,-240],[140,-240],[124,-190],[60,-184],[0,-190],[-60,-184],[-124,-190]]],{color:'#ffffff',to:'#e9dfca',lift:5,rough:.5})}});
const plugI=S.paper([[...L_RAG.map(([x,y])=>[x-9,y]),...R_RAG.slice().reverse().map(([x,y])=>[x+9,y])]],{z:-6,color:'#f4f6f3',to:'#9fabb7',tex:.3,lift:6,thick:4,rough:.6,plies:0,px:0,py:0,res:1.4,paint:c=>mtaFlood(c,-52,-36,104,102,12,90)});
const inn=d=>{const p=dense(path(d),7,false);let k=0;p.forEach((q,i)=>{if(q[1]>p[k][1])k=i});return p.slice(k)},gap=(d)=>[[[-250,592],...inn(L_OUT).filter(q=>q[1]>96).map(([x,y])=>[x+d,y]),[-58,92-d*.2],[0,82],[62,92-d*.2],...inn(R_OUT).filter(q=>q[1]>96).reverse().map(([x,y])=>[x-d,y]),[258,592]]],boI=gap(13);
const lat=S.paper(boI,{z:-14,color:'bone',to:'#b98a50',lift:10,thick:4,rough:.8,plies:0,px:0,py:592,res:.8,paint:c=>{flood(c,lin(c,-120,80,140,590,[[0,'#fff0c6'],[.4,'#eccb90'],[1,'#b5824a']]));M.plies(c,boI,{n:2,step:9,color:'#f3dba6',to:'#e2bd80',lift:4,rough:.8});windows(c,foam({x0:-230,y0:96,x1:236,y1:586,seed:41,strut:10,tries:2600,size:(x,y)=>{const q=near(boI[0],[x,y]),d=Math.hypot(q[0]-x,q[1]-y);return!inside(boI,x,y)||d<20?0:26+Math.min(20,d*.3)}}),22,50)}});
T9.add(S.paper([[[-226,556],...gap(-12)[0].slice(1,-1).filter(q=>q[1]<540),[236,556]]],{z:-20,color:'#3c1c30',to:'#170b1e',lift:0,shadow:0,thick:0,rim:0,rough:0,plies:0,px:0,py:0,paint:c=>{flood(c,rad(c,0,300,20,340,[[0,'#6b3340'],[1,'#1a0d22']]))}}),lat,S.glow({x:0,y:260,r:230,color:'#ffdc8e',a:0,z:-10}),core,plugI);
const gw=T9.kids[2];
const tthI=heroTooth({z:0,res:.72});T9.add(tthI,S.paper([...G.strip(L_CAN.map(([x,y])=>[x,y]),u=>19-12*u),...G.strip(R_CAN,u=>19-12*u)],{z:2,color:'#f3a064',to:'#b3541f',lift:3,thick:2,rough:.4,plies:0,px:0,py:0,paint:c=>{flood(c,lin(c,0,-40,0,520,[[0,'#ffc08a'],[1,'#b3541f']]));M.lines(c,[L_CAN.map(([x,y])=>[x-3,y]),R_CAN.map(([x,y])=>[x-3,y])],{color:'#ffe6cc',w:3,a:.7})}}));
T9.add(brassPost(874,{x:-392,y:130,z:16,w:44,notches:14,...RS}),brassPost(874,{x:392,y:130,z:16,w:44,notches:14,...RS}),brassPlate(910,54,{y:-318,z:20,...RS}),brassPlate(910,54,{y:578,z:20,...RS}));
Ig.add(T9);
lat.set(-9,{sy:0}).to(tI.hea-.16,{sy:1.04},.42,'soft').to(tI.hea+.26,{sy:1},.3,'spring');gw.to(tI.hea+.1,{a:.55},.3,'out').to(tI.hea+.6,{a:.18},.8,'sine');S.sfx(tI.hea+.26,'thud',.6);
// the forceps let go
const cL=claw(1),cR=claw(-1);for(const[f,s]of[[cL,1],[cR,-1]]){f.o.z=60;f.set(-9,{x:s*-160,y:CY-88,s:.74,rot:s*1}).to(tI.isn-.04,{x:s*-236,rot:s*13},.26,'back').to(tI.aut,{x:s*-330,y:CY-120,rot:s*9},.4,'io').to(tI.ext-.06,{x:s*-900,y:CY-420,rot:s*34},.5,'in').hide(tI.ext+.46)}
Ig.add(cL,cR);S.sfx(tI.isn,'snip',.9);S.sfx(tI.ext,'whoosh',.6);
// what to carry to the chair
const tagI=(x,y,ln,u,s)=>{const W=Math.max(...ln.map(q=>measure(q,40,700)))+48,H=ln.length*50+40,g=S.group({x,y:-420,px:0,py:0,z:34});g.add(S.paper(G.strip([[0,-260],[3,-90],[0,y+420-H/2+4]],5),{color:'#e9b34f',to:'#8a5716',lift:8,thick:1.5,rough:0,plies:0}),S.paper([[[-W/2+18,y+420-H/2-14],[W/2-18,y+420-H/2-14],[W/2,y+420-H/2+6],[W/2,y+420+H/2],[-W/2,y+420+H/2],[-W/2,y+420-H/2+6]]],{color:'#fff8ea',to:'#dccba8',tex:.4,lift:26,thick:6,rough:.8,plies:0,res:1.2,paint:c=>{const Y=y+420;flood(c,lin(c,-W/2,Y-H/2,W/2,Y+H/2,[[0,'#ffffff'],[1,'#e2d2b2']]));M.lines(c,[[[-W/2+9,Y-H/2+10],[-W/2+9,Y+H/2-9],[W/2-9,Y+H/2-9],[W/2-9,Y-H/2+10]]],{color:'#c98d32',w:3,a:.7});M.cut(c,G.ellipse(0,Y-H/2+3,11),{color:'#f8d274',to:'#8a5716',lift:3,rough:0});M.hole(c,G.ellipse(0,Y-H/2+3,5),{color:'#3a2208',depth:2,rough:0});c.font=font(40,700);c.textAlign='center';c.fillStyle='#2a1a30';ln.forEach((q,i)=>c.fillText(q,0,Y-H/2+57+i*50))}}));g.from(u,{y:-1050},.42,'soft').set(-9,{rot:0}).to(u+.24,{rot:s*5},.16,'out').to(u+.4,{rot:0},1.1,'spring');S.sfx(u+.3,'tap',.7);Ig.add(g);return g};
tagI(-386,-250,['Seal it','right away'],tI.ext+.1,1);tagI(364,-226,['> 3 mm or','gum pocket:','more relapse'],tI.stl-.12,-1);
Ig.add(lightPass({z:40,r0:400,r1:860,dark:.42,warm:.1,py:-30,ink:'8,8,34'}));
// lowered in like stage scenery, then turned over once and left still
Ig.set(-9,{y:-80}).to(tI.in,{y:972},.46,'soft').to(tI.in+.46,{y:960},.24,'io');S.sfx(tI.in,'slide',.8);S.sfx(tI.in+.42,'thud',.9);
T9.set(-9,{rot:0}).to(tI.chk-.22,{rot:-10,sy:HS*.97},.2,'out').to(tI.chk,{rot:360},.74,'io').to(tI.chk,{y:CY-182,sy:HS},.3,'out').to(tI.chk+.4,{y:CY-146},.32,'in').to(tI.chk+.72,{sy:HS*.965},.07,'out').to(tI.chk+.79,{sy:HS},.4,'spring');S.sfx(tI.chk,'whoosh',.9);S.sfx(tI.chk+.72,'thud',.9);
}
};
