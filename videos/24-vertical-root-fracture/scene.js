// Failed root canal or fractured root?  Two materials carry the argument: BLUE is what the scan says, GOLD is what is really there.
// The rule that is never broken: a scan line lies ON the paper and throws a shadow; a real fracture is cut THROUGH it and lets gold light out.
// The setting is a museum of roots: blue scan plates, walnut drawers, navy felt, brass.
const M=require('../kit2/material.js');
module.exports=(S,T)=>{
const {K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font,createCanvas,hex,TEX,roughen,trace}=T;
const B=S.B,at=(b,w,n)=>S.at(b,w,n),LO=+(process.env.KIT_LO||1),TAU=Math.PI*2;
S.opts.frame=false;                                       // every picture brings its own foreground
S.world('house');

// ================= tools =================
const kOf=c=>{const m=c.getTransform();return Math.hypot(m.a,m.b)||1};
const col=v=>PAL[v]||v,rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const smo=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const curve=(x,k)=>{if(x<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(x<=k[i][0])return lerp(k[i-1][1],k[i][1],smo(x,k[i-1][0],k[i][0]));return k[k.length-1][1]};
const sm=(p,closed=false)=>G.smooth(p,closed)[0];
const lens=p=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return L};
// point and direction at a distance along a line
const along=(p,L,d)=>{let i=1;while(i<L.length-1&&L[i]<d)i++;const u=clamp((d-L[i-1])/((L[i]-L[i-1])||1)),a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{x:lerp(a[0],b[0],u),y:lerp(a[1],b[1],u),tx:(b[0]-a[0])/l,ty:(b[1]-a[1])/l}};
const even=(p,step)=>{const L=lens(p),T=L[L.length-1],n=Math.max(2,Math.round(T/step));return[...Array(n+1)].map((_,i)=>{const q=along(p,L,T*i/n);return[q.x,q.y]})};
// an open line pushed sideways by d (or d(u,point))
const push=(p,d)=>p.map((v,i)=>{const a=p[Math.max(0,i-2)],b=p[Math.min(p.length-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=typeof d==='function'?d(i/(p.length-1),v):d;return[v[0]+(b[1]-a[1])/l*k,v[1]-(b[0]-a[0])/l*k]});
const distTo=line=>{const q=even(line,12);return(x,y)=>{let m=1e18;for(const[a,b]of q){const d=(a-x)**2+(b-y)**2;if(d<m)m=d}return Math.sqrt(m)}};
const inside=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const grain=(c,x0,y0,x1,y1,a=.4)=>{const k=kOf(c);c.save();c.globalAlpha*=a;c.fillStyle=c.createPattern(TEX,'repeat');c.scale(1/k,1/k);c.fillRect(x0*k,y0*k,(x1-x0)*k,(y1-y0)*k);c.restore()};
const lin=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,v])=>g.addColorStop(o,col(v)));return g};
const rad=(c,x,y,r,st)=>{const g=c.createRadialGradient(x,y,0,x,y,r);st.forEach(([o,v])=>g.addColorStop(o,v));return g};
const fillS=(c,s,f)=>{trace(c,s);c.fillStyle=f;c.fill('evenodd')};
const clipS=(c,s,fn)=>{c.save();trace(c,s);c.clip('evenodd');fn(c);c.restore()};
// a node whose properties follow functions of time
const drive=(n,f)=>{const g=n.get.bind(n);n.get=(p,t)=>f[p]?f[p](t,g):g(p,t);return n};
// a sprite painted freely on clear air: silhouette and shadow come from what was drawn
const free=([x0,y0,x1,y1],draw,o={})=>{const n=S.paper([rect(x0,y0,x1,y1)],{px:(x0+x1)/2,py:(y0+y1)/2,lift:12,...o});
 n.bake=()=>n.sp||(n.sp=(()=>{const res=(o.res||1)*LO,pad=8,cw=Math.ceil((x1-x0+pad*2)*res),ch=Math.ceil((y1-y0+pad*2)*res);let f=createCanvas(cw,ch);const c=f.getContext('2d');c.scale(res,res);c.translate(pad-x0,pad-y0);draw(c);
  if(o.tex){c.globalCompositeOperation='source-atop';grain(c,x0-pad,y0-pad,x1+pad,y1+pad,o.tex)}
  if(o.blur){const g=createCanvas(cw,ch),q=g.getContext('2d');q.filter=`blur(${o.blur*res}px)`;q.drawImage(f,0,0);f=g}
  const sh=[];if(o.shadow!==0){const k=.25/res;for(const b of[5,14,34]){const p=Math.ceil(b*.75),t=createCanvas(Math.ceil(cw*k)+p*2,Math.ceil(ch*k)+p*2),q=t.getContext('2d');q.filter=`blur(${b*.25}px)`;q.drawImage(f,p,p,cw*k,ch*k);q.filter='none';q.globalCompositeOperation='source-in';q.fillStyle='#030920';q.fillRect(0,0,t.width,t.height);sh.push({c:t,p:p*4,w:t.width*4,h:t.height*4})}}
  return{face:f,sh,x:x0-pad,y:y0-pad,w:cw/res,h:ch/res,b:{x:x0,y:y0,w:x1-x0,h:y1-y0}}})());return n};
// darkness gathered at the edges of a picture, light left on the point of interest
const vign=(x,y,rx,ry,a=.6,c0='4,7,20',o={})=>{let cv;return S.dyn(c=>{if(!cv){cv=createCanvas(150,360);const q=cv.getContext('2d');q.scale(.125,.125);q.translate(60,480);q.save();q.translate(x,y);q.scale(1,ry/rx);const g=q.createRadialGradient(0,0,rx*.42,0,0,rx*1.45);g.addColorStop(0,`rgba(${c0},0)`);g.addColorStop(.5,`rgba(${c0},${a*.42})`);g.addColorStop(1,`rgba(${c0},${a})`);q.fillStyle=g;q.fillRect(-2000,-5000,4000,10000);q.restore()}c.drawImage(cv,-60,-480,1200,2880)},{z:0,...o})};
const light=(x,y,r,color,a,z=0,ry=r)=>{const n=S.glow({x,y,r,color,a,z});if(ry!==r)n.k.sy=[{t:-1e9,d:0,a:ry/r,b:ry/r,e:E.lin}];return n};
// letters pressed into the material: lit lip below right, shadow falling in from the upper left
const engrave=(c,txt,x,y,sz,o={})=>{const k=kOf(c),w=o.w||800,ls=(o.ls??-.02)*sz,al=o.align||'center',W=measure(txt,sz,w,ls),x0=al==='center'?x-W/2:al==='right'?x-W:x,P=sz*.2,cw=Math.ceil((W+P*2)*k),ch=Math.ceil((sz*1.3+P*2)*k),mk=()=>{const v=createCanvas(cw,ch),q=v.getContext('2d');q.scale(k,k);q.font=font(sz,w);q.textBaseline='alphabetic';return[v,q]},put=(q,dx=0,dy=0)=>{let u=P+dx;for(const g of[...txt]){q.fillText(g,u,P+sz+dy);u+=measure(g,sz,w,0)+ls}};
 const d=o.depth??Math.max(2,sz*.045),[a,qa]=mk();qa.fillStyle='#fff';put(qa);const tint=(v,f)=>{const z=createCanvas(cw,ch),q=z.getContext('2d');q.drawImage(v,0,0);q.globalCompositeOperation='source-in';q.fillStyle=f(q);q.fillRect(0,0,cw,ch);return z};
 const body=tint(a,q=>{const g=q.createLinearGradient(0,P*k,0,(P+sz)*k);g.addColorStop(0,col(o.color||'#1a0d06'));g.addColorStop(1,col(o.to||o.color||'#3a2010'));return g}),q=body.getContext('2d');q.globalCompositeOperation='source-atop';
 const inv=createCanvas(cw,ch),v=inv.getContext('2d');v.fillStyle='#000';v.fillRect(0,0,cw,ch);v.globalCompositeOperation='destination-out';v.drawImage(a,0,0);q.shadowColor=`rgba(0,0,0,${o.sh??.85})`;q.shadowBlur=d*1.6*k;q.shadowOffsetX=d*.6*k;q.shadowOffsetY=d*k;q.drawImage(inv,0,0);
 const lip=tint(a,()=>o.lip||'rgba(255,240,205,.6)');c.save();c.globalAlpha*=o.a??1;c.drawImage(lip,x0-P+d*.28,y-P-sz+d*.42,cw/k,ch/k);c.drawImage(body,x0-P,y-P-sz,cw/k,ch/k);c.restore();return W};
// words printed or stamped flat on paper
const print=(c,txt,x,y,sz,v,o={})=>{c.save();c.font=font(sz,o.w||700);c.textBaseline='alphabetic';c.textAlign=o.align||'center';c.fillStyle=col(v);c.globalAlpha*=o.a??1;if(o.ls){let u=x-(c.textAlign==='center'?measure(txt,sz,o.w||700,o.ls)/2:0);c.textAlign='left';for(const g of[...txt]){c.fillText(g,u,y);u+=measure(g,sz,o.w||700,0)+o.ls}}else c.fillText(txt,x,y);c.restore()};

// cells of spongy bone: size(x,y) is the width of a cell there, 0 means solid bone
const foam=({x0,y0,x1,y1,seed=1,size,strut=11,tries=9000,ax=1})=>{const r=rng(seed),P=[],cs=60,grid=new Map(),key=(i,j)=>i*7919+j,near=(x,y,R,f)=>{const n=Math.ceil(R/cs);const I=Math.floor(x/cs),J=Math.floor(y/cs);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const L=grid.get(key(I+a,J+b));if(L)for(const p of L)if(f(p)===false)return}};
 for(let i=0;i<tries;i++){const x=lerp(x0,x1,r()),y=lerp(y0,y1,r()),q=size(x,y);if(!(q>5))continue;let ok=true;near(x,y,q*1.2,p=>{const dx=p.x-x,dy=(p.y-y)/ax;if(dx*dx+dy*dy<((p.q+q)*.5)**2){ok=false;return false}});if(!ok)continue;const p={x,y,q};P.push(p);const k=key(Math.floor(x/cs),Math.floor(y/cs));grid.has(k)?grid.get(k).push(p):grid.set(k,[p])}
 return P.map(p=>{const st=typeof strut==='function'?strut(p.x,p.y):strut;let g=[...Array(12)].map((_,i)=>{const a=i/12*TAU+p.x,R=p.q*(.62+.2*r());return[p.x+Math.cos(a)*R,p.y+Math.sin(a)*R*ax]});
  near(p.x,p.y,p.q*2.4,o=>{if(o===p||g.length<3)return;const dx=o.x-p.x,dy=(o.y-p.y)/ax,d=Math.hypot(dx,dy);if(d>p.q*2.6)return;const nx=dx/d,ny=dy/d/ax,lim=d*p.q/(p.q+o.q)-st/2*(.7+r()*.6),f=v=>(v[0]-p.x)*nx+(v[1]-p.y)*ny-lim,n=[];for(let i=0;i<g.length;i++){const a=g[i],b=g[(i+1)%g.length],u=f(a),v=f(b);if(u<=0)n.push(a);if(u*v<0){const t=u/(u-v);n.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}g=n});
  if(g.length<3)return null;for(let k=0;k<2;k++)g=g.flatMap((a,i)=>{const b=g[(i+1)%g.length];return[[lerp(a[0],b[0],.25),lerp(a[1],b[1],.25)],[lerp(a[0],b[0],.75),lerp(a[1],b[1],.75)]]});return{...p,g}}).filter(Boolean)};

// a natural crack: a smooth course with small steps in it, never a regular zigzag
const jagged=(ctrl,{seed=5,step=17,amp=6,jog=.24}={})=>{const p=sm(ctrl),L=lens(p),T=L[L.length-1],r=rng(seed),o=[p[0]];let s=0,off=0;for(;;){s+=step*(.5+r());if(s>=T-step*.4)break;const q=along(p,L,s);off=off*.3+(r()-.5)*2*amp;if(r()<jog)off+=(off>0?-1:1)*amp*1.5;o.push([q.x-q.ty*off,q.y+q.tx*off])}o.push(p[p.length-1]);return o};
const widths=(n,w,seed,{a=.05,b=.05,pow=.5,rag=.42}={})=>{const f=noise1(seed);return[...Array(n)].map((_,i)=>{const u=i/(n-1);return w*Math.pow(Math.max(0,Math.sin(Math.PI*clamp(a+u*(1-a-b)))),pow)*(1-rag*.55+rag*Math.abs(f(u*n*.62)))})};
// left and right edges of a ribbon of changing width
const edges=(p,w,ex=0)=>p.map((v,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,h=(w[i]+ex)/2,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;return[[v[0]+nx*h,v[1]+ny*h],[v[0]-nx*h,v[1]-ny*h]]});
const band=e=>[[...e.map(k=>k[0]),...e.map(k=>k[1]).reverse()]];

// ---------- the loose line: a strip of near-black paper with a pale back that peels like a sticker ----------
// peel 0-1 how much is off the paper (from the first point on), dir the way the peel runs, R radius of the curl, A how far it turns over, h height of the whole strip
const mkLine=(p0,w0)=>{const L0=lens(p0),dense=[];p0.forEach((v,i)=>{if(!i){dense.push([...v,w0[0]]);return}const u=p0[i-1],n=Math.max(1,Math.round((L0[i]-L0[i-1])/5));for(let k=1;k<=n;k++)dense.push([lerp(u[0],v[0],k/n),lerp(u[1],v[1],k/n),lerp(w0[i-1],w0[i],k/n)])});
 const pts=dense.map(v=>[v[0],v[1]]),EG=edges(pts,dense.map(v=>v[2]));
 const geo=({peel=0,h=0,R=34,A=2.72,dir=[-.80,-.60],tip=.9})=>{const dl=Math.hypot(...dir),d=[dir[0]/dl,dir[1]/dl],pr=q=>q[0]*d[0]+q[1]*d[1],all=EG.flat().map(pr),lo=Math.min(...all),hi=Math.max(...all),F=lerp(hi+2,lo-8,peel),K1=Math.max(4,hi-F),N=Math.ceil(K1/3)+2,tb=[[0,0,0]];
  {let mv=0,z=0;for(let i=1;i<N;i++){const k=i*3,ang=Math.min(A,k/R)+tip*smo(k,K1-150,K1)*Math.min(1,K1/170);mv+=Math.cos(ang)*3;z=Math.max(0,z+Math.sin(ang)*3);tb.push([mv,z,ang])}}
  const mp=q=>{const k=pr(q)-F;if(k<=0)return{x:q[0],y:q[1],z:0,a:0};const i=Math.min(N-2,Math.floor(k/3)),u=clamp(k/3-i),s=tb[i],e=tb[i+1],mv=lerp(s[0],e[0],u)-k;return{x:q[0]+d[0]*mv,y:q[1]+d[1]*mv,z:lerp(s[1],e[1],u),a:lerp(s[2],e[2],u)}};
  return{d,Q:EG.map(([a,b])=>[mp(a),mp(b)]),h}};
 const scr=(p,h)=>[p.x+(p.z+h)*.12,p.y-(p.z+h)*.26],shd=(p,h)=>[p.x+(p.z+h)*.52+3,p.y+(p.z+h)*.60+4.5];
 // where the free end is on screen
 const end=o=>{const g=geo(o),a=scr(g.Q[0][0],g.h),b=scr(g.Q[0][1],g.h),i=Math.min(5,g.Q.length-1),e=scr(g.Q[i][0],g.h),f=scr(g.Q[i][1],g.h);return{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,ang:Math.atan2((a[1]+b[1]-e[1]-f[1]),(a[0]+b[0]-e[0]-f[0]))*180/Math.PI,z:g.Q[0][0].z+g.h}};
 return{pts,end,draw:(c,o={})=>{const{d,Q,h}=geo(o),a=o.a??1;
  {const b=G.bbox([Q.flat().map(p=>shd(p,h))]),pad=70,s=.25,W=Math.ceil((b.w+pad*2)*s),H=Math.ceil((b.h+pad*2)*s),t=createCanvas(W,H),q=t.getContext('2d');for(const[z0,z1,bl,al]of[[-1,10,1.2,.85],[10,40,2.2,.8],[40,1e9,3.8,.72]]){const m=createCanvas(W,H),e=m.getContext('2d');e.scale(s,s);e.translate(pad-b.x,pad-b.y);e.fillStyle=e.strokeStyle='#02061a';e.lineWidth=2;let any=0;for(let i=0;i<Q.length-1;i++){const z=(Q[i][0].z+Q[i][1].z)/2+h;if(z<z0||z>=z1)continue;any=1;const f=[Q[i][0],Q[i][1],Q[i+1][1],Q[i+1][0]].map(p=>shd(p,h));e.beginPath();f.forEach((p,k)=>k?e.lineTo(...p):e.moveTo(...p));e.closePath();e.fill();e.stroke()}if(any){q.filter=`blur(${bl}px)`;q.globalAlpha=al;q.drawImage(m,0,0)}}c.save();c.globalAlpha*=a;c.drawImage(t,b.x-pad,b.y-pad,W/s,H/s);c.restore()}
  c.save();c.globalAlpha*=a;c.lineJoin='round';const LT=[-.42,-.58,.70],C0=o.c0||'#03060f',C1=o.c1||'#22315a',D0=o.d0||'#6d88bd',D1=o.d1||'#f7fbff',ord=[...Array(Q.length-1).keys()].sort((i,j)=>(Q[i][0].z+Q[i][1].z)-(Q[j][0].z+Q[j][1].z)||i-j);
  const face=i=>{const q4=[Q[i][0],Q[i][1],Q[i+1][1],Q[i+1][0]],f=q4.map(p=>scr(p,h)),an=(Q[i][0].a+Q[i+1][1].a)/2,zz=(Q[i][0].z+Q[i][1].z)/2,back=Math.cos(an)<0,s=back?-1:1,l=clamp((-Math.sin(an)*d[0]*LT[0]-Math.sin(an)*d[1]*LT[1]+Math.cos(an)*LT[2])*s,0,1),v=back?mix(D0,D1,smo(l,.2,.98)*(.50+.50*smo(zz,16,64))*(.90+.10*Math.sin(i*.23))):mix(C0,C1,l*.9);c.fillStyle=c.strokeStyle=v;c.lineWidth=.9;c.beginPath();f.forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill();c.stroke();
   if(back){const g=(u)=>[lerp(f[0][0],f[1][0],u),lerp(f[0][1],f[1][1],u)],e=(u)=>[lerp(f[3][0],f[2][0],u),lerp(f[3][1],f[2][1],u)];for(const[u,w,k]of[[.3,1,'rgba(70,98,160,.28)'],[.62,1.2,'rgba(70,98,160,.20)'],[.80,2.2,'rgba(255,255,255,.55)']]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(...g(u));c.lineTo(...e(u));c.stroke()}}};
  // cut edges: lit on one side, dark on the other, brighter where the paper stands up
  const edge=i=>{for(const w of[1,0]){const p=Q[i][w],q=Q[i+1][w],up=Math.min(1,p.z/20),[x0,y0]=scr(p,h),[x1,y1]=scr(q,h);c.strokeStyle=Math.cos(p.a)<0?(w?'rgba(255,255,255,.95)':'rgba(62,86,140,.8)'):(w?`rgba(150,180,232,${.46+.4*up})`:'rgba(1,3,10,.8)');c.lineWidth=w?1.8:1.5;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}};
  c.lineCap='butt';const flat=ord.filter(i=>Q[i][0].z+Q[i][1].z+Q[i+1][0].z+Q[i+1][1].z<.02),up=ord.filter(i=>!flat.includes(i));flat.forEach(face);flat.forEach(edge);for(let j=0;j<up.length;j++){face(up[j]);if(j)edge(up[j-1]);if(j===up.length-1)edge(up[j])}
  c.restore()}}};

// ---------- the real fracture: a slit cut through the paper, gold light behind it ----------
// r how much of its length is open, o how wide, g how strongly the light spills onto the paper around
const mkCrack=(p,w0,{halo='#f08a14',k:K0=1}={})=>{const L=lens(p),Tt=L[L.length-1],w=p.map((_,i)=>w0[Math.round(L[i]/Tt*(w0.length-1))]),b=G.bbox([p]),pad=120*K0;let g;
 const gl=()=>g||(g=[0,1].map(q=>{const s=.34,cv=createCanvas(Math.ceil((b.w+pad*2)*s),Math.ceil((b.h+pad*2)*s)),x=cv.getContext('2d');x.lineCap=x.lineJoin='round';const m=Math.max(...w);for(const[bl,k,al]of q?[[13*K0,3.6,.55],[5*K0,2,.6]]:[[17*K0,3.6,.50],[7*K0,2.1,.50]]){x.save();x.filter=`blur(${bl}px)`;x.scale(s,s);x.translate(pad-b.x,pad-b.y);x.globalAlpha=al;x.strokeStyle=q?'#ffb43c':halo;for(let i=1;i<p.length;i++){x.lineWidth=Math.max(2,(w[i]*.7+m*.3)*k);x.beginPath();x.moveTo(...p[i-1]);x.lineTo(...p[i]);x.stroke()}x.restore()}return cv}));
 return{p,L,draw:(c,t,{r=1,o=1,a=1,g:gk=1}={})=>{if(r<=.01||a<=.01||o<=.01)return;const d=Tt*r,n=L.findIndex(x=>x>=d),N=n<1?p.length:n+1,tail=along(p,L,d),P=[...p.slice(0,Math.max(1,N-1)),[tail.x,tail.y]],Wd=P.map((_,i)=>{const s=Math.min(L[Math.min(i,L.length-1)],d);return w[Math.min(i,w.length-1)]*clamp((d-s)/(26*K0)+(r>=1?1:0))}),fl=.92+.08*Math.sin(t*2.6)+.04*Math.sin(t*7.3);
  c.save();c.globalAlpha*=a;
  if(gk>0){c.save();c.globalAlpha*=clamp(fl*gk*Math.min(1.25,o),0,1);c.globalAlpha*=r<1?r*r:1;const[A,Z]=gl();c.drawImage(A,b.x-pad,b.y-pad,b.w+pad*2,b.h+pad*2);c.globalCompositeOperation='screen';c.globalAlpha*=.55;c.drawImage(Z,b.x-pad,b.y-pad,b.w+pad*2,b.h+pad*2);c.restore()}
  const W2=(k,e=0)=>Wd.map(x=>x*o*k+(x>.4?e*K0:0)),bd=band(edges(P,W2(1)));
  c.save();c.translate(1.1*K0,1.5*K0);fillS(c,band(edges(P,W2(1,1.4))),'rgba(255,246,216,.7)');c.restore();       // the lit lip, lower right
  fillS(c,band(edges(P,W2(1,1.8))),'#4b1f07');fillS(c,bd,'#ffc23c');
  clipS(c,bd,()=>{c.save();c.translate(.8*K0,1*K0);fillS(c,band(edges(P,W2(.6))),'#fff3b4');c.restore();const m=Math.max(...w)*o;c.lineJoin='round';for(const[q,al]of[[.30,.34],[.14,.62]]){c.save();c.translate(-m*q*.3,-m*q*.4);c.strokeStyle=`rgba(104,40,2,${al})`;c.lineWidth=m*q;trace(c,bd);c.stroke();c.restore()}});fillS(c,band(edges(P,W2(.34))),'rgba(255,253,232,.96)');c.restore()}}};

// ---------- tweezers: tip at 0,0, handles running off to the right; two arms, two sheets, opened by the angle open(t) ----------
const tweezers=(o={})=>{const g=S.group({z:0,s:o.s||1}),arm=(pts,wd,o)=>{const s=G.strip(pts,wd),b=G.bbox(s);return S.paper(s,{color:'#e3eaf1',to:'#8e9bb0',lift:o.lift,thick:6,plies:0,rough:.3,px:760,py:o.py,res:1.3,paint:c=>{c.fillStyle=lin(c,b.x+b.w*.3,b.y,b.x+b.w*.3+40,b.y+b.h,o.dark?[[0,'#b9c6d6'],[.5,'#7f8fa8'],[1,'#435069']]:[[0,'#ffffff'],[.34,'#d5dee8'],[.7,'#93a2b8'],[1,'#58667f']]);c.fillRect(b.x-4,b.y-4,b.w+8,b.h+8);
   const mid=sm(pts);M.lines(c,[push(mid,u=>wd(u)*.30)],{color:'#ffffff',w:3.4,a:o.dark?.35:.9});M.lines(c,[push(mid,u=>-wd(u)*.30)],{color:'#1f2c48',w:3,a:.55});
   const L=lens(mid),T=L[L.length-1];for(let d=T*.24;d<T*.5;d+=12){const q=along(mid,L,d),h=wd(d/T)*.33;M.lines(c,[[[q.x+q.ty*h,q.y-q.tx*h],[q.x-q.ty*h,q.y+q.tx*h]]],{color:'#2b3955',w:4,a:.6,emboss:true})}}})};
 const w=u=>curve(u,[[0,6],[.04,13],[.13,28],[.3,50],[.7,62],[1,64]]),w2=u=>curve(u,[[0,6],[.04,12],[.13,24],[.3,44],[.7,56],[1,58]]);
 const lo=arm([[0,3],[40,-2],[110,-8],[240,-10],[430,-4],[760,10]],w2,{lift:40,dark:1,py:10}),up=arm([[0,-3],[36,-30],[100,-58],[230,-84],[420,-96],[760,-100]],w,{lift:62,py:-100});g.lo=lo;g.up=up;return g};

