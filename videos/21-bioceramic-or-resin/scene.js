const M=require('../kit2/material.js');
module.exports=(S,T)=>{
const {K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font,lit,createCanvas}=T,L=lit,B=S.B,A=(b,w,n)=>S.at(b,w,n)-.1;
// colour code: bioceramic = sky, epoxy resin = amber, gutta-percha = orange, lesion = red
const BIO={c:'#7db1f4',lt:'#c3dcfd',dk:'#3c74c6',tag:'sky'},RES={c:'#ffbb22',lt:'#ffe08e',dk:'#c07a0c',tag:'yellow'},GP={c:'#f0894a',lt:'#ffc79b',dk:'#b4531c'};
S.world('house',{seed:21});S.opts.frame=false;S.opts.backdrop=[2,4,2];S.opts.glowAt=[540,900];
S.headline('b1',{sub:'What the patient studies show'});

// ---------- helpers
const lt=(c,k=.3)=>mix(c,'#ffffff',k),dk=(c,k=.3)=>mix(c,'ink',k);
const damp=(c=2,k=4)=>t=>t>=1?1:1-Math.exp(-k*t)*Math.cos(2*Math.PI*c*t)*(1-t**6);
const curve=k=>y=>{if(y<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(y<=k[i][0]){const u=(y-k[i-1][0])/(k[i][0]-k[i-1][0]),a=k[Math.max(0,i-2)][1],b=k[i-1][1],c=k[i][1],d=k[Math.min(k.length-1,i+1)][1];return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)}return k[k.length-1][1]};
const pipe=(w,y0,y1,st=8,x=()=>0)=>{const a=[],b=[];for(let y=y0;y<=y1+.01;y+=st){a.push([x(y)+w(y),y]);b.unshift([x(y)-w(y),y])}return[[...a,...b]]};
// set resting values after a node was made (before any .from/.to)
const base=(n,p)=>{for(const k in p){if(k==='order')n.o.order=p[k];else n.k[k]=[{t:-1e9,d:0,a:p[k],b:p[k],e:E.lin},...(n.k[k]||[]).filter(g=>g.t>-1e8)]}return n};
const foilIn=(c,sh,x,y,w,h,o)=>{c.save();c.beginPath();for(const q of sh){q.forEach(([X,Y],i)=>i?c.lineTo(X,Y):c.moveTo(X,Y));c.closePath()}c.clip('evenodd');L.foil(c,x,y,w,h,o);c.restore()};
// round the corners of a polygon (corner cutting)
const soft=(q,n=3)=>{for(let k=0;k<n;k++)q=q.flatMap((a,i)=>{const b=q[(i+1)%q.length];return[[lerp(a[0],b[0],.25),lerp(a[1],b[1],.25)],[lerp(a[0],b[0],.75),lerp(a[1],b[1],.75)]]});return q};
// a small faceted crystal
const facet=(c,x,y,r,rot,a,b,d)=>{const P=[[0,-r],[r*.62,-r*.2],[r*.5,r*.7],[-r*.5,r*.7],[-r*.62,-r*.2]],T0=q=>G.tf([q],{x,y,rot});L.cut(c,T0(P),{color:a,to:b,lift:r*.22,rough:0,th:Math.max(1,r*.12),rim:.8});c.save();c.globalAlpha*=.8;for(const[q,f]of[[[P[0],[0,r*.05],P[4]],'#ffffff'],[[P[1],P[2],[0,r*.05]],d]]){c.fillStyle=f;c.beginPath();T0(q)[0].forEach(([X,Y],i)=>i?c.lineTo(X,Y):c.moveTo(X,Y));c.fill()}c.restore()};
// a ridge of spongy bone, cut like a hill
const ridge=(y0,amp,seed,A0,B0,H0,o={})=>{const n=noise1(seed),top=x=>y0+amp*n(x/210)+amp*.22*n(x/52+7)+(o.f?o.f(x):0),p=[];for(let x=-160;x<=1240;x+=10)p.push([x,top(x)]);const sh=[[...p,[1240,1480],[-160,1480]]];return S.paper(sh,{color:A0,to:B0,z:o.z||0,lift:22,thick:6,plies:0,rich:false,rough:1.2,paint:c=>{if(H0)M.cells(-160,y0-amp*1.6-(o.up||0),1400,480+(o.up||0),o.g||74,seed,{strut:(o.g||74)*.26,jit:.95,keep:([x,y])=>y>top(x)+(o.m||42)&&!(o.no&&o.no(x,y))}).forEach(({q},i)=>M.hole(c,[q],{color:i%3?H0:mix(H0,'#000010',.3),to:mix(H0,'#02040f',.6),depth:9,rough:.5,lip:'rgba(196,214,255,.34)'}));M.lines(c,[p.map(([x,y])=>[x,y+13])],{color:'#ffffff',w:3,a:.16});M.lines(c,[p.map(([x,y])=>[x,y+24])],{color:'#02040f',w:2,a:.35})}})};
// one picture = one root group, drawn at its own order; everything made inside fn becomes its child
const picture=(order,t0,t1,fn)=>{const n0=S.nodes.length,g=S.group({order,px:540,py:985});fn(g);const made=S.nodes.slice(n0).filter(n=>n!==g);made.sort((a,b)=>(a.o.order??0)-(b.o.order??0));g.add(made);g.t0=t0;g.t1=t1;return g};

// ---------- the prize
const pleats=(c,r0,r1,n,col,o={})=>{const d=2*Math.PI/n;for(let i=0;i<n;i++){const a=i*d+(o.ph||0),P=(r,q)=>[r*Math.cos(q),r*Math.sin(q)],w=(u,v,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(...P(r0,a+u*d));c.lineTo(...P(r1+4,a+u*d));c.lineTo(...P(r1+4,a+v*d));c.lineTo(...P(r0,a+v*d));c.fill()};
  w(0,.5,`rgba(255,255,255,${o.hi??.30})`);w(.5,.86,`rgba(40,24,10,${o.lo??.16})`);w(.86,1,`rgba(20,10,20,${(o.lo??.16)*2.1})`);c.strokeStyle=`rgba(255,255,255,${(o.hi??.3)*1.6})`;c.lineWidth=1.6;c.beginPath();c.moveTo(...P(r0,a+.02));c.lineTo(...P(r1+3,a+.02));c.stroke()}};
const scal=(r,n,d,p=.6)=>{const o=[];for(let i=0;i<n*9;i++){const a=i/(n*9)*2*Math.PI,k=Math.pow(Math.abs(Math.sin(a*n/2)),p);o.push([(r-d+d*k)*Math.cos(a),(r-d+d*k)*Math.sin(a)])}return[o]};
const rosette=(x,y,cols,o={})=>{const g=S.group({x,y,s:o.s??1}),R=150,mk=(r,draw,q={})=>L.free(S,[-r,-r,r,r],draw,{lift:14,res:1.3,...q});
  const tail=(d,q)=>{const n=L.free(S,[Math.min(0,d*112)-14,10,Math.max(0,d*112)+14,306],c=>{const sh=G.svg(`M${d*6} 40 C${d*16} 110 ${d*30} 170 ${d*30} 296 L${d*66} 262 L${d*106} 284 C${d*104} 190 ${d*90} 100 ${d*70} 30Z`);L.cut(c,sh,{color:q.c,to:q.dk,lift:0,rough:.5,th:4,paint:p=>{const f=p.createLinearGradient(d*10,0,d*104,40);f.addColorStop(0,'rgba(10,20,50,.35)');f.addColorStop(.28,'rgba(255,255,255,.34)');f.addColorStop(.5,'rgba(255,255,255,0)');f.addColorStop(.72,'rgba(10,20,50,.22)');f.addColorStop(1,'rgba(255,255,255,.2)');p.fillStyle=f;p.fillRect(-130,0,260,320);for(const k of[.12,.86])L.line(p,[0,.25,.5,.75,1].map(u=>[d*(lerp(6,70,k)+lerp(0,lerp(26,36,k),u**.7)),lerp(36,300,u)]),{color:'#fff3cf',w:3,a:.85});for(let i=0;i<9;i++)L.line(p,[[d*(18+i*2),70+i*24],[d*(90+i),62+i*24]],{color:'#0c1a44',w:1.2,a:.12})}})},{lift:12,res:1.2});return n};
  const tails=S.group({px:0,py:0});g.tl=tail(-1,cols[0]);g.tr=tail(1,cols[1]);tails.add(g.tl.sway({rot:2.4,period:2.9}),g.tr.sway({rot:2.4,period:3.3,phase:.4}));
  const outer=mk(R+4,c=>{L.cut(c,scal(R,30,9),{color:'#fff8e6',to:'#e2d2ab',lift:0,rough:.3,th:5,paint:p=>{pleats(p,60,R,30,0,{hi:.42,lo:.17});p.strokeStyle='#d9a336';p.lineWidth=5;p.beginPath();p.arc(0,0,R-16,0,7);p.stroke();p.strokeStyle='rgba(255,246,206,.9)';p.lineWidth=1.6;p.beginPath();p.arc(-1,-1.4,R-17,0,7);p.stroke()}})},{lift:20});
  const mid=mk(118,c=>{L.cut(c,scal(114,26,7),{color:'gold',lift:0,rough:.3,th:4,paint:p=>pleats(p,50,114,26,0,{hi:.34,lo:.24,ph:.06})});L.cut(c,scal(92,22,5),{color:'#fff8e6',to:'#e7d8b2',lift:5,rough:.3,th:3,paint:p=>pleats(p,40,92,22,0,{hi:.4,lo:.16,ph:.1})})},{lift:9});
  const disc=mk(80,c=>{L.cut(c,G.star(0,0,70,75,48),{color:'gold',lift:0,rough:0,th:4});L.cut(c,G.ellipse(0,0,63),{color:'#22407c',to:'#101d42',lift:-1,rough:.1,th:0});L.hole(c,G.ellipse(0,0,61),{color:'#27498c',to:'#111f46',depth:6,rough:.1,paint:p=>{for(let i=0;i<40;i++){const a=i/40*6.283;L.line(p,[[Math.cos(a)*44,Math.sin(a)*44],[Math.cos(a)*70,Math.sin(a)*70]],{color:'#f4ca5c',w:1.3,a:.32})}}});c.save();c.font=font(98,800);c.textAlign='center';c.textBaseline='alphabetic';c.shadowColor='rgba(2,6,24,.7)';c.shadowBlur=8;c.shadowOffsetX=3;c.shadowOffsetY=5;const f=c.createLinearGradient(-20,-40,30,40);f.addColorStop(0,'#fff6cf');f.addColorStop(.5,'#f4c64f');f.addColorStop(1,'#c98a1f');c.fillStyle=f;c.fillText('1',-3,35);c.restore();L.foil(c,-75,-75,150,150,{a:.22,n:1})},{lift:8});
  g.add(tails,outer,mid,disc);g.parts={tails,outer,mid,disc};return g};

// ================================================================== b1: two towers of bone, one tooth each, one prize
const ROOT=curve([[-190,118],[-150,146],[-105,147],[-60,132],[-22,112],[0,105],[60,99],[150,91],[250,80],[350,65],[430,49],[490,33],[516,22],[530,12],[536,4]]);
const CAN=curve([[-40,48],[0,46],[100,43],[200,38],[300,31],[380,24],[440,17],[485,10],[504,6],[512,2]]),GPW=curve([[-40,25],[0,24],[100,22],[200,19],[300,15],[380,11],[440,7.4],[484,4],[500,1.5]]);
const bigTooth=(x,y,q,d,ST=[0,.24,.47,.68,.86])=>{const out=pipe(ROOT,-190,536,7);return S.paper(out,{x,y,px:0,py:0,color:'#f8ebcd',to:'#dcc08c',lift:16,thick:6,plies:0,rich:false,rough:.7,res:1.15,z:16,paint:c=>{
   // a smooth cream root: five calm sheets stepping down to the canal
   const den=k=>pipe(y=>lerp(ROOT(y)-9,CAN(y)+6,k),-30,lerp(524,512,k),8);
   ST.forEach((k,j)=>{const i=Math.round(k*4.6);M.hole(c,den(k),{color:['#fdf4df','#f8e9c8','#f0d9ab','#e4c489','#d3a963'][i],to:['#f3dfb6','#ebcf9b','#dfbb7e','#cfa15e','#b98540'][i],depth:6.5,rough:.5,lip:'rgba(255,253,243,.9)'})});
   M.lines(c,[-1,1].map(s=>[0,90,200,320,420,490].map(y=>[s*lerp(ROOT(y)-9,CAN(y)+6,.12),y])),{color:'#ffffff',w:2.4,a:.7});
   // enamel
   const en=pipe(y=>ROOT(y)+1,-190,-34,7);en[0]=en[0].map(([X,Y])=>[X,Y>-60?Y+18*Math.pow(Math.abs(X)/120,2)-6:Y]);M.cut(c,en,{color:'#fffaf0',to:'#e6d8b8',lift:6,rough:.5});M.cut(c,G.tf(en,{sx:.9,sy:.93,y:-14}),{color:'#ffffff',to:'#efe4cb',lift:4,rough:.6});for(let i=0;i<9;i++)M.lines(c,[[-1,-.6,-.2,.2,.6,1].map(u=>[u*140,-52-i*12-10*(1-u*u)])],{color:'#a98a58',w:1.2,a:.22});
   // canal, sealer, gutta-percha
   const can=pipe(CAN,-60,512,6),gp=pipe(GPW,-60,500,6);M.cut(c,pipe(y=>CAN(y)+4.5,-60,517,6),{color:'#8d5a26',to:'#6b3f16',lift:0,rough:.4,rim:0});
   M.hole(c,can,{color:q.c,to:mix(q.c,q.dk,.35),depth:7,rough:.5,lip:'rgba(255,255,255,.6)',paint:p=>{const r=rng(q===BIO?5:9);for(let i=0;i<300;i++){const Y=-60+r()*575,X=(r()-.5)*2*CAN(Y);p.fillStyle=r()>.5?'rgba(255,255,255,.34)':'rgba(10,30,90,.16)';p.beginPath();p.arc(X,Y,.8+r()*1.9,0,7);p.fill()}}});
   for(const s of[-1,1])M.lines(c,[[-40,60,160,260,350,430,480].map(y=>[s*(CAN(y)-4.2),y])],{color:'#ffffff',w:2.6,a:s<0?.75:.35});
   M.cut(c,gp,{color:GP.c,to:GP.dk,lift:6,rough:.4,paint:p=>{M.lines(p,[[-40,100,220,340,430,486].map(y=>[-GPW(y)*.42,y])],{color:'#ffe2c8',w:5.4,a:.75,taper:.7});M.lines(p,[[-40,100,220,340,430].map(y=>[GPW(y)*.6,y])],{color:'#7d3510',w:4,a:.35,taper:.7});for(const Y of[60,84,108])M.lines(p,[[[-30,Y],[0,Y+3],[30,Y]]],{color:'#8a3a12',w:2,a:.5})}});
   // root-tip opening
   M.hole(c,G.svg('M-4 512 L4 512 L7 540 L-3 540Z'),{color:'#3a1712',depth:3,rough:0})}})};
const tower=(cx,cy,d,seed)=>{const g=[],F=q=>q.map(p=>p.map(([a,b])=>[a*d,b])),n=noise1(seed),r=rng(seed);
  // outer (canyon) face of the bone, d=1: canyon on the right
  const face=curve([[80,126],[130,142],[240,158],[380,166],[520,160],[640,170],[800,176]]),fx=y=>face(y)+4*n(y/60);
  const crest=[[-330,58],[-240,50],[-170,62],[-122,84],[-106,92]],sock=pipe(y=>ROOT(y)+9,70,538,8),bs=[[...crest,[0,120],[106,92],[118,82],[fx(90),96]]];for(let y=110;y<=800;y+=14)bs[0].push([fx(y),y]);bs[0].push([-330,800]);
  const dist=(x,y)=>Math.abs(x)-ROOT(clamp(y,0,530))-(y>530?-(y-530)*.9:0);
  const bone=S.paper(F(bs),{x:cx,y:cy,px:0,py:0,z:0,color:'#eccf98',to:'#c79a58',lift:24,thick:9,plies:0,rough:1.6,res:1,paint:c=>{const b0=F(bs);
   M.trabecle(c,b0,{seed:seed+3,pitch:52,open:.96,strut:.22,keep:([x,y])=>{const X=x*d;return y>112&&X<fx(y)-34&&(dist(X,y)>38||y>600)}});
   // dense plate along the canyon face and around the socket
   const pl=[];for(let y=104;y<=800;y+=14)pl.push([fx(y)-9,y]);M.lines(c,F([pl]),{color:'#fff0cc',w:15,a:.8});M.lines(c,F([pl.map(([x,y])=>[x-11,y])]),{color:'#94632b',w:2,a:.5});for(const k of[6,13])M.lines(c,F([pl.map(([x,y])=>[x-k+5,y])]),{color:'#a67638',w:1.3,a:.4});
   const so=pipe(y=>ROOT(y)+22,86,548,8);M.cut(c,F(so),{color:'#fbe7bd',to:'#dcb273',lift:6,rough:.8});M.lines(c,F([pipe(y=>ROOT(y)+17,90,544,8)[0]]),{color:'#a67638',w:1.2,a:.5});
   // socket and ligament fibres
   M.hole(c,F(sock),{color:'#eaa7a0',to:'#c5706f',depth:6,rough:.4,lip:'rgba(255,240,226,.7)'});}});
  // gum: over the crest and down the canyon face
  const gy=curve([[-330,-6],[-250,-14],[-180,-2],[-140,-22],[-112,-34]]),go=[];for(let x=-330;x<=-110;x+=10)go.push([x,gy(x)]);go.push([-108,-20],[-104,40],[-110,76]);const gin=[[-330,66],[-240,58],[-170,72],[-130,96],[-112,92]].reverse();
  const gumL=S.paper(F([[...go,...gin]]),{x:cx,y:cy,px:0,py:0,z:6,color:'#e08e98',to:'#b9525f',lift:12,thick:6,plies:0,rough:.9,paint:c=>{gumPaint(c,F,seed)}});
  const o=curve([[-34,112],[-24,122],[10,146],[70,164],[160,178],[300,190],[460,190],[620,200],[800,206]]),gr=[[106,-34]];for(let y=-30;y<=800;y+=12)gr.push([o(y)+2.5*n(y/40+9),y]);for(let y=800;y>=100;y-=14)gr.push([fx(y)-3,y]);gr.push([fx(90)-4,92],[116,78],[104,40],[104,-16]);
  const gumR=S.paper(F([gr]),{x:cx,y:cy,px:0,py:0,z:8,color:'#e08e98',to:'#a8434f',lift:14,thick:6,plies:0,rough:.9,paint:c=>gumPaint(c,F,seed+4)});
  return{bone,gumL,gumR}};
const gumPaint=(c,F,seed)=>{const r=rng(seed);for(let i=0;i<900;i++){const X=-340+r()*560,Y=-50+r()*860,q=1.4+r()*1.8;c.fillStyle='rgba(120,24,40,.22)';c.beginPath();c.ellipse(F([[[X,Y]]])[0][0][0],Y,q*1.3,q,0,0,7);c.fill();c.fillStyle='rgba(255,232,226,.3)';c.beginPath();c.ellipse(F([[[X,Y]]])[0][0][0]+1,Y+1.5,q,q*.7,0,0,7);c.fill()}};
const lesion=(x,y,r,seed=3)=>L.free(S,[-r*1.25,-r*1.25,r*1.25,r*1.25],c=>{const b=k=>G.blob(0,0,r*k,r*k*.94,{seed,amp:.09});L.cut(c,b(1.12),{color:'#7c1f28',to:'#4a0f16',lift:0,rough:.5,th:0});L.cut(c,b(1.02),{color:'#f0a08c',to:'#b9474a',lift:4,rough:.6});L.hole(c,b(.9),{color:'#e2585c',to:'#a32a34',depth:7,rough:.6,paint:p=>{const q=rng(seed+7);for(let i=0;i<8;i++){const a=i/8*6.283+.3;M.vessels(p,{from:[Math.cos(a)*r*.86,Math.sin(a)*r*.82],dir:a*57.3+180,len:r*.62,w:r*.07,color:i%2?'#7d1820':'#c93a3e',seed:seed+i,depth:3,lift:1.6})}for(let i=0;i<54;i++){const a=q()*6.283,R=Math.sqrt(q())*r*.62;L.cut(p,G.ellipse(Math.cos(a)*R,Math.sin(a)*R*.94,2.6+q()*2.6,2.4+q()*2,12),{color:q()>.4?'#ffe3d2':'#f7bd6a',lift:1.6,rough:0,th:0})}}});},{x,y,lift:4,res:1.5});

const b1=picture(0,-1,B.b2.t0+.35,()=>{
  const TY=705,X=[215,865];
  S.glow({x:540,y:900,r:420,color:'#ffd98a',a:.5});
  const tw=[tower(X[0],TY,1,11),tower(X[1],TY,-1,23)];
  const les=[lesion(X[0],TY+540,72,3),lesion(X[1],TY+540,72,3)];
  // lesions sit in the bone, behind the root
  const th=[bigTooth(X[0],TY,BIO,1),bigTooth(X[1],TY,RES,-1)];
  const tg=[S.tag('Bioceramic',{x:X[0],y:TY+30,color:BIO.tag,size:40,z:24}),S.tag('Resin',{x:X[1],y:TY+30,color:RES.tag,size:40,z:24})];
  const ord=[...tw.flatMap(t=>[t.bone]),...les,...tw.flatMap(t=>[t.gumL,t.gumR]),...th,...tg];ord.forEach((n,i)=>n.o.order=i+1);
  // dark bone in front, close to the lens
  const fg=ridge(1402,12,33,'#16264f','#080e24','#0b1531',{z:74,g:104,m:26,up:160,f:x=>-190*Math.exp(-(((x+80)/150)**2))-190*Math.exp(-(((1160-x)/150)**2))});fg.o.order=44;
  // the prize hangs on its thread: it lunges for the bioceramic tooth, cannot pin itself there, and is thrown back
  const pen=S.group({x:540,y:470,px:0,py:0,z:34}),thr=L.free(S,[-5,-4,5,280],c=>{L.line(c,[[0,0],[0,276]],{color:'#7a5a28',w:7});L.line(c,[[-.6,0],[-.6,276]],{color:'#fff3d2',w:4.6});for(let i=0;i<34;i++)L.line(c,[[-2.4,i*8],[1.8,i*8+3.4]],{color:'#8a6a34',w:1.4,a:.8})},{lift:9,res:1.5}),ros=rosette(0,410,[BIO,RES]);pen.add(thr,ros);pen.o.order=40;
  const w1=A('b1','switching'),w2=A('b1','bioceramic'),w3=A('b1','sealer'),w4=A('b1','may'),w5=A('b1','heal'),w6=A('b1','teeth');
  pen.set(-9,{rot:-5}).to(0,{rot:-9},w1,'out').to(w1,{rot:37},.42,'back').to(w2+.06,{rot:33.5},.12,'out').to(w2+.18,{rot:37.5},.14,'in').to(w3-.04,{rot:33},.13,'out').to(w3+.09,{rot:37.5},.14,'in').to(w4-.04,{rot:40},.14,'out').to(w4+.10,{rot:-29},.52,'io').to(w4+.62,{rot:0},1.9,damp(1.35,2.5));
  const tl=ros.parts.tails;tl.set(-9,{rot:4}).to(0,{rot:7},w1,'out').to(w1,{rot:-34},.3,'out').to(w1+.3,{rot:-26},.9,damp(1.5,3)).to(w4+.06,{rot:26},.42,'io').to(w4+.6,{rot:0},1.9,damp(1.5,2.4));
  ros.to(w2+.18,{s:.955},.14,'in').to(w2+.32,{s:1},.2,'back').to(w3+.09,{s:.955},.14,'in').to(w3+.23,{s:1},.2,'back');S.sfx(w1,'whoosh',.7);S.sfx(w2+.3,'tap',.6);S.sfx(w3+.21,'tap',.6);S.sfx(w4+.08,'tear',.5);S.sfx(w4+.6,'whoosh',.4);
  // the pin gives way: chips of paper fly off
  for(let i=0;i<9;i++){const r=rng(i+40),d=S.paper(G.blob(0,0,7+r()*9,5+r()*7,{seed:i+3,amp:.35}),{x:318-r()*40,y:770+r()*90,color:['#fff8e6','gold','#f1e3bd'][i%3],z:44,lift:6,thick:2,plies:0,rough:.4});d.o.order=41;const vx=(r()-.62)*320,vy=-190-r()*220;d.show(w4+.05).to(w4+.05,{x:`+=${vx*.45}`,y:`+=${vy*.45}`,rot:200*(r()-.5)},.3,'out').to(w4+.35,{x:`+=${vx*.4}`,y:'+=520',rot:`+=${300*(r()-.5)}`},.62,'in').hide(w4+.98)}
  // both lesions answer the same way
  for(const n of les)n.to(w5,{s:1.16},.16,'out').to(w5+.16,{s:1},.34,'io').to(w6,{s:1.12},.14,'out').to(w6+.14,{s:1},.36,'io');
});
S.coverAt=.02;S.coverCam={s:1.09,x:0,y:74};
// ================================================================== b2a: inside the canal, one root cut across; left half bioceramic, right half resin
// a front tooth cut across near the neck: a rounded triangle, the same on both sides
const triP=(e,sx,sy,x0=0,y0=0)=>{const p=[];for(let i=0;i<240;i++){const a=i/240*2*Math.PI,r=1+e*Math.cos(3*(a-Math.PI/2))+.012*Math.cos(5*(a-Math.PI/2));p.push([x0+sx*r*Math.cos(a),y0+sy*r*Math.sin(a)])}return p};
const OUT=triP(.05,512,436),CANO=triP(.10,240,214,0,-6),GPO=triP(.055,164,142,0,-6);
const polar=(p)=>{const a=p.map(([x,y])=>[Math.atan2(y,x),Math.hypot(x,y)]).sort((u,v)=>u[0]-v[0]);return q=>{while(q>Math.PI)q-=2*Math.PI;while(q<-Math.PI)q+=2*Math.PI;let i=0;while(i<a.length&&a[i][0]<q)i++;const u=a[(i-1+a.length)%a.length],v=a[i%a.length];let d=v[0]-u[0];if(d<=0)d+=2*Math.PI;let e=q-u[0];if(e<0)e+=2*Math.PI;return lerp(u[1],v[1],d?e/d:0)}};
const rO=polar(OUT),rC=polar(CANO),rG=polar(GPO),ring=(f,n=160)=>[[...Array(n)].map((_,i)=>{const a=i/n*2*Math.PI-Math.PI;return[f(a)*Math.cos(a),f(a)*Math.sin(a)]})],arc=(f,d0,d1,n=40)=>[...Array(n+1)].map((_,i)=>{const a=lerp(d0,d1,i/n)*Math.PI/180;return[f(a)*Math.cos(a),f(a)*Math.sin(a)]});
const sectionPaint=c=>{
  c.fillStyle='#dfb876';c.fillRect(-800,-800,1600,1600);
  M.trabecle(c,G.rect(-780,-780,1560,1560),{seed:41,pitch:84,open:.97,strut:.2,keep:([x,y])=>{const a=Math.atan2(y,x);return Math.hypot(x,y)>rO(a)+84}});
  // the socket wall, the thin ligament, then the root
  M.cut(c,ring(a=>rO(a)+56),{color:'#fff0cf',to:'#dfb673',lift:10,rough:1.2});M.lines(c,ring(a=>rO(a)+41).map(p=>[...p,p[0]]),{color:'#b98947',w:2,a:.45});
  M.hole(c,ring(a=>rO(a)+26),{color:'#e9a29b',to:'#bd6567',depth:13,rough:.8,lip:'rgba(255,244,228,.8)'});M.lines(c,ring(a=>rO(a)+13).map(p=>[...p,p[0]]),{color:'#f3c65a',w:3.4,a:.75});
  M.cut(c,ring(rO),{color:'#f1ddb2',to:'#c79c5c',lift:12,rough:1.2,th:4});M.cut(c,ring(a=>rO(a)-15),{color:'#f8e8c6',to:'#d5ae70',lift:4,rough:1});
  // dentin: seven smooth sheets stepping down to the canal, with quiet growth lines that run round it
  const at=k=>ring(a=>lerp(rO(a)-34,rC(a)+10,k)),cl=['#fffaf0','#fdf0d6','#f7e3bb','#efd29d','#e4be80','#d6a765','#c6904d'];cl.forEach((v,i)=>M.hole(c,at(i*.142),{color:v,to:mix(v,'#b98448',.34),depth:12,rough:1.3,lip:'rgba(255,253,244,.95)'}));
  for(let i=0;i<7;i++)for(const u of[.45,.7])M.lines(c,at(i*.142+u*.142).map(p=>[...p,p[0]]),{color:mix(cl[i],'#8a5a26',.5),w:1.6,a:.3});
  // canal wall and the empty space round the gutta-percha
  M.cut(c,ring(a=>rC(a)+9),{color:'#a86f32',to:'#7a4a1c',lift:0,rough:.8,rim:.6});M.hole(c,[CANO],{color:'#43201a',to:'#200d0b',depth:26,rough:.8,lip:'rgba(255,226,170,.6)'});
};
const HR=760,half=s=>{const p=[];for(let i=0;i<=60;i++){const a=(-90+i*3)*Math.PI/180;p.push([s*HR*Math.cos(a),HR*Math.sin(a)])}return[p]};
const clipHalf=(c,s)=>{c.beginPath();c.rect(s<0?-900:0,-900,900,1800);c.clip()};
const door=(s,q)=>{const g=S.group({x:540+s*6,y:985}),p={};
  p.base=S.paper(half(s),{px:0,py:0,color:'#d9b06c',plies:0,rich:false,rough:.5,thick:8,lift:30,res:.9,paint:sectionPaint});
  const path=[];for(let i=0;i<=26;i++){const a=(-Math.PI/2-.03)+s*i/26*(Math.PI+.06);path.push([228*Math.cos(a),204*Math.sin(a)])}
  p.ring=L.free(S,[s<0?-300:0,-290,s<0?0:300,290],c=>{c.save();clipHalf(c,s);const r=rng(s<0?4:15);
     // the sealer: three smooth sheets lying one on the other from the canal wall to the core
     const st=k=>ring(a=>lerp(rC(a),rG(a)-6,k));
     L.cut(c,[CANO],{color:mix(q.c,q.dk,.42),to:mix(q.c,q.dk,.72),lift:0,rough:.5,th:0,rim:.4});
     L.cut(c,st(.17),{color:mix(q.c,q.dk,.12),to:mix(q.c,q.dk,.44),lift:7,rough:.6,th:3});
     L.cut(c,st(.42),{color:mix(q.c,q.lt,.45),to:mix(q.c,q.dk,.16),lift:7,rough:.6,th:3,paint:p=>{for(let i=0;i<90;i++){const a=r()*6.283,R=lerp(rC(a),rG(a),lerp(.5,.98,r()));if(Math.sign(Math.cos(a))!==s)continue;const x=R*Math.cos(a),y=R*Math.sin(a);if(s<0)facet(p,x,y,5+r()*8,r()*360,'#f3f9ff','#8fbcf5','#3f79cc');else{L.cut(p,G.ellipse(x,y,2.4+r()*6),{color:'#fff3c4',to:'#e79a12',lift:2,rough:0,th:1})}}}});
     for(const[k,w,al]of[[.25,7,.7],[.5,5,.55]])L.line(c,arc(a=>lerp(rC(a),rG(a)-6,k),s<0?196:276,s<0?264:318),{color:'#ffffff',w,a:al});c.restore()},{lift:3,shadow:0,along:path,alongW:190,px:0,py:0});
  p.gp=L.free(S,[s<0?-190:0,-170,s<0?0:190,170],c=>{c.save();clipHalf(c,s);L.cut(c,[GPO],{color:'#f7a065',to:'#cf6a2b',lift:0,rough:.7,th:8,edge:'#8a3a12'});L.cut(c,G.tf([GPO],{s:.8,x:0,y:-4}),{color:'#fbb27c',to:'#dc7a3a',lift:6,rough:.8,th:3});L.cut(c,G.tf([GPO],{s:.52,x:0,y:-6}),{color:'#f09757',to:'#c4622a',lift:6,rough:.8,th:3});const r=rng(2);for(let i=0;i<200;i++){const a=r()*6.283,R=Math.sqrt(r());c.fillStyle=r()>.5?'rgba(255,232,206,.42)':'rgba(130,48,8,.28)';c.beginPath();c.arc(R*146*Math.cos(a),-4+R*122*Math.sin(a),1+r()*2,0,7);c.fill()}if(s<0)L.line(c,arc(a=>rG(a)*.9,196,262),{color:'#fff0de',w:8,a:.6});c.restore()},{lift:16,px:0,py:0});
  g.add(p.base,p.ring,p.gp);g.parts=p;return g};
const t2=B.b2.t0,tOnly=A('b2','only'),tSeal=A('b2','sealer'),tWith=A('b2','with');
let dL,dR;const b2a=picture(5,t2-.4,tWith+.75,()=>{dL=door(-1,BIO);dR=door(1,RES);dL.o.order=1;dR.o.order=2;
  // a gold spine between the two halves
  const sp=S.paper(G.rect(535,430,10,1060),{color:'gold',plies:0,thick:2,lift:7,rough:.2});sp.o.order=2.5;sp.to(tWith-.12,{y:'+=1200'},.36,'in');
  for(const d of[dL,dR])d.parts.ring.set(-1,{reveal:0}).to(tOnly-.05,{reveal:1},Math.max(.8,tSeal+.25-tOnly),'io');
  const n1=S.tag('Bioceramic',{x:226,y:1246,color:BIO.tag,size:46}).from(tSeal,{s:.4,a:0},.4,'back'),n2=S.tag('Resin',{x:854,y:1246,color:RES.tag,size:46}).from(tSeal+.12,{s:.4,a:0},.4,'back');n1.o.order=3;n2.o.order=4;n1.exit(tWith-.1,{x:'-=500'},.45,'in');n2.exit(tWith-.1,{x:'+=500'},.45,'in');
  // the same gutta-percha core is pressed into both halves first
  const tR2=A('b2','randomized'),tT2=A('b2','trial');for(const d of[dL,dR])d.parts.gp.from(tR2-.24,{s:1.7,a:0,y:'-=130',rot:-26},.34,'in').to(tR2+.1,{s:.955},.07,'out').to(tR2+.17,{s:1},.4,'back');S.sfx(tR2+.1,'thud',.6);const n3=S.tag('Same core',{x:541,y:1246,color:'#f7a868',size:46}).from(tT2,{s:.4,a:0},.4,'back');n3.o.order=5;n3.exit(tWith-.14,{y:'+=300'},.36,'in')});
// the camera dives into the canal of the left tooth: the cut root grows out of it
b2a.set(-9,{x:215-540,y:850-985,s:.028}).to(t2-.36,{x:0,y:0,s:1},.62,'io').to(t2+.3,{s:1.035},4.6,'lin');b1.to(t2-.36,{s:2.4,x:780,y:324},.62,'io');S.sfx(t2-.36,'whoosh',.6);

const MINI=G.svg(D.mini);
// ================================================================== the two sealers as objects: tip at 0,0 pointing down, plunger top at y -656
const syB=c=>{ // one premixed paste, with a fine steel cannula
  L.cut(c,G.rect(-11,-640,22,170),{color:'#4c5d7e',cyl:'x',lift:0,rough:.2});L.cut(c,G.rrect(-40,-658,80,24,9),{color:'#2f62b5',to:'#173573',cyl:'y',lift:3,rough:.3,th:3});
  L.cut(c,pipe(()=>5.2,-196,0,8,y=>7*Math.sin((y+196)/196*3.1)),{color:'#eef4fb',to:'#8295b1',cyl:'x',lift:0,rough:0,th:1});
  L.cut(c,G.svg('M-22 -250 L22 -250 L11 -186 L-11 -186Z'),{color:BIO.c,to:BIO.dk,cyl:'x',lift:3,rough:.2,th:3});for(const X of[-9,0,9])L.line(c,[[X*1.7,-244],[X,-192]],{color:'#1d3f86',w:2.4,a:.5});
  L.cut(c,G.svg('M-38 -512 L38 -512 L38 -292 Q38 -266 22 -260 L15 -244 L-15 -244 L-22 -260 Q-38 -266 -38 -292Z'),{color:'#f4f7fb',to:'#b9c4d4',cyl:'x',lift:3,rough:.2,th:4});
  L.cut(c,G.rrect(-39,-486,78,176,5),{color:'#fffaf0',to:'#e8dcbc',cyl:'x',lift:3,rough:.3,paint:p=>{p.fillStyle='#3d78cf';p.fillRect(-60,-486,120,38);p.fillStyle='#1d3f86';p.fillRect(-60,-448,120,4);for(let i=0;i<5;i++)L.line(p,[[-26,-422+i*20],[26-(i%3)*10,-422+i*20]],{color:'#36558f',w:5,a:.45})}});L.cut(c,G.tf(MINI,{x:0,y:-466,s:.19}),{color:'#fffaf0',lift:1.5,rough:0,th:1});
  c.fillStyle='rgba(255,255,255,.62)';c.fillRect(-30,-506,6,224);L.cut(c,G.rrect(-66,-532,132,22,9),{color:'#f4f7fb',cyl:'y',lift:3,rough:.3,th:3})};
const syR=c=>{ // two pastes side by side, with a mixing tip
  for(const d of[-1,1])L.cut(c,G.rect(d*27-10,-640,20,170),{color:'#5b4a2c',cyl:'x',lift:0,rough:.2});L.cut(c,G.rrect(-56,-658,112,24,9),{color:'#c07a0c',to:'#7c4a06',cyl:'y',lift:3,rough:.3,th:3});
  L.cut(c,G.svg('M-5 0 L5 0 L9 -26 L13 -60 L13 -206 L-13 -206 L-13 -60 L-9 -26Z'),{color:'#fff3cf',to:'#e2a63a',lift:0,rough:.1,th:2,paint:p=>{for(let i=0;i<12;i++){const Y=-48-i*13.5;p.fillStyle=i%2?RES.c:'#fffaf0';p.beginPath();p.moveTo(-13,Y);p.bezierCurveTo(-4,Y-3,4,Y-11,13,Y-13);p.lineTo(13,Y-3);p.bezierCurveTo(4,Y-1,-4,Y+8,-13,Y+10);p.fill()}p.fillStyle='rgba(255,255,255,.6)';p.fillRect(-9,-204,4,150)}});
  L.cut(c,G.svg('M-14 -196 L14 -196 L30 -250 L-30 -250Z'),{color:RES.c,to:RES.dk,cyl:'x',lift:3,rough:.2,th:3});for(const X of[-12,0,12])L.line(c,[[X*.9,-204],[X*1.6,-242]],{color:'#6d430a',w:2.6,a:.55});
  for(const d of[-1,1])L.cut(c,G.svg(`M${d*27-26} -512 L${d*27+26} -512 L${d*27+26} -290 Q${d*27+26} -262 ${d*27+12} -258 L${d*27+8} -244 L${d*27-8} -244 L${d*27-12} -258 Q${d*27-26} -262 ${d*27-26} -290Z`),{color:d<0?'#f9c74a':'#f4f7fb',to:d<0?'#b9760e':'#b9c4d4',cyl:'x',lift:d<0?0:3,rough:.2,th:4});
  L.cut(c,G.rrect(-52,-486,104,176,5),{color:'#fffaf0',to:'#e8dcbc',lift:3,rough:.3,paint:p=>{p.fillStyle='#e8a21c';p.fillRect(-60,-486,120,38);p.fillStyle='#8a5a14';p.fillRect(-60,-448,120,4);for(let i=0;i<5;i++)L.line(p,[[-36,-422+i*20],[36-(i%3)*12,-422+i*20]],{color:'#7a5a24',w:5,a:.45})}});L.cut(c,G.tf(MINI,{x:0,y:-466,s:.19}),{color:'#fffaf0',lift:1.5,rough:0,th:1});
  c.fillStyle='rgba(255,255,255,.6)';c.fillRect(-46,-506,6,220);c.fillRect(8,-506,6,220);L.cut(c,G.rrect(-76,-532,152,22,9),{color:'#f4f7fb',cyl:'y',lift:3,rough:.3,th:3})};
const syringe=(draw,x,y,o={})=>L.free(S,[-86,-668,86,8],draw,{x,y,px:0,py:0,lift:16,res:1.25,...o});

// ================================================================== b2b + b3: two glass tanks of sealer, filled to the share of teeth that healed; then a coin that will not fall
const bake=(w,h,draw,q=1)=>{const k=q*(+(process.env.KIT_LO||1)),c=createCanvas(Math.ceil(w*k),Math.ceil(h*k)),x=c.getContext('2d');x.scale(k,k);draw(x);return c},lazy=f=>{let v;return()=>v||(v=f())};
const SH=1262,TH=440,TW=430,PCT={b:41/47,r:40/44},LEV={b:.87*TH,r:.91*TH};
const miniTooth=(c,x,y,k,o={})=>{const q={x,y,s:k,rot:o.rot||0};if(o.sick){const d=o.sick;L.cut(c,G.tf(G.blob(d*20,74,37,34,{seed:6,amp:.05}),q),{color:'#a3212b',to:'#6e1019',lift:0,rough:0,th:1.4});L.cut(c,G.tf(G.blob(d*20,73,26,23,{seed:7,amp:.05}),q),{color:'#f4716f',to:'#d23c45',lift:1.6,rough:0,th:0});L.cut(c,G.tf(G.blob(d*20-5,67,9,7,{seed:8,amp:.05}),q),{color:'#ffc2b8',to:'#f79a92',lift:0,rough:0,th:0,rim:0})}
  L.cut(c,G.tf(MINI,q),{color:o.c||'#fff3da',to:o.to||'#d6bf90',lift:o.lift??3,rough:.1,th:1.2,rim:.8,paint:p=>{const f=p.createLinearGradient(0,y-66*k,0,y+10*k);f.addColorStop(0,'#ffffff');f.addColorStop(.72,'rgba(255,253,246,.92)');f.addColorStop(1,'rgba(255,250,236,0)');p.fillStyle=f;p.fillRect(x-60*k,y-70*k,120*k,84*k)}})};
const tank=(cx,q,key,healed,total,num,t0,t1)=>{const g=S.group({x:cx,y:SH}),p={},W=TW,lv=LEV[key],r0=rng(key==='b'?5:8);
  p.back=L.free(S,[-W/2-14,-TH-16,W/2+14,8],c=>{c.fillStyle='rgba(9,18,48,.62)';c.fillRect(-W/2,-TH-8,W,TH+8);const f=c.createLinearGradient(-W/2,0,W/2,0);f.addColorStop(0,'rgba(190,216,255,.30)');f.addColorStop(.16,'rgba(190,216,255,.06)');f.addColorStop(.8,'rgba(190,216,255,.04)');f.addColorStop(1,'rgba(190,216,255,.22)');c.fillStyle=f;c.fillRect(-W/2,-TH-8,W,TH+8);
     // the far panes of the glass box
     c.fillStyle='rgba(206,226,255,.13)';c.beginPath();c.moveTo(-W/2,0);c.lineTo(-W/2+34,-30);c.lineTo(W/2-34,-30);c.lineTo(W/2,0);c.fill();for(const d of[-1,1]){L.line(c,[[d*(W/2-34),-30],[d*(W/2-34),-TH+10]],{color:'#e4efff',w:2.4,a:.5});L.line(c,[[d*W/2,0],[d*(W/2-34),-30]],{color:'#e4efff',w:2.4,a:.5})}L.line(c,[[-W/2+34,-30],[W/2-34,-30]],{color:'#e4efff',w:2.4,a:.5});L.line(c,[[-W/2+34,-TH+10],[W/2-34,-TH+10]],{color:'#e4efff',w:2,a:.36});
     for(let i=1;i<10;i++)L.line(c,[[-W/2,-TH*i/10],[W/2,-TH*i/10]],{color:'#cfe2ff',w:i===5?2.4:1.4,a:i===5?.34:.18})},{lift:26,tex:.2});
  const YU=-TH-52,YD=-TH+4;p.syr=syringe(key==='b'?syB:syR,0,YU,{s:.56,res:.95,lift:22});p.syr.to(t0-.34,{y:YD},.3,'io').to(t1+.34,{y:YU},.5,'io');p.syr.sway({rot:.5,period:3.4,phase:key==='b'?0:.5});
  const skin=lazy(()=>bake(W,TH+30,c=>{const f=c.createLinearGradient(0,0,0,TH);f.addColorStop(0,mix(q.c,'#ffffff',.22));f.addColorStop(.25,q.c);f.addColorStop(1,mix(q.c,q.dk,.72));c.fillStyle=f;c.fillRect(0,0,W,TH+30);
     // folded sheets of sealer
     for(let i=0;i<5;i++){const n=noise1(i+(key==='b'?3:20)),pt=[[0,TH+40]];for(let x=0;x<=W;x+=10)pt.push([x,120+i*70+26*n(x/90)+14*Math.sin(x/60+i*2)]);pt.push([W,TH+40]);L.cut(c,[pt],{color:mix(q.c,q.dk,.10+i*.12),to:mix(q.c,q.dk,.28+i*.13),lift:7,rough:.8,th:2,a:.9})}
     const g1=c.createLinearGradient(0,0,W,0);g1.addColorStop(0,'rgba(255,255,255,.4)');g1.addColorStop(.07,'rgba(255,255,255,.1)');g1.addColorStop(.5,'rgba(255,255,255,0)');g1.addColorStop(1,'rgba(4,12,44,.4)');c.fillStyle=g1;c.fillRect(0,0,W,TH+30);
     for(let i=0;i<46;i++){const x=16+r0()*(W-32),y=40+r0()*(TH-50),R=2+r0()*6;c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.6;c.beginPath();c.arc(x,y,R,0,7);c.stroke();c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.arc(x-R*.3,y-R*.35,R*.28,0,7);c.fill()}}));
  const level=t=>p.lv.get('m',t);p.lv=S.group({m:0});p.lv.kids=[];
  const top=(x,t)=>{const v=level(t),am=p.amp.get('m',t);return -v+am*(Math.sin(x/58+t*7.2+(key==='b'?0:2))*1+Math.sin(x/31-t*9.4)*.5)+1.6*Math.sin(x/70+t*2.2)};p.amp=S.group({m:0});p.amp.kids=[];p.top=top;
  p.liquid=S.dyn((c,t)=>{const v=level(t);if(v<2)return;c.save();c.beginPath();c.moveTo(-W/2,2);for(let x=-W/2;x<=W/2;x+=8)c.lineTo(x,top(x,t));c.lineTo(W/2,2);c.closePath();c.clip();c.drawImage(skin(),-W/2,-v-16,W,TH+30);if(v<TH-16){c.fillStyle=mix(q.c,q.dk,.78);c.fillRect(-W/2,-v+TH+12,W,TH)}c.restore();
     c.lineCap='round';for(const[dy,w,f]of[[5,9,mix(q.c,'#ffffff',.38)],[0,4.6,'#ffffff']]){c.strokeStyle=f;c.globalAlpha=dy?.75:.95;c.lineWidth=w;c.beginPath();for(let x=-W/2+3;x<=W/2-3;x+=8){const y=top(x,t)+dy;x<-W/2+4?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}});
  p.stream=S.dyn((c,t)=>{const a=clamp((t-t0)/.16),b=clamp((t-t1+.04)/.2),Y0=p.syr.get('y',t)-1,yE=Math.min(2,top(0,t)+5);if(a>0&&b<1){const y1=lerp(Y0,yE,a*a),y0=lerp(Y0,y1,b*b),W0=y=>lerp(3.6,8.5,clamp((y-Y0)/150))+1.6*Math.sin(y/24-t*22);c.beginPath();for(let y=y0;y<=y1;y+=8)c.lineTo(W0(y),y);c.lineTo(W0(y1)+6*b*0,y1);for(let y=y1;y>=y0;y-=8)c.lineTo(-W0(y+28),y);c.closePath();const f=c.createLinearGradient(-9,0,9,0);f.addColorStop(0,q.lt);f.addColorStop(.32,'#ffffff');f.addColorStop(.5,q.c);f.addColorStop(1,q.dk);c.fillStyle=f;c.save();c.shadowColor='rgba(2,8,30,.45)';c.shadowBlur=10;c.shadowOffsetX=5;c.fill();c.restore();if(a>=1&&b<.5){c.fillStyle=q.lt;c.globalAlpha=.8;c.beginPath();c.ellipse(0,yE-2,24+3*Math.sin(t*19),6,0,0,7);c.fill();c.globalAlpha=1}}
     // one last drop
     const u=(t-t1-.28)/.5;if(u>0&&u<1.5){const g0=clamp(u),y=u<1?Y0+3+g0*5:lerp(Y0+8,yE,((u-1)/.5)**2),r=4.6*Math.min(1,g0*1.3);if(y<yE-2){c.fillStyle=q.c;c.beginPath();c.moveTo(0,y-r*2.1);c.bezierCurveTo(r*.5,y-r,r,y-r*.4,r,y+r*.2);c.arc(0,y+r*.2,r,0,Math.PI);c.bezierCurveTo(-r,y-r*.4,-r*.5,y-r,0,y-r*2.1);c.fill();c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(-r*.35,y,r*.3,0,7);c.fill()}}});
  // the teeth of the trial: healed ones sink to the bottom, the others float
  const per=14,gap=W/per,rows=[];for(let i=0;i<healed;i++){const R=Math.floor(i/per);(rows[R]=rows[R]||[]).push(i%per)}
  p.rows=rows.map((l,R)=>{const n=l.length,off=(per-n)/2*gap;return L.free(S,[-W/2,-46,W/2,6],c=>l.forEach(k=>miniTooth(c,-W/2+gap*(k+.5)+off,-20+((k*7+R*3)%5)-2,.29,{rot:((k*37+R*11)%9)-4})),{lift:5,y:-R*36,res:1.6})});
  const nf=total-healed;p.float=[...Array(nf)].map((_,i)=>{const x=(i-(nf-1)/2)*Math.min(64,W/nf*.9),n=L.free(S,[-30,-36,30,52],c=>miniTooth(c,0,0,.44,{sick:i%2?1:-1,lift:0}),{lift:6,res:1.8}),b=Object.getPrototypeOf(n).get;n.get=function(k,t){return k==='y'?top(x,t)-11:k==='x'?x:k==='rot'?(top(x+20,t)-top(x-20,t))*1.1+Math.sin(t*1.7+i)*5:b.call(this,k,t)};return n});
  // glass front, engraved scale
  p.front=L.free(S,[-W/2-22,-TH-26,W/2+24,18],c=>{const post=(x,y,w,h,v)=>L.cut(c,G.rrect(x,y,w,h,4),{color:'#d3e5ff',to:'#84a8dc',lift:0,rough:.1,th:2.4,paint:p=>{const f=v?p.createLinearGradient(x,0,x+w,0):p.createLinearGradient(0,y,0,y+h);f.addColorStop(0,'#ffffff');f.addColorStop(.22,'#cfe2ff');f.addColorStop(.5,'#7fa6dd');f.addColorStop(.74,'#d9e9ff');f.addColorStop(1,'#5f86bf');p.fillStyle=f;p.fillRect(x-2,y-2,w+4,h+4)}});
     // light lying across the pane
     c.save();c.beginPath();c.rect(-W/2,-TH,W,TH);c.clip();for(const[x,w,al]of[[-150,58,.13],[-74,20,.10],[86,34,.06]]){const f=c.createLinearGradient(0,-TH,0,-TH*.2);f.addColorStop(0,`rgba(255,255,255,${al*1.5})`);f.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=f;c.beginPath();c.moveTo(x+60,-TH);c.lineTo(x+60+w,-TH);c.lineTo(x-90+w,0);c.lineTo(x-90,0);c.fill()}c.restore();
     for(const x of[-W/2-13,W/2])post(x,-TH-12,14,TH+14,1);post(-W/2-15,-5,W+30,19,0);post(-W/2+10,-TH-15,W-20,9,0);
     for(let i=0;i<=10;i++){const y=-TH*i/10,b=i%5===0;L.line(c,[[W/2-4,y],[W/2-(b?40:22),y]],{color:'#ffffff',w:b?4:2.6,a:.9})}
     for(const d of[-1,1])for(const Y of[-TH-14,-22]){L.cut(c,G.rrect(d*(W/2+3)-17,Y,34,28,6),{color:'gold',lift:3,rough:.2,th:3});L.cut(c,G.ellipse(d*(W/2+3),Y+14,5),{color:'brass',lift:1.4,rough:0})}},{lift:4,shadow:0});
  p.num=S.group({y:-262,px:0,py:0});const a=measure(num,206,800,-6),b=measure('%',112,800);p.num.add(S.text(num,{x:-(b+4)/2,y:0,size:206,weight:800,color:'#fffdf6',lift:9,thick:5,sh:.8}),S.text('%',{x:(a+4)/2,y:-24,size:112,weight:800,color:'#fffdf6',lift:8,thick:4,sh:.8}));
  p.sub=S.text(`${healed} of ${total} teeth`,{y:-139,size:44,weight:700,ls:-.01,color:'#0f1d44',lift:0,thick:0,shadow:0});
  g.add(p.back,p.syr,p.stream,p.liquid,...p.rows,...p.float,p.front,p.num,p.sub);g.parts=p;
  p.lv.set(-2,{m:0}).to(t0,{m:lv},t1-t0+.12,'io');p.amp.to(t0,{m:7},.2).to(t1+.1,{m:9},.12).to(t1+.22,{m:0},2.2,'out');
  p.rows.forEach((n,i)=>{const u=lerp(t0,t1,.42)+i*.13,y=n.get('y',0);n.show(u).set(-2,{y:-TH-300}).to(u,{y},.5,'in').to(u+.5,{y:'-=9'},.09,'out').to(u+.59,{y},.12,'in')});p.float.forEach((n,i)=>{n.from(lerp(t0,t1,.55)+i*.06,{s:.2,a:0},.3,'back')});
  p.num.from(t1-.02,{s:.35,a:0},.42,'back');p.sub.from(t1+.22,{a:0,y:'+=26'},.3,'soft');return g};
const t87=A('b2','87%'),t91=A('b2','91%'),tAnd=A('b2','and'),tg=A('b3','gap'),tc=A('b3','chance'),tn=A('b3','neither'),t4=B.b4.t0;
const CR=104,PY4=SH-TH-16-58-104;let TB,TR;const b2b=picture(3,tWith-.2,t4+.5,()=>{
  // shelf and wall
  const wall=S.paper(G.rect(-120,480,1320,900),{color:'#1b2f5e',to:'#0f1c3f',z:-160,plies:0,rich:false,thick:0,shadow:0,rough:0,paint:c=>{for(const d of[-1,1]){const cx=540+d*278;for(let i=0;i<5;i++)M.hole(c,G.svg(`M${cx-250+i*26} 1400 L${cx-250+i*26} ${900+i*4} C${cx-250+i*26} ${700+i*22} ${cx-130+i*14} ${600+i*24} ${cx} ${600+i*24} C${cx+130-i*14} ${600+i*24} ${cx+250-i*26} ${700+i*22} ${cx+250-i*26} ${900+i*4} L${cx+250-i*26} 1400Z`),{color:mix(d<0?'#24427f':'#4a3a2c',d<0?'#4f7fca':'#a8742c',i/4*.62),to:mix('#142448','#1f3a72',i/5),depth:14,rough:1.2,lip:d<0?'rgba(170,205,255,.4)':'rgba(255,216,140,.4)'})}}});wall.o.order=1;
  const gl=S.glow({x:540,y:900,r:520,color:'#ffd98a',a:.22});gl.o.order=2;
  const shelf=S.paper(G.rect(-120,SH-2,1320,220),{color:'#6b4322',to:'#2c180b',z:0,lift:26,thick:0,plies:0,rich:false,rough:.8,paint:c=>{const n=noise1(4);for(let i=0;i<40;i++){const y=SH+i*5.6;M.lines(c,[[...Array(34)].map((_,k)=>[-120+k*40,y+5*n(k/5+i*.21)])],{color:i%3?'#2a1507':'#b57a42',w:1.6+(i%4)*.5,a:.32})}c.fillStyle='rgba(255,220,160,.5)';c.fillRect(-120,SH-2,1320,5);c.fillStyle='rgba(10,5,2,.45)';c.fillRect(-120,SH+12,1320,4)}});shelf.o.order=3;
  TB=tank(278,BIO,'b',41,47,'87',tWith+.1,t87);TR=tank(802,RES,'r',40,44,'91',tAnd+.05,t91);TB.o.order=5;TR.o.order=6;base(TB,{z:14});base(TR,{z:14});
  // brass name plates on the shelf front
  const plate=(x,t)=>{const w=measure(t,34,800)+56;return L.free(S,[-w/2-4,-26,w/2+6,28],c=>{L.cut(c,G.rrect(-w/2,-22,w,44,8),{color:'brass',lift:0,rough:.2,th:3});L.foil(c,-w/2,-22,w,44,{a:.4});L.txt(c,t,0,12,34,{color:'#2a1607',w:800});for(const d of[-1,1])L.dot(c,d*(w/2-13),0,4,'#5b3a10')},{x,y:SH+24,z:16,lift:6,res:1.6})};
  const pb=plate(278,'Bioceramic'),pr=plate(802,'Resin');pb.o.order=7;pr.o.order=8;
  // the two tanks slide together so the levels can be compared
  TB.to(tg-.05,{x:540-TW/2-13},.42,'io');TR.to(tg-.05,{x:540+TW/2+13},.42,'io');pb.to(tg-.05,{x:540-TW/2-13},.42,'io');pr.to(tg-.05,{x:540+TW/2+13},.42,'io');
  for(const q of[TB,TR])q.parts.amp.to(tg+.36,{m:8},.05).to(tg+.41,{m:0},1.6,'out');
  TB.parts.num.to(tg+.3,{x:-30},.4,'soft');TR.parts.num.to(tg+.3,{x:30},.4,'soft');TB.parts.sub.to(tg+.3,{x:-14},.4,'soft');TR.parts.sub.to(tg+.3,{x:14},.4,'soft');
  // dark bottles in front, cut off by the frame
  const bottle=(x,y,k,d)=>L.free(S,[-120,-420,120,20],c=>{L.cut(c,'M-96 10 L96 10 L96 -236 Q96 -292 48 -306 L40 -322 L40 -350 L-40 -350 L-40 -322 L-48 -306 Q-96 -292 -96 -236Z',{color:'#1a2a58',to:'#080f28',lift:0,rough:.4,th:6});L.cut(c,G.rrect(-52,-404,104,60,9),{color:'#3a2a1c',to:'#170e08',cyl:'x',lift:6,rough:.2,th:4});for(let i=-7;i<=7;i++)L.line(c,[[i*6.6,-398],[i*6.6,-350]],{color:'#7a5a36',w:2,a:.5});L.cut(c,G.rect(-92,-196,184,140),{color:'#26355f',to:'#111b3d',lift:3,rough:.4,th:2});for(let i=0;i<4;i++)L.line(c,[[-66,-160+i*26],[66-(i%2)*30,-160+i*26]],{color:'#8fa4d4',w:7,a:.22});c.fillStyle='rgba(190,212,255,.2)';c.fillRect(d<0?72:-84,-236,7,246)},{x,y,s:k,rot:0,z:64,lift:30,res:.9});
  const f1=bottle(-52,1412,1.02,-1),f2=bottle(1138,1440,1.12,1);f1.o.order=30;f2.o.order=30.1;f1.to(tg-.05,{x:'+=26'},.5,'io');f2.to(tg-.05,{x:'-=26'},.5,'io');
  // the step between the levels
  const yb=SH-LEV.b,yr=SH-LEV.r,step=S.dyn((c,t)=>{const p=E.out(clamp((t-tg-.4)/.3)),q=E.out(clamp((t-tg-.55)/.35));c.lineCap='round';for(const[dx,dy,f,w]of[[2,3,'rgba(4,10,34,.55)',8],[0,0,'#ffe08a',6]]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(540-74*p+dx,yb+dy);c.lineTo(540+16+dx,yb+dy);c.moveTo(540-16+dx,yr+dy);c.lineTo(540+74*p+dx,yr+dy);c.stroke();if(q>0){c.beginPath();c.moveTo(540+dx,yb+10+dy);c.lineTo(540+dx,lerp(yb+10,958,q)+dy);c.stroke()}}},{z:30});step.show(tg+.4);step.o.order=10;
  const t4p=S.tag('4\npoints',{x:540,y:1004,color:'gold',size:36,z:34}).from(tg+.72,{s:.4,a:0},.32,'back');t4p.o.order=11;
  const PY=SH-TH-16,ns=L.free(S,[-196,-62,196,10],c=>{L.cut(c,G.rrect(-186,-58,372,58,10),{color:'brass',lift:0,rough:.2,th:5});L.hole(c,G.rrect(-174,-49,348,41,7),{color:'#fbe6ae',to:'#e2b95c',depth:3,rough:.1});L.foil(c,-186,-58,372,58,{a:.34});L.txt(c,'Not significant',0,-15,40,{color:'#2a1607',w:800});for(const d of[-1,1])L.dot(c,d*180,-29,3.4,'#5b3a10')},{x:540,y:PY,z:28,lift:9,res:1.6});ns.from(tc-.5,{y:'-=330',rot:-4},.34,'in').to(tc-.16,{y:'-=8',rot:1.2},.08,'out').to(tc-.08,{y:PY,rot:0},.1,'in');ns.o.order=12;
  // the coin: one face sky, one face amber
  const face=q=>lazy(()=>bake(2*CR,2*CR,c=>{c.translate(CR,CR);L.cut(c,G.ellipse(0,0,CR-1),{color:'gold',lift:0,rough:0,th:0});for(let i=0;i<72;i++){const a=i/72*6.283;L.line(c,[[Math.cos(a)*(CR-9),Math.sin(a)*(CR-9)],[Math.cos(a)*(CR-2),Math.sin(a)*(CR-2)]],{color:'#7a4a10',w:1.8,a:.5})}L.hole(c,G.ellipse(0,0,CR-13),{color:q.c,to:mix(q.c,q.dk,.7),depth:7,rough:0,paint:p=>{for(let i=0;i<48;i++){const a=i/48*6.283;L.line(p,[[0,0],[Math.cos(a)*CR,Math.sin(a)*CR]],{color:'#ffffff',w:1.2,a:.22})}}});L.cut(c,G.tf(G.svg(D.incisor),{s:.235}),{color:'#fffaf0',to:'#e2d2ad',lift:5,rough:.2,th:3});L.cut(c,G.tf(G.svg(D.incisorPulp),{s:.235}),{color:q.dk,lift:0,rough:0,th:0,rim:0});foilIn(c,G.ellipse(0,0,CR-1),-CR,-CR,2*CR,2*CR,{a:.4,n:1})},1.4)),fB=face(BIO),fR=face(RES);
  const ang=t=>{const u=clamp((t-tc)/(tn+.42-tc)),turns=3.25;return -Math.PI/2-.52+2*Math.PI*turns*(u-1)*(1-.42*u)+(t>tn+.42?.2*Math.exp(-2.2*(t-tn-.42))*Math.sin((t-tn-.42)*9):0)};
  const coin=S.dyn((c,t)=>{const a=ang(t),k=Math.cos(a),q=Math.sin(a),TH0=42*Math.abs(q),rx=Math.max(.5,CR*Math.abs(k)),dir=(k*q>0?1:-1),off=TH0/2;
     // rim: ellipses stacked from the far face to the near one
     const N=Math.max(2,Math.ceil(TH0));for(let i=0;i<=N;i++){const u=i/N,x=dir*lerp(-off,off,u);c.fillStyle=mix('#8a5512','#f6d06a',.25+.75*Math.pow(Math.sin(Math.PI*clamp(u*.9+.08)),1.2));c.beginPath();c.ellipse(x,0,rx,CR,0,0,7);c.fill()}
     if(TH0>4){c.strokeStyle='rgba(92,52,8,.62)';c.lineWidth=2;for(let i=-15;i<=15;i++){const b=i/16*Math.PI/2,y=CR*Math.sin(b),xe=-dir*rx*Math.cos(b)*0+(-dir)*rx*Math.cos(b);c.beginPath();c.moveTo(xe-dir*off,y);c.lineTo(xe+dir*off,y);c.stroke()}}
     const img=(k>0?fB:fR)();if(rx>2){c.drawImage(img,dir*off-rx,-CR,2*rx,2*CR);c.fillStyle=`rgba(6,10,40,${.34*(1-Math.abs(k))})`;c.beginPath();c.ellipse(dir*off,0,rx,CR,0,0,7);c.fill()}},{x:540,y:PY-58-CR,z:28,px:0,py:CR});
  coin.from(tc-.12,{y:'-=420'},.3,'in').to(tc+.18,{y:'-=26'},.12,'out').to(tc+.3,{y:PY-58-CR},.12,'in');coin.o.order=9;coin.hide(t4-.12);
  S.sfx(tc+.18,'tap',.8);S.sfx(tg+.36,'tap',.7);
});
// the two halves of the root open like doors
dL.exit(tWith-.1,{x:'-=860',rot:-5},.6,'in');dR.exit(tWith-.02,{x:'+=860',rot:5},.62,'in');

// ================================================================== b4: the coin turns into a lens; two sealers seen from above with the fluid between them
const tLab=A('b4','lab'),tBio=A('b4','bioceramic'),tLook=A('b4','looks'),tBet=A('b4','better'),tBl=A('b4','biologically'),tRes=A('b4','resin'),tDis=A('b4','dissolves'),t5=B.b5.t0;
const LX=540,LY=962,LR=466,n4=noise1(44),n5=noise1(61),mid4=y=>30*Math.sin(y/150+.5),shB=y=>mid4(y)-70+5*n4(y/34),shR=y=>mid4(y)+72+4*n5(y/60);
const BITE=[[-398,40,34],[-318,46,58],[-236,38,40],[-160,44,66],[-74,42,48],[6,38,62],[86,46,44],[172,42,68],[262,48,50],[352,44,60]],bite=y=>BITE.reduce((a,[Y,h,d])=>a+d*Math.sqrt(Math.max(0,1-((y-Y)/h)**2)),0),erB=y=>shB(y)-bite(y)-3*n5(y/13);
const flow4=t=>{const a=t4,b=tDis-.1,v=60,w=330;return v*(t-a)+(t>b?(w-v)*(t-b-.35*(1-Math.exp(-(t-b)/.35))):0)};
const coast=(f,s,k=0)=>{const p=[];for(let y=-500;y<=500;y+=5)p.push([f(y)+s*k*(1+.25*n4(y/40+k)),y]);p.push([s*560,500],[s*560,-500]);return[p]};
// one paving stone of a cell layer: a flat polygon with soft corners and its nucleus
const nucleus=(c,x,y,rx,ry,seed)=>{const r=rng(seed);L.cut(c,G.blob(x,y,rx,ry,{seed,amp:.04}),{color:'#9d80d8',to:'#56399c',lift:3,rough:.1,th:1.6,paint:p=>{p.fillStyle='rgba(255,255,255,.22)';p.beginPath();p.ellipse(x-rx*.2,y-ry*.3,rx*.62,ry*.42,-.3,0,7);p.fill();for(let i=0;i<9;i++){const a=r()*6.283,d=Math.sqrt(r())*.72;p.fillStyle=i%3?'rgba(58,30,120,.55)':'rgba(236,224,255,.6)';p.beginPath();p.arc(x+Math.cos(a)*d*rx,y+Math.sin(a)*d*ry,1.4+r()*1.8,0,7);p.fill()}}})};
const paver=(q0,i)=>{const cx=q0.reduce((a,p)=>a+p[0],0)/q0.length,cy=q0.reduce((a,p)=>a+p[1],0)/q0.length,cut1=(q,k)=>q.flatMap((a,j)=>{const b=q[(j+1)%q.length];return[[lerp(a[0],b[0],k),lerp(a[1],b[1],k)],[lerp(a[0],b[0],1-k),lerp(a[1],b[1],1-k)]]}),q=[soft(cut1(q0.map(([x,y])=>[x-cx,y-cy]),.16),2)],r=rng(i*7+3),W=Math.max(...q[0].map(p=>Math.abs(p[0])))+10,H=Math.max(...q[0].map(p=>Math.abs(p[1])))+10,tn=[['#fbd9cc','#dd9591'],['#ffe7d6','#e8aa98'],['#f6c8c4','#d08388'],['#ffdfd6','#e39c9a']][(i*5+(i>>2))%4];
  const n=L.free(S,[-W,-H,W,H],c=>{L.cut(c,q,{color:tn[1],to:mix(tn[1],'#7a2f45',.35),lift:0,rough:.2,th:2});L.cut(c,G.tf(q,{s:.93,x:-1,y:-1}),{color:tn[0],to:tn[1],lift:2.4,rough:.3,th:1,paint:p=>{const f=p.createRadialGradient(-W*.2,-H*.25,4,0,0,Math.max(W,H));f.addColorStop(0,'rgba(255,255,255,.6)');f.addColorStop(.6,'rgba(255,255,255,0)');f.addColorStop(1,'rgba(170,56,78,.3)');p.fillStyle=f;p.fillRect(-W,-H,2*W,2*H);for(let k=0;k<34;k++){const a=r()*6.283,d=(.42+.52*r());p.fillStyle=k%3?'rgba(255,255,255,.75)':'rgba(170,64,92,.34)';p.beginPath();p.arc(Math.cos(a)*d*W,Math.sin(a)*d*H,1.2+r()*2,0,7);p.fill()}}});
     const R=Math.min(W,H);nucleus(c,(r()-.5)*R*.3,(r()-.5)*R*.3,R*.31,R*.24,i+2)},{x:cx,y:cy,lift:6,res:1.25});n.c0=[cx,cy];return n};
const round4=(x,y,r,seed)=>{const q=rng(seed);return L.free(S,[-r*1.3,-r*1.3,r*1.3,r*1.3],c=>{L.cut(c,G.blob(0,0,r,r*.94,{seed,amp:.07}),{color:'#fbe0d2',to:'#c8737a',lift:0,rough:.3,th:2.4,paint:p=>{for(let i=0;i<30;i++){const a=q()*6.283,d=(.5+q()*.4)*r;p.fillStyle=i%2?'rgba(255,255,255,.6)':'rgba(120,34,70,.42)';p.beginPath();p.arc(Math.cos(a)*d,Math.sin(a)*d,1.4+q()*2.2,0,7);p.fill()}}});nucleus(c,1,2,r*.44,r*.38,seed+1)},{x,y,lift:9,res:1.3})};
let lens;{const n0=S.nodes.length;lens=S.group({x:LX,y:LY,order:8});
  // the fluid
  const bed=L.free(S,[-560,-500,560,500],c=>{L.cut(c,G.rect(-560,-500,1120,1000),{color:'#12305c',to:'#071630',lift:0,rough:0,th:0,rim:0,paint:p=>{for(let i=0;i<4;i++){const w=66-i*16,l=[],r=[];for(let y=-500;y<=500;y+=10){l.push([mid4(y)-w+5*n4(y/50+i*7),y]);r.unshift([mid4(y)+w+5*n5(y/50+i*5),y])}M.hole(p,[[...l,...r]],{color:mix('#1d4d86','#0a2346',i/3),to:mix('#153a6b','#06162f',i/3),depth:9,rough:.6,lip:'rgba(150,205,255,.35)'})}}})},{lift:0,shadow:0,tex:.6});
  const cur=S.dyn((c,t)=>{const f=flow4(t);c.lineCap='round';for(let i=0;i<22;i++){const o=(i*37%100)/100,off=((i*53)%22-10.5)*5.6,Y=((o*1240+f*(1-.35*Math.abs(off)/60)+i*97)%1240)-620,len=46+(i*29%60);c.strokeStyle=i%4?'rgba(150,210,255,.34)':'rgba(230,246,255,.62)';c.lineWidth=i%4?3:4;c.beginPath();for(let k=0;k<=5;k++){const y=Y+len*k/5;k?c.lineTo(mid4(y)+off*(1+.12*Math.sin(y/70)),y):c.moveTo(mid4(y)+off*(1+.12*Math.sin(y/70)),y)}c.stroke()}});
  // two coasts, cut in steps like a relief map
  const bio=L.free(S,[-560,-500,120,500],c=>{const P=['#5f97e6','#74a9f0','#88b8f6','#9dc6fa'];P.forEach((v,i)=>L.cut(c,coast(erB,-1,[0,22,52,96][i]),{color:v,to:mix(v,BIO.dk,.42),lift:i?7:0,rough:1,th:5,paint:i<3?null:p=>{const q=rng(12);
       // small faceted crystals
       for(let i=0;i<120;i++){const x=-520+q()*440,y=-480+q()*960;facet(p,x,y,6+q()*13,q()*360,'#f3f9ff','#8fbcf5','#3f79cc')}}}))},{lift:18,res:1});
  const res=L.free(S,[-110,-500,560,500],c=>{const P=['#d9930f','#eeaa1c','#fabb33','#ffcb57'];P.forEach((v,i)=>L.cut(c,coast(shR,1,[0,22,52,96][i]),{color:v,to:mix(v,RES.dk,.36),lift:i?7:0,rough:.4,th:5,paint:i<3?null:p=>{const q=rng(31);
       // poured, glossy resin with fine round filler
       for(let i=0;i<9;i++)M.lines(p,[[...Array(26)].map((_,k)=>{const y=-500+k*40;return[150+i*46+18*Math.sin(y/120+i*.8)+mid4(y)*.7,y]})],{color:i%2?'#fff1bd':'#b8760c',w:i%2?7:5,a:i%2?.42:.2});for(let i=0;i<420;i++){const x=100+q()*440,y=-490+q()*980,r=1.4+q()*3.4;p.fillStyle='rgba(120,66,4,.34)';p.beginPath();p.arc(x+1,y+1.6,r,0,7);p.fill();p.fillStyle='rgba(255,247,214,.9)';p.beginPath();p.arc(x,y,r*.8,0,7);p.fill()}}}))},{lift:18,res:1});
  // where the shore was before
  const was=S.dyn((c,t)=>{const a=clamp((t-tDis-.35)/.5);if(!a)return;c.globalAlpha=a*.95;c.strokeStyle='#eaf5ff';c.lineWidth=4.5;c.lineCap='round';c.setLineDash([3,14]);c.beginPath();for(let y=-470;y<=470;y+=8){const x=shB(y);y>-470?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();c.setLineDash([])});
  const chunk=(f,g,Y,h,col,dc,seed)=>{const a=[],b=[];for(let y=Y-h;y<=Y+h+.1;y+=h/9){a.push([f(y),y]);b.unshift([g(y)-1,y])}const sh=[[...a,...b]],bb=G.bbox?G.bbox(sh):null,xs=sh[0].map(p=>p[0]),cx=(Math.min(...xs)+Math.max(...xs))/2;return L.free(S,[Math.min(...xs)-cx-8,-h-8,Math.max(...xs)-cx+8,h+8],c=>{L.cut(c,G.tf(sh,{x:-cx,y:-Y}),{color:col,to:dc,lift:0,rough:.8,th:4,paint:p=>{const q=rng(seed);for(let i=0;i<7;i++)facet(p,(q()-.5)*50,(q()-.5)*h*1.6,5+q()*7,q()*360,'#f3f9ff','#9dc6fa','#3f79cc')}})},{x:cx,y:Y,lift:10,res:1.3})};
  const ch=BITE.map(([Y,h,d],i)=>{const n=chunk(shB,erB,Y,h,'#6ba2ec','#3b72c4',i+3),x0=n.get('x',0),k=[4,1,7,2,9,0,5,3,8,6][i],u=tDis-.05+k*.075;return n.to(u,{x:x0+44+(i%3)*9,rot:(i%2?1:-1)*24,s:.86},.42,'out').to(u+.42,{x:mid4(Y+230)+(i%3-1)*26,y:Y+330,rot:(i%2?1:-1)*120,s:.42},1.25,'in').to(u+1.67,{a:0,y:'+=160',s:.2},.4,'lin')});
  const cr=chunk(y=>shR(y)-1,y=>shR(y)-13*Math.sqrt(Math.max(0,1-((y+36)/20)**2)),-36,20,'#e8a21a','#a86508',50);cr.to(tDis+.3,{x:'-=34',rot:-40,s:.8},.5,'out').to(tDis+.8,{y:'+=330',rot:-150,s:.3},1.2,'in').to(tDis+2,{a:0},.2);
  // cells: a closed pavement on the bioceramic, a few round ones on the resin
  const PV=M.cells(-500,-500,420,1000,122,33,{strut:4,jit:.72,keep:([x,y])=>Math.hypot(x,y)<470&&x<shB(y)-118}).map(({q})=>q),wd=[tBio+.05,tLook,tBet-.02,tBl-.12,tBl+.1],cells=PV.map((q,i)=>paver(q,i)).sort((a,b)=>Math.hypot(a.c0[0]+300,a.c0[1])-Math.hypot(b.c0[0]+300,b.c0[1]));
  cells.forEach((n,i)=>{const k=Math.min(4,Math.floor(i/cells.length*5)),u=wd[k]+(i%4)*.05;n.from(u,{x:'+=90',y:'-=130',s:.2,rot:-40,a:0},.34,'out').to(u+.34,{s:1.06},.12,'out').to(u+.46,{s:1},.3,'io')});
  const CR4=[[246,-196,44,5,tBio+.4],[338,40,46,9,tBet+.1],[226,214,42,13,tBl+.35]],cellR=CR4.map(([x,y,r,sd,t])=>round4(x,y,r,sd).from(t,{x:'-=110',y:'-=150',s:.3,a:0},.6,'out').sway({x:3,y:4,period:2.6+sd%2,phase:sd}));
  // the eyepiece
  const ringS=(r0,r1)=>{const o=G.ellipse(0,0,r1)[0],i=G.ellipse(0,0,r0)[0];return[o,[...i].reverse()]};
  const glass=L.free(S,[-LR-4,-LR-4,LR+4,LR+4],c=>{const f=c.createRadialGradient(-60,-80,LR*.5,0,0,LR);f.addColorStop(0,'rgba(4,10,30,0)');f.addColorStop(.72,'rgba(4,10,30,.06)');f.addColorStop(1,'rgba(2,6,22,.72)');c.fillStyle=f;c.beginPath();c.arc(0,0,LR+3,0,7);c.fill();for(let i=0;i<72;i++){const a=i/72*6.283,l=i%6?12:i%18?24:34;L.line(c,[[Math.cos(a)*(LR-6),Math.sin(a)*(LR-6)],[Math.cos(a)*(LR-6-l),Math.sin(a)*(LR-6-l)]],{color:'#f4f9ff',w:i%6?2:3.4,a:.8})}c.save();c.beginPath();c.arc(0,0,LR-46,3.5,4.55);c.arc(34,40,LR-46,4.5,3.55,true);c.closePath();c.fillStyle='rgba(255,255,255,.13)';c.fill();c.restore()},{lift:0,shadow:0,tex:0});
  const barrel=L.free(S,[-790,-790,790,790],c=>{const st=[[LR,'#1c2740','#0a1020'],[LR+16,'gold',null],[LR+30,'#28334f','#0f1629'],[LR+92,'#1a2338','#080d1b'],[LR+150,'#202b46','#0b1122'],[LR+230,'#151d31','#060a15']];st.forEach(([r,a,b],i)=>L.cut(c,ringS(r,784),{color:a,...(b?{to:b}:{}),lift:i?8:0,rough:0,th:i?4:0}));for(let i=0;i<220;i++){const a=i/220*6.283;L.line(c,[[Math.cos(a)*(LR+40),Math.sin(a)*(LR+40)],[Math.cos(a)*(LR+84),Math.sin(a)*(LR+84)]],{color:i%2?'#6d7fa8':'#050914',w:4,a:i%2?.45:.75})}},{lift:0,shadow:0,res:.8});
  lens.add(bed,cur,res,bio,cr,was,...ch,...cellR,...cells,glass,barrel);
  const mk=(t,x,o)=>S.tag(t,{size:42,...o,x,y:o.y});const lb=S.tag('Lab only',{x:LX,y:602,color:'cream',size:46,z:30,order:9}).from(tLab+.1,{y:'-=150'},.45,'back'),tb=S.tag('Bioceramic',{x:298,y:1262,color:BIO.tag,size:42,z:30,order:9}).from(tBio+.02,{s:.4,a:0},.36,'back'),tr=S.tag('Resin',{x:792,y:1262,color:RES.tag,size:42,z:30,order:9}).from(tBio+.3,{s:.4,a:0},.36,'back');
  // arrival: the coin turns its face to us and grows
  const s0=CR/784;lens.t0=t4-.12;lens.set(-1,{x:540,y:PY4,s:s0,sx:.05}).to(t4-.12,{sx:1},.2,'out').to(t4+.02,{x:LX,y:LY,s:1},.5,'io');
  const out4=t5-.16;for(const n of[lens,lb,tb,tr]){n.t1=out4+.6;const x=n.get('x',out4),y=n.get('y',out4),a=.62,dx=x-540,dy=y-2100;n.to(out4,{x:540+dx*Math.cos(a)-dy*Math.sin(a),y:2100+dx*Math.sin(a)+dy*Math.cos(a),rot:a*57.3},.52,'in')}
}

// ================================================================== b5: a cabinet of exactly fifteen studies, and a balance that comes to rest level
const tPat=A('b5','patients'),tMeta=A('b5','meta-analysis'),tCmp=A('b5','comparing'),tTwo=A('b5','two'),tNo=A('b5','no'),tDif=A('b5','difference'),tSuc=A('b5','success'),t6=B.b6.t0;
const HEAD='M-50 66 C-48 42 -32 33 -20 28 C-17 20 -21 13 -27 5 C-39 -11 -37 -41 -13 -51 C10 -60 28 -47 30 -28 C30 -24 29 -21 30 -18 L37 -6 C38 -3 36 -2 33 -1 L32 4 C34 5 34 8 32 9 C33 11 33 13 31 14 C32 20 29 23 23 23 C18 23 15 23 13 26 C14 32 21 35 31 39 C43 44 48 52 50 66Z';
const HAIR=['M-27 6 C-41 -10 -39 -44 -13 -53 C8 -61 27 -50 30 -34 C20 -40 6 -40 0 -32 C-2 -22 -8 -18 -12 -8 C-14 2 -20 8 -27 6Z','M-22 14 C-44 4 -42 -44 -13 -54 C8 -61 27 -50 30 -34 C22 -38 10 -40 2 -30 C-2 -20 -4 -10 -10 0 C-14 10 -16 14 -22 14Z M-40 -36 C-58 -40 -58 -14 -42 -12 C-30 -12 -30 -34 -40 -36Z','M-30 46 C-46 20 -44 -44 -13 -54 C8 -61 27 -50 30 -34 C20 -40 6 -38 0 -28 C-4 -14 -6 0 -12 16 C-14 30 -18 42 -30 46Z','M-27 0 C-40 -14 -37 -42 -13 -51 C6 -58 24 -50 29 -36 C16 -44 -4 -44 -12 -34 C-18 -24 -18 -8 -27 0Z'];
const cameo=(x,y,k,d,i,t)=>L.free(S,[-92,-108,92,112],c=>{c.scale(k,k);L.cut(c,G.ellipse(0,0,84,102),{color:'gold',lift:0,rough:.3,th:5});for(let j=0;j<44;j++){const a=j/44*6.283;L.dot(c,Math.cos(a)*77,Math.sin(a)*95,2.6,'#8a5a14',.8)}L.hole(c,G.ellipse(0,0,69,87),{color:['#3a6cb8','#3f78c4','#315fa6','#4a83cc'][i%4],to:'#16305f',depth:9,rough:.2,paint:p=>{for(let j=1;j<5;j++)L.cut(p,G.ellipse(0,0,69-j*11,87-j*13),{color:mix('#2c579c','#8bb8f0',j/4),lift:2.4,rough:.3,rim:.5,a:.6});p.save();p.scale(d,1);p.translate(0,24);L.cut(p,G.tf(G.svg(HEAD),{s:1.18}),{color:['#f6dcc0','#c99166','#8a5638','#ecc6a2'][i%4],to:['#d9a981','#96603c','#56301c','#c08e64'][i%4],lift:6,rough:.4,th:2.4});L.cut(p,G.tf(G.svg(HAIR[i%4]),{s:1.18}),{color:['#5a3420','#1d1a26','#241619','#c9ccd6'][i%4],lift:3,rough:.5,th:1.6});L.cut(p,G.tf(G.svg('M-52 70 C-48 44 -34 35 -21 29 C-12 40 8 44 20 37 C38 42 48 52 52 70Z'),{s:1.18}),{color:['#e8b23c','#d9656c','#5a93e0','#4fa88a'][i%4],to:'#22345f',lift:4,rough:.4,th:2});p.restore()}})},{x,y,lift:12,res:1.2,z:-90}).set(-1,{shade:.62,s:.96}).to(t,{shade:0,s:1.05},.22,'out').to(t+.22,{s:1},.3,'back');
// a syringe leaning in a pan: it is cut off along the front rim, so it stands inside the bowl
const inPan=(draw,d)=>L.free(S,[-210,-260,210,218],c=>{c.save();c.beginPath();c.moveTo(-210,-260);c.lineTo(210,-260);c.lineTo(210,199);for(let i=20;i>=-20;i--){const x=i*6.4;c.lineTo(x,199+12.5*(1-(x/131)**2))}c.lineTo(-210,199);c.closePath();c.clip();c.translate(-d*34,312);c.rotate(d*24*Math.PI/180);c.scale(.63,.63);draw(c);c.restore()},{lift:10,res:1.9,px:0,py:200});
const CT=1062;const b5=picture(6,t5-.25,t6+.45,()=>{
  const wall=S.paper(G.rect(-140,480,1360,960),{color:'#1c376e',to:'#0d1b3d',z:-170,plies:0,rich:false,thick:0,shadow:0,rough:0,paint:c=>{
     // papered wall with a tooth pattern, then a lit niche cut in steps
     const m=G.svg(D.mini);for(let r=0;r<9;r++)for(let k=0;k<13;k++)M.cut(c,G.tf(m,{x:-100+k*104+(r%2)*52,y:520+r*92,s:.34}),{color:'#28498a',to:'#1c376e',lift:1.5,rough:.2,rim:.7});
     for(let i=0;i<5;i++)M.hole(c,G.svg(`M${40+i*40} 1500 L${40+i*40} ${800+i*6} C${40+i*40} ${560+i*24} ${300+i*12} ${470+i*34} 540 ${470+i*34} C${780-i*12} ${470+i*34} ${1040-i*40} ${560+i*24} ${1040-i*40} ${800+i*6} L${1040-i*40} 1500Z`),{color:mix('#204283','#7fb0ee',i/4*.7),to:mix('#152c5a','#355f9f',i/4),depth:15,rough:1.1,lip:'rgba(200,224,255,.42)'})}});wall.o.order=1;
  const gl=S.glow({x:540,y:830,r:460,color:'#ffe2a0',a:.42});gl.o.order=2;
  const cam=[[392,820,.92,1,0],[688,820,.92,-1,1],[392,1000,.92,1,2],[688,1000,.92,-1,3],[66,700,.92,1,1],[1014,700,.92,-1,0]].map(([x,y,k,d,i],j)=>{const n=cameo(x,y,k,d,i,tPat+j*.11);n.o.order=3;return n});
  // the cabinet
  const cab=L.free(S,[-120,CT-34,1200,1470],c=>{const wood=(p,x0,y0,w,h,sd)=>{const n=noise1(sd);for(let i=0;i<h/5;i++)M.lines(p,[[...Array(Math.ceil(w/36)+2)].map((_,k)=>[x0+k*36,y0+i*5+5*n(k/4+i*.17)])],{color:i%3?'#2a1507':'#c98a4c',w:1.3+(i%4)*.5,a:.3})};
     L.cut(c,G.rect(-110,CT+6,1300,410),{color:'#7a4d27',to:'#3a2010',lift:0,rough:.5,th:0,paint:p=>wood(p,-110,CT+6,1300,410,5)});
     L.cut(c,G.rrect(-110,CT-12,1300,30,6),{color:'#a56b38',to:'#6b401f',lift:12,rough:.5,th:5,paint:p=>wood(p,-110,CT-12,1300,30,9)});L.cut(c,G.rrect(-110,CT-26,1300,16,6),{color:'#c98a4c',to:'#7d4e27',lift:6,rough:.4,th:3});
     L.cut(c,G.rect(-110,1334,1300,24),{color:'#8a5529',to:'#4d2b13',lift:9,rough:.5,th:4,paint:p=>wood(p,-110,1334,1300,24,3)});for(const X of[383,697]){L.cut(c,G.rrect(X-7,CT+18,14,232,5),{color:'brass',lift:6,rough:.3,cyl:'x'});for(const Y of[CT+20,CT+236])L.cut(c,G.rrect(X-13,Y,26,13,4),{color:'gold',lift:4,rough:.1,th:3})}},{z:0,lift:26});cab.o.order=5;
  const DR=[],put=(x,y,w,h)=>DR.push([x,y,w,h]);for(const[a,b]of[[96,280],[800,984]])for(let r=0;r<3;r++)for(const X of[a,b])put(X,CT+60+r*77,172,66);for(let k=0;k<3;k++)put(446+k*94,CT+60+2*77+3,84,60);
  const order=[...DR.keys()].sort((i,j)=>DR[i][0]-DR[j][0]||DR[i][1]-DR[j][1]);
  const holes=L.free(S,[-10,CT+20,1090,1336],c=>{for(const[x,y,w,h]of DR)L.hole(c,G.rrect(x-w/2,y-h/2,w,h,7),{color:'#1a0d06',to:'#2a160a',depth:9,rough:.3})},{z:0,lift:0,shadow:0});holes.o.order=6;
  DR.forEach(([x,y,w,h],i)=>{const k=order.indexOf(i),u=tMeta-.05+k*.062;
    const card=L.free(S,[-w*.36,-46,w*.36,34],c=>{for(let j=2;j>=0;j--)L.cut(c,G.rect(-w*.34+j*2,-42-j*2,w*.68-j*3,74),{color:j?'#e3d6b6':'#fffaf0',to:'#dccda8',lift:j<2?2:0,rough:.4,th:1.4});L.cut(c,G.rect(-w*.28,-36,30,28),{color:'#9dc3f2',to:'#4a7fc4',lift:1.6,rough:.1});L.cut(c,G.tf(MINI,{x:-w*.28+15,y:-22,s:.17}),{color:'#fffaf0',lift:1.4,rough:0,th:0});for(let j=0;j<4;j++)L.line(c,[[-w*.28+38,-32+j*8],[w*.28-(j%2)*9,-32+j*8]],{color:'#3a5588',w:3,a:.55})},{x,y:y-4,lift:5,res:1.7,z:0});card.o.order=7;card.set(-1,{y:y+4,a:0}).to(u+.06,{a:1},.01).to(u+.08,{y:y-34},.34,'back');
    const f=L.free(S,[-w/2-4,-h/2-4,w/2+4,h/2+6],c=>{L.cut(c,G.rrect(-w/2+3,-h/2+3,w-6,h-6,6),{color:'#b0763f',to:'#74451f',lift:0,rough:.4,th:5,paint:p=>{const n=noise1(i+2);for(let j=0;j<16;j++)M.lines(p,[[0,1,2,3,4,5,6].map(q=>[-w/2+q*w/6,-h/2+j*5+4*n(q/2+j*.2)])],{color:j%3?'#4a270e':'#e0a767',w:1.3,a:.34})}});L.hole(c,G.rrect(-w/2+11,-h/2+10,w-22,h-20,4),{color:'#c0854b',to:'#8a5529',depth:3,rough:.3,paint:p=>{const n=noise1(i+30);for(let j=0;j<12;j++)M.lines(p,[[0,1,2,3,4,5,6].map(q=>[-w/2+q*w/6,-h/2+8+j*5+4*n(q/2+j*.2)])],{color:'#4a270e',w:1.2,a:.3})}});
       const W=w>100?52:46;L.cut(c,G.rrect(-W/2-5,-h/2+7,W+10,36,5),{color:'brass',lift:3,rough:.2,th:2});L.cut(c,G.rrect(-W/2,-h/2+11,W,28,3),{color:'#fffaf0',to:'#eadcb9',lift:0,rough:.1,th:0});L.txt(c,String(k+1),0,-h/2+35,28,{color:'navy',w:800,press:false});
       L.cut(c,G.svg('M-17 12 C-17 30 17 30 17 12 L11 12 C11 22 -11 22 -11 12Z'),{color:'brass',lift:4,rough:.1,th:2.6});for(const d of[-1,1])L.cut(c,G.ellipse(d*14,12,4.6),{color:'gold',lift:2,rough:0})},{x,y,lift:7,res:1.7,z:0});f.o.order=8;f.to(u,{y:y+13,s:1.055},.26,'back')});
  // the count, on an enamel plate
  const pl=L.free(S,[-152,-96,152,96],c=>{L.cut(c,G.rrect(-146,-88,292,174,18),{color:'brass',lift:0,rough:.3,th:6});L.foil(c,-146,-88,292,174,{a:.4});L.cut(c,G.rrect(-134,-77,268,152,12),{color:'#fffaf0',to:'#e8dbb8',lift:-1,rough:.2,th:0});L.hole(c,G.rrect(-134,-77,268,152,12),{color:'#fffaf0',to:'#eadcb9',depth:4,rough:.1});for(const[X,Y]of[[-1,-1],[1,-1],[-1,1],[1,1]])L.dot(c,X*139,Y*81,4,'#5b3a10');L.txt(c,'clinical studies',0,58,33,{color:'#22386b',w:800})},{x:540,y:CT+110,lift:12,z:0});pl.o.order=9;
  const n15=S.counter({x:540,y:CT+110-22,size:128,weight:800,from:0,color:'navy',lift:5,thick:3,z:0});n15.o.order=10;for(let k=0;k<15;k++)n15.to(tMeta-.05+k*.062+.05,{v:k+1},.01,'lin');n15.to(tMeta+.95,{s:1.12},.1,'out').to(tMeta+1.05,{s:1},.3,'back');
  // the balance, with the prize as its hub
  const bal=K.balance(S,{x:540,y:890,s:.66,arm:560,z:22});bal.o.order=12;for(const q of[bal.parts.left,bal.parts.right])q.set(-1,{s:1.42});
  const dB=inPan(syB,1),dR5=inPan(syR,-1);bal.parts.left.add(dB);bal.parts.right.add(dR5);
  const drop=(n,t,d)=>n.show(t-.34).set(-2,{y:-560}).to(t-.34,{y:0},.34,'in').to(t,{sy:.93,sx:1.03},.07,'out').to(t+.07,{sy:1,sx:1},.3,'back');drop(dB,tCmp,-1);drop(dR5,tTwo-.02,1);
  // name tags hang under the pans
  const nt=(par,t,q,u)=>{const n=S.tag(t,{x:0,y:328,color:q.tag,size:39}).from(u,{s:.3,a:0},.34,'back');par.add(n);par.kids.unshift(par.kids.pop());return n};nt(bal.parts.left,'Bioceramic',BIO,tCmp+.1);nt(bal.parts.right,'Resin',RES,tTwo+.1);
  bal.tilt(tCmp,-9,.5,'back');bal.tilt(tTwo,6.5,.34,'io');bal.tilt(tTwo+.34,0,tDif+.5-tTwo-.34,damp(1.5,3.2));S.sfx(tCmp,'tap',.7);S.sfx(tTwo,'tap',.7);
  const ros5=rosette(540,890-290*.66,[BIO,RES],{s:.56});ros5.o.order=13;base(ros5,{z:26});ros5.parts.tails.to(tCmp,{rot:9},.5,'back').to(tTwo,{rot:-8},.34,'io').to(tTwo+.34,{rot:0},tDif+.5-tTwo-.34,damp(1.5,3));
});

// ================================================================== b6: the thread is the line of no difference; a syringe of sealer draws the real interval on a log scale
S.headline('b6',{sub:'Odds of failure'});
const X6=o=>700+700*Math.log(o),tRs=A('b6','result'),tDi=A('b6','disagrees'),t26=A('b6','2026'),tFo=A('b6','found'),tFe=A('b6','fewer'),tFa=A('b6','failures'),tWi=A('b6','with'),tB6=A('b6','bioceramic'),tOt=A('b6','other'),t7=B.b7.t0;
const tLo=A('b7','loose'),tCr=A('b7','criteria'),tSh=A('b7','shrinking'),tLe=A('b7','lesion'),tCo=A('b7','counts'),tSu=A('b7','success'),tJu=A('b7','judged'),tSt=A('b7','strictly'),tDf=A('b7','difference'),tWa=A('b7',"wasn't"),tSi=A('b7','significant'),t8=B.b8.t0;
const bead=(x0,x1,col,seed)=>{const W=x1-x0,H=41;return L.free(S,[-8,-56,W+8,56],c=>{const n=noise1(seed),pt=[],pb=[],N=Math.round(W/4);for(let i=0;i<=N;i++){const u=i/N,x=u*W,e=Math.min(x,W-x),cap=e<H?Math.sqrt(1-((H-e)/H)**2):1,r=H*cap*(1+.035*n(x/70));pt.push([x,-r]);pb.unshift([x,r])}
   L.cut(c,[[...pt,...pb]],{color:col.lt,to:col.dk,lift:0,rough:.2,th:4,paint:p=>{const f=p.createLinearGradient(0,-H,0,H);f.addColorStop(0,mix(col.c,'#ffffff',.55));f.addColorStop(.3,mix(col.c,'#ffffff',.18));f.addColorStop(.62,col.c);f.addColorStop(1,mix(col.c,col.dk,.85));p.fillStyle=f;p.fillRect(-10,-60,W+20,120);
     L.cut(p,[[...pt,...pb].map(([x,y])=>[W/2+(x-W/2)*(W-44)/W,y*.56-5])],{color:mix(col.c,'#ffffff',.42),to:col.c,lift:3,rough:.2,th:1.5});M.lines(p,[[24,W*.3,W*.55,W*.72].map((x,i)=>[x,-H*.62+3*n(i)])],{color:'#ffffff',w:7,a:.8,taper:.5});M.lines(p,[[W*.78,W*.84].map(x=>[x,-H*.6])],{color:'#ffffff',w:6,a:.7});const r=rng(seed);for(let i=0;i<W/3;i++){p.fillStyle=i%2?'rgba(255,255,255,.7)':'rgba(10,40,110,.22)';p.beginPath();p.arc(r()*W,(r()-.5)*70,.8+r()*1.7,0,7);p.fill()}}})},{x:x0,y:0,lift:13,res:1.5,dir:'right',px:0,py:0})};
const gem=(x,y)=>L.free(S,[-40,-52,40,54],c=>{const P=[[0,-48],[36,0],[0,48],[-36,0]];L.cut(c,[P],{color:'gold',lift:0,rough:0,th:5});[['#fff6cf',0,3],['#c98a1f',2,1],['#e9b544',3,2],['#f8d878',0,1]].forEach(([f,a,b],i)=>L.cut(c,[[P[a],P[b],[0,0]]],{color:f,to:mix(f,'#8a5512',i===1?.3:.1),lift:0,rough:0,th:0,rim:.6}));L.cut(c,[P.map(([x,y])=>[x*.42,y*.42])],{color:'#fff3c2',to:'#eebf4a',lift:2,rough:0,th:1})},{x,y,lift:12,res:1.6});
let ln;const b6=picture(9,t6-.2,t8+.5,()=>{
  // the thread stands first; a pleated fan opens from it to each side: sky for bioceramic, steel for the others
  const fan=(d,cols)=>L.free(S,d<0?[-140,470,700,1470]:[700,470,1220,1470],c=>{c.save();c.beginPath();c.rect(d<0?-140:700,470,d<0?840:520,1000);c.clip();c.translate(700,1212);const N=26,a0=d<0?Math.PI/2:-Math.PI/2,da=Math.PI/N;
     cols.forEach(([R,A0,B0,lob],k)=>{const e=[[0,0]];for(let i=0;i<=N*8;i++){const u=i/(N*8),r=R-(lob?lob*(1-Math.pow(Math.abs(Math.sin(u*N*Math.PI)),.6)):0);e.push([r*Math.cos(a0+u*Math.PI),r*Math.sin(a0+u*Math.PI)])}
       L.cut(c,[e],{color:A0,to:B0,lift:k?22:0,rough:.4,th:k?6:0,rim:k?1:0,lit:.5,paint:p=>{for(let i=0;i<N;i++){const a=a0+i*da,W=(u,v,f)=>{p.fillStyle=f;p.beginPath();p.moveTo(0,0);p.lineTo(R*1.02*Math.cos(a+u*da),R*1.02*Math.sin(a+u*da));p.lineTo(R*1.02*Math.cos(a+v*da),R*1.02*Math.sin(a+v*da));p.fill()},lt0=Math.max(0,-Math.cos(a+da/2-Math.PI*.25))*.10;W(0,.5,`rgba(255,255,255,${.16+lt0})`);W(.16,.5,'rgba(255,255,255,.05)');W(.5,1,'rgba(3,9,34,.22)');W(.74,1,'rgba(3,9,34,.14)');W(.9,1,'rgba(3,9,34,.2)');L.line(p,[[R*.03*Math.cos(a),R*.03*Math.sin(a)],[R*Math.cos(a),R*Math.sin(a)]],{color:'#ffffff',w:2.2,a:.42})}
         for(let j=1;j<4;j++){p.strokeStyle='rgba(255,255,255,.13)';p.lineWidth=2;p.beginPath();p.arc(0,0,R-(lob||0)-10-j*9,0,7);p.stroke()}}})});c.restore();
     const x0=d<0?-140:700,W0=d<0?840:520,v=c.createLinearGradient(0,520,0,1400);v.addColorStop(0,'rgba(3,7,28,.42)');v.addColorStop(.28,'rgba(3,7,28,0)');v.addColorStop(.74,'rgba(3,7,28,0)');v.addColorStop(1,'rgba(3,7,28,.55)');c.fillStyle=v;c.fillRect(x0,470,W0,1000)},{x:700,lift:22,res:.95,px:700,py:0});
  const pL=fan(-1,[[1300,'#1f4796','#173573',0],[760,'#2b5db4','#214a94',26],[500,'#3a72cc','#2b5db0',20],[270,'#5b95e8','#3f78cc',14]]),pR=fan(1,[[1300,'#4b576d','#38435a',0],[760,'#66738a','#4f5b71',26],[500,'#8390a6','#66738a',20],[270,'#a9b5c6','#8390a6',14]]);
  for(const q of[pL,pR]){base(q,{x:0});q.set(-2,{sx:.004}).to(t6-.16,{sx:1},.52,damp(1.1,5.5))}pL.o.order=1;pR.o.order=1.1;S.sfx(t6-.1,'slide',.7);
  const gl=S.glow({x:430,y:850,r:430,color:'#cfe4ff',a:.3});gl.o.order=2;gl.from(t6+.4,{a:0},.5);
  // brass rail with a logarithmic scale
  const RY=1218,rail=L.free(S,[-120,RY-62,1200,RY+70],c=>{L.cut(c,G.rect(-110,RY-46,1300,104),{color:'#5b3515',to:'#2c170a',lift:0,rough:.4,th:6});L.cut(c,G.rect(-110,RY-52,1300,92),{color:'brass',lift:4,rough:.3,th:5});L.foil(c,-110,RY-52,1300,92,{a:.4,n:3});L.hole(c,G.rect(-110,RY-42,1300,72),{color:'#fbe7b2',to:'#dcae52',depth:3,rough:.2});L.line(c,[[-110,RY-30],[1190,RY-30]],{color:'#4a2a0a',w:3,a:.85});
     for(let i=30;i<=200;i++){const o=i/100,x=X6(o),mj=i%50===0||i===70,md=i%10===0;if(!mj&&!md&&(i%5||o>1.6))continue;L.line(c,[[x,RY-30],[x,RY-30+(mj?26:md?19:12)]],{color:'#3a1f06',w:mj?5:md?3.4:2,a:.9})}
     for(const o of[.5,.7,1.5])L.txt(c,String(o),X6(o),RY+27,38,{color:'#3a1f06',w:800});for(const X of[36,1050])L.cut(c,G.ellipse(X,RY+2,15),{color:'brass',lift:4,rough:0,th:3})},{lift:16,z:10});rail.o.order=4;rail.from(t6-.12,{y:'+=260'},.5,'back');
  // the thread, taut; it hums when it is struck
  const hum=t=>[[t6+.12,9],[tRs+.12,15],[tDi+.32,11],[tWa+.12,12]].reduce((a,[u,k])=>t>u?a+k*Math.exp(-3.4*(t-u))*Math.sin((t-u)*52):a,0);
  ln=S.dyn((c,t)=>{const h=hum(t),P=k=>{c.beginPath();for(let y=470;y<=1230;y+=14){const u=(y-500)/730;c.lineTo(700+h*Math.sin(Math.PI*clamp(u))+k,y)}};c.lineCap='butt';P(5);c.strokeStyle='rgba(3,8,30,.42)';c.lineWidth=9;c.stroke();P(0);c.strokeStyle='#8a6a34';c.lineWidth=8;c.stroke();P(-.6);c.strokeStyle='#fff3d2';c.lineWidth=5.4;c.stroke();c.strokeStyle='rgba(120,84,30,.75)';c.lineWidth=5.4;c.setLineDash([2.4,8]);P(-.6);c.stroke();c.setLineDash([])},{z:16});ln.o.order=6;
  const r6=rosette(700,RY-6,[BIO,{c:'#c3ccd8',lt:'#eef2f7',dk:'#6d7a8f'}],{s:.66});r6.o.order=7;base(r6,{z:18});r6.from(tRs-.26,{y:560},.38,'in').to(tRs+.12,{y:'-=26'},.12,'out').to(tRs+.24,{y:RY-6},.14,'in');r6.parts.tails.to(tRs+.12,{rot:7},.12,'out').to(tRs+.24,{rot:0},1.4,damp(2,3.4));S.sfx(tRs+.12,'thud',.6);
  // the first interval, 0.50 to 0.99, laid down by the syringe
  const y1=872,bd=bead(X6(.5),X6(.99),BIO,5);bd.set(-1,{y:y1,wipe:0});bd.o.order=8;base(bd,{z:20});const e0=t26+.4,e1=tFo+.08;bd.to(e0,{wipe:1},e1-e0,'io');
  const sy=K.sealerSyringe(S,{x:634,y:1112,s:1.16,rot:-90,z:30,label:'',sub:''});sy.o.order=9;
  // it slides in along the rail, stands up on the date, lays the bead down, and lies back
  sy.from(tDi-.1,{x:'-=820'},.5,'soft').to(tDi+.4,{x:'-=16'},.3,'io').to(t26-.02,{x:X6(.5)+14,y:y1-26,rot:-44,s:1.42},.4,'io').to(e0,{x:X6(.99)-8,rot:-72},e1-e0,'io').to(e1+.08,{x:'-=26',y:'-=52'},.18,'out').to(e1+.26,{x:634,y:1112,rot:-90,s:1.16},.46,'io').to(e1+.72,{y:'-=8'},.09,'out').to(e1+.81,{y:1112},.12,'in').to(tB6,{y:'-=20'},.12,'out').to(tB6+.12,{y:1112},.14,'in');sy.parts.plunger.to(e0,{y:'+=118'},e1-e0,'io');S.sfx(e1+.72,'tap',.7);
  const st6=L.free(S,[-40,-500,40,-286],c=>{L.cut(c,G.rrect(-36,-494,72,202,6),{color:'#fffaf0',to:'#eadcb9',lift:0,rough:.2,th:2,paint:p=>{p.fillStyle='#2f62b5';p.fillRect(-36,-494,72,13);p.fillRect(-36,-305,72,13)}});c.save();c.translate(0,-393);c.rotate(Math.PI/2);L.txt(c,'Bioceramic',0,11,31,{color:'navy',w:800,press:false});c.restore()},{lift:5,res:2});sy.add(st6);
  const g1=gem(X6(.7),y1);g1.o.order=10;base(g1,{z:24});g1.from(tFe-.02,{s:0,rot:-90},.42,'back');
  const N1=S.group({x:X6(.7),y:738});N1.o.order=11;base(N1,{z:26});N1.add(S.text('OR',{x:-232,y:-6,size:64,weight:800,color:'#fffdf6',lift:6,thick:3,sh:.7}),S.text('0.70',{x:22,y:0,size:186,weight:800,color:'#fffdf6',lift:10,thick:5,sh:.8}));N1.from(tFa-.04,{s:.4,a:0},.42,'back');
  const lim=(t,x,y,u)=>S.text(t,{x,y,size:42,weight:800,color:'#fffdf6',lift:5,thick:2,sh:.8}).from(u,{a:0,y:'+=20'},.3,'soft');const l1=lim('0.50',X6(.5)+40,y1+92,tWi),l2=lim('0.99',X6(.99)-46,y1+92,tWi+.14);l1.o.order=l2.o.order=11.2;base(l1,{z:22});base(l2,{z:22});
  // the other sealers, all kinds: two crimped tubes, a powder jar and a liquid bottle, standing on the rail
  const RT=RY-52,oth=[
   L.free(S,[-52,-268,52,4],c=>{L.cut(c,G.rrect(-30,-46,60,46,5),{color:'#f6f1e4',to:'#cfc3a5',cyl:'x',lift:0,rough:.1,th:3});for(let i=-5;i<=5;i++)L.line(c,[[i*5.4,-42],[i*5.4,-4]],{color:'#8b7c57',w:1.6,a:.5});L.cut(c,G.svg('M-40 -52 L40 -52 L47 -238 L-47 -238Z'),{color:'#f2b437',to:'#b8730f',cyl:'x',lift:3,rough:.3,th:3});L.cut(c,G.rect(-49,-262,98,28),{color:'steel',lift:3,rough:.2,th:3});for(let i=-6;i<=6;i++)L.line(c,[[i*7.4,-260],[i*7.4,-237]],{color:'#54647f',w:2,a:.7});L.cut(c,G.rect(-42,-190,84,86),{color:'#fffaf0',to:'#eadcb9',lift:2,rough:.2});L.txt(c,'A',0,-130,58,{color:'#7a4d0c',w:800})},{lift:14,res:1.5}),
   L.free(S,[-52,-268,52,4],c=>{L.cut(c,G.rrect(-30,-46,60,46,5),{color:'#f6f1e4',to:'#cfc3a5',cyl:'x',lift:0,rough:.1,th:3});for(let i=-5;i<=5;i++)L.line(c,[[i*5.4,-42],[i*5.4,-4]],{color:'#8b7c57',w:1.6,a:.5});L.cut(c,G.svg('M-40 -52 L40 -52 L47 -238 L-47 -238Z'),{color:'#e9edf3',to:'#a8b4c6',cyl:'x',lift:3,rough:.3,th:3});L.cut(c,G.rect(-49,-262,98,28),{color:'steel',lift:3,rough:.2,th:3});for(let i=-6;i<=6;i++)L.line(c,[[i*7.4,-260],[i*7.4,-237]],{color:'#54647f',w:2,a:.7});L.cut(c,G.rect(-42,-190,84,86),{color:'#fffaf0',to:'#eadcb9',lift:2,rough:.2});L.txt(c,'B',0,-130,58,{color:'#7a4d0c',w:800})},{lift:14,res:1.5}),
   L.free(S,[-66,-226,66,4],c=>{L.cut(c,'M-58 0 L58 0 L58 -132 Q58 -156 34 -160 L-34 -160 Q-58 -156 -58 -132Z',{color:'#8a4a1c',to:'#4f260b',cyl:'x',lift:0,rough:.2,th:4});L.cut(c,G.rrect(-36,-212,72,54,8),{color:'#2a3142',to:'#10141f',cyl:'x',lift:4,rough:.1,th:3});for(let i=-5;i<=5;i++)L.line(c,[[i*6.4,-208],[i*6.4,-164]],{color:'#7c879e',w:1.6,a:.4});L.cut(c,G.rect(-50,-118,100,84),{color:'#fffaf0',to:'#eadcb9',lift:2,rough:.2,paint:p=>{p.fillStyle='#4f9e7f';p.fillRect(-50,-118,100,20)}});for(let i=0;i<3;i++)L.line(c,[[-34,-82+i*16],[34-i*12,-82+i*16]],{color:'#5b4a33',w:5,a:.6});c.fillStyle='rgba(255,255,255,.4)';c.fillRect(-49,-146,8,132)},{lift:14,res:1.5}),
   L.free(S,[-70,-176,70,4],c=>{L.cut(c,G.rrect(-60,-126,120,126,14),{color:'#f8f5ee',to:'#c9c2b2',cyl:'x',lift:0,rough:.2,th:4});L.cut(c,G.rrect(-66,-168,132,46,9),{color:'#5fae8c',to:'#2f7458',cyl:'x',lift:4,rough:.1,th:3});for(let i=-9;i<=9;i++)L.line(c,[[i*6.6,-164],[i*6.6,-126]],{color:'#1d4d39',w:1.6,a:.4});L.cut(c,G.rect(-52,-100,104,70),{color:'#fffaf0',to:'#eadcb9',lift:2,rough:.2,paint:p=>{p.fillStyle='#4f9e7f';p.fillRect(-52,-100,104,18)}});for(let i=0;i<2;i++)L.line(c,[[-34,-64+i*16],[30-i*12,-64+i*16]],{color:'#5b4a33',w:5,a:.6})},{lift:14,res:1.5})];
  [[836,1.06],[932,1.06],[1022,1.02],[884,.98]].forEach(([x,k],i)=>{const n=oth[i],y=i===3?RT+16:i===2?RT+6:RT;base(n,{x,y,s:k,z:i===3?34:14+i*3,order:i===3?12:11.6+i*.05});const u=tDi-.16+[0,.13,.26,.39][i],h=tOt-.06+i*.05;n.from(u,{y:'-=700'},.3,'in').to(u+.3,{sy:.9,sx:1.06},.07,'out').to(u+.37,{sy:1,sx:1},.24,'back').to(h,{y:y-24},.12,'out').to(h+.12,{y},.13,'in').to(h+.25,{sy:.93,sx:1.04},.06,'out').to(h+.31,{sy:1,sx:1},.22,'back');n.hide(t7+.75);S.sfx(u+.3,'tap',.4)});
  const tO=S.tag('Other\nsealers',{x:934,y:812,color:'#dfe5ee',size:44,z:26}).from(tOt+.1,{s:.4,a:0},.36,'back');tO.o.order=12.1;
  // under the film the picture is rearranged for two rows
  const m=t7+.75;tO.hide(m);sy.hide(m);const up=-152;bd.to(m,{y:y1+up},.01);g1.to(m,{y:y1+up},.01);l1.to(m,{y:y1+up+84},.01);l2.to(m,{y:y1+up+84},.01);N1.to(m,{y:610,s:.72},.01);
  const y2=1022,b2=bead(X6(.67),X6(1.19),{c:'#a9cdfb',lt:'#e3f0ff',dk:'#5b86c4'},9);b2.set(-1,{y:y2,wipe:0});b2.o.order=8.5;base(b2,{z:20});b2.to(tDf-.12,{wipe:1},tWa+.3-tDf+.12,'io');
  const g2=gem(X6(.89),y2);g2.o.order=10.5;base(g2,{z:24});g2.from(tWa+.22,{s:0,rot:-90},.36,'back');
  const N2=S.group({x:X6(.89)-66,y:y2-101,s:.72});N2.o.order=11.5;base(N2,{z:26});N2.add(S.text('OR',{x:-232,y:-6,size:64,weight:800,color:'#fffdf6',lift:6,thick:3,sh:.7}),S.text('0.89',{x:22,y:0,size:186,weight:800,color:'#fffdf6',lift:10,thick:5,sh:.8}));N2.from(tWa+.3,{s:.3,a:0},.36,'back');
  const l3=lim('0.67',X6(.67)+34,y2+88,tWa+.42),l4=lim('1.19',X6(1.19)-20,y2+88,tWa+.5);l3.o.order=l4.o.order=11.3;base(l3,{z:22});base(l4,{z:22});
  const tL=S.tag('Loose',{x:112,y:y1+up,color:'gold',size:42,z:26}).show(m),tS=S.tag('Strict',{x:X6(.67)-128,y:y2,color:'cream',size:42,z:26}).show(m);tL.o.order=12;tS.o.order=12.1;
});

// ================================================================== b7a: a radiograph held close; the lesion shrinks, and that is enough for the loose seal
const XR={bone:'#7d93b4',bone2:'#4c6288',lam:'#e6eef8',root:'#b4c4da',root2:'#7e93b2',fill:'#ffffff',dark:'#0a1120'};
const film7=(()=>{const g=S.group({x:540,y:965,order:12,px:0,py:0});const R7=236,LC=[-6,62];
  const base7=L.free(S,[-585,-490,585,490],c=>{
    L.cut(c,G.rrect(-575,-478,1150,956,40),{color:'#e8edf4',to:'#a9b6c9',lift:0,rough:.4,th:7});L.hole(c,G.rrect(-545,-448,1090,896,26),{color:XR.bone,to:XR.bone2,depth:12,rough:.4,paint:p=>{
      // bone: real cells cut through the lighter sheet, wide apart far from the tooth, tight in the new bone
      const d=(x,y)=>Math.hypot(x-LC[0],y-LC[1]),rt=curve([[-460,196],[-300,172],[-160,132],[-40,82],[20,48],[60,20]]),out=q=>{const[x,y]=q;return d(x,y)>R7+34&&(y>70||Math.abs(x)>rt(y)+44)};
      M.cells(-560,-460,1120,920,78,17,{strut:19,jit:.95,keep:out}).forEach(({q},i)=>M.hole(p,[q],{color:i%3?'#33476c':'#283a5c',to:'#17233d',depth:9,rough:.5,lip:'rgba(226,238,255,.5)'}));
      M.cells(-560,-460,1120,920,50,23,{strut:12,jit:.95,keep:q=>out(q)}).forEach(({q},i)=>{if(i%3===0)M.lines(p,[[...q,q[0]]],{color:'#c4d3e8',w:2.4,a:.28})});
      M.cut(p,G.blob(LC[0],LC[1],R7+24,R7+16,{seed:5,amp:.05}),{color:'#8ea4c4',to:'#637a9f',lift:3,rough:.8,th:0});
      M.cells(LC[0]-R7,LC[1]-R7,2*R7,2*R7,38,31,{strut:11,jit:.95,keep:([x,y])=>d(x,y)<R7+2}).forEach(({q},i)=>M.hole(p,[q],{color:'#4a6089',to:'#2e4165',depth:5,rough:.4,lip:'rgba(230,240,255,.55)'}));
      const v=p.createRadialGradient(-60,20,260,0,0,720);v.addColorStop(0,'rgba(4,8,24,0)');v.addColorStop(1,'rgba(4,8,24,.72)');p.fillStyle=v;p.fillRect(-560,-460,1120,920)}});
    L.cut(c,G.ellipse(-505,405,13),{color:'#e8edf4',lift:3,rough:.1})},{lift:44,res:1,tex:.5});
  // outline of the lesion as it was
  const was=S.dyn((c,t)=>{const a=clamp((t-tSh-.2)/.5);if(!a)return;const b=G.blob(LC[0],LC[1],R7-4,R7*.94-4,{seed:21,amp:.05})[0];c.globalAlpha=a;c.lineWidth=6;c.lineCap='round';c.setLineDash([4,17]);c.strokeStyle='rgba(3,8,26,.7)';c.beginPath();b.forEach(([x,y],i)=>i?c.lineTo(x+2,y+3):c.moveTo(x+2,y+3));c.closePath();c.stroke();c.strokeStyle='#f3f8ff';c.beginPath();b.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.stroke();c.setLineDash([])});
  // the lesion: a dark well in four steps
  const les=L.free(S,[-R7-16,-R7-16,R7+16,R7+16],c=>{for(let i=0;i<4;i++)L.hole(c,G.blob(0,0,R7-i*36,(R7-i*36)*.94,{seed:21+i,amp:.05+i*.012}),{color:['#2c3f63','#1d2c4a','#121d35','#080e1c'][i],to:['#1c2b49','#121d35','#0a1223','#04070f'][i],depth:17,rough:.8})},{x:LC[0],y:LC[1],lift:0,shadow:0,res:1.1});
  // the root with its dense filling
  const rt=curve([[-470,196],[-300,172],[-160,132],[-40,82],[20,48],[48,26],[62,6]]),cn=curve([[-470,50],[-300,42],[-160,31],[-40,19],[14,10],[36,3]]),bend=y=>22*Math.sin((y+470)/530*2.4)-22*Math.sin(2.4),P=(w,y0,y1,k=0)=>pipe(y=>w(y)+k,y0,y1,8,bend);
  const root=L.free(S,[-260,-480,260,90],c=>{L.cut(c,P(rt,-470,62,15),{color:XR.lam,to:'#aebdd4',lift:0,rough:.6,th:3});L.cut(c,P(rt,-470,62,8),{color:'#16223c',to:'#0d1528',lift:0,rough:.4,th:0,rim:0});
     L.cut(c,P(rt,-470,62),{color:XR.root,to:XR.root2,lift:8,rough:.6,th:4,paint:p=>{const f=p.createLinearGradient(-190,0,190,0);f.addColorStop(0,'rgba(8,16,40,.42)');f.addColorStop(.22,'rgba(255,255,255,.12)');f.addColorStop(.5,'rgba(255,255,255,.3)');f.addColorStop(.8,'rgba(255,255,255,.05)');f.addColorStop(1,'rgba(8,16,40,.5)');p.fillStyle=f;p.fillRect(-260,-480,520,580);}});
     for(let i=1;i<4;i++)L.cut(c,P(y=>lerp(rt(y),cn(y)+4,i*.26),-470,54-i*6),{color:mix(XR.root,'#eef4fc',i*.2),to:mix(XR.root2,'#b7c7de',i*.25),lift:4,rough:.7,th:2,a:.55});
     L.cut(c,P(cn,-470,38,9),{color:'#24344f',to:'#16223c',lift:0,rough:.3,th:0,rim:0});L.cut(c,P(cn,-470,34),{color:'#ffffff',to:'#dfe7f2',lift:7,rough:.4,th:3,paint:p=>{M.lines(p,[[-460,-300,-160,-60,10].map(y=>[bend(y)-cn(y)*.45,y])],{color:'#ffffff',w:7,a:.9,taper:.6});M.lines(p,[[-460,-300,-160,-60,10].map(y=>[bend(y)+cn(y)*.62,y])],{color:'#8ba0bf',w:6,a:.6,taper:.6})}})},{lift:18,res:1.15});
  // the seal of success
  const seal=S.group({x:318,y:150});{const rib=d=>L.free(S,[Math.min(0,d*90)-6,20,Math.max(0,d*90)+6,236],c=>{L.cut(c,G.svg(`M${d*4} 30 L${d*34} 226 L${d*56} 196 L${d*88} 214 L${d*62} 24Z`),{color:'#2f62b5',to:'#173573',lift:0,rough:.4,th:4});L.line(c,[[d*22,60],[d*46,200]],{color:'#f4ca5c',w:3,a:.9});L.line(c,[[d*50,56],[d*74,196]],{color:'#f4ca5c',w:3,a:.9})},{lift:12});
     seal.add(rib(-1),rib(1),L.free(S,[-150,-150,150,152],c=>{L.cut(c,scal(142,28,13,.8),{color:'gold',lift:0,rough:.2,th:7,paint:p=>pleats(p,96,142,28,0,{hi:.34,lo:.2})});foilIn(c,scal(142,28,13,.8),-142,-142,284,284,{a:.45});L.cut(c,G.ellipse(0,0,108),{color:'#fff0bf',to:'#d9a02f',lift:4,rough:.1,th:2});L.hole(c,G.ellipse(0,0,99),{color:'#27498c',to:'#101f49',depth:7,rough:.1});L.cut(c,G.svg('M-46 -34 L-28 -52 L-8 -31 L36 -76 L54 -58 L-8 6Z'),{color:'gold',lift:7,rough:.1,th:4});L.txt(c,'Success',0,50,43,{color:'#fff6da',w:800})},{lift:24,res:1.3}))}
  const mark=S.dyn((c,t)=>{const a=clamp((t-tJu-.1)/.3);if(!a)return;c.globalAlpha=a*.9;c.lineWidth=5;c.lineCap='round';c.setLineDash([3,15]);c.strokeStyle='#ffe9a8';c.beginPath();c.arc(318,150,128,0,7);c.stroke();c.setLineDash([])});
  const red=S.dyn((c,t)=>{const u=E.io(clamp((t-tSt+.16)/.42));if(!u)return;const R=136;c.lineCap='round';for(const[f,w,o]of[['rgba(3,8,26,.55)',13,3],['#ff5a5f',9,0]]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.arc(LC[0]+2+o,LC[1]-6+o*1.4,R,.52,.52+Math.PI*(1-.33)*u*1.0);c.stroke()}});
  // which rule is in force
  const pl=S.tag('Loose',{x:-344,y:-322,color:'gold',size:58}),ps=S.tag('Strict',{x:-344,y:-322,color:'cream',size:58});
  g.add(base7,was,les,red,root,mark,seal,pl,ps);
  const u=t7+.02;g.from(u-.2,{y:'-=1020',rot:7},.62,E.out).to(u+.42,{y:'+=14',rot:-2.2},.12,'io').to(u+.54,{y:'-=14',rot:-1.4},.26,'io');g.sway({x:3,y:4,rot:.35,period:7});S.sfx(u+.2,'slide',.8);
  pl.from(tLo+.02,{s:.3,a:0},.36,'back');les.to(tCr-.05,{s:1.05},.22,'out').to(tCr+.2,{s:1},.4,'io').to(tSh,{s:1.03},.14,'out').to(tSh+.14,{s:.50,x:LC[0]+2,y:LC[1]-6},1.05,'io');
  seal.from(tSu-.12,{s:2.2,rot:-24,a:0},.22,'in').to(tSu+.1,{s:.93},.06,'out').to(tSu+.16,{s:1},.4,'back');S.sfx(tSu+.1,'thud',.8);
  pl.to(tJu,{sy:0},.12,'in').hide(tJu+.12);ps.show(tJu+.12).set(-2,{sy:0}).to(tJu+.12,{sy:1},.24,'back');S.sfx(tJu,'flip',.6);
  les.to(tSt-.02,{s:.56},.16,'out').to(tSt+.14,{s:.50},.4,'back');
  seal.to(tSt+.05,{rot:-13,y:'+=12'},.16,'out').exit(tSt+.21,{rot:64,y:'+=620',x:'+=70'},.42,'in');S.sfx(tSt+.05,'tear',.5);
  const o=tDf-.52;g.to(o,{x:'+=16'},.1,'out').to(o+.1,{x:-760,rot:-9},.42,'in');g.t1=o+.55;S.sfx(o+.1,'slide',.8);return g})();

// ================================================================== b8: night; two root tips burn like candles. Flame height = share of teeth with pain, 10 px per point
const tSim=A('b8','similar'),tOv=A('b8','overall'),tOne=A('b8','one'),tLg=A('b8','large'),tFav=A('b8','favored'),tB8=A('b8','bioceramic'),tFi=A('b8','first'),tDay=A('b8','day'),tTh=A('b8','then'),tGap=A('b8','gap'),tFad=A('b8','faded'),t9=B.b9.t0;
S.headline('b8',{text:'Pain:\na brief edge',sub:'Teeth with pain after treatment'});
const NIGHT=['#26397a','#1d2d63','#16234f','#101a3d'];
const night=(seed,mx,my)=>S.paper(G.rect(-160,470,1400,1010),{color:'#1c2b60',to:'#0b1230',z:0,plies:0,rich:false,thick:0,shadow:0,rough:0,paint:c=>{const r=rng(seed);for(let i=0;i<6;i++)M.cut(c,G.blob(mx,my,620-i*92,560-i*84,{seed:seed+i,amp:.05}),{color:mix('#1a2858','#5b73bf',i/5*.62),to:mix('#121d45','#3d529c',i/5*.62),lift:10,rough:1.4});for(let i=0;i<58;i++){const x=-140+r()*1360,y=490+r()*620,R=3+r()*8;M.cut(c,G.star(x,y,R*.36,R,4,r()*40),{color:r()>.3?'#f7d98a':'#dfe9ff',lift:2,rough:0,rim:.5,a:.55+r()*.45})}}});
const FL='M0 6 C-74 6 -152 -44 -152 -140 C-152 -226 -92 -262 -70 -338 C-56 -388 -34 -432 12 -470 C6 -414 36 -388 66 -330 C80 -300 86 -280 86 -258 C108 -268 116 -292 113 -318 C146 -270 160 -208 151 -140 C141 -44 74 6 0 6Z';
const flame=(x,y,q,seed)=>{const g=S.group({x,y,px:0,py:0}),C=q===BIO?[['#163c8a','#0e2760'],['#2659ad','#184288'],['#3f7dd6','#2a61b6'],['#69a3ef','#457fd2'],['#a9cffb','#74aaf0']]:[['#8f3d06','#652804'],['#c4640d','#964707'],['#ec8f17','#c8700d'],['#fdb32c','#ea9114'],['#ffdf86','#fdbc3c']],SC=[1,.87,.74,.61,.46];
  C.forEach(([a,b],i)=>{const k=SC[i],sh=G.tf(G.svg(FL),{sx:(i%2?-1:1)*k,sy:k,y:-(i*8)});g.add(L.free(S,[-170,-480,170,14],c=>{L.cut(c,sh,{color:a,to:b,lift:0,rough:.7,th:5});L.cut(c,G.tf(sh,{sx:.93,sy:.95,y:-4}),{color:mix(a,'#ffffff',.07),to:b,lift:0,rough:.7,th:0,rim:.35})},{lift:i?10:16,res:1.2,px:0,py:0}).sway({rot:[1,1.6,2.2,2.8,3.4][i],period:[1.9,1.6,1.35,1.15,.95][i],phase:seed*.21+i*.37}))});return g};
const b8=picture(14,t8-.3,t9+1,()=>{
  const sky=night(8,540,800);sky.o.order=1;
  const moon=L.free(S,[-196,-196,196,196],c=>{L.cut(c,G.blob(0,0,186,186,{seed:4,amp:.012}),{color:'#fff6df',to:'#d9c596',lift:0,rough:.6,th:4,paint:p=>{for(const[x,y,r]of[[-80,-60,34],[60,-96,22],[90,30,40],[-40,70,48],[30,120,20],[-120,40,18],[10,-20,16]])M.hole(p,G.blob(x,y,r,r*.9,{seed:r,amp:.07}),{color:'#ead9b0',to:'#d2bc88',depth:5,rough:.4})}})},{x:540,y:812,lift:16});moon.o.order=2;const mg=S.glow({x:540,y:812,r:360,color:'#fff0c8',a:.34});mg.o.order=1.5;
  const h1=ridge(1236,34,31,'#3a4f94','#1f2e63','#14204a',{z:-60,g:62});h1.o.order=3;
  const X=[240,840],BY=1130,R8=X.map((x,i)=>{const n=bigTooth(x,BY+536*1.34,i?RES:BIO,1,[0,.52]);base(n,{rot:180,s:1.34,z:0});n.o.order=4;return n}),gw=X.map((x,i)=>{const n=S.glow({x,y:BY-150,r:330,color:i?'#ffb545':'#7db8ff',a:.62});n.o.order=3.5;return n});
  const F=X.map((x,i)=>{const n=flame(x,BY,i?RES:BIO,i?7:2);n.o.order=5;return n});
  const h2=ridge(1330,26,12,'#2c3d7a','#141f48','#0c1534',{z:26,g:88,m:46});h2.o.order=6;
  // flame heights
  const hgt=(n,g,t,h,d,e)=>{n.to(t,{sy:h/470,sx:.34+.66*h/470},d,e);g.to(t,{a:.2+.5*h/470},d,'io')};
  F.forEach((n,i)=>{n.set(-9,{sy:.02,sx:.1});gw[i].set(-9,{a:0});hgt(n,gw[i],t8+.06+i*.06,300,.6,'back');hgt(n,gw[i],tFav-.06,[380,470][i],.55,'back');hgt(n,gw[i],tGap+.02,140,.62,'io')});S.sfx(t8+.1,'whoosh',.5);
  const N8=X.map((x,i)=>{const v=['38','47'][i],g=S.group({x,y:BY-112,z:12}),a=measure(v,126,800,-4),b=measure('%',70,800),c0='#fffdf6';g.add(S.text(v,{x:-(b+4)/2,y:0,size:126,weight:800,color:c0,lift:9,thick:4,sh:.9}),S.text('%',{x:(a+4)/2,y:-15,size:70,weight:800,color:c0,lift:8,thick:3,sh:.9}));g.o.order=7;return g.from([tB8,tB8+.3][i],{s:.3,a:0},.36,'back').exit(tTh+.02,{s:.5,a:0},.22,'in')});
  const cal=K.calendar(S,{x:540,y:796,s:.66,z:18,label:'1',sub:'Day'});cal.o.order=8;cal.from(tOne-.1,{y:'-=420',rot:-7},.4,'in').to(tOne+.3,{y:'-=12',rot:2},.1,'out').to(tOne+.4,{y:796,rot:0},.2,'io').to(tFi,{s:.73},.16,'out').to(tFi+.16,{s:.66},.4,'back');cal.page(tTh+.02,'2','Day',.42);S.sfx(tOne+.3,'tap',.6);
  // the prize hangs under the page and leans to the lower flame, then comes back
  const pen=S.group({x:540,y:940,px:0,py:0,z:20}),th=L.free(S,[-4,-4,4,96],c=>L.line(c,[[0,0],[0,92]],{color:'#fff0c8',w:4}),{lift:5}),rs=rosette(0,146,[BIO,RES],{s:.46});pen.add(th,rs);pen.o.order=7.5;pen.from(tOne-.1,{y:'-=420'},.4,'in').to(tOne+.3,{y:940},.01);pen.set(-9,{rot:0}).to(tOne+.3,{rot:7},.2,'out').to(tOne+.5,{rot:0},1,damp(1.6,3)).to(tFav,{rot:19},.6,damp(1.1,5)).to(tGap+.02,{rot:0},1.5,damp(1.4,3));
  // dark corner in front
  const fg=ridge(1392,16,77,'#0d1738','#070d22','#050a1c',{z:70,g:120,m:30,f:x=>-92*Math.exp(-(((x<540?x+60:1140-x)/170)**2))});fg.o.order=20;
});
b8.set(-9,{y:-930}).to(t8-.3,{y:0},.46,'out');S.sfx(t8-.3,'slide',.7);
// ================================================================== b9: a viaduct of molars, one year each. It stops at two; beyond is fog
const tFu=A('b9','follow-up'),tStp=A('b9','stops'),tBy=A('b9','by'),t2y=A('b9','two'),tYr=A('b9','years'),tLat=A('b9','later'),tD9=A('b9','differences'),tCou=A('b9','could'),tApp=A('b9','appear'),t10=B.b10.t0;
S.headline('b9',{text:'Short\nfollow-up'});
const b9=picture(15,t9-.2,t10+.6,()=>{
  const sky=night(19,250,760);sky.o.order=1;const gl=S.glow({x:330,y:760,r:470,color:'#ffd98a',a:.42});gl.o.order=1.5;
  // the ground is a jaw at night; it ends in a cliff after the second tooth
  const cliff=(x0,w,d)=>x=>{const u=clamp((x-x0)/w);return d*u*u*(3-2*u)};
  const h0=ridge(1064,46,41,'#4358a3','#223372','#14204a',{z:-150,g:54,up:60,f:cliff(700,330,260)});h0.o.order=2;const h1=ridge(1150,30,52,'#33468c','#1b2958','#101a40',{z:-80,g:66,up:60,f:cliff(740,220,330)});h1.o.order=3;
  const DY=806,SZ=1.06;const tt=[[142,0],[566,1]].map(([x,i])=>{const n=K.tooth(S,{kind:'lowerMolar',cut:false,x,y:DY+22+306*SZ,s:SZ,z:0});n.o.order=4;return n});
  const h2=ridge(1128,12,63,'#3d529c','#17224c','#0f1a3f',{z:14,g:86,m:54,up:80,f:x=>cliff(742,130,420)(x)+26*Math.exp(-(((x-354)/60)**2))*-1});h2.o.order=5;
  // carved years
  const yr=[[142,'1','year'],[566,'2','years']].map(([x,n,w],i)=>{const g=S.group({x,y:DY+128,z:6});g.add(S.text(n,{x:0,y:0,size:178,weight:800,color:'#24407f',lift:6,thick:3,sh:.6}),S.text(w,{x:0,y:104,size:52,weight:800,color:'#24407f',lift:3,thick:1.5,sh:.5}));g.o.order=4.5;return g});yr[0].from(tFu-.02,{s:.4,a:0},.36,'back');yr[1].from(t2y-.04,{s:.4,a:0},.36,'back');
  // the road: planks, posts and a rail; it breaks off at the end of year two, and the last planks hang down
  const END=790,road=L.free(S,[-180,DY-74,END+44,DY+48],c=>{const r=rng(6);L.cut(c,[[[-170,DY+8],[END-16,DY+8],[END-4,DY+18],[END-22,DY+26],[END-10,DY+40],[-170,DY+40]]],{color:'#7a4d27',to:'#3a2010',lift:0,rough:.8,th:5});for(let x=-170;x<END-20;){const w=30+r()*12;L.cut(c,G.rect(x,DY-6,w-3,20),{color:mix('#c08449','#8a5529',r()),to:'#6b401f',lift:3,rough:.7,th:3});x+=w}
     for(let x=-120;x<END-60;x+=98){L.cut(c,G.rrect(x-5,DY-62,10,62,3),{color:'brass',cyl:'x',lift:3,rough:.2,th:2});L.cut(c,G.ellipse(x,DY-66,8),{color:'gold',lift:2,rough:0})}},{lift:16,z:10});road.o.order=6;
  const LP=-120+98*8,hang=S.group({x:END-16,y:DY+14,px:0,py:0,z:11});for(let i=0;i<3;i++){const n=L.free(S,[-26,-12,26,16],c=>L.cut(c,G.rrect(-20,-8,40,18,2),{color:['#b87c43','#a56b38','#8a5529'][i],to:'#5d3617',lift:0,rough:.8,th:4}),{x:8+i*11,y:30+i*40,rot:52+i*13,lift:9,res:1.6});hang.add(n)}
  hang.add(S.dyn(c=>{for(const[f,w,o]of[['rgba(3,8,26,.5)',5,3],['#f3d58c',3.6,0]]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(-6+o,-4+o);c.quadraticCurveTo(14+o,40+o,40+o,138+o);c.stroke()}}));hang.o.order=5.9;hang.set(-9,{rot:-4}).to(tStp+.3,{rot:9},.2,'out').to(tStp+.5,{rot:-2},2.4,damp(1.1,2.2));hang.sway({rot:1.6,period:3.4});
  const rope=S.dyn((c,t)=>{c.lineCap='round';for(const[o,f,w]of[[3,'rgba(3,8,26,.5)',5],[0,'#f3d58c',4]]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();for(let x=-120;x<LP;x+=98){c.moveTo(x+o*.5,DY-54+o);c.quadraticCurveTo(x+49,DY-30+o+2*Math.sin(t*1.7+x),x+98,DY-54+o)}c.moveTo(LP,DY-54+o);c.bezierCurveTo(LP+34+5*Math.sin(t*1.9),DY-20+o,END-14,DY-30+o,END+14+8*Math.sin(t*1.9),DY+56+o);c.stroke()}},{z:12});rope.o.order=6.5;
  // the rosette rolls out as a wheel and stops at the edge
  const W9=80,EX=694,wh=S.group({y:DY-8-W9,z:14}),r9=rosette(0,0,[BIO,RES],{s:.535});wh.add(r9);const pt9=[r9.parts.outer,r9.parts.mid,r9.parts.disc],X0=-150,ang9=x=>(x-EX)/W9*57.3;wh.o.order=7;wh.set(-9,{x:X0});pt9.forEach(p=>p.set(-9,{rot:ang9(X0)}));const roll=(t,x,d,e)=>{wh.to(t,{x},d,e);pt9.forEach(p=>p.to(t,{rot:ang9(x)},d,e))};
  roll(t9+.1,180,tStp-t9-.1,'lin');roll(tStp,EX+34,tYr-tStp+.02,'out');roll(tYr+.04,EX,.9,damp(1.2,3));r9.parts.tails.set(-9,{rot:62}).to(tStp+.3,{rot:26},.5,'io').to(tYr+.05,{rot:-16},.3,'io').to(tYr+.36,{rot:0},1.6,damp(1.4,2.6));S.sfx(tStp+.3,'slide',.3);S.sfx(tYr+.05,'tap',.5);
  // beyond the edge: a balance nobody has read yet, tipping one way and then the other
  const bx=922,by=676,gh=S.dyn((c,t)=>{const a=clamp((t-tLat+.05)/.5);if(!a)return;const u=t-tD9,k=clamp((t-tD9+.1)/.6),th=(15*Math.sin(u*1.9+.5)*k)*Math.PI/180,R=98;c.lineCap='round';c.lineJoin='round';
     const dash=(f,w,p,al)=>{c.globalAlpha=a*al;c.strokeStyle='rgba(3,8,30,.55)';c.lineWidth=w+1;c.setLineDash([3,12]);c.save();c.translate(2,4);p();c.stroke();c.restore();c.strokeStyle=f;c.lineWidth=w;p();c.stroke();c.setLineDash([])};
     dash('#e6edff',5,()=>{c.beginPath();c.moveTo(bx,by);c.lineTo(bx,by+300);c.moveTo(END+48,DY+4);c.lineTo(1180,DY+4)},.8);
     dash('#fff0c8',6,()=>{c.beginPath();c.moveTo(bx-R*Math.cos(th),by-R*Math.sin(th));c.lineTo(bx+R*Math.cos(th),by+R*Math.sin(th))},1);
     for(const[d,f,g]of[[-1,'#a9cffb','#7db1f4'],[1,'#ffd66e','#ffbb22']]){const x=bx+d*R*Math.cos(th),y=by+d*R*Math.sin(th),Y=y+92;c.globalAlpha=a*.55;c.fillStyle=g;c.beginPath();c.moveTo(x-46,Y);c.bezierCurveTo(x-40,Y+34,x+40,Y+34,x+46,Y);c.closePath();c.fill();dash(f,5,()=>{c.beginPath();c.moveTo(x-46,Y);c.bezierCurveTo(x-40,Y+34,x+40,Y+34,x+46,Y);c.closePath();c.moveTo(x-44,Y-4);c.lineTo(x,y);c.lineTo(x+44,Y-4)},1);c.globalAlpha=a;c.fillStyle='#fff0c8';c.beginPath();c.arc(x,y,7,0,7);c.fill()}
     c.globalAlpha=a;c.fillStyle='#fff0c8';c.beginPath();c.arc(bx,by,11,0,7);c.fill();c.globalAlpha=1},{z:-10});gh.o.order=3.6;const gg=S.glow({x:bx,y:by+70,r:240,color:'#bcd0ff',a:.4});gg.o.order=3.5;gg.from(tLat,{a:0},.6);
  const cloud=(cx,cy,cs)=>{const p=[];for(let a=84;a<=276;a+=2){const t=a*Math.PI/180,dx=Math.cos(t),dy=Math.sin(t);let best=0;for(const[X,Y,R]of cs){const B=dx*X+dy*Y,D=B*B-(X*X+Y*Y-R*R);if(D>0)best=Math.max(best,B+Math.sqrt(D))}p.push([cx+best*dx,cy+best*dy])}p.push([cx+240,cy-190],[cx+240,cy+260]);return[p]};
  const fog=(cx,cy,seed,k,z,A0)=>{const q=rng(seed),cs=[];for(let i=0;i<9;i++){const u=i/8;cs.push([-lerp(330,20,u)*k-20*q(),lerp(40,-60,u)*k+34*(q()-.5),(66+44*u+22*q())*k])}cs.push([0,60,150*k],[-150*k,70,110*k],[-270*k,80,80*k]);const sh=cloud(cx,cy,cs);return S.paper(sh,{color:mix(A0,'#dfe8ff',.16),to:mix(A0,'#0b1230',.4),z,lift:22,thick:4,plies:0,rich:false,rough:1,px:cx,py:cy,rim:.6,paint:c=>{for(let i=1;i<4;i++)M.cut(c,cloud(cx+i*34,cy+i*22,cs.map(([x,y,r])=>[x,y,r*(1-i*.05)])),{color:mix(A0,'#dfe8ff',.16+i*.06),to:mix(A0,'#0b1230',.4),lift:7,rough:1,rim:.5})}}).sway({x:18,y:5,period:8+seed%4,phase:seed*.3})};
  const f1=fog(1200,1060,3,.92,-30,'#5a70ba');f1.o.order=3.8;const f2=fog(1230,1200,8,1.12,-6,'#42579f');f2.o.order=5.5;const f3=fog(1240,1350,14,1.3,30,'#2d3f82');f3.o.order=8;
  const fg=ridge(1396,14,78,'#0d1738','#070d22','#050a1c',{z:70,g:120,m:30,f:x=>-120*Math.exp(-(((x+60)/190)**2))});fg.o.order=20;
});
// one pan of the camera: day two leaves on the left, the bridge comes in from the right
b8.to(t9-.2,{x:-1260},.75,'io');b9.set(-9,{x:1260}).to(t9-.2,{x:0},.75,'io');S.sfx(t9-.15,'whoosh',.6);

// ================================================================== b10: the tray. Either sealer earns the prize; the case and the technique sit in the middle and decide
const tEi=A('b10','either'),tS10=A('b10','sealer'),tRe=A('b10','reasonable'),tCa=A('b10','case'),tTe=A('b10','technique'),tDe=A('b10','decide'),tDt=A('b10',"don't"),tSw=A('b10','switch'),tEx=A('b10','expecting'),tHe=A('b10','heal');
// a small radiograph of the case: a lower molar with a lesion at one root tip
const film10=(x,y,o={})=>L.free(S,[-206,-250,208,256],c=>{const W=186,H=226,SC=.60,ox=0,oy=-10,F=(d,dx=0,k=1)=>G.tf(G.svg(d),{x:ox+dx,y:oy,s:SC*k}),path=(p,sh)=>{p.beginPath();for(const q of sh){q.forEach(([X,Y],i)=>i?p.lineTo(X,Y):p.moveTo(X,Y));p.closePath()}};
  L.cut(c,G.rrect(-W-14,-H-14,2*W+28,2*H+28,26),{color:'#f6f9fc',to:'#aebccf',lift:0,rough:.4,th:6});
  L.hole(c,G.rrect(-W,-H,2*W,2*H,14),{color:'#0c1529',to:'#070c1a',depth:9,rough:.3,paint:p=>{
    const n=noise1(5),crest=x=>-34+5*n(x/30)+10*Math.cos(x/62),b=[[-W-10,H+10]];for(let X=-W-10;X<=W+10;X+=8)b.push([X,crest(X)]);b.push([W+10,H+10]);
    const T3=[[0,1],[-250,.98],[250,.98]],off=(dx,k,a)=>[G.offset(F(D.lowerMolar,dx,k),a)[0]],LX10=-58,LY10=oy+330*SC;
    L.cut(p,[b],{color:'#8199bd',to:'#566d93',lift:0,rough:.4,th:0,paint:q=>{const near=([X,Y])=>Math.hypot(X-LX10,Y-LY10)>64;M.cells(-W-20,-40,2*W+40,300,27,9,{strut:6.5,jit:.95,keep:z=>near(z)&&z[1]>crest(z[0])+13}).forEach(({q:e},i)=>M.hole(q,[e],{color:i%3?'#40547b':'#33466b',to:'#24344f',depth:4,rough:.3,lip:'rgba(226,238,255,.45)'}));M.lines(q,[b[0]&&b.slice(1,-1).map(([X,Y])=>[X,Y+4])],{color:'#e9f1fb',w:4,a:.85})}});
    L.hole(p,G.blob(LX10,LY10,55,50,{seed:7,amp:.08}),{color:'#1c2944',to:'#0b1222',depth:9,rough:.4,paint:q=>L.hole(q,G.blob(LX10,LY10+3,36,32,{seed:8,amp:.08}),{color:'#0d1528',to:'#050911',depth:6,rough:.3})});
    for(const[dx,k]of T3){p.save();p.beginPath();p.rect(-W-10,-26,2*W+20,H*2);p.clip();path(p,off(dx,k,13));p.fillStyle='rgba(232,240,252,.75)';p.fill();path(p,off(dx,k,8.5));p.fillStyle='#101a30';p.fill();p.restore();
      L.cut(p,F(D.lowerMolar,dx,k),{color:'#c9d6e9',to:'#879cbd',lift:5,rough:.4,th:3,paint:q=>{L.cut(q,G.tf(G.svg(D.lowerMolarCrown),{x:ox+dx,y:oy,s:SC*k}),{color:'#ffffff',to:'#d3deee',lift:0,rough:.3,th:0,rim:.5});L.cut(q,G.tf(G.svg(D.lowerMolar),{x:ox+dx,y:oy+13,s:SC*k*.86}),{color:'#b3c3db',to:'#8ea3c4',lift:0,rough:.4,th:0,rim:.6})}});
      L.hole(p,F(D.lowerMolarPulp,dx,k),{color:'#33466c',to:'#1d2a47',depth:5,rough:.3,lip:'rgba(240,246,255,.5)'})}
    const v=p.createLinearGradient(-W,-H,W,H);v.addColorStop(0,'rgba(255,255,255,.12)');v.addColorStop(.4,'rgba(255,255,255,0)');v.addColorStop(1,'rgba(3,7,22,.4)');p.fillStyle=v;p.fillRect(-W,-H,2*W,2*H)}});
  L.cut(c,G.ellipse(W-18,-H+18,6),{color:'#dfe7f1',lift:2,rough:0})},{x,y,px:0,py:0,lift:20,res:1.3,...o});
const b10=picture(18,t10-.34,undefined,()=>{
  const WL=[[36,318],[340,740],[762,1044]],WY=[606,1330];
  const tray=S.paper(G.rect(-140,500,1360,1000),{color:'#1a2f5f',to:'#0d1a3a',z:0,plies:0,rich:false,thick:0,lift:40,rough:0,paint:c=>{
     // folded towel under the tray
     for(let i=0;i<26;i++)M.lines(c,[[[-140+i*54,500],[-140+i*54,1500]]],{color:'#ffffff',w:2,a:.07});
     M.cut(c,G.rrect(-34,540,1148,980,64),{color:'#eef3f9',to:'#8698b3',lift:26,rough:.4,th:9});M.cut(c,G.rrect(-18,556,1116,980,52),{color:'#aebccf',to:'#7f92ae',lift:-1,rough:.3,rim:0});M.hole(c,G.rrect(-8,566,1096,980,46),{color:'#d3dce8',to:'#9fb0c8',depth:12,rough:.3,lip:'rgba(255,255,255,.85)',paint:p=>{const r=rng(2);for(let i=0;i<900;i++){const y=560+r()*900,x=-20+r()*1100,l=30+r()*180;p.strokeStyle=r()>.5?'rgba(255,255,255,.22)':'rgba(40,60,100,.10)';p.lineWidth=.8+r();p.beginPath();p.moveTo(x,y);p.lineTo(x+l,y+(r()-.5)*2);p.stroke()}}});
     WL.forEach(([a,b],i)=>{const col=[['#5f97e6','#2c5fb4'],['#24427f','#142750'],['#eab03a','#a9690c']][i];M.cut(c,G.rrect(a-11,WY[0]-11,b-a+22,WY[1]-WY[0]+22,34),{color:'#f3f7fc',to:'#93a5c0',lift:5,rough:.2,th:3});M.hole(c,G.rrect(a,WY[0],b-a,WY[1]-WY[0],26),{color:col[0],to:col[1],depth:20,rough:.3,lip:'rgba(255,255,255,.7)',paint:p=>{const cx=(a+b)/2;for(let k=0;k<7;k++)M.cut(p,G.rrect(a+14+k*13,WY[0]+14+k*13,b-a-28-k*26,WY[1]-WY[0]-28-k*26,Math.max(8,24-k*2)),{color:mix(col[0],'#ffffff',.03+k*.022),to:mix(col[1],col[0],k*.07),lift:3.4,rough:.5,rim:.55});if(i===1){const m=G.svg(D.mini);for(let r=0;r<10;r++)for(let q=0;q<6;q++)M.cut(p,G.tf(m,{x:a+30+q*74+(r%2)*37,y:WY[0]+40+r*78,s:.22}),{color:'#335699',to:'#24427f',lift:1.2,rough:.2,rim:.5,a:.6})}}})});
     // light falling across the metal
     const f=c.createLinearGradient(0,560,1080,1400);f.addColorStop(0,'rgba(255,255,255,.28)');f.addColorStop(.3,'rgba(255,255,255,0)');f.addColorStop(.62,'rgba(255,255,255,.10)');f.addColorStop(1,'rgba(4,10,34,.42)');c.fillStyle=f;c.fillRect(-140,500,1360,1000)}});tray.o.order=1;
  const gl=S.glow({x:540,y:900,r:400,color:'#ffe2a0',a:.5});gl.o.order=2;gl.set(-9,{a:0}).to(tDe,{a:.55},.5,'out');
  const L1=syringe(syB,177,1296,{z:14}),R1=syringe(syR,903,1296,{z:14});L1.o.order=4;R1.o.order=4.1;
  const tL=S.tag('Bioceramic',{x:177,y:1270,color:BIO.tag,size:40,z:24}),tR=S.tag('Resin',{x:903,y:1270,color:RES.tag,size:40,z:24});tL.o.order=8;tR.o.order=8.1;tL.from(tS10+.05,{s:.4,a:0},.34,'back');tR.from(tS10+.2,{s:.4,a:0},.34,'back');
  // the prize lands in the middle, splits, and pins itself on both
  const big=rosette(540,880,[BIO,RES],{s:.95});big.o.order=9;big.from(tEi-.2,{y:'-=620',rot:-30},.34,'in').to(tEi+.14,{s:.88},.07,'out').to(tEi+.21,{s:.95},.18,'back').exit(tS10+.02,{s:.55,sx:1.5},.1,'in');S.sfx(tEi+.14,'tap',.7);
  const pr=[[177,-1],[903,1]].map(([x,d])=>{const n=rosette(x,742,[d<0?BIO:RES,d<0?BIO:RES],{s:.62});n.o.order=6;n.show(tS10+.1).set(-9,{x:540+d*60,y:880,rot:d*40}).to(tS10+.1,{x,rot:0},.44,'io').to(tS10+.1,{y:690},.26,'out').to(tS10+.36,{y:742},.2,'in').to(tS10+.56,{s:.56},.07,'out').to(tS10+.63,{s:.62},.34,'back');n.parts.tails.set(-9,{rot:d*30}).to(tS10+.4,{rot:0},1.3,damp(1.6,3.2));S.sfx(tS10+.56,'tap',.6);return n});
  // the case
  const fm=film10(540,836,{rot:-3,z:18,s:.96});fm.o.order=5;fm.from(tCa-.3,{y:'-=640',rot:16},.36,'in').to(tCa+.06,{s:.92},.07,'out').to(tCa+.13,{s:.96},.3,'back');S.sfx(tCa+.06,'tap',.7);
  // the technique: a cone and a warm plugger, laid side by side
  const cn=K.gpCone(S,{x:716,y:1112,s:.78,rot:-90,z:18,len:440}),pg=K.plugger(S,{x:364,y:1172,s:.54,rot:90,z:18,hot:.0});cn.o.order=5.1;pg.o.order=5.2;cn.from(tTe-.2,{x:'+=60',y:'+=420'},.34,'out');pg.from(tTe-.06,{x:'-=60',y:'+=420'},.34,'out');S.sfx(tTe,'tap',.5);
  const c1=S.tag('Case +',{x:540,y:1270,color:'cream',size:40,z:24}),c2=S.tag('Case + technique',{x:540,y:1270,color:'cream',size:40,z:24});c1.o.order=8.2;c2.o.order=8.3;c1.from(tCa+.05,{s:.4,a:0},.34,'back').hide(tTe+.04);c2.show(tTe+.04).set(-9,{sx:.5}).to(tTe+.04,{sx:1},.32,'back').to(tDe,{s:1.09},.14,'out').to(tDe+.14,{s:1},.4,'back');
  // switching: the two lean in to change places, meet the middle, and go back where they were
  for(const[n,d,q]of[[L1,1,tL],[R1,-1,tR]]){n.to(tSw-.06,{x:`+=${d*30}`,rot:d*5},.24,'in').to(tSw+.18,{x:`-=${d*42}`,rot:-d*2.4},.2,'out').to(tSw+.38,{x:`+=${d*12}`,rot:0},.5,'io')}
  pr.forEach((n,i)=>{const d=i?-1:1;n.to(tSw-.04,{x:`+=${d*52}`},.22,'in').to(tSw+.18,{x:`-=${d*66}`},.2,'out').to(tSw+.38,{x:`+=${d*14}`},.5,'io');n.parts.tails.to(tSw-.04,{rot:-d*16},.22,'in').to(tSw+.18,{rot:0},1.4,damp(1.5,3))});fm.to(tSw+.16,{rot:-5},.07,'out').to(tSw+.23,{rot:-3},.6,'spring');S.sfx(tSw+.16,'thud',.5);
});
b10.set(-9,{y:960}).to(t10-.34,{y:0},.5,'out');S.sfx(t10-.34,'slide',.8);
};
