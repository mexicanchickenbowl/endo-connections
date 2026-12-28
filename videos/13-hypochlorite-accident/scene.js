// Hypochlorite accident: rinse, or draw back?
// One gold spill, one violet glove, thirteen pictures. The patient faces right in every section, so the syringe always comes from outside the mouth.
//  b1  cutaway of the lower jaw: thumb, plunger, needle, canal and burst on one diagonal
//  b2  the burst becomes the patient's iris; the raised hand; 76 hands, 75 of them up
//  b3  two volumes stand like cliffs, saline falls from their pages into the canal and stops at the apex
//  b4  through the window of the 2026 volume to the foramen: the push drives the gold through the bone
//  b5  the hook again, answered: an empty syringe draws the gold home, then a thin ribbon of saline
//  b6  the crown through the rubber dam, draining; the patient inside a 24 hour dial
//  b7  the section of the head: the floor of the mouth swells and the airway closes; the tube
//  b8  the face measured against its own other side; surgeon; ambulance
//  b9  a card catalogue: the drawer for trials is empty
//  b10 the tray to lay out: stop, draw back, rinse gently
const M=require('../kit2/material.js');
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font,trace,createCanvas,noise1,hex,TEX})=>{
 const B=S.B,at=S.at.bind(S),R=Math.PI/180,TAU=Math.PI*2,sv=d=>typeof d==='string'?G.svg(d):d;
 const sm=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
 S.world('house');
 const V={glove:'#7a6fd0',glove2:'#443a92',dam:'#33479c',dam2:'#131c48',flesh:'#d8797f',flesh2:'#8f2f42',deep:'#5d1a2c',mucosa:'#eba9a6',ivory:'#f3dfb4',skin:'#c98b68',skin2:'#9a5b42',na:'#f6c84c',na2:'#dd951f',sal:'#bfdcff',sal2:'#5f97e6',steel:'#dfe7ef',steel2:'#8697ad'};

 // ---------- tools ----------
 const rgba=(v,a)=>{const q=hex(v);return`rgba(${q[0]},${q[1]},${q[2]},${a})`};
 // soft pool of light or dark, inside any canvas callback
 const haze=(c,x,y,r,col,a,ry=r)=>{c.save();c.translate(x,y);c.scale(1,ry/r);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,rgba(col,a));g.addColorStop(.45,rgba(col,a*.5));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()};
 // dark edges around the subject at x,y
 const vig=(c,x,y,r0,r1,a=.6,col='#05070f')=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);g.addColorStop(0,rgba(col,0));g.addColorStop(1,rgba(col,a));c.fillStyle=g;c.fillRect(-200,380,1480,1160)};
 const full=(y0=440,y1=1490)=>G.rect(-150,y0,1380,y1-y0);
 // one picture: a group that exists between two times
 const pic=(t0,t1,o={})=>{const g=S.group({px:540,py:960,...o});if(t0!==null)g.show(t0);if(t1!==null)g.hide(t1);return g};
 const put=(g,...n)=>{g.add(...n);return n[0]};
 // a whole picture seen only through a moving cut-out: clip(t) returns a shape in screen units, or null for no limit
 const iris=(grp,clip,order,o={})=>{S.nodes=S.nodes.filter(n=>n!==grp);const n=S.dyn((c,t)=>{const s=clip(t);c.save();c.setTransform(1,0,0,1,0,0);if(s){trace(c,s);c.clip('evenodd')}S._node(c,grp,t,[1,0,0,1,0,0],1,0);
   if(s){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.shadowColor='rgba(2,4,14,.85)';c.shadowBlur=34;c.shadowOffsetX=10;c.shadowOffsetY=16;c.fillStyle='#000';c.beginPath();c.rect(-300,-300,1700,2500);for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.fill('evenodd');c.shadowColor='rgba(0,0,0,0)';trace(c,s);c.lineWidth=o.rimW??5;c.strokeStyle=o.rim||'rgba(255,240,205,.55)';c.stroke()}c.restore()},{order});n.t0=grp.t0;n.t1=grp.t1;return n};
 const disc=(x,y,r)=>r>1100?null:G.ellipse(x,y,Math.max(1,r),Math.max(1,r),90);
 // closed limb along a line with a round tip
 const limb=(pts,w0,w1,wf,both)=>{const p=pts.length>2?G.smooth(pts,false)[0]:[...Array(16)].map((_,i)=>[lerp(pts[0][0],pts[1][0],i/15),lerp(pts[0][1],pts[1][1],i/15)]),n=p.length,a=[],b=[];for(let i=0;i<n;i++){const q=p[Math.max(0,i-1)],r=p[Math.min(n-1,i+1)],d=Math.hypot(r[0]-q[0],r[1]-q[1])||1,h=(wf?wf(i/(n-1)):lerp(w0,w1,i/(n-1)))/2,nx=-(r[1]-q[1])/d*h,ny=(r[0]-q[0])/d*h;a.push([p[i][0]+nx,p[i][1]+ny]);b.unshift([p[i][0]-nx,p[i][1]-ny])}const e=p[n-1],f=p[n-2],g=Math.atan2(e[1]-f[1],e[0]-f[0]),h=(wf?wf(1):w1)/2,cap=[];for(let k=1;k<12;k++){const z=g+Math.PI/2-k*Math.PI/12;cap.push([e[0]+Math.cos(z)*h,e[1]+Math.sin(z)*h])}if(both){const o=p[0],u=Math.atan2(p[1][1]-o[1],p[1][0]-o[0]),m=w0/2;for(let k=1;k<12;k++){const z=u-Math.PI/2-k*Math.PI/12;b.push([o[0]+Math.cos(z)*m,o[1]+Math.sin(z)*m])}}return[[...a,...cap,...b]]};
 // printed lines along many short paths
 const ink=(c,L,col,w,a=1)=>{c.save();c.globalAlpha*=a;c.strokeStyle=PAL[col]||col;c.lineWidth=w;c.lineCap=c.lineJoin='round';for(const p of L){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()}c.restore()};
 const type=(c,s,x,y,z,col,al='center',w=700)=>{c.fillStyle=PAL[col]||col;c.font=font(z,w);c.textAlign=al;c.textBaseline='alphabetic';c.fillText(s,x,y)};
 // carved words: dark cut with a light lower lip
 const carve=(c,s,x,y,z,col,al='center')=>{type(c,s,x+1.6,y+2.4,z,'rgba(255,246,220,.55)',al);type(c,s,x,y,z,col,al)};

 // ---------- liquid ----------
 // a pool with fingers: d = [angle, reach, half width, delay, bend]. Returns the outline for growth g; k shrinks it for the inner sheets
 const splat=(dirs,{rx=120,ry=90,p=7,n=230,sd=3}={})=>{const w1=rng(sd),ph=[...Array(8)].map(()=>w1()*TAU);return(cx,cy,g,k=1)=>{const o=[];for(let i=0;i<n;i++){const a=i/n*TAU,ca=Math.cos(a),sa=Math.sin(a),b=k*g/Math.hypot(ca/rx,sa/ry);let q=Math.pow(Math.max(1,b),p),tw=0,ts=1e-6;for(const[A,L0,W0,d,bd=0]of dirs){const L=L0*(k*.55+.45*k*k)*g*sm(d,d+.75,g),w=W0*Math.min(1,.4+g*.6)*(.35+.65*k),u=Math.cos(a-A*R),v=Math.abs(Math.sin(a-A*R));if(u<=0)continue;const c=Math.pow(u,14);tw+=bd*c;ts+=c;const s=L*v<=w?L*u+Math.sqrt(Math.max(0,w*w-L*L*v*v)):w/v;q+=Math.pow(Math.max(1,s),p)}
   const r=Math.pow(q,1/p)*(1+.03*Math.sin(a*7+ph[0])+.022*Math.sin(a*13+ph[1])),bend=(tw/ts)*R*Math.pow(clamp((r-rx*.7)/(rx*2.2)),1.15),x=Math.cos(a+bend)*r,y=Math.sin(a+bend)*r;o.push([cx+x+10*Math.sin(y*.021+ph[2])+5*Math.sin(y*.055+ph[3]),cy+y+9*Math.sin(x*.019+ph[4])+5*Math.sin(x*.05+ph[5])])}return[o]}};
 const wet=(c,s,a,b,o={})=>M.cut(c,s,{color:a,to:b,rough:0,lift:o.lift??7,rim:o.rim??1.4,tex:o.tex??.3,sh:o.sh??.5,seed:3,paint:o.paint});
 const bead=(c,x,y,r,a=1)=>{c.save();c.globalAlpha*=a;c.fillStyle='rgba(255,250,226,.5)';c.strokeStyle='rgba(150,84,16,.7)';c.lineWidth=Math.max(1.2,r*.16);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.stroke();c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(x-r*.34,y-r*.38,r*.3,r*.2,-.6,0,TAU);c.fill();c.restore()};
 // thrown drops
 const spray=(g,t,{x,y,n=10,r=260,color=V.na,to=V.na2,seed=1,a0=0,a1=360,fall=120,s=1,d=.8})=>{const q=rng(seed);for(let i=0;i<n;i++){const a=(a0+(i+.1+q()*.8)/n*(a1-a0))*R,l=r*(.5+q()*.65),w=(8+q()*13)*s,u=t+q()*.08,p=S.paper(`M${w*1.3} 0 C${w*1.3} ${w*.62} ${w*.7} ${w} 0 ${w*.92} C${-w*.8} ${w*.8} ${-w*1.6} ${w*.3} ${-w*2.7} 0 C${-w*1.6} ${-w*.3} ${-w*.8} ${-w*.8} 0 ${-w*.92} C${w*.7} ${-w} ${w*1.3} ${-w*.62} ${w*1.3} 0Z`,{x,y,rot:a/R,color,to,lift:14,thick:2,px:0,py:0,rough:.3,plies:0,z:40,paint:c=>{c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(w*.35,-w*.38,w*.42,w*.2,.3,0,TAU);c.fill()}});g.add(p);p.show(u).to(u,{x:x+Math.cos(a)*l},d,'out').to(u,{rot:a/R+(Math.cos(a)<0?-1:1)*(18+q()*30)},d*1.1,'io').to(u,{y:y+Math.sin(a)*l},d*.55,'out').to(u+d*.55,{y:'+='+fall},d*.65,'in').to(u+d*.7,{s:.08},d*.5,'in');p.t1=u+d*1.2}};
 // large dark shape close to the lens, out of focus
 const soft=(shape,{color='#0a0d22',to,blur=16,al=.94,...o}={})=>{shape=sv(shape);const b=G.bbox(shape),p=blur*3,q=.5;let cv;return S.dyn(c=>{if(!cv){cv=createCanvas(Math.ceil((b.w+2*p)*q),Math.ceil((b.h+2*p)*q));const x=cv.getContext('2d');x.filter=`blur(${blur*q}px)`;x.scale(q,q);x.translate(p-b.x,p-b.y);trace(x,shape);if(to){const g=x.createLinearGradient(b.x,b.y,b.x+b.w*.3,b.y+b.h);g.addColorStop(0,color);g.addColorStop(1,to);x.fillStyle=g}else x.fillStyle=color;x.fill('evenodd')}c.globalAlpha*=al;c.drawImage(cv,b.x-p,b.y-p,b.w+2*p,b.h+2*p)},{z:70,...o})};
 // folds and creases: thin at both ends, a light lip below
 const crease=(c,L,col,w,a=.7,hi=.45)=>{c.save();c.globalAlpha*=a;for(const l of L){const p=G.smooth(l,false)[0].filter((_,i)=>i%2===0),k=u=>w*Math.pow(Math.sin(Math.PI*clamp(u*.96+.02)),.8);trace(c,G.strip(p.map(([x,y])=>[x+w*.45,y+w*.6]),k));c.fillStyle=`rgba(255,238,214,${hi})`;c.fill();trace(c,G.strip(p,k));c.fillStyle=PAL[col]||col;c.fill()}c.restore()};
 // one silhouette from many overlapping shapes: rasterise, walk the edge, smooth
 const union=(list,{k=.5,sm:n0=3,step=3}={})=>{const L=list.map(sv),b=G.bbox(L.flat()),p=6,w=Math.ceil(b.w*k)+2*p,h=Math.ceil(b.h*k)+2*p,cv=createCanvas(w,h),x=cv.getContext('2d');x.setTransform(k,0,0,k,p-b.x*k,p-b.y*k);x.fillStyle='#fff';for(const s of L){trace(x,s);x.fill()}const d=x.getImageData(0,0,w,h).data,on=(X,Y)=>X>=0&&Y>=0&&X<w&&Y<h&&d[(Y*w+X)*4+3]>127;
  let sx=0,sy=0;out:for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++)if(on(X,Y)){sx=X;sy=Y;break out}const N=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];let X=sx,Y=sy,dir=0,o=[],g=0;do{o.push([X,Y]);let f=false;for(let i=0;i<8;i++){const q=(dir+6+i)%8,[a,c]=N[q];if(on(X+a,Y+c)){X+=a;Y+=c;dir=q;f=true;break}}if(!f)break}while((X!==sx||Y!==sy)&&++g<60000);
  let q=o.filter((_,i)=>i%step===0).map(([a,c])=>[(a-p)/k+b.x,(c-p)/k+b.y]);for(let r=0;r<n0;r++)q=q.map((v,i)=>{const a=q[(i-1+q.length)%q.length],c=q[(i+1)%q.length];return[(a[0]+2*v[0]+c[0])/4,(a[1]+2*v[1]+c[1])/4]});return[q]};
 // local axes of a tooth on the stage
 const frame=(ox,oy,rot,s)=>{const c=Math.cos(rot*R)*s,q=Math.sin(rot*R)*s,j=(x,y)=>[ox+x*c-y*q,oy+x*q+y*c];return{ox,oy,rot,s,j,J:d=>sv(d).map(p=>p.map(([x,y])=>j(x,y))),JL:L=>L.map(p=>p.map(([x,y])=>j(x,y))),inv:(X,Y)=>{const dx=X-ox,dy=Y-oy;return[(dx*c+dy*q)/s/s,(-dx*q+dy*c)/s/s]}}};
 // moving water: p = points, wf(u) = width; k = how much of the line is there
 const rib=(p,wf)=>{const n=p.length,a=[],b=[];for(let i=0;i<n;i++){const q=p[Math.max(0,i-1)],r=p[Math.min(n-1,i+1)],d=Math.hypot(r[0]-q[0],r[1]-q[1])||1,h=wf(i/(n-1))/2,nx=-(r[1]-q[1])/d*h,ny=(r[0]-q[0])/d*h;a.push([p[i][0]+nx,p[i][1]+ny]);b.unshift([p[i][0]-nx,p[i][1]-ny])}return[[...a,...b]]};
 const water=(c,p,wf,t,o={})=>{const n=p.length;if(n<3)return;M.cut(c,rib(p,u=>wf(u)*(1+.06*Math.sin(u*15-t*11))),{color:o.c1||'#6fa4ee',to:o.c2||'#3f74cf',lift:o.lift??9,rough:0,rim:1.1,tex:.25});M.cut(c,rib(p,u=>wf(u)*.62*(1+.1*Math.sin(u*19-t*13))),{color:'#a9cffb',to:'#6ea3ec',lift:3,rough:0,rim:.8,tex:.2});
  c.save();trace(c,rib(p,u=>wf(u)*.98));c.clip();const sp=o.sp??1.5,cnt=o.n||20;for(let i=0;i<cnt;i++){const u=((i*.618+t*sp*(.8+(i%4)*.11))%1.25)-.2,off=((i*.379)%1-.5)*.8,len=.2+(i%3)*.09,q=[];for(let m=0;m<=9;m++){const v=u+m/9*len;if(v<0||v>1)continue;const z=v*(n-1),a=Math.floor(z),e=p[Math.min(n-1,a+1)],b=p[a],f=p[Math.max(0,a-2)],g=p[Math.min(n-1,a+3)],d=Math.hypot(g[0]-f[0],g[1]-f[1])||1,w=wf(v)*off;q.push([lerp(b[0],e[0],z-a)-(g[1]-f[1])/d*w,lerp(b[1],e[1],z-a)+(g[0]-f[0])/d*w])}if(q.length<3)continue;const W0=i%4?3.4:4.6;trace(c,rib(q,h=>W0*Math.pow(Math.sin(Math.PI*clamp(h*.94+.03)),.7)));c.fillStyle=i%4?'rgba(244,250,255,.82)':'rgba(44,94,190,.55)';c.fill()}c.restore()};

 // contour steps between two outlines, seen from one middle point
 const radii=(shape,cx,cy,n=120)=>{const p=sv(shape)[0],o=[];for(let i=0;i<n;i++){const a=i/n*TAU,u=Math.cos(a),v=Math.sin(a);let b=0;for(let k=0;k<p.length;k++){const[x1,y1]=p[k],[x2,y2]=p[(k+1)%p.length],ex=x2-x1,ey=y2-y1,d=u*ey-v*ex;if(Math.abs(d)<1e-9)continue;const t=((x1-cx)*ey-(y1-cy)*ex)/d,s=((x1-cx)*v-(y1-cy)*u)/d;if(t>0&&s>=0&&s<=1&&t>b)b=t}o.push(b)}return o};
 const steps=(outer,inner,cx,cy,list)=>{const A=radii(outer,cx,cy),Z=radii(inner,cx,cy);return list.map(k=>[A.map((r,i)=>{const a=i/A.length*TAU,q=lerp(Z[i],r,k);return[cx+Math.cos(a)*q,cy+Math.sin(a)*q]})])};

 // ---------- syringe and glove ----------
 // lies along x: hub at 0, flange at L. p is the left face of the stopper, the plunger that decides everything
 const syringe=({L=240,h=46,a,b,label,p0=50,ls=46,lx=26,nums=true,seed=1,drawn=0,ly}={})=>{const g=S.group(),q={L,h},rod=L+12;
  q.back=S.paper(G.rrect(0,-h,L+4,2*h,12),{color:'#27386b',to:'#121b3d',a:.8,lift:22,thick:3,plies:0,seed:seed+1});
  q.rod=S.group({x:p0});
  q.wet=S.dyn((c,t,n)=>{const p=q.rod.get('x',t),lv=n.get('m',t);if(lv<=.01||p<5)return;c.save();c.beginPath();c.roundRect(5,-h+6,Math.max(1,p-3),2*h-12,6);c.clip();const top=lerp(h-6,-h+6,lv),wob=lv<.97?3.2:0;c.beginPath();c.moveTo(0,h);for(let x=0;x<=p+4;x+=8)c.lineTo(x,top+Math.sin(x*.045+t*5)*wob+Math.sin(x*.11-t*7)*wob*.5);c.lineTo(p+4,h);c.closePath();const gr=c.createLinearGradient(0,-h,0,h);gr.addColorStop(0,mix(a,'#ffffff',.35));gr.addColorStop(.45,a);gr.addColorStop(1,b);c.fillStyle=gr;c.fill();c.strokeStyle='rgba(255,252,232,.85)';c.lineWidth=2.4;if(lv<.97)c.stroke();for(let i=0;i<9;i++){const u=(t*.28*(.6+i%3*.3)+i*.37)%1,x=8+((i*61.7)%1+((i*37)%97)/97)*Math.max(10,p-20),y=lerp(h-10,top+6,u);bead(c,x%Math.max(12,p),y,2.4+i%4,.75*Math.sin(u*Math.PI))}c.restore()},{m:1-drawn});
  q.rod.add(S.paper(G.rect(20,-12,rod-18,24),{color:'#eef2f7',to:'#97a7bf',lift:12,thick:3,plies:0,paint:c=>{c.fillStyle='rgba(20,30,66,.35)';c.fillRect(20,-2,rod,4);c.fillStyle='rgba(255,255,255,.7)';c.fillRect(20,-9,rod,3)}}),
   S.paper(G.rrect(rod-2,-h*1.02,20,h*2.04,8),{color:'#f6f9fd',to:'#a9b9d0',lift:16,thick:5,plies:0}),
   S.paper(`M0 ${-h+7} L10 ${-h+5} L13 ${-h+12} L20 ${-h+12} L23 ${-h+5} L33 ${-h+7} L36 ${-h+16} L36 ${h-16} L33 ${h-7} L23 ${h-5} L20 ${h-12} L13 ${h-12} L10 ${h-5} L0 ${h-7}Z`,{color:'#3a4469',to:'#0f1530',lift:8,thick:2,plies:0,paint:c=>{c.fillStyle='rgba(190,205,240,.45)';c.fillRect(4,-h+8,3,2*h-16);c.fillRect(26,-h+8,3,2*h-16)}}));
  q.glass=S.paper(G.add(G.rrect(-2,-h-3,L+8,2*h+6,14),G.rrect(5,-h+5,L-6,2*h-10,8)),{color:'#f2f7fe',to:'#9db3d3',lift:6,thick:3,plies:0,seed:seed+2});
  q.shine=S.dyn(c=>{const g1=c.createLinearGradient(0,-h,0,h);g1.addColorStop(0,'rgba(255,255,255,.16)');g1.addColorStop(.5,'rgba(255,255,255,.02)');g1.addColorStop(1,'rgba(4,8,30,.28)');c.fillStyle=g1;c.beginPath();c.roundRect(4,-h+4,L-4,2*h-8,8);c.fill();c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.roundRect(16,-h+11,L-40,h*.15,4);c.fill();c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.roundRect(24,h-17,L*.42,5,3);c.fill();c.fillStyle='#17224a';const n=Math.round(L/16);for(let i=1;i<n;i++){const X=6+i*(L-18)/n;c.globalAlpha=.85;c.fillRect(X,h-6-(i%5?9:18),i%5?2:3,i%5?9:18)}if(nums){c.font=font(Math.round(h*.36),700);c.textAlign='center';for(let i=1;i*5<n;i++){c.fillStyle='rgba(240,246,255,.92)';c.fillText(String(i),6+i*5*(L-18)/n,h-28)}}});
  q.flange=S.paper(G.rrect(L-4,-h*1.62,20,h*3.24,9),{color:'#f6f9fd',to:'#9fb1cc',lift:16,thick:5,plies:0});
  q.hub=S.paper(`M-44 -9 L-34 -12 L-28 ${-h*.46} L-6 ${-h*.5} L4 ${-h*.62} L4 ${h*.62} L-6 ${h*.5} L-28 ${h*.46} L-34 12 L-44 9Z`,{color:'#7f97cf',to:'#2c3f7d',lift:12,thick:4,plies:0,paint:c=>{for(let i=0;i<5;i++){c.fillStyle='rgba(8,14,44,.45)';c.fillRect(-26+i*5.4,-h,2,2*h);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-24+i*5.4,-h,1.6,2*h)}}});
  g.add(q.back,q.wet,q.rod,q.shine,q.glass,q.hub,q.flange);
  if(label){const w=measure(label,ls,700)+30,y=ly??(-h+9+ls*.66);q.label=S.paper(G.rrect(lx,y-ls*.64,w,ls*1.28,7),{color:'#fffaf0',to:'#e9dfc8',lift:5,thick:1,plies:0,paint:c=>{type(c,label,lx+w/2,y+ls*.36,ls,'night')}});g.add(q.label)}
  g.parts=q;q.ride=[];
  // move the plunger; everything that rides on it follows
  g.push=(t,p,d=.5,e='io')=>{const x0=q.rod.get('x',t);q.rod.to(t,{x:p},d,e);for(const[n,k]of q.ride)n.to(t,{x:'+='+(p-x0)*k},d,e);return g};
  return g};
 const glovePaint=(pts,w0,w1,joints=[],o={})=>c=>{const p=pts.length>2?G.smooth(pts,false)[0]:pts,n=p.length,N=i=>{const q=p[Math.max(0,i-1)],r=p[Math.min(n-1,i+1)],d=Math.hypot(r[0]-q[0],r[1]-q[1])||1;return[-(r[1]-q[1])/d,(r[0]-q[0])/d]},side=o.side??1,off=k=>p.map((q,i)=>{const m=N(i),w=lerp(w0,w1,i/(n-1))*k*side;return[q[0]+m[0]*w,q[1]+m[1]*w]});
  ink(c,[off(-.40)],'#1c1450',w0*.3,.18);ink(c,[off(-.46)],'#1c1450',w0*.16,.25);ink(c,[off(.22)],'#ffffff',w0*.24,.10);ink(c,[off(.27)],'#ffffff',w0*.10,.22);
  for(const[u,k]of joints){const i=Math.round(u*(n-1)),m=N(i),w=lerp(w0,w1,u)*.5,t=[m[1],-m[0]];for(const d of[-1,0,1]){const cx=p[i][0]+t[0]*d*7,cy=p[i][1]+t[1]*d*7,L=[];for(let z=-1;z<=1.01;z+=.2){const b=(1-z*z)*5*(k||1);L.push([cx+m[0]*w*z*.82+t[0]*b,cy+m[1]*w*z*.82+t[1]*b])}ink(c,[L],'#251a63',2.6,.5);ink(c,[L.map(([x,y])=>[x+1.4,y+2.2])],'#cfc8ff',1.8,.42)}}};
 const digit=(pts,w0,w1,joints,o={})=>S.paper(limb(pts,w0,w1,null,o.both),{color:V.glove,to:V.glove2,lift:o.lift??16,thick:5,plies:0,rough:.8,paint:glovePaint(pts,w0,w1,joints,o),...o});

 // ================= the jaw, cut down the midline. One diagonal: thumb, plunger, needle, canal, burst =================
 const JW=frame(381,904,38,.95),{j,J,JL}=JW,TL=38;
 const AP=j(0,304),NK=j(0,4);
 // tooth, two halves with the canal as the real gap between them. Lip side is +x
 const TF='M10 -224 C40 -212 62 -132 74 -70 C80 -38 80 -14 72 4 C76 66 66 152 38 232 C27 264 16 292 8 310 C7 290 9 250 12 200 C17 100 21 0 21 -60 C17 -120 6 -180 2 -226 C4 -229 7 -228 10 -224Z',
  TG='M-41 -120 C-50 -98 -58 -76 -68 -56 C-78 -38 -78 -16 -72 2 C-72 120 -50 228 -22 296 C-17 306 -12 312 -7 312 C-8 290 -12 250 -16 200 C-24 100 -32 0 -34 -56 C-35 -84 -37 -104 -41 -120Z';
 const toothPaint=({J,JL})=>c=>{c.save();
  // dentin, then its tubules in a gentle S from the canal to the surface
  const L1=[],L2=[];for(let i=0;i<74;i++){const y=-170+i*6.6,k=clamp((y+60)/360),w=lerp(76,14,k*k),x0=lerp(20,8,k),d=lerp(-16,26,k);L1.push([[x0,y],[lerp(x0,w,.35),y+d*.18-3],[lerp(x0,w,.7),y+d*.7+2],[w,y+d]]);L2.push([[-x0-10,y],[lerp(-x0-10,-w,.35),y+d*.18-3],[lerp(-x0-10,-w,.7),y+d*.7+2],[-w,y+d]])}
  ink(c,JL([...L1,...L2]),'#7a4a1c',1.1,.42);ink(c,JL([...L1,...L2].map(p=>p.map(([x,y])=>[x,y+2.2]))),'#fff3d0',1,.45);
  // cementum on the root, enamel on the crown
  M.cut(c,J('M72 0 C78 66 68 152 40 232 C28 266 14 298 4 314 L0 306 C12 290 22 262 32 230 C58 152 66 66 62 6Z'),{color:'#c99a5c',to:'#a87840',lift:2,rim:.8});M.cut(c,J('M-74 0 C-74 120 -52 228 -24 298 L-12 312 L-6 306 C-14 296 -20 284 -30 262 C-52 200 -64 110 -64 2Z'),{color:'#c99a5c',to:'#a87840',lift:2,rim:.8});
  M.cut(c,J('M-6 -236 L14 -236 C46 -212 68 -132 80 -70 C86 -38 84 -10 74 8 C70 4 66 -8 62 -26 C54 -72 40 -130 14 -190 C8 -200 2 -206 -4 -204Z'),{color:'#fffdf4',to:'#e6d6b4',lift:6,rim:1.3,paint:q=>{const A=[];for(let i=0;i<34;i++){const y=-214+i*6.6;A.push([[-6,y+10],[34,y-2],[86,y+16]])}ink(q,JL(A),'#b99a62',1,.32);ink(q,JL(A.map(p=>p.map(([x,y])=>[x,y+2]))),'#ffffff',1.1,.6)}});
  M.cut(c,J('M-46 -124 C-54 -100 -64 -78 -76 -58 C-86 -38 -84 -12 -74 6 C-68 0 -66 -12 -66 -24 C-64 -42 -54 -58 -46 -78 C-40 -94 -38 -108 -38 -122Z'),{color:'#fffaf0',to:'#dfcda6',lift:5,rim:1.2});
  // wall of the canal turned to the light
  ink(c,JL([[[21,-60],[21,0],[17,100],[12,200],[9,300]]]),'#5a3312',7,.4);ink(c,JL([[[-34,-56],[-32,0],[-24,100],[-16,200],[-9,300]]]),'#fff0c4',5,.6);c.restore()};

 const jaw=(o={})=>{const g=S.group({px:540,py:960}),q={},P=(s,k)=>{const n=S.paper(s,k);g.add(n);return n};
  // rubber dam behind the cut, pleated toward the neck of the tooth
  q.dam=P(full(430,1500),{color:'#26377f',to:V.dam2,z:-520,rough:0,plies:0,lift:0,rim:0,shadow:0,paint:c=>{const r=rng(8),st=[];let u=0;while(u<1){const w=.018+r()*.03;st.push([u,w]);u+=w}const cg=c.createConicGradient(-2.2,NK[0],NK[1]);for(const[u0,w]of st){const z=v=>clamp(v);cg.addColorStop(z(u0),'#101844');cg.addColorStop(z(u0+w*.16),mix('#4a62bf','#2c3f8f',r()*.8));cg.addColorStop(z(u0+w*.62),'#26367d');cg.addColorStop(z(u0+w*.98),'#141d52')}c.fillStyle=cg;c.fillRect(-160,420,1400,1100);
    const L=[];for(const[u0]of st){const a=-2.2+u0*TAU;L.push([[NK[0]+Math.cos(a)*70,NK[1]+Math.sin(a)*70],[NK[0]+Math.cos(a)*1300,NK[1]+Math.sin(a)*1300]])}ink(c,L,'#0a1036',3,.55);ink(c,L.map(p=>p.map(([x,y])=>[x+2,y+3])),'#8ea4f0',1.6,.5);
    haze(c,640,690,520,'#8fa8ff',.26,300);vig(c,470,900,360,980,.72,'#060a22')}});
  // tongue under the dam
  q.tongue=P(J('M-118 -46 C-120 -86 -150 -126 -200 -150 C-300 -196 -430 -216 -640 -220 L-700 420 L-300 420 C-250 330 -214 250 -196 180 C-178 120 -150 70 -128 24 C-118 0 -116 -22 -118 -46Z'),{color:'#c65f68',to:'#6d2036',lift:24,thick:6,z:-200,paint:c=>{const r=rng(5);M.plies(c,J('M-118 -46 C-120 -86 -150 -126 -200 -150 C-300 -196 -430 -216 -640 -220 L-700 420 L-300 420 C-250 330 -214 250 -196 180 C-178 120 -150 70 -128 24 C-118 0 -116 -22 -118 -46Z'),{n:3,step:13,color:'#b9515d',to:'#a23f50',lift:5});
    for(let i=0;i<26;i++){const x=-134-i*17-r()*6,y=-84-Math.min(122,i*13)+Math.pow(i/9,2)*4;M.cut(c,G.blob(...j(x,y+16),5+r()*3,8+r()*4,{seed:i+2}),{color:'#e59a97',to:'#b9565f',lift:3,rim:.8})}
    const L=[];for(let i=0;i<15;i++)L.push([[-236,330],[-250-i*16,150-i*10],[-250-i*30,-60-i*6+(i>9?20:0)]]);M.lines(c,JL(L).map(p=>G.smooth(p,false)[0]),{color:'#5a1628',w:7,a:.45,taper:.5,emboss:.22})}});
  // floor of the mouth and its muscles, cut across
  P(J('M-96 30 C-120 90 -150 150 -196 196 C-260 220 -360 210 -470 200 L-560 900 L-120 900 L-150 300Z'),{color:'#b34a55',to:'#6a1d31',lift:16,thick:5,z:-60,paint:c=>{const L=[];for(let i=0;i<11;i++)L.push([[-196,352+i*13],[-300,318+i*20],[-520,280+i*30]]);M.lines(c,JL(L).map(p=>G.smooth(p,false)[0]),{color:'#4f1222',w:8,a:.55,emboss:.25});const r=rng(4);for(let i=0;i<16;i++)M.cut(c,G.blob(...j(-196-r()*110,226+r()*56),13+r()*6,11+r()*5,{seed:i+1}),{color:'#f0b9a0',to:'#c97e6c',lift:3})}});
  // bone: ivory plates outside, red marrow between the struts
  const BO='M-80 30 C-92 20 -106 26 -112 46 C-126 120 -152 220 -174 300 C-190 350 -216 372 -210 404 C-200 430 -196 470 -206 540 C-220 640 -180 760 -60 800 L160 790 C230 740 236 600 214 500 C196 420 150 350 132 270 C118 200 112 120 104 46 C102 28 92 22 82 30 C90 110 80 182 52 252 C36 296 14 330 0 332 C-18 330 -32 308 -44 276 C-70 204 -88 112 -80 30Z';
  q.bone=P(J(BO),{color:V.ivory,to:'#d3ab6c',lift:20,thick:6,plies:0,paint:c=>{
    const core=J('M-98 60 C-112 130 -136 230 -158 306 C-172 350 -194 376 -192 408 C-182 440 -178 480 -186 540 C-196 640 -160 730 -50 772 L140 762 C206 720 212 600 192 506 C172 430 130 356 114 276 C102 210 98 130 94 70 C98 130 88 196 62 262 C44 312 20 346 0 348 C-26 346 -42 316 -54 282 C-80 210 -100 130 -98 60Z');
    M.hole(c,core,{color:'#edc98c',to:'#c99350',depth:7});
        M.trabecle(c,core,{seed:23,pitch:50,open:.9,strut:.25,mid:'#a4503a',mid2:'#7a2c28',deep:'#521420',keep:p=>{const[x,y]=JW.inv(...p),hw=lerp(84,34,clamp(y/300));return !(y<352&&Math.abs(x+3)<hw+30)}});
    const F=[];for(let k=0;k<3;k++)F.push([[98+k*3,60],[106+k*3,150],[124+k*3,262],[150+k*4,350],[196+k*3,440]],[[-104-k*3,62],[-122-k*3,150],[-160-k*3,296]]);ink(c,JL(F).map(p=>G.smooth(p,false)[0]),'#b98a4c',1.4,.5)}});
  // lip and chin: skin, fat, the ring muscle cut across, chin muscle fanning from the bone
  const LP='M112 104 C102 60 112 10 122 -30 C130 -80 150 -140 200 -164 C262 -186 350 -160 396 -96 C430 -46 440 0 424 60 C410 110 380 150 372 200 C366 250 400 300 430 360 C470 440 480 560 460 700 L200 800 L150 420 L130 270 C118 210 116 150 112 104Z';
  q.lip=P(J(LP),{color:V.skin,to:V.skin2,lift:26,thick:7,plies:0,z:30,paint:c=>{
    const inner='M106 100 C98 60 108 10 120 -30 C130 -76 152 -126 200 -146 C258 -164 334 -142 376 -86 C408 -44 416 0 402 54 C388 104 358 146 350 200 C344 256 376 306 406 366 C444 446 452 560 434 690 L190 790 L120 270Z';
    M.cut(c,J(inner),{color:'#e8b27c',to:'#b5743f',lift:5,rim:1.4});
    // fat under the skin
    const r=rng(23);for(let i=0;i<150;i++){const u=r(),y=lerp(-60,560,u),e=G.svg(inner)[0].filter(p=>p[0]>300&&Math.abs(p[1]-y)<9)[0];if(!e)continue;const X=e[0]-8-r()*34,s=8+r()*7;M.cut(c,G.blob(...j(X,y),s,s*.86,{seed:i+1,amp:.1}),{color:'#f6cf86',to:'#d29a4c',lift:2.4,rim:.9})}
    const mus='M104 96 C96 60 108 14 122 -22 C134 -66 156 -108 200 -124 C250 -138 312 -118 346 -72 C370 -36 374 2 362 50 C348 104 318 146 310 206 C306 260 336 316 362 376 C392 450 400 560 380 690 L190 790 L116 270Z';
    M.cut(c,J(mus),{color:V.flesh,to:V.flesh2,lift:6,rim:1.5});M.cut(c,J('M200 -164 C262 -186 350 -160 396 -96 C424 -56 434 -10 426 40 C410 0 392 -40 366 -72 C324 -120 262 -140 196 -130 C166 -124 146 -100 132 -66 C142 -110 160 -148 200 -164Z'),{color:'#c4545b',to:'#9c3543',lift:4,rim:1.2});
    // ring muscle, bundles cut across along a hook
    const hk=G.smooth([[162,70],[178,10],[210,-50],[260,-82],[304,-60],[326,-10],[318,50],[290,110],[274,170]],false)[0];for(let i=4;i<hk.length;i+=5)for(const d of[-1,0,1]){const a=hk[i-3],b=hk[Math.min(hk.length-1,i+3)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=hk[i][0]-(b[1]-a[1])/L*d*17+(r()-.5)*4,y=hk[i][1]+(b[0]-a[0])/L*d*17+(r()-.5)*4;M.cut(c,G.blob(...j(x,y),9.5+r()*3,7.5+r()*2,{seed:i+d+3,amp:.12}),{color:'#a83846',to:'#6c1a2c',lift:2.6,rim:1})}
    // chin muscle
    const F=[];for(let i=0;i<17;i++){const u=i/16;F.push([[lerp(118,150,u),lerp(196,330,u)],[lerp(200,226,u),lerp(196,390,u)],[lerp(312,356,u),lerp(214,520,u)]])}M.lines(c,JL(F).map(p=>G.smooth(p,false)[0]),{color:'#7a2033',w:10,a:.6,taper:.35,emboss:.3});
    // small glands behind the inner lining, an artery and a nerve
    for(let i=0;i<20;i++){const y=-70+i*9,x=lerp(140,122,clamp((y+70)/160))+6+r()*12;M.cut(c,G.blob(...j(x,y),6+r()*3,6+r()*2.4,{seed:i+40}),{color:'#ffd9c8',to:'#dd9a8e',lift:2,rim:.8})}
    M.cut(c,G.ellipse(...j(206,96),15),{color:'#e2494c',to:'#a3202c',lift:4});M.hole(c,G.ellipse(...j(206,96),7),{color:'#4a0c18',depth:3});M.cut(c,G.ellipse(...j(238,124),11),{color:'#ffe08a',to:'#d9a03c',lift:3});
    ink(c,JL([[[106,96],[100,60],[110,10],[122,-30],[134,-80],[156,-124],[200,-148]]]).map(p=>G.smooth(p,false)[0]),'#ffc9c0',7,.75)}});
  // gum on both sides of the neck
  P(J('M70 -32 C90 -36 106 0 112 44 C116 80 118 104 112 126 C102 134 96 104 92 72 C88 42 84 22 74 10Z'),{color:'gum',to:'#a9485a',lift:9,thick:4,plies:0});P(J('M-70 -34 C-90 -38 -112 0 -122 50 C-134 120 -152 176 -172 226 C-184 238 -196 226 -188 204 C-166 150 -140 86 -112 38 C-98 20 -84 14 -74 10Z'),{color:'gum',to:'#a9485a',lift:9,thick:4,plies:0});
  // dark ligament space behind the root, then the far wall of the canal
  q.bed=S.paper(J('M-92 24 C-94 126 -70 236 -40 306 C-26 340 -10 346 2 344 C22 340 44 292 58 246 C88 164 98 70 92 14Z'),{color:'#5a1a26',to:'#2c0d18',lift:0,thick:0,rim:0,shadow:0,plies:0,rough:.5});g.kids.splice(g.kids.indexOf(q.bone),0,q.bed);S.nodes=S.nodes.filter(n=>n!==q.bed);q.bed.parent=g;
  // ligament fibres across the gap
  P(J('M-80 14 C-80 126 -58 232 -30 302 C-20 326 -8 330 2 328 C18 324 34 282 48 242 C76 160 86 70 80 14 L74 14 C78 70 66 160 38 240 C26 276 14 310 4 312 L-10 312 C-20 306 -26 296 -32 280 C-54 220 -72 122 -72 14Z'),{color:'#5a1a26',lift:0,thick:0,rim:0,shadow:0,plies:0,rough:.3,paint:c=>{const L=[],K=[];for(let i=0;i<46;i++){const y=20+i*6.2,k=clamp(y/310),w=lerp(80,20,k*k);(i%3?L:K).push([[w-10,y],[w+9,y-7]],[[-w+10,y],[-w-9,y-7]])}ink(c,JL(L),'#e8a08a',2.2,.85);ink(c,JL(K),'#ffd8bc',1.6,.9)}});
  return g.parts=q,g};

 // ================= the hook, used twice: b1 asks, b5 answers =================
 const CAN=[[-9,-190],[-6,-120],[-6,-60],[-5,0],[-3.5,100],[-2,200],[-1,262],[0,306]],cw=y=>y<-56?lerp(40,56,clamp((y+190)/134)):y<100?lerp(56,42,(y+56)/156):y<250?lerp(42,22,(y-100)/150):lerp(22,13,clamp((y-250)/60));
 const canX=y=>{const a=CAN.findIndex(p=>p[1]>=y),b=Math.max(1,a<0?CAN.length-1:a),u=(y-CAN[b-1][1])/(CAN[b][1]-CAN[b-1][1]);return lerp(CAN[b-1][0],CAN[b][0],u)};
 const canOf=({j})=>(y0,y1,k=1)=>{const q=[];for(let i=0;i<=40;i++){const y=lerp(y0,y1,i/40);q.push([canX(y),y,cw(y)*k/2])}return[[...q.map(([x,y,w])=>j(x+w,y)),...q.reverse().map(([x,y,w])=>j(x-w,y))]]},canS=canOf(JW);
 // the violet hand. Everything is drawn around the syringe's own axis: hub 0,0; the thumb presses at tx
 const hand=(L,h,tx)=>{const f={};
  f.palm=S.paper(`M${tx+360} -300 L${tx+190} -262 C${tx+130} -210 ${tx+112} -120 ${tx+104} -30 C${tx+96} 60 ${tx+30} 120 ${tx+6} 210 C${tx-10} 300 ${tx+60} 380 ${tx+150} 420 L${tx+420} 460Z`,{color:'#5e52b4',to:'#231a55',lift:22,thick:6,plies:0,rough:1,paint:c=>{for(let i=0;i<8;i++)ink(c,G.smooth([[tx+70+i*5,60+i*40],[tx+130,86+i*40],[tx+260,60+i*52]],false),'#161042',3,.32);for(let i=0;i<8;i++)ink(c,G.smooth([[tx+70+i*5,64+i*40],[tx+130,90+i*40],[tx+260,64+i*52]],false),'#a59cf0',2,.25)}});
  f.pinky=digit([[tx+260,330],[tx+110,352],[tx+4,318],[tx-34,246]],96,66,[[.5,1],[.78,.8]]);
  f.ring=digit([[tx+270,232],[tx+110,262],[tx-10,236],[L+6,170]],104,72,[[.45,1],[.75,.8]]);
  f.thumb=digit([[tx+330,-60],[tx+170,-52],[tx+52,-8]],128,98,[[.62,1.4]]);
  f.index=digit([[tx+290,-206],[tx+120,-196],[L+30,-160],[L-44,-78]],102,70,[[.42,1.2],[.72,1]]);
  f.middle=digit([[tx+290,130],[tx+120,166],[L+30,150],[L-52,78]],106,72,[[.42,1.2],[.72,1]]);
  return f};
 const hook=(o={})=>{const g=jaw(),q=g.parts,P=(s,k)=>{const n=S.paper(s,k);g.add(n);return n};
  if(o.spill)g.add(o.spill);
  // far wall of the canal
  P(canS(-200,312,1.3),{color:'#8a5524',to:'#4c2612',lift:0,thick:0,rim:0,shadow:0,plies:0,rough:0,paint:c=>{const L=[];for(let i=0;i<40;i++){const y=-190+i*12.6;L.push([[-cw(y)*.5,y],[0,y+5],[cw(y)*.5,y]])}ink(c,JL(L),'#2c1208',1.4,.4);ink(c,JL([[[-14,-60],[-10,60],[-6,200],[-2,300]]]),'#e8b46a',5,.35)}});
  // liquid in the canal: m = how full
  q.liq=S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<=.01)return;const y0=lerp(306,-150,m),s=canS(y0,316,1.06);trace(c,s);const[a,b]=[j(0,y0),j(0,310)],gr=c.createLinearGradient(...a,...b);gr.addColorStop(0,'#ffe07a');gr.addColorStop(.5,'#f6c23e');gr.addColorStop(1,'#e89a22');c.fillStyle=gr;c.fill();c.save();c.clip();const ph=n.get('v',t)||0;for(let i=0;i<9;i++){const u=((i/9+ph)%1+1)%1,y=lerp(y0,316,u),x=canX(y)+(i%3-1)*cw(y)*.26;ink(c,JL([[[x,y-26],[x,y+26]]]),i%2?'#fff3b8':'#c97a16',i%2?4:3,.55*Math.sin(u*Math.PI))}c.restore()},{m:1});g.add(q.liq);
  // needle, side vented, stops short of the apex; bent once over the incisal edge
  const hx=o.hx??652,hy=o.hy??716,ha=(o.ha??15),A=ha*R,np=[...[[-3,212],[-4,120],[-6,0],[-8,-110],[-10,-196]].map(p=>j(...p)),...(o.np||[[524,694],[566,668]]),[hx-52*Math.cos(A),hy-52*Math.sin(A)-6],[hx-20*Math.cos(A),hy-20*Math.sin(A)]];
  q.needle=P(G.strip(np,u=>13+u*3),{color:'#f1f5fa',to:'#8c9cb4',lift:7,thick:3,plies:0,rough:0,paint:c=>{const s=G.smooth(np,false)[0];ink(c,[s.map(([x,y])=>[x+2.6,y+3.4])],'#44567a',4,.6);ink(c,[s.map(([x,y])=>[x-2.4,y-2.8])],'#ffffff',2.6,.95);const v=j(-3,196);c.fillStyle='#1b2547';c.beginPath();c.ellipse(v[0],v[1],3.4,9,TL*R,0,TAU);c.fill()}});
  P(J(TG),{color:'#e9c383',to:'#c08a48',lift:9,thick:5,plies:0,rough:.4,paint:toothPaint(JW)});
  P(J(TF),{color:'#f0cf93',to:'#c69150',lift:9,thick:5,plies:0,rough:.4,paint:toothPaint(JW)});
  const L=o.L??226,h=o.h??62,p0=o.p0??92,tx=p0+L+30;
  q.syr=syringe({L,h,a:V.na,b:V.na2,label:o.label??'NaOCl',p0,ls:o.ls??42,lx:20,seed:31,nums:false,...(o.syr||{})});
  const f=hand(L,h,tx);q.syr.add(f.palm,f.pinky,f.ring,f.thumb,f.index,f.middle);q.syr.parts.ride.push([f.thumb,1],[f.palm,.35]);q.hand=f;
  q.syr.set(-1e8,{x:hx,y:hy,rot:ha});g.add(q.syr);
  return g};
 // the burst under the apex. m = growth
 const spillOf=(dirs,o={})=>{const f=splat(dirs,o),[X,Y]=o.at||AP,far=dirs.filter(d=>d[1]>150);return S.dyn((c,t,n)=>{const g=n.get('m',t);if(g<=.02)return;const G0=g*(1+.012*Math.sin(t*3.1));
   wet(c,f(X,Y,G0,1.1),'#7c1a1e','#4a0d18',{lift:0,rim:.8});
   for(const[A,L0,W0,d,bd=0]of far){const L=(L0+W0*1.9)*G0*sm(d,d+.75,g),a=A*R+bd*R*Math.pow(clamp((L-84)/264),1.15),r=W0*.42*sm(.55,1,g);if(r>2){const x=X+Math.cos(a)*L,y=Y+Math.sin(a)*L;wet(c,G.blob(x,y,r+5,r+4,{seed:Math.round(A)+400}),'#5c1220','#3a0a16',{lift:0,rim:.6});wet(c,G.blob(x,y,r,r*.94,{seed:Math.round(A)+400}),'#ffcf52','#e2971f',{lift:4});bead(c,x-r*.2,y-r*.25,r*.34,.8)}}
   wet(c,f(X,Y,G0,1),'#d9861c','#a85a12',{lift:13,rim:1.6,sh:.6});
   wet(c,f(X-3,Y-4,G0,.84),'#f2b233','#d98f1c',{lift:8});
   wet(c,f(X-6,Y-8,G0,.64),'#ffd358','#efaa28',{lift:7});
   wet(c,f(X-9,Y-11,G0,.4),'#fff0a8','#ffd55c',{lift:5});
   for(let i=0;i<15;i++){const a=i*2.4+.4,r=(40+((i*53)%97)*1.15)*g*(1+.05*Math.sin(t*1.7+i));bead(c,X+Math.cos(a)*r*1.15,Y+Math.sin(a)*r*.8,(4+((i*29)%11))*Math.min(1,g),.9)}},{m:1})};
 // the hall is a page: it turns over to the left
 const turn=(grp,t,d=.42)=>{grp.px=-30;grp.to(t,{flip:88},d,'in');const sh=S.dyn((c,tt)=>{const u=clamp((tt-t)/d);if(u<=0)return;const gr=c.createLinearGradient(-60,0,1140,0);gr.addColorStop(0,`rgba(4,3,12,${.75*u})`);gr.addColorStop(.75,`rgba(4,3,12,${.35*u})`);gr.addColorStop(.97,`rgba(255,238,205,${.55*u})`);gr.addColorStop(1,`rgba(255,248,230,${.95*u})`);c.fillStyle=gr;c.fillRect(-160,420,1300,1100)});grp.add(sh);grp.hide(t+d);S.sfx(t,'slide',.7);return grp};

 // ================= b1. Hypochlorite just passed the apex. Rinse, or draw back? =================
 S.opts.frame=false;S.opts.backdrop=[2,3,1];S.opts.glowAt=[560,900];
 const DIRS=[[196,250,30,.0,-26],[160,250,24,.04,18],[128,230,38,.0,-20],[92,190,28,.1,24],[58,270,40,.02,-22],[22,240,28,.1,26],[-8,150,22,.2,10],[226,170,20,.15,-14]];
 {const sp=spillOf(DIRS,{rx:132,ry:100}),g=hook({spill:sp}),q=g.parts,s=q.syr,t0=at('b1','passed'),tr=at('b1','Rinse'),td=at('b1','draw'),te=at('b2','If');g.o.order=2;
  sp.set(-1e8,{m:.9});sp.to(.02,{m:.97},t0-.1,'sine').to(t0,{m:1.1},.42,'back').to(tr+.04,{m:1.2},.42,'soft').to(td+.05,{m:.92},.4,'io').to(td+.62,{m:1.02},.3,'sine');
  spray(g,t0+.02,{x:AP[0]-10,y:AP[1]+10,n:9,r:330,seed:5,a0:-70,a1:215,fall:170});
  // the light in the canal runs with the plunger
  q.liq.k.v=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];q.liq.to(0,{v:1.5},tr,'lin').to(tr,{v:2.3},.5,'out').to(td,{v:1.4},.55,'io');
  s.push(.02,80,t0-.1,'sine');s.push(tr-.03,46,.32,'back');s.push(td-.02,128,.4,'io');s.push(td+.5,104,.3,'sine');
  const f=q.hand;f.thumb.sway({rot:.7,y:2,period:2.3});for(const[k,p]of[['index',0],['middle',.2],['ring',.35],['pinky',.5]])f[k].sway({rot:.5,period:3.4,phase:p});
  s.to(tr-.12,{x:'-=9',y:'+=3'},.2,'io').to(tr+.1,{x:'+=9',y:'-=3'},.4,'spring').to(td,{x:'+=10',y:'+=2'},.3,'io').to(td+.4,{x:'-=10',y:'-=2'},.4,'sine');
  g.to(t0,{x:-6,y:7},.07,'out').to(t0+.07,{x:0,y:0},.5,'spring');
  // dive into the gold
  g.to(te-.42,{s:3.4,x:-(AP[0]-540)*3.4,y:-(AP[1]-960)*3.4+22},.56,'in');g.hide(te+.16);
  put(g,soft('M700 1500 C760 1330 900 1240 1180 1210 L1200 1560 L640 1560Z',{color:'#070a20',al:.8,blur:22}));
  S.sfx(.03,'drop',.5).sfx(t0,'thud',.7).sfx(tr,'slide',.55).sfx(td,'slide',.5).sfx(te-.4,'whoosh',.7)}
 S.coverAt=2.55;

 // ================= b2. The burst is the patient's iris =================
 const tH=at('b2','hurts'),tS=at('b2','stop'),tN=at('b2','76'),tP=at('b2','99%');
 {const te=at('b2','If'),g=S.group({px:540,py:985}),skin=(shape,o)=>S.paper(shape,{color:'#cf8f69',to:'#8e5038',lift:30,thick:8,plies:0,rough:.8,...o}),r=rng(12);
  const U=[[-150,1052],[20,1026],[70,1010],[150,930],[270,840],[400,786],[540,766],[690,780],[830,840],[940,916],[1012,976],[1064,994],[1230,1012]],Lw=[[-150,1030],[20,1010],[70,1006],[160,1090],[290,1158],[430,1194],[560,1200],[700,1182],[840,1128],[950,1046],[1012,972],[1070,950],[1230,930]],uS=G.smooth(U,false)[0],lS=G.smooth(Lw,false)[0];
  const ball=S.paper(G.ellipse(540,985,590,340),{color:'#fbf1e2',to:'#c9a592',lift:0,thick:0,rim:0,shadow:0,plies:0,rough:0,paint:c=>{haze(c,520,1000,460,'#ffffff',.7,280);haze(c,0,1010,360,'#b23c40',.75,280);haze(c,1080,980,360,'#b23c40',.7,280);for(let i=0;i<9;i++)M.vessels(c,{from:[40,960+i*16],dir:-24+i*7,len:170+r()*120,w:3.6+r()*2,depth:3,seed:20+i,color:'#c8403e',a:.7,lift:.8,side:.1});for(let i=0;i<9;i++)M.vessels(c,{from:[1040,930+i*16],dir:204-i*7,len:170+r()*120,w:3.6+r()*2,depth:3,seed:40+i,color:'#c8403e',a:.7,lift:.8,side:.1});M.cut(c,G.blob(66,1010,44,34,{seed:3}),{color:'#e88f8a',to:'#b95358',lift:5})}});
  // iris cut like the spill: same sheets, same order of golds
  const ray=(n,r0,r1,sd)=>{const q=rng(sd),o=[];for(let i=0;i<n;i++){const a=i/n*TAU,w=TAU/n;o.push([Math.cos(a)*(r0+q()*8),Math.sin(a)*(r0+q()*8)],[Math.cos(a+w*.5)*(r1-q()*(r1-r0)*.45),Math.sin(a+w*.5)*(r1-q()*(r1-r0)*.45)])}return G.smooth(o)};
  const ir=S.group({x:540,y:972}),disc0=S.paper(G.ellipse(0,0,228,228,120),{color:'#4d1c10',to:'#260b10',lift:3,thick:0,plies:0,rough:.4,shadow:0,px:0,py:0,paint:c=>{
    M.cut(c,G.ellipse(0,0,212,212,120),{color:'#9a4f12',to:'#6a300e',lift:3});const L1=[],L2=[],L3=[];for(let i=0;i<190;i++){const a=i/190*TAU+r()*.02,r0=84+r()*20,r1=196+r()*12,b=(r()-.5)*.06;const l=[[Math.cos(a)*r0,Math.sin(a)*r0],[Math.cos(a+b)*(r0+r1)/2,Math.sin(a+b)*(r0+r1)/2],[Math.cos(a)*r1,Math.sin(a)*r1]];[L1,L2,L3][i%3].push(l)}
    M.cut(c,ray(34,150,206,2),{color:'#d9861c',to:'#a85a12',lift:7});M.lines(c,L1,{color:'#7a3a0a',w:4,a:.55,taper:.5});M.cut(c,ray(27,122,186,5),{color:'#f2b233',to:'#d98f1c',lift:7});M.lines(c,L2,{color:'#8c4a0c',w:3,a:.6,taper:.4});M.lines(c,L3,{color:'#fff0b0',w:3,a:.75,taper:.6});M.cut(c,ray(22,98,150,8),{color:'#ffd358',to:'#efaa28',lift:6});M.cut(c,ray(18,84,116,11),{color:'#fff0a8',to:'#ffd55c',lift:5});haze(c,-70,120,190,'#fff2b8',.5)}});
  const pup=S.paper(G.ellipse(0,0,100,100,90),{color:'#0a0713',to:'#1c1030',lift:0,thick:0,rim:.6,plies:0,rough:.5,shadow:0,px:0,py:0});
  const lamp=S.dyn(c=>{c.save();c.rotate(-.2);c.globalAlpha*=.93;c.fillStyle='#fffdf4';for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]]){c.beginPath();c.moveTo(-132+x*52,-112+y*42+(x?0:9));c.quadraticCurveTo(-108+x*52,-122+y*42+(x?3:2),-86+x*52,-116+y*42+(x?6:0));c.lineTo(-88+x*52,-80+y*42+(x?6:0));c.quadraticCurveTo(-108+x*52,-84+y*42,-130+x*52,-76+y*42+(x?0:5));c.closePath();c.fill()}c.restore();c.globalAlpha*=.26;c.fillStyle='#fffdf4';c.beginPath();c.ellipse(98,108,58,20,-.7,0,TAU);c.fill()});
  ir.add(disc0,pup,lamp);pup.set(-1e8,{s:.62});pup.to(at('b2','suddenly'),{s:1.04},.45,'back').to(tH,{s:.72},.16,'out').to(tH+.3,{s:.86},.4,'spring');
  ir.to(te+.45,{x:556,y:966},.12,'out').to(te+.85,{x:530,y:978},.1,'out').to(at('b2','suddenly')-.03,{x:540,y:972},.1,'out');
  // lids with creases, pores and lashes; the lids do the acting
  const pores=(c,n,y0,y1,sd)=>{const q=rng(sd);for(let i=0;i<n;i++){const x=-140+q()*1360,y=lerp(y0,y1,q()),s=1+q()*2.1;c.fillStyle='rgba(74,28,18,.26)';c.beginPath();c.arc(x,y,s,0,TAU);c.fill();c.fillStyle='rgba(255,226,196,.26)';c.beginPath();c.arc(x+1,y+1.5,s*.8,0,TAU);c.fill()}};
  const up=S.group({px:540,py:985}),lo=S.group({px:540,py:985}),off=(L,d,k=1)=>L.map(([x,y],i)=>[540+(x-540)*k,y-d*Math.sin(clamp((x+150)/1380)*Math.PI)]);
  const upS=skin([[...uS,[1230,380],[-150,380]]],{paint:c=>{haze(c,430,640,620,'#ffd9b0',.42,240);haze(c,1050,560,420,'#4a1a18',.5,300);haze(c,30,900,300,'#6e2a24',.5,240);pores(c,900,470,980,3);
    M.cut(c,[[...uS.filter(p=>p[0]>40&&p[0]<1040),...off(uS.filter(p=>p[0]>40&&p[0]<1040),22).reverse()]],{color:'#eaa690',to:'#c56a5c',lift:4,rim:1.2});
    M.lines(c,[off(uS,72,.99).filter(p=>p[0]>70&&p[0]<1030),off(uS,96,.96).filter(p=>p[0]>170&&p[0]<960)],{color:'#5a2018',w:7,a:.6,emboss:.45,taper:.3});M.lines(c,[off(uS,128,.93).filter(p=>p[0]>260&&p[0]<900)],{color:'#6a2a20',w:4,a:.4,emboss:.3,taper:.4});
    // brow
    const H=[],q=rng(9);for(let i=0;i<170;i++){const u=i/170,x=130+u*800,y=686-Math.sin(u*2.5)*92+u*36+(q()-.5)*(64-u*34),a=(-78+u*66+(q()-.5)*16)*R,l=44+q()*26;H.push([[x,y],[x+Math.cos(a)*l*.5,y+Math.sin(a)*l*.5+2],[x+Math.cos(a)*l+6,y+Math.sin(a)*l+8]])}M.lines(c,H,{color:'#2a1210',w:7.5,a:.95,taper:true});M.lines(c,H.filter((_,i)=>i%4===0).map(l=>l.map(([x,y])=>[x-2,y-2])),{color:'#a0664a',w:2.4,a:.55,taper:true})}});
  const lashes=(L,x0,x1,n,l0,l1,dy,sd)=>{const q=rng(sd),A=[],P=L.filter(p=>p[0]>x0&&p[0]<x1);for(let i=0;i<n;i++){const u=(i+.3+q()*.4)/n,p=P[Math.min(P.length-1,Math.floor(u*P.length))],out=(u-.47)*2.2,l=lerp(l0,l1,Math.sin(Math.min(1,u*1.12)*Math.PI*.72))*(.82+q()*.34),cl=(Math.floor(u*n/3)%2?.12:-.12)*(i%3-1);A.push([[p[0],p[1]+dy*-3],[p[0]+(out*.62+cl)*l*.45,p[1]+dy*l*.2],[p[0]+(out*.86+cl)*l*.86,p[1]+dy*l*.58],[p[0]+(out*.88+cl*2)*l*1.02,p[1]+dy*l*.98]])}return A};
  const uL=lashes(uS,92,1000,58,62,150,-1,4),lL=lashes(lS,150,960,40,28,62,1,6);
  const sheetOf=(A,w,o)=>{const sh=[];for(const l of A)sh.push(G.strip(G.smooth(l,false)[0].filter((_,i)=>i%2===0),u=>w*(1-.86*u))[0]);const n=S.dyn(c=>{c.save();c.shadowColor='rgba(20,4,8,.55)';c.shadowBlur=7;c.shadowOffsetX=5;c.shadowOffsetY=9;c.fillStyle='#1b0c12';for(const s of sh){trace(c,[s]);c.fill()}c.restore();c.fillStyle='rgba(255,214,180,.22)';for(const s of sh.filter((_,i)=>i%2)){trace(c,[s.map(([x,y])=>[x-1.6,y-1])]);c.lineWidth=1;c.strokeStyle='rgba(255,220,190,.35)';c.stroke()}},o);return n};
  const upLash=sheetOf(uL,13),loLash=sheetOf(lL,7);
  up.add(upS,upLash);
  const loS=skin([[...lS,[1230,1540],[-150,1540]]],{lift:16,paint:c=>{haze(c,420,1330,560,'#ffcda0',.38,220);haze(c,1060,1240,420,'#4a1a18',.5,340);pores(c,800,1010,1520,7);const q=lS.filter(p=>p[0]>56&&p[0]<1020);M.cut(c,[[...q,...q.map(([x,y])=>[x,y+24*Math.sin(clamp((x-40)/1000)*Math.PI)+3]).reverse()]],{color:'#f0b09c',to:'#c86a5e',lift:4,rim:1.2});const d=(k,a)=>q.filter(p=>p[0]>120&&p[0]<960).map(([x,y])=>[x,y+k*Math.sin(clamp((x-60)/960)*Math.PI)+a]);M.lines(c,[d(64,8),d(96,18)],{color:'#5a2018',w:6,a:.5,emboss:.4,taper:.3});M.lines(c,[d(150,40)],{color:'#6a2a20',w:4,a:.4,emboss:.3,taper:.5})}});
  lo.add(loS,loLash);
  // folds of pain at the outer corner
  const FL=[];for(let i=0;i<6;i++){const a0=-34+i*15;FL.push([[1000,962+i*8],[1052,962+i*14+a0*.3],[1108,958+i*21+a0*.8],[1170,950+i*30+a0*1.3]])}for(let i=0;i<4;i++)FL.push([[96-i*30,628+i*10],[122-i*32,690+i*12],[116-i*36,760+i*14],[80-i*40,822+i*18]]);FL.push([[250,1262],[420,1310],[640,1322],[860,1280]],[[330,1330],[520,1366],[760,1350]]);
  const folds=S.dyn((c,t,n)=>{const a=n.get('m',t);if(a<.02)return;c.globalAlpha*=a;crease(c,FL,'#53191a',13,.75,.4)},{m:0});
  const tear=S.group({x:662,y:1196});tear.add(S.dyn((c,t,n)=>{},{}),S.paper('M0 -46 C10 -18 32 2 32 28 C32 50 18 62 0 62 C-18 62 -32 50 -32 28 C-32 2 -10 -18 0 -46Z',{color:'#dcecff',to:'#7fb0ec',lift:12,thick:3,plies:0,rough:.3,px:0,py:0,paint:c=>{haze(c,-8,20,40,'#ffffff',.8);c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(-12,18,6,14,.3,0,TAU);c.fill()}}));
  const trail=S.dyn((c,t)=>{const y=tear.get('y',t),h=y-1200;if(h<8||t>1e8)return;const gr=c.createLinearGradient(0,1200,0,y);gr.addColorStop(0,'rgba(220,238,255,.55)');gr.addColorStop(1,'rgba(190,220,255,.35)');c.strokeStyle=gr;c.lineWidth=26;c.lineCap='round';c.beginPath();c.moveTo(662,1202);c.lineTo(662,y);c.stroke();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=4;c.beginPath();c.moveTo(653,1206);c.lineTo(653,y-6);c.stroke()});
  g.add(ball,ir,lo,up,folds,trail,tear);
  up.set(-1e8,{y:0});up.to(te+.55,{y:120},.07,'in').to(te+.62,{y:0},.14,'out').to(at('b2','suddenly'),{y:-26},.2,'back').to(tH-.02,{y:112},.14,'out').to(tH+.2,{y:78},.5,'spring');
  lo.to(at('b2','suddenly'),{y:12},.2,'back').to(tH-.02,{y:-84},.14,'out').to(tH+.2,{y:-58},.5,'spring');
  folds.to(tH,{m:1},.14,'out');tear.from(tH+.02,{s:.05,y:1130},.26,'back');tear.to(tH+.3,{y:1300},.4,'in').to(tH+.7,{y:1420},.35,'lin');
  g.sway({x:3,y:3,period:3});g.to(tH,{x:-10,y:12,rot:-1.2},.1,'out').to(tH+.1,{x:0,y:4,rot:0},.6,'spring');
  g.to(te+.1,{s:1.05},tH-te,'sine');
  g.show(te-.2).hide(tN+.1);
  const rr=S.dyn(()=>{},{});rr.k.v=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];rr.to(te-.2,{v:1.35},.42,'in');
  iris(g,t=>disc(540,972,rr.get('v',t)*1000),4,{rim:'rgba(255,214,110,.9)',rimW:8});
  S.sfx(tH,'thud',.8).sfx(tH+.3,'drop',.6)}

 // ================= the patient's hand goes up; then 76 hands, 75 of them lit =================
 {const g=S.group({px:540,py:1500}),SK='#dda077',SK2='#9a5a40',PF=[[[-168,-300],[-200,-470],[-232,-600],[-254,-700]],[[-70,-330],[-92,-560],[-106,-700],[-114,-822]],[[30,-330],[34,-600],[36,-740],[36,-872]],[[126,-320],[156,-560],[176,-690],[190,-800]],[[96,-60],[206,-200],[288,-330],[346,-470],[362,-540]]],WF=[[104,70],[112,76],[116,80],[112,76],[168,92]];
  const palm='M-150 260 C-160 90 -164 -20 -186 -170 C-204 -280 -226 -350 -218 -420 C-206 -470 -120 -486 0 -488 C110 -488 186 -462 190 -400 C190 -340 196 -290 190 -230 C184 -150 158 -20 152 260Z',HS=union([palm,...PF.map((p,i)=>limb(p,...WF[i]))]),pal=G.svg(palm);
  const one=S.paper(HS,{color:SK,to:SK2,lift:30,thick:9,plies:0,rough:.7,paint:c=>{const q=rng(3);
    haze(c,-30,-330,300,'#ffd6aa',.5,250);haze(c,128,-226,150,'#ffdcb2',.8,220);haze(c,-140,-210,110,'#ffd6ae',.65,230);haze(c,24,-240,110,'#8a3c28',.34,170);for(const x of[-164,-62,40,142])haze(c,x,-436,62,'#ffe0bc',.7,48);haze(c,170,-40,150,'#7a3020',.3,260);
    PF.forEach((P,i)=>{const p=G.smooth(P,false)[0],n=p.length,m=u=>{const k=clamp(Math.round(u*(n-1)),1,n-2),a=p[k-1],b=p[k+1],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{x:p[k][0],y:p[k][1],tx:(b[0]-a[0])/d,ty:(b[1]-a[1])/d,w:lerp(...WF[i],u)}},T=i===4;
     ink(c,[p.slice(Math.round(n*(T?.42:.3))).map((v,k,A)=>{const e=m((k+n-A.length)/(n-1));return[v[0]-e.ty*e.w*.42,v[1]+e.tx*e.w*.42]})],'#6e2c1e',14,.22);
     for(const[u,k]of T?[[.6,1],[.9,.9]]:[[.46,.95],[.70,.9],[.94,.82]]){const e=m(u);haze(c,e.x-6,e.y,e.w*.6*k,'#ffdcb4',.75,e.w*.78*k)}{const e=m(.985);haze(c,e.x,e.y,e.w*.75,'#e0705e',.45)}
     for(const u of T?[.66]:[.335,.575,.815]){const e=m(u);for(const d of[-6,6])crease(c,[[[-.45,0],[0,.10],[.45,0]].map(([v,h])=>[e.x-e.ty*e.w*v+e.tx*(d+h*e.w),e.y+e.tx*e.w*v+e.ty*(d+h*e.w)])],'#7a3a2c',7,.75,.35)}
     const e=m(.945),L=[];for(let k=1;k<8;k++){const v=[];for(let z=0;z<=20;z++){const a=-.35+z/20*(Math.PI+.7);v.push([e.x+Math.cos(a)*k*e.w*.05,e.y-Math.sin(a)*k*e.w*.068+e.w*.1])}L.push(v)}ink(c,L,'#8a4a36',2,.5)});
    // webs between the fingers, the ball of the thumb, the lines of the hand
    for(const[x,y]of[[-122,-462],[-18,-486],[90,-478]])haze(c,x,y+26,40,'#6e2c1e',.5,46);ink(c,[G.smooth([[186,-300],[120,-296],[52,-232],[20,-130],[26,-20]],false)[0]],'#7a3020',26,.16);
    crease(c,[[[204,-372],[120,-368],[20,-342],[-60,-296],[-108,-246]],[[-204,-368],[-110,-346],[10,-372],[86,-414],[108,-462]],[[196,-356],[100,-310],[36,-232],[14,-140],[20,-46]],[[-38,-280],[-52,-196],[-58,-106]]],'#73331f',14,.78,.42);crease(c,[[[-146,-8],[0,10],[150,-12]],[[-146,24],[0,40],[150,20]],[[84,-280],[122,-262],[160,-222]],[[72,-226],[116,-198],[152,-156]],[[-182,-290],[-162,-250],[-154,-198]]],'#73331f',8,.6,.35);
    for(let i=0;i<420;i++){c.fillStyle='rgba(110,48,34,.18)';c.beginPath();c.arc(-260+q()*640,-880+q()*960,1+q()*1.6,0,TAU);c.fill()}}});
  const cuff=S.paper('M-230 90 C-120 64 120 64 230 90 L250 420 L-250 420Z',{color:'#8fb8ee',to:'#36589e',lift:26,thick:8,plies:0,paint:c=>{crease(c,[[[-190,130],[-170,240],[-196,380]],[[-90,120],[-70,250],[-100,390]],[[40,118],[60,240],[30,390]],[[150,124],[140,260],[170,390]]],'#20386e',16,.55,.35);M.cut(c,'M-236 84 C-120 58 120 58 236 84 L236 128 C120 104 -120 104 -236 128Z',{color:'#b8d3f8',to:'#6d94d6',lift:6})}});
  const h=S.group({x:530,y:1422,px:0,py:0});h.add(one,cuff);g.add(h);g.o.order=5.5;
  // up on "stop", held, then it joins the others
  g.show(tS-.24);h.from(tS-.24,{y:2450,rot:9},.27,'out');h.to(tS+.03,{rot:-1.6},.09,'out').to(tS+.12,{rot:0},.5,'spring');
  h.to(tN-.16,{s:.128,x:571,y:1330},.5,'io');cuff.to(tN-.1,{a:0},.2,'lin');h.exit(tN+.3,{a:0},.1,'lin');g.hide(tN+.42);
  S.sfx(tS-.24,'whoosh',.8).sfx(tS,'thud',1)}

 // four rows of raised hands: 22 + 20 + 18 + 16 = 76
 {const c0=pic(tN-.3,null,{order:5}),HP='M-33 150 L-32 26 C-42 4 -52 -26 -53 -58 L-71 -104 C-77 -121 -58 -129 -50 -114 L-37 -80 L-45 -141 C-46 -159 -26 -161 -23 -145 L-13 -88 L-13 -158 C-13 -176 8 -176 9 -158 L11 -88 L26 -144 C31 -160 50 -154 46 -138 L35 -74 L35 -48 L57 -74 C69 -87 83 -73 74 -58 L45 -10 C39 2 33 12 32 26 L33 150Z',FI='M-33 150 L-32 20 C-46 6 -52 -20 -46 -44 C-42 -66 -30 -70 -22 -66 C-16 -76 -2 -76 4 -67 C12 -75 26 -72 28 -62 C42 -62 48 -46 46 -26 C46 -6 38 8 32 22 L33 150Z';
  const tones=[['#f0c4a0','#b97c5a'],['#d79a72','#94563c'],['#a96c49','#643420'],['#f4d0b2','#c08c6a'],['#87502f','#4a2414'],['#c08256','#7c452a']];
  const lit=(a,b,p)=>S.paper(p||HP,{color:a,to:b,lift:9,thick:4,plies:0,rough:.6,res:1,paint:c=>{haze(c,-20,-90,90,'#fff0c0',.5);crease(c,[[[40,-52],[10,-46],[-14,-30],[-24,-8]],[[-46,-52],[-20,-44],[6,-56],[16,-74]],[[34,-44],[10,-22],[4,10]]],'#5a2416',5,.55,.3);crease(c,[[[-12,-124],[-2,-121],[8,-124]],[[-42,-112],[-32,-110],[-24,-114]],[[20,-112],[28,-110],[38,-114]]],'#5a2416',3.4,.5,.3)}}),dim=p=>S.paper(p||HP,{color:'#5a6896',to:'#1f284e',lift:9,thick:4,plies:0,rough:.6,res:1,paint:c=>{haze(c,-30,-110,80,'#aebbe6',.4)}});
  const sets=[lit(...tones[0]),lit(...tones[1]),lit(...tones[2]),lit(...tones[3]),lit(...tones[4]),lit(...tones[5])],D0=dim(),FD=dim(FI);for(const n of[...sets,D0,FD])S.nodes=S.nodes.filter(x=>x!==n);
  // hall: dark curtain, a warm beam, a ledge in front of every row
  put(c0,S.paper(full(430,1500),{color:'#3a1330',to:'#12081f',z:-400,lift:0,rim:0,shadow:0,plies:0,rough:0,paint:c=>{const q=rng(6);for(let x=-140;x<1240;){const w=44+q()*46,gr=c.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'#260b22');gr.addColorStop(.3,'#6b2347');gr.addColorStop(.55,'#4a1738');gr.addColorStop(1,'#1c0819');c.fillStyle=gr;c.beginPath();c.moveTo(x,420);c.lineTo(x+w,420);c.lineTo(x+w+10,1500);c.lineTo(x-6,1500);c.fill();x+=w}haze(c,540,820,640,'#ffb35e',.34,430);vig(c,540,900,380,960,.72,'#0a0414')}}));
  let bs;const beam=put(c0,S.dyn((c,t,n)=>{if(!bs){bs=createCanvas(260,500);const x=bs.getContext('2d');x.filter='blur(9px)';const gr=x.createLinearGradient(0,0,0,500);gr.addColorStop(0,'rgba(255,224,150,.85)');gr.addColorStop(.7,'rgba(255,206,120,.26)');gr.addColorStop(1,'rgba(255,206,120,0)');x.fillStyle=gr;x.beginPath();x.moveTo(108,-30);x.lineTo(152,-30);x.lineTo(228,520);x.lineTo(32,520);x.fill()}c.globalCompositeOperation='screen';const x=n.get('m',t)*1080;c.transform(1,0,(x-540)/1000,1,540,430);c.drawImage(bs,-260,0,520,1000)},{m:.5}));
  const rows=[[22,1008,.60,1.0],[20,1112,.70,1.01],[18,1232,.80,1.02],[16,1362,.92,1.03]],H0=[];let id=0;const q=rng(31);
  rows.forEach(([n,y,s,sp],ri)=>{for(let i=0;i<n;i++)H0.push({ri,id:id++,x:540+(i-(n-1)/2)*(1080/n)*sp+(q()-.5)*7,y:y+(q()-.5)*20,s:s*(.93+q()*.14),rot:(q()-.5)*13,k:Math.floor(q()*6),fl:q()>.5?-1:1,ph:q()*TAU,d:q()})});
  const down=H0.filter(h=>h.ri===3)[11],one=H0.filter(h=>h.ri===3).sort((a,b)=>Math.abs(a.x-571)-Math.abs(b.x-571))[0];
  const count=H0.length;if(count!==76)throw Error('hands '+count);
  const drawHand=(c,n,h,x,y,s,rot,fl,a=1)=>{const m=n.bake();c.save();c.translate(x,y);c.rotate(rot*R);c.scale(s*fl,s);c.globalAlpha*=a;const sh=m.sh[1];c.save();c.globalAlpha*=.6;c.drawImage(sh.c,m.x-sh.p+7*fl,m.y-sh.p+13,sh.w,sh.h);c.restore();c.drawImage(m.face,m.x,m.y,m.w,m.h);c.restore()};
  rows.forEach(([n,y,s],ri)=>{const row=H0.filter(h=>h.ri===ri).sort((a,b)=>(a===down)-(b===down));
   put(c0,S.dyn((c,t)=>{for(const h of row){const tu=tN-.12+(3-ri)*.13+Math.abs(h.x-560)/1080*.42+h.d*.1,isD=h===down,u=E.back(clamp((t-tu)/.42)),b=E.spring(clamp((t-tP-Math.abs(h.x-540)/1600-(3-ri)*.05)/.7)),l=isD?0:clamp((t-tP-Math.abs(h.x-540)/1600-(3-ri)*.05)/.16);if(t<tu)continue;const sweep=Math.exp(-Math.pow((h.x-beam.get('m',t)*1080)/130,2))*(t<tP?1:0)*(t>tN+1.2?1:0),yy=h.y+(1-u)*190+(isD?-34:0)-(isD?0:b*24)-sweep*12+Math.sin(t*2.1+h.ph)*2.5,rot=h.rot+Math.sin(t*1.7+h.ph)*2.2;
     if(l<1)drawHand(c,isD?FD:D0,h,h.x,yy,h.s*(isD?1.12:1),rot,h.fl);const L=Math.max(l,isD?sweep*.0:sweep*.75);if(L>.01)drawHand(c,sets[h.k],h,h.x,yy,h.s,rot,h.fl,L)}}));
   put(c0,S.paper(G.hill(y+66*s+18,{amp:7,seed:ri+3,waves:3}).map(p=>p.map(([x,yy])=>[x,Math.min(yy,1540)])),{color:['#3a1836','#2f1330','#240e28','#190a1f'][ri],to:'#0c0514',lift:18,thick:5,plies:0,rough:1,paint:c=>{haze(c,540,y+60,520,'#a8486a',.35,60)}}))});
  beam.to(at('b2','in')-.1,{m:.06},.45,'io').to(at('b2','2024')-.02,{m:.96},at('b2','review')-at('b2','2024')+.75,'sine').to(tP-.12,{m:.5},.3,'io');
  // the figure hangs over the crowd: the count turns into the share
  put(c0,S.dyn(c=>haze(c,540,730,520,'#0c0416',.62,250)));
  const cnt=put(c0,S.text('76',{x:540,y:716,size:270,color:'#eef2ff',to:'#9aa8d6',lift:22,thick:9,edge:'#2a3564',paint:c=>M.foil(c,-20,-20,900,420,{a:.5,angle:-38})})),clab=put(c0,S.tag('accidents',{x:540,y:884,size:44,color:'#c3cdec',ink:'night',lift:12}));
  cnt.from(tN,{y:280},.34,'back');clab.from(at('b2','accidents')-.05,{s:.2,a:0},.34,'back');cnt.exit(tP-.16,{fold:88},.14,'in');clab.exit(tP-.16,{a:0,s:.5},.12,'in');
  const num=put(c0,S.text('99%',{x:540,y:716,size:296,color:'#ffdf80',to:'#e0911c',lift:28,thick:11,edge:'#7c410f',paint:c=>M.foil(c,-20,-20,980,460,{a:.7,angle:-38})})),lab=put(c0,S.tag('had pain within 24 h',{x:540,y:892,size:46,color:'enamel',ink:'night',lift:14}));
  num.from(tP-.03,{fold:-88},.16,'out');num.to(tP+.14,{s:1.07},.08,'out').to(tP+.22,{s:1},.5,'spring');lab.from(at('b2','caused')-.1,{s:.2,a:0},.36,'back');
  c0.to(tP+.02,{y:9},.06,'out').to(tP+.08,{y:0},.45,'spring');
  S.sfx(tN-.1,'whoosh',.5).sfx(tN+.2,'pop',.5).sfx(tP,'thud',1).sfx(at('b2','caused'),'tap',.5);turn(c0,at('b3','Rinse')-.4)}

 // ================= a tooth standing upright in its bone, used where the canal has to be read =================
 // T = frame; returns the group with .water(m) in the canal
 const upright=(T,o={})=>{const g=S.group(),q={},P=(s,k)=>{const n=S.paper(s,k);g.add(n);return n},{J,JL,j}=T,cs=canOf(T);
  P(J('M-92 24 C-94 126 -70 236 -40 306 C-26 340 -10 346 2 344 C22 340 44 292 58 246 C88 164 98 70 92 14Z'),{color:'#4a1420',to:'#240a14',lift:0,thick:0,rim:0,shadow:0,plies:0,rough:.4,paint:c=>{const L=[],K1=[];for(let i=0;i<46;i++){const y=20+i*6.2,k=clamp(y/310),w=lerp(80,20,k*k);(i%3?L:K1).push([[w-10,y],[w+12,y-7]],[[-w+10,y],[-w-12,y-7]])}ink(c,JL(L),'#e8a08a',2.2,.85);ink(c,JL(K1),'#ffd8bc',1.6,.9)}});
  P(cs(-200,312,1.3),{color:'#7c4a20',to:'#3c1c10',lift:0,thick:0,rim:0,shadow:0,plies:0,rough:0});
  q.liq=S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<=.01)return;const y1=lerp(-190,o.stop??304,m),s=cs(-196,y1,1.08),a=j(0,-190),b=j(0,y1);trace(c,s);const gr=c.createLinearGradient(...a,...b);gr.addColorStop(0,'#8fbdf8');gr.addColorStop(1,'#4f8be4');c.fillStyle=gr;c.fill();c.save();c.clip();const f=n.get('v',t)||0;for(let i=0;i<11;i++){const u=((i/11+f)%1+1)%1,y=lerp(-196,y1,u),x=canX(y)+(i%3-1)*cw(y)*.27;ink(c,JL([[[x,y-30],[x,y+30]]]),i%3?'#eef7ff':'#2f62c0',i%3?4:3,.8*Math.sin(u*Math.PI))}c.restore();const e=[];for(let i=0;i<=10;i++){const x=canX(y1)+(i/5-1)*cw(y1)*.54;e.push([x,y1+Math.sin(i/10*Math.PI)*3+Math.sin(t*9+i)*1.2])}ink(c,JL([e]),'#ffffff',4.5,.95)},{m:0});g.add(q.liq);
  P(J(TG),{color:'#e9c383',to:'#c08a48',lift:9,thick:5,plies:0,rough:.4,paint:toothPaint(T)});P(J(TF),{color:'#f0cf93',to:'#c69150',lift:9,thick:5,plies:0,rough:.4,paint:toothPaint(T)});
  g.parts=q;return g};

 // ================= b3. Two papers say rinse: two volumes as the walls of a gorge =================
 const t26=at('b4','2026');
 {const t0=at('b3','Rinse'),t14=at('b3','2014'),tg=at('b3','guidance'),t25=at('b3','2025'),tA=at('b3','agrees'),g=pic(t0-.42,t26+.1,{order:4.9}),T=frame(540,972,0,.86),q0=rng(14);
  // library behind, light in the gorge
  put(g,S.paper(full(560,1500),{color:'#0e1a38',to:'#060b1c',z:-420,lift:0,rim:0,shadow:0,plies:0,rough:0,paint:c=>{const col=['#5b2230','#243a6e','#3a2a5c','#6a4a22','#1d4a55','#7a3328','#2b3350'];for(let r=0;r<4;r++){const y0=520+r*176;let x=250;while(x<830){const w=16+q0()*26,h=108+q0()*44,k=col[Math.floor(q0()*7)];M.cut(c,G.rect(x,y0+160-h,w,h),{color:mix(k,'#ffd79a',.14),to:mix(k,'#04060f',.35),lift:3,rim:.7,rough:.4,tex:.4});c.fillStyle='rgba(242,197,102,.75)';c.fillRect(x+3,y0+160-h+14,w-6,2.4);c.fillRect(x+3,y0+160-h+20,w-6,1.4);c.fillRect(x+3,y0+140,w-6,2.4);x+=w+1.6;if(q0()<.08)x+=16}M.cut(c,G.rect(200,y0+160,680,15),{color:'#5a3a20',to:'#2c1a10',lift:6})}haze(c,540,720,330,'#ffdc9c',.85,400);vig(c,540,800,240,760,.75,'#040818')}}));
  // volumes: cover, page block like a fluted cliff, back board. side -1 = left
  const volume=(d,year,c1,c2,fo)=>{const v=S.group({px:540+d*330,py:1100}),X=x=>540+d*x;
   const mir=(pts)=>[pts.map(([x,y])=>[X(x),y])];
   v.add(S.paper(mir([[62,664],[84,660],[86,1240],[62,1240]]),{color:c1,to:c2,lift:14,thick:4,plies:0}),
    S.paper(mir([[80,676],[214,640],[214,1240],[80,1240]]),{color:'#f1e2c2',to:'#a98a5e',lift:12,thick:3,plies:0,rough:.5,paint:c=>{const r=rng(5+d);for(let i=0;i<58;i++){const u=i/57,x=lerp(80,214,u),k=r();ink(c,[[[X(x),lerp(676,640,u)],[X(x+r()*2),1240]]],k>.8?'#5f4322':k>.45?'#9c7c4c':'#fff8e4',k>.8?2.6:1.5,k>.8?.6:.7)}haze(c,X(80),900,130,'#3a2410',.55,420);haze(c,X(214),760,90,'#fff3cc',.6,260)}}),
    S.paper(mir([[206,628],[640,560],[640,1260],[206,1260]]),{color:c1,to:c2,lift:30,thick:9,plies:0,rough:.8,paint:c=>{
      M.lines(c,mir([[232,660],[236,1250]]).map(p=>p),{color:'#12060c',w:7,a:.5,emboss:.35});M.lines(c,mir([[246,658],[250,1250]]),{color:'#12060c',w:4,a:.4,emboss:.3});
      const fr=(a,w)=>{ink(c,mir([[262+a,690+a*.6],[620,634+a*.6]]),fo,w,.95);ink(c,mir([[262+a,690+a*.6],[266+a,1240]]),fo,w,.95)};fr(0,5);fr(14,2.4);
      const L=G.tf(G.svg('M0 -40 C-10 -48 -26 -48 -33 -36 C-40 -22 -34 -4 -30 8 C-27 24 -24 48 -14 48 C-6 48 -8 22 0 22 C8 22 6 48 14 48 C24 48 27 24 30 8 C34 -4 40 -22 33 -36 C26 -48 10 -48 0 -40Z'),{x:X(388),y:972,rot:d*7,s:1.02});M.cut(c,L,{color:fo,to:mix(fo,'#7a4310',.55),lift:3});
      // leather
      const r=rng(9+d);for(let i=0;i<900;i++){const x=206+r()*434,y=570+r()*690;c.fillStyle=r()>.5?'rgba(255,230,210,.07)':'rgba(0,0,0,.13)';c.beginPath();c.ellipse(X(x),y,2+r()*4,1.4+r()*2,r()*3,0,TAU);c.fill()}haze(c,X(330),720,300,'#ffd9a4',.26,260);haze(c,X(620),1050,380,'#04040c',.5,420)}}));
   const yr=S.text(year,{x:X(374),y:812,size:132,color:'#ffe193',to:'#d78f1f',lift:7,thick:5,edge:'#6b350c',rot:d*7,paint:c=>M.foil(c,-10,-10,500,240,{a:.8,angle:-40})});v.add(yr);v.year=yr;return v};
  const VL=volume(-1,'2014','#8c2338','#3a0c1c','#f2c25e'),VR=volume(1,'2025','#17606a','#062a34','#f2c25e');g.add(VL,VR);
  // water leaves the pages and leaps into the crown
  const ST=(d,ts)=>{const X=x=>540+d*x,ty=T.j(0,-205)[1],A=G.smooth([[X(212),560],[X(172),616],[X(112),660]],false)[0],K1=[];for(let i=1;i<=26;i++){const u=i/26;K1.push([X(lerp(112,5,1-Math.pow(1-u,1.3))),660+34*u+(ty-692)*Math.pow(u,1.9)])}const p=[...A,...K1],N=p.length,th=[-1,1].map(e=>p.map(([x,y],i)=>[x+d*e*(16+9*Math.sin(i*.4+e)),y+e*3+(e>0?9:-6)*Math.sin(i/N*3)]));return S.dyn((c,t,n)=>{const k=clamp((t-ts)/.4);if(k<=0)return;const e=Math.max(4,Math.round(k*N)),b=n.get('m',t);for(const q of th)M.cut(c,rib(q.slice(0,e),u=>7*b*(1+.4*Math.sin(u*22-t*14))),{color:'#a9cffb',to:'#5f97e6',lift:5,rough:0,rim:.6,tex:.2});water(c,p.slice(0,e),u=>lerp(62,34,Math.pow(u,.7))*b,t,{n:22,sp:1.25});
    if(k>=1){haze(c,X(4),ty+6,60*b,'#ffffff',.55,34);for(let i=0;i<12;i++){const u=(t*1.5+i*.27)%1,a=-Math.PI*(.1+.8*((i*.618)%1)),l=30+(i%4)*17;bead(c,X(4)+Math.cos(a)*l*u*1.7,ty+Math.sin(a)*l*u*1.9+110*u*u,(4+i%4)*(1-u*.5),.95*(1-u))}}},{m:1})};
  const sL=ST(-1,t0-.2),sR=ST(1,at('b3','systematic'));g.add(sL,sR);
  // the jaw is the floor of the gorge
  put(g,S.paper(G.rect(440,1006,200,420),{color:'#4a1420',to:'#240a14',lift:0,thick:0,rim:0,shadow:0,plies:0,rough:0}));
  const ridge=[[-150,1120],[60,1082],[260,1030],[410,992],[482,974]],rR=ridge.map(([x,y])=>[1080-x,y]).reverse();
  put(g,S.paper([[...G.smooth(ridge,false)[0],[482,1060],[440,1500],[-150,1500]]],{color:'gum',to:'#8d3a4c',lift:22,thick:7,plies:0}),S.paper([[...G.smooth(rR,false)[0],[1230,1500],[640,1500],[598,1060]]],{color:'gum',to:'#8d3a4c',lift:22,thick:7,plies:0}));
  const br=[[-150,1176],[80,1136],[280,1084],[424,1046],[T.j(-84,0)[0],1034]],bl=G.smooth(br,false)[0],brr=bl.map(([x,y])=>[1080-x,y]).reverse(),sock=[[-84,72],[-78,140],[-52,244],[-24,312],[0,336],[18,328],[42,272],[74,160],[84,72]].map(p=>T.j(...p));
  const bs=[[...bl,...G.smooth(sock,false)[0],...brr,[1230,1520],[-150,1520]]];
  put(g,S.paper(bs,{color:'#f0d6a2',to:'#b98a4c',lift:12,thick:6,plies:0,paint:c=>{const x0=[[...bl.map(([x,y])=>[x,y+20]),...G.smooth(sock,false)[0].map(([x,y])=>[x+(x<540?-16:16),y+14]),...brr.map(([x,y])=>[x,y+20]),[1230,1520],[-150,1520]]];M.hole(c,x0,{color:'#e6bf80',to:'#bb8142',depth:6});M.trabecle(c,x0,{seed:41,pitch:62,open:.92,strut:.24,mid:'#a4503a',mid2:'#7a2c28',deep:'#521420',keep:([x,y])=>Math.hypot((x-540)/1.0,(y-1170)/2.0)>104});vig(c,540,1190,240,720,.62,'#0a0616')}}));
  // the spill waits below, untouched by the rinse
  const sp=spillOf([[180,170,24,0,-18],[150,120,24,0,16],[90,64,26,0,0],[30,130,26,0,20],[0,180,24,0,-14],[62,90,22,0,10],[118,92,22,0,-10]],{rx:112,ry:50,at:[541,1284],sd:9});sp.set(-1e8,{m:1});sp.to(at('b3','British'),{m:1.1},.18,'out').to(at('b3','British')+.18,{m:1},.7,'spring');g.add(sp);
  const tt=upright(T);g.add(tt);tt.parts.liq.set(-1e8,{m:0,v:0});tt.parts.liq.k.v=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];tt.parts.liq.to(t0+.12,{m:1},tg-t0,'sine').to(t0,{v:4.5},t26-t0,'lin');
  // splash and mist at the crown
  put(g,S.glow({x:540,y:792,r:200,color:'pale',a:0})).to(t0+.1,{a:.34},.4,'out').to(tA,{a:.55},.2,'out').to(tA+.3,{a:.36},.6,'sine');
  // moves
  g.set(-1e8,{s:1.04});g.to(t0-.4,{s:1},t26-t0+.4,'sine');
  VL.year.to(t14,{s:1.1},.12,'out').to(t14+.12,{s:1},.5,'spring');
  VR.from(t25-.2,{x:640,rot:10},.34,'out');VR.to(t25+.16,{x:-8},.07,'out').to(t25+.23,{x:0},.4,'spring');VL.to(t25+.14,{x:-7},.08,'out').to(t25+.22,{x:0},.5,'spring');
  for(const n of[sL,sR])n.to(tA,{m:1.32},.2,'out').to(tA+.25,{m:1.08},.6,'sine');
  put(g,soft('M-160 1240 C20 1200 150 1290 190 1500 L-160 1560Z',{color:'#060814',al:.85,blur:24}),soft('M1240 1180 C1100 1200 960 1300 930 1500 L1240 1560Z',{color:'#060814',al:.85,blur:24}));
  S.sfx(t0-.4,'slide',.6).sfx(t0,'drop',.5).sfx(t14,'tick',.5).sfx(t25+.1,'thud',.8).sfx(tA,'drop',.5)}

 // ================= b4. A third volume closes over the stage; through its window, the foramen =================
 const tCa=at('b4','catch'),tSa=at('b4','saline'),tRe=at('b4','reaches'),tPu=at('b4','push'),tPg=at('b4','pushing'),tDr=at('b4','drive'),tDe=at('b4','deeper');
 {const WX=540,WY=1096,WR=196,tDive=tCa+.16,b=pic(t26-.36,tSa+.12,{order:7,px:WX,py:WY});
  const cover=S.paper(G.add(G.rect(-90,500,1260,1040),G.ellipse(WX,WY,WR,WR,110)),{color:'#6a2147',to:'#210a26',lift:34,thick:12,plies:0,rough:.7,paint:c=>{const r=rng(77);
    // tooled leather, double gold rule, corner fans
    for(let i=0;i<2200;i++){const x=-90+r()*1260,y=500+r()*1040;c.fillStyle=r()>.5?'rgba(255,220,220,.06)':'rgba(0,0,0,.15)';c.beginPath();c.ellipse(x,y,2+r()*5,1.4+r()*2.4,r()*3,0,TAU);c.fill()}
    haze(c,360,680,560,'#ffb98a',.3,360);vig(c,540,980,420,900,.6,'#0a0312');
    const gold=(L,w)=>{c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=4;c.shadowOffsetX=1.5;c.shadowOffsetY=2.5;ink(c,L,'#e9b54c',w,.95);c.restore();ink(c,L.map(p=>p.map(([x,y])=>[x-1,y-1.2])),'#fff0bf',w*.35,.8)};
    gold([[[44,640],[1036,640],[1036,1500]],[[44,640],[44,1500]]],6);gold([[[62,658],[1018,658],[1018,1500]],[[62,658],[62,1500]]],2.4);
    for(const[x,y,a0]of[[62,658,0],[1018,658,90]])for(let i=0;i<9;i++){const a=(a0+6+i*9.75)*R,l=132-Math.abs(i-4)*9;M.cut(c,G.strip([[x+Math.cos(a)*18,y+Math.sin(a)*18],[x+Math.cos(a)*l*.6,y+Math.sin(a)*l*.6],[x+Math.cos(a)*l,y+Math.sin(a)*l]],u=>3+15*Math.sin(u*Math.PI*.92)),{color:'#f2c866',to:'#b97a22',lift:2.6,rim:.8})}
    // rays of the root tooled round the window
    for(let i=0;i<72;i++){const a=i/72*TAU,l=i%6?26:52;M.cut(c,G.strip([[WX+Math.cos(a)*(WR+52),WY+Math.sin(a)*(WR+52)],[WX+Math.cos(a)*(WR+52+l*.5),WY+Math.sin(a)*(WR+52+l*.5)],[WX+Math.cos(a)*(WR+52+l),WY+Math.sin(a)*(WR+52+l)]],u=>i%6?5*(1-u*.7):11*Math.sin(u*2.6+.4)),{color:'#e9b54c',to:'#a96c1c',lift:1.6,rim:.6,rough:.2})}}});
  const ring=S.group({x:WX,y:WY});ring.add(S.paper(G.add(G.ellipse(0,0,WR+40,WR+40,120),G.ellipse(0,0,WR-4,WR-4,110)),{color:'#f7d27c',to:'#a8691b',lift:20,thick:7,plies:0,rough:.3,px:0,py:0,paint:c=>{M.foil(c,-WR-50,-WR-50,2*WR+100,2*WR+100,{a:.8,angle:-40});for(let i=0;i<8;i++){const a=i/8*TAU+.2,x=Math.cos(a)*(WR+19),y=Math.sin(a)*(WR+19);M.cut(c,G.ellipse(x,y,12,12,20),{color:'#fff0c0',to:'#c98a2c',lift:4});ink(c,[[[x-7*Math.cos(a+.8),y-7*Math.sin(a+.8)],[x+7*Math.cos(a+.8),y+7*Math.sin(a+.8)]]],'#5a330c',3,.8)}for(let i=0;i<120;i++){const a=i/120*TAU;ink(c,[[[Math.cos(a)*(WR+33),Math.sin(a)*(WR+33)],[Math.cos(a)*(WR+39),Math.sin(a)*(WR+39)]]],'#6b3f10',2,.6)}}}));
  const yr=S.text('2026',{x:540,y:758,size:204,color:'#ffe193',to:'#d78f1f',lift:12,thick:8,edge:'#5a2a0a',paint:c=>M.foil(c,-10,-10,700,300,{a:.85,angle:-40})});
  const glass=S.dyn(c=>{const gr=c.createLinearGradient(-WR,-WR,WR,WR);gr.addColorStop(0,'rgba(255,255,255,.34)');gr.addColorStop(.36,'rgba(255,255,255,.05)');gr.addColorStop(.4,'rgba(255,255,255,.2)');gr.addColorStop(.52,'rgba(255,255,255,.03)');gr.addColorStop(1,'rgba(10,8,30,.3)');c.fillStyle=gr;c.beginPath();c.arc(0,0,WR,0,TAU);c.fill()},{x:WX,y:WY});
  b.add(cover,glass,ring,yr);
  b.from(t26-.36,{y:-1130,rot:-3},.36,'in');b.to(t26+.02,{y:16,s:1.02},.07,'out').to(t26+.09,{y:0,s:1},.5,'spring');
  yr.to(at('b4','scoping'),{s:1.05},.14,'out').to(at('b4','scoping')+.14,{s:1},.5,'spring');
  ring.to(at('b4','sees'),{rot:62},.42,'back');
  b.to(tDive,{s:6.4},tSa-tDive+.06,'in');glass.exit(tDive,{a:0},.3,'lin');
  S.sfx(t26,'thud',1).sfx(at('b4','sees'),'tick',.6).sfx(tDive+.3,'whoosh',.8);

  // ---- inside the window. Real openings in the bone: marrow below, gold runs under the struts
  const F=pic(t26-.4,at('b5','draw')+.02,{px:540,py:960}),AY=838,AS=1.32,cv0=.12,ax=y=>cv0*150*Math.pow(clamp((y+400)/570,0,1.2),2.3),hw=y=>200*Math.pow(Math.max(0,1-Math.pow(clamp((y+400)/572),2.7)),.6),A2=(x,y)=>[540+x*AS,AY+y*AS];
  const deck=S.group({px:540,py:960});F.add(deck);
  deck.add(S.paper(G.rect(-150,440,1380,1400),{color:'#7d2233',to:'#33101f',z:-60,lift:0,rim:0,shadow:0,plies:0,rough:0,paint:c=>{const r=rng(4);haze(c,540,1100,520,'#d8554c',.55,520);for(let i=0;i<420;i++){const x=-140+r()*1360,y=460+r()*1360,s=6+r()*15;M.cut(c,G.blob(x,y,s,s*.86,{seed:i+1,amp:.1}),{color:r()>.62?'#f0b05e':r()>.4?'#b23440':'#8c2234',to:r()>.5?'#8a3a2a':'#5a1424',lift:3,rim:.7})}for(let i=0;i<9;i++)M.vessels(c,{from:[r()*1080,560+r()*1100],dir:r()*360,len:300,w:13,depth:4,seed:60+i,color:i%2?'#d8443f':'#4a62b4',lift:4})}}));
  // back lattice, finer and darker
  const lat=(seed,p,strut,x0,y0,w,h,keep)=>M.cells(x0,y0,w,h,p,seed,{strut,jit:.95,keep}).map(q=>q.q);
  const rootDist=(x,y)=>{const u=(x-540)/AS,v=(y-AY)/AS;return Math.abs(u-ax(v))-(v<172?hw(v):0)+(v>172?Math.max(0,v-172)*1.0:0)};
  deck.add(S.paper([G.rect(-150,440,1380,1400)[0],...lat(91,86,18,-150,440,1380,1400)],{color:'#a3683a',to:'#5d3220',z:-34,lift:16,thick:6,plies:0,rough:.5,paint:c=>{haze(c,540,1080,460,'#ffcf8a',.4,420)}}));
  // liquids
  const GX=A2(...[ax(172)+26,176]);
  const f1=splat([[92,350,46,0,10],[62,280,40,.05,-20],[124,270,40,.03,22],[24,290,34,.12,16],[158,280,34,.1,-16],[-4,200,26,.2,-10],[186,200,26,.2,12],[78,460,32,.1,-14],[106,440,32,.14,12]],{rx:128,ry:84,sd:21,n:260}),f2=splat([[90,170,40,0,8],[48,150,30,.06,-18],[136,150,30,.03,18],[8,150,26,.12,10],[172,150,26,.1,-10],[70,236,26,.3,-12],[112,226,26,.3,12]],{rx:96,ry:52,sd:33,n:220});
  const sheets=(c,f,X,Y,g,cr=1.12)=>{wet(c,f(X,Y,g,cr),'#6d141f','#3c0a16',{lift:0,rim:.6});wet(c,f(X,Y,g,1),'#e8952a','#b8640f',{lift:12,rim:1.6,sh:.6});wet(c,f(X-3,Y-4,g,.84),'#fbc03a','#e59a20',{lift:8});wet(c,f(X-6,Y-8,g,.62),'#ffdb68','#f6b52e',{lift:6})};
  const flush=S.dyn((c,t,n)=>{const a=n.get('m',t);if(a<.01)return;c.globalCompositeOperation='multiply';haze(c,GX[0],GX[1]+170,600,'#e0303a',a,520)},{m:0});deck.add(flush);
  const gold=S.dyn((c,t,n)=>{const g=n.get('m',t);if(g<.02)return;sheets(c,f1,GX[0],GX[1]+30+g*24,g*(1+.01*Math.sin(t*4)));for(let i=0;i<16;i++){const a=i*2.4+.4,r=(90+((i*53)%97)*2.1)*g;bead(c,GX[0]+Math.cos(a)*r*1.2,GX[1]+60*g+Math.sin(a)*r*.95,(5+((i*29)%12))*Math.min(1,g+.2),.85)}},{m:.42});deck.add(gold);
  // front lattice
  deck.add(S.paper([G.rect(-150,440,1380,1400)[0],...lat(33,142,22,-150,440,1380,1400,([x,y])=>rootDist(x,y)>70)],{color:'#f6e0b2',to:'#c1904f',lift:26,thick:9,plies:0,rough:.8,z:0,paint:c=>{haze(c,430,900,620,'#fff6dc',.5,520);vig(c,540,1080,430,1000,.6,'#1a0812')}}));
  // socket wall and ligament round the root
  const ol=d=>{const L=[],Q=[];for(let y=-400;y<=172;y+=y>120?4:10){L.push([ax(y)-hw(y),y]);Q.unshift([ax(y)+hw(y),y])}return G.offset(G.smooth([...L,...Q].filter((_,i)=>i%2===0)),d).map(p=>p.map(q=>A2(...q)))},cp=Math.sign(G.offset([[[0,0],[10,0],[10,10],[0,10]]],1)[0][0][0])<0?1:-1;
  deck.add(S.paper(ol(66),{color:'#d9b070',to:'#a97a40',lift:16,thick:5,plies:0,rough:.7}),S.paper(ol(50),{color:'#f1d9a8',to:'#c99a58',lift:10,thick:4,plies:0,rough:.7}),S.paper(ol(35),{color:'#fff1d0',to:'#e3c08a',lift:9,thick:4,plies:0,rough:.6}),S.paper(ol(21),{color:'#5e2024',to:'#2e0d16',lift:0,thick:0,rim:0,plies:0,rough:.3,shadow:0,paint:c=>{const o=ol(0)[0],e=ol(23)[0],A=[],Bq=[];for(let i=0;i<o.length;i+=2){const v=o[i];if(v[1]<470)continue;let bd=1e9,w=null;for(const z of e){const d=(z[0]-v[0])**2+(z[1]+20-v[1])**2;if(d<bd){bd=d;w=z}}(i%6?A:Bq).push([v,w])}ink(c,A,'#eb9c84',3.4,.95);ink(c,Bq,'#ffd6bc',2.4,.95)}}));
  const pool=S.dyn((c,t,n)=>{const g=n.get('m',t);if(g<.02)return;const w=g*(1+.012*Math.sin(t*4+1)),X=GX[0]+2,Y=GX[1]+14+g*26;sheets(c,f2,X,Y,w,1.1);wet(c,f2(X-8,Y-12,w,.38),'#fff2b4','#ffd960',{lift:4});
    const bl=n.get('v',t)||0;if(bl>.02){const p=[],L=(150+g*150)*bl;for(let i=0;i<=26;i++){const u=i/26;p.push([X-4+Math.sin(u*3.2+t*5)*12*u,GX[1]-34+u*L])}water(c,p,u=>lerp(46,104,Math.sin(Math.min(1,u*1.1)*Math.PI/2))*Math.pow(Math.max(0,1-Math.pow(u,5)),.5)*Math.min(1,bl*1.5),t,{n:20,sp:2.6,lift:7})}
    for(let i=0;i<15;i++){const a=i*2.4+.9,r=(34+((i*53)%97)*1.1)*w;bead(c,X+Math.cos(a)*r*1.4,Y+18*w+Math.sin(a)*r*.8,(4+((i*29)%10))*Math.min(1,g+.2),.9)}},{m:.55});pool.k.v=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];deck.add(pool);
  const ap=K.apex(S,{x:540,y:AY,s:AS,curve:cv0,pulp:'pulp',w:900,h:820});deck.add(ap);ap.parts.bone.hide(-1e8);ap.parts.canal.hide(-1e8);
  // canal liquid and the needle
  const Pth=ap.at.path.map(p=>A2(...p)),fo=ap.at.foramen,cwA=y=>AS*(y<62?lerp(8.5,43,Math.pow(clamp((62-y)/440),.66)):lerp(8.5,24,Math.pow(clamp((y-62)/(fo[1]-62)),1.05))),cu=(m)=>{const n=Math.max(3,Math.round(Pth.length*m));return Pth.slice(0,n)};
  const canal=S.dyn((c,t,n)=>{const m=n.get('m',t),p=cu(1),wf=(q)=>u=>{const i=Math.min(q.length-1,Math.round(u*(q.length-1)));return 2*cwA((q[i][1]-AY)/AS)*.98};wet(c,rib(p,wf(p)),'#f3bd45','#c77f1c',{lift:0,rim:.6});if(m>.03){const q=cu(m);water(c,q,wf(q),t,{n:26,sp:n.get('v',t)||.5,lift:0});const e=q[q.length-1],w=cwA((e[1]-AY)/AS);if(m<.995)ink(c,[[[e[0]-w,e[1]-3],[e[0]-w*.4,e[1]+3],[e[0]+w*.4,e[1]+3],[e[0]+w,e[1]-3]]],'#ffffff',5,.95)}},{m:0});canal.k.v=[{t:-1e9,d:0,a:.4,b:.4,e:E.lin}];ap.add(canal);canal.k.x=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];
  // the canal lies in stage units, so undo the group's own transform
  ap.kids=ap.kids.filter(n=>n!==canal);canal.parent=deck;deck.kids.push(canal);
  const nd=S.paper('M-19 -420 L19 -420 L19 -14 C19 14 -19 14 -19 -14Z',{x:A2(ax(-130),0)[0]+2,y:704,rot:-1.2,color:'#f6f9fd',to:'#8796b0',lift:18,thick:5,plies:0,rough:.2,px:0,py:0,paint:c=>{const g=c.createLinearGradient(-19,0,19,0);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.3,'rgba(214,226,242,.4)');g.addColorStop(.62,'rgba(66,84,122,.45)');g.addColorStop(1,'rgba(30,42,78,.75)');c.fillStyle=g;c.fillRect(-20,-430,40,460);M.hole(c,G.ellipse(-4,-56,8,24,30),{color:'#0e1734',depth:4,rough:0})}});deck.add(nd);
  // what happens, word by word
  const lineV=(n,t,v,d)=>n.to(t,{v},d,'io');
  canal.to(at('b4','saline')-.05,{m:.80},tRe-at('b4','saline')+.12,'sine');lineV(canal,at('b4','saline'),.7,.3);
  canal.to(tPu-.02,{m:1},.16,'in');lineV(canal,tPu,2.2,.2);pool.to(tPu+.06,{v:.62},.2,'out').to(tPg,{v:.85},.3,'out').to(tDe,{v:1},.4,'out');pool.to(tPu+.06,{m:.82},.34,'back').to(tPg,{m:.98},.4,'soft').to(tDr,{m:1.1},.34,'soft').to(tDe-.05,{m:1.26},.55,'soft');
  gold.to(tPu+.1,{m:.6},.34,'back').to(tPg,{m:.8},.4,'soft').to(tDr,{m:1.02},.34,'soft').to(tDe-.05,{m:1.26},.55,'soft');
  nd.to(tPu-.14,{y:'-=14'},.12,'out').to(tPu-.02,{y:'+=40'},.12,'in');
  deck.to(tPu-.02,{y:-10},.08,'out').to(tPu+.06,{y:0},.4,'spring').to(tPg,{y:-70,s:1.03},.5,'io').to(tDr+.05,{y:-190,s:1.06},.8,'io');
  flush.to(tPu,{m:.5},.3,'out').to(tDe,{m:.85},.5,'out');
  F.add(soft('M-160 480 C40 620 30 1000 -10 1240 C-30 1360 60 1460 40 1560 L-200 1560Z',{color:'#12060f',al:.9,blur:26}),soft('M1240 700 C1090 860 1080 1120 1110 1300 L1100 1560 L1260 1560Z',{color:'#12060f',al:.9,blur:26}));
  S.sfx(tPu,'thud',.8).sfx(tPg,'slide',.6).sfx(tDe,'tear',.8);
  const tBk=at('b5','So')-.3,tB2=at('b5','draw')+.08;F.to(tBk,{s:.2,x:290-540,y:1024-960},tB2-tBk,'io');S.sfx(tBk,'whoosh',.6);
  iris(F,t=>{if(t>=tBk){const u=E.io(clamp((t-tBk)/(tB2-tBk)));return disc(lerp(540,290,u),lerp(985,1024,u),lerp(1000,-40,Math.pow(u,.7)))}if(t>=tSa+.05)return null;const s=b.get('s',t),y=b.get('y',t),r=b.get('rot',t)*R;return disc(WX,WY+y,WR*s+1)},6.9,{rimW:0,rim:'rgba(0,0,0,0)'})}

 // ================= b5. The same jaw, answered: an empty syringe draws the gold home, then a thin ribbon of saline =================
 {const tSo=at('b5','So'),tD=at('b5','draw'),tF=at('b5','first'),tE=at('b5','empty'),tY=at('b5','syringe'),tT=at('b5','Then'),tR=at('b5','rinse'),tG=at('b5','gently'),tL=at('b6','Let');
  const sp=spillOf(DIRS,{rx:132,ry:100}),L=236,h=72,hx=622,hy=704,ha=16,A=ha*R;
  const g=hook({spill:sp,hx,hy,ha,L,h,p0:12,label:'EMPTY',np:[[520,692],[548,674]],syr:{drawn:0}}),q=g.parts,s=q.syr;g.o.order=2.2;g.show(tSo-.3).hide(tL+.24);
  s.parts.label.hide(-1e8);
  // the pushing hand goes; two fingers and a thumb hook the plate and pull
  for(const k of['palm','pinky','ring','thumb','index','middle'])q.hand[k].hide(-1e8);
  const pl=12+L+26,pull=S.group();s.add(pull);
  const Q=(...n)=>pull.add(...n);
  Q(S.paper(`M${pl+420} -330 L${pl+250} -300 C${pl+176} -236 ${pl+150} -140 ${pl+150} -40 C${pl+150} 60 ${pl+176} 150 ${pl+250} 230 L${pl+420} 330Z`,{color:'#5e52b4',to:'#231a55',lift:22,thick:6,plies:0,rough:1,paint:c=>{for(let i=0;i<9;i++)for(const[d,col,w,a]of[[0,'#161042',3,.32],[4,'#a59cf0',2,.25]])ink(c,G.smooth([[pl+160,-190+i*44+d],[pl+220,-170+i*42+d],[pl+330,-196+i*50+d]],false),col,w,a)}}),
   digit([[pl+330,-170],[pl+190,-196],[pl+70,-168],[pl-14,-92]],104,74,[[.4,1.2],[.74,1]]),
   digit([[pl+330,170],[pl+196,206],[pl+66,182],[pl-18,100]],110,78,[[.42,1.2],[.76,1]]),
   digit([[pl+330,20],[pl+210,36],[pl+116,22],[pl+58,4]],112,86,[[.5,1.1]]));
  s.parts.ride.length=0;s.parts.ride.push([pull,1]);
  // the other hand steadies the barrel from below
  const hold=S.group();s.add(hold);
  const back=union([limb([[640,780],[500,600],[404,470]],330,210),G.blob(404,452,84,66,{seed:3,amp:.05}),G.blob(330,520,80,66,{seed:5,amp:.05}),limb([[404,470],[330,330],[262,214]],104,92),limb([[330,540],[236,410],[176,262]],106,92)]);
  hold.add(S.paper(back,{color:'#6a5ec2',to:'#2b2066',lift:24,thick:6,plies:0,rough:.8,paint:c=>{haze(c,380,440,150,'#b9b0ff',.4,120);haze(c,330,520,120,'#b9b0ff',.28,90);haze(c,560,640,260,'#140d3a',.5,230);crease(c,[[[338,408],[372,398],[408,412],[432,440]],[[262,486],[296,474],[332,488],[356,514]],[[356,560],[420,560],[480,520]],[[392,612],[460,606],[530,560]]],'#1c1450',9,.6,.3)}}),
   digit([[352,430],[300,320],[240,214],[214,90]],100,76,[[.24,1.1],[.62,1]],{both:1}),digit([[288,500],[212,390],[150,262],[118,94]],102,74,[[.24,1.1],[.62,1]],{both:1}));
  const fk=S.dyn((c,t)=>{const z=clamp((t-tF)/.8);if(z<=0)return;c.globalAlpha*=z;DIRS.forEach(([an,rr,,,bd],i)=>{for(const[k,u]of[[0,.46],[1,.68],[2,.92]]){if((i*3+k)%4===3)continue;const a=(an+bd*Math.pow(u,1.2)*.8)*R,d=rr*u*1.12+20,r=[11,8,6][k]+(i%3)*2;wet(c,G.blob(AP[0]+Math.cos(a)*d,AP[1]+Math.sin(a)*d,r+4,r+3,{seed:i*7+k+2,amp:.2}),'#7c1a1e','#4a0d18',{lift:0,rim:.5});wet(c,G.blob(AP[0]+Math.cos(a)*d,AP[1]+Math.sin(a)*d,r,r*.82,{seed:i*7+k+2,amp:.22}),'#f6c23e','#c97d18',{lift:2})}})});g.kids.splice(g.kids.indexOf(sp),0,fk);S.nodes=S.nodes.filter(n=>n!==fk);fk.parent=g;
  // red tissue calms down as the gold leaves
  const flush=S.dyn((c,t,n)=>{const a=n.get('m',t);if(a<.01)return;c.globalCompositeOperation='multiply';haze(c,AP[0]+20,AP[1]+40,430,'#c21f2e',a,330)},{m:.8});g.kids.splice(g.kids.indexOf(sp),0,flush);S.nodes=S.nodes.filter(n=>n!==flush);flush.parent=g;
  flush.to(tD,{m:.18},tT-tD,'io');
  sp.set(-1e8,{m:1.26});q.liq.k.v=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];
  // two pulls: 'draw back' and 'empty syringe'. The gold folds in finger by finger
  sp.to(tD+.1,{m:.98},.5,'io').to(tF,{m:.72},.75,'io').to(tE-.06,{m:.5},.55,'io').to(tY,{m:.4},.5,'out');
  q.liq.to(tD,{v:-1.6},.6,'io').to(tF,{v:-3},.75,'lin').to(tE-.06,{v:-4.6},.9,'lin');
  s.push(tD,48,.62,'io');s.push(tF,76,.75,'io');s.push(tE-.06,122,.72,'io');
  q.liq.to(tY+.12,{m:.0},.34,'in');
  s.sway({rot:.35,period:2.2});
  // the camera follows the gold up the canal
  g.set(-1e8,{s:1.34,x:(540-AP[0])*1.34-250,y:-(AP[1]-960)*1.34+64});g.to(tD+.16,{s:.985,x:-8,y:6},1.2,'io').to(tE-.3,{s:.93,x:-26,y:16},.9,'io').to(tT-.2,{s:.98,x:-8,y:8},.8,'io');
  S.sfx(tD,'slide',.6).sfx(tE,'slide',.6).sfx(tY+.1,'pop',.4);
  // ---- change of syringe: gold leaves to the right, clear saline comes in
  const off=tT-.36,n2=S.group();
  const np=[...[[-3,212],[-4,120],[-6,0],[-8,-110],[-10,-196]].map(p=>j(...p)),[520,692],[548,674],[hx-52*Math.cos(A),hy-52*Math.sin(A)-6],[hx-20*Math.cos(A),hy-20*Math.sin(A)]];
  const ndl=S.paper(G.strip(np,u=>13+u*3),{color:'#f1f5fa',to:'#8c9cb4',lift:7,thick:3,plies:0,rough:0,paint:c=>{const z=G.smooth(np,false)[0];ink(c,[z.map(([x,y])=>[x+2.6,y+3.4])],'#44567a',4,.6);ink(c,[z.map(([x,y])=>[x-2.4,y-2.8])],'#ffffff',2.6,.95);const v=j(-3,196);c.fillStyle='#1b2547';c.beginPath();c.ellipse(v[0],v[1],3.4,9,TL*R,0,TAU);c.fill()}});
  const wat=S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<=.01)return;const y1=258,y0=lerp(196,-168,clamp((m-.25)/.75)),yb=lerp(196,y1,clamp(m/.25)),a=canS(y0,yb,1.02);trace(c,a);const gr=c.createLinearGradient(...j(0,y0),...j(0,yb));gr.addColorStop(0,'#cfe5ff');gr.addColorStop(1,'#7fb2f2');c.fillStyle=gr;c.fill();c.save();c.clip();for(let i=0;i<12;i++){const u=((i/12-t*.42)%1+1)%1,y=lerp(y0,yb,u),x=canX(y)+(i%2?1:-1)*cw(y)*.3;ink(c,JL([[[x,y-20],[x,y+20]]]),'#ffffff',i%3?3:4.4,.85*Math.sin(u*Math.PI))}c.restore();const w=cw(yb)*.5,X=canX(yb);ink(c,JL([[[X-w,yb],[X,yb+3],[X+w,yb]]]),'#ffffff',4,.95);
    // the thin ribbon itself
    const z=[];for(let i=0;i<=20;i++){const u=i/20;z.push(j(-3+Math.sin(u*4+t*3)*3*u,lerp(198,yb-6,u)))}trace(c,rib(z,u=>9*(1-u*.6)));c.fillStyle='#ffffff';c.globalAlpha*=.9;c.fill()},{m:0});
  const at0=g.kids.indexOf(q.needle);g.kids.splice(at0,0,wat,ndl);for(const n of[wat,ndl]){S.nodes=S.nodes.filter(x=>x!==n);n.parent=g}
  const s2=syringe({L,h,a:V.sal,b:V.sal2,p0:140,seed:61,nums:false}),f2=hand(L,h,140+L+30);s2.add(f2.palm,f2.pinky,f2.ring,f2.thumb,f2.index,f2.middle);s2.parts.ride.push([f2.thumb,1],[f2.palm,.35]);s2.set(-1e8,{x:hx,y:hy,rot:ha});g.add(s2);
  for(const n of[q.needle,s])n.to(off,{x:'+=880',y:'-=170'},.34,'in').hide(off+.36);
  for(const n of[ndl,s2]){n.from(off+.24,{x:'+=880',y:'-=170'},.34,'out')}
  s2.push(tR-.04,112,1.05,'sine');wat.to(tR,{m:.25},.3,'out').to(tG,{m:1},.8,'io');
  S.sfx(off,'whoosh',.5).sfx(tR,'drop',.5);
  put(g,soft('M640 1500 C700 1370 880 1270 1180 1250 L1200 1560 L600 1560Z',{color:'#070a20',al:.8,blur:22}));
  // up over the crown and into its opening
  const CR=j(0,-214);g.to(tL-.3,{s:3.1,x:-(CR[0]-540)*3.1,y:-(CR[1]-960)*3.1+20},.52,'in');S.sfx(tL-.28,'whoosh',.6)}

 // ================= b6. The crown through the rubber dam, from above. The canal bleeds and is left to drain; gold comes out with it =================
 const tU=at('b6','Use');
 {const tL=at('b6','Let'),tB=at('b6','bleeding'),tC=at('b6','canal'),tDn=at('b6','drain'),g=pic(tL-.14,tU+.36),W6=frame(528,842,-8,1),{j:w,J:Wd,JL:WL}=W6,NC=w(0,262);
  // the sheet: pulled tight round the neck, the neighbours press through it
  put(g,S.paper(full(430,1500),{color:'#3550b0',to:'#152059',z:-60,rough:0,plies:0,lift:0,rim:0,shadow:0,paint:c=>{const r=rng(18),st=[];let u=0;while(u<1){const k=.014+r()*.026;st.push([u,k]);u+=k}const cg=c.createConicGradient(.35,NC[0],NC[1]);for(const[a,k]of st){cg.addColorStop(clamp(a),'#16225e');cg.addColorStop(clamp(a+k*.16),mix('#5b78d6','#3a51ad',r()*.8));cg.addColorStop(clamp(a+k*.62),'#30459a');cg.addColorStop(clamp(a+k*.98),'#1a2768')}c.fillStyle=cg;c.fillRect(-160,420,1400,1100);
    for(const[x,y,rx,ry,k]of[[70,900,250,350,1],[1014,820,250,350,-1]]){haze(c,x+k*30,y+120,rx*1.5,'#070d34',.8,ry*1.2);haze(c,x,y-20,rx*1.05,'#5876d8',.95,ry*.95);haze(c,x-k*20-30,y-ry*.46,rx*.7,'#c9d9ff',.85,ry*.3);}
    const L=[];for(const[a]of st){const q=a*TAU+.35;L.push([[NC[0]+Math.cos(q)*150,NC[1]+Math.sin(q)*96],[NC[0]+Math.cos(q)*1300,NC[1]+Math.sin(q)*1300]])}ink(c,L,'#0b1240',3,.5);ink(c,L.map(p=>p.map(([x,y])=>[x+2,y+3])),'#a9bcff',1.6,.45);
    haze(c,NC[0],NC[1]+20,300,'#060a26',.8,170);haze(c,300,640,420,'#cfdcff',.24,220);vig(c,530,900,430,1000,.72,'#040824')}}));
  // gauze below, with a real weave
  const GZ='M330 1262 L560 1216 L930 1244 L1010 1500 L300 1500Z';
  put(g,S.paper(GZ,{color:'#fffdf6',to:'#d9d2c4',lift:22,thick:10,plies:2,rough:1.6,paint:c=>{const A=[],Bq=[];for(let i=0;i<60;i++){A.push([[280+i*13,1190],[262+i*13,1510]]);Bq.push([[280,1214+i*7],[1020,1206+i*7]])}ink(c,A,'#a9a294',1.6,.5);ink(c,Bq,'#b9b2a4',1.4,.45);ink(c,A.map(p=>p.map(([x,y])=>[x+2,y])),'#ffffff',1.6,.8);haze(c,660,1430,420,'#23264e',.4,130)}}));
  const soak=S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<.02)return;c.save();trace(c,G.svg(GZ));c.clip();for(const[k,a,col]of[[1.22,.35,'#e98a86'],[1,.85,'#c2303a'],[.74,.9,'#a01f2e']]){c.globalAlpha=a;trace(c,[[...Array(90)].map((_,i)=>{const z=i/90*TAU,r=1+.1*Math.sin(z*3+1)+.06*Math.sin(z*7+2)+.045*Math.sin(z*17)+.03*Math.sin(z*29+1);return[618+Math.cos(z)*300*m*k*r,1326+Math.sin(z)*112*m*k*r]})]);c.fillStyle=col;c.fill()}c.globalAlpha=.35;const wv=[];for(let i=0;i<56;i++)wv.push([[300+i*13,1210],[282+i*13,1500]]);ink(c,wv,'#ffffff',1.6,.8);c.globalAlpha=1;for(let i=0;i<9;i++){const a=i*2.4,d=60+((i*47)%90);wet(c,G.blob(628+Math.cos(a)*d*2*m,1322+Math.sin(a)*d*.8*m,8*m,6*m,{seed:i+2}),'#f6c23e','#c97d18',{lift:1.5})}c.restore()},{m:0});g.add(soak);
  // the crown, tongue side
  const CO='M-196 -250 C-194 -274 -168 -284 -128 -280 C-60 -290 60 -288 130 -280 C170 -284 194 -272 196 -248 C204 -150 186 -20 164 90 C152 160 140 220 122 258 C70 306 -70 306 -122 258 C-140 220 -152 160 -164 90 C-186 -20 -204 -150 -196 -250Z',AC='M-82 -118 C-62 -154 62 -154 82 -118 C98 -58 70 62 34 122 C16 150 -16 150 -34 122 C-70 62 -98 -58 -82 -118Z';
  put(g,S.paper(Wd(CO),{color:'#fff8e8',to:'#d9c199',lift:40,thick:9,plies:0,rough:.5,paint:c=>{
    haze(c,...w(-120,-170),300,'#ffffff',.95,240);haze(c,...w(150,190),260,'#a06f3a',.5,280);
    // grey-blue edge where the light passes through, then the growth lines
    const tg=c.createLinearGradient(...w(0,-290),...w(0,-176));tg.addColorStop(0,'rgba(140,164,205,.85)');tg.addColorStop(.4,'rgba(160,182,215,.5)');tg.addColorStop(1,'rgba(170,190,220,0)');c.fillStyle=tg;c.fillRect(200,440,720,420);
    const A=[];for(let i=0;i<54;i++){const y=-262+i*10.4,k=lerp(204,120,clamp((y+206)/470));A.push([[-k,y-10],[-k*.4,y+5],[k*.4,y+5],[k,y-10]])}ink(c,WL(A).map(p=>G.smooth(p,false)[0]),'#a58a5c',1.3,.3);ink(c,WL(A.map(p=>p.map(([x,y])=>[x,y+2.6]))).map(p=>G.smooth(p,false)[0]),'#ffffff',1.4,.6);
    // the bump above the gum catches the light
    haze(c,...w(-34,214),130,'#ffffff',.95,44);haze(c,...w(30,262),150,'#9a6a36',.55,36);
    // the hollow of the tongue side, cut down in steps to the opening
    const FO='M-154 -214 C-96 -236 96 -236 154 -214 C158 -110 142 0 118 86 C100 146 58 172 0 176 C-58 172 -100 146 -118 86 C-142 0 -158 -110 -154 -214Z',ST=steps(FO,AC,0,-10,[1,.74,.5,.28]),CL=[['#fbeed3','#ecd2a4'],['#f7e2bb','#e5c48e'],['#f1d3a0','#dbb274'],['#e9c283','#cf9f5c']];
    ST.forEach((q,i)=>M.hole(c,Wd(q),{color:CL[i][0],to:CL[i][1],depth:9-i,rim:1.4,sh:.5,lip:'rgba(255,252,240,.8)',rough:.5}));
    // the opening: dentin steps with their tubules, dark canal
    M.hole(c,Wd(AC),{color:'#e2b56e',to:'#a9702f',depth:16});const q=k=>Wd(AC).map(p=>p.map(([x,y])=>{const o=w(0,16+(1-k)*18);return[o[0]+(x-o[0])*k,o[1]+(y-o[1])*k]}));
    const T=[];for(let i=0;i<84;i++){const a=i/84*TAU,o=w(0,14);T.push([[o[0]+Math.cos(a)*54,o[1]+Math.sin(a)*92],[o[0]+Math.cos(a)*88,o[1]+Math.sin(a)*150]])}c.save();trace(c,Wd(AC));c.clip();ink(c,T,'#6d3f16',1.5,.5);c.restore();
    M.hole(c,q(.76),{color:'#c58d48',to:'#7f4c1f',depth:13});M.hole(c,q(.54),{color:'#8a4f22',to:'#552810',depth:13});M.hole(c,q(.33),{color:'#3a1210',to:'#1c070c',depth:13})}}));
  // cuff of the sheet in front of the neck, floss tied under the bump
  const cf=G.smooth([[-168,150],[-150,226],[-88,296],[0,318],[88,296],[150,226],[168,150]].map(p=>w(...p)),false)[0];
  put(g,S.paper(G.strip(cf,u=>3+62*Math.pow(Math.sin(u*Math.PI),.8)),{color:'#5c7ada',to:'#22348a',lift:16,thick:5,plies:0,rough:.3,paint:c=>{haze(c,...w(-70,286),150,'#dbe5ff',.6,50);const L=[];for(let i=3;i<cf.length-3;i+=3){const a=cf[i-2],b=cf[i+2],d=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d;L.push([[cf[i][0]-nx*34,cf[i][1]-ny*34],[cf[i][0]+nx*34,cf[i][1]+ny*34]])}ink(c,L,'#142060',2.4,.4);ink(c,L.map(p=>p.map(([x,y])=>[x+2,y+1])),'#c3d2ff',1.4,.4)}}));
  const fl=G.smooth([[-142,214],[-100,262],[-40,284],[40,284],[100,262],[142,214]].map(p=>w(...p)),false)[0];
  put(g,S.paper(G.strip(fl,()=>9),{color:'#fffdf2',to:'#cfc7b2',lift:6,thick:2,plies:0,rough:.2}));
  // the red run: the pool rises, crosses the bump and falls to the gauze. Pool and run are one silhouette on every sheet
  const RP=G.smooth([w(-2,40),w(2,112),w(16,176),w(6,238),w(16,300),[590,1184],[640,1236],[626,1322]],false)[0],RQ=G.smooth([w(4,284),w(-14,326),[516,1212],[528,1290]],false)[0],N=RP.length;
  const run=S.dyn((c,t,n)=>{const m=n.get('m',t),v=n.get('v',t)||0;if(m<.03)return;const o=w(0,30),pool=k=>Wd(AC).map(p=>p.map(([x,y],i)=>{const z=k*(1+.03*Math.sin(i*.5+t*3));return[o[0]+(x-o[0])*z,o[1]+(y-o[1])*z]})),lev=(kp,wd,sh)=>{const L=[pool(kp)];if(v>.04){const e=Math.max(5,Math.round(N*v)),p=RP.slice(0,e),W0=u=>wd*(.62+.2*Math.sin(u*v*8+.6)+.5*sm(.55,1,u*v))*(1+.04*Math.sin(u*20-t*8));L.push(limb(p.filter((_,i)=>i%3===0||i===e-1),0,0,W0));if(v>.72){const z=clamp((v-.72)/.28),k=Math.max(5,Math.round(RQ.length*z));L.push(limb(RQ.slice(0,k).filter((_,i)=>i%2===0),0,0,u=>wd*(.4+.22*u)))}}
     const q=L.length>1?union(L,{k:.5,step:3,sm:3}):L[0];return sh?q.map(r=>r.map(([x,y])=>[x-sh,y-sh*1.2])):q};
    wet(c,lev(.2+.64*m,66),'#7c1322','#470816',{lift:9,rim:.8});wet(c,lev(.16+.56*m,50),'#c42a36','#8f1626',{lift:6,rim:1.5});wet(c,lev(.1+.4*m,28,2),'#e2494c','#bb2835',{lift:4});haze(c,o[0]-26*m,o[1]-52*m,44*m,'#ffd9d0',.7,22*m);
    for(let i=0;i<7;i++){const a=i*2.4+t*.7,d=(10+i*6)*m;wet(c,G.blob(o[0]+Math.cos(a)*d,o[1]+Math.sin(a)*d*1.3,8,6,{seed:i+3}),'#ffd358','#d98f1c',{lift:1.5})}
    if(v>.1){const e=Math.round((N-1)*v);for(let i=0;i<15;i++){const u=(i*.171+t*.55)%1;if(u>.96||u<.04)continue;const k=Math.floor(u*e),q=RP[k],a=RP[Math.min(N-1,k+3)],d=Math.hypot(a[0]-q[0],a[1]-q[1])||1,z=((i*.37)%1-.5)*26,x=q[0]-(a[1]-q[1])/d*z,y=q[1]+(a[0]-q[0])/d*z;if(i%3)wet(c,G.blob(x,y,7+i%3*2,5+i%2*2,{seed:i+1}),'#ffd358','#d98f1c',{lift:2});else ink(c,[[[x,y-16],[x+(a[0]-q[0])/d*20,y+16]]],'#ffc9bf',4,.75)}}},{m:0});run.k.v=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];
  g.add(run);
  run.to(tB-.1,{m:.7},.4,'soft').to(tC,{m:1},.3,'soft');run.to(tC-.04,{v:.5},.42,'in').to(tDn-.04,{v:1},.5,'io');soak.to(tDn+.34,{m:.5},.4,'out').to(tDn+.7,{m:.82},.9,'out');
  // violet fingertips hold the gauze, close to the lens
  const fg=S.group({z:60});g.add(fg);fg.add(digit([[1240,1520],[1120,1390],[1010,1330],[930,1318]],150,112,[[.5,1.2],[.8,1]],{lift:30}),soft('M-160 1150 C-40 1190 70 1290 120 1560 L-200 1560Z',{color:'#070b2a',al:.85,blur:24}));fg.sway({y:3,rot:.3,period:3});
  g.set(-1e8,{s:1.5,x:6,y:110});g.to(tL-.14,{s:1.02,x:0,y:0},.6,'out').to(tDn,{s:1.05,x:-26,y:-44},.9,'io');
  iris(g,t=>disc(535,900,lerp(20,1150,E.io(clamp((t-tL+.14)/.4)))),2.4,{rimW:6,rim:'rgba(255,240,205,.7)'});
  S.sfx(tC,'drop',.7).sfx(tDn+.3,'drop',.6)}

 // ================= the head, drawn once. In b6 it rests inside the 24 hour dial; in b7 the camera dives in and the skin opens like a door =================
 // units: b7 stage, about 6 px to the millimetre. The patient faces right
 const PROF='C1052 584 1078 606 1074 632 C1070 656 1036 668 1010 672 C996 676 990 690 994 712 C1000 734 1018 750 1020 768 C1020 782 1004 788 990 792 C1006 796 1020 806 1018 826 C1014 850 984 858 974 884 C968 910 990 930 992 966 C994 1020 960 1052 910 1062',
  HEAD=`M470 -310 C700 -330 880 -210 930 -40 C962 70 966 190 956 262 C952 300 938 330 934 350 C944 400 990 480 1030 548 ${PROF} C860 1072 800 1084 764 1104 C736 1120 716 1150 708 1190 C702 1230 712 1262 704 1300 C690 1360 680 1420 684 1560 C700 1700 900 1790 1150 1850 L1150 1990 L-420 1990 L-420 1850 C-200 1720 -60 1520 -70 1300 C-78 1150 -100 1050 -120 900 C-160 760 -240 600 -250 380 C-262 60 -60 -290 470 -310Z`,
  SECT=`M960 420 C982 476 1008 510 1030 548 ${PROF} C860 1072 800 1084 764 1104 C736 1120 716 1150 708 1190 C702 1230 712 1262 704 1300 C690 1360 680 1420 684 1560 L-70 1560 C-66 1440 -62 1380 -70 1300 C-78 1150 -100 1050 -120 900 C-160 760 -214 640 -236 520 L-250 420Z`,
  FACE=`M470 -310 C700 -330 880 -210 930 -40 C962 70 966 190 956 262 C952 300 938 330 934 350 C944 400 990 480 1030 548 ${PROF} C840 1064 700 1024 560 966 C450 920 392 850 366 760 C350 700 340 650 330 600 L-240 600 L-260 380 C-262 60 -60 -290 470 -310Z`;
 const skinHead=()=>S.paper(HEAD,{color:'#a96a4c',to:'#7c4532',lift:26,thick:8,plies:0,rough:.8,px:-250,py:900,paint:c=>{
   const r=rng(31);
   // neck below, the jaw a sheet higher
   haze(c,560,1240,420,'#d99a72',.5,330);haze(c,520,1040,420,'#3c1a18',.75,130);
   ink(c,[G.smooth([[420,1010],[520,1190],[640,1380],[660,1600]],false)[0]],'#6e3a2a',16,.28);
   M.cut(c,FACE,{color:'#dda37c',to:'#b4714f',lift:20,rim:1.8,rough:.6,paint:q=>{
    haze(q,800,60,460,'#ffe0bd',.75,380);haze(q,760,640,330,'#f6b592',.55,240);haze(q,990,560,130,'#ffe3c6',.6,190);haze(q,470,860,360,'#8c4a35',.55,300);haze(q,890,960,150,'#e0685c',.75,120);haze(q,840,420,150,'#a55f45',.5,90);haze(q,905,1040,220,'#8c4a35',.6,70);
    for(let i=0;i<700;i++){const x=300+r()*760,y=-200+r()*1260;q.fillStyle=r()>.5?'rgba(120,60,40,.13)':'rgba(255,232,206,.16)';q.beginPath();q.arc(x,y,1.5+r()*2.6,0,TAU);q.fill()}
    // nostril wing, nose to mouth fold, lips
    M.hole(q,'M1006 646 C1018 632 1042 630 1050 642 C1044 656 1018 660 1006 646Z',{color:'#4a1c1a',depth:7});crease(q,[[[966,560],[944,602],[950,646],[976,664]],[[930,676],[900,730],[892,790]]],'#7a3b2a',14,.6,.5);
    M.cut(q,'M1024 762 C1010 742 984 742 952 768 C924 786 900 794 884 802 C930 806 966 800 996 794 C1014 788 1026 780 1024 762Z',{color:'#cf6f68',to:'#9c4148',lift:6});M.cut(q,'M1022 824 C1018 802 1000 796 980 798 C940 806 910 806 884 804 C912 832 948 856 984 858 C1006 852 1024 842 1022 824Z',{color:'#dd837b',to:'#a94a50',lift:7});crease(q,[[[880,803],[930,806],[990,796]]],'#5a1c24',9,.9,.2);
    // closed eye with lashes, brow
    M.cut(q,'M792 392 C820 352 872 346 906 372 C912 392 900 408 878 414 C846 420 812 414 792 392Z',{color:'#e5ae88',to:'#c17d58',lift:6,rim:1.5});const La=[];for(let i=0;i<13;i++){const u=i/12,x=lerp(812,900,u),y=408+Math.sin(u*Math.PI)*8;La.push([[x,y],[x+9+u*10,y+14],[x+22+u*18,y+20-u*6]])}M.lines(q,La,{color:'#1d0d10',w:6.5,taper:true});crease(q,[[[796,396],[846,418],[904,398]]],'#3a1614',9,.95,.2);crease(q,[[[800,452],[850,472],[900,456]],[[774,400],[748,420],[738,452]]],'#7a3b2a',8,.45,.5);
    {const bz=G.smooth([[770,318],[830,274],[890,262],[946,290]],false)[0],bw=u=>30*Math.pow(1-u*.86,.7)*Math.min(1,.45+u*4);M.cut(q,rib(bz,bw),{color:'#4a2a20',to:'#2a1410',lift:3,rough:.4,rim:.8});const Br=[];for(let i=0;i<34;i++){const u=(i+.5)/34,k=Math.floor(u*(bz.length-1)),e=bz[k],w=bw(u);for(const h of[-.32,.05,.36])Br.push([[e[0]-15,e[1]+h*w+5],[e[0]+4,e[1]+h*w-1],[e[0]+22,e[1]+h*w*.7+1]])}M.lines(q,Br,{color:'#1b0b08',w:4,a:.75,taper:true})}}});
   // hair: thick locks from the crown down to the nape, each a strip of its own
   M.cut(c,'M470 -326 C700 -346 890 -226 936 -46 C880 -86 800 -84 740 -30 C690 20 676 100 664 190 C656 250 600 290 560 300 C520 320 500 380 486 440 C470 560 420 660 330 740 C240 820 120 880 -40 940 C-90 860 -200 700 -262 400 C-270 40 -60 -300 470 -326Z',{color:'#4a2a22',to:'#24120f',lift:16,rough:1.6,paint:q=>{const S1=[],S2=[],S3=[],C0=[[[936,-52],[640,320]],[[720,-350],[560,110]],[[90,-330],[340,130]],[[-280,330],[250,400]],[[-190,700],[230,640]],[[-60,950],[180,860]]];for(let i=0;i<120;i++){const u=clamp((i+.5)/120+(r()-.5)*.006),L=G.smooth(C0.map(([p,z],k)=>[lerp(p[0],z[0],u)+Math.sin(i*1.7+k)*5,lerp(p[1],z[1],u)+Math.cos(i*1.3+k)*5]),false)[0];[S1,S2,S3][i%3].push(L)}M.lines(q,S1,{color:'#120605',w:10,a:.7,taper:.25});M.lines(q,S2,{color:'#6b3d2e',w:7,a:.7,taper:.3});M.lines(q,S3,{color:'#9a6046',w:3,a:.5,taper:.35});haze(q,520,-120,420,'#c98a66',.35,190);haze(q,60,640,300,'#080303',.55,260)}});
   // ear
   M.cut(c,'M424 356 C472 330 500 380 482 446 C468 500 440 520 424 566 C412 610 370 624 346 592 C322 556 316 470 330 414 C340 376 376 352 424 356Z',{color:'#dba07a',to:'#a8654a',lift:14,rim:1.8});M.hole(c,'M420 386 C452 376 464 410 454 448 C446 486 420 506 406 540 C396 560 372 556 366 532 C356 490 356 440 368 414 C378 394 400 388 420 386Z',{color:'#a65f46',to:'#7a3c2c',depth:10});M.cut(c,'M414 410 C434 414 432 452 414 478 C402 498 396 512 386 520 C382 480 384 430 414 410Z',{color:'#d3936e',to:'#a8654a',lift:6});M.hole(c,G.ellipse(436,470,15,24,30),{color:'#3f1614',depth:7})}});

 // the section behind the skin
 const VB=[[396,494,96,110,2],[392,598,104,74,0],[393,700,108,102,1],[399,816,106,84,1],[404,920,106,84,-1],[402,1024,106,84,-3],[394,1128,108,84,-6],[380,1234,110,88,-9],[360,1346,114,94,-12]];
 const vbs=(x,y,w,h,a)=>G.tf(G.svg(`M${-w/2} ${-h/2} C${-w*.2} ${-h*.42} ${w*.2} ${-h*.42} ${w/2} ${-h/2-2} C${w*.42} ${-h*.15} ${w*.42} ${h*.15} ${w*.52} ${h/2} C${w*.2} ${h*.42} ${-w*.2} ${h*.42} ${-w*.52} ${h/2} C${-w*.43} ${h*.15} ${-w*.43} ${-h*.15} ${-w/2} ${-h/2}Z`),{x,y,rot:a});
 const AIR='M1040 652 C1010 640 980 630 950 632 C850 640 740 640 640 640 C600 644 566 668 546 706 C526 744 514 790 512 830 C520 860 526 900 524 950 C524 1000 530 1040 548 1076 C566 1110 590 1150 604 1190 C614 1220 618 1250 622 1290 C626 1330 628 1380 626 1440 L624 1560 L516 1560 C516 1440 516 1380 514 1330 C512 1290 508 1250 500 1220 C490 1190 478 1170 474 1140 C478 1060 484 960 482 850 C480 740 474 640 470 420 L960 420 C1000 500 1062 600 1040 652Z';
 const section=()=>S.paper(SECT,{color:'#d59a74',to:'#9c5a40',lift:30,thick:9,plies:0,rough:.7,paint:c=>{const r=rng(17),B0=G.bbox(G.svg(SECT));
   // skin, fat with its globules, muscle
   M.plies(c,SECT,{n:1,step:11,color:'#f3ca88',to:'#e0a357',lift:4});
   const O=G.svg(SECT)[0];for(let i=0;i<O.length;i+=1){const a=O[i],b=O[(i+2)%O.length],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d;if(a[1]<840||a[1]>1520||a[0]<100)continue;for(let k=0;k<2;k++){const z=18+k*13+r()*5;M.cut(c,G.blob(a[0]+nx*z+(r()-.5)*8,a[1]+ny*z+(r()-.5)*8,8+r()*4,7+r()*3,{seed:i+k*7+1,amp:.1}),{color:'#fbdc9c',to:'#d9a050',lift:2,rim:.8})}}
   M.plies(c,SECT,{n:1,step:46,color:'#b9505a',to:'#8e3344',lift:7});
   // neck muscles behind the spine
   const N1=[],N2=[];for(let i=0;i<20;i++){const x=-40+i*13;(i%3?N1:N2).push(G.smooth([[x-46,410],[x+10,760],[x+16,980],[x-4,1200],[x-34,1560]],false)[0])}M.lines(c,N1,{color:'#5d1626',w:9,a:.55,taper:.2,emboss:.28});M.lines(c,N2,{color:'#f0a79a',w:3,a:.4,taper:.2});
   // spinous processes
   for(const[x,y,w,h,a]of VB.slice(2)){const s=G.tf(G.svg('M0 -20 C-50 -24 -100 -12 -138 10 C-156 22 -152 40 -130 42 C-86 42 -40 30 0 22Z'),{x:x-w*1.42,y:y+14,rot:a-8});M.cut(c,s,{color:'#f6e2b8',to:'#cf9f5e',lift:8,rim:1.5});c.save();trace(c,s);c.clip();M.trabecle(c,G.offset(s,-7),{seed:Math.round(y),pitch:20,open:.8,strut:.26,mid:'#a4583a',mid2:'#7a3428',deep:'#4c1720'});c.restore()}
   // canal of the spine: fluid, then the cord with its long fibres
   const cd=[[296,400],[302,520],[306,700],[312,830],[316,930],[312,1040],[302,1150],[284,1260],[262,1400],[250,1560]];M.cut(c,G.strip(cd,96),{color:'#e7d3a4',to:'#c09a5c',lift:5});M.hole(c,G.strip(cd,80),{color:'#3a4f8c',to:'#26356a',depth:9});M.cut(c,G.strip(cd,48),{color:'#fbeec4',to:'#dbba74',lift:7,rim:1.5,paint:q=>{const s=G.smooth(cd,false)[0];for(const d of[-15,-7,2,10,17])ink(q,[s.map(([x,y])=>[x+d,y])],d%2?'#b98d48':'#fff8e0',2.2,.6)}});
   // vertebrae and discs
   VB.forEach(([x,y,w,h,a],i)=>{const n=VB[i+1];if(n){const mx=(x+n[0])/2,my=(y+h/2+n[1]-n[3]/2)/2,s=G.tf(G.rrect(-w*.5,-14,w*1.02,28,12),{x:mx,y:my,rot:(a+n[4])/2});if(i)M.cut(c,s,{color:'#dce6f0',to:'#93a9c6',lift:4,rim:1.2,paint:q=>{const L=[];for(let k=0;k<4;k++)L.push([[mx-w*.44,my-9+k*6],[mx,my-6+k*4],[mx+w*.44,my-9+k*6]]);ink(q,L,'#5e7698',1.8,.5)}})}});
   for(const[x,y,w,h,a]of VB){const s=vbs(x,y,w,h,a);M.cut(c,s,{color:'#fae9c4',to:'#d3a666',lift:11,rim:1.8,rough:.6});M.trabecle(c,vbs(x,y,w-18,h-18,a),{seed:Math.round(y)+3,pitch:23,open:.92,strut:.24,mid:'#ae6040',mid2:'#84382c',deep:'#531a22'})}
   // front of the spine: long muscle, gullet
   M.cut(c,G.strip([[440,400],[448,520],[456,700],[463,830],[466,940],[463,1060],[454,1170],[440,1290],[424,1400],[416,1560]],22),{color:'#c6545a',to:'#8f3040',lift:5});M.cut(c,G.strip([[474,1180],[468,1290],[456,1400],[450,1560]],30),{color:'#d98a93',to:'#a24d5e',lift:5});ink(c,[G.smooth([[474,1190],[468,1290],[456,1400],[450,1560]],false)[0]],'#4f1424',5,.8);
   // palate and upper jaw
   M.cut(c,'M940 700 C948 740 930 748 912 744 C890 730 870 716 800 706 C740 700 670 698 612 706 L604 640 C700 626 820 628 900 630 C930 636 944 660 940 700Z',{color:'#e79a94',to:'#c0606a',lift:7});const PB='M914 694 C880 700 846 690 800 680 C740 672 660 670 616 668 C606 664 606 646 618 642 C700 640 800 642 880 640 C912 640 934 652 936 672 C934 686 926 692 914 694Z';M.cut(c,PB,{color:'#fae9c4',to:'#d3a666',lift:8,rim:1.6});M.trabecle(c,G.offset(G.svg(PB),-6),{seed:9,pitch:19,open:.8,strut:.26,mid:'#ae6040',mid2:'#84382c',deep:'#531a22'});
   const Ru=[];for(let i=0;i<5;i++)Ru.push([[884-i*22,708-i*3],[876-i*22,720-i*3],[866-i*22,712-i*3]]);crease(c,Ru,'#8c3a46',5,.6,.5);
   // hollow of the mouth
   M.hole(c,'M944 806 C924 776 908 742 884 716 C800 700 670 702 610 710 C566 722 536 762 526 820 L532 960 L700 1010 L862 968 L904 876 C914 850 930 830 944 806Z',{color:'#5a1a2a',to:'#360d1c',depth:15});
   // the airway, cut right through: dark, so breath can shine in it
   M.hole(c,AIR,{color:'#1e2a5c',to:'#111a40',depth:18,lip:'rgba(255,214,200,.75)',paint:q=>{haze(q,560,1260,200,'#4a66b8',.5,240)}});
   M.cut(c,'M960 604 C900 570 760 560 676 588 C660 604 690 624 730 620 C820 614 900 628 952 622 C970 618 972 610 960 604Z',{color:'#e79a94',to:'#b9596a',lift:10,rim:1.6});
   ink(c,[G.smooth([[476,560],[482,740],[486,860],[486,960],[480,1080],[478,1140]],false)[0]],'#f2aaa0',9,.9);
   // voice box: folds on the side wall, plates of cartilage in front and behind
   M.cut(c,G.strip([[618,1232],[566,1226],[516,1216]],26),{color:'#e08a86',to:'#b4525e',lift:6});M.hole(c,G.strip([[622,1254],[566,1248],[514,1240]],10),{color:'#0c1230',depth:4});M.cut(c,G.strip([[626,1274],[566,1268],[512,1258]],18),{color:'#fff6ea',to:'#dcc7ba',lift:6,rim:1.5});
   const ct={color:'#dcebf2',to:'#93adc2',lift:9,rim:1.7};M.cut(c,'M612 1168 C632 1152 660 1146 668 1160 C666 1186 660 1206 654 1222 C638 1218 622 1198 612 1168Z',{color:'#f8d488',to:'#d49a48',lift:5});M.cut(c,'M668 1168 C690 1168 696 1192 692 1216 C686 1252 678 1290 670 1312 C662 1320 650 1312 652 1296 C658 1258 660 1216 658 1186 C658 1174 662 1168 668 1168Z',ct);M.cut(c,'M472 1236 C492 1230 508 1246 510 1276 C512 1308 514 1334 508 1352 C496 1362 480 1354 476 1338 C470 1306 464 1268 472 1236Z',ct);M.cut(c,G.blob(500,1218,18,16,{seed:3,amp:.08}),ct);M.cut(c,G.rrect(628,1320,26,36,9),ct);for(let i=0;i<7;i++)M.cut(c,G.rrect(630-i*.6,1370+i*31,24,20,8),ct);
   // hyoid, and the muscles that hang the floor of the mouth
   const Fl=[];for(let i=0;i<9;i++)Fl.push(G.smooth([[862,1004+i*5],[770,1058+i*6],[664,1106+i*4]],false)[0]);M.lines(c,Fl,{color:'#5d1626',w:8,a:.6,emboss:.3,taper:.2});M.cut(c,G.tf(G.ellipse(0,0,26,17,30),{x:648,y:1116,rot:28}),{color:'#fae9c4',to:'#d3a666',lift:10,rim:1.8});
   const Sm=[];for(let i=0;i<4;i++)Sm.push(G.smooth([[668+i*7,1140],[676+i*6,1260],[660+i*6,1400],[656+i*6,1560]],false)[0]);M.lines(c,Sm,{color:'#5d1626',w:6,a:.5,emboss:.25,taper:.2});
   // lips: the ring muscle cut across, the wet lining
   for(const[x,y]of[[984,712],[992,734],[1000,756],[986,748],[978,728],[1000,814],[988,832],[974,850],[990,812],[976,830]])M.cut(c,G.blob(x,y,10,8,{seed:x+y,amp:.12}),{color:'#a83846',to:'#6c1a2c',lift:2.5});ink(c,[G.smooth([[952,690],[964,730],[976,766],[990,788]],false)[0],G.smooth([[990,796],[970,808],[958,846],[950,880]],false)[0]],'#ffc3ba',7,.85)}});
 // the lower jaw in the middle, with its incisor: sits on top of the tongue
 const JB='M914 850 C938 860 940 884 938 904 C940 934 970 952 974 990 C976 1026 952 1046 918 1046 C882 1046 862 1020 860 980 C858 940 876 902 880 872 C884 854 898 846 914 850Z',LI='M932 806 C946 830 946 860 930 898 C922 922 910 940 898 946 C888 924 896 884 904 854 C908 834 920 818 932 806Z',UI='M898 664 C926 700 948 744 952 788 C952 804 950 812 944 816 C934 796 922 770 906 748 C892 722 888 692 898 664Z';
 const tooth7=(c,s)=>M.cut(c,s,{color:'#fffdf6',to:'#e2cfa4',lift:7,rim:1.8,rough:.3});
 // tongue and floor of the mouth, resting and swollen: same count of points, so one becomes the other
 const TG0=[[908,818],[884,792],[836,762],[770,738],[690,726],[620,742],[566,786],[534,850],[524,930],[530,1010],[548,1070],[600,1086],[650,1084],[720,1050],[800,1010],[862,980],[872,950],[866,910],[870,880],[888,856]],
  TG1=[[892,776],[862,738],[812,716],[750,706],[672,701],[592,712],[530,760],[494,830],[484,920],[490,1010],[522,1074],[590,1096],[650,1088],[716,1040],[768,966],[802,906],[822,872],[834,844],[848,816],[872,796]],
  SW0=[[902,952],[898,936],[888,930],[878,936],[872,948],[870,962],[874,974],[882,982],[892,982],[900,976],[904,968],[905,960]],
  SW1=[[900,930],[884,868],[866,826],[838,826],[800,872],[752,950],[690,1040],[668,1096],[740,1116],[826,1092],[872,1034],[892,980]];
 const mor=(A,Z,u)=>G.smooth(A.map((p,i)=>[lerp(p[0],Z[i][0],u),lerp(p[1],Z[i][1],u)]));

 // ================= b6, second half. Cold, pain relief, and a check every hour: the patient rests inside a dial of 24 hours =================
 const t7=at('b7','Most'),CX=540,CY=965,Z7=2.5,H0=[540,1000],tDv=at('b6','day')+.34,tIn=tDv+.52,
  H=pic(tU-.1,at('b8','Marked')+.12,{px:CX,py:CY}),DN=pic(tU-.1,tIn,{px:CX,py:CY}),ringG=S.group({px:CX,py:CY}),NB=pic(tU,tIn,{px:CX,py:CY,order:2.8});
 {const tCo=at('b6','cold'),tPa=at('b6','pain'),tRl=at('b6','relief'),tHr=at('b6','hourly'),tCh=at('b6','check-ins'),tDy=at('b6','day');
  // sky: a paper wheel, half day and half night, turning once behind the patient
  const sky=S.paper(G.ellipse(0,0,366,366,140),{x:CX,y:CY,px:0,py:0,res:1.7,color:'#8fc0ee',to:'#4f86cf',lift:0,thick:0,rim:0,shadow:0,plies:0,rough:0,paint:c=>{
    const cg=c.createConicGradient(0,0,0);[[0,'#f2a86a'],[.05,'#3b3f8f'],[.13,'#131b4c'],[.25,'#0b1238'],[.37,'#131b4c'],[.45,'#4a4796'],[.5,'#f2a86a'],[.56,'#f8d79a'],[.64,'#9fcdf2'],[.75,'#bfe0fb'],[.86,'#9fcdf2'],[.94,'#f8d79a'],[1,'#f2a86a']].forEach(([a,b])=>cg.addColorStop(a,b));c.fillStyle=cg;c.fillRect(-370,-370,740,740);
    // rings of cut paper sky
    for(const[k,a]of[[330,.12],[262,.14],[196,.14]]){c.save();c.globalAlpha=1;c.shadowColor='rgba(4,8,30,.5)';c.shadowBlur=12;c.shadowOffsetX=4;c.shadowOffsetY=7;c.fillStyle=`rgba(255,255,255,${a*.6})`;trace(c,[G.ellipse(0,0,380,380,90)[0],[...Array(120)].map((_,i)=>{const z=i/120*TAU,q=k+9*Math.sin(z*5+k)+5*Math.sin(z*11);return[Math.cos(z)*q,Math.sin(z)*q]})]);c.fill('evenodd');c.restore()}
    // sun with cut rays, moon with craters, stars
    const sx=0,sy=-262;M.cut(c,[[...Array(48)].map((_,i)=>{const z=i/48*TAU,q=i%2?48:74;return[sx+Math.cos(z)*q,sy+Math.sin(z)*q]})],{color:'#ffd661',to:'#eb9f2c',lift:8});M.cut(c,G.ellipse(sx,sy,44,44,50),{color:'#fff0b0',to:'#f7c446',lift:7});
    M.cut(c,G.ellipse(0,256,52,52,60),{color:'#fbf3dd',to:'#c9bfae',lift:9,paint:q=>{for(const[x,y,z]of[[-16,242,12],[14,262,16],[-10,276,8],[20,234,7]])M.hole(q,G.ellipse(x,y,z,z,24),{color:'#d2c6b0',to:'#aa9d8a',depth:4})}});
    const r=rng(8);for(let i=0;i<46;i++){const z=(.1+r()*.8)*Math.PI,q=90+r()*250,x=Math.cos(z)*q,y=Math.sin(z)*q,k=3+r()*7;if(Math.hypot(x,y-256)<72)continue;M.cut(c,[[...Array(8)].map((_,j)=>{const a=j/8*TAU,l=j%2?k*.42:k*1.5;return[x+Math.cos(a)*l,y+Math.sin(a)*l]})],{color:'#fff3c4',to:'#e8c464',lift:2.5,rough:0})}
    // clouds on the day side
    for(const[x,y,k]of[[-190,-150,1],[232,-214,.62],[-90,-60,.6]]){M.cut(c,[...G.tf(union([G.ellipse(0,0,64,24,30),G.ellipse(-26,-16,28,24,30),G.ellipse(12,-24,34,30,30),G.ellipse(42,-8,24,20,30)],{k:.5}),{x,y,s:k})],{color:'#ffffff',to:'#cfe0f2',lift:7})}}});
  H.add(sky);sky.set(-1e8,{rot:6});sky.to(tHr-.1,{rot:366},tDy+.2-tHr,'io');sky.to(tDv+.02,{rot:510},.56,'io');
  const HD=S.group({px:985,py:792,x:H0[0]-985,y:H0[1]-792,s:1/Z7});H.add(HD);H.hd=HD;H.sky=sky;
  const skin=skinHead();HD.add(skin);H.skin=skin;skin.sway({rot:.25,y:3,period:3.4});
  // cold pack in the patient's own hand, held on the outside of the chin
  const ic=S.group({x:606,y:1112,px:0,py:0});H.add(ic);H.ice=ic;
  const SK={color:'#dda37c',to:'#a8664a',lift:12,thick:4,plies:0,rough:.6};
  ic.add(S.paper(union([limb([[330,420],[236,268],[150,150]],150,118),G.blob(120,116,74,66,{seed:3,amp:.05})]),{...SK,lift:18,paint:c=>{haze(c,150,170,120,'#ffd9b4',.5,100);haze(c,300,400,170,'#5c2a20',.5,150)}}),
   S.paper('M-112 -74 C-60 -92 50 -94 104 -76 C120 -40 122 40 106 78 C50 94 -58 94 -110 78 C-126 36 -126 -36 -112 -74Z',{rot:-14,color:'#eaf6ff',to:'#8fbfe8',lift:16,thick:9,plies:0,rough:1,paint:c=>{M.cut(c,'M-94 -58 C-50 -72 44 -74 88 -60 C100 -30 100 32 90 62 C44 76 -48 76 -94 62 C-106 30 -106 -30 -94 -58Z',{color:'#bfe0fb',to:'#5f9bdc',lift:5,rim:1.6,paint:q=>{const r=rng(3);for(let i=0;i<30;i++)M.cut(q,G.blob(-84+r()*166,-54+r()*108,9+r()*10,8+r()*9,{seed:i+1,n:5,amp:.2}),{color:'#e9f7ff',to:'#9cc8f0',lift:3,rough:.2})}});for(let i=0;i<26;i++){const x=-104+i*8.2;ink(c,[[[x,-82],[x,-70]],[[x,72],[x,84]]],'#3d74b4',2,.6)}}}));
  for(const[p,a,b,s]of[[[[132,96],[88,58],[34,34]],50,38,5],[[[142,72],[96,22],[42,-4]],52,40,6],[[[146,50],[100,-14],[50,-42]],50,38,7],[[[140,30],[104,-44],[64,-76]],44,34,8]])ic.add(S.paper(limb(p,a,b,null,1),{...SK,paint:c=>{const e=p[2],f=p[1],d=Math.hypot(e[0]-f[0],e[1]-f[1]),u=[(e[0]-f[0])/d,(e[1]-f[1])/d];M.cut(c,G.tf(G.ellipse(0,0,13,10,20),{x:e[0]-u[0]*4,y:e[1]-u[1]*4,rot:Math.atan2(u[1],u[0])/R}),{color:'#f8d3bd',to:'#dda088',lift:2});const g=[f[0]+u[0]*8,f[1]+u[1]*8];crease(c,[[[g[0]-u[1]*16,g[1]+u[0]*16],[g[0]+4*u[0],g[1]+4*u[1]],[g[0]+u[1]*16,g[1]-u[0]*16]]],'#7a3b2a',5,.7,.5)}}));
  ic.from(tCo-.2,{x:'+=420',y:'+=330',rot:30},.34,'out');ic.to(tCo+.12,{x:'-=6',y:'-=4'},.07,'out').to(tCo+.19,{x:'+=6',y:'+=4'},.4,'spring');ic.sway({y:3,rot:.6,period:3.4});S.sfx(tCo+.1,'tap',.7);
  // frost creeps over the sore skin
  const fr=S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<.02)return;haze(c,556,1086,120*m+30,'#d6efff',.8*m,90*m+20)},{m:0});H.add(fr);fr.to(tCo+.1,{m:1},.7,'out');H.kids.splice(H.kids.indexOf(ic),0,H.kids.pop());

  // ---- wall and things beside the dial
  DN.add(S.paper(full(430,1500),{color:'#2b3a78',to:'#121a42',lift:0,rim:0,shadow:0,plies:0,rough:0,paint:c=>{const r=rng(6);for(let y=0;y<9;y++)for(let x=0;x<11;x++){const X=-40+x*116+(y%2)*58,Y=500+y*116;for(let i=0;i<6;i++){const a=i/6*TAU;M.cut(c,G.tf(G.svg('M0 0 C14 -14 14 -34 0 -46 C-14 -34 -14 -14 0 0Z'),{x:X,y:Y,rot:a/R}),{color:'#3f529c',to:'#2a3a7a',lift:3,rim:.9})}M.cut(c,G.ellipse(X,Y,8,8,16),{color:'#d9a440',to:'#a4721f',lift:3})}vig(c,540,965,380,820,.85,'#050818')}}));
  // blister of tablets, telephone
  const bl=S.group({x:946,y:1218,px:0,py:0});DN.add(bl);bl.add(S.paper(G.rrect(-126,-104,252,208,20),{rot:12,color:'#eef3f8',to:'#93a4bd',lift:18,thick:6,plies:0,paint:c=>{M.foil(c,-126,-104,252,208,{a:.8,angle:-34});for(let i=0;i<6;i++){const x=-78+(i%3)*78,y=-48+Math.floor(i/3)*96;M.hole(c,G.ellipse(x,y,31,35,40),{color:'#9fb0c8',to:'#6d7f9c',depth:6});M.cut(c,G.ellipse(x,y,25,29,40),{color:'#ffffff',to:'#d5dce8',lift:8,rim:1.8,paint:q=>{ink(q,[[[x-16,y+2],[x+16,y+2]]],'#aab6c9',3,.8);haze(q,x-8,y-12,22,'#ffffff',.9)}})}}}));bl.from(tPa-.12,{y:'+=260',rot:-40},.3,'out').to(tRl,{s:1.12},.1,'out').to(tRl+.1,{s:1},.4,'spring');S.sfx(tPa+.1,'tap',.6);
  const ph=S.group({x:112,y:1206,px:0,py:0});DN.add(ph);const wv=S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<.02||m>.98)return;for(let i=0;i<3;i++){const k=m-i*.16;if(k<=0||k>.8)continue;c.globalAlpha=(1-k/.8)*.9;c.strokeStyle='#ffe08a';c.lineWidth=9;c.lineCap='round';c.beginPath();c.arc(0,-20,110+k*110,-1.05,.25);c.stroke()}},{m:0});
  ph.add(wv,S.paper(G.rrect(-66,-122,132,244,24),{rot:-9,color:'#26305f',to:'#0c1130',lift:18,thick:7,plies:0,paint:c=>{M.cut(c,G.rrect(-55,-104,110,204,12),{color:'#5fd0a0',to:'#1f8f74',lift:0,rim:1});M.cut(c,G.tf(G.svg('M-34 -30 C-26 -44 -14 -42 -10 -30 L-4 -14 C-2 -6 -10 -2 -14 2 C-8 14 2 24 14 30 C18 26 22 18 30 20 L46 26 C58 30 60 42 46 50 C34 58 16 54 -4 40 C-24 24 -38 4 -40 -14 C-40 -22 -38 -26 -34 -30Z'),{x:-4,y:-14,s:.92}),{color:'#ffffff',to:'#dff5ea',lift:6})}}));
  for(let i=0;i<5;i++){const a=tHr+i*.27;wv.set(a-.001,{m:0}).to(a,{m:1},.26,'lin');ph.to(a,{rot:4},.05,'out').to(a+.05,{rot:-4},.06,'io').to(a+.11,{rot:0},.09,'out')}
  // ring: 24 plates, a tick on each as the hour passes
  const r1=364,r2=446,seg=(i,g=.9)=>{const a0=(-90+i*15+g)*R,a1=(-90+(i+1)*15-g)*R,o=[];for(let k=0;k<=8;k++)o.push([CX+Math.cos(lerp(a0,a1,k/8))*r2,CY+Math.sin(lerp(a0,a1,k/8))*r2]);for(let k=8;k>=0;k--)o.push([CX+Math.cos(lerp(a0,a1,k/8))*r1,CY+Math.sin(lerp(a0,a1,k/8))*r1]);return[o]},mid=i=>{const a=(-90+(i+.5)*15)*R;return[CX+Math.cos(a)*(r1+r2)/2,CY+Math.sin(a)*(r1+r2)/2]};
  DN.add(ringG);
  ringG.add(S.paper(G.add(G.ellipse(CX,CY,r2+12,r2+12,160),G.ellipse(CX,CY,r1-13,r1-13,150)),{color:'#1c2452',to:'#080c26',lift:26,thick:9,plies:0,rough:0,paint:c=>{for(let i=0;i<24;i++){M.cut(c,seg(i),{color:i%6?'#38478a':'#4a5ba6',to:'#202a60',lift:4,rim:1.4,rough:.2});const[x,y]=mid(i);ink(c,[[[x-15,y+1],[x-4,y+13],[x+17,y-13]]],'#0e1536',7,.55)}}}),
   S.paper(G.add(G.ellipse(CX,CY,r1-1,r1-1,150),G.ellipse(CX,CY,r1-15,r1-15,150)),{color:'#f3c768',to:'#9a6419',lift:12,thick:5,plies:0,rough:0,paint:c=>M.foil(c,CX-r1,CY-r1,2*r1,2*r1,{a:.8,angle:-40})}));
  const sp=(tDy+.1-tHr)/23;for(let i=0;i<24;i++){const[x,y]=mid(i),q=S.paper(seg(i),{color:'#ffd870',to:'#e39a26',lift:10,thick:4,plies:0,rough:.2,paint:c=>{M.foil(c,x-70,y-70,140,140,{a:.45,angle:-40+i*15});ink(c,[[[x-15,y+3],[x-4,y+15],[x+17,y-11]]],'#fff3c4',7,.8);ink(c,[[[x-15,y+1],[x-4,y+13],[x+17,y-13]]],'#6a3208',7,.95)}});ringG.add(q);const a=tHr-.04+i*sp;q.from(a,{s:1.35},.13,'out');if(i%2===0)S.sfx(a,'tick',i%6?.35:.6)}
  const num=S.text('24 h',{x:724,y:846,size:122,color:'#ffe9ae',to:'#f0ab2c',lift:12,thick:9,edge:'#6b3208',paint:c=>M.foil(c,-10,-10,500,200,{a:.7,angle:-40})}),lb=S.paper(G.rrect(-150,-29,300,58,14),{x:718,y:940,px:0,py:0,color:'#141c48',to:'#0a1030',lift:12,thick:4,plies:0,paint:c=>type(c,'hourly check-ins',0,12,34,'#fff2d2')});
  NB.add(num,lb);num.from(tHr-.06,{s:.3,a:0},.3,'back');lb.from(tCh-.08,{s:.6,a:0,y:'-=30'},.28,'back');
  DN.add(soft('M-160 1240 C-40 1270 60 1350 130 1560 L-200 1560Z',{color:'#050818',al:.8,blur:22}));
  // open from the tooth's own opening
  const cp=(t,k)=>{const u=E.out(clamp((t-tU+.1)/.36));return[lerp(526,CX,u),lerp(842,CY,u),lerp(30,k,u)]};
  ringG.set(-1e8,{s:.06,x:-14,y:-123});ringG.to(tU-.1,{s:1,x:0,y:0},.36,'out');S.sfx(tU-.06,'whoosh',.6);
  // the dive: dial, sky and head grow together until the head fills the stage
  const T7=[445,-210.5];H.to(tDv,{s:Z7,x:T7[0],y:T7[1]},.52,'io');DN.to(tDv,{s:Z7*1.5,x:T7[0],y:T7[1]},.52,'io');for(const n of[num,lb,ic,bl,ph,fr])n.exit(tDv,{a:0},.2,'lin');NB.to(tDv,{s:Z7,x:T7[0],y:T7[1]},.52,'io');S.sfx(tDv,'whoosh',.8);
  iris(DN,t=>{if(t>=tU+.26+.3)return null;const[x,y]=cp(t,460),e=t>tU+.16?E.in(clamp((t-tU-.16)/.4)):0;return disc(x,y,lerp(cp(t,460)[2],1150,e))},2.6,{rimW:0,rim:'rgba(0,0,0,0)'});
  iris(H,t=>{if(t>tDv+.5)return null;const[x,y,q]=cp(t,356),s=H.get('s',t);return disc(x+H.get('x',t),y+H.get('y',t),q*s)},2.7,{rimW:0,rim:'rgba(0,0,0,0)'})}

 // ================= b7. The skin opens: breath runs free. Then, in one case, the floor of the mouth swells and shuts the way =================
 {const tP7=at('b7','patients'),tRc=at('b7','recover'),tBu=at('b7','But'),tOn=at('b7','one'),tSw=at('b7','swelling'),tBl=at('b7','blocked'),tAi=at('b7','airway'),tWi=at('b7','within'),tHo=at('b7','hours'),HD=H.hd,SG=S.group();HD.add(SG);HD.kids.pop();HD.kids.unshift(SG);SG.show(tP7-.12);
  const bone=q=>({color:'#fae9c4',to:'#cf9f5e',lift:14,thick:5,plies:0,rough:.6,paint:q}),tb=(sh,seed,pitch=20)=>c=>M.trabecle(c,G.offset(sv(sh),-8),{seed,pitch,open:.9,strut:.25,mid:'#ae6040',mid2:'#84382c',deep:'#531a22'});
  // skin under the chin, pushed out by the swelling
  const bulge=S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<.02)return;M.cut(c,G.smooth([[930,1040],[lerp(896,900,m),lerp(1064,1094,m)],[lerp(830,836,m),lerp(1078,1136,m)],[lerp(766,770,m),lerp(1104,1168,m)],[lerp(722,724,m),lerp(1140,1192,m)],[704,1230],[660,1200],[700,1060],[860,1000]]),{color:'#dd8a72',to:'#a64a44',lift:16,rough:0,rim:1.8})},{m:0});
  const sec=section();
  // breath: strips of light that follow the way from nose to windpipe
  const BR=G.smooth([[1064,730],[1040,668],[1004,634],[930,622],[820,628],[700,630],[606,634],[540,672],[506,744],[500,840],[504,940],[508,1040],[518,1120],[546,1200],[566,1270],[570,1360],[570,1480],[570,1580]],false)[0],bl=[0];for(let i=1;i<BR.length;i++)bl.push(bl[i-1]+Math.hypot(BR[i][0]-BR[i-1][0],BR[i][1]-BR[i-1][1]));const LB=bl[bl.length-1],bp=s=>{s=clamp(s/LB)*LB;let i=bl.findIndex(v=>v>=s);i=Math.max(1,i);const k=(s-bl[i-1])/(bl[i]-bl[i-1]||1);return[lerp(BR[i-1][0],BR[i][0],k),lerp(BR[i-1][1],BR[i][1],k)]};
  const uStop=(()=>{const i=BR.findIndex(p=>p[1]>800&&p[0]<560);return bl[i]/LB})(),tShut=tBl+.12,spd=.42;
  const ribs=(c,s0,len,w,col,a,off)=>{const q=[];for(let k=0;k<=8;k++){const s=s0-len*(1-k/8);if(s<0||s>LB)continue;const p=bp(s),z=bp(s+6),d=Math.hypot(z[0]-p[0],z[1]-p[1])||1;q.push([p[0]-(z[1]-p[1])/d*off,p[1]+(z[0]-p[0])/d*off])}if(q.length<3)return;c.save();c.globalAlpha*=a;c.shadowColor='rgba(120,180,255,.9)';c.shadowBlur=16;trace(c,rib(q,h=>w*Math.pow(Math.sin(Math.PI*clamp(h*.92+.04)),.6)));c.fillStyle=col;c.fill();c.restore()};
  const breath=S.dyn((c,t,n)=>{const a=n.get('m',t);if(a<.02)return;c.globalAlpha*=a;for(let i=0;i<20;i++){const u=((i*.618+t*spd)%1+1)%1,off=((i*.37)%1-.5)*(u>.28&&u<.62?18:34),len=90+(i%4)*34;if(t<tShut||u<uStop-.02)ribs(c,u*LB,len,i%3?9:13,i%2?'#bfe0ff':'#6fa8f6',.95,off);else if((u-uStop)/spd<t-tShut)ribs(c,(uStop-.012-((i*.13)%1)*.05)*LB,40,11,'#ff7a5c',.55+.35*Math.sin(t*13+i),off*.8);else ribs(c,u*LB,len,i%3?9:13,'#6fa8f6',.95,off)}},{m:0});
  // tongue: one muscle fan from the chin, papillae on its back
  const ton=S.dyn((c,t,n)=>{const m=n.get('m',t),s=mor(TG0,TG1,m);M.cut(c,s,{color:'#e58d8a',to:'#a03e4e',lift:14,rim:2,rough:0,seed:4,paint:q=>{const cx=700,cy=900;M.cut(q,s.map(p=>p.map(([x,y])=>[cx+(x-cx)*.93,cy+(y-cy)*.9])),{color:'#cf5f68',to:'#8f3042',lift:4,rough:0,rim:1.2});const D=G.smooth([1,2,3,4,5,6,7,8,9,10].map(i=>[lerp(TG0[i][0],TG1[i][0],m),lerp(TG0[i][1],TG1[i][1],m)]),false)[0],o=[lerp(862,846,m),lerp(986,1000,m)],A=[],Bq=[];for(let i=0;i<30;i++){const p=D[Math.floor(i/29*(D.length-1))],e=[lerp(p[0],cx,.09),lerp(p[1],cy,.1)];(i%2?A:Bq).push([o,[lerp(o[0],e[0],.5)+12,lerp(o[1],e[1],.5)+(i-15)*1.3],e])}for(const[l,col,w,al]of[[A,'#5f1526',7,.5],[Bq,'#ffc0b0',3,.5]]){q.save();q.globalAlpha=al;q.strokeStyle=col;q.lineWidth=w;q.lineCap='round';for(const[p0,p1,p2]of l){q.beginPath();q.moveTo(...p0);q.quadraticCurveTo(...p1,...p2);q.stroke()}q.restore()}
     for(let i=2;i<D.length-8;i+=3){const p=D[i],b=D[i+2],d=Math.hypot(b[0]-p[0],b[1]-p[1])||1;q.fillStyle='rgba(255,206,196,.75)';q.beginPath();q.ellipse(p[0]-(b[1]-p[1])/d*-5,p[1]+(b[0]-p[0])/d*-5+9,5.5,4.2,0,0,TAU);q.fill()}}})},{m:0});
  const pal=S.paper(limb([[608,686],[566,702],[536,744],[520,798],[514,840]],50,24),{color:'#f0a59c',to:'#b9586a',lift:14,thick:4,plies:0,rough:.4,px:606,py:686,paint:c=>{const p=G.smooth([[606,686],[566,702],[536,744],[520,798],[514,838]],false)[0];M.lines(c,[p.map(([x,y])=>[x-7,y+3]),p.map(([x,y])=>[x+6,y-2])],{color:'#7f2036',w:6,a:.5,taper:.3,emboss:.3})}});
  const epi=S.paper(limb([[604,1184],[586,1124],[558,1074],[532,1046]],28,14),{color:'#f2b0a4',to:'#c06a72',lift:14,thick:4,plies:0,rough:.3,px:604,py:1184,paint:c=>ink(c,[G.smooth([[602,1178],[584,1122],[556,1074],[534,1050]],false)[0]],'#dcebf2',7,.95)});
  // the swelling: red water in the tissue, gold at its heart, straight from the apex of that incisor
  const sw=S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<.02)return;const g=clamp(m*4),s=mor(SW0,SW1,m),q=(k,x,y)=>s.map(p=>p.map(([a,b])=>[x+(a-x)*k,y+(b-y)*k])),X=lerp(888,820,m),Y=lerp(956,1000,m),pu=1+.012*Math.sin(t*9);c.globalAlpha*=g;wet(c,q(1.02*pu,X,Y),'#7c1322','#4a0a18',{lift:14,rim:1});wet(c,q(.93*pu,X,Y),'#d23a40','#961a2a',{lift:7,rim:1.8,paint:z=>{for(let i=0;i<5;i++)M.vessels(z,{from:[lerp(870,760,i/4),lerp(900,1070,i/4)],dir:150+i*30,len:120,w:5,depth:3,seed:i+5,color:'#7c0f20',lift:1})}});wet(c,q(.68*pu,X+8,Y-4),'#ec6a45','#c8402e',{lift:6});wet(c,q(.5*pu,X+18*m,Y-10*m),'#f6c23e','#dd8a1e',{lift:6});wet(c,q(.27*pu,X+24*m,Y-22*m),'#ffe89a','#f8c648',{lift:4});for(let i=0;i<12;i++){const a=i*2.4,d=(20+((i*37)%60))*m;bead(c,X+18*m+Math.cos(a)*d,Y-10*m+Math.sin(a)*d*.9,(4+i%4*2)*m,.9)}},{m:0});
  const jawB=S.paper(JB,bone(tb(JB,12,21))),gl=S.paper('M940 700 C952 716 958 742 954 756 C944 752 926 730 914 716 Z',{color:'gum',lift:4,thick:2,plies:0});
  const li=S.paper(LI,{color:'#fffdf6',to:'#e0c894',lift:10,thick:4,plies:0,rough:.2,paint:c=>{M.cut(c,'M934 800 C950 828 950 856 938 872 C926 868 914 862 904 852 C908 834 920 814 934 800Z',{color:'#ffffff',to:'#ece2cc',lift:3});M.hole(c,G.strip([[924,832],[916,870],[906,910],[897,946]],u=>9-u*4),{color:'#f6c23e',to:'#dd8a1e',depth:3})}}),ui=S.paper(UI,{color:'#fffdf6',to:'#e0c894',lift:10,thick:4,plies:0,rough:.2,paint:c=>{M.cut(c,'M904 742 C920 738 938 742 946 752 C954 776 954 806 944 818 C930 800 916 772 904 742Z',{color:'#ffffff',to:'#ece2cc',lift:3});M.hole(c,G.strip([[934,784],[920,740],[902,680]],u=>8-u*4),{color:'#d9746c',to:'#a83a44',depth:3})}});
  // the tube
  const TP=G.smooth([[1150,820],[1092,752],[1052,690],[1016,644],[960,620],[860,616],[740,616],[640,622],[566,646],[522,700],[508,776],[508,860],[512,950],[518,1040],[530,1120],[550,1196],[566,1270],[571,1350],[571,1440]],false)[0],NT=TP.length;
  const tube=S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<.02)return;const e=Math.max(5,Math.round(NT*m)),p=TP.slice(0,e);M.cut(c,rib(p,()=>50),{color:'#fff2c0',to:'#e8a83a',lift:15,rough:0,rim:2.2});M.cut(c,rib(p,()=>30),{color:'#4f7fd0',to:'#26428f',lift:0,rough:0,rim:0,sh:0});if(t>tHo+.1){c.save();trace(c,rib(p,()=>28));c.clip();c.globalAlpha*=clamp((t-tHo-.1)/.3);for(let i=0;i<16;i++){const k=((i*.618+t*.62)%1)*(e-14),q=p.slice(Math.floor(k),Math.floor(k)+13);if(q.length>3){trace(c,rib(q,h=>9*Math.sin(Math.PI*clamp(h*.94+.03))));c.fillStyle=i%2?'#ffffff':'#bfe0ff';c.fill()}}c.restore()}
     ink(c,[p.map(([x,y],i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(e-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[x+(b[1]-a[1])/d*17,y-(b[0]-a[0])/d*17]})],'#ffffff',6,.8);for(let i=12;i<e-6;i+=9){const a=p[i-1],b=p[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d;ink(c,[[[p[i][0]+nx*13,p[i][1]+ny*13],[p[i][0]+nx*24,p[i][1]+ny*24]]],'#7a4a0c',3,.7)}},{m:0});
  const alarm=S.dyn((c,t,n)=>{const a=n.get('m',t);if(a<.01)return;c.globalCompositeOperation='screen';haze(c,494,800,190,'#ff3a2a',a,230);c.globalCompositeOperation='source-over';haze(c,494,800,80,'#ffb09a',a*.6,120)},{m:0});
  SG.add(bulge,sec,breath,epi,ton,pal,sw,jawB,li,gl,ui,alarm,tube);
  // the door
  H.skin.to(tP7-.1,{flip:92},.58,'io');H.skin.hide(tP7+.5);S.sfx(tP7-.1,'slide',.8);
  breath.to(tP7,{m:1},.35,'out');
  // the wheel turns to night, the camera leans in on the floor of the mouth
  H.sky.to(tBu-.06,{rot:690},.8,'io');S.sfx(tBu,'whoosh',.5);
  sw.to(tOn,{m:.14},.4,'back').to(at('b7','case'),{m:.3},.4,'soft').to(tSw-.16,{m:1},.5,'soft');bulge.to(tSw-.1,{m:1},.55,'soft');ton.to(tOn+.1,{m:.12},.5,'soft').to(tSw-.12,{m:1},.44,'soft');epi.to(tSw-.05,{rot:-12},.42,'soft');pal.to(tSw-.02,{rot:7},.4,'soft');
  alarm.to(tBl,{m:.9},.12,'out').to(tBl+.24,{m:.35},.2).to(tAi,{m:.95},.12,'out').to(tAi+.2,{m:.4},.14).to(tWi,{m:0},.4);
  breath.to(tWi,{m:0},.3,'out');
  tube.to(tWi-.1,{m:1},.62,'soft');ton.to(tWi+.12,{m:.9},.3,'out');epi.to(tWi+.2,{rot:-4},.3,'back');
  S.sfx(tSw,'slide',.5).sfx(tBl+.02,'thud',1).sfx(tAi,'thud',.6).sfx(tWi,'slide',.7);
  // bedside monitor: the breath as a line, then how long the tube stayed
  const mo=pic(tP7,at('b8','Marked')+.12,{px:898,py:1232,order:2.9});
  mo.add(S.paper(G.rrect(728,1116,340,220,26),{color:'#35427f',to:'#10173c',lift:30,thick:9,plies:0,paint:c=>{M.cut(c,G.rrect(740,1128,316,196,18),{color:'#f0c566',to:'#9a6419',lift:3,rim:1.6});M.hole(c,G.rrect(746,1134,304,184,14),{color:'#0c1638',to:'#070c22',depth:12});const g=[];for(let i=1;i<10;i++)g.push([[746+i*30,1146],[746+i*30,1318]]);for(let i=1;i<6;i++)g.push([[746,1146+i*29],[1050,1146+i*29]]);ink(c,g,'#3d5aa8',1.5,.45)}}));
  const wave=S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<.02)return;c.save();c.globalAlpha*=m;c.beginPath();c.roundRect(748,1148,300,168,12);c.clip();const p=[];for(let i=0;i<=120;i++){const u=i/120,tt=t-(1-u)*1.5,k=tt<tShut?1:Math.max(0,1-(tt-tShut)*5);p.push([752+u*276,1232-52*k*Math.max(0,Math.sin(tt*5.6))*(.8+.2*Math.sin(tt*2))+18*k])}c.shadowColor=t<tShut?'#7fc0ff':'#ff5a4a';c.shadowBlur=22;ink(c,[p],t<tShut?'#bfe0ff':'#ff8a70',9);const e=p[p.length-1];c.fillStyle='#ffffff';c.beginPath();c.arc(e[0],e[1],10,0,TAU);c.fill();c.restore()},{m:1});mo.add(wave);
  const nm=S.text('72 h',{x:898,y:1190,size:114,color:'#ffe9ae',to:'#f0ab2c',lift:10,thick:8,edge:'#6b3208',paint:c=>M.foil(c,-10,-10,460,200,{a:.7,angle:-40})}),l2=S.dyn((c,t,n)=>{c.globalAlpha*=clamp(n.get('m',t));type(c,'intubated,',898,1272,34,'#fff2d2');type(c,'then recovered',898,1310,34,'#fff2d2')},{m:0});mo.add(nm,l2);
  mo.from(tP7+.1,{x:'+=420'},.42,'back');wave.to(tHo-.12,{m:0},.14,'lin');nm.from(tHo-.06,{s:.3,a:0},.3,'back');l2.to(tHo+.12,{m:1},.22,'out');mo.to(tHo-.02,{s:1.08},.1,'out').to(tHo+.08,{s:1},.4,'spring');S.sfx(tHo-.02,'pop',.8);
  // dark shoulder close to the lens
  put(mo,soft('M-180 1180 C-60 1230 60 1330 90 1560 L-200 1560Z',{color:'#0a0716',al:.85,blur:26}))}

 // ================= b8. The face measured against its own other side; then nerve and breath; then the hospital =================
 const tMk=at('b8','Marked'),tNv=at('b8','Nerve'),tHs=at('b8','hospital'),t9=at('b9','No');
 {const tSw=at('b8','swelling'),tUl=at('b8','ulcers'),tOr=at('b8','oral'),tSu=at('b8','surgeon'),FX=400,g=pic(tMk+.1,tNv+.36,{order:3}),W0=S.group({px:FX,py:1336,x:-26,s:.945});
  // the profile turns to face us
  H.to(tMk-.12,{x:'-=20'},.05,'lin');H.hd.to(tMk-.1,{sx:.02},.22,'in');H.hd.hide(tMk+.12);S.sfx(tMk-.1,'flip',.8);
  put(g,S.paper(full(430,1500),{color:'#1f6e78',to:'#0c2b3d',lift:0,rim:0,shadow:0,plies:0,rough:0,paint:c=>{const r=rng(4);for(let i=0;i<26;i++){const x=-140+i*56;M.cut(c,G.strip([[x+30,420],[x+18,900],[x,1500]],()=>64),{color:i%2?'#26828c':'#1f6f7b',to:'#0f3a4b',lift:7,rough:.2,rim:1.2})}haze(c,700,820,560,'#9fe6e0',.35,420);vig(c,560,940,420,980,.8,'#03101c')}}));
  // two halves of one face: left as it should be, right swollen to exactly 1.3 times at the level of the mouth
  const HN=[[0,400],[300,430],[372,560],[386,700],[382,820],[364,930],[335,1040],[296,1124],[232,1212],[146,1280],[66,1308],[0,1314]],HW=[[0,400],[300,430],[372,560],[388,700],[396,810],[418,920],[435.5,1040],[424,1126],[372,1216],[270,1288],[130,1326],[0,1320]],mh=m=>HN.map((p,i)=>[lerp(p[0],HW[i][0],m),lerp(p[1],HW[i][1],m)]),half=(P,d)=>G.smooth(P,false)[0].map(([x,y])=>[FX+d*x,y]),faceAt=m=>[[...half(HN,-1),...half(mh(m),1).reverse()]];
  const f=S.group({px:FX,py:960});g.add(W0);W0.add(f);
  // hair and neck behind
  f.add(S.paper(G.smooth([[FX-430,380],[FX-452,700],[FX-420,930],[FX-360,1010],[FX+360,1010],[FX+430,930],[FX+456,700],[FX+430,380]]),{color:'#40241d',to:'#1c0d0c',lift:16,plies:0,rough:1.5,paint:c=>{const A=[],Bq=[];for(let i=0;i<60;i++){const d=i%2?1:-1,x=FX+d*(380+((i*37)%70));(i%4<2?A:Bq).push([[x-d*10,380],[x+d*6,640],[x,860],[x-d*30,1010]])}M.lines(c,A,{color:'#120706',w:9,a:.6,taper:.2});M.lines(c,Bq,{color:'#7b4b38',w:5,a:.5,taper:.3})}}));
  f.add(S.paper(G.svg(`M${FX-190} 1130 C${FX-200} 1260 ${FX-230} 1340 ${FX-420} 1410 L${FX-520} 1560 L${FX+560} 1560 L${FX+440} 1410 C${FX+260} 1350 ${FX+206} 1260 ${FX+200} 1130Z`),{color:'#b9775a',to:'#7c4532',lift:14,plies:0,paint:c=>{haze(c,FX,1290,330,'#2c1210',.7,110);crease(c,[[[FX-150,1300],[FX-90,1380],[FX-50,1460]],[[FX+150,1300],[FX+90,1380],[FX+50,1460]]],'#5c2a20',16,.4,.3)}}));
  const Ey=(c,d,o,gz=0)=>{const x=FX+d*158,y=742,e=(X,Y)=>[x+d*X,y+Y],s=G.smooth([e(-74,8),e(-36,-22*o),e(8,-30*o),e(50,-18*o),e(78,-2),e(44,20*o),e(0,28*o),e(-44,20*o)]);M.cut(c,G.smooth([e(-96,14),e(-40,-54),e(16,-62),e(70,-44),e(104,-6),e(56,44),e(0,54),e(-56,42)]),{color:'#d3946f',to:'#a8654a',lift:5,rim:1.2});M.hole(c,s,{color:'#fff8ec',to:'#dcc8b8',depth:8,paint:q=>{const X=x+4+gz,Y=y-1;q.fillStyle='#5a2c12';q.beginPath();q.arc(X,Y,29,0,TAU);q.fill();q.fillStyle='#a5641f';q.beginPath();q.arc(X,Y,23,0,TAU);q.fill();const L=[];for(let i=0;i<26;i++){const a=i/26*TAU;L.push([[X+Math.cos(a)*12,Y+Math.sin(a)*12],[X+Math.cos(a)*22,Y+Math.sin(a)*22]])}ink(q,L,'#f0b64a',2,.7);q.fillStyle='#0c0710';q.beginPath();q.arc(X,Y,12,0,TAU);q.fill();q.fillStyle='#fff';q.beginPath();q.arc(X-9,Y-10,6.5,0,TAU);q.fill()}});crease(c,[[e(-82,10),e(-36,-30*o),e(12,-37*o),e(54,-24*o),e(88,-4)]],'#1d0d10',13,.95,.1);crease(c,[[e(-70,-34),e(-20,-60),e(30,-60),e(80,-36)],[e(-60,46),e(0,60),e(60,42)]],'#7a3b2a',7,.6,.5);const La=[];for(let i=0;i<9;i++){const u=i/8;La.push([e(lerp(-10,84,u),lerp(-37,-8,u*u)),e(lerp(-2,104,u),lerp(-52,-24,u*u))])}M.lines(c,La,{color:'#1d0d10',w:6,taper:true});
    const Br=[],r=rng(d+5);for(let i=0;i<54;i++){const u=i/54,X=lerp(-86,104,u),Y=-112+u*26-Math.sin(u*2.6)*16+(r()-.5)*14;Br.push([e(X,Y),e(X+14,Y-10+u*8),e(X+34,Y-10+u*20)])}M.lines(c,Br,{color:'#2c1512',w:8,a:.95,taper:true})};
  const nM=x=>G.smooth(x);
  // skin sheet: one face, its right half pushed out by m. Features ride with it
  const skinF=S.dyn((c,t,n)=>{const m=n.get('m',t),s=faceAt(m);M.cut(c,s,{color:'#dda37c',to:'#b06c4b',lift:26,rim:2.2,rough:0,seed:3,paint:q=>{haze(q,FX-120,600,420,'#ffe3c2',.7,200);haze(q,FX-250,960,240,'#ffd0a8',.4,240);haze(q,FX-330,1180,260,'#6e3626',.55,300);haze(q,FX+40,1330,300,'#6e3626',.5,70);
     // the swollen cheek: hot, tight, shining
     if(m>.02){haze(q,FX+290,1050,300,'#d5342f',.85*m,250);haze(q,FX+250,1000,130,'#fff0dc',.75*m,90);for(let i=0;i<4;i++)M.vessels(q,{from:[FX+190+i*40,1160-i*50],dir:-30+i*14,len:120,w:4,depth:3,seed:i+31,color:'#a01f2c',a:.55*m,lift:.6})}}})},{m:0});
  const feat=S.group();
  const eyes=S.dyn((c,t,n)=>{const o=n.get('m',t);const z=n.get('z',t)||0;Ey(c,-1,o,z);Ey(c,1,o*.8,z)},{m:1.12});
  const nose=S.paper(`M${FX-62} 560 C${FX-30} 640 ${FX-30} 700 ${FX-32} 760 C${FX-34} 820 ${FX-56} 856 ${FX-84} 884 C${FX-102} 910 ${FX-84} 944 ${FX-52} 938 C${FX-30} 956 ${FX+30} 956 ${FX+52} 938 C${FX+84} 944 ${FX+102} 910 ${FX+84} 884 C${FX+56} 856 ${FX+34} 820 ${FX+32} 760 C${FX+30} 700 ${FX+30} 640 ${FX+62} 560Z`,{color:'#e6b08a',to:'#b87350',lift:14,thick:3,plies:0,rough:.4,paint:c=>{haze(c,FX-14,800,60,'#fff0d8',.8,130);haze(c,FX,960,90,'#6e3626',.6,30);for(const d of[-1,1]){M.hole(c,G.blob(FX+d*34,928,20,10,{seed:4,amp:.08}),{color:'#3f1614',depth:5});crease(c,[[[FX+d*88,880],[FX+d*76,912],[FX+d*60,936]]],'#7a3b2a',7,.6,.4)}}});
  // mouth, pulled to the healthy side
  const mth=S.group({px:FX,py:1080});mth.add(S.paper(`M${FX-150} 1078 C${FX-90} 1030 ${FX-40} 1022 ${FX} 1034 C${FX+40} 1022 ${FX+90} 1036 ${FX+130} 1092 C${FX+80} 1150 ${FX-90} 1152 ${FX-150} 1078Z`,{color:'#3f0e1a',to:'#260810',lift:4,thick:0,plies:0,rough:.3,paint:c=>{for(let i=-3;i<3;i++)M.cut(c,G.rrect(FX+i*30-2,1078,29,50,8),{color:'#fffaf0',to:'#dccdb2',lift:4});M.cut(c,`M${FX-130} 1118 C${FX-60} 1102 ${FX+60} 1102 ${FX+120} 1118 L${FX+120} 1160 L${FX-130} 1160Z`,{color:'#e08a92',to:'#b4525e',lift:4})}}),
    S.paper(`M${FX-158} 1080 C${FX-96} 1024 ${FX-44} 1006 ${FX} 1022 C${FX+44} 1006 ${FX+92} 1028 ${FX+138} 1094 C${FX+84} 1062 ${FX+40} 1056 ${FX} 1062 C${FX-44} 1054 ${FX-96} 1056 ${FX-158} 1080Z`,{color:'#cf6f68',to:'#97404a',lift:10,thick:3,plies:0,rough:.4}),
    S.paper(`M${FX-150} 1080 C${FX-100} 1120 ${FX-50} 1130 ${FX} 1130 C${FX+50} 1132 ${FX+92} 1124 ${FX+132} 1096 C${FX+100} 1176 ${FX+40} 1190 ${FX-6} 1188 C${FX-70} 1186 ${FX-120} 1150 ${FX-150} 1080Z`,{color:'#e08a82',to:'#a94a50',lift:12,thick:3,plies:0,rough:.4,paint:c=>{haze(c,FX-20,1150,110,'#fff0e6',.75,18);const L=[];for(let i=0;i<18;i++)L.push([[FX-110+i*13,1128],[FX-106+i*12,1176]]);ink(c,L,'#8c3a42',1.8,.4)}}));
  feat.add(eyes,nose,mth);f.add(skinF,feat);
  // fold from nose to mouth, only on the healthy side: the swelling has wiped out the other
  const fo=S.dyn((c,t)=>{const m=skinF.get('m',t);crease(c,[[[FX-100,930],[FX-150,990],[FX-176,1060]]],'#7a3b2a',12,.6,.5);if(m<.9){c.globalAlpha*=1-m;crease(c,[[[FX+100,930],[FX+150,990],[FX+176,1060]]],'#7a3b2a',12,.6,.5)}});f.add(fo);
  f.set(-1e8,{sx:.03});f.to(tMk+.1,{sx:1},.3,'out');
  skinF.to(tSw-.12,{m:1.06},.34,'soft').to(tSw+.24,{m:1},.3,'spring');eyes.k.z=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];eyes.to(tSw,{m:.98},.3,'out').to(tSw+.1,{z:13},.16,'out').to(tUl,{z:-9},.16,'out').to(tOr-.05,{z:12},.16,'out');mth.to(tSw-.05,{x:-12,rot:3},.35,'soft');
  // the healthy side, mirrored: a stitched gold line shows where this cheek should be
  const seam=S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<.02)return;const p=half(HN.slice(3),1),e=Math.round(p.length*m);c.save();c.lineCap='round';c.setLineDash([20,15]);for(const[col,w,dy]of[['rgba(40,8,8,.75)',11,3],['#ffd970',7,0]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();p.slice(0,e).forEach(([x,y],i)=>i?c.lineTo(x+dy,y+dy):c.moveTo(x+dy,y+dy));c.stroke()}c.restore()},{m:0});W0.add(seam);seam.to(tSw+.02,{m:1},.4,'io');
  // brass caliper, opened from that line to the skin
  const cal=S.group({px:0,py:0,x:0,y:1040});W0.add(cal);const br={color:'#f3c768',to:'#96601a',lift:18,thick:6,plies:0,rough:.2},X0=FX+335,X1=FX+435.5;
  const beam=S.paper(G.rrect(X0-26,64,560,52,8),{...br,paint:c=>{M.foil(c,X0-26,64,560,52,{a:.7,angle:-40});for(let i=0;i<40;i++)ink(c,[[[X0+i*10.05,112],[X0+i*10.05,i%5?98:84]]],'#4a2608',i%5?2.4:3.6,.9)}}),ja=S.paper(`M${X0} -24 L${X0} 128 L${X0-34} 128 L${X0-34} 40 C${X0-34} 10 ${X0-14} -4 ${X0} -24Z`,br),jb=S.paper(`M${X1} -24 L${X1} 128 L${X1+66} 128 L${X1+66} 46 C${X1+40} 34 ${X1+14} 6 ${X1} -24Z`,{...br,paint:c=>{M.foil(c,X1,-24,70,160,{a:.6,angle:-40});M.cut(c,G.ellipse(X1+36,92,15,15,24),{color:'#fff0c0',to:'#b97a22',lift:5})}});
  cal.add(beam,ja,jb);cal.from(tSw-.02,{x:'+=460'},.3,'out');jb.set(-1e8,{x:-X1+X0+4});jb.to(tSw+.2,{x:0},.34,'back');S.sfx(tSw+.22,'tick',.8);
  const num=S.text('30%',{x:930,y:716,size:122,color:'#ffe9ae',to:'#f0ab2c',lift:14,thick:10,edge:'#6b3208',paint:c=>M.foil(c,-10,-10,460,220,{a:.7,angle:-40})}),lab=S.group({x:930,y:852});lab.add(S.paper(G.rrect(-132,-66,264,134,16),{px:0,py:0,color:'#0f3a4b',to:'#081f2e',lift:14,thick:5,plies:0,paint:c=>{type(c,'swelling',0,-24,34,'#fff2d2');type(c,'cut-off,',0,14,34,'#fff2d2');type(c,'expert opinion',0,52,34,'#fff2d2')}}));g.add(num,lab);
  num.from(tSw+.12,{s:.3,a:0},.3,'back');lab.from(tSw+.3,{y:'-=40',a:0},.26,'out');S.sfx(tSw+.14,'pop',.8);
  // lens on the lip: an ulcer, layer by layer
  const ln=S.group({x:FX-128,y:1206});g.add(ln);const LR=176;
  ln.add(S.paper(limb([[-20,40],[-150,210],[-260,350]],54,60),{color:'#5a3a24',to:'#2a160c',lift:20,thick:7,plies:0}),
   S.paper(G.ellipse(0,0,LR,LR,120),{px:0,py:0,color:'#e7a19c',to:'#a84556',lift:20,thick:0,plies:0,rough:0,rim:0,paint:c=>{
     // inside of the lower lip and gum, with two crowns
     haze(c,-60,-60,190,'#ffd9d0',.7,120);for(const x of[-104,-20,64,148])M.cut(c,G.rrect(x-40,-230,80,150,20),{color:'#fffaf0',to:'#d9c8a8',lift:8,rim:1.8});M.cut(c,G.smooth([[-200,-96],[-146,-110],[-104,-86],[-62,-112],[-20,-88],[22,-112],[64,-88],[106,-112],[148,-90],[200,-100],[200,-10],[80,10],[-60,8],[-200,-6]]),{color:'#ee9aa0',to:'#c25f6c',lift:8,rim:1.6});M.vessels(c,{from:[-150,10],dir:40,len:150,w:5,depth:4,seed:3,color:'#b03242',a:.7,lift:1});M.vessels(c,{from:[150,10],dir:130,len:150,w:5,depth:4,seed:8,color:'#b03242',a:.7,lift:1});
     haze(c,10,52,150,'#c41f2c',.9,112);const U=k=>G.blob(12,54,k,k*.68,{seed:5,amp:.12,n:14});M.cut(c,U(98),{color:'#c9303a',to:'#8c1826',lift:4,rim:1.6});M.hole(c,U(78),{color:'#f6e2a4',to:'#cda356',depth:13});M.hole(c,U(56),{color:'#ecd08a',to:'#b98a42',depth:9});M.hole(c,U(30),{color:'#a8864e',to:'#6e5028',depth:9})}}),
   S.dyn(c=>{const q=c.createLinearGradient(-LR,-LR,LR,LR);q.addColorStop(0,'rgba(255,255,255,.4)');q.addColorStop(.35,'rgba(255,255,255,.04)');q.addColorStop(.42,'rgba(255,255,255,.18)');q.addColorStop(.52,'rgba(255,255,255,.02)');q.addColorStop(1,'rgba(10,6,20,.35)');c.fillStyle=q;c.beginPath();c.arc(0,0,LR-6,0,TAU);c.fill()}),
   S.paper(G.add(G.ellipse(0,0,LR+18,LR+18,130),G.ellipse(0,0,LR-8,LR-8,120)),{px:0,py:0,color:'#f3c768',to:'#8f5a16',lift:16,thick:7,plies:0,rough:0,paint:c=>M.foil(c,-200,-200,400,400,{a:.85,angle:-40})}));
  ln.from(tUl-.2,{x:'-=420',y:'+=360',rot:-30},.34,'out');ln.to(tUl+.14,{s:1.05},.1,'out').to(tUl+.24,{s:1},.4,'spring');S.sfx(tUl-.1,'slide',.5).sfx(tUl+.12,'tap',.6);
  // the oral surgeon: cap, loupes with a lamp, mask, gown. Comes in from the right with the light on
  const su=S.group({x:832,y:1010});g.add(su);
  su.add(S.paper('M-330 520 C-330 330 -250 250 -120 214 L120 214 C250 250 340 330 350 520Z',{color:'#4bb0a2',to:'#1a5f5f',lift:26,thick:8,plies:0,paint:c=>{crease(c,[[[-90,226],[-40,330],[0,380]],[[90,226],[40,330],[0,380]],[[-250,330],[-220,420],[-226,520]],[[250,330],[220,420],[230,520]]],'#0f4646',13,.6,.4)}}),
   S.paper('M-84 130 L-92 240 C-60 290 60 290 92 240 L84 130Z',{color:'#8a5a44',to:'#5c3526',lift:8,plies:0}),
   ...[-1,1].map(d=>S.paper(G.blob(d*196,-30,30,52,{seed:3,amp:.05}),{color:'#a8715a',to:'#7a4634',lift:8,plies:0})),
   S.paper(G.smooth([[-190,-170],[-198,-40],[-176,70],[-120,160],[0,206],[120,160],[176,70],[198,-40],[190,-170],[0,-230]]),{color:'#b97f63',to:'#875039',lift:20,thick:6,plies:0,rough:.4,paint:c=>{haze(c,-70,-90,170,'#ffdcbc',.5,100);for(const d of[-1,1]){const Br=[];for(let i=0;i<30;i++){const u=i/30;Br.push([[d*lerp(28,140,u),-96-Math.sin(u*2.4)*20+(i%3)*5],[d*lerp(44,156,u),-104-Math.sin(u*2.4)*18+u*12]])}M.lines(c,Br,{color:'#1c0f0c',w:9,taper:true})}}}),
   S.paper('M-186 2 C-130 -18 -60 -26 0 -12 C60 -26 130 -18 186 2 C186 90 150 176 0 218 C-150 176 -186 90 -186 2Z',{color:'#eaf6fb',to:'#9fc4da',lift:16,thick:5,plies:0,rough:.4,paint:c=>{for(const[y,b]of[[36,16],[76,18],[116,18],[152,14]]){crease(c,[[[-170+y*.3,y],[0,y+b],[170-y*.3,y]]],'#5c86a3',11,.6,.9)}haze(c,-70,30,110,'#ffffff',.9,60)}}),
   S.paper('M-206 -118 C-226 -230 -170 -340 0 -352 C170 -340 226 -230 206 -118 C140 -160 70 -172 0 -172 C-70 -172 -140 -160 -206 -118Z',{color:'#57bdae',to:'#1f6d6c',lift:20,thick:7,plies:0,rough:.6,paint:c=>{const r=rng(5);for(let j=0;j<5;j++)for(let i=0;i<8;i++){const x=-196+i*56+(j%2)*28,y=-336+j*42;M.cut(c,G.tf(G.svg('M0 -13 C4 -13 6 -18 11 -18 C19 -18 21 -8 17 1 C14 8 14 20 8 20 C3 20 5 7 0 7 C-5 7 -3 20 -8 20 C-14 20 -14 8 -17 1 C-21 -8 -19 -18 -11 -18 C-6 -18 -4 -13 0 -13Z'),{x,y,rot:r()*40-20,s:.74}),{color:'#e6faf3',to:'#a9ddd0',lift:2,rough:0})}crease(c,[[[-204,-128],[-110,-176],[0,-188],[110,-176],[204,-128]]],'#0f4646',14,.7,.5)}}));
  const lou=S.group({y:-34});su.add(lou);for(const d of[-1,1])lou.add(S.paper(G.rrect(d*86-72,-46,144,92,30),{color:'#28304f',to:'#0c1024',lift:12,thick:5,plies:0,rough:0,paint:c=>M.hole(c,G.rrect(d*86-60,-35,120,70,22),{color:'#c98f72',to:'#8e5a44',depth:6})}),S.paper(G.ellipse(d*78,6,52,52,60),{color:'#454f7a',to:'#12172f',lift:20,thick:12,plies:0,rough:0,paint:c=>{M.cut(c,G.ellipse(d*78,6,42,42,60),{color:'#1a2145',to:'#0a0d20',lift:0});const q=c.createRadialGradient(d*78-12,-8,4,d*78,6,38);q.addColorStop(0,'#fff2b8');q.addColorStop(.3,'#c58af0');q.addColorStop(.7,'#4a3fa8');q.addColorStop(1,'#141a44');c.fillStyle=q;c.beginPath();c.arc(d*78,6,36,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.ellipse(d*78-13,-8,9,6,-.6,0,TAU);c.fill()}}));
  lou.add(S.paper(G.rrect(-18,-22,36,16,7),{color:'#454f7a',to:'#12172f',lift:6,plies:0}),S.paper(G.rrect(-34,-116,68,62,16),{color:'#e6edf5',to:'#7f90a9',lift:14,thick:6,plies:0,paint:c=>{c.fillStyle='#fffbe0';c.beginPath();c.arc(0,-84,21,0,TAU);c.fill()}}));
  const ray=S.group();ray.add(soft([[[-20,-128],[-640,60],[-420,360],[6,-104]]],{color:'#fff2c4',al:.5,blur:20,z:0}),S.dyn(c=>haze(c,0,-86,110,'#fff6d0',.95)));ray.set(-1e8,{a:0});su.add(ray);
  su.from(tOr-.22,{x:'+=560',rot:7},.36,'out');ray.to(tSu,{a:1},.1,'out').to(tSu+.1,{a:.55},.12).to(tSu+.22,{a:.92},.14);S.sfx(tOr-.2,'slide',.7).sfx(tSu,'tick',.9);
  f.to(tOr-.2,{x:-70},.4,'io');ln.to(tOr-.2,{x:'-=26'},.4,'io');for(const n of[seam,cal])n.exit(tOr-.24,{a:0,x:'-=70'},.22,'out');num.exit(tOr-.24,{y:'-=130',a:0},.24,'in');lab.exit(tOr-.24,{x:'+=220',a:0},.22,'in');
  g.sway({y:3,period:3.6})}

 // ================= b8, second half. Through the loupe: the lip goes numb, the breath breaks. Then the ambulance =================
 {const tSg=at('b8','signs'),tTr=at('b8','trouble'),tBr=at('b8','breathing'),L0=[911,982],g=pic(tNv-.14,tHs+.3,{px:540,py:930});
  // under the skin: muscle, the edge of the jaw, the nerve coming out of its hole
  const win=G.smooth([[646,1096],[706,1010],[800,968],[920,952],[1040,926],[1180,900],[1180,1440],[980,1420],[820,1372],[716,1290],[656,1196]]);
  put(g,S.paper(full(560,1500),{color:'#b4414e',to:'#5e1626',lift:0,rim:0,shadow:0,plies:0,rough:0,paint:c=>{const A=[],Bq=[];for(let i=0;i<40;i++){const y=880+i*15;(i%2?A:Bq).push(G.smooth([[600,y+90],[800,y+Math.sin(i)*8],[1180,y-90]],false)[0])}M.lines(c,A,{color:'#4c0f1c',w:7,a:.6,taper:.1});M.lines(c,Bq,{color:'#e88a86',w:4,a:.55,taper:.1})}}),
   S.paper(G.smooth([[770,1190],[860,1110],[1000,1070],[1190,1050],[1190,1460],[960,1460],[830,1380],[764,1290]]),{color:'#fbeac6',to:'#cf9f5e',lift:18,thick:7,plies:0,rough:.7,paint:c=>{const s=G.smooth([[800,1206],[880,1140],[1010,1102],[1190,1086],[1190,1460],[970,1430],[850,1356],[800,1286]]);M.trabecle(c,s,{seed:9,pitch:31,open:.86,strut:.3,mid:'#ae6040',mid2:'#84382c',deep:'#531a22'});M.hole(c,G.blob(972,1236,62,50,{seed:4,amp:.05}),{color:'#5a1a20',to:'#2c0a12',depth:16,rim:2.4,lip:6})}}));
  // the spill that has reached it
  const sp=put(g,S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<.03)return;const s=k=>splat([[200,190,44,.0,10],[120,120,40,.1,0],[-20,150,46,.05,0],[-70,120,34,.1,8]],{rx:104,ry:84,sd:6})(980,1240,m,k);wet(c,s(1.18),'#a81c30','#6a1022',{lift:9});wet(c,s(1),'#f6c23e','#dd8a1e',{lift:8,rim:1.8});wet(c,s(.62),'#ffe38a','#f2b83c',{lift:6});for(let i=0;i<11;i++){const a=i*2.4,d=(24+(i*37)%66)*m;bead(c,980+Math.cos(a)*d,1240+Math.sin(a)*d*.8,4+i%4*2)}},{m:.55}));
  // skin with a window cut in it
  const SKp={color:'#e0a780',to:'#b26e4d'};
  put(g,S.paper(G.add(full(520,1500),win),{...SKp,lift:24,thick:9,plies:0,rough:0,rim:2.4,paint:c=>{haze(c,260,760,460,'#ffe6c8',.75,340);haze(c,540,1230,330,'#ffd9b6',.55,150);haze(c,1010,800,380,'#d5342f',.55,220);haze(c,540,1130,300,'#7a3b2a',.6,46);haze(c,60,1260,360,'#6e3626',.6,330);haze(c,540,690,190,'#7a3b2a',.5,60);
    const r=rng(7);for(let i=0;i<900;i++){const x=r()*1160-40,y=600+r()*840;c.fillStyle=r()>.5?'rgba(110,52,34,.16)':'rgba(255,236,212,.2)';c.beginPath();c.arc(x,y,1.6+r()*2.6,0,TAU);c.fill()}
    // groove under the nose, folds to the corners
    crease(c,[[[508,690],[500,740],[486,786]],[[572,690],[580,740],[594,786]]],'#8c4a35',14,.5,.7);crease(c,[[[330,640],[250,740],[178,860],[150,960]]],'#7a3b2a',24,.6,.6);crease(c,[[[380,1146],[470,1168],[610,1168],[700,1146]]],'#7a3b2a',18,.55,.6)}}),
   S.dyn(c=>{c.save();trace(c,G.offset(win,7));c.lineWidth=12;c.strokeStyle='rgba(255,214,176,.9)';c.stroke();trace(c,G.offset(win,1));c.lineWidth=5;c.strokeStyle='#d5575c';c.stroke();c.restore()}),
   S.paper('M352 560 C340 620 318 640 330 676 C346 706 396 704 426 690 C462 722 618 722 654 690 C684 704 734 706 750 676 C762 640 740 620 728 560Z',{color:'#eab792',to:'#b9754f',lift:18,thick:5,plies:0,rough:.4,paint:c=>{haze(c,500,610,110,'#fff0dc',.8,70);for(const d of[-1,1])M.hole(c,G.smooth([[540+d*44,676],[540+d*70,650],[540+d*126,650],[540+d*140,672],[540+d*104,690]]),{color:'#4a1816',to:'#1c0808',depth:9});haze(c,540,714,170,'#7a3b2a',.5,24)}}));
  // mouth: o = how far it opens, d = how far the numb corner hangs
  const mo=put(g,S.dyn((c,t,n)=>{const o=n.get('m',t),d=n.get('z',t),Lc=[206,902],Rc=[874,900+d],up=[Lc,[320,838],[452,784],[540,808],[628,784],[760,842+d*.3],Rc],ui=[Rc,[742,886+d*.45-o*.1],[540,878-o*.14],[338,886-o*.1],Lc],li=[Lc,[338,900+o*.8],[540,914+o],[742,902+o*.8+d*.5],Rc],lo=[Rc,[784,1004+o*.8+d*.7],[656,1086+o+d*.4],[540,1104+o],[424,1086+o],[292,1000+o*.8],Lc],ln=(a,b)=>[[...G.smooth(a,false)[0],...G.smooth(b,false)[0]]];
    M.cut(c,ln([Lc,[338,868],[540,850],[742,872+d*.4],Rc],[Rc,[742,930+o*.8+d*.5],[540,940+o],[338,930+o*.8],Lc]),{color:'#3a0c18',to:'#170409',lift:0,rough:0,rim:0,sh:0,paint:q=>{M.cut(q,G.smooth([[300,1010+o],[400,930+o*.7],[540,946+o*.6],[680,934+o*.7],[790,1010+o],[540,1080+o]]),{color:'#d9656c',to:'#8c2c40',lift:6});for(let i=-4;i<4;i++){const w=i===-1||i===0?82:i===-2||i===1?66:58,x=540+(i<0?-1:1)*[41,115,177,235][i<0?-i-1:i];M.cut(q,G.rrect(x-w/2,800,w,(i===-1||i===0?116:104)-Math.abs(i)*2,17),{color:'#fffaf0',to:'#d9c8a8',lift:7,rim:1.8,paint:z=>haze(z,x-w*.2,868,26,'#ffffff',.9,40)})}}});
    M.cut(c,ln(up,ui),{color:'#d27069',to:'#96404a',lift:12,rough:0,rim:2,paint:q=>{haze(q,430,820,110,'#ffd9cc',.6,18);haze(q,650,824,100,'#ffd9cc',.5,18);const Q=[];for(let i=0;i<34;i++){const x=250+i*18;Q.push([[x,800],[x+(540-x)*.05,890]])}ink(q,Q,'#7a2c38',2.4,.35)}});
    M.cut(c,ln(li,lo),{color:'#e58d84',to:'#a4454d',lift:16,rough:0,rim:2.2,paint:q=>{haze(q,480,1010+o,210,'#fff2ea',.85,34);const Q=[];for(let i=0;i<40;i++){const x=230+i*16;Q.push([[x,906+o*.8],[x+(540-x)*.08,1010+o],[x+(540-x)*.2,1096+o]])}ink(q,Q,'#8c3a42',2.8,.38);haze(q,800,980+d+o,190,'#6d6f94',clamp(d/46)*.85,130)}})},{m:26}));mo.k.z=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];
  // the nerve: a cable with branches to lip and chin; a light at every end. The lights die from the hole outwards
  const NV=[[[972,1236],[900,1180],[820,1120],[770,1070],[746,1010]],[[972,1236],[880,1200],[780,1150],[694,1110],[650,1050]],[[972,1236],[870,1226],[750,1196],[610,1160],[540,1064]],[[972,1236],[870,1262],[740,1250],[580,1226],[430,1180]],[[972,1236],[890,1300],[770,1316],[640,1300],[520,1280]]].map(p=>G.smooth(p,false)[0]);
  put(g,S.dyn((c,t,n)=>{const off=n.get('m',t);for(let k=NV.length-1;k>=0;k--){const p=NV[k],w=u=>lerp(24,7,Math.pow(u,.6));M.cut(c,rib(p,w),{color:'#ffe9a8',to:'#dba23c',lift:8,rough:0,rim:1.4,tex:.3})}
    for(let k=0;k<NV.length;k++){const p=NV[k],N=p.length,cut=Math.floor(clamp(off*1.25-k*.05)*(N-1));if(cut>2){c.save();trace(c,rib(p.slice(0,cut+1),u=>lerp(25,25-17*cut/N,u)));c.fillStyle='#5f6690';c.globalAlpha=.94;c.fill();c.restore();ink(c,[p.slice(0,cut+1).map(([x,y])=>[x-1,y-4])],'#a9b2d8',3,.6)}
     // running light, only where the nerve still works
     const u=((t*1.5+k*.23)%1),q=Math.floor((1-u)*(N-1));if(q>cut){c.save();c.shadowColor='#fff6c8';c.shadowBlur=26;c.fillStyle='#fffbe6';c.beginPath();c.arc(...p[q],9,0,TAU);c.fill();c.restore()}
     const e=p[N-1],on=clamp(1-(off*1.25-k*.05-.86)*8);if(on>0)haze(c,...e,62,'#ffe48a',.95*on);M.cut(c,G.ellipse(...e,15,15,24),{color:on>.5?'#fff3b8':'#7c84ac',to:on>.5?'#f2b83c':'#4a527c',lift:6,rough:0})}},{m:0})).to(tSg-.06,{m:1},.46,'lin');
  mo.to(tSg+.02,{z:44},.36,'back');sp.to(tNv-.05,{m:1},.5,'soft');S.sfx(tNv-.1,'whoosh',.6).sfx(tSg+.3,'drop',.6);
  // breath: ribbons out of the open mouth; then only scraps
  const br=put(g,S.dyn((c,t,n)=>{const a=n.get('m',t);if(a<.02)return;const cut=t>tBr-.1;for(let i=0;i<(cut?9:11);i++){const A=Math.PI+[-.5,.42,-.12,.68,.16,-.74,.3,-.3,.55,.04,-.62][i],u=((t*(cut?1.7:1.05)+i*.377)%1),R1=cut?90:900,s0=60+u*R1,len=cut?46:380,q=[];for(let k=0;k<=16;k++){const s=s0-len*(1-k/16);if(s<20)continue;const z=A+Math.sin(s*.0085+i*1.7)*.2*clamp(s/260);q.push([520+Math.cos(z)*s*1.02,936+Math.sin(z)*s*.66])}if(q.length<5)continue;const al=a*Math.sin(Math.PI*clamp(u*.9+.08)),w=h=>(cut?22:18+24*h)*Math.pow(Math.sin(Math.PI*clamp(h*.94+.03)),.7);c.save();c.globalAlpha*=al;c.shadowColor=cut?'rgba(120,0,0,.9)':'rgba(14,40,110,.75)';c.shadowBlur=14;c.shadowOffsetX=5;c.shadowOffsetY=9;trace(c,rib(q,w));c.fillStyle=cut?'#ff7d62':i%2?'#cfe5ff':'#86b8f7';c.fill();c.shadowColor='rgba(0,0,0,0)';ink(c,[q.slice(2,-2).map(([x,y])=>[x,y-6])],'#ffffff',3,.55);c.restore()}},{m:0}));
  br.to(tTr-.22,{m:1},.2,'out');mo.to(tTr-.16,{m:92},.24,'out').to(tTr+.14,{m:60},.16,'io').to(tBr-.06,{m:112},.18,'out').to(tBr+.2,{m:52},.2,'io').to(tBr+.46,{m:104},.18,'out');S.sfx(tTr-.1,'whoosh',.5).sfx(tBr,'thud',.6);
  put(g,S.dyn((c,t,n)=>{const a=n.get('m',t);if(a>.01){vig(c,540,940,330,900,a,'#4a0410')}},{m:.12})).to(tTr,{m:.75},.3).to(tBr,{m:.95},.2);
  put(g,soft('M-180 1200 C-60 1230 90 1320 150 1560 L-200 1560Z',{color:'#1a0710',al:.86,blur:26}));
  g.set(-1e8,{s:1.12});g.to(tNv-.14,{s:1},.5,'out').to(tTr-.1,{s:1.05},1.1,'io');
  iris(g,t=>{const u=E.io(clamp((t-tNv+.14)/.36));if(u>=1)return null;return disc(lerp(L0[0],540,u),lerp(L0[1],940,u),lerp(40,1150,u))},3.1,{rimW:8,rim:'#1a2145'})}

 // hospital at night. The ambulance brakes under the canopy, the doors open
 {const tNw=at('b8','now'),g=pic(tHs-.16,t9+.24,{order:3.2}),win=(c,x,y,w,h,on,k)=>{M.hole(c,G.rrect(x,y,w,h,5),{color:on?'#ffdc8a':'#1c2a5c',to:on?'#e8963a':'#0e1638',depth:8,rim:1.6,paint:q=>{if(on){haze(q,x+w*.5,y+h*.2,w*.7,'#fff6d0',.8);q.fillStyle='rgba(74,30,20,.78)';if(k===0){q.beginPath();q.arc(x+w*.36,y+h*.42,w*.12,0,TAU);q.fill();q.beginPath();q.roundRect(x+w*.18,y+h*.56,w*.36,h*.6,w*.12);q.fill()}else if(k===1){q.fillRect(x+w*.68,y+h*.16,w*.045,h);q.beginPath();q.roundRect(x+w*.56,y+h*.18,w*.2,h*.24,4);q.fill();q.fillRect(x+w*.1,y+h*.76,w*.5,h*.12)}else if(k===2){for(let i=0;i<6;i++)q.fillRect(x,y+i*h*.09,w,h*.05)}}ink(q,[[[x+w/2,y],[x+w/2,y+h]]],on?'#8a4a1c':'#3a4c8c',4,.9)}})};
  put(g,S.paper(full(430,1500),{color:'#33428c',to:'#0f1740',lift:0,rim:0,shadow:0,plies:0,rough:0,paint:c=>{for(let j=0;j<3;j++){M.cut(c,G.rect(-160,520+j*214,1400,200),{color:j%2?'#3a4b9a':'#35458f',to:'#1a2456',lift:9,rough:.3});for(let i=0;i<9;i++)win(c,-34+i*130,562+j*214,86,128,[1,0,1,1,0,1,1,1,0,1,1,0,1,0,1,1,0,1,1,1,0,1,0,1,1,1,0][i+j*9],(i*5+j*3)%4)}haze(c,210,1010,460,'#ffb35e',.42,360);vig(c,480,980,420,1000,.72,'#040616')}}));
  // canopy, sign and doors
  const dr=S.group();g.add(dr);dr.add(S.paper(G.rrect(-70,866,470,500,10),{color:'#1b2658',to:'#0b1233',lift:18,thick:6,plies:0}),S.paper(G.rect(-46,890,420,480),{color:'#fff3c4',to:'#f2a94a',lift:0,rim:0,thick:0,plies:0,rough:0,shadow:0,paint:c=>{haze(c,164,1010,260,'#ffffff',.9);for(let i=0;i<5;i++)ink(c,[[[-46,1290+i*22],[374,1290+i*22]]],'#c9772a',2,.4);M.cut(c,G.rect(-46,1230,420,150),{color:'#f6c878',to:'#c9772a',lift:3})}}));
  // the team waits in the light
  const man=(x,s,coat,arm)=>{const q=S.group({x,y:1330,px:0,py:0,s});q.add(S.paper('M-34 0 L-30 -128 L30 -128 L36 0 L10 0 L2 -96 L-8 0Z',{color:'#2a3a78',to:'#111a44',lift:8,plies:0}),S.paper('M-52 -96 C-58 -190 -56 -250 -28 -266 L28 -266 C56 -250 58 -190 52 -96 C20 -84 -20 -84 -52 -96Z',{color:coat,to:mix(coat,'#1a2456',.5),lift:10,thick:4,plies:0,paint:c=>crease(c,[[[-14,-264],[0,-226],[14,-264]],[[0,-226],[0,-92]]],'#1f3560',5,.6,.4)}),S.paper(limb(arm,30,24),{color:coat,to:mix(coat,'#1a2456',.45),lift:9,plies:0}),S.paper('M-24 -300 C-26 -340 26 -340 24 -300 C24 -274 12 -262 0 -262 C-12 -262 -24 -274 -24 -300Z',{color:'#c98b68',to:'#7c4532',lift:8,plies:0}),S.paper('M-30 -306 C-34 -352 34 -352 30 -306 C16 -318 -16 -318 -30 -306Z',{color:coat,to:mix(coat,'#1a2456',.4),lift:6,plies:0}),S.dyn(c=>{for(const x of[-7,13]){c.fillStyle='#1c0f0c';c.beginPath();c.arc(x,-298,3.6,0,TAU);c.fill()}M.cut(c,'M-23 -290 C-8 -294 12 -294 24 -290 C24 -272 12 -262 1 -262 C-11 -262 -23 -272 -23 -290Z',{color:'#dcecf8',to:'#9fc0da',lift:2,rough:0})}));return q};
  const li=S.dyn((c,t,n)=>{const a=n.get('m',t);if(a<.02)return;haze(c,150,1100,420,'#fff4cc',.8*a,340)},{m:.2}),m1=man(54,1.2,'#4fb8a8',[[42,-238],[98,-246],[126,-318]]),m2=man(232,1.12,'#e9f1fa',[[-40,-232],[-70,-186],[-62,-128]]);
  const gu=S.group({x:150,y:1330,px:0,py:0});gu.add(S.dyn(c=>ink(c,[[[-96,-120],[80,-26]],[[80,-120],[-96,-26]]],'#c9d6e6',11)),S.paper(G.rrect(-140,-140,286,26,12),{color:'#dfe7ef',to:'#7d8ca6',lift:10,plies:0}),S.paper('M-136 -146 C-136 -176 -124 -182 -104 -182 L120 -178 C138 -178 142 -166 142 -144Z',{color:'#8fc0f6',to:'#4470bc',lift:12,thick:4,plies:0,paint:c=>crease(c,[[[-90,-164],[0,-170],[110,-162]]],'#2a4c8c',6,.5,.5)}),S.paper(G.rrect(-146,-206,74,36,16),{color:'#ffffff',to:'#cfdced',lift:9,plies:0}),...[-96,82].map(x=>S.paper(G.ellipse(x,-14,18,18,24),{color:'#2a3052',to:'#0c1024',lift:7,plies:0,paint:c=>M.cut(c,G.ellipse(x,-14,8,8,16),{color:'#dfe7ef',to:'#8697ad',lift:2})})));
  dr.add(li,m1,m2,gu);
  const D1=S.paper(G.rect(-46,890,212,480),{color:'#8fb8ee',to:'#3a5aa8',lift:12,thick:5,plies:0,rough:0,a:.96,paint:c=>{M.cut(c,G.rrect(-28,912,176,420,6),{color:'#a9cdf8',to:'#4f74c4',lift:-2});for(let i=0;i<3;i++)ink(c,[[[-20+i*46,1200],[60+i*46,930]]],'#ffffff',16,.18);M.cut(c,G.rrect(128,1090,14,130,7),{color:'#f3c768',to:'#96601a',lift:5})}}),D2=S.paper(G.rect(166,890,208,480),{color:'#8fb8ee',to:'#3a5aa8',lift:12,thick:5,plies:0,rough:0,a:.96,paint:c=>{M.cut(c,G.rrect(184,912,172,420,6),{color:'#a9cdf8',to:'#4f74c4',lift:-2});for(let i=0;i<3;i++)ink(c,[[[190+i*46,1200],[270+i*46,930]]],'#ffffff',16,.18);M.cut(c,G.rrect(190,1090,14,130,7),{color:'#f3c768',to:'#96601a',lift:5})}});dr.add(D1,D2);
  dr.add(S.paper('M-120 806 L432 806 L470 884 L-120 884Z',{color:'#5a6fc4',to:'#263277',lift:30,thick:14,plies:0,paint:c=>{for(let i=0;i<9;i++)haze(c,-30+i*56,882,22,'#fff3c4',.95)}}));
  const sg=S.group({x:186,y:716,px:0,py:0});dr.add(sg);sg.add(S.dyn((c,t)=>haze(c,0,0,190,'#9fd0ff',.6+.12*Math.sin(t*4))),S.paper(G.ellipse(0,0,86,86,70),{color:'#4f86e0',to:'#1f3f94',lift:22,thick:9,plies:0,paint:c=>{M.cut(c,'M-19 -58 H19 V-19 H58 V19 H19 V58 H-19 V19 H-58 V-19 H-19Z',{color:'#fffdf4',to:'#e6dcc0',lift:9,rim:2})}}));
  put(g,S.paper('M-160 1322 C200 1312 800 1312 1240 1322 L1240 1500 L-160 1500Z',{color:'#2c3568',to:'#0b0f2a',lift:14,thick:4,plies:0,rough:.8,paint:c=>{haze(c,160,1340,380,'#ffb35e',.7,60);for(let i=0;i<8;i++)ink(c,[[[-40+i*170,1384],[50+i*170,1384]]],'#f6e2a4',9,.55)}}));
  // ambulance, nose to the left
  const am=S.group({x:846,y:1338,px:0,py:0,s:1.16});g.add(am);
  const wh=(x)=>{const q=S.group({x,y:-62,px:0,py:0});q.add(S.paper(G.ellipse(0,0,66,66,60),{color:'#2a3052',to:'#080a18',lift:14,thick:8,plies:0,paint:c=>{M.cut(c,G.ellipse(0,0,40,40,50),{color:'#e8eef6',to:'#8c9bb5',lift:6});for(let i=0;i<6;i++){const a=i/6*TAU;M.hole(c,G.ellipse(Math.cos(a)*24,Math.sin(a)*24,8,8,18),{color:'#3a4468',depth:3})}M.cut(c,G.ellipse(0,0,10,10,20),{color:'#f3c768',to:'#96601a',lift:3})}}));return q},w1=wh(-318),w2=wh(236);
  const bd=S.group({px:-318,py:-60});am.add(bd);
  bd.add(S.paper('M452 -70 L452 -404 C452 -428 440 -440 416 -440 L-176 -440 C-200 -440 -212 -430 -220 -408 L-238 -350 L-262 -340 L-350 -222 L-438 -200 C-462 -192 -470 -178 -472 -152 L-476 -88 C-476 -74 -470 -66 -456 -66 L-394 -66 C-394 -166 -242 -166 -242 -66 L160 -66 C160 -166 312 -166 312 -66 L452 -66Z',{color:'#fffaf0',to:'#cfb992',lift:30,thick:14,plies:0,rough:.4,paint:c=>{
    // chequered band, box and cab lines
    c.save();for(let j=0;j<2;j++)for(let i=0;i<21;i++){M.cut(c,G.rect(-470+i*46,-196+j*42,45,41),{color:(i+j)%2?'#f6c23e':'#2f62c4',to:(i+j)%2?'#d98f1e':'#1c3f8e',lift:1.5,rough:0,rim:.6})}c.restore();
    M.hole(c,'M-326 -228 L-254 -326 L-226 -332 L-206 -332 L-206 -222 L-322 -222Z',{color:'#3c5490',to:'#141d44',depth:9,rim:2,paint:q=>{q.fillStyle='#c98b68';q.beginPath();q.arc(-246,-272,20,0,TAU);q.fill();q.fillStyle='#4fb8a8';q.beginPath();q.roundRect(-274,-250,58,60,14);q.fill();q.beginPath();q.arc(-246,-277,21,Math.PI,TAU);q.fill();q.fillRect(-274,-280,30,6);q.fillStyle='#1c0f0c';q.beginPath();q.arc(-257,-268,2.8,0,TAU);q.fill();ink(q,[[[-318,-240],[-250,-330]]],'#ffffff',10,.25)}});M.hole(c,'M-192 -334 L-118 -334 L-118 -222 L-192 -222Z',{color:'#3c5490',to:'#141d44',depth:9,rim:2,paint:q=>ink(q,[[[-184,-230],[-130,-330]]],'#ffffff',10,.22)});
    crease(c,[[[-104,-432],[-104,-250],[-104,-74]]],'#7c6a48',9,.8,.6);crease(c,[[[-200,-340],[-202,-210],[-204,-80]]],'#7c6a48',6,.7,.6);
    M.cut(c,G.ellipse(26,-318,70,70,60),{color:'#4f86e0',to:'#1f3f94',lift:8,paint:q=>M.cut(q,'M10 -366 H42 V-334 H74 V-302 H42 V-270 H10 V-302 H-22 V-334 H10Z',{color:'#fffdf4',to:'#e6dcc0',lift:6})});M.hole(c,G.rrect(140,-388,140,132,12),{color:'#ffe6a0',to:'#f0a848',depth:8,paint:q=>{haze(q,210,-330,80,'#ffffff',.8);q.fillStyle='rgba(74,30,20,.8)';q.beginPath();q.arc(196,-322,20,0,TAU);q.fill();q.beginPath();q.roundRect(164,-300,64,70,16);q.fill();q.fillRect(250,-388,5,140)}});
    for(const x of[-140,300])M.cut(c,G.rrect(x,-214,34,11,5),{color:'#e8eef6',to:'#8c9bb5',lift:4});M.cut(c,G.rrect(-474,-172,34,44,10),{color:'#fff9d0',to:'#f6c23e',lift:4});M.cut(c,G.rrect(-480,-104,96,30,8),{color:'#dfe7ef',to:'#8697ad',lift:7});haze(c,-300,-400,240,'#ffffff',.5,60);haze(c,0,-60,480,'#3a2410',.55,60)}}),
   S.paper(G.rrect(-160,-462,150,26,10),{color:'#dfe7ef',to:'#7d8ca6',lift:8,plies:0}));
  const fl=S.dyn((c,t)=>{const p=Math.sin(t*TAU*2.4);for(const[x,a]of[[-126,p],[-44,-p]]){const on=clamp(a*3+.5);M.cut(c,G.rrect(x-30,-496,60,40,[18,18,4,4]),{color:mix('#2a4aa8','#cfe6ff',on),to:mix('#142768','#3f7af0',on),lift:7,rough:0,rim:1.6});if(on>.05){c.save();c.globalCompositeOperation='screen';haze(c,x,-480,300,'#4f9bff',.75*on);c.restore()}}const h=clamp((t-tNw+.1)*8);if(h>.01){c.save();c.globalCompositeOperation='screen';haze(c,-620,-140,300,'#fff3c0',.55*h,130);c.restore()}});bd.add(fl);am.add(w1,w2);
  am.from(tHs-.12,{x:'+=1150'},.52,'out');for(const w of[w1,w2])w.from(tHs-.12,{rot:1000},.52,'out');bd.to(tNw-.14,{rot:-2.2},.13,'out').to(tNw+.02,{rot:0},.5,'spring');
  D1.to(tNw-.1,{x:-196},.34,'out');D2.to(tNw-.1,{x:190},.34,'out');li.to(tNw-.08,{m:1},.34,'out');
  put(g,soft('M880 1240 C990 1200 1120 1230 1240 1180 L1240 1560 L820 1560Z',{color:'#050718',al:.85,blur:24}));
  g.from(tHs-.16,{x:'+=1230'},.26,'out');S.sfx(tHs-.16,'whoosh',.9).sfx(tHs+.06,'thud',1).sfx(tNw-.12,'slide',.8).sfx(tNw,'tick',.6)}

 // ================= b9. The card catalogue: the drawer for trials is empty; case reports and opinions fill the other two =================
 const t10=at('b10','Stop');
 {const tTr=at('b9','trial'),tTe=at('b9','tested'),tOd=at('b9','order'),tIt=at('b9',"It's"),tCa=at('b9','case'),tRe=at('b9','reports'),tEx=at('b9','expert'),tOp=at('b9','opinion'),g=pic(t9-.32,t10+.06,{order:3.4}),cam=S.group({px:0,py:0});g.add(cam);
  const WD={color:'#9a5c34',to:'#4a2213'},BR={color:'#f6d07a',to:'#93591a'};
  const grain=(c,x,y,w,h,sd)=>{const r=rng(sd),A=[],Bq=[];for(let i=0;i<Math.round(h/9);i++){const Y=y+r()*h,b=(r()-.5)*16,L=[];for(let k=0;k<=6;k++)L.push([x+w*k/6,Y+b*Math.sin(k*.9+sd)+Math.sin(k*2.1+i)*2]);(i%3?A:Bq).push(L)}ink(c,A,'#3a180c',1.8,.34);ink(c,Bq,'#e0a066',1.6,.26);if(w>400)for(let i=0;i<2;i++){const X=x+w*(.2+r()*.6),Y=y+h*(.3+r()*.4);for(let k=1;k<5;k++)ink(c,[G.ellipse(X,Y,k*13,k*4.4,30)[0]],'#2e120a',1.8,.3)}};
  // wall of closed drawers
  cam.add(S.paper(G.rect(-120,240,2680,1500),{color:'#3a1b10',to:'#1c0b07',lift:0,rim:0,shadow:0,plies:0,rough:0,paint:c=>{for(let j=0;j<7;j++)for(let i=0;i<8;i++){const x=-128+i*335,y=236+j*214,w=317,h=196;M.cut(c,G.rrect(x,y,w,h,9),{...WD,lift:9,rim:1.6,rough:.3,paint:q=>{grain(q,x,y,w,h,i*7+j*13+1);q.strokeStyle='rgba(36,12,6,.55)';q.lineWidth=5;q.beginPath();q.roundRect(x+15,y+14,w-30,h-28,7);q.stroke();q.strokeStyle='rgba(255,206,150,.28)';q.lineWidth=2;q.beginPath();q.roundRect(x+18,y+18,w-34,h-32,7);q.stroke();M.cut(q,G.rrect(x+w/2-82,y+42,164,56,6),{...BR,lift:4,rim:1.4});M.cut(q,G.rrect(x+w/2-72,y+50,144,40,3),{color:'#f4e4bf',to:'#cdb27c',lift:-1});ink(q,[[[x+w/2-56,y+66],[x+w/2+(i*37%50),y+66]],[[x+w/2-56,y+78],[x+w/2+(j*23%40)-16,y+78]]],'#6b4a26',4,.6);q.strokeStyle='#e0a83e';q.lineWidth=8;q.beginPath();q.arc(x+w/2,y+134,21,0,TAU);q.stroke();q.strokeStyle='rgba(255,240,190,.8)';q.lineWidth=2;q.beginPath();q.arc(x+w/2-1,y+132,23,3.4,5.2);q.stroke();M.cut(q,G.rrect(x+w/2-20,y+108,40,14,6),{...BR,lift:4})}})}}}));
  // a drawer that opens towards us
  const Y0=640,DH=404,drawer=(X,label,fill)=>{const q=S.group({x:X,px:0,py:0}),ins=S.paper(G.poly?[[[-300,Y0],[300,Y0],[330,Y0+DH+30],[-330,Y0+DH+30]]]:[[[-300,Y0],[300,Y0],[330,Y0+DH+30],[-330,Y0+DH+30]]],{color:'#2c140c',to:'#4a2616',lift:0,rim:0,shadow:0,plies:0,rough:0,paint:c=>{
     M.cut(c,[[[-268,Y0+54],[268,Y0+54],[296,Y0+DH+40],[-296,Y0+DH+40]]],{color:'#4b3f63',to:'#6a5a80',lift:-1,rough:0,paint:z=>{for(let j=0;j<8;j++)for(let i=0;i<13;i++){const x=-270+i*46+(j%2)*23,y=Y0+76+j*48;M.cut(z,G.tf(G.svg('M0 -13 C4 -13 6 -18 11 -18 C19 -18 21 -8 17 1 C14 8 14 20 8 20 C3 20 5 7 0 7 C-5 7 -3 20 -8 20 C-14 20 -14 8 -17 1 C-21 -8 -19 -18 -11 -18 C-6 -18 -4 -13 0 -13Z'),{x,y,s:.42}),{color:'#8d7ca6',to:'#6a5a80',lift:1,rough:0,rim:0})}}});
     M.cut(c,[[[-300,Y0],[-268,Y0+54],[-296,Y0+DH+40],[-332,Y0+DH+40]]],{...WD,lift:3});M.cut(c,[[[300,Y0],[268,Y0+54],[296,Y0+DH+40],[332,Y0+DH+40]]],{color:'#b87443',to:'#6b3519',lift:3});M.cut(c,[[[-300,Y0],[300,Y0],[268,Y0+54],[-268,Y0+54]]],{color:'#6b3519',to:'#3a180c',lift:3});
     const s1=c.createLinearGradient(0,Y0,0,Y0+230);s1.addColorStop(0,'rgba(8,2,8,.86)');s1.addColorStop(1,'rgba(8,2,8,0)');c.fillStyle=s1;c.fillRect(-340,Y0,680,230);haze(c,-300,Y0+230,150,'#0a0308',.7,330);haze(c,120,Y0+300,260,'#ffe2a8',.42,120)}});S.nodes=S.nodes.filter(n=>n!==ins);
   const open=S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<.02)return;const b=ins.bake();c.save();c.beginPath();c.rect(-345,Y0,690,(DH+24)*m);c.clip();c.drawImage(b.face,b.x,b.y,b.w,b.h);c.restore()},{m:0}),cards=S.group(),front=S.group({px:0,py:Y0+145,y:-DH,s:.94});
   const dark=S.paper(G.rrect(-338,1040,676,292,14),{px:0,py:0,...WD,color:'#b26f40',lift:34,thick:16,plies:0,rough:.4,paint:c=>{grain(c,-338,1040,676,292,X*.01+3);c.strokeStyle='rgba(36,12,6,.6)';c.lineWidth=7;c.beginPath();c.roundRect(-314,1062,628,248,10);c.stroke();c.strokeStyle='rgba(255,214,160,.4)';c.lineWidth=2.6;c.beginPath();c.roundRect(-310,1067,622,242,10);c.stroke();M.cut(c,G.rrect(-262,1078,524,104,12),{...BR,lift:8,rim:2,paint:q=>M.foil(q,-262,1078,524,104,{a:.6,angle:-40})});M.cut(c,G.rrect(-244,1092,488,76,6),{color:'#fff6df',to:'#e4cf9f',lift:-2});for(const x of[-251,251])M.cut(c,G.ellipse(x,1130,7,7,16),{color:'#fff0c0',to:'#a8701f',lift:2});type(c,label,0,1151,60,'#3a180c')}});
   const ring=S.group();ring.add(S.paper(G.rrect(-34,1196,68,24,10),{...BR,lift:9,thick:4,plies:0}),S.paper(G.add(G.ellipse(0,1246,44,44,50),G.ellipse(0,1246,31,31,44)),{...BR,lift:12,thick:4,plies:0,rough:0,paint:c=>M.foil(c,-50,1196,100,100,{a:.8,angle:-40})}));
   front.add(dark,ring);q.add(open,cards,front);if(fill)fill(cards);
   q.open=(t,d=.36)=>{open.to(t,{m:1},d,'out');front.to(t,{y:0,s:1},d,'out');front.to(t+d,{y:9},.07,'out').to(t+d+.07,{y:0},.3,'spring');S.sfx(t,'slide',.8).sfx(t+d-.06,'thud',.8);return q};q.cards=cards;q.front=front;q.show(t9-.4);return q};
  // one patient on every card
  const face=(c,x,y,s,k)=>{const sk=[['#e9b58f','#b97c5a'],['#a96c49','#643420'],['#d79a72','#94563c'],['#87502f','#4a2414']][k%4],hr=['#2c1512','#5a3520','#8c8c98','#1c0f0c'][(k*3)%4];c.save();c.translate(x,y);c.scale(s,s);M.cut(c,G.rrect(-52,-56,104,112,8),{color:['#8fb8ee','#f0b8a0','#a9dccb','#f6dc9a'][k%4],to:['#5a86cc','#d08a74','#6db3a0','#d8b25e'][k%4],lift:2});M.cut(c,'M-46 56 C-44 30 -20 24 0 24 C20 24 44 30 46 56Z',{color:'#3f5296',to:'#26346e',lift:3});M.cut(c,G.ellipse(0,-6,25,31,40),{color:sk[0],to:sk[1],lift:4});M.cut(c,k%2?'M-31 -4 C-34 -46 34 -46 31 -4 C28 -20 16 -26 0 -26 C-16 -26 -28 -20 -31 -4Z':'M-32 18 C-40 -48 40 -48 32 18 C28 4 28 -18 18 -24 C2 -20 -14 -22 -22 -18 C-28 -8 -28 4 -32 18Z',{color:hr,to:hr,lift:3});haze(c,13,8,14,'#e02f2f',.9);c.fillStyle='#1c0f0c';for(const X of[-9,9]){c.beginPath();c.arc(X,-6,2.8,0,TAU);c.fill()}ink(c,[[[-8,11],[2,8],[9,10]]],'#6b1f1c',3);c.restore()};
  const card=(k,w=520,h=560)=>S.paper(G.svg(`M${-w/2} 26 C${-w/2} 14 ${-w/2+8} 8 ${-w/2+18} 8 L${-w/2+40+(k%3)*130} 8 L${-w/2+58+(k%3)*130} -34 L${-w/2+190+(k%3)*130} -34 L${-w/2+208+(k%3)*130} 8 L${w/2-18} 8 C${w/2-8} 8 ${w/2} 14 ${w/2} 26 L${w/2} ${h} L${-w/2} ${h}Z`),{px:0,py:h,color:['#fff6df','#f3e4bf','#fdeccb','#efe6d2'][k%4],to:['#e4cf9f','#d8bd84','#e6c48c','#d5c6a6'][k%4],lift:13,thick:4,plies:0,rough:.6,paint:c=>{const lf=k%2===0;face(c,lf?-w/2+82:w/2-82,96,1.12,k);const x0=lf?-w/2+162:-w/2+30;for(let i=0;i<9;i++)ink(c,[[[x0,52+i*24],[x0+(w-200)*(.6+((i*37+k*11)%40)/100),52+i*24]]],i?'#9c7f52':'#5a3a1c',i?4.5:8,.6);ink(c,[[[-w/2+76+(k%3)*130,-14],[-w/2+170+(k%3)*130,-14]]],'#b9474a',6,.8)}});
  const balloon=(k,w,h)=>{const tx=[-.2,.15,-.05][k%3]*w;return S.paper(G.svg(`M${-w/2+40} ${-h} L${w/2-40} ${-h} C${w/2} ${-h} ${w/2} ${-h} ${w/2} ${-h+40} L${w/2} -92 C${w/2} -56 ${w/2} -56 ${w/2-40} -56 L${tx+46} -56 L${tx} 0 L${tx-6} -56 L${-w/2+40} -56 C${-w/2} -56 ${-w/2} -56 ${-w/2} -92 L${-w/2} ${-h+40} C${-w/2} ${-h} ${-w/2} ${-h} ${-w/2+40} ${-h}Z`),{px:0,py:0,color:['#8fc0f6','#ffe2a0','#f3b7a4','#b9e2d2','#fff6df'][k%5],to:['#4c80cc','#e0a040','#cc7a68','#6fb09c','#dcc697'][k%5],lift:16,thick:6,plies:0,rough:.6,paint:c=>{const col=['#17306b','#6b3208','#6b1f1c','#14463a','#5a3a1c'][k%5];c.fillStyle=col;for(const d of[0,1]){const X=-w/2+42+d*42,Y=-h+48;c.beginPath();c.arc(X,Y,14,0,TAU);c.fill();c.beginPath();c.moveTo(X-14,Y);c.quadraticCurveTo(X-14,Y-26,X+8,Y-30);c.quadraticCurveTo(X-2,Y-16,X+4,Y-8);c.fill()}for(let i=0;i<Math.floor((h-130)/28);i++)ink(c,[[[-w/2+36,-h+94+i*28],[-w/2+36+(w-80)*(.55+((i*29+k*17)%42)/100),-h+94+i*28]]],col,7,.55)}})};
  const A=drawer(540,'Trials'),C=drawer(1210,'Case reports',q=>{for(let k=0;k<9;k++){const y=[330,392,446,512,566,632,690,748,812][k],n=card(k,520,Math.min(620,1290-y));q.add(n);const rot=[-9,7,-4,5,-3,2.5,-1.5,2,-.8][k],x=[-60,70,-24,30,-14,12,-6,8,0][k];n.set(-1e8,{x,y:y+520,rot:0});n.show(tCa+.02);n.to(tCa+.04+(8-k)*.028,{y},.42,'back').to(tCa+.04+(8-k)*.028,{rot},.42,'back');n.to(tRe-.05+(8-k)*.012,{y:'-='+(26+k%3*8)},.1,'out').to(tRe+.05+(8-k)*.012,{y:'+='+(26+k%3*8)},.45,'spring')}}),
   X=drawer(1880,'Expert opinion',q=>{[[-170,590,300,250,-10,0],[120,540,330,260,9,1],[-40,730,380,260,-4,2],[-196,880,270,230,-8,4],[176,850,300,240,7,3],[-36,1010,430,250,-2,0],[176,1090,300,200,5,1],[-190,1130,260,190,-6,2]].forEach(([x,y,w,h,rot,k],i)=>{const n=balloon(k,w,h);q.add(n);n.set(-1e8,{x:x*.4,y:1300,rot:0,s:.5});n.show(tEx+.02);n.to(tEx+.06+i*.045,{x,y,rot,s:1},.4,'back');n.to(tOp-.04+i*.02,{s:1.09},.09,'out').to(tOp+.05+i*.02,{s:1},.4,'spring')})});
  cam.add(A,C,X);A.open(tTr-.1,.4);C.open(tCa-.14,.32);X.open(tEx-.14,.32);S.sfx(tRe,'pop',.7).sfx(tOp,'pop',.7);
  // the gloved hand that looks for a trial
  const hd=S.group();A.front.add(hd);const HB=[[640,1700],[500,1520],[370,1390]];
  hd.add(S.paper(union([limb(HB,330,240),G.blob(350,1372,130,112,{seed:3,amp:.05})]),{color:V.glove,to:V.glove2,lift:22,thick:7,plies:0,rough:.8,paint:glovePaint(HB,330,240,[])}),
   digit([[360,1420],[232,1380],[132,1316],[70,1296]],96,62,[[.5,1],[.86,.8]]),digit([[340,1360],[212,1322],[96,1262],[8,1262]],100,64,[[.5,1],[.86,.8]]),S.paper(G.sector?G.add(G.ellipse(0,1246,44,44,50),G.ellipse(0,1246,31,31,44)):G.ellipse(0,1246,1,1,8),{...BR,lift:9,thick:3,plies:0,rough:0,a:0}),digit([[330,1300],[226,1218],[132,1188],[58,1226]],108,72,[[.55,1],[.9,.8]]));
  hd.to(tTe-.16,{x:'+=560',y:'+=300',rot:-10},.4,'in');hd.hide(tTe+.26);
  // and all that comes out is a moth
  const wing=d=>`M${d*4} -6 C${d*18} -58 ${d*72} -78 ${d*98} -62 C${d*108} -40 ${d*86} -8 ${d*52} 2 C${d*74} 14 ${d*72} 44 ${d*50} 56 C${d*28} 60 ${d*10} 34 ${d*4} 12Z`,mt=S.group({x:540,y:940,px:0,py:0});cam.add(mt);
  const wp=(d)=>S.paper(wing(d),{px:0,py:0,color:'#fff0cc',to:'#c79c5c',lift:12,thick:3,plies:0,rough:.8,paint:c=>{M.cut(c,G.ellipse(d*64,-38,13,13,24),{color:'#6b3208',to:'#4a2010',lift:2});M.cut(c,G.ellipse(d*64,-38,5.5,5.5,16),{color:'#8fc0f6',lift:1});M.cut(c,G.ellipse(d*46,34,8,8,20),{color:'#a8642c',to:'#6b3208',lift:2});const L=[];for(let i=0;i<6;i++)L.push([[d*8,-2],[d*(40+i*9),-62+i*13]]);ink(c,L,'#8a5a26',2.2,.55);ink(c,[G.smooth([[d*98,-56],[d*92,-28],[d*62,-6]],false)[0]],'#8a5a26',5,.5)}}),w1=wp(-1),w2=wp(1);
  mt.add(w1,w2,S.paper('M0 -26 C10 -24 10 -8 8 6 C7 26 4 42 0 48 C-4 42 -7 26 -8 6 C-10 -8 -10 -24 0 -26Z',{px:0,py:0,color:'#a8743c',to:'#5a3216',lift:9,thick:2,plies:0,paint:c=>{for(let i=0;i<5;i++)ink(c,[[[-9,-4+i*10],[9,-4+i*10]]],'#3a1c0c',3,.6);ink(c,[],'#000',1)}}),S.dyn(c=>ink(c,[G.smooth([[-3,-24],[-12,-44],[-26,-52]],false)[0],G.smooth([[3,-24],[12,-44],[26,-52]],false)[0]],'#5a3216',4)));
  mt.show(tTr+.16);mt.set(-1e8,{s:.7,rot:-20});for(let i=0,T=tTe-.2;T<tIt+.1;i++,T+=.075){const a=i%2?.32:1;w1.to(T,{sx:a},.07,'io');w2.to(T,{sx:a},.07,'io')}
  mt.to(tTe-.2,{x:470,y:830,s:1.25,rot:14},.34,'out').to(tTe+.14,{x:610,y:742,rot:-12,s:1.4},.34,'io').to(tOd-.1,{x:730,y:790,rot:16},.3,'io').to(tOd+.22,{x:708,y:668,rot:8,s:1.15},.36,'out');w1.to(tIt+.12,{sx:.9},.1);w2.to(tIt+.12,{sx:.9},.1);
  // light on the shelf; the camera steps back for the two full drawers
  const vg=put(g,S.dyn((c,t,n)=>{vig(c,540,940,360,980,.78,'#0c0406');haze(c,540,860,560,'#ffcf82',.16,330)}));put(g,soft('M-180 1210 C-60 1200 40 1290 80 1560 L-200 1560Z',{color:'#120608',al:.9,blur:24}));
  cam.to(tIt-.04,{s:.57,x:540-1210*.57,y:1040-985*.57},.56,'io');S.sfx(tIt,'whoosh',.5);
  g.from(t9-.32,{y:'-=980'},.3,'out');g.to(t9-.02,{y:-10},.07,'out').to(t9+.05,{y:0},.3,'spring');S.sfx(t9-.3,'whoosh',.7).sfx(t9-.03,'thud',1)}

 // ================= b10. The tray to lay out tomorrow morning: stop, draw back, rinse gently; and the phone =================
 {const tSt=t10,tDr=at('b10','draw'),tBk=at('b10','back'),tRi=at('b10','rinse'),tGe=at('b10','gently'),tTo=at('b10','touch'),tTm=at('b10','tomorrow'),g=pic(tSt-.4,null,{order:3.6});
  const w1=G.rrect(26,632,352,720,34),w2=G.rrect(400,632,654,228,34),w3=G.rrect(400,880,654,206,34),w4=G.rrect(400,1106,654,246,34),liner=(c,x,y,w,h)=>{for(let j=0;j<h/26+1;j++)for(let i=0;i<w/26+1;i++){c.fillStyle='rgba(6,10,34,.42)';c.beginPath();c.arc(x+8+i*26+(j%2)*13,y+8+j*26,4.4,0,TAU);c.fill();c.fillStyle='rgba(150,180,240,.24)';c.beginPath();c.arc(x+9.5+i*26+(j%2)*13,y+10+j*26,3.4,0,TAU);c.fill()}};
  // blue wrap, steel tray, four wells
  put(g,S.paper(full(430,1500),{color:'#3f63bd',to:'#152458',lift:0,rim:0,shadow:0,plies:0,rough:0}),
   S.paper(G.rrect(-10,592,1100,900,64),{color:'#f2f6fb',to:'#8a9bb6',lift:30,thick:14,plies:0,rough:0,rim:3,paint:c=>{M.foil(c,-10,592,1100,900,{a:.75,angle:-32});const r=rng(5),L=[];for(let i=0;i<150;i++){const y=600+r()*800,x=r()*900;L.push([[x,y],[x+90+r()*260,y+(r()-.5)*3]])}ink(c,L,'#6d7f9c',1.3,.2);c.strokeStyle='rgba(70,88,122,.55)';c.lineWidth=5;c.beginPath();c.roundRect(8,612,1064,860,50);c.stroke();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;c.beginPath();c.roundRect(12,617,1056,852,47);c.stroke();
    for(const[q,x,y,w,h]of[[w1,26,632,352,720],[w2,400,632,654,228],[w3,400,880,654,206],[w4,400,1106,654,246]])M.hole(c,q,{color:'#3a53a6',to:'#16245c',depth:20,lip:7,rim:3,paint:z=>{liner(z,x,y,w,h);haze(z,x+w*.36,y+h*.3,Math.max(w,h)*.6,'#8fb0f0',.34,h*.6)}})}}));
  const plate=(s,x,y,w)=>S.paper(G.rrect(x,y,w,58,10),{color:'#fff6df',to:'#e2cd9c',lift:9,thick:4,plies:0,rough:.3,paint:c=>{carve(c,s,x+w/2,y+42,42,'#2a1c50');for(const q of[x+11,x+w-11])M.cut(c,G.ellipse(q,y+29,4.5,4.5,12),{color:'#f3c768',to:'#96601a',lift:1.5})}});
  // every well lies in the shade until its word
  const lamp=(q,t,cx,cy,r)=>{const n=S.dyn((c,tt,m)=>{const a=1-m.get('m',tt);if(a<.01)return;c.save();trace(c,q);c.clip();c.fillStyle=`rgba(6,8,30,${.62*a})`;c.fillRect(-100,500,1300,1000);c.restore()},{m:0});n.to(t,{m:1},.16,'out');return n};
  // 2: the empty syringe; the gold comes home
  const s2=S.group({x:540,y:776,px:0,py:0,s:1.03});g.add(s2);const y2=syringe({L:232,h:42,a:V.na,b:V.na2,p0:40,drawn:0,seed:11});
  const bl2=S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<.03)return;const q=k=>G.blob(-88,0,46*m*k,38*m*k,{seed:7,amp:.14,n:12});wet(c,q(1.25),'#b3202f','#74111f',{lift:7});wet(c,q(1),V.na,V.na2,{lift:7,rim:1.6});wet(c,q(.55),'#ffe59a','#f2b83c',{lift:4});bead(c,-98,-8,6*m);bead(c,-78,10,4*m)},{m:1});
  s2.add(bl2,S.paper(G.rrect(-86,-4.5,60,9,4),{color:'#eef2f7',to:'#8c9bb5',lift:7,thick:2,plies:0}),y2);y2.push(tDr-.04,214,tBk+.32-tDr,'io');bl2.to(tDr-.04,{m:.16},tBk+.3-tDr,'io');S.sfx(tDr-.02,'slide',.7);
  const arr=(x,y,l,d,h=17)=>`M${x} ${y-h*.42} L${x+d*(l-h*1.7)} ${y-h*.42} L${x+d*(l-h*1.7)} ${y-h*1.25} L${x+d*l} ${y} L${x+d*(l-h*1.7)} ${y+h*1.25} L${x+d*(l-h*1.7)} ${y+h*.42} L${x} ${y+h*.42}Z`;
  const BR={color:'#ffd870',to:'#d98f1e',lift:9,thick:4,plies:0,rough:.2},a2=put(g,S.paper(arr(700,668,310,1,22),{...BR,paint:c=>M.foil(c,690,630,330,70,{a:.7,angle:-40})}));a2.from(tDr,{x:'-=60',a:0},.4,'out');
  // 3: saline, a thin ribbon
  const s3=S.group({x:540,y:1012,px:0,py:0,s:.98});g.add(s3);const y3=syringe({L:232,h:38,a:V.sal,b:V.sal2,p0:196,drawn:0,seed:17});
  const RB=G.smooth([[-84,0],[-104,8],[-112,30],[-96,50],[-50,55],[20,54],[80,58],[110,52]],false)[0],rb=S.dyn((c,t,n)=>{const m=n.get('m',t);if(m<.05)return;water(c,RB.slice(0,Math.max(4,Math.round(RB.length*m))),()=>15,Math.min(t,tTo),{n:9,sp:.8,lift:5})},{m:0});
  s3.add(rb,S.paper(G.rrect(-86,-4,60,8,4),{color:'#eef2f7',to:'#8c9bb5',lift:7,thick:2,plies:0}),y3);y3.push(tRi,164,tTo-tRi-.3,'sine');rb.to(tRi+.02,{m:1},tTo-tRi-.3,'sine');S.sfx(tRi,'drop',.6);
  const a3=put(g,S.paper(arr(1010,916,150,-1,15),{...BR,color:'#a9cffb',to:'#4c80cc'}));a3.from(tRi,{x:'+=40',a:0},.4,'out');
  // 4: the phone, night turning into morning
  const ph=S.group({x:727,y:1226,px:0,py:0});g.add(ph);let st;
  ph.add(S.paper(G.rrect(-300,-104,600,208,36),{px:0,py:0,color:'#2c3560',to:'#0b0f28',lift:20,thick:12,plies:0,rough:0,rim:2.4,paint:c=>{c.strokeStyle='rgba(160,180,230,.5)';c.lineWidth=2.4;c.beginPath();c.roundRect(-292,-96,584,192,30);c.stroke();M.cut(c,G.rrect(268,-24,10,48,5),{color:'#4a5688',lift:1})}}),
   S.dyn((c,t,n)=>{const m=n.get('m',t);c.save();c.beginPath();c.roundRect(-280,-84,536,168,20);c.clip();const q=c.createLinearGradient(0,-84,0,84);q.addColorStop(0,mix('#101a4c','#5b9bea',m));q.addColorStop(.6,mix('#2a2f78','#ffd79a',m));q.addColorStop(1,mix('#4b3f86','#ff9f58',m));c.fillStyle=q;c.fillRect(-290,-90,560,180);
    if(m<.95){const r=rng(9);c.fillStyle=`rgba(255,244,200,${.95*(1-m)})`;for(let i=0;i<26;i++){c.beginPath();c.arc(-270+r()*520,-78+r()*96,1.4+r()*2.4,0,TAU);c.fill()}}
    const X=60,Y=lerp(190,18,E.out(m)),R0=62;if(m>.02){haze(c,X,Y,260*m,'#fff0b0',.9*m);M.cut(c,[[...Array(40)].map((_,i)=>{const a=i/40*TAU+.08,l=i%2?R0+8:R0+38;return[X+Math.cos(a)*l,Y+Math.sin(a)*l]})],{color:'#ffd661',to:'#f09a2c',lift:7,rough:0});M.cut(c,G.ellipse(X,Y,R0,R0,60),{color:'#fff3b8',to:'#ffc94a',lift:7,rough:0})}
    M.cut(c,G.smooth([[-300,56],[-200,26],[-100,48],[10,34],[120,52],[230,28],[300,46],[300,120],[-300,120]]),{color:mix('#2b2f6c','#c96a4a',m),to:mix('#151a48','#7c3440',m),lift:7,rough:.4});M.cut(c,G.smooth([[-300,74],[-160,58],[-20,72],[140,60],[300,76],[300,130],[-300,130]]),{color:mix('#1a2050','#6b2f48',m),to:mix('#0c1030','#3a1830',m),lift:7,rough:.4});c.restore()},{m:0}).to(tTm-.1,{m:1},.62,'out'));
  // message with a tick, answered by another one
  const msg=(x,y,w,h,d,a,b,ic)=>{const q=S.paper(G.svg(`M${x+22} ${y} H${x+w-22} C${x+w} ${y} ${x+w} ${y} ${x+w} ${y+22} V${y+h-22} C${x+w} ${y+h} ${x+w} ${y+h} ${x+w-22} ${y+h} ${d>0?`H${x+w-30} L${x+w-6} ${y+h+24} L${x+w-64} ${y+h}`:`H${x+64} L${x+6} ${y+h+24} L${x+30} ${y+h}`} H${x+22} C${x} ${y+h} ${x} ${y+h} ${x} ${y+h-22} V${y+22} C${x} ${y} ${x} ${y} ${x+22} ${y}Z`),{color:a,to:b,lift:14,thick:6,plies:0,rough:.4,px:d>0?x+w-6:x+6,py:y+h+20,paint:ic});ph.add(q);return q};
  const b1=msg(-262,-66,168,84,-1,'#7be0b4','#239a78',c=>{ink(c,[[[-206,-26],[-186,-4],[-146,-46]]],'#0c4a3a',15,.5);ink(c,[[[-206,-29],[-186,-7],[-146,-49]]],'#ffffff',14)});b1.from(tTo-.08,{s:.1,a:0},.32,'back');
  for(let i=0;i<2;i++)ph.to(tTo-.1+i*.1,{rot:1.6},.04).to(tTo-.06+i*.1,{rot:-1.6},.05);ph.to(tTo+.12,{rot:0},.3,'spring');S.sfx(tTo-.06,'pop',.8);
  // 1: the hand that lets go of the plunger
  const PF=[[[-168,-300],[-200,-470],[-232,-600],[-254,-700]],[[-70,-330],[-92,-560],[-106,-700],[-114,-822]],[[30,-330],[34,-600],[36,-740],[36,-872]],[[126,-320],[156,-560],[176,-690],[190,-800]],[[96,-60],[206,-200],[288,-330],[346,-470],[362,-540]]],WF=[[108,78],[118,84],[122,88],[118,84],[174,100]],palm='M-150 260 C-160 90 -164 -20 -186 -170 C-204 -280 -226 -350 -218 -420 C-206 -470 -120 -486 0 -488 C110 -488 186 -462 190 -400 C190 -340 196 -290 190 -230 C184 -150 158 -20 152 260Z',HS=union([palm,...PF.map((p,i)=>limb(p,...WF[i]))]),h=S.group({x:178,y:1250,px:0,py:0,s:.545});
  h.add(S.paper(HS,{color:'#8b80e2',to:'#443a92',lift:34,thick:12,plies:0,rough:.7,rim:2.6,paint:c=>{haze(c,-30,-330,300,'#cfc6ff',.45,250);haze(c,128,-226,150,'#d8d0ff',.6,220);haze(c,24,-240,110,'#251a63',.4,170);haze(c,170,-40,150,'#251a63',.35,260);PF.forEach((P,i)=>{const p=G.smooth(P,false)[0],n=p.length,m=u=>{const k=clamp(Math.round(u*(n-1)),1,n-2),a=p[k-1],b=p[k+1],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{x:p[k][0],y:p[k][1],tx:(b[0]-a[0])/d,ty:(b[1]-a[1])/d,w:lerp(...WF[i],u)}},T=i===4;
     for(const u of T?[.6,.9]:[.46,.70,.94]){const e=m(u);haze(c,e.x-6,e.y,e.w*.58,'#cfc6ff',.6,e.w*.74)}ink(c,[p.slice(Math.round(n*(T?.42:.3))).map((v,k,A)=>{const e=m((k+n-A.length)/(n-1));return[v[0]-e.ty*e.w*.42,v[1]+e.tx*e.w*.42]})],'#1c1450',14,.25);
     for(const u of T?[.66]:[.335,.575,.815]){const e=m(u);for(const d of[-6,6])crease(c,[[[-.45,0],[0,.10],[.45,0]].map(([v,q])=>[e.x-e.ty*e.w*v+e.tx*(d+q*e.w),e.y+e.tx*e.w*v+e.ty*(d+q*e.w)])],'#251a63',7,.7,.35)}});
    crease(c,[[[204,-372],[120,-368],[20,-342],[-60,-296],[-108,-246]],[[-204,-368],[-110,-346],[10,-372],[86,-414],[108,-462]],[[196,-356],[100,-310],[36,-232],[14,-140],[20,-46]],[[-38,-280],[-52,-196],[-58,-106]]],'#251a63',14,.7,.4)}}),
   S.paper('M-176 40 C-90 20 90 20 178 40 L196 420 L-196 420Z',{color:'#a59cf0',to:'#5a4fb2',lift:26,thick:10,plies:0,paint:c=>{M.cut(c,'M-182 34 C-90 14 90 14 184 34 L186 84 C90 62 -90 62 -184 84Z',{color:'#beb6fa',to:'#7a6fd0',lift:7});crease(c,[[[-120,100],[-104,240],[-126,400]],[[10,92],[0,240],[14,400]],[[120,100],[108,240],[130,400]]],'#251a63',14,.45,.35)}}));
  g.add(lamp(w1,tSt-.02),lamp(w2,tDr-.06),lamp(w3,tRi-.06),lamp(w4,tTo-.12),h);
  const p1=plate('Stop',112,1252,190),p2=plate('Draw back',414,646,250),p3=plate('Rinse gently',414,894,290);g.add(p1,p2,p3);
  h.from(tSt-.16,{y:'+=720',rot:-14},.2,'out');h.to(tSt+.04,{rot:3},.08,'out').to(tSt+.12,{rot:0},.45,'spring');S.sfx(tSt+.02,'thud',1);
  for(const[p,t]of[[p1,tSt],[p2,tDr],[p3,tRi]])p.to(t-.02,{s:1.1},.1,'out').to(t+.08,{s:1},.4,'spring');
  // morning light over the tray
  put(g,S.dyn((c,t,n)=>{const a=n.get('m',t);if(a<.01)return;c.save();c.globalCompositeOperation='screen';haze(c,790,1200,900,'#ffb95e',.38*a,620);c.restore()},{m:0})).to(tTm-.06,{m:1},.6,'out');S.sfx(tTm-.06,'whoosh',.4);
  put(g,S.dyn(c=>vig(c,560,960,520,1080,.5,'#050818')));
  g.from(tSt-.4,{y:'+=860'},.34,'out');S.sfx(tSt-.38,'slide',.9).sfx(tSt-.1,'tap',.8)}
};