// a picture frozen to one bitmap, so that it can be cut in two or turned like a page
const CUT=.36;   // a picture changes this long before the next sentence: the last word has just been said
const frozen=(nodes,at)=>{let cv;return t=>{if(!cv){cv=createCanvas(1080,1920);const x=cv.getContext('2d');for(const n of nodes)S._node(x,n,at,[1,0,0,1,0,0],1,0)}return cv}};
// a closed outline made d wider all round
const grow=(p,d)=>{const q=push(p,d),a=G.bbox([p]),b=G.bbox([q]);return(b.w>a.w)===(d>0)?q:push(p,-d)};
const off=n=>{(Array.isArray(n)?n:[n]).forEach(k=>{S.nodes=S.nodes.filter(x=>x!==k)});return n};   // baked by hand, not on stage by itself

// one whole picture slides in as a single plate with a bright cut edge: from 'right', 'left', 'down' or 'up'
const null_w=(ctrl,w,thinEnd)=>{const n=60;return[...Array(n)].map((_,i)=>{const u=i/(n-1);return w*(thinEnd?lerp(1,.22,u):lerp(.22,1,u))*(.8+.4*Math.abs(Math.sin(u*17+w)))})};   // a slit seen in perspective
const enter=(g,t0,d,from,order,edge='#eaf4ff')=>{const f=frozen([g],t0+d);g.show(t0+d);S.dyn((c,t)=>{const u=E.io(clamp((t-t0)/d)),v=f(t),q=1-u,dx=from==='right'?q*1130:from==='left'?-q*1130:0,dy=from==='down'?q*930:from==='up'?-q*930:0;c.setTransform(1,0,0,1,dx,dy);c.save();c.beginPath();c.rect(-200,440,1480,1040);c.restore();
  const S1=from==='right'?[0,0,-90,0]:from==='left'?[1080,0,1170,0]:from==='down'?[0,470,0,380]:[0,1470,0,1560];c.fillStyle=lin(c,...S1,[[0,'rgba(2,5,18,.7)'],[1,'rgba(2,5,18,0)']]);if(dx)c.fillRect(Math.min(S1[0],S1[2]),440,90,1040);else c.fillRect(0,Math.min(S1[1],S1[3]),1080,90);
  c.save();c.beginPath();c.rect(0,470,1080,1000);c.clip();c.drawImage(v,0,0);c.restore();c.fillStyle=edge;if(from==='right')c.fillRect(-3,470,6,1000);else if(from==='left')c.fillRect(1077,470,6,1000);else if(from==='down')c.fillRect(0,467,1080,6);else c.fillRect(0,1467,1080,6)},{order}).show(t0).hide(t0+d)};

// ================= pictures 1 and 7: the jaw from the front, blue as a scan, gold as the real thing =================
const SCAN={deep:['#0c1d3d','#030814'],glow:'#5fa8ff',C:['#17356a','#0c2047'],B:['#2c5a9c','#183766'],A:['#7fb0e6','#2f61a6'],lam:'#e3f0ff',pdl:'#050d1f',r0:'#7ea9dc',r1:'#f3f9ff',tub:'#3a6cb0',canal:'#0f2246',gp:['#ffc07e','#f5873a'],gum:['#1d3c70','#122a55'],nr:['#4f82c4','#a9c9ee'],nc:'#132a55',les:['#1b3a70','#040a18']};
const REAL={deep:['#5a2f16','#150806'],glow:'#ffb648',C:['#7d4a20','#4d2912'],B:['#b98242','#84532a'],A:['#f0d8a8','#c39052'],lam:'#fff4d8',pdl:'#2a0f0b',r0:'#c49352',r1:'#f4deb0',tub:'#8a5a26',canal:'#3a1a10',gp:['#f6a65c','#d9702a'],gum:['#e39aa2','#b14e5a'],nr:['#c79a5c','#eed3a0'],nc:'#7d2f26',les:['#8a2f2a','#1f0709']};
const HX=462;
const rootL=(cx,k,tipDx,yTip,wd=1)=>{const l=[[-184,480],[-181,600],[-176,720],[-168,810],[-155,900],[-137,985],[-114,1060],[-87,1126],[-56,1184],[-29,1222]],r=[[184,480],[182,600],[178,720],[171,810],[160,900],[144,985],[123,1060],[98,1126],[71,1184],[45,1224]],y=v=>480+(v-480)*(yTip-480)/(1246-480),sh=v=>tipDx*Math.pow(clamp((v-700)/540),2);
 const L=l.map(([a,b])=>[cx+a*wd*k+sh(b),y(b)]),R=r.map(([a,b])=>[cx+a*wd*k+sh(b),y(b)]);return even(sm([...L,[cx+tipDx*.98-2,yTip-2],[cx+tipDx+22,yTip+1],...R.reverse()]),6)};
const HERO=rootL(HX,1,14,1246),NL=rootL(-88,1,8,1204),NR=rootL(1022,1,-14,1180);
const CANAL=(()=>{const c=[[-39,480],[-38,640],[-34,780],[-27,900],[-19,1010],[-12,1100],[-5,1172],[2,1216]],r=[[41,480],[40,640],[36,780],[30,900],[23,1010],[18,1100],[14,1172],[13,1216]],sh=v=>14*Math.pow(clamp((v-700)/540),2);return[sm([...c.map(([a,b])=>[HX+a+sh(b),b]),...r.reverse().map(([a,b])=>[HX+a+sh(b),b])],false)]})();
const LINE_P=jagged([[HX+70,694],[HX+94,770],[HX+78,850],[HX+101,930],[HX+80,1010],[HX+86,1090],[HX+58,1176]],{seed:14,step:9,amp:2.6,jog:.16}),LINE_W=widths(LINE_P.length,35,8,{a:.2,b:.012,pow:.62,rag:.3});
const LINE=mkLine(LINE_P,LINE_W),CRACK=mkCrack(LINE_P,widths(LINE_P.length,24,8,{a:.05,b:.03,pow:.6}));
// the bone sheet of the front view: crest between the teeth, sockets cut round the roots, a small lesion at the hero's tip
const crest=x=>{const u=clamp(Math.min(Math.abs(x+88),Math.abs(x-HX),Math.abs(x-1022))/270);return 792-46*Math.pow(u,.8)};
const LES=G.blob(HX+18,1268,88,72,{seed:6,amp:.16});
const FRONT=(()=>{const dH=distTo(HERO),dL=distTo(NL),dR=distTo(NR),ins=(x,y)=>inside(HERO,x,y)||inside(NL,x,y)||inside(NR,x,y),gap=(x,y)=>ins(x,y)?0:Math.min(dH(x,y),dL(x,y),dR(x,y)),les=(x,y)=>Math.hypot((x-HX-18)/1.15,y-1268)-86;
 const size=(a,b,m)=>(x,y)=>{const g=gap(x,y);if(g<m+12)return 0;const e=y-crest(x);if(e<30)return 0;const q=lerp(a,b,clamp((y-760)/560))*(.72+.5*clamp((g-m)/80));if(g<m+q*.44||e<18+q*.5)return 0;if(les(x,y)<q*.55+16)return 0;return q};
 return{A:foam({x0:-90,y0:700,x1:1170,y1:1470,seed:21,size:size(30,50,36),strut:11,ax:1.25,tries:14000}),B:foam({x0:-120,y0:660,x1:1200,y1:1500,seed:33,size:()=>62,strut:17,ax:1.2}),C:foam({x0:-160,y0:600,x1:1240,y1:1560,seed:45,size:()=>104,strut:30,ax:1.1})}})();
const topEdge=()=>{const p=[];for(let x=-80;x<=1160;x+=8)p.push([x,crest(x)]);return p};
const bump=d=>[push(HERO,d),push(NL,d),push(NR,d)];
// layers back to front; hero: 'section' shows the filled canal, 'surface' the outside of the root
const jaw=(g,P,{hero='section',les=true,res=1}={})=>{const N=[],add=n=>{N.push(n);g.add(n);return n};
 add(S.paper([rect(-90,470,1170,1480)],{color:P.deep[0],to:P.deep[1],z:-330,shadow:0,rim:0,thick:0,rough:0,rich:false,paint:c=>{c.fillStyle=rad(c,HX+40,980,640,[[0,mix(P.glow,P.deep[0],.1)],[.35,mix(P.glow,P.deep[0],.52)],[1,P.deep[1]]]);c.fillRect(-90,470,1260,1010)}}));
 add(S.paper([rect(-90,560,1170,1480),...FRONT.C.map(o=>o.g)],{color:P.C[0],to:P.C[1],z:-250,lift:22,thick:4,plies:1,step:7,grainy:false,rough:1}));
 add(S.paper([[...topEdge().map(([x,y])=>[x,y+16]),[1160,1480],[-80,1480]],...FRONT.B.map(o=>o.g)],{color:P.B[0],to:P.B[1],z:-150,lift:20,thick:5,plies:1,step:6,grainy:false,rough:1}));
 // front sheet: solid lamina round each socket, open sponge between them
 add(S.paper([[...topEdge(),[1160,1480],[-80,1480]],...FRONT.A.map(o=>o.g)],{color:P.A[0],to:P.A[1],z:-60,lift:18,thick:6,plies:0,grainy:false,rough:1,paint:c=>{
  c.fillStyle=rad(c,HX,960,620,[[0,'rgba(255,255,255,.16)'],[.6,'rgba(255,255,255,0)'],[1,'rgba(0,0,0,.30)']]);c.fillRect(-90,600,1260,900);
  for(const d of[30,38,47,58])M.lines(c,bump(d),{color:P.B[0],w:1.4,a:.34,emboss:.35});           // grooves that follow the sockets
  for(const s of bump(27))M.cut(c,[[...s,...push(s,-14).reverse()]],{color:P.lam,to:mix(P.lam,P.A[1],.35),lift:4,rough:.6});
  for(const s of bump(14))M.hole(c,[s],{color:P.pdl,to:mix(P.pdl,P.C[0],.35),depth:15,rough:.5,lip:'rgba(255,255,255,.35)'});
  if(les){M.hole(c,LES,{color:P.les[0],to:mix(P.les[0],P.les[1],.4),depth:12,rough:2,lip:'rgba(255,255,255,.4)'});M.hole(c,G.blob(HX+20,1272,66,54,{seed:9,amp:.18}),{color:mix(P.les[0],P.les[1],.6),depth:9,rough:2,lip:'rgba(255,255,255,.16)'});M.hole(c,G.blob(HX+22,1274,44,36,{seed:12,amp:.2}),{color:P.les[1],depth:8,rough:1.6,lip:'rgba(255,255,255,.12)'})}
 }}));
 // gum between the necks
 for(const[x0,x1]of[[82,298],[628,858]]){const m=(x0+x1)/2;add(S.paper(G.svg(`M${x0-30} 480 L${x1+30} 480 L${x1+18} 742 C${x1-6} 792 ${x1-46} 772 ${m} 760 C${x0+46} 772 ${x0+6} 792 ${x0-18} 742Z`),{color:P.gum[0],to:P.gum[1],z:-34,lift:12,thick:4,plies:1}))}
 for(const s of[NL,NR])add(S.paper([s],{color:P.nr[0],to:mix(P.nr[0],P.deep[1],.3),z:-24,lift:12,thick:4,plies:0,paint:c=>{M.plies(c,[s],{n:4,step:18,color:P.nr[0],to:P.nr[1],lift:5});const cx=s===NL?-88:1022;M.hole(c,[sm([[cx-30,480],[cx-24,800],[cx-13,1000],[cx-4,1130],[cx+5,1130],[cx+14,1000],[cx+25,800],[cx+31,480]])],{color:P.nc,depth:8});c.fillStyle='rgba(2,6,24,.36)';c.fillRect(-400,400,1900,1100)}}));
 // the hero
 const H=add(S.paper([HERO],{color:P.r0,to:mix(P.r0,P.deep[0],.12),z:6,lift:17,thick:6,plies:0,res:1.25*res,paint:c=>{
  M.plies(c,[HERO],{n:5,step:17,color:mix(P.r0,P.r1,.12),to:P.r1,lift:5.5,sh:.42});
  M.lines(c,[4,8,12.5].map(d=>push(HERO,-d)),{color:P.tub,w:1.1,a:.3});
  const sh=y=>14*Math.pow(clamp((y-700)/540),2);
  if(hero==='section'){const r=rng(8),A=[];for(let y=640;y<1216;y+=6.2){for(const d of[-1,1]){const h=curve(y,[[640,180],[900,157],[1060,118],[1184,63],[1246,10]]),i=curve(y,[[640,41],[900,29],[1100,16],[1216,6]]),p=[];for(let k=0;k<=7;k++){const u=k/7;p.push([HX+sh(y)+d*lerp(i,h*.97,u),y+10*u+Math.sin(u*6.28)*(3.4+r()*1.4)-14*u*u*(y>1090?-1.4:.4)])}A.push(p)}}M.lines(c,A,{color:P.tub,w:1,a:.2});M.lines(c,A.map(p=>p.map(([x,y])=>[x,y+1.5])),{color:'#ffffff',w:.9,a:.28});
   M.hole(c,CANAL,{color:P.canal,depth:10,rough:.5,lip:'rgba(255,255,255,.7)'});
   M.cut(c,[push(even(CANAL[0],6),-3.2)],{color:P.gp[0],to:P.gp[1],lift:5,rough:.7,paint:q=>{for(const[dx,a,w,v]of[[-15,.55,5,'#fff0d2'],[-4,.3,2,'#8d3d0c'],[8,.34,2.2,'#8d3d0c'],[17,.4,4,'#7c3208'],[2,.3,3,'#ffe2b8']]){const p=[];for(let y=480;y<1222;y+=14){const k=curve(y,[[480,1],[900,.72],[1100,.4],[1216,.1]]);p.push([HX+sh(y)+dx*k+Math.sin(y/90+dx)*2.4*k,y])}M.lines(q,[p],{color:v,w,a,taper:.6})}}});
  }else{const r=rng(18),A=[];for(let y=610;y<1244;y+=5.4+r()*4){const h=curve(y,[[600,182],[900,158],[1060,120],[1184,67],[1246,12]]),p=[];for(let k=0;k<=12;k++){const u=k/12*2-1;p.push([HX+sh(y)+u*h*.985,y+16*(1-u*u)-8+Math.sin(u*9+y)*1.1])}A.push(p)}M.lines(c,A,{color:P.tub,w:1.1,a:.17});M.lines(c,A.map(p=>p.map(([x,y])=>[x,y+1.8])),{color:'#fff8e4',w:1,a:.3})}
  c.fillStyle=lin(c,HX-190,700,HX+190,800,[[0,'rgba(255,255,255,.22)'],[.35,'rgba(255,255,255,0)'],[.66,'rgba(0,0,0,0)'],[1,'rgba(4,8,30,.34)']]);c.fillRect(150,470,700,800)}}));
 return{N,H}};
// the scale of the scan, cut into its left edge
const ruler=(P)=>free([20,690,130,1290],c=>{c.translate(18,0);for(let i=0;i<=26;i++){const y=700+i*22,big=i%5===0;c.fillStyle='rgba(2,8,24,.55)';c.fillRect(33.5,y+2,big?42:20,big?4.6:3);c.fillStyle=P;c.fillRect(32,y,big?42:20,big?4:2.6)}c.fillStyle='rgba(2,8,24,.55)';c.fillRect(25,701,4,576);c.fillStyle=P;c.fillRect(24,700,3.4,574)},{shadow:0});

// ================= shared painters: night cards, crowns, sectioned roots, the probe =================
const put=(c,n,x=0,y=0,k=1,rot=0)=>{const m=n.bake();c.save();c.translate(x,y);if(rot)c.rotate(rot*Math.PI/180);c.scale(k,k);c.drawImage(m.face,m.x,m.y,m.w,m.h);c.restore()};
// a navy card with gold trim
const card=(c,x,y,w,h,o={})=>{const r=o.r??14;M.cut(c,G.rrect(x,y,w,h,r),{color:'#f3d27e',to:'#a8741f',lift:o.lift??8,rough:.2,paint:q=>M.foil(q,x,y,w,h,{angle:-24,a:.4})});
 M.cut(c,G.rrect(x+5,y+5,w-10,h-10,Math.max(2,r-4)),{color:o.a||'#22408a',to:o.b||'#0a1536',lift:1.5,rough:.15,paint:q=>{q.fillStyle=rad(q,x+w*.3,y+h*.15,Math.max(w,h),[[0,'rgba(130,172,250,.24)'],[1,'rgba(0,0,0,0)']]);q.fillRect(x,y,w,h);q.strokeStyle='rgba(255,214,120,.45)';q.lineWidth=1.5;trace(q,G.rrect(x+12,y+12,w-24,h-24,Math.max(2,r-8)));q.stroke()}})};
// crisp flat lettering with a soft shadow under it
const word=(c,txt,x,y,sz,v,o={})=>{print(c,txt,x+sz*.03,y+sz*.05,sz,o.sh||'rgba(2,6,24,.6)',o);print(c,txt,x,y,sz,v,o)};
const stipple=(c,x0,y0,x1,y1,n,seed,keep)=>{const r=rng(seed);for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0);if(keep&&!keep(x,y))continue;c.fillStyle='rgba(128,32,48,.28)';c.beginPath();c.ellipse(x,y,2.4,1.8,0,0,7);c.fill();c.fillStyle='rgba(255,232,228,.5)';c.beginPath();c.ellipse(x+1.3,y+1.7,1.8,1.2,0,0,7);c.fill()}};
// an enamel crown seen from the facial side: cusp at yTop, neck at yCej, hw half its greatest width
const crownS=(x,yTop,yCej,hw,k=0)=>{const H=yCej-yTop,T=[[[-.66,.17],[-.3,.045],[0,0],[.3,.045],[.66,.17]],[[-.6,.2],[-.26,.07],[0,0],[.26,.07],[.6,.2]],[[-.7,.12],[-.3,.03],[0,.006],[.3,.03],[.7,.12]]][k%3];
 return[sm([...T,[.93,.32],[1,.5],[.92,.74],[.7,.96],[.38,1.05],[0,1.08],[-.38,1.05],[-.7,.96],[-.92,.74],[-1,.5],[-.93,.32]].map(([a,b])=>[x+a*hw,yTop+b*H]),true)]};
const crownP=(c,x,yTop,yCej,hw,o={})=>{const s=crownS(x,yTop,yCej,hw,o.k||0),H=yCej-yTop;M.cut(c,s,{color:'#fffefa',to:'#e9dfc8',lift:o.lift??7,rough:.5,tex:.22,paint:q=>{
  // the cervical third is warmer, the cusp third more translucent
  q.fillStyle=lin(q,0,yTop,0,yCej+H*.08,[[0,'rgba(196,214,236,.42)'],[.2,'rgba(255,255,255,0)'],[.62,'rgba(236,206,150,0)'],[1,'rgba(226,186,120,.62)']]);q.fillRect(x-hw-4,yTop-4,hw*2+8,H*1.2);
  const n=Math.round(H/8);for(let j=2;j<n;j++){const y=yTop+j*H/n;M.lines(q,[sm([[x-hw,y-H*.06],[x-hw*.5,y+H*.012],[x,y+H*.034],[x+hw*.5,y+H*.012],[x+hw,y-H*.06]])],{color:'#a98a58',w:Math.max(.5,hw*.007),a:.11,emboss:.6})}
  // three lobes: two shallow grooves run down from the cusp slopes
  for(const d of[-1,1])M.lines(q,[sm([[x+d*hw*.36,yTop+H*.1],[x+d*hw*.44,yTop+H*.42],[x+d*hw*.34,yTop+H*.86]])],{color:'#7d6c4c',w:hw*.07,a:.2,taper:true});
  q.fillStyle=lin(q,x-hw,0,x+hw,0,[[0,'rgba(84,58,34,.5)'],[.14,'rgba(84,58,34,.08)'],[.24,'rgba(255,255,255,.5)'],[.34,'rgba(255,255,255,.08)'],[.66,'rgba(84,58,34,0)'],[.86,'rgba(84,58,34,.22)'],[1,'rgba(64,42,26,.62)']]);q.fillRect(x-hw-4,yTop-4,hw*2+8,H*1.2);
  q.fillStyle=rad(q,x-hw*.3,yTop+H*.36,hw*.6,[[0,'rgba(255,255,255,.6)'],[1,'rgba(255,255,255,0)']]);q.fillRect(x-hw,yTop,hw*2,H)}})};
// the outside of a root under that crown: smooth cream cementum
const rootS=(x,y0,yTip,hw,dx=0)=>{const H=yTip-y0,e=u=>dx*u*u,R=[[1,0],[.97,.14],[.9,.32],[.8,.5],[.66,.68],[.48,.84],[.28,.95]];return[sm([...R.map(([a,u])=>[x+a*hw+e(u),y0+u*H]),[x+dx+hw*.06,yTip],[x+dx-hw*.08,yTip-H*.004],...R.slice().reverse().map(([a,u])=>[x-a*hw+e(u),y0+u*H])],false)]};
const rootP=(c,x,y0,yTip,hw,o={})=>{const s=rootS(x,y0,yTip,hw,o.dx||0);M.cut(c,s,{color:'#f6e4bb',to:'#c79c5c',lift:o.lift??6,rough:.4,paint:q=>{const F=[];for(let y=y0+8;y<yTip;y+=Math.max(7,hw*.09)){const p=[];for(let k=0;k<=8;k++){const u=k/8*2-1;p.push([x+u*hw,y+hw*.07*(1-u*u)])}F.push(p)}M.lines(q,F,{color:'#8a5a26',w:Math.max(.6,hw*.01),a:.13,emboss:.5});
  q.fillStyle=lin(q,x-hw,0,x+hw,0,[[0,'rgba(255,255,255,.3)'],[.36,'rgba(255,255,255,0)'],[.6,'rgba(60,24,6,0)'],[1,'rgba(60,24,6,.4)']]);q.fillRect(x-hw*1.4,y0-4,hw*2.8,yTip-y0+8)}});return s};
// a root cut lengthways: layered dentine round an orange gutta-percha core. CL is the canal's centre line from the top to the tip, cw(u) half its width
const secRoot=(c,OUT,CL,cw,o={})=>{const side=d=>push(CL,u=>d*cw(u)),can=k=>[[...side(-k),...side(k).reverse()]],w0=cw(0);M.cut(c,[OUT],{color:'#cfa05e',to:'#a9743a',lift:o.lift??7,rough:.5,paint:q=>{
  M.plies(q,[OUT],{n:o.n||4,step:o.step||13,color:'#d6ab68',to:'#fdf0cb',lift:o.pl??4.5,sh:.4});
  M.lines(q,[2.6,5.4].map(d=>push(OUT,-d)),{color:'#8a5a26',w:1,a:.3});
  M.hole(q,can(1),{color:'#4a1f12',depth:o.depth??6,rough:.4,lip:'rgba(255,255,255,.7)'});
  if(o.gp!==false)M.cut(q,can(1-Math.min(.2,3/w0)),{color:'#ffb469',to:'#dd6f24',lift:3,rough:.5,paint:w=>{M.lines(w,[side(-.5)],{color:'#fff0d2',w:w0*.3,a:.6,taper:.7});M.lines(w,[side(.56)],{color:'#7c3208',w:w0*.24,a:.4,taper:.7});M.lines(w,[side(.05)],{color:'#8d3d0c',w:Math.max(1,w0*.07),a:.3})}});
  const b=G.bbox([OUT]);q.fillStyle=lin(q,b.x,0,b.x+b.w,0,[[0,'rgba(255,255,255,.22)'],[.34,'rgba(255,255,255,0)'],[.64,'rgba(60,20,0,0)'],[1,'rgba(60,20,0,.36)']]);q.fillRect(b.x-4,b.y-4,b.w+8,b.h+8)}})};
