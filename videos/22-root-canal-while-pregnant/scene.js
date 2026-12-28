// 22 Root canal while pregnant. Hero: a belly of nested paper layers that is also a 40-week dial, with a molar that rides its rim.
// Local coordinates of the belly: 0,0 is the centre of the dial; week w sits at (w-20)*4.5 degrees from straight up.
module.exports=(S,T)=>{
 const {K,G,D,E,PAL,mix,lerp,clamp,rng,font,measure}=T,B=S.B,at=(b,w,n)=>S.at(b,w,n),RAD=Math.PI/180;
 S.world('house',{gx:820,gy:470});S.dust({n:11});
 S.headline('b1',{sub:"It doesn't have to wait"});

 // ---------- geometry ----------
 const CX=540,CY=1312,R1=492,R0=436,YB=430,W14=-27,W28=36; // trimester cuts at weeks 14 and 28
 const deg=w=>(w-20)*4.5,pol=(a,r)=>[r*Math.sin(a*RAD),-r*Math.cos(a*RAD)];
 const arch=R=>a=>{const s=Math.abs(Math.sin(a*RAD)),c=-Math.cos(a*RAD);return c<=0?R:Math.min(R/Math.max(s,1e-6),YB/c)};
 const ell=(cy,rx,ry)=>a=>{const dx=Math.sin(a*RAD),dy=-Math.cos(a*RAD),A=dx*dx/rx/rx+dy*dy/ry/ry,b=-2*dy*cy/ry/ry,c=cy*cy/ry/ry-1;return(-b+Math.sqrt(b*b-4*A*c))/(2*A)};
 const sector=(out,inn,a0,a1)=>{const p=[],n=Math.max(2,Math.round(Math.abs(a1-a0)/1.5));for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);p.push(pol(a,out(a)))}for(let i=n;i>=0;i--){const a=lerp(a0,a1,i/n);p.push(pol(a,inn(a)))}return[p]};
 const oval=(cy,rx,ry)=>G.ellipse(0,cy,rx,ry,110);
 const SEC=[[-180,W14-.22],[W14+.22,W28-.22],[W28+.22,180]];
 const pts=(d,o={})=>G.tf(typeof d==='string'?G.svg(d):d,o);
 const fill=(c,s,col)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.fillStyle=PAL[col]||col;c.fill()};
 const line=(c,p,col,w)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=PAL[col]||col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()};
 const print=(c,t,x,y,sz,col,w=700,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot*RAD);c.font=font(sz,w);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=PAL[col]||col;c.fillText(t,0,sz*.36);c.restore()};

 // ---------- the belly ----------
 const rimPaint=(ink,mode)=>c=>{for(let w=0;w<=40;w++){if(mode==='weeks'&&[10,20,30].includes(w))continue;if(mode==='tri'&&[7,21,34].some(q=>Math.abs(q-w)<=1))continue;const a=deg(w),L=w%5?13:22;line(c,[pol(a,R1-5),pol(a,R1-5-L)],ink,w%5?3.4:5)}
  if(mode==='weeks')[10,20,30].forEach(w=>{const a=deg(w),[x,y]=pol(a,R0+27);print(c,String(w),x,y,44,ink,700,a)});
  if(mode==='tri')[['1st',7],['2nd',21],['3rd',34]].forEach(([s,w])=>{const a=deg(w),[x,y]=pol(a,R0+22);print(c,s,x,y,38,ink,700,a)})};
 const dome=S.group({x:CX,y:CY,z:0}),belly=S.group({});dome.add(belly);
 {const g=belly.get.bind(belly);belly.get=(p,t)=>p==='s'?1+.007*Math.sin(t*1.9):g(p,t)}
 const domePt=(x,y,t)=>{const s=dome.get('s',t)*belly.get('s',t);return[dome.get('x',t)+x*s,dome.get('y',t)+y*s]};
 const inn={A:ell(-38,372,338),B:ell(-80,304,238),C:ell(-100,224,156)},P={};
 const ring=(name,out,ins,col,to,z,paint)=>P[name]=SEC.map(([a,b],i)=>S.paper(sector(out,ins,a,b),{color:col,to,z,lift:16,thick:4,rough:.9,paint,res:1,seed:20+i,lit:.25}));
 // fabric print on the outer layer: small paper blossoms
 const bloom=c=>{const r=rng(6);for(let k=0;k<58;k++){const a=-100+k*3.5,R=R0-32+(k%2?17:-17),[x,y]=pol(a,R-Math.max(0,Math.abs(a)-90)*0);c.fillStyle='rgba(222,234,252,.34)';for(let j=0;j<5;j++){const q=(j*72+k*23)*RAD;c.beginPath();c.arc(x+5.4*Math.cos(q),y+5.4*Math.sin(q),3.9,0,7);c.fill()}c.fillStyle='rgba(244,193,78,.75)';c.beginPath();c.arc(x,y,2.8,0,7);c.fill()}};
 ring('shell',arch(R1-10),ell(-100,215,147),'#0f1730','#0f1730',-70);
 ring('C',ell(-80,332,264),inn.C,'#254689','#1f3b76',-46);
 ring('B',ell(-38,400,364),inn.B,'#325cad','#2c539e',-30);
 ring('A',arch(R0+26),inn.A,'#4b80d0','#4274c4',-16,bloom);
 ring('rim',arch(R1),arch(R0),'#f1e6ce','#eadbb9',0,rimPaint('navy','weeks'));
 const sac=S.paper(oval(-100,214,146),{color:'#4a2340',to:'#2a1532',z:-64,lift:2,thick:0,rim:0,rough:.4}),halo=S.glow({x:0,y:-104,r:250,color:'#ffc466',a:.62,z:-63});
 const womb=S.paper(G.add(oval(-100,242,174),oval(-100,203,135)),{color:'#d98494',to:'#b0566a',z:-56,lift:16,thick:5,rough:.8,paint:c=>{for(let k=0;k<96;k++){const a=k/96*6.283,q=(k*7%5)*2;c.strokeStyle=k%2?'rgba(120,40,58,.22)':'rgba(255,214,214,.22)';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo((210+q)*Math.cos(a),-100+(142+q)*Math.sin(a));c.lineTo((232-q)*Math.cos(a+.03),-100+(164-q)*Math.sin(a+.03));c.stroke()}}});

 // ---------- the baby: calm in every beat ----------
 const SK=['#f8dcc0','#e6b48f'],baby=S.group({x:6,y:-99,z:-60,s:.93}),bp={};
 {const skin=(s,o={})=>S.paper(s,{color:SK[0],to:SK[1],lift:5,thick:2,rough:.4,res:2,...o}),dk={color:mix(SK[0],'#b9785a',.32),to:mix(SK[1],'#a8684c',.34)};
  bp.cord=S.paper(G.strip([[10,58],[-40,104],[-106,104],[-158,66],[-178,14],[-212,-16],[-256,-30]],15),{color:'#e8a2a2',to:'#c56f7c',lift:5,thick:2,res:1.6,paint:c=>{for(let i=0;i<72;i++){const x=-262+i*4.2;line(c,[[x,-40],[x+34,130]],'rgba(150,60,80,.28)',2.4)}}});
  bp.legB=skin(G.strip([[96,72],[40,84],[-26,92]],[56,40]),dk);bp.calfB=skin(G.strip([[-28,92],[16,112],[74,112]],[36,24]),dk);
  bp.body=skin('M-58 -46 C-20 -92 58 -108 112 -76 C162 -46 180 18 152 70 C132 106 84 116 48 106 C12 98 -8 84 -16 56 C-26 34 -56 26 -66 4Z');
  bp.leg=skin(G.svg('M122 46 C116 14 80 10 46 24 C16 36 -20 44 -44 58 C-62 68 -60 92 -38 96 C-22 98 -8 92 12 90 C48 90 84 92 104 80 C118 70 124 60 122 46Z'));
  bp.calf=skin(G.svg('M-42 60 C-60 66 -60 92 -40 98 C-16 106 14 118 44 122 C62 126 82 136 96 130 C108 124 104 110 92 106 C76 100 62 100 48 96 C20 88 0 80 -14 68 C-22 60 -32 56 -42 60Z'));
  bp.head=skin('M-32 26 C0 -4 2 -66 -36 -96 C-74 -122 -130 -108 -148 -70 C-156 -54 -154 -42 -152 -34 C-160 -28 -167 -22 -165 -15 C-163 -9 -155 -9 -152 -7 C-158 -2 -158 5 -152 7 C-156 12 -154 19 -148 20 C-148 31 -134 38 -120 36 C-100 36 -80 30 -70 32 C-56 38 -42 36 -32 26Z',{paint:c=>{
    c.fillStyle='rgba(226,104,96,.30)';c.beginPath();c.arc(-122,0,17,0,7);c.fill();
    line(c,G.smooth([[-138,-31],[-131,-24],[-121,-22],[-112,-27]],false)[0],'#7a4636',4.2);line(c,[[-134,-25],[-139,-20]],'#7a4636',3);line(c,[[-126,-21],[-128,-14]],'#7a4636',3);
    line(c,G.smooth([[-151,6],[-144,9],[-136,4]],false)[0],'#a85a4c',3.2)}});
  bp.ear=skin(G.svg('M-66 -34 C-54 -46 -36 -36 -40 -18 C-43 -4 -56 4 -64 -6 C-70 -14 -72 -26 -66 -34Z'),{lift:3,paint:c=>line(c,G.smooth([[-61,-26],[-54,-31],[-47,-24],[-50,-15],[-57,-11]],false)[0],'#b9785a',3)});
  bp.tuft=S.paper(G.svg('M-96 -104 C-84 -126 -58 -124 -54 -110 C-50 -98 -64 -92 -68 -100 C-66 -86 -40 -92 -36 -96 C-52 -112 -76 -116 -96 -104Z'),{color:'#8a5438',to:'#6b3d28',lift:3,thick:1,res:2,rough:.3});
  bp.arm=skin(G.svg('M2 -30 C22 -26 26 0 20 26 C16 44 4 56 -14 56 C-38 56 -62 54 -84 52 C-96 58 -110 54 -112 44 C-114 36 -106 30 -98 30 C-100 22 -92 18 -86 24 C-82 28 -80 32 -72 32 C-54 32 -38 32 -24 30 C-22 12 -28 -36 2 -30Z'),{lift:7});
  baby.add(bp.cord,bp.legB,bp.calfB,bp.body,bp.leg,bp.calf,bp.head,bp.ear,bp.tuft,bp.arm);baby.sway({y:3,rot:1.2,period:4.6});bp.arm.sway({rot:1.6,period:3.4});bp.calf.sway({rot:1.5,period:4.1,phase:.3})}
 // the sling that turns the womb into the light pan of a scale (b3)
 const sling=S.paper(G.add(G.svg('M-178 -78 C-150 22 -80 34 0 34 C80 34 150 22 178 -78 C168 -30 110 6 0 8 C-110 6 -168 -30 -178 -78Z')),{color:'gold',to:'gold2',z:-58,lift:9,thick:3,rough:.5});

 // ---------- the molar: rides a slot between the rim and the first layer ----------
 const TS=.58,rider=S.group({}),tooth=K.tooth(S,{x:0,y:-(470+48*TS),s:TS,pulp:'red'});rider.add(tooth);
 const lesion=(X,r,sd)=>S.paper(G.blob(X,346,r,r*.92,{seed:sd,amp:.1}),{color:'#ff5a55',to:'#b32f36',lift:6,thick:3,rim:.7});
 const les=[lesion(-105,58,3),lesion(117,46,5)];les.forEach((l,i)=>{l.sway({rot:3,period:3.2,phase:i*.4});tooth.add(l);tooth.kids.splice(0,0,tooth.kids.pop())});
 const gutta=S.paper(D.lowerMolarPulp,{color:'orange',to:'#d9742c',lift:0,thick:0,rim:.6,dir:'up'});tooth.add(gutta);gutta.set(-9,{wipe:0});
 // colour bands on the rim
 const track=[[-465,130]];for(let a=-90;a<=90;a+=4.5)track.push(pol(a,465));track.push([465,130]);
 const TL=130*2+Math.PI*465,frac=w=>(130+w/40*Math.PI*465)/TL;
 const goldRim=SEC.map(([a,b],i)=>S.paper(sector(arch(R1),arch(R0),a,b),{color:'#f7c955',to:'#f0b943',lit:.3,lift:8,thick:3,rough:.7,res:1,paint:rimPaint('navy','tri'),along:track,alongW:130,z:2}));
 const band=(w0,w1,col,to)=>{const al=[];for(let a=deg(w0);a<=deg(w1)+.01;a+=4.5)al.push(pol(a,465));return S.paper(sector(arch(R1),arch(R0),deg(w0)+.2,w1>=40?180:deg(w1)-.2),{color:col,to,lift:8,thick:3,rough:.7,res:1,paint:rimPaint('night','weeks'),along:w1>=40?[...al,[465,430]]:al,alongW:130,z:3})};
 const yBand=band(20,30,'#f4c14e','#e9ae35'),rBand=band(30,40,'#e6565b','#cf3f47');

 const reins=S.dyn((c,t)=>{const la=clamp((t-at('b3','linked')-.1)/.35);if(la<=0)return;const k=[0,-236+sling.get('y',t)];for(const d of[-1,1]){const e=[d*176,-78+sling.get('y',t)];cord(c,[lerp(e[0],k[0],E.out(la)),lerp(e[1],k[1],E.out(la))],e,14*d,8,'gold','#fff0c0')}},{z:-61});
 belly.add(...P.shell,sac,halo,reins,baby,sling,womb,...P.C,...P.B,...P.A,rider,...P.rim,...goldRim,yBand,rBand);

 // ---------- thread ----------
 const cord=(c,p0,p1,sag,w,col,hi,vib=0)=>{const dx=p1[0]-p0[0],dy=p1[1]-p0[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,q=(u,k)=>[lerp(p0[0],p1[0],u)+nx*k+vib*nx,lerp(p0[1],p1[1],u)+ny*k+Math.abs(sag)*.35],a=q(.3,sag),b=q(.72,-sag*.8);
  const go=()=>{c.beginPath();c.moveTo(...p0);c.bezierCurveTo(...a,...b,...p1);c.stroke()};c.lineCap='round';
  c.save();c.translate(5,9);c.strokeStyle='rgba(4,8,26,.38)';c.lineWidth=w*1.2;go();c.restore();c.strokeStyle=mix(col,'night',.35);c.lineWidth=w+2;go();c.strokeStyle=PAL[col]||col;c.lineWidth=w-1;go();c.strokeStyle=hi;c.lineWidth=w*.42;c.setLineDash([w*.9,w*1.1]);c.lineCap='butt';go();c.setLineDash([])};

 // =====================================================================================================
 // b1: a tag that says "After birth" drags the tooth toward week 40. It gets cut.
 const b1=B.b1,tSnip=at('b1',"doesn't")-.02,tLand=at('b1','wait')-.06;
 rider.set(-9,{rot:21});
 rider.to(-.2,{rot:18},.5,'spring').to(.34,{rot:12},.22,'out').to(.58,{rot:18.5},.4,'back').to(at('b1','root')-.05,{rot:11},.2,'out').to(at('b1','root')+.17,{rot:19},.24,'sine').to(at('b1','canal')-.05,{rot:9},.2,'out').to(at('b1','canal')+.17,{rot:18},.2,'sine').to(tSnip+.05,{rot:-3},.55,'out').to(tSnip+.6,{rot:1.5},.35,'sine').to(tLand,{rot:0},.5,'spring');
 tooth.to(tLand-.32,{y:'-=26'},.2,'out').to(tLand-.08,{y:'+=26'},.16,'in');
 S.sfx(at('b1','root'),'tap',.4);S.sfx(at('b1','canal'),'tap',.45);S.sfx(tLand,'thud',.5);
 halo.to(at('b1','pregnant')-.05,{s:1.3,a:.95},.45,'out').to(at('b1','pregnant')+.5,{s:1,a:.62},.9,'sine');
 baby.to(at('b1','pregnant')-.05,{s:1,rot:-4},.4,'back').to(at('b1','pregnant')+.5,{s:.93,rot:0},.8,'sine');
 bp.calf.to(at('b1','pregnant')-.05,{rot:9},.3,'back').to(at('b1','pregnant')+.35,{rot:0},.5,'sine');S.sfx(at('b1','pregnant'),'pop',.4);
 const collar=S.paper(G.strip([[-128,-74],[-40,-60],[50,-60],[132,-76]],17),{color:'#d4483f',to:'#a83232',lift:5,thick:2});tooth.add(collar);collar.t1=tSnip+.05;
 const tag=S.group({x:884,y:968,z:24});{const card=S.paper(G.add(G.svg('M-72 -40 L72 -40 L112 0 L112 172 L-112 172 L-112 0Z'),G.ellipse(0,0,14)),{color:'#fbf3df',to:'#ecd9b0',lift:18,thick:5,px:0,py:0,paint:c=>{line(c,[[-98,8],[-66,-26],[66,-26],[98,8],[98,158],[-98,158],[-98,8]],'#d4483f',4);print(c,'After',0,62,68,'navy');print(c,'birth',0,124,68,'navy')}}),eye=S.paper(G.add(G.ellipse(0,0,25),G.ellipse(0,0,13)),{color:'gold',to:'gold2',lift:4,thick:2});tag.add(card,eye)}
 tag.sway({rot:1.6,period:2.2});
 const kick=t=>at('b1',t);tag.to(.34,{rot:6,y:'-=8'},.22,'out').to(.58,{rot:0,y:'+=8'},.4,'back').to(kick('root')-.05,{rot:7,y:'-=10'},.2,'out').to(kick('root')+.17,{rot:-3,y:'+=10'},.24,'sine').to(kick('canal')-.05,{rot:8,y:'-=12'},.2,'out').to(kick('canal')+.17,{rot:0,y:'+=12'},.2,'sine');
 tag.to(tSnip+.02,{x:'+=26',y:'-=46',rot:15},.42,'out').to(tSnip+.44,{y:'+=520'},.75,'in').to(tSnip+.44,{x:'+=70',rot:74},.75,'sine');tag.t1=tSnip+1.25;
 const neck=t=>{const a=rider.get('rot',t)*RAD,s=TS,X=128*s,Y=tooth.get('y',t)-72*s;return domePt(X*Math.cos(a)-Y*Math.sin(a),X*Math.sin(a)+Y*Math.cos(a),t)};
 const eyePt=t=>[tag.get('x',t),tag.get('y',t)-12];
 S.dyn((c,t)=>{const p=neck(t),e=eyePt(t);if(t<tSnip){cord(c,p,e,0,11,'#d4483f','#ffb3a6',2.5*Math.sin(t*46)*(t>at('b1','root')-.05?1:.35))}
  else{const u=clamp((t-tSnip)/.5),m=[lerp(p[0],e[0],.42),lerp(p[1],e[1],.42)],k=E.out(u);
   if(u<1)cord(c,p,[lerp(m[0],p[0]+34,k),lerp(m[1],p[1]+96,k)],22*k,11,'#d4483f','#ffb3a6');cord(c,[e[0]-(1-k)*40-38*k,e[1]-(1-k)*50-58*k],e,26*k,11,'#d4483f','#ffb3a6')}},{z:25}).hide(tSnip+1.2);
 // scissors, pivot at 0,0, blades pointing left
 const sc=S.group({x:958,y:752,z:40,rot:-50,s:.92}),half=k=>{const g=S.group({}),m={sy:k};g.add(S.paper(G.tf(G.svg('M-196 4 C-130 -20 -56 -26 6 -18 L108 40 L94 62 L-8 14 C-70 6 -130 6 -196 4Z'),m),{color:'#e6edf5',to:'#a9b8cb',lift:12,thick:4,px:0,py:0}),S.paper(G.tf(G.add(G.ellipse(140,72,52,42),G.ellipse(140,72,32,23)),m),{color:'gold',to:'gold2',lift:12,thick:5,px:0,py:0}));return g};
 const hA=half(1),hB=half(-1);sc.add(hB,hA,S.paper(G.ellipse(0,0,11),{color:'gold',lift:4}));hA.set(-9,{rot:20});hB.set(-9,{rot:-20});
 sc.from(tSnip-.5,{x:'+=330',y:'-=210'},.42,'out');for(const[h,k]of[[hA,1],[hB,-1]])h.to(tSnip-.06,{rot:-2*k},.1,'in').to(tSnip+.18,{rot:16*k},.25,'out');sc.exit(tSnip+.32,{x:'+=360',y:'-=230'},.42);S.sfx(tSnip-.02,'snip',.9);S.sfx(tSnip+.3,'whoosh',.35);
 S.coverAt=tSnip+.44;S.coverCam={s:1.05,x:2,y:62};

 // =====================================================================================================
 // b2: any trimester. The tooth rides the whole rim; the thirds light behind it.
 const b2=B.b2,tG0=at('b2','urgent')-.1,tG1=at('b2','trimester')+.42,tW=at('b2','waiting')-.05,tC=at('b2','complicate');
 dome.set(-9,{s:1}).to(b2.t0-.05,{s:.87},1.1,'io').to(B.b3.t0-.25,{s:.8},.9,'io');
 rider.to(b2.t0+.02,{rot:deg(4)},tG0-b2.t0-.1,'io');S.sfx(b2.t0+.1,'slide',.45);
 rider.to(tG0,{rot:deg(35.5)},tG1-tG0,'sine');S.sfx(tG0,'whoosh',.5);
 goldRim.forEach(q=>q.set(-9,{reveal:0}).to(tG0-.12,{reveal:frac(4)},.12,'lin').to(tG0,{reveal:frac(35.5)},tG1-tG0,'sine').to(tG1,{reveal:1},.3,'out'));
 ['any','trimester'].forEach(w=>S.sfx(at('b2',w),'tick',.5));
 rider.to(tW+.02,{rot:deg(33.6)},.7,'back');
 les.forEach(l=>l.t0=1e9);les[0].t0=tC-.08;les[0].set(-9,{s:.01}).to(tC-.08,{s:.42},.35,'back').to(tC+.42,{s:1},.6,'spring');les[1].t0=tC+.3;les[1].set(-9,{s:.01}).to(tC+.3,{s:1},.7,'spring');S.sfx(tC-.05,'pop',.7);S.sfx(tC+.42,'pop',.6);
 S.cam.to(tW-.1,{s:1.36,x:228,y:150},1.15,'io');
 const goldOff=B.b3.t0-.1;goldRim.forEach((q,i)=>q.exit(goldOff+i*.06,{a:0},.35));

 // =====================================================================================================
 // b3: two studies tie the x-ray to the baby.
 const b3=B.b3,b4=B.b4,b5=B.b5;
 S.cam.to(b3.t0-.25,{s:1,x:0,y:0},.85,'io');
 rider.to(b3.t0-.2,{rot:deg(47)},.8,'in').to(b3.t0+.55,{a:0},.05,'lin');S.sfx(b3.t0-.1,'slide',.4);
 // the same molar twice: as a radiograph and in the flesh
 const FW=560,FH=430,fs=.5,oy=-22;
 const scene=(xr)=>c=>{const X=q=>xr?q[0]:q[1],U=(d,x)=>pts(d,{x,y:oy,s:fs}),r=rng(9);
  c.save();c.beginPath();c.roundRect(-FW/2+22,-FH/2+22,FW-44,FH-44,20);c.clip();
  c.fillStyle=X(['#0d1220','#20335f']);c.fillRect(-FW,-FH,FW*2,FH*2);
  const crest=[];for(let x=-300;x<=300;x+=10){const u=Math.abs(((x/199+.5)%1+1)%1-.5)*2;crest.push([x,oy+18-18*Math.pow(u,2.2)])}
  fill(c,[[...crest,[300,300],[-300,300]]],X(['#56617a','bone']));
  for(let i=0;i<260;i++){const x=r()*600-300,y=oy+34+r()*230,R=3+r()*7;c.fillStyle=xr?`rgba(${r()>.5?'20,26,42':'150,164,188'},.38)`:(r()>.5?'rgba(176,132,74,.7)':'rgba(150,106,56,.45)');c.beginPath();c.ellipse(x,y,R*1.2,R*.7,r()*3,0,7);c.fill()}
  [[-199,1],[199,1],[0,0]].forEach(([x,n])=>{
   if(!n){fill(c,G.blob(x-105*fs,oy+350*fs,40,36,{seed:3,amp:.1}),X(['#080b14','#e2474b']));fill(c,G.blob(x+117*fs,oy+348*fs,33,30,{seed:5,amp:.1}),X(['#080b14','#d63e44']))}
   fill(c,G.offset(U(D.lowerMolar,x),4),X(['#141a2a','pdl']));fill(c,U(D.lowerMolar,x),X(['#eef3fa','enamel']));
   c.save();c.beginPath();c.rect(-400,oy-44*fs,800,400);c.clip();fill(c,U(D.lowerMolar,x),X(['#a9b6ca','#d9b67c']));c.restore();
   fill(c,U(D.lowerMolarDentin,x),X(['#a9b6ca','dentin']));fill(c,U(D.lowerMolarPulp,x),X(['#3a4358',n?'pulp':'#e23b43']))});
  if(!xr){const g=[];for(let x=-300;x<=300;x+=8){const u=Math.abs(((x/199+.5)%1+1)%1-.5)*2;g.push([x,oy-20-78*Math.pow(u,3.2)])}const lo=[];for(let x=300;x>=-300;x-=8)lo.push([x,oy+19+3*Math.sin(x/40)]);c.save();c.beginPath();c.rect(-400,-300,800,600);c.clip();
   const cut=G.add([[...g,...lo]]);c.beginPath();for(const p of cut){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}for(const x of[-199,0,199]){for(const p of U(D.lowerMolar,x)){p.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath()}}c.fillStyle=PAL.gum;c.globalAlpha=1;c.save();c.clip('evenodd');fill(c,cut,'gum');c.restore();c.restore()}
  if(xr){const g=c.createLinearGradient(-280,-200,280,200);g.addColorStop(0,'rgba(190,214,250,.16)');g.addColorStop(.5,'rgba(190,214,250,0)');c.fillStyle=g;c.fillRect(-300,-300,600,600)}
  c.restore()};
 const sheetF=(xr)=>S.paper(G.rrect(-FW/2,-FH/2,FW,FH,34),{color:xr?'#dfe8f3':'#fbf3df',to:xr?'#b7c6da':'#ecd9b0',lift:22,thick:6,rough:.6,res:1.25,paint:scene(xr),px:0,py:0});
 const film=sheetF(true),real=sheetF(false);film.o.z=0;
 S.nodes=S.nodes.filter(n=>n!==film&&n!==real);
 const fg=S.group({x:540,y:752,z:30,s:.56}),rg=S.group({x:540,y:830,z:28,s:1});fg.add(film);rg.add(real);
 const tF=at('b3','dental')-.1,tLink=at('b3','x-rays')-.05,tLow=at('b3','low')-.08,tBr=at('b3','british')-.1,tPart=at('b3','partly')-.08;
 fg.from(tF,{y:'-=520',rot:26},.75,'back');fg.sway({rot:1.2,period:4});S.sfx(tF,'slide',.6);
 // study cards
 const card=(x,ttl,num,l1,l2,col)=>S.paper(G.rrect(-150,-140,300,280,22),{x,y:752,z:20,color:'cream',to:'#ead9b4',lift:18,thick:5,px:0,py:-140,paint:c=>{c.fillStyle=PAL[col]||col;c.fillRect(-160,-150,320,74);print(c,ttl,0,-108,42,'night');print(c,num,0,-16,112,'navy');print(c,l1,0,64,35,'navy',600);print(c,l2,0,105,35,'blue',600)}});
 const cA=card(193,'Case-control','2.27','odds ratio','CI 1.11 to 4.66','yellow'),cB=card(887,'Cohort','1.9','odds ratio, term','CI 1.0 to 3.4','steel');
 cA.from(at('b3','2004')-.08,{x:'-=420',rot:-20},.7,'back').sway({rot:1,period:4.4});S.sfx(at('b3','2004'),'flip',.6);
 cB.from(tBr,{x:'+=420',rot:20},.7,'back').sway({rot:1,period:4.8,phase:.3});S.sfx(tBr,'flip',.6);
 cA.to(at('b3','linked')-.05,{s:1.07},.18,'out').to(at('b3','linked')+.15,{s:1},.35,'spring');
 // sling and lift
 sling.from(at('b3','linked')-.1,{y:'+=70',a:0},.5,'back');
 const lift=S.group({});baby.to(tLow,{y:'-=17'},.8,'spring');sling.to(tLow,{y:'-=26'},.8,'spring');S.sfx(tLow,'pop',.45);
 const knot=t=>domePt(0,-236+(sling.get('y',t)),t);
 const onG=(g,x,y,t)=>{const s=g.get('s',t),r=g.get('rot',t)*RAD,c=Math.cos(g.kids[0].get('flip',t)*RAD);x*=s*c;y*=s;return[g.get('x',t)+x*Math.cos(r)-y*Math.sin(r),g.get('y',t)+x*Math.sin(r)+y*Math.cos(r)]};
 const tSlack=at('b4','neither')-.05,tCut=b5.t0-.15;reins.t1=tCut+.1;
 const th=S.dyn((c,t)=>{const s=th.get('slack',t),v=th.get('slack2',t),out=E.in(clamp((t-tCut)/.4));c.globalAlpha*=1-out;
  const k=knot(t),sx=dome.get('s',t);
  const p=E.out(clamp((t-tLink)/.32));if(p>0){const f=onG(fg,-46,FH/2-14,t),e=[lerp(f[0],k[0]-3,p),lerp(f[1],k[1],p)],vib=9*Math.exp(-5*Math.max(0,t-tLink-.32))*Math.sin(t*70);cord(c,f,e,s*70,13,'gold','#fff3c8',p>=1&&s<.1?vib:0)}
  const p2=E.io(clamp((t-at('b3','cohort')+.05)/.5));if(p2>0){const g=t<tFlip?fg:rg,f=onG(g,t<tFlip?70:46,FH/2-14,t),e=[lerp(f[0],k[0]+5,p2),lerp(f[1],k[1],p2)];cord(c,f,e,-6-v*52-s*46,8,'steel','#ffffff')}
 },{z:34});
 th.k.slack=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];th.to(tSlack,{slack:1},.7,'spring');th.to(tPart,{slack2:1},.7,'spring');th.t1=tCut+.45;S.sfx(tLink+.28,'tap',.7);S.sfx(tPart,'drop',.4);
 // knot ring where the threads meet
 S.dyn((c,t)=>{const a=clamp((t-at('b3','linked')-.35)/.2)*(1-clamp((t-tCut)/.3));if(a<=0)return;const k=knot(t);c.globalAlpha*=a;c.beginPath();c.arc(k[0],k[1],13,0,7);c.lineWidth=7;c.strokeStyle='rgba(6,10,30,.4)';c.stroke();c.beginPath();c.arc(k[0],k[1]-2,13,0,7);c.strokeStyle=PAL.gold;c.stroke()},{z:35});

 // =====================================================================================================
 // b4: turn the film over. The sore tooth was there all along.
 const tFlip=at('b4','culprit')-.02,tWhat=at('b4','whatever')-.05,tMade=at('b4','made')-.05,tNec=at('b4','necessary')-.05;
 [[cA,-1],[cB,1]].forEach(([c,k])=>{c.to(tSlack,{rot:-7*k},.35,'back');c.exit(at('b4','cause')-.05,{x:'+='+k*440,rot:24*k},.45)});S.sfx(at('b4','cause'),'whoosh',.4);
 const BY=842;fg.to(at('b4','cause')-.05,{s:1,x:540,y:BY},.75,'io');rg.set(-9,{y:BY});
 film.to(tFlip-.18,{flip:-90},.3,'in');film.to(tFlip+.12,{shade:0},0);rg.t0=tFlip+.12;real.set(-9,{flip:90}).to(tFlip+.12,{flip:0},.42,'back');S.sfx(tFlip,'flip',.8);
 const fHide=tFlip+.13,fShow=tMade;film.o.a=1;film.to(fHide,{a:0},.01,'lin').to(fShow,{a:1},.01,'lin');film.set(fShow,{flip:0});
 const sore=[S.glow({x:-52,y:153,r:120,color:'#ff4a44',a:0}),S.glow({x:58,y:152,r:100,color:'#ff4a44',a:0}),S.glow({x:0,y:-72,r:90,color:'#ff4a44',a:0})];rg.add(...sore);
 const tP2=Math.min(tWhat+.42,tMade-.28);[tWhat,tP2].forEach(t=>sore.forEach(q=>q.to(t,{a:.95},.14,'out').to(t+.16,{a:.18},.26,'sine')));rg.to(tWhat,{s:1.05},.14,'out').to(tWhat+.15,{s:1},Math.min(.24,Math.max(.05,tP2-tWhat-.16)),'sine').to(tP2,{s:1.05},.12,'out').to(tP2+.13,{s:1},.12,'sine');S.sfx(tWhat,'thud',.5);S.sfx(tP2,'thud',.4);
 fg.set(fShow,{x:530,y:BY,s:1});
 fg.to(tMade,{x:262,s:.76,rot:-5},.62,'out');rg.to(tMade,{x:818,s:.76,rot:5},.62,'out');
 fg.to(tNec,{x:360,s:.88,rot:-6,y:BY-6},.34,'back');rg.to(tNec,{x:748,s:.88,rot:5,y:BY+18},.34,'back');S.sfx(tMade,'slide',.5);S.sfx(tNec+.1,'thud',.7);
 const glue=S.dyn((c,t)=>{const a=onG(fg,FW/2-20,0,t),b=onG(rg,-FW/2+20,0,t),g=b[0]-a[0];if(g<=6)return;[-90,0,90].forEach((y,i)=>{const p=onG(fg,FW/2-20,y,t),q=onG(rg,-FW/2+20,y+(i-1)*8,t),w=lerp(46,17,clamp(g/220)),n=14,A=[],Z=[];for(let k=0;k<=n;k++){const u=k/n,h=w*(.55+1.5*Math.pow(Math.abs(u-.5)*2,2.2))/2,x=lerp(p[0],q[0],u),yy=lerp(p[1],q[1],u)+7*Math.sin(u*3.14)*(i-1);A.push([x,yy-h]);Z.unshift([x,yy+h])}
   c.save();c.translate(5,10);fill(c,[[...A,...Z]],'rgba(4,8,26,.35)');c.restore();fill(c,[[...A,...Z]],'gold');line(c,A.map(v=>[v[0],v[1]+3]),'rgba(255,248,214,.8)',3)})},{z:29});glue.show(tMade).hide(tNec+.4);
 const ask=S.paper(G.ellipse(0,0,64),{x:608,y:BY+66,z:44,color:'gold',to:'gold2',lift:18,thick:6,paint:c=>{c.lineWidth=5;c.strokeStyle='rgba(20,27,44,.35)';c.beginPath();c.arc(0,0,52,0,7);c.stroke();print(c,'?',0,0,88,'night')}});ask.from(tNec+.14,{s:0,rot:-90},.5,'spring').sway({rot:5,period:2.4}).exit(tCut,{s:0},.25);

 // =====================================================================================================
 // b5: lab phantom, then the whole yearly limit cut into 100 slices with one lit.
 const tHead=at('b5','fetal')-.05,tLab=at('b5','lab')-.1,tPh=at('b5','phantom')-.05,tSl=at('b5','sliver')-.05,tYr=at('b5','yearly')-.1,b6=B.b6;
 rg.exit(tCut,{y:'-=60',x:'+=620',rot:30},.5);fg.to(tCut,{x:900,y:745,s:.42,rot:0},.8,'io');S.sfx(tCut,'whoosh',.5);
 sling.exit(tCut,{a:0},.3);baby.to(tCut,{y:'+=17'},.5,'sine');
 dome.to(tCut,{s:.86},.9,'io').to(at('b5','sliver')-.5,{s:.95},.7,'io');
 // tube head: arm from the left edge, cone aimed sideways at the film, never at the belly
 const tube=S.group({x:210,y:745,z:22});tube.add(S.paper(G.strip([[-420,-150],[-250,-120],[-110,-30]],[46,36]),{color:'#9fb0c6',to:'#6f829c',lift:12,thick:5}),S.paper(G.rrect(40,-46,150,92,8),{color:'#dfe7f0',to:'#a6b5c8',lift:12,thick:5,paint:c=>{for(let k=0;k<4;k++)line(c,[[60+k*34,-46],[60+k*34,46]],'rgba(30,50,86,.22)',4)}}),S.paper(G.rrect(-140,-82,200,164,46),{color:'#f6f3ea',to:'#cdd6e2',lift:18,thick:7,paint:c=>{c.fillStyle='rgba(42,84,160,.9)';c.beginPath();c.roundRect(-100,-20,96,40,20);c.fill();c.fillStyle=PAL.yellow;c.beginPath();c.arc(-24,0,12,0,7);c.fill()}}));
 tube.from(tHead,{x:'-=460'},.8,'back');S.sfx(tHead,'slide',.6);
 const beam=S.dyn((c,t)=>{const f=u=>{const q=(t-u);return q<0||q>.95?0:Math.min(1,q/.08)*(1-clamp((q-.5)/.45))},a=Math.max(f(tPh+.28),0)*(1-clamp((t-tSl+.45)/.2));if(a<=0)return;const p=E.out(clamp((t-tPh-.28)/.2)),x1=lerp(400,1100,p),g=c.createLinearGradient(400,0,1100,0);g.addColorStop(0,`rgba(214,236,255,${.72*a})`);g.addColorStop(1,`rgba(214,236,255,${.34*a})`);c.globalCompositeOperation='screen';c.fillStyle=g;c.beginPath();c.moveTo(400,712);c.lineTo(x1,lerp(712,664,p));c.lineTo(x1,lerp(778,826,p));c.lineTo(400,778);c.fill();c.globalCompositeOperation='source-over'},{z:18});
 // a hair-thin line of scatter
 S.dyn((c,t)=>{const q=(t-tPh-.42);if(q<0||q>.95)return;const p=E.out(clamp(q/.4)),a=(1-clamp((q-.55)/.4))*(1-clamp((t-tSl+.45)/.2)),e=domePt(0,-150,t),r=rng(3);c.strokeStyle=`rgba(226,240,255,${.85*a})`;c.lineWidth=2.4;c.setLineDash([9,9]);c.beginPath();c.moveTo(610,770);c.lineTo(lerp(610,e[0]+8,p),lerp(770,e[1],p));c.stroke();c.setLineDash([])},{z:40});S.sfx(tPh+.28,'tick',.7);
 // steel body
 const st={},SB=(s,o)=>S.paper(s,{thick:4,rough:.6,res:1,dir:'right',...o}),holes=c=>{for(let j=0;j<9;j++)for(let i=-9;i<=9;i++){const x=i*48,y=-396+j*48;if(Math.hypot(x,y)<R0-26&&Math.hypot(x/262,(y+100)/196)>1){c.fillStyle='rgba(24,38,66,.42)';c.beginPath();c.arc(x,y,6.5,0,7);c.fill();c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.arc(x+1.5,y+2.5,3.4,0,7);c.fill()}}for(let k=0;k<6;k++)line(c,[[-470,-372+k*96],[470,-372+k*96]],'rgba(24,38,66,.5)',4)};
 const full=(o,i)=>sector(o,i,-180,180);
 st.body=SB(G.add(sector(arch(R0+20),()=>.01,-180,180),oval(-100,236,168)),{color:'#b9c5d4',to:'#7e8fa8',lift:4,paint:holes});
 st.sac=S.paper(oval(-100,240,172),{color:'#33415c',to:'#1b2338',lift:0,thick:0,rim:0,dir:'right'});
 st.wall=SB(G.add(oval(-100,248,180),oval(-100,206,138)),{color:'#dbe3ec',to:'#96a5ba',lift:12});
 st.rim=SB(sector(arch(R1),arch(R0),-180,180),{color:'#dfe6ee',to:'#a3b1c4',lift:14,paint:c=>{for(const a of[-78,-52,-26,0,26,52,78]){const[x,y]=pol(a,465);c.fillStyle='rgba(24,38,66,.35)';c.beginPath();c.arc(x+2,y+3,12,0,7);c.fill();c.fillStyle='#8496ae';c.beginPath();c.arc(x,y,11,0,7);c.fill();line(c,[[x-6,y-4],[x+6,y+4]],'#46587a',3.4)}}});
 const steel=[st.sac,st.body,st.wall,st.rim];belly.add(...steel);steel.forEach(q=>{q.t0=tLab;q.set(-9,{wipe:0}).to(tLab,{wipe:1},.6,'io');q.t1=b6.t0+.55});S.sfx(tLab,'slide',.6);
 const sensor=S.group({x:0,y:-104});sensor.add(S.paper(G.strip([[0,20],[70,70],[190,60],[330,150],[400,420]],12),{color:'#22304f',lift:6}),S.paper(G.ellipse(0,0,66),{color:'gold',to:'gold2',lift:14,thick:6}),S.paper(G.ellipse(0,0,46),{color:'#f6efdd',to:'#d8dfe8',lift:2,rim:-1,thick:0,paint:c=>{line(c,[[-30,0],[30,0]],'#2a54a0',5);line(c,[[0,-30],[0,30]],'#2a54a0',5);c.lineWidth=5;c.beginPath();c.arc(0,0,20,0,7);c.stroke()}}));
 belly.add(sensor);sensor.from(tPh-.05,{s:0,rot:-120},.5,'back').sway({rot:2,period:3});sensor.t1=b6.t0+.55;S.sfx(tPh,'pop',.6);
 // 100 slices
 const SR=214,slice=(k,g=.18)=>{const a=-90+k*1.8+g,b=a+1.8-2*g;return[[pol(a,R1),pol((a+b)/2,R1),pol(b,R1),pol(b,SR),pol(a,SR)]]},al=[];for(let a=-90;a<=90;a+=6)al.push(pol(a,353));
 const back=S.paper(sector(arch(R1+4),arch(SR-20),-90,90),{color:'#0f1730',lift:18,thick:2,rough:.4,along:al,alongW:330,res:1});
 const fan=S.paper(G.add(...[...Array(100)].map((_,k)=>slice(k))),{color:'#4a7ccc',to:'#2a54a0',lift:5,thick:2,rough:0,rim:.6,along:al,alongW:330,res:1.3,paint:c=>{for(let k=0;k<100;k+=2)fill(c,slice(k,0),'rgba(12,22,54,.30)');for(let k=9;k<100;k+=10);}});
 const foot=S.paper(G.rect(-505,-2,1010,440),{color:'#17213d',to:'#101831',lift:4,thick:2});
 const hub=S.paper(sector(arch(SR-8),()=>.01,-180,180),{color:'#17213d',to:'#101831',lift:16,thick:4});
 const lit=S.paper(slice(50,.02),{color:'#ffd45e',to:'#f2b52f',lift:14,thick:3,rough:0,res:2}),litGlow=S.glow({x:6,y:-420,r:170,color:'gold',a:.75});
 belly.add(foot,back,fan,litGlow,hub);foot.from(tSl-.42,{sx:0},.5,'io');foot.t1=b6.t0+.55;[back,fan].forEach(q=>{q.t0=tSl-.42;q.set(-9,{reveal:0}).to(tSl-.42,{reveal:1},.5,'io')});hub.from(tSl-.35,{s:0},.4,'back');
 lit.from(tSl-.02,{y:'+=0',a:0},.08);lit.to(tSl+.06,{y:'-=48'},.6,'spring');litGlow.from(tSl,{a:0,s:.3},.5);S.sfx(tSl-.35,'slide',.6);S.sfx(tSl+.05,'pop',.8);
 const pct=S.text('<1%',{x:0,y:-112,size:150,color:'yellow',lift:8});belly.add(pct);pct.from(tSl+.1,{s:.4,a:0},.45,'back');
 const pctL=S.text('fetal dose',{x:0,y:-18,size:44,weight:600,color:'enamel',lift:4});belly.add(pctL);pctL.from(tSl+.3,{a:0,y:'+=20'},.35);
 const lim=[];for(let a=-90;a<=90;a+=6)lim.push(pol(a,R1+27));const limArc=S.paper(sector(()=>R1+34,()=>R1+20,-90,90),{color:'#fbf3df',lift:8,thick:2,along:lim,alongW:60,res:1.2});belly.add(limArc,lit);limArc.t0=tYr;limArc.set(-9,{reveal:0}).to(tYr,{reveal:1},.75,'io');S.sfx(tYr,'whoosh',.4);
 const limTag=S.tag('1 mSv = 100%',{x:812,y:738,size:54,color:'cream',z:42});limTag.from(at('b5','limit')-.15,{s:.5,a:0},.4,'back');
 fg.exit(tSl-.5,{x:'+=360'},.45);tube.exit(tSl-.5,{x:'-=480'},.45);
 const b5out=b6.t0-.1;[back,fan,hub,lit,litGlow,pct,pctL,limArc].forEach(q=>q.t1=b6.t0+.55);limTag.exit(b5out,{a:0,y:'-=40'},.25);
 dome.to(b5out,{y:'+=660'},.65,'in');S.sfx(b5out,'whoosh',.5);

 // =====================================================================================================
 // b6: two rows of eight women. One in each row delivers early.
 const tones=[['#f3cda9','#5a3524'],['#8a5638','#1e1512'],['#e2ac7e','#2c1a14'],['#c98e60','#3a2017'],['#f6d8bd','#a35f2c'],['#6f432c','#17100e'],['#eec09a','#6e4226'],['#b27a4e','#241611']];
 const woman=(k,early,gold)=>{const[sk,hr]=tones[k%8],g=S.group({}),pp=(s,o)=>S.paper(s,{res:2,thick:2,rough:.35,lift:4,...o}),dr=early||gold?['#ffd05a','#eba92f']:['#6f9be0','#3f6fc0'];
  g.add(pp(G.strip([[-14,-52],[-15,-26],[-13,-6]],[17,11]),{color:mix(sk,'#5a2c1c',.2)}),pp(G.strip([[12,-52],[13,-26],[13,-6]],[18,12]),{color:sk}),
   pp('M-20 -6 C-20 -12 -8 -14 -4 -8 C2 -4 8 -4 8 0 L-20 0Z',{color:'#22304f'}),pp('M5 -6 C5 -12 18 -14 22 -8 C28 -4 34 -4 34 0 L5 0Z',{color:'#22304f'}),
   pp(G.strip([[0,-196],[-1,-178]],17),{color:mix(sk,'#5a2c1c',.12)}),
   pp(early?'M-13 -184 C-4 -180 6 -180 11 -183 C24 -172 28 -158 24 -144 C20 -128 16 -118 20 -100 C28 -78 34 -58 36 -38 C16 -32 -16 -32 -36 -38 C-32 -66 -32 -88 -26 -106 C-20 -124 -22 -140 -26 -156 C-27 -170 -22 -180 -13 -184Z'
     :'M-13 -184 C-4 -180 6 -180 11 -183 C24 -172 28 -160 30 -150 C46 -144 60 -126 58 -106 C56 -88 44 -78 38 -68 C38 -56 38 -46 38 -38 C16 -32 -14 -32 -34 -38 C-34 -66 -36 -88 -28 -106 C-18 -124 -22 -140 -26 -156 C-27 -170 -22 -180 -13 -184Z',{color:dr[0],to:dr[1],lift:6}),
   pp(G.ellipse(-22,-222,11),{color:hr}),pp('M-20 -206 C-22 -228 -6 -236 6 -234 C18 -232 23 -222 22 -212 L24 -204 L19 -202 C19 -194 14 -189 4 -190 C-8 -190 -18 -196 -20 -206Z',{color:sk}),
   pp('M-20 -200 C-28 -226 -12 -242 6 -240 C20 -238 26 -228 22 -218 C12 -220 2 -218 -2 -208 C-6 -202 -10 -194 -14 -192 C-18 -194 -19 -196 -20 -200Z',{color:hr}));
  if(early){g.add(pp('M-4 -150 C2 -166 34 -172 50 -160 C60 -150 54 -132 38 -130 C18 -126 -8 -132 -4 -150Z',{color:'#fffaf0',to:'#dfe8f4',lift:6,paint:c=>line(c,[[6,-160],[16,-146],[12,-130]],'rgba(42,84,160,.35)',3)}),pp(G.ellipse(46,-153,10),{color:'#f6d2b2',lift:3}))}
  g.add(pp(G.strip(early?[[-14,-168],[-20,-140],[-2,-130],[34,-136]]:[[-13,-168],[-23,-140],[-8,-120],[34,-116]],[17,11]),{color:sk,lift:7}));return g};
 const LX=66,GAP=121,FL=[876,1212],rows=[],LEDGE=100;
 const tRow=b6.t0+.18,tOne=at('b6','1')-.06,tDel=at('b6','delivered')-.08,pick=5;
 const shelf=(y,txt,col)=>{const g=S.group({x:540,y,z:10});g.add(S.paper(G.rrect(-545,0,1090,LEDGE,6),{color:col[0],to:col[1],lift:22,thick:8}),S.paper(G.rect(-545,-10,1090,16),{color:mix(col[0],'white',.35),lift:2,thick:0}));return g};
 const sh=[shelf(FL[0],'',['#2c4f95','#1f3a74']),shelf(FL[1],'',['#2c4f95','#1f3a74'])];
 sh.forEach((q,j)=>{q.from(tRow-.12+j*.16,{x:(j?'+=':'-=')+1150},.6,'out');S.sfx(tRow-.1+j*.16,'slide',.5)});
 for(let j=0;j<2;j++){rows[j]=[];for(let k=0;k<8;k++){const X=106+k*(868/7),w=woman((k+j*3)%8,false),g=S.group({x:X,y:FL[j]-6,z:16,s:.96});g.add(w);rows[j].push(g);w.from(tRow+.3+j*.14+k*.07,{fold:88},.45,'back');w.sway({rot:.7,period:3+k*.13,phase:k*.17+j*.3});
   if(k===pick){const e=woman((k+j*3)%8,true),m=woman((k+j*3)%8,false,true);g.add(m,e);w.to(tOne+j*.12,{flip:88},.16,'in');w.t1=tOne+j*.12+.16;m.from(tOne+j*.12+.16,{flip:-88},.3,'back').to(tDel+j*.14,{flip:88},.18,'in');m.t1=tDel+j*.14+.18;e.from(tDel+j*.14+.18,{flip:-88},.34,'back');S.sfx(tDel+.1+j*.14,'flip',.5);e.sway({rot:.9,period:2.8});g.to(tOne+j*.12,{s:1.04},.45,'back');const gl=S.glow({x:X,y:FL[j]-130,r:170,color:'gold',a:.55,z:12});gl.from(tOne+.2+j*.12,{a:0},.4);gl.exit(B.b7.t0-.2,{a:0},.2);S.sfx(tOne+.12+j*.12,'pop',.7)}}}
 const lab=(j,txt,t)=>{const q=S.text(txt,{x:62,y:58,size:46,weight:700,color:'enamel',align:'left',lift:4});sh[j].add(q);q.set(-9,{x:-480});q.from(t,{x:'-=60',a:0},.4,'out');return q};
 lab(0,'Treated, weeks 13 to 21',at('b6','treatment')-.45);lab(1,'No treatment needed',at('b6','needed')-.06);
 [0,1].forEach(j=>{const n=S.text('1 in 8',{x:368,y:54,size:96,color:'yellow',lift:7});sh[j].add(n);n.from(tOne+.28+j*.12,{s:.3,a:0},.45,'back')});
 // a small tooth for every treated woman
 rows[0].forEach((g,k)=>{const m=S.paper(D.mini,{x:52,y:-192,s:.36,color:'#fffaf0',to:'#e8dcc0',lift:7,thick:3,res:2});g.add(m);m.from(at('b6','treatment')-.1+k*.05,{s:0,y:'+=40',rot:-60},.4,'back').sway({rot:7,y:2,period:2.1,phase:k*.2})});S.sfx(at('b6','treatment'),'pop',.5);
 const b7=B.b7,o6=b7.t0-.32;rows.forEach((r,j)=>r.forEach((g,k)=>g.exit(o6+k*.015,{fold:88},.24)));sh.forEach((q,j)=>q.exit(o6+.16,{x:(j?'-=':'+=')+1160},.42));S.sfx(o6+.1,'whoosh',.5);

 // =====================================================================================================
 // b7: the anesthetic cohort. Bars to scale: 100 px per percentage point, one zero line.
 const b8=B.b8,tCo=at('b7','cohort')-.12,tSg=at('b7','significant')-.08,tAn=at('b7','anesthetic')-.35,tRt=at('b7','root')-.08,o7=b8.t0-.38;
 const base=S.paper(G.rect(48,1308,500,9),{color:'cream',z:62,lift:6,thick:2});base.from(b7.t0+.05,{sx:0},.45,'out').exit(o7+.1,{a:0},.25);
 const sA=K.stat(S,{x:174,y:1310,w:222,h:480,color:'yellow',label:'Anesthetic',value:'4.8%'}),sN=K.stat(S,{x:422,y:1310,w:222,h:330,color:'steel',label:'No exposure',value:'3.3%'});
 sA.from(tCo,{wipe:0},.75,'out');sN.from(tCo+.2,{wipe:0},.65,'out');S.sfx(tCo,'slide',.7);S.sfx(tCo+.2,'slide',.5);[sA,sN].forEach(q=>q.exit(o7,{wipe:0},.35));
 const brk=S.paper(G.add(G.rect(120,800,356,8),G.rect(120,800,8,22),G.rect(468,800,8,170)),{color:'cream',z:63,lift:8,thick:2,dir:'right',px:298,py:804});
 brk.shape=[[[120,800],[476,800],[476,972],[468,972],[468,808],[128,808],[128,820],[120,820]]];brk.from(tSg,{wipe:0},.5,'io').exit(o7,{a:0},.25);
 const pv=S.tag('P = .30',{x:298,y:768,size:50,color:'navy2',z:66,ink:'enamel'});pv.from(tSg+.25,{s:.4,a:0},.4,'back').exit(o7,{a:0},.25);S.sfx(tSg+.25,'tap',.6);
 const ttl=S.text('Major birth defects',{x:298,y:674,size:46,color:'enamel',z:60,lift:6});ttl.from(at('b7','major')-.08,{a:0,y:'+=24'},.4).exit(o7,{a:0},.25);
 // a cut block of jaw at the right edge
 const jaw=S.group({x:800,y:938,z:4,s:.82}),JL=-262,JR=420,gumTop=[],bnTop=[];for(let x=JL;x<=JR;x+=10){const d=Math.abs(x);gumTop.push([x,-34-(d>175?56*Math.pow(clamp((d-175)/90),1.4):0)]);bnTop.push([x,30-(d>150?26*clamp((d-150)/90):0)])}
 {const r=rng(4),sp=[...Array(150)].map(()=>[lerp(JL,JR,r()),50+r()*500,5+r()*12,r()]);
  jaw.add(S.paper([[...bnTop,[JR,680],[JL+20,680],[JL,640]]],{color:'bone',to:mix('bone','marrow',.35),lift:16,thick:5,paint:c=>{for(const[X,Y,R,k]of sp){c.fillStyle=k>.5?'rgba(176,132,74,.85)':'rgba(196,154,94,.75)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill()}}}),
   S.paper([G.offset(G.svg(D.lowerMolar),9)[0].map(([a,b])=>[a,Math.max(b,26)])],{color:'pdl',lift:0,thick:0,rim:0,shadow:0}));
  const gm=[...gumTop];for(let x=JR;x>=JL;x-=10)gm.push([x,66+9*Math.sin(x/60)]);jaw.gum=S.paper([gm],{color:'gum',to:mix('gum','pulp',.22),lift:12,thick:4});jaw.add(jaw.gum)}
 jaw.numb=S.glow({x:176,y:10,r:190,color:'#ffd978',a:.9});const jt=K.tooth(S,{x:0,y:0,s:1,pulp:'red'});jaw.add(jaw.numb,jt);
 const jg=S.paper(D.lowerMolarPulp,{color:'orange',to:'#d9742c',lift:0,thick:0,rim:.6,dir:'up'});jt.add(jg);jg.set(-9,{wipe:0}).to(tRt,{wipe:1},.55,'io');S.sfx(tRt,'slide',.6);
 jaw.from(b7.t0-.12,{x:'+=560'},.75,'soft');jaw.exit(o7-.04,{x:'+=560'},.4);
 const syr=K.syringe(S,{x:948,y:904,s:.52,z:30,rot:20,fluid:'gold'});syr.from(tAn,{x:'+=170',y:'-=400'},.6,'out');S.sfx(tAn,'whoosh',.5);
 syr.parts.plunger.to(tAn+.62,{y:'+=120'},.8,'io');syr.parts.fluid.o.dir='down';syr.parts.fluid.to(tAn+.62,{sy:.42,y:'+=64'},.8,'io');jaw.numb.from(tAn+.62,{a:0,s:.2},.9,'out').to(tAn+1.6,{a:.5},.6);syr.exit(tRt+.1,{x:'+=200',y:'-=460'},.45);

 // =====================================================================================================
 // b8: the first trimester peels down to tracing paper; a coin that never gets tossed.
 const tTri=at('b8','first-trimester')+.1,tThin=at('b8','thin')-.05,tNo=at('b8','no')-.1,tRand=at('b8','randomized')-.05,b9=B.b9;
 dome.set(b7.t0+.5,{y:CY+660,s:.9}).to(o7+.1,{y:CY},.8,'soft');S.sfx(o7+.1,'whoosh',.4);
 // tracing paper that is left behind
 const trace=S.paper(sector(arch(R1),ell(-100,243,175),-180,W14-.22),{color:'#f6f8fb',to:'#dfe8f2',lift:5,thick:1,rough:.6,a:.68,z:-20,paint:c=>{for(const f of[arch(R0),inn.A,inn.B])line(c,[...Array(80)].map((_,i)=>{const a=-140+i*1.42;return pol(a,f(a))}),'rgba(42,84,160,.55)',3);rimPaint('rgba(27,50,102,.75)','weeks')(c)}});
 const tGlow=S.glow({x:-330,y:-190,r:360,color:'#ffe3a0',a:.95,z:-60});belly.add(trace,tGlow);{const kids=belly.kids;const mv=(n,i)=>{kids.splice(kids.indexOf(n),1);kids.splice(i,0,n)};mv(tGlow,0);mv(trace,4)}
 trace.show(tTri);tGlow.from(tThin-.5,{a:0},.8);trace.sway({rot:.6,period:1.7});
 const left=['rim','A','B','C','shell'].map(k=>P[k][0]),tP=[tThin-.62,tThin-.34,tThin-.06,tThin+.2,tThin-.75];
 // slide out a little, then peel one after another, then come back for b9
 left.forEach((q,i)=>{const rx=q.get('x',0);if(i<4){q.to(tTri,{x:'-=22',y:'-=10',rot:-1.5},.45,'back');const t=tP[i];q.to(t,{x:-420-40*i,y:-150-30*i,rot:-34-6*i,lift:40},.55,'in').to(t+.35,{a:0},.2);if(i%2===0)S.sfx(t,'flip',.5);
   const r=b9.t0-.42+(3-i)*.09;q.to(r,{a:1},.1).to(r,{x:rx,y:0,rot:0,lift:16},.5,'out')}else{q.to(tP[i],{a:0},.3).to(b9.t0-.5,{a:1},.2)}});
 trace.t1=b9.t0+.3;tGlow.exit(b9.t0-.4,{a:0},.4);S.sfx(b9.t0-.3,'slide',.5);
 S.cam.to(tTri-.1,{s:1.12,x:-70,y:30},1.3,'io').to(tNo-.15,{s:1,x:0,y:0},1.1,'io');
 // coin
 const CR=118,coinRide=S.group({}),coin=S.group({x:0,y:-(R1+CR-4)}),face=(front)=>S.paper(G.ellipse(0,0,CR),{color:'#f7cb58',to:'#dc9a2c',lift:18,thick:8,res:1.4,paint:c=>{c.lineWidth=6;c.strokeStyle='rgba(120,74,14,.55)';c.beginPath();c.arc(0,0,CR-14,0,7);c.stroke();for(let k=0;k<48;k++){const a=k/48*6.283;line(c,[[Math.cos(a)*(CR-8),Math.sin(a)*(CR-8)],[Math.cos(a)*(CR-2),Math.sin(a)*(CR-2)]],'rgba(120,74,14,.5)',3)}
   const m=pts(D.lowerMolar,{s:.19,y:2});if(front){fill(c,pts(D.lowerMolar,{s:.19,x:3,y:6}),'rgba(90,54,8,.35)');fill(c,m,'#fff8e8');fill(c,pts(D.lowerMolarPulp,{s:.19,y:2}),'orange')}else{fill(c,m,'rgba(120,74,14,.30)');fill(c,pts(D.lowerMolar,{s:.165,y:2}),'#efbb49')}}});
 const cf=face(true),cb=face(false);coin.add(cb,cf);coinRide.add(coin);belly.add(coinRide);
 const tTop=tRand,spin=t=>{const u=t-tTop-.1;return u<0?0:u*300+16*Math.sin(u*5)};
 for(const[n,s]of[[cf,1],[cb,-1]]){const g=n.get.bind(n);n.get=(p,t)=>p==='flip'?spin(t):p==='a'?(Math.cos(spin(t)*RAD)*s>=0?1:0):g(p,t)}
 coinRide.set(-9,{rot:100}).to(tNo,{rot:0},tTop-tNo,'out');coin.set(-9,{rot:480}).to(tNo,{rot:0},tTop-tNo,'out');coinRide.t0=tNo;S.sfx(tNo,'slide',.5);S.sfx(tTop,'tick',.6);
 coin.to(tTop+.05,{rot:9},.3,'sine').to(tTop+.35,{rot:-8},.5,'sine').to(tTop+.85,{rot:6},.5,'sine').to(tTop+1.35,{rot:-5},.5,'sine').to(tTop+1.85,{rot:3},.4,'sine');
 const none=S.tag('0 trials',{x:836,y:716,size:62,color:'cream',z:40});none.from(at('b8','trial')-.05,{s:.4,a:0},.4,'back').sway({rot:1.5,period:3.4}).exit(b9.t0-.25,{a:0,y:'-=40'},.25);S.sfx(at('b8','trial'),'pop',.5);
 coinRide.t1=b9.t0+.12;coin.to(b9.t0-.12,{fold:90,s:.8},.24,'in');

 // =====================================================================================================
 // b9: ibuprofen. The capsule rides the same weeks, meets a limit at 20 and a stop at 30.
 const b10=B.b10,tIb=b9.t0+.12,tDf=at('b9','different')-.05,t20=at('b9','20')-.06,tAv=at('b9','avoid')-.05,t30=at('b9','30')-.06;
 const pr=S.group({}),cap=S.group({x:0,y:-(R1+50)}),pill=S.group({s:.92});pill.add(S.paper(G.rrect(-130,-52,260,104,52),{color:'#fbf3df',to:'#e4d2ab',lift:18,thick:7}),S.paper(G.svg('M0 -52 L78 -52 C146 -52 146 52 78 52 L0 52Z'),{color:'#8fc0f2',to:'#4d86d6',lift:3,thick:1}),S.paper(G.strip([[-84,-30],[84,-30]],11),{color:'#ffffff',lift:0,thick:0,rim:0,shadow:0,a:.55}),S.dyn(c=>{print(c,'IBU',-58,4,46,'navy')}));
 cap.add(pill);pr.add(cap);belly.add(pr);
 cap.from(tIb,{fold:-90},.4,'back');S.sfx(tIb,'pop',.6);
 pr.to(tDf-.1,{rot:deg(6.5)},.7,'io');cap.to(tDf-.1,{y:'-=70'},.35,'out').to(tDf+.25,{y:'+=70'},.35,'bounce');S.sfx(tDf+.55,'tap',.6);
 pr.to(tDf+.75,{rot:deg(11)},.55,'io').to(at('b9','limit')-.1,{rot:deg(16.6)},t20-at('b9','limit')+.05,'io');cap.to(tDf+.75,{y:'-=26'},.28,'out').to(tDf+1.03,{y:'+=26'},.27,'in');
 // yellow zone
 yBand.t0=at('b9','from')-.05;yBand.set(-9,{reveal:0}).to(at('b9','from')-.05,{reveal:1},.7,'io');
 const post=h=>S.paper(G.rrect(-9,-h,18,h+30,5),{color:'#dfe6ee',to:'#93a3ba',lift:8,thick:3,px:0,py:0});
 const sign=(w,h,shape,col,to,ink,num)=>{const g=S.group({}),[x,y]=pol(deg(w),R1-14);g.o.x=x;g.k.x=[{t:-1e9,d:0,a:x,b:x,e:E.lin}];g.k.y=[{t:-1e9,d:0,a:y,b:y,e:E.lin}];g.add(post(h),S.paper(shape,{y:-h-62,color:col,to,lift:16,thick:6,px:0,py:0,res:1.4,paint:c=>{const b=G.tf(shape,{s:.87});c.beginPath();b[0].forEach(([a,q],i)=>i?c.lineTo(a,q):c.moveTo(a,q));c.closePath();c.lineWidth=6;c.lineJoin='round';c.strokeStyle=PAL[ink]||ink;c.stroke();print(c,num,0,-12,98,ink);print(c,'weeks',0,46,38,ink,700)}}));return g};
 const dia=G.smooth([[0,-128],[14,-122],[122,-14],[128,0],[122,14],[14,122],[0,128],[-14,122],[-122,14],[-128,0],[-122,-14],[-14,-122]]),oct=[[...Array(8)].map((_,i)=>[112*Math.cos((i+.5)*Math.PI/4),112*Math.sin((i+.5)*Math.PI/4)])];
 const s20=sign(20,86,dia,'#f6c652','#e9ab30','night','20'),s30=sign(30,112,oct,'#e6565b','#c93c45','enamel','30');
 belly.add(s20,s30);{const k=belly.kids;for(const q of[pr,s20,s30]){k.splice(k.indexOf(q),1);k.splice(0,0,q)}}
 s20.from(t20-.14,{y:'+=380'},.45,'back');S.sfx(t20-.05,'thud',.7);
 // squeeze: half the size past week 20
 pr.to(t20+.12,{rot:deg(20.4)},.5,'io').to(tAv-.1,{rot:deg(26.6)},t30-tAv+.12,'io');pill.to(t20+.05,{s:.5},.4,'back');cap.to(t20+.05,{y:'+=23'},.4,'out');S.sfx(t20+.2,'drop',.5);
 rBand.t0=tAv;rBand.set(-9,{reveal:0}).to(tAv,{reveal:1},.75,'io');S.sfx(tAv,'slide',.5);
 s30.from(t30-.22,{y:'+=420'},.36,'back');S.sfx(t30-.02,'thud',1);
 // knocked back and off the front
 pr.to(t30+.08,{rot:deg(24.6)},.6,'out');cap.to(t30+.08,{y:'-=62'},.3,'out').to(t30+.38,{y:'+=760'},.62,'in');cap.to(t30+.08,{rot:-420},.92,'lin');pr.t1=t30+1.02;

 // =====================================================================================================
 // b10: treat, image, check the week.
 const tTr=at('b10','treat')-.05,tTo=at('b10','tooth')-.05,tXr=at('b10','x-rays')-.1,tCh=at('b10','check')-.05,tWk=at('b10','week')-.05,tPr=at('b10','prescribing')-.12;
 [s20,s30].forEach((q,i)=>q.exit(tTr+.08+i*.12,{y:'+=420'},.45));dome.to(b10.t0-.1,{s:.93},1,'io');
 rider.set(b9.t0,{rot:deg(-6)}).to(tTr-.1,{a:1},.05,'lin').to(tTr-.02,{rot:2},1,'soft').to(tTr+1,{rot:0},.4,'sine');S.sfx(tTr,'whoosh',.5);
 gutta.to(tTo+.15,{wipe:1},.95,'sine');les.forEach((l,i)=>l.to(tTo+.6+i*.12,{s:.01},.9,'io'));S.sfx(tTo+.4,'slide',.5);
 // two signs planted in the hill: the film, and a prescription that waits for the week
 const stand=(w,h,...n)=>{const[x,y]=pol(deg(w),R1-14),g=S.group({x,y});g.add(post(h),...n);belly.add(g);const k=belly.kids;k.splice(k.indexOf(g),1);k.splice(0,0,g);return g};
 const f2=sheetF(true);f2.k.s=[{t:-1e9,d:0,a:.44,b:.44,e:E.lin}];f2.k.y=[{t:-1e9,d:0,a:-216,b:-216,e:E.lin}];const stF=stand(9,130,f2);stF.from(tXr,{y:'+=460',rot:-14},.6,'back').sway({rot:.9,period:4});S.sfx(tXr+.1,'thud',.6);
 const chk=S.paper(D.check,{x:58,y:62,s:.42,color:'gold',to:'gold2',lift:8,thick:4,res:2});
 const slip=S.paper(G.rrect(-116,-138,232,276,16),{color:'#fffaf0',to:'#eadcbd',lift:16,thick:5,px:0,py:0,res:1.4,paint:c=>{c.fillStyle=PAL.blue;c.fillRect(-130,-150,260,72);print(c,'Rx',0,-110,54,'enamel');print(c,'Week',-32,-38,48,'navy');line(c,[[44,-20],[92,-20]],'navy',5);for(const y of[14,40])line(c,[[-88,y],[y<20?88:40,y]],'rgba(42,84,160,.3)',9);c.lineWidth=6;c.strokeStyle=PAL.navy;c.beginPath();c.roundRect(24,58,60,60,10);c.stroke();line(c,[[-88,88],[-4,88]],'rgba(42,84,160,.3)',9)}});
 const sg=S.group({y:-238});sg.add(slip,chk);chk.k.y=[{t:-1e9,d:0,a:84,b:84,e:E.lin}];const stR=stand(32,130,sg);stR.from(tCh,{y:'+=480',rot:14},.6,'back').sway({rot:.9,period:4.4,phase:.4});S.sfx(tCh+.1,'thud',.5);
 chk.from(tPr+.25,{s:0,rot:-60},.45,'back');S.sfx(tPr+.3,'tick',.8);
 // the hand sweeps the weeks
 const hand=S.group({});hand.add(S.paper('M-8 -258 L8 -258 L11 -392 L24 -392 L0 -432 L-24 -392 L-11 -392Z',{color:'#ffd45e',to:'#eda92c',lift:14,thick:4,px:0,py:0}));belly.add(hand);{const k=belly.kids,i=k.indexOf(rider);k.splice(k.indexOf(hand),1);k.splice(i,0,hand)}
 hand.set(-9,{rot:-112});hand.t0=tCh-.1;hand.to(tCh-.1,{rot:deg(38)},tPr-tCh+.1,'sine').to(tPr+.02,{rot:deg(28)},.8,'spring');S.sfx(tCh,'whoosh',.35);
 baby.to(tWk,{rot:-7,s:.98},.6,'sine').to(tWk+.7,{rot:0,s:.93},.8,'sine');halo.to(tPr,{a:.95,s:1.25},.9,'sine');
 S.cam.to(b10.t0+.8,{s:1.05,y:14},4.5,'sine');
};
