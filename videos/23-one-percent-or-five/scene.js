// 1% or 5%? One seam runs through the whole video: left of it the weaker solution (pale straw), right of it the stronger (deep gold).
// A molar, a dish, a trial with every tooth drawn, two films and the inside of a canal are each split along that seam.
const M=require('../kit2/material.js');
module.exports=(S,T)=>{
 const{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font,createCanvas,hex,lit}=T,{free,cut,hole,line,dot,txt,metal,foil}=lit;
 const B=S.B,at=(b,w,n)=>S.at(b,w,n),R=Math.PI/180,LO=+(process.env.KIT_LO||1),C=n=>PAL[n]||n;
 const ONLY=process.env.KIT_ONLY?process.env.KIT_ONLY.split(','):null,beat=(id,f)=>{if(!ONLY||ONLY.includes(id))f()};
 S.world('house');S.opts.frame=false;
 S.headline('b1',{sub:'Sodium hypochlorite and healing'});
 // left is always weaker, right always stronger: face colour, middle, deep
 const L={d:-1,c:'#f7edc2',m:'#dfcb88',k:'#a78f4f'},Q={d:1,c:'#ffc93e',m:'#e79a14',k:'#95560f'},SIDES=[L,Q];

 // ---------- helpers ----------
 const svg=s=>typeof s==='string'?G.svg(s):s,take=k=>{S.nodes=S.nodes.filter(x=>x!==k);return k};
 const trace=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const same=(n,m)=>{n.bake=()=>m.bake();return n};
 // keep nodes on stage only between two times
 const on=(a,b,...n)=>{for(const k of n.flat(9)){k.t0=Math.max(k.t0,a);k.t1=Math.min(k.t1,b)}return n[0]};
 const matOf=(n,t)=>{const r=n.get('rot',t)*R,s=n.get('s',t),sx=n.get('sx',t)*s,sy=n.get('sy',t)*s,c=Math.cos(r),d=Math.sin(r);return[c*sx,d*sx,-d*sy,c*sy,n.get('x',t),n.get('y',t)]};
 // a window: its children keep their depth and parallax but are cut off at the outline
 const clip=(shape,o={},...kids)=>{const P=typeof shape==='function'?shape:()=>svg(shape),n=S.dyn((c,t,nd)=>{const p=P(t);if(!p)return;trace(c,p);c.clip('evenodd');const a=c.globalAlpha,m=matOf(nd,t),z=nd.get('z',t);for(const k of nd.inner)S._node(c,k,t,m,a,z)},o);
  n.inner=[];n.put=(...q)=>{for(const k of q.flat(9))n.inner.push(take(k));return n};return n.put(kids)};
 // soft light or shade painted straight on the stage
 const pool=(x,y,rx,ry,stops,o={})=>S.dyn(c=>{c.save();c.translate(x,y);c.scale(1,ry/rx);const g=c.createRadialGradient(0,0,0,0,0,rx);for(const[u,v]of stops)g.addColorStop(u,v);c.globalCompositeOperation=o.blend||'source-over';c.fillStyle=g;c.beginPath();c.arc(0,0,rx,0,7);c.fill();c.restore()},o);
 // sprite cache for things drawn many times inside one dyn
 const stamp=(w,h,res,draw)=>{const c=createCanvas(Math.ceil(w*res*LO),Math.ceil(h*res*LO)),x=c.getContext('2d');x.scale(res*LO,res*LO);x.translate(w/2,h/2);draw(x);c.W=w;c.H=h;return c};
 const put=(c,s,x,y,k=1,rot=0,a=1)=>{if(a<=.01||k<=.01)return;c.save();c.globalAlpha*=a;c.translate(x,y);if(rot)c.rotate(rot);c.scale(k,k);c.drawImage(s,-s.W/2,-s.H/2,s.W,s.H);c.restore()};
 const ease=(t,a,d,e='io')=>E[e](clamp((t-a)/d));
 // one clear bubble, lit from the upper left
 const bubble=(col='#fffbe6')=>stamp(64,64,1.5,c=>{let g=c.createRadialGradient(-6,-8,4,0,0,28);g.addColorStop(0,'rgba(255,255,255,.42)');g.addColorStop(.7,'rgba(255,255,255,.06)');g.addColorStop(1,'rgba(40,20,0,.22)');c.fillStyle=g;c.beginPath();c.arc(0,0,27,0,7);c.fill();c.lineWidth=2.6;c.strokeStyle=col;c.globalAlpha=.9;c.beginPath();c.arc(0,0,26,0,7);c.stroke();c.globalAlpha=1;c.lineWidth=5;c.lineCap='round';c.strokeStyle='#ffffff';c.beginPath();c.arc(0,0,18,3.5,4.5);c.stroke();c.strokeStyle='rgba(60,30,0,.3)';c.lineWidth=2;c.beginPath();c.arc(1.5,2,26,.2,1.6);c.stroke()});
 let BUB=null;const bub=()=>BUB||(BUB=bubble());

 // something close to the lens: dark, soft, cropped by the frame
 const fore=(box,draw,{blur=9,...o}={})=>free(S,box,c=>{c.filter=`blur(${blur}px)`;draw(c);c.filter='none'},{z:58,order:45,lift:0,shadow:0,tex:0,res:.6,...o});
 const strut=(c,p,w,k)=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();G.smooth(p,false)[0].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};

 // spongy bone in three depths: dark marrow, a middle lattice, a top lattice, held by a plain shell of rim width
 const sponge=(c,x,y,w,h,{seed=1,g=46,strut=8,rim=16,top='#f0ddae',to='#cda868',mid='#b08a4e',deep='#54321c',y0=0}={})=>{const sh=G.rect(x,y,w,h),big=G.rect(x-40,y-40,w+80,h+80),area=q=>Math.abs(q.reduce((n,p,k)=>{const v=q[(k+1)%q.length];return n+p[0]*v[1]-v[0]*p[1]},0)/2),
   A=M.cells(x-g,y-g,w+2*g,h+2*g,g,seed,{jit:.95,strut,ax:.82}).map(q=>q.q.map(([a,b])=>[clamp(a,x+rim,x+w-rim),clamp(b,y+rim+y0,y+h-rim)])).filter(q=>area(q)>g*g*.12),B2=M.cells(x-30,y-30,w+60,h+60,g*.8,seed+61,{jit:.95,strut:strut*.8,ax:.9});
  c.save();trace(c,sh);c.clip();const d=c.createLinearGradient(x,y,x+w*.4,y+h);d.addColorStop(0,mix(deep,'#000000',.25));d.addColorStop(1,deep);c.fillStyle=d;c.fillRect(x,y,w,h);cut(c,G.add(big,...B2.map(q=>[q.q])),{color:mid,to:mix(mid,deep,.55),lift:6,rim:.8,rough:0,th:2});cut(c,G.add(big,...A.map(q=>[q])),{color:top,to,lift:9,rim:1.1,rough:0,th:3});c.restore()};
 // ---------- one molar for the whole video: cusps kept, a conservative access, canals shaped to a taper with an apical stop ----------
 const CLN=[[[-58,-36],[-80,30],[-101,110],[-109,180],[-110,250],[-108,304]],[[58,-36],[80,30],[103,110],[114,180],[119,250],[117,304]]],CY=[-36,30,110,180,250,304],HWP=[18,15,12.5,10,7,3.4],HWN=[10,7.5,6,4.8,3.6,2.4];
 const cen=P=>{const o=[];for(let i=1;i<P.length;i++)for(let k=0;k<8;k++){const u=k/8,v=u*u*(3-2*u)*.35+u*.65;o.push([lerp(P[i-1][0],P[i][0],v),lerp(P[i-1][1],P[i][1],u)])}o.push(P[P.length-1]);return o};
 const hwAt=(H,y)=>{for(let i=1;i<6;i++)if(y<=CY[i])return lerp(H[i-1],H[i],clamp((y-CY[i-1])/(CY[i]-CY[i-1])));return H[5]},CEN=CLN.map(cen);
 const xAt=(i,y)=>{const C=CEN[i];if(y<=C[0][1])return C[0][0];for(let k=1;k<C.length;k++)if(y<=C[k][1])return lerp(C[k-1][0],C[k][0],(y-C[k-1][1])/(C[k][1]-C[k-1][1]));return C[C.length-1][0]};
 const canal=(i,H)=>{const C=CEN[i],a=[],b=[];C.forEach((p,k)=>{const h=hwAt(H,p[1]);a.push([p[0]-h,p[1]]);b.push([p[0]+h,p[1]])});const e=C[C.length-1];return[...a,[e[0],e[1]+5],...b.reverse()]};
 const P2S=p=>'M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' L')+'Z';
 const accPulp=[[-49,-238],[-54,-150],[-69,-126],[-75,-84],[-76,-50],...canal(0,HWP),[-20,-42],[0,-44],[20,-42],...canal(1,HWP),[76,-50],[76,-84],[71,-126],[58,-150],[59,-238]];
 const natPulp=G.smooth([[-64,-52],[-66,-104],[-63,-134],[-52,-152],[-32,-149],[0,-144],[32,-149],[52,-152],[63,-134],[66,-104],[64,-52]],false)[0];
 D.accMolar=D.lowerMolar.replace('C-98 -310 -78 -288 -54 -270 C-34 -290 -14 -300 12 -300 C40 -298 54 -280 74 -264 C94 -286 116 -298 142 -292','C-98 -310 -78 -290 -60 -278 C-53 -272 -50 -264 -50 -252 L-56 -120 L64 -120 L60 -252 C60 -264 63 -271 70 -276 C90 -292 116 -298 142 -292');
 D.accMolarDentin=D.lowerMolarDentin.replace('C-88 -246 -70 -226 -50 -214 C-30 -230 -8 -238 14 -238 C38 -236 54 -220 74 -208 C94 -224 114 -236 132 -230','C-92 -246 -72 -234 -51 -224 L-57 -112 L65 -112 L61 -224 C84 -234 114 -236 132 -230');
 D.accMolarPulp=P2S(accPulp);
 D.natMolar=D.lowerMolar;D.natMolarDentin=D.lowerMolarDentin;D.natMolarPulp=P2S([...natPulp.slice(0,1),...natPulp,...canal(1,HWN).reverse(),[20,-42],[0,-44],[-20,-42],...canal(0,HWN).reverse()]);
 const PULP=svg(D.accMolarPulp),gumY=X=>-34-150*Math.pow(Math.abs(((X/1100+.5)%1+1)%1-.5)*2,3.2);
 // a granuloma that wraps the root tip: smooth edge, round capillary loops, the lamina dura broken where it sits
 const granuloma=(x,y,seed,k=1)=>free(S,[-96,-78,96,96],c=>{const b=G.blob(0,14,78*k,60*k,{seed,amp:.17,lobes:4});hole(c,G.offset(b,5),{color:'#3a1512',to:'#5b2018',depth:9,rough:.2,sh:.8});cut(c,b,{color:'#a4343a',to:'#6a1a24',lift:2,rough:.3,rim:1});cut(c,G.offset(b,-11*k),{color:'#c2504a',to:'#8e2a30',lift:2.4,rough:.3,rim:.9});cut(c,G.blob(-6,16,40*k,26*k,{seed:seed+3,amp:.16,lobes:3}),{color:'#dc8672',to:'#b5483f',lift:2,rough:.3,rim:.8});
   const r=rng(seed*7+1);for(let i=0;i<7;i++){const a=r()*6.283,d=(14+r()*30)*k,u=5+r()*5;c.strokeStyle='rgba(110,16,28,.8)';c.lineWidth=2.6;c.beginPath();c.ellipse(Math.cos(a)*d,8+Math.sin(a)*d*.8,u,u*.72,r()*3,0,7);c.stroke()}for(let i=0;i<12;i++){const a=r()*6.283,d=r()*46*k;dot(c,Math.cos(a)*d,8+Math.sin(a)*d*.8,1.6+r()*1.6,'#ffd9c6',.8)}},{x,y,lift:0,shadow:0,res:1.6});
 // a 30 G side-vented needle drawn along a path (tooth coordinates): closed round tip, the vent just behind it
 const needle=(c,P,{w=7,vent=1,hub=true}={})=>{const p=P.length>2?G.smooth(P,false)[0]:P,st=(lw,k,dx=0)=>{c.strokeStyle=k;c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x+dx,y):c.moveTo(x+dx,y));c.stroke()};st(w+3.4,'rgba(30,20,10,.42)',1.6);st(w+1.6,'#56647e');st(w,'#c3cfde');st(w*.36,'#ffffff',-w*.2);
  const n=p.length,e=p[n-1],q=p[Math.max(0,n-6)],a=Math.atan2(e[1]-q[1],e[0]-q[0]);c.save();c.translate(e[0],e[1]);c.rotate(a);c.fillStyle='#1c2436';c.beginPath();c.roundRect(-w*3.3,vent>0?w*.08:-w*.5,w*2.1,w*.42,w*.2);c.fill();c.restore();
  if(hub){const h=p[0],g=p[1],b=Math.atan2(g[1]-h[1],g[0]-h[0])-Math.PI/2;c.save();c.translate(h[0],h[1]);c.rotate(b);cut(c,[[[-w*1.5,-4],[w*1.5,-4],[w*.9,30],[-w*.9,30]]],{color:'#ffd35c',to:'#c98a14',lift:2,rough:.1});cut(c,G.rrect(-w*2.2,-64,w*4.4,62,5),{color:'#ffe08a',to:'#d99a1c',lift:2,rough:.1,cyl:'x'});c.restore()}};
 // the isolated molar: blue dam and clamp, gum, bone, the tooth with its access; everything in tooth coordinates inside one group
 const iso=({x=540,y=940,s=1,pulp='pdl',lesions=false,order=44,seed=4}={})=>{const g=S.group({x,y,s,order}),o={g};
  o.dam=S.paper(G.rect(-640,-470,1280,600),{color:'#3f7ed8',to:'#17387c',rough:0,plies:0,lift:0,shadow:0,res:1.1,paint:c=>{const q=c.createRadialGradient(0,-170,50,0,-90,640);q.addColorStop(0,'#74abf2');q.addColorStop(.36,'#3b78d0');q.addColorStop(1,'#102659');c.fillStyle=q;c.fillRect(-640,-470,1280,600);
    const r=rng(12);for(let i=0;i<23;i++){const a=(-176+i*7.8+(r()-.5)*4)*R,u=[Math.cos(a),Math.sin(a)],n=[-u[1],u[0]],r0=168+r()*34,r1=690,w=17+r()*16,k=.7+r()*.6,p=[],q2=[];for(let j=0;j<=10;j++){const f=j/10,d=lerp(r0,r1,f),h=w*Math.pow(f,.7)*.5+1,b=Math.sin(f*2.4+i)*8;p.push([u[0]*d+n[0]*(b+h),-66+u[1]*d+n[1]*(b+h)]);q2.push([u[0]*d+n[0]*(b-h),-66+u[1]*d+n[1]*(b-h)])}cut(c,[p.concat(q2.reverse())],{color:'#5c97e8',to:'#214a98',lift:5*k,rough:.2,rim:1.2,a:.8})}
    for(let i=0;i<1500;i++){c.fillStyle=i%2?'rgba(255,255,255,.10)':'rgba(4,14,50,.12)';c.fillRect(-640+r()*1280,-470+r()*600,2,2)}}});
  o.clamp=free(S,[-300,-330,320,20],c=>{const st={color:'#eef4fc',to:'#6d84a8',rough:.15,th:3};cut(c,G.strip([[196,-92],[236,-120],[252,-190],[238,-270],[204,-330]],[26,34]),{...st,lift:10,paint:q=>{line(q,[[190,-96],[230,-124],[245,-190],[231,-268],[198,-326]],{color:'#ffffff',w:5,a:.7})}});
    for(const d of[-1,1]){const w=G.tf(svg('M96 -92 C130 -104 178 -118 222 -112 C250 -108 258 -92 246 -78 C232 -62 176 -62 134 -62 L104 -58Z'),{sx:d});cut(c,w,{...st,lift:12});hole(c,G.ellipse(d*204,-90,12,9),{color:'#17387c',depth:5,rough:0});line(c,[[d*108,-86],[d*160,-103],[d*222,-105]],{color:'#ffffff',w:3,a:.75})}},{lift:16,res:1.6});
  const jaw=o.jaw=K.jaw(S,{x:0,y:0,s:1,neighbours:false,gap:1100,seed,pulp:'pdl'});jaw.kids=jaw.kids.filter(k=>k!==jaw.parts.tooth);
  o.les=lesions?[[-106,340,6],[117,342,9]].map(([X,Y,sd])=>granuloma(X,Y,sd)):[];if(o.les.length){const i=jaw.kids.indexOf(jaw.parts.gum);jaw.kids.splice(i<0?1:i,0,...o.les.map(take))}
  jaw.add(free(S,[-540,-190,540,10],c=>{for(const d of[-1,1]){const X=[];for(let v=104;v<=536;v+=8)X.push(v);const e=v=>18*Math.exp(-(((v-104)/22)**2)),sh=[[...X.map(v=>[d*v,gumY(v)-19+e(v)*.9]),...X.slice().reverse().map(v=>[d*v,gumY(v)+7+e(v)])]];cut(c,sh,{color:'#79aef5',to:'#22509f',lift:0,th:3,rough:.2});line(c,X.map(v=>[d*v,gumY(v)-14+e(v)*.9]),{color:'#d9e9ff',w:3,a:.85});line(c,X.map(v=>[d*v,gumY(v)+1+e(v)]),{color:'#0e2a62',w:2.4,a:.5})}},{lift:14,res:1.3}));
  // the far half of the crown shows behind the cut: two more cusps and the far wall of the access
  o.back=free(S,[-200,-340,204,-40],c=>{cut(c,G.tf(svg(D.lowerMolarCrown),{y:-20,sx:.95}),{color:'#e4dccb',to:'#b3a78d',lift:0,rough:.4,th:3,paint:q=>{for(const X of[-58,74])line(q,[[X,-292],[X+3,-250],[X-2,-200]],{color:'#8f8468',w:5,a:.35});const l=q.createLinearGradient(0,-330,0,-150);l.addColorStop(0,'rgba(255,255,255,.3)');l.addColorStop(1,'rgba(60,40,20,.35)');q.fillStyle=l;q.fillRect(-210,-340,420,300)}});cut(c,[[[-54,-268],[62,-268],[66,-180],[-58,-180]]],{color:'#c7a468',to:'#a17c44',lift:0,rough:.3,th:0,rim:0})},{lift:6,res:1.4});
  o.tooth=K.tooth(S,{kind:'accMolar',x:0,y:0,s:1,pulp});jaw.add(o.back,o.tooth);g.add(o.dam,o.clamp,jaw);
  // the shadow the canal walls throw on whatever fills them
  o.shade=stamp(300,600,1.5,c=>{c.translate(0,-36);trace(c,PULP);c.clip();c.strokeStyle='rgba(70,30,0,.6)';c.lineWidth=11;c.filter='blur(4px)';trace(c,PULP);c.stroke();c.filter='none';c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;c.save();c.translate(2.6,2.4);trace(c,PULP);c.stroke();c.restore()});
  o.shadeOn=c=>c.drawImage(o.shade,-150,-264,300,600);return o};
 // darker corners, one pool of light in the middle
 const vign=(x,y,a=.6,o={})=>S.dyn(c=>{const g=c.createRadialGradient(x,y,260,x,y,860);g.addColorStop(0,'rgba(4,8,30,0)');g.addColorStop(1,`rgba(4,8,30,${a})`);c.fillStyle=g;c.fillRect(-100,400,1280,1100)},{order:44.3,...o});
 const plate=(s,k,w,o={})=>free(S,[-w/2-6,-76,w/2+6,82],c=>{cut(c,G.rrect(-w/2,-70,w,140,22),{color:mix(k.c,'#ffffff',.25),to:k.m,lift:0,rough:.6,th:5});txt(c,s,0,41,114,{color:'#14213f',w:800,max:w-28})},{lift:20,res:1.4,order:44.7,...o});

 // ================= b1  one necrotic molar under the dam: pale 1% in the mesial half, deep gold 5% in the distal half =================
 beat('b1',()=>{
  const t1=B.b1.t1,go=t1+.02,st=at('b1','stronger')-.1,he=at('b1','heals')-.08,te=at('b1','teeth')-.05,I=iso({y:938,s:.98,lesions:true}),g=I.g;
  // how far each solution has run down its canal
  const dep=[t=>lerp(96,300,ease(t,-.6,3.1,'sine')),t=>t<st?lerp(60,112,ease(t,-.6,2.2,'sine')):lerp(112,300,ease(t,st,.46,'out'))],fl=t=>Math.sin(clamp((t-st)/.7)*Math.PI);
  const SR=[...Array(30)].map((_,i)=>{const r=rng(i*13+5);return[r(),r(),r(),r()]});
  g.add(S.dyn((c,t)=>{c.save();trace(c,PULP);c.clip();const lv=-237;
    SIDES.forEach((s,i)=>{const d=dep[i](t),x0=i?0:-200,q=c.createLinearGradient(x0,0,x0+200,0),f=i?fl(t):0;q.addColorStop(0,mix(i?s.c:s.m,'#ffffff',i?.25*f:0));q.addColorStop(.5,mix(s.c,'#ffffff',.2+.3*f));q.addColorStop(1,i?s.m:s.c);c.fillStyle=q;c.fillRect(x0,lv,200,d-lv);
     c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(xAt(i,d),d,hwAt(HWP,d)+1,2.6,0,0,7);c.fill();
     for(let k=0;k<12;k++){const[a,b,e,z]=SR[k+i*12],u=((t+5)*(.3+.3*a)+b)%1,y=lerp(d,-200,u);if(y<-36&&(k%3))continue;put(c,bub(),(y<-36?(i?36:-36):xAt(i,y))+(e-.5)*hwAt(HWP,y)*1.1,y,.06+.1*z,0,Math.sin(Math.PI*u)*.9)}});
    c.fillStyle='rgba(255,255,255,.5)';c.fillRect(-80,lv,160,3);I.shadeOn(c);c.restore();
    // the seam: a hairline of gold that ends on the chamber floor
    c.fillStyle='#b97a12';c.fillRect(-1.8,-240,3.6,197);c.fillStyle='#ffe08a';c.fillRect(-1.8,-240,1.4,197);
    for(const i of[0,1]){const d=i?1:-1,b=Math.sin(t*2.2+i*2)*3;needle(c,[[d*34,-560],[d*27,-236],[d*29,-92+b]],{vent:-d,hub:false})}},{}));
  const gl=I.les.map((l,i)=>{const w=S.glow({x:l.get('x',0),y:l.get('y',0)+6,r:150,color:'#ff5a3c',a:.22});g.add(w);for(const q of[he,te])w.to(q,{a:.8},.2,'out').to(q+.2,{a:.22},.5,'io');l.to(he,{s:1.1},.2,'out').to(he+.2,{s:1},.36,'io').to(te,{s:1.1},.2,'out').to(te+.2,{s:1},.36,'io');return w});
  const fg=S.glow({x:112,y:150,r:260,color:'#ffd24a',a:0});g.add(fg);fg.to(st,{a:.6},.25,'out').to(st+.3,{a:0},.7,'io');
  const p1=plate('1%',L,214,{x:150,y:742}),p5=plate('5%',Q,214,{x:930,y:742}),vg=vign(540,960,.55);p5.to(st,{s:1.12},.18,'out').to(st+.2,{s:1},.5,'spring');
  for(const n of[p1,p5])n.to(2.1,{a:0},.5);
  g.set(-1,{y:952}).to(-.3,{y:938},.9,'soft');
  S.cam.to(2.0,{s:1.2,x:0,y:215},go-2.0,'io');
  for(const n of[g,vg])n.to(go,{y:'+=1100'},.45,'in').hide(go+.46);p1.hide(go);p5.hide(go);
  S.sfx(st,'whoosh',.5).sfx(he+.05,'tap',.5).sfx(te+.05,'thud',.5).sfx(go,'slide',.8);
 });
 // ================= b2  one steak in one dish, the same seam =================
 beat('b2',()=>{
  const t0=B.b1.t1+.02,t1=B.b3.t0,dis=at('b2','dissolve')-.1,so=at('b2','so')-.15,st=at('b2','strongest')-.05,bo=at('b2','bottle')-.05,cx=540,cy=1132;
  // tiled wall, shelf of glassware, bench
  const wall=free(S,[-120,440,1200,1000],c=>{const g=c.createLinearGradient(0,440,0,1000);g.addColorStop(0,'#0f1e44');g.addColorStop(1,'#1d3b78');c.fillStyle=g;c.fillRect(-140,430,1360,590);const r=rng(4);for(let j=0;j<8;j++)for(let i=-2;i<15;i++){const x=i*92+(j&1?46:0),y=446+j*74;cut(c,G.rrect(x+3,y+3,86,68,5),{color:mix('#2653a4',r()>.5?'#3a74d2':'#183a80',r()*.7),to:'#153070',lift:3,rough:.4,rim:.9})}
   const l=c.createRadialGradient(560,720,40,560,720,620);l.addColorStop(0,'rgba(255,255,255,0)');l.addColorStop(.4,'rgba(4,8,30,.06)');l.addColorStop(1,'rgba(4,8,30,.66)');c.fillStyle=l;c.fillRect(-140,430,1360,590);const w=c.createRadialGradient(560,690,20,560,690,420);w.addColorStop(0,'rgba(255,214,130,.85)');w.addColorStop(1,'rgba(255,190,90,0)');c.globalCompositeOperation='overlay';c.fillStyle=w;c.fillRect(-140,430,1360,590);c.globalCompositeOperation='source-over'},{z:-190,lift:0,shadow:0,res:1});
  const glass=free(S,[-60,560,1140,940],c=>{const G1={color:'#8fb3e6',to:'#4a74b8',lift:6,a:.82,rough:.4};
   // test tubes in a rack
   for(let i=0;i<4;i++){const x=508+i*50;cut(c,G.rrect(x-15,722,30,146,15),{...G1,paint:q=>{q.fillStyle=['#f3e6ae','#f0cf6a','#efb93a','#d9921c'][i];q.globalAlpha=.9;q.fillRect(x-20,778+i*6,40,110);q.globalAlpha=1;q.fillStyle='rgba(255,255,255,.6)';q.fillRect(x-9,732,4,122)}});cut(c,G.rrect(x-19,714,38,12,5),{color:'#cfe0f6',lift:3,rough:.2})}
   for(const y of[746,828])cut(c,G.rrect(480,y,210,24,6),{color:'#6a4a2c',to:'#4a3018',lift:7,rough:.6});
   // conical flask
   cut(c,'M396 600 L436 600 L436 690 L494 842 Q500 872 470 874 L362 874 Q332 872 338 842 L396 690Z',{...G1,paint:q=>{q.fillStyle='rgba(243,226,160,.92)';q.fillRect(320,776,200,120);q.fillStyle='rgba(255,255,255,.55)';q.beginPath();q.moveTo(402,704);q.lineTo(410,704);q.lineTo(366,836);q.lineTo(354,836);q.fill();for(let i=0;i<4;i++){q.fillStyle='rgba(20,40,90,.55)';q.fillRect(436+i*9,744+i*28,26,4)}}});cut(c,G.rrect(388,592,56,15,6),{color:'#cfe0f6',lift:4,rough:.2})},{z:-170,lift:16,res:1});
  const bench=free(S,[-120,880,1200,1480],c=>{const g=c.createLinearGradient(0,880,0,1440);g.addColorStop(0,'#3a5a94');g.addColorStop(.35,'#253f70');g.addColorStop(1,'#101b38');cut(c,G.rect(-140,884,1360,620),{color:'#2f4f88',to:'#101b38',lift:0,rough:1,paint:q=>{q.fillStyle=g;q.fillRect(-140,880,1360,620);for(let i=-9;i<=9;i++)line(q,[[540+i*88,884],[540+i*190,1480]],{color:'#0c1530',w:3,a:.5});for(let i=-9;i<=9;i++)line(q,[[543+i*88,884],[543+i*190+3,1480]],{color:'#7fa0d6',w:1.6,a:.28});for(const y of[930,1004,1110,1260])line(q,[[-140,y],[1220,y]],{color:'#0c1530',w:2,a:.34})}});cut(c,G.rect(-140,878,1360,14),{color:'#6d92cf',to:'#4a6fae',lift:3,rough:.6})},{z:-90,lift:10,res:1});
  // the dish, half pale and half gold
  const RX=588,RY=258,dish=free(S,[-600,-270,600,340],c=>{const el=(rx,ry,y=0)=>G.ellipse(0,y,rx,ry,120);
   cut(c,el(RX,RY,58),{color:'#4f78b8',to:'#22407a',lift:0,rough:.3,th:6});for(let i=0;i<5;i++)cut(c,el(RX-1,RY,50-i*11),{color:mix('#6b93cf','#b5cff0',i/4),to:mix('#345a9c','#7fa5dc',i/4),lift:1.5,rough:.3,rim:.8});
   cut(c,el(RX,RY),{color:'#e3eefb',to:'#a4c0e6',lift:2,rough:.3});cut(c,el(RX-13,RY-9),{color:'#8fb0df',to:'#5f86c4',lift:0,rough:.2});
   hole(c,el(RX-26,RY-18),{color:'#efe0a4',depth:16,sh:.7,rough:.3,paint:q=>{for(const s of SIDES){q.save();q.beginPath();q.rect(s.d<0?-700:0,-300,700,640);q.clip();const g=q.createRadialGradient(s.d*230,-70,20,s.d*250,0,430);g.addColorStop(0,mix(s.c,'#ffffff',.42));g.addColorStop(.45,s.c);g.addColorStop(1,s.m);q.fillStyle=g;q.fillRect(-700,-300,1400,640);
     const r=rng(12);for(let k=0;k<9;k++){q.save();q.beginPath();q.ellipse(s.d*20,0,120+k*56,(120+k*56)*.43,0,0,7);q.lineWidth=5;q.strokeStyle=k%2?`rgba(255,255,255,${s.d<0?.34:.24})`:(s.d<0?'rgba(150,124,56,.17)':'rgba(140,70,0,.2)');q.stroke();q.restore()}
     for(let k=0;k<40;k++){const x=s.d*(40+r()*500),y=(r()-.5)*400,l=20+r()*50;line(q,[[x-l,y],[x-l*.3,y-5-r()*5],[x+l*.4,y+3],[x+l,y-2]],{color:'#ffffff',w:2+r()*2,a:.16+r()*.16})}q.restore()}}})},{x:cx,y:cy,z:-20,lift:26,res:1,tex:.2});
  // one weighed block of beef muscle: long fibre bundles in two reds, white fascia between them, a cut face toward us
  const rx=432,ry=172,nz=noise1(3),TEX=stamp(940,420,1,c=>{c.fillStyle='#a92f32';c.fillRect(-470,-210,940,420);const r=rng(8);let y=-214,i=0;
    while(y<214){const h=10+r()*10,k=mix('#cf4d44','#8c1d26',r()),p=[];for(let x=-470;x<=470;x+=26)p.push([x,y+h/2+Math.sin(x/150+i*.5)*7+Math.sin(x/53+i)*2+x*.02]);line(c,p,{color:k,w:h+1.6,a:1});line(c,p.map(([u,v])=>[u,v-h*.26]),{color:'#f6a592',w:1.8,a:.4});line(c,p.map(([u,v])=>[u,v+h*.5]),r()<.34?{color:'#fbe9d8',w:2.2+r()*2,a:.95}:{color:'#56101a',w:1.4,a:.55});y+=h;i++}
    for(const[y0,k]of[[-64,.11],[58,-.08]]){const p=[];for(let x=-470;x<=470;x+=26)p.push([x,y0+x*k+Math.sin(x/90)*9]);line(c,p,{color:'#fff3e4',w:6.5,a:.96});line(c,p.map(([u,v])=>[u,v+4]),{color:'#7a1a22',w:2,a:.4})}
    const g=c.createRadialGradient(-200,-110,30,0,0,520);g.addColorStop(0,'rgba(255,226,200,.34)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(50,0,10,.4)');c.fillStyle=g;c.fillRect(-470,-210,940,420)});
  const Dr=t=>.74*ease(t,dis,2.5,'out'),Dl=t=>.11*ease(t,dis+.2,1.9,'out'),rad=(a,t)=>{const co=Math.cos(a),si=Math.sin(a),w=co>0?clamp(co*3.2):clamp(-co*3.2),sc=co>0?Dr(t)*(.66+.34*(.5+.5*Math.cos(a*11+1)))*(.82+.36*nz(a*2.2+4)):Dl(t)*Math.pow(Math.abs(Math.sin(a*6+2)),1.6)*(.5+nz(a*3+1));return[(1-sc*w)*rx*Math.sign(co)*Math.pow(Math.abs(co),.62),(1-sc*w*.5)*ry*Math.sign(si)*Math.pow(Math.abs(si),.74)]};
  const SC=[...Array(46)].map((_,i)=>{const r=rng(i*5+2);return[r(),r(),r(),r()]});
  const meat=S.dyn((c,t)=>{const P=[];for(let i=0;i<200;i++)P.push(rad(i/200*6.2832,t));const path=(dx,dy)=>{c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy));c.closePath()},d=Dr(t)/.74;
    // the fluid turns cloudy where the tissue goes
    if(d>0){c.save();c.translate(rx*.62,6);c.scale(1,.44);const g=c.createRadialGradient(0,0,30,0,0,330);g.addColorStop(0,`rgba(255,250,228,${.62*d})`);g.addColorStop(.6,`rgba(255,244,206,${.3*d})`);g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,330,0,7);c.fill();c.restore()}
    c.fillStyle='rgba(60,26,0,.2)';path(12,40);c.fill();
    for(let i=7;i>0;i--){path(i*.4,i*4);c.fillStyle=mix('#9a3432','#4a0f12',i/7);c.fill()}
    c.save();path(0,0);c.clip();c.drawImage(TEX,-470,-210,940,420);c.restore();path(0,0);c.lineWidth=2.4;c.strokeStyle='rgba(255,214,196,.7)';c.stroke();
    // scraps and fine bubbles leave the eaten edge
    if(t>dis)SC.forEach(([a,b,e,f],i)=>{const right=i%6>0,A=(right?-1.25+a*2.5:Math.PI-1.1+a*2.2),[x,y]=rad(A,t),u=((t-dis)*(.5+.5*b)+f)%1,k=right?1:.5;if(!right&&t<dis+.3)return;put(c,bub(),x+Math.cos(A)*(6+34*u)*k,y+Math.sin(A)*(4+12*u)-16*u,(.07+.2*e)*(right?1:.7),0,Math.sin(Math.PI*u)*(right?.95:.6)*Math.min(1,(t-dis)*3));
      if(right&&i%3===0){const v=clamp((t-dis-.2-f*1.8)/1.3);if(v>0&&v<1){c.save();c.globalAlpha*=(1-v)*.9;c.translate(x+Math.cos(A)*(10+90*v),y+Math.sin(A)*(6+30*v));c.rotate(a*6+v*2);c.fillStyle=e>.5?'#b53a38':'#8c2028';c.beginPath();c.ellipse(0,0,9*(1-v*.5),4.5*(1-v*.5),0,0,7);c.fill();c.restore()}}})},{x:cx,y:cy-10,z:0});
  const bar=S.paper(G.rrect(-6,-262,12,528,5),{x:cx,y:cy-8,color:'gold',to:'gold2',z:14,lift:10,thick:3,rough:.3,plies:0});
  // two bottles
  const bottle=(s,x,big)=>{const g=free(S,[-150,-484,152,6],c=>{const body='M-52 -404 L52 -404 C54 -372 132 -372 134 -306 L134 -26 Q134 -2 108 -2 L-108 -2 Q-134 -2 -134 -26 L-134 -306 C-132 -372 -54 -372 -52 -404Z';
    cut(c,body,{color:'#dfeaf8',to:'#8fb0de',lift:0,rough:.5,th:6,paint:q=>{const f=q.createLinearGradient(-134,0,134,0);f.addColorStop(0,mix(s.m,'#1a1000',.25));f.addColorStop(.16,s.c);f.addColorStop(.34,mix(s.c,'#ffffff',.5));f.addColorStop(.6,s.c);f.addColorStop(1,s.m);q.fillStyle=f;q.fillRect(-140,-322,280,330);cut(q,G.ellipse(0,-322,124,13),{color:mix(s.c,'#ffffff',.55),to:s.c,lift:0,rough:0});q.fillStyle='rgba(255,255,255,.66)';q.beginPath();q.roundRect(-112,-330,15,300,7);q.fill();q.fillStyle='rgba(255,255,255,.3)';q.beginPath();q.roundRect(-90,-330,6,300,3);q.fill();q.fillStyle='rgba(20,30,70,.2)';q.fillRect(108,-380,40,390)}});
    cut(c,G.rrect(-58,-420,116,20,8),{color:'#cfe0f6',cyl:'x',lift:3,rough:.3});cut(c,G.rrect(-66,-480,132,64,10),{color:'#2a4a86',cyl:'x',lift:4,rough:.3});for(let i=0;i<13;i++){const u=-1+i/6;line(c,[[Math.sin(u*1.4)*63,-474],[Math.sin(u*1.4)*63,-424]],{color:'#0f1d3f',w:3,a:.55})}
    cut(c,G.rect(-135,-286,270,214),{color:'#fffaf0',to:'#e4d6b4',lift:4,rough:.6,paint:q=>{q.fillStyle='#1b3266';q.fillRect(-140,-288,280,46);q.fillStyle=metal(q,{x:-135,y:-240,w:270,h:6},'gold');q.fillRect(-140,-242,280,6);txt(q,'NaOCl',0,-254,32,{color:'#fff6dc',w:800,press:false});const g=q.createLinearGradient(-135,0,135,0);g.addColorStop(0,'rgba(30,20,0,.26)');g.addColorStop(.25,'rgba(255,255,255,.2)');g.addColorStop(.7,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(20,20,50,.34)');q.fillStyle=g;q.fillRect(-140,-290,280,230);q.fillStyle=s.m;q.fillRect(-140,-86,280,16)}});
    txt(c,big,0,-112,128,{color:'#14213f',w:800})},{x,y:934,s:1.1,z:-50,lift:24,res:1.3});return g};
  const bl=bottle(L,196,'1%'),br=bottle(Q,884,'5%');
  // on 'strongest bottle' the 5% bottle comes forward into the light; the 1% bottle stays in the shade
  const beam=S.glow({x:884,y:700,r:430,color:'#ffd873',a:0,z:-70}).to(st,{a:.85},.5,'out');
  br.to(st,{y:926,s:1.15},.55,'back').to(st+.6,{rot:-2.5},.5,'sine').to(st+1.1,{rot:0},.5,'sine');for(const k of bl.kids||[bl])k.to(st,{shade:.42},.6);
  const lab=S.tag('LAB',{x:540,y:668,size:46,color:'navy',z:-30}).sway({rot:1.2,period:5});
  on(t0,t1+.02,wall,glass,bench,dish,meat,bar,bl,br,beam,lab);
  S.cam.to(t0,{s:1,x:0,y:0},.02).to(t0+.1,{s:1.07,y:40},1.6,'io').to(so,{s:1,y:0},1.1,'io');
  S.sfx(dis,'drop',.7).sfx(dis+.7,'pop',.4).sfx(dis+1.5,'pop',.4).sfx(st,'whoosh',.5);
 });


 // ================= b3 + b4  the trial as it was: 43 molars on each side, a lesion at every root, one year; then the four teeth that make the gap =================
 // healed at one year: 31 of 43 (72.1%) and 35 of 43 (81.4%); 66 of 86 overall (76.7%)
 const HEAL=[31,35],TX=[-262,262],RF=r=>lerp(.94,1.02,r/5),RY=[0,1,2,3,4,5].map(r=>748+[0,73,148,226,307,391][r]),spot=(s,k)=>{const r=Math.floor(k/8),f=RF(r);return[540+(TX[s]+((s?7-k%8:k%8)-3.5)*60)*f,RY[r],f]};
 const trial=S.group({order:6});
 beat('b3',()=>{
  const t0=B.b3.t0,t1=B.b5.t0+.1,ran=at('b3','randomized')-.1,yr=at('b3','year')-.06,hl=at('b3','healing')-.15,ni=at('b3','nine')-.08,hi=at('b3','higher')+.12,cov=t0-.3;
  const g4=at('b4','gap')-.12,sg=at('b4','significant')-.62,sm=at('b4','small')-.08,re=at('b4','real')-.10;
  // two trays, tilted toward us, 43 places each, the light raking in from the upper left
  const PF=y=>lerp(.925,1.035,(y-624)/672),tray=(s,o)=>[[624,1296].flatMap((y,j)=>{const f=PF(y),a=[540+(TX[s]-250-o)*f,y+(j?o:-o)*.9],b=[540+(TX[s]+250+o)*f,y+(j?o:-o)*.9];return j?[b,a]:[a,b]})];
  const board=free(S,[-160,420,1240,1500],c=>{const g=c.createLinearGradient(0,420,0,1500);g.addColorStop(0,'#1a2e5e');g.addColorStop(1,'#0a1228');c.fillStyle=g;c.fillRect(-170,410,1420,1100);
    for(let j=0;j<16;j++)line(c,[[-170,470+j*68],[1250,466+j*68]],{color:'#4a70b4',w:1.4,a:.14});
    for(const[i,s]of SIDES.entries()){cut(c,tray(i,8),{color:mix(s.m,'#ffffff',.1),to:s.k,lift:22,th:9,rough:.7});cut(c,tray(i,0),{color:'#2b4d96',to:'#13224a',lift:4,rough:.5,paint:q=>{const l=q.createLinearGradient(40,620,700,1300);l.addColorStop(0,'rgba(170,205,255,.32)');l.addColorStop(.45,'rgba(120,160,230,.05)');l.addColorStop(1,'rgba(2,6,24,.42)');q.fillStyle=l;q.fillRect(-100,600,1300,720)}});
     for(let k=0;k<43;k++){const[X,Y,f]=spot(i,k);hole(c,G.rrect(X-25*f,Y-28*f,50*f,63*f,14*f),{color:'#0a132c',to:'#172a5e',depth:7,rough:.2,sh:.9})}}
    const v=c.createRadialGradient(330,800,120,540,960,820);v.addColorStop(0,'rgba(255,236,190,.10)');v.addColorStop(.5,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(2,5,20,.5)');c.fillStyle=v;c.fillRect(-170,410,1420,1100)},{lift:0,shadow:0,res:1.1});
  // one molar: white crown down to a cut cervical line, two cream roots; behind its tips either the lesion or healed bone
  const RT='M-20 -6 C-23 6 -22 20 -17 30 C-15 34 -10 34 -9 29 C-7 18 -5 10 0 8 C5 10 7 18 9 29 C10 34 15 34 17 30 C22 20 23 6 20 -6Z',CR='M-21 -5 C-28 -15 -27 -31 -16 -33 C-9 -34 -6 -28 0 -28 C6 -28 9 -34 16 -33 C27 -31 28 -15 21 -5 C12 -1 -12 -1 -21 -5Z';
  const TOO=stamp(72,92,2.6,c=>{c.fillStyle='rgba(2,6,24,.5)';c.filter='blur(3px)';c.beginPath();c.ellipse(7,9,22,30,0,0,7);c.fill();c.filter='none';cut(c,RT,{color:'#f1dfb0',to:'#c6a66a',lift:2,rough:.2,th:2});for(const x of[-13,13])line(c,[[x*.8,2],[x,14],[x,26]],{color:'#8a6a34',w:1.6,a:.45});cut(c,CR,{color:'#ffffff',to:'#e9e2cf',lift:2.4,rough:.2,th:1.4});line(c,[[-20,-5],[0,-2],[20,-5]],{color:'#9a7a44',w:1.8,a:.8});line(c,[[-17,-27],[-21,-19],[-19,-11]],{color:'#ffffff',w:3,a:.9});line(c,[[0,-27],[0,-12]],{color:'#b9ad92',w:1.6,a:.6})});
  const LES=stamp(72,92,2.6,c=>{for(const x of[-13,13]){cut(c,G.blob(x,31,12.5,11,{seed:x+20,amp:.1}),{color:'#d0343c',to:'#8e1a26',lift:1.4,rough:.3,th:1});cut(c,G.ellipse(x,31.5,7.5,6.5),{color:'#5a0f1a',to:'#2c060c',lift:0,rough:.2,th:0,rim:0})}});
  const BON=stamp(72,92,2.6,c=>{for(const x of[-13,13]){cut(c,G.ellipse(x,30,11,9.5),{color:'#f3e3b8',to:'#cdb27a',lift:1,rough:.3,th:1});for(const[a,b]of[[-4,3],[4,4],[0,7]])dot(c,x+a,30+b,1.5,'#9a7a44',.55)}});
  const r=rng(19),left=[43,43],deal=[];for(let i=0;i<86;i++){const s=r()*(left[0]+left[1])<left[0]?0:1,a=r()*6.283,d=Math.sqrt(r());deal.push({s,k:43-left[s]--,t:ran+i*.0205,j:r(),px:540+Math.cos(a)*d*190,py:940+Math.sin(a)*d*225,pr:(r()-.5)*2.6})}
  const four=d=>d.s===1&&d.k>=31&&d.k<35;
  const teeth=S.dyn((c,t)=>{for(const d of deal){const u=clamp((t-d.t)/.42),e=E.out(u),[X,Y,f]=spot(d.s,d.k),x=lerp(d.px,X,e),y=lerp(d.py,Y,e)-Math.sin(u*Math.PI)*46,ok=d.k<HEAL[d.s],h=ease(t,yr+.16+d.k*.024+d.j*.12,.38,'io'),F=four(d),up=F?ease(t,re,.22,'out')*(1-.35*ease(t,re+.22,.3,'io')):0,k=lerp(1,f,e)*(.88+.1*up),ro=(1-e)*d.pr;
     const l=ok?1-h:1+.16*Math.sin(clamp((t-hl-d.j*.2)/.5)*Math.PI);if(up>0){c.save();c.globalAlpha*=.5*up;c.fillStyle='#02061a';c.beginPath();c.ellipse(x+8,y+12,26*k,34*k,0,0,7);c.fill();c.restore()}
     const yy=y-20*up;if(ok&&h>0)put(c,BON,x,yy,k,ro,h);if(l>.02)put(c,LES,x,yy,k*Math.min(l,1.16),ro,Math.min(1,l));put(c,TOO,x,yy,k,ro)}},{});
  // the four teeth: gold frames where they healed, empty dashes where the same places did not
  const rings=S.dyn((c,t)=>{for(let k=31;k<35;k++){const a=ease(t,g4+.1+(k-31)*.07,.3,'back');if(a<=0)continue;for(const s of[0,1]){const[X,Y,f]=spot(s,k),w=(27+4*(1-a))*f,h=(35+4*(1-a))*f;c.save();c.globalAlpha*=clamp(a);c.lineWidth=s?5.5:3.6;if(!s)c.setLineDash([8,6]);for(const[o,v]of[[2.6,'rgba(4,8,26,.7)'],[0,s?'#ffc93e':'#cfe0f5']]){c.strokeStyle=v;c.beginPath();c.roundRect(X-w,Y-h+o+1,2*w,2*h,15);c.stroke()}c.restore()}}},{});
  const pill=(i,v)=>free(S,[-84,-44,84,48],c=>{cut(c,G.rrect(-80,-40,160,80,40),{color:'#27488c',to:'#14234a',lift:0,rough:.4,th:4});cut(c,G.add(G.rrect(-74,-34,148,68,34),G.rrect(-71,-31,142,62,31)),{color:SIDES[i].c,to:SIDES[i].m,lift:1,rough:.2,th:0});txt(c,v,0,23,64,{color:SIDES[i].c,w:800})},{x:540+TX[i]*.9,y:672,lift:16,res:1.5});
  const p1=pill(0,'1%'),p5=pill(1,'5%');
  // the results stand in the free places of the last row
  const NX=[322,758],n72=S.text('72%',{x:NX[0],y:1196,size:100,color:'#fff6da',lift:9}),n81=S.text('81%',{x:NX[1],y:1196,size:100,color:'yellow',lift:9}),hd=[0,1].map(i=>S.text('healed',{x:NX[i],y:1250,size:40,color:'cream',lift:4}));
  const nine=S.tag('9 points',{x:540,y:1166,size:50,color:'gold'}),four4=S.tag('4 teeth',{x:726,y:672,size:44,color:'gold'}),nots=S.tag('Not\nsignificant',{x:540,y:1170,size:38,color:'cream'}),m86=S.tag('86 molars',{x:398,y:672,size:44,color:'cream'});
  trial.add(board,teeth,rings,p1,p5,n72,n81,...hd,nine,four4,nots,m86);
  [n72,n81].forEach((n,i)=>{n.from(hl+.06+i*.2,{s:1.6,a:0},.34,'back').sfx(hl+.16+i*.2,'tap',.7);hd[i].from(hl+.16+i*.2,{a:0,y:'+=24'},.3)});
  p1.from(ran-.3,{s:.3,a:0},.32,'back');p5.from(ran-.2,{s:.3,a:0},.32,'back');
  nine.from(ni,{s:.3,a:0},.36,'back').sfx(ni+.05,'pop',.7);four4.from(g4+.36,{s:.3,a:0},.34,'back').sfx(g4+.4,'pop',.7);
  nine.exit(sg,{a:0,s:.6},.18);nots.from(sg+.14,{s:.3,a:0},.36,'back').sfx(sg+.2,'thud',.6);
  p1.to(g4-.2,{x:152},.34,'io');p5.to(g4-.2,{x:928},.34,'io');
  m86.from(sm,{s:.3,a:0},.36,'back').sfx(sm+.05,'pop',.6);four4.to(re,{s:1.16},.16,'out').to(re+.18,{s:1},.4,'spring');S.sfx(re,'tap',.7);
  S.sfx(ran,'whoosh',.4);for(let i=0;i<9;i++)S.sfx(ran+.3+i*.19,'tick',.25);S.sfx(yr+.2,'slide',.5);
  // close up, for a second: the same molar with clean bone at its tips, and with the lesion still there
  const ins=S.group({x:540,y:900,order:7}),IS=.46,IX=[-150,150],IY=-46;
  ins.add(free(S,[-330,-232,330,236],c=>{cut(c,G.rrect(-322,-224,644,448,30),{color:'#2a4c94',to:'#0f1c40',lift:0,rough:.6,th:7});cut(c,G.add(G.rrect(-310,-212,620,424,22),G.rrect(-305,-207,610,414,19)),{color:'gold',to:'gold2',lift:1.5,rough:.2,th:0});
    IX.forEach((X,i)=>{c.save();trace(c,G.rrect(X-132,IY+6,264,178,14));c.clip();sponge(c,X-140,IY-4,280,196,{seed:5+i,g:30,strut:5.6,rim:0});c.restore();c.save();c.translate(X,IY);c.scale(IS,IS);hole(c,G.offset(svg(D.lowerMolar),10).map(p=>p.map(([a,b])=>[a,Math.max(b,26)])),{color:'#5a2c20',to:'#3a1a14',depth:5,rough:.1});c.restore();
     if(i)for(const[a,b,sd]of[[-106,346,6],[117,348,9]]){c.save();c.translate(X+a*IS,IY+b*IS);const bl=G.blob(0,2,34,27,{seed:sd,amp:.16,lobes:4});hole(c,G.offset(bl,3),{color:'#3a1512',depth:5,rough:.2});cut(c,bl,{color:'#b23a3e',to:'#701a24',lift:1.4,rough:.3,rim:1});cut(c,G.offset(bl,-7),{color:'#d2625a',to:'#9c2c32',lift:1.4,rough:.3,rim:.8});c.restore()}
     txt(c,i?'Not healed':'Healed',X,196,40,{color:i?'#ffd0c0':'#fff3cf',w:800})})},{lift:30,res:1.3}),...IX.map(X=>K.tooth(S,{x:X,y:IY,s:IS,cut:false})));
  ins.from(hi,{s:.2,a:0,y:1100},.34,'back').exit(B.b3.t1+.12,{s:.3,a:0,y:1100},.26);S.sfx(hi,'pop',.6);
  S.cam.to(cov,{s:1,y:0,x:0},.02);on(cov,t1,trial,ins);trial.from(cov,{y:1000},.34,'out');S.sfx(cov,'slide',.7);
 });

 // ================= b5  two recall films on the light box: root-filled molars, a sound ligament line, the share with no apical lesion on the side rail =================
 beat('b5',()=>{
  const t0=B.b5.t0-.24,t1=B.b6.t0,sw=at('b5','Swedish')-.08,ye=at('b5','Years')-.08,le=at('b5','leaned')-.05,ot=at('b5','other')-.06,sg=at('b5','significant')-.05,ei=at('b5','either')-.1;
  const FX=[300,780],FW=320,FT=690,FB=1150,U=(FB-FT)/100,TS=.62,JY=898,V=[74,64.1],RX=[92,988],room=S.group({order:41}),add=(...n)=>{room.add(...n);return n[0]};
  add(free(S,[-160,420,1240,1500],c=>{const g=c.createLinearGradient(0,420,0,1500);g.addColorStop(0,'#16284f');g.addColorStop(1,'#070d20');c.fillStyle=g;c.fillRect(-170,410,1420,1100);cut(c,G.rrect(20,640,1040,676,26),{color:'#24407c',to:'#0e1a3c',lift:10,th:6,rough:.6,paint:q=>{for(let i=0;i<9;i++)line(q,[[20,700+i*70],[1060,700+i*70]],{color:'#0a1330',w:2,a:.3})}});cut(c,G.add(G.rrect(32,652,1016,652,18),G.rrect(36,656,1008,644,15)),{color:'gold',to:'gold2',lift:1.5,rough:.2,th:0});
    for(const x of[58,1022])for(const y of[678,1280]){cut(c,G.ellipse(x,y,7),{color:'gold',to:'gold2',lift:2,rough:0});line(c,[[x-4,y-3],[x+4,y+3]],{color:'#5a3408',w:2,a:.8})}},{lift:0,shadow:0,res:1}));
  // a recall radiograph: crown and core, gutta-percha in both canals ending just short of the apex, lamina dura unbroken around both root tips
  const film=(x,i)=>free(S,[x-FW/2-22,FT-52,x+FW/2+22,FB+22],c=>{const Tf=sh=>G.tf(typeof sh==='string'?svg(sh):sh,{x,y:JY,s:TS});
    cut(c,G.rrect(x-FW/2-13,FT-13,FW+26,FB-FT+26,13),{color:'#eaf4ff',to:'#9cc0f2',lift:0,rough:.2,th:3});
    c.save();trace(c,G.rrect(x-FW/2,FT,FW,FB-FT,9));c.clip();const g=c.createLinearGradient(0,FT,0,FB);g.addColorStop(0,'#060d22');g.addColorStop(1,'#0e1d44');c.fillStyle=g;c.fillRect(x-FW/2,FT,FW,FB-FT);
    const cr=v=>JY+(30-20*Math.pow(Math.abs(v-x)/170,2))*TS,X=[];for(let v=x-FW/2-8;v<=x+FW/2+8;v+=8)X.push(v);
    c.save();trace(c,[[...X.map(v=>[v,cr(v)]),[x+FW/2+10,FB+10],[x-FW/2-10,FB+10]]]);c.clip();sponge(c,x-FW/2-20,JY-20,FW+40,FB-JY+50,{seed:14+i,g:27,strut:5,rim:0,top:'#86aae6',to:'#5179bf',mid:'#32569a',deep:'#0b183a'});c.restore();line(c,X.map(v=>[v,cr(v)+2]),{color:'#cfe2fb',w:5,a:.95});
    c.save();c.beginPath();c.rect(x-200,JY+24*TS,400,600);c.clip();cut(c,Tf(G.offset(svg(D.lowerMolar),20)),{color:'#dbe9fc',to:'#a9c6f0',lift:3,rough:.1,rim:1});hole(c,Tf(G.offset(svg(D.lowerMolar),9)),{color:'#071230',depth:4,rough:.1});c.restore();
    cut(c,Tf(D.lowerMolar),{color:'#9bbaea',to:'#688fce',lift:0,rough:.1,th:0,rim:.8});
    cut(c,Tf(D.lowerMolarCrown),{color:'#e3eefc',to:'#b4cbef',lift:0,rough:.1,th:0,rim:1.6});
    cut(c,Tf(G.smooth([[-62,-46],[-66,-120],[-54,-196],[0,-210],[54,-196],[66,-120],[62,-46],[22,-38],[-22,-38]],true)),{color:'#ffffff',to:'#eef5ff',lift:0,rough:0,th:0,rim:0});
    for(const k of[0,1])cut(c,Tf([canal(k,HWP.map(h=>h*.86))]),{color:'#ffffff',to:'#f1f6ff',lift:0,rough:0,th:0,rim:0});
    c.fillStyle='rgba(255,255,255,.07)';c.beginPath();c.moveTo(x-40,FT);c.lineTo(x+70,FT);c.lineTo(x-90,FB);c.lineTo(x-200,FB);c.fill();c.restore();
    c.strokeStyle='#040a1c';c.lineWidth=3;trace(c,G.rrect(x-FW/2,FT,FW,FB-FT,9));c.stroke();
    for(const d of[-1,1])cut(c,G.rrect(x+d*96-22,FT-40,44,58,8),{color:'steel',lift:5,rough:.3,cyl:'y'})},{lift:16,res:1.3,tex:.15});
  const fm=FX.map((x,i)=>add(film(x,i)).from(t0+.05+i*.13,{y:-900,rot:i?7:-7},.46,'out').to(t0+.51+i*.13,{y:'+=7'},.08,'out').to(t0+.59+i*.13,{y:'-=7'},.14,'io'));S.sfx(t0+.45,'thud',.6).sfx(t0+.6,'thud',.5);
  // the side rail: an engraved scale from 0 to 100 and a gold slider, both films on the same zero
  FX.forEach((x,i)=>{const rx=RX[i],s=SIDES[i];add(free(S,[rx-44,FT-52,rx+44,FB+34],c=>{cut(c,G.rrect(rx-36,FT-44,72,FB-FT+70,14),{color:'#2a4a8e',to:'#101d42',lift:0,rough:.5,th:4});hole(c,G.rrect(rx-9,FT+8,18,FB-FT-4,9),{color:'#081029',to:'#12224c',depth:5,rough:.1});
      for(let k=0;k<10;k++){const y=FB-k*10*U,w=k%5?10:17;for(const d of[-1,1])line(c,[[rx+d*13,y],[rx+d*(13+w),y]],{color:'#f2cf72',w:k%5?2.4:3.6,a:.95})}},{lift:10,res:1.4}));
    
    add(S.dyn((c,t)=>{const v=V[i]*ease(t,ye+.12,Math.min(1.5,ot-ye-.3),'io')+(i?5*Math.sin(clamp((t-ei)/.5)*Math.PI)*(1-clamp((t-ei)/.5)):0),y=FB-v*U;if(v<.3)return;const g=c.createLinearGradient(0,y,0,FB);g.addColorStop(0,mix(s.c,'#ffffff',.3));g.addColorStop(1,s.m);c.fillStyle=g;c.beginPath();c.roundRect(rx-7,y,14,FB-y,7);c.fill();
      c.save();c.translate(rx,y);c.shadowColor='rgba(2,6,24,.6)';c.shadowBlur=8;c.shadowOffsetY=4;const d=i?-1:1;c.fillStyle='#ffd35c';c.beginPath();c.moveTo(-d*30,-15);c.lineTo(d*30,-15);c.lineTo(d*52,0);c.lineTo(d*30,15);c.lineTo(-d*30,15);c.closePath();c.fill();c.shadowColor='transparent';c.fillStyle='#8a5a0c';c.fillRect(-22,-2,44,4);c.fillStyle='rgba(255,255,255,.6)';c.fillRect(-26,-12,52,3);c.restore()},{}))});
  {FX.forEach((x,i)=>add(S.glow({x,y:920,r:330,color:'#bcd8ff',a:.16})))}
  // a small Swedish flag between the films
  const fl=S.group({x:474,y:1004,s:.8});add(fl);fl.add(free(S,[-10,-262,10,40],c=>{cut(c,G.rrect(-4.5,-244,9,284,4),{color:'steel',cyl:'x',lift:0,rough:.1});cut(c,G.ellipse(0,-250,9),{color:'gold',lift:2,rough:0})},{lift:8}),
   S.dyn((c,t)=>{const n=18,w=168,h=104;for(let i=0;i<n;i++){const x=i*w/n,k=i/n,y=Math.sin(t*3.4-k*5)*7*k,y2=Math.sin(t*3.4-(k+1/n)*5)*7*(k+1/n),sl=(y2-y)/(w/n);c.save();c.transform(1,sl,0,1,4+x,-236+y);const inC=x+w/n>w*.3&&x<w*.42;c.fillStyle=inC?'#ffcc33':'#1f66b0';c.fillRect(0,0,w/n+.8,h);c.fillStyle='#ffcc33';c.fillRect(0,h*.42,w/n+.8,h*.17);c.fillStyle=`rgba(${sl>0?'4,10,34':'255,255,255'},${Math.min(.34,Math.abs(sl)*1.1)})`;c.fillRect(0,0,w/n+.8,h);c.restore()}},{}));
  fl.from(sw,{y:1500},.5,'back');
  // the strengths this trial used hang on the film clips from the first frame
  [['0.5%',0],['3%',1]].forEach(([v,i])=>{const p=free(S,[-112,-50,112,54],c=>{cut(c,G.rrect(-108,-46,216,92,46),{color:'#27488c',to:'#14234a',lift:0,rough:.4,th:4});cut(c,G.add(G.rrect(-101,-39,202,78,39),G.rrect(-98,-36,196,72,36)),{color:SIDES[i].c,to:SIDES[i].m,lift:1,rough:.2,th:0});txt(c,v,0,26,72,{color:SIDES[i].c,w:800})},{x:FX[i],y:668,lift:18,res:1.4});add(p);p.from(t0+.05+i*.13,{y:-922},.46,'out')});
  // results
  [['74%',0],['64%',1]].forEach(([v,i])=>{const s=SIDES[i];add(free(S,[-118,-66,120,70],c=>{cut(c,G.rrect(-113,-61,226,122,18),{color:mix(s.c,'#ffffff',.25),to:s.m,lift:0,rough:.6,th:5});txt(c,v,0,38,112,{color:'#14213f',w:800,max:208})},{x:FX[i]+(i?24:-24),y:1232,lift:20,res:1.4})).from(le-.1+i*.14,{s:1.7,a:0},.36,'back').sfx(le+.05+i*.14,'tap',.6)});
  add(S.tag('No apical\nlesion',{x:540,y:1222,size:40,color:'navy',sub:'at about 6 years'})).from(ye+.35,{y:'+=240',a:0},.6,'back');
  add(S.tag('Not\nsignificant',{x:540,y:1080,size:40,color:'cream'})).from(sg-.5,{s:.3,a:0},.36,'back');
  room.set(-1,{y:-1150}).to(t0,{y:0},.4,'out');on(t0,t1+.5,room);room.to(t1-.06,{y:-1150},.5,'in');trial.to(t0+.08,{y:1000},.3,'in');
  S.cam.to(t0,{s:1,y:0,x:0},.4,'io').to(ye,{s:1.03,y:6},3,'sine').to(t1-.3,{s:1,y:0},.3,'io');
  S.sfx(t0,'slide',.9).sfx(sw,'tick',.6).sfx(ye,'whoosh',.5).sfx(ei,'tick',.7).sfx(sg,'snip',.6);
 });

 // ================= b6  two patients in the chair, one molar between them: the pain changes sides with the state of the pulp =================
 // a paper portrait in three-quarter view, looking toward +x: planes for brow, nose, cheek and jaw; calm and in pain; a hand for the sore side
 const portrait=({sk,hi,sh,dp,hair,hairTo,long,cloth,clothTo,lip,x,y,s=1,flip=false})=>{const g=S.group({x,y,s,z:-14}),SK={rough:.35,th:3};
  const HEAD='M10 -318 C70 -318 112 -282 120 -228 C124 -204 117 -190 121 -172 C128 -152 127 -124 122 -100 C118 -60 108 -20 80 12 C60 34 28 40 2 30 C-40 14 -78 -16 -92 -60 C-120 -80 -150 -150 -146 -214 C-140 -280 -70 -320 10 -318Z';
  const base=free(S,[-290,-372,290,470],c=>{
    if(long)cut(c,'M-150 -260 C-206 -150 -214 40 -176 214 L-20 214 C-40 80 -30 -60 10 -220Z',{color:hair,to:hairTo,lift:7,rough:.5,th:5});
    cut(c,'M-268 470 C-268 280 -204 170 -92 136 L66 136 C178 170 246 280 246 470Z',{color:cloth,to:clothTo,lift:9,rough:.6,th:6,paint:q=>{cut(q,'M-96 132 C-60 190 34 190 70 132 L84 150 C40 222 -64 222 -112 150Z',{color:mix(cloth,'#ffffff',.25),to:cloth,lift:3,rough:.4,th:2})}});
    cut(c,'M-72 -50 L-84 136 C-44 178 30 178 64 136 L50 -24Z',{color:sh,to:dp,lift:3,...SK});
    // the bib and its chain
    for(const d of[-1,1])line(c,[[d*74+(d<0?-8:0),128],[d*108,176],[d*132,232]],{color:'#dfe9f8',w:5,a:.9});
    cut(c,'M-170 226 L150 226 Q160 226 162 238 L176 470 L-190 470 L-180 238 Q-178 226 -170 226Z',{color:'#dcebfb',to:'#9dbbe6',lift:6,rough:.5,th:3,paint:q=>{for(let i=0;i<9;i++)line(q,[[-190,262+i*26],[180,262+i*26]],{color:'#7fa0d4',w:1.6,a:.35});for(let i=0;i<13;i++)line(q,[[-170+i*28,228],[-176+i*29,470]],{color:'#7fa0d4',w:1.6,a:.28})}});
    for(const d of[-1,1])cut(c,G.rrect(d*132-16,214,32,30,6),{color:'steel',lift:3,rough:.2,cyl:'x'});
    // the head: a lit front plane, a shaded side plane from temple to jaw, the shadow under the cheekbone
    cut(c,HEAD,{color:hi,to:sk,lift:11,rough:.4,th:5,paint:q=>{
      cut(q,'M-146 -214 C-150 -150 -120 -80 -92 -60 C-78 -16 -40 14 2 30 C24 38 48 36 66 24 C30 20 0 4 -22 -24 C-46 -56 -52 -110 -46 -170 C-42 -214 -24 -250 0 -276 C-60 -290 -130 -268 -146 -214Z',{color:sk,to:sh,lift:0,rough:.2,th:0,rim:0});
      cut(q,'M-22 -24 C0 4 30 20 66 24 C74 18 80 12 84 6 C52 4 26 -10 8 -34 C-2 -50 -4 -70 2 -92 C-12 -76 -24 -52 -22 -24Z',{color:sh,to:dp,lift:0,rough:.2,th:0,rim:0,a:.8});
      cut(q,'M60 -110 C84 -104 104 -96 120 -84 C116 -64 110 -44 100 -24 C92 -50 78 -80 60 -110Z',{color:sk,to:sh,lift:0,rough:.2,th:0,rim:0,a:.7});
      cut(q,'M-6 -214 C30 -226 80 -224 116 -206 C118 -196 118 -188 120 -178 C84 -194 34 -198 -4 -188Z',{color:sk,to:sk,lift:0,rough:.2,th:0,rim:0,a:.55})}});
    // ear
    cut(c,'M-96 -160 C-130 -176 -146 -130 -130 -96 C-120 -74 -100 -74 -94 -94Z',{color:sk,to:sh,lift:4,...SK,paint:q=>cut(q,'M-104 -142 C-124 -146 -130 -118 -120 -102 C-116 -112 -116 -128 -104 -142Z',{color:dp,lift:0,rough:.1,th:0,rim:0,a:.7})});
    // nose: bridge, tip and wing as one raised piece, its shadow on the lip
    cut(c,'M88 -92 C96 -84 108 -80 114 -84 C112 -72 98 -66 86 -70Z',{color:dp,lift:0,rough:.1,th:0,rim:0,a:.6});
    cut(c,'M76 -196 C86 -160 104 -128 118 -104 C124 -92 114 -80 100 -82 C92 -84 86 -78 78 -84 C70 -90 72 -102 76 -112 C72 -140 66 -168 76 -196Z',{color:hi,to:sk,lift:4,rough:.2,th:2});
    dot(c,100,-87,3.6,dp,.75);
    // hair
    if(long){cut(c,'M-152 -200 C-168 -312 -60 -362 34 -346 C96 -336 128 -290 126 -238 C96 -284 44 -300 -4 -280 C-40 -264 -56 -214 -58 -150 C-62 -60 -84 60 -120 200 L-190 200 C-176 60 -170 -80 -152 -200Z',{color:hair,to:hairTo,lift:8,rough:.5,th:5,paint:q=>{for(const[a,b,e,f]of[[-110,-250,-150,160],[-60,-300,-106,120]])line(q,[[a,b],[(a+e)/2-22,(b+f)/2-40],[e,f]],{color:'#ffffff',w:9,a:.07})}})}
    else cut(c,'M-150 -196 C-166 -306 -62 -360 32 -344 C96 -334 130 -288 124 -234 C98 -274 50 -292 0 -280 C-44 -268 -64 -226 -70 -176 C-78 -150 -90 -150 -98 -164 C-116 -160 -136 -172 -150 -196Z',{color:hair,to:hairTo,lift:8,rough:.5,th:5,paint:q=>{for(const[a,b,e,f]of[[-120,-270,-30,-322],[-90,-230,20,-300]])line(q,[[a,b],[(a+e)/2-10,(b+f)/2-22],[e,f]],{color:'#ffffff',w:10,a:.12})}})},{lift:16,res:1.3});
  const eye=(c,X,Y,w,h,shut)=>{if(shut){cut(c,G.strip([[X-w,Y-2],[X-w*.3,Y+h*.5],[X+w*.4,Y+h*.5],[X+w,Y-3]],[3,6.5,6.5,3]),{color:dp,to:mix(dp,'#20100a',.5),lift:1,rough:.1,th:0});return}
    cut(c,G.ellipse(X,Y,w,h),{color:'#fbf6ee',to:'#d9d2c6',lift:0,rough:.1,th:0,rim:0});c.save();trace(c,G.ellipse(X,Y,w,h));c.clip();cut(c,G.ellipse(X+w*.22,Y-1,h*1.02,h*1.02),{color:'#5a3a22',to:'#20120a',lift:0,rough:.1,th:0,rim:0});dot(c,X+w*.22,Y-1,h*.44,'#0a0604',1);dot(c,X+w*.22-h*.34,Y-h*.4,h*.24,'#ffffff',.95);c.restore();
    cut(c,G.strip([[X-w-3,Y+2],[X-w*.4,Y-h-2],[X+w*.45,Y-h-2],[X+w+3,Y+1]],[4,7,7,4]),{color:dp,to:mix(dp,'#20100a',.4),lift:1.4,rough:.1,th:0});line(c,[[X-w,Y-h-9],[X,Y-h-13],[X+w,Y-h-8]],{color:dp,w:2.6,a:.5});line(c,[[X-w*.8,Y+h+2],[X,Y+h+4],[X+w*.8,Y+h+1]],{color:dp,w:2.4,a:.35})};
  const brow=(c,p,w)=>cut(c,G.strip(p,w),{color:mix(hair,'#2a1a10',.4),to:mix(hairTo,'#1a0e08',.4),lift:2,rough:.3,th:1});
  const calm=free(S,[-30,-230,140,0],c=>{eye(c,30,-166,23,10);eye(c,98,-168,14,9);brow(c,[[-2,-196],[26,-206],[62,-198]],[7,12,6]);brow(c,[[86,-200],[104,-204],[120,-194]],[6,9,5]);
    c.save();c.translate(84,-36);cut(c,'M-30 0 C-14 -10 -5 -7 0 -4 C5 -7 12 -10 22 -1 C10 4 -14 5 -30 0Z',{color:mix(lip,'#3a1010',.25),to:mix(lip,'#3a1010',.45),lift:1.5,rough:.2,th:1});cut(c,'M-28 2 C-12 17 10 16 20 1 C8 6 -12 7 -28 2Z',{color:mix(lip,'#ffffff',.18),to:lip,lift:1.5,rough:.2,th:1});line(c,[[-10,18],[-2,21],[8,18]],{color:dp,w:3,a:.4});c.restore()},{lift:4,res:1.6});
  const pain=free(S,[-36,-236,140,6],c=>{eye(c,30,-162,24,9,1);eye(c,98,-164,15,8,1);brow(c,[[-4,-188],[30,-190],[66,-176]],[7,12,7]);brow(c,[[84,-178],[104,-190],[120,-190]],[7,9,5]);
    c.save();c.translate(84,-34);cut(c,'M-32 -3 C-16 -13 12 -13 24 -4 C30 8 22 19 -2 19 C-24 19 -36 9 -32 -3Z',{color:mix(lip,'#3a1010',.3),to:mix(lip,'#3a1010',.5),lift:2,rough:.2,th:1.4});hole(c,svg('M-25 -1 C-12 -7 10 -7 19 -1 C22 6 16 12 -2 12 C-18 12 -27 6 -25 -1Z'),{color:'#3a0e12',depth:3,rough:0});cut(c,'M-24 -1 C-12 -6 10 -6 18 -1 L17 4 C6 1 -12 1 -23 4Z',{color:'#fffaf0',to:'#e4dccb',lift:0,rough:0,th:0,rim:0});for(const u of[-12,-3,6])line(c,[[u,-3],[u,2]],{color:'#b9ad92',w:1.2,a:.7});c.restore();
    line(c,[[52,-58],[46,-36],[52,-14]],{color:dp,w:3.4,a:.45})},{lift:4,res:1.6});
  // the hand on the jaw: four fingers along the cheek, the thumb under the angle of the mandible
  const hand=free(S,[-300,-150,60,400],c=>{cut(c,G.strip([[-250,400],[-190,250],[-110,110]],[120,96]),{color:cloth,to:clothTo,lift:8,rough:.6,th:5});cut(c,G.strip([[-128,140],[-84,60]],[78,70]),{color:sk,to:sh,lift:4,...SK});cut(c,G.blob(-62,14,54,60,{seed:5,amp:.05}),{color:hi,to:sk,lift:6,...SK});
    [[-98,-16,-112,-92],[-72,-30,-76,-124],[-44,-32,-40,-126],[-18,-22,-6,-104]].forEach(([a,b,e,f],i)=>{cut(c,G.add(G.strip([[a,b+20],[a,b],[e,f]],[27,26,23]),G.ellipse(e,f,11.5)),{color:hi,to:sk,lift:5,...SK,paint:q=>{for(const u of[.42,.72])line(q,[[lerp(a,e,u)-9,lerp(b,f,u)],[lerp(a,e,u)+9,lerp(b,f,u)+1]],{color:dp,w:2,a:.3});}})})},{lift:12,res:1.4});
  // where it hurts: a small red pulse at the angle of the mandible
  const pulse=S.dyn((c,t)=>{const a=pulse.on?pulse.on(t):0;if(a<=0)return;const g=c.createRadialGradient(-96,-36,4,-96,-36,110);g.addColorStop(0,`rgba(255,70,50,${.55*a})`);g.addColorStop(1,'rgba(255,70,50,0)');c.fillStyle=g;c.fillRect(-220,-160,250,250);c.lineCap='round';for(let k=0;k<3;k++){const u=((t*1.25)+k/3)%1,r=26+u*62;c.strokeStyle=`rgba(232,52,44,${a*Math.sin(Math.PI*u)})`;c.lineWidth=7-3*u;c.beginPath();c.arc(-96,-36,r,Math.PI*.62,Math.PI*1.3);c.stroke()}dot(c,-96,-36,9,'#e5342c',a)},{});
  g.add(base,calm,pain,hand,pulse);if(flip)g.set(-1,{sx:-1});pain.set(-1,{a:0});hand.set(-1,{x:-60,y:420,rot:-16});
  g.hurt=(t,o)=>{calm.set(t,{a:0});pain.set(t,{a:1});hand.to(t-.08,{x:0,y:0,rot:0},.42,'back');g.to(t,{rot:flip?-3:3,y:y+8},.3,'out').to(t+.6,{rot:flip?-2:2},.6,'sine');pulse.on=(q=>u=>Math.max(q(u),clamp((u-t-.1)/.25)*clamp((o-u)/.25)))(pulse.on||(()=>0));
   if(o<1e8){calm.set(o,{a:1});pain.set(o,{a:0});hand.to(o-.05,{x:-60,y:420,rot:-16},.4,'in');g.to(o,{rot:0,y},.4,'io')}return g};return g};
 beat('b6',()=>{
  const t0=B.b6.t0-.14,t1=B.b7.t0+.36,sp=at('b6','split')-.06,we=at('b6','weaker')-.06,hu=at('b6','hurt')-.06,ne=at('b6','necrotic')-.08,bu=at('b6','but')-.1,mo=at('b6','more')-.06,ir=at('b6','irreversible')-.08,dv=B.b7.t0-.24;
  const CX=540,PX=[150,930],PY=968,PS=1.04;
  // the operatory at night: a panelled navy wall, a gold lamp arm, the light on the tooth
  const wall=free(S,[-140,400,1220,1460],c=>{const g=c.createLinearGradient(0,400,0,1400);g.addColorStop(0,'#0e1a40');g.addColorStop(1,'#1c3972');c.fillStyle=g;c.fillRect(-150,390,1380,1080);for(let i=0;i<8;i++)cut(c,G.rrect(-130+i*170,430,158,560,8),{color:'#1c3470',to:'#13244f',lift:3,rough:.5,rim:.8});cut(c,G.rect(-150,996,1380,16),{color:'gold',to:'gold2',lift:4,rough:.3});cut(c,G.rect(-150,1012,1380,460),{color:'#274a92',to:'#122250',lift:0,rough:.6});
    cut(c,G.strip([[1130,470],[930,540],[760,520]],[20,16]),{color:'gold',to:'gold2',lift:9,rough:.2,th:3});for(const[x,y]of[[930,540],[760,520]])cut(c,G.ellipse(x,y,17),{color:'#ffe08a',to:'gold2',lift:5,rough:.1});cut(c,'M690 500 L770 500 L790 548 Q730 566 670 548Z',{color:'#3f66ad',to:'#1a2c5c',lift:8,rough:.4,th:4});cut(c,G.ellipse(730,552,58,10),{color:'#fff4c8',to:'#ffd873',lift:0,rough:0});
    const l=c.createRadialGradient(CX,760,60,CX,800,760);l.addColorStop(0,'rgba(255,226,160,.36)');l.addColorStop(.4,'rgba(255,210,140,.08)');l.addColorStop(1,'rgba(4,6,24,.62)');c.fillStyle=l;c.fillRect(-150,390,1380,1080)},{z:-260,lift:0,shadow:0,res:.9});
  // dental chairs
  const chair=x=>free(S,[-300,-760,300,40],c=>{cut(c,'M-150 -470 C-236 -440 -262 -300 -262 -60 L-262 60 L262 60 L262 -60 C262 -300 236 -440 150 -470 Q0 -500 -150 -470Z',{color:'#31518f',to:'#131f42',lift:0,th:9,rough:.8,paint:q=>{for(let i=-3;i<=3;i++)line(q,[[i*62,-500],[i*76,60]],{color:'#0c1530',w:4,a:.6});for(let i=-3;i<=3;i++)line(q,[[i*62+4,-500],[i*76+4,60]],{color:'#7fa0d6',w:2,a:.35})}});for(const u of[-1,1])cut(c,G.rrect(u*70-13,-560,26,120,6),{color:'steel',cyl:'x',lift:6,rough:.2});cut(c,G.rrect(-172,-742,344,250,74),{color:'#3f66ad',to:'#1a2c5c',lift:14,th:9,rough:.6,paint:q=>{line(q,[[-150,-616],[150,-616]],{color:'#0c1530',w:4,a:.5});line(q,[[-150,-612],[150,-612]],{color:'#8fb0e6',w:2,a:.4});for(let i=-7;i<=7;i++)line(q,[[i*20-5,-724],[i*20+5,-724]],{color:'#e9c66a',w:3,a:.75})}})},{x,y:1404,s:1.04,z:-90,lift:26,res:1});
  const ch=PX.map(chair);
  const pe=[portrait({sk:'#a9744a',hi:'#c48d60',sh:'#8a5a38',dp:'#5e3a22',hair:'#2b2230',hairTo:'#120d18',long:true,cloth:'#e9dfc8',clothTo:'#b9a988',lip:'#a14a44',x:PX[0],y:PY,s:PS}),portrait({sk:'#eec3a0',hi:'#fbdcc0',sh:'#d8a27e',dp:'#a8714e',hair:'#c9ccd4',hairTo:'#8d93a2',long:false,cloth:'#5f86c4',clothTo:'#2c4a86',lip:'#c7665c',x:PX[1],y:PY,s:PS,flip:true})];
  // the names stand on the bibs
  const plate=(i,s)=>free(S,[-122,-44,122,48],c=>{cut(c,G.rrect(-118,-40,236,80,15),{color:mix(SIDES[i].c,'#ffffff',.25),to:SIDES[i].m,lift:0,rough:.6,th:4});txt(c,s,0,19,54,{color:'#14213f',w:800,max:216})},{x:PX[i]+(i?10:-10),y:1236,z:24,lift:14,res:1.4}),pl=[plate(0,'Weaker'),plate(1,'Stronger')];
  pl[0].from(we,{s:1.6,a:0},.34,'back');pl[1].from(we+.24,{s:1.6,a:0},.34,'back');S.sfx(we+.08,'tap',.6).sfx(we+.32,'tap',.6);
  // a slice of jaw with one molar in it: the pulp chamber with its low horns, dark when necrotic, red when inflamed
  const jaw=K.jaw(S,{x:CX,y:852,s:.98,neighbours:false,gap:1100,seed:9,pulp:'pdl'});jaw.kids=jaw.kids.filter(k=>k!==jaw.parts.tooth);jaw.add(K.tooth(S,{kind:'natMolar',x:0,y:0,s:1,pulp:'pdl'}));
  const red=K.tooth(S,{kind:'natMolar',x:0,y:0,s:1,pulp:'red'}),rp=red.parts.pulp;red.kids=[rp];jaw.add(red);
  const hot=S.glow({x:0,y:-90,r:250,color:'#ff5a3c',a:0});jaw.add(hot);
  const bx=[318,762],slice=clip(G.rect(bx[0],380,bx[1]-bx[0],1100),{z:34},jaw),edge=x=>S.paper(G.rect(-6,0,12,640),{x,y:816,px:0,py:0,color:'gold',to:'gold2',lift:9,thick:3,rough:.5,plies:0,rich:false}),eg=S.group({z:34});eg.add(edge(bx[0]),edge(bx[1]));
  rp.set(-1,{wipe:0}).to(bu,{wipe:1},.75,'io');if(rp.o)rp.o.dir='up';
  hot.to(bu+.2,{a:.8},.4,'out').to(mo+.1,{a:.35},.4).to(ir+.05,{a:.7},.3).to(ir+.5,{a:.4},.5,'sine');
  // the state of the pulp, on a board that flips
  const board=(a,b,k,k2,ink,hi)=>free(S,[-186,-62,186,68],c=>{cut(c,G.rrect(-180,-58,360,116,18),{color:k,to:k2,lift:0,rough:.7,th:5});cut(c,G.add(G.rrect(-171,-49,342,98,13),G.rrect(-167,-45,334,90,11)),{color:hi,lift:1.4,rough:.2,th:0});txt(c,a,0,-2,50,{color:ink,w:800,max:316});txt(c,b,0,40,42,{color:ink,w:700,max:316})},{x:540,y:1232,z:46,order:44.5,lift:20,res:1.4}),bn=board('Necrotic','pulp','#2a3f78','#101c44','#fff0d0','#e9bc5a'),bi=board('Irreversible','pulpitis','#e2503f','#97202a','#fff6e6','#ffc08a');
  bn.from(hu-.2,{y:1480},.45,'back').to(ne,{s:1.08},.14,'out').to(ne+.14,{s:1},.25,'bounce').to(ir-.02,{fold:88},.17,'in').hide(ir+.15);bi.from(ir+.15,{fold:-88},.26,'back').to(ir+.5,{s:1.06},.14,'out').to(ir+.64,{s:1},.3,'io');S.sfx(hu-.05,'slide',.5).sfx(ir+.08,'flip',.8);
  // the chair base: a dark foot under everything, so the small print stands on navy
  const foot=free(S,[-140,1280,1220,1480],c=>{cut(c,G.rect(-150,1290,1380,200),{color:'#16285a',to:'#070d22',lift:0,rough:.6});cut(c,G.rect(-150,1288,1380,7),{color:'gold',to:'gold2',lift:2,rough:.2})},{z:36,order:44.4,lift:16,res:.8});
  // right side hurts with the necrotic pulp, then the left side with pulpitis
  pe[1].hurt(hu+.1,mo-.1);pe[0].hurt(mo+.12,1e9);S.sfx(hu+.15,'pop',.7).sfx(mo+.17,'pop',.7);
  const li=PX.map(x=>S.glow({x,y:800,r:430,color:x<540?'#fff0c0':'#ffc24a',a:0,z:-60}));li[0].to(hu+.1,{a:.36},.4).to(mo,{a:0},.3);li[1].to(mo+.1,{a:.36},.4);
  on(t0,t1,wall,ch,pe,pl,li,slice,eg,bn,bi,foot);
  S.cam.to(t0,{s:1.05,x:0,y:-6},.02).to(t0+.1,{s:1,y:0},1.6,'io').to(hu,{x:16,s:1.03},.9,'io').to(mo,{x:-16,s:1.03},.9,'io').to(dv,{x:0,s:1,y:0},.3,'io');
  // dive into the chamber
  const Z=2.9,DX=540,DY=744;for(const n of[slice,eg]){n.to(dv,{s:Z,x:DX*(1-Z),y:DY*(1-Z)},.5,'in')}bi.exit(dv,{y:'+=260'},.3);S.sfx(dv,'whoosh',.8);
 });

 // ================= b7  the same canal twice, cut lengthwise: biofilm on the walls, a side-vented needle, the rinse running down and back up =================
 beat('b7',()=>{
  const t0=B.b7.t0-.12,t1=B.b8.t0+.1,cu=at('b7','cut')-.06,si=at('b7','similarly')-.05,ge=at('b7','generous')-.12,fr=at('b7','frequent')-.12,ri=at('b7','rinsing')-.12,CXS=[310,770],PB=[[40,510],[570,1040]],YT=604,YB=1336;
  const world=S.group({order:42.5}),add=(...n)=>{world.add(...n);return n[0]};
  const pw=(P,y)=>{for(let i=1;i<P.length;i++)if(y<=P[i][0])return lerp(P[i-1][1],P[i][1],clamp((y-P[i-1][0])/(P[i][0]-P[i-1][0])));return P[P.length-1][1]},HW=y=>pw([[560,104],[820,84],[1000,62],[1140,40],[1226,21],[1260,10],[1282,14],[1300,20]],y),WO=y=>y<1120?420:112+308*Math.sqrt(Math.max(0,1-((y-1120)/180)**2));
  add(S.paper(G.rect(-200,380,1500,1120),{color:'#14244c',to:'#070d20',lift:0,shadow:0,rough:0,plies:0,res:.6}));
  const panel=i=>{const cx=CXS[i],s=SIDES[i],[x0,x1]=PB[i],Y=[];for(let y=560;y<=1300;y+=10)Y.push(y);
   return free(S,[x0-14,YT-14,x1+14,YB+14],c=>{cut(c,G.rrect(x0-8,YT-8,x1-x0+16,YB-YT+16,24),{color:'gold',to:'gold2',lift:0,rough:.3,th:4});c.save();trace(c,G.rrect(x0,YT,x1-x0,YB-YT,18));c.clip();
     sponge(c,x0-20,1090,x1-x0+40,290,{seed:21+i,g:36,strut:6.4,rim:0});
     const root=[[...Y.map(y=>[cx-WO(y),y]),[cx-60,1304],[cx+60,1304],...Y.slice().reverse().map(y=>[cx+WO(y),y])]];
     // the ligament: one smooth band between root and bone
     c.strokeStyle='#f6e6c0';c.lineWidth=44;c.lineJoin='round';trace(c,root);c.stroke();c.strokeStyle='#8a4450';c.lineWidth=30;trace(c,root);c.stroke();c.strokeStyle='#b96a70';c.lineWidth=22;trace(c,root);c.stroke();
     cut(c,root,{color:'#f6e7bd',to:'#dcc08a',lift:0,rough:.3,th:0,rim:0,paint:q=>{
       // dentinal tubules, cut along their length: fine even slots running out from the canal wall
       const A=[],B2=[];for(const d of[-1,1])for(let y=600;y<1296;y+=11){const h=HW(y),L=560;A.push([[cx+d*h,y],[cx+d*(h+L*.5),y-L*.5*.3-8],[cx+d*(h+L),y-L*.3]]);B2.push([[cx+d*h,y+3.4],[cx+d*(h+L*.5),y-L*.5*.3-4.6],[cx+d*(h+L),y-L*.3+3.4]])}
       M.lines(q,A,{color:'#8f6a34',w:2.3,a:.5});M.lines(q,B2,{color:'#fffaf0',w:1.6,a:.55});
       const g=q.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(90,50,10,.28)');g.addColorStop(.3,'rgba(255,255,255,.05)');g.addColorStop(.7,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(90,50,10,.3)');q.fillStyle=g;q.fillRect(x0,YT,x1-x0,YB-YT);
       q.strokeStyle='rgba(150,104,48,.9)';q.lineWidth=7;trace(q,root);q.stroke()}});
     // the canal: wide at the orifice, tapering to the constriction, opening at the foramen; it stands full of the solution
     const can=[[...Y.map(y=>[cx-HW(y),y]),[cx-22,1312],[cx+22,1312],...Y.slice().reverse().map(y=>[cx+HW(y),y])]];
     cut(c,G.offset(can,7),{color:'#fff6da',to:'#ecd49c',lift:0,rough:.1,th:0,rim:0});
     hole(c,can,{color:mix(s.c,'#ffffff',.12),to:s.m,depth:13,rough:.1,sh:.7,paint:q=>{const g=q.createLinearGradient(cx-110,0,cx+110,0);g.addColorStop(0,'rgba(80,40,0,.30)');g.addColorStop(.35,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(80,40,0,.18)');q.fillStyle=g;q.fillRect(cx-120,YT,240,YB-YT);const d=q.createLinearGradient(0,1100,0,1310);d.addColorStop(0,'rgba(60,30,0,0)');d.addColorStop(1,'rgba(60,30,0,.34)');q.fillStyle=d;q.fillRect(cx-120,1100,240,220)}});
     c.restore()},{lift:20,res:1.15})};
  [0,1].forEach(i=>add(panel(i)));
  // E. faecalis in pairs on the wall: the same nine on each side, the same ones lifted off, one pair left
  const germ=dead=>stamp(64,44,3,c=>{for(const x of[-11.5,11.5])cut(c,G.ellipse(x,0,13,12.5),{color:dead?'#e6dcee':'#b594ff',to:dead?'#a999be':'#5a34c0',lift:3,th:2,rough:.3,paint:q=>{q.fillStyle='rgba(255,255,255,.6)';q.beginPath();q.ellipse(x-4,-5,4.6,2.8,-.5,0,7);q.fill()}})}),GM=[germ(0),germ(1)];
  const SP=[[-1,720,cu+.05],[1,790,cu+.2],[-1,880,cu+.35],[1,940,si],[-1,1010,si+.18],[1,1096,9e9],[-1,1130,ge+.3],[1,1180,fr+.2],[-1,1212,ri+.1]];
  const RN=[[ge,.95],[fr,.95],[ri,1.3]],rin=t=>{let a=0;for(const[q,d]of RN)a=Math.max(a,clamp((t-q)/.18)*clamp((q+d-t)/.3));return a},tip=t=>{let y=lerp(840,1030,ease(t,ge-.4,.5,'soft'));for(const[q]of RN)y+=16*Math.sin(clamp((t-q)/.5)*Math.PI);return y};
  [0,1].forEach(i=>add(S.dyn((c,t)=>{const yt=tip(t),a=rin(t),s=SIDES[i];c.save();c.beginPath();c.rect(PB[i][0]-CXS[i],YT,PB[i][1]-PB[i][0],YB-YT);c.clip();
    // the rinse: out of the side vent, down to the constriction, back up along the other wall and out
    if(a>0){const P=G.smooth([[19,yt-58],[40,yt+10],[30,1120],[12,1210],[0,1244],[-12,1210],[-30,1120],[-54,940],[-74,760],[-90,590]],false)[0],st=(w,k,dash,o)=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.setLineDash(dash||[]);c.lineDashOffset=o||0;c.beginPath();P.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([])};
     st(30,`rgba(255,255,255,${.2*a})`);st(17,`rgba(255,253,236,${.34*a})`);st(9,`rgba(255,255,255,${.85*a})`,[46,58],-t*520);st(4,`rgba(255,255,255,${.7*a})`,[14,90],-t*520+30);
     for(let k=0;k<9;k++){const u=((t*1.1)+k/9)%1,p=P[Math.floor(u*(P.length-1))];put(c,bub(),p[0]+Math.sin(k*5+t*3)*7,p[1],.12+.1*(k%3),0,a*Math.sin(Math.PI*u))}}
    for(const[d,y,tk]of SP){const x=d*(HW(y)-12),u=clamp((t-tk)/1.5),dd=clamp((t-tk)/.25),e=u*u,w=Math.sin(t*2.4+y)*.05,ang=Math.atan2(10,d*(HW(y+10)-HW(y)))+w;if(u>=1)continue;const X=lerp(x,-HW(Math.max(600,y-620*e))*.5,Math.min(1,u*1.6)),Yy=y-640*e;put(c,GM[0],X,Yy,1,ang+e*3*d,(1-dd)*(1-u));if(dd>0)put(c,GM[1],X,Yy,1+.12*Math.sin(dd*3.14),ang+e*3*d,dd*(1-u*u))}
    needle(c,[[-2,470],[-2,yt]],{w:30,vent:-1,hub:false});c.restore()},{x:CXS[i],y:0})));
  const tag=add(S.tag('LAB',{x:540,y:664,size:44,color:'navy'}));tag.from(t0+.34,{y:560},.4,'back').sway({rot:1.2,period:5});
  const num=(s,x,k,w)=>add(free(S,[-w/2-6,-62,w/2+6,66],c=>{cut(c,G.rrect(-w/2,-56,w,112,20),{color:mix(k.c,'#ffffff',.3),to:k.m,lift:0,rough:.6,th:5});txt(c,s,0,34,94,{color:'#14213f',w:800,max:w-26})},{x,y:1252,lift:22,res:1.4}));num('1%',136,L,176).from(t0+.36,{y:1470},.42,'back');num('5.25%',912,Q,256).from(t0+.46,{y:1470},.42,'back');
  on(t0,t1,world);world.from(t0,{y:1000},.42,'out');S.cam.to(t0+.05,{x:0,y:0,s:1},.4,'io').to(t0+.6,{s:1.04,y:10},6.2,'sine');
  S.sfx(t0,'slide',.7).sfx(cu,'pop',.7).sfx(si,'pop',.7).sfx(ge-.3,'slide',.6).sfx(ge+.05,'whoosh',.6).sfx(fr+.05,'whoosh',.6).sfx(ri+.05,'whoosh',.7);
 });

 // ================= b8 + b9  one dammed molar: nine strengths point into the same access, then one loose needle, plenty of solution, exchanged often =================
 beat('b8',()=>{
  const t0=B.b8.t0-.14,END=(S.dur||57)+.5,ac=at('b8','accepts')-.1,o1=at('b8','1%')-.06,o5=at('b8','5%')-.06,no=at('b8','no')-.1,sn=at('b8','single')-.05,
   t9=B.b9.t0-.05,rg=at('b9','range')-.1,us=at('b9','Use')-.2,pl=at('b9','plenty')-.08,ke=at('b9','keep')-.1,fr=at('b9','fresh')-.08;
  const back=S.paper(G.rect(-200,380,1500,1120),{color:'#16284f',to:'#070d20',lift:0,shadow:0,rough:0,plies:0,res:.6,order:43.8});
  const I=iso({y:1018,s:.8}),g=I.g,vg=vign(540,960,.5);
  // the solution stands in the whole canal system, pale to gold without a seam; in b9 fresh solution comes in at the needle and the old leaves coronally
  const SR=[...Array(40)].map((_,i)=>{const r=rng(i*17+3);return[r(),r(),r(),r()]}),NT=244,tipY=t=>lerp(-330,NT,ease(t,us,.55,'soft'))-10*Math.sin(clamp((t-pl-.3)/.5)*Math.PI),PS=[];for(let q=pl+.1;q<END;q+=.62)PS.push(q);
  g.add(S.dyn((c,t)=>{c.save();trace(c,PULP);c.clip();const lv=-238,q=c.createLinearGradient(-130,0,130,0);q.addColorStop(0,L.m);q.addColorStop(.3,L.c);q.addColorStop(.7,Q.c);q.addColorStop(1,Q.m);c.fillStyle=q;c.fillRect(-200,lv,400,560);
    // each push of the plunger: a bright front leaves the side vent, turns at the stop and climbs the canal into the chamber
    for(const tp of PS){const u=(t-tp)/1.5;if(u<0||u>1)continue;const y=lerp(NT+50,-200,E.io(u)),al=Math.sin(Math.PI*u),gr=c.createLinearGradient(0,y-70,0,y+90);gr.addColorStop(0,'rgba(255,255,244,0)');gr.addColorStop(.4,`rgba(255,255,244,${.9*al})`);gr.addColorStop(1,'rgba(255,255,244,0)');c.fillStyle=gr;if(y>-36)c.fillRect(xAt(0,y)-40,y-70,80,160);else c.fillRect(-130,y-70,190,160)}
    const go=ease(t,pl,.3);for(let i=0;i<34;i++){const[a,b,e,z]=SR[i],k=t<pl?i%2:(i%6?0:1),T=((t+7)*(t<pl&&0?.2:.22+.3*a)*(k||t<pl?1:1+1.6*go)+b)%1,y=lerp(296,-214,T);put(c,bub(),(y<-36?(k?40:-40)+(e-.5)*60:xAt(k,y)+(e-.5)*hwAt(HWP,y)*1.3),y,.05+.09*z,0,Math.sin(Math.PI*T)*.9)}
    // return flow: small chevrons riding up beside the needle
    if(go>0)for(let i=0;i<5;i++){const v=((t*.9)+i/5)%1,y=lerp(NT-10,-150,v),x=y>-36?xAt(0,y)+hwAt(HWP,y)*.55:-60+((-36-y)/114)*30;c.save();c.translate(x,y);c.globalAlpha=go*Math.sin(Math.PI*v);c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=2.6;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-5,5);c.lineTo(0,-3);c.lineTo(5,5);c.stroke();c.restore()}
    c.fillStyle='rgba(255,255,255,.5)';c.fillRect(-80,lv,160,3);I.shadeOn(c);c.restore();
    // the needle: thin, loose in the canal, its side vent short of the apical stop
    const yT=tipY(t);if(yT>-320){const P=[[-22,yT-760],[-25,Math.min(-250,yT-40)]];if(yT>-250){for(const y of[-36,60,150,210])if(y<yT-24)P.push([xAt(0,y)+(y<0?5:-1.5),y]);P.push([xAt(0,Math.max(yT,-36))-(yT>0?1.5:0),yT])}needle(c,P,{w:6.4,vent:1,hub:false})}},{}));
  // nine syringes in a fan, pale to deep gold, every needle in the same access
  const AX=540,AY=1018-244*.8,fan=[...Array(9)].map((_,i)=>{const rot=(i-4)*17.5,s=K.syringe(S,{x:AX+(i-4)*7,y:AY+Math.abs(i-4)*2.2,s:.47,rot,fluid:mix(L.c,Q.c,i/8)});s.o.order=44.05+(4-Math.abs(i-4))*.01;s.i=i;s.rot=rot;return s});
  fan.forEach((s,i)=>{const a=s.rot*R,d=[Math.sin(a),-Math.cos(a)];s.from(t0+.3+Math.abs(i-4)*.05,{x:`+=${d[0]*760}`,y:`+=${d[1]*760}`},.5,'out');s.to(rg+.2+Math.abs(i-4)*.04,{x:`+=${d[0]*900}`,y:`+=${d[1]*900}`},.45,'in').hide(rg+.9);s.t0=t0+.25});
  // the guideline is a tag pinned across the arc, with the two ends of its range
  const tag=free(S,[-176,-58,176,62],c=>{cut(c,G.rrect(-168,-52,336,104,52),{color:'gold',to:'gold2',lift:0,rough:.3,th:5});cut(c,G.rrect(-159,-43,318,86,43),{color:'#27488c',to:'#101c42',lift:1,rough:.5,th:0});txt(c,'ESE 2023',0,22,60,{color:'#ffe9a8',w:800,max:286});for(const d of[-1,1])cut(c,G.ellipse(d*142,0,6),{color:'#ffe08a',to:'gold2',lift:2,rough:0})},{x:540,y:652,s:.84,lift:22,res:1.4,order:44.6});
  tag.from(t0+.55,{y:520,a:0},.4,'back').to(rg+.15,{y:500,a:0},.35,'in').hide(rg+.6);
  const p1=plate('1%',L,200,{x:142,y:902,s:.86}),p5=plate('5.25%',Q,300,{x:912,y:902,s:.86});
  p1.from(o1,{s:.3,a:0},.34,'back');p5.from(o5,{s:.3,a:0},.34,'back');for(const p of[p1,p5])p.to(rg+.1,{y:716,s:.8},.5,'soft');p1.to(rg+.1,{x:130},.5,'soft');p5.to(rg+.1,{x:928},.5,'soft');
  // 'no single strength': a gold ring runs along the barrels and settles on none of them
  const bar=i=>{const a=(i-4)*17.5*R;return[AX+(i-4)*7+Math.sin(a)*138,AY-Math.cos(a)*138]},r0=no,r1=Math.max(sn+.75,no+1.1);
  const ring=S.dyn((c,t)=>{if(t<r0||t>t9+.2)return;const u=ease(t,r0,r1-r0,'io'),f=u*8,i=Math.min(7,Math.floor(f)),p=bar(i),q=bar(i+1),k=f-i,x=lerp(p[0],q[0],k),y=lerp(p[1],q[1],k)-8*Math.sin(Math.PI*k),w=ease(t,r1,.5,'out'),X=lerp(x,540,w),Y=lerp(y,800,w),r=lerp(27,330,w),a=Math.min(1,(t-r0)/.15)*(1-w);c.strokeStyle=`rgba(40,24,0,${.4*a})`;c.lineWidth=11;c.beginPath();c.arc(X+2,Y+5,r,0,7);c.stroke();c.strokeStyle=`rgba(255,201,62,${a})`;c.lineWidth=9;c.beginPath();c.arc(X,Y,r,0,7);c.stroke();c.strokeStyle=`rgba(255,240,180,${a})`;c.lineWidth=2.4;c.beginPath();c.arc(X-1,Y-2,r,0,7);c.stroke()},{order:44.5});
  for(let i=0;i<9;i++)S.sfx(r0+(r1-r0)*(i/8)*.9,'tick',.35);
  // b9: the molar comes forward; two short rules slide in from the sides at their final height
  g.set(-1,{y:2100}).to(t0,{y:1018},.46,'out').to(rg+.1,{y:948,s:.99},.7,'io');
  const card=(a,b,x)=>{const n=S.group({x,y:1196,s:.92,order:44.6});n.add(free(S,[-160,-118,160,124],c=>{cut(c,G.rrect(-151,-112,302,224,26),{color:'#27488c',to:'#0f1c40',lift:0,rough:.7,th:6});cut(c,G.add(G.rrect(-140,-101,280,202,19),G.rrect(-136,-97,272,194,16)),{color:'gold',to:'gold2',lift:1.5,rough:.2,th:0});txt(c,a,0,32,54,{color:'#fff3cf',w:800,max:252});txt(c,b,0,80,54,{color:'#ffd35c',w:800,max:252})},{lift:22,res:1.4}));return n},c1=card('Large','volume',166),c2=card('Exchange','often',914);
  c1.add(free(S,[-140,-92,140,2],c=>{for(let i=0;i<5;i++){const x=-96+i*48;cut(c,G.rect(x-3,-88,6,20),{color:'#c7d6ee',cyl:'x',lift:2,rough:0});cut(c,G.rrect(x-11,-90,22,6,3),{color:'#dfe9f8',lift:2,rough:0});cut(c,G.add(G.rrect(x-15,-70,30,50,5),G.rrect(x-11.5,-66.5,23,43,3)),{color:'#e6effc',to:'#9db6dd',lift:4,rough:0});cut(c,[[[x-6,-20],[x+6,-20],[x+3,-12],[x-3,-12]]],{color:'#e6effc',to:'#9db6dd',lift:2,rough:0});cut(c,G.rect(x-1.3,-12,2.6,14),{color:'#dfe9f8',lift:1,rough:0})}},{y:-7,s:.92,lift:5,res:2}));
  c1.add(S.dyn((c,t)=>{for(let i=0;i<5;i++){const x=-96+i*48,k=ease(t,pl+.3+i*.17,.3,'out');if(k<=0)continue;const h=43*k,q=c.createLinearGradient(x-11,0,x+11,0);q.addColorStop(0,'#ffe58a');q.addColorStop(.4,'#fff6c8');q.addColorStop(1,'#e79a14');c.fillStyle=q;c.fillRect(x-11.5,-23.5-h,23,h)}},{y:-7,s:.92,z:1}));
  const lp=free(S,[-46,-46,46,46],c=>{for(const a of[0,180]){const p=G.tf(G.arc(0,0,25,37,-160,-28),{rot:a});cut(c,p,{color:'gold',to:'gold2',lift:5,rough:.2,th:2});const e=[Math.cos((-28+a)*R)*31,Math.sin((-28+a)*R)*31],q=(-28+a+90)*R,u=[Math.cos(q),Math.sin(q)],n=[-u[1],u[0]];cut(c,[[[e[0]+n[0]*15,e[1]+n[1]*15],[e[0]+u[0]*22,e[1]+u[1]*22],[e[0]-n[0]*15,e[1]-n[1]*15]]],{color:'gold',to:'gold2',lift:5,rough:.2,th:2})}},{x:0,y:-54,s:.92,lift:7,res:2});c2.add(lp);
  lp.to(fr,{rot:360},.7,'io');for(let t=fr+.95;t<END;t+=1.05)lp.to(t,{rot:'+=180'},.8,'io');
  c1.from(pl-.06,{x:-260},.42,'out');c2.from(fr-.2,{x:1340},.42,'out');
  for(const n of[back,g,vg,ring])n.t0=t0;p1.t0=o1;p5.t0=o5;back.from(t0,{y:1000},.4,'out');
  S.cam.to(t0,{s:1,x:0,y:0},.3,'io').to(ac,{s:1.03,y:6},3,'sine').to(t9,{s:1,y:0},.5,'io').to(fr+.5,{s:1.015,y:3},2,'sine');
  S.sfx(t0,'slide',.8).sfx(t0+.6,'tap',.5).sfx(o1,'tap',.6).sfx(o5,'tap',.6).sfx(rg+.2,'whoosh',.6).sfx(us+.1,'slide',.5).sfx(pl+.1,'drop',.7).sfx(pl-.02,'slide',.5).sfx(fr-.16,'slide',.5).sfx(fr+.1,'drop',.6);
 });

 S.coverAt=1.86;S.coverCam={s:1,x:0,y:0};
};