// a periodontal probe with UNC-15 markings: rounded tip at 0,0, working end straight up, then a bend into a knurled handle. mm = pixels per millimetre
const probeU=(mm=40,o={})=>{const A=34*Math.PI/180,dx=Math.sin(A),dy=-Math.cos(A),yb=-17.2*mm,w0=mm*.44,w1=mm*.78,s1=[dx*3.4*mm,yb+dy*3.4*mm],s2=[dx*(o.len||14)*mm,yb+dy*(o.len||14)*mm];
 return free([-mm,s2[1]-mm,s2[0]+mm,mm*.4],c=>{c.lineCap='round';c.lineJoin='round';
  const seg=(a,b,w,v)=>{c.strokeStyle=v;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};
  // handle and shank
  c.lineCap='butt';seg(s1,s2,mm*1.9,'#5b6880');seg(s1,s2,mm*1.5,'#aab6c8');c.save();c.translate(-mm*.28*-dy*-1,0);c.restore();
  for(let d=3.6;d<(o.len||14);d+=.34){const p=[dx*d*mm,yb+dy*d*mm],n=[-dy*mm*.74,dx*mm*.74];c.strokeStyle='rgba(30,42,70,.55)';c.lineWidth=mm*.1;c.beginPath();c.moveTo(p[0]-n[0],p[1]-n[1]);c.lineTo(p[0]+n[0],p[1]+n[1]);c.stroke()}
  seg([s1[0]+dy*mm*.42,s1[1]-dx*mm*.42],[s2[0]+dy*mm*.42,s2[1]-dx*mm*.42],mm*.22,'rgba(255,255,255,.8)');
  c.lineCap='round';seg([0,yb+mm*.2],[s1[0]+dx*mm*.3,s1[1]+dy*mm*.3],w1*1.12,'#5b6880');seg([0,yb+mm*.2],[s1[0]+dx*mm*.3,s1[1]+dy*mm*.3],w1*.8,'#c3cedc');
  // the working end, tapering to a rounded tip
  const P=[];for(let i=0;i<=20;i++){const a=Math.PI*i/20;P.push([Math.cos(a)*w0/2,-w0/2+Math.sin(a)*w0/2])}const body=[[w0/2,-w0/2],...P.slice(1),[-w1/2,yb],[w1/2,yb]];
  fillS(c,[body],lin(c,-w1/2,0,w1/2,0,[[0,'#ffffff'],[.28,'#eef3f8'],[.6,'#a9b7c9'],[1,'#56647e']]));
  clipS(c,[body],()=>{for(let m=1;m<=15;m++){const solid=m===5||m===10||m===15;c.fillStyle='#0c1630';if(solid)c.fillRect(-w1,-m*mm,w1*2,mm);else c.fillRect(-w1,-m*mm-mm*.055,w1*2,mm*.11)}
   c.fillStyle='rgba(255,255,255,.55)';c.fillRect(-w1/2,yb,w1*.2,-yb)});
  c.strokeStyle='rgba(30,42,70,.7)';c.lineWidth=Math.max(1,mm*.03);trace(c,[body]);c.stroke()},{lift:o.lift??26,res:o.res||1.5,px:0,py:0,...o})};
// a small gold plate with dark lettering, or a navy one with cream lettering
const plate=(txt,sz=36,o={})=>{const w=measure(txt,sz,800,0)+sz*1.1,h=sz*1.5;return free([-w/2-8,-h/2-8,w/2+8,h/2+10],c=>{if(o.navy){card(c,-w/2,-h/2,w,h,{r:h*.3,lift:5});print(c,txt,0,sz*.35,sz,o.ink||'#fff3d6',{w:800})}else{M.cut(c,G.rrect(-w/2,-h/2,w,h,h*.3),{color:'#ffe08a',to:'#c98a1c',lift:5,rough:.2,paint:q=>M.foil(q,-w/2,-h/2,w,h,{angle:-24,a:.4})});print(c,txt,0,sz*.35,sz,'#0c1838',{w:800})}},{lift:o.lift??10,res:o.res||1.5,px:0,py:0,z:o.z||0})};
// ================= beat 1 : a fracture line, an intact root =================
const W1=S.group({order:0,px:540,py:960});W1.hide(B.b2.t0+.75);
const b1={};{const J=jaw(W1,SCAN);
 W1.add(light(HX-60,860,430,'#9fd0ff',.24,12));
 const sc=at('b1','scan'),f=at('b1','fracture'),r=at('b1','root'),n=at('b1','intact');
 const ps=S.dyn(()=>{},{});ps.k={};ps.k.peel=[{t:-1e9,d:0,a:.60,b:.60,e:E.lin}];ps.k.h=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];ps.k.open=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];ps.k.gx=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];ps.k.gy=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];ps.k.live=[{t:-1e9,d:0,a:1,b:1,e:E.lin}];
 // held half peeled, pressed flat, let go; gripped again on "root", gone on "intact"
 ps.to(f-.75,{peel:.015,live:0},.72,'io').to(f+.06,{open:1},.18,'out').to(f+.2,{gx:46,gy:-26},.42,'out').to(r-.26,{gx:0,gy:0},.2,'in').to(r-.07,{open:0},.12,'out').to(r+.02,{peel:.985,live:.4},n-r+.2,'sine').to(n+.02,{h:70,live:1},.5,'out');
 const P=t=>({peel:clamp(ps.get('peel',t)+ps.get('live',t)*.016*Math.sin(t*2.7)),h:ps.get('h',t),R:33,A:2.2,dir:[-.52,-.855],tip:.62});
 let ck,ce;const end=t=>{if(ck!==t){ce=LINE.end(P(t));ck=t}return ce},out=t=>{const u=E.in(clamp((t-(n+.55))/.75));return[u*560,-u*120]};
 const X=t=>end(t).x+ps.get('gx',t)+out(t)[0],Y=t=>end(t).y+ps.get('gy',t)+out(t)[1],TW=tweezers({s:1.12});
 drive(TW,{x:X,y:Y,rot:t=>-9+2*Math.sin(t*1.3)});drive(TW.lo,{rot:t=>-ps.get('open',t)*1.6});drive(TW.up,{rot:t=>ps.get('open',t)*1.6});
 const L=S.dyn((c,t)=>{const o=out(t);c.translate(...o);LINE.draw(c,P(t))},{});
 const top=S.group({z:52}),under=S.group({z:0});TW.kids=TW.kids||[];TW.add(TW.lo);top.add(TW,L);
 const TU=S.group({s:1.12});TU.add(TW.up);drive(TU,{x:X,y:Y,rot:t=>-9+2*Math.sin(t*1.3)});top.add(TU);
 W1.add(ruler('#a9cbf2'));
 // the scan is read from top to bottom by a bar of light
 W1.add(S.dyn((c,t)=>{const u=(t-sc+.1)/.95;if(u<=0||u>=1)return;const y=lerp(600,1420,E.sine(u)),a=Math.sin(u*Math.PI);c.globalCompositeOperation='screen';c.globalAlpha*=a;c.fillStyle=lin(c,0,y-190,0,y+8,[[0,'rgba(110,180,255,0)'],[.9,'rgba(130,195,255,.30)'],[1,'rgba(220,240,255,.95)']]);c.fillRect(-60,y-190,1200,198);c.globalCompositeOperation='source-over'},{z:20}));
 // a clean glint runs down the whole root once the line is gone
 W1.add(S.dyn((c,t)=>{const u=(t-n-.02)/.9;if(u<=0||u>=1)return;clipS(c,[HERO],()=>{const y=lerp(560,1330,u);c.globalCompositeOperation='screen';c.fillStyle=lin(c,HX-60,y-120,HX+60,y+120,[[0,'rgba(255,255,255,0)'],[.5,'rgba(255,255,255,.62)'],[1,'rgba(255,255,255,0)']]);c.fillRect(200,560,560,720)});c.globalCompositeOperation='source-over'},{z:7}));
 W1.add(vign(HX+60,950,590,560,.74),top);
 S.cam.to(-1,{s:1.05,x:0,y:6},.01).to(.3,{s:1.10},B.b1.end-.3,'sine');
 S.sfx(f-.1,'tap',.6).sfx(r,'tear',.7).sfx(n+.5,'whoosh',.5);
 S.coverAt=.02;Object.assign(b1,{X,Y,n});
}

// ================= the museum: walnut, brass, navy felt =================
// a private camera for one picture: put the world point fx,fy at sx,sy on screen, s times as large
const shot=(g,t,{fx=540,fy=960,s=1,sx=540,sy=975},d=0,e='io')=>{const v={x:sx-540-s*(fx-540),y:sy-960-s*(fy-960),s};return d?g.to(t,v,d,e):g.set(t,v)};
const navyOf=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),u=Math.min(1,(v[0]*.3+v[1]*.59+v[2]*.11)/150);return mix('#070d20','#4a7cc9',u)};
 const wood=(c,x,y,w,h,{seed=3,up=false,a='#7a4a26',b='#3d2212',n=0,k=1}={})=>{a=navyOf(a);b=navyOf(b);const r=rng(seed),f=noise1(seed),g=noise1(seed+9),L=up?h:w,Wd=up?w:h,N=n||Math.round(Wd/3.6),pt=(u,v)=>up?[x+v,y+u]:[x+u,y+v];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=up?lin(c,x,y,x+w,y,[[0,mix(a,'white',.10)],[.3,a],[1,b]]):lin(c,x,y,x,y+h,[[0,mix(a,'white',.10)],[.3,a],[1,b]]);c.fillRect(x,y,w,h);
 const kn=[[r()*L,r()*Wd,18+r()*22],[r()*L,r()*Wd,12+r()*20]];
 for(let i=0;i<N;i++){const v0=(i+r()*.8)/N*Wd,p=[],dk=r()>.42;for(let u=-10;u<=L+10;u+=16){let v=v0+f(u/190+i*.05)*9*k+g(u/60+i*.4)*1.6;for(const[ku,kv,R]of kn){const du=(u-ku)/(R*2.6),dv=(v0-kv)/R,q=Math.exp(-du*du);v+=(dv>=0?1:-1)*R*.8*q*Math.exp(-Math.abs(dv)*.7)}p.push(pt(u,v))}c.beginPath();p.forEach((q,j)=>j?c.lineTo(...q):c.moveTo(...q));c.lineWidth=.7+r()*1.8*k;c.strokeStyle=dk?`rgba(24,10,3,${.18+r()*.3})`:`rgba(255,206,142,${.07+r()*.15})`;c.stroke()}c.restore()};
const brass=(c,s,o={})=>{const b=G.bbox(s);M.cut(c,s,{color:'#f0cb74',to:'#a8741f',lift:o.lift??6,rough:.3,paint:q=>{M.foil(q,b.x,b.y,b.w,b.h,{angle:-24,a:.42});q.lineWidth=2;q.strokeStyle='rgba(88,52,8,.55)';trace(q,G.rrect(b.x+8,b.y+8,b.w-16,b.h-16,8));q.stroke();q.save();q.translate(.8,1.4);q.strokeStyle='rgba(255,246,206,.6)';q.lineWidth=1.2;q.stroke();q.restore();
 if(o.screws!==0)for(const[X,Y]of[[b.x+17,b.y+17],[b.x+b.w-17,b.y+17],[b.x+17,b.y+b.h-17],[b.x+b.w-17,b.y+b.h-17]]){q.fillStyle='rgba(60,34,4,.55)';q.beginPath();q.arc(X+.8,Y+1.4,5.4,0,7);q.fill();q.fillStyle=rad(q,X-1.5,Y-2,7,[[0,'#fff3c8'],[1,'#b98322']]);q.beginPath();q.arc(X,Y,5,0,7);q.fill();q.strokeStyle='rgba(70,40,5,.8)';q.lineWidth=1.4;q.beginPath();q.moveTo(X-3.2,Y-2.6);q.lineTo(X+3.2,Y+2.6);q.stroke()}}})};
const felt=(c,x,y,w,h,{a='#1f3566',b='#0b1734',seed=4}={})=>{const r=rng(seed);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=lin(c,x,y,x+w*.2,y+h,[[0,a],[1,b]]);c.fillRect(x,y,w,h);c.lineWidth=.8;for(let i=0;i<w*h/90;i++){const X=x+r()*w,Y=y+r()*h,q=r()*6.28;c.strokeStyle=r()>.5?'rgba(150,186,240,.10)':'rgba(0,0,10,.20)';c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(q)*5,Y+Math.sin(q)*5);c.stroke()}c.restore()};
// small specimen teeth, about 44 x 60, middle at 0,0: enamel crown, smooth cream root
const mtS=k=>{const w=[21,19.5,22,20.5,19][k],tx=[2.5,-3,1,-2.5,3][k],top=k%3===0?[[-.7,-28.5],[-.28,-27],[0,-30],[.28,-27],[.7,-28.5]]:k%3===1?[[-.62,-26],[0,-31],[.62,-26]]:[[-.74,-29.5],[0,-30.5],[.74,-29.5]],R=[[1,-22],[.96,-15.5],[.7,-9.5],[.63,-2],[.57,9],[.46,19],[.3,26]],e=y=>tx*Math.pow(clamp((y+8)/38),2);
 return[sm([...top.map(([a,b])=>[a*w,b]),...R.map(([a,b])=>[a*w+e(b),b]),[tx+2.6,30],[tx-2.6,30],...R.slice().reverse().map(([a,b])=>[-a*w+e(b),b])],true)]};
const SHAPES=[0,1,2,3,4].map(mtS),MTW=[21,19.5,22,20.5,19];
const HAIR=k=>jagged([[1+k%2,-5],[-2,4],[2.2,13],[-.8,20],[[2.5,-3,1,-2.5,3][k]*.8,27]],{seed:20+k,step:4.4,amp:1.2,jog:.2});
const paintTooth=(c,k,x,y,{fr=0,s=1,rot=0}={})=>{const sh=SHAPES[k],w=MTW[k];c.save();c.translate(x,y);c.rotate(rot*Math.PI/180);c.scale(s,s);M.cut(c,sh,{color:'#f8ecd0',to:'#d9bf8e',lift:4.5,rough:.2,sh:.7,paint:q=>{
  q.fillStyle=lin(q,-w,0,w,0,[[0,'rgba(255,255,255,.34)'],[.36,'rgba(255,255,255,0)'],[.62,'rgba(60,30,8,0)'],[1,'rgba(60,30,8,.4)']]);q.fillRect(-30,-40,60,80);
  M.cut(q,[[[-30,-40],[30,-40],[30,-12],[w*.7,-9.5],[w*.34,-12.5],[0,-13.5],[-w*.34,-12.5],[-w*.7,-9.5],[-30,-12]]],{color:'#fffef8',to:'#e3d9c0',lift:1.6,rough:.15,paint:v=>{v.fillStyle=lin(v,-w,0,w,0,[[0,'rgba(90,60,30,.28)'],[.2,'rgba(255,255,255,0)'],[.3,'rgba(255,255,255,.9)'],[.42,'rgba(255,255,255,0)'],[1,'rgba(70,44,24,.38)']]);v.fillRect(-30,-40,60,40)}});
  if(fr){const p=HAIR(k),wd=widths(p.length,4.4,k+2,{a:.02,b:.02,rag:.3});q.save();q.lineCap=q.lineJoin='round';for(const[lw,a]of[[8,.16],[5.5,.3]]){q.strokeStyle=`rgba(236,120,14,${a})`;q.lineWidth=lw;q.beginPath();p.forEach((v,i)=>i?q.lineTo(...v):q.moveTo(...v));q.stroke()}q.restore();q.save();q.translate(-.35,-.5);fillS(q,band(edges(p,wd,1.2)),'#5a2806');q.restore();fillS(q,band(edges(p,wd)),'#ffb52a');fillS(q,band(edges(p,wd.map(v=>v*.5))),'#fff6cf')}}});c.restore()};

// ================= beat 2 : the same line on 56 of 65, twice =================
const W2=S.group({order:2,px:540,py:960}),V2=S.group({px:540,py:960});W2.add(V2);
const T2={x0:262,pw:60.1,ph:66.4,y:[626,988],h:344},BLANK=(()=>{const r=rng(77),s=new Set();while(s.size<9){const v=Math.floor(r()*65);if(v===0||[...s].some(u=>Math.abs(u%13-v%13)+Math.abs(Math.floor(u/13)-Math.floor(v/13))<3))continue;s.add(v)}return s})();   // the nine teeth without a line, the same nine places in both trays
const CASE=[{name:'Fractured',fr:1},{name:'No fracture',fr:0}],pos=(q,i)=>[T2.x0+T2.pw*(i%13+.5),T2.y[q]+7+T2.ph*(Math.floor(i/13)+.5)],kOfT=i=>(i*7+Math.floor(i/13)*3)%5,rotT=i=>((i*37)%7-3)*.8;
{const b=B.b2,w1=at('b2','56',0),w2=at('b2','56',1),ln=at('b2','line'),nd=at('b2','and'),no=at('b2','no');
 W2.hide(B.b3.t0+.7);enter(W2,b.t0-CUT,.64,'right',3,'#ffe9b0');W1.to(b.t0-CUT,{x:-1130},.64,'io');S.sfx(b.t0-CUT,'slide',.8);
 V2.add(S.paper([rect(-520,300,1600,1640)],{color:'#101d40',to:'#060b1c',z:-60,shadow:0,rough:0,rim:0,rich:false,res:.6,paint:c=>{c.fillStyle=rad(c,540,900,800,[[0,'rgba(70,120,220,.34)'],[1,'rgba(0,0,0,0)']]);c.fillRect(-520,300,2120,1340);c.strokeStyle='rgba(140,185,250,.07)';c.lineWidth=2;for(let i=-10;i<32;i++){c.beginPath();c.moveTo(i*66,300);c.lineTo(i*66,1640);c.stroke()}}}));
 CASE.forEach((cs,q)=>{const y0=T2.y[q],x0=T2.x0;
  V2.add(free([24,y0-8,1056,y0+T2.h+10],c=>{card(c,30,y0,1020,T2.h,{r:12,lift:10});
   // the felt well with five ledges
   M.hole(c,G.rrect(x0-6,y0+8,794,T2.h-16,6),{color:'#22407e',depth:11,rough:.2,paint:d=>{felt(d,x0-10,y0,804,T2.h,{seed:4+q,a:'#2a4a8c',b:'#0e1c42'});d.fillStyle=rad(d,x0+300,y0+60,620,[[0,'rgba(160,198,255,.22)'],[1,'rgba(0,0,0,0)']]);d.fillRect(x0-10,y0,804,T2.h);
    for(let i=1;i<=5;i++){const y=y0+7+i*T2.ph-3;d.fillStyle='rgba(0,2,14,.5)';d.fillRect(x0-10,y+3,804,5);d.fillStyle='#3d63ac';d.fillRect(x0-10,y,804,3);d.fillStyle='rgba(255,226,150,.55)';d.fillRect(x0-10,y,804,1)}}});
   for(let i=0;i<65;i++){const[X,Y]=pos(q,i);paintTooth(c,kOfT(i),X,Y,{fr:cs.fr,rot:rotT(i)})}
   // the name plate: gold for the fractured tray, navy for the other
   const px=42,pw=202;if(cs.fr)M.cut(c,G.rrect(px,y0+12,pw,T2.h-24,9),{color:'#ffe08a',to:'#c98a1c',lift:4,rough:.2,paint:v=>{M.foil(v,px,y0+12,pw,T2.h-24,{angle:-28,a:.4});v.strokeStyle='rgba(88,52,8,.5)';v.lineWidth=2;trace(v,G.rrect(px+8,y0+20,pw-16,T2.h-40,6));v.stroke()}});
   const ink=cs.fr?'#0c1838':'#fff3d6';if(cs.fr){print(c,'of 65',px+pw/2,y0+226,50,ink,{w:800});print(c,cs.name,px+pw/2,y0+288,38,ink,{w:800})}else{word(c,'of 65',px+pw/2,y0+226,50,ink,{w:800});word(c,cs.name,px+pw/2,y0+288,36,'#ffd98c',{w:800})}},{res:q?2:2.5,lift:20}));
  // the count
  const cnt=S.counter({x:143,y:y0+112,size:128,weight:800,color:cs.fr?'#0c1838':'#ffe08a',to:cs.fr?'#1d2f66':'#e0a030',z:3,lift:cs.fr?3:6,rim:1.1});const t1=q?w2:w1;cnt.show(q?w2-.74:w1-.74);cnt.to(t1-.62,{v:56},.74,'sine');cnt.to(t1+.08,{s:1.12},.1,'out').to(t1+.18,{s:1},.3,'spring');V2.add(cnt)});
 // the line, multiplied: each strip drops onto its own tooth and throws a shadow
 const mini=[0,1,2,3,4].map(k=>off(free([-11,-12,11,34],c=>{const p=HAIR(k).map(([x,y])=>[x*1.05,y]),w=widths(p.length,7,k+5,{a:.1,b:.04,rag:.3});c.save();c.translate(2.2,2.9);c.filter=`blur(${1.2*kOf(c)}px)`;fillS(c,band(edges(p,w)),'rgba(4,6,24,.8)');c.restore();fillS(c,band(edges(p,w)),'#070d26');c.save();c.translate(-.5,-.6);c.strokeStyle='rgba(150,180,235,.8)';c.lineWidth=.8;const e=edges(p,w);c.beginPath();e.forEach((v,i)=>i?c.lineTo(...v[1]):c.moveTo(...v[1]));c.stroke();c.restore()},{shadow:0,res:4})));
 const IDX=[...Array(65).keys()].filter(i=>!BLANK.has(i));
 const lines=(q,t1,first)=>S.dyn((c,t)=>{IDX.forEach((i,j)=>{const t0=j===0&&first?first:t1-.72+j/55*.66,u=clamp((t-t0)/.2);if(u<=0)return;const[X,Y]=pos(q,i),m=mini[kOfT(i)].bake(),e=E.in(u),h=(1-e)*46,S0=1+(1-e)*1.1;c.save();c.translate(X+h*.2,Y-h);c.rotate((rotT(i)+(1-e)*24)*Math.PI/180);c.scale(S0,S0);c.globalAlpha*=clamp(u*4);c.drawImage(m.face,m.x,m.y,m.w,m.h);c.restore()});
   // a soft gold ring under each of the nine that stay clean
   const g=clamp((t-t1-.02)/.4);if(g>0)for(const i of BLANK){const[X,Y]=pos(q,i);c.save();c.globalAlpha*=g;c.strokeStyle='rgba(255,170,40,.28)';c.lineWidth=9;trace(c,G.rrect(X-26,Y-31,52,62,9));c.stroke();c.strokeStyle='#ffd35e';c.lineWidth=2.6;c.stroke();c.restore()}},{z:1});
 const L1=lines(0,w1,ln+.1),L2=lines(1,w2);V2.add(L1,L2);
 // light on the tray being named
 V2.add(light(560,T2.y[0]+170,520,'#ffd9a0',.16,2,260).to(nd-.1,{a:.05},.5),light(560,T2.y[1]+170,520,'#a9cdff',0,2,260).to(nd-.15,{a:.2},.5));
 {const veil=S.paper([rect(24,T2.y[1]-8,1056,T2.y[1]+T2.h+10)],{color:'#050a1c',z:4,shadow:0,lift:0,thick:0,plies:0,rim:0,rough:0,rich:false,res:.3,a:.5});V2.add(veil);veil.to(nd-.2,{a:0},.5,'out')}
 const[X0,Y0]=pos(0,0);
 shot(V2,-1,{fx:X0+70,fy:Y0+26,s:2.9,sy:975});shot(V2,b.t0+.1,{fx:X0+64,fy:Y0+24,s:2.7,sy:975},ln+.25-b.t0,'sine');
 shot(V2,w1-.78,{fx:540,fy:975,s:.985,sx:540,sy:975},1.0,'io');
 S.cam.to(b.t0-CUT,{s:1,x:0,y:0},.6,'io');
 // tweezers bring the first line
 const TW=tweezers({s:.5}),TU=S.group({s:.5});TW.add(TW.lo);TU.add(TW.up);const fx=t=>{const a=E.io(clamp((t-(ln-.75))/.8)),o=E.in(clamp((t-(ln+.22))/.6));return[lerp(150,0,a)+o*190,lerp(-30,0,a)-o*46,(1-a)*22+o*30]};
 const held=S.dyn((c,t)=>{if(t>=ln+.1)return;const[a,q,h]=fx(t),m=mini[0].bake();c.translate(X0+a,Y0+q);c.save();c.globalAlpha*=.5;c.translate(h*.5,h*.62);c.filter='brightness(0) blur(3px)';c.drawImage(m.face,m.x,m.y,m.w,m.h);c.restore();c.drawImage(m.face,m.x,m.y,m.w,m.h)},{z:2});
 for(const[g,sg]of[[TW,-1],[TU,1]]){drive(g,{x:t=>X0+2+fx(t)[0],y:t=>Y0-7+fx(t)[1],rot:()=>-16});drive(sg<0?TW.lo:TW.up,{rot:t=>sg*1.7*E.out(clamp((t-ln-.08)/.15))});g.hide(ln+.95)}
 const hand=S.group({z:2});hand.add(TW,held,TU);V2.add(hand);
 S.sfx(ln+.1,'tap',.7).sfx(w1-.6,'flip',.5).sfx(w1+.05,'thud',.6).sfx(w2-.6,'flip',.5).sfx(w2+.05,'thud',.6);
 W2.add(vign(540,975,820,560,.42));
}

