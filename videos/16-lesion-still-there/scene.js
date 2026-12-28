// Hero: one root-filled premolar in a facio-lingual section of the jaw (gum, cortical plate, marrow), with a stepped crater at the apex.
// Local hero coordinates: apex at 0,0, CEJ at y -600, cusp tips at y -950. The crater is one blob scaled about the apex: k = 1 is the size on
// treatment day (where the gold line is pinned), k = .66 is one year. Green = getting smaller, red = getting bigger, steel = no change.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font,createCanvas})=>{
 const B=S.B,at=(b,w,n)=>S.at(b,w,n);
 const back=S.world('house');
 {const n0=S.nodes.length;S.dust({n:9});S.nodes.slice(n0).forEach(q=>{q.o.order=-60})}                  // specks stay behind the art
 // two-line headlines sit on the bone in b1 and b8: let the bone melt a little lower there, and hide the sliver under the ground's dip
 {const m=createCanvas(1080,760),q=m.getContext('2d');back[0].o.paint(q);q.globalCompositeOperation='destination-in';const g=q.createLinearGradient(0,592,0,690);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,1080,760);
  const on=(t,a,b)=>Math.min(clamp((t-a)/.3),clamp((b-t)/.3));S.dyn((c,t)=>{const a=Math.max(on(t,-9,B.b2.t0+.25),on(t,B.b8.t0-.25,B.b9.t0+.05));if(a<=0)return;c.globalAlpha=a;c.drawImage(m,0,0)},{hud:true,order:189});
  S.dyn(c=>{c.fillStyle='rgba(22,32,54,.9)';c.fillRect(0,1419,1080,60)},{hud:true,order:45.5}).sub=true}
 S.headline('b1',{sub:'How to read the one-year recall'});
 S.headline('b3',{size:112});

 // ---------- helpers ----------
 const ghost=(shape,o)=>{const q=S.paper(shape,{px:0,py:0,...o});S.nodes.pop();return q};                 // bake only, not on stage
 const inst=(p,o={})=>{const n=S.paper(p.shape,{...p.o,...o,px:0,py:0});n.bake=()=>p.bake();if(p.bakeAt)n.bakeAt=p.bakeAt;return n}; // many copies, one bake
 const flex=(fn,o)=>{const n=S.paper(fn(0),{px:0,py:0,...o}),c=new Map(),N=o.steps||34;n.bakeAt=m=>{const i=Math.round(clamp(m)*N);if(!c.has(i)){if(c.size>(o.keep||3))c.delete(c.keys().next().value);c.set(i,ghost(fn(i/N),o).bake())}return c.get(i)};return n};
 const tr=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const spongy=(n,x0,x1,y0,y1,seed,big,col,hi)=>{const r=rng(seed),L=[...Array(n)].map(()=>[lerp(x0,x1,r()),lerp(y0,y1,r()),big*(.35+r()*.9),r(),r()*3]);return c=>{for(const[x,y,R,k,a]of L){c.fillStyle=col;c.globalAlpha=.42+k*.3;c.beginPath();c.ellipse(x,y,R*(.7+k*.8),R*(1.05-k*.45),a,0,7);c.fill();c.globalAlpha=.5;c.strokeStyle=hi;c.lineWidth=R*.16;c.beginPath();c.ellipse(x,y,R*(.7+k*.8),R*(1.05-k*.45),a,.3,2.4);c.stroke()}c.globalAlpha=1}};

 // ---------- outlines ----------
 const CROWN='C-215 -660 -238 -730 -225 -800 C-215 -870 -180 -930 -130 -948 C-90 -955 -50 -900 -10 -880 C30 -890 70 -915 110 -912 C170 -905 215 -850 222 -790 C228 -720 205 -660 165 -600',
  ROOTR='C160 -450 134 -250 88 -110 C66 -44 32 6 -2 4 C-40 2 -72 -48 -92 -112 C-136 -250 -160 -450 -165 -600Z',
  TOOTH=G.svg('M-165 -600 '+CROWN+' '+ROOTR),ROOT=G.svg('M165 -600 '+ROOTR),
  ENAMEL=G.svg('M-165 -600 '+CROWN+' C184 -660 186 -720 176 -772 C166 -812 140 -842 105 -846 C70 -843 35 -824 -10 -814 C-50 -831 -90 -878 -128 -878 C-160 -866 -180 -820 -186 -778 C-192 -720 -182 -660 -165 -600Z'),
  PLUG=G.svg('M-62 -897 C-44 -888 -24 -880 -10 -880 C10 -884 36 -894 58 -902 L44 -664 L-42 -664Z'),
  CANAL=G.svg('M-42 -670 L44 -670 C40 -600 34 -540 31 -440 C27 -300 21 -150 10 -34 C6 -28 -8 -28 -12 -34 C-22 -150 -28 -300 -32 -440 C-35 -540 -39 -600 -42 -670Z'),
  GP=G.svg('M-36 -660 L38 -660 C34 -600 28 -540 25 -440 C21 -300 15 -150 5 -40 C3 -34 -5 -34 -7 -40 C-17 -150 -22 -300 -26 -440 C-29 -540 -33 -600 -36 -660Z');
 const side=(p,m=1)=>p.map(([x,y])=>[x*m,y]),jaw=(L)=>G.smooth([...L,...side(L,-1).reverse()].map(([x,y],i)=>[x+(i%3-1)*3,y]),true);
 const GUM=jaw([[-120,-612],[-178,-650],[-232,-628],[-300,-548],[-392,-430],[-446,-270],[-468,-90],[-474,90],[-468,300],[-452,560],[-430,820]]),
  CORT=jaw([[-110,-500],[-176,-538],[-238,-505],[-300,-420],[-376,-300],[-414,-150],[-428,20],[-430,200],[-424,420],[-404,820]]),
  MARR=jaw([[-90,-430],[-168,-468],[-222,-432],[-278,-340],[-342,-230],[-378,-100],[-390,40],[-392,220],[-386,430],[-364,820]]);
 const R0=G.blob(0,105,255,235,{seed:11,amp:.055,lobes:5}),NP=R0[0].length,hole=k=>G.tf(R0,{s:k}),rim=(deg,k=1)=>{const u=((deg%360+360)%360)/360*NP,i=Math.floor(u)%NP,f=u-Math.floor(u),a=R0[0][i],b=R0[0][(i+1)%NP];return[lerp(a[0],b[0],f)*k,lerp(a[1],b[1],f)*k]};
 const arcPts=(a0,a1,n=40)=>[...Array(n+1)].map((_,i)=>rim(lerp(a0,a1,i/n)));

 // ---------- the hero ----------
 const H=S.group({x:540,y:885,z:0}),J=S.group(),T=S.group();H.add(J,T);
 // stepped floor of the crater: each deeper step is a darker sheet seen through a smaller hole
 J.add(S.paper(hole(1.06),{color:'#6e2e25',to:'#4a1d17',lift:0,shadow:0,seed:20,rough:0}));
 const F=S.group();J.add(F);
 F.add(S.paper(hole(1.1),{color:'#210e0c',lift:0,shadow:0,seed:21,rough:0}));
 [[.36,'#3c1a15',22],[.6,'#5c2820',23],[.82,'#83392d',24]].forEach(([k,c,s])=>F.add(S.paper(G.add(hole(1.14),hole(k)),{color:c,to:mix(c,'ink',.25),lift:13,thick:3,rough:4,seed:s,px:0,py:0})));
 // new bone: rings that close in under one another, each a little deeper. Each is one sheet that slides in by scaling about the apex
 const KR=[.83,.66,.46,.30,.17],M=(j,k)=>k/KR[j],RC=[['#f7ebcf','#ead7ad'],['#efdfb9','#e3cc9c'],['#f6e9ca','#ead6aa'],['#ecdab1','#dfc894'],['#f5e7c6','#e6d1a3']];
 const ring=KR.map((k,j)=>S.paper(G.add(hole(j?KR[j-1]+.11:1.13),hole(k)),{px:0,py:0,a:0,color:RC[j][0],to:RC[j][1],lift:11,thick:4,rough:2.6,seed:31+j,res:1,paint:spongy(300,-290,290,-150,385,51+j,6,'#cfae76','#fffaf0')}));
 J.add(...ring.slice().reverse());
 const close=(t,j,a,b,d,e='io')=>{ring[j].set(t-.002,{s:M(j,a+.035),a:1}).to(t,{s:M(j,b)},d,e);F.to(t,{s:b},d,e)};
 const jawPaint=spongy(620,-400,400,-460,820,7,14,'#94683a','#e9c88f');
 J.add(S.paper(G.add(GUM,R0),{color:'gum',to:mix('gum','pulp',.3),lift:16,thick:5,res:1,seed:41}),
  S.paper(G.add(CORT,R0),{color:'#efdcb2',to:'#dfc48f',lift:5,thick:3,res:1,seed:42,paint:c=>{c.strokeStyle='rgba(150,108,58,.35)';c.lineWidth=2.5;for(const k of[.955,.985]){tr(c,G.tf(CORT,{s:k,y:-8}));c.stroke()}}}),
  S.paper(G.add(MARR,R0),{color:'#cfa468',to:'#b5874d',lift:9,thick:5,res:1,rough:2.4,seed:43,paint:jawPaint}));
 // two halves of the new bone, used only when it gives way in b7
 const half=(a0,a1,sgn)=>{const n=44,o=[],i=[],jag=[0,16,-12,20,-8,14,0];for(let q=0;q<=n;q++){o.push(rim(lerp(a0,a1,q/n),1.05));i.unshift(rim(lerp(a0,a1,q/n),.66))}const A=o[sgn>0?n:0],Z=i[sgn>0?0:n],e=jag.slice(1,-1).map((v,q)=>{const u=(q+1)/6;return[lerp(A[0],Z[0],u)+v,lerp(A[1],Z[1],u)]});return[sgn>0?[...o,...e,...i]:[...o,...i,...e.reverse()]]};
 const halves=[half(91,270,-1),half(-90,91,1)].map((s,i)=>S.paper(s,{color:RC[0][0],to:RC[1][1],lift:12,thick:4,rough:2,seed:61+i,px:0,py:0,res:1,paint:c=>{spongy(300,-290,290,-150,385,51,6,'#cfae76','#fffaf0')(c);c.strokeStyle='rgba(120,84,42,.55)';c.lineWidth=4;tr(c,hole(.83));c.stroke()}}).show(1e9));
 {const g=S.group();g.add(...halves);J.add(g);J.kids.splice(2+ring.length,0,J.kids.pop())}

 // red growth, used only in b9: torn layers over the old bone
 const torn=(k,sd,g=0)=>{const r=rng(sd),n=58,p=[];let up=1;for(let i=0;i<n;i++){const a=(i+(r()-.5)*.7)/n*Math.PI*2,big=r()>.78;up=r()>.25?-up:up;const w=1+.05*Math.sin(3*a+1)+.05*Math.sin(5*a+2.2)+up*(big?.085:.035)*(.4+r()*.8);p.push([clamp(338*k*w*Math.cos(a)+g*Math.cos(a),-386,386),96+(300*k*w+g)*Math.sin(a)])}return[p]};
 const U=S.group({px:0,py:60});J.add(U);
 U.add(S.paper(torn(.7,5),{color:'#1d0b0a',lift:0,shadow:0,seed:71}),S.paper(G.add(torn(.9,6),torn(.44,7)),{color:'#4f1716',to:'#36100f',lift:13,thick:3,rough:3,seed:72}),S.paper(G.add(torn(.95,8),torn(.64,9)),{color:'#97282b',to:'#74191d',lift:13,thick:4,rough:3,seed:73}),S.paper(G.add(torn(1.01,10,11),torn(.84,11,2)),{color:'#ffd8cc',to:'#f0b3a6',lift:14,thick:4,rough:4.5,seed:75}),S.paper(G.add(torn(1.01,10),torn(.84,11)),{color:'#ee5f62',to:'#cf3f45',lift:3,thick:3,rough:3,seed:74}));
 U.show(1e9);
 // sinus tract to the facial gum
 const TP=[[-262,64],[-322,34],[-372,-2],[-424,-22],[-478,-40]],tract=[S.paper(G.strip(TP,[74,46]),{color:'#ee5f62',to:'#cf3f45',lift:7,thick:3,rough:3,seed:81,along:TP,alongW:130}),S.paper(G.strip(TP,[44,22]),{color:'#4f1716',lift:0,thick:0,rim:-1,rough:2,seed:82,along:TP,alongW:130})];
 tract.forEach(q=>q.set(-1,{reveal:0}));J.add(...tract);J.kids.splice(J.kids.indexOf(U),0,...J.kids.splice(-2));
 const bump=S.paper(G.blob(0,0,34,42,{seed:4,amp:.06}),{x:-478,y:-40,color:'#e2474c',to:'#a92a31',lift:10,thick:5,seed:83,paint:c=>{c.fillStyle='rgba(255,214,206,.75)';c.beginPath();c.ellipse(-12,-14,9,13,.4,0,7);c.fill();c.fillStyle='#5b1517';c.beginPath();c.ellipse(-20,6,6,8,0,0,7);c.fill()}}).show(1e9);J.add(bump);
 const drips=[0,1].map(i=>{const q=S.paper(G.tf(G.svg(D.drop),{s:.13}),{x:-512,y:-12,color:'#f3d98c',to:'#d8a94a',lift:7,thick:2,px:0,py:-20,seed:84+i}).show(1e9);J.add(q);return q});

 // the gold line: where the crater's edge was on treatment day
 const goldO={color:'#f8c440',to:'#dd9a1e',edge:'#6a3f0c',lift:9,thick:5,rough:.8};
 const gold=S.paper(G.add(G.offset(R0,9),G.offset(R0,-7)),{...goldO,seed:91,px:0,py:105});J.add(gold);
 const pins=[24,68,118,158,204].map((a,i)=>{const p=rim(a),q=S.paper(G.ellipse(0,0,13),{x:p[0],y:p[1],color:'#fff3cf',to:'#e2b354',edge:'#6a3f0c',lift:9,thick:3,seed:95+i});J.add(q);return q});
 // broken version: one long piece springs open at the upper right, one short piece stays by the root
 const gA=S.paper(G.strip(arcPts(-24,250,70),16),{...goldO,seed:92,px:-255,py:130}).show(1e9),gB=S.paper(G.strip(arcPts(-66,-40,12),16),{...goldO,seed:93,px:80,py:-100}).show(1e9);J.add(gA,gB);
 // light running round the line
 const glint=(t,d=1.1)=>J.add(S.dyn((c,u)=>{const p=(u-t)/d;if(p<=0||p>=1)return;const h=-64+400*E.sine(p),a1=Math.min(h,250),a0=Math.max(h-85,-62);if(a1<=a0)return;c.lineCap=c.lineJoin='round';const f=Math.min(1,(1-p)*5);for(const[w,al,cut]of[[20,.22,0],[9,.55,0],[6,.95,.45]]){c.beginPath();const b0=lerp(a0,a1,cut);for(let i=0;i<=26;i++){const q=rim(lerp(b0,a1,i/26));i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])}c.lineWidth=w;c.strokeStyle='#fffbe6';c.globalAlpha=al*f;c.stroke()}},{t0:t,t1:t+d}));

 // the tooth stands in front of the crater
 const PDL=[G.offset(ROOT,11)[0].map(([x,y])=>[x,Math.max(y,-528)])];
 const canal=S.paper(CANAL,{color:'#4b2a1f',lift:0,thick:0,rim:-1,shadow:0,seed:104}),gp=S.paper(GP,{color:'orange',to:'#d9742c',lift:3,thick:2,seed:105,dir:'up',paint:c=>{c.strokeStyle='rgba(150,66,18,.45)';c.lineWidth=3;for(const u of[-.42,.3]){c.beginPath();c.moveTo(36*u,-660);c.quadraticCurveTo(24*u,-330,4*u,-60);c.stroke()}}}),
  access=S.paper(G.offset(PLUG,3),{color:'#6a4426',to:'#3b2216',lift:0,thick:0,rim:-1,shadow:0,seed:106}),plug=S.paper(PLUG,{color:'#dfe7ee',to:'#b9c8d8',lift:5,thick:4,seed:107});
 T.add(S.paper(PDL,{color:'#3a1f17',lift:0,thick:0,rim:0,shadow:0,rough:.8,seed:101}),
  S.paper(TOOTH,{color:'#dcb878',to:'#c89f5c',lift:16,thick:6,res:1,seed:102,paint:c=>{const g=c.createLinearGradient(-150,0,150,0);g.addColorStop(0,'rgba(255,240,205,.38)');g.addColorStop(.45,'rgba(255,240,205,0)');g.addColorStop(1,'rgba(96,58,20,.28)');c.fillStyle=g;c.fillRect(-300,-1000,600,1020)}}),
  S.paper(G.offset(TOOTH,-13),{color:'#efd49c',to:'#e2bd7c',lift:0,thick:0,rim:-1,shadow:0,res:1,seed:103,paint:c=>{c.strokeStyle='rgba(176,128,66,.30)';c.lineWidth=2.2;for(let y=-820;y<-20;y+=17)for(const d of[-1,1]){c.beginPath();c.moveTo(d*16,y);c.quadraticCurveTo(d*80,y-6,d*210,y-46);c.stroke()}}}),
  S.paper(ENAMEL,{color:'enamel',to:'#e3d6bd',lift:4,thick:4,res:1,seed:108}),access,canal,gp,plug);

 // ---------- b1: still there, but smaller than on treatment day ----------
 const one=at('b1','one'),yr=at('b1','year'),failed=at('b1','failed');
 close(-.7,0,1,.83,1.7,'sine');close(Math.max(1,one-.5),1,.83,.66,yr-Math.max(1,one-.5)+.25,'io');
 S.sfx(.15,'slide',.5).sfx(one-.35,'slide',.55);
 // label with a leader line that follows its target
 const yearTag=(s,x,y,size=42)=>{const g=S.group({x,y}),w=measure(s,size,700)+size*1.25,h=size*1.68;g.add(S.paper(G.rrect(-w/2-5,-h/2-5,w+10,h+10,h/2+5),{color:'enamel',to:'#d9ccb2',lift:13,thick:4,rough:.4,px:0,py:0}),S.tag(s,{x:0,y:0,color:'night',size,lift:0,thick:0,rough:.4}));return g};
 const label=(txt,{x,y,color,line,tip,t0,t1,size=42})=>{const g=S.group(),tg=color==='night'?yearTag(txt,x,y,size):S.tag(txt,{x,y,color,size,lift:12,thick:3}),h=size*.7;g.add(S.dyn((c,t)=>{const p=E.out(clamp((t-t0-.12)/.35));if(p<=0)return;const[X,Y]=tip(t),sx=x+clamp(X-x,-50,50),sy=y+h;c.lineCap='round';for(const[w,s]of[[10,'rgba(40,22,10,.55)'],[5.5,line]]){c.lineWidth=w;c.strokeStyle=s;c.beginPath();c.moveTo(sx,sy);c.lineTo(lerp(sx,X,p),lerp(sy,Y,p));c.stroke()}if(p>=1){c.fillStyle='rgba(40,22,10,.55)';c.beginPath();c.arc(X,Y,14,0,7);c.fill();c.fillStyle=line;c.beginPath();c.arc(X,Y,10.5,0,7);c.fill()}}),tg);tg.sway({rot:1.6,period:3.6});g.show(t0);tg.from(t0,{rot:-26,a:0,y:'-=60'},.75,'spring');g.exit(t1,{a:0},.22);H.add(g);g.tag=tg;return g};
 const kNow=t=>F.get('s',t);
 label('Treatment day',{x:312,y:-172,color:'gold',line:'#f8c440',tip:()=>rim(-26),t0:-1,t1:B.b2.t0-.2,size:38});
 label('1 year',{x:-318,y:-172,color:'night',line:'#141b2c',tip:t=>rim(196,kNow(t)),t0:one-.1,t1:B.b2.t0-.2});S.sfx(one-.1,'tap',.6);
 const nb=S.text('new bone',{size:40,x:0,y:250,color:'#5f3d18',lift:1,thick:0,rim:0,sh:.2,tex:.1,ls:-.01});J.add(nb);const dn=at('b1',"doesn't")+.12,cn=at('b1','root')-.05;nb.from(dn,{a:0,s:.7},.4,'back').to(failed-.05,{s:1.12},.16,'out').to(failed+.11,{s:1},.4,'spring').exit(B.b2.t0-.1,{a:0},.2);S.sfx(dn,'pop',.45);
 // light runs down the filling on "root canal"
 T.add(S.dyn((c,t)=>{const p=(t-cn)/1.05;if(p<=0||p>=1)return;const y=lerp(-330,-40,E.sine(p));c.save();tr(c,GP);c.clip();const g=c.createLinearGradient(0,y-120,0,y+26);g.addColorStop(0,'rgba(255,236,190,0)');g.addColorStop(.8,'rgba(255,240,205,.85)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.globalAlpha=Math.min(1,(1-p)*5);c.fillRect(-60,y-120,120,146);c.restore()},{t0:cn,t1:cn+1.05}));gold.to(failed,{s:1.025},.16,'out').to(failed+.16,{s:1},.45,'spring');
 S.cam.to(.2,{s:1.05,y:18},failed-.2,'sine').to(B.b2.t0-.15,{s:1,x:0,y:0},.7);
 S.coverAt=failed+.45;S.coverCam={s:1.04,x:0,y:80};

 // ---------- b2: one of a hundred ----------
 // every tile is the opening picture again, small: root tip, bone, and a lesion or none. The hero shrinks into one of them
 const t2=B.b2.t0,IC=.086,AY=-12,CELL=i=>[92+(i%10)*66,650+Math.floor(i/10)*68.5];
 const tileS=G.rrect(-30.5,-31.5,61,63,9),mini=(c,s,k=1)=>{tr(c,G.tf(s,{s:IC*k,y:AY}))},rootOn=c=>{c.fillStyle='#3a1f17';tr(c,G.tf(G.offset(ROOT,24),{s:IC,y:AY}));c.fill();c.fillStyle='#efd6a2';mini(c,ROOT);c.fill();c.fillStyle='#ee8f45';tr(c,G.tf(GP,{s:IC,sx:IC*1.5,y:AY}));c.fill()};
 const lesP=ghost(tileS,{color:'#d8b076',to:'#bd8f54',lift:7,thick:3,rough:.5,res:2.2,seed:121,paint:c=>{c.fillStyle='#a57641';for(const[x,y,r]of[[-23,-22,3],[24,-18,3.4],[-25,22,3],[25,24,3.6],[20,-27,2.4],[-26,2,2.4]]){c.beginPath();c.ellipse(x,y,r,r*.7,.6,0,7);c.fill()}c.fillStyle='#f3dcae';tr(c,G.tf(hole(1.09),{s:IC,y:AY}));c.fill();for(const[k,q]of[[1,'#7d3429'],[.74,'#4a1e17'],[.45,'#1d0b09']]){c.fillStyle=q;tr(c,G.tf(hole(k),{s:IC,y:AY}));c.fill()}rootOn(c)}}),
  litP=ghost(tileS,{color:'#8fdf97',to:'#58b468',lift:9,thick:3,rough:.5,res:2.2,seed:122,paint:c=>{c.fillStyle='#d9f5d6';tr(c,G.tf(hole(1),{s:IC,y:AY}));c.fill();c.strokeStyle='rgba(60,130,74,.55)';c.lineWidth=1.6;for(const k of[1,.66,.36]){tr(c,G.tf(hole(k),{s:IC,y:AY}));c.stroke()}rootOn(c)}});
 const board=S.paper(G.rrect(48,608,680,706,34),{color:'#1b2132',to:'#17233c',z:-30,lift:24,thick:3,rough:.4});
 const gs=S.group({z:4,px:0,py:0});
 const pool=at('b2','pooled')-.08,t41=at('b2','41%')-.08,sw=Math.min(1.15,at('b2','teeth')-t41+.2),tle=at('b2','lesions')-.05,tok=at('b2','healthy')-.05,t3=B.b3.t0,pick=64;
 board.from(pool-.1,{a:0,s:.9},.5,'soft');
 // the pool: tiles from many studies lie scattered over the stage, then pull together into one hundred
 const SC=(()=>{const r=rng(23),o=[...Array(100).keys()];for(let i=99;i>0;i--){const j=Math.floor(r()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o.map(k=>[112+(k%10)*95+(r()-.5)*34,652+Math.floor(k/10)*68+(r()-.5)*22,(r()-.5)*44])})(),A0=SC[0];
 const lits=[],dark=[];
 for(let i=0;i<100;i++){const[x,y]=CELL(i),[u,v,w]=SC[i],te=i?t2+.32+Math.hypot(u-A0[0],v-A0[1])/1100*.8:t2+.66,q=inst(lesP,{x:u,y:v,rot:w});gs.add(q);q.from(te,{s:0,rot:w*3},.42,'back');
  const g=pool+(x/700+(y-640)/700)*.2;q.to(g,{x,y},.62,'io').to(g,{rot:0},.62,'soft').to(g,{s:1.16},.3,'out').to(g+.34,{s:1},.36,'back');
  if(i<41){const h=t41+i/41*sw,l=inst(litP,{x,y});l.from(h,{s:.25,rot:-30},.42,'back').to(tok+(i%10)*.03,{y:'-=13'},.14,'out').to(tok+.14+(i%10)*.03,{y:'+=13'},.34,'bounce');q.hide(h+.16);lits.push(l)}
  else{const h=tle+(i%10)*.018+Math.floor(i/10)*.012;q.to(h,{s:1.17},.14,'out').to(h+.14,{s:1},.4,'spring');dark.push(q)}}
 gs.add(...lits);
 S.sfx(t2+.4,'slide',.5).sfx(pool,'whoosh',.6).sfx(pool+.55,'thud',.5).sfx(t41,'slide',.5).sfx(t41+sw,'pop',.6);
 // the two groups named at the right, each with a large tile
 const kx=884,k2=S.group({z:20});const big1=inst(litP,{x:kx,y:704,s:2.15}),big2=inst(lesP,{x:kx,y:1130,s:2.15}),n41=S.counter({x:kx,y:846,size:150,suffix:'%',color:'#8fdf97',from:0}),l41=S.text('looked healthy\nat 1 year',{x:kx,y:964,size:43,color:'enamel',weight:600,lh:1.14}),l59=S.text('still there',{x:kx,y:1240,size:50,color:'enamel',weight:700});k2.add(big1,big2,n41,l41,l59);
 big1.from(t41+.05,{s:.5,a:0,rot:-24},.5,'back').to(tok,{s:2.4},.14,'out').to(tok+.14,{s:2.15},.4,'spring');n41.from(t41,{a:0},.15).to(t41,{v:41},sw,'out');l41.from(at('b2','teeth')-.05,{a:0,y:'+=30'},.45,'soft');
 big2.from(tle,{s:.5,a:0,rot:24},.5,'back').sway({rot:2,period:3});l59.from(tle+.12,{a:0,y:'+=30'},.45,'soft');S.sfx(tle,'pop',.5);
 // hero shrinks onto the first tile
 const s0=t2-.12;H.to(s0,{s:IC,x:A0[0],y:A0[1]+AY},.82,'io').to(s0+.3,{rot:A0[2]},.5,'sine');J.to(s0+.5,{a:0},.26,'lin');H.to(s0+.76,{a:0},.12,'lin');S.sfx(s0,'whoosh',.7);

 // ---------- b3: the file comes for one of the 59 ----------
 const[px,py]=CELL(pick),VY=1908,VS=1.2,tz=t3-.2;
 H.set(tz-.05,{x:px,y:py+AY,s:IC,a:0,rot:0});J.set(tz-.05,{a:0});H.to(tz,{a:1},.08,'lin').to(tz,{x:540,y:VY,s:VS},.72,'io');J.to(tz+.12,{a:1},.22,'lin');
 gs.px=px;gs.py=py+AY;gs.to(tz,{x:540-px,y:VY-py-AY,s:VS/IC},.72,'io').to(tz+.12,{a:0},.24,'lin').hide(tz+.4);
 board.exit(tz+.02,{a:0,s:1.25},.36,'in');k2.exit(tz-.04,{a:0,x:'+=120'},.24);S.sfx(tz,'whoosh',.7);
 const rt=at('b3','retreat'),undo=at('b3','undo'),rc=at('b3','root'),wk=at('b3','working'),t4=B.b4.t0;
 const t3a=Math.max(tz+.5,rt+.1);
 plug.to(t3a,{y:'-=250',x:'+=250',rot:75},.5,'out').to(t3a+.12,{a:0},.34,'in');S.sfx(t3a,'pop',.6);
 const f1=K.file(S,{x:-6,y:-664,s:.8,rot:0});T.add(f1);f1.from(t3a+.02,{y:'-=520',rot:-10},.5,'out');S.sfx(t3a+.4,'thud',.7);
 for(let i=0;i<4;i++)f1.to(t3a+.56+i*.09,{rot:i%2?1.6:-1.6},.09,'sine');f1.to(t3a+.95,{rot:-3},.2,'sine');
 // the orange filling is dragged up and curls over the cusp
 const curl=m=>{const L=60+m*640,n=60,p=[[3,-560]];let x=3,y=-560;for(let i=1;i<=n;i++){const s=L*i/n,ds=L/n,u=clamp((s-(60+m*250))/(m*390+1)),a=-87+m*(70*u+215*u*u);x+=Math.cos(a*Math.PI/180)*ds;y+=Math.sin(a*Math.PI/180)*ds;p.push([x,y])}return G.strip(p,t=>lerp(66,30,t*t))};
 const rib=flex(curl,{color:'#f59a50',to:'#dd752b',lift:12,thick:4,rough:.8,seed:131,steps:26});T.add(rib);T.kids.splice(T.kids.indexOf(gp),0,T.kids.pop());rib.show(undo-.12).to(undo-.1,{m:1},.62,'out');S.sfx(undo-.1,'tear',.6);
 f1.to(undo-.1,{y:'-=70',rot:-7},.62,'out');
 const pan=Math.max(rc-.05,undo+.42);
 rib.to(pan+.05,{m:0},.5,'io').hide(pan+.6);f1.to(pan+.05,{y:'-=460'},.5,'in').hide(pan+.6);
 H.to(pan,{y:885,s:1},Math.max(.55,wk-pan-.05),'io');S.sfx(pan,'whoosh',.6);
 plug.set(pan+.6,{x:0,y:0,rot:0,a:1});
 close(wk-.06,2,.66,.54,.8,'io');S.sfx(wk-.06,'slide',.6);
 // arrows of growth: small chevrons on the new bone pointing in
 const chev=G.svg('M-26 -20 L0 6 L26 -20 L26 0 L0 26 L-26 0Z'),chevs=[0,48,132,180].map((a,i)=>{const p=rim(a,.77),q=S.paper(chev,{x:p[0],y:p[1],rot:Math.atan2(p[1]-60,p[0])*180/Math.PI+90,color:'#58b566',to:'#3f9a50',edge:'#1f4f2a',lift:7,thick:3,px:0,py:0,seed:141+i});J.add(q);q.from(wk+.02+i*.04,{a:0,x:p[0]*1.25,y:p[1]*1.2},.5,'back');q.exit(t4+.1,{a:0},.1);return q});

 // ---------- b4: 200 lesions left alone ----------
 const wt=at('b4','waiting')-.08,rk=at('b4','risks')-.06,zo=Math.max(rk+.62,at('b4','in')-.14),cl4=at('b4','clinic')-.1,hf=at('b4','half')-.05,al=at('b4','alone')-.1,wo=at('b4','worse')-.05,t5=B.b5.t0;
 // waiting: the gold line becomes a clock face and one hand goes round it
 const wd=rk+.3-(t4-.05),hr=t=>-60+420*E.sine(clamp((t-t4+.05)/wd)),wake=S.dyn((c,t)=>{const a=(hr(t)-90)*Math.PI/180,f=clamp((t-t4)/.25)*clamp((rk+.5-t)/.3);if(f<=0)return;const len=Math.min(150,(hr(t)+60))*Math.PI/180;for(let i=0;i<20;i++){c.globalAlpha=f*.42*Math.pow(1-i/20,1.4);c.fillStyle='#dcebff';c.beginPath();c.moveTo(0,0);c.arc(0,0,236,a-len*(i+1.06)/20,a-len*i/20);c.closePath();c.fill()}},{x:0,y:105,t0:t4-.1,t1:rk+.6});J.add(wake);J.kids.splice(J.kids.indexOf(U),0,J.kids.pop());
 const dial=S.group({x:0,y:105}),hs=G.strip([[0,44],[0,-60],[0,-214]],[30,15]),hand=S.group();hand.add(S.paper(G.offset(hs,6),{color:'night',lift:18,thick:3,px:0,py:0,seed:145}),S.paper(hs,{color:'enamel',to:'#cfdff5',lift:2,thick:1,px:0,py:0,seed:146}));dial.add(hand,S.paper(G.ellipse(0,0,21),{color:'gold',to:'gold2',lift:9,thick:4,seed:147}));H.add(dial);
 hand.set(-1,{rot:-60}).to(t4-.05,{rot:360},wd,'sine');dial.from(t4-.1,{s:.2,a:0},.32,'back').exit(rk+.34,{s:.2,a:0},.24);S.sfx(t4,'tick',.5).sfx(lerp(t4,rk,.5),'tick',.5).sfx(rk-.05,'tick',.5);
 // risk: when the hand has gone round, the lesion breaks out past the line
 U.t0=rk;U.set(-1,{s:.44}).to(rk,{s:.88},.5,'back').to(rk+.5,{s:.95},Math.max(.2,zo-rk-.4),'sine');gold.to(rk+.04,{s:1.05},.14,'out').to(rk+.18,{s:1},.45,'spring');S.sfx(rk,'tear',.9);
 // pull back: that crater is one of two hundred
 const X4=i=>(i%20-9.5)*48.6,Y4=i=>(Math.floor(i/20)-4.5)*47.4,all=[...Array(200).keys()],ZS=15,av=110,zd=.98,zE=u=>(ZS-Math.pow(ZS,1-E.sine(u)))/(ZS-1),C4=S.group({x:540-X4(av)*ZS,y:990-Y4(av)*ZS,s:ZS,z:10});
 {const c=S.paper(G.rrect(-504,-240,1008,480,26),{color:'#2a4270',to:'#1c2c4f',lift:26,thick:5,rough:.8,seed:151}),jit=rng(9),W=all.map(()=>.92+jit()*.16);
  C4.add(c,S.paper(all.map(i=>G.blob(X4(i),Y4(i),14.5*W[i],14.5*W[i],{seed:i+1,amp:.07})[0]),{color:'#0b1122',lift:0,thick:0,rim:-1,rough:.3,shadow:0,seed:152}),
   S.paper(all.flatMap(i=>[G.ellipse(X4(i),Y4(i),19*W[i],19*W[i],28)[0],G.ellipse(X4(i),Y4(i),15*W[i],15*W[i],28)[0]]),{color:'#d3dce6',to:'#a8b7ca',lift:4,thick:1.5,rough:.2,seed:153}))}
 C4.show(zo).set(-1,{a:0}).to(zo+.08,{a:1},.3,'lin').to(zo,{s:1,x:540,y:858},zd,zE);S.sfx(zo,'whoosh',.8).sfx(zo+zd-.08,'thud',.5);
 H.to(zo,{s:1/ZS,x:540+X4(av),y:858+Y4(av)-105/ZS},zd,zE).to(zo+.26,{a:0},.3,'lin');U.set(zo+.8,{a:0,s:.66});
 const deck=(()=>{const r=rng(77),a=all.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a})(),worse=deck.slice(0,103),better=deck.slice(103,143);
 const burstP=[1,2,3,4,5,6].map(s=>ghost([(()=>{const r=rng(s*41+3),o=[];for(let i=0;i<20;i++){const a=(i+(r()-.5)*.7)/20*6.283,R=(i%2?20.5:26)+(r()-.35)*6;o.push([Math.cos(a)*R,Math.sin(a)*R])}return o})()],{color:'#ee5f62',to:'#cc3b42',lift:8,thick:2.5,rough:.6,res:2,seed:160+s,paint:c=>{c.fillStyle='#5a1518';c.beginPath();c.ellipse(0,0,14,13.5,0,0,7);c.fill();c.fillStyle='#2a0a0c';c.beginPath();c.ellipse(1,1.5,9,8.5,0,0,7);c.fill()}}));
 const smallP=ghost(G.add(G.blob(0,0,17,17,{seed:3,amp:.03}),G.blob(0,1,7.5,7.5,{seed:4,amp:.08})),{color:'#8bd891',to:'#62b56e',lift:3,thick:1.5,rough:.3,res:2,seed:166});
 const delay=i=>Math.hypot(X4(i),Y4(i)*1.6)/600*.62;
 // they change where they are, mixed across the sheet; then like joins like, so half can be seen as half: 103, 57, 40, column by column
 const byX=a=>a.slice().sort((p,q)=>p%20-q%20||p-q),slot=k=>{const c=Math.floor(k/10),r=k%10;return[(c-9.5)*48.6,(r-4.5)*47.4]},srt=al;
 const move=(q,k,i)=>{const[x,y]=slot(k),d=srt+.02+Math.floor(k/10)*.014+(k%10)*.008,far=Math.hypot(x-X4(i),y-Y4(i));if(far>2)q.to(d,{x,y},.56,'io').to(d,{s:1.22},.26,'out').to(d+.3,{s:1},.3,'back')};
 byX(better).forEach((i,j)=>{const q=inst(smallP,{x:X4(i),y:Y4(i)});C4.add(q);q.from(hf+.2+delay(i),{s:1.35,a:0},.4,'out');move(q,160+j,i)});
 byX(worse).forEach((i,k)=>{const q=inst(burstP[k%6],{x:X4(i),y:Y4(i),rot:k*47%90});C4.add(q);q.from(hf+delay(i),{s:.3},.5,'spring');move(q,k,i);const p=wo+.12+Math.floor(k/10)*.012;q.to(p,{s:1.2},.12,'out').to(p+.12,{s:1},.4,'spring')});
 S.sfx(hf,'tear',.8).sfx(srt,'whoosh',.5).sfx(srt+.6,'thud',.5);
 const n200=S.group({z:22,x:92,y:1204});n200.add(S.text('200',{size:142,align:'left',color:'steel',px:0}),S.text('lesions',{x:292,y:8,size:56,align:'left',color:'enamel',weight:600}));n200.from(cl4-.25,{s:.6,a:0,y:'+=40'},.45,'back').exit(hf-.04,{a:0,y:'-=40'},.16);S.sfx(cl4-.25,'pop',.4);
 const n4=S.group({z:22,x:92,y:1240});n4.add(S.text('51.5%',{size:142,align:'left',color:'#ff7a7c',px:0}));n4.from(hf+.1,{s:.6,a:0,y:'+=40'},.5,'back').to(wo+.1,{s:1.06},.13,'out').to(wo+.23,{s:1},.4,'spring');
 const l4=S.text('scored worse\nafter 4+ years',{x:542,y:1242,size:50,align:'left',color:'enamel',weight:600,lh:1.1,z:22}).from(at('b4','lesions')+.05,{a:0,x:'+=50'},.45,'soft');
 // the same 200 as one bar under the sheet, to scale
 const leg=[[103,'103 worse','#ee5f62','#ff9a9b'],[57,'57 no change','#c9d3de','#d6dee8'],[40,'40 better','#7fd489','#9be5a2']].map(([n,s,c,k],i,q)=>{const x0=54+972*q.slice(0,i).reduce((a,v)=>a+v[0],0)/200,w=972*n/200,g=S.group({z:22}),b=S.paper(G.rrect(x0+2,1110,w-4,13,6),{color:c,lift:6,thick:2,rough:.3,dir:'right',seed:155+i}),l=S.text(s,{x:x0+w/2,y:1152,size:37,color:k,weight:700});g.add(b,l);const u=srt+.42+i*.12;b.from(u,{wipe:0},.4,'out');l.from(u+.1,{a:0,y:'+=22'},.35,'soft');return g});

 // ---------- b5: two films ----------
 const FW=432,FH=560,FS=.655,FY=-60,cl=s=>s.map(p=>p.map(([x,y])=>[x*FS,y*FS+FY]).filter(q=>q[1]>-FH/2+1)),fr=(a,k=1)=>{const p=rim(a,k);return[p[0]*FS,p[1]*FS+FY]};
 const mesh=(seed)=>{const r=rng(seed),L=[...Array(240)].map(()=>[(r()-.5)*FW,(r()-.5)*FH,r()*3.1,8+r()*20,r()]);return c=>{c.lineCap='round';for(const[x,y,a,l,k]of L){c.strokeStyle=k>.45?`rgba(206,220,238,${.10+k*.13})`:'rgba(20,28,48,.20)';c.lineWidth=2+k*3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*.5+4,y+Math.sin(a)*l*.5-4,x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}}};
 const film=(k,x)=>{const g=S.group({x,y:930,z:12}),h=S.group({x,y:930,z:32}),les=G.tf(hole(k),{s:FS,y:FY});g.add(S.paper(G.rrect(-FW/2-8,-FH/2-8,FW+16,FH+16,20),{color:'#76879f',to:'#56677f',lift:0,thick:0,rim:0,shadow:0,seed:171,paint:mesh(17)}),
   S.paper(G.offset(les,13),{color:'#46566f',lift:0,thick:0,rim:0,shadow:0,rough:3,seed:172}),S.paper(G.offset(les,3),{color:'#1d2740',to:'#141b2e',lift:0,thick:0,rim:-.6,shadow:0,rough:3,seed:173,paint:c=>{const q=c.createRadialGradient(0,FY+70*k,10,0,FY+70*k,190*k);q.addColorStop(0,'#0a0f1d');q.addColorStop(1,'rgba(10,15,29,0)');c.fillStyle=q;c.fillRect(-300,-300,600,600)}}),
   
  );h.add(S.paper(cl(PDL),{color:'#26324b',lift:0,thick:0,rim:0,shadow:0,seed:174}),S.paper(cl(ROOT),{color:'#c6d2e0',to:'#a9b8cb',lift:4,thick:2,seed:175}),S.paper(cl(GP).map(p=>p.map(([X,Y])=>[X*1.12,Y])),{color:'#ffffff',to:'#eef1f4',lift:2,thick:1,seed:176}));
  g.add(S.paper(G.add(G.rrect(-FW/2-24,-FH/2-24,FW+48,FH+48,34),G.rrect(-FW/2,-FH/2,FW,FH,16)),{color:'cream',to:'#e2d6bd',lift:18,thick:5,rough:.5,seed:177,paint:c=>{c.fillStyle='rgba(90,74,48,.35)';c.beginPath();c.arc(FW/2+1,-FH/2-4,7,0,7);c.fill()}}));const o={add:q=>g.add(q)};for(const m of['from','to','set','exit'])o[m]=(...a)=>{g[m](...a);h[m](...a);return o};return o};
 const chk=at('b5','check')-.05,dir=at('b5','direction')-.05,tod=at('b5',"today's")-.05,bes=at('b5','beside')-.05,trd=Math.max(Math.min(at('b5','from')-.25,at('b5','treatment')-.62),bes+.44),t6=B.b6.t0;
 const[dx,dy]=slot(175),tv=t5-.14;
 C4.to(tv,{s:9,x:540-dx*9,y:930-dy*9},.62,'in').to(tv+.3,{a:0},.3,'lin').hide(tv+.62);[n4,l4,...leg].forEach(n=>n.exit(tv,{a:0,y:'+=40'},.22));S.sfx(tv,'whoosh',.7);
 const f2=film(.66,540);f2.set(-1,{s:1.13,y:948}).from(tv+.34,{s:.12,a:0},.5,'soft').to(tod-.1,{x:792,y:930,s:1},.65,'io');
 const fl=film(1,288);const lf=Math.min(bes-.3,at('b5','film')+.1);fl.from(lf,{x:-420,rot:-10},.6,'soft');S.sfx(tod-.05,'slide',.6).sfx(lf+.1,'slide',.7);
 // which way? the arrows flip out and in until there is something to compare with
 const arr=[-8,58,122,188].map((a,i)=>{const p=fr(a,.70),c0=[0,FY+48],ang=Math.atan2(p[1]-c0[1],p[0])*180/Math.PI,q=S.paper(G.tf(G.svg(D.arrow),{s:.25,sy:.28}),{x:p[0],y:p[1],rot:ang,color:'#fff6df',to:'#eadfc4',edge:'#1b2237',lift:10,thick:3,px:0,py:0,seed:181+i});f2.add(q);q.from(chk+.05+i*.05,{s:0},.35,'back');for(let n=1,u=dir;u<trd-.5;n++,u+=.62)q.to(u,{rot:ang+180*n},.34,'back');
  const pp=fr(a,.84);q.to(trd-.2,{s:0},.18,'in').hide(trd);const g=S.paper(G.tf(G.svg(D.arrow),{s:.2,sy:.26}),{x:pp[0],y:pp[1],rot:ang+180,color:'#7fd489',to:'#53ad62',edge:'#1f4f2a',lift:8,thick:3,px:0,py:0,seed:185+i});f2.add(g);g.from(trd+.55+i*.05,{s:0,x:pp[0]*1.2},.45,'back');return q});
 S.sfx(chk+.1,'pop',.4).sfx(dir,'tick',.5).sfx(dir+.62,'tick',.4);
 // the line leaves the first film and lands on the second
 const gF=S.paper(G.tf(G.add(G.offset(R0,11),G.offset(R0,-6)),{s:FS}),{...goldO,x:288,y:930+FY,z:30,px:0,py:0,seed:187,lift:8});gF.from(bes+.12,{a:0,s:1.25},.32,'back');
 gF.to(trd,{lift:34,rot:-5,s:1.07,y:'-=36'},.22,'out').to(trd+.12,{x:792},.44,'io').to(trd+.42,{lift:8,rot:0,s:1,y:930+FY},.28,'bounce');S.sfx(trd,'whoosh',.5).sfx(trd+.55,'tap',.7);
 const tagD=S.tag('Treatment day',{x:288,y:1262,color:'gold',size:42,z:40}).from(bes+.08,{a:0,y:'+=40',rot:6},.45,'back'),tag1=(q=>{q.o.z=40;q.k.z=[{t:-1e9,d:0,a:40,b:40,e:E.lin}];return q})(yearTag('1 year',540,1262)).from(tv+.7,{a:0,y:'+=40',rot:-6},.45,'back');tag1.set(-1,{y:1284}).to(tod-.1,{x:792,y:1262},.65,'io').to(tod+.55,{s:1.12},.14,'out').to(tod+.69,{s:1},.3,'spring');

 // ---------- b6: 43 that had shrunk ----------
 const u6=Math.min(Math.max(t6+.02,trd+1.95),t6+.4);fl.exit(u6,{x:-520,rot:-12},.5,'in');f2.exit(u6,{x:1600,rot:12},.5,'in');gF.exit(u6,{x:1600,rot:12},.5,'in');tagD.exit(u6,{x:-420,a:0},.4,'in');tag1.exit(u6,{x:1500,a:0},.4,'in');S.sfx(u6,'whoosh',.6);
 // a ring of bone with 43 lesions in it, 25 outside and 18 inside; the scan turns round it the way the scanner turns round a patient
 const C6=S.group({x:540,y:966,z:16,px:0,py:0}),onEll=(rx,ry,n,off)=>{const N=720,p=[...Array(N+1)].map((_,i)=>{const a=(i/N*360-90)*Math.PI/180;return[rx*Math.cos(a),ry*Math.sin(a)]}),L=[0];for(let i=1;i<=N;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return[...Array(n)].map((_,k)=>{const d=L[N]*(k+off)/n;let j=1;while(L[j]<d)j++;return[p[j][0],p[j][1],j/N]})},c6=[...onEll(446,297,25,.5),...onEll(341,193,18,.5)],ODD=9;
 const oval=(rx,ry)=>[[...Array(160)].map((_,i)=>{const a=i/160*2*Math.PI,c=Math.cos(a),q=Math.sin(a),n=2.25;return[rx*Math.sign(c)*Math.pow(Math.abs(c),2/n),ry*Math.sign(q)*Math.pow(Math.abs(q),2/n)]})];
 C6.add(S.paper(G.add(oval(502,352),oval(287,139)),{color:'#cfa468',to:'#b5874d',lift:26,thick:7,rough:1.4,res:1,seed:191,paint:c=>{spongy(560,-500,500,-350,350,19,12,'#94683a','#e9c88f')(c);c.strokeStyle='rgba(247,228,186,.75)';c.lineWidth=16;tr(c,oval(496,346));c.stroke();tr(c,oval(293,145));c.stroke()}}));
 const bl=k=>G.blob(0,0,39*k,37*k,{seed:14,amp:.06}),holeP=ghost(bl(1),{color:'#7a3328',to:'#4a1d17',lift:0,thick:0,rim:-1.4,shadow:0,rough:.6,res:1.6,seed:192,paint:c=>{for(const[k,q]of[[.68,'#431b15'],[.4,'#220d0b']]){c.fillStyle=q;tr(c,bl(k));c.fill()}}}),
  coreP=ghost(bl(.66),{color:'#5a261e',lift:0,thick:0,rim:0,shadow:0,rough:.6,res:1.6,seed:193,paint:c=>{for(const[k,q]of[[.46,'#36140f'],[.27,'#1d0b09']]){c.fillStyle=q;tr(c,bl(k));c.fill()}}}),
  goldP=ghost(G.add(bl(1.1),bl(.93)),{...goldO,lift:5,thick:2.5,rough:.3,res:1.6,seed:194}),bandP=flex(m=>G.add(bl(1.03),bl(lerp(1.02,.64,m))),{color:'#f7ebcf',to:'#ead7ad',lift:4,thick:2,rough:.4,res:1.6,seed:195,steps:14,keep:16}),
  okP=ghost(G.add(bl(.95),bl(.64)),{color:'#8bdc92',to:'#5cb86b',lift:4,thick:2,rough:.4,res:1.6,seed:196}),offP=ghost(G.add(bl(.95),bl(.64)),{color:'#aab6c4',to:'#8896a8',lift:4,thick:2,rough:.4,res:1.6,seed:197});
 S.nodes.splice(S.nodes.indexOf(bandP),1);
 const shr=at('b6','shrunk')-.05,sti=at('b6','still')-.05,sma=at('b6','smaller')-.05,fo=at('b6','four')-.05,wv=Math.max(.9,fo-sti);
 const cb0=Math.max(at('b6','cbct')-.05,u6+.62),cd0=Math.max(1.2,at('b6','every')-cb0),passed=u=>cb0+cd0*Math.acos(1-2*clamp(u))/Math.PI;
 c6.forEach(([x,y,u],i)=>{const rot=(i*67)%360,te=passed(u),h=inst(holeP,{x,y,rot}),b=inst(bandP,{x,y,rot}),o=inst(i===ODD?offP:okP,{x,y,rot}),g=inst(goldP,{x,y,rot});C6.add(h,b,o,g);
  h.from(te,{s:0},.35,'back');g.from(te+.06,{s:1.8,a:0},.35,'out');const les=at('b6','lesion')-.05+u*.25;for(const q of[h,g])q.to(les,{s:1.13},.12,'out').to(les+.12,{s:1},.3,'spring');
  b.show(shr).to(shr+u*.12,{m:1},.6,'io');const v=sti+u*wv*.8;o.from(v,{a:0},.18,'lin');if(i!==ODD){for(const q of[h,b,o,g])q.to(v,{s:1.2},.13,'out').to(v+.13,{s:1},.32,'spring')}else for(const q of[h,b,o,g])for(let k=0;k<4;k++)q.to(v+k*.08,{x:x+(k===3?0:k%2?5:-5)},.08,'sine')});
 C6.from(u6+.12,{y:'+=900',rot:3},.7,'soft');S.sfx(shr,'slide',.6).sfx(sti,'tick',.4).sfx(sti+wv*.35,'tick',.4).sfx(sti+wv*.7,'tick',.4);
 // the scan: a beam turns once round the ring and each lesion shows up as it passes; the count runs with it
 C6.add(S.dyn((c,t)=>{const p=(t-cb0)/cd0;if(p<=0||p>=1)return;const a=(E.sine(p)*360-90)*Math.PI/180,f=Math.min(1,p*10,(1-p)*8);c.save();tr(c,G.add(oval(502,352),oval(287,139)));c.clip('evenodd');for(let i=0;i<22;i++){c.globalAlpha=f*.62*Math.pow(1-i/22,1.8);c.fillStyle=i?'#a9d2ff':'#eef7ff';c.beginPath();c.moveTo(0,0);c.arc(0,0,640,a-(i+1.1)*.034,a-i*.034);c.closePath();c.fill()}c.globalAlpha=f;c.strokeStyle='#ffffff';c.lineWidth=7;c.beginPath();c.moveTo(0,0);c.lineTo(640*Math.cos(a),640*Math.sin(a));c.stroke();c.restore()},{t0:cb0,t1:cb0+cd0}));S.sfx(cb0,'slide',.5);for(let k=1;k<5;k++)S.sfx(cb0+cd0*k/5,'tick',.3);
 const n43=S.counter({x:0,y:0,size:190,color:'enamel',from:0}),l43=S.text('already smaller\nat 1 year',{x:0,y:62,size:46,color:'enamel',weight:600,lh:1.12});C6.add(n43,l43);
 n43.from(cb0,{a:0,s:.6},.3,'back');c6.map(q=>passed(q[2])).sort((p,q)=>p-q).forEach((t,k)=>n43.set(t,{v:k+1}));n43.to(shr+.05,{y:-46,s:.8},.4,'back').exit(sma-.12,{a:0,s:.5},.16);l43.from(shr+.2,{a:0,y:'+=40'},.45,'soft').exit(sma-.12,{a:0,y:'+=30'},.16);
 const n6=S.text('42 of 43',{x:0,y:-46,size:122,color:'#8fdf97'}),l6=S.text('still smaller\nat 4 years',{x:0,y:62,size:46,color:'enamel',weight:600,lh:1.12});C6.add(n6,l6);n6.from(sma,{a:0,s:.5},.5,'back');l6.from(sma+.2,{a:0,y:'+=40'},.45,'soft');S.sfx(sma,'pop',.6);

 // ---------- b7: not a guarantee ----------
 const sm=at('b7','small')-.12,fa=at('b7','fail')-.05,st7=at('b7','some')-.05,t8=B.b8.t0;
 ring.forEach((q,j)=>q.set(sm-.3,{s:1,a:j<2?1:0}));F.set(sm-.3,{s:.66});J.set(sm-.3,{a:1});U.set(sm-.3,{a:0,s:.66});H.set(sm-.28,{x:540,y:885,s:1.3,a:0,rot:0}).to(sm,{a:1},.22,'lin').to(sm,{s:1},.7,'soft');
 C6.to(sm,{s:.25,x:262,y:1080,rot:-13},.62,'io').to(sm+.66,{y:'+=720',x:'-=110',rot:-58},.6,'in').hide(sm+1.3);S.sfx(sm,'whoosh',.6).sfx(sm+.7,'drop',.6);
 S.cam.to(st7-.15,{s:1.3,y:128},Math.max(.8,fa-st7+.1),'io');
 // the new bone splits at the bottom and slides back out
 const crk=K.crack(S,[[6,352*.66],[-9,262],[12,300],[-2,346]],{w:15,glow:false});J.add(crk);{const k=J.kids.pop();J.kids.splice(J.kids.indexOf(U)-4,0,k)}
 crk.open(st7+.05,Math.max(.25,fa-st7-.1),'in');crk.show(st7).hide(fa-.02);
 const swap=fa-.02;ring[0].set(swap,{a:0});ring[1].set(swap,{a:0});halves.forEach((h,i)=>{const d=i?1:-1;h.t0=swap;h.t1=fa+.8;h.to(swap,{x:d*16,rot:-d*3},.16,'out').to(fa+.16,{s:1.62,x:d*14,rot:-d*9},.62,'io')});
 F.to(fa+.1,{s:1},.66,'io');S.sfx(fa,'tear',.8);

 // ---------- b8: uncertain ----------
 const same=at('b8','same')-.05,smr=at('b8','smaller')-.05,unc=at('b8','uncertain')-.05,eu=at('b8','2006')-.1,gl=at('b8','guideline')-.05,fol=at('b8','follow')-.05,t9=B.b9.t0;
 S.cam.to(t8-.2,{s:1.12,x:0,y:60},.7,'io');glint(same,1.0);gold.to(same,{s:1.035},.2,'out').to(same+.2,{s:1},.45,'spring');S.sfx(same,'tick',.6);
 S.cam.to(eu-.5,{s:1,x:0,y:0},.9,'io');
 close(smr,0,1,.83,.42,'out');close(smr+.3,1,.83,.7,.5,'out');S.sfx(smr,'slide',.6);
 // the edge hovers and a question mark sits in the dark
 F.to(unc,{s:.78},.45,'sine').to(unc+.45,{s:.7},.5,'sine');ring[1].to(unc,{s:M(1,.78)},.45,'sine').to(unc+.45,{s:M(1,.7)},.5,'sine');
 const qm=S.text('?',{size:158,x:2,y:98,color:'#fff3d6',lift:9,thick:4,seed:201});J.add(qm);qm.from(unc,{s:.2,rot:-30,a:0},.45,'back').sway({rot:5,period:2.2}).exit(Math.max(unc+.85,eu),{s:.3,a:0},.25);S.sfx(unc,'pop',.5);
 H.to(eu,{x:384,y:872,s:.88},.8,'io');
 // the guideline: a booklet slides in, opens, and its four years are filled in one by one
 const slotY=i=>-248+i*165.5,tcs=[fol,at('b8','for')-.05,at('b8','least')-.05,at('b8','four')-.05],bk=S.group({x:905,y:966,order:191});
 const page=S.paper(G.rrect(-122,-348,244,696,16),{color:'#f3ead3',to:'#dccfae',lift:22,thick:7,seed:210,paint:q=>{q.strokeStyle='rgba(42,84,160,.55)';q.lineWidth=4;q.setLineDash([13,10]);for(let i=0;i<4;i++){q.beginPath();q.roundRect(-98,slotY(i)-68,196,136,16);q.stroke()}q.setLineDash([])}});
 const cover=S.paper(G.rrect(-122,-348,244,696,16),{color:'#2a54a0',to:'#1b3266',lift:12,thick:4,px:-122,py:0,seed:211,paint:q=>{q.fillStyle='rgba(8,18,46,.45)';q.fillRect(-122,-348,26,696);q.fillStyle=PAL.gold;q.fillRect(-66,8,160,7);q.fillStyle=PAL.enamel;q.textAlign='center';q.textBaseline='alphabetic';q.font=font(92,800);q.fillText('ESE',14,-24);q.font=font(62,700);q.fillText('2006',14,86)}});
 bk.add(page,cover);bk.from(eu+.02,{x:'+=360',rot:16},.62,'back').to(gl+.4,{rot:1.2},.14,'out').to(gl+.54,{rot:0},.35,'spring');S.sfx(eu+.05,'slide',.6);cover.to(gl,{flip:88},.46,'in').hide(gl+.46);S.sfx(gl+.05,'flip',.7);
 const cards=[1,2,3,4].map((n,i)=>{const c=S.paper(G.rrect(-102,-71,204,142,20),{x:0,y:slotY(i),color:'cream',to:'#e8dcc0',lift:14,thick:5,px:0,py:0,seed:215+i,paint:q=>{q.fillStyle=i===3?PAL.yellow:PAL.blue;q.fillRect(-110,-80,220,54);q.textAlign='center';q.textBaseline='alphabetic';q.fillStyle=i===3?PAL.night:PAL.enamel;q.font=font(36,700);q.fillText('year',0,-40);q.fillStyle=PAL.navy;q.font=font(86,700);q.fillText(String(n),0,53)}});bk.add(c);
  c.from(tcs[i],{fold:-88,y:'-=70',s:1.2},.36,'back');S.sfx(tcs[i],'flip',.55);return c});
 bk.exit(t9-.2,{x:'+=420',rot:14},.42,'in');
 // each year a film frame clicks over the same lesion
 const flash=S.dyn((c,t)=>{const u=tcs.filter(q=>t>=q).pop();if(u===undefined)return;const p=(t-u)/.4;if(p>=1)return;c.globalAlpha=.6*(1-p)*(1-p);c.fillStyle='#e6f1ff';c.fillRect(-302,-197,604,604)},{t0:fol-.02,t1:t9}),fr8=S.paper(G.add(G.rrect(-326,-221,652,652,32),G.rrect(-300,-195,600,600,16)),{color:'cream',to:'#e2d6bd',lift:16,thick:5,rough:.5,seed:219,px:0,py:105});H.add(flash,fr8);
 fr8.from(gl+.3,{s:1.4,a:0,rot:9},.45,'back');tcs.forEach(u=>{fr8.to(u,{s:.975},.07,'out').to(u+.07,{s:1},.24,'spring');gold.to(u,{s:1.02},.07,'out').to(u+.07,{s:1},.2,'spring')});fr8.exit(t9-.22,{s:1.3,a:0},.3,'in');S.sfx(gl+.4,'tap',.5);

 // ---------- b9: when to step in ----------
 const gr=at('b9','growing')-.06,pa=at('b9','painful')-.05,dr=at('b9','draining')-.08,inv=at('b9','investigate')-.1,rtx=at('b9','retreatment')-.12,t10=B.b10.t0;
 H.to(t9-.2,{x:606,y:858,s:.98},.6,'io');
 U.set(gr,{s:.66,a:1}).to(gr,{s:1},.55,'back');S.sfx(gr,'tear',1);
 const snap=gr+.16;gold.t1=1e9;gold.set(snap,{a:0});pins.forEach((q,i)=>{const p=rim([24,68,118,158,204][i]);q.to(snap+i*.03,{x:p[0]*1.35},.6,'out').to(snap+i*.03,{y:p[1]-60},.2,'out').to(snap+.2+i*.03,{y:p[1]+240},.4,'in').to(snap+.42+i*.03,{a:0},.18,'lin')});
 gA.t0=snap;gA.to(snap,{rot:5.5,s:1.05,y:'+=8'},.7,'spring');gB.t0=snap;gB.to(snap,{rot:-20,x:'+=10',y:'-=14'},.7,'spring');S.sfx(snap,'snip',.8);
 ring.forEach(q=>q.set(gr+.3,{a:0}));F.to(gr+.3,{s:1},.05);
 // pain: a jagged ring that throbs twice
 const jag=S.paper(G.add(G.tf(G.star(0,0,376,428,26),{y:96,sy:.88}),G.tf(G.star(0,0,350,392,26),{y:96,sy:.88})),{color:'#ffb04f',to:'#f08a34',lift:10,thick:3,rough:1,px:0,py:96,seed:221,res:1});J.add(jag);
 jag.from(pa,{s:.8,a:0},.22,'out').to(pa+.22,{s:.94},.2,'sine').to(pa+.42,{s:1.05},.2,'out').to(pa+.62,{s:.98},.25,'sine');jag.exit(Math.max(pa+.8,dr-.05),{a:0,s:1.12},.3);
 U.to(pa,{s:1.07},.2,'out').to(pa+.2,{s:1},.22,'sine').to(pa+.42,{s:1.07},.2,'out').to(pa+.62,{s:1},.3,'sine');S.sfx(pa,'thud',.7).sfx(pa+.42,'thud',.6);
 // drainage through the facial plate
 tract.forEach((q,i)=>q.to(dr+i*.06,{reveal:1},.45,'io'));bump.t0=dr+.36;bump.set(-1,{s:0}).to(dr+.36,{s:1},.5,'spring');S.sfx(dr,'slide',.6).sfx(dr+.4,'pop',.5);
 drips.forEach((q,i)=>{const u=dr+.75+i*.75;q.t0=u;q.set(-1,{s:.2}).to(u,{s:1},.3,'out').to(u+.3,{y:'+=300',a:.9},.8,'in');q.t1=u+1.1;S.sfx(u+.35,'drop',.3)});
 // the glass is real: it redraws the tooth under it, larger, so it can travel from the broken line to the root tip
 const LZ=1.5,LR=168,lens=S.group({x:606+250,y:858+6,order:40}),glass=S.dyn((c,t,n)=>{const X=lens.get('x',t),Y=lens.get('y',t),M=n._scr.slice();c.save();c.beginPath();c.arc(0,0,LR+4,0,7);c.clip();c.fillStyle='#2a2c38';c.fill();S._node(c,H,t,[LZ,0,0,LZ,X*(1-LZ),Y*(1-LZ)],1,0);c.setTransform(...M);c.globalAlpha=1;
   const g=c.createRadialGradient(-50,-60,30,0,0,LR+10);g.addColorStop(0,'rgba(255,255,255,.20)');g.addColorStop(.55,'rgba(255,255,255,.02)');g.addColorStop(1,'rgba(10,20,50,.42)');c.fillStyle=g;c.fillRect(-220,-220,440,440);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=9;c.lineCap='round';c.beginPath();c.arc(0,0,LR-24,2.55,3.4);c.stroke();c.restore()});
 const mg=K.magnifier(S,{x:0,y:0,r:LR,rot:-40});for(const q of[mg.parts.handle,mg.parts.ring])q.o.sh=.7;lens.add(glass,mg);
 const con=Math.max(at('b9','and')-.1,inv+.5);lens.from(inv,{x:'+=460',y:'+=420'},.62,'soft').to(con,{x:606,y:806},.62,'io');S.sfx(inv,'whoosh',.6).sfx(con+.1,'slide',.4);
 // retreatment, this time with a reason: the file goes down as the filling comes out
 const f3=K.file(S,{x:0,y:-98,s:.9,rot:0});T.add(f3);f3.from(rtx-.35,{y:-820},.95,'io');gp.to(rtx-.2,{wipe:.1},.8,'io');plug.set(inv,{a:0});for(let i=0;i<5;i++)f3.to(rtx+.62+i*.13,{rot:i%2?1.1:-1.1},.13,'sine');S.sfx(rtx,'slide',.6);

 // ---------- b10: give bone time ----------
 const oth=at('b10','otherwise')-.06,hol=at('b10','hold')-.05,rec=at('b10','recalls')-.1,bn=at('b10','bone')-.08,ys=at('b10','years')-.08,fi=at('b10','fill')-.08;
 lens.exit(oth-.04,{x:'+=620',y:'+=420'},.5,'in');f3.to(oth+.1,{y:-1500},.72,'in').hide(oth+.83);gp.to(oth+.25,{wipe:1},.5,'io');S.sfx(oth,'slide',.6);
 // step back to the whole tooth: the file lifts out, the tooth is closed again and left alone
 H.to(oth,{x:540,y:1112,s:.505},.72,'io').to(rec+.05,{x:540,y:885,s:1},.95,'io');S.sfx(rec+.1,'whoosh',.45);
 plug.set(hol-.02,{x:30,y:-330,rot:16,a:1}).to(hol,{x:0,y:0,rot:0},.46,'bounce');S.sfx(hol+.17,'thud',.7);
 const heal=oth+.18;tract.forEach(q=>q.to(heal,{reveal:0},.5,'io'));bump.to(heal,{s:0},.35,'in').hide(heal+.4);
 U.to(heal,{s:.7},.6,'io').to(heal+.35,{a:0},.3,'lin').hide(heal+.66);
 const join=heal+.42;gA.to(heal,{rot:0,s:1,y:0},.45,'io').hide(join+.06);gB.to(heal,{rot:0,x:0,y:0},.45,'io').hide(join+.06);gold.set(join+.04,{a:1});pins.forEach((q,i)=>{const p=rim([24,68,118,158,204][i]);q.set(join,{x:p[0],y:p[1],rot:0,a:1,s:0}).to(join+i*.05,{s:1},.35,'back')});S.sfx(join,'tick',.7);glint(join+.05,.9);
 close(Math.max(hol,heal+.5),0,1,.83,.6,'io');close(Math.max(hol,heal+.5)+.45,1,.83,.66,.6,'io');S.sfx(hol+.1,'slide',.5);
 // recall tag turns over as each ring comes in
 const steps=[[rec,null],[bn,2,.66,.46,.8],[ys,3,.46,.30,.9],[fi,4,.30,.17,1.25]],lb=S.group(),tx=-318,ty=-172;H.add(lb);lb.show(rec);
 lb.add(S.dyn((c,t)=>{const p=E.out(clamp((t-rec-.12)/.35));if(p<=0)return;const[X,Y]=rim(196,kNow(t)),sx=tx+44,sy=ty+30;c.lineCap='round';for(const[w,s]of[[10,'rgba(40,22,10,.55)'],[5.5,'#141b2c']]){c.lineWidth=w;c.strokeStyle=s;c.beginPath();c.moveTo(sx,sy);c.lineTo(lerp(sx,X,p),lerp(sy,Y,p));c.stroke()}if(p>=1){c.fillStyle='#141b2c';c.beginPath();c.arc(X,Y,11,0,7);c.fill()}}));
 ['1 year','2 years','3 years','4 years'].forEach((s,i)=>{const q=yearTag(s,tx,ty);lb.add(q);const u=steps[i][0];if(!i)q.from(u,{rot:-26,a:0,y:'-=60'},.75,'spring');else q.show(u+.12).set(-1,{fold:-88}).to(u+.12,{fold:0},.24,'back');if(i<3){const v=steps[i+1][0];q.to(v,{fold:88},.12,'in');q.t1=v+.12}q.sway({rot:1.4,period:3.8})});
 S.sfx(rec,'tap',.6);
 steps.slice(1).forEach(([u,j,a,b,d],i,q)=>{close(u,j,a,b,Math.min(d,q[i+1]?q[i+1][0]-u-.03:9),'io');S.sfx(u,'slide',.55)});
 S.cam.to(rec,{s:1.07,y:28},Math.max(2,S.dur-rec-.4),'sine');
};
