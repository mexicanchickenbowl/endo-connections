// 59% vs 94%: one "before and after" photo that turns out to be two photos taped together.
// Gold tape = different studies placed side by side. One blue board = the same clinic or the same trial.
// Steel = old way, yellow = microsurgery. Every bar: 100% = 600 px, standing on the print's lower edge.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
 const B=S.B,at=(b,w,n)=>S.at(b,w,n)-.08,flat={lift:2,thick:0,rim:0,shadow:0};
 const wall=S.world('house',{seed:9})[0];S.dust({n:12});
 S.headline('b1',{sub:'Apical surgery, old way vs microsurgery'}).headline('b2',{sub:'Pooled success, different studies',gold:['gap']})
  .headline('b3',{sub:'12 and 9 studies, none in both'}).headline('b5',{gold:['did','it?']}).headline('b6',{sub:'Complete healing, not randomized'})
  .headline('b7',{sub:'1-year success, P = .056'}).headline('b8',{sub:'Microsurgery only, different studies'}).headline('b9',{sub:'Early results, selected cases'});

 // ------------------------------------------------------------------ anatomy: upper incisor root end, side view.
 // Root points up, facial side to the left. Root axis x=0, level cut at y about -62. o: 0 wide opening .. 1 small; b: 0 steep bevel .. 1 level
 const FX=[[-440,-178],[-330,-160],[-240,-138],[-150,-122],[-60,-117],[60,-118],[160,-116],[260,-111],[470,-104]],
  fx=y=>{let i=0;while(i<FX.length-2&&y>FX[i+1][0])i++;return lerp(FX[i][1],FX[i+1][1],clamp((y-FX[i][0])/(FX[i+1][0]-FX[i][0])))},
  PX=[[-440,352],[-330,322],[-200,284],[-60,244],[80,204],[244,162],[470,122]],
  px=y=>{let i=0;while(i<PX.length-2&&y>PX[i+1][0])i++;return lerp(PX[i][1],PX[i+1][1],clamp((y-PX[i][0])/(PX[i+1][0]-PX[i][0])))},
  hw=y=>56+(y+60)*.07,TOP=-440,BOT=470,GAP=8;
 const span=(f,a,b,d=14)=>{const n=Math.max(1,Math.round(Math.abs(b-a)/d));return[...Array(n+1)].map((_,i)=>{const y=lerp(a,b,i/n);return[f(y),y]})};
 const cutF=b=>lerp(64,-58,b),cutP=b=>lerp(-62,-67,b),cutAt=(b,x)=>{const l=[-hw(cutF(b)),cutF(b)],r=[hw(cutP(b)),cutP(b)];return lerp(l[1],r[1],(x-l[0])/(r[0]-l[0]))},cutRot=b=>Math.atan2(cutP(b)-cutF(b),hw(cutP(b))+hw(cutF(b)))*180/Math.PI;
 const CO=[[0,-165],[-92,-188],[-30,-198],[36,-188],[82,-148],[96,-86],[82,-22],[0,14]],CM=[[0,-137],[-92,-147],[-40,-152],[14,-150],[52,-131],[69,-102],[72,-76],[0,-46]];
 const bone=o=>{const c=CO.map((p,i)=>[lerp(p[0],CM[i][0],o),lerp(p[1],CM[i][1],o)]);c[0][0]=fx(c[0][1]);const e=c[c.length-1];e[0]=hw(e[1])+GAP;
  const yd=lerp(118,-24,o),l=y=>-hw(y)-GAP;
  return[[...span(fx,TOP,c[0][1]-6),...G.smooth(c,false)[0],...span(y=>hw(y)+GAP,e[1]+8,BOT),...span(px,BOT,TOP)],
   [[fx(yd)+1,yd+9],[fx(yd)+10,yd],[l(yd-6)-6,yd-10],[l(yd-6),yd-4],...span(l,yd+6,BOT),...span(fx,BOT,yd+16)]]};
 const root=(b,q=0,qb=0)=>[[...span(y=>-hw(y)+q,BOT,cutF(b)+q*.5+qb),...span(y=>hw(y)-q,cutP(b)+q*.5+qb,BOT)]];
 const cn=y=>9+(y+60)*.022,canal=b=>[[...span(y=>-cn(y),BOT,cutAt(b,-9)+1),...span(cn,cutAt(b,9)+1,BOT)]];
 const hollow=[[...span(y=>fx(y)+3,-250,BOT),[150,BOT],[150,-250]]];
 const PALATE=[[...span(y=>px(y)-12,TOP,BOT),...span(y=>px(y)+34+6*Math.sin(y/38),BOT,TOP)]];
 const FLAP=[G.smooth([[-186,-470],[-176,-400],[-164,-320],[-150,-262],[-144,-226],[-152,-204],[-176,-196],[-204,-206],[-232,-238],[-262,-292],[-290,-360],[-310,-470]])[0]];
 const RAW=[G.smooth([[-186,-470],[-176,-400],[-164,-320],[-150,-262],[-144,-226],[-153,-212],[-168,-222],[-184,-262],[-200,-330],[-214,-470]])[0]];
 const PLUG='M-32 -4 L32 -4 L27 24 C23 42 -23 42 -27 24Z',SLIM='M-13 -4 L13 -4 L12.5 62 Q11 74 0 75 Q-11 74 -12.5 62Z',MID='M-19 -4 L19 -4 L18 40 Q15 52 0 53 Q-15 52 -18 40Z';
 const spots=(()=>{const r=rng(21),o=[];for(let i=0;i<330;i++){const X=r()*470-130,Y=r()*900-430;if((X<70&&Y>-60)||X>px(Y)-22)continue;o.push([X,Y,3.5+r()*8,r()])}return o})();
 const bonePaint=dull=>c=>{for(const[X,Y,R,k]of spots){c.fillStyle=k>.5?'rgba(170,124,68,.8)':'rgba(196,154,94,.75)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.8),R*(1.2-k*.5),k*3,0,7);c.fill();c.fillStyle='rgba(112,72,34,.4)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.55+k*.5),R*.45,k*3,0,7);c.fill()}
  const line=(p,w,s)=>{c.strokeStyle=s;c.lineWidth=w;c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke()};
  line(span(fx,TOP,BOT),34,mix('bone','cream',.5));line(span(px,TOP,BOT),30,mix('bone','cream',.5));line(span(y=>hw(y)+GAP,-30,BOT),12,mix('bone','cream',.42));line(span(y=>-hw(y)-GAP,-30,BOT),9,mix('bone','cream',.42));
  if(dull){c.fillStyle='rgba(120,134,158,.30)';c.fillRect(-400,-500,900,1100)}};
 const hollowPaint=c=>{const g=c.createRadialGradient(0,-70,20,0,-60,210);g.addColorStop(0,'rgba(20,8,8,.55)');g.addColorStop(.5,'rgba(110,36,28,.35)');g.addColorStop(1,'rgba(168,62,46,.6)');c.fillStyle=g;c.fillRect(-300,-300,600,900)};
 const dentPaint=b=>c=>{c.strokeStyle='rgba(150,104,52,.20)';c.lineWidth=2;for(let y=-120;y<BOT;y+=15){c.beginPath();c.moveTo(-cn(y)-2,y+8);c.lineTo(-hw(y),y-7);c.moveTo(cn(y)+2,y+8);c.lineTo(hw(y),y-7);c.stroke()}
  c.strokeStyle='rgba(255,246,220,.95)';c.lineWidth=12;c.beginPath();c.moveTo(-hw(cutF(b))-4,cutF(b));c.lineTo(hw(cutP(b))+4,cutP(b));c.stroke()};
 const amPaint=c=>{c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-12,8,9,3.5,-.3,0,7);c.fill();c.fillStyle='rgba(40,48,60,.35)';for(const[x,y]of[[10,14],[-4,24],[16,4],[-20,18]]){c.beginPath();c.arc(x,y,2.6,0,7);c.fill()}};

 // clip outlines to a convex window so a print can hold a real scene
 const clipTo=(sh,win)=>{let A=0;win.forEach((p,i)=>{const q=win[(i+1)%win.length];A+=p[0]*q[1]-q[0]*p[1]});const sg=A>0?1:-1;return sh.map(poly=>{let p=poly;for(let i=0;i<win.length&&p.length;i++){const a=win[i],b=win[(i+1)%win.length],d=q=>sg*((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0])),o=[];for(let j=0;j<p.length;j++){const u=p[j],v=p[(j+1)%p.length],du=d(u),dv=d(v);if(du>=0)o.push(u);if(du>=0!==dv>=0){const t=du/(du-dv);o.push([lerp(u[0],v[0],t),lerp(u[1],v[1],t)])}}p=o}return p}).filter(p=>p.length>2)};
 // sheet whose outline and print are an exact function of m (0..1), baked in steps
 const param=(fn,o,steps=14)=>{const sd=o.seed||41,mk=m=>{const q=S.paper(fn(m),{...o,seed:sd,paint:o.paintM?o.paintM(m):o.paint});S.nodes.pop();return q},n=S.paper(fn(0),{...o,seed:sd}),c={};n.bakeAt=m=>{const i=Math.round(clamp(m)*steps);return c[i]||(c[i]=mk(i/steps).bake())};return n};
 // the whole root end as stacked sheets. k scale, dx dy offset, win = convex clip window, dull = old photo, live = o and b can be animated (parts.bone / parts.root m)
 const rootEnd=(g,{k=1,dx=0,dy=0,win,o=1,b=1,dull=false,live=false}={})=>{const p={},f=sh=>{const q=G.tf(typeof sh==='string'?G.svg(sh):sh,{x:dx,y:dy,s:k});return win?clipTo(q,win):q},pw=fn=>c=>{c.save();c.translate(dx,dy);c.scale(k,k);fn(c);c.restore()},tint=c=>dull?mix(c,'#8996aa',.26):c,put=n=>{g.add(n);return n};
  p.hollow=put(S.paper(f(hollow),{color:tint('#5a241c'),to:tint('pdl'),...flat,paint:pw(hollowPaint)}));
  p.palate=put(S.paper(f(PALATE),{color:tint('gum'),to:tint(mix('gum','pulp',.3)),lift:7,thick:3}));
  const bo={color:tint('bone'),to:mix(tint('bone'),'marrow',.35),lift:10,thick:5*Math.min(k,1.5),rough:1.6,paint:pw(bonePaint(dull)),res:1.1,seed:31},ro={color:tint(mix('dentin','marrow',.5)),to:mix('dentin','marrow',.75),lift:7,thick:3,rough:.7,seed:32,res:1.2},de={color:tint('dentin'),to:tint(mix('dentin','marrow',.3)),...flat,rough:.5,seed:33,res:1.2},gp={color:'orange',to:mix('orange','rust',.35),...flat,rim:-1,rough:.4,seed:34,res:1.2};
  if(live){p.bone=put(param(m=>f(bone(m)),bo));p.rootParts=[param(m=>f(root(m)),ro),param(m=>f(root(m,7)),{...de,paintM:m=>pw(dentPaint(m))}),param(m=>f(canal(m)),gp)];p.rootParts.forEach(put)}
  else{p.bone=put(S.paper(f(bone(o)),bo));p.rootParts=[S.paper(f(root(b)),ro),S.paper(f(root(b,7)),{...de,paint:pw(dentPaint(b))}),S.paper(f(canal(b)),gp)];p.rootParts.forEach(put)}
  p.plugAt=(shape,o2,bb=b,tilt=0)=>{const n=S.paper(G.tf(G.svg(shape),{s:k}),{x:dx,y:dy+k*(cutAt(bb,0)+1),rot:cutRot(bb)+tilt,lift:3,thick:1.5,rough:.4,px:0,py:0,res:1.6,...o2});put(n);return n};
  p.flap=()=>{put(S.paper(f(RAW),{color:tint('#b9413c'),to:tint('#8e2f2c'),lift:6,thick:2}));put(S.paper(f(FLAP),{color:tint('gum'),to:tint(mix('gum','pulp',.3)),lift:9,thick:5*Math.min(k,1.4),paint:pw(c=>{c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-268,-330);c.quadraticCurveTo(-240,-256,-196,-220);c.stroke()})}))};
  g.parts=p;return p};
 const AM={color:'#9aa3ae',to:'#69727f',paint:amPaint},CR={color:'#fffdf2',to:'#e9dfc4',edge:'#6b4a26'};

 // ------------------------------------------------------------------ the print. Origin = centre, 452 x 676; window 420 x 586; bars stand on the window sill
 const PW=452,PH=676,WX=210,WT=-322,WB=264,WIN=[[-WX-6,WT-6],[WX+6,WT-6],[WX+6,WB+6],[-WX-6,WB+6]],PY=970,PL=314,PR=766,U=6;
 const strip=(str,color)=>S.paper(G.rect(-WX,WB+8,2*WX,58),{color,to:mix(color,'night',.07),lift:2,thick:1.5,rough:.5,paint:c=>{c.fillStyle=PAL.night;c.textAlign='center';c.textBaseline='alphabetic';let z=44;while(measure(str,z,700)>2*WX-30)z--;c.font=font(z,700);c.fillText(str,0,WB+37+z*.35)}});
 const print=({x,y=PY,o=1,b=1,dull=false,name,color,z=0})=>{const g=S.group({x,y,z});
  g.add(S.paper(G.rect(-WX-6,WT-6,2*WX+12,WB-WT+12),{color:dull?'#5b6a82':'#2f64ac',to:dull?'#333f55':'#1c3a73',lift:20,thick:3}));
  const p=rootEnd(g,{win:WIN,dx:-50,dy:20,o,b,dull});
  p.front=()=>{p.flap();p.frame=S.paper(G.add(G.rect(-PW/2,-PH/2,PW,PH),[[[-WX,WT],[WX,WT],[WX,WB],[-WX,WB]]]),{color:dull?'#e9e6dc':'cream',to:dull?'#cfd0cc':'#e9dfc6',lift:9,thick:4,rough:.7});p.strip=strip(name,color);g.add(p.frame,p.strip);return g};
  // result block inside the print, behind the lower border
  p.block=(v,label,col,t0,t1,{w=188,d=.8}={})=>{const h=v*U,X=WX-20-w/2,n=S.paper(G.rrect(-w/2,-h,w,h+4,8),{x:X,y:WB,color:col,to:mix(col,'night',.08),lift:14,thick:4,rough:.4,dir:'up',px:0,py:0,paint:c=>{c.fillStyle=PAL.night;c.textBaseline='alphabetic';let z=100;const wd=q=>measure(label,q,700,-.03*q)+measure('%',q*.5,700)+3;while(wd(z)>w-18)z--;let u=-wd(z)/2;c.font=font(z,700);for(const s of label){c.fillText(s,u,-h+22+z*.74);u+=measure(s,z,700)-.03*z}c.font=font(z*.5,700);c.fillText('%',u+4,-h+22+z*.74)}});
   n.set(-1,{wipe:0}).to(t0,{wipe:1},d,'soft');n.show(t0);S.sfx(t0,'slide',.6);if(t1!==undefined){n.to(t1,{wipe:0},.35,'in');n.t1=t1+.36}
   const i=g.kids.indexOf(p.frame);g.add(n);g.kids.splice(i,0,g.kids.pop());return n};
  return g};


 // ------------------------------------------------------------------ tape: whole strip, and the same strip torn down the middle
 const TW=92,TH=692,sheen=c=>{c.fillStyle='rgba(255,250,220,.30)';c.fillRect(-TW/2+9,-900,9,1800);c.fillStyle='rgba(120,74,10,.16)';for(let y=-400;y<400;y+=9)c.fillRect(-TW/2,y,TW,2.5)},
  zig=(x0,x1,y,d,n=9)=>[...Array(n+1)].map((_,i)=>[lerp(x0,x1,i/n),y+(i%2?d:0)]),tapeShape=(w,h)=>[[...zig(-w/2,w/2,-h/2,-9),...zig(w/2,-w/2,h/2,9)]],
  tapeO={color:'#f7c74f',to:'gold2',lift:7,thick:2,rough:.4};
 const tear=(()=>{const r=rng(14),o=[];let y=-TH/2-4;while(y<TH/2+4){o.push([(o.length%2?1:-1)*(5+r()*17)+Math.sin(y/90)*7,y]);y+=13+r()*30}o.push([4,TH/2+4]);return o})();
 const TN=60,half=(d,w=TW)=>{const g=S.group({x:-d*PW/2}),e=(q=0)=>[[[d*w/2,-TH/2],...tear.map(([x,y])=>[x*(w/TW)-d*q,y]),[d*w/2,TH/2]]];
  g.add(S.paper(e(7),{color:'#fff3cf',lift:9,thick:1,rough:1.4}),S.paper(e(0),{...tapeO,lift:1,thick:1,paint:sheen}));return g};

 // ------------------------------------------------------------------ instruments. Working end at 0,0, drawn in anatomy units
 const steelP=(x0,x1)=>c=>{const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(24,38,66,.5)');g.addColorStop(.35,'rgba(255,255,255,.7)');g.addColorStop(.6,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(24,38,66,.5)');c.fillStyle=g;c.fillRect(-400,-400,800,800)};
 const bur=(k=1,hand=false)=>{const g=S.group({}),q=(sh,o)=>{const n=S.paper(G.tf(typeof sh==='string'?G.svg(sh):sh,{s:k}),{lift:12,thick:2.5,rough:.3,res:1.5,...o,paint:c=>{c.save();c.scale(k,k);o.paint&&o.paint(c);c.restore()}});g.add(n);return n};
  if(hand)q('M-24 -196 L24 -196 L34 -250 L38 -520 L-38 -520 L-34 -250Z',{color:'#8296b4',to:'#4e638a',thick:4,paint:steelP(-38,38)});
  q('M-5 -12 L5 -12 L7 -92 L10 -110 L10 -214 L-10 -214 L-10 -110 L-7 -92Z',{color:'#b9c4d2',to:'#8b99ad',paint:steelP(-10,10)});
  q(G.star(0,0,19,22,16,4),{color:'#a3afbf',to:'#5f6d82',thick:3,paint:c=>{c.lineWidth=3;for(let i=-3;i<=3;i++){c.strokeStyle='rgba(28,40,64,.65)';c.beginPath();c.moveTo(i*7-9,-24);c.quadraticCurveTo(i*8+3,0,i*7+5,24);c.stroke();c.strokeStyle='rgba(255,255,255,.55)';c.beginPath();c.moveTo(i*7-5,-24);c.quadraticCurveTo(i*8+7,0,i*7+9,24);c.stroke()}}});return g};
 // ultrasonic retro-tip: slim, bent near the end so the working part lines up with the canal
 const TIPL=[[0,0],[0,-20],[-1,-38],[-12,-54],[-40,-60],[-90,-62],[-150,-66]];
 const tip=(k=1,hand=false)=>{const g=S.group({}),q=(sh,o)=>{const n=S.paper(G.tf(typeof sh==='string'?G.svg(sh):sh,{s:k}),{lift:12,thick:2.5,rough:.3,res:1.5,...o,paint:c=>{c.save();c.scale(k,k);o.paint&&o.paint(c);c.restore()}});g.add(n);return n};
  if(hand)q('M-206 -88 L-206 -46 L-260 -38 L-560 -34 L-560 -104 L-260 -98Z',{color:'#8296b4',to:'#4e638a',thick:4,paint:c=>{c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-600,-92,400,14);c.fillStyle='rgba(20,34,66,.25)';c.fillRect(-600,-54,400,30);c.fillStyle='#f2bf47';c.fillRect(-250,-110,12,90)}});
  q('M-148 -78 L-160 -86 L-206 -86 L-206 -48 L-160 -48 L-148 -56Z',{color:'#dbe3ed',to:'#9aa8bd',paint:c=>{c.fillStyle='rgba(30,44,74,.4)';for(let x=-200;x<-160;x+=9)c.fillRect(x,-90,3.5,46)}});
  q(G.strip(TIPL,t=>lerp(8.5,20,Math.pow(t,1.3))),{color:'#e6ecf3',to:'#a9b6c8',paint:c=>{c.fillStyle='#e2ae3c';c.fillRect(-9,-40,20,60);c.fillStyle='rgba(120,74,10,.5)';const r=rng(5);for(let i=0;i<40;i++)c.fillRect(-7+r()*14,-38+r()*40,1.8,1.8);c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=3;c.beginPath();c.moveTo(-14,-60);c.lineTo(-150,-71);c.stroke()}});return g};

 // ================================================================== beat 1: one photo, then two
 const duo=S.group({px:540,py:640,order:30}),old=print({x:PL,o:0,b:0,dull:true,name:'old way',color:'steel'}),mic=print({x:PR,name:'microsurgery',color:'yellow'});
 const amOld=old.parts.plugAt(PLUG,AM),crOld=old.parts.plugAt(PLUG,{...CR,color:'#fffdf2'});old.parts.front();
 const crNew=mic.parts.plugAt(SLIM,CR,1,-cutRot(1)),crNew2=mic.parts.plugAt(SLIM,CR,1,-cutRot(1));mic.parts.front();crNew2.t0=crOld.t0=1e9;
 const hL=half(-1),hR=half(1);old.add(hL);mic.add(hR);
 const tape0=S.paper(tapeShape(TW,TH),{...tapeO,x:540,y:PY,paint:sheen});duo.add(old,mic,tape0);
 duo.from(-.55,{rot:-5,y:'-=30'},.75,'soft').to(.2,{rot:1.5},.75,'sine').to(.95,{rot:-.7},.7,'sine').to(1.65,{rot:0},.6,'sine');
 const t94=at('b1','94%'),tN=at('b1','never');
 S.glow({x:PR,y:PY-20,r:560,color:'gold',a:0,order:29}).to(t94,{a:.75},.3,'out').to(t94+.7,{a:0},.6,'sine');
 mic.to(t94,{s:1.045},.28,'back').to(t94+.6,{s:1},.4,'io');S.sfx(t94,'pop',.5);
 tape0.hide(tN+.01);hL.show(tN);hR.show(tN);S.sfx(tN,'tear',.9);
 // hinge at the bottom: the gap opens from the top down
 const tHd=at('b1','head-to-head');
 old.to(tN,{rot:-3.2,x:PL-24,y:PY+7,s:.962},.7,'back').to(tHd,{rot:-4.4,x:PL-30},.5,'back');mic.to(tN,{rot:3.2,x:PR+24,y:PY+7,s:.962},.7,'back').to(tHd,{rot:4.4,x:PR+30},.5,'back');
 const flag=S.group({x:-PW/2+16,y:-PH/2-2});flag.add(S.paper('M-30 0 L26 -4 C24 50 8 88 -10 128 C-18 150 -20 168 -18 186 L-30 172 L-40 194 L-52 174 L-64 188 L-74 168 C-74 138 -62 112 -48 82 C-36 54 -30 30 -30 0Z',{...tapeO,color:'#ffdb74',to:'#c98a1a',lift:20,thick:2,paint:c=>{c.strokeStyle='rgba(255,250,220,.5)';c.lineWidth=7;c.beginPath();c.moveTo(-18,0);c.bezierCurveTo(-20,50,-34,80,-50,118);c.quadraticCurveTo(-60,144,-62,180);c.stroke();c.fillStyle='rgba(120,74,10,.15)';for(let y=4;y<190;y+=9)c.fillRect(-90,y,130,2.5)}}));mic.add(flag);flag.show(tN).from(tN,{rot:-70,s:.4},.9,'spring').sway({rot:7,period:2.1});
 S.cam.to(.1,{s:1.018},2,'sine').to(tN-.05,{s:1.012},.5,'out').to(B.b2.t0-.1,{s:1,y:0},.7);

 // ================================================================== beat 2: taped back up for the famous numbers
 const tM=at('b2','meta-analysis'),t59=at('b2','59%'),t942=at('b2','94%');
 old.to(tM-.25,{rot:0,x:PL,y:PY,s:1},.32,'in');mic.to(tM-.25,{rot:0,x:PR,y:PY,s:1},.32,'in');flag.exit(tM-.3,{s:0},.25);S.sfx(tM+.05,'thud',.6);
 const tape1=S.paper(tapeShape(TN,TH),{...tapeO,x:540,y:PY,paint:sheen,seed:5});duo.add(tape1);tape1.from(tM+.02,{y:'-=520',rot:14,s:1.25,lift:34},.38,'out');hL.hide(tM+.36);hR.hide(tM+.36);S.sfx(tM+.36,'tap',.8);
 const tS=at('b3','separate'),tK=at('b3','stacks');
 old.parts.block(59,'59','steel',t59-.04,tS-.15);mic.parts.block(94,'94','yellow',t942-.04,tS-.1,{d:1});
 {const u=at('b2','traditional');old.to(u,{s:1.05,x:PL-10},.25,'back').to(u+.55,{s:1,x:PL},.35,'io');const v=at('b2','microsurgery');mic.to(v,{s:1.05,x:PR+10},.25,'back').to(v+.5,{s:1,x:PR},.35,'io')}
 duo.to(t942+.55,{y:5},.09,'out').to(t942+.64,{y:0},.35,'spring');

 // ================================================================== beat 3: each photo is only the cover of its own stack
 tape1.to(tS,{rot:-9,lift:30},.16,'out').exit(tS+.16,{y:'-=900',rot:26},.42,'in');S.sfx(tS,'tear',.6);
 old.to(tS+.05,{x:246},.45,'back');mic.to(tS+.05,{x:834},.45,'back');
 const CW=396,CH=220,ST=41,FL=1312,yF=FL-CH/2,cardsL=[],cardsR=[];
 [[12,246,'steel',cardsL,old,'12'],[9,834,'yellow',cardsR,mic,'9']].forEach(([n,X,col,arr,pr,lab],d)=>{const r=rng(60+d);
  for(let i=0;i<n;i++){const front=i===n-1,rot=front?0:(r()-.5)*2.4,q=S.paper(G.rrect(-CW/2,-CH/2,CW,CH,10),{x:X+(front?0:(r()-.5)*10),y:yF,rot,order:20+i*.1,color:mix(col,i%2?'white':'night',i%2?.16:.05),to:mix(col,'night',.12),lift:9,thick:3,rough:.5,px:0,py:0,paint:c=>{if(!front){c.fillStyle='rgba(20,27,44,.62)';c.fillRect(-CW/2+20,-CH/2+13,[150,196,170,128][i%4],9);c.fillStyle='rgba(20,27,44,.28)';c.fillRect(-CW/2+20,-CH/2+28,[320,290,340,304][(i+d)%4],6);return}c.fillStyle=PAL.night;c.textAlign='left';c.textBaseline='alphabetic';c.font=font(35,700);c.fillText(d?'microsurgery':'old way',-34,-66);c.font=font(118,700);c.fillText(lab,-39,36);c.font=font(40,600);c.fillText('studies',-34,86)}});
   const t0=tK-.02+(n-1-i)*.055;q.show(tK-.2).to(t0,{y:yF-(n-1-i)*ST},.42,'back');q.to(B.b4.t0-.18+i*.018,{y:'+=1000',rot:rot+(d?9:-9)},.55,'in');q.t1=B.b4.t0+.7;arr.push(q)}
  pr.to(tK-.22,{s:.285,x:X-122,y:yF-2,rot:d?2.5:-2.5},.45,'io').to(B.b4.t0-.1,{y:'+=1000'},.5,'in');S.sfx(tK+d*.2,'flip',.7)});

 // nothing in the overlap: an empty dashed card
 const tNo=at('b3','none'),tBo=at('b3','both');
 const empty=S.dyn(c=>{c.lineCap='round';c.setLineDash([17,15]);c.lineWidth=5;c.strokeStyle=PAL.enamel;c.fillStyle='rgba(12,18,36,.55)';c.beginPath();c.roundRect(-81,-125,162,250,14);c.fill();c.stroke();c.setLineDash([]);c.fillStyle=PAL.enamel;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(138,700);c.fillText('0',0,32);c.font=font(38,600);c.fillText('in both',0,88)},{x:540,y:1010,order:34,py:-125});
 empty.from(tNo-.05,{y:'-=640',rot:-16},.6,'bounce').to(tBo,{rot:7},.22,'out').to(tBo+.22,{rot:-5},.3,'sine').to(tBo+.52,{rot:2},.3,'sine').exit(B.b4.t0-.28,{y:'+=900',rot:24},.5,'in');S.sfx(tNo+.1,'drop',.6);

 // ================================================================== beat 4: one operation, rebuilt part by part
 const k4=1.75,BX=566,BY=1012,tb=B.b4.t0,big=S.group({x:BX,y:BY,order:12}),bp=rootEnd(big,{k:k4,live:true}),am4=bp.plugAt(PLUG,AM,0),cr4=bp.plugAt(SLIM,CR,1,-cutRot(1));bp.flap();
 big.from(tb-.3,{y:'+=980'},.8,'soft');S.sfx(tb-.2,'whoosh',.6);
 S.cam.to(tb+.2,{s:1.05,y:-6},1.6,'sine');
 const bur4=bur(k4,true);bur4.o.order=13;bur4.set(-1,{x:BX-26*k4,y:BY-22*k4,rot:-47});bur4.from(tb-.05,{x:'-=520',y:'-=420'},.7,'soft').sway({x:2.4,y:1.2,period:.17});
 const tW=at('b4','smaller'),tV=at('b4','shallower'),tU=at('b4','ultrasonic'),tH=at('b4','high'),tG=at('b4','magnification'),tA=at('b4','no');
 bur4.to(tW-.12,{x:BX-205*k4,y:BY-150*k4,rot:-58},.5,'io');
 bp.bone.to(tW,{m:1},.95,'io');S.sfx(tW,'slide',.8);
 {const T0=tV,d=.95,N=12;for(const n of bp.rootParts)n.to(T0,{m:1},d,'io');for(let i=0;i<N;i++){const m=E.io((i+1)/N);am4.to(T0+d*i/N,{y:k4*(cutAt(m,0)+1),rot:cutRot(m)-12*m},d/N,'lin')}}S.sfx(tV,'slide',.8);
 bur4.exit(tU-.2,{x:'-=420',y:'+=60',rot:-90},.42,'in');
 const tip4=tip(k4,true);tip4.o.order=13;tip4.set(-1,{x:BX,y:BY-70*k4});tip4.from(tU,{x:'-=640'},.55,'soft').sway({x:1.6,period:.11}).exit(tH+.05,{x:'-=760'},.45,'in');S.sfx(tU,'whoosh',.6);
 // lens: the same root end drawn again, larger, cut to the glass
 const LR=212,MAG=1.6,LY=BY-52*k4,lens=S.group({x:BX,y:LY,order:14}),glass=S.group({}),circ=G.ellipse(0,0,LR+8,LR+8,72)[0];
 const lp=rootEnd(glass,{k:k4*MAG,dy:52*k4*MAG,win:circ});lens.add(glass);
 const ring=K.magnifier(S,{x:0,y:0,r:LR,z:0,rot:-38});lens.add(ring);
 const am5=lp.plugAt(PLUG,AM,1,-12),cr5=lp.plugAt(SLIM,CR,1,-cutRot(1));glass.kids=glass.kids.filter(q=>q!==am5&&q!==cr5);for(const q of[am5,cr5]){q.parent=null;S.nodes.push(q)}
 const over=S.group({});over.add(cr5,am5);glass.add(cr5);lens.add(over);
 const tL=tH+.62;lens.from(tH+.05,{x:'+=900',y:'+=220',rot:16},.6,'soft');glass.show(tL).set(-1,{s:1/MAG}).to(Math.max(tL,tG),{s:1},.6,'back');over.show(tL).set(-1,{s:1/MAG}).to(Math.max(tL,tG),{s:1},.6,'back');S.sfx(tH+.1,'whoosh',.6);S.sfx(Math.max(tL,tG),'pop',.6);
 am5.exit(tA,{x:'-=330',y:'-=250',rot:-230},.42,'out');am4.hide(tL+.1);S.sfx(tA,'pop',.7);
 cr5.from(tA+.3,{y:'-=300',a:0},.42,'bounce');cr4.show(tA+.3);S.sfx(tA+.55,'tap',.8);

 // ================================================================== beat 5: every new part at once, so no part gets the credit
 const t5=B.b5.t0,tQ=at('b5','which'),tD=at('b5','did'),tK5=at('b5','work');
 big.exit(t5-.12,{y:'+=1000'},.55,'in');lens.exit(t5-.12,{y:'+=1100',rot:-20},.55,'in');S.cam.to(t5-.2,{s:1,y:0},.8);
 const HY=600,xs5=[132,338,546,752,956],len=[232,182,204,196,248],bundle=S.group({order:15,px:540,py:985}),thr=[];
 const bits=[g=>{const q=S.paper(G.add([[[-90,4],[-32,-4],[36,2],[92,-3],[90,180],[95,378],[22,370],[-42,379],[-95,372],[-90,170]]],G.ellipse(2,186,37,41)),{color:'bone',to:mix('bone','marrow',.35),lift:14,thick:8,rough:2.4,paint:c=>{const r=rng(8);for(let i=0;i<74;i++){const X=r()*184-92,Y=r()*372,R=4+r()*9;if(Math.hypot(X-2,Y-186)<58)continue;c.fillStyle='rgba(170,124,68,.8)';c.beginPath();c.ellipse(X,Y,R,R*.72,r()*3,0,7);c.fill();c.fillStyle='rgba(112,72,34,.4)';c.beginPath();c.ellipse(X-1,Y-2,R*.7,R*.4,r()*3,0,7);c.fill()}c.strokeStyle=mix('bone','cream',.62);c.lineWidth=15;c.beginPath();c.ellipse(2,186,44,48,0,0,7);c.stroke()}});g.add(q)},
  g=>{const K5=1.36,Y5=172,f=(sh,win)=>clipTo(G.tf(sh,{s:K5,y:Y5}),win),pw=fn=>c=>{c.save();c.translate(0,Y5);c.scale(K5,K5);fn(c);c.restore()},W1=[[-130,0],[130,0],[116,398],[-116,386]],cem={color:mix('dentin','marrow',.5),to:mix('dentin','marrow',.75),lift:14,thick:5,rough:.7},den={color:'dentin',to:mix('dentin','marrow',.3),...flat};
   const tipO='M-73 60 C-72 24 -46 0 -16 -4 C22 -6 68 18 75 60Z',tipD='M-63 60 C-60 32 -40 10 -15 6 C18 4 58 28 65 60Z';
   const cap=S.group({y:6});cap.add(S.paper(tipO,cem),S.paper(tipD,den),S.paper('M-9 60 L9 60 L3 22 Q-1 10 -6 22Z',{color:'orange',...flat}));
   g.add(cap,S.paper(f(root(1),W1),cem),S.paper(f(root(1,7),W1),{...den,paint:pw(dentPaint(1))}),S.paper(f(canal(1),W1),{color:'orange',to:mix('orange','rust',.35),...flat,rim:-1}))},
  g=>{const q=tip(1.95);q.set(-1,{x:-16,y:412,rot:73});g.add(q)},
  g=>{g.add(S.paper(G.rrect(-17,190,34,205,16),{color:'gold2',to:'#a86f14',lift:14,thick:6}),S.paper(G.ellipse(0,100,72),{color:'#c3dbf7',to:'#6f9edb',lift:3,thick:0,a:.72,paint:c=>{c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-24,72,30,11,-.7,0,7);c.fill()}}),S.paper(G.add(G.ellipse(0,100,98),G.ellipse(0,100,70)),{color:'gold',to:'gold2',lift:14,thick:7}))},
  g=>{g.add(S.paper('M-56 4 L56 0 L53 262 C52 326 30 352 0 352 C-30 352 -52 326 -53 262Z',{...CR,to:'#e2d5b4',edge:'#7a5a34',lift:14,thick:8,rough:.8,paint:c=>{c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-32,120,7,86,.02,0,7);c.fill();c.fillStyle='rgba(140,110,66,.28)';const r=rng(3);for(let i=0;i<34;i++){c.beginPath();c.arc(-44+r()*88,16+r()*310,1.5+r()*2.4,0,7);c.fill()}}}))}];
 bits.forEach((fn,i)=>{const g=S.group({x:xs5[i],y:HY}),L=len[i],th=S.paper(G.rect(-2.5,-60,5,L+72),{color:'cream',lift:6,thick:0,rough:.2}),b=S.group({y:L});fn(b);g.add(th,b);thr.push(th);bundle.add(g);
  g.from(t5+.24+i*.1,{x:BX,y:HY+230,s:.2},.62,'back').sway({rot:1.7,period:2.7+i*.31,phase:i*.21});S.sfx(t5+.32+i*.1,'tick',.5);
  const u=tQ+i*.17;g.to(u,{y:'-=16'},.12,'out').to(u+.12,{y:HY},.3,'sine');
  g.to(tD-.05,{x:540+[-232,-112,10,112,226][i],y:HY+[4,54,14,32,-10][i]+14,s:.88},.42,'io');th.to(tD,{a:0},.25)});
 S.glow({x:xs5[0]-60,y:985,r:330,color:'#ffe6a0',a:0,order:16}).to(tQ-.08,{a:.95},.12).to(tQ-.02,{x:xs5[4]+40},.86,'sine').to(tQ+.8,{a:0},.2);
 const band=S.paper(G.tf(tapeShape(TW*1.25,720),{rot:87}),{...tapeO,x:540,y:1005,lift:16,thick:3,px:0,py:0,dir:'right',paint:c=>{c.save();c.rotate(87*Math.PI/180);c.scale(1.25,1);sheen(c);c.restore()}});bundle.add(band);band.set(-1,{wipe:0}).to(tK5-.02,{wipe:1},.38,'out');band.show(tK5-.03);S.sfx(tK5,'slide',.8);
 bundle.to(tD-.05,{s:1.14},.42,'io').to(tK5+.3,{s:1.07},.1,'out').to(tK5+.4,{s:1.14},.3,'spring');

 // ================================================================== beat 6: same clinic, same filling, one board, no tape
 const t6=B.b6.t0,tCh=at('b6','chart'),tC=at('b6','closer'),tOne=at('b6','one'),tCl=at('b6','clinic'),tSF=at('b6','same'),tFar=at('b6','far'),XA=290,XB=790,tR=at('b7','randomized');
 bundle.exit(t6-.12,{y:'+=1100',rot:14},.6,'in');S.sfx(t6,'drop',.5);
 for(const[n,x0,x1,x2,d]of[[old,-330,196,XA,-1],[mic,1410,884,XB,1]])n.set(t6-.2,{x:x0,y:PY,s:1.03,rot:d*12}).to(t6+.12,{x:x1,rot:d*4},.95,'soft').to(tC,{x:x2,rot:d*1.2},.6,'io').to(tCl,{s:1,rot:0},.28,'in');
 amOld.to(t6-.2,{a:0},0);crNew.hide(t6-.2);
 const board=S.paper(G.rrect(-522,-350,1044,700,30),{x:540,y:PY,order:8,color:'#3a6fc0',to:'#244b8d',lift:26,thick:7,rough:.6,px:0,py:0,paint:c=>{c.strokeStyle='rgba(244,236,220,.55)';c.lineWidth=3.5;c.setLineDash([16,12]);c.beginPath();c.roundRect(-508,-336,1016,672,20);c.stroke()}});
 board.from(tOne-.1,{y:'+=900'},.5,'soft');S.sfx(tOne-.05,'slide',.7);S.sfx(tCl+.26,'thud',.8);
 const lab=(str,t0,t1)=>{const n=S.tag(str,{x:540,y:654,size:42,color:'cream',order:40});n.from(t0,{s:.4,a:0},.35,'back');n.exit(t1,{a:0,s:.6},.2);return n};
 lab('one clinic',tCl+.12,tR-.1);
 crOld.from(tSF,{y:'-=300'},.5,'bounce');crNew2.from(tSF,{y:'-=300'},.5,'bounce');S.sfx(tSF+.18,'tap',.8);
 old.parts.block(44.2,'44','steel',tFar-.05,tR-.42);mic.parts.block(91.1,'91','yellow',tFar-.05,tR-.38,{d:1.25});

 // ================================================================== beat 7: exact twins, only the tip differs
 const twA=print({x:XA,o:.5,b:.6,name:'bur',color:'steel'});twA.parts.plugAt(MID,CR,.6,-cutRot(.6)*.6);twA.parts.front();
 const twB=print({x:XB,o:.5,b:.6,name:'ultrasonic tip',color:'yellow'});twB.parts.plugAt(MID,CR,.6,-cutRot(.6)*.6);twB.parts.front();
 for(const[a,b,i]of[[old,twA,0],[mic,twB,1]]){const u=tR-.02+i*.12;a.to(u,{flip:90},.2,'in').to(u+.21,{x:-600,flip:0},0);b.o.order=30;b.show(u+.2).set(-1,{flip:-90}).to(u+.2,{flip:0},.34,'out')}S.sfx(tR,'flip',.9);
 lab('one trial',tR+.35,B.b8.t0-.15);
 const tBu=at('b7','bur'),tUl=at('b7','ultrasonic'),tSm=at('b7','smaller'),tJ=at('b7','just'),tMi=at('b7','missed'),cy7=PY+20+cutAt(.6,0);
 {const u=at('b7','trial'),eq=S.group({x:540,y:PY-10,order:39});eq.add(S.paper(G.ellipse(0,0,66),{color:'cream',to:'#e2d3ad',lift:20,thick:6}),S.paper(G.add(G.rrect(-32,-22,64,15,5),G.rrect(-32,8,64,15,5)),{color:'navy',lift:2,thick:1,shadow:0}));eq.from(u,{s:0,rot:-90},.5,'back').to(at('b7','only'),{s:1.16},.18,'out').to(at('b7','only')+.2,{s:1},.3,'io').exit(tBu-.05,{s:0,rot:90},.28,'in');S.sfx(u,'pop',.7)}
 const bur7=bur(1.12);bur7.o.order=33;bur7.set(-1,{x:XA-58,y:cy7-26,rot:-40}).from(tBu,{y:'-=520',x:'-=120'},.55,'soft').sway({x:1.3,period:.16});S.sfx(tBu+.2,'tick',.8);
 const tip7=tip(1.0);tip7.o.order=33;tip7.set(-1,{x:XB-50,y:cy7-9}).from(tUl,{y:'-=520',x:'-=40'},.55,'soft').sway({x:1.1,period:.11});S.sfx(tUl+.2,'tick',.8);
 twA.parts.block(70.9,'70.9','steel',tSm-.05,B.b8.t0-.3,{w:206});twB.parts.block(80.5,'80.5','yellow',tSm-.05,B.b8.t0-.3,{w:206,d:.95});
 const yA=PY+WB-70.9*U,yB=PY+WB-80.5*U,xR=XB+WX-20-206;
 const step=S.dyn((c,t)=>{const p=E.out(clamp((t-tSm-.85)/.4)),q=E.out(clamp((t-tSm-1.1)/.3));c.strokeStyle=PAL.enamel;c.lineWidth=5;c.lineCap='round';c.shadowColor='rgba(6,10,24,.8)';c.shadowBlur=8;c.setLineDash([13,13]);c.beginPath();c.moveTo(XA+WX-14,yA);c.lineTo(lerp(XA+WX-14,xR-6,p),yA);c.stroke();c.setLineDash([]);if(q>0){c.beginPath();c.moveTo(xR-14,yA);c.lineTo(xR-14,lerp(yA,yB,q));c.moveTo(xR-26,lerp(yA,yB,q));c.lineTo(xR-4,lerp(yA,yB,q));c.stroke()}},{order:35});step.show(tSm+.8).exit(B.b8.t0-.35,{a:0},.2);
 const chk=S.paper(D.check,{x:XA+110,y:yA-52,s:.56,order:36,color:'green',to:mix('green','navy',.3),lift:14,thick:6,px:0,py:0});
 chk.from(tJ-.75,{y:'-=260',a:0},.4,'bounce').to(tJ-.12,{x:xR-112},.5,'out').to(tMi,{rot:22,x:'-=6'},.2,'in').to(tMi+.2,{rot:-118,x:'-=60',y:'+=70'},.4,'in').exit(tMi+.6,{y:'+=620',rot:-200},.45,'in');S.sfx(tJ-.1,'slide',.5);S.sfx(tMi+.3,'drop',.7);

 // ================================================================== beat 8: two groups of microsurgery studies, taped because they are different studies
 const t8=B.b8.t0,tMt=at('b8','meta-analysis'),tLo=at('b8','lower'),t80=at('b8','80%'),tFi=at('b8','five'),t9=B.b9.t0;
 board.exit(t8-.12,{y:'+=900'},.5,'in');twA.exit(t8-.1,{x:'-=700',rot:-10},.45,'in');bur7.exit(t8-.1,{x:'-=700'},.42,'in');twB.exit(t8-.1,{x:'+=720',rot:10},.45,'in');tip7.exit(t8-.1,{x:'+=720'},.42,'in');
 mic.set(t8-.08,{x:540,y:PY-1100,s:1,rot:5,flip:0}).to(t8+.12,{y:PY,rot:0},.7,'soft').to(t8+.85,{s:1.03},.8,'sine');S.sfx(t8,'whoosh',.6);
 const ck=S.group({x:540,y:PY,order:28}),CR8=346;ck.add(S.paper(G.ellipse(0,0,CR8,CR8,120),{color:'gold',to:'gold2',lift:26,thick:8,rough:.4}),S.paper(G.ellipse(0,0,CR8-24,CR8-24,120),{rough:.4,color:'#22355c',to:'#1a2847',lift:2,thick:0,rim:-1,paint:c=>{c.fillStyle=PAL.enamel;for(let i=0;i<60;i++){c.save();c.rotate(i*Math.PI/30);const b=i%5===0;c.globalAlpha=b?1:.5;c.fillRect(b?-5:-2,-CR8+36,b?10:4,b?44:20);c.restore()}}}));
 const hand=S.paper(G.poly([[-9,40],[9,40],[4,-CR8+48],[-4,-CR8+48]]),{color:'#ffd766',to:'gold2',lift:9,thick:2,px:0,py:0,rough:.3});ck.add(hand);ck.from(t8+.42,{s:.4,rot:-60},.7,'back').exit(tMt-.12,{s:.3,a:0},.32,'in');hand.set(-1,{rot:-100}).to(t8+.45,{rot:330},tMt-t8-.45,'sine');
 const mic2=print({x:PR,name:'5 years or more',color:'yellow'});mic2.parts.plugAt(SLIM,CR,1,-cutRot(1));mic2.parts.front();mic2.o.order=29;
 mic2.show(tMt-.1).set(-1,{x:540}).to(tMt-.06,{x:PR},.5,'back');mic.to(tMt-.06,{x:PL,s:1},.5,'back');S.sfx(tMt,'flip',.8);
 const su=strip('under 5 years','yellow');mic.add(su);su.from(tMt+.1,{wipe:0},.2,'out');su.o.dir='right';
 const tape2=S.paper(tapeShape(TN,TH),{...tapeO,x:540,y:PY,order:41,paint:sheen,seed:6});tape2.from(tMt+.5,{y:'-=560',rot:-12,s:1.25,lift:34},.36,'out').hide(t9);S.sfx(tMt+.84,'tap',.8);
 mic.parts.block(90,'90','yellow',tLo-.05,t9-.05);mic2.parts.block(80,'80','yellow',t80-.05);
 // age the right print
 const sep=S.paper(G.rect(-WX,WT,2*WX,WB-WT),{color:'#c98f2f',to:'#8a5a1c',a:.42,lift:0,shadow:0,thick:0,rim:0});sep.set(-1,{a:0}).to(tFi,{a:.42},.9,'sine');mic2.add(sep);mic2.kids.splice(mic2.kids.indexOf(mic2.parts.frame)-1,0,mic2.kids.pop());
 // corners fold in: the corner itself opens onto the real backdrop, then the paper's back is drawn folded over
 const curl=(cx,cy,sy,sz)=>{const g=S.dyn((c,t)=>{const p=E.soft(clamp((t-tFi-.05)/.85))*sz;if(p<2)return;const w=wall.sp;
   c.save();c.beginPath();c.moveTo(-p,-34*sy);c.lineTo(44,-34*sy);c.lineTo(44,p*sy);c.lineTo(0,p*sy);c.lineTo(-p,0);c.closePath();c.clip();if(w&&wall._scr){c.setTransform(...wall._scr);c.globalAlpha=1;c.drawImage(w.face,w.x,w.y,w.w,w.h)}c.restore();
   c.save();c.shadowColor='rgba(4,8,24,.6)';c.shadowBlur=16;c.shadowOffsetX=-5;c.shadowOffsetY=7;const q=c.createLinearGradient(-p*.5,p*.5*sy,-p*.95,p*.95*sy);q.addColorStop(0,'#a98246');q.addColorStop(.3,'#f3e2b8');q.addColorStop(1,'#cfae74');c.fillStyle=q;c.beginPath();c.moveTo(-p,0);c.lineTo(0,p*sy);c.quadraticCurveTo(-p*.5,p*.86*sy,-p*.93,p*.95*sy);c.quadraticCurveTo(-p*.84,p*.5*sy,-p,0);c.fill();c.restore()},{x:cx,y:cy});mic2.add(g)};
 curl(PW/2,-PH/2,1,112);curl(PW/2,PH/2,-1,62);S.sfx(tFi,'slide',.5);

 // ================================================================== beat 9: the better operation, without the gold frame
 const tBe=at('b9','better'),tTr=at('b9','94%'),tSe=at('b9','selected'),tLi=at('b9','lifetime');
 const h9=half(-1,TN);mic.add(h9);h9.show(t9);S.sfx(t9,'tear',.7);
 mic2.exit(t9+.02,{x:'+=720',rot:14},.55,'in');mic.to(t9+.02,{rot:-2.5},.3,'out');su.to(tBe-.25,{wipe:0},.3,'in');
 mic.to(tBe-.1,{x:540,rot:0,s:.925},.65,'back');
 amOld.to(t9,{a:1},0);crOld.to(t9,{a:0},0);old.set(t9,{x:-330,y:PY+26,s:.84,rot:-16,flip:0}).to(tBe+.12,{x:190,rot:-7},.7,'soft');S.sfx(tBe,'slide',.6);
 // trophy frame in two halves; its rail reads "94% / for life" and it never closes
 const IW=189,IH=[-318,252],RT=46,RB=98,gold=S.group({x:540,y:PY+4,s:.955,order:42}),side=d=>{const o=IW+RT,sh=[[[0,IH[0]-RT],[d*o,IH[0]-RT],[d*o,IH[1]+RB],[0,IH[1]+RB],[0,IH[1]],[d*IW,IH[1]],[d*IW,IH[0]],[0,IH[0]]]],g=S.group({});
  g.add(S.paper(sh,{color:'#ffd766',to:'#b9791a',lift:24,thick:10,rough:.3,paint:c=>{c.strokeStyle='rgba(110,62,6,.55)';c.lineWidth=4;c.strokeRect(-IW-14,IH[0]-14,2*IW+28,IH[1]-IH[0]+28);c.strokeStyle='rgba(255,246,205,.8)';c.lineWidth=5;c.strokeRect(-o+9,IH[0]-RT+9,2*o-18,IH[1]-IH[0]+RT+RB-18);c.fillStyle='#4a2a06';c.textBaseline='alphabetic';c.font=font(58,700);c.textAlign=d<0?'right':'left';c.fillText(d<0?'94%':'for life',d<0?-18:4,IH[1]+68)}}));gold.add(g);return g};
 const fL=side(-1),fR=side(1);
 fL.k.x=[{t:-1e9,d:0,a:-44,b:-44,e:E.lin}];fR.k.x=[{t:-1e9,d:0,a:44,b:44,e:E.lin}];const blank=S.paper(G.rect(-WX,WB+8,2*WX,58),{color:'yellow',to:mix('yellow','night',.07),lift:2,thick:1.5,rough:.5});blank.show(tTr+.3).to(tLi+.6,{wipe:0},.2,'io').hide(tLi+.82);mic.add(blank);
 fL.from(tTr,{x:'-=640',rot:-8},.6,'soft').to(tTr+.62,{x:-13},tSe-tTr-.4,'sine').to(tLi,{x:-60,rot:-7},.22,'out').exit(tLi+.22,{x:-330,y:'+=1150',rot:-46},.7,'in');
 fR.from(tTr+.06,{x:'+=640',rot:8},.6,'soft').to(tTr+.68,{x:13},tSe-tTr-.46,'sine').to(tLi,{x:60,rot:7},.22,'out').exit(tLi+.26,{x:330,y:'+=1150',rot:46},.7,'in');S.sfx(tTr+.35,'thud',.7);S.sfx(tLi,'snip',.7);S.sfx(tLi+.7,'drop',.8);
 mic.to(tLi+.2,{s:1.01,y:PY+3},.6,'back');
 // luggage tag
 const lug=S.group({x:776,y:662,order:43});
 lug.add(S.paper(G.strip([[-34,22],[-6,-10],[26,20],[66,90],[88,178]],6),{color:'#e9d9ae',lift:8,thick:1,rough:.3}),
  S.paper(G.add([[[-60,150],[-20,108],[172,108],[212,150],[212,452],[-60,452]].map(([x,y])=>[x+12,y])],G.ellipse(88,152,15)),{color:'cream',to:'#e7d9b6',lift:22,thick:5,rough:.7,paint:c=>{c.strokeStyle='#c9871f';c.lineWidth=9;c.beginPath();c.arc(88,152,23,0,7);c.stroke();c.fillStyle=PAL.night;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(52,700);['early','result,','selected','cases'].forEach((l,i)=>c.fillText(l,88,232+i*60))}}));
 lug.from(tSe-.05,{y:'-=300',rot:-50,a:0},.8,'spring').sway({rot:1.8,period:3.6});S.sfx(tSe,'whoosh',.5);S.sfx(tSe+.3,'tap',.5);
 S.cam.to(tBe,{s:1.015},2,'sine').to(tLi+.3,{s:1},1.2,'sine');
 S.coverAt=B.b1.t1-.1;S.coverCam={s:1.035,x:0,y:84};
};