// ================= beat 3 : slices across the jaw, half real, half scan =================
const W3=S.group({order:4,px:540,py:960}),V3=S.group({px:540,py:960});W3.add(V3);
const AX=[124,332,540,748,956],BANDS=[{y:750,seed:51},{y:1213,seed:64}],KR=1.3,PE=42;   // roots 158 px wide; the scan plate stops PE below the middle of the root
const ringS=k=>{const p=[];for(let i=0;i<120;i++){const a=i/120*TAU,s=Math.sin(a),c=Math.cos(a);p.push([k*KR*61*c*(1+.015*Math.sin(3*a+1)),k*KR*80*s*(1+.015*Math.sin(2*a))])}return p};
const tfm=(p,x,y,k=1)=>p.map(([a,b])=>[x+a*k,y+b*k]);
const AXP={real:{gum:['#d9838c','#a34853'],cort:['#fbe9c3','#d9ae6b'],spong:['#e9c88f','#b9854a'],hole:['#7a4a22','#3a1f0e'],lam:'#fff3d3',pdl:'#4d1f18',lig:['#d98289','#a4505f','#f6bdb4'],cem:'#c9a066',den:['#eacb92','#fff0cc'],tub:'#8a5a26',ring:'#a9743a',can:'#4a2413',gp:['#ffb368','#e67a2e'],seal:'#fff6e2'},
 scan:{gum:['#1c3a70','#122a57'],cort:['#cfe3fb','#6f9fd8'],spong:['#6fa0da','#2f61a6'],hole:['#14305f','#081634'],lam:'#eef6ff',pdl:'#081429',lig:['#081429','#040b1a','#16305e'],cem:'#6c9bd2',den:['#8db7e8','#eaf4ff'],tub:'#3f70b5',ring:'#5d8cc8',can:'#0f2246',gp:['#ffc389','#f28a3c'],seal:'#ffffff'}};
// the root filling: one round gutta-percha point in its ring of sealer
const gpDisc=(c,X,cy,P)=>{M.hole(c,[tfm(G.ellipse(0,0,21,21)[0],X,cy)],{color:P.can,depth:4,rough:.3});M.cut(c,[tfm(G.ellipse(0,0,18.8,18.8)[0],X,cy)],{color:P.seal,lift:1,rough:.4});M.cut(c,[tfm(G.ellipse(0,0,16.2,16.2)[0],X,cy)],{color:P.gp[0],to:P.gp[1],lift:2.4,rough:.3,paint:q=>{for(let i=0;i<4;i++)M.lines(q,[tfm(G.ellipse(-1.6,-2,13-i*3,13-i*3)[0],X,cy)],{color:i%2?'#8d3d0c':'#ffe6c4',w:.7,a:.4})}})};
const jawBand=(P,cy,seed,res)=>{const top=x=>cy-131-7*Math.cos((x-124)/208*TAU)-2*Math.sin(x/61),bot=x=>cy+131+6*Math.cos((x-124)/208*TAU)+2*Math.sin(x/47),ed=(f,d)=>{const p=[];for(let x=-240;x<=1320;x+=8)p.push([x,f(x)+d]);return p},bandS=d=>[[...ed(top,-d),...ed(bot,d).reverse()]];
 const near=(x,y)=>{let m=1e9;for(const X of AX){const u=(x-X)/(61*KR),v=(y-cy)/(80*KR);m=Math.min(m,(Math.hypot(u,v)-1)*68*KR)}return m};
 const holes=foam({x0:-230,y0:cy-134,x1:1310,y1:cy+134,seed,tries:9000,strut:4.4,size:(x,y)=>{const e=Math.min(y-top(x),bot(x)-y),g=near(x,y);if(x<20||x>1060){if(e<22)return 0}if(e<19||g<17)return 0;const q=17+8*noise1(seed)(x/40+y/30);return g<14+q*.45||e<15+q*.5?0:q}});
 return S.paper(bandS(11),{color:P.gum[0],to:P.gum[1],lift:30,thick:8,rough:.8,plies:0,rich:false,res,paint:c=>{const r=rng(seed);
  for(let i=0;i<900;i++){const x=-240+r()*1560,u=r()>.5,y=u?top(x)-15+r()*15:bot(x)+r()*15;c.fillStyle=r()>.5?'rgba(255,255,255,.14)':'rgba(0,0,0,.13)';c.beginPath();c.ellipse(x,y,1.6,1,0,0,7);c.fill()}
  M.cut(c,bandS(0),{color:P.cort[0],to:P.cort[1],lift:6,rough:.8,paint:q=>{for(let i=1;i<6;i++){M.lines(q,[ed(top,i*3.3+Math.sin(i)*.6),ed(bot,-i*3.3)],{color:P.spong[1],w:.9,a:.42})}for(let i=0;i<260;i++){const x=-240+r()*1560,y=r()>.5?top(x)+3+r()*13:bot(x)-3-r()*13;q.fillStyle=P.hole[0];q.globalAlpha=.42;q.beginPath();q.ellipse(x,y,1.5,.8,0,0,7);q.fill();q.globalAlpha=1}}});
  M.cut(c,bandS(-17),{color:P.spong[0],to:P.spong[1],lift:3,rough:1.2,paint:q=>{M.hole(q,holes.map(o=>o.g),{color:P.hole[0],to:P.hole[1],depth:5,rough:.2,lip:'rgba(255,255,255,.42)',paint:d=>{const u=foam({x0:-230,y0:cy-134,x1:1310,y1:cy+134,seed:seed+7,tries:5000,strut:5,size:()=>21});M.cut(d,[rect(-260,cy-170,1340,cy+170),...u.map(o=>o.g)],{color:mix(P.spong[1],P.hole[0],.5),to:mix(P.spong[1],P.hole[1],.6),lift:3,rough:0,rim:.35})}})}});
  for(const X of AX){const R=k=>[tfm(ringS(k),X,cy)];
   for(let i=0;i<3;i++)M.lines(c,[tfm(ringS(1.24+i*.055),X,cy)],{color:P.spong[1],w:.9,a:.45});
   M.cut(c,R(1.19),{color:P.lam,lift:2.5,rough:.3});M.hole(c,R(1.105),{color:P.lig[0],to:P.lig[1],depth:5,rough:.3,paint:q=>M.lines(q,[tfm(ringS(1.045),X,cy)],{color:P.lig[2],w:1.6,a:.5})});
   M.cut(c,R(1.0),{color:P.cem,to:mix(P.cem,P.pdl,.25),lift:4.5,rough:.4,paint:q=>{for(let i=0;i<4;i++)M.lines(q,[tfm(ringS(.985-i*.014),X,cy)],{color:P.pdl,w:.5,a:.3})}});
   M.cut(c,R(.925),{color:P.den[0],lift:2,rough:.3,paint:q=>{q.fillStyle=rad(q,X-10,cy-14,84,[[0,P.den[1]],[.45,mix(P.den[1],P.den[0],.35)],[1,P.den[0]]]);q.fillRect(X-120,cy-130,240,260);
    // tubules run out in soft S curves, growth rings cross them
    const F=[];for(let i=0;i<170;i++){const a=(i+r()*.6)/170*TAU,p=[],o=ringS(.93)[Math.floor(i/170*120)%120];for(let j=0;j<=7;j++){const u=.2+.8*j/7,tw=.13*Math.sin(u*6.28);p.push([X+(o[0]*Math.cos(tw)-o[1]*Math.sin(tw)*.7)*u,cy+(o[1]*Math.cos(tw)+o[0]*Math.sin(tw)*.7)*u])}F.push(p)}
    M.lines(q,F,{color:P.tub,w:.55,a:.34});M.lines(q,F.map(p=>p.map(([x,y])=>[x+.6,y+.7])),{color:'#fff',w:.5,a:.4});
    for(const[k,a]of[[.86,.5],[.8,.3],[.73,.55],[.66,.3]])M.lines(q,[tfm(ringS(k),X,cy)],{color:P.ring,w:.9,a});for(const[k,a]of[[1.5,.5],[2.0,.34],[2.6,.26]])M.lines(q,[tfm(G.ellipse(0,0,19*k,20*k)[0],X,cy)],{color:P.ring,w:.9,a})}});
   for(const k of[.80,.70])M.cut(c,R(k),{color:mix(P.den[0],P.den[1],1.05-k),lift:1.6,rough:.35,a:.42});
   gpDisc(c,X,cy,P);
   c.fillStyle=lin(c,X-60,cy-70,X+60,cy+80,[[0,'rgba(255,255,255,.20)'],[.4,'rgba(255,255,255,0)'],[.65,'rgba(0,0,0,0)'],[1,'rgba(6,6,30,.30)']]);clipS(c,R(1),q=>q.fillRect(X-120,cy-130,240,260))}}})};
const vcr=(X,cy,s)=>jagged([[X+(s%3-1)*5,cy-103.5],[X-4+(s%2)*7,cy-76],[X+2-(s%3)*2,cy-46],[X+1,cy-14],[X-1,cy+12],[X+3-(s%2)*5,cy+46],[X-3+(s%3)*3,cy+78],[X+3,cy+103.5]],{seed:s+3,step:5,amp:1.5,jog:.22});
const GPR=off(free([-26,-26,26,28],c=>gpDisc(c,0,0,AXP.real),{shadow:0,res:3})),GPS=off(free([-26,-26,26,28],c=>gpDisc(c,0,0,AXP.scan),{shadow:0,res:3})),FLAG=off(plate('fracture',34,{res:2.6})),TAB=off(plate('CBCT reading',34,{navy:1,res:2.6}));
{const b=B.b3,ms=at('b3','misses'),iv=at('b3','invents'),one=at('b3','one'),fv=at('b3','five'),ab=at('b3','about'),kd=at('b3','kinder');
 W3.show(b.t0-CUT).hide(B.b4.t0+.75);
 // the light table under the slices
 V3.add(S.paper([rect(-400,300,1480,1650)],{color:'#0d1b3a',to:'#050b1c',z:-140,shadow:0,rough:0,rim:0,rich:false,res:.9,paint:c=>{c.fillStyle=rad(c,540,985,700,[[0,'rgba(90,140,230,.34)'],[1,'rgba(0,0,0,0)']]);c.fillRect(-400,300,1880,1350);c.strokeStyle='rgba(140,185,250,.13)';c.lineWidth=1.4;for(let i=-10;i<40;i++){c.beginPath();c.moveTo(i*52,300);c.lineTo(i*52,1650);c.stroke();c.beginPath();c.moveTo(-400,300+i*52);c.lineTo(1480,300+i*52);c.stroke()}}}));
 BANDS.forEach((bd,q)=>{const cy=bd.y,odd=q?4:0;V3.add(jawBand(AXP.real,cy,bd.seed,3));
  const cr=q?[]:AX.map((X,i)=>{const p=vcr(X,cy,i);return mkCrack(p,widths(p.length,7.4,i+4,{a:.3,b:.3,pow:.5}),{k:.4})});
  if(!q)V3.add(S.dyn((c,t)=>{cr.forEach(k=>k.draw(c,t,{g:.72}));for(const X of AX)put(c,GPR,X,cy)},{z:1}));
  // the scan plate: the same slice in blue. It slides down over the row and stops part of the way
  const blue=off(jawBand(AXP.scan,cy,bd.seed,2.6)),strips=AX.map((X,i)=>{const p=(q?vcr(X,cy,7):vcr(X,cy,i)),n=p.findIndex(v=>v[1]>cy+PE-3),pp=p.slice(0,n);return mkLine(pp,widths(pp.length,10,i+2,{a:.16,b:.2,rag:.3}))});
  const t0=q?iv-.62:ms-.1,plate=S.dyn(()=>{},{});plate.k={y:[{t:-1e9,d:0,a:cy-340,b:cy-340,e:E.lin}]};plate.to(t0,{y:cy+PE},.62,'soft');
  const drop=i=>q?iv+.02:0;
  V3.add(S.dyn((c,t)=>{const y1=plate.get('y',t);if(y1<cy-160)return;const x0=-300,x1=1380,y0=cy-144,m=blue.bake();c.save();
   c.save();c.globalAlpha*=.55;c.fillStyle=lin(c,0,y1,0,y1+30,[[0,'rgba(2,6,22,.9)'],[1,'rgba(2,6,22,0)']]);c.fillRect(x0,y1,x1-x0,30);c.restore();
   c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();c.fillStyle='#0c1c3e';c.fillRect(x0,y0,x1-x0,y1-y0);c.drawImage(m.face,m.x,m.y,m.w,m.h);
   c.fillStyle=lin(c,0,y0,300,y1,[[0,'rgba(190,220,255,.16)'],[.5,'rgba(190,220,255,0)'],[1,'rgba(190,220,255,.10)']]);c.fillRect(x0,y0,x1-x0,y1-y0);
   AX.forEach((X,i)=>{if(q?i!==odd:i===odd)return;const u=q?clamp((t-drop(i))/.24):1;if(u<=0)return;const e=E.in(u);c.save();if(u<1){c.translate((1-e)*18,-(1-e)*40);c.globalAlpha*=clamp(u*3)}strips[i].draw(c,{peel:0,h:(1-e)*60});c.restore();if(u>=1)put(c,GPS,X,cy)});c.restore();
   // what the reading says: a gold flag on every root it calls fractured, and the name of the plate
   AX.forEach((X,i)=>{if(q?i!==odd:i===odd)return;const u=q?clamp((t-drop(i)-.12)/.25):clamp((y1-(cy-40))/40);if(u>0)put(c,FLAG,X,cy-68-(1-E.out(u))*14,.6+.4*E.out(u))});
   {const u=clamp((y1-(cy+PE-24))/24);if(u>0){c.save();c.globalAlpha*=u;put(c,TAB,172,cy-103);c.restore()}}
   c.fillStyle='rgba(226,240,255,.95)';c.fillRect(x0,y1-2.4,x1-x0,2.4);c.fillStyle='rgba(120,180,255,.45)';c.fillRect(x0,y1-5,x1-x0,2.4)},{z:3}));
  // the odd one out in each row
  const X=AX[odd],rg=free([X-112,cy-140,X+112,cy+140],c=>{const o=tfm(ringS(1.24),X,cy),i=tfm(ringS(1.15),X,cy);M.cut(c,[o,i],{color:'#ffe08a',to:'#d6941d',lift:3,rough:.2})},{z:6,lift:9,res:1.6});V3.add(rg);rg.from(one+.04+q*.1,{s:1.35,a:0},.4,'soft');rg.to(fv,{s:1.08},.14,'out').to(fv+.14,{s:1},.4,'spring')});
 const GY=(BANDS[0].y+BANDS[1].y)/2,n=S.text('1 in 5',{x:602,y:GY,size:112,weight:800,color:'gold',to:'gold2',z:10,lift:14});V3.add(n);n.from(one-.14,{s:1.5,a:0,y:GY-30},.42,'soft');
 {const k=S.text('about',{x:372,y:GY+14,size:42,weight:700,color:'enamel',z:10,lift:8});V3.add(k);k.from(ab-.05,{a:0,x:340},.35,'soft')}
 // the odd one in each row gets its name
 [['missed',AX[0],BANDS[0].y+178,one+.12],['invented',AX[4],BANDS[1].y-178,one+.22]].forEach(([w,x,y,t])=>{const k=plate(w,36,{z:9});V3.add(k);k.set(-1,{x,y});k.from(t,{a:0,s:.6},.4,'back')});
 const tri=(x,y,up,t)=>{const k=S.paper([[[x-15,y+(up?10:-10)],[x+15,y+(up?10:-10)],[x,y+(up?-11:11)]]],{color:'gold',to:'gold2',z:9,lift:7,thick:2,plies:0});V3.add(k);k.from(t,{a:0,y:up?26:-26},.4,'back')};tri(AX[0],BANDS[0].y+141,true,one+.18);tri(AX[4],BANDS[1].y-141,false,one+.28);
 V3.add(light(AX[0],BANDS[0].y,250,'#ffb648',.10,2));
 shot(V3,-1,{fx:AX[0]+6,fy:BANDS[0].y,s:2.9,sy:972});shot(V3,b.t0,{fx:AX[0],fy:BANDS[0].y,s:2.55,sy:972},ms-b.t0,'sine');
 shot(V3,iv-.72,{fx:AX[4],fy:BANDS[1].y,s:2.55,sy:972},.72,'io');shot(V3,iv+.02,{fx:AX[4],fy:BANDS[1].y,s:2.48,sy:972},.4,'sine');
 shot(V3,ab-.16,{fx:540,fy:GY,s:.985,sy:984},.72,'io');
 W3.add(vign(540,980,700,520,.6));
 S.sfx(ms-.05,'slide',.7).sfx(iv,'tap',.8).sfx(one,'thud',.6);
 // b2 is sliced across and its two halves pull apart
 const f=frozen([W2],b.t0-CUT-.01);S.dyn((c,t)=>{const u=clamp((t-(b.t0-CUT))/.6),e=E.io(u);if(u>=1)return;const v=f(t),d=e*560;c.setTransform(1,0,0,1,0,0);c.save();c.beginPath();c.rect(0,0,1080,985-d);c.clip();c.drawImage(v,0,-d);c.restore();c.save();c.beginPath();c.rect(0,985+d,1080,1000);c.clip();c.drawImage(v,0,d);c.restore();
  for(const s of[-1,1]){const y=985+s*d;c.fillStyle=lin(c,0,y,0,y-s*46,[[0,'rgba(2,5,18,.55)'],[1,'rgba(2,5,18,0)']]);c.fillRect(0,Math.min(y,y-s*46),1080,46);c.fillStyle=lin(c,0,y,0,y+s*0+1,[[0,'#ffe9b0'],[1,'#ffe9b0']]);c.fillRect(0,y-2,1080,4)}},{order:5}).show(b.t0-CUT).hide(b.t0+.28);
 S.sfx(b.t0-CUT,'snip',.8);W2.t1=b.t0-CUT;
}

// ================= beat 4 : read the bone =================
const W4=S.group({order:6,px:540,py:960}),V4=S.group({px:540,py:960});W4.add(V4);
const cortex=(c,x0,y0,x1,y1,{seed=5,n=700,juga=[],k=1}={})=>{const r=rng(seed);c.fillStyle=lin(c,x0,y0,x1*.4,y1,[[0,'#fdf0cf'],[.45,'#eccf98'],[1,'#b78547']]);c.fillRect(x0,y0,x1-x0,y1-y0);
 for(const[x,y,w,h]of juga){c.save();c.translate(x,y);c.scale(1,h/w);for(const[dx,v,a]of[[-w*.26,'255,250,226',.62],[w*.42,'96,50,14',.36]]){const g=c.createRadialGradient(dx,0,0,dx,0,w*.72);g.addColorStop(0,`rgba(${v},${a})`);g.addColorStop(1,`rgba(${v},0)`);c.fillStyle=g;c.fillRect(-w*1.3,-w*1.3,w*2.6,w*2.6)}c.restore()}
 // fine lamellae running with the roots
 const F=[],f=noise1(seed+2);for(let i=0;i<(x1-x0)/6;i++){const x=x0+i*6+r()*4,y=y0+r()*(y1-y0)*.8,l=60+r()*230,p=[];for(let q=0;q<=l;q+=16)p.push([x+f((y+q)/120+i*.13)*9,y+q]);F.push(p)}M.lines(c,F,{color:'#8f5f28',w:1.1,a:.22,taper:.7,emboss:.5});
 for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0),q=(1+r()*r()*3.6)*k;c.fillStyle='rgba(255,250,230,.7)';c.beginPath();c.ellipse(x+q*.35,y+q*.5,q*1.05,q*.8,0,0,7);c.fill();c.fillStyle='rgba(92,48,16,.78)';c.beginPath();c.ellipse(x,y,q,q*.74,0,0,7);c.fill()}};
{const b=B.b4,bn=at('b4','bone'),th=at('b4','third'),nr=at('b4','nearly'),ln=at('b4','line'),ve=at('b4','vertical'),X=300,TX=[-10,300,610,920];
 W4.show(b.t0-.32).hide(B.b5.t0+.05);W4.set(-1,{y:980}).to(b.t0-.32,{y:0},.62,'out');S.sfx(b.t0-.25,'slide',.8).sfx(b.t0+.18,'thud',.7);
 V4.add(S.paper([rect(-140,380,1220,1520)],{color:'#16284f',to:'#060b1c',z:-190,shadow:0,rough:0,rim:0,rich:false,res:.6,paint:c=>{c.fillStyle=rad(c,360,860,640,[[0,'rgba(110,160,250,.42)'],[1,'rgba(0,0,0,0)']]);c.fillRect(-140,380,1360,1140)}}));
 // the gum margin, scalloped at the necks with a papilla in every contact; the crest of the bone under it
 const near=x=>Math.min(...TX.map(q=>Math.abs(x-q)))/155,gm=x=>844-100*Math.pow(clamp(near(x)),1.7)+2*Math.sin(x/23),gl=x=>918+7*Math.sin(x/70)+3*Math.sin(x/27),cr=x=>900-34*Math.pow(clamp(near(x)),1.5);
 V4.add(S.paper([rect(100,860,520,1400)],{color:'#8a2a28',to:'#2c080b',z:-70,shadow:0,rough:0,rim:0,rich:false,res:.8,paint:c=>{const r=rng(8);for(let i=0;i<900;i++){const x=110+r()*400,y=870+r()*520;c.fillStyle=r()>.5?'rgba(255,140,120,.22)':'rgba(30,0,6,.4)';c.beginPath();c.ellipse(x,y,2.6,1.9,0,0,7);c.fill()}c.fillStyle=lin(c,0,880,0,1340,[[0,'rgba(20,0,4,.1)'],[1,'rgba(20,0,4,.6)']]);c.fillRect(100,860,420,540)}}));
 // neighbours whole, the middle tooth cut lengthways: layered dentine, root filling
 const RO=rootS(X,850,1334,101,12)[0],CL=sm([[X,846],[X+1,1000],[X+5,1150],[X+10,1292]]),cw=u=>lerp(25,5,u);
 V4.add(free([-180,600,1100,1420],c=>{for(const x of[TX[0],TX[2],TX[3]]){rootP(c,x,850,1330,100,{dx:x<0?10:-12});crownP(c,x,640,850,150,{k:x<0?2:1})}
   secRoot(c,RO,CL,cw,{n:5,step:14,lift:8});crownP(c,X,632,850,152,{k:0,lift:9})},{z:-60,lift:18,res:1.2}));
 // the fracture: through the dentine beside the filling
 const crk=mkCrack(jagged([[X+46,900],[X+38,960],[X+50,1030],[X+38,1100],[X+44,1170],[X+32,1236]],{seed:31,step:11,amp:3.4,jog:.22}),widths(60,13,6,{a:.03,b:.03}),{k:.55});
 V4.add(S.dyn((c,t)=>crk.draw(c,t,{r:E.out(clamp((t-bn-.25)/.7)),g:.6}),{z:-58}));
 // the window the facial plate leaves: a thin ligament on one side of the root, a tall dark defect down the other
 const dL=y=>lerp(58,9,smo(y,1000,1262)),WIN=RO.slice().reverse().map(([x,y],i,A)=>{const left=i<A.length/2;return[x+(left?-dL(y):9),y+9*smo(y,1250,1334)]}),xa=WIN[0][0],xb=WIN[WIN.length-1][0];
 const crest=(a,z)=>{const p=[];for(let x=a;x<=z;x+=10)p.push([x,cr(x)]);return p};
 const JUGA=TX.map(x=>[x,1090,120,330]);
 V4.add(S.paper([[...crest(-140,xa-4),...WIN.filter(p=>p[1]>cr(p[0])-2),...crest(xb+4,1220),[1220,1520],[-140,1520]]],{color:'#fdf0cf',to:'#b78547',z:-20,lift:22,thick:10,plies:0,rich:false,grainy:false,rough:1,res:1.1,paint:c=>{cortex(c,-140,820,1220,1520,{juga:JUGA});
   for(const[d,a]of[[12,.5],[26,.3]])M.lines(c,[[...crest(-140,1220)].map(([x,y])=>[x,y+d]),WIN.map(([x,y],i,A)=>[x+(i<A.length/2?-d:d),y+d*.6])],{color:'#7d4a1c',w:2.2,a,emboss:.8})}}));
 // the facial plate over the root: it peels down in one piece on "bone"
 const CV=[[xa-6,872],...WIN.map(([x,y],i,A)=>[x+(i<A.length/2?-6:6),y+5]),[xb+6,872]],cb=G.bbox([CV]);
 const cover=S.paper([CV],{color:'#fdf0cf',to:'#b78547',z:-10,lift:5,thick:5,plies:0,rich:false,grainy:false,rough:.5,dir:'up',res:1.1,paint:c=>cortex(c,-140,820,1220,1520,{juga:JUGA})});V4.add(cover);
 cover.to(bn-.14,{lift:14},.12,'out').to(bn-.04,{wipe:.035},.8,'io').to(bn+.78,{wipe:0},.06);S.sfx(bn-.1,'tear',.9).sfx(bn+.7,'tap',.5);
 V4.add(S.dyn((c,t)=>{const w=cover.get('wipe',t);if(w>=1)return;const fall=Math.max(0,t-bn-.78),y=cb.y+cb.h*(1-w)+900*fall*fall;if(y>1500)return;const k=clamp((1-w)*5),R=5+10*k,half=x=>{let a=1e9,z=-1e9;for(const p of CV)if(Math.abs(p[1]-y)<26){a=Math.min(a,p[0]);z=Math.max(z,p[0])}return a<z?[a,z]:[X-30,X+40]},[a,z]=half();
   c.fillStyle=lin(c,0,y+R,0,y+R+26,[[0,'rgba(8,2,6,.55)'],[1,'rgba(8,2,6,0)']]);c.fillRect(a,y+R-2,z-a+10,28);
   c.fillStyle=lin(c,0,y-R,0,y+R,[[0,'#fffaf0'],[.3,'#f6e6c4'],[.72,'#c79c5c'],[1,'#8f632c']]);trace(c,G.rrect(a-4,y-R,z-a+8,R*2,R));c.fill();c.strokeStyle='rgba(110,70,24,.6)';c.lineWidth=1.4;c.stroke();
   c.strokeStyle='rgba(125,80,30,.35)';c.lineWidth=1.2;for(const q of[.36,.66]){c.beginPath();c.moveTo(a+2,y-R+R*2*q);c.lineTo(z-2,y-R+R*2*q);c.stroke()}},{z:-9}));
 // gum collar across the necks
 {const top=[],bot=[];for(let x=-140;x<=1220;x+=8){top.push([x,gm(x)]);bot.push([x,gl(x)])}
  V4.add(S.paper([[...top.map(([x,y])=>[x,y+8]),...bot.map(([x,y])=>[x,y+7]).reverse()]],{color:'#a3303c',to:'#5e1420',z:-6,lift:8,thick:3,plies:0,rich:false,grainy:false}));
  V4.add(S.paper([[...top,...bot.reverse()]],{color:'#f3abb0',to:'#b8525f',z:0,lift:16,thick:8,plies:0,rich:false,grainy:false,rough:.8,res:1.15,paint:c=>{for(const[d,a]of[[8,.5],[19,.3]])M.lines(c,[top.map(([x,y])=>[x,y+d])],{color:'#8f2f3e',w:2,a,emboss:.9});stipple(c,-140,720,1220,930,1500,12,(x,y)=>y>gm(x)+24);
    M.lines(c,[bot.map(([x,y])=>[x,y-5])],{color:'#ffe0da',w:3,a:.6,emboss:.6});c.fillStyle=lin(c,0,730,0,930,[[0,'rgba(255,236,226,.26)'],[.5,'rgba(255,236,226,0)'],[1,'rgba(80,10,24,.3)']]);c.fillRect(-140,700,1360,240)}}))}
 // two counts on navy cards, 27 slats each
 const statCard=(cx,n,lines,A,Z,t0,t1,d)=>{const g=S.group({z:10}),w=218,x=cx-w/2,y=634,h=688,sy=1302,sh=13.6;
  g.add(free([x-8,y-8,x+w+8,y+h+12],c=>{card(c,x,y,w,h,{lift:9});word(c,'of 27',cx,y+170,40,'#fff3d6',{w:700});lines.forEach((l,i)=>word(c,l,cx,y+218+i*40,36,'#ffd98c',{w:800}));
    M.hole(c,G.rrect(cx-86,sy-27*sh-7,172,27*sh+12,6),{color:'#0a1430',to:'#040817',depth:8,rough:.2});for(let i=0;i<27;i++){c.fillStyle='rgba(130,160,220,.14)';c.fillRect(cx-76,sy-(i+1)*sh+2,152,sh-4)}},{lift:22,res:1.3}));
  const k=S.counter({x:cx,y:y+82,size:128,weight:800,color:'#ffe08a',to:'#e0a030',z:1,lift:6});k.to(t1-d,{v:n},d+.1,'sine');k.to(t1+.12,{s:1.1},.1,'out').to(t1+.22,{s:1},.35,'spring');g.add(k);
  g.add(S.dyn((c,t)=>{for(let i=0;i<n;i++){const u=clamp((t-(t1-d+d*i/n))/.16);if(u<=0)break;const yy=sy-(i+1)*sh+2;c.save();c.globalAlpha*=u;c.fillStyle='rgba(0,2,14,.6)';c.fillRect(cx-74,yy+2,152,sh-4);c.fillStyle=lin(c,cx-76,0,cx+76,0,[[0,A],[.25,'#ffffff'],[.4,A],[1,Z]]);c.fillRect(cx-76,yy,152,sh-4);c.fillStyle='rgba(255,255,255,.6)';c.fillRect(cx-76,yy,152,1.4);c.restore()}},{z:2}));
  V4.add(g);g.from(t0,{y:'+=80',a:0},.45,'soft');S.sfx(t0,'slide',.5);return g};
 statCard(716,9,['Line'],'#b9d6fb','#4e86cf',ln-.5,th+.12,.5);statCard(942,25,['Vertical','bone loss'],'#ffd878','#d08e1e',ve-.25,nr+.3,.95);
 V4.add(light(X-80,1080,230,'#ffc24d',0,-8,330).to(nr+.1,{a:.5},.4).to(nr+1.0,{a:.14},.6),light(X,900,330,'#fff0d0',.16,1,420));
 S.sfx(th-.3,'flip',.6).sfx(th+.15,'tap',.7).sfx(nr-.5,'flip',.6).sfx(nr+.3,'thud',.7);
 shot(V4,-1,{fx:330,fy:1000,s:1.32,sy:965});shot(V4,bn+.5,{fx:340,fy:1000,s:1.24,sy:965},.01);shot(V4,ln-.75,{fx:540,fy:975,s:.985,sy:975},.9,'io');
 W4.add(free([-200,1100,170,1520],c=>fillS(c,G.svg('M-200 1180 C-90 1200 -30 1300 10 1400 C30 1450 70 1490 120 1520 L-200 1520Z'),'#040816'),{z:92,blur:18,shadow:0,res:.5}));
 W4.add(vign(520,975,700,600,.55));
}

