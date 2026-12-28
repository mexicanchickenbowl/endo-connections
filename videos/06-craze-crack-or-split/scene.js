// Craze, crack or split. One lower first molar cut as a stacked paper relief: seen from above, in section, then from the front.
// The same fault line runs down the middle of every picture: amber lamp light on its left, night on its right.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font,noise1,lit:lit2})=>{
 const M=require('../kit2/material.js'),at=S.at.bind(S),B=S.B;
 const trace=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const line=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
 const share=a=>{for(const q of a.slice(1))q.bake=()=>a[0].bake();return a};
 const rad=(c,x,y,r0,r1,st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);for(const[o,k]of st)g.addColorStop(o,k);return g};
 const lin=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);for(const[o,k]of st)g.addColorStop(o,k);return g};
 const ramp=(...k)=>u=>{u=clamp(u)*(k.length-1);const i=Math.min(k.length-2,Math.floor(u));return mix(k[i],k[i+1],u-i)};
 const smooth=(p,closed=false)=>G.smooth(p,closed)[0];
 // colour wash inside a shape; safe for multiply and screen, which would otherwise paint outside the sheet (give it the sheet's own outline)
 const wash=(c,sh,mode,fill,a=1)=>{const b=G.bbox(sh);c.save();trace(c,sh);c.clip('evenodd');c.globalCompositeOperation=mode;c.globalAlpha*=a;c.fillStyle=fill;c.fillRect(b.x-4,b.y-4,b.w+8,b.h+8);c.restore()};

 // ---------- contour cutting: closed outlines of {f > level} on a grid ----------
 const grid=(f,x0,y0,x1,y1,st)=>{const nx=Math.ceil((x1-x0)/st)+1,ny=Math.ceil((y1-y0)/st)+1,v=new Float32Array(nx*ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)v[j*nx+i]=i&&j&&i<nx-1&&j<ny-1?f(x0+i*st,y0+j*st):-9;return{v,nx,ny,x0,y0,st}};
 const iso=(F,L,{min=26,sm=3}={})=>{const{v,nx,ny,x0,y0,st}=F,nxt=new Map(),P=new Map(),h=(i,j)=>{const k=2*(j*nx+i);if(!P.has(k)){const a=v[j*nx+i],b=v[j*nx+i+1];P.set(k,[x0+(i+clamp((L-a)/(b-a),.02,.98))*st,y0+j*st])}return k},w=(i,j)=>{const k=2*(j*nx+i)+1;if(!P.has(k)){const a=v[j*nx+i],b=v[(j+1)*nx+i];P.set(k,[x0+i*st,y0+(j+clamp((L-a)/(b-a),.02,.98))*st])}return k};
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const c=(v[j*nx+i]>L?1:0)|(v[j*nx+i+1]>L?2:0)|(v[(j+1)*nx+i+1]>L?4:0)|(v[(j+1)*nx+i]>L?8:0);if(!c||c===15)continue;const T=()=>h(i,j),R=()=>w(i+1,j),U=()=>h(i,j+1),Z=()=>w(i,j),go=(a,b)=>nxt.set(a(),b());
   ({1:()=>go(T,Z),2:()=>go(R,T),4:()=>go(U,R),8:()=>go(Z,U),3:()=>go(R,Z),6:()=>go(U,T),12:()=>go(Z,R),9:()=>go(T,U),7:()=>go(U,Z),14:()=>go(Z,T),13:()=>go(T,R),11:()=>go(R,U),5:()=>{go(T,Z);go(U,R)},10:()=>{go(R,T);go(Z,U)}})[c]()}
  const out=[];while(nxt.size){const s=nxt.keys().next().value;let k=s,p=[];while(nxt.has(k)){p.push(P.get(k));const n=nxt.get(k);nxt.delete(k);k=n}if(p.length<8)continue;for(let q=0;q<sm;q++)p=p.map((a,i)=>{const b=p[(i-1+p.length)%p.length],d=p[(i+1)%p.length];return[(a[0]*2+b[0]+d[0])/4,(a[1]*2+b[1]+d[1])/4]});const bb=G.bbox([p]);if(Math.max(bb.w,bb.h)<min)continue;out.push(p.filter((_,i)=>i%2===0||p.length<30))}return out};
 const seg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy));return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)},
  dist=(x,y,l,closed)=>{let d=1e9;const n=l.length-(closed?0:1);for(let i=0;i<n;i++)d=Math.min(d,seg(x,y,l[i],l[(i+1)%l.length]));return d},
  inside=(x,y,p)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};

 // ================= the molar from above. Mesial up, facial left, about 710 x 750 =================
 const O={};
 O.out=smooth([[-150,-364],[0,-368],[150,-362],[262,-322],[336,-230],[352,-110],[338,6],[350,112],[316,250],[232,338],[110,374],[0,378],[-118,366],[-222,322],[-286,240],[-310,176],[-350,92],[-354,-2],[-336,-82],[-360,-180],[-328,-290],[-248,-346]],true);
 {const thin=O.out.filter((_,i)=>i%3===0),every4=p=>smooth(p).filter((_,i)=>i%4===0),
   // cusps: x, y, height, reach, foot of the triangular ridge
   CU=[[-190,-196,1.02,300,[-14,-96]],[-208,50,.98,285,[-14,20]],[-122,246,.88,262,[0,176]],[166,-206,1.08,312,[-6,-112]],[176,112,1.02,300,[-4,64]]],
   RD=[[[-190,-196],[-120,-282],[-6,-306],[96,-288],[166,-206]],[[-122,246],[-60,300],[24,308],[110,276],[166,204],[176,112]]].map(every4),
   GR=[[[-14,-60],[-90,-74],[-190,-84],[-330,-84]],[[-6,128],[-90,160],[-190,170],[-306,178]],[[-4,-8],[90,-20],[200,-24],[338,6]],[[-8,-214],[-60,-250],[-96,-262]],[[-6,-214],[40,-254],[92,-266]],[[4,244],[52,262],[88,256]],[[2,246],[-40,266],[-60,274]],[[-70,-150],[-112,-122],[-150,-116]],[[70,-140],[116,-120],[150,-128]],[[-74,46],[-118,96],[-160,112]],[[80,150],[116,176],[152,170]]].map(every4),
   GW=[.17,.15,.16,.07,.07,.07,.06,.05,.05,.05,.05],GS=[12,11,12,9,9,9,9,9,9,9,9],a=noise1(77),b=noise1(78),d3=noise1(79);
  O.cen=[[-10,-236],[-26,-190],[6,-140],[-22,-92],[10,-44],[-16,2],[12,48],[-18,96],[8,142],[-10,190],[6,238]];O.gr=GR;const cs=every4(O.cen);
  const F=grid((x,y)=>{if(!inside(x,y,thin))return-1;const d=dist(x,y,thin,true),e=1.08*Math.sin(Math.min(d/152,1)*Math.PI/2);let c=-9;
   for(const[p,q,h,R,t]of CU){const r=Math.hypot(x-p,y-q);let v=h*(1-Math.pow(r/R,1.12)*.92);const dx=t[0]-p,dy=t[1]-q,L=Math.hypot(dx,dy),u=((x-p)*dx+(y-q)*dy)/L,w=Math.abs((x-p)*dy-(y-q)*dx)/L;if(u>0&&u<L*1.05)v=Math.max(v,h*(1-Math.pow(u/R,1.12)*.74)-Math.pow(w/62,1.25)*.34);c=Math.max(c,v)}
   for(const r of RD)c=Math.max(c,.70-Math.pow(dist(x,y,r)/80,1.4)*.42);
   c-=.24*Math.exp(-Math.pow(dist(x,y,cs)/13,2));GR.forEach((g,i)=>{const q=dist(x,y,g);if(q<GS[i]*3)c-=GW[i]*Math.exp(-Math.pow(q/GS[i],2))});
   for(const[p,q,r,k]of[[-8,-222,36,.10],[-8,30,46,.09],[2,236,32,.09]])c-=k*Math.exp(-((x-p)**2+(y-q)**2)/r/r);
   c+=.020*(a(x/38+b(y/60))+d3(y/33+x/90));const k=.09,m=clamp(.5+.5*(c-e)/k);return lerp(c,e,m)-k*m*(1-m)},-384,-396,384,404,6);
  O.lv=[...Array(14)].map((_,i)=>lerp(.02,.99,i/13));O.reg=O.lv.map((l,i)=>i?iso(F,l):[O.out]);O.half=O.lv.map((l,i)=>i<13?iso(F,l+.037,{min:60}):[]);
  // the fault line follows the central groove and crosses both marginal ridges
  const r=rng(31),k=[[4,-420],[-4,-366],[8,-318],[-12,-276],...O.cen,[-8,284],[8,330],[-2,376],[4,424]],m=[];k.forEach((p,i)=>{m.push(p);const q=k[i+1];if(q)for(let j=1;j<4;j++)m.push([lerp(p[0],q[0],j/4)+(r()-.5)*7,lerp(p[1],q[1],j/4)+(r()-.5)*4])});O.mid=m;
  O.L=[[...m,[-460,424],[-460,-420]]];O.R=[[...m,[460,424],[460,-420]]]}
 // stacked relief; pal(u) gives the colour of each level
 const relief=(c,pal,o={})=>{O.reg.forEach((s,i)=>{if(!s.length)return;M.cut(c,s,{color:pal(i/13),lift:o.lift??5,rim:o.rim??1,rough:0,sh:o.sh??.55,tex:o.tex??.5});if(O.half[i].length)M.lines(c,O.half[i].map(p=>[...p,p[0]]),{color:o.ln||'#6b4a22',w:1.1,a:o.la??.16})});
  M.lines(c,O.gr.slice(0,3),{color:o.gc||'#3a1a08',w:7,a:.55,taper:.5});M.lines(c,O.gr.slice(3),{color:o.gc||'#3a1a08',w:3.4,a:.45,taper:true})};
 const LITP=ramp('#7a2406','#a63e0a','#d86a12','#f39a26','#ffc750','#ffe695','#fff6cf'),DARKP=ramp('#060a1b','#0b142e','#132044','#1c2f5c','#2a4278','#3c5894','#5a78b4'),IVORY=ramp('#8d6534','#b98d4f','#dcbc83','#efdcae','#f8ecca','#fffaea','#ffffff');
 // a half sheet: the outline cut along the fault line
 const cutHalf=(side)=>{const p=O.out,m=O.mid,xm=y=>{for(let i=1;i<m.length;i++)if(y<=m[i][1]){const a=m[i-1],b=m[i];return lerp(a[0],b[0],(y-a[1])/((b[1]-a[1])||1))}return 0},n=p.length,s=p.map(q=>side*(q[0]-xm(q[1]))-.01),pv=i=>(i-1+n)%n,cr=(i,j)=>lerp(p[i][1],p[j][1],s[i]/(s[i]-s[j]));let i=p.findIndex((_,k)=>s[k]>0&&s[pv(k)]<=0);const yi=cr(pv(i),i),o=[];while(s[i]>0){o.push(p[i]);i=(i+1)%n}const yo=cr(pv(i),i),y0=Math.min(yi,yo),y1=Math.max(yi,yo),q=[[xm(y0),y0],...m.filter(v=>v[1]>y0+1&&v[1]<y1-1),[xm(y1),y1]];return[[...o,...(yo>yi?q.reverse():q)]]};
 const OL=cutHalf(-1),OR=cutHalf(1);
 const litPaint=c=>{relief(c,LITP,{ln:'#7a2c06',la:.26,gc:'#4a1402'});
  // light soaks in from the lamp and dies towards the line
  wash(c,OL,'source-atop',rad(c,-352,20,0,470,[[0,'rgba(255,250,214,.92)'],[.16,'rgba(255,236,160,.6)'],[.42,'rgba(255,196,80,.12)'],[.7,'rgba(190,70,8,.12)'],[1,'rgba(110,26,2,.46)']]));
  wash(c,OL,'multiply',lin(c,0,-380,0,390,[[0,'#b9764a'],[.24,'#ffffff'],[.72,'#ffffff'],[1,'#a05a34']]));
  // small wet highlights on the cusp slopes
  for(const[x,y,w,h,a]of[[-216,-222,30,9,-34],[-236,22,34,9,-40],[-150,226,24,8,-30],[-120,-250,16,5,-10]])M.cut(c,G.tf(G.blob(0,0,w,h,{seed:3,amp:.12}),{x,y,rot:a}),{color:'#fffef0',lift:0,rim:0,rough:.4,a:.85})};
 const darkPaint=c=>{relief(c,DARKP,{ln:'#8fb3e6',la:.15,gc:'#02040d',rim:.8,sh:.7});wash(c,OR,'source-atop',rad(c,190,-120,0,560,[[0,'rgba(150,186,255,.14)'],[.5,'rgba(20,34,80,.0)'],[1,'rgba(2,4,16,.55)']]));wash(c,OR,'source-atop',lin(c,-20,0,130,0,[[0,'rgba(2,4,14,.80)'],[1,'rgba(2,4,14,0)']]));
  for(const[x,y,w,h,a]of[[146,-238,28,7,-24],[156,86,26,7,-30]])M.cut(c,G.tf(G.blob(0,0,w,h,{seed:5,amp:.12}),{x,y,rot:a}),{color:'#a9c4f4',lift:0,rim:0,rough:.4,a:.7})};
 // ribbon along a line, for cracks of any width: slow swells plus a little torn jitter
 const ribbon=(m,w0,w1,wob=.45,sd=3)=>{const f=noise1(sd),h2=noise1(sd+7),a=[],b=[];m.forEach((p,i)=>{const n=m[Math.min(i+1,m.length-1)],q=m[Math.max(i-1,0)],L=Math.hypot(n[0]-q[0],n[1]-q[1])||1,u=i/(m.length-1),w=lerp(w0,w1,u)/2,nx=-(n[1]-q[1])/L,ny=(n[0]-q[0])/L,h=k=>w*Math.max(.12,1+wob*f(i*.24+k)+.22*h2(i*.8+k));a.push([p[0]+nx*h(0),p[1]+ny*h(0)]);b.unshift([p[0]-nx*h(40),p[1]-ny*h(40)])});return[[...a,...b]]};
 // side branches that leave a crack at an angle
 const twigs=(m,{n=8,len=40,seed=12,down=1}={})=>{const r=rng(seed),o=[];for(let k=0;k<n;k++){const i=3+Math.floor((k+r()*.8)/n*(m.length-7)),s=r()>.5?1:-1,p=[m[i]];let[x,y]=m[i];const c=3+Math.floor(r()*4),d=len*(.5+r()*.8)/c;for(let j=0;j<c;j++){x+=s*d*(.7+r()*.6);y+=down*d*(.35+r()*.9);p.push([x,y])}o.push(p)}return o};
 // a crack cut through several sheets: torn pale lip, brown wall, black floor
 const fissure=(m,w0,w1,{seed=7,lip='#e9b56a',wall='#5a2410',deep='#1c0906',core='#040209',tw=8,len=40,twc='#1a0705',...o}={})=>{const g=S.group(),tl=twigs(m,{n:tw,len,seed}),Y0=m[0][1],Y1=m[m.length-1][1];g.tw=S.dyn((c,t)=>{const v=g.cut.get('reveal',t),l=v>=1?tl:tl.filter(q=>(q[0][1]-Y0)/(Y1-Y0)<v-.01);if(l.length)M.lines(c,l,{color:twc,w:5,taper:true,a:.85})});
  g.cut=S.paper(ribbon(m,w0*1.34,w1*1.34,.45,seed),{color:lip,lift:0,shadow:0,thick:0,rim:0,rough:.5,rich:false,...o,paint:c=>{M.hole(c,ribbon(m,w0,w1,.45,seed+1),{color:wall,to:deep,depth:Math.min(10,w0*.4),rough:.4,lip:'rgba(255,230,180,.5)'});M.hole(c,ribbon(m,w0*.62,w1*.62,.5,seed+2),{color:deep,depth:Math.min(8,w0*.3),rough:.3,lip:'rgba(255,190,120,.3)'});M.hole(c,ribbon(m,w0*.3,w1*.3,.5,seed+3),{color:core,depth:3,rough:.2,lip:'rgba(0,0,0,0)'})}});g.add(g.tw,g.cut);return g};

 // ---------- fibre-optic lamp, tip at 0,0 shining right: pen body, nose cone, clear light guide ----------
 const lamp=(o={})=>{const g=S.group(o),p=g.parts={};
  p.body=S.paper('M-1000 -66 L-236 -66 C-206 -66 -186 -52 -166 -34 L-150 -30 L-150 30 L-166 34 C-186 52 -206 66 -236 66 L-1000 66Z',{color:'#1d2c52',to:'#0c1430',lift:34,thick:8,rough:.2,plies:0,rich:false,paint:c=>{
    c.fillStyle=lin(c,0,-68,0,68,[[0,'#3a548e'],[.10,'#9db8ea'],[.18,'#4d69a3'],[.46,'#1f2e57'],[.84,'#0b1230'],[1,'#2c4076']]);c.fillRect(-1000,-70,860,140);
    c.fillStyle=lin(c,0,-52,0,52,[[0,'#8ea2bf'],[.2,'#ffffff'],[.36,'#b9c8dc'],[.6,'#5e7396'],[1,'#26355a']]);c.beginPath();c.moveTo(-226,-70);c.lineTo(-140,-70);c.lineTo(-140,70);c.lineTo(-226,70);c.fill();
    M.cut(c,G.rect(-240,-72,14,144),{color:'gold',to:'gold2',lift:5,rough:0});
    for(let i=0;i<7;i++)M.hole(c,G.rrect(-352+i*14,-72,6,144,3),{color:'#060a1c',depth:4,rough:0,lip:'rgba(190,212,255,.45)'});
    M.cut(c,G.rect(-372,-72,8,144),{color:'gold2',lift:4,rough:0});
    M.cut(c,G.rrect(-520,-30,104,50,25),{color:'#e8eef7',to:'#a9bad2',lift:7,rough:.2});M.cut(c,G.ellipse(-446,-5,14),{color:'#ffd55e',lift:3,rough:0})}});
  p.rod=S.paper('M-154 -25 L-24 -23 C2 -22 10 -11 10 0 C10 11 2 22 -24 23 L-154 25Z',{color:'#ffe9ae',lift:14,thick:4,rough:.1,plies:0,rich:false,paint:c=>{c.fillStyle=lin(c,-154,0,10,0,[[0,'#b98a3c'],[.3,'#f0b94a'],[.62,'#ffdf86'],[1,'#fffef0']]);c.fillRect(-160,-30,180,60);c.fillStyle=lin(c,0,-26,0,26,[[0,'rgba(90,50,6,.45)'],[.24,'rgba(255,255,240,.75)'],[.42,'rgba(255,255,240,.12)'],[.8,'rgba(120,64,8,.16)'],[1,'rgba(90,44,6,.55)']]);c.fillRect(-160,-30,180,60)}});
  p.halo=S.glow({x:6,y:0,r:240,color:'#ffd76a',a:.9});p.core=S.glow({x:4,y:0,r:92,color:'#fff6cf',a:1});
  g.add(p.rod,p.body,p.halo,p.core);return g};

 // ================= stage =================
 S.world('house');S.opts.frame=false;S.opts.backdrop=[1,4,2];

 let hero,heroGlow;
 // ================= b1. Half the tooth lights up. One line stops it. =================
 {const T=B.b1,p=at('b1','prove'),k=at('b1','cracked'),e=at('b1','tooth'),X=584,Y=994,SC=.93,out=B.b2.t0-.32;
  S.headline('b1',{sub:"Light alone can't tell them apart",y:390});
  // gum around the tooth, cut in terraces: it shares the light on the left and the night on the right
  const nb=dy=>O.out.filter((_,i)=>i%4===0).map(([x,y])=>[x*.96+6,y+dy]),T0=O.out.filter((_,i)=>i%4===0),TU=nb(-760),TD=nb(762),f1=noise1(5),f2=noise1(6);
  const gf=grid((x,y)=>{if(inside(x,y,T0)||inside(x,y,TU)||inside(x,y,TD))return-1;const d=Math.min(dist(x,y,T0,true),dist(x,y,TU,true),dist(x,y,TD,true));return Math.sin(Math.min(1,d/150)*Math.PI/2)-Math.max(0,Math.abs(x)-430)/520+.05*f1(x/60+f2(y/70)*2)+.05*f2(y/50)},-700,-520,700,560,10);
  const gumP=ramp('#5a1420','#8c2f3a','#b9515a','#d3747c','#e79aa0'),gl=[.10,.24,.42,.6,.76,.9].map(l=>iso(gf,l,{min:60,sm:3})),r=rng(14),dots=[...Array(900)].map(()=>[(r()-.5)*1300,(r()-.5)*1080,1.5+r()*2.6,r()]);
  const gum=S.paper(G.rect(-660,-470,1320,1000),{x:X,y:Y,s:SC,z:-24,color:'#2a0c18',lift:0,shadow:0,thick:0,rim:0,rough:0,rich:false,px:0,py:0,res:1,paint:c=>{
    gl.forEach((s,i)=>s.length&&M.cut(c,s,{color:gumP(i/5),lift:9,rim:1.1,rough:.8,sh:.6}));
    for(const[a,b,q,h]of dots){if(Math.abs(a)<350)continue;c.fillStyle='rgba(96,20,34,.30)';c.beginPath();c.ellipse(a,b,q*1.4,q,0,0,7);c.fill();c.fillStyle='rgba(255,220,214,.30)';c.beginPath();c.ellipse(a+1,b+1.6,q,q*.6,0,0,7);c.fill()}
    M.vessels(c,{from:[-470,-60],dir:-150,len:170,w:7,color:'#93303c',seed:4,depth:4,a:.5,lift:1});M.vessels(c,{from:[-430,250],dir:160,len:150,w:6,color:'#93303c',seed:9,depth:4,a:.5,lift:1});M.vessels(c,{from:[440,80],dir:20,len:180,w:7,color:'#5e2036',seed:6,depth:4,a:.5,lift:1});
    c.fillStyle=lin(c,-640,0,640,0,[[0,'rgba(255,168,60,.30)'],[.18,'rgba(255,190,90,.34)'],[.34,'rgba(120,20,10,.05)'],[.5,'rgba(10,10,40,.45)'],[.68,'rgba(10,16,52,.74)'],[1,'rgba(6,10,34,.86)']]);c.fillRect(-660,-470,1320,1000);
    c.fillStyle=rad(c,-372,20,10,330,[[0,'rgba(255,244,190,.9)'],[.3,'rgba(255,196,84,.42)'],[1,'rgba(255,150,40,0)']]);c.fillRect(-660,-470,1320,1000)}});
  // neighbours above and below
  const N=[TU,TD].map((s,i)=>S.paper([s],{x:X,y:Y,s:SC,z:-14,color:'#c79a5c',lift:20,thick:4,rough:.6,px:0,py:0,plies:0,paint:c=>{c.save();c.translate(6,i?762:-760);c.scale(.96,1);relief(c,ramp('#6a3a18','#8d6236','#a98455','#bfa077','#cdb490','#d8c4a4'),{});c.restore();c.fillStyle=lin(c,-360,0,360,0,[[0,'rgba(255,170,60,.34)'],[.4,'rgba(60,24,20,.40)'],[.6,'rgba(8,12,40,.72)'],[1,'rgba(6,10,34,.84)']]);c.fillRect(-460,-1200,920,2400)}}));
  // the dark seen through an open split
  const pit=S.paper([O.out.map(([x,y])=>[x*.93,y*.95])],{x:X,y:Y,s:SC,z:-10,color:'#0a0308',lift:0,shadow:0,thick:0,rim:0,rich:false,px:0,py:0,paint:c=>{c.fillStyle=lin(c,-60,0,60,0,[[0,'rgba(196,74,30,.55)'],[.45,'rgba(60,10,14,.5)'],[1,'rgba(4,6,20,.9)']]);c.fillRect(-400,-420,800,860)}});
  const g=S.group({x:X,y:Y,s:SC,z:0});
  const L=S.paper(OL,{color:'#ffb53a',edge:'#5a1a04',lift:26,thick:9,rough:.4,plies:0,rich:false,rim:1,px:0,py:0,res:1.25,paint:litPaint}),R=S.paper(OR,{color:'#1a2850',edge:'#050817',lift:26,thick:9,rough:.4,plies:0,rich:false,rim:1,px:0,py:0,res:1.25,paint:darkPaint});
  // light piling up against the line
  const stop=S.dyn((c,t)=>{const v=stop.get('m',t);if(v<=0)return;c.globalCompositeOperation='screen';c.lineCap=c.lineJoin='round';const m=O.mid.filter(q=>q[1]>-352&&q[1]<362).map(([x,y])=>[x-7,y]);for(const[w,a]of[[86,.07],[60,.09],[40,.12],[26,.16],[15,.26],[8,.5],[3.4,.95]]){c.lineWidth=w;c.strokeStyle=lin(c,0,-360,0,370,[[0,`rgba(255,206,92,${a*v*.35})`],[.3,`rgba(255,232,150,${a*v})`],[.62,`rgba(255,226,130,${a*v})`],[1,`rgba(255,180,70,${a*v*.3})`]]);line(c,m)}},{m:1});
  const along=O.mid.filter((_,i)=>i%2===0);
  const craze=S.paper(ribbon(O.mid.filter(q=>q[1]>-364&&q[1]<372),7,5,.5,4),{color:'#1c0a08',lift:0,shadow:0,thick:0,rim:0,rough:.2,rich:false});
  const crack=fissure(O.mid.filter(q=>q[1]>-366&&q[1]<376),27,22,{seed:7,tw:9,len:52});
  const LG=S.group();LG.add(L,stop);g.add(LG,R,craze,crack);
  const lp=lamp({x:X-352*SC+2,y:Y+34,rot:-41,z:46,order:43});
  // tongue, dark and close, at the right edge
  const TG=G.svg('M1300 500 C1080 540 976 690 990 860 C1000 990 966 1110 1010 1250 C1042 1360 1140 1450 1300 1480Z');
  const tg=S.paper(TG,{z:74,order:44,color:'#141433',to:'#0a0b20',lift:46,thick:8,rough:1,rich:false,paint:c=>{M.plies(c,TG,{n:3,step:15,color:'#1a1a40',to:'#252a5c',lift:7});M.lines(c,[30,44,60,78,98].map(d=>TG[0].filter(v=>v[0]<1200).map(([x,y])=>[x+d,y])),{color:'#6f82c8',w:1.6,a:.35});c.fillStyle=lin(c,980,0,1100,0,[[0,'rgba(140,170,250,.16)'],[.35,'rgba(10,10,30,.1)'],[1,'rgba(4,5,16,.8)']]);c.fillRect(900,480,440,1100)}});
  tg.sway({x:6,y:5,rot:.5,period:6});
  g.k.s=[{t:-1e9,d:0,a:1,b:1,e:E.lin}];
  crack.set(-9,{sx:.12,a:0});
  S.coverAt=k+.2;
  // light is already on at t=0; it flares where it is blocked
  stop.set(-9,{m:.55}).to(T.t0-.05,{m:1},.16,'out').to(at('b1','light'),{m:.6},.3,'sine').to(p,{m:.9},.3,'sine');
  lp.from(-.6,{x:'-=60'},1,'soft');lp.to(T.t0-.05,{x:'+=10'},.14,'out').to(T.t0+.12,{x:'-=10'},.3,'soft');S.sfx(.3,'tap',.6);
  S.cam.set(-9,{s:1.03}).to(-.2,{s:1.0},1.6,'sine').to(p-.1,{s:1.07},1.1,'sine');
  // craze, crack, split: three defects, one light
  craze.to(p-.06,{a:.35},.05).to(p+.02,{a:1},.12);S.sfx(p,'tick',.7);
  crack.to(k-.04,{a:1},.03).to(k-.04,{sx:1},.2,'back');craze.hide(k+.1);S.sfx(k-.02,'tear',.8);
  crack.to(e-.02,{a:0},.08);LG.to(e-.04,{x:-25,rot:-1.7},.2,'back');R.to(e-.04,{x:27,rot:1.7},.2,'back');lp.to(e-.04,{x:'-=22'},.2,'back');stop.to(e-.04,{m:.6},.12);S.sfx(e-.02,'snip',.8);S.sfx(e+.04,'thud',.5);
  // pull back: the mouth slides away and the molar comes to rest in the specimen drawer
  hero=g;for(const[q,d]of[[gum,-1],[N[0],0],[N[1],0]])q.exit(out+.02,d?{a:0}:{a:0},.3);tg.exit(out,{x:'+=260'},.3);lp.exit(out,{x:'-=420',y:'+=260'},.3);pit.exit(out-.02,{a:0},.12);
  S.cam.to(out,{s:1},.6,'io');LG.to(out-.02,{x:0,rot:0},.22,'out');R.to(out-.02,{x:0,rot:0},.22,'out');stop.to(out,{m:.9},.3)}

 // ================= b2. The hero is one molar in a drawer of a hundred. All sound; 47 look cracked under the lamp. =================
 {const T=B.b2.t0,lt=at('b2','light'),ck=at('b2','cracked')+.12,n=at('b2','nearly'),out=B.b3.t0-.34,GX=65,GY=62,X0=116,Y0=646,cell=i=>[X0+(i%10)*GX,Y0+Math.floor(i/10)*GY],KS=.079,HX=908,HY=1160,TB=T-.32,PB=1.62;
  // everything in the drawer hangs in one group, so the camera can start on the hero and pull away
  const DR=S.group({px:HX,py:HY,z:-40}),K1=.93/.262;DR.set(-9,{s:K1,x:584-HX,y:994-HY,a:0}).show(TB-.02).to(TB,{a:1},.18,'lin').to(TB,{s:1,x:0,y:0},PB,'io');DR.exit(out+.34,{a:0},.05);
  hero.to(TB,{x:HX,y:HY,s:.262},PB,'io');S.sfx(TB,'whoosh',.7);S.sfx(TB+PB-.25,'thud',.5);
  const tray=S.paper(G.rect(-60,430,1200,1030),{color:'#4d2f1c',to:'#2c1a10',lift:0,shadow:0,thick:0,rim:0,rough:0,rich:false,res:2,paint:c=>{const r=rng(17);
    for(let i=0;i<10;i++){const y=430+i*104;c.fillStyle=mix('#6a4326','#3a2412',r());c.fillRect(-60,y,1200,104);M.lines(c,[...Array(14)].map(()=>{const a=y+r()*104,p=[];for(let x=-60;x<=1140;x+=60)p.push([x,a+Math.sin(x/170+r()*.4+i)*5+r()*3]);return p}),{color:r()>.5?'#1f1108':'#9a6a3c',w:1.6,a:.34});c.fillStyle='rgba(10,4,2,.6)';c.fillRect(-60,y,1200,3)}
    for(const[x,w]of[[66,686],[768,280]]){M.cut(c,G.rrect(x-12,594,w+24,694,30),{color:'#c08a3c',to:'#7c5220',lift:10,rough:.5,rim:1.3});M.hole(c,G.rrect(x,606,w,670,22),{color:'#0a1228',depth:18,rough:.5})}
    M.cut(c,G.rrect(74,614,670,654,16),{color:'#28407a',to:'#182a58',lift:7,rough:.5});for(let i=0;i<100;i++){const[x,y]=cell(i);M.hole(c,G.rrect(x-28.5,y-28,57,56,17),{color:'#050a1c',to:'#101a3c',depth:9,rough:.4,seed:i+1,lip:'rgba(158,190,250,.5)'})}
    M.cut(c,G.rrect(776,614,264,654,16),{color:'#1c2c5a',to:'#121e44',lift:7,rough:.5});M.lines(c,[0,1,2].map(i=>G.rrect(788+i*5,626+i*5,240-i*10,630-i*10,12)[0]),{color:'#8fb0ea',w:1.2,a:.2});M.hole(c,G.rrect(HX-104,HY-88,208,176,26),{color:'#060b1e',depth:14,rough:.5,lip:'rgba(158,190,250,.5)'});
    for(const[x,y]of[[22,570],[1066,570],[760,570],[22,1306],[1066,1306],[760,1306]]){M.cut(c,G.ellipse(x,y,11),{color:'gold',to:'gold2',lift:5,rough:0});c.strokeStyle='rgba(70,36,4,.8)';c.lineWidth=2.4;line(c,[[x-7,y-4],[x+7,y+4]])}
    c.fillStyle=rad(c,420,900,120,900,[[0,'rgba(255,214,140,.16)'],[.5,'rgba(20,10,20,0)'],[1,'rgba(4,4,16,.55)']]);c.fillRect(-60,430,1200,1030)}});DR.add(tray);
  // the room light goes down for the test
  const dim=S.dyn((c,t)=>{const v=dim.get('m',t);if(v<=0)return;c.fillStyle=`rgba(5,6,24,${.56*v})`;c.fillRect(-60,430,1200,1030)},{m:0});DR.add(dim);dim.to(lt-.42,{m:1},.34,'io').to(ck+.22,{m:0},.45,'io');S.sfx(lt-.42,'tick',.6);
  // small molars, four cuts of the same contours: plain, and each mirrored
  const flip=(sh,fx,fy)=>sh.map(p=>{const q=p.map(([x,y])=>[x*fx,y*fy]);return fx*fy<0?q.reverse():q});
  const small=(col,ln,fx,fy)=>c=>{c.scale(KS,KS);const F=q=>flip(q,fx,fy),md=F([O.mid.filter(q=>q[1]>-350&&q[1]<360)])[0],R=(cl,pal)=>{c.save();if(cl){trace(c,F(cl));c.clip()}[0,2,4,6,8,10,12].forEach(i=>O.reg[i].length&&M.cut(c,F(O.reg[i]),{color:pal(i/12),lift:14,rough:0,rim:3.2,sh:.5,tex:.2}));c.restore()};if(ln){R(fx<0?O.R:O.L,LITP);R(fx<0?O.L:O.R,DARKP);M.lines(c,[md],{color:'#1c0705',w:26});M.lines(c,[md.map(([x,y])=>[x-17,y])],{color:'#fff0b8',w:9,a:.8})}else{R(null,col);M.lines(c,F(O.gr.slice(0,3).concat([O.cen])),{color:'#6a4a2a',w:16,a:.5,taper:.5})}};
  const SOUND=ramp('#8a7350','#b89c70','#d8c096','#efe0bf','#fffaf0'),SH=[0,1,2,3].map(v=>G.tf(flip([O.out.filter((_,i)=>i%2===0)],v&1?-1:1,v&2?-1:1),{s:KS})),base={lift:7,thick:2.5,res:4.2,rough:.2,plies:0,rich:false,px:0,py:0};
  const r=rng(6),pick=[];for(let j=0;j<10;j++){const need=j%3===1?4:5;[...Array(10)].map((_,i)=>[r(),i]).sort((a,b)=>a[0]-b[0]).slice(0,need).forEach(q=>pick.push(j*10+q[1]))}if(pick.length!==47)throw Error('pick '+pick.length);const on=new Set(pick);
  const rowAt=j=>lt+.06+(ck-lt-.2)*j/9,order=[...pick.sort((a,b)=>a-b),...[...Array(100).keys()].filter(i=>!on.has(i))],to=[];order.forEach((i,k)=>to[i]=k);
  const st=[[],[],[],[]],go=[[],[],[],[]],top=[];for(let i=0;i<100;i++){const[x,y]=cell(i),j=Math.floor(i/10),c=i%10,rt=(r()-.5)*12,v=Math.floor(r()*4),fx=v&1?-1:1,fy=v&2?-1:1,q=S.paper(SH[v],{x,y,rot:rt,color:'#d8c096',edge:'#5a4426',...base,paint:small(SOUND,false,fx,fy)});st[v].push(q);DR.add(q);q.set(-9,{shade:0}).to(lt-.42,{shade:.5},.34,'io');
   const u=rowAt(j)+c*.018;let m=q;if(on.has(i)){const a=S.paper(SH[v],{x,y,rot:rt,color:'#d86a12',edge:'#3a1204',...base,paint:small(null,true,fx,fy)});a.from(u,{s:1.55},.34,'back');q.t1=u+.05;go[v].push(a);top.push(a);m=a}else q.to(u,{shade:0},.2);
   const[tx,ty]=cell(to[i]),w=n-.1+to[i]*.0045;m.to(w,{x:tx,y:ty,rot:0},.55,'io');m.to(w,{lift:26},.2,'out').to(w+.34,{lift:7},.22,'in')}
  DR.add(...top);for(const L of[...st,...go])if(L.length)share(L);S.sfx(n-.08,'whoosh',.6);S.sfx(n+.5,'tap',.5);
  // the same lamp walks down the rows
  const l2=lamp({x:80,y:Y0,z:34,s:.74}),b2=S.dyn((c,t)=>{const k=b2.get('m',t);if(k<=0)return;c.globalCompositeOperation='screen';for(const[h,a]of[[1,.34],[.62,.34],[.3,.4]]){c.fillStyle=lin(c,0,0,680,0,[[0,`rgba(255,232,150,${a*k})`],[.2,`rgba(255,212,104,${a*k*.75})`],[1,`rgba(255,190,70,${a*k*.12})`]]);c.beginPath();c.moveTo(4,-12*h);c.lineTo(660,-52*h);c.lineTo(660,52*h);c.lineTo(4,12*h);c.fill()}},{x:80,y:Y0,z:14,m:0});
  l2.from(lt-.72,{x:-260},.5,'soft');S.sfx(lt-.7,'slide',.4);b2.to(lt-.12,{m:1},.16,'out');
  for(let j=1;j<10;j++)for(const q of[l2,b2])q.to(rowAt(j)-.15,{y:Y0+j*GY},.16,'io');b2.to(ck+.16,{m:0},.2);l2.exit(ck+.16,{x:-300},.4);for(let j=0;j<10;j+=2)S.sfx(rowAt(j),'tick',.45);
  // the count starts at nought and is exact at every row
  const c1=TB+PB-.28,ct=S.counter({x:HX,y:722,size:206,color:'yellow',z:10,lift:14,from:0});ct.from(c1,{a:0,s:.6},.32,'back');let c0=0;for(let j=0;j<10;j++){c0+=pick.filter(i=>Math.floor(i/10)===j).length;ct.to(rowAt(j)+.05,{v:c0},.16,'lin')}ct.to(n,{s:1.1},.16,'out').to(n+.16,{s:1},.3,'soft');
  const w=[S.text('in 100',{x:HX,y:858,size:80,color:'enamel',z:10}).from(c1+.14,{a:0,y:'+=26'},.35),S.text('false alarms',{x:HX,y:938,size:43,weight:700,color:'yellow',z:10}).from(rowAt(1),{a:0,y:'+=26'},.35),S.text('lab study',{x:HX,y:992,size:38,weight:600,color:'sky',z:10}).from(c1+.3,{a:0,y:'+=26'},.35)];
  for(const q of[ct,...w])q.exit(out+.02,{a:0},.2)}

 // enamel as a fan of hand-cut strips. at(u,f): u along the crown, f 0 at the dentin and 1 at the surface; k shrinks every line for smaller teeth
 const rods=(c,at2,K0,pal,o={})=>{const R=rng(9),k=o.k??1,sd=[...Array(K0+2)].map(()=>R()),row=(f,n=300)=>[...Array(n+1)].map((_,i)=>at2(i/n,f));
  for(let i=0;i<K0;i++){const a=i/K0-.0006,b=(i+1)/K0+.0012,l=[],m=[];for(let j=0;j<=9;j++){const f=-.03+j/9*1.09;l.push(at2(clamp(a),f));m.unshift(at2(clamp(b),f))}const hs=.5+.5*Math.sin(i*.62+sd[i]*.7);M.cut(c,[[...l,...m]],{color:pal(clamp(hs*.75+sd[i]*.3),i/K0),lift:3*k,rim:.9*k,rough:.2*k,sh:.42,tex:.35})}
  // Hunter-Schreger bands, then growth lines that lean towards the surface
  for(let i=2;i<K0-2;i+=10){const l=[],m=[];for(let j=0;j<=8;j++){const f=j/8*.68,q=.0016+.010*Math.sin(f/.68*Math.PI*.5+.6);l.push(at2(clamp(i/K0-q+f*.014),f));m.unshift(at2(clamp(i/K0+q+f*.014),f))}c.save();c.globalAlpha*=.22;trace(c,[[...l,...m]]);c.fillStyle=o.band||'#8a5a22';c.fill();c.restore()}
  const g=[];for(let i=0;i<30;i++){const p=[];for(let j=0;j<=20;j++){const u=i/30*1.3-.25+j/20*.20,f=j/20;if(u>=0&&u<=1)p.push(at2(u,f*.98))}if(p.length>4)g.push(p)}M.lines(c,g,{color:o.ret||'#8a5a22',w:2.2*k,a:.34,emboss:true});
  M.lines(c,[row(.94)],{color:o.skin||'#ffffff',w:5*k,a:.5});M.lines(c,[row(.03)],{color:o.base||'#6b3d14',w:4*k,a:.5})};

 // ================= the cusp in section, very close. Enamel rods fan out from the scalloped junction; pulp on the right =================
 const C={};
 {const dj=smooth([[58,2720],[66,2400],[76,2100],[88,1860],[104,1690],[128,1550],[160,1430],[204,1296],[268,1150],[360,1022],[478,940],[606,908],[748,930],[888,986],[1030,1038],[1240,1078]]),n=dj.length,N=[],TH=u=>{const[x,y]=J(u).p;return x<600?186*Math.pow(E.sine(clamp((1850-y)/920)),.62):186-17*clamp((x-600)/600)};
  dj.forEach((p,i)=>{const a=dj[Math.max(0,i-3)],b=dj[Math.min(n-1,i+3)],L=Math.hypot(b[0]-a[0],b[1]-a[1]);N.push([(b[1]-a[1])/L,-(b[0]-a[0])/L])});
  // resample evenly along the junction so every rod has the same width
  const L=[0];for(let i=1;i<n;i++)L.push(L[i-1]+Math.hypot(dj[i][0]-dj[i-1][0],dj[i][1]-dj[i-1][1]));const Z=L[n-1];
  const J=u=>{const d=clamp(u)*Z;let i=1;while(i<n-1&&L[i]<d)i++;const k=clamp((d-L[i-1])/((L[i]-L[i-1])||1));return{p:[lerp(dj[i-1][0],dj[i][0],k),lerp(dj[i-1][1],dj[i][1],k)],n:[lerp(N[i-1][0],N[i][0],k),lerp(N[i-1][1],N[i][1],k)]}};
  const w1=noise1(41),w2=noise1(42);
  // f 0 at the junction, 1 at the tooth surface; rods bend a little, more near the junction
  C.at=(u,f)=>{const{p,n:q}=J(u),h=TH(u)*f,b=(9*Math.sin(f*4.4+u*30)+5*w1(u*46+f*2))*(1-f*.72);return[p[0]+q[0]*h-q[1]*b,p[1]+q[1]*h+q[0]*b]};
  C.sc=u=>{const{p,n:q}=J(u),h=(-6.5*Math.abs(Math.sin(u*Z/27*Math.PI))+2)*clamp(TH(u)/40);return[p[0]+q[0]*h,p[1]+q[1]*h]};
  C.sf=u=>{const{p,n:q}=J(u),h=TH(u)+(2.2*Math.sin(u*Z/19*Math.PI*2)*.6+2.5*w2(u*52))*clamp(TH(u)/40);return[p[0]+q[0]*h,p[1]+q[1]*h]};
  let UA=0;for(let i=0;i<=900;i++)if(J(i/900).p[1]>=1846)UA=i/900;C.UA=UA;
  const row=(f,a=0,b=1,k=520)=>[...Array(k+1)].map((_,i)=>f(lerp(a,b,i/k)));C.row=row;
  C.cap=[[...row(C.sf,UA),...row(C.sc,UA).reverse()]];
  // where the line sits
  let U=0;for(let i=0;i<=1600;i++)if(J(i/1600).p[0]<=596)U=i/1600;C.U=U;const r=rng(5),fl=[];for(let i=0;i<=11;i++){const f=1.02-i/11*1.03,q=C.at(U,f);fl.push([q[0]+(i?(r()-.5)*13:0),q[1]])}C.line=fl;
  C.capL=[[...row(C.sf,UA,U),...fl,...row(C.sc,UA,U).reverse()]];C.capR=[[...row(C.sf,U,1),...row(C.sc,U,1).reverse(),...[...fl].reverse()]];
  const uu=k=>lerp(UA,1,k);C.rods=(c,pal,o={})=>rods(c,(u,f)=>C.at(uu(u),f),170,(h,k)=>{const q=C.at(uu(k),.5);return pal(h,q[1]>1000&&q[0]<600?1:0)},o);
  // dentin: terraces that step down towards the pulp, crossed by tubules
  C.pulp=[[...smooth([[852,1168],[874,1230],[900,1290],[940,1330],[1010,1352],[1110,1360],[1300,1362]]),[1300,2700],...smooth([[858,2700],[862,2420],[850,2160],[866,1900],[838,1700],[822,1520],[812,1400],[822,1280],[838,1200],[852,1168]])]];
  const pp=C.pulp[0].filter((_,i)=>i%3===0),dw=noise1(61),dg=grid((x,y)=>{const d=dist(x,y,pp,true),q=inside(x,y,pp)?-d:d;return q+16*dw(x/70+dw(y/90)*2)+9*dw(y/46+9)},-160,840,1200,2720,16);
  C.den=[[...row(C.sc),[1240,2720]]];C.dl=[640,540,450,365,288,218,154,96,44].map(l=>[l,iso(dg,l,{min:80,sm:3})]);
  const tub=[];{const R=rng(23);for(let i=0;i<150;i++){const u=lerp(UA+.06,.99,i/150),{p,n:q}=J(u),e=[lerp(700,1060,clamp((p[0]-150)/900))+(R()-.5)*30,1210+Math.abs(p[0]-820)*.18+R()*50],m=[];for(let j=0;j<=14;j++){const t=j/14,s=Math.sin(t*Math.PI*2)*15*(1-t*.4);m.push([lerp(p[0]-q[0]*6,e[0],t*t*.55+t*.45)+s*q[1]*-.7+q[0]*-46*Math.sin(t*Math.PI)*.8,lerp(p[1]-q[1]*6,e[1],t)+s*q[0]*.5])}tub.push(m)}
   for(let i=0;i<210;i++){const y=1330+i*6.6+R()*4,x1=Math.min(...pp.filter(v=>Math.abs(v[1]-y-46)<70).map(v=>v[0]),900),m=[];for(let j=0;j<=14;j++){const t=j/14;m.push([lerp(-160,x1+6,t),y+46*t-22*Math.sin(t*Math.PI*2)+(R()-.5)*1.5])}tub.push(m)}}C.tub=tub;
  C.dentin=(c,pal,o={})=>{C.dl.forEach(([l],k)=>{const sh=k?C.dl[C.dl.length-k][1]:0});C.dl.slice().reverse().forEach(()=>{});
   // lowest sheet next to the pulp first, higher and wider terraces after it
   c.fillStyle=pal(0);c.fillRect(-170,840,1420,1900);
   for(let k=C.dl.length-1;k>=0;k--)M.cut(c,C.dl[k][1],{color:pal((C.dl.length-k)/C.dl.length),lift:9,rim:1.2,rough:.6,sh:.5,tex:.6});
   M.lines(c,tub,{color:o.tu||'#8a5a26',w:2,a:.30});M.lines(c,tub.map(p=>p.map(([x,y])=>[x,y+2.4])),{color:o.th||'#fff4d4',w:1.4,a:.28});
   M.hole(c,C.pulp,{color:o.pu||'#a5303a',to:o.pu2||'#5c1220',depth:20,rough:.8,lip:'rgba(255,226,200,.55)',paint:x=>{const R=rng(3);for(let i=0;i<110;i++){const y=1180+i*13,xl=Math.min(...pp.filter(v=>Math.abs(v[1]-y)<60).map(v=>v[0]),1200);M.cut(x,G.tf(G.ellipse(0,0,15,6,14),{x:xl+17,y:y+R()*3,rot:-8+R()*16}),{color:o.od||'#e98f86',lift:2,rough:0,rim:.8})}M.vessels(x,{from:[1010,1700],dir:-96,len:330,w:20,color:o.ve||'#e0665e',seed:5,depth:5,curl:.7});M.vessels(x,{from:[1040,2300],dir:-94,len:420,w:18,color:o.ve||'#e0665e',seed:8,depth:5,curl:.6});M.vessels(x,{from:[960,1560],dir:-88,len:250,w:9,color:o.ne||'#f0c45a',seed:11,depth:4,curl:.5})}})}}
 const DUSK=ramp('#23192c','#2b2338','#2f2d4a','#2c365c','#2a3f6c','#2c4678'),GLOW=ramp('#d9853a','#eda24a','#f7bd62','#fdd27c','#ffe19a','#ffeebc'),IVR=(h)=>mix('#d8bd8a','#fffaf0',h),LITR=(h,u)=>mix(mix('#e58a1e','#ffd873',h),'#fff0c0',u*.35),NIGR=h=>mix('#16244c','#3c5894',h);

 // ================= b3. The craze line lives in the enamel, and only there. =================
 let sec,secR={};
 {const T=B.b3.t0,bl=at('b3','block'),li=at('b3','light'),en=at('b3','enamel')-.1,on=at('b3','only'),lk=at('b3','Looks'),lv=at('b3','leave')-.08,g=sec=S.group({x:0,y:0,z:-10});
  const box=(sh,o)=>S.paper(sh,{px:0,py:0,lift:0,thick:0,rim:0,rough:0,rich:false,...o});
  const den=box(C.den,{color:'#2c365c',lift:20,res:.95,paint:c=>{C.dentin(c,DUSK,{tu:'#0c1230',th:'#7d9ad6',pu:'#3c1430',pu2:'#14081c',od:'#7a3a5a',ve:'#8a3a50',ne:'#8a7a50'});c.fillStyle=lin(c,0,900,0,2500,[[0,'rgba(8,10,30,0)'],[.4,'rgba(6,8,26,.42)'],[1,'rgba(2,3,12,.96)']]);c.fillRect(-170,840,1420,1900)}});
  const denS=[[...C.row(C.sc,C.UA+.09),[1240,1500],[110,1500]]],glo=box(denS,{color:'#f7bd62',res:1.05,along:[[-720,1130],[1500,1130]],alongW:1640,cap:'round',paint:c=>{C.dentin(c,GLOW);c.fillStyle=rad(c,210,1040,60,1050,[[0,'rgba(255,250,214,.75)'],[.3,'rgba(255,226,130,.25)'],[.7,'rgba(214,96,20,.05)'],[1,'rgba(120,34,6,.42)']]);c.fillRect(-170,840,1420,700)}});
  glo.set(-9,{reveal:.03});
  // cap of enamel: night behind the line, light in front of it, plain ivory once it is lifted off
  const cap=S.group({px:1080,py:1040}),cR=box(C.capR,{color:'#22335f',lift:18,thick:7,edge:'#070c20',rim:1,res:1.1,paint:c=>{C.rods(c,NIGR,{band:'#050a1e',ret:'#8fb3e6',skin:'#7f9ee0',base:'#02040e'});wash(c,C.capR,'source-atop',lin(c,590,0,720,0,[[0,'rgba(3,5,18,.78)'],[1,'rgba(3,5,18,0)']]))}}),
   cL=box(C.capL,{color:'#f6a52c',lift:18,thick:7,edge:'#5a1a04',rim:1,res:1.1,paint:c=>{C.rods(c,LITR,{band:'#b4500c',ret:'#a8480f',skin:'#fffbe6',base:'#7a2406'});wash(c,C.capL,'source-atop',rad(c,176,1044,10,560,[[0,'rgba(255,254,230,.9)'],[.25,'rgba(255,236,150,.35)'],[.6,'rgba(255,170,40,0)'],[1,'rgba(150,50,6,.34)']]))}}),
   iv=box(C.cap,{color:'#f1e2c2',lift:0,thick:7,edge:'#8a6a3a',rim:1,res:1.1,a:0,paint:c=>{C.rods(c,IVR);wash(c,C.cap,'source-atop',lin(c,0,700,300,1300,[[0,'rgba(255,255,255,.22)'],[1,'rgba(150,96,40,.28)']]))}});
  const stop=S.dyn((c,t)=>{const v=stop.get('m',t);if(v<=0)return;c.globalCompositeOperation='screen';c.lineCap=c.lineJoin='round';for(const[w,a]of[[90,.10],[60,.13],[36,.2],[20,.3],[9,.6],[4,1]]){c.lineWidth=w;c.strokeStyle=`rgba(255,226,130,${a*v})`;line(c,C.line.slice(1,-1).map(([x,y])=>[x-6,y]))}},{m:0});
  const brown=box(ribbon(smooth(C.line),13,7,.5,4),{color:'#4a1f0a'}),pale=box(ribbon(smooth(C.line),6,3.5,.5,4),{color:'#c79a5c',a:0});
  cap.add(cR,cL,iv,stop,pale,brown);
  const lp=lamp({x:168,y:1040,rot:14,z:30,s:.94});g.add(den,glo,cap,lp);secR={den,glo,cap,cL,cR,iv,stop,brown,pale,lp,box};
  // dive into the lit tooth, land inside its enamel
  hero.to(T-.36,{x:560,y:980,s:2.6},.4,'in');hero.to(T-.1,{a:0},.16,'lin').set(T+.1,{a:0});hero.t1=T+.12;
  g.show(T-.12);g.set(T-.13,{s:1.35,x:-196,y:-330}).to(T-.12,{s:1,x:0,y:0},.62,'soft');S.sfx(T-.34,'whoosh',.8);
  lp.set(-9,{x:-180}).to(T+.05,{x:168},.5,'soft').to(en,{x:246,y:1066},.55,'io');cL.set(-9,{shade:.8}).to(T+.32,{shade:0},.25,'out');stop.to(li-.3,{m:.4},.2).to(bl-.04,{m:1},.12,'out').to(bl+.3,{m:.55},.3).to(at('b3','too')-.02,{m:1},.15,'out').to(en,{m:.6},.3);S.sfx(bl-.04,'tap',.7);
  S.cam.to(T+.6,{s:1.06,x:14,y:-16},en-T-.6,'sine').to(en,{s:1,x:0,y:0},.7,'io');
  // the enamel lifts off and the line goes with it
  cap.to(en,{y:-58,rot:3.2},.62,'back');iv.to(en,{a:1},.22,'out');iv.to(en,{lift:44},.4);for(const q of[cR,cL])q.set(en+.24,{a:0});stop.to(en,{m:0},.12);S.sfx(en,'snip',.8);S.sfx(en+.1,'slide',.5);
  glo.to(en+.02,{reveal:1},.8,'out');
  const sweep=S.glow({x:300,y:930,r:190,color:'#fff0b8',a:0});g.add(sweep);{const k=g.kids;k.splice(k.indexOf(cap),0,k.pop())}sweep.to(on-.05,{a:.9},.12).to(on-.05,{x:960,y:1000},.75,'io').to(on+.55,{a:0},.2);
  cap.to(on+.3,{y:-52,rot:2.9},.7,'sine');
  brown.to(lk,{a:0},.55);pale.to(lk,{a:1},.4);S.sfx(lk,'tick',.4);
  cap.to(lv,{y:0,rot:0},.5,'io');iv.to(lv+.3,{lift:6},.2);S.sfx(lv+.46,'tap',.8);lp.to(lv+.2,{x:-200},.5,'in')}

 // ================= b4. The same place, but this line does not stop at the enamel. Follow it down. =================
 {const T=B.b4.t0,ck=at('b4','cracked')-.06,re=at('b4','reaches'),de=at('b4','dentin')-.1,dp=at('b4','depth')-.15,df=at('b4','definition'),un=at('b4','unknown')-.08,out=B.b5.t0-.36,{den,glo,cap,cL,cR,iv,brown,pale,lp,box}=secR,g=sec;
  const r=rng(44),k=[...C.line.slice(0,-1),[600,908],[586,968],[616,1040],[580,1118],[608,1206],[572,1300],[602,1398],[560,1494],[592,1606],[550,1716],[584,1836],[544,1956],[572,2076],[538,2196],[560,2330],[540,2470],[552,2600]],path=[];k.forEach((p,i)=>{path.push(p);const q=k[i+1];if(q&&i>10)for(let j=1;j<5;j++)path.push([lerp(p[0],q[0],j/5)+(r()-.5)*9,lerp(p[1],q[1],j/5)+(r()-.5)*5])});
  const low=path.filter(p=>p[1]>900),lft=[[...low,[62,2600],...C.row(C.sc,.01,C.U)]];
  const dl=box(lft,{color:'#f7bd62',res:.95,a:0,paint:c=>{C.dentin(c,GLOW);wash(c,lft,'source-atop',rad(c,240,1040,60,1100,[[0,'rgba(255,250,214,.7)'],[.3,'rgba(255,226,130,.2)'],[.7,'rgba(200,84,16,.14)'],[1,'rgba(110,30,6,.5)']]));c.globalCompositeOperation='destination-out';c.fillStyle=lin(c,0,1240,0,2060,[[0,'rgba(0,0,0,0)'],[.35,'rgba(0,0,0,.34)'],[.7,'rgba(0,0,0,.78)'],[1,'rgba(0,0,0,1)']]);c.fillRect(-170,1240,1420,1500);c.globalCompositeOperation='source-atop'}});
  const cr=fissure(path,30,44,{seed:21,tw:26,len:90,lip:'#e9b56a',wall:'#54200d',deep:'#170706',core:'#010106',along:path,alongW:240,res:1});
  const hair=box(ribbon(path,9,9,.5,5),{color:'#1a0806',along:path,alongW:60,reveal:0});
  const st=S.dyn((c,t)=>{const v=st.get('m',t),q=cr.cut.get('reveal',t);if(v<=0||q<=0)return;const m=path.slice(1,Math.max(3,Math.floor(path.length*q))).filter(p=>p[1]<1900).map(([x,y])=>[x-15,y]);if(m.length<2)return;c.globalCompositeOperation='screen';c.lineCap=c.lineJoin='round';for(const[w,a]of[[110,.07],[70,.10],[42,.15],[22,.26],[9,.55]]){c.lineWidth=w;c.strokeStyle=lin(c,0,740,0,1900,[[0,`rgba(255,226,130,${a*v})`],[.3,`rgba(255,214,110,${a*v})`],[1,'rgba(255,150,50,0)']]);line(c,m)}},{m:0});
  const kd=g.kids;g.add(dl,st,hair,cr);for(const q of[dl,st,hair,cr]){kd.splice(kd.indexOf(q),1)}{const G2=g.kids.filter(q=>![dl,st,hair,cr].includes(q));g.kids=G2;const ic=G2.indexOf(cap);G2.splice(ic,0,dl);G2.push(st,hair,cr);const il=G2.indexOf(lp);G2.splice(il,1);G2.push(lp)}
  cr.cut.set(-9,{reveal:0});cr.set(-9,{sx:.25,a:0});cr.px=594;
  // the glow goes out, the lamp comes back, light stops at the line again
  glo.to(T-.36,{a:0},.34,'sine');lp.set(T-.12,{x:-200,y:1040}).to(T-.1,{x:168},.42,'soft');
  for(const q of[cL,cR])q.set(T-.02,{a:1});iv.to(T-.02,{a:0},.24,'lin');cL.set(T-.03,{shade:.7}).to(T+.02,{shade:0},.22);
  dl.to(ck-.1,{a:1},.3);S.sfx(T,'slide',.4);
  // on 'cracked' the hairline opens, on 'dentin' it tears through the junction and runs
  cr.set(ck-.01,{a:1}).to(ck,{sx:1},.24,'back');cr.cut.to(ck,{reveal:.075},.12,'out').to(re-.02,{reveal:.125},.2,'out').to(de,{reveal:1},1.45,t=>t*t*(1.6-.6*t));hair.to(re-.12,{reveal:.2},.2,'out').to(de-.1,{reveal:1},1.2,t=>t*t*(1.6-.6*t));for(const q of[brown,pale])q.set(ck+.05,{a:0});
  st.to(ck,{m:.9},.15,'out').to(de,{m:.7},1,'sine');S.sfx(ck,'snip',.8);S.sfx(de,'tear',1);S.sfx(de+.9,'tear',.5);
  S.cam.to(ck,{s:1.05,y:-10},.5,'soft').to(de,{s:1,y:0},.9,'io');
  g.to(de+.06,{s:2.3,x:540-600*2.3,y:930-1060*2.3},1.05,'in').to(de+1.12,{a:0},.04,'lin');lp.to(de+.1,{x:-260},.4,'in');
  // inside the crack: walls of dentin, lit from above, each pair closer and darker than the one in front
  const FL=B.b5.t0-de,GP=[[150,72,34],[244,166,118],[338,272,226],[438,386,342]],fN=noise1(171),fM=noise1(172),fJ=noise1(173),gap=(k,y)=>{const u=clamp((y-560)/900),[a,b,c]=GP[k];return u<.5?lerp(a,b,E.sine(u*2)):lerp(b,c,E.sine(u*2-1))},
   ed=(d,k,y,o=0)=>540+d*(gap(k,y)+o+24*fN(y/150+d*7+k*3)+11*fM(y/44+d*5+k*9)+5*fJ(y/13+d*3+k*4+o));
  const CT=[['#7a3216','#a94d1c','#d88430','#ffd98c'],['#4c1a22','#7a3122','#b86230','#f0ae52'],['#28123a','#432040','#74384a','#b06a4e'],['#0e1138','#181a4c','#2c2a62','#4a3f7a'],['#05081e','#0a0f30','#131d4c','#22336e']],hue=(c,k,e,y0)=>lin(c,0,590,0,1470,CT.map((q,i)=>[i/4,mix(q[k],e>0?'#fff0c4':'#04030c',Math.abs(e))]));
  const rock=(d,k)=>{const sh=o=>{const p=[];for(let y=420;y<=1900;y+=9)p.push([ed(d,k,y,o),y]);const X=540+d*820;return[[...p,[X,1900],[X,420]]]},S0=sh(0);
   return S.paper(S0,{px:0,py:0,order:[21,22,26,27][k],z:[-8,6,34,70][k],color:CT[1][k],to:CT[4][k],edge:'#0a0412',lift:[14,20,34,48][k],thick:[4,5,8,10][k],rough:1,rich:false,plies:0,rim:d>0?.35:1.2,res:k>1?1:.85,paint:c=>{c.fillStyle=hue(c,k,0);c.fillRect(-400,400,1900,1520);
     const n=k===3?4:3;for(let i=1;i<=n;i++){const T1=sh(i*(20+k*3)+8*fJ(i*3+k));M.cut(c,T1,{color:CT[1][k],to:CT[3][k],lift:7+k,rough:1,rim:d>0?.3:1,sh:d>0?1:.7,paint:q=>{q.fillStyle=hue(q,k,(i%2?.05:-.05)-i*.05);q.fillRect(-400,400,1900,1520)}})}
     // tubules run in from the wall face
     const R=rng(200+k+d),l=[];for(let i=0;i<190;i++){const y=430+i*7.6+R()*3,x0=ed(d,k,y,4),p=[];for(let j=0;j<=9;j++)p.push([x0+d*j*34,y+j*3.4+7*Math.sin(j*.8+i*.03)]);l.push(p)}M.lines(c,l,{color:'#1a0608',w:1.7,a:.20});M.lines(c,l.map(p=>p.map(([x,y])=>[x,y+2])),{color:'#ffe6b0',w:1.2,a:.13});
     // light from the lamp grazes the upper faces
     c.fillStyle=rad(c,540,540,60,640,[[0,`rgba(255,246,200,${.34+.08*k})`],[.45,'rgba(255,196,96,.10)'],[1,'rgba(255,150,60,0)']]);c.fillRect(-400,400,1900,1000)}})};
  const cn=S.group({px:0,py:0,z:-9,order:20,a:0}),deepS=S.paper(G.rect(-120,420,1320,1100),{px:0,py:0,color:'#0e1136',lift:0,shadow:0,thick:0,rim:0,rough:0,rich:false,res:.6,paint:c=>{c.fillStyle=lin(c,0,560,0,1400,[[0,'#ffdf98'],[.13,'#e79a40'],[.28,'#9c421e'],[.42,'#4c1a30'],[.6,'#171540'],[.78,'#070a22'],[1,'#02030d']]);c.fillRect(-120,420,1320,1100)}});cn.add(deepS);cn.show(de+.4).to(de+.42,{a:1},.62,'io');cn.exit(out,{y:'-=1150'},.42);
  [0,1,2,3].forEach(k=>{for(const d of[-1,1]){const q=rock(d,k),r0=0;q.set(-9,{y:150,x:d*(560+k*40)});q.show(de+.12).to(de+.14+(3-k)*.11,{x:0},.92,'soft').to(de+.14,{y:30+k*14},1.26,'sine').to(de+1.4,{y:-(18+k*22)},out-de-1.4,'sine');q.exit(out+(3-k)*.02,{y:'-=1250'},.42)}});
  // the ruler goes down between the walls and never finds the end
  const rl=S.paper(G.rrect(-48,-1500,96,1520,8),{x:540,y:0,z:16,order:23,color:'steel',to:'#8b9cb8',lift:30,thick:6,rough:.2,plies:0,rich:false,px:0,py:0,res:1.1,paint:c=>{c.fillStyle=lin(c,-48,0,48,0,[[0,'#8fa1bd'],[.12,'#f4f8fd'],[.3,'#d6e0ec'],[.62,'#a6b6cc'],[.9,'#e6edf6'],[1,'#8496b2']]);c.fillRect(-52,-1500,104,1530);c.fillStyle='#16213f';for(let i=0;i<78;i++){const y=6-i*19.2;c.fillRect(-48,y,i%10===0?60:i%5===0?44:26,i%5===0?4.4:2.8)}M.lines(c,[[[36,-1500],[36,10]]],{color:'#5f7396',w:2,a:.7});M.cut(c,G.rect(-52,-1500,104,1),{color:'steel',lift:0});
    c.fillStyle='rgba(120,60,20,.10)';c.fillRect(-52,-1500,104,1530)}});
  rl.set(-9,{y:560}).show(dp).to(dp,{y:1180},.8,'soft').to(dp+.8,{y:1440},un-dp-.55,'sine');rl.sway({rot:.5,period:4});rl.exit(out,{y:'-=1150'},.42);S.sfx(dp,'slide',.7);
  // night fills the gap from below, in front of the ruler
  const vl=S.dyn((c,t)=>{const v=vl.get('m',t);if(v<=0)return;c.fillStyle=lin(c,0,760,0,1200,[[0,'rgba(6,5,26,0)'],[.4,`rgba(6,6,28,${.55*v})`],[.74,`rgba(4,5,20,${.93*v})`],[1,`rgba(2,3,12,${v})`]]);c.fillRect(120,740,840,760)},{z:20,order:24,m:0});vl.to(de+.7,{m:1},.8,'sine');vl.exit(out,{y:'-=1150'},.42);
  // light falls in from the top with a little dust in it
  const bm=S.dyn((c,t)=>{const v=bm.get('m',t);if(v<=0)return;c.globalCompositeOperation='screen';c.save();c.translate(540,560);c.scale(1,1.5);c.fillStyle=rad(c,0,0,10,330,[[0,`rgba(255,232,170,${.62*v})`],[.4,`rgba(255,180,90,${.24*v})`],[1,'rgba(255,120,50,0)']]);c.fillRect(-340,0,680,340);c.restore();for(let i=0;i<26;i++){const a=fN(i*3.1)*170,y=600+((i*61+t*(14+i%5*5))%420),q=(1-(y-600)/420)*v;c.fillStyle=`rgba(255,236,180,${.75*q})`;c.beginPath();c.ellipse(540+a+10*Math.sin(t*.8+i),y,2.2+(i%3),1.6+(i%2),i,0,7);c.fill()}},{z:36,order:28,m:0});bm.to(de+.8,{m:1},.6,'sine');bm.exit(out,{m:0},.2);
  const gq=S.glow({x:540,y:1160,r:380,color:'#ffae3c',z:22,order:25,a:0});gq.to(un,{a:.85},.26,'out').to(un+.4,{a:.6},.5,'sine');gq.exit(out,{a:0,y:'-=900'},.3);
  const q=S.text('?',{x:540,y:1150,size:360,color:'yellow',z:48,order:40,lift:24}).from(un,{y:'-=230',a:0,rot:-16,s:.7},.5,'bounce');S.sfx(un+.18,'thud',.8);q.exit(out,{y:'-=1150'},.42)}

 // ================= the same molar from its neighbour's side, cut open. Facial left, lingual right. Cusps -354, neck -55, apex 341 =================
 const V={};
 {const CR='C-176 -76 -214 -104 -212 -146 C-210 -196 -190 -250 -170 -290 C-156 -322 -134 -342 -108 -343 C-74 -343 -48 -300 0 -288 C46 -300 74 -350 110 -352 C138 -352 160 -328 172 -294 C192 -244 206 -200 204 -158 C202 -110 172 -82 148 -55',CO='C-162 -84 -174 -110 -170 -146 C-168 -186 -152 -226 -140 -252 C-130 -272 -118 -282 -104 -281 C-78 -280 -46 -246 0 -236 C44 -246 78 -288 106 -290 C124 -289 134 -274 144 -254 C158 -222 166 -188 164 -156 C162 -118 158 -86 148 -55',RT='C160 10 158 104 134 188 C112 258 72 322 27 338 C10 343 -10 343 -27 338 C-72 322 -114 258 -136 188 C-160 104 -162 10 -150 -55Z';
  const re=(p,n)=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T=L[L.length-1],o=[];let j=1;for(let i=0;i<=n;i++){const d=T*i/n;while(j<p.length-1&&L[j]<d)j++;const k=clamp((d-L[j-1])/((L[j]-L[j-1])||1));o.push([lerp(p[j-1][0],p[j][0],k),lerp(p[j-1][1],p[j][1],k)])}return o};
  V.sil=G.svg('M-150 -55 '+CR+' '+RT);V.body=G.svg('M-150 -55 '+CO+' '+RT);const out=re(G.svg('M-150 -55 '+CR)[0],400),inn=re(G.svg('M-150 -55 '+CO)[0],400),pt=(a,u)=>{const q=clamp(u)*400,i=Math.min(399,Math.floor(q));return[lerp(a[i][0],a[i+1][0],q-i),lerp(a[i][1],a[i+1][1],q-i)]};
  V.at=(u,f)=>{const a=pt(inn,u),b=pt(out,u),q=3.2*Math.sin(f*4.2+u*24)*(1-f);return[lerp(a[0],b[0],f)+q,lerp(a[1],b[1],f)+q*.4]};
  V.scal=[...Array(401)].map((_,i)=>{const a=inn[i],b=out[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,h=-2.6*Math.abs(Math.sin(i/400*Math.PI*52))*clamp(L/20);return[a[0]+(b[0]-a[0])/L*h,a[1]+(b[1]-a[1])/L*h]});
  V.cap=[[...out,...[...V.scal].reverse()]];
  V.pulp=G.svg('M-92 -104 C-100 -136 -104 -164 -92 -190 C-76 -182 -62 -160 -40 -152 C-14 -146 16 -146 40 -153 C62 -162 76 -184 92 -196 C104 -168 100 -136 92 -104 C92 -70 96 -30 92 20 C88 110 66 220 34 322 C28 300 32 230 40 160 C46 100 50 40 44 -20 C40 -52 24 -64 0 -65 C-24 -64 -40 -52 -44 -20 C-50 40 -46 100 -40 160 C-32 230 -28 300 -34 322 C-66 220 -88 110 -92 20 C-96 -30 -92 -70 -92 -104Z');
  const pf=V.pulp[0].filter((_,i)=>i%2===0),bd=V.body[0],nz=noise1(91),F=grid((x,y)=>{if(!inside(x,y,bd))return-1;const d=dist(x,y,pf,true);return(inside(x,y,pf)?0:d)+2.6*nz(x/22+nz(y/30)*2)},-190,-310,190,352,5);
  V.ter=[7,16,27,39,52,66].map(l=>iso(F,l,{min:30,sm:2}));
  {const R=rng(29);V.tub=[];const near=(x,y)=>{let b=null,d=1e9;for(const q of pf){const e=Math.hypot(q[0]-x,q[1]-y);if(e<d){d=e;b=q}}return b},b=re([...bd,bd[0]],300);for(let i=0;i<300;i++){const p=b[i],q=near(p[0],p[1]+ (p[1]>-100?26:14)),m=[];for(let j=0;j<=8;j++){const t=j/8,s=Math.sin(t*Math.PI*2)*4.5;m.push([lerp(p[0],q[0],t)+s*.4,lerp(p[1],q[1],t)-s])}V.tub.push(m)}}
  // guttapercha fills both canals and the floor of the chamber
  V.gpL=G.svg('M-93 -40 C-94 -10 -93 0 -92 20 C-88 110 -66 220 -34 322 C-28 300 -32 230 -40 160 C-46 100 -50 40 -44 -20 C-43 -32 -40 -40 -36 -46 C-54 -36 -74 -36 -93 -40Z');V.gpR=V.gpL.map(p=>p.map(([x,y])=>[-x,y]));
  // jagged midline shared by crack, split and light
  const k=[[2,-400],[2,-288],[-10,-248],[9,-200],[-8,-146],[11,-104],[-9,-58],[8,-14],[-10,34],[9,86],[-7,136],[9,188],[-8,240],[6,292],[0,341],[0,420]],r=rng(21),m=[];k.forEach((p,i)=>{m.push(p);const q=k[i+1];if(q)for(let j=1;j<4;j++)m.push([lerp(p[0],q[0],j/4)+(r()-.5)*6,lerp(p[1],q[1],j/4)+(r()-.5)*4])});V.mid=m;
  V.midX=y=>{for(let i=1;i<m.length;i++)if(y<=m[i][1]){const a=m[i-1],b=m[i];return lerp(a[0],b[0],clamp((y-a[1])/((b[1]-a[1])||1)))}return 0};
  V.half=(sh,side)=>{const p=sh[0],n=p.length,s=p.map(q=>side*(q[0]-V.midX(q[1]))-.01),pv=i=>(i-1+n)%n,cr=(i,j)=>lerp(p[i][1],p[j][1],s[i]/(s[i]-s[j]));let i=p.findIndex((_,k)=>s[k]>0&&s[pv(k)]<=0);const yi=cr(pv(i),i),o=[];while(s[i]>0){o.push(p[i]);i=(i+1)%n}const yo=cr(pv(i),i),y0=Math.min(yi,yo),y1=Math.max(yi,yo),q=[[V.midX(y0),y0],...m.filter(v=>v[1]>y0+1&&v[1]<y1-1),[V.midX(y1),y1]];return[[...o,...(yo>yi?q.reverse():q)]]};
  // paint the cut tooth. en, de: colour ramps for enamel and dentin
  V.paint=(c,o={})=>{const en=o.en||IVR,de=o.de||ramp('#b98a4c','#cd9f5e','#deb676','#ecca92','#f3d9ab','#f8e6c4');
   trace(c,V.body);c.fillStyle=de(0);c.fill();V.ter.forEach((t,i)=>{if(!t.length)return;c.save();trace(c,V.body);c.clip();M.cut(c,t,{color:de((i+1)/6),lift:4,rim:.9,rough:.3,sh:.5,tex:.5});c.restore()});
   M.lines(c,V.tub,{color:o.tu||'#7a4c1e',w:1,a:.34});M.lines(c,V.tub.map(p=>p.map(([x,y])=>[x,y+1.3])),{color:'#fff4d4',w:.8,a:.22});
   if(!o.noPulp)M.hole(c,V.pulp,{color:o.gp?'#7a4a2c':o.pu||'#a5303a',to:o.gp?'#54301c':o.pu2||'#64141f',depth:9,rough:.5,lip:'rgba(255,226,200,.6)',paint:x=>{if(o.gp)return;for(const d of[-1,1]){M.vessels(x,{from:[d*42,300],dir:-90+d*7,len:330,w:10,color:'#e0665e',seed:5+d,depth:5,curl:.18,spread:.6});M.vessels(x,{from:[d*76,60],dir:-90,len:200,w:6,color:'#f09a90',seed:8+d,depth:4,curl:.3});M.vessels(x,{from:[d*56,240],dir:-90+d*4,len:340,w:4,color:'#f2cd6a',seed:12+d,depth:4,curl:.22,spread:.7})}}});
   if(o.gp)for(const q of[V.gpL,V.gpR])M.cut(c,q,{color:'#ff9a4a',to:'#d9612a',lift:5,rough:.3,rim:1.4,paint:x=>{for(let i=0;i<18;i++)M.lines(x,[[[q===V.gpL?-100:20,-40+i*20],[q===V.gpL?-20:100,-34+i*20]]],{color:'#8a3410',w:2,a:.18})}});
   c.save();trace(c,V.cap);c.clip('evenodd');rods(c,V.at,o.K||104,h=>en(h),{k:o.k||.52,band:o.band,ret:o.ret,skin:o.skin,base:o.base});c.restore();
   if(o.light)o.light(c)}}

 // jaw around the front view: thin plates at the crest, a wide shelf on the facial side
 const J={ridge:'M-176 60 C-172 34 -186 24 -204 44 C-262 128 -370 200 -470 280 C-590 380 -680 520 -760 700 L520 700 C430 560 346 330 292 236 C266 170 240 92 206 42 C190 24 174 34 172 60 C172 150 150 250 96 330 C60 372 -60 372 -98 330 C-152 250 -174 150 -176 60Z',
  gumL:'M-150 -78 C-168 -84 -186 -66 -200 -40 C-228 18 -292 88 -394 160 C-528 250 -660 370 -770 560 L-820 760 L-720 700 C-650 520 -590 380 -462 292 C-362 212 -256 136 -198 52 C-182 30 -166 28 -150 48Z',gumR:'M148 -76 C168 -82 186 -64 200 -36 C234 22 284 110 318 214 C352 310 420 460 560 720 L470 720 C400 560 340 380 288 268 C262 180 238 100 200 50 C184 28 166 28 148 46Z'};
 const front=(o={})=>{const g=S.group(o),h={g};const R1=o.res||1.5;
  h.bone=S.paper(J.ridge,{color:'bone',to:mix('bone','marrow',.45),lift:16,thick:5,res:1.15,plies:0,paint:c=>{const sh=G.svg(J.ridge);M.trabecle(c,sh,{seed:7,pitch:50,open:.8,keep:([x,y])=>{const cx=x<0?-190-(y-40)*.02:190+(y-40)*.02;return y>70&&dist(x,y,V.sil[0].filter((_,i)=>i%5===0),true)>40&&dist(x,y,sh[0].filter((_,i)=>i%4===0),true)>26}});
    const lam=G.offset(V.sil,17)[0].filter(q=>q[1]>46);M.lines(c,[lam],{color:'#fff3d2',w:11,a:.95,emboss:true});M.lines(c,[G.offset(V.sil,27)[0].filter(q=>q[1]>60)],{color:'#8a5a26',w:2.6,a:.5})}});
  const PS=G.offset(V.sil,15)[0].filter(q=>q[1]>8),pe=PS[PS.length-1][0]<0?-1:1;h.pdl=S.paper([[...PS,[pe*112,20],[pe*74,96],[0,150],[-pe*74,96],[-pe*112,20]]],{color:'#5a2430',to:'#3a1420',lift:0,thick:0,rim:0,shadow:0,rough:.6,rich:false,res:1.2,paint:c=>{const p=V.sil[0],q=G.offset(V.sil,17)[0],l=[];for(let i=0;i<p.length;i+=1)if(p[i][1]>14){const k=(i+3)%p.length;l.push([p[i],q[k]]);l.push([[lerp(p[i][0],p[k][0],.5),lerp(p[i][1],p[k][1],.5)],q[i]])}M.lines(c,l,{color:'#e3a08c',w:2,a:.72})}});
  h.gum=S.group();for(const d of[J.gumL,J.gumR]){const sh=G.svg(d);h.gum.add(S.paper(d,{color:'gum',to:mix('gum','pulp',.35),lift:14,thick:5,res:1.15,plies:0,paint:c=>{M.plies(c,sh,{n:3,step:11,color:'#e3909a',to:'#f4b4b6',lift:4});const r=rng(4);for(let i=0;i<240;i++){const x=-420+r()*800,y=-70+r()*420,q=1.4+r()*1.8;c.fillStyle='rgba(120,24,40,.24)';c.beginPath();c.ellipse(x,y,q*1.3,q,0,0,7);c.fill();c.fillStyle='rgba(255,236,230,.34)';c.beginPath();c.ellipse(x+.8,y+1.3,q,q*.6,0,0,7);c.fill()}M.vessels(c,{from:[d===J.gumL?-420:330,200],dir:d===J.gumL?-40:-110,len:150,w:5,color:'#a83c4c',seed:3,depth:4,a:.5,lift:1})}}))}
  g.add(h.bone,h.pdl,h.gum);return h};
 // one half of the cut tooth: -1 facial in lamp light, 1 lingual in the night
 const halfT=(d,o={})=>S.paper(V.half(V.sil,d),{color:'#e8c88c',edge:'#6a4320',lift:18,thick:6,rough:.4,plies:0,rich:false,px:0,py:0,res:1.6,...o,paint:c=>{V.paint(c,d<0?{en:h=>mix('#f0a93c','#fff0b4',h),de:ramp('#c56f20','#d9882f','#e9a346','#f4ba60','#fbcd7c','#ffdf9c'),band:'#b4500c',ret:'#a8480f',tu:'#7a3a0c',skin:'#fffbe6',base:'#7a2e08'}:{en:h=>mix('#8fa2c8','#eaf0fa',h),de:ramp('#5c5c78','#6d6c86','#807d92','#958f9c','#aaa1a6','#bcb2b0'),band:'#22335f',ret:'#2f4478',tu:'#2a2c4c',pu:'#7a2238',pu2:'#40101f',skin:'#ffffff',base:'#22305c'});
     // broken face along the gap
     M.lines(c,[V.mid.filter(p=>p[1]>-292&&p[1]<342).map(([x,y])=>[x+d*3,y])],{color:d<0?'#fff0c0':'#c9d6f0',w:4,a:.8})}});
 // steel wedge, edge at 0,0 pointing down
 const wedge=(o={})=>{const g=S.group(o);g.add(S.paper('M-34 -760 L34 -760 L34 -262 C34 -246 70 -240 70 -220 L70 -196 L9 -8 Q0 6 -9 -8 L-70 -196 L-70 -220 C-70 -240 -34 -246 -34 -262Z',{color:'steel',to:'#8b9cb8',lift:24,thick:7,rough:.2,plies:0,rich:false,res:1.5,paint:c=>{
   c.fillStyle=lin(c,-70,0,70,0,[[0,'#7387a6'],[.14,'#f7fbff'],[.3,'#c7d4e4'],[.5,'#8fa3c0'],[.8,'#4a5d82'],[1,'#a9bad4']]);c.fillRect(-80,-770,160,790);
   c.fillStyle='rgba(255,255,255,.62)';c.beginPath();c.moveTo(-70,-196);c.lineTo(-6,-196);c.lineTo(-2,4);c.lineTo(-9,-8);c.fill();c.fillStyle='rgba(18,30,64,.50)';c.beginPath();c.moveTo(-6,-196);c.lineTo(70,-196);c.lineTo(9,-8);c.lineTo(-2,4);c.fill();
   M.lines(c,[[[-70,-197],[70,-197]]],{color:'#22335c',w:4,a:.6,emboss:true});for(let i=0;i<20;i++)M.hole(c,G.rrect(-36,-760+i*22,72,9,3),{color:'#3a4a6c',depth:3,rough:0});M.cut(c,G.rect(-40,-292,80,16),{color:'gold',to:'gold2',lift:4,rough:0})}}));return g};

 // ================= b5. Wedge gently: two halves that move apart are a split tooth. =================
 let F5;
 {const T=B.b5.t0,ge=at('b5','gently'),iff=at('b5','If'),ha=at('b5','halves')-.05,se=at('b5','separate')-.06,sp=at('b5','split'),po=at('b5','poor')-.05,out=B.b6.t0-.32,X=540,Y=1156,K5=1.3;
  sec.exit(T-.08,{a:0},.2);secR.den.t1=T+.2;
  const h=F5=front({x:X,y:Y,s:K5,z:-14}),g=h.g;
  // the mouth behind: cheek on the left, tongue on the right, both close and dark
  const ck=G.svg('M-240 560 C-60 600 60 700 96 820 C130 940 70 1050 96 1180 C116 1290 60 1400 -40 1470 L-300 1480Z'),tn=G.svg('M1320 560 C1130 620 1000 720 976 850 C956 980 1010 1090 1000 1200 C996 1310 1060 1410 1160 1480 L1400 1480Z');
  for(const[sh,d,sd]of[[ck,-1,3],[tn,1,8]]){const q=S.paper(sh,{z:72,order:42,color:'#1c1028',to:'#0a0818',lift:50,thick:9,rough:1,rich:false,paint:c=>{M.plies(c,sh,{n:4,step:18,color:d<0?'#26122e':'#20163a',to:d<0?'#451c38':'#352350',lift:9});M.vessels(c,{from:d<0?[-60,1300]:[1130,1300],dir:d<0?-50:-130,len:220,w:9,color:d<0?'#8a3450':'#6a4a8a',seed:sd,depth:5,a:.5,lift:2});c.fillStyle=lin(c,d<0?110:960,0,d<0?-60:1130,0,[[0,'rgba(255,176,96,.12)'],[.3,'rgba(8,6,22,.2)'],[1,'rgba(4,4,16,.80)']]);c.fillRect(-300,540,1700,960)}});q.from(T-.3,{x:d*260},.6,'soft');q.sway({x:4,y:5,period:6+sd*.2});q.exit(out,{x:d*300},.32)}
  // hole left between the halves
  const PT=[[...[...Array(95)].map((_,i)=>{const x=-140+i*3,e=62*Math.exp(-Math.pow((x-4)/44,2));return[x,14+e+(i%2?-1:1)*(3+5*noise1(33)(i*.7))]}),...G.svg('M142 4 C152 90 146 140 130 188 C108 258 70 320 26 334 C10 340 -10 340 -26 334 C-70 320 -110 258 -132 188 C-148 140 -152 90 -140 6Z')[0]]],pit=S.paper(PT,{color:'#3a0d16',lift:0,thick:0,rim:1,shadow:0,rich:false,px:0,py:0,res:1.3,paint:c=>{M.plies(c,PT,{n:4,step:13,color:'#4a121c',to:'#0c0308',lift:0});M.lines(c,[...Array(26)].map((_,i)=>{const y=40+i*12;return[[-150,y],[-70,y+16],[0,y+20],[70,y+14],[150,y-2]]}),{color:'#c0525a',w:1.4,a:.22});M.lines(c,[...Array(60)].map((_,i)=>{const x=-90+i*3.1;return[[x,40+(i%5)*9],[x+4,86+(i%7)*12],[x-3,140+(i%4)*20]]}),{color:'#ff9a8a',w:1.8,a:.4,taper:.7});c.fillStyle=lin(c,0,60,0,240,[[0,'rgba(20,4,8,0)'],[1,'rgba(4,2,6,.9)']]);c.fillRect(-170,-10,340,370)}});
  const mk=(d)=>{const q=S.group({px:d*20,py:330}),fl=halfT(d);q.add(fl);q.sheet=fl;return q};
  const HL=mk(-1),HR=mk(1),crk=fissure(V.mid.filter(p=>p[1]>-287&&p[1]<250),13,7,{seed:9,tw:10,len:34,lip:'#f3d7a2',wall:'#5a2410',res:1.6});
  {const k=g.kids;g.kids=[];for(const q of[pit,HL,HR,crk])q.parent=null;const gm=h.gum;k.splice(k.indexOf(gm),1);g.kids=k;g.add(pit,HL,HR,crk);g.kids.push(gm)}
  // light on the facial half, dimmed when the outlook is poor
  const gl=S.glow({x:330,y:900,r:470,color:'gold',z:-40,a:.55});gl.from(T-.3,{a:0},.5);gl.to(po,{a:.12},.9);Object.assign(h,{HL,HR,crk,pit,gl,wd:null,X,Y,K5});
  const wd=wedge({x:X+3,y:560,z:24,s:1.05});
  g.show(T-.3);g.set(T-.31,{s:2.7,y:1330,a:0}).to(T-.3,{a:1},.16).to(T-.3,{s:K5,y:Y},.75,'soft');S.sfx(T-.3,'whoosh',.6);
  const gy=Y-288*K5;wd.set(-9,{y:120}).show(T-.16).to(T-.15,{y:gy-20},ge-T+.02,'out').to(ge-.12,{y:gy+2},.16,'in');S.sfx(ge+.03,'tap',.8);HL.to(ge+.03,{y:3},.06).to(ge+.09,{y:0},.2,'soft');HR.to(ge+.03,{y:3},.06).to(ge+.09,{y:0},.2,'soft');
  S.cam.to(T+.2,{s:1.045,y:-14},ge-T+.6,'sine');
  // pressure, a creak, then the halves give way
  wd.to(iff,{y:gy+9},.3,'sine');S.sfx(iff+.05,'tick',.6);crk.to(ha,{sx:1.5},.16,'out');HL.to(ha,{rot:-.6},.16,'out');HR.to(ha,{rot:.6},.16,'out');S.sfx(ha,'tick',.8);
  crk.to(se,{a:0},.05);HL.to(se,{rot:-5.4,x:-7},.9,'spring').to(sp,{rot:-6.4},.2,'out').to(sp+.2,{rot:-5.6},.5,'sine');HR.to(se,{rot:5.4,x:7},.9,'spring').to(sp,{rot:6.4},.2,'out').to(sp+.2,{rot:5.6},.5,'sine');
  wd.to(se,{y:gy+158},.5,'back').to(sp,{y:gy+176},.2,'out').to(sp+.2,{y:gy+164},.4,'sine');S.sfx(se,'snip',.9);S.sfx(se+.08,'thud',.7);S.sfx(sp,'tick',.5);S.cam.to(se,{s:1.075,y:-20},.14,'out').to(se+.14,{s:1.05,y:-12},.6,'soft');
  // crumbs of enamel
  {const r=rng(19);for(let i=0;i<11;i++){const q=S.paper(G.blob(0,0,5+r()*8,4+r()*6,{seed:i+2,amp:.4,lobes:4}),{x:X+(r()-.5)*30,y:gy+30+r()*60,z:30,color:i%2?'#fff0c4':'#d9e4f6',lift:8,thick:2,rough:.3});q.show(se+.02);const a=(-150+r()*120)*Math.PI/180,d=90+r()*150;q.to(se+.02,{x:'+='+Math.cos(a)*d*1.2,rot:r()*500-250},1,'out');q.to(se+.02,{y:'+='+Math.sin(a)*d*.8},.34,'out');q.to(se+.36,{y:'+=620'},.75,'in');q.t1=se+1.12}}
  // poor prognosis: the light goes down and the lingual half drops
  HR.to(po,{rot:11,y:26,x:22},.9,'io');HL.sheet.to(po,{shade:.42},.8);HR.sheet.to(po,{shade:.5},.8);S.sfx(po+.1,'drop',.7);
  wd.exit(out-.05,{y:80},.3)}

 // the root-filled molar: canals full of guttapercha, chamber and access closed, the crack still there
 V.core=G.svg('M-90 -106 C-98 -138 -102 -164 -92 -188 C-76 -180 -62 -160 -40 -152 L24 -148 L26 -300 C38 -318 66 -330 82 -326 L78 -182 C84 -187 88 -191 92 -194 C102 -168 98 -136 92 -104 C94 -80 95 -60 94 -42 C74 -36 54 -36 36 -46 C24 -60 12 -66 0 -66 C-12 -66 -24 -60 -36 -46 C-54 -36 -74 -36 -93 -42 C-94 -62 -92 -82 -90 -106Z');
 const LANT={en:h=>mix('#f3c46c','#fffdf0',h),de:ramp('#cf9145','#dda858','#ebbf75','#f6d597','#fde6b8','#fff2d4'),band:'#b46a1c',ret:'#a8641e',tu:'#7a4314',skin:'#ffffff',base:'#8a4a12'};
 const lantern=(o={})=>S.paper(V.sil,{color:'#f3d7a0',edge:'#6a3a12',lift:12,thick:5,rough:.3,plies:0,rich:false,px:0,py:0,...o,paint:c=>{V.paint(c,{gp:true,K:o.K||104,k:o.k||.52,...LANT});
   const m=V.mid.filter(q=>q[1]>-291&&q[1]<-140);M.lines(c,[m],{color:'#2a0d06',w:o.cw||9,a:.95,taper:.55});M.lines(c,[m.map(([x,y])=>[x+(o.cw||8)*.7,y])],{color:'#fffbe6',w:2,a:.8,taper:.5});
   M.cut(c,V.core,{color:'#fff4d6',to:'#f0cd8c',lift:4,rough:.3,rim:1.2,paint:x=>M.plies(x,V.core,{n:2,step:9,color:'#fff0c8',to:'#fffbea',lift:2})});
   for(const q of[V.gpL,V.gpR])M.cut(c,q,{color:'#ff7d2c',to:'#c9430f',lift:5,rough:.3,rim:1.6,paint:x=>M.lines(x,[...Array(16)].map((_,i)=>[[-100,-30+i*22],[100,-22+i*22]]),{color:'#7a2406',w:2.4,a:.22})});
   wash(c,V.sil,'source-atop',rad(c,-60,-150,10,420,[[0,'rgba(255,255,240,.34)'],[.4,'rgba(255,226,140,.06)'],[1,'rgba(150,60,8,.36)']]))}});

 // ================= b6. Cracked, not hopeless: ten lanterns on dark water, eight still burn. =================
 {const T=B.b6.t0,mn=at('b6','mean')-.08,ho=at('b6','hopeless'),ma=at('b6','meta-analysis')-.3,ab=at('b6','about')-.05,ei=at('b6','eight')-.05,te=at('b6','ten')-.05,rf=at('b6','root-filled')-.05,su=at('b6','survived')-.04,yr=at('b6','four')-.05,ce=at('b6','very')-.12,lo=at('b6','low'),out=B.b7.t0-.3,h=F5,g=h.g;
  // the halves come back together, the crack stays, the canals fill and the light rises through the whole tooth
  for(const[q,d]of[[h.HL,-1],[h.HR,1]]){q.to(T-.12,{rot:0,x:0,y:0},.3,'in');q.sheet.to(T-.1,{shade:.2},.3);q.to(T+.18,{rot:d*-.5},.05).to(T+.23,{rot:0},.25,'soft')}S.sfx(T+.16,'tap',.9);h.crk.set(T+.1,{sx:.62}).to(T+.16,{a:1},.08);
  h.gl.to(T,{a:.34},.4).to(mn,{a:.7,x:540,y:960},.6,'soft');S.cam.to(T-.1,{s:1.02,y:0},.5,'io').to(ma,{s:1},.6,'io');
  const LT=lantern({res:1.7,dir:'up',wipe:0});g.add(LT);{const k=g.kids;k.splice(k.indexOf(h.gum),0,k.pop())}LT.set(-9,{wipe:0}).to(mn,{wipe:1},ho-mn+.22,'io');S.sfx(mn,'slide',.7);S.sfx(ho+.1,'pop',.5);
  LT.to(ho+.05,{s:1.03},.12,'out').to(ho+.17,{s:1},.4,'soft');
  // water: far to near. Each row is one group: halo, lanterns, the wave in front of them, the light on it
  const WL=[1000,1136,1310],SK=[.205,.3,.44],XS=[[236,538,838],[112,384,692,972],[244,540,852]],LOST=[[],[1],[2]],far=ramp('#2f4f94','#1c3a7a','#102252');
  const night=S.dyn((c,t)=>{const v=night.get('m',t);if(v<=0)return;c.fillStyle=lin(c,0,560,0,1420,[[0,`rgba(7,11,34,${.62*v})`],[.45,`rgba(12,22,62,${.5*v})`],[1,`rgba(6,10,30,${.8*v})`]]);c.fillRect(-200,520,1500,940)},{z:-250,m:0});night.to(ma,{m:1},.7);night.exit(out,{m:0},.3);
  // far shore: a ridge of cusps
  const shore=(y,h1,sd,col,ply)=>{const f=noise1(sd),p=[];for(let x=-160;x<=1240;x+=10)p.push([x,y-h1*(.35+.65*Math.pow(Math.abs(Math.sin(x/118+sd)),.7))-9*f(x/40)]);const sh=[[...p,[1240,1130],[-160,1130]]];return S.paper(sh,{z:-200+sd,color:col,to:mix(col,'#0a1230',.6),lift:16,thick:4,rough:.8,rich:false,px:0,py:0,res:.8,paint:c=>{M.plies(c,sh,{n:3,step:13,color:ply,to:mix(ply,'#8fb0ea',.25),lift:4});c.fillStyle=lin(c,0,y-h1,0,y+30,[[0,'rgba(120,160,240,.10)'],[1,'rgba(6,10,32,.55)']]);c.fillRect(-160,y-200,1400,500)}})};
  for(const[q,d]of[[shore(1018,142,1,'#1d3066','#233a76'),0],[shore(1022,82,7,'#152452','#1a2c60'),.06]]){q.from(ma+.04+d,{y:'+=360',a:0},.7,'soft');q.exit(out,{y:'+=300',a:0},.34)}
  const rows=[],lit=[],small=[];
  const halo1=(c,t,o,sc)=>{const v=o.k.get('m',t);if(v<=0)return;c.globalCompositeOperation='screen';const y=o.y-30*sc,R=330*sc/.44*(.95+.05*Math.sin(t*2.3+o.ph));c.fillStyle=rad(c,o.x,y,10,R,[[0,`rgba(255,196,96,${.62*v})`],[.3,`rgba(255,150,46,${.30*v})`],[.62,`rgba(255,110,24,${.08*v})`],[1,'rgba(255,100,20,0)']]);c.fillRect(o.x-R,y-R,2*R,2*R)};
  WL.forEach((wl,j)=>{const G0=S.group({z:[-120,-60,-8][j]}),sc=SK[j],n=XS[j].length,L=XS[j].map((x,i)=>{const o={x,y:wl+26*sc/.3-341*sc,m:0,hero:j===2&&i===1,lost:LOST[j].includes(i),ph:i*1.7+j*2.3};o.k=S.group({m:0});return o});rows.push(G0);
   const f=noise1(50+j),edge=o=>{const p=[];for(let x=-200;x<=1280;x+=9)p.push([x,wl+o+(5+j*3)*Math.sin(x/(70+j*34)+j*2)+(3+j*2)*f(x/30)]);return[[...p,[1280,1470],[-200,1470]]]},A=far(j/2);
   const halo=S.dyn((c,t)=>{for(const o of L)if(!o.hero)halo1(c,t,o,sc)});
   const ply=S.paper(edge(0),{color:A,to:mix(A,'#070d26',.72),lift:18,thick:5,rough:.5,rich:false,px:0,py:0,res:.85,paint:c=>{for(let i=1;i<=4;i++)M.cut(c,edge(i*(18+j*9)+i*i*3),{color:mix(A,'#0a1434',.16*i),lift:5,rough:.6,rim:.9,sh:.5});
     const l=[];const r=rng(60+j);for(let i=0;i<70;i++){const y=wl+14+r()*(1440-wl),x=-160+r()*1400,w=30+r()*110,p=[];for(let k=0;k<=6;k++)p.push([x+w*k/6,y+Math.sin(k/6*Math.PI)*-4]);l.push(p)}M.lines(c,l,{color:'#9dbcf2',w:1.6,a:.26,taper:.5})}});
   // glitter path under every light: paper slivers that widen and close
   const gl=S.dyn((c,t)=>{c.globalCompositeOperation='screen';for(const o of L){const v=o.k.get('m',t);if(v<=0)continue;for(let k=0;k<9;k++){const q=k/9,y=wl+(16+k*24)*sc/.36+(j*6),w=(96-52*q)*sc/.36*(.72+.28*Math.sin(t*3.1+k*1.9+o.ph)),x=o.x+Math.sin(t*1.7+k*2.1+o.ph)*9*sc/.36,hh=(8-3*q)*sc/.36;c.fillStyle=`rgba(255,${200-Math.round(60*q)},${110-Math.round(60*q)},${(.80-.6*q)*v})`;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y-hh,x+w,y);c.quadraticCurveTo(x,y+hh,x-w,y);c.fill()}}});
   G0.add(halo);for(const[i,o]of L.entries()){G0.add(o.k);if(!o.hero){const q=lantern({x:o.x,y:o.y,s:sc,res:.8,K:62,k:.9,cw:11});small.push(q);o.k.add(q);o.sp=q;q.set(-9,{shade:.62});q.sway({rot:1.6,y:3,period:3.6+i*.4+j*.3,phase:i*.3})}lit.push(o)}
   G0.add(ply,gl);G0.from(ma+.02+.09*j,{y:'+=700'},.72,'soft');G0.exit(out+.05*(2-j),{y:'+=640'},.36)});
  share(small);S.sfx(ma,'whoosh',.8);
  // the hero shrinks into the near row; its jaw sinks out of sight
  for(const q of[h.g.kids[0],h.pdl,h.gum,h.pit])q.to(ma-.1,{y:'+=260',a:0},.42,'in');for(const q of[h.HL,h.HR,h.crk])q.set(mn+1,{a:0});
  const HO=lit.find(o=>o.hero);g.order=-9;const hh0=S.dyn((c,t)=>halo1(c,t,HO,SK[2]),{z:-16,order:-10});hh0.exit(out,{a:0},.15);g.to(ma-.08,{x:HO.x,y:HO.y,s:SK[2]},.72,'io');g.to(out-.02,{x:540,y:1500,s:3.6},.34,'in').to(out+.2,{a:0},.12,'lin');g.t1=out+.34;h.gl.to(ma,{a:0},.4);h.gl.t1=ma+.5;HO.k.to(ma+.2,{m:1},.5);
  LT.sway({rot:1.4,y:4,period:4.1});
  // lights go on one by one while the number counts: eight
  const on=[4,3,0,5,1,6,2,7,8,9].map(i=>lit[i]),ls=lit.filter(o=>!o.hero&&!o.lost);let nlit=1;const ct=S.counter({x:392,y:722,size:214,color:'yellow',z:12,lift:16,from:1});ct.show(ab-.3);ct.from(ab-.3,{y:'-=40',a:0},.3);
  ls.forEach((o,i)=>{const t=lerp(ab-.18,ei+.02,i/(ls.length-1));o.k.to(t,{m:1},.22,'out');o.sp.to(t,{shade:0},.2);ct.to(t,{v:++nlit},.05,'lin');if(i%2===0)S.sfx(t,'tick',.5)});if(nlit!==8)throw Error('lit '+nlit);ct.to(ei+.06,{s:1.12},.14,'out').to(ei+.2,{s:1},.35,'soft');S.sfx(ei,'pop',.6);
  const tx=[S.text('in 10',{x:646,y:738,size:150,color:'enamel',z:12,lift:12}).from(te-.12,{x:'+=60',a:0},.32,'soft')],L1='root-filled,',L2='4 to 5 years',z1=46,w1=measure(L1,z1,700),w2=measure(L2,z1,700),gp=-2,X0=540-(w1+gp+w2)/2;
  tx.push(S.text(L1,{x:X0+w1/2,y:838,size:z1,weight:700,color:'pale',z:12,lift:8}).from(rf,{y:'+=26',a:0},.3),S.text(L2,{x:X0+w1+gp+w2/2,y:838,size:z1,weight:700,color:'pale',z:12,lift:8}).from(yr,{y:'+=26',a:0},.3));
  for(const q of[ct,...tx])q.exit(out,{a:0,y:'-=60'},.25);
  // two go out and go under
  lit.filter(o=>o.lost).forEach((o,i)=>{const t=su+i*.22,sc=o.sp.get('s',0);o.sp.to(t-.05,{rot:i?16:-14},.4,'out');o.sp.to(t+.05,{y:'+='+Math.round(720*sc),shade:.9},.95,'in');S.sfx(t+.3,'drop',.7)});
  const rp=S.dyn((c,t)=>{for(const[i,o]of lit.filter(q=>q.lost).entries()){const j=i?2:1,u=t-(su+i*.22+.35);if(u<0)continue;for(let k=0;k<3;k++){const q=clamp((u-k*.22)/1.9);if(q<=0||q>=1)continue;c.strokeStyle=`rgba(190,214,255,${.6*(1-q)})`;c.lineWidth=(4-2*q)*SK[j]/.36;c.beginPath();c.ellipse(o.x,WL[j]+10,(40+190*q)*SK[j]/.36,(8+34*q)*SK[j]/.36,0,0,7);c.stroke()}}},{z:-6});rp.show(su);rp.exit(out,{a:0},.2);
  // K-files stand in the foreground like reeds
  const reed=(x,hh,rot,sd)=>{const sh=G.add(G.svg(`M-3 0 L-9 ${-hh+150} L9 ${-hh+150} L3 0Z`),G.rrect(-21,-hh,42,128,17),G.rrect(-15,-hh+140,30,14,5)),q=S.paper([G.svg(`M-4 0 L-9 ${-hh+120} L9 ${-hh+120} L4 0Z`)[0]],{x,y:1450,rot,z:74,order:43,color:'#0b1330',to:'#060a1c',lift:26,thick:4,rough:.3,plies:0,rich:false,px:0,py:0,paint:c=>{M.lines(c,[...Array(Math.floor((hh-160)/17))].map((_,i)=>[[-9,-i*17-20],[9,-i*17-32]]),{color:'#4a639c',w:3,a:.6})}}),k=S.paper(G.rrect(-23,-hh,46,132,18),{x,y:1450,rot,z:74,order:43,color:'#131f48',to:'#080d24',lift:26,thick:5,rough:.3,plies:0,rich:false,px:0,py:0,paint:c=>{for(let i=0;i<6;i++)M.hole(c,G.rrect(-30,-hh+22+i*16,60,6,3),{color:'#050816',depth:3,rough:0,lip:'rgba(140,170,240,.4)'});c.fillStyle=x<540?lin(c,23,0,2,0,[[0,'rgba(255,190,100,.42)'],[1,'rgba(255,190,100,0)']]):lin(c,-23,0,-2,0,[[0,'rgba(255,190,100,.42)'],[1,'rgba(255,190,100,0)']]);c.fillRect(-30,-hh,60,140)}}),st=S.paper(G.rrect(-16,-hh+142,32,13,5),{x,y:1450,rot,z:74,order:43,color:'#1b2a5c',lift:10,thick:3,rough:.2,plies:0,rich:false,px:0,py:0});
   for(const p of[q,k,st]){p.from(ma+.18+sd*.05,{y:'+=560'},.7,'soft');p.sway({rot:1.1,period:4.4+sd*.3,phase:sd*.21});p.exit(out,{y:'+=600'},.34)}};
  reed(34,520,-5,0);reed(92,372,3,1);reed(1050,560,5,2);reed(1000,396,-3,3);
  // very low certainty: mist drifts over the lights
  const mist=(y,hh,sd,a,z)=>{const f=noise1(sd),p=[],b=[];for(let x=-900;x<=1980;x+=24){const e=clamp((x+900)/500)*clamp((1980-x)/500);p.push([x,y-hh*e*(.7+.3*Math.sin(x/170+sd))-16*f(x/70)*e]);b.unshift([x,y+hh*.62*e*(.75+.25*Math.sin(x/210+sd*2))+14*f(x/60+9)*e])}const sh=[[...p,...b]];return S.paper(sh,{z,color:a>.9?'#eef3fb':'#c4d0e6',to:a>.9?'#bccbe6':'#93a6cc',lift:a>.9?26:14,thick:2,rough:1,rich:false,px:0,py:0,res:.6,a,paint:c=>{M.plies(c,sh,{n:3,step:24,color:'#cfd9ec',to:'#eef3fb',lift:4})}})};
  for(const[q,d,t]of[[mist(1016,64,3,.52,2),1,ce-.1],[mist(1216,104,8,.96,20),-1,ce+.1]]){q.from(t,{x:d*1900,a:0},1.05,'out');q.sway({x:26,period:9});q.exit(out,{x:d*-1500,a:0},.36)}S.sfx(ce-.1,'whoosh',.5);
  const ci=S.text('95% CI 68 to 91%',{x:540,y:1212,size:58,weight:700,color:'night',z:24,lift:0}).from(ce+.42,{a:0,y:'+=20'},.35);ci.exit(out,{a:0},.2)}

 // ---------- periodontal probe, 3-6-9-12 mm bands; tip at 0,0 pointing down; mm = pixels per millimetre ----------
 const probe=(o={})=>{const{mm=62,len=704,w0=13,w1=20,grip=0,...q}=o,W=y=>lerp(w0,w1,clamp(y/(12*mm))),H=w1*2.1,L2=len+grip,rt=grip?[[W(len),-len],[w1*1.7,-len-8],[w1*1.7,-len-26],[w1*1.2,-len-32],[H,-len-54],[H,-L2+H],[H*.8,-L2+H*.4],[H*.4,-L2+4],[0,-L2]]:[[W(len),-len]];return S.paper([[...[0,1,2,3,4,5,6].map(i=>{const a=Math.PI*(i/6);return[Math.cos(a)*w0,-w0+Math.sin(a)*w0]}).map(([x,y])=>[x,Math.min(0,y+0)]),...rt.map(([x,y])=>[-x,y]),...[...rt].reverse()]],{color:'steel',to:'#8b9cb8',lift:20,thick:4,rough:.15,plies:0,rich:false,px:0,py:0,...q,paint:c=>{
   const X=W(len)+4;c.fillStyle=lin(c,-w1,0,w1,0,[[0,'#5f7396'],[.16,'#f7fbff'],[.34,'#dbe5f1'],[.55,'#93a7c4'],[.86,'#4a5d82'],[1,'#a9bad4']]);c.fillRect(-X,-len-4,2*X,len+10);
   for(const[a,b]of[[3,6],[9,12]]){c.fillStyle=lin(c,-w1,0,w1,0,[[0,'#05070f'],[.18,'#5d6d94'],[.34,'#1d2540'],[.6,'#0a0e1e'],[1,'#2a3658']]);c.fillRect(-X,-b*mm,2*X,(b-a)*mm)}
   for(let i=1;i<len/mm;i++){c.fillStyle=i%3?'rgba(16,24,50,.34)':'rgba(240,206,120,.95)';c.fillRect(-X,-i*mm-(i%3?1:2),2*X,i%3?2:4)}
   if(grip){c.fillStyle=lin(c,-H,0,H,0,[[0,'#4a5d82'],[.16,'#f7fbff'],[.36,'#c7d4e4'],[.6,'#8296b6'],[.88,'#3f5078'],[1,'#a9bad4']]);c.fillRect(-H-4,-L2-4,2*H+8,grip-28);c.fillStyle=lin(c,-w1*1.7,0,w1*1.7,0,[[0,'#8a5a14'],[.25,'#fff0b8'],[.5,'#e2a93a'],[1,'#7a4c10']]);c.fillRect(-w1*1.7-2,-len-28,w1*3.4+4,22);const kn=[];for(let i=0;i<(grip-70)/9;i++){const y=-len-64-i*9;kn.push([[-H,y],[H,y-14]],[[-H,y-14],[H,y]])}M.lines(c,kn,{color:'#16213f',w:1.8,a:.42})}}})};

 // ================= b7. The pocket under the crack, very close; then it is the slide a hall full of endodontists votes on. =================
 {const T=B.b7.t0,dp=at('b7','deep')-.06,pk=at('b7','pocket')-.04,mo=at('b7','most')-.2,en=at('b7','endodontists'),an=at('b7','answering'),ch=at('b7','chose')-.12,ex=at('b7','extraction')-.02,out=B.b8.t0-.32,MM=62,GM=-104;
  const P=S.group({x:540,y:980,z:-20}),RX=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],box=(sh,o)=>S.paper(sh,{px:0,py:0,plies:0,rich:false,rough:.3,res:1.05,...o});
  // crack down the middle of the picture
  const r=rng(77),k=[[4,-440],[-8,-380],[12,-318],[-10,-262],[8,-206],[-9,-150],[7,-98],[-8,-44],[9,14],[-7,72],[8,130],[-6,190],[6,250],[0,320]],cm=[];k.forEach((p,i)=>{cm.push(p);const q=k[i+1];if(q)for(let j=1;j<4;j++)cm.push([lerp(p[0],q[0],j/4)+(r()-.5)*6,lerp(p[1],q[1],j/4)+(r()-.5)*4])});
  const cej=x=>-168+92*Math.pow(x/600,2)+5*Math.sin(x/37),n1=noise1(71),n2=noise1(72);
  const F=grid((x,y)=>{const d=(cej(x)-y)/250;if(d<=0)return-1;return Math.sin(Math.min(1,d)*Math.PI/2)*.8-Math.pow(Math.abs(x+30)/760,2.2)*.62+.035*n1(x/90+n2(y/80)*1.4)+.03*n2(y/46)},-640,-480,640,-40,10),lv=[...Array(9)].map((_,i)=>iso(F,lerp(.03,.76,i/8),{min:60,sm:3}));
  const LS=[[...cm,[-640,320],[-640,-440]]],RS=[[...cm,[640,320],[640,-440]]];
  const tooth=box(G.rrect(-600,-436,1200,876,10),{color:'#7a4a22',lift:10,thick:4,paint:c=>{for(const[cl,pal,rt]of[[LS,LITP,ramp('#7a3a10','#b56a24','#d98f3c')],[RS,DARKP,ramp('#0c1430','#1a2750','#2b3d70')]]){c.save();trace(c,cl);c.clip();
     c.fillStyle=lin(c,0,-160,0,320,[[0,rt(1)],[.4,rt(.5)],[1,rt(0)]]);c.fillRect(-640,-440,1280,900);
     // root surface: long fibres, a few growth lines
     const R=rng(31),l=[];for(let i=0;i<170;i++){const x=-600+i*7.1+R()*5;l.push([[x,-190],[x+R()*8-4,-60],[x+R()*12-6,90],[x+R()*10-5,330]])}M.lines(c,l,{color:cl===LS?'#5a2408':'#8fb0ea',w:1.8,a:.26});
     lv.forEach((sh,i)=>sh.length&&M.cut(c,sh,{color:pal(.16+i/8*.80),lift:8,rim:1.1,rough:.6,sh:.55}));
     const pk0=[];for(let i=0;i<54;i++){const y=-436+i*6.4,p=[];for(let j=0;j<=24;j++){const x=-600+j*50;p.push([x,y+Math.pow(x/600,2)*58+n1(x/70+i)*2])}pk0.push(p.filter(q=>q[1]<cej(q[0])-10))}M.lines(c,pk0.filter(p=>p.length>2),{color:cl===LS?'#a8480f':'#9dbcf2',w:1.4,a:.2});c.restore()}
    wash(c,LS,'source-atop',rad(c,-600,-240,40,820,[[0,'rgba(255,246,196,.8)'],[.32,'rgba(255,206,96,.24)'],[1,'rgba(120,30,4,.36)']]));wash(c,RS,'source-atop',lin(c,0,0,170,0,[[0,'rgba(2,4,14,.72)'],[1,'rgba(2,4,14,0)']]))}});
  const cr=fissure(cm,24,19,{seed:33,tw:9,len:46,res:1.1});
  // pocket walls: attachment still holds on both sides, only the strip under the crack is lost
  const slot=y=>y<30?lerp(62,55,clamp((y-GM)/134)):y<250?lerp(55,36,(y-30)/220):36*Math.sqrt(Math.max(0,1-Math.pow((y-250)/44,2))),nS=noise1(81),nT=noise1(82);
  const eg=(d,y0,y1,n)=>[...Array(n+1)].map((_,i)=>{const y=lerp(y0,y1,i/n);return[d*slot(y)+3.4*nS(y/17+d*9)*clamp((290-y)/60),y]});
  const deep=box([[...eg(-1,GM-8,293,40),...eg(1,GM-8,293,40).reverse()]],{color:'#2a0508',lift:0,thick:0,rim:0,shadow:0,a:.0,paint:c=>{c.fillStyle=lin(c,0,GM,0,293,[[0,'rgba(120,20,24,.10)'],[.5,'rgba(50,6,14,.40)'],[1,'rgba(14,2,8,.94)']]);c.fillRect(-90,GM-10,180,420);c.fillStyle=lin(c,-66,0,66,0,[[0,'rgba(150,18,30,.95)'],[.24,'rgba(130,14,26,.35)'],[.5,'rgba(90,10,20,0)'],[.76,'rgba(110,14,34,.35)'],[1,'rgba(110,14,34,.95)']]);c.fillRect(-90,GM-10,180,420);c.globalCompositeOperation='destination-out';c.fillStyle=lin(c,0,GM-10,0,GM+64,[[0,'rgba(0,0,0,1)'],[1,'rgba(0,0,0,0)']]);c.fillRect(-90,GM-12,180,76);c.globalCompositeOperation='source-atop'}});
  const att=d=>{const sh=[[...eg(d,GM+2,40,16),[d*236,34],[d*236,GM-2]]];return box(sh,{color:'#e79aa0',to:'#c9616c',lift:10,thick:4,paint:c=>{const R=rng(5),l=[];for(let i=0;i<34;i++){const y=GM+i*4.3,x0=d*60,p=[];for(let j=0;j<=5;j++)p.push([lerp(x0,d*236,j/5),y+j*(3+R()*3)-6*Math.sin(j)]);l.push(p)}M.lines(c,l,{color:'#fff0e4',w:2.4,a:.55});M.lines(c,l.map(p=>p.map(([x,y])=>[x,y+2.4])),{color:'#8a2438',w:1.6,a:.4});c.fillStyle=lin(c,d*56,0,d*120,0,[[0,'rgba(150,16,30,.62)'],[1,'rgba(150,16,30,0)']]);c.fillRect(-240,GM-10,480,160)}})},aL=att(-1),aR=att(1);
  const crest=(d)=>[...Array(13)].map((_,i)=>[d*lerp(56,600,i/12),36-34*Math.pow(i/12,.5)+4*nT(i*.9+d*5)]),bSh=[[...crest(-1).reverse(),...eg(-1,40,293,34),...eg(1,40,293,34).reverse(),...crest(1),[600,440],[-600,440]]];
  const bone=box(bSh,{color:'bone',to:mix('bone','marrow',.5),lift:16,thick:6,paint:c=>{M.trabecle(c,bSh,{seed:12,pitch:74,open:.84,keep:([x,y])=>y>74&&Math.abs(x)>slot(y)+44&&y<430});const cx=[...crest(-1).reverse(),...eg(-1,40,293,30),...eg(1,40,293,30).reverse(),...crest(1)];M.lines(c,[cx.map(([x,y])=>[x,y+7])],{color:'#fff4d6',w:15,a:.95,emboss:true});M.lines(c,[cx.map(([x,y])=>[x+(Math.abs(x)<70?Math.sign(x)*22:0),y+19])],{color:'#8a5a26',w:3,a:.5});c.fillStyle=lin(c,-600,0,600,0,[[0,'rgba(255,180,80,.22)'],[.5,'rgba(60,20,20,.10)'],[1,'rgba(10,16,60,.55)']]);c.fillRect(-600,-20,1200,470)}});
  const wx=y=>lerp(226,176,clamp((y-GM)/330)),win=d=>[...Array(15)].map((_,i)=>{const y=lerp(GM-4,250,i/14);return[d*(wx(y)+6*nT(y/40+d*3)),y]}),rim=(d)=>[...Array(12)].map((_,i)=>{const u=i/11;return[d*lerp(226,600,u),GM-4-26*Math.sin(u*Math.PI*.8)+84*u*u]}),gSh=[[...rim(-1).reverse(),...win(-1),[-150,320],[-70,362],[0,372],[70,362],[150,320],...win(1).reverse(),...rim(1),[600,440],[-600,440]]];
  const gum=box(gSh,{color:'gum',to:mix('gum','pulp',.4),lift:24,thick:8,paint:c=>{M.plies(c,gSh,{n:4,step:20,color:'#d9808a',to:'#f6bcbc',lift:7});const R=rng(8);for(let i=0;i<520;i++){const x=-600+R()*1200,y=-110+R()*540,q=2.4+R()*2.6;c.fillStyle='rgba(120,24,40,.24)';c.beginPath();c.ellipse(x,y,q*1.4,q,0,0,7);c.fill();c.fillStyle='rgba(255,236,230,.34)';c.beginPath();c.ellipse(x+1.2,y+1.8,q,q*.6,0,0,7);c.fill()}M.vessels(c,{from:[-560,260],dir:-24,len:260,w:10,color:'#a83c4c',seed:3,depth:5,a:.55,lift:2});M.vessels(c,{from:[570,300],dir:-160,len:270,w:10,color:'#8a3454',seed:6,depth:5,a:.55,lift:2});c.fillStyle=lin(c,-600,0,600,0,[[0,'rgba(255,190,90,.30)'],[.4,'rgba(120,20,20,.02)'],[.62,'rgba(20,10,50,.34)'],[1,'rgba(8,12,44,.72)']]);c.fillRect(-600,-160,1200,620)}});
  const pr=probe({mm:MM,len:704,res:1.3,x:17,y:GM+6*MM,rot:1.2});
  // depth scale, one tick for every millimetre passed
  const sc=S.dyn((c,t)=>{const v=(pr.get('y',t)-GM)/MM,X=92;if(v<=.05)return;c.lineCap='round';for(const[col,dx,dy]of[['rgba(6,8,24,.55)',3,4],['#ffd55e',0,0]]){c.strokeStyle=col;c.lineWidth=6;line(c,[[X+dx,GM+dy],[X+dx,GM+Math.min(6,v)*MM+dy]]);for(let i=0;i<=6;i++)if(v>=i-.02){c.lineWidth=i%3?5:7;line(c,[[X+dx,GM+i*MM+dy],[X+(i%3?22:38)+dx,GM+i*MM+dy]])}}});
  const t6=S.text('6 mm',{x:318,y:GM+6*MM-52,size:128,color:'yellow',lift:16});
  // the same place with nothing lost: fibres and bone run straight across under the crack
  const HB=[[...[...Array(25)].map((_,i)=>{const x=-262+i*21.8;return[x,34+3*nT(i*.5+3)]}),[262,392],[-262,392]]],HF=[[...[...Array(25)].map((_,i)=>[-262+i*21.8,GM-3+1.5*nT(i*.7)]),...[...Array(25)].map((_,i)=>[262-i*21.8,33+2*nT(i*.6+9)])]];
  const heal=box([[[-262,GM-3],[262,GM-3],[262,392],[-262,392]]],{color:'bone',to:mix('bone','marrow',.5),lift:0,shadow:0,thick:0,rim:0,a:0,paint:c=>{M.cut(c,HB,{color:'bone',to:mix('bone','marrow',.5),lift:0,rim:0,sh:0});M.trabecle(c,HB,{seed:12,pitch:74,open:.84,keep:([x,y])=>y>78});M.lines(c,[HB[0].slice(0,25).map(([x,y])=>[x,y+7])],{color:'#fff4d6',w:15,a:.95,emboss:true});M.lines(c,[HB[0].slice(0,25).map(([x,y])=>[x,y+19])],{color:'#8a5a26',w:3,a:.5});
    M.cut(c,HF,{color:'#e79aa0',to:'#c9616c',lift:12,sh:1,rough:.5});const R=rng(5),l=[...Array(33)].map((_,i)=>{const y=GM+2+i*4.1,p=[];for(let j=0;j<=16;j++)p.push([lerp(-262,262,j/16),y+4.5*Math.sin(j*.9+i*.22)+R()*2.4+5*Math.sin(j/16*Math.PI)]);return p});c.save();trace(c,HF);c.clip();M.lines(c,l,{color:'#fff0e4',w:2.4,a:.55});M.lines(c,l.map(p=>p.map(([x,y])=>[x,y+2.4])),{color:'#8a2438',w:1.6,a:.4});c.restore();
    c.fillStyle=lin(c,-600,0,600,0,[[0,'rgba(255,180,80,.22)'],[.5,'rgba(60,20,20,.10)'],[1,'rgba(10,16,60,.55)']]);c.fillRect(-280,GM-10,560,520)}});
  P.add(tooth,cr,deep,bone,aL,aR,heal,pr,gum,sc,t6);
  P.set(-9,{s:1.3,a:0}).to(T-.24,{a:1},.12,'lin').to(T-.24,{s:1.03},.6,'soft');P.show(T-.25);
  pr.set(-9,{y:-470}).to(T-.02,{y:GM+.4*MM},dp-T-.06,'soft').to(dp,{y:GM+3*MM},.13,'io').to(pk+.02,{y:GM+6*MM+10},.17,'in').to(pk+.19,{y:GM+6*MM},.2,'soft');deep.to(dp,{a:1},.3);for(const[q,d]of[[aL,-1],[aR,1]])q.set(-9,{x:-d*24}).to(dp,{x:0},.4,'back');
  t6.from(pk+.12,{s:.4,a:0},.3,'back');S.sfx(T-.2,'whoosh',.6);S.sfx(dp,'tick',.6);S.sfx(dp+.12,'tick',.6);S.sfx(pk+.16,'thud',.7);
  pr.to(mo,{y:-500},.4,'in');t6.to(mo,{a:0},.2);heal.to(mo+.3,{a:1},.3);heal.to(ch-.16,{a:0},.16);pr.to(ch-.1,{y:GM+6*MM+12},.34,'in').to(ch+.24,{y:GM+6*MM},.2,'soft');t6.to(ch+.2,{a:1},.16);S.sfx(ch+.2,'thud',.7);
  // ---- the hall ----
  const SX=[84,626,912,276],hall=S.paper(G.rect(-80,520,1240,940),{z:-60,order:-300,color:'#131a3c',to:'#070a1c',lift:0,thick:0,rim:0,shadow:0,rough:0,rich:false,res:.8,paint:c=>{for(let i=0;i<26;i++){const x=-80+i*48;M.cut(c,G.rect(x+4,520,38,420),{color:mix('#1d2856','#121939',Math.abs(i-13)/13),lift:7,rough:.4,rim:1})}M.cut(c,G.rect(-80,930,1240,20),{color:'#3a2a1c',to:'#20160e',lift:8,rough:.4});c.fillStyle=lin(c,0,940,0,1400,[[0,'#1a1f3c'],[1,'#05070f']]);c.fillRect(-80,950,1240,520);c.fillStyle=rad(c,540,764,120,760,[[0,'rgba(255,240,200,.20)'],[.5,'rgba(255,230,180,.05)'],[1,'rgba(3,4,14,.62)']]);c.fillRect(-80,520,1240,940)}});
  const scr=S.group({z:-30,order:-200}),glw=S.glow({x:540,y:764,r:640,color:'#fff0cc',z:-30,order:-210,a:.0}),pane=S.paper(G.rrect(SX[0]-12,SX[1]-12,SX[2]+24,SX[3]+24,10),{color:'#cfa24a',to:'#7a5418',lift:26,thick:7,rough:.3,plies:0,rich:false,paint:c=>{M.foil(c,SX[0]-12,SX[1]-12,SX[2]+24,SX[3]+24,{a:.4});M.cut(c,G.rect(...SX),{color:'#fbf3df',to:'#e9dcbc',lift:0,rough:.2,paint:x=>{x.fillStyle=rad(x,760,740,40,460,[[0,'rgba(255,255,255,.7)'],[1,'rgba(255,255,255,0)']]);x.fillRect(...SX)}});c.save();c.shadowColor='rgba(40,20,0,.5)';c.shadowBlur=14;c.strokeStyle='rgba(60,34,4,.5)';c.lineWidth=2;c.strokeRect(...SX);c.restore()}});scr.add(pane);
  hall.show(mo-.02);scr.show(mo-.02);glw.show(mo);glw.to(mo,{a:.42},.6);
  P.to(mo,{x:SX[0]+14+179,y:SX[1]+8+130,s:.2985},.62,'io');S.sfx(mo,'whoosh',.8);S.cam.to(mo,{s:1},.5,'io');
  const n7=S.counter({x:738,y:734,size:190,color:'#a2520a',suffix:'%',z:-60,lift:7,from:7}),l7=S.text('extract, no pocket',{x:738,y:846,size:46,weight:700,color:'night',z:-60,lift:0}),l8=S.text('of responders, at 6 mm',{x:738,y:846,size:44,weight:700,color:'night',z:-60,lift:0});
  n7.from(mo+.42,{a:0,y:'+=30'},.3);l7.from(mo+.5,{a:0,y:'+=20'},.3);l7.exit(ch-.05,{a:0},.12);l8.from(ex-.1,{a:0,y:'+=20'},.25);n7.to(ch,{v:80},ex-ch+.08,'io').to(ex+.06,{s:1.12},.14,'out').to(ex+.2,{s:1},.35,'soft');
  // a hundred voting cards, 93 for treatment and 7 for extraction; with the pocket it is 20 and 80
  const SKN=[['#f0c8a4','#d9a27a'],['#c98d60','#a86c42'],['#8a5836','#6a3f24'],['#e3b188','#c48a5e']],SLV=['#eef2f8','#2f6f7c','#28407c','#7a2f46'];
  const cardSh=G.svg('M-70 -48 L70 -48 Q77 -48 77 -41 L77 41 Q77 48 70 48 L30 48 C32 60 30 74 27 86 L36 210 L-36 210 L-27 86 C-30 74 -32 60 -30 48 L-70 48 Q-77 48 -77 41 L-77 -41 Q-77 -48 -70 -48Z');
  const paintCard=(ty,v)=>c=>{const[sk,sk2]=SKN[v];M.cut(c,G.svg('M-27 60 L27 60 L34 214 L-34 214Z'),{color:sk,to:sk2,lift:3,rough:.2});M.cut(c,G.svg('M-34 128 L34 128 L42 216 L-42 216Z'),{color:SLV[v],to:mix(SLV[v],'#0a1230',.4),lift:5,rough:.3,rim:1.2});M.lines(c,[[[-34,140],[34,140]]],{color:'#0a1230',w:2,a:.4});
    M.cut(c,G.rrect(-77,-48,154,96,8),{color:ty?'#ffc640':'#3f78d0',to:ty?'#e2951a':'#24509e',lift:4,rough:.2,rim:1.4});M.lines(c,[G.rrect(-69,-40,138,80,5)[0].concat([G.rrect(-69,-40,138,80,5)[0][0]])],{color:ty?'#8a4a06':'#cfe0fb',w:2,a:.55});
    c.font=font(37,800);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=ty?'#2a1604':'#ffffff';c.fillText(ty?'Extract':'Treat',0,13);
    // fingers over the lower edge
    for(let i=0;i<4;i++)M.cut(c,G.rrect(-27+i*14,34+Math.abs(i-1.5)*3,12.5,30,6),{color:sk,to:sk2,lift:3,rough:.1,rim:1});M.cut(c,G.tf(G.rrect(-7,-20,14,42,7),{x:-24,y:58,rot:38}),{color:sk,to:sk2,lift:4,rough:.1,rim:1})};
  const bank={},voter=(ty,v,big,o)=>{const q=S.paper(cardSh,{color:ty?'#e9a526':'#3466b4',edge:ty?'#5a3204':'#12264e',lift:big?16:9,thick:big?5:3,rough:.2,plies:0,rich:false,px:0,py:0,res:big?1.7:.8,...o,paint:paintCard(ty,v)}),k=[ty,v,big].join();if(bank[k])q.bake=()=>bank[k].bake();else bank[k]=q;return q};
  const ROW=[[6,172,1,1206,5,1],[9,114,.68,1124,7,0],[12,86,.52,1066,10,1],[14,74,.445,1021,11,1],[16,65,.39,984,13,1],[20,52,.32,951,16,1],[23,45,.275,924,18,2]],R=rng(12);let tot=0,E80=0,E7=0;
  ROW.forEach(([n,dx,s,y,e,e0],j)=>{const o=[...Array(n).keys()].map(i=>[R(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),fin=new Set(j===0?[0,1,2,4,5]:o.slice(0,e)),ini=new Set(j===0?[4]:o.slice(0,e0));tot+=n;E80+=fin.size;E7+=ini.size;
   for(let i=0;i<n;i++){const x=540+(i-(n-1)/2)*dx+(j?(R()-.5)*dx*.16:0),yy=y+(R()-.5)*14*s,v=Math.floor(R()*4),rt=(R()-.5)*9,a0=ini.has(i)?1:0,a1=fin.has(i)?1:0,z=30-j*9,t0=en-.32+(6-j)*.055+R()*.16;
    const q=voter(a0,v,j<2,{x,y:yy,s,rot:rt,z});q.from(t0,{y:'+='+Math.round(330*s+170),rot:rt+(R()-.5)*30},.5,'back');q.sway({rot:1.4,y:2.4*s,period:2.6+R()*1.4,phase:R()*3});let m=q;
    if(a1!==a0){const t=lerp(ch,ex-.06,(6-j)/6*.72+i/n*.28);q.to(t,{sx:.04,y:'-='+Math.round(26*s)},.09,'in');q.t1=t+.09;m=voter(a1,v,j<2,{x,y:yy-26*s,s,rot:rt,z,sx:.04});m.show(t+.09);m.to(t+.09,{sx:1},.16,'back').to(t+.12,{y:yy},.25,'soft');m.sway({rot:1.4,y:2.4*s,period:2.6+R()*1.4,phase:R()*3})}
    m.exit(out+(j)*.012,{y:'+='+Math.round(330*s+260)},.32)}});
  if(tot!==100||E80!==80||E7!==7)throw Error('votes '+[tot,E80,E7]);for(let i=0;i<5;i++)S.sfx(lerp(ch,ex,i/5),'flip',.5);S.sfx(ex+.05,'thud',.6);S.sfx(en-.3,'slide',.5);
  // the back row: heads close to us, dark, rimmed by the light of the screen
  const HD=[[18,'#2a1c30','bun'],[196,'#3a2a24','short'],[368,'#1f4d58','cap'],[540,'#4a3022','long'],[712,'#5a5464','short'],[884,'#1c1626','curl'],[1062,'#28407c','cap']];
  HD.forEach(([x,col,kd],i)=>{const h=[G.svg('M-54 40 C-66 -10 -58 -74 0 -78 C58 -74 66 -10 54 40 C50 62 34 74 30 82 L30 104 C70 112 118 126 130 176 L-130 176 C-118 126 -70 112 -30 104 L-30 82 C-34 74 -50 62 -54 40Z')[0]],lg=G.svg('M-56 30 C-72 -20 -58 -80 0 -82 C58 -80 72 -20 56 30 C64 80 62 120 52 142 C30 152 -30 152 -52 142 C-62 120 -64 80 -56 30Z');
   const q=S.paper(h,{x,y:1368,s:1.12,z:72,order:43,color:mix(col,'#070a1c',.55),to:'#05070f',lift:34,thick:7,rough:.6,plies:0,rich:false,px:0,py:0,paint:c=>{const hair=kd==='long'?lg:G.svg('M-56 34 C-70 -14 -58 -80 0 -82 C58 -80 70 -14 56 34 C40 62 -40 62 -56 34Z');M.cut(c,hair,{color:mix(col,'#0a0e22',.30),to:mix(col,'#05070f',.62),lift:6,rough:.8,rim:1.4});
     if(kd==='bun')M.cut(c,G.blob(0,-66,30,26,{seed:4,amp:.1}),{color:mix(col,'#0a0e22',.2),lift:7,rough:1});if(kd==='curl')for(let a=0;a<16;a++)M.cut(c,G.ellipse(Math.cos(a*.42)*46-(a%3)*9,-18-Math.sin(a*.42)*50*(a%2?.6:1),17),{color:mix(col,'#6a4a6a',.18),lift:4,rough:1.2});
     if(kd==='cap'){M.lines(c,[[[-56,18],[0,30],[56,18]]],{color:'#cfe6ea',w:5,a:.4});M.cut(c,G.svg('M-8 26 L8 26 L16 70 L4 66 L-4 72 L-16 66Z'),{color:mix(col,'#cfe6ea',.2),lift:4,rough:.6})}else M.lines(c,[...Array(13)].map((_,a)=>{const u=(a-6)/6;return[[u*20,-78],[u*46,-30],[u*52,22],[u*46,kd==='long'?130:44]]}),{color:'#ffffff',w:1.8,a:.12,taper:.4});
     c.fillStyle=lin(c,0,-84,0,-30,[[0,'rgba(255,240,205,.50)'],[1,'rgba(255,240,205,0)']]);c.fillRect(-140,-90,280,70)}});
   q.from(en-.42+i*.03,{y:'+=300'},.55,'soft');q.sway({y:4,rot:1.2,period:4+i*.37,phase:i*.6});q.exit(out+.03,{y:'+=300'},.3)});
  for(const q of[n7,l8])q.exit(out+.36,{a:0},.03);glw.exit(out,{a:0},.2);for(const q of[P,scr,hall])q.exit(out+.4,{a:0},.03)}

 // ---------- a cracked crown in a block of gum, with a pocket `dep` mm deep under the crack. 40 units = 1 mm, gum margin y -72, stands on y 0 at +240 ----------
 const CW=V.sil[0].filter(p=>p[1]<-60),GT=smooth([[-204,-64],[-150,-56],[-90,-66],[-40,-76],[0,-79],[40,-76],[90,-66],[150,-56],[204,-64]]),
  BO=[[[-250,240],[-252,20],[-242,-32],[-224,-56],[-204,-64],...CW,[204,-64],[226,-54],[242,-28],[252,22],[250,240]]],GB=[[[-250,240],[-252,20],[-242,-32],[-224,-56],...GT,[226,-54],[242,-28],[252,22],[250,240]]];
 const block=(dep,{cold=false,...o}={})=>S.paper(BO,{color:'#efd9a8',edge:'#5a2c14',lift:18,thick:7,rough:.4,plies:0,rich:false,px:0,py:0,...o,paint:c=>{
   const cr=[[...CW,[130,20],[-130,20]]],m=V.mid.filter(q=>q[1]>-291&&q[1]<-72),R=rng(15);
   M.cut(c,cr,{color:'#c08d4a',lift:0,rough:.3});M.plies(c,cr,{n:7,step:15,color:'#d2a866',to:'#fffdf0',lift:5});
   M.lines(c,[...Array(34)].map((_,i)=>{const y=-338+i*8.6,p=[];for(let j=0;j<=20;j++){const x=-214+j*21.4;p.push([x,y+Math.pow(x/214,2)*46-14*Math.cos(x/54)])}return p}),{color:'#8a5218',w:1.2,a:.2});
   c.fillStyle=lin(c,-212,0,212,0,[[0,'rgba(255,236,170,.42)'],[.45,'rgba(255,230,170,0)'],[1,'rgba(60,30,70,.46)']]);c.fillRect(-260,-370,520,460);
   M.lines(c,[m],{color:'#2a0d06',w:9,a:.95});M.lines(c,[m.map(([x,y])=>[x+6,y])],{color:'#fffbe6',w:2.4,a:.8});
   M.cut(c,GB,{color:'#d9808a',to:'#a84652',lift:13,rim:1.4,rough:.6});M.plies(c,GB,{n:4,step:14,color:'#d67a85',to:'#f6bcbb',lift:5});
   for(let i=0;i<230;i++){const x=-236+R()*472,y=-40+R()*270,q=1.8+R()*2;c.fillStyle='rgba(120,24,40,.26)';c.beginPath();c.ellipse(x,y,q*1.4,q,0,0,7);c.fill();c.fillStyle='rgba(255,236,230,.36)';c.beginPath();c.ellipse(x+1,y+1.5,q,q*.6,0,0,7);c.fill()}
   c.save();trace(c,GB);c.clip();for(const d of[-1,1])M.vessels(c,{from:[d*236,190],dir:d<0?-32:-148,len:150,w:6,color:'#a83c4c',seed:4+d,depth:4,a:.6,lift:1.5});c.restore();
   const yb=-76+dep*40,sl=[[...[...Array(13)].map((_,i)=>[-lerp(38,24,i/12)+2*Math.sin(i*1.9),lerp(-96,yb-8,i/12)]),[-16,yb+12],[0,yb+20],[16,yb+12],...[...Array(13)].map((_,i)=>[lerp(24,38,i/12)+2*Math.sin(i*2.3),lerp(yb-8,-96,i/12)])]];
   c.save();trace(c,GB);c.clip();M.cut(c,G.offset(sl,9),{color:'#c2434f',to:'#8a1f2c',lift:0,rim:.6});M.hole(c,sl,{color:'#d99a4c',to:'#4a1a12',depth:14,rough:.4,lip:'rgba(255,220,210,.55)',paint:x=>{x.fillStyle=lin(x,0,-80,0,yb+20,[[0,'rgba(70,16,10,.05)'],[.6,'rgba(60,10,12,.45)'],[1,'rgba(20,2,6,.92)']]);x.fillRect(-60,-110,120,yb+160);M.lines(x,[V.mid.filter(q=>q[1]>-110&&q[1]<yb+6)],{color:'#1a0604',w:8,a:.95})}});c.restore();
   c.fillStyle=lin(c,-250,0,250,0,[[0,'rgba(255,196,110,.26)'],[.5,'rgba(80,10,20,0)'],[1,cold?'rgba(20,10,50,.60)':'rgba(50,8,24,.42)']]);c.fillRect(-260,-90,520,340)}});

 // ================= b8. Shadow theatre: the same small tooth, but the deep pocket throws a shadow 3.19 times as tall. =================
 {const T=B.b8.t0,y26=at('b8','2026')-.05,co=at('b8','cohort')-.1,ba=at('b8','backs'),wo=at('b8','worry')-.05,dp=at('b8','deep')-.05,pk=at('b8','pockets')-.05,ab=at('b8','about')-.02,tr=at('b8','triple')-.03,hz=at('b8','hazard')-.05,out=B.b9.t0-.32,FY=1165,U=164,HR=3.19,XL=176,XR=890,BW=204;
  // paper screen: its bars stand at one, two and three times the left shadow
  const wood=(c,x,y,w,h,sd)=>M.cut(c,G.rect(x,y,w,h),{color:'#6a3f1e',to:'#3a1e0e',lift:9,rough:.4,rim:1.3,paint:q=>M.lines(q,[...Array(5)].map((_,i)=>w>h?[[x,y+h*(i+.5)/5],[x+w,y+h*(i+.5)/5+2]]:[[x+w*(i+.5)/5,y],[x+w*(i+.5)/5+2,y+h]]),{color:'#1c0d05',w:1.4,a:.4})});
  const wall=S.paper(G.rect(-80,500,1240,FY-500+58),{z:-40,order:-14.5,color:'#d98a32',lift:30,thick:0,rim:0,rough:0,rich:false,res:.9,paint:c=>{c.fillStyle=rad(c,540,1210,60,900,[[0,'#ffeab0'],[.22,'#ffcf74'],[.46,'#ee9f3c'],[.72,'#b45d1c'],[1,'#4c200e']]);c.fillRect(-80,500,1240,FY-440);
    // laid paper: chain lines, fibres and pressed leaves of gum stipple
    const R=rng(41);M.lines(c,[...Array(150)].map((_,i)=>[[-80,506+i*4.5],[1160,506+i*4.5+R()*2]]),{color:'#7a3a0c',w:1,a:.10});M.lines(c,[...Array(120)].map(()=>{const x=-60+R()*1200,y=520+R()*640,a=R()*6.28,l=14+R()*40;return[[x,y],[x+Math.cos(a)*l*.5+R()*8,y+Math.sin(a)*l*.5],[x+Math.cos(a)*l,y+Math.sin(a)*l]]}),{color:'#fff2c4',w:1.6,a:.32});
    for(let k=1;k<=3;k++)wood(c,-80,FY-U*k-5,1240,10,k);for(const x of[40,531,1022])wood(c,x,500,18,FY-500,x);
    for(let k=1;k<=3;k++)M.cut(c,G.rrect(501,FY-U*k-26,78,52,9),{color:'#7a4a24',to:'#4a2811',lift:8,rough:.3,rim:1.5,paint:q=>{q.font=font(38,800);q.textAlign='center';q.fillStyle='#ffe2a0';q.fillText(k+'x',540,FY-U*k+13)}});
    M.cut(c,G.rect(-80,FY,1240,58),{color:'#4a2811',to:'#241107',lift:12,rough:.4,rim:1.4,paint:q=>{M.lines(q,[...Array(7)].map((_,i)=>[[-80,FY+6+i*8],[1160,FY+8+i*8]]),{color:'#120703',w:1.5,a:.5})}})}});
  wall.from(T-.34,{y:'-=760'},.44,'io');S.sfx(T-.34,'slide',.8);
  const floor=S.paper(G.rect(-80,FY+56,1240,260),{z:-20,order:-14.4,color:'#5a3218',to:'#1e0e07',lift:0,thick:0,rim:0,shadow:0,rough:0,rich:false,res:.9,paint:c=>{const R=rng(9);for(let i=-9;i<=9;i++){const a=540+i*62,b=540+i*128,a2=540+(i+1)*62,b2=540+(i+1)*128;trace(c,[[[a,FY+56],[a2,FY+56],[b2,1480],[b,1480]]]);c.fillStyle=mix('#6a3c1c','#3a1d0d',R());c.fill();M.lines(c,[[[a,FY+56],[b,1480]]],{color:'#140802',w:3.4,a:.8});M.lines(c,[...Array(4)].map((_,k)=>[[lerp(a,a2,(k+.6)/5),FY+58],[lerp(b,b2,(k+.4)/5),1480]]),{color:'#1a0a04',w:1.4,a:.35})}
    c.fillStyle=rad(c,540,1330,20,620,[[0,'rgba(255,224,140,.62)'],[.35,'rgba(255,170,70,.24)'],[1,'rgba(10,4,4,.66)']]);c.fillRect(-80,FY+50,1240,280)}});floor.from(T-.22,{y:'+=300'},.42,'soft');
  // the flame light breathes on the wall
  const lit=S.group({m:0}),hL=S.group({m:0}),hR=S.group({m:0});lit.set(-9,{m:0}).to(y26,{m:1},.12,'out').to(y26+.14,{m:.7},.3,'sine').to(tr,{m:1},.4,'out').to(tr+.5,{m:.8},.6,'sine');S.sfx(y26,'tap',.7);
  const gl=S.dyn((c,t)=>{const v=lit.get('m',t);c.fillStyle=`rgba(16,5,6,${.80*(1-Math.min(1,v*1.25))})`;c.fillRect(-100,480,1280,960);if(v<=0)return;c.globalCompositeOperation='screen';const f=v*(.94+.06*Math.sin(t*9.1)*Math.sin(t*3.7));c.fillStyle=rad(c,540,1210,20,720,[[0,`rgba(255,226,150,${.55*f})`],[.4,`rgba(255,176,70,${.26*f})`],[1,'rgba(255,140,40,0)']]);c.fillRect(-100,480,1280,960)},{z:-30,order:-14.3}).show(T-.3);
  const BB=52,BH=354.5+BB,BS=BO[0].map(([x,y])=>[x/504,(Math.min(y,BB)-BB)/BH]),SL=V.mid.filter(q=>q[1]>-286&&q[1]<-168).map(([x,y])=>[x/504,(y-BB)/BH]);
  const shd=S.dyn((c,t)=>{for(const[x,h]of[[XL,U*hL.get('m',t)],[XR,U*hR.get('m',t)]]){if(h<1)continue;const w=BW*(1+.004*Math.sin(t*7+x));c.save();c.translate(x,FY);
     c.shadowColor='rgba(40,10,4,.75)';c.shadowBlur=22*Math.hypot(c.getTransform().a,c.getTransform().b);c.fillStyle=lin(c,0,-h,0,0,[[0,'#1c0806'],[.6,'#34120a'],[1,'#5a240f']]);c.beginPath();BS.forEach(([a,b],i)=>i?c.lineTo(a*w,b*h):c.moveTo(a*w,b*h));c.closePath();c.fill();c.shadowBlur=0;c.shadowColor='rgba(0,0,0,0)';
     c.strokeStyle='rgba(255,196,96,.9)';c.lineWidth=5;c.lineJoin=c.lineCap='round';line(c,SL.map(([a,b])=>[a*w,b*h]));c.restore()}},{z:-30,order:-14.2});
  hL.to(co+.16,{m:1},.5,'back');hR.to(co+.30,{m:1},.5,'back').to(ab,{m:HR},tr-ab+.42,t=>{const q=1-t;return 1-q*q*q*Math.cos(t*5.2)}).to(hz,{m:HR*1.012},.1).to(hz+.1,{m:HR},.3,'soft');S.sfx(ab,'whoosh',.9);S.sfx(tr+.34,'thud',.9);
  // shadows running over the boards from each tooth to the wall
  const fs=S.dyn((c,t)=>{for(const[x,mx,h]of[[XL,388,hL],[XR,692,hR]]){const v=clamp(h.get('m',t));if(v<=0)continue;c.fillStyle=lin(c,0,FY+58,0,1330,[[0,`rgba(26,8,4,${.72*v})`],[1,`rgba(26,8,4,${.30*v})`]]);c.beginPath();c.moveTo(x-BW/2,FY+58);c.lineTo(x+BW/2,FY+58);c.lineTo(mx+92,1318);c.lineTo(mx-92,1318);c.fill()}},{z:-20,order:-14.1});
  const mk=(x,dep,t)=>{const g=S.group({x,y:1322-240*.42,z:6,s:.42});const b=block(dep,{res:.8}),q=probe({mm:40,len:500,grip:230,w0:12,w1:17,res:.9,x:24,y:-76+dep*40});g.add(b,q);g.from(t,{y:'+=330'},.5,'back');S.sfx(t+.1,'tap',.6);q.set(-9,{y:-1500}).to(wo-.12,{y:-76+1.6*40},.42,'soft');g.pr=q;g.exit(out,{y:'+=420'},.32);return g};
  const mL=mk(388,2.6,co),mR=mk(692,6.6,co+.12);mL.pr.to(dp,{y:-76+2.6*40},.25,'io');mR.pr.to(dp,{y:-76+4*40},.14,'io').to(pk,{y:-76+6.6*40+6},.2,'in').to(pk+.2,{y:-76+6.6*40},.2,'soft');S.sfx(dp,'tick',.6);S.sfx(pk+.18,'thud',.6);
  // the lamp stands in the wings below
  const lp=lamp({x:540,y:1322,rot:-90,s:.62,z:30,order:40});lp.from(T-.1,{y:'+=300'},.45,'soft');lp.exit(out,{y:'+=300'},.3);
  const tx=[S.text('1x',{x:XL,y:FY-66,size:72,color:'#ffd58a',z:4,lift:0}).from(co+.5,{a:0,s:.6},.25,'back'),S.text('under 4 mm',{x:XL-1,y:FY+30,size:37,weight:700,color:'enamel',z:4,lift:4}).from(dp+.12,{a:0,y:'+=18'},.28),S.text('6 mm+',{x:XR,y:FY+30,size:41,weight:700,color:'yellow',z:4,lift:4}).from(pk+.12,{a:0,y:'+=18'},.28),
   S.text('3x',{x:XR-5,y:FY-262,size:126,color:'#ffcf62',z:4,lift:0}).from(tr+.06,{a:0,s:.5},.3,'back'),S.text('95% CI',{x:XR,y:FY-88,size:36,weight:700,color:'#ffd58a',z:4,lift:0}).from(hz-.1,{a:0},.25),S.text('1.6 to 6.5',{x:XR,y:FY-44,size:36,weight:700,color:'#ffd58a',z:4,lift:0}).from(hz-.04,{a:0},.25)];
  // curtains, close and dark
  for(const d of[-1,1]){const X=d<0?0:1080,sh=[[...[...Array(26)].map((_,i)=>[X-d*(46+10*Math.sin(i*.55+d)+ (i>16?(i-16)*3:0)),540+i*37]),[X+d*140,1480],[X+d*140,540]]],q=S.paper(sh,{z:80,order:43,color:'#4a1226',to:'#1c0612',lift:46,thick:9,rough:.6,rich:false,paint:c=>{for(let i=0;i<7;i++){const x=X-d*(40-i*26);c.fillStyle=lin(c,x-13,0,x+13,0,[[0,'rgba(8,2,8,.7)'],[.45,'rgba(200,70,90,.28)'],[1,'rgba(8,2,8,.7)']]);c.fillRect(x-13,530,26,960)}c.fillStyle=lin(c,X-d*60,0,X-d*30,0,[[0,'rgba(255,190,90,.40)'],[1,'rgba(255,190,90,0)']]);c.fillRect(Math.min(X-d*70,X),530,70,960)}});q.from(T-.3,{x:d*170},.5,'soft');q.sway({x:3,period:5});q.exit(out,{x:d*180},.3)}
  for(const q of[...tx,shd,fs,gl])q.exit(out+.24,{a:0},.04);for(const q of[wall,floor])q.exit(out+.36,{a:0},.03)}

 // a tiny molar, about 28 x 38
 const mol=(x,y,k)=>G.tf(G.svg('M-13 -13 C-15 -20 -7 -21 0 -17 C7 -21 15 -20 13 -13 C16 -6 10 2 9 10 C8 17 4 18 3 10 C2 4 -2 4 -3 10 C-4 18 -8 17 -9 10 C-10 2 -16 -6 -13 -13Z'),{x,y,s:k});

 // ================= b9. The pocket on trial. Scales first: 204 teeth against 59; then a warning sign, and the gavel goes. =================
 {const T=B.b9.t0,sm=at('b9','smaller'),co=at('b9','cohort')-.04,dn=at('b9',"didn't")-.05,cf=at('b9','confirm'),po=at('b9','pocket')-.22,wa=at('b9','warning')-.07,nt=at('b9','not')-.06,ve=at('b9','verdict')-.04,out=B.b10.t0-.36,BY=1250;
  // theatre curtains close on the shadows and open on the court
  const vel=(d)=>{const X=540,sh=[[...[...Array(28)].map((_,i)=>[X+d*(-34+9*Math.sin(i*.6+d)),500+i*36]),[X+d*720,1490],[X+d*720,500]]];return S.paper(sh,{z:34,order:42.5,color:'#7a1c34',to:'#3a0a1a',lift:40,thick:9,rough:.6,rich:false,res:.8,paint:c=>{for(let i=0;i<17;i++){const x=X+d*(-14+i*42);c.fillStyle=lin(c,x-21,0,x+21,0,[[0,'rgba(18,2,10,.72)'],[.42,'rgba(236,96,112,.34)'],[1,'rgba(18,2,10,.72)']]);c.fillRect(x-21,490,42,1010)}M.lines(c,[...Array(17)].map((_,i)=>[...Array(9)].map((_,k)=>[X+d*(-14+i*42+8)+4*Math.sin(k*1.2+i),500+k*122])),{color:'#ffb0a8',w:2,a:.22});
     M.cut(c,G.rect(X-(d>0?36:740),1296,776,26),{color:'gold',to:'gold2',lift:6,rough:.3});M.lines(c,[...Array(64)].map((_,i)=>[[X+d*(-30+i*12),1322],[X+d*(-30+i*12)+2,1366]]),{color:'#e8b84a',w:7,a:.95});c.fillStyle=lin(c,0,500,0,900,[[0,'rgba(10,2,10,.55)'],[1,'rgba(10,2,10,0)']]);c.fillRect(-200,490,1500,420)}})};
  for(const d of[-1,1]){const q=vel(d);q.set(-9,{x:d*640});q.show(T-.42).to(T-.42,{x:0},.3,'io').to(T-.02,{x:d*650},.44,'io');q.t1=T+.5}S.sfx(T-.4,'whoosh',.7);S.sfx(T-.02,'slide',.6);
  // panelled court: damask of molars, walnut bench
  const wall=S.paper(G.rect(-80,500,1240,780),{z:-60,order:-14.5,color:'#15454a',to:'#0a2026',lift:0,thick:0,rim:0,shadow:0,rough:0,rich:false,res:.85,paint:c=>{
    for(let j=0;j<7;j++)for(let i=0;i<12;i++){const x=-60+i*108+(j&1?54:0),y=570+j*92;const m=mol(x,y,1.7);M.lines(c,[m[0].concat([m[0][0]])],{color:'#4fa09a',w:2.2,a:.30,emboss:true});for(const d of[-1,1])M.lines(c,[[[x+d*30,y+30],[x+d*44,y+12],[x+d*36,y-8],[x+d*46,y-30]],[[x+d*44,y+12],[x+d*54,y+6]]],{color:'#4fa09a',w:2,a:.24,taper:.5})}
    for(let i=0;i<5;i++){const x=-70+i*248;M.cut(c,G.rect(x,1040,240,220),{color:'#4a2a16',to:'#2c170b',lift:8,rough:.4,rim:1.2});M.hole(c,G.rrect(x+22,1062,196,170,8),{color:'#331b0d',depth:9,rough:.3});M.cut(c,G.rrect(x+44,1084,152,126,6),{color:'#56311a',to:'#341b0d',lift:7,rough:.3})}M.cut(c,G.rect(-80,1026,1240,20),{color:'#7a4a24',to:'#4a2811',lift:9,rough:.4,rim:1.3});
    c.fillStyle=rad(c,540,900,60,760,[[0,'rgba(255,224,150,.36)'],[.4,'rgba(255,190,100,.10)'],[1,'rgba(2,6,12,.72)']]);c.fillRect(-80,500,1240,780)}});
  const bench=S.paper([[...[...Array(3)].map((_,i)=>[-90+i*630,BY])].concat([[1170,1480],[-90,1480]])],{z:14,color:'#6a3c1c',to:'#241107',lift:30,thick:10,rough:.5,rich:false,res:.9,paint:c=>{const R=rng(27);M.lines(c,[...Array(26)].map((_,i)=>{const p=[],y=BY+4+i*8;for(let x=-90;x<=1170;x+=50)p.push([x,y+Math.sin(x/190+i*.4)*3+R()*2]);return p}),{color:'#1c0d05',w:1.7,a:.4});M.cut(c,G.rect(-90,BY,1260,24),{color:'#8a5228',to:'#5c3318',lift:9,rough:.4,rim:1.5});M.cut(c,G.rect(-90,BY+42,1260,9),{color:'gold2',to:'#8a5a1c',lift:4,rough:.3});c.fillStyle=rad(c,540,BY,40,640,[[0,'rgba(255,214,130,.36)'],[1,'rgba(6,4,10,.55)']]);c.fillRect(-90,BY-4,1260,260)}});
  for(const q of[wall,bench]){q.show(T-.1);q.exit(out+.38,{a:0},.03)}
  // ---- the scales: a gold post, and a double-ended probe for a beam ----
  const bal=S.group({x:540,y:722,z:2}),brass=(c,x0,x1,y,h)=>{c.fillStyle=lin(c,x0,0,x1,0,[[0,'#6a4208'],[.16,'#e8b64a'],[.3,'#fff3c4'],[.44,'#e2a93a'],[.72,'#9a6414'],[.9,'#d9a63e'],[1,'#6a4208']]);c.fillRect(x0-2,y,x1-x0+4,h)};
  const post=S.paper('M-11 20 L11 20 L13 150 C30 160 30 182 15 192 L19 402 C40 414 40 438 24 448 L30 474 C88 480 132 496 140 528 L-140 528 C-132 496 -88 480 -30 474 L-24 448 C-40 438 -40 414 -19 402 L-15 192 C-30 182 -30 160 -13 150Z',{color:'gold',to:'gold2',lift:24,thick:8,rough:.2,plies:0,rich:false,px:0,py:0,res:1.3,paint:c=>{brass(c,-32,32,10,468);brass(c,-142,142,472,60);for(const y of[150,170,192,402,424,448,474,500])M.lines(c,[[[-150,y],[150,y]]],{color:'#5a3606',w:2.4,a:.55,emboss:true})}});
  const beam=S.group(),bm=S.paper([[[-332,-7],[-240,-10],[-60,-16],[60,-16],[240,-10],[332,-7],[338,0],[332,7],[240,10],[60,16],[-60,16],[-240,10],[-332,7],[-338,0]]],{color:'steel',to:'#8b9cb8',lift:20,thick:5,rough:.1,plies:0,rich:false,px:0,py:0,res:1.4,paint:c=>{c.fillStyle=lin(c,0,-16,0,16,[[0,'#f7fbff'],[.3,'#dbe5f1'],[.6,'#8fa3c0'],[1,'#4a5d82']]);c.fillRect(-430,-20,860,40);for(const d of[-1,1]){for(const[a,b]of[[3,6],[9,12]]){c.fillStyle=lin(c,0,-14,0,14,[[0,'#5d6d94'],[.3,'#1d2540'],[1,'#05070f']]);c.fillRect(Math.min(d*(338-a*18),d*(338-b*18)),-20,54,40)}for(let i=3;i<=12;i+=3){c.fillStyle='rgba(240,206,120,.95)';c.fillRect(d*(338-i*18)-2,-20,4,40)}}}});
  const hub=S.paper(G.ellipse(0,0,46),{color:'gold',to:'gold2',lift:18,thick:6,rough:.1,plies:0,rich:false,res:1.4,paint:c=>{M.foil(c,-46,-46,92,92,{a:.5});M.cut(c,G.ellipse(0,0,32),{color:'#8a5a16',to:'#5a3606',lift:0,rough:.1});M.cut(c,mol(0,2,1.45),{color:'#fff0c0',to:'#e2ae4a',lift:5,rough:.1})}});
  const PH=326,PW=158,pan=(x,N,HW,HH,sd,col)=>{const g=S.group({x,y:6}),chain=S.paper(G.rect(-190,-10,380,PH+20),{color:'#000',lift:0,shadow:0,thick:0,rim:0,rich:false,rough:0,a:0});
    const ch=S.dyn(c=>{for(const e of[-PW+6,0,PW-6]){const n=22;for(let i=0;i<n;i++){const x0=e*(i+.5)/n,y0=PH*(i+.5)/n;c.save();c.translate(x0,y0);c.rotate(-Math.atan2(e,PH)+(i&1?.0:.0));c.strokeStyle='rgba(40,22,4,.6)';c.lineWidth=i&1?3.4:4.6;c.beginPath();c.ellipse(1.4,2,i&1?1.6:4.4,8.6,0,0,7);c.stroke();c.strokeStyle=i&1?'#c88f2c':'#ffd777';c.lineWidth=i&1?2.4:3;c.beginPath();c.ellipse(0,0,i&1?1.6:4.4,8.6,0,0,7);c.stroke();c.restore()}}});
    const back=S.paper(G.ellipse(0,PH,PW,17),{color:'#8a5a16',to:'#5a3606',lift:0,thick:0,rough:.1,rich:false,plies:0});
    const bowl=S.paper(`M-${PW} ${PH} C-120 ${PH+20} 120 ${PH+20} ${PW} ${PH} C150 ${PH+52} 70 ${PH+68} 0 ${PH+68} C-70 ${PH+68} -150 ${PH+52} -${PW} ${PH}Z`,{color:'gold',to:'gold2',lift:16,thick:6,rough:.1,plies:0,rich:false,res:1.3,paint:c=>{brass(c,-PW,PW,PH-6,90);c.fillStyle=lin(c,0,PH,0,PH+70,[[0,'rgba(255,244,200,.3)'],[1,'rgba(60,30,0,.55)']]);c.fillRect(-PW,PH-6,2*PW,90);M.lines(c,[[...Array(17)].map((_,i)=>[-PW+i*PW/8,PH+26+10*Math.sin(i/16*Math.PI)])],{color:'#5a3606',w:3,a:.5,emboss:true})}});
        // exactly N teeth tipped out in a heap: spread evenly inside a mound, each one lying its own way
    const R=rng(sd),T0=[];while(T0.length<N){let b=null,bd=-1;for(let k=0;k<48;k++){const a=(R()-.5)*HW,y=-R()*HH;if(-y>HH*(1-Math.pow(Math.abs(a)/(HW/2),2.4)))continue;let d=1e9;for(const q of T0)d=Math.min(d,Math.hypot(a-q[0],(y-q[1])*1.12));if(d>bd){bd=d;b=[a,y]}}if(b)T0.push([b[0],b[1],R()*360,R()])}
    T0.sort((a,b)=>a[1]-b[1]);const cnt=T0.length;
    const heap=lit2.free(S,[-HW/2-24,PH-HH-22,HW/2+24,PH+30],c=>{for(const[a,b,r,k]of T0){const u=clamp(-b/HH),m=G.tf(mol(0,0,.8),{x:a,y:PH+4+b,rot:r}),hi=mix(mix(col[0],col[1],.45+.55*k),col[2],.30*(1-u));M.cut(c,m,{color:hi,to:mix(hi,col[2],.18),lift:6,rough:0,rim:1.5,sh:.9,tex:.15});
      c.save();trace(c,m);c.clip();c.translate(a,PH+4+b);c.rotate(r*Math.PI/180);c.fillStyle=lin(c,0,-2,0,14,[[0,'rgba(0,0,0,0)'],[.25,col[3]],[1,col[3]]]);c.fillRect(-16,-2,32,20);c.strokeStyle=col[2];c.globalAlpha=.55;c.lineWidth=1.3;c.lineCap='round';c.beginPath();c.moveTo(-6,-10);c.quadraticCurveTo(0,-5,6,-10);c.stroke();c.restore()}},{lift:6});
g.add(ch,back,heap,bowl);g.heap=heap;g.cnt=cnt;return g};
  const pL=pan(-318,204,312,196,61,['#c3d0e8','#ffffff','#1c2c54','rgba(120,140,186,.55)']),pR=pan(318,59,171,111,64,['#f2bf52','#fff3c4','#5a2c08','rgba(196,116,24,.55)']);if(pL.cnt!==204||pR.cnt!==59)throw Error('teeth '+pL.cnt+' '+pR.cnt);
  beam.add(pL,pR,bm,hub);bal.add(post,beam);
  const tilt=(t,d,D,e)=>{beam.to(t,{rot:d},D,e);pL.to(t,{rot:-d},D,e);pR.to(t,{rot:-d},D,e)};beam.set(-9,{rot:-9.5});for(const q of[pL,pR])q.set(-9,{rot:9.5});
  bal.show(T-.1);tilt(T+.02,-8.2,.5,'sine');
  // the smaller study lands: the beam comes back part of the way and still leans to the larger one
  pR.heap.from(sm-.02,{y:'-=520'},co-sm+.1,'in');S.sfx(co+.06,'thud',.8);tilt(co+.05,-1.2,.34,'out');tilt(co+.39,-6,.4,'sine');tilt(co+.79,-3.4,.42,'sine');tilt(co+1.21,-4.6,.5,'sine');S.sfx(cf,'tick',.4);
  const n1=S.text('204',{x:0,y:76,size:92,color:'pale',lift:12}),n2=S.text('59',{x:0,y:152,size:158,color:'yellow',lift:16}),n3=S.text('teeth, 2026',{x:0,y:PH+100,size:42,weight:700,color:'pale',lift:8}),n4=S.text('teeth, 2019',{x:0,y:PH+100,size:42,weight:700,color:'yellow',lift:8}),n5=S.text('pockets up to 7 mm',{x:-4,y:PH+148,size:36,weight:700,color:'enamel',lift:8});
  pL.add(n1,n3);pR.add(n2,n4,n5);n1.from(T+.12,{s:.5,a:0},.3,'back');n3.from(T+.2,{a:0},.25);n2.from(co+.1,{s:.4,a:0},.34,'back');n4.from(co+.3,{a:0},.25);n5.from(dn,{a:0,y:'+=20'},.3);
  bal.exit(po-.06,{y:'-=880'},.4);S.sfx(po-.06,'whoosh',.6);
  // ---- the accused: a cracked molar with its deep pocket ----
  const ac=S.group({x:560,y:BY+4-240*.86,z:6,s:.86}),ab=block(6.6,{res:1.5}),ap=probe({mm:40,len:820,w0:12,w1:18,res:1.5,x:24,y:-76+6.6*40,rot:1.5});ac.add(ab,ap);ac.from(po,{y:'+=640'},.46,'back');ac.exit(out+.38,{a:0},.03);
  // warning: a gold plate springs up on 'warning'
  const tri=(g,r)=>{const q=[[0,-168],[172,126],[-172,126]],o=[],cx=0,cy=28;q.forEach(([x,y],i)=>{const[px,py]=q[(i+2)%3],[nx,ny]=q[(i+1)%3],k=1-g/98,P=(a,b)=>[cx+(a-cx)*k,cy+(b-cy)*k],[X,Y]=P(x,y),[A,B]=P(px,py),[E1,F1]=P(nx,ny),l1=Math.hypot(A-X,B-Y),l2=Math.hypot(E1-X,F1-Y),s=[X+(A-X)*r/l1,Y+(B-Y)*r/l1],e=[X+(E1-X)*r/l2,Y+(F1-Y)*r/l2];for(let j=0;j<=10;j++){const t=j/10,u=1-t;o.push([u*u*s[0]+2*u*t*X+t*t*e[0],u*u*s[1]+2*u*t*Y+t*t*e[1]])}});return[o]},TR=tri(0,44)[0],sg=S.group({x:214,y:BY-124,z:30,py:130}),sp=S.paper([TR],{color:'gold',to:'gold2',lift:26,thick:9,rough:.2,plies:0,rich:false,px:0,py:130,res:1.4,paint:c=>{M.foil(c,-160,-155,320,285,{a:.6});M.cut(c,tri(15,36),{color:'#241107',to:'#120804',lift:0,rough:.2});M.cut(c,tri(24,32),{color:'#ffcf4a',to:'#f0a21c',lift:5,rough:.2,rim:1.4,paint:q=>M.foil(q,-160,-155,320,285,{a:.28})});M.cut(c,G.svg('M-19 -74 C-19 -92 19 -92 19 -74 L11 34 C10 46 -10 46 -11 34Z'),{color:'#241107',lift:0,rough:.2});M.cut(c,G.ellipse(0,74,18),{color:'#241107',lift:0,rough:.1})}});sg.add(sp);
  const wg=S.glow({x:214,y:BY-140,r:330,color:'#ffc23a',z:28,a:0});wg.to(wa,{a:.75},.16,'out').to(wa+.25,{a:.42},.5,'sine');wg.exit(out,{a:0},.2);
  sg.from(wa-.02,{sy:0},.42,'back');S.sfx(wa,'pop',.8);sg.exit(out+.38,{a:0},.03);
  // verdict: the gavel hangs over the tooth, then tips out of the light
  const gv=S.group({x:1010,y:BY-20,z:26,rot:0}),hd=S.paper('M-118 -62 C-118 -70 -112 -74 -104 -74 L104 -74 C112 -74 118 -70 118 -62 L118 62 C118 70 112 74 104 74 L-104 74 C-112 74 -118 70 -118 62Z',{x:0,y:-430,color:'#7a4422',to:'#3a1c0c',lift:26,thick:8,rough:.2,plies:0,rich:false,px:0,py:0,res:1.3,paint:c=>{c.fillStyle=lin(c,0,-74,0,74,[[0,'#c98a54'],[.2,'#a5632f'],[.55,'#6a381a'],[1,'#2e1408']]);c.fillRect(-120,-76,240,152);M.lines(c,[...Array(18)].map((_,i)=>[[-120,-70+i*8.2],[-30,-68+i*8.2+3*Math.sin(i)],[120,-70+i*8.2]]),{color:'#1c0a04',w:1.6,a:.34});for(const x of[-104,-66,52,90])M.cut(c,G.rect(x,-76,14,152),{color:'gold',to:'gold2',lift:4,rough:.1,paint:q=>brass(q,x-20,x+34,-76,0)});c.fillStyle='rgba(255,236,200,.30)';c.fillRect(-120,-58,240,10)}}),
    hn=S.paper('M-15 -372 L15 -372 C20 -240 14 -120 22 -30 C26 0 18 16 0 16 C-18 16 -26 0 -22 -30 C-14 -120 -20 -240 -15 -372Z',{color:'#7a4422',to:'#3a1c0c',lift:20,thick:7,rough:.2,plies:0,rich:false,px:0,py:0,res:1.3,paint:c=>{c.fillStyle=lin(c,-22,0,22,0,[[0,'#8a5028'],[.3,'#c98a54'],[.7,'#6a381a'],[1,'#2e1408']]);c.fillRect(-30,-380,60,400);for(const y of[-330,-60])M.cut(c,G.rect(-30,y,60,12),{color:'gold',to:'gold2',lift:4,rough:.1})}});gv.add(hn,hd);
  gv.set(-9,{x:1330,rot:-10}).show(po).to(po+.05,{x:960,rot:-22},.42,'soft').to(wa-.08,{rot:-30},.3,'sine').to(wa+.06,{rot:-14},.24,'back').to(nt,{rot:-26},.16,'out').to(nt+.16,{rot:84,x:1040,y:BY-40},ve-nt+.12,'in').to(ve+.28,{y:'+=560',rot:120},.4,'in');S.sfx(nt,'tick',.5);S.sfx(ve+.24,'thud',.9);gv.t1=ve+.75;
  S.cam.to(T,{s:1.0,x:0,y:0},.3).to(wa,{s:1.045,x:-14,y:-10},.5,'soft').to(out,{s:1,x:0,y:0},.3,'io')}

 // ================= b10. Three tools, three jobs: one tooth, three windows. =================
 {const T=B.b10.t0,li=at('b10','Light')-.1,ln=at('b10','lines')-.05,we=at('b10','wedge')-.14,sp=at('b10','splits')-.05,pr=at('b10','probe')-.2,te=at('b10','tells'),wo=at('b10','worried')-.05,WX=[194,540,886],W2=151,Y0=640,Y1=1212,K0=.55,TY=968;
  const arch=(x,g=0)=>{const r=W2+g,p=[];for(let i=0;i<=28;i++){const a=Math.PI+Math.PI*i/28;p.push([x+Math.cos(a)*r,Y0+W2+Math.sin(a)*r])}return[[...p,[x+r,Y1+g],[x-r,Y1+g]]]};
  const all=S.group({z:0,order:41}),add=(...q)=>all.add(...q);
  // back of each shadow box, its light, and the jaw around the root
  const PS1=G.offset(V.sil,13)[0].filter(q=>q[1]>16),pe1=PS1[PS1.length-1][0]<0?-1:1;
  const HUE=[['#142250','#22397c','#0a1230'],['#123a42','#1d5a60','#08191f'],['#3a1024','#66203a','#160510']],boxes=[],lamps=[];
  WX.forEach((x,i)=>{const A=arch(x,6),b=S.paper(A,{color:HUE[i][2],lift:0,thick:0,rim:0,shadow:0,rich:false,rough:.3,px:0,py:0,res:1.1,paint:c=>{for(let k=0;k<6;k++)M.cut(c,G.tf(arch(0,-k*19),{x,y:k*13}),{color:mix(HUE[i][0],HUE[i][1],k/5),lift:7,rough:.6,rim:1});c.fillStyle=rad(c,x+(i?0:-60),TY-120,10,330,[[0,'rgba(255,220,140,.42)'],[.5,'rgba(255,170,70,.10)'],[1,'rgba(2,3,12,.55)']]);c.fillRect(x-170,Y0-20,340,620)}});boxes.push(b);add(b);
    if(i===1){const J1=lit2.free(S,[x-W2-6,TY-20,x+W2+6,Y1+6],c=>{c.save();trace(c,A);c.clip();c.translate(x+(i?0:20),TY);c.scale(K0,K0);const rd=G.svg(J.ridge);M.cut(c,rd,{color:'#e9cf9a',to:'#b98f52',lift:14,rough:.6,rim:1.6});M.trabecle(c,rd,{seed:7,pitch:58,open:.8,keep:([a,q])=>q>90&&dist(a,q,V.sil[0].filter((_,k)=>k%6===0),true)>42});M.cut(c,[[...PS1,[pe1*112,20],[pe1*74,96],[0,150],[-pe1*74,96],[-pe1*112,20]]],{color:'#4a1420',to:'#26080f',lift:0,rough:.4});c.restore()},{lift:0});boxes.push(J1);add(J1)}});
  // window 1: the opening molar again, from above between its neighbours; the light stops at the line
  const X1=WX[0]+9,Y1c=934,K1=.352,A1=arch(WX[0],6);
  const row=lit2.free(S,[WX[0]-W2-6,Y0-6,WX[0]+W2+6,Y1+6],c=>{c.save();trace(c,A1);c.clip();c.translate(X1,Y1c);c.scale(K1,K1);const T3=[0,-772,774].map(dy=>[O.out.filter((_,k)=>k%4===0).map(([x,y])=>[dy?x*.97:x,y+dy])]);
    c.fillStyle='#5a1420';c.fillRect(-520,-900,1040,1800);[[96,'#8c2f3a'],[66,'#b04650'],[40,'#cf6f79'],[18,'#e79aa0']].forEach(([d,col])=>T3.forEach(q=>M.cut(c,G.offset(q,d),{color:col,lift:16,rim:2.4,rough:.8,sh:.7})));
    M.vessels(c,{from:[-440,-420],dir:20,len:150,w:12,color:'#8a2a36',seed:4,depth:4,a:.5,lift:2});M.vessels(c,{from:[-450,420],dir:-20,len:150,w:12,color:'#8a2a36',seed:9,depth:4,a:.5,lift:2});
    for(const dy of[-772,774]){c.save();c.translate(0,dy);c.scale(.97,1);M.cut(c,[O.out],{color:'#8d6236',lift:26,rim:2,rough:.4});relief(c,ramp('#6a3a18','#8d6236','#a98455','#bfa077','#cdb490','#d8c4a4'),{});c.restore()}
    M.cut(c,[O.out.map(([x,y])=>[x*.95,y*.96])],{color:'#1a0608',lift:0});
    c.fillStyle=lin(c,-420,0,420,0,[[0,'rgba(255,176,70,.30)'],[.38,'rgba(80,20,20,.24)'],[.56,'rgba(8,12,44,.66)'],[1,'rgba(6,10,36,.84)']]);c.fillRect(-520,-900,1040,1800);c.fillStyle=rad(c,-380,-60,10,360,[[0,'rgba(255,240,180,.75)'],[.35,'rgba(255,190,84,.30)'],[1,'rgba(255,150,40,0)']]);c.fillRect(-520,-900,1040,1800);c.restore()},{lift:0});boxes.push(row);add(row);
  const t1=S.group({x:X1,y:Y1c,s:K1}),hT={px:0,py:0,lift:26,thick:9,rough:.4,plies:0,rich:false,rim:1.6,res:.62},hA=S.paper(OL,{color:'#ffb53a',edge:'#5a1a04',...hT,paint:litPaint}),hB=S.paper(OR,{color:'#1a2850',edge:'#050817',...hT,paint:darkPaint}),
   st=S.dyn((c,t)=>{const v=st.get('m',t);if(v<=0)return;c.globalCompositeOperation='screen';c.lineCap=c.lineJoin='round';const m=O.mid.filter(q=>q[1]>-352&&q[1]<362).map(([x,y])=>[x-9,y]);for(const[w,a]of[[110,.09],[70,.14],[40,.24],[20,.46],[9,1]]){c.lineWidth=w;c.strokeStyle=lin(c,0,-360,0,370,[[0,`rgba(255,214,110,${a*v*.4})`],[.35,`rgba(255,236,160,${a*v})`],[.7,`rgba(255,226,130,${a*v})`],[1,`rgba(255,180,70,${a*v*.35})`]]);line(c,m)}},{m:0}),
   lk=S.paper(ribbon(O.mid.filter(q=>q[1]>-364&&q[1]<372),11,8,.5,4),{color:'#1c0a08',lift:0,shadow:0,thick:0,rim:0,rich:false,rough:.2,res:1,a:0});t1.add(hA,hB,st,lk);add(t1);
  // window 2: the halves move under the wedge
  const t2=S.group({x:WX[1],y:TY,s:K0}),PT2=[[...[...Array(95)].map((_,k)=>{const x=-140+k*3,e=62*Math.exp(-Math.pow((x-4)/44,2));return[x,14+e+(k%2?-1:1)*(4+5*noise1(33)(k*.7))]}),...G.svg('M142 4 C152 90 146 140 130 188 C108 258 70 320 26 334 C10 340 -10 340 -26 334 C-70 320 -110 258 -132 188 C-148 140 -152 90 -140 6Z')[0]]],so=S.paper(PT2,{color:'#2a0810',to:'#0a0206',lift:0,shadow:0,thick:0,rim:0,rich:false,rough:.4}),wA=S.group({px:-20,py:330}),wB=S.group({px:20,py:330}),wa1=halfT(-1,{res:1}),wb1=halfT(1,{res:1});wA.add(wa1);wB.add(wb1);t2.add(so,wA,wB);add(t2);
  for(const i of[1]){const x=WX[i],A=arch(WX[i],6),gm=lit2.free(S,[WX[i]-W2-6,TY-60,WX[i]+W2+6,Y1+6],c=>{c.save();trace(c,A);c.clip();c.translate(x,TY);c.scale(K0,K0);for(const d of[J.gumL,J.gumR]){const g=G.svg(d);M.cut(c,g,{color:'#d9808a',to:'#a84652',lift:16,rough:.6,rim:1.8});M.plies(c,g,{n:3,step:12,color:'#dd868f',to:'#f6bcbb',lift:5})}c.restore()},{lift:5});boxes.push(gm);add(gm)}
  // window 3: the pocket under the crack, and how deep it goes
  const t3=S.group({x:WX[2],y:Y1-240*K0+4,s:K0+.02}),b3=block(6.6,{res:1.2}),al=S.dyn((c,t)=>{const v=al.get('m',t);if(v<=0)return;c.globalCompositeOperation='screen';c.fillStyle=rad(c,0,70,8,330,[[0,`rgba(255,120,60,${.85*v})`],[.3,`rgba(255,70,40,${.42*v})`],[1,'rgba(255,40,30,0)']]);c.fillRect(-340,-270,680,680)},{m:0}),p3=probe({mm:40,len:1120,w0:12,w1:20,res:1.2,x:24,y:-76+6.6*40,rot:1});t3.add(b3,al);add(t3);
  // the cabinet front: three arches, stepped edges, gold beads, brass plates
  const FR=G.add(G.rect(-80,500,1240,1000),arch(WX[0]),arch(WX[1]),arch(WX[2])),fr=S.paper(FR,{color:'#4a2a18',to:'#26130a',lift:30,thick:10,rough:.4,plies:0,rich:false,px:0,py:0,res:1,edge:'#160a04',paint:c=>{const R=rng(33);M.lines(c,[...Array(120)].map((_,i)=>{const y=505+i*8.2,p=[];for(let x=-80;x<=1160;x+=62)p.push([x,y+Math.sin(x/210+i*.3)*4+R()*2]);return p}),{color:'#160a04',w:1.8,a:.38});
    WX.forEach((x,i)=>{for(const[a,b,cA,cB,l]of[[20,8,'#7a4a24','#4a2811',8],[13,3,'gold','gold2',5]]){const o=arch(x,a)[0],n=arch(x,b)[0];M.cut(c,[o,n],{color:cA,to:cB,lift:l,rough:.2,rim:1.3})}
      M.cut(c,G.rrect(x-150,1238,300,84,12),{color:'gold',to:'gold2',lift:9,rough:.2,rim:1.6,paint:q=>M.foil(q,x-150,1238,300,84,{a:.5})});M.cut(c,G.rrect(x-141,1247,282,66,8),{color:'#241107',to:'#120804',lift:0,rough:.2});for(const d of[-1,1])M.cut(c,G.ellipse(x+d*130,1280,4.5),{color:'gold',lift:2,rough:0})});
    for(const x of[367,713])for(const y of[676,1160]){M.cut(c,G.ellipse(x,y,12),{color:'gold',to:'gold2',lift:5,rough:.1});M.cut(c,mol(x,y+1,.5),{color:'#5a3606',lift:0,rough:0})}
    c.fillStyle=rad(c,540,960,240,860,[[0,'rgba(255,210,130,.12)'],[1,'rgba(3,2,8,.66)']]);c.fillRect(-80,500,1240,1000)}});
  add(fr);
  // tools reach in front of the cabinet
  const LX=X1-352*K1+2,lp=lamp({x:LX,y:Y1c+8,rot:-24,s:.56}),wd=wedge({x:WX[1]+2,y:TY-288*K0,s:.62});add(lp,wd,(()=>{const g=S.group({x:WX[2],y:Y1-240*K0+4,s:K0+.02});g.add(p3);return g})());
  all.show(T-.44);all.set(-9,{y:920}).to(T-.44,{y:0},.46,'soft');S.sfx(T-.42,'whoosh',.6);S.sfx(T+.02,'thud',.5);
  // each window lights with its tool
  const dim=(l,t)=>{for(const q of l){q.set(-9,{shade:.62}).to(t,{shade:0},.3,'out')}};if(boxes.length!==6)throw Error('boxes '+boxes.length);dim([boxes[0],boxes[4],hA,hB],li+.12);
  lp.set(-9,{x:LX-330}).to(li-.06,{x:LX},.4,'soft');S.sfx(li+.2,'tap',.6);hB.to(li+.13,{shade:.12},.3);lk.to(ln-.1,{a:1},.1);st.to(ln-.12,{m:1},.16,'out').to(ln+.3,{m:.62},.6,'sine');S.sfx(ln,'tick',.7);
  dim([wa1,wb1,so,boxes[1],boxes[2],boxes[5]],we);const gy=TY-288*K0;wd.set(-9,{y:gy-520}).show(we-.03).to(we,{y:gy},.42,'soft');S.sfx(we+.32,'tap',.7);
  wd.to(sp-.02,{y:gy+82},.4,'back');wA.to(sp,{rot:-5.6,x:-8},.8,'spring');wB.to(sp,{rot:5.6,x:8},.8,'spring');S.sfx(sp,'snip',.8);
  b3.set(-9,{shade:.62}).to(pr,{shade:0},.3);p3.set(-9,{y:-1250}).show(pr-.08).to(pr-.05,{y:-76+.6*40},.42,'soft').to(te-.05,{y:-76+3*40},.18,'io').to(te+.17,{y:-76+6.6*40+8},.26,'in').to(te+.43,{y:-76+6.6*40},.2,'soft');S.sfx(te-.05,'tick',.6);S.sfx(te+.4,'thud',.7);
  al.to(te+.36,{m:.55},.3,'out').to(wo,{m:1},.24,'out').to(wo+.4,{m:.62},.5,'sine');S.sfx(wo,'pop',.4);
  dim([boxes[3]],pr);
  [['Line?',0,ln-.02],['Moves?',1,sp+.06],['How deep?',2,te+.34]].forEach(([w,i,t])=>{const q=S.text(w,{x:WX[i],y:1280,size:48,weight:800,color:i===2?'#ff9a6a':'yellow',lift:5});add(q);q.from(t,{a:0,s:.7},.3,'back')});
  S.cam.to(T+.3,{s:1.02,y:-6},2.4,'sine').to(wo+.6,{s:1,y:0},.9,'io')}
};
