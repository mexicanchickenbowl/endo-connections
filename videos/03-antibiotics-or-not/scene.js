// Antibiotics or not. Hero: a prescription card whose answer turns over depending on what happens to one abscessed tooth.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
 const B=S.B,at=(b,w,n)=>S.at(b,w,n)-.09,R=Math.PI/180;
 S.world('house');S.dust({n:8});
 S.headline('b1',{sub:'It depends on when you can treat it'});
 S.headline('b2',{sub:'Healthy adult, localized abscess'});
 S.headline('b3',{sub:'Same abscess, treatment delayed'});
 S.headline('b4',{sub:'Tooth treated, penicillin or placebo added'});
 S.headline('b5',{sub:'For the abscess that waits'});
 S.headline('b6',{sub:'Antibiotics for acute dental problems, Wales'});
 S.headline('b10',{text:'Treat\nthe tooth',sub:'The antibiotic is only an add-on'});

 // ---------- helpers ----------
 const follow=(n,pts,t,d,e=E.lin)=>{const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const T=L[L.length-1],N=14,P=u=>{const q=u*T;let i=1;while(i<L.length-1&&L[i]<q)i++;const f=(q-L[i-1])/((L[i]-L[i-1])||1);return[lerp(pts[i-1][0],pts[i][0],f),lerp(pts[i-1][1],pts[i][1],f)]};
  for(let k=0;k<N;k++){const[x,y]=P(e((k+1)/N));n.to(t+k*d/N,{x,y},d/N,'lin')}return n};
 const throb=(n,t0,t1,{k=1.05,p=.8,base=1}={})=>{for(let t=t0;t<t1-p*.6;t+=p){n.to(t,{s:base*k},p*.32,'out');n.to(t+p*.32,{s:base},p*.6,'sine')}return n};
 const cap=(o={})=>K.pill(S,{a:'gold',b:'blue2',s:.5,rot:-14,...o});

 // ---------- the prescription card, 300 x 390, with three faces that turn over ----------
 const cardPaint=c=>{c.fillStyle=PAL.navy2;c.fillRect(-160,-205,320,86);c.fillStyle=PAL.cream;c.textAlign='left';c.textBaseline='alphabetic';c.font=font(66,700);c.fillText('Rx',-126,-136);c.fillStyle='rgba(246,239,221,.55)';c.fillRect(-12,-172,132,9);c.fillRect(-12,-150,86,9);c.fillStyle='rgba(27,50,102,.22)';c.fillRect(-126,182,150,5)};
 const card=(o={},first='no')=>{const g=S.group({z:30,...o}),c=S.group({}),F={},sheets=[];g.add(c);
  for(const k of['ask','no','yes']){const f=S.group({}),b=S.paper(G.rrect(-150,-195,300,390,18),{color:'cream',to:'#e6d9b8',lift:16,thick:5,rough:.8,paint:cardPaint,seed:41});f.add(b);sheets.push(b);
   if(k==='ask'){f.add(S.text('?',{size:230,x:0,y:14,color:'blue2',lift:8}))}
   else{f.mark=S.paper(k==='no'?D.cross:D.check,{x:0,y:-8,s:k==='no'?1.04:.98,color:k==='no'?'red':'green',to:k==='no'?'#b8353f':'#3f9a58',lift:9,thick:5});f.pill=cap({x:0,y:140});f.add(f.mark,f.pill)}
   F[k]=f;c.add(f);f.set(-2,{a:k===first?1:0})}
  g.F=F;g.c=c;g.cur=first;
  g.turn=(t,k,d=.5,sf=.6)=>{const h=d*.42;c.to(t,{flip:89,s:1.07},h,'in');for(const b of sheets){b.to(t,{shade:.35},h,'in').to(t+h,{shade:0},d-h,'out')}F[g.cur].set(t+h,{a:0});F[k].set(t+h,{a:1});c.set(t+h,{flip:-89});c.to(t+h,{flip:0,s:1},d-h,'back');g.cur=k;if(sf)S.sfx(t,'flip',sf);return g};
  return g};

 // ---------- the jaw ----------
 const JX=540,JY=922,JS=.9;
 const J=K.jaw(S,{x:JX,y:JY,s:JS,pulp:'pdl',seed:4}),T=J.parts.tooth;
 J.from(-.7,{y:'+=120'},1.1,'soft');
 // the abscess sits in the bone, behind the root
 const LX=-104,LY=344,les=S.group({x:LX,y:LY}),blob=(r,seed,a,b,l,amp=.2,o={})=>S.paper(G.blob(0,0,r*1.18,r*.95,{seed,amp,lobes:8}),{color:a,to:b,lift:l,thick:3,rough:2.4,...o});
 const L0=blob(104,3,'#5a231d','#3f1814',0,.13,{thick:0,rim:0,shadow:0}),L1=blob(94,5,'red','#b2323c',4),L2=blob(66,9,'#ee8b45','#d96a30',5),L3=blob(38,12,'#ffd873','gold',5,.16);
 les.add(L0,L1,L2,L3);J.add(les);J.kids.splice(1,0,J.kids.pop());
 L1.sway({rot:3,period:4});L2.sway({rot:-5,period:3.4});L3.sway({rot:7,period:2.8,x:2,y:2});
 // things that happen inside the tooth, in tooth coordinates: open access, inflamed pulp, gutta-percha, core
 const accessD='M-62 -273 L-54 -270 C-34 -290 -14 -300 12 -300 C34 -299 46 -288 58 -278 L50 -110 L-54 -110Z',accO={color:'#452720',to:'#4b2a1f',lift:0,thick:0,rim:0,rough:.4,dir:'down',shadow:0};
 const hot=S.paper(D.lowerMolarPulp,{color:'#ef4a4c',to:'#c72f3c',lift:2,thick:0,rim:-1}),hotGlow=S.dyn((c,t)=>{const k=.5+.5*Math.sin(t*7.2),g=c.createRadialGradient(0,-96,10,0,-96,230);g.addColorStop(0,`rgba(255,96,70,${.62+.3*k})`);g.addColorStop(.45,`rgba(255,70,60,${.26+.18*k})`);g.addColorStop(1,'rgba(255,70,60,0)');c.fillStyle=g;c.fillRect(-240,-340,480,480)});
 const openD='M-94 -158 C-89 -145 -80 -143 -71 -153 C-61 -165 -58 -200 -62 -273 L-54 -270 C-34 -290 -14 -300 12 -300 C34 -299 46 -288 58 -278 C55 -200 60 -165 72 -152 C82 -142 91 -144 96 -156 '+D.lowerMolarPulp.split('96 -156 ')[1].replace('-84 -74Z','-84 -74 C-92 -100 -98 -126 -94 -158Z');
 const holeO={color:'#2c2a36',to:'#1a2338',lift:0,thick:0,rim:-1.3,rough:.4,dir:'down'},open=S.paper(openD,holeO),run=[[-106,318],[-108,240],[-104,166],[-92,80],[-76,10],[-58,-60],[-20,-120],[-4,-200],[2,-300],[6,-420]];
 const stream=S.paper(G.strip(run.slice(0,9),u=>10+20*Math.min(1,u*1.3)),{color:'#ffd873',to:'red',lift:2,thick:1,rim:.6,along:run.slice(0,9),alongW:70});
 const gp=S.paper(D.lowerMolarPulp,{color:'orange',to:'#d9742c',lift:1,thick:0,rim:.6,dir:'up'});
 const core=S.paper('M-62 -273 L-54 -270 C-34 -290 -14 -300 12 -300 C34 -299 46 -288 58 -278 C55 -200 60 -165 72 -152 C82 -142 91 -144 96 -156 C100 -126 92 -98 86 -72 C84 -52 72 -32 56 -22 C48 -34 40 -36 30 -37 L-30 -37 C-42 -36 -52 -32 -60 -20 C-74 -34 -84 -52 -84 -74 C-92 -100 -98 -126 -94 -158 C-89 -145 -80 -143 -71 -153 C-61 -165 -58 -200 -62 -273Z',{color:'steel',to:'#9fb0c3',lift:2,thick:1,rough:.4,dir:'down'});
 T.add(hot,hotGlow,open,stream,gp,core);
 for(const n of[hot,hotGlow])n.set(-2,{a:0});for(const n of[open,gp,core])n.set(-2,{wipe:0});stream.set(-2,{reveal:0});
 const file=()=>{const f=K.file(S,{x:-105,y:298,s:.7,rot:5.2,len:880});T.add(f);return f};

 // ---------- b1: one abscess, the card opens like two wings and both leaves turn over ----------
 const WY=826,hingeL=S.group({x:356,y:WY,z:30}),hingeR=S.group({x:724,y:WY,z:30}),cL=card({x:-146,y:0,rot:-4,s:.96},'yes'),cR=card({x:146,y:0,rot:4,s:.96},'no');
 hingeL.add(cL);hingeR.add(cR);
 hingeL.from(-.55,{flip:86},1.25,'spring');hingeR.from(-.45,{flip:86},1.25,'spring');cL.sway({rot:1.1,y:3,period:4.6});cR.sway({rot:1.1,y:3,period:5,phase:.4});
 S.sfx(.1,'whoosh',.6);
 les.to(at('b1','same',1),{s:1.16},.22,'out').to(at('b1','same',1)+.22,{s:1},.5,'spring');les.to(at('b1','abscess'),{s:1.2},.2,'out').to(at('b1','abscess')+.2,{s:1.04},.6,'spring');S.sfx(at('b1','abscess'),'drop',.6);
 {const t=at('b1','antibiotic');[cL.F.yes,cR.F.no].forEach((f,i)=>{f.pill.to(t+i*.12,{y:'-=26',rot:'+=22'},.16,'out').to(t+i*.12+.16,{y:'+=26',rot:'-=22'},.4,'bounce')});S.sfx(t,'tap',.6);
  const u=at('b1','answer');[cL.F.yes,cR.F.no].forEach((f,i)=>f.mark.to(u+i*.1,{s:f.mark.get('s',0)*1.14},.14,'out').to(u+i*.1+.14,{s:f.mark.get('s',0)},.4,'spring'))}
 {const t=at('b1','flip')-.12;for(const h of[hingeL,hingeR])h.to(t,{y:WY-26},.22,'out').to(t+.22,{y:WY},.4,'bounce');cL.turn(t,'no',.52,.9);cR.turn(t+.05,'yes',.52,0);S.sfx(t+.5,'thud',.5)}
 S.cam.to(.2,{s:1.015,y:5},at('b1','flip')-.4,'sine');
 S.coverAt=S.at('b1','flip')+.52;S.coverCam={s:1,x:0,y:32};

 // ---------- b2: treated now. left slot = when, middle = what happens to the tooth, right slot = the answer ----------
 const q2=B.b2.t0;S.cam.to(q2-.1,{s:1,y:0},.8);
 cL.to(q2-.12,{x:'-=40'},.3,'in');hingeL.to(q2-.1,{flip:88},.3,'in');hingeL.hide(q2+.2);
 cR.turn(q2+.02,'ask',.5,.6);
 J.to(q2-.1,{s:.8,y:976},.75,'io');
 const cal=K.calendar(S,{x:196,y:806,s:.72,z:26,label:'Today',sub:'Visit'});
 cal.from(at('b2','healthy')-.35,{x:'-=420',rot:-14},.6,'soft').sway({rot:1.3,y:3,period:4.4});S.sfx(at('b2','healthy')-.35,'slide',.6);
 // open the tooth, file down the mesial canal
 const f2=file(),tt=at('b2','treat')+.12;
 open.to(tt,{wipe:.29},.28,'out').to(tt+.7,{wipe:1},1.5,'sine');S.sfx(tt,'snip',.5);
 f2.from(tt+.12,{x:'+=66',y:'-=720'},.72,'out');S.sfx(tt+.2,'slide',.7);
 for(let i=0;i<3;i++){const u=tt+1.05+i*.42;f2.to(u,{x:'+=5',y:'-=54'},.2,'sine').to(u+.2,{x:'-=5',y:'+=54'},.2,'sine')}
 // a cream ring closes round it: the edge holds
 const rp=[...Array(41)].map((_,i)=>{const a=(-200+i*9)*R;return[136*Math.cos(a),110*Math.sin(a)]}),ring=S.paper(G.add(G.ellipse(0,0,143,117,90),G.ellipse(0,0,130,104,90)),{x:LX,y:LY,color:'cream',lift:8,thick:2,along:rp,alongW:60,rough:.6});
 J.add(ring);J.kids.splice(J.kids.indexOf(les)+1,0,J.kids.pop());ring.set(-2,{reveal:0}).to(at('b2','localized'),{reveal:1},.62,'io');S.sfx(at('b2','localized'),'slide',.5);
 les.to(at('b2','abscess'),{s:1.1},.16,'out').to(at('b2','abscess')+.16,{s:1.04},.4,'spring');
 // drain: file out, pus runs up the canal and out of the crown, the blobs shrink one inside the other
 const td=at('b2','this')-.1;f2.exit(td-.12,{x:'+=66',y:'-=760'},.45,'in');
 cal.to(td,{s:.8},.16,'out').to(td+.16,{s:.72},.45,'spring');
 open.to(td-.05,{wipe:1},.1);stream.to(td+.08,{reveal:1},.45,'out').to(td+1.3,{a:0},.4);
 for(let i=0;i<9;i++){const p=S.paper(G.tf(G.svg(D.drop),{s:.13+((i*7)%5)*.018}),{x:-106,y:322,color:i%3===1?'red':i%3?'#ee8b45':'gold',lift:5,thick:1});T.add(p);const u=td+.12+i*.15;p.show(u);follow(p,run,u,.72,E.sine);p.to(u+.56,{a:0},.17,'in');p.t1=u+.74}
 S.sfx(td+.15,'pop',.5);S.sfx(td+.5,'drop',.5);S.sfx(td+.9,'drop',.45);
 [[L1,.18,0],[L2,.12,.12],[L3,.05,.2]].forEach(([n,k,o])=>n.to(td+.25-o*.6,{s:k,y:-16},1.35,'io'));L0.to(td+.3,{s:.5,y:-14},1.5,'io');ring.to(td+.4,{s:.46,y:'-=14'},1.4,'io');
 // the answer
 {const g=at('b2','guideline')-.05;cR.c.to(g,{rot:-7},.2,'out').to(g+.2,{rot:0},.5,'spring');S.sfx(g,'tap',.4);const n=at('b2','no')-.16;cR.turn(n,'no',.5,.8);hingeR.to(n,{s:1.1},.24,'out').to(n+.24,{s:1},.5,'spring');
  const a=at('b2','antibiotic'),pl=cR.F.no.pill;pl.to(a,{y:'-=20',x:'+=14',rot:'+=40'},.18,'out').to(a+.18,{y:'+=900',x:'+=40',rot:'+=300'},.75,'in');S.sfx(a+.12,'pop',.6);S.sfx(a+.8,'thud',.4)}

 // ---------- b3: the same abscess has to wait ----------
 const q3=B.b3.t0,w3=at('b3','wait');
 open.to(q3+.05,{wipe:0},.5,'io');ring.exit(q3+.05,{a:0},.3);S.sfx(q3+.05,'slide',.4);
 cR.turn(q3+.15,'ask',.5,.5);
 cal.to(at('b3','has')-.05,{rot:-5},.16,'out').to(at('b3','has')+.12,{rot:0},.4,'spring');
 cal.page(w3-.16,'Later');
 [[L3,0],[L2,.1],[L1,.18]].forEach(([n,o])=>n.to(w3+o-.3,{s:1.12,y:0},.62,'soft').to(w3+o+.35,{s:1},.4,'sine'));L0.to(w3-.2,{s:1.05,y:0},.6,'soft');S.sfx(w3-.1,'drop',.7);
 les.to(w3+.8,{s:1.16},.3,'sine').to(w3+1.1,{s:1.04},.5,'spring');
 {const n=at('b3','suggests');cR.turn(n,'yes',.5,.9);hingeR.to(n,{s:1.1},.24,'out').to(n+.24,{s:1},.5,'spring');
  const a=at('b3','antibiotic'),pl=cR.F.yes.pill;pl.set(n-.3,{y:-560,rot:-200});pl.to(a-.28,{y:140,rot:-14},.42,'in').to(a+.14,{sy:.72,sx:1.14},.07,'out').to(a+.21,{sy:1,sx:1},.4,'spring');S.sfx(a+.12,'thud',.6);
  les.to(at('b3','right'),{s:1.14},.2,'out').to(at('b3','right')+.2,{s:1.04},.5,'spring')}
 // referral slip folds into a plane and leaves; it comes back in b9
 const planeOf=(o)=>{const g=S.group({z:44,...o});g.add(S.paper('M118 -52 L-112 -34 L-40 2Z',{color:'sky',to:'blue2',lift:16,thick:2}),S.paper('M118 -52 L-40 2 L-30 58Z',{color:'blue',to:'navy2',lift:6,thick:1}),S.paper('M118 -52 L-30 58 L-2 16Z',{color:'blue2',to:'blue',lift:4,thick:1}),S.paper('M118 -52 L-2 16 L64 46Z',{color:'pale',to:'sky',lift:12,thick:2}));return g};
 const u3=at('b3','urgent')-.42,r3=at('b3','referral')-.08,slip=S.paper(G.rrect(-150,-92,300,184,12),{x:846,y:1172,z:40,rot:-3,color:'blue2',to:'blue',lift:22,thick:4,paint:c=>{c.fillStyle=PAL.cream;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(56,700);c.fillText('Referral',0,-6);c.fillStyle='rgba(246,239,221,.55)';c.fillRect(-104,26,208,9);c.fillRect(-104,50,132,9)}});
 slip.from(u3,{x:'+=420',rot:16},.5,'soft');S.sfx(u3,'slide',.6);slip.to(r3-.02,{fold:86,rot:-16},.2,'in').hide(r3+.18);
 const pl3=planeOf({x:846,y:1172,rot:0,s:1.15});pl3.show(r3+.18);pl3.set(-1,{sy:.1}).to(r3+.18,{sy:1},.24,'back');pl3.to(r3+.3,{x:770,y:1186,rot:8},.22,'sine');pl3.to(r3+.5,{x:1290,s:1.3},.62,'in');pl3.to(r3+.5,{y:780,rot:-26},.62,'io');pl3.hide(r3+1.14);S.sfx(r3+.05,'flip',.6);S.sfx(r3+.6,'whoosh',.8);

 // ---------- b4: the two slots fold flat and become the pans of a balance ----------
 const q4=B.b4.t0,PY=704,ARM=292,DROP=330;
 J.to(q4-.12,{y:'+=1000'},.62,'in');J.set(q4+.55,{a:0});S.sfx(q4,'whoosh',.5);
 const balIn=q4+.12,discB=S.paper(G.ellipse(540,930,372),{z:-70,color:'#2b3550',to:'#2f4d7e',lift:26,thick:4}),bal=S.group({z:4});
 discB.from(q4,{s:.2,a:0},.7,'soft');
 cal.to(q4-.1,{x:248,y:PY+DROP+20},.42,'io').to(q4-.02,{fold:87},.36,'in');cal.hide(q4+.34);hingeR.to(q4-.1,{x:680,y:PY+DROP+20},.42,'io').to(q4-.02,{fold:87},.36,'in');hingeR.hide(q4+.34);
 const post=S.paper(`M522 ${PY} L558 ${PY} L570 1170 L510 1170Z`,{color:'gold',to:'gold2',lift:16,thick:5}),beam=S.paper(G.svg(`M${540-ARM-16} ${PY-10} C400 ${PY-40} 680 ${PY-40} ${540+ARM+16} ${PY-10} L${540+ARM+16} ${PY+10} C680 ${PY-6} 400 ${PY-6} ${540-ARM-16} ${PY+10}Z`),{color:'gold',to:'gold2',lift:20,thick:5,px:540,py:PY}),knob=S.paper(G.ellipse(540,PY-10,32),{color:'cream',lift:14,thick:4}),knob2=S.paper(G.ellipse(540,PY-10,15),{color:'gold2',lift:3,thick:2});
 const plinth=S.paper('M316 1168 L764 1168 C776 1168 782 1174 784 1186 L800 1322 L280 1322 L296 1186 C298 1174 304 1168 316 1168Z',{color:'#1b2540',to:'#111a30',lift:20,thick:6});
 const pan=(d,label)=>{const g=S.group({x:540+d*ARM,y:PY}),st=x=>S.paper(G.strip([[0,0],[x,DROP+6]],7),{color:'cream',lift:7,thick:1,rough:.4});
  g.add(S.paper(G.ellipse(0,0,13),{color:'cream',lift:6,thick:2}),st(-156),st(156));
  const t=K.tooth(S,{x:0,y:DROP-76,s:.42,pulp:'pdl'});g.add(t);g.tooth=t;g.acc=S.paper(accessD,accO);t.add(g.acc);
  const f=K.file(S,{x:-105,y:298,s:.7,rot:5.2,len:880});t.add(f);g.file=f;
  g.dish=S.paper(`M-172 ${DROP} L172 ${DROP} C152 ${DROP+74} 84 ${DROP+94} 0 ${DROP+94} C-84 ${DROP+94} -152 ${DROP+74} -172 ${DROP}Z`,{color:'blue2',to:'blue',lift:18,thick:6,paint:c=>{c.fillStyle=PAL.enamel;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(38,700);c.fillText(label,0,DROP+56)}});g.add(g.dish);return g};
 const pL=pan(-1,'Penicillin'),pR=pan(1,'Placebo'),num=S.counter({x:400,y:1246,size:132,color:'yellow',from:62,lift:5}),lab=S.text('people in\n2 small trials',{x:638,y:1246,size:44,lh:1.12,weight:600,color:'enamel',lift:3}),lab0=S.text('placebo trials\nwithout treatment',{x:602,y:1246,size:42,lh:1.14,weight:600,color:'enamel',lift:3});
 bal.add(post,plinth,pL,pR,beam,knob,knob2,num,lab,lab0);lab0.set(-2,{a:0});
 bal.from(balIn,{y:'+=760'},.72,'soft');S.sfx(balIn+.5,'thud',.6);
 const tilt=(t,deg,d=.5,e='sine')=>{const r=deg*R;beam.to(t,{rot:deg},d,e);pL.to(t,{x:540-ARM*Math.cos(r),y:PY-ARM*Math.sin(r)},d,e);pR.to(t,{x:540+ARM*Math.cos(r),y:PY+ARM*Math.sin(r)},d,e)};
 tilt(balIn+.5,2.4,.4);tilt(balIn+.9,-1.6,.5);tilt(balIn+1.4,.8,.5);tilt(balIn+1.9,0,.5);
 num.from(balIn+.35,{a:0,s:.5},.4,'back');lab.from(balIn+.45,{a:0},.3);
 // two thin study sheets behind the post
 const sheetsB=[-1,1].map((d,i)=>{const n=S.paper(G.rect(-66,-92,132,184),{x:540+d*56,y:892+i*26,z:-10,rot:d*7,color:'cream',to:'#e2d6b8',lift:16,thick:3,paint:c=>{c.fillStyle=PAL.blue2;c.fillRect(-50,-74,76,15);c.fillStyle='rgba(42,84,160,.34)';for(let k=0;k<7;k++)c.fillRect(-50,-44+k*18,[100,92,98,70,100,88,56][k],7)}}),t=at('b4',i?'small':'two');n.from(t,{y:'+=420',rot:d*40},.5,'soft').sway({rot:.8,period:5,phase:i*.4});S.sfx(t,'slide',.5);return n});
 // penicillin in one pan, placebo in the other
 const pillA=K.pill(S,{a:'gold',b:'blue2',s:.5,x:104,y:DROP-26,rot:-16}),pillB=K.pill(S,{a:'cream',b:'steel',s:.5,x:104,y:DROP-26,rot:-16});
 pL.add(pillA);pL.kids.splice(pL.kids.indexOf(pL.dish),0,pL.kids.pop());pR.add(pillB);pR.kids.splice(pR.kids.indexOf(pR.dish),0,pR.kids.pop());
 {const t=at('b4','penicillin');pillA.from(t-.2,{y:'-=700',rot:-220},.42,'in');S.sfx(t+.2,'thud',.6);tilt(t+.22,-6.5,.4,'out');pillB.from(t+.42,{y:'-=700',rot:160},.42,'in');S.sfx(t+.84,'thud',.5);tilt(t+.84,4.6,.5,'sine');tilt(t+1.36,-3.4,.5);
  const n=Math.max(t+1.9,at('b4','no')-.1);tilt(n,2.6,.42);tilt(n+.42,-1.6,.42);tilt(n+.84,.9,.45);tilt(n+1.3,-.6,.6);tilt(n+1.9,.6,.8);tilt(n+2.7,-.6,.8);S.sfx(at('b4','difference'),'tick',.5)
  }
 // ---------- b5: nobody has tested the abscess that waits ----------
 {const t=at('b5','that')-.1;[pL,pR].forEach((p,i)=>{p.file.exit(t+i*.14,{x:'+=70',y:'-=900'},.5,'in');p.acc.to(t+.45+i*.14,{wipe:0},.35,'io')});S.sfx(t,'whoosh',.5);
  [pL,pR].forEach((p,i)=>{const b=S.group({x:-44,y:DROP-12,s:.46});b.add(S.paper(G.blob(0,0,86,80,{seed:5+i,amp:.2,lobes:8}),{color:'red',to:'#b2323c',lift:6,thick:3}),S.paper(G.blob(0,0,46,42,{seed:9+i,amp:.18}),{color:'gold',to:'#ee8b45',lift:4,thick:2}));p.add(b);b.from(at('b5','waits')+i*.12,{s:0},.5,'spring').sway({rot:3,period:3})});S.sfx(at('b5','waits'),'pop',.5);
  const n=at('b5','no')-.1;pillA.to(n-.35,{x:'-=60',y:'-=260',rot:'+=200',a:0},.5,'in');pillB.to(n-.28,{x:'+=60',y:'-=260',rot:'-=200',a:0},.5,'in');
  sheetsB.forEach((s,i)=>{const d=i?1:-1;s.to(n+i*.12,{y:'+=640',x:'+='+d*40,rot:d*50},.55,'in');s.t1=n+i*.12+.56});S.sfx(n,'whoosh',.6);
  [-1,1].forEach((d,i)=>{const h=S.paper(G.rect(-66,-92,132,184),{x:540+d*56,y:892+i*26,z:-60,rot:d*7,color:'#0b1122',to:'#0e1730',lift:0,thick:0,rim:-1.6,shadow:0});h.show(at('b4','small')+.6);h.exit(at('b5','that',1)-.05,{a:0},.3)});
  num.to(n,{v:0},.36,'out').to(n+.2,{x:360,s:1.14},.3,'back');lab.to(n,{a:0},.18);lab0.to(n+.2,{a:1},.2);S.sfx(n+.5,'thud',.7);
  tilt(n+.1,2.2,.5);tilt(n+.6,-1.4,.5);tilt(n+1.1,.8,.5)}
 // the advice rests on people
 const q5=at('b5','that',1);bal.exit(q5-.02,{y:'+=820'},.55,'in');discB.to(q5+.05,{s:1.12,y:'-=40'},.7,'io');
 const c5=card({x:540,y:812,z:24,s:1.02},'yes');c5.from(q5+.1,{y:'-=560',rot:-20},.8,'soft');S.sfx(q5+.1,'whoosh',.5);c5.sway({rot:1.2,x:3,period:3.2});
 {const t=q5+.85;c5.to(t,{rot:6},.3,'sine').to(t+.3,{rot:-5},.32,'sine').to(t+.62,{rot:0},.35,'sine')}
 const crowd=[['#8a5a3c','#2b1c16'],['#f0cfae','#8f5c22'],['#c78a69','#1d1614'],['#6b412c','#17110f'],['#e8b990','#c9d3de']].map(([sk,hr],i)=>{const d=i-2,g=S.group({x:540+d*186,y:1002+Math.abs(d)*20,z:26+(i%2?0:8)}),coat=i%2?'pale':'enamel',reach=clamp(-d*26,-40,40);
  const arm=k=>{const hx=k*58+reach*(Math.sign(k)===-Math.sign(d)||!d?1:.6);return[S.paper(G.strip([[k*62,232],[k*86,140],[hx,28]],[52,36]),{color:coat,to:mix(coat,'blue2',.3),lift:10,thick:4}),S.paper(G.blob(hx,10,24,27,{seed:i*2+k+3,amp:.08}),{color:sk,lift:8,thick:3})]};
  g.add(...arm(-1),...arm(1),S.paper(G.rrect(-20,150,40,60,14),{color:mix(sk,'pdl',.18),lift:4}),S.paper('M-92 560 L-92 262 C-92 214 -62 194 -26 188 L26 188 C62 194 92 214 92 262 L92 560Z',{color:coat,to:mix(coat,'blue2',.34),lift:16,thick:5,paint:c=>{c.fillStyle=PAL.blue;c.beginPath();c.moveTo(-25,184);c.lineTo(0,300);c.lineTo(25,184);c.fill();c.strokeStyle='rgba(27,50,102,.45)';c.lineWidth=5;c.beginPath();c.moveTo(-27,188);c.lineTo(0,304);c.lineTo(27,188);c.moveTo(0,304);c.lineTo(0,560);c.stroke()}}),
   ...(i===1?[S.paper('M-58 176 C-78 30 78 30 58 176 C40 190 -40 190 -58 176Z',{color:'#7a4a1c',lift:6,thick:3})]:[]),S.paper(G.ellipse(0,112,47,53),{color:sk,to:mix(sk,'pdl',.14),lift:12,thick:4}),S.paper(['M-50 108 C-56 40 56 40 50 108 C40 78 14 74 -8 80 C-28 84 -44 92 -50 108Z','M-52 126 C-62 38 62 38 52 126 C48 100 40 86 26 74 C6 92 -24 98 -46 96 C-50 106 -50 116 -52 126Z','M-50 100 C-52 46 52 46 50 100 C30 72 -30 72 -50 100Z','M-52 112 C-62 38 62 38 52 112 C44 82 22 68 0 68 C-22 68 -44 82 -52 112Z','M-50 104 C-54 42 54 42 50 104 C36 84 20 88 -14 76 C-30 80 -42 90 -50 104Z'][i],{color:hr,lift:5,thick:3}));
  const t=at('b5','expert')-.18+[.16,.06,0,.09,.2][i];g.from(t,{y:'+=520'},.62,'soft').sway({y:3,rot:.5,period:3.4+i*.3,phase:i*.21});return g});
 S.sfx(at('b5','expert')-.1,'slide',.7);c5.to(at('b5','expert')+.36,{y:'-=22'},.16,'out').to(at('b5','expert')+.52,{y:'+=22'},.4,'bounce');S.sfx(at('b5','expert')+.3,'thud',.5);

 // ---------- b6: 100 slips, 66 of them gold ----------
 const q6=B.b6.t0,desk=S.paper(G.rrect(40,612,1000,712,34),{z:2,color:'#171f34',to:'#1a2947',lift:26,rough:.4,thick:4});
 crowd.forEach((g,i)=>g.exit(q6-.1+Math.abs(i-2)*.04,{y:'+=560'},.45,'in'));discB.exit(q6-.05,{a:0,s:.8},.4);
 desk.from(q6-.06,{y:'+=800'},.6,'soft');S.sfx(q6,'whoosh',.6);
 const COL=10,GX=88,GY=652,DX=57,DY=66,cell=k=>[GX+(k%COL)*DX+22,GY+Math.floor(k/COL)*DY+27],wall=S.group({z:10}),slipShape=G.rrect(-22,-27,44,54,5),
  slipPaint=dark=>c=>{c.fillStyle=dark?PAL.navy2:'#5f86c0';c.fillRect(-30,-30,60,17);c.fillStyle=dark?'rgba(20,33,63,.45)':'rgba(42,84,160,.38)';c.fillRect(-14,-5,28,5);c.fillRect(-14,4,20,5);c.fillStyle=dark?PAL.navy2:PAL.blue2;c.beginPath();c.roundRect(-13,14,26,9,4.5);c.fill()},
  mk=(col,to,dark)=>{const n=S.paper(slipShape,{color:col,to,lift:7,thick:2.4,rough:.4,seed:77,paint:slipPaint(dark),res:1.4});wall.add(n);n.hide(-3);return n},pA=mk('#aebfd6','#8fa6c6',false),pB=mk('yellow','#e2a530',true);
 c5.to(q6-.08,{x:cell(0)[0],y:cell(0)[1],s:.14,rot:0},.5,'io');c5.hide(q6+.44);
 const t23=at('b6','two-thirds'),gold=[],near=[];
 for(let k=0;k<100;k++){const[x,y]=cell(k),o={x,y,color:'#aebfd6',seed:77,lift:7},n=S.paper(slipShape,o),r=rng(k+5);wall.add(n);n.bake=()=>pA.bake();const u=q6+.36+k*.0125;n.from(u,{x:540+(r()-.5)*90,y:1420,rot:(r()-.5)*220,s:1.7},.5,'out');
  // fill from the bottom left, like a level rising; exactly 66 turn gold
  const row=Math.floor(k/COL),rank=(COL-1-row)*COL+k%COL;if(rank<66){const g=S.paper(slipShape,{...o,color:'yellow',lift:10});wall.add(g);g.bake=()=>pB.bake();const v=t23+rank/66*1.15;n.to(v,{flip:90},.12,'in');n.t1=v+.12;g.set(-1,{flip:-90}).show(v+.12);g.to(v+.12,{flip:0},.24,'back');gold.push([g,row,k%COL,rank])}}
 S.sfx(q6+.4,'flip',.5);S.sfx(q6+.8,'flip',.5);S.sfx(q6+1.2,'flip',.4);S.sfx(t23,'flip',.8);S.sfx(t23+.4,'flip',.6);S.sfx(t23+.8,'flip',.6);
 {const t=at('b6','spreading')-.1;gold.forEach(([g,row,c])=>{const u=t+c*.045+(9-row)*.03;g.to(u,{s:1.2},.14,'out').to(u+.14,{s:1},.36,'spring')});S.sfx(t,'tap',.4)}
 const stat=S.group({z:14}),n66=S.counter({x:842,y:890,size:158,suffix:'%',color:'yellow',from:0,lift:9}),t66=S.text('no evidence\nof spread',{x:842,y:1020,size:50,lh:1.12,weight:700,color:'enamel',lift:4});
 stat.add(n66,t66);n66.from(t23-.05,{a:0,s:.6},.35,'back').to(t23,{v:66},1.25,'out');S.sfx(t23+1.25,'tap',.6);t66.from(at('b6','without')-.05,{a:0,y:'+=40'},.4,'soft');
 // time pressure: the clock takes the lower half, its hand sweeps the last slice, a thread ties it to one gold slip
 const tc=at('b6','time');stat.to(tc-.14,{y:'-=176'},.5,'io');
 const clk=K.clock(S,{x:846,y:1128,r:128,z:16});clk.from(tc-.05,{y:'+=560',rot:-20},.6,'soft');S.sfx(tc,'slide',.6);
 const slice=S.dyn((c,t)=>{const p=clk.parts.min.get('rot',t),a0=-120;if(p<=a0+1)return;c.fillStyle='rgba(230,86,91,.82)';c.beginPath();c.moveTo(0,0);c.arc(0,0,108,(a0-90)*R,(p-90)*R);c.closePath();c.fill()});clk.add(slice);clk.kids.splice(2,0,clk.kids.pop());
 clk.parts.hour.set(-2,{rot:-34});clk.parts.min.set(-2,{rot:-120}).to(tc+.42,{rot:0},Math.max(.7,at('b6','linked')-tc-.3),'io');for(let i=0;i<3;i++)S.sfx(tc+.5+i*.28,'tick',.5);
 {const l=at('b6','linked'),tgt=gold.find(q=>q[3]===28)||gold[0],[tx,ty]=cell(tgt[1]*COL+tgt[2]);const th=S.dyn((c,t)=>{const p=E.io(clamp((t-l+.15)/.4));if(p<=0)return;const sag=70*(1-E.spring(clamp((t-l-.2)/.8))),x0=846,y0=1128,x1=lerp(x0,tx,p),y1=lerp(y0,ty,p);for(const[w,k,dy]of[[7,'rgba(4,8,24,.45)',6],[5,PAL.red,0]]){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x0,y0+dy);c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+sag+dy,x1,y1+dy);c.stroke()}if(p>=1){c.fillStyle=PAL.red;c.beginPath();c.arc(tx,ty,9,0,7);c.fill()}c.fillStyle=PAL.red;c.beginPath();c.arc(x0,y0,11,0,7);c.fill()},{z:20});th.show(l-.16);
  tgt[0].to(l+.22,{s:1.75,rot:-6},.2,'out').to(l+.42,{s:1.5,rot:0},.5,'spring');wall.kids.push(wall.kids.splice(wall.kids.indexOf(tgt[0]),1)[0]);S.sfx(l+.2,'tick',.8);
  const q7=B.b7.t0-.16;for(const n of[desk,wall,stat,clk,th]){n.to(q7,{x:'-=1240'},.55,'io');n.t1=q7+.56}S.sfx(q7,'whoosh',.7)}

 // ---------- b7: inflamed pulp, clean bone. both cards say no and stay there ----------
 const q7=B.b7.t0-.16,J7={x:540,y:950,s:1};
 for(const n of[les,L0,L1,L2,L3])n.set(q7-.2,{a:n===les?0:1});hot.set(q7-.2,{a:1});J.set(q7-.2,{a:1,x:1780,y:J7.y,s:J7.s});J.to(q7,{x:540},.62,'out');
 const n7=at('b7','pulpitis');hotGlow.to(n7-.1,{a:1},.4,'out');throb(hot,n7,B.b7.t1-.3,{k:1.075,p:.66});S.sfx(n7,'pop',.5);S.cam.to(n7-.3,{s:1.02,y:-6},1.2,'sine');
 const h7=[-1,1].map(d=>{const h=S.group({x:540+d*196,y:820,z:30}),c=card({x:d*151,rot:d*4},'no');h.add(c);const t=at('b7','the')-.02+(d>0?.1:0);h.from(t,{flip:86,x:540+d*150},.7,'spring');c.sway({rot:1,y:3,period:4.7,phase:d*.2});
  // starts to turn, springs back
  const f=at('b7','flip')-.12;c.c.to(f,{flip:52,s:1.05},.26,'out').to(f+.26,{flip:0,s:1},.75,'spring');c.F.no.mark.to(f+.3,{s:1.2},.12,'out').to(f+.42,{s:1.04},.45,'spring');return{h,c}});
 S.sfx(at('b7','the'),'flip',.6);S.sfx(at('b7','flip')-.1,'flip',.6);S.sfx(at('b7','flip')+.3,'thud',.6);
 const tagL=S.tag('Treated now',{x:196,y:1064,z:42,size:38,color:'cream'}),tagR=S.tag('Must wait',{x:884,y:1064,z:42,size:38,color:'cream'});
 tagL.from(at('b7','no'),{s:.5,a:0},.35,'back');tagR.from(at('b7','even')+.1,{s:.5,a:0},.35,'back');S.sfx(at('b7','no'),'tap',.5);S.sfx(at('b7','even')+.1,'tap',.5);
 {const a=at('b7','antibiotic'),p=K.pill(S,{a:'gold',b:'blue2',s:.66,x:520,y:560,z:38,rot:20});p.show(a-.3);p.to(a-.3,{y:606},.3,'in');p.to(a-.3,{rot:-10},.3,'lin');p.to(a,{x:610,rot:120},.44,'lin').to(a,{y:530},.2,'out').to(a+.2,{y:700},.24,'in');p.to(a+.44,{y:1500,rot:400},.66,'in').to(a+.44,{x:650},.66,'out');p.hide(a+1.12);S.sfx(a,'thud',.7);
  T.to(a,{y:9},.07,'out').to(a+.07,{y:0},.4,'spring')}
 {const w=at('b7','waits');h7[1].h.to(w,{s:1.1},.16,'out').to(w+.16,{s:1},.45,'spring');tagR.to(w,{s:1.12},.16,'out').to(w+.16,{s:1},.45,'spring');h7[0].h.to(w+.06,{s:1.06},.16,'out').to(w+.22,{s:1},.45,'spring');S.sfx(w,'thud',.5)}

 // ---------- b8: the whole patient. jaw shrinks into a cut-paper head ----------
 const q8=B.b8.t0,z8=B.b7.t1-.16,HP=[430,1050];S.cam.to(z8,{s:1,y:0},.6);
 const discH=S.paper(G.ellipse(470,930,330),{z:-64,color:'#d29a3c',to:'#7d5326',lift:26,thick:4});discH.from(z8+.05,{s:.3,a:0},.6,'soft');
 const HG=S.group({z:-5,px:HP[0],py:HP[1]}),skin={color:'#2f59a3',to:'#1d3565',lift:22,thick:6};
 const headP=G.smooth([[505,574],[404,588],[322,634],[282,700],[268,764],[277,800],[254,846],[216,900],[220,922],[258,934],[247,956],[243,974],[272,990],[330,1004],[404,1040],[452,1112],[466,1180],[462,1260],[440,1330],[352,1386],[236,1470],[236,1560],[1030,1560],[1030,1440],[930,1362],[800,1304],[726,1242],[700,1160],[704,1070],[730,966],[748,850],[738,724],[676,626],[592,582]]);
 const head=S.paper(headP,{...skin,paint:c=>{c.strokeStyle='rgba(143,179,230,.55)';c.lineCap='round';c.lineWidth=9;c.beginPath();c.moveTo(286,742);c.quadraticCurveTo(322,722,362,740);c.stroke();// ear
   c.lineWidth=10;c.beginPath();c.moveTo(640,846);c.bezierCurveTo(628,790,694,780,694,836);c.bezierCurveTo(694,876,664,884,662,912);c.stroke();c.lineWidth=7;c.beginPath();c.moveTo(656,842);c.bezierCurveTo(660,816,680,822,674,850);c.stroke()}});
 const lidO=S.paper(G.smooth([[300,786],[330,768],[366,782],[332,798]]),{color:'pale',lift:2,thick:1,paint:c=>{c.fillStyle=PAL.navy;c.beginPath();c.arc(322,783,11,0,7);c.fill()}}),lidC=S.paper(G.strip([[298,784],[330,800],[368,788]],[8,8]),{color:'sky',lift:2,thick:1});
 // spreading infection: torn red layers across the cheek and under the jaw
 const AB=[446,1052],cel=[[532,1050,176,146,.17,21,'#8f2836','#6f1d2c'],[506,1052,136,110,.19,34,'#c93f49','#a52c3a'],[476,1054,96,74,.2,15,'#f07a5c','red']].map(([x,y,rx,ry,amp,seed,a,b])=>S.paper(G.blob(x,y,rx,ry,{seed,amp,lobes:9}),{color:a,to:b,lift:7,thick:3,rough:3,px:AB[0],py:AB[1]}));
 // jaw piece, jointed like a paper puppet at the TMJ
 const TMJ=[622,884],lower=S.group({px:TMJ[0],py:TMJ[1]}),mouth=S.paper('M296 930 L536 930 C546 950 540 984 520 1004 L300 1012Z',{color:'#0f1a36',lift:0,thick:0,rim:0}),chin=S.paper(G.smooth([[268,992],[250,1008],[252,1026],[278,1040],[262,1066],[270,1096],[308,1118],[392,1122],[470,1136],[560,1108],[616,1064],[646,988],[656,900],[634,862],[602,874],[566,944],[500,980],[400,992],[330,1000]]),{...skin,color:'#3a68b6',to:'#254683',lift:9,thick:4,px:TMJ[0],py:TMJ[1]});
 const mand=S.paper('M300 1006 C294 1030 288 1048 290 1066 C292 1088 306 1098 326 1100 C390 1104 450 1102 506 1092 C552 1084 582 1064 598 1032 C614 996 626 948 636 896 C642 868 630 854 614 860 C602 866 604 892 592 896 C582 898 580 868 566 862 C552 860 550 886 546 916 C542 952 536 980 520 1000 C450 1012 370 1012 300 1006Z',{color:'bone',to:'marrow',lift:8,thick:4,paint:c=>{const r=rng(5);for(let i=0;i<120;i++){c.fillStyle='rgba(150,106,56,.45)';c.beginPath();c.ellipse(300+r()*330,870+r()*240,2+r()*4,2+r()*3,r()*3,0,7);c.fill()}}});
 const maxi=S.paper('M284 906 C306 884 350 868 400 858 C462 850 520 858 552 884 C560 912 548 934 524 944 C450 950 366 950 304 946 C294 934 290 920 284 906Z',{color:'bone',to:'marrow',lift:6,thick:4,paint:c=>{const r=rng(8);for(let i=0;i<70;i++){c.fillStyle='rgba(150,106,56,.4)';c.beginPath();c.ellipse(290+r()*260,860+r()*90,2+r()*4,2+r()*3,r()*3,0,7);c.fill()}}});
 const row=(up)=>{const w=[17,16,19,23,23,36,35,32],o=[];let x=306;w.forEach((q,i)=>{const h=i>4?30:i===2?36:32,rt=i>4?44:54,y=up?944:1008,s=up?-1:1,cx=x+q/2,mol=i>4;const d=mol?[[-q/2+1,0],[-q/2,-h*.7],[-q/2+5,-h],[-q/5,-h+5],[0,-h],[q/5,-h+5],[q/2-5,-h],[q/2,-h*.7],[q/2-1,0],[q/2-6,rt*.6],[q/2-10,rt],[3,rt*.4],[-3,rt*.4],[-q/2+9,rt],[-q/2+5,rt*.6]]:[[-q/2+2,0],[-q/2,-h*.75],[-q/2+3,-h],[q/2-3,-h],[q/2,-h*.75],[q/2-2,0],[2,rt],[-2,rt]];o.push(S.paper([d.map(([a,b])=>[cx+a,y+s*b*(up?.92:1)])],{color:'enamel',to:'dentin',lift:4,thick:2,rough:.4}));x+=q+2.4});return o};
 const upT=row(true),loT=row(false),abs8=S.group({x:AB[0],y:AB[1]+4});abs8.add(S.paper(G.blob(0,0,34,29,{seed:5,amp:.18,lobes:7}),{color:'red',to:'#a92a33',lift:4,thick:2}),S.paper(G.blob(0,0,21,18,{seed:9,amp:.18}),{color:'#ee8b45',lift:3,thick:1}),S.paper(G.blob(0,1,11,10,{seed:4,amp:.1}),{color:'#ffd873',lift:2,thick:1}));
 const pin=S.paper(G.ellipse(TMJ[0],TMJ[1]-6,15),{color:'gold',to:'gold2',lift:6,thick:3}),pin2=S.paper(G.ellipse(TMJ[0]-3,TMJ[1]-9,5),{color:'#ffe9a8',lift:1,thick:0});
 // pharynx and gullet as a pale strip, for b9
 const throat=[[592,940],[616,1010],[618,1080],[604,1150],[584,1230],[568,1330],[560,1470]],wOpen=()=>46,wTight=u=>46-36*Math.exp(-Math.pow((u-.47)/.1,2)),tube=S.morph(G.strip(throat,wOpen),G.strip(throat,wTight),{color:'pale',to:'sky',lift:4,thick:2,rough:.4,steps:16}),tubeBg=S.paper(G.strip(throat,66),{color:'#152850',lift:0,thick:0,rim:-1});
 const nodes8=[[566,1172,0],[590,1230,1],[596,1292,2]].map(([x,y],i)=>{const g=S.group({x,y});g.add(S.paper(G.blob(0,0,30,27,{seed:i+3,amp:.1}),{color:'#f0a04c',to:'red',lift:8,thick:4}),S.paper(G.ellipse(-7,-7,8,6),{color:'#ffe0a0',lift:1,thick:0,rim:0}));g.set(-2,{s:.34});return g});
 HG.add(head,lidO,lidC,chin,...cel,...nodes8,tubeBg,tube);
 lower.add(mouth,mand,...loT,abs8);HG.add(lower,maxi,...upT,pin,pin2);
 HG.from(z8,{y:'+=620'},.62,'out');HG.sway({y:2.5,rot:.25,period:5});
 lidC.set(-2,{a:0});tube.set(-2,{a:0});tubeBg.set(-2,{a:0});cel.forEach(n=>n.set(-2,{s:0}));
 // hand over: big jaw shrinks onto the paper head's jaw
 [h7[0].h,tagL,tagR].forEach((n,i)=>n.exit(z8-.04+i*.04,{a:0,x:'-=60'},.26,'in'));hotGlow.to(z8,{a:0},.2);
 les.set(z8+.12,{a:1,s:.2}).to(z8+.12,{s:1.5},.3,'out');hot.to(z8+.1,{a:0},.2);
 J.to(z8,{s:.13,x:AB[0],y:AB[1]-34},.58,'io');J.to(z8+.5,{a:0},.16,'lin');S.sfx(z8,'whoosh',.8);
 h7[1].h.to(z8+.05,{y:806,x:738,s:.94},.5,'io');
 // fever
 const th=S.group({z:22}),TX=106;th.add(S.paper(G.add(G.svg(`M${TX-36} 700 C${TX-36} 652 ${TX+36} 652 ${TX+36} 700 L${TX+36} 1170 C${TX+82} 1200 ${TX+72} 1302 ${TX} 1304 C${TX-72} 1302 ${TX-82} 1200 ${TX-36} 1170Z`)),{color:'cream',to:'#dccfae',lift:20,thick:5,paint:c=>{c.fillStyle='rgba(27,50,102,.7)';for(let i=0;i<9;i++)c.fillRect(TX+16,730+i*46,i%2?12:20,6)}}),S.paper(G.rrect(TX-15,694,30,500,15),{color:'#c9bb98',lift:0,thick:0,rim:-1}),S.paper(G.ellipse(TX,1240,44),{color:'red',to:'#b8353f',lift:3,thick:2}));
 const merc=S.paper(G.rrect(TX-12,712,24,520,12),{color:'red',to:'#c23a44',lift:2,thick:1,dir:'up'});th.add(merc);merc.set(-2,{wipe:.24});th.from(z8+.12,{x:'-=260'},.55,'soft');
 {const f=at('b8','fever');merc.to(f+.02,{wipe:1},.75,'back');S.sfx(f,'slide',.8);
  const m=at('b8','malaise');HG.to(m-.05,{rot:-7},.7,'io');lidO.to(m+.1,{a:0},.12);lidC.to(m+.1,{a:1},.12);
  const c=at('b8','cellulitis');[2,1,0].forEach((k,i)=>cel[k].to(c-.05+i*.17,{s:1},.55,'soft'));S.sfx(c,'tear',.8);abs8.to(c-.1,{s:1.35},.2,'out').to(c+.1,{s:1.15},.4,'spring');
  const n=at('b8','swollen');nodes8.forEach((q,i)=>q.to(n+i*.2,{s:1.18},.26,'out').to(n+i*.2+.26,{s:1},.4,'spring'));S.sfx(n,'pop',.6);S.sfx(n+.2,'pop',.5);S.sfx(n+.4,'pop',.5);
  const g=at('b8','change')-.14,cc=h7[1].c;cc.turn(g,'yes',.52,.9);h7[1].h.to(g,{s:1.05},.24,'out').to(g+.24,{s:.94},.5,'spring');S.sfx(g+.5,'thud',.6);HG.to(g+.1,{rot:-3.5},1,'sine')}
 // treatment + antibiotic, locked together on one slip
 const tray=S.group({x:882,y:1160,z:34}),trayB=S.paper(G.rrect(-156,-112,312,224,24),{color:'cream',to:'#e6d9b8',lift:22,thick:5,rough:.6}),mt=K.tooth(S,{x:-96,y:30,s:.22,pulp:'pdl'});
 {mt.add(S.paper(accessD,accO));const f=K.file(S,{x:-105,y:298,s:.7,rot:5.2,len:880});mt.add(f);
  const pls=S.paper('M-9 -30 L9 -30 L9 -9 L30 -9 L30 9 L9 9 L9 30 L-9 30 L-9 9 L-30 9 L-30 -9 L-9 -9Z',{x:-14,y:14,color:'blue2',lift:5,thick:3,s:1.05}),pp=K.pill(S,{a:'gold',b:'blue2',s:.44,rot:-30,x:84,y:14});tray.add(trayB,mt,pls,pp);
  const t=at('b8','treatment'),p=at('b8','plus'),a=at('b8','antibiotic');tray.from(at('b8',"that's")-.05,{x:'+=420',rot:12},.5,'soft').sway({rot:.9,period:4.6});S.sfx(at('b8',"that's"),'slide',.5);
  mt.from(t-.06,{s:0,rot:-30},.45,'back');S.sfx(t,'tap',.6);f.from(t+.12,{x:'+=60',y:'-=500',a:0},.4,'out');pls.from(p,{s:0,rot:-90},.4,'back');S.sfx(p,'tap',.6);pp.from(a,{y:'-=260',rot:160},.42,'in');S.sfx(a+.36,'thud',.6);tray.to(a+.42,{s:1.08},.12,'out').to(a+.54,{s:1},.4,'spring')}

 // ---------- b9: jaw, throat, voice, door ----------
 const q9=B.b9.t0-.2;th.exit(q9,{x:'-=280'},.4,'in');tray.exit(q9,{x:'+=440'},.4,'in');h7[1].h.exit(q9+.04,{x:'+=440'},.4,'in');nodes8.forEach(q=>q.to(q9,{a:0},.3));
 HG.to(q9,{s:1.2,x:-2,y:-84,rot:0},.7,'io');discH.to(q9,{s:1.14,x:-20,y:-20},.7,'io');lidC.set(q9+.3,{a:1});
 tubeBg.to(q9+.2,{a:1},.3);tube.to(q9+.2,{a:1},.3);
 {const t=at('b9','trismus')+.02;const jawBone=lower;// tries to open twice, stops at a sliver
  for(const lower of[jawBone,chin]){for(let i=0;i<2;i++){const u=t+i*.62;lower.to(u,{rot:-3.4},.2,'out');for(let k=0;k<4;k++)lower.to(u+.2+k*.05,{rot:-3.4+(k%2?.5:-.5)},.05,'lin');lower.to(u+.42,{rot:-.4},.16,'in')}lower.to(t+1.4,{rot:-1.6},.3,'sine')}S.sfx(t+.18,'tap',.7);S.sfx(t+.8,'tap',.6)}
 const bolus=S.paper(G.ellipse(0,0,17),{color:'gold',to:'amber',lift:4,thick:2});HG.add(bolus);HG.kids.splice(HG.kids.indexOf(tube)+1,0,HG.kids.pop());
 {const s=at('b9','swallowing');tube.to(s-.2,{m:1},.6,'io');cel[0].to(s-.2,{s:1.16},.6,'io');S.sfx(s,'slide',.5);bolus.set(-2,{x:592,y:950});bolus.show(s-.42);follow(bolus,[[592,950],[616,1010],[618,1072],[611,1122]],s-.42,.6,E.sine);bolus.to(s+.18,{y:1104},.16,'out').to(s+.34,{y:1122},.3,'bounce').to(s+.8,{y:1106},.2,'out').to(s+1,{y:1122},.3,'bounce')}
 // voice arcs shrink and flatten
 const vo=S.dyn((c,t)=>{const v=at('b9','voice'),d=clamp((t-v-.12)/.7),k=1-E.io(d);if(t<v-.35)return;c.lineCap='round';for(let i=0;i<3;i++){const p=clamp((t-(v-.35)-i*.1)/.22);if(!p)continue;const r=lerp(20+i*19,40+i*36,k),h=lerp(.3,1,k),wob=1+.05*Math.sin(t*22+i)*k;c.save();c.translate(-lerp(4,14,k),0);c.scale(1,h*wob);c.beginPath();c.arc(0,0,r,(180-42)*R,(180+42)*R);c.restore();c.lineWidth=lerp(8,13,k);c.strokeStyle='rgba(4,8,24,.35)';c.save();c.translate(3,5);c.stroke();c.restore();c.lineWidth=lerp(7,11,k);c.strokeStyle=[PAL.cream,PAL.yellow,PAL.cream][i];c.globalAlpha=E.out(p);c.stroke();c.globalAlpha=1}},{x:240,y:984});HG.add(vo);S.sfx(at('b9','voice'),'tap',.4);
 // the plane returns and unfolds into a door
 const DX0=764,DW=262,DY0=640,DH=560,ur=at('b9','urgent'),door=S.group({z:36,px:DX0+DW/2,py:DY0+DH/2}),leaf=S.group({px:DX0+8,py:DY0+DH/2,});
 const lightIn=S.paper(G.rect(DX0+8,DY0+8,DW-16,DH-8),{color:'#ffe9ae',to:'#f0b545',lift:0,thick:0,rim:-1}),frame=S.paper(G.add(G.rect(DX0-22,DY0-22,DW+44,DH+22),G.rect(DX0+4,DY0+4,DW-8,DH+30)),{color:'blue',to:'navy2',lift:18,thick:6});
 leaf.add(S.paper(G.rrect(DX0+6,DY0+6,DW-12,DH-6,4),{color:'blue2',to:'blue',lift:14,thick:5,px:DX0+8}),S.paper(G.tf(G.svg('M-22 -72 L22 -72 L22 -22 L72 -22 L72 22 L22 22 L22 72 L-22 72 L-22 22 L-72 22 L-72 -22 L-22 -22Z'),{x:DX0+DW/2,y:DY0+190}),{color:'cream',lift:5,thick:3}),S.paper(G.ellipse(DX0+DW-40,DY0+330,14),{color:'gold',lift:6,thick:3}));
 const spill=S.dyn((c,t)=>{const p=clamp(leaf.get('flip',t)/62);if(p<=0)return;const g=c.createLinearGradient(0,DY0+DH,0,DY0+DH+150);g.addColorStop(0,`rgba(255,226,150,${.75*p})`);g.addColorStop(1,'rgba(255,226,150,0)');c.fillStyle=g;c.beginPath();c.moveTo(DX0+8,DY0+DH);c.lineTo(DX0+DW-8,DY0+DH);c.lineTo(DX0+DW+70,DY0+DH+150);c.lineTo(DX0-90,DY0+DH+150);c.fill()}),halo=S.glow({x:DX0+DW/2,y:DY0+DH/2,r:420,color:'gold',a:0});
 door.add(halo,spill,lightIn,frame,leaf);
 const pl9=planeOf({x:-200,y:700,rot:10,s:1.1});{const t0=ur-.8;pl9.show(t0);pl9.to(t0,{x:DX0+DW/2-10},.66,'sine');pl9.to(t0,{y:900,rot:-14},.66,'io');pl9.to(t0+.6,{sx:.2,s:1.6,rot:0},.14,'in');pl9.hide(t0+.74);S.sfx(t0,'whoosh',.8);
  door.from(t0+.7,{sx:.12,sy:.4},.42,'back');S.sfx(t0+.72,'flip',.6);const o=Math.max(t0+.98,ur+.12);leaf.to(o,{flip:62},.55,'soft');halo.to(o,{a:.5},.5);S.sfx(o,'thud',.6);
  const tg=S.tag('ED or\noral surgeon',{x:880,y:1262,z:48,size:44,color:'gold'});tg.from(o+.1,{s:.5,a:0},.38,'back');S.sfx(o+.12,'pop',.4);
  // ---------- b10: back into the jaw, treat the tooth ----------
  const q10=B.b10.t0+.12;leaf.to(q10-.18,{flip:0},.3,'in');S.sfx(q10+.08,'thud',.5);door.exit(q10+.1,{x:'+=460'},.42,'in');tg.exit(q10,{x:'+=460'},.42,'in')}
 const q10=B.b10.t0+.12;
 HG.to(q10,{s:3.4,y:'-=120'},.6,'in');HG.to(q10+.28,{a:0},.26,'lin');HG.hide(q10+.6);discH.exit(q10+.1,{a:0,s:1.6},.4);
 // the abscess tooth again, at frame 1 size
 hot.set(q10-.5,{a:0});hotGlow.set(q10-.5,{a:0});les.set(q10-.5,{s:1.04,a:1});open.set(q10-.5,{wipe:0});stream.set(q10-.5,{reveal:0});
 J.set(q10+.1,{a:0,s:.3,x:500,y:1010});J.to(q10+.12,{a:1},.16,'lin').to(q10+.1,{s:.8,x:540,y:976},.62,'soft');S.sfx(q10+.05,'whoosh',.7);
 const t10=q10+.45,tf=Math.max(at('b10','treat'),t10+.62);
 open.to(t10-.05,{wipe:.29},.2,'out').to(t10+.3,{wipe:1},.5,'sine');const f10=file();f10.from(t10-.05,{x:'+=66',y:'-=720'},.38,'out').to(t10+.33,{y:'-=44',x:'+=4'},.11,'sine').to(t10+.44,{y:'+=44',x:'-=4'},.11,'sine').exit(tf-.12,{x:'+=66',y:'-=760'},.3,'in');S.sfx(t10,'slide',.7);
 gp.to(tf+.05,{wipe:1},.75,'io');core.to(tf+.66,{wipe:1},.3,'out');S.sfx(tf,'slide',.5);S.sfx(tf+.85,'tap',.6);
 [[L1,0],[L2,.1],[L3,.18]].forEach(([n,o])=>n.to(tf-.1-o*.4,{s:0,y:-18},1,'io'));L0.to(tf,{s:0,y:-18},1.05,'io');
 J.to(tf+.2,{s:JS,y:JY},.9,'io');S.cam.to(tf+.2,{s:1.03,y:4},2,'sine');
 // the card covers the tooth, springs off, and ends up behind the crown
 const a10=at('b10','antibiotic'),r10=at('b10','replaces'),front=card({x:540,y:850,z:40,rot:3,s:1.12},'yes'),back=card({x:0,y:0},'yes');
 J.add(back);J.kids.splice(J.kids.indexOf(T),1);J.kids.push(T);
 front.from(a10-.24,{x:'+=900',rot:24},.5,'soft');S.sfx(a10-.2,'slide',.7);
 front.to(r10-.1,{x:'+=26',rot:8},.14,'out').to(r10+.04,{x:120,y:800,rot:-20,s:1.02},.36,'out');front.hide(r10+.4);S.sfx(r10,'whoosh',.7);
 back.set(-2,{x:(120-540)/JS,y:(800-JY)/JS,rot:-20,s:1.02/JS});back.show(r10+.4);back.to(r10+.4,{x:-222,y:-112,rot:-11,s:1.02},.55,'soft');back.sway({rot:.8,period:5});S.sfx(r10+.7,'tap',.5);
 const halo10=S.glow({x:540,y:930,r:560,color:'gold',a:0,z:-55});halo10.to(r10+.4,{a:.34},.8,'sine');
};