// ================= beat 5 : the J, close enough to climb into =================
const W5=S.group({order:8,px:540,py:960}),V5=S.group({px:540,py:960});W5.add(V5);
{const b=B.b5,j=at('b5','J'),ar=at('b5','around'),tp=at('b5','tip'),up=at('b5','up'),sd=at('b5','side');
 W5.show(b.t0-CUT).hide(B.b6.t0+.75);
 const RT=even(sm([[272,420],[280,600],[298,760],[330,890],[376,1004],[424,1086],[470,1136],[506,1150],[546,1130],[592,1066],[632,970],[658,860],[670,730],[674,600],[676,420]]),6),
  CN=[...push(sm([[474,420],[480,620],[486,800],[492,960],[500,1096]]),u=>-lerp(37,8,u)),...push(sm([[474,420],[480,620],[486,800],[492,960],[500,1096]]),u=>lerp(37,8,u)).reverse()];
 const dR=distTo(RT),fac=y=>892+14*Math.sin(y/170)+Math.max(0,(y-1150)*.16),lgp=y=>252-Math.max(0,(y-900)*.34);
 const hol=(seed,q,st,m)=>foam({x0:-60,y0:480,x1:1160,y1:1480,seed,strut:st,ax:1.15,tries:12000,size:(x,y)=>{if(inside(RT,x,y))return 0;const g=dR(x,y),e=Math.min(fac(y)-x,x-lgp(y));if(e<q*.55+10||g<m+q*.5)return 0;return q*(.72+.5*clamp((g-m)/160))*(.85+.3*noise1(seed)(x/90+y/70))}});
 V5.add(S.paper([rect(-100,400,1180,1500)],{color:'#5c2c12',to:'#170705',z:-300,shadow:0,rim:0,thick:0,rough:0,rich:false,res:.8,paint:c=>{c.fillStyle=rad(c,560,1120,560,[[0,'rgba(255,176,82,.55)'],[1,'rgba(0,0,0,0)']]);c.fillRect(-100,400,1280,1100)}}));
 const pl=(H,A,z,o={})=>S.paper([rect(-100,400,1180,1500),...H.map(v=>v.g)],{color:A[0],to:A[1],z,lift:20,thick:7,plies:0,rich:false,grainy:false,rough:1,...o});
 V5.add(pl(hol(91,96,26,-60),['#8a5526','#54300f'],-210,{paint:c=>grain(c,-100,400,1180,1500,.3)}),pl(hol(82,72,19,-30),['#c08a48','#875527'],-110,{}));
 // the cut face of the jaw: lingual plate, sponge, facial plate, gum
 V5.add(pl(hol(73,56,14,34),['#f6e2b4','#c08c4c'],-30,{res:1.15,paint:c=>{const r=rng(5);c.fillStyle=rad(c,560,980,640,[[0,'rgba(255,250,228,.34)'],[.6,'rgba(255,250,228,0)'],[1,'rgba(70,30,6,.34)']]);c.fillRect(-100,400,1280,1100);
   const Y=[];for(let y=400;y<=1500;y+=12)Y.push(y);
   // dense plates with their lamellae
   for(const[f,s]of[[lgp,-1],[fac,1]]){const P=[Y.map(y=>[f(y),y]),Y.map(y=>[f(y)+s*(s>0?62:460),y]).reverse()].flat();M.cut(c,[P],{color:'#fdf0ce',to:'#d5a866',lift:7,rough:1.4,paint:q=>{const F=[];for(let i=1;i<(s>0?9:44);i++)F.push(Y.map(y=>[f(y)+s*i*(s>0?6.6:9.4)+Math.sin(y/60+i)*1.6,y]));M.lines(q,F,{color:'#94622a',w:1.3,a:.30,emboss:.6});for(let i=0;i<(s>0?60:330);i++){const y=400+r()*1100,x=f(y)+s*r()*(s>0?60:440);q.fillStyle='rgba(255,250,230,.7)';q.beginPath();q.ellipse(x+.8,y+1.1,2.3,3.1,0,0,7);q.fill();q.fillStyle='rgba(92,48,16,.75)';q.beginPath();q.ellipse(x,y,1.9,2.7,0,0,7);q.fill()}}})}
   const gm=[Y.map(y=>[fac(y)+66,y]),[[1200,1500],[1200,400]]].flat();M.cut(c,[gm],{color:'#e8939b',to:'#a23f4e',lift:9,rough:1,paint:q=>{M.lines(q,[1,2,3,4].map(i=>Y.map(y=>[fac(y)+66+i*i*4.4,y])),{color:'#7d2233',w:1.4,a:.3,emboss:.5});for(let i=0;i<620;i++){const x=960+r()*230,y=400+r()*1100;q.fillStyle='rgba(128,32,48,.30)';q.beginPath();q.ellipse(x,y,3,2.3,0,0,7);q.fill();q.fillStyle='rgba(255,232,228,.55)';q.beginPath();q.ellipse(x+1.6,y+2.1,2.3,1.5,0,0,7);q.fill()}}});
   // an intact socket: grooves, lamina dura, ligament
   for(const d of[44,54,66])M.lines(c,[grow(RT,d)],{color:'#94622a',w:1.8,a:.34,emboss:.5});
   M.cut(c,[[...grow(RT,38),...grow(RT,19).reverse()]],{color:'#fff8e2',to:'#e9cb90',lift:6,rough:.8});
   M.hole(c,[grow(RT,20)],{color:'#7d2c22',to:'#4a1712',depth:16,rough:.7,lip:'rgba(255,246,220,.6)',paint:q=>{const a=grow(RT,21),z=grow(RT,-3),F=[];for(let i=0;i<a.length-8;i+=1.0){const k=Math.floor(i);F.push([a[k],[lerp(a[k][0],z[k+3][0],.5)+1,lerp(a[k][1],z[k+3][1],.5)+2],z[Math.min(z.length-1,k+5)]])}M.lines(q,F,{color:'#f3bf9c',w:1.5,a:.5})}})}}));
 // the bone loss: an open pit that follows the J, each terrace deeper and redder
 const OUT=even(sm([[318,850],[292,930],[272,1000],[266,1076],[292,1160],[360,1240],[462,1292],[572,1290],[676,1238],[752,1146],[800,1030],[818,900],[814,760],[822,620],[816,420]]),8),rag=noise1(44),pit=d=>[[...push(OUT,u=>d*smo(u,0,.10)+(d?rag(u*26+d*.05)*(4+d*.05):0)),[480,420],[470,1000]]];
 const JP=sm([[322,978],[330,1078],[388,1172],[486,1222],[592,1196],[676,1104],[722,980],[738,850],[740,642]]);
 const PIT=[[...OUT,[480,420],[470,1000]]];
 const les=S.paper(PIT,{color:'#f0d6a0',z:-6,lift:0,shadow:0,thick:0,plies:0,rich:false,rough:0,rim:0,res:1.15,along:[[318,900],[300,1010],[330,1130],[420,1230],[530,1262],[650,1200],[730,1080],[770,930],[778,760],[780,420]],alongW:360,cap:'round',paint:c=>{const T=[['#f3d9a4','#dcb06a',22],['#dba463','#b97b3a',20],['#b4602f','#8d4222',18],['#8a2c22','#5e1714',16],['#4d0f10','#240506',14]];
   T.forEach(([a,z,dp],i)=>M.hole(c,pit(i*19),{color:a,to:z,depth:dp,rough:1.4,seed:40+i,lip:`rgba(255,240,206,${.75-i*.13})`,paint:i<3?q=>{const F=[];for(let k=0;k<3;k++)F.push(push(OUT,u=>(i*19+5+k*4.8)*smo(u,0,.10)));M.lines(q,F,{color:'#6d3a14',w:1.2,a:.3,emboss:.5})}:q=>{const r=rng(i+60);for(let k=0;k<900;k++){const u=r()*OUT.length|0,d=60+r()*120,[x,y]=push(OUT,d)[u];q.fillStyle=r()>.55?'rgba(232,96,80,.32)':'rgba(24,0,4,.4)';q.beginPath();q.ellipse(x+(r()-.5)*20,y+(r()-.5)*20,3.4,2.6,0,0,7);q.fill()}}}))}});
 V5.add(les);les.set(-1,{reveal:0}).to(tp-.55,{reveal:.50},.85,'io').to(up-.05,{reveal:1},Math.max(.7,sd-up+.35),'io');
 // the root itself
 V5.add(S.paper([RT],{color:'#cfa05e',to:'#a9743a',z:20,lift:30,thick:9,plies:0,res:1.2,paint:c=>{M.plies(c,[RT],{n:6,step:21,color:'#d6ab68',to:'#fdf0cb',lift:7,sh:.42});M.lines(c,[3,7,11,15,19].map(d=>grow(RT,-d)),{color:'#7d4a1c',w:1.3,a:.34,emboss:.4});
   const r=rng(6),A=[];for(let y=440;y<1120;y+=8.4)for(const d of[-1,1]){const w=curve(y,[[420,196],[760,178],[900,148],[1004,112],[1090,66],[1150,20]]),x0=482+22*clamp((y-600)/500),p=[];for(let k=0;k<=9;k++){const u=k/9;p.push([x0+d*lerp(18,w*.96,u),y+16*u+Math.sin(u*6.28)*(5+r()*2)-20*u*u*(y>1010?-1.6:.4)])}A.push(p)}M.lines(c,A,{color:'#8a5a26',w:1.4,a:.24});M.lines(c,A.map(p=>p.map(([x,y])=>[x,y+2])),{color:'#fff',w:1.2,a:.36});
   M.hole(c,[CN],{color:'#4a1f12',depth:12,rough:.6,lip:'rgba(255,255,255,.7)'});M.cut(c,[grow(CN,-4)],{color:'#ffb469',to:'#dd6f24',lift:6,rough:.8,paint:q=>{for(const[dx,a,w,v]of[[-20,.6,8,'#fff0d2'],[-6,.34,3,'#8d3d0c'],[10,.36,3,'#8d3d0c'],[24,.42,6,'#7c3208']])M.lines(q,[push(sm([[474,420],[480,620],[486,800],[492,960],[500,1096]]),u=>dx*lerp(1,.2,u))],{color:v,w,a,taper:.7})}});
   c.fillStyle=lin(c,270,640,690,780,[[0,'rgba(255,255,255,.28)'],[.34,'rgba(255,255,255,0)'],[.62,'rgba(60,20,0,0)'],[1,'rgba(60,20,0,.42)']]);c.fillRect(200,400,560,800)}}));
 // the gold J
 const JS=G.strip(JP,u=>curve(u,[[0,5],[.06,10],[1,10]])),J=S.paper(JS,{color:'#ffe08a',to:'#cf8a18',z:44,lift:11,thick:3,plies:0,rough:.3,res:1.2,along:JP,alongW:40,paint:c=>{const q=G.bbox(JS);M.foil(c,q.x,q.y,q.w,q.h,{angle:-40,a:.55});M.lines(c,[push(JP,2)],{color:'#fff8dc',w:1.6,a:.8})}});
 V5.add(J);J.set(-1,{reveal:0}).to(j-.2,{reveal:1},.6,'io');J.to(sd+.02,{m:0},.01);
 V5.add(light(640,1130,330,'#ffb84a',0,46).to(j,{a:.24},.4).to(up,{a:.12},.6).to(sd,{a:.26},.4));
 // how often the J was seen: a navy plate at the upper left, bars of 65 steps on one scale
 {const x=-30,w=284,y=636,h=372,g=S.group({z:50});g.add(free([x-8,y-8,x+w+8,y+h+12],c=>{card(c,x,y,w,h,{lift:9});for(const yy of[796,972]){M.hole(c,G.rrect(x+22,yy,240,24,4),{color:'#0a1430',to:'#040817',depth:5,rough:.2})}},{lift:22,res:1.3}));
  const row=(n,wd,yy,A,Z,t)=>{const k=free([x+10,yy-104,x+w-6,yy+92],c=>{word(c,''+n,x+20,yy,104,'#ffe08a',{align:'left',w:800});word(c,'of 65',x+34+measure(''+n,104,800,0),yy,38,'#fff3d6',{align:'left',w:700});word(c,wd,x+22,yy+44,36,A===Z?'#fff3d6':'#ffd98c',{align:'left',w:800});
    M.cut(c,G.rrect(x+22,yy+57,240*n/65,22,3),{color:A,to:Z==A?'#4e86cf':Z,lift:2,rough:.2})},{shadow:0,res:1.3});g.add(k);k.from(t,{a:0,y:'+=14'},.4,'soft')};
  row(34,'fractured',740,'#ffe08a','#cf8a18',j+.75);row(12,'not fractured',916,'#b9d6fb','#b9d6fb',j+1.1);V5.add(g);g.from(j+.5,{a:0,x:'-=60'},.4,'soft')}
 W5.add(vign(520,960,640,620,.66,'26,6,4'));
 shot(V5,-1,{fx:520,fy:1080,s:1.42,sx:540,sy:960});shot(V5,b.t0+.1,{fx:510,fy:1060,s:1.3,sx:540,sy:960},.01);shot(V5,b.t0+.2,{fx:512,fy:935,s:1.0,sx:540,sy:940},j-b.t0+.35,'io');
 S.sfx(j-.15,'slide',.6).sfx(tp-.4,'tear',.7).sfx(up,'tear',.6).sfx(j+.8,'tap',.5).sfx(j+1.15,'tap',.5);
 // the wall of beat 4 parts like stage doors
 const f=frozen([W4],b.t0-CUT-.01),ED=jagged([[540,440],[552,700],[534,900],[548,1100],[538,1440]],{seed:8,step:26,amp:9});W4.t1=b.t0-CUT;
 S.dyn((c,t)=>{const u=clamp((t-(b.t0-CUT))/.68);if(u>=1)return;const e=E.io(u),v=f(t),d=e*640;c.setTransform(1,0,0,1,0,0);for(const s of[-1,1]){c.save();c.setTransform(1,0,0,1,s*d,0);const P=[...ED,[540+s*700,1440],[540+s*700,440]];c.shadowColor='rgba(2,4,16,.85)';c.shadowBlur=40;c.shadowOffsetX=0;fillS(c,[P],'#0a1430');c.shadowColor='rgba(0,0,0,0)';clipS(c,[P],q=>q.drawImage(v,0,0));c.strokeStyle='rgba(255,240,205,.8)';c.lineWidth=5;c.beginPath();ED.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();c.restore()}},{order:9}).show(b.t0-CUT).hide(b.t0+.36);
 S.sfx(b.t0-CUT,'tear',.8);
}

