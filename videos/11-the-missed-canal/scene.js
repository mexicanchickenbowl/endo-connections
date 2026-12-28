// The missed canal as a suspect in a lineup. Hero: the MB2 slice of an upper molar root. Against the height chart its height IS the odds ratio.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font,createCanvas})=>{
 const B=S.B,at=(b,w,n)=>S.at(b,w,n)-.08,R=Math.PI/180;
 const FL=1240,U=82; // lineup floor and pixels per unit of odds ratio
 S.world('house');
 S.headline('b1',{sub:'What the CBCT studies show',text:'Missed canal.\nGuilty?'});
 S.script.cover_headline='Missed canal.\nGuilty?'; // same words, only the line break is set
 const path=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const REAL={gum:'#d98892',gum2:'#b9606c',cort:'#f1ddb6',bone:'#e4c38a',marrow:'#c29a5e',spot:'rgba(172,126,70,.8)',spot2:'rgba(116,78,38,.35)',lam:'#fbeed2',pdl:'#4b2a1f',enamel:'#f4ecdc',enamel2:'#dccba6',root:'#c79f62',dentin:'#ecd09a',dentin2:'#d9b272',core:'#cfd8e4',core2:'#a9b8cc',dark:'#1d0f0c'};
 const SCAN={gum:'#2d466f',gum2:'#22375a',cort:'#7d99c2',bone:'#48658f',marrow:'#37517c',spot:'rgba(120,150,195,.5)',spot2:'rgba(20,34,62,.35)',lam:'#a9c0e2',pdl:'#121e38',enamel:'#eef3fc',enamel2:'#c7d5ec',root:'#7f9ac2',dentin:'#b3c5e1',dentin2:'#93aace',core:'#f6f9ff',core2:'#d3dff2',dark:'#0b1428'};

 // ---------- helpers ----------
 // group whose children are clipped to a shape; children use its local coordinates
 const clipG=(shape,o={})=>{const kids=[],n=S.dyn((c,t)=>{const sv=[S._cx,S._cy,S._cz,S._cr],A=c.globalAlpha;path(c,typeof shape==='function'?shape(t):shape);c.clip('evenodd');S._cx=S._cy=S._cz=0;S._cr=n._scr.slice();for(const k of kids)S._node(c,k,t,[1,0,0,1,0,0],A,0);[S._cx,S._cy,S._cz,S._cr]=sv},o);
  n.put=(...k)=>{for(const q of k){S.nodes=S.nodes.filter(z=>z!==q);kids.push(q)}return n};return n};
 const sprite=(shape,o)=>{const q=S.paper(shape,o);S.nodes.pop();return q.bake()};
 const share=(n,sp)=>{n.bake=()=>n.sp||(n.sp=sp());return n};
 const once=f=>{let v;return()=>v||(v=f())};
 const words=(str,o)=>S.text(str,{size:42,weight:600,color:'enamel',ls:-.01,lh:1.12,lift:5,thick:1,...o});
 // root slice: flat at the orifice end, round at the tip, base on y=0
 const rootShape=(w,h,{zig=0,n=1,taper=.4}={})=>{const Dm=Math.min(h*.6,w*.4),body=h-Dm,hf=y=>w/2*(1-taper*y/h),L=[],M=[];for(let i=0;i<=n;i++){const y=body*i/n,z=i&&i<n?(i%2?zig:-zig):0;L.push([-hf(y)+z,-y]);M.unshift([hf(y)-z,-y])}const h0=hf(body),dm=[];for(let a=8;a<180;a+=8)dm.push([-h0*Math.cos(a*R),-body-Dm*Math.sin(a*R)]);return[[...L,...dm,...M]]};
 // pleated suspect: prop m is its height in odds-ratio units, exact against the chart
 const suspect=({x,y=FL,w=164,m=.5,full=7.17,folds=2*Math.round(3+full*.75),fill=0,order=4,...o})=>{const N=folds,cache={},mk=v=>{const h=v*U,op=clamp((h-40)/(full*U-40)),zig=lerp(6,2.6,op),Dm=Math.min(h*.6,w*.4),body=h-Dm,top=h-Math.min(13,h*.16);
   const q=S.paper(rootShape(w,h,{zig,n:N}),{color:'#f3dcab',to:'#d9b06c',thick:5,seed:77,rough:.8,paint:c=>{
     // dentin tubules fan out from the canal, cementum outside
     c.strokeStyle='rgba(140,88,34,.17)';c.lineWidth=2.4;for(let y0=6;y0<h+40;y0+=11)for(const d of[-1,1]){c.beginPath();c.moveTo(0,-y0);c.bezierCurveTo(d*w*.2,-y0-3,d*w*.26,-y0+16,d*w*.55,-y0+20);c.stroke()}
     c.lineJoin='round';c.strokeStyle='#b98a4a';c.lineWidth=17;path(c,rootShape(w,h,{zig,n:N}));c.stroke();c.strokeStyle='rgba(255,240,205,.55)';c.lineWidth=5;path(c,G.offset(rootShape(w,h,{n:N}),-10));c.stroke();
     const cw=w*.088,tw=w*.03,strip=(a,b,w0,w1)=>{c.beginPath();c.moveTo(-w0,-a);c.bezierCurveTo(-w0*.92,-lerp(a,b,.35),-w1*1.5,-lerp(a,b,.7),-w1,-b);c.arc(0,-b,w1,Math.PI,0);c.bezierCurveTo(w1*1.5,-lerp(a,b,.7),w0*.92,-lerp(a,b,.35),w0,-a);c.closePath();c.fill()};
     c.fillStyle='rgba(120,74,30,.42)';strip(-4,top,cw+7,tw+5);c.fillStyle=REAL.dark;strip(-4,top,cw,tw);
     if(fill){const e=top*fill;c.fillStyle=PAL.orange;strip(-4,e-6,cw-2.5,lerp(cw,tw,fill)-1.5);c.fillStyle='rgba(255,226,180,.45)';c.fillRect(-cw*.45,-e*.8,cw*.24,e)}
     // pleats: every second panel falls into shade, with a crisp crease between
     for(let i=0;i<N;i++){const y0=-body*i/N,y1=-body*(i+1)/N,g=c.createLinearGradient(0,y0,0,y1),k=lerp(.46,.24,op);if(i%2){g.addColorStop(0,`rgba(74,38,12,${k})`);g.addColorStop(1,`rgba(74,38,12,${k*.3})`)}else{g.addColorStop(0,`rgba(255,246,220,${k*.2})`);g.addColorStop(1,`rgba(255,246,220,${k})`)}c.fillStyle=g;c.fillRect(-w,y1,2*w,y0-y1);
      if(i){c.fillStyle=i%2?'rgba(70,36,10,.42)':'rgba(255,248,224,.6)';c.fillRect(-w,y0-1.3,2*w,2.6)}}}});S.nodes.pop();return q.bake()};
  const n=S.paper(rootShape(w,60),{x,y,order,z:0,m,lift:14,...o,px:0,py:0});const keys=[];n.bakeAt=v=>{const k=Math.round(Math.max(.3,v)*100)/100;if(!cache[k]){cache[k]=mk(k);keys.push(k);if(keys.length>12)delete cache[keys.shift()]}return cache[k]};return n};
 const plate=(txt,{x,order=12,w=236})=>{const L=txt.split('\n');return S.paper(G.rrect(-w/2,0,w,76,12),{x,y:FL+4,order,color:'cream',to:'#e2d3b0',lift:10,thick:3,rough:.5,px:0,py:38,paint:c=>{c.fillStyle=PAL.night;c.textAlign='center';c.textBaseline='alphabetic';if(L.length<2){c.font=font(36,700);c.fillText(L[0],0,51)}else{c.font=font(35,700);c.fillText(L[0],0,34);if(/^\d/.test(L[1])){c.font=font(34,600);c.globalAlpha=.8}c.fillText(L[1],0,66)}}})};
 // the light first tints the paper, then lifts it, so navy goes amber and not grey
 const cones={},coneMask=(L,h0,h1,stops)=>{const pad=60,H=h1*2+pad*2,m=createCanvas(L+pad,H),q=m.getContext('2d');q.filter='blur(11px)';const g=q.createLinearGradient(0,0,L,0);stops.forEach(([u,a])=>g.addColorStop(u,`rgba(255,255,255,${a})`));q.fillStyle=g;q.beginPath();q.moveTo(-20,H/2-h0*.94);q.lineTo(L,H/2-h1);q.lineTo(L,H/2+h1);q.lineTo(-20,H/2+h0*.94);q.fill();return m},tint=(m,col)=>{const c=createCanvas(m.width,m.height),q=c.getContext('2d');q.drawImage(m,0,0);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,c.width,c.height);return c};
 const cone=(c,x0,h0,x1,h1,a)=>{const L=Math.abs(x1-x0),d=Math.sign(x1-x0),key=[x0,h0,x1,h1].join(),cv=cones[key]||(cones[key]=(()=>{const m=coneMask(L,h0,h1,[[0,1],[.35,.74],[.75,.34],[1,0]]);return[tint(m,'#ffdf9a'),tint(m,'#ffae42')]})()),A=c.globalAlpha;c.save();c.translate(x0,0);c.scale(d,1);[['multiply',.8],['screen',.46]].forEach(([op,k],i)=>{c.globalCompositeOperation=op;c.globalAlpha=A*a*k;c.drawImage(cv[i],0,-cv[i].height/2)});c.restore()};
 const moteR=rng(9),MOTES=[...Array(16)].map(()=>[moteR(),moteR(),moteR(),moteR()]),motes=(c,t,L,h0,h1)=>{for(const[a,b,k,r]of MOTES){const u=(a+t*(.018+.03*k))%1,x=-88-u*L,h=lerp(h0,h1,u)*.8,y=(b*2-1)*h+Math.sin(t*.9+a*20)*9;c.globalAlpha=.5*Math.sin(Math.PI*u);c.fillStyle='#fff0c4';c.beginPath();c.arc(x,y,1.6+r*2.4,0,7);c.fill()}};

 // ---------- upper molar seen from the mesial: facial left, palatal right, roots up. y=0 is the CEJ ----------
 const BODY='M-168 -6 C-180 -70 -188 -150 -183 -225 C-179 -290 -168 -340 -148 -368 C-135 -386 -112 -387 -97 -376 C-87 -369 -76 -368 -66 -373 C-46 -384 -24 -374 -17 -346 C-9 -300 -2 -240 12 -190 C20 -160 34 -130 56 -124 C80 -126 96 -158 106 -200 C116 -250 122 -310 138 -356 C148 -392 178 -398 192 -372 C214 -330 228 -260 222 -190 C216 -120 186 -60 170 -6 C174 40 168 96 150 134 C132 168 106 172 84 148 C58 120 26 106 0 106 C-26 106 -56 120 -82 146 C-104 170 -128 168 -144 134 C-162 94 -172 40 -168 -6Z';
 const ENAMEL='M-166 -18 C-196 20 -209 70 -198 116 C-186 166 -152 206 -118 207 C-86 206 -60 168 -32 152 C-12 142 10 142 30 152 C56 168 82 212 116 213 C154 210 188 168 200 118 C210 70 200 20 168 -18Z';
 const CORE='M-118 -24 C-127 4 -126 34 -116 60 C-104 58 -92 62 -82 74 C-70 84 -60 108 -58 170 C-46 158 -38 154 -32 152 C-12 142 10 142 30 152 C40 157 50 164 60 173 C62 108 72 86 86 76 C96 66 108 62 119 66 C128 36 128 4 118 -20 C92 -36 62 -38 30 -30 C6 -26 -14 -26 -34 -32 C-62 -40 -94 -38 -118 -24Z';
 const SLICE='M-82 -42 L-2 -42 C3 -110 6 -180 -2 -240 C-8 -300 -14 -338 -24 -360 C-36 -378 -58 -376 -72 -368 C-84 -330 -96 -250 -92 -180 C-88 -120 -84 -80 -82 -42Z';
 const CAN={mb1:[[-104,-20],[-122,-120],[-138,-230],[-132,-320],[-122,-377]],mb2:[[-38,-24],[-44,-120],[-54,-230],[-52,-310],[-44,-370]],p:[[92,-18],[134,-110],[168,-210],[181,-300],[168,-384]]},CW={mb1:[30,11],mb2:[27,10],p:[34,12]};
 const LES=[-68,-394];
 const mid=[[-800,-418],[-560,-412],[-420,-396],[-338,-346],[-284,-280],[-262,-190],[-250,-110],[-226,-36],[-206,4],[-184,8],[-170,-8]],pal=[[170,-8],[186,12],[214,10],[240,-16],[272,-70],[310,-140],[372,-206],[470,-246],[600,-262],[900,-258]];
 const GUM=[[...G.smooth(mid,false)[0],...G.smooth(pal,false)[0],[900,-700],[-800,-700]]];
 const BONE=[[...G.smooth([[-800,-466],[-560,-458],[-430,-440],[-322,-392],[-262,-310],[-236,-210],[-226,-120],[-214,-62],[-200,-44],[-184,-48]],false)[0],...G.smooth([[184,-48],[204,-40],[224,-52],[244,-100],[276,-170],[340,-246],[440,-296],[600,-314],[900,-306]],false)[0],[900,-700],[-800,-700]]];
 const body=G.svg(BODY),sock=d=>[G.offset(body,d)[0].map(([a,b])=>[a,Math.min(b,-40)])];
 const SP=[];{const r=rng(12);for(let i=0;i<620;i++)SP.push([-800+r()*1700,-700+r()*660,5+r()*12,r()])}
 const molar=({x=490,y=1105,s=1,order=0,C=REAL,fill={mb1:1,p:1},core=true,lesion=true,ext=true}={})=>{const g=S.group({x,y,s,order}),p={},add=(k,sh,o)=>{const n=S.paper(sh,{lift:2,thick:0,rim:-1,...o});p[k]=n;g.add(n);return n};
  const cut=q=>ext?[q[0].map(([a,b])=>[clamp(a,-570,820),Math.max(b,-650)])]:[q[0].map(([a,b])=>[clamp(a,-420,460),Math.max(b,-560)])];
  add('gum',cut(GUM),{color:C.gum,to:C.gum2,lift:22,thick:5,rim:1,seed:21,paint:c=>{c.strokeStyle='rgba(120,34,48,.20)';c.lineWidth=5;for(const q of[mid,pal]){for(const d of[16,30]){c.beginPath();q.forEach(([a,b],i)=>{const o=q===mid?[d*.75,-d*.55]:[-d*.6,-d*.75];i?c.lineTo(a+o[0],b+o[1]):c.moveTo(a+o[0],b+o[1])});c.stroke()}}}});
  add('cort',cut(BONE),{color:C.cort,to:C.bone,lift:4,thick:2,rim:1,seed:22});
  add('bone',cut(G.offset(BONE,-15)),{color:C.bone,to:C.marrow,lift:0,seed:23,paint:c=>{for(const[X,Y,q,k]of SP){if(Y<-486)continue;c.fillStyle=C.spot;c.beginPath();c.ellipse(X,Y,q*(.8+k*.7),q*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle=C.spot2;c.beginPath();c.ellipse(X-q*.12,Y-q*.2,q*(.6+k*.5),q*.45,k*3,0,7);c.fill()}}});
  add('lam',sock(16),{color:C.lam,lift:0,seed:24});add('pdl',sock(9),{color:C.pdl,lift:0,shadow:0,seed:25});
  if(lesion){const L=S.group({x:LES[0],y:LES[1]});p.lesion=L;L.add(S.paper(G.blob(0,0,94,70,{seed:6,amp:.1}),{color:'#8f2a30',to:'#5e1a22',lift:3,thick:1,rim:0}),S.paper(G.blob(0,2,78,56,{seed:6,amp:.12}),{color:'red',to:'#c23a42',lift:3,thick:1,paint:c=>{const r=rng(5);for(let i=0;i<46;i++){c.fillStyle=r()>.5?'rgba(255,190,170,.35)':'rgba(120,16,28,.30)';c.beginPath();c.arc((r()-.5)*150,(r()-.5)*110,2+r()*5,0,7);c.fill()}}}));L.sway({rot:2.4,period:3.6});g.add(L)}
  add('enamel',ENAMEL,{color:C.enamel,to:C.enamel2,lift:20,thick:5,rim:1,seed:26});
  add('root',body,{color:C.root,lift:3,thick:1,rim:1,seed:27});
  add('dentin',G.offset(body,-10),{color:C.dentin,to:C.dentin2,lift:0,seed:27,paint:c=>{c.strokeStyle='rgba(150,100,44,.13)';c.lineWidth=3;for(let i=0;i<26;i++){const u=i/25;c.beginPath();c.moveTo(-190+u*400,150);c.quadraticCurveTo(-150+u*320,-60,-190+u*410,-390);c.stroke()}}});
  if(core)add('core',CORE,{color:C.core,to:C.core2,lift:2,seed:28});else add('core',CORE,{color:'#5a3420',to:'#2a1610',lift:0,seed:28});
  p.dark={};p.fill={};
  for(const k of['mb1','mb2','p']){const missed=k==='mb2'&&core&&!fill.mb2,pts=missed?[[-41,-52],...CAN[k].slice(1)]:CAN[k];wd=(q,b0)=>t=>lerp(CW[k][0]-q,CW[k][1]-q*.45,t)*Math.sqrt(clamp((1-t)/.05+.12))*(missed?Math.sqrt(clamp(t/.05+.2)):1);p.dark[k]=add('d_'+k,G.strip(pts,wd(0)),{color:C.dark,lift:0,rim:-1,rough:.5,seed:30});
   if(fill[k]!==undefined){p.fill[k]=add('f_'+k,G.strip(pts,wd(7)),{color:'orange',to:'#d9742f',lift:1,rim:1,rough:.4,seed:31,dir:'up',wipe:fill[k]});}}
  g.parts=p;return g};
 const ringShape=G.add(G.rrect(-46,-192,92,384,46),G.rrect(-36,-182,72,364,36));
 const MB2=[-50,-206];

 // ---------- the lineup wall ----------
 const flash=at('b6','snapshots'),t9=B.b9.t0-.25;
 const wall=S.paper(G.rect(-300,628,1700,900),{color:'#1d2b4a',to:'#263c64',order:-60,z:0,lift:26,thick:3,rough:.5,paint:c=>{for(let i=0;i<8;i++){if(i%2){c.fillStyle='rgba(255,255,255,.028)';c.fillRect(-300,FL-U*(i+1),1700,U)}c.fillStyle='rgba(207,223,245,.15)';if(i)c.fillRect(-300,FL-U*i-1.5,1700,3)}c.fillStyle='rgba(8,12,28,.35)';c.fillRect(-300,FL,1700,300);c.fillStyle='rgba(207,223,245,.35)';c.fillRect(-300,FL,1700,4)}});
 // bright chart: lines and numerals, dashed at 1
 const tc=B.b1.t1-.2,chart=S.group({order:-50}).from(tc,{a:0},.6,'sine').hide(flash),t7=at('b2','seven'),pass=i=>{for(let u=0;u<1;u+=.01)if(lerp(.5,7.17,E.back(u))>=i)return t7+u*.75;return t7+.7};
 for(let i=1;i<=7;i++){const y=FL-U*i,sh=i===1?[...Array(24)].map((_,k)=>G.rect(112+k*42,y-3,26,6)[0]):G.rect(112,y-2,1100,4);
  chart.add(S.paper(sh,{color:i===1?'gold':'pale',a:i===1?1:.5,lift:2,thick:0,rough:.2,dir:'right'}).from(tc+i*.05,{wipe:0},.7,'out'));
  if(i>1)chart.add(S.text(i+'x',{x:68,y,size:44,color:'yellow',lift:6,thick:1}).from(pass(i),{a:0,s:2},.3,'back').exit(t7+1.3+i*.05,{a:0},.5,'sine'));
  chart.add(S.text(i+'x',{x:68,y,size:44,color:i===1?'gold':'pale',lift:4,thick:1}).from(tc+i*.05,{x:'-=80',a:0},.4,'soft'))}

 // ---------- b1: the tooth, the ring, the lamp ----------
 const J=molar({x:490,y:1105}).from(-.5,{y:'+=170',rot:-2},1,'soft');
 const Jd=S.group({x:490,y:1105,order:31}).from(-.5,{y:'+=170',rot:-2},1,'soft'),inkw=t=>lerp(CW.mb2[0],CW.mb2[1],t)*Math.sqrt(clamp((1-t)/.05+.12))*Math.sqrt(clamp(t/.05+.2)),ink=S.paper(G.strip([[-41,-52],...CAN.mb2.slice(1)],inkw),{color:REAL.dark,lift:0,rim:-1,rough:.5,seed:30}),ring=S.paper(ringShape,{x:MB2[0],y:MB2[1],color:'gold',to:'gold2',lift:8,thick:3,rot:3});Jd.add(ink,ring);
 const tm=at('b1','missed'),tl=at('b1','lesion'),ts=B.b1.t1-.12;
 ring.from(tm+.1,{s:1.7,a:0,rot:-16},.5,'back').to(at('b1','blame'),{s:1.1},.16,'out').to(at('b1','blame')+.16,{s:1},.45,'spring').exit(ts+.05,{a:0,s:1.25},.25);S.sfx(tm+.1,'tick',.7);
 J.parts.lesion.to(tl,{s:1.28},.18,'out').to(tl+.18,{s:1},.5,'spring').to(tl+.75,{s:1.1},.2,'out').to(tl+.95,{s:1},.5,'spring');S.sfx(tl,'pop',.7);
 const hot=S.glow({x:LES[0],y:LES[1],r:210,color:'#ff4a3a',a:0});J.add(hot);hot.to(tl,{a:.8},.2,'out').to(tl+.3,{a:.25},.8,'sine');
 // desk lamp; the head points left at rot 0 and carries its own beam
 const LY=1060;
 const lamp=S.group({x:930,y:LY,order:30}),head=S.group({}),beam=S.dyn((c,t)=>{cone(c,-88,76,-880,290,1);motes(c,t,700,60,230)});
 lamp.add(S.paper(G.strip([[70,236],[98,120],[60,40],[6,2]],20),{color:'steel',to:'#8b9bb5',lift:12,thick:4}),S.paper('M-40 262 C-34 214 20 204 70 204 C120 204 176 214 182 262Z',{color:'#3c5f97',to:'#26406e',lift:14,thick:5}),head);
 head.add(beam,S.paper('M26 -30 C48 -26 48 26 26 30 L-6 40 C-40 48 -62 64 -92 88 L-92 -88 C-62 -64 -40 -48 -6 -40Z',{color:'blue2',to:'#28488a',lift:16,thick:5,px:0,py:0}),S.paper(G.ellipse(-92,0,17,88),{color:'#fff3c8',to:'gold',lift:2,thick:1}),S.paper(G.ellipse(8,0,15),{color:'steel',lift:5}));
 const aim=(tx,ty)=>Math.atan2(ty-LY,tx-930)/R+(Math.atan2(ty-LY,tx-930)<0?180:-180);
 const a1=aim(446,850),g1=at('b2','guilty'),a2=aim(300,940);
 lamp.from(-.4,{x:'+=260'},.9,'soft');head.set(-9,{rot:a1-30}).to(-.1,{rot:a1+17},tm-.25,'sine').to(tm-.2,{rot:a1},.4,'back').to(B.b2.t0+.1,{rot:a2-30},.6,'io').to(g1-.2,{rot:a2},.4,'back');
 // the room goes dark around the beam: everything outside the cone falls into shade
 {const DW=600,DH=467,dc=createCanvas(DW,DH),mk=coneMask(840,76,290,[[0,1],[.6,.96],[.86,.6],[1,0]]);
  const dim=S.dyn((c,t)=>{const q=dc.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,DW,DH);{const g=q.createLinearGradient(0,26,0,62);g.addColorStop(0,'rgba(6,10,28,0)');g.addColorStop(1,'rgba(6,10,28,1)');q.fillStyle=g}q.fillRect(0,0,DW,DH);q.globalCompositeOperation='destination-out';q.setTransform(.5,0,0,.5,30,-280);q.translate(lamp.get('x',t),lamp.get('y',t));q.rotate(head.get('rot',t)*R);q.globalAlpha=clamp(beam.get('a',t));q.translate(-88,0);q.scale(-1,1);q.drawImage(mk,0,-mk.height/2);c.drawImage(dc,-60,560,1200,934)},{order:29});
  dim.set(-9,{a:.34}).to(tm-.05,{a:.72},.3,'out').to(ts-.05,{a:.2},.4).to(g1,{a:.6},.1,'lin').to(at('b2','odds')+.5,{a:.34},.8,'sine').exit(B.b3.t0-.2,{a:0},.4)}
 beam.set(-9,{a:.75}).to(tm-.05,{a:1},.25,'out').to(B.b2.t0,{a:.25},.3).to(g1,{a:1},.08,'lin').to(g1+.08,{a:.4},.06,'lin').to(g1+.14,{a:1},.1,'lin');S.sfx(tm-.2,'slide',.5);S.sfx(g1,'tick',.9);
 lamp.exit(B.b3.t0-.15,{x:'+=420'},.45);
 S.cam.to(-.5,{s:1.03,x:-10,y:0},1.4,'sine').to(at('b1','blame')-.1,{s:1.12,x:-42,y:-46},1.1,'io').to(ts-.1,{s:1,x:0,y:0},.7,'io');

 // the slice leaves its slot
 const slot=S.paper(SLICE,{color:'#3a2015',to:'#23120c',lift:0,thick:0,rim:-1});J.add(slot);slot.show(ts);ink.hide(ts);Jd.hide(ts+.5);
 const X1=300,A=suspect({x:490-44,y:1105-42,m:3.98,sx:.5,order:32});
 A.show(ts).to(ts,{lift:34,s:1.05,rot:-3},.3,'out').to(ts+.22,{x:X1,y:FL,sx:1,s:1,rot:0},.62,'io').to(ts+.5,{m:.5},.45,'in').to(ts+.9,{lift:14},.2);S.sfx(ts,'slide',.8);S.sfx(ts+.93,'thud',.7);
 J.to(ts+.32,{y:'-=860'},.7,'in').hide(ts+1.05);

 // ---------- b2: crude odds ----------
 const ref=suspect({x:640,m:1,full:1,folds:2,fill:.98,order:5}).from(at('b2','meta'),{y:'-=260',a:0},.5,'bounce');S.sfx(at('b2','meta')+.2,'tap',.5);
 const refL=plate('No missed\ncanal',{x:640}).from(at('b2','makes'),{fold:90},.4,'back');S.sfx(at('b2','makes'),'flip',.4);
 const plA=plate('Missed canal',{x:X1}).from(at('b2','look'),{fold:90},.4,'back');S.sfx(at('b2','look'),'flip',.4);
 A.to(t7,{m:7.17},.75,'back');S.sfx(t7,'whoosh',.8);S.sfx(t7+.45,'thud',.5);
 const n7=S.group({x:704,y:790,order:70});n7.add(S.counter({size:210,dp:1,suffix:'x',color:'yellow',from:1}).to(t7+.05,{v:7.2},.65,'out'),words('the odds, crude',{y:164,size:50}));n7.from(t7,{y:'+=90',s:.6,a:0},.5,'back');
 // the climb from no difference to the pooled figure
 const climb=S.group({x:446,y:FL-U,order:33});climb.add(S.paper('M-5 0 L-5 -470 L-24 -470 L0 -506 L24 -470 L5 -470 L5 0Z',{color:'yellow',to:'gold2',lift:9,thick:3,dir:'up',rough:.6}).from(at('b2','times'),{wipe:0},.55,'out'),S.paper(G.rrect(-26,-5,52,10,5),{color:'yellow',lift:6,thick:2}).from(at('b2','times')-.08,{sx:0},.25,'back'));climb.show(at('b2','times')-.1);S.sfx(at('b2','times'),'slide',.4);
 S.cam.to(t7+.05,{s:1.035,y:-8},.4,'out').to(t7+.5,{s:1,y:0},.8,'sine');
 // eight scan studies are pooled into one pile, and the pile turns into the number
 {const tmeta=at('b2','meta'),tlk=at('b2','makes'),fig=once(()=>sprite(G.rrect(-62,-78,124,156,10),{color:'#f4ecd9',to:'#ddcfb0',thick:4,rough:.5,res:1.6,paint:c=>{c.fillStyle='#14203c';c.fillRect(-52,-68,104,112);const T=q=>G.tf(typeof q==='string'?G.svg(q):q,{s:.155,y:-2});path(c,T(ENAMEL));c.fillStyle='#eef3fc';c.fill();path(c,T(BODY));c.fillStyle='#93aace';c.fill();path(c,T(CORE));c.fillStyle='#f6f9ff';c.fill();for(const q of['mb1','p']){path(c,T(G.strip(CAN[q],[40,24])));c.fillStyle='#ef9149';c.fill()}path(c,T(G.strip(CAN.mb2,[36,22])));c.fillStyle='#0b1428';c.fill();c.fillStyle='rgba(40,60,100,.45)';c.fillRect(-46,54,70,7);c.fillRect(-46,66,46,6)}}));
  for(let i=0;i<8;i++){const x=486+(i%4)*142,y=736+Math.floor(i/4)*172,n=share(S.paper(G.rect(-50,-60,100,120),{x,y,order:20+i*.1,rot:[-3,2,-1,3,2,-3,3,-2][i],lift:12}),fig);n.px=n.py=0;
   n.from(tmeta-.3+i*.07,{x:x+(i%2?380:260),y:y-340,rot:40-i*12,a:0},.5,'soft').to(tlk+i*.05,{x:650+(i-3.5)*3,y:822-(i-3.5)*3,rot:[-9,7,-4,11,-13,5,-6,2][i],s:1.12},.5,'io').exit(t7-.06,{s:1.7,a:0},.2,'in');if(i%2===0)S.sfx(tmeta-.25+i*.07,'flip',.3)}
  words('8 CBCT studies',{x:640,y:1034,size:44,order:21}).from(tmeta+.35,{y:'+=26',a:0},.35).to(tlk,{x:650,y:976},.5,'io').exit(t7-.1,{a:0},.18);S.sfx(tlk+.35,'tap',.5)}

 // ---------- b3: a hundred teeth with no missed canal ----------
 const tr=at('b3','raw'),t3=at('b3','those'),tmo=at('b3','most'),t4=B.b4.t0-.2;
 A.to(t3-.35,{x:-220},.55,'in').to(t4+.05,{x:200},.65,'soft');plA.exit(t3-.35,{x:'-=520'},.55,'in');climb.exit(t3-.4,{x:'-=520'},.5,'in');
 chart.to(t3-.35,{a:0},.4,'sine').to(t4+.15,{a:1},.4,'sine');
 n7.to(tr,{s:1.1},.16,'out').to(tr+.16,{s:1},.4,'spring').exit(t3-.35,{x:'-=520',s:.4,a:0},.5,'io');refL.exit(t3-.35,{y:'+=90'},.3,'in');
 // underline struck beneath 'crude' on 'raw'
 const ul=S.paper(G.strip([[-160,214],[-40,204],[60,212],[170,202]],[14,8]),{color:'gold',lift:4,thick:1,dir:'right'});n7.add(ul);ul.from(tr,{wipe:0},.35,'out');S.sfx(tr,'snip',.5);
 // the filled slice goes home: a molar with no missed canal, and a lesion over it anyway
 const tst3=at('b3','studies'),TC=[671,932],win=clipG(t=>{const p=E.io(clamp((t-tmo)/.35)),a=lerp(1100,320,p),b=lerp(560,320,p);return G.rrect(-a,-b,2*a,2*b,lerp(1,82,p))},{x:490,y:965,order:16}),J5=molar({x:0,y:140,fill:{mb1:1,mb2:1,p:1}}),bg5=S.paper(G.rect(-340,-340,680,680),{color:'#22365c',to:'#182747',lift:0,shadow:0}).show(tmo),slot5=S.paper(SLICE,{color:'#3a2015',to:'#23120c',lift:0,thick:0,rim:-1});
 J5.add(slot5);win.put(bg5,J5);win.from(t3-.3,{y:'-=860'},.6,'soft').to(tmo,{x:TC[0],y:TC[1],s:62/640},.62,'io').hide(tmo+.62);S.sfx(t3-.25,'slide',.6);
 ref.o.order=17;ref.to(t3-.2,{y:'-=60',lift:26},.2,'out').to(t3,{x:490-44,y:1105-42,m:3.98,sx:.5,lift:3},.42,'io').hide(t3+.44);slot5.hide(t3+.42);S.sfx(t3+.38,'tap',.7);
 J5.parts.lesion.from(Math.max(t3+.4,tst3),{s:0},.55,'spring');S.sfx(Math.max(t3+.4,tst3),'pop',.7);{const h5=S.glow({x:LES[0],y:LES[1],r:210,color:'#ff4a3a',a:0});J5.add(h5);h5.to(tst3+.05,{a:.75},.2,'out').to(tst3+.4,{a:.2},.6,'sine')}
 // the same view cut small: each tile is one tooth in its bone
 {const K0=62/640,T=s=>G.tf(typeof s==='string'?G.svg(s):s,{s:K0,y:140*K0}),tile=les=>once(()=>sprite(G.rrect(-31,-31,62,62,8),{color:'#2b426e',to:'#1d2d52',thick:3,rough:.3,res:2.4,paint:c=>{const f=(q,col)=>{path(c,T(q));c.fillStyle=col;c.fill()};
   f(GUM,'#33507e');f(BONE,'#5f7fae');f(G.offset(BONE,-22),'#456394');c.fillStyle='rgba(16,28,56,.4)';const r=rng(6);for(let i=0;i<26;i++){c.beginPath();c.arc(r()*62-31,r()*22-31,.8+r()*1.3,0,7);c.fill()}
   f(sock(20),'#101b36');if(les){f(G.blob(LES[0]-14,LES[1]+6,236,176,{seed:6,amp:.08}),'#7d141d');f(G.blob(LES[0]-14,LES[1]+6,204,146,{seed:6,amp:.1}),'#ff4640');f(G.blob(LES[0]-60,LES[1]-30,60,34,{seed:4,amp:.1}),'rgba(255,190,176,.55)')}
   f(ENAMEL,'#f3f6fd');f(body,'#8aa3c9');f(G.offset(body,-14),les?'#e9d6b2':'#cfdbee');f(CORE,'#ffffff');for(const q of['mb1','mb2','p'])f(G.strip(CAN[q],[52,34]),'#ee7f32')}})),okT=tile(0),leT=tile(1);
  const tle3=at('b3','lesions'),sw=Math.max(1,at('b3','had')+.1-tmo-.6),t0f=tmo+.55;
  for(let j=0;j<10;j++)for(let i=0;i<10;i++){const q=j*10+i,x=705+(i-4.5)*67.6,y=966+(j-4.5)*67.6,d=Math.hypot(x-TC[0],y-TC[1])/480,tf=t0f+q/56*sw,mine=q===44,rest={x,y,order:18,lift:7};
   const put=(sp,ex)=>{const n=share(S.paper(G.rect(-31,-31,62,62),{...rest,...ex}),sp);n.px=n.py=0;n.o.res=2;return n};
   if(!mine){const n=put(okT);n.from(tmo+.12+d*.34,{x:TC[0]+(x-TC[0])*1.9,y:TC[1]+(y-TC[1])*1.9,s:2.1,a:0,rot:(i%2?14:-14)},.45,'soft');if(q<56)n.to(tf,{flip:90},.1,'in').hide(tf+.1);else n.exit(t4+(9-i)*.02+j*.012,{x:'+=880',rot:20},.45,'in')}
   if(q<56){const n=put(leT,{lift:9});if(mine)n.show(tmo+.6);else{n.set(-9,{flip:-90}).show(tf+.1).to(tf+.1,{flip:0},.2,'back')}n.to(tle3+j*.05+i*.018,{s:1.17},.13,'out').to(tle3+.13+j*.05+i*.018,{s:1},.35,'spring').exit(t4+(9-i)*.02+j*.012,{x:'+=880',rot:20},.45,'in');if(q%7===0)S.sfx(tf,'tick',.35)}}
  const n56=S.group({x:196,y:850,order:70});n56.add(S.counter({size:146,suffix:'%',color:'yellow',from:0}).to(t0f,{v:56},sw,'lin').to(tle3,{s:1.14},.16,'out').to(tle3+.16,{s:1},.4,'spring'),words('no missed\ncanal, lesion\nanyway',{y:166,size:44}));n56.from(tmo+.25,{x:'-=70',a:0},.45,'soft').exit(t4-.05,{x:'-=300',a:0},.35)}

 // ---------- b4: the larger study ----------
 const X2=545,X3=850,t26=at('b4','2026'),tf=at('b4','weighed'),tg=at('b4','together'),tld=at('b4','landed'),th=at('b4','three'),t5=B.b5.t0-.15;
 const plA2=plate('2025\n9,983 teeth',{x:200}).from(t4+.5,{fold:90},.4,'back').hide(flash);
 const tag7=S.tag('7.2x',{x:200,y:735,size:46,color:'gold',order:33}).from(t4+.6,{s:0},.4,'back').hide(flash);
 const Bs=suspect({x:X2,m:.5,full:2.91,order:5}).from(at('b4','larger'),{y:'-=420',a:0},.6,'bounce');S.sfx(at('b4','larger')+.25,'thud',.6);Bs.hide(flash);
 const plB=plate('2026\n15,981 teeth',{x:X2}).from(t26,{fold:90},.4,'back').to(t5+.15,{fold:-90},.2,'in').hide(t5+.35),plB2=plate('Missed canal',{x:X2}).from(t5+.35,{fold:90},.3,'back').hide(flash);S.sfx(t26,'flip',.4);
 A.hide(flash);
 // the three things weighed together
 const card=(x,label,draw)=>{const g=S.group({x,y:806,order:4.6,s:1.04});g.add(S.paper(G.rrect(-103,-126,206,252,18),{color:'#3a66ad',to:'#274a86',lift:18,thick:4,rough:.5}),S.paper(G.rrect(-84,-112,168,148,12),{color:'#16223e',lift:0,thick:0,rim:-1}));draw(g);g.add(S.text(label,{y:80,size:34,weight:700,ls:-.01,lh:1.04,color:'enamel',lift:3,thick:0}));return g};
 const mini=(f)=>g=>{const sh=G.tf(rootShape(84,130),{y:28});g.add(S.paper(sh,{color:REAL.dentin,to:REAL.dentin2,lift:6,thick:2,paint:c=>{c.strokeStyle=REAL.root;c.lineWidth=11;path(c,sh);c.stroke();const s=(a,b,w0,w1)=>{c.beginPath();c.moveTo(-w0,28-a);c.lineTo(-w1,28-b);c.lineTo(w1,28-b);c.lineTo(w0,28-a);c.fill()};c.fillStyle=REAL.dark;s(-4,118,12,5);if(f){c.fillStyle=PAL.orange;s(-4,66,10,7)}}}))};
 const cs=[card(462,'Missed\ncanal',mini(0)),card(686,'Short\nfilling',mini(1)),card(910,'Restoration',g=>g.add(S.paper(G.tf(G.svg(ENAMEL),{s:.3,y:-50}),{color:'gold',to:'gold2',lift:8,thick:3}),S.paper(G.tf(G.svg('M-168 -6 C-190 -60 -176 -120 -168 -150 L168 -150 C176 -120 190 -60 170 -6Z'),{s:.28,y:-54}),{color:REAL.dentin,to:REAL.dentin2,lift:3,thick:2})))];
 cs.forEach((g,i)=>{const t=tf+i*Math.max(.14,(tg-tf)/2.4);g.from(t,{x:X2,y:1190,s:.2,rot:-40+i*24},.6,'back').to(tg+.05+i*.05,{x:X2+(i-1)*20,y:842+(i-1)*8,rot:[-9,2,10][i],s:.94},.5,'io').to(tld+.25+i*.09,{y:1196,x:X2,rot:0,s:.2},.42,'in').hide(tld+.67+i*.09);S.sfx(t,'flip',.45);g.sway({rot:.8,y:3,period:4+i*.4,phase:i*.3})});
 // folded into the estimate one after another: the strip swallows each card with a hop
  [0,1,2].forEach(i=>{const u=tld+.62+i*.09;Bs.to(u,{sy:.72,sx:1.08},.07,'out').to(u+.07,{sy:1,sx:1},.2,'back');S.sfx(u,'tap',.35)});S.sfx(tg+.1,'slide',.4);
 Bs.to(th,{m:2.91},.7,'back');S.sfx(th,'whoosh',.6);S.sfx(th+.4,'thud',.4);
 const n3=S.group({x:838,y:822,order:70}),n3l=words('the odds, 54 countries',{y:148,size:40});n3.add(S.counter({size:214,dp:1,suffix:'x',color:'yellow',from:.5}).to(th+.05,{v:2.9},.55,'out'),n3l);n3.from(th,{y:'+=70',s:.6,a:0},.5,'back').hide(flash);
 // ---------- b5: a second suspect at the same height ----------
 const tsh=at('b5','short'),tfi=at('b5','filling'),tgu=at('b5','guilty'),tab=at('b5','about');
 n3l.exit(t5-.05,{a:0},.2);n3.to(t5,{x:X2,y:FL-U*2.91-100,s:.56},.5,'io');
 const Cs=suspect({x:X3,m:.5,full:2.83,fill:.56,order:4.8}).show(t5+.1).from(t5+.1,{x:X2},.6,'back').to(t5+.12,{y:'-=70'},.22,'out').to(t5+.34,{y:FL},.3,'bounce').to(Math.max(t5+.72,tfi-.05),{m:2.83},.7,'back').hide(flash);S.sfx(Math.max(t5+.66,tfi-.05),'whoosh',.6);
 const plC=plate('Short filling',{x:X3}).from(t5+.75,{fold:90},.35,'back').hide(flash);
 const n28=S.group({x:X3,y:FL-U*2.91-100,order:70,s:.56});n28.add(S.counter({size:214,dp:1,suffix:'x',color:'yellow',from:.5}).to(tfi+.1,{v:2.8},.55,'out'));n28.from(tfi+.05,{y:'+=70',s:.3,a:0},.5,'back').hide(flash);
 // pendant lamps come down, second one snaps on at 'guilty'
 [X2,X3].forEach((x,i)=>{const g=S.group({x,y:706,order:3}),on=i?tgu:tsh+.35,lt=S.dyn(c=>{c.beginPath();c.rect(-300,0,600,FL-706);c.clip();c.rotate(-Math.PI/2);c.scale(-1,1);cone(c,24,66,760,170,.95)});g.add(S.paper(G.rect(-3,-76,6,40),{color:'steel',lift:3,thick:0}),lt,S.paper(G.ellipse(0,24,72,13),{color:'#fff0b8',to:'gold',lift:1,thick:0}),S.paper('M-22 -44 L22 -44 C30 -20 70 -8 78 24 C40 34 -40 34 -78 24 C-70 -8 -30 -20 -22 -44Z',{color:'blue2',to:'#28488a',lift:12,thick:4}));
  g.from(t5+.1+i*.12,{y:'-=300'},.7,'back').hide(flash);lt.set(-9,{a:0}).set(on,{a:1}).set(on+.07,{a:.3}).set(on+.13,{a:1});S.sfx(on,'tick',.7)});
 // spirit level across the two tops: 7 px lower on the right
 const lev=S.group({x:(X2+X3)/2,y:FL-U*2.87-15,order:9});lev.add(S.paper(G.rrect(-272,-15,544,30,8),{color:'gold',to:'gold2',lift:12,thick:4,px:0,py:0}),S.paper(G.rrect(-52,-10,104,20,10),{color:'#dff0c8',lift:0,thick:0,rim:-1}),S.paper(G.ellipse(-7,0,13,8),{color:'white',to:'#a7cf86',lift:1,thick:0}),S.paper([G.rect(-24,-10,3,20)[0],G.rect(21,-10,3,20)[0]],{color:'night',lift:0,thick:0,rim:0}));
 lev.from(tab-.3,{x:'+=760'},.5,'soft').set(-9,{y:FL-U*2.87-46,rot:-3}).to(tab+.2,{y:FL-U*2.87-15},.36,'bounce').to(tab+.3,{rot:1.3},.6,'spring').hide(flash);S.sfx(tab+.3,'tap',.7);

 // ---------- b6: snapshots ----------
 const b6=B.b6.t0,tb=at('b6','there'),thv=at('b6','have'),tle=at('b6','lesion'),t70=B.b7.t0-.15;
 // focus brackets close on the wall, then the flash
 [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],i)=>{S.paper(`M0 0 L${-a*120} 0 L${-a*120} ${-b*16} L${-a*16} ${-b*16} L${-a*16} ${-b*120} L0 ${-b*120}Z`,{x:540+a*478,y:985+b*335,color:'enamel',order:44,lift:10,thick:2,rim:1,px:0,py:0}).from(b6,{x:`${a>0?'+':'-'}=180`,y:`${b>0?'+':'-'}=140`,a:0},.55,'soft').to(flash-.22,{x:`${a>0?'-':'+'}=60`,y:`${b>0?'-':'+'}=44`},.2,'in').hide(flash)});S.sfx(b6+.1,'slide',.4);S.sfx(flash,'snip',1);S.sfx(flash,'pop',.5);
 S.dyn((c,t)=>{const u=t-flash;if(u<-.05||u>.6)return;c.globalAlpha=u<0?(u+.05)/.05*.92:.92*(1-E.out(u/.6));c.fillStyle='#fff8e6';c.fillRect(0,0,1080,1920)},{hud:true,order:195});
 const PY=992,peg=()=>{const q=S.group({y:-326});q.add(S.paper('M-15 -50 L-3 -50 L-1 34 L-11 34Z',{color:'#d8a860',to:'#a87436',lift:8,thick:4}),S.paper('M15 -50 L3 -50 L1 34 L11 34Z',{color:'#e3b670',to:'#b17c3c',lift:8,thick:4}),S.paper(G.rrect(-15,-14,30,10,4),{color:'steel',lift:4,thick:2}));return q};
 const rope=S.paper(G.strip([[-80,628],[120,652],[302,674],[540,658],[776,674],[960,652],[1160,622]],7),{color:'#e9dcbd',to:'#b9a57c',lift:22,thick:3,order:9,rough:.4}).from(flash,{y:'-=60',a:0},.4,'back').exit(t70,{y:'-=90',a:0},.35);
 const pol=(x,label,win)=>{const g=S.group({x,y:PY,order:10,px:0,py:-326});g.add(S.paper(G.rrect(-226,-322,452,644,16),{color:'#f7f0e0',to:'#e3d7bd',lift:26,thick:5,rough:.6}),S.paper(G.rect(-198,-294,396,500),{color:win,lift:0,thick:0,rim:-1}),S.text(label,{y:262,size:44,color:'night',weight:700,ls:-.01,lift:1,thick:0,sh:0}));g.add(peg());return g};
 const pR=pol(776,'On the scan','#101a30'),mS=molar({x:10,y:66,s:.64,C:SCAN,ext:false}),cp=clipG(G.rect(-198,-294,396,500));cp.put(mS);pR.add(cp);
 pR.add(peg());pR.from(flash,{x:540,y:'-=250',s:2.1},.7,'io').to(flash+.68,{rot:-5},.28,'out').to(flash+.96,{rot:2.4},1.1,'spring').sway({rot:.9,period:3.4});S.sfx(flash+.7,'tap',.5);
 const pL=pol(302,'Before treatment','#d9cdb2');pL.from(flash+.4,{x:'-=620',rot:12},.7,'soft').to(flash+1.1,{rot:-2.2},1,'spring').sway({rot:.9,period:3.9,phase:.4});S.sfx(flash+.45,'slide',.6);
 const dash=(s,sc,x,y,col,w)=>S.dyn((c)=>{c.translate(x,y);c.scale(sc,sc);c.setLineDash([16/sc*.8,12/sc*.8]);c.lineWidth=w/sc;c.lineCap='round';c.strokeStyle=col;path(c,s);c.stroke()});
 const gh=[...body[0].filter(p=>p[1]<-14),...G.svg(ENAMEL)[0].filter(p=>p[1]>=-14).reverse()];
 pL.add(dash([gh],.64,10,66,'rgba(70,54,34,.55)',4));
 // lesion peels off the scan
 const Lsc=[776+10+LES[0]*.64,PY+66+LES[1]*.64],Lbf=[302+10+LES[0]*.64,PY+66+LES[1]*.64],hole=dash(G.blob(LES[0],LES[1],94,70,{seed:6,amp:.1}),.64,10,66,'#ffb4ac',4);
 pR.add(hole);hole.show(thv);mS.parts.lesion.hide(thv);
 const lp=S.group({x:Lsc[0]+6,y:Lsc[1]-2,s:.64,order:40});lp.add(S.paper(G.blob(0,0,94,70,{seed:6,amp:.1}),{color:'#8f2a30',to:'#5e1a22',lift:18,thick:4}),S.paper(G.blob(0,2,78,56,{seed:6,amp:.12}),{color:'red',to:'#c23a42',lift:3,thick:1}));
 mS.parts.lesion.to(tle,{s:1.3},.18,'out').to(tle+.18,{s:1},.5,'spring');S.sfx(tle,'pop',.6);
 lp.show(thv).to(thv,{s:1.02,y:'-=30',rot:-8},.32,'back').to(tb-.05,{x:Lbf[0]},.75,'io').to(tb-.05,{y:'-=46'},.36,'out').to(tb+.31,{y:Lbf[1]+4},.4,'in').to(tb+.7,{s:.86},.3,'back').to(tb+1.1,{x:'+=70',s:.94},.7,'sine').to(tb+1.8,{x:'-=60'},.7,'sine').sway({rot:4,y:5,period:1.9});S.sfx(thv,'tear',.6);S.sfx(tb+.65,'tap',.5);
 const qm=S.text('?',{x:306,y:1100,size:210,color:'gold',order:41,lift:12}).from(tb+.75,{s:0,rot:-30},.45,'back').sway({rot:4,period:2.6});
 lp.exit(t70,{a:0,s:.4},.3);qm.exit(t70,{a:0,s:.3},.25);

 // ---------- b7: 406 healthy roots, then years ----------
 pR.exit(t70,{x:'+=620',rot:16},.5,'in');pL.to(t70,{flip:90,x:420,s:1.1},.32,'in').hide(t70+.32);S.sfx(t70+.1,'flip',.7);
 const t9out=t9;
 const pan=S.paper(G.rrect(40,626,1000,700,36),{color:'#151c2e',to:'#1a2a49',order:10,lift:26,thick:3,rough:.4,px:540,py:976}).from(t70+.32,{flip:-90,x:-120,s:.62},.5,'soft').exit(t9out,{y:'+=900'},.55,'in');
 const thy=at('b7','healthy'),tfo=at('b7','followed'),tye=at('b7','years'),t10=at('b8','ten'),tne=at('b8','negotiated'),tal=at('b8','all'),tfe=at('b8','few');
 const okS=once(()=>sprite(rootShape(23,32,{taper:.34}),{color:'#f6ead0',to:'#e4cd9d',thick:2,rough:.2,res:2.4,paint:c=>{c.fillStyle='#ee8a3e';c.beginPath();c.moveTo(-3,1);c.lineTo(-1.4,-27);c.lineTo(1.4,-27);c.lineTo(3,1);c.fill()}}));
 const rdS=once(()=>sprite(rootShape(23,32,{taper:.34}),{color:'#ff5a55',to:'#d8323c',thick:2,rough:.2,res:2.4}));
 const spec=[31,64,122,155,188,222,263,301,335,376].map(i=>({i,c:i%29})).sort((a,b)=>a.c-b.c).map(o=>o.i),rest=[...Array(406).keys()].filter(i=>!spec.includes(i)),PA=i=>[540+(i%29-14)*33.6,824+Math.floor(i/29)*37.4],PB=j=>[540+(j%44-21.5)*22,664+Math.floor(j/44)*20];
 const reds=(()=>{const r=rng(17),s=new Set();while(s.size<30)s.add(Math.floor(r()*396));return[...s]})();
 const slotOf={};rest.forEach((i,j)=>slotOf[i]=j);const tIn=t70+.42,inD=Math.max(.5,thy-tIn-.1);
 // one clean root is taken back to a tooth in b9
 const pick=rest.findIndex((_,j)=>j===137&&!reds.includes(j))>=0?137:138;
 S.dyn((c,t)=>{const ok=okS(),rd=rdS(),yr=clamp((t-tfo)/(tye+.35-tfo)),nt=clamp((t-tfo)/.4)*(1-clamp((t-B.b8.t0+.1)/.4)),dy=t>t9out?900*E.in(clamp((t-t9out)/.55)):0;
  for(let i=0;i<406;i++){const sp=spec.indexOf(i);if(sp>=0&&t>=t10+sp*.035)continue;const[ax,ay]=PA(i),col=i%29,a=clamp((t-tIn-(col/29*.7+((i*7919)%13)/13*.3)*inD)/.35);if(a<=0)continue;
   let x=ax,y=ay,s=E.back(a);const j=slotOf[i];if(j!==undefined){if(j===pick&&t>=t9out)continue;const q=E.io(clamp((t-t10+.05-(j%44)*.006)/.7)),[bx,by]=PB(j);x=lerp(ax,bx,q);y=lerp(ay,by,q);s*=lerp(1,.56,q)}
   const hw=clamp(1-Math.abs(t-thy-col*.016)/.22);y-=hw*9;s*=1+hw*.12;const w=.5+.5*Math.cos((yr*3.5-col/29*.8)*2*Math.PI);let al=1;if(nt>0){al=lerp(1,.32+.68*w,nt);y-=w*4*nt}
   let im=ok;if(j!==undefined){const r=reds.indexOf(j);if(r>=0){const u=(t-tfe-r*.014)/.3;if(u>0){im=rd;s*=1+.7*Math.sin(Math.PI*clamp(u))}}}
   c.save();c.translate(x,y+dy);c.scale(s,s);c.globalAlpha=al;const h=im.sh[0];c.save();c.globalAlpha=al*.5;c.drawImage(h.c,im.x-h.p+2,im.y-h.p+4,h.w,h.h);c.restore();c.drawImage(im.face,im.x,im.y,im.w,im.h);c.restore()}},{order:12}).hide(t9out+.6);
 S.sfx(tIn,'slide',.5);S.sfx(thy,'pop',.5);
 const n75=S.group({x:540,y:708,order:70});n75.add(S.counter({size:120,dp:1,suffix:' years',color:'yellow',from:0,x:-190}).to(tfo,{v:7.5},Math.max(.7,tye-tfo+.15),'sine'),words('average\nfollow-up',{x:300,size:44,align:'center'}));n75.from(tfo-.1,{y:'+=40',a:0},.4,'soft').exit(B.b8.t0-.1,{y:'-=60',a:0},.3);
 const n406=S.group({x:540,y:708,order:70});n406.add(S.text('406 roots',{size:112,color:'enamel',x:-190}),words('healthy\nat the start',{x:290,size:44}));n406.from(at('b7','started'),{y:'+=40',a:0},.4,'soft').exit(tfo-.2,{y:'-=60',a:0},.25);

 // ---------- b8: ten roots ----------
 const RX=k=>540+(k-4.5)*96,ROOT='M-37 0 C-39 -60 -36 -124 -26 -172 C-20 -204 -8 -222 6 -218 C20 -212 24 -176 29 -120 C33 -76 37 -40 37 0Z',RC=G.smooth([[0,4],[-1,-60],[-3,-112],[-2,-150],[2,-205]],false)[0],bigR=once(()=>sprite(ROOT,{color:REAL.dentin,to:REAL.dentin2,thick:4,rough:.6,paint:c=>{c.strokeStyle=REAL.root;c.lineWidth=12;path(c,G.svg(ROOT));c.stroke();const cn=(q,col)=>{c.fillStyle=col;path(c,G.strip(RC,t=>(t<.5?lerp(21,13,t*2):t<.6?lerp(13,3.5,(t-.5)*10):3.5)+q));c.fill()};cn(6,'rgba(120,74,30,.45)');cn(0,REAL.dark)}}));
 const BY=1262,blk=S.paper([[...[...Array(41)].map((_,i)=>[54+i*24.3,1002+6*Math.sin(i*.55)+4*Math.sin(i*1.3+1)]),[1026,1192],[54,1192]]],{color:'bone',to:'marrow',order:13,lift:14,thick:4,paint:c=>{for(const[X,Y,q,k]of SP){const x=X*.62+520,y=1100+Y*.17+60;c.fillStyle='rgba(172,126,70,.65)';c.beginPath();c.ellipse(x,y,q*.8,q*(.75-k*.25),k*3,0,7);c.fill()}c.fillStyle='#f1ddb6';c.fillRect(40,1180,1000,20);for(let k=0;k<10;k++){path(c,G.tf(G.offset(G.svg(ROOT),7),{x:RX(k),y:BY}));c.fillStyle='rgba(75,42,31,.9)';c.fill()}}});
 blk.from(t10-.05,{y:'+=420'},.65,'soft').exit(t9out,{y:'+=700'},.5,'in');
 const les2=[3,4,5].map(sd=>once(()=>sprite(G.blob(0,0,40,37,{seed:sd,amp:.12}),{color:'red',to:'#a92a34',thick:3,rough:1})));
 spec.forEach((i,k)=>{const[ax,ay]=PA(i),t=t10+k*.035,g=S.group({x:RX(k),y:BY,order:14});
  const l=share(S.paper(G.rect(-20,-20,40,40),{x:4,y:-212,lift:5}),les2[k%3]);l.px=l.py=0;l.from(tal+k*.075,{s:0},.4,'back');
  const r=share(S.paper(ROOT,{lift:10}),bigR);r.px=r.py=0;
  const f=S.group({});f.add(S.paper('M-7 40 L7 40 L2 -98 L-1 -106 L-4 -98Z',{color:'pale',to:'sky',lift:3,thick:1,rough:.2}),S.paper(G.rrect(-17,8,34,56,9),{color:'purple',to:'#5a3db0',lift:6,thick:3,rough:.3,paint:c=>{c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=3;for(let q=0;q<4;q++){c.beginPath();c.moveTo(-17,19+q*12);c.lineTo(17,19+q*12);c.stroke()}}}));
  f.from(tne-.32+k*.018,{y:'+=190'},.42,'out').to(tne+.14+k*.018,{y:'+=16'},.1,'out').to(tne+.24+k*.018,{y:'-=16'},.1,'in').to(tne+.36+k*.018,{y:'+=10'},.1,'out').to(tne+.46+k*.018,{y:'-=10'},.1,'in').exit(tal-.12+k*.02,{y:'+=210'},.35,'in');
  g.add(l,f,r);g.kids=[l,r,f];g.from(t,{x:ax,y:ay+4,s:.14},.7,'io');g.exit(t9out,{y:'+=700'},.5,'in')});S.sfx(t10,'whoosh',.7);S.sfx(tne+.1,'thud',.6);S.sfx(tal,'pop',.7);S.sfx(tal+.4,'pop',.5);S.sfx(tfe,'tick',.6);
 const n10=S.group({x:282,y:882,order:70});n10.add(S.text('10 of 10',{size:112,color:'yellow'}),words('not negotiable',{y:74,size:40}));n10.from(tal-.05,{y:'+=40',a:0},.4,'back').exit(t9out,{a:0,y:'-=40'},.3);
 const n30=S.group({x:768,y:882,order:70});n30.add(S.text('30 of 396',{size:112,color:'enamel'}),words('all other roots',{y:74,size:40}));n30.from(tfe,{y:'+=40',a:0},.4,'back').exit(t9out,{a:0,y:'-=40'},.3);

 // ---------- b9: unfilled MB2, healthy bone ----------
 const JX=338,J2=molar({x:JX,y:1105,lesion:false}),tst=at('b9','2022'),tmb=at('b9','mb2'),tun=at('b9','unfilled'),thh=at('b9','healthy'),tw=at('b9','weigh'),t100=B.b10.t0-.2;
 J2.from(t9+.15,{y:'-=860'},.8,'soft');
 const slot2=S.paper(SLICE,{color:'#3a2015',to:'#23120c',lift:0,thick:0,rim:-1});J2.add(slot2);slot2.hide(tst+.42);
 const[px,py]=PB(pick),D1=suspect({x:px,y:py,m:3.98,order:22});D1.o.sx=1;D1.set(-1,{sx:.07,sy:.055}).show(t9out).to(t9out,{x:650,y:1150,sx:.62,sy:1},.85,'io').to(tst-.25,{x:JX-44,y:1105-42,sx:.5,lift:2},.65,'io').hide(tst+.42);S.sfx(t9out,'slide',.6);S.sfx(tst+.38,'tap',.8);
 const mbc=S.callout('MB2',{x:JX+70,y:846,tx:JX-55,ty:862,r:24,t0:tmb,t1:t100-.12,size:40,z:44});
 const hr=S.group({x:JX+LES[0],y:1105+LES[1]-6,order:23});hr.add(S.paper(G.add(G.ellipse(0,0,84),G.ellipse(0,0,73)),{color:'enamel',lift:10,thick:3}));hr.from(thh-.2,{s:2,a:0},.5,'back').to(thh+.3,{s:1.1},.18,'out').to(thh+.48,{s:1},.4,'spring').exit(t100-.1,{a:0},.25);S.sfx(thh,'pop',.6);
 S.cam.to(tun,{s:1.035,x:-14,y:10},1.2,'sine').to(tw-.3,{s:1,x:0,y:0},.7,'io');
 const tmn=at('b9','many'),n37=S.group({x:806,y:1040,order:70});n37.add(S.counter({size:178,suffix:'%',color:'yellow',from:0}).to(tmn,{v:37},.8,'out'),words('unfilled MB2,\nhealthy on CBCT',{y:146,size:46}));n37.to(thh,{s:1.08},.16,'out').to(thh+.16,{s:1},.4,'spring').from(tmn-.05,{y:'+=60',a:0},.45,'back').exit(tw-.15,{y:'-=50',a:0},.3);
 // three tokens
 [['symptoms','Symptoms',g=>g.add(S.paper(G.tf(G.svg(D.bolt),{s:.22,rot:8}),{color:'gold',to:'amber',lift:5,thick:2}))],
  ['healing','Healing',g=>{const q=S.paper(G.blob(0,0,34,32,{seed:8,amp:.12}),{color:'red',to:'#b5323b',lift:3,thick:1}),t=at('b9','healing');g.add(S.paper(G.arc(0,0,36,42,-90,269),{color:'pale',lift:2,thick:1}),q);q.to(t+.35,{s:.34},1.3,'io')}],
  ['restorability','Restorability',g=>g.add(S.paper(G.tf(G.svg('M-168 -30 L-196 60 C-196 120 -160 196 -118 207 L-84 190 L-84 40 L84 40 L84 196 L116 213 C160 200 200 130 198 60 L168 -30Z'),{s:.2,y:-18}),{color:'enamel',to:'#dcc9a2',lift:5,thick:2}))]].forEach(([w,l,f],i)=>{const t=at('b9',w),y=938+i*122,g=S.group({x:714,y,order:24});g.add(S.paper(G.ellipse(0,0,56),{color:'#3a66ad',to:'#274a86',lift:16,thick:5}),S.paper(G.ellipse(0,0,48),{color:'#16223e',lift:0,thick:0,rim:-1}));f(g);g.from(t,{flip:92,y:'+=40'},.45,'back').exit(t100-.05+i*.05,{x:'+=480'},.4,'in');S.sfx(t,'flip',.5);
   words(l,{x:782,y,size:42,align:'left',order:24}).from(t+.06,{x:'+=50',a:0},.4,'soft').exit(t100-.05+i*.05,{x:'+=420'},.4,'in')});
 // the retreatment file waits
 const tre=at('b9','retreat'),fr=K.file(S,{x:586,y:1296,s:.86,rot:90,z:26});fr.from(tre-.3,{x:'+=620'},.45,'out').to(tre+.18,{x:'+=26'},.25,'back').sway({x:3,period:1.4}).exit(t100-.05,{x:'+=620'},.35,'in');S.sfx(tre-.25,'slide',.6);
 J2.exit(t100-.05,{y:'-=860'},.55,'in');

 // ---------- b10: the chamber floor under a loupe ----------
 const CX=560,CY=972,tfd=at('b10','find'),tfs=at('b10','first'),tun2=at('b10','under'),tma=tun2+.12,tmg=at('b10','magnification'),tbe=at('b10','before')+.1,tob=at('b10','obturate');
 const occ=S.group({x:CX,y:CY,order:2});
 occ.add(S.paper('M-262 -248 C-206 -326 -70 -324 -22 -292 C30 -326 176 -322 232 -256 C282 -192 296 -66 274 34 C304 128 262 262 178 304 C94 334 14 322 -18 298 C-70 326 -200 334 -258 272 C-314 202 -318 90 -298 10 C-322 -80 -312 -190 -262 -248Z',{color:'enamel',to:'#dccaa2',lift:28,thick:8,paint:c=>{c.lineCap='round';for(const[w,k]of[[16,'rgba(150,112,62,.16)'],[6,'rgba(120,84,44,.30)']]){c.lineWidth=w;c.strokeStyle=k;for(const q of[[-22,-292,-34,-240,-24,-200],[274,34,220,30,150,20],[-18,298,-10,260,-14,236],[-298,10,-240,0,-196,-20],[-240,-230,-216,-206,-196,-196],[214,-236,190,-200,160,-176],[214,250,150,220,96,170],[-230,240,-160,190,-100,150]]){c.beginPath();c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[2],q[3],q[4],q[5]);c.stroke()}}}}));
 const AC='M-196 -176 C-158 -218 70 -204 144 -156 C178 -124 132 0 102 96 C80 184 30 236 -16 226 C-70 214 -100 110 -144 6 C-184 -72 -230 -130 -196 -176Z';
 occ.add(S.paper(G.offset(G.svg(AC),12),{color:'dentin',to:'#c79f62',lift:0,thick:0,rim:-1}),S.paper(AC,{color:'#8d5f35',to:'#6b4425',lift:0,thick:0,rim:-1}));
 const FLR='M-166 -152 C-140 -184 60 -172 118 -134 C140 -108 100 0 76 86 C58 160 24 200 -12 194 C-54 184 -80 92 -120 0 C-156 -66 -190 -118 -166 -152Z',O={mb1:[-128,-128],mb2:[-109,-42],db:[84,-104],p:[2,146]};
 const lines=c=>{c.lineCap='round';for(const[w,k]of[[16,'rgba(70,38,16,.20)'],[6,'rgba(58,30,12,.45)']]){c.lineWidth=w;c.strokeStyle=k;for(const[a,b,m]of[[O.mb1,O.p,[-76,0]],[O.mb1,O.db,[-20,-104]],[O.db,O.p,[40,20]]]){c.beginPath();c.moveTo(...a);c.quadraticCurveTo(m[0],m[1],b[0],b[1]);c.stroke()}}};
 occ.add(S.paper(FLR,{color:'#c08d55',to:'#a87443',lift:0,thick:0,rim:-1,paint:lines}));
 const orif=(x,y,rx,ry,rot=0)=>S.paper(G.tf(G.ellipse(0,0,rx,ry),{x,y,rot}),{color:'#1a0c08',to:'#38190f',lift:0,thick:0,rim:-1});
 occ.add(orif(...O.mb1,22,17,30),orif(...O.db,17,15),orif(...O.p,25,20));
 occ.from(t100+.02,{s:.5,y:'+=560',rot:-14},.65,'soft').to(tbe-.06,{sy:.06,y:1285},.28,'in').hide(tbe+.2);S.sfx(t100+.15,'whoosh',.5);
 // loupe searches the floor, then settles over the mesial side
 const LP=[CX-138,CY-78],r0=170,lpG=S.group({x:LP[0],y:LP[1],order:26});
 const glass=S.paper(G.ellipse(0,0,r0),{color:'#dfeaf8',a:.13,lift:0,thick:0,rim:0,shadow:0}),mv=clipG(G.ellipse(0,0,r0)),k2=2.15,V=([x,y])=>[(x+138)*k2,(y+78)*k2];
 {const big=S.group({});big.add(S.paper(G.ellipse(0,0,r0+30),{color:'#6b4425',lift:0,thick:0}),S.paper(G.tf(G.svg(FLR),{x:138*k2,y:78*k2,s:k2}),{color:'#cf9b62',to:'#b57f4a',lift:0,thick:0,rim:-1,paint:c=>{c.translate(138*k2,78*k2);c.scale(k2,k2);lines(c)}}),orif(...V(O.mb1),46,35,30),S.paper(G.tf(G.ellipse(0,0,37,29),{x:V(O.mb2)[0],y:V(O.mb2)[1],rot:60}),{color:'#6b3d1f',lift:0,thick:0,rim:-1}),orif(...V(O.mb2),29,22,60));
  const[hx,hy]=V(O.mb2),flap=S.paper(G.blob(hx+4,hy,72,54,{seed:9,amp:.14}),{color:'#ecc78d',to:'#cf9c5e',lift:7,thick:4,px:hx+66,py:hy,paint:c=>{c.strokeStyle='rgba(120,74,34,.3)';c.lineWidth=4;for(let i=0;i<4;i++){c.beginPath();c.arc(hx+80,hy,40+i*26,2.4,3.9);c.stroke()}}});big.add(flap);
  flap.to(tmg+.02,{flip:78,rot:-8},.42,'io').to(tmg+.42,{a:0},.1);S.sfx(tmg+.02,'flip',.7);
  big.to(tma,{s:1},0);big.set(-9,{s:.5}).to(tma-.06,{s:1},.34,'back');mv.put(big);mv.show(tma-.06)}
 lpG.add(S.paper(G.tf(G.rrect(-23,0,46,300,22),{x:-(r0+30)*Math.cos(50*R),y:(r0+30)*Math.sin(50*R),rot:40}),{color:'#8f5c22',to:'#6b431a',lift:18,thick:6}),glass,mv,S.paper(G.add(G.ellipse(0,0,r0+30),G.ellipse(0,0,r0)),{color:'gold',to:'gold2',lift:22,thick:7}));
 lpG.from(tfd-.35,{x:1240,y:1180,rot:20},.6,'soft').to(tfd+.42,{x:CX+30,y:CY+90},.45,'io').to(tfs,{x:LP[0],y:LP[1],rot:0},Math.max(.35,tun2-tfs),'io').to(tma-.06,{s:1.08},.18,'out').to(tma+.14,{s:1},.3,'back');S.sfx(tfd-.3,'slide',.5);S.sfx(tma,'tap',.7);
 const mt=S.tag('MB2',{x:LP[0]+V(O.mb2)[0]-118,y:LP[1]+V(O.mb2)[1]+2,size:44,color:'gold',order:28}).from(tmg+.3,{s:0},.3,'back').exit(tbe-.12,{a:0,s:.5},.18);
 // back to the cut view: same tooth as the opening, every canal open, then filled
 const J3=molar({x:490,y:1105,lesion:false,core:false,fill:{mb1:0,mb2:0,p:0}});J3.show(tbe+.1);const T3=S.group({});T3.py=212;T3.add(...J3.kids.slice(3));J3.add(T3);T3.from(tbe+.16,{sy:.06},.5,'back');for(const k of['gum','cort','bone'])J3.parts[k].from(tbe+.1,{y:'-=700'},.55,'soft');S.sfx(tbe+.05,'whoosh',.5);
 lpG.to(tbe-.1,{x:858,y:1096,s:.8,rot:-74},.7,'io');mv.hide(tbe+.0);
 for(const[k,d]of[['mb1',0],['mb2',.06],['p',.1]])J3.parts.fill[k].to(tob+d,{wipe:1},.85,'io');S.sfx(tob,'slide',.8);S.sfx(tob+.85,'pop',.6);
 const r3=S.paper(ringShape,{x:MB2[0],y:MB2[1],color:'gold',to:'gold2',lift:8,thick:3,rot:3});J3.add(r3);r3.from(tob+.7,{s:1.5,a:0,rot:-10},.5,'back');
 const mz=S.tag('MB2',{x:58,y:-300,size:38,color:'gold',lift:10});J3.add(mz);mz.from(tob+.95,{s:0,rot:-14},.4,'back');
 S.cam.to(tob+.3,{s:1.04,x:-10,y:12},2,'sine');

 S.coverAt=tl-.1;S.coverCam={s:1.04,x:-26,y:56};
};