// ================= beat 6 : the probe under an unbroken gum margin =================
const W6=S.group({order:10,px:540,py:960}),V6=S.group({px:540,py:960});W6.add(V6);
const MM=36;   // one millimetre on this picture
{const b=B.b6,pr=at('b6','probe'),dp=at('b6','deep'),nw=at('b6','narrow'),mo=at('b6','more'),su=at('b6','suspicious'),wd=at('b6','wide');
 W6.show(b.t0-CUT).hide(B.b7.t0+.4);
 const XA=168,XB=488,TX=[-152,XA,XB,808],CEJ=900,near=x=>Math.min(...TX.map(q=>Math.abs(x-q)))/160,gm=x=>CEJ-8-128*Math.pow(clamp(near(x)),1.7)+2*Math.sin(x/21),cr=x=>CEJ+72-44*Math.pow(clamp(near(x)),1.5);
 V6.add(S.paper([rect(-300,520,1300,1540)],{color:'#16284f',to:'#060b1c',z:-170,shadow:0,rough:0,rim:0,rich:false,res:.5,paint:c=>{c.fillStyle=rad(c,360,760,620,[[0,'rgba(110,160,250,.4)'],[1,'rgba(0,0,0,0)']]);c.fillRect(-300,520,1600,1020)}}));
 // inflamed tissue in the depth of the defects
 V6.add(S.paper([rect(-300,920,1300,1540)],{color:'#8a2a28',to:'#2c080b',z:-160,shadow:0,rough:0,rim:0,rich:false,res:.6}));
 // two whole teeth (and their neighbours at the edges): enamel crown, cemento-enamel junction, smooth cream root
 V6.add(free([-400,600,1100,1480],c=>{for(const[i,x]of TX.entries()){rootP(c,x,CEJ,CEJ+14*MM,104,{dx:i%2?8:-8,lift:5});
    c.save();c.strokeStyle='rgba(150,104,48,.55)';c.lineWidth=2.4;c.beginPath();for(let k=0;k<=20;k++){const u=k/20*2-1,X=x+u*100,Y=CEJ+10-16*u*u;k?c.lineTo(X,Y):c.moveTo(X,Y)}c.stroke();c.restore();
    crownP(c,x,632,CEJ,152,{k:i===1?0:2,lift:9})}},{z:-90,lift:20,res:1.2}));
 // the bone under the gum: a slit barely wider than the probe on the left tooth, a broad shallow saucer on the right one
 const SLIT=sm([[XA-26,cr(XA-26)],[XA-17,1010],[XA-14,1120],[XA-12,1214],[XA,1244],[XA+12,1214],[XA+14,1120],[XA+17,1010],[XA+26,cr(XA+26)]]),SAU=sm([[XB-108,cr(XB-108)],[XB-96,1020],[XB-62,1066],[XB,1080],[XB+62,1066],[XB+96,1020],[XB+108,cr(XB+108)]]);
 const crest=(a,z)=>{const p=[];for(let x=a;x<=z;x+=9)p.push([x,cr(x)]);return p};
 V6.add(free([XA-60,900,XB+140,1270],c=>{c.fillStyle=lin(c,0,930,0,1250,[[0,'rgba(120,40,30,.30)'],[1,'rgba(70,14,12,.78)']]);fillS(c,[SLIT.map(([x,y])=>[x+(x<XA?-3:3),y+3])],c.fillStyle);c.fillStyle=lin(c,0,930,0,1085,[[0,'rgba(120,40,30,.05)'],[1,'rgba(90,24,18,.42)']]);fillS(c,[SAU.map(([x,y])=>[x+(x<XB?-3:3),y+3])],c.fillStyle)},{z:-80,shadow:0,res:1}));
 V6.add(S.paper([[...crest(-300,XA-29),...SLIT,...crest(XA+29,XB-111),...SAU,...crest(XB+111,1300),[1300,1540],[-300,1540]]],{color:'#fdf0cf',to:'#b78547',z:-60,lift:14,thick:9,plies:0,rich:false,grainy:false,rough:.8,res:1.15,paint:c=>{cortex(c,-300,900,1300,1540,{seed:7,juga:TX.map(x=>[x,1160,110,330])});
   for(const[d,a]of[[9,.5],[20,.3]])M.lines(c,[crest(-300,1300).map(([x,y])=>[x,y+d]),SLIT.map(([x,y])=>[x+(x<XA?-d:d),y+d*.5]),SAU.map(([x,y])=>[x+(x<XB?-d:d)*.7,y+d])],{color:'#7d4a1c',w:2,a,emboss:.8})}}));
 V6.add(light(XA,1120,100,'#ffae2e',0,-50,200).to(su-.1,{a:.8},.5).to(su+1.2,{a:.5},.8));
 // the probes: under the margin, seen again through the window
 const p1=probeU(MM,{res:1.6}),p2=probeU(MM,{res:1.6}),sh=x=>gm(x)+2.2*MM;V6.add(p1,p2);
 p1.set(-1,{x:XA-104,y:760,rot:0}).to(b.t0+.02,{y:sh(XA-104)},.3,'out').to(b.t0+.42,{y:sh(XA-104)-70},.18,'io').to(b.t0+.56,{x:XA-54},.22,'io').to(b.t0+.78,{y:sh(XA-54)},.22,'out');
 const up=dp-.46;p1.to(up,{y:sh(XA-54)-74},.18,'io').to(up+.14,{x:XA},.24,'io').to(dp-.04,{y:1242},.5,'in').to(dp+.46,{y:1234},.16,'out');
 p1.to(nw+.02,{rot:1.3},.14,'out').to(nw+.2,{rot:-1.3},.18,'io').to(nw+.42,{rot:.9},.16,'io').to(nw+.6,{rot:0},.24,'soft');
 p2.show(mo-.3);p2.set(-1,{x:XB-64,y:560,rot:0}).to(mo-.3,{y:1040},.55,'out').to(wd-.36,{x:XB+66,rot:6,y:1046},.5,'io').to(wd+.18,{x:XB-64,rot:-6,y:1048},.55,'io').to(wd+.76,{x:XB,rot:0,y:1072},.45,'soft');
 // the gum: one sheet, margin unbroken and scalloped, a window cut below it over each root
 const q0=(c,x)=>{c.save();c.translate(x,1130);c.scale(1,2.6);for(const[dx,v,a]of[[-34,'255,244,236',.30],[70,'90,14,30',.20]]){const g=c.createRadialGradient(dx,0,0,dx,0,95);g.addColorStop(0,`rgba(${v},${a})`);g.addColorStop(1,`rgba(${v},0)`);c.fillStyle=g;c.fillRect(-190,-130,380,260)}c.restore()};
 const top=[];for(let x=-300;x<=1300;x+=8)top.push([x,gm(x)]);const WIN=x=>G.rrect(x-124,984,248,278,40)[0],mj=x=>1274+8*Math.sin(x/64)+5*Math.sin(x/27),MJ=[];for(let x=-300;x<=1300;x+=9)MJ.push([x,mj(x)]);
 V6.add(S.paper([[...top.map(([x,y])=>[x,y+9]),[1300,1540],[-300,1540]],G.rrect(XA-130,978,260,290,44)[0],G.rrect(XB-130,978,260,290,44)[0]],{color:'#a3303c',to:'#5e1420',z:-12,lift:10,thick:4,plies:0,rich:false,grainy:false}));
 V6.add(S.paper([[...top,[1300,1540],[-300,1540]],WIN(XA),WIN(XB)],{color:'#f3abb0',to:'#b8525f',z:0,lift:20,thick:10,plies:0,rich:false,grainy:false,rough:.8,res:1.15,paint:c=>{c.fillStyle=rad(c,420,860,700,[[0,'rgba(255,236,226,.38)'],[.55,'rgba(255,236,226,0)'],[1,'rgba(80,10,24,.3)']]);c.fillRect(-300,700,1600,840);
   for(const[d,a]of[[9,.5],[22,.32],[38,.2]])M.lines(c,[top.map(([x,y])=>[x,y+d])],{color:'#8f2f3e',w:2.2,a,emboss:.9});
   for(const x of TX){q0(c,x)}
   stipple(c,-300,760,1300,1290,3000,12,(x,y)=>y>gm(x)+30&&y<mj(x));
   for(const x of[XA,XB])M.lines(c,[G.rrect(x-133,975,266,296,48)[0]],{color:'#8f2f3e',w:2,a:.4,emboss:.9});
   M.cut(c,[[...MJ,[1300,1550],[-300,1550]]],{color:'#c4505f',to:'#7a1f30',lift:3,rough:.8,paint:q=>{for(let i=0;i<5;i++)M.lines(q,[MJ.map(([x,y])=>[x,y+18+i*22+6*Math.sin(x/90+i)])],{color:'#7a1f30',w:2,a:.2,emboss:.6})}})}}));
 // name each pocket under its own tooth
 [['Narrow pocket',XA+6,nw-.05,'#ffe9a8'],['Wide pocket',XB,wd-.2,'#dce9ff']].forEach(([w,x,t,ink])=>{const k=plate(w,36,{navy:1,ink,z:6});V6.add(k);k.set(-1,{x,y:1297});k.from(t,{a:0,y:1317},.4,'back')});
 // how often such a pocket had a fracture: two blocks on one baseline, 100 percent = 400 px
 {const CX=664,CW=384,BY=1206,g=S.group({z:8});
  g.add(free([CX-8,632,CX+CW+10,1264],c=>{card(c,CX,640,CW,612,{lift:9});word(c,'Fractured',CX+CW/2,706,42,'#fff3d6',{w:800});
    c.fillStyle='rgba(255,214,120,.5)';c.fillRect(CX+20,BY,CW-40,3);for(let i=1;i<=10;i++){c.fillStyle='rgba(170,195,245,.26)';c.fillRect(CX+20,BY-i*40,i%5?12:22,2)}},{lift:22,res:1.3}));
  const bar=(x,h,A,Z,t,d)=>{const n=S.paper(G.rect(x,BY-h,100,h),{color:A,to:Z,lift:5,thick:3,plies:0,rough:.2,res:1.3,dir:'up',paint:c=>{M.foil(c,x,BY-h,100,h,{angle:-30,a:.4});for(let k=1;k<h/40;k++)M.lines(c,[[[x,BY-k*40],[x+100,BY-k*40]]],{color:'#0a1430',w:1.6,a:.3,emboss:.8})}});g.add(n);n.set(-1,{wipe:0}).to(t,{wipe:1},d,'out');n.show(t);return n};
  bar(CX+36,308,'#ffe08a','#cf8a18',su-.1,.7);bar(CX+176,38,'#b9d6fb','#4e86cf',wd-.05,.35);
  const n1=free([CX+24,800,CX+260,900],c=>word(c,'77%',CX+32,884,94,'#ffe08a',{align:'left',w:800}),{shadow:0,res:1.4}),n2=free([CX+160,1020,CX+CW,1166],c=>{word(c,'about',CX+178,1068,36,'#fff3d6',{align:'left',w:700});word(c,'10%',CX+172,1154,94,'#ffe08a',{align:'left',w:800})},{shadow:0,res:1.4});
  g.add(n1,n2);n1.from(su+.3,{a:0,y:'+=16'},.35,'back');n2.from(wd+.1,{a:0,y:'+=16'},.35,'back');
  V6.add(g);g.from(mo-.2,{x:'+=400'},.5,'soft');S.sfx(mo-.2,'slide',.6)}
 V6.add(light(360,800,330,'#fff0dc',.16,5));
 for(const[x,f]of[[-60,1],[1140,-1]])W6.add(free([x-170,560,x+170,2440],c=>fillS(c,[sm([[x-160*f,560],[x+34*f,600],[x+56*f,800],[x+30*f,1010],[x+66*f,1230],[x+90*f,1500],[x+90*f,2440],[x-160*f,2440]],true)],'#040816'),{z:95,blur:18,shadow:0,res:.5}));
 W6.add(vign(480,980,720,580,.5));
 shot(V6,-1,{fx:540,fy:965,s:.985,sx:540,sy:965});shot(V6,dp-.3,{fx:530,fy:965,s:1.0,sx:540,sy:965},Math.max(.6,mo-dp),'sine');   // both crowns stay in view for the whole beat
 S.sfx(b.t0+.15,'tick',.5).sfx(b.t0+.85,'tick',.5).sfx(dp+.42,'thud',.6).sfx(nw+.05,'tick',.5).sfx(su+.4,'pop',.5).sfx(wd+.1,'tap',.6);
 // the gum comes down over the bone like a curtain
 W6.set(-1,{y:-900}).to(b.t0-CUT,{y:0},.64,'io');S.sfx(b.t0-CUT,'slide',.8);
}

// ================= beat 7 : the mirror of the opening. No line on the scan, and a fracture under it =================
const W7=S.group({order:12,px:540,py:960}),R7=S.group({order:12.1,px:540,py:960});let PAGE7;
{const b=B.b7,ms=at('b7','missing'),dn=at('b7',"doesn't"),cl=at('b7','clear'),end=B.b8.t0;
 const FF=668,T0=dn-.12,TD=.95;                                       // the page stops with its fold at x 668
 W7.hide(T0);R7.show(T0-.02).hide(end-.29);
 // the scan slides in from the right, exactly where it was at the start
 S.sfx(b.t0-CUT,'slide',.8);
 jaw(W7,SCAN);W7.add(light(HX-60,860,430,'#9fd0ff',.24,12));W7.add(ruler('#a9cbf2'));W7.add(vign(HX+60,950,590,560,.74));
 S.cam.to(b.t0-CUT,{s:1.10,x:0,y:6},.6,'io');
 enter(W7,b.t0-CUT,.62,'right',12);
 // a gold ring goes down the place where the line would be, and finds nothing
 const ring=free([-128,-128,128,128],c=>{const o=G.ellipse(0,0,122)[0],i=G.ellipse(0,0,98)[0];M.cut(c,[o,i],{color:'#ffe08a',to:'#b9761a',lift:8,rough:.2,paint:q=>{M.foil(q,-128,-128,256,256,{angle:-32,a:.6});q.lineWidth=2;q.strokeStyle='rgba(90,50,6,.6)';for(const r of[103,117]){q.beginPath();q.arc(0,0,r,0,7);q.stroke()}for(let k=0;k<72;k++){const a=k/72*TAU;q.beginPath();q.moveTo(Math.cos(a)*106,Math.sin(a)*106);q.lineTo(Math.cos(a)*114,Math.sin(a)*114);q.stroke()}}});
  c.fillStyle=lin(c,-90,-90,70,90,[[0,'rgba(255,255,255,.34)'],[.32,'rgba(255,255,255,.05)'],[.7,'rgba(255,255,255,0)'],[1,'rgba(200,226,255,.22)']]);c.beginPath();c.arc(0,0,98,0,7);c.fill()},{lift:34,res:1.3,px:0,py:0,z:40});
 W7.add(ring);ring.set(-1,{x:1240,y:760}).to(b.t0+.12,{x:HX+92,y:752},.4,'out').to(ms+.02,{x:HX+66,y:1000},.5,'io').to(ms+.5,{x:HX+92,y:1110},Math.max(.2,T0-ms-.62),'io');
 // underneath: the real root, and the fracture cut through it
 const J=jaw(R7,REAL,{hero:'section'});R7.add(S.dyn((c,t)=>CRACK.draw(c,t,{r:E.io(clamp((t-(cl-.34))/.62)),o:.6+.55*E.soft(clamp((t-cl-.1)/.5)),g:.52}),{z:8}));
 R7.add(light(HX+80,930,330,'#ffb52e',0,9,430).to(cl-.2,{a:.34},.5).to(cl+.5,{a:.10},.7));R7.add(vign(HX+40,960,520,560,.7,'24,8,3'));
 // the back of the page: 112 small roots pressed into the paper, 70 of them slit
 const X0=FF+42,back=free([FF,560,1420,1470],c=>{c.fillStyle=lin(c,FF,560,1300,1470,[[0,'#eef5ff'],[.5,'#cfe0f6'],[1,'#8fb0da']]);c.fillRect(FF,560,760,910);
   c.save();c.globalAlpha=.10;c.translate(2*FF+20,0);c.scale(-1,1);for(const s of[NR])fillS(c,[s],'#2f61a6');c.restore();
   engrave(c,'70',X0,790,150,{align:'left',color:'#14285a',to:'#2a57a6',depth:6,lip:'rgba(255,255,255,.95)'});engrave(c,'of 112',X0+measure('70',150,800,-3)+10,790,46,{align:'left',color:'#14285a',depth:2.4,lip:'rgba(255,255,255,.95)'});
   print(c,'deep pocket,',X0+2,838,37,'#14285a',{align:'left',w:700});print(c,'no line on CBCT',X0+2,880,37,'#14285a',{align:'left',w:700});
   {const w=measure('fractured',40,800,0)+40;card(c,X0,900,w,56,{r:16,lift:4});print(c,'fractured',X0+w/2,942,40,'#ffe08a',{w:800})}
   // 112 small roots, 14 by 8; the 70 fractured ones are cream with a gold slit through them
   const cw=24.2,ch=40.5,y0=968;for(let i=0;i<112;i++){const x=X0+12+(i%14)*cw,y=y0+19+Math.floor(i/14)*ch,s=[sm([[x-9.4,y-17],[x+9.4,y-17],[x+8.8,y],[x+5,y+13],[x,y+18],[x-5,y+13],[x-8.8,y]],true)];M.cut(c,s,{color:i<70?'#fff0cc':'#c9dcf4',to:i<70?'#e2b266':'#8fb0dc',lift:2.4,rough:.2});if(i<70){const p=[[x+1,y-14],[x-2,y-6],[x+1.8,y+1],[x-1,y+8],[x+.8,y+15]],w=[1.6,4,4.2,3.4,1];fillS(c,band(edges(p,w,1.8)),'#6a2a06');fillS(c,band(edges(p,w)),'#ffab12');fillS(c,band(edges(p,w.map(v=>v*.4))),'#fff3c0')}}
   grain(c,FF,560,1420,1470,.4)},{shadow:0,res:1.05});off(back);
 // the turn itself: fold line at f, everything left of it has come over to the right
 const f=frozen([W7],T0-.01);PAGE7=S.dyn((c,t)=>{const u=clamp((t-T0)/TD),fx=lerp(-70,FF,u<1?E.io(u):1)+(u>=1?3*Math.exp(-3*(t-T0-TD))*Math.sin((t-T0-TD)*9):0),v=f(t),far=2*fx+70,m=back.bake();c.setTransform(1,0,0,1,0,0);
   // shadow on the root under the lifting page
   c.fillStyle=lin(c,fx,0,fx-150,0,[[0,'rgba(20,6,2,.72)'],[.35,'rgba(20,6,2,.30)'],[1,'rgba(20,6,2,0)']]);c.fillRect(fx-150,480,150,960);
   c.save();c.beginPath();c.rect(fx,470,1200,960);c.clip();c.drawImage(v,0,0);
   if(far<1100){c.fillStyle=lin(c,far,0,far+110,0,[[0,'rgba(2,5,22,.62)'],[1,'rgba(2,5,22,0)']]);c.fillRect(far,470,110,960)}
   c.beginPath();c.rect(fx,470,Math.max(0,far-fx),960);c.clip();c.drawImage(m.face,m.x+2*(fx-FF),m.y,m.w,m.h);
   const w=Math.min(150,(far-fx)*.6);c.fillStyle=lin(c,fx,0,fx+w,0,[[0,'rgba(18,34,78,.75)'],[.10,'rgba(18,34,78,.34)'],[.22,'rgba(255,255,255,.42)'],[.5,'rgba(255,255,255,.06)'],[1,'rgba(255,255,255,0)']]);c.fillRect(fx,470,w,960);
   if(far<1100){c.fillStyle='rgba(255,255,255,.95)';c.fillRect(far-4,470,4,960)}
   c.fillStyle=lin(c,0,1180,0,1430,[[0,'rgba(8,14,40,0)'],[1,'rgba(8,14,40,.6)']]);c.fillRect(fx,1180,800,250);c.fillStyle=lin(c,0,600,0,700,[[0,'rgba(8,14,40,.42)'],[1,'rgba(8,14,40,0)']]);c.fillRect(fx,600,800,100);c.restore()},{order:12.2}).show(T0).hide(end-.29);
 S.sfx(T0,'flip',1).sfx(cl-.1,'tear',.8);
}

// ================= beat 8 : the teeth the studies looked at, and everybody else's =================
const W8=S.group({order:14,px:540,py:960}),V8=S.group({px:540,py:960});W8.add(V8);
{const b=B.b8,st=at('b8','studies'),su=at('b8','suspicious'),ev=at('b8','everyday'),T0=b.t0-.29;
 W8.show(T0).hide(B.b9.t0+.35);
 const CW=250,CH=206,X0=40,Y0=706,IW=236,IH=192,cells=[];for(let r=-1;r<=3;r++)for(let q=-1;q<=4;q++)cells.push({q,r,x:X0+CW*(q+.5),y:Y0+CH*(r+.5),i:cells.length});
 const HOME=cells.find(c=>c.q===1&&c.r===1),TAG=[[1,1],[3,0],[0,2]].map(([q,r])=>cells.find(c=>c.q===q&&c.r===r)),isTag=c=>TAG.includes(c),SHUT=T0+1.0;
 // the wall of niches: navy, a thin gold line round each
 V8.add(S.paper([rect(-420,460,1500,1560)],{color:'#1b3168',to:'#0a1433',z:0,shadow:0,rough:0,rim:0,rich:false,res:1.2,paint:c=>{c.fillStyle=rad(c,540,960,900,[[0,'rgba(120,165,250,.2)'],[1,'rgba(0,0,0,0)']]);c.fillRect(-420,460,1920,1100);
   for(const k of cells){const x=k.x-IW/2,y=k.y-IH/2;c.strokeStyle='rgba(255,214,120,.55)';c.lineWidth=2;trace(c,G.rrect(x-4,y-4,IW+8,IH+8,9));c.stroke();M.hole(c,G.rrect(x,y,IW,IH,6),{color:'#22407e',to:'#0a1530',depth:10,rough:0,paint:q=>{q.fillStyle=rad(q,x+IW*.4,y+IH*.3,150,[[0,'rgba(150,185,250,.28)'],[1,'rgba(0,0,0,0)']]);q.fillRect(x,y,IW,IH)}})}}}));
 // one small tooth standing in its block of bone with gum; bad = a dark J-shaped defect in that bone
 const cellTooth=(k,bad)=>off(free([-118,-96,118,96],c=>{const hw=20,y0=-20,yt=80,R=rootS(0,y0,yt,hw,k?5:-4)[0],dR=push(R,-4),cr=x=>-6-9*Math.pow(clamp(Math.abs(x)/104),1.4),top=[];for(let x=-104;x<=104;x+=8)top.push([x,cr(x)]);
   M.cut(c,[[...top,[104,96],[-104,96]]],{color:'#fbeccb',to:'#c79a58',lift:4,rough:.5,paint:q=>{const H=foam({x0:-104,y0:10,x1:104,y1:96,seed:5+k,tries:900,strut:5,size:(x,y)=>Math.abs(x)<46||y<cr(x)+16?0:12.5});M.hole(q,H.map(o=>o.g),{color:'#b98548',to:'#7a4a22',depth:3,rough:.2});M.lines(q,[top.map(([x,y])=>[x,y+7])],{color:'#94622a',w:1.4,a:.4,emboss:.5});
     if(bad){const J=[...R.slice(2,Math.floor(R.length*.74)).map(([x,y],i,A)=>[x+lerp(20,13,i/A.length),y+6*smo(y,40,80)]),...R.slice(2,Math.floor(R.length*.74)).reverse().map(([x,y])=>[x,y])];M.hole(q,[J],{color:'#7d2620',to:'#1e0405',depth:5,rough:.8,lip:'rgba(255,220,180,.5)'})}
     M.hole(q,[dR],{color:'#6a2420',depth:3,rough:.2})}});
   M.cut(c,[R],{color:'#f6e4bb',to:'#c79c5c',lift:2.5,rough:.3,paint:q=>{q.fillStyle=lin(q,-hw,0,hw,0,[[0,'rgba(255,255,255,.3)'],[.4,'rgba(255,255,255,0)'],[1,'rgba(60,24,6,.35)']]);q.fillRect(-40,y0,80,110);M.lines(q,[[[0,y0],[k?1.6:-1.3,30],[k?4:-3.2,70]]],{color:'#e67a2e',w:5,a:1,taper:.8});M.lines(q,[[[-1,y0],[k?.6:-2.3,30],[k?3:-4,66]]],{color:'#ffd9a8',w:1.4,a:.8})}});
   // gum collar and crown
   const g=[];for(let x=-104;x<=104;x+=8)g.push([x,-13-12*Math.pow(clamp(Math.abs(x)/52),1.6)*(Math.abs(x)<52?1:1)+(Math.abs(x)>52?9*smo(Math.abs(x),52,104):0)]);
   M.cut(c,[[...g,...top.map(([x,y])=>[x,y+10]).reverse()]],{color:'#f3abb0',to:'#b8525f',lift:3,rough:.5});
   crownP(c,0,-88,-17,35,{k:k?2:0,lift:4})},{shadow:0,res:1.7}));
 const TT=[0,1].map(k=>[0,1].map(bad=>cellTooth(k,bad)));
 const QM=off(free([-40,-40,40,44],c=>{c.save();c.rotate(.16);M.cut(c,G.svg('M-21 -13 L-10 -25 L10 -25 L21 -13 L21 28 L-21 28Z'),{color:'#f0555a',to:'#a81f2c',lift:4,rough:.3,paint:q=>{q.fillStyle='#5e0d16';q.beginPath();q.arc(0,-15,3.6,0,7);q.fill();q.fillStyle='rgba(255,255,255,.95)';q.font=font(38,800);q.textAlign='center';q.fillText('?',0,22)}});c.restore()},{shadow:0,res:1.8}));
 // lighting order: tagged ones on "suspicious", then the plain ones in a ripple from the middle
 const when=k=>{if(isTag(k))return su-.16+TAG.indexOf(k)*.07;const d=Math.hypot(k.x-540,k.y-1000);return ev+.02+d/560*.5};
 const frozen7=frozen([R7,PAGE7],T0-.02);let p7;const P7=t=>{if(!p7){const v=frozen7(t);p7=createCanvas(1080,879);p7.getContext('2d').drawImage(v,0,-560)}return p7};
 V8.add(S.dyn((c,t)=>{const pick=E.io(clamp((t-su+.25)/.4)),sh=E.io(clamp((t-SHUT)/.34));
  for(const k of cells){const x=k.x,y=k.y,bad=isTag(k),u=clamp((t-when(k))/.42),home=k===HOME&&sh<1;c.save();
   // what the camera pulls away from: picture 7, now one niche of the wall
   if(home){c.save();c.globalAlpha*=1-sh;c.beginPath();c.rect(x-IW/2,y-IH/2,IW,IH);c.clip();c.drawImage(P7(t),0,0,1080,879,x-IW/2,y-IH/2,IW,IH);c.restore();if(sh<=0){c.restore();continue}c.globalAlpha*=sh}
   const m=TT[(k.q+k.r*3+8)%2][bad?1:0].bake(),fl=(k.q+k.r)%2?-1:1,s0=bad?1+.06*Math.sin(u*Math.PI):1;c.save();c.translate(x,y);c.scale(fl*s0,s0);c.drawImage(m.face,m.x,m.y,m.w,m.h);c.restore();
   if(bad&&u>0){c.save();c.globalCompositeOperation='screen';c.globalAlpha*=.3*clamp(u*2);c.fillStyle=rad(c,x,y,130,[[0,'rgba(255,190,90,.9)'],[1,'rgba(255,150,60,0)']]);c.fillRect(x-IW/2,y-IH/2,IW,IH);c.restore();const q=QM.bake(),e=Math.max(.01,E.back(u));c.save();c.translate(x+82,y-54);c.scale(e,e);c.drawImage(q.face,q.x,q.y,q.w,q.h);c.restore()}
   // the rest are dimmed, not blacked out, while the studies pick; they come back on "everyday"
   const d=bad?.15*(1-u):lerp(.15,.55,pick)*(1-E.soft(u));if(d>.004){c.fillStyle=`rgba(4,8,26,${d})`;c.fillRect(x-IW/2,y-IH/2,IW,IH)}c.restore()}},{z:0}));
 // one navy sign with gold lettering that turns over
 const sign=w=>{const g=free([-210,-52,210,56],c=>{card(c,-200,-44,400,88,{r:16,lift:8});print(c,w,0,21,58,'#ffe08a',{w:800})},{x:0,y:0,z:8,lift:16,res:1.4,px:0,py:0});g.set(-1,{x:540,y:657});V8.add(g);return g};
 const A=sign('Studies'),Z=sign('Everyday');A.from(st-.1,{a:0,y:620},.35,'back');A.to(ev-.12,{fold:90},.17,'in').hide(ev+.05);Z.set(-1,{fold:-90}).show(ev+.05);Z.to(ev+.05,{fold:0},.42,'back');
 // the camera pulls straight back out of the niche
 const K0=1080/IW,SC=t=>{const u=clamp((t-T0)/1.02);return Math.exp(lerp(Math.log(K0),0,E.io(u)))*(1+.018*clamp((t-T0-1.02)/4))};
 drive(V8,{s:SC,x:t=>lerp(540,HOME.x,E.io(clamp((t-T0)/1.02)))-540-SC(t)*(HOME.x-540),y:t=>{const u=E.io(clamp((t-T0)/1.02));return lerp(1000,HOME.y,u)-960-SC(t)*(HOME.y-960)}});
 S.cam.to(T0,{s:1,x:0,y:0},.9,'io');
 W8.add(light(540,1010,560,'#ffd9a0',0,2).to(ev,{a:.22},.7));W8.add(vign(540,1000,760,560,.5));
 const fg=free([-140,560,130,1500],c=>fillS(c,G.svg('M-140 560 L-6 560 C10 760 -26 900 0 1100 C22 1260 10 1400 30 1500 L-140 1500Z'),'#040816'),{z:90,blur:20,shadow:0,res:.5});W8.add(fg);fg.from(T0+.5,{x:-160},.6,'out');
 S.sfx(T0,'whoosh',.8).sfx(su-.1,'tick',.5).sfx(su+.15,'tick',.5).sfx(ev,'slide',.6).sfx(ev+.3,'whoosh',.4);
}

// ================= beat 9 : three ways to see it, one window each =================
const W9=S.group({order:16,px:540,py:960}),V9=S.group({px:540,py:960});W9.add(V9);
{const b=B.b9,ey=at('b9','eye'),ins=at('b9','inside'),un=at('b9','under'),fl=at('b9','flap'),af=at('b9','after'),ex=at('b9','extraction'),T0=b.t0-CUT,TD=.62;
 W9.hide(B.b10.t0+.42);
 const WX=[190,540,890],WW=312,Y1=602,Y2=1250,arch=(x,g=0)=>{const w=WW/2+g,p=[];for(let i=0;i<=26;i++){const a=Math.PI+i/26*Math.PI;p.push([x+Math.cos(a)*w,Y1+WW*.42+Math.sin(a)*(WW*.42+g)])}return[...p,[x+w,Y2+g],[x-w,Y2+g]]};
 const base=x=>S.paper([rect(x-175,540,x+175,1300)],{color:'#27468a',to:'#0a1430',z:-230,shadow:0,rough:0,rim:0,rich:false,res:.8,paint:c=>{felt(c,x-180,540,360,770,{seed:5+x,a:'#2c4a8a',b:'#0a1430'});c.fillStyle=rad(c,x-30,820,360,[[0,'rgba(170,205,255,.3)'],[1,'rgba(0,0,0,0)']]);c.fillRect(x-180,540,360,770)}});
 // ---- 1: down the access cavity under the microscope: the root filling drawn out, a crack on the canal wall ----
 const X=WX[0],CY=905;V9.add(base(X));
 const DAM=K.clampDam(S,{x:X,y:CY,s:.92,frame:false,orifices:1,z:-100});V9.add(DAM);
 const C1=mkCrack(jagged([[X+34,CY-70],[X+22,CY-52],[X+14,CY-36],[X-2,CY-26],[X-16,CY-18]],{seed:4,step:8,amp:1.8,jog:.13}),widths(30,7,3,{a:.02,b:.02}),{k:.3});
 V9.add(S.dyn((c,t)=>C1.draw(c,t,{r:E.io(clamp((t-ins-.5)/.5)),g:.9}),{z:-95}));
 // the microscope's ring of light
 const ring=free([X-150,CY-170,X+150,CY+170],c=>{c.lineWidth=7;c.strokeStyle=lin(c,X-110,CY-140,X+90,CY+130,[[0,'rgba(255,255,255,.9)'],[.45,'rgba(255,244,200,.25)'],[1,'rgba(255,244,200,.55)']]);c.beginPath();c.ellipse(X-4,CY-10,128,128,0,0,7);c.stroke()},{z:-90,shadow:0,blur:3,res:1});V9.add(ring);ring.from(ins-.14,{a:0,s:1.3},.4,'out');
 // the gutta-percha point slides up and out of the canal
 const GA=[[X-24,CY-17],[X+10,CY-190],[X+56,CY-460]],GP=S.paper(G.strip(sm(GA),u=>lerp(15,44,u)),{color:'#ffb469',to:'#dd6f24',z:-80,lift:16,thick:5,plies:0,rough:.5,res:1.1,paint:c=>{M.lines(c,[push(sm(GA),u=>-lerp(8,14,u))],{color:'#fff0d2',w:8,a:.6,taper:.7});M.lines(c,[push(sm(GA),u=>lerp(9,16,u))],{color:'#7c3208',w:6,a:.4,taper:.7});for(let i=1;i<9;i++){const q=sm(GA),k=Math.floor(q.length*i/9);M.lines(c,[[[q[k][0]-26,q[k][1]-4],[q[k][0]+26,q[k][1]+4]]],{color:'#8d3d0c',w:1.4,a:.3})}}});
 V9.add(GP);GP.to(ins+.14,{x:3,y:-14},.14,'out').to(ins+.3,{x:150,y:-800},.62,'in').hide(ins+.95);
 V9.add(light(X+4,CY,170,'#fff0c8',0,-79,240).to(ins-.1,{a:.3},.4));
 // ---- 2: a flap raised: sulcular incision, one releasing cut, a narrow dehiscence, the crack on the root ----
 const X2=WX[1],CE=806;V9.add(base(X2));
 V9.add(free([X2-175,560,X2+175,1300],c=>{rootP(c,X2,CE,1330,84,{dx:6,lift:4});crownP(c,X2,618,CE,124,{k:0,lift:8});for(const s of[-1,1]){rootP(c,X2+s*262,CE,1330,84,{lift:4});crownP(c,X2+s*262,628,CE,130,{k:2,lift:8})}},{z:-120,lift:14,res:1.2}));
 const C2=mkCrack(jagged([[X2+6,CE+70],[X2-6,CE+120],[X2+10,CE+176],[X2-3,CE+232],[X2+8,CE+282],[X2+1,CE+318]],{seed:12,step:13,amp:2.6,jog:.13}),widths(40,11,3,{a:.02,b:.02}),{k:.42});
 V9.add(S.dyn((c,t)=>C2.draw(c,t,{r:E.io(clamp((t-fl-.2)/.5)),g:.7}),{z:-119}));
 const cr2=x=>CE+64-34*Math.pow(clamp(Math.abs(x-X2)/131),1.5),DEH=sm([[X2-34,cr2(X2-34)],[X2-24,CE+150],[X2-18,CE+250],[X2-10,CE+318],[X2,CE+338],[X2+10,CE+318],[X2+18,CE+250],[X2+24,CE+150],[X2+34,cr2(X2+34)]]),cp=(a,z)=>{const p=[];for(let x=a;x<=z;x+=9)p.push([x,cr2(x)]);return p};
 V9.add(S.paper([[...cp(X2-180,X2-37),...DEH,...cp(X2+37,X2+180),[X2+180,1300],[X2-180,1300]]],{color:'#fdf0cf',to:'#b78547',z:-100,lift:12,thick:8,plies:0,rich:false,grainy:false,rough:.8,res:1.1,paint:c=>{cortex(c,X2-180,CE,X2+180,1300,{seed:14,n:150,juga:[[X2,1090,90,280]]});for(const d of[9,20])M.lines(c,[DEH.map(([x,y])=>[x+(x<X2?-d:d),y+d*.5])],{color:'#7d4a1c',w:2,a:.4,emboss:.8})}}));
 // the gum that stays: the papillae and margin of the neighbours beyond the releasing cut; then the flap itself
 const gm2=x=>{const u=Math.min(Math.abs(x-X2),Math.abs(x-X2-262),Math.abs(x-X2+262))/131;return CE-8-96*Math.pow(clamp(u),1.7)},CUT2=X2-128,FB=1130;
 {const p=[];for(let x=X2-180;x<=CUT2;x+=8)p.push([x,gm2(x)]);V9.add(S.paper([[...p,[CUT2+6,gm2(CUT2)+40],[CUT2+2,FB],[X2+180,FB+14],[X2+180,1300],[X2-180,1300]]],{color:'#f3abb0',to:'#b8525f',z:-60,lift:12,thick:7,plies:0,rich:false,grainy:false,rough:.8,res:1.05,paint:c=>{stipple(c,X2-180,700,X2+180,1300,700,5,(x,y)=>y>gm2(x)+20)}}))}
 const fp=[];for(let x=CUT2+4;x<=X2+180;x+=8)fp.push([x,gm2(x)+3]);
 const flap=S.paper([[...fp,[X2+180,FB+8],[CUT2+6,FB-4]]],{color:'#f3abb0',to:'#b8525f',z:-50,lift:5,thick:8,plies:0,px:X2,py:FB,rough:.8,res:1.05,paint:c=>{stipple(c,X2-180,700,X2+180,FB+10,800,9,(x,y)=>y>gm2(x)+22);for(const[d,a]of[[8,.5],[19,.3]])M.lines(c,[fp.map(([x,y])=>[x,y+d])],{color:'#8f2f3e',w:2,a,emboss:.9})}});
 V9.add(flap);flap.to(un-.1,{lift:14},.2,'out').to(fl-.34,{fold:14},.14,'out').to(fl-.2,{fold:158},.6,'io');
 // the retractor holds it down at the lower edge
 const RET=free([X2-120,FB-30,X2+260,1420],c=>{M.cut(c,G.svg(`M${X2-96} ${FB+2} C${X2-96} ${FB-18} ${X2+96} ${FB-18} ${X2+110} ${FB+4} L${X2+150} ${FB+150} L${X2+250} 1420 L${X2+60} 1420 L${X2-40} ${FB+140}Z`),{color:'#eef3f8',to:'#7f8fa8',lift:8,rough:.2,paint:q=>{q.fillStyle=lin(q,X2-100,FB,X2+160,FB+200,[[0,'rgba(255,255,255,.9)'],[.3,'rgba(255,255,255,0)'],[.6,'rgba(30,44,74,.2)'],[1,'rgba(30,44,74,.5)']]);q.fillRect(X2-130,FB-40,420,480);for(let i=0;i<6;i++)M.lines(q,[[[X2-80+i*30,FB+2],[X2-74+i*30,FB+26]]],{color:'#2b3955',w:3,a:.5,emboss:true})}})},{z:-40,lift:22,res:1.1});
 V9.add(RET);RET.from(fl+.18,{x:170,y:240},.45,'out');
 V9.add(light(X2,960,170,'#ffb23a',0,-39,280).to(fl+.2,{a:.16},.5));
 // ---- 3: the tooth out of its socket, in the beaks of the forceps ----
 const X3=WX[2],SY=1150;V9.add(base(X3));
 const lipY=(x,s)=>{const u=(x-X3)/66;return Math.abs(u)<1?SY+s*21*Math.sqrt(1-u*u):SY},edgeP=s=>{const p=[];for(let x=X3-180;x<=X3+180;x+=6)p.push([x,lipY(x,s)]);return p};
 V9.add(S.paper([[...edgeP(-1),[X3+180,1300],[X3-180,1300]]],{color:'#e08f97',to:'#8a3442',z:-130,lift:8,plies:0,rich:false,grainy:false,res:1.05,paint:c=>{M.hole(c,[G.ellipse(X3,SY+2,64,22)[0]],{color:'#7a1418',to:'#1e0306',depth:9,rough:.8,lip:'rgba(255,214,200,.6)',paint:q=>{q.fillStyle='rgba(255,170,150,.35)';q.beginPath();q.ellipse(X3-20,SY-4,18,5,-.2,0,7);q.fill()}})}}));
 const tooth=S.group({px:X3,py:900,z:-95});V9.add(tooth);
 tooth.add(free([X3-150,540,X3+150,1120],c=>{rootP(c,X3,806,1096,58,{dx:7,lift:7});c.strokeStyle='rgba(150,104,48,.55)';c.lineWidth=2.2;c.beginPath();for(let k=0;k<=20;k++){const u=k/20*2-1,x=X3+u*56,y=814-10*u*u;k?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();crownP(c,X3,626,806,88,{k:0,lift:9})},{lift:26,res:1.2}));
 const C3=mkCrack(jagged([[X3+8,850],[X3-7,890],[X3+11,940],[X3-1,986],[X3+10,1030],[X3+6,1064]],{seed:17,step:13,amp:2.6,jog:.13}),widths(40,11,5,{a:.02,b:.02}),{k:.36});
 tooth.add(S.dyn((c,t)=>C3.draw(c,t,{r:E.io(clamp((t-ex-.12)/.45)),g:.62}),{z:1}));
 // forceps beaks round the neck, handles off the top
 for(const s of[-1,1]){const P=sm([[X3+s*26,470],[X3+s*84,600],[X3+s*116,700],[X3+s*104,772],[X3+s*66,818]]);tooth.add(S.paper(G.strip(P,u=>lerp(40,15,u)),{color:'#eef3f8',to:'#7f8fa8',lift:16,thick:5,plies:0,rough:.2,res:1.1,paint:c=>{M.lines(c,[push(P,u=>s*lerp(11,3,u))],{color:'#ffffff',w:4,a:.85,taper:.6});M.lines(c,[push(P,u=>-s*lerp(12,4,u))],{color:'#1f2c48',w:4,a:.45,taper:.6})}}))}
 tooth.set(-1,{y:340}).to(ex-.34,{y:346},.12,'out').to(ex-.22,{y:-6,rot:-3},.62,'back').to(ex+.44,{y:4,rot:2},.9,'sine').to(ex+1.3,{rot:-1},1.1,'sine');
 // the front of the ridge: gum over a rim of bone
 V9.add(S.paper([[...edgeP(1),[X3+180,1300],[X3-180,1300]]],{color:'#f3abb0',to:'#b8525f',z:-60,lift:14,thick:8,plies:0,rich:false,grainy:false,rough:.6,res:1.1,paint:c=>{stipple(c,X3-180,SY,X3+180,1300,300,7);const e=edgeP(1).map(([x,y])=>[x,y+30]);M.cut(c,[[...e,[X3+180,1300],[X3-180,1300]]],{color:'#fbeccb',to:'#c79a58',lift:3,rough:.5,paint:q=>{M.lines(q,[e.map(([x,y])=>[x,y+9])],{color:'#94622a',w:1.6,a:.4,emboss:.5});const H=foam({x0:X3-180,y0:SY+50,x1:X3+180,y1:1300,seed:4,tries:1500,strut:7,size:(x,y)=>y<lipY(x,1)+52?0:22});M.hole(q,H.map(o=>o.g),{color:'#b98548',to:'#7a4a22',depth:4,rough:.3})}})}}));
 // ---- the panel in front of them ----
 V9.add(S.paper([rect(-60,470,1140,1480),...WX.map(x=>arch(x))],{color:'#2a54a0',to:'#111c3a',z:0,lift:34,thick:12,plies:0,rich:false,grainy:false,rough:.3,res:1.1,paint:c=>{for(let i=0;i<4;i++)wood(c,-60+i*300,470,300,1010,{seed:200+i,up:true,a:'#99633a',b:'#5f381d'});for(const x of[15,365,715,1065]){c.fillStyle='rgba(12,5,1,.6)';c.fillRect(x-1.5,470,3,1010)}
   for(const x of WX){M.cut(c,[arch(x,22),arch(x,4)],{color:'#f0cb74',to:'#9a6a1c',lift:7,rough:.2,paint:q=>{M.foil(q,x-190,540,380,740,{angle:-34,a:.5});for(const g of[8,17])M.lines(q,[[...arch(x,g),arch(x,g)[0]]],{color:'#5a3506',w:1.4,a:.6,emboss:.8})}})}
   c.fillStyle=lin(c,0,470,900,1480,[[0,'rgba(255,236,200,.16)'],[.4,'rgba(255,236,200,0)'],[1,'rgba(8,3,1,.45)']]);c.fillRect(-60,470,1200,1010)}}));
 // a soft light passes over all three on "by eye", then each one lights up on its word
 const lamp=light(150,900,230,'#fff0c4',0,5,330);V9.add(lamp);lamp.to(ey-.16,{a:.5},.12,'out').to(ey-.1,{x:930},.5,'io').to(ins-.12,{a:0},.16);
 WX.forEach((x,k)=>{const t0=[ins-.14,un-.06,af-.04][k],veil=S.paper([arch(x,-1)],{color:'#040817',z:4,shadow:0,lift:0,thick:0,plies:0,rim:0,rough:0,rich:false,res:.5,a:.45});V9.add(veil);veil.to(t0,{a:0},.34,'out');
  const pt=plate(['Inside','Under a flap','Extracted'][k],36,{navy:1,z:6});V9.add(pt);pt.set(-1,{x,y:1292});pt.from(t0+.12,{a:0,y:1314},.4,'back')});
 W9.add(vign(540,930,780,640,.45));
 shot(V9,T0,{fx:540,fy:935,s:1.0,sy:935});shot(V9,b.t0+.3,{fx:540,fy:940,s:1.02,sy:940},B.b10.t0-b.t0-.4,'sine');
 S.sfx(ey,'tick',.4).sfx(ins-.1,'tick',.6).sfx(un,'tick',.6).sfx(fl-.1,'slide',.6).sfx(af,'tick',.6).sfx(ex-.1,'pop',.6);
 // the panel comes up over the collection
 const f=frozen([W9],T0+TD+.01);W9.show(T0+TD);S.dyn((c,t)=>{const e=E.out(clamp((t-T0)/TD)),v=f(t);c.save();c.setTransform(1,0,0,1,0,(1-e)*1010);c.shadowColor='rgba(2,4,16,.8)';c.shadowBlur=44;c.fillStyle='#0a1430';c.fillRect(-100,470,1280,1010);c.shadowColor='rgba(0,0,0,0)';c.beginPath();c.rect(-100,470,1280,1010);c.clip();c.drawImage(v,0,0);c.restore()},{order:16}).show(T0).hide(T0+TD);S.sfx(T0+.5,'thud',.7);W8.t1=T0+TD;
}

// ================= beat 10 : two clues to suspect, one look to call it =================
const W10=S.group({order:18,px:540,py:960}),V10=S.group({px:540,py:960});W10.add(V10);
{const b=B.b10,bo=at('b10','bone'),po=at('b10','pocket'),ca=at('b10','Call'),fr=at('b10','fracture'),on=at('b10','once'),se=at('b10','seen'),T0=b.t0-CUT,TD=.74,X=352,BE=684;
 W10.show(T0-.02);
 const mir=(R,L)=>even(sm([...L.map(([a,y])=>[X+a,y]),...R.reverse().map(([a,y])=>[X+a,y])]),6);
 const TOOTH=mir([[40,540],[96,556],[146,598],[172,650],[172,704],[156,758],[140,806],[134,850],[131,900],[125,960],[114,1026],[98,1092],[76,1154],[52,1206],[30,1236]],[[-40,540],[-100,556],[-150,598],[-178,650],[-177,704],[-160,758],[-143,806],[-137,850],[-133,900],[-126,960],[-114,1026],[-96,1092],[-72,1154],[-44,1206],[-14,1238],[8,1246]]);
 const ROOT=TOOTH.filter(p=>p[1]>800),dR=distTo(ROOT);
 const OUT=even(sm([[-112,1000],[-134,1056],[-150,1116],[-144,1184],[-100,1254],[-26,1300],[58,1306],[130,1270],[182,1200],[212,1110],[222,1010],[214,920],[222,820],[216,740]].map(([a,y])=>[X+a,y])),7),OT=OUT.filter((p,i)=>i<20||p[1]>896),PIT=[[...OUT,[X,740],[X-30,1040]]],rg=noise1(71);
 // ---- the wall of the museum and its shelf ----
 V10.add(S.paper([rect(-120,460,1200,1520)],{color:'#1c3160',to:'#070e22',z:-160,shadow:0,rough:0,rim:0,rich:false,res:.9,paint:c=>{felt(c,-120,460,1320,1060,{seed:3,a:'#2b4a88',b:'#0a1430'});const q=G.svg('M0 -34 C14 -20 14 -8 0 0 C-14 -8 -14 -20 0 -34Z M0 4 C10 10 22 8 26 -4 C16 -8 6 -6 0 4Z M0 4 C-10 10 -22 8 -26 -4 C-16 -8 -6 -6 0 4Z M-3 6 L3 6 L2 26 L-2 26Z');for(let j=0;j<12;j++)for(let i=0;i<9;i++){const x=690+i*62+(j%2)*31-190,y=560+j*62;c.save();c.translate(x,y);c.fillStyle='rgba(130,172,240,.12)';trace(c,q);c.fill();c.translate(-1,-1.4);c.fillStyle='rgba(0,2,16,.18)';trace(c,q);c.fill();c.restore()}
  c.fillStyle=rad(c,800,820,560,[[0,'rgba(150,190,255,.36)'],[.6,'rgba(90,130,220,.10)'],[1,'rgba(0,0,0,0)']]);c.fillRect(-120,460,1320,1060)}}));
 V10.add(S.paper([rect(-120,1322,1200,1520)],{color:'#2a54a0',to:'#111c3a',z:-30,lift:16,thick:9,plies:0,rich:false,grainy:false,rough:.3,paint:c=>{wood(c,-120,1322,1320,200,{seed:71,a:'#99633a',b:'#4a2a16'});c.fillStyle='rgba(255,226,176,.5)';c.fillRect(-120,1322,1320,3)}}));
 // ---- the specimen: a sawn block of jaw ----
 const crest=x=>x<X-170?856-26*smo(X-170-x,0,60)*(1-smo(X-170-x,60,170)):x>X+200?872+(x-X-200)*.05:878,hol=(seed,q,st,m,back)=>foam({x0:-90,y0:820,x1:BE,y1:1420,seed,strut:st,ax:1.12,tries:9000,size:(x,y)=>{if(y<crest(x)+26||x>BE-34-q*.4)return 0;if(!back){if(inside(ROOT,x,y)||inside(PIT[0],x,y))return 0;const g=Math.min(dR(x,y),dO(x,y),dN(x,y));if(g<m+q*.5)return 0}return q*(.74+.5*clamp((y-860)/440))*(.85+.3*noise1(seed)(x/80+y/60))}});
 const NB=even(sm([[-250,540],[-196,560],[-20,560],[60,580],[130,628],[158,690],[146,760],[128,820],[122,900],[108,990],[84,1080],[50,1150],[14,1180],[-30,1160],[-250,1160]]),7),dN=distTo(NB),dO=distTo(OUT);
 V10.add(S.paper([rect(-120,830,BE-4,1440)],{color:'#6b3517',to:'#1e0a07',z:-120,lift:10,shadow:0,plies:0,rich:false,rough:0,res:.8,paint:c=>{c.fillStyle=rad(c,X+60,1120,420,[[0,'rgba(255,176,82,.5)'],[1,'rgba(0,0,0,0)']]);c.fillRect(-120,830,900,620)}}));
 V10.add(S.paper([rect(-120,868,BE-6,1440),...hol(55,58,18,0,1).map(v=>v.g)],{color:'#b07a3e',to:'#6e411c',z:-80,lift:14,thick:5,plies:0,rich:false,grainy:false,rough:1}));
 const top=[];for(let x=-120;x<=BE;x+=9)top.push([x,crest(x)+Math.sin(x/23)*2.4]);
 V10.add(S.paper([[...top,[BE+3,960],[BE-3,1080],[BE+2,1220],[BE-2,1440],[-120,1440]],...hol(29,40,11.5,24).map(v=>v.g)],{color:'#f7e4b8',to:'#bd8a4a',z:-40,lift:26,thick:13,plies:0,rich:false,grainy:false,rough:1,res:1.2,paint:c=>{const r=rng(8);
   c.fillStyle=rad(c,X+60,1000,520,[[0,'rgba(255,250,228,.36)'],[.6,'rgba(255,250,228,0)'],[1,'rgba(70,30,6,.38)']]);c.fillRect(-120,820,900,640);
   // dense rim on the sawn side
   M.cut(c,[[[BE-26,860],[BE+20,860],[BE+20,1450],[BE-30,1450],[BE-22,1200],[BE-28,1020]]],{color:'#fdf0ce',to:'#d5a866',lift:6,rough:1.2,paint:q=>{for(let i=0;i<46;i++){const x=BE-22+r()*24,y=880+r()*540;q.fillStyle='rgba(92,48,16,.7)';q.beginPath();q.ellipse(x,y,1.8,2.6,0,0,7);q.fill()}}});
   for(const d of[34,43,53])M.lines(c,[grow(ROOT,d).filter(p=>p[0]<X-60&&p[1]>880)],{color:'#94622a',w:1.6,a:.32,emboss:.5});
   // left: an intact socket wall
   M.cut(c,[[...grow(ROOT,27),...grow(ROOT,13).reverse()]],{color:'#fff8e2',to:'#e9cb90',lift:5,rough:.7});
   M.hole(c,[grow(ROOT,14)],{color:'#7d2c22',to:'#4a1712',depth:11,rough:.6,lip:'rgba(255,246,220,.6)',paint:q=>{const a=grow(ROOT,15),z=grow(ROOT,-3),F=[];for(let i=0;i<a.length-6;i++)F.push([a[i],z[Math.min(z.length-1,i+3)]]);M.lines(q,F,{color:'#f3bf9c',w:1.3,a:.5})}});
   // right and below: the J, terrace under terrace
   [['#f0d29a','#d6a660',15],['#d2954f','#aa6c30',14],['#a85426','#80381d',13],['#7d2620','#521310',12],['#430c0e','#1e0405',11]].forEach(([a,z,dp],i)=>M.hole(c,[[...push(OUT,u=>i*12*smo(u,0,.12)+(i?rg(u*24+i*3)*5:0)),[X,740],[X-30,1040]]],{color:a,to:z,depth:dp,rough:1.2,seed:20+i,lip:`rgba(255,240,206,${.8-i*.14})`,paint:i<3?null:q=>{for(let k=0;k<700;k++){const u=r()*OUT.length|0,[x,y]=push(OUT,36+r()*80)[u];q.fillStyle=r()>.55?'rgba(232,96,80,.34)':'rgba(24,0,4,.4)';q.beginPath();q.ellipse(x+(r()-.5)*14,y+(r()-.5)*14,2.6,2,0,0,7);q.fill()}}}))}}));
 // ---- teeth ----
 const strat=(c,cx,y0,y1,h,n)=>{const F=[];for(let y=y0;y<y1;y+=6.4){const p=[];for(let k=0;k<=10;k++){const u=k/10*2-1;p.push([cx+u*h(y),y+13*(1-u*u)+Math.sin(u*9+y)*1.2])}F.push(p)}M.lines(c,F,{color:'#7d4a1c',w:1.1,a:.24,emboss:.5})};
 const crown=(c,cx,cej,wd,k)=>M.cut(c,[[[cx-wd-60,480],[cx+wd+60,480],[cx+wd+60,cej-58],[cx+wd*.86,cej-44],[cx+wd*.62,cej-14],[cx+wd*.3,cej+6],[cx,cej+12],[cx-wd*.3,cej+6],[cx-wd*.62,cej-14],[cx-wd*.86,cej-44],[cx-wd-60,cej-58]]],{color:'#fffef8',to:'#dcd0b6',lift:8,rough:.7,paint:q=>{for(let j=0;j<24;j++)M.lines(q,[sm([[cx-wd,540+j*11],[cx-wd*.5,556+j*11.4],[cx,560+j*11.6],[cx+wd*.5,556+j*11.4],[cx+wd,540+j*11]])],{color:'#a98a58',w:1.1,a:.17,emboss:.6});for(const s of[-1,1])M.lines(q,[sm([[cx+s*wd*.34,540],[cx+s*wd*.40,640],[cx+s*wd*.30,740]])],{color:'#8a7a5a',w:7,a:.16,taper:true});q.fillStyle=lin(q,cx-wd,0,cx+wd,0,[[0,'rgba(90,60,30,.36)'],[.16,'rgba(255,255,255,0)'],[.27,'rgba(255,255,255,.85)'],[.37,'rgba(255,255,255,0)'],[.7,'rgba(90,60,30,0)'],[1,'rgba(70,44,24,.55)']]);q.fillRect(cx-wd-60,480,wd*2+120,cej-440)}});
 V10.add(S.paper([NB],{color:'#eed3a0',to:'#a9783f',z:-30,lift:12,thick:5,plies:0,paint:c=>{strat(c,-30,800,1180,()=>170);crown(c,-20,822,176);c.fillStyle=lin(c,0,0,170,0,[[0,'rgba(40,20,14,.24)'],[1,'rgba(40,20,14,.02)']]);c.fillRect(-300,480,600,760)}}));
 const PL=S.dyn((c,t)=>{const u=clamp((t-bo+.22)/.75),p=E.io(u);if(p<=0)return;const L=lens(OT),T=L[L.length-1],d=T*p,n=L.findIndex(x=>x>=d),P=[...OT.slice(0,n<1?OT.length:n)];if(P.length<2)return;const fl=u<1?1:.62+.38*Math.exp(-(t-bo-.53)*1.6);c.lineJoin=c.lineCap='round';const go=(w,v,dx=0,dy=0)=>{c.strokeStyle=v;c.lineWidth=w;c.beginPath();P.forEach((q,i)=>i?c.lineTo(q[0]+dx,q[1]+dy):c.moveTo(q[0]+dx,q[1]+dy));c.stroke()};go(34,`rgba(255,150,30,${.13*fl})`);go(20,`rgba(255,170,50,${.18*fl})`);go(10,'rgba(20,4,0,.45)',2.5,4);go(8.6,'#a86a12');go(7,'#ffc944');go(2.4,'#fff3c0',-1,-1.4)},{z:-39});
 V10.add(PL);
 V10.add(S.paper([TOOTH],{color:'#cfa262',to:'#a9743a',z:0,lift:26,thick:9,plies:0,res:1.25,paint:c=>{M.plies(c,[ROOT],{n:4,step:15,color:'#d6ab68',to:'#fbecc4',lift:6,sh:.42});strat(c,X,820,1236,y=>curve(y,[[800,142],[960,125],[1092,97],[1206,50],[1246,16]]));c.fillStyle=lin(c,X-140,0,X+140,0,[[0,'rgba(255,255,255,.24)'],[.34,'rgba(255,255,255,0)'],[.62,'rgba(60,20,0,0)'],[1,'rgba(60,20,0,.42)']]);c.fillRect(X-200,800,400,460);{const CL=sm([[X-2,700],[X-1,900],[X+2,1060],[X+7,1212]]),cw=u=>lerp(27,5,u),side=d=>push(CL,u=>d*cw(u));M.hole(c,[[...side(-1),...side(1).reverse()]],{color:'#4a1f12',depth:7,rough:.4,lip:'rgba(255,255,255,.7)'});M.cut(c,[[...side(-.86),...side(.86).reverse()]],{color:'#ffb469',to:'#dd6f24',lift:3,rough:.5,paint:w=>{M.lines(w,[side(-.5)],{color:'#fff0d2',w:8,a:.6,taper:.7});M.lines(w,[side(.56)],{color:'#7c3208',w:6,a:.4,taper:.7})}})}crown(c,X,826,178)}}));
 // ---- probe, held between root and gum ----
 const PX=X+150,DP=1052,P1=probeU(38,{res:1.5}),pg=S.group({x:PX,y:DP,z:6});pg.add(P1);V10.add(pg);pg.set(-1,{y:520,rot:2.5}).to(po-.62,{y:776,rot:2.5},.34,'io').to(po-.2,{y:DP+7},.38,'in').to(po+.2,{y:DP},.18,'out');
 // ---- gum, cut away below, with the narrow pocket in it ----
 const gm=x=>{const u=Math.abs(x-X)/188;if(u<=1)return 748+62*(1-Math.pow(u,2.2));if(x<X)return 748+58*smo(X-188-x,0,150);return 748+34*smo(x-X-188,0,130)},gl=x=>886+9*Math.sin(x/150+.6)+1.6*Math.sin(x/31);
 const gum=(d,dy,o)=>{const T=[],Bt=[];for(let x=-120;x<=BE+8-d;x+=8){T.push([x,gm(x)+dy]);Bt.push([x,gl(x)-dy*.6])}return S.paper([[...T,...Bt.reverse()]],{plies:0,rich:false,grainy:false,...o})};
 V10.add(gum(0,8,{color:'#a3303c',to:'#5e1420',z:10,lift:12,thick:5}));
 V10.add(gum(7,0,{color:'#f3abb0',to:'#b8525f',z:18,lift:18,thick:9,res:1.2,rough:1,paint:c=>{const r=rng(12);for(const[d,a]of[[9,.5],[20,.3]]){const p=[];for(let x=-120;x<=BE+8;x+=8)p.push([x,gm(x)+d]);M.lines(c,[p],{color:'#8f2f3e',w:2,a,emboss:.9})}for(let i=0;i<1500;i++){const x=-120+r()*830,y=750+r()*180;if(y<gm(x)+26)continue;c.fillStyle='rgba(128,32,48,.30)';c.beginPath();c.ellipse(x,y,2.3,1.7,0,0,7);c.fill();c.fillStyle='rgba(255,232,228,.55)';c.beginPath();c.ellipse(x+1.3,y+1.6,1.8,1.2,0,0,7);c.fill()}
   const e=[];for(let x=-120;x<=BE+8;x+=8)e.push([x,gl(x)-6]);M.lines(c,[e],{color:'#ffe0da',w:3,a:.7,emboss:.6});c.fillStyle=lin(c,0,740,0,930,[[0,'rgba(255,236,226,.26)'],[.5,'rgba(255,236,226,0)'],[1,'rgba(80,10,24,.32)']]);c.fillRect(-120,720,840,230);
   // the mouth of the narrow pocket, on the facial side of the neck
   c.fillStyle='rgba(60,6,18,.55)';c.beginPath();c.ellipse(PX+1,gm(PX)+7,15,7,0,0,7);c.fill()}}));
 V10.add(light(PX,985,90,'#ffb02e',0,19,130).to(po+.1,{a:.62},.18,'out').to(po+.35,{a:.26},.9));
 // ---- the lens ----
 const LX=X-14,LY=1066,LR=136,MG=1.8,CK=jagged([[26,-168],[8,-100],[30,-44],[2,14],[22,66],[-10,116],[4,172]],{seed:31,step:12,amp:4.2,jog:.24}),CR=mkCrack(CK,widths(CK.length,25,4,{a:.1,b:.06}),{k:.95});
 const SUR=off(free([-420,-330,330,330],c=>{c.fillStyle=lin(c,-420,-330,330,330,[[0,'#fff6dc'],[1,'#e2b978']]);c.fillRect(-420,-330,750,660);const F=[];for(let y=-360;y<340;y+=11){const p=[];for(let k=0;k<=18;k++){const u=k/18*2-1;p.push([u*330+25,y+24*(1-u*u)+Math.sin(u*11+y)*2.2])}F.push(p)}M.lines(c,F,{color:'#7d4a1c',w:1.8,a:.30,emboss:.7});const r=rng(4);for(let i=0;i<240;i++){c.fillStyle='rgba(110,62,20,.35)';c.beginPath();c.ellipse(-400+r()*720,-320+r()*640,1.6,2.4,0,0,7);c.fill()}grain(c,-420,-330,330,330,.6)},{shadow:0,res:1.2}));
 const UNDER=V10.kids.slice(),uf=frozen(UNDER,fr-.12),LG=S.group({x:LX,y:LY,z:60}),RING=G.ellipse(0,0,LR+22)[0],INN=G.ellipse(0,0,LR)[0];
 // handle, running off the lower left corner
 LG.add(free([-520,30,-20,520],c=>{c.save();c.rotate(135*Math.PI/180);M.cut(c,G.rrect(LR+10,-15,64,30,4),{color:'#f0cb74',to:'#8a5a14',lift:8,rough:.2,paint:q=>{q.fillStyle=lin(q,0,-15,0,15,[[0,'rgba(80,46,6,.5)'],[.35,'rgba(255,250,220,.8)'],[1,'rgba(60,32,2,.5)']]);q.fillRect(LR,-16,90,32)}});M.cut(c,G.svg(`M${LR+66} -20 C${LR+130} -34 ${LR+230} -36 ${LR+420} -30 L${LR+420} 30 C${LR+230} 36 ${LR+130} 34 ${LR+66} 20Z`),{color:'#7a4526',to:'#3a1d0e',lift:10,rough:.2,paint:q=>{wood(q,LR+60,-40,380,80,{seed:44,a:'#965a34',b:'#3f2010'});q.fillStyle=lin(q,0,-36,0,36,[[0,'rgba(20,8,2,.5)'],[.62,'rgba(255,220,170,.42)'],[.8,'rgba(255,220,170,0)'],[1,'rgba(20,8,2,.5)']]);q.fillRect(LR+60,-40,380,80)}});c.restore()},{lift:40,res:1.1}));
 LG.add(S.paper([RING],{color:'#d5a65f',z:0,lift:40,thick:0,rim:0,plies:0,rich:false,rough:0,px:0,py:0}));
 LG.add(S.dyn((c,t)=>{const cx=LG.get('x',t),cy=LG.get('y',t);c.save();c.beginPath();c.arc(0,0,LR+4,0,7);c.clip();c.fillStyle='#5a2c14';c.fillRect(-LR-6,-LR-6,LR*2+12,LR*2+12);{const v=uf(t);c.save();c.scale(MG,MG);c.drawImage(v,-cx,-cy);c.restore()}c.translate((LX-cx)*MG,(LY-cy)*MG);const m=SUR.bake(),RL=[ROOT.map(([x,y])=>[(x-LX)*MG,(y-LY)*MG])],g=16*E.soft(clamp((t-se+.12)/.6)),side=s=>[[...CK,[s*520,420],[s*520,-420]]],ln=(q,P,dx=0)=>{q.beginPath();P.forEach((p,i)=>i?q.lineTo(p[0]+dx,p[1]):q.moveTo(p[0]+dx,p[1]));q.stroke()};
   if(g<.2)clipS(c,RL,q=>q.drawImage(m.face,m.x,m.y,m.w,m.h));else clipS(c,RL,q=>{q.fillStyle='#3a1406';q.fillRect(-320,-320,640,640);q.lineJoin=q.lineCap='round';
    // gold light from behind, and the root filling seen in the gap between the halves
    for(const[w,v]of[[g*2+34,'rgba(255,170,40,.4)'],[g*2+8,'#ffc23c'],[g*1.5,'#fff3b4']]){q.strokeStyle=v;q.lineWidth=w;ln(q,CK)}
    const GQ=sm(CK.filter((_,i)=>i%6===0).map(([x,y])=>[x*.3+8,y]));for(const[w,v,dx]of[[g*1.05+3,'#8d3d0c',0],[g*1.05,'#f08a34',0],[g*.3,'#ffd9b0',-g*.22]]){q.strokeStyle=v;q.lineWidth=w;ln(q,GQ,dx)}
    for(const d of[-1,1]){q.save();q.translate(d*g,0);clipS(q,side(d),w=>{w.drawImage(m.face,m.x,m.y,m.w,m.h);w.lineJoin='round';w.strokeStyle=d<0?'rgba(60,24,4,.75)':'rgba(255,250,224,.9)';w.lineWidth=5;ln(w,CK)});q.restore()}});
   c.restore();
   c.save();c.beginPath();c.arc(0,0,LR+2,0,7);c.clip();c.fillStyle=rad(c,0,0,LR+4,[[0,'rgba(0,0,0,0)'],[.74,'rgba(40,16,2,0)'],[1,'rgba(40,16,2,.62)']]);c.fillRect(-LR-4,-LR-4,LR*2+8,LR*2+8);c.fillStyle=lin(c,-90,-110,40,60,[[0,'rgba(255,255,255,.46)'],[.3,'rgba(255,255,255,.07)'],[.5,'rgba(255,255,255,0)']]);c.beginPath();c.ellipse(-30,-52,LR*.86,LR*.6,-.5,0,7);c.fill();c.restore()},{z:0}));
 LG.add(free([-LR-26,-LR-26,LR+26,LR+26],c=>M.cut(c,[RING,INN],{color:'#ffe08a',to:'#a8701a',lift:9,rough:.2,paint:q=>{M.foil(q,-LR-24,-LR-24,LR*2+48,LR*2+48,{angle:-32,a:.6});for(const r of[LR+6,LR+16]){q.lineWidth=2;q.strokeStyle='rgba(90,50,6,.6)';q.beginPath();q.arc(0,0,r,0,7);q.stroke()}}}),{shadow:0,res:1.3}));
 V10.add(LG);LG.set(-1,{x:-420,y:1560,rot:-14}).to(fr-.1,{x:LX-54,y:LY+66,rot:-6},.7,'out').to(on-.06,{x:LX,y:LY,rot:0},.55,'soft');
 V10.add(light(LX,LY,300,'#ffb52e',0,59).to(se-.05,{a:.34},.35).to(se+.5,{a:.16},.8));
 // ---- three signs on one chain ----
 const PLW=332,sg=[],mkS=(h,name,word,gold,icon)=>{const hw=PLW/2,n=free([-hw-6,-h/2-6,hw+6,h/2+6],c=>{brass(c,G.rrect(-hw,-h/2,PLW,h,12),{lift:9,screws:0});for(const s of[-1,1]){c.fillStyle='rgba(50,26,2,.85)';for(const y of[-h/2+13,h/2-13]){c.beginPath();c.arc(s*(hw-24),y,5,0,7);c.fill()}}
   M.hole(c,G.ellipse(-hw+62,0,Math.min(46,h/2-14)),{color:gold?'#5e1c12':'#23407c',to:gold?'#2c0a06':'#0c1a3c',depth:9,rough:.2,lip:'rgba(255,248,214,.85)'});c.save();c.translate(-hw+62,0);icon(c);c.restore();
   engrave(c,name,-hw+122,-6,56,{align:'left',color:'#2e1a04',to:'#5d380c',depth:3});
   const w=PLW-138,y=12;M.hole(c,G.rrect(-hw+120,y,w,48,6),{color:gold?'#ffd65a':'#1d3568',to:gold?'#f0a41c':'#0d1c40',depth:gold?4:6,rough:.2,lip:'rgba(255,248,214,.8)'});print(c,word,-hw+120+w/2,y+36,38,gold?'#4a1504':'#f2f6ff',{w:800})},{lift:20,res:1.4,px:0,py:0});return n};
 const icJ=c=>{M.cut(c,G.svg('M-20 -40 L4 -40 L4 8 C4 26 -4 34 -8 34 C-14 34 -20 24 -20 8Z'),{color:'#f6dfae',to:'#c4975a',lift:3,rough:.2});c.lineCap='round';for(const[w,v]of[[12,'#5a2a02'],[8,'#ffc53a']]){c.strokeStyle=v;c.lineWidth=w;c.beginPath();c.moveTo(18,-26);c.lineTo(18,10);c.bezierCurveTo(18,40,-14,46,-27,26);c.stroke()}},
  icP=c=>{M.cut(c,G.svg('M-46 -4 C-26 -10 -16 -2 -9 2 L-6 30 L6 30 L9 2 C16 -2 26 -10 46 -4 L46 46 L-46 46Z'),{color:'#f3abb0',to:'#b8525f',lift:3,rough:.2});M.cut(c,G.svg('M-4 -46 L4 -46 L2.6 24 L-2.6 24Z'),{color:'#ffffff',to:'#a9b7c9',lift:3,rough:.1});c.fillStyle='#101a35';for(const y of[-22,-10,2,12])c.fillRect(-4,y,8,3)},
  icE=c=>{M.cut(c,G.svg('M-17 -40 L17 -40 L15 -8 C13 14 6 30 0 38 C-6 30 -13 14 -15 -8Z'),{color:'#f6e4bb',to:'#c79c5c',lift:3,rough:.2});const p=[[2,-32],[-3,-18],[3,-4],[-2,10],[1,24]],w=[1.5,4,4.4,3.6,1.2];fillS(c,band(edges(p,w,2)),'#6a2a06');fillS(c,band(edges(p,w)),'#ffb11f');c.lineCap='round';c.strokeStyle='#40506c';c.lineWidth=9;c.beginPath();c.moveTo(22,22);c.lineTo(38,38);c.stroke();c.strokeStyle='#dfe7f0';c.lineWidth=5;c.beginPath();c.moveTo(22,22);c.lineTo(38,38);c.stroke();c.strokeStyle='#40506c';c.lineWidth=7;c.beginPath();c.arc(2,0,29,0,7);c.stroke();c.strokeStyle='#eef3f8';c.lineWidth=4;c.beginPath();c.arc(2,0,29,0,7);c.stroke();c.fillStyle='rgba(200,225,255,.16)';c.beginPath();c.arc(2,0,27,0,7);c.fill()};
 const chain=(h)=>free([-PLW/2,-h-14,PLW/2,14],c=>{for(const s of[-1,1])for(let i=0;i<=Math.round(h/13);i++){const y=-h+i*13,x=s*(PLW/2-24);c.lineWidth=3.4;c.strokeStyle='#5a3606';c.beginPath();c.ellipse(x+.8,y+1.2,i%2?2:5,8,0,0,7);c.stroke();c.lineWidth=2.4;c.strokeStyle='#f3cf78';c.beginPath();c.ellipse(x,y,i%2?2:5,8,0,0,7);c.stroke()}},{shadow:0,res:1.2});
 const SX=890,HH=[128,128,140],GP=26,ev=[bo-.12,po-.12,se-.1];let par=S.group({x:SX,y:590,z:30,px:0,py:0}),all=[];V10.add(light(SX,1030,250,'#ffc23c',0,28,170).to(se,{a:.85},.25).to(se+.4,{a:.5},.8));V10.add(par);
 [['Bone','suspect',0,icJ],['Pocket','suspect',0,icP],['Seen','fracture',1,icE]].forEach((v,i)=>{const h=HH[i],g=S.group({x:0,y:i?HH[i-1]/2:0,px:0,py:0}),len=i?GP:74,fall=S.group({px:0,py:0});g.add(fall);const ch=chain(len+20),pl=mkS(h,...v);ch.k.y=[{t:-1e9,d:0,a:len+8,b:len+8,e:E.lin}];pl.k.y=[{t:-1e9,d:0,a:len+h/2,b:len+h/2,e:E.lin}];const inner=S.group({y:len+h/2,px:0,py:0});all.push({g,fall,inner,pl});
   fall.add(inner,ch,pl);const D=i?h+len:h+len+40;fall.set(-1,{y:-D}).to(ev[i],{y:0},.42,'bounce').show(ev[i]);
   // every drop sets the whole chain swinging
   drive(g,{rot:t=>ev.reduce((a,e,k)=>{const d=t-e-.24;return d>0&&k>=i?a+(k===i?2.6:1.3)*Math.exp(-2.7*d)*Math.sin(d*8.4+i*.5)*(k%2?-1:1):a},0)});
   if(i)all[i-1].inner.add(g);else par.add(g)});
 // ---- the scan of the opening, stood on the ledge, and the line that came off it lying in front ----
 {const cx=806,cy=1212,pr=free([cx-84,cy-112,cx+84,cy+112],c=>{M.cut(c,G.rrect(cx-74,cy-104,148,208,5),{color:'#ffffff',to:'#d3e0f2',lift:6,rough:.3});c.save();trace(c,G.rrect(cx-64,cy-94,128,188,2));c.clip();c.fillStyle=lin(c,0,cy-94,0,cy+94,[[0,'#2c5a9c'],[1,'#0c2047']]);c.fillRect(cx-64,cy-94,128,188);
   const R=even(sm([[-40,-110],[-38,-40],[-30,10],[-16,48],[0,64],[14,48],[28,10],[36,-40],[38,-110]].map(([a,q])=>[cx+a,cy+q])),5);for(const[d,v]of[[7,'#4f82c4'],[3,'#7ea9dc'],[0,'#b9d4f2'],[-7,'#e3f0ff'],[-14,'#f6faff']])fillS(c,[grow(R,d)],v);
   fillS(c,[G.blob(cx+2,cy+78,22,16,{seed:6,amp:.16})[0]],'#050d1f');fillS(c,[sm([[cx-9,cy-110],[cx-7,cy-20],[cx-2,cy+44],[cx+3,cy+44],[cx+8,cy-20],[cx+9,cy-110]])],'#f5873a');fillS(c,[sm([[cx-6,cy-110],[cx-5,cy-20],[cx-2,cy+30],[cx-1,cy-20],[cx-2,cy-110]])],'#ffc07e');
   c.fillStyle=lin(c,cx-64,0,cx+64,0,[[0,'rgba(255,255,255,.2)'],[.4,'rgba(8,24,70,0)'],[1,'rgba(8,24,70,.3)']]);c.fillRect(cx-64,cy-94,128,188);c.restore()},{lift:16,res:1.6,px:cx,py:cy+104,z:34});V10.add(pr);pr.set(-1,{rot:-3})}
 const LP=jagged([[888,1296],[924,1288],[960,1300],[996,1287],[1030,1296],[1058,1286]],{seed:14,step:8,amp:2.2,jog:.16}).reverse(),LL=mkLine(LP,widths(LP.length,19,8,{a:.1,b:.012,pow:.62,rag:.3}));
 V10.add(S.dyn((c,t)=>LL.draw(c,{peel:lerp(.16,.4,E.soft(clamp((t-se)/.7)))+.012*Math.sin(t*2.4)*(1-clamp((t-se-.7)/.6)),R:15,A:2.45,dir:[.95,-.32],tip:.5}),{z:40}));
 {const k=plate('Scan line',34,{navy:1,z:41});V10.add(k);k.set(-1,{x:958,y:1232})}
 V10.add(light(420,860,420,'#ffe2b0',.16,20));W10.add(vign(520,980,740,560,.62,'3,5,18'));
 W10.add(free([-160,1140,200,1520],c=>fillS(c,G.svg('M-160 1240 C-60 1250 -10 1330 30 1400 C60 1450 90 1480 130 1520 L-160 1520Z'),'#040816'),{z:92,blur:18,shadow:0,res:.5}));
 shot(V10,-1,{fx:430,fy:1010,s:1.24,sx:540,sy:970});shot(V10,T0+.15,{fx:540,fy:962,s:1.0,sx:540,sy:962},bo-T0-.3,'io');shot(V10,bo+.3,{fx:540,fy:970,s:1.018,sx:540,sy:970},se+.6-bo-.3,'sine');
 S.sfx(bo,'tap',.7).sfx(po-.02,'tap',.7).sfx(po+.15,'tick',.6).sfx(fr-.05,'whoosh',.4).sfx(se,'tear',.7).sfx(se+.08,'thud',.6);
 // the panel of beat 9 goes up like a stage flat
 const f=frozen([W9],T0-.02);W9.t1=T0;S.dyn((c,t)=>{const u=clamp((t-T0)/TD),e=E.io(u),y=-e*1010+(u<.2?6*Math.sin(u/.2*Math.PI):0),v=f(t);c.setTransform(1,0,0,1,0,y);c.fillStyle=lin(c,0,1480,0,1590,[[0,'rgba(4,2,2,.8)'],[1,'rgba(4,2,2,0)']]);c.fillRect(0,1480,1080,110);c.save();c.beginPath();c.rect(0,440,1080,1040);c.clip();c.drawImage(v,0,0);c.fillStyle='#e8bf86';c.fillRect(0,1470,1080,4);c.fillStyle='#3a1d0e';c.fillRect(0,1474,1080,6);c.restore()},{order:19}).show(T0).hide(T0+TD);
 S.sfx(T0,'whoosh',.8);
}

};
